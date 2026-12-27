/* BoboLife — pacote Adolescência (12–19): vida social e familiar fora da sala de aula — pais, irmãos, rolês, crushes, internet, shows, bicos e mini-sagas */
'use strict';
(function () {
const B = window.B;

// ---------- utilidades do pacote ----------
const one = a => (a && a.length ? B.pick(a) : null);
const pais = () => B.parents().filter(p => !p.away && !B.outraCasa(p)); // quem mora com você: depois da separação, o outro fica na outra casa
const par = () => one(pais());
const avo = () => one(B.npcs('avo'));
const irmaoNovo = () => one(B.npcs('irmao').filter(s => s.age >= 5 && s.age < B.age()));
const irmaoVelho = () => one(B.npcs('irmao').filter(s => s.age > B.age() && s.age >= 16));
// namoro adolescente: par com idade próxima e do mesmo lado dos 18
const namorado = () => { const p = B.partner(); return p && p.rel === 'namorado' && Math.abs(p.age - B.age()) <= 3 && B.romanceAge(p.age) === p.age ? p : null; };
const need = (k, fn) => () => { const p = fn(); return p ? { [k]: p } : null; };
const rel = p => B.relName(p).toLowerCase();
const seu = p => (p.g === 'f' ? 'sua ' : 'seu ') + rel(p);
const Seu = p => B.cap(seu(p));
const ele = p => B.gp(p, 'ele', 'ela');
const dl = p => B.gp(p, 'dele', 'dela');
const oa = p => B.gp(p, 'o', 'a');
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const S = (k, d) => B.stat(k, d);
const sorte = () => (B.trait('sortudo') ? 0.15 : 0) - (B.trait('azarado') ? 0.15 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const esperto = (b = 0) => L(0.5 + b + ((B.me().int || 50) - 50) / 120 + (B.trait('genio') ? 0.2 : 0) + (B.trait('esforcado') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.1 : 0));
const charme = (b = 0.5) => L(b + (B.trait('carismatico') ? 0.2 : 0) + (B.trait('malandro') ? 0.1 : 0) - (B.trait('timido') ? 0.15 : 0) + ((B.me().look || 50) - 50) / 250);
const brabo = (b = 0.5) => L(b + (B.trait('atleta') ? 0.15 : 0) + (B.trait('aventureiro') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.1 : 0));
const hab = (k, b = 0.35) => L(b + (B.skill(k) || 0) / 150);
const medroso = () => B.trait('ansioso') || B.trait('timido');
const ousado = () => B.trait('malandro') || B.trait('encrenqueiro') || B.trait('aventureiro');
const pop = d => { const e = B.G.edu; if (e) e.pop = B.clamp((e.pop ?? 50) + d); };
const paisBond = d => pais().forEach(p => B.bond(p, d));
const amigosBond = d => B.friends().forEach(p => B.bond(p, d));
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const ganha = x => { const v = B.price(x); B.money(v); return B.fmt(v); };
const temGrana = x => B.cash() >= B.price(x);
const rico = () => ['rica', 'milionaria'].includes(B.G.cls);
const turma = () => B.clamp(B.age() + B.rand(-1, 1), 12, 21);
const gCrush = () => { const me = B.me(); if (me.orient === 'g') return me.g; if (me.orient === 'b') return B.pick(['m', 'f']); return me.g === 'f' ? 'm' : 'f'; };
const gg = (g, m, f) => (g === 'f' ? f : m);
const novo = (r, o = {}) => B.newNpc(Object.assign({ rel: r, age: turma(), g: B.pick(['m', 'f']), bond: 55 }, o));
const nome = g => B.freshName(g, B.G.country);
// amigo existente ou "amigo provisório" que só vira NPC se a escolha precisar
const amg = () => one(B.friends()) || (() => { const g = B.pick(['m', 'f']); return { tmp: true, g, first: nome(g) }; })();
const real = (c, k = 'a', bond = 60) => { const p = c[k]; if (p && p.tmp) c[k] = novo('amigo', { g: p.g, first: p.first, bond }); return c[k]; };
const namora = (g, first, bond = 70) => { const n = novo('namorado', { g, first, bond }); n.together = 0; B.memory(`Começou a namorar ${B.first(n)}`, '💘'); return n; };
const castigo = () => B.setFlag('tn_castigo', B.G.year);
// "Seus pais fizeram" / "Sua mãe fez" — sujeito com concordância
const quem = (sing, plur, cap = true) => { const ps = pais(); const s = ps.length > 1 ? `seus pais ${plur}` : ps.length ? `${seu(ps[0])} ${sing}` : `sua família ${sing}`; return cap ? B.cap(s) : s; };
// cooldown para eventos repetíveis
const cd = (k, n) => !B.flag(k) || B.G.year - B.flag(k) >= n;
const marca = k => B.setFlag(k, B.G.year);
// mini-sagas: G.flags.tn_<k> = estado ; G.flags.tn_<k>_y = ano do último capítulo
const saga = (k, v) => { B.setFlag('tn_' + k, v); B.setFlag('tn_' + k + '_y', B.G.year); };
const sagaEm = (k, ...vs) => G => { const v = G.flags['tn_' + k]; return v != null && (!vs.length || vs.includes(v)) && G.year > (G.flags['tn_' + k + '_y'] || 0); };
const npcFlag = k => { const id = B.flag(k); const p = id ? B.npc(id) : null; return p && p.alive ? p : null; };

// =====================================================================
// FAMÍLIA
// =====================================================================

B.ev({
  id: 'tn_celular_confiscado', min: 13, max: 17, p: 0.06, icon: '📵', title: 'Celular confiscado',
  setup: () => { const p = par(); return p ? { p, m: B.pick(['respondeu "tá." com ponto final', 'revirou os olhos em 4K', 'respondeu "nada" quando perguntaram o que tinha de errado', 'deixou a toalha molhada na cama pela 300ª vez']) } : null; },
  text: (G, c) => `Você ${c.m} e ${seu(c.p)} confiscou seu celular por uma semana. Sete dias. Offline.`,
  choices: [
    { t: 'Aceitar e redescobrir o mundo', fx: () => { S('int', 3); S('hap', -2); return B.pick([
      'Você descobriu que a casa tem quintal, que o céu tem nuvens e que o vizinho tem um papagaio que xinga.',
      'Sem celular, você leu um livro, arrumou o quarto e conversou com a família. No sétimo dia devolveram o celular, e ele tinha 412 mensagens e nenhuma pergunta.']); } },
    { t: 'Caçar o esconderijo', fx: (G, c) => {
      if (L(0.4 + (B.trait('malandro') ? 0.2 : 0))) { S('hap', 4); S('karma', -1); return `Estava dentro da panela de pressão. Você usou às escondidas e devolveu antes de ${ele(c.p)} perceber. Desde esse dia a pressão chia e você leva um susto.`; }
      B.bond(c.p, -5); S('hap', -5); castigo(); return ruim(`${Seu(c.p)} te pegou com a cabeça dentro do armário das panelas. A semana virou um mês.`); } },
    { t: 'Negociar: um mês lavando louça', fx: (G, c) => {
      if (charme(0.5)) { B.bond(c.p, 5); S('hap', 2); return ok('Acordo fechado. Você recuperou o celular e uma opinião firme sobre quem deixa panela de molho.'); }
      S('hap', -3); return `${Seu(c.p)} aceitou a louça E manteve o castigo. O contrato, você percebeu depois, só falava da louça.`; } }
  ]
});

B.ev({
  id: 'tn_toque_recolher', min: 14, max: 17, p: 0.05, icon: '🕙', title: 'Toque de recolher',
  setup: need('p', par),
  text: (G, c) => `${Seu(c.p)} decretou: "Em casa às 22h. Nem um minuto a mais." O problema é que o rolê da galera só começa às 21h50.`,
  choices: [
    { t: 'Cumprir à risca', fx: (G, c) => { B.bond(c.p, 5); S('hap', -2); return 'Você saiu do rolê às 21h40, igual Cinderela. No portão, deram 21h58, e conferiram no relógio do fogão.'; } },
    { t: 'Chegar 22h40 com uma desculpa épica', fx: (G, c) => {
      if (charme(0.4)) { S('hap', 4); return `"Um cachorro me seguiu e eu tive que devolver pro dono." ${Seu(c.p)} desconfiou, mas não teve provas.`; }
      B.bond(c.p, -6); castigo(); return ruim(`${Seu(c.p)} estava acordad${oa(c.p)} no sofá, de braços cruzados e cronômetro na mão. Castigo de um mês.`); } },
    { t: 'Propor um acordo com slides', fx: (G, c) => {
      if (esperto(0)) { B.bond(c.p, 3); S('hap', 5); S('int', 1); return ok('Você apresentou 14 slides com gráficos sobre "responsabilidade progressiva". Horário estendido até meia-noite!'); }
      S('hap', -2); return 'O slide 3 tinha um erro de português. A banca corrigiu o erro com caneta vermelha e devolveu sem voto.'; } }
  ]
});

B.ev({
  id: 'tn_localizacao', min: 13, max: 17, p: 0.05, icon: '📍', title: 'Localização em tempo real',
  setup: need('p', par),
  text: (G, c) => `${Seu(c.p)} instalou um app que mostra onde você está 24 horas por dia. E ${ele(c.p)} olha. Muito.`,
  choices: [
    { t: 'Deixar, não tenho nada a esconder', fx: (G, c) => { B.bond(c.p, 4); return `Agora ${ele(c.p)} manda "tá perto da padaria? traz pão" toda vez que você passa perto de uma. Você virou entregador${B.g('', 'a')} oficial da família.`; } },
    { t: 'Deixar o celular na casa de um amigo', cond: () => ousado(), fx: (G, c) => {
      if (L(0.55)) { S('hap', 5); S('karma', -2); return 'Pro app, você passou a tarde estudando na casa do amigo. Na vida real, foi pro fliperama. A mãe do amigo elogiou o seu silêncio.'; }
      B.bond(c.p, -8); castigo(); return ruim(`${Seu(c.p)} ligou pro seu celular e quem atendeu foi a avó do seu amigo. Ela contou tudo e ainda perguntou se podia ficar com o carregador.`); } },
    { t: 'Ter uma conversa franca', fx: (G, c) => {
      if (L(0.55)) { B.bond(c.p, 6); S('hap', 3); return ok(`Vocês conversaram de verdade. ${Seu(c.p)} admitiu que fica nervos${oa(c.p)} e desinstalou o app. Agora só liga. De meia em meia hora.`); }
      S('hap', -2); return `${Seu(c.p)} ouviu tudo com atenção, concordou com tudo e manteve o app. "É pelo seu bem."`; } }
  ]
});

B.ev({
  id: 'tn_irmao_diario', min: 12, max: 16, p: 0.05, icon: '📔', dx: 'O diário e a chantagem', title: 'Chantagem doméstica',
  setup: need('s', () => one(B.npcs('irmao').filter(s => s.age >= 8 && s.age < B.age()))),
  text: (G, c) => `${B.gp(c.s, 'Seu irmão mais novo', 'Sua irmã mais nova')}, ${B.first(c.s)}, leu suas conversas e descobriu quem é seu crush. A exigência: sua sobremesa por um mês.`,
  choices: [
    { t: 'Pagar a chantagem', fx: (G, c) => { S('hap', -3); B.bond(c.s, 2); return `Um mês sem pudim. ${B.first(c.s)} engordou de felicidade e você a sua senha nova tem 14 dígitos e um símbolo que você já esqueceu.`; } },
    { t: 'Contrachantagem', fx: (G, c) => {
      if (esperto(0)) { S('hap', 4); B.setFlag('lt_vaso', B.G.year); return `"Eu sei quem quebrou o vaso da sala." ${B.first(c.s)} ficou pálid${oa(c.s)}. O vaso, que ninguém tinha notado, passou a ser olhado pelos dois.`; }
      B.bond(c.s, -6); S('hap', -5); return ruim(`${B.first(c.s)} contou tudo no almoço de domingo, com detalhes e imitação da sua voz.`); } },
    { t: () => `Contar tudo antes, você mesm${B.o()}`, fx: (G, c) => { S('hap', 2); B.bond(c.s, -1); return `Você anunciou seu crush no jantar antes que ${B.first(c.s)} pudesse. A família respondeu "ah, a gente já sabia" e voltou a falar do gás.`; } }
  ]
});

B.ev({
  id: 'tn_irmao_role', min: 12, max: 16, p: 0.05, icon: '🛵', title: 'Rolê com os mais velhos',
  setup: need('s', irmaoVelho),
  text: (G, c) => `${B.gp(c.s, 'Seu irmão', 'Sua irmã')} ${B.first(c.s)} vai num rolê com a galera e, num raro momento de bondade, chamou você junto.`,
  choices: [
    { t: () => `Ir e tentar parecer mais velh${B.o()}`, fx: (G, c) => {
      if (charme(0.45)) { pop(4); B.bond(c.s, 5); S('hap', 5); return ok(`Você ficou no canto, riu nas horas certas e foi aprovad${B.o()} pela galera. ${B.first(c.s)} disse que você "até que é de boa". Maior elogio da história.`); }
      B.bond(c.s, -3); S('hap', -3); return `Você contou uma piada de criança e a galera inteira te olhou com pena. ${B.first(c.s)} fingiu que não te conhecia.`; } },
    { t: 'Ir e pedir conselhos da vida', fx: (G, c) => { B.bond(c.s, 7); S('int', 1); return ok(`${B.first(c.s)} te deu conselhos valiosos: nunca corte a franja sozinh${B.o()}, nunca responda áudio de tia depois das 22h e nunca confie em quem diz "é rapidinho".`); } },
    { t: 'Recusar: "deve ser chato"', fx: (G, c) => { B.bond(c.s, -2); S('hap', -1); return 'Você ficou em casa. Depois viu as fotos: tinha açaí, karaokê e um cachorro de chapéu. O cachorro usou o seu lugar no carro.'; } }
  ]
});

B.ev({
  id: 'tn_mesada', min: 12, max: 16, p: 0.06, icon: '💸', dx: 'Aumento da mesada', title: 'Reajuste da mesada',
  setup: need('p', par),
  text: (G, c) => `Sua mesada não sobe desde que você tinha 9 anos. Hora de negociar com ${seu(c.p)}.`,
  choices: [
    { t: 'Mostrar a inflação num gráfico', fx: (G, c) => {
      if (esperto(-0.1) || rico()) { const v = ganha(B.rand(400, 900)); B.bond(c.p, 2); return ok(`${Seu(c.p)} ficou impressionad${oa(c.p)} com o gráfico e aprovou o reajuste. No ano, foram ${v} a mais. O gráfico ficou na geladeira, e agora te cobram a conta de luz com ele.`); }
      S('hap', -2); return `${Seu(c.p)} olhou seu gráfico e respondeu com outro gráfico: o das contas da casa. Você perdeu o debate.`; } },
    { t: 'Greve de arrumar a cama', fx: (G, c) => {
      if (L(0.3)) { const v = ganha(B.rand(200, 400)); return `A greve funcionou! Depois de duas semanas de cama desfeita, saiu um aumento de ${v} no ano. O sindicato, que é você, voltou ao trabalho na segunda.`; }
      S('hap', -1); return 'Ninguém notou a greve. A cama já vivia desarrumada mesmo.'; } },
    { t: 'Aceitar "pagamento por serviço"', fx: (G, c) => { const v = ganha(B.rand(150, 300)); S('hea', 2); B.bond(c.p, 3); return `Você lavou o carro, a calçada e o cachorro do vizinho. Ganhou ${v}. O cachorro volta toda semana, por conta própria.`; } }
  ]
});

B.ev({
  id: 'tn_pais_dancinha', min: 12, max: 17, p: 0.04, icon: '🕺', title: 'Pais no BoboTok',
  setup: need('p', par),
  text: (G, c) => `${Seu(c.p)} gravou uma dancinha no BoboTok. Você aparece no fundo, de pijama, comendo cereal. Já são 40 mil visualizações.`,
  choices: [
    { t: 'Entrar na próxima dancinha', fx: (G, c) => { B.bond(c.p, 8); B.followers(B.rand(200, 2000)); S('hap', 4);
      if (L(0.25)) { B.fame(1); return ok('A dancinha em família bombou! Chamaram vocês de "a família mais desengonçada do Brasil". O título era "o cereal rouba a cena".'); }
      return ok(`Vocês dançaram lado a lado. Ficou horrível. Foi o vídeo mais fofo do ano e ${seu(c.p)} até chorou.`); } },
    { t: 'Exigir que apague', fx: (G, c) => {
      if (L(0.5)) { B.bond(c.p, -3); return `${Seu(c.p)} apagou, resmungando. Mas já tinham feito 600 figurinhas de você com o cereal.`; }
      B.bond(c.p, -1); S('hap', -3); return ruim('Não apagou. "É o meu momento!" Agora você é "o cereal do fundo" pro bairro inteiro.'); } },
    { t: (G, c) => `Virar ${B.g('empresário', 'empresária')} ${B.gp(c.p, 'do seu pai', 'da sua mãe')}`, fx: (G, c) => {
      if (L(0.35)) { const v = ganha(B.rand(300, 900)); B.bond(c.p, 4); return ok(`Você fechou uma publi de amaciante e ficou com 20% de comissão: ${v}. Nasce ${B.g('um agente', 'uma agente')} de talentos.`); }
      B.bond(c.p, 2); return 'Você negociou uma publi com a padaria do bairro. Pagaram em sonho. O doce.'; } }
  ]
});

B.ev({
  id: 'tn_avo_namoro', min: 12, max: 18, p: 0.04, icon: '👵', title: 'Romance na terceira idade',
  setup: need('v', avo),
  text: (G, c) => `${Seu(c.v)} ${B.first(c.v)} arrumou ${B.gp(c.v, 'uma namorada', 'um namorado')} no baile da praça e agora tem a vida amorosa mais agitada da família.`,
  choices: [
    { t: 'Dar a maior força', fx: (G, c) => { B.bond(c.v, 6); S('hap', 3); return ok(`Você ajudou a escolher a roupa do encontro. ${B.first(c.v)} voltou cantarolando e disse que você é ${B.g('o neto favorito', 'a neta favorita')}.`); } },
    { t: 'Investigar o pretendente', fx: (G, c) => {
      if (esperto(0)) { B.bond(c.v, 3); S('int', 1); return 'Você descobriu que a pessoa é dona de três barracas de pastel na feira. Aprovado com louvor.'; }
      B.skill('danca', 3); S('hap', 2); return `Você foi peg${B.o()} seguindo o casal no baile. Te chamaram pra dançar e você não soube recusar. Agora é par oficial de forró ${B.gp(c.v, 'do seu avô', 'da sua avó')}.`; } },
    { t: 'Pedir conselhos amorosos', fx: (G, c) => { B.bond(c.v, 4); B.skill('escrita', 2); return `${B.first(c.v)} ensinou: "Mande carta, não figurinha. E nunca deixe ninguém no vácuo mais de três dias." Você mandou a carta. O correio levou nove dias, e foram os melhores nove dias do ano.`; } }
  ]
});

B.ev({
  id: 'tn_playlist_viagem', min: 12, max: 17, p: 0.05, icon: '🚗', title: 'Guerra da playlist',
  cond: () => pais().length > 0,
  text: 'Viagem de carro de nove horas pra casa dos parentes. A grande questão: quem controla a música?',
  choices: [
    { t: 'Brigar pelo controle do som', fx: () => {
      if (charme(0.4)) { S('hap', 5); paisBond(-1); return ok('Você venceu. Foram nove horas da SUA playlist. Até os adultos decoraram um refrão. Contra a vontade.'); }
      S('hap', -3); return 'Perdeu. Foram nove horas de modão das antigas. Agora você sabe todas de cor, e isso te assusta.'; } },
    { t: 'Fone de ouvido e janela', fx: () => { S('hap', 2); return 'Você colocou o fone e olhou a estrada pela janela como protagonista de clipe triste, até alguém te passar um saco de tangerina.'; } },
    { t: 'Propor karaokê no carro', fx: () => { B.skill('canto', 3); paisBond(4); S('hap', 4); return ok('Karaokê automotivo! A família inteira cantou aquela sofrência que todo brasileiro sabe de cor. No pedágio, a moça da cabine esperou o refrão para dar o troco.'); } }
  ]
});

B.ev({
  id: 'tn_quarto_novo', min: 12, max: 17, p: 0.05, icon: '🛏️', title: 'Repaginada no quarto',
  text: 'Você decidiu que seu quarto ainda tem cara de criança e precisa de uma reforma urgente.',
  choices: [
    { t: 'Fita de LED roxa em tudo', fx: () => { S('hap', 5);
      if (L(0.3)) return 'Seu quarto virou uma balada. Lá em casa dizem que parece um aquário. A conta de luz concorda.';
      return ok('LED roxo, pôster na parede e uma planta de plástico. De noite, a planta parece a única coisa viva ali.'); } },
    { t: 'Pintar a parede de preto', fx: () => { const p = par();
      if (p && L(0.5)) { B.bond(p, -4); S('hap', 2); return `Ficou incrível... até ${seu(p)} ver. Agora a parede é preta com um retângulo cinza de "tentativa de cobrir".`; }
      S('hap', 6); B.skill('desenho', 2); return ok('Parede preta com estrelinhas pintadas à mão. A noite inteira você acha estrela nova. Duas são mosquito.'); } },
    { t: 'Desapegar das coisas de criança', fx: () => { const v = ganha(B.rand(80, 300)); S('hap', 1); return `Você vendeu os brinquedos antigos num brechó online por ${v}. Chorou um pouquinho pelo urso de pelúcia. Ele ficou.`; } }
  ]
});

B.ev({
  id: 'tn_jantar_surpresa', min: 13, max: 18, p: 0.04, icon: '🍝', title: 'Jantar surpresa',
  // quem já cozinhou para a turma não repete a cena para a família
  cond: G => !(G.ig && G.ig.pv && G.ig.pv.janta),
  text: () => `Você decidiu fazer o jantar pra família inteira, sozinh${B.o()}. O que poderia dar errado?`,
  choices: [
    { t: 'Lasanha da internet', fx: () => { B.skill('culinaria', 3);
      if (hab('culinaria', 0.35)) { paisBond(5); S('hap', 4); return ok('A lasanha ficou digna de restaurante. Teve gente repetindo três vezes e pedindo a receita, como se alguém ali fosse cozinhar um dia.'); }
      S('hap', -3); return 'A lasanha ficou crua em cima e queimada embaixo. A família jantou pão com ovo, mas valorizou o esforço.'; } },
    { t: 'Miojo gourmet', fx: () => { B.skill('culinaria', 1); S('hap', 2); return 'Miojo com ovo, queijo e uma folhinha de manjericão por cima. Você levou três minutos para fazer. A família levou quarenta para comer, por educação.'; } },
    { t: 'Pedir comida e fingir que fez', cond: () => temGrana(80), fx: () => { B.money(-P(80));
      if (L(0.5)) { paisBond(3); S('karma', -1); return 'Ninguém desconfiou! Você recebeu elogios por um estrogonofe que nunca viu na vida.'; }
      S('hap', -3); return ruim('O motoboy tocou a campainha no meio do jantar perguntando quem tinha pedido o estrogonofe.'); } }
  ]
});

B.ev({
  id: 'tn_festa_casa', min: 15, max: 18, p: 0.05, icon: '🎉', dx: 'Festa na casa livre', title: 'Casa livre',
  setup: need('p', par),
  text: () => `${B.cap(B.quemCria('vai', 'vão', true))} viajar no fim de semana, e a casa ficou com você. A última palavra, já na porta, foi "juízo".`,
  choices: [
    { t: 'Chamar só os amigos mais próximos', fx: () => { S('hap', 5); amigosBond(3); pop(2); return ok('Pizza, filme e conversa até tarde. Ninguém quebrou nada. No domingo, passaram o dedo nos móveis procurando a mentira.'); } },
    { t: 'Anunciar no Bobogram: FESTA LIBERADA', fx: (G, c) => {
      if (L(0.3)) { pop(10); S('hap', 8); B.followers(B.rand(100, 600)); return ok('Apareceram 120 pessoas, um DJ que ninguém chamou e um flamingo inflável. Foi lendário e, por milagre, a casa sobreviveu.'); }
      B.bond(c.p, -10); castigo(); S('hap', -4); return ruim(`Apareceram 200 pessoas, a vizinha chamou a polícia e alguém desenhou um bigode no retrato da bisavó. ${B.cap(B.quemCria('voltou', 'voltaram', true))} mais cedo. Castigo até os 30.`); } },
    { t: () => `Ficar sozinh${B.o()} e curtir o silêncio`, fx: () => { S('hap', 4); S('hea', 2); return 'Você andou de pijama pela casa, cantou alto no chuveiro e comeu sorvete direto do pote. Às nove da noite já tinha mandado mensagem perguntando a que horas era a volta.'; } }
  ]
});

B.ev({
  id: 'tn_apresentar_pais', min: 13, max: 18, p: 0.06, icon: '🍽️', title: 'Conhecendo a família',
  setup: () => { const n = namorado(), p = par(); return n && p ? { n, p } : null; },
  text: (G, c) => `Chegou o dia de apresentar ${B.first(c.n)} pra família. ${Seu(c.p)} vestiu a melhor roupa e separou o álbum de fotos de quando você era bebê.`,
  choices: [
    { t: 'Esconder o álbum', fx: (G, c) => {
      if (L(0.5)) { B.bond(c.n, 5); S('hap', 4); return ok(`Álbum escondido atrás da geladeira. O jantar foi tranquilo e ${B.first(c.n)} saiu encantad${oa(c.n)} com a família.`); }
      B.bond(c.n, 3); S('hap', -3); return `${Seu(c.p)} tinha uma cópia digital. Em 4K. Com legenda. ${B.first(c.n)} achou fofo. Pediu uma cópia.`; } },
    { t: 'Deixar rolar', fx: (G, c) => {
      if (charme(0.55)) { B.bond(c.n, 6); B.bond(c.p, 4); S('hap', 5); return ok(`${B.first(c.n)} riu das fotos, elogiou a comida e conquistou todo mundo. ${Seu(c.p)} já chama de ${B.gp(c.n, 'genro', 'nora')}.`); }
      B.bond(c.n, -2); S('hap', -2); return `${Seu(c.p)} perguntou as intenções, o signo e o time de ${B.first(c.n)}. Foi um interrogatório com farofa.`; } },
    { t: 'Jantar fora pra fugir da família', cond: () => temGrana(100), fx: (G, c) => { B.money(-P(100)); B.bond(c.n, 5); B.bond(c.p, -2); return 'Vocês jantaram num rodízio de pizza. A família ficou ofendida, e, na volta, encontrou o álbum aberto em cima do seu travesseiro.'; } }
  ]
});

B.ev({
  id: 'tn_primo_perfeito', min: 12, max: 17, p: 0.05, icon: '🏅', title: 'O primo perfeito',
  setup: () => { const p = one(B.npcs('primo').filter(x => Math.abs(x.age - B.age()) <= 4)); if (p) return { p }; const g = B.pick(['m', 'f']); return { p: { tmp: true, g, first: nome(g) } }; },
  text: (G, c) => `Em toda reunião de família a comparação é com ${B.gp(c.p, 'seu primo', 'sua prima')} ${B.first(c.p)}: fala três línguas, toca piano e nunca teve uma espinha.`,
  choices: [
    { t: 'Competir em tudo', fx: (G, c) => {
      if (esperto(-0.1)) { S('int', 3); S('hap', 4); return ok(`Você aprendeu um truque de cartas, citou um filósofo e venceu ${B.first(c.p)} no dominó. A tia anotou.`); }
      S('hap', -4); return `Você tentou tocar piano e só acertou a tampa. ${B.first(c.p)} aplaudiu com pena.`; } },
    { t: 'Fazer amizade', fx: (G, c) => { const p = c.p.tmp ? (c.p = B.newNpc({ rel: 'primo', g: c.p.g, first: c.p.first, age: turma(), bond: 60 })) : c.p; B.bond(p, 10); S('hap', 3);
      return ok(`Vocês conversaram e descobriram que ${B.first(p)} odeia piano e só toca porque é ${B.gp(p, 'obrigado', 'obrigada')}. No próximo almoço, ${B.gpar(p, 'os dois vão errar de propósito', 'as duas vão errar de propósito')}.`); } },
    { t: 'Revelar o lado sombrio', cond: () => B.trait('malandro') || B.trait('encrenqueiro'), fx: (G, c) => {
      if (L(0.5)) { S('karma', -3); S('hap', 4); return `Você mostrou pra família o perfil secreto de ${B.first(c.p)} que só posta meme de pato. A avó pediu para seguir.`; }
      S('hap', -4); return ruim(`Você tentou expor e acabou expost${B.o()}: ${B.first(c.p)} tinha print das suas mensagens.`); } }
  ]
});

B.ev({
  id: 'tn_aula_direcao', min: 18, max: 19, p: 0.05, icon: '🚙', title: 'Aula no estacionamento',
  cond: G => !(G.licenses && G.licenses.carro),
  setup: need('p', par),
  text: (G, c) => `${Seu(c.p)} resolveu te ensinar a dirigir no estacionamento vazio do supermercado, num domingo de manhã.`,
  choices: [
    { t: 'Acelerar com confiança', fx: (G, c) => {
      if (brabo(0.45)) { B.bond(c.p, 5); S('hap', 4); return ok(`Você deu três voltas, fez baliza entre dois carrinhos de compras e só subiu na calçada uma vez. ${Seu(c.p)} chorou de orgulho. Ou de alívio.`); }
      B.bond(c.p, -3); S('hap', -3); return ruim(`Você confundiu o freio com o acelerador e derrubou uma pirâmide de melancias do hortifrúti. ${Seu(c.p)} não fala no assunto até hoje.`); } },
    { t: 'Ir devagarinho', fx: (G, c) => { B.bond(c.p, 3); S('hap', 1); return 'Vinte minutos a 8 km/h. Um senhor de andador te ultrapassou. Mas você não bateu em nada!'; } },
    { t: 'Pedir pra parar de gritar "FREIA!"', fx: (G, c) => {
      if (charme(0.45)) { B.bond(c.p, 6); S('hap', 3); return ok(`${Seu(c.p)} respirou fundo e virou ${B.gp(c.p, 'um instrutor zen', 'uma instrutora zen')}. A aula fluiu como água.`); }
      S('hap', -1); return `${B.cap(ele(c.p))} gritou "EU TÔ CALM${B.gp(c.p, 'O', 'A')}!" tão alto que disparou o alarme de um carro.`; } }
  ]
});

// ---------- família: automáticos ----------

B.ev({
  id: 'tn_a_conversa', min: 12, max: 15, p: 0.04, icon: '🐝', title: 'A Conversa',
  setup: need('p', par),
  fx: (G, c) => B.pick([
    `${Seu(c.p)} tentou ter "A Conversa" com você usando abelhas e flores como metáfora. Você saiu sabendo muito sobre apicultura e nada sobre o resto.`,
    `${Seu(c.p)} sentou na sua cama, respirou fundo, disse "você está crescendo" e foi embora. Fim da conversa. ${B.gpar(c.p, 'Os dois', 'As duas')} ficaram aliviad${B.gpar(c.p, 'os', 'as')}.`,
    `${Seu(c.p)} desenhou um diagrama num guardanapo pra explicar "as mudanças do corpo". Você guardou o guardanapo como arte contemporânea.`
  ])
});

B.ev({
  id: 'tn_pais_girias', min: 12, max: 17, p: 0.04, icon: '🤙', title: 'Gíria de adulto',
  setup: need('p', par),
  fx: (G, c) => { B.bond(c.p, 1); return B.pick([
    `${Seu(c.p)} começou a usar gírias pra "se conectar com os jovens". Disse que o feijão estava "muito brabo, mano". A família nunca se recuperou.`,
    `${Seu(c.p)} perguntou se você estava "shippando alguém" e se isso era "de boas ou cringe". Você fingiu que não ouviu.`,
    `${Seu(c.p)} mandou "kkkkk sextou" no grupo da família numa terça-feira, às 7h da manhã.`
  ]); }
});

B.ev({
  id: 'tn_piada_tiozao', min: 12, max: 17, p: 0.04, icon: '🙃', title: 'Piada de tiozão',
  setup: need('p', par),
  fx: (G, c) => { pop(-1); return B.pick([
    `${Seu(c.p)} recebeu seus amigos com a piada "o que o pato disse pra pata? Vem quá!". Ninguém riu. ${B.cap(ele(c.p))} riu por todo mundo.`,
    `${Seu(c.p)} entrou no quarto durante a sua partida online e falou no microfone: "Hora do banho, meu bebê!". A partida acabou ali. Sua dignidade também.`,
    `${Seu(c.p)} foi te buscar na festa buzinando a música do caminhão do gás. A festa inteira saiu na janela pra ver.`
  ]); }
});

B.ev({
  id: 'tn_natal_duplo', min: 12, max: 17, p: 0.1, icon: '🎄', title: 'Natal em dobro',
  cond: G => !!G.flags.parentsDivorced && B.parents().filter(p => !p.away).length >= 2,
  fx: () => { S('hap', 2); S('hea', -1); return 'Natal em duas casas: duas ceias, dois perus, dois amigos-secretos e uma indigestão em dobro. Pelo menos foram dois presentes.'; }
});

B.ev({
  id: 'tn_quarto_calamidade', min: 12, max: 17, p: 0.04, icon: '🧦', title: 'Estado de calamidade',
  setup: need('p', par),
  fx: (G, c) => B.pick([
    `${Seu(c.p)} entrou no seu quarto e decretou estado de calamidade pública. Foram encontradas 14 canecas e uma meia que ninguém consegue identificar.`,
    `${Seu(c.p)} jura que viu uma meia andando sozinha no seu quarto. Você não confirma nem nega.`,
    `${Seu(c.p)} abriu seu guarda-roupa e uma avalanche de roupas limpas e sujas, todas misturadas, soterrou ${ele(c.p)} até a cintura.`
  ])
});

B.ev({
  id: 'tn_tia_fofoca', min: 13, max: 17, p: 0.04, icon: '📲', title: 'A tia sabe de tudo',
  fx: () => {
    if (namorado()) return 'A tia descobriu seu namoro antes que você contasse pra qualquer pessoa. Ninguém sabe como. A tia sabe de tudo.';
    return 'A tia anunciou no grupo da família que você está namorando. Você não está. Agora 43 parentes perguntam "quando vamos conhecer?" e um tio mandou figurinha de aliança.';
  }
});

B.ev({
  id: 'tn_vo_comida', min: 12, max: 17, p: 0.04, icon: '🍲', title: 'Prato de vó',
  setup: need('v', avo),
  fx: (G, c) => { B.bond(c.v, 2); S('hap', 2); S('hea', -1); return `${Seu(c.v)} ${B.first(c.v)} achou você "magr${B.o()} demais" e serviu o quarto prato de macarronada. Você rolou até o sofá.`; }
});

B.ev({
  id: 'tn_castigo_tedio', min: 12, max: 18, p: 0.25, icon: '⛓️', title: 'Vida de castigo',
  cond: G => G.flags.tn_castigo === G.year - 1 || G.flags.k_castigo === G.year - 1,
  fx: () => { S('int', 1); return B.pick([
    'De castigo sem celular, você organizou a coleção de tampinhas por cor, tamanho e humor. O ano mais produtivo da sua vida.',
    'Durante o castigo, você conversou tanto com as plantas da casa que uma delas floresceu. Coincidência? Você acha que não.',
    'O castigo acabou. Você saiu do quarto piscando como quem sai de uma caverna. O mundo tinha mudado: lançaram três memes novos.'
  ]); }
});

// =====================================================================
// AMIGOS, ROLÊS E VIDA SOCIAL
// =====================================================================

B.ev({
  id: 'tn_shopping', min: 12, max: 16, p: 0.07, icon: '🛍️', title: 'Rolê no shopping',
  setup: () => ({ a: amg() }),
  text: (G, c) => `Rolê no shopping com ${B.first(c.a)} e a galera. Orçamento total do grupo: o suficiente pra uma batata média.`,
  choices: [
    { t: 'Dividir a batata e dar voltas', fx: (G, c) => { B.bond(real(c), 4); S('hap', 4); return 'Vocês deram 11 voltas no shopping, provaram roupas que nunca vão comprar e dividiram a batata. Sobrou uma, e ela voltou para casa no bolso de alguém.'; } },
    { t: 'Testar todos os perfumes da loja', fx: () => {
      if (L(0.5)) { S('look', 2); S('hap', 3); return 'Você saiu cheirando a 23 perfumes ao mesmo tempo. Uma moça no elevador perguntou qual era. Você respondeu "todos".'; }
      S('hap', -2); return ruim('O segurança te acompanhou até a porta. Na porta, espirrou e pediu desculpa.'); } },
    { t: 'Tentar a máquina de pelúcia', cond: () => temGrana(40), fx: () => { const v = P(B.rand(15, 40)); B.money(-v);
      if (L(0.2)) { B.addItem({ kind: 'item', name: 'Unicórnio de pelúcia da máquina', icon: '🦄', value: P(30) }); S('hap', 7); pop(2); return ok('A garra pegou um unicórnio de pelúcia! A galera te carregou nos ombros pela praça de alimentação.'); }
      S('hap', -2); return `Você gastou ${R$(v)} tentando pegar um pinguim. A garra soltou o bicho três vezes. De propósito, você tem certeza.`; } }
  ]
});

B.ev({
  id: 'tn_panelinha', min: 12, max: 16, p: 0.05, icon: '😎', title: 'A panelinha',
  setup: () => ({ a: amg(), n: B.pick(['Os Intocáveis', 'O Bonde do Boné', 'Clube do Tênis Branco', 'As Lendas do Bloco B']) }),
  text: (G, c) => `A panelinha mais popular do bairro, "${c.n}", te convidou pra andar com eles. A condição: parar de andar com ${B.first(c.a)}.`,
  choices: [
    { t: 'Entrar na panelinha', fx: (G, c) => { const a = real(c); pop(10); S('karma', -4); B.bond(a, -20);
      if (L(0.5)) { S('hap', 3); return `Você virou popular. Mas toda vez que vê ${B.first(a)} sozinh${oa(a)} na pracinha, você finge que está lendo o cardápio do sorveteiro.`; }
      S('hap', -4); return ruim(`Em duas semanas a panelinha te trocou por alguém com tênis mais branco. E ${B.first(a)} não responde mais suas mensagens.`); } },
    { t: 'Recusar com orgulho', fx: (G, c) => { const a = real(c); B.bond(a, 10); S('karma', 4); S('hap', 2); return ok(`"Quem anda comigo é ${B.first(a)}." ${B.cap(ele(a))} nunca soube do convite, mas a amizade ficou mais forte do mesmo jeito.`); } },
    { t: (G, c) => `Entrar e levar ${B.first(c.a)} junto`, fx: (G, c) => { const a = real(c);
      if (charme(0.35)) { pop(8); B.bond(a, 6); S('hap', 5); return ok(`Você convenceu a panelinha a aceitar ${B.first(a)} também. "${c.n}" ganhou dois membros e muito mais personalidade.`); }
      pop(-3); B.bond(a, 4); B.setFlag('lt_recusados', B.G.year); return 'A panelinha recusou ' + B.gpar(a, 'os dois', 'as duas') + '. Vocês fundaram "Os Recusados", com sede no banco da praça, e na primeira semana entraram mais cinco.'; } }
  ]
});

B.ev({
  id: 'tn_ciume_amigo', min: 12, max: 17, p: 0.05, icon: '😤', title: 'Ciúme de amizade',
  setup: () => { const a = one(B.npcs('melhoramigo')) || one(B.npcs('amigo')); if (!a) return null; const g = B.pick(['m', 'f']); return { a, g, n: nome(g) }; },
  text: (G, c) => `${B.first(c.a)} está com ciúme porque você anda muito com ${c.n}, ${gg(c.g, 'o vizinho novo', 'a vizinha nova')}. Disse que foi "trocad${oa(c.a)} por alguém mais legal".`,
  choices: [
    { t: 'Juntar os dois num rolê', fx: (G, c) => {
      if (charme(0.45)) { B.bond(c.a, 6); novo('amigo', { g: c.g, first: c.n, bond: 60 }); S('hap', 5); return ok(`${B.first(c.a)} e ${c.n} descobriram que odeiam as mesmas músicas. Fizeram uma lista. Está na página 6, e tem uma sua no meio.`); }
      B.bond(c.a, -5); S('hap', -3); return ruim('Foi o rolê mais constrangedor da história: três horas de silêncio e um açaí derretendo no meio da mesa.'); } },
    { t: 'Garantir que ninguém substitui ninguém', fx: (G, c) => { B.bond(c.a, 10); S('hap', 2); return ok(`Você mandou um áudio de 4 minutos se declarando. ${B.first(c.a)} respondeu "para que eu choro 😭". Amizade restaurada.`); } },
    { t: 'Dizer que é drama', fx: (G, c) => { B.bond(c.a, -10);
      if (L(0.4)) { S('hap', 1); return `${B.first(c.a)} passou uma semana sem falar com você, depois mandou um meme como se nada tivesse acontecido. O meme era sobre drama.`; }
      S('hap', -4); return ruim(`${B.first(c.a)} te deu unfollow em todas as redes. Até no app de receitas.`); } }
  ]
});

B.ev({
  id: 'tn_amigo_muda', min: 12, max: 17, p: 0.04, icon: '📦', dx: 'A mudança de quem é amigo', title: 'Mudança',
  setup: () => { const a = one(B.npcs('melhoramigo')) || one(B.npcs('amigo')); return a ? { a, cid: B.pick(['pra Manaus', 'pra Porto Alegre', 'pra Portugal', 'pro interior de Goiás', 'pra Recife', 'pro Japão']) } : null; },
  text: (G, c) => `${B.first(c.a)} vai se mudar ${c.cid}. ${B.cap(ele(c.a))} te contou chorando, no portão da sua casa.`,
  choices: [
    { t: 'Festa de despedida surpresa', fx: (G, c) => { c.a.mudou = G.year; B.bond(c.a, 8); S('hap', 3); B.memory(`Despedida de ${B.first(c.a)}`, '📦');
      return ok(`Você juntou a galera, fez um cartaz torto e um bolo de caneca gigante. ${B.first(c.a)} chorou, você chorou, o bolo também (derreteu).`); } },
    { t: 'Prometer chamada de vídeo toda semana', fx: (G, c) => { c.a.mudou = G.year;
      if (L(0.5)) { B.bond(c.a, 5); return ok('E vocês cumpriram! A amizade sobreviveu à distância e a uma internet que travava a cada três palavras.'); }
      B.bond(c.a, -10); S('hap', -2); return 'Toda semana virou todo mês, que virou "feliz aniversário" no Bobogram. Mas o carinho ficou.'; } },
    { t: (G, c) => `Enterrar uma cápsula do tempo ${B.gpar(c.a, 'juntos', 'juntas')}`, fx: (G, c) => { c.a.mudou = G.year; B.bond(c.a, 6); B.setFlag('tn_capsula', B.G.year); S('hap', 2);
      return 'Vocês enterraram uma caixa com fotos, cartas e um pacote de bolacha recheada. Combinaram abrir daqui a dez anos. A bolacha não vai sobreviver.'; } }
  ]
});

B.ev({
  id: 'tn_grupo_treta', min: 13, max: 17, p: 0.05, icon: '💬', title: 'Treta no grupo',
  text: 'Alguém mandou print de uma conversa no grupo errado e o grupo "Galera 🔥" virou um campo de batalha. 342 mensagens em dez minutos.',
  choices: [
    { t: 'Tentar apaziguar', fx: () => {
      if (charme(0.45)) { pop(4); S('karma', 2); return ok('Você mandou um textão tão sensato que todo mundo pediu desculpas. Prêmio Nobel da Paz do ZapZap.'); }
      S('hap', -3); return ruim('Seu textão foi interpretado como indireta. Agora brigaram com você também.'); } },
    { t: 'Sair do grupo sem dizer nada', fx: () => {
      if (L(0.5)) { S('hap', 2); return 'Foi libertador. Por dois dias. Aí te adicionaram de volta pra combinar o aniversário de alguém.'; }
      pop(-4); S('hap', -2); return 'Sua saída virou o novo assunto da treta. Você saiu pra não ser o centro e virou o centro.'; } },
    { t: 'Mandar figurinha de gato e fingir que nada aconteceu', fx: () => { S('hap', 2);
      if (L(0.4)) { pop(3); return ok('A figurinha do gato de óculos quebrou o clima. A treta virou guerra de figurinhas. Todos venceram.'); }
      return 'Ninguém reagiu. O gato de óculos ficou ali, sozinho, testemunhando a guerra.'; } }
  ]
});

B.ev({
  id: 'tn_festa_pijama', min: 12, max: 15, p: 0.05, icon: '🍿', title: 'Noite do pijama',
  setup: () => ({ a: amg() }),
  text: (G, c) => `${B.first(c.a)} e a galera vão dormir na sua casa. O plano é virar a noite. O plano sempre é virar a noite.`,
  choices: [
    { t: 'Maratona de filme de terror', fx: (G, c) => { B.bond(real(c), 4);
      if (L(medroso() ? 0.3 : 0.6)) { S('hap', 5); return ok('Três filmes de terror seguidos. Ninguém ficou com medo, todo mundo jura. Todo mundo dormiu de luz acesa.'); }
      S('hap', -2); return 'Alguém derrubou a pipoca na hora do susto e o grito coletivo acordou a vizinhança. Você dormiu de luz acesa até o fim do mês.'; } },
    { t: 'Brigadeiro de panela às 3h da manhã', fx: (G, c) => { B.bond(real(c), 5); B.skill('culinaria', 1); S('hap', 4); S('hea', -1);
      return ok('Brigadeiro de panela, colheres compartilhadas e conversas profundas sobre o sentido da vida. Às 4h, todo mundo sabia o crush de todo mundo.'); } },
    { t: 'Dormir às 23h', fx: (G, c) => { S('hea', 2); pop(-2); B.setFlag('lt_pijama', B.G.year); if (!c.a.tmp) B.bond(c.a, -2);
      return 'Você dormiu primeiro. Acordou de bigode de caneta, sobrancelha unida e 37 fotos no grupo.'; } }
  ]
});

B.ev({
  id: 'tn_verdade_desafio', min: 13, max: 17, p: 0.05, icon: '🎲', title: 'Verdade ou desafio',
  text: 'Rodinha de verdade ou desafio na festinha. Chegou a sua vez, e todo mundo está olhando.',
  choices: [
    { t: 'Verdade', fx: () => {
      if (L(0.5)) { pop(3); S('hap', 2); return 'Perguntaram sua maior vergonha. Você contou a vez que chamou a professora de "mãe". A rodinha inteira se identificou.'; }
      S('hap', -4); pop(-2); return ruim(`Perguntaram quem é seu crush. Você ficou vermelh${B.o()} em tempo recorde e respondeu "ninguém". Todo mundo olhou pra mesma pessoa.`); } },
    { t: 'Desafio', fx: () => {
      if (charme(0.55)) { pop(5); S('hap', 5); return ok(B.pick(['O desafio: ligar pra uma pizzaria e pedir pizza de brigadeiro com sardinha. Você ligou. Eles tinham.', 'O desafio: cantar o hino do seu time com a boca cheia de farofa. Você virou lenda.'])); }
      S('hap', -3); return 'O desafio: mandar "oi sumida" pra última pessoa da sua lista. Era sua tia-avó. Ela ligou emocionada e conversou por uma hora.'; } },
    { t: 'Ir "ao banheiro" e não voltar', fx: () => { S('hap', 1); return 'Você passou 40 minutos no banheiro mexendo no celular. Quando voltou, já estavam jogando outra coisa. Estratégia ninja.'; } }
  ]
});

B.ev({
  id: 'tn_amigo_online', min: 13, max: 17, p: 0.04, icon: '🎮', title: 'Amizade online',
  setup: () => { const g = B.pick(['m', 'f']); return { g, n: nome(g), nick: B.pick(['DarkBobo2009', 'xX_Coxinha_Xx', 'PaoDeQueijoSniper', 'LordeDoMiojo', 'Princesa_do_Lag']) }; },
  text: (G, c) => `Faz um ano que você joga todo dia com "${c.nick}". Vocês conversam sobre tudo e surgiu a ideia de se conhecerem pessoalmente.`,
  choices: [
    { t: 'Marcar num lugar público, com um adulto junto', fx: (G, c) => {
      if (L(0.75)) { novo('amigo', { g: c.g, first: c.n, bond: 70 }); S('hap', 7); return ok(`"${c.nick}" era ${gg(c.g, 'o', 'a')} ${c.n}, da sua idade e tão tímid${gg(c.g, 'o', 'a')} quanto você. Amizade confirmada no mundo real.`); }
      S('hap', -1); return `"${c.nick}" ficou com vergonha e não apareceu. Vocês riram muito disso depois. Pelo chat, claro.`; } },
    { t: 'Manter a amizade só online', fx: () => { S('hap', 2); return 'Vocês continuaram se falando só pelo jogo. Às vezes a melhor amizade é a que tem botão de mutar.'; } },
    { t: 'Levar seu pai de acompanhante', cond: () => B.npcs('pai').some(p => !p.away), fx: (G, c) => { const p = B.npcs('pai').find(x => !x.away); B.bond(p, 4); novo('amigo', { g: c.g, first: c.n, bond: 60 }); S('hap', 3);
      return `Seu pai se apresentou como "o pai ${B.g('do jogador mais lagado', 'da jogadora mais lagada')} do servidor" e passou duas horas falando de futebol com o pai de ${c.n}. Os dois viraram melhores amigos. Você e ${c.n} ficaram segurando vela.`; } }
  ]
});

B.ev({
  id: 'tn_segurar_vela', min: 14, max: 18, p: 0.04, icon: '🕯️', title: 'Segurando vela',
  setup: need('a', () => one(B.friends())),
  text: (G, c) => `${B.first(c.a)} começou a namorar e agora te chama pra todos os rolês do casal. Você virou a vela oficial do casal.`,
  choices: [
    { t: 'Segurar vela com dignidade', fx: (G, c) => { B.bond(c.a, 5); S('hap', -2); return `Você viu três filmes de romance, dividiu uma pizza com um casal que se chama de "mozão" e voltou sozinh${B.o()} de ônibus. Amizade é sacrifício.`; } },
    { t: 'Pedir um dia só dos amigos', fx: (G, c) => {
      if (charme(0.5)) { B.bond(c.a, 6); S('hap', 3); return ok(`${B.first(c.a)} entendeu e criou a "quinta dos amigos", sem casal. Vitória diplomática.`); }
      B.bond(c.a, -5); return `${B.first(c.a)} disse que você está com inveja. Você não está. (Está um pouco.)`; } },
    { t: 'Arrumar alguém pra sair a quatro', cond: () => !B.partner(), fx: (G, c) => {
      if (L(0.4)) { const n = novo('amigo', { g: gCrush(), bond: 60 }); S('hap', 5); return ok(`Você chamou ${B.first(n)} pro rolê a quatro. Não rolou romance, mas rolou uma amizade e uma competição de quem come mais pastel.`); }
      S('hap', -2); return `Seu par do encontro a quatro passou o tempo todo no celular. Agora você segura vela pra dois casais: o de ${B.first(c.a)} e o do seu par com o celular.`; } }
  ]
});

B.ev({
  id: 'tn_fofoca', min: 12, max: 17, p: 0.05, icon: '🤫', title: 'Fofoca quentíssima',
  setup: () => ({ f: B.pick(['o casal mais famoso da galera terminou por causa de uma pizza', 'o garoto mais metido do bairro dorme de pijama de dinossauro', 'a menina mais popular da rua tem medo de pombo', 'o dono da padaria canta sertanejo no depósito de madrugada']) }),
  text: (G, c) => `Você descobriu, de fonte seguríssima, que ${c.f}. A informação queima nas suas mãos.`,
  choices: [
    { t: 'Espalhar pro grupo', fx: () => { S('karma', -3);
      if (L(0.3)) { pop(-6); S('hap', -3); return ruim(`Rastrearam a fofoca até você em 40 minutos. Agora você é conhecid${B.o()} como "a boca do bairro".`); }
      pop(5); S('hap', 3); return 'A fofoca deu a volta no bairro antes do almoço. Você é a fonte mais quente da cidade. Sua consciência, nem tanto.'; } },
    { t: 'Guardar segredo', fx: () => { S('karma', 3); S('hap', -1); return ok('Você guardou o segredo. Doeu fisicamente. Mas você é uma pessoa de confiança, e isso vale mais que curtida.'); } },
    { t: 'Trocar a informação por um salgado', fx: () => { pop(2); S('hap', 3); S('hea', -1); return 'Você vendeu a fofoca por uma coxinha. Economia informal de alto nível.'; } }
  ]
});

B.ev({
  id: 'tn_cinema', min: 12, max: 17, p: 0.05, icon: '🎬', title: 'Sessão de cinema',
  setup: () => ({ a: amg() }),
  text: (G, c) => `Cinema com ${B.first(c.a)}. Na bilheteria, só sobrou ingresso pro terror "A Freira do Boleto 3".`,
  choices: [
    { t: 'Encarar o terror', fx: (G, c) => { B.bond(real(c), 3);
      if (L(medroso() ? 0.35 : 0.65)) { S('hap', 4); return ok('Você não gritou nenhuma vez. O braço da poltrona do lado, que não era da poltrona, ficou com a marca dos seus dedos.'); }
      S('hap', -3); return `Você gritou tão alto no susto que a sala riu mais de você do que do filme. ${B.first(c.a)} gravou, claro.`; } },
    { t: 'Entrar escondido na sala da comédia', cond: () => ousado(), fx: (G, c) => {
      if (L(0.5)) { B.bond(real(c), 4); S('hap', 5); S('karma', -2); return 'Vocês trocaram de sala no escuro e viram a comédia de graça. O crime compensa (só desta vez).'; }
      S('hap', -3); return ruim('O funcionário te achou pelo brilho do celular. Vocês viram o resto do filme... da calçada.'); } },
    { t: 'Desistir e ir comer pastel', fx: (G, c) => { B.bond(real(c), 3); S('hap', 3); S('hea', -1); return 'Pastel de queijo, caldo de cana e duas horas de conversa. Melhor que qualquer filme.'; } }
  ]
});

B.ev({
  id: 'tn_fantasia', min: 13, max: 18, p: 0.04, icon: '🎃', title: 'Festa à fantasia',
  setup: () => ({ a: amg() }),
  text: (G, c) => `Festa à fantasia no fim de semana! ${B.first(c.a)} quer ir em dupla com você.`,
  choices: [
    { t: 'Dupla: arroz e feijão', fx: (G, c) => { B.bond(real(c), 5);
      if (L(0.45)) { pop(6); S('hap', 6); B.followers(B.rand(50, 400)); return ok('Vocês ganharam o concurso de melhor fantasia. Um senhor pediu foto com o "prato feito".'); }
      S('hap', 2); return 'Perguntaram se vocês eram dois travesseiros. Quando a dupla se separou para dançar, ficou pior.'; } },
    { t: 'Fantasma de lençol', fx: () => { S('hap', 2); const p = par();
      if (p && L(0.5)) { B.bond(p, -3); return `Fantasia barata e clássica, até ${seu(p)} descobrir dois furos no lençol bom, o de visita.`; }
      return 'Fantasia de lençol: barata, clássica, e você comeu salgadinho por baixo sem ninguém ver.'; } },
    { t: 'Fantasia elaborada de três semanas', fx: () => { B.skill('desenho', 4);
      if (hab('desenho', 0.4)) { S('look', 2); S('hap', 6); pop(4); return ok('Sua fantasia de dragão com asas articuladas parou a festa. Até o DJ pediu foto.'); }
      S('hap', -2); return `A asa do dragão caiu na entrada e a cauda prendeu na porta. Você passou a festa sentad${B.o()}, como um dinossauro triste.`; } }
  ]
});

B.ev({
  id: 'tn_matine', min: 14, max: 17, p: 0.05, icon: '🪩', dx: 'Dança na matinê', title: 'Matinê',
  text: 'Matinê na casa de festas "Bobo Dance": balada das 15h às 20h, sem álcool, com refrigerante quente e luz negra.',
  choices: [
    { t: 'Dançar como se ninguém estivesse vendo', fx: () => { B.skill('danca', 3);
      if (L(0.5)) { pop(5); S('hap', 6); return ok('Você abriu uma roda no meio da pista. O DJ repetiu a música três vezes para ninguém ter que parar.'); }
      S('hap', 1); return 'Todo mundo estava vendo. E filmando. Na segunda-feira, três pessoas faziam o seu passo no recreio. Uma fazia direito.'; } },
    { t: () => `Ficar encostad${B.o()} na parede, misterios${B.o()}`, fx: () => { S('hap', 1); return `Cinco horas encostad${B.o()} na parede, com um copo de refrigerante na mão e cara de mistério. Não funcionou com ninguém, mas você se sentiu num filme.`; } },
    { t: 'Pedir sua música pro DJ', fx: () => {
      if (L(0.5)) { S('hap', 5); pop(2); return ok('O DJ tocou sua música e a pista explodiu. Você apontou pro DJ como se fossem amigos de infância.'); }
      S('hap', -1); return 'O DJ disse "já vai tocar". Não tocou. O DJ nunca toca.'; } }
  ]
});

B.ev({
  id: 'tn_brigadeiro', min: 12, max: 16, p: 0.05, icon: '🍫', title: 'Brigadeiro gourmet',
  text: 'Você decidiu empreender: vender brigadeiro gourmet pelo ZapZap pros vizinhos.',
  choices: [
    { t: 'Brigadeiro de pistache com flor de sal', fx: () => { B.skill('culinaria', 3);
      if (hab('culinaria', 0.35)) { const v = ganha(B.rand(300, 700)); S('hap', 5); return ok(`Os vizinhos piraram. Foram 400 brigadeiros vendidos e ${v} de lucro. Você virou ${B.g('o menino', 'a menina')} do brigadeiro.`); }
      const v = ganha(B.rand(30, 80)); return `O pistache era caro demais e a flor de sal virou sal grosso. Lucro: ${v} e uma aula prática de custo de produção.`; } },
    { t: 'Tradicional, preço justo', fx: () => { B.skill('culinaria', 2); const v = ganha(B.rand(200, 400)); S('hap', 3); return ok(`Vendeu tudo, todo dia, sem frescura. Lucro de ${v}.`); } },
    { t: 'Comer o estoque', fx: () => { S('hea', -2); S('hap', 5); return 'Você fez 60 brigadeiros e comeu 58. Os outros dois viraram amostra grátis pra um vizinho, que encomendou cem para sábado.'; } }
  ]
});

B.ev({
  id: 'tn_bico', min: 14, max: 17, p: 0.05, icon: '🧰', dx: 'O bico de faz-tudo', title: 'Faz-tudo do bairro',
  cond: () => !B.hasJob(),
  text: 'Os vizinhos descobriram que você "mexe com tecnologia" e "tem braço bom". Começaram a chover pedidos de bico.',
  choices: [
    { t: 'Configurar o wi-fi da vizinhança', fx: () => { B.skill('programacao', 3);
      if (esperto(0)) { const v = ganha(B.rand(200, 500)); return ok(`Você consertou o wi-fi de 14 casas apertando o botão de reiniciar. Cobrou ${v}. Ninguém precisa saber do segredo.`); }
      S('hap', -2); return 'Você desconfigurou a internet da Dona Neide. Ela perdeu a novela e você perdeu a cliente.'; } },
    { t: 'Montar móveis', fx: () => {
      if (esperto(-0.1)) { const v = ganha(B.rand(150, 400)); B.skill('marcenaria', 3); return ok(`Três guarda-roupas montados sem sobrar parafuso. ${v} no bolso e fama de engenheir${B.o()}.`); }
      const v = ganha(B.rand(40, 90)); return `Sobraram 11 parafusos e o guarda-roupa abre pro lado errado. Pagaram ${v}, por pena.`; } },
    { t: 'Lavar carros na rua', fx: () => { const v = ganha(B.rand(150, 300)); S('hea', 1); return `Você lavou 20 carros e um cachorro que estava dentro de um deles. Lucro: ${v}.`; } }
  ]
});

B.ev({
  id: 'tn_titulo', min: 16, max: 17, p: 0.06, cond: G => G.country === 'BR', icon: '🗳️', title: 'Título de eleitor',
  text: 'Aos 16, o voto é opcional, mas a família inteira já tem opinião sobre em quem você deve votar. Uma opinião diferente pra cada parente.',
  choices: [
    { t: 'Tirar o título e pesquisar tudo', fx: () => { S('int', 3); S('karma', 1); B.setFlag('tn_eleitor', true); B.memory('Tirou o título de eleitor', '🗳️');
      return ok(`Você leu todas as propostas, inclusive a do candidato que promete asfaltar o mar. Pela primeira vez, você se sentiu adult${B.o()} de verdade.`); } },
    { t: 'Tirar o título só pela foto', fx: () => { B.setFlag('tn_eleitor', true); S('hap', 1); return 'A foto ficou parecendo ficha policial, mas agora você tem um documento que prova que existe.'; } },
    { t: 'Deixar pra depois', fx: () => 'Você deixou pra depois. Um tio te mandou 14 vídeos sobre a importância da democracia. Às 3h da manhã.' }
  ]
});

// ---------- amigos: automáticos ----------

B.ev({
  id: 'tn_praca', min: 12, max: 17, p: 0.05, once: false, icon: '🌳', title: 'Tarde na praça',
  cond: () => cd('tn_praca_y', 3),
  fx: () => { marca('tn_praca_y'); S('hap', 3); return B.pick([
    'Você e a galera passaram a tarde no banco da praça fazendo nada. Um pombo desistiu de vocês às quatro.',
    'Tarde na praça: sorvete de massa, conversa fiada e uma discussão de duas horas sobre se cachorro-quente é sanduíche.',
    'A galera ficou na praça até o poste acender, que é o relógio oficial dos adolescentes.'
  ]); }
});

B.ev({
  id: 'tn_foto_grupo', min: 12, max: 17, p: 0.04, icon: '📸', title: 'Foto da galera',
  fx: () => 'Na foto da galera, você saiu de olho fechado nas 47 tentativas. Na 48ª você saiu ótim' + B.o() + ', mas aí outra pessoa piscou.'
});

B.ev({
  id: 'tn_aniversario_surpresa', min: 13, max: 17, p: 0.04, icon: '🎂', title: 'Aniversário',
  fx: () => {
    if (L(0.6)) { S('hap', 6); amigosBond(3); return ok('Seus amigos fingiram esquecer seu aniversário o dia inteiro. À noite: festa surpresa com bolo de padaria e um cartaz com seu nome escrito errado. Você chorou.'); }
    S('hap', -4); return ruim('Seus amigos esqueceram seu aniversário. Você esperou a festa surpresa até 23h59. Não era surpresa, era esquecimento mesmo.');
  }
});

B.ev({
  id: 'tn_role_sem_grana', min: 13, max: 17, p: 0.04, icon: '🥄', title: 'Rolê econômico',
  fx: () => { S('hap', 2); return `Rolê com ${R$(P(7))} pra quatro pessoas: vocês dividiram um açaí de 300 ml com quatro colheres e uma negociação tensa pelo leite em pó.`; }
});

B.ev({
  id: 'tn_mcbobos', min: 12, max: 17, p: 0.04, icon: '🍟', title: "McBobo's",
  fx: () => { S('hea', -1); S('hap', 2); return "No McBobo's, a galera pediu um lanche pra dividir em cinco e 14 sachês de ketchup. O atendente separa a mesa do canto e conta os sachês."; }
});

B.ev({
  id: 'tn_pix_errado', min: 14, max: 17, p: 0.04, icon: '💠', title: 'Pix extraviado',
  fx: () => { B.setFlag('lt_creuza', B.G.year); return `Você fez um Pix de ${R$(P(15))} pro seu amigo, mas digitou errado e mandou pra uma tal de Dona Creuza. Ela devolveu com um áudio de três minutos te abençoando e perguntou a data do seu aniversário.`; }
});

B.ev({
  id: 'tn_bobobank', min: 16, max: 17, p: 0.05, icon: '🏦', title: 'Primeira conta',
  fx: () => { B.setFlag('tn_conta', true); return `Você abriu sua primeira conta no BoboBank. O gerente virtual te deu parabéns com um emoji de foguete. Saldo: o suficiente pra um pão de queijo.`; }
});

// =====================================================================
// ROMANCE
// =====================================================================

// --- mini-saga: a curtida acidental ---
const crushCurtida = () => { const p = npcFlag('tn_curtida_npc'); return p && !['namorado', 'noivo', 'conjuge', 'ex', 'inimigo'].includes(p.rel) ? p : null; };

B.ev({
  id: 'tn_curtida_1', min: 13, max: 17, p: 0.06, icon: '❤️', title: 'Curtida acidental',
  cond: () => !B.partner(),
  setup: () => { const g = gCrush(); return { g, n: nome(g), ano: B.G.year - B.rand(3, 5) }; },
  text: (G, c) => `Você estava stalkeando o perfil de ${c.n}, seu crush, e curtiu sem querer uma foto de ${c.ano}. O coração saiu pela boca.`,
  choices: [
    { t: () => `Descurtir e se fingir de mort${B.o()}`, fx: (G, c) => {
      if (L(0.5)) { S('hap', -2); return 'Você descurtiu em 0,3 segundo. Talvez não tenha dado tempo de aparecer. Talvez. Você não dorme há três dias.'; }
      const n = novo('conhecido', { g: c.g, first: c.n, bond: 55 }); B.setFlag('tn_curtida_npc', n.id); saga('curtida', 'conversa'); S('hap', 3);
      return ok(`Tarde demais: ${c.n} viu e mandou "achou foto antiga, hein? 👀". Começou uma conversa que não terminou mais.`); } },
    { t: 'Assumir e mandar um "oi"', fx: (G, c) => {
      const n = novo('conhecido', { g: c.g, first: c.n, bond: 50 }); B.setFlag('tn_curtida_npc', n.id);
      if (charme(0.5)) { saga('curtida', 'conversa'); B.bond(n, 8); S('hap', 5); return ok(`${c.n} respondeu "oi 😊" em quatro minutos. Você comemorou como gol em final de campeonato.`); }
      saga('curtida', 'vacuo'); S('hap', -4); return ruim('Você mandou "oi". Visualizado. Sem resposta. O vácuo mais longo da história da internet.'); } },
    { t: 'Apagar a conta e mudar de identidade', fx: (G, c) => { S('hap', -1); return `Você apagou a conta, criou outra e decidiu que agora é outra pessoa. A outra pessoa também tem crush em ${c.n}.`; } }
  ]
});

B.ev({
  id: 'tn_curtida_2', min: 13, max: 19, p: 0.4, icon: '💌', dx: 'Conversa de madrugada com crush', title: 'Conversa até as 3h',
  cond: G => sagaEm('curtida', 'conversa')(G) && !B.partner() && !!crushCurtida(),
  setup: need('n', crushCurtida),
  text: (G, c) => `Você e ${B.first(c.n)} conversam todo dia até as 3h da manhã. Áudios, memes, playlists. Chegou a hora de chamar pra sair?`,
  choices: [
    { t: 'Chamar pra tomar um sorvete', fx: (G, c) => { saga('curtida', 'fim');
      if (charme(0.45 + (B.trait('romantico') ? 0.1 : 0) + (c.n.bond - 50) / 200)) { c.n.rel = 'namorado'; c.n.together = 0; B.bond(c.n, 15); S('hap', 10); B.memory(`Começou a namorar ${B.first(c.n)}`, '💘');
        return ok(`O sorvete derreteu enquanto vocês conversavam. No fim, ${B.first(c.n)} segurou sua mão. Vocês estão namorando!`); }
      c.n.rel = 'amigo'; S('hap', -5); return ruim(`${B.first(c.n)} disse que te adora... como amig${B.o()}. O sorvete de flocos nunca mais teve o mesmo gosto.`); } },
    { t: 'Mandar uma playlist como declaração', fx: (G, c) => { saga('curtida', 'fim');
      if (L(0.4)) { c.n.rel = 'namorado'; c.n.together = 0; B.bond(c.n, 15); S('hap', 10); B.memory(`Começou a namorar ${B.first(c.n)}`, '💘');
        return ok(`${B.first(c.n)} entendeu a indireta da música 7 e respondeu com uma playlist de volta. A última faixa se chamava "Sim". Namoro oficial!`); }
      c.n.rel = 'amigo'; S('hap', -2); return `${B.first(c.n)} ouviu tudo e respondeu "a música 7 é boa demais!". Não pegou nenhuma das 22 indiretas. Vocês continuam só na amizade.`; } },
    { t: 'Deixar como está', fx: (G, c) => { saga('curtida', 'fim'); c.n.rel = 'amigo'; S('hap', 2); return 'Vocês continuam conversando até as 3h. Ninguém dá o primeiro passo. É uma novela sem último capítulo.'; } }
  ]
});

B.ev({
  id: 'tn_termino_msg', min: 13, max: 19, p: 0.05, icon: '💔', title: 'Término por mensagem',
  setup: () => { const n = namorado(); return n ? { n, como: B.pick(['um áudio de sete minutos', 'uma mensagem com emoji de joinha', 'um textão copiado da internet (tinha até o nome de outra pessoa)', 'uma figurinha com a frase "foi bom enquanto durou"']) } : null; },
  text: (G, c) => `${B.first(c.n)} terminou com você pelo ZapZap. Por ${c.como}.`,
  choices: [
    { t: 'Responder com um textão épico', fx: (G, c) => { c.n.rel = 'ex'; B.bond(c.n, -15); B.skill('escrita', 3);
      if (L(0.35)) { S('hap', -3); return ok(`Seu textão foi tão bem escrito que ${B.first(c.n)} pediu pra voltar. Você recusou. Saiu por cima, com todas as vírgulas no lugar.`); }
      S('hap', -8); return ruim(`Você escreveu duas mil palavras. ${B.first(c.n)} respondeu "ok". Fim.`); } },
    { t: 'Responder "ok 👍" e sofrer em silêncio', fx: (G, c) => { c.n.rel = 'ex'; B.bond(c.n, -10); S('hap', -6); B.skill('canto', 1);
      return 'Você respondeu "ok 👍" com a dignidade de um monge. Depois chorou ouvindo sofrência no chuveiro por duas semanas. Normal.'; } },
    { t: 'Convocar o conselho de amigos', fx: (G, c) => { c.n.rel = 'ex'; B.bond(c.n, -15); S('hap', -3); amigosBond(4);
      return `A galera analisou cada vírgula da mensagem, montou uma linha do tempo e chegou ao veredito: "você merece mais". Você se sentiu amad${B.o()}.`; } }
  ]
});

B.ev({
  id: 'tn_encontro_vigiado', min: 13, max: 16, p: 0.05, icon: '🍦', title: 'Encontro vigiado',
  setup: () => { const n = namorado(), p = par(); return n && p ? { n, p } : null; },
  text: (G, c) => `Primeiro encontro de verdade com ${B.first(c.n)}: sorvete na praça. ${Seu(c.p)} insistiu em levar e "esperar ali pertinho".`,
  choices: [
    { t: 'Aceitar a escolta', fx: (G, c) => { B.bond(c.n, 3); B.bond(c.p, 3); S('hap', 2);
      return `${Seu(c.p)} sentou duas mesas atrás, de óculos escuros e jornal aberto. Disfarce perfeito, não fosse o jornal de cabeça pra baixo.`; } },
    { t: 'Negociar: espera no carro', fx: (G, c) => {
      if (charme(0.5)) { B.bond(c.n, 6); S('hap', 5); return ok(`${Seu(c.p)} ficou no carro. Você e ${B.first(c.n)} tiveram uma tarde ótima, só interrompida por três buzinadas "sem querer".`); }
      S('hap', 1); return `${Seu(c.p)} topou ficar no carro... estacionado de frente pra sorveteria, com o vidro aberto e o pescoço esticado.`; } },
    { t: () => B.g('Ir escondido de ônibus', 'Ir escondida de ônibus'), cond: () => ousado(), fx: (G, c) => {
      if (L(0.5)) { B.bond(c.n, 5); S('hap', 6); S('karma', -1); return ok(`O encontro foi perfeito e ninguém descobriu. Você é ${B.g('um agente secreto', 'uma agente secreta')} do amor.`); }
      B.bond(c.p, -8); castigo(); S('hap', -4); return ruim(`${Seu(c.p)} apareceu na sorveteria com o app de localização aberto na mão. ${B.first(c.n)} ganhou um sermão de brinde.`); } }
  ]
});

B.ev({
  id: 'tn_mesversario', min: 13, max: 18, p: 0.05, icon: '🎁', title: 'Mesversário',
  setup: need('n', namorado),
  text: (G, c) => `Um mês de namoro com ${B.first(c.n)}! No mundo adolescente, isso é praticamente bodas de prata. Hora do presente.`,
  choices: [
    { t: 'Carta escrita à mão', fx: (G, c) => { B.skill('escrita', 3);
      if (hab('escrita', 0.5)) { B.bond(c.n, 10); S('hap', 4); return ok(`${B.first(c.n)} leu, chorou e colou a carta na parede do quarto. Você é poeta.`); }
      B.bond(c.n, 4); return 'A carta tinha mais erro de ortografia que palavra, mas o coraçãozinho no final salvou tudo.'; } },
    { t: 'Presente caro', cond: () => temGrana(250), fx: (G, c) => { B.money(-P(250));
      if (L(0.6)) { B.bond(c.n, 8); S('hap', 3); return `Você deu um fone novo. ${B.first(c.n)} amou, mas te deu uma pulseirinha de miçanga. Você se sentiu exagerad${B.o()}.`; }
      B.bond(c.n, 2); return `O presente era caro, mas ${B.first(c.n)} já tinha um igual. Agora tem dois. Ninguém precisa de dois.`; } },
    { t: 'Playlist personalizada', fx: (G, c) => { B.bond(c.n, 5); S('hap', 2); return ok(`Uma playlist de 31 músicas, uma pra cada dia do mês. ${B.first(c.n)} ouviu todas no ônibus, sorrindo pra janela.`); } }
  ]
});

B.ev({
  id: 'tn_ciume_senha', min: 14, max: 19, p: 0.04, icon: '🔐', title: 'Me passa sua senha?',
  setup: need('n', namorado),
  text: (G, c) => `${B.first(c.n)} está com ciúme e pediu a senha do seu celular "como prova de amor".`,
  choices: [
    { t: 'Passar a senha', fx: (G, c) => { S('hap', -3);
      if (L(0.5)) { B.bond(c.n, -4); return ruim(`${B.first(c.n)} leu tudo e brigou por causa de um "kkkk" que você mandou pro primo. Ciúme não diminui com senha.`); }
      B.bond(c.n, 3); return `${B.first(c.n)} leu suas conversas e descobriu que você só fala de comida com os amigos. Ciúme resolvido, vergonha adquirida.`; } },
    { t: 'Conversar sobre confiança', fx: (G, c) => {
      if (L(0.6)) { B.bond(c.n, 8); S('hap', 3); return ok('Vocês tiveram uma conversa madura sobre confiança e espaço. Seu eu adulto teria orgulho.'); }
      c.n.rel = 'ex'; B.bond(c.n, -15); S('hap', -6); return ruim(`${B.first(c.n)} achou que você estava escondendo algo e terminou. Não estava. Era só um meme de capivara.`); } },
    { t: () => 'Pedir a senha de volta', fx: (G, c) => { B.bond(c.n, -2); S('hap', 1); return `Vocês trocaram senhas e passaram a semana espionando ${B.gpar(c.n, 'um ao outro', 'uma à outra')}. Concluíram que ${B.gpar(c.n, 'os dois são muito chatos', 'as duas são muito chatas')}. Foi libertador.`; } }
  ]
});

B.ev({
  id: 'tn_jantar_sogros', min: 14, max: 19, p: 0.04, icon: '🍗', title: 'Jantar na casa do mozão',
  setup: need('n', namorado),
  text: (G, c) => `Jantar na casa de ${B.first(c.n)}. O pai ${dl(c.n)} te olha como se você fosse um boleto vencido.`,
  choices: [
    { t: 'Elogiar a comida sem parar', fx: (G, c) => {
      if (charme(0.5)) { B.bond(c.n, 6); S('hap', 4); return ok(`Você elogiou o frango, o arroz, o guardanapo e o pano de prato. A mãe ${dl(c.n)} te mandou marmita pra casa.`); }
      S('hap', -3); return 'Você elogiou o "frango", que era peixe. Silêncio total. O garfo de alguém caiu no chão.'; } },
    { t: 'Falar de futebol com o sogro', fx: (G, c) => {
      if (L(0.5)) { B.bond(c.n, 5); S('hap', 3); return ok(`Mesmo time! O pai ${dl(c.n)} te abraçou e disse que você "é dos nossos".`); }
      B.bond(c.n, -1); return `Time rival. O pai ${dl(c.n)} levantou, foi pro quintal e ficou olhando pro horizonte em silêncio.`; } },
    { t: 'Ficar em silêncio absoluto', fx: (G, c) => { S('hap', -1); B.bond(c.n, 1); return `Você não disse uma palavra a noite toda. A família ${dl(c.n)} te achou "${B.g('tímido, mas educado', 'tímida, mas educada')}" e pôs mais batata no seu prato sem perguntar.`; } }
  ]
});

B.ev({
  id: 'tn_ficar_festa', min: 14, max: 17, p: 0.05, icon: '💃', title: 'Clima na festa',
  cond: () => !B.partner(),
  setup: () => { const g = gCrush(); return { g, n: nome(g) }; },
  text: (G, c) => `Na festa de aniversário de um amigo, ${c.n} não para de te olhar e veio puxar papo perto da mesa de salgadinhos.`,
  choices: [
    { t: 'Chamar pra dançar', fx: (G, c) => { B.skill('danca', 2);
      if (charme(0.5)) {
        if (L(0.4)) { namora(c.g, c.n); S('hap', 9); return ok(`Vocês dançaram, riram e trocaram Bobogram. Uma semana depois, estavam namorando.`); }
        novo('conhecido', { g: c.g, first: c.n, bond: 65 }); S('hap', 6); return ok('Vocês dançaram todas as músicas, e nas lentas de mão dada. Não virou namoro, mas virou história boa pra contar.'); }
      S('hap', -3); return `Você pisou no pé de ${c.n} quatro vezes na mesma música. ${gg(c.g, 'Ele', 'Ela')} foi pegar um refrigerante e não voltou.`; } },
    { t: 'Conversar a noite toda', fx: (G, c) => { novo('amigo', { g: c.g, first: c.n, bond: 65 }); S('hap', 4); return 'Vocês conversaram até a festa acabar, sobre tudo e sobre nada. Saíram de lá com uma amizade e um "quem sabe".'; } },
    { t: 'Fugir pro banheiro de nervoso', fx: (G, c) => { S('hap', -2); return `Você passou 30 minutos no banheiro ensaiando um "oi". Quando saiu, ${c.n} já tinha ido embora. Pelo menos o "oi" ficou perfeito.`; } }
  ]
});

B.ev({
  id: 'tn_print_falso', min: 12, max: 15, p: 0.04, icon: '📱', title: 'Print suspeito',
  text: 'Um amigo te mandou um print: seu crush teria dito que gosta de você! Mas o print tem uma fonte meio esquisita...',
  choices: [
    { t: 'Acreditar e se declarar', fx: () => {
      if (L(0.25)) { S('hap', 8); return ok('Era pegadinha, mas o crush achou sua declaração tão fofa que respondeu "na verdade... eu gosto mesmo". A pegadinha saiu pela culatra, do melhor jeito.'); }
      S('hap', -6); pop(-3); return ruim('Era pegadinha. A galera inteira estava escondida atrás do muro. Você riu junto pra não chorar. Chorou depois.'); } },
    { t: 'Investigar o print', fx: () => {
      if (esperto(0)) { S('int', 2); pop(3); return ok('Você ampliou o print e achou o erro: o crush escreve "vc", nunca "você". Pegadinha desmascarada, autor exposto.'); }
      B.skill('fotografia', 2); return 'Você passou a noite analisando pixels. Não chegou a conclusão nenhuma, mas aprendeu a usar três apps de edição.'; } },
    { t: 'Devolver uma pegadinha pior', fx: () => { S('karma', -2); pop(4); S('hap', 3); return 'Você mandou pro autor um print falso da mãe dele dizendo "precisamos conversar quando você chegar". Ele passou o fim de semana em pânico. Justiça feita.'; } }
  ]
});

B.ev({
  id: 'tn_declaracao', min: 13, max: 17, p: 0.03, icon: '📢', title: 'Declaração pública',
  cond: () => !B.partner(),
  setup: () => { const g = gCrush(); return { g, n: nome(g) }; },
  text: (G, c) => `Você não aguenta mais: precisa se declarar pra ${c.n}. A questão é como.`,
  choices: [
    { t: 'Live no Bobogram, cantando', fx: (G, c) => { B.skill('canto', 2);
      if (charme(0.3 + (B.trait('romantico') ? 0.15 : 0) + B.skill('canto') / 200)) { namora(c.g, c.n); B.followers(B.rand(200, 1200)); S('hap', 10);
        return ok(`Você cantou desafinad${B.o()}, mas com a alma. ${c.n} comentou "SIM" em caixa alta. Namoro oficializado ao vivo!`); }
      B.followers(B.rand(100, 800)); S('hap', -6); return ruim(`${c.n} não assistiu. Mas 600 desconhecidos assistiram, e um deles fez um remix.`); } },
    { t: 'Cartaz na frente do prédio', fx: (G, c) => {
      if (charme(0.35)) { namora(c.g, c.n); S('hap', 9); return ok(`O porteiro ajudou a segurar o cartaz. ${c.n} desceu, riu e disse sim. O porteiro chorou.`); }
      S('hap', -5); return ruim(`Choveu e o cartaz borrou. ${c.n} leu "EU TE AMO" como "EU TE ARMO" e ficou bem confus${gg(c.g, 'o', 'a')}.`); } },
    { t: 'Mandar um áudio e desligar o celular', fx: (G, c) => {
      if (L(0.4)) { namora(c.g, c.n); S('hap', 8); return ok(`Quando você ligou o celular de novo, havia 14 áudios de ${c.n}. Todos dizendo, de jeitos diferentes, "eu também".`); }
      novo('amigo', { g: c.g, first: c.n, bond: 60 }); S('hap', -4); return `${c.n} respondeu com carinho: "você é incrível, mas te vejo como amig${B.o()}". Pelo menos foi por áudio e ninguém viu sua cara.`; } }
  ]
});

B.ev({
  id: 'tn_mesmo_crush', min: 13, max: 17, p: 0.04, icon: '💘', title: 'O mesmo crush',
  cond: () => !B.partner(),
  setup: () => { const a = one(B.friends()); if (!a) return null; const g = gCrush(); return { a, g, n: nome(g) }; },
  text: (G, c) => `Descoberta terrível: ${B.first(c.a)}, ${seu(c.a)}, também está a fim de ${c.n}. Dois corações, um crush só.`,
  choices: [
    { t: 'Abrir mão pela amizade', fx: (G, c) => { B.bond(c.a, 10); S('karma', 3); S('hap', -2);
      return ok(`Você abriu mão. ${B.first(c.a)} ficou tão emocionad${oa(c.a)} que desistiu também. ${c.n} nunca soube que foi ${gg(c.g, 'disputado', 'disputada')} e começou a namorar outra pessoa.`); } },
    { t: 'Que vença o melhor', fx: (G, c) => {
      if (charme(0.45)) { namora(c.g, c.n); B.bond(c.a, -15); S('hap', 6); return `Você venceu e começou a namorar ${c.n}. ${B.first(c.a)} te deu parabéns com um sorriso que não chegou nos olhos.`; }
      B.bond(c.a, -5); S('hap', -5); return ruim(`${c.n} escolheu ${B.first(c.a)}. Agora você segura vela pro casal formado por ${B.first(c.a)} e seu ex-crush. Combo.`); } },
    { t: 'Pacto: ninguém fica com ninguém', fx: (G, c) => { B.bond(c.a, 5); return `Pacto selado com aperto de mão e juramento solene. Durou até ${c.n} se mudar de bairro, o que resolveu tudo.`; } }
  ]
});

// ---------- romance: automáticos ----------

B.ev({
  id: 'tn_amor_idolo', min: 12, max: 15, p: 0.04, icon: '🌟', title: 'Amor platônico',
  fx: () => { S('hap', 2); return gCrush() === 'f'
    ? 'Você tem certeza absoluta de que vai casar com a vocalista da banda Bobetes. Ela não sabe que você existe. Detalhe.'
    : 'Você tem certeza absoluta de que vai casar com o vocalista da banda Bobo Boys. Ele não sabe que você existe. Detalhe.'; }
});

B.ev({
  id: 'tn_dia_namorados', min: 13, max: 19, p: 0.04, icon: '🍫', title: 'Dia dos Namorados',
  cond: () => !B.partner(),
  fx: () => { S('hap', 2); return `Dia dos Namorados solteir${B.o()}: você comprou uma caixa de bombom pra si mesm${B.o()} e foi a relação mais estável do ano.`; }
});

B.ev({
  id: 'tn_sofrencia', min: 13, max: 19, p: 0.04, icon: '🎧', title: 'Playlist da fossa',
  fx: () => 'Você montou a playlist "chorando no banho vol. 7". Ninguém sabe o que aconteceu com os volumes 1 a 6.'
});

// =====================================================================
// CORPO, ESTILO E IDENTIDADE
// =====================================================================

B.ev({
  id: 'tn_aparelho', min: 12, max: 16, p: 0.06, icon: '🦷', title: 'Aparelho nos dentes',
  text: 'O dentista deu o veredito: aparelho. Pelos próximos dois anos, milho na espiga será seu inimigo.',
  choices: [
    { t: 'Borrachinhas nas cores do time', fx: () => { S('hap', 3); S('look', 1); return 'Você escolheu as cores do seu time. No dia do clássico, sorriu pra todo mundo. No dia da derrota, ficou de boca fechada.'; } },
    { t: 'Aparelho invisível', cond: () => rico(), fx: () => { S('look', 3); S('hap', 2); return 'Ninguém percebe que você usa aparelho. Você tira pra comer e esquece em cima do guardanapo. Já foi pro lixo três vezes.'; } },
    { t: 'Aceitar o destino metálico', fx: () => { S('look', 2); S('hap', -2); B.setFlag('tn_aparelho', B.G.year); return 'Você mordeu um pão e metade ficou presa no aparelho. Mas daqui a dois anos o sorriso vai ser de comercial de pasta de dente.'; } },
    { t: 'Fugir do dentista', fx: () => { S('hap', 2); S('look', -1); return 'Você fugiu da consulta fingindo dor de barriga. O dente torto continua lá, agora com personalidade.'; } }
  ]
});

B.ev({
  id: 'tn_oculos', min: 12, max: 17, p: 0.04, icon: '👓', dx: 'Os primeiros óculos', title: 'Tudo embaçado',
  cond: () => !B.hasDisease('miopia') && !B.flag('tn_oculos'),
  text: 'Você percebeu que precisa apertar os olhos pra ler o cardápio da lanchonete. O oftalmologista confirmou: grau.',
  choices: [
    { t: 'Armação estilosa de intelectual', fx: () => { B.setFlag('tn_oculos', 'armacao'); S('look', 3); S('hap', 2); return ok('Você escolheu uma armação redonda e agora todo mundo acha que você lê filosofia. Você lê mangá. Ninguém precisa saber.'); } },
    { t: 'Lente de contato', fx: () => { B.setFlag('tn_oculos', 'lente');
      if (L(0.6)) { S('look', 2); return 'Depois de 40 minutos tentando colocar a lente, conseguiu. O olho chorou, você chorou, mas ficou ótimo.'; }
      S('hap', -3); return `A lente sumiu dentro do seu olho por duas horas. Ela voltou. Você não é mais ${B.g('o mesmo', 'a mesma')}.`; } },
    { t: 'Recusar os óculos', fx: () => { S('hap', -1); B.setFlag('lt_poste', B.G.year); return 'Você recusou e cumprimentou um poste achando que era seu tio. Duas vezes. O poste foi educado.'; } }
  ]
});

// --- mini-saga: as fases ---
const FASE = { emo: 'emo', fitness: 'fitness', cult: 'intelectual de cafeteria', kpop: 'k-pop' };
B.ev({
  id: 'tn_fase_1', min: 13, max: 16, p: 0.05, icon: '🎭', dx: 'A crise de “quem sou eu?”', title: 'Quem sou eu?',
  text: 'Crise de identidade: você se olhou no espelho e decidiu que precisa de uma personalidade nova. Urgente.',
  choices: [
    { t: 'Fase emo: franja no olho e tudo preto', fx: () => { saga('fase', 'emo'); B.skill('escrita', 2); S('hap', 3); return 'Franja cobrindo meio rosto, unha preta e poemas tristes no caderno. ' + B.cap(B.vovo()) + ' pergunta toda semana se você está doente.'; } },
    { t: 'Fase fitness', fx: () => { saga('fase', 'fitness'); S('hea', 4); return 'Agora você fala "bora", conta proteína e posta foto na academia da praça. A família não aguenta mais ouvir a palavra "shape".'; } },
    { t: 'Fase intelectual de cafeteria', fx: () => { saga('fase', 'cult'); S('int', 3); return 'Boina, livro de capa preta debaixo do braço e opinião forte sobre filme francês que você nunca viu. Muito cult.'; } },
    { t: 'Fase k-pop', fx: () => { saga('fase', 'kpop'); B.skill('danca', 4); S('hap', 4); return 'Você decorou 14 coreografias, aprendeu 30 palavras em coreano e montou um altar de fotocards. Lá em casa ninguém entende, mas todo mundo apoia.'; } }
  ]
});

B.ev({
  id: 'tn_fase_2', min: 18, max: 19, p: 0.35, icon: '📸', title: 'Lembranças do Bobogram',
  cond: sagaEm('fase', 'emo', 'fitness', 'cult', 'kpop'),
  setup: () => ({ f: FASE[B.flag('tn_fase')] || 'emo' }),
  text: (G, c) => `O Bobogram te mostrou uma "lembrança de anos atrás": você no auge da fase ${c.f}. Seus amigos já viram.`,
  choices: [
    { t: 'Repostar com orgulho', fx: () => { saga('fase', 'fim'); B.followers(B.rand(100, 600)); S('hap', 4); return ok('Você repostou com a legenda "eu era assim e sobrevivi". Foi o seu post mais curtido do ano.'); } },
    { t: 'Apagar imediatamente', fx: () => { saga('fase', 'fim');
      if (L(0.5)) { S('hap', -3); return 'Apagou. Mas alguém já tinha printado. Seu passado agora mora num grupo de 40 pessoas.'; }
      S('hap', 1); return 'Apagado com sucesso. Ninguém viu. Você acha.'; } },
    { t: 'Voltar pra fase por um fim de semana', fx: (G, c) => { saga('fase', 'fim'); S('hap', 5); return `Bateu saudade. Você ressuscitou a fase ${c.f} por um fim de semana inteiro e foi ótimo. Algumas coisas a gente nunca supera.`; } }
  ]
});

B.ev({
  id: 'tn_moda', min: 12, max: 17, p: 0.05, icon: '👟', title: 'Moda do momento',
  setup: () => ({ m: B.pick(['tênis que acende quando pisa', 'calça com 14 bolsos', 'meia colorida com chinelo', 'boné com a etiqueta brilhante pendurada', 'pochete de oncinha']) }),
  text: (G, c) => `A moda do momento é ${c.m}. Todo mundo tem. Menos você.`,
  choices: [
    { t: 'Comprar o original', cond: () => temGrana(300), fx: () => { B.money(-P(300)); pop(5); S('look', 2); S('hap', 3); return 'Você comprou. Por uma semana, foi a pessoa mais estilosa do bairro. Na outra, a moda já tinha mudado.'; } },
    { t: 'Pedir de presente', cond: () => pais().length > 0, fx: () => {
      if (rico() || L(0.35)) { pop(4); S('hap', 4); return `${quem('comprou', 'compraram')}! Com uma condição: usar no almoço de domingo, na frente dos tios, com foto.`; }
      S('hap', -3); return `"Tem em casa", disseram. E tinha: uma versão de ${B.G.year - 17} que era do seu primo.`; } },
    { t: 'Customizar em casa', fx: () => { B.skill('desenho', 3);
      if (hab('desenho', 0.35)) { pop(6); S('hap', 4); return ok('Sua versão caseira ficou tão original que lançou uma moda nova. Agora todo mundo quer a sua.'); }
      pop(-3); return 'A versão caseira ficou... experimental. Alguém perguntou se era fantasia.'; } },
    { t: 'Ignorar a moda', fx: () => { S('hap', 1); return 'Você decidiu que não segue moda. Meses depois, o seu estilo "de quem não segue moda" virou moda. Você teve que comprar outro.'; } }
  ]
});

B.ev({
  id: 'tn_cabelo', min: 13, max: 18, p: 0.06, icon: '💇', title: 'Transformação capilar',
  text: () => `Você decidiu mudar o visual sozinh${B.o()}, no banheiro de casa, com um tutorial do BoboTube e muita coragem.`,
  choices: [
    { t: 'Pintar de azul', fx: () => {
      if (L(0.5)) { S('look', 4); S('hap', 5); pop(3); return ok('Ficou um azul incrível! Três semanas depois, o cachorro do vizinho apareceu com o rabo da mesma cor, e você não tem nada com isso.'); }
      S('look', -2); S('hap', -2); return 'Ficou verde-piscina. Seu apelido agora é "Cloro". Até que combina com você.'; } },
    { t: 'Descolorir tudo', fx: () => {
      if (L(0.35)) { S('look', 4); S('hap', 4); return ok('Platinado perfeito. Você parece protagonista de anime.'); }
      S('look', -4); S('hea', -1); return ruim('O cabelo ficou com textura de miojo cru. Foram três meses de máscara de hidratação e boné.'); } },
    { t: 'Cortar a própria franja', fx: () => {
      if (L(0.25)) { S('look', 2); return ok('A franja ficou reta, simétrica e estilosa. Você é um talento escondido da tesoura.'); }
      S('look', -3); return 'A franja ficou em formato de escadinha. O cabeleireiro do bairro suspirou quando viu.'; } },
    { t: 'Desistir no último segundo', fx: () => { S('hap', 1); return 'Você viu o tutorial, abriu a tinta, olhou no espelho... e guardou tudo. A tinta está no armário do banheiro, virada para a parede.'; } }
  ]
});

// --- mini-saga: a tatuagem escondida ---
B.ev({
  id: 'tn_tattoo_1', min: 18, max: 19, p: 0.05, icon: '🖋️', title: 'Tatuagem escondida',
  cond: G => pais().length > 0 && !G.home && !G.rent,
  setup: () => ({ d: B.pick(['uma estrelinha', 'um coração com um raio', 'o símbolo do infinito', 'uma frase em latim que você acha que significa "liberdade"']) }),
  text: () => `Você fez 18 e quer muito uma tatuagem. Pela lei, já pode. Mas ainda mora em casa, e ${quem('decretou', 'decretaram', false)}: "Debaixo deste teto, tatuagem só depois dos 30. Talvez."`,
  choices: [
    { t: 'Fazer uma pequenininha escondida', cond: () => temGrana(150), fx: (G, c) => { B.money(-P(150)); B.incFlag('tattoos'); saga('tattoo', 'escondida'); B.setFlag('tn_tattoo_d', c.d); S('look', 1); S('hap', 6); S('karma', -1);
      return `Maior de idade e com o RG na mão, você fez ${c.d} num lugar discreto, sem contar pra ninguém em casa. Agora é só nunca mais ir à praia com a família.`; } },
    { t: 'Tatuagem de henna (de mentira)', fx: () => { S('look', 2); S('hap', 3); paisBond(-1); return 'Você apareceu com uma henna enorme no braço. A família quase infartou, até ela sumir em 15 dias. A melhor pegadinha da sua vida.'; } },
    { t: 'Pedir a bênção com argumentos', fx: () => {
      if (charme(0.3)) { B.incFlag('tattoos'); saga('tattoo', 'liberada'); paisBond(2); S('hap', 6); B.memory('Primeira tatuagem', '🖋️');
        return ok('Contra todas as probabilidades, abençoaram! Com uma condição: escolher o desenho juntos. Ficou um passarinho fofo.'); }
      S('hap', -3); return 'A resposta foi um "NÃO" tão alto que o cachorro do vizinho latiu em apoio.'; } }
  ]
});

B.ev({
  id: 'tn_tattoo_2', min: 18, max: 21, p: 0.4, icon: '😱', title: 'Tatuagem descoberta',
  cond: G => sagaEm('tattoo', 'escondida')(G) && pais().length > 0,
  setup: () => { const p = par(); return p ? { p, d: B.flag('tn_tattoo_d') || 'uma estrelinha', onde: B.pick(['na piscina do clube', 'no churrasco de família, quando a camiseta subiu', 'numa foto marcada no Bobogram', `quando ${ele(p)} entrou no seu quarto sem bater`]) } : null; },
  text: (G, c) => `${Seu(c.p)} viu sua tatuagem secreta ${c.onde}. O silêncio na casa é ensurdecedor.`,
  choices: [
    { t: 'Confessar tudo', fx: (G, c) => { saga('tattoo', 'fim'); S('karma', 2);
      if (L(0.55)) { B.bond(c.p, 2); return ok(`Depois de um sermão de 40 minutos sobre confiança, ${seu(c.p)} perguntou se doeu. Doeu. ${B.cap(ele(c.p))} riu. Paz selada.`); }
      B.bond(c.p, -8); castigo(); return ruim(`${Seu(c.p)} ouviu tudo e respondeu com um gelo do tamanho da tatuagem: pequeno, mas eterno.`); } },
    { t: 'Jurar que é de henna', fx: (G, c) => { saga('tattoo', 'fim');
      if (L(0.3)) { S('hap', 2); return `${Seu(c.p)} acreditou e está esperando sumir há oito meses. Uma hora vai ter que contar.`; }
      B.bond(c.p, -8); castigo(); return ruim(`${Seu(c.p)} esfregou com bucha e sabão. Não saiu. Nem a tatuagem, nem a bronca.`); } },
    { t: 'Dizer que é uma homenagem', fx: (G, c) => { saga('tattoo', 'fim');
      if (charme(0.45)) { B.bond(c.p, 5); S('hap', 3); return ok(`Você jurou que a tatuagem representa ${seu(c.p)}, "a pessoa mais importante da sua vida". ${B.cap(ele(c.p))} chorou e te abraçou. Gênio do improviso.`); }
      B.bond(c.p, -6); return `${Seu(c.p)} perguntou o que ${c.d} tinha a ver com ${ele(c.p)}. Você travou. Ninguém sabia, nem você.`; } }
  ]
});

B.ev({
  id: 'tn_esporte_novo', min: 12, max: 16, p: 0.05, icon: '🥋', title: 'Esporte novo',
  text: 'O centro comunitário do bairro abriu aulas grátis. Você quer experimentar alguma coisa nova.',
  choices: [
    { t: 'Jiu-jitsu', fx: () => { B.skill('luta', 6); S('hea', 3);
      if (brabo(0.4)) { S('hap', 4); return ok('Na terceira aula você já sabia cair sem se machucar, o que é mais do que muito adulto sabe.'); }
      S('hap', -1); return `Você foi finalizad${B.o()} por uma criança de 9 anos. Ela foi muito educada.`; } },
    { t: 'Dança de rua', fx: () => { B.skill('danca', 6); S('hap', 4);
      if (hab('danca', 0.35)) { pop(3); return ok('Você aprendeu um passo que nem o professor faz direito. Os vídeos de treino estão bombando.'); }
      return 'Você treinou o mesmo passo 400 vezes. Ainda parece que está espantando um mosquito. Mas está feliz.'; } },
    { t: 'Natação', fx: () => { B.skill('natacao', 6); S('hea', 4); return 'Você nada cachorrinho com uma elegância inédita. O professor chama de "estilo livre... livre até demais".'; } },
    { t: 'Clube de xadrez da praça', fx: () => { B.skill('xadrez', 6); S('int', 2);
      if (L(0.4)) { S('hap', 5); B.setFlag('lt_osvaldo', B.G.year); return ok('Você ganhou do Seu Osvaldo, campeão da praça há 30 anos. Ele pede revanche todo domingo desde então.'); }
      return 'Você perdeu 40 partidas seguidas pro Seu Osvaldo. Ele te chama de "promessa". Por educação.'; } }
  ]
});

// ---------- corpo e identidade: automáticos ----------

B.ev({
  id: 'tn_perfume_feira', min: 12, max: 16, p: 0.04, icon: '🧴', title: 'Perfume importado',
  fx: () => 'Você comprou na feira um perfume chamado "Bobári Bléqui" e passa meio frasco por dia. Todo mundo sabe quando você chega. E por onde você passou.'
});

B.ev({
  id: 'tn_diario', min: 12, max: 15, p: 0.04, icon: '📓', title: 'Querido diário',
  fx: () => 'Você começou um diário secreto. Escreveu "Querido diário" três vezes, uma lista de crushes e desistiu na segunda página.'
});

B.ev({
  id: 'tn_sono', min: 13, max: 19, p: 0.04, once: false, icon: '😴', title: 'Hibernação',
  cond: () => cd('tn_sono_y', 3),
  fx: () => { marca('tn_sono_y'); S('hea', 1); const p = par(); return `Você dormiu 14 horas seguidas no sábado. ${p ? Seu(p) : 'Alguém da família'} veio conferir se você ainda estava viv${B.o()}.`; }
});

B.ev({
  id: 'tn_espelho', min: 13, max: 17, p: 0.04, icon: '🪞', title: 'Decisão difícil',
  fx: () => 'Você passou 40 minutos na frente do espelho decidindo qual camiseta preta usar. Usou a camiseta preta.'
});

// =====================================================================
// INTERNET E GAMES
// =====================================================================

B.ev({
  id: 'tn_dancinha', min: 12, max: 17, p: 0.07, icon: '💃', title: 'Dancinha viral',
  text: 'Tem uma dancinha nova bombando no BoboTok e você precisa gravar a sua versão. É praticamente uma obrigação social.',
  choices: [
    { t: 'Ensaiar e acertar o tempo', sub: 'minijogo', fx: async () => {
      const r = await B.mini.timing({ title: '💃 Dancinha', sub: 'Pare na zona verde, no tempo da batida!', speed: 1 });
      B.skill('danca', 2 + (r || 0));
      if (r >= 2) { B.followers(B.rand(2000, 9000)); B.fame(1); S('hap', 8); return ok('Coreografia perfeita, cabelo voando no tempo certo. Seu vídeo passou de 100 mil visualizações!'); }
      if (r === 1) { B.followers(B.rand(50, 400)); S('hap', 3); return 'Ficou boa! Os amigos curtiram, a tia comentou "arrasou" e um desconhecido mandou um foguinho.'; }
      S('hap', -2); return 'Você errou o passo final e caiu em cima do sofá. Postou mesmo assim. O tombo teve mais views que a dança.'; } },
    { t: 'Gravar com a avó', cond: () => !!avo(), fx: () => { const v = avo(); B.bond(v, 8);
      if (L(0.35)) { B.followers(B.rand(3000, 15000)); B.fame(1); S('hap', 8); return ok(`${Seu(v)} roubou a cena com um passinho dos anos 70. Vocês viralizaram! Agora ${ele(v)} quer cachê.`); }
      S('hap', 4); return `${Seu(v)} errou todos os passos e riu o vídeo inteiro. Poucas visualizações, muito amor.`; } },
    { t: 'Gravar no supermercado', fx: () => {
      if (L(0.4)) { B.followers(B.rand(500, 3000)); S('hap', 5); return 'Você dançou no corredor dos enlatados e o vídeo bombou. Até o gerente comentou "kkk".'; }
      S('hap', -3); return ruim(`O segurança apareceu no meio do vídeo. Você terminou a dancinha sendo acompanhad${B.o()} até a saída. Virou meme do mesmo jeito.`); } }
  ]
});

B.ev({
  id: 'tn_desafio', min: 12, max: 17, p: 0.05, icon: '⚠️', title: 'Desafio viral',
  setup: () => ({ d: B.pick(['comer uma pimenta "Bobo Reaper" inteira', 'pular do muro da garagem num colchão', 'tomar dois litros de refrigerante com bala de menta']) }),
  text: (G, c) => `O desafio do momento no BoboTok é ${c.d}. A galera já está com o celular apontado pra você.`,
  choices: [
    { t: 'Fazer o desafio', fx: () => {
      if (brabo(0.35)) { B.followers(B.rand(200, 1500)); pop(4); S('hap', 3); return 'Você completou e sobreviveu. O vídeo bombou, mas seu estômago (e seu orgulho) nunca mais foram os mesmos.'; }
      S('hea', -10); S('hap', -6); paisBond(-4); return ruim('Deu errado. Você passou a tarde no pronto-socorro, com o vídeo bombando e a família furiosa. O médico pediu pra você nunca mais fazer isso. Ele também tinha visto o vídeo.'); } },
    { t: 'Fazer uma paródia segura', fx: () => {
      if (charme(0.35)) { B.followers(B.rand(1000, 5000)); S('hap', 5); return ok('Você gravou "o desafio de comer uma bolacha de água e sal sem beber água". Muito mais engraçado. Muito menos hospital.'); }
      S('hap', 2); return 'A paródia não pegou, mas você continua com todos os ossos no lugar, o que na sua turma virou exceção.'; } },
    { t: 'Denunciar o vídeo', fx: () => { S('karma', 3); pop(-2); S('int', 1); return `Você denunciou o desafio e o vídeo saiu do ar. A galera te chamou de chat${B.o()}. Sua saúde te chamou de inteligente.`; } }
  ]
});

// --- mini-saga: time de e-sports ---
B.ev({
  id: 'tn_esports_1', min: 13, max: 17, p: 0.05, icon: '🕹️', title: 'Time de e-sports',
  text: 'Abriram inscrições pro campeonato online de "Bobo Legends", e um time do bairro precisa de mais uma pessoa.',
  choices: [
    { t: 'Entrar no ataque', fx: () => { saga('esports', 'atk'); S('hap', 3); return 'Você é quem entra na frente gritando. Lá em casa acham que você está brigando com alguém às 23h. Você está.'; } },
    { t: 'Entrar como suporte', fx: () => { saga('esports', 'sup'); S('karma', 1); return 'Você é o suporte: cura todo mundo e ninguém agradece. Treino perfeito pra vida adulta.'; } },
    { t: () => `Ser ${B.g('o técnico', 'a técnica')} do time`, fx: () => { saga('esports', 'tec'); S('int', 2); return 'Você assiste, anota e grita estratégias. O time não te ouve, mas os resultados melhoraram.'; } },
    { t: 'Não entrar', fx: () => 'Você recusou. Duas semanas depois, o time estava no jornal do bairro. Você não está chorando, é poeira no teclado.' }
  ]
});

const finalEsports = (bonus, texto) => {
  saga('esports', 'fim');
  if (L(0.4 + bonus)) { const v = ganha(B.rand(1000, 3000)); B.followers(B.rand(500, 3000)); B.fame(1); S('hap', 10); B.memory('Campe' + B.g('ão', 'ã') + ' de e-sports do bairro', '🏆');
    return ok(`${texto} CAMPEÕES! O troféu é de plástico, mas sua parte do prêmio, ${v}, é de verdade. ${pais().length ? 'Lá em casa ainda chamam de "joguinho".' : 'Ninguém mais chama de "joguinho".'}`); }
  S('hap', -4); return `${texto} Vice-campeões. Perderam no último segundo porque alguém (não você, jura) foi ao banheiro. Mesmo assim, o shopping inteiro aplaudiu.`;
};
B.ev({
  id: 'tn_esports_2', min: 14, max: 18, p: 0.4, icon: '🏆', dx: 'A final de e-sports', title: 'A grande final',
  cond: sagaEm('esports', 'atk', 'sup', 'tec'),
  text: 'Seu time chegou à final presencial do "Bobo Legends", numa arena montada no shopping. Tem até narrador gritando.',
  choices: [
    { t: 'Jogar com tudo', fx: () => finalEsports((B.me().int - 50) / 200 + (B.trait('genio') ? 0.1 : 0), 'Mãos suando, coração a mil.') },
    { t: 'Usar a estratégia secreta', fx: () => esperto(-0.1) ? finalEsports(0.25, 'A estratégia secreta funcionou como relógio.') : finalEsports(-0.2, 'A estratégia era tão secreta que nem o seu time entendeu.') },
    { t: 'Fazer amizade com o time rival', fx: () => { saga('esports', 'fim'); novo('amigo', { bond: 60 }); S('hap', 3);
      return 'Vocês perderam, mas saíram de lá com um grupo novo no ZapZap e convite pra jogar com o time rival. Rival nada, agora são parças.'; } }
  ]
});

B.ev({
  id: 'tn_moderador', min: 13, max: 17, p: 0.04, icon: '🛡️', title: 'Poder no chat',
  text: () => `Um streamer famoso, o "ZéDoGame", te fez ${B.g('moderador', 'moderadora')} do chat da live dele. Poder demais pra uma pessoa só.`,
  choices: [
    { t: 'Banir trolls com mão de ferro', fx: () => { S('hap', 4); B.followers(B.rand(100, 400)); return ok('Você baniu 3 mil trolls numa noite. O chat virou um lugar civilizado. Agora te chamam de "Xerife".'); } },
    { t: 'Ser gente boa e deixar rolar', fx: () => {
      if (L(0.5)) { B.followers(B.rand(200, 1000)); S('hap', 5); return ok('O chat virou uma bagunça divertida e o ZéDoGame te mandou um salve ao vivo!'); }
      S('hap', -2); return 'O chat virou um caos tão grande que a live caiu. Você perdeu o cargo, mas ganhou histórias.'; } },
    { t: 'Apertar todos os botões pra ver o que acontece', fx: () => { B.followers(B.rand(500, 2000)); S('hap', 2);
      return `Você baniu o ZéDoGame do próprio canal. Virou o clipe mais visto do ano. Você foi demitid${B.o()} e ficou famos${B.o()} no mesmo minuto.`; } }
  ]
});

B.ev({
  id: 'tn_perfil_fake', min: 13, max: 17, p: 0.04, icon: '🎭', title: 'Perfil fake',
  text: 'Alguém criou um perfil fake seu no Bobogram, com sua foto, postando poemas horríveis sobre pão de queijo.',
  choices: [
    { t: 'Denunciar', fx: () => {
      if (L(0.6)) { S('hap', 1); return 'O perfil caiu em dois dias. Os poemas sobre pão de queijo, infelizmente, vivem pra sempre na memória coletiva.'; }
      S('hap', -3); return 'A plataforma respondeu que o perfil "não viola as diretrizes". Agora ele tem mais seguidores que o seu.'; } },
    { t: 'Descobrir quem foi', fx: () => {
      if (esperto(-0.05)) { pop(4); S('int', 2); return ok('Você analisou o horário dos posts e o jeito de escrever "biscoito". Era o vizinho do 302. Ele pediu desculpas com um pão de queijo de verdade.'); }
      S('hap', -2); return 'Você acusou três pessoas erradas. Agora tem três desafetos e o perfil fake continua postando.'; } },
    { t: 'Seguir o fake e comentar tudo', fx: () => { B.followers(B.rand(200, 1500)); S('hap', 4);
      return `Você comentou "que poema lindo, me identifiquei" em todos os posts. A internet amou sua treta consigo mesm${B.o()}. O fake desistiu de vergonha.`; } }
  ]
});

B.ev({
  id: 'tn_cancelado', min: 13, max: 18, p: 0.04, icon: '🍍', title: 'Cancelamento',
  setup: G => ({ o: B.pick(!G || G.country === 'BR' ? ['pizza com abacaxi é a melhor pizza', 'biscoito e bolacha são a mesma coisa', 'feijão por cima do arroz é errado', 'café com sal é bom'] : ['pizza com abacaxi é a melhor pizza', 'cereal é um tipo de sopa', 'queijo com geleia é sobremesa', 'café com sal é bom']) }),
  text: (G, c) => `Você comentou que "${c.o}" e foi cancelad${B.o()} pela internet do bairro. Já tem até hashtag.`,
  choices: [
    { t: 'Vídeo de desculpas chorando', fx: () => {
      if (L(0.5)) { B.followers(B.rand(100, 500)); return 'Seu vídeo de desculpas foi tão dramático que viralizou. Agora você é "aquela pessoa do vídeo de desculpas". Melhor que antes?'; }
      S('hap', -3); return 'Disseram que o choro foi falso. Foi verdadeiro. Mas ninguém vai acreditar até surgir a próxima polêmica.'; } },
    { t: 'Dobrar a aposta', fx: () => {
      if (charme(0.4)) { B.followers(B.rand(500, 3000)); pop(3); S('hap', 4); return ok('Você postou uma foto comendo exatamente isso, com legenda desafiadora. A pizzaria do bairro pôs o seu nome no sabor. Ninguém pede.'); }
      pop(-5); S('hap', -4); return ruim('Dobrar a aposta só piorou. Três tias te removeram do grupo da família.'); } },
    { t: 'Sumir das redes por uma semana', fx: () => { S('hap', 4); S('hea', 1); return 'Você saiu das redes, tomou sol e conversou com gente de verdade. Quando voltou, ninguém lembrava. A internet tem memória de peixe.'; } }
  ]
});

B.ev({
  id: 'tn_seguidores', min: 13, max: 17, p: 0.04, icon: '🤖', title: 'Seguidores em promoção',
  setup: () => ({ v: P(25) }),
  text: (G, c) => `Apareceu um anúncio: "1.000 seguidores por apenas ${R$(c.v)}! Fique famoso HOJE!"`,
  choices: [
    { t: 'Comprar', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.followers(1000);
      if (L(0.4)) { B.followers(-1500); S('hap', -4); return ruim('Os seguidores eram robôs chamados "user84736". A plataforma apagou todos, e de brinde levou metade dos seus seguidores de verdade.'); }
      S('hap', 1); return 'Agora você tem mil seguidores que comentam "nice pic" até em foto de feijoada. A fama é isso?'; } },
    { t: 'Crescer no orgânico', fx: () => { B.followers(B.rand(20, 150)); S('hap', 2); return 'Você postou todo dia, respondeu todo mundo e conquistou cada seguidor no braço. Poucos, mas reais (um deles é sua tia).'; } },
    { t: 'Perfil privado e só foto de pôr do sol', fx: () => { S('hap', 3); return 'Perfil fechado, 43 seguidores, só amigos e pores do sol. Paz de espírito: 100%.'; } }
  ]
});

// ---------- internet: automáticos ----------

B.ev({
  id: 'tn_lag', min: 12, max: 17, p: 0.04, once: false, icon: '📶', title: 'Lag',
  cond: () => cd('tn_lag_y', 3),
  fx: () => { marca('tn_lag_y'); S('hap', -2); return 'A internet caiu no meio da partida decisiva. Você perdeu semanas de progresso e um pouco da fé na humanidade.'; }
});

B.ev({
  id: 'tn_testes', min: 12, max: 16, p: 0.04, icon: '🥔', title: 'Autoconhecimento',
  fx: () => 'Você fez 34 testes do tipo "que personagem você é". Deu "batata" em 12. Os testes sabem de alguma coisa.'
});

B.ev({
  id: 'tn_madrugada_game', min: 12, max: 17, p: 0.04, icon: '🌙', title: 'Madrugada gamer',
  fx: G => { S('hea', -1); const h = B.sys && B.sys.home, pr = !!(h && h.predio && h.predio(G)); // prédio dos pais ou casa
    return `Você jogou até as 4h da manhã, gritou "NÃÃÃO!" na última partida e acordou a vizinhança inteira. ${pr ? 'O síndico mandou um comunicado.' : 'A vizinha foi reclamar no portão logo cedo, ainda de bobs.'}`; }
});

B.ev({
  id: 'tn_figurinha', min: 12, max: 17, p: 0.04, icon: '🍍', title: 'Virou figurinha',
  fx: () => 'Sua foto de bebê com chapéu de abacaxi virou figurinha no grupo da família. Agora é usada pra responder qualquer coisa.'
});

B.ev({
  id: 'tn_algoritmo', min: 13, max: 19, p: 0.04, icon: '🐶', title: 'O algoritmo',
  fx: () => { S('hap', 2); return 'O algoritmo do BoboTok percebeu que você estava pra baixo antes de você mesm' + B.o() + ' perceber. Começou a mandar vídeo de cachorro. No quarto dia mandou anúncio de ração.'; }
});

B.ev({
  id: 'tn_audio_errado', min: 13, max: 17, p: 0.04, icon: '🎙️', title: 'Áudio no lugar errado',
  fx: () => { S('hap', -2); return 'Você mandou um áudio de quatro minutos reclamando do grupo... no próprio grupo. Você considerou seriamente mudar de cidade.'; }
});

// =====================================================================
// MÚSICA, SHOWS E FÃS
// =====================================================================

// --- mini-saga: fã número 1 ---
const IDOLOS = [
  { n: 'Luanzinho Bobo', a: 'o Luanzinho Bobo', de: 'do Luanzinho Bobo' },
  { n: 'Bobo Boys', a: 'os Bobo Boys', de: 'da banda Bobo Boys' },
  { n: 'Bebel Bobonce', a: 'a Bebel Bobonce', de: 'da cantora Bebel Bobonce' },
  { n: 'BOBO-X', a: 'o BOBO-X', de: 'do grupo de k-pop BOBO-X' }
];
const idolo = () => IDOLOS[B.flag('tn_fa_idolo') || 0] || IDOLOS[0];

B.ev({
  id: 'tn_fa_1', min: 12, max: 16, p: 0.05, icon: '⭐', dx: 'Fã número 1', title: 'Fã número 1',
  setup: () => ({ i: B.rand(0, IDOLOS.length - 1) }),
  text: (G, c) => `Você virou fã ${B.g('obcecado', 'obcecada')} ${IDOLOS[c.i].de}. Paredes cobertas de pôster, playlist em loop e conhecimento enciclopédico sobre o signo, a comida favorita e o nome do cachorro do ídolo.`,
  choices: [
    { t: 'Criar um fã-clube', fx: (G, c) => { saga('fa', 'clube'); B.setFlag('tn_fa_idolo', c.i); B.followers(B.rand(100, 800)); S('hap', 5);
      return ok('Você fundou o fã-clube oficial-não-oficial do bairro. Já são 300 membros e uma briga interna sobre o nome.'); } },
    { t: 'Colecionar tudo', fx: (G, c) => { saga('fa', 'colecao'); B.setFlag('tn_fa_idolo', c.i); const v = Math.min(Math.max(0, B.cash()), P(B.rand(100, 300))); if (v > 0) B.money(-v); S('hap', 6);
      return 'Pôster, chaveiro, caneca e um travesseiro com o rosto do ídolo. Seu quarto é um museu. Sua carteira é um deserto.'; } },
    { t: () => `Ser fã discret${B.o()}`, fx: (G, c) => { saga('fa', 'discreto'); B.setFlag('tn_fa_idolo', c.i); S('hap', 2);
      return 'Você ouve escondido e nega em público. Mas sabe todas as letras, inclusive as do álbum que ninguém gosta.'; } }
  ]
});

const noShow = (extra) => {
  const i = idolo();
  if (L(0.25 + extra)) { S('hap', 15); B.addItem({ kind: 'item', name: `Foto autografada (${i.n})`, icon: '🖼️', value: P(200) }); B.memory(`Conheceu ${i.a} no camarim`, '🌟');
    return ok(`Primeira fila e, no fim, você foi sortead${B.o()} pro camarim! Você abraçou ${i.a}, chorou e esqueceu o próprio nome. Melhor dia da vida.`); }
  S('hap', 9); B.memory(`Show ${i.de}`, '🎤'); return ok('Você cantou todas, chorou em três e jura que rolou contato visual no refrão. Rolou.');
};
B.ev({
  id: 'tn_fa_2', min: 13, max: 18, p: 0.4, icon: '🎤', title: 'Show do ídolo!',
  cond: sagaEm('fa', 'clube', 'colecao', 'discreto'),
  setup: () => ({ v: P(B.rand(250, 450)) }),
  text: (G, c) => `ANUNCIARAM O SHOW ${idolo().de.toUpperCase()} NA SUA CIDADE! Ingressos a ${R$(c.v)}. Você gritou tão alto que o vizinho bateu na parede.`,
  choices: [
    { t: 'Comprar e acampar na fila', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { saga('fa', 'fim'); B.money(-c.v); S('hea', -3); return noShow(B.flag('tn_fa') === 'clube' ? 0.15 : 0.05); } },
    { t: 'Implorar o ingresso de presente', cond: () => pais().length > 0, fx: () => { saga('fa', 'fim');
      if (rico() || charme(0.4)) { paisBond(2); return noShow(0); }
      S('hap', -4); return 'Não rolou. Você assistiu pela live com a cara mais triste do Brasil, cantando junto mesmo assim.'; } },
    { t: 'Concorrer ao ingresso na rádio', fx: () => { saga('fa', 'fim');
      if (L(0.2)) return noShow(0);
      S('hap', -2); return 'Você ligou 214 vezes pra rádio. Na 215ª atenderam: era engano. Pelo menos você decorou o número.'; } },
    { t: 'Assistir pela live', fx: () => { saga('fa', 'fim'); S('hap', 3); return 'Você assistiu à live inteira no quarto, de pijama, cantando alto. Alguém bateu na porta pra ver se estava tudo bem. Estava ótimo.'; } }
  ]
});

B.ev({
  id: 'tn_festival', min: 16, max: 19, p: 0.04, icon: '🎪', title: 'Primeiro festival',
  setup: () => ({ a: amg(), v: P(B.rand(180, 350)) }),
  text: (G, c) => `Primeiro festival de música sem adulto por perto: o "Bobopalooza". ${B.first(c.a)} já comprou o ingresso e jura que vai ser histórico.`,
  choices: [
    { t: 'Ir pra grade a qualquer custo', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(real(c), 4); S('hea', -3);
      if (L(0.6)) { S('hap', 10); B.memory('Primeiro festival', '🎪'); return ok(`Oito horas na grade, sem comer, sem sentar e sem arrependimento. Você voltou rouc${B.o()} e feliz.`); }
      S('hap', 4); B.disease('resfriado'); return 'Choveu o festival inteiro. Você voltou com lama até a alma, um resfriado e as melhores fotos da sua vida.'; } },
    { t: 'Ficar no fundo, perto da comida', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(real(c), 3); S('hap', 6); S('hea', -1);
      return `Você viu os shows pelo telão, sentad${B.o()} na grama, comendo um hambúrguer caro e ruim. Perfeito.`; } },
    { t: 'Trabalhar no festival vendendo água', fx: () => { const v = ganha(B.rand(150, 300)); S('hea', -2); S('hap', 3);
      return `Você vendeu água o dia todo e viu metade dos shows de graça. Ganhou ${v} e uma marquinha de crachá.`; } },
    { t: 'Acompanhar pelos stories', fx: (G, c) => { S('hap', -3); return `Você viu o festival inteiro em pedacinhos de 15 segundos nos stories de ${B.first(c.a)}. Uma dor moderna.`; } }
  ]
});

