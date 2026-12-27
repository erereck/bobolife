/* BoboLife — Descoberta (prefixo de_): de tempos em tempos, uma linha do diário traz alguém da sua vida mexendo com uma coisa
   do jogo que você nunca abriu. Tocou na linha, abre direto. Não tocou, vira uma lembrança como outra qualquer.
   CARREGAR DEPOIS de diario.js e dos pacotes, antes de music.js.

   Regras: nenhum popup · no máximo uma a cada 4 anos · só o que nunca foi aberto, nesta vida ou em outra · quem ignora o mesmo
   convite em duas vidas não o vê mais · calado em ano de luto, na prisão, fora da Terra e em ano cheio ou comprido.

   Convite novo (um pacote pode trazer o seu): B.sys.descoberta.add({
     id: 'xx', de: ['acts', 'xx_menu'] (menu e id do item; em Carreira vale o ícone da carreira especial),
     tela: /^Título da tela$/ (abriu a tela por conta própria, o convite morre), ja: G => já usou nesta vida?,
     ok: G => 0 agora não · 1 pode · 2 combina com a fase · 3 é a hora,
     t: [G => frase ou nada, ...] })

   Estado: G.de = { y: ano do último, o: convite que ainda abre, l: [já feitos nesta vida], w: aviso pedido que esperou um ano comprido }
   Entre vidas: B.meta.de = { u_id: 1 já abriu, n_id: quantas vezes foi convidado, q_id: 1 a pessoa pediu para ser avisada (js/sys/novidades.js) } (chaves soltas: a nuvem junta dois aparelhos) */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on) return;
const DE = B.sys.descoberta = {};
const L = [], POR = {};
DE.add = c => { if (c && c.id && !POR[c.id]) { POR[c.id] = c; L.push(c); } };
DE.lista = L;

const FOLGA = 4, VEZES = 2;
const st = G => { if (!G.de || typeof G.de !== 'object') G.de = {}; if (!Array.isArray(G.de.l)) G.de.l = []; return G.de; };
const M = () => { if (!B.meta) return {}; if (!B.meta.de || typeof B.meta.de !== 'object') B.meta.de = {}; return B.meta.de; };
const marca = id => { const m = M(); if (m['q_' + id]) { m['q_' + id] = 0; m['u_' + id] = 1; return true; } if (m['u_' + id]) return false; m['u_' + id] = 1; return true; };
const grava = () => { if (B.saveMeta) B.saveMeta(); };
// "Me avise", na página Novidades: o pedido passa na frente de todos, vale para a próxima vida se nesta não der, e acaba quando o diário avisa ou a tela é aberta
DE.pedido = id => !!M()['q_' + id];
DE.pede = (id, sim) => { const m = M(); if (sim) m['q_' + id] = 1; else if (m['q_' + id]) m['q_' + id] = 0; grava(); };
const BILHETE = { dz: 'pintar um quadro', cx: 'ir ver o circo', hu: 'subir no palco do bar', tw: 'ir para a televisão', xp: 'viver uma grande aventura', iv: 'juntar duas coisas que não têm nada a ver', mn: 'fundar um país', kp: 'comprar o álbum da Copa', bt: 'descobrir o que andam contando de mim', gb: 'ler o gibi da minha vida' };
const lembrete = c => { const x = BILHETE[c.id] || 'experimentar uma coisa nova'; return B.pick([`📌 O bilhete preso na geladeira ficou amarelo: “${x}”. A data era hoje.`, `📌 Você achou no bolso um papel com a sua letra: “${x}, quando der”. Pelo visto, já dá.`, `📌 Alguém riscou o calendário da cozinha e escreveu em cima: “${x}”. Foi você, faz tempo.`]); };

// ---------- gente que aparece nas frases ----------
const SEU = ['mae', 'pai', 'avo', 'tio', 'irmao', 'primo', 'filho', 'neto', 'conjuge', 'cunhado', 'sobrinho'];
const UNICO = ['mae', 'pai', 'conjuge'];
const nome = p => !p ? '' : SEU.includes(p.rel) ? `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}${UNICO.includes(p.rel) ? '' : ' ' + B.first(p)}` : B.first(p);
const Nome = DE.nome = p => B.cap(nome(p)), De = p => SEU.includes(p.rel) ? B.gp(p, 'do ', 'da ') + nome(p) : 'de ' + nome(p);
const alguem = (rels, f) => { const v = B.npcs(rels).filter(p => !p.away && p.age >= 8 && (p.bond == null || p.bond >= 25) && (!f || f(p))); return v.length ? B.pick(v) : null; };
const com = (rels, fn, f) => { const p = alguem(rels, f); return p ? fn(p) : ''; };
const PERTO = ['mae', 'pai', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'neto', 'melhoramigo', 'pet', 'avo'];
const luto = (G, n = 0) => G.npcs.some(p => p && !p.alive && PERTO.includes(p.rel) && p.deathYear != null && G.year - p.deathYear <= n);
const id = G => G.me.age;
const entre = (G, a, b) => id(G) >= a && id(G) <= b;
const hab = (G, k) => (G.skills && G.skills[k]) || 0;
const tem = (G, v) => G.money >= B.price(v);
const semPar = G => !B.partner() && !(G.flags && G.flags.pq_viuvo != null && G.year - G.flags.pq_viuvo < 3);
const car = G => G.career || {};
const n = x => Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0;

