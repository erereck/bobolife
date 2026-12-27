/* BoboLife: Fortuna. O que o dinheiro grande faz com quem tem, as obras que ficam de pé e a mesa da cozinha de quem deve.
   Prefixo eq_, estado G.eq = { u: ano do último popup, t: ano do último tropeço, vi: tropeços vistos, g: quem cuida, ob: obras, r: anos seguidos no vermelho } */
(function () {
const B = window.B, F = (B.sys = B.sys || {}).fortuna = {};
const UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), R = (a, b) => B.rand(a, b), CH = p => B.chance(p), cap = s => { s = String(s || ''); return s ? s[0].toUpperCase() + s.slice(1) : s; };
const g = (m, f) => B.g(m, f), M = () => B.sys.money, fp = (k, L) => (B.freshPick ? B.freshPick('eq_' + k, L) : B.pick(L));
const PISO = 2e7; // em reais de hoje: dali para cima o dinheiro começa a ter vida própria
const st = (G = B.G) => { const s = G.eq && typeof G.eq === 'object' ? G.eq : (G.eq = { v: 1 }); if (!Array.isArray(s.ob)) s.ob = []; if (!Array.isArray(s.vi)) s.vi = []; return s; };
// só o que está em conta ou aplicado: casa, sítio e loja têm as suas próprias histórias
const solto = F.solto = (G = B.G) => (G ? Math.max(0, G.money || 0) + (M() && M().portfolioValue ? M().portfolioValue(G) : 0) : 0);
const rico = F.rico = (G = B.G) => !!G && !!G.me && !G.dead && !G.royal && G.me.age >= 20 && solto(G) / (G.cpi || 1) >= PISO;
const parado = G => !!G.prison || B.away();
const luto = G => (G.npcs || []).some(p => !p.alive && p.deathYear != null && G.year - p.deathYear < 1 && ['conjuge', 'filho', 'mae', 'pai'].includes(p.rel));
// tira da conta e, se faltar, das aplicações, na proporção
const tira = (G, v) => {
  v = Math.round(Math.min(v, solto(G))); if (!(v > 0)) return 0;
  // deixa um troco na conta quando dá para tirar do que está aplicado
  const I = G.invest || {}, T = M().portfolioValue(G), troco = Math.min(B.price(60000), T), cx = Math.max(Math.min(v, Math.max(0, G.money - troco)), v - T); if (cx > 0) B.money(-cx); const n = v - Math.max(0, cx);
  if (n > 0 && T > 0) {
    const f = Math.max(0, 1 - n / T); for (const k of ['poup', 'tes']) if (I[k] > 0) I[k] = Math.round(I[k] * f);
    for (const k of ['stocks', 'crypto']) for (const s in I[k] || {}) { I[k][s] *= f; if (I.cost && I.cost[s]) I.cost[s] *= f; }
  }
  return v;
};
// uma parte do dinheiro, arredondada para um número que se fala em voz alta
const parte = (G, x) => { const v = solto(G) * x, e = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 1)); return Math.round(v / e) * e; };

// ======================================================================
// QUEM CUIDA DO DINHEIRO, E O QUE ACONTECE COM ELE ENQUANTO ISSO
// ======================================================================
// p: chance por ano de um tropeço · x: tamanho
const GER = { cel: { p: 0.17, x: 0.6 }, dr: { p: 0.33, x: 1.25 }, eu: { p: 0.28, x: 1 }, 0: { p: 0.33, x: 1.05 } };
const TROP = [
  ['holding', v => `Uma empresa sua abriu outra empresa para cuidar da primeira. As duas contrataram advogado e se processaram. Você perdeu nos dois lados: ${v}.`],
  ['avestruz', v => `Puseram parte do seu dinheiro em avestruz. O papel dizia quatro mil aves. Foram conferir e eram três, que se mexiam muito. Lá se foram ${v}.`],
  ['agenda', v => `Você descobriu que empregava onze pessoas e que três delas só cuidavam da agenda das outras oito. O acerto de todo mundo saiu por ${v}.`],
  ['fundo', v => `O fundo onde estava o seu dinheiro investia em outro fundo, que investia no primeiro. Um dia alguém olhou. Sumiram ${v}.`],
  ['guardachuva', v => `Um primo de segundo grau te convenceu a investir em guarda-chuva por assinatura. Choveu e ninguém devolveu. Prejuízo de ${v}.`],
  ['predio', v => `O prédio que ia vender como pão quente ficou pronto, e o pão esfriou. Você ficou com catorze andares de eco e ${v} a menos.`],
  ['quadro', v => `Compraram para você, num leilão, um quadro todo branco. O perito explicou que era a parte de trás. Custou ${v}.`],
  ['muro', v => `Um muro seu caiu numa cidade em que você nunca esteve. Era um muro importante. O acordo saiu por ${v}.`],
  ['vinicola', v => `A sua vinícola deu uma uva. Serviram numa taça, com cerimônia. O ano fechou com ${v} de prejuízo.`],
  ['cofre', v => `Trocaram a senha do cofre por segurança, e quem sabia a senha se aposentou para um lugar sem telefone. Entre chaveiro, perito e juiz, foram ${v}.`],
  ['consultor', v => `A consultoria entregou trezentas páginas com uma recomendação: gastar menos com consultoria. A nota foi de ${v}.`],
  ['cavalo', v => `Você era ${g('dono', 'dona')} de um cavalo de corrida e não sabia. Ele também não sabia que era de corrida. Tratador, haras e psicólogo: ${v}.`],
  ['agua', v => `Seu nome estava no rótulo de uma água mineral. A água era da torneira, com gás de boca. O acordo custou ${v}.`],
  ['satelite', v => `Um satélite em que você tinha uma parte caiu no mar, no lugar certo e no dia errado. Foram ${v}, fora a carta de desculpas para os peixes.`],
  ['jatinho', v => `O jatinho que você dividia com dois desconhecidos foi visto num casamento em outro país, sem nenhum dos três. O conserto e a festa saíram por ${v}.`],
  ['moeda', v => `Seu dinheiro passou onze dias numa moeda nova que tinha um pato no logotipo. O pato voou com ${v}.`]
];
const FUGA = [(n, v) => `${cap(n)}, que cuidava do seu dinheiro, tirou férias e não voltou. Mandou um cartão-postal muito bonito, de um país sem tratado. Faltavam ${v}.`, (n, v) => `O escritório d${/^o /.test(n) ? n : 'e ' + n} amanheceu vazio, com a planta regada e um bilhete: “foi um prazer”. Você conferiu os números e entendeu que tinha sido mesmo. Faltavam ${v}.`];
const tropeca = (G, s) => {
  const q = s.g && GER[s.g.k] ? s.g : null, D = GER[q ? q.k : 0]; if (G.year - (s.t || 0) < 2 || !CH(D.p)) return;
  // nunca derruba do patamar: o que some é o excesso
  const v = Math.min(parte(G, R(35, 85) / 1000 * D.x), solto(G) - PISO * G.cpi * 0.9); if (!(v > G.cpi * 2e5)) return;
  s.t = G.year;
  if (q && q.k === 'dr' && G.year - q.y >= 5 && CH(0.2)) { const x = tira(G, Math.min(v * 2, solto(G) * 0.2)); B.log('💼 ' + fp('fuga', FUGA)(q.n, B.fmt(x)), 'bad'); B.stat('hap', -6); B.memory(`Perdeu ${B.fmt(x)} para ${q.n}`, '✈️'); s.g = null; s.gf = G.year; return; }
  let L = TROP.filter(x => !s.vi.includes(x[0])); if (!L.length) { s.vi = s.vi.slice(-6); L = TROP.filter(x => !s.vi.includes(x[0])); }
  const id = B.fresco ? B.fresco('eq_trop', L.map(x => x[0])) : B.pick(L)[0], x = L.find(z => z[0] === id) || L[0]; s.vi.push(x[0]); if (s.vi.length > 14) s.vi.shift();
  B.log('💼 ' + x[1](B.fmt(tira(G, v))) + (q && q.k === 'cel' ? ` ${q.n} já tinha avisado, com um post-it.` : ''), 'bad'); B.stat('hap', -2);
};

