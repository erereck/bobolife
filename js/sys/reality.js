/* BoboLife — Bobo Brother Brasil jogável: seleção, casa, provas, alianças, paredão e o que sobra depois (G.rb, eventos rb_) */
'use strict';
(function () {
const B = window.B;
const R = B.sys.reality = {};
const E = R.E = {};              // regras da temporada (sem tela: dá para simular)
const UI = () => B.ui;
const esc = B.esc;
const st = R.st = () => { const G = B.G; if (!G.rb) G.rb = { h: [], n: 0, vs: [] }; const r = G.rb; r.h = r.h || []; r.vs = r.vs || []; return r; };
const cur = R.cur = (G = B.G) => (G && !G.dead && G.rb && G.rb.s) || null;
R.on = G => !!cur(G);
const clamp = B.clamp, rand = B.rand, chance = B.chance, pick = B.pick;
const lista = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);
const semana = w => `na ${w}ª semana`;

// =====================================================================
// TEXTO: {A} nome · {oA} "o Odair" · {dA} do · {nA} no · {pA} pro · {aA} ao · {A:m|f} · {E:m|f} jogador · {AB:m|f} e {EA:m|f} dupla
// =====================================================================
const ART = { o: ['o', 'a'], O: ['O', 'A'], d: ['do', 'da'], D: ['Do', 'Da'], n: ['no', 'na'], p: ['pro', 'pra'], a: ['ao', 'à'], l: ['pelo', 'pela'] };
const meF = () => !!(B.G && B.G.me && B.G.me.g === 'f');
const T = E.T = (s, c = {}) => String(s)
  .replace(/\{(AB|EA|E|A|B|C):([^|{}]*)\|([^{}]*)\}/g, (m, k, a, b) => {
    const f = k === 'E' ? meF() : k === 'AB' ? c.A && c.B && c.A.g === 'f' && c.B.g === 'f' : k === 'EA' ? meF() && c.A && c.A.g === 'f' : c[k] && c[k].g === 'f';
    return f ? b : a;
  })
  .replace(/\{([oOdDnpal]?)([ABC])\}/g, (m, a, k) => { const p = c[k]; if (!p) return 'alguém'; return a ? ART[a][p.g === 'f' ? 1 : 0] + ' ' + p.n : p.n; })
  .replace(/\{w\}/g, c.w ?? '');
const de = (p, a) => ART[a][p.g === 'f' ? 1 : 0] + ' ' + p.n;

// =====================================================================
// ELENCO
// =====================================================================
const NOMES = {
  f: 'Neide Rosineide Jussara Creuza Gislaine Odete Cleonice Marilene Suelen Ivonete Dalva Tainá Yasmin Ingrid Valdirene Zuleica Edilene Josefa Regiane Norma Dirce Jaqueline Samara Lorrane Nair Soraia Elisângela Cíntia Berenice Kemilly'.split(' '),
  m: 'Odair Valmir Jurandir Edmilson Adalberto Josué Wanderley Lindomar Genival Nivaldo Everaldo Caíque Ruan Breno Otávio Igor Claudemir Ademir Reginaldo Josimar Anselmo Wesley Erivaldo Osmar Hélio Sandoval Tobias Jeferson Moacir Robson'.split(' ')
};
// jeito de jogar: at força em prova · pb carinho do público · mk disfarça o que sente · le cumpre palavra · bo espalha · ra rancor · al topa aliança · hu ri de piada
// vt como vota: forte, planta, traidor, sorte, ultimo, maria (vai com a maioria), barulho, brilho · sim/nao assunto que ama e que detesta
const JE = E.JE = {
  fofo: { i: '📞', n: ['Fofoqueiro', 'Fofoqueira'], d: 'Sabe de tudo antes de acontecer. Conta de tudo logo depois.', at: 40, pb: 52, mk: 0.25, le: 0.5, bo: 0.9, ra: 0.9, al: 0.12, hu: 1.2, vt: 'ultimo', sim: 'desa', nao: 'comida', jobs: ['porteiro de prédio|porteira de prédio', 'cabeleireiro|cabeleireira', 'síndico|síndica'],
    ama: '{OA} ouviu cada detalhe de olho arregalado. Você ganhou {A:um amigo|uma amiga}. Antes do jantar, o segredo já era da casa inteira.', odeia: '{OA} bocejou no meio da receita: "Tá, mas quem brigou?"' },
  estr: { i: '♟️', n: ['Estrategista', 'Estrategista'], d: 'Diz "jogo" em toda frase e se acha gênio. Sorri para todo mundo, o que já é um aviso.', at: 55, pb: 40, mk: 0.9, le: 0.25, bo: 0.2, ra: 0.9, al: 0.3, hu: 0.8, vt: 'forte', sim: 'jogo', nao: 'desa', jobs: ['corretor de imóveis|corretora de imóveis', 'enxadrista de praça', 'vendedor de consórcio|vendedora de consórcio'],
    ama: 'Vocês montaram cinco cenários de votação com grãos de milho. {OA} te chamou de "peça importante".', odeia: '{OA} ouviu seu desabafo inteiro e perguntou: "E isso rende quantos votos?"' },
  cozi: { i: '🍳', n: ['Rei da cozinha', 'Rainha da cozinha'], d: 'Só cozinha. Quem não lava a louça entra numa lista mental sem volta.', at: 38, pb: 60, mk: 0.1, le: 0.9, bo: 0.2, ra: 1.1, al: 0.05, hu: 1.1, vt: 'ultimo', sim: 'comida', nao: 'jogo', jobs: ['merendeiro|merendeira', 'dono de pensão|dona de pensão', 'salgadeiro|salgadeira'],
    ama: '{OA} te deixou provar o molho antes de todo mundo. Nesta casa, isso é cerimônia de casamento.', odeia: '{OA} mexeu a panela mais forte: "Aqui na minha cozinha não se fala de voto."' },
  atle: { i: '🏋️', n: ['Atleta das 5h', 'Atleta das 5h'], d: 'Acorda às 5h e não entende quem não acorda. Ganha prova e perde a paciência com gente parada.', at: 92, pb: 48, mk: 0.15, le: 0.75, bo: 0.2, ra: 0.9, al: 0.08, hu: 0.8, vt: 'planta', sim: 'elogio', nao: 'comida', jobs: ['personal trainer', 'salva-vidas de piscina', 'professor de luta|professora de luta'],
    ama: 'Você elogiou a prancha {dA}. {A:Ele|Ela} fez mais uma, de quatro minutos, enquanto agradecia.', odeia: 'Você falou de coxinha com {oA}, que está há nove dias em déficit calórico. O olho {A:dele|dela} tremeu.' },
  chor: { i: '😭', n: ['Chorão', 'Chorona'], d: 'Chora em prova, em festa e em propaganda de margarina. Lembra de tudo o que fizeram por bem ou por mal.', at: 35, pb: 56, mk: 0, le: 0.85, bo: 0.4, ra: 1.35, al: 0.15, hu: 0.7, vt: 'ultimo', sim: 'desa', nao: 'piada', jobs: ['recreador infantil|recreadora infantil', 'florista', 'cerimonialista'],
    ama: 'Vocês choraram {EA:juntos|juntas} por vinte minutos. Ninguém lembra mais o motivo, mas foi lindo.', odeia: 'Você fez uma piada e {oA} chorou. Você explicou a piada e foi pior.' },
  mist: { i: '🔮', n: ['Místico', 'Mística'], d: 'Vota pelo mapa astral. Ninguém sabe em quem vai cair, nem {A:ele|ela}.', at: 42, pb: 50, mk: 0.2, le: 0.65, bo: 0.3, ra: 0.8, al: 0.1, hu: 1, vt: 'sorte', sim: 'elogio', nao: 'jogo', jobs: ['tarólogo|taróloga', 'massagista de cristais', 'instrutor de ioga|instrutora de ioga'],
    ama: 'Você elogiou a aura {dA}. {A:Ele|Ela} disse que a sua "está em obras, mas bem localizada".', odeia: '{OA} tampou os ouvidos: "Falar de voto em lua minguante dá azia."' },
  fest: { i: '🕺', n: ['Rei da pista', 'Rainha da pista'], d: 'Promete tudo na festa e esquece no café da manhã.', at: 58, pb: 60, mk: 0.1, le: 0.4, bo: 0.5, ra: 0.5, al: 0.3, hu: 1.4, vt: 'maria', sim: 'piada', nao: 'desa', jobs: ['promoter de festa', 'animador de excursão|animadora de excursão', 'DJ de casamento'],
    ama: '{OA} riu tanto que rolou no tapete e levou uma luminária junto.', odeia: 'Você começou a desabafar e {oA} respondeu dançando. Não era a música certa.' },
  infl: { i: '🤳', n: ['Influenciador', 'Influenciadora'], d: 'Acha a câmera antes de achar o banheiro. Não perdoa quem aparece mais.', at: 45, pb: 43, mk: 0.6, le: 0.45, bo: 0.5, ra: 1, al: 0.2, hu: 0.9, vt: 'brilho', sim: 'elogio', nao: 'desa', jobs: ['influenciador de faxina|influenciadora de faxina', 'criador de unboxing|criadora de unboxing', 'modelo de catálogo'],
    ama: 'Você disse que o melhor ângulo {dA} era aquele. {A:Ele|Ela} não saiu mais dele até a noite.', odeia: 'No meio do seu desabafo, {oA} pediu para você chorar um pouco mais para a esquerda, por causa da luz.' },
  just: { i: '⚖️', n: ['Fiscal da moral', 'Fiscal da moral'], d: 'Anota quem mentiu, para quem e a que horas. Traição, para {A:ele|ela}, não prescreve.', at: 50, pb: 47, mk: 0.05, le: 1, bo: 0.55, ra: 1.2, al: 0.02, hu: 0.5, vt: 'traidor', sim: 'desa', nao: 'piada', jobs: ['fiscal de concurso', 'mesário voluntário|mesária voluntária', 'escrevente de cartório'],
    ama: '{OA} ouviu tudo de braços cruzados e, no fim, declarou você {E:inocente|inocente} em primeira instância.', odeia: '{OA} esperou o fim da piada e perguntou: "Isso é verdade ou é mentira?"' },
  plan: { i: '🪴', n: ['Planta', 'Planta'], d: 'Na noite de estreia a produção foi conferir se respirava. Vai com a maioria.', at: 40, pb: 33, mk: 0.5, le: 0.7, bo: 0.1, ra: 0.6, al: 0.12, hu: 1, vt: 'maria', sim: 'comida', nao: 'jogo', jobs: ['arquivista', 'vigia noturno|vigia noturna', 'afinador de piano|afinadora de piano'],
    ama: '{OA} falou por três minutos seguidos sobre pão na chapa. A produção abriu um plantão.', odeia: 'Você perguntou em quem {oA} votaria. {A:Ele|Ela} foi "ver uma coisa lá fora" e não voltou.' },
  tioz: { i: '🍖', n: ['Tiozão do churrasco', 'Tiazona do churrasco'], d: 'Tem piada para tudo e perdoa quase tudo. Menos carne bem passada.', at: 44, pb: 58, mk: 0.05, le: 0.8, bo: 0.35, ra: 0.4, al: 0.15, hu: 1.5, vt: 'barulho', sim: 'piada', nao: 'desa', jobs: ['caminhoneiro aposentado|caminhoneira aposentada', 'dono de bar|dona de bar', 'mecânico|mecânica'],
    ama: '{OA} respondeu com outra piada, que lembrou outra. Vocês pararam às três da manhã, por desidratação.', odeia: 'Você se abriu e {oA} respondeu: "É, a vida é uma linguiça." Ninguém soube continuar.' },
  pavi: { i: '🧨', n: ['Pavio curto', 'Pavio curto'], d: 'Já brigou por causa de uma colher. Vota em quem irritou por último.', at: 66, pb: 44, mk: 0, le: 0.75, bo: 0.3, ra: 1.5, al: 0.05, hu: 0.5, vt: 'ultimo', sim: 'comida', nao: 'elogio', jobs: ['motoboy|motogirl', 'cobrador de van|cobradora de van', 'juiz de várzea|juíza de várzea'],
    ama: 'Vocês concordaram que feijão vai por cima do arroz. {OA} te abraçou com força demais.', odeia: 'Você elogiou o cabelo {dA}. "Tá de ironia?" Não estava. Agora é tarde.' },
  roma: { i: '💘', n: ['Romântico', 'Romântica'], d: 'Se apaixona uma vez por semana, sempre "pela última vez".', at: 47, pb: 51, mk: 0.1, le: 0.65, bo: 0.4, ra: 0.9, al: 0.18, hu: 1.1, vt: 'sorte', sim: 'elogio', nao: 'jogo', jobs: ['cantor de serenata|cantora de serenata', 'confeiteiro|confeiteira', 'professor de dança de salão|professora de dança de salão'],
    ama: '{OA} guardou o seu elogio num potinho. É modo de dizer. Mas tem um potinho.', odeia: '{OA} suspirou: "Você só pensa em voto. E o amor?"' },
  dorm: { i: '😴', n: ['Dorminhoco', 'Dorminhoca'], d: 'Dorme 14 horas por dia e vota em quem faz barulho nas outras dez.', at: 30, pb: 49, mk: 0.3, le: 0.8, bo: 0.1, ra: 0.8, al: 0.08, hu: 0.9, vt: 'barulho', sim: 'comida', nao: 'jogo', jobs: ['testador de colchão|testadora de colchão', 'padeiro do turno da noite|padeira do turno da noite', 'técnico de som|técnica de som'],
    ama: 'Você falou de bolo quente e {oA} acordou de verdade, pela primeira vez na semana.', odeia: 'Você explicou a votação com calma. Quando terminou, {oA} já roncava.' },
  coac: { i: '📣', n: ['Coach', 'Coach'], d: 'Transforma derrota em palestra. Fecha aliança com qualquer coisa que tenha pulso.', at: 56, pb: 39, mk: 0.7, le: 0.4, bo: 0.45, ra: 0.8, al: 0.35, hu: 0.7, vt: 'planta', sim: 'desa', nao: 'piada', jobs: ['mentor de alta performance|mentora de alta performance', 'palestrante de hotel', 'consultor de propósito|consultora de propósito'],
    ama: '{OA} transformou o seu desabafo num método de sete passos e te deu o crédito em dois.', odeia: 'Você contou uma piada. {OA} pediu que você "ressignificasse esse riso".' },
  fa: { i: '📚', n: ['Superfã do programa', 'Superfã do programa'], d: 'Viu todas as temporadas e corrige até a produção. Lê o jogo melhor do que joga.', at: 50, pb: 50, mk: 0.3, le: 0.7, bo: 0.4, ra: 0.9, al: 0.18, hu: 1.1, vt: 'forte', sim: 'jogo', nao: 'comida', jobs: ['bancário|bancária', 'professor de história|professora de história', 'colecionador de ingressos|colecionadora de ingressos'],
    ama: '{OA} comparou você com um finalista de quinze temporadas atrás. Vocês analisaram até o tapete.', odeia: '{OA} te cortou: "Na temporada 9, quem falava de comida saía na terceira semana."' }
};
const FAMOSOS = ['ex-galã mirim|ex-estrela mirim', 'cantor de um sucesso só|cantora de um sucesso só', 'apresentador de leilão de gado|apresentadora de leilão de gado', 'dublador de cachorro|dubladora de cachorro', 'mágico de programa de auditório|mágica de programa de auditório', 'ex-jogador de futsal|ex-jogadora de futsal', 'jurado de concurso de calouros|jurada de concurso de calouros', 'garoto-propaganda de colchão|garota-propaganda de colchão'];
const APRES = [{ n: 'Valdemar Holofote', g: 'm' }, { n: 'Iolanda Brilhante', g: 'f' }, { n: 'Cícero Microfone', g: 'm' }, { n: 'Mirtes Cortina', g: 'f' }, { n: 'Gilson Purpurina', g: 'm' }];
const CASAS = [['Casa de Vó', 'crochê até no extintor'], ['Festa Junina Eterna', 'bandeirinha no banheiro e milho na piscina'], ['Litoral Sem Mar', 'areia em todos os cômodos e nenhuma praia'], ['Shopping de 1994', 'uma escada rolante que não leva a lugar nenhum'], ['Fazenda de Condomínio', 'uma vaca inflável com interfone'], ['Nave de Papelão', 'botões que não ligam nada e um que ninguém explica'], ['Buffet Infantil', 'piscina de bolinhas no lugar do sofá'], ['Hotel Três Estrelas e Meia', 'frigobar vazio e sabonete do tamanho de uma ficha']];
// o que o diretor procura no ano: a pista está na frase, o vídeo certo pesa muito
const PERFIS = [
  { k: 'g', d: 'O diretor disse numa entrevista que "ninguém aguenta mais gente séria na piscina".' },
  { k: 'v', d: 'O diretor reclamou que a última temporada "acabou sem uma única porta batida".' },
  { k: 'i', d: 'O diretor contou que quer "gente que faça a dona de casa largar o pano de prato no meio da pia".' },
  { k: 't', d: 'O diretor avisou que está atrás de "alguém que saiba fazer alguma coisa, para variar".' }
];

// =====================================================================
// CENAS DE CONVIVÊNCIA
// sc(id, ícone, título, motivo na memória, papéis, texto, opções, extra)
// opção: [rótulo no infinitivo, chance (0-1 ou função), efeitos, texto, efeitos se der errado, texto]
// efeitos: a/b relação com A/B · h com a casa · g graça · v vilania · p planta · i carinho/injustiça · x relação A-B · info
// =====================================================================
const SC = E.SC = [];
const sc = (id, i, t, r, ro, x, o, ex) => SC.push(Object.assign({ id, i, t, r, ro, x, o }, ex || {}));
const H = b => c => b + ((c.A ? JE[c.A.k].hu : 1) - 1) * 0.35 + (c.S.me.car ? 0.1 : 0) - (c.S.me.tim ? 0.06 : 0); // piada: depende de quem ouve
const I = b => c => b + (c.S.me.int - 50) / 250;                                                            // argumento
const K = (k, b) => c => b + ((B.G && B.G.skills && B.G.skills[k]) || 0) / 160;                                // talento
const RL = b => c => b + ((c.A ? c.A.r : 50) - 50) / 120;                                                  // depende da relação

sc('louca', '🍽️', 'A pia falou', 'da louça', ['cozi', '*'], 'A pilha de louça já tem nome e cheiro próprio. {OA} diz que a culpa é {dB}. {OB} olha para você.', [
  ['Lavar tudo em silêncio', 1, { a: 9, b: 4, h: 1, p: 7 }, 'Você lavou 43 copos. Nunca houve 43 pessoas nesta casa. {OA} te deu um tapinha nas costas com a mão seca.'],
  ['Abrir o Tribunal da Louça', H(0.62), { a: 5, h: 2, g: 11, p: -4 }, 'Você julgou {oB} de toalha na cabeça, com a esponja como testemunha. Condenação unânime. O Brasil pediu a sequência.', { a: -7, b: -7, v: 4, p: -2 }, 'Ninguém entrou na brincadeira. {OA} achou que era deboche, e {oB} teve certeza.'],
  ['Dizer que foi {oB}', 0.68, { a: 8, b: -14, v: 4, p: -6 }, 'O prato tinha até a marca do batom de cacau {dB}. {OA} agradeceu a sinceridade. {OB}, não.', { a: -9, b: -10, v: 9, p: -4 }, 'A produção passou o replay no telão. O prato era seu.']
]);
sc('ar', '❄️', 'Guerra do ar-condicionado', 'do ar-condicionado', ['*', '*'], 'O quarto está a 16 graus. {OA} dorme de shorts. {OB} dorme de gorro, edredom e mágoa.', [
  ['Negociar 21 graus, com ata assinada', I(0.6), { a: 5, b: 6, h: 2, g: 4, p: -3 }, 'Saiu um acordo de paz com três cláusulas e uma exceção para noite de festa. {OB} chorou de alívio.', { a: -5, b: -4, p: 4 }, 'A reunião durou duas horas e terminou em 16 graus.'],
  ['Esconder o controle', 0.55, { b: 6, a: -4, g: 9, v: 3, p: -5 }, 'Acharam o controle quatro dias depois, dentro do arroz. O país inteiro sabia desde o começo.', { a: -11, b: -3, v: 7, p: -3 }, '{OA} achou o controle dentro da sua fronha e levou a prova para a sala.'],
  ['Ir dormir no sofá', 1, { a: 1, b: 1, p: 8 }, 'Você dormiu na sala. Uma câmera passou nove horas filmando o seu pé.']
]);
sc('requeijao', '🧀', 'O caso do requeijão', 'do requeijão', ['*', '*'], 'Alguém raspou o requeijão coletivo e devolveu o copo vazio para a geladeira. {OA} reuniu a casa para "uma conversa de adulto". Você viu {oB} lambendo a colher.', [
  ['Assumir uma culpa que não é sua', 1, { a: -4, b: 14, i: 8, p: -1 }, 'Você assumiu um crime alheio. O público viu a colher, viu {oB} e viu você. Agora tem gente com raiva do requeijão.'],
  ['Entregar {oB}', 1, { a: 9, b: -15, h: 1, v: 3, p: -5 }, 'Você contou o que viu. {OB} disse que era iogurte. Não era iogurte.'],
  ['Instalar a CPI do Requeijão', H(0.66), { a: 3, h: 2, g: 11, p: -4 }, 'Você convocou três testemunhas e um pão. A sessão terminou em gargalhada e sem culpados.', { a: -8, h: -2, g: 2, v: 3 }, '{OA} não achou graça: "Eu estou falando sério, tem gente aqui sem cálcio."']
]);
sc('ronco', '😤', 'O ronco', 'do ronco', ['dorm', '*'], '{OA} ronca num volume que o jurídico da produção já foi consultado. São quatro da manhã e {oB} está {B:sentado|sentada} na cama, olhando para a parede.', [
  ['Cantar por cima até acordar {oA}', K('canto', 0.45), { a: -2, b: 7, h: 3, g: 10, p: -5 }, 'Você emendou uma ópera inventada. {OA} acordou aplaudindo, sem entender nada.', { a: -9, b: -3, h: -3, g: 3, v: 3 }, 'Você acordou a casa inteira, menos {oA}.'],
  ['Virar {oA} de lado com cuidado', 0.7, { a: 3, b: 8, h: 3, i: 3, p: 2 }, 'Deu certo. O silêncio foi tão bonito que alguém suspirou.', { a: -7, g: 5 }, '{OA} acordou no susto e te deu uma travesseirada com a força de quem dormiu 14 horas.'],
  ['Pôr meia no ouvido e aguentar', 1, { b: -1, p: 8 }, 'Você dormiu com meia no ouvido. Era {dB}, e usada.']
]);
sc('fantasia', '🥦', 'Festa à fantasia', 'da fantasia', ['infl', '*'], 'Só sobraram duas fantasias: um brócolis inflável e um pirata com pouca camisa. {OA} ensaiou a entrada triunfal {A:dele|dela} na frente do micro-ondas, que faz de espelho.', [
  ['Entrar de brócolis', 0.8, { a: -9, h: 2, g: 13, p: -7 }, 'O brócolis não passou na porta e virou a noite. {OA} fez a entrada triunfal para as costas de todo mundo.', { h: -1, g: 6, p: -3 }, 'O brócolis murchou no meio da pista e apitou até o fim da música.'],
  ['Ir de pirata', c => 0.35 + c.S.me.look / 200, { a: -3, b: 6, h: 1, g: 4, v: 3, p: -6 }, 'A internet parou para discutir a sua camisa, ou a falta dela. {OB} pediu para dançar.', { h: -1, g: 5, p: -3 }, 'O tapa-olho te fez errar a porta e entrar na despensa. Duas vezes.'],
  ['Segurar a bolsa de todo mundo', 1, { a: 5, b: 3, h: 2, p: 9 }, 'Você passou a festa cuidando de seis bolsas e um sapato.']
]);
sc('porta', '🚪', 'Atrás da porta', 'da conversa na despensa', ['*', '*'], 'Passando pela despensa, você ouve {oA} e {oB} dizerem o seu nome. A porta está encostada.', [
  ['Ouvir tudo em silêncio, até o fim', 1, { p: 3, info: 'ab' }, 'Você prendeu a respiração atrás do saco de farinha.'],
  ['Entrar perguntando se falavam de você', 0.5, { a: 4, b: 2, g: 3, p: -8 }, '{OA} engasgou com um biscoito e acabou contando metade. Foi a conversa mais honesta da semana.', { a: -6, b: -6, v: 4, p: -7 }, '{AB:Os dois|As duas} disseram "nada, não" ao mesmo tempo, e o clima azedou junto com o leite.'],
  ['Derrubar uma panela e sair assobiando', 1, { a: -3, b: -3, g: 8, p: -3 }, 'A panela rolou por onze segundos. Você assobiou o hino errado e saiu andando de costas.']
]);
sc('placa', '🪧', 'Jogo da Sinceridade', 'da placa de planta', ['*', '*'], 'Dinâmica ao vivo: cada participante entrega a placa de MAIOR PLANTA DA CASA. Chegou a sua vez, e o Brasil está olhando.', [
  ['Dar a placa {pA} e explicar por quê', 1, { a: -14, h: 1, g: 3, v: 3, p: -10 }, 'Você listou três semanas de silêncio {dA}, com data. A plateia fez "uuuh". {A:Ele|Ela} regou a placa com o olhar.'],
  ['Dar a placa {pB} pedindo mil desculpas', 1, { b: -9, p: 2, v: 2 }, 'Você pediu desculpa tantas vezes que {oB} precisou te consolar por ter recebido a placa.'],
  ['Ficar com a placa e se regar', H(0.6), { h: 4, g: 11, p: -3 }, 'Você virou um copo d\'água na própria cabeça. A plateia veio abaixo e o piso também.', { p: 9, i: 2 }, 'O público achou que era confissão.']
]);
sc('capivara', '🦫', 'Castigo da capivara', 'do castigo da capivara', ['*'], '{OA} teve que escolher alguém para o castigo e escolheu você: dois dias de fantasia de capivara. Toda vez que a sirene tocar, você entra na piscina.', [
  ['Encarnar a capivara', H(0.75), { a: 3, h: 3, g: 13, p: -8 }, 'Você passou dois dias se comunicando por assobios. Uma ONG mandou carta de apoio.', { g: 4, i: 6 }, 'Na nona sirene, às quatro da manhã, você só boiou. O Brasil sentiu.'],
  ['Reclamar em todas as sirenes', 1, { a: -8, h: -2, g: 3, v: 6, p: -6 }, 'Foram 23 sirenes e 23 discursos. O último citou a Constituição.'],
  ['Cumprir tudo sem dar um pio', 1, { a: 2, i: 6, p: 4 }, 'Você cumpriu o castigo inteiro sem reclamar. Uma senhora em Itabuna acendeu uma vela por você.']
]);
sc('compras', '🛒', 'A feira dos bobolitos', 'das compras', ['*', 'cozi'], 'Semana magra: sobraram 40 bobolitos para as compras. {OA} quer picanha. {OB} quer ovo para nove dias.', [
  ['Ir de ovo', 1, { a: -8, b: 9, h: 3, p: 2 }, 'Compraram doze dúzias de ovo. A casa comeu bem e o quarto pagou o preço.'],
  ['Ir de picanha', 1, { a: 10, b: -11, h: -3, g: 3, v: 4, p: -3 }, 'Foi a melhor noite da temporada. Os outros seis dias foram de farinha.'],
  ['Torrar tudo em goiabada', H(0.5), { h: 1, g: 12, p: -5 }, 'São quinze quilos de goiabada. Ninguém sabe o motivo, mas ninguém está triste.', { a: -6, b: -8, h: -5, g: 4, v: 6 }, 'No quarto dia, a casa ofereceu você em troca de um pão.']
]);
sc('choro', '💧', 'Alguém chora no quarto', 'do choro no quarto', ['chor', '*'], '{OA} está chorando desde as seis da tarde. Já são onze. Ninguém foi lá.', [
  ['Sentar do lado e escutar', 1, { a: 14, i: 5, p: 1 }, '{OA} contou a vida desde a creche. Você ouviu tudo e segurou o lenço como quem segura um troféu.'],
  ['Fazer graça para quebrar o gelo', H(0.55), { a: 10, g: 8, p: -3 }, '{OA} riu com o nariz entupido, que é o riso mais sincero que existe.', { a: -11, v: 6 }, '{OA} parou de chorar, te olhou e voltou a chorar com o seu nome no meio.'],
  ['Avisar a casa que alguém devia ir lá', 1, { a: -5, p: 5, v: 2 }, 'Você montou uma escala de consolo e se colocou para a semana que vem.']
]);
sc('mapa', '🔮', 'Mapa astral', 'do mapa astral', ['mist!'], '{OA} fez o seu mapa com a data que você falou dormindo. Concluiu que você vai trair alguém antes da próxima lua cheia.', [
  ['Perguntar se cabe recurso', H(0.65), { a: 6, g: 9, p: -3 }, '{OA} levou o pedido a Saturno e voltou com um deferimento parcial.', { a: -5, g: 3 }, '{OA} disse que ironia é coisa de quem tem Lua em Áries.'],
  ['Pedir para ler as suas cartas também', 1, { a: 12, p: 3 }, 'As cartas mostraram uma viagem, um amor e uma infiltração. {OA} está muito {A:envolvido|envolvida} no seu destino.'],
  ['Dizer que signo é bobagem', 1, { a: -13, v: 3, p: -5 }, 'Você disse que astro não vota. {OA} respondeu que astro, não, mas {A:ele|ela}, sim.']
]);
sc('treino', '🌅', 'Bora!', 'do treino das 5h', ['atle!', '*'], 'São 5h07. {OA} acendeu a luz do quarto e gritou "bora!".', [
  ['Levantar e treinar junto', 1, { a: 12, b: -2, g: 1, p: -2 }, 'Você fez 200 agachamentos e desceu a escada sentando em cada degrau. {OA} disse que viu "fogo" em você. Era cãibra.'],
  ['Acertar um travesseiro no interruptor', 0.55, { a: -5, h: 5, g: 11, p: -6 }, 'Foi um arremesso de quatro metros, no escuro. O quarto aplaudiu deitado.', { a: -11, g: 4, v: 5 }, 'O travesseiro acertou {oA} no meio do "bora".'],
  ['Fingir que morreu', 1, { a: -3, g: 3, p: 5 }, '{OA} checou o seu pulso, anotou num caderninho e foi treinar.']
]);
sc('palestra', '📣', 'A palestra', 'da palestra', ['coac!', '*'], '{OA} chamou a casa para a palestra "Paredão: a Dor que Ensina". São 94 slides, todos imaginários.', [
  ['Assistir na primeira fila', 1, { a: 11, h: -1, p: 5 }, 'Você assentiu 94 vezes. {OA} te nomeou "case de sucesso", e o público bocejou junto com você.'],
  ['Pedir a palavra e dar uma palestra sobre a palestra', H(0.62), { a: -5, h: 4, g: 12, p: -6 }, 'Você explicou o método "Senta que Lá Vem". Teve gente chorando de rir e uma pessoa anotando.', { a: -10, h: -2, g: 2, v: 4 }, 'Você esqueceu a segunda etapa do seu próprio método. {OA} ofereceu mentoria.'],
  ['Vender ingresso para {oB} fugir pela lavanderia', 1, { a: -8, b: 9, g: 7, v: 3, p: -4 }, 'Seis pessoas saíram pela lavanderia. {OA} terminou falando para uma planta. Uma planta mesmo, de vaso.']
]);
sc('pave', '🍮', 'A do pavê', 'da piada do pavê', ['tioz!', '*'], '{OA} contou a piada do pavê pela quarta vez hoje. Na sala, um silêncio de velório.', [
  ['Rir como se fosse a primeira vez', 1, { a: 11, h: -1, g: 2, p: 3 }, 'Você riu até a cadeira ranger. {OA} emendou a quinta.'],
  ['Responder com uma piada pior ainda', H(0.55), { a: 7, h: 2, g: 11, p: -4 }, 'A sua foi tão ruim que deu a volta. {OA} tirou o chapéu, que era um pano de prato.', { h: -5, g: 3, v: 2 }, 'Não riram nem os grilos da produção.'],
  ['Pedir a demissão {dA} por justa causa', 1, { a: -9, b: 5, g: 6, v: 4, p: -5 }, 'Você leu a carta de demissão em voz alta. {OA} riu, mas foi guardar o pavê mais cedo.']
]);
sc('camisa', '👕', 'Camisa emprestada', 'da camisa', ['*'], '{OA} apareceu no almoço com a sua camisa da sorte. Tem uma mancha de molho exatamente na sorte.', [
  ['Pedir de volta na hora, ali na mesa', 1, { a: -9, v: 3, p: -5 }, '{OA} tirou a camisa e devolveu com o garfo ainda na mão. O almoço seguiu, mas frio.'],
  ['Aparecer no jantar com a roupa toda {dA}', H(0.7), { a: 3, g: 12, p: -5 }, 'Você veio com a roupa, o boné e o jeito de andar {dA}. A mesa caiu na risada.', { a: -8, g: 4, v: 2 }, '{OA} achou que você estava debochando do jeito de andar {A:dele|dela}. Você estava.'],
  ['Deixar para lá', 1, { a: 5, i: 2, p: 6 }, 'Você disse "imagina, ficou ótima em você" com a cara de quem engoliu um botão.']
]);
sc('cama', '🛏️', 'Falta uma cama', 'da cama', ['*', '*'], 'Mudaram os quartos e falta uma cama. {OA} jogou a mochila na sua. {OB} diz que não viu nada, olhando para o teto.', [
  ['Dormir na cama com {oA} e a mochila', 1, { a: 6, g: 6, p: -1 }, 'Vocês dormiram em diagonal. A mochila ficou com a melhor parte.'],
  ['Devolver a mochila pela janela', 1, { a: -13, h: 1, g: 5, v: 5, p: -9 }, 'A mochila caiu na piscina. A casa se dividiu entre "exagerou" e "eu faria pior".'],
  ['Levar o colchonete para o corredor', 1, { a: 2, i: 5, p: 5 }, 'Você dormiu no corredor. Pisaram em você quatro vezes, e o público contou.']
]);
sc('niver', '🎂', 'Aniversário na casa', 'do aniversário', ['*', '*'], 'É aniversário {dA}. A produção mandou um bolo do tamanho de um sabonete.', [
  ['Dar a sua fatia {pA}', 1, { a: 13, i: 3, p: 1 }, '{OA} comeu as duas fatias em uma mordida e te chamou de família.'],
  ['Puxar o parabéns em ritmo de axé', H(0.7), { a: 6, h: 3, g: 10, p: -4 }, 'O parabéns durou onze minutos e teve coreografia, trenzinho e bis.', { a: -4, g: 4 }, 'Você puxou alto demais e {E:sozinho|sozinha}. Duas estrofes inteiras.'],
  ['Comer o bolo antes da foto', 1, { a: -14, b: 3, g: 5, v: 8, p: -6 }, 'Era pequeno, estava ali e você tem reflexos. {OA} soprou a velinha num prato limpo.']
]);
sc('barata', '🪳', 'Voadora', 'da barata', ['*', '*'], 'Uma barata voadora entrou no quarto. A casa inteira está em cima de três camas.', [
  ['Enfrentar com um chinelo', 0.62, { a: 4, h: 6, g: 5, p: -8 }, 'Um golpe só. A casa te carregou no colo até a cozinha, com o chinelo erguido.', { h: -1, g: 10, p: -4 }, 'Você errou a barata e acertou o abajur, o quadro e {oB}. Nessa ordem.'],
  ['Batizar a barata e dizer que ela é participante', H(0.6), { h: 1, g: 12, p: -3 }, 'A "Dona Zuleide" teve torcida, ficha e entrevista de saída. Durou dois dias.', { a: -5, h: -3, g: 4 }, 'Ninguém dormiu, e a culpa ficou com você.'],
  ['Sair do quarto e fechar a porta', 1, { a: -6, b: -5, h: -3, v: 5, p: 3 }, 'Você fechou a porta por fora. A casa inteira lembra do som da chave.']
]);
sc('merchan', '🧴', 'Ação do patrocinador', 'da propaganda', ['infl', '*'], 'São quarenta segundos ao vivo para elogiar um amaciante. {OA} ensaiou a semana inteira. O diretor apontou para você.', [
  ['Improvisar como se fosse novela', K('atuacao', 0.6), { a: -10, g: 10, p: -7 }, 'Você se declarou para o frasco. O amaciante esgotou em quatro estados.', { a: -4, g: 5, i: 2, p: -2 }, 'Você elogiou "a crocância". Do amaciante.'],
  ['Ceder a vez {pA}', 1, { a: 13, p: 6, i: 1 }, '{OA} brilhou por quarenta segundos e lembrou de você nos quarenta seguintes.'],
  ['Fazer em dupla com {oA}', 1, { a: 6, g: 4, p: -1 }, 'Vocês falaram ao mesmo tempo o tempo todo. O patrocinador chamou de "energia jovem".']
]);
sc('briga', '🥊', 'O chinelo da discórdia', 'da briga do chinelo', ['pavi', '*'], '{OA} e {oB} estão aos gritos por causa de um chinelo. Todo mundo virou a cadeira para assistir.', [
  ['Defender {oA}', 1, { a: 13, b: -13, x: -12, p: -5, i: 1 }, 'Você entrou do lado {dA} com três argumentos e um chinelo na mão. {OB} contou os três.'],
  ['Defender {oB}', 1, { a: -14, b: 13, x: -12, p: -5, i: 1 }, 'Você disse que {oB} tinha razão. {OA} jogou o outro pé do chinelo na parede.'],
  ['Narrar a briga como final de campeonato', H(0.6), { a: -1, b: -1, h: 3, g: 13, p: -5 }, 'No grito de gol, {oA} e {oB} já estavam rindo. Teve replay e entrevista na beira do sofá.', { a: -9, b: -8, g: 3, v: 6 }, 'A briga acabou na hora. Agora {oA} e {oB} têm um assunto em comum: você.'],
  ['Ir beber água', 1, { p: 9 }, 'Você bebeu dois litros de água, devagar, de costas.']
]);
sc('voz', '🎙️', 'Atenção: microfone!', 'do microfone', ['*'], 'Três da manhã. A voz da produção chama o seu nome pela nona vez: "Microfone, por favor". {OA} já está de olho aberto.', [
  ['Fazer um dueto com a voz', K('canto', 0.55), { a: -3, g: 11, p: -4 }, 'A voz entrou no refrão. Foi a primeira vez que alguém ouviu a produção rir.', { a: -8, g: 5 }, '{OA} pediu, com educação e um travesseiro, que você parasse.'],
  ['Perguntar para a voz como ela está', 1, { a: -1, g: 4, i: 6 }, 'A voz demorou. "Cansada, obrigada por perguntar." O Brasil chorou por uma caixa de som.'],
  ['Trocar a pilha e voltar a dormir', 1, { p: 7 }, 'Você trocou a pilha e dormiu. Nada mais a declarar, disse até o microfone.']
]);
sc('biscoito', '🍪', 'Rastro de farelo', 'do biscoito', ['*', 'just'], 'Sumiu um pacote de biscoito e o farelo leva até a cama {dA}. {OB} quer que você conte para todo mundo.', [
  ['Contar para a casa inteira', 1, { a: -13, b: 9, h: 3, v: 2, p: -5 }, 'Você apresentou o caso com fotos mentais. {OA} foi {A:condenado|condenada} a três dias de pia.'],
  ['Avisar {oA} em particular', 1, { a: 13, b: -6, i: 2 }, '{OA} trocou o lençol em quarenta segundos e agora te deve uma. {OB} percebeu o lençol.'],
  ['Cobrar metade do pacote pelo silêncio', 0.55, { a: 3, g: 8, v: 4, p: -4 }, 'Vocês comeram embaixo do edredom. O microfone pegou cada mordida.', { a: -9, b: -5, v: 10, p: -4 }, '{OA} contou da chantagem antes que alguém contasse do biscoito.']
]);
sc('samambaia', '🪴', 'A samambaia da sala', 'da samambaia', ['*'], '{OA} te apresentou ao técnico da antena como "a samambaia da sala". O técnico te cumprimentou com cuidado.', [
  ['Discutir ali mesmo, com o técnico olhando', 1, { a: -11, v: 4, p: -14 }, 'Você listou tudo o que fez na casa. Foi curto, mas foi alto. O técnico ficou do seu lado.'],
  ['Passar o dia sendo samambaia, com vaso e tudo', H(0.75), { a: 4, g: 12, p: -7 }, 'Você ficou seis horas num vaso e só saiu para fazer fotossíntese no jardim.', { g: 5, p: 4 }, 'Ninguém notou diferença.'],
  ['Dar um sorriso amarelo', 1, { a: 2, i: 4, p: 7 }, 'Você sorriu. À noite, alguém te mudou de lugar para pegar mais sol.']
], { c: S => S.im.p > 26 });
sc('cobranca', '🧾', 'A conta chegou', 'da conversa na varanda', ['traido!'], '{OA} parou na sua frente com cara de quem leu o extrato: "Você me deu a sua palavra."', [
  ['Assumir: "Eu joguei"', 1, { a: 4, h: -2, v: 3, p: -8, g: 2 }, '{OA} não gostou, mas respeitou. "Pelo menos agora você falou a verdade." A plateia ficou dividida ao meio.'],
  ['Pedir desculpa de verdade', 1, { a: 14, v: -7, i: 3 }, 'Você pediu desculpa sem usar a palavra "mas". {OA} disse que perdoa, mas que anotou.'],
  ['Negar até o fim', 0.35, { a: 10, v: 4 }, '{OA} acreditou. O Brasil, que viu o confessionário, gritou com a televisão.', { a: -13, h: -4, v: 10 }, 'Você negou e {oA} citou a hora, o voto e a roupa que você usava.']
], { w: 4 });
sc('aliado', '🤝', 'Pedido de aliado', 'do pedido de ajuda', ['aliado!'], '{OA}, que é {A:seu aliado|sua aliada}, soube que o nome {A:dele|dela} está rodando na casa. Pediu para você tomar a frente na sala.', [
  ['Defender {oA} na frente de todo mundo', 1, { a: 15, h: -4, i: 6, p: -9 }, 'Você levantou no meio da sala e falou por {A:ele|ela}. Fez inimigos novos e {A:um amigo|uma amiga} de verdade.'],
  ['Dizer que vai ver isso depois', 1, { a: -8, p: 7 }, '{OA} entendeu o "depois". Todo mundo entende o "depois".'],
  ['Negar que existe aliança', 1, { a: -20, h: 5, v: 9, p: -2 }, 'Você disse que "aqui cada um joga por si". {OA} estava atrás de você, segurando o seu café.']
], { w: 3 });
sc('vip', '🍕', 'Quarto do líder', 'do quarto do líder', ['lider!', '*'], '{OA} está na liderança e pode levar três pessoas para ver um filme com pizza. Duas vagas já foram.', [
  ['Pedir a vaga na cara dura', RL(0.55), { a: 6, b: -5, g: 5, p: -3 }, '{OA} riu da sua coragem e te deu a vaga. A pizza era de brócolis, mas era pizza.', { a: -3, g: 6 }, '{OA} disse que ia pensar e pensou em outra pessoa na sua frente.'],
  ['Pedir a vaga para {oB}', 1, { a: 2, b: 13, i: 4, p: 2 }, '{OB} voltou com um pedaço de pizza escondido no guardanapo. Para você.'],
  ['Montar um cinema de lençol na sala', H(0.72), { a: -5, h: 6, g: 11, p: -6 }, 'Você dublou um filme mudo numa parede branca. O quarto do líder desceu para ver.', { h: -1, g: 5 }, 'O lençol caiu nos primeiros créditos.']
]);
sc('foto', '🖼️', 'Foto trocada', 'da foto trocada', ['*'], 'Chegaram as fotos da família. A {dA} veio trocada: é um cachorro que ninguém conhece.', [
  ['Inventar a biografia do cachorro', H(0.68), { a: 9, g: 10, p: -3 }, 'O cachorro virou o Tio Ademar, 62 anos, aposentado. {OA} dorme com a foto na cabeceira.', { a: -9, g: 3, v: 2 }, '{OA} queria ver a mãe, e você estava fazendo a voz do cachorro.'],
  ['Reclamar com a produção em nome {dA}', 1, { a: 12, i: 3, p: -3 }, 'Você discutiu com uma parede por meia hora. A foto certa chegou à noite.'],
  ['Mostrar a sua foto para todo mundo', 1, { a: -8, h: 1, i: 4, v: 2 }, 'Você contou a história de cada pessoa da foto. {OA} ouviu tudo abraçando o cachorro.']
]);
sc('karaoke', '🎤', 'Karaokê', 'do karaokê', ['fest', '*'], 'Noite de karaokê. {OA} escolheu a música para você: é um agudo de quarenta segundos.', [
  ['Cantar para valer', K('canto', 0.35), { a: 8, h: 4, g: 6, i: 4, p: -7 }, 'Você sustentou o agudo. Um copo trincou e uma lágrima desceu, não necessariamente nessa ordem.', { a: 3, g: 9, p: -5 }, 'No agudo saiu um som que a produção usou depois como sirene.'],
  ['Chamar {oB} para cantar junto', 1, { b: 9, a: 2, g: 4, p: -2 }, 'Cada pessoa cantou uma música diferente. Combinou.'],
  ['Dizer que está com a garganta ruim', 1, { a: -4, p: 8 }, 'Você tossiu duas vezes para dar credibilidade.']
]);
sc('banho', '🚿', '48 minutos de banho', 'do banho', ['*', '*'], '{OA} está no banho há 48 minutos. A água quente acabou para a casa toda. {OB} está de toalha e xampu na mão desde as sete.', [
  ['Bater na porta e cronometrar em voz alta', 1, { a: -9, b: 7, h: 3, g: 6, p: -6 }, 'No minuto 51 você já tinha torcida. {OA} saiu como quem deixa o gramado.'],
  ['Cortar o registro', 0.6, { a: -10, b: 6, h: 2, g: 7, v: 4, p: -6 }, 'O grito foi ouvido na portaria. A fila aplaudiu.', { a: -8, b: -8, h: -4, v: 7 }, 'Você fechou o registro errado e a casa ficou sem água até quinta.'],
  ['Ceder o seu lugar na fila {pB}', 1, { b: 11, i: 3, p: 4 }, '{OB} tomou banho gelado e saiu {B:grato|grata}. Você tomou no dia seguinte.']
]);
sc('boato', '🗯️', 'Você não disse isso', 'do boato', ['*', 'fofo'], 'Corre pela casa que você chamou {oA} de "figurante de luxo". Você não disse. {OB} jura que ouviu.', [
  ['Reunir todo mundo e desmentir', I(0.6), { a: 7, b: -7, i: 7, p: -6 }, 'Você perguntou o dia e a hora. {OB} se enrolou no fuso horário. A verdade venceu por pontos.', { a: -7, h: -2, v: 3, p: -4 }, 'Quanto mais você explicava, mais parecia verdade.'],
  ['Falar só com {oA}', RL(0.65), { a: 10, p: 2 }, '{OA} acreditou em você e passou a olhar {oB} de lado.', { a: -7, p: 2 }, '{OA} disse "tranquilo" sem mexer a boca.'],
  ['Dizer que não falou, mas gostou da frase', 1, { a: -15, g: 9, v: 7, p: -6 }, 'A frase agora é sua. Também é camiseta, segundo a internet.']
]);
sc('arroz', '🍚', 'O arroz', 'do arroz', ['cozi', '*'], 'Hoje o arroz é com você. {OA} te entregou a colher de pau como quem entrega um filho.', [
  ['Caprichar', K('culinaria', 0.4), { a: 11, h: 5, i: 1, p: -2 }, 'Saiu soltinho. {OA} provou, fechou os olhos e devolveu a sua cidadania.', { a: -8, h: -4, g: 8 }, 'Virou um tijolo com alho. Usaram para segurar a porta até o fim da semana.'],
  ['Inventar o "arroz conceitual"', H(0.55), { a: -5, h: 1, g: 11, p: -4 }, 'Você serviu três grãos por prato, com discurso. Repetiram o discurso.', { a: -9, h: -4, g: 3, v: 3 }, 'A casa tinha feito prova o dia inteiro. Não era dia de conceito.'],
  ['Trocar a tarefa com {oB}', 1, { a: -3, b: -3, p: 6 }, '{OB} fez o arroz e você enxugou um garfo.']
]);
sc('cupido', '💌', 'Triângulo de dois lados', 'da história de amor', ['roma!', '*'], '{OA} te contou que está {A:apaixonado|apaixonada} por {B}. {OB} te contou que está se escondendo {dA} na academia.', [
  ['Contar a verdade {pA}', 1, { a: -5, b: 8, i: 4, p: -3 }, '{OA} chorou, agradeceu e na manhã seguinte já amava outra pessoa.'],
  ['Virar cupido', 0.4, { a: 11, b: 6, g: 9, p: -5 }, 'Você armou um jantar com duas velas e uma lanterna. Deu beijo. Você chorou mais que {AB:os dois|as duas}.', { a: -4, b: -12, g: 6, p: -3 }, '{OB} pulou a janela da academia. Estava no térreo, mas valeu pela mensagem.'],
  ['Fingir que não ouviu nenhuma das versões', 1, { p: 8 }, 'Você disse "olha só" para cada versão e foi regar uma planta.']
]);
sc('chinelo', '🩴', 'Estatística', 'da estatística', ['fa!'], '{OA} explicou que, na temporada 14, quem usou chinelo azul venceu. Você está de chinelo azul e a casa inteira olhou para baixo.', [
  ['Trocar de chinelo com {oA}', 1, { a: 9, g: 5, p: -1 }, '{OA} guardou o chinelo num saco com data e etiqueta.'],
  ['Andar mais devagar, para verem melhor', H(0.6), { a: -3, h: -3, g: 10, v: 2, p: -5 }, 'Você desfilou com trilha feita na boca. No dia seguinte, metade da casa estava de azul.', { h: -6, g: 3, v: 4, p: -4 }, 'A casa levou a sério. Agora você é "a ameaça do chinelo".'],
  ['Perguntar o que a estatística diz desta semana', 1, { a: 6, p: 1, info: 'alvo' }, '{OA} abriu um caderno e falou baixo.']
]);
sc('espelho', '🪞', 'A fila do espelho', 'do espelho', ['infl!', '*'], '{OA} está há uma hora falando com a câmera do espelho. Você só queria escovar os dentes.', [
  ['Escovar os dentes no fundo, com espuma', H(0.72), { a: -6, h: 2, g: 12, p: -5 }, 'Você apareceu espumando atrás de uma frase sobre autenticidade. O corte rodou o país.', { a: -11, g: 5, v: 2 }, '{OA} parou o vídeo e pediu "respeito ao conteúdo".'],
  ['Virar {A:o cinegrafista|a cinegrafista}', 1, { a: 12, p: 5 }, 'Você segurou uma lanterna por quarenta minutos. {OA} te marcou de coração.'],
  ['Desligar a luz do banheiro', 1, { a: -12, b: 5, g: 4, v: 4, p: -6 }, '{OA} terminou a frase no escuro. Foi a melhor parte.']
]);
sc('ouro', '🤫', 'Informação de ouro', 'do segredo', ['fofo!'], '{OA} te ofereceu uma informação "de ouro". O preço é um segredo seu.', [
  ['Contar um segredo de verdade', 1, { a: 9, i: 2, v: 1, info: 'alvo' }, 'Você contou. Até o jantar, a casa já perguntava se cicatrizou.'],
  ['Inventar um segredo absurdo', H(0.62), { a: 4, g: 10, p: -4, info: 'alvo' }, 'Você confessou que é {E:herdeiro|herdeira} de um império do palmito. Três pessoas te trataram melhor no café.', { a: -9, v: 3 }, '{OA} conferiu a história com outras duas pessoas e voltou {A:ofendido|ofendida}.'],
  ['Recusar com educação', 1, { a: -4, p: 5 }, '{OA} disse "você que sabe". E agora você não sabe.']
]);
sc('feijao', '🫘', 'O mapa do feijão', 'do mapa de feijão', ['estr!'], '{OA} desenhou o jogo inteiro com feijões na mesa. Você é o feijão da ponta.', [
  ['Comer o feijão que representa {oA}', 1, { a: -9, h: 2, g: 12, p: -6 }, 'Estava cru. Valeu a pena.'],
  ['Pedir para estudar o mapa', 1, { a: 6, v: 2, info: 'alvo' }, '{OA} adorou ter plateia e explicou até o que não devia.'],
  ['Dizer que é genial', 1, { a: 10, p: 4 }, '{OA} concordou.']
]);
sc('piscina', '🏊', 'Empurrão', 'do empurrão na piscina', ['*', '*'], '{OA} te empurrou na piscina de roupa e microfone. {OB} filmou com os olhos.', [
  ['Puxar {oA} junto', H(0.72), { a: 5, h: 2, g: 10, p: -5 }, '{EA:Os dois|As duas} foram para o fundo e o microfone também. A produção mandou a conta para a casa.', { a: -10, g: 4, v: 3 }, '{OA} não sabia nadar, e isso ficou claro no raso.'],
  ['Sair, torcer a roupa e exigir desculpa', 1, { a: -8, i: 3, v: 2, p: -5 }, 'Você cobrou um pedido de desculpa pingando no tapete. Saiu um "foi mal", com vírgula demais.'],
  ['Dizer "tudo bem" e ir se secar', 1, { a: 3, i: 5, p: 5 }, 'Você disse "tudo bem" com água no ouvido. A torcida anotou.']
]);
sc('silencio', '🫥', 'O assunto mudou', 'do silêncio na cozinha', ['*', '*'], 'Quando você entrou na cozinha, {oA} e {oB} pararam de falar e elogiaram o azulejo.', [
  ['Elogiar o azulejo também, por vinte minutos', H(0.65), { a: 2, b: 2, g: 10, p: -2, info: 'a' }, 'No minuto 18, {oA} não aguentou e te contou o assunto.', { a: -4, b: -4, g: 4 }, '{AB:Eles|Elas} foram embora no "rejunte".'],
  ['Pedir a verdade {pA}, cara a cara', RL(0.55), { a: 5, p: -6, info: 'a' }, '{OA} respirou fundo e falou.', { a: -6, v: 2, p: -5 }, '"Era sobre azulejo mesmo", disse {oA}. Não era.'],
  ['Pegar um copo e sair', 1, { p: 7 }, 'Você saiu com o copo vazio. O assunto voltou antes de a porta fechar.']
]);

// =====================================================================
// PROVAS (minijogos) — nota de 0 a 1
// =====================================================================
const num = v => { v = +v; return isFinite(v) ? v : 0; };
const mini = (k, o) => { const f = B.mini && B.mini[k]; return typeof f === 'function' ? Promise.resolve(f(o)) : Promise.resolve(0); };
const PROVAS = E.PROVAS = [
  { id: 'gela', i: '🧊', t: 'Abraço na Geladeira', x: 'Todo mundo abraça uma geladeira de três portas. Quem soltar, sai. O segredo é respirar na hora certa.', run: () => mini('timing', { title: '🧊 Abraço na Geladeira', sub: 'Pare o ponteiro no verde para não soltar', rounds: 3, speed: 1.2 }).then(r => num(r) / 2) },
  { id: 'merc', i: '🛒', t: 'Memória do Mercado', x: 'Um corredor inteiro de produtos virados para baixo. Ache os pares antes que o gerente feche o caixa.', run: () => mini('memory', { title: '🛒 Memória do Mercado', pairs: 6 }).then(r => num(r) / 2) },
  { id: 'luz', i: '💡', t: 'Painel que Pisca', x: 'O painel pisca numa ordem. Você repete. Parece fácil até a quarta luz.', run: () => mini('simon', { title: '💡 Painel que Pisca', sub: 'Repita a sequência do painel', win: 'Sequência completa! O painel pediu para descansar.', rounds: 5 }).then(r => num(r) / 5) },
  { id: 'pasto', i: '🚜', t: 'Rali do Pasto Cenográfico', x: 'Um minitrator, uma pista de barro e uma vaca de fibra de vidro. O patrocinador é um leite.', run: () => mini('race', { title: '🚜 Rali do Pasto Cenográfico', sub: 'Toque na faixa para desviar', car: '🚜', dur: 15000 }).then(r => num(r) / 2) },
  { id: 'dardo', i: '🎯', t: 'Mosca do Patrocinador', x: 'O alvo tem a cara do mascote de um inseticida. Acertar o olho vale mais.', run: () => mini('darts', { title: '🎯 Mosca do Patrocinador', n: 3 }).then(r => clamp(num(r) / 120, 0, 1)) },
  { id: 'tele', i: '⌨️', t: 'Telegrama da Produção', x: 'A produção dita, você digita. Erro de digitação custa caro, como na vida.', run: () => mini('typing', { title: '⌨️ Telegrama da Produção', n: 3, phrases: B.shuffle(['Microfone, por favor', 'Quem escondeu o requeijão?', 'A piscina fecha às seis', 'Não alimentem a capivara', 'O líder dorme até tarde', 'Isso não é uma simulação']).slice(0, 3) }).then(r => num(r) / 2) },
  { id: 'coreo', i: '💃', t: 'Coreografia do Amaciante', x: 'Uma marca de amaciante criou uma dança. Vence quem parecer mais macio.', run: () => mini('rhythm', { title: '💃 Coreografia do Amaciante', dur: 13000, diff: 0.9 }).then(r => clamp(num(r) / 85, 0, 1)) },
  { id: 'joke', i: '✊', t: 'Duelo de Jokenpô', x: 'Tudo se decide no jokenpô, contra {oA}. Dizem que cada pessoa tem uma mania.', duelo: true, run: (S, p) => mini('jokenpo', { title: '✊ Duelo de Jokenpô', foe: duelo(p) }).then(r => r ? 0.95 : 0.25) },
  { id: 'quiz', i: '🧾', t: 'Você Conhece a Sua Casa?', x: 'Perguntas sobre quem mora com você. Quem leu as fichas dos colegas agradece agora.', run: S => mini('quiz', { title: '🧾 Você Conhece a Sua Casa?', n: 4, time: 15, pool: poolQuiz(S) }).then(r => r && r.total ? r.correct / r.total : 0) },
  { id: 'gol', i: '🥅', t: 'Gol na Churrasqueira', x: 'São três cobranças, com o goleiro defendendo de avental.', run: () => mini('penalty', { title: '🥅 Gol na Churrasqueira', sub: 'Escolha o canto', n: 3 }).then(r => num(r) / 3) },
  { id: 'bande', i: '🍹', t: 'Garçom de Navio', x: 'Uma bandeja, doze copos e um piso que balança. Pare no ponto de equilíbrio.', run: () => mini('timing', { title: '🍹 Garçom de Navio', sub: 'Pare no ponto de equilíbrio', rounds: 2, speed: 1.6 }).then(r => num(r) / 2) }
];
const prova = id => PROVAS.find(p => p.id === id) || PROVAS[0];
const MANIA = { fofo: ['copy', 'Repete o que ouviu por último. No jokenpô também.'], estr: ['counter', 'Joga o que venceria a sua última jogada. E explica por quê.'], cozi: ['cycle', 'Segue a receita: pedra, papel, tesoura, nessa ordem.'], atle: ['rock', 'Confia no punho fechado.'], pavi: ['rock', 'Já chega de mão fechada.'], fa: ['freq', 'Anotou o que você mais joga.'], coac: ['cycle', 'Tem um método em três passos.'], tioz: ['rock', '"É pedra ou pa comê?"'], just: ['cycle', 'Acha justo usar uma vez cada.'] };
const duelo = p => { const m = MANIA[p.k] || ['random', 'Ninguém sabe o que passa nessa cabeça.']; return { n: p.n, i: JE[p.k].i, st: m[0], tip: m[1], w: ['Isso foi para a minha família!', 'Eu avisei no confessionário.'], l: ['Quero o replay.', 'O sol bateu no meu olho.'] }; };
const poolQuiz = S => {
  const L = S.p, out = [], cids = B.COUNTRIES.BR.cities, outros = (f, v) => B.shuffle([...new Set(L.map(f))].filter(x => x !== v)).slice(0, 3);
  for (const p of L) {
    out.push({ q: T('De onde é {oA}?', { A: p }), a: [p.c, ...B.shuffle(cids.filter(x => x !== p.c)).slice(0, 3)], cat: 'Ficha' });
    out.push({ q: T('Lá fora, {oA} trabalha como o quê?', { A: p }), a: [B.cap(p.j), ...outros(x => x.j, p.j).map(B.cap)], cat: 'Profissão' });
    out.push({ q: `Quem é "${JE[p.k].n[p.g === 'f' ? 1 : 0]}" nesta casa?`, a: [p.n, ...outros(x => x.n, p.n)], cat: 'Jeito' });
  }
  return out;
};

// =====================================================================
// REGRAS
// p[i]: { n, g, a idade, c cidade, j profissão, k jeito, fm famoso, r relação com você, al aliado, nj jurou não votar em você, pb público, fz força, m memória [[semana, código, valor, ref]], o semana em que saiu, av }
// im: g graça · v vilania · p planta · i carinho | jogador = -1
// =====================================================================
const EX = E.EX = { g: ['graça', '😂'], v: ['vilania', '😈'], p: ['planta', '🪴'], i: ['carinho', '🥺'] };
const viv = E.viv = S => S.p.map((p, i) => i).filter(i => !S.p[i].o);
const nome = E.nome = (S, q, a) => q < 0 ? 'você' : a ? de(S.p[q], a) : S.p[q].n;
const arch = p => JE[p.k] || JE.plan;

E.novo = o => {
  const G = B.G, me = G.me, used = new Set(B.takenNames ? B.takenNames() : [me.first]);
  const ks = B.shuffle(Object.keys(JE)).slice(0, 11), nf = rand(4, 5);
  const S = { ed: Math.max(1, G.year - 2000), y: G.year, ap: rand(0, APRES.length - 1), tm: rand(0, CASAS.length - 1), w: 0, f: 'intro', fam: o.fam ? 1 : 0, p: [], x: [], im: { g: 16, v: 8, p: 18, i: 8 }, led: [], par: [], im0: [], pr: [], pv: [], cs: [], tr: 0, win: 0, rec: 0, mv: 0 };
  S.me = { car: B.trait('carismatico') ? 1 : 0, tim: B.trait('timido') ? 1 : 0, int: me.int, look: me.look, at: (B.trait('atleta') ? 1 : 0) + (me.hea > 80 ? 0.5 : 0) };
  if (S.fam) { S.im.g += 3; S.im.p -= 3; } else S.im.i += 3;
  for (const k in (o.im || {})) S.im[k] = clamp(S.im[k] + o.im[k]);
  const cids = B.shuffle(B.COUNTRIES.BR.cities), fj = B.shuffle(FAMOSOS);
  ks.forEach((k, i) => {
    const J = JE[k], g = chance(0.5) ? 'm' : 'f', gi = g === 'f' ? 1 : 0, fm = i < nf ? 1 : 0;
    const n = pick(NOMES[g].filter(x => !used.has(x))); used.add(n);
    const jb = (fm ? fj[i] : pick(J.jobs)).split('|');
    const a = k === 'tioz' ? rand(48, 63) : k === 'infl' ? rand(20, 31) : fm || k === 'cozi' || k === 'coac' ? rand(27, 55) : rand(21, 54);
    S.p.push({ n, g, a, c: cids[i], j: jb[gi] || jb[0], k, fm, r: clamp(rand(38, 56) + (fm === S.fam ? 5 : -2) + (S.me.car ? 5 : 0) - (S.me.tim ? 3 : 0)), pb: clamp(J.pb + rand(-9, 9)), fz: clamp(J.at + rand(-12, 12)), m: [], o: 0, av: B.avGen ? B.avGen() : null });
  });
  S.p = B.shuffle(S.p);
  S.x = S.p.map((p, i) => S.p.map((q, j) => i === j ? 0 : clamp(rand(34, 62) + (p.fm === q.fm ? 6 : 0))));
  // calendário: 9 eliminações até a final de três, em 6, 7 ou 8 semanas; reviravoltas em semanas diferentes
  const falso = chance(0.3); S.W = falso ? 8 : pick([6, 7, 7]);
  S.el = Array(S.W + 1).fill(1); S.el[0] = 0;
  const livres = B.shuffle(Array.from({ length: S.W - 2 }, (_, i) => i + 2));
  if (falso) { const f = rand(3, 5); S.el[f] = 0; livres.splice(livres.indexOf(f), 1); }
  let sobra = 9 - S.el.reduce((a, b) => a + b, 0); while (sobra-- > 0 && livres.length) S.el[livres.shift()] = 2;
  S.tw = {}; const tws = B.shuffle(['aberto', 'fone', 'anjo', 'volta', 'visita']), sem = B.shuffle(Array.from({ length: S.W - 2 }, (_, i) => i + 2));
  for (let i = 0; i < Math.min(4, S.W - 3); i++) S.tw[sem[i]] = tws[i];
  return S;
};

// memória: o que cada um guarda de você
const lembra = (S, i, cod, val, ref) => { const p = S.p[i]; p.m.push([S.w, cod, Math.round(val), ref ?? null]); if (p.m.length > 9) p.m.splice(p.m.findIndex(m => Math.abs(m[2]) === Math.min(...p.m.map(z => Math.abs(z[2])))), 1); };
const rel = E.rel = (S, i, d, cod, ref) => {
  const p = S.p[i]; if (!p || p.o || !d) return 0;
  if (d < 0) d *= arch(p).ra; else d *= 1 - Math.max(0, p.r - 60) / 90;
  p.r = clamp(Math.round(p.r + d));
  if (cod) lembra(S, i, cod, d, ref);
  return d;
};
const pior = E.pior = (S, i) => { const p = S.p[i]; let b = null; for (const m of p.m) if (m[2] <= -4 && (!b || m[2] * (1 - (S.w - m[0]) * 0.05) < b[2] * (1 - (S.w - b[0]) * 0.05))) b = m; return b; };
// imagem pública: cada gesto entra no livro de contas para o jogador entender depois
const img = E.img = (S, k, d, lab) => {
  if (!d) return;
  if (d > 0) { d *= 1 - S.im[k] / 118; if (k === 'v' && S.fam) d *= 1.25; }
  S.im[k] = clamp(Math.round((S.im[k] + d) * 10) / 10);
  if (Math.abs(d) >= 2.2 && lab) { S.led.push([S.w, k, Math.round(d * 10) / 10, lab]); if (S.led.length > 70) S.led.shift(); }
  if ((k === 'g' || k === 'v' || k === 'i') && d >= 3) S.bold = 1;
};
E.POP = { teto: 66, amado: 60, base: 36, g: 0.5, i: 0.5, p: 0.42, pm: 18, v0: 14, v1: 48, vs: 0.37, vx: 0.72 };
const pop = E.pop = S => {
  const m = S.im, P = E.POP;
  const vil = m.v <= P.v0 ? 0 : m.v <= P.v1 ? (m.v - P.v0) * P.vs : (P.v1 - P.v0) * P.vs - (m.v - P.v1) * P.vx;
  return clamp(P.base + m.g * P.g + m.i * P.i - Math.min(P.pm, Math.max(0, m.p - 18) * P.p) + vil + (S.fam ? 2 : 0), 3, 96);
};
// qual é a cara do jogador para o público (o traço que mais foge do comum)
const eixo = E.eixo = S => { const m = S.im, z = { g: m.g - 19, v: m.v - 19, p: (m.p - 24) * 1.1, i: m.i - 15 }; return Object.keys(z).sort((a, b) => z[b] - z[a])[0]; };

const trai = E.trai = (S, i, como) => {
  const p = S.p[i];
  S.tr++; p.al = 0; p.nj = 0;
  rel(S, i, -34, 'tr', como);
  img(S, 'v', 6, `trair ${de(p, 'o')}`);
  // a pessoa traída conta para quem confia nela
  const ouv = B.shuffle(viv(S).filter(j => j !== i && S.x[j][i] > 48)).slice(0, arch(p).bo > 0.5 ? 4 : 3);
  for (const j of ouv) { rel(S, j, arch(S.p[j]).vt === 'traidor' ? -16 : -9, 'ou', i); }
  S.avisos.push(`${B.cap(de(p, 'o'))} descobriu e ficou ${p.g === 'f' ? 'arrasada' : 'arrasado'}.${ouv.length ? ` Já contou ${lista(ouv.map(j => de(S.p[j], 'p')))}.` : ''}`);
};

E.semana = S => {
  S.w++; S.f = 'semana'; S.bold = 0; S.avisos = []; S.par = []; S.im0 = []; S.fn = null; S.ld = null; S.anj = null; S.anjQ = null; S.sc = null; S.bo = null; S.prop = null; S.log = []; S.vts = null; S.meu = null; S.res = null; S.fora = null; S.fala = null; S.foneR = null; S.vol = null;
  for (const p of S.p) { p.cv = null; }
  S.pr = S.pr.filter(x => x.k !== 'cv');
  if (S.volta != null) { S.im0.push(S.volta); S.volta = null; }
  const u = S.pv; const L = PROVAS.filter(p => !u.includes(p.id)); const pv = pick(L.length ? L : PROVAS); S.pv.push(pv.id); S.pa = pv.duelo ? pick(viv(S)) : null;
  for (const i of viv(S)) { S.p[i].pb = clamp(S.p[i].pb + rand(-5, 5), 12, E.POP.teto); for (const j of viv(S)) if (i !== j) S.x[i][j] = clamp(S.x[i][j] + rand(-4, 4)); }
  if (S.tw[S.w] === 'visita') S.visita = eixo(S);
};
// Bobofone: atende (a) ou não
E.fone = (S, at) => {
  if (!at) { const i = pick(viv(S)); if (chance(0.55)) { S.im0.push(i); S.foneR = T('{OA} atendeu e ganhou imunidade. Você ficou com o barulho do "tu, tu, tu".', { A: S.p[i] }); } else { S.fn = [i]; S.foneR = T('{OA} atendeu e foi direto para o paredão. Às vezes, ficar no sofá é estratégia.', { A: S.p[i] }); } img(S, 'p', 3, 'deixar o Bobofone tocar'); return; }
  img(S, 'p', -4); const r = Math.random();
  if (r < 0.42) { S.im0.push(-1); S.foneR = '"Parabéns, você está imune." Você tentou não sorrir e falhou.'; }
  else if (r < 0.72) { S.fn = [-1]; S.foneR = '"Você está no paredão. Bom almoço." A linha caiu, e você quase caiu junto.'; }
  else { const c = viv(S).slice().sort((a, b) => S.x[a].reduce((t, z) => t + z, 0) - S.x[b].reduce((t, z) => t + z, 0)); const i = pick(c); S.fn = [i]; S.foneR = T('"Quem atendeu não ganha nada. Quem está à sua esquerda vai ao paredão." Era {oA}, que agora acha que foi você.', { A: S.p[i] }); rel(S, i, -7, 'br', 'fone'); }
};
E.pLider = (S, s) => { const n = viv(S).length; return clamp((s >= 0.9 ? 0.5 : s >= 0.65 ? 0.34 : s >= 0.4 ? 0.18 : s >= 0.2 ? 0.07 : 0.02) + (11 - n) * 0.018 + S.me.at * 0.04, 0, 0.75); };
E.prova = (S, s) => { // s null = corpo mole
  S.nota = s; const V = viv(S).filter(i => !(S.fn || []).includes(i)), podeEu = !(S.fn || []).includes(-1);
  if (s != null && podeEu && chance(E.pLider(S, s))) { S.ld = -1; S.win++; img(S, 'p', -7); img(S, 'g', 2); }
  else S.ld = B.pickW(V, i => Math.pow(S.p[i].fz / 50, 2) + 0.15);
  if (s == null) img(S, 'p', 4, 'fazer corpo mole na prova');
  S.im0 = S.im0.filter(q => q !== S.ld);
  if (S.tw[S.w] === 'anjo' && viv(S).length > 4) {
    if (S.ld !== -1 && s != null && s >= 0.6) { S.anj = -1; S.f = 'anjo'; return; }
    const a = pick(V.filter(i => i !== S.ld)); S.anj = a;
    let bq = null, bv = -1; for (const q of [...V, -1]) if (q !== a && q !== S.ld && !S.im0.includes(q)) { const v = (q < 0 ? S.p[a].r + (S.p[a].al ? 20 : 0) : S.x[a][q]) + rand(0, 14); if (v > bv) { bv = v; bq = q; } }
    if (bq != null) { S.im0.push(bq); S.anjQ = bq; }
  }
  S.f = 'provaR';
};
E.anjo = (S, q) => { S.im0.push(q); S.anjQ = q; rel(S, q, 20, 'sv'); img(S, 'i', 3, `dar a imunidade ${de(S.p[q], 'p')}`); S.f = 'provaR'; };

// ---------- cenas ----------
const papel = (S, r, ja) => {
  const req = r.endsWith('!'), k = r.replace('!', ''), V = viv(S).filter(i => !ja.includes(i));
  if (k === '*') return V.length ? pick(V) : null;
  if (k === 'aliado') { const L = V.filter(i => S.p[i].al); return L.length ? pick(L) : null; }
  if (k === 'traido') { const L = V.filter(i => S.p[i].m.some(m => m[1] === 'tr')); return L.length ? pick(L) : null; }
  if (k === 'lider') return S.ld >= 0 && V.includes(S.ld) ? S.ld : null;
  const f = V.find(i => S.p[i].k === k); if (f != null) return f;
  return req ? null : V.length ? pick(V) : null;
};
E.cena = S => {
  const vs = (B.G.rb && B.G.rb.vs) || [], op = [];
  for (const s of SC) {
    if (S.cs.includes(s.id)) continue;
    if (s.c && !s.c(S)) continue;
    const ja = []; let ok = true;
    for (const r of s.ro) { const q = papel(S, r, ja); if (q == null) { ok = false; break; } ja.push(q); }
    if (ok) op.push({ s, ja, w: (s.w || (s.ro[0].endsWith('!') ? 1.6 : 1)) * (vs.includes(s.id) ? 0.2 : 1) });
  }
  const c = B.pickW(op, x => x.w); S.cs.push(c.s.id);
  S.sc = { id: c.s.id, a: c.ja[0], b: c.ja[1] ?? null }; S.f = 'cena';
};
const cenaDef = S => SC.find(s => s.id === S.sc.id);
const cctx = S => ({ S, A: S.p[S.sc.a], B: S.sc.b != null ? S.p[S.sc.b] : null });
const olhar = (S, i) => { const p = S.p[i]; return p.r >= 72 ? T('{OA} confia em você de verdade.', { A: p }) : p.r >= 55 ? T('{OA} gosta de você, sem exagero.', { A: p }) : p.r >= 40 ? T('Para {oA}, você tanto faz.', { A: p }) : p.r >= 25 ? T('{OA} não te engole.', { A: p }) : T('{OA} quer te ver do lado de fora.', { A: p }); };
E.CANSA = [1, 0.5, 0.2, 0.05];
E.escolhe = (S, k) => {
  const d = cenaDef(S), o = d.o[k], c = cctx(S), lab = low1(T(o[0], c));
  const p = clamp(typeof o[1] === 'function' ? o[1](c) : o[1], 0.05, 1), ok = p >= 1 || chance(p), ef = ok || !o[4] ? o[2] : o[4];
  let t = T(ok || !o[4] ? o[3] : o[5], c);
  const re = {};
  for (const [q, z] of [['a', S.sc.a], ['b', S.sc.b]]) if (ef[q] && z != null) { const v = rel(S, z, ef[q], ef[q] <= -7 ? 'br' : ef[q] >= 8 ? 'aj' : null, d.id); re[q] = v > 0 ? 1 : -1; }
  if (ef.h) for (const i of viv(S)) if (i !== S.sc.a && i !== S.sc.b) rel(S, i, ef.h);
  if (ef.x && S.sc.b != null) { S.x[S.sc.a][S.sc.b] = clamp(S.x[S.sc.a][S.sc.b] + ef.x); S.x[S.sc.b][S.sc.a] = clamp(S.x[S.sc.b][S.sc.a] + ef.x); }
  // o público enjoa da mesma nota: repetir o mesmo tipo de cena rende cada vez menos
  const nota = ['g', 'i', 'v'].reduce((m, z) => (ef[z] || 0) > (m ? ef[m] : 3) ? z : m, null);
  if (nota) { S.nr = nota === S.ul ? (S.nr || 0) + 1 : 0; S.ul = nota; }
  const cansa = E.CANSA[Math.min(S.nr || 0, E.CANSA.length - 1)];
  for (const z of ['g', 'v', 'p', 'i']) img(S, z, ef[z] * (z === nota && z !== 'v' ? cansa : 1), lab);
  if (ef.info === 'ab') t += ' ' + olhar(S, S.sc.a) + ' ' + olhar(S, S.sc.b);
  if (ef.info === 'a') t += ' ' + olhar(S, S.sc.a).replace(B.cap(de(c.A, 'o')), c.A.g === 'f' ? 'Ela' : 'Ele');
  if (ef.info === 'alvo') { const v = E.alvo(S); t += v < 0 ? ' O nome da semana é o seu.' : ` O nome da semana é ${S.p[v].n}.`; S.sabe = [S.w, v]; }
  S.sc.k = k; S.sc.t = t; S.sc.re = re; S.sc.l = lab; S.f = 'cenaR';
};

// ---------- quem cada um quer ver fora ----------
const quer = (S, i, j) => {
  const A = S.p[i], J = arch(A), eu = j < 0, q = eu ? null : S.p[j];
  let s = 100 - (eu ? A.r : S.x[i][j]);
  if (J.vt === 'forte') s += eu ? S.win * 9 + (pop(S) - 52) * 0.4 : (q.fz - 50) * 0.22 + (q.pb - 50) * 0.35;
  if (J.vt === 'brilho') s += eu ? (S.im.g - 22) * 0.55 : (q.pb - 50) * 0.4;
  if (J.vt === 'planta') s += eu ? (S.im.p - 24) * 0.6 : ['plan', 'dorm'].includes(q.k) ? 14 : 0;
  if (J.vt === 'traidor') s += eu ? S.tr * 14 : ['estr', 'coac'].includes(q.k) ? 9 : 0;
  if (J.vt === 'barulho') s += eu ? (S.im.g + S.im.v - 34) * 0.25 : ['fest', 'pavi', 'atle'].includes(q.k) ? 9 : 0;
  if (J.vt === 'ultimo' && eu) { const m = A.m[A.m.length - 1]; if (m && m[2] < -4 && S.w - m[0] <= 1) s += 14; }
  if (eu) { if (A.al) s -= 34 * J.le; else if (A.nj) s -= 26 * J.le; if (S.fam && !A.fm) s += 3; }
  return s;
};
const podeIr = (S, q) => q !== S.ld && !S.im0.includes(q) && !S.par.some(x => x.q === q);
const cands = E.cands = S => [...viv(S), -1].filter(q => podeIr(S, q));
const mira = (S, i, ru = 0, camp) => { let b = null, bv = -1e9; for (const j of cands(S)) { if (j === i) continue; let v = quer(S, i, j) + (ru ? Math.random() * ru : 0) + (camp ? camp(j) : 0); if (S.p[i].cv && S.p[i].cv.t === j && S.p[i].cv.ok) v += 60; if (v > bv) { bv = v; b = j; } } return b; };
E.alvo = S => { const n = {}; for (const i of viv(S)) if (i !== S.ld) { const t = mira(S, i); if (t != null) n[t] = (n[t] || 0) + 1; } const k = Object.keys(n).sort((a, b) => n[b] - n[a]); return k.length ? +k[0] : -1; };

// ---------- conversas ----------
E.TEMAS = { comida: ['🍲', 'Falar de comida'], jogo: ['♟️', 'Falar do jogo'], piada: ['🤡', 'Contar uma piada'], desa: ['💬', 'Desabafar'], elogio: ['🌹', 'Fazer um elogio'] };
E.papo = S => {
  S.f = 'papo'; S.mv = S.ld === -1 ? 3 : 2; S.log = []; S.falou = [];
  S.av = E.alvo(S);
  // boato da cozinha: quase sempre certo
  const V = viv(S), certo = chance(0.72), z = certo ? S.av : pick(V); S.bo = z;
  // alguém te procura
  S.prop = null;
  if (chance(0.78)) {
    const ks = B.shuffle(V.filter(i => i !== S.ld || chance(0.3)));
    for (const i of ks) {
      const p = S.p[i], J = arch(p), r = Math.random();
      if (r < 0.34 && !p.al && (p.r >= 52 || J.al >= 0.3)) { S.prop = { k: 'al', i }; break; }
      if (r < 0.72 && p.r >= 40 && S.ld !== -1) { const t = mira(S, i); if (t != null && t >= 0 && t !== i && !S.p[t].al) { S.prop = { k: 'cv', i, t }; break; } }
      if (r < 0.88 && !p.al && !S.pr.some(x => x.q === i && x.k === 'nv')) { S.prop = { k: 'nv', i }; break; }
    }
  }
};
// a mesma resposta não volta enquanto houver outra na fila
const vez = (S, k, L) => { S.vz = S.vz || {}; const n = S.vz[k] == null ? rand(0, L.length - 1) : (S.vz[k] + 1) % L.length; S.vz[k] = n; return L[n]; };
E.responde = (S, sim) => {
  const P = S.prop; if (!P) return ''; const p = S.p[P.i], c = { A: p, B: P.t != null ? S.p[P.t] : null }; let t = '';
  if (P.k === 'al') { if (sim) { p.al = 1; rel(S, P.i, 8); t = T(vez(S, 'fe', ['Fechado. {OA} cuspiu na mão antes de apertar. Você queria ter visto antes.', 'Fechado. {OA} quis assinar num guardanapo. Agora existe um guardanapo.', 'Fechado. {OA} te abraçou e cochichou o nome de outra pessoa. Deve ter sido o plano.']), c); E.muitas(S); } else { rel(S, P.i, -9, 'rj'); t = T(vez(S, 'rj', ['{OA} disse "sem problema" e foi oferecer a mesma aliança ao próximo.', '{OA} disse "tranquilo" três vezes. Na terceira já não estava.', '{OA} recolheu a mão devagar, como quem anota.']), c); } }
  if (P.k === 'cv') { if (sim) { S.pr.push({ q: P.i, k: 'cv', x: P.t, w: S.w }); p.cv = { t: P.t, ok: chance(0.35 + arch(p).le * 0.6) ? 1 : 0 }; rel(S, P.i, 4); t = T(vez(S, 'cb', ['Combinado: {EA:os dois|as duas} vão votar {nB}. Você deu a sua palavra.', 'Feito: voto {nB}. {OA} repetiu o nome duas vezes, para você não errar.', 'Acordo fechado contra {oB}, na lavanderia, com a máquina ligada para abafar.']), c); } else { rel(S, P.i, -4); t = T(vez(S, 'nc', ['Você não se comprometeu. {OA} fez cara de quem vai lembrar disso.', 'Você disse "vou pensar". {OA} traduziu para "não" sem ajuda.', 'Você mudou de assunto para o almoço. {OA} percebeu o drible.']), c); } }
  if (P.k === 'nv') { if (sim) { S.pr.push({ q: P.i, k: 'nv', w: S.w }); if (chance(0.5 + arch(p).le * 0.5)) p.nj = 1; else p.falso = S.w; rel(S, P.i, 7); t = T(vez(S, 'nv', ['Você prometeu não votar {nA}. {A:Ele|Ela} prometeu de volta, com a mão no peito.', 'Promessa feita. {OA} também prometeu, olhando para o seu queixo.', 'Vocês prometeram não votar {EA:um no outro|uma na outra} e brindaram com água da torneira.']), c); } else { rel(S, P.i, arch(p).vt === 'traidor' ? 3 : -5); t = T(arch(p).vt === 'traidor' ? 'Você disse que não promete o que não sabe. {OA} aprovou com a cabeça.' : vez(S, 'np', ['Você disse que não podia prometer. {OA} riu com metade da boca.', 'Você respondeu "depende". {OA} não gostou de saber do que dependia.']), c); } }
  S.prop = null; S.log.push(t); return t;
};
// aliança com a casa inteira: uma hora alguém compara os contratos
E.muitas = S => { const L = viv(S).filter(i => S.p[i].al); if (L.length >= 4 && chance(0.25 + (L.length - 4) * 0.2)) { for (const i of L) { S.p[i].al = 0; rel(S, i, -13, 'dc'); } img(S, 'v', 6, 'fechar aliança com a casa inteira'); const t = `${lista(L.map(i => B.cap(de(S.p[i], 'o'))).map((x, k) => k ? low1(x) : x))} descobriram que tinham a mesma aliança exclusiva com você. Acabou a aliança.`; S.log.push(t); return t; } return ''; };
E.acoes = (S, i) => {
  const p = S.p[i], out = [], ja = S.falou || [];
  if (p.o) return out;
  const m = pior(S, i);
  if (!ja.includes('t' + i)) out.push('tema');
  if (!p.al && !ja.includes('l' + i)) out.push('al');
  if (S.ld !== -1 && !p.cv && i !== S.ld) out.push('cv');
  if (!ja.includes('q' + i) && i !== S.ld) out.push('quem');
  if (viv(S).length > 3) out.push('ven');
  if (m && !ja.includes('d' + i)) out.push('desc');
  if (E.paquera(S, i) && !ja.includes('f' + i)) out.push('fl');
  return out;
};
E.paquera = (S, i) => { const p = S.p[i], me = B.G.me, o = me.orient || 'h'; if (Math.abs(p.a - me.age) > 14 || S.ro && S.ro.q !== i && !S.p[S.ro.q].o) return false; return o === 'b' || (o === 'g' ? p.g === me.g : p.g !== me.g); };
E.fala = (S, i, k, z) => {
  const p = S.p[i], J = arch(p), c = { A: p, B: z != null && typeof z === 'number' && z >= 0 ? S.p[z] : null }; let t = '';
  if (S.mv <= 0) return ''; S.mv--; S.falou.push({ tema: 't', al: 'l', cv: 'c', quem: 'q', ven: 'v', desc: 'd', fl: 'f' }[k] + i);
  if (k === 'tema') {
    if (z === J.sim) { const n = p.tj = (p.tj || 0) + 1; rel(S, i, n === 1 ? 14 : n === 2 ? 10 : 7, 'pa'); t = T(n === 1 ? J.ama : vez(S, 'tj', ['Era o assunto {A:dele|dela}, e {oA} retomou da frase em que tinha parado.', '{OA} te viu chegando e já começou a falar. Vocês têm uma rotina.', '{OA} contou a mesma história com um final novo. Você riu no lugar certo.', '{OA} guardou o assunto o dia inteiro só para contar para você.', 'Quando {oA} respirou, já era hora do jantar. Você gostou mais do que esperava.']), c); }
    else if (z === J.nao) { rel(S, i, -5); t = T(J.odeia, c); if (z === 'piada' || z === 'comida') img(S, 'g', 1.5); }
    else { rel(S, i, 6 + rand(0, 2)); t = T(pick({ comida: ['Vocês passaram uma hora listando salgados por ordem de saudade.', '{OA} e você concordaram sobre coxinha e discordaram sobre passas. Saldo positivo.'], jogo: ['{OA} ouviu a sua leitura do jogo e contou um pedaço da {A:dele|dela}.', 'Vocês contaram votos nos dedos e faltou dedo.'], piada: ['{OA} riu. Não foi "o" riso, mas foi um riso.', 'A piada era velha e {oA} também conhecia, mas valeu a companhia.'], desa: ['{OA} ouviu com atenção e te ofereceu metade de uma banana.', 'Você se abriu e {oA} respondeu com um silêncio respeitoso, ou com sono.'], elogio: ['{OA} agradeceu e devolveu um elogio do mesmo tamanho.', '{OA} ficou sem graça e arrumou o cabelo.'] }[z]), c); if (z === 'piada' && S.ul !== 'g') img(S, 'g', 2); if (z === 'desa' && S.ul !== 'i') img(S, 'i', 2); }
  }
  if (k === 'al') {
    const ch = clamp(0.12 + (p.r - 38) / 62 + J.al - S.tr * 0.07, 0.03, 0.95);
    if (chance(ch)) { p.al = 1; rel(S, i, 7); img(S, 'p', -2); t = T(pick(['{OA} topou: "{EA:Juntos|Juntas} até a final". Vocês criaram um aperto de mão complicado demais para lembrar.', '{OA} topou antes de você terminar a frase. Bom sinal, ou péssimo.', '{OA} topou e já escolheu o nome da aliança. É horrível, mas é de vocês.', '{OA} pensou, mordeu a bochecha e topou. Selaram com um gole de suco de caju.']), c); const x = E.muitas(S); if (x) t += ' ' + x; }
    else { rel(S, i, -3); t = T(S.tr && chance(0.6) ? '{OA} recusou: "Eu sei como terminam as suas alianças."' : p.r < 45 ? vez(S, 'as', ['{OA} disse que prefere "jogar solto". Você ouviu a risada depois que a porta fechou.', '{OA} perguntou se era pegadinha da produção.', '{OA} disse "com você?" e o ponto de interrogação durou a tarde toda.']) : vez(S, 'ap', ['{OA} pediu um tempo para pensar. É cedo, falta conversa.', '{OA} disse que aliança é coisa séria e que vocês mal dividiram um pão.', '{OA} respondeu "vamos deixar rolar". Nada rolou.']), c); }
  }
  if (k === 'cv') {
    const ch = clamp(0.25 + (p.r - 42) / 75 + (52 - S.x[i][z]) / 60 + (p.al ? 0.3 : 0), 0.04, 0.95);
    if (chance(ch)) { S.pr.push({ q: i, k: 'cv', x: z, w: S.w }); p.cv = { t: z, ok: chance(0.35 + J.le * 0.65) ? 1 : 0 }; img(S, 'v', 1.5); img(S, 'p', -2); t = T(vez(S, 'ct', ['{OA} topou: voto {nB}. Agora é a palavra de {EA:um|uma} contra a palavra {A:do outro|da outra}.', '{OA} topou: voto {nB}. E pediu para você sair primeiro, para ninguém desconfiar.', '{OA} topou: voto {nB}. Vocês combinaram também a cara de surpresa.']), c); }
    else { rel(S, i, -2); t = T(S.x[i][z] > 60 ? '{OA} gosta {dB} e não gostou da proposta.' : vez(S, 'cn', ['{OA} disse que ainda está decidindo. Nesta casa, isso quer dizer não.', '{OA} falou "vou ver e te aviso". Não avisou.', '{OA} ouviu tudo, concordou com tudo e não prometeu nada.']), c); if (S.x[z][i] > 58 && chance(0.4)) { rel(S, z, -9, 'fo', i); t += T(' E o recado chegou {aB} antes do jantar.', c); } }
  }
  if (k === 'quem') {
    const v = mira(S, i), ver = chance(clamp(0.25 + J.le * 0.35 + (p.r - 40) / 90 + (p.al ? 0.2 : 0), 0.05, 0.97));
    let d = v; if (!ver) { const o = cands(S).filter(q => q !== i && q !== v && q >= 0); if (o.length) d = pick(o); }
    if (ver && v === -1) { t = T('{OA} demorou para responder: "Olha... vou ser {A:sincero|sincera}. Em você."', c); rel(S, i, 3); p.dz = [S.w, -1]; }
    else { t = T('{OA} olhou para os lados: "{B}. Mas você não ouviu de mim."', { A: p, B: S.p[d] }); if (!ver) p.mz = S.w; p.dz = [S.w, d]; if (!ver && chance(0.25 + S.me.int / 200)) t += T(' Falou depressa demais e olhando para o seu ombro.', c); }
  }
  if (k === 'ven') {
    S.x[i][z] = clamp(S.x[i][z] - 17); rel(S, i, 2); img(S, 'v', 3, `falar ${de(S.p[z], 'd')} pelas costas`); img(S, 'p', -2);
    t = T(vez(S, 'vn', ['Você contou {pA} o que {oB} "andou falando". Plantou, regou e saiu.', 'Você só fez uma pergunta sobre {oB}. Foi a pergunta certa. {OA} passou a tarde respondendo.', 'Você elogiou {oB} {pA} com um "mas" no meio da frase. {OA} só guardou a parte do "mas".', 'Você repetiu {pA} uma frase {dB}, sem o começo e sem o fim. {OA} ficou em silêncio, fazendo conta.']), c);
    if (chance(J.bo * 0.75 + (S.x[i][z] > 60 ? 0.15 : 0))) { rel(S, z, -17, 'fo', i); img(S, 'v', 3); t += T(' Só que {oA} foi direto contar {pB}.', c); }
  }
  if (k === 'desc') {
    const m = pior(S, i), ok = chance(clamp(1.05 - J.ra * 0.4, 0.3, 0.95));
    if (ok) { rel(S, i, 15); if (m) m[2] = Math.round(m[2] * 0.4); img(S, 'i', 2.5, `pedir desculpa ${de(p, 'p')}`); t = T(vez(S, 'ds', ['{OA} ouviu, respirou e te estendeu a mão. Não esqueceu, mas arquivou.', '{OA} aceitou, com uma condição: você lava a louça até sexta.', '{OA} te abraçou antes do fim da frase. Você tinha ensaiado mais três.']), c); }
    else { rel(S, i, 2); t = T(vez(S, 'dn', ['{OA} disse "tá bom" do jeito que se diz quando não está.', '{OA} respondeu que desculpa não lava louça nem tira voto.', '{OA} ouviu de fone. Sem música, você reparou depois.']), c); }
  }
  if (k === 'fl') {
    const ch = clamp(0.22 + S.me.look / 280 + (p.r - 45) / 80 + (p.k === 'roma' ? 0.25 : 0) + (S.me.car ? 0.08 : 0), 0.05, 0.92);
    if (chance(ch)) {
      S.ro = S.ro && S.ro.q === i ? S.ro : { q: i, v: 0 }; S.ro.v++; rel(S, i, 12); img(S, 'g', 2); img(S, 'i', 3, `viver um romance com ${de(p, 'o')}`); img(S, 'p', -4);
      if (R.fora() && S.ro.v === 1) { S.trf = 1; img(S, 'v', 12, `flertar com ${de(p, 'o')} tendo compromisso aqui fora`); }
      if (S.ro.v >= 2) p.al = 1;
      t = T(S.ro.v === 1 ? 'Vocês conversaram até o sol nascer, com o microfone tampado pela almofada. O país inteiro aumentou o volume.' : S.ro.v === 2 ? 'Teve beijo embaixo do edredom e transmissão nacional. A internet já escolheu o nome do casal, e é péssimo.' : 'Vocês já brigaram por causa de toalha molhada. É oficial: são um casal.', c);
    } else { rel(S, i, -4); img(S, 'g', 3, `levar um fora ${de(p, 'd')}`); t = T(pick(['Você se declarou e {oA} respondeu: "Você é {E:um amigo|uma amiga} tão {E:bom|boa}." O Brasil sentiu daqui.', '{OA} perguntou se era a dinâmica do patrocinador.']), c); }
  }
  S.log.push(t); return t;
};

// ---------- votação ----------
E.abre = S => {
  S.f = 'voto'; S.par = []; S.vts = []; S.avisos = [];
  const tot = viv(S).length + 1, livres = [...viv(S), -1].filter(q => q !== S.ld && !S.im0.includes(q)).length;
  if (livres <= Math.max(1, S.el[S.w]) + 1 || tot <= 4) S.im0 = [];
  for (const q of S.fn || []) if (podeIr(S, q)) S.par.push({ q, s: 'f' });
  if (S.ld === -1) { S.f = 'indica'; return; }
  const q = mira(S, S.ld, 10); if (q != null) S.par.push({ q, s: 'l', m: q < 0 ? pior(S, S.ld) : null });
};
const devo = (S, q) => S.p[q].al || S.pr.some(x => x.k === 'nv' && x.q === q);
E.indica = (S, q) => {
  const p = S.p[q]; S.par.push({ q, s: 'l' });
  if (devo(S, q)) trai(S, q, 'in'); else rel(S, q, -20, 'in');
  if (p.pb >= E.POP.amado) img(S, 'v', 4, `indicar ${de(p, 'o')}, ${p.g === 'f' ? 'queridinha' : 'queridinho'} do público`); else if (p.pb < 42) img(S, 'i', 2);
  img(S, 'p', -3); E.conta(S, null);
};
E.vota = (S, q) => E.conta(S, q);
E.conta = (S, meu) => {
  S.meu = meu; const tot = viv(S).length + 1, n = {}, campo = S.av;
  const add = (i, q) => { if (q == null) return; S.vts.push([i, q]); n[q] = (n[q] || 0) + 1; };
  if (meu != null) add(-1, meu);
  const V = viv(S).filter(i => i !== S.ld), ord = V.filter(i => arch(S.p[i]).vt !== 'maria').concat(V.filter(i => arch(S.p[i]).vt === 'maria'));
  for (const i of ord) {
    const vt = arch(S.p[i]).vt, ade = chance(0.42);
    add(i, mira(S, i, vt === 'sorte' ? 60 : 24, j => (ade && j === campo ? 16 : 0) + (vt === 'maria' ? (n[j] || 0) * 9 : 0)));
  }
  const des = q => (S.ld < 0 ? Math.random() : 100 - (q < 0 ? S.p[S.ld].r : S.x[S.ld][q])) / 100;
  const top = Object.keys(n).map(Number).sort((a, b) => n[b] - n[a] || des(b) - des(a));
  const el = S.el[S.w], tam = Math.min(tot - 1, Math.max(1, el) + 2), nc = el === 2 ? 2 : 1, daCasa = [];
  for (const q of top) { if (daCasa.length >= nc || S.par.length >= tam) break; if (S.par.some(x => x.q === q)) continue; S.par.push({ q, s: 'c', n: n[q] }); daCasa.push(q); }
  S.rec = n[-1] || 0; if (S.rec >= 4) img(S, 'i', 5, 'levar voto da casa inteira'); else if (S.rec >= 2) img(S, 'i', 1.5);
  // palavra dada × voto dado
  const aberto = S.tw[S.w] === 'aberto', x9 = viv(S).some(i => S.p[i].k === 'fofo');
  if (meu != null) {
    const p = S.p[meu];
    if (devo(S, meu)) { img(S, 'v', 6, `votar ${de(p, 'n')} depois de prometer que não`); if (aberto || chance(x9 ? 0.72 : 0.5)) trai(S, meu, 'al'); }
    else if (aberto) rel(S, meu, -12, 'vt'); else if (chance(0.16)) rel(S, meu, -9, 'vt');
    for (const a of S.pr.filter(a => a.k === 'cv' && a.w === S.w && a.x !== meu && !S.p[a.q].o)) { img(S, 'v', 4, `furar o voto combinado com ${de(S.p[a.q], 'o')}`); if (aberto || chance(0.68)) trai(S, a.q, 'cv'); }
    for (const a of S.pr.filter(a => a.k === 'cv' && a.w === S.w && a.x === meu && !S.p[a.q].o)) rel(S, a.q, 9, 'pc');
    if (p.pb < 40) img(S, 'i', 1.5); if (p.pb >= E.POP.amado) img(S, 'v', 2.5, `votar ${de(p, 'n')}`);
  }
  // quem te deve: aliado que votou em você fica marcado para o fim
  for (const [i, q] of S.vts) if (q === -1 && i >= 0) { S.p[i].vm = (S.p[i].vm || 0) + 1; if (S.p[i].al || S.p[i].nj) { S.p[i].judas = S.w; if (aberto) { S.p[i].al = 0; S.avisos.push(T('{OA} tinha jurado que não votaria em você. O voto era aberto e o Brasil fez "ooooh".', { A: S.p[i] })); img(S, 'i', 5, 'levar uma facada em voto aberto'); } } }
  const c1 = daCasa[0];
  S.cg = c1 != null && S.par.length < tam ? c1 : null;
  if (S.cg === -1) { S.f = 'contra'; return; }
  if (S.cg != null) { const q = mira(S, S.cg, 10); if (q != null) S.par.push({ q, s: 'k', by: S.cg, m: q < 0 ? pior(S, S.cg) : null }); }
  S.f = 'votoR';
};
E.contra = (S, q) => { S.par.push({ q, s: 'k', by: -1 }); if (devo(S, q)) trai(S, q, 'cg'); else rel(S, q, -16, 'cg'); img(S, 'p', -3); if (S.p[q].pb >= E.POP.amado) img(S, 'v', 3, `puxar ${de(S.p[q], 'o')} para o paredão`); S.f = 'votoR'; };
E.naBerlinda = S => S.par.some(x => x.q === -1);
E.podeVolta = S => S.tw[S.w] === 'volta' && !S.vol && S.par.length > Math.max(1, S.el[S.w]) + 1 && S.par.some(x => x.s === 'c' || x.s === 'k');
E.volta = (S, s) => {
  const L = S.par.filter(x => x.s === 'c' || x.s === 'k'), eu = L.some(x => x.q === -1); let q;
  if (eu && chance(s >= 0.9 ? 0.72 : s >= 0.5 ? 0.45 : 0.15)) q = -1; else { const z = L.filter(x => x.q >= 0); q = z.length ? pick(z).q : null; }
  if (q != null) { S.par = S.par.filter(x => x.q !== q); S.vol = [q]; if (q === -1) { img(S, 'p', -5); img(S, 'g', 2); } } else S.vol = [];
};
E.FALAS = [['rir', '🤣', 'Fazer graça da própria desgraça'], ['jogo', '😼', 'Assumir: "Vim para jogar"'], ['emo', '🥺', 'Contar tudo o que aguentou em silêncio'], ['grat', '🙏', 'Agradecer a Deus, à produção e ao amaciante']];
const FIT = { g: { rir: 9, jogo: -3, emo: -4, grat: 1 }, v: { rir: -2, jogo: 10, emo: -10, grat: -3 }, i: { rir: -3, jogo: -6, emo: 10, grat: 3 }, p: { rir: 2, jogo: 3, emo: -4, grat: -2 } };
// o mesmo discurso duas vezes já não emociona ninguém
const fit = (S, k) => { const b = FIT[eixo(S)][k], ja = (S.dis = S.dis || []).filter(x => x === k).length; S.dis.push(k); return b > 0 ? Math.round(b * [1, 0.45, 0.2, 0][Math.min(3, ja)]) : b - ja; };
E.discurso = (S, k) => { const e = eixo(S), b = fit(S, k); S.fala = { k, b }; if (b >= 6) img(S, e === 'v' ? 'g' : e, 3, 'acertar o tom no discurso'); S.f = 'elim'; };

// ---------- paredão ----------
// quem já saiu faz campanha lá fora, a favor ou contra você
E.CAMP = 0.08;
E.campanha = S => clamp(S.p.reduce((t, p) => t + (p.o ? (p.r - 46) * E.CAMP : 0), 0), -10, 10);
E.TEMP = 13;
E.sorteio = (S, L) => { const w = L.map(q => Math.exp((50 - ((q < 0 ? pop(S) + E.campanha(S) + (S.fala ? S.fala.b : 0) + (S.w === 1 ? 6 : 0) : S.p[q].pb) + B.gauss(0, 7.5))) / E.TEMP)), t = w.reduce((a, b) => a + b, 0); return L.map((q, i) => ({ q, pc: Math.max(0.4, Math.round(w[i] / t * 1000) / 10) })).sort((a, b) => b.pc - a.pc); };
E.elim = S => {
  const N = viv(S).length + 1, el = S.el[S.w], falso = el === 0;
  S.res = E.sorteio(S, S.par.map(x => x.q)); S.N = N;
  const fora = S.res.slice(0, Math.max(1, el)).map(x => x.q); S.fora = fora; S.falso = falso ? fora[0] : null;
  for (const x of S.res) if (!fora.includes(x.q)) { if (x.q < 0) { S.esc = (S.esc || 0) + 1; img(S, 'i', 6, 'voltar do paredão'); } else S.p[x.q].pb = clamp(S.p[x.q].pb + 2, 12, E.POP.teto); }
  if (falso) { S.f = 'elimR'; if (fora[0] === -1) { img(S, 'i', 9, 'cair no paredão falso'); img(S, 'g', 3); } else { const p = S.p[fora[0]]; p.pb = clamp(p.pb + 6, 12, E.POP.teto); S.volta = fora[0]; if (S.meu === fora[0]) { rel(S, fora[0], -13, 'vt'); } } E.pista(S); return; }
  for (const q of fora) if (q >= 0) { S.p[q].o = S.w; if (S.ro && S.ro.q === q) img(S, 'i', 4, 'perder o par na eliminação'); }
  if (fora.includes(-1)) { E.fim(S, 'voto', N - fora.indexOf(-1)); return; }
  E.pista(S); S.f = 'elimR';
};
// pista do público: o tom do apresentador (nível) e os gritos (cara), com um pouco de ruído
E.pista = S => { const v = pop(S) + rand(-5, 5); S.dica = { t: v >= 68 ? 4 : v >= 57 ? 3 : v >= 46 ? 2 : v >= 35 ? 1 : 0, ax: chance(0.85) ? eixo(S) : pick(['g', 'v', 'p', 'i']), w: S.w, rep: (S.nr || 0) >= 1 ? S.ul : null, a: rand(0, 2), b: rand(0, 2) }; };
E.DEC = { g: 0.84, v: 0.9, i: 0.84 };
E.segue = S => {
  if (S.falso === -1 && S.f !== 'quarto') { S.f = 'quarto'; return; }
  // fim de semana: quem não fez nada marcante vira paisagem; o público esquece aos poucos
  if (!S.bold) img(S, 'p', S.fam ? 9 : 7, 'passar a semana sem aparecer'); else img(S, 'p', -2);
  for (const z of ['g', 'v', 'i']) S.im[z] = Math.round(S.im[z] * E.DEC[z] * 10) / 10;
  if (S.falso === -1) S.volta = -1;
  S.falso = null;
  if (S.w >= S.W || viv(S).length <= 2) { S.f = 'final'; S.fala = null; return; }
  E.semana(S);
};
E.final = (S, k) => {
  S.fala = { k, b: fit(S, k) };
  S.res = E.sorteio(S, [...viv(S), -1]).map(x => x); S.w = S.W + 1;
  // na final o público vota em quem fica: inverte a rejeição
  const inv = S.res.map(x => ({ q: x.q, v: 1 / Math.max(0.6, x.pc) })), t = inv.reduce((a, b) => a + b.v, 0);
  S.res = inv.map(x => ({ q: x.q, pc: Math.round(x.v / t * 1000) / 10 })).sort((a, b) => b.pc - a.pc);
  S.N = 3; E.fim(S, 'final', S.res.findIndex(x => x.q === -1) + 1);
};
E.desiste = S => { S.N = viv(S).length + 1; E.fim(S, 'botao', S.N); };

// ---------- por que acabou assim ----------
const REF = id => { const s = SC.find(z => z.id === id); return s ? s.r : id === 'fone' ? 'do Bobofone' : 'daquela história'; };
// motivo de alguém, contado para o jogador ("porque você traiu a Neide na 3ª semana")
const motivo = E.motivo = (S, i, m) => {
  const p = S.p[i], ele = p.g === 'f' ? 'ela' : 'ele', o = p.g === 'f' ? 'a' : 'o', J = arch(p); m = m || pior(S, i);
  if (!m) return { forte: `te achou forte demais no jogo`, planta: S.im.p > 30 ? 'te achou planta' : `disse que "faltou troca"`, traidor: S.tr ? 'não perdoa traição, nem a dos outros' : 'votou "pela moral da casa"', sorte: 'seguiu o mapa astral', maria: 'foi com a maioria', barulho: 'achou que você faz barulho demais', brilho: 'achou que você aparecia demais', ultimo: `disse que "faltou afinidade"` }[p.k === 'roma' && J.vt === 'sorte' ? 'ultimo' : J.vt];
  const w = semana(m[0]);
  switch (m[1]) {
    case 'tr': return { al: `não perdoou que você prometeu não votar n${ele} e votou ${w}`, cv: `não perdoou que você furou o voto combinado ${w}`, in: `não perdoou que você ${o} indicou ${w}, tendo prometido o contrário`, cg: `não perdoou que você ${o} puxou para o paredão ${w}, tendo prometido o contrário` }[m[3]] || `não perdoou a traição ${w}`;
    case 'in': return `lembrava que você ${o} indicou ao paredão ${w}`;
    case 'cg': return `lembrava que você ${o} puxou para o paredão ${w}`;
    case 'vt': return `soube que você votou n${ele} ${w}`;
    case 'fo': return `soube que você falou d${ele} pelas costas ${w}`;
    case 'ou': return `ouviu ${S.p[m[3]] ? de(S.p[m[3]], 'd') : 'da casa'} que você não cumpre o que promete`;
    case 'dc': return 'descobriu que você tinha aliança com a casa inteira';
    case 'rj': return `não esqueceu que você recusou a aliança ${w}`;
    default: return `ainda estava com raiva por causa ${REF(m[3])} (${m[0]}ª semana)`;
  }
};
const curto = (S, i, m) => { m = m || pior(S, i); const p = S.p[i], w = m ? semana(m[0]) : ''; if (!m) return ''; const O = de(p, 'o'); switch (m[1]) { case 'tr': return `você traiu ${O} ${w}`; case 'in': return `você indicou ${O} ${w}`; case 'cg': return `você puxou ${O} para o paredão ${w}`; case 'vt': return `você votou ${de(p, 'n')} ${w} e a casa soube`; case 'fo': return `você falou ${de(p, 'd')} pelas costas ${w}`; case 'ou': return S.p[m[3]] ? `você traiu ${de(S.p[m[3]], 'o')} e a casa ficou sabendo` : 'você tinha fama de não cumprir promessa'; case 'dc': return 'você fechou aliança com a casa inteira'; case 'br': return `você brigou com ${O} por causa ${REF(m[3])}`; default: return ''; } };
const pesou = (S, k, n = 2) => { const L = {}; for (const [w, a, d, t] of S.led) if (a === k && d > 0 && t !== 'voltar do paredão') { if (!L[t]) L[t] = { t, w, d: 0 }; L[t].d += d; } return Object.values(L).sort((a, b) => b.d - a.d).slice(0, n); };
const PUB = { v: ['vilão', 'vilã'], p: ['planta', 'planta'], g: ['engraçado', 'engraçada'], i: ['injustiçado', 'injustiçada'] };
E.fim = (S, k, pos) => {
  const e = eixo(S), F = S.fi = { k, pos, w: Math.min(S.w, S.W), pop: Math.round(pop(S)), e, pq: [], seg: [] };
  S.f = 'fim';
  // quem ganhou ganhou por graça ou carinho; vilania só explica o prêmio quando foi mesmo a marca da temporada
  if (pos === 1) { const c = S.im; F.e = c.v > Math.max(c.g, c.i) + 12 ? 'v' : c.g >= c.i ? 'g' : 'i'; if (Math.max(c.g, c.i) < 8 && F.e !== 'v') F.e = e; }
  const nomePub = PUB[F.e][meF() ? 1 : 0], ps = pesou(S, F.e).map(x => `${x.t} (${x.w ? x.w + 'ª semana' : 'antes de entrar'})`);
  if (k === 'voto') {
    F.pc = (S.res.find(x => x.q === -1) || {}).pc;
    const me = S.par.find(x => x.q === -1) || {};
    const vot = S.vts.filter(v => v[1] === -1 && v[0] >= 0).map(v => v[0]);
    // casa: quem te pôs lá e por quê
    if (me.s === 'l') { const m = me.m || pior(S, S.ld); F.pq.push(['👑', `${B.cap(de(S.p[S.ld], 'o'))} era líder e te indicou: ${motivo(S, S.ld, m)}.`]); F.c = curto(S, S.ld, m); F.q = S.ld; }
    if (me.s === 'k') { const m = me.m || pior(S, me.by); F.pq.push(['↩️', `${B.cap(de(S.p[me.by], 'o'))} te puxou no contragolpe: ${motivo(S, me.by, m)}.`]); F.c = curto(S, me.by, m); F.q = me.by; }
    if (me.s === 'f') F.pq.push(['☎️', 'Foi o Bobofone que te pôs no paredão. Atender foi escolha sua.']);
    if (me.s === 'c') F.pq.push(['🗳️', `A casa te mandou para o paredão com ${me.n === 1 ? '1 voto' : me.n + ' votos'}.`]);
    if (vot.length) { const L = vot.map(i => ({ i, m: pior(S, i) })).sort((a, b) => (a.m ? a.m[2] : 0) - (b.m ? b.m[2] : 0)); for (const x of L.slice(0, me.s === 'c' ? 3 : 1)) F.pq.push(['✋', `${B.cap(de(S.p[x.i], 'o'))} votou em você: ${motivo(S, x.i, x.m)}.`]); if (!F.c) { const z = L.find(x => x.m && curto(S, x.i, x.m)); if (z) { F.c = curto(S, z.i, z.m); F.q = z.i; } } }
    const fraco = F.pop < 52;
    const riv = S.res.filter(x => x.q >= 0).slice(-1)[0], quem = riv ? de(S.p[riv.q], 'o') : 'o resto do paredão';
    F.pq.push([EX[e][1], fraco && (e === 'g' || e === 'i') ? `Lá fora, o público começava a te ver como ${nomePub}${ps.length ? `, principalmente por ${lista(ps)}` : ''}. Ainda era pouco para ganhar d${/^[ao] /.test(quem) ? '' : 'e '}${quem}.` : e === 'v' || e === 'p' ? `Lá fora, o público te via como ${nomePub}.${ps.length ? ` O que mais pesou: ${lista(ps)}.` : ''}` : `Lá fora, até gostavam de você (${nomePub}), mas ${quem} tinha mais torcida naquela noite.`]);
    if (S.fala && S.fala.b <= -3) F.pq.push(['🎙️', 'O discurso no paredão não combinou com a imagem que o público tinha de você.']);
    if (!F.c) F.c = e === 'p' ? 'o público te achou planta' : e === 'v' ? `o público te achou ${nomePub}` : 'o outro lado do paredão tinha mais torcida';
    else F.c2 = e === 'p' ? 'o público te achava planta' : e === 'v' ? `o público te achava ${nomePub}` : '';
  } else if (k === 'botao') { F.pq.push(['🔴', 'Você apertou o botão e foi embora. Ninguém te tirou de lá.']); F.c = 'você apertou o botão'; } else {
    F.pc = (S.res.find(x => x.q === -1) || {}).pc;
    if (pos === 1) F.pq.push(['🏆', `${F.e === 'v' ? `O público te amou como ${nomePub}, o que é raro` : F.e === 'p' ? `O público te achava planta, mas planta não irrita ninguém` : `O público te viu como ${nomePub}`}${ps.length ? `. O que mais ajudou: ${lista(ps)}` : ''}.`]);
    else { F.pq.push([EX[e][1], `O público te via como ${nomePub}, e isso não bastou contra ${de(S.p[S.res[0].q], 'o')}.${ps.length ? ` ${e === 'g' || e === 'i' ? 'A seu favor' : 'O que mais pesou'}: ${lista(ps)}.` : ''}`]); F.c = `${de(S.p[S.res[0].q], 'o')} tinha mais torcida`; }
    F.pq.push(['🎙️', S.fala.b >= 6 ? 'O discurso final foi a sua cara, e o público reconheceu.' : S.fala.b <= -3 ? 'O discurso final não combinou com a imagem que você construiu.' : 'O discurso final não ajudou nem atrapalhou.']);
    const al = viv(S).concat(S.p.map((p, i) => i).filter(i => S.p[i].o)).filter(i => S.p[i].al && !S.p[i].judas); if (al.length) F.pq.push(['🤝', `${lista(al.slice(0, 3).map((i, z) => z ? de(S.p[i], 'o') : B.cap(de(S.p[i], 'o'))))} ${al.length > 1 ? 'cumpriram' : 'cumpriu'} a palavra com você até o fim.`]);
  }
  if (S.tr && k !== 'botao' && !F.pq.some(x => /traiu|perdoou/.test(x[1]))) { const L = S.p.map((p, i) => [i, p.m.find(m => m[1] === 'tr')]).filter(x => x[1]); if (L.length) F.pq.push(['🗡️', `Você traiu ${lista(L.map(x => `${de(S.p[x[0]], 'o')} (${x[1][0]}ª semana)`))}, e a casa inteira ficou sabendo.`]); }
  // o que você não viu de dentro
  S.p.forEach((p, i) => { if (p.judas) F.seg.push(T('{OA} jurou que não votaria em você e votou na semana {w}.', { A: p, w: p.judas })); else if (p.falso && !p.al) F.seg.push(T('{OA} prometeu não votar em você na {w}ª semana. Com os dedos cruzados, segundo a câmera do corredor.', { A: p, w: p.falso })); else if (p.mz && p.vm) F.seg.push(T('{OA} mentiu quando você perguntou o voto {A:dele|dela}.', { A: p })); else if (!p.al && p.r >= 74 && !p.vm) F.seg.push(T('{OA} nunca votou em você e te defendia quando você saía da sala.', { A: p })); else if (arch(p).mk >= 0.6 && p.r < 34) F.seg.push(T('{OA} sorria para você e falava mal no confessionário.', { A: p })); });
  F.seg = B.shuffle(F.seg).slice(0, 3);
  // quem venceu, se não foi você
  if (pos !== 1) { const L = k === 'final' ? [S.res[0].q] : viv(S); const v = k === 'final' ? L[0] : B.pickW(L, i => Math.exp(S.p[i].pb / 9)); F.vq = v; }
  // aliados e afetos para depois
  const alv = S.p.map((p, i) => i).sort((a, b) => S.p[b].r - S.p[a].r);
  F.am = S.p[alv[0]].r >= 60 ? alv[0] : null; F.ro = S.ro && S.ro.v >= 2 && S.p[S.ro.q].r >= 50 ? S.ro.q : null; if (F.am === F.ro) F.am = alv[1] != null && S.p[alv[1]].r >= 60 ? alv[1] : null;
  const trd = S.p.findIndex(p => p.m.some(m => m[1] === 'tr')); F.td = trd >= 0 ? trd : null;
  // o corte que vai virar meme
  const g = S.led.filter(x => x[2] > 3 && x[0] > 0 && !/^(passar|voltar|levar voto|acertar|deixar o|cair|fazer corpo)/.test(x[3])).sort((a, b) => (b[1] === 'g' ? 3 : 0) + b[2] - (a[1] === 'g' ? 3 : 0) - a[2])[0]; F.mm = g ? g[3] : '';
};

// ---------- piloto automático (o ano virou com a temporada aberta): joga quieto até acabar ----------
E.passivo = S => {
  let n = 0;
  while (S.f !== 'fim' && n++ < 400) {
    switch (S.f) {
      case 'intro': E.semana(S); break;
      case 'semana': if (S.tw[S.w] === 'fone' && !S.foneR) E.fone(S, false); else E.prova(S, null); break;
      case 'prova': E.prova(S, null); break;
      case 'anjo': E.anjo(S, viv(S).filter(i => i !== S.ld)[0]); break;
      case 'provaR': E.cena(S); break;
      case 'cena': { const o = cenaDef(S).o; let b = 0; o.forEach((x, i) => { if ((x[2].p || 0) > (o[b][2].p || 0)) b = i; }); E.escolhe(S, b); break; }
      case 'cenaR': E.papo(S); break;
      case 'papo': S.prop = null; E.abre(S); break;
      case 'indica': E.indica(S, pick(cands(S).filter(q => q >= 0))); break;
      case 'voto': E.vota(S, pick(cands(S).filter(q => q >= 0))); break;
      case 'contra': E.contra(S, pick(cands(S).filter(q => q >= 0))); break;
      case 'votoR': if (E.podeVolta(S)) E.volta(S, 0); else if (E.naBerlinda(S)) S.f = 'defesa'; else S.f = 'elim'; break;
      case 'defesa': E.discurso(S, 'grat'); break;
      case 'elim': E.elim(S); break;
      case 'elimR': case 'quarto': E.segue(S); break;
      case 'final': E.final(S, 'grat'); break;
      default: E.desiste(S);
    }
  }
  if (S.f !== 'fim') E.desiste(S);
};
Object.assign(R, { SC, PROVAS, JE, APRES, CASAS, PERFIS, de, lista, semana, low1, arch, cenaDef, cctx, prova, motivo, olhar, REF });
R.fora = () => { const p = B.partner && B.partner(); return p && p.alive ? p : null; };
// =====================================================================
// TELA
// =====================================================================
B.css(`
.rb-top{background:var(--ink);color:#fff;border-radius:16px;padding:10px 12px;margin:2px 0 8px}
.rb-top b{font:600 17px/1.2 var(--f-t);color:var(--sun);display:block}
.rb-top small{display:block;font-size:13px;font-weight:700;opacity:.85}
.rb-dots{display:flex;gap:5px;margin-top:8px}
.rb-dots span{flex:1;text-align:center;font-size:14px;line-height:24px;border-radius:8px;background:rgba(255,255,255,.1);opacity:.5}
.rb-dots span.on{background:var(--sun);opacity:1}
.rb-dots span.ok{opacity:.9}
.rb-g .grid2{grid-template-columns:repeat(6,minmax(0,1fr));gap:3px 0;margin-bottom:8px}
.rb-g .tile{min-height:70px;padding:3px 0;gap:1px;border:0;background:none;font-size:11.5px;letter-spacing:-.35px;line-height:1.15;justify-content:flex-start;min-width:0}
.rb-v .grid2{grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}
.rb-v .tile{min-height:92px;padding:6px 2px;font-size:13px;line-height:1.15;overflow-wrap:anywhere}
.rb-a{position:relative;display:block;width:46px;height:46px;border-radius:50%;background:var(--bg2);box-shadow:0 0 0 2px var(--line)}
.rb-a .av{width:100%;height:100%;display:block;border-radius:50%;overflow:hidden}
.rb-a i{position:absolute;right:-5px;bottom:-4px;font-style:normal;font-size:15px;line-height:1}
.rb-a.off{filter:grayscale(1);opacity:.4}
.rb-a.alvo{box-shadow:0 0 0 3px var(--bad)}
.rb-a.boa{box-shadow:0 0 0 3px var(--good)}
.rb-a.sel{box-shadow:0 0 0 4px var(--sun)}
.rb-v .rb-a{width:54px;height:54px}
.rb-c{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px;margin-bottom:8px;font-size:15.5px;line-height:1.45}
.rb-c h4{margin:0 0 4px;font:600 18px/1.2 var(--f-t)}
.rb-c p{margin:0 0 6px}.rb-c p:last-child{margin:0}
.rb-c small{color:var(--tx2);font-weight:700;font-size:13px;display:block}
.rb-c.hot{border-color:var(--sun-d);box-shadow:0 0 0 1px var(--sun-d)}
.rb-c.novo{animation:pop .4s ease-out both}
.rb-f{display:flex;gap:10px;align-items:flex-start}
.rb-f .rb-a{flex:none;width:40px;height:40px}
.rb-f>div{flex:1}
.rb-re{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.rb-re span{font-size:13px;font-weight:800;padding:3px 10px;border-radius:99px;background:var(--bg2)}
.rb-pc{display:grid;grid-template-columns:40px 1fr 54px;gap:8px;align-items:center;margin-bottom:8px;font-weight:800;font-size:14px}
.rb-pc .rb-a{width:38px;height:38px}
.rb-pc .tr{height:10px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:3px}
.rb-pc .tr i{display:block;height:100%;border-radius:99px;background:var(--teal);animation:rbg .9s ease-out both}
.rb-pc.fora .tr i{background:var(--bad)}
.rb-pc>span:last-child{text-align:right;font:600 15px var(--f-t)}
@keyframes rbg{from{width:0}}
.rb-im{display:grid;grid-template-columns:104px 1fr;gap:4px 8px;align-items:center;font-size:13.5px;font-weight:800;color:var(--tx2);margin-top:6px}
.rb-im .tr{height:9px;border-radius:99px;background:var(--line);overflow:hidden}
.rb-im .tr i{display:block;height:100%;border-radius:99px;background:var(--sun-d)}
.rb-q{display:flex;gap:8px;margin:0 0 8px;line-height:1.4}
.rb-q>span{flex:none;width:22px;text-align:center}
@media (prefers-reduced-motion:reduce){.rb-c.novo,.rb-pc .tr i{animation:none}}
`);
const U = { sel: null, k: '', busy: false };      // só da tela: nada aqui vai para o save
const eu = () => B.G.me;
const avN = (S, q) => q < 0 ? eu() : Object.assign({ id: 'rb' + S.ed + '_' + q, first: S.p[q].n, g: S.p[q].g, age: S.p[q].a, bond: visto(S, q), alive: true, job: S.p[q].j }, S.p[q].av ? { av: S.p[q].av } : {});
const visto = R.visto = (S, i) => { const p = S.p[i], mk = arch(p).mk; return Math.round(p.r + (p.r < 62 ? (62 - p.r) * mk * 0.8 : 0)); };
const marca = (S, q) => q === S.ld ? '👑' : S.par.some(x => x.q === q) ? '🎯' : S.im0.includes(q) ? '🛡️' : q >= 0 && S.ro && S.ro.q === q && S.ro.v >= 2 ? '💘' : q >= 0 && S.p[q].al ? '🤝' : '';
const bola = (S, q, cls = '', mk = true) => `<span class="rb-a ${cls}${q >= 0 && S.p[q].o ? ' off' : ''}">${B.avatar(avN(S, q))}${mk && marca(S, q) ? `<i>${marca(S, q)}</i>` : ''}</span>`;
const nm = (S, q) => q < 0 ? 'Você' : S.p[q].n;
const card = (h, x, cls = '') => ({ html: `<div class="rb-c ${cls}">${h ? `<h4>${esc(h)}</h4>` : ''}${x}</div>` });
const par = t => `<p>${esc(t)}</p>`;
const comFoto = (S, q, x, cls) => card('', `<div class="rb-f">${bola(S, q)}<div>${x}</div></div>`, cls);
const bt = (icon, t, fn, s, hot = true) => ({ icon, t, s, hot, go: hot, fn });
const letra = i => 'ABCD'[i];

// executa um passo da temporada, paga o que tiver que pagar, salva e redesenha
const passo = R.passo = async fn => {
  const S = cur(); if (!S || B.G.dead || U.busy) return;
  U.busy = true;
  try { const r = fn(S); if (r && r.then) await r; if (S.f === 'fim' && !S.pg) R.premia(S); } catch (e) { console.error('reality', e); } finally { U.busy = false; }
  U.sel = null; B.save(); UI().render(); UI().refresh();
};

// ---------- falas ----------
const TOM = [
  ['{ap} leu o seu nome como quem lê multa.', '{ap} respirou fundo antes de te dar boa-noite. Foi uma respiração longa.', '{ap} disse "reflita" e olhou direto para você.'],
  ['{ap} fez uma pausa comprida depois do seu nome.', '{ap} te desejou "sorte" com muita ênfase na sorte.', '{ap} perguntou se você estava bem. Não parecia uma pergunta.'],
  ['{ap} te deu boa-noite e passou para o próximo.', '{ap} perguntou "tudo bem por aí?" e não esperou a resposta.', '{ap} acenou na sua direção. Talvez fosse para a planta atrás de você.'],
  ['{ap} te deu boa-noite com um sorriso inteiro.', '{ap} fez uma piada com você e esperou a sua. Bom sinal.', '{ap} puxou conversa com você antes de falar do paredão.'],
  ['{ap} esperou os aplausos acabarem para falar com você. Demorou.', '{ap} te chamou por um apelido que você nunca tinha ouvido. Lá fora, todo mundo já conhece.', '{ap} riu antes de terminar a sua frase, e a plateia também.']
];
const GRITO = {
  g: ['Alguém gritou lá do fundo: "Conta outra!"', 'Tem um cartaz com a sua cara e a palavra FIGURINHA.', 'A plateia riu quando a câmera passou por você. Você nem tinha falado.'],
  v: ['Vieram gritos de "cobra!" misturados com palmas.', 'Alguém gritou: "Eu vi, hein!" O Brasil inteiro viu.', 'Tem um cartaz com o seu nome e dois chifrinhos.'],
  p: ['Quando falaram o seu nome, alguém na plateia perguntou: "Quem?"', 'Jogaram um regador de brinquedo no palco. Tinha o seu nome.', 'Um cartaz dizia ACORDA, com a sua foto embaixo.'],
  i: ['Um coro gritou: "Deixa {E:ele|ela} em paz!"', 'Uma senhora da primeira fila chorou quando você acenou.', 'Um cartaz dizia AQUI FORA TE AMAM, com dois corações tortos.']
};
const REPETE = { g: 'Outra voz completou: "A mesma piada de novo?"', i: 'Outro cartaz pedia MENOS LÁGRIMA, MAIS JOGO.', v: 'Outra voz gritou: "Muda o disco!"' };
// cochicho antes do discurso: pista fresca, porque a imagem muda durante a semana
const COCHICHO = { g: ['"Lá fora estão repetindo as suas piadas na fila do banco."', '"Você virou figurinha. Meu grupo da família só fala com a sua cara."'], v: ['"Estão te chamando de vilania ambulante. Com carinho e com audiência."', '"Metade do país te xinga e não perde um dia. É audiência."'], i: ['"Minha mãe acende vela para você. Ela acha que te maltratam aí dentro."', '"O povo está com pena de você. Pena boa, daquela que vota."'], p: ['"Desculpa, qual é mesmo o seu nome?"', '"Tem gente perguntando se você ainda está no programa."'] };
const cochicho = S => { const k = S.f + S.w; if (!S.co || S.co[0] !== k) S.co = [k, chance(0.92) ? eixo(S) : pick(['g', 'v', 'i', 'p'])]; return `Antes de entrar ao vivo, a maquiadora cochichou: ${COCHICHO[S.co[1]][(S.ed + S.w) % 2]}`; };
const pistaTxt = R.pistaTxt = S => { const d = S.dica; if (!d) return ''; return T(TOM[d.t][d.a].replace('{ap}', APRES[S.ap].n) + ' ' + GRITO[d.ax][d.b] + (d.rep ? ' ' + REPETE[d.rep] : '')); };
const TCHAU = {
  fofo: ['"Eu sei de coisas. Me liguem."', 'Levou quarenta minutos para se despedir. Vinte foram de recado.'],
  estr: ['"Faz parte do meu plano." Não fazia.', 'Deixou um mapa da casa com setas. Todas apontavam para a porta.'],
  cozi: ['"Tem feijão no congelador. Não deixem estragar."', 'Saiu sem mala, mas com a panela de pressão.'],
  atle: ['"Saio de cabeça erguida e coluna reta."', 'Fez dez flexões na porta. A produção contou nove.'],
  chor: ['Não deu para entender o que disse. Era choro com consoante.', 'Chorou, riu, chorou de novo e esqueceu a mala.'],
  mist: ['"Eu já sabia. Mercúrio avisou."', 'Benzeu a porta antes de sair. A porta emperrou.'],
  fest: ['Saiu dançando, sem música.', '"A festa continua lá fora!" Era terça-feira.'],
  infl: ['"Me sigam", disse, já de costas, procurando a câmera.', 'Pediu para repetir a saída, porque a luz estava ruim.'],
  just: ['"Fui {A:justo|justa} até o fim." E devolveu uma colher que não era sua.', 'Leu em voz alta uma lista de irregularidades. Era longa, e tinha anexos.'],
  plan: ['Levaram um tempo para notar que já tinha saído.', 'Deu tchau baixinho. Alguém perguntou se era a geladeira.'],
  tioz: ['"É, minha gente: o paredão era pavê ou pra perder?"', '"Não chorem, que a conta de água é de vocês." Riu sozinho até o carro.'],
  pavi: ['Bateu a porta. A porta era de papelão.', 'Saiu dizendo que não estava com raiva. O vaso discorda.'],
  roma: ['Deixou três cartas de amor, para três pessoas.', 'Pediu um último abraço. Foram sete, quase todos na mesma pessoa.'],
  dorm: ['Foi {A:acordado|acordada} para sair.', 'Perguntou se podia sair depois da soneca. Não podia.'],
  coac: ['"Não é uma eliminação, é um reposicionamento."', 'Deixou um bilhete na geladeira: "Acredite". Não disse em quê.'],
  fa: ['"Estatisticamente, era a minha vez."', 'Saiu pedindo autógrafo para quem ficou.']
};
const tchau = (S, q) => T(TCHAU[S.p[q].k][(S.ed + q) % 2], { A: S.p[q] });
const VIDA = ['A despensa tem meio pacote de macarrão e onze opiniões sobre ele.', 'Alguém escreveu "saudade" no vidro do banheiro. Ninguém assumiu.', 'O sol apareceu, e a piscina virou reunião de condomínio.', 'A casa acordou com música de elevador. Era castigo.', 'Acabou o café. O clima é de fim de civilização.', 'A produção trocou o sofá de lugar e houve três crises de choro.', 'Choveu dois dias. Já existe um campeonato de palitinho com regulamento.', 'Uma câmera quebrou no jardim, e todo mundo foi conversar lá.'];
const VOLTA = { tr: ['Palavra tem validade. A sua venceu {w}.', 'Você olhou no meu olho e prometeu. Era o meu olho bom.', 'Eu dei a mão, você contou os dedos e levou dois.'], in: ['Você me mandou para o paredão {w} por \'carinho\'. Toma de volta, com o mesmo carinho.', 'Eu voltei daquele paredão com uma lista. Era curta.'], cg: ['Você me puxou {w}. Eu tenho ombro ruim e memória boa.', 'Quem puxa também é puxado.'], vt: ['Eu soube do seu voto {w}. A casa é grande, mas o eco é maior.'], fo: ['Chegou em mim o que você falou pelas minhas costas. Elas escutam bem.', 'Da próxima vez, fala baixo ou fala na minha frente.'], ou: ['Me contaram como você trata aliado. Prefiro não testar.'], dc: ['Aliança com a casa inteira não é aliança, é assembleia.'], rj: ['Eu te ofereci a mão e você olhou para o relógio.'], br: ['Eu não esqueci a história {r}.', 'Lembra {r}? Pois é, eu também.'] };
const AFIM = { forte: ['Você é forte demais. É um elogio e uma passagem de ida.'], planta: ['Preciso de gente que se mexa. Ontem eu te reguei sem perceber.'], traidor: ['É pela moral da casa.'], sorte: ['Meu ascendente pediu. Eu só assino.'], maria: ['A casa estava indo para esse lado, e eu não gosto de andar sem companhia.'], barulho: ['Você fala antes das onze da manhã.'], brilho: ['Tem gente que ocupa muito espaço na imagem.'], ultimo: ['É por afinidade. A gente quase não trocou.'] };
const fala = (S, i, m) => { const s = m ? VOLTA[m[1]] : null, L = s || AFIM[arch(S.p[i]).vt]; return L[(S.w + i) % L.length].replace('{w}', m ? semana(m[0]) : '').replace('{r}', m ? REF(m[3]) : ''); };
const VISITA = { g: '"Aqui em casa a gente ri o dia inteiro com você. Só não força, tá?"', v: '"Eu te amo. Mas o pessoal da rua está comentando, e não é elogio. Pega leve."', p: '"Aparece mais! Ontem eu achei que a televisão tinha travado em você."', i: '"Todo mundo aqui quer te defender. Come direito e não deixa ninguém te pisar."' };
const parente = () => { const L = B.npcs(['mae', 'pai', 'conjuge', 'noivo', 'namorado', 'irmao', 'melhoramigo', 'amigo', 'filho', 'avo']).filter(p => !p.away && p.age >= 8 && (p.bond || 0) >= 35); return L.length ? B.pickW(L, p => p.bond) : null; };
const REVIRA = {
  aberto: ['📢', 'Voto aberto', 'Esta semana o voto é na sala, em voz alta, olho no olho. Promessa quebrada aparece na hora.'],
  fone: ['☎️', 'O Bobofone está tocando', 'O telefone toca no meio da sala. Pode ser imunidade, pode ser paredão. Ninguém respira.'],
  anjo: ['😇', 'Semana do anjo', 'Quem for bem na prova sem ganhar a liderança dá uma imunidade de presente para alguém.'],
  volta: ['🔄', 'Prova Volta Aqui', 'Quem cair no paredão pelo voto da casa ou pelo contragolpe disputa uma última prova para escapar.'],
  visita: ['📺', 'Recado de casa', '']
};

// ---------- fichas ----------
const TRATA = [['Sai do cômodo quando você entra.', 'Fala de você no passado.'], ['Responde "aham" para tudo o que você diz.', 'Passa o sal sem olhar para você.'], ['Tem com você uma educação de elevador.', 'Sabe o seu nome e pouco mais.'], ['Te trata bem e ri das suas histórias.', 'Guarda lugar para você no sofá.'], ['Te abraça por mais tempo do que o combinado.', 'Divide o chocolate escondido com você.']];
const trata = (S, i) => { const p = S.p[i], v = visto(S, i); if (arch(p).mk >= 0.6 && p.r < 64) return 'Sorri o tempo todo. Difícil saber o que tem atrás.'; return TRATA[v >= 72 ? 4 : v >= 57 ? 3 : v >= 43 ? 2 : v >= 27 ? 1 : 0][i % 2]; };
const NOTA = { aj: ['👍', m => `Gostou de você por causa ${REF(m[3])}.`], pc: ['🤞', () => 'Viu você cumprir um voto combinado.'], sv: ['🛡️', () => 'Ganhou de você uma imunidade.'], pa: ['💬', () => 'Teve uma conversa boa com você.'] };
const passado = (S, i) => { const out = []; let ve = false; for (const m of S.p[i].m.slice(-5)) { const w = `<b>${m[0]}ª semana:</b> `; if (NOTA[m[1]]) out.push(`${NOTA[m[1]][0]} ${w}${esc(NOTA[m[1]][1](m))}`); else if (['vt', 'ou'].includes(m[1])) ve = true; else if (['br', 'in', 'cg', 'tr', 'rj', 'dc', 'fo'].includes(m[1])) out.push(`👎 ${w}${esc({ br: `Brigou com você por causa ${REF(m[3])}.`, in: 'Você indicou ao paredão.', cg: 'Você puxou para o paredão.', tr: 'Você quebrou uma promessa.', rj: 'Você recusou uma aliança.', dc: 'Descobriu suas outras alianças.', fo: 'Soube que você falou pelas costas.' }[m[1]])}`); } if (ve) out.push('🤨 Anda te olhando diferente, e você não sabe por quê.'); return out; };
const ACAO = { tema: ['💬', 'Puxar assunto', 'Cada pessoa ama um assunto e detesta outro'], al: ['🤝', 'Propor aliança', 'Aliado não vota em aliado. Vale para você também'], cv: ['🗳️', 'Combinar voto', 'Vocês votam na mesma pessoa. A casa conta os votos'], quem: ['❓', 'Perguntar em quem vai votar', 'Pode ser verdade'], ven: ['🐍', 'Falar mal de alguém', 'Funciona, até contarem quem falou'], desc: ['🕊️', 'Pedir desculpa', 'Quem guarda rancor demora mais'], fl: ['💘', 'Jogar um charme', ''] };
const faz = (i, k, z, volta) => { for (let n = 0; n < volta; n++) UI().back(); return passo(S => { E.fala(S, i, k, z); S.lq = i; }); };
const acao = async (S, i, k) => {
  if (k === 'tema') { const ks = Object.keys(E.TEMAS), r = await UI().modal({ av: avN(S, i), title: `Assunto com ${de(S.p[i], 'o')}`, text: arch(S.p[i]).d.replace(/\{A:([^|]*)\|([^}]*)\}/g, S.p[i].g === 'f' ? '$2' : '$1'), choices: ks.map(x => ({ t: E.TEMAS[x][0] + ' ' + E.TEMAS[x][1], cls: 'soft' })).concat([{ t: 'Deixar para depois' }]) }); if (!ks[r]) return; return faz(i, 'tema', ks[r], 1); }
  if (k === 'cv' || k === 'ven') return UI().push(() => ({ title: k === 'cv' ? 'Votar em quem?' : 'Falar mal de quem?', items: [{ note: esc(T(k === 'cv' ? 'Você e {oA} votam na mesma pessoa. Se você furar, a conta não fecha e {A:ele|ela} percebe.' : '{OA} vai passar a gostar menos dessa pessoa. Talvez conte quem falou.', { A: S.p[i] })) }, { html: '<div class="rb-v">' }, { tiles: (k === 'cv' ? E.cands(S).filter(q => q >= 0) : viv(S)).filter(q => q !== i).map(q => ({ icon: bola(S, q), t: S.p[q].n, fn: () => faz(i, k, q, 2) })) }, { html: '</div>' }] }));
  return faz(i, k, null, 1);
};
R.viewP = i => () => {
  const S = cur(); if (!S || !S.p[i]) return null;
  const p = S.p[i], J = arch(p), o = p.g === 'f' ? 'a' : 'o', items = [];
  items.push(card('', `<p><b>${J.i} ${esc(J.n[p.g === 'f' ? 1 : 0])}.</b> ${esc(T(J.d, { A: p }))}</p>`));
  if (p.o) { items.push(card('', par(`Saiu na ${p.o}ª semana.`) + par(tchau(S, i)))); return { title: p.n, top: topoP(S, i), items }; }
  const extra = []; if (p.pb >= E.POP.amado) extra.push('📣 A plateia grita mais alto quando falam esse nome.'); else if (p.pb < 34) extra.push('📣 Quando falam esse nome, a plateia tosse.');
  if (p.al) extra.push('🤝 Vocês têm uma aliança.'); if (S.pr.some(x => x.k === 'nv' && x.q === i)) extra.push(`🤞 Você prometeu não votar nel${p.g === 'f' ? 'a' : 'e'}.`); if (p.cv) extra.push(`🗳️ Combinaram votar juntos ${de(S.p[p.cv.t], 'n')}.`); if (p.dz && p.dz[0] === S.w) extra.push(p.dz[1] < 0 ? '👂 Disse que vai votar em você.' : `👂 Disse que vai votar ${de(S.p[p.dz[1]], 'n')}.`);
  items.push(card('', `<p>${esc(trata(S, i))}</p>${extra.map(x => `<p>${esc(x)}</p>`).join('')}`));
  const ps = passado(S, i); if (ps.length) items.push(card('Entre vocês', ps.map(x => `<p>${x}</p>`).join('')));
  if (S.f === 'papo') {
    if (S.mv > 0) { items.push({ h: `Conversas desta semana: ${S.mv === 1 ? 'resta 1' : 'restam ' + S.mv}` }); for (const k of E.acoes(S, i)) { const a = ACAO[k], f = k === 'fl' && R.fora(); items.push({ icon: a[0], t: a[1], s: f ? `${f.first} está assistindo de casa` : k === 'fl' ? 'O microfone pega tudo' : a[2], fn: () => acao(S, i, k) }); } } else items.push({ note: 'Suas conversas da semana acabaram. A casa já está indo para a votação.' });
  } else items.push({ note: 'Dá para conversar depois da convivência, antes da votação.' });
  return { title: p.n, top: topoP(S, i), items };
};
const topoP = (S, i) => { const p = S.p[i]; return `<div class="prof"><div class="pa">${B.avatar(avN(S, i))}</div><div><h4>${esc(p.n)}, ${p.a}</h4><p>${esc(B.cap(p.j))}</p><p>${esc(p.c)} · ${p.fm ? 'Cadeira Cativa' : 'Arquibancada'}</p></div></div>`; };
R.viewEu = () => {
  const S = cur(); if (!S) return null; const al = viv(S).filter(i => S.p[i].al), nv = S.pr.filter(x => x.k === 'nv' && !S.p[x.q].o), items = [];
  items.push(card('A última pista', par(pistaTxt(S) || 'Ainda não teve noite de eliminação. Ninguém sabe o que o público acha de você, nem você.') + '<small>Dentro da casa ninguém vê número. Só dá para ler o tom de quem apresenta e os gritos da plateia.</small>'));
  items.push(card('Suas palavras dadas', al.length || nv.length ? (al.length ? par(`🤝 Aliança com ${lista(al.map(i => de(S.p[i], 'o')))}.`) : '') + (nv.length ? par(`🤞 Prometeu não votar ${lista(nv.map(x => de(S.p[x.q], 'n')))}.`) : '') : par('Nenhuma. Ninguém pode te cobrar nada, nem te defender.')));
  if (S.tr) items.push(card('', par(`🗡️ Promessas quebradas que a casa descobriu: ${S.tr}.`)));
  return { title: 'Você na casa', items };
};