B.ev({
  id: 'tn_batalha_rima', min: 13, max: 18, p: 0.04, icon: '🎙️', title: 'Batalha de rima',
  text: 'Toda sexta tem batalha de rima na praça. Hoje o MC chamou você pro meio da roda.',
  choices: [
    { t: 'Entrar e rimar', fx: () => { B.skill('escrita', 3);
      if (L(0.25 + B.skill('escrita') / 150 + (B.trait('carismatico') ? 0.15 : 0) - (B.trait('timido') ? 0.15 : 0))) { pop(6); S('hap', 8); B.followers(B.rand(100, 800));
        return ok(`Você rimou "feijão" com "coração" e "boleto" com "esqueleto". A praça veio abaixo. ${B.g('Campeão', 'Campeã')} da noite!`); }
      S('hap', -4); return 'Você travou no segundo verso e rimou "casa" com "casa". O público foi gentil e gritou "pelo menos tentou!".'; } },
    { t: () => `Ser ${B.g('jurado', 'jurada')}`, fx: () => { pop(2); S('hap', 2); return 'Você julgou com rigor e imparcialidade e deu a vitória pro MC que rimou "pastel" com "chapéu". Polêmico, mas justo.'; } },
    { t: 'Filmar tudo', fx: () => { B.skill('fotografia', 3); B.followers(B.rand(50, 500)); return 'Seu vídeo da batalha rodou o bairro. Você virou cinegrafista oficial das sextas.'; } }
  ]
});

