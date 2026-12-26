/* BoboLife — O país do quintal, a pauta (prefixo mn_): cargos, assuntos do gabinete, fronteira, cartas. CARREGAR DEPOIS de nacao_leis.js e ANTES de nacao.js.
   Assunto: { k, i: ícone, t: título, c: (G, m, X) => pode?, q: papel preferido de {q}, x: texto, o: [[cargo que propõe, 'proposta', 'o que aconteceu', { m: moedas, h: felicidade, d: [decreto, texto], f: função }]] }
   Marcas como nas leis, mais {n} população, {hab} “8 habitantes” · {m}/{m1} moeda · {t} tesouro · {N} {dN} {oN} nome do país com artigo */
'use strict';
(function () {
const B = window.B, MN = B && B.sys && B.sys.nacao; if (!MN) return;

// ==== MINISTÉRIOS: por parentesco, [pasta, sigla do que costuma propor, motivo]
MN.CARGOS = {
  avof: [['Defesa', 'def', 'tem o chinelo e a mira'], ['Abastecimento', 'aba', 'ninguém sai sem comer: é uma doutrina'], ['Arquivo Nacional', 'mem', 'lembra de tudo, inclusive do que você negou']],
  avom: [['Memória', 'mem', 'conta a mesma história, com baixas diferentes'], ['Meteorologia', 'cie', 'sente a chuva no joelho'], ['Obras', 'obr', 'tem um parafuso para cada coisa, num pote']],
  mae: [['Casa Civil', 'aba', 'a casa é dela, e a parte civil também'], ['Justiça', 'jus', 'a sentença sai antes do crime'], ['Fazenda', 'faz', 'sabe o preço de tudo em três mercados']],
  pai: [['Energia', 'obr', 'apaga a luz do banheiro com você dentro'], ['Obras', 'obr', 'a prateleira está quase pronta há seis anos'], ['Fazenda', 'faz', '“eu não sou sócio da companhia de luz”']],
  irmao: [['Oposição', 'opo', 'foi contra antes de ouvir'], ['Relações Exteriores', 'ext', 'está sem falar com você desde terça'], ['Esportes', 'esp', 'perdeu e quer revanche']],
  conjuge: [['Vice-Presidência', 'jus', 'manda; a Presidência assina'], ['Casa Civil', 'aba', 'sabe onde está tudo, inclusive você']],
  namorado: [['Turismo', 'cul', 'veio passar o fim de semana e já tem gaveta']],
  bebe: [['Barulho', 'cul', 'trabalha principalmente de madrugada']],
  filho1: [['Perguntas', 'cie', 'hoje foram cento e quarenta'], ['Ciência', 'cie', 'misturou tudo e agora está verde']],
  filho2: [['Oposição', 'opo', 'o programa de governo é “tanto faz”'], ['Tecnologia', 'seg', 'conserta tudo, com cara de favor']],
  filho3: [['Previdência', 'jus', 'quer saber se você tomou o remédio'], ['Planejamento', 'faz', 'fez uma planilha. Ninguém abriu']],
  neto1: [['Futuro', 'cie', 'ainda não chegou, mas vai ser ótimo'], ['Ocupação do Sofá', 'def', 'reivindica o território, das duas às cinco']],
  neto2: [['Tecnologia', 'seg', 'explica o celular com muita calma e nenhuma esperança']],
  tio: [['Cultura', 'cul', 'uma piada só, há trinta anos em cartaz'], ['Churrasco', 'aba', 'chega cedo e não deixa ninguém tocar na grelha']],
  primo: [['Turismo', 'ext', 'vem nas férias e deixa a toalha molhada'], ['Esportes', 'esp', 'inventa a regra na hora em que está perdendo']],
  amigo: [['Inteligência', 'seg', 'sabe de tudo e conta para todo mundo'], ['Esportes', 'esp', 'é quem tem a bola'], ['Ciência', 'cie', 'viu num vídeo']],
  melhoramigo: [['Segredos de Estado', 'seg', 'sabe todos. Nunca contou o do muro']],
  sogro: [['Auditoria-Geral', 'faz', 'passou o dedo no móvel']],
  cunhado: [['Empréstimos', 'faz', 'levou a furadeira em março']],
  padrasto: [['Diplomacia', 'ext', 'pergunta antes de abrir a geladeira']],
  parente: [['Assuntos Gerais', 'opo', 'chegou no meio e pegou a palavra'], ['Protocolo', 'mem', 'decide quem senta onde e muda de ideia'], ['Iluminação', 'obr', 'a luz da área está acesa desde segunda'], ['Estatística', 'cie', 'diz “nove em cada dez” e não diz de quê']],
  Cachorro: [['Segurança Nacional', 'seg', 'late para o carteiro todos os dias, e ele sempre vai embora']],
  Gato: [['Justiça', 'jus', 'não aceita recurso, nem carinho'], ['Serviço Secreto', 'seg', 'viu tudo de cima da geladeira']],
  Papagaio: [['Comunicação', 'cul', 'repete. É a função']],
  Tartaruga: [['Planejamento', 'pla', 'entrega tudo, no prazo dela']],
  Peixe: [['Marinha', 'def', 'é a Marinha inteira']],
  Hamster: [['Transportes', 'obr', 'corre a noite toda e não sai do lugar']],
  Coelho: [['Agricultura', 'aba', 'comeu a safra']],
  Galinha: [['Indústria', 'faz', 'um ovo por dia, sem greve']],
  Capivara: [['Diplomacia', 'ext', 'se dá bem com todos e dorme nas reuniões']],
  bicho: [['Meio Ambiente', 'cul', 'é o meio ambiente']]
};
// profissão de verdade manda mais que o parentesco
MN.OFICIOS = [[/m[ée]dic|enferm|dentista|farmac/i, 'Saúde', 'cie', 'manda beber água, seja o que for'], [/profess/i, 'Educação', 'mem', 'corrige as atas com caneta vermelha'], [/advog|ju[ií]z/i, 'Justiça', 'jus', 'cobra a consulta em bolo'], [/cozinh|padeir|confeit/i, 'Abastecimento', 'aba', 'é por isso que o país existe'], [/polic|guarda|bombeir|militar|segurança/i, 'Defesa', 'def', 'tem um apito'], [/motorist|taxista|pilot|caminhon/i, 'Transportes', 'ext', 'sabe um caminho melhor'], [/contad|banc[áo]|econom/i, 'Fazenda', 'faz', 'conta as moedas e suspira'], [/m[úu]sic|cantor|ator|atriz|artista/i, 'Cultura', 'cul', 'pede silêncio antes de falar'], [/engenh|pedreir|arquit|marcen|eletric/i, 'Obras', 'obr', 'bate na parede e diz “hum”']];
// quem mora só também tem gabinete
MN.COISAS = [['o ventilador', 'm', '🌀', 'Conselho de Ministros', 'opo', 'passa o dia balançando a cabeça que não'], ['a geladeira', 'f', '🧊', 'Fazenda', 'faz', 'guarda tudo e reclama à noite'], ['a samambaia', 'f', '🪴', 'Justiça', 'jus', 'ouve até o fim'], ['o liquidificador', 'm', '🥤', 'Defesa', 'def', 'faz mais barulho que estrago'], ['a cadeira que range', 'f', '🪑', 'Memória', 'mem', 'avisa quando alguém levanta']];
MN.COISAS_CELA = [['o colega de cela', 'm', '🧑', 'Casa Civil', 'aba', 'já morava aqui quando o país nasceu'], ['a parede do fundo', 'f', '🧱', 'Obras', 'obr', 'está pronta há quarenta anos'], ['a barata', 'f', '🪳', 'Turismo', 'ext', 'entra e sai sem visto'], ['a infiltração', 'f', '💧', 'Marinha', 'def', 'avança dois dedos por ano']];

const br = G => G.country === 'BR', a = G => G.me.age, solo = m => ['quintal', 'varanda', 'laje', 'garagem', 'sitio', 'jardim'].includes(m.l);
const N = (G, r, f) => G.npcs.filter(p => p.alive && [].concat(r).includes(p.rel) && (!f || f(p)));
const casa = G => !G.prison, junto = G => casa(G) && MN.vivos(G).length >= 2;

MN.PAUTA = [
{ k: 'guerra', i: '💦', t: 'Guerra de mangueira', c: (G, m) => casa(G) && solo(m), x: 'Às 14h10, um jato de água vindo do vizinho atingiu o varal. Baixas: três camisetas e uma fronha. O gabinete está reunido e molhado.', o: [
  ['def', 'Contra-atacar às três, depois da novela', 'O contra-ataque começou às três e quarenta, porque a novela teve capítulo especial. Durou seis minutos. Os dois lados lavaram a calçada sem querer, e os dois reivindicam a calçada.', { h: 3 }],
  ['ext', 'Mandar um bolo com uma carta dura', 'O bolo foi aceito. A carta voltou corrigida, com duas vírgulas a mais. Assinou-se a paz na altura do muro. O prato ainda não voltou, e é a nova crise.'],
  ['', 'Declarar o varal zona neutra', 'No varal só podem circular meias e observadores. No domingo o vizinho estendeu uma toalha do nosso lado. Foi interpretada como bandeira branca. Era verde.']] },
{ k: 'maquina', i: '🌀', t: 'A fronteira da máquina de lavar', c: casa, x: 'A máquina centrifugou e andou quarenta centímetros. Pelo mapa oficial, ela agora ocupa território do tanque. O tanque não se manifestou.', o: [
  ['obr', 'Calçar com um papelão dobrado', 'O papelão não custou nada e resolveu tudo. O ministério não sabe lidar com isso: pediu verba para estudar o papelão.'],
  ['ext', 'Reconhecer a nova fronteira', 'O mapa novo foi impresso na segunda. Na centrifugação de quinta ela andou mais trinta. A política de boa vizinhança está sob crítica.'],
  ['def', 'Sentar em cima na centrifugação', '{Q} sentou em cima. A máquina parou de andar. {Q} continuou vibrando até o jantar e recebeu a condecoração assim mesmo, tremida.', { h: 2 }]] },
{ k: 'turista', i: '🧳', t: 'O turista que não vai embora', c: (G, m, X) => casa(G) && !!(X.w = B.pick(N(G, ['primo', 'tio', 'amigo', 'cunhado'], p => p.age >= 9 && !m.g.some(z => z[0] === p.id)))), x: '{W} veio passar o fim de semana há dezenove dias. O visto venceu. A mala está aberta no meio do corredor, que é a nossa principal rodovia.', o: [
  ['ext', 'Prorrogar o visto em troca de serviço', '{W} aceitou lavar a louça. Lavou uma vez, com tanto barulho que o gabinete assinou a prorrogação por piedade da louça.'],
  ['faz', 'Apresentar a conta do pão', 'Trinta e oito pães, um deles com mortadela. {W} leu, achou justo e pediu para pendurar. Não tínhamos onde pendurar. O Tesouro comprou um prego.', { m: -1 }],
  ['', 'Naturalizar logo de uma vez', '{W} jurou a Constituição com a mão na geladeira e ganhou toalha própria. No dia seguinte foi embora, com saudade de casa. Volta para votar.', { f: (G, c) => MN.carimbo(G, c.w, 1) }]] },
{ k: 'greve', i: '✊', t: 'Greve geral', q: 'cozinha', c: (G, m) => casa(G) && m.g.some(z => { const p = B.npc(z[0]); return p && p.alive && p.age >= 18 && p.rel !== 'pet'; }), x: '{Q} cruzou os braços às 11h52. Na porta da cozinha há um cartaz com uma palavra só: “também”. O almoço depende de uma negociação que ninguém sabe começar.', o: [
  ['', 'Atender a pauta inteira', 'A pauta tinha um item: que alguém perguntasse. Perguntaram. O almoço saiu às duas, com sobremesa.', { b: 8 }],
  ['obr', 'Montar um governo de emergência no fogão', 'O governo de emergência produziu um arroz que fica em pé sozinho. A greve foi encerrada por razões humanitárias.'],
  ['opo', 'Entrar em greve também', 'Às três da tarde o país inteiro estava em greve. Ninguém sabia contra quem. Pediram uma pizza, e cada lado considerou a pizza uma vitória.', { h: 3 }]] },
{ k: 'asilo', i: '🍨', t: 'Pedido de asilo', c: (G, m, X) => casa(G) && a(G) <= 17 && !!(X.w = B.pick(N(G, 'irmao', p => p.age >= 4 && p.age <= 17))), x: '{W} está na fronteira com uma mochila, um travesseiro e um pote de sorvete. Alega perseguição política. A perseguição, segundo apuramos, é um quarto para arrumar.', o: [
  ['', 'Conceder o asilo', '{W} passou a tarde em segurança. Às sete, o cheiro do jantar chegou do país de origem, e {w:ele|ela} voltou por vontade própria. O sorvete ficou e obteve cidadania.', { b2: 8, h: 2 }],
  ['jus', 'Exigir o sorvete como garantia', 'A garantia foi consumida durante a análise do processo. O pedido foi aprovado por unanimidade, com oito colheres.', { b2: 5, h: 3 }],
  ['ext', 'Entregar às autoridades', 'A extradição levou quatro segundos: o tempo de um grito pelo corredor. Ninguém se orgulha. {W} prometeu se lembrar disso, e se lembra.', { b2: -6 }]] },
{ k: 'golpe', i: '🎧', t: 'O golpe de Estado', c: (G, m, X) => casa(G) && !m.p && !!(X.w = B.pick(N(G, ['filho', 'enteado'], p => p.age >= 13 && p.age <= 16 && !p.away))), x: 'Às 22h40, {w1}, {wi} anos, ocupou a sala, sentou na sua poltrona e leu um comunicado no celular. Exige eleições, o fim da louça e a senha do Wi-Fi do vizinho. Está de pijama. A Segurança aderiu em troca de um biscoito.', o: [
  ['', 'Renunciar com dignidade', 'Você leu a carta de renúncia na cozinha. {W1} pediu para ir logo, que a pizza esfria. Primeiro decreto: acabou a louça. Segundo decreto, na quarta-feira: a louça voltou. Não havia copo.', { h: 3, b2: 10, f: (G, c) => { G.mn.p = [c.w.id, G.year, 1]; } }],
  ['def', 'Desligar o roteador', 'O golpe durou onze minutos. {W1} entregou a poltrona, o controle e dois cúmplices. Pediu anistia e a senha.', { b2: -3 }],
  ['ext', 'Negociar um governo de transição', '{W1} ficou com o Ministério do Futuro, uma cadeira giratória e o direito de dormir às onze. Às onze e dez já dormia. A cadeira continua girando.', { b2: 5 }]] },
{ k: 'devolve', i: '🎗️', t: 'A faixa dobrada', c: (G, m, X) => { const p = m.p && m.p[2] && G.year > m.p[1] && B.npc(m.p[0]); return !!(p && p.alive && !p.away && (X.w = p)); }, x: '{W1} governa desde o golpe. Hoje entrou na cozinha com a faixa dobrada e olheiras: “todo mundo fica me perguntando onde estão as coisas”.', o: [
  ['', 'Aceitar a faixa de volta', '{W1} dormiu catorze horas. Antes, perguntou como você aguentava. Você disse que não aguentava. Riram, e lavaram a louça juntos.', { b2: 12, h: 4, f: G => { G.mn.p = null; } }],
  ['', '“Agora termina o mandato”', '{W1} ficou mais um ano. Aprendeu a apagar a luz, a esconder o chocolate e a dizer “porque sim”. Depois devolveu a faixa. Fez falta.', { b2: 4, f: G => { G.mn.p = null; } }]] },
{ k: 'fiscal', i: '📋', t: 'O fiscal da prefeitura', c: (G, m) => casa(G) && G.year > m.y, x: 'Um fiscal da prefeitura bateu palmas na fronteira. Quer ver o alvará. O país tem moeda, bandeira e {hab}. Alvará não tem.', o: [
  ['seg', 'Pedir o passaporte do fiscal', 'O fiscal riu. Depois viu que era sério e procurou nos bolsos. Entrou com a carteirinha da biblioteca, visto de um dia. Pediu para carimbar de novo, que tinha ficado fraco.', { f: G => MN.carimbo(G, 'Fiscal da prefeitura', 0) }],
  ['aba', 'Oferecer um café', 'Ele tomou o café em pé, depois sentado, depois de novo. Às cinco emitiu um documento: “Nada a declarar. O bolo é de fubá.” Está ao lado da Constituição.'],
  ['jus', 'Ler a Constituição em voz alta', 'No {A} (“{L}”) ele parou de escrever. Leu de novo por cima do seu ombro. Perguntou se podia levar uma cópia para casa, onde a situação era grave.']] },
{ k: 'padaria', i: '🥖', t: 'A embaixada na padaria', c: (G, m) => casa(G) && br(G) && m.r >= 2 && !m.d.emb, x: 'A padaria da esquina ofereceu a mesa do canto, ao lado da estufa, para a primeira embaixada do país. Em troca, quer exclusividade nos pães.', o: [
  ['', 'Aceitar e nomear alguém', '{Q} assumiu o posto e apresentou as credenciais ao padeiro, que apresentou o sonho. Relatório do primeiro mês: “Situação estável. O sonho acaba às quatro.”', { d: ['emb', 1], h: 2 }],
  ['faz', 'Aceitar, com pão na chapa incluído', 'O tratado prevê um pão na chapa por semana, “passado, mas não queimado”. A segunda cláusula tomou três reuniões.', { d: ['emb', 1] }],
  ['opo', 'Recusar: soberania não se troca por pão', 'O discurso foi bonito. Às cinco e meia saiu a fornada. O povo foi à rua, e a rua dava na padaria. A embaixada abriu às seis.', { d: ['emb', 1] }]] },
{ k: 'hino', i: '🎶', t: 'O hino nacional', c: (G, m) => casa(G) && !m.d.hino, x: 'Faltava um hino. A comissão ouviu três propostas, de pé, com a mão no peito.', o: [
  ['cul', 'O barulho da geladeira', 'É grave, é constante e para sozinho quando ninguém espera. Agora, toda vez que a geladeira liga, o país fica de pé.', { d: ['hino', 'a geladeira'] }],
  ['opo', 'O toque do interfone', 'Quando chega encomenda, a família se levanta e põe a mão no peito. O entregador já se acostumou. Semana passada, cantou junto.', { d: ['hino', 'o interfone'] }],
  ['', 'Um minuto de assobio, cada um no seu tom', 'A estreia foi às oito. Às oito e um os vizinhos abriram a janela. Às oito e dois, fecharam. Ficou o hino.', { d: ['hino', 'assobio livre'] }]] },
{ k: 'eleicao', i: '🗳️', t: 'Eleições gerais', c: (G, m) => casa(G) && !m.p && m.r >= 1 && m.g.length >= 4 && !MN.chefeBR(G), x: 'Dois candidatos. Você, com um programa de doze páginas. E {q}, que não apresentou programa e está na frente.', o: [
  ['', 'Fazer uma campanha limpa', 'Você perdeu por quatro a um, e o “um” pediu recontagem. {Q} governou uma semana e renunciou: atrapalhava a sesta. Você assumiu interinamente, como da outra vez.', { h: 2 }],
  ['opo', 'Prometer sobremesa', 'Você ganhou com cem por cento dos votos e duas denúncias. A sobremesa era gelatina. O segundo turno foi tenso.'],
  ['jus', 'Dividir o governo', '{Q} governa de dia, e você à noite. À noite todo mundo dorme. O país nunca teve um governo tão estável quanto o seu.']] },
{ k: 'bola', i: '🟡', t: 'Objeto não identificado', c: (G, m) => casa(G) && solo(m), x: 'Às 16h32, um objeto esférico e amarelo cruzou o nosso espaço aéreo e caiu na jurisdição da samambaia. Do outro lado do muro, vozes pedem: “devolve aí, por favor!”', o: [
  ['def', 'Devolver com um ultimato', 'A bola voltou para lá com um bilhete: “Da próxima vez, haverá consequências.” Dez minutos depois ela caiu de novo, com outro bilhete: “quais?” O gabinete não tinha pensado nisso.', { h: 3 }],
  ['cie', 'Reter para estudos', 'A Ciência concluiu que quica. Passaram a tarde confirmando. Às cinco, os donos pularam o muro para ajudar na pesquisa.', { h: 3 }],
  ['', 'Devolver e pedir para jogar', 'Perdemos por onze a dois. Foi a estreia da seleção. O “dois” foi comemorado até a noite, com volta olímpica no tanque.', { h: 5 }]] },
{ k: 'pudim', i: '🍮', t: 'A CPI do pudim', c: junto, x: 'Sumiram três dedos de pudim. Foi instalada uma comissão de inquérito com {n} membros. Os suspeitos também são {n}. São as mesmas pessoas.', o: [
  ['jus', 'Ouvir a única testemunha', 'A única testemunha era a geladeira. Manteve a frieza durante todo o depoimento e pediu para falar de porta fechada.'],
  ['aba', 'Fazer a reconstituição do crime', 'Para a reconstituição foi feito outro pudim. Ela foi tão fiel que sumiram três dedos.', { h: 3 }],
  ['', 'Confessar', 'Você confessou da cabeceira. Fez-se silêncio. Aí {q} também confessou. E mais alguém. Somando tudo, comeram um pudim e meio.', { h: 3 }]] },
{ k: 'feriado', i: '🎉', t: 'O feriado nacional', c: (G, m) => casa(G) && !m.d.fer, x: 'O país não tem nenhum feriado. O gabinete sugere criar um, de preferência numa quarta, “para quebrar a semana”.', o: [
  ['cul', 'Dia Nacional de Não Fazer Nada', 'Os preparativos começaram às seis da manhã. Ao meio-dia estavam todos exaustos. Para o ano que vem, propõe-se fazer menos nada.', { d: ['fer', 'Dia Nacional de Não Fazer Nada'] }],
  ['mem', 'Dia do Pote sem Tampa', 'Cada cidadão trouxe os seus. Vinte e três potes, quatro tampas, nenhuma combinação. Um minuto de silêncio às seis da tarde.', { d: ['fer', 'Dia do Pote sem Tampa'], h: 2 }],
  ['', 'O seu aniversário, duas vezes por ano', 'Aprovado. Você agora envelhece em dobro, mas só perante a lei nacional. {Q} perguntou se os dois bolos são oficiais.', { d: ['fer', 'segundo aniversário da Presidência'], h: 3 }]] },
{ k: 'fuso', i: '🕰️', t: 'O fuso horário', c: (G, m) => casa(G) && !m.d.fuso, x: 'O relógio da cozinha está onze minutos atrasado desde sempre. O gabinete precisa decidir: consertar ou reconhecer.', o: [
  ['pla', 'Reconhecer o Horário Nacional', 'O país está oficialmente onze minutos atrás do resto do mundo. Todo mundo chega atrasado a tudo, agora com respaldo legal.', { d: ['fuso', 1] }],
  ['obr', 'Trocar a pilha', 'A pilha foi trocada. O relógio agora atrasa com mais energia.'],
  ['', 'Viver sem relógio até domingo', 'Almoçaram três vezes na quinta. A sexta não foi localizada.', { h: 3 }]] },
{ k: 'monumento', i: '🧦', t: 'O monumento', c: casa, x: 'Todo país sério tem um monumento. O orçamento é de {t} {m} e meio tubo de cola.', o: [
  ['def', 'À Meia Desconhecida', 'Foi posta num pote de vidro. Não se sabe de onde veio, nem onde está o par. Toda segunda, alguém deixa uma flor.', { m: -3 }],
  ['obr', 'À Prateleira Quase Pronta', 'A inauguração foi adiada, por coerência.'],
  ['', 'A você', 'A estátua é de massinha e tem o seu nariz, ou o de alguém. No primeiro dia de calor a Presidência pendeu para o lado. Virou a escola artística nacional.', { m: -4, h: 2 }]] },
{ k: 'sogra', i: '🧐', t: 'Visita de Estado', c: (G, m, X) => casa(G) && !!(X.w = B.pick(N(G, 'sogro', p => !p.away))), x: '{W} chega às dez para uma visita oficial. A última durou quatro dias e terminou com um relatório sobre os rodapés.', o: [
  ['def', 'Esconder a louça suja no forno', 'Às onze, {w} resolveu assar um bolo.', { b2: -2 }],
  ['cul', 'Receber com honras militares', 'Fizeram um corredor de vassouras cruzadas na porta. {W} passou, com os olhos úmidos, e notou que uma das vassouras nunca tinha sido usada.', { b2: 6 }],
  ['', 'Oferecer a Auditoria-Geral', '{W} tomou posse e inspecionou o país em nove minutos. Nota sete. É a maior que {w:ele|ela} já deu na vida.', { b2: 10, h: 3 }]] },
{ k: 'dormir', i: '🔦', t: 'O ultimato das nove', c: G => casa(G) && a(G) <= 12, x: 'Uma potência maior, conhecida como “hora de dormir”, exige a rendição do país às nove da noite. Tem mais altura e controla a luz.', o: [
  ['def', 'Resistir com uma lanterna', 'A resistência aguentou até as 21h25. A lanterna dava para ver por baixo da coberta. Houve rendição, com direito a copo d’água.', { h: 2 }],
  ['ext', 'Negociar mais quinze minutos', 'Foram concedidos quinze. Doze deles foram usados para pedir mais quinze.', { h: 2 }],
  ['', 'Pedir que leiam uma história antes', 'O inimigo sentou na beira da cama e leu dois capítulos. No meio do segundo, dormiu. O país venceu e cobriu o inimigo com a manta.', { h: 5 }]] },
{ k: 'partilha', i: '🧲', t: 'A partilha', c: (G, m, X) => casa(G) && !B.partner() && !!(X.w = N(G, 'excon').filter(p => (p.bond || 0) >= 0)[0]) && !!G.flags.divorces, x: '{W1} foi embora do país e levou metade dos ímãs da geladeira. A Constituição está presa por um canto só.', o: [
  ['jus', 'Pedir os ímãs de volta', 'Vieram pelo correio, embrulhados um por um. Faltava o da banana. Vinha um bilhete: “este eu achei que era meu”. Talvez fosse.', { h: 2 }],
  ['obr', 'Prender com fita', 'Segurou. Ficou um pouco torta. Fica tudo um pouco torto por um tempo.'],
  ['', 'Comprar ímãs novos', 'Você comprou seis, em forma de frutas que ninguém conhece. A Constituição está firme. A banana fazia mais vista.', { h: 2 }]] },
{ k: 'vaga', i: '🪑', t: 'A cadeira vaga', c: (G, m, X) => { const z = m.g.find(g => { const p = B.npc(g[0]); return p && !p.alive && !g[4]; }); if (!z) return false; X.mo = B.npc(z[0]); X.z = z[0]; return true; }, x: ['O Ministério {de mo} está vago. Na reunião, ninguém sentou naquela cadeira. Na hora da chamada, alguém respondeu “presente” assim mesmo.', 'Ninguém mexeu na pasta {de mo}. Ainda estão lá um lápis mordido, uma lista e metade de uma bala. O gabinete passou a reunião falando de outra coisa.', 'A ata precisa listar os ministros. No nome {de mo}, {q} perguntou em que tempo ia o verbo. Ficou no presente.'], o: [
  ['', 'Deixar como está', 'O Ministério continua com {mo1}. Quando há dúvida, alguém pergunta o que {mo1} faria, e todos respondem ao mesmo tempo.', { f: (G, c) => MN.memoria(G, c.z, 1) }],
  ['mem', 'Dar o nome a alguma coisa', 'A janela da cozinha agora se chama Janela {mo1}. Era de onde se via quem vinha chegando.', { f: (G, c) => MN.memoria(G, c.z, 2) }],
  ['jus', 'Convidar alguém para o cargo', 'O convite foi aceito com uma condição: sentar na cadeira do lado.', { f: (G, c) => MN.memoria(G, c.z, 1) }]] },
{ k: 'anos', i: '🎖️', t: '{an} anos de independência', c: (G, m, X) => { const n = G.year - m.y; X.an = n; return n === 10 || n === 25 || n === 50; }, x: 'O desfile sai às dez, da sala para a cozinha. Participam {hab}, um aspirador de pó e a banda, que é uma panela.', o: [
  ['def', 'Passar em revista as tropas', 'As tropas estavam de pantufa. {Q} bateu continência com a mão da colher. O aspirador foi o mais aplaudido.', { h: 4 }],
  ['mem', 'Abrir a cápsula do tempo', 'Ninguém lembrava onde foi enterrada. Cavaram sete buracos e acharam duas {m} e um soldadinho. A cápsula continua lá, em algum lugar, trabalhando.', { m: 2, h: 3 }],
  ['', 'Fazer um discurso', 'Você falou do primeiro dia: {ini}, uma folha de papel, {Ia} anos. Ensaiou uma hora e falou um minuto. {Q} assoou o nariz antes de você acabar.', { h: 5 }]] },
{ k: 'ultimo', i: '🫖', t: 'População: um', c: (G, m) => casa(G) && a(G) >= 68 && !MN.vivos(G).length && G.year - m.y >= 8, x: 'Sessão aberta às quatro. Compareceu você. As outras cadeiras estão nos lugares de sempre.', o: [
  ['', 'Fazer café para todos', 'Você serviu seis xícaras e tomou uma. As outras esfriaram devagar, como sempre. Alguém sempre deixava esfriar.', { h: 3 }],
  ['', 'Pôr em votação', 'Era para decidir se ia chover. Um voto a favor. No meio da apuração, a criança da casa ao lado perguntou do muro o que você estava fazendo. Agora são dois.', { h: 6 }],
  ['', 'Ler a Constituição em voz alta', 'A casa ouviu até o fim. No {A} você riu sozinh{eu:o|a}: “{L}” Assinado por alguém muito sério, de {I} anos.', { h: 5 }]] },
{ k: 'brasil', i: '🏛️', t: 'O outro governo', q: 'bicho', c: (G, m) => casa(G) && MN.chefeBR(G), x: 'De manhã você governou o Brasil, com avião, banda e dezenas de ministérios. À tarde, na reunião {dN}, {q} não pediu a palavra. Tomou.', o: [
  ['', 'Lembrar quem você é', 'Você lembrou que comanda duzentos milhões de pessoas. Informaram que aqui são {n}, e que hoje é a sua vez de levar o lixo.', { h: 3 }],
  ['opo', 'Disputar a eleição daqui também', 'Lá você venceu com milhões de votos. Aqui perdeu por quatro a um para {q}, que não fez campanha. O “um” pediu para não ser identificado.', { h: 4 }],
  ['ext', 'Marcar uma cúpula entre os dois países', 'A cúpula reuniu você e você. Houve um impasse. A foto oficial foi no espelho do corredor.', { h: 3 }]] },
{ k: 'coroa', i: '👑', t: 'Assunto de coroa', c: G => casa(G) && !!(G.royal && B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)), x: 'Um assessor do palácio pergunta como é possível que a mesma pessoa tenha uma coroa de manhã e, à tarde, levante a mão para falar.', o: [
  ['', 'Levantar a mão', 'Havia três na frente. {Q} falou vinte minutos sobre o ralo. Ninguém nunca te tratou tão bem.', { h: 5 }],
  ['ext', 'Propor a união dos dois países', '{Q} perguntou o que o palácio oferecia. Lustres, tapetes, um lago. “E tem tomada perto da cama?” Não tem. A união foi rejeitada.'],
  ['', 'Vir de coroa', 'A coroa foi retida na alfândega, por falta de nota. Está em cima da geladeira, segurando as bananas.', { h: 3 }]] },
{ k: 'fas', i: '📸', t: 'Aglomeração na fronteira', c: G => casa(G) && (G.fame || 0) >= 55, x: 'Há quarenta pessoas no portão querendo foto com a Presidência. Nenhuma tem visto. Um drone de revista sobrevoa o varal.', o: [
  ['def', 'Abater o drone com o chinelo', '{Q} acertou de primeira. A revista publicou assim mesmo: “potência militar emergente”. A foto que saiu foi a do varal.', { h: 3 }],
  ['faz', 'Cobrar a entrada em {m}', 'Às cinco da tarde não havia uma {m1} no bairro. O Tesouro teve que abrir um segundo pote.', { m: 30 }],
  ['', 'Abrir o país à visitação', 'Entraram em fila, leram a Constituição em silêncio e saíram pela cozinha. Uma pessoa pediu emprego. É quem cuida do portão.', { h: 3 }]] },
{ k: 'sindico', i: '🏢', t: 'A potência regional', c: (G, m) => casa(G) && MN.predio(G) && G.year > m.y, x: 'O condomínio mandou uma circular: a independência {dN} contraria o regimento, no item “uso indevido da área comum”.', o: [
  ['jus', 'Responder com a nossa Constituição', 'Leram o {A} na assembleia, para mostrar o absurdo: “{L}” Foi aprovado para o prédio inteiro, por onze a quatro.', { h: 5 }],
  ['faz', 'Pagar a multa em {m}', 'Conferiram uma por uma e emitiram recibo. O condomínio é a primeira potência a aceitar a nossa moeda.', { m: -6, h: 2 }],
  ['ext', 'Convidar o síndico para ministro', 'Recusou, por lealdade ao elevador. Mas pediu para ver a bandeira de perto e ficou um tempo olhando.']] },
{ k: 'cela1', i: '🥄', t: 'Incursão às seis', c: G => !!G.prison, x: 'Às seis da manhã, agentes de uma potência vizinha entraram no território, contaram a população e levaram uma colher.', o: [
  ['jus', 'Protestar formalmente', 'A nota foi escrita no verso de um rótulo. O agente leu, disse “entendo” e devolveu a colher. É o primeiro tratado do país.', { h: 4 }],
  ['mem', 'Registrar em ata', 'Ata: “Dois minutos. Uma colher. Ninguém ferido. Moral: alta. Café: frio.”', { h: 2 }],
  ['', 'Abrir a fronteira', 'Você declarou a fronteira aberta. Ela continua fechada, mas agora isso é problema deles.', { h: 5 }]] },
{ k: 'cela2', i: '🪟', t: 'Expansão territorial', c: G => !!G.prison, x: 'O país tem seis metros quadrados e dois beliches. O gabinete discute para onde crescer.', o: [
  ['ext', 'Anexar a janela', 'A janela mede um palmo. Com ela, o país passou a ter céu.', { h: 5 }],
  ['obr', 'Dividir em estados', 'Cama de Cima, Cama de Baixo e Pia. A Pia é o único com litoral.', { h: 3 }],
  ['', 'Criar um parque nacional', 'É um pé de feijão num copo. Tem horário de visita e uma pessoa que ameaça chorar quando ele cresce.', { h: 5 }]] }
];
MN.ASSUNTO = {}; MN.PAUTA.forEach(p => { MN.ASSUNTO[p.k] = p; });

// ==== ABERTURA DA SESSÃO: [texto, condição]
MN.ABRE = [['Sessão aberta. Presentes: {n}. Atrasos: todos.'], ['{Q} pediu que constasse em ata que está com frio. Constou.'], ['{Q} chegou de pantufa de gala.'], ['O quórum foi atingido quando alguém disse que tinha bolo.'], ['{Q} votou antes de saber o assunto. O voto foi mantido.'], ['A mesa já estava posta para o jantar. O gabinete se reuniu em volta do purê.'], ['O Tesouro fechou o ano com {t} {m}. Duas estão amassadas.'], ['{Q} pediu a palavra, recebeu a palavra e esqueceu qual era.'], ['A ata anterior foi lida e aprovada. Era uma lista de compras, mas foi aprovada.'],
  ['O hino foi executado: {hino}. Ficaram todos de pé, menos o sofá.', m => m.d.hino], ['A sessão começou com onze minutos de atraso, conforme o Horário Nacional.', m => m.d.fuso], ['A embaixada na padaria informa que o sonho acabou às quatro.', m => m.d.emb], ['Hoje era feriado ({fer}), mas ninguém avisou o gabinete.', m => m.d.fer], ['{Pr} presidiu a sessão em cima de duas almofadas.', (m, G) => { const p = m.p && B.npc(m.p[0]); return p && p.alive && p.age < 14; }], ['{Pr} presidiu a sessão. Você ficou na cadeira de quem fundou, que é a mais confortável.', (m, G) => { const p = m.p && B.npc(m.p[0]); return p && p.alive && p.age >= 14; }]];

// ==== A FRONTEIRA: quem quer entrar. [o que declara, turista, pode ficar, barrar]
MN.FRONTEIRA = {
  amigo: ['“Vim ver se você está em casa.” Você está. Era só isso.', '{W} ficou a tarde inteira e saiu pela porta dos fundos, que não tem alfândega. Consta que nunca saiu.', '{W} ganhou cidadania e a gaveta de baixo da geladeira. Abriu a geladeira na mesma hora, sem pedir. É assim que se vê um patriota.', '{W} não entendeu. Você explicou que era o protocolo. {W} foi até a esquina, voltou e entrou como outra pessoa.'],
  amigo2: ['Declara um filme, uma pizza pela metade e a intenção de não ajudar com a louça.', '{W} viu metade do filme e dormiu. O visto venceu durante o sono. Pela lei internacional, ninguém deporta quem está babando.', '{W} é cidadã{w:o|} agora. Na primeira votação, votou por mais queijo. O país avança.', '{W} foi barrad{w:o|a}, mas a pizza entrou. Dez minutos depois o gabinete reviu a decisão, com a boca cheia.'],
  amigo3: ['Chegou chorando e disse que não era nada.', 'Visto de “nada”. O gabinete serviu chá e não perguntou. Às nove da noite, {w} contou.', '{W} ganhou a cadeira que sobrava e uma toalha. Não era nada mesmo. Ficou três dias.', 'O carimbo já ia descendo quando a Presidência viu os olhos {de w}. Está no passaporte: “negado”, riscado, e “entra logo”, a caneta.'],
  namorado: ['Traz flores e responde a tudo com “sim, senhora”.', 'Visto de três meses, com direito a sofá, sob vigilância. Vinha com carimbo de “renovável”. {W} emoldurou.', '{W} jurou a bandeira. No juramento tem a parte de gostar do cachorro dos outros. Jurou olhando para você.', 'Barraram por engano. Quando desfizeram o engano, {w} já tinha feito amizade com a fila.'],
  sogro: ['Traz uma travessa coberta e um olhar que já começou a inspeção.', '{W} entrou como turista e em dez minutos tinha mudado três coisas de lugar. Ficaram melhores, o que é o problema.', '{W} recebeu a cidadania e abriu um processo sobre as cortinas.', 'Ninguém teve coragem de carimbar. {W} entrou, carimbou o próprio papel e devolveu o carimbo limpo.'],
  tio: ['Declara um violão, duas piadas e nenhuma pressa.', '{W} entrou para ficar uma hora. No terceiro refrão, a Alfândega cantava.', '{W} é cidadã{w:o|}. A primeira piada foi aprovada como patrimônio imaterial, para ninguém mais precisar ouvir.', '{W} contou a piada do lado de fora, mais alto.'],
  primo: ['Declara uma mochila, uma toalha molhada e “só até amanhã”.', 'O visto vence amanhã. O de ontem também vencia amanhã.', '{W} agora é cidadã{w:o|} e já tem opinião sobre a senha do Wi-Fi.', '{W} tentou entrar pela cozinha, pela janela e pelo telefone. Entrou pela mãe de alguém.'],
  ex: ['Diz que veio buscar um casaco. Está fazendo trinta graus.', 'Visto de quinze minutos. O casaco estava em cima da cadeira. Conversaram por catorze. No último, falaram do tempo.', 'O gabinete votou contra, por unanimidade, antes de você terminar a frase.', 'O casaco foi entregue pela janela, dobrado, com um pão de queijo no bolso. O país tem as suas contradições.'],
  filho: ['Volta para casa com roupa suja e um pote vazio de outra viagem.', '{W} entrou como turista e reclamou do atendimento. Dormiu até meio-dia no antigo quarto.', '{W} já era cidadã{w:o|}, mas gosta de ouvir. Você leu tudo de novo. O pote saiu cheio.', 'Barraram o pote, por falta de tampa. {W} entrou, e o pote ficou de quarentena.'],
  neto: ['Declara um dinossauro, um biscoito mordido e um segredo.', 'Visto de tarde inteira. O dinossauro passou sem vistoria. O segredo durou nove minutos.', '{W} pôs a mão na Constituição e deixou uma marca de geleia. Agora ela está assinada.', '{W} passou por baixo da perna da Alfândega.'],
  carteiro: ['O carteiro trouxe uma carta registrada e precisa de uma assinatura.', 'O carteiro entrou, assinou o nosso livro, você assinou o dele. Os dois ficaram com a sensação de que alguma coisa foi resolvida.', 'O carteiro agradeceu a cidadania e explicou que já tem doze, só nesta rua.', 'A carta ficou do lado de fora. Era a conta de luz. A soberania tem as suas vantagens.'],
  vizinho: ['O país vizinho mandou alguém pedir uma xícara de açúcar.', 'A ajuda humanitária foi enviada em xícara com alça. A xícara está há quatro meses no exterior.', 'O vizinho agradeceu a cidadania, mas disse que já tem casa. É exatamente esse o tipo de gente que o país procura.', 'O açúcar foi negado. À noite, veio do lado de lá um cheiro de bolo sem açúcar. Ninguém dormiu direito.']
};

// ==== A CARTA PARA FORA
MN.PAIS = { PT: 'de Portugal', US: 'dos Estados Unidos', AR: 'da Argentina', JP: 'do Japão', IT: 'da Itália', FR: 'da França', DE: 'da Alemanha', ES: 'da Espanha', MX: 'do México', GB: 'do Reino Unido', CA: 'do Canadá', AO: 'de Angola', KR: 'da Coreia do Sul', AU: 'da Austrália', BR: 'do Brasil' };
MN.RESPOSTA = [
  '“Sobre o {A} da sua Constituição (“{L}”): o documento circulou pelo nosso ministério. Não podemos reconhecer o seu país. Mas a lei foi adotada no terceiro andar.”',
  '“A sua carta passou por onze departamentos. Nenhum soube o que fazer com ela, e todos pediram para ficar com o selo. Não podemos reconhecer o seu país. Podemos dizer que pensamos nele com frequência.”',
  '“O formulário pede território, moeda e população. Os senhores declararam {ondeS}, {m} e {hab}. A comissão considerou suficiente. Infelizmente, a comissão não tem esse poder.”',
  '“Pedimos desculpa pela demora de três anos. O funcionário responsável se aposentou e levou a carta para casa. A família dele mandou devolver, com um bolo. O bolo não coube no envelope.”',
  '“A resposta oficial é não. Em caráter pessoal, quem assina esta carta gostaria de saber se há vagas.”',
  '“Não encontramos o seu país em nenhum dos nossos mapas. Mandamos corrigir os mapas. Pode demorar.”'];

// ==== A DECLARAÇÃO
MN.DECLARA = ['Você subiu {ban}, leu a folha em voz alta e esperou. {Q} perguntou se era para bater palma. Era.', 'A declaração foi lida às cinco e dez, {em}. Houve um minuto de silêncio, depois alguém perguntou o que ia ter no jantar. A primeira crise do país durou até as sete.', 'Você pendurou a bandeira {em} e mandou avisar o mundo. O mundo, representado {por q}, disse “que bonito” e perguntou quem ia lavar aquele lençol.', 'Você assinou a Constituição {em}. {Q} assinou como testemunha, com reservas. As reservas eram sobre a caneta, que não era sua.'];
})();