// ---------- a casa ----------
const FASE = { intro: -1, semana: 0, anjo: 0, provaR: 0, cena: 1, cenaR: 1, papo: 2, indica: 3, voto: 3, contra: 3, votoR: 3, defesa: 4, elim: 4, elimR: 4, quarto: 4, final: 5 };
const topo = S => {
  const n = viv(S).length + 1, k = FASE[S.f];
  return `<div class="rb-top"><b>Bobo Brother Brasil ${S.ed}</b><small>${S.f === 'intro' ? `Casa "${esc(CASAS[S.tm][0])}"` : S.f === 'final' ? 'Noite da final' : `Semana ${S.w} · ${n} na casa`}</small>${k >= 0 && k < 5 ? `<div class="rb-dots">${['🏆', '🏠', '💬', '🗳️', '🚪'].map((x, i) => `<span class="${i === k ? 'on' : i < k ? 'ok' : ''}">${x}</span>`).join('')}</div>` : ''}</div>`;
};
const grade = S => [{ html: '<div class="rb-g">' }, { tiles: [{ icon: bola(S, -1), t: 'Você', fn: () => UI().push(R.viewEu) }].concat(S.p.map((p, i) => ({ icon: bola(S, i), t: p.n, fn: () => UI().push(R.viewP(i)) }))) }, { html: '</div>' }];
const escolheQ = (S, L, txt, fn) => [{ html: '<div class="rb-v">' }, { tiles: L.map(q => ({ icon: bola(S, q, U.sel === q ? 'sel' : ''), t: S.p[q].n, fn: () => { U.sel = q; UI().refresh(); } })) }, { html: '</div>' }, U.sel != null && L.includes(U.sel) ? { icon: '✅', t: txt(U.sel), hot: true, go: true, fn: () => { const q = U.sel; return passo(s => fn(s, q)); } } : { note: 'Toque em uma pessoa para escolher.' }];
const lembretes = S => { const L = []; const al = viv(S).filter(i => S.p[i].al); if (al.length) L.push(`🤝 Aliança com ${lista(al.map(i => de(S.p[i], 'o')))}.`); const nv = S.pr.filter(x => x.k === 'nv' && !S.p[x.q].o && !S.p[x.q].al); if (nv.length) L.push(`🤞 Você prometeu não votar ${lista(nv.map(x => de(S.p[x.q], 'n')))}.`); for (const x of S.pr.filter(x => x.k === 'cv' && x.w === S.w)) L.push(`🗳️ Combinou com ${de(S.p[x.q], 'o')}: voto ${de(S.p[x.x], 'n')}.`); return L; };
const paredao = S => S.par.map(x => { const org = x.s === 'l' ? (S.ld < 0 ? 'Você indicou.' : `Indicação ${de(S.p[S.ld], 'd')}, na liderança.`) : x.s === 'c' ? `${x.n === 1 ? '1 voto' : x.n + ' votos'} da casa.` : x.s === 'k' ? (x.by < 0 ? 'Você puxou no contragolpe.' : `Contragolpe ${de(S.p[x.by], 'd')}.`) : 'O Bobofone mandou.'; const aut = x.s === 'l' ? S.ld : x.s === 'k' ? x.by : -1; return comFoto(S, x.q, `<b>${esc(nm(S, x.q))}</b><small>${esc(org)}</small>${x.q < 0 && aut >= 0 ? `<p>${esc(B.cap(de(S.p[aut], 'o')))}: "${esc(fala(S, aut, x.m))}"</p>` : ''}`, x.q < 0 ? 'hot' : ''); });
const fimBt = { icon: '🔴', t: 'Apertar o botão e desistir', fn: async () => { if (await UI().confirm('Apertar o botão?', 'A temporada acaba aqui para você. Não tem volta, e o apresentador vai fazer aquela cara.', 'Apertar', 'Ficar na casa', '🔴')) return passo(E.desiste); } };