B.ev({
  id: 'tn_karaoke', min: 12, max: 17, p: 0.04, icon: '🎤', title: 'Karaokê do tio',
  fx: () => {
    if ((B.skill('canto') || 0) >= 30 || L(0.3)) { B.skill('canto', 2); S('hap', 4); return ok('No karaokê do aniversário do tio, você cantou e a família inteira parou pra ouvir. Até o garçom aplaudiu.'); }
    B.skill('canto', 1); return 'No karaokê do aniversário do tio, você cantou uma balada romântica e fez 12 pontos. O tio, que não sabe a letra de nada, fez 98.';
  }
});

// =====================================================================
// ESPORTE E RUA
// =====================================================================

// --- mini-saga: o time do bairro ---
B.ev({
  id: 'tn_varzea_1', min: 12, max: 17, p: 0.05, icon: '⚽', title: 'Time do bairro',
  text: 'O time do bairro, o "Unidos da Rua de Baixo", vai disputar o campeonato da região e está recrutando.',
  choices: [
    { t: 'Jogar na linha', fx: () => { saga('varzea', 'jogador'); B.skill('futebol', 5); S('hea', 2); return 'Você entrou no time. O uniforme é dois números maior e o campo tem um formigueiro na grande área. Perfeito.'; } },
    { t: () => `Ser ${B.g('goleiro', 'goleira')}`, fx: () => { saga('varzea', 'goleiro'); B.skill('futebol', 3); S('hea', 2); return `Ninguém queria ir pro gol, então você foi. Agora é ídolo ou culpad${B.o()}, dependendo do domingo.`; } },
    { t: () => `Ser ${B.g('técnico', 'técnica')} e gritar da beira`, fx: () => { saga('varzea', 'tecnico'); S('int', 1); return 'Você não joga, mas grita "MARCA!" com a autoridade de quem já assistiu a muita Copa pela TV.'; } },
    { t: 'Só torcer', fx: () => { S('hap', 2); return 'Você preferiu ficar de fora, mas vai torcer com faixa, corneta e tudo.'; } }
  ]
});

