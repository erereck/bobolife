/* BoboLife — Adolescência: a turma (prefixo ig_, estado G.ig)
   1. Entre 12 e 14 anos os amigos que você já tem viram uma turma, com lugar, código e um papel para cada um. É a MESMA turma de
      amizades.js (G.am): aqui ela nasce mais cedo e ganha história. Nada de elenco paralelo.
   2. Um ou dois arcos por adolescência (js/sys/adolescencia_arcos.js): abertura com escolha, um ano no meio, fim com escolha.
      Cada fim deixa uma piada interna, um objeto e um eco que volta décadas depois.
   3. A lata (js/sys/adolescencia_lata.js): aos 15 cada um põe uma coisa e uma frase. Abre uns 30 anos depois, com quem sobrou.
   4. Reencontros de 20 e 40 anos de turma, com o que a vida fez de cada um.
   CARREGAR depois de amizades.js, escola.js, destiny.js, festas.js e diario.js; antes de music.js. Em seguida: _arcos e _lata.

   Popups: o pacote roda na ordem 88, antes do sorteio (90) e do destino (89). No ano em que põe uma cena na fila, a cena OCUPA uma
   vaga do sorteio (G.yr.igCap = quantos popups comuns ainda cabem). O total do ano não sobe.

   G.ig = { lu lugar · cod código · pp { id: papel } · y ano · a idade
            arc { k, st 1, y, du anos até o fim, r caminho, p [ids a, b, c], d {extras} } arco em andamento
            done [[k, fim, y0, y1, [ids], {extras}, 1 se o eco já saiu]] · pv { k: ano ou [ano, ...] } primeiras vezes
            cap { ... } ver adolescencia_lata.js · ec { k: ano } ecos avulsos que já saíram · ey ano do último eco · vi visitas ao lugar
            tr id de quem votou na outra chapa · trv 1 se já confessou } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on || !B.sys || !B.sys.amizades) return;
const IG = B.sys.adolescencia = {};
const AM = B.sys.amizades;
const UI = () => B.ui;

// ======================================================================
// ESTADO E GENTE
// ======================================================================
const st = (G = B.G) => {
  let s = G.ig; if (!s || typeof s !== 'object') s = G.ig = {};
  for (const k of ['pp', 'pv', 'ec']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  if (!Array.isArray(s.done)) s.done = [];
  return s;
};
const tem = (G = B.G) => !!(G && G.ig && G.ig.lu && G.am && G.am.nm);
const id = G => G.me.age;
const S = (k, d) => B.stat(k, d);
const vivo = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const real = G => !!G.royal;
const palacio = G => real(G) && !(G.es && G.es.pub);
const br = G => (G.am && G.am.ct ? G.am.ct : G.country) === 'BR';
const escola = G => !!G.edu && ['fund', 'medio', 'tecnico'].includes(G.edu.stage) && !palacio(G);
const AMIG = ['amigo', 'melhoramigo'], PAR = ['namorado', 'noivo', 'conjuge'], SUMIU = ['conhecido', 'colega'];
const acha = i => (i ? B.npc(i) : null) || null;
const daTurma = p => !!p && p.alive && (AMIG.includes(p.rel) || PAR.includes(p.rel));
const gente = () => AM.membros().filter(daTurma);
const longe = p => !!(p && B.G.am && B.G.am.lg && B.G.am.lg[p.id]);
const euLonge = G => !!(G.am && G.am.cid && (G.country !== G.am.ct || G.city !== G.am.cid));
const perto = () => gente().filter(p => !longe(p));
const RESP = ['mae', 'pai', 'padrasto'];
const resp = G => {
  const f = r => G.npcs.filter(p => p && p.alive && !p.away && r.includes(p.rel) && p.age >= 18);
  const c = f(RESP); if (c.length) return c.sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  return f(['avo'])[0] || f(['tio', 'irmao'])[0] || null;
};
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const ext = n => (n < 20 ? NUM[n] || String(n) : n < 100 ? DEZ[Math.floor(n / 10)] + (n % 10 ? ' e ' + NUM[n % 10] : '') : String(n));
const lista = a => (a.length <= 1 ? a[0] || '' : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);

// ======================================================================
// O LUGAR · O CÓDIGO · OS PAPÉIS
// ======================================================================
// a: artigo · n: nome · nm: nomes possíveis da turma [m, f] · q: quem reclama · es: onde enterrar a lata · ar: onde fica a árvore
// dep: o que virou, décadas depois · br: só no Brasil
const LU = IG.LU = {
  farm: { a: 'a', n: 'calçada da farmácia', nm: [['Plantão da Farmácia'], ['Os Genéricos', 'As Genéricas']], q: 'O farmacêutico já varre em volta de vocês, sem pedir licença.', es: 'atrás do vaso de cimento', dep: 'A farmácia virou outra farmácia. É a sexta da rua. A calçada, pelo menos, é a mesma.' },
  muro: { a: 'o', n: 'muro da rua de trás', nm: [['Os do Muro', 'As do Muro'], ['Patrimônio do Muro']], q: 'A dona do muro abre a janela todo dia às seis, conta vocês e fecha.', es: 'no pé do muro, do lado que ninguém vê', ar: 'do lado do muro', dep: 'Levantaram o muro em dois metros. Acabou o banco de graça. A turma foi ver e ficou olhando para cima, que nem turista.' },
  bus: { a: 'o', n: 'fundo do ônibus', nm: [['Fundo do 312'], ['Os do Ponto Final', 'As do Ponto Final']], q: 'O motorista já espera a última pessoa da turma antes de fechar a porta.', es: 'no canteiro do ponto final', ar: 'no ponto final do ônibus', dep: 'O ônibus novo tem tomada, ar-condicionado e nenhum banco no fundo. A turma sentou no meio, como quem visita.' },
  esc: { a: 'a', n: 'escadaria da biblioteca', nm: [['Os do Terceiro Degrau', 'As do Terceiro Degrau'], ['Silêncio, Por Favor']], q: 'A bibliotecária saiu para pedir silêncio, ouviu a história até o fim e voltou para dentro.', es: 'debaixo do terceiro degrau, onde falta um tijolo', dep: 'Puseram rampa e corrimão na escadaria. Aos 15 anos a turma teria feito um protesto. Agora fez uma fila.' },
  arq: { a: 'a', n: 'arquibancada do campinho', nm: [['Reservas dos Reservas'], ['Torcida de Ninguém']], q: 'O time da casa já pediu para vocês torcerem ou irem embora.', es: 'debaixo da arquibancada, atrás da segunda coluna', ar: 'atrás do campinho', dep: 'Cimentaram o campinho. Sobrou um pedaço de arquibancada virado para um estacionamento. Tem gente que ainda senta para ver carro manobrar.' },
  pad: { a: 'a', n: 'porta da padaria', br: 1, nm: [['Pão Dormido'], ['Fornada das Seis']], q: 'A moça do caixa já separa os pães queimados para vocês.', es: 'no canteiro da frente, do lado do hidrômetro', dep: 'A padaria virou uma loja de pão que não vende pão francês. Alguém da turma perguntou por quê. Responderam “conceito”.' },
  ponto: { a: 'o', n: 'ponto de ônibus desativado', nm: [['Linha Extinta'], ['Última Parada']], q: 'De vez em quando alguém de fora senta junto e pergunta que ônibus passa ali. Nenhum, desde antes de vocês nascerem.', es: 'atrás da placa torta', dep: 'O ponto desativado voltou a funcionar. Passa um ônibus a cada vinte minutos. A turma achou um absurdo.' },
  sofa: { a: 'o', n: 'sofá do terreno baldio', nm: [['Os do Sofá', 'As do Sofá'], ['Três Lugares']], q: 'Alguém jogou o sofá fora e a turma adotou. O dono pediu de volta, viu o estado e desistiu.', es: 'no terreno baldio, embaixo de onde fica o sofá', ar: 'no terreno baldio', dep: 'No terreno baldio subiu um prédio de doze andares. Pela conta da turma, o sofá ficaria na portaria.' },
  lava: { a: 'a', n: 'lavanderia da esquina', nm: [['Centrifugação'], ['Roupa Suja']], q: 'A dona deixa vocês ficarem se ninguém subir nas máquinas. Alguém sempre sobe.', es: 'no canteiro dos fundos', ar: 'na porta da lavanderia', dep: 'A lavanderia virou clínica do sono. Faz sentido: todo mundo já dormia lá.' },
  cor: { a: 'o', n: 'coreto da praça', br: 1, nm: [['Os do Coreto', 'As do Coreto'], ['Retreta']], q: 'O aposentado do dominó avisou que o coreto é dele das quatro às seis.', es: 'debaixo do assoalho do coreto', ar: 'do lado do coreto', dep: 'Reformaram o coreto e puseram uma placa: “Proibido subir”. A turma tirou uma foto com a placa. De cima do coreto.' },
  carr: { a: 'a', n: 'fila dos carrinhos do mercado', nm: [['Carrinho Torto'], ['Volume Único']], q: 'O segurança do mercado pede para vocês circularem. Vocês circulam e voltam.', es: 'no canteiro do estacionamento', ar: 'no estacionamento do mercado', dep: 'O mercado trocou os carrinhos por uns de roda boa, que andam reto. Perdeu a graça.' },
  caixa: { a: 'a', n: 'sombra da caixa-d’água', nm: [['Pressão Baixa'], ['Bairro Alto']], q: 'O vigia da caixa-d’água conta as próprias histórias. Vocês já sabem todas e pedem bis.', es: 'atrás do registro enferrujado', ar: 'do lado da caixa-d’água', dep: 'Pintaram a caixa-d’água de azul-claro. Dá para ver da estrada. Quem é da turma buzina quando passa.' }
};
// n: como se fala dele · t: a escolha · s: o que quer dizer · r: a estreia · ad: usado na vida adulta · ca: no seu casamento · lu: na morte de {p}
const COD = IG.COD = {
  toque: { n: 'os três toques, pausa, mais um', t: 'Três toques na campainha, pausa, mais um', s: 'desce agora', r: 'Testaram na campainha {de b}. Desceu o avô, de pijama, e perguntou qual era a emergência.',
    ad: 'Tocaram a sua campainha às onze da noite: três toques, pausa, mais um. Era {a}, com uma pizza e nenhum motivo.',
    ca: 'No meio da cerimônia, alguém bateu três vezes no banco de madeira, parou e bateu mais uma. Você respondeu com o pé, sem virar para trás.',
    lu: 'Na volta do enterro {de p}, {a} tocou a campainha da casa {dele p}: três toques, pausa, mais um. Vocês esperaram na calçada o tempo de alguém descer.' },
  assob: { n: 'o assobio de duas notas', t: 'Um assobio de duas notas, a segunda desafinada', s: 'estou aqui', r: '{b} não sabe assobiar. Faz bico e fala “fiu, fiu”. Ficou valendo também.',
    ad: 'No corredor dos congelados, alguém assobiou duas notas, a segunda desafinada. Você virou antes de pensar. Era {a}, com um carrinho cheio de lasanha.',
    ca: 'Na hora do “aceito”, veio lá do fundo um “fiu, fiu” falado. Você nem precisou virar para saber quem era.',
    lu: 'No enterro {de p}, {a} assobiou as duas notas, a segunda desafinada. Um passarinho respondeu. Ninguém olhou para ninguém, por educação.' },
  chuva: { n: 'o “tá chovendo aí?”', t: 'Perguntar “tá chovendo aí?”', s: 'me tira daqui', r: 'Funcionou no mesmo dia: {a} ligou da casa de uma tia, perguntou da chuva, e vocês inventaram uma prova para segunda.',
    ad: 'No meio de um almoço que não acabava, chegou a mensagem {de a}: “Tá chovendo aí?” Fazia sol. Você disse que precisava atender.',
    ca: 'Na festa, uma tia segurou você por quarenta minutos. {a} chegou perto e perguntou: “Tá chovendo aí?” Em dez segundos você estava livre.',
    lu: 'No velório {de p}, {a} olhou para o céu limpo e perguntou: “Tá chovendo aí?” Vocês saíram para a calçada e ficaram por lá.' },
  avo: { n: 'o “minha avó ligou”', t: 'Dizer “minha avó ligou”', s: 'vamos embora daqui', r: 'A avó {de a} ficou sabendo e aprovou. Só pediu para ser avisada quando ligar.',
    ad: 'Numa festa chata, aos {id} anos, você disse em voz alta que a sua avó tinha ligado. {a} já estava de casaco na mão.',
    ca: 'No meio da noite, {a} avisou que a avó tinha ligado. A avó {de a} morreu faz tempo. Vocês saíram da própria festa para comer cachorro-quente em roupa de gala.',
    lu: 'Velório {de p}, uma hora de conversa sobre doença. {a} encostou em você: “Minha avó ligou.” Vocês saíram e riram até passar mal, que era o que {p} teria feito.' },
  ovo: { n: 'o ovo', t: 'Mandar só um ovo no grupo: 🥚', s: 'todo mundo {nlu} em dez minutos', r: '{b} perguntou por que um ovo. Faltou resposta, e por isso ficou.',
    ad: '{a} mandou um 🥚 no grupo às seis da manhã. Você foi. Era para mostrar um filhote de gato. Valeu a viagem.',
    ca: 'De presente, a turma mandou uma caixa com doze ovos e nenhum bilhete. Você quase chorou. {par} quase devolveu.',
    lu: 'No dia em que {p} partiu, {a} mandou um 🥚 no grupo. Só isso. Em uma hora a turma estava {nlu}.' },
  mesa: { n: 'as duas batidas na mesa', t: 'Bater duas vezes na mesa', s: 'é mentira, mas confirma', r: 'Estreou no almoço: {a} disse que tinha estudado a tarde toda e bateu duas vezes na mesa. Você confirmou de boca cheia.',
    ad: 'Num jantar, {a} contou que vocês se conheceram estudando. Bateu duas vezes na mesa. Você confirmou, com a mesma cara de {n0} anos atrás.',
    ca: 'No brinde, {a} jurou que você sempre soube que era a pessoa certa. Bateu duas vezes na mesa. A turma inteira confirmou.',
    lu: 'No velório {de p}, {a} contou à família que {p} nunca matou uma aula. Bateu duas vezes no banco. Todo mundo confirmou.' },
  luz: { n: 'a luz piscando três vezes', t: 'Piscar a luz do quarto três vezes', s: 'não dormi, e você?', r: '{b} não enxerga a sua janela de casa. Liga para perguntar se você já piscou.',
    ad: 'Faltou luz no bairro. Voltou piscando três vezes. Você ligou {pra a}. “Também não dormi”, disse {a}, antes do alô.',
    ca: 'As luzes do salão piscaram três vezes. O eletricista pediu desculpa. A turma inteira piscou o celular de volta.',
    lu: 'Na noite em que {p} partiu, você piscou a luz do quarto três vezes. Uma hora depois chegou uma mensagem {de a}: “Pisquei também.”' },
  guarda: { n: 'o “esqueci o guarda-chuva”', t: 'Dizer “esqueci o guarda-chuva”', s: 'preciso falar com você, sem os outros', r: 'Na primeira semana, {b} esqueceu o guarda-chuva cinco vezes. Só queria companhia para ir na padaria.',
    ad: '{a} ligou numa terça: “Esqueci o guarda-chuva na sua casa.” Você pôs o café no fogo. Dessa vez era sério, e deu tempo.',
    ca: 'Cinco minutos antes, {a} bateu na porta: “Esqueci o guarda-chuva.” Queria saber se você tinha certeza. Você tinha. {a} pegou um docinho e voltou.',
    lu: 'Depois do enterro {de p}, {a} disse que tinha esquecido o guarda-chuva. Fazia trinta e dois graus. Vocês voltaram só {ea:os dois|as duas}.' },
  abac: { n: 'o “abacate”', t: 'A palavra “abacate”', s: 'não ri agora', r: 'Não funciona. Quem ouve “abacate” ri mais. Ficou assim mesmo.',
    ad: 'Numa cerimônia muito séria, {a} te mandou a foto de um abacate. Só a foto. Você fingiu tosse por onze minutos.',
    ca: 'Na hora dos votos, {a} mexeu a boca, sem som: “abacate”. Nas fotos do altar você aparece de costas, com os ombros tremendo.',
    lu: 'No minuto de silêncio {de p}, {a} cochichou “abacate”. Vocês saíram com a mão na boca. A família achou que era choro. No fim, era.' }
};
// t: na tela · ad: como chega ao reencontro · a4: e ao de quarenta anos · pl: uma tarde no lugar de sempre · ob: o que põe na lata
const PP = IG.PP = {
  plano: { t: 'tem um plano', ad: 'chegou com um plano. Faltava a mesma parte de sempre', a4: 'chegou com o plano dos cinquenta anos. A etapa do meio segue em aberto', pl: '{p} apresentou um plano em três etapas. A segunda era “aí a gente vê”.', ob: 'um mapa sem legenda' },
  atraso: { t: 'chega depois', ad: 'chegou na hora da sobremesa e perguntou se tinha perdido alguma coisa', a4: 'chegou na hora e pegou a casa de surpresa, com a toalha da mesa ainda no varal', pl: 'Marcaram às três. {p} chegou às cinco e quis saber por que vocês tinham começado sem avisar.', ob: 'um relógio parado' },
  conta: { t: 'divide a conta até o centavo', ad: 'dividiu a conta até o centavo e cobrou um lanche de {y0}', a4: 'dividiu a conta até o centavo e deu o centavo que sobrou de gorjeta, com cerimônia', pl: 'A conta do lanche não fechou por um centavo. {p} ficou até escurecer procurando o centavo.', ob: 'uma moeda, com recibo' },
  riso: { t: 'ri na hora errada', ad: 'começou a rir no meio do brinde e levou a mesa junto', a4: 'tentou fazer um discurso sério e não passou da segunda palavra. Riu até o garçom', pl: '{p} começou a rir no meio de uma notícia séria. Em dois minutos {vcs} estavam no chão e ninguém lembrava a notícia.', ob: 'um nariz de palhaço amassado' },
  comida: { t: 'sempre tem comida na mochila', ad: 'tirou do bolso um pacote de biscoito, sem explicar, e todo mundo pegou um', a4: 'tirou do bolso dois pacotes de biscoito, um deles sem açúcar, e continuou sem explicar', pl: '{p} tirou da mochila uma travessa de arroz e {n} garfos. Nunca conta de onde vem.', ob: 'um biscoito embrulhado em guardanapo' },
  nao: { t: 'diz que não vai, e vai', ad: 'tinha avisado que não ia. Foi {p:o primeiro|a primeira} a chegar', a4: 'passou a semana avisando que não ia. A reserva estava no nome {dele p}', pl: '{p} avisou que hoje não ia dar. Quando você chegou, já estava lá.', ob: 'um bilhete: “não vou pôr nada”' },
  guarda: { t: 'guarda tudo: ingresso, bilhete, canudo', ad: 'trouxe uma pasta com todos os ingressos, em ordem, e um canudo de {y0}', a4: 'trouxe a pasta dos ingressos, agora com índice, e pediu o guardanapo de todo mundo', pl: '{p} guardou o guardanapo de hoje. Escreveu a data e a palavra “vento”.', ob: 'um envelope com dezessete ingressos' },
  desg: { t: 'chega contando uma desgraça', ad: 'chegou contando uma desgraça que, no fim, era com o vizinho', a4: 'contou uma desgraça atrás da outra antes de sentar. Nenhuma era deste século', pl: '{p} chegou contando uma tragédia. Vocês ouviram de mão na boca até entender que era a novela.', ob: 'uma receita de remédio vencida' },
  calado: { t: 'fala pouco, e todo mundo escuta', ad: 'passou a noite quase sem falar. Na sobremesa disse “foi bom”, e a mesa inteira ficou quieta', a4: 'falou duas frases a noite inteira. A segunda foi “eu também”, e alguém precisou de guardanapo', pl: '{p} passou a tarde sem dizer nada. Na hora de ir embora falou uma frase. A turma repetiu a semana inteira.', ob: 'um papel dobrado em oito' },
  briga: { t: 'discute com máquina', ad: 'discutiu com a máquina do estacionamento e perdeu', a4: 'discutiu com o cardápio de celular e ganhou: trouxeram um de papel', pl: '{p} passou vinte minutos discutindo com a máquina de refrigerante. A máquina ganhou. Tem revanche na sexta.', ob: 'uma ficha que a máquina engoliu e devolveu' },
  pombo: { t: 'tem medo de pombo', ad: 'trocou de mesa por causa de um pombo', a4: 'pediu mesa longe da janela. Falou em corrente de ar. Era um pombo', pl: 'Um pombo pousou {nlu}. {p} já estava do outro lado da rua, acenando.', ob: 'uma pena, dentro de três sacos' },
  letra: { t: 'canta a letra errada, com certeza', ad: 'cantou parabéns com a letra errada e convenceu metade da mesa', a4: 'cantou parabéns com a letra errada, e dessa vez a mesa inteira já sabia a versão {dele p}', pl: '{p} cantou uma música inteira com a letra errada. Alguém corrigiu. A versão {dele p} é melhor.', ob: 'uma letra de música, toda errada, passada a limpo' }
};
// o seu papel, segundo a turma (pelos traços)
const EU = [['genio', 'corrige a placa da rua'], ['preguicoso', 'já chega procurando onde sentar'], ['malandro', 'conhece alguém que resolve'], ['timido', 'ri baixo e é quem mais ri'], ['carismatico', 'faz amizade com quem veio reclamar do barulho'], ['encrenqueiro', 'começou, seja lá o que for'],
  ['bondoso', 'dá metade do lanche e diz que já comeu'], ['ansioso', 'já olhou a hora'], ['aventureiro', 'quer ver o que tem atrás do portão'], ['romantico', 'está gostando de alguém, sempre'], ['economico', 'trouxe água de casa'], ['gastador', 'paga hoje e pede emprestado amanhã'], ['otimista', 'acha que não vai chover'], ['azarado', 'é o motivo de ter chovido'], ['sortudo', 'acha dinheiro no chão'], ['atleta', 'propõe corrida até a esquina'], ['artista', 'desenha todo mundo, e ninguém gosta do nariz'], ['esforcado', 'trouxe o caderno, por via das dúvidas']];
const meuPapel = G => { const e = EU.find(x => B.trait(x[0])); return e ? e[1] : 'se considera a única pessoa normal'; };

// ======================================================================
// TEXTO: moldes curtos, resolvidos na hora
// {a} nome · {de a} da Bia · {pra a} · {em a} na Bia · {ele a} {Ele a} {dele a} · {a:o|a} · {ab:os dois|as duas} só elas · {ea:...} você e {a}
// {t:todos|todas} a turma com você · {sozinho|sozinha} você · {o} · {n} quantos são · {vcs} vocês quatro · {nm} nome da turma
// {lu} {nlu} {dlu} {plu} o lugar · {ar} onde fica a árvore · {es} esconderijo · {cod} o código · {r} quem cuida de você ("sua mãe")
// maiúscula na primeira letra: {Nlu} {R} {Cod}
// ======================================================================
const oa = p => B.gp(p, 'o', 'a');
const seu = p => { if (!p || !p.rel) return (p && p.first) || ''; const d = B.gp(p, 'seu ', 'sua ') + B.relName(p).toLowerCase(); return ['mae', 'pai'].includes(p.rel) ? d : d + ' ' + p.first; };
const casa = p => !!p && ['mae', 'pai', 'padrasto', 'avo', 'tio', 'irmao', 'filho', 'neto', 'conjuge', 'noivo', 'namorado'].includes(p.rel) && !(B.G.am && Array.isArray(B.G.am.ids) && B.G.am.ids.includes(p.id));
const nome = p => (p == null ? '' : typeof p !== 'object' ? String(p) : casa(p) ? seu(p) : p.first || '');
const LUG = () => LU[(B.G.ig || {}).lu] || LU.muro;
const total = () => Math.max(3, gente().length + 1);
const P1 = {
  o: () => B.o(), eu: () => B.G.me.first, id: () => String(B.G.me.age), ano: () => String(B.G.year), y0: () => String((B.G.ig || {}).y || (B.G.am || {}).y0 || B.G.year),
  n: () => ext(total()), n1: () => ext(total() - 1), nn: () => String(total()), n0: c => String(c.n0 || Math.max(2, B.G.year - ((B.G.ig || {}).y || B.G.year))),
  vcs: () => 'vocês ' + ext(total()), nm: () => `“${(B.G.am || {}).nm || 'a turma'}”`, nome: () => (B.G.am || {}).nm || 'a turma',
  lu: () => { const l = LUG(); return l.a + ' ' + l.n; }, nlu: () => { const l = LUG(); return 'n' + l.a + ' ' + l.n; }, dlu: () => { const l = LUG(); return 'd' + l.a + ' ' + l.n; }, plu: () => { const l = LUG(); return (l.a === 'a' ? 'pra ' : 'pro ') + l.n; },
  ar: () => { const l = LUG(); return l.ar || 'n' + l.a + ' ' + l.n; }, es: () => LUG().es, cod: () => (COD[(B.G.ig || {}).cod] || COD.mesa).n,
  gr: () => (B.G.country === 'BR' ? 'grêmio' : 'conselho de alunos')
};
const fem = (ks, c) => {
  if (ks === 't') return B.G.me.g === 'f' && gente().every(p => p.g === 'f');
  return [...ks].every(k => (k === 'e' ? B.G.me.g === 'f' : c[k] && c[k].g === 'f'));
};
const um1 = (k, c) => {
  if (P1[k]) return P1[k](c);
  if (c[k] != null) return nome(c[k]);
  return null;
};
const tx = IG.tx = (s, c = {}) => {
  if (typeof s === 'function') s = s(B.G, c);
  return String(s == null ? '' : s).replace(/\{([^{}]+)\}/g, (m0, k) => {
    let m;
    if ((m = /^([a-z]+):([^|]*)\|(.*)$/.exec(k))) return fem(m[1], c) ? m[3] : m[2];
    if (k.includes('|')) { const i = k.indexOf('|'); return B.g(k.slice(0, i), k.slice(i + 1)); }
    if ((m = /^(ele|Ele|dele) (\w+)$/.exec(k))) { const p = c[m[2]]; return { ele: B.gp(p, 'ele', 'ela'), Ele: B.gp(p, 'Ele', 'Ela'), dele: B.gp(p, 'dele', 'dela') }[m[1]]; }
    if ((m = /^(de|pra|em) (\w+)$/.exec(k))) { const p = c[m[2]], a = typeof p === 'object' && p ? oa(p) : 'a'; return ({ de: 'd' + a, pra: a === 'o' ? 'pro' : 'pra', em: 'n' + a })[m[1]] + ' ' + nome(p); }
    const v = um1(k, c); if (v != null) return v;
    const lo = k[0].toLowerCase() + k.slice(1), w = um1(lo, c);
    return w != null ? B.cap(w) : '';
  }).replace(/ {2,}/g, ' ').trim();
};
const diz = IG.diz = (k, L, c) => tx(Array.isArray(L) ? (L.length > 1 ? B.freshPick('ig_' + k, L) : L[0]) : L, c);
// as pessoas (a, b, c, p, q) de quem o texto fala ainda estão por aí? (viva e na turma)
const usa = (s, k) => new RegExp(`\\{(?:de |pra |em |ele |Ele |dele )?${k}\\}|\\{[a-z]*${k}[a-z]*:`).test(String(s));
const cabe = (s, c, ks = ['a', 'b', 'c']) => ks.every(k => !usa(s, k) || daTurma(c[k]));

// ======================================================================
// A FORMAÇÃO (12 a 14 anos): os amigos que você já tem viram a turma
// ======================================================================
const podeFormar = G => vivo(G) && !(G.am && G.am.nm) && !palacio(G) && id(G) >= 12 && id(G) <= 14;
const elenco = G => {
  const a = id(G), trio = G.es && Array.isArray(G.es.trio) ? G.es.trio : [];
  const L = B.friends().filter(p => p.alive && !p.away && !p.snTurma && !p.mudou && Math.abs(p.age - a) <= 2)
    .sort((x, y) => ((trio.includes(y.id) ? 40 : 0) + (y.rel === 'melhoramigo' ? 30 : 0) + (y.bond || 0)) - ((trio.includes(x.id) ? 40 : 0) + (x.rel === 'melhoramigo' ? 30 : 0) + (x.bond || 0)));
  const ps = [], nomes = new Set([G.me.first]), quer = B.pickW([3, 4], x => (x === 3 ? 3 : 2));
  for (const p of L) { if (ps.length >= quer) break; if (nomes.has(p.first)) continue; ps.push(p); nomes.add(p.first); }
  return ps;
};
const formar = (G, s, ps, novos) => {
  const am = AM.state(G), a = id(G), trio = G.es && Array.isArray(G.es.trio) ? G.es.trio : [];
  for (const n of novos) ps.push(B.newNpc({ rel: 'amigo', g: n.g, first: n.first, age: B.clamp(a + n.d, 11, 16), bond: B.rand(56, 68) }));
  for (const p of ps) B.bond(p, B.rand(3, 6));
  am.ids = ps.map(p => p.id); am.y0 = G.year; am.a0 = a; am.cid = G.city; am.ct = G.country;
  am.ori = ps.some(p => trio.includes(p.id)) ? 'escola' : 'bairro';
  am.mk.push([G.year, 'f']); am.ly = G.year;
  if (G.es && Array.isArray(G.es.trio) && escola(G)) G.es.trio = am.ids.slice(0, 2); // as linhas da escola passam a falar da turma
};
const batiza = (G, s) => {
  const f = G.me.g === 'f' && gente().every(p => p.g === 'f'), n = B.pick(LU[s.lu].nm);
  G.am.nm = n[f && n[1] ? 1 : 0];
  try { const z = G.zap && G.zap.c && G.zap.c.ami; if (z && !z.left) { z.nm = G.am.nm; z.teen = false; z.ic = '🫂'; } } catch (e) { console.error('ig zap', e); }
};
const papeis = (G, s) => {
  const ks = B.shuffle(Object.keys(PP));
  for (const p of AM.membros()) if (!s.pp[p.id]) s.pp[p.id] = ks.find(k => !Object.values(s.pp).includes(k)) || ks[0];
};
const sorteiaLugar = G => { const ks = Object.keys(LU).filter(k => !LU[k].br || G.country === 'BR'); return B.fresco ? B.fresco('ig_lu', ks) : B.pick(ks); };
const sorteiaCod = (G, n) => { const ks = Object.keys(COD).filter(k => k !== 'mesa' || !(G.mt && G.mt.k === 'verdade')), out = []; while (out.length < n) { const f = ks.filter(k => !out.includes(k)), k = B.fresco ? B.fresco('ig_cod', f) : B.pick(f); out.push(k); } return out; };
const COMECO = [
  'Foi sem combinar. {a} esperava uma carona, {b} fugia de um dever, {c} tinha uma bola murcha. Já é a terceira semana que {vcs} acabam {nlu}. {q}',
  'Era para ser só até a chuva passar. Parou de chover faz um mês e {vcs} continuam {nlu}, todo fim de tarde. {q}',
  'Você saiu para comprar pão e encontrou {a}, que estava com {b}, que conhecia {c}. O pão chegou em casa às oito da noite. Desde então {vcs} se veem todo dia {nlu}. {q}',
  '{b} disse que o melhor lugar da cidade era {lu}. Era mentira, mas {a} trouxe um baralho, {c} trouxe um primo, o primo foi embora, e {vcs} ficaram. {q}'
];
B.ev({
  id: 'ig_turma', min: 12, max: 14, p: 0, icon: '🫂', title: 'A turma',
  cond: G => podeFormar(G),
  setup: G => {
    if (!podeFormar(G)) return null;
    const ps = elenco(G), novos = [], nomes = new Set([G.me.first].concat(ps.map(p => p.first)));
    while (ps.length + novos.length < 3) {
      const g = B.chance(0.5) ? 'm' : 'f'; let n = B.freshName(g, G.country);
      for (let i = 0; i < 10 && nomes.has(n); i++) n = B.freshName(g, G.country);
      nomes.add(n); novos.push({ first: n, g, d: B.rand(-1, 1) });
    }
    const lu = sorteiaLugar(G), k = B.rand(0, COMECO.length - 1);
    return { ps, novos, lu, cs: sorteiaCod(G, 3), k: B.fresco ? B.fresco('ig_com', COMECO.map((x, i) => i)) : k };
  },
  text: (G, c) => {
    const t = c.ps.concat(c.novos), L = LU[c.lu], pl = ext(t.length + 1), g = G.me.g === 'f' && t.every(p => p.g === 'f');
    // o lugar e o tamanho da turma ainda não estão no estado: entram direto no molde
    const s = COMECO[c.k].replace(/\{vcs\}/g, 'vocês ' + pl).replace(/\{nlu\}/g, 'n' + L.a + ' ' + L.n).replace(/\{lu\}/g, L.a + ' ' + L.n);
    return tx(s, { a: t[0], b: t[1], c: t[2], q: L.q }) + ` Falta um código, que só ${g ? 'as ' : 'os '}${pl} entendam.`;
  },
  choices: [0, 1, 2].map(i => ({
    t: (G, c) => (COD[c.cs[i]] ? COD[c.cs[i]].t : ''),
    fx: (G, c) => {
      const s = st(G), ps = c.ps.filter(p => p && p.alive);
      if (G.am && G.am.nm) return null;
      s.lu = c.lu; s.cod = c.cs[i]; s.y = G.year; s.a = id(G);
      formar(G, s, ps, c.novos); batiza(G, s); papeis(G, s);
      S('hap', 5); if (G.edu) G.edu.pop = B.clamp((G.edu.pop ?? 50) + 4);
      B.memory(`Nasceu a turma “${G.am.nm}”`, '🫂');
      const d = COD[s.cod], cc = { a: ps[0], b: ps[1], c: ps[2] };
      return { t: tx(`Quer dizer “${d.s}”. ${d.r} No grupo do ZapZap, a turma virou {nm}. (Pessoas → Minha turma de amigos)`, cc), dx: 'O código da turma: ' + d.n, c: 'good' };
    }
  }))
});
// turma de amizades.js que nasceu aos 15, 16 ou 17 (saves antigos): ganha lugar, código e papéis numa linha só
const adota = G => {
  const s = st(G), ps = gente(); if (ps.length < 2) return false;
  s.lu = sorteiaLugar(G); s.cod = sorteiaCod(G, 1)[0]; s.y = G.am.y0 || G.year; s.a = id(G) - (G.year - s.y);
  papeis(G, s);
  const c = { a: ps[0], b: ps[1], c: ps[2] }, d = COD[s.cod];
  B.log(tx(`A turma {nm} agora tem endereço: {lu}. ${LUG().q} E tem código: ${d.n}, que quer dizer “${d.s}”.`, c), 'good');
  return true;
};

// ======================================================================
// OS ARCOS: motor (os textos ficam em adolescencia_arcos.js)
// ======================================================================
const ARC = IG.ARC = {};
const EXTRA = ['r', 'k']; // chaves reservadas do elenco
const elencoArco = (G, A) => {
  const ps = B.shuffle(perto().filter(p => AMIG.includes(p.rel)));
  if (ps.length < 3) return null;
  let c = { a: ps[0], b: ps[1], c: ps[2] };
  if (A.cast) { c = A.cast(G, c, ps); if (!c) return null; }
  c.r = resp(G);
  return c;
};
const deArco = (G, rec) => { // rec: { p: [ids], d: {} } → elenco para o texto
  const p = rec.p || [], c = Object.assign({}, rec.d || {});
  c.a = acha(p[0]); c.b = acha(p[1]); c.c = acha(p[2]); c.r = resp(G);
  return c;
};
const doDone = (G, d) => Object.assign(deArco(G, { p: d[4], d: d[5] }), { na: ext(Math.max(1, G.year - d[3])), n0: Math.max(1, G.year - d[3]) });
const fimDe = d => (ARC[d[0]] && ARC[d[0]].fim[d[1]]) || null;
const efeito = (G, d, c) => {
  if (!d) return;
  for (const k of ['hap', 'int', 'karma', 'hea', 'look']) if (d[k]) S(k, d[k]);
  if (d.pop && G.edu) G.edu.pop = B.clamp((G.edu.pop ?? 50) + d.pop);
  if (d.sk) B.skill(d.sk[0], d.sk[1]);
  if (d.g) B.money(B.price(d.g));
  if (d.t) gente().forEach(p => B.bond(p, d.t));
  for (const k of ['a', 'b', 'c', 'r']) if (d[k] && c[k] && c[k].id) B.bond(c[k], d[k]);
};
const naFila = (G, i) => (G._queue || []).some(q => q && q.ev === i);
const opcoes = (A, k) => { const o = A[k]; return Array.isArray(o) ? { '': o } : o; };
const LETRA = (A, c, x) => (typeof x === 'function' ? x(B.G, c) : x);
// registra um arco e os seus dois eventos (abertura e fim)
IG.arco = (k, A) => {
  A.k = k; ARC[k] = A;
  const o1 = A.op1, o2 = opcoes(A, 'op2'), max2 = Math.max(...Object.values(o2).map(x => x.length));
  B.ev({
    id: `ig_${k}_1`, min: 12, max: 17, p: 0, icon: A.ic, dx: (G, c) => A.h1 && tx(A.h1, c), title: (G, c) => tx(A.t1, c),
    cond: G => tem(G) && vivo(G) && !G.ig.arc && !G.ig.done.some(d => d[0] === k) && (!A.cond || A.cond(G)),
    setup: G => { if (!tem(G) || G.ig.arc) return null; return elencoArco(G, A); },
    text: (G, c) => tx(A.x1, c),
    choices: o1.map(o => ({
      t: (G, c) => tx(o.t, c),
      fx: (G, c) => {
        const s = st(G); if (s.arc) return null;
        const vai = extra => {
          const d = {}; for (const q in c) if (!['a', 'b', 'c', 'r'].includes(q) && c[q] != null) d[q] = c[q];
          Object.assign(d, extra || {});
          s.arc = { k, y: G.year, du: c.du || 1, r: o.k || '', p: [c.a, c.b, c.c].map(p => (p ? p.id : 0)), d };
          delete s.arc.d.du;
          G.am.ly = G.year;
          efeito(G, o.d, c);
          if (o.f) o.f(G, c, s.arc);
          return tx(o.r, Object.assign({}, c, d));
        };
        return o.pede ? Promise.resolve(o.pede(G, c)).then(vai) : vai();
      }
    }))
  });
  B.ev({
    id: `ig_${k}_2`, min: 12, max: 20, p: 0, icon: A.ic, dx: (G, c) => A.h2 && tx(A.h2, c), title: (G, c) => tx(A.t2, c),
    cond: G => tem(G) && vivo(G) && !!G.ig.arc && G.ig.arc.k === k,
    setup: G => { const s = G.ig; if (!s || !s.arc || s.arc.k !== k) return null; const c = deArco(G, s.arc); if (!daTurma(c.a) || !daTurma(c.b) || !daTurma(c.c)) return null; c.rt = s.arc.r; return c; },
    text: (G, c) => tx(typeof A.x2 === 'object' ? A.x2[c.rt] || Object.values(A.x2)[0] : A.x2, c),
    choices: Array.from({ length: max2 }, (z, i) => ({
      t: (G, c) => { const L = o2[c.rt] || o2[''] || Object.values(o2)[0]; return L[i] ? tx(L[i].t, c) : ''; },
      cond: (G, c) => { const L = o2[c.rt] || o2[''] || Object.values(o2)[0]; return !!L[i]; },
      fx: (G, c) => {
        const s = st(G); if (!s.arc || s.arc.k !== k) return null;
        const L = o2[c.rt] || o2[''] || Object.values(o2)[0], o = L[i], f = LETRA(A, c, o.k), F = A.fim[f];
        if (!F) return null;
        return fecha(G, s, A, f, F, c);
      }
    }))
  });
};
const fecha = (G, s, A, f, F, c) => {
  const arc = s.arc; s.arc = null; delete s.arc;
  const rec = [A.k, f, arc.y, G.year, arc.p, arc.d, 0];
  s.done.push(rec); G.am.ly = G.year;
  if (F.f) F.f(G, c, rec);
  efeito(G, F.d, c);
  if (F.pj) G.am.pjx = tx(F.pj, c); // a piada interna da turma passa a ser uma coisa que aconteceu
  if (F.me) B.memory(tx(F.me, c), A.ic);
  return { t: tx(F.r, c), c: F.c == null ? 'good' : F.c };
};
const evDe = {};
const EV = i => evDe[i] || (evDe[i] = B.EVENTS.find(e => e.id === i));
const NARCO = 2;
const podeArco = (G, A) => {
  const s = G.ig, a = id(G);
  if (s.arc || s.done.length >= NARCO || a < (A.min || 13) || a > (A.max || 16) || s.done.some(d => d[0] === A.k)) return false;
  if (A.br && G.country !== 'BR') return false;
  if (A.esc && !escola(G)) return false;
  try { return !A.cond || !!A.cond(G); } catch (e) { console.error('ig arco', A.k, e); return false; }
};
const novoArco = G => {
  const ks = Object.keys(ARC).filter(k => podeArco(G, ARC[k]));
  if (!ks.length || perto().length < 3) return false;
  const k = B.fresco ? B.fresco('ig_arco', ks) : B.pick(ks);
  return dispara(G, `ig_${k}_1`, 1);
};

// ======================================================================
// O CALENDÁRIO DA TURMA (ordem 88: antes do sorteio, ocupando uma vaga dele)
// ======================================================================
const f0 = B.fireEvent;
if (typeof f0 === 'function' && !f0._ig) {
  B.fireEvent = function (e, force) {
    const y = B.G && B.G.yr;
    if (force || !e || !e.choices || e.chain || !y || y.igCap == null || /^ig_/.test(e.id)) return f0.apply(this, arguments);
    if (y.igCap <= 0) return false;
    const r = f0.apply(this, arguments);
    if (r) y.igCap--;
    return r;
  };
  B.fireEvent._ig = true;
}
const rapido = () => !!(B.meta && B.meta.settings && B.meta.settings.fast);
const dispara = IG.dispara = (G, i, vagas) => {
  const e = EV(i); if (!e || naFila(G, i) || !B.fireEvent(e)) return false;
  G.yr.igCap = rapido() ? 0 : vagas;
  return true;
};
// arco que ficou para trás (preso, viagem, mudou de país, a turma se desfez): some sem alarde
const desiste = (G, s) => { if (s.arc && (id(G) > 19 || G.year - s.arc.y > 4 || [0, 1, 2].some(i => { const p = acha(s.arc.p[i]); return !p || !p.alive || !(AMIG.includes(p.rel) || PAR.includes(p.rel)); }))) delete s.arc; };
const fio = k => (B.frescor && B.frescor.fio ? B.frescor.fio(k) : { turma: 12, lata: 15 }[k]); // js/sys/frescor.js: a idade em que começa, 0 se esta vida não tem
const teen = G => {
  const a = id(G);
  const quando = fio('turma'); // nem toda vida tem a turma da adolescência; a de amizades.js continua podendo nascer mais tarde
  if (!(G.am && G.am.nm)) { if (quando && a >= quando && podeFormar(G)) dispara(G, 'ig_turma', 0); return; }
  if (!tem(G)) { if (a <= 17 && quando) adota(G); return; }
  const s = st(G);
  desiste(G, s);
  if (euLonge(G)) return;
  const L = IG.lata;
  if (fio('lata') && a >= fio('lata') && a <= 17 && L && L.pode(G) && L.enterra(G)) return;
  if (s.arc) {
    const A = ARC[s.arc.k];
    if (G.year - s.arc.y >= (s.arc.du || 1)) { if (A && dispara(G, `ig_${A.k}_2`, 1)) return; }
    else if (A && A.mei && !s.arc.m) { s.arc.m = 1; const c = deArco(G, s.arc); if (daTurma(c.a) && daTurma(c.b)) { B.log(diz('mei_' + A.k, A.mei, c)); G.am.ly = G.year; } }
    if (B.chance(0.3)) IG.primeira(G);
    return;
  }
  if (a <= 16 && s.done.length < NARCO && B.chance(a === 13 ? 0.7 : 0.9) && novoArco(G)) return;
  if (B.chance(0.6)) IG.primeira(G);
};
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const a = id(G);
  if (a >= 12 && a <= 19 && vivo(G) && !palacio(G)) { try { teen(G); } catch (e) { console.error('ig teen', e); } }
}, 88);

// ======================================================================
// PRIMEIRAS VEZES (textos em adolescencia_arcos.js): poucas viram popup, o resto é linha
// ======================================================================
IG.PV = []; IG.PVL = [];
IG.primeira = G => {
  const s = st(G), n = Object.keys(s.pv).filter(k => IG.PV.some(d => d.k === k)).length;
  if (n >= 3) return false;
  const ok = IG.PV.filter(d => s.pv[d.k] == null && id(G) >= d.min && id(G) <= d.max && (!d.cond || d.cond(G)));
  if (!ok.length) return false;
  const k = B.fresco ? B.fresco('ig_pv', ok.map(d => d.k)) : B.pick(ok).k;
  return dispara(G, 'ig_pv_' + k, 1);
};
IG.pv = d => {
  IG.PV.push(d);
  B.ev({
    id: 'ig_pv_' + d.k, min: d.min, max: d.max, p: 0, icon: d.ic, dx: (G, c) => d.dx && tx(d.dx, c), title: (G, c) => tx(d.t, c),
    cond: G => tem(G) && vivo(G) && st(G).pv[d.k] == null && (!d.cond || d.cond(G)),
    setup: G => {
      if (!tem(G) || st(G).pv[d.k] != null) return null;
      const ps = B.shuffle(perto()); if (ps.length < 2) return null;
      const c = { a: ps[0], b: ps[1], r: resp(G) };
      return d.cast ? d.cast(G, c) : c;
    },
    text: (G, c) => tx(d.x, c),
    choices: d.op.map((o, i) => ({
      t: (G, c) => tx(o.t, c),
      fx: (G, c) => {
        const s = st(G); if (s.pv[d.k] != null) return null;
        s.pv[d.k] = d.guarda ? [G.year].concat(d.guarda(c, i)) : G.year;
        efeito(G, o.d, c);
        const v = d.f ? d.f(G, c, i) : null;
        if (d.me) B.memory(tx(d.me, c), d.ic);
        return { t: tx(o.r, v ? Object.assign({}, c, v) : c), c: o.c == null ? 'good' : o.c };
      }
    }))
  });
};
B.on('year', G => {
  if (!vivo(G) || !tem(G) || palacio(G)) return;
  const a = id(G); if (a < 12 || a > 17) return;
  const s = st(G);
  if (!B.chance(0.55)) return;
  const ps = B.shuffle(perto()), c = { a: ps[0], b: ps[1], r: resp(G) };
  const ok = IG.PVL.filter(d => s.pv[d.k] == null && a >= d.min && a <= d.max && cabe(d.x, c, ['a', 'b']) && (!usa(d.x, 'r') && !/\{R\}/.test(d.x) || c.r) && (!d.cond || d.cond(G)));
  if (!ok.length) return;
  const k = B.fresco ? B.fresco('ig_pvl', ok.map(d => d.k)) : B.pick(ok).k, d = ok.find(x => x.k === k);
  B.cor({ k: 'ig_pvl', p: 2, fn: () => { s.pv[k] = G.year; efeito(G, d.d, c); return tx(d.x, c); } });
}, 91);

// ======================================================================
// DÉCADAS DEPOIS: os ecos (no máximo um a cada 3 anos, sempre no lugar de uma linha da turma)
// ======================================================================
const ECO = IG.ECO = []; // { k, min, cond(G, s), x: texto ou função → texto, c(G, s) → elenco }
IG.eco = d => ECO.push(d);
IG.eco({ k: 'cod', min: 28, cond: G => !euLonge(G) && perto().length > 0, x: (G, s) => COD[s.cod].ad });
IG.eco({ k: 'lugar', min: 27, cond: G => !euLonge(G) && perto().length > 0, x: () => LUG().dep });
IG.eco({ k: 'preso', min: 18, preso: 1, cond: G => !!G.prison, x: '{a} veio no dia de visita e usou {cod}, do outro lado do vidro. O guarda anotou, achando que era um plano.' });
const ecoAno = G => {
  if (!G || !G.me || G.dead || !tem(G) || B.away()) return;
  const s = st(G), a = id(G);
  if (a < 20 || (s.ey != null && G.year - s.ey < 3) || G.am.ly === G.year || G.am.rY === G.year || (s.cap && s.cap.ab === G.year)) return;
  const vivos = B.shuffle(gente().filter(p => AMIG.includes(p.rel))).sort((x, y) => (longe(x) ? 1 : 0) - (longe(y) ? 1 : 0)); if (!vivos.length) return;
  if (!B.chance(G.prison ? 0.5 : 0.24)) return;
  const L = [];
  // ecos dos arcos
  if (!G.prison) s.done.forEach((d, i) => {
    const F = fimDe(d); if (d[6] || !F || !F.ec) return;
    const n = G.year - d[3]; if (n < (F.em || 9) || n > (F.ex || 60)) return;
    const c = doDone(G, d); if (!cabe(F.ec, c) || (c.a && !B.perto(c.a))) return; // a cena é ao vivo
    if (F.ecok && !F.ecok(G, c)) return;
    L.push({ w: 3, x: F.ec, c, f: () => { s.done[i][6] = G.year; if (F.ef) F.ef(G, c); }, d: F.ed });
  });
  for (const e of ECO) {
    if (s.ec[e.k] || a < e.min || !!G.prison !== !!e.preso || (e.cond && !e.cond(G, s))) continue;
    const c = Object.assign({ a: vivos[0], b: vivos[1], r: resp(G) }, e.c ? e.c(G, s) : {}), x = typeof e.x === 'function' ? e.x(G, s) : e.x;
    if (!cabe(x, c)) continue;
    L.push({ w: e.w || 2, x, c, f: () => { s.ec[e.k] = G.year; if (e.f) e.f(G, c); }, d: e.d });
  }
  if (!L.length) return;
  const e = B.pickW(L, x => x.w);
  e.f(); s.ey = G.year; G.am.ly = G.year;
  B.log(tx(e.x, e.c), 'good'); efeito(G, e.d || { hap: 3, t: 1 }, e.c);
};
B.on('year', G => { try { ecoAno(G); } catch (e) { console.error('ig eco', e); } }, 89);

// a despedida de alguém da turma usa o código (no lugar do texto de amizades.js, ordem 93)
B.on('year', G => {
  if (!G || !G.me || G.dead || !tem(G) || !vivo(G)) return;
  const am = AM.state(G);
  for (const p of AM.membros()) {
    if (p.alive || am.dd.includes(p.id) || !AMIG.includes(p.rel) || p.deathYear !== G.year || G.me.age < 16) continue;
    const vs = B.shuffle(gente().filter(q => AMIG.includes(q.rel))); if (!vs.length || G.ig.ec.lu || !B.chance(0.7)) continue;
    am.dd.push(p.id); G.ig.ec.lu = G.year;
    if (!am.mo.includes(p.id)) { am.mo.push(p.id); am.mk.push([G.year, 'mor', p.id]); }
    if (p.rel === 'amigo') B.memory(`${p.first}, da turma “${am.nm}”, partiu`, '🕯️', p.id);
    B.log(tx(COD[G.ig.cod].lu, { p, a: vs[0], b: vs[1] }), 'bad'); S('hap', -B.rand(2, 5));
  }
}, 92);

// o casamento: o código aparece no vídeo da festa, no ano seguinte
B.on('year', G => {
  if (!G || !G.me || G.dead || !tem(G) || !vivo(G) || euLonge(G) || st(G).ec.ca) return;
  const sp = B.spouse(); if (!sp || typeof sp.married !== 'number' || G.me.age - sp.married > 1) return;
  const vs = B.shuffle(gente().filter(q => q.id !== sp.id && AMIG.includes(q.rel))), c = { a: vs[0], b: vs[1], par: sp.first };
  const x = COD[G.ig.cod].ca; if (!vs.length || !cabe(x, c) || (G.ig.cod === 'avo' && id(G) < 26)) return;
  G.ig.ec.ca = G.year; G.am.ly = G.year;
  B.log('Saiu o vídeo do casamento. ' + tx(x, c), 'good'); S('hap', 2);
}, 87);

// ======================================================================
// REENCONTROS DE 20 E 40 ANOS: cada um do jeito que a vida deixou
// ======================================================================
const prof = p => { const j = String(p.job || '').replace(/\(.*?\)/g, '').trim(); if (!j || /^(Desempregad|Estud|Do lar)/i.test(j)) return ''; return /^[A-Z]{2}/.test(j) ? j : /^(Aposentad|Guarda-|\dº )/.test(j) ? j.toLowerCase() : j.charAt(0).toLowerCase() + j.slice(1); };
const lembra = (G, s) => {
  const L = s.done.map(d => ({ d, F: fimDe(d) })).filter(x => x.F && x.F.lb);
  if (!L.length) return null;
  const x = B.pick(L); return tx(x.F.lb, doDone(G, x.d));
};
IG.lembra = G => (tem(G) ? lembra(G, st(G)) : null);
const RE = {
  abre: ['{Ex} anos da turma {nm}. Marcaram {nlu}, claro.', 'Fez {ex} anos que alguém escolheu {lu}. A turma voltou lá para comemorar.', '{Ex} anos de {nm}. O convite dizia só o ano e {cod}. Veio quem tinha que vir.'],
  lem: ['Lá pelas dez, alguém lembrou {lb}. Cada um contou de um jeito, e nenhum batia.', 'Falaram {lb} por um jantar inteiro. Durou menos quando aconteceu.', 'Alguém lembrou {lb}. Quem não estava na turma foi buscar café.'],
  fim: ['Na hora de ir embora alguém usou {cod}. Ficaram mais duas horas.', 'Tiraram a foto na mesma ordem da primeira. Precisou de mais luz e de menos pressa.', 'Combinaram de repetir no mês que vem. Todo mundo riu.'],
  fim40: ['Na hora de ir embora, a roda continuou sentada. Pode ter sido o joelho.', 'Usaram {cod} pela milésima vez. Os netos de alguém perguntaram o que era. Ouviram que era coisa de adulto.', 'Na despedida, cada um disse que já ia, na ordem de sempre. Uma hora depois, a roda continuava do mesmo tamanho.']
};
const reune = (G, n) => {
  const s = st(G), am = G.am, ps = B.shuffle(gente()), L = [];
  if (!ps.length) return null;
  const vieram = ps.filter(p => AMIG.includes(p.rel)).sort((a, b) => !!am.lg[a.id] - !!am.lg[b.id]), fora = AM.membros();
  const c = { ex: ext(n), y0: am.y0 };
  L.push(diz('re_a', RE.abre, c));
  if (euLonge(G)) L.push(`Você veio ${B.deCid(G.city)}, ainda com a mala na mão.`);
  vieram.slice(0, 3).forEach((p, i) => {
    const pf = prof(p), d = PP[s.pp[p.id]], lg = am.lg[p.id];
    if (lg && i > 0) L.push(tx(lg[1] ? `{p} ${lg[0] === 'Chile' ? 'atravessou a cordilheira' : 'atravessou um oceano'} e chegou perguntando que horas eram.` : `{p} veio de ${lg[0]} e disse que era caminho.`, { p }));
    else L.push(tx(`{p}${pf ? ', ' + pf + ',' : ''} ${d ? (n >= 40 && d.a4) || d.ad : 'não mudou nada, na própria opinião'}.`, { p }));
  });
  const mt = fora.filter(p => !p.alive), sm = fora.filter(p => p.alive && SUMIU.includes(p.rel));
  if (mt.length) L.push(tx(mt.length === 1 ? 'Ninguém sentou no lugar {de p}.' : `Ninguém sentou nos lugares de ${lista(mt.map(p => p.first))}.`, { p: mt[0] }));
  else if (sm.length) L.push(tx('{p} não respondeu o convite. Guardaram o lugar mesmo assim.', { p: sm[0] }));
  const tr = !s.trv && s.tr && n >= 40 ? vieram.find(p => p.id === s.tr) : null, lb0 = lembra(G, s), lb = lb0 && /entenderam/.test(lb0) && mt.concat(sm).some(p => lb0.includes(p.first)) ? null : lb0; // a piada de dois pede os dois na mesa
  if (tr) { s.trv = 1; L.push(tx('{p} esperou a sobremesa para confessar: “Fui eu que votei na outra chapa.” Pagaram a conta de todo mundo, menos a {dele p}.', { p: tr })); }
  else if (lb) L.push(diz('re_l', RE.lem, { lb }));
  L.push(diz(n >= 40 ? 're_f4' : 're_f', n >= 40 ? RE.fim40 : RE.fim, c));
  return L.join(' ');
};
AM.vinte = (G, c) => { // chamado por am_vinte (amizades.js): devolve null se a turma não tem história
  if (!tem(G) || !vivo(G) || euLonge(G)) return null;
  const t = reune(G, c.n); if (!t) return null;
  B.memory(`${B.cap(ext(c.n))} anos da turma “${G.am.nm}”`, '🥂');
  return { t, c: 'good' };
};
if (AM.reencontro) AM.reencontro('ig_quarenta', 40, 0.6, (G, c) => {
  if (!tem(G)) return null;
  const t = reune(G, c.n); if (!t) return null;
  B.memory(`${B.cap(ext(c.n))} anos da turma “${G.am.nm}”`, '🥂');
  return { t, c: 'good' };
});

// ======================================================================
// IR PARA O LUGAR DE SEMPRE (uma vez por ano, na tela da turma) e o código para quem sumiu
// ======================================================================
const VAI = {
  teen: [
    '{a} chegou com uma notícia enorme, esqueceu qual era no caminho e passou a tarde tentando lembrar. Era que a vizinha tinha pintado o portão.',
    'Vocês combinaram de não fazer nada. Deu certo até as cinco, quando {b} teve uma ideia.',
    'Concurso de quem fica mais tempo calado. {a} perdeu em quatro segundos, reclamando da regra.',
    '{b} leu a conta de luz de casa em voz de novela. O capítulo da taxa de iluminação foi o melhor.',
    'Discutiram duas horas sobre qual superpoder seria mais inútil. Ganhou o {de a}: saber a idade exata de qualquer queijo.',
    'Choveu. Ninguém quis ser a primeira pessoa a ir embora. {a} chegou em casa pingando e disse que tinha suado.',
    '{b} contou um sonho de vinte minutos em que nada acontecia. No fim, todo mundo queria saber o que vinha depois.',
    'Vocês deram nome a cada pessoa que passava. O “Seu Domingos” passou três vezes. Na quarta, a turma deu tchau e ele respondeu.',
    'Um pacote de bolacha, {n} pessoas, partes iguais. Sobrou uma. A negociação durou mais que o pacote.',
    'Ligaram perguntando onde você estava. “{Nlu}.” E fazendo o quê? Você olhou em volta procurando uma resposta. Não tinha.',
    '{a} e {b} apostaram uma hora sem olhar o telefone. {ab:Os dois|As duas} ganharam. A turma ficou com medo.',
    'Ficou tarde. Cada um disse que já ia, na ordem de sempre. Uma hora depois, ninguém tinha ido.'
  ],
  ad: [
    'Você passou {plu} no fim do dia. {a} estava lá, por acaso, também no fim do dia. {ea:Os dois|As duas} fingiram que era combinado.',
    'Marcaram {nlu}, como antes. Às nove e meia alguém bocejou, e ninguém fez piada.',
    'A turma levou cadeira dobrável. Aos {id} anos, o chão {dlu} ficou mais longe.',
    'Um grupo de adolescentes estava no lugar de vocês {nlu}. {b} foi negociar. Voltou com um apelido.',
    '{b} disse que antes passava mais gente por ali. Hoje passa o dobro. A turma é que conhecia todo mundo.',
    'Alguém tinha riscado o nome da turma {nlu}, faz {n0} anos, com um erro de português. {a} foi lá e consertou.',
    'Marcaram de falar da vida. Falaram da vez em que {b} comeu três pastéis e chorou. Ninguém falou da vida, e resolveu.'
  ],
  velho: [
    'Marcaram às três {nlu}. Às duas e meia já estava todo mundo lá, reclamando do atraso dos outros.',
    '{a} levou almofada. {b} levou almofada e garrafa térmica. A próxima etapa é uma poltrona.',
    'Contaram a mesma história de sempre. Hoje quem se salvava no fim era {a}. Semana passada era {b}.',
    'Ficaram uns dez minutos em silêncio. Aos 15 anos isso era concurso, e {a} já teria perdido.',
    'Um menino perguntou se vocês trabalhavam ali. {a} disse que sim, desde {y0}.'
  ],
  so: ['Você foi {plu} {sozinho|sozinha}, ficou cinco minutos e mandou uma foto do chão pra turma. {a} respondeu em quatro segundos: “eu sei onde é”.', 'Você foi {plu} sem avisar ninguém. Continua ruim de sentar. Ficou uma hora.'],
  fim: ['Você foi {plu} {sozinho|sozinha}. Um menino perguntou se você estava esperando alguém. Você disse que sim, por hábito.', 'Você sentou no lugar de sempre, {nlu}, e deixou o resto livre. Ninguém pediu para sentar.']
};
const vaiLa = IG.vai = () => {
  const G = B.G; if (!tem(G)) return null;
  if (!B.limit('ig_vai', 1)) return { t: tx('Você já foi {plu} este ano. O lugar também precisa de folga.'), icon: '📍' };
  const s = st(G), a = id(G), ps = B.shuffle(perto()), c = { a: ps[0], b: ps[1] }; s.vi = (s.vi | 0) + 1;
  let t;
  if (!ps.length) { const g = gente(); c.a = g[0]; t = diz(g.length ? 'vai_s' : 'vai_f', g.length ? VAI.so.slice(0, 1) : VAI.fim, c); S('hap', 2); return { t, icon: '📍', keep: true }; }
  const p = B.pick(ps), d = PP[s.pp[p.id]];
  if (a < 18 && d && B.chance(0.4)) t = tx(d.pl, { p });
  else { const L = (a < 18 ? VAI.teen : a < 60 ? VAI.ad : VAI.velho).filter(x => cabe(x, c, ['a', 'b'])); t = L.length ? diz(a < 18 ? 'vai_t' : a < 60 ? 'vai_a' : 'vai_v', L, c) : diz('vai_s', VAI.so, c); }
  ps.forEach(q => B.bond(q, B.rand(2, 5))); S('hap', B.rand(3, 5));
  return { t, icon: '📍', c: 'good', keep: true };
};
const chama = p => {
  const G = B.G, am = AM.state(G);
  if (!B.limit('ig_chama', 1)) return { t: 'Você já chamou alguém de volta este ano. Código que se usa toda hora vira barulho.', icon: '🤫' };
  if (B.chance(0.55)) {
    p.rel = 'amigo'; p.bond = Math.max(p.bond || 0, 50); delete am.sm[p.id]; am.mk.push([G.year, 'volta', p.id]); S('hap', 5);
    return { t: tx('Você usou {cod} com {p}, depois de tanto tempo. A resposta veio em onze minutos, sem oi: “{s}?” Era isso mesmo.', { p, s: tx(COD[G.ig.cod].s) }), icon: '🤫', c: 'good', keep: true };
  }
  S('hap', -1);
  return { t: tx('Você usou {cod} com {p}. Apareceu como lido. Mais nada. Mas {ele p} não perguntou o que era.', { p }), icon: '🤫', keep: true };
};

// ======================================================================
// TELA: entra em "Minha turma de amigos" (gancho AM.extra em amizades.js)
// ======================================================================
const nomeArco = (d, c) => tx(ARC[d[0]].n, c);
AM.extra = (G, items) => {
  if (!tem(G)) return;
  const s = st(G), a = id(G), out = [];
  for (const it of items) if (it.av && s.pp[it.av.id] && PP[s.pp[it.av.id]]) it.s = B.cap(PP[s.pp[it.av.id]].t) + ' · ' + it.s;
  const eu = items.find(it => it.t === 'Você' && !it.av); if (eu) eu.s = B.cap(meuPapel(G));
  const mora = LU[s.lu], cod = COD[s.cod];
  out.push({ h: 'Só vocês sabem' });
  const u = B.used('ig_vai');
  if (vivo(G) && !euLonge(G)) out.push({ icon: '📍', t: `Ir ${mora.a === 'a' ? 'pra' : 'pro'} ${mora.n}`, s: u ? 'Já foi este ano' : a < 18 ? 'O lugar de sempre' : `O lugar de sempre, desde ${s.y}`, dis: !!u, hot: !u && a < 18, fn: u ? null : () => UI().act(vaiLa) });
  else out.push({ icon: '📍', t: B.cap(mora.a + ' ' + mora.n), s: `O lugar de sempre, desde ${s.y}` });
  out.push({ icon: '🤫', t: 'O código: ' + cod.t.charAt(0).toLowerCase() + cod.t.slice(1), s: `Quer dizer “${tx(cod.s)}”` });
  if (vivo(G) && a >= 18) AM.membros().filter(p => p.alive && SUMIU.includes(p.rel)).slice(0, 2).forEach(p => { const x = B.used('ig_chama'); out.push({ icon: '📡', t: `Usar o código com ${p.first}`, s: x ? 'Só uma vez por ano' : 'Faz tempo que não responde. Talvez a isso', dis: !!x, fn: x ? null : () => UI().act(() => chama(p)) }); });
  if (IG.lata) { const l = IG.lata.item(G); if (l) out.push(l); }
  if (s.arc && ARC[s.arc.k]) out.push({ icon: ARC[s.arc.k].ic, t: nomeArco([s.arc.k], deArco(G, s.arc)), s: 'Está acontecendo' });
  s.done.slice().reverse().forEach(d => { const F = fimDe(d); if (F && ARC[d[0]]) out.push({ icon: ARC[d[0]].ic, t: nomeArco(d, doDone(G, d)), s: `${d[3]} · ${tx(F.pj || '', doDone(G, d))}` }); });
  const i = items.findIndex(it => it.h === 'Rituais');
  items.splice(i < 0 ? items.length : i, 0, ...out);
};

// ======================================================================
// TELA DE MORTE: acrescenta a história da turma ao bloco que já existe (id 'am')
// ======================================================================
{
  const d = (B.DEATH || []).find(x => x.id === 'am');
  if (d && !d._ig) {
    const h0 = d.html;
    d.html = G => {
      const h = h0(G); if (!h || !tem(G)) return h;
      try {
        const s = st(G), L = s.done.map(x => { const F = fimDe(x); return F && F.pj ? tx(F.pj, doDone(G, x)) : ''; }).filter(Boolean);
        const mais = ` Ponto de encontro: ${tx('{lu}')}.` + (L.length ? ` Deixaram ${lista(L)}.` : '') + (IG.lata ? IG.lata.morte(G) : '');
        return h.replace(/<\/div>\s*$/, () => B.esc(mais) + '</div>');
      } catch (e) { console.error('ig morte', e); return h; }
    };
    d._ig = true;
  }
}

// ======================================================================
// SEM REPETIR: o que já existia e contaria a mesma história no mesmo ano
// ======================================================================
const viveu = (G, k) => !!(G.ig && ((G.ig.arc && G.ig.arc.k === k) || (Array.isArray(G.ig.done) && G.ig.done.some(d => d[0] === k))));
const veta = (i, fn) => { const e = B.EVENTS.find(x => x.id === i); if (!e || e['_ig']) return; const c0 = e.cond; e.cond = G => !fn(G) && (!c0 || c0(G)); e._ig = true; };
IG.viveu = viveu;
veta('k_banda', G => viveu(G, 'banda'));
veta('rz_t_rifa_formatura', G => viveu(G, 'rifa'));
veta('es_eleicao_convite', G => viveu(G, 'chapa'));
veta('k_gremio', G => viveu(G, 'chapa'));
// três eventos de apelido diferentes podiam sair na mesma adolescência, cada um com um apelido
const temApelido = G => !!((G.flags && (G.flags.k_apelido || G.flags.sc_apelido)) || (G.dst && G.dst.n));
['k_apelido', 'sc_apelido_pegou', 'ds_apelido'].forEach(i => veta(i, temApelido));
// quem se muda na adolescência não pode ser alguém da turma que continua aparecendo no lugar de sempre
{
  const e = B.EVENTS.find(x => x.id === 'tn_amigo_muda');
  if (e && e.setup && !e._ig) { const s0 = e.setup; e.setup = G => { const c = s0(G); if (!c || !tem(G) || !AM.isMembro(c.a)) return c; const o = B.friends().filter(p => !AM.isMembro(p)); if (!o.length) return null; c.a = B.pick(o); return c; }; e._ig = true; }
}

IG.st = st; IG.tem = tem; IG.gente = gente; IG.perto = perto; IG.vivo = vivo; IG.euLonge = euLonge; IG.longe = longe; IG.resp = resp; IG.ext = ext; IG.lista = lista; IG.daTurma = daTurma;
IG.cabe = cabe; IG.usa = usa; IG.prof = prof; IG.efeito = efeito; IG.doDone = doDone; IG.fimDe = fimDe; IG.escola = escola; IG.palacio = palacio; IG.LUG = LUG; IG.nome = nome; IG.seu = seu; IG.acha = acha; IG.reune = reune;
IG.AMIG = AMIG; IG.PAR = PAR; IG.SUMIU = SUMIU;
})();
