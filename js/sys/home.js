/* BoboLife — Vida em casa: onde você mora, astral da casa, reformas, festas e o vizinho fixo */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const HM = B.sys.home = {};
const UI = () => B.ui;
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const S = (k, d) => B.stat(k, d);
const g = (m, f) => B.g(m, f);
const o = () => B.o();
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const cap = s => B.cap(String(s || ''));
const F = p => B.first(p);
const gp = (p, m, f) => B.gp(p, m, f);
const joinE = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];

// ======================================================================
// estado: G.hm = { astral 0-100, key (onde mora), nb (vizinho), ref (reformas no aluguel),
//                  obra (reforma atrasada), cd (recargas dos eventos), apt, lend, spent, gain, intro }
// reformas em imóvel próprio ficam no próprio bem: a.hmRef [chaves], a.hmUpF (valorização acumulada, fração)
// ======================================================================
const UP_CAP = 0.15; // reforma valoriza no máximo 15% do imóvel, somando tudo
const st = (G = B.G) => {
  if (!G) return null;
  const s = G.hm && typeof G.hm === 'object' ? G.hm : (G.hm = {});
  if (typeof s.astral !== 'number' || isNaN(s.astral)) s.astral = 50;
  if (!Array.isArray(s.ref)) s.ref = [];
  if (!s.cd || typeof s.cd !== 'object') s.cd = {};
  if (s.nb && (typeof s.nb !== 'object' || !s.nb.first)) s.nb = null;
  s.spent = s.spent || 0; s.gain = s.gain || 0;
  return s;
};
const free = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const myHouse = G => G.home ? (G.assets || []).find(a => a.uid === G.home && a.kind === 'casa') || null : null;
// os pais ficam no país em que a vida começou (s.pk guarda o país do herdeiro): quem emigrou não mora com eles
const terraN = G => { try { const T = B.sys.travel; return (T && T.born && T.born(G)) || G.country; } catch (e) { return G.country; } };
const longeDosPais = G => !!(G && G.country) && G.country !== ((G.hm && G.hm.pk) || ((G.gen || 1) > 1 && !(G.flags && G.flags.countries) ? G.country : terraN(G)));
const withParents = G => !G.home && !G.rent && !(G.flags && G.flags.comFilho) && !longeDosPais(G) && B.parents().some(p => !p.away);
// realeza na ativa sem imóvel próprio mora no palácio (nada de "ajudar nas contas" nem "sem endereço fixo")
const palacio = G => !G.home && !G.rent && !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G));
const where = G => G.home ? (myHouse(G) ? 'casa' : 'sem') : G.rent ? 'aluguel' : palacio(G) ? 'palacio' : withParents(G) ? 'pais' : 'sem';
const onOwn = G => { const w = where(G); return w === 'casa' || w === 'aluguel'; };
// morando com um filho adulto (herdeiro idoso que não tinha como pagar aluguel)
const comFilho = G => { const id = G.flags && G.flags.comFilho; if (!id || G.home || G.rent) return null; const p = (G.npcs || []).find(x => x.id === id); return p && p.alive ? p : null; };
// quem recebe: um filho adulto, de preferência; senão, outro parente adulto (irmão, sobrinho, neto)
const anfitriao = (G, sem) => { const ok = r => (G.npcs || []).filter(p => p.alive && !p.away && p.rel === r && p.age >= 25 && p.id !== sem).sort((x, y) => (y.bond || 0) - (x.bond || 0))[0]; return ok('filho') || ok('irmao') || ok('sobrinho') || ok('neto') || null; };
const quemCasa = p => `${B.gp(p, 'o seu', 'a sua')} ${B.relName(p).toLowerCase()} ${p.first}`;
HM.comFilho = comFilho;
const PRED = /apart|apto|quitinete|kitnet|flat|cobertura|studio|estúdio|loft/i;
// casa da família (quem mora com os pais): prédio ou casa é sorteado uma vez por vida, com mais prédio nas capitais.
// Mesmo campo (G.paisPredio) e mesma regra que adults.js usa.
const CAPS = /São Paulo|Rio de Janeiro|Belo Horizonte|Salvador|Recife|Fortaleza|Porto Alegre|Curitiba|Brasília|Lisboa|Nova York/;
const paisPredio = G => { if (typeof G.paisPredio !== 'boolean') G.paisPredio = B.chance(CAPS.test(G.city || '') ? 0.6 : 0.35); return G.paisPredio; };
HM.paisPredio = (G = B.G) => !!(G && !palacio(G) && paisPredio(G));
// quem está no mesmo país que você. O par está sempre junto; quem você deixou na terra natal liga por vídeo.
// Morando fora: os filhos que vieram com você (menores na mudança) ou nasceram lá, quem é de lá e quem você conheceu depois de chegar.
const PARES = ['conjuge', 'noivo', 'namorado'], AMIGOS = ['amigo', 'melhoramigo', 'colega', 'ficante', 'mentor', 'vizinho'];
const perto = (G, p) => {
  if (!p) return false;
  if (PARES.includes(p.rel)) return true;
  const T = B.sys.travel, kid = p.rel === 'filho' || p.rel === 'enteado';
  if (!T || !T.abroad || !T.abroad(G)) return kid || !(p.tr_from && p.tr_from !== G.country);
  if (p.tr_from === G.country || p.tr_born === G.country) return true;
  const here = G.flags && G.flags.tr_cur === G.country ? G.flags.tr_here || 0 : 0, veioDepois = x => typeof x.met === 'number' && x.met > G.me.age - here;
  if (kid) return p.age - here < 18;
  if (p.rel === 'neto' || p.rel === 'genro') return B.kids().some(k => k.age >= 18 && perto(G, k));
  if (p.rel === 'sogro' || p.rel === 'cunhado') { const x = B.partner(); return !!x && (x.tr_from === G.country || veioDepois(x)); }
  return AMIGOS.includes(p.rel) && !p.tr_trip && veioDepois(p);
};
HM.perto = perto;
const predio = G => {
  const h = myHouse(G); if (h) return ['quitinete', 'apto', 'cobertura'].includes(h.cat) || PRED.test(h.name || '');
  if (G.home) return false;
  if (G.rent) return PRED.test(G.rent.name || '');
  if (palacio(G) || comFilho(G)) return false;
  // criança e quem mora com os pais vivem na casa da família
  return (G.me && G.me.age < 18) || withParents(G) ? paisPredio(G) : false;
};
const keyOf = G => {
  const h = myHouse(G); if (h) return 'c:' + h.uid;
  if (G.home) return 'x';
  if (G.rent) { if (!G.rent.hmId) G.rent.hmId = B.uid(); return 'r:' + G.rent.hmId; }
  if (palacio(G)) return 'k';
  return withParents(G) ? 'p' : 'x';
};
const income = G => (G.job && B.sys.career ? B.sys.career.salary(G) : 0) + (G.pension ? P(G.pension) : 0);
const scale = G => { const h = myHouse(G); if (h) return B.clamp(Math.sqrt((h.value || 1) / P(400000)), 0.7, 3); if (G.rent) return B.clamp(Math.sqrt((G.rent.cost || 14000) / 26000), 0.6, 1.6); return 1; };
const lugar = G => predio(G) ? 'elevador' : 'portão';
const kidsUnder = n => B.kids().filter(k => k.age <= n);

// ---------- o vizinho ----------
const nbG = (nb, m, f) => nb && nb.g === 'f' ? f : m;
const nbN = nb => nb.age >= 55 && (!nb.c || nb.c === 'BR' || nb.c === 'AO') ? nbG(nb, 'Seu ', 'Dona ') + nb.first : nb.first;
const ele = nb => nbG(nb, 'ele', 'ela');
const Ele = nb => nbG(nb, 'Ele', 'Ela');
const dele = nb => nbG(nb, 'dele', 'dela');
const oA = nb => nbG(nb, 'o', 'a');
const kindN = (nb, G) => ({
  fofoca: nbG(nb, 'fofoqueiro', 'fofoqueira'),
  barulho: nbG(nb, 'barulhento', 'barulhenta'),
  prest: nbG(nb, 'prestativo', 'prestativa'),
  sindico: predio(G) ? nbG(nb, 'eterno candidato a síndico', 'eterna candidata a síndica') : nbG(nb, 'fiscal autoproclamado da rua', 'fiscal autoproclamada da rua')
})[nb.kind] || 'gente boa';
const posNb = (G, s) => {
  if (predio(G)) return `do ${s.nb.apt}, bem em cima do seu ${s.apt}`;
  const h = myHouse(G), c = h && h.cat;
  return c === 'castelo' ? 'do castelo vizinho' : c === 'sitio' ? 'do sítio vizinho' : c === 'mansao' ? 'da mansão ao lado' : 'da casa ao lado';
};
// arr = quem acabou de chegar foi o vizinho (não você)
const kindLine = (G, nb, arr) => cap(kindN(nb, G)) + B.freshPick('hm_k_' + nb.kind, [].concat(({
  fofoca: arr ? ' de carteirinha: já sabia seu nome, sua profissão e seu signo antes mesmo de desencaixotar a própria mudança.' : [' de carteirinha: já sabia seu nome, sua profissão e seu signo antes de você descarregar a última caixa.', ' de carteirinha: na primeira conversa, contou a vida de cinco vizinhos e perguntou cinco vezes da sua.', ' de carteirinha: a cortina mexe toda vez que você chega, e às vezes um pouco antes.'],
  barulho: [' de nascença: na primeira noite, ligou o liquidificador à meia-noite e cantou sertanejo no chuveiro até 1h.', ' de nascença: arrastou o mesmo armário três noites seguidas e, na quarta, devolveu para o lugar.', ' de nascença: tem um despertador para acordar e outro para avisar que o primeiro tocou.'],
  prest: [' até demais: apareceu com bolo de fubá, uma caixa de ferramentas e a oferta de "dar uma olhadinha" no seu chuveiro.', ' até demais: carregou o seu sofá na mudança, sem ninguém pedir, e pôs no lugar errado, com muito carinho.', ' até demais: na primeira semana, já regou as suas plantas, o seu tapete e a sua correspondência.'],
  sindico: predio(G) ? [': te entregou em mãos o regulamento interno, 48 páginas, com marca-texto nas partes que você "certamente vai descumprir".', ': no primeiro dia, passou um abaixo-assinado sobre o elevador, já com uma linha em branco para você.', ': deixou um bilhete na sua porta dando boas-vindas e, no verso, o horário da furadeira.'] : [': mediu a sua calçada com trena e tirou foto do rodapé.', ': contou as folhas que a sua árvore deixou cair do lado de lá e trouxe o número.', ': apresentou uma proposta para numerar os portões da rua, que já têm número.']
})[nb.kind]));
const CATS = [['Bigode', 'm'], ['Biscoito', 'm'], ['Cacau', 'm'], ['Tigrado', 'm'], ['Chico', 'm'], ['Paçoca', 'f'], ['Sardinha', 'f'], ['Bolacha', 'f'], ['Princesa', 'f'], ['Pipoca', 'f']];
const mkNb = G => {
  const gg = B.chance(0.5) ? 'm' : 'f', c = G.country || 'BR';
  const s = st(G), nm = (B.freshName ? B.freshName(gg, c) : B.firstName(gg, c)) || (gg === 'f' ? 'Cleide' : 'Valdir');
  s.nms = (Array.isArray(s.nms) ? s.nms : []).concat(nm).slice(-12);
  return {
    id: B.uid(), g: gg, first: nm, last: B.lastName(c) || 'Silva',
    age: B.rand(24, 70), kind: B.freshPick ? B.freshPick('hm_kind', ['fofoca', 'barulho', 'prest', 'sindico']) : B.pick(['fofoca', 'barulho', 'prest', 'sindico']), bond: B.rand(35, 60), since: G.year,
    apt: (s.apt || 302) + 100, cat: B.freshPick('hm_gato', CATS), c
  };
};
const intro = (G, s, first) => {
  const nb = s.nb; if (!nb) return '';
  const lead = first ? `Você reparou em quem mora ao lado: ${nbN(nb)}` : `Endereço novo, ${nbG(nb, 'vizinho novo', 'vizinha nova')}: ${nbN(nb)}`;
  return `🏘️ ${lead}, ${posNb(G, s)}. ${kindLine(G, nb)}`;
};
HM.nbName = () => { const s = B.G && B.G.hm; return s && s.nb ? nbN(s.nb) : null; };
HM.predio = (G = B.G) => !!(G && predio(G));
// quem mora em prédio não tem portão: a frase pronta troca de entrada no caminho do diário e do popup
const entrada = t => (typeof t === 'string' && t.includes('seu portão') && B.G && predio(B.G) ? t.replace(/\b([Nn])o seu portão/g, (m, n) => n + 'a sua portaria').replace(/\bdo seu portão/g, 'da sua portaria') : t);
{ const log0 = B.log, pop0 = B.popup; B.log = function (t, ...r) { return log0.call(this, entrada(t), ...r); }; B.popup = function (d) { if (d) { d.title = entrada(d.title); d.text = entrada(d.text); } return pop0.call(this, d); }; }
HM.where = (G = B.G) => (G ? where(G) : 'sem');