const TELA = {
  intro: S => [
    ...grade(S),
    card('Está no ar!', par(`${APRES[S.ap].n} abriu a noite: a casa deste ano é "${CASAS[S.tm][0]}", com ${CASAS[S.tm][1]}.`) + par(S.fam ? 'Você entrou na Cadeira Cativa, a turma dos famosos. O público já te conhece e cobra mais.' : 'Você entrou na Arquibancada, a turma dos anônimos. Ninguém te conhece, e isso é uma vantagem por uns três dias.')),
    ...(st().h.length ? [] : [card('Como funciona', par('Cada semana tem prova, convivência, conversas, votação e eliminação. Sobram três para a final.') + par('O público vê tudo o que você faz, até o confessionário. A casa só vê o que alguém conta.'))]), { note: 'Toque em alguém para ver a ficha. O jeito de cada pessoa diz como ela vota e o que ela não perdoa.' },
    bt('▶️', 'Começar a primeira semana', () => passo(E.semana))
  ],
  semana: S => {
    const out = [], tw = S.tw[S.w], p = prova(S.pa != null ? 'joke' : S.pv[S.pv.length - 1]);
    if (S.im0.includes(-1) && !S.foneR) out.push(card('', par('🛡️ Você voltou do quarto secreto com imunidade. A casa fez um silêncio lindo.'), 'hot'));
    else if (S.im0.length && !S.foneR) out.push(comFoto(S, S.im0[0], par(T('{OA} voltou do quarto secreto, com imunidade e sabendo quem votou em quem.', { A: S.p[S.im0[0]] })), 'hot'));
    if (S.el[S.w] === 2) out.push(card('✌️ Eliminação dupla', par('Esta semana saem duas pessoas de uma vez.'), 'hot'));
    if (tw === 'fone' && !S.foneR) return [...grade(S), ...out, card('☎️ ' + REVIRA.fone[1], par(REVIRA.fone[2]), 'hot'), bt('🏃', 'Correr e atender', () => passo(s => E.fone(s, true))), bt('🛋️', 'Deixar tocar', () => passo(s => E.fone(s, false)), 'Alguém vai atender por você', false)];
    if (tw === 'fone') out.push(card('☎️ Bobofone', par(S.foneR)));
    else if (tw === 'visita') { const r = S.vq || (S.vq = (z => z ? `${B.gp(z, 'Seu', 'Sua')} ${low1(B.relName(z))}, ${z.first}, apareceu no telão: ` : 'Ninguém da família conseguiu gravar, e mandaram o porteiro do prédio: ')(parente())); out.push(card('📺 Recado de casa', par(r + VISITA[S.visita || 'p']), 'hot')); } else if (tw) out.push(card(`${REVIRA[tw][0]} ${REVIRA[tw][1]}`, par(REVIRA[tw][2]), 'hot'));
    if (!out.length) out.push(card('', par(VIDA[(S.ed + S.w * 3) % VIDA.length])));
    const fora = (S.fn || []).includes(-1);
    return [...grade(S), ...out, card(`${p.i} ${p.t}`, par(T(p.x, { A: S.pa != null ? S.p[S.pa] : null })) + `<small>${fora ? 'Você já está no paredão: pode jogar, mas não pode ganhar a liderança.' : 'Quem vence vira líder: fica imune e manda alguém para o paredão.'}</small>`),
      bt(p.i, 'Fazer a prova', () => passo(async s => { const d = prova(s.pa != null ? 'joke' : s.pv[s.pv.length - 1]); const n = await d.run(s, s.pa != null ? s.p[s.pa] : null); E.prova(s, clamp(num(n), 0, 1)); B.sfx(s.ld === -1 ? 'good' : 'tap'); if (s.ld === -1) UI().confetti(60); })),
      bt('🛋️', 'Fazer corpo mole', () => passo(s => E.prova(s, null)), 'Líder faz inimigo. Mas o público repara', false)];
  },
  anjo: S => [card('😇 Você é o anjo da semana', par('Você foi bem na prova e ganhou uma imunidade, só que ela é para dar de presente.'), 'hot'), ...escolheQ(S, viv(S).filter(q => q !== S.ld), q => `Dar a imunidade ${de(S.p[q], 'p')}`, E.anjo)],
  provaR: S => {
    const n = S.nota, eu1 = S.ld === -1, out = [];
    if (eu1) out.push(card('👑 Você é líder!', par(pick1(S, n < 0.4 ? ['Você foi mal. A casa inteira conseguiu ir pior, e a liderança é sua.', 'Ninguém entendeu o resultado, nem você. A produção conferiu duas vezes: líder é líder.', 'Você errou quase tudo e ganhou mesmo assim. O segundo colocado pediu para ver a gravação.'] : ['Você ganhou imunidade, uma cama decente e uma casa cheia de amigos novos até domingo.', 'A casa te aplaudiu de pé. Metade estava calculando.', 'O quarto do líder tem queijo. Você entendeu por que as pessoas brigam.', 'Cinco pessoas disseram que sempre acreditaram em você. Três delas tinham apostado contra.', 'O roupão de líder é macio e pesa um pouco. Deve ser a responsabilidade.', 'De repente, todo mundo ri das suas piadas. Até daquela que não era piada.'])), 'hot'));
    else out.push(comFoto(S, S.ld, `<b>${esc(T('{OA} venceu a prova.', { A: S.p[S.ld] }))}</b>${par(pick1(S, n == null ? ['Você fez corpo mole com muita competência.', 'Você perdeu de propósito, e a atuação foi elogiada pelo cinegrafista.', 'Você tropeçou no próprio plano, como planejado.', 'Você desistiu alegando cãibra. A câmera fechou na perna boa.', 'Você errou com tanto cuidado que quase acertou.', 'Você deixou todo mundo passar na frente, por educação.'] : n >= 0.9 ? ['Você foi muito bem, mas alguém foi melhor. Acontece com os grandes.', 'Faltou um triz. Você passou a noite pensando no triz.', 'Segundo lugar. A casa te deu tapinhas nas costas, cada um com uma intenção.'] : n >= 0.5 ? ['Você ficou no meio da tabela, onde ninguém olha.', 'Você resistiu mais do que a sua coluna gostaria.', 'Você foi bem até a parte em que precisava ir bem.', 'Nem vexame, nem glória. A edição vai te dar uns quatro segundos.', 'Você ficou em quinto, que é o primeiro lugar de quem não quer aparecer.', 'Você liderou por um momento. O momento não contava.'] : ['Você saiu entre os primeiros. A sair.', 'Você saiu tão cedo que deu tempo de fazer o almoço.', 'Durou pouco, mas o replay ficou engraçado.', 'A produção perguntou se você queria tentar de novo, por pena. Não podia.', 'Você ficou em último com folga, e a casa inteira foi gentil demais a respeito.', 'Você foi eliminad@ antes de entender a regra.'.replace('@', B.o())]))}`));
    if (S.anjQ != null) out.push(card('😇 Anjo', par(S.anj === -1 ? `Você deu a imunidade ${de(S.p[S.anjQ], 'p')}.` : S.anjQ === -1 ? T('{OA} era o anjo e deu a imunidade para você!', { A: S.p[S.anj] }) : T('{OA} era o anjo e deu a imunidade {pB}.', { A: S.p[S.anj], B: S.p[S.anjQ] })), S.anjQ === -1 ? 'hot' : ''));
    return [...grade(S), ...out, bt('🏠', 'Viver a semana', () => passo(E.cena))];
  },
  cena: S => { const d = cenaDef(S), c = cctx(S); return [...grade(S), card(`${d.i} ${d.t}`, par(T(d.x, c)), 'novo'), ...d.o.map((o, i) => ({ icon: letra(i), t: T(o[0], c), fn: () => passo(s => E.escolhe(s, i)) }))]; },
  cenaR: S => { const d = cenaDef(S), c = cctx(S), re = Object.keys(S.sc.re).map(k => { const p = k === 'a' ? c.A : c.B, mk = arch(p).mk >= 0.6; return `<span>${mk ? '🤔' : S.sc.re[k] > 0 ? '👍' : '👎'} ${esc(p.n)}</span>`; }).join(''); return [...grade(S), card(`${d.i} ${d.t}`, par(S.sc.t) + (re ? `<div class="rb-re">${re}</div>` : ''), 'novo'), bt('💬', 'Conversar pela casa', () => passo(E.papo))]; },
  papo: S => {
    const out = [...grade(S)];
    out.push({ note: S.mv > 0 ? `<b>${S.mv === 1 ? 'Resta 1 conversa' : `Restam ${S.mv} conversas`} esta semana.</b> Toque em alguém.` : 'Acabaram as conversas da semana.' });
    const L = S.log.slice().reverse(); if (L.length) out.push(S.lq != null && S.p[S.lq] ? comFoto(S, S.lq, par(L[0]), 'novo') : card('', par(L[0]), 'novo'));
    if (S.prop) { const P = S.prop, c = { A: S.p[P.i], B: P.t != null ? S.p[P.t] : null }; const x = { al: ['{OA} te chamou num canto: "Eu e você até a final. Fechou?"', 'Fechar aliança', 'Recusar'], cv: ['{OA} cochichou: "Vamos votar {nB}? Se a gente se juntar, dá."', 'Combinar o voto {nB}', 'Não se comprometer'], nv: ['{OA} perguntou, sem piscar: "Você não vai votar em mim, né?"', 'Prometer que não', 'Dizer que não promete'] }[P.k]; out.push(comFoto(S, P.i, par(T(x[0], c)), 'hot'), bt('🤝', T(x[1], c), () => passo(s => { E.responde(s, true); s.lq = P.i; })), bt('✋', T(x[2], c), () => passo(s => { E.responde(s, false); s.lq = P.i; }), null, false)); }
    L.slice(1).forEach(t => out.push(card('', par(t))));
    out.push(card('👂 Na cozinha', par(S.bo < 0 ? 'O assunto muda quando você chega perto. Dizem que o nome da semana é o seu.' : `Dizem que o nome da semana é ${de(S.p[S.bo], 'o')}. Na cozinha se diz muita coisa.`)));
    out.push(bt('🗳️', S.ld === -1 ? 'Ir para a indicação' : 'Ir para a votação', () => passo(E.abre), S.mv > 0 ? 'Ainda dá tempo de conversar' : null, S.mv <= 0));
    return out;
  },
  indica: S => [card('👑 Líder, quem vai para o paredão?', par('A indicação é na sala, na frente de todo mundo. Quem você escolher vai lembrar.') + lembretes(S).map(par).join('')), ...escolheQ(S, E.cands(S).filter(q => q >= 0), q => `Indicar ${de(S.p[q], 'o')}`, E.indica)],
  voto: S => { const L = S.par.find(x => x.s === 'l'), out = []; if (L) out.push(comFoto(S, S.ld, par(L.q < 0 ? T('{OA} te indicou ao paredão: ', { A: S.p[S.ld] }) + `"${fala(S, S.ld, L.m)}"` : T('{OA} indicou {oB} ao paredão.', { A: S.p[S.ld], B: S.p[L.q] })), L.q < 0 ? 'hot' : '')); out.push(card(S.tw[S.w] === 'aberto' ? '📢 Voto aberto' : '🗳️ Confessionário', par(S.tw[S.w] === 'aberto' ? 'Hoje o voto é na sala, em voz alta. Todo mundo vai ouvir o nome que você disser.' : 'A casa não vê o seu voto. O público vê.') + lembretes(S).map(par).join(''))); return [...out, ...escolheQ(S, E.cands(S).filter(q => q >= 0), q => `Votar ${de(S.p[q], 'n')}`, E.vota)]; },
  contra: S => [card('🎯 A casa te mandou para o paredão', par(`Foram ${S.rec === 1 ? '1 voto' : S.rec + ' votos'}. Você tem direito ao contragolpe: puxe alguém para ir junto.`) + lembretes(S).map(par).join(''), 'hot'), ...escolheQ(S, E.cands(S).filter(q => q >= 0), q => `Puxar ${de(S.p[q], 'o')}`, E.contra)],
  votoR: S => {
    const out = [...grade(S), { h: 'Paredão formado' }, ...paredao(S)];
    if (S.vol) out.push(card('🔄 Prova Volta Aqui', par(S.vol[0] === -1 ? 'Você venceu e saiu do paredão. O alívio foi tanto que você abraçou um cone.' : S.vol[0] != null ? T('{OA} venceu a prova e escapou do paredão.', { A: S.p[S.vol[0]] }) : 'Ninguém escapou.'), 'hot'));
    if (S.rec && !E.naBerlinda(S) && S.tw[S.w] !== 'aberto') out.push(card('', par(`Você recebeu ${S.rec === 1 ? '1 voto' : S.rec + ' votos'} da casa. Não disseram de quem.`)));
    if (S.tw[S.w] === 'aberto') out.push(card('📢 Os votos', S.vts.map(([a, b]) => `<p>${esc(nm(S, a))} → <b>${esc(b < 0 ? 'você' : nm(S, b))}</b></p>`).join('')));
    for (const a of S.avisos) out.push(card('🗡️ A conta não fechou', par(a), 'hot'));
    if (E.podeVolta(S)) { const eu1 = S.par.some(x => x.q === -1 && x.s !== 'l' && x.s !== 'f'); out.push(eu1 ? bt('🔄', 'Disputar a Prova Volta Aqui', () => passo(async s => { const n = await mini('timing', { title: '🔄 Prova Volta Aqui', sub: 'Pare no verde para escapar do paredão', rounds: 2, speed: 1.3 }); E.volta(s, num(n) / 2); B.sfx(s.vol[0] === -1 ? 'good' : 'bad'); }), 'Última chance de escapar') : bt('🔄', 'Assistir à Prova Volta Aqui', () => passo(s => E.volta(s, 0)))); } else out.push(bt('🎙️', E.naBerlinda(S) ? 'Fazer o seu discurso' : 'Ir para a noite de eliminação', () => passo(s => { s.f = E.naBerlinda(s) ? 'defesa' : 'elim'; })));
    return out;
  },
  defesa: S => [card('🎙️ Trinta segundos ao vivo', par('Você está no paredão e tem trinta segundos para falar com o Brasil. Funciona melhor falar com a cara que o público já vê em você.') + par(cochicho(S)), 'hot'), ...E.FALAS.map(f => ({ icon: f[1], t: f[2], s: (S.dis || []).includes(f[0]) ? 'Você já usou esse discurso' : null, fn: () => passo(s => E.discurso(s, f[0])) }))],
  elim: S => [...grade(S), card(`🎙️ ${APRES[S.ap].n}`, par(pick1(S, ['"Boa noite, casa. Hoje alguém dorme em cama de verdade."', '"Tem gente aí que acha que sabe o que o Brasil pensa. O Brasil está rindo disso."', '"O paredão é um espelho. Alguns de vocês vão pedir para trocar de espelho."', '"Façam as malas do coração. As outras a produção já fez."'])) + (S.fala ? par(S.fala.b >= 6 ? 'No seu discurso, a plateia reagiu no lugar certo.' : S.fala.b <= -3 ? 'No seu discurso deu para ouvir um grilo. Era da produção.' : 'O seu discurso passou sem susto.') : '')), { html: `<div class="rb-re" style="justify-content:center;margin:0 0 10px">${S.par.map(x => bola(S, x.q, 'alvo', false)).join('')}</div>` }, bt('🥁', 'Ouvir o resultado', () => passo(s => { E.elim(s); if (s.f === 'fim') B.sfx('bad'); else B.sfx(E.naBerlinda(s) ? 'good' : 'pop'); }))],
  elimR: S => {
    const out = [...grade(S)], fk = S.falso != null;
    out.push({ html: `<div class="rb-c novo"><h4>${esc(fk ? 'Era paredão falso!' : S.fora.length > 1 ? `Saíram ${lista(S.fora.map(q => nm(S, q)))}` : `${B.cap(de(S.p[S.fora[0]], 'o'))} saiu da casa`)}</h4>${S.res.map(x => `<div class="rb-pc${S.fora.includes(x.q) ? ' fora' : ''}">${bola(S, x.q, '', false)}<div>${esc(nm(S, x.q))}<div class="tr"><i style="width:${x.pc}%"></i></div></div><span>${String(x.pc).replace('.', ',')}%</span></div>`).join('')}</div>` });
    if (fk) out.push(card('🤫 Quarto secreto', par(S.falso < 0 ? 'Você foi o mais votado... de mentira. A casa acha que você foi embora.'.replace('o mais votado', B.g('o mais votado', 'a mais votada')) : T('{OA} foi para o quarto secreto e está vendo tudo pela televisão. Volta na semana que vem, com imunidade.', { A: S.p[S.falso] })), 'hot'));
    else for (const q of S.fora) if (q >= 0) out.push(comFoto(S, q, par(tchau(S, q)) + (S.p[q].al ? '<small>Você perdeu um aliado.</small>'.replace('um aliado', S.p[q].g === 'f' ? 'uma aliada' : 'um aliado') : '')));
    out.push(card('📣 O que deu para perceber', par((S.res.some(x => x.q < 0) && !fk ? 'O Brasil te deixou ficar. ' : '') + pistaTxt(S))));
    out.push(bt(S.falso === -1 ? '📺' : '▶️', S.falso === -1 ? 'Entrar no quarto secreto' : S.w >= S.W || viv(S).length <= 2 ? 'Ir para a final' : 'Próxima semana', () => passo(E.segue)));
    return out;
  },
  quarto: S => { const L = S.qs || (S.qs = B.shuffle(viv(S)).slice(0, 4)); return [card('📺 Quarto secreto', par('Uma televisão, um frigobar e a casa inteira falando de você sem saber que você está ouvindo.'), 'hot'), ...L.map(i => comFoto(S, i, par(olhar(S, i)) + ((S.vts || []).some(v => v[0] === i && v[1] === -1) ? '<small>Votou em você esta semana.</small>' : ''))), bt('🚪', 'Voltar para a casa', () => passo(s => { s.qs = null; E.segue(s); }), 'Com imunidade')]; },
  final: S => [...grade(S), card('🏆 A final', par(`Sobraram ${lista(viv(S).map(i => de(S.p[i], 'o')).concat('você'))}. Agora o público vota em quem quer ver campeão, e quem já saiu faz campanha lá fora.`) + par(cochicho(S)), 'hot'), { h: 'Seu último discurso' }, ...E.FALAS.map(f => ({ icon: f[1], t: f[2], s: (S.dis || []).includes(f[0]) ? 'Você já usou esse discurso' : null, fn: () => passo(s => { E.final(s, f[0]); if (s.fi.pos === 1) { B.sfx('ach'); UI().confetti(150); } else B.sfx('pop'); }) }))],
  fim: S => R.telaFim(S)
};
const pick1 = (S, L) => L[(S.ed + S.w) % L.length];