const finalVarzea = (venceu, texto) => {
  saga('varzea', 'fim');
  if (venceu) { S('hap', 10); pop(6); B.skill('futebol', 3); B.memory('Campe' + B.g('ão', 'ã') + ' do campeonato do bairro', '🏆');
    return ok(`${texto} É CAMPEÃO! O Unidos da Rua de Baixo levantou a taça, teve carreata de bicicleta e você foi carregad${B.o()} nos ombros até a padaria.`); }
  S('hap', -5); return `${texto} Vice. A Vila Esperança comemorou na sua cara, mas a resenha com guaraná durou até de noite. Ano que vem tem mais.`;
};
B.ev({
  id: 'tn_varzea_2', min: 13, max: 18, p: 0.4, icon: '🏆', dx: 'A final do time do bairro', title: 'Final do campeonato',
  cond: sagaEm('varzea', 'jogador', 'goleiro', 'tecnico'),
  text: 'Final contra a arquirrival Vila Esperança. Arquibancada de tijolo lotada, churrasquinho na esquina e empate no último minuto. Vai pros pênaltis!',
  choices: [
    { t: 'Bater o pênalti decisivo', sub: 'minijogo', cond: () => B.flag('tn_varzea') !== 'tecnico', fx: async () => {
      const g = await B.mini.penalty({ n: 1, title: '⚽ Pênalti decisivo', sub: 'Escolha o canto!' });
      return finalVarzea(!!g, g ? 'Você correu, bateu... e a bola beijou a rede!' : 'Você correu, bateu... e o goleiro adivinhou.'); } },
    { t: 'Confiar no time', fx: () => finalVarzea(L(0.45 + (B.trait('atleta') ? 0.1 : 0)), 'Você roeu todas as unhas na beira do campo.') },
    { t: 'Escolher os batedores no par ou ímpar', cond: () => B.flag('tn_varzea') === 'tecnico', fx: () => finalVarzea(L(0.5), 'Metodologia científica: par ou ímpar.') }
  ]
});