// ======================================================================
// AS VISITAS QUE O DINHEIRO TRAZ
// ======================================================================
const EVS = []; let cx = null;
// op: [rótulo, parte da fortuna que custa (número fixo em reais se for > 1), efeito(G, c, valor) → texto ou resultado, legenda extra]
const visita = (id, icon, title, cond, text, op, setup) => {
  EVS.push('eq_' + id);
  B.ev({ id: 'eq_' + id, p: 0, once: true, min: 20, max: 110, icon, title, cond: G => rico(G) && !parado(G) && (!cond || !!cond(G)),
    setup: G => { const c = setup ? setup(G) : {}; if (!c) return null; c.v = op.map(o => (!o[1] ? 0 : o[1] > 1 ? B.price(o[1]) : parte(G, o[1]))); return (cx = c); },
    text, choices: op.map((o, i) => {
      const ch = { t: o[0], fx: (G, c) => { const v = c.v && c.v[i] ? tira(G, c.v[i]) : 0, r = o[2](G, c, v); return typeof r === 'string' ? { t: r } : r; } };
      Object.defineProperty(ch, 'sub', { enumerable: true, get: () => [cx && cx.v && cx.v[i] ? B.fmt(cx.v[i]) : '', o[3] || ''].filter(Boolean).join(' · ') || undefined });
      return ch;
    }) });
};
const bom = (t, o) => Object.assign({ t, c: 'good' }, o), kar = n => B.stat('karma', n), hap = n => B.stat('hap', n);
const filho = (G, max = 130) => B.kids().filter(k => k.alive !== false && !k.away && k.age >= 10 && k.age <= max).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];

visita('gestor', '💼', 'Alguém para cuidar disso', G => { const s = st(G); return !s.g && G.year - (s.gf || -9) >= 1; },
  (G, c) => fp('gest', [
    `O gerente do banco te chamou para uma sala com poltrona e disse que o seu dinheiro “precisa de companhia”. Tem duas pessoas esperando no corredor. ${c.cel} trouxe um caderno. ${cap(c.dr)} trouxe outra pasta dentro da pasta.`,
    `Seu dinheiro cresceu tanto que já não cabe numa pessoa só. ${c.cel}, da contabilidade do bairro, se ofereceu com um caderno de capa dura. ${cap(c.dr)} se ofereceu com um relógio.`
  ]), [
    [(G, c) => `Ficar com ${c.cel}`, 0, (G, c) => { st(G).g = { k: 'cel', n: c.cel, y: G.year }; return bom(`${c.cel} abriu o caderno, escreveu o seu nome e perguntou por que você precisa de três geladeiras. Você não soube responder.`); }, 'cuida de perto e pergunta tudo'],
    [(G, c) => `Ficar com ${c.dr}`, 0, (G, c) => { st(G).g = { k: 'dr', n: c.dr, y: G.year }; hap(3); return `${cap(c.dr)} apertou a sua mão com as duas dele e disse “relaxa”. Você relaxou.`; }, 'cuida de longe e não pergunta nada'],
    ['Cuidar por conta própria', 0, G => { st(G).g = { k: 'eu', n: '', y: G.year }; B.stat('int', 1); return 'Você comprou uma calculadora com os números grandes. No primeiro mês, conferiu o saldo sessenta vezes e o fogão, nenhuma.'; }, 'a pessoa mais interessada']
  ], () => ({ cel: B.pick(['Dona Célia', 'Seu Osvaldo', 'Dona Mirtes', 'Seu Anselmo']), dr: B.pick(['o Dr. Fontoura', 'o Dr. Valadão', 'o Dr. Peçanha', 'o Dr. Brandt']) }));

visita('fila', '✉️', 'A fila na calçada', null,
  () => fp('fila', ['Tem uma fila na sua calçada desde as cinco da manhã. Cada pessoa trouxe um envelope. A última está guardando lugar para uma tia.', 'O porteiro ligou: tem quarenta e duas pessoas lá embaixo, cada uma com uma carta e uma história. Já tem gente vendendo café para a fila.']), [
    ['Atender um por um', 0.08, () => { kar(9); hap(6); return bom('Levou nove dias. Você pagou sessenta e uma cirurgias de joelho, um telhado, quatro formaturas e um trombone. O trombone manda notícias.'); }],
    ['Sortear três envelopes', 0.015, () => { kar(3); return 'Saíram uma prótese, uma van escolar e um caminhão de melancia. Você não perguntou da melancia.'; }],
    ['Sair pelos fundos', 0, () => { kar(-4); hap(-3); return 'Funcionou até quinta, quando a fila descobriu os fundos.'; }]
  ]);
visita('rua', '🏚️', 'A rua onde você cresceu', G => G.me.age >= 25,
  () => fp('rua', ['Vão vender a rua onde você cresceu, inteira, para fazer um estacionamento. A dona da padaria ligou para avisar. Ela ainda sabe o seu telefone de cor.', 'Chegou um convite para a inauguração de um estacionamento. O endereço é o da casa onde você aprendeu a andar.']), [
    ['Comprar a rua', 0.15, () => { hap(10); kar(5); B.memory('Comprou a rua onde cresceu', '🏘️'); return bom('Você comprou quarenta e três casas, uma padaria e um cachorro que vinha junto. Ninguém precisou se mudar. Consertaram o poste em que você bateu de bicicleta, e você pediu para entortar de novo.', { c: 'good big' }); }],
    ['Comprar só a padaria', 0.03, () => { hap(5); return bom('O estacionamento ficou em volta. Quem estaciona compra pão, e a dona da padaria acha que foi tudo ideia dela.'); }],
    ['Deixar vender', 0, () => { hap(-5); return 'Cobram por hora para parar onde era o seu quarto. A primeira meia hora é grátis.'; }]
  ]);
visita('primos', '🍝', 'Quarenta e três primos', null,
  () => fp('primos', ['Você marcou um almoço de família. Vieram quarenta e três primos. Da última vez, você tinha seis.', 'No almoço de domingo apareceram trinta e sete parentes novos. Um trouxe a árvore genealógica impressa, com você no meio, em negrito.']), [
    ['Pagar o estudo de todos', 0.09, () => { kar(7); hap(4); return bom('Formaram-se quatro dentistas, um tubista e uma juíza. A juíza era prima de verdade.'); }],
    ['Pagar só o almoço', 9000, () => { hap(2); return 'Pediram a conta, olharam para você e bateram palma. Três levaram marmita. Um levou a cadeira.'; }],
    ['Pedir teste de parentesco', 60000, () => { hap(-2); return 'Deu positivo para nove. O garçom, que fez por engano, também é seu primo.'; }]
  ]);