const posTxt = p => p === 1 ? '1º lugar' : p + 'º lugar';
R.telaFim = S => {
  const F = S.fi, P = S.pg || {}, G = B.G, out = [], r = st();
  const T1 = F.k === 'botao' ? 'Você apertou o botão' : F.pos === 1 ? B.g('Campeão', 'Campeã') + ` do Bobo Brother Brasil ${S.ed}!` : F.k === 'final' ? `Final: ${posTxt(F.pos)}` : `Você saiu em ${posTxt(F.pos)}`;
  out.push({ html: `<div class="rb-c hot novo"><h4>${F.pos === 1 ? '🏆' : F.k === 'final' ? (F.pos === 2 ? '🥈' : '🥉') : '🚪'} ${esc(T1)}</h4>${F.k === 'botao' ? '' : (S.res || []).map(x => `<div class="rb-pc${F.k !== 'final' && S.fora && S.fora.includes(x.q) ? ' fora' : ''}">${bola(S, x.q, '', false)}<div>${esc(nm(S, x.q))}<div class="tr"><i style="width:${x.pc}%"></i></div></div><span>${String(x.pc).replace('.', ',')}%</span></div>`).join('')}</div>` });
  out.push(card(F.pos === 1 ? 'Por que você ganhou' : 'Por que acabou assim', F.pq.map(x => `<div class="rb-q"><span>${x[0]}</span><div>${esc(x[1])}</div></div>`).join('')));
  if (F.seg.length) out.push(card('O que você não viu de dentro', F.seg.map(x => par(x)).join('')));
  out.push(card('Como o Brasil te viu', `<div class="rb-im">${['g', 'i', 'v', 'p'].map(k => `<span>${EX[k][1]} ${B.cap(EX[k][0])}</span><div class="tr"><i style="width:${Math.round(S.im[k])}%"></i></div>`).join('')}</div>${F.vq != null ? `<p style="margin-top:8px">Quem levou o prêmio foi ${esc(de(S.p[F.vq], 'o'))}, ${esc(S.p[F.vq].j)} de ${esc(S.p[F.vq].c)}.</p>` : ''}`));
  const g = []; if (P.premio) g.push(`💰 Prêmio: ${B.fmt(P.premio)}`); if (P.publi) g.push(`🧴 Publis e presenças: ${B.fmt(P.publi)}`); g.push(`📱 +${B.short(P.f || 0)} seguidores`); if (P.fama) g.push(`⭐ +${P.fama} de fama`); if (P.trf) g.push(`💔 ${P.trf}`);
  out.push(card('O que sobrou', g.map(par).join('') + (F.pos === 1 ? '' : '<small>Fama de reality passa rápido: no ano que vem tem elenco novo, e boa parte desse público vai junto.</small>')));
  out.push({ h: 'E agora?' });
  if (!S.kp) {
    if (F.ro != null && !R.fora()) out.push(bt('💘', `Assumir o namoro com ${de(S.p[F.ro], 'o')}`, () => R.leva(S, F.ro, 'ro'), 'Aqui fora não tem edredom nem edição', false));
    if (F.am != null) out.push(bt('🤝', `Levar a amizade ${de(S.p[F.am], 'd')} para a vida`, () => R.leva(S, F.am, 'am'), 'Quem você levar entra em Pessoas', false));
  }
  if (r.oj && !G.job) out.push(bt('📞', 'Pedir o emprego antigo de volta', () => R.volta(S), r.oj.t, false));
  out.push(bt('🏡', 'Voltar para a vida', () => { r.s = null; r.oj = null; B.save(); UI().close(); }));
  return out;
};
// vínculo que atravessa a porta (só um por temporada, para não lotar Pessoas)
R.leva = (S, i, k) => UI().act(() => {
  if (S.kp) return null; S.kp = 1; const p = S.p[i], O = B.cap(de(p, 'o'));
  if (k === 'ro' && chance(0.3)) return { t: `${O} te respondeu depois de três dias: "Aqui fora é outra coisa, né?" O casal da casa não sobreviveu ao primeiro boleto.`, icon: '💔', c: 'bad' };
  const n = B.newNpc({ rel: k === 'ro' ? 'namorado' : 'amigo', g: p.g, first: p.n, age: Math.max(18, p.a), bond: clamp(p.r + 5, 55, 92), av: p.av || undefined, job: B.cap(p.j), extra: { rb: S.ed } });
  B.memory(k === 'ro' ? `Começou a namorar ${n.first}, do Bobo Brother` : `Fez amizade com ${n.first} no Bobo Brother`, k === 'ro' ? '💘' : '🤝', n.id);
  return { t: k === 'ro' ? `Você e ${de(p, 'o')} saíram do Bobo Brother de mãos dadas e assumiram o namoro. O primeiro jantar teve doze fotógrafos e uma pizza fria.` : `${O}, do Bobo Brother, apareceu na sua casa com um bolo e ${pick(['três sacolas de fofoca', 'a colher de pau da casa, roubada', 'um abraço de quarenta segundos'])}. Essa amizade veio para ficar.`, icon: k === 'ro' ? '💘' : '🤝', c: 'good' };
});
// o emprego antigo depende da cara com que você voltou; servidor concursado só estava de licença
R.volta = S => UI().act(() => {
  const G = B.G, r = st(), j = r.oj; if (!j || G.job) return null; r.oj = null;
  const d = B.jobDef(j.id), e = S.fi.e, conc = !!(d && d.concurso), ch = j.b ? B.npc(j.b) : null, quem = ch && ch.alive ? B.first(ch) : 'O RH';
  const pr = conc ? 1 : { p: 0.72, g: 0.55, i: 0.6, v: 0.2 }[e] - (S.fi.w >= 5 ? 0.1 : 0);
  if (!chance(pr)) return { t: { v: `${quem} ouviu o seu pedido e respondeu: "Eu vi o que você fez com aliado. Imagina com o cliente." O emprego antigo já era.`, g: `${quem} riu do começo ao fim da ligação, achou que era trote e desligou. O emprego antigo já era.`, i: `${quem} disse que torceu muito por você, mas a vaga já tinha dono. O emprego antigo já era.`, p: `${quem} perguntou quem estava falando. Três vezes. O emprego antigo já era.` }[e], icon: '📞', c: 'bad', keep: true, nolog: true };
  const desce = !conc && j.j.lvl > 0 && chance(0.5); G.job = Object.assign({}, j.j, { perf: conc ? j.j.perf : 45, lvl: j.j.lvl - (desce ? 1 : 0), yrsLvl: 0 });
  if (ch && ch.alive && !B.npcs('chefe').length) { ch.rel = 'chefe'; B.bond(ch, -6); }
  return { t: conc ? `Você voltou ao trabalho como se nada tivesse acontecido: era licença, e estabilidade é isso. No balcão, porém, agora tem fila para selfie.` : `${quem} te aceitou de volta${desce ? ', um degrau abaixo, "para você reaprender o caminho"' : ''}. Colaram a sua figurinha na copa.`, icon: '💼', c: 'good' };
});