B.ev({
  id: 'tn_bike', min: 12, max: 16, p: 0.04, icon: '🚲', title: 'Rolê de bike',
  setup: () => ({ a: amg() }),
  text: (G, c) => `${B.first(c.a)} propôs um rolê de bicicleta até a cidade vizinha. São 20 km. "É tudo descida", garantiu.`,
  choices: [
    { t: 'Bora!', fx: (G, c) => { B.bond(real(c), 5); S('hea', 3);
      if (brabo(0.5)) { S('hap', 6); return ok('Na ida era tudo descida. Na volta, tudo subida. Vocês chegaram empurrando a bike às 21h, e alguém sugeriu repetir no sábado. Ninguém respondeu.'); }
      S('hea', -4); paisBond(-3); return ruim('O pneu furou no quilômetro 12. Vocês voltaram de carona num caminhão de melancia, e a família quase teve um treco.'); } },
    { t: 'Empinar a bike no caminho', fx: () => {
      if (L(0.4)) { pop(3); S('hap', 4); return 'Você empinou por 50 metros. Uma senhora aplaudiu da janela.'; }
      S('hea', -5); return ruim('Você empinou por meio segundo e conheceu o asfalto de perto. Joelho ralado, orgulho ralado.'); } },
    { t: 'Ir só até a padaria da esquina', fx: () => { S('hap', 2); return 'Você pedalou até a padaria e comprou um sonho. Às nove da noite o pessoal passou na sua porta, de carona, e perguntou se tinha sobrado.'; } }
  ]
});