// ---------- o item de verdade, com as condições do pacote ----------
const acha = c => {
  const G = B.G, [onde, k] = c.de; let v = [];
  try {
    if (/^[a-z]/.test(k)) { const d = (B.MENU[onde] || []).find(x => x.id === k); if (!d || (d.min != null && id(G) < d.min) || (d.max != null && id(G) > d.max) || (d.cond && !d.cond(G))) return null; v = [].concat(d.item(G)); }
    else v = B.sys.special.items().filter(x => x && x.icon === k);
  } catch (e) { return null; }
  return v.find(x => x && x.t && x.fn && !x.dis) || null;
};
DE.acha = i => POR[i] && acha(POR[i]);

// ======================================================================
// OS CONVITES
// Cada frase conta um pedaço de vida e para antes do convite. Quem quiser, toca.
// ======================================================================
DE.add({ id: 'ce', de: ['acts', 'ce_lab'], tela: /^(Laboratório|Mesa de invenções)$/, ja: G => !!(G.ce && (G.ce.p || (G.ce.l || []).some(x => !x.au))),
  ok: G => entre(G, 12, 17) ? (G.me.int >= 60 ? 3 : 2) : id(G) >= 60 ? 2 : id(G) <= 45 && G.me.int >= 70 ? 2 : 1,
  t: [
    () => com(['tio', 'avo', 'primo'], p => `🧪 ${Nome(p)} deixou um jaleco no seu quarto, com o seu nome bordado errado. No bolso tinha uma chave de fenda e um bilhete: “inventa”.`),
    () => '🧪 O liquidificador morreu às sete da noite. Às nove, você já tinha três ideias melhores que um liquidificador, e só uma delas pegava fogo.',
    () => com(['pai', 'avo', 'tio', 'mae'], p => `🧪 ${Nome(p)} esvaziou uma gaveta na sua frente: arame, mola, dois ímãs e um relógio sem ponteiro. “Vai que um dia você precisa.” Você já estava precisando.`),
    () => '🧪 Você passou a madrugada de chinelo na mão atrás de um pernilongo. De manhã, o guardanapo da cozinha tinha um desenho, com medidas.',
    G => id(G) >= 55 ? '🧪 Sobrou tempo, sobrou fio, e a cadeira da varanda continua sem rodinhas. Alguém precisa tomar uma providência.' : ''
  ] });

DE.add({ id: 'si', de: ['assets', 'si_bens'], tela: /^Um sítio para chamar de seu$/, ja: G => !!(G.si && ['dono', 'arr'].includes(G.si.tp)),
  ok: G => id(G) < 28 || !tem(G, 9000) ? 0 : id(G) >= 45 && tem(G, 60000) ? 3 : G.me.hap < 45 ? 3 : tem(G, 60000) ? 2 : 1,
  t: [
    () => '🌳 O corretor errou o número e passou quarenta minutos descrevendo uma porteira. Você não desligou.',
    () => '🌳 O seu manjericão deu três folhas. Você já está falando em hectare.',
    () => com(['amigo', 'melhoramigo', 'irmao', 'primo', 'cunhado'], p => `🌳 ${Nome(p)} voltou do feriado com um saco de limão, a bota suja e uma cara descansada que você nunca tinha visto ${B.gp(p, 'nele', 'nela')}.`),
    () => '🌳 No mural do mercado: “Vendo terra com jabuticabeira. Motivo: meus filhos”. Das tirinhas com o telefone, só faltava uma. Está no seu bolso.'
  ] });

const chegou = () => { const it = acha(POR.fu), m = it && /^Chegou: (.+)$/.exec(it.s || ''); return m ? m[1] : ''; };
DE.add({ id: 'fu', de: ['acts', 'fu_mundo'], tela: /^O mundo em /, ja: G => !!(G.fu && (G.fu.l || []).some(x => x && x[3])),
  ok: G => id(G) >= 9 && chegou() ? 3 : 0,
  t: [
    () => `🗞️ O jornal ficou aberto na mesa da cozinha com uma xícara em cima da notícia sobre ${chegou()}. Dá para ler em volta da mancha.`,
    () => `🗞️ Na padaria só existe um assunto: ${chegou()}. Metade é contra, metade é a favor, e ninguém leu a notícia até o fim.`,
    () => com(['avo', 'pai', 'mae', 'tio'], p => `🗞️ ${Nome(p)} leu em voz alta a notícia sobre ${chegou()}, dobrou o jornal e pediu para alguém explicar de novo, mais devagar.`, p => p.age >= 50)
  ] });