visita('clube', '🥅', 'O clube do bairro', null,
  () => fp('clube', ['O clube do bairro faliu. O presidente quer te vender tudo: estádio, dívida, mascote e um técnico que ainda não sabe.', 'O presidente do clube do bairro apareceu com a chave do estádio num envelope. O gramado tem um buraco com nome.']), [
    ['Comprar o clube', 0.17, () => { hap(8); B.fame(3); B.memory('Comprou o clube do bairro', '🥅'); return bom('Na estreia, o time perdeu de quatro e a torcida cantou o seu nome, que rima com pouca coisa. Você nunca se divertiu tanto perdendo dinheiro.'); }],
    ['Pagar os salários atrasados', 0.03, () => { kar(5); return bom('O goleiro chorou, o roupeiro chorou e o técnico descobriu que estava demitido. Você contratou ele de volta, por educação.'); }],
    ['Comprar só o mascote', 30000, () => { hap(3); return 'É um tatu de um metro e oitenta. Mora na sua sala e assusta o rapaz do gás.'; }]
  ]);
visita('ilha', '🏝️', 'Uma ilha em promoção', null,
  () => fp('ilha', ['Um corretor te ofereceu uma ilha. Está barata porque some na maré alta. “Mas volta”, ele garantiu.', 'Tem uma ilha à venda com casa, coqueiro e um galo que não consta no contrato.']), [
    ['Comprar a ilha', 0.1, () => { hap(7); return 'A ilha precisa de barco, o barco precisa de porto, e o porto precisa de alguém que entenda de porto. No terceiro mês, você passou um domingo inteiro sem ouvir ninguém. No quarto mês, você sentiu falta.'; }],
    ['Alugar por um fim de semana', 0.002, () => { hap(5); return bom('Você ficou dois dias, brigou com o galo e devolveu a chave. Foi o melhor negócio imobiliário da sua vida.'); }],
    ['Continuar no continente', 0, () => 'O corretor disse que entendia. Na saída, tentou te vender uma península.']
  ]);
visita('novecentas', '💊', 'Novecentas pessoas', null,
  () => fp('nov', ['A única fábrica de um remédio vai fechar. Só novecentas pessoas no mundo precisam dele, e novecentas é pouco para um acionista.', 'Chegou uma carta com novecentas assinaturas. A fábrica do remédio delas fecha em dezembro. No fim da carta, alguém escreveu “desculpe o incômodo”.']), [
    ['Comprar a fábrica', 0.16, () => { kar(14); hap(10); B.memory('Salvou o remédio de novecentas pessoas', '💊'); return bom('A fábrica dá prejuízo todo mês, e você manda emoldurar o balanço. No Natal chegam novecentos cartões. Você lê todos, o que leva até março.', { c: 'good big' }); }],
    ['Pagar mais um ano', 0.04, () => { kar(6); return bom('Em um ano, outra empresa se interessou. O primeiro lote saiu com um agradecimento no rodapé da bula, onde ninguém lê.'); }],
    ['Desejar boa sorte', 0, () => { hap(-6); kar(-5); return 'Você respondeu com três linhas gentis. Releu a carta em fevereiro, de madrugada, e guardou numa gaveta que emperra.'; }]
  ]);
visita('principe', '👑', 'O príncipe de verdade', null,
  () => 'Um príncipe te escreveu pedindo ajuda para tirar uma fortuna do país dele. Você riu, apagou e, por curiosidade, mandou conferir. Desta vez existe o país, a fortuna e o príncipe.', [
    ['Ajudar o príncipe', 0.06, (G, c, v) => { if (CH(0.5)) { const x = Math.round(v * 2.1); B.money(x); hap(6); return bom(`Ele devolveu ${B.fmt(x)}, um tapete e uma cabra com pedigree. A cabra tem passaporte.`); } hap(-4); return { t: 'O príncipe existia mesmo. O outro príncipe, irmão dele, também, e chegou ao banco primeiro. Mandaram um tapete.', c: 'bad' }; }],
    ['Responder com um conselho', 0, () => { kar(1); return 'Você escreveu “fale com um contador”. Ele agradeceu. Um ano depois, mandou uma foto com o contador, os dois de coroa.'; }]
  ]);
visita('buffet', '🎈', 'A casa ao lado', G => !!G.home || !!G.rent,
  () => fp('buffet', ['A casa ao lado da sua virou bufê infantil. São três festas por dia, e o palhaço ensaia de manhã.', 'Abriu um bufê infantil encostado no seu quarto. Você já sabe a música do “parabéns” em quatro versões, uma delas em ritmo de cobrança.']), [
    ['Comprar o bufê e fechar', 0.04, () => { hap(3); kar(-3); return 'Veio o silêncio. No sábado, um menino de gravata-borboleta tocou a sua campainha com um presente na mão e o convite certo.'; }],
    ['Comprar o bufê e liberar para o bairro', 0.05, () => { kar(6); hap(5); return bom('Agora toda criança do bairro faz festa de graça. São cinco por dia. Você ganhou uma cadeira fixa perto dos brigadeiros.'); }],
    ['Comprar tampões de ouvido', 40, () => 'Os tampões funcionam para tudo, menos para a galinha do coral.']
  ]);
visita('quanto', '🍽️', 'Quanto vocês têm', G => !!filho(G, 24),
  (G, c) => `No jantar, ${c.k.first} perguntou quanto dinheiro vocês têm. Pararam os garfos. Até a geladeira fez silêncio.`, [
    ['Dizer o número', 0, (G, c) => { B.bond(c.k, 3); return `${c.k.first} pediu para você repetir mais devagar. Depois perguntou se podia repetir o pudim.`; }],
    [(G, c) => `Abrir uma conta para ${c.k.first}`, 0.06, (G, c, v) => { B.bond(c.k, 8); if (B.npcCash) B.npcCash(c.k, v); return `${c.k.first} agradeceu, foi para o quarto e ficou rondando o assunto por uma semana. No domingo, perguntou se podia devolver metade.`; }],
    [(G, c) => `Arrumar um emprego para ${c.k.first}`, 0, (G, c) => { B.bond(c.k, -3); kar(2); return `Você disse “o bastante” e, na segunda-feira, ${c.k.first} estava varrendo uma papelaria. Voltou com o primeiro salário num envelope e não deixou ninguém encostar.`; }]
  ], G => { const k = filho(G, 24); return k ? { k } : null; });
