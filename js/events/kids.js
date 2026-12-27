/* BoboLife — pacote Infância & Adolescência (0–17 anos): família, escola, amigos, festas, crushes e o caos de crescer */
'use strict';
(function () {
const B = window.B;

// ---------- utilidades do pacote ----------
const one = a => (a && a.length ? B.pick(a) : null);
const mae = () => one(B.npcs('mae').filter(p => !p.away));
// pais que moram com você (o pai que "sumiu" não conta)
const pais = () => B.parents().filter(p => !p.away && !B.outraCasa(p));
// quem manda na casa, com o verbo certo: Casa('riu', 'riram') → "Sua mãe riu", "Seus pais riram", "Seu avô riu"
const casa = (um, varios) => { const ps = pais(), av = ps.length ? ps : B.npcs('avo').filter(p => !p.away); return av.length > 1 ? (av.every(p => p.g === 'f') ? 'suas ' : 'seus ') + (ps.length ? (ps.every(p => p.g === 'f') ? 'mães ' : 'pais ') : av.every(p => p.g === 'f') ? 'avós ' : 'avós ') + varios : (av.length ? seu(av[0]) : 'quem cuida de você') + ' ' + um; };
const Casa = (um, varios) => B.cap(casa(um, varios));
const aos = () => { const ps = pais(); return ps.length > 1 ? (ps.every(p => p.g === 'f') ? 'pras mães' : 'pros pais') : ps.length ? B.gp(ps[0], 'pro pai', 'pra mãe') : 'pros adultos'; };
const pai = () => one(B.npcs('pai').filter(p => !p.away));
const par = () => one(pais());
// irmão numa faixa de idade (o motor cria caçulas recém-nascidos e irmãos bem mais velhos)
const irmao = (a = 0, b = 130) => one(B.npcs('irmao').filter(x => x.age >= a && x.age <= b));
const avo = () => one(B.npcs('avo'));
const tio = () => one(B.npcs('tio'));
const primo = () => one(B.npcs('primo'));
const amigo = () => one(B.friends());
const need = (k, fn) => () => { const p = fn(); return p ? { [k]: p } : null; };
const rel = p => B.relName(p).toLowerCase();
const seu = p => (p.g === 'f' ? 'sua ' : 'seu ') + rel(p);
const Seu = p => B.cap(seu(p));
const dSeu = p => (p.g === 'f' ? 'da sua ' : 'do seu ') + rel(p);
const ele = p => B.gp(p, 'ele', 'ela');
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const S = (k, d) => B.stat(k, d);
const sorte = () => (B.trait('sortudo') ? 0.15 : 0) - (B.trait('azarado') ? 0.15 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const esperto = (b = 0) => L(0.5 + b + ((B.me().int || 50) - 50) / 120 + (B.trait('genio') ? 0.2 : 0) + (B.trait('esforcado') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.1 : 0));
const charme = (b = 0.5) => L(b + (B.trait('carismatico') ? 0.2 : 0) + (B.trait('malandro') ? 0.1 : 0) - (B.trait('timido') ? 0.15 : 0) + ((B.me().look || 50) - 50) / 250);
const brabo = (b = 0.5) => L(b + (B.trait('atleta') ? 0.15 : 0) + (B.trait('encrenqueiro') ? 0.2 : 0));
const esc = () => B.inSchool();
// escola no Brasil: festa junina, olimpíada "Bobileira" e ENEM não existem na escola de Lisboa ou de Tóquio
const br = () => !B.G || B.G.country === 'BR';
const escBR = () => esc() && br();
const nota = d => { const e = B.G.edu; if (e) e.grade = B.clamp((e.grade ?? 50) + d); };
const pop = d => { const e = B.G.edu; if (e) e.pop = B.clamp((e.pop ?? 50) + d); };
const paisBond = d => pais().forEach(p => B.bond(p, d));
const reais = x => B.fmt(B.price(x));
const ganha = x => { const v = B.price(x); B.money(v); return B.fmt(v); };
const idadeTurma = () => Math.max(1, B.age() + B.rand(-1, 1));
const novo = (r, o = {}) => B.newNpc(Object.assign({ rel: r, age: idadeTurma(), g: B.pick(['m', 'f']), bond: 55 }, o));
const gCrush = () => { const me = B.me(); if (me.orient === 'g') return me.g; if (me.orient === 'b') return B.pick(['m', 'f']); return me.g === 'f' ? 'm' : 'f'; };
const tal = k => { B.setFlag('k_talento_' + k, true); if (!B.flag('k_talento')) B.setFlag('k_talento', k); };

// =====================================================================
// BEBÊ / PRIMEIRA INFÂNCIA (0–4)
// =====================================================================

B.ev({
  id: 'k_festa_1ano', min: 1, max: 1, p: 0.12, icon: '🎂', title: 'Festa de 1 ano',
  fx: () => { S('hap', 3); return B.pick([
    'Sua festa de 1 ano teve tema de fazendinha, 80 convidados e lembrancinha personalizada. Você dormiu antes do parabéns.',
    'No seu primeiro aniversário você enfiou a mão inteira no bolo. Os convidados disseram que não estavam com fome.',
    'Sua festa de 1 ano teve palhaço. Você chorou do começo ao fim. O palhaço também.'
  ]); }
});

B.ev({
  id: 'k_primeira_palavra', min: 1, max: 2, p: 0.15, icon: '🗣️', title: 'Primeira palavra',
  fx: () => {
    const w = B.pick(['mamãe', 'papai', 'não', 'biscoito', 'gol', 'au-au', 'Pix', 'boleto', 'tchau', 'vovó']);
    B.memory(`Primeira palavra: "${w}"`, '🗣️'); S('hap', 3);
    const fala = {
      mamãe: 'Houve choro, vídeo no grupo da família e briga sobre quem ganhou a aposta.',
      papai: 'Houve choro, vídeo no grupo da família e briga sobre quem ganhou a aposta.',
      não: 'Foi a primeira, a segunda e, por uns três anos, a única.',
      Pix: 'A família ficou preocupada com o seu futuro financeiro.',
      boleto: 'A família ficou preocupada com o seu futuro financeiro.',
      gol: 'Seu avô chorou e já te inscreveu na escolinha.'
    };
    return `Sua primeira palavra foi "${w}". ${fala[w] || 'Ninguém faz ideia de onde você tirou isso.'}`;
  }
});

B.ev({
  id: 'k_primeiro_passo', min: 1, max: 2, p: 0.15, icon: '👣', title: 'Primeiros passos',
  fx: () => { B.memory('Deu os primeiros passos', '👣'); S('hea', 2); S('hap', 2); return B.pick([
    'Você deu seus primeiros passos na direção do bolo. Ninguém tinha pensado em pôr o bolo no chão antes.',
    'Três passinhos e um tombo de fralda. Gravaram tudo com o dedo na frente da câmera, então a família conta e ninguém prova.',
    'Você começou a andar e, dez minutos depois, já sabia abrir a gaveta de talheres. Desde então as facas moram em cima da geladeira.'
  ]); }
});

B.ev({
  id: 'k_comeu_terra', min: 1, max: 3, p: 0.06, icon: '🪴', title: 'Degustação',
  fx: () => { S('hea', B.pick([-1, 1])); return `Você comeu terra do vaso da samambaia. ${B.npcs('avo').some(p => p.g === 'f') ? 'Sua avó' : 'A vizinha'} garantiu que é bom pra imunidade.`; }
});

B.ev({
  id: 'k_celular_bebe', min: 1, max: 3, p: 0.06, icon: '📱', title: 'Bebê digital',
  setup: need('p', par),
  fx: (G, c) => { B.bond(c.p, 1); return `Você pegou o celular ${dSeu(c.p)} e mandou 47 figurinhas de bom dia no grupo da família. A tia respondeu "Amém 🙏".`; }
});

B.ev({
  id: 'k_panelas', min: 1, max: 3, p: 0.08, icon: '🍳', title: 'O armário das panelas',
  text: 'Você descobriu o armário das panelas. Um universo metálico de possibilidades se abriu.',
  choices: [
    { t: 'Tocar bateria com a colher de pau', fx: () => { B.skill('bateria', 3); S('hap', 4);
      if (L(0.4)) { tal('bateria'); return ok('Show de 40 minutos sem intervalo. O vizinho bateu na parede no ritmo certinho. Talento!'); }
      return 'Você tocou até amassar a tampa da panela de arroz. Ela nunca mais fechou, e o arroz da casa ficou mais seco.'; } },
    { t: 'Usar a panela de chapéu', fx: () => { S('hap', 4); return 'Você passou a tarde de capacete de alumínio. Parecia um astronauta muito baixinho.'; } },
    { t: 'Chorar até ganhar o celular', fx: () => { S('hap', 2); S('int', -1); return 'Funcionou. Foram três horas de um adulto abrindo ovo surpresa. Você ainda não sabe falar, mas já sabe pular anúncio.'; } }
  ]
});

B.ev({
  id: 'k_primeiro_corte', min: 1, max: 3, p: 0.07, icon: '💇', title: 'Primeiro corte de cabelo',
  text: 'Hora do primeiro corte de cabelo no salão do Seu Jurandir. A capa ficou maior que você.',
  choices: [
    { t: () => `Ficar quietinh${B.o()}`, fx: () => {
      if (L(0.55)) { S('look', 3); return ok('Corte impecável. Ganhou pirulito e elogio do Seu Jurandir.'); }
      S('look', -2); return `Você ficou paradinh${B.o()}, mas o corte saiu torto. Seu Jurandir culpou o redemoinho.`; } },
    { t: 'Chorar e espernear', fx: () => { S('look', -3); return ruim('Seu Jurandir acertou o que deu entre um grito e outro. A família comprou dois bonés na saída.'); } },
    { t: 'Tentar comer o pente', fx: () => { S('hap', 2); return 'Você mastigou o pente do Seu Jurandir e ganhou o apelido de "Castorzinho".'; } }
  ]
});

B.ev({
  id: 'k_bebe_fofo', min: 0, max: 2, p: 0.04, icon: '👶', title: 'Concurso de fofura',
  fx: () => {
    if (L(0.3 + ((B.me().look || 50) - 50) / 200)) { const v = ganha(300); S('hap', 4); return ok(br() ? `Você venceu o Concurso Bebê Mais Fofo da Padaria Pão Nosso. Prêmio: ${v} e um ano de pão francês.` : `Você venceu o Concurso Bebê Mais Fofo do mercadinho do bairro. Prêmio: ${v} e uma cesta de papinhas.`); }
    return br() ? 'Você ficou em 2º lugar no Concurso Bebê Mais Fofo da Padaria. Perdeu para um bebê fantasiado de coxinha, neto do dono da padaria.' : 'Você ficou em 2º lugar no Concurso Bebê Mais Fofo do bairro. Perdeu para um bebê fantasiado de abóbora.';
  }
});

B.ev({
  id: 'k_morde_primo', min: 2, max: 4, p: 0.07, icon: '🦷', title: 'Mordida',
  setup: () => ({ p: primo() }),
  fx: (G, c) => {
    if (c.p) { B.bond(c.p, -3); return `Você mordeu ${B.gp(c.p, 'o primo', 'a prima')} ${B.first(c.p)} no aniversário ${B.gp(c.p, 'dele', 'dela')}. Ficou marca de dentinho, e você ficou com o bolo.`; }
    return 'Você mordeu o Kevinho na festa de aniversário dele. Ficou marca de dentinho, e você ficou com o bolo.';
  }
});

B.ev({
  id: 'k_creche', min: 3, max: 3, p: 0.3, icon: '🎒', title: 'Primeiro dia na escolinha',
  cond: G => !!G.edu && G.edu.stage === 'creche',
  text: 'Primeiro dia na escolinha Pequenos Bobinhos. A tia da sala tem um sorriso que esconde muito café.',
  choices: [
    { t: 'Agarrar na perna de quem te levou e chorar', fx: () => { S('hap', -3); return 'Você chorou duas horas. Na hora de ir embora, chorou de novo, porque tinha massinha.'; } },
    { t: 'Entrar sem olhar pra trás', fx: () => { S('hap', 3); pop(3); return ok('Você entrou como quem trabalha lá há dez anos. Quem chorou foi o adulto que te levou.'); } },
    { t: 'Morder a tia', fx: () => { S('karma', -2); return 'Você mordeu a tia Kátia. O bilhete na agenda dizia "adaptação em andamento" e tinha um curativo desenhado.'; } }
  ]
});

B.ev({
  id: 'k_parede', min: 2, max: 4, p: 0.08, icon: '🖍️', title: 'Arte na parede',
  setup: () => ({ s: irmao(3, 12), pet: one(B.npcs('pet')) }),
  text: 'Você achou uma canetinha permanente e uma parede branca. A arte chamou.',
  choices: [
    { t: 'Fazer um mural completo', fx: () => { B.skill('desenho', 4);
      if (L(0.35)) { tal('desenho'); return ok('Levou bronca, mas tiraram foto do mural antes de pintar por cima. Talento detectado!'); }
      paisBond(-2); return 'Você desenhou um sol, três cachorros e uma coisa que preocupou a família. A tinta nova ficou de outro tom, e o retângulo está lá.'; } },
    { t: (G, c) => `Culpar ${c.s ? B.first(c.s) : (c.pet ? c.pet.first : 'o cachorro')}`, cond: (G, c) => !!(c.s || c.pet), fx: (G, c) => {
      const n = c.s ? B.first(c.s) : c.pet.first;
      if (L(0.3)) { S('karma', -3); if (c.s) B.bond(c.s, -4); return `Colou: ${n} levou a bronca. Você ofereceu metade do seu biscoito, sem dizer por quê.`; }
      return ruim(`Ninguém acreditou que ${n} desenha estrelinhas com a sua letra. Castigo dobrado.`); } },
    { t: 'Assinar a obra', fx: () => { S('hap', 2); return B.age() < 4 ? 'Você assinou com um rabisco igual ao do caderno, da geladeira e do sofá. Não precisou de perícia.' : 'Você assinou com o próprio nome e o E ao contrário. Não precisou de perícia.'; } }
  ]
});

B.ev({
  id: 'k_chupeta', min: 2, max: 4, p: 0.08, icon: '🍼', title: 'Adeus, chupeta',
  text: 'A família decidiu que chegou a hora de você largar a chupeta.',
  choices: [
    { t: 'Entregar pra Fada da Chupeta', fx: () => { S('hap', 2); return ok('Você entregou a chupeta e ganhou um carrinho. À noite, tentou devolver o carrinho.'); } },
    { t: 'Esconder uma chupeta reserva', fx: () => {
      if (L(0.5)) { S('hap', 3); return `Você manteve um estoque secreto atrás da almofada por mais oito meses. Contrabandista nat${B.o()}.`; }
      S('hap', -3); return ruim('Acharam cinco chupetas atrás da almofada, uma delas de um primo. A apreensão foi fotografada em cima da mesa.'); } },
    { t: 'Fazer greve de choro', fx: () => { S('hap', -4); return ruim('Você chorou três noites seguidas. Na quarta, o vizinho tocou a campainha e ofereceu uma chupeta nova.'); } }
  ]
});

B.ev({
  id: 'k_moeda', min: 2, max: 4, p: 0.04, icon: '🪙', title: 'Investimento interno',
  fx: () => { S('hea', -1); return 'Você engoliu uma moeda de 10 centavos. Dois dias depois, recuperou o investimento.'; }
});

B.ev({
  id: 'k_avo_doce', min: 1, max: 4, p: 0.07, icon: '🍬', title: 'Segredo de vó',
  setup: need('p', avo),
  fx: (G, c) => { B.bond(c.p, 6); S('hap', 3); return ok(`${Seu(c.p)} ${B.first(c.p)} te deu ${br() ? 'brigadeiro' : 'biscoito de chocolate'} escondido, "${B.maeOu('') ? B.maeOu('') + ' não pode ver' : 'isso fica entre nós'}". A sua cara, marrom até a orelha, contou tudo.`); }
});

B.ev({
  id: 'k_penico', min: 2, max: 3, p: 0.1, icon: '🚽', title: 'Adeus, fralda',
  fx: () => { S('hap', 2); return 'Você usou o penico pela primeira vez e a família bateu palma em pé. Nas três semanas seguintes você chamou plateia toda vez.'; }
});

B.ev({
  id: 'k_monstro_cama', min: 3, max: 6, p: 0.07, icon: '👾', title: 'Monstro debaixo da cama',
  setup: () => ({ p: par() }),
  text: 'Você tem certeza absoluta de que existe um monstro morando debaixo da sua cama.',
  choices: [
    { t: (G, c) => pais().length > 1 ? 'Chamar os pais no meio da noite' : `Chamar ${seu(c.p)} no meio da noite`, cond: (G, c) => !!c.p, fx: (G, c) => { paisBond(2); S('hap', 2); return pais().length > 1 ? 'Você dormiu no meio dos dois, atravessad' + B.o() + '. De manhã, tinha um adulto na sua cama, junto com o monstro.' : `Você dormiu na cama ${dSeu(c.p)}, atravessad${B.o()}. De manhã, quem tinha ido para a sua cama, junto com o monstro, foi ${ele(c.p)}.`; } },
    { t: 'Enfrentar com a lanterna', fx: () => {
      if (L(0.6)) { S('hap', 4); return ok('Era uma meia velha. Você devolveu a meia para debaixo da cama, porque já estava acostumad' + B.o() + ' com ela.'); }
      S('hap', -2); return 'Era um gato da rua, com mais medo do que você. O grito acordou a casa inteira.'; } },
    { t: 'Fazer amizade com o monstro', fx: () => { S('hap', 3); B.setFlag('k_monstro_amigo'); return 'Vocês fizeram um acordo: ele não te assusta e você não conta pra ninguém que ele tem medo do escuro.'; } }
  ]
});

B.ev({
  id: 'k_amigo_imaginario', min: 3, max: 6, p: 0.05, icon: '🎩', title: 'Amigo imaginário',
  text: 'Você arrumou um amigo imaginário chamado Seu Bigode. Ele usa cartola e só come biscoito recheado.',
  choices: [
    { t: 'Levar o Seu Bigode pra todo lado', fx: () => { S('hap', 4); B.setFlag('k_amigo_imaginario', true); return 'A família agora põe um prato a mais no almoço de domingo. O Seu Bigode sempre deixa a salada.'; } },
    { t: 'Apresentar à família', fx: () => { S('hap', 3); B.setFlag('k_amigo_imaginario', true); return B.cap(B.vovo()) + ' puxou uma cadeira para o Seu Bigode e contou a ele um caso comprido. Disse depois que fazia tempo que não ouviam até o fim.'; } },
    { t: 'Demitir o Seu Bigode', fx: () => { S('hap', -2); S('int', 2); return 'Você demitiu seu amigo imaginário por justa causa. Ele levou os biscoitos.'; } }
  ]
});

B.ev({
  id: 'k_catapora', min: 3, max: 9, p: 0.06, icon: '🔴', title: 'Catapora',
  cond: G => !G.flags.hadCatapora, // catapora só se pega uma vez (health.js grava o mesmo marcador)
  fx: G => {
    if (!B.disease('catapora')) return B.freshPick('k_cata0', ['Metade da sala pegou catapora. Você escapou e ficou com inveja da semana de folga deles.', 'A catapora passou pela rua inteira e pulou a sua casa. Você conferiu as costas no espelho três dias seguidos, com esperança.', 'Todo mundo que brincou com você pegou catapora, menos você. Perguntaram qual era o segredo. Você disse que era banana.']);
    G.flags.hadCatapora = true;
    return ''; // a linha do diagnóstico já conta a catapora
  }
});

// =====================================================================
// INFÂNCIA (5–11)
// =====================================================================

B.ev({
  id: 'k_dente_mole', min: 5, max: 7, p: 0.12, icon: '🦷', title: 'Dente de leite',
  text: 'Seu primeiro dente de leite caiu, no meio de um pão francês.',
  choices: [
    { t: 'Deixar debaixo do travesseiro', fx: () => {
      if (L(0.75)) { const v = ganha(10); S('hap', 4); return ok(`A Fada do Dente deixou ${v}. A inflação chegou até no mundo encantado.`); }
      S('hap', -3); return 'A Fada do Dente esqueceu de passar. Na noite seguinte você deixou o dente com um bilhete: "2ª tentativa".'; } },
    { t: 'Vender pro colega da escola', fx: () => {
      if (charme(0.4)) { const v = ganha(5); B.setFlag('lt_juninho', B.G.year); return ok(`Você vendeu o dente pro Juninho por ${v} e uma figurinha. Ele não disse para que queria.`); }
      return 'Ninguém quis comprar um dente usado. O Juninho pediu para ver o que estava na boca, para comparar.'; } },
    { t: 'Guardar numa caixinha', fx: () => { S('hap', 2); B.setFlag('lt_dente', B.G.year); return 'Você guardou o dente numa caixinha de recordação. Daqui a 30 anos alguém vai achar isso e gritar.'; } }
  ]
});

B.ev({
  id: 'k_dia_das_maes', min: 5, max: 9, p: 0.08, icon: '💐', title: 'Dia das Mães',
  setup: need('p', mae),
  text: 'Dia das Mães chegando. Você tem zero reais e muita criatividade.',
  choices: [
    { t: 'Cartão com macarrão colado', fx: (G, c) => { B.bond(c.p, 8); B.setFlag('lt_macarrao', B.G.year); return ok('Sua mãe chorou, guardou o cartão e avisou que vai mostrar no seu casamento.'); } },
    { t: 'Pegar flores do jardim da vizinha', fx: (G, c) => {
      if (L(0.5)) { B.bond(c.p, 5); S('karma', -2); B.setFlag('lt_rosas', B.G.year); return 'Sua mãe amou as rosas. A vizinha, Dona Cotinha, está perguntando de porta em porta.'; }
      B.bond(c.p, 2); S('hap', -3); return ruim('Dona Cotinha te pegou no flagra. Sua mãe ganhou flores e uma conversa constrangedora.'); } },
    { t: 'Recitar um poema na escola', fx: (G, c) => { B.skill('atuacao', 2);
      if (charme(0.45)) { B.bond(c.p, 7); return ok('Você recitou até o fim. Sua mãe filmou de pé na cadeira, e no vídeo só se ouve ela.'); }
      B.bond(c.p, 4); return 'Você esqueceu o segundo verso e repetiu o primeiro quatro vezes, cada vez mais alto. Acharam moderno.'; } }
  ]
});

B.ev({
  id: 'k_pascoa', min: 5, max: 9, p: 0.08, icon: '🐰', title: 'Páscoa',
  fx: () => { S('hap', 4);
    if (B.chance(0.4)) { S('hea', -2); return 'Você comeu todos os ovos de Páscoa antes do meio-dia e passou a tarde vendo o teto girar.'; }
    return 'Caça aos ovos de Páscoa: você achou seis ovos de chocolate e um ovo de três anos atrás, escondido atrás do sofá.'; }
});

B.ev({
  id: 'k_carnaval_fantasia', min: 5, max: 10, p: 0.08, cond: G => G.country === 'BR', icon: '🎭', title: 'Baile de Carnaval infantil',
  text: 'Matinê de Carnaval no clube! Hora de escolher a fantasia.',
  choices: [
    { t: 'Super-herói', fx: () => { S('hap', 4); return 'Você tentou voar do palco duas vezes. Na terceira, um segurança já estava embaixo com os braços abertos.'; } },
    { t: 'Abacaxi costurado pela avó', fx: () => {
      if (L(0.5)) { S('hap', 6); return ok('A fantasia de abacaxi ganhou o concurso do clube! Prêmio: um balde de confete.'); }
      S('hap', -2); return 'Você passou o Carnaval sendo chamad' + B.o() + ' de "Abacaxi". Na Quarta-Feira de Cinzas ainda tinha gente chamando.'; } },
    { t: 'Pirata com tapa-olho', fx: () => { S('hap', 3); return `Você trombou em 14 pessoas por causa do tapa-olho. Na décima, trocou de olho.`; } }
  ]
});

B.ev({
  id: 'k_natal_noel', min: 5, max: 9, p: 0.08, icon: '🎅', title: 'Papai Noel do shopping',
  text: 'Você sentou no colo do Papai Noel do shopping. Ele cheira a desodorante e cansaço.',
  choices: [
    { t: 'Pedir um videogame', fx: () => {
      if (L(0.45)) { S('hap', 8); B.addItem({ kind: 'item', name: 'Videogame BoboStation', icon: '🎮', value: B.price(2500) }); return ok('Na noite de Natal, o videogame estava lá! Papai Noel existe e tem cartão de crédito.'); }
      S('hap', -3); return 'Você ganhou meias. No ano que vem você vai levar o pedido por escrito, com o código do produto.'; } },
    { t: 'Pedir paz mundial', fx: () => { S('karma', 3); return 'O Papai Noel se emocionou e te deu dois pirulitos. A paz mundial segue em análise.'; } },
    { t: 'Puxar a barba dele', fx: () => {
      if (L(0.6)) { B.setFlag('k_noel_desmascarado'); S('int', 2); S('hap', -2); return 'A barba saiu na sua mão. Era o tio Valdir, que pediu segredo e te passou um panetone por baixo da mesa.'; }
      S('hap', -3); return ruim('A barba era de verdade. Você pediu desculpas a um senhor muito bravo.'); } }
  ]
});

B.ev({
  id: 'k_festa_junina', min: 5, max: 11, p: 0.09, icon: '🌽', title: 'Festa Junina',
  cond: escBR,
  text: 'Festa Junina da escola! Chapéu de palha, bigode pintado e quadrilha ensaiada há dois meses.',
  choices: [
    { t: 'Arrasar na quadrilha', fx: () => { B.skill('danca', 3); S('hap', 4); return ok('"Olha a cobra!" Você pulou. "É mentira!" Você já sabia, mas pulou de novo, com gosto. A professora marcou o seu nome para o ano que vem.'); } },
    { t: () => `Ser ${B.g('o noivo', 'a noiva')} do casamento caipira`, fx: () => { pop(4); S('hap', 4); B.setFlag('lt_caipira', B.G.year); return 'Você casou de mentirinha, com padre e delegado. A foto vai aparecer em todo aniversário seu.'; } },
    { t: 'Ficar na pescaria e no pé de moleque', fx: () => { S('hap', 5); S('hea', -1);
      if (L(0.3)) return ok('Você pescou o prêmio principal: um urso de pelúcia maior que você.');
      return 'Você pescou um apito. Na volta para casa, o apito sumiu, e ninguém no carro quis ajudar a procurar.'; } }
  ]
});

B.ev({
  id: 'k_piolho', min: 5, max: 10, p: 0.06, icon: '🐜', title: 'Piolho',
  fx: () => {
    if (!B.disease('piolho')) return 'Surto de piolho na sala. Você passou ileso e, mesmo assim, coçou a cabeça por uma semana.';
    return `Surto de piolho na sala! Você passou o domingo no pente fino ouvindo "fica parad${B.o()}!".`;
  }
});

B.ev({
  id: 'k_gripe', min: 5, max: 12, p: 0.06, once: false, icon: '🤧', title: 'Gripe',
  fx: () => {
    if (!B.disease('gripe')) return 'A gripe levou metade da turma. Você foi à aula a semana inteira e jogou dama com a professora.';
    return B.pick(['Em quatro dias, a casa inteira tossia no mesmo ritmo. No quinto, você já estava bem e queria brincar.', 'Foram três dias de sopa, desenho animado e pomada mentolada no peito. A roupa ficou com cheiro de menta até o mês seguinte.']);
  }
});

B.ev({
  id: 'k_pais_brigando', min: 5, max: 13, p: 0.06, icon: '🗯️', title: 'Briga em casa',
  setup: () => { const m = mae(), p = pai(); return m && p && !B.G.flags.parentsDivorced ? { m, p, mot: B.pick(['quem perdeu o controle remoto', 'a conta de luz', B.npcs('avo').some(x => x.g === 'f') ? 'a sogra vir passar "só uns dias"' : 'a visita que disse "só uns dias"', 'a forma certa de estender roupa', 'o volume do jogo de futebol']) } : null; },
  text: (G, c) => `${B.first(c.m)} e ${B.first(c.p)}, seus pais, estão brigando feio. O motivo: ${c.mot}.`,
  choices: [
    { t: 'Fingir que não está ouvindo', fx: () => { S('hap', -3); return 'Você aumentou o volume do desenho até a briga virar trilha sonora.'; } },
    { t: () => `Bancar ${B.g('o mediador', 'a mediadora')}`, fx: (G, c) => {
      if (charme(0.45)) { B.bond(c.m, 5); B.bond(c.p, 5); S('karma', 2); return ok('Você mandou cada um falar na sua vez, com uma colher de pau de microfone. No terceiro round eles já estavam rindo da colher.'); }
      B.bond(c.m, -3); B.bond(c.p, -3); return 'Os dois pararam para te mandar escovar os dentes. Foi a primeira coisa em que concordaram no dia.'; } },
    { t: 'Aproveitar o caos e pedir um videogame', fx: () => {
      if (L(B.trait('malandro') ? 0.6 : 0.3)) { S('hap', 6); B.addItem({ kind: 'item', name: 'Videogame BoboStation', icon: '🎮', value: B.price(2500) }); return ok('No meio da confusão, alguém gritou "tá, tá, compra!". Você ganhou um videogame.'); }
      return 'Os dois pararam de brigar ao mesmo tempo só pra gritar "NÃO!". Fizeram as pazes contra você.'; } }
  ]
});

B.ev({
  id: 'k_irmao_chato', min: 5, max: 12, p: 0.08, icon: '😤', title: (G, c) => B.gp(c.s, 'Irmão chato', 'Irmã chata'),
  setup: () => { const s = irmao(6, 18); return s ? { s, mot: B.pick(['leu seu diário em voz alta no almoço', 'escondeu o controle do videogame', 'contou pra todo mundo que você dorme com ursinho', 'comeu o último pedaço de pizza que tinha seu nome escrito']) } : null; },
  text: (G, c) => `${B.gp(c.s, 'Seu irmão', 'Sua irmã')} ${B.first(c.s)} ${c.mot}.`,
  choices: [
    { t: 'Revidar', fx: (G, c) => {
      if (brabo(0.5)) { B.bond(c.s, -5); S('hap', 3); return 'Você revidou à altura. ' + B.gpar(c.s, 'Os dois', 'As duas') + ' de castigo no mesmo quarto, o que ninguém pensou direito.'; }
      B.bond(c.s, -3); S('hea', -2); S('hap', -4); return ruim('Você tentou revidar e levou a pior. Agora tem vergonha e um galo na testa.'); } },
    { t: () => 'Dedurar ' + aos(), cond: () => pais().length > 0, fx: (G, c) => {
      if (L(0.6)) { B.bond(c.s, -4); S('hap', 3); return `${B.first(c.s)} ficou de castigo. Você assistiu à cena comendo pipoca.`; }
      S('hap', -2); return Casa('disse', 'disseram') + ' "resolvam entre vocês". Vocês resolveram, e agora falta um abajur.'; } },
    { t: 'Propor trégua com um doce', fx: (G, c) => { B.bond(c.s, 6); S('karma', 2); return ok('Vocês assinaram um tratado de paz num guardanapo. O artigo 2 proibia tocar no assunto. Durou até o jantar.'); } }
  ]
});

B.ev({
  id: 'k_avo_dinheiro', min: 5, max: 12, p: 0.08, icon: '💵', dx: 'O dinheirinho escondido', title: (G, c) => `Dinheirinho ${B.gp(c.p, 'do vô', 'da vó')}`,
  setup: () => { const p = avo(); return p ? { p, v: B.price(B.pick([20, 50, 100])) } : null; },
  text: (G, c) => `${Seu(c.p)} ${B.first(c.p)} enfiou uma ${G.mt && G.mt.k === 'batata' ? 'trouxinha de pano' : 'nota dobradinha'} no seu bolso e sussurrou: "não conta pra ninguém". Eram ${B.fmt(c.v)}.`,
  choices: [
    { t: 'Guardar no cofrinho', fx: (G, c) => { B.money(c.v); B.bond(c.p, 3); return ok(B.trait('economico') ? 'Você pôs no porquinho e anotou a data num papel. O papel também foi para dentro do porquinho.' : 'Você pôs no porquinho. Agora ele chacoalha menos, porque nota não faz barulho, e isso te deixou na dúvida.'); } },
    { t: 'Torrar tudo na venda do Seu Zé', fx: (G, c) => { B.bond(c.p, 3); S('hap', 6); S('hea', -2); return 'Você gastou tudo em doce e pagou geladinho para uma criança que nunca tinha visto. O Seu Zé te chamou de freguês.'.replace('freguês', B.g('freguês', 'freguesa')); } },
    { t: 'Contar pra mãe (honestidade!)', cond: () => !!mae(), fx: (G, c) => { S('karma', 3);
      if (L(0.5)) { B.money(c.v); return `Sua mãe deixou você ficar com o dinheiro e ainda deu bronca ${B.gp(c.p, 'no avô', 'na avó')}. O próximo dinheirinho veio dentro de uma meia, com nó.`; }
      B.bond(c.p, -2); S('hap', -3); B.setFlag('lt_guardou', B.G.year); return ruim('Sua mãe confiscou "pra guardar pra você". Quando você pergunta onde, ela muda de cômodo.'); } }
  ]
});

B.ev({
  id: 'k_achou_nota', min: 5, max: 11, p: 0.05, icon: '💸', title: 'Achado não é roubado',
  fx: () => { const v = ganha(B.pick([2, 5, 10, 20])); S('hap', 3);
    return ok(B.pick([`Você achou ${v} amassados no bolso de uma calça velha. A calça não era sua. Você guardou a calça de volta.`, `Você achou ${v} no chão da quadra e olhou pros lados por cinco minutos antes de pegar.`])); }
});

B.ev({
  id: 'k_bicicleta', min: 5, max: 8, p: 0.1, icon: '🚲', dx: 'A bicicleta sem rodinhas', title: 'Sem rodinhas',
  text: 'Chegou a hora de tirar as rodinhas da bicicleta.',
  choices: [
    { t: 'Pedir pra alguém segurar o banco', fx: () => { B.memory('Aprendeu a andar de bicicleta', '🚲');
      if (L(0.7)) { S('hap', 5); return ok('Você pedalou achando que estavam segurando. Não estavam. Aprendeu sozinh' + B.o() + '!'); }
      S('hea', -2); S('hap', 2); return 'Soltaram cedo demais e você beijou o asfalto. Na segunda tentativa, foi.'; } },
    { t: 'Descer a ladeira sem freio', fx: () => {
      if (brabo(0.35)) { S('hap', 6); B.memory('Aprendeu a andar de bicicleta (na marra)', '🚲'); return ok('Você desceu a ladeira gritando e sobreviveu. A rua inteira te respeita agora.'); }
      S('hea', -6); S('hap', -2); return ruim('Você desceu a ladeira e parou num muro. O dono do muro saiu, olhou o muro e só depois olhou você.'); } },
    { t: 'Desistir e ir de patinete', fx: () => { S('hap', 1); return 'Você foi de patinete. A bicicleta ficou no corredor e virou cabide de toalha, com uma rodinha só.'; } }
  ]
});

B.ev({
  id: 'k_copa', min: 5, max: 17, p: 0.15, icon: '⚽', title: 'Copa do Mundo',
  cond: G => G.year % 4 === 2,
  fx: () => {
    if (B.chance(0.2)) { S('hap', 10); B.memory('Viu o Brasil ser campeão do mundo', '🏆'); return ok('Copa do Mundo! O Brasil foi campeão e você ficou com a cara pintada de verde e amarelo por uma semana.'); }
    S('hap', -3); return 'Copa do Mundo! Você pintou a rua, completou o álbum e chorou na eliminação nos pênaltis. Daqui a quatro anos tem mais.';
  }
});

B.ev({
  id: 'k_merenda', min: 6, max: 11, p: 0.05, once: false, icon: '🍝', title: 'Merenda',
  cond: esc,
  fx: () => { S('hap', 2); return B.pick([
    'Dia de macarrão com salsicha na merenda. Você repetiu três vezes.',
    'A merenda hoje foi sopa de letrinhas. Você tentou escrever seu nome, mas só tinha a letra Q.',
    `A tia da cantina te deu ${br() ? 'um pão de queijo' : 'um biscoito'} a mais "porque você é educad${B.o()}". Melhor dia do mês.`,
    'Teve bolo de chocolate na merenda e a escola inteira formou uma fila digna de show internacional.'
  ]); }
});

B.ev({
  id: 'k_figurinhas', min: 6, max: 11, p: 0.09, icon: '🃏', title: 'Febre das figurinhas',
  text: 'A febre do álbum de figurinhas tomou conta do recreio. Só falta a brilhante do craque.',
  choices: [
    { t: 'Trocar com estratégia', fx: () => {
      if (esperto(-0.1)) { S('hap', 6); B.setFlag('k_album_completo'); return ok('Você trocou 15 repetidas pela brilhante. Negociador' + B.g('', 'a') + ' nat' + B.o() + '. Álbum completo!'); }
      S('hap', -2); return 'Você trocou 15 figurinhas por uma que já tinha. O menino saiu correndo antes de você virar a folha do álbum.'; } },
    { t: 'Jogar bafo', fx: () => {
      if (L(0.45)) { S('hap', 5); return ok('Você virou 23 figurinhas no bafo! A mão ficou vermelha, o álbum ficou cheio.'); }
      S('hap', -3); return 'Você perdeu metade das repetidas no bafo. O Kauã do 4º ano passa creme na mão antes, e ninguém achou isso estranho a tempo.'; } },
    { t: 'Comprar 30 pacotinhos', sub: 'custa uns trocados', cond: () => B.cash() >= B.price(60), fx: () => { B.money(-B.price(60));
      if (L(0.3)) { S('hap', 7); return ok('Veio a brilhante no último pacote! O jornaleiro bateu palma e perguntou se você podia parar de sentar na porta.'); }
      S('hap', -3); return 'Trinta pacotinhos e nenhuma brilhante. Vinte e sete figurinhas do goleiro reserva.'; } }
  ]
});

B.ev({
  id: 'k_aluno_novo', min: 6, max: 10, p: 0.09, icon: '🧒', title: (G, c) => c.g === 'f' ? 'Aluna nova' : 'Aluno novo',
  cond: esc,
  setup: () => ({ g: B.pick(['m', 'f']) }),
  text: (G, c) => c.g === 'f' ? 'Chegou uma aluna nova na turma e ela está sozinha no recreio, olhando pro lanche.' : 'Chegou um aluno novo na turma e ele está sozinho no recreio, olhando pro lanche.',
  choices: [
    { t: 'Chamar pra brincar', fx: (G, c) => { const n = novo('amigo', { g: c.g, bond: 65 }); S('karma', 2); S('hap', 3);
      return ok(`Vocês brincaram de pega-pega o recreio inteiro. ${B.first(n)} ${B.gp(n, 'virou seu amigo', 'virou sua amiga')}.`); } },
    { t: 'Ignorar', fx: () => { S('hap', -1); B.setFlag('lt_novo', B.G.year); return 'Você continuou na sua. No fim do recreio, o lanche ainda estava pela metade, e você reparou que era igual ao seu.'; } },
    { t: 'Fazer piada com o nome', fx: (G, c) => { S('karma', -4); const n = novo('inimigo', { g: c.g, bond: 15 });
      if (B.chance(0.5)) pop(2); else pop(-3);
      return ruim(`A turma riu, a professora não. Bilhete na agenda e ${B.first(n)} jurou vingança.`); } }
  ]
});

B.ev({
  id: 'k_gincana', min: 6, max: 11, p: 0.08, icon: '🏁', title: 'Gincana',
  cond: esc,
  text: 'Gincana da escola! Sua equipe precisa de alguém para a prova decisiva.',
  choices: [
    { t: 'Prova do ovo na colher', fx: () => {
      if (L(0.5 + (B.trait('atleta') ? 0.1 : 0))) { pop(4); S('hap', 5); return ok('Você cruzou a quadra sem derrubar o ovo. Na comemoração, te levantaram no colo, e aí o ovo caiu.'); }
      S('hap', -3); return 'O ovo caiu na largada. E quebrou no tênis da diretora.'; } },
    { t: 'Arrecadar mais alimentos', fx: () => { S('karma', 3);
      if (charme(0.4)) { pop(3); return ok('Você bateu de porta em porta e trouxe 40 kg de arroz. Equipe campeã. O dono do mercadinho veio ver para onde estava indo o arroz.'); }
      return 'Você trouxe 2 kg de feijão e um pacote de bolacha aberto. O juiz contou a bolacha por unidade.'; } },
    { t: 'Responder o quiz de conhecimentos gerais', fx: () => {
      if (esperto(-0.1)) { S('int', 2); pop(3); return ok('Você sabia a capital da Mongólia. Era o nome do gato da sua rua. Equipe campeã!'); }
      pop(-2); return 'Você respondeu 2005. A pergunta era o ano em que o Brasil foi descoberto. O juiz pediu para repetir, por educação, e você repetiu.'; } }
  ]
});

B.ev({
  id: 'k_peca_escola', min: 6, max: 10, p: 0.08, icon: '🌳', title: 'Teatro da escola',
  cond: esc,
  text: () => `Peça de teatro da escola: você foi escalad${B.o()} como Árvore Nº 3.`,
  choices: [
    { t: 'Ser a melhor árvore da história', fx: () => { B.skill('atuacao', 3); S('hap', 3); if (B.chance(0.3)) tal('atuacao');
      return 'Você não piscou por 40 minutos. A crítica (' + B.vovo() + ') disse que foi a árvore mais convincente que já viu.'; } },
    { t: 'Improvisar falas', fx: () => {
      if (charme(0.4)) { B.skill('atuacao', 5); pop(4); tal('atuacao'); return ok('A Árvore Nº 3 roubou a cena com uma piada sobre fotossíntese. Aplausos de pé!'); }
      pop(-2); return 'A árvore começou a falar e a protagonista chorou. Para a próxima peça já te deram o papel: Pedra Nº 1.'; } },
    { t: 'Acenar pra família o tempo todo', fx: () => { S('hap', 3); return 'Você acenou do começo ao fim com um galho. Na crítica do mural, elogiaram o vento.'; } }
  ]
});

B.ev({
  id: 'k_aniversario', min: 6, max: 11, p: 0.09, icon: '🎉', title: 'Festa de aniversário',
  text: () => `Seu aniversário de ${B.age()} anos está chegando. Como vai ser a festa?`,
  choices: [
    { t: 'Buffet com cama elástica', fx: () => { pop(3);
      if (L(0.75)) { S('hap', 8); return ok('Festa no buffet Bobolândia: piscina de bolinhas, cama elástica e um tio que se machucou na cama elástica.'); }
      S('hap', 4); return 'No meio da festa, a cama elástica furou com três crianças e um tio em cima. Tiraram o tio por último, porque era o único que estava gostando.'; } },
    { t: 'Bolo simples em casa com os primos', fx: () => { S('hap', 4); paisBond(2); return ok('Cantaram parabéns em três velocidades. O primo menor apagou a sua vela, e acenderam de novo só para você.'); } },
    { t: 'Pedir o dinheiro da festa no Pix', cond: () => pais().length > 0 && B.age() >= 9, fx: () => {
      if (L(0.35 + (B.trait('malandro') || B.trait('economico') ? 0.2 : 0))) { const v = ganha(300); S('hap', 2); return ok(`${Casa('topou', 'toparam')}. Você ganhou ${v}, cantou parabéns para o extrato e soprou a tela.`); }
      S('hap', 3); return Casa('riu', 'riram') + ' por dez minutos. Teve bolo. A vela era a do ano passado, com o número virado.'; } }
  ]
});

B.ev({
  id: 'k_talento_musica', min: 6, max: 11, p: 0.07, icon: '🎸', dx: 'O violão que apareceu', title: 'Um violão aparece',
  text: 'Um violão velho de quatro cordas apareceu lá em casa. Ninguém sabe de quem é.',
  choices: [
    { t: 'Aprender com videoaula do BoboTube', fx: () => { B.skill('violao', B.rand(5, 10));
      if (L(0.35 + (B.trait('artista') ? 0.3 : 0))) { tal('violao'); S('hap', 5); return ok('Em um mês você já tocava "Forró do Pé Rachado" inteira. O vizinho pediu outra. Outra música, no caso.'); }
      S('hap', 2); return 'Você aprendeu um acorde. Toda música em casa agora passa por ele, inclusive o parabéns.'; } },
    { t: 'Usar como bateria', fx: () => { B.skill('bateria', 4); S('hap', 3); return 'O violão virou bateria e perdeu a última corda. Uma semana depois, o dono apareceu para buscar.'; } },
    { t: 'Largar o violão e entrar no coral', fx: () => { B.skill('canto', B.rand(4, 8));
      if (L(0.35 + (B.trait('artista') ? 0.25 : 0))) { tal('canto'); S('hap', 5); return ok('A regente disse que você tem "uma voz especial". Você ganhou um solo na apresentação de Natal!'); }
      return `Você entrou no coral e foi colocad${B.o()} lá no fundo, "pra equilibrar o som".`; } }
  ]
});

B.ev({
  id: 'k_peneira', min: 6, max: 11, p: 0.07, icon: '⚽', dx: 'A peneira de futebol', title: 'Peneira',
  text: 'Vai ter peneira na escolinha do Bobo Futebol Clube, no campinho de terra do bairro.',
  choices: [
    { t: 'Mostrar a pedalada', fx: () => { B.skill('futebol', B.rand(4, 8));
      if (L(0.2 + B.skill('futebol') / 200 + (B.trait('atleta') ? 0.25 : 0))) { tal('futebol'); B.setFlag('k_peneira', true); B.memory('Passou na peneira do Bobo FC', '⚽'); S('hap', 8); return ok('O técnico tirou o boné, coçou a cabeça e disse: "' + B.g('esse', 'essa') + ' aí tem coisa". Você passou na peneira!'); }
      S('hap', -3); return 'Você tentou a pedalada, se enrolou nas próprias pernas e caiu. O técnico anotou alguma coisa na prancheta. De longe, parecia um desenho.'; } },
    { t: 'Ir pro gol', fx: () => { B.skill('futebol', 3);
      if (L(0.35 + (B.trait('atleta') ? 0.2 : 0))) { S('hea', -2); B.setFlag('k_peneira', true); tal('futebol'); return ok('Você defendeu dois pênaltis com a cara. O técnico perguntou se você estava bem e, sem esperar a resposta, se podia vir às terças. Aprovad' + B.o() + '!'); }
      return 'Você tomou nove gols. Um deles foi de calcanhar.'; } },
    { t: 'Ficar comendo pipoca na arquibancada', fx: () => { S('hap', 3); return 'Você viu a peneira inteira da arquibancada. O pipoqueiro também faz teste: perguntou se você podia vir todo sábado.'; } }
  ]
});

B.ev({
  id: 'k_concurso_desenho', min: 6, max: 11, p: 0.07, icon: '🎨', title: 'Concurso de desenho',
  text: 'A prefeitura abriu um concurso de desenho infantil. Tema: "Minha Cidade".',
  choices: [
    { t: 'Desenhar a cidade com capricho', fx: () => { B.skill('desenho', B.rand(4, 8));
      if (L(0.2 + B.skill('desenho') / 200 + (B.trait('artista') ? 0.3 : 0))) { tal('desenho'); const v = ganha(200); B.memory('Venceu o concurso de desenho da prefeitura', '🎨'); return ok(`1º lugar! Seu desenho foi exposto na prefeitura. Prêmio: ${v} e um estojo de 48 cores.`); }
      return 'Não ganhou. A professora pendurou seu desenho no mural, tapando um aviso de infiltração.'; } },
    { t: 'Desenhar um dinossauro de terno como prefeito', fx: () => { B.skill('desenho', 3);
      if (L(0.3)) { S('hap', 5); return ok('Menção honrosa. O prefeito pediu uma cópia do dinossauro para o gabinete e não explicou.'); }
      return 'O júri perguntou se o dinossauro era alguém. Você disse que era um dinossauro. Acharam que você estava escondendo alguma coisa.'; } },
    { t: 'Desenhar a professora de forma realista', fx: () => { B.skill('desenho', 4); S('hap', -2); return 'Você desenhou a professora com todas as rugas e o buço. Ela te deu um castigo e pediu para ficar com o desenho.'; } }
  ]
});

B.ev({
  id: 'k_sal_acucar', min: 6, max: 11, p: 0.05, icon: '🧂', title: 'Travessura',
  setup: need('p', par),
  fx: (G, c) => `Você trocou o açúcar pelo sal no café ${dSeu(c.p)}. ${B.cap(ele(c.p))} tomou tudo dizendo que estava ótimo. Você ficou preocupad${B.o()}.`
});

B.ev({
  id: 'k_cachorro_caramelo', min: 6, max: 11, p: 0.06, icon: '🐶', title: 'Vira-lata caramelo',
  text: 'Um vira-lata caramelo te seguiu da escola até em casa, abanando o rabo como se te conhecesse de outras vidas.',
  choices: [
    { t: 'Implorar pra ficar com ele', fx: () => {
      if (!pais().length || L(0.6)) { B.addPet({ species: 'Cachorro', name: 'Caramelo', g: 'm' }); S('hap', 10); B.memory('Adotou o Caramelo', '🐶'); return ok('Depois de três dias de choro estratégico, o Caramelo virou da família.'); }
      S('hap', -4); return Casa('disse', 'disseram') + ' que não. O Caramelo se mudou para o portão do vizinho e atende por Thor. Quando você passa, ele atende por Caramelo.'; } },
    { t: 'Dar comida e deixar ele seguir', fx: () => { S('karma', 3); S('hap', 3); return 'Você dividiu o lanche com ele. No dia seguinte ele estava no portão com dois amigos.'; } },
    { t: 'Ensinar um truque', fx: () => {
      if (L(0.5)) { S('hap', 4); return ok(`Em dez minutos o Caramelo já dava a pata. Depois você descobriu que ele dá a pata para qualquer pessoa com pão.`); }
      S('hap', 2); return 'Você tentou ensinar ele a sentar. Ele te ensinou a correr atrás dele.'; } }
  ]
});

B.ev({
  id: 'k_tia_zap', min: 7, max: 13, p: 0.08, icon: '📲', title: 'Tia do zap',
  cond: () => B.flag('k_celular') || B.age() >= 11,
  setup: () => { const p = one(B.npcs('tio').filter(x => x.g === 'f')); return { p, n: p ? 'Tia ' + B.first(p) : 'Tia Nilce' }; },
  text: (G, c) => `${c.n} te mandou no zap: "URGENTE!!! Se não repassar pra 10 pessoas em 1 hora, seu celular explode 💣🙏".`,
  choices: [
    { t: 'Repassar pra 10 contatos', fx: (G, c) => { pop(-2); if (c.p) B.bond(c.p, 3); return 'Você repassou. Três amigos te bloquearam. O celular não explodiu. A tia considera isso a prova.'; } },
    { t: 'Explicar que é fake news', fx: (G, c) => { S('int', 2);
      if (L(0.5)) { if (c.p) B.bond(c.p, 2); return ok(`${c.n} agradeceu e mandou um áudio de seis minutos sobre o assunto.`); }
      if (c.p) B.bond(c.p, -3); return `${c.n} respondeu "melhor prevenir 🙏" e te removeu do grupo da família.`; } },
    { t: 'Responder com figurinha de bom dia', fx: (G, c) => { if (c.p) B.bond(c.p, 4); return 'Você mandou uma rosa piscando escrito "Bom dia, abençoado". Ela respondeu com outra rosa. Já são onze rosas, e ninguém quer ser a pessoa que para.'; } }
  ]
});

B.ev({
  id: 'k_prova_surpresa', min: 7, max: 11, p: 0.1, icon: '📝', title: 'Prova surpresa',
  cond: esc,
  text: '"Guardem o material: prova surpresa!" A sala inteira gelou.',
  choices: [
    { t: 'Fazer com o que sabe', fx: () => {
      if (esperto(-0.1)) { nota(8); S('int', 2); return ok('Você tirou 9,5. O meio ponto foi por ter escrito a data de ontem.'); }
      nota(-6); S('hap', -3); return 'Você escreveu seu nome, a data e o nome da escola inteiro, com o bairro. Sobraram quatro questões e nenhuma ideia.'; } },
    { t: 'Espiar a prova do colega', fx: () => {
      if (L(0.55 + (B.trait('malandro') ? 0.15 : 0))) { nota(4); S('karma', -2); return `Você copiou sem ser peg${B.o()}. Vocês dois escreveram que a capital da França é "Pariz", e a professora ficou olhando de um para o outro.`; }
      nota(-10); S('hap', -5); paisBond(-2); return ruim('A professora te pegou no flagra. Zero e bilhete na agenda.'); } },
    { t: 'Fingir dor de barriga', fx: () => {
      if (L(0.4)) return 'Você foi pra enfermaria e vai fazer a prova semana que vem. A enfermeira te deu um chá tão ruim que quase passou a vontade de mentir.';
      nota(-4); return 'A enfermeira não acreditou e te mandou de volta. Você fez a prova com dez minutos a menos.'; } }
  ]
});

B.ev({
  id: 'k_professora_brava', min: 7, max: 11, p: 0.08, icon: '👩‍🏫', title: 'Professora brava',
  cond: esc,
  // morando fora, a professora tem nome do país (nada de "Dona Marlene" em Houston)
  setup: G => ({ n: G.country && G.country !== 'BR' && B.firstName ? 'a professora ' + B.firstName('f', G.country) : B.pick(['Dona Cleide', 'Dona Marlene', 'a professora Zuleide', 'Dona Neusa']) }),
  text: (G, c) => `${B.cap(c.n)} te pegou conversando no meio da explicação. Ela abaixou os óculos, devagar.`,
  choices: [
    { t: 'Pedir desculpas', fx: () => { S('karma', 1); nota(1); return 'Ela aceitou, mas anotou seu nome num caderninho. Você viu de relance: o seu já estava lá, com três risquinhos.'; } },
    { t: 'Culpar o colega do lado', fx: () => {
      if (L(0.4)) { S('karma', -3); return 'Colou. O colega foi pra fora da sala e ficou te olhando pelo vidrinho da porta até o sinal.'; }
      S('hap', -4); nota(-2); return ruim('Ela viu tudo. Os dois foram pra diretoria.'); } },
    { t: 'Fazer uma gracinha', fx: () => {
      if (charme(0.35)) { pop(5); S('hap', 3); return ok('A turma explodiu de rir. Ela virou para o quadro e ficou um tempo escrevendo nada, com os ombros tremendo.'); }
      pop(2); nota(-3); paisBond(-2); return ruim('A turma riu. Ela não. Você passou o recreio na diretoria.'); } }
  ]
});

B.ev({
  id: 'k_excursao', min: 7, max: 11, p: 0.08, icon: '🚌', title: 'Excursão',
  cond: esc,
  // quem já foi ao zoológico com a escola (sc_zoologico) vai a outro lugar
  setup: G => ({ lugar: B.pick(['o museu de ciências', 'a fábrica de biscoitos Bobolito', 'o planetário'].concat(G.evDone.sc_zoologico == null ? ['o zoológico'] : [])) }),
  text: (G, c) => `Excursão da escola para ${c.lugar}! Ônibus fretado, lanche na mochila e autorização assinada.`,
  choices: [
    { t: 'Sentar no fundão e puxar a cantoria', fx: () => { pop(4); S('hap', 5); return '"Motorista, motorista, olha o poste!" Você puxou o coro a viagem inteira. A professora precisou de dois cafés.'; } },
    { t: 'Prestar atenção em tudo', fx: () => { S('int', 4); nota(3); return ok(`Você fez anotações, perguntas e ganhou um adesivo de "${B.g('aluno exemplar', 'aluna exemplar')}".`); } },
    { t: 'Sumir na loja de lembrancinhas', fx: () => {
      if (L(0.5)) { S('hap', 2); return 'Te acharam 40 minutos depois, atrás do balcão, ajudando a moça a dobrar camiseta.'; }
      S('hap', -3); pop(-2); return ruim('Você se perdeu e quase voltou pra casa no ônibus de outra escola. A outra escola já tinha feito a chamada com você.'); } }
  ]
});

B.ev({
  id: 'k_bullying', min: 7, max: 11, p: 0.07, icon: '🥪', title: (G, c) => c.g === 'f' ? 'Ladra de lanche' : 'Ladrão de lanche',
  cond: esc,
  setup: () => ({ g: B.pick(['m', 'f']) }),
  text: (G, c) => `${c.g === 'f' ? 'Uma valentona' : 'Um valentão'} do ano de cima anda roubando o seu lanche todo santo dia.`,
  choices: [
    { t: 'Enfrentar', fx: (G, c) => {
      if (brabo(0.4)) { pop(6); S('hap', 5); B.setFlag('k_enfrentou_valentao'); return ok('Você encarou e disse "chega". A criatura recuou. A escola inteira comentou.'); }
      novo('inimigo', { g: c.g, age: B.age() + 1, bond: 10 }); S('hea', -3); S('hap', -5); B.setFlag('k_bullying_vitima');
      return ruim('Você tentou enfrentar e terminou dentro da lata de lixo da quadra. A de recicláveis, pelo menos.'); } },
    { t: 'Contar pra professora', fx: () => {
      if (L(0.6)) { S('hap', 3); return ok('A coordenação resolveu. O lanche voltou a ser só seu.'); }
      S('hap', -5); pop(-3); B.setFlag('k_bullying_vitima'); return ruim('Você contou, mas virou "dedo-duro". Agora roubam o lanche e ainda te zoam.'); } },
    { t: 'Dividir o lanche e puxar papo', fx: (G, c) => {
      if (charme(0.4)) { const n = novo('amigo', { g: c.g, age: B.age() + 1 }); S('karma', 3); return ok(`${B.first(n)} só tinha fome mesmo. Vocês viraram ${B.g('amigos', c.g === 'f' ? 'amigas' : 'amigos')} e o recheio do seu lanche passou a ser decidido em conjunto.`); }
      S('hap', -3); return 'Comeram seu lanche inteiro e ainda reclamaram do recheio.'; } },
    { t: 'Preparar um sanduíche-isca de pimenta', cond: () => B.trait('malandro') || B.trait('encrenqueiro'), fx: () => { S('karma', -1); S('hap', 5); B.setFlag('lt_pimenta', B.G.year); return 'O sanduíche de pimenta funcionou. No dia seguinte, veio a pergunta: "tem mais daquele?"'; } }
  ]
});

B.ev({
  id: 'k_dever_casa', min: 7, max: 11, p: 0.08, icon: '📓', title: 'Dever de casa',
  cond: esc,
  setup: () => ({ pet: one(B.npcs('pet')) }),
  text: 'Você esqueceu completamente o dever de casa. A professora recolhe em cinco minutos.',
  choices: [
    { t: 'Fazer correndo no joelho', fx: () => {
      if (esperto(-0.1)) { nota(2); return ok('Você fez em quatro minutos, no joelho. A folha ficou com o formato do joelho, mas valeu visto.'); }
      nota(-3); return 'Você entregou metade em branco e a outra metade errada.'; } },
    { t: (G, c) => c.pet ? `Dizer que ${c.pet.first} comeu` : 'Dizer que o cachorro comeu', fx: (G, c) => {
      if (L(c.pet ? 0.6 : 0.15)) { S('hap', 2); return 'Ela acreditou e mandou um bilhete para casa com três veterinários de confiança.'; }
      nota(-4); S('hap', -2); return c.pet ? 'Ela disse que tudo bem, que ele trouxesse o caderno amanhã. Ele, e não você.' : 'A professora perguntou a raça. Você demorou, e ela esperou.'; } },
    { t: 'Copiar do amigo no recreio', fx: () => {
      if (L(0.55)) { nota(1); S('karma', -2); return 'Copiou idêntico, inclusive o "faltei, estava com febre" da questão 4.'; }
      nota(-6); return ruim('A professora percebeu duas folhas iguais, até o mesmo erro em "excessão". Zero pros dois.'); } }
  ]
});

B.ev({
  id: 'k_vidro_vizinho', min: 7, max: 11, p: 0.07, icon: '🪟', dx: 'O vidro do vizinho', title: 'CRASH!',
  text: 'Um chute de bico no futebol de rua e... CRASH! A bola atravessou a janela da Dona Cotinha.',
  choices: [
    { t: 'Bater na porta e assumir', fx: () => { S('karma', 4); B.skill('futebol', 2);
      if (L(0.5)) { S('hap', 3); return ok('Dona Cotinha ficou tão impressionada com a honestidade que devolveu a bola e ainda deu bolo de fubá.'); }
      paisBond(-3); S('hap', -3); return 'Ela devolveu a bola em duas metades, e ' + casa('pagou', 'pagaram') + ' o vidro. As metades viraram capacete.'; } },
    { t: 'Sair correndo', fx: () => { B.skill('futebol', 2);
      if (L(0.55)) { S('karma', -2); B.setFlag('lt_bola', B.G.year); return 'Cada um correu pra um lado. Ninguém foi identificado. A bola ficou lá, e vocês olham a janela nova quando passam.'; }
      S('hap', -5); paisBond(-3); return ruim('Dona Cotinha te reconheceu pela camisa da escola: tinha o seu nome bordado. ' + Casa('pagou', 'pagaram') + ' o vidro, e você ficou um mês sem videogame.'); } },
    { t: 'Culpar o filho do vizinho', fx: () => { S('karma', -5);
      if (L(0.4)) { B.setFlag('lt_tiaguinho', B.G.year); return 'Colou. O Tiaguinho passou o sábado varrendo caco e te deu tchau quando você passou de bicicleta.'; }
      S('hap', -5); paisBond(-4); return ruim('O Tiaguinho estava viajando. Dona Cotinha tinha recebido um cartão-postal dele naquela manhã.'); } }
  ]
});

B.ev({
  id: 'k_pipa', min: 7, max: 11, p: 0.08, icon: '🪁', title: 'Tarde de pipa',
  text: 'Céu azul e vento bom: tarde perfeita pra soltar pipa no campinho.',
  choices: [
    { t: 'Fazer a própria pipa de papel de seda', fx: () => {
      if (L(0.5)) { S('hap', 6); return ok(`Sua pipa subiu tanto que virou um pontinho no céu. Na hora de recolher, já era noite, e você recolheu no escuro, por tato.`); }
      S('hap', -2); B.setFlag('lt_pipa', B.G.year); return 'A pipa deu três voltas e se enroscou no fio do poste. Todo dia, na ida para a escola, você confere se ela ainda está lá.'; } },
    { t: 'Correr atrás de pipa voada', fx: () => {
      if (L(0.5 + (B.trait('atleta') ? 0.15 : 0))) { S('hap', 5); return ok('Você pegou a pipa voada no ar, na frente de dez crianças. O dono apareceu dois minutos depois, com cara de dono, e você devolveu quase toda.'); }
      S('hea', -3); return ruim('Você correu olhando pra cima e deu de cara num poste. A pipa ficou com outro.'); } },
    { t: 'Ajudar o primo menor a soltar a dele', fx: () => { S('karma', 2); S('hap', 3); return 'Você ensinou o primo a dar linha. Quando a pipa subiu, ele te devolveu a linha, com medo de ir junto.'; } }
  ]
});

B.ev({
  id: 'k_sacole', min: 7, max: 11, p: 0.07, icon: '🧊', title: 'Empreendedorismo mirim',
  text: () => `Você decidiu virar ${B.g('empreendedor', 'empreendedora')} mirim. O que vender?`,
  choices: [
    { t: 'Sacolé de groselha na porta de casa', fx: () => { const v = ganha(B.rand(30, 80)); S('hap', 3); return ok(`${v} de lucro no verão. O freezer de casa não fecha mais, e ninguém acha a carne.`); } },
    { t: 'Brigadeiro na escola', cond: esc, fx: () => {
      if (L(0.6)) { const v = ganha(B.rand(60, 150)); pop(3); return ok(`Os brigadeiros acabaram no primeiro recreio. Você faturou ${v} e vendeu até pra professora.`); }
      S('hap', -4); return ruim('A coordenação proibiu a venda e confiscou os brigadeiros. Depois, comeu as provas do crime.'); } },
    { t: 'Slime artesanal', fx: () => {
      if (L(0.45)) { const v = ganha(B.rand(50, 120)); return ok(`Seu slime fez sucesso: ${v} no bolso. Um pouco dele ficou no seu cabelo até a feira de ciências.`); }
      const v = ganha(3); return `O slime não deu liga. Você vendeu como "gosma terapêutica" e faturou ${v}.`; } }
  ]
});

B.ev({
  id: 'k_skins_cartao', min: 7, max: 11, p: 0.06, icon: '💳', title: 'Compra no jogo',
  setup: need('p', par),
  text: (G, c) => `Você comprou umas skins no Fortbobo com o cartão ${dSeu(c.p)}... sem perceber que custaram ${reais(400)}.`,
  choices: [
    { t: 'Confessar na hora', fx: (G, c) => { B.bond(c.p, -3); S('karma', 2); S('hap', -3); return 'Uma semana de castigo. No fim da bronca veio um "pelo menos falou", dito para a parede.'; } },
    { t: 'Torcer pra ninguém ver a fatura', fx: (G, c) => {
      if (L(0.25)) { S('hap', 3); S('karma', -2); return 'A fatura chegou e ninguém percebeu. Agora, toda vez que alguém em casa fala "cartão", você vai beber água.'; }
      B.bond(c.p, -8); S('hap', -8); return ruim('A fatura chegou. Chamaram você pelo nome completo. Videogame confiscado por três meses.'); } },
    { t: () => (B.npcs('irmao').some(x => x.g === 'm' && x.age >= 6 && x.age <= 20) ? 'Culpar o irmão' : 'Culpar a irmã'), cond: () => B.npcs('irmao').some(x => x.age >= 6 && x.age <= 20), fx: (G, c) => { S('karma', -4); const s = irmao(6, 20);
      if (L(0.35)) { if (s) B.bond(s, -6); return `${s ? B.first(s) : 'Seu irmão'} levou a bronca. Você ficou com as skins e com a louça dele por um mês, por conta própria.`.replace('louça dele', s && s.g === 'f' ? 'louça dela' : 'louça dele'); }
      B.bond(c.p, -10); S('hap', -8); return ruim('O histórico de compras tinha o seu nome de usuário. Castigo duplo: pela compra e pela mentira.'); } }
  ]
});

B.ev({
  id: 'k_arvore', min: 7, max: 11, p: 0.05, icon: '🥭', title: 'Queda da mangueira',
  fx: () => { S('hea', -5); pop(3); return ruim('Você subiu na mangueira do vizinho e desceu bem mais rápido do que subiu. O vizinho mandou as mangas junto com as melhoras.'); }
});

B.ev({
  id: 'k_feira_ciencias', min: 8, max: 11, p: 0.09, icon: '🌋', title: 'Feira de Ciências',
  cond: esc,
  text: 'Feira de Ciências chegando! Seu grupo precisa de um projeto.',
  choices: [
    { t: 'O clássico vulcão de bicarbonato', fx: () => {
      if (L(0.5)) { nota(4); S('hap', 3); return ok('O vulcão entrou em erupção lindamente e o jurado, de camisa branca, deu a nota de longe.'); }
      nota(1); return 'O vulcão não entrou em erupção. Você assoprou o canudinho escondido, e o vulcão arrotou.'; } },
    { t: 'Robô de sucata (ambicioso!)', fx: () => { S('int', 2); B.skill('programacao', 3);
      if (esperto(-0.25)) { nota(10); S('int', 2); B.setFlag('k_feira_vencedor', true); B.memory('Venceu a Feira de Ciências', '🤖'); return ok('Seu robô de lata de leite andou dois metros e disse "olá". 1º lugar na feira!'); }
      nota(-2); return 'O robô soltou uma fumacinha e desmaiou. No relatório, vocês escreveram que era um robô que imita desmaio.'; } },
    { t: 'Pagar o primo pra fazer', sub: 'uns trocados', cond: () => B.cash() >= B.price(50), fx: () => { B.money(-B.price(50)); S('karma', -2);
      if (L(0.5)) { nota(3); return 'O projeto ficou ótimo. Na hora de explicar, você só repetiu "é a ciência, né".'; }
      nota(-5); return ruim('O jurado perguntou como funcionava. Você respondeu "pergunta pro meu primo".'); } }
  ]
});

B.ev({
  id: 'k_mesada', min: 8, max: 11, p: 0.09, icon: '🐷', title: 'Mesada',
  setup: () => { const p = par(); return p ? { p, v: B.price(B.pick([30, 50, 80])) } : null; },
  text: (G, c) => `${Seu(c.p)} propôs uma mesada de ${B.fmt(c.v)} por mês, em troca de arrumar o quarto e lavar a louça.`,
  choices: [
    { t: 'Aceitar o acordo', fx: (G, c) => { B.setFlag('k_mesada', c.v); B.money(c.v * 12); S('hap', 4); B.bond(c.p, 2);
      return ok(`Fechado! No fim do ano você tinha juntado ${B.fmt(c.v * 12)}, e a porta do quarto passou a ficar sempre fechada.`); } },
    { t: 'Negociar com planilha', fx: (G, c) => {
      if (L(0.3 + ((B.me().int || 50) - 50) / 150 + (B.trait('malandro') ? 0.2 : 0))) { const v = Math.round(c.v * 1.5); B.setFlag('k_mesada', v); B.money(v * 12); S('int', 2); return ok(`Você apresentou uma planilha com a aba "louça" e a aba "cansaço". Mesada aumentada para ${B.fmt(v)}.`); }
      const v = Math.round(c.v / 2); B.setFlag('k_mesada', v); B.money(v * 12); B.bond(c.p, -2); return ruim(`Do outro lado da mesa também sabiam fazer planilha. Mesada cortada para ${B.fmt(v)}.`); } },
    { t: 'Recusar: prefiro Pix sob demanda', fx: (G, c) => {
      if (L(0.4)) { const v = ganha(10 * B.rand(5, 12)); return `Funcionou por um tempo: entre um pedido e outro, você arrecadou ${v} em Pix.`; }
      S('hap', -3); return `${Seu(c.p)} aceitou na hora, depressa demais. No fim do ano você tinha feito 31 pedidos e recebido um joinha.`; } }
  ]
});

B.ev({
  id: 'k_melhor_amigo', min: 8, max: 11, p: 0.08, icon: '🤝', title: 'Pulseirinha da amizade',
  setup: need('a', () => one(B.npcs('amigo'))),
  text: (G, c) => `${B.first(c.a)} te deu uma pulseirinha da amizade e perguntou se vocês são ${B.me().g === 'f' && c.a.g === 'f' ? 'melhores amigas' : 'melhores amigos'}.`,
  choices: [
    { t: 'Aceitar e usar a pulseira pra sempre', fx: (G, c) => { c.a.rel = 'melhoramigo'; B.bond(c.a, 15); S('hap', 6); B.setFlag('k_bff', c.a.id);
      B.memory(`${B.first(c.a)} virou ${B.gp(c.a, 'seu melhor amigo', 'sua melhor amiga')}`, '🤝');
      return ok(`Vocês juraram amizade eterna com direito a aperto de mão secreto de 14 passos.`); } },
    { t: 'Dizer que já tem melhor amigo', fx: (G, c) => { B.bond(c.a, -10); S('hap', -1); return `${B.first(c.a)} devolveu a pulseira e disse "tá bom então". No dia seguinte, a pulseira estava no braço de outra pessoa.`; } },
    { t: 'Pedir um tempo pra pensar', fx: (G, c) => { B.bond(c.a, -3); return `Você pediu "um tempo pra pensar" aos ${B.age()} anos. ${B.first(c.a)} deu até sexta.`; } }
  ]
});

B.ev({
  id: 'k_olimpiada_mat', min: 9, max: 13, p: 0.08, icon: '🥇', title: 'Olimpíada de Matemática',
  cond: escBR,
  text: 'Sua escola vai participar da OBOMAT, a Olimpíada Bobileira de Matemática.',
  choices: [
    { t: 'Estudar pesado', fx: () => { S('int', 3);
      if (esperto(-0.2)) { const m = B.trait('genio') || (B.me().int || 0) > 80 ? B.pick(['prata', 'ouro']) : B.pick(['bronze', 'bronze', 'prata']);
        B.setFlag('k_medalha_mat', m); nota(5); B.memory(`Medalha de ${m} na OBOMAT`, '🥇'); S('hap', 6);
        return ok(`Medalha de ${m}! A escola pendurou uma faixa no portão com seu nome escrito errado.`); }
      S('int', 2); return 'Você não medalhou, mas fatorou o número da sua casa e descobriu que ele é primo. Contou no jantar. Perguntaram primo de quem.'; } },
    { t: 'Ir no chute', fx: () => {
      if (L(0.05 + (B.trait('genio') ? 0.2 : 0))) { B.setFlag('k_medalha_mat', 'honrosa'); return ok('Você chutou tudo e ganhou menção honrosa. Agora te chamam para o grupo de estudos, e você vai, e concorda com tudo.'); }
      return 'Seu gabarito formou o desenho de uma árvore de Natal. Nota: 2.'; } },
    { t: 'Faltar e ver desenho', fx: () => { S('hap', 3); return 'Você viu seis episódios seguidos. No quarto tinha uma conta de dividir, e você mudou de canal.'; } }
  ]
});

B.ev({
  id: 'k_celular_primeiro', min: 9, max: 12, p: 0.1, icon: '📱', title: 'Primeiro celular',
  cond: () => !B.flag('k_celular') && !B.flag('zap_cel'),
  text: 'Você ganhou seu primeiro celular: um iBobo usado da prima, com a tela trincada em formato de teia de aranha.',
  choices: [
    { t: 'Baixar o Bobogram e postar 300 selfies', fx: () => { B.setFlag('k_celular', true); const f = B.rand(20, 80); B.followers(f); S('hap', 5);
      return `Você ganhou ${f} seguidores. Metade é parente, a outra metade é robô.`; } },
    { t: 'Usar só pra jogar', fx: () => { B.setFlag('k_celular', true); S('hap', 4); nota(-3); return 'Você virou top 1 da escola em Bobo Crush Saga. Notas? Que notas?'; } },
    { t: 'Baixar todos os joguinhos grátis', fx: () => { B.setFlag('k_celular', true);
      if (L(0.5)) { S('hap', -3); return ruim('O celular agora só mostra propaganda de colchão e esquenta igual ferro de passar.'); }
      S('hap', 2); return 'Alguns jogos eram bons. Outros pediam o CPF de um adulto.'; } }
  ]
});

B.ev({
  id: 'k_caminhao_gas', min: 5, max: 12, p: 0.04, icon: '🎶', title: 'Trilha sonora do bairro',
  fx: () => B.pick([
    'O caminhão do gás passou tocando música clássica às 7 da manhã. Você nunca mais vai conseguir ouvir piano sem pensar em botijão.',
    'O carro do ovo passou anunciando "olha o ovo, trinta ovos por dez reais" e você decorou o jingle melhor que a tabuada.',
    'O moço do picolé passou tocando a corneta e você correu tanto que esqueceu de calçar o chinelo.'
  ])
});

// =====================================================================
// ADOLESCÊNCIA (12–17)
// =====================================================================

B.ev({
  id: 'k_puberdade', min: 12, max: 14, p: 0.15, icon: '🌱', title: 'Puberdade',
  fx: () => { S('hea', 1); return B.pick([
    'A puberdade chegou numa terça. Na quarta, você já batia a porta do quarto e abria de novo para ver se alguém tinha reparado.',
    'Você cresceu oito centímetros em um ano. As calças novas de março viraram bermudas em outubro, e o seu braço ainda derruba copo, porque não foi avisado.',
    B.g('Sua voz desafinou no meio da chamada: "PRESEEEnte". A turma inteira ouviu e ninguém nunca esqueceu.', 'Você descobriu o desodorante, a chapinha e o conceito de "não entra no meu quarto".'),
    B.g('Apareceu o primeiro bigodinho ralo. Você chama de "barba". Ninguém mais chama.', 'A tia anunciou "agora ela é uma mocinha!" no almoço de domingo, na frente da família toda. Você quis evaporar.')
  ]); }
});

B.ev({
  id: 'k_espinha', min: 12, max: 16, p: 0.09, icon: '🔴', title: 'A espinha',
  cond: esc,
  text: 'Você acordou com uma espinha gigante na ponta do nariz. Justo no dia da foto da turma.',
  choices: [
    { t: 'Espremer', fx: () => {
      if (L(0.35)) { S('look', 1); return ok('Sumiu a tempo da foto. No lugar ficou um ponto vermelho, e você contou para todo mundo que era sinal de nascença.'); }
      S('look', -3); if (B.chance(0.3)) B.disease('acne'); return ruim('A espinha virou uma cratera vulcânica. Na foto, ela aparece mais que você.'); } },
    { t: 'Pasta de dente em cima', fx: () => {
      if (L(0.5)) { S('look', 1); return ok('Diminuiu pela metade. O travesseiro acordou com hálito fresco.'); }
      S('hap', -2); return 'Agora você tem uma espinha com cheirinho de menta.'; } },
    { t: 'Assumir com orgulho', fx: () => { S('hap', 2); pop(3); return 'Você batizou a espinha de "Jorge" e apresentou pra turma. Quando ela sumiu, perguntaram por ele.'; } }
  ]
});

B.ev({
  id: 'k_primeiro_crush', min: 12, max: 14, p: 0.12, icon: '💘', title: 'Primeiro crush',
  setup: () => (B.G.evDone.tn_print_falso != null ? null : { g: gCrush() }),
  text: (G, c) => `Você está apaixonad${B.o()} por ${c.g === 'f' ? 'uma colega' : 'um colega'} de sala. Seu coração dispara toda vez que ${c.g === 'f' ? 'ela' : 'ele'} pede a borracha emprestada.`,
  choices: [
    { t: 'Mandar bilhete "quer namorar comigo? ( ) sim ( ) não"', fx: (G, c) => { const n = novo('colega', { g: c.g }); B.setFlag('k_crush', n.id);
      if (B.chance(0.2)) { pop(-3); S('hap', -8); return ruim('O bilhete foi interceptado pela professora e lido em voz alta. Ela ainda corrigiu uma crase.'); }
      if (charme(0.4 + (B.trait('romantico') ? 0.15 : 0))) { n.rel = 'ex'; n.bond = 65; S('hap', 6); B.memory(`Primeiro namorinho, com ${B.first(n)}`, '💌');
        return ok(`Voltou marcado ( X ) sim! Você e ${B.first(n)} namoraram três semanas, de mãos dadas só no recreio, e terminaram por bilhete também.`); }
      n.rel = 'amigo'; S('hap', -6); return ruim('Voltou com ( X ) não e um "mas podemos ser amigos" com coraçãozinho. O coraçãozinho tinha sido feito com régua.'); } },
    { t: 'Pedir pro amigo perguntar', fx: (G, c) => { const n = novo('colega', { g: c.g }); B.setFlag('k_crush', n.id);
      if (charme(0.35)) { n.bond = 70; S('hap', 5); return ok(`${B.first(n)} disse que também gosta de você! Vocês passaram a se olhar e desviar o olhar com perfeição.`); }
      pop(-2); S('hap', -5); return ruim('Seu amigo perguntou na frente da turma toda. Agora até o professor de educação física sabe.'); } },
    { t: 'Sofrer em silêncio', fx: (G, c) => { const n = novo('colega', { g: c.g }); B.setFlag('k_crush', n.id); B.skill('escrita', 3); S('hap', -2);
      return `Você escreveu "${B.first(n)}" no caderno com coraçãozinho 400 vezes. O caderno era de Geografia, e a professora recolhe na sexta.`; } }
  ]
});

B.ev({
  id: 'k_apelido', min: 12, max: 15, p: 0.08, icon: '🏷️', title: 'Apelido',
  cond: esc,
  setup: () => ({ ap: B.pick(['Tampinha', 'Girafa', 'Cabeção', 'Palito', 'Dentinho', 'Pastel', 'Lâmpada', 'Saci']) }),
  text: (G, c) => `A turma resolveu te chamar de "${c.ap}". Pegou rápido. Até o porteiro já sabe.`,
  choices: [
    { t: 'Abraçar o apelido', fx: (G, c) => { B.setFlag('k_apelido', c.ap);
      if (charme(0.5)) { pop(5); S('hap', 3); return ok(`Você assumiu o "${c.ap}" antes que ele crescesse sozinho. No amigo-secreto, veio uma camiseta com "${c.ap}" nas costas e o número 10.`); }
      S('hap', -2); return 'Você assumiu. No domingo, na mesa do almoço, pediram para o apelido passar o arroz.'; } },
    { t: 'Criar um apelido pior pra quem começou', fx: () => {
      if (charme(0.45)) { pop(4); S('karma', -2); return 'O apelido que você deu pegou mais. Agora vocês dois se cumprimentam pelo nome inteiro, com sobrenome, em sinal de trégua.'; }
      pop(-3); S('hap', -4); return ruim('Ninguém riu do seu apelido. O seu ficou ainda mais forte.'); } },
    { t: 'Ignorar até passar', fx: (G, c) => {
      if (L(0.5)) { S('hap', 1); return 'Duas semanas depois ninguém lembrava mais. Você, que tinha uma resposta pronta desde o primeiro dia, ficou com ela.'; }
      B.setFlag('k_apelido', c.ap); S('hap', -3); return `Não passou. Você vai ser "${c.ap}" na formatura, no casamento e no velório.`; } }
  ]
});

B.ev({
  id: 'k_celular_aula', min: 12, max: 17, p: 0.08, icon: '📵', title: 'Celular na aula',
  cond: esc,
  text: 'Seu celular tocou no meio da aula, com o toque "Pintinho Bobinho", no volume máximo.',
  choices: [
    { t: 'Entregar pro professor', fx: () => { S('hap', -3); S('karma', 1); return 'O celular ficou na secretaria até alguém da sua família ir buscar. Ele tocou mais duas vezes na gaveta, e a secretaria inteira aprendeu a letra.'; } },
    { t: 'Negar que é seu', fx: () => {
      if (L(0.25)) { S('hap', 2); B.setFlag('lt_celular', B.G.year); return 'A menina do lado tinha o mesmo toque e entregou o dela. Você deve essa pra ela, e ela só descobriu no fim da aula.'; }
      nota(-3); S('hap', -4); paisBond(-3); return ruim('O celular tocou de novo na sua mão enquanto você negava. Um dia de suspensão.'); } },
    { t: 'Entregar o celular velho de reserva', cond: () => B.trait('malandro') || B.trait('encrenqueiro'), fx: () => {
      if (L(0.7)) { S('karma', -2); S('hap', 3); return 'Você entregou o celular-isca, um de botão que morava na gaveta de casa. Na hora de devolver, o professor elogiou o estado de conservação.'; }
      S('hap', -5); return ruim('O professor ligou pro seu número. O verdadeiro tocou no seu bolso.'); } }
  ]
});

B.ev({
  id: 'k_grupo_turma', min: 12, max: 16, p: 0.06, icon: '💬', title: 'Grupo da turma',
  fx: () => { S('hap', 1); return B.pick([
    'Alguém mandou um áudio de 8 minutos no grupo da turma. Ninguém ouviu, todo mundo reagiu com 😂.',
    'O grupo da turma teve 2.418 mensagens num dia. O assunto era se a prova era quarta ou quinta. Era terça.',
    'Você mandou "kkkkk" no grupo da turma, mas era o grupo da família. A tia perguntou "o que é tão engraçado?".'
  ]); }
});

B.ev({
  id: 'k_colar_prova', min: 12, max: 17, p: 0.09, icon: '🧪', title: 'Prova de química',
  cond: esc,
  text: G => (G.edu.stage === 'medio' ? 'Prova de química amanhã e você não sabe nem o que é um mol.' : 'Este bimestre, a aula de ciências virou química. A prova é amanhã, e você não sabe nem o que é um átomo.'),
  choices: [
    { t: 'Cola no rótulo da garrafinha', fx: () => { S('karma', -3);
      if (L(0.5 + (B.trait('malandro') ? 0.15 : 0))) { nota(6); return 'O rótulo falso da garrafinha funcionou. Você tirou 7. A tabela de ingredientes tinha oito ligações covalentes e nenhum sódio.'; }
      nota(-12); paisBond(-4); return ruim('O professor pediu um gole da sua água. Ele leu o rótulo até o fim, inclusive a validade. Zero e bilhete para casa.'); } },
    { t: 'Virar a noite estudando', fx: () => { S('hea', -2);
      if (esperto(0)) { nota(8); S('int', 3); return ok('Café, videoaula em velocidade 2x e fé. Você tirou 8 e dormiu em pé na fila da cantina, com a mão na bandeja.'); }
      nota(-2); S('int', 1); return 'Você estudou muito, mas a matéria errada. Se um dia caírem as organelas da célula numa prova de química, você está com a vida feita.'; } },
    { t: 'Rezar pro santo das provas', fx: () => {
      if (L(0.25)) { nota(3); return ok('Caíram exatamente as duas questões que você sabia. Você acendeu a vela prometida e, por garantia, abriu o caderno pela primeira vez.'); }
      nota(-6); return 'O santo estava de férias. Nota: 3,5.'; } }
  ]
});

B.ev({
  id: 'k_pais_bobogram', min: 12, max: 17, p: 0.07, icon: '❤️', title: 'Pais na rede social',
  setup: need('p', par),
  text: (G, c) => `${Seu(c.p)} criou conta no Bobogram e agora comenta "lind${B.o()} ${B.gp(c.p, 'do papai', 'da mamãe')} ❤️❤️❤️" em todas as suas fotos.`,
  choices: [
    { t: 'Bloquear sem dó', fx: (G, c) => { B.bond(c.p, -8); S('hap', 2); return 'Você bloqueou. No almoço, perguntaram em voz alta, para o saleiro, se tinha acontecido alguma coisa com a internet.'; } },
    { t: 'Aceitar o amor público', fx: (G, c) => { B.bond(c.p, 6); pop(-1); return ok('Você respondeu com um coração. Em dez minutos, a sua foto de perfil estava num porta-retrato na sala.'); } },
    { t: 'Criar uma conta secreta', fx: (G, c) => {
      if (L(0.6)) { B.followers(B.rand(30, 120)); S('hap', 3); return 'Sua conta secreta bomba entre os amigos. A oficial só tem foto com a avó.'; }
      B.bond(c.p, -2); S('hap', -3); return ruim(`Descobriram sua conta secreta e ${seu(c.p)} começou a seguir as duas.`); } }
  ]
});

B.ev({
  id: 'k_viagem_praia', min: 12, max: 16, p: 0.07, icon: '🏖️', title: G => (G && (G.royal || G.cls === 'milionaria') ? 'Férias na praia' : 'Excursão pra praia'),
  text: G => G.royal ? 'A família vai para a praia particular do palácio de verão. Tem guarda-sol com brasão e um senhor cuja função é olhar o mar antes de você.' : G.cls === 'milionaria' ? 'A família alugou uma casa na praia com piscina de borda infinita, a vinte metros do mar. O mar está de graça e vazio.' : `Viagem em família pra praia num ônibus de excursão: cooler, farofa e ${G.country === 'BR' ? 11 : 4} horas de estrada com o joelho do banco de trás nas suas costas.`,
  choices: [
    { t: 'Passar o dia inteiro no mar', fx: () => { S('hap', 3);
      if (L(0.6)) { S('hap', 4); return ok('Você só saiu do mar quando os dedos viraram uva-passa. Depois mostrou os dedos para todo mundo, um por um.'); }
      S('hea', -3); return ruim('Você virou um camarão humano. Dormiu de lado por uma semana.'); } },
    { t: 'Fazer tatuagem de henna', fx: () => {
      if (L(0.65)) { S('look', 3); return ok('O dragão de henna ficou incrível. Durou nove dias e rendeu muitas fotos.'); }
      S('look', -3); return ruim('A henna deu alergia. Agora você tem um golfinho em alto-relevo no braço, e ele coça.'); } },
    { t: 'Construir um castelo de areia monumental', fx: () => { B.skill('desenho', 2);
      if (L(0.35)) { B.followers(B.rand(50, 250)); S('hap', 5); return ok('Turistas fotografaram seu castelo e ele viralizou no Bobogram da cidade.'); }
      S('int', 1); return 'Uma onda levou o castelo em três segundos. Ficou o fosso, que era a parte de que você menos gostava.'; } }
  ]
});

B.ev({
  id: 'k_ingles_games', min: 12, max: 15, p: 0.07, icon: '🎮', title: 'Inglês de jogatina',
  fx: () => { B.skill('ingles', B.rand(4, 8)); return 'Você aprendeu inglês jogando online. Seu vocabulário é 90% "noob", "GG" e "lag", mas conta.'; }
});

B.ev({
  id: 'k_wifi_vizinho', min: 12, max: 15, p: 0.07, icon: '📶', title: 'Wi-fi do vizinho',
  text: 'A internet de casa caiu e a rede "VIZINHO_GENTE_FINA" está ali, com cadeado.',
  choices: [
    { t: 'Tentar descobrir a senha', fx: () => { B.skill('programacao', 3);
      if (esperto(-0.2 + (B.trait('malandro') ? 0.15 : 0))) { S('karma', -2); S('hap', 4); return 'A senha era "12345678". Você se sentiu tão mal pelo vizinho que quase bateu lá para avisar.'; }
      return 'Você tentou 300 senhas. A última tentativa revelou o nome real da rede: "NAO_E_PRA_VOCE".'; } },
    { t: 'Pedir a senha educadamente', fx: () => {
      if (charme(0.5)) { S('karma', 2); S('hap', 3); return ok('O vizinho passou a senha, que é o nome da falecida cachorra, e contou a história da cachorra. Deu quarenta minutos.'); }
      S('hap', -2); return 'O vizinho disse não e trocou o nome da rede pra "PEDE_NAO".'; } },
    { t: 'Ler um livro de papel', fx: () => { S('int', 4); S('hap', -1); return 'Você leu um livro inteiro. Descobriu que é tipo uma série, mas sem botão de pular abertura.'; } }
  ]
});

B.ev({
  id: 'k_achou_carteira', min: 12, max: 17, p: 0.05, icon: '👛', title: 'Carteira perdida',
  setup: () => ({ v: B.price(B.pick([150, 200, 350])) }),
  text: (G, c) => `Você achou uma carteira na calçada com documentos e ${B.fmt(c.v)} em dinheiro.`,
  choices: [
    { t: 'Devolver tudo ao dono', fx: (G, c) => { S('karma', 8);
      if (L(0.4)) { const r = Math.round(c.v * 0.3); B.money(r); return ok(`O dono, um senhor emocionado, te deu ${B.fmt(r)} de recompensa e um aperto de mão de avô.`); }
      S('hap', 2); B.setFlag('lt_carteira', B.G.year); return 'O dono contou o dinheiro na sua frente, disse "valeu" e fechou o portão. Depois abriu de novo e disse "valeu mesmo".'; } },
    { t: 'Ficar com o dinheiro, devolver os documentos', fx: (G, c) => { B.money(c.v); S('karma', -4); return `Você deixou os documentos no correio e embolsou ${B.fmt(c.v)}. O carteiro perguntou se tinha dinheiro dentro. Você disse que não tinha mais.`; } },
    { t: 'Ficar com tudo', fx: (G, c) => { B.money(c.v); S('karma', -10); S('hap', -2); return ruim(`Você ficou com ${B.fmt(c.v)}. O dono colou um cartaz no poste da sua rua, com um desenho da carteira. O desenho era bom.`); } }
  ]
});

B.ev({
  id: 'k_festa_junina_teen', min: 12, max: 16, p: 0.08, icon: '💌', title: 'Correio elegante',
  cond: escBR,
  text: 'Arraiá da escola com correio elegante! Bilhetinhos anônimos voando pra todo lado.',
  choices: [
    { t: 'Mandar um correio pro crush', fx: () => {
      if (charme(0.35 + (B.trait('romantico') ? 0.15 : 0))) { S('hap', 8); return ok('O crush respondeu com outro correio: "eu também 🙈". Vocês passaram o resto da festa a três metros um do outro, sem coragem de chegar mais perto.'); }
      S('hap', -3); return 'O correio foi entregue pra pessoa errada. Agora o Seu Agenor, da cantina, acha que tem um admirador secreto.'; } },
    { t: 'Mandar correios zoeira pros amigos', fx: () => { pop(4); S('hap', 4); return 'Você mandou 15 declarações anônimas absurdas. Dois casais se formaram por engano, e um deles está firme.'; } },
    { t: 'Só contar quantos correios recebeu', fx: () => {
      const n = Math.max(0, Math.round(((B.me().look || 50) - 35) / 10) + B.rand(-2, 3) + (B.trait('carismatico') ? 2 : 0));
      if (!n) return 'Você recebeu zero correios. A moça do correio disse que o seu devia ter extraviado e te deu um bilhete em branco.';
      S('hap', Math.min(8, n)); return n >= 5 ? ok(`Você recebeu ${n} correios elegantes. Fenômeno do arraiá!`) : `Você recebeu ${n} correio${n > 1 ? 's' : ''} elegante${n > 1 ? 's' : ''}. Nada mal!`; } }
  ]
});

B.ev({
  id: 'k_natal_tios', min: 12, max: 17, p: 0.09, icon: '🎄', dx: 'A pergunta do tio na ceia de Natal', title: 'Ceia de Natal',
  text: () => `Ceia de Natal com a família toda. O tio perguntou bem alto: ${B.g('"E as namoradinhas?"', '"E os namoradinhos?"')}`,
  choices: [
    { t: 'Responder com sarcasmo', fx: () => {
      if (charme(0.4)) { S('hap', 3); return ok('"E o seu emprego, tio?" A mesa explodiu de rir, e o tio riu por último, quando já tinham trocado de assunto.'); }
      S('hap', -3); return 'O silêncio foi tão grande que deu pra ouvir o pavê derretendo.'; } },
    { t: () => `Inventar ${B.g('uma namorada', 'um namorado')} no Canadá`, fx: () => {
      if (L(0.6)) { B.setFlag('k_namoro_canada'); S('hap', 2); return 'Todo mundo acreditou. Agora ' + B.vovo('uma tia') + ' pergunta todo Natal pelo seu amor canadense.'; }
      S('hap', -4); return ruim('O primo pesquisou o nome que você inventou. É de um jogador de hóquei de 52 anos.'); } },
    { t: 'Comer pavê em silêncio', fx: () => { S('hea', -1); S('hap', 2); return '"É pavê ou pa-comê?", perguntou o tio. Você respondeu de boca cheia, o que ele aceitou como as duas coisas.'; } }
  ]
});

B.ev({
  id: 'k_reveillon', min: 12, max: 17, p: 0.08, icon: '🎆', title: 'Réveillon',
  text: 'Réveillon! Roupa branca, contagem regressiva e simpatias pro ano novo.',
  choices: [
    { t: 'Pular sete ondinhas', fx: () => { B.setFlag('k_7ondas', B.G.year);
      if (L(0.6)) { S('hap', 5); return ok('Você pulou as sete ondinhas e fez sete pedidos. Um deles era "passar em matemática".'); }
      S('hap', -1); return 'Na quinta onda, veio uma maior e te derrubou. Ano novo começou com água salgada no nariz.'; } },
    { t: 'Lentilha e semente de romã na carteira', fx: () => {
      if (L(0.5)) { const v = ganha(B.rand(20, 100)); return ok(`A simpatia funcionou na hora: você achou ${v} no bolso da calça branca.`); }
      return 'A romã manchou sua roupa branca. Você passou a virada dizendo que era a cor do amor, e desejaram boa sorte.'; } },
    { t: 'Dormir às 22h', fx: () => { S('hea', 2); return `Você acordou no ano novo descansad${B.o()}. Às dez da manhã, era a única pessoa da rua em pé, e varreu os fogos dos outros.`; } }
  ]
});

B.ev({
  id: 'k_interclasse', min: 12, max: 17, p: 0.08, icon: '🏆', title: 'Interclasse',
  cond: esc,
  setup: () => ({ esp: B.pick(['futebol', 'vôlei', 'handebol', 'queimada']) }),
  text: (G, c) => `Campeonato interclasse de ${c.esp}! A sala inteira está contando com você.`,
  choices: [
    { t: 'Jogar pra ganhar', fx: (G, c) => { S('hea', 2); if (c.esp === 'futebol') B.skill('futebol', B.rand(2, 5));
      if (brabo(0.4 + (c.esp === 'futebol' ? B.skill('futebol') / 300 : 0))) { pop(6); S('hap', 6); return ok('Sua sala foi campeã! Você levantou a taça de plástico como se fosse a Copa do Mundo.'); }
      S('hap', -2); return 'Perderam a final por um ponto. O juiz era da outra sala. Ninguém está insinuando nada, mas ele foi convidado para o churrasco deles.'; } },
    { t: 'Liderar a torcida', fx: () => { pop(3); S('hap', 4); return 'Você fez faixa, pintou a cara e perdeu a voz. Na segunda, a professora perguntou uma coisa e você respondeu com a faixa.'; } },
    { t: () => `Ser ${B.g('o juiz', 'a juíza')}`, fx: () => { pop(-2); S('hap', 1); return 'Você apitou a final. As duas salas te xingaram. O troféu de melhor apito não existe; você procurou no regulamento.'; } }
  ]
});

B.ev({
  id: 'k_maratona_serie', min: 12, max: 17, p: 0.06, icon: '📺', title: 'Maratona',
  fx: () => { S('hap', 4); S('hea', -2); return 'Você maratonou seis temporadas de "La Casa de Bobel" em um fim de semana. Na segunda-feira você tentou pular a abertura da aula de História.'; }
});

B.ev({
  id: 'k_bbb', min: 12, max: 17, p: 0.06, icon: '🏠', title: 'Temporada de reality',
  fx: () => { B.followers(B.rand(10, 60)); nota(-2); return 'Você passou três meses comentando o Bobo Brother Brasil no Bobogram. Suas notas caíram, seus seguidores subiram.'; }
});

B.ev({
  id: 'k_avo_receita', min: 12, max: 17, p: 0.06, icon: '🍰', title: 'Receita de família',
  setup: need('p', avo),
  fx: (G, c) => { B.skill('culinaria', B.rand(4, 8)); B.bond(c.p, 6); return ok(`${Seu(c.p)} ${B.first(c.p)} te ensinou a receita secreta do bolo de fubá. O segredo é uma pitada de uma coisa que ${ele(c.p)} disse "você sabe" e apontou. Você não sabe.`); }
});

B.ev({
  id: 'k_irmao_wifi', min: 12, max: 17, p: 0.07, icon: '🐢', title: 'Guerra da internet',
  setup: need('s', () => irmao(8, 25)),
  text: (G, c) => `${B.gp(c.s, 'Seu irmão', 'Sua irmã')} ${B.first(c.s)} está baixando um jogo de 90 GB e o seu vídeo está travando em 144p.`,
  choices: [
    { t: 'Desligar o roteador', fx: (G, c) => { B.bond(c.s, -6); S('hap', 2); return 'Você desligou o roteador. O jogo estava em 98%. Isso você ficou sabendo pela porta.'; } },
    { t: 'Negociar horários', fx: (G, c) => { B.bond(c.s, 4); S('int', 1); return ok('Vocês criaram uma tabela de horários do wi-fi. No terceiro dia apareceu uma segunda tabela por cima, com outra letra.'); } },
    { t: () => 'Reclamar ' + aos(), cond: () => pais().length > 0, fx: (G, c) => {
      if (L(0.5)) { B.bond(c.s, -3); S('hap', 3); return Casa('deu', 'deram') + ` razão a você. ${B.first(c.s)} pausou o jogo em 97% e não falou com ninguém até o jantar.`; }
      S('hap', -2); B.bond(c.s, -2); return Casa('tirou', 'tiraram') + ' o roteador da tomada e puseram um baralho na mesa. Faltava o sete de copas.'; } }
  ]
});

const canal = (tipo, sk, bom, meh) => () => {
  if (sk) B.skill(sk, B.rand(3, 6));
  B.setFlag('k_canal', tipo);
  if (L(0.12 + (B.trait('fotogenico') ? 0.15 : 0) + (B.trait('carismatico') ? 0.1 : 0))) {
    const f = B.rand(5000, 30000); B.followers(f); B.fame(B.rand(2, 4)); B.memory('Canal no BoboTube viralizou', '📹'); S('hap', 8);
    return ok(`${bom} Foram ${B.num(f)} novos inscritos!`);
  }
  const f = B.rand(12, 300); B.followers(f); S('hap', 2);
  return `${meh} ${f} inscritos, três deles ${B.vovo()}, cada um com uma conta diferente.`;
};

B.ev({
  id: 'k_canal_bobotube', min: 12, max: 16, p: 0.07, icon: '📹', title: 'Canal no BoboTube',
  text: () => `Você decidiu que vai ser ${B.g('criador', 'criadora')} de conteúdo e abrir um canal no BoboTube.`,
  choices: [
    { t: 'Gameplay narrada aos gritos', fx: canal('games', null, 'Seu grito ao perder pro chefe final virou meme nacional.', 'Você gritou por 200 vídeos.') },
    { t: 'Culinária desastrosa', fx: canal('culinaria', 'culinaria', 'Seu miojo gourmet com leite condensado chocou e encantou o país.', 'Você queimou 14 receitas diferentes.') },
    { t: 'Vlog do cotidiano', fx: canal('vlog', 'atuacao', 'Seu vídeo "fui na padaria e deu tudo errado" bombou.', 'Você filmou a ida à padaria 80 vezes.') }
  ]
});

B.ev({
  id: 'k_golpe_sorteio', min: 12, max: 17, p: 0.06, icon: '🎣', title: 'Sorteio milagroso',
  text: () => `Chegou mensagem: "PARABÉNS! Você ganhou um iBobo 15 Pro Max! Clique no link e informe o cartão ${B.parents().filter(p => !p.away).length > 1 ? 'dos seus pais' : 'de um adulto'} pro frete".`,
  choices: [
    { t: 'Clicar no link', fx: () => {
      if (esperto(-0.1)) { S('int', 1); return 'Você abriu o link, viu o site escrito "iBobo Ofisial" e fechou correndo. Escapou por pouco!'; }
      paisBond(-6); S('hap', -6); return ruim('Era golpe. O cartão da família foi bloqueado e você está de castigo até a faculdade.'); } },
    { t: 'Denunciar e bloquear', fx: () => { S('int', 2); S('karma', 2); return ok(`Você denunciou e bloqueou. Ninguém ligou pra agradecer. No dia seguinte chegou outra, igual, com o seu nome escrito certo.`); } },
    { t: 'Mandar pro grupo da família, zoando', fx: () => { S('hap', 1); return 'Você mandou de zoeira e a tia acreditou. Foram dois dias explicando que era golpe.'; } }
  ]
});

B.ev({
  id: 'k_skate', min: 12, max: 16, p: 0.07, icon: '🛹', title: 'Skate',
  text: () => (B.G.royal ? 'Você ganhou um skate com o brasão da família pintado embaixo, e o primeiro desafio é a escadaria do palácio.' : 'Você ganhou um skate usado, e o primeiro desafio é a escadaria da praça.'),
  choices: [
    { t: 'Mandar um ollie na escadaria', fx: () => {
      if (brabo(0.3)) { pop(5); S('hap', 6); B.followers(B.rand(30, 200)); return ok('Você acertou de primeira e alguém filmou. No vídeo dá para ouvir um "eita" que virou o seu apelido.'); }
      S('hea', -8); S('hap', -3); return ruim('Você caiu no degrau que sempre esteve lá. Braço engessado por 30 dias, e o vídeo tem a voz de alguém dizendo "eu avisei".'); } },
    { t: 'Treinar no plano primeiro', fx: () => { S('hea', 2); S('hap', 3); return 'Sem pressa, você aprendeu o básico. Seus joelhos agradecem.'; } },
    { t: 'Usar o skate de mesinha', fx: () => { S('hap', 1); return 'O skate virou apoio de notebook. Quando a mesa sai andando, você anda junto.'; } }
  ]
});

B.ev({
  id: 'k_primeiro_beijo', min: 18, max: 23, p: 0.1, icon: '💋', title: 'Primeiro beijo',
  cond: G => !B.flag('k_primeiro_beijo') && !B.partner() && !(G.flags.partners > 0),
  setup: () => ({ g: gCrush() }),
  text: 'Na festinha de aniversário, a garrafa girou e parou apontando pra você. A galera começou a gritar "BEIJA! BEIJA!".',
  choices: [
    { t: 'Encarar o desafio', fx: (G, c) => { const n = novo('conhecido', { g: c.g, bond: 60, age: Math.max(18, idadeTurma()) }); B.setFlag('k_primeiro_beijo', true);
      B.memory(`Primeiro beijo, com ${B.first(n)}`, '💋');
      if (charme(0.6)) { S('hap', 8); return ok(`Foi meio desajeitado e bateram os dentes, mas foi seu primeiro beijo, com ${B.first(n)}. Você passou a semana sorrindo pro nada.`); }
      S('hap', 3); return 'Você fechou os olhos cedo demais e beijou a orelha. Conta como primeiro beijo? Você decidiu que conta.'; } },
    { t: 'Fugir pro banheiro', fx: () => { S('hap', -2); return 'Você se trancou no banheiro por 25 minutos. Quando saiu, o assunto já era outro. Ufa.'; } },
    { t: 'Dizer que já beijou "váaarias vezes"', fx: () => {
      if (L(0.4)) { S('hap', 1); return 'Todo mundo acreditou. Agora a pressão aumentou muito.'; }
      pop(-2); S('hap', -3); return 'Ninguém acreditou. Seu melhor amigo riu até chorar.'; } }
  ]
});

B.ev({
  id: 'k_matar_aula', min: 13, max: 17, p: 0.08, icon: '🕹️', title: 'Matar aula',
  cond: esc,
  setup: () => ({ a: amigo() }),
  text: (G, c) => `${c.a ? B.first(c.a) : 'A galera do fundão'} chamou pra matar aula e ir pro fliperama do shopping.`,
  choices: [
    { t: 'Topar', fx: (G, c) => {
      if (L(0.6)) { S('hap', 6); nota(-3); if (c.a) B.bond(c.a, 4); return 'Vocês encontraram o professor de História no fliperama. Ele olhou, vocês olharam, e ele pagou a rodada seguinte.'; }
      S('hap', -6); nota(-5); paisBond(-5); return ruim('A escola ligou pra sua casa no exato momento em que você batia o recorde no fliperama.'); } },
    { t: 'Ficar na aula', fx: (G, c) => { S('int', 2); nota(2); if (c.a) B.bond(c.a, -2); return ok('A professora deu ponto extra pra quem estava presente. Ela pediu para não espalhar, e a turma inteira ficou sabendo antes do sinal.'); } },
    { t: 'Ir, mas voltar pra chamada da última aula', fx: () => {
      if (L(0.5 + (B.trait('malandro') ? 0.25 : 0))) { S('hap', 4); return 'Você fez o rolê e voltou a tempo de responder "presente". Só esqueceu que estava com a pulseirinha do fliperama no braço erguido.'; }
      S('hap', -3); nota(-2); return 'Você voltou correndo e entrou na sala errada. O professor de física te entregou uma prova.'; } }
  ]
});

B.ev({
  id: 'k_boletim', min: 13, max: 17, p: 0.1, icon: '📉', title: 'Boletim vermelho',
  cond: G => esc() && (G.edu.grade ?? 50) < 55,
  setup: need('p', par),
  text: (G, c) => `O boletim chegou com mais vermelho que bandeira de time. ${pais().length > 1 ? 'Seus pais vão' : Seu(c.p) + ' vai'} ver hoje à noite.`,
  choices: [
    { t: 'Esconder o boletim', fx: (G, c) => {
      if (L(0.3)) { S('karma', -1); return 'Você escondeu no fundo do armário. No fundo do armário tinha outro boletim. Era de um adulto da casa, de matemática, e era pior.'; }
      B.bond(c.p, -8); S('hap', -6); return ruim(`${Seu(c.p)} achou o boletim enquanto guardava roupa. Castigo duplo: pelas notas e pela mentira.`); } },
    { t: 'Mostrar com um discurso preparado', fx: (G, c) => {
      if (charme(0.45)) { B.bond(c.p, 2); return ok('Você fez uma apresentação sobre "potencial de crescimento". ' + Casa('achou', 'acharam') + ' graça no gráfico, que só subia porque estava de cabeça para baixo. Valeu mais um bimestre.'); }
      B.bond(c.p, -3); S('hap', -5); return 'O discurso não convenceu. Celular confiscado até a recuperação.'; } },
    { t: 'Prometer estudar e cumprir', fx: (G, c) => { nota(8); S('int', 3); S('hap', -2); B.bond(c.p, 3);
      return ok('Você prometeu e cumpriu. ' + Casa('leu', 'leram') + ' a nota da recuperação duas vezes, a segunda contra a luz.'); } },
    { t: 'Falsificar a assinatura', fx: (G, c) => { S('karma', -4);
      if (L(0.35)) return `A assinatura falsa passou. Você é ${B.g('um artista', 'uma artista')} do crime... de papelaria.`;
      B.bond(c.p, -10); S('hap', -8); nota(-2); return ruim('A coordenadora comparou as assinaturas. A sua tinha um coraçãozinho no pingo do i.'); } }
  ]
});

const banda = (sk, papel) => () => {
  B.skill(sk, B.rand(5, 10)); B.setFlag('k_banda', sk);
  if (L(0.15 + B.skill(sk) / 250 + (B.trait('artista') ? 0.15 : 0))) {
    tal(sk); const v = ganha(B.rand(100, 300)); B.followers(B.rand(100, 600)); B.memory('Primeiro show da banda', '🎸'); S('hap', 8);
    return ok(`Primeiro show no aniversário de um primo e a galera pediu bis! Cachê de ${v}, e você ${papel} virou assunto no bairro.`);
  }
  S('hap', 3); return 'Vocês ensaiaram o ano inteiro na garagem e tocaram uma música só. A vizinhança fez abaixo-assinado.';
};

B.ev({
  id: 'k_banda', min: 13, max: 17, p: 0.07, icon: '🎸', title: 'Banda de garagem',
  text: 'Você e uns amigos decidiram montar uma banda de garagem: "Os Bobos do Acaso". Falta definir quem toca o quê.',
  choices: [
    { t: 'Guitarra (o violão do tio com pedal)', fx: banda('violao', 'na guitarra') },
    { t: 'Bateria (de balde, por enquanto)', fx: banda('bateria', 'na bateria') },
    { t: 'Vocal', fx: banda('canto', 'no vocal') },
    { t: () => `Ser ${B.g('o empresário', 'a empresária')} da banda`, fx: () => { B.setFlag('k_banda', 'empresario');
      if (charme(0.45)) { const v = ganha(B.rand(150, 400)); return ok(`Você fechou três shows em festas de bairro e ficou com ${v} de comissão. O rock é seu negócio.`); }
      return 'Você conseguiu um show num chá de bebê. Pagaram em salgadinho.'; } }
  ]
});

B.ev({
  id: 'k_programacao', min: 13, max: 17, p: 0.07, icon: '💻', title: 'Curso de programação',
  text: 'A biblioteca do bairro abriu um curso grátis de programação. Tem até lanche.',
  choices: [
    { t: 'Fazer o curso de verdade', fx: () => { B.skill('programacao', B.rand(6, 12)); S('int', 3);
      if (L(0.25 + (B.trait('genio') ? 0.2 : 0) + B.skill('programacao') / 300)) { tal('programacao'); const v = ganha(500); B.memory('Vendeu o primeiro app', '📲');
        return ok(`Você criou um app que avisa quando o pão sai na padaria. A padaria comprou por ${v}!`); }
      return 'Você aprendeu a fazer um site que mostra "Olá, mundo" piscando em neon. É um começo.'; } },
    { t: 'Ir só pelo lanche', fx: () => { B.skill('programacao', 1); S('hap', 2); S('hea', -1); return 'Você foi a todas as aulas, comeu todos os lanches e aprendeu a ligar o computador. No certificado, a carga horária está certa.'; } },
    { t: 'Invadir o sistema da escola pra mudar a nota', cond: () => B.skill('programacao') >= 15, fx: () => { S('karma', -6);
      if (L(0.25)) { nota(10); return 'Você entrou no sistema e mudou um 4 pra 6. O professor te deu parabéns pela evolução e pediu para você explicar a matéria à turma.'; }
      nota(-5); paisBond(-5); S('hap', -6); return ruim('O "setor de TI" da escola (o sobrinho da diretora) te rastreou em dez minutos. Três dias de suspensão.'); } }
  ]
});

B.ev({
  id: 'k_viral', min: 13, max: 17, p: 0.06, icon: '🤳', title: 'Viralizou sem querer',
  cond: esc,
  text: 'Um vídeo seu caiu no BoboTok sem você saber: você tropeçando na escada da escola com uma bandeja de merenda.',
  choices: [
    { t: 'Abraçar a fama e gravar mais', fx: () => { B.setFlag('k_viral', true); B.followers(B.rand(1000, 8000)); B.fame(B.rand(1, 3)); S('hap', 5);
      return ok('Você lançou a série "Tombos da Semana". O BoboTok te ama. Sua dignidade, nem tanto.'); } },
    { t: 'Pedir pra apagarem', fx: () => {
      if (L(0.5)) { S('hap', -2); return 'Apagaram. A internet nunca esquece, mas pelo menos a escola esqueceu.'; }
      B.setFlag('k_viral', true); B.followers(B.rand(300, 1500)); S('hap', -5); return ruim('Pedir pra apagar fez o vídeo viralizar ainda mais. Efeito Bobo-Streisand.'); } },
    { t: 'Dizer que é seu primo de outra cidade', fx: () => { pop(2); return 'No dia seguinte perguntaram do primo. Você já teve que inventar nome, cidade e time.'; } }
  ]
});

B.ev({
  id: 'k_tio_churrasco', min: 13, max: 17, p: 0.07, icon: '🍖', title: 'Churrasco de domingo',
  setup: need('p', () => tio() || one(B.npcs(['avo', 'irmao']).filter(p => p.age >= 18))), // quase ninguém nasce com tio cadastrado
  text: (G, c) => `No churrasco de domingo, ${seu(c.p)} ${B.first(c.p)} te entregou o espeto: "agora é contigo, chefe".`,
  choices: [
    { t: 'Assar com maestria', fx: (G, c) => { B.skill('culinaria', B.rand(3, 6));
      if (L(0.4 + B.skill('culinaria') / 200)) { B.bond(c.p, 6); S('hap', 5); return ok(`Picanha no ponto, farofa crocante, pão de alho perfeito. O tio da churrasqueira olhou, mastigou, e foi se sentar com os que só comem.`); }
      S('hap', -2); return 'A picanha virou carvão premium. O vira-lata da rua comeu com gosto.'; } },
    { t: 'Passar o espeto pro primo', fx: () => { S('hap', 3); return 'Você delegou com autoridade e foi pra piscina de plástico. O primo queimou a linguiça, e perguntaram quem tinha deixado.'; } },
    { t: 'Ficar só no pão de alho', fx: () => { S('hea', -1); S('hap', 4); return 'Você comeu nove pães de alho. Na foto da família, tem um espaço de cada lado de você.'; } }
  ]
});

B.ev({
  id: 'k_festa_adolescente', min: 14, max: 17, p: 0.1, icon: '🪩', dx: (G, c) => `A festa na casa ${c.n}`, title: 'Festa sem os pais',
  setup: () => ({ n: B.pick(['do Bruninho', 'da Taynara', 'do Kauê', 'da Bia']), p: par() }),
  text: (G, c) => `Vai ter festa na casa ${c.n}. Os pais viajaram e a lista de convidados é "quem quiser".`,
  choices: [
    { t: () => B.g('Ir escondido pela janela', 'Ir escondida pela janela'), fx: (G, c) => {
      if (!c.p || L(0.55)) { S('hap', 8); pop(5); return ok('Teve karaokê e alguém caiu na piscina de roupa. Você voltou sem ninguém notar, com a meia trocada pela de outra pessoa.'); }
      paisBond(-8); S('hap', -6); B.setFlag('k_castigo', B.G.year);
      return ruim(`Você voltou pela janela e deu de cara com ${seu(c.p)} sentad${B.gp(c.p, 'o', 'a')} na sua cama, no escuro. Castigo até o fim do ano.`); } },
    { t: 'Pedir permissão', cond: (G, c) => !!c.p, fx: () => {
      if (charme(0.4)) { S('hap', 5); return 'Liberaram, com horário até meia-noite. Você chegou à 0h01 e levou bronca, mas foi.'; }
      S('hap', -4); return 'Não liberaram. Você passou a noite vendo os stories da festa.'; } },
    { t: 'Ficar em casa maratonando Bobflix', fx: () => { S('hap', 2); return 'No dia seguinte você soube que a festa acabou às 22h porque os pais voltaram mais cedo. Tem uma foto com todo mundo atrás do sofá.'; } }
  ]
});

B.ev({
  id: 'k_valsa', min: 14, max: 15, p: 0.08, icon: '💃', title: 'Valsa de 15 anos',
  text: () => B.g('Você foi convidado pra ser um dos 15 príncipes na festa de debutante da Larissa. Terno alugado e luva branca.', 'Você foi convidada pra ser uma das 15 damas na festa de debutante da Larissa. Vestido combinando e coreografia obrigatória.'),
  choices: [
    { t: 'Ensaiar todos os dias', fx: () => { B.skill('danca', 5); S('hap', 4);
      if (L(0.7)) return ok('Você acertou todos os passos dentro da fumaça de gelo seco. Ninguém viu os pés, mas a professora ouviu.');
      return 'Você ensaiou tanto que no dia pisou no pé da aniversariante com toda a técnica.'; } },
    { t: 'Ir sem ensaiar', fx: () => {
      if (L(0.3)) { B.skill('danca', 3); return ok('Você copiou o par da frente com meio segundo de atraso. No vídeo, parece de propósito.'); }
      pop(-3); return ruim('Você dançou a valsa como quem foge de abelha. Tem vídeo.'); } },
    { t: 'Fugir pra mesa de doces', fx: () => { S('hea', -1); S('hap', 4); return 'Você comeu 40 brigadeiros e um bem-casado. A Larissa agradeceu a sua presença olhando para a mesa vazia.'; } }
  ]
});

B.ev({
  id: 'k_15anos', min: 15, max: 15, p: 0.12, icon: '👑', title: '15 anos',
  cond: () => pais().length > 0,
  text: () => B.g('Seus 15 anos chegaram! A família quer comemorar: festão, viagem ou o dinheiro no Pix?', 'Seus 15 anos chegaram! A família quer saber: festa de debutante, viagem ou o dinheiro no Pix?'),
  choices: [
    { t: () => B.g('Festão com DJ e mesa de doces', 'Festa com valsa, vestido e DJ'), fx: () => { S('hap', 10); pop(5); B.followers(B.rand(50, 300)); B.memory('Festa de 15 anos', '👑');
      const av = B.npcs('avo').some(p => p.g === 'm') ? 'o avô' : 'um tio'; return ok(B.g(`O DJ tocou de tudo, ${av} dançou funk e a pista lotou. Às duas da manhã, o porteiro subiu para reclamar e ficou.`, `Valsa, troca de sapato, fumaça de gelo seco e ${av} dançando funk com o sapato que você tinha acabado de trocar.`)); } },
    { t: 'Uma viagem', fx: () => { S('hap', 8); S('hea', -1); B.memory('Viagem de 15 anos', '✈️'); return ok('Você trocou a festa por uma viagem a Porto Bobo Seguro. Voltou com 300 fotos e uma insolação.'); } },
    { t: 'O dinheiro no Pix', fx: () => { const v = ganha(B.rand(3000, 8000)); S('hap', 3); return `Você ficou com ${v}. Seu eu do futuro agradece. ${B.cap(B.vovo('sua tia'))}, que já tinha comprado roupa nova pra festa, não.`; } }
  ]
});

B.ev({
  id: 'k_namoro_teen', min: 14, max: 17, p: 0.08, icon: '💞', title: 'Pedido de namoro',
  cond: () => !B.partner(),
  setup: () => ({ g: gCrush() }),
  text: (G, c) => `${c.g === 'f' ? 'Uma colega' : 'Um colega'} do curso de inglês te pediu em namoro com uma caixa de bombom e um bilhete cheio de corações.`,
  choices: [
    { t: 'Aceitar', fx: (G, c) => { const n = novo('namorado', { g: c.g, bond: 70 }); B.setFlag('k_namoro_teen', n.id); S('hap', 8);
      B.memory(`Começou a namorar ${B.first(n)}`, '💞');
      return ok(`Você e ${B.first(n)} estão namorando! Primeiro passo: mudar o status no Bobogram.`); } },
    { t: 'Recusar com carinho', fx: (G, c) => { const n = novo('amigo', { g: c.g, bond: 55 }); S('karma', 1);
      return `Você recusou com delicadeza e ainda dividiu o bombom. Você e ${B.first(n)} ficaram ${B.g('amigos', c.g === 'f' ? 'amigas' : 'amigos')}.`; } },
    { t: 'Pedir um tempo pra pensar', fx: (G, c) => {
      if (L(0.4)) { const n = novo('namorado', { g: c.g, bond: 60 }); B.setFlag('k_namoro_teen', n.id); S('hap', 5); return ok(`Uma semana depois você disse sim. ${B.first(n)} já tinha comido metade dos bombons, de nervoso.`); }
      S('hap', -3); return 'Enquanto você pensava, a pessoa começou a namorar seu primo.'; } }
  ]
});

B.ev({
  id: 'k_gremio', min: 14, max: 17, p: 0.07, icon: '🗳️', title: 'Eleição do grêmio',
  cond: esc,
  setup: () => ({ a: amigo() }),
  text: 'Eleição pro grêmio estudantil! Chapas, cartazes e promessas impossíveis.',
  choices: [
    { t: 'Se candidatar prometendo recreio de 2 horas', fx: () => {
      if (charme(0.3 + ((B.G.edu.pop ?? 50) - 50) / 150)) { pop(8); B.setFlag('k_gremio', true); B.memory('Eleit' + B.o() + ' presidente do grêmio', '🏫'); S('hap', 6);
        return ok('Você venceu por 12 votos! O recreio continua com vinte minutos, mas agora tem bebedouro, e a fila dele dura vinte minutos.'); }
      S('hap', -4); return 'Você perdeu pra chapa que prometeu wi-fi liberado. A senha saiu em março, e o wi-fi não chega na sua sala.'; } },
    { t: (G, c) => c.a ? `Coordenar a campanha de ${B.first(c.a)}` : 'Coordenar a campanha de um colega', fx: (G, c) => {
      if (L(0.5)) { if (c.a) B.bond(c.a, 6); pop(4); return ok(`Seu candidato venceu! Você agora é "${B.g('assessor especial', 'assessora especial')}", seja lá o que isso signifique.`); }
      if (c.a) B.bond(c.a, 2); return 'Perderam, mas o jingle de campanha que você fez ficou na cabeça da escola inteira.'; } },
    { t: 'Votar nulo e reclamar no intervalo', fx: () => { S('hap', 1); return 'Você reclamou de tudo no intervalo. No dia seguinte, a chapa eleita te chamou para a comissão de reclamações.'; } }
  ]
});

B.ev({
  id: 'k_carnaval_bloco', min: 14, max: 17, p: 0.08, icon: '🎊', title: 'Bloquinho',
  text: 'Carnaval! Os amigos vão pro bloquinho de rua "Unidos do Boleto Atrasado".',
  choices: [
    { t: () => `Ir fantasiad${B.o()} de boleto vencido`, fx: () => { S('hap', 7); pop(3);
      if (L(0.3)) { B.followers(B.rand(200, 1500)); return ok('Sua fantasia de boleto vencido virou meme no Bobogram. Até o banco curtiu.'); }
      return 'Você pulou o bloco inteiro, perdeu um chinelo e ganhou purpurina pros próximos seis meses.'; } },
    { t: 'Vender água e picolé no bloco', fx: () => { const v = ganha(B.rand(150, 400)); S('hap', 2); return ok(`Você faturou ${v} vendendo água gelada. O último picolé você vendeu para o caminhão de som.`); } },
    { t: 'Ver os desfiles na TV', fx: () => { S('hap', 2); return 'Você deu nota pra todas as escolas de samba do sofá. Seu 10 pra comissão de frente foi unânime.'; } }
  ]
});

B.ev({
  id: 'k_primeiro_emprego', min: 15, max: 17, p: 0.1, icon: '💼', title: 'Primeiro trampo',
  cond: () => !B.hasJob() && !B.flag('k_primeiro_emprego'),
  text: 'Hora de ganhar o próprio dinheiro! Tem umas vagas de bico pra adolescente no bairro.',
  choices: [
    { t: 'Jovem aprendiz no Bobo Atacadão', fx: () => { const v = ganha(B.rand(2500, 4500)); S('int', 1); B.setFlag('k_primeiro_emprego', 'aprendiz'); B.memory('Primeiro emprego: jovem aprendiz', '💼');
      return ok(`Seis meses empacotando compras e decorando código de hortifrúti. Você ganhou ${v} e o respeito do Seu Ademir do açougue.`); } },
    { t: 'Entregar panfleto no sinal', fx: () => { const v = ganha(B.rand(400, 1000)); S('hea', -2); B.setFlag('k_primeiro_emprego', 'panfleto');
      return `Você distribuiu 10 mil panfletos de "Compro ouro". Ganhou ${v} e uma marquinha de boné.`; } },
    { t: 'Ajudante na lanchonete do bairro', fx: () => { B.skill('culinaria', 4); B.setFlag('k_primeiro_emprego', 'lanchonete');
      if (L(0.3 + B.skill('culinaria') / 200)) { const v = ganha(B.rand(2000, 3500)); return ok(`Seu X-tudo ficou famoso no bairro e o dono te deu aumento. Total: ${v}.`); }
      const v = ganha(B.rand(1200, 2000)); return `Você fritou batata o verão inteiro. Ganhou ${v} e um cheiro de óleo que não sai.`; } },
    { t: 'Passear com os cachorros da vizinhança', fx: () => { const v = ganha(B.rand(600, 1500)); S('karma', 1); S('hea', 2); B.setFlag('k_primeiro_emprego', 'dogwalker');
      return `Você passeou com seis cachorros ao mesmo tempo e foi arrastad${B.o()} três vezes. Lucro: ${v}.`; } }
  ]
});

B.ev({
  id: 'k_cursinho', min: 15, max: 17, p: 0.1, icon: '📖', title: 'Preparação pro ENEM',
  cond: () => br() && !!B.G.edu && B.G.edu.stage === 'medio',
  text: 'O ENEM está chegando. Todo mundo fala em cursinho, redação nota mil e "foco".',
  choices: [
    { t: 'Cursinho popular à noite', fx: () => { B.setFlag('k_enem_estudo', 2); S('int', 4); S('hap', -3); S('hea', -1);
      return ok(`Aulas à noite, apostila pesada e um professor de química que canta a tabela periódica. Você está mais preparad${B.o()}.`); } },
    { t: () => `Estudar sozinh${B.o()} com videoaula`, fx: () => {
      if (esperto(0)) { B.setFlag('k_enem_estudo', 2); S('int', 3); return ok('Você montou um cronograma colorido e seguiu metade, o que já é muito.'); }
      B.setFlag('k_enem_estudo', Math.max(1, B.flag('k_enem_estudo') || 0)); S('int', 1); return 'Você assistiu duas horas de videoaula e seis de vídeo de gato. O gato do segundo vídeo se chamava Pitágoras, e isso já ajudou.'; } },
    { t: 'Deixar pra última semana', fx: () => { if (!B.flag('k_enem_estudo')) B.setFlag('k_enem_estudo', 0); S('hap', 3); return 'Você decidiu que "funciona melhor sob pressão". Spoiler: a pressão vai chegar.'; } }
  ]
});

B.ev({
  id: 'k_carteira', min: 16, max: 17, p: 0.12, cond: G => G.country === 'BR', icon: '🪪', title: 'Carteira de trabalho',
  fx: () => { B.setFlag('k_carteira', true); B.memory('Tirou a carteira de trabalho', '🪪');
    return `Você tirou a carteira de trabalho. A foto 3x4 parece ficha policial, mas agora você é ${B.g('um trabalhador', 'uma trabalhadora')} em potencial.`; }
});

const fimEnem = (n, t) => {
  B.setFlag('k_enem_nota', n); B.setFlag('k_enem_ano', B.G.year);
  if (n >= 750) { B.memory(`Tirou ${n} no ENEM`, '🎓'); S('hap', 10); return ok(`${t} Resultado: média ${n}. A família imprimiu e colou na geladeira!`); }
  if (n >= 550) { S('hap', 3); return `${t} Resultado: média ${n}. Dá pra sonhar com bastante coisa.`; }
  S('hap', -5); return ruim(`${t} Resultado: média ${n}. Sua redação sobre mobilidade urbana virou um desabafo sobre o ônibus que você perdeu.`);
};
const enemNota = (bonus = 0) => Math.round(B.clamp(320 + (B.me().int || 50) * 4.2 + (B.flag('k_enem_estudo') || 0) * 45 + (B.trait('genio') ? 50 : 0) - (B.trait('preguicoso') ? 25 : 0) + B.rand(-60, 60) + bonus, 250, 990));

B.ev({
  id: 'k_enem', min: 16, max: 17, p: 0.15, icon: '✏️', title: 'Dia de ENEM',
  cond: () => br() && B.G.edu && B.G.edu.stage === 'medio' && !B.flag('k_enem_nota'),
  text: 'Dia de ENEM! Caneta preta de tubo transparente, documento com foto, chocolate e fé.',
  choices: [
    { t: 'Chegar duas horas antes', fx: () => fimEnem(enemNota(10), 'Você chegou tão cedo que ajudou o fiscal a abrir o portão.') },
    { t: 'Chegar correndo no último minuto', fx: () => {
      if (L(0.6)) return fimEnem(enemNota(-25), 'Você passou pelo portão no último segundo, aplaudid' + B.o() + ' pela multidão que vai lá só pra ver os atrasados.');
      B.setFlag('k_enem_atrasado', true); B.followers(B.rand(200, 2000)); S('hap', -10);
      return ruim('O portão fechou na sua cara. Você virou meme no jornal da noite. Ano que vem tem mais.'); } },
    { t: 'Chutar tudo e sair cedo', fx: () => fimEnem(enemNota(-150), 'Você preencheu o gabarito em formato de coração e saiu na primeira hora permitida.') }
  ]
});

B.ev({
  id: 'k_pombo', min: 12, max: 17, p: 0.04, icon: '🐦', title: 'Sorte grande?',
  cond: esc,
  fx: () => {
    if (L(0.3)) { const v = ganha(B.rand(10, 50)); return ok(`Um pombo fez cocô na sua cabeça no dia da foto da turma. Uma hora depois você achou ${v} no chão. ${B.cap(B.vovo())} tinha razão: é sorte.`); }
    S('look', -1); return 'Um pombo fez cocô na sua cabeça bem no dia da foto da turma. ' + B.cap(B.vovo()) + ' garantiu que é sorte. Até agora, nada.';
  }
});

})();