const caso = () => { const it = acha(POR.mq); return it ? String(it.t).replace(/^O mistério: /, '') : ''; };
DE.add({ id: 'mq', de: ['acts', 'mq_quadro'], ja: G => !!(G.mq && G.mq.c && G.mq.c.vi),
  ok: G => G.mq && G.mq.c && G.year - (G.mq.c.ua || 0) <= 6 && caso() ? 3 : 0,
  t: [
    () => `🔎 Na fila do pão, três pessoas explicaram ${caso()} para você. Eram três explicações diferentes, e a última culpava um cachorro.`,
    () => `🔎 Você comprou um quadro de cortiça para pendurar a conta de luz. A conta de luz perdeu o lugar para ${caso()}.`,
    () => `🔎 Às três da manhã você acendeu a luz e escreveu num papel: “${caso()}”. Embaixo, dois nomes e um ponto de interrogação.`
  ] });

DE.add({ id: 'cv', de: ['acts', 'cv_menu'], tela: /^Escola de samba$/, ja: G => !!(G.cv && (G.cv.on || n(G.cv.h))),
  ok: G => G.country !== 'BR' || !entre(G, 7, 85) ? 0 : hab(G, 'danca') >= 20 || hab(G, 'bateria') >= 15 || (G.flags && G.flags.cv_conv) ? 3 : entre(G, 7, 40) ? 2 : 1,
  t: [
    G => id(G) <= 13 ? '🎭 A costureira da rua pediu para medir a sua cabeça. Era para um chapéu de peixe. Estava faltando um peixe na ala das crianças.' : '',
    G => id(G) >= 14 ? '🎭 Às onze da noite, um surdo chamou e outro respondeu, lá do lado da quadra. O seu pé já sabia o que fazer. Você ficou olhando para ele.' : '',
    () => '🎭 Amanheceu na sua calçada uma pluma cor de laranja de um metro e meio. A quadra da escola de samba fica a quatro ruas e, pelo visto, está soltando pena.',
    G => id(G) >= 14 ? com(['irmao', 'amigo', 'melhoramigo', 'primo', 'tio', 'cunhado'], p => `🎭 ${Nome(p)} foi à quadra só para buscar uma encomenda. Voltou às quatro da manhã, sem a encomenda e com um cargo.`, p => p.age >= 16) : ''
  ] });

DE.add({ id: 'pq', de: ['people', 'pq'], tela: /^(Encontros|Paquera)$/, ja: G => !!(G.pq && (G.pq.nao || G.pq.cur || n(G.pq.c) || n(G.pq.k))),
  ok: G => !semPar(G) || (G.pq && G.pq.nao) ? 0 : entre(G, 14, 17) ? 2 : id(G) >= 60 ? 2 : id(G) >= 24 ? 3 : id(G) >= 18 ? 2 : 0,
  t: [
    G => id(G) <= 17 ? '💌 Caiu um bilhete de dentro do seu caderno. A letra é de outra pessoa, e tem um sorvete desenhado no canto.' : '',
    G => id(G) <= 17 ? '💌 Alguém da outra turma perguntou o seu nome para três pessoas. As três vieram te contar, correndo.' : '',
    G => id(G) >= 20 ? '🌙 O garçom de sempre tirou o segundo copo da mesa antes de você sentar. Depois pensou melhor e deixou ali.' : '',
    G => id(G) >= 20 ? com(['tio', 'mae', 'avo', 'irmao'], p => `🌙 ${Nome(p)} fez uma lista de gente solteira do bairro, com nota e observação. Você está nela, com oito e meio.`, p => p.age >= 18) : '',
    G => id(G) >= 60 ? '🌙 No bingo, perguntaram se a cadeira do seu lado tinha dono. Você olhou para a cadeira e precisou pensar.' : ''
  ] });

const foiSe = G => G.npcs.filter(p => p && !p.alive && ['avo', 'tio', 'pai', 'mae'].includes(p.rel) && G.year - p.deathYear >= 1 && G.year - p.deathYear <= 3)[0] || null;
DE.add({ id: 'ar', de: ['people', 'ar'], tela: /^Árvore da família$/, rei: 1, ja: () => false,
  ok: G => foiSe(G) ? 3 : entre(G, 7, 13) ? 2 : id(G) >= 50 ? 2 : 1,
  t: [
    () => com(['avo'], p => `🌳 ${Nome(p)} abriu a caixa de sapato das fotos e foi dando nome a cada pessoa. Num homem de bigode, parou. “Esse a gente pula.”`),
    G => { const p = foiSe(G); return p ? `🌳 No meio das coisas ${De(p)} apareceu uma foto com nove pessoas. Atrás dela, cinco nomes e um “não lembro”.` : ''; },
    G => id(G) <= 13 ? '🌳 A escola pediu para desenhar a árvore da família. A sua ficou com quatro nomes e onze pontos de interrogação.' : '',
    G => id(G) >= 18 ? '🌳 Um primo que você não sabia que tinha ligou para perguntar da saúde de uma tia que você também não sabia que tinha.' : ''
  ] });

