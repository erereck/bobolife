/* BoboLife — Vida com bichos: truques, banho e tosa, concursos, Bobogram do pet, mimos, filhotes e eventos de pets (prefixo pt_) */
'use strict';
(function () {
const B = window.B;
const UI = () => B.ui;

// =====================================================================
// estado
//   G.petlife = { loss: {name, sp, g, at, done}, capi: {name, g, visits, met, last, gone} }
//   em cada pet: p.tricks = ['sentar', ...]  e  p.ptd = { look, toys, fol, ig, inf, wins, fixed, rich, ... }
// =====================================================================
const st = () => B.G.petlife || (B.G.petlife = { loss: null, capi: null });
const ptd = p => {
  const d = p.ptd || (p.ptd = {});
  if (d.look == null) d.look = 50;
  if (!Array.isArray(d.toys)) d.toys = [];
  if (d.fol == null) d.fol = 0;
  if (d.wins == null) d.wins = 0;
  return d;
};
const tricks = p => Array.isArray(p.tricks) ? p.tricks : (p.tricks = []);
const pets = sps => B.npcs('pet').filter(p => !sps || [].concat(sps).includes(p.species));
const need = (sps, f) => () => { const l = pets(sps).filter(p => !f || f(p)); return l.length ? { p: B.pick(l) } : null; };
// igual a need, mas marca o pet escolhido (evento uma vez por pet)
const needMark = (sps, f, key) => () => { const c = need(sps, p => !ptd(p)[key] && (!f || f(p)))(); if (c) ptd(c.p)[key] = true; return c; };
const DOGCAT = ['Cachorro', 'Gato'];
const EXOTIC = ['Tigre', 'Jacaré', 'Macaco', 'Cobra'];
const farm = G => (G.assets || []).some(a => a.kind === 'casa' && (a.cat === 'sitio' || /s[íi]tio|fazenda|ch[áa]cara|haras|rancho/i.test(a.name || '')));
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
// menores: quem paga a conta são os adultos da casa
const menor = () => B.age() < 18;
const pelosPais = () => (B.parents().filter(p => !p.away).length > 1 ? 'pelos seus pais' : 'pela sua família');
const adultoCasa = () => { const p = B.pick(B.parents().filter(x => !x.away)); return p ? `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}` : 'um adulto da família'; };
// cobra do jogador adulto; para menor, a conta fica com os pais (devolve o texto do valor)
const conta = (v, adultTxt) => { if (menor()) return `${B.fmt(v)}, pagos ${pelosPais()}`; B.money(-v); return adultTxt || B.fmt(v); };

// ---------- gênero dos bichos ----------
const ao = p => B.gp(p, 'o', 'a');
const noPredio = () => B.emPredio();
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const SPN = {
  Cachorro: ['cachorro', 'cachorra'], Gato: ['gato', 'gata'], Coelho: ['coelho', 'coelha'], Papagaio: ['papagaio', 'papagaia'], Hamster: ['hamster', 'hamster'],
  Peixe: ['peixe', 'peixe'], Tartaruga: ['tartaruga', 'tartaruga'], Cobra: ['cobra', 'cobra'], Cavalo: ['cavalo', 'égua'], Porco: ['porco', 'porca'],
  Macaco: ['macaco', 'macaca'], Tigre: ['tigre', 'tigresa'], Jacaré: ['jacaré', 'jacaré'], Pato: ['pato', 'pata'], Bode: ['bode', 'cabra'],
  Galinha: ['galo', 'galinha'], Pavão: ['pavão', 'pavoa']
};
const NOUN_G = { Peixe: 'm', Hamster: 'm', Jacaré: 'm', Tartaruga: 'f', Cobra: 'f' }; // substantivos que não mudam
const sp = p => { const n = SPN[p.species]; return n ? (p.g === 'f' ? n[1] : n[0]) : String(p.species || 'bichinho').toLowerCase(); };
const ng = p => NOUN_G[p.species] || p.g;
const umSp = p => (ng(p) === 'f' ? 'uma ' : 'um ') + sp(p);

// ---------- seguidores do pet ----------
const slug = s => String(s || 'pet').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'pet';
const petFol = (p, n) => {
  const d = ptd(p); if (!d.ig) return 0;
  d.fol = Math.max(0, Math.round(d.fol + n));
  if (d.fol >= 10000 && !d.inf) { d.inf = true; B.memory(`${p.first} virou petfluencer (${d.ig})`, '🐾'); }
  return d.fol;
};
const igOpen = (p, start) => {
  const d = ptd(p);
  if (!d.ig) { d.ig = '@' + slug(p.first) + B.pick(['_oficial', 'dapatinha', '.fofura', '_dahouse', 'zinh' + ao(p), '_real']); d.fol = 0; }
  petFol(p, start);
  return d.ig;
};

// =====================================================================
// A) AÇÕES NA TELA DO PET
// =====================================================================
const busy = p => ({ t: `${p.first} já fez muito disso este ano. Deixa ${ele(p)} descansar.`, icon: '⏳' });
const tired = (p, k, n) => B.used(k + '_' + p.id) >= n;

// ---------- truques ----------
const TRICKS = {
  Cachorro: ['sentar', 'dar a pata', 'rolar', 'fingir de morto', 'buscar a bolinha', 'trazer o jornal', 'equilibrar um biscoito no focinho', 'uivar no ritmo do pagode', 'trazer o chinelo (o par certo)', 'bater "toca aqui"', 'andar só nas patas de trás', 'guardar os brinquedos na caixa'],
  Gato: ['dar a patinha', 'atender pelo nome (quando quer)', 'pular dentro do arco', 'abrir portas', 'usar o vaso sanitário', 'bater "toca aqui"', 'sentar sob comando (às vezes)', 'ignorar visitas com elegância', 'buscar a bolinha de papel'],
  Coelho: ['atender pelo nome', 'pular obstáculos no circuito', 'ficar em pé nas patinhas', 'dar um pulinho de alegria sob comando', 'entrar na caixinha de transporte'],
  Hamster: ['correr na rodinha sob comando', 'atravessar o labirinto de papelão', 'subir na sua mão', 'encher as bochechas até o limite'],
  Peixe: ['seguir o seu dedo no vidro', 'nadar por dentro do arquinho', 'subir na hora exata da comida'],
  Tartaruga: ['vir quando chamada (em 40 minutos)', 'esticar o pescoço para carinho', 'empurrar uma bolinha (bem devagar)'],
  Cobra: ['enrolar no braço com calma', 'ficar parada nas fotos', 'aparecer só quando você chama'],
  Cavalo: ['fazer reverência', 'trotar com elegância', 'pular obstáculos', 'contar até três batendo o casco', 'dançar marcha'],
  Porco: ['sentar', 'girar', 'empurrar uma bola com o focinho', 'achar trufas (ou batatas)', 'rolar na lama sob comando'],
  Macaco: ['bater palmas', 'dar tchau', 'descascar banana com estilo', 'devolver seus óculos'],
  Galinha: ['ciscar sob comando', 'subir no seu ombro', 'atender pelo nome', 'botar ovo em hora marcada (quase)'],
  Pato: ['seguir você em fila', 'grasnar sob comando', 'escorregar no tobogã da piscininha'],
  Bode: ['subir na pedra sob comando', 'dar cabeçada (de leve) no portão', 'posar para foto sem comer a câmera'],
  Pavão: ['abrir a cauda sob comando', 'desfilar na passarela', 'gritar só depois das 8h (avanço histórico)'],
  _: ['atender pelo nome', 'fazer pose para foto', 'ficar paradinho no colo']
};
const PARROT_OK = ['dar bom dia', 'assobiar o hino do time', 'imitar o toque do celular', 'cantar "Parabéns pra você"', 'chamar todo mundo pelo nome', 'pedir "cafuné!"', 'dizer "bem-vindo!" para as visitas', 'imitar a risada da vizinha', 'perguntar "cadê o café?"', 'assobiar a música do caminhão de gás'];
const PARROT_BAD = [
  { t: 'gritar um palavrão cabeludo', q: '(um palavrão tão cabeludo que precisou de tosa)' },
  { t: 'dizer "ih, chegou a chata!"', q: 'IH, CHEGOU A CHATA!' },
  { t: 'gritar "paga o que deve!"', q: 'PAGA O QUE DEVE!' },
  { t: 'imitar o seu ronco', q: '(o seu ronco, em volume máximo)' },
  { t: 'gritar "mentira!" sempre que você fala', q: 'MENTIRA! MENTIRA!' },
  { t: 'perguntar "cadê o dinheiro do aluguel?"', q: 'CADÊ O DINHEIRO DO ALUGUEL?' },
  { t: 'repetir "essa comida tá sem sal"', q: 'ESSA COMIDA TÁ SEM SAL!' },
  { t: 'cantar a sofrência que você canta no banho', q: '(a sofrência que você canta no banho, com direito a soluço)' }
];
const isBad = t => PARROT_BAD.some(x => x.t === t);
const CHANCE = { Cachorro: 0.72, Papagaio: 0.68, Porco: 0.66, Macaco: 0.62, Cavalo: 0.6, Coelho: 0.45, Pato: 0.45, Bode: 0.42, Galinha: 0.4, Gato: 0.38, Hamster: 0.35, Tigre: 0.35, Peixe: 0.3, Pavão: 0.3, Tartaruga: 0.28, Cobra: 0.2, Jacaré: 0.15 };
const PRAISE = ['Você chorou de orgulho.', 'Já mandou o vídeo no grupo da família.', 'Os petiscos acabaram, mas valeu cada um.', 'A vizinhança inteira foi convocada para assistir.', 'Você já está pensando em concurso.'];
const failLine = (p, t) => {
  const s = p.species;
  if (s === 'Gato') return `${p.first} assistiu à aula inteira, bocejou e foi dormir em cima do seu casaco preto.`;
  if (s === 'Peixe') return `${p.first} nadou em círculos. Pode ter sido o truque. Pode ter sido só um peixe sendo peixe.`;
  if (s === 'Tartaruga') return `${p.first} começou a fazer o truque. Previsão de conclusão: quinta-feira que vem.`;
  if (s === 'Cobra' || s === 'Jacaré') return `${p.first} te encarou sem piscar por 20 minutos. Quem aprendeu alguma coisa foi você.`;
  if (s === 'Hamster') return `${p.first} enfiou todos os petiscos da aula na bochecha e fugiu para a casinha.`;
  if (s === 'Cachorro') return `${p.first} fez de tudo, menos ${t}: sentou, rolou, latiu e comeu o petisco da sua mão. Entusiasmo nota 10, foco nota 2.`;
  if (s === 'Papagaio') return `${p.first} respondeu "não quero" com a sua voz. Ponto para ${ele(p)}.`;
  return `${p.first} comeu todos os petiscos e não fez nada. ${B.gp(p, 'Negociador nato', 'Negociadora nata')}.`;
};
const learnBad = p => {
  const tk = tricks(p);
  const b = B.pick(PARROT_BAD.filter(x => !tk.includes(x.t))) || null;
  if (!b) return null;
  tk.push(b.t); ptd(p).bad = (ptd(p).bad || 0) + 1;
  return b;
};
const teach = async p => {
  if (tired(p, 'pt_trick', 2)) return busy(p);
  const tk = tricks(p), parrot = p.species === 'Papagaio';
  const pool = (parrot ? PARROT_OK : (TRICKS[p.species] || TRICKS._)).filter(t => !tk.includes(t));
  const zoeira = parrot && B.age() >= 14 && PARROT_BAD.some(x => !tk.includes(x.t));
  if (!pool.length && !zoeira) return { t: `${p.first} já sabe todos os truques possíveis. Você criou ${B.gp(p, 'um gênio', 'uma gênia')} da espécie.`, icon: '🎓' };
  const opts = B.shuffle(pool).slice(0, 3);
  const choices = opts.map(t => ({ t: B.cap(t) }));
  if (zoeira) choices.push({ t: 'Ensinar uma frase constrangedora (de zoeira)', sub: 'Vai dar ruim' });
  choices.push({ t: 'Cancelar' });
  const known = tk.length ? `${p.first} já sabe: ${tk.map(B.cap).join(', ')}.` : `${p.first} ainda não sabe nenhum truque.`;
  const i = await UI().modal({ icon: '🎓', title: 'Ensinar truque', text: `${known} O que vai ser hoje?`, choices });
  if (i == null || i >= choices.length - 1) return null;
  B.limit('pt_trick_' + p.id, 2);
  if (zoeira && i === opts.length) {
    const b = learnBad(p); B.stat('karma', -1); B.stat('hap', 3);
    return { t: `Você ensinou ${p.first} a ${b.t}. Foi engraçado por exatamente um dia. Agora é para sempre.`, icon: '🦜' };
  }
  const t = opts[i];
  if (parrot && B.chance(0.22)) {
    const b = learnBad(p);
    if (b) { B.stat('hap', 1); return { t: `No meio da aula você bateu o dedinho na quina da mesa e soltou o verbo. Resultado: ${p.first} não aprendeu a ${t}, mas aprendeu a ${b.t}.`, icon: '🦜' }; }
  }
  const ch = B.clamp((CHANCE[p.species] ?? 0.4) + (p.bond - 50) / 200 + (B.trait('esforcado') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.1 : 0) - tk.length * 0.03 - (p.age > p.maxAge * 0.75 ? 0.12 : 0), 0.1, 0.9);
  if (B.chance(ch)) {
    tk.push(t); B.bond(p, B.rand(3, 6)); B.stat('hap', 3);
    return { t: `${p.first} aprendeu a ${t}! ${B.pick(PRAISE)}`, icon: '🎓', c: 'good' };
  }
  B.bond(p, 1);
  return { t: failLine(p, t), icon: '🎓' };
};

// ---------- banho e tosa (cuidados adequados a cada bicho) ----------
// grupos: aquario | terrario | aves | roedor (coelho/hamster: nada de banho de água!) | grande | padrao (cães, gatos, macacos...)
const GROUP = { Peixe: 'aquario', Tartaruga: 'terrario', Cobra: 'terrario', Jacaré: 'terrario', Papagaio: 'aves', Galinha: 'aves', Pato: 'aves', Pavão: 'aves', Coelho: 'roedor', Hamster: 'roedor', Cavalo: 'grande', Porco: 'grande', Bode: 'grande', Tigre: 'grande' };
const grp = p => GROUP[p.species] || 'padrao';
const BATH = {
  aquario: { icon: '🫧', t: 'Limpar o aquário', o: v => [['Limpeza completa do aquário', 120, 18], ['Aquário repaginado com plantinhas', 380, 30], ['Trocar a água ' + v, 0, 6]],
    ok: p => `O aquário de ${p.first} ficou tão limpo que ${ele(p)} passou a tarde se olhando no vidro.` },
  terrario: { icon: '🪨', t: 'Limpar o terrário', o: v => [['Limpeza do terrário e banho morno', 90, 15], ['Terrário de luxo com pedra aquecida', 400, 28], ['Limpar tudo ' + v, 0, 6]],
    ok: p => `${p.first} aprovou o spa à moda réptil: ficou imóvel numa pose de estátua grega.` },
  aves: { icon: '🪶', t: 'Banho e cuidados das penas', o: v => [['Banho de borrifador e corte de unhas', 70, 12], ['Spa de penas com banheira de passarinho', 220, 24], ['Borrifar água ' + v, 0, 6]],
    ok: p => `${p.first} ${B.pick(['sacudiu as penas, estufou o peito e saiu desfilando', 'ficou com as penas brilhando como estrela de novela das nove', 'tomou banho cantando'])}.`, diy: p => `${p.first} adorou o borrifador e sacudiu as penas em cima de você. Banho para dois.` },
  roedor: { icon: '🪮', t: 'Escovação e cuidados', o: v => [['Escovação e corte de unhas no pet shop', 50, 12], ['Kit spa: escovinha, areia especial e petiscos', 160, 22], ['Escovar ' + v, 0, 6]],
    ok: p => p.species === 'Hamster' ? `${p.first} tomou banho de areia (água, nunca!) e saiu rolando de felicidade.` : `${p.first} foi escovad${ao(p)} até virar uma nuvem de pelo. Sobrou pelo para fazer outr${ao(p)} ${p.first}.` },
  grande: { icon: '🧽', t: 'Banho e escovação', o: v => [['Banho de mangueira e escovação profissional', 150, 14], ['Trato completo: escovação, cascos ou unhas e perfume', 400, 26], ['Dar banho de mangueira ' + v, 0, 6]],
    ok: p => `${p.first} ficou ${B.pick(['brilhando de limpo', 'com cheirinho de xampu de coco', 'tão bonit' + ao(p) + ' que parou o trânsito da rua'])}.`, diy: p => `${p.first} achou a mangueira o melhor brinquedo do mundo. Você ficou mais molhad${B.o()} que ${ele(p)}.` },
  padrao: { icon: '🛁', t: 'Banho e tosa', o: v => [['Banho simples no pet shop', 60, 10], ['Banho e tosa completos', 140, 20], ['Dia de spa com laço, hidratação e perfume', 450, 32], ['Dar banho ' + v, 0, 6]],
    ok: p => `${p.first} voltou ${B.pick(['com lacinho e cheiro de talco', 'fofinh' + ao(p) + ' como uma nuvem', 'desfilando pela calçada', 'se achando a última bolacha do pacote'])}.`, diy: p => `${p.first} se sacudiu no meio do banho e o banheiro virou piscina. Você ficou mais molhad${B.o()} que ${ele(p)}.` }
};
const bath = async p => {
  if (tired(p, 'pt_bath', 2)) return busy(p);
  const d = ptd(p), s = p.species, bt = BATH[grp(p)];
  const opts = bt.o('você mesm' + B.o());
  const i = await UI().modal({ icon: bt.icon, title: bt.t, text: `Visual atual de ${p.first}: ${d.look}%. Visual conta pontos em concursos e no Bobogram.`, choices: opts.map(o => ({ t: o[0], sub: o[1] ? B.fmt(B.price(o[1])) : 'Grátis' })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  const cost = B.price(opts[i][1]), diy = !opts[i][1];
  if (cost && !B.sys.acts.paga(cost)) return { t: 'Dinheiro insuficiente para esse mimo.', icon: '💸' };
  B.limit('pt_bath_' + p.id, 2);
  let gain = opts[i][2], txt;
  if (s === 'Gato' && B.chance(diy ? 0.7 : 0.4)) {
    gain = Math.round(gain * 0.7); B.bond(p, -3); if (diy) B.stat('hea', -1);
    txt = diy ? `Dar banho em gato: ${p.first} virou um furacão de unhas e você saiu com arranhões até na alma. Mas está cheiros${ao(p)}.` : `${p.first} reclamou do pet shop inteiro em miados e saiu com cara de ofendid${ao(p)}. Mas está lind${ao(p)}.`;
  } else if (s === 'Cachorro' && B.chance(0.3)) {
    gain = Math.round(gain / 2); B.bond(p, 2);
    txt = `${p.first} saiu do banho cheiros${ao(p)} e, cinco minutos depois, rolou na terra do jardim. Arte.`;
  } else if (diy && bt.diy && B.chance(0.5)) {
    B.bond(p, 3); txt = bt.diy(p);
  } else {
    B.bond(p, B.rand(2, 5)); txt = bt.ok(p);
  }
  d.look = B.clamp(d.look + gain);
  return { t: `${txt} (Visual: ${d.look}%)`, icon: bt.icon, c: 'good' };
};

// ---------- concursos ----------
const CONTESTS = [
  { n: 'Concurso da quermesse da escola', a: 'o', fee: 0, tier: 0, prize: 150 },
  { n: 'Desfile de fantasias da pracinha', a: 'o', fee: 40, tier: 1, prize: 600 },
  { n: 'Exposição Pet do Bairro', a: 'a', fee: 120, tier: 2, prize: 2000 },
  { n: 'Campeonato Nacional Bobo Pet', a: 'o', fee: 900, tier: 4, prize: 25000, req: d => d.wins >= 2 }
];
const FLOPS = [
  p => `${p.first} comeu a faixa de jurado.`,
  p => `${p.first} dormiu no meio da apresentação, de barriga para cima.`,
  p => `${p.first} viu outro bicho e esqueceu que existia concurso.`,
  p => `${p.first} decidiu que a plateia era mais interessante e foi cumprimentar todo mundo.`,
  p => `${p.first} fez o truque perfeito... dois minutos depois de acabar o tempo.`
];
const contest = async p => {
  if (tired(p, 'pt_contest', 1)) return { t: `${p.first} já disputou um concurso este ano. O júri precisa se recuperar.`, icon: '🏅' };
  const d = ptd(p), tk = tricks(p);
  if (!tk.length && d.look < 60) return { t: `Por enquanto, ${p.first} não passa da inscrição. Ensine um truque ou capriche no visual.`, icon: '🏅' };
  const list = CONTESTS.filter(c => !c.req || c.req(d));
  const i = await UI().modal({ icon: '🏅', title: 'Concurso de pets', text: `${p.first} sabe ${tk.length} ${tk.length === 1 ? 'truque' : 'truques'}, tem ${d.look}% de visual e ${d.wins} ${d.wins === 1 ? 'troféu' : 'troféus'}. Onde vamos competir?`, choices: list.map(c => ({ t: c.n, sub: c.fee ? 'Inscrição ' + B.fmt(B.price(c.fee)) : 'Grátis' })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= list.length) return null;
  const c = list[i], fee = B.price(c.fee);
  if (fee && !B.pay(fee)) return { t: 'Você não tem dinheiro para a inscrição.', icon: '💸' };
  B.limit('pt_contest_' + p.id, 1);
  if (B.chance(0.1)) { B.stat('hap', 2); B.bond(p, 2); return { t: `${c.n}: ${B.pick(FLOPS)(p)} Sem prêmio, mas o vídeo vai render risada por anos.`, icon: '🙈' }; }
  const score = tk.length * 9 + d.look * 0.45 + p.bond * 0.2 + B.rand(0, 40) + (d.costume ? 6 : 0) + (p.species === 'Cachorro' ? 4 : 0);
  if (score >= 60 + c.tier * 10) {
    const v = B.price(c.prize); B.money(v); d.wins++; B.bond(p, 6); B.stat('hap', 8);
    if (c.tier >= 1) B.fame(c.tier >= 4 ? 3 : 1);
    petFol(p, B.rand(100, 1500) * (c.tier + 1));
    if (d.wins === 1 || c.tier >= 4) B.memory(`${p.first} venceu: ${c.n}`, '🏆');
    return { t: `🏆 ${p.first} venceu ${c.a} ${c.n}! ${tk.length ? 'Na hora de ' + B.pick(tk) + ', a plateia veio abaixo.' : 'A beleza falou mais alto.'} Prêmio de ${B.fmt(v)}${c.tier >= 1 ? ' e fama no bairro inteiro' : ''}.`, icon: '🏆', c: 'good', confetti: c.tier >= 2 };
  }
  if (score >= 45 + c.tier * 8) {
    const v = B.price(Math.round(c.prize * 0.25)); B.money(v); B.bond(p, 3); B.stat('hap', 4);
    return { t: `${p.first} ficou no pódio d${c.a} ${c.n} (${B.pick(['2º', '3º'])} lugar) e levou ${B.fmt(v)} e uma medalha que ${ele(p)} tentou comer.`, icon: '🥈', c: 'good' };
  }
  B.stat('hap', -2);
  return { t: `${p.first} não passou da primeira fase d${c.a} ${c.n}. ${B.pick(['O júri tinha preferência por poodles.', 'Perdeu para um porquinho de tutu. Justo.', 'Ano que vem tem mais.', `${Ele(p)} nem ligou: ganhou petisco igual.`])}`, icon: '🎗️' };
};

// ---------- Bobogram do pet ----------
const igCreate = p => {
  const G = B.G;
  const base = B.rand(20, 150) + (G.followers > 1000 ? Math.round(G.followers * 0.02) : 0);
  const h = igOpen(p, base);
  B.bond(p, 1);
  return { t: `Você criou o perfil ${h} para ${p.first}. Primeira foto: ${B.pick(['Cachorro', 'Gato', 'Coelho', 'Porco'].includes(p.species) ? ['dormindo de barriga para cima', 'com cara de julgamento', 'de óculos escuros', 'mastigando um chinelo', 'de gravatinha'] : ['com cara de julgamento', 'posando de perfil', 'num cenário montado com muito capricho', 'de chapeuzinho de festa (editado)'])}. ${ptd(p).fol} seguidores, quase todos da família.`, icon: '📸', c: 'good', keep: true };
};
const igPost = async p => {
  const G = B.G, d = ptd(p), tk = tricks(p);
  if (tired(p, 'pt_post', 3)) return { t: `Já teve post demais de ${p.first} este ano. O algoritmo pediu um tempo.`, icon: '👻' };
  const opts = [{ k: 'fofa', t: '🥰 Foto fofa dormindo' }];
  if (tk.length) opts.push({ k: 'truque', t: '🎬 Vídeo do truque', sub: B.cap(B.pick(tk)) });
  opts.push({ k: 'fantasia', t: '🎃 Fantasia temática', sub: B.fmt(B.price(80)) });
  if (d.fol >= 5000) opts.push({ k: 'collab', t: '🐾 Collab com pet famoso', sub: 'Precisa de 5 mil seguidores' });
  const i = await UI().modal({ icon: '📸', title: d.ig, text: `${B.short(d.fol)} seguidores${d.inf ? ' · petfluencer ✅' : ''}. O que vamos postar?`, choices: opts.map(o => ({ t: o.t, sub: o.sub })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  const o = opts[i];
  if (o.k === 'fantasia' && !B.pay(B.price(80))) return { t: 'Sem dinheiro para a fantasia.', icon: '💸' };
  B.limit('pt_post_' + p.id, 3);
  let mult = { fofa: 1, truque: 1.6, fantasia: 1.4, collab: 2.5 }[o.k];
  if (o.k === 'collab' && B.chance(0.3)) return { t: `O pet famoso visualizou e não respondeu. ${p.first} fingiu que não ligou.`, icon: '📩' };
  let g = Math.round(Math.max(15, d.fol * B.randf(0.05, 0.22)) * mult * (0.6 + d.look / 100) * B.randf(0.6, 1.5));
  const viral = B.chance(0.06 + (o.k === 'truque' ? 0.04 : 0) + (B.trait('sortudo') ? 0.03 : 0));
  if (viral) g = g * B.rand(10, 30) + B.rand(3000, 40000);
  petFol(p, g); B.bond(p, 1);
  if (G.social) B.followers(Math.round(g * 0.05));
  const what = { fofa: `uma foto de ${p.first} dormindo torto`, truque: `um vídeo de ${p.first} mandando bem no truque`, fantasia: `${p.first} fantasiad${ao(p)} de ${B.pick(['abóbora', 'super-herói', 'jogador da seleção', 'abelhinha', 'noiva caipira', 'tubarão'])}`, collab: `uma collab de ${p.first} com o famoso Totó Influencer` }[o.k];
  if (viral) { B.stat('hap', 5); return { t: `VIRALIZOU! 🚀 Você postou ${what} e ${d.ig} ganhou ${B.short(g)} seguidores.`, icon: '🚀', c: 'good', keep: true }; }
  B.stat('hap', 2);
  return { t: `Você postou ${what}. +${B.short(g)} seguidores para ${d.ig}.`, icon: '📸', c: 'good', keep: true };
};

// ---------- brinquedos e caminhas ----------
const TOYS = [
  { n: 'Bolinha que apita', icon: '🎾', p: 30, b: 4, sp: ['Cachorro', 'Gato', 'Porco', 'Bode'] },
  { n: 'Mordedor de borracha indestrutível', icon: '🦴', p: 60, b: 5, sp: ['Cachorro'] },
  { n: 'Ratinho de pelúcia com erva-de-gato', icon: '🐭', p: 35, b: 6, sp: ['Gato'] },
  { n: 'Arranhador de três andares', icon: '🗼', p: 380, b: 8, fancy: true, sp: ['Gato'] },
  { n: 'Caminha fofinha', icon: '🛏️', p: 250, b: 6, fancy: true, sp: ['Cachorro', 'Gato', 'Coelho', 'Porco'] },
  { n: 'Casinha de luxo com varanda', icon: '🏡', p: 1500, b: 10, fancy: true, sp: ['Cachorro', 'Gato', 'Coelho', 'Galinha', 'Pato', 'Porco', 'Bode'] },
  { n: 'Roupinha do time do coração', icon: '👕', p: 90, b: 2, look: 8, sp: ['Cachorro', 'Gato', 'Porco'] },
  { n: 'Fantasia de abóbora', icon: '🎃', p: 70, b: 1, look: 6, costume: true, sp: ['Cachorro', 'Gato', 'Coelho', 'Porco', 'Tartaruga', 'Galinha', 'Pato'] },
  { n: 'Rodinha silenciosa', icon: '🎡', p: 90, b: 6, sp: ['Hamster'] },
  { n: 'Labirinto de papelão com tobogã', icon: '📦', p: 50, b: 5, sp: ['Hamster', 'Coelho'] },
  { n: 'Castelinho para o aquário', icon: '🏰', p: 120, b: 3, look: 6, sp: ['Peixe'] },
  { n: 'Cesta de feno gourmet', icon: '🥕', p: 60, b: 5, sp: ['Coelho', 'Cavalo', 'Bode'] },
  { n: 'Poleiro com balanço e espelho', icon: '🪵', p: 200, b: 6, sp: ['Papagaio', 'Galinha', 'Pavão'] },
  { n: 'Pedra aquecida importada', icon: '🪨', p: 300, b: 4, sp: ['Tartaruga', 'Cobra', 'Jacaré'] },
  { n: 'Sela nova de couro', icon: '🐎', p: 2500, b: 6, look: 8, sp: ['Cavalo'] },
  { n: 'Piscininha de plástico', icon: '🛟', p: 120, b: 6, sp: ['Pato', 'Porco', 'Cachorro', 'Jacaré'] },
  { n: 'Bola gigante de pilates (que virou brinquedo)', icon: '⚽', p: 150, b: 5, sp: ['Bode', 'Tigre', 'Macaco', 'Porco'] },
  { n: 'Espelho de corpo inteiro', icon: '🪞', p: 180, b: 5, look: 4, sp: ['Pavão', 'Papagaio', 'Macaco'] },
  { n: 'Brinquedo caseiro de garrafa PET com petisco', icon: '🧴', p: 0, b: 3, diy: true, g: ['padrao', 'roedor', 'grande'], r: p => `Você fez um brinquedo com garrafa PET e petisco dentro. ${p.first} passou a tarde rolando a garrafa pela casa. Melhor investimento do ano: R$ 0.` },
  { n: 'Brinquedo caseiro de rolo de papel com sementes', icon: '🧻', p: 0, b: 3, diy: true, g: ['aves'], r: p => `${p.first} destruiu o rolo de papel em dez minutos e achou cada semente. Felicidade a custo zero.` },
  { n: 'Cantinho novo com pedrinhas do quintal (bem lavadas)', icon: '🪴', p: 0, b: 2, diy: true, g: ['aquario', 'terrario'], r: p => `${p.first} ganhou um cantinho novo e passou o dia explorando. Ou dormindo. Difícil saber.` }
];
const shop = async p => {
  if (tired(p, 'pt_shop', 2)) return { t: `${p.first} já ganhou mimo demais este ano. Vai ficar mal-acostumad${ao(p)}.`, icon: '🧶' };
  const d = ptd(p);
  const fits = TOYS.filter(t => !t.diy && (!t.sp || t.sp.includes(p.species)) && !d.toys.includes(t.n));
  const opts = B.shuffle(fits).slice(0, 4).concat(TOYS.filter(t => t.diy && t.g.includes(grp(p))));
  const i = await UI().modal({ icon: '🧶', title: 'Mimos para ' + p.first, text: d.toys.length ? `${p.first} já tem: ${d.toys.slice(-5).join(', ')}.` : `${p.first} ainda não tem nenhum mimo. Que injustiça.`, choices: opts.map(t => ({ t: `${t.icon} ${t.n}`, sub: t.p ? B.fmt(B.price(t.p)) : 'Grátis (artesanal)' })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  const t = opts[i], cost = B.price(t.p);
  if (cost && !B.sys.acts.paga(cost)) return { t: 'Dinheiro insuficiente.', icon: '💸' };
  B.limit('pt_shop_' + p.id, 2);
  if (!t.diy) d.toys.push(t.n);
  if (t.costume) d.costume = true;
  if (t.look) d.look = B.clamp(d.look + t.look);
  if (p.species === 'Gato' && t.fancy && B.chance(0.45)) { B.bond(p, 1); return { t: `Você comprou ${t.n.toLowerCase()} para ${p.first}. ${Ele(p)} ignorou completamente e foi dormir na caixa de papelão em que veio. Clássico.`, icon: '📦' }; }
  B.bond(p, t.b + B.rand(0, 3)); B.stat('hap', 2);
  if (t.diy) return { t: t.r(p), icon: t.icon, c: 'good' };
  return { t: `${t.icon} ${p.first} ganhou: ${t.n.toLowerCase()}. ${B.pick(['Amou de paixão!', 'Não larga por nada.', 'Já está mostrando para as visitas.', 'Ficou tão feliz que deu uma voltinha.'])}`, icon: t.icon, c: 'good' };
};

// ---------- filhotes e castração ----------
const PUPN = ['Pipoca', 'Paçoca', 'Bolinha', 'Feijão', 'Tico', 'Teco', 'Chiclete', 'Farofa', 'Cocada', 'Pudim', 'Biscoito', 'Torresmo', 'Jujuba', 'Brigadeiro', 'Quindim', 'Cuscuz', 'Pamonha', 'Bombom'];
const makePup = (p, name) => { const k = B.addPet({ species: p.species, age: 0, name: name || B.pick(PUPN), bond: B.rand(70, 90), icon: p.icon }); ptd(k).mom = p.id; return k; };
const litterRes = (p, n, k) => {
  if (k === 0) { B.stat('karma', 5); B.stat('hap', 4); return ok(`Você entrevistou famílias como se fosse RH de multinacional e achou um lar amoroso para cada um dos ${n} filhotes. O grupo de fotos dos filhotes no zap está ativo até hoje.`); }
  if (k === 1) { const kk = makePup(p); B.stat('karma', 3); B.stat('hap', 6); return ok(`Você ficou com ${kk.first} e doou ${n - 1 === 1 ? 'o outro filhote' : 'os outros ' + (n - 1)} para famílias responsáveis. ${p.first} agora tem companhia (e ajuda para destruir a casa).`); }
  if (k === 2) { const v = B.price(B.rand(300, 1200)) * n; B.money(v); return { t: `Você vendeu os ${n} filhotes por ${B.fmt(v)} no total. Dinheiro no bolso e um aperto no peito na hora da despedida.` }; }
  const names = B.shuffle(PUPN).slice(0, n); names.forEach(nm => makePup(p, nm));
  B.stat('hap', 8); B.money(-B.price(400 * n));
  return ok(`Você ficou com TODOS: ${names.join(', ')}. Sua casa virou uma creche, a ração acaba em dois dias e você nunca foi tão feliz.`);
};
const castrate = (p, cost) => {
  if (!B.pay(cost)) return { t: `A castração custa ${B.fmt(cost)}. Fica para quando der (mas não demore).`, icon: '💸' };
  const d = ptd(p); d.fixed = true; p.maxAge = (p.maxAge || 14) + 1;
  B.stat('karma', 3); B.bond(p, -2);
  return { t: `${p.first} foi castrad${ao(p)} e passou uma semana de cone, andando pela casa como um abajur dramático. Decisão responsável!`, icon: '✂️', c: 'good' };
};
const breed = async p => {
  const d = ptd(p);
  if (d.fixed) return { t: `${p.first} é castrad${ao(p)}. Filhotes, só os de pelúcia.`, icon: '✂️' };
  if (tired(p, 'pt_breed', 1)) return { t: 'Um planejamento de ninhada por ano já é bastante.', icon: '⏳' };
  const cc = B.price(600), cb = B.price(250);
  const i = await UI().modal({ icon: '🐾', title: 'Filhotes de ' + p.first, text: 'Todo ano, milhares de filhotes sem lar vão parar nos abrigos. Planeje com responsabilidade.', choices: [{ t: 'Procurar um par e cruzar', sub: 'Exames e veterinário: ' + B.fmt(cb) }, { t: `Castrar ${p.first}`, sub: B.fmt(cc) + ' · responsável' }, { t: 'Cancelar' }] });
  if (i === 1) return castrate(p, cc);
  if (i !== 0) return null;
  B.limit('pt_breed_' + p.id, 1);
  if (p.age < 1) return { t: `${p.first} ainda é filhote. O veterinário riu e disse: "daqui a uns anos, quem sabe".`, icon: '🍼' };
  if (p.age > p.maxAge * 0.6) return { t: `O veterinário desaconselhou: na idade de ${p.first}, ninhada é risco. Melhor curtir a aposentadoria no sofá.`, icon: '🩺' };
  if (!B.pay(cb)) return { t: `Os exames custam ${B.fmt(cb)}. Sem dinheiro agora.`, icon: '💸' };
  const dog = p.species === 'Cachorro';
  const mate = p.g === 'f'
    ? B.pick(dog ? ['o Thor, pastor-alemão do vizinho', 'o Bob, vira-lata galã da rua de baixo', 'o Duque, um poodle muito vaidoso'] : ['o Bigode, gato frajola da vizinha', 'o Lasanha, gato laranja da padaria', 'o Sultão, um persa esnobe'])
    : B.pick(dog ? ['a Pituca, poodle da vizinha', 'a Mel, vira-lata caramelo da esquina', 'a Duquesa, uma labradora elegante'] : ['a Mimi, gata da vizinha', 'a Princesa, gata siamesa do prédio', 'a Fumaça, gata cinza da padaria']);
  if (!B.chance(0.65)) { B.bond(p, 2); return { t: `${p.first} e ${mate}, tiveram um encontro... e não rolou química. Ficaram só na amizade.`, icon: '🤷' }; }
  const n = B.rand(2, dog ? 6 : 5);
  if (p.g !== 'f') {
    const j = await UI().modal({ icon: p.icon, title: 'Papai de primeira viagem!', text: `${B.cap(mate)}, teve ${n} filhotes de ${p.first}! Como combinado, você tem direito a um da ninhada.`, choices: [{ t: 'Ficar com um filhote' }, { t: 'Deixar o filhote com uma família que quer muito' }] });
    if (j === 0) { const k = makePup(p); B.stat('hap', 6); return { t: `Você trouxe ${k.first} para casa, ${B.gp(k, 'o filhote', 'a filhotinha')} de ${p.first}. ${p.first} cheirou, aprovou e foi dormir.`, icon: p.icon, c: 'good' }; }
    B.stat('karma', 3); return { t: `O filhote foi para uma família que fez festa na chegada. ${p.first} virou pai e nem ficou sabendo.`, icon: p.icon, c: 'good' };
  }
  const opts = ['Encontrar lares responsáveis para todos', 'Ficar com um e doar os outros', 'Vender os filhotes', 'Ficar com todos!'];
  const j = await UI().modal({ icon: p.icon, title: 'Nasceram!', text: `${p.first} e ${mate}, tiveram ${n} filhotes! O cesto de roupa suja virou maternidade. E agora?`, choices: opts.map(t => ({ t })) });
  const r = litterRes(p, n, j == null ? 0 : j);
  return Object.assign({ icon: p.icon }, r);
};

// ---------- menu na tela do pet ----------
const A = (icon, t, s, fn, extra) => Object.assign({ icon, t, s, fn: () => UI().act(fn) }, extra || {});
B.addMenu('person', {
  id: 'pt_acts', order: 40,
  cond: (G, p) => !!p && p.rel === 'pet' && p.alive,
  item: (G, p) => {
    const a = G.me.age, d = ptd(p), tk = tricks(p), out = [{ h: 'Vida de bicho' }];
    if (a >= 5) out.push(A('🎓', 'Ensinar truque', tk.length ? `${tk.length} ${tk.length === 1 ? 'truque' : 'truques'}${p.species === 'Papagaio' && d.bad ? ' (alguns impublicáveis)' : ''}` : 'Nenhum truque ainda', () => teach(p)));
    if (a >= 10) { const bt = BATH[grp(p)]; out.push(A(bt.icon, bt.t, `Visual ${d.look}%`, () => bath(p))); }
    if (a >= 7) out.push(A('🏅', 'Inscrever em concurso de pets', d.wins ? `${d.wins} ${d.wins === 1 ? 'troféu' : 'troféus'}` : 'Precisa de truques ou visual caprichado', () => contest(p)));
    if (a >= 13) out.push(d.ig ? A('📸', 'Bobogram de ' + p.first, `${d.ig} · ${B.short(d.fol)} seguidores${d.inf ? ' ✅' : ''}`, () => igPost(p)) : A('📸', 'Criar perfil no Bobogram do pet', `Seguidores só ${B.gp(p, 'dele', 'dela')}`, () => igCreate(p)));
    if (a >= 6) out.push(A('🧶', 'Comprar brinquedo/caminha', d.toys.length ? `${d.toys.length} ${d.toys.length === 1 ? 'mimo' : 'mimos'}` : 'Mimos e conforto', () => shop(p)));
    if (a >= 18 && DOGCAT.includes(p.species)) out.push(d.fixed ? { icon: '🐾', t: 'Cruzar/ter filhotes', s: `Castrad${ao(p)}`, dis: true } : A('🐾', 'Cruzar/ter filhotes', 'Ninhada planejada ou castração', () => breed(p)));
    return out;
  }
});

// ---------- ciclo anual ----------
B.on('newLife', G => { G.petlife = { loss: null, capi: null }; });
const NOT_DEATH = /fugiu|doad|apreend|santu|devolv|solt|natureza/i;
B.on('year', G => {
  if (!G || !G.npcs) return;
  if (!G.petlife) { G.petlife = { loss: null, capi: null }; G.npcs.forEach(p => { if (p.rel === 'pet' && !p.alive) p.ptSeen = true; }); }
  for (const p of G.npcs) {
    if (p.rel !== 'pet') continue;
    if (!p.alive) {
      if (!p.ptSeen) { p.ptSeen = true; if (!NOT_DEATH.test(p.cause || '')) G.petlife.loss = { name: p.first, sp: p.species, g: p.g, at: G.me.age, done: false }; }
      continue;
    }
    const d = p.ptd; if (!d) continue;
    if (d.look > 40) d.look = Math.max(40, d.look - B.rand(4, 10));
    if (d.ig && d.fol > 0) {
      d.fol = Math.max(0, Math.round(d.fol * (1 + B.randf(-0.12, 0.06))));
      if (d.fol >= 5000) {
        const v = Math.round(B.price(Math.min(30000, d.fol * 0.02)));
        B.money(v);
        if (v >= B.price(150) && !(G.year - (d.igY || 0) < 4)) { const pb = B.pick(['ração', 'petiscos', 'caminhas', 'xampu pet', 'roupinhas'].concat(p.species === 'Gato' ? ['arranhadores'] : [])); d.igY = G.year; B.log(B.freshPick('pet_ig', [`${d.ig} faturou ${B.fmt(v)} com publis de ${pb}. ${p.first} paga as próprias contas.`, `A publi de ${pb} rendeu ${B.fmt(v)} para ${d.ig}. Você assinou o contrato; ${p.first} pisou nele, e valeu como assinatura.`, `${d.ig} ganhou ${B.fmt(v)} para olhar para ${pb} com desprezo por quinze segundos. ${p.first} fez de graça a vida inteira.`]), 'good'); }
      }
    }
    if (d.rich) { const v = B.price(12000); B.money(v); if (!d.richY || G.year - d.richY >= 5) { d.richY = G.year; B.log(B.freshPick('p2_rich', [`A mesada de ${p.first} caiu na conta: ${B.fmt(v)}. Ração de salmão garantida.`, `${p.first} recebeu ${B.fmt(v)} de mesada e comprou, por seu intermédio, um tapete que só ${B.gp(p, 'ele', 'ela')} pode pisar.`, `O gerente do banco ligou para falar com ${p.first} sobre a mesada (${B.fmt(v)}). Você atendeu. Ele insistiu.`]), 'good'); } }
  }
}, 55);

// =====================================================================
// B) EVENTOS
// =====================================================================
const visitorOf = () => B.pick(B.npcs(['sogro', 'mae', 'pai', 'avo', 'chefe', 'namorado', 'noivo', 'conjuge', 'amigo', 'melhoramigo', 'tio'])) || null;
const vName = v => v ? `${B.gp(v, 'seu', 'sua')} ${B.relName(v).toLowerCase()}, ${B.first(v)},` : 'a vizinha fofoqueira do 302';

// 1. comeu algo proibido
B.ev({ id: 'pt_comeu_proibido', min: 5, max: 110, p: 0.05, once: false, setup: need(['Cachorro', 'Gato', 'Coelho', 'Porco', 'Bode', 'Pato', 'Macaco']), icon: '🍫', title: 'Comeu o que não devia',
  text: (G, c) => `${c.p.first} comeu ${B.pick(c.p.species === 'Gato' ? ['um pedaço de fita de presente', 'uma folha do lírio da sala', 'um elástico de cabelo'] : c.p.species === 'Coelho' ? ['o fio do carregador', 'metade de uma meia'] : ['uma barra inteira de chocolate', 'um cacho de uvas', 'uma meia (de novo)', 'o caroço da manga', 'um pacote de chiclete'])} escondid${ao(c.p)}... e agora está de barriga para cima, pedindo perdão.`,
  choices: [
    { t: 'Correr para o veterinário', fx: (G, c) => { const v = B.price(B.rand(300, 900)); const tx = conta(v, `${B.fmt(v)}, parcelado no cartão`); B.bond(c.p, 5); B.stat('karma', 2); return ok(`O veterinário resolveu (${tx}). ${c.p.first} voltou para casa de cone e zero arrependimento.`); } },
    { t: 'Pedir dica no grupo da família', fx: (G, c) => { if (B.chance(0.6)) return `A tia mandou 47 áudios e um chá de boldo. Por sorte, ${c.p.first} melhorou sozinh${ao(c.p)}. Não conte com a sorte de novo.`; const v = B.price(B.rand(600, 1600)); const tx = conta(v); B.bond(c.p, -2); return ruim(`Piorou de madrugada e foi parar no plantão veterinário: ${tx}. A tia disse que "faltou fé".`); } },
    { t: 'Esperar para ver se passa', fx: (G, c) => { if (B.chance(0.5)) return `Passou. ${c.p.first} dormiu o dia inteiro e acordou pedindo mais.`; const v = B.price(B.rand(800, 2000)); const tx = conta(v); B.stat('karma', -2); c.p.maxAge = Math.max(c.p.age + 1, (c.p.maxAge || 14) - 1); return ruim(`${c.p.first} passou a noite mal e foi atendid${ao(c.p)} no plantão: ${tx}. Se tivesse ido antes, teria sido mais barato e menos sofrido.`); } }
  ] });

// 2. foge e volta acompanhado
B.ev({ id: 'pt_voltou_acompanhado', min: 5, max: 100, p: 0.035, setup: need(DOGCAT), icon: '🚪', dx: 'O bicho fujão voltou', title: 'O fujão voltou',
  text: (G, c) => `${c.p.first} fugiu pelo portão e sumiu por dois dias. Hoje voltou tod${ao(c.p)} serelepe... e trouxe ${c.p.species === 'Gato' ? 'um gato preto magrinho' : 'um vira-lata desengonçado'} a tiracolo, que agora está sentado no seu tapete.`,
  choices: [
    { t: 'Adotar o amigo também', fx: (G, c) => { const k = B.addPet({ species: c.p.species, age: B.rand(1, 5), name: c.p.species === 'Gato' ? 'Noturno' : 'Parceiro', g: 'm' }); B.stat('karma', 4); B.stat('hap', 5); B.bond(c.p, 6); return ok(`Agora são dois! ${k.first} entrou, comeu a ração dos dois e escolheu o lado mais quente da cama.`); } },
    { t: 'Procurar o dono do amigo', fx: (G, c) => { B.stat('karma', 2); if (B.chance(0.5)) return ok(`Uma senhora da rua de baixo veio buscar, aos prantos. "Ele sempre volta com amigos!" Ela te deu um bolo de fubá.`); return 'Ninguém apareceu. O amiguinho virou o bicho comunitário da rua, e você entrou na escala de ração.'; } },
    { t: 'Mandar o visitante embora com um pote de ração', fx: () => 'Ele comeu, agradeceu com o rabo e foi embora. Volta todo domingo para o almoço.' }
  ] });

// 3. destrói o sofá
B.ev({ id: 'pt_sofa', min: 4, max: 100, p: 0.04, setup: need(['Cachorro', 'Gato', 'Coelho', 'Bode', 'Porco']), icon: '🛋️', title: 'O sofá não resistiu',
  text: (G, c) => `Você chegou em casa e o sofá tinha virado um mar de espuma. No meio dos destroços, ${c.p.first} te recebeu com a cara mais inocente do universo.`,
  choices: [
    { t: 'Comprar um sofá novo', cond: () => B.age() >= 16, fx: (G, c) => { if (!B.pay(B.price(2500))) return `Sem dinheiro para sofá novo. O antigo agora é uma "instalação artística" chamada ${c.p.first}.`; return `Você comprou um sofá novo por ${B.fmt(B.price(2500))}. ${c.p.first} já está de olho na almofada.`; } },
    { t: 'Comprar brinquedos para gastar energia', cond: () => B.age() >= 16, fx: (G, c) => { B.money(-B.price(200)); ptd(c.p).toys.push('Kit antitédio'); B.bond(c.p, 5); B.stat('karma', 1); return ok(`Brinquedos, passeios mais longos e um mordedor gigante. O próximo sofá agradece, e ${c.p.first} também.`); } },
    { t: 'Contar para os adultos da casa', cond: () => B.age() < 16, fx: (G, c) => { B.bond(c.p, 2); return `${B.cap(adultoCasa())} viu o estrago, respirou fundo e comprou uma capa de sofá. ${c.p.first} ficou de castigo: um dia sem petisco. Você dividiu o seu escondido.`; } },
    { t: 'Dar uma bronca', fx: (G, c) => { B.bond(c.p, -1); return `${c.p.first} te olhou com tanto arrependimento que quem acabou pedindo desculpas foi você.`; } },
    { t: (G, c) => 'Aceitar: o sofá agora é ' + B.gp(c.p, 'dele', 'dela'), fx: (G, c) => { B.stat('hap', 2); return `O que sobrou do sofá agora pertence oficialmente a ${c.p.first}. Você assiste TV no chão.`; } }
  ] });

// 4. presente do gato
B.ev({ id: 'pt_presente_gato', min: 4, max: 110, p: 0.05, once: false, setup: need('Gato'), icon: '🦎', dx: 'O presente do gato', title: 'Um presente pra você',
  text: (G, c) => `${c.p.first} entrou pela janela, largou aos seus pés ${B.pick(['uma lagartixa viva e indignada', 'uma barata (morta, ainda bem)', 'um pé de alface da horta do vizinho', 'uma meia de alguém que você nunca viu', 'um pregador de roupa de outra casa'])} e ficou esperando seus aplausos.`,
  choices: [
    { t: 'Agradecer o presente com carinho', fx: (G, c) => { B.bond(c.p, 5); return ok(`Você fez festa e ${c.p.first} saiu desfilando, se sentindo ${B.gp(c.p, 'o maior caçador', 'a maior caçadora')} da selva urbana.`); } },
    { t: 'Devolver o "presente" ao lugar de origem', fx: (G, c) => { B.stat('karma', 1); return `Você devolveu tudo discretamente. ${c.p.first} ficou ofendid${ao(c.p)} e prometeu (com os olhos) trazer algo melhor.`; } },
    { t: 'Gritar e subir na cadeira', fx: (G, c) => { B.bond(c.p, -1); B.stat('hap', -1); return `Você subiu na cadeira gritando. ${c.p.first} te olhou com pena: "nem caçar você sabe".`; } }
  ] });

// 5. ciúme do bebê novo
B.ev({ id: 'pt_ciume_bebe', min: 18, max: 60, p: 0.35, once: false, cond: () => B.kids().some(k => k.age <= 1), setup: needMark(DOGCAT, null, 'babyDone'), icon: '👶', title: 'Ciúme do bebê',
  text: (G, c) => `Desde que o bebê chegou, ${c.p.first} anda emburrad${ao(c.p)}: suspira alto, senta de costas para você e ontem fez xixi no carrinho, olhando nos seus olhos.`,
  choices: [
    { t: () => 'Incluir o pet na rotina do bebê', fx: (G, c) => { B.bond(c.p, 8); B.stat('hap', 4); const k = B.kids().find(x => x.age <= 1); if (k) B.bond(k, 2); return ok(`Passeios em família, carinho dobrado e um cantinho perto do berço. Hoje ${c.p.first} se acha ${B.gp(c.p, 'segurança particular', 'babá oficial')} do bebê.`); } },
    { t: 'Apresentar com calma, com o cheirinho da roupinha', fx: (G, c) => { B.bond(c.p, 5); B.stat('karma', 1); return ok(`Você deixou ${c.p.first} cheirar uma roupinha do bebê e fez a apresentação devagar. Funcionou: agora vocês têm dois bebês em casa.`); } },
    { t: () => `Deixar o pet ${noPredio() ? 'na varanda' : 'no quintal'} até passar`, fx: (G, c) => { B.bond(c.p, -12); B.stat('karma', -2); return ruim(`${c.p.first} ficou triste ${noPredio() ? 'na varanda' : 'no quintal'}, olhando pela porta de vidro. Ciúme não passa com isolamento: passa com carinho.`); } }
  ] });

// 6. pet idoso
B.ev({ id: 'pt_idoso', min: 6, max: 120, p: 0.08, once: false, setup: needMark(null, p => (p.maxAge || 14) >= 3 && p.age >= Math.max(2, Math.ceil((p.maxAge || 14) * 0.75)), 'oldCare'), icon: '🧓', dx: 'O bicho velhinho', title: 'Na melhor idade',
  text: (G, c) => { const p = c.p; return `${p.first} está velhinh${ao(p)}: ${p.species === 'Cachorro' ? 'dorme 20 horas por dia, ouve pouco e sobe no sofá com ajuda. Mas abana o rabo e o resto quando você chega.' : p.species === 'Gato' ? 'dorme ainda mais que antes (parecia impossível) e pula menos alto. Mas o ronronar continua o mesmo.' : `anda mais devagar e mais dorminhoc${ao(p)}, mas ainda te reconhece de longe.`}`; },
  choices: [
    { t: 'Rampinha, caminha ortopédica e check-up', cond: () => B.age() < 18 || B.cash() >= B.price(800), fx: (G, c) => { const v = B.price(800); B.money(-v); c.p.maxAge = (c.p.maxAge || 14) + 2; B.bond(c.p, 10); B.stat('karma', 3); return ok(`Você investiu ${B.fmt(v)} no conforto de ${c.p.first}. A velhice ficou macia, quentinha e com remédio na hora certa.`); } },
    { t: 'Muito carinho e passeios curtinhos', fx: (G, c) => { c.p.maxAge = (c.p.maxAge || 14) + 1; B.bond(c.p, 8); B.stat('hap', 3); return ok(`Passeios de dez minutos, cafuné de uma hora. ${c.p.first} encosta a cabeça no seu pé toda noite.`); } },
    { t: 'Montar um álbum de memórias', fx: (G, c) => { B.bond(c.p, 4); B.stat('hap', 4); B.memory(`Montou o álbum de memórias de ${c.p.first}`, '📔'); return ok(`Fotos de filhote, da primeira bagunça, de cada aniversário. Você chorou já na capa. ${c.p.first} dormiu em cima do álbum.`); } }
  ] });

// 7. pet e o carteiro
B.ev({ id: 'pt_carteiro', min: 5, max: 100, p: 0.04, setup: need('Cachorro'), icon: '📬', dx: 'O bicho e o carteiro', title: 'O inimigo de uniforme',
  text: (G, c) => `Para ${c.p.first}, o carteiro é o maior inimigo da nação. Todo dia, às 10h, é guerra no portão.`,
  choices: [
    { t: 'Apresentar os dois com um petisco', fx: (G, c) => { if (B.chance(0.7)) { B.bond(c.p, 3); return ok(`Viraram melhores amigos. Agora o carteiro traz biscoito e ${c.p.first} espera no portão abanando o rabo.`); } return `${c.p.first} aceitou o petisco, aceitou o carinho... e voltou a latir assim que o carteiro virou as costas. Questão de princípios.`; } },
    { t: (G, c) => `Deixar latir, é o trabalho ${B.gp(c.p, 'dele', 'dela')}`, fx: () => 'Uma carta chegou com marca de dente. Era a conta de luz. Ninguém lamentou.' },
    { t: 'Levar um cafezinho de desculpas ao carteiro', fx: (G, c) => { B.stat('karma', 2); return ok(`O carteiro aceitou o café, e ${c.p.first} aceitou o carteiro. Paz no portão.`); } }
  ] });

// 8. caramelo herói
B.ev({ id: 'pt_caramelo_heroi', min: 6, max: 95, p: 0.02, setup: () => { const l = pets('Cachorro'); return { p: l.length ? B.pick(l) : null }; }, icon: '🦸', title: 'Herói de quatro patas',
  text: (G, c) => c.p ? `De madrugada, ${c.p.first} começou a latir sem parar e puxou seu cobertor com os dentes. Você levantou irritad${B.o()}... e sentiu o cheiro: vazamento de gás na cozinha!` : `Você ia atravessar a rua distraíd${B.o()} ${B.age() >= 12 ? 'no celular' : 'correndo atrás da bola'} quando um vira-lata caramelo pulou na sua frente e não te deixou passar. No segundo seguinte, um carro furou o sinal vermelho a mil por hora.`,
  choices: [
    { t: (G, c) => `Abraçar ${c.p ? c.p.first : 'o herói'} e chorar`, cond: (G, c) => !!c.p, fx: (G, c) => { B.bond(c.p, 15); B.stat('karma', 2); B.stat('hap', 8); B.fame(1); B.memory(`${c.p.first} salvou a casa de um vazamento de gás`, '🦸'); return ok(`Você abriu as janelas, chamou a companhia de gás e abraçou ${c.p.first} até amassar. O jornal do bairro estampou: "${c.p.first}, ${B.gp(c.p, 'o herói', 'a heroína')} do gás".`); } },
    { t: (G, c) => `Banquete de petiscos para ${c.p ? B.gp(c.p, 'o herói', 'a heroína') : 'o herói'}`, cond: (G, c) => !!c.p, fx: (G, c) => { B.money(-B.price(80)); B.bond(c.p, 10); B.stat('hap', 6); return ok(`Depois do susto, ${c.p.first} ganhou bife, petisco e o direito vitalício de dormir na sua cama.`); } },
    { t: () => B.age() < 18 ? 'Implorar em casa para adotar o caramelo' : 'Adotar o caramelo herói', cond: (G, c) => !c.p, fx: () => { const k = B.addPet({ species: 'Cachorro', name: 'Herói', age: B.rand(2, 6), bond: 85, g: 'm' }); B.stat('hap', 10); B.stat('karma', 4); B.memory('Adotou o caramelo que salvou sua vida', '🦸'); return ok(`Você levou ${k.first} para casa. Ele salvou sua vida; você deu a ele um sofá. Parece justo.`); } },
    { t: 'Pagar um lanche e agradecer', cond: (G, c) => !c.p, fx: () => { B.stat('karma', 2); return 'Você comprou duas salsichas da carrocinha. Ele comeu, abanou o rabo e seguiu protegendo o bairro.'; } }
  ] });

// 9. gato derruba copo
B.ev({ id: 'pt_gato_copo', min: 4, max: 110, p: 0.05, setup: need('Gato'), icon: '🥛', dx: 'O gato e o copo', title: 'Física felina',
  text: (G, c) => `${c.p.first} subiu na mesa, olhou fundo nos seus olhos e encostou a patinha no seu copo cheio de suco de uva. Bem na beirada.`,
  choices: [
    { t: 'Implorar: "não faz isso"', fx: (G, c) => B.chance(0.9) ? `${c.p.first} ouviu tudo com atenção. E empurrou. Devagar. Sem desviar o olhar.` : ok(`Milagre: ${c.p.first} recolheu a pata. Você ganhou uma batalha, não a guerra.`) },
    { t: 'Tentar salvar o copo a tempo', fx: (G, c) => { if (B.chance(0.4)) { B.stat('hap', 2); return ok('Reflexo de goleiro! Você pegou o copo no ar. Plateia: zero. Orgulho: imenso.'); } return `Você pulou, ${c.p.first} foi mais rápid${ao(c.p)}. Suco no chão, na parede e, de alguma forma, no teto.`; } },
    { t: 'Aceitar o destino', fx: (G, c) => { B.bond(c.p, 2); return `O copo caiu. Você pegou o pano em silêncio. ${c.p.first} foi dormir, missão cumprida.`; } }
  ] });

// 10. papagaio fofoqueiro
B.ev({ id: 'pt_papagaio_fofoca', min: 8, max: 110, p: 0.06, once: false, setup: () => { const l = pets('Papagaio'); if (!l.length) return null; return { p: B.pick(l), v: visitorOf() }; }, icon: '🦜', title: 'Papagaio linguarudo',
  text: (G, c) => { const bad = tricks(c.p).map(t => PARROT_BAD.find(x => x.t === t)).filter(Boolean); const q = bad.length ? B.pick(bad).q : B.pick(['ESCONDE O BOLO, A VISITA CHEGOU!', 'FALARAM QUE O SEU PAVÊ É RUIM!', 'CADÊ O DINHEIRO QUE VOCÊ PEGOU EMPRESTADO?', 'O CONTROLE TÁ ONDE VOCÊ ESCONDEU!', 'ESSA VISITA NÃO VAI EMBORA NUNCA?']); return `${B.cap(vName(c.v))} veio tomar um café. No meio da conversa, ${c.p.first} limpou a garganta e soltou, em alto e bom som: "${q}"`; },
  choices: [
    { t: 'Rir de nervoso e oferecer mais bolo', fx: (G, c) => { if (c.v) B.bond(c.v, B.chance(0.5) ? 3 : -3); return 'Você riu tão alto que cobriu o resto. O bolo acabou, o climão ficou.'; } },
    { t: 'Culpar a novela das nove', fx: (G, c) => { if (B.chance(0.6)) return ok('"Ele aprende tudo com a TV", você jurou. Colou! A visita até contou da novela.'); if (c.v) B.bond(c.v, -4); return ruim(`A visita lembrou que você nem tem TV na sala. ${c.p.first} completou: "MENTIRA!"`); } },
    { t: (G, c) => `Assumir: "${ele(c.p)} só repete o que ouve"`, fx: (G, c) => { B.stat('karma', 1); if (c.v) B.bond(c.v, B.chance(0.5) ? 4 : -5); return 'Sinceridade total. A visita ficou entre o choque e a gargalhada. Virou história de Natal.'; } },
    { t: 'Cobrir a gaiola com um pano', fx: (G, c) => { B.bond(c.p, -1); return `${c.p.first} ficou em silêncio por 10 segundos e gritou: "APAGARAM A LUZ, MAS EU CONTINUO SABENDO!"`; } }
  ] });

// 11. peixe que "morreu"
B.ev({ id: 'pt_peixe_preguica', min: 5, max: 110, p: 0.06, setup: need('Peixe'), icon: '🐟', dx: 'O peixe parado no aquário', title: 'Velório no aquário?',
  text: (G, c) => `Você acordou e ${c.p.first} estava boiando de lado, imóvel. Clima de velório no aquário.`,
  choices: [
    { t: 'Preparar uma despedida digna', fx: (G, c) => { B.stat('hap', 3); return ok(`No meio do seu discurso emocionado, ${c.p.first} deu uma rebolada e voltou a nadar como se nada fosse. Era só preguiça.`); } },
    { t: 'Chamar um veterinário de peixes', fx: (G, c) => { const v = B.price(250); B.money(-v); return `Consulta: ${B.fmt(v)}. Diagnóstico: "preguiça crônica". ${c.p.first} estava só tirando um cochilo de lado.`; } },
    { t: 'Jogar uma pitadinha de ração', fx: (G, c) => { B.bond(c.p, 3); return ok(`${c.p.first} ressuscitou na hora e atacou a ração. Era fome e drama, nessa ordem.`); } }
  ] });

// 12. tartaruga na herança
B.ev({ id: 'pt_tartaruga_heranca', min: 55, max: 120, p: 0.12, setup: need('Tartaruga'), icon: '🐢', title: (G, c) => (c && c.p && c.p.g === 'm' ? 'O herdeiro' : 'A herdeira') + ' de casco',
  text: (G, c) => `${c.p.first} já tem ${c.p.age} anos e continua com a mesma cara de sempre. Fazendo as contas: vai viver mais que você. Melhor resolver isso no testamento.`,
  choices: [
    { t: 'Deixar a tartaruga para um filho ou neto', cond: () => B.npcs(['filho', 'neto']).length > 0, fx: (G, c) => { const h = B.pick(B.npcs(['filho', 'neto'])); ptd(c.p).heir = h.id; B.bond(h, 5); B.memory(`Deixou ${c.p.first} no testamento para ${B.first(h)}`, '🐢'); return ok(`${B.first(h)} herdará ${c.p.first} e um estoque vitalício de alface. ${B.gp(h, 'Ele', 'Ela')} chorou de emoção (ou de medo da responsabilidade).`); } },
    { t: 'Criar o "Fundo Alface Eterna"', fx: (G, c) => { const v = B.price(5000); if (!B.pay(v)) return `O advogado cobra ${B.fmt(v)} pelo fundo. Sem dinheiro, ${c.p.first} vai ter que confiar na sua palavra.`; B.stat('karma', 2); return ok(`Um advogado registrou ${B.fmt(v)} para garantir a alface de ${c.p.first} pelos próximos 60 anos. Corrigido pela inflação.`); } },
    { t: (G, c) => `Deixar para a vizinha que sempre dá banana a ${c && c.p && c.p.g === 'm' ? 'ele' : 'ela'}`, fx: (G, c) => { B.stat('karma', 1); return `A vizinha aceitou emocionada e já comprou um terrário maior. ${c.p.g === 'm' ? 'Os dois vão' : 'As duas vão'} se dar bem por décadas.`; } }
  ] });

// 13. hamster fugitivo
B.ev({ id: 'pt_hamster_fuga', min: 4, max: 100, p: 0.07, setup: need('Hamster'), icon: '🐹', dx: 'A fuga do hamster', title: 'Fuga de Alcatraz',
  text: (G, c) => `A gaiola amanheceu aberta e vazia. ${c.p.first} está à solta, em algum lugar da casa, com um plano.`,
  choices: [
    { t: 'Armar uma trilha de sementes até a gaiola', fx: (G, c) => B.chance(0.75) ? ok(`Funcionou! ${c.p.first} seguiu a trilha e foi encontrad${ao(c.p)} dormindo dentro do seu tênis, com as bochechas cheias.`) : `${c.p.first} comeu todas as sementes e só apareceu três dias depois, morando dentro do piano com um estoque de comida.` },
    { t: 'Desmontar o sofá inteiro', fx: (G, c) => { const v = B.price(37); B.money(v); return ok(`Achou ${c.p.first} no forro do sofá. De brinde: ${B.fmt(v)} em moedas, um controle perdido e uma batata frita de ${G.year - B.rand(2, 6)}.`); } },
    { t: () => 'Esperar acordad' + B.o() + ' de madrugada', fx: (G, c) => `Às 3h da manhã você ouviu a rodinha girando. ${c.p.first} tinha voltado sozinh${ao(c.p)} para a gaiola só para malhar.` }
  ] });

// 14. galinha de estimação
const tiaP = () => (B.age() > 60 ? 'prima' : 'tia'), galN = () => { const ja = new Set([B.G.me.first].concat(B.G.npcs.map(p => p.first))); return ['Mafalda', 'Genoveva', 'Filomena', 'Dorotéia'].find(n => !ja.has(n)) || 'Canjica'; };
B.ev({ id: 'pt_galinha', min: 6, max: 90, p: 0.015, icon: '🐔', title: () => `A galinha da ${tiaP()}`,
  text: () => 'Sua ' + tiaP() + ' do interior apareceu com uma galinha debaixo do braço: "É pra canja de domingo!" A galinha te olhou nos olhos. Você olhou de volta. Algo mudou ali.',
  choices: [
    { t: () => 'Adotar a galinha e chamar de ' + galN(), fx: () => { const nm = galN(); B.addPet({ species: 'Galinha', name: nm, g: 'f', icon: '🐔', maxAge: 10, age: 1, bond: 70 }); B.stat('karma', 3); B.stat('hap', 5); return ok('Canja, nunca mais. ' + nm + ' agora dorme no varal, cisca no tapete e bota ovo no seu chinelo.'); } },
    { t: () => `Convencer a ${tiaP()} a deixar a galinha viver no sítio`, fx: () => { B.stat('karma', 2); return 'A ' + tiaP() + ' levou a galinha de volta e, por sua causa, ela virou chefe do galinheiro. Você recebe fotos dela todo mês.'; } },
    { t: 'Pedir uma pizza e mudar de assunto', fx: () => 'Você pediu pizza para todo mundo. A galinha foi embora com a ' + tiaP() + ', viva, e a canja virou calabresa.' }
  ] });

// 15. pet salva a casa de incêndio
B.ev({ id: 'pt_incendio', min: 8, max: 105, p: 0.012, setup: need(['Cachorro', 'Gato', 'Papagaio']), icon: '🔥', title: 'Fogo na cozinha!',
  text: (G, c) => `De madrugada, ${c.p.first} começou a ${c.p.species === 'Cachorro' ? 'latir e puxar seu pijama' : c.p.species === 'Gato' ? 'miar e pular na sua cara' : 'gritar "FOGO! FOGO!"'} até você acordar. A cozinha estava pegando fogo!`,
  choices: [
    { t: (G, c) => `Pegar ${c.p.first} no colo e correr para fora`, fx: (G, c) => { if (!menor()) B.money(-Math.min(B.price(3000), Math.max(0, B.cash()))); B.bond(c.p, 20); B.stat('karma', 2); B.fame(1); B.memory(`${c.p.first} salvou a família de um incêndio`, '🚒'); return ok(`Os bombeiros controlaram o fogo. Prejuízo: a cozinha. Lucro: todo mundo vivo. Manchete do jornal do bairro: "${c.p.first}, ${B.gp(c.p, 'herói', 'heroína')} de ${c.p.species === 'Papagaio' ? 'penas' : 'quatro patas'}".`); } },
    { t: 'Ligar para os bombeiros (193) e sair com todos', fx: (G, c) => { if (!menor()) B.money(-Math.min(B.price(1500), Math.max(0, B.cash()))); B.bond(c.p, 15); B.stat('karma', 1); return ok(`Você ligou, juntou a família e ${c.p.first} na calçada. Os bombeiros chegaram rápido. ${c.p.first} ganhou um tour no caminhão.`); } },
    { t: 'Tentar apagar com o extintor', cond: () => B.age() >= 14, fx: (G, c) => { B.bond(c.p, 12); if (B.chance(0.6)) return ok(`Você apagou o fogo como num filme de ação. ${c.p.first} supervisionou tudo da porta, com cara de chefe.`); B.stat('hea', -6); if (!menor()) B.money(-Math.min(B.price(4000), Math.max(0, B.cash()))); return ruim(`O fogo era maior que o extintor. Você saiu com fumaça no pulmão e ${c.p.first} no colo. Ninguém se feriu gravemente, mas a cozinha já era.`); } }
  ] });

// 16. pet pressente algo
B.ev({ id: 'pt_pressente', min: 10, max: 110, p: 0.035, setup: need(DOGCAT), icon: '🔮', dx: 'O aviso do bicho', title: 'Sexto sentido',
  text: (G, c) => `${c.p.first} passou o dia inquiet${ao(c.p)}, olhando para a porta e ${c.p.species === 'Gato' ? 'miando baixinho' : 'uivando baixinho'}. Dizem que os bichos pressentem as coisas...`,
  choices: [
    { t: 'Levar a capa de chuva por precaução', fx: (G, c) => B.chance(0.6) ? ok(`Caiu um temporal histórico e só você chegou sec${B.o()}. ${c.p.first} é ${B.gp(c.p, 'o meteorologista', 'a meteorologista')} oficial da família.`) : 'Não choveu. Mas uns parentes chegaram de surpresa para passar o fim de semana. O pressentimento estava certo, só o tipo de tempestade era outro.' },
    { t: (G, c) => `Jogar na loteria os números em que ${ele(c.p)} pisou`, cond: () => B.age() >= 18, fx: (G, c) => { B.money(-B.price(6)); if (B.chance(0.08)) { const v = B.price(B.rand(2000, 20000)); B.money(v); return ok(`Deu quadra! Você ganhou ${B.fmt(v)} com os números das patinhas de ${c.p.first}.`); } return `Não deu nada. ${c.p.first} ganhou um petisco pela tentativa mesmo assim.`; } },
    { t: (G, c) => `Pedir pra um adulto jogar os números em que ${ele(c.p)} pisou`, cond: () => B.age() < 18, fx: (G, c) => { const q = adultoCasa(); if (B.chance(0.08)) { B.stat('hap', 5); return ok(`${B.cap(q)} jogou os números das patinhas de ${c.p.first} e acertou uma quadra! O prêmio virou pizza pra casa toda, e ${c.p.first} ganhou a borda.`); } return `${B.cap(q)} jogou, não deu nada e disse que loteria é coisa de adulto mesmo. ${c.p.first} ganhou um petisco pela tentativa.`; } },
    { t: 'Ignorar: deve ser fome', fx: (G, c) => B.chance(0.5) ? `Era fome mesmo. ${c.p.first} jantou e dormiu feliz.` : `Dez minutos depois faltou luz no bairro inteiro. ${c.p.first} te olhou com aquela cara de "eu avisei".` }
  ] });

// 17. dia de vacinação
B.ev({ id: 'pt_vacina', min: 6, max: 110, p: 0.05, once: false, setup: need(DOGCAT), icon: '💉', title: 'Dia de vacinação',
  text: 'Campanha de vacinação antirrábica gratuita na pracinha! Fila de cachorro, gato e um senhor com um papagaio, só para dar uma olhada.',
  choices: [
    { t: (G, c) => `Levar ${c.p.first}`, fx: (G, c) => { B.stat('karma', 2); B.bond(c.p, 1); c.p.maxAge = (c.p.maxAge || 14) + (B.chance(0.3) ? 1 : 0); return ok(c.p.species === 'Gato' ? `${c.p.first} virou um tornado de unhas dentro da caixinha, mas tomou a vacina. Saiu com cara de quem vai processar a prefeitura.` : `${c.p.first} chorou antes da agulha e depois saiu se achando ${B.gp(c.p, 'o mais corajoso', 'a mais corajosa')} do mundo.`); } },
    { t: 'Levar com fantasia de super-herói para a foto', fx: (G, c) => { B.stat('karma', 2); B.stat('hap', 3); petFol(c.p, B.rand(50, 800)); return ok(`${c.p.first} foi vacinad${ao(c.p)} de capa e máscara. A foto foi parar na página da prefeitura.`); } },
    { t: 'Deixar para a próxima', fx: () => { B.stat('karma', -2); return ruim('Você deixou para depois. O depois nunca chega. Vacina em dia é amor também.'); } }
  ] });

// 18. pet viral
B.ev({ id: 'pt_viral', min: 12, max: 100, p: 0.025, setup: need(null, p => p.species !== 'Peixe'), icon: '🚀', dx: 'O bicho viralizou', title: 'Viralizou!',
  text: (G, c) => `Você filmou ${c.p.first} ${({ Cachorro: 'tentando pegar o próprio rabo até cair no sofá', Gato: 'tentando caber numa caixa de sapato três números menor', Papagaio: 'cantando sofrência com mais emoção que o cantor original', Hamster: 'enfiando 14 amendoins na bochecha', Porco: 'correndo de alegria com as orelhas voando', Bode: 'gritando igualzinho a uma pessoa', Coelho: 'dando pulinhos de felicidade no ar' })[c.p.species] || 'fazendo absolutamente nada, com muito carisma'}. O vídeo explodiu: 2 milhões de visualizações em um dia!`,
  choices: [
    { t: (G, c) => `Criar um perfil oficial para ${c.p.first}`, cond: () => B.age() >= 13, fx: (G, c) => { const h = igOpen(c.p, B.rand(20000, 120000)); B.stat('hap', 6); return ok(`Nasceu ${h}, com ${B.short(ptd(c.p).fol)} seguidores em uma semana. Marcas de ração já estão na sua caixa de entrada.`); } },
    { t: 'Postar no seu perfil e surfar a onda', fx: (G, c) => { if (!G.social && !(G.followers >= 1000)) { B.stat('hap', 2); return `Você nem tem Bobogram. Seu primo repostou o vídeo e ficou com toda a fama. ${c.p.first} nem ligou.`; } const g = B.rand(3000, 40000); B.followers(g); B.fame(1); return ok(`Você ganhou ${B.short(g)} seguidores. Todos perguntam por ${c.p.first}, nenhum por você.`); } },
    { t: 'Deixar quieto: fama não é para todo mundo', fx: (G, c) => { B.stat('karma', 1); return `Você não alimentou a fama. ${c.p.first} continua anônim${ao(c.p)}, feliz e cochilando.`; } }
  ] });

// 19. castração responsável
B.ev({ id: 'pt_castracao', min: 14, max: 100, p: 0.05, once: false, setup: need(DOGCAT, p => !ptd(p).fixed && !ptd(p).noFix && p.age >= 1 && p.age <= (p.maxAge || 14) * 0.6), icon: '✂️', dx: 'A castração', title: 'Papo sério no veterinário',
  text: (G, c) => `O veterinário explicou: castrar ${c.p.first} evita ninhadas sem lar, fugas por "romance" e até algumas doenças. Tem até mutirão com preço popular.`,
  choices: [
    { t: 'Castrar no mutirão', fx: (G, c) => { B.money(-B.price(150)); ptd(c.p).fixed = true; c.p.maxAge = (c.p.maxAge || 14) + 1; B.stat('karma', 3); return ok(`${c.p.first} voltou de cone, ${B.gp(c.p, 'dramático', 'dramática')}, como se tivesse lutado numa guerra. Antes de tirar o cone já estava correndo de novo. Atitude responsável!`); } },
    { t: 'Castrar numa clínica particular', fx: (G, c) => { const v = B.price(700); if (!B.pay(v)) { B.money(-B.price(150)); ptd(c.p).fixed = true; B.stat('karma', 3); return ok(`A clínica cabia no sonho, não no bolso. ${c.p.first} foi castrad${ao(c.p)} no mutirão mesmo, com o mesmo carinho.`); } ptd(c.p).fixed = true; c.p.maxAge = (c.p.maxAge || 14) + 1; B.stat('karma', 3); B.bond(c.p, 2); return ok(`${c.p.first} ganhou até roupinha cirúrgica estampada. Recuperação de ${B.gp(c.p, 'rei', 'rainha')}.`); } },
    { t: 'Não castrar', fx: (G, c) => { ptd(c.p).noFix = true; B.stat('karma', -1); return 'Você decidiu não castrar. O veterinário suspirou e deixou um folheto sobre ninhadas na sua bolsa.'; } }
  ] });

// 20. feira de adoção
B.ev({ id: 'pt_feira_adocao', min: 16, max: 85, p: 0.025, icon: '🏕️', title: 'Feira de adoção',
  text: 'Feira de adoção no parque! Dezenas de focinhos atrás das grades esperando um lar. Um cachorro velhinho, de focinho branco, te encara sem latir.',
  choices: [
    { t: 'Adotar um filhote saltitante', fx: () => { const s = B.pick(DOGCAT); const k = B.addPet({ species: s, age: 0 }); B.stat('karma', 4); B.stat('hap', 8); B.incFlag('pets'); return ok(`Você saiu da feira com ${k.first}, ${umSp(k)} que roeu o cadarço do seu tênis antes de chegar em casa.`); } },
    { t: 'Adotar o velhinho que ninguém escolhe', fx: () => { const k = B.addPet({ species: 'Cachorro', age: 9, name: B.pick(['Seu Juca', 'Vovô Bidu', 'Sargento', 'Seu Chico']), g: 'm', maxAge: 15, bond: 80 }); B.stat('karma', 8); B.stat('hap', 8); B.incFlag('pets'); B.memory(`Adotou ${k.first}, um cachorro idoso`, '🐕'); return ok(`${k.first} entrou em casa devagar, deitou no tapete e suspirou como quem finalmente chegou. Melhor decisão da sua vida.`); } },
    { t: () => `Ser voluntári${B.o()} da feira`, fx: () => { B.stat('karma', 4); B.stat('hap', 3); if (B.chance(0.35)) { const f = B.newNpc({ rel: 'amigo', age: B.clamp(B.age() + B.rand(-6, 6), 16, 90), bond: 60 }); return ok(`Você passou o dia ajudando nas adoções e fez amizade com ${B.name(f)}, outr${B.gp(f, 'o', 'a')} voluntári${B.gp(f, 'o', 'a')}.`); } return ok('Você passou o dia ajudando. Doze bichos foram para casa. Você voltou exaust' + B.o() + ' e feliz.'); } },
    { t: 'Só fazer carinho e ir embora', fx: () => { B.stat('hap', -1); return 'Você fez carinho em todos e foi embora com o coração partido. O velhinho te olhou até a curva.'; } }
  ] });

// 21. luto pelo pet
const LUTO_OBJ = { Cachorro: 'a coleira continua pendurada perto da porta', Gato: 'o arranhador continua no canto da sala, todo desfiado', Peixe: 'o aquário continua ligado, só com o castelinho', Papagaio: 'o poleiro continua na varanda', Hamster: 'a rodinha continua lá, parada', Cavalo: 'a sela continua pendurada no galpão' };
B.ev({ id: 'pt_luto', min: 4, max: 120, p: 0.5, once: false, cond: G => { const l = G.petlife && G.petlife.loss; return !!l && !l.done && G.me.age - l.at <= 1; }, setup: G => ({ l: G.petlife.loss }), icon: '🕊️', dx: (G, c) => `Saudade de ${c.l.name}`, title: 'Saudade',
  text: (G, c) => `A casa ficou silenciosa demais sem ${c.l.name}. ${B.cap(LUTO_OBJ[c.l.sp] || 'o cantinho de sempre continua do mesmo jeito')}, e às vezes você ainda olha para lá.`,
  choices: [
    { t: () => (B.sys.home && B.sys.home.predio && B.sys.home.predio() ? 'Fazer uma despedida na praça, com flores' : 'Fazer uma despedida no jardim, com flores'), fx: (G, c) => { c.l.done = true; B.stat('hap', 6); B.stat('karma', 1); return ok(`Você plantou uma muda de ipê ${B.sys.home && B.sys.home.predio && B.sys.home.predio() ? 'na praça, perto do banco' : `onde ${c.l.name} gostava de deitar`}. Toda primavera, ela floresce.`); } },
    { t: 'Guardar uma lembrança numa caixinha', fx: (G, c) => { c.l.done = true; B.stat('hap', 4); return ok(`Uma foto, a plaquinha com o nome, um pouco de pelo. Quando aperta a saudade, você abre a caixinha e sorri.`); } },
    { t: 'Doar a ração e os brinquedos para um abrigo', fx: (G, c) => { c.l.done = true; B.stat('karma', 4); B.stat('hap', 4); return ok(`Os bichos do abrigo comeram bem naquela semana. ${c.l.name} ia gostar disso.`); } },
    { t: 'Adotar outro bichinho quando o coração deixar', fx: (G, c) => { c.l.done = true; const s = DOGCAT.includes(c.l.sp) ? c.l.sp : B.pick(DOGCAT); const k = B.addPet({ species: s, age: B.rand(1, 6) }); B.stat('karma', 4); B.stat('hap', 8); return ok(`Meses depois, você visitou um abrigo. Substituir não dá, mas dá para dividir o amor que sobrou. ${k.first} te escolheu na hora.`); } }
  ] });

// 22. bode na rifa
B.ev({ id: 'pt_bode_rifa', min: 12, max: 85, p: 0.015, icon: '🐐', dx: 'O bode da rifa', title: 'Prêmio da rifa',
  text: 'Você comprou um número da rifa da quermesse só para ajudar a paróquia... e ganhou o prêmio principal: um bode. Vivo. Chamado Valdemar.',
  choices: [
    { t: 'Levar o Valdemar para casa', fx: () => { B.addPet({ species: 'Bode', name: 'Valdemar', g: 'm', icon: '🐐', maxAge: 15, age: 2, bond: 55 }); B.stat('hap', 6); return ok('Valdemar comeu o varal, duas camisas e um pouco da sua dignidade no primeiro dia. Você já ama esse bode.'); } },
    { t: 'Doar para um sítio-escola', fx: () => { B.stat('karma', 4); return ok('Valdemar virou a estrela do sítio-escola. As crianças fazem fila para dar capim, e ele se acha celebridade.'); } },
    { t: 'Trocar pelo segundo prêmio (uma batedeira)', fx: () => { B.addItem({ kind: 'item', name: 'Batedeira da quermesse', icon: '🎂', value: B.price(150) }); return 'Quem tinha ganhado a batedeira ficou com o Valdemar e está radiante. O primeiro bolo da batedeira foi para eles. Valdemar comeu a caixa.'; } }
  ] });

// 23. pavão no quintal
B.ev({ id: 'pt_pavao', min: 6, max: 95, p: 0.012, cond: () => !(B.sys.home && B.sys.home.predio && B.sys.home.predio()), icon: '🦚', dx: 'O pavão no telhado', title: 'Visita ilustre',
  text: 'Um pavão apareceu no seu quintal, abriu a cauda e ficou desfilando entre os varais.',
  choices: [
    { t: 'Procurar o dono', fx: () => { if (B.chance(0.6)) { const v = B.price(300); B.money(v); B.stat('karma', 2); return ok(`Ele tinha fugido de uma chácara vizinha. O dono veio buscar e te deu ${B.fmt(v)} de recompensa e uma pena de lembrança.`); } return 'O pavão continuou sem dono. Ele dormiu no seu muro e foi embora de manhã, como um hóspede de luxo que não paga a conta.'; } },
    { t: 'Deixar ficar e dar um nome nobre', fx: () => { const g = B.chance(0.5) ? 'm' : 'f'; const k = B.addPet({ species: 'Pavão', name: g === 'm' ? 'Barão das Penas' : 'Baronesa das Penas', g, icon: '🦚', maxAge: 20, age: 3, bond: 50 }); B.stat('hap', 5); return ok(`${k.first} agora mora no seu quintal. Lind${ao(k)} de doer e grita às 5h da manhã. Os vizinhos estão divididos.`); } },
    { t: 'Tirar 300 fotos', fx: G => { B.skill('fotografia', 3); if (G.social) B.followers(B.rand(200, 3000)); B.stat('hap', 3); return 'Uma das 300 ficou perfeita: o pavão de cauda aberta com o pôr do sol. Virou papel de parede da família toda.'; } }
  ] });

// 24-26. capivara
const capiArt = (cp, up) => (cp.g === 'f' ? (up ? 'A ' : 'a ') : (up ? 'O ' : 'o ')) + cp.name;
const CAPI = [['Dona Capivalda', 'f'], ['Seu Capibaldo', 'm'], ['Capitu', 'f'], ['Josefina', 'f'], ['Bartolomeu', 'm'], ['Dona Zuleide', 'f']];
const newCapi = () => { const n = B.pick(CAPI); return { name: n[0], g: n[1], visits: 1, met: B.age(), last: B.age(), gone: false }; };
B.ev({ id: 'pt_capivara', min: 6, max: 95, p: 0.03, cond: G => !(G.petlife && G.petlife.capi) && (G.evDone || {}).rz_capivara == null, icon: '🦫', dx: 'A amizade com a capivara', title: 'Uma amiga do lago',
  text: 'No parque, uma capivara saiu da lagoa, sentou do seu lado no gramado e ficou ali, em paz, como quem já te conhecia de outras vidas.',
  choices: [
    { t: 'Dar um nome para ela', fx: () => { const cp = st().capi = newCapi(); cp.nm = 1; B.stat('hap', 4); return ok(`Você batizou: ${cp.name}. ${capiArt(cp, true)} piscou devagar, o que em capivarês significa "fechado".`); } },
    { t: 'Sentar em silêncio e curtir a paz', fx: () => { st().capi = newCapi(); B.stat('hap', 6); return ok('Vinte minutos de sol, vento e uma capivara do lado. Na hora de ir embora, foi ela que levantou primeiro.'); } },
    { t: 'Tentar levar para casa', fx: () => { st().capi = newCapi(); B.stat('karma', -2); if (menor()) return ruim(`Capivara é animal silvestre: o lugar dela é na natureza. Um fiscal ambiental explicou isso com muita paciência, primeiro pra você e depois, com mais detalhes, ${B.npcs(['mae', 'pai']).filter(p => !p.away).length > 1 ? 'pros seus pais' : 'pra sua família'}. Ela não guardou rancor.`); B.money(-B.price(300)); return ruim('Capivara é animal silvestre: o lugar dela é na natureza. Um fiscal ambiental explicou isso com muita paciência e uma multa educativa. Ela não guardou rancor.'); } }
  ] });
// p era 0.2: a capivara aparecia quase todo ano
B.ev({ id: 'pt_capivara_volta', min: 7, max: 110, p: 0.1, once: false, cond: G => { const cp = G.petlife && G.petlife.capi; return !!cp && !cp.gone && cp.last < G.me.age; }, icon: '🦫',
  fx: G => {
    const cp = G.petlife.capi, prev = cp.last; cp.visits++; cp.last = G.me.age;
    if (cp.visits >= 10 && B.chance(0.5)) { cp.gone = true; B.stat('hap', 2); return `${capiArt(cp, true)} não apareceu este ano. O pessoal do parque contou que ${cp.g === 'f' ? 'ela' : 'ele'} está velhinh${cp.g === 'f' ? 'a' : 'o'}, curtindo a aposentadoria na beira do rio com a família. Foram ${cp.visits - 1} anos de visitas.`; }
    B.stat('hap', 3);
    if (cp.visits === 5) B.memory(`${cp.visits} anos de amizade com ${capiArt(cp)}, a capivara do parque`, '🦫');
    if (cp.visits === 2 && !cp.nm) return `A capivara voltou e sentou do seu lado de novo. Dessa vez você escolheu um nome: ${cp.name}. Ela piscou devagar.`;
    if (cp.visits === 2) return `${capiArt(cp, true)} voltou e te reconheceu! Sentou do seu lado ${prev === G.me.age - 1 ? 'como no ano passado' : 'como da última vez'}.`;
    return B.pick([`${capiArt(cp, true)} apareceu de novo, pontual como Copa do Mundo. Vocês dividiram uma tarde de sol.`, `${capiArt(cp, true)} voltou com um passarinho nas costas. Turma completa.`, `Você levou uma melancia para o parque e ${capiArt(cp)} surgiu na hora. Coincidência? Jamais.`, `${capiArt(cp, true)} virou celebridade do bairro e agora tem até placa no parque. Mas sempre senta do seu lado.`, `${capiArt(cp, true)} entrou na lagoa, saiu, sacudiu e te molhou inteir${B.o()}. Amizade é isso.`]);
  } });
B.ev({ id: 'pt_capivara_familia', min: 8, max: 110, p: 0.25, cond: G => { const cp = G.petlife && G.petlife.capi; return !!cp && !cp.gone && cp.visits >= 3; }, icon: '🦫', dx: 'A família da lagoa', title: 'A família cresceu',
  text: G => `${capiArt(G.petlife.capi, true)} apareceu com quatro capivarinhas enfileiradas atrás. O parque parou para ver.`,
  choices: [
    { t: 'Fazer um abaixo-assinado para proteger a lagoa', fx: G => { B.stat('karma', 6); B.stat('hap', 5); B.memory('Ajudou a proteger a lagoa das capivaras', '🌿'); return ok(`Mil assinaturas depois, a prefeitura transformou a lagoa em área protegida. ${capiArt(G.petlife.capi, true)} aprovou com um bocejo.`); } },
    { t: 'Fotografar a família toda', fx: G => { B.skill('fotografia', 2); if (G.social) B.followers(B.rand(500, 8000)); B.stat('hap', 4); return 'A foto das cinco capivaras em fila ganhou o concurso de fotografia do jornal da cidade.'; } },
    { t: () => 'Só admirar, emocionad' + B.o(), fx: () => { B.stat('hap', 6); return 'Você ficou ali uma hora, sorrindo à toa. Algumas coisas não precisam de foto.'; } }
  ] });

// 27-28. cavalo
// cada geração da família conhece um cavalo diferente
const CAV = () => ['Trovão', 'Baio', 'Cometa', 'Jagunço', 'Sabiá'][((B.G.gen || 1) - 1) % 5];
B.ev({ id: 'pt_cavalo_sitio', min: 18, max: 90, p: 0.12, cond: G => farm(G), icon: '🐴', title: 'Um cavalo para o sítio',
  text: () => `Um vizinho do sítio está se mudando para a cidade e não tem como levar o ${CAV()}, um cavalo velho, manso e viciado em cenoura.`,
  choices: [
    { t: () => `Ficar com o ${CAV()}`, fx: () => { B.addPet({ species: 'Cavalo', name: CAV(), g: 'm', age: 18, maxAge: 28, bond: 65 }); B.stat('karma', 4); B.stat('hap', 6); return ok(`Agora você tem um cavalo, um chapéu de palha e zero ideia do que está fazendo. O ${CAV()} vai te ensinar.`); } },
    { t: 'Comprar também um potro num leilão', fx: () => { const v = B.price(30000); if (!B.pay(v)) { B.addPet({ species: 'Cavalo', name: CAV(), g: 'm', age: 18, maxAge: 28, bond: 65 }); B.stat('karma', 4); return `O potro ficou caro demais, mas você ficou com o ${CAV()}. Ele não liga para pedigree.`; } B.addPet({ species: 'Cavalo', name: CAV(), g: 'm', age: 18, maxAge: 28, bond: 65 }); const k = B.addPet({ species: 'Cavalo', name: B.pick(['Relâmpago', 'Estrela', 'Pé de Pano', 'Faísca']), age: 1, maxAge: 28 }); B.stat('hap', 8); return ok(`Por ${B.fmt(v)} você comprou ${k.first}, e o ${CAV()} virou professor de potro. O sítio agora tem estábulo.`); } },
    { t: 'Recusar, mas indicar um haras-escola', fx: () => { B.stat('karma', 1); return `O ${CAV()} foi para um haras-escola, onde dá voltinhas com crianças e ganha cenoura de hora em hora. Aposentadoria dos sonhos.`; } }
  ] });
B.ev({ id: 'pt_cavalgada', min: 10, max: 90, p: 0.07, once: false, setup: need('Cavalo', p => p.age >= 3), icon: '🤠', title: 'Cavalgada!',
  text: (G, c) => `Vai ter cavalgada e festa do peão na cidade! ${c.p.first} está de crina escovada e casco engraxado.`,
  choices: [
    { t: 'Participar da cavalgada', fx: (G, c) => { B.stat('hap', 6); B.stat('hea', 2); B.bond(c.p, 5); return ok(`Você e ${c.p.first} desfilaram pela cidade ao som de modão. Você caiu só uma vez, e foi do banquinho.`); } },
    { t: 'Inscrever no concurso de marcha', fx: (G, c) => { if (B.chance(0.35 + tricks(c.p).length * 0.08)) { const v = B.price(2000); B.money(v); ptd(c.p).wins++; B.bond(c.p, 6); return ok(`${c.p.first} marchou tão bonito que levou a faixa e ${B.fmt(v)}!`); } return `${c.p.first} parou no meio da pista para comer a decoração de palha. O público amou, os jurados nem tanto.`; } },
    { t: 'Ficar no sítio e dar cenoura', fx: (G, c) => { B.bond(c.p, 3); return `Vocês ouviram a festa de longe. ${c.p.first} comeu 2 kg de cenoura e ficou em paz.`; } }
  ] });

// 29. gato que adota você
B.ev({ id: 'pt_gato_adota', min: 10, max: 100, p: 0.02, icon: '🐈', dx: 'O gato que adotou você', title: 'Adoção ao contrário',
  text: 'Há semanas, um gato laranja aparece na sua janela, entra, come, dorme na sua cama e vai embora. Hoje ele chegou e simplesmente não foi mais.',
  choices: [
    { t: () => `Aceitar: você foi adotad${B.o()}`, fx: () => { const k = B.addPet({ species: 'Gato', name: B.pick(['Mostarda', 'Laranjinha', 'Lasanha', 'Cenoura', 'Tangerina']), g: 'm', age: B.rand(1, 5), bond: 70 }); B.stat('hap', 8); B.stat('karma', 2); return ok(`${k.first} não pediu para morar com você. Ele comunicou. Na mesma noite já reclamava do horário do jantar.`); } },
    { t: 'Procurar se ele tem dono', fx: () => { if (B.chance(0.5)) { B.stat('hap', 4); return 'Ele tem dono, na rua de trás! Vocês combinaram guarda compartilhada: semana lá, fim de semana aqui. O gato aprovou o acordo.'; } const k = B.addPet({ species: 'Gato', name: 'Laranjinha', g: 'm', age: B.rand(1, 5), bond: 70 }); B.stat('hap', 6); return ok(`${k.first} agora tem nome, vacina e o seu travesseiro.`); } },
    { t: 'Fechar a janela', fx: () => { const k = B.addPet({ species: 'Gato', name: 'Teimoso', g: 'm', age: B.rand(1, 5), bond: 60 }); B.stat('hap', 4); return `Ele ficou do lado de fora te olhando. Você durou quatro minutos. ${k.first} entrou e agora mora aqui.`; } }
  ] });

// 30-31. passarinho ferido
B.ev({ id: 'pt_passarinho', min: 6, max: 95, p: 0.035, icon: '🐦', dx: 'O passarinho machucado', title: 'Asinha machucada',
  text: 'Um passarinho caiu na calçada com a asa machucada, piando baixinho.',
  choices: [
    { t: 'Levar a um centro de reabilitação de animais silvestres', fx: () => { B.setFlag('pt_bird'); B.stat('karma', 5); B.stat('hap', 4); B.memory('Salvou um passarinho ferido', '🐦'); return ok('Os biólogos cuidaram da asinha e, um mês depois, te mandaram o vídeo da soltura. Você assistiu umas 40 vezes.'); } },
    { t: 'Cuidar numa caixa de sapato e soltar depois', fx: () => { B.stat('karma', 3); if (B.chance(0.65)) { B.setFlag('pt_bird'); return ok('Uma semana de papinha e muito cuidado. Ele voou do seu dedo direto para a mangueira do quintal.'); } return 'Você percebeu que não sabia cuidar direito e levou ao centro de reabilitação. Lá ele se recuperou. Pedir ajuda também é cuidar.'; } },
    { t: 'Colocar numa gaiola e ficar com ele', fx: () => { B.stat('karma', -6); if (menor()) return ruim(`Ave silvestre não é pet. Um vizinho chamou a fiscalização, que levou o passarinho para reabilitação e deu um sermão de 40 minutos em você e ${B.npcs(['mae', 'pai']).filter(p => !p.away).length > 1 ? 'nos seus pais' : 'na sua família'}.`); B.money(-B.price(500)); return ruim('Ave silvestre não é pet. Um vizinho chamou a fiscalização, que levou o passarinho para reabilitação e te deu uma multa e um sermão de 40 minutos.'); } }
  ] });
B.ev({ id: 'pt_passarinho_volta', min: 7, max: 110, p: 0.25, cond: () => !!B.flag('pt_bird'), icon: '🐦',
  fx: () => { B.stat('hap', 4); return 'Um sabiá pousou na sua janela e cantou até o almoço. Você jura que é aquele passarinho que você salvou.'; } });

// 32-33. cachorro do vizinho
B.ev({ id: 'pt_vizinho_viaja', min: 12, max: 85, p: 0.035, icon: '🐕', title: 'Babá de cachorro',
  text: 'O vizinho vai viajar e pediu para você cuidar do Tufão, um rottweiler de 50 kg que acha que é cachorro de colo.',
  choices: [
    { t: 'Topar (e cobrar um cachê)', fx: () => { const v = B.price(B.rand(200, 600)); B.money(v); return ok(`Você ganhou ${B.fmt(v)}. ${B.pick(['Tufão dormiu na sua cama todas as noites e roncou mais alto que seu tio.', 'Tufão comeu um chinelo seu, mas compensou com muito amor.', 'Tufão sentou no seu colo para ver novela. Os 50 kg.'])}`); } },
    { t: 'Topar de graça, por amizade', fx: () => { B.stat('karma', 3); B.stat('hap', 4); return ok(`Uma semana de passeios, baba e lambidas. O vizinho voltou com ${B.age() < 18 ? 'uma caixa de bombom' : 'uma garrafa de cachaça artesanal'} de presente.`); } },
    { t: 'Inventar que tem alergia', fx: () => { B.stat('karma', -1); return 'Você deu um show de espirro de mentira. Ele acreditou e deixou o Tufão com a sogra dele.'; } }
  ] });
B.ev({ id: 'pt_vizinho_latido', min: 14, max: 90, p: 0.03, icon: '🔊', dx: 'Os latidos e o vizinho', title: 'Sinfonia da madrugada',
  text: 'O cachorro do vizinho late da novela ao galo. No escuro ele improvisa, em cima da mesma nota.',
  choices: [
    { t: 'Conversar com o vizinho com educação', fx: () => { B.stat('karma', 1); if (B.chance(0.6)) return ok('O cachorro estava sozinho e entediado. O vizinho passou a levá-lo para passear e a madrugada voltou a ser silenciosa.'); return 'O vizinho disse que o cachorro "tem personalidade". A personalidade late até as 5h.'; } },
    { t: 'Gravar os latidos e fazer um remix', fx: G => { B.stat('hap', 4); if (G.social) { const g = B.rand(1000, 20000); B.followers(g); return ok(`O "Funk do Totó" bombou: +${B.short(g)} seguidores. O cachorro nem ficou sabendo.`); } return 'Você fez o "Funk do Totó" e mostrou para a família. A tia achou lindo e mandou no grupo.'; } },
    { t: () => `Reclamar no grupo ${noPredio() ? 'do condomínio' : 'da rua'}`, fx: () => { B.stat('hap', -2); return '47 mensagens, 3 brigas, 1 figurinha de cachorro e nenhuma solução. O latido continua.'; } }
  ] });

// 34. ninhada surpresa
B.ev({ id: 'pt_ninhada_surpresa', min: 6, max: 100, p: 0.05, once: false, setup: () => { const c = need(DOGCAT, p => p.g === 'f' && !ptd(p).fixed && p.age >= 1 && p.age <= (p.maxAge || 14) * 0.6 && (ptd(p).noFix || B.chance(0.4)))(); if (c) c.n = B.rand(3, c.p.species === 'Cachorro' ? 6 : 5); return c; }, icon: '🍼', dx: 'Filhotes no armário', title: 'Surpresa no armário!',
  text: (G, c) => `${c.p.first} não estava gordinha: estava grávida! Nasceram ${c.n} filhotes dentro do seu armário de toalhas.`,
  choices: [
    { t: 'Encontrar lares responsáveis para todos', fx: (G, c) => { ptd(c.p).fixed = true; const r = litterRes(c.p, c.n || 3, 0); r.t += ` E ${c.p.first} já tem castração marcada.`; return r; } },
    { t: 'Ficar com um e doar os outros', fx: (G, c) => { ptd(c.p).fixed = true; const r = litterRes(c.p, c.n || 3, 1); r.t += ` A castração de ${c.p.first} já está agendada.`; return r; } },
    { t: 'Vender os filhotes', cond: () => B.age() >= 16, fx: (G, c) => { ptd(c.p).fixed = true; const r = litterRes(c.p, c.n || 3, 2); r.t += ` E o veterinário convenceu você a castrar ${c.p.first}.`; return r; } }
  ] });

// 35. passeador de cães
B.ev({ id: 'pt_passeador', min: 13, max: 30, p: 0.035, cond: G => !G.job, icon: '🦮', title: 'Vaga: passeador de cães',
  text: 'Você viu um anúncio no poste: "Procura-se passeador de cães. Paga bem, exige pernas."',
  choices: [
    { t: 'Passear com 8 cães de uma vez', fx: () => { B.money(B.price(1500)); if (B.chance(0.5)) { B.stat('hea', -3); return ruim(`Os 8 viram um gato ao mesmo tempo. Você foi arrastad${B.o()} por três quarteirões, mas recebeu ${B.fmt(B.price(1500))}.`); } B.stat('hea', 3); return ok(`Você parecia um maestro de coleiras. Ganhou ${B.fmt(B.price(1500))} e panturrilhas de atleta.`); } },
    { t: 'Pegar só 2 cães, com calma', fx: () => { B.money(B.price(500)); B.stat('hea', 2); B.stat('hap', 3); return ok(`Passeios tranquilos, ${B.fmt(B.price(500))} no bolso e dois novos melhores amigos peludos.`); } },
    { t: 'Recusar', fx: () => 'Você recusou. As suas pernas agradecem; o seu bolso, nem tanto.' }
  ] });

// 36. aniversário do pet
B.ev({ id: 'pt_aniversario', min: 6, max: 110, p: 0.035, once: false, setup: need(null, p => p.age >= 1), icon: '🎂', title: 'Parabéns, pet!',
  text: (G, c) => `Hoje ${c.p.first} completa ${B.anos(c.p.age)}!`,
  choices: [
    { t: 'Festa com bolo de carne e chapeuzinho', fx: (G, c) => { B.money(-B.price(150)); B.bond(c.p, 6); B.stat('hap', 5); petFol(c.p, B.rand(50, 600)); return ok(`${c.p.first} usou o chapeuzinho por 4 segundos e comeu o bolo em 2. Festa inesquecível (para você).`); } },
    { t: 'Um petisco especial e muito cafuné', fx: (G, c) => { B.bond(c.p, 4); B.stat('hap', 2); return ok(`Simples e perfeito. ${c.p.first} dormiu no seu colo, de barriga cheia.`); } },
    { t: 'Convidar os pets da vizinhança', fx: (G, c) => { B.money(-B.price(200)); B.stat('hap', 6); B.bond(c.p, 4); return 'Cinco cachorros, dois gatos e um papagaio. Sobrou só o chapeuzinho, e mesmo assim mordido.'; } }
  ] });

// 37. preço da ração
B.ev({ id: 'pt_racao', min: 16, max: 100, p: 0.035, setup: need(DOGCAT), icon: '🥫', dx: 'O preço da ração', title: 'Ração de ouro',
  text: 'O preço da ração subiu de novo. O pacote de 15 kg agora custa o mesmo que um rim.',
  choices: [
    { t: 'Continuar com a ração premium', fx: (G, c) => { const v = B.price(1200); B.money(-v); B.bond(c.p, 3); return `Mais ${B.fmt(v)} no ano. ${c.p.first} come melhor que você, e está tudo bem.`; } },
    { t: 'Trocar pela marca "Bobo Can"', fx: (G, c) => B.chance(0.7) ? `${c.p.first} cheirou a ração nova, te olhou com desdém... e comeu tudo.` : `${c.p.first} fez greve de fome por seis horas. Depois comeu escondid${ao(c.p)} para não dar o braço a torcer.` },
    { t: 'Fazer comida natural (receita do veterinário)', cond: () => B.cash() >= B.price(400), fx: (G, c) => { B.money(-B.price(400)); B.skill('culinaria', 3); B.bond(c.p, 5); c.p.maxAge = (c.p.maxAge || 14) + (B.chance(0.3) ? 1 : 0); return ok(`Você virou chef de pet: frango, abóbora e arroz. ${c.p.first} agora te segue até o banheiro na esperança de um prato extra.`); } }
  ] });

// 38. pet acima do peso
B.ev({ id: 'pt_dieta', min: 8, max: 110, p: 0.035, once: false, setup: needMark(['Cachorro', 'Gato', 'Porco', 'Coelho', 'Hamster'], null, 'diet'), icon: '⚖️', dx: 'A dieta do bicho', title: 'A balança não perdoa',
  text: (G, c) => `No veterinário, a balança apitou: ${c.p.first} está acima do peso. "Isso aqui é um pet ou uma almofada?", brincou o veterinário.`,
  choices: [
    { t: 'Dieta e passeios diários', fx: (G, c) => { B.bond(c.p, 2); B.stat('hea', 3); c.p.maxAge = (c.p.maxAge || 14) + 1; return ok(`Vocês dois ${B.age() < 18 ? 'andaram o bairro inteiro' : 'emagreceram'}: ${c.p.first} por saúde, você por arrasto.`); } },
    { t: 'Trocar o petisco por cenourinha', fx: (G, c) => { B.bond(c.p, -1); c.p.maxAge = (c.p.maxAge || 14) + 1; return `${c.p.first} aceitou a cenoura com a cara de quem foi traíd${ao(c.p)}. Mas emagreceu.`; } },
    { t: (G, c) => `Ah, mas é fofinh${ao(c.p)} assim`, fx: (G, c) => { B.bond(c.p, 3); c.p.maxAge = Math.max(c.p.age + 1, (c.p.maxAge || 14) - 1); return ruim(`O veterinário fez cara de reprovação. ${c.p.first} fez cara de felicidade. A saúde fez cara de preocupação.`); } }
  ] });

// 39. o pet que arranja amigos (e amores)
B.ev({ id: 'pt_pet_parque', min: 16, max: 75, p: 0.035, setup: need('Cachorro'), icon: '🍦', dx: 'O bicho cupido no parque', title: 'Cupido de coleira',
  text: (G, c) => `No parque, ${c.p.first} disparou e foi direto para uma pessoa sentada no banco, lambendo o sorvete dela inteirinho.`,
  choices: [
    { t: 'Pedir desculpas e pagar outro sorvete', fx: (G, c) => { const f = B.newNpc({ rel: 'amigo', age: B.clamp(B.age() + B.rand(-6, 6), 16, 95), bond: 55 }); B.stat('hap', 3); return ok(`O sorvete virou conversa, a conversa virou amizade. ${B.name(f)} agora passeia com vocês todo domingo.`); } },
    { t: 'Aproveitar e puxar papo (com segundas intenções)', cond: () => B.age() >= 18 && !B.partner(), fx: (G, c) => { const P = B.sys.people; const g = P && P.prefG ? P.prefG() : (B.me().g === 'm' ? 'f' : 'm'); if (B.chance(0.45 + (B.trait('carismatico') ? 0.15 : 0))) { const n = B.newNpc({ rel: 'namorado', g, age: B.clamp(B.age() + B.rand(-5, 6), 18, 90), bond: B.rand(55, 75) }); n.together = 0; B.stat('hap', 10); B.memory(`Conheceu ${B.first(n)} graças a ${c.p.first}`, '💘'); return ok(`Um sorvete, um passeio, um jantar... Você e ${B.first(n)} estão namorando! ${c.p.first} cobra comissão em petiscos.`); } B.stat('hap', -2); return 'A pessoa riu, agradeceu o sorvete e foi embora. Pelo menos fez carinho no cachorro.'; } },
    { t: 'Fingir que o cachorro não é seu', fx: (G, c) => { B.bond(c.p, -2); return `${c.p.first} voltou correndo e pulou no seu colo, abanando o rabo. Disfarce: destruído.`; } }
  ] });

// 40. coelho rói os fios
B.ev({ id: 'pt_coelho_fios', min: 8, max: 100, p: 0.05, setup: need('Coelho'), icon: '🔌', dx: 'O coelho e o fio da internet', title: 'Sem internet',
  text: (G, c) => `${c.p.first} roeu o fio da internet bem na hora da sua ${B.officeJob() ? 'reunião mais importante do ano' : B.inSchool() || B.age() < 18 ? 'prova online' : 'chamada de vídeo com a família'}.`,
  choices: [
    { t: 'Proteger todos os fios com conduíte', fx: () => { B.money(-B.price(150)); return 'Agora sua casa parece um bunker, mas a internet sobrevive.'; } },
    { t: 'Comprar feno e brinquedos de roer', fx: (G, c) => { B.money(-B.price(80)); B.bond(c.p, 4); ptd(c.p).toys.push('Kit de roer'); return ok(`${c.p.first} trocou os fios por galhinhos de maçã. Todo mundo saiu ganhando.`); } },
    { t: 'Usar como desculpa oficial', fx: () => B.chance(0.7) ? ok(`${B.hasJob() ? 'Seu chefe acreditou. Ele' : B.inSchool() || B.age() < 18 ? 'O professor acreditou. Ele' : 'A família acreditou. Metade dela'} também tem coelho.`) : ruim('Ninguém acreditou. "O coelho comeu a internet" entrou para a lista de piores desculpas do ano.') }
  ] });

// 41. IBAMA e os exóticos
B.ev({ id: 'pt_exotico', min: 16, max: 100, p: 0.12, once: false, setup: need(EXOTIC), icon: '🚔', dx: 'O bicho e a fiscalização', title: 'Visita da fiscalização',
  text: (G, c) => `Fiscais do IBAMA bateram na sua porta: denúncia de animal silvestre em casa. No caso, ${c.p.first}, ${umSp(c.p)}.`,
  choices: [
    { t: (G, c) => `Entregar ${c.p.first} a um santuário`, fx: (G, c) => { c.p.alive = false; c.p.cause = 'foi morar num santuário'; c.p.rel = 'conhecido'; B.stat('karma', 6); B.stat('hap', -4); return ok(`Doeu, mas foi o certo. ${c.p.first} agora vive num santuário com espaço, cuidados e outros da espécie. Você pode visitar.`); } },
    { t: 'Tentar esconder', fx: (G, c) => { B.stat('karma', -3); if (B.chance(0.5)) { const v = B.price(15000); B.money(-v); c.p.alive = false; c.p.cause = 'apreendido pelo IBAMA'; c.p.rel = 'conhecido'; return ruim(`Os fiscais acharam ${c.p.first} atrás da cortina. Multa de ${B.fmt(v)}, e ${ele(c.p)} foi levad${ao(c.p)} para um centro de triagem.`); } return 'Os fiscais foram embora... por enquanto. Você sabe que isso não vai durar.'; } },
    { t: 'Jurar que é "um gato grande"', cond: (G, c) => c.p.species === 'Tigre', fx: (G, c) => { const v = B.price(20000); B.money(-v); c.p.alive = false; c.p.cause = 'foi morar num santuário'; c.p.rel = 'conhecido'; B.stat('karma', -2); return ruim(`Os fiscais riram por dez minutos e levaram ${c.p.first} para um santuário mesmo assim. Multa: ${B.fmt(v)}.`); } }
  ] });

// 42. cobra sumiu
B.ev({ id: 'pt_cobra_sumiu', min: 12, max: 100, p: 0.05, setup: need('Cobra'), icon: '🐍', dx: 'A cobra sumida', title: 'Fuga do terrário',
  text: (G, c) => `${c.p.first} escapou do terrário. Em algum lugar ${noPredio() ? 'do prédio' : 'da rua'} tem uma cobra passeando.`,
  choices: [
    { t: () => (noPredio() ? 'Avisar o síndico' : 'Avisar a vizinhança'), fx: (G, c) => { B.stat('hap', -2); B.stat('karma', 1); if (!noPredio()) return `Pânico no grupo da rua. ${c.p.first} foi encontrad${ao(c.p)} enrolad${ao(c.p)} no aquecedor da casa 201, dormindo. O morador da 201 se mudou.`; return `Pânico no grupo do condomínio. ${c.p.first} foi encontrad${ao(c.p)} enrolad${ao(c.p)} no aquecedor do 201, dormindo. O morador do 201 se mudou.`; } },
    { t: 'Procurar em silêncio', fx: (G, c) => B.chance(0.7) ? `Você achou ${c.p.first} dentro da sua caixa de sapatos. Ninguém nunca soube.` : ruim(`Quem achou ${c.p.first} foi a vizinha, dentro da máquina de lavar. O grito foi ouvido em três bairros.`) }
  ] });

// 43. filho pede um pet
B.ev({ id: 'pt_filho_pede', min: 25, max: 70, p: 0.06, setup: () => { const k = B.pick(B.kids().filter(x => x.age >= 5 && x.age <= 12)); return k ? { k } : null; }, icon: '🙏', dx: 'O pedido de bicho', title: 'Por favorzinho',
  text: (G, c) => `${B.first(c.k)} fez um cartaz, uma apresentação de slides e um abaixo-assinado (com uma assinatura): quer um bichinho de estimação.`,
  choices: [
    { t: 'Adotar um cachorro no abrigo', fx: (G, c) => { const p = B.addPet({ species: 'Cachorro', age: B.rand(0, 4) }); B.bond(c.k, 10); B.stat('karma', 3); B.stat('hap', 6); return ok(`${B.first(c.k)} e ${p.first} viraram inseparáveis. Quem leva para passear é você, claro.`); } },
    { t: 'Começar com um peixinho, para testar', fx: (G, c) => { const p = B.addPet({ species: 'Peixe', age: 0 }); B.bond(c.k, 3); return `${B.first(c.k)} batizou o peixe de ${p.first} e conversa com ele antes de dormir.`; } },
    { t: 'Um hamster, se prometer cuidar', fx: (G, c) => { const p = B.addPet({ species: 'Hamster', age: 0 }); B.bond(c.k, 6); return ok(`${B.first(c.k)} prometeu cuidar de ${p.first}. Cuidou por três semanas, depois virou tarefa sua. Clássico.`); } },
    { t: 'Hoje não', fx: (G, c) => { B.bond(c.k, -5); return `${B.first(c.k)} saiu batendo o pé e agora desenha cachorros em todas as paredes.`; } }
  ] });

// 44. ladrão e o cão de guarda
B.ev({ id: 'pt_ladrao', min: 18, max: 100, p: 0.02, setup: () => { const l = pets('Cachorro'); return l.length ? { p: B.pick(l), brave: B.chance(0.5) } : null; }, icon: '🦹', dx: 'O ladrão e o bicho', title: 'Visita indesejada',
  text: (G, c) => c.brave ? `De madrugada, alguém tentou ${noPredio() ? 'abrir a sua porta' : 'pular o seu muro'}. ${c.p.first} latiu tanto que o ladrão saiu correndo e deixou um chinelo para trás.` : `De madrugada, alguém tentou ${noPredio() ? 'abrir a sua porta' : 'pular o seu muro'}. ${c.p.first} foi receber o ladrão abanando o rabo e lambendo a mão dele. O ladrão ficou tão sem graça que foi embora.`,
  choices: [
    { t: 'Dar um bife de prêmio', fx: (G, c) => { B.bond(c.p, 8); return ok(c.brave ? `${c.p.first} comeu o bife como quem recebe uma medalha.` : `${c.p.first} ganhou um bife pela "estratégia de constrangimento". Funcionou, não funcionou?`); } },
    { t: 'Colocar a placa "Cuidado com o cão"', fx: () => { B.money(-B.price(40)); return 'A placa assusta mais que o cachorro. Segurança garantida.'; } },
    { t: 'Contar a história no grupo do bairro', fx: (G, c) => { B.stat('hap', 3); return `A história de ${c.p.first} virou lenda do bairro. ${c.brave ? `Agora todos pedem para ${ele(c.p)} vigiar a rua.` : `Agora todos querem conhecer ${B.gp(c.p, 'o cachorro mais simpático', 'a cachorra mais simpática')} da cidade.`}`; } }
  ] });

// 45. fogos de artifício
B.ev({ id: 'pt_fogos', min: 6, max: 110, p: 0.06, once: false, setup: need(DOGCAT), icon: '🎆', title: 'Medo dos fogos',
  text: (G, c) => `Noite de Réveillon: os fogos começaram e ${c.p.first} se escondeu tremendo atrás da máquina de lavar.`,
  choices: [
    { t: (G, c) => `Ficar com ${ele(c.p)} no banheiro, com música calma`, fx: (G, c) => { B.bond(c.p, 8); B.stat('karma', 2); B.stat('hap', -1); return ok('Você perdeu a contagem regressiva, mas ganhou o abraço mais importante da noite.'); } },
    { t: 'Abafador de orelha e blusinha calmante', fx: (G, c) => { B.money(-B.price(150)); B.bond(c.p, 5); return ok(`Com abafador e blusinha, ${c.p.first} dormiu no meio do barulho. Tecnologia a serviço do amor.`); } },
    { t: (G, c) => `Deixar ${ele(c.p)} sozinh${ao(c.p)} e ir para a festa`, fx: (G, c) => { B.bond(c.p, -10); B.stat('karma', -3); return ruim(`Quando você voltou, ${c.p.first} tinha cavado um buraco no sofá de tanto medo. E te recebeu com festa mesmo assim, o que doeu mais.`); } }
  ] });

// 46. pet perdido encontrado
B.ev({ id: 'pt_perdido_achado', min: 8, max: 95, p: 0.03, icon: '🏷️', dx: 'O bicho perdido', title: 'Biscoito perdido',
  text: 'Você encontrou um cachorrinho de coleira, perdido e assustado, numa avenida movimentada. Na plaquinha: "Me chamo Biscoito. Minha família me ama." E um telefone.',
  choices: [
    { t: 'Ligar para o telefone da plaquinha', fx: () => { const v = B.price(B.rand(200, 800)); B.money(v); B.stat('karma', 5); B.stat('hap', 5); return ok(`A família chegou chorando. A menina te deu um desenho e o pai, ${B.fmt(v)} de recompensa. O desenho vale mais.`); } },
    { t: 'Postar no grupo do bairro', fx: () => { B.stat('karma', 3); if (B.chance(0.8)) return ok('Em duas horas, o post foi compartilhado 600 vezes e a família apareceu. Biscoito saiu abanando o rabo.'); B.stat('karma', 1); return 'Ninguém respondeu, então você ligou para o número da plaquinha (estava lá o tempo todo). Final feliz mesmo assim.'; } },
    { t: 'Ficar com ele', fx: () => { B.stat('karma', -6); B.stat('hap', -2); return ruim('Uma semana depois, você viu os cartazes da família em todos os postes. Devolveu o Biscoito com vergonha. Eles agradeceram mesmo assim, e isso foi o pior castigo.'); } }
  ] });

// 47. herança da gata milionária
B.ev({ id: 'pt_heranca_gata', min: 18, max: 85, p: 0.008, icon: '💎', title: 'A gata milionária',
  text: () => `Uma senhora milionária do bairro faleceu e deixou toda a fortuna para a gata dela, Duquesa. No testamento, nomeou você como ${B.g('cuidador', 'cuidadora')} oficial.`,
  choices: [
    { t: 'Aceitar a missão', fx: () => { const k = B.addPet({ species: 'Gato', name: 'Duquesa', g: 'f', age: 9, maxAge: 18, icon: '🐈', bond: 40 }); ptd(k).rich = true; ptd(k).look = 90; B.stat('hap', 6); B.memory('Virou cuidador' + (B.me().g === 'f' ? 'a' : '') + ' oficial da gata milionária Duquesa', '💎'); return ok('A Duquesa chegou com mesada anual, almofada de veludo e um olhar de quem sabe que manda. Você agora trabalha para uma gata.'); } },
    { t: 'Recusar', fx: () => 'O cargo foi para o sobrinho interesseiro da senhora. A Duquesa arranhou ele no primeiro dia. Justiça felina.' }
  ] });

// 48. papagaio e o hino do time
B.ev({ id: 'pt_papagaio_hino', min: 6, max: 110, p: 0.05, setup: () => { const l = pets('Papagaio'); if (!l.length) return null; return { p: B.pick(l), d: B.npcs(['pai', 'avo', 'conjuge', 'sogro'])[0] || null }; }, icon: '⚽', title: 'Papagaio torcedor',
  text: (G, c) => `${c.p.first} aprendeu sozinh${ao(c.p)} o hino do time rival ${c.d ? 'd' + B.gp(c.d, 'o seu ', 'a sua ') + B.relName(c.d).toLowerCase() : 'da vizinhança'} e canta toda vez que ${c.d ? B.gp(c.d, 'ele', 'ela') : 'alguém'} passa pela sala.`,
  choices: [
    { t: 'Ensinar o hino do time certo', fx: (G, c) => { if (!tricks(c.p).includes('cantar o hino do time certo')) tricks(c.p).push('cantar o hino do time certo'); if (c.d) B.bond(c.d, 3); return ok(`Duas semanas de aula e ${c.p.first} mudou de time. A paz voltou ao lar (até a próxima rodada).`); } },
    { t: 'Deixar: é entretenimento', fx: (G, c) => { if (c.d) B.bond(c.d, -3); B.stat('hap', 3); return 'Toda rodada vira guerra de hinos na sala. O papagaio sempre ganha.'; } }
  ] });

// 49. porco abre a geladeira
B.ev({ id: 'pt_porco_geladeira', min: 6, max: 100, p: 0.06, setup: need('Porco'), icon: '🐷', dx: 'O bicho que abre a geladeira', title: 'Gênio da geladeira',
  text: (G, c) => `${c.p.first} aprendeu a abrir a geladeira com o focinho. Ontem sumiram 12 iogurtes, um pudim e a sua dignidade${B.age() >= 18 ? ' de adulto' : ''}.`,
  choices: [
    { t: 'Instalar uma trava na geladeira', fx: (G, c) => { B.money(-B.price(80)); return `${c.p.first} ficou duas horas encarando a trava. Você tem certeza de que ${ele(c.p)} está planejando algo.`; } },
    { t: 'Deixar ser feliz', fx: (G, c) => { B.money(-B.price(200)); B.bond(c.p, 5); return `O pudim é ${B.gp(c.p, 'dele', 'dela')} agora. ${c.p.first} nunca esteve tão feliz.`; } },
    { t: 'Transformar em truque oficial', fx: (G, c) => { if (!tricks(c.p).includes('abrir a geladeira')) tricks(c.p).push('abrir a geladeira'); B.bond(c.p, 3); B.stat('hap', 3); return ok(`Agora ${c.p.first} abre a geladeira e te traz uma água quando você pede. Ou um iogurte para ${ele(c.p)}. Depende do dia.`); } }
  ] });

// 50. cachorro apaixonado
B.ev({ id: 'pt_cachorro_namoro', min: 8, max: 100, p: 0.04, setup: need('Cachorro', p => !ptd(p).fixed && p.age >= 1), icon: '💘', dx: 'O namoro do cachorro', title: 'Amor de portão',
  text: (G, c) => `${c.p.first} se apaixonou ${c.p.g === 'f' ? 'pelo Thor, o pastor-alemão' : 'pela Pituca, a poodle'} do vizinho, e passa o dia uivando no portão como em música sertaneja.`,
  choices: [
    { t: 'Organizar um passeio supervisionado', fx: (G, c) => { B.bond(c.p, 5); B.stat('hap', 3); return ok(`Os dois passearam juntos e voltaram de focinho colado. O vizinho já fala em "consogros".`); } },
    { t: 'Castrar e acabar com o drama', cond: () => B.cash() >= B.price(600), fx: (G, c) => { B.money(-B.price(600)); ptd(c.p).fixed = true; B.stat('karma', 2); return ok(`${c.p.first} foi castrad${ao(c.p)}. O amor virou amizade e os uivos acabaram. O vizinho agradeceu.`); } },
    { t: 'Deixar uivando', fx: () => { B.stat('hap', -2); return 'O bairro conhece essa história de amor. De madrugada, principalmente.'; } }
  ] });

// 51. abrigo pede ajuda
B.ev({ id: 'pt_doacao_abrigo', min: 14, max: 95, p: 0.03, icon: '🏠', title: 'O abrigo pede socorro',
  text: 'O abrigo de animais do bairro postou: está sem ração e com 80 bocas para alimentar.',
  choices: [
    { t: 'Doar ração', fx: () => { const v = B.price(300); if (!B.pay(v)) { B.stat('karma', 2); return 'Sem dinheiro, você doou o que tinha em casa: dois sacos de arroz e muito carinho. Também vale.'; } B.stat('karma', 4); B.stat('hap', 3); return ok(`Você doou ${B.fmt(v)} em ração. Recebeu de volta uma foto de 80 focinhos agradecendo.`); } },
    { t: () => `Passar um sábado como voluntári${B.o()}`, fx: () => { B.stat('karma', 3); B.stat('hap', 4); B.stat('hea', 1); return ok('Você deu banho em 12 cachorros e saiu com cheiro de xampu de coco e alma lavada.'); } },
    { t: 'Compartilhar o post', fx: () => { B.stat('karma', 1); return 'Você compartilhou. ' + B.cap(B.tia()) + ' viu, doou e marcou você no agradecimento. O abrigo respondeu com a foto de um cachorro de três patas pulando.'; } }
  ] });

// 52. viagem: quem cuida do pet?
B.ev({ id: 'pt_pet_hotel', min: 18, max: 95, p: 0.035, setup: need(['Cachorro', 'Gato', 'Coelho', 'Papagaio']), icon: '🧳', title: 'Vai viajar? E o pet?',
  text: (G, c) => `Você vai viajar uma semana e precisa decidir o que fazer com ${c.p.first}.`,
  choices: [
    { t: 'Hotelzinho pet de luxo com webcam', cond: () => B.cash() >= B.price(800), fx: (G, c) => { B.money(-B.price(800)); B.bond(c.p, 2); return `${c.p.first} teve piscina de bolinhas, massagem e playlist relaxante. Voltou mais esnobe que antes.`; } },
    { t: 'Deixar com a sua mãe', cond: () => B.npcs('mae').some(p => !p.away), fx: (G, c) => { const m = B.npcs('mae').find(p => !p.away); B.bond(m, 3); return ok(`Sua mãe disse que "não queria". Agora manda 40 fotos por dia do "neto peludo" e não quer devolver ${c.p.first}.`); } },
    { t: 'Levar junto na viagem', cond: (G, c) => c.p.species !== 'Papagaio', fx: (G, c) => { B.money(-B.price(300)); B.bond(c.p, 6); B.stat('hap', 5); return ok(`${c.p.first} enjoou no carro, mas amou a viagem. As melhores fotos das férias são todas ${B.gp(c.p, 'dele', 'dela')}.`); } },
    { t: 'Desistir da viagem', fx: (G, c) => { B.bond(c.p, 4); return `Você desfez a mala. ${c.p.first} ficou olhando, entrou na mala vazia e dormiu lá até quinta.`; } }
  ] });

// 53. hamster da turma (crianças)
B.ev({ id: 'pt_hamster_turma', min: 6, max: 11, p: 0.06, cond: () => B.inSchool(), icon: '🏫', title: 'O hamster da turma',
  text: 'A professora deixou você levar o Professor Pipoca, o hamster da turma, para passar o fim de semana em casa.',
  choices: [
    { t: 'Cuidar direitinho, com diário e tudo', fx: G => { B.stat('karma', 1); B.stat('hap', 4); G.edu.pop = B.clamp((G.edu.pop || 50) + 3); return ok('Você entregou o Pipoca de volta com um diário ilustrado do fim de semana. A professora pendurou no mural.'); } },
    { t: 'Ensinar um truque para ele', fx: G => { if (B.chance(0.5)) { G.edu.pop = B.clamp((G.edu.pop || 50) + 8); B.stat('hap', 5); return ok('Na segunda, o Pipoca dava voltinha quando você estalava o dedo. Você virou lenda da escola.'); } return 'O Pipoca dormiu o fim de semana inteiro. Truque aprendido: nenhum. Cochilos: muitos.'; } },
    { t: 'Deixar ele passear pela casa', fx: () => 'O Pipoca sumiu por seis horas e foi achado dentro da sua mochila, comendo seu lanche. Pelo menos voltou para a escola na hora.' }
  ] });

// 54. lagarta que vira borboleta (crianças)
B.ev({ id: 'pt_lagarta', min: 5, max: 12, p: 0.05, icon: '🐛', title: 'A lagarta',
  text: 'Você achou uma lagarta gorducha no jardim e quer cuidar dela até virar borboleta.',
  choices: [
    { t: 'Cuidar num pote com folhas e furinhos', fx: () => { B.stat('hap', 5); B.stat('int', 1); B.memory('Viu a lagarta virar borboleta', '🦋'); return ok('Duas semanas depois, o casulo abriu e uma borboleta laranja pousou no seu dedo antes de ir embora. O pote ficou mais um mês na janela, com a tampa aberta.'); } },
    { t: 'Deixar no jardim e visitar todo dia', fx: () => { B.stat('hap', 3); B.stat('karma', 1); return 'Você visitou todo dia. Um dia só havia a casca, e na cerca uma borboleta que não voou quando você chegou perto.'; } }
  ] });

// =====================================================================
// eventos automáticos (só diário)
// =====================================================================
const autoPet = (id, sps, p, lines, extra) => B.ev(Object.assign({ id, min: 3, max: 120, p, once: false, setup: need(sps), icon: '🐾',
  fx: (G, c) => { B.bond(c.p, 1); return B.pick(lines)(c.p); } }, extra || {}));
autoPet('pt_auto_cao', 'Cachorro', 0.08, [
  p => `${p.first} latiu para a TV toda vez que apareceu um cachorro na novela.`,
  p => `${p.first} rolou na lama cinco minutos depois do banho. Tradição.`,
  p => `${p.first} ganhou um teste de DNA: 12% labrador, 9% pastor e 79% "mistério nacional".`,
  p => `${p.first} fingiu que não tinha comido para ganhar o segundo jantar. Funcionou.`,
  p => `${p.first} escondeu um osso no vaso da samambaia. A samambaia não sobreviveu.`,
  p => `${p.first} ficou ${B.gp(p, 'parado', 'parada')} na porta esperando você voltar ${B.hasJob() ? 'do trabalho. Todo dia, às 18h em ponto' : B.inSchool() ? 'da escola. Todo dia, na mesma hora' : 'da padaria. Foram 15 minutos, mas pareceu uma guerra'}.`,
  p => `${p.first} decidiu que o seu travesseiro é ${B.gp(p, 'dele', 'dela')}. A discussão segue sem acordo.`
]);
autoPet('pt_auto_gato', 'Gato', 0.08, [
  p => `${p.first} ganhou uma caminha de R$ 300 e escolheu dormir na caixa dela.`,
  p => `${p.first} ficou três horas olhando para um ponto vazio na parede. Você não dormiu.`,
  p => `${p.first} decidiu que 4h da manhã é hora de correr pela casa como um cavalo.`,
  p => `${p.first} sentou exatamente em cima do papel que você estava lendo.`,
  p => `${p.first} vomitou uma bola de pelo dentro do seu sapato. Presente.`,
  p => `${p.first} ronronou no seu colo a tarde inteira. Você não se mexeu nem para ir ao banheiro.`,
  p => `${p.first} caçou um mosquito no ar com um salto olímpico.`
]);
autoPet('pt_auto_passaro', ['Papagaio', 'Pavão', 'Pato', 'Galinha'], 0.07, [
  p => p.species === 'Papagaio' ? `${p.first} imitou o toque do seu celular a semana inteira. Você atendeu o nada 14 vezes.` : `${p.first} acordou a vizinhança inteira às 5h da manhã. De novo.`,
  p => p.species === 'Papagaio' ? `${p.first} cumprimentou a visita com "já vai tarde!". A visita tinha acabado de chegar.` : `${p.first} perseguiu o entregador de aplicativo até a esquina.`,
  p => p.species === 'Galinha' ? `${p.first} botou um ovo dentro do seu chinelo. Café da manhã garantido.` : `${p.first} tomou banho de sol no telhado como ${B.gp(p, 'dono', 'dona')} da casa.`,
  p => p.species === 'Pavão' ? `${p.first} abriu a cauda para o próprio reflexo no carro e ficou meia hora se admirando.` : `${p.first} roubou um pedaço do seu pão de queijo e saiu correndo.`
]);
autoPet('pt_auto_pequenos', ['Hamster', 'Coelho', 'Peixe', 'Tartaruga'], 0.07, [
  p => p.species === 'Tartaruga' ? `${p.first} fugiu! Foi encontrad${ao(p)} três dias depois, a quatro metros de casa.` : p.species === 'Peixe' ? `${p.first} passou o dia inteiro brigando com o próprio reflexo no vidro do aquário.` : `${p.first} roeu a ponta do seu carregador. Era o único.`,
  p => p.species === 'Hamster' ? `${p.first} correu 9 km na rodinha de madrugada. Você correu zero.` : p.species === 'Coelho' ? `${p.first} deu pulinhos de alegria no meio da sala sem motivo nenhum. Contagiante.` : `${p.first} comeu, dormiu e encarou você. Rotina de sucesso.`,
  p => `${p.first} ganhou um nome do meio: agora é ${p.first} ${B.pick(['Júnior', 'da Silva', 'Terceiro', 'de Bragança', 'Mendonça'])}. Ninguém sabe por quê.`
]);
autoPet('pt_auto_fazenda', ['Cavalo', 'Porco', 'Bode', 'Galinha', 'Pato'], 0.08, [
  p => p.species === 'Bode' ? `${p.first} subiu no teto do carro e ficou lá contemplando o horizonte.` : p.species === 'Porco' ? `${p.first} achou uma poça de lama e teve o melhor dia da vida.` : `${p.first} comeu a horta inteira e não demonstrou arrependimento.`,
  p => p.species === 'Galinha' ? (B.chance(0.5) ? (() => { const v = B.price(B.rand(30, 120)); B.money(v); return `Você vendeu os ovos caipiras de ${p.first} para os vizinhos e faturou ${B.fmt(v)}.`; })() : `${p.first} botou um ovo de duas gemas. Celebração na família.`) : p.species === 'Cavalo' ? `${p.first} relinchou para o carro de som da pamonha. Melhor dupla da rua.` : `${p.first} comeu um pedaço do varal. Com a roupa.`,
  p => `${p.first} fez amizade com um gato da rua. Agora andam juntos para cima e para baixo.`
]);
autoPet('pt_auto_exotico', EXOTIC, 0.08, [
  p => p.species === 'Macaco' ? `${p.first} roubou seus óculos e só devolveu em troca de banana.` : p.species === 'Tigre' ? `${p.first} deitou em cima do sofá, que agora é ${B.gp(p, 'dele', 'dela')}. Ninguém discute com ${B.gp(p, 'um tigre', 'uma tigresa')}.` : `${p.first} passou o dia imóvel. Você checou três vezes se estava viv${ao(p)}.`,
  p => `A vizinha jura que viu ${p.first} pela janela e chamou você de "${B.g('o maluco', 'a maluca')} do bicho estranho".`,
  p => `${p.first} assustou o técnico da internet. Ele foi embora sem consertar nada.`
]);
B.ev({ id: 'pt_terapia', min: 10, max: 120, p: 0.18, once: false, cond: G => G.me.hap < 40 || B.hasDisease('depressao') || B.hasDisease('ansiedade'), setup: need(['Cachorro', 'Gato', 'Coelho', 'Porco', 'Cavalo']), icon: '🫂',
  fx: (G, c) => { B.stat('hap', 5); B.bond(c.p, 3); return { t: `Num dia difícil, ${c.p.first} deitou do seu lado e ficou ali, quietinh${ao(c.p)}. Às vezes é tudo de que a gente precisa.`, c: 'good' }; } });
B.ev({ id: 'pt_foto_natal', min: 4, max: 120, p: 0.03, once: false, setup: need(['Cachorro', 'Gato', 'Coelho', 'Porco', 'Papagaio']), icon: '🎄',
  fx: (G, c) => { B.stat('hap', 2); petFol(c.p, B.rand(20, 300)); return `Foto de Natal da família com ${c.p.first} de gorrinho de Papai Noel. ${B.pick(['Ficou melhor que todo mundo.', 'Só ' + ele(c.p) + ' saiu de olho aberto.', 'Virou o cartão de Natal oficial da família.'])}`; } });

})();
