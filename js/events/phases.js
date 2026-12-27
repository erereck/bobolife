/* BoboLife — Fases da vida (prefixo ph_): um sabor por década dos 26 aos 60, velhice 80+ que não pressupõe netos,
   primeira infância, empurrões raros para quem só aperta +1 ano (indicação de emprego e um amor novo),
   ecos de escolhas antigas e saudade de quem se foi. Quase tudo é automático (só diário); os poucos popups
   têm peso baixo e entram no lugar de outro popup do ano (prioridade de capítulo), sem somar ao teto. */
'use strict';
(function () {
const B = window.B;

// ======================================================================
// ESTADO — G.ph (criado sob demanda; saves antigos não têm)
//   b  = { y|f|e|l: idade da última linha }  no máximo 1 linha por ano em cada categoria:
//        y = fase da vida, f = frase curta, e = eco de escolha antiga, l = luto
//   fs = { flag: ano em que a flag apareceu }  (para flags que não guardam o ano)
//   fx = { flag: { h: onde morava, c: cidade, p: id do par } }  (contexto da época, para checar coerência)
//   nj / np   = idade desde quando está sem emprego (adulto, fora da escola) / sem par
//   vj / va   = idade da última indicação de emprego / do último amor oferecido; vjn / van = quantas na vida
//   lu = { idDoFalecido: linhas de luto já escritas (1 ou 2) }
// ======================================================================
const st = (G = B.G) => {
  let s = G.ph;
  if (!s || typeof s !== 'object') s = G.ph = {};
  if (!s.b || typeof s.b !== 'object') s.b = {};
  if (!s.fs || typeof s.fs !== 'object') s.fs = {};
  if (!s.fx || typeof s.fx !== 'object') s.fx = {};
  if (!s.lu || typeof s.lu !== 'object') s.lu = {};
  return s;
};
const free = k => st().b[k] !== B.age();
const spend = k => { st().b[k] = B.age(); };

// ======================================================================
// UTILIDADES
// ======================================================================
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const S = (k, d) => B.stat(k, d);
const ok = t => ({ t, c: 'good' });
const one = a => (a && a.length ? B.pick(a) : null);
const o = () => B.o();
const g = (m, f) => B.g(m, f);
const gp = (p, m, f) => B.gp(p, m, f);
const F = p => B.first(p);
const ele = p => gp(p, 'ele', 'ela');
const Ele = p => gp(p, 'Ele', 'Ela');
const dele = p => gp(p, 'dele', 'dela');
const op = p => gp(p, 'o', 'a');
const seu = p => gp(p, 'seu', 'sua');
const Seu = p => gp(p, 'Seu', 'Sua');
const rel = p => B.relName(p).toLowerCase();
const pl = (p, m, f) => (B.G.me.g === 'f' && p && p.g === 'f') ? f : m; // "você e X": feminino só se as duas forem mulheres
const low = t => (t && t.length > 1 && t[1] === t[1].toLowerCase() && !/^DJ/.test(t)) ? t[0].toLowerCase() + t.slice(1) : t;
const num = (lo, hi) => B.rand(lo, hi);

const livre = G => !!G && !!G.me && !G.dead && !G.prison && !B.away();
const plebeu = G => !G.royal;
const fora = G => { const b = G.flags && G.flags.tr_born; return !!(b && G.country && G.country !== b); };
const br = G => G.country === 'BR';
const comum = G => (B.comum ? B.comum(G) : true);

// pessoas
const mae = () => B.npcs('mae').find(p => !p.away) || null;
const pai = () => B.npcs('pai').find(p => !p.away) || null;
const umPai = (min = 0) => one(B.parents().filter(p => !p.away && p.age >= min));
const avo = () => one(B.npcs('avo'));
const amigo = (min = 18) => one(B.friends().filter(p => p.age >= min));
const irmao = (lo = 0, hi = 200) => one(B.npcs('irmao').filter(p => p.age >= lo && p.age <= hi));
const filho = (lo = 0, hi = 200) => one(B.kids().filter(p => p.age >= lo && p.age <= hi));
const sobrinho = (lo = 0, hi = 200) => one(B.npcs('sobrinho').filter(p => p.age >= lo && p.age <= hi));
const pet = sp => one(B.npcs('pet').filter(p => !sp || [].concat(sp).includes(p.species)));
const par = () => { const p = B.partner(); return p && p.age >= 18 ? p : null; };
const moraComPais = G => !G.home && !G.rent && B.parents().some(p => !p.away);
const HM = () => (B.sys && B.sys.home) || null;
const predio = G => { const h = HM(); try { return !!(h && h.predio && h.predio(G)); } catch (e) { return false; } };
const resKey = G => (G.home ? 'c' + G.home : G.rent ? 'r' + (G.rent.name || '') : moraComPais(G) ? 'p' : 'x');
const quemRel = p => (p.rel === 'mae' ? 'sua mãe' : p.rel === 'pai' ? 'seu pai' : `${seu(p)} ${rel(p)} ${F(p)}`);
const art = sp => (['Tartaruga', 'Cobra', 'Galinha', 'Capivara'].includes(sp) ? 'uma ' : 'um ') + String(sp || 'bicho').toLowerCase();

// ======================================================================
// MOTOR: evento automático de uma vez, com textos alternativos e orçamento por categoria
//   auto({ id, min, max, p, k, cond, ctx(G) → objeto|null, t: [ (c) => texto|null ], fx?(G, c), cls? })
//   frases(prefixo, base, linhas): cada linha vira um automático de uma vez (nunca repete na vida)
// ======================================================================
const ALL = [];
const pickT = (arr, c) => {
  const L = [];
  for (const f of arr) {
    let t = null;
    try { t = typeof f === 'function' ? f(c) : f; } catch (e) { console.error('ph texto', e); t = null; }
    if (t && typeof t === 'string') L.push(t);
  }
  return L.length ? B.pick(L) : null;
};
const auto = d => {
  const k = d.k || 'y';
  ALL.push(d.id);
  return B.ev({
    id: d.id, min: d.min, max: d.max, p: d.p == null ? 0.1 : d.p, once: true, icon: d.icon || '✨', title: d.title,
    cond: G => livre(G) && free(k) && (!d.cond || !!d.cond(G)),
    setup: G => {
      if (!livre(G) || !free(k)) return null; // outra linha da mesma categoria já saiu neste ano
      const c = d.ctx ? d.ctx(G) : {};
      if (!c) return null;
      c.a = G.me.age;
      const t = pickT(d.t, c);
      if (!t) return null;
      c.txt = t;
      return c;
    },
    fx: (G, c) => { spend(k); if (d.fx) d.fx(G, c); return d.cls ? { t: c.txt, c: d.cls } : c.txt; }
  });
};
// linha: função, ou [idadeMín, idadeMáx, função]
const frases = (pre, base, linhas) => linhas.forEach((l, i) => {
  const arr = Array.isArray(l) ? l : null;
  auto(Object.assign({}, base, { id: pre + (i + 1), k: 'f', min: arr ? arr[0] : base.min, max: arr ? arr[1] : base.max, t: [arr ? arr[2] : l] }));
});

// ======================================================================
// ECOS — lembranças de escolhas antigas (flags gravadas em outros pacotes e nunca mais lidas)
//   eco({ id, f: flag, de: anos mínimos depois, ate: anos máximos depois, cond, ctx(G, base), t: [...] })
//   base = { n: anos desde a escolha, a0: idade na época, v: valor da flag, snap: contexto da época }
// ======================================================================
const ECO = [], ECO_DEF = [];
const SNAP = new Set(['a_jabuticabeira', 'a_tatuagem', 'a_pedido_publico', 'a_pato_amigo', 'a_pato_inimigo']);
const yrOf = (G, k) => { const v = G.flags[k]; if (typeof v === 'number' && v > 1000 && v <= G.year) return v; const y = st(G).fs[k]; return typeof y === 'number' ? y : null; };
const desde = (G, k) => { const y = yrOf(G, k); return y == null ? -1 : G.year - y; };
const temFlag = (G, k) => { const v = G.flags[k]; return v != null && v !== false && v !== 0 && v !== ''; };
const eco = d => {
  if (!ECO.includes(d.f)) ECO.push(d.f);
  ECO_DEF.push({ id: d.id, f: d.f, de: d.de || 0, ate: d.ate, min: d.min || 6 });
  return auto(Object.assign({ min: 6, max: 130, p: 0.25, icon: '🔁' }, d, {
    k: 'e',
    cond: G => { if (!temFlag(G, d.f)) return false; const n = desde(G, d.f); return n >= (d.de || 0) && n <= (d.ate == null ? 200 : d.ate) && (!d.cond || !!d.cond(G)); },
    ctx: G => {
      const n = desde(G, d.f);
      const base = { n, a0: G.me.age - n, v: G.flags[d.f], snap: st(G).fx[d.f] || null };
      if (!d.ctx) return base;
      const x = d.ctx(G, base);
      return x ? Object.assign(base, x) : null;
    }
  }));
};

// marcações do ano (antes dos eventos): desemprego, solteirice e quando cada flag de eco apareceu
B.on('year', G => {
  if (!G || !G.me || G.dead || !G.flags || !G.npcs) return;
  const s = st(G), a = G.me.age;
  if (G.job || a < 18 || B.inSchool()) s.nj = null; else if (s.nj == null) s.nj = a;
  if (B.partner() || a < 17) s.np = null; else if (s.np == null) s.np = a;
  // vida sem o fio da vaga e sem abrir menu nenhum há 4 anos (G.ln.a): o emprego ainda pode chegar, por telefone e no diário, sem popup
  if (a <= 55 && a - (s.nj ?? a) >= 3 && B.frescor && B.frescor.fio && !B.frescor.fio('vaga') && G.ln && G.ln.a != null && G.year - G.ln.a >= 4 && desemp(G) && B.chance(0.08)) { const d = one(vagas(G)), r = d && CR().hire(d, B.freshPick('ph_tel', ['por indicação de um conhecido de um conhecido', 'porque alguém passou o seu telefone adiante', 'depois de uma conversa de fila que foi longe demais'])); if (r && r.t) B.log(r.t, 'good'); }
  for (const k of ECO) {
    if (!temFlag(G, k) || s.fs[k] != null) continue;
    s.fs[k] = G.year - 1; // o popup que gravou a flag foi respondido depois dos ganchos do ano passado
    if (SNAP.has(k)) { const p = B.partner(); s.fx[k] = { h: resKey(G), c: G.city, p: p ? p.id : null }; }
  }
}, 88);

// ======================================================================
// PRIMEIRA INFÂNCIA (0–5): só coisas de bebê e de criança pequena
// ======================================================================
auto({ id: 'ph_b_aspirador', min: 1, max: 3, p: 0.15, icon: '🌀', t: [
  () => 'O aspirador de pó ligou e você subiu no sofá como quem foge de um dragão. Agora a casa só é aspirada enquanto você dorme.',
  () => 'Você declarou guerra ao liquidificador: toda vez que ele liga, você chora; toda vez que desliga, você bate palma.',
  () => 'Você descobriu que o secador de cabelo é um monstro que ruge. Agora inspeciona o banheiro antes de entrar.'
] });
auto({ id: 'ph_b_esconde', min: 2, max: 4, p: 0.15, icon: '🙈', t: [
  () => 'Você brincou de esconde-esconde cobrindo só os próprios olhos. Na sua cabeça, desapareceu por completo.',
  () => 'Você se escondeu dentro do cesto de roupa suja e cochilou lá. Levaram meia hora pra te achar e outra meia pra parar de rir.',
  () => 'Toda vez que alguém dizia "cadê?", você aparecia gritando "achou!" antes de a pessoa terminar de procurar.'
] });
auto({ id: 'ph_b_sapato', min: 2, max: 5, p: 0.15, icon: '👟', t: [
  () => `Você fez questão de calçar o sapato sozinh${o()}. Pé direito no esquerdo, esquerdo no direito e uma confiança inabalável.`,
  () => 'Você escolheu a própria roupa: bota de chuva, fantasia de abelha e óculos escuros. Para ir à padaria.',
  () => 'Você decidiu que só usa a camiseta do dinossauro. Ela é lavada à noite e devolvida de manhã, como num ritual.'
] });
auto({ id: 'ph_b_junina', min: 3, max: 5, p: 0.15, icon: '🎪', cond: G => br(G) && G.edu.stage === 'creche', t: [
  () => 'Na festa junina da escolinha, sua roupa caipira foi costurada com retalho de cortina. Você ficou combinando com a sala da diretora.',
  () => `Você dançou quadrilha na escolinha indo sempre pro lado contrário da turma. Foi aplaudid${o()} de pé.`,
  () => `${g('O seu bigode', 'As suas sardinhas')} de festa junina ${g('foi desenhado', 'foram desenhadas')} com lápis de olho. Você não deixou ninguém tirar por três dias.`
] });
auto({ id: 'ph_b_niver', min: 2, max: 4, p: 0.15, icon: '🎂', t: [
  () => 'Você dormiu antes do parabéns no seu próprio aniversário. As fotos mostram o bolo, os convidados e você babando na almofada.',
  () => 'No seu aniversário, você chorou na hora do parabéns, riu na hora do bolo e dormiu na hora dos presentes.',
  () => 'Você ganhou um brinquedo caro de aniversário e brincou a tarde inteira com a caixa dele.'
] });
auto({ id: 'ph_b_banho', min: 1, max: 4, p: 0.12, icon: '🛁', ctx: () => ({ d: pet('Cachorro') }), t: [
  () => 'A hora do banho virou uma novela: você entra chorando porque não quer entrar e sai chorando porque não quer sair.',
  () => 'Você descobriu que xampu faz espuma e transformou o banheiro numa festa. A festa acabou quando a espuma chegou no corredor.',
  c => c.a >= 2 && c.d && `Você "ajudou" a dar banho em ${F(c.d)} e terminou mais molhad${o()} que ${ele(c.d)}.`
] });
auto({ id: 'ph_b_irmao', min: 2, max: 5, p: 0.15, icon: '🧒', ctx: () => { const s = irmao(7, 17); return s ? { s } : null; }, t: [
  c => `${gp(c.s, 'Seu irmão', 'Sua irmã')} ${F(c.s)} te ensinou uma palavra feia. Você repetiu no almoço de domingo, e ${F(c.s)} fez a cara de surpresa mais falsa da história.`,
  c => `${F(c.s)} te ensinou a fazer careta com a língua de fora. Agora você faz em todas as fotos da família.`,
  c => `${F(c.s)} brincou de ${gp(c.s, 'professor', 'professora')} com você e passou dever de casa. Você rabiscou o caderno ${dele(c.s)} inteiro e chamou de "lição".`
] });
auto({ id: 'ph_b_desenho', min: 3, max: 5, p: 0.12, icon: '🖍️', ctx: () => ({ p: umPai() }), t: [
  c => c.p && `Você desenhou a família: todo mundo virou batata com perninhas, e ${c.p.rel === 'mae' ? 'a sua mãe' : 'o seu pai'} ganhou três braços. A obra está na geladeira.`,
  () => 'Você desenhou um sol de óculos escuros em todos os desenhos do ano. Virou sua marca registrada.',
  () => 'Você pintou a parede do corredor com giz de cera e chamou de "o mar". Ninguém teve coragem de apagar o mar.'
] });
auto({ id: 'ph_b_dentista', min: 3, max: 5, p: 0.1, icon: '🦷', t: [
  () => `Na primeira ida ao dentista, você mordeu o dedo dele com muita convicção. Saiu com um adesivo de "paciente ${g('corajoso', 'corajosa')}" mesmo assim.`,
  () => 'O dentista pediu pra você abrir a boca e você cantou uma música inteira. Ele não conseguiu trabalhar, mas aplaudiu.',
  () => 'Você levou o seu ursinho ao dentista "pra ele também ficar com os dentes brilhando". O ursinho foi mais colaborativo que você.'
] });
auto({ id: 'ph_b_bike', min: 4, max: 5, p: 0.12, icon: '🚲', ctx: () => ({ v: avo() }), t: [
  () => 'Você ganhou uma bicicleta de rodinhas e passou uma semana pedalando de ré. Ninguém sabe como.',
  c => c.v && `Você caiu da bicicleta, olhou em volta pra ver se alguém tinha visto e só chorou quando ${gp(c.v, 'o seu avô', 'a sua avó')} ${F(c.v)} apareceu.`,
  () => 'Você apostou corrida de bicicleta com o cachorro do vizinho. O cachorro ganhou todas e nem estava treinando.'
] });
auto({ id: 'ph_b_pet', min: 1, max: 4, p: 0.15, icon: '🐾', ctx: () => { const p = pet(); return p ? { p } : null; }, t: [
  c => c.p.species === 'Gato' && `${F(c.p)} decidiu que o seu berço é a cama ${dele(c.p)}. A família discutiu, argumentou e perdeu.`,
  c => c.p.species === 'Cachorro' && `${F(c.p)} descobriu que tudo que cai da sua cadeirinha é ${dele(c.p)}. Vocês viraram a dupla mais eficiente da hora da papinha.`,
  c => c.p.species !== 'Cachorro' && `Você chamou ${F(c.p)} de "au-au" o ano inteiro, mesmo ${ele(c.p)} sendo ${art(c.p.species)}. ${Ele(c.p)} não pareceu se importar.`,
  c => `Você e ${F(c.p)} tiraram uma soneca juntos no tapete da sala. A foto virou papel de parede do celular de meia família.`
] });
auto({ id: 'ph_b_avo', min: 1, max: 4, p: 0.12, icon: '👵', ctx: () => { const v = avo(); return v ? { v } : null; }, t: [
  c => `${gp(c.v, 'Seu avô', 'Sua avó')} ${F(c.v)} te ensinou a bater palminha. Agora você bate palma pra tudo: pro jornal, pro micro-ondas e pro passarinho.`,
  c => `${gp(c.v, 'Seu avô', 'Sua avó')} ${F(c.v)} fez um cavalinho com um cabo de vassoura. Você deu o nome de "Pão" e não larga dele nem pra dormir.`,
  c => `${gp(c.v, 'Seu avô', 'Sua avó')} ${F(c.v)} inventou uma música pra você dormir. Ninguém mais sabe a letra, e ela só funciona na voz ${dele(c.v)}.`
] });
auto({ id: 'ph_b_mercado', min: 2, max: 5, p: 0.12, icon: '🛒', cond: plebeu, t: [
  () => 'No mercado, você deitou no chão do corredor dos doces e fez um protesto pacífico. Saiu com uma banana e muita dignidade.',
  () => 'Você aprendeu a palavra "compra" e passou a apontar pra tudo no mercado dizendo "compra". Ninguém comprou.',
  () => 'Você ajudou nas compras colocando no carrinho um abacaxi inteiro e um pacote de ração. Ninguém na casa tem bicho.'
] });
auto({ id: 'ph_b_desenho_tv', min: 2, max: 5, p: 0.1, icon: '📺', t: [
  () => 'Você assistiu ao mesmo episódio de desenho animado umas 120 vezes. A família já sabe as falas e tem opinião formada sobre cada personagem.',
  () => 'Você decorou a música de abertura do seu desenho favorito e canta a qualquer hora, em qualquer volume, inclusive na fila do banco.',
  () => 'Você chorou de verdade quando o desenho acabou e o personagem disse "tchau". Exigiu que ele voltasse. Ele voltou no dia seguinte.'
] });
auto({ id: 'ph_b_escolinha', min: 3, max: 5, p: 0.12, icon: '🎒', cond: G => G.edu.stage === 'creche', t: [
  () => `Você fez ${B.pick(['seu primeiro melhor amigo', 'sua primeira melhor amiga'])} na escolinha. O critério foi gostarem do mesmo suco.`,
  () => 'Na escolinha, você trocou de lancheira com um colega e passou o dia achando que tinha ganhado na loteria.',
  () => 'Você voltou da escolinha com o tênis de outra criança. A outra criança voltou com o seu. Ninguém percebeu por uma semana.'
] });
auto({ id: 'ph_b_cama', min: 2, max: 5, p: 0.1, icon: '🛏️', ctx: G => { const ps = B.parents().filter(p => !p.away); return ps.length ? { ps } : null; }, t: [
  c => `Você descobriu o caminho até a cama ${c.ps.length > 1 ? 'dos seus pais' : c.ps[0].rel === 'mae' ? 'da sua mãe' : 'do seu pai'} no meio da noite e passou a fazer a viagem todo dia às 3h, com travesseiro e tudo.`,
  () => 'Você só dorme depois de três copos de água, duas histórias e uma inspeção completa embaixo da cama.'
] });

// frases curtas da primeira infância (uma por ano, nunca repetem)
frases('ph_fb', { min: 1, max: 5, p: 0.05, icon: '🍼' }, [
  [1, 3, () => 'Você chamou todos os animais de quatro patas de "au-au", incluindo uma vaca.'],
  [1, 3, () => 'Você ofereceu o seu biscoito babado para uma visita, como prova de amor. A visita aceitou, por educação.'],
  [1, 3, () => 'Você aprendeu a subir no sofá, mas não a descer. Toda vez vira uma operação de resgate.'],
  [1, 3, () => 'Você chorou porque a banana quebrou ao meio. Ninguém conseguiu consertar a banana.'],
  [1, 2, () => 'Você descobriu os próprios pés e passou uma tarde inteira tentando colocá-los na boca. Conseguiu.'],
  [1, 2, () => 'Você puxou o cabelo de todo mundo que te pegou no colo. Ninguém saiu ileso.'],
  [2, 4, () => 'Você aprendeu a dizer "meu" e passou a usar para todos os objetos da casa, inclusive a geladeira.'],
  [2, 4, () => 'Você aprendeu a assoprar a sopa e agora assopra tudo, inclusive o suco gelado.'],
  [2, 5, () => 'Você inventou uma música sobre arroz com feijão e cantou no almoço a semana inteira.'],
  [2, 5, () => 'Você descobriu que a palavra "cocô" faz qualquer adulto rir e passou a usá-la estrategicamente.'],
  [2, 5, () => 'Na hora de ir embora da pracinha, você virou um saco de batatas: mole, pesado e impossível de carregar.'],
  [1, 4, () => 'Você dormiu no carro em todos os passeios do ano e acordou sempre na hora exata de chegar em casa.'],
  [3, 5, () => 'Você deu nome para a sua sombra e conversa com ela no quintal.'],
  [3, 5, () => 'Você aprendeu a contar até dez, mas pula o sete. O sete não te fez nada; você só não gosta dele.'],
  [3, 5, () => `Você pediu "só mais um desenho" tantas vezes que virou ${g('negociador profissional', 'negociadora profissional')}.`],
  [3, 5, () => 'Você fez um castelo de almofadas na sala e não deixou ninguém sentar no sofá o fim de semana inteiro.'],
  [3, 5, () => 'Você jurou que tem um amigo que mora dentro do ralo do banheiro. Ele se chama Glu-Glu.']
]);

// ======================================================================
// 26–32: amigos casando, o bebê dos outros, rachar a conta
// ======================================================================
auto({ id: 'ph_26_rachar', min: 26, max: 32, p: 0.14, icon: '🧾', cond: comum, ctx: () => { const f = amigo(); return f ? { f } : null; }, t: [
  c => `Aniversário de ${F(c.f)} num bar: dez pessoas e uma comanda só. Na hora de rachar, três "só beberam água" e um sumiu no banheiro. Você pagou por uma porção de batata que nem viu passar.`,
  c => `Vocês racharam a pizza. ${F(c.f)} mandou a parte ${dele(c.f)} três dias depois, com a mensagem "juros não, né?".`,
  () => 'Você virou a pessoa que abre a calculadora no fim do jantar. Ninguém pediu, todo mundo agradece, ninguém confere.',
  c => `${F(c.f)} propôs que "cada um paga o que comeu". Você tinha comido uma salada e, mesmo assim, pagou três chopes que ninguém assumiu.`
] });
auto({ id: 'ph_26_grupo', min: 26, max: 32, p: 0.14, icon: '💬', t: [
  () => 'O grupo dos amigos no ZapZap mudou de assunto sem avisar: de "bora sair sábado?" para "alguém indica um pediatra?".',
  () => 'A turma marcou um rolê "pra virar a noite". Às 23h40 alguém mandou "gente, tô morto" e todo mundo concordou, aliviado.',
  () => 'Seus amigos fizeram uma planilha pra organizar a viagem da turma. Ela tem seis abas, quatro cores e nenhuma data marcada.'
] });
auto({ id: 'ph_26_cha', min: 26, max: 32, p: 0.14, icon: '🍼', ctx: () => { const f = amigo(); return f ? { f } : null; }, t: [
  c => `No chá de fralda de ${F(c.f)}, você levou um pacote tamanho P. O bebê vai usar por umas duas semanas, se tanto.`,
  c => `${F(c.f)} teve bebê e você segurou o recém-nascido como quem segura uma bomba-relógio. O bebê dormiu. Você passou três minutos sem respirar.`,
  c => `Na brincadeira do chá de bebê de ${F(c.f)}, você tinha que adivinhar o tamanho da barriga com barbante. Errou por meio metro e saiu com o apelido de "Fita Métrica".`
] });
auto({ id: 'ph_26_casamento', min: 26, max: 32, p: 0.14, icon: '💐', ctx: () => { const f = amigo(); return f ? { f, pt: par() } : null; }, t: [
  c => !c.pt && `No casamento de ${F(c.f)}, o buquê veio na sua direção e você levantou o braço só pra se proteger. Pegou. A família inteira do casal agora acha que você é ${g('o próximo', 'a próxima')}.`,
  () => 'Você deu de presente de casamento o item mais barato da lista: um descascador de batata "premium". O casal mandou um cartão de agradecimento com mais palavras do que o descascador merecia.',
  c => `No casamento de ${F(c.f)}, você dançou a música da cordinha com a avó do casal e virou a estrela do vídeo da festa.`,
  c => c.pt && `No casamento de ${F(c.f)}, ${F(c.pt)} te olhou na hora dos votos de um jeito que você fingiu não entender. Entendeu.`
] });
auto({ id: 'ph_26_mudanca', min: 26, max: 32, p: 0.14, icon: '📦', ctx: () => { const f = amigo(); return f ? { f } : null; }, t: [
  c => `Você ajudou ${F(c.f)} na mudança. O sofá não passou na porta, não passou na janela e acabou ficando com o porteiro.`,
  c => `${F(c.f)} pediu ajuda na mudança "rapidinho, umas duas horinhas". Às 22h vocês ainda montavam um guarda-roupa com três parafusos sobrando.`,
  c => `Você carregou quarenta caixas da mudança de ${F(c.f)}, todas escritas "diversos". Uma delas tinha só um ventilador sem hélice.`
] });
auto({ id: 'ph_26_domingo', min: 26, max: 32, p: 0.17, icon: '🍲', cond: G => !moraComPais(G), ctx: () => { const p = umPai(); return p ? { p } : null; }, t: [
  c => `Almoço de domingo na casa ${c.p.rel === 'mae' ? 'da sua mãe' : 'do seu pai'}: você saiu com quatro potes de sorvete cheios de comida. Nenhum tinha sorvete.`,
  c => `${c.p.rel === 'mae' ? 'Sua mãe' : 'Seu pai'} perguntou se você está comendo direito e te deu uma sacola "pra semana". Tinha até papel higiênico.`,
  c => `Você levou roupa pra lavar na casa ${c.p.rel === 'mae' ? 'da sua mãe' : 'do seu pai'} e voltou com tudo lavado, passado e um sermão sobre amaciante.`
] });
auto({ id: 'ph_26_boleto', min: 26, max: 32, p: 0.14, icon: '📊', cond: comum, t: [
  () => 'Você criou uma planilha de gastos com fórmula, gráfico e cores. Abandonou em março, quando ela começou a te julgar.',
  () => 'Você abriu uma conta só pra "reserva de emergência". A primeira emergência foi um rodízio de pizza.',
  () => `Você pagou um boleto no dia do vencimento e se sentiu ${g('o adulto mais competente', 'a adulta mais competente')} do planeta. Durou até lembrar dos outros três.`
] });
auto({ id: 'ph_26_balada', min: 26, max: 32, p: 0.14, icon: '🪩', t: [
  () => 'Você foi convidad' + o() + ' pra uma festa que começava às 23h. Às 22h30 já estava de pijama, mandando "chego daqui a pouco" com a consciência tranquila.',
  () => 'Você passou a escolher restaurante pelo barulho: quanto mais silencioso, melhor. Ninguém sabe ao certo quando isso começou.',
  () => 'Você pediu um copo d\'água no meio da festa e o barman te olhou com um respeito novo.'
] });

// ======================================================================
// 33–40: as costas, a reunião de pais, "o que eu fiz da vida"
// ======================================================================
auto({ id: 'ph_33_costas', min: 33, max: 40, p: 0.14, icon: '🦴', t: [
  () => 'Você espirrou com força e distendeu um músculo das costas. Passou três dias andando como quem carrega uma bandeja invisível.',
  () => 'Você sentou no chão pra brincar e precisou de um plano em três etapas pra levantar. Na terceira, apoiou no sofá e soltou um "ai" que ecoou.',
  () => 'Você carregou um galão de água e as costas mandaram a conta no dia seguinte, com juros.',
  () => 'O fisioterapeuta perguntou se você faz alongamento. Você riu. Ele não.'
] });
auto({ id: 'ph_33_pais', min: 33, max: 40, p: 0.17, icon: '🏫', ctx: () => { const k = filho(4, 14); return k ? { k } : null; }, t: [
  c => `O grupo de pais da escola de ${F(c.k)} teve duzentas mensagens sobre a fantasia da festa da escola. Você só respondeu "ok" e já foi ${g('escalado', 'escalada')} pra levar a pipoca.`,
  c => `Na reunião de pais de ${F(c.k)}, você foi ${g('o único', 'a única')} que chegou no horário. Ganhou a função de anotar a ata. Dessa e das próximas.`,
  c => `${F(c.k)} lembrou do trabalho de ciências às 21h. Vocês montaram um vulcão de bicarbonato até as 2h. Tirou 8: você, não ${F(c.k)}.`,
  c => `${F(c.k)} contou pra turma inteira um segredo seu de família. A professora te cumprimentou na saída com um sorriso de quem sabe demais.`
] });
auto({ id: 'ph_33_semfilhos', min: 33, max: 40, p: 0.17, icon: '🧃', cond: () => !B.kids().length, ctx: () => { const f = amigo(25); return f ? { f } : null; }, t: [
  () => `No churrasco da turma, você era ${g('o único', 'a única')} sem filhos. Por isso, ficou "de olho nas crianças" por quatro horas. Ninguém te pagou nem com farofa.`,
  () => 'Seus amigos agora marcam encontro às 15h "por causa das crianças". Você chega, toma um café e às 18h já está em casa, no silêncio absoluto. Não reclama.',
  c => `Você virou ${g('o tio legal', 'a tia legal')} dos filhos de ${F(c.f)}: quem dá o presente mais barulhento e vai embora antes de colocarem as pilhas.`
] });
auto({ id: 'ph_33_comparar', min: 33, max: 40, p: 0.14, icon: '🪞', t: [
  () => 'Um colega da escola apareceu no Bobogram abrindo a terceira empresa. Você estava jantando cereal. Fechou o app e terminou o cereal com dignidade.',
  () => 'Você fez as contas e descobriu que já viveu mais anos fora da escola do que dentro dela. Ficou um tempo olhando pro teto.',
  () => 'Você reparou que os jogadores de futebol da TV agora são todos mais novos que você. O técnico de um deles também.',
  c => B.hasJob() && 'Alguém no trabalho nasceu no ano em que você entrou no ensino médio. Você precisou sentar.'
] });
auto({ id: 'ph_33_saude', min: 33, max: 40, p: 0.14, icon: '💊', t: [
  () => 'Você comprou um porta-comprimidos com os dias da semana "só pras vitaminas". Ele te encara do armário, cheio desde terça.',
  () => 'Você começou a beber dois litros de água por dia. Agora sua vida é uma sequência de idas ao banheiro com pequenos intervalos.',
  () => `Seu joelho agora avisa quando vai chover. Acertou duas vezes e você virou ${g('o meteorologista', 'a meteorologista')} da família.`
] });
auto({ id: 'ph_33_festinha', min: 33, max: 40, p: 0.14, icon: '🎈', ctx: () => {
  const k = filho(1, 10); if (k) return { onde: `na festa de aniversário de ${F(k)}` };
  const s = sobrinho(1, 10); if (s) return { onde: `na festa ${B.gp(s, 'do', 'da')} ${seu(s)} ${rel(s)} ${F(s)}` };
  const f = amigo(25); return f ? { onde: `na festa ${B.chance(0.5) ? 'do filho' : 'da filha'} de ${F(f)}` } : null;
}, t: [
  c => `Você entrou na piscina de bolinhas ${c.onde} "só pra ajudar uma criança". Ficaram presas lá dentro uma perna sua e toda a sua dignidade.`,
  c => `Você comeu doze brigadeiros ${c.onde} antes do parabéns. As crianças te olhavam com inveja e respeito.`,
  c => `Você subiu no pula-pula ${c.onde}. Quinze segundos depois, entendeu por que os adultos ficam na mesa.`
] });
auto({ id: 'ph_33_sono', min: 33, max: 40, p: 0.14, icon: '😴', t: [
  () => `Você cochilou no sofá num sábado às 21h e acordou de madrugada achando que estava atrasad${o()} pra alguma coisa. Não estava.`,
  () => 'Você passou a ter opinião forte sobre travesseiros. Tem um pra cada posição e um reserva.',
  () => 'Você recusou um convite pra sair porque "amanhã acordo cedo". Amanhã era domingo.'
] });

// ======================================================================
// 41–50: exame de rotina, adolescente em casa (ou sobrinho), reencontros
// ======================================================================
auto({ id: 'ph_41_exame', min: 41, max: 50, p: 0.14, icon: '🩺', t: [
  () => 'Exame de sangue com jejum de doze horas: você passou a madrugada sonhando com pão de queijo e acordou com fome de três refeições.',
  () => 'O médico olhou seus exames, fez "hum" duas vezes e disse "nada grave, mas vamos conversar sobre o sal". Você saiu prometendo coisas que não vai cumprir.',
  () => 'Você foi fazer um check-up "porque já está na idade". A atendente pediu sua data de nascimento e você sentiu um certo julgamento.',
  () => 'Você levou uma lista de dúvidas pro médico, esqueceu todas na consulta e lembrou de cada uma no estacionamento.'
] });
auto({ id: 'ph_41_teen', min: 41, max: 50, p: 0.17, icon: '🎧', ctx: () => { const k = filho(13, 17); return k ? { k } : null; }, t: [
  c => `${F(c.k)} pediu pra você ${gp(c.k, 'deixá-lo', 'deixá-la')} uma quadra antes da escola. "Não é vergonha, é estratégia", explicou.`,
  c => `${F(c.k)} te ensinou uma gíria nova e proibiu você de usar em público. Você usou no almoço de família. ${Ele(c.k)} não fala com você desde terça.`,
  c => `Você entrou no quarto de ${F(c.k)} e encontrou um ecossistema: três copos, uma meia sem par e um prato que talvez seja da semana passada.`,
  c => `${F(c.k)} revirou os olhos com tanta força numa conversa sobre horário de voltar pra casa que deu pra ouvir.`
] });
auto({ id: 'ph_41_sobrinho', min: 41, max: 50, p: 0.17, icon: '🧢', cond: () => !B.kids().some(k => k.age >= 13 && k.age <= 17), ctx: () => { const s = sobrinho(14, 22); return s ? { s } : null; }, t: [
  c => `${F(c.s)}, ${seu(c.s)} ${rel(c.s)}, te pediu dinheiro emprestado "até o fim do mês". Qual mês, ${ele(c.s)} não especificou.`,
  c => `${F(c.s)}, ${seu(c.s)} ${rel(c.s)}, te seguiu no Bobogram e no mesmo dia te escondeu dos stories. Você entendeu o recado.`,
  c => c.s.age >= 16 && `Você foi buscar ${F(c.s)}, ${seu(c.s)} ${rel(c.s)}, numa festa à meia-noite e não contou nada pra família. Agora vocês têm um pacto de silêncio.`
] });
auto({ id: 'ph_41_reencontro', min: 41, max: 50, p: 0.14, icon: '🛒', ctx: G => ({ x: one(B.npcs(['ex', 'excon'])), pt: par(), esc: (G.edu.level || 0) >= 1 }), t: [
  c => c.x && `Você encontrou ${F(c.x)}, ${c.x.rel === 'excon' ? gp(c.x, 'seu ex-marido', 'sua ex-esposa') : gp(c.x, 'seu ex-namorado', 'sua ex-namorada')}, na fila do mercado. Vocês fingiram não se ver e depois fingiram que só tinham se visto agora. Atuação digna de novela.`,
  c => c.x && `${F(c.x)}, um amor do passado, curtiu uma foto sua de vinte anos atrás às 2h da manhã. Você não sabe se foi o dedo ou o destino.${c.pt ? ` Mostrou pra ${F(c.pt)} e os dois riram.` : ''}`,
  () => 'Na fila do banco, alguém gritou seu nome: um colega de escola que você não via fazia uns trinta anos. Vocês conversaram meia hora, trocaram telefone e nunca vão se ligar. Foi ótimo mesmo assim.',
  c => c.esc && 'Você reconheceu seu antigo professor de matemática na farmácia. Ele não lembrava de você, mas lembrava da sua letra. Disse que era "sofrível".'
] });
auto({ id: 'ph_41_cabelo', min: 41, max: 50, p: 0.14, icon: '🪮', t: [
  () => 'Apareceu um fio branco na sua sobrancelha: grosso, teimoso e com vida própria. Você arrancou três vezes; ele voltou três vezes, mais confiante.',
  () => 'O cabeleireiro perguntou se você queria "disfarçar os brancos" com a delicadeza de quem anuncia uma tragédia.',
  () => 'Você se viu numa foto de lado e descobriu uma parte da cabeça que não conhecia. Ninguém tinha te contado. Ninguém.'
] });
auto({ id: 'ph_41_musica', min: 41, max: 50, p: 0.14, icon: '📻', t: [
  () => 'A música que tocava em toda festa da sua adolescência virou trilha de comercial de remédio pra articulação. Doeu nas duas coisas.',
  () => 'Você cantou uma música inteira no carro e um adolescente perguntou se era "música de igreja". Era o maior sucesso do seu tempo.',
  () => 'Você ouviu chamarem de "retrô" a roupa que você usava no colégio. E você ainda tem a roupa.'
] });
auto({ id: 'ph_41_academia', min: 41, max: 50, p: 0.14, icon: '🏋️', t: [
  () => `Você voltou pra academia. O professor, que tem idade pra ser seu filho, te chama de "${g('campeão', 'campeã')}" e conta as repetições como quem conversa com um bebê.`,
  () => 'Você se inscreveu numa corrida de cinco quilômetros. Terminou, tirou foto com a medalha e passou dois dias descendo escada de costas.',
  () => 'Você fez uma aula de dança "pra se mexer". O corpo se mexeu, só que numa música diferente da que estava tocando.'
] });

// ======================================================================
// 51–60: pensar na aposentadoria, pais envelhecendo, o primeiro neto da turma
// ======================================================================
auto({ id: 'ph_51_aposentar', min: 51, max: 60, p: 0.14, icon: '🧮', cond: G => !G.flags.retired && plebeu(G) && comum(G), t: [
  c => br(B.G) && (B.G.flags.inssYears || 0) >= 10 && 'Você entrou no site do governo pra simular a aposentadoria. O resultado veio com tantos anos a mais do que você esperava que você fechou a aba e foi lavar louça pra se acalmar.',
  () => B.hasJob() && 'No trabalho, você começou a contar os anos que faltam pra aposentar. Também conta os meses. Em dias ruins, as horas.',
  () => 'Você começou a planejar a aposentadoria: uma horta, uma rede e uma pescaria por semana. Por enquanto, comprou a rede.',
  () => br(B.G) && !B.hasJob() && (B.G.flags.inssYears || 0) < 10 && 'Você somou suas contribuições do INSS num papel de pão. O total te deu vontade de procurar mais papel de pão.'
] });
auto({ id: 'ph_51_paisvelhos', min: 51, max: 60, p: 0.17, icon: '🧓', ctx: () => { const p = umPai(75); return p ? { p } : null; }, t: [
  c => c.p.rel === 'mae' && `Sua mãe, ${F(c.p)}, agora te liga toda manhã pra contar quem morreu no bairro. Com detalhes, horário do velório e opinião sobre a coroa de flores.`,
  c => c.p.rel === 'pai' && `Seu pai, ${F(c.p)}, insiste em dirigir, mas só até a padaria, só de dia e só se ninguém estiver olhando.`,
  c => `Você acompanhou ${quemRel(c.p)} numa consulta e virou ${g('o secretário oficial', 'a secretária oficial')}: anota os remédios, os horários e as reclamações sobre o médico.`,
  c => `${c.p.rel === 'mae' ? 'Sua mãe' : 'Seu pai'} contou a mesma história da juventude três vezes no mesmo almoço. Você ouviu as três como se fosse a primeira. A terceira foi a melhor.`
] });
auto({ id: 'ph_51_netoturma', min: 51, max: 60, p: 0.14, icon: '👶', ctx: () => { const f = amigo(45); return f ? { f, n: B.npcs('neto').length } : null; }, t: [
  c => `${F(c.f)} virou ${gp(c.f, 'avô', 'avó')} e agora o assunto é um só. Você recebeu 38 fotos do bebê no ZapZap, todas quase iguais, e respondeu "lindo!" em cada uma, com variações.`,
  c => `${F(c.f)} foi ${gp(c.f, 'o primeiro', 'a primeira')} da turma a ganhar neto e passou a andar com a carteira cheia de fotos. A turma inteira sentiu o tempo passar de uma vez.`,
  c => !c.n && `No aniversário de ${F(c.f)}, metade da mesa mostrava foto de neto. Você mostrou a foto do seu almoço. Também fez sucesso.`,
  c => c.n > 0 && `No aniversário de ${F(c.f)}, metade da mesa mostrava foto de neto. Você sacou as suas e começou uma guerra de fofura sem vencedores.`
] });
auto({ id: 'ph_51_tecno', min: 51, max: 60, p: 0.14, icon: '📱', t: [
  () => `Você pediu ajuda a alguém bem mais novo pra atualizar o celular e, no meio da explicação, se viu igualzinh${o()} aos seus pais.`,
  () => 'Você aumentou a letra do celular "só um pouquinho". Agora cabem três palavras por tela.',
  () => 'Você mandou um áudio de quatro minutos que começava com "rapidinho".'
] });
auto({ id: 'ph_51_corpo', min: 51, max: 60, p: 0.14, icon: '🩴', t: [
  () => 'Você descobriu que agora existe um jeito certo de levantar da cama: de lado, em duas etapas, com um suspiro no meio.',
  () => 'Você passou a ter um médico pra cada parte do corpo. A agenda de consultas ganhou uma agenda só dela.',
  () => 'Você comprou um sapato pelo conforto e não pela beleza. Foi a melhor compra do ano, e você não conta pra ninguém.'
] });
auto({ id: 'ph_51_viagem', min: 51, max: 60, p: 0.14, icon: '🚌', t: [
  () => `Você viu um anúncio de excursão "melhor idade" e ficou ofendid${o()}. Depois viu o roteiro e anotou o telefone "pra daqui a uns anos".`,
  () => 'Você e a turma combinaram uma viagem "pra quando todo mundo se aposentar". O grupo do ZapZap se chama "Um dia".',
  () => 'Você marcou uma viagem e passou mais tempo escolhendo o travesseiro de pescoço do que o destino.'
] });
auto({ id: 'ph_51_niver', min: 51, max: 60, p: 0.14, icon: '🎁', t: [
  () => 'Você chegou na idade dos presentes úteis: meia térmica, garrafa de água e um termômetro digital. Amou todos, em segredo.',
  () => 'Você passou a chamar de "menino" ou "menina" qualquer pessoa com menos de quarenta anos, inclusive o gerente do banco.',
  () => 'No seu aniversário, alguém sugeriu soprar as velinhas por você "pra não cansar". Era brincadeira. Você riu meio de lado.'
] });

// ---------- trabalho na vida adulta: marcos de tempo de casa (qualquer profissão; quartel tem frases próprias) ----------
const temJob = G => !!(G.job && !G.job.custom && !/^ml_/.test(G.job.id));
const firmaJ = G => temJob(G) && !INFORMAL.test(G.job.id);
auto({ id: 'ph_job_10anos', min: 28, max: 64, p: 0.25, icon: '🎂', cond: G => temJob(G) && (G.job.yrs || 0) >= 10 && G.job.yrs <= 12, t: [
  () => firmaJ(B.G) && 'Você completou dez anos de casa. Ganhou um broche, um bolo de padaria e um e-mail do RH com o seu nome escrito errado.',
  () => firmaJ(B.G) && 'Dez anos no mesmo emprego: você já sabe qual cadeira range, qual micro-ondas esquenta de verdade e quem rouba iogurte da geladeira.',
  () => !firmaJ(B.G) && 'Dez anos no mesmo batente: a vizinhança inteira te chama pelo apelido, e quem chegou depois acha que você sempre esteve ali.'
] });
auto({ id: 'ph_job_veterano', min: 35, max: 58, p: 0.12, icon: '🗝️', cond: G => firmaJ(G) && (G.job.yrs || 0) >= 3, t: [
  () => `O novato da equipe te chamou de "${g('senhor', 'senhora')}". Você olhou pros lados procurando a pessoa mais velha da sala. Era você.`,
  () => 'Você virou a pessoa que sabe onde fica tudo no trabalho: o grampeador, a chave do depósito e o motivo de cada briga antiga.',
  () => 'Um colega recém-contratado perguntou se você conheceu o primeiro modelo do iBobo. Conheceu. Ele riu como se você tivesse visto dinossauro.'
] });
auto({ id: 'ph_job_chefe', min: 30, max: 58, p: 0.12, icon: '👔', cond: firmaJ, ctx: G => { const ch = B.npcs('chefe').find(p => p.age <= G.me.age - 6); return ch ? { ch } : null; }, t: [
  c => `${gp(c.ch, 'Seu chefe', 'Sua chefe')}, ${F(c.ch)}, é ${c.a - c.ch.age} anos ${gp(c.ch, 'mais novo', 'mais nova')} que você e chama todo mundo de "time". Você já sobreviveu a coisa pior.`,
  c => `${F(c.ch)}, ${gp(c.ch, 'seu chefe', 'sua chefe')}, marcou uma reunião "rapidinha de alinhamento" às 18h de sexta. Você, que já viu chefes chegarem e irem, levou um lanche.`
] });

// ======================================================================
// POPUPS DE FASE (um por década, peso baixo; entram no lugar de outro popup do ano)
// ======================================================================
B.ev({
  id: 'ph_p_conta', min: 26, max: 32, p: 0.03, chain: true,
  cond: G => livre(G) && plebeu(G) && comum(G) && B.friends().some(p => p.age >= 18),
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '🧾', title: 'A conta do bar',
  text: (G, c) => `Aniversário de ${F(c.f)} num bar, com a turma toda. Chegou a conta: uma comanda só, doze nomes, três pessoas que "só beberam água" e uma que foi ao banheiro faz vinte minutos.`,
  choices: [
    { t: 'Dividir igual pra todo mundo', fx: (G, c) => { const v = P(num(90, 160)); if (!B.pay(v)) { S('hap', -2); return 'Na hora do Pix, o saldo não deixou. Você prometeu pagar "semana que vem" e virou, oficialmente, a pessoa que some no banheiro.'; } B.bond(c.f, 3); return `Você pagou ${R$(v)} por uma porção de batata que nem viu passar. Mas a paz da mesa não tem preço. Tem, sim: ${R$(v)}.`; } },
    { t: 'Fazer a conta item por item', fx: (G, c) => { const v = P(num(40, 70)); B.pay(v); S('int', 1); B.bond(c.f, -2); return `Você abriu a calculadora e fez justiça centavo por centavo. Pagou ${R$(v)} e ganhou, para sempre, o cargo de fiscal da comanda.`; } },
    { t: 'Pagar tudo e cobrar no Pix depois', cond: () => B.cash() >= P(1100), fx: (G, c) => { const v = P(num(700, 1100)); if (!B.pay(v)) return 'O cartão recusou na frente de todo mundo. Vocês racharam, afinal.'; const back = Math.round(v * B.randf(0.5, 0.85)); B.money(back); B.bond(c.f, 5); return `Você pagou ${R$(v)} e mandou a chave Pix no grupo. Voltaram ${R$(back)} e um "te pago semana que vem" que vai completar bodas de prata.`; } }
  ]
});
B.ev({
  id: 'ph_p_crise', min: 33, max: 40, p: 0.03, chain: true,
  cond: G => livre(G),
  setup: () => ({ q: one(B.friends().concat(B.npcs('irmao'), B.parents().filter(p => !p.away)).filter(p => p.age >= 18)) }),
  icon: '🌙', dx: 'A pergunta das três da manhã', title: 'Três da manhã',
  text: () => `Três da manhã. Você acordou com uma pergunta na cabeça, alta como alarme de carro: "O que é que eu fiz da minha vida?". ${B.hasJob() ? 'O trabalho começa em cinco horas.' : 'O teto não respondeu.'}`,
  choices: [
    { t: 'Fazer uma lista de sonhos', fx: () => { S('hap', 4); S('int', 1); return ok('Você escreveu catorze sonhos num papel de pão. Riscou três por serem impossíveis, dois por serem caros e circulou um: "aprender a fazer pão". Já é um começo.'); } },
    { t: 'Mandar mensagem pra alguém', cond: (G, c) => !!(c.q && c.q.alive), fx: (G, c) => { B.bond(c.q, 6); S('hap', 5); return ok(`${F(c.q)} respondeu em um minuto: "tô acordad${op(c.q)} também". Vocês conversaram até o sol nascer, e a pergunta ficou menor.`); } },
    { t: 'Mudar o visual amanhã mesmo', fx: () => { const v = P(250); if (!B.pay(v)) { S('hap', -1); return 'No dia seguinte, você mesm' + o() + ' cortou a franja com a tesoura da cozinha. A crise passou; a franja ainda está passando.'; } S('look', num(-3, 5)); return 'No dia seguinte, você cortou o cabelo de um jeito que o cabeleireiro chamou de "ousado". A crise passou; o cabelo ainda está passando.'; } },
    { t: 'Virar pro lado e dormir', fx: () => { S('hap', -1); return 'Você virou pro lado e dormiu. De manhã, achou que tinha sonhado com a pergunta. Não tinha, mas o café ajudou.'; } }
  ]
});
B.ev({
  id: 'ph_p_exame', min: 41, max: 50, p: 0.03, chain: true,
  cond: G => livre(G),
  icon: '🩺', dx: 'Os exames de rotina', title: 'Exame de rotina',
  text: 'O médico olhou sua ficha, olhou pra você e disse: "Nessa idade, check-up todo ano, viu?". Te entregou um pedido com tantos exames que parecia lista de casamento.',
  choices: [
    { t: 'Fazer todos, com jejum e tudo', fx: () => { S('hea', 4); S('hap', 1); return ok('Doze horas de jejum, três tubinhos de sangue e um potinho levado num saquinho discreto. Resultado: tudo em ordem, só o colesterol "beliscando o limite". O médico mandou trocar o torresmo pela caminhada.'); } },
    { t: 'Adiar pro ano que vem (de novo)', fx: () => { S('hea', -2); return 'Você guardou o pedido na gaveta, junto com os pedidos dos anos anteriores. A gaveta está cada vez mais saudável que você.'; } },
    { t: 'Pesquisar os sintomas na internet', fx: () => { S('hap', -3); S('hea', 2); S('int', 1); return 'Em quinze minutos, a internet te diagnosticou com três doenças raras e uma maldição. Você fez os exames só pra provar que ela estava errada. Estava.'; } }
  ]
});
B.ev({
  id: 'ph_p_paisvelhos', min: 51, max: 60, p: 0.03, chain: true,
  cond: G => livre(G) && B.parents().some(p => !p.away && p.age >= 75),
  setup: () => { const p = umPai(75); return p ? { p } : null; },
  icon: '🧓', dx: 'A memória falhando na família', title: 'O tempo passou pra eles também',
  text: (G, c) => `${c.p.rel === 'mae' ? 'Sua mãe' : 'Seu pai'}, ${F(c.p)}, contou a mesma história três vezes no mesmo almoço e se confundiu no caminho de volta da padaria. "Coisa da idade", disse o médico. Você ficou pensando nisso a semana inteira.`,
  choices: [
    { t: (G, c) => `Passar mais domingos com ${ele(c.p)}`, fx: (G, c) => { B.bond(c.p, 8); S('hap', 3); return ok(`Você passou a almoçar com ${F(c.p)} todo domingo. A história se repete, o almoço também, e você descobriu que não cansa de nenhum dos dois.`); } },
    { t: 'Organizar as fotos antigas juntos', fx: (G, c) => { B.bond(c.p, 6); B.memory(`Organizou as fotos antigas com ${c.p.rel === 'mae' ? 'a mãe' : 'o pai'}, ${F(c.p)}`, '📷', c.p.id); return ok(`Vocês espalharam as fotos na mesa da cozinha. ${F(c.p)} lembrou o nome de todo mundo, até de gente de quem você nunca tinha ouvido falar.`); } },
    { t: 'Ligar todo dia no fim da tarde', fx: (G, c) => { B.bond(c.p, 5); return `Todo dia às 18h, o telefone toca. Às vezes a conversa dura um minuto, às vezes uma hora. ${F(c.p)} chama de "o noticiário".`; } }
  ]
});

// ======================================================================
// 80+ — velhice que não depende de netos: vizinhos, amigos que restam, cuidador, sobrinhos, bichos, memória
// ======================================================================
auto({ id: 'ph_80_morador', min: 85, max: 120, p: 0.12, icon: '🏘️', cond: G => plebeu(G) && !moraComPais(G), ctx: G => ({ pr: predio(G) }), t: [
  () => `A rua descobriu que você é ${g('o morador mais antigo', 'a moradora mais antiga')} do quarteirão. Agora todo mundo te pergunta como era "antes do asfalto", e você inventa um pouco.`,
  c => !c.pr && `Você virou ponto de referência: "é a casa ${g('do Seu', 'da Dona')} ${B.G.me.first}, depois da padaria". Nem o carteiro usa mais o número.`,
  c => c.pr && `O síndico colocou uma plaquinha na portaria: "${B.G.me.first}, ${g('morador', 'moradora')} desde sempre". Ficou do lado do aviso do elevador quebrado.`
] });
auto({ id: 'ph_80_cuidador', min: 82, max: 120, p: 0.12, icon: '🧑‍⚕️', cond: G => G.me.hea < 60 && !B.spouse(), ctx: G => { const q = G.flags.ph_cuid; if (q && q.n) return { cg: q.g, cn: q.n, ja: 1 }; const cg = B.chance(0.7) ? 'f' : 'm'; return { cg, cn: B.freshName(cg, G.country) }; }, fx: (G, c) => { G.flags.ph_cuid = { n: c.cn, g: c.cg }; }, t: [
  c => !c.ja && `Chegou ${c.cg === 'f' ? 'a cuidadora' : 'o cuidador'}, ${c.cn}. No primeiro dia, organizou seus remédios por cor; no segundo, já sabia o nome dos seus vizinhos e de metade dos seus segredos.`,
  c => `${c.cn}, ${c.cg === 'f' ? 'sua cuidadora' : 'seu cuidador'}, joga dominó melhor que você e não deixa você ganhar. Você nunca respeitou tanto alguém.`,
  c => `${c.cg === 'f' ? 'A cuidadora' : 'O cuidador'}, ${c.cn}, canta enquanto passa o café e desafina em todas. Você passou a cantar junto, desafinando por solidariedade.`
] });
auto({ id: 'ph_80_sobrinho', min: 78, max: 120, p: 0.12, icon: '🧑', ctx: () => { const s = sobrinho(20); return s ? { s } : null; }, t: [
  c => `${F(c.s)}, ${seu(c.s)} ${rel(c.s)}, passou pra trocar uma lâmpada e ficou três horas ouvindo histórias da família. Saiu sabendo mais da árvore genealógica do que queria.`,
  c => `${F(c.s)} te levou ao médico e, na sala de espera, você ${gp(c.s, 'o', 'a')} apresentou pra todo mundo como "${gp(c.s, 'o meu sobrinho mais inteligente', 'a minha sobrinha mais inteligente')}". ${Ele(c.s)} ficou vermelh${op(c.s)} até a consulta.`,
  c => `${F(c.s)}, ${seu(c.s)} ${rel(c.s)}, instalou um aplicativo de comida no seu celular. Você pediu uma sopa e ligou pra ${ele(c.s)} só pra contar que a sopa tinha chegado.`
] });
auto({ id: 'ph_80_entrevista', min: 80, max: 120, p: 0.1, icon: '📝', cond: plebeu, t: [
  () => 'A menina da casa ao lado veio te entrevistar pra um trabalho da escola sobre "como era antigamente". Você falou por duas horas; ela escreveu meia página e tirou 10.',
  () => `Um menino do bairro precisava entrevistar "alguém bem velho" pra um trabalho da escola e escolheu você. Você ficou honrad${o()} e ofendid${o()} na mesma medida.`,
  () => 'Você contou pro filho da vizinha que no seu tempo era a gente que dirigia o carro, com as mãos. Ele perguntou se tinha dinossauro na rua. Você disse que tinha, e que eles não davam seta.'
] });
auto({ id: 'ph_80_amigos', min: 78, max: 120, p: 0.12, icon: '☎️', ctx: () => { const f = one(B.friends().filter(p => p.age >= 65)); return f ? { f } : null; }, fx: (G, c) => { if (/fizeram um pacto/.test(c.txt)) B.setFlag('ph_pacto', c.f.id); }, t: [
  c => `Você e ${F(c.f)} combinaram de se ligar todo dia às 10h, só pra conferir se ${pl(c.f, 'os dois', 'as duas')} continuam por aqui. Até agora, presença total.`,
  c => `${F(c.f)} e você passam a tarde no banco da praça comentando a vida alheia. A vida alheia passa às quatro, com o cachorro, e cumprimenta.`,
  c => `Você e ${F(c.f)} fizeram um pacto: quem for primeiro tem que mandar um sinal. ${F(c.f)} já está treinando piscar a luz da cozinha.`
] });
auto({ id: 'ph_80_sinal', min: 78, max: 125, p: 0.8, icon: '💡', cond: G => !!G.flags.ph_pacto && G.npcs.some(p => p.id === G.flags.ph_pacto && p.alive === false), ctx: G => { const f = G.npcs.find(p => p.id === G.flags.ph_pacto); return f ? { f } : null; }, t: [
  c => `Às dez da noite a luz da cozinha piscou duas vezes, parou e piscou a terceira. ${F(c.f)} sempre errava a terceira no treino. Você respondeu pelo interruptor.`,
  c => `A luz da cozinha deu para piscar às dez. O eletricista veio, trocou a lâmpada, testou o fio e não achou nada. Você disse que não era para consertar e serviu um café. ${F(c.f)} tinha prometido.`,
  c => `Você passou três noites olhando para a luz da cozinha, por causa ${gp(c.f, 'do', 'da')} ${F(c.f)}. Na quarta, quem piscou foi a geladeira. ${Ele(c.f)} nunca seguiu instrução.`
] });
auto({ id: 'ph_80_agenda', min: 85, max: 120, p: 0.1, icon: '📒', cond: () => !B.friends().length, t: [
  () => 'Você foi arrumar a lista de contatos do celular. Sobraram a farmácia, o gás e o seu próprio número, salvo como “eu”.',
  () => 'Quase todo mundo do seu tempo já foi embora. Você continua mandando "bom dia" no grupo antigo; às vezes o neto de alguém responde, e vocês conversam sobre o tempo.'
] });
auto({ id: 'ph_80_bicho', min: 78, max: 120, p: 0.12, icon: '🐾', ctx: () => { const p = pet(); return p ? { p } : null; }, t: [
  c => `${F(c.p)} dorme no pé da sua cama e acorda junto com você, nem um minuto antes. Vocês têm a mesma agenda: comer, cochilar e vigiar a janela.`,
  c => `${F(c.p)} também está ficando velhinh${op(c.p)}. Vocês andam no mesmo ritmo pela calçada, e ninguém tem pressa.`,
  c => `Você conversa com ${F(c.p)} o dia inteiro. ${Ele(c.p)} não responde, mas sai da sala quando você fala do síndico.`
] });
auto({ id: 'ph_80_memoria', min: 80, max: 120, p: 0.1, icon: '🧠', t: [
  () => 'Você lembrou o nome completo da sua professora do primário, mas não onde deixou a chave de casa. A memória escolhe as prioridades dela.',
  () => 'Você contou a mesma história duas vezes na mesma visita. Na segunda, mudou o final pra ficar mais emocionante.',
  () => 'Você esqueceu o que ia buscar na cozinha, mas aproveitou a viagem e passou um café.'
] });
auto({ id: 'ph_80_tecno', min: 80, max: 120, p: 0.08, icon: '📞', t: [
  () => 'Você ainda faz chamada de vídeo, como antigamente, e liga pra todo mundo mostrando só a testa e o teto.',
  () => 'Você mandou uma figurinha de "feliz aniversário" no grupo errado. Três pessoas te deram parabéns de volta.',
  () => 'Você descobriu os vídeos de receita no celular e assiste por horas. Nunca fez nenhuma: prefere as suas.'
] });
auto({ id: 'ph_80_medico', min: 80, max: 120, p: 0.1, icon: '🩺', t: [
  () => 'O geriatra novo tem idade pra ser seu bisneto. Ele pediu seus exames; você pediu o diploma dele. Os dois saíram satisfeitos.',
  () => 'O médico disse que você está "muito bem para a idade". Você pediu para ele escrever isso no receituário, com carimbo.',
  () => 'Você levou pra consulta a lista de remédios, a lista de dores e a lista de reclamações sobre o vizinho. O médico só teve tempo pra duas.'
] });
auto({ id: 'ph_80_velas', min: 85, max: 99, p: 0.12, icon: '🕯️', cond: G => { const d = String(G.me.age); return d[0] !== d[1] && d[1] !== '0'; }, t: [
  c => `No seu aniversário, as velas de número foram colocadas trocadas: em vez de ${c.a}, o bolo dizia ${String(c.a).split('').reverse().join('')}. Ninguém corrigiu, e você ficou mais nov${o()} por uma noite inteira.`
] });
auto({ id: 'ph_80_carta', min: 85, max: 120, p: 0.1, icon: '✉️', t: [
  () => 'Você escreveu uma carta pra ser aberta "só depois". Já trocou o envelope três vezes, porque sempre lembra de mais alguém pra agradecer.',
  () => 'Você separou uma caixa de lembranças com etiquetas: "pra quem quiser", "não jogar fora" e "isso aqui é segredo".',
  () => 'Você ditou suas receitas mais famosas pra alguém anotar. Algumas medidas continuam sendo "até ficar bom".'
] });
auto({ id: 'ph_80_janela', min: 80, max: 120, p: 0.1, icon: '🪟', cond: plebeu, ctx: G => ({ pr: predio(G) }), t: [
  c => !c.pr && 'Sua cadeira perto da janela virou posto de observação oficial da rua. Você sabe quem saiu, quem chegou e quem está devendo pra quem.',
  c => !c.pr && 'Você cumprimenta da janela o carteiro, o gari e o cachorro do vizinho. Todos respondem, inclusive o cachorro.',
  c => c.pr && 'Da janela, você acompanha o vaivém do prédio como quem assiste novela. Já sabe quem vai brigar no próximo capítulo.'
] });
auto({ id: 'ph_80_vizinhos', min: 80, max: 120, p: 0.1, icon: '🍰', cond: plebeu, t: [
  () => !B.kids().length && 'Os vizinhos fizeram uma escala no ZapZap pra passar na sua casa. Você não sabe da escala, mas estranha tanta gente aparecendo "por acaso" com bolo.',
  () => 'No seu aniversário, os vizinhos cantaram parabéns no corredor. Desafinaram em três tons diferentes, e um deles era o “é big”. Você assoprou a vela três vezes, para acompanhar.',
  () => 'O vizinho novo veio pedir uma xícara de açúcar e saiu duas horas depois, com a xícara, a receita do seu bolo e a história do seu primeiro emprego.'
] });
auto({ id: 'ph_80_foto', min: 80, max: 120, p: 0.08, icon: '🖼️', t: [
  () => 'Você achou uma foto sua aos vinte anos e não se reconheceu. Depois se reconheceu e ficou um bom tempo olhando, com um sorriso torto.',
  () => 'Você mostrou um álbum de fotos antigas pra uma visita e contou a história de cada pessoa. Duas você inventou na hora.'
] });
auto({ id: 'ph_80_engano', min: 80, max: 120, p: 0.07, icon: '☎️', t: [
  () => 'Uma ligação por engano virou uma conversa de quarenta minutos com alguém de outro estado. Agora vocês se ligam todo domingo.',
  () => 'Um vendedor de plano de internet ligou e você contou sua vida inteira pra ele. Ele perguntou se podia ligar na terça para saber o resto.'
] });
auto({ id: 'ph_80_par', min: 80, max: 120, p: 0.1, icon: '💞', ctx: () => { const c = B.spouse() || par(); return c && c.age >= 70 ? { c } : null; }, t: [
  c => `Você e ${F(c.c)} estão ${pl(c.c, 'juntos', 'juntas')} há tanto tempo que terminam as frases ${pl(c.c, 'um do outro', 'uma da outra')}. Às vezes terminam errado, mas com convicção.`,
  c => `Você e ${F(c.c)} brigaram por causa do volume da TV. Cada um escuta mal de um ouvido diferente, então a TV ficou alta pros dois.`,
  c => `${F(c.c)} ainda guarda a melhor cadeira da mesa pra você, mesmo quando só vocês dois almoçam.`
] });
auto({ id: 'ph_80_fora', min: 80, max: 120, p: 0.1, icon: '🌍', cond: G => fora(G) && G.flags.tr_born === 'BR' && G.country !== 'PT', t: [
  () => 'Os vizinhos estrangeiros aprenderam a dizer "bom dia" em português só pra te ver sorrir. Você corrige a pronúncia de todos.',
  () => 'Você ensinou a vizinha a fazer brigadeiro. Agora ela leva pra todas as festas e diz que é receita de família. É da sua família.'
] });
auto({ id: 'ph_80_planta', min: 80, max: 120, p: 0.08, icon: '🪴', t: [
  () => 'A violeta que você ganhou há muitos anos floresceu de novo. Você passou a manhã recebendo os parabéns no lugar dela.',
  () => 'Você plantou manjericão num vaso da janela e ele virou motivo de orgulho. Você mostra pra todas as visitas, até pro moço do gás.'
] });

// frases curtas dos 80+ (uma por ano, nunca repetem)
frases('ph_fv', { min: 80, max: 130, p: 0.05, icon: '🧶' }, [
  () => `Você descobriu que pode chegar atrasad${o()} em qualquer lugar e ninguém reclama. Usa esse poder com moderação.`,
  () => 'Você passou a responder "na minha idade, tanto faz" para tudo. Inclusive para o que importa.',
  () => 'Você contou sua idade para a moça do caixa e ela pediu pra tirar uma foto com você.',
  () => 'Você assistiu de novo a um filme que viu no cinema quando era jovem. Lembrava do final, mas fingiu surpresa pra não estragar.',
  () => 'Você dorme às 20h e acorda às 4h. Às 5h já tomou café, regou as plantas e leu as notícias duas vezes.',
  () => 'Você sabe o nome antigo de todas as ruas do bairro, inclusive das que mudaram de nome. Virou o mapa vivo da vizinhança.',
  () => 'Você parou de esconder a idade. Agora arredonda pra cima, pra impressionar.',
  () => 'Você fez as pazes com uma pessoa com quem estava de mal havia trinta anos. Nenhum dos dois lembrava direito o motivo.',
  () => `Você atravessou a rua no seu tempo e um carro esperou. Do outro lado, você lembrou que era do lado de cá. O carro esperou de novo.`,
  () => 'Você comeu a sobremesa antes do almoço. Na sua idade, a ordem das refeições é só uma sugestão.',
  () => 'Você ganhou um cobertor novo e continua usando o velho. O novo fica dobrado, "pra visita".',
  () => 'Você começou a dar conselhos que ninguém pediu. A moça da padaria seguiu um deles e agora mora no litoral. Mandou um cartão.'
]);

// ======================================================================
// ARCOS PARA O JOGADOR CASUAL — raros, com recarga; entram no lugar de outro popup do ano
// ======================================================================
const CR = () => (B.sys && B.sys.career) || null;
const aposentado = G => !!(G.flags.retired || G.flags.a_aposentado);
const especial = G => !!(G.career && (G.career.special || (G.career.pol && G.career.pol.office) || (G.career.fb && G.career.fb.stage === 'pro')));
const desemp = G => livre(G) && !G.job && plebeu(G) && !B.inSchool() && !aposentado(G) && comum(G) && !especial(G) && !((G.biz || []).length) && !(G.ml && G.ml.st === 'reserva');
const semJobHa = G => { const s = st(G); return s.nj == null ? 0 : G.me.age - s.nj; };
const semParHa = G => { const s = st(G); return s.np == null ? 0 : G.me.age - s.np; };
const NAO_VAGA = /^(ml_|exercito$|astronauta$|cientista$|modelo$|duble_corpo$)/;
// vaga coerente com a escolaridade: dentro dos requisitos e do nível mais alto que a pessoa alcança
const vagas = G => {
  const c = CR(); if (!c || !c.check) return [];
  const me = G.me, lv = (G.edu && G.edu.level) || 0, ed = d => (d.req && d.req.edu) || 0;
  const L = B.JOBS.filter(d => d && d.ladder && d.ladder.length && !d.pt && !d.concurso && !NAO_VAGA.test(d.id) && (!d.br || G.country === 'BR')
    && (me.int || 0) >= ((d.req && d.req.int) || 0) - 10 && (me.look || 0) >= ((d.req && d.req.look) || 0) - 10 && c.check(d).length === 0);
  if (!L.length) return [];
  const top = Math.max(...L.map(ed));
  const piso = lv >= 3 ? Math.min(top, lv) : Math.max(0, top - 1);
  const best = L.filter(d => ed(d) >= piso);
  return best.length ? best : L;
};
// onde fica a vaga: [ "tem ___ aqui perto", "vaga de X ___" ]; trabalho informal ou sem lugar fixo vem "de um conhecido"
const LUG0 = ['um conhecido meu', 'com um conhecido meu'];
const lug = (a, b) => [a, b];
const LUGAR = { 'Saúde': lug('uma clínica', 'numa clínica'), 'Escritório': lug('um escritório', 'num escritório'), 'Comércio': lug('uma loja', 'numa loja'), 'Gastronomia': lug('um restaurante', 'num restaurante'),
  'Construção': lug('uma obra', 'numa obra'), 'Indústria': lug('uma fábrica', 'numa fábrica'), 'Tecnologia': lug('uma empresa de tecnologia', 'numa empresa de tecnologia'), 'Educação': lug('uma escola', 'numa escola'),
  'Finanças': lug('um escritório', 'num escritório'), 'Jurídico': lug('um escritório de advocacia', 'num escritório de advocacia'), 'Comunicação': lug('uma agência', 'numa agência'), 'Beleza': lug('um salão', 'num salão'),
  'Moda': lug('uma confecção', 'numa confecção'), 'Segurança': lug('uma empresa de segurança', 'numa empresa de segurança'), 'Aviação': lug('uma companhia aérea', 'numa companhia aérea'), 'Ciência': lug('um laboratório', 'num laboratório'), 'Engenharia': lug('uma construtora', 'numa construtora') };
const LUGAR_ID = { caixa_supermercado: lug('um supermercado', 'num supermercado'), atendente_farmacia: lug('uma farmácia', 'numa farmácia'), frentista: lug('um posto de gasolina', 'num posto de gasolina'),
  corretor_imoveis: lug('uma imobiliária', 'numa imobiliária'), vendedor_carros: lug('uma concessionária', 'numa concessionária'), motorista_onibus: lug('uma empresa de ônibus', 'numa empresa de ônibus'),
  caminhoneiro: lug('uma transportadora', 'numa transportadora'), porteiro: lug('um prédio', 'num prédio'), zelador: lug('um prédio', 'num prédio'), cuidador_idosos: lug('uma casa de repouso', 'numa casa de repouso') };
const INFORMAL = /^(camelo|ambulante_praia|catador|motorista_app|feirante|pescador|lavrador|cortador_cana|diarista|pipoqueiro|dj_festa|chaveiro|adestrador|organizador|detetive_particular|prof_dancinha|locutor_carro_som|manicure|tatuador|fotografo|motoboy|carregador|servente|borracheiro|coveiro|jardineiro|pintor|pedreiro|costureiro|gari|obra)$/;
const lugarDe = d => LUGAR_ID[d.id] || (INFORMAL.test(d.id) ? LUG0 : LUGAR[d.cat] || LUG0);
const INVENTADOS = [['m', 'Seu Ademir', 'dono da padaria onde você compra pão'], ['f', 'Dona Cleide', 'do salão da esquina'], ['m', 'Seu Valdemar', 'da banca de jornal'], ['f', 'Dona Zuleica', 'da sua antiga escola']];
const indicador = G => {
  const L = B.npcs(['tio', 'primo', 'amigo', 'melhoramigo', 'irmao', 'cunhado']).filter(p => p.age >= 22 && p.age <= 85);
  for (const p of B.parents()) if (!p.away && p.age <= 85) L.push(p);
  return one(L);
};
B.ev({
  id: 'ph_vaga', min: 18, max: 55, p: 0.15, once: false, chain: true,
  cond: G => desemp(G) && semJobHa(G) >= 2 && !!(B.frescor && B.frescor.fio ? B.frescor.fio('vaga') : 1) && !st(G).vjn
    && !(B.sys.special && B.sys.special.agendaFull && B.sys.special.agendaFull(G, 'job')),
  setup: G => {
    const d = one(vagas(G)); if (!d) return null;
    const p = indicador(G), inv = p ? null : B.pick(INVENTADOS);
    const s = st(G); s.vj = G.me.age; s.vjn = (s.vjn || 0) + 1;
    return { d, p, inv, n: semJobHa(G), k: p ? num(0, 2) : B.pick([0, 2]) }; // almoço de domingo só com gente da sua vida
  },
  icon: '📞', dx: 'A indicação de emprego', title: 'Indicação de emprego',
  text: (G, c) => {
    const cargo = low(B.jt(c.d.ladder[0][0])), L = lugarDe(c.d), sal = R$(P(c.d.ladder[0][1]));
    const Quem = c.p ? B.cap(quemRel(c.p)) : `${c.inv[1]}, ${c.inv[2]},`;
    const quem = c.p ? quemRel(c.p) : `${c.inv[1]}, ${c.inv[2]},`;
    const t = [
      `${Quem} te ligou: "Tem ${L[0]} aqui perto precisando de alguém pra vaga de ${cargo}. Falei bem de você. Exagerei um pouquinho, mas falei."`,
      `Num almoço de domingo, ${quem} te puxou num canto: "Abriu uma vaga de ${cargo} ${L[1]}. Quer que eu te indique?"`,
      `${Quem} mandou no ZapZap: "Vaga de ${cargo} ${L[1]}. Começa segunda. Já passei seu nome, não me faz passar vergonha."`
    ][c.k];
    return `${t} Salário inicial: ${sal} por ano.`;
  },
  choices: [
    { t: 'Aceitar a vaga', fx: (G, c) => {
      const C = CR(); if (!C || G.job) return { t: 'A vaga já tinha sido preenchida quando você ligou de volta. Fica pra próxima.' };
      const how = c.p ? (c.p.rel === 'mae' ? 'por indicação da sua mãe' : c.p.rel === 'pai' ? 'por indicação do seu pai' : `por indicação ${gp(c.p, 'do', 'da')} ${F(c.p)}`) : `por indicação ${c.inv[0] === 'f' ? 'da' : 'do'} ${c.inv[1]}`;
      const r = C.hire(c.d, how); if (c.p) B.bond(c.p, 4); S('hap', 4);
      return { t: r.t, c: 'good' };
    } },
    { t: 'Agradecer e recusar', fx: (G, c) => {
      if (c.p) B.bond(c.p, -2);
      return B.pick([
        'Você agradeceu e disse que está "avaliando outras propostas". A outra proposta é o sofá, mas ninguém precisa saber.',
        `Você recusou com toda a educação. ${c.p ? B.cap(quemRel(c.p)) : c.inv[1]} disse que entende, mas mudou de assunto rápido demais.`,
        `Você disse que a vaga "não tem a ver com o seu momento". O seu momento, por enquanto, é o mesmo há ${B.anos(Math.max(2, c.n))}.`
      ]);
    } }
  ]
});

const CURSOS = [['culinária', 'A receita desandou, mas a conversa não.'], ['dança de salão', 'Vocês trocaram catorze pisões no pé e riram de todos.'], ['fotografia', 'As fotos saíram tremidas; as risadas, nítidas.'], ['cerâmica', 'O vaso ficou torto; o clima, nem um pouco.']];
const FILAS = ['do pão', 'da lotérica', 'do banco', 'da farmácia', 'do cartório'];
B.ev({
  id: 'ph_amor', min: 20, max: 45, p: 0.15, once: false, chain: true,
  cond: G => livre(G) && plebeu(G) && !B.partner() && !B.npcs('amante').length && semParHa(G) >= 3 && !!(B.frescor && B.frescor.fio ? B.frescor.fio('amor') : 1) && (st(G).va == null || G.me.age - st(G).va >= 5) && (st(G).van || 0) < 3,
  setup: G => {
    const PP = B.sys.people, gg = PP && PP.prefG ? PP.prefG() : (G.me.g === 'm' ? 'f' : 'm');
    const age = B.clamp(G.me.age + num(-5, 6), 18, 70);
    const q0 = B.person({ rel: 'conhecido', g: gg, age, first: B.freshName ? B.freshName(gg, G.country) : undefined });
    const q = { g: q0.g, first: q0.first, last: q0.last, age: q0.age, job: q0.job || null, look: q0.look, int: q0.int, av: q0.av };
    const f = amigo(18), bicho = pet(['Cachorro', 'Gato']);
    const ks = ['fila', 'curso', 'casamento'].concat(f ? ['amigo', 'amigo'] : [], bicho ? ['vet'] : []);
    const s = st(G); s.va = G.me.age; s.van = (s.van || 0) + 1;
    return { q, f, bicho, k: B.pick(ks), fila: B.pick(FILAS), curso: B.pick(CURSOS) };
  },
  icon: '💘', dx: (G, c) => c.q && `Você e ${c.q.first}`, title: 'Alguém interessante',
  text: (G, c) => {
    const nm = `${c.q.first} (${c.q.age} anos${c.q.job ? ', ' + low(c.q.job) : ''})`;
    if (c.k === 'amigo' && c.f) return `${F(c.f)} inventou um jantar "sem segundas intenções" e, por acaso, sentou você ao lado de ${nm}. Vocês riram das mesmas piadas ruins a noite inteira, e ${F(c.f)} fingiu muita surpresa.`;
    if (c.k === 'vet' && c.bicho) return `Na sala de espera do veterinário, ${F(c.bicho)} resolveu fazer amizade com o bicho de ${nm}. Enquanto os dois se cheiravam, vocês trocaram telefone "pra marcar um passeio com eles".`;
    if (c.k === 'curso') return `Num curso de ${c.curso[0]} no bairro, você caiu em dupla com ${nm}. ${c.curso[1]}`;
    if (c.k === 'casamento') return `No casamento de um conhecido, você e ${nm} foram parar na mesma mesa, a dos avulsos. Dançaram a música mais brega da festa como se fosse a mais bonita.`;
    return `Na fila ${c.fila}, ${nm} puxou assunto sobre o tempo. Vinte minutos depois, vocês ainda conversavam, e a fila tinha andado sem vocês.`;
  },
  choices: [
    { t: 'Chamar pra sair', fx: (G, c) => {
      if (B.partner()) return { t: 'Quando você foi chamar, a vida já tinha mudado: você está com alguém. Ficou a amizade.' };
      const p = B.newNpc({ rel: 'namorado', g: c.q.g, first: c.q.first, last: c.q.last, age: c.q.age, job: c.q.job, look: c.q.look, int: c.q.int, av: c.q.av, bond: num(62, 82) });
      p.together = 0; B.incFlag('partners'); S('hap', 8);
      if (c.f && c.f.alive) B.bond(c.f, 4);
      B.memory(`Começou a namorar ${F(p)}`, '💘', p.id);
      if (B.trait('timido')) return ok(`Você ensaiou o convite três dias na frente do espelho e, na hora, gaguejou. ${F(p)} achou fofo e disse sim. Vocês estão namorando! 💘`);
      return ok(B.pick([
        `${F(p)} topou na hora. No primeiro encontro, vocês dividiram uma pizza e uma opinião polêmica sobre abacaxi nela. Vocês estão namorando! 💘`,
        `${F(p)} disse "achei que você nunca ia chamar". O primeiro encontro durou seis horas e só acabou porque a lanchonete fechou. Vocês estão namorando! 💘`
      ]));
    } },
    { t: 'Deixar passar', fx: () => { S('hap', -1); return B.freshPick('ph_amor_nao', ['Você sorriu, se despediu e foi embora. Às vezes a vida pergunta, e a gente responde "hoje não".', 'Você ficou de mandar mensagem e não mandou. Não foi medo, foi... tá bom, foi um pouco de medo.', 'Você disse que tinha um compromisso. Tinha: a sua novela, às nove.', 'Vocês se despediram com um aperto de mão comprido demais. Você pensou nisso até o ponto do ônibus.', 'Você guardou o número num papel e o papel num casaco. O casaco foi para a doação em julho.']); } }
  ]
});

// ======================================================================
// ECOS DAS ESCOLHAS (sem popup; no máximo 1 por ano; cada um no máximo uma vez por vida)
// ======================================================================
eco({ id: 'ph_eco_jabuticaba', f: 'a_jabuticabeira', de: 10, ate: 30, p: 0.35, icon: '🌳', ctx: (G, b) => ({ mesma: !!(b.snap && b.snap.h === resKey(G) && b.snap.c === G.city), cidade: !b.snap || b.snap.c === G.city }), t: [
  c => c.mesma && `A jabuticabeira que você plantou aos ${c.a0} anos finalmente deu fruto. Você comeu a primeira no pé, de pijama, e não dividiu com ninguém.`,
  c => c.mesma && `A jabuticabeira do quintal, plantada há ${c.n} anos, amanheceu coberta de bolinhas pretas. Você chamou a rua inteira pra ver e cobrou um pote de geleia de cada um.`,
  c => !c.mesma && c.cidade && 'Você passou na frente da casa onde morava e viu a jabuticabeira que plantou, carregada de fruta. Os moradores novos fazem geleia. Você pensou seriamente em cobrar direitos autorais.',
  c => !c.mesma && !c.cidade && 'Alguém te mandou uma foto da sua antiga casa: a jabuticabeira que você plantou está carregada. Você ampliou a foto até conseguir contar as frutas.'
] });
eco({ id: 'ph_eco_capsula', f: 'tn_capsula', de: 15, ate: 35, min: 28, icon: '⏳', t: [
  c => !fora(B.G) && `Passados ${c.n} anos da despedida, chegou uma mensagem: "E a cápsula do tempo? Bora desenterrar?". Vocês cavaram meio quintal e acharam um chaveiro, uma foto borrada e um bilhete que dizia "seja feliz, mas sem exagero".`,
  c => !fora(B.G) && 'Você lembrou da cápsula do tempo enterrada na adolescência e foi procurar. Achou um cano, duas minhocas e nenhuma cápsula. A lembrança, pelo menos, continua intacta.',
  c => fora(B.G) && 'Do outro lado do mundo, você recebeu uma foto: desenterraram a cápsula do tempo da adolescência. O seu bilhete dizia "espero que você esteja longe daqui". Bom, está.'
] });
eco({ id: 'ph_eco_canada', f: 'k_namoro_canada', min: 22, max: 60, icon: '🍁', ctx: () => ({ v2: avo(), m: mae() }), t: [
  c => c.v2 && `${gp(c.v2, 'Seu avô', 'Sua avó')} ${F(c.v2)} perguntou de novo, no almoço de domingo, pelo seu "amor canadense". Você tem ${c.a} anos e mantém a versão oficial: "tá frio por lá".`,
  c => c.m && `No almoço de família, sua mãe lembrou ${g('da namorada', 'do namorado')} canadense que você inventou na infância. Todo mundo riu, menos você, que ainda sustenta a história.`,
  () => `Você conheceu uma pessoa do Canadá de verdade e entrou em pânico, como se ${g('a namorada inventada', 'o namorado inventado')} da infância fosse aparecer pra tirar satisfação.`
] });
eco({ id: 'ph_eco_pulseira', f: 'k_bff', de: 15, min: 25, icon: '🧶', ctx: G => { const p = G.npcs.find(x => x.id === G.flags.k_bff); return p ? { p } : null; }, fx: (G, c) => { if (c.p.alive && c.p.rel === 'conhecido') { c.p.rel = 'amigo'; B.bond(c.p, 10); } }, t: [
  c => c.p.alive && ['amigo', 'melhoramigo'].includes(c.p.rel) && `Você achou a pulseirinha da amizade que trocou com ${F(c.p)} na infância. Mandou uma foto; ${ele(c.p)} respondeu com a foto da ${dele(c.p)}. ${pl(c.p, 'Os dois', 'As duas')} guardaram.`,
  c => c.p.alive && c.p.rel === 'conhecido' && `Você achou numa gaveta a pulseirinha da amizade de ${F(c.p)} e mandou mensagem depois de anos. Voltaram catorze áudios e um convite pra almoçar.`,
  c => !c.p.alive && `Você achou a pulseirinha da amizade que ganhou de ${F(c.p)} quando eram crianças. Colocou no pulso de novo, mesmo apertada.`
] });
eco({ id: 'ph_eco_crush', f: 'k_crush', de: 14, min: 24, icon: '💌', ctx: G => { const p = G.npcs.find(x => x.id === G.flags.k_crush); return p && p.alive ? { p } : null; }, t: [
  c => ['namorado', 'noivo', 'conjuge'].includes(c.p.rel) && `Você e ${F(c.p)} riram lembrando do bilhete da escola, aquele do "[ ] sim [ ] não". ${F(c.p)} ainda guarda o papel numa caixinha.`,
  c => !['namorado', 'noivo', 'conjuge'].includes(c.p.rel) && `Você encontrou ${F(c.p)}, sua paixonite da escola, na fila da lotérica. ${Ele(c.p)} não lembrava do bilhete. Você lembrava de cada palavra, inclusive das erradas.`
] });
eco({ id: 'ph_eco_valentao', f: 'k_bullying_vitima', de: 10, min: 25, max: 70, icon: '🛒', t: [
  () => 'Você encontrou no mercado quem te infernizava na escola. A pessoa estava careca, cansada e te pediu licença com toda a educação. Justiça poética, em promoção.',
  () => predio(B.G) && 'Numa reunião de condomínio, você reconheceu quem roubava seu lanche na escola. A pessoa não te reconheceu. Você votou contra todas as propostas dela, só por esporte.'
] });
eco({ id: 'ph_eco_heroi', f: 'k_enfrentou_valentao', de: 8, min: 20, icon: '🦸', t: [
  () => `Um desconhecido te parou na rua: "Você não é quem enfrentou o valentão na escola? Eu era da sala do lado. Você foi ${g('meu herói', 'minha heroína')}". Você passou o dia inteiro se sentindo mais ${g('alto', 'alta')}.`
] });
eco({ id: 'ph_eco_foodtruck', f: 'a_foodtruck', de: 4, ate: 25, icon: '🚚', t: [
  c => c.v === 'sucesso' && `Até hoje te param na rua pra perguntar da coxinha de feijoada do food truck. Você responde com o orgulho de quem inventou a roda, só que frita.`,
  c => c.v === 'falido' && 'Você viu um food truck à venda num anúncio e sentiu um arrepio na espinha. Passou rápido, como quem passa por um ex.',
  c => c.v === 'feira' && 'Na feira do bairro, perguntaram se a coxinha de feijoada ainda volta. Você disse "quem sabe" com ar de mistério.'
] });
eco({ id: 'ph_eco_et', f: 'a_abduzido', de: 5, icon: '👽', t: [
  () => `Você viu um documentário sobre discos voadores e reconheceu o biscoito servido na nave. Ninguém entendeu por que você pausou e ficou emocionad${o()}.`,
  () => 'Toda vez que alguém fala de alienígena no almoço, você muda de assunto com o sorriso de quem sabe demais.'
] });
eco({ id: 'ph_eco_churrasco', f: 'a_mestre_churrasco', de: 3, ate: 30, icon: '🍖', t: [
  () => 'Desde aquela picanha lendária, a churrasqueira de qualquer festa da família é sua por direito. Você chega, cumprimenta e já pega o espeto.',
  () => 'Um primo tentou assumir a churrasqueira num aniversário. Os tios olharam pra você em silêncio. Ele devolveu o espeto.'
] });
eco({ id: 'ph_eco_concurso', f: 'ya_concurseiro', de: 6, ate: 35, icon: '📚', t: [
  () => B.flag('servidor') && 'Você achou a apostila de duas mil páginas do concurso no fundo do armário. Hoje ela é peso de porta e testemunha do seu cargo público.',
  () => !B.flag('servidor') && 'Você achou a apostila do concurso intacta no armário, com o marca-texto parado na página 41. Ela te olhou. Você fechou o armário.'
] });
eco({ id: 'ph_eco_tatuagem', f: 'a_tatuagem', de: 6, ate: 40, icon: '🖋️', ctx: (G, b) => { const id = b.snap && b.snap.p; const p = id ? G.npcs.find(x => x.id === id) : null; return { p }; }, t: [
  c => c.v === 'mandarim' && 'Num restaurante chinês, o garçom leu sua tatuagem em voz alta e trouxe um frango xadrez sem você pedir. Você comeu, por coerência.',
  c => c.v === 'nome' && c.p && c.p.alive && ['namorado', 'noivo', 'conjuge'].includes(c.p.rel) && `A tatuagem com o nome de ${F(c.p)} já desbotou um pouco. O amor, nem tanto.`,
  c => c.v === 'nome' && !(c.p && c.p.alive && ['namorado', 'noivo', 'conjuge'].includes(c.p.rel)) && 'A tatuagem com o nome de um amor antigo virou, depois de uma visita ao tatuador, um cacto muito bem desenhado.',
  c => c.v === 'mini' && 'O raminho de alecrim no pulso já faz parte de você. Às vezes você cheira o pulso por reflexo, e ele continua sem cheiro de nada.'
] });
eco({ id: 'ph_eco_mochilao', f: 'a_mochilao', de: 10, ate: 45, icon: '🎒', t: [
  () => `Apareceu nas lembranças do celular uma foto do mochilão pela América do Sul: você mais magr${o()}, mais queimad${o()} de sol e mais feliz. Ficou um tempão olhando.`,
  () => 'Você achou na gaveta o gorro de lã comprado no mochilão. Ainda tem cheiro de ônibus de vinte horas e de liberdade.'
] });
eco({ id: 'ph_eco_europa', f: 'a_europa', de: 8, ate: 45, icon: '🧲', t: [
  () => 'O ímã da Torre Eiffel continua na geladeira. Já sobreviveu a duas geladeiras e a todas as faxinas.',
  () => 'Uma mala igualzinha à sua passou na esteira do aeroporto e você teve um flashback da viagem pra Europa. Abraçou a sua mala com mais força.'
] });
eco({ id: 'ph_eco_mesario', f: 'a_mesario', de: 2, ate: 30, icon: '🗳️', cond: G => G.year % 2 === 0, t: [
  () => `Você foi convocad${o()} de novo pra ser mesári${o()}. Na fila, o senhor que tentou votar com o cartão da farmácia acenou pra você. Ele lembrava.`,
  () => 'Ano de eleição: você explicou pra fila inteira como funciona a seção eleitoral, com a autoridade de quem já passou doze horas lá dentro.'
] });
eco({ id: 'ph_eco_robo', f: 'k_feira_vencedor', min: 22, icon: '🤖', ctx: () => ({ m: mae() }), t: [
  c => c.m && 'Sua mãe ainda guarda o robô de lata de leite da feira de ciências na estante da sala e apresenta pras visitas como "a primeira invenção da família".',
  c => !c.m && 'Você achou o robô de lata de leite da feira de ciências numa caixa velha. Trocou as pilhas e ele andou dois metros, como no grande dia.'
] });
eco({ id: 'ph_eco_banda', f: 'k_banda', min: 25, icon: '🎸', t: [
  c => c.v !== 'empresario' && 'A banda da escola ressuscitou no grupo do ZapZap pra "um último show". Ninguém lembrava a letra inteira, e foi lindo mesmo assim.',
  c => c.v === 'empresario' && `Um ex-integrante da banda da escola te ligou: "Você ainda é ${g('o nosso empresário', 'a nossa empresária')}?". Você disse que sim, por princípio.`
] });
eco({ id: 'ph_eco_gremio', f: 'k_gremio', min: 28, icon: '🏫', t: [
  () => 'Você contou pela vigésima vez que foi presidente do grêmio. Os amigos já sabem de cor o seu slogan e a promessa da cantina.'
] });
eco({ id: 'ph_eco_pato_amigo', f: 'a_pato_amigo', de: 2, ate: 8, icon: '🦆', cond: G => { const s = st(G).fx.a_pato_amigo; return !s || s.c === G.city; }, t: [
  () => 'O pato do parque ainda te reconhece. Vem te buscar no portão e te escolta até o banco, esperando o pão.'
] });
eco({ id: 'ph_eco_pato_inimigo', f: 'a_pato_inimigo', de: 2, ate: 8, icon: '🦆', cond: G => { const s = st(G).fx.a_pato_inimigo; return !s || s.c === G.city; }, t: [
  () => 'Você voltou ao parque depois de anos. O pato estava lá. Ele lembrou. Você também. Os dois recuaram devagar.'
] });
eco({ id: 'ph_eco_fossil', f: 'a_fossil', de: 5, ate: 40, icon: '🦖', t: [
  () => `O museu da cidade te convidou pra inauguração da nova sala do "${B.G.me.last || B.G.me.first}saurus". Você foi de roupa nova e explicou o fóssil pra uma excursão inteira de escola.`
] });
eco({ id: 'ph_eco_noel', f: 'k_noel_desmascarado', min: 25, icon: '🎅', ctx: () => { const x = one(B.npcs(['filho', 'sobrinho', 'neto']).filter(p => p.age >= 3 && p.age <= 9)); return x ? { x } : null; }, t: [
  c => `Você se vestiu de Papai Noel pr${op(c.x)} ${F(c.x)} e prendeu a barba com três camadas de fita. Ninguém nesta família vai passar pelo que você passou com o tio Valdir.`
] });
eco({ id: 'ph_eco_album', f: 'k_album_completo', min: 28, icon: '📒', t: [
  () => `Você achou no maleiro o álbum de figurinhas completo da infância. Um colecionador ofereceu ${R$(P(num(800, 2500)))} e você respondeu que não está à venda. Nunca vai estar.`
] });
eco({ id: 'ph_eco_aparelho', f: 'tn_aparelho', de: 10, ate: 35, icon: '😁', t: [
  () => 'Você sorriu numa foto e lembrou dos anos de aparelho, de cada pão preso e de cada borrachinha voando na sala de aula. A que acertou a professora nunca foi esclarecida.',
  () => 'Você achou a contenção do aparelho numa gaveta, dentro da caixinha azul. Tentou pôr. Os dentes tinham seguido a vida deles.'
] });
eco({ id: 'ph_eco_receita', f: 'ya_receitas', de: 4, ate: 40, icon: '🍮', ctx: () => ({ v2: one(B.npcs('avo').filter(p => p.g === 'f')) }), t: [
  c => !c.v2 && 'Você fez o pudim pela receita que anotou da sua avó. "O olho" é uma medida que só se aprende errando. Ficou quase igual ao dela; o "quase" é a saudade.',
  c => c.v2 && `Você fez o pudim pela receita anotada e levou pra sua avó ${F(c.v2)} provar. Ela disse que faltou "o olho". Você vai tentar de novo.`
] });
eco({ id: 'ph_eco_medalha', f: 'a_corredor', de: 5, ate: 30, icon: '🏅', t: [
  () => 'A medalha dos 10 km continua pendurada na sala. Hoje você só corre atrás de ônibus, mas com uma técnica impecável.'
] });
eco({ id: 'ph_eco_vereador', f: 'a_vereador', de: 6, ate: 40, icon: '🏛️', t: [
  () => `Uma senhora te parou na feira: "Você não foi ${g('vereador', 'vereadora')}? O buraco da minha rua continua lá". Você prometeu ver isso. De novo.`
] });
eco({ id: 'ph_eco_assalto', f: 'a_assaltado', de: 4, ate: 20, icon: '📱', t: [
  () => 'Você ainda segura o celular com as duas mãos quando passa por aquela esquina. O corpo lembra, mesmo quando a cabeça finge que esqueceu.'
] });
eco({ id: 'ph_eco_pedido', f: 'a_pedido_publico', de: 8, ate: 40, icon: '💍', ctx: (G, b) => { const id = b.snap && b.snap.p; const p = id ? G.npcs.find(x => x.id === id) : null; return p && p.alive && ['noivo', 'conjuge'].includes(p.rel) ? { p } : null; }, t: [
  c => `O vídeo do pedido de casamento em público apareceu nas lembranças do celular. ${F(c.p)} assistiu três vezes e se emocionou nas três.`
] });
eco({ id: 'ph_eco_dce', f: 'sc_dce', de: 8, ate: 40, icon: '☕', t: [
  () => 'Você passou na frente da faculdade e viu a cafeteira que conseguiu como presidente do DCE. Ainda funciona, mais ou menos, igual às suas promessas de campanha.'
] });
eco({ id: 'ph_eco_artigo', f: 'sc_artigo', de: 3, ate: 30, icon: '📄', t: [
  () => 'Seu artigo científico da faculdade foi citado por alguém. Uma vez. Você imprimiu a citação e colou na geladeira.'
] });
eco({ id: 'ph_eco_peneira', f: 'k_peneira', min: 28, icon: '⚽', cond: G => !(G.career && G.career.fb && G.career.fb.stage === 'pro'), t: [
  () => 'No futebol de domingo, você contou de novo que passou na peneira do Bobo FC. Os amigos já sabem o placar, o nome do técnico e a cor do boné dele.'
] });
eco({ id: 'ph_eco_viral', f: 'k_viral', min: 22, icon: '📹', t: [
  () => 'Seu vídeo viral de criança reapareceu numa página de nostalgia. Nos comentários: "que fim levou essa criança?". Essa criança está pagando boleto.'
] });
eco({ id: 'ph_eco_hidro', f: 'a_hidro', de: 2, ate: 15, icon: '🏊', t: [
  () => 'O macarrão de piscina com seu nome escrito continua na hidroginástica. Quando você falta, ninguém tem coragem de usar.'
] });
eco({ id: 'ph_eco_excursao', f: 'a_excursao', de: 2, ate: 15, icon: '🚌', t: [
  () => 'O motorista da excursão te reconheceu na rodoviária e puxou o primeiro verso de "Saudade de Rodoviária". Você completou o refrão sem hesitar.'
] });
eco({ id: 'ph_eco_recorde', f: 'worldRecord', de: 1, ate: 10, icon: '🏃', t: [
  () => 'Seu recorde da maratona na categoria 90+ continua de pé. Você pede pra alguém conferir na internet toda semana, "só por curiosidade".'
] });
eco({ id: 'ph_eco_paraquedas', f: 'skydive', de: 1, ate: 10, icon: '🪂', t: [
  () => 'Você mostrou o vídeo do salto de paraquedas pro médico. Ele assistiu, sorriu e pediu, por favor, que você parasse de mostrar o vídeo e tomasse o remédio da pressão.'
] });
eco({ id: 'ph_eco_karaoke', f: 'a_karaoke_meme', de: 2, ate: 20, icon: '🎤', t: [
  () => 'Alguém mandou no grupo uma figurinha muito engraçada. Era você, desafinando no karaokê. Ela já foi usada por gente que você nem conhece.'
] });
eco({ id: 'ph_eco_bigode', f: 'k_amigo_imaginario', min: 22, icon: '👨', ctx: () => { const m = mae(); return m ? { m } : null; }, t: [
  () => 'Sua mãe perguntou, rindo, como vai o Seu Bigode. Você respondeu que ele se aposentou e foi morar no litoral.'
] });
eco({ id: 'ph_eco_monstro', f: 'k_monstro_amigo', min: 25, icon: '🛏️', t: [
  () => 'Você ainda dorme com os pés debaixo do cobertor. O acordo com o monstro do armário continua valendo, e você não é de quebrar acordo.'
] });
eco({ id: 'ph_eco_ondas', f: 'k_7ondas', de: 12, min: 20, icon: '🌊', t: [
  () => 'Na virada do ano, você lembrou de quando pulava sete ondinhas de mão dada com a família. Fez sete pedidos em silêncio, por via das dúvidas.'
] });
// ---------- desfechos do que a infância prometeu (as marcas lt_ são postas em kids.js, teen.js e school2.js) ----------
eco({ id: 'ph_eco_dente', f: 'lt_dente', de: 22, ate: 50, icon: '🦷', t: [
  c => `Na arrumação, abriram a caixinha de recordação e gritaram. Era o seu dente de leite, guardado há ${c.n} anos. Você explicou, e gritaram de novo.`
] });
eco({ id: 'ph_eco_juninho', f: 'lt_juninho', de: 18, icon: '🦷', t: [
  () => 'O dentista novo olhou a sua ficha e ficou em silêncio. Era o Juninho. Na estante do consultório, num vidrinho com etiqueta, está o primeiro dente que ele comprou na vida.'
] });
eco({ id: 'ph_eco_macarrao', f: 'lt_macarrao', de: 12, min: 22, p: 0.4, icon: '💐', cond: () => !!B.spouse(), ctx: () => { const m = mae(), p = B.spouse(); return m && p ? { m, p } : null; }, t: [
  c => `Sua mãe cumpriu o que prometeu: levou o cartão de macarrão do Dia das Mães para ${F(c.p)} ver. Faltam três macarrões. Ela sabe quais.`,
  c => `Sua mãe esperou o almoço em família e mostrou a ${F(c.p)} o cartão de macarrão que você fez aos ${c.a0} anos. Está plastificado.`
] });
eco({ id: 'ph_eco_rosas', f: 'lt_rosas', de: 8, min: 16, icon: '🌹', t: [
  () => 'Dona Cotinha te parou no portão e entregou uma muda de roseira. "Pra você não precisar mais pegar da minha." Ela sabia desde aquele Dia das Mães.'
] });
eco({ id: 'ph_eco_caipira', f: 'lt_caipira', de: 7, ate: 45, min: 14, icon: '🌽', t: [
  c => `Como prometido, a foto do seu casamento caipira apareceu no bolo de aniversário, em papel de arroz. Você tinha ${c.a0} anos e um bigode de rolha. Ninguém quis comer o padre.`.replace('um bigode de rolha', B.g('um bigode de rolha', 'um véu de cortina')),
  c => `A foto do casamento caipira voltou no seu aniversário de ${c.a} anos. Alguém perguntou se vocês ainda estavam juntos.`
] });
eco({ id: 'ph_eco_novo', f: 'lt_novo', de: 12, min: 20, icon: '🥪', t: [
  c => `Primeiro dia de um curso, e você comendo sem companhia no intervalo. Uma pessoa puxou a cadeira e perguntou do que era o lanche. Você lembrou de um recreio de ${c.n} anos atrás e dividiu ao meio.`
] });
eco({ id: 'ph_eco_guardou', f: 'lt_guardou', de: 6, ate: 30, min: 18, p: 0.5, icon: '💵', ctx: () => { const m = mae(); return m ? { m, v: P(num(40, 120)) } : null; }, fx: (G, c) => { B.money(c.v); B.bond(c.m, 4); }, t: [
  c => `Sua mãe te entregou um envelope com ${R$(c.v)} e o seu nome. Era o dinheirinho que ela tinha pegado "pra guardar pra você" quando você tinha ${c.a0} anos. Estava guardado.`
] });
eco({ id: 'ph_eco_pimenta', f: 'lt_pimenta', de: 12, min: 22, icon: '🌶️', t: [
  () => 'Abriu na cidade uma lanchonete famosa por um sanduíche de pimenta. Na parede, a história do dono: tudo começou com um lanche que ele roubou na escola. Você pediu desconto.'
] });
eco({ id: 'ph_eco_bola', f: 'lt_bola', de: 5, min: 14, icon: '⚽', t: [
  c => `Dona Cotinha apareceu com uma bola murcha debaixo do braço. "Isto é seu." Ela esperou ${c.n} anos alguém tocar a campainha e cansou.`
] });
eco({ id: 'ph_eco_tiaguinho', f: 'lt_tiaguinho', de: 12, min: 20, icon: '🪟', t: [
  () => 'Você chamou um vidraceiro e veio o Tiaguinho. Ele contou que pegou gosto pela coisa no dia em que varreu os cacos da Dona Cotinha. "E nem fui eu." Você pagou à vista e ofereceu café.'
] });
eco({ id: 'ph_eco_pipa', f: 'lt_pipa', de: 7, ate: 40, min: 16, icon: '🪁', cond: G => G.country === 'BR', t: [
  c => `A companhia de luz trocou a fiação da rua da sua infância. O eletricista desceu do poste com um pedaço de papel de seda e perguntou se era de alguém. Você disse que sim, depois de ${c.n} anos.`
] });
eco({ id: 'ph_eco_celular', f: 'lt_celular', de: 1, ate: 6, p: 0.5, min: 13, max: 23, icon: '📵', t: [
  () => 'A menina que perdeu o celular no seu lugar veio cobrar: três semanas carregando a mochila dela. Era justo. Ela pôs o toque do Pintinho Bobinho para você andar no ritmo.'
] });
eco({ id: 'ph_eco_carteira', f: 'lt_carteira', de: 6, min: 22, icon: '👛', t: [
  () => 'Você perdeu a carteira num domingo. Na segunda, um adolescente tocou a campainha com ela na mão e o dinheiro contado. Você disse "valeu", fechou a porta, abriu de novo e disse "valeu mesmo".'
] });
eco({ id: 'ph_eco_fiado', f: 'lt_fiado', de: 5, ate: 40, min: 18, icon: '🧾', ctx: () => (B.canPay(P(35)) ? {} : null), fx: () => { B.pay(P(35)); }, t: [
  c => `O dono da cantina da escola te reconheceu na rua e tirou do bolso o mesmo caderninho. Você pagou as coxinhas de ${c.n} anos atrás. Ele riscou o seu nome e a estrelinha.`
] });
eco({ id: 'ph_eco_figconf', f: 'lt_figconf', de: 6, min: 17, icon: '🃏', t: [
  () => 'A diretora se aposentou e mandou entregar uma caixa na sua casa. Dentro, as figurinhas confiscadas e um bilhete: "Fim do ano, como combinado."'
] });
eco({ id: 'ph_eco_agenda', f: 'lt_agenda', de: 15, ate: 45, icon: '📒', t: [
  c => `Na mudança de um armário, caiu a agenda que você "perdeu" há ${c.n} anos. O bilhete da professora ainda está lá, sem assinatura. Você assinou, com data de hoje.`
] });
eco({ id: 'ph_eco_livro', f: 'lt_livro', de: 6, min: 20, icon: '📗', t: [
  () => 'Circulou na internet a foto de um livro didático todo rabiscado nas margens. "Quem escreveu isso me salvou na página 84." A letra era a sua.'
] });
eco({ id: 'ph_eco_osvaldo', f: 'lt_osvaldo', de: 3, ate: 15, min: 17, icon: '♟️', t: [
  () => 'Seu Osvaldo ganhou a revanche de xadrez, depois de anos de domingos. Levantou, apertou a sua mão, guardou o tabuleiro e disse que agora podia começar a jogar por gosto.'
] });
eco({ id: 'ph_eco_recusados', f: 'lt_recusados', de: 8, min: 22, icon: '😎', t: [
  () => '"Os Recusados" marcaram reencontro no banco da praça. Apareceram onze. Um dos onze era da panelinha e pediu, com jeito, para entrar.'
] });
eco({ id: 'ph_eco_pijama', f: 'lt_pijama', de: 7, min: 22, icon: '🖊️', t: [
  c => `As 37 fotos da noite do pijama voltaram ao grupo: você dormindo, de bigode de caneta, aos ${c.a0} anos. Alguém fez uma camiseta. Ficou boa, e isso é o pior.`
] });
eco({ id: 'ph_eco_creuza', f: 'lt_creuza', de: 2, ate: 20, icon: '💠', t: [
  c => `Dona Creuza, do Pix errado de ${c.n} anos atrás, continua te mandando parabéns todo aniversário. Neste ano veio com foto do bolo que ela fez, para ela, em sua homenagem.`
] });
eco({ id: 'ph_eco_vaso', f: 'lt_vaso', de: 6, min: 20, icon: '🏺', ctx: () => { const p = one(B.npcs('irmao').filter(x => x.age >= 16)); return p ? { p } : null; }, t: [
  c => `${F(c.p)} confessou no almoço de família, sem ninguém perguntar, quem quebrou o vaso da sala. O vaso estava ali na estante. Era outro, igual, comprado no dia seguinte por quem você sabe.`
] });
eco({ id: 'ph_eco_medalha_mat', f: 'k_medalha_mat', de: 8, min: 20, icon: '🥇', t: [
  () => 'A faixa da sua medalha de matemática, com o seu nome escrito errado, ainda existe: hoje cobre a caixa-d’água da escola. De longe, dá para ler a conta.'
] });
eco({ id: 'ph_eco_enem_portao', f: 'k_enem_atrasado', de: 1, ate: 12, max: 32, icon: '🚪', t: [
  () => 'Dia de ENEM. O jornal reprisou os atrasados históricos, e lá estava você, de mochila aberta, a três passos do portão. O porteiro também é o mesmo. Ele acenou para a câmera.'
] });
eco({ id: 'ph_eco_canal', f: 'k_canal', de: 6, min: 20, icon: '📹', t: [
  () => 'O BoboTube avisou que o seu canal da adolescência ganhou um inscrito. Você foi ver quem era e acabou assistindo a tudo, com a mão na frente do rosto.'
] });
eco({ id: 'ph_eco_mascote', f: 'lt_mascote', de: 12, min: 18, icon: '🐹', t: [
  () => 'A creche fez aniversário e expôs os caderninhos do hamster. No seu, ele conheceu um astronauta. Uma mãe perguntou à professora se dava para verificar.'
] });
eco({ id: 'ph_eco_poste', f: 'lt_poste', de: 2, ate: 25, min: 15, icon: '👓', t: [
  () => 'Você finalmente pôs os óculos que recusou na adolescência e descobriu que as árvores têm folhas separadas. Na volta, pediu desculpa ao poste.'
] });
eco({ id: 'ph_eco_lanterna', f: 'if_lant', de: 12, min: 18, p: 0.12, icon: '🔦', t: [
  c => `Numa gaveta, você achou a lanterna que emprestou a ${c.v}, da sua infância, para uma viagem. Estava com pilha nova.`
] });
eco({ id: 'ph_eco_caixinha', f: 'if_cx', de: 14, min: 20, p: 0.12, icon: '📦', t: [
  () => 'Você abriu a caixinha de fósforo da infância: a pedra bonita, a tampinha e a bolinha de gude estão lá. O dente sumiu. Você contou os da boca, por via das dúvidas.'
] });
eco({ id: 'ph_eco_tcc', f: 'uv_tcc', de: 8, ate: 40, min: 28, p: 0.2, icon: '📑', t: [
  c => `Citaram o seu TCC, "${c.v}", num trabalho de outra faculdade. Foi a página 37. Você foi conferir a página 37: é a dos agradecimentos.`
] });
eco({ id: 'ph_eco_rep', f: 'sc_rep', de: 8, min: 27, p: 0.12, icon: '🏚️', t: [
  c => `Você passou em frente à república ${c.v}. Tem roupa no varal e alguém tocando violão mal na janela. Pode ser o mesmo violão.`
] });
eco({ id: 'ph_eco_nonato', f: 'ya_ze_aliado', de: 4, ate: 25, min: 24, p: 0.12, icon: '☕', t: [
  () => 'Seu Nonato, o porteiro dos cafezinhos, se aposentou. Deixou na portaria um envelope com o seu nome. Dentro tinha uma cópia da sua chave, que você nunca deu a ele.'
] });
eco({ id: 'ph_eco_largou', f: 'ya_largou_emprego', de: 3, ate: 25, min: 24, p: 0.12, icon: '🪑', t: [
  c => `Faz ${B.anos(c.n)} que você largou aquele emprego de repente. Um ex-colega contou que a sua cadeira continua lá, com o seu casaco no encosto. Todo mundo achava que você tinha ido almoçar.`
] });
const VOC = {
  saude: 'O esqueleto de plástico da feira de profissões ainda está na sua antiga escola. Perdeu uma costela e ganhou um cachecol.',
  tec: 'Acharam na escola o banner que você derrubou na feira de profissões. Tem a marca do seu tênis bem em cima da palavra "futuro".',
  direito: 'No bolso da calça da escola ainda estava uma das balas da feira de profissões. O papel grudou. O direito a ela, segundo você, já prescreveu.',
  artes: 'O vaso que você fez na feira de profissões apareceu numa foto de jornal, na sala da expositora. A legenda diz: "Pato, autor desconhecido".'
};
eco({ id: 'ph_eco_voc', f: 'sc_vocacao', de: 8, min: 24, p: 0.12, icon: '🧭', cond: G => !!VOC[G.flags.sc_vocacao], t: [c => VOC[c.v] || VOC.saude] });
eco({ id: 'ph_eco_monitor', f: 'sc_monitor', de: 5, min: 26, p: 0.12, icon: '🧑‍🏫', cond: G => typeof G.flags.sc_monitor === 'string', t: [
  c => `Na fila do mercado, alguém te agradeceu por ter passado em ${c.v}. Você deu aquela monitoria há ${B.anos(c.n)} e já não sabe a matéria. Os dois fingiram que sabiam.`
] });
const ATL = {
  time: c => `O time da Atlética se reuniu, ${B.anos(c.n)} depois. A sua camiseta passou pela cabeça e parou nos ombros. O jogo teve quatro tempos de dez minutos e cinco de água.`,
  bateria: () => 'Numa festa de casamento, faltou gente no tamborim, e você contou que tocou na bateria da faculdade. Devolveu o instrumento na segunda música, por aclamação.',
  loja: () => 'Numa feira de usados, você achou uma das canecas da Atlética que vendia na faculdade. Custava o dobro. Você pediu desconto e contou por quê. Não ganhou.'
};
eco({ id: 'ph_eco_atletica', f: 'sc_atletica', de: 7, min: 27, p: 0.12, icon: '🏆', cond: G => !!ATL[G.flags.sc_atletica], t: [c => (ATL[c.v] || ATL.loja)(c)] });
eco({ id: 'ph_eco_apelido', f: 'sc_apelido', de: 8, min: 24, p: 0.12, icon: '📛', cond: G => typeof G.flags.sc_apelido === 'string', t: [
  c => `Numa sala de espera, chamaram "${c.v}!" e você levantou a cabeça, ${B.anos(c.n)} depois da escola. Era com outra pessoa. Vocês se olharam com respeito.`
] });
eco({ id: 'ph_eco_grupo', f: 'sc_grupo', de: 6, min: 22, p: 0.12, icon: '📄', cond: G => G.flags.sc_grupo === 'nomes', t: [
  () => 'Um dos três nomes que você pôs na capa daquele trabalho em grupo te pediu uma carta de recomendação. Escreveu que vocês "sempre trabalharam muito bem em equipe".'
] });
// promessas e brigas que ficaram no ar: aqui elas acabam
const fecha = d => { eco(d); const e = B.EVENTS.find(x => x.id === d.id); if (e) e.chain = true; }; // desfecho não disputa vaga com linha de enchimento
const daMarca = k => G => { const p = B.npc(G.flags[k]); return p && p.alive ? { p } : null; };
fecha({ id: 'ph_eco_visita', f: 'a_promessa_visita', de: 3, p: 0.4, icon: '🧳', ctx: daMarca('a_promessa_visita'), fx: (G, c) => { B.bond(c.p, 8); B.stat('hap', 3); }, t: [
  c => `${F(c.p)} cansou de esperar a sua visita e veio te ver. Ficou nove dias. No portão, prometeu voltar “ano que vem”.`
] });
fecha({ id: 'ph_eco_leao', f: 'a_sonegou', de: 2, p: 0.4, icon: '🦁', t: [
  () => 'Chegou uma carta da Receita. Você lembrou daquela renda “esquecida” e passou o fim de semana sem abrir. Era uma restituição. Não pagava o estacionamento.',
  c => `${B.cap(B.anos(c.n))} depois daquela renda “esquecida”, você declarou tudo, até a rifa da igreja. O contador perguntou se estava tudo bem em casa.`
] });
fecha({ id: 'ph_eco_som', f: 'a_vizinho_inimigo', de: 4, p: 0.4, icon: '🔊', t: [
  () => 'Você cruzou no mercado com o vizinho daquela guerra do som. Ele está usando aparelho auditivo. Vocês se cumprimentaram aos gritos e ficou por isso mesmo.'
] });
fecha({ id: 'ph_eco_racha', f: 'a_familia_rachada', de: 1, p: 0.5, icon: '🎄', t: [
  () => 'Os dois grupos de zap da família voltaram a ser um só, porque ninguém sabia quem ia levar a maionese no Natal. O pedido de desculpa veio em figurinha.'
] });
fecha({ id: 'ph_eco_calote', f: 'a_calote', de: 3, p: 0.4, icon: '🤝', ctx: daMarca('a_calote'), t: [
  c => `${F(c.p)}, que te deve dinheiro há ${B.anos(c.n)}, postou uma foto na praia com a frase “a vida é agora”. Você curtiu. Foi a cobrança mais dura que conseguiu fazer.`
] });
fecha({ id: 'ph_eco_naocanada', f: 'a_par_imaginario', de: 2, p: 0.4, icon: '🍁', ctx: () => ({ par: B.partner() }), t: [
  c => c.par && c.par.alive && `Você levou ${F(c.par)} ao almoço da família. Uma tia te puxou num canto e perguntou como o Canadá tinha recebido a notícia.`,
  c => !c.par && 'A família concluiu sozinha que você e o Canadá terminaram. Teve bolo de consolação. Você aceitou o segundo pedaço.'
] });
fecha({ id: 'ph_eco_senha', f: 'rz_sem_firma', de: 4, p: 0.4, icon: '🎫', t: [
  () => 'Pediram num balcão aquele documento que você desistiu de tirar. Você mostrou a senha do cartório, ainda na carteira. A moça do balcão tirou os óculos, em respeito.'
] });
fecha({ id: 'ph_eco_fogueira', f: 'tn_acamp', de: 3, min: 18, p: 0.4, icon: '🔥', cond: G => G.flags.tn_acamp === 'romance' && G.evDone.tn_acampamento_2 == null, ctx: daMarca('tn_acamp_npc'), t: [
  c => `O próximo verão do Acampamento Bobo Feliz nunca veio. ${F(c.p)} te achou no Bobogram, ${B.anos(c.n)} depois. A foto do perfil ainda era a fogueira.`
] });
fecha({ id: 'ph_eco_toalha', f: 'tn_tattoo', de: 3, min: 22, p: 0.4, icon: '🖋️', cond: G => G.flags.tn_tattoo === 'escondida' && G.evDone.tn_tattoo_2 == null, ctx: () => { const m = mae(); return m ? { m } : null; }, t: [
  c => `Na praia, sua mãe olhou para a tatuagem que você escondeu por ${B.anos(c.n)} e disse que sabia desde a primeira semana. Era ela que lavava as toalhas.`
] });
eco({ id: 'ph_eco_comissao', f: 'sc_comissao', de: 5, min: 23, p: 0.12, icon: '🎊', t: [
  () => 'O bufê da sua formatura do colégio ainda te manda feliz aniversário. É o único contato que sobrou da comissão, e nunca atrasou.'
] });
eco({ id: 'ph_eco_fskip', f: 'sc_formatura_skip', de: 6, min: 24, p: 0.12, icon: '📸', t: [
  () => 'Postaram a foto da formatura a que você não foi. No meio da turma há um espaço vazio. Marcaram você nele.'
] });
eco({ id: 'ph_eco_simulado', f: 'sc_simulado', de: 8, min: 25, p: 0.12, icon: '📝', cond: G => typeof G.flags.sc_simulado === 'number', t: [
  c => `Você achou o caderno do simulado do ENEM: ${Math.round(c.v)} pontos. Na contracapa tem a lista do que ia comprar com o primeiro salário. O primeiro item é um pula-pula.`
] });
eco({ id: 'ph_eco_inter', f: 'sc_inter', de: 5, min: 27, p: 0.14, icon: '💌', cond: G => !!(G.flags.sc_inter && G.flags.sc_inter.city && G.flags.sc_inter_fim), t: [
  c => `Chegou um cartão-postal de ${c.v.city}, da casa do seu intercâmbio. É a mesma letra e a mesma pergunta de sempre: se você já aprendeu a fechar a janela.`
] });
eco({ id: 'ph_eco_blmesa', f: 'bl_mesa', de: 10, min: 22, p: 0.2, icon: '🪑', t: [
  c => `Trocaram a mesa da cozinha da casa em que você cresceu. Embaixo do pé estava o seu boletim do ${c.v}, dobrado em oito. Segurou a mesa por ${B.anos(c.n - 1)}. A mesa nova balança.`
] });
// sem flag: o tempo de quartel e o diploma pendurado
auto({ id: 'ph_eco_quartel', min: 30, max: 90, p: 0.2, k: 'e', icon: '🪖', cond: G => !!(G.ml && ['baixa', 'licenciado'].includes(G.ml.st) && G.year - (G.ml.y0 || G.year) >= 10), t: [
  () => 'No churrasco, você contou de novo a história do quartel. A cada versão, a marcha fica mais longa e o sargento, mais bravo.',
  () => 'Você ainda dobra as camisetas em quadrados perfeitos, como aprendeu no quartel. Ninguém em casa entende, mas a gaveta agradece.'
] });
auto({ id: 'ph_eco_diploma', min: 30, max: 64, p: 0.15, k: 'e', icon: '🎓',
  cond: G => { const j = G.job, d = j && !j.custom ? B.jobDef(j.id) : null; return (G.edu.level || 0) >= 4 && !!G.edu.major && !!d && ((d.req && d.req.edu) || 0) < 3 && (j.yrs || 0) >= 8; },
  ctx: G => { const m = B.majorDef && B.majorDef(G.edu.major); return m ? { m: m.name } : null; }, t: [
  c => `Seu diploma de ${c.m} continua pendurado na parede, atrás do calendário do trabalho. Às vezes ele te olha; às vezes você olha de volta.`,
  c => `No trabalho, alguém descobriu que você é formad${o()} em ${c.m}. Agora te chamam de "doutor${g('', 'a')}" com uma ironia carinhosa.`
] });

// ======================================================================
// LUTOS — saudade de mãe, pai, cônjuge e irmão nos anos seguintes (1 ou 2 linhas por pessoa)
// ======================================================================
// janelas (anos depois da morte): 1ª linha e 2ª linha; o cônjuge espera um pouco (o popup de viuvez vem antes)
const JAN = { mae: [[1, 3], [4, 15]], pai: [[1, 3], [4, 15]], irmao: [[1, 3], [4, 15]], conjuge: [[2, 4], [5, 15]] };
// no legado, o pai ou a mãe que era o personagem anterior chega sem deathYear: guardamos o ano aqui (sem mexer na pessoa)
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !G || !G.npcs || !old || !old.me) return;
  const p = G.npcs.find(x => !x.alive && (x.rel === 'mae' || x.rel === 'pai') && typeof x.deathYear !== 'number' && x.first === old.me.first);
  if (p && typeof old.year === 'number') { const s = st(G); s.dy = s.dy || {}; s.dy[p.id] = old.year; }
});
const anoMorte = (G, p) => (typeof p.deathYear === 'number' ? p.deathYear : (G.ph && G.ph.dy && typeof G.ph.dy[p.id] === 'number' ? G.ph.dy[p.id] : null));
const alvoLuto = (G, r, passo) => {
  const lu = st(G).lu, [lo, hi] = JAN[r][passo - 1];
  const L = [];
  for (const p of G.npcs) {
    if (p.alive || p.rel !== r || (r === 'pai' && p.away)) continue;
    const y = anoMorte(G, p); if (y == null) continue;
    const n = G.year - y;
    if ((passo === 1 ? lu[p.id] == null : lu[p.id] === 1) && n >= lo && n <= hi && G.me.age - n >= 4) L.push([y, p]); // com idade pra guardar lembranças
  }
  L.sort((a, b) => b[0] - a[0]);
  return L.length ? L[0][1] : null;
};
const LUTO_T = {
  mae: [[
    c => c.a >= 14 && 'Você ainda pega o celular pra ligar pra sua mãe quando acontece alguma coisa boa. No meio do caminho, lembra. Conta pra ela do mesmo jeito, baixinho.',
    c => c.a >= 14 && `Você guardou no celular o último áudio da sua mãe, ${F(c.p)}. Não escuta sempre; só nos dias em que precisa ouvir alguém te chamar daquele jeito.`,
    c => c.a >= 14 && `No caderno de receitas da sua mãe, no meio de um bolo, você achou um bilhete: "não esquecer de ligar ${g('pro', 'pra')} ${B.G.me.first}". Agora ele mora na sua carteira.`,
    c => c.a >= 18 && 'Na feira, você pechinchou o tomate do jeitinho que a sua mãe fazia. O feirante cedeu. Você saiu com o tomate e um nó na garganta.',
    c => c.a < 14 && `Você dorme abraçad${o()} com um casaco da sua mãe. Ainda tem o cheiro dela.`,
    c => c.a < 14 && 'Você guardou numa caixinha o elástico de cabelo da sua mãe e a última lista de compras que ela escreveu. É o seu tesouro.'
  ], [
    () => `Você se pegou repetindo uma frase da sua mãe, com a mesma entonação. Riu sozinh${o()} e ficou com o olho molhado.`,
    c => c.a >= 16 && `Você plantou na janela uma muda da planta favorita da sua mãe, ${F(c.p)}. Ela cresce torta, teimosa e bonita, do jeitinho dela.`,
    () => 'Alguém comentou que você tem o jeito da sua mãe pra contar história. Foi o elogio do ano.'
  ]],
  pai: [[
    c => c.a >= 14 && 'Você usou a caixa de ferramentas velha do seu pai pra consertar uma torneira. A torneira continua pingando, mas você se sentiu mais perto dele.',
    c => c.a >= 14 && 'Num domingo de futebol, você ligou a TV no time do seu pai e torceu por ele. Gritou nos dois gols que ele teria gritado.',
    c => c.a >= 14 && `Você ainda tem no armário uma camisa do seu pai, ${F(c.p)}. Usa nos dias frios e nos dias difíceis.`,
    c => c.a < 14 && 'Você guardou o relógio do seu pai na gaveta da cabeceira. De noite, encosta o ouvido pra escutar o tique-taque.',
    c => c.a < 14 && 'Você aprendeu sozinh' + o() + ' a assobiar a música que o seu pai assobiava. Ficou meio torta, mas é a mesma.'
  ], [
    () => 'Você contou uma piada ruim do seu pai num almoço. Ninguém riu. Você riu por ele, alto, do jeito que ele ria.',
    c => c.a >= 18 && `Seu jeito de dirigir, de assobiar e de reclamar do preço das coisas é igualzinho ao do seu pai, ${F(c.p)}. Você percebeu este ano e não se importou nem um pouco.`,
    () => 'Você achou um bilhete do seu pai dentro de um livro velho. Era uma lista de compras, e você guardou como se fosse uma carta.'
  ]],
  conjuge: [[
    c => `Você ainda arruma o lado da cama ${gp(c.p, "do seu marido", "da sua esposa")}, ${F(c.p)}, todas as manhãs. É o seu jeito de dar bom dia.`,
    c => `Você passou na padaria preferida de ${F(c.p)} e comprou o pão que ${ele(c.p)} gostava. Comeu na praça, ${g('sozinho', 'sozinha')} e acompanhad${o()} ao mesmo tempo.`,
    () => 'No aniversário de casamento, você ouviu a música de vocês duas vezes seguidas. Na segunda, cantou junto.'
  ], [
    c => `Você finalmente arrumou o armário de ${F(c.p)}. Doou quase tudo; ficou com um casaco e com a mania ${dele(c.p)} de deixar as chaves sempre no mesmo lugar.`,
    c => `Você contou pra alguém, rindo, uma história boba de ${F(c.p)}. Foi a primeira vez que a lembrança veio só com o riso.`,
    c => `De vez em quando, você ainda conversa com ${F(c.p)} enquanto rega as plantas. As plantas nunca estiveram tão bonitas.`
  ]],
  irmao: [[
    c => `Você e ${gp(c.p, "seu irmão", "sua irmã")} ${F(c.p)} brigavam pelo controle remoto quando eram crianças. Hoje você deixou a TV no canal favorito ${dele(c.p)} uma tarde inteira.`,
    c => c.a >= 14 && `No grupo da família, ninguém teve coragem de apagar o número ${gp(c.p, "do seu irmão", "da sua irmã")}, ${F(c.p)}. A foto ${dele(c.p)} continua lá, sorrindo pra todo mundo.`,
    c => c.a < 14 && `Você guardou no seu quarto o brinquedo preferido ${gp(c.p, "do seu irmão", "da sua irmã")} ${F(c.p)}. Às vezes brinca com ele do jeito que ${ele(c.p)} brincava.`
  ], [
    c => `Você contou pros amigos uma travessura de infância sua com ${gp(c.p, "o seu irmão", "a sua irmã")} ${F(c.p)}. Contou rindo e, no fim, percebeu que tinha saudade até das brigas.`,
    c => `Você achou uma foto sua com ${gp(c.p, "o seu irmão", "a sua irmã")} ${F(c.p)}, ${pl(c.p, 'os dois', 'as duas')} banguelas, no sofá da casa dos seus pais. Colocou num porta-retrato na sala.`
  ]]
};
for (const r of ['mae', 'pai', 'conjuge', 'irmao']) for (const passo of [1, 2]) {
  const id = `ph_luto_${r}${passo}`;
  ALL.push(id);
  B.ev({
    id, min: 6, max: 130, p: passo === 1 ? 0.45 : 0.15, once: false, icon: '🕯️',
    cond: G => livre(G) && free('l') && !!alvoLuto(G, r, passo),
    setup: G => {
      if (!livre(G) || !free('l')) return null;
      const p = alvoLuto(G, r, passo); if (!p) return null;
      const t = pickT(LUTO_T[r][passo - 1], { p, a: G.me.age });
      return t ? { p, txt: t } : null;
    },
    fx: (G, c) => { spend('l'); st(G).lu[c.p.id] = passo; return c.txt; }
  });
}

// exposto para testes
B.sys = B.sys || {};
B.sys.phases = { ids: ALL, eco: ECO, ecoDef: ECO_DEF, state: st, vagas };
})();