visita('aposta', '🎩', 'O bilionário da mesa ao lado', null,
  () => fp('aposta', ['Um homem de três celulares te reconheceu no restaurante. “Aposto que eu gasto a minha fortuna fazendo o bem antes de você gastar a sua.” O garçom parou para ouvir.', 'Uma senhora de pérolas te desafiou na sobremesa: quem doar mais até dezembro escolhe o nome do iate do outro.']), [
    ['Aceitar a aposta', 0.22, () => { kar(12); hap(8); B.fame(4); B.memory('Ganhou uma aposta de quem doava mais', '🎩'); return bom('Você ganhou por uma creche. O iate da outra parte agora se chama “Boleto”. Todo mundo achou justo, inclusive o iate.', { c: 'good big' }); }],
    ['Apostar só a sobremesa', 300, () => { hap(2); return 'Você perdeu. Era um pudim. Você pensou nele a semana inteira.'; }],
    ['Trocar de mesa', 0, () => 'Na mesa nova, uma pessoa de quatro celulares te reconheceu.']
  ]);
visita('guardanapo', '🧮', 'A conta no guardanapo', G => G.me.age >= 52,
  (G, c) => `Você fez a conta num guardanapo. Gastando como você gasta, o seu dinheiro acaba daqui a ${B.num ? B.num(c.a) : c.a} anos. Você, um pouco antes.`, [
    ['Dar metade', 0.5, () => { kar(20); hap(14); B.memory('Deu metade de tudo', '🤲'); return bom('Você assinou os papéis numa terça. Foram cento e doze escolas, um rio limpo e o time de futsal das merendeiras. Na quarta, você acordou, fez café e reparou que o café era o mesmo.', { c: 'good big' }); }],
    ['Dar um pedaço', 0.1, () => { kar(8); hap(5); return bom('Você escolheu uma causa por sorteio e saiu “jumentos”. Hoje você entende de jumento, e eles, de alguma forma, de você.'); }],
    ['Pedir outro guardanapo', 0, () => 'Você refez a conta com luxo, viagem e um cavalo. Deu quase o mesmo. O garçom levou o guardanapo achando que era lixo.']
  ], G => ({ a: B.clamp(Math.round(solto(G) / Math.max(B.price(150000), G.yr.living || 0) / 10) * 10, 60, 90000) }));