B.ev({
  id: 'tn_pelada_chuva', min: 12, max: 17, p: 0.04, icon: '🌧️', title: 'Pelada na chuva',
  fx: () => { S('hap', 4); S('hea', 1); B.skill('futebol', 1); return 'Pelada na rua debaixo de chuva: você voltou com lama até as orelhas, um chinelo a menos e a melhor tarde do ano.'; }
});

// =====================================================================
// AVENTURAS E VIAGENS
// =====================================================================

// --- mini-saga: acampamento de férias ---
B.ev({
  id: 'tn_acampamento_1', min: 12, max: 15, p: 0.04, icon: '🏕️', title: 'Acampamento de férias',
  cond: () => pais().length > 0,
  text: () => `${quem('te mandou', 'te mandaram')} pro "Acampamento Bobo Feliz": uma semana de gincana, fogueira, mosquito e nenhum wi-fi.`,
  choices: [
    { t: 'Se jogar na gincana', fx: () => { saga('acamp', 'gincana'); S('hea', 3); S('hap', 5);
      if (L(0.5)) return ok('Sua equipe venceu a gincana! Você comeu farinha, carregou ovo na colher e ganhou uma medalha de papelão que vai guardar pra sempre.');
      return 'Sua equipe perdeu todas as provas, mas ganhou o prêmio de "mais animada", que todo mundo sabe que é o de consolação.'; } },
    { t: 'Viver um romance de acampamento', cond: () => !B.partner(), fx: () => { const n = novo('conhecido', { g: gCrush(), bond: 70 }); B.setFlag('tn_acamp_npc', n.id); saga('acamp', 'romance'); S('hap', 8);
      return ok(`Você e ${B.first(n)} ficaram de mãos dadas na fogueira e juraram se ver no próximo verão. Amor de acampamento: intenso e com cheiro de repelente.`); } },
    { t: 'Passar a semana com saudade de casa', fx: () => { saga('acamp', 'saudade'); paisBond(5); S('hap', -2);
      return 'Você ligou pra casa todo dia do telefone da secretaria. Voltou valorizando até o feijão requentado.'; } }
  ]
});