// prêmio, fama e diário: uma vez só, na hora em que a porta se fecha
R.premia = S => {
  const G = B.G, r = st(), F = S.fi, p = F.pop, m = { g: 1.15, i: 1, v: 0.9, p: 0.55 }[F.e];
  G.social = G.social || { posts: 0, verified: false };
  const win = F.pos === 1 && F.k === 'final';
  const f = Math.round((win ? p * rand(80000, 190000) : F.k === 'final' ? p * rand(32000, 60000) : p * Math.pow(Math.max(1, F.w), 0.7) * rand(3500, 8000) * (F.k === 'botao' ? 0.5 : 1)) * m / (1 + r.h.length));
  const f0 = G.followers || 0; B.followers(f);
  const fama = win ? 30 : F.k === 'final' ? 19 : 7 + F.w * 2, a0 = G.fame; B.fame(F.e === 'p' && !win ? Math.round(fama * 0.6) : fama);
  const premio = win ? B.price(3000000) : F.k === 'final' ? B.price(F.pos === 2 ? 150000 : 50000) : 0; if (premio) B.money(premio);
  const publi = F.k === 'botao' ? 0 : B.price(Math.round(({ g: 9000, i: 7000, v: 3500, p: 1500 }[F.e] * Math.max(1, F.w) * (0.7 + Math.random() * 0.6)) / 100) * 100); if (publi) B.earn(publi);
  S.pg = { f: (G.followers || 0) - f0, fama: G.fame - a0, premio, publi };
  const fo = R.fora(); if (fo && S.trf) { B.bond(fo, -35); S.pg.trf = `${B.relName(fo)}, ${fo.first}, assistiu a tudo em alta definição. Vocês precisam conversar.`; }
  B.stat('hap', win ? 25 : F.k === 'final' ? 10 : F.k === 'botao' ? -4 : F.w >= 4 ? 3 : -5); if (S.tr) B.stat('karma', -Math.min(6, S.tr * 2));
  const pub = PUB[F.e][meF() ? 1 : 0], N = `Bobo Brother Brasil ${S.ed}`;
  let t;
  if (win) { G.flags.bbbWin = true; B.memory('Venceu o Bobo Brother Brasil', '🏆'); t = `VOCÊ VENCEU O BOBO BROTHER BRASIL ${S.ed}! 🏆 Levou ${B.fmt(premio)}, ${B.short(S.pg.f)} seguidores e a fama de ${pub}.`; } else if (F.k === 'final') { B.memory(`Finalista do Bobo Brother Brasil (${posTxt(F.pos)})`, F.pos === 2 ? '🥈' : '🥉'); t = `Você chegou à final do ${N} e ficou em ${posTxt(F.pos)}: ${F.c}. Voltou com ${B.fmt(premio)} e ${B.short(S.pg.f)} seguidores.`; } else {
    B.memory(`Participou do BBB (${F.k === 'botao' ? 'apertou o botão' : 'eliminad' + B.o()} na semana ${F.w || 1})`, '📺');
    t = F.k === 'botao' ? `Você apertou o botão e deixou o ${N} ${F.w ? semana(F.w) : 'na primeira noite'}. O país discutiu os seus motivos por dois dias.` : `Você saiu do ${N} em ${posTxt(F.pos)}, ${semana(F.w)}, porque ${F.c.replace(/^você /, '')}${F.c2 ? (/ e /.test(F.c) ? ', e ' : ' e ') + F.c2 : ''}. Voltou com ${B.short(S.pg.f)} seguidores.`;
  }
  B.log(t, win ? 'good big' : F.k === 'final' ? 'good' : '');
  const mini1 = i => i == null ? null : { n: S.p[i].n, g: S.p[i].g };
  r.h.push({ ed: S.ed, y: G.year, pos: F.pos, w: F.w, e: F.e, k: F.k, s: Math.max(0, S.pg.f), c: F.c || '', mm: F.mm || '', td: mini1(F.td), vq: mini1(F.vq) }); if (r.h.length > 8) r.h.shift();
  r.vs = r.vs.concat(S.cs.filter(x => !r.vs.includes(x))).slice(-26); r.n = 0;
};