// ======================================================================
// AS OBRAS: dinheiro que vira lugar
// ======================================================================
// ok: o que ficou pronto, por tamanho · vez: o que se ouve de lá, anos depois ({n} nome, {q} "sua mãe" quando é herança)
const OBRA = {
  cine: { ic: '🎞️', t: 'Reabrir o cinema da praça', d: 'Virou depósito de colchão. A bilheteria ainda tem troco', nm: 'Cine Bobo', ok: ['Uma sala, sessenta cadeiras e um projetor com asma. Lotou na primeira noite, e ninguém lembra do filme.', 'Duas salas, cortina de veludo e pipoca de panela. A lanterninha voltou depois de trinta anos e reclamou do sapato de todo mundo.', 'Ficou maior que a praça. Tem lustre, órgão e um camarote para quem dorme. O filme de estreia foi aplaudido antes de começar.'],
    vez: ['Um casal que se conheceu na fila do {n} voltou para casar no intervalo.', 'O {n} passou o mesmo filme errado por uma semana. Ninguém reclamou, e na semana seguinte pediram de novo.', 'Acharam um guarda-chuva de vinte anos embaixo da poltrona 14 do {n}. O dono estava na poltrona 13.'] },
  bib: { ic: '📚', t: 'Uma biblioteca na rodoviária', d: 'Para quem perdeu o ônibus', nm: 'Biblioteca do Embarque', ok: ['Quatro estantes entre o guichê e o pão de queijo. Sumiram onze livros no primeiro mês e voltaram catorze.', 'Tem poltrona, abajur e uma placa: “leve e devolva em outra cidade”. Já apareceu livro de lá em três estados.', 'São cem mil livros, e tem gente que perde o ônibus de propósito. A empresa de ônibus mandou uma carta, elogiando e reclamando.'],
    vez: ['Um rapaz devolveu um livro à {n} depois de dezenove anos. Pediu desculpa pelo final, que ele tinha sublinhado.', 'Na {n}, uma passageira terminou um romance em pé e bateu palma sozinha na plataforma 6.', 'A {n} ficou com um livro escrito por alguém que aprendeu a gostar de ler ali, esperando o ônibus das onze.'] },
  barco: { ic: '🚤', t: 'Um barco-hospital', d: 'Rio acima, onde a estrada desiste', nm: 'Boa Notícia', ok: ['É um barco pequeno, com uma médica, uma enfermeira e um cachorro que enjoa. Atende doze vilas.', 'Tem duas salas, dentista e uma buzina que as crianças pedem para tocar. Atende quarenta vilas e um pescador que só vai pela conversa.', 'Tem centro cirúrgico, farmácia e heliponto. O heliponto serve de campo de futebol, e o placar está pintado na chaminé.'],
    vez: ['Nasceu uma menina a bordo do {n}. Puseram nela o nome do barco, e ela já sabe dar a buzina.', 'O {n} encalhou numa vila por três dias. Vacinaram todo mundo, inclusive quem fugiu para o mato.', 'Uma senhora subiu no {n} para trocar os óculos e, ao descer, disse que o rio tinha outro lado.'] },
  musica: { ic: '🎻', t: 'Uma escola de música', d: 'De graça, com janela antirruído', nm: 'Escola Desafina e Continua', ok: ['São vinte alunos e nove violinos. O vizinho pediu para você comprar a casa dele também.', 'São duzentos alunos, uma banda e um coral que ensaia no ponto de ônibus. A cidade aprendeu a assobiar em duas vozes.', 'Tem teatro, orquestra e um andar inteiro só para tuba. O andar de baixo ficou para depósito, por segurança.'],
    vez: ['Uma ex-aluna da {n} tocou num teatro com lustre. Na entrevista, agradeceu ao vizinho que nunca chamou a polícia.', 'A {n} fez um concerto só com quem estava aprendendo. Durou quatro horas e teve bis, por engano.', 'O aluno mais antigo da {n} tem setenta e oito anos e acabou de passar para o segundo livro.'] },
  parque: { ic: '🌳', t: 'Um parque no lugar do estacionamento', d: 'Sai asfalto, entra sombra', nm: 'Parque da Vaga', ok: ['Coube uma árvore, dois bancos e um escorregador. Tem fila para os três.', 'Tem lago, sombra e um pato que chegou sozinho e assumiu a direção.', 'O parque ficou tão grande que mudou o vento da cidade. A previsão do tempo mandou um agradecimento.'],
    vez: ['As árvores do {n} deram sombra pela primeira vez. Teve gente que levou cadeira só para ver.', 'O pato do {n} foi eleito síndico pelos frequentadores. A oposição é um ganso.', 'Alguém esqueceu um violão no {n}. Ficou lá um mês, e cada dia estava mais afinado.'] },
  obs: { ic: '🔭', t: 'Um observatório que abre de madrugada', d: 'Para quem não consegue dormir', nm: 'Observatório da Insônia', ok: ['É um telescópio numa laje, com café e cobertor. Na primeira noite, nublou. Ninguém foi embora.', 'Tem cúpula, três telescópios e uma astrônoma que fala baixo. O padeiro passa por lá antes do trabalho.', 'É o maior do continente. Já acharam um cometa, duas luas e o drone de um vizinho.'],
    vez: ['O {n} achou uma pedra do tamanho de uma geladeira girando em volta de nada. Deram a ela o seu nome.', 'Um menino de nove anos corrigiu o mapa do céu do {n}. Conferiram três vezes. Ele tinha razão.', 'Na noite do apagão, o {n} abriu para a cidade inteira. Foi a primeira vez que muita gente viu o céu cheio.'] },
  lar: { ic: '🐕', t: 'Uma casa para bicho velho', d: 'Os que ninguém escolhe', nm: 'Lar do Focinho Branco', ok: ['Cabem quinze cachorros, sete gatos e uma tartaruga que é a mais nova.', 'Tem rampa, sofá e veterinária de plantão. Um papagaio de sessenta anos recebe as visitas pelo nome, sempre o mesmo.', 'São mil bichos numa fazenda com aquecedor. Às seis da tarde uivam todos juntos, e a vizinhança acerta o relógio.'],
    vez: ['O {n} fez a festa de vinte e um anos de um gato. Ele dormiu a festa inteira e foi muito elogiado.', 'Uma família foi ao {n} buscar um cachorro e saiu com cinco. O carro voltou para pegar as crianças.', 'O burro mais velho do {n} fugiu, deu a volta no quarteirão e voltou para o jantar.'] },
  mesa: { ic: '🍲', t: 'Um restaurante sem caixa', d: 'Paga quem pode, quanto quiser', nm: 'Mesa Posta', ok: ['São oito mesas e um prato por dia. No fim do mês, na caixinha, tinha dinheiro, três botões e uma aliança com bilhete.', 'Serve duzentos almoços. Um juiz e um pedreiro dividem a mesa 4 toda quarta e nunca perguntaram o sobrenome.', 'Ocupa um quarteirão e serve três mil pratos por dia. O feijão tem horário de visita.'],
    vez: ['Um homem deixou um cheque na {n} com a frase “almocei aqui em um ano ruim”. Dava para pagar um ano bom.', 'A cozinheira da {n} se aposentou e volta todo dia para almoçar e discordar do sal.', 'A {n} abriu no Natal e ninguém quis ir embora. Fecharam no dia 27.'] },
  trem: { ic: '🚂', t: 'O trem voltar a passar', d: 'A estação virou loja de capinha', nm: 'Trem das Onze e Pouco', ok: ['São doze quilômetros, um vagão e um maquinista que buzina para as vacas, uma por uma.', 'Liga cinco cidades. Tem carro-restaurante, e o pastel de lá já faz gente viajar sem precisar.', 'Atravessa três estados com cama e janela que abre. Atrasa sempre, e puseram o atraso na tabela.'],
    vez: ['O {n} chegou na hora. A estação inteira se assustou e metade perdeu a viagem.', 'Um passageiro dormiu no {n}, passou da estação e comprou uma casa onde acordou.', 'O maquinista do {n} se aposentou. Na última viagem, as vacas estavam todas na cerca.'] },
  banco: { ic: '🪑', t: 'Dez mil bancos de praça', d: 'Com sombra, encosto e nenhuma divisória', nm: 'Banco do Povo Sentado', ok: ['A prefeitura só deixou pôr cinquenta. São os cinquenta mais disputados do país.', 'Espalharam mil bancos pela cidade. As pessoas começaram a chegar atrasadas e de bom humor.', 'São dez mil. Um estudo mostrou que a cidade ficou onze minutos mais lenta. O prefeito quer mais dez mil.'],
    vez: ['Num banco do {n}, dois irmãos que não se falavam sentaram sem ver quem era. Ficaram a tarde.', 'Uma senhora senta no mesmo banco do {n} todo dia, às quatro. No aniversário dela, o banco amanheceu com almofada.', 'O gerente de um banco de verdade pediu para o {n} mudar de nome. Está esperando sentado.'] }
};
const TAM = [['Do jeito simples', 0.04, 2], ['Com capricho', 0.13, 3], ['Sem juízo nenhum', 0.36, 5]];
const eDe = o => OBRA[o.k];
const poe = (t, o) => t.replace(/\{n\}/g, o.n);
const VER = ['Você foi ver de perto e ficou no fundo, sem dizer quem era.', 'Ninguém te reconheceu, e você achou ótimo.', 'Você tinha esquecido quanto custou. Lembrou só do cheiro de tinta.', 'Você contou isso no jantar, fingindo que era notícia de jornal.'];
const anoObra = (G, s) => {
  for (const o of s.ob) if (!o.p && G.year >= o.y1) {
    if (!o.at && CH(0.3) && !o.her) { o.at = 1; o.y1 = G.year + 1; B.cor({ k: 'eq_ob', p: 3, fn: () => fp('atraso', [`A obra d${o.a || 'e'} ${o.n} atrasou. Acharam um cano que não estava na planta e uma família de corujas que estava lá antes de todo mundo.`, `${o.n} ia inaugurar este ano. A tinta chegou na cor errada, e metade da cidade gostou mais assim.`]).replace('de o ', 'do ').replace('de a ', 'da ') }); continue; }
    o.p = G.year; hap(o.z * 3 + 4); kar(o.z * 3 + 3); B.fame(o.z * 2);
    B.log(`${eDe(o).ic} Inaugurou: ${o.n}. ${eDe(o).ok[o.z]}`, o.z === 2 ? 'good big' : 'good'); B.memory(`Inaugurou ${o.n}`, eDe(o).ic); o.l = G.year; return;
  }
  const L = s.ob.filter(o => o.p && G.year - (o.l || o.p) >= 6 && (o.i || 0) < 3); if (!L.length || !CH(0.35)) return;
  const o = B.pick(L); B.cor({ k: 'eq_ob', p: 4, fn: () => { o.l = G.year; const i = o.i || 0; o.i = i + 1; return `${eDe(o).ic} ${poe(eDe(o).vez[(i + (o.y0 || 0)) % 3], o)}${o.her && !i ? ` Quem pagou aquilo foi ${o.her[1] === 'f' ? 'sua mãe' : 'seu pai'}, ${o.her[0]}.` : !o.her && CH(0.35) ? ' ' + fp('ver', VER) : ''}`; } });
};
const faz = async k => {
  const G = B.G, D = OBRA[k], s = st(G); if (!rico(G) || parado(G)) return null;
  const V = TAM.map(t => parte(G, t[1])), i = await UI().modal({ icon: D.ic, title: D.t, text: `${D.d}. De que tamanho?`, choices: TAM.map((t, j) => ({ t: t[0], sub: `${B.fmt(V[j])} · uns ${t[2]} anos de obra`, cls: 'soft' })).concat([{ t: 'Pensar mais' }]) });
  if (i == null || !V[i]) return null;
  const nm = String(await UI().ask('Que nome vai na placa?', 'Pode ser o seu, o de alguém ou nenhum dos dois.', D.nm, { max: 30, icon: D.ic }) || '').replace(/[<>]/g, '').trim().slice(0, 30); if (!nm) return null;
  if (B.G !== G || !rico(G)) return null; if (!B.limit('eq_obra', 1)) return { t: 'Uma obra por ano. Os pedreiros também têm aniversário.', icon: '🧱' };
  const c = tira(G, V[i]); s.ob.push({ k, z: i, n: nm, y0: G.year, y1: G.year + TAM[i][2], c: Math.round(c / G.cpi) }); hap(4);
  return { t: `Você assinou a obra: ${nm}, por ${B.fmt(c)}. ${fp('assina', ['O engenheiro disse um prazo e olhou para o lado.', 'Já puseram o tapume, e já escreveram no tapume.', 'Bateram uma foto com capacete. O seu ficou grande.', 'A primeira pessoa a passar perguntou se ia ter banheiro.'])}`, icon: D.ic, c: 'good', keep: true };
};
F.view = () => {
  const G = B.G, s = st(G), it = [], tem = s.ob.length, r = rico(G);
  if (r) it.push({ note: `São ${B.fmt(solto(G))} soltos, entre conta e aplicações. ${s.g ? (s.g.k === 'eu' ? 'Quem cuida é você, com a calculadora de números grandes.' : `Quem cuida é ${esc(s.g.n)}.`) : 'Ninguém em especial está cuidando.'} Dinheiro desse tamanho não fica quieto: ou vira alguma coisa, ou alguém vira por você.` });
  if (tem) { it.push({ h: 'As suas obras' }); s.ob.forEach(o => it.push({ icon: eDe(o).ic, t: o.n, s: o.p ? `${o.her ? `Obra de ${o.her[0]}` : 'Funciona'} desde ${o.p}. ${eDe(o).ok[o.z].split('. ')[0].replace(/\.$/, '')}.` : `Em obras, com promessa para ${o.y1}`, r: o.p ? '' : '🧱' })); }
  if (r && !parado(G)) { const L = Object.keys(OBRA).filter(k => !s.ob.some(o => o.k === k && !o.her)); if (L.length) { it.push({ h: 'O que ainda não existe', r: 'uma por ano' }); L.forEach(k => it.push({ icon: OBRA[k].ic, t: OBRA[k].t, s: OBRA[k].d, go: true, fn: () => UI().act(() => faz(k)) })); } }
  return { title: 'Dinheiro que vira lugar', items: it };
};
B.addMenu('assets', { id: 'eq_obras', order: 46, min: 20, cond: G => !G.prison && (rico(G) || !!(G.eq && G.eq.ob && G.eq.ob.length)), item: G => { const s = st(G), n = s.ob.length, em = s.ob.filter(o => !o.p).length; return { icon: '🏗️', t: 'Dinheiro que vira lugar', s: em ? 'Tem obra andando' : n ? `${n === 1 ? 'Um lugar' : n + ' lugares'} de pé` : 'Um cinema, um trem, um barco-hospital', go: true, hot: !n, fn: () => UI().push(F.view) }; } });

