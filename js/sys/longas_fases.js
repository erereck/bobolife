/* BoboLife — carreiras longas, parte 2: as fases de quem não para.
   Música: a queda, o disco que ninguém entendeu, a volta por uma criança de galocha, a nota que não vem, os quarenta anos com a banda
   velha, o dueto com quem era fã e a última turnê que não é a última. Cena: a idade dos papéis, a figurinha, a última coluna da crítica e a
   refilmagem. Futebol: o menino que você lançou (ou não), o clube que manda embora e chama de volta, o camisa 10 do outro banco, o bordão,
   o microfone aberto e o jogo que você não consegue narrar.
   Estado: G.lg.m (música), G.lg.t (cena) e G.ft.lg (banco e cabine). CARREGAR DEPOIS de longas.js e ANTES de js/music.js.
   G.lg.m = { q ano da queda, f fator, nv: { n, g, b, r }, dc: [ano, título], fa: { n, g, b, r }, xv: música da volta, v ano da volta, vz jeito da nota,
              q4, du, ut última turnê (vezes), hm }                                                                                          */
'use strict';
(function () {
const B = window.B;
const SP = B.sys.special, LG = B.sys.longas, MU = B.sys.musica, CN = B.sys.cinema;
if (!LG || !MU) return;
const { st, lista, EV, livre, mus } = LG;
const g = (m, f) => B.g(m, f);
const fp = (k, a) => B.freshPick('lgf_' + k, a);
const R = (a, b) => B.rand(a, b), CH = p => B.chance(p), PK = a => B.pick(a), P$ = x => B.price(x);
const cap = B.cap;
const ga = (p, m, f) => (p.g === 'f' ? f : m);
const nomeNovo = (G, gg) => { let n = ''; for (let i = 0; i < 20; i++) { n = B.firstName(gg, 'BR'); if (n !== G.me.first && !G.npcs.some(p => p.first === n)) break; } return n; };

// ======================================================================
// MÚSICA
// ======================================================================
const M = G => { const s = st(G); return s.m || (s.m = {}); };
const m0 = G => (G.lg && G.lg.m) || {};
const lanc = G => MU.S0(G) ? (MU.S0(G).s || []).filter(x => x.l) : [];
const velha = G => lanc(G).filter(x => G.year - x.l >= 9).sort((a, b) => ((b.h ? 60 : 0) + (b.q || 0)) - ((a.h ? 60 : 0) + (a.q || 0)))[0] || null;
const pordU = (G, u) => lanc(G).find(x => x.u === u) || null;
const anos = LG.anosMu;
const emBaixa = LG.emBaixa = (G = B.G) => { const m = m0(G); return !!m.q && !m.v && G.year - m.q <= 9; };
LG.faseM = G => { const m = m0(G); if (emBaixa(G)) return 'que'; if (m.v && G.year - m.v <= 5) return 'vol'; return anos(G) >= 38 || G.me.age >= 58 ? 'len' : 'est'; };
const canta = G => { const m = mus(G); return livre(G) && !!m && (m.fans || 0) > 20000 && G.year - (m.rel || 0) <= 3; };

// a queda: alguém mais novo fica com o seu horário
EV({ id: 'lg_mq', min: 34, max: 58, p: 0.22, icon: '🎪', cond: G => canta(G) && !m0(G).q && anos(G) >= 13 && mus(G).fans >= 60000 && mus(G).hitYear !== G.year - 1 && mus(G).hitYear !== G.year,
  setup: G => { const gg = CH(0.5) ? 'f' : 'm'; return { nv: { n: `${nomeNovo(G, gg)} ${PK(['Sereno', 'Lampejo', 'Neblina', 'Clarão', 'do Sinal', 'Faísca'])}`, g: gg, b: G.year - R(19, 23) } }; }, dx: 'O show das três da tarde', title: 'Quem fecha a noite',
  text: (G, c) => `Saiu a grade do festival. Às onze, no palco principal, canta ${c.nv.n}, ${B.anos(G.year - c.nv.b)}. Esse horário era seu. Você ficou com três da tarde, entre o sorteio da moto e a palestra sobre protetor solar.`,
  choices: [
    { t: 'Cantar às três, do começo ao fim', fx: (G, c) => { cai(G, c.nv, 1); B.stat('karma', 3); B.skill('canto', 2); return { t: `Você cantou às três no festival, com o sol no olho e duzentas pessoas dividindo uma sombra. ${c.nv.n} chegou cedo, viu tudo da lateral e não contou para ninguém. Contou para você.` }; } },
    { t: 'Ficar em casa', fx: (G, c) => { cai(G, c.nv, 0); return { t: `Você viu o festival pela televisão. ${c.nv.n} cantou bem no seu horário. Você desligou, ligou de novo e ficou até o fim, de braço cruzado, batendo o pé.` }; } },
    { t: 'Cantar às onze, no estacionamento', sub: 'sem convite', fx: (G, c) => { cai(G, c.nv, 2); B.fame(3); B.stat('hap', 4); return { t: 'Às onze em ponto, do lado de fora do festival, você ligou a caixa de som no capô de um carro. Vieram quarenta pessoas e um segurança, para tirar você dali. O segurança sabia todas.' }; } }
  ] }, { max: 1 });
const cai = (G, nv, r) => { const m = M(G), c = mus(G); m.q = G.year; m.nv = Object.assign({}, nv, { r }); if (c) { m.f = c.fans; c.fans = Math.round(c.fans * 0.55); } B.fame(-6); B.stat('hap', -5); B.memory(`${nv.n} ficou com o horário das onze`, '🎪'); };
// quem ficou com o seu horário também perde o dele
EV({ id: 'lg_nv', min: 46, max: 96, p: 0.35, icon: '🎪', cond: G => livre(G) && !!m0(G).nv && !m0(G).nvf && G.year - m0(G).q >= 15 && !!mus(G), dx: 'O segredo das três da tarde', title: 'Três da tarde',
  text: G => { const v = m0(G).nv, e = ga(v, 'ele', 'ela'); return `${v.n} bateu na sua porta. Tem ${B.anos(G.year - v.b)} e acabou de receber a grade do festival: três da tarde, entre o sorteio da moto e a palestra. ${v.r === 2 ? `Ainda lembra do estacionamento.` : v.r ? 'Lembra de você, no sol.' : 'Não lembra quem cantava às três naquele ano. Você lembra.'} ${cap(e)} quer saber como é que se faz.`; },
  choices: [
    { t: 'Contar o segredo das três da tarde', fx: G => { const v = m0(G).nv; M(G).nvf = G.year; B.stat('karma', 5); B.stat('hap', 8); B.memory(`Ensinou ${v.n} a cantar às três da tarde`, '🎪'); return { t: `Você disse que às onze da noite só dá para ver celular, e às três dá para ver o rosto das pessoas. ${v.n} cantou às três. Você foi, de chapéu, e viu da lateral.`, c: 'good' }; } },
    { t: 'Cantar junto', sub: 'com protetor solar', fx: G => { const v = m0(G).nv; M(G).nvf = G.year; const c = mus(G); if (c) SP.addFans(c, 20000 + c.fans * 0.06); B.fame(4); B.stat('hap', 7); return { t: `Vocês dividiram o microfone, o guarda-sol e o horário. A pessoa da palestra atrasou de propósito.`, c: 'good' }; } },
    { t: 'Emprestar o carro', sub: 'para o estacionamento', fx: G => { const v = m0(G).nv; M(G).nvf = G.year; B.fame(2); B.stat('hap', 4); return { t: `Às onze em ponto, ${v.n} subiu no capô do seu carro. O amassado tem o formato de um pé, e você não mandou consertar.` }; } }
  ] }, { max: 1 });

// o disco que ninguém entendeu
const LONGE = [['Linha 214, Sentido Centro', 'onze músicas sobre uma linha de ônibus, uma para cada ponto'], ['Cochicho', 'um disco inteiro cochichado, com um cachorro ao fundo'], ['Porta, Bule, Campainha', 'quarenta minutos de porta, bule e campainha, em ré menor']];
EV({ id: 'lg_md', min: 34, max: 64, p: 0.4, icon: '💿', cond: G => canta(G) && emBaixa(G) && G.year > m0(G).q && !m0(G).dc && !m0(G).dn, setup: () => ({ i: R(0, 2) }), title: 'O disco da gaveta',
  text: (G, c) => `${mus(G).label ? `A ${mus(G).label} quer` : 'Todo mundo quer'} um disco igual ao primeiro, com a mesma capa e o mesmo sorriso. Na sua gaveta tem outro, que você escreveu de madrugada: ${LONGE[c.i][1]}.`,
  choices: [
    { t: 'Gravar o da gaveta', sub: 'a gravadora fechou os olhos', fx: (G, c) => { const m = M(G), T = LONGE[c.i][0]; m.dc = [G.year, T]; if (MU.discoLonge) MU.discoLonge(T, 27); mus(G).rel = G.year; B.stat('hap', 9); B.skill('canto', 2); B.memory(`Gravou “${T}”, que ninguém entendeu`, '💿'); return { t: `Saiu “${T}”. Vendeu ${R(280, 340)} cópias, nove delas para a sua família. Um crítico escreveu que aquilo devia ser outra coisa. Era.` }; } },
    { t: 'Fazer o disco igual', fx: G => { M(G).dn = G.year; const c = mus(G); c.rel = G.year; SP.addFans(c, c.fans * 0.06); SP.starEarn(P$(180000)); B.stat('hap', -3); return { t: 'Você gravou o disco igual, e ficou igual. Disseram que o primeiro era melhor.' }; } },
    { t: 'Passar um ano sem cantar', fx: G => { M(G).dn = G.year; B.stat('hea', 6); B.stat('hap', 6); B.skill('canto', 4); return { t: 'Você aprendeu a nadar de costas e a acertar o feijão. Quando voltou ao estúdio, a voz estava meio andar mais baixa, e com mais móveis.' }; } }
  ] }, { max: 1 });

// a volta: uma música velha acha o caminho sozinha
EV({ id: 'lg_mv', min: 36, max: 88, p: 0.25, icon: '👢', cond: G => livre(G) && !m0(G).v && !!mus(G) && !mus(G).kid && !!velha(G) && (m0(G).q ? G.year - m0(G).q >= 5 : anos(G) >= 24 && G.fame < 60),
  setup: G => { const gg = CH(0.6) ? 'f' : 'm', x = velha(G); return { x: x.u, T: MU.tit(x), y: x.l, fa: { n: nomeNovo(G, gg), g: gg, b: G.year - R(6, 9) }, k: CH(0.5) ? 1 : 0 }; }, title: (G, c) => (c.k ? 'De galocha' : 'A cena das batatas'),
  text: (G, c) => { const i = B.anos(G.year - c.fa.b), z = ga(c.fa, 'Um menino', 'Uma menina'); return c.k ? `${z} de ${i} dançou “${c.T}”, de ${c.y}, no portão de casa, de galocha, e a avó filmou. Doze milhões de pessoas já viram. Ninguém sabe de quem é a música. Estão perguntando.` : `A novela pôs “${c.T}”, de ${c.y}, na cena em que a vilã chora descascando batata. O país parou. No dia seguinte chegou uma carta de ${c.fa.n}, ${i}, com a letra copiada à mão e três erros melhores do que o original.`; },
  choices: [
    { t: (G, c) => (c.k ? 'Ir até o portão' : `Levar a resposta em mãos`), fx: (G, c) => { sobe(G, c, 2); B.stat('hap', 12); const f = c.fa; return { t: `${volt(G, c)} Você tocou a campainha. ${f.n} abriu, olhou para cima e informou que a música era ${ga(f, 'dele', 'dela')}. Dançaram na calçada, você sem galocha. A avó filmou de novo e cortou a sua cabeça.`, c: 'good big' }; } },
    { t: 'Mandar um disco autografado', fx: (G, c) => { sobe(G, c, 1); B.stat('hap', 8); return { t: `${volt(G, c)} Você mandou um disco autografado e ${c.fa.n} respondeu agradecendo o prato. A avó pendurou na parede da cozinha, ao lado de outro, com uma paisagem.`, c: 'good big' }; } },
    { t: 'Avisar que a música é sua', fx: (G, c) => { sobe(G, c, 0); B.fame(3); return { t: `${volt(G, c)} Você escreveu embaixo do vídeo: “é minha”. Três mil pessoas responderam “aham”.`, c: 'good big' }; } }
  ] }, { max: 1 });
const volt = (G, c) => `“${c.T}” voltou a tocar em todo lugar, ${B.anos(G.year - c.y)} depois.`;
const sobe = (G, c, r) => { const m = M(G), a = mus(G), x = pordU(G, c.x); m.v = G.year; m.fa = Object.assign({}, c.fa, { r }); m.xv = c.x; if (a) { a.fans = Math.min(SP.FAN_CAP || 5e7, Math.max(Math.round(a.fans * 1.7), Math.round((m.f || 0) * 0.95)) + 40000); a.rel = G.year; } if (x) x.f = 92; B.fame(9); SP.starEarn(P$(300000)); B.memory(`“${c.T}” voltou por causa de ${c.fa.n}, de ${B.anos(G.year - c.fa.b)}`, '👢'); };
const TV = G => { const x = pordU(G, m0(G).xv) || velha(G); return x ? MU.tit(x) : 'aquela música'; };
// o dueto com quem era fã
EV({ id: 'lg_fa', min: 48, max: 98, p: 0.4, icon: '🎙️', cond: G => { const f = m0(G).fa; return livre(G) && !!f && !m0(G).du && G.year - f.b >= 20 && !!mus(G); }, title: 'O tom certo',
  text: G => { const f = m0(G).fa, o = ga(f, 'Ele', 'Ela'); return `${f.n} ${f.r === 2 ? 'da galocha' : f.r ? 'do prato na parede' : 'daquele vídeo'} tem ${B.anos(G.year - f.b)} e uma música em primeiro lugar. Quer gravar “${TV(G)}” com você. ${o} já mandou o tom. É o seu, de quando você gravou.`.replace(' da galocha tem', ', da galocha, tem').replace(' do prato na parede tem', ', do prato na parede, tem').replace(' daquele vídeo tem', ', daquele vídeo, tem'); },
  choices: [
    { t: 'Buscar a nota lá em cima', fx: G => { const f = m0(G).fa; dueto(G); B.stat('hea', -2); return { t: `Você foi buscar a nota e demorou a voltar. ${f.n} te esperou lá em cima e fingiu que também estava sem ar.`, c: 'good big' }; } },
    { t: 'Cantar embaixo e deixar o alto livre', fx: G => { const f = m0(G).fa; dueto(G); B.stat('hap', 4); return { t: `Você ficou na parte de baixo, onde a música é mais quente, e ${f.n} cantou o que era seu. No fim ninguém falou por um tempo. Isso também ficou na gravação.`, c: 'good big' }; } },
    { t: 'Dizer que a música agora mudou de dono', fx: G => { const m = M(G), f = m.fa; m.du = G.year; B.stat('hap', 9); B.stat('karma', 6); B.memory(`${f.n} gravou “${TV(G)}”`, '🎙️'); return { t: `Você não gravou. Sentou na cabine e ouviu. No disco de ${f.n}, antes da primeira nota, dá para escutar alguém puxando uma cadeira. É você.`, c: 'good' }; } }
  ] }, { max: 1 });
const dueto = G => { const m = M(G), a = mus(G), x = pordU(G, m.xv); m.du = G.year; if (a) { SP.addFans(a, 60000 + a.fans * 0.14); a.rel = G.year; } if (x) { x.h = 1; x.f = 97; } B.fame(5); B.stat('hap', 8); SP.starEarn(P$(500000)); B.memory(`Gravou “${TV(G)}” com ${m.fa.n}, que dançava no portão`.replace(', que dançava no portão', m.fa.r === 2 ? ', que dançava de galocha' : ''), '🎙️'); };

// a nota que não vem mais
EV({ id: 'lg_mz', min: 57, max: 92, p: 0.2, icon: '🎼', cond: G => canta(G) && !m0(G).vz && !!velha(G), setup: G => ({ T: MU.tit(MU.famosa(G) || velha(G)) }), dx: 'A nota que não veio', title: 'A nota não veio',
  text: (G, c) => `No ensaio, a nota mais alta de “${c.T}” não veio. Você abriu a boca no lugar de sempre e saiu outra, mais baixa, parecida com ela. Todo mundo foi olhar o cabo do microfone, por educação.`,
  choices: [
    { t: 'Descer a música dois andares', fx: G => { M(G).vz = 1; B.skill('canto', 3); return { t: 'A nota mais alta não vinha, e você baixou o tom. Lá embaixo a letra faz mais sentido, e é uma letra sobre outra coisa.' }; } },
    { t: 'Virar o microfone para a plateia', fx: G => { M(G).vz = 2; B.stat('hap', 5); return { t: 'A nota mais alta não vem mais. Na hora dela, você vira o microfone para a frente. Eles acham que é carinho. Também é.' }; } },
    { t: 'Deixar um silêncio no lugar', fx: G => { M(G).vz = 3; B.fame(3); return { t: 'Onde ficava a sua nota mais alta agora tem dois segundos de silêncio. Gente séria já escreveu sobre eles.' }; } }
  ] }, { max: 1 });

// quarenta anos de estrada, com quem estava lá
const banda = G => { const b = MU.S0(G) && MU.S0(G).b, l = b && b.m ? b.m.map(q => ({ q, p: B.npc(q.id) })).filter(z => z.p) : []; return { v: l.filter(z => z.p.alive), f: l.filter(z => !z.p.alive) }; };
EV({ id: 'lg_m4', min: 52, max: 98, p: 0.8, icon: '🎂', cond: G => livre(G) && !!mus(G) && !m0(G).q4 && anos(G) >= 40,
  setup: G => { const b = banda(G), p = lanc(G).sort((a, z) => a.l - z.l)[0], s = MU.S0(G); return { v: b.v.map(z => z.p.first), id: b.v.map(z => z.p.id), so: b.v.reduce((a, z) => a + z.p.age, G.me.age), f: b.f.length ? [b.f[0].p.first, b.f[0].q.f || 'instrumento'] : null, T: p ? MU.tit(p) : '', a: anos(G), ni: s && s.x && s.x.nin ? 1 : 0 }; }, title: (G, c) => `${c.a} anos de palco`, dx: (G, c) => `${c.a} anos de palco`,
  text: (G, c) => `Marcaram a festa dos ${c.a} anos. ${c.v.length ? `${lista(c.v)} ${c.v.length > 1 ? 'toparam' : 'topou'}. As idades na van somam ${c.so}.` : 'Quem tocou no seu primeiro disco já não toca, e os filhos deles se ofereceram.'}${c.f ? ` O lugar de ${c.f[0]} ficou no palco, com ${({ bateria: 'a bateria montada', baixo: 'o baixo encostado', guitarra: 'a guitarra encostada' })[c.f[1]] || 'um microfone aberto'} e uma luz em cima.` : ''} Falta decidir como começa.`,
  choices: [
    { t: (G, c) => `Com “${c.T}”, a primeira`, fx: (G, c) => festa40(G, c, `Vocês começaram com “${c.T}”, do jeito que foi gravada, inclusive com o erro do segundo verso. A plateia cantou o erro.`) },
    { t: 'Contando do bar em que ninguém foi', cond: (G, c) => !!(c ? c.ni : MU.S0(G) && MU.S0(G).x && MU.S0(G).x.nin), fx: (G, c) => festa40(G, c, 'Você contou do bar vazio, do dono e do ventilador que ficou até o fim. No meio da história, alguém ligou um ventilador na lateral do palco. Era o mesmo.') },
    { t: 'Afinando devagar, sem falar nada', fx: (G, c) => festa40(G, c, c.f ? `Vocês afinaram olhando para o lugar de ${c.f[0]}. Quando a primeira música começou, juram que a luz de lá piscou no tempo. O eletricista jura que não mexeu.` : 'A afinação durou quatro minutos e foi aplaudida de pé. Um crítico achou a melhor do disco novo.') }
  ] }, { max: 1 });
const festa40 = (G, c, t) => { M(G).q4 = G.year; c.id.forEach(i => { const p = B.npc(i); if (p) B.bond(p, 15); }); const a = mus(G), v = SP.starEarn(P$(Math.min(2.5e6, 60000 + (a ? a.fans : 0) * 0.5))); B.stat('hap', 14); B.fame(5); if (a) { SP.addFans(a, a.fans * 0.08 + 15000); a.rel = G.year; } B.memory(`Fez o show de ${c.a} anos de carreira`, '🎂'); return { t: `${t} ${B.fmt(v)}, divididos em partes iguais, como no começo. No começo eram pizzas.`, c: 'good big' }; };

// a última turnê
const UT = [
  ['A Última Turnê', n => `“A Última Turnê”: ${n} cidades e ${n} despedidas. Choraram até na passagem de som. Você também, e já estava pensando em março.`],
  ['A Última Turnê, Datas Extras', n => `“A Última Turnê, Datas Extras”: ${n} cidades. Quem tinha chorado na outra pediu o lenço de volta.`],
  ['Agora É Sério', n => `“Agora É Sério”: ${n} cidades. Ninguém acreditou, e esgotou por causa disso.`],
  ['A Despedida da Despedida', n => `“A Despedida da Despedida”: ${n} cidades. A camiseta já vem com um espaço em branco para o ano.`],
  ['Eu Avisei', n => `“Eu Avisei”: ${n} cidades. Na última, trouxeram um bolo em que estava escrito “até o ano que vem”.`],
  ['Enquanto Der', n => `“Enquanto Der”: ${n} cidades, todas com elevador. Foi a primeira turnê com o nome certo.`]
];
LG.ultima = (G = B.G) => { if (G.me.age < 60 || anos(G) < 20) return null; const k = m0(G).ut || 0, u = UT[Math.min(k, UT.length - 1)]; return { k, n: k >= UT.length ? `Enquanto Der, Ano ${k - UT.length + 2}` : u[0], t: n => { M(G).ut = k + 1; if (!k) B.memory('Anunciou a última turnê', '👋'); return k >= UT.length ? `“Enquanto Der, Ano ${k - UT.length + 2}”: ${n} cidades. ${fp('ut', ['O público agora vai embora cantando “até o ano que vem” no ritmo da última música.', 'Teve gente que veio se despedir de você e apresentou o neto, que vai continuar vindo.', 'No fim de cada show você disse adeus. Em um deles, disseram “tá bom”.', 'A van tem um banco que vira cama e um motorista que nasceu no ano da primeira “última”.'])}` : u[1](n); } }; };
// a estrada conhecida pergunta menos: da terceira turnê em diante, uma decisão só
LG.turneCurta = (G = B.G) => { const s = MU.S0(G); return !!(s && s.x && (s.x.tour || 0) >= 2); };
// o que o público vê num show, depois de tanta coisa: devolve a frase ou nada
const ENF = LG.ENF = ['A enfermeira que acompanha a turnê agora faz a segunda voz.', 'A enfermeira da segunda voz pediu um solo. Teve o solo e dois bis.', 'A enfermeira da segunda voz lançou um disco. Numa das faixas, quem faz a segunda voz é você.', 'Na mesma noite, a enfermeira da segunda voz lotou a casa do outro lado da rua. No intervalo, atravessou para medir a sua pressão.'];
LG.palco = (G, np, r, crowd) => {
  const m = m0(G), f = LG.faseM(G), L = []; if (r === 0) return '';
  if (f === 'que') L.push(`Show para ${np}. O contratante pediu para começar mais cedo, por causa do último ônibus.`, `Show para ${np}. O cartaz tinha o seu nome e, embaixo, “e convidados”. Os convidados eram os músicos.`, `Show para ${np}. Uma moça perguntou se você era filh${B.o()} de quem cantava aquilo.`, `Show para ${np}. Sobrou lugar, e quem foi mudou para a frente no segundo refrão, um por um, até ficar bonito.`);
  if (f === 'vol') L.push(`Show para ${np}. Metade nem era nascida quando você gravou. Sabiam até a parte que você tirou.`, `Show para ${np}. Fazia tempo que não faltava lugar. Você pediu desculpa por isso no microfone e ninguém deixou.`, m.fa ? `Show para ${np}. Dezenas de crianças foram de galocha. Não chovia.` : `Show para ${np}. Um pai pôs a filha nos ombros e a filha pôs o avô no telefone.`);
  if (f === 'len') L.push(`Show para ${np}. Quando você sentou para tocar, a plateia sentou também, no chão, sem ninguém pedir.`, `Show para ${np}. Um senhor levantou no meio e bateu continência. Era uma música de amor.`, `Show para ${np}. Você contou uma história entre duas músicas e durou mais do que as duas.`, `Show para ${np}. No bis, trouxeram um chá. Aplaudiram o chá.`);
  // a enfermeira da turnê tem carreira própria
  if (f === 'len' && G.me.age >= 56 && (m.en || 0) < ENF.length && G.year - (m.ey || 0) >= 3 && CH(0.3)) { const x = M(G), i = x.en || 0; x.en = i + 1; x.ey = G.year; return `Show para ${np}. ${ENF[i]}`; }
  const T = MU.nome ? MU.nome(G) : '';
  if (m.vz && T) L.push(...[null, [`Show para ${np}. “${T}” agora mora dois andares abaixo. Quem casou com ela dançou mais junto.`], [`Show para ${np}. Na nota alta de “${T}”, você virou o microfone, e erraram todos por você, com amor.`, `Show para ${np}. A plateia deu a nota de “${T}” antes da hora. Você esperou por eles.`], [`Show para ${np}. No silêncio de “${T}”, dava para ouvir o gelo derretendo. Alguém fungou no tempo certo.`]][m.vz]);
  return L.length && CH(0.6) ? fp('pal', L) : '';
};
// notícias raras: o disco vira cult; quem dançava no portão canta para você
B.on('year', G => {
  const m = G.lg && G.lg.m; if (!m || G.dead || !livre(G)) return; const a = mus(G);
  if (m.dc && !m.dc[2] && G.year - m.dc[0] >= 14 && CH(0.3)) { m.dc[2] = G.year; const v = P$(90000); SP.starEarn(v); if (a) SP.addFans(a, 15000 + a.fans * 0.06); B.fame(4); B.stat('hap', 9); B.memory(`“${m.dc[1]}” virou disco raro`, '💿'); B.log(`“${m.dc[1]}”, o disco que ninguém entendeu, virou raridade. Um rapaz de vinte anos pagou por um exemplar o preço de uma geladeira e levou para você assinar. Você perguntou se ele tinha entendido. “Não”, disse ele, feliz.`, 'good big'); return; }
  if (m.fa && !m.hm && G.me.age >= 78 && G.year - m.fa.b >= 24 && CH(0.25)) { m.hm = G.year; B.stat('hap', 14); B.memory(`${m.fa.n} cantou “${TV(G)}” para você`, '👢'); B.log(`Fizeram uma noite inteira com as suas músicas. ${m.fa.n} entrou por último, ${m.fa.r === 2 ? 'de galocha' : `aos ${G.year - m.fa.b} anos`}, cantou “${TV(G)}” e esqueceu a letra no meio. Você soprou, da terceira fila.`, 'good big'); }
}, 80);

// ======================================================================
// CENA: atriz, ator
// ======================================================================
const T0 = G => { const s = st(G); return s.t || (s.t = {}); };
const t0 = G => (G.lg && G.lg.t) || {};
const X = CN && CN._;
const obras = G => (CN && CN.obras ? CN.obras(G) : []);
const atua = G => { const a = G.career.act; return livre(G) && !!a && (a.lvl || 0) >= 2 && G.year - (a.last || 0) <= 3 && !!G.cn && G.country === (G.country || 'BR'); };
const colega = G => { const c = G.cn, L = (c && c.el || []).filter(e => e && (e[6] || 0) >= 1 && e[1] !== G.me.g && !(e[7] && !(B.npc(e[7]) || {}).alive) && G.year - e[2] < 78).sort((a, b) => (b[6] || 0) - (a[6] || 0)); return L[0] || null; };
if (CN && X) {
EV({ id: 'lg_aq', min: 40, max: 63, p: 0.2, icon: '📜', cond: G => atua(G) && !t0(G).q && LG.anosCn(G) >= 11 && G.me.age >= g(47, 40),
  setup: G => { const e = colega(G); return { co: e ? e[0] : g('Uma antiga colega', 'Um antigo colega'), d: e ? e[2] - G.birthYear : 1, j: R(24, 27) }; }, dx: 'O papel que sobrou para você', title: g => (B.G.me.g === 'f' ? 'Mãe de quem?' : 'Par de quem?'),
  text: (G, c) => (G.me.g === 'f' ? `Chegou o roteiro novo. Você faz a mãe do mocinho. O mocinho é ${c.co}, que já foi seu par romântico e é ${c.d > 0 ? `só ${B.anos(c.d)} mais novo que você` : c.d < 0 ? `${B.anos(-c.d)} mais velho que você` : 'da sua idade'}. Na página 12, você tricota.` : `Chegou o roteiro novo. Você faz o mocinho, e a mocinha tem ${c.j} anos. ${c.co}, que já foi seu par romântico e tem ${c.d === 0 ? 'a sua idade' : `${B.anos(Math.abs(c.d))} de diferença de você`}, foi chamada para ser a sua mãe. Na página 12, você faz flexão.`),
  choices: [
    { t: () => g('Aceitar e não olhar para ninguém', 'Fazer, e levar o filme embora'), fx: (G, c) => { T0(G).q = G.year; B.skill('atuacao', 4); B.fame(3); return { t: g(`Você fez o mocinho, aos ${G.me.age}. Na cena da flexão, usaram um dublê. ${c.co} fez a sua mãe e foi a única pessoa do filme de quem falaram.`, `Você fez a mãe. Na cena do tricô, sem uma fala, levou o filme inteiro na sacola. ${c.co} disse na entrevista que teve medo de você, como todo filho.`), c: g('', 'good') }; } },
    { t: () => g('Exigir a antiga parceira como par', 'Pedir o papel da vilã'), fx: (G, c) => { T0(G).q = G.year; if (CH(0.65)) { B.fame(5); B.stat('hap', 8); return { t: g(`Você disse que só fazia com ${c.co} no papel da mocinha. Mudaram o roteiro inteiro. O filme ficou sobre dois adultos que conversam, e tinha fila.`, 'Disseram que a vilã era para alguém de trinta. Você riu. Eles ouviram a risada e te deram a vilã.'), c: 'good' }; } B.stat('hap', -3); return { t: g(`Disseram que o público não ia entender. Você perguntou o quê. Ninguém soube responder, e chamaram outro mocinho, mais velho que você.`, 'Disseram que iam pensar. Chamaram alguém de vinte e nove, com três horas de maquiagem para parecer você.'), c: 'bad' }; } },
    { t: () => `Escrever o próprio papel (${B.fmt(P$(300000))})`, cond: G => G.money >= P$(300000), fx: (G, c) => { T0(G).q = G.year; B.pay(P$(300000)); B.fame(6); B.stat('hap', 10); B.memory('Escreveu um papel com a própria idade', '📜'); return { t: `Você escreveu um papel com a sua idade e levou a nove produtoras. A última adorou e perguntou se a personagem não podia ter vinte e oito. Você filmou por conta, na sua rua. Em cartaz por cinco meses.`.replace('a personagem', g('o personagem', 'a personagem')), c: 'good big' }; } }
  ] }, { max: 1, tema: 'lgcena' });
// um filme ruim volta por uma cena só
const CENA = ['sobe a escada chorando e volta para buscar o sapato', 'abre a porta, vê quem é e fecha', 'desmaia, escolhendo o sofá', 'grita “eu sabia!” sem saber de nada', 'come o bilhete de despedida'];
EV({ id: 'lg_av', min: 38, max: 90, p: 0.09, icon: '🖼️', cond: G => atua(G) && !t0(G).f && LG.anosCn(G) >= 16 && obras(G).some(o => o.q >= 0 && o.q < 50 && G.year - o.ano >= 10 && ['L', 'V', 'S'].includes(o.w[1])),
  setup: G => { const o = obras(G).filter(z => z.q >= 0 && z.q < 50 && G.year - z.ano >= 10 && ['L', 'V', 'S'].includes(z.w[1])).sort((a, b) => a.q - b.q)[0]; return { t: o.t, y: o.ano, s: o.w[6], c: PK(CENA) }; }, dx: 'A sua cena que virou figurinha', title: 'Você virou figurinha',
  text: (G, c) => `Ninguém viu “${c.t}” em ${c.y}. Agora viram, um pedaço: aquele em que você ${c.c}. Usam para boleto, para segunda-feira e para resultado de exame. Sua cara de ${c.y} já fechou dois negócios e um noivado.`,
  choices: [
    { t: 'Refazer a cena, com a idade de hoje', fx: (G, c) => { cult(G, c); B.fame(8); B.stat('hap', 9); return { t: 'Você refez a cena na sua sala, com a mesma roupa, que não fechou. Agora mandam as duas juntas, com a legenda “domingo” e “segunda”.', c: 'good' }; } },
    { t: 'Cobrar um real por figurinha', fx: (G, c) => { cult(G, c); const v = SP.starEarn(P$(R(90, 260) * 1000)); B.fame(3); return { t: `Pagaram ${B.fmt(v)} e, no lugar do real, muita gente mandou a própria figurinha.`, c: 'good' }; } },
    { t: 'Fingir que não é com você', fx: (G, c) => { cult(G, c); B.fame(5); return { t: 'Você negou que a figurinha fosse sua, numa entrevista. A cara que fez ao negar virou a segunda figurinha.' }; } }
  ] }, { max: 1, tema: 'lgcena' });
const cult = (G, c) => { T0(G).f = G.year; const w = G.cn.w.find(z => z[6] === c.s); if (w) w[9] |= 64; const a = G.career.act; if (a) a.last = Math.max(a.last || 0, G.year - 1); B.followers(R(60000, 300000)); B.memory(`Uma cena de “${c.t}” virou figurinha`, '🖼️'); };
// quem te criticou a vida inteira escreve a última coluna
EV({ id: 'lg_ac', min: 46, max: 94, p: 0.09, icon: '🗞️', cond: G => atua(G) && !t0(G).c && LG.anosCn(G) >= 20 && obras(G).filter(o => o.q >= 0).length >= 14 && !!(G.cn.ct && G.cn.ct[0] && X.CRIT[G.cn.ct[0][0]]),
  setup: G => { const D = X.CRIT[G.cn.ct[0][0]]; return { n: D.n, o: D.o, g: D.g, a: LG.anosCn(G) }; }, dx: 'A última coluna sobre você', title: 'A última coluna',
  text: (G, c) => `${c.n}, ${/^(Revista|Coluna)/.test(c.o) ? 'da' : 'do'} ${c.o}, se aposentou hoje. A última coluna é sobre você: “Passei ${B.anos(c.a)} escrevendo o nome de ${G.me.first}. Errei nas três primeiras vezes e, por orgulho, em mais quatro. Fica aqui a correção, em corpo menor, como mandam as correções.”`,
  choices: [
    { t: 'Convidar para jantar', fx: (G, c) => { T0(G).c = G.year; B.stat('hap', 9); B.stat('karma', 3); return { t: `${c.n} chegou na hora, elogiou a sopa, fez uma ressalva à sobremesa e pediu para repetir a sobremesa. Vocês riram de um filme em que os dois trabalharam: você na tela, ${c.g === 'f' ? 'ela' : 'ele'} na saída.`, c: 'good' }; } },
    { t: 'Responder com uma crítica da coluna', fx: (G, c) => { T0(G).c = G.year; B.fame(4); return { t: 'Você publicou uma crítica da coluna. Deu quatro estrelas e reclamou do ritmo no segundo parágrafo. Publicaram ao lado, no mesmo tamanho.' }; } },
    { t: 'Recortar e guardar', fx: (G, c) => { T0(G).c = G.year; B.stat('hap', 6); B.memory(`${c.n} publicou uma correção`, '🗞️'); return { t: `Você recortou a última coluna de ${c.n}, meio torta, e guardou na carteira, dobrada para dentro. A foto do outro lado é de uma promoção de linguiça.` }; } }
  ] }, { max: 1, tema: 'lgcena' });
// a refilmagem
const classico = G => obras(G).filter(o => ['L', 'V'].includes(o.w[1]) && o.q >= 55 && G.year - o.ano >= 24 && !/Comercial|Dublagem/.test(o.v)).sort((a, b) => b.q - a.q)[0] || null;
EV({ id: 'lg_ar', min: 54, max: 90, p: 0.12, icon: '🎞️', cond: G => atua(G) && !t0(G).r && !!classico(G), setup: G => { const o = classico(G); return { t: o.t, y: o.ano, n: nomeNovo(G, G.me.g), i: R(21, 26) }; }, dx: 'A refilmagem', title: 'Vão fazer de novo',
  text: (G, c) => `Vão refazer “${c.t}”, de ${c.y}. O seu papel ficou com ${c.n}, ${c.i} anos, que viu o original na escola, numa aula de história. Para você, ofereceram ${g('o avô', 'a avó')} que abre a porta na primeira cena.`,
  choices: [
    { t: 'Abrir a porta', fx: (G, c) => { T0(G).r = G.year; B.fame(5); B.stat('hap', 6); SP.starEarn(P$(400000)); return { t: 'Levou quatro horas de maquiagem para você ficar com a sua idade. Na estreia, aplaudiram a porta.', c: 'good' }; } },
    { t: (G, c) => `Ensinar o papel a ${c.n}`, fx: (G, c) => { T0(G).r = G.year; B.stat('karma', 5); B.stat('hap', 8); B.memory(`Ensinou “${c.t}” a ${c.n}`, '🎞️'); return { t: `Vocês passaram um mês na sua sala. No último dia, ${c.n} disse a sua fala de um jeito em que você nunca tinha pensado. Você ficou com raiva por uma hora. Depois ligou para contar.`, c: 'good' }; } },
    { t: 'Dizer que o original era melhor', fx: (G, c) => { T0(G).r = G.year; B.fame(4); B.stat('karma', -2); return { t: 'Você disse isso em onze programas. Nos onze, passaram um trecho do original para comparar. Era mesmo.' }; } }
  ] }, { max: 1, tema: 'lgcena' });
}

// ======================================================================
// BANCO DE RESERVAS
// G.ft.lg = { me: { n, g, b, ok, st capítulo, y }, ps: { clube: vezes }, dm: { clube: ano }, po porteiro, rv: [capítulo, ano], bo: [capítulo, ano], es: [nome, ano], mc, si }
// ======================================================================
const FT = B.sys.futebol; const EVF = (d, o) => EV(d, Object.assign({ max: 1, tema: 'lgbola' }, o));
const f0 = G => (G.ft && G.ft.lg) || {};
const F = G => G.ft.lg || (G.ft.lg = {});
const v2 = (G, k) => { const v = G.ft && G.ft.v2; return v && v.k === k ? v : null; };
const clubeS = id => FT.club(id).s;
const PORT = ['Seu Nicanor', 'Seu Abdias', 'Dona Lurdes', 'Seu Onofre'];
const porta = id => { const c = FT.club(id); return c.k !== 'BR' ? 'O porteiro' : PORT[[...String(id)].reduce((a, z) => a + z.charCodeAt(0), 0) % PORT.length]; };
EVF({ id: 'lg_tm', min: 30, max: 72, p: 0.7, icon: '⏱️', cond: G => { const v = v2(G, 'tec'); return livre(G) && !!v && !!v.cid && v.an >= 1 && !f0(G).me; },
  setup: G => { const gg = G.me.g; return { n: nomeNovo(G, gg), g: gg, c: clubeS(G.ft.v2.cid) }; }, dx: (G, c) => `A estreia de ${c.n}`, title: 'Faltam oito minutos',
  text: (G, c) => `O ${c.c} perde de um a zero e o banco acabou. Sobrou ${c.n}, de 17 anos, que subiu hoje para completar o treino e está com a chuteira ${ga(c, 'do irmão', 'da irmã')}.`,
  choices: [
    { t: (G, c) => `Pôr ${c.n} em campo`, sub: '17 anos, 54 quilos', fx: (G, c) => { F(G).me = { n: c.n, g: c.g, b: G.year - 17, ok: 1, st: 0, y: G.year }; const v = G.ft.v2; v.gr = B.clamp((v.gr || 50) + 5); B.stat('hap', 5); B.memory(`Lançou ${c.n}, de 17 anos`, '⏱️'); return { t: `${c.n} entrou em campo aos 17 anos. Na primeira bola, tropeçou. Na segunda, o estádio levantou. No fim, pediu para você assinar um papel do ônibus, porque menor de idade não viaja sem responsável.`, c: 'good' }; } },
    { t: () => `Perguntar se está pront${B.o()}`, fx: (G, c) => { F(G).me = { n: c.n, g: c.g, b: G.year - 17, ok: 1, st: 0, y: G.year, p: 1 }; const v = G.ft.v2; v.gr = B.clamp((v.gr || 50) + 8); B.memory(`Lançou ${c.n}, de 17 anos`, '⏱️'); return { t: `Você perguntou a ${c.n}, de 17 anos, se estava pront${ga(c, 'o', 'a')}. “Não.” Você gostou da resposta e pôs em campo. Terminou um a um.`, c: 'good' }; } },
    { t: 'Segurar com quem está', fx: (G, c) => { F(G).me = { n: c.n, g: c.g, b: G.year - 17, ok: 0, st: 0, y: G.year }; return { t: `Você segurou o time, e terminou um a zero. ${c.n}, de 17 anos, devolveu o colete dobrado, disse “boa noite, ${g('professor', 'professora')}” e apagou a luz do vestiário ao sair.` }; } }
  ] });
// c clube de hoje; cada capítulo espera alguns anos
const MENINO = {
  1: [
    [2, (m, c) => `${m.n}, que você lançou, foi vendid${ga(m, 'o', 'a')} para fora. No aeroporto, entre três câmeras, te deu a chuteira ${ga(m, 'do irmão', 'da irmã')}. Tem o nome dele escrito na sola.`.replace('dele', ga(m, 'dele', 'dela'))],
    [4, (m, c) => `${m.n} voltou para enfrentar o ${c}, fez o gol e não comemorou. Olhou para o seu banco e levantou a mão, como quem encosta sem querer no carro do vizinho.`],
    [5, (m, c, y) => `${m.n}, ${B.anos(y - m.b)}, ligou às duas da manhã para perguntar como a gente sabe a hora de parar. Você disse que o joelho avisa. Do outro lado, ficou um silêncio. “Ele está aqui na linha”, disse.`],
    [4, (m, c) => `No outro banco, de prancheta: ${m.n}. Ganhou de você por dois a um, com uma jogada sua. Na saída, devolveu a caneta.`],
    [4, (m, c) => `${m.n} assumiu a seleção. Na primeira entrevista, contou que tudo começou faltando oito minutos${m.p ? ', com alguém que perguntou e ouviu a resposta' : ''}. Você estava com a TV sem som e leu nos lábios.`]
  ],
  0: [
    [2, (m, c) => `${m.n}, que você deixou no banco, assinou com o maior rival. Na apresentação, contou do colete. Não disse o seu nome. Disse “${g('um senhor', 'uma senhora')}”.`],
    [3, (m, c) => `${m.n} fez dois gols no ${c} e comemorou na frente do seu banco, dobrando a camisa com muito cuidado. Só vocês dois entenderam.`],
    [5, (m, c) => `Elegeram ${m.n} a melhor pessoa do ano com uma bola no pé. No discurso, agradeceu à família e “a quem me deixou com vontade”. O seu telefone tocou a noite inteira.`],
    [5, (m, c, y) => `${m.n}, ${B.anos(y - m.b)}, apareceu no ${c} pedindo vaga de auxiliar. Trouxe um colete lavado e passado. Você contratou antes de ouvir a pergunta.`],
    [3, (m, c) => `Jogo perdido, oito minutos no relógio. ${m.n}, seu auxiliar, virou para você e perguntou se punha o menino de 17. Vocês dois levantaram ao mesmo tempo.`.replace('o menino', ga(m, 'o menino', 'a menina'))]
  ]
};
const RIVAL = [
  [2, (d, c) => `O rival do ${c} tem técnic${B.o()} nov${B.o()}: ${d}, seu antigo camisa 10. Na apresentação, prometeu um time que toca a bola. Você riu alto, sozinh${B.o()}, na cozinha.`.replace('seu antigo camisa 10', g('seu antigo camisa 10', 'sua antiga camisa 10'))],
  [3, (d, c) => `Você contra ${d}, um banco de cada lado. Deu zero a zero. Na hora de cumprimentar, ${g('ele', 'ela')} estendeu a mão e puxou meio segundo antes, por hábito.`],
  [4, (d, c) => `${d} te ligou de madrugada para saber como se convence um jogador a passar a bola. Desenharam em guardanapo até o bar fechar. Veio a conta e ${d} te passou. Foi o primeiro passe.`],
  [5, (d, c) => `Fizeram uma mesa-redonda com você e ${d}. Perguntaram qual dos dois jogou mais. Vocês apontaram um para o outro, ao mesmo tempo, e depois passaram uma semana explicando que era ironia.`]
];
// quem envelhece no banco
const VELHO = [
  [57, c => `O técnico do outro banco tem 31 anos. Pediu um autógrafo seu antes do jogo e mudou o time três vezes durante.`],
  [60, c => `O presidente do ${c} tem a idade da sua prancheta. Te chamou de “${g('mestre', 'mestra')}” e pediu para você explicar o que era um ponta.`],
  [63, c => `Você escalou um menino novo no ${c} e descobriu que já tinha escalado o pai dele. O avô ligou para avisar que são três gerações chutando de bico.`],
  [66, c => `O ${c} deu o seu nome ao banco de reservas. Só ao banco.`],
  [68, c => `Você cochilou no segundo tempo, de boné. O auxiliar fez duas substituições boas e te acordou a tempo de receber os parabéns.`]
];
// o ano do banco: um capítulo no lugar da frase de sempre, com a campanha no fim
LG.banco = (G, S, v, res, c) => {
  const s = F(G), y = G.year; if (s.nl && y - s.nl < 2) return ''; const L = [];
  if (s.me) { const k = MENINO[s.me.ok][s.me.st]; if (k && y - s.me.y >= k[0]) L.push(() => { const t = k[1](s.me, c, y); s.me.st++; s.me.y = y; return t; }); }
  if (S.dez && S.dez.n && v.an >= 2) { const r = s.rv || [0, v.y0], k = RIVAL[r[0]]; if (k && y - r[1] >= k[0]) L.push(() => { s.rv = [r[0] + 1, y]; return k[1](S.dez.n, c); }); }
  const vl = VELHO[s.vl || 0]; if (vl && G.me.age >= vl[0]) L.push(() => { s.vl = (s.vl || 0) + 1; return vl[1](c); });
  if (!L.length) return ''; s.nl = y;
  return `${PK(L)()} ${res === 'tb' ? fp('camb', [`O ${c} terminou em ${R(2, 5)}º.`, `Boa campanha do ${c}, por sinal.`, `No campeonato, o ${c} ficou lá em cima.`]) : fp('camm', [`O ${c} terminou em ${R(8, 12)}º.`, `O ${c} ficou no meio da tabela e ninguém brigou por isso.`, `De resto, o ${c} empatou bastante.`])}`;
};
LG.demitido = (G, v) => { const s = F(G), id = v.cid; s.dm = s.dm || {}; s.dm[id] = G.year; s.ps = s.ps || {}; if (!s.ps[id]) s.ps[id] = 1; const n = s.ps[id], c = clubeS(id); return n >= 2 ? fp('dem', [`O ${c} te demitiu de novo. ${porta(id)} perguntou se você ia deixar a caneca. Você deixou.`, `Fim da ${n}ª passagem pelo ${c}. O presidente te abraçou e disse “até logo”, que é como ele demite.`, `O ${c} te mandou embora pela ${n}ª vez. A nota oficial é a mesma, com a data trocada.`]) : ''; };
// clube que já te demitiu e se arrependeu
LG.volta = (G, v) => { const s = f0(G), L = Object.keys(s.dm || {}).filter(id => G.year - s.dm[id] >= 3 && FT.club(id).k === (G.country || 'BR')); return L.length && CH(0.55) ? L.sort((a, b) => (s.ps[b] || 1) - (s.ps[a] || 1))[0] : null; };
LG.chegada = (G, v) => {
  const s = F(G), id = v.cid, d = s.dm && s.dm[id]; s.ps = s.ps || {}; if (!d) { s.ps[id] = s.ps[id] || 1; return ''; } const po = porta(id).replace('O porteiro', 'o porteiro'), n = s.ps[id] = (s.ps[id] || 1) + 1, c = clubeS(id), a = B.anos(G.year - d);
  if (n === 2) return `O ${c} te chamou de volta, ${a} depois de te demitir. A sua caneca ainda estava na portaria, ${po === 'o porteiro' ? 'cheia de lápis' : `com ${po}`}.`;
  if (n === 3) return `Terceira passagem pelo ${c}. O presidente disse que desta vez é diferente. ${cap(po)} pôs a sua caneca na mesa antes de você estacionar.`;
  return `${n}ª passagem pelo ${c}. No estacionamento já tem uma vaga com o seu nome e, embaixo, a lápis, “às vezes”.`;
};

// ======================================================================
// CABINE
// ======================================================================
const BOR = ['Isso minha avó domina de costas.', 'Aí tem que ter chuteira!', 'Calma. Calma. Agora pode.', 'Quem tem pressa come grama.'];
const sp = t => t.replace(/[.!]$/, '');
const CAB = [
  [2, (b, E) => `Num lateral sem importância, você disse “${b}”. O câmera riu. No dia seguinte, a padaria já respondia isso no lugar de bom-dia.`],
  [2, (b, E) => `Um menino gritou “${b}” no seu portão e saiu correndo. Depois veio a irmã. Depois veio uma fila.`],
  [3, (b, E) => `Um candidato encerrou o debate com “${b}”. O adversário também tinha preparado essa.`],
  [4, (b, E) => `A emissora testou um comentarista automático, com a sua voz, que dizia “${b}” a cada lateral. Tiraram do ar no primeiro minuto de silêncio.`],
  [4, (b, E) => `Você esqueceu de dizer “${b}” num domingo. A emissora recebeu quatro mil ligações perguntando se você estava bem.`],
  [5, (b, E) => `Um homem tatuou “${b}” no braço, com um erro. Te procurou para você passar a falar do jeito que está escrito.`]
];
LG.cabine = (G, S, v) => {
  const s = F(G), y = G.year; if (s.nl && y - s.nl < 2) return ''; if (!v.bor && v.an >= 2) v.bor = PK(BOR);
  if (s.es && !s.es[2] && y - s.es[1] >= 9) { s.es[2] = y; s.nl = y; return `A emissora tem direção nova: ${s.es[0]}, que já foi estagiári${s.es[3] === 'f' ? 'a' : 'o'}. Te chamou na sala, abriu um bloco de notas antigo e leu uma data em voz alta. Depois riu. Você riu depois.`; }
  if (s.si && s.si[0] === 1 && !s.si[2] && y - s.si[1] >= 5) { s.si[2] = y; s.nl = y; return 'Uma professora passou os seus cinquenta e dois segundos de silêncio numa aula de narração. A turma pediu para ouvir de novo.'; }
  const r = s.bo || [0, v.y0 - 1], k = CAB[r[0]]; if (!v.bor || !k || y - r[1] < k[0]) return ''; s.bo = [r[0] + 1, y]; s.nl = y; return k[1](sp(v.bor));
};
EVF({ id: 'lg_cm', min: 30, max: 80, p: 0.25, icon: '🔴', cond: G => { const v = v2(G, 'com'); return livre(G) && !!v && v.an >= 3 && !f0(G).mc; }, setup: G => { const gg = CH(0.5) ? 'f' : 'm'; return { n: nomeNovo(G, gg), g: gg }; }, dx: 'O microfone aberto', title: 'A luz continua acesa',
  text: () => 'O intervalo começou e a luz vermelha do microfone não apagou. Você está contando ao técnico de som o que achou do primeiro tempo, com as palavras que se usam para um técnico de som. O país inteiro está ouvindo. Você acabou de reparar na luz.',
  choices: [
    { t: 'Continuar como se fosse o programa', fx: G => { F(G).mc = G.year; const v = G.ft.v2; if (v) v.au = B.clamp((v.au || 40) + 9); B.fame(3); return { t: 'O microfone ficou aberto no intervalo, e você terminou a conversa com “…e é por isso que eu trago sanduíche”. A audiência dobrou. Agora a emissora deixa o microfone aberto todo domingo e você finge que não sabe.', c: 'good' }; } },
    { t: 'Pedir desculpa a cada pessoa citada', fx: G => { F(G).mc = G.year; B.stat('karma', 4); return { t: 'O microfone ficou aberto no intervalo. Você pediu desculpa ao gramado, aos dois laterais e à mãe de um deles. A mãe ligou para a emissora. Disse que concordava com tudo.' }; } },
    { t: (G, c) => `Culpar ${c && c.n ? c.n : 'quem apertou o botão'}, do estágio`, fx: (G, c) => { const s = F(G); s.mc = G.year; s.es = [c.n, G.year, 0, c.g]; B.stat('karma', -5); return { t: `O microfone ficou aberto, e você disse que ${c.n} apertou o botão errado. ${c.n} tinha 19 anos, um crachá provisório e um bloco de notas. Anotou alguma coisa.`, c: 'bad' }; } }
  ] });
EVF({ id: 'lg_cs', min: 32, max: 82, p: 0.22, icon: '🏟️', cond: G => { const v = v2(G, 'com'), S = G.ft; return livre(G) && !!v && v.an >= 4 && !f0(G).si && !!(S.hs && S.hs.length); },
  setup: G => { const S = G.ft, h = S.hs[0], c = FT.club(h.c), m = f0(G).me; return m && m.ok && G.year - m.b >= 33 && G.year - m.b <= 41 ? { k: 1, n: m.n, a: G.year - m.b } : { k: 0, st: c.st, c: c.s, y: h.a }; }, title: 'O jogo que você não narrou',
  text: (G, c) => (c.k ? `É o último jogo de ${c.n}, ${B.anos(c.a)}, que você pôs em campo aos 17. Te deram o microfone. Aos quarenta e quatro do segundo tempo, a placa subiu com o número ${ga({ g: f0(G).me ? f0(G).me.g : 'm' }, 'dele', 'dela')}. Você abriu a boca e não veio nada.` : `Vão derrubar o ${c.st}, onde você estreou pelo ${c.c} em ${c.y}. Hoje é o último jogo e te deram o microfone. Aos quarenta e quatro do segundo tempo, apagou um refletor. Você abriu a boca e não veio nada.`),
  choices: [
    { t: 'Ficar em silêncio', fx: G => { F(G).si = [1, G.year]; const v = G.ft.v2; if (v) v.au = B.clamp((v.au || 40) + 10); B.fame(5); B.stat('hap', 3); B.memory('Ficou cinquenta e dois segundos sem narrar', '🏟️'); return { t: 'Foram cinquenta e dois segundos sem narração. Deu para ouvir a rede, um vendedor de amendoim e alguém chorando, que não era você. Depois era.', c: 'good big' }; } },
    { t: 'Passar o microfone para o roupeiro', fx: G => { F(G).si = [2, G.year]; B.stat('karma', 5); B.stat('hap', 6); return { t: 'O roupeiro narrou o apito final dizendo o nome completo de cada pessoa cuja camisa ele já lavou. Demorou. Ninguém desligou.', c: 'good' }; } },
    { t: 'Narrar o primeiro, de memória', fx: (G, c) => { F(G).si = [3, G.year]; B.fame(3); B.stat('hap', 5); return { t: c.k ? `Você narrou por cima os oito minutos daquele outro jogo: o tropeço, a segunda bola, o estádio de pé. ${c.n} ouviu do gramado e parou de andar.` : `Você narrou a sua estreia por cima do jogo, com o placar de ${c.y} e gente que já não estava em campo. Ninguém corrigiu.`, c: 'good' }; } }
  ] });

B.DEATH.push({ id: 'lgf', order: 48, html: G => {
  const v = G.ft && (G.ft.v2 || {}), s = f0(G), m = m0(G), L = [], esc = x => B.esc(x);
  if (s.bo && s.bo[0] >= 3 && (G.ft.lgb || v.bor)) L.push(`🎙️ Na lápide, sem ninguém ter combinado, alguém escreveu a giz: “${esc(sp(G.ft.lgb || v.bor))}”.`);
  if (m.ut >= 2) L.push(`🚐 ${m.ut} últimas turnês. Os ingressos da próxima já estavam à venda.`);
  if (m.fa && m.du) L.push(`👢 ${esc(m.fa.n)} cantou “${esc(TV(G))}” no velório, no tom antigo.`);
  if (s.me && s.me.st >= 3) L.push(`⏱️ ${esc(s.me.n)} veio de longe e ficou ${s.me.ok ? 'os últimos oito minutos' : 'até o fim, com um colete dobrado no colo'}.`);
  if ((e0(G).c || 0) >= 3) L.push(e0(G).c >= 6 ? '✉️ A neta de Iracema mandou flores e um cartão. Estava sem nenhum erro.' : '✉️ Iracema leu o obituário no jornal, de régua na mão, e mandou a correção.');
  return L.length ? `<p class="lg-ob">${L.join('<br>')}</p>` : '';
} });
// o bordão fica guardado quando o microfone desliga
B.on('year', G => { const v = G.ft && G.ft.v2; if (v && v.bor && G.ft.lgb !== v.bor) G.ft.lgb = v.bor; }, 81);
// ======================================================================
// QUEM ESCREVE: o primo que virou personagem, a leitora que corrige, o menino do gesso, a mesa que muda com a idade
// G.lg.e = { p capítulo do primo, y último ano, j mesa, c carta, cb livro da última carta, cy ano da carta, g gesso, gy ano }
// ======================================================================
const E = G => { const s = st(G); return s.e || (s.e = {}); };
const e0 = G => (G.lg && G.lg.e) || {};
const PRIMO = LG.PRIMO = [
  () => 'Seu primo descobriu que é personagem. Leu até a página quarenta, ligou e perguntou por que ele manca.',
  () => 'Seu primo mandou uma lista de pedidos para o personagem: uma moto, uma cicatriz e mais cinco centímetros.',
  () => 'Você trocou o nome do herói. Seu primo ligou no mesmo dia, e ninguém tinha contado para ele.',
  () => 'Seu primo pediu para morrer neste livro. Disse que anda cansado e que já apareceu em muita coisa.',
  () => 'Você escreveu a morte do personagem do seu primo e leu para ele por telefone. Ele ficou quieto. Depois perguntou se dava para ser num sábado.',
  () => 'Seu primo quer voltar. Você explicou que o personagem morreu. “De quê?”, ele perguntou. Você foi conferir e tinha esquecido de escrever.'
];
const MESA = LG.MESA = [
  [30, 2, () => 'A primeira frase do capítulo saiu em agosto. A segunda, em outubro, depois de você mudar a primeira.'],
  [44, 3, () => 'Você comprou óculos de perto e releu os livros antigos com eles. Achou nove erros e uma personagem que mudava de olho.'],
  [54, 4, () => 'Você escreveu um capítulo lindo e teve a impressão de já ter lido. Tinha. Era seu, de vinte anos atrás.'],
  [63, 5, () => 'Você contou a história inteira para a moça da padaria. Quando sentou para escrever, já tinha terminado.'],
  [71, 5, () => 'Agora você dita e o gravador escuta. No meio do capítulo tem um cachorro latindo. Você deixou, porque ele entrou na hora certa.'],
  [77, 6, () => 'Você escreve à mão de novo, meia página por dia. A letra ficou grande, e a história, curta.']
];
const temPrimo = G => G.npcs.some(p => ['mae', 'pai', 'tio', 'primo', 'avo'].includes(p.rel) && p.alive !== false) && !G.royal;
// um capítulo com fase: no máximo um por ano, e só de vez em quando
LG.capitulo = (G, w) => {
  if (!G || G.prison || B.away() || !w) return '';
  const s = e0(G), pub = ((G.lv || {}).b || []).filter(b => b.py).length, L = [];
  if (s.y && G.year - s.y < 2) return '';
  if ((s.pm || s.p) && (s.p || 0) < PRIMO.length && G.year - (s.py || s.pm || 0) >= 4 && temPrimo(G) && !['poesia', 'receitas', 'autoajuda', 'biografia'].includes(w.g)) L.push(() => { const x = E(G); x.py = G.year; const i = x.p || 0; x.p = i + 1; return PRIMO[i](); });
  const i = MESA.findIndex((m, k) => k >= (s.j || 0) && G.me.age >= m[0] && G.me.age < m[0] + 12 && pub >= Math.min(m[1], 4));
  if (i >= 0) L.push(() => { E(G).j = i + 1; return MESA[i][2](); });
  if (!L.length || !CH(0.6)) return '';
  E(G).y = G.year; return PK(L)();
};
LG.primo = G => { const s = E(G); if (!s.pm) s.pm = G.year; };
LG.primoSolto = G => !e0(G).pm;
// a leitora: uma carta por livro
const LEIT = 'Iracema';
const CARTA = LG.CARTA = [
  t => `Chegou a carta de uma leitora chamada ${LEIT}. Ela sublinhou o erro da página 61 de “${t}”, com régua, e assinou por extenso.`,
  t => `${LEIT} escreveu de novo. Em “${t}”, o erro está na 112. No fim da carta, mandou um abraço, também sublinhado.`,
  t => `“Nenhum erro”, escreveu ${LEIT} sobre “${t}”. Você virou a folha para procurar o resto.`,
  t => `${LEIT} mandou só um recorte: a página 30 de “${t}”, com um ponto de interrogação a lápis. Você passou a noite na página 30.`,
  t => `A carta de ${LEIT} veio com a letra da neta: “Ela manda dizer que a página 44 de ‘${t}’ está errada. Não está, mas ela gosta de escrever para você”.`,
  t => `A neta de ${LEIT} mandou pelo correio o seu primeiro livro. Era o exemplar da avó, com régua e lápis em todas as margens. Na última página, sem sublinhar: “Gostei”.`
];
LG.carta = (G, b) => {
  if (!G || G.prison || B.away() || !b || b.st !== 'pub' || G.me.age < 25) return '';
  const s = e0(G), k = s.c || 0; if (k >= CARTA.length || s.cb === b.t || G.year - (s.cy || 0) < (k >= 4 ? 7 : 4)) return '';
  const x = E(G); x.c = k + 1; x.cb = b.t; x.cy = G.year; return CARTA[k](b.t);
};
// a noite de autógrafos: quem estava só passando volta
const GESSO = LG.GESSO = [
  o => `Na noite de autógrafos ${o}, um rapaz esperou todo mundo ir embora e desembrulhou um jornal. Dentro, um pedaço de gesso com a sua assinatura.`,
  o => `O rapaz do gesso apareceu no lançamento ${o} com a filha de seis anos. Ela não quebrou nada. Pediu para você assinar o joelho, por precaução.`,
  o => `No lançamento ${o}, a moça que recebia as pessoas na porta tinha o seu nome no joelho, feito a caneta. “Meu pai disse que dá sorte”, explicou.`
];
LG.gesso = (G, onde) => { const s = e0(G), k = s.g || 0; if (!s.gy || k >= GESSO.length || G.year - s.gy < (k === 1 ? 7 : 11)) return ''; const x = E(G); x.g = k + 1; x.gy = G.year; return GESSO[k](onde); };
LG.gessou = G => { const x = E(G); if (!x.gy) x.gy = G.year; };
Object.assign(LG, { UT, MENINO, RIVAL, CAB });
})();