// ---------- ciclo de vida do vizinho: envelhece, pode ir morar perto da família ou partir; a casa fica vazia por um ano ----------
const ladoN = G => predio(G) ? ['O apartamento de cima', 'o'] : ['A casa ao lado', 'a'];
const vacate = (G, s, txt, cls) => { s.nb = null; s.lend = null; s.nbVago = G.year; B.log(txt, cls || ''); };
const nbYear = (G, s) => {
  const nb = s.nb;
  const fid = nb.friend && nb.friend !== 'nao' ? nb.friend : null, fr = fid ? B.npc(fid) : null;
  const [lado, la] = ladoN(G);
  // virou amigo (NPC) e morreu: sai do condomínio junto
  if (fid && (!fr || !fr.alive)) {
    if (nb.bond >= 60) S('hap', -2);
    return vacate(G, s, `🏘️ ${lado} ficou vazi${la}. O capacho de "Bem-vindos" de ${nbN(nb)} continua lá, e ${catN(nb)}, ${catA(nb, 'o gato', 'a gata')} ${dele(nb)}, foi morar com a família.`);
  }
  if (fr) nb.age = fr.age; else nb.age++;
  if (!fr && G.year - (nb.since || 0) >= 3 && B.chance(B.deathChance(nb.age, 70))) { // vizinho recém-apresentado não morre antes de virar vizinho
    if (G.mq && G.mq.c) G.mq.c.s.forEach(x => { if (x.i === nb.id) x.x = ['morto', G.year]; }); // o quadro de mistério fica sabendo
    if (nb.bond >= 60) S('hap', -3);
    return vacate(G, s, `🕊️ ${nbN(nb)}, ${nbG(nb, 'seu vizinho', 'sua vizinha')} desde ${nb.since || G.year}, faleceu aos ${nb.age} anos. ${predio(G) ? 'O prédio inteiro foi' : 'A rua inteira foi'} ao velório, e ${catN(nb)}, ${catA(nb, 'o gato', 'a gata')} ${dele(nb)}, foi morar com a família.`);
  }
  if (nb.age >= 80 && B.chance(Math.min(0.45, 0.05 + (nb.age - 80) * 0.03))) {
    if (nb.bond >= 60) S('hap', -1);
    const pres = B.pick(['uma muda de espada-de-são-jorge', 'um pote de doce de leite', 'a escada que vivia emprestando', 'a chave reserva da sua casa (que você nem sabia que existia)']);
    return vacate(G, s, `🚚 ${nbN(nb)}, aos ${nb.age} anos, foi morar perto ${B.pick(['da filha', 'do filho', 'dos netos'])}. Na despedida, deixou de presente ${pres}${fr && fr.alive ? '. Vocês continuam amigos, agora por mensagem.' : '.'}`);
  }
};
const nbArrive = (G, s) => {
  s.nb = mkNb(G); s.nbVago = null;
  const nb = s.nb, [lado] = ladoN(G);
  return `🏘️ ${lado} ganhou ${nbG(nb, 'morador novo', 'moradora nova')}: ${nbN(nb)}. ${kindLine(G, nb, true)}`;
};

// ---------- sincronia: detecta mudança de endereço (silencioso; a apresentação do vizinho sai depois) ----------
const sync = (G = B.G) => {
  const s = st(G); if (!s) return s;
  const k = keyOf(G);
  if (s.key === k) return s;
  const first = s.key == null;
  if (!first) s.movedY = G.year; // mudança de verdade (relíquias e troféus podem sofrer na mudança)
  s.key = k; s.ref = []; s.obra = null; s.lend = null; s.intro = null; s.nbVago = null; s.pintY = null;
  const w = where(G), h = myHouse(G);
  if ((w === 'casa' || w === 'aluguel') && G.flags) delete G.flags.despejoY;
  s.apt = B.rand(1, 15) * 100 + B.rand(1, 4);
  s.astral = B.clamp(w === 'casa' ? Math.round((h.cond ?? 80) * 0.6 + 20 + B.rand(-5, 5))
    : w === 'aluguel' ? ((G.rent.cost || 0) >= 60000 ? 70 : B.rand(42, 58))
    : w === 'pais' ? B.rand(50, 62) : w === 'palacio' ? B.rand(80, 90) : 25);
  s.lastCond = h ? (h.cond ?? 80) : null;
  if (w === 'aluguel' && !G.rent.city) G.rent.city = G.city;
  if ((w === 'casa' || w === 'aluguel') && !(h && h.cat === 'ilha')) { s.nb = mkNb(G); s.intro = first ? 'first' : 'new'; }
  else s.nb = null;
  return s;
};
HM.sync = sync;

// ---------- a casa da família: quem morava com os pais fica com ela quando o último deles morre ----------
// o bem entra em G.assets como qualquer imóvel (kind 'casa', cat 'casa' ou 'apto'); fam: true marca a casa dos pais
const CASA_FAM = { pobre: [130000, 210000], media: [280000, 480000], rica: [850000, 1700000], milionaria: [3500000, 8000000] };
const irmaosAdultos = G => (G.npcs || []).filter(p => p.alive && p.rel === 'irmao' && p.age >= 18);
const herdaCasa = (G, why) => {
  if (!G || !G.me || G.dead || G.me.age < 18 || G.home || G.rent || comFilho(G) || palacio(G)) return false;
  const f = G.flags || (G.flags = {});
  // quem emigrou não morava com eles, e a casa não atravessa a fronteira (as economias seguem no world.js)
  if (f.hm_casaFam || f.despejoY || longeDosPais(G)) return false;
  const ps = (G.npcs || []).filter(p => p.rel === 'mae' || p.rel === 'pai');
  if (!ps.length || ps.some(p => p.alive && !p.away)) return false;
  if (why === 'ano' && G.me.age < 25 && B.npcs('avo').some(p => !p.away)) return false; // quem foi criado por avó viva continua na casa dela
  const apto = paisPredio(G), fx = CASA_FAM[G.cls] || CASA_FAM.media;
  const v = Math.round(P(B.rand(fx[0], fx[1])) / 1000) * 1000;
  const it = B.addItem({ kind: 'casa', name: apto ? 'Apartamento da família' : 'Casa da família', icon: apto ? '🏢' : '🏡', value: v, price: v, cond: B.rand(55, 80), cat: apto ? 'apto' : 'casa', addr: G.city || '', fam: true });
  G.home = it.uid; f.hm_casaFam = G.year;
  // não é mudança: mesmo endereço; o vizinho de sempre passa a ser "seu" vizinho
  const s = st(G); s.key = keyOf(G); s.lastCond = it.cond; s.ref = []; s.obra = null; s.lend = null;
  s.apt = s.apt || B.rand(1, 15) * 100 + B.rand(1, 4);
  if (!s.nb) { s.nb = mkNb(G); s.intro = null; } // vizinho de sempre: sem apresentação de "endereço novo"
  const irs = irmaosAdultos(G), ult = ps.filter(p => !p.alive).sort((a, b) => (b.deathYear || 0) - (a.deathYear || 0))[0], varios = B.npcs('irmao').length > 1;
  const canto = apto ? 'O apartamento' : 'A casa';
  const extra = irs.length ? ` ${irs.length > 1 ? (irs.every(x => x.g === 'f') ? 'Suas irmãs concordaram' : 'Seus irmãos concordaram') : B.gp(irs[0], 'Seu irmão', 'Sua irmã')}${varios && irs.length === 1 ? ' ' + F(irs[0]) : ''}${irs.length > 1 ? '' : ' concordou'}: fica com quem morava lá. (Se um dia quiser vender e dividir, é em Minha casa.)` : '';
  const frase = B.pick([
    'O quarto de infância virou escritório, mas a cozinha ainda tem o cheiro do café de domingo.',
    ult && G.year - (ult.deathYear || 0) <= 1 ? `Você não mudou nada de lugar por meses. O chinelo ${B.gp(ult, 'do seu pai', 'da sua mãe')} continua do lado da porta.` : 'Você não mudou nada de lugar por meses. O chinelo do lado da porta continua lá.',
    'As marcas de altura no batente da porta ficaram. A sua é a mais baixa e a mais torta.'
  ]);
  B.log(`🏡 ${canto} da família ficou para você. ${frase}${extra}`);
  B.memory('Ficou com a casa da família', apto ? '🏢' : '🏡');
  return true;
};
HM.herdaCasa = herdaCasa;
// o último pai ou mãe morreu: a casa fica com quem morava com eles (o espólio em dinheiro continua em world.js)
const onDeath0 = B.onNpcDeath;
B.onNpcDeath = (p, cause) => {
  if (onDeath0) onDeath0(p, cause);
  try { const G = B.G; if (p && (p.rel === 'mae' || p.rel === 'pai') && !p.away && G && G.hm && G.hm.key === 'p') herdaCasa(G, 'morte'); } catch (e) { console.error('home herdaCasa', e); }
};
// vender a casa da família e dividir com os irmãos (depois, alugar outro canto)
HM.sellFam = async () => {
  const G = B.G, h = myHouse(G);
  if (!h || !h.fam) return null;
  const irs = irmaosAdultos(G);
  const total = Math.max(0, Math.round(h.value * 0.95) - (h.loan || 0)), parte = Math.round(total / (irs.length + 1));
  const com = irs.length > 1 ? (irs.every(x => x.g === 'f') ? `suas ${irs.length} irmãs` : `seus ${irs.length} irmãos`) : irs.length ? B.gp(irs[0], 'seu irmão', 'sua irmã') : 'ninguém';
  if (!await UI().confirm('Vender e dividir?', `A casa sai por uns ${R$(total)}. Dividindo com ${com}, a sua parte fica em ${R$(parte)}. Depois, você vai precisar de outro canto.`, 'Vender', 'Ficar', '🏡')) return null;
  if (!G.assets.includes(h)) return null;
  G.assets = G.assets.filter(a => a !== h); G.home = null; B.setFlag('movedOut');
  B.money(parte); irs.forEach(p => { B.bond(p, 8); B.npcCash(p, parte); });
  S('hap', -3); sync(G);
  B.memory('Vendeu a casa da família', '📦');
  const t = `📦 Vocês venderam a casa da família. A sua parte: ${R$(parte)}. No último dia, você passou a mão nas marcas de altura do batente e fechou o portão devagar.`;
  const r = await HM.moveOut();
  return { t: t + (r && r.t ? ' ' + String(r.t).replace(/^📦 /, '') : ' Por enquanto, você está sem endereço fixo.'), icon: '📦', keep: true };
};
const takeIntro = (G, s) => { if (!s.intro || !s.nb) { s.intro = null; return ''; } const t = intro(G, s, s.intro === 'first'); s.intro = null; return t; };

const astralLabel = v => v >= 85 ? 'Um brinco ✨' : v >= 65 ? 'Aconchegante' : v >= 45 ? 'Normalzinha' : v >= 25 ? 'Precisando de um carinho' : 'Caindo aos pedaços';
const astral = (s, d) => { s.astral = B.clamp(Math.round(s.astral + d)); return s.astral; };

// ======================================================================
// ciclo anual (depois dos bens, que já atualizaram valor e estado do imóvel)
// ======================================================================
B.on('year', G => {
  if (!G || !G.me || G.dead || G.me.age < 18 || G.prison || B.away()) return;
  // morava com os pais (ou save antigo de quem nunca saiu de casa) e eles já se foram: a casa da família é sua
  const k0 = G.hm && G.hm.key;
  // emigrar é sair de casa: na volta, a casa dos pais que já morreram não aparece de herança atrasada
  if (longeDosPais(G) && G.flags) G.flags.movedOut = true;
  if (k0 === 'p' || (!(G.flags && G.flags.movedOut) && (k0 == null || k0 === 'x'))) herdaCasa(G, 'ano');
  const s = sync(G);
  if (G.flags && G.flags.comFilho && !comFilho(G)) {
    // comprou ou alugou um canto: a estadia acabou; o filho que hospedava morreu: vai para a casa de outro filho, se houver
    const gone = !G.home && !G.rent, novo = gone ? anfitriao(G, G.flags.comFilho) : null;
    if (novo) { G.flags.comFilho = novo.id; B.log(`Você foi morar com ${quemCasa(novo)}. Levou a poltrona, as plantas e o rádio.`); }
    else delete G.flags.comFilho;
  }
  const w = where(G), h = myHouse(G);
  const t = takeIntro(G, s); if (t) B.log(t);
  if (s.nb) nbYear(G, s);
  else if (s.nbVago != null && G.year > s.nbVago && onOwn(G)) B.log(nbArrive(G, s));
  // reforma feita pela tela de Bens (estado volta a 100%): a casa também fica mais gostosa
  if (h) { const c = h.cond ?? 80; if (s.lastCond != null && c - s.lastCond >= 25) astral(s, 10); s.lastCond = c; }
  // obra atrasada termina sozinha depois de dois anos
  if (s.obra && G.year - s.obra.y >= 2) {
    const ob = s.obra; finishObra(G, s, 1);
    B.log(ob.sumiu ? `🚧 ${whoN(ob)} reapareceu como se nada tivesse acontecido e terminou a obra ${ob.de} em dois dias. Ficou ótima, o que deixa tudo ainda mais irritante.`
      : `🚧 A obra ${ob.de} finalmente terminou, só uns dois anos depois das "duas semaninhas". ${whoN(ob)} se despediu com um "qualquer coisa, me chama". Ficou ótima.`);
  }
  // o astral cai devagar; casa caindo aos pedaços cai mais rápido; na casa dos pais, a mãe segura a onda (não passa de 40 para baixo)
  if (w !== 'palacio' && (w !== 'pais' || s.astral > 40)) astral(s, -B.rand(1, 3) - (h && (h.cond ?? 80) < 30 ? 3 : 0));
  if (w === 'pais' && s.astral < 40 && s.astral >= 37) s.astral = 40;
  // quem tem alguns milhões paga gente para cuidar: a casa fica sem graça, mas não cai aos pedaços
  if ((w === 'casa' || w === 'aluguel') && s.astral < 45 && B.netWorth() > B.price(4e6)) s.astral = 45;
  if (w === 'sem' || w === 'palacio') return;
  if (s.astral >= 80) { S('hap', 2); if (B.chance(0.2)) B.log(B.pick(['🏡 Sua casa está um brinco: as visitas tiram foto da sala e perguntam o nome da sua planta.', '🏡 Chegar em casa virou a melhor parte do dia. Até o capacho parece sorrir.', '🏡 Sua casa está tão gostosa que você recusou dois convites só pra ficar nela. Sem culpa.'])); }
  else if (s.astral >= 65) S('hap', 1);
  else if (s.astral < 20) {
    S('hap', -3);
    // a casa largada aparece no diário de tempos em tempos (no máximo a cada 7 anos), sem repetir a frase na mesma vida até esgotar
    if (G.year - (s.lgY || 0) >= 7 && B.chance(0.35)) {
      s.lgY = G.year;
      const L = ['🏚️ A casa está caindo aos pedaços: a porta range, a torneira pinga e tem uma mancha no teto que você evita olhar nos olhos.', '🏚️ Sua casa anda tão largada que até a poeira tem poeira.', '🏚️ Você chama a sua casa de "rústica". Os amigos chamam de "aquele lugar".', '🏚️ A pia virou um projeto de longo prazo e a planta da sala desistiu de você. Em Bens → Minha casa dá para dar um jeito.', '🏚️ Visita avisou que vinha e você fechou a porta dos quartos e trocou a lâmpada por uma mais fraca. Arrumar a casa entrou na lista de "um dia".', '🏚️ O controle remoto sumiu no sofá e a expedição foi adiada por falta de voluntários. A casa está pedindo socorro.', '🏚️ A lâmpada do corredor queimou em março. Em setembro, você já anda ali de olho fechado.', '🏚️ Uma formiga passou por você na cozinha e não desviou. Em Bens → Minha casa dá para retomar o território.', '🏚️ O balde da goteira já tem lugar fixo na sala, e as visitas perguntam se é decoração.', '🏚️ A porta do armário saiu na sua mão. Você encostou de volta e pendurou um aviso: "puxe com fé".', '🏚️ O chuveiro só esquenta se alguém abrir a torneira da pia. A casa virou um trabalho em equipe. (Bens → Minha casa)', '🏚️ O sofá afundou de um lado só, e as visitas aprenderam a sentar em diagonal.', '🏚️ A porta do armário caiu em março. Continua encostada do lado, esperando o armário melhorar.', '🏚️ O chuveiro da casa tem duas temperaturas: a de ontem e nenhuma.', '🏚️ A gaveta da cozinha só abre para quem conhece o jeito. Você está pensando em cobrar pelo curso.', '🏚️ Você varreu a sala e descobriu que o chão é de outra cor. Em Bens → Minha casa dá para continuar a pesquisa.'];
      B.log(B.freshPick ? B.freshPick('hm_largada', L) : B.pick(L), 'bad', { so: 1 });
    }
  }
  else if (s.astral < 35) S('hap', -1);
}, 72);