// ======================================================================
// A MESA DA COZINHA: três anos no vermelho e alguém aparece com um caderno
// ======================================================================
const ajuda = G => {
  const par = B.partner(), ok = p => p && p.alive !== false && !p.away && p.age >= 18, P = [par, ...B.parents(), ...B.npcs(['irmao']), ...B.kids(), ...B.npcs(['melhoramigo', 'amigo'])].filter(ok).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  return P && (P.bond || 0) >= 25 ? { n: B.first(P), q: P.rel === 'mae' ? 'sua mãe' : P.rel === 'pai' ? 'seu pai' : B.first(P), id: P.id, f: P.g === 'f' } : { n: 'Dona Aurora, do 12', id: null, f: true };
};
const VAGAS = ['caixa_supermercado', 'porteiro', 'zelador', 'garcom', 'vendedor_loja', 'jardineiro', 'feirante', 'gari'];
const vaga = G => { const C = B.sys.career; if (!C || !C.check || !C.hire || G.job || G.flags.retired || G.me.age > 62 || G.me.hea < 25 || ['facul', 'tecnico', 'pos'].includes(G.edu.stage)) return null; const L = VAGAS.map(B.jobDef).concat((B.JOBS || []).filter(d => !d.concurso && !d.pt && !(d.req && (d.req.deg || d.req.fame)))).filter(d => { try { return d && !d.pt && !C.check(d).length; } catch (e) { return false; } }); return L.length ? B.pick(L.slice(0, 6)) : null; };
const renda = G => !!G.job || !!(G.flags.retired && G.pension) || !!(M().spouseWorks && B.spouse && B.spouse() && M().spouseWorks(G, B.spouse()));
const vende = G => (G.assets || []).some(a => a.kind !== 'casa' && a.kind !== 'planta' && a.value > B.price(3000) && !(a.loan > 0));
// a dívida sai do cheque especial e vira parcela fixa, sem juros, por três a dez anos
const QTS = ['', '', '', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const caderno = (G, c, desc) => {
  const d = Math.max(0, -G.money), antes = G.loan && G.loan.left > 0 ? G.loan.left : 0, apos = !G.job && G.flags.retired && G.pension > 0; if (!d) return '';
  let v = Math.round(d * (1 - desc)), an = B.clamp(Math.ceil((v + antes) / B.price(8000)), 3, 10), al = '';
  // quem vive de aposentadoria paga em dez vezes, e a parcela não passa de um quinto do benefício; aluguel que come mais de um terço também vai para a mesa
  if (apos) { an = 10; v = Math.max(0, Math.min(v, Math.round(B.price(G.pension * 0.2)) * an - antes)); const teto = Math.max(4800, Math.round(G.pension * 0.3 / 100) * 100); if (G.rent && G.rent.cost > teto) { G.rent.cost = teto; al = ` O aluguel também foi para a mesa e saiu de lá por ${B.fmt(B.price(teto))} ao ano.`; } }
  B.money(d + B.price(200)); G.loan = { left: antes + v, yearly: Math.round((antes + v) / an), cad: c.h.n }; G.lifestyle = G.lifestyle === 'luxo' ? 'normal' : 'simples'; st(G).pl = G.year; hap(6);
  return `A dívida de ${B.fmt(d)} virou ${B.fmt(v)}, em ${QTS[an]} parcelas de ${B.fmt(Math.round((antes + v) / an))} por ano, sem juros${antes ? ' e já com o empréstimo antigo dentro' : ''}.${al} ${(st(G).cn = (st(G).cn || 0) + 1) === 1 ? 'O caderno ficou pendurado na cozinha, com um ímã de abacaxi.' : fp('caderno', ['O caderno voltou para a porta da geladeira. O ímã de abacaxi já sabia o lugar.', 'O caderno ganhou folha nova e capa de plástico, na porta da geladeira.', `${c.h.n} pôs o caderno na geladeira, do lado de dentro, perto da manteiga. “Assim você olha.”`])}`;
};
const NQ = c => B.cap(c.h.q || c.h.n); // "Sua mãe" em começo de frase, e não o primeiro nome dela
B.ev({ id: 'eq_divida', p: 0, once: false, min: 21, max: 95, icon: '🧾', dx: 'As suas dívidas na mesa', title: 'A mesa da cozinha',
  cond: G => !parado(G) && !G.royal && G.money < -B.price(3000),
  setup: G => { const d = vaga(G); return { h: ajuda(G), d, n: Math.max(3, st(G).r || 3) }; },
  text: (G, c) => fp('mesa', [
    `${B.cap(c.h.q || c.h.n)} apareceu com um caderno, uma calculadora e um bolo. Abriu os seus boletos na mesa, por ordem de tamanho. “São ${c.n} anos no vermelho”, disse. “Hoje a gente começa pelo menorzinho.”`,
    `Você deixou uma conta cair no chão, e ${c.h.q || c.h.n} pegou. Leu, sentou e pediu para ver as outras. Vieram em sacola de mercado. “Põe água para o café”, disse ${c.h.f ? 'ela' : 'ele'}, e arregaçou as mangas.`,
    `Depois de ${c.n} anos no vermelho, ${c.h.q || c.h.n} chegou sem avisar, tirou a fruteira da mesa e pôs os boletos no lugar. “A gente não sai daqui até isto caber numa folha.”`,
    `${B.cap(c.h.q || c.h.n)} achou os seus boletos dentro do forno. Você explicou que era o último lugar em que o cobrador ia olhar. ${c.h.f ? 'Ela' : 'Ele'} pôs todos na mesa, ainda mornos, e pegou uma caneta.`
  ]),
  choices: [
    { t: (G, c) => (c && c.d ? `Aceitar a vaga de ${(B.G.me.g === 'f' && B.fem ? B.fem(c.d.name) : c.d.name).toLowerCase()}` : 'Aceitar a vaga'), sub: 'começa na segunda, e a dívida vira parcela', cond: (G, c) => !!(c && c.d) && !G.job, fx: (G, c) => { const r = B.sys.career.hire(c.d, ''), p = caderno(G, c, 0.35); return bom(`${NQ(c)} conhecia alguém que conhecia uma vaga. ${p} ${G.job ? 'Você começa na segunda, às sete.' : (r && r.t) || ''} O café acabou antes da última conta.`); } },
    { t: 'Fazer o plano do caderno', sub: 'parcela fixa, sem juros, e vida simples', cond: G => renda(G), fx: (G, c) => bom(`${fp('plano', ['Vocês ligaram para o banco no viva-voz, falando ao mesmo tempo.', `O banco pôs vocês na espera, com uma música de flauta. ${NQ(c)} assobiou junto até o gerente ceder.`, `${NQ(c)} leu o contrato em voz alta, com as letras pequenas, até o gerente pedir para parar.`, 'O gerente reconheceu a voz antes do bom-dia. Dessa vez foi ele que propôs o desconto.'])} ${caderno(G, c, 0.35)}`) },
    { t: 'Vender o que der', sub: 'e parcelar o que sobrar', cond: G => vende(G), fx: (G, c) => { const L = (G.assets || []).filter(a => a.kind !== 'casa' && a.kind !== 'planta' && a.value > B.price(3000) && !(a.loan > 0)).sort((a, b) => b.value - a.value), a = L[0]; if (!a) return 'Vocês procuraram e não tinha nada que alguém quisesse comprar.'; const v = Math.round(a.value * 0.75); G.assets = G.assets.filter(x => x !== a); B.money(v); const p = G.money < 0 ? caderno(G, c, 0.3) : 'Deu para zerar a conta.'; return bom(`Foi embora: ${a.name}, por ${B.fmt(v)}. ${p} ${NQ(c)} disse que coisa se compra de novo e sono, não.`); } },
    { t: 'Aceitar a vaquinha da família', sub: 'zera a conta e rende assunto por anos', cond: G => G.money > -B.price(60000) && B.npcs(['irmao', 'filho', 'mae', 'pai']).filter(p => p.alive !== false && !p.away && p.age >= 21 && (p.bond || 0) >= 35).length >= 2, fx: (G, c) => { const L = B.npcs(['irmao', 'filho', 'mae', 'pai']).filter(p => p.alive !== false && !p.away && p.age >= 21 && (p.bond || 0) >= 35); B.money(Math.max(0, -G.money) + B.price(200)); L.forEach(p => B.bond(p, -3)); G.lifestyle = 'simples'; st(G).pl = G.year; st(G).vq = [G.year, L[0].id]; hap(4); return bom('Cada um pôs um pouco num pote de sorvete, sem dizer quanto. A conta zerou. O pote voltou vazio e lavado, para o caso de precisar.'); } },
    { t: 'Ir ao mutirão de renegociação', sub: 'fila comprida, desconto grande', cond: (G, c) => !renda(G) && !(c && c.d), fx: (G, c) => bom(`${fp('mutirao', [`O mutirão era num ginásio, com senha, pipoqueiro e cadeira de plástico. ${NQ(c)} levou almofada.`, `Vocês pegaram a senha 418. No painel, chamavam a 12. ${NQ(c)} abriu a marmita e o caderno.`, `A moça do guichê olhou os papéis, olhou para ${c.h.q || c.h.n} e disse que aquilo já era caso de carinho.`])} ${caderno(G, c, 0.6)}`) },
    { t: 'Guardar tudo no forno de novo', fx: (G, c) => { hap(-4); return fp('forno', [`${NQ(c)} fechou o caderno, cortou um pedaço de bolo para você e disse que volta quando você quiser.`, `Os boletos voltaram para o forno. ${NQ(c)} levou o botão do fogão, por segurança.`, `Você disse que ia pensar. ${NQ(c)} deixou o caderno em cima da geladeira, com uma caneta dentro, na página certa.`, `${NQ(c)} não insistiu. Lavou a louça, pôs a fruteira no lugar e, na porta, disse que o caderno tem muita folha.`]); } }
  ] });

// ======================================================================
// O ANO
// ======================================================================
const fire = id => { const e = B.EVENTS.find(x => x.id === id); return !!e && G0(e) && B.fireEvent(e) && B.G.evDone[id] === B.G.me.age && !!(B.G.yr.eq = 1); };
const G0 = e => { try { return !e.cond || !!e.cond(B.G); } catch (er) { return false; } };
const pops = G => (B.sys.world && B.sys.world.popsYear ? B.sys.world.popsYear(G) : 0);
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const a = G.me.age, v = G.money < -B.price(2000);
  if (!G.eq && !v && !(a >= 20 && G.money + 1 > 0 && rico(G))) return;
  const s = st(G);
  // vermelho
  if (a >= 18 && v && !G.prison) s.r = (s.r || 0) + 1; else if (s.r) delete s.r;
  if (s.r >= 3 && a >= 21 && !B.rico(G) && !parado(G) && !luto(G) && pops(G) <= 2 && (G._queue || []).length < 3 && G.year - (s.dv || -99) >= 6) { if (fire('eq_divida')) { s.dv = G.year; return; } }
  if (s.ob.length) anoObra(G, s);
  if (!rico(G)) return;
  tropeca(G, s);
  if (parado(G) || luto(G) || pops(G) > 1 || (G._queue || []).length > 2 || !rico(G)) return;
  if (s.u != null && (G.year - s.u < 2 || !CH(0.36))) return;
  const L = EVS.filter(id => G.evDone[id] == null || (id === 'eq_gestor' && !s.g && G.year - (s.gf || -9) >= 1)), id0 = !s.g && L.includes('eq_gestor') ? 'eq_gestor' : null;
  for (const id of (id0 ? [id0] : B.shuffle(L.filter(x => x !== 'eq_gestor')))) if (fire(id)) { s.u = G.year; return; }
}, 89);
// quem herda herda também os lugares
B.on('newLife', (G, leg, old) => {
  if (!G || !leg || !old || !old.eq || !Array.isArray(old.eq.ob)) return;
  const L = old.eq.ob.filter(o => o.p && !o.her || (o.her && o.i < 2)).slice(-4); if (!L.length) return;
  st(G).ob = L.map(o => ({ k: o.k, z: o.z, n: o.n, y0: o.y0, y1: o.y1, p: o.p || o.y1, l: old.year - 4, i: 0, her: o.her || [old.me.first, old.me.g] }));
}, 74);
B.DEATH.push({ id: 'eq', order: 33, html: G => {
  try {
    const L = ((G.eq && G.eq.ob) || []).filter(o => o.p && !o.her); if (!L.length) return '';
    return `<div class="ce-death"><h3>🏗️ O que ficou de pé</h3>${L.slice(0, 4).map(o => `<p>${eDe(o).ic} <b>${esc(o.n)}</b>, ${o.p}. ${esc(eDe(o).ok[o.z].split('. ')[0].replace(/\.$/, ''))}.</p>`).join('')}${L.length > 4 ? `<p class="ce-df">E mais ${L.length - 4}.</p>` : ''}</div>`;
  } catch (e) { console.error('fortuna', e); return ''; }
} });
// ======================================================================
// CENAS QUE DEPENDEM DO BOLSO E DA FAMA
// ======================================================================
// contar moeda, pegar ônibus cheio e procurar bico não combinam com milionário nem com estrela; ser parado na rua como desconhecido não combina com quem é famoso
const SO = (ids, ok) => ids.split(' ').forEach(id => { const e = B.EVENTS.find(x => x.id === id), c0 = e && e.cond; if (!e) return console.error('fortuna: sem a cena', id); e.cond = G => (!c0 || c0(G)) && ok(G); });
const carr = G => G.career || {};
SO('a_assalto a_bootcamp a_carteira a_conselho_ponto a_dinamica_grupo a_food_truck a_mochilao a_paquera_onibus a_promo_passagem hm_conta_luz hol_natal_bico_noel md_carro_familia md_churras_vizinho md_consorcio ol_viagem_sonhos pt_passeador pt_racao'
  + ' gr_esquema rz_cobrador_troco rz_feira_xepa rz_fila_banco rz_onda_calor rz_onibus_lotado rz_pagode_laje rz_promo_mercado rz_radio_sorteio rz_simpatia_emprego rz_tampinha rz_testemunha_ponto rz_vendedor_trem s_figurante_1 tr_aula_lingua tr_bico tr_promo_passagem tr_upgrade tr_visita_casa'
  + ' ya_brecho ya_caronas ya_carro_1 ya_cartao_1 ya_coach_1 ya_concurso ya_conta_bar ya_crise_25 ya_intercambio ya_largar_tudo ya_lista_presentes ya_marmita ya_movel_caixa ya_parede_fina ya_vaga_falsa rl_comparacao_irmao', G => B.comum(G));