const daVez = () => { const it = acha(POR.vs), m = it && /^A moda do ano é (.+)$/.exec(it.s || ''); return m ? m[1] : ''; };
DE.add({ id: 'vs', de: ['acts', 'vs_espelho'], tela: /^Espelho$/, ja: G => !!(G.vs && G.vs.u),
  ok: G => id(G) < 10 ? 0 : daVez() ? 3 : entre(G, 12, 17) ? 2 : 1,
  t: [
    () => { const m = daVez(); return m ? `🪞 A moda do ano é ${m}. Você achou ridículo nas primeiras seis pessoas. Na sétima, perguntou onde vendia.` : ''; },
    () => com(['mae', 'irmao', 'conjuge', 'amigo', 'melhoramigo', 'filho'], p => `🪞 ${Nome(p)} olhou para o seu cabelo, abriu a boca, fechou e foi lavar uma louça que já estava limpa.`, p => p.age >= 14),
    () => '🪞 Abriu um salão na esquina. Quem senta para aparar a franja levanta sabendo da vida de três famílias.',
    G => id(G) >= 40 ? '🪞 Você achou uma foto sua de quinze anos atrás. O corte é o mesmo. Até a foto parecia cansada dele.' : ''
  ] });

DE.add({ id: 'ln', de: ['me', 'ln'], tela: /^Álbum de lendas$/, rei: 1, ja: () => false,
  ok: G => id(G) < 9 ? 0 : B.sys.lendas && B.sys.lendas.total && B.sys.lendas.total() > 0 ? 2 : 1,
  t: [
    () => B.sys.lendas.total() > 0 ? '🎴 No fundo de uma gaveta tinha um álbum de sessenta figurinhas, sem nome na capa. Quase todo vazio. Quase.' : '',
    () => '🎴 O dono da banca jura que existe um álbum só de coisas que quase nunca acontecem. Ele mesmo tem uma: o dia em que o troco deu certo.'
  ] });

DE.add({ id: 'mu', de: ['career', '🎤'], tela: /^(Música|Carreira mirim|Carreira musical)/, ja: G => !!(car(G).music || (G.mu && (n(G.mu.s) || G.mu.q))),
  ok: G => id(G) < 7 || id(G) > 70 ? 0 : hab(G, 'canto') >= 15 || hab(G, 'violao') >= 15 || hab(G, 'piano') >= 15 ? 3 : entre(G, 14, 32) ? 2 : 1,
  t: [
    G => id(G) >= 12 ? '🎤 O vizinho bateu na parede. Você parou de cantar. Ele bateu de novo, e era para continuar.' : '',
    G => id(G) >= 14 ? '🎤 Você rimou “saudade” com “validade” no verso de um boleto. O boleto venceu faz um mês, e você não consegue jogar fora.' : '',
    () => com(['irmao', 'mae', 'conjuge', 'filho', 'primo'], p => `🎤 ${Nome(p)} gravou você cantando no chuveiro e mandou para a família inteira. Agora tem visita chegando na hora do seu banho.`),
    G => id(G) <= 13 ? '🎤 Você cantou o anúncio do supermercado inteiro, com os preços. A fila do caixa aplaudiu de pé, até porque já estava de pé.' : ''
  ] });

DE.add({ id: 'cn', de: ['career', '🎬'], tela: /^Atuação/, ja: G => !!(car(G).act || G.cn),
  ok: G => id(G) < 8 || id(G) > 80 ? 0 : hab(G, 'atuacao') >= 12 ? 3 : entre(G, 8, 30) || id(G) >= 60 ? 2 : 1,
  t: [
    G => entre(G, 8, 16) ? com(['mae', 'pai', 'avo'], p => `🎬 Você fingiu dor de barriga para faltar à aula. Quando ${nome(p)} apareceu com a chave do carro e um cobertor, você já estava com pena de si.`) : '',
    () => '🎬 Estavam gravando novela na sua rua e faltou alguém para passar no fundo com um pão. Olharam para você. Olharam para o pão.',
    () => '🎬 Colaram um cartaz no poste: “Procura-se elenco”. Embaixo, escrito à mão: “sério, qualquer pessoa”.',
    G => id(G) >= 58 ? `🎬 Na fila do banco, uma moça de prancheta disse que você tem cara de ${B.g('avô', 'avó')} de novela e já foi pedindo desculpa. Você perguntou quanto paga.` : ''
  ] });