// ---------- inscrição ----------
const VIDEO = { g: ['🍍', 'Dançar com um abacaxi na cabeça', 'Você dançou com um abacaxi na cabeça e a coroa espetou o ventilador.'], v: ['🔥', 'Prometer barraco já na primeira semana', 'Você prometeu barraco e, para provar, brigou com o tripé.'], i: ['😢', 'Contar a sua história com piano triste', 'Você contou a sua vida desde o parto. O piano triste era do vizinho.'], t: ['🎪', 'Mostrar um talento', ''] };
const PERG = [
  ['Qual vai ser a sua estratégia?', [['Ser eu, do jeito que eu sou', { i: 3, p: 4 }, -0.02], ['Ganhar. O resto eu vejo lá dentro', { v: 5 }, 0.05], ['Sobreviver ao café da casa', { g: 5 }, 0.05]]],
  ['O que te tira do sério?', [['Falsidade', { i: 2, p: 4 }, -0.02], ['Gente que responde "falsidade" nessa pergunta', { g: 5 }, 0.06], ['Perder', { v: 5 }, 0.04]]],
  ['Por que você merece o prêmio?', [['Pela minha família', { i: 5 }, 0.02], ['Porque eu já gastei', { g: 5 }, 0.05], ['Não sei se mereço, mas quero', { v: 3, i: 1 }, 0.03]]],
  ['O que você faz se um amigo te trair na casa?', [['Converso com calma', { p: 3, i: 2 }, -0.01], ['Voto e abraço, nessa ordem', { v: 4, g: 2 }, 0.05], ['Choro, seco o rosto e decoro o nome', { i: 3, g: 3 }, 0.05]]],
  ['Qual é o seu talento escondido?', [['Dormir em qualquer lugar', { g: 3, p: 4 }, 0], ['Fazer inimigos sem perceber', { v: 5, g: 2 }, 0.05], ['Ouvir os outros', { i: 4, p: 2 }, 0.01]]]
];
R.famoso = (G = B.G) => (G.fame || 0) >= 35 || (G.followers || 0) >= 5e5;
R.espera = (G = B.G) => { const h = st(G).h.slice(-1)[0]; return h && G.year - h.y < 3 ? h.y + 3 : 0; };
R.perfil = (G = B.G) => PERFIS[(G.year * 7 + (G.birthYear || 0)) % PERFIS.length];
R.inscreve = async () => {
  const G = B.G, r = st(), fam = R.famoso(G), im = { g: 0, v: 0, p: 0, i: 0 }; let sel = 1, cena = '';
  if (!fam) {
    const pf = R.perfil(G), ks = B.shuffle(['g', 'v', 'i', 't']), sk = Object.entries(G.skills || {}).sort((a, b) => b[1] - a[1])[0];
    const k = ks[await UI().modal({ icon: '📹', title: 'Vídeo de inscrição', text: `Você tem um minuto. ${pf.d}`, choices: ks.map(x => ({ t: `${VIDEO[x][0]} ${VIDEO[x][1]}`, cls: 'soft' })) })] || 'g';
    const bom = k === pf.k ? (k !== 't' || (sk && sk[1] >= 35) ? 0.26 : 0.12) : 0; cena = k === 't' ? (sk && sk[1] >= 35 ? 'Você mostrou o que sabe fazer de melhor, e sem errar.' : 'Você imitou uma máquina de lavar centrifugando. Era o talento que tinha.') : VIDEO[k][2];
    if (k !== 't') im[k] += 4;
    sel = 0.06 + G.me.look / 500 + G.fame / 250 + (B.trait('carismatico') ? 0.06 : 0) + (B.trait('encrenqueiro') ? 0.06 : 0) + Math.min(0.15, G.followers / 3e6) + bom + Math.min(0.2, r.n * 0.05) + (r.h.length ? 0.1 : 0);
  }
  const q = pick(PERG), a = q[1][await UI().modal({ icon: '🎙️', title: fam ? 'A produção te ligou' : 'Entrevista', text: `${fam ? 'Querem você na Cadeira Cativa, a turma dos famosos. Antes, uma pergunta: ' : ''}"${q[0]}"`, choices: q[1].map(x => ({ t: x[0], cls: 'soft' })) })] || q[1][0];
  for (const z in a[1]) im[z] = (im[z] || 0) + a[1][z]; sel += a[2];
  if (!fam && !chance(sel)) { r.n++; return { t: `${cena} Não foi dessa vez: a produção escolheu ${pick(['um domador de poodle', 'uma ex-vizinha de um ex-participante', 'um sujeito que só fala rimando', 'duas pessoas chamadas Cleiton'])}. ${r.n > 1 ? 'Já conhecem o seu nome por lá, e isso ajuda.' : 'Dá para tentar de novo no ano que vem.'}`, icon: '📺', c: 'bad', keep: true, nolog: r.n > 1 }; }
  const trab = G.job ? ` Para entrar, você precisa largar o emprego de ${low1(B.jobTitle() || 'sempre')}.` : '', fo = R.fora();
  const vai = await UI().modal({ icon: '📺', title: fam ? 'O convite é seu' : 'Você foi ' + B.g('selecionado', 'selecionada') + '!', text: `${G.country !== 'BR' ? 'A produção manda a passagem para o Brasil. ' : ''}São até oito semanas sem telefone, com câmera até na geladeira.${trab}${fo ? ` ${fo.first} vai assistir a tudo de casa.` : ''}`, choices: [{ t: 'Entrar na casa', cls: 'primary' }, { t: 'Recusar a vaga' }] });
  if (vai !== 0) return { t: 'Você recusou a vaga no Bobo Brother. Alguém que só fala rimando ficou muito feliz.', icon: '📺', keep: true };
  const ult = r.h[r.h.length - 1]; if (ult && im[ult.e] != null) im[ult.e] += 5;
  r.oj = null; if (G.job) { const ch = B.npcs('chefe')[0]; r.oj = { id: G.job.id, t: B.jobTitle(), j: Object.assign({}, G.job), b: ch ? ch.id : null }; const lg = B.log; B.log = () => {}; try { B.sys.career.quit(true); } finally { B.log = lg; } }
  r.s = E.novo({ fam, im }); U.k = ''; U.sel = null; B.save(); return null;
};
R.view = () => {
  const G = B.G, S = cur(G);
  if (S) {
    const key = S.f + S.w; const novo = U.k !== key;
    return { title: 'Bobo Brother', top: S.f === 'fim' ? '' : topo(S), items: [...TELA[S.f](S), ...(['fim', 'elim', 'final', 'elimR', 'intro'].includes(S.f) ? [] : [{ html: '<div style="height:14px"></div>' }, fimBt])], mount: el => { if (novo) { U.k = key; el.scrollTop = 0; } } };
  }
  const r = st(), fam = R.famoso(G), esp = R.espera(G), feito = !!esp || G.flags.bbbYear === G.year, items = [];
  if (G.flags.bbbWin) items.push(card('', par(`${B.g('Campeão', 'Campeã')} não volta para a casa: a produção quer caras novas.`)));
  else {
    if (!feito) items.push(card(fam ? '📞 O telefone tocou' : '🎬 O perfil deste ano', par(fam ? 'Famoso não manda vídeo, recebe convite. A Cadeira Cativa tem uma vaga, e o público cobra mais de quem já conhece.' : R.perfil(G).d)));
    items.push({ icon: fam ? '📞' : '📝', t: fam ? 'Aceitar o convite' : 'Mandar vídeo de inscrição', s: esp ? `O público precisa sentir saudade: só em ${esp}` : feito ? 'Agora só no ano que vem' : 'Uma vez por ano', hot: !feito, dis: feito, fn: feito ? null : () => UI().act(B.sys.special.bbb) });
  }
  if (r.h.length) { items.push({ h: 'Suas temporadas' }); for (const h of r.h.slice().reverse()) items.push({ icon: h.pos === 1 ? '🏆' : h.k === 'botao' ? '🔴' : '📺', t: `Edição ${h.ed} · ${posTxt(h.pos)}`, s: h.pos === 1 ? `Venceu com fama de ${PUB[h.e][meF() ? 1 : 0]}` : `${h.k === 'botao' ? 'Apertou o botão' : B.cap((h.c || '').replace(/^você /, ''))}${h.vq ? ` · quem venceu: ${h.vq.n}` : ''}` }); }
  return { title: 'Bobo Brother Brasil', top: `<div class="prof"><div class="pa" style="font-size:50px">📺</div><div><h4>Bobo Brother Brasil</h4><p>Doze pessoas, uma casa e ${B.fmt(B.price(3000000))} para quem sobrar.</p><p>Você vota, promete, trai ou lava a louça.</p></div></div>`, items };
};