// quem nasceu no palácio não vende sacolé nem quebra vidro na rua; filho de milionário não divide batata nem entrega panfleto
const berco = G => !!G.royal || (G.me.age < 18 && G.cls === 'milionaria');
SO('k_sacole k_vidro_vizinho k_primeiro_emprego tn_bico tn_brigadeiro tn_role_sem_grana tn_mcbobos k_wifi_vizinho', G => !berco(G));
SO('rz_onibus_lotado rz_cobrador_troco rz_testemunha_ponto rz_vendedor_trem rz_feira_xepa', G => !berco(G));
// segundo capítulo de história da escola ou da adolescência passa na frente dos avulsos (a turma ocupava as vagas do ano e ele nunca chegava)
for (const e of B.EVENTS) if (/^(tn|sc)_.+_2$/.test(e.id) && e.choices && (e.p ?? 0) >= 0.35) e.chain = true;
// quem mora no palácio não pega fila no posto, não vota em síndico, não anda de ônibus e não tem vizinho de muro
const palacio = G => { try { return !!B.sys.royal.active(G); } catch (e) { return false; } };
SO('a_bolao a_vizinho_festa a_obra_infinita a_fila_preferencial a_pergunta_constrangedora a_protesto a_vacina ya_emprestar_nome ya_plano_saude md_dentista md_festa_rua ol_admin_grupo ol_bilhete_premiado ol_passe_livre ol_paquera_posto ol_onibus_queijo ol_feijao_fogo'
  + ' pt_cobra_sumiu pt_vacina sn_exame k_merenda sc_salsicha cr_heroi s2_heroi_1 s2_bilhete_1 s_churrasco_1 tn_segurar_vela tn_sorveteria_1 gr_fila pt_vizinho_latido', G => !palacio(G));