DE.add({ id: 'ft', de: ['career', '⚽'], tela: /^Futebol/, ja: G => !!car(G).fb,
  ok: G => !entre(G, 10, 16) ? 0 : hab(G, 'futebol') >= 10 || id(G) <= 12 ? 3 : 2,
  t: [
    () => '⚽ Você chutou a bola por cima de um muro. O dono do muro devolveu a bola e, junto, um papel com o endereço de uma peneira.',
    () => com(['pai', 'mae', 'avo', 'tio', 'irmao'], p => `⚽ ${Nome(p)} viu você jogar sozinh${B.o()} com uma meia enrolada no corredor e ficou em silêncio até a janta. Depois disse: “domingo tem peneira”.`, p => p.age >= 18),
    () => '⚽ Na hora de escolher os times, a rua brigou por você. A discussão durou mais que o jogo.'
  ] });

DE.add({ id: 'pl', de: ['career', '🏛️'], tela: /^Política/, ja: G => !!(car(G).pol || G.pl),
  ok: G => !entre(G, 20, 72) ? 0 : G.karma >= 70 || (G.fame || 0) >= 40 ? 2 : 1,
  t: [
    () => '🏛️ O buraco da sua rua fez um ano. Os vizinhos levaram bolo, cantaram parabéns e perguntaram quem ia resolver. Todo mundo olhou para você.',
    () => '🏛️ Você foi à reunião de bairro só para ouvir. Saiu com onze assinaturas, uma promessa e a garrafa térmica de alguém.',
    () => '🏛️ Deixaram um santinho embaixo da sua porta com o lugar do rosto recortado. Você experimentou, na frente do espelho. Serviu.'
  ] });

DE.add({ id: 'ob', de: ['career', '🏅'], tela: /^(Atleta|Escolher um esporte|Esporte|Depois do esporte)$/, ja: G => !!(G.ob && (G.ob.c || G.ob.ex || G.ob.pos || n(G.ob.jg))),
  ok: G => id(G) < 7 || id(G) > 60 ? 0 : G.year % 4 === 0 && entre(G, 8, 26) ? 3 : entre(G, 7, 16) ? 2 : 1,
  t: [
    G => G.year % 4 === 0 ? '🏅 Você viu uma final das Olimpíadas às três da manhã, de cobertor, torcendo por alguém que nem conhecia. No dia seguinte, subiu a escada de dois em dois degraus.' : '',
    () => '🏅 Às cinco da manhã tem uma luz acesa no ginásio do bairro. Na porta, alguém de apito na mão olha a rua, conferindo quem falta.',
    G => id(G) <= 16 ? '🏅 Na educação física, pediram para você fazer aquilo de novo. Você não sabia o que tinha feito. Fez igual.' : '',
    G => id(G) >= 40 ? '🏅 Na pracinha, um senhor de oitenta anos ganhou de você no xadrez em onze lances e perguntou, sério, se você já tinha pensado nas Olimpíadas.' : ''
  ] });

DE.add({ id: 'oc', de: ['career', 'oc_dia'], tela: /^Um dia de serviço$/, ja: G => !!(G.oc && (G.oc.p || []).some(p => p && p.m)),
  ok: G => G.job && (G.job.years || 0) >= 1 && acha(POR.oc) && /^Um dia/.test(acha(POR.oc).t) ? 2 : 0,
  t: [
    () => '🧰 Perguntaram de você no serviço, pelo nome. Disseram que era coisa rápida. Trouxeram cadeira.',
    () => '🧰 Em casa, perguntaram como foi o trabalho. Você disse “normal” e ficou com a impressão de que tinha pulado a melhor parte.',
    () => com(['chefe', 'colega'], p => `🧰 ${B.first(p)} contou no café um caso do serviço que tinha acontecido com você. Na versão contada, era bem melhor.`)
  ] });

DE.add({ id: 'em', de: ['career', '🏪'], tela: /^(Negócios|Empreender)$/, ja: G => !!(n(G.biz) || G.em),
  ok: G => !entre(G, 22, 68) || !tem(G, 25000) ? 0 : hab(G, 'culinaria') >= 25 ? 3 : 2,
  t: [
    G => hab(G, 'culinaria') >= 10 ? com(['amigo', 'melhoramigo', 'irmao', 'cunhado', 'primo', 'tio'], p => `🏪 ${Nome(p)} comeu o seu pastel, pagou e ficou esperando o troco. Só então lembrou que estava na sua cozinha.`) : '',
    () => '🏪 Você passou o domingo escolhendo a cor da fachada de uma loja que não existe. Ficou entre mostarda e mostarda-escuro.',
    () => '🏪 A loja da esquina fechou. No vidro empoeirado, alguém escreveu com o dedo um letreiro com o seu nome. Foi você, voltando do mercado.'
  ] });