// ---------- confinamento: enquanto a temporada está aberta, o resto da vida espera ----------
if (B.ui && B.ui.open && !B.ui._rb) {
  const ui = B.ui, open0 = ui.open, age0 = ui.age, show0 = ui.show, status0 = ui.status; ui._rb = true;
  ui.open = function (v) {
    const s = B.sys || {};
    if (R.on() && v && ['career', 'assets', 'people', 'acts'].some(k => s[k] && s[k].view === v)) { ui.toast(`Você está ${B.g('confinado', 'confinada')}. A vida lá fora espera.`, '📺'); return open0.call(this, R.view); }
    return open0.apply(this, arguments);
  };
  if (age0) ui.age = async function () {
    if (!R.on()) return age0.apply(this, arguments);
    if (ui.modalOpen && ui.modalOpen()) return;
    const S = cur(); if (S.f === 'fim') { ui.open(R.view); return; }
    const i = await ui.modal({ icon: '📺', title: 'A temporada não acabou', text: 'Você ainda está na casa do Bobo Brother. O ano só vira quando você sair de lá.', choices: [{ t: 'Voltar para a casa', cls: 'primary' }, { t: 'Apertar o botão e desistir' }] });
    if (i === 1) await passo(E.desiste);
    ui.open(R.view);
  };
  if (status0) ui.status = function () { return R.on() ? 'No reality' : status0.apply(this, arguments); };
  if (show0) ui.show = function (id) { const r = show0.apply(this, arguments); if (id === 'game' && R.on()) setTimeout(() => { if (R.on() && ui.cur === 'game' && !ui.sheetOpen() && !(ui.modalOpen && ui.modalOpen())) ui.open(R.view); }, 400); return r; };
}
// rede de segurança: se o ano virar por outro caminho, a temporada termina no piloto automático
if (typeof B.ageUp === 'function' && !B._rbAge) {
  B._rbAge = true; const up0 = B.ageUp;
  B.ageUp = function () { const S = cur(); if (S) { try { E.passivo(S); if (!S.pg) R.premia(S); } catch (e) { console.error('reality', e); } const r = st(); r.s = null; r.oj = null; } return up0.apply(this, arguments); };
}