B.ev({
  id: 'tn_acampamento_2', min: 13, max: 17, p: 0.4, icon: '🔥', title: 'De volta ao acampamento',
  cond: sagaEm('acamp', 'gincana', 'romance', 'saudade'),
  setup: () => { const n = npcFlag('tn_acamp_npc'); return { f: B.flag('tn_acamp'), n: n && n.rel === 'conhecido' ? n : null }; },
  text: (G, c) => c.f === 'romance' && c.n ? `Você voltou ao Acampamento Bobo Feliz e ${B.first(c.n)} também está lá. Um ano depois. Mesma fogueira.` : `Você voltou ao Acampamento Bobo Feliz, agora como ${B.g('veterano', 'veterana')}. Os novatos te olham com respeito (e medo).`,
  choices: [
    { t: 'Reacender a chama', cond: (G, c) => c.f === 'romance' && !!c.n && !B.partner(), fx: (G, c) => { saga('acamp', 'fim');
      if (L(0.45)) { c.n.rel = 'namorado'; c.n.together = 0; B.bond(c.n, 10); S('hap', 10); B.memory(`Começou a namorar ${B.first(c.n)}`, '💘'); return ok('Bastou um olhar na fogueira. Vocês estão namorando, agora com Bobogram oficial e tudo.'); }
      S('hap', -5); return `${B.first(c.n)} chegou de mãos dadas com outra pessoa. A fogueira esfriou na hora.`; } },
    { t: () => `Virar monitor${B.g('', 'a')} mirim`, fx: () => { saga('acamp', 'fim'); S('karma', 2); S('hap', 4); S('hea', -1);
      return 'Você passou a semana procurando criança perdida no mato e contando história de terror na fogueira. Ganhou respeito e uma picada de marimbondo.'; } },
    { t: 'Organizar uma pegadinha épica', fx: () => { saga('acamp', 'fim');
      if (L(0.5)) { S('hap', 6); return ok('Você encheu a barraca do monitor-chefe de bexigas. Ele riu tanto que te deu o prêmio de "espírito do acampamento".'); }
      S('hap', -2); return 'A pegadinha deu errado e você passou a última noite lavando as panelas da cozinha. Valeu pela lenda.'; } }
  ]
});