DE.add({ id: 'lv', de: ['acts', 'lv_menu'], tela: /^Escrever$/, rei: 1, ja: G => !!(G.lv && (G.lv.w || n(G.lv.b))),
  ok: G => id(G) < 13 ? 0 : hab(G, 'escrita') >= 12 || id(G) >= 62 ? 3 : id(G) <= 30 ? 2 : 1,
  t: [
    () => '✍️ Você foi escrever um bilhete reclamando do barulho. Quando viu, o bilhete tinha três capítulos e um vilão.',
    G => id(G) <= 17 ? '✍️ A professora devolveu a sua redação com um dez e uma pergunta a lápis: “e depois?”' : '',
    G => id(G) >= 50 ? com(['neto', 'filho', 'amigo', 'melhoramigo', 'sobrinho'], p => `✍️ ${Nome(p)} disse que a sua vida dava um livro. Você perguntou de quantas páginas. Era só modo de falar, mas já era tarde.`) : ''
  ] });

DE.add({ id: 'vo', de: ['acts', 'vo_menu'], tela: /^Voluntariado$/, ja: G => !!(G.vo && (G.vo.c || G.vo.sg)),
  ok: G => id(G) < 14 ? 0 : G.karma >= 65 || G.me.hap < 35 || (G.flags && G.flags.retired) ? 3 : 1,
  t: [
    () => '🤲 O abrigo de animais publicou a foto de um cachorro com a legenda “não morde, só julga”. Faz quatro meses que ele julga quem passa.',
    () => '🤲 Seis pessoas limpavam a praça. Tinha uma sétima vassoura encostada na árvore. Ninguém disse nada, nem a vassoura.',
    G => id(G) >= 18 ? '🤲 O pessoal do sopão pediu uma panela emprestada. Devolveram lavada, com um bilhete: “a panela trabalhou bem. E você?”' : ''
  ] });

DE.add({ id: 'tb', de: ['career', 'tube'], tela: /^BoboTube$/, ja: G => !!G.tube,
  ok: G => entre(G, 13, 28) ? 2 : entre(G, 29, 70) ? 1 : 0,
  t: [
    () => com(['irmao', 'primo', 'filho', 'neto', 'amigo', 'melhoramigo'], p => `📹 ${Nome(p)} filmou você tentando abrir um pote de palmito. Quarenta segundos. O grupo da família pediu a parte dois.`, B.perto),
    () => `📹 Você explicou em voz alta como se descasca uma manga, sozinh${B.o()} na cozinha, olhando para a torradeira. No fim, agradeceu a audiência.`
  ] });

DE.add({ id: 'cz', de: ['acts', 'cz_menu'], tela: /^Cozinha$/, ja: G => !!(G.cz && (n(G.cz.c) || n(G.cz.rep))),
  ok: G => id(G) < 9 ? 0 : B.npcs('avo').length ? 3 : 1,
  t: [
    () => com(['avo', 'mae'], p => `🍳 ${Nome(p)} passou para o papel a receita do pudim. No lugar da quantidade de açúcar está escrito “você vai sentir”.`),
    G => id(G) < 18 ? '' : G.flags.s_masterbobo ? '🍳 O júri provou o seu prato. A sua família quer saber por que, em casa, é sempre macarrão.' : '🍳 O seu fogão tem quatro bocas. Três delas nunca foram apresentadas ao fogo.'
  ] });

DE.add({ id: 'cs', de: ['acts', 'cs_cursos'], tela: /^Cursos$/, ja: G => !!(G.cs && (G.cs.cur || n(G.cs.certs) || n(G.cs.done))),
  ok: G => !entre(G, 14, 60) ? 0 : G.job || id(G) > 35 ? 1 : 2,
  t: [
    G => G.country === 'BR' ? '🎓 Um turista pediu informação em inglês. Você respondeu em português, bem devagar e bem alto. Ele agradeceu e foi para o lado errado.' : '',
    G => id(G) >= 18 ? '🎓 O eletricista cobrou caro, olhou o fio por dez segundos e disse “ah”. Você ficou o resto do dia querendo saber dizer “ah” daquele jeito.' : ''
  ] });

DE.add({ id: 'hm', de: ['assets', 'hm_casa'], tela: /^Minha casa$/, ja: () => false,
  ok: G => { const w = B.sys.home && B.sys.home.where ? B.sys.home.where(G) : ''; return id(G) >= 18 && (w === 'casa' || w === 'aluguel') ? 2 : 0; },
  t: [
    () => '🏡 A sua sala tem três cadeiras, e as três são de praia. A visita elogiou a brisa.',
    () => '🏡 O vizinho do lado veio se apresentar. Pelo barulho das madrugadas, você imaginava alguém maior, ou uma boiada.',
    () => com(['mae', 'pai', 'irmao', 'avo'], p => `🏡 ${Nome(p)} visitou a sua casa, passou o dedo na estante e guardou o dedo no bolso, sem comentar.`, p => p.age >= 16)
  ] });