// legado: a família do herdeiro mora onde a vida dele começa, mesmo que ele tenha nascido em outro país
B.on('newLife', (G, isLegacy) => { if (isLegacy && G && G.country) st(G).pk = G.country; }, 59);
// legado: herdeiro adulto não começa "morando com os pais" (mora num canto seu; se herdou o imóvel, o jogo já o põe lá)
B.on('newLife', (G, isLegacy) => {
  if (!isLegacy || !G || !G.me || G.home || G.rent || G.royal) return;
  const a = G.me.age, pais = (G.npcs || []).some(p => p.alive && !p.away && (p.rel === 'mae' || p.rel === 'pai'));
  if (a < 25 && (a < 18 || pais)) return; // jovem com pai ou mãe vivos ainda pode morar com eles
  const inc = income(G), fam = (G.npcs || []).some(p => p.alive && (p.rel === 'conjuge' || (p.rel === 'filho' && p.age < 18)));
  // idoso que herdou pouco e vive da aposentadoria mínima: vai morar com um filho (sem aluguel) ou num aluguel que caiba no benefício
  if (a >= 60 && inc < P(40000) && G.money < P(200000)) {
    const host = anfitriao(G);
    if (G.flags) G.flags.movedOut = true;
    if (host) { G.flags.comFilho = host.id; B.log(`A aposentadoria não dava pra aluguel, então você foi morar com ${quemCasa(host)}: um quarto só seu, café passado e palpite de graça na cozinha.`); return; }
    G.rent = { name: 'Quarto alugado na casa de uma senhora', cost: 3000, city: G.city };
    return;
  }
  const [n, c] = inc >= P(300000) || G.money >= P(5e6) ? ['Apartamento de alto padrão', 90000] : fam ? ['Apartamento 2 quartos', 18000] : ['Apartamento alugado', 9000];
  G.rent = { name: n, cost: c, city: G.city };
  if (G.flags) G.flags.movedOut = true;
}, 60);

// ======================================================================
// reformas
// ======================================================================
// imóvel pequeno demais para varanda ou quarto de bebê (quitinete, república, quarto)
const small = G => { const h = myHouse(G); if (h) return h.cat === 'quitinete' || /quitinete|kitnet/i.test(h.name || ''); return !!G.rent && /quitinete|kitnet|república|^quarto\b/i.test(G.rent.name || ''); };
// pintura: no máximo a cada 5 anos no mesmo endereço
const pintY = (G, h) => (h ? h.hmPintY : (G.hm && G.hm.pintY)) || -99;
const REF = [
  { k: 'pintura', n: 'Pintar a casa', icon: '🎨', c: 5000, ast: 12, de: 'da pintura', rep: true, ok: (G, h) => G.year - pintY(G, h) >= 5,
    done: () => B.pick([
      'A casa ganhou cor nova. Você escolheu "branco gelo", o pintor entendeu "pêssego-mamão". Ficou bonito, de um jeito inesperado.',
      'Pintura nova! Você passou duas semanas escolhendo entre "areia do deserto" e "areia da praia". Ninguém além de você vê diferença, mas ficou lindo.',
      'O pintor pintou tudo, inclusive duas tomadas, um interruptor e o seu chinelo. A casa ficou com cheiro de tinta e cara de nova.'
    ]) },
  { k: 'cozinha', n: 'Cozinha nova', icon: '🍳', c: 30000, ast: 18, de: 'da cozinha nova', ok: (G, h) => !!h,
    done: 'Cozinha nova, com bancada de pedra e armário que fecha sozinho. Você passou a cozinhar só pra usar a bancada.' },
  { k: 'banheiro', n: 'Banheiro novo', icon: '🛁', c: 18000, ast: 14, de: 'do banheiro', ok: (G, h) => !!h,
    done: 'Banheiro novo, com chuveiro que tem pressão de verdade. Seus banhos passaram de 8 para 40 minutos.' },
  { k: 'piscina', n: 'Piscina', icon: '🏊', c: 55000, ast: 20, de: 'da piscina',
    ok: (G, h) => !!h && (!predio(G) || h.cat === 'cobertura'),
    done: 'A piscina ficou pronta! De repente, todo parente de terceiro grau lembrou que gosta muito de você, principalmente em janeiro.' },
  { k: 'jardim', n: 'Jardim', icon: '🌻', c: 8000, ast: 12, de: 'do jardim', ok: (G, h) => !!h && !predio(G),
    done: 'Você plantou um jardim com ipê, manjericão e uma roseira teimosa. Os passarinhos aprovaram. As formigas também.' },
  { k: 'varanda', n: 'Varanda com plantas', icon: '🪴', c: 4000, ast: 10, de: 'da varanda', ok: G => predio(G) && !small(G),
    done: 'A varanda virou uma selva urbana: samambaia, costela-de-adão e uma rede. Você nunca mais quis sair de casa.' },
  { k: 'office', n: 'Home office', icon: '💻', c: 8000, ast: 10, de: 'do home office',
    done: 'Home office montado: cadeira que não destrói a coluna, luz boa e uma estante de livros posicionada estrategicamente para as videochamadas.' },
  { k: 'bebe', n: 'Quarto do bebê', icon: '🧸', c: 7000, ast: 15, de: 'do quarto do bebê', ok: G => kidsUnder(3).length > 0 && !small(G),
    done: 'O quarto do bebê ficou pronto: papel de parede de bichinhos, móbile de nuvem e uma poltrona onde, na prática, quem dorme é você.' }
];
HM.REF = REF;
const refsOf = (G, s) => { const h = myHouse(G); if (h) { if (!Array.isArray(h.hmRef)) h.hmRef = []; return h.hmRef; } return s.ref; };
const refCost = (G, r) => Math.round(P(r.c) * scale(G) / 100) * 100;
const refAvail = (G, s) => { const h = myHouse(G), done = refsOf(G, s); return REF.filter(r => (!r.ok || r.ok(G, h)) && (r.rep || !done.includes(r.k))); };
const PEDREIROS = ['Seu Biu', 'Seu Juvenal', 'Seu Tonho', 'Seu Edinaldo', 'Seu Valdemar', 'Dona Neide', 'Seu Cícero'];
// quem toca a obra (saves antigos podem ter "Dona Neide e equipe")
const whoN = ob => String(ob.who || 'O pedreiro').replace(/ e equipe$/, '');
const whoG = (ob, m, f) => /^Dona /.test(whoN(ob)) ? f : m;

// valorização: quase sempre menos do que a obra custou; às vezes, um pouco mais; sempre com teto
const valueGain = (h, cost) => {
  if (!h || !(h.value > 0)) return 0;
  const room = Math.max(0, UP_CAP - (h.hmUpF || 0)) * h.value;
  const g0 = cost * (B.chance(0.12) ? B.randf(1.05, 1.3) : B.randf(0.35, 0.8));
  return Math.max(0, Math.round(Math.min(g0, room)));
};
const applyGain = (G, s, h, gain) => {
  if (!h || !(gain > 0) || !G.assets.includes(h)) return 0;
  h.hmUpF = (h.hmUpF || 0) + gain / h.value;
  h.value += gain; s.gain += gain;
  return gain;
};
const finishObra = (G, s, mult) => {
  const ob = s.obra; if (!ob) return;
  s.obra = null;
  astral(s, Math.round((ob.ast || 0) * mult));
  const h = ob.hid ? (G.assets || []).find(a => a.uid === ob.hid) : null;
  if (h) { applyGain(G, s, h, ob.gain || 0); h.cond = B.clamp((h.cond ?? 80) + 6); }
  S('hap', 3);
};

HM.reform = async () => {
  const G = B.G, s = sync(G);
  if (!onOwn(G)) return { t: 'Reforma só quando você tiver um canto seu. O quarto na casa dos pais não conta (sua mãe não deixa nem trocar a cortina).', icon: '🙅' };
  if (s.obra) return { t: `A obra ${s.obra.de} ainda não terminou. ${whoN(s.obra)} jura que "falta só o acabamento".`, icon: '🚧' };
  if (B.used('hm_ref') >= 1) return { t: 'Uma obra por ano. O pedreiro precisa de férias, e você também.', icon: '🧱' };
  const list = refAvail(G, s);
  if (!list.length) return { t: 'Não sobrou nada pra reformar. Sua casa está pronta (por enquanto).', icon: '🏡' };
  const i = await UI().modal({ icon: '🛠️', title: 'Reformar', text: 'Uma obra por ano. Escolha com carinho (e com o bolso):', choices: list.map(r => ({ t: `${r.icon} ${r.n} · ${R$(refCost(G, r))}` })).concat([{ t: 'Cancelar' }]) });
  const r = list[i]; if (!r) return null;
  return HM.doReform(r);
};
HM.doReform = r => {
  const G = B.G, s = sync(G), h = myHouse(G);
  if (!onOwn(G) || s.obra || B.used('hm_ref') >= 1) return null;
  const cost = refCost(G, r);
  if (!B.pay(cost)) return { t: `A obra custa ${R$(cost)}. Seu saldo não concorda.`, icon: '💸', c: 'bad' };
  B.limit('hm_ref', 1);
  const done = refsOf(G, s); done.push(r.k);
  if (r.k === 'pintura') { if (h) h.hmPintY = G.year; else s.pintY = G.year; }
  s.spent += cost;
  const gain = h ? valueGain(h, cost) : 0;
  if (r.k === 'bebe') kidsUnder(3).forEach(k => B.bond(k, 3));
  if (B.chance(0.3)) {
    const who = B.pick(PEDREIROS);
    s.obra = { k: r.k, de: r.de, y: G.year, ast: Math.round(r.ast * 0.7), gain, hid: h ? h.uid : null, who };
    astral(s, Math.round(r.ast * 0.3));
    S('hap', 1);
    return { t: `${r.icon} Obra ${r.de} começada! ${who} prometeu entregar "em duas semaninhas" e já pediu adiantamento. Você já viu esse filme.`, icon: '🚧', keep: true };
  }
  astral(s, r.ast);
  S('hap', B.rand(3, 5) + (B.trait('gastador') ? 2 : 0));
  let tail = '';
  if (h) {
    const got = applyGain(G, s, h, gain);
    h.cond = B.clamp((h.cond ?? 80) + 6);
    tail = got >= cost ? ` O corretor do bairro passou, olhou e disse que o imóvel valorizou ${R$(got)}. Mais do que a obra custou!`
      : got >= P(500) ? ` O imóvel valorizou uns ${R$(got)}: menos do que a obra custou, mas e a felicidade?`
      : ' O imóvel já está no teto de preço do bairro: essa reforma foi só pelo prazer.';
  } else if (G.rent) {
    if (B.chance(0.25)) { G.rent.cost = Math.round((G.rent.cost || 14000) * 1.08); tail = ' O proprietário viu a reforma e aumentou o aluguel em 8%. "Valorizou, né?"'; }
    else tail = ' O imóvel nem é seu, mas a alegria é.';
  }
  if (r.k === 'piscina') B.memory('Construiu uma piscina em casa', '🏊');
  return { t: `${r.icon} ${typeof r.done === 'function' ? r.done() : r.done}${tail}`, icon: r.icon, c: 'good' };
};

// ======================================================================
// decoração, festas, vizinho, casa dos pais
// ======================================================================
const DECOR = [
  'Almofadas novas, uma manta no sofá e uma planta que você jura que vai regar. A casa ficou com cara de revista (de consultório, mas revista).',
  'Você trocou as cortinas, pendurou uns quadros tortos de propósito ("é estilo") e acendeu uma vela de "brisa do mar". Ficou aconchegante.',
  'Faxina geral com playlist de pagode. Você achou um controle remoto, três tampas de caneta e a vontade de viver.',
  'Você comprou um tapete felpudo e um abajur de luz amarelinha. A casa agora tem "vibe". Você não sabe explicar, mas tem.'
];
HM.decor = () => {
  const G = B.G, s = sync(G);
  if (!onOwn(G)) return null;
  if (B.used('hm_decor') >= 1) return { t: 'Você já deu um trato na casa este ano. Mais uma almofada e o sofá some.', icon: '🛋️' };
  const c = Math.round(P(B.rand(400, 1200)) * scale(G) / 10) * 10;
  if (!B.pay(c)) return { t: `Um trato na decoração sai uns ${R$(c)}. Fica pro mês que vem.`, icon: '💸' };
  B.limit('hm_decor', 1);
  astral(s, B.rand(6, 10)); S('hap', 2);
  return { t: '🪴 ' + B.pick(DECOR), icon: '🪴', c: 'good' };
};