// --- mini-saga: intercâmbio de férias ---
B.ev({
  id: 'tn_intercambio_1', min: 15, max: 17, p: 0.04, icon: '✈️', title: 'Intercâmbio de férias',
  setup: () => ({ v: P(9000) }),
  text: 'Uma agência ofereceu um mês de intercâmbio de férias em Bobolândia do Norte, um país gelado onde todo mundo pede desculpa o tempo todo.',
  choices: [
    { t: 'Pedir pra família pagar', cond: () => pais().length > 0, fx: () => {
      if (rico() || L(0.2)) { saga('inter', 'vai'); paisBond(3); S('hap', 6); return ok('Toparam! Você agora tem passaporte, mala e um casaco que parece um edredom.'); }
      S('hap', -3); return 'A resposta foi uma gargalhada de três minutos, seguida de "quem sabe na próxima encarnação".'; } },
    { t: 'Fazer rifa e vaquinha online', fx: () => {
      if (charme(0.35)) { saga('inter', 'vai'); S('hap', 6); S('karma', 1); return ok('Rifa de bolo, vaquinha online e venda de trufa. Faltou um pouco, mas uma tia completou. Você vai!'); }
      const v = ganha(B.rand(100, 300)); return `A vaquinha arrecadou ${v}, o que dá pra chegar até a rodoviária. O intercâmbio fica pra próxima, mas o dinheiro ficou com você.`; } },
    { t: 'Pagar com o próprio dinheiro', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); saga('inter', 'vai'); S('hap', 5); return 'Você esvaziou as economias. Doeu no bolso, mas a mala já está pronta.'; } },
    { t: 'Deixar pra lá', fx: () => 'Você decidiu que o intercâmbio pode esperar. Por enquanto, o mais longe que você vai é a casa ' + (B.vovo('') ? 'da sua avó' : 'de uma tia') + '. Que também é longe.' }
  ]
});

B.ev({
  id: 'tn_intercambio_2', min: 15, max: 19, p: 0.5, icon: '🍁', title: 'Do outro lado do mundo',
  cond: sagaEm('inter', 'vai'),
  text: 'Chegou o intercâmbio! Sua família anfitriã, os Smithbobo, te recebeu com um café da manhã de feijão doce. Feijão. DOCE.',
  choices: [
    { t: 'Falar só inglês e se virar', fx: () => { saga('inter', 'fim'); B.skill('ingles', 10); B.memory('Intercâmbio em Bobolândia do Norte', '✈️');
      if (hab('ingles', 0.4)) { S('hap', 8); return ok(`Na segunda semana você já sonhava em inglês. Na quarta, pediu desculpa pra uma porta. Voltou fluente e educad${B.o()} até demais.`); }
      S('hap', 5); return `Você passou um mês respondendo "yes" pra tudo e acabou ${B.g('inscrito', 'inscrita')} num concurso de comer torta. E ganhou.`; } },
    { t: 'Ensinar a família a fazer brigadeiro', fx: () => { saga('inter', 'fim'); B.skill('culinaria', 3); B.skill('ingles', 5); S('hap', 6); B.memory('Intercâmbio em Bobolândia do Norte', '✈️');
      return ok('Os Smithbobo se apaixonaram por brigadeiro. Até hoje mandam mensagem pedindo a receita de novo, porque sempre erram o ponto.'); } },
    { t: 'Andar só com outros brasileiros', fx: () => { saga('inter', 'fim'); B.skill('ingles', 2); novo('amigo', { bond: 65 }); S('hap', 5); B.memory('Intercâmbio em Bobolândia do Norte', '✈️');
      return 'Você fez amizade com cinco brasileiros e falou português o mês inteiro. Inglês aprendido: "excuse me". Saudade aprendida: muita.'; } }
  ]
});

B.ev({
  id: 'tn_casa_abandonada', min: 12, max: 16, p: 0.04, icon: '🏚️', title: 'A casa abandonada',
  setup: () => ({ a: amg() }),
  text: (G, c) => `Dizem que a casa abandonada no fim da rua é mal-assombrada. ${B.first(c.a)} te desafiou a entrar lá à meia-noite.`,
  choices: [
    { t: 'Entrar com uma lanterna', fx: (G, c) => { const a = real(c); B.bond(a, 4);
      if (brabo(medroso() ? 0.3 : 0.5)) { pop(5); S('hap', 6); return ok('Você entrou e achou... um gato, jornais de 2003 e um sofá mais confortável que o seu. Lenda desvendada, coragem comprovada.'); }
      S('hap', -4); return `Uma porta rangeu, você gritou, o gato gritou, ${B.first(a)} gritou. Vocês correram até em casa sem olhar pra trás. Ninguém fala disso.`; } },
    { t: 'Entrar e gravar pro BoboTube', fx: (G, c) => { B.bond(real(c), 3);
      if (L(0.3)) { B.followers(B.rand(500, 3000)); S('hap', 5); return 'Você gravou um barulho que ninguém conseguiu explicar e o vídeo bombou. Era um pombo. Você nunca vai contar.'; }
      return 'O vídeo só mostra escuridão e a sua respiração ofegante. 12 visualizações, todas suas.'; } },
    { t: 'Dizer que tem compromisso', fx: () => { pop(-2); return '"Tenho que acordar cedo amanhã." Era sábado. Ninguém acreditou, mas também ninguém insistiu.'; } }
  ]
});

B.ev({
  id: 'tn_ultimo_verao', min: 17, max: 19, p: 0.05, icon: '🌅', title: 'O último verão',
  setup: () => (B.G.royal || B.rico(B.G) ? null : { a: amg() }),
  text: (G, c) => `Antes de a vida adulta começar de vez, você, ${B.first(c.a)} e a galera planejam uma viagem pra praia. Orçamento: quase nada. Expectativa: tudo.`,
  choices: [
    { t: 'Casa alugada pra 12 pessoas', cond: () => temGrana(300), fx: (G, c) => { B.money(-P(300)); B.bond(real(c), 6); amigosBond(3); S('hap', 10); B.memory('Viagem de verão com a galera', '🌅');
      return ok('Doze pessoas, um banheiro, sete colchões e um verão que vocês vão contar pros netos. Ninguém dormiu, todo mundo se bronzeou.'); } },
    { t: 'Acampar na praia', fx: (G, c) => { B.bond(real(c), 5); S('hea', -2);
      if (L(0.6)) { S('hap', 8); B.memory('Viagem de verão com a galera', '🌅'); return ok('Barraca na areia, violão, fogueira e o nascer do sol mais bonito da sua vida.'); }
      S('hap', 4); return 'A maré subiu de madrugada e levou a barraca. Vocês terminaram a viagem dormindo no carro do pai de alguém. Rindo.'; } },
    { t: 'Ficar e trabalhar o verão todo', fx: () => { const v = ganha(B.rand(1500, 3000)); S('hap', -2); return `Você trabalhou o verão inteiro e juntou ${v}. A galera mandou 400 fotos da praia. Você viu todas, uma por intervalo de almoço.`; } }
  ]
});

// =====================================================================
// BICOS E PETS
// =====================================================================

// --- mini-saga: a sorveteria ---
B.ev({
  id: 'tn_sorveteria_1', min: 14, max: 17, p: 0.04, icon: '🍨', title: 'Bico na sorveteria',
  cond: () => !B.hasJob(),
  text: 'A sorveteria "Gelato do Bobo" te contratou pras férias. O salário é baixo, mas o sorvete é liberado (com moderação).',
  choices: [
    { t: 'Ser a pessoa mais rápida do balcão', fx: () => { const v = ganha(B.rand(800, 1400)); saga('sorvete', 'rapido'); S('hea', 1);
      return ok(`Uma casquinha a cada 4 segundos. Você ganhou ${v} e o título de funcionári${B.o()} do mês três vezes seguidas (só tinha você).`); } },
    { t: 'Provar todos os sabores', fx: () => { const v = ganha(B.rand(600, 1000)); saga('sorvete', 'gulos'); S('hea', -2); S('hap', 5);
      return `Você provou os 42 sabores. Duas vezes. Ganhou ${v} e alguns quilos.`; } },
    { t: 'Inventar um sabor novo', fx: () => { B.skill('culinaria', 3);
      if (hab('culinaria', 0.3)) { const v = ganha(B.rand(1000, 1600)); saga('sorvete', 'inventor'); S('hap', 5); return ok(`Seu sabor "Pudim de Pão de Queijo" fez fila na calçada. Você ganhou ${v} e moral com o dono.`); }
      const v = ganha(B.rand(600, 900)); saga('sorvete', 'rapido'); return `Seu sabor "Feijoada Gelada" foi... corajoso. Uma pessoa comprou e voltou pra devolver. Mesmo assim, você ganhou ${v} nas férias.`; } }
  ]
});

B.ev({
  id: 'tn_sorveteria_2', min: 15, max: 18, p: 0.35, icon: '🔑', title: 'A chave da sorveteria',
  cond: G => sagaEm('sorvete', 'rapido', 'gulos', 'inventor')(G) && !B.hasJob(),
  text: () => `Nas férias seguintes, o dono da sorveteria viajou e deixou você cuidando da loja no sábado mais quente do ano. Sozinh${B.o()}. Com a chave.`,
  choices: [
    { t: 'Promoção relâmpago: leve 3, pague 2', fx: () => { saga('sorvete', 'fim');
      if (esperto(0)) { const v = ganha(B.rand(400, 800)); S('hap', 5); return ok(`Fila dobrando a esquina, caixa cheio e um bônus de ${v} do dono. Você nasceu pra isso.`); }
      const v = ganha(100); return `A promoção esgotou o estoque às 11h. O resto do dia você vendeu água. O dono suspirou e te pagou ${v}.`; } },
    { t: 'Ligar o som e fazer a festa', fx: () => { saga('sorvete', 'fim'); pop(4); S('hap', 6);
      if (L(0.5)) { const v = ganha(300); return ok(`A sorveteria virou point da galera. Vendas recorde e ${v} de comissão!`); }
      return 'O ar-condicionado pifou com o som no máximo e o sorvete derreteu. A festa continuou, só que de milk-shake.'; } },
    { t: 'Fechar mais cedo e ir pra praia', fx: () => { saga('sorvete', 'fim'); S('karma', -2);
      if (L(0.4)) { S('hap', 6); return 'Ninguém percebeu. Sábado perfeito, com cheiro de protetor solar.'; }
      S('hap', -3); return ruim(`O dono voltou mais cedo e achou a placa "fui à praia, volto amanhã". Foi seu último dia de sorveteir${B.o()}.`); } }
  ]
});

// --- mini-saga: o gato secreto ---
B.ev({
  id: 'tn_gato_1', min: 12, max: 16, p: 0.04, icon: '🐈', dx: 'O gato escondido no quarto', title: 'Hóspede secreto',
  cond: () => pais().length > 0 && !B.npcs('pet').length,
  setup: () => ({ n: B.pick(['Sushi', 'Paçoca', 'Tapioca', 'Bigode', 'Fumaça', 'Pipoca']) }),
  text: () => `Você achou um gatinho miando na chuva. Problema: ${quem('já disse', 'já disseram', false)} mil vezes que bicho em casa, nem pensar.`,
  choices: [
    { t: 'Esconder no quarto', fx: (G, c) => { saga('gato', 'escondido'); B.setFlag('tn_gato_nome', c.n); S('hap', 6); S('karma', 2);
      return `Você batizou o gato de ${c.n}, montou uma caminha numa caixa de sapato e começou uma vida dupla de tutor${B.g('', 'a')} clandestin${B.o()}.`; } },
    { t: 'Levar pra uma ONG', fx: () => { S('karma', 4); S('hap', 1); return ok('A ONG achou um lar pro gatinho em uma semana. Você ganhou uma foto dele de laço no pescoço, no colo da família nova.'); } },
    { t: 'Fazer uma apresentação pra família', fx: (G, c) => {
      if (charme(0.35)) { B.addPet({ species: 'Gato', name: c.n, age: 0 }); S('hap', 8); return ok(`Você apresentou slides sobre "os benefícios de um gato no lar". Aprovado! ${c.n} agora é da família.`); }
      S('hap', -3); S('karma', 1); return 'A apresentação foi rejeitada. O gato foi pra uma ONG e você ficou com os slides.'; } }
  ]
});

B.ev({
  id: 'tn_gato_2', min: 12, max: 17, p: 0.45, icon: '🙀', dx: 'O gato escondido apareceu', title: 'O gato subiu na mesa',
  cond: G => sagaEm('gato', 'escondido')(G) && pais().length > 0,
  setup: () => ({ p: par(), n: B.flag('tn_gato_nome') || 'Bigode' }),
  text: (G, c) => `${c.n}, o gato secreto, apareceu no meio do jantar, desfilou em cima da mesa e roubou o frango do prato ${B.gp(c.p, 'do seu pai', 'da sua mãe')}.`,
  choices: [
    { t: 'Confessar e implorar', fx: (G, c) => { saga('gato', 'fim');
      if (charme(0.5)) { B.addPet({ species: 'Gato', name: c.n, age: 1 }); B.bond(c.p, 2); S('hap', 8); return ok(`Depois de muito drama e um olhar de ${c.n} digno de cinema, ${seu(c.p)} cedeu. ${c.n} é oficialmente da família.`); }
      S('hap', -6); S('karma', 1); return ruim(`${Seu(c.p)} foi irredutível. ${c.n} foi morar com a vizinha, e você visita toda tarde.`); } },
    { t: 'Fingir que nunca viu esse gato', fx: (G, c) => { saga('gato', 'fim');
      if (L(0.25)) { B.addPet({ species: 'Gato', name: c.n, age: 1 }); S('hap', 5); return `Todo mundo fingiu junto. Agora ${c.n} mora na sua casa oficialmente "sem morar". Ninguém toca no assunto.`; }
      B.bond(c.p, -4); S('hap', -4); return ruim(`${c.n} pulou no seu colo e ronronou na frente de todo mundo. A mentira durou exatos dois segundos. ${c.n} foi pra uma ONG.`); } },
    { t: 'Dizer que o gato escolheu a família', fx: (G, c) => { saga('gato', 'fim');
      if (L(0.45)) { B.addPet({ species: 'Gato', name: c.n, age: 1 }); B.bond(c.p, 3); S('hap', 7); return ok(`"Gato escolhe dono, não o contrário." ${Seu(c.p)} olhou pra ${c.n}, ${c.n} olhou pra ${ele(c.p)}... e foi amor à primeira vista.`); }
      B.bond(c.p, -2); S('hap', -5); return `${Seu(c.p)} respondeu que, nesse caso, o gato pode escolher outra família. A vizinha adotou ${c.n}.`; } }
  ]
});

})();
