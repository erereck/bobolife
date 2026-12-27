/* BoboLife — pequenos momentos do diário (flavor): linhas curtas e automáticas que deixam cada ano mais pessoal */
'use strict';
(function () {
const B = window.B;

// ======================================================================
// MOTOR
// Cada grupo vira UM evento automático (fl_<grupo>) que sorteia uma frase
// elegível do grupo. Estado em G.fl:
//   y  = idade da última frase (no máximo 1 frase de flavor por ano)
//   cd = { grupo: idade do último disparo }  (cooldown por grupo)
//   u  = { 'grupo.i': idade }                 (frase já usada nesta vida: não repete)
// ======================================================================
const st = () => {
  const G = B.G;
  if (!G.fl || typeof G.fl !== 'object') G.fl = {};
  const s = G.fl;
  if (!s.cd || typeof s.cd !== 'object') s.cd = {};
  if (!s.u || typeof s.u !== 'object') s.u = {};
  return s;
};
const free = (id, cd) => {
  const s = st(), a = B.age();
  if (s.y === a) return false;
  const l = s.cd[id];
  return l == null || a < l || a - l >= cd;
};
const mark = (id, k) => {
  const s = st(), a = B.age();
  s.y = a; s.cd[id] = a; s.n = (s.n || 0) + 1;
  if (k) s.u[k] = a;
};
// contexto comum: listas embaralhadas para cada frase achar a pessoa certa
const base = G => {
  const ks = B.shuffle(B.kids()), ns = B.shuffle(B.npcs('neto')), ps = B.shuffle(B.npcs('pet')), ir = B.shuffle(B.npcs('irmao').filter(p => p.age < 18 || B.perto(p)));
  const inR = (arr, lo, hi) => arr.find(p => p.age >= lo && p.age <= hi) || null;
  return {
    a: G.me.age,
    kid: (lo = 0, hi = 200) => inR(ks, lo, hi),
    neto: (lo = 0, hi = 200) => inR(ns, lo, hi),
    irmao: (lo = 0, hi = 200) => inR(ir, lo, hi),
    pet: sp => ps.find(p => !sp || [].concat(sp).includes(p.species)) || null
  };
};
const choose = (d, c) => {
  const s = st(), pool = [];
  d.lines.forEach((f, i) => {
    const k = d.id + '.' + i;
    if (s.u[k] != null) return;
    let t = null;
    try { t = f(c); } catch (e) { console.error('flavor ' + k, e); t = null; }
    if (t && typeof t === 'string') pool.push([k, t]);
  });
  if (!pool.length) return null;
  const k = B.fresco ? B.fresco('fl', pool.map(p => p[0])) : B.pick(pool)[0]; // evita a frase que saiu nas últimas vidas
  return pool.find(p => p[0] === k);
};
const mkCtx = (G, d) => {
  const c = base(G);
  if (d.ctx) { const x = d.ctx(G, c); if (!x) return null; if (typeof x === 'object') Object.assign(c, x); }
  return c;
};
const okG = (G, d) => !G.dead && !B.away() && (d.prison ? !!G.prison : !G.prison) && free(d.id, d.cd) && (!d.cond || !!d.cond(G));
const GROUPS = [];
const grp = d => {
  GROUPS.push(d);
  B.ev({
    id: 'fl_' + d.id, min: d.min, max: d.max, p: d.p, once: false, prison: !!d.prison, icon: d.icon || '✨',
    cond: G => okG(G, d),
    setup: G => {
      if (!okG(G, d)) return null; // outro flavor pode ter saído neste mesmo ano
      const c = mkCtx(G, d); if (!c) return null;
      const r = choose(d, c);
      return r ? { t: r[1], k: r[0] } : null;
    },
    fx: (G, c) => { mark(d.id, c.k); return c.t; }
  });
};

// ======================================================================
// AJUDANTES DE TEXTO
// ======================================================================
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
const pl = (p, m, f) => (B.G.me.g === 'f' && p.g === 'f') ? f : m; // plural "você e X"
const low = t => (t && t.length > 1 && t[1] === t[1].toLowerCase()) ? t[0].toLowerCase() + t.slice(1) : t;
const R = v => B.fmt(B.price(v));
const mae = () => B.npcs('mae').find(p => !p.away) || null;
const pai = () => B.npcs('pai').find(p => !p.away) || null;
const umPai = casa => B.pick(B.parents().filter(p => !p.away && !(casa && B.outraCasa(p)))) || null;
const avo = () => B.pick(B.npcs('avo')) || null;
const chefe = () => B.npcs('chefe')[0] || null;
const colega = () => B.pick(B.npcs('colega')) || null;
const tio = () => B.pick(B.npcs('tio').filter(p => p.age >= 25)) || null;
const sogro = () => B.pick(B.npcs('sogro')) || null;
const par = () => { const p = B.partner(); return p && p.age >= 18 ? p : null; };
const moraComPais = G => G.me.age >= 18 && !G.home && !G.rent && B.parents().some(p => !p.away);
// vizinho fixo do sistema Minha casa (home.js): nome e se é prédio
const HMx = () => B.sys && B.sys.home || null;
const PRED_RE = /apart|apto|quitinete|kitnet|flat|cobertura|studio|estúdio|loft/i;
const predioFB = G => { const a = G.home ? (G.assets || []).find(x => x.uid === G.home && x.kind === 'casa') : null; if (a) return ['quitinete', 'apto', 'cobertura'].includes(a.cat) || PRED_RE.test(a.name || ''); return !!(G.rent && PRED_RE.test(G.rent.name || '')); };
const predio = G => { const h = HMx(); return h && h.predio ? !!h.predio(G) : predioFB(G); };
const vizNome = () => { const h = HMx(); return h && h.nbName ? h.nbName() : null; };
const moraSozinho = G => !!(G.home || G.rent) && !B.spouse() && !(B.partner() && B.partner().livesWith) && !B.kids().some(k => k.age < 18);
const nasceu = G => (G.flags && G.flags.tr_born) || null;
const fora = G => { const b = nasceu(G); return !!(b && G.country && G.country !== b); };
const majorId = G => G.edu && G.edu.major;
const majorNome = G => { const m = B.majorDef(majorId(G)); return m ? m.name.replace(/^Técnico em /, '') : null; };

// ======================================================================
// POR FASE DA VIDA
// ======================================================================

// ---------- bebê (0-2): só coisas de bebê ----------
grp({ id: 'bebe', min: 0, max: 2, p: 0.35, cd: 1, icon: '🍼', lines: [
  () => 'Você aprendeu a tirar as meias com os pés. Nenhuma meia sobrevive mais de dez minutos em você.',
  () => 'Você passou uma tarde inteira tentando pegar o próprio reflexo no espelho. Quase conseguiu.',
  () => 'Você fez cocô exatamente um minuto depois de trocarem sua fralda. Timing impecável.',
  () => 'Você descobriu que, se jogar o brinquedo no chão, um adulto pega. Repetiu o experimento umas 300 vezes.',
  () => `Você riu sozinh${o()} de madrugada olhando para o teto. ${B.osPais()} preferem não saber do quê.`,
  () => 'Você dormiu no carrinho, no colo, no carro e no sofá. No berço, jamais.',
  () => 'Você chorou no colo de todas as visitas e parou exatamente quando elas foram embora.',
  () => 'A família tirou umas 4 mil fotos suas. Em todas você está com a mesma cara de batata desconfiada.',
  () => 'Você aprendeu a abrir gavetas. A casa inteira ganhou travas de plástico.',
  () => `Você ficou hipnotizad${o()} por um saco plástico voando durante vinte minutos.`,
  c => c.a >= 1 && 'Você aprendeu a dizer "não" e passou a usar para tudo, inclusive para o que queria.',
  () => `Você bateu palmas para si mesm${o()} toda vez que conseguiu ficar sentad${o()}.`,
  () => 'O pediatra disse que você está "no percentil certinho". ' + B.osPais() + ' comemoraram como gol de final.',
  () => 'Você ganhou um apelido carinhoso que vai te perseguir até os 40 anos.',
  () => 'Seu primeiro dente nasceu e a família fez uma reunião só para olhar.',
  c => c.a >= 1 && 'Você se escondeu atrás da cortina com os pés de fora. Todo mundo fingiu não te achar.',
  () => 'Você descobriu que dá para usar duas chupetas ao mesmo tempo. Um gênio incompreendido.',
  () => 'Seu cabelo nasceu todo espetado para cima. A família jura que é charme.',
  () => `Você descobriu o próprio umbigo e ficou profundamente intrigad${o()}.`,
  () => 'Você teve soluço depois de toda mamada. Cada parente tem uma simpatia diferente para curar.',
  () => 'Você aprendeu a fingir tosse para chamar atenção. Funcionou por uma semana inteira.',
  () => { const m = mae(); return m && `Sua mãe, ${F(m)}, cantou a mesma cantiga umas 900 vezes. Você só dormia com a versão desafinada.`; },
  () => { const p = pai(); return p && `Seu pai, ${F(p)}, fez "aviãozinho" com a colher de papinha. O avião pousou na camisa dele.`; },
  () => { const a = avo(); return a && `${gp(a, 'Seu avô', 'Sua avó')} ${F(a)} jura que você é a cara ${dele(a)} quando era bebê. Não existe uma foto para provar.`; },
  c => { const d = c.pet('Cachorro'); return d && `Você puxou a orelha de ${F(d)} e ${ele(d)} te lambeu a cara inteira. Amizade selada.`; },
  c => { const s = c.irmao(4, 14); return s && `${gp(s, 'Seu irmão', 'Sua irmã')} ${F(s)} passou o ano tentando te ensinar a falar o nome ${dele(s)}. Você só diz "bola".`; }
] });

// ---------- criança (3-11) ----------
grp({ id: 'crianca', min: 3, max: 11, p: 0.2, cd: 2, icon: '🧸', lines: [
  () => 'Você jurou que ia cavar um buraco até o Japão. Chegou a uns 30 centímetros e uma minhoca.',
  () => 'Você descobriu que apertar o botão do elevador dez vezes não faz ele chegar mais rápido. Testou mesmo assim.',
  c => c.a <= 7 && `Quando perguntam o que você vai ser quando crescer, você responde "${B.pick(['dinossauro', g('dono de sorveteria', 'dona de sorveteria'), g('astronauta e cantor', 'astronauta e cantora'), g('super-herói de verdade', 'super-heroína de verdade'), g('bombeiro de gatos', 'bombeira de gatos')])}". Ninguém tem coragem de contrariar.`,
  () => 'Você trocou o lanche inteiro por um adesivo brilhante. Negociação de mestre.',
  c => c.a <= 7 && 'Você decorou a porta da geladeira com 40 desenhos. Ninguém consegue mais abrir sem derrubar um.',
  () => 'Você fez uma "poção mágica" com xampu, pasta de dente e perfume. O banheiro nunca mais foi o mesmo.',
  () => 'Você se recusou a comer qualquer coisa verde. Exceto gelatina de limão.',
  () => 'Você brincou de "o chão é lava" e derrubou um vaso. A lava foi o menor dos problemas.',
  c => c.a <= 7 && 'Você perguntou "por quê?" umas 4.731 vezes este ano. Os adultos pararam de responder lá pela 4.000ª.',
  () => 'Você aprendeu a assobiar. A família aprendeu a se arrepender de ter ensinado.',
  c => c.a >= 6 && 'Você foi para a escola com a camiseta do avesso e, sem querer, lançou moda.',
  c => c.a <= 7 && `Você fingiu que estava dormindo no carro só para ser carregad${o()} até a cama. Funcionou todas as vezes.`,
  () => 'Você guardou uma pedra "mágica" no bolso. Ela foi parar na máquina de lavar e fez barulho de terremoto.',
  () => 'Você jurou que viu um disco voador no quintal. Era um balão de aniversário perdido.',
  c => c.a >= 5 && 'Você inventou uma língua secreta com as crianças da rua. Ela tem quatro palavras, todas sobre biscoito.',
  c => c.a >= 6 && `Você montou uma "loja" na calçada vendendo pedras pintadas. Faturou ${R(3)}, todos de um vizinho com pena.`,
  c => c.a >= 5 && 'Você viu a professora no supermercado e entrou em choque: ela tem vida fora da escola!',
  c => c.a >= 5 && 'Você ganhou uma estrelinha no caderno e mostrou para a família inteira. E para o vizinho. E para o carteiro.',
  c => c.a <= 7 && `Você caiu no sono numa festa de aniversário, deitad${o()} em duas cadeiras juntas.`,
  c => c.a >= 5 && 'Você aprendeu a amarrar o cadarço com a técnica da "orelhinha de coelho". Marco histórico.',
  c => c.a >= 6 && 'Você dormiu na casa de um amigo pela primeira vez e ligou às 23h pedindo para voltar.',
  () => 'Você colecionou tampinhas de garrafa como se fossem barras de ouro.',
  c => c.a >= 6 && 'Você leu em voz alta todas as placas da estrada durante a viagem inteira. Todas.',
  c => c.a <= 7 && 'Você jurou que a lua estava seguindo o carro. Ninguém conseguiu provar o contrário.',
  c => c.a >= 5 && 'Você contou uma piada que inventou. Ela não tinha final, mas você riu por cinco minutos.',
  () => 'Você enterrou um "tesouro" no quintal e esqueceu onde. Era o controle remoto da TV.',
  c => c.a <= 7 && 'Você deu nome para todas as formigas do quintal. A Formiga Joana é a sua favorita.',
  c => c.a <= 7 && 'Você comeu massinha de modelar e garantiu a todos que "não tem gosto de nada".',
  c => c.a >= 6 && 'Você aprendeu a contar até cem e contou tudo da casa: azulejos, degraus e os grãos de arroz do prato.',
  c => { const p = umPai(); return c.a >= 5 && p && p.job && !/Aposentad|Desempregad/.test(p.job) && `Você contou para a turma que ${gp(p, 'seu pai', 'sua mãe')} é agente secret${op(p)}. Na verdade, ${ele(p)} trabalha como ${low(p.job)}.`; },
  c => { const s = c.irmao(2, 17); return s && `Você e ${gp(s, 'seu irmão', 'sua irmã')} ${F(s)} brigaram pelo lugar na janela do carro. A viagem durava dez minutos.`; },
  c => { const s = c.irmao(2, 17); return s && `${gp(s, 'Seu irmão', 'Sua irmã')} ${F(s)} olhou para você "do jeito errado" e você foi correndo contar para um adulto.`; },
  () => { const m = mae(); return m && 'Você descobriu que o "já já" da sua mãe pode durar três horas.'; },
  c => c.a >= 7 && B.G.edu.grade >= 80 && `A professora escreveu "ótim${o()}!" na sua prova e você pediu para emoldurar.`,
  c => c.a >= 7 && B.G.edu.grade < 40 && 'Você escondeu um bilhete da professora no fundo da mochila por um mês. A mochila ainda cheira a culpa.'
] });

// ---------- adolescente (12-17) ----------
grp({ id: 'teen', min: 12, max: 17, p: 0.18, cd: 2, icon: '🎧', lines: [
  () => 'Você tirou 200 selfies para escolher uma foto de perfil. Escolheu a primeira.',
  () => { const m = mae(); return m && `Você descobriu que ${F(m)}, sua mãe, tem perfil no Bobogram e curte tudo seu com três corações. Em público.`; },
  () => 'Quando perguntavam o que você aprendeu na escola, você respondia "nada". Todo dia. O ano inteiro.',
  () => 'Você criou um apelido secreto para cada professor. Alguns são até carinhosos.',
  () => 'Você usou moletom num dia de 34 graus. Questão de estilo, não de clima.',
  () => 'Você aperfeiçoou a arte do suspiro dramático. Usa em resposta a qualquer pedido, inclusive "lava o seu prato".',
  () => 'Você disse que estava "sem fome" no jantar e comeu meia panela de arroz às duas da manhã.',
  () => 'Você gastou a mesada inteira numa capinha de celular e passou o mês sem lanche.',
  () => `Você tomou café pela primeira vez e passou a se considerar adult${o()}.`,
  c => { const s = c.irmao(8, 30); return s && `${gp(s, 'Seu irmão', 'Sua irmã')} ${F(s)} pegou seu celular e leu suas conversas. A guerra fria começou dentro de casa.`; },
  () => 'Você passou meia hora arrumando o cabelo para ir à padaria. Ninguém na padaria reparou.',
  () => 'Você fez uma playlist para cada humor. Você tem 47 humores.',
  () => 'Você jurou que nunca vai ser igual aos seus pais. No mesmo dia, reclamou de uma luz acesa.',
  () => `Você mudou de estilo três vezes no ano: ${g('roqueiro', 'roqueira')}, skatista e "básic${o()}". A família ainda está se adaptando.`,
  () => 'Você descobriu que dormir até meio-dia é um talento natural e merece respeito.',
  () => 'Uma professora disse que você "tem muito potencial". Você ainda não decidiu se foi elogio ou bronca.',
  () => 'Você criou uma página de memes da escola. Tem três seguidores: você e dois robôs.',
  () => 'Você fez um "corte moderno" em casa com a tesoura da cozinha. Agora usa boné o tempo todo.',
  () => 'Você mandou "kkkkkkk" umas mil vezes este ano sem esboçar um único sorriso.',
  () => 'Você desenvolveu uma técnica secreta para olhar o celular sem o professor ver. Ele viu.',
  () => 'Você jurou que ia estudar nas férias. Abriu o livro uma vez, para apoiar o copo.',
  () => { const a = avo(); return a && `Você descobriu que ${gp(a, 'seu avô', 'sua avó')} ${F(a)} digita mais rápido que você. Humilhação geracional.`; },
  () => `Alguém gritou "${B.name(B.me())}!" lá da cozinha. Nome completo: a coisa era séria.`,
  () => 'Você passou o ano inteiro ensaiando um "oi" para alguém da sala. O "oi" ficou para o ano que vem.',
  () => 'Você ficou uma hora no banho e saiu com a solução para todos os problemas do mundo. Esqueceu tudo ao se secar.',
  () => `Você decidiu que vai ser famos${o()}. Ainda não sabe em quê.`,
  () => 'Você aposentou uma das alças da mochila. Uma alça só, como manda a dignidade.',
  () => 'Você passou a responder tudo com "tanto faz". Inclusive "pizza ou lasanha?". Depois reclamou da escolha.',
  c => c.a >= 14 && 'Todo adulto que você encontra pergunta "e aí, vai fazer o quê da vida?". Você responde "dormir".',
  () => 'Você tentou aprender skate por vídeo. Aprendeu a cair de três jeitos diferentes.'
] });

// ---------- jovem adulto (18-29) ----------
grp({ id: 'jovem', min: 18, max: 29, p: 0.13, cd: 2, icon: '🛋️', lines: [
  () => 'O wi-fi caiu e você descobriu que tem uma varanda.',
  () => 'Você comprou um jogo de panelas completo e usou só a frigideira o ano inteiro.',
  () => 'Você tentou dobrar um lençol de elástico. Desistiu e fez uma bola respeitável.',
  () => 'Você passou 40 minutos escolhendo o que assistir e dormiu no trailer.',
  () => `Você fez a declaração do imposto de renda e passou a semana com medo de ser pres${o()} por um centavo errado.`,
  () => 'Você entrou numa loja de roupas e a vendedora perguntou se era presente para algum sobrinho. Doeu.',
  () => 'Você salvou 300 receitas saudáveis e jantou pão com ovo todas as noites.',
  () => `Você ficou genuinamente empolgad${o()} com uma promoção de vassoura. Sinal claro de vida adulta.`,
  () => 'Você descobriu que um e-mail formal exige três rascunhos e uma oração.',
  () => 'Você passou o ano inteiro dizendo "ano que vem eu me organizo".',
  () => 'Você tentou fazer arroz soltinho. Saiu um bloco que dava para construir uma casa.',
  () => 'Você deitou "só vinte minutinhos" às 17h e acordou sem saber que dia era, que ano era e quem era.',
  () => 'Você tem 37 abas abertas no navegador. Todas "importantes". Nenhuma lida.',
  () => `Você ficou orgulhos${o()} de ter um pano de prato favorito.`,
  () => 'Você foi ao mercado com uma lista e voltou com tudo, menos o que estava na lista.',
  () => 'Você perdeu o fone de ouvido dentro da própria cama por três dias.',
  () => 'Você respondeu um áudio de sete minutos com "kkk verdade".',
  () => `Você colocou despertadores para 6h, 6h05, 6h10 e 6h15. Acordou às 7h40, ofendid${o()}.`,
  () => 'Num churrasco, você cuidou da churrasqueira o tempo todo só para não precisar conversar.',
  () => 'Você aprendeu a fazer pão caseiro. Fez uma vez, postou e nunca mais.',
  () => 'Você percebeu que as músicas da sua adolescência já tocam na rádio de "clássicos". Doeu.',
  () => 'Você passou a ler os ingredientes do biscoito como se entendesse alguma coisa.',
  () => `Você trocou a balada de sábado por uma faxina caprichada e ficou estranhamente satisfeit${o()}.`,
  () => 'Você salvou um meme para mandar para alguém e esqueceu para quem. Ele continua lá, esperando.',
  () => 'Você foi a uma festa e passou metade do tempo fazendo carinho no cachorro do dono da casa.',
  () => 'Você pesquisou "como saber se o abacate está maduro" às 23h. A vida adulta é isso.'
] });

// ---------- meia-idade (30-59) ----------
grp({ id: 'meia', min: 30, max: 59, p: 0.11, cd: 2, icon: '☕', lines: [
  () => 'Você passou a ter uma "cadeira favorita". Ninguém senta nela sem pedir.',
  () => 'Você comprou um organizador de gavetas e ficou mais feliz que no próprio aniversário.',
  () => 'Você dormiu de mau jeito e travou o pescoço por uma semana. Dormir agora é esporte radical.',
  () => 'Você foi ao médico por causa do dedão do pé e saiu com um pedido de onze exames.',
  () => 'Você ouviu uma música "nova" no rádio. Era de quinze anos atrás.',
  () => 'Você passou a assistir à previsão do tempo por puro entretenimento.',
  () => `Você discutiu com o GPS e ganhou. Chegou 40 minutos atrasad${o()}, mas ganhou.`,
  () => `Você ficou animad${o()} com uma liquidação de toalhas de banho. Comprou seis.`,
  () => 'Você não reconhece nenhuma das músicas mais tocadas do momento. E não sente falta de nenhuma.',
  () => `Você dormiu oito horas e acordou cansad${o()}. A ciência ainda não explica.`,
  () => 'Você tentou um passinho de dança da internet e descobriu um músculo novo: o que dói.',
  () => 'Você comprou chinelos novos e guardou os velhos "para usar em casa". Usa os velhos até na rua.',
  () => 'Você leu um contrato inteiro antes de assinar, letras miúdas incluídas. Envelheceu dois anos no processo.',
  () => 'Você passou o domingo organizando os fios atrás da TV. Ficou pior, mas com etiquetas.',
  () => 'Você passou a cumprimentar o porteiro pelo nome e a saber da vida dos filhos dele.',
  () => 'Você foi a uma loja de material de construção "só para olhar" e passou três horas lá dentro.',
  () => 'As conversas de aniversário agora são sobre colesterol, joelho e preço de plano de saúde.',
  () => 'Seus amigos marcaram um encontro às 19h. Às 21h30, todo mundo bocejava e pedia a conta.',
  () => 'Você começou a anotar tudo num caderninho porque "a memória já não é mais a mesma".',
  () => 'Você aprendeu a palavra "ergonômico" e passou a usá-la em todas as compras.',
  () => 'Você chorou com um comercial de margarina. Sem vergonha nenhuma.',
  () => 'Você passou a guardar potes de vidro "porque um dia vai precisar". Já são 41.',
  () => 'Você passou a levar um casaquinho para todo lugar "porque pode esfriar". Em pleno verão.',
  () => 'Você entrou num cômodo e esqueceu o que foi fazer. Voltou, lembrou, foi de novo e esqueceu de novo.',
  () => 'Você passou a comentar os buracos da sua rua com uma indignação digna de jornal.',
  () => 'Você comprou uma cadeira de praia e uma caixa térmica. A transformação está completa.',
  () => 'Você se pegou dizendo "esses jovens de hoje" e não se reconheceu.',
  () => 'Você foi a um show e passou boa parte do tempo procurando um lugar para sentar.'
] });

// ---------- idoso (60+) ----------
grp({ id: 'idoso', min: 60, max: 130, p: 0.12, cd: 2, icon: '🧶', lines: [
  () => 'Você foi ao banco só para conversar com o caixa. Ele já sabe a sua vida inteira.',
  () => 'Você guarda um pote de margarina cheio de botões que nunca vai usar. Mas vai que.',
  () => 'Você saiu de casa duas horas antes de uma consulta "por garantia". Chegou com uma hora e cinquenta de antecedência.',
  () => 'Você atendeu todas as ligações do ano com um desconfiado "quem fala?".',
  () => 'Levantar da cadeira agora exige estratégia, impulso e um "upa!".',
  () => 'Você foi ao supermercado só pelas degustações. Almoçou queijo, linguiça e suco de caixinha.',
  () => 'Você começou um "quando eu tinha a sua idade..." para uma criança de seis anos.',
  () => `Você ganhou uma discussão na fila do banco e foi aplaudid${o()} por quem esperava atrás.`,
  () => 'Você guardou o papel de todos os presentes do ano para "reaproveitar". Dobradinhos.',
  () => `Você foi ao forró da terceira idade e virou ${g('o rei', 'a rainha')} da pista.`,
  () => 'Você comprou um remédio novo e leu a bula inteira em voz alta para quem estivesse por perto.',
  () => 'Você passou a acordar às 5h sem despertador e a se gabar disso para todo mundo.',
  () => 'Você distribuiu bala para as crianças da rua e virou celebridade local.',
  () => 'Você descobriu que agora pode dizer exatamente o que pensa, e todo mundo acha fofo.',
  () => 'Você foi ao shopping só para passear no ar-condicionado. Programa completo.',
  () => 'Você usou a mesma blusa de lã em todas as fotos do ano. É a sua blusa, e pronto.',
  () => 'Você conta sua idade com orgulho para quem pergunta e para quem não pergunta também.',
  () => 'Você declarou que não come mais nada depois das 18h e jantou três vezes.',
  () => 'Você pechinchou o tomate na feira por vinte minutos e economizou 30 centavos. Vitória moral.',
  () => 'Você guardou dinheiro dentro de um livro para emergências. Esqueceu qual livro.',
  () => 'Você tem um lugar cativo no banco da praça. Ai de quem sentar.',
  () => 'Você lembra exatamente quem pegou um pirex emprestado e não devolveu. O ano. E o bolo.',
  () => 'Você passou a chamar qualquer aparelho eletrônico de "essa coisa aí".',
  () => 'Você fez a lista do mercado e deixou a lista em casa, presa na geladeira com ímã.',
  () => 'Você aprendeu a palavra "streaming" e usa errado com toda a confiança.',
  () => 'Você descobriu que tem mais remédios na gaveta do que talheres.'
] });

// ======================================================================
// POR SITUAÇÃO
// ======================================================================

// ---------- trabalho ----------
// quartel: o militar da ativa tem frases próprias (sem crachá, grampeador nem RH)
const farda = G => !!G.job && /^ml_/.test(G.job.id);
grp({ id: 'quartel', min: 17, max: 70, p: 0.1, cd: 3, icon: '🪖', cond: farda,
  ctx: G => ({ j: G.job }),
  lines: [
    () => 'A alvorada tocou às 5h e você já estava de pé, por reflexo. Nas férias também.',
    () => 'Você engraxou o coturno até ver o próprio reflexo. A inspeção achou um cisco mesmo assim.',
    () => 'No rancho, o cardápio teve arroz, feijão e a mesma conversa de sempre sobre a promoção que não sai.',
    () => 'Você passou a dobrar as camisetas em quadrados perfeitos. Sua família acha preocupante.',
    c => (c.j.yrs || 0) >= 8 && 'Depois de tantos anos de farda, você chama o fim de semana de "licença" e a cozinha de casa de "rancho".'
  ] });

grp({ id: 'trampo', min: 14, max: 90, p: 0.1, cd: 3, icon: '💼', cond: G => !!G.job && !farda(G),
  ctx: G => { const t = B.jobTitle(); return t && t !== '—' ? { t: low(t), j: G.job } : null; },
  lines: [
    c => `Você explicou de novo para a família o que faz no trabalho (${c.t}). ${B.cap(B.tia())} continua achando que você "mexe no computador".`,
    c => `Você sonhou com o trabalho de ${c.t} a noite inteira e acordou cansad${o()} como se tivesse feito hora extra.`,
    () => 'Você respondeu "tudo certo!" num e-mail em que nada estava certo. Ossos do ofício.',
    c => `No aniversário de um primo, perguntaram se ${c.t} ganha bem. Você sorriu e foi buscar mais farofa.`,
    () => 'Às 17h59 de uma sexta chegou uma "demanda rapidinha". Ninguém sai ileso disso.',
    () => 'Você atende o telefone do trabalho com uma voz que nem a sua mãe reconheceria.',
    () => 'O ar-condicionado do trabalho rendeu mais discussões que qualquer projeto do ano.',
    () => 'Você decorou o horário exato em que o café do trabalho está fresco. É o seu superpoder.',
    () => `Você ganhou o apelido de "${B.pick(['Furacão', B.mesa() ? 'Planilha' : 'Sirene', 'Wi-Fi', 'Turbo', 'Cafezinho', 'Sorriso'])}" no trabalho e nunca mais se livrou dele.`,
    () => 'Você mandou "bom dia" no grupo do trabalho e ninguém respondeu. Às 11h, três pessoas responderam ao mesmo tempo.',
    c => `Domingo à noite bateu aquela sensação de segunda-feira. Coisas da vida de ${c.t}.`,
    () => { const b = chefe(); return b && `${gp(b, 'Seu chefe', 'Sua chefe')}, ${F(b)}, disse que "a porta está sempre aberta". A porta vive fechada.`; },
    () => { const k = colega(); return k && `${F(k)}, ${gp(k, 'seu colega', 'sua colega')} de trabalho, responde todo e-mail com "conforme conversado". Vocês nunca conversaram.`; },
    () => 'Você escreveu "proatividade" no seu perfil profissional e passou o ano fugindo de tarefas novas.',
    () => 'Você foi ao banheiro do trabalho só para ficar cinco minutos em silêncio. Melhor pausa do dia.',
    () => 'Você começa a contar os minutos para o almoço às 9h17.',
    () => 'Você disse "vou verificar e te retorno" umas 400 vezes. Retornou umas doze.',
    () => 'Você esqueceu o crachá em casa e passou dez minutos provando ao porteiro que existe.',
    () => 'Sua gaveta do trabalho tem bolacha, remédio para dor de cabeça e um guarda-chuva quebrado. Kit de sobrevivência.',
    () => 'Você virou a pessoa que sabe onde fica o grampeador. Isso é poder.',
    () => 'Você riu de uma piada sem graça da chefia por puro instinto de sobrevivência.',
    c => c.j.perf >= 80 && `Seu desempenho como ${c.t} anda tão bom que você começou a desconfiar de si ${g('mesmo', 'mesma')}.`,
    c => c.j.perf <= 30 && `Seu desempenho como ${c.t} anda tão fraco que até o crachá parece constrangido.`,
    c => (c.j.yrs || 0) >= 10 && 'Depois de tantos anos no mesmo trabalho, você conhece o rangido de cada porta e o humor de cada máquina de café.',
    c => (c.j.yrs || 0) <= 1 && `Primeiro ano como ${c.t}: você ainda pede desculpas antes de fazer qualquer pergunta.`,
    () => 'Você criou uma pasta "Importante" no computador do trabalho. Dentro dela, outra pasta "Importante".',
    () => 'Você levou marmita a semana inteira e se sentiu a pessoa mais organizada do planeta. Na sexta, pediu pizza.',
    c => c.a < 18 && `Você gastou o salário de ${c.t} em lanche, um tênis e um presente para a família. Durou quatro dias.`,
    c => c.a >= 50 && `Uma pessoa recém-contratada te chamou de "${g('tio', 'tia')}". Você ajudou com tudo, mas anotou o nome.`
  ] });

// ---------- sem emprego ----------
grp({ id: 'semjob', min: 18, max: 64, p: 0.06, cd: 3, icon: '🛋️',
  cond: G => !G.job && !B.inSchool() && !G.flags.retired && !G.flags.a_aposentado && !(G.biz || []).length && !(G.career && G.career.special),
  lines: [
    () => 'Você reorganizou o armário por cor, depois por tamanho e depois por humor. Ainda sobrou tarde.',
    () => 'Você passou a conhecer a programação da TV da manhã melhor que os próprios apresentadores.',
    () => `Você virou ${g('o especialista', 'a especialista')} do prédio em receber encomenda dos vizinhos.`,
    () => 'Você descobriu que o mercado numa terça às 14h é um paraíso de paz e silêncio.',
    () => 'Você colocou "gestão de crises" no currículo. A crise é você, mas tecnicamente está sendo gerida.',
    () => 'Você fez um curso on-line grátis de algo que nunca vai usar. Ganhou um certificado bonito.'
  ] });

// ---------- faculdade / técnico / pós ----------
const MAJ = {
  medicina: () => 'Você decorou os 206 ossos do corpo humano e esqueceu onde deixou a chave de casa.',
  direito: () => 'Você começou a dizer "data venia" no almoço de domingo. Ninguém deu vênia.',
  computacao: () => 'Você virou o suporte técnico oficial da família. Até o controle remoto da sua tia agora é problema seu.',
  psicologia: () => 'Você diagnosticou a família inteira no almoço de domingo. Ninguém pediu.',
  engenharia: () => 'Você calculou a carga que o sofá aguenta antes de se sentar nele.',
  arquitetura: () => 'Você não dorme direito desde a última maquete. O estilete virou seu melhor amigo.',
  letras: () => `Você corrigiu a crase do grupo da família e foi removid${o()} por 24 horas.`,
  filosofia: () => 'Você perguntou "mas o que é, de fato, um boleto?". O boleto venceu enquanto isso.',
  economia: () => `Você explicou inflação para a família usando o preço do pastel da feira. Foi aplaudid${o()}.`,
  contabilidade: () => 'Você fez a declaração de imposto de três tios de graça. Agora virou tradição.',
  nutricao: () => 'Você julgou o prato de todo mundo no churrasco. Em silêncio. Quase.',
  veterinaria: () => 'Todo cachorro da rua agora te cumprimenta. Os donos, nem tanto.',
  gastronomia: () => 'Você passou a chamar o miojo da madrugada de "lámen desconstruído".',
  jornalismo: () => 'Você transformou a fofoca do prédio numa reportagem com três fontes confirmadas.',
  publicidade: () => 'Você criou um slogan para a padaria do bairro. O dono adotou e te pagou com um sonho de padaria.',
  edfisica: () => 'Você montou uma planilha de treino para o porteiro. Ele não pediu, mas agradeceu.',
  musica: () => 'Seus vizinhos já sabem de cor todas as escalas que você estuda. Contra a vontade deles.',
  cinema: () => 'Você não consegue mais assistir a um filme sem comentar "olha esse plano-sequência".',
  teatro: () => 'Você fez um exercício de improviso no ônibus e o motorista entrou na cena.',
  moda: () => 'Você deu nota mental para o look de todo mundo no casamento da prima. Mental. Quase sempre.',
  design: () => 'Você não consegue mais ver um cardápio com fonte feia sem sofrer.',
  matematica: () => `Você dividiu a conta da pizzaria com precisão de centavos e foi ${g('o herói', 'a heroína')} da noite.`,
  fisica: () => 'Você explicou por que a torrada cai com a manteiga para baixo. Ninguém gostou da resposta.',
  quimica: () => `Você chamou o sal de "cloreto de sódio" e foi expuls${o()} da cozinha.`,
  biologia: () => 'Você deu nome científico para o mofo da geladeira. Ele agora tem até família.',
  historia: () => 'Você corrigiu a data de um fato histórico durante a novela e ninguém te deixou terminar.',
  pedagogia: () => 'Você passou a falar com adultos usando voz de contação de história. Funciona surpreendentemente bem.',
  enfermagem: () => 'Você virou a pessoa que a família inteira chama para olhar machucado. De madrugada.',
  odontologia: () => 'Você não consegue mais ver um sorriso sem avaliar a arcada inteira.',
  farmacia: () => 'Você leu a bula de todos os remédios da casa e achou três vencidos desde a Copa passada.',
  agronomia: () => 'Você salvou a planta da vizinha que todos davam como perdida. Virou lenda do quarteirão.',
  ri: () => 'Você passou a chamar as brigas da família de "crise diplomática".',
  aviacao: () => 'Você anunciou "tripulação, portas em automático" ao sair de casa. Só você riu.',
  artes: () => 'Você chamou a mancha de café na mesa de "instalação" e ainda ganhou elogio.',
  administracao: () => 'Você fez uma planilha para dividir as tarefas da casa. Ninguém segue, mas a planilha é linda.',
  t_enfermagem: () => 'Você aprendeu a medir pressão e mediu a de todo mundo que passou na sua frente.',
  t_ti: () => 'Você consertou o computador do vizinho desligando e ligando de novo. Cobrou como consulta.',
  t_mecanica: () => 'Agora você identifica qualquer barulho de carro só de ouvir. Até do carro dos outros, sem ser chamad' + o() + '.',
  t_eletrica: () => `Você trocou a tomada da sala sozinh${o()}. A luz acendeu e você também.`,
  t_estetica: () => 'Você passou a reparar na sobrancelha de todo mundo na rua.',
  t_seguranca: () => 'Você viu um vizinho subindo numa escada bamba e quase aplicou uma advertência.',
  t_logistica: () => 'Você reorganizou a geladeira da família por ordem de validade. Primeiro que vence, primeiro que sai.',
  t_cozinha: () => 'Você fez um molho elogiado e passou a usar avental até para passar café.'
};
grp({ id: 'facul', min: 16, max: 90, p: 0.12, cd: 2, icon: '🎓',
  cond: G => ['facul', 'pos', 'tecnico'].includes(G.edu.stage) && !!majorNome(G),
  ctx: G => ({ m: majorNome(G), id: majorId(G), pos: G.edu.stage === 'pos' }),
  lines: [
    c => `Você estudou ${c.m} a madrugada inteira e esqueceu tudo às 7h, na porta da sala.`,
    c => `Você passou o ano explicando para os parentes que ${c.m} "tem mercado, sim".`,
    c => `Você gastou ${R(80)} em xerox de ${c.m}. Leu duas páginas e meia.`,
    () => 'O professor disse "isso cai na prova" e a turma inteira acordou ao mesmo tempo.',
    c => `Trabalho em grupo de ${c.m}: cinco nomes na capa, uma pessoa fazendo. Adivinha quem.`,
    () => 'Você conheceu o "estrogonofe de tudo" do bandejão e passou a respeitá-lo.',
    () => 'Você calculou exatamente quantas faltas ainda pode ter em cada matéria. Matemática aplicada.',
    () => 'Você virou a noite num trabalho que o professor adiou na manhã seguinte.',
    c => c.pos && 'A família ainda pergunta quando você vai "parar de estudar e trabalhar de verdade".',
    ...Object.keys(MAJ).map(id => c => c.id === id && MAJ[id](c))
  ] });

// ---------- par romântico (só adultos) ----------
grp({ id: 'par', min: 18, max: 120, p: 0.08, cd: 3, icon: '💑', cond: () => !!par(),
  ctx: () => { const p = par(); return p ? { p } : null; },
  lines: [
    c => `Você e ${F(c.p)} passaram quarenta minutos decidindo onde jantar e pediram a pizza de sempre.`,
    c => `${F(c.p)} roubou o cobertor todas as noites do ano. Você já desistiu de reclamar.`,
    c => `${F(c.p)} te mandou um meme às 3h da manhã. Você entendeu como declaração de amor.`,
    c => `Você e ${F(c.p)} têm apelidos ${pl(c.p, 'um para o outro', 'uma para a outra')} que jamais podem ser ditos em público.`,
    c => `${F(c.p)} reorganizou a geladeira e agora você não acha nem a manteiga.`,
    c => `Você e ${F(c.p)} ficaram ${pl(c.p, 'viciados', 'viciadas')} num programa de reforma de casas. Vocês não vão reformar nada.`,
    c => `${F(c.p)} começou a terminar as suas frases. Às vezes termina errado, mas com muita confiança.`,
    c => `Você e ${F(c.p)} discutiram quinze minutos sobre a temperatura do ar-condicionado. ${pl(c.p, 'Cada um', 'Cada uma')} dormiu com um cobertor diferente.`,
    c => `${F(c.p)} comprou mais uma planta. A casa está virando floresta tropical.`,
    c => `Você e ${F(c.p)} dividiram a última coxinha em duas metades milimetricamente iguais. Isso é amor.`,
    c => `${F(c.p)} te chamou por um apelido carinhoso no meio do supermercado. A fila inteira ouviu.`,
    c => `Você e ${F(c.p)} combinaram de economizar e, no mesmo dia, pediram comida duas vezes.`,
    c => `${F(c.p)} deixou um bilhetinho fofo no seu bolso. Você leu na fila do banco e sorriu feito ${g('bobo', 'boba')}.`,
    c => `Você e ${F(c.p)} passaram um sábado inteiro sem fazer absolutamente nada. Melhor dia do ano.`,
    c => `${F(c.p)} assistiu escondid${op(c.p)} a um episódio da série de vocês. A confiança foi abalada.`,
    c => `Você e ${F(c.p)} já têm "a música de vocês". É um jingle de comercial de colchão.`,
    c => `${F(c.p)} sabe de cor o seu pedido em qualquer lanchonete. Você ainda erra o número do sapato ${dele(c.p)}.`,
    c => `${F(c.p)} comprou um travesseiro "ortopédico" de ${R(400)} e continua dormindo no seu.`,
    c => `Você e ${F(c.p)} fizeram uma lista de filmes para ver ${pl(c.p, 'juntos', 'juntas')}. Já tem 214 filmes e nenhum visto.`,
    c => B.kids().some(k => k.age < 14) && `Você e ${F(c.p)} tiveram um jantar a dois sem as crianças e passaram o jantar inteiro falando das crianças.`,
    c => (c.a >= 55 || (c.p.rel === 'conjuge' && (c.p.together || 0) >= 15)) && `Você e ${F(c.p)} já nem precisam falar: um olhar no almoço quer dizer "passa o sal".`,
    c => c.a >= 60 && `Você e ${F(c.p)} contam as mesmas histórias a dois, ${pl(c.p, 'um corrigindo o outro', 'uma corrigindo a outra')}. Nunca concordam na data.`
  ] });

// ---------- filhos ----------
grp({ id: 'filhos', min: 16, max: 120, p: 0.1, cd: 2, icon: '👶', cond: () => B.kids().length > 0,
  lines: [
    // bebês
    c => { const k = c.kid(1, 2); return k && `${Seu(k)} ${rel(k)} ${F(k)} aprendeu a falar "boleto" antes de "${g('papai', 'mamãe')}".`; },
    c => { const k = c.kid(0, 2); return k && `${F(k)} acordou às 3h, às 4h e às 5h. Você agora mede o tempo em mamadeiras.`; },
    c => { const k = c.kid(0, 2); return k && `${F(k)} descobriu a própria gargalhada e você passou o ano fazendo careta só para ouvir de novo.`; },
    c => { const k = c.kid(0, 2); return k && `Você aprendeu a trocar fralda em 40 segundos, no escuro, com uma mão só. ${F(k)} aprovou.`; },
    c => { const k = c.kid(0, 2); return k && `${F(k)} vomitou na sua única roupa limpa, cinco minutos antes de você sair. Clássico.`; },
    c => { const k = c.kid(0, 2); return k && `Você tirou umas 3 mil fotos de ${F(k)} dormindo. Todas iguais. Todas perfeitas.`; },
    c => { const k = c.kid(0, 2); return k && `${F(k)} dormiu a noite inteira pela primeira vez. Você acordou de hora em hora para conferir se estava tudo bem.`; },
    c => { const k = c.kid(0, 2); return k && `Você cantou todas as músicas que sabia para ${F(k)} dormir. Quando acabaram, inventou uma sobre a conta de luz.`; },
    // crianças
    c => { const k = c.kid(3, 9); return k && `${F(k)} perguntou por que o céu é azul, se peixe dorme e de onde vem a pizza. Tudo antes do café.`; },
    c => { const k = c.kid(4, 10); return k && `${F(k)} contou para a professora que você "dorme no sofá vendo TV". Mentira. (Verdade.)`; },
    c => { const k = c.kid(3, 11); return k && `${F(k)} escondeu brócolis no vaso de planta o ano inteiro. A planta está ótima.`; },
    c => { const k = c.kid(3, 9); return k && B.kids().length === 1 && `${F(k)} pediu um irmãozinho de presente. Você fingiu que não ouviu.`; },
    c => { const k = c.kid(3, 9); return k && `${F(k)} decorou a música do desenho e, contra a sua vontade, você também.`; },
    c => { const k = c.kid(3, 11); return k && `${F(k)} ganhou mais presentes num aniversário do que você na infância inteira.`; },
    c => { const k = c.kid(5, 12); return k && `${F(k)} perguntou se, quando você era criança, já existia celular. Como se você fosse um fóssil.`; },
    c => { const k = c.kid(3, 11); return k && `Você pisou numa peça de montar de ${F(k)} às 2h da manhã e aprendeu palavras novas.`; },
    c => { const k = c.kid(4, 11); return k && `${F(k)} jurou que escovou os dentes. A escova estava sequinha.`; },
    c => { const k = c.kid(5, 11); return k && `${F(k)} contou na escola que você conversa com as plantas. A professora mandou um bilhete perguntando se está tudo bem.`; },
    c => { const k = c.kid(6, 12); return k && `${F(k)} aprendeu a palavra "tecnicamente" e agora ganha todas as discussões.`; },
    c => { const k = c.kid(4, 9); return k && `${F(k)} montou um restaurante de mentirinha e te cobrou caro por um bolo de areia. Você deixou gorjeta.`; },
    // adolescentes
    c => { const k = c.kid(12, 17); return k && `${F(k)} respondeu "tá" para 100% das suas perguntas este ano. Inclusive as que não eram de sim ou não.`; },
    c => { const k = c.kid(12, 17); return k && `${F(k)} te ensinou a usar uma rede social nova e depois te bloqueou nela.`; },
    c => { const k = c.kid(12, 19); return k && `${F(k)} esvaziou a geladeira e reclamou que "não tem nada pra comer".`; },
    c => { const k = c.kid(12, 25); return k && `${F(k)} pegou seu carregador emprestado. Ele nunca mais foi visto.`; },
    c => { const k = c.kid(13, 17); return k && `${F(k)} passou a te chamar de "coroa". Com carinho, você espera.`; },
    c => { const k = c.kid(12, 17); return k && `${F(k)} disse que as suas roupas são "vintage". Você ainda não sabe se foi elogio.`; },
    // adultos
    c => { const k = c.kid(18, 40); return k && `${F(k)} ligou para perguntar como se faz arroz. Pela quinta vez.`; },
    c => { const k = c.kid(18, 35); return k && `${F(k)} trouxe roupa suja para lavar na sua casa "só dessa vez". Pela décima segunda vez.`; },
    c => { const k = c.kid(20, 70); return k && `${F(k)} soltou uma frase igualzinha a você e ficou ${gp(k, 'horrorizado', 'horrorizada')} ao perceber.`; },
    c => { const k = c.kid(22, 70); return k && `${F(k)} te deu um conselho financeiro. Você ouviu calad${o()} e orgulhos${o()}.`; },
    c => { const k = c.kid(18, 60); return k && `${F(k)} mandou "me liga quando puder". Você ligou em quatro segundos. Era uma dúvida sobre fermento.`; },
    c => { const k = c.kid(18, 70); return k && `${F(k)} levou um pote seu "emprestado". Você sabe que nunca mais vai vê-lo.`; }
  ] });

// ---------- netos ----------
grp({ id: 'netos', min: 36, max: 130, p: 0.08, cd: 3, icon: '🧒', cond: () => B.npcs('neto').length > 0,
  lines: [
    c => { const n = c.neto(3, 12); return n && `${F(n)} disse que você é ${g('o vovô', 'a vovó')} mais legal do mundo. Você gravou e mostrou para todo mundo.`; },
    c => { const n = c.neto(3, 12); return n && `Você deixou ${F(n)} comer a sobremesa antes do almoço. Os pais ${dele(n)} ficaram bravos; ${F(n)} virou fã.`; },
    c => { const n = c.neto(4, 11); return n && `${F(n)} perguntou se você conheceu os dinossauros. Você disse que sim, só para ver a cara ${dele(n)}.`; },
    c => { const n = c.neto(5, 17); return n && `${F(n)} achou seu álbum de fotos antigas e riu por 40 minutos do seu cabelo.`; },
    c => { const n = c.neto(6, 17); return n && `${F(n)} te ensinou uma dança da internet. Você travou a coluna, mas valeu cada segundo.`; },
    c => { const n = c.neto(4, 12); return n && `Você contou para ${F(n)} a mesma história três vezes. ${Ele(n)} fingiu surpresa nas três.`; },
    c => { const n = c.neto(18, 60); return n && `${F(n)} te pediu a receita do seu bolo. Você passou, mas escondeu um ingrediente.`; },
    c => { const n = c.neto(0, 2); return n && `Você segurou ${F(n)} no colo e esqueceu todos os boletos por uma tarde inteira.`; },
    c => { const n = c.neto(0, 2); return n && `${F(n)} agarrou seu dedo e não soltou mais. Você também não quis soltar.`; },
    c => { const n = c.neto(12, 17); return n && `${F(n)} te chamou para jogar videogame e perdeu para você. ${Ele(n)} ainda está processando.`; },
    c => { const n = c.neto(18, 60); return n && `${F(n)} veio te visitar e comeu meio bolo. Você adorou e já está assando outro.`; }
  ] });

// ---------- pets ----------
grp({ id: 'pet', min: 3, max: 120, p: 0.06, cd: 3, icon: '🐾', cond: () => B.npcs('pet').length > 0,
  lines: [
    c => { const p = c.pet('Cachorro'); return p && `${F(p)} entende a palavra "passear" até quando você soletra. Agora a casa fala em código.`; },
    c => { const p = c.pet('Cachorro'); return p && `${F(p)} te encarou o almoço inteiro sem piscar. Ganhou um pedaço de frango. Funciona sempre.`; },
    c => { const p = c.pet('Cachorro'); return p && `${F(p)} latiu para uma folha voando como se fosse um ladrão. Você se sentiu ${g('protegido', 'protegida')}.`; },
    c => { const p = c.pet('Gato'); return p && `${F(p)} derrubou um copo da mesa olhando bem nos seus olhos. Foi pessoal.`; },
    c => { const p = c.pet('Gato'); return p && B.hasJob() && `${F(p)} andou no seu teclado e mandou "jjjjjjjjjj" para o trabalho. A mensagem foi mais clara que as suas.`; },
    c => { const p = c.pet('Gato'); return p && `${F(p)} decidiu que a sua cadeira agora é ${dele(p)}. Você passou o ano sentad${o()} na beiradinha.`; },
    c => { const p = c.pet(); return p && `Você fala com ${F(p)} com uma voz fininha que ninguém mais pode ouvir.`; },
    c => { const p = c.pet(); return p && c.a >= 12 && `${F(p)} tem mais fotos no seu celular do que a sua família inteira junta.`; },
    c => { const p = c.pet(['Cachorro', 'Gato', 'Coelho', 'Porco']), k = c.kid(4, 14); return p && k && `${F(p)} virou ${gp(p, 'o melhor amigo', 'a melhor amiga')} de ${F(k)}. ${p.g === 'f' && k.g === 'f' ? 'As duas aprontam juntas e uma acoberta a outra' : 'Os dois aprontam juntos e um acoberta o outro'}.`; },
    c => { const p = c.pet(['Cachorro', 'Gato']), q = par(); return p && q && `${F(p)} escolheu ${F(q)} como pessoa favorita da casa. Você é só quem coloca a ração.`; },
    c => { const p = c.pet('Peixe'); return p && `${F(p)} nadou em círculos o ano inteiro e parece muito mais em paz que você.`; },
    c => { const p = c.pet('Tartaruga'); return p && `${F(p)} levou o ano inteiro para atravessar a sala. Chegou com estilo.`; },
    c => { const p = c.pet('Papagaio'); return p && `${F(p)} aprendeu a chamar seu nome com a voz de quem vai dar bronca. Você atende assustad${o()} toda vez.`; },
    c => { const p = c.pet('Coelho'); return p && `${F(p)} cavou um túnel no sofá e se mudou para dentro dele.`; },
    c => { const p = c.pet('Hamster'); return p && `${F(p)} enfiou meia cenoura nas bochechas e ficou te olhando como se nada tivesse acontecido.`; },
    c => { const p = c.pet('Cachorro'); return p && `Você ensinou ${F(p)} a dar a pata. Ou ${F(p)} te ensinou a dar petisco. Ninguém sabe quem treinou quem.`; },
    c => { const p = c.pet(['Cachorro', 'Gato', 'Coelho']); return p && `${F(p)} dormiu em cima da roupa que você tinha acabado de dobrar. Agora ela tem pelo e personalidade.`; },
    c => { const p = c.pet(); return p && p.maxAge && p.age >= p.maxAge - 3 && p.age >= 3 && `${F(p)} está mais ${gp(p, 'velhinho', 'velhinha')} e passa o dia dormindo no sol. Você se pegou com inveja.`; }
  ] });

// ---------- onde mora ----------
grp({ id: 'casa', min: 18, max: 110, p: 0.06, cd: 3, icon: '🏠', cond: G => moraComPais(G) || moraSozinho(G) || !!G.home || !!G.rent,
  lines: [
    c => { const G = B.G, m = mae(); return moraComPais(G) && m && `Sua mãe entrou no seu quarto sem bater pela 300ª vez. Você tem ${c.a} anos.`; },
    () => { const G = B.G, p = umPai(1); return moraComPais(G) && p && `Você chegou tarde e encontrou ${gp(p, 'seu pai', 'sua mãe')} acordad${op(p)} na sala, "só vendo TV". Era vigilância.`; },
    c => moraComPais(B.G) && `Você levou bronca por deixar a luz do banheiro acesa. Aos ${c.a} anos.`,
    () => moraComPais(B.G) && 'Em casa ainda gritam "a comida tá na mesa!", e você ainda responde "já vou!" e demora vinte minutos.',
    () => { const p = umPai(1); return moraComPais(B.G) && p && B.hasJob() && `Você tentou explicar para ${gp(p, 'seu pai', 'sua mãe')} que trabalho também cansa. ${Ele(p)} pediu para você estender a roupa "já que está aí parad${o()}".`; },
    () => moraSozinho(B.G) && 'Você conversa em voz alta com a geladeira. Ela não responde, mas escuta.',
    () => moraSozinho(B.G) && 'Você jantou em pé na frente da pia. Liberdade é isso.',
    () => moraSozinho(B.G) && 'Você desentupiu a pia sozinh' + o() + ' com um vídeo da internet e muita coragem. Comemorou como final de campeonato.',
    () => moraSozinho(B.G) && 'Você descobriu que ninguém vai lavar essa louça além de você. Ela continua lá, te observando.',
    () => moraSozinho(B.G) && `Você passou o fim de semana sem falar com ninguém e só percebeu ao dizer "obrigad${o()}" ao entregador com a voz rouca.`,
    () => moraSozinho(B.G) && `Você comprou um tapete e se sentiu ${g('dono', 'dona')} de uma mansão.`,
    () => moraSozinho(B.G) && `Você dançou sozinh${o()} pela sala ao som de músicas antigas. Ninguém viu. Ainda bem.`,
    () => !!B.G.home && 'Ter casa própria significa que agora a goteira é problema seu. Só seu.',
    () => !!B.G.home && !predio(B.G) && `Você virou ${g('o vizinho', 'a vizinha')} que reclama da árvore do outro vizinho.`,
    () => !!B.G.rent && !rico(B.G) && 'O dono do imóvel te mandou mensagem e seu coração parou. Era só um "bom dia".',
    () => { const G = B.G, v = vizNome(); return !!G.rent && predio(G) && (v ? `Você descobriu que ${v}, do andar de cima, tem um hobby: arrastar móveis às 23h.` : 'Você descobriu que o vizinho de cima tem um hobby: arrastar móveis às 23h.'); }
  ] });

// ---------- dinheiro ----------
const rico = G => B.netWorth(G) > B.price(3e6);
grp({ id: 'grana', min: 18, max: 120, p: 0.07, cd: 3, icon: '💸', cond: G => rico(G) || G.money < B.price(1500),
  lines: [
    () => rico(B.G) && `Você pediu um café de ${R(38)} sem olhar o preço. Foi um momento estranho para você.`,
    () => rico(B.G) && `Desde que você ficou ${g('rico', 'rica')}, parentes distantes passaram a lembrar do seu aniversário.`,
    () => rico(B.G) && 'Você pagou alguém para organizar seu guarda-roupa. Continua sem achar nada, só que agora com etiquetas.',
    () => rico(B.G) && 'O gerente do banco te chama pelo nome e manda mensagem no seu aniversário. Com figurinha.',
    () => rico(B.G) && 'Você comprou uma mesa de mármore e agora tem medo de apoiar um copo nela.',
    () => rico(B.G) && `Você continua pegando sachê extra de ketchup na lanchonete. ${g('Rico', 'Rica')}, mas não ${g('bobo', 'boba')}.`,
    () => rico(B.G) && `Um sobrinho te chamou de "investidor anjo" e apresentou a ideia de um aplicativo de ${B.pick(['entrega de pão de queijo', 'aluguel de guarda-chuva', 'rede social para cachorros', 'fila virtual para padaria'])}.`,
    () => rico(B.G) && 'Você assina tantos serviços de streaming que esqueceu em qual está a série que está vendo.',
    () => B.G.money < 0 && 'Você passou a atender número desconhecido com voz de quem não é você.',
    () => B.G.money < 0 && 'Você abriu o aplicativo do banco com um olho só, como quem assiste a filme de terror.',
    () => B.G.money < 0 && 'Você descobriu o limite do cartão na fila do mercado, com a fila inteira assistindo.',
    () => B.G.money < 0 && 'Você virou especialista em achar o prato feito mais barato do bairro.',
    () => B.G.money < 0 && `"Não posso, tô ${g('duro', 'dura')}" virou o seu bordão oficial do ano.`,
    () => B.G.money < 0 && 'Seu saldo ficou tão negativo que o aplicativo do banco mudou de cor. Você jura que ele suspirou.',
    () => B.G.money < B.price(1500) && 'Você anunciou um sofá usado na internet. Recebeu 14 "ainda disponível?" e uma proposta de troca por um patinete.',
    () => B.G.money >= 0 && B.G.money < B.price(1500) && 'Você conferiu o saldo antes de pedir um pastel. Pediu o pastel pequeno.'
  ] });

// ---------- fama ----------
grp({ id: 'fama', min: 16, max: 120, p: 0.08, cd: 3, icon: '⭐', cond: G => (G.fame || 0) >= 55,
  lines: [
    () => 'Alguém te reconheceu na farmácia enquanto você comprava pomada para calo.',
    () => 'Você deu um autógrafo num guardanapo e pediram outro no verso, "pra prima".',
    () => 'Um programa de fofoca passou dez minutos analisando a cor da sua meia.',
    () => 'Um fã batizou o cachorro com o seu nome. Você ainda não sabe se foi homenagem.',
    () => 'Seu nome virou resposta nas palavras cruzadas da revista do bairro.',
    () => 'Parentes que você nunca viu passaram a te convidar para batizados. Junto vem sempre um pedido de foto.',
    () => `Você achou um fã-clube seu que posta mais sobre a sua vida do que você mesm${o()}.`,
    () => 'O garçom pediu uma selfie antes de anotar o pedido. A comida demorou, mas a foto ficou ótima.',
    () => 'Uma criança gritou seu nome na rua, correu até você e perguntou: "quem é você mesmo?".',
    () => `Um imitador seu ganhou um concurso de calouros. Você não sabe se ficou honrad${o()} ou ameaçad${o()}.`,
    () => (B.G.fame || 0) >= 85 && `Você foi à padaria e virou nota no jornal da noite: "${B.me().first} compra pão francês".`
  ] });

// ---------- prisão ----------
const juv = () => B.age() < 18 || /Socioeducativo/.test((B.G.prison && B.G.prison.name) || ''); // internação de menor (pode passar dos 18)
grp({ id: 'preso', min: 12, max: 120, p: 0.2, cd: 1, prison: true, icon: '⛓️', cond: G => !!G.prison,
  ctx: G => ({ juv: juv(), cela: juv() ? 'no alojamento' : 'na cela', da: juv() ? 'do alojamento' : 'da cela', lugar: juv() ? 'unidade' : 'galeria' }),
  lines: [
    c => `Você deu nome à barata que mora ${c.cela}: ${B.pick(['Dona Neusa', 'Princesa', 'Tonico', 'Seu Valdir'])}. É a melhor ouvinte do lugar.`,
    c => !c.juv && `Você virou ${g('o barbeiro', 'a cabeleireira')} informal da ${c.lugar}. Ninguém reclama do corte. Por precaução.`,
    c => `Você contou os azulejos ${c.da}: 312. Recontou para conferir: 313. Recontou de novo.`,
    () => 'O almoço de hoje foi "carne misteriosa com arroz". Você já sabe diferenciar os tipos de mistério.',
    c => `Você jogou dominó com ${c.juv ? 'o mesmo colega' : 'o mesmo companheiro de cela'} o ano inteiro. Placar: 1.204 a 1.198. A revanche continua.`,
    () => 'Você ficou tão em forma fazendo flexão no chão que poderia dar aula. Só falta o apito.',
    c => `${c.juv ? 'O monitor' : 'O guarda'} chamou seu nome e você respondeu antes de ele terminar. Isso não é bom sinal.`,
    () => 'Você aprendeu mais gírias em um ano aqui dentro do que em toda a vida lá fora.',
    c => `${c.juv ? 'Na hora do pátio' : 'No banho de sol'}, você e ${c.juv ? g('os outros internos', 'as outras internas') : g('os outros detentos', 'as outras detentas')} discutiram futebol como se fossem técnicos da Seleção.`,
    () => 'Você fez as contas de quantos dias faltam. Depois fez de novo, porque não gostou do resultado.',
    () => 'O travesseiro daqui é tão fino que você dobra o casaco junto. Nunca dormiu tão perto do chão.',
    () => (B.G.prison.respect || 0) >= 60 && 'Você ganhou tanto respeito que agora tem lugar fixo na fila do almoço. É o luxo possível.',
    c => !c.juv && `Você aprendeu a jogar truco com ${g('um senhor', 'uma senhora')} que está aqui desde antes de você nascer.`
  ] });

// ---------- morando fora do país de origem ----------
grp({ id: 'fora', min: 18, max: 110, p: 0.07, cd: 3, icon: '🌍', cond: G => fora(G) && !!G.city,
  ctx: G => ({ ci: G.city, br: nasceu(G) === 'BR', lingua: B.lang(G.country) !== B.lang(nasceu(G)) }),
  lines: [
    c => c.br && `Você achou feijão num mercado ${B.deCid(c.ci)} por um preço que não dá para repetir em voz alta.`,
    c => c.br && `Você virou ${g('o brasileiro', 'a brasileira')} oficial do prédio: todo mundo te pergunta de samba e de futebol.`,
    c => c.br && c.lingua && 'Você ensinou a palavra "saudade" para um vizinho. Ele não entendeu, mas ficou com os olhos marejados.',
    c => c.br && `Você procurou farinha de mandioca por ${c.ci} inteira. Achou na seção de "produtos exóticos".`,
    () => 'Você passou a sentir saudade até de coisas de que nem gostava, tipo o barulho da obra do vizinho.',
    c => { const m = mae(); return c.br && m && `Você mandou para a família a foto de um prato típico ${B.deCid(c.ci)}. Sua mãe, ${F(m)}, respondeu: "e o arroz e feijão?".`; },
    c => c.lingua && 'Você fala a língua local com sotaque e a sua com sotaque de lá. Agora ninguém te entende por completo.',
    c => c.br && 'Você cumprimentou um vizinho com dois beijinhos e causou um pequeno incidente diplomático.',
    () => 'Você virou referência em "como é lá no seu país" e já inventou três tradições só para animar a conversa.',
    () => 'Você trouxe um tempero de casa na mala e usa com a parcimônia de quem guarda ouro.',
    c => c.br && `Você organizou um churrasco ${B.emCid(c.ci)}. Os vizinhos chamaram de "festival da carne" e ninguém foi embora antes das 2h.`
  ] });

// ---------- saúde baixa ----------
grp({ id: 'saude', min: 18, max: 120, p: 0.08, cd: 3, icon: '🩹', cond: G => G.me.hea < 35,
  lines: [
    () => 'Faltou fôlego para soprar as velas do seu bolo. Uma criança terminou o serviço.',
    () => 'Seu médico já te cumprimenta pelo primeiro nome. E com um suspiro.',
    c => c.a >= 30 && 'Seu exame de sangue voltou com tantos asteriscos que parecia um céu estrelado.',
    () => 'O aplicativo de passos te mandou uma notificação perguntando se está tudo bem.',
    () => 'Você prometeu beber mais água e comprou uma garrafa de dois litros. Hoje ela é vaso de planta.',
    () => 'Você levantou rápido demais do sofá e viu estrelas. Não era romance.',
    () => 'Você prometeu ao médico que ia caminhar. Caminhou até a geladeira, ida e volta, várias vezes.',
    () => 'Você espirrou e suas costas pediram demissão por alguns segundos.'
  ] });

// ---------- humor (muito baixo ou muito alto) ----------
grp({ id: 'humor', min: 12, max: 120, p: 0.07, cd: 3, icon: '🎭', cond: G => G.me.hap < 30 || G.me.hap > 85,
  lines: [
    () => B.G.me.hap < 30 && 'Você chorou vendo um vídeo de um cachorro reencontrando o dono. Depois chorou com um de pato.',
    () => B.G.me.hap < 30 && 'Você atacou um pote de sorvete às 2h da manhã vendo vídeos de gente consertando coisas. Terapia barata.',
    () => B.G.me.hap < 30 && 'Você passou o ano olhando pela janela do ônibus com cara de clipe musical.',
    () => B.G.me.hap < 30 && 'Você respondeu "tô bem" umas 47 vezes no ano. Ninguém acreditou, nem você.',
    () => B.G.me.hap < 30 && 'Você passou um domingo inteiro olhando para o teto. O teto, pelo menos, estava bem.',
    () => B.G.me.hap < 30 && 'Você ouviu a mesma música triste no repeat o ano inteiro. O aplicativo de música te mandou uma retrospectiva preocupada.',
    () => B.G.me.hap > 85 && 'Você acordou de bom humor sem motivo nenhum. Os vizinhos estranharam.',
    () => B.G.me.hap > 85 && 'Você deu bom-dia ao motorista do ônibus, ele sorriu de volta, e o seu dia estava ganho.',
    () => B.G.me.hap > 85 && 'Você assobiou o ano inteiro. Algumas pessoas acharam fofo; outras, nem tanto.',
    c => c.a >= 22 && B.G.me.hap > 85 && 'Você mandou "saudade!" para uma amizade de dez anos atrás. Viraram três horas de áudio.',
    () => B.G.me.hap > 85 && 'Você dançou na cozinha enquanto passava o café. Sem música.',
    () => B.G.me.hap > 85 && 'Você elogiou o corte de cabelo de um desconhecido na fila. Ele saiu andando mais alto.'
  ] });

// ---------- personalidade (traços) ----------
const T = (id, f) => c => B.trait(id) && f(c);
grp({ id: 'traco', min: 8, max: 120, p: 0.06, cd: 3, icon: '🧩', cond: G => (G.me.traits || []).length > 0,
  lines: [
    T('otimista', () => 'Choveu o sábado inteiro e você disse: "pelo menos as plantas ficam felizes".'),
    T('otimista', () => 'Você perdeu o ônibus e comemorou: "agora dá tempo de comer um pastel".'),
    T('ansioso', c => c.a >= 14 && 'Você ensaiou uma ligação de 30 segundos por vinte minutos. Ninguém atendeu.'),
    T('ansioso', () => 'Você recebeu um "precisamos conversar" e envelheceu três anos em uma hora. Era sobre a pizza de sábado.'),
    T('ansioso', () => 'Você voltou para conferir se tinha trancado a porta. Duas vezes. Estava trancada nas duas.'),
    T('atleta', () => 'Você subiu a escada de dois em dois degraus só para provar que podia.'),
    T('atleta', c => c.a >= 14 && 'Você transformou a ida até a padaria num treino intervalado. O padeiro já te espera com água.'),
    T('genio', () => 'Você resolveu o cubo mágico de um primo em um minuto. Ele nunca mais falou com você.'),
    T('genio', () => 'Você achou um erro de cálculo no manual da geladeira e mandou e-mail para o fabricante.'),
    T('preguicoso', () => 'Você desenvolveu uma técnica para apagar a luz com o pé sem sair da cama.'),
    T('preguicoso', () => 'Você deixou para amanhã uma coisa que levava dois minutos. Amanhã também.'),
    T('esforcado', () => 'Você fez uma lista de tarefas para organizar a sua lista de tarefas.'),
    T('esforcado', () => `Você foi ${g('o primeiro', 'a primeira')} a chegar e ${g('o último', 'a última')} a sair. Inclusive de uma festa.`),
    T('carismatico', () => 'Você foi comprar pão e voltou sabendo o nome, a idade e o signo de todo mundo da fila.'),
    T('carismatico', () => 'Você fez a moça do caixa contar a história da vida dela em dez minutos de fila.'),
    T('timido', () => 'Você recebeu o troco errado e preferiu ficar no prejuízo a ter que reclamar.'),
    T('timido', () => 'Você ensaiou o pedido na lanchonete três vezes e, na hora, pediu outra coisa.'),
    T('sortudo', () => 'Você chegou ao ponto e o ônibus chegou junto. O universo gosta de você.'),
    T('sortudo', () => 'Você escolheu a fila do mercado que andou mais rápido. De novo. Os outros te olham com desconfiança.'),
    T('azarado', () => 'Você lavou o tênis branco e choveu dez minutos depois. Com lama.'),
    T('azarado', () => 'Você mudou para a fila que andava mais rápido. Ela parou na mesma hora.'),
    T('romantico', c => c.a >= 13 && 'Você chorou no final de uma comédia romântica que já viu doze vezes.'),
    T('romantico', c => c.a >= 18 && 'Você guarda o ingresso de cinema de cada encontro numa caixinha. A caixinha já precisa de uma caixa.'),
    T('encrenqueiro', () => 'Você discutiu com a atendente virtual do banco. E acha que ganhou.'),
    T('encrenqueiro', c => c.a >= 16 && 'Você deu opinião na discussão do casal da mesa ao lado. Os dois se uniram contra você.'),
    T('artista', () => 'Você transformou uma caixa de papelão numa escultura. A família continua chamando de caixa.'),
    T('artista', () => 'Você desenhou no guardanapo da lanchonete e o dono pendurou na parede.'),
    T('aventureiro', c => c.a >= 16 && 'Você pegou um ônibus "só para ver aonde ia dar". Deu no fim da linha, e você adorou.'),
    T('aventureiro', () => 'Você comeu a pimenta mais forte da feira e perdeu a fala por meia hora.'),
    T('economico', () => 'Você guardou o elástico de todas as embalagens do ano. Já tem uma bola de elástico do tamanho de um melão.'),
    T('economico', c => c.a >= 18 && `Você foi a quatro mercados diferentes para economizar ${R(3)}. Valeu cada passo.`),
    T('gastador', c => c.a >= 18 && 'Você comprou uma fritadeira elétrica, um mixer e um aspirador robô na mesma madrugada.'),
    T('gastador', c => c.a >= 14 && 'Você entrou numa loja "só para olhar" e saiu com três sacolas e nenhum arrependimento. Ainda.'),
    T('fotogenico', () => 'Você piscou em todas as fotos de grupo do ano e, mesmo assim, saiu melhor que todo mundo.'),
    T('fotogenico', () => 'Uma foto tirada sem querer, com o celular no bolso, saiu melhor que a dos outros.'),
    T('bondoso', () => 'Você ajudou uma senhora a atravessar a rua. Ela nem ia atravessar, mas gostou da companhia.'),
    T('bondoso', () => `Você deu a última fatia do bolo para outra pessoa. ${g('Herói silencioso', 'Heroína silenciosa')}.`),
    T('malandro', () => 'Você convenceu o feirante a te dar uma fruta "para provar" toda semana. Já é quase um almoço.'),
    T('malandro', c => c.a >= 16 && 'Você conseguiu desconto pagando à vista e com um sorriso. Principalmente o sorriso.'),
    T('saudavel', () => 'Você comeu salada por vontade própria. Ninguém acreditou.'),
    T('saudavel', () => 'Você trocou o refrigerante por água com limão e agora fala disso em todas as festas.')
  ] });

// ---------- família de origem (pais, irmãos, avós, tios, sogros) ----------
grp({ id: 'familia', min: 6, max: 70, p: 0.07, cd: 3, icon: '👨‍👩‍👧',
  cond: () => B.parents().some(p => !p.away) || B.npcs(['irmao', 'avo', 'tio', 'sogro']).length > 0,
  lines: [
    c => { const p = pai(); return c.a >= 7 && c.a <= 14 && p && `Seu pai, ${F(p)}, fingiu que não sabia a resposta da sua lição de casa. Depois você descobriu que ele não sabia mesmo.`; },
    c => { const p = umPai(); return c.a <= 15 && p && `Você pediu um cachorro e ${gp(p, 'seu pai', 'sua mãe')} respondeu "quando você for mais velh${o()}". Você está mais velh${o()} que no ano passado e nada de cachorro.`; },
    c => { const m = mae(); return c.a >= 18 && m && `Sua mãe, ${F(m)}, ligou às 7h da manhã para contar que viu uma pessoa parecida com você no mercado.`; },
    c => { const p = pai(); return c.a >= 12 && p && `Seu pai, ${F(p)}, assistiu a um vídeo sobre churrasco e agora fala em "selamento da carne" como se fosse cientista.`; },
    () => { const p = pai(); return p && `Seu pai, ${F(p)}, tentou consertar a torneira. Agora a pia tem personalidade própria.`; },
    c => { const s = c.irmao(10, 90); return c.a >= 10 && s && `${gp(s, 'Seu irmão', 'Sua irmã')} ${F(s)} te pediu um favor "rapidinho" que durou o fim de semana inteiro.`; },
    c => { const m = mae(); return c.a >= 18 && m && 'Você descobriu que sua mãe guarda todos os seus desenhos de criança numa caixa. Inclusive aquele que parece uma batata com pernas.'; },
    c => { const s = c.irmao(14, 60); return c.a >= 14 && s && `${gp(s, 'Seu irmão', 'Sua irmã')} ${F(s)} pegou uma roupa sua emprestada e devolveu com um cheiro novo e um furo antigo.`; },
    c => { const a = avo(); return c.a <= 35 && a && `${gp(a, 'Seu avô', 'Sua avó')} ${F(a)} contou a mesma história da juventude pela vigésima vez. Você já sabe a parte em que ${ele(a)} ri.`; },
    c => { const s = c.irmao(6, 17); return c.a <= 17 && s && `Você e ${gp(s, 'seu irmão', 'sua irmã')} ${F(s)} brigaram por causa de um jogo de tabuleiro. O tabuleiro foi banido da casa por tempo indeterminado.`; },
    c => { const m = mae(), p = pai(); return c.a >= 8 && m && p && `Seus pais, ${F(m)} e ${F(p)}, discutiram meia hora sobre o caminho mais rápido. Chegaram atrasados os dois.`; },
    c => { const m = mae(); return c.a >= 18 && m && 'Sua mãe te mandou um link "importante" sobre os perigos de dormir com o celular na cabeceira. Você leu no celular, na cabeceira.'; },
    c => { const p = pai(); return c.a >= 18 && p && `Seu pai, ${F(p)}, ligou para perguntar qual é a senha do wi-fi da casa dele.`; },
    c => { const t = tio(); return c.a >= 18 && t && !B.partner() && `${gp(t, 'Seu tio', 'Sua tia')} ${F(t)} perguntou "e o namoro?" no almoço de família, na frente de todo mundo. De novo.`; },
    c => { const s = sogro(); return c.a >= 20 && s && `${gp(s, 'Seu sogro', 'Sua sogra')}, ${F(s)}, reparou que você mudou o corte de cabelo. Disse só "hum".`; }
  ] });

// exposto para testes / outros pacotes
B.sys.flavor = { groups: GROUPS.map(d => d.id), count: () => GROUPS.reduce((s, d) => s + d.lines.length, 0), _groups: GROUPS, _ctx: mkCtx };
})();