// ---------- fama de reality passa: h.s guarda quanto do público do programa ainda está com você ----------
R.queda = h => (h.pos === 1 && h.k === 'final' ? 0.05 : h.k === 'final' ? 0.26 : h.k === 'botao' || h.w <= 2 ? 0.55 : 0.4);
B.on('year', G => {
  if (!G.rb || !G.rb.h) return;
  for (const h of G.rb.h) {
    if (!(h.s > 0) || h.y >= G.year) continue;
    const q = R.queda(h), d = Math.min(G.followers || 0, Math.round(h.s * q * (0.85 + Math.random() * 0.3))), n = G.year - h.y;
    B.followers(-d); h.s = h.s - d < 3000 || !d ? 0 : h.s - d;
    if (h.pos === 1) continue;
    const piso = B.sys.fame && B.sys.fame.fameFromFollowers ? B.sys.fame.fameFromFollowers(G.followers || 0) : 0;
    if (!B.famousElsewhere(G) && G.fame > piso) B.fame(-Math.min(G.fame - piso, rand(2, h.k === 'final' ? 4 : 7)));
    if (n === 1 && d >= 20000) B.log(pick([`Estreou outro Bobo Brother, e ${B.short(d)} dos seus seguidores foram atrás do elenco novo.`, `O Bobo Brother ${h.ed} virou assunto velho. Em um ano, ${B.short(d)} seguidores foram embora sem se despedir.`, `Um ano depois da casa, ${B.short(d)} seguidores já trocaram você por alguém do elenco novo.`]));
  }
}, 76);

// ---------- anos depois: só para quem esteve lá ----------
const ultima = G => G.rb && G.rb.h && G.rb.h.length && !G.rb.s ? G.rb.h[G.rb.h.length - 1] : null;
const faz1 = (a, b) => G => { const h = ultima(G); return !!h && G.year - h.y >= a && G.year - h.y <= b && !B.away(); };
B.ev({ id: 'rb_meme', min: 20, max: 95, p: 0.14, cond: G => faz1(3, 40)(G) && !!ultima(G).mm, fx: G => { const h = ultima(G); B.followers(rand(8000, 60000)); B.stat('hap', 2); return pick([`Ressuscitaram o vídeo em que você decidiu ${h.mm}, no Bobo Brother ${h.ed}. Um adolescente te explicou, com paciência, quem você era.`, `O trecho do Bobo Brother ${h.ed} em que você decidiu ${h.mm} virou figurinha de novo. Chegou no grupo da família, sem legenda.`, `Uma turma de faculdade analisou o momento em que você decidiu ${h.mm}, no Bobo Brother ${h.ed}. Tirou 8,5.`]); } });
B.ev({ id: 'rb_rua', min: 20, max: 90, p: 0.16, cond: faz1(1, 6), fx: G => { const h = ultima(G); const t = { p: 'Na padaria te reconheceram: "Você não estava naquele Bobo Brother?" Pensaram melhor. "Não, era outra pessoa."', v: `No mercado, uma senhora te reconheceu do Bobo Brother, tirou o último requeijão da sua mão e disse: "Eu lembro."`, g: 'Um motorista te reconheceu do Bobo Brother e parou o ônibus fora do ponto só para pedir "aquela". Você não sabia qual.', i: 'Uma desconhecida te abraçou na farmácia e disse que "aquela casa não te merecia". Você ganhou um sabonete.' }[h.e]; B.stat('hap', h.e === 'v' ? -2 : 3); return { t, c: h.e === 'v' ? 'bad' : '' }; } });
B.ev({ id: 'rb_traido', min: 21, max: 90, p: 0.14, icon: '🗡️', dx: 'A traição no reality', title: 'Um rosto da casa', cond: G => faz1(2, 15)(G) && !!ultima(G).td, setup: G => { const h = ultima(G); return h && h.td ? { p: h.td, h } : null; },
  text: (G, c) => `Fila do banco. Na sua frente está ${de(c.p, 'o')}, do Bobo Brother ${c.h.ed}, que você traiu em rede nacional. ${c.p.g === 'f' ? 'Ela' : 'Ele'} já te viu.`,
  choices: [
    { t: 'Pedir desculpa, com anos de atraso', fx: (G, c) => { B.stat('karma', 4); B.stat('hap', 5); return { t: `Você pediu desculpa ${de(c.p, 'p')} na fila do banco. "Era um jogo", ouviu de volta. Mas levou a senha preferencial de presente.`, c: 'good' }; } },
    { t: 'Dizer que faria tudo de novo', fx: (G, c) => { B.stat('karma', -3); B.followers(rand(5000, 40000)); return `Você disse ${de(c.p, 'p')} que faria tudo de novo. Alguém filmou, e a fila inteira tomou partido.`; } },
    { t: 'Se esconder atrás do cartaz do consórcio', fx: (G, c) => { B.stat('hap', -2); return `Você se escondeu ${de(c.p, 'd')} atrás de um cartaz de consórcio por quarenta minutos. Saiu de lá com um consórcio.`; } }
  ] });
B.ev({ id: 'rb_dez', min: 28, max: 95, p: 0.2, icon: '📺', dx: 'O reencontro do reality', title: 'Onde eles estão agora?', cond: G => faz1(8, 14)(G) && !G.prison, text: G => { const h = ultima(G); return `Um programa quer reunir o elenco do Bobo Brother ${h.ed}, ${G.year - h.y} anos depois. ${h.vq ? `${B.cap(de(h.vq, 'o'))}, que levou o prêmio, já confirmou.` : 'Sem você, que ganhou, não tem programa.'}`; },
  choices: [
    { t: 'Ir', fx: G => { const v = B.price(rand(6, 14) * 1000); B.earn(v); B.fame(3); B.stat('hap', 5); return { t: `Você foi ao reencontro do Bobo Brother e recebeu ${B.fmt(v)} de cachê. Brigaram de novo pela louça, agora com dor nas costas.`, c: 'good' }; } },
    { t: 'Mandar um vídeo', fx: () => { B.stat('hap', 2); return 'Você mandou um vídeo para o reencontro do Bobo Brother. Cortaram para quatro segundos, e você piscou em dois.'; } },
    { t: 'Fingir que não é com você', fx: () => 'Você não respondeu ao convite do reencontro. O programa usou uma foto sua dormindo.' }
  ] });
})();