DE.add({ id: 'bb', de: ['career', '📺'], tela: /^Bobo Brother/, ja: G => !!(G.flags && (G.flags.bbbYear || G.flags.bbbWin)) || !!(G.rb && (G.rb.s || n(G.rb.h))),
  ok: G => entre(G, 18, 45) ? 1 : 0,
  t: [
    () => '📺 Você passou o jantar falando de lado, para a câmera. Não tinha câmera. Tinha um filtro de barro.',
    () => com(['irmao', 'conjuge', 'amigo', 'melhoramigo', 'mae'], p => `📺 ${Nome(p)} disse que você discutiu por causa da louça como quem quer ir para a final. Você perguntou se tinha dado audiência.`)
  ] });

// quem conta a vida mora nos Ajustes, onde ninguém passa por acaso
DE.add({ id: 'nr', de: ['cfg', 'nr_cfg'], tela: /^Quem conta a sua vida$/, ja: () => !!(B.meta && B.meta.settings && B.meta.settings.nr),
  ok: G => (B.sys.narrador && id(G) >= 9 ? 1 : 0),
  t: [
    () => com(['avo'], p => `🗣️ ${Nome(p)} contou o seu ano para as visitas. Na versão de lá, você era ${B.g('mais alto, mais corajoso', 'mais alta, mais corajosa')} e tinha comido tudo.`),
    () => '🗣️ No meio da tarde, você se pegou narrando a própria vida em voz de locutor. Foi gol, e era só o lixo entrando na lixeira.',
    () => '🗣️ A vizinha da janela resumiu o seu ano para a rua inteira. Ficou melhor do que o original.'
  ] });

// ======================================================================
// QUANDO
// ======================================================================
const linhaViva = G => { const i = G.de && G.de.o; if (!i) return null; for (let k = G.log.length - 1; k >= 0 && k >= G.log.length - 4; k--) { const it = G.log[k].items.find(x => x && x.k === 'c'); if (it) return it; } return null; };
const apaga = G => { const it = linhaViva(G); if (it) delete it.k; if (G.de) delete G.de.o; };
// anota o que esta vida já usou por conta própria: vale para as próximas
const confere = G => { let mudou = false; for (const c of L) { if (M()['u_' + c.id]) continue; try { if (c.ja && c.ja(G) && marca(c.id)) mudou = true; } catch (e) { } } if (mudou) grava(); };
const real = G => !!(G.royal && G.royal.st !== 'deposto');
const quieto = G => !!(G.dead || G.prison || (B.away && B.away()) || id(G) < 7 || id(G) > 92 || (G.rs && G.rs.in) || luto(G) || (B.anoCheio && B.anoCheio(G)) || G._queue.length > 2);
// o jogo mostra o ano a partir do topo: em ano comprido, a última linha nasce fora da tela
const cabe = G => { const b = G.log[G.log.length - 1]; return !!b && b.items.reduce((a, x) => a + 6 + 23 * Math.ceil(String((x.h || '') + (x.t || '')).length / 40), 0) <= 260; };
// quem pode aparecer agora: [convite, nota]
DE.candidatos = (G = B.G) => {
  const s = st(G), m = M(), out = [];
  for (const c of L) {
    if (m['q_' + c.id]) continue; // este sai pela promessa
    if (s.l.includes(c.id) || m['u_' + c.id] || (m['n_' + c.id] || 0) >= VEZES || (real(G) && !c.rei)) continue;
    try { const v = c.ok(G); if (v > 0 && !(c.ja && c.ja(G)) && acha(c)) out.push([c, v]); } catch (e) { console.error('convite', c.id, e); }
  }
  return out;
};
const frase = (c, G) => {
  const T = c.t.map(f => { try { return f(G) || ''; } catch (e) { console.error('convite', c.id, e); return ''; } }), I = T.map((x, i) => i).filter(i => T[i]);
  return I.length ? T[B.fresco ? B.fresco('de_' + c.id, I) : B.pick(I)] : '';
};
DE.convida = (G, c) => {
  const t = DE.pedido(c.id) ? lembrete(c) : frase(c, G); if (!t) return false;
  const s = st(G); apaga(G);
  B.log(t);
  const b = G.log[G.log.length - 1], it = b && b.items[b.items.length - 1]; if (!it || it.t !== t) return false;
  it.k = 'c'; s.y = G.year; s.o = c.id; if (!s.l.includes(c.id)) s.l.push(c.id);
  const m = M(); m['n_' + c.id] = (m['n_' + c.id] || 0) + 1; if (m['q_' + c.id]) m['q_' + c.id] = 0; grava();
  return true;
};
const NOVO = id => (/^(or|ni|oh|tk|nn)$/.test(id) ? 9 : /^(bj|kr|ud|bc|td|mr|fj|hz|af|qz)$/.test(id) ? 2 : 1); // o que chegou na versão 17 passa na frente, e o da 16 logo atrás: quem já conhece o jogo encontra o que é novo
const SORTE = [0, 0.1, 0.35, 0.75]; // espera a hora certa em vez de cumprir tabela
// o aviso pedido em Novidades é promessa: sai no ano em que a porta abre. Ano comprido (a linha nasceria fora da tela) adia uma vez só, e a Copa não espera
const promessa = (G, s) => {
  if (G.prison || (B.away && B.away()) || (G.rs && G.rs.in) || luto(G)) return false;
  const c = L.find(x => DE.pedido(x.id) && acha(x)); if (!c) return false;
  if (!cabe(G) && c.id !== 'kp' && s.w !== c.id) { s.w = c.id; return false; }
  delete s.w; return DE.convida(G, c);
};
B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(G);
  if (s.o && G.year - s.y >= 2) apaga(G);
  if (id(G) % 6 === 0) confere(G);
  if (promessa(G, s) || quieto(G) || !cabe(G)) return;
  if (s.y != null && G.year - s.y < FOLGA) return;
  const C = DE.candidatos(G); if (!C.length) return;
  const topo = Math.max(...C.map(x => x[1])); if (!B.chance(SORTE[topo])) return;
  let P = C;
  while (P.length) { const x = B.pickW(P, y => y[1] ** 3 * NOVO(y[0].id)); if (DE.convida(G, x[0])) return; P = P.filter(y => y !== x); }
}, 1001); // depois de o diário fechar o ano: é a última linha
B.on('death', G => { if (G) { confere(G); apaga(G); } }, 90);