SO('hb_patrocinio', G => B.comum(G)); // R$ 600 e um saco de pão por semana
SO('hb_tecnico', G => !B.astro(G) && !B.rico(G));
// bico de fim de semana e vaga que o cunhado arranjou: só para quem ainda não vive do palco nem tem meio milhão guardado
SO('wk_bico_garcom ph_vaga', G => (G.fame || 0) < 30 && B.netWorth(G) / (G.cpi || 1) < 5e5);
SO('a_dinamica_grupo rz_simpatia_emprego tr_bico a_bootcamp hol_natal_bico_noel ya_concurso ya_vaga_falsa pt_passeador', G => (G.fame || 0) < 30 && !(carr(G).fb && carr(G).fb.stage === 'pro') && !(carr(G).pol && carr(G).pol.office));
SO('a_auditorio a_influencer a_sosia a_volta_estudar cr_seguranca hm_nb_fofoca rz_reporter_tv s_masterbobo_1 s_vovoinf_1 tb_encontro ya_festival', G => !B.astro(G));
SO('s_banda_1 ol_coral', G => !carr(G).music && !B.astro(G)); // quem já canta não estreia na garagem
// parente que toca a campainha sem avisar, ou que precisa de companhia no hospital hoje à noite, mora perto: quem vive fora do país tem as visitas de travel.js e os telefonemas de cuidar.js
SO('ya_avo_hospital md_hosp_1 ya_mae_surpresa s2_primo_1 rl_irmao_sofa rl_comparacao_irmao pt_galinha', G => !(B.sys.exterior && B.sys.exterior.imig && B.sys.exterior.imig(G)));
SO('s2_varzea_1', G => !carr(G).fb);
const LIVRE = G => !(carr(G).pol && carr(G).pol.office) && !G.royal && !(G.cx && G.cx.on);
SO('s_bike_1 s_bike_2 s_bike_3 s_bike_4 s_bike_5', G => LIVRE(G) && !(carr(G).fb && carr(G).fb.stage === 'pro')); // cinco anos de estrada não cabem num mandato, num trono nem numa temporada
SO('tn_tattoo_1 a_mochilao', G => LIVRE(G) && B.comum(G)); // "debaixo deste teto" é para quem mora debaixo dele de favor; quem tem mandato não some três dias de carona
SO('ya_cartao_1', G => LIVRE(G) && (G.fame || 0) < 30 && B.netWorth(G) / (G.cpi || 1) < 3e5); // primeiro cartão, com limite de estagiário
SO('pt_capivara', G => B.comum(G)); // no ponto de ônibus
SO('s_vereador_1 a_eleicao', G => !carr(G).pol); // quem está na urna não assiste à eleição pela janela
F._t = { tropeca, faz, EVS, OBRA, TROP, tira, caderno };
})();