const GUEST_REL = ['amigo', 'melhoramigo', 'namorado', 'noivo', 'conjuge', 'irmao', 'primo', 'tio', 'colega', 'mae', 'pai', 'filho', 'neto', 'avo', 'cunhado', 'sogro'];
const pickGuests = (G, n) => {
  const pais = where(G) === 'pais';
  const L = B.npcs(GUEST_REL).filter(p => !p.away && p.age >= 6 && !(pais && ['mae', 'pai'].includes(p.rel)));
  return L.map(p => [p, (p.bond || 0) + B.rand(-25, 25)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
};
const PARTY_GEN = [
  c => `${F(c.a)} chegou duas horas atrasad${gp(c.a, 'o', 'a')} e foi ${gp(c.a, 'o último', 'a última')} a ir embora, levando um pratinho "pra mais tarde".`,
  c => `${F(c.a)} ficou responsável pela música e tocou a mesma do Bobo Sertanejo onze vezes seguidas. Na décima, todo mundo já sabia a coreografia.`,
  c => `${F(c.a)} trouxe um pote vazio "por acaso" e saiu com metade da salada de maionese.`,
  c => c.b && `${F(c.a)} e ${F(c.b)} descobriram que torcem para times rivais. A festa virou uma mesa-redonda que terminou em 0 a 0 e muita gritaria.`,
  c => c.b && `Choveu bem na hora. Todo mundo se espremeu na cozinha, ${F(c.b)} puxou um pagode na panela e foi a melhor parte da festa.`,
  c => c.nb && `${nbN(c.nb)} apareceu sem ser convidad${oA(c.nb)}, com um pratinho de farofa "só pra dar um oi", e ficou até o fim. Ninguém sabe quem convidou. Ninguém teve coragem de perguntar.`,
  c => c.pais && B.npcs('mae').some(p => !p.away) && 'Sua mãe recolheu os copos antes de todo mundo terminar e, às 22h em ponto, acendeu todas as luzes da casa. Festa encerrada por decreto.'
];
const PARTY_T = {
  churras: [
    c => `${F(c.a)} se autoproclamou churrasqueir${gp(c.a, 'o', 'a')} e serviu a picanha "ao ponto pra mais". Era carvão com sal grosso. Todo mundo elogiou, por educação.`,
    c => `O carvão acabou às 14h. ${F(c.a)} foi buscar mais e voltou às 18h com sorvete, um primo distante e nenhum carvão.`,
    () => 'O pão de alho fez sucesso. O resto do churrasco, nem tanto. Na próxima, vai ser só pão de alho.'
  ],
  niver: [
    c => !B.partner() && `Na hora do parabéns, ${F(c.a)} puxou o "com quem será?" e transformou seu aniversário num interrogatório amoroso em público.`,
    c => `${F(c.a)} encomendou um bolo com uma foto sua da época da escola. A foto é péssima. Todo mundo tirou foto da foto.`,
    () => `As velinhas eram daquelas que não apagam. Você assoprou por quatro minutos, ficou tont${o()} e ganhou aplausos de pena.`
  ],
  cha: [
    c => `${F(c.a)} organizou a brincadeira de adivinhar o tamanho da barriga. Como o bebê já tinha nascido, mediram a sua. Você prefere não falar do resultado.`,
    () => 'Você ganhou 26 pacotes de fralda RN. O bebê já usa tamanho M. Agora você tem moeda de troca no grupo de pais do bairro.',
    c => `${F(c.a)} deu um macacãozinho escrito "herdeiro do sofá". O bebê usou na foto oficial. Virou figurinha da família.`
  ]
};
HM.party = async () => {
  const G = B.G, s = sync(G), w = where(G);
  if (w === 'sem') return { t: 'Festa onde? No sofá emprestado do amigo? Melhor arranjar um canto antes.', icon: '🛋️' };
  if (B.used('houseparty') >= 1) return { t: 'Uma festa por ano. Os vizinhos ainda estão se recuperando da última.', icon: '🙉' };
  const baby = kidsUnder(1)[0];
  const types = [
    { k: 'churras', n: 'Churrasco', icon: '🍖', c: 900 },
    { k: 'niver', n: `Aniversário de ${G.me.age} anos`, icon: '🎂', c: 1200 },
    baby ? { k: 'cha', n: 'Chá de bebê (com o bebê já presente)', icon: '🍼', c: 700 } : null
  ].filter(Boolean);
  const mult = G.lifestyle === 'luxo' ? 2.5 : G.lifestyle === 'simples' ? 0.7 : 1;
  const costOf = t => Math.round(P(t.c) * mult / 10) * 10;
  const i = await UI().modal({ icon: '🎉', title: 'Festa em casa', text: w === 'pais' ? `Na casa ${B.dosPais(1)}. Com as regras ${B.dosPais(1)}.` : 'Uma por ano. Que tipo de festa?', choices: types.map(t => ({ t: `${t.icon} ${t.n} · ${R$(costOf(t))}` })).concat([{ t: 'Cancelar' }]) });
  const ty = types[i]; if (!ty) return null;
  return HM.doParty(ty.k, costOf(ty));
};
HM.doParty = (k, cost) => {
  const G = B.G, s = sync(G), w = where(G);
  if (w === 'sem' || B.used('houseparty') >= 1) return null;
  if (!B.pay(cost)) return { t: `A festa sai uns ${R$(cost)} entre comida, refri e gelo. Sem dinheiro, sem festa.`, icon: '💸' };
  B.limit('houseparty', 1);
  s.parties = (s.parties || 0) + 1;
  const icon = { churras: '🍖', niver: '🎂', cha: '🍼' }[k] || '🎉';
  const nome = { churras: 'Churrasco', niver: 'Aniversário', cha: 'Chá de bebê' }[k] || 'Festa';
  const guests = pickGuests(G, B.rand(3, 5));
  const nb = s.nb && w !== 'pais' ? s.nb : null;
  if (!guests.length) {
    S('hap', -2);
    if (nb) { nb.bond = B.clamp(nb.bond + 6); return { t: `${icon} ${nome} em casa e não apareceu ninguém. Só ${nbN(nb)}, que sentiu o cheiro e veio com farofa. Vocês comeram tudo. Nasceu uma amizade improvável.`, icon, keep: true }; }
    return { t: `${icon} ${nome} em casa e não apareceu ninguém. Você comeu sobra por uma semana e jurou que foi de propósito.`, icon, c: 'bad' };
  }
  guests.forEach(p => B.bond(p, B.rand(3, 5)));
  S('hap', B.rand(4, 8));
  const nbIn = nb && guests.some(p => p.hmNb && (p.id === nb.friend || p.first === nb.first));
  const c = { a: guests[0], b: guests[1] || null, nb: nb && !nbIn && B.chance(0.35) ? nb : null, pais: w === 'pais' };
  if (c.nb) c.nb.bond = B.clamp(c.nb.bond + 3);
  const pool = PARTY_T[k].concat(PARTY_GEN).map(f => f(c)).filter(Boolean);
  const res = B.pick(pool);
  let after = '';
  if (B.chance(0.3)) { astral(s, -4); after = ' No dia seguinte, a casa parecia cenário de filme de guerra.'; } else astral(s, 2);
  return { t: `${icon} ${nome} em casa com ${joinE(guests.map(F))}. ${res}${after}`, icon, c: 'good' };
};

HM.chat = () => {
  const G = B.G, s = sync(G), nb = s.nb;
  if (!nb || !onOwn(G)) return null;
  if (!B.limit('hm_papo', 1)) return { t: `Você já gastou o papo do ano com ${nbN(nb)}. Agora é só aceno de longe.`, icon: '👋' };
  if (nb.bond < 25 && B.chance(0.6)) { nb.bond = B.clamp(nb.bond + 2); return { t: `${nbN(nb)} respondeu seu "bom dia" com um "hum" e fechou a porta. A guerra fria segue, mas o gelo trincou um pouquinho.`, icon: '🧊', keep: true }; }
  const N = nbN(nb);
  const T = {
    fofoca: () => { nb.bond = B.clamp(nb.bond + 4); S('hap', 2); return B.pick([
      `${N} te atualizou sobre metade do bairro em 15 minutos: quem casou, quem separou e quem comprou carro "com dinheiro de onde?". Você saiu informad${o()} e um pouco preocupad${o()} com o que ${ele(nb)} conta de você.`,
      `Você só perguntou se ia chover. ${N} respondeu com a previsão do tempo, a separação do casal da esquina e a suspeita de que o padeiro "tem outra família em Minas".`,
      `${N} baixou a voz, olhou para os lados e contou um segredo "que ninguém pode saber". Na mesma tarde, você ouviu ${ele(nb)} contando o mesmo segredo para o carteiro.`
    ]); },
    barulho: () => { nb.bond = B.clamp(nb.bond + 5); S('hap', 3); return B.pick([
      `${N} te convidou pro karaokê de sábado na casa ${dele(nb)}. Você foi e entendeu o barulho: é que é bom demais.`,
      `${N} explicou, empolgad${oA(nb)}, que a furadeira de domingo é para "um projeto". Mostrou o projeto: uma prateleira para a coleção de vinis. Você saiu de lá com dois discos emprestados.`,
      `Vocês conversaram aos gritos, porque ${N} estava com o rádio ligado "baixinho". Mesmo assim, foi o papo mais divertido da semana.`
    ]); },
    prest: () => { nb.bond = B.clamp(nb.bond + 4); astral(s, 4); return B.pick([
      `Bastou um "tudo bem?" e ${N} já estava consertando sua maçaneta, regulando sua porta e dando palpite na sua planta.`,
      `${N} perguntou se você estava se alimentando direito e, sem esperar resposta, voltou com um pote de feijão "que sobrou". Sobrou para umas quatro famílias.`,
      `Você comentou que a lâmpada da área estava piscando. Dez minutos depois, ${N} estava em cima de uma escada, trocando a lâmpada e contando como conheceu ${B.pick(['o marido', 'a esposa', 'o finado', 'a finada'])}.`
    ]); },
    sindico: () => { nb.bond = B.clamp(nb.bond + 3); return B.pick([
      `${N} aproveitou o papo para lembrar, com carinho, o artigo 14 do regulamento ("proibido sacudir tapete na janela"). Mas depois contou uma piada boa. Progresso.`,
      `${N} elogiou suas plantas e, logo em seguida, mediu a altura delas "só para garantir que estão dentro da norma". Estavam. Por dois centímetros.`,
      `${N} te mostrou, orgulhos${oA(nb)}, a planilha de quem deixa o lixo fora do horário. Seu nome não estava lá. Você nunca se sentiu tão ${g('aprovado', 'aprovada')}.`
    ]); }
  };
  return { t: '🏘️ ' + (T[nb.kind] || T.prest)(), icon: '🏘️', keep: true };
};

HM.tidy = () => {
  const G = B.G, s = sync(G);
  if (where(G) !== 'pais') return null;
  if (!B.limit('hm_quarto', 1)) return { t: 'Você já arrumou o quarto este ano. Calma, não precisa exagerar.', icon: '🧹' };
  astral(s, B.rand(6, 9)); S('hap', 1);
  const mae = B.npcs('mae').find(p => !p.away); if (mae) B.bond(mae, 3);
  const achou = P(B.rand(5, 40)); B.money(achou);
  return { t: '🧹 ' + B.pick([
    `Você arrumou o quarto e achou ${R$(achou)} no bolso de uma calça, um controle remoto desaparecido e sua dignidade.`,
    `Você arrumou o quarto. ${mae ? 'Sua mãe' : 'Alguém da casa'} entrou, olhou em volta e perguntou se você estava doente. Ah: achou ${R$(achou)} debaixo da cama.`,
    `Arrumação de 40 minutos: 5 arrumando e 35 relendo bilhetinhos da época da escola. Saldo: ${R$(achou)} achados numa mochila velha.`
  ]), icon: '🧹', c: 'good' };
};
HM.bills = () => {
  const G = B.G, s = sync(G);
  if (where(G) !== 'pais') return null;
  if (B.used('hm_contas') >= 1) return { t: 'Você já ajudou nas contas este ano. A casa agradece (e já contou para a família toda).', icon: '🧾' };
  const v = Math.round(Math.min(P(20000), Math.max(P(1200), income(G) * 0.06)) / 10) * 10;
  if (!B.pay(v)) return { t: `Ajudar nas contas seria uns ${R$(v)}. Por enquanto, você ajuda lavando a louça.`, icon: '💸' };
  B.limit('hm_contas', 1);
  const ps = B.parents().filter(p => !p.away); ps.forEach(p => B.bond(p, 6));
  S('karma', 2); S('hap', 2); astral(s, 3);
  const pai = ps.find(p => p.rel === 'pai'), mae = ps.find(p => p.rel === 'mae');
  return { t: `🧾 Você pagou ${R$(v)} em contas da casa: luz, internet e o gás. ${pai ? `Seu pai agora te chama de "${g('sócio', 'sócia')}".` : mae ? 'Sua mãe contou para as vizinhas, para a tia e para o grupo da igreja.' : 'A casa ficou mais leve.'}`, icon: '🧾', c: 'good' };
};

const RENTS = [['Quarto em república', 7000], ['Quitinete no centro', 9000], ['Apartamento 2 quartos', 18000], ['Apartamento de alto padrão', 90000]]; // aluguel anual em R$ de hoje
HM.moveOut = async () => {
  const G = B.G;
  if (G.me.age < 18) return { t: 'Nenhum proprietário aluga para menor de idade.', icon: '🙅' };
  if (G.rent || myHouse(G)) return null;
  const inc = income(G);
  const empty = (B.sys.assets ? B.sys.assets.houses() : []).filter(h => !h.tenant);
  const opts = empty.map(h => ({ own: h, t: `📦 Mudar para o seu imóvel: ${h.name}` }))
    .concat(RENTS.filter(([, c]) => P(c) <= inc * 0.45 || G.money >= P(c) * 2).map(([n, c]) => ({ n, c, t: `🔑 ${n} · ${R$(P(c))}/ano` })));
  if (!opts.length) return { t: 'Nenhum proprietário topou: sem renda comprovada e sem fiador, nem a república aceitou. Melhor juntar um dinheiro antes.', icon: '🙅' };
  const i = await UI().modal({ icon: '📦', title: 'Sair de casa', text: `Opções que cabem no seu bolso (${inc > 0 ? `renda de ${R$(inc)}/ano` : 'sem renda, só com o que está guardado'}). Para alugar, tem caução e frete da mudança.`, choices: opts.map(x => ({ t: x.t })).concat([{ t: 'Cancelar' }]) });
  const x = opts[i]; if (!x) return null;
  const wasPais = where(G) === 'pais';
  if (x.own) {
    if (!G.assets.includes(x.own)) return null;
    G.home = x.own.uid; G.rent = null; x.own.tenant = false; B.setFlag('movedOut');
  } else {
    const entry = Math.round(P(x.c) * 0.25 / 10) * 10;
    if (!B.pay(entry)) return { t: `Caução e mudança saem ${R$(entry)}. Seu saldo pediu pra ficar mais um tempinho.`, icon: '💸' };
    G.rent = { name: x.n, cost: x.c, city: G.city }; G.home = null; B.setFlag('movedOut');
  }
  S('hap', 6);
  if (wasPais) { B.memory('Saiu da casa dos pais', '📦'); const mae = B.npcs('mae').find(p => !p.away); if (mae) B.bond(mae, 2); }
  const s = sync(G);
  const nbt = takeIntro(G, s);
  const head = x.own ? `Você se mudou para o seu imóvel (${x.own.name}).` : `Você alugou: ${x.n}, ${B.emCid(G.city)}. Liberdade (e boletos)!`;
  const tail = wasPais ? (B.npcs('mae').some(p => !p.away) ? ' Sua mãe disse que estava ótima, encheu o carro de marmita congelada e perguntou se você vai voltar pro almoço de domingo.' : ` A casa ${B.dosPais()} ficou mais silenciosa, e a sua, mais bagunçada.`) : '';
  return { t: `📦 ${head}${tail}${nbt ? ' ' + nbt : ''}`, icon: '📦', c: 'good' };
};

// ======================================================================
// tela "Minha casa"
// ======================================================================
const placeOf = G => {
  const w = where(G), h = myHouse(G);
  if (w === 'casa') return { icon: h.icon || '🏠', n: h.name, d: h.fam ? 'Casa da família' : 'Casa própria' + (h.loan ? ' (financiada)' : ''), city: G.city };
  if (w === 'aluguel') return { icon: '🔑', n: G.rent.name, d: `Aluguel · ${R$(P(G.rent.cost || 0))}/ano`, city: G.rent.city || G.city };
  if (w === 'pais') return { icon: '🏡', n: (paisPredio(G) ? 'Apartamento ' : 'Casa ') + B.dosPais(1), d: `Com ${B.quemCria('', '', 1).trim()}: sem aluguel, com supervisão`, city: G.city };
  if (w === 'palacio') return { icon: '🏰', n: 'Palácio Real', d: 'Ala da família real: criados, protocolo e nenhum boleto', city: G.city };
  const hf = comFilho(G); if (hf) return { icon: '🏡', n: `Casa d${quemCasa(hf)}`, d: 'Um quarto só seu, café passado e palpite de graça na cozinha', city: G.city };
  if (G.flags && G.flags.despejoY) return { icon: '📦', n: `De favor na casa de um ${G.flags.tr_born && G.flags.tr_born !== G.country ? 'conhecido' : 'parente'}`, d: 'Com as caixas da mudança no corredor, até as contas voltarem ao azul', city: G.city };
  if (longeDosPais(G)) return { icon: '🧳', n: 'Quarto provisório', d: 'Colchão no chão, mala meio aberta e um cacto que já se considera da casa', city: G.city };
  return { icon: '🎒', n: 'Sem endereço fixo', d: 'Sofá de amigo, quarto de parente, vida de mochila', city: G.city };
};
HM.view = () => {
  const G = B.G, s = sync(G), w = where(G), pl = placeOf(G), h = myHouse(G);
  if (G.prison) return { title: 'Minha casa', items: [{ empty: 'A casa está esperando você voltar.' }] };
  const items = [];
  items.push({ icon: '✨', t: 'Astral da casa', s: astralLabel(s.astral), r: s.astral + '%', meter: { v: s.astral } });
  if (w === 'pais') {
    items.push({ h: 'Casa ' + B.dosPais(1) });
    items.push({ icon: '🧹', t: 'Arrumar o quarto', s: B.used('hm_quarto') ? 'Já arrumou este ano' : cap(B.quemCria('vai estranhar', 'vão estranhar', 1)), dis: !!B.used('hm_quarto'), fn: () => UI().act(HM.tidy) });
    items.push({ icon: '🧾', t: 'Ajudar nas contas', s: B.used('hm_contas') ? 'Já ajudou este ano' : 'Luz, internet e gás', dis: !!B.used('hm_contas'), fn: () => UI().act(HM.bills) });
    items.push({ icon: '🎉', t: 'Dar uma festa', s: B.used('houseparty') ? 'Já teve festa este ano' : 'Com as regras da casa', dis: !!B.used('houseparty'), fn: () => UI().act(HM.party) });
    items.push({ icon: '📦', t: 'Sair de casa', s: 'Alugar um canto (conforme a renda)', go: true, fn: () => UI().act(HM.moveOut) });
  } else if (w === 'palacio') {
    items.push({ note: 'Você mora numa ala do palácio. Reforma, faxina e contas ficam com a Casa Real; a festa fica com você.' });
    items.push({ icon: '🎉', t: 'Dar uma festa', s: B.used('houseparty') ? 'Já teve festa este ano' : 'Com o mordomo de olho', dis: !!B.used('houseparty'), fn: () => UI().act(HM.party) });
  } else if (w === 'sem') {
    items.push({ note: `Você está ${longeDosPais(G) && !comFilho(G) ? 'num quarto provisório' : 'sem endereço fixo'}. Dá pra alugar um canto ou mudar para um imóvel seu que esteja vazio.` });
    items.push({ icon: '🔑', t: 'Arranjar um lugar', s: 'Alugar ou mudar para um imóvel seu', go: true, fn: () => UI().act(HM.moveOut) });
  } else {
    const list = refAvail(G, s);
    const refS = s.obra ? `Obra ${s.obra.de} em andamento` : B.used('hm_ref') ? 'Já teve obra este ano' : list.length ? 'Uma obra por ano' : 'Nada mais para reformar';
    items.push({ h: 'Cuidar da casa' });
    items.push({ icon: '🛠️', t: 'Reformar', s: refS, go: true, dis: !!(s.obra || B.used('hm_ref') || !list.length), fn: () => UI().act(HM.reform) });
    items.push({ icon: '🪴', t: 'Dar um trato na decoração', s: B.used('hm_decor') ? 'Já fez este ano' : 'Almofadas, plantas e faxina', dis: !!B.used('hm_decor'), fn: () => UI().act(HM.decor) });
    items.push({ icon: '🎉', t: 'Dar uma festa', s: B.used('houseparty') ? 'Já teve festa este ano' : 'Uma por ano', dis: !!B.used('houseparty'), fn: () => UI().act(HM.party) });
    if (s.nb) {
      const nb = s.nb;
      const clima = nb.bond >= 70 ? 'Vocês se dão muito bem' : nb.bond >= 35 ? 'Relação cordial' : nb.bond >= 18 ? 'Climão no ' + lugar(G) : 'Guerra fria';
      items.push({ h: nbG(nb, 'Vizinho', 'Vizinha') });
      items.push({ icon: '🏘️', t: nbN(nb), s: `${cap(kindN(nb, G))} · ${clima}`, r: B.used('hm_papo') ? '' : 'puxar papo', dis: !!B.used('hm_papo'), fn: () => UI().act(HM.chat) });
    } else if (h && h.cat === 'ilha') items.push({ note: 'Vizinhos: nenhum. O mais próximo é um caranguejo, e ele não dá bom dia.' });
    if (h && h.fam && irmaosAdultos(G).length) { items.push({ h: 'Casa da família' }); items.push({ icon: '🤝', t: irmaosAdultos(G).every(x => x.g === 'f') ? 'Vender e dividir com as irmãs' : 'Vender e dividir com os irmãos', s: 'Cada um fica com a sua parte', go: true, fn: () => UI().act(HM.sellFam) }); }
    const done = refsOf(G, s).filter((k, i, a) => a.indexOf(k) === i).map(k => (REF.find(r => r.k === k) || {}).n).filter(Boolean);
    if (done.length) items.push({ note: 'Reformas feitas aqui: ' + B.esc(joinE(done)) + '.' });
  }
  const top = `<div class="prof"><div class="pa" style="font-size:44px">${pl.icon}</div><div><h4>${B.esc(pl.n)}</h4><p>${B.esc(pl.d)}</p><p>📍 ${B.esc(pl.city || '')}${h ? ` · Valor ${R$(h.value)} · estado ${h.cond ?? 100}%` : ''}</p></div></div>`;
  return { title: 'Minha casa', top, items };
};
B.addMenu('assets', { id: 'hm_casa', order: 5, min: 18, top: true, item: G => {
  const s = sync(G), w = where(G);
  const sub = w === 'pais' ? `Com ${B.quemCria('', '', 1).trim()}` : w === 'palacio' ? 'Palácio Real' : w === 'sem' ? (comFilho(G) ? `Com ${quemCasa(comFilho(G))}` : G.flags && G.flags.despejoY ? 'De favor com um parente' : longeDosPais(G) ? 'Quarto provisório' : 'Sem endereço fixo') : `${w === 'casa' ? 'Casa própria' : 'Aluguel'} · astral ${s.astral}%`;
  return { icon: '🏡', t: 'Minha casa', s: sub, go: true, fn: () => UI().push(HM.view) };
} });

// ======================================================================
// eventos (hm_)
// ======================================================================
// need: 'own' (mora sozinh@: casa/aluguel) · 'nb' (tem vizinho) · 'pais' · 'place' (qualquer lugar menos sem endereço) · 'prison'
const H = d => {
  const cd = d.cd, c0 = d.cond, s0 = d.setup, need = d.need || 'own';
  const def = Object.assign({}, d, {
    min: d.min ?? 18,
    once: d.once ?? !cd,
    cond: G => {
      if (!G || !G.me || G.dead || G.me.age < 18) return false;
      if (need === 'prison') { if (!G.prison) return false; }
      else if (!free(G)) return false;
      const s = need === 'prison' ? st(G) : sync(G);
      if (!s) return false;
      const w = where(G);
      if (need === 'own' && !onOwn(G)) return false;
      if (need === 'nb' && !(onOwn(G) && s.nb)) return false;
      if (need === 'pais' && w !== 'pais') return false;
      if (need === 'place' && w === 'sem') return false;
      if (cd && s.cd[d.id] != null && G.year - s.cd[d.id] < cd) return false;
      try { return !c0 || !!c0(G, s); } catch (e) { return false; }
    },
    setup: G => {
      const s = need === 'prison' ? st(G) : sync(G);
      const c = s0 ? s0(G, s) : {};
      if (!c) return null;
      if (s.nb && c.nbId === undefined) c.nbId = s.nb.id;
      s.cd[d.id] = G.year;
      return c;
    }
  });
  delete def.need; delete def.cd;
  B.ev(def);
};
// o vizinho da escolha ainda é o mesmo? (o popup pode ser respondido depois, ou o vizinho pode ter se mudado)
const NB = (G, c) => { const s = st(G); return s && s.nb && (!c || !c.nbId || s.nb.id === c.nbId) ? s.nb : null; };
const live = fn => (G, c) => { const nb = NB(G, c); if (!nb) return 'Antes que você decidisse qualquer coisa, a vida seguiu. Vizinhança é assim.'; return fn(G, c, nb, st(G)); };
const nbBond = (nb, d) => { nb.bond = B.clamp(nb.bond + d); return nb.bond; };

// ---------- vizinho ----------
const SONS_B = ['um ensaio de bateria', 'um karaokê de sertanejo sofrência', 'uma aula de sapateado', 'o liquidificador da vitamina de abacate', 'uma maratona de filme de ação no volume máximo'];
const SONS = ['uma furadeira misteriosa', 'um rádio sintonizado no jogo de algum campeonato japonês', 'um despertador que ninguém desliga', 'uma conversa de telefone no viva-voz'];
H({ id: 'hm_nb_madrugada', need: 'nb', cd: 6, p: 0.04, max: 95,
  cond: (G, s) => s.nb.kind === 'barulho' || B.chance(0.35),
  setup: (G, s) => ({ som: B.pick(s.nb.kind === 'barulho' ? SONS_B : SONS), pr: predio(G) }),
  icon: '🌙', dx: 'O barulho do vizinho', title: 'Barulho na madrugada',
  text: (G, c) => { const nb = NB(G, c) || {}; return `Você quase dormiu e, ${c.pr ? 'do apartamento de cima' : 'da casa ao lado'}, vem ${c.som}. É ${nb.first ? nbN(nb) : 'o vizinho'}. De novo.`; },
  choices: [
    { t: 'Deixar um bilhete educado (com indireta)', fx: live((G, c, nb) => {
      if (B.chance(0.5)) { nbBond(nb, 3); S('hap', 2); return ok(`${nbN(nb)} respondeu no mesmo bilhete: "Desculpa! Passa aqui pra um café." O barulho diminuiu. A caligrafia ${dele(nb)} é linda.`); }
      nbBond(nb, -4); S('hap', -2); return 'O bilhete voltou com correção ortográfica em caneta vermelha. O barulho continuou, agora com um tom de vitória.'; }) },
    { t: () => `Bater na porta de pijama`, fx: live((G, c, nb) => {
      if (nb.bond >= 50 || B.chance(0.45)) { nbBond(nb, 5); S('hap', 2); return ok(`${Ele(nb)} abriu, pediu mil desculpas e te ofereceu um pedaço de bolo às 3h. Você aceitou. Agora vocês são cúmplices.`); }
      nbBond(nb, -6); S('hap', -3); return ruim(`${Ele(nb)} abriu, disse que "nem estava tão alto" e voltou para ${c.som}. Você voltou pra cama com sono e ódio, nessa ordem.`); }) },
    { t: 'Revidar com funk no último volume', fx: live((G, c, nb) => {
      S('karma', -2); nbBond(nb, -6);
      if (B.chance(0.5)) { S('hea', -2); S('hap', -1); return 'Duelo sonoro até as 5h. Às 5h01, um cachorro da rua uivou e os dois pararam, por respeito.'; }
      S('hap', 3); return `Você venceu: ${nbN(nb)} ${c.pr ? 'bateu no chão' : 'bateu na parede'} pedindo trégua. Mas agora a ${c.pr ? 'portaria inteira' : 'vizinhança'} te olha torto.`; }) },
    { t: () => `Comprar protetor de ouvido (${R$(P(40))})`, cond: () => B.age() < 18 || B.cash() >= P(40), fx: () => { B.money(-P(40)); S('hap', 1); return 'Você dormiu como um bebê. Perdeu o despertador, o ônibus e a primeira reunião, mas dormiu como um bebê.'; } }
  ] });

const LEND = [['furadeira', 'a'], ['escada', 'a'], ['forma de pudim', 'a'], ['carrinho de mão', 'o'], ['cadeira de praia', 'a'], ['ventilador', 'o'], ['panela de pressão', 'a'], ['jogo de taças', 'o']];
const seuA = l => (l[1] === 'a' ? 'sua ' : 'seu ') + l[0];
const oItem = l => l[1] + ' ' + l[0];
H({ id: 'hm_nb_emprestado', need: 'nb', cd: 8, p: 0.035, max: 95,
  cond: (G, s) => !s.lend,
  setup: () => ({ l: B.pick(LEND), m: B.rand(3, 8) }),
  icon: '🔧', dx: 'O empréstimo do vizinho', title: 'Empréstimo eterno',
  text: (G, c) => { const nb = NB(G, c) || {}; return `${nb.first ? nbN(nb) : 'O vizinho'} pediu ${seuA(c.l)} emprestad${c.l[1]} "por dois diazinhos". Isso foi há ${c.m} meses.`; },
  choices: [
    { t: 'Cobrar com jeitinho', fx: live((G, c, nb, s) => {
      if (B.chance(0.55)) { nbBond(nb, 3); return ok(`${nbN(nb)} devolveu na hora, morrendo de vergonha, e ainda mandou um pote de doce de leite "de juros".`); }
      nbBond(nb, -6); s.lend = { l: c.l, y: G.year };
      return ruim(`${Ele(nb)} jurou que já tinha devolvido. Não tinha. Agora ${ele(nb)} te evita no ${lugar(G)}.`); }) },
    { t: 'Deixar pra lá', fx: live((G, c, nb, s) => { s.lend = { l: c.l, y: G.year }; S('karma', 1); nbBond(nb, 2); return `Você decidiu que ${oItem(c.l)} agora é um investimento na boa vizinhança.`; }) },
    { t: (G, c) => { const nb = NB(G, c); return `Pegar uma coisa ${nb ? dele(nb) : 'dele'} "emprestada" de volta`; }, fx: live((G, c, nb, s) => { S('karma', -2); nbBond(nb, -2); s.lend = { l: c.l, y: G.year }; return `Você pegou o guarda-sol ${dele(nb)} "emprestado". O assunto é evitado no portão. Vocês vivem em equilíbrio, tipo Guerra Fria com utensílios domésticos.`; }) }
  ] });

H({ id: 'hm_nb_devolve', need: 'nb', cd: 2, p: 0.3, max: 95,
  cond: (G, s) => s.lend && G.year - s.lend.y >= 2,
  fx: G => {
    const s = st(G), nb = s.nb, l = s.lend.l; s.lend = null; nbBond(nb, 2);
    return B.pick([
      `🔧 ${nbN(nb)} finalmente devolveu ${oItem(l)}, anos depois. Veio com laço de fita, um bilhete de "obrigad${oA(nb)}!" e uma peça faltando.`,
      `🔧 ${cap(oItem(l))} voltou! ${nbN(nb)} devolveu como se tivesse sido ontem. E está melhor do que foi: ${ele(nb)} mandou consertar.`,
      `🔧 ${nbN(nb)} devolveu ${oItem(l)} dizendo que "achou no fundo do armário". Você achou fofo. E suspeito.`
    ]);
  } });

H({ id: 'hm_nb_vaga', need: 'nb', cd: 7, p: 0.03, max: 90,
  setup: G => ({ pr: predio(G), car: !!(B.sys.assets && B.sys.assets.cars().some(x => x.cat !== 'bike' && (x.cond ?? 50) > 5)) }),
  icon: '🚗', title: 'A guerra da vaga',
  text: (G, c) => { const nb = NB(G, c); if (!nb) return 'Começou uma disputa territorial na vizinhança.';
    if (c.pr) return c.car ? `${nbN(nb)} estacionou na sua vaga da garagem pela terceira vez no mês. Desta vez, deixou um bilhete: "Você nem usa tanto."` : `${nbN(nb)} começou a guardar uma bicicleta, duas caixas e um sofá velho na sua vaga da garagem. "Você nem tem carro", ${ele(nb)} argumentou.`;
    return c.car ? `${nbN(nb)} parou o carro bem na frente do seu portão. De novo. Com o pisca-alerta ligado, como se isso resolvesse tudo.` : `${nbN(nb)} colocou um vaso de planta gigante na sua calçada "pra enfeitar". O vaso bloqueia metade do seu portão.`; },
  choices: [
    { t: 'Conversar civilizadamente', fx: live((G, c, nb) => {
      if (B.chance(0.5 + (nb.bond - 50) / 200)) { nbBond(nb, 4); return ok(`${nbN(nb)} pediu desculpas, tirou tudo e ainda te deu bom dia por uma semana seguida. Recorde histórico.`); }
      nbBond(nb, -5); S('hap', -3); return ruim(`${nbN(nb)} ouviu tudo, concordou com tudo e, no dia seguinte, estava tudo igual. Mas com um sorrisinho.`); }) },
    { t: (G, c) => c.pr ? 'Levar pro grupo do condomínio' : 'Levar pro grupo da rua', fx: live((G, c, nb) => { nbBond(nb, -7); S('hap', 1); return 'O grupo se dividiu em dois partidos. Alguém fez figurinhas com a sua cara. O problema continua, mas agora você tem fãs.'; }) },
    { t: 'Propor um acordo de cavalheiros', fx: live((G, c, nb) => { nbBond(nb, 4); S('hap', 2); return 'Vocês fizeram um acordo com planilha, cores e assinatura. Funcionou por exatos onze dias, mas foram onze dias lindos.'; }) }
  ] });

H({ id: 'hm_nb_amizade', need: 'nb', cd: 3, once: false, p: 0.06, max: 95,
  cond: (G, s) => s.nb.bond >= 62 && !s.nb.friend,
  setup: G => ({ pr: predio(G) }),
  icon: '☕', title: 'Café com o vizinho',
  text: (G, c) => { const nb = NB(G, c); if (!nb) return 'Um convite para um café apareceu.'; return `Depois de anos de "bom dia" no ${c.pr ? 'elevador' : 'portão'}, ${nbN(nb)} te chamou para um café ${c.pr ? 'no apartamento ' + dele(nb) : 'na varanda'}. Tem bolo de cenoura com cobertura. É agora ou nunca.`; },
  choices: [
    { t: 'Aceitar o café', fx: live((G, c, nb) => {
      const p = B.newNpc({ rel: 'amigo', g: nb.g, age: nb.age, first: nb.first, last: nb.last, bond: 62 });
      p.hmNb = true; nb.friend = p.id; nbBond(nb, 10); S('hap', 5);
      return ok(`Vocês conversaram três horas. ${nbN(nb)} agora é ${nbG(nb, 'seu amigo', 'sua amiga')}: aparece com bolo, guarda suas encomendas e sabe exatamente a que horas você chegou ontem.`); }) },
    { t: 'Inventar uma desculpa', fx: live((G, c, nb) => { nbBond(nb, -8); nb.friend = 'nao'; return `Você disse que tinha uma reunião. ${Ele(nb)} te viu assistindo à novela pela janela vinte minutos depois.`; }) }
  ] });

const PAUTA_P = ['proibir chinelo na área comum', 'instalar câmera no elevador "pra pegar quem não dá bom dia"', 'trocar o nome do prédio para "Residencial Bobo Palace"', 'multar quem pendura roupa na janela', 'proibir guarda-chuva aberto no hall'];
const PAUTA_C = ['colocar uma lombada no meio da rua', 'proibir o galo da rua de cantar antes das 6h', 'pintar o meio-fio de verde e amarelo', 'escolher o nome oficial do cachorro comunitário'];
H({ id: 'hm_nb_reuniao', need: 'nb', cd: 6, p: 0.035, max: 95,
  setup: G => { const pr = predio(G); return { pr, pauta: B.pick(pr ? PAUTA_P : PAUTA_C) }; },
  icon: '🗳️', title: (G, c) => c.pr ? 'Reunião de condomínio' : 'Associação de moradores',
  text: (G, c) => { const nb = NB(G, c); const quem = nb ? nbN(nb) : 'Alguém';
    if (nb && nb.kind === 'sindico') return `${quem}, ${c.pr ? nbG(nb, 'o eterno candidato a síndico', 'a eterna candidata a síndica') : nbG(nb, 'o fiscal autoproclamado da rua', 'a fiscal autoproclamada da rua')}, convocou uma reunião extraordinária para ${c.pauta}. Trouxe slides. E um apontador laser.`;
    return `${c.pr ? 'Reunião de condomínio' : 'Reunião da associação de moradores'}. Pauta: ${c.pauta}. ${quem} sentou do seu lado e já começou a cochichar.`; },
  choices: [
    { t: 'Apoiar a proposta', fx: live((G, c, nb) => { nbBond(nb, nb.kind === 'sindico' ? 8 : 4); S('hap', -1); return `A proposta passou por 11 a 2. Você foi um dos 11 e ganhou um aceno de aprovação de ${nbN(nb)}.`; }) },
    { t: 'Discursar contra', fx: live((G, c, nb) => {
      nbBond(nb, nb.kind === 'sindico' ? -10 : -4);
      if (B.chance(B.trait('carismatico') ? 0.65 : 0.45)) { S('hap', 5); return ok(`Seu discurso emocionou a plateia. A proposta caiu e alguém sugeriu você para ${c.pr ? 'síndic' + o() : 'presidente da associação'}. Você fingiu modéstia.`); }
      S('hap', -3); return ruim(`Você perdeu por 12 a 1. O 1 foi você. ${nbN(nb)} sorriu de um jeito que você vai lembrar por anos.`); }) },
    { t: 'Sair de fininho no meio', fx: () => { S('hap', 1); return 'Você saiu dizendo que ia ao banheiro. Na sua ausência, foi eleit' + o() + ' por unanimidade responsável pela próxima festa da vizinhança.'; } }
  ] });

H({ id: 'hm_nb_vazamento', need: 'nb', cd: 10, p: 0.025, max: 95,
  setup: G => ({ pr: predio(G) }),
  icon: '💦', title: 'Água que vem do vizinho',
  text: (G, c) => { const nb = NB(G, c); const quem = nb ? nbN(nb) : 'do vizinho';
    return c.pr ? `Começou a pingar do teto do seu banheiro, bem embaixo do banheiro de ${quem}, do ${nb ? nb.apt : 'andar de cima'}. A goteira tem ritmo de samba.` : `A caixa d'água de ${quem} transbordou e a água desceu direto pro seu quintal, levando junto os vasos de planta e o chinelo que você deixou lá fora.`; },
  choices: [
    { t: () => 'Ir lá conversar', fx: live((G, c, nb, s) => {
      if (nb.kind === 'prest' || nb.bond >= 55 || B.chance(0.35)) { nbBond(nb, 3); astral(s, 2); return ok(`${nbN(nb)} pediu desculpas, chamou o encanador e ainda pagou a pintura. Vizinhança nota dez.`); }
      const v = P(c.pr ? 1200 : 700); B.money(-v); nbBond(nb, -6); astral(s, -2);
      return ruim(`${nbN(nb)} disse que "${c.pr ? 'o cano é do prédio' : 'água não tem dono'}". Você pagou ${R$(v)} de conserto e um pouco da sua fé na humanidade.`); }) },
    { t: 'Colocar um balde e esperar', fx: G => { astral(sync(G), -6); S('hap', -2); return 'O balde virou parte da decoração. As visitas perguntam se é arte contemporânea.'; } },
    { t: () => `Chamar um encanador por conta própria (${R$(P(600))})`, cond: () => B.age() < 18 || B.cash() >= P(600), fx: G => { B.money(-P(600)); S('hap', 1); astral(sync(G), 1); return 'O encanador resolveu em 15 minutos e cobrou "a visita, o diagnóstico e a experiência".'; } }
  ] });

const catN = nb => nb.cat ? nb.cat[0] : 'Bigode';
const catA = (nb, m, f) => nb.cat && nb.cat[1] === 'f' ? f : m;
H({ id: 'hm_nb_gato', need: 'nb', p: 0.03, max: 95,
  icon: '🐈', title: (G, c) => { const nb = NB(G, c); return nb ? catA(nb, 'O gato do vizinho', 'A gata do vizinho') : 'Visita felina'; },
  text: (G, c) => { const nb = NB(G, c); if (!nb) return 'Um gato decidiu que a sua casa é a casa dele.';
    return `${catN(nb)}, ${catA(nb, 'o gato', 'a gata')} de ${nbN(nb)}, decidiu que a sua casa agora é a casa ${catA(nb, 'dele', 'dela')}. Entra pela janela, dorme no seu sofá e te trata como ${g('o hóspede', 'a hóspede')}.`; },
  choices: [
    { t: 'Devolver todo dia', fx: live((G, c, nb) => { nbBond(nb, 3); S('hap', -1); return `Você devolveu ${catN(nb)} 47 vezes. ${catN(nb)} voltou 48.`; }) },
    { t: () => `Assumir a guarda compartilhada (${R$(P(150))} de ração)`, cond: () => B.age() < 18 || B.cash() >= P(150), fx: live((G, c, nb, s) => { B.money(-P(150)); nbBond(nb, 5); S('hap', 5); astral(s, 3); return ok(`Agora ${catN(nb)} tem dois lares, duas vasilhas e nenhum compromisso. Você e ${nbN(nb)} dividem a conta do veterinário.`); }) },
    { t: (G, c) => { const nb = NB(G, c); return `Pedir para ${nb ? nbG(nb, 'o vizinho', 'a vizinha') : 'o vizinho'} colocar tela na janela`; }, fx: live((G, c, nb) => { nbBond(nb, -3); return `${nbN(nb)} instalou a tela. ${catN(nb)} passou a te encarar pelo vidro com um desprezo que você nunca tinha visto num ser vivo.`; }) },
    { t: 'Adotar um gato só seu', cond: () => !B.npcs('pet').some(p => p.species === 'Gato'), fx: live((G, c, nb) => { const p = B.addPet({ species: 'Gato' }); S('hap', 6); return ok(`Você foi ao abrigo "só olhar" e voltou com ${gp(p, 'o', 'a')} ${p.first}. ${catN(nb)} ficou com ciúme e agora visita o dobro.`); }) }
  ] });

H({ id: 'hm_nb_mudanca', need: 'nb', cd: 4, p: 0.03, max: 99,
  cond: (G, s) => G.year - (s.nb.since || G.year) >= 5,
  setup: (G, s) => ({ b: s.nb.bond }),
  icon: '🚚', dx: 'Vizinho de mudança', title: 'Caminhão de mudança',
  text: (G, c) => { const nb = NB(G, c); if (!nb) return 'Tem um caminhão de mudança na vizinhança.';
    if (c.b >= 60) return `${nbN(nb)} vai se mudar. ${Ele(nb)} bateu na sua porta com os olhos marejados e um pote de doce: "Vou morar perto da minha filha. Você vai me visitar, né?"`;
    if (c.b < 35) return `Caminhão de mudança na porta de ${nbN(nb)}! Depois de anos de convivência... intensa, ${ele(nb)} vai embora. Você tenta disfarçar a felicidade.`;
    return `${nbN(nb)} vai se mudar para outro bairro. O caminhão chega no sábado, e ${ele(nb)} ainda tem 40 caixas para fechar.`; },
  choices: [
    { t: 'Fazer uma despedida', fx: live((G, c, nb, s) => { S('hap', c.b >= 60 ? 4 : 1); S('karma', 2); return newNb(G, s, nb, `Você organizou um bolo de despedida no ${lugar(G)}. ${nbN(nb)} discursou, chorou e levou o resto do bolo.`); }) },
    { t: 'Ajudar a carregar a geladeira', fx: live((G, c, nb, s) => { S('hea', -2); S('karma', 3); return newNb(G, s, nb, `Você carregou a geladeira ${predio(G) ? 'por três andares de escada' : 'até o caminhão'}. Suas costas nunca mais foram as mesmas, mas ${nbN(nb)} chorou de gratidão.`); }) },
    { t: 'Comemorar discretamente', cond: (G, c) => c.b < 50, fx: live((G, c, nb, s) => { S('karma', -1); S('hap', 3); return newNb(G, s, nb, `Você acenou da janela com uma cara triste muito bem ensaiada. Lá dentro, tocava "Festa no Apê".`); }) }
  ] });
const newNb = (G, s, old, txt) => {
  const fr = old.friend && old.friend !== 'nao' ? B.npc(old.friend) : null;
  s.nb = mkNb(G); s.lend = null;
  const nb = s.nb;
  return `${txt}${fr && fr.alive ? ` Vocês continuam amigos, agora por mensagem.` : ''} Uma semana depois, chegou ${nbG(nb, 'o vizinho novo', 'a vizinha nova')}: ${nbN(nb)}. ${kindLine(G, nb, true)}`;
};

const BOATOS = [() => (B.spouse() ? `que você e ${B.first(B.spouse())} se casaram escondido outra vez, em outra cidade` : `que você ${g('está noivo', 'está noiva')} em segredo`), () => 'que você ganhou na Bobo-Sena e está escondendo', () => `que você é ${g('agente secreto', 'agente secreta')}`, () => 'que você vai se mudar para a Europa "fugid' + o() + '"', () => `que você foi ${g('visto', 'vista')} no programa de auditório de domingo`, () => 'que o barulho na sua casa à noite é "um laboratório"'];
H({ id: 'hm_nb_fofoca', need: 'nb', cd: 6, p: 0.035, max: 95,
  cond: (G, s) => s.nb.kind === 'fofoca' || B.chance(0.25),
  setup: G => ({ boato: B.pick(BOATOS)(), pr: predio(G) }),
  icon: '🗣️', dx: 'A fofoca da vizinhança', title: 'Rádio vizinhança',
  text: (G, c) => { const nb = NB(G, c); return `${nb ? nbN(nb) : 'Alguém'} espalhou pela ${c.pr ? 'portaria' : 'rua'} inteira ${c.boato}. Já tem gente te dando parabéns ${c.pr ? 'na portaria' : 'na padaria'}.`; },
  choices: [
    { t: 'Desmentir publicamente', fx: live((G, c, nb) => {
      if (B.chance(0.5)) { S('hap', -2); return 'Você desmentiu. Agora a vizinhança acha que você está desmentindo justamente porque é verdade.'; }
      return `Desmentido aceito. ${nbN(nb)} já está espalhando outra coisa sobre outra pessoa.`; }) },
    { t: 'Confirmar tudo, só para ver o caos', fx: live((G, c, nb) => { S('hap', 4); S('karma', -1); nbBond(nb, 3); return `Você confirmou com cara séria. Em uma semana, a história tinha trilha sonora, um vilão e um final feliz. ${nbN(nb)} nunca te admirou tanto.`; }) },
    { t: (G, c) => { const nb = NB(G, c); return `Plantar uma fofoca sobre ${nb ? nbG(nb, 'o vizinho', 'a vizinha') : 'o vizinho'}`; }, fx: live((G, c, nb) => {
      S('karma', -3); nbBond(nb, -8);
      if (B.chance(0.5)) { S('hap', 3); return `A fofoca pegou. Pela primeira vez em décadas, ${nbN(nb)} provou do próprio veneno.`; }
      S('hap', -3); return ruim(`${nbN(nb)} descobriu a origem do boato em 40 minutos. Profissional é profissional.`); }) }
  ] });

H({ id: 'hm_nb_ajuda', need: 'nb', cd: 5, p: 0.05, max: 99,
  cond: (G, s) => s.nb.kind === 'prest' || s.nb.bond >= 65,
  fx: G => {
    const s = st(G), nb = s.nb; nbBond(nb, 3); astral(s, 3);
    return { t: B.pick([
      `🧰 ${nbN(nb)} viu sua torneira pingando pela janela e apareceu com a caixa de ferramentas. Consertou em dez minutos e ficou duas horas contando a história da família.`,
      `🔑 Você trancou a porta com a chave dentro. ${nbN(nb)} tinha uma cópia. Você não lembra de ter dado uma cópia para ${ele(nb)}, mas agradeceu mesmo assim.`,
      `🍲 Você chegou em casa doente e achou uma canja na porta, com bilhete de ${nbN(nb)}: "Toma tudo e não discute."`
    ]), c: 'good' };
  } });

H({ id: 'hm_nb_encomenda', need: 'nb', cd: 6, p: 0.04, max: 95,
  cond: (G, s) => s.nb.kind !== 'prest',
  fx: G => {
    const s = st(G), nb = s.nb; nbBond(nb, -1); S('hap', -1);
    return B.pick([
      `📦 Sua encomenda foi entregue na casa de ${nbN(nb)}. ${Ele(nb)} abriu "sem querer", usou "só para testar" e devolveu com o plástico-bolha todo estourado.`,
      `📦 O entregador deixou sua encomenda com ${nbN(nb)}. Quando você foi buscar, ${ele(nb)} já sabia o que era, quanto custou e se você tinha pago à vista.`,
      `📦 ${nbN(nb)} guardou sua encomenda "num lugar seguro". Tão seguro que ${ele(nb)} levou três dias para lembrar onde era.`
    ]);
  } });

// ---------- casa ----------
H({ id: 'hm_pedreiro', need: 'own', once: false, p: 0.45, max: 99,
  cond: (G, s) => !!s.obra && G.year > s.obra.y,
  setup: (G, s) => { s.obra.sumiu = true; return { who: whoN(s.obra), wf: whoG(s.obra, false, true), de: s.obra.de, k: s.obra.k, extra: Math.round(refCost(G, REF.find(r => r.k === s.obra.k) || REF[0]) * 0.3 / 100) * 100 }; },
  icon: '🧱', title: 'O pedreiro sumiu',
  text: (G, c) => `${c.who}, que estava tocando a obra ${c.de}, sumiu. Deixou meio saco de cimento, um rádio ligado e a promessa de voltar "segunda, sem falta". Já foram onze segundas.`,
  choices: [
    { t: (G, c) => `Esperar ${c.wf ? 'ela' : 'ele'} voltar`, fx: (G, c) => { const s = st(G); if (!s.obra || s.obra.k !== c.k) return 'A obra já tinha se resolvido de outro jeito.';
      if (B.chance(0.5)) { finishObra(G, s, 1); return ok(`${c.who} voltou numa quarta-feira, sem explicação e com um bronzeado suspeito. Terminou tudo em três dias. Ficou lindo.`); }
      s.obra.y = G.year; S('hap', -2); return `${c.who} mandou um áudio: "Tô resolvendo um problema de família, semana que vem tô aí." A família ${c.wf ? 'dela' : 'dele'} parece ter muitos problemas.`; } },
    { t: (G, c) => `Contratar outra equipe (${R$(c.extra)})`, cond: (G, c) => B.cash() >= c.extra, fx: (G, c) => { const s = st(G); if (!s.obra || s.obra.k !== c.k) return 'A obra já tinha se resolvido de outro jeito.';
      if (!B.pay(c.extra)) return 'Sem dinheiro para outra equipe. A obra segue parada, olhando para você.';
      s.spent += c.extra; finishObra(G, s, 1); return ok('A equipe nova chegou, olhou o serviço anterior, fez o sinal da cruz e refez metade. Mas terminou.'); } },
    { t: () => `Terminar você mesm${o()}`, fx: (G, c) => { const s = st(G); if (!s.obra || s.obra.k !== c.k) return 'A obra já tinha se resolvido de outro jeito.';
      B.skill('marcenaria', 5);
      if (B.skill('marcenaria') >= 30 || B.chance(0.5)) { finishObra(G, s, 0.8); return ok('Você terminou a obra com tutoriais e fé. Ficou um azulejo torto, que agora você chama de "assinatura do artista".'); }
      finishObra(G, s, 0.5); S('hea', -2); return 'Você terminou, mais ou menos. A porta abre, mas só se você levantar um pouquinho e pedir com carinho.'; } }
  ] });

const quemAbriga = () => { const p = B.pick(B.npcs(['melhoramigo', 'amigo', 'mae', 'irmao']).filter(x => !x.away && HM.perto(B.G, x) && x.age >= 18)); return p ? (['mae'].includes(p.rel) ? 'sua mãe' : F(p)) : 'um amigo'; };
H({ id: 'hm_cupim', need: 'own', cd: 12, p: 0.025, max: 99,
  setup: G => ({ alvo: B.pick([['o guarda-roupa', 'ele'], ['a porta do quarto', 'ela'], ['a estante de livros', 'ela'], ['o rodapé da sala', 'ele']]), c: Math.round(P(1500) * scale(G) / 10) * 10 }),
  icon: '🐜', title: 'Cupim!',
  text: (G, c) => `Você encostou n${c.alvo[0]} e ${c.alvo[1]} desmanchou feito biscoito de polvilho. Cupim. Eles estão por toda parte e, pelo jeito, estão com fome.`,
  choices: [
    { t: (G, c) => `Dedetizar a casa toda (${R$(c.c)})`, cond: (G, c) => B.cash() >= c.c, fx: (G, c) => { if (!B.pay(c.c)) return 'Sem dinheiro para a dedetização.'; const h = myHouse(G); if (h) h.cond = B.clamp((h.cond ?? 80) + 3); astral(st(G), -1); return `Resolvido, mas a casa ficou com cheiro de veneno e você dormiu na casa de ${quemAbriga()}.`; } },
    { t: 'Tentar uma receita caseira da internet', fx: G => { const s = st(G), h = myHouse(G);
      if (B.chance(0.4)) { astral(s, 1); return ok('Vinagre, cravo e reza forte. Inacreditavelmente, funcionou.'); }
      astral(s, -7); if (h) h.cond = B.clamp((h.cond ?? 80) - 5); return ruim('Os cupins adoraram o cravo. Agora eles comem a estante e ainda saem cheirosos.'); } },
    { t: G => { const nb = st(G).nb; return `Pedir ajuda ${nb ? nbG(nb, 'ao vizinho', 'à vizinha') : 'ao vizinho'}`; }, cond: G => { const s = st(G); return !!(s.nb && s.nb.kind === 'prest'); }, fx: G => { const s = st(G), nb = s.nb; if (!nb) return 'Você resolveu sozinh' + o() + ', do jeito que deu.'; nbBond(nb, 4); return ok(`${nbN(nb)} trouxe um produto "que nem vendem mais" e resolveu em uma tarde. Você preferiu não perguntar por que não vendem mais.`); } },
    { t: 'Fechar o armário e fingir que é papel de parede', fx: G => { const s = st(G), h = myHouse(G); astral(s, -10); if (h) h.cond = B.clamp((h.cond ?? 80) - 8); S('hap', -2); return ruim('Você decidiu não pensar nisso. Os cupins também decidiram não pensar em você e seguiram comendo.'); } }
  ] });

H({ id: 'hm_conta_luz', need: 'own', cd: 10, p: 0.025, max: 99,
  setup: (G, s) => { const h = myHouse(G), refs = refsOf(G, s);
    return { v: Math.round(P(B.rand(900, 2500)) / 10) * 10, causa: refs.includes('piscina') ? 'a bomba da piscina, ligada sem parar desde o verão' : B.pick(['o chuveiro elétrico no modo "inverno siberiano"', 'a geladeira de 1998, que consome como uma fábrica', 'o ar-condicionado, ligado desde o Carnaval']),
      solar: !!(h && !predio(G) && !h.hmSolar), cs: Math.round(P(18000) * scale(G) / 100) * 100 }; },
  icon: '⚡', title: 'A conta de luz',
  text: (G, c) => `A conta de luz chegou: ${R$(c.v)}. Você leu, releu, conferiu se não era a conta do quarteirão e sentou no chão.`,
  choices: [
    { t: 'Investigar o culpado', fx: (G, c) => { const s = st(G), nb = s.nb;
      if (nb && B.chance(0.35)) { B.money(-Math.round(c.v / 2)); nbBond(nb, -5); return `O culpado era ${nbN(nb)}: tinha puxado um "gato" do seu relógio para ligar um aquário de 600 litros. ${Ele(nb)} pagou metade da conta e ainda te deu um peixe de presente (que você devolveu).`; }
      B.money(-c.v); S('hap', -2); return ruim(`O culpado era ${c.causa}. Você desligou, chorou um pouquinho e pagou.`); } },
    { t: (G, c) => `Pagar e instalar painel solar (${R$(c.cs)})`, cond: (G, c) => c.solar && B.cash() >= c.cs + c.v, fx: (G, c) => { const h = myHouse(G), s = st(G);
      if (!h || !B.pay(c.cs + c.v)) return 'No fim, não deu para instalar o painel solar. Você pagou a conta e seguiu a vida.';
      h.hmSolar = true; applyGain(G, s, h, valueGain(h, c.cs) ); s.spent += c.cs; astral(s, 4); S('hap', 3);
      return ok('Você pagou a conta e cobriu o telhado de painéis solares. Agora o sol trabalha para você, e você virou a pessoa que fala de quilowatt-hora no churrasco.'); } },
    { t: 'Contestar na Boboenergia', fx: (G, c) => {
      if (B.chance(0.4)) { const v = Math.round(c.v * 0.3); B.money(-v); S('hap', 2); return ok(`Depois de três horas ao telefone e 14 "sua ligação é muito importante para nós", a Boboenergia admitiu erro de leitura. Você pagou só ${R$(v)}.`); }
      B.money(-c.v); S('hap', -3); return ruim('Após cinco horas de espera, a atendente confirmou que a conta está correta "conforme o sistema". A ligação caiu antes de você perguntar que sistema.'); } }
  ] });

H({ id: 'hm_infiltracao', need: 'own', cd: 12, p: 0.025, max: 99,
  setup: G => ({ onde: B.pick(['da sala', 'da cozinha', 'do quarto']), c: Math.round(P(4000) * scale(G) / 100) * 100, rent: !myHouse(G) }),
  icon: '🌧️', dx: 'A parede com infiltração', title: 'A parede chora',
  text: (G, c) => `Depois de uma semana de chuva, a parede ${c.onde} começou a "suar". Agora ela tem bolhas, cheiro de porão e uma mancha que cresce todo mês, igual a uma dívida.`,
  choices: [
    { t: (G, c) => `Impermeabilizar direito (${R$(c.c)})`, cond: (G, c) => B.cash() >= c.c, fx: (G, c) => { if (!B.pay(c.c)) return 'Sem dinheiro para impermeabilizar. A parede segue chorando.'; const h = myHouse(G); astral(st(G), 4);
      if (h) { h.cond = B.clamp((h.cond ?? 80) + 6); return ok('O impermeabilizador explicou por 40 minutos o que é "capilaridade". Você não entendeu nada, mas a parede secou.'); }
      return 'A parede secou. Você pagou a impermeabilização de um imóvel que nem é seu, e o proprietário mandou um joinha.'; } },
    { t: 'Ligar para o proprietário', cond: (G, c) => c.rent, fx: G => { const s = st(G);
      if (B.chance(0.5)) { astral(s, 2); return ok('O proprietário mandou um pedreiro em só três meses! Recorde no ramo.'); }
      astral(s, -5); return ruim('O proprietário disse que "isso é normal, é a casa respirando". A casa respira mofo.'); } },
    { t: 'Pintar por cima e fingir que é textura', fx: G => { B.money(-P(150)); astral(st(G), -4); S('hea', -1); return 'Você pintou. A mancha voltou em duas semanas, agora com textura.'; } },
    { t: 'Pendurar um quadro bem grande na frente', fx: G => { astral(st(G), -3); S('hap', 1); return 'Problema resolvido. Visualmente. O nariz das visitas discorda.'; } }
  ] });

H({ id: 'hm_assombrada', need: 'own', p: 0.02, max: 99,
  icon: '👻', dx: 'A casa mal-assombrada', title: 'Tem alguém aí?',
  text: 'Toda noite, por volta das 3h, a casa faz "TUM... TUM... fiiiiuuu". Seu instinto diz fantasma. Seu bolso torce para que seja fantasma, porque encanador é mais caro.',
  choices: [
    { t: () => `Chamar uma benzedeira (${R$(P(100))})`, cond: () => B.age() < 18 || B.cash() >= P(100), fx: () => { B.money(-P(100)); S('hap', 2); return 'Dona Zuleide benzeu os cômodos com arruda e disse que a casa "tem uma energia muito canalizada". Ela estava mais certa do que imaginava: era o encanamento.'; } },
    { t: () => `Chamar um encanador (${R$(P(700))})`, cond: () => B.age() < 18 || B.cash() >= P(700), fx: G => { B.money(-P(700)); astral(st(G), 3); return 'O encanador abriu a parede, achou um cano cheio de ar e disse: "Seu fantasma tá aqui, ó." Sem o TUM, a casa ficou silenciosa demais. Você sente falta.'; } },
    { t: 'Fazer uma live caça-fantasma no Bobogram', fx: () => { B.followers(B.rand(200, 5000)); S('hap', 4); return ok('Duas horas de live no escuro. No clímax, o cano fez "fiiiiuuu" e o chat foi à loucura. Um encanador comentou "é ar na tubulação". Foi expulso do chat.'); } },
    { t: 'Batizar o fantasma e conviver', fx: () => { S('hap', 2); return 'Você batizou o fantasma de Valdemar. Quando o cano faz TUM, você diz "boa noite, Valdemar". Ele nunca reclama de nada.'; } }
  ] });

const sogra = () => B.npcs('sogro').find(p => p.g === 'f' && !p.away && p.age <= 92);
H({ id: 'hm_sogra', need: 'own', cd: 8, p: 0.03, min: 20, max: 85,
  cond: G => !!B.spouse() && !!sogra() && !(G.evDone && G.evDone.rl_sogra_visita != null && G.me.age - G.evDone.rl_sogra_visita < 15), // relations.js tem a visita dela
  setup: () => { const sg = sogra(), sp = B.spouse(); return sg && sp ? { sg, sp } : null; },
  icon: '🧳', dx: 'A sogra e as malas', title: 'Duas malas na porta',
  text: (G, c) => `Campainha num sábado, 8h da manhã. É Dona ${F(c.sg)}, sua sogra, com duas malas: "Vim passar uns dias!" Ela não disse quantos.`,
  choices: [
    { t: 'Receber com café e bolo', fx: (G, c) => { if (c.sg) B.bond(c.sg, 8); if (c.sp) B.bond(c.sp, 4); S('hap', -2); astral(st(G), 3);
      return `Ela ficou 23 dias. Reorganizou sua cozinha, trocou o sofá de lugar e ensinou o jeito certo de dobrar pano de prato. A casa nunca esteve tão limpa, e você nunca esteve tão cansad${o()}.`; } },
    { t: 'Fingir que vocês iam viajar', fx: (G, c) => {
      if (B.chance(0.4)) { S('hap', -4); if (c.sg) B.bond(c.sg, -3); return ruim('Vocês fizeram as malas na frente dela. Ela foi junto.'); }
      B.money(-P(800)); S('hap', 2); if (c.sg) B.bond(c.sg, -4); return 'Funcionou. Vocês passaram o fim de semana num hotelzinho de beira de estrada só para sustentar a mentira. Saiu caro, mas valeu.'; } },
    { t: 'Pedir para ela ensinar uma receita', fx: (G, c) => { B.skill('culinaria', 5); if (c.sg) B.bond(c.sg, 10); astral(st(G), 2);
      return ok('Ela te ensinou o famoso frango ensopado da família. O segredo, você descobriu, é "deixar ela fazer". Mas a casa ficou com cheiro de domingo a semana inteira.'); } }
  ] });

const CENAS = [k => 'de capa de super-herói e sem calça', k => `gritando que fez cocô "sozinh${gp(k, 'o', 'a')} e bem grande"`, k => 'para mostrar a todo mundo o dente que acabou de cair', k => 'segurando um pote de massinha derretida e a verdade nos olhos'];
H({ id: 'hm_homeoffice', need: 'place', cd: 6, p: 0.035, max: 70,
  cond: G => B.officeJob(G) && B.temFirma(G) && B.kids().some(k => k.age >= 2 && k.age <= 10),
  setup: () => { const k = B.pick(B.kids().filter(x => x.age >= 2 && x.age <= 10)); return k ? { k, cena: B.pick(CENAS)(k) } : null; },
  icon: '💻', title: 'Home office com criança',
  text: (G, c) => `Reunião importante por vídeo, câmera ligada, diretoria inteira na tela. É quando ${F(c.k)} entra correndo, ${c.cena}.`,
  choices: [
    { t: (G, c) => `Apresentar ${F(c.k)} para a diretoria`, fx: (G, c) => { B.bond(c.k, 5);
      if (B.chance(0.6)) { S('hap', 4); if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + 2); return ok('A diretoria amou. O diretor mostrou o próprio filho, a reunião virou um "traga seu filho" e ninguém lembrou da pauta.'); }
      S('hap', -2); return ruim(`${F(c.k)} pegou o microfone e contou para a diretoria quanto você pagou no sofá. Silêncio constrangedor.`); } },
    { t: () => 'Desligar a câmera "por problema de conexão"', fx: () => { S('hap', 1); return 'Você desligou a câmera, resolveu a crise e voltou com o cabelo despenteado. Ninguém acreditou na história da conexão, mas todo mundo fingiu.'; } },
    { t: () => `Instalar uma porta com tranca no escritório (${R$(P(1500))})`, cond: () => B.cash() >= P(1500), fx: (G, c) => { if (!B.pay(P(1500))) return 'Sem dinheiro para a porta. A reunião segue aberta ao público infantil.'; astral(st(G), 3);
      return `Você instalou uma porta com tranca. ${F(c.k)} aprendeu a bater nela em código Morse.`; } }
  ] });

H({ id: 'hm_pais_teto', need: 'pais', p: 0.06, min: 20, max: 40,
  setup: () => { const p = B.npcs('mae').find(x => !x.away) || B.npcs('pai').find(x => !x.away); return p ? { p, regra: B.pick(['vai ter hora para chegar', 'a louça de domingo é sua', 'nada de visita depois das 22h', 'o controle da TV continua sendo meu']) } : null; },
  icon: '🏠', dx: 'Morar debaixo do teto dos pais', title: 'Debaixo do meu teto',
  text: (G, c) => `${c.p.rel === 'mae' ? 'Sua mãe' : 'Seu pai'} parou na porta do seu quarto, de braços cruzados: "Enquanto você morar debaixo do meu teto, ${c.regra}."`,
  choices: [
    { t: 'Aceitar as regras', fx: (G, c) => { B.bond(c.p, 5); S('hap', -2); return 'Você aceitou. Em troca, a marmita de domingo agora vem com pudim.'; } },
    { t: 'Negociar como adulto', fx: (G, c) => {
      if (B.chance(0.3 + B.me().int / 250)) { B.bond(c.p, 2); return ok(`Você apresentou uma contraproposta em tópicos. ${c.p.rel === 'mae' ? 'Ela' : 'Ele'} aceitou metade e ainda elogiou sua "postura de reunião".`); }
      S('hap', -3); return `${c.p.rel === 'mae' ? 'Ela' : 'Ele'} ouviu tudo, balançou a cabeça e respondeu: "Debaixo do meu teto." Fim da negociação.`; } },
    { t: 'Começar a procurar apartamento', fx: G => { B.setFlag('hm_procura', G.year); S('hap', 2); return 'Você abriu um site de aluguel, viu o preço e fechou. Mas a sensação de independência durou a tarde toda. (Para sair de casa: Bens → Minha casa.)'; } }
  ] });

// preso: a casa espera (única coisa de casa que acontece na prisão)
H({ id: 'hm_espera', need: 'prison', prison: true, once: false, p: 0.6, max: 120,
  cond: G => !G.prison.hmWait && !!(myHouse(G) || G.rent),
  fx: G => {
    G.prison.hmWait = true;
    const s = st(G), nb = s.key === keyOf(G) ? s.nb : null;
    astral(s, -10);
    const par = B.spouse(), fi = B.kids().find(k => k.alive !== false && k.age < 18);
    if (par || fi) return par ? `🏡 Lá fora, a casa continua com gente dentro. ${B.first(par)} paga a luz, rega as plantas e deixa o seu lado da cama arrumado${fi ? `. ${B.first(fi)} dorme nele aos domingos` : ''}.` : `🏡 Lá fora, ${B.first(fi)} tem a chave da sua casa e passa lá para conferir se está tudo no lugar. Está. Faz questão de contar.`;
    if (nb && nb.kind === 'fofoca') return `🏡 Lá fora, sua casa está esperando. ${nbN(nb)} rega suas plantas, pega suas cartas e conta para todo mundo onde você está, com detalhes que nem você sabia.`;
    if (nb && (nb.kind === 'prest' || nb.bond >= 60)) return `🏡 Lá fora, sua casa está esperando. ${nbN(nb)} rega suas plantas, varre a calçada e manda dizer que guardou um pedaço de bolo para a sua volta.`;
    return '🏡 Lá fora, sua casa está esperando. Está tudo no lugar, inclusive as aranhas, que agora se consideram donas do banheiro.';
  } });
})();