// ======================================================================
// A LINHA QUE SE TOCA
// ======================================================================
const D = B.diario;
if (D && D.cls) { const cls0 = D.cls; D.cls = (its, i) => (its[i].k === 'c' ? ' de-l' : cls0(its, i)); }
const UI = () => B.ui;
DE.abre = () => {
  const G = B.G, c = G && G.de && POR[G.de.o]; if (!c || G.dead) return false;
  const it = G.prison || (B.away && B.away()) ? null : acha(c); let v = null;
  // a folha que o item abriria é guardada (uns chamam push, outros open) e aberta no fim. Quem põe a própria tela na página, como “Viver um dia”, já abriu
  const filhos = () => (typeof document !== 'undefined' && document.body && document.body.children ? document.body.children.length : 0) || 0; let so = false;
  if (it) { const u = UI(), p0 = u.push, o0 = u.open, n0 = filhos(), m0 = !!(u.modalOpen && u.modalOpen()); u.push = u.open = x => { v = x; }; try { it.fn(); } finally { u.push = p0; u.open = o0; } so = !v && (filhos() > n0 || (!m0 && !!(u.modalOpen && u.modalOpen()))); }
  if (so) { if (marca(c.id)) grava(); return true; }
  if (!v) { apaga(G); if (UI().toast) UI().toast('A vida andou, e isso ficou para trás.', '🍃'); return false; }
  if (marca(c.id)) grava();
  UI().open(v); return true;
};
if (typeof document !== 'undefined' && document.addEventListener && document.getElementById) {
  // abriu por conta própria, em qualquer vida: o convite não faz mais sentido
  const viu = () => { if (!B.G || B.G.dead) return; const h = document.getElementById('sheetTitle'), t = h && h.textContent; if (!t) return; for (const c of L) if (c.tela && c.tela.test(t)) { if (marca(c.id)) grava(); return; } };
  const liga = () => {
    const u = B.ui, log = document.getElementById('log'); if (!u || !log || !log.addEventListener || u._de) return; u._de = 1;
    for (const k of ['push', 'open']) { const f = u[k]; if (typeof f === 'function') u[k] = function () { const r = f.apply(this, arguments); try { viu(); } catch (e) { } return r; }; }
    const toca = ev => { const b = ev.target && ev.target.closest && ev.target.closest('.de-l'); if (!b || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); if (B.sfx) B.sfx('tap'); if (!DE.abre()) { b.classList.remove('de-l'); b.removeAttribute('role'); b.removeAttribute('tabindex'); } };
    log.addEventListener('click', toca); log.addEventListener('keydown', toca);
    // o diário é redesenhado por js/ui.js; aqui só entra o que o leitor de tela e o teclado precisam
    const veste = () => log.querySelectorAll('.de-l:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(veste).observe(log, { childList: true, subtree: true });
    veste();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
}
if (B.css) B.css(`
.li.de-l{margin:8px 0 6px;padding:10px 34px 10px 12px;min-height:48px;border:1.5px dashed var(--sun-d);border-radius:14px;background:color-mix(in srgb,var(--sun) 12%,transparent);cursor:pointer;-webkit-tap-highlight-color:transparent}
.li.de-l::before{display:none}
.li.de-l::after{content:'';position:absolute;right:15px;top:50%;width:8px;height:8px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:translateY(-50%) rotate(45deg)}
.li.de-l:active{transform:scale(.985)}
.li.de-l:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
`);
})();
