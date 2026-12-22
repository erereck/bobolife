/* BoboLife — esportes: banco de lances das 12 modalidades. O motor está em js/sys/esportes.js; o resto dos textos, em esportes_cenas.js.
   L(modalidade, id, filtros, título, situação, [rótulo, risco 1-3, deu certo, deu errado, minijogo], ...)
   filtros (todos precisam valer): f m gênero · s sem deficiência · cad vis pro bra categoria do paradesporto (várias = qualquer uma)
     -cad -vis -pro -bra menos essa · e só na primeira fase · fim só na última · jov até 19 · vet a partir de 34 · nv adversário novato
     p100 pdis pmar provas do atletismo · ppis pabe piscina e águas abertas · par qualquer categoria do paradesporto
   minijogo: ['t' tempo certo | 'L' largada | 's' sequência | 'r' ritmo, título, instrução]
   Macros: <m|f> você e quem compete na sua categoria · {adv} {Adv} {dadv} {aadv} adversário com artigo ({v:ele|ela}) ·
     {A} parceiro ({A:o|a}) · {P} professor ({P:o|a}) */
'use strict';
(function () {
const B = window.B;
const D = B.obD = B.obD || {};
const LS = D.LANCES = [];
const L = (m, id, q, t, x, ...o) => LS.push({ m, id, q, t, x, o });

// =====================================================================
// JUDÔ
// =====================================================================
L('judo', 'jd_peg', 's', 'Briga de pegada', 'Faz quarenta segundos que vocês disputam a mesma gola. Quem vê de longe acha que é sobre a gola.',
  ['Aceitar a pegada ruim e entrar primeiro', 3, 'Você entrou com a manga errada e saiu com o golpe certo. As costas {dadv} fizeram o barulho que vale ponto.', 'Você atacou com a mão que tinha. A mão que faltava fez falta.'],
  ['Estourar a pegada e recomeçar', 1, 'Você arrancou a mão {dadv} da sua gola três vezes. Na quarta, veio um suspiro, e suspiro abre a guarda.', 'Você estourou tantas pegadas que o árbitro achou que era fuga. Punição.'],
  ['Fingir que quer a direita', 2, 'Você olhou para a direita, respirou para a direita e jogou para a esquerda.', '{Adv} já tinha visto esse filme, e no cinema.']);
L('judo', 'jd_shido', '', 'Duas punições', 'O placar mostra duas punições para você. A terceira acaba a luta sem ninguém cair.',
  ['Atacar sem parar até o fim', 2, 'Você atacou tanto que o árbitro precisou procurar defeito do outro lado. Achou dois.', 'Você atacou por atacar. O árbitro conhece a diferença e tem um gesto para ela.'],
  ['Um ataque só, o bom', 3, 'Você esperou, esperou e entrou. Valeu por todos os que não deu.', 'Você esperou o momento perfeito. Quem chegou antes foi a terceira punição.'],
  ['Puxar a luta para o chão', 1, 'No chão ninguém é punido por falta de vontade, e vontade você tinha.', 'Você levou a luta para o chão, e {adv} se sentiu em casa.']);
L('judo', 'jd_solo', '', 'Imobilização', 'Você está por cima, com o peito no rosto {dadv}. Faltam oito segundos para valer ponto, e a ponte começou.',
  ['Apertar e não pensar', 2, 'Foram os oito segundos mais longos do seu ano, e você contou todos em voz alta.', 'Aos sete, {adv} girou. Você abraçou o tatame com muita técnica.'],
  ['Baixar o quadril dois centímetros', 1, 'Dois centímetros. Foi como estacionar um caminhão.', 'Na troca sobrou um vão. {Adv} saiu por ele, com a faixa na cabeça.'],
  ['Largar e tentar a chave de braço', 3, 'O braço ficou, e dois tapinhas no tatame encerraram o assunto.', 'Você soltou o certo para buscar o bonito. Ficou sem os dois.']);
L('judo', 'jd_gold', '', 'Tempo extra', 'Quatro minutos não bastaram. Agora o primeiro ponto ganha, e as suas pernas pediram para falar com o gerente.',
  ['Golpe de sacrifício', 3, 'Você se jogou de costas e levou {adv} junto, por cima. Chegaram ao chão na ordem certa.', 'Você se jogou de costas. Foi só isso que aconteceu.'],
  ['Andar e fazer {v:ele|ela} andar', 1, 'Você passeou com {adv} pelo tatame até o cansaço {v:dele|dela} tropeçar primeiro.', 'Vocês andaram tanto que a arbitragem pediu providências. Sobrou para você.'],
  ['Varrer o pé no tempo do passo', 2, 'O pé {dadv} ia pisar. Você tirou o chão da conta.', 'Você varreu o ar, e o ar já estava limpo.', ['t', '🥋 Varrida', 'O pé só fica leve por um instante. Pare na hora do passo.']]);
L('judo', 'jd_faixa', '', 'A faixa desamarrou', 'O quimono abriu, a faixa caiu, e o árbitro mandou arrumar. São dez segundos de descanso que não estavam no contrato.',
  ['Dar o laço com toda a calma do mundo', 1, 'Você fez o nó mais caprichado da história do judô. Deu para respirar onze vezes.', 'O árbitro reparou no capricho e pediu menos, com um gesto que vale punição.'],
  ['Usar o tempo para ouvir {P}', 2, '{P} disse uma palavra só: ombro. Foi de ombro.', '{P} gritou três instruções ao mesmo tempo. Você fez a média das três.'],
  ['Amarrar em dois segundos e atacar no "valendo"', 3, 'O árbitro ainda estava falando e você já estava embaixo do centro de gravidade {dadv}.', 'O nó, feito às pressas, foi embora de novo. O golpe também.']);
L('judo', 'jd_canh', 's', 'Do avesso', '{Adv} luta com a esquerda. Tudo o que você treinou continua lá, só que no espelho.',
  ['Trocar a sua base também', 2, '<Dois canhotos, um|Duas canhotas, uma> de verdade. Caiu a de nascença.', 'Você trocou de lado e descobriu que o seu lado esquerdo nunca fez aula.'],
  ['Dominar a manga, e só a manga', 1, 'Sem a manga, o lado bom {dadv} virou enfeite.', 'Você dominou a manga. {Adv} usou todo o resto.'],
  ['Sumir por baixo, no golpe de ombro', 3, 'Você sumiu da frente e reapareceu embaixo. {Adv} teve tempo de conhecer o teto do ginásio.', 'Você entrou por baixo e ficou por baixo.']);
L('judo', 'jd_var', '', 'Revisão de vídeo', 'Caíram junt<os|as>. O placar deu o ponto para {adv}, o árbitro pôs o dedo no ouvido, e o ginásio inteiro virou perito em queda.',
  ['Voltar à posição de luta como se nada fosse', 2, 'O vídeo mostrou o seu cotovelo chegando depois. O ponto mudou de dono, e você já estava pront<o|a> para usar.', 'O vídeo confirmou o ponto. Você ficou em posição de luta por educação.'],
  ['Planejar a virada enquanto olham a tela', 1, 'O placar ficou como estava. Você já tinha os trinta segundos seguintes decorados.', 'Você montou um plano excelente e esqueceu a primeira parte.'],
  ['Comemorar, para ajudar o vídeo a decidir', 3, 'Não se sabe se influenciou. O ponto veio, e {P} fingiu não te conhecer por um minuto.', 'Decidiram o contrário. Agora existe um vídeo seu comemorando um ponto alheio.']);
L('judo', 'jd_contra', '', 'Vem com tudo', 'Um minuto para acabar, você na frente. {Adv} largou a tática e vem de corpo inteiro.',
  ['Esperar e contragolpear', 3, 'Você usou a pressa {dadv}. Nem precisou da sua.', 'Você esperou um pouco mais do que a física permite.'],
  ['Bloquear com o quadril', 1, 'Quadril baixo, cara de porta fechada. Bateram, bateram e cansaram.', 'O quadril segurou o primeiro ataque. Eram três.'],
  ['Atacar antes', 2, 'Ninguém espera que quem está ganhando ataque. {Adv} também não esperava.', 'Você estava na frente e foi buscar mais. Foi e não voltou com nada.']);
L('judo', 'jd_peso', 'e', 'Quatrocentos gramas', 'A balança mostrou quatrocentos gramas a mais. A pesagem fecha em uma hora.',
  ['Suar de três agasalhos', 1, 'Você deu voltas no ginásio embrulhad<o|a> como um pacote. Passou com vinte gramas de folga e uma fome de leão.', 'Os gramas foram embora e levaram as pernas junto.'],
  ['Cortar o cabelo', 2, 'Trinta gramas de cabelo, um xixi histórico e a meia fora. A balança aceitou.', 'O cabelo pesava doze gramas. Agora você tem o problema e a franja.'],
  ['Fechar o banheiro e ligar todos os chuveiros quentes', 3, 'O hotel ficou sem água quente, e você, sem os quatrocentos gramas.', 'Você bateu o peso e subiu no tatame da cor do azulejo.']);
L('judo', 'jd_quim', 'e', 'Quimono reprovado', 'O fiscal mediu a sua manga: faltam dois dedos. Você tem cinco minutos e um quimono emprestado, que tem história e cheiro.',
  ['Vestir e não respirar pelo nariz', 1, 'Largo no ombro, curto na perna. {Adv} não achou onde segurar e nem quis procurar muito.', 'Sobrava pano, e {adv} usou cada centímetro.'],
  ['Puxar a manga até passar', 2, 'Você puxou, o fiscal mediu de novo e a manga cresceu, por vergonha.', 'A manga passou. O ombro do quimono, não.'],
  ['Usar o cheiro a seu favor', 3, 'Na disputa de pegada, {adv} virou o rosto. Era o que você precisava.', '{Adv} também treina em academia de bairro. Nem sentiu.']);
L('judo', 'jd_borda', 's', 'Na beirada', 'Seu calcanhar está na borda do tatame. Pisar fora dá punição, e atrás de você só tem a mesa dos juízes.',
  ['Girar e trocar de lugar', 2, 'Meia volta de salão, e quem ficou na beirada foi {adv}.', 'Você girou para fora, com elegância e punição.'],
  ['Plantar o pé e aguentar', 1, '{Adv} empurrou um poste por vinte segundos.', 'Você plantou o pé. Faltou regar.'],
  ['Atacar para dentro, num pé só', 3, 'Num pé só, em cima da linha, você mandou {adv} para o meio do tatame. A mesa inteira levantou a cabeça.', 'Um pé era pouco pé.']);
L('judo', 'jd_vis1', 'vis', 'Pegada pronta', 'Na sua categoria a luta já começa com as pegadas feitas. O árbitro pôs a sua mão na gola {dadv} e deu dois passos para trás. Agora é escutar.',
  ['Esperar o primeiro passo', 1, 'O peso {dadv} foi para o pé direito, e a gola te contou.', 'Você esperou um passo. Vieram dois, e o segundo era rasteira.'],
  ['Atacar no "valendo"', 3, 'A voz do árbitro ainda estava no ar quando as costas {dadv} chegaram ao chão.', 'Você entrou no primeiro som. {Adv} estava esperando por você dentro dele.'],
  ['Puxar para perto e ouvir a respiração', 2, 'Respiração curta é cansaço. Você apertou até ela ficar mais curta.', 'Você prestou tanta atenção na respiração que esqueceu o quadril.']);
L('judo', 'jd_vis2', 'vis', 'Barulho demais', 'A torcida bate os pés e você perdeu o som do tatame. Sobrou o que a mão na gola conta.',
  ['Confiar só na mão', 2, 'Pela gola você soube do ombro, do quadril e das intenções.', 'A mão avisou. O pé estava em outra reunião.'],
  ['Levar para o chão, onde ninguém grita', 1, 'No solo a arquibancada some. Você imobilizou {adv} num silêncio ótimo.', 'No chão {adv} também escuta melhor.'],
  ['Levantar o braço e pedir silêncio', 3, 'O ginásio inteiro calou. Você ouviu o pé {dadv} sair do lugar, e foi o último som que importou.', 'Você levantou o braço para pedir silêncio e {adv} entendeu como convite.']);

// =====================================================================
// BOXE
// =====================================================================
L('boxe', 'bx_corda', '-cad', 'Nas cordas', 'Você está encostad<o|a> nas cordas, e {adv} descobriu que o seu fígado existe.',
  ['Girar e sair', 1, 'Você saiu pela porta dos fundos. {Adv} ainda bateu duas vezes na corda.', 'Você girou para o lado da luva.'],
  ['Fechar tudo e deixar cansar', 2, 'Bateu em braço, cotovelo e luva por trinta segundos. Depois faltou gasolina, e o tanque cheio era o seu.', 'Você fechou tudo, menos a costela.'],
  ['Soltar um cruzado no meio da sequência', 3, 'No meio de oito socos {dadv} coube um seu. É o que passa na reprise.', 'Você pagou para ver, e veio o troco.']);
L('boxe', 'bx_conta', '-cad', 'Contagem', 'Você não viu o soco. Viu as luzes, o teto e um senhor de gravata-borboleta contando até oito.',
  ['Levantar no oito e abraçar', 1, 'Você abraçou {adv} como quem encontra parente na rodoviária. A tontura passou e a luta voltou.', 'O abraço saiu tarde. As pernas ainda estavam no quatro.'],
  ['Levantar no três, para mostrar que está bem', 2, 'Você levantou sorrindo. O protetor caiu, mas a ideia passou.', 'Você mostrou que estava bem para o lado errado do ringue.'],
  ['Esperar {adv} vir acabar e soltar a direita', 3, '{Adv} veio de guarda aberta buscar o fim. Achou.', '{Adv} veio buscar o fim, e veio de guarda fechada.']);
L('boxe', 'bx_juiz', '', 'Cinco juízes', 'Último assalto. Pelas contas do canto, dois juízes estão com você, dois com {adv}, e o quinto está limpando os óculos.',
  ['Volume: bater, bater e bater', 2, 'Noventa socos em três minutos. O quinto juiz precisou dos óculos e de um lápis novo.', 'Foram noventa socos. O ar ficou com cinquenta.'],
  ['Jab limpo, de longe', 1, 'Um jab por vez, com letra de forma. Até quem não entende anotou.', 'Saiu bonito, limpo e pouco.'],
  ['Buscar o nocaute', 3, 'A direita entrou aos dois minutos e meio. Ninguém precisou fazer conta.', 'Você procurou o nocaute por três minutos e achou só o caminho.']);
L('boxe', 'bx_banco', '-cad', 'O banquinho', 'Sessenta segundos no banquinho. {P} tem uma esponja, um pote de vaselina e uma coisa para te dizer.',
  ['Pedir a verdade', 2, '"Está perdendo. A guarda {v:dele|dela} cai quando respira." Era só isso, e bastou.', 'A verdade pesou mais que a luva.'],
  ['Pedir água e silêncio', 1, 'Água, silêncio, esponja na nuca. Você voltou com pernas de doze anos.', 'No silêncio você ouviu o próprio joelho.'],
  ['Avisar que agora é tudo ou nada', 3, '{P} tirou a mão do seu ombro, que é como {P:ele|ela} diz sim. Você entrou trocando e saiu ganhando a troca.', '{P} disse que sim. O queixo {dadv} disse que não.']);
L('boxe', 'bx_clinch', '-cad', 'Abraço', '{Adv} te abraça toda vez que você encosta. O público começou a vaiar, e está do seu lado.',
  ['Bater curto, por dentro do abraço', 2, 'Três ganchos do tamanho de um palmo. O abraço perdeu a graça.', 'O juiz viu os três ganchos e achou que o errado era você.'],
  ['Empurrar com o ombro e dar meio passo', 1, 'Meio passo atrás, e o abraço seguinte pegou só vento.', 'Meio passo atrás era exatamente onde {v:ele|ela} queria você.'],
  ['Esperar o juiz separar e bater no "valendo"', 3, 'O juiz disse "valendo" e a sua luva já estava a caminho.', 'Você bateu no "va". Descontaram um ponto.']);
L('boxe', 'bx_prot', '', 'O protetor voou', 'O seu protetor de boca voou e caiu no colo de um jornalista, que está escrevendo sobre isso.',
  ['Avisar o juiz', 1, 'Lavaram o protetor, você respirou vinte segundos e voltou nov<o|a>.', 'O juiz só parou depois do golpe seguinte.'],
  ['Lutar de boca fechada', 2, 'De boca fechada você ficou com cara de quem sabe de alguma coisa. {Adv} recuou por precaução.', 'De boca fechada falta ar, e ar era o seu plano.'],
  ['Atacar antes que alguém perceba', 3, 'Todo mundo procurava o protetor. Você achou o queixo.', 'Todo mundo procurava o protetor, menos {adv}.']);
L('boxe', 'bx_prov', '', 'O queixo oferecido', '{Adv} baixou os braços, esticou o queixo e sorriu para a câmera.',
  ['Aceitar o convite', 3, 'O sorriso ficou na câmera. O resto foi para a lona.', 'Era um convite com letra miúda.'],
  ['Bater no corpo, que não estava sorrindo', 2, 'Queixo é isca. Você foi na barriga, e o sorriso murchou de baixo para cima.', 'A barriga {dadv} também estava esperando.'],
  ['Baixar os braços também e esperar', 1, '<Os dois|As duas> de braços baixos, no meio do ringue, feito fila de banco. Quem perdeu a paciência primeiro foi {v:ele|ela}.', 'Você baixou os braços um segundo depois {v:dele|dela}. Era o segundo que importava.']);
L('boxe', 'bx_enc', 'e', 'A encarada', 'Encarada para as câmeras. {Adv} chega tão perto que dá para saber o almoço.',
  ['Não piscar', 2, 'Quarenta segundos sem piscar. No ringue, {adv} ainda evitava os seus olhos.', 'Você não piscou e entrou no ringue com o olho seco e irritado.'],
  ['Sorrir como quem recebe visita', 1, 'Ninguém treina contra simpatia. {Adv} passou a noite pensando nisso.', 'O sorriso saiu na foto. O primeiro soco também.'],
  ['Perguntar se aquilo era moqueca', 3, 'Era. {Adv} riu, a raiva foi embora e, com ela, o plano de luta.', '{Adv} se ofendeu em três idiomas e trouxe a ofensa para o ringue.']);
L('boxe', 'bx_corte', '', 'Supercílio', 'Um corte no supercílio. O médico olha, pensa e aperta. Enquanto ele pensa, a luta não é de ninguém.',
  ['Dizer que nem está doendo', 1, 'O médico não acreditou, mas gostou do tom. Mais um assalto, só mais um.', 'O médico deixou. O corte, não.'],
  ['Guardar o lado do corte e lutar com o outro', 2, 'Você lutou de perfil, feito moeda. Funcionou.', '{Adv} passou o assalto inteiro procurando o outro lado da moeda.'],
  ['Resolver em um minuto, antes que piore', 3, 'Você tinha um minuto e usou quarenta segundos.', 'A pressa abriu o corte e a guarda.']);
L('boxe', 'bx_cad1', 'cad', 'A um braço de distância', 'Na sua categoria as duas cadeiras ficam presas no chão, a um braço de distância. Ninguém tem para onde fugir, nem {adv}.',
  ['Trabalhar o tronco: inclinar e bater', 2, 'Você inclinou, o soco passou por cima da orelha, e o seu passou por dentro da guarda.', 'Você inclinou na mesma direção da luva.'],
  ['Guarda alta e paciência', 1, 'Você deixou {adv} bater em cotovelo por um minuto. Cotovelo ganha.', 'A paciência durou menos que os braços {dadv}.'],
  ['Trocar soco por soco', 3, 'Doze seus, onze {v:dele|dela}. O décimo segundo fez toda a diferença.', 'Doze {v:dele|dela}, onze seus. A matemática não ajudou.']);
L('boxe', 'bx_cad2', 'cad', 'O freio', 'No aquecimento você notou que a trava da roda esquerda está com folga. No primeiro soco forte, a cadeira vai balançar.',
  ['Pedir a troca da trava', 1, 'Vieram dois mecânicos, uma chave e um pedido de desculpas. A cadeira virou rocha.', 'Trocaram a trava errada, com muita boa vontade.'],
  ['Compensar no abdome', 2, 'Você lutou como quem segura um ônibus pela alça. Ninguém percebeu.', 'O abdome aguentou dois assaltos. Eram três.'],
  ['Usar o balanço para esquivar', 3, 'A cadeira balançava, os socos {dadv} passavam, e você parecia estar dançando.', 'O balanço te levou direto para o encontro que você queria evitar.']);
L('boxe', 'bx_pro', 'pro', 'A base diferente', 'A perna da prótese vai na frente, e ninguém acerta o tempo dela. Nem você, nos primeiros anos.',
  ['Pivotar em cima dela', 2, 'O metal firmou no chão, o corpo girou, e o soco saiu com o peso inteiro.', 'O encaixe girou um pouco depois de você.'],
  ['Encurtar a distância', 1, 'De perto, perna é detalhe. Você trabalhou por dentro o assalto todo.', 'De perto, {adv} também sabia trabalhar.'],
  ['Fingir que a perna falhou', 3, 'Você bambeou, {adv} correu para aproveitar e encontrou a sua direita no caminho.', 'Você fingiu tão bem que o juiz abriu contagem.']);

// =====================================================================
// TÊNIS DE MESA
// =====================================================================
L('mesa', 'ms_dez', '', 'Dez a dez', 'Último set, dez a dez. Precisa abrir dois pontos, e a bolinha pesa menos que uma moeda.',
  ['Saque curto, com efeito mentiroso', 3, 'O seu punho disse uma coisa e a bola fez outra. {Adv} acreditou no punho.', 'O efeito mentiu para você também.'],
  ['Devolver tudo até alguém errar', 1, 'Trinta e uma devoluções. Na trigésima segunda quem errou foi {adv}.', 'Alguém errou. Foi bem na sua vez.'],
  ['Atacar a primeira bola', 2, 'A primeira bola veio um dedo alta. Um dedo é um convite.', 'A primeira bola não veio alta. Você atacou mesmo assim, por convicção.']);
L('mesa', 'ms_casq', '', 'Casquinha', 'A bola {dadv} raspou na quina da mesa e mudou de ideia. {v:Ele|Ela} levantou a mão pedindo desculpa, como manda a etiqueta. Por dentro, fez uma festa.',
  ['Aceitar a desculpa e seguir', 1, 'Você acenou com a cabeça e ganhou os três pontos seguintes, sem desculpa nenhuma.', 'Você aceitou a desculpa. O ponto não voltou.'],
  ['Mudar o ritmo do jogo', 2, 'Você passou a sacar devagar, como quem procura a chave de casa. {Adv} perdeu o compasso.', 'Você mudou o ritmo do seu jogo. O {v:dele|dela} continuou ótimo.'],
  ['Devolver uma igualzinha', 3, 'Isso não se treina. A sua também pegou na quina, e você levantou a mão com a mesma sinceridade.', 'Você mirou na quina. A quina fica a um centímetro do lado de fora.']);
L('mesa', 'ms_toalha', '', 'A toalha', 'A cada seis pontos pode usar a toalha. Você não está suad<o|a>. Está precisando pensar.',
  ['Enxugar cada dedo', 1, 'Dez dedos, dez pensamentos. O nono era bom.', 'Dez dedos enxutos e nenhuma ideia.'],
  ['Sentir a borracha da raquete e decidir o próximo saque', 2, 'Você voltou com três saques prontos. Usou dois e guardou o terceiro para o orgulho.', 'Os três saques prontos eram o mesmo saque.'],
  ['Enxugar a mesa bem devagar, do lado {dadv}', 3, '{Adv} esperou, esfriou e errou os dois pontos seguintes. A mesa ficou um brinco.', 'O árbitro mostrou um cartão que você nem sabia que existia nesse esporte.']);
L('mesa', 'ms_pino', '', 'Borracha esquisita', '{Adv} usa uma borracha cheia de pininhos. A bola volta com o efeito que você mandou, só que contra você.',
  ['Mandar bola sem efeito nenhum', 1, 'Bola lisa, sem tempero. Os pininhos não tinham o que devolver.', 'Bola sem efeito é bola parada. {Adv} agradeceu e bateu.'],
  ['Atacar no lado que não tem pino', 2, 'Você passou o jogo inteiro batendo na metade certa da raquete. {Adv} girava o cabo atrás de sossego.', '{Adv} virou a raquete na mão antes de a bola chegar. Truque antigo.'],
  ['Mandar mais efeito ainda e ver quem se perde', 3, 'A bola foi e voltou tantas vezes torta que uma hora endireitou, e endireitou a seu favor.', 'Você se perdeu primeiro.']);
L('mesa', 'ms_saque', '', 'O saque', '{Adv} esconde o contato com o antebraço. Você não sabe se a bola vem girando para cima, para baixo ou para a semana que vem.',
  ['Ler o punho e esquecer a bola', 2, 'O punho {dadv} tem sotaque. Você entendeu na terceira.', 'Você leu o punho perfeitamente. Quem sacou foi o cotovelo.'],
  ['Devolver curto e reto', 1, 'Curtinha, sem graça, em cima da rede. {Adv} detestou.', 'Curta, reta e alta. Duas dessas eram boas.'],
  ['Atacar no chute', 3, 'Você decidiu antes de a bola sair da mão {dadv}. Acertou, e fez cara de quem leu.', 'Você decidiu antes de a bola sair. A bola decidiu depois.']);
L('mesa', 'ms_rali', '-cad', 'Quarenta trocas', 'Vocês estão a três metros da mesa, trocando pancadas. O público parou de respirar para não atrapalhar.',
  ['Aguentar mais uma', 1, 'Mais uma. Mais uma. Mais uma. {Adv} parou para enxergar a bola e era tarde.', 'Faltou só mais uma.'],
  ['Encurtar de repente', 3, 'Depois de quarenta pancadas, um toquinho atrás da rede. {Adv} chegou a tempo de ver o segundo quique.', 'O toquinho morreu do seu lado. O ginásio fez "aaah", e era um "aaah" de enterro.'],
  ['Abrir o ângulo', 2, 'Você achou uma diagonal que não estava na planta da mesa.', 'A diagonal existia. A mesa acabava antes.', ['r', '🏓 Rali', 'Bata no tempo certo e não deixe a bola morrer.']]);
L('mesa', 'ms_ar', '', 'O ar-condicionado', 'O vento do ar-condicionado empurra a bola uns dois dedos para a esquerda. O regulamento finge que não.',
  ['Mirar dois dedos para a direita', 1, 'Dois dedos. O vento assinou embaixo de todas as suas bolas.', 'Desligaram o ar no meio do set. Ninguém avisou os seus dois dedos.'],
  ['Escolher esse lado da mesa e ficar quiet<o|a>', 2, '{Adv} levou o set inteiro para entender. Você só fez cara de brisa.', '{Adv} percebeu no primeiro ponto e pediu para trocar de mesa.'],
  ['Mandar bola alta e deixar o vento trabalhar', 3, 'A bola subiu, pensou no assunto e caiu na linha. Você e o ar-condicionado se entenderam.', 'A bola subiu, e {adv} teve tempo de escolher o canto e a cor da comemoração.']);
L('mesa', 'ms_tempo', '', 'Um minuto', '{P} pediu tempo. Tem um minuto, uma prancheta e o hálito de três cafés.',
  ['Escutar', 1, '"Saca no meio. Só isso." Você sacou no meio até {adv} pedir tempo também.', '{P} falou por cinquenta e oito segundos. Sobrou o "boa sorte".'],
  ['Contar uma piada para {P}', 3, '{P} riu, você riu, e {adv} passou o set achando que era d{v:ele|ela}.', '{P} não riu. Um minuto é muito tempo.'],
  ['Fechar os olhos e repetir o último ponto', 2, 'Você viu o erro em câmera lenta. Era o pé. Sempre é o pé.', 'Você repetiu o último ponto tantas vezes que perdeu ele de novo.']);
L('mesa', 'ms_vet', 'vet nv -cad', 'A outra geração', 'Do outro lado está alguém que nasceu depois da sua primeira raquete. {Adv} te cumprimentou com "é uma honra", que é um jeito bonito de dizer idade.',
  ['Pôr a bola onde não precise correr', 1, 'Você mal saiu do lugar. {Adv} fez três quilômetros em volta da mesma mesa.', 'Você quase não correu. Era para ter corrido um pouco.'],
  ['Usar um saque que saiu de moda', 2, 'Esse saque sumiu dos vídeos há vinte anos. {Adv} olhou para a bola como quem vê um controle remoto a pilha.', 'O treinador {dadv} é da sua época. Tinha avisado.'],
  ['Aceitar a correria', 3, 'Você correu como em outra década. No fim {adv} pediu o segredo, e o segredo é uma pomada.', 'Você correu um set como antigamente. Os outros foram de hoje mesmo.']);
L('mesa', 'ms_cad', 'cad', 'Bola curta', 'Na cadeira o ponto mora perto da rede. {Adv} acabou de deixar uma bolinha a um palmo dela, e o seu braço tem o tamanho que tem.',
  ['Apoiar a mão livre na mesa e esticar', 2, 'Você esticou até onde o ombro lembra que existe, e tocou de volta, mais curta ainda.', 'Você chegou na bola um instante depois de ela desistir.'],
  ['Avançar a roda antes do saque', 1, 'Meia volta de roda para a frente. A bola curta seguinte já era sua.', 'Você avançou, e a bola longa passou por cima com calma.'],
  ['Atacar de baixo para cima, com efeito', 3, 'A bola subiu girando, caiu do outro lado e voltou sozinha para a rede. {Adv} ficou olhando, e com razão.', 'O efeito saiu tão bom que a bola voltou para você.']);
L('mesa', 'ms_bra', 'bra', 'O saque do antebraço', 'Você lança a bola do próprio antebraço. O árbitro mede a altura com os olhos e, às vezes, com má vontade.',
  ['Lançar mais alto, para não ter dúvida', 1, 'Trinta centímetros de sobra. O árbitro guardou a má vontade, e o saque entrou.', 'Tão alto que deu tempo de {adv} ler o efeito, a marca e o preço.'],
  ['Lançar igual a sempre e sacar mais rápido', 2, 'Quando {adv} terminou de reparar no antebraço, a bola já tinha passado.', 'O árbitro mandou voltar. Duas vezes.'],
  ['Fazer uma pausa com a bola parada no braço', 3, 'A bola ficou ali, equilibrada, por dois segundos. O ginásio inteiro inclinou a cabeça, {adv} também, e aí você sacou.', 'A bola ficou ali, equilibrada, e depois caiu sozinha.']);

// =====================================================================
// XADREZ
// =====================================================================
L('xadrez', 'xd_tempo', '', 'Apuro de tempo', 'Você tem quarenta segundos para oito lances. {Adv} tem onze minutos e um café.',
  ['Jogar no instinto', 3, 'Oito lances em trinta e seis segundos. O computador aprovou sete e ficou com vergonha de reprovar o oitavo.', 'O instinto escolheu bem as casas e mal a ordem.'],
  ['Trocar tudo o que der', 1, 'Sobraram seis peças no tabuleiro. Com seis peças até o relógio fica mais calmo.', 'Você trocou tudo, inclusive a vantagem.'],
  ['Fazer a ameaça mais feia do tabuleiro', 2, 'Era feia e nem funcionava. {Adv} gastou nove minutos descobrindo.', '{Adv} olhou a ameaça, tomou o café e comeu o seu cavalo.']);
L('xadrez', 'xd_empate', '', 'Oferta de empate', '{Adv} ofereceu empate sem olhar para o relógio. Só não olha para o relógio quem está pensando nele.',
  ['Recusar com educação', 2, 'Você disse "agradeço" e jogou. Doze lances depois quem queria empate era o rei {dadv}.', 'Você recusou o empate e recebeu coisa pior.'],
  ['Pensar vinte minutos e depois recusar', 1, 'Em vinte minutos {adv} se convenceu de que você sabia de alguma coisa. Agora você sabia.', 'Em vinte minutos você achou o lance que perdia, e gostou dele.'],
  ['Responder sacrificando a torre', 3, 'A torre caiu na frente do rei {dadv}. A mão estendida voltou para o bolso.', 'Era uma boa torre.']);
L('xadrez', 'xd_prep', '', 'Lance quatorze', 'Lance quatorze, e tudo isso estava no seu caderno. O problema é que {adv} também está jogando rápido demais.',
  ['Sair do caderno agora', 2, 'Você fez um lance de quem se enganou. {Adv} parou, cruzou os braços e ficou sozinh{v:o|a} com o tabuleiro.', 'Você saiu do caderno e caiu num que era {v:dele|dela}.'],
  ['Confiar no caderno até o fim', 1, 'No lance vinte e três acabou o caderno {dadv}. O seu ia até o vinte e seis.', 'No lance vinte acabou o seu caderno. O {v:dele|dela} tinha índice.'],
  ['Jogar a novidade que {P} chamou de "horrível"', 3, 'Era horrível e nunca tinha sido jogada, por isso não havia resposta pronta. {P} saiu para tomar ar.', '{P} tinha razão. Vai mencionar isso durante anos.']);
L('xadrez', 'xd_dama', '', 'A dama', 'Dá para entregar a dama. Se você calculou certo, é mate em seis. Se calculou errado, é uma dama.',
  ['Entregar', 3, '{Adv} pegou a dama com dois dedos, como quem pega um rato. Seis lances depois, entendeu o rato.', 'No quarto lance o rei {dadv} tinha uma saída que você jurava ter fechado.', ['s', '♟️ Mate em seis', 'Repita a sequência. Você já viu esses lances na sua cabeça.']],
  ['Conferir tudo mais uma vez', 1, 'Você conferiu e achou uma linha mais curta, sem gastar a dama. {Adv} parecia até decepcionad{v:o|a}.', 'Você conferiu até perder a coragem e a chance.'],
  ['Guardar a dama e apertar aos poucos', 2, 'Você apertou como quem fecha uma mala. Uma hora, fechou.', 'Você apertou devagar. {Adv} respirou mais devagar ainda.']);
L('xadrez', 'xd_final', '', 'Final de torres', 'Torre e peão contra torre. O livro diz que é empate. O livro nunca ficou seis horas sentado.',
  ['Dar xeque até cansar', 1, 'Vinte e nove xeques. No trigésimo o rei {dadv} foi para o lado errado, de tédio.', 'Vinte e nove xeques, todos muito bem respondidos.'],
  ['Andar com o rei, sem pressa', 2, 'O seu rei atravessou o tabuleiro a pé e chegou na hora do jantar. Era o que o peão esperava.', 'O seu rei saiu para passear e o peão ficou sozinho em casa.'],
  ['Largar o peão por um truque', 3, 'O truque tem duzentos anos. {Adv} tinha dormido nessa aula.', 'O truque tem duzentos anos. {Adv} também tinha o livro.']);
L('xadrez', 'xd_tosse', '', 'A tosse', '{Adv} tosse toda vez que você segura uma peça. Pode ser gripe. É uma gripe muito bem informada.',
  ['Chamar o árbitro', 1, 'O árbitro ficou em pé do lado da mesa, e a gripe sarou na hora.', 'O árbitro ofereceu uma bala {aadv}. A tosse voltou com hortelã.'],
  ['Segurar peças que não vai mexer', 2, 'Você pegou o cavalo no pensamento, tossiram, e você soube qual era a peça certa.', 'Você testou tantas tosses que perdeu dezoito minutos.'],
  ['Tossir também', 3, 'Vocês tossiram um para o outro até o salão inteiro olhar. {Adv} errou de vergonha.', 'Agora você está com dor de garganta e um peão a menos.']);
L('xadrez', 'xd_toque', '', 'Peça tocada', 'Você encostou no bispo sem querer. Peça tocada é peça jogada, e o bispo não tinha planos para hoje.',
  ['Jogar o bispo com cara de quem já ia jogar', 2, 'O lance parecia profundo. {Adv} procurou a ideia por meia hora, e você também.', 'A cara ficou ótima. O lance, não.'],
  ['Procurar a melhor casa para o acidente', 1, 'Havia uma casa decente lá no fundo. O bispo virou a melhor peça do tabuleiro, por engano.', 'A melhor casa para o acidente era outro acidente.'],
  ['Transformar em ataque', 3, 'Se o bispo ia, ia todo mundo. {Adv} nunca soube que começou num esbarrão.', 'Foi todo mundo, e ninguém voltou.']);
L('xadrez', 'xd_fome', '', 'Quinta hora', 'Quinta hora de partida. Você tem uma banana, meia garrafa de água e um bispo a mais.',
  ['Comer a banana olhando para {v:ele|ela}', 2, 'Você descascou devagar. {Adv}, que esqueceu o lanche, errou no pedaço final.', 'A banana estava verde. A posição também azedou.'],
  ['{cad:Levantar e andar|Dar uma volta} pelo salão', 1, 'Na volta, o tabuleiro parecia outro. Em pé dá para ver melhor quem está mal.', 'Você {cad:andou, voltou e sentou|deu a volta e parou} na mesa errada. Voltou com menos tempo e mais vergonha.'],
  ['Jogar rápido, para acabar antes da fome', 3, 'Doze lances em quatro minutos. A fome joga bem.', 'A fome jogou por você e entregou o bispo.']);
L('xadrez', 'xd_aber', '', 'Abertura esquisita', '{Adv} começou com o peão da ponta. Ou não sabe nada, ou sabe demais.',
  ['Ocupar o centro e ficar na sua', 1, 'Você jogou xadrez de livro infantil: centro, cavalos, roque. O peão da ponta ficou lá, sozinho, pensando na vida.', 'Você ocupou o centro. {Adv} deu a volta.'],
  ['Copiar todos os lances {dadv}', 3, 'No nono lance {adv} percebeu que estava jogando contra um espelho e ficou sem graça de atacar a si mesm{v:o|a}.', 'Quem copia chega sempre um lance depois. Foi por um lance.'],
  ['Atacar esse peão imediatamente', 2, 'Era só um peão mal colocado. Às vezes o mistério não existe.', 'O peão era a porta. Você entrou, e ela fechou.']);
L('xadrez', 'xd_kid', 'vet nv', 'Os pés não alcançam o chão', 'Do outro lado está {adv}, com onze anos, um suco de caixinha e os pés balançando a um palmo do chão. É de quem o salão inteiro tem medo.',
  ['Levar a sério', 2, 'Você jogou a melhor partida do ano contra alguém que cochila à tarde. Apertaram as mãos. A {v:dele|dela} estava grudenta.', 'Vinte e seis lances. No fim perguntaram se você queria o resto do suco.'],
  ['Prolongar até a hora de dormir', 1, 'Às nove e meia veio o primeiro bocejo. Às nove e quarenta, o primeiro erro.', 'Às nove e meia quem bocejou foi você.'],
  ['Jogar algo tão velho que não está no computador', 3, 'Era uma linha do tempo do seu {P}. {Adv} olhou para as peças como quem vê um pen drive.', '"Meu avô joga isso", disse {adv}, e refutou.']);
L('xadrez', 'xd_vis', 'vis', 'Dois tabuleiros', 'O seu tabuleiro é de encaixe, e você lê a posição com os dedos. Os lances são ditos em voz alta. {Adv} acabou de dizer um que não faz sentido.',
  ['Passar a mão pela posição inteira de novo', 1, 'Os dedos acharam antes de você: a torre {dadv} ficou sem defesa.', 'Você releu a posição inteira. O relógio leu junto.'],
  ['Repetir o lance {v:dele|dela} em voz alta, com tom de pergunta', 3, '"Dama... g4?" O salão prendeu o riso. {Adv} olhou de novo e ficou com a orelha vermelha.', '"Dama g4?" Era g4 mesmo, e era ótimo.'],
  ['Responder de memória, sem encostar em nada', 2, 'Você disse o lance olhando para o nada, e o nada concordou.', 'De memória, o peão estava uma casa mais para o lado.']);
L('xadrez', 'xd_mao', '', 'O aperto de mão', 'Antes da partida {adv} apertou a sua mão e segurou três segundos a mais. É pouco, mas foram três segundos inteiros.',
  ['Segurar quatro', 3, 'No quarto segundo <os dois|as duas> riram. No tabuleiro só <um|uma> continuou rindo.', 'No quarto segundo {adv} apertou mais forte. Você jogou o começo com a mão dormente.'],
  ['Pensar no primeiro lance durante o aperto', 1, 'Quando soltaram, você já estava no lance dez.', 'Você estava no lance dez de uma partida que não aconteceu.'],
  ['Desejar boa sorte, olhando para o rei {dadv}', 2, 'A frase era gentil. O olhar foi interpretado até o meio-jogo.', '{Adv} agradeceu e usou a sorte.']);

// =====================================================================
// VÔLEI (par = vôlei sentado)
// =====================================================================
L('volei', 'vl_saque', '', 'Quatorze a quatorze', 'Tie-break, quatorze a quatorze, e o saque é seu. Doze mil pessoas ficaram quietas para ajudar. Não está ajudando.',
  ['Soltar o braço', 3, 'A bola saiu com raiva e pegou na linha. O juiz de linha apontou para baixo, e você olhou três vezes para ter certeza.', 'A bola foi embora com a raiva toda. Um repórter devolveu.'],
  ['Saque flutuante, no meio de duas pessoas', 2, 'As duas olharam uma para a outra. A bola caiu no meio da conversa.', 'As duas se olharam, uma delas falou "minha", e era mesmo.'],
  ['Só pôr em jogo', 1, 'Foi um saque de aula de educação física. O bloqueio resolveu o resto.', 'Foi um saque gentil. Do outro lado não retribuíram.']);
L('volei', 'vl_bloq', 's', 'Bloqueio triplo', 'Você subiu para atacar e encontrou seis mãos. Dá para contar os dedos.',
  ['Explorar a mão de fora', 2, 'A bola bateu no dedo mindinho {dadv} e foi parar na fila de credenciamento. Ponto seu.', 'A mão de fora saiu da frente na última hora. Educação é um perigo.'],
  ['Largadinha por cima', 1, 'Seis mãos lá em cima e a bola passando devagar, feito vizinha curiosa.', '<O|A> líbero de lá já estava deitad<o|a> no lugar, esperando.'],
  ['Bater no meio das mãos', 3, 'Abriu um buraco onde não tinha buraco. {Adv} ficou olhando para a própria mão.', 'A bola voltou mais rápido do que foi, e passou por você com licença.']);
L('volei', 'vl_mao', '', 'A mão levantada', 'Todo mundo no ginásio sabe que a bola vai para você. A arquibancada, o bloqueio, a moça da pipoca.',
  ['Pedir assim mesmo', 3, 'Veio para você, passou por três e caiu. A moça da pipoca comemorou.', 'Veio para você. Veio para o bloqueio também.'],
  ['Pedir gritando e não ir', 2, 'Três marcaram o seu grito. A bola saiu do outro lado, sozinha, e fez o ponto por vocês.', 'Você gritou tão bem que <o levantador|a levantadora> acreditou.'],
  ['Pedir com o olho, bola rápida', 1, 'Foi tão rápida que a câmera perdeu. O placar viu.', 'O olho pediu uma coisa e a mão entendeu outra.']);
L('volei', 'vl_def', '', 'Bola perdida', 'A bola resvalou no bloqueio e foi embora em direção à mesa da imprensa. Ninguém vai buscar uma bola dessas.',
  ['Ir buscar', 3, 'Você passou por cima de uma mesa, dois computadores e um café. A bola voltou. O café, não.', 'Você chegou na bola e na mesa ao mesmo tempo.'],
  ['Esticar o pé', 2, 'Um pé, um desvio, uma bola de volta. Vão chamar de sorte, e você vai deixar.', 'O pé chegou. A bola foi para um camarote.'],
  ['Deixar e cobrar mais bloqueio', 1, 'Vocês perderam aquele e bloquearam os dois seguintes. {P} fez um gesto com a prancheta que era amor.', 'O bloqueio ouviu a cobrança e ficou magoado.']);
L('volei', 'vl_video', '', 'Pedido de vídeo', 'O juiz viu um toque seu na rede. Você sentiu alguma coisa na manga. Pode ter sido a rede, pode ter sido a vida.',
  ['Pedir o vídeo olhando para {P}', 2, 'No telão, a rede balança com o vento do ar-condicionado. O ginásio inteiro pediu desculpa para você.', 'No telão, a sua manga abraça a rede em quatro ângulos.'],
  ['Admitir o toque', 1, 'O juiz acenou. No lance seguinte, um duvidoso, ele lembrou de você.', 'Você admitiu. O juiz nem tinha marcado aquele, tinha marcado outro.'],
  ['Pedir o vídeo de um lance anterior, só para esfriar', 3, 'Não havia lance anterior nenhum. A procura durou dois minutos, e o saque {dadv} esfriou.', 'Descobriram um segundo erro seu.']);
L('volei', 'vl_rodizio', '', 'Quem está onde', 'Vocês se embolaram no rodízio. Tem alguém na posição errada, e todo mundo desconfia que é você.',
  ['Trocar de lugar com cara de tática', 3, 'O outro time achou que era jogada ensaiada e marcou o lado vazio.', 'O juiz conhece a cara de tática. Ponto para lá.'],
  ['Perguntar em voz alta', 1, 'Três pessoas responderam junto, e deu certo por maioria.', 'Três pessoas responderam junto, cada uma uma coisa.'],
  ['Ficar parad<o|a> e apontar para outra pessoa', 2, 'Era ela mesma. Você ganhou fama de líder.', 'Era você.']);
L('volei', 'vl_tempo', '', 'Prancheta', '{P} pediu tempo e desenhou uma jogada. São onze setas, dois círculos e uma coisa que talvez seja um peixe.',
  ['Dizer que entendeu', 3, 'Você inventou uma jogada na hora. {P} contou para todo mundo que era o peixe.', 'Cada um tinha entendido um desenho diferente. A bola caiu no meio de todo mundo.'],
  ['Pedir para explicar o peixe', 1, 'Era o bloqueio {dadv}. Depois que você viu, não dava mais para desver, e foi por baixo dele.', 'A explicação do peixe gastou o tempo inteiro.'],
  ['Olhar para <os outros|as outras> e combinar outra coisa', 2, 'Vocês combinaram com a sobrancelha. {P} comemorou como se fosse {P:dele|dela}.', 'A sobrancelha disse esquerda. <O seu levantador|A sua levantadora> é canhot<o|a>.']);
L('volei', 'vl_alvo', '', 'Em quem sacar', '{Adv} errou a última recepção e está ajeitando a joelheira que não saiu do lugar.',
  ['Sacar em cima {dadv}', 2, 'Errou de novo. A joelheira continua ótima.', 'Era teatro. O passe saiu na mão.'],
  ['Sacar em quem não errou nada até agora', 3, 'Quem não errou nada estava pensando nisso. Errou.', 'Quem não errou nada continuou assim.'],
  ['Sacar curto, no pé da rede', 1, 'A bola passou raspando e morreu ali. <Dois mergulharam e um|Duas mergulharam e uma> levou a rede no cabelo.', 'Tão curto que ficou do seu lado.']);
L('volei', 'vl_canhao', '', 'Vem pancada', '{Adv} vai sacar. Os últimos dois saques derrubaram uma garrafa d\'água que estava fora da quadra.',
  ['Recuar {par:dois passos|um metro}', 1, 'De longe o canhão é só uma bola com pressa. Passe na mão.', 'Você recuou para o fundo, e a bola caiu na frente, rindo.'],
  ['Avançar e pegar antes de cair', 3, 'Bateu no seu antebraço e subiu mansa. Vai ficar roxo, e você vai mostrar para todo mundo.', 'Bateu no seu antebraço e subiu até o telão.'],
  ['Gritar "fora"', 2, 'Foi fora por um dedo. Você já estava gritando antes de saber.', 'O grito foi lindo. A bola foi dentro.']);
L('volei', 'vl_rede', '', 'Conversa de rede', '{Adv} acabou de fazer um ponto e gritou olhando para você. A rede tem buraquinhos, passa tudo.',
  ['Sorrir e pedir a próxima bola', 2, 'A próxima veio para você, passou por {adv} e caiu. Você não gritou, e doeu mais.', 'A próxima veio para você. {Adv} gritou de novo, no mesmo tom.'],
  ['Gritar de volta, sem ter feito ponto nenhum', 3, 'O ginásio veio junto. Nos quatro pontos seguintes, a quadra parecia inclinada para o seu lado.', 'O juiz mostrou um cartão. {P} mostrou outro, com a cara.'],
  ['Virar de costas e reunir o time', 1, 'Seis testas encostadas, uma frase curta. Voltaram outras pessoas.', 'Na roda descobriram que ninguém estava bem.']);
L('volei', 'vl_ultima', '', 'O rali', 'A bola já passou dezoito vezes pela rede. Tem gente no chão dos dois lados, e ela está vindo de graça para você.',
  ['Atacar de segunda, sem esperar', 3, 'Ninguém contava com a pressa. Caiu entre três pessoas sentadas.', 'Você surpreendeu até <o seu levantador|a sua levantadora>, que vinha chegando.'],
  ['Passar com calma e montar a jogada', 1, 'Passe, levantamento, pancada, silêncio. Depois, o contrário de silêncio.', 'Vocês montaram com calma. O bloqueio montou também.'],
  ['Largar no buraco atrás do bloqueio', 2, 'O buraco tinha o tamanho de um tapete de banheiro. Coube.', 'O buraco tinha gente dentro.']);
L('volei', 'vl_reserva', '', 'Banco', 'Você começou no banco. {P} olha para você, olha para a quadra, olha para você. Isso já dura um set.',
  ['Aquecer bem na frente {dP}', 2, 'Na sexta {par:corridinha|voltinha} {P} riu e te chamou. Você entrou quente e virou três bolas.', 'Você aqueceu tanto que entrou cansad<o|a>.'],
  ['{par:Levantar|Ir} toda hora para pegar água para <os outros|as outras>', 1, 'De garrafa em garrafa você ouviu todas as conversas e entrou sabendo de tudo.', 'Você virou <o melhor garçom|a melhor garçonete> do torneio.'],
  ['Pedir para entrar', 3, '"Vai", disse {P}, e você foi. A primeira bola que tocou em você valeu ponto.', '"Vai", disse {P}. A primeira bola que tocou em você também foi a última.']);
L('volei', 'vl_sent1', 'par', 'Quadril no chão', 'No vôlei sentado, quem tira o quadril do chão para atacar comete falta. A bola veio alta, a um palmo do confortável.',
  ['Esticar sem levantar', 2, 'O ombro foi, o quadril ficou. O juiz abaixou para conferir e aprovou.', 'O quadril ficou, a bola também foi embora.'],
  ['Escorregar para trás e atacar da linha de três', 1, 'Dois empurrões com a mão e a bola virou perfeita.', 'Você escorregou e, quando olhou, a bola já tinha escorregado para outro lado.'],
  ['Arriscar o pulinho', 3, 'Foi no limite. Tão no limite que o vídeo levou três minutos, e deu você.', 'O juiz viu luz entre você e o piso. Falta.']);
L('volei', 'vl_sent2', 'par', 'Bloquear o saque', 'No vôlei sentado pode bloquear o saque. A rede fica a pouco mais de um metro do chão, e {adv} vai sacar olhando para as suas mãos.',
  ['Subir o bloqueio na cara do saque', 3, 'A bola nem chegou a passar. {Adv} sacou contra uma parede com unhas.', 'O saque passou por cima com um palmo de deboche.'],
  ['Levantar as mãos e tirar na última hora', 2, '{Adv} desviou de um bloqueio que não existia e mandou para fora.', 'Você tirou a mão da frente de um saque que ia bater nela.'],
  ['Recuar e receber', 1, 'Recepção limpa, contra-ataque limpo, ponto com cheiro de amaciante.', 'Você recuou com as mesmas mãos que precisava para receber.']);
L('volei', 'vl_sent3', 'par', 'As mãos ocupadas', 'As mãos que jogam são as mesmas que te levam pela quadra. A bola foi para um canto e você está no outro.',
  ['Dois empurrões fortes e um peixinho', 3, 'Você deslizou de barriga e pôs a mão debaixo da bola. O barulho do ginásio veio depois.', 'Você deslizou de barriga até onde a bola tinha estado.'],
  ['Gritar para a cobertura', 1, 'A cobertura já estava indo. Time bom é isso, você grita só para participar.', 'A cobertura também estava gritando.'],
  ['Ir sentad<o|a> de lado, com uma mão só', 2, 'Uma mão para andar, outra para defender. Multiplicação dos braços.', 'Faltou uma terceira.']);

// =====================================================================
// BASQUETE (par = em cadeira de rodas)
// =====================================================================
L('basq', 'bq_ll', '', 'Dois lances livres', 'Um ponto atrás, dois segundos no relógio, dois lances livres seus. A linha fica a quatro metros e sessenta e agora parece outra cidade.',
  ['A rotina de sempre: três quiques e bola', 2, 'Três quiques. Rede. Três quiques. Rede. Você só respirou no ônibus.', 'Três quiques, aro. Quatro quiques, porque você perdeu a conta, aro.', ['t', '🏀 Lance livre', 'O braço é o mesmo do treino. Pare no ponto certo.']],
  ['Acertar o primeiro e errar o segundo de propósito', 3, 'O segundo bateu no aro e voltou para a sua mão, como se tivesse esquecido alguma coisa. Cesta.', 'Você acertou o segundo sem querer. Empate, e {adv} converteu no estouro do cronômetro.'],
  ['Pedir a bola, enxugar a mão e olhar só para o aro', 1, 'Você conhece aquele aro. Todo aro é o da pracinha com outra tinta.', 'Você olhou tanto para o aro que ele olhou de volta.']);
L('basq', 'bq_ultima', '', 'A última bola', 'Empate, oito segundos. {P} chamou a jogada para você e, pela cara, já se arrependeu.',
  ['Arremessar de longe', 3, 'Saiu com o cronômetro vermelho atrás. Dentro. Você ficou com a mão no ar até alguém baixar por você.', 'Bateu no aro, deu uma volta, pensou e saiu.'],
  ['Partir para dentro', 2, 'Entre três braços havia um corredor. Bandeja, contato, cesta, chão.', 'Entre três braços havia um quarto braço.'],
  ['Atrair a marcação e passar', 1, 'Dois vieram em você. A bola foi para o canto, onde alguém que nunca aparece na foto apareceu.', 'O passe foi ótimo. O arremesso do canto ficou mesmo no canto.']);
L('basq', 'bq_faltas', '', 'Quatro faltas', 'Você tem quatro faltas. Com a quinta, vai embora, e falta um quarto inteiro. {Adv} já percebeu e está vindo só em você.',
  ['Marcar com as mãos para cima', 1, 'Mãos para cima, como em assalto. {Adv} errou três bandejas achando que vinha contato.', 'Mãos para cima, bola para dentro.'],
  ['Marcar igual, sem pensar nisso', 3, 'O juiz levou o apito à boca duas vezes. Duas vezes guardou.', 'Quinta falta. O caminho até o banco tem vinte {par:passos|metros}, e o ginásio conta todos.'],
  ['Trocar de marcação com alguém', 2, 'Você pegou quem não arremessa, e seu time agradeceu.', 'Quem não arremessa resolveu tentar justo hoje.']);
L('basq', 'bq_carga', '-cad', 'Cavar a falta', '{Adv} vem embalad<o|a>, com a cabeça baixa. Se você ficar parad<o|a>, é falta de ataque. Se ficar parad<o|a> tarde, é hospital.',
  ['Plantar os pés', 2, 'Trombada, chão, apito. Você comemorou deitad<o|a>.', 'O seu pé esquerdo chegou depois. Falta sua, e o chão também.'],
  ['Tirar o corpo e roubar a bola', 3, 'Você deu passagem para {adv} e ficou com a bagagem.', 'Você deu passagem.'],
  ['Cair antes do contato, com capricho', 1, 'O juiz comprou. A sua mãe, na arquibancada, também.', 'O replay mostrou meio metro de ar entre vocês. Falta técnica por teatro.']);
L('basq', 'bq_rebote', '', 'Rebote', 'A bola subiu, bateu no aro e está escolhendo um lado. Tem dez pessoas embaixo com a mesma opinião sobre ela.',
  ['Ganhar a posição antes de olhar', 1, 'Você achou {adv} com as costas, {par:sentou nele o peso do corpo|encostou roda com roda}, e a bola caiu no colo.', 'Você ganhou uma ótima posição do lado errado.'],
  ['Ir no tempo da bola', 2, 'Todo mundo se empurrando, e a sua mão chegou lá antes, sozinha.', 'A sua mão chegou primeiro e deu um tapinha para {adv}.'],
  ['Prever o quique', 3, 'Arremesso longo, rebote longo. Você estava longe e era o lugar certo.', 'Você previu um quique que pertence a outra física.']);
L('basq', 'bq_contra', 's', 'Quadra vazia', 'Você roubou a bola e tem a quadra inteira vazia pela frente. Vazia demais. Dá tempo de pensar, e aí mora o problema.',
  ['Bandeja simples, dois pontos', 1, 'Dois pontos do tipo que ninguém publica e todo mundo soma.', 'Você relaxou no último passo. A tabela, não.'],
  ['Enterrar', 3, 'O aro balançou por meio minuto. {P} balançou a cabeça por mais tempo, mas estava rindo.', 'O aro devolveu. O ginásio fez um som que você ainda ouve no chuveiro.'],
  ['Esperar quem vem atrás e tocar de costas', 2, 'O passe foi sem olhar, e a cesta, de presente. A foto é de vocês <dois|duas>.', 'Quem vinha atrás era {adv}.']);
L('basq', 'bq_zero', '', 'Zero de sete', 'Sete arremessos, sete erros. O aro está do mesmo tamanho para todo mundo, você já perguntou.',
  ['Arremessar o oitavo', 3, 'Oitavo dentro. Nono dentro. O décimo foi com gente pendurada em você, dentro.', 'Oitavo. O aro virou uma questão pessoal.'],
  ['Achar cesta fácil perto do aro', 1, 'Uma bandeja feia, e o braço se lembrou de quem era.', 'A bandeja feia girou no aro e saiu, só para manter a série.'],
  ['Virar garçom', 2, 'Zero pontos e onze assistências. O jornal errou seu nome, mas acertou o número.', 'Você passou tudo, até bola que era para arremessar.']);
L('basq', 'bq_torcida', '', 'Atrás da tabela', 'Atrás do aro tem duzentas pessoas balançando bexigas compridas. Uma delas trouxe uma foto sua do ensino fundamental, ampliada.',
  ['Olhar só para o aro', 1, 'Bexiga é cor. Aro é aro. Dentro.', 'Você olhou só para o aro e viu a franja que usava aos onze anos.'],
  ['Rir da foto', 2, 'Era uma foto péssima. Você riu, soltou o ombro e acertou quatro seguidas.', 'Você riu, soltou o ombro e soltou a bola também.'],
  ['Apontar para a foto antes de arremessar', 3, 'Você apontou, arremessou, acertou e mandou beijo. A foto foi abaixada com respeito.', 'Você apontou, arremessou e errou tudo. Aro, tabela e a chance de ficar quiet<o|a>.']);
L('basq', 'bq_troca', '', 'Trocaram a marcação', 'A troca de marcação deixou você sozinh<o|a> contra <o pivô|a pivô> de lá, que tem dois metros e <doze|quatro> e projeta sombra.',
  ['Levar para longe do aro', 1, 'Longe do aro, dois metros e <doze|quatro> é muito metro para carregar. Você passou pelo lado.', 'Longe do aro você também ficou longe do aro.'],
  ['Arremessar na cara', 3, 'A bola passou por cima daquela mão imensa, raspou no teto da imaginação e caiu limpa.', 'O toco foi tão alto que a bola pediu visto de volta.'],
  ['Fintar três vezes', 2, 'Na terceira finta a sombra subiu e você ficou no sol.', 'Na terceira finta o cronômetro acabou.']);
L('basq', 'bq_prorr', '', 'Prorrogação', 'Mais cinco minutos. O banco tem duas pessoas, uma com gelo no {par:joelho|ombro} e outra com medo.',
  ['Correr mais que todo mundo', 3, 'Você correu no quinto período como se tivesse chegado agora. A conta {par:das pernas|dos braços} veio de manhã.', '{par:As pernas pediram|Os braços pediram} substituição antes de você.'],
  ['Segurar a bola e gastar o relógio', 1, 'Vinte e três segundos por ataque. Foi feio, foi lento e foi vitória.', 'Você gastou o relógio até ele estourar com a bola na sua mão.'],
  ['Falar durante a jogada inteira', 2, 'Você falou por todos: esquerda, corta, ajuda, minha. {Adv} parou para escutar.', 'Você falou tanto que ninguém ouviu o "cuidado".']);
L('basq', 'bq_juiz', '', 'O apito', 'O juiz marcou uma falta sua que só ele viu. Ele está de costas, anotando com uma letra ótima.',
  ['Respirar e bater palma para o time', 1, 'No ataque seguinte o apito veio para o seu lado. Ninguém comentou.', 'O apito não reparou na sua maturidade.'],
  ['Explicar a jogada para ele, com educação e braços', 3, 'Ele ouviu até o fim e disse "pode ser". Vindo de juiz, é uma carta de amor.', 'Falta técnica. Os braços falaram mais alto que a educação.'],
  ['Mandar <o capitão|a capitã> falar', 2, 'A conversa durou dez segundos e rendeu três marcações.', 'Quem fala pelo time é você. Todo mundo te olhou.']);
L('basq', 'bq_prancha', '', 'Desenho rápido', '{P} tem vinte segundos de tempo e uma caneta que está falhando. A jogada ficou pela metade no quadro.',
  ['Completar a jogada na cabeça', 2, 'A metade que faltava era sua. Saiu bandeja sem ninguém por perto.', 'Você completou com a metade de outra jogada.'],
  ['Pedir a jogada mais velha que vocês têm', 1, 'Aquela de quando treinavam na quadra sem tabela. {Adv} nunca viu nada tão simples.', 'Tão velha que {adv} também aprendeu com ela.'],
  ['Pegar a caneta {dP}', 3, 'Você fez um risco e um xis. {P} olhou, encolheu os ombros, e a bola caiu.', 'O seu desenho é pior que o {dP}. Ninguém entendeu nem o xis.']);
L('basq', 'bq_cad1', 'par', 'Corta-luz de cadeira', 'Cadeira contra cadeira, metal contra metal. {Adv} quer passar por onde você está.',
  ['Travar a roda na roda {dadv}', 2, 'Roda encaixada em roda. {Adv} ficou lá, pres{v:o|a} num estacionamento de shopping, e a cesta saiu do outro lado.', 'Você travou a roda e a sua mão junto.'],
  ['Girar e sair na frente', 3, 'Meio giro, um empurrão, e você estava embaixo do aro acenando para a bola.', 'Meio giro a mais. Você saiu na frente, na direção do vestiário.'],
  ['Segurar a posição e esperar o impacto', 1, 'O barulho foi feio e a falta foi {v:dele|dela}.', 'O barulho foi feio e a falta foi sua.']);
L('basq', 'bq_cad2', 'par', 'Cadeira no chão', 'Na disputa, a sua cadeira virou. O jogo segue. Você está de lado, pres<o|a> pela cinta, com vista para os tênis dos fotógrafos.',
  ['Levantar sozinh<o|a>, no tranco', 3, 'Mão no piso, quadril, tranco. Você voltou rodando antes de o ginásio terminar de fazer "oh".', 'O tranco te levantou e te deitou do outro lado.'],
  ['Esticar a mão para quem está perto', 1, 'Duas mãos te puxaram. Uma delas era {dadv}, que depois disso continuou te marcando igual.', 'A mão veio e a bola veio junto. Alguém teve que escolher.'],
  ['Bater na bola dali mesmo', 2, 'Do chão, com dois dedos, você desviou o passe. É a sua jogada mais vista.', 'Do chão, com dois dedos, você ajeitou para {adv}.']);
L('basq', 'bq_cad3', 'par', 'Dois empurrões', 'A regra são dois empurrões na roda e um quique. A sua mão já deu dois, o aro está logo ali, e o terceiro é tentação.',
  ['Deixar a cadeira correr', 1, 'A cadeira foi sozinha, no embalo, e você só precisou das mãos para a bandeja.', 'O embalo acabou a um metro do que você precisava.'],
  ['Quicar, empurrar e inclinar numa roda só', 3, 'Numa roda só você ganhou um palmo de altura. O toco {dadv} passou por baixo.', 'Numa roda só, por muito pouco tempo.'],
  ['Parar e arremessar dali', 2, 'Freou, subiu os braços, rede. {Adv} passou direto, por falta de freio.', 'Freou, subiu os braços, e o arremesso ficou no embalo que você jogou fora.']);

// =====================================================================
// NATAÇÃO (ppis piscina · pabe águas abertas)
// =====================================================================
L('nata', 'nt_larg', 'ppis -cad', 'O bloco', 'Dedos na beirada do bloco. O ginásio fica tão quieto que dá para ouvir a água batendo na escada.',
  ['Sair no som', 2, 'Você entrou na água quando o som ainda estava chegando na raia oito.', 'Você saiu atrás do som, junto com o eco.', ['L', '🏊 Largada', 'Espere o sinal e toque. Quem sai antes está fora.']],
  ['Garantir e sair firme', 1, 'Largada honesta, mergulho comprido. Na marca dos quinze metros você já tinha companhia ao lado e nenhuma na frente.', 'Garantida demais. Você viu sete pares de pés entrando na água.'],
  ['Adivinhar o tempo do árbitro', 3, 'Ele segura dois segundos e meio, sempre. Você contou. Foi perfeito e quase ilegal.', 'Você balançou no bloco. Sem desclassificar, mas largou de susto.']);
L('nata', 'nt_toque', 'ppis', 'A chegada', 'Cinco metros. A braçada não encaixou: ou você estica e desliza, ou enfia mais uma.',
  ['Mais uma, curta', 3, 'A braçada foi feia e chegou antes. Um centésimo é a grossura de uma unha, e a sua estava comprida.', 'A braçada foi feia e chegou depois.'],
  ['Esticar e deslizar', 2, 'Você esticou até o ombro reclamar. O placar piscou o seu nome primeiro.', 'O deslize foi lindo. Mais um metro e a parede tinha chegado também.', ['t', '🏁 O toque', 'O placar só enxerga a mão na parede. Pare no ponto.']],
  ['Fechar os olhos e {cad:bater a perna|girar o braço}', 1, 'Você bateu {cad:perna|braço} até acabar a piscina.', 'A piscina acabou primeiro na raia ao lado.']);
L('nata', 'nt_raia8', 'ppis', 'Raia oito', 'Você se classificou raspando e caiu na raia oito, colad<o|a> na parede. É a raia de quem ninguém está olhando.',
  ['Nadar como se não tivesse mais ninguém', 2, 'Da raia oito não se vê o meio da piscina. O meio também não viu você passar.', 'Você nadou como se não houvesse ninguém. Havia sete.'],
  ['Sair forte e deixar que descubram tarde', 3, 'Aos cento e cinquenta metros o narrador disse "e olha a raia oito". Era tarde para todo mundo.', 'Descobriram cedo. {cad:A sua perna|O seu braço} também.'],
  ['Copiar o ritmo da raia sete', 1, 'A raia sete fez a conta por você. No fim você deu um troquinho a mais.', 'A raia sete estava num dia péssimo.']);
L('nata', 'nt_oculos', '', 'Óculos cheios', 'No mergulho os seus óculos encheram de água. Agora você nada dentro de um aquário dentro de uma piscina.',
  ['Contar as braçadas', 2, 'Trinta e quatro até a parede. Na trinta e quatro, a parede. Anos de azulejo serviram para alguma coisa.', 'Trinta e quatro até a parede. A parede ficou na trinta e três, e você ficou com um galo.'],
  ['Arrancar com a mão numa braçada', 3, 'Custou meio segundo e devolveu o mundo.', 'Custou meio segundo e o elástico ficou no pescoço, dando opinião.'],
  ['Fechar os olhos e seguir a corda da raia', 1, 'Você nadou arranhando o braço na corda. Chegou riscad<o|a> e bem.', 'A corda te recebeu de braços abertos três vezes.']);
L('nata', 'nt_vira', 'ppis -cad', 'A virada', 'A parede vem vindo. A virada é uma cambalhota de sete décimos, e meia medalha mora dentro dela.',
  ['Colar na parede e explodir', 3, 'As pernas acharam o azulejo certo. Você saiu lá na frente, embaixo d\'água, onde ninguém filma.', 'Você entrou tão perto que os calcanhares bateram na calha.'],
  ['Virada limpa, do treino das cinco', 1, 'Igual às quarenta mil outras. É para isso que servem as quarenta mil outras.', 'Igual às do treino, com o sono do treino.'],
  ['Ficar mais tempo embaixo d\'água', 2, 'Seis golfinhadas no silêncio. Quando subiu, a raia quatro estava atrás.', 'Seis golfinhadas, e o ar acabou na quinta.', ['t', '🌊 Virada', 'Encoste o pé na hora exata.']]);
L('nata', 'nt_resp', '', 'Os últimos metros', 'Quinze metros. Dá para respirar mais uma vez ou dá para ganhar tempo. O seu pulmão tem opinião.',
  ['Não respirar', 3, 'O mundo ficou estreito e cinza, e a parede apareceu no meio dele.', 'Faltando três metros o corpo respirou sozinho, água mesmo.'],
  ['Respirar uma vez, para o lado contrário {dadv}', 2, 'Uma golada de ar, nenhuma de medo.', 'Você respirou para o lado contrário, e foi por ali que passaram.'],
  ['Respirar olhando para {adv}', 1, '{Adv} estava com a boca mais aberta que a sua. Isso vale um pulmão.', '{Adv} estava olhando para você também, de um pouco mais à frente.']);
L('nata', 'nt_passa', '', 'Rápido demais', 'Na metade da prova você está meio segundo abaixo do seu melhor tempo. Ou é o dia da sua vida, ou é um boleto.',
  ['Continuar', 3, 'Era o dia da sua vida. {P} parou o cronômetro e ficou olhando para ele, com medo de apertar o botão errado.', 'Era boleto. Venceu nos últimos trinta metros.'],
  ['Segurar um pouco', 1, 'Você guardou {cad:uma perna|um braço} e usou no fim, quando os outros procuravam {cad:a|o} deles.', 'Você segurou, e a prova não segurou junto.'],
  ['Segurar só {cad:na perna|no quadril}, manter o braço', 2, 'O braço levou, {cad:a perna|o quadril} pegou carona e voltou para o final.', 'O braço ficou sozinho e percebeu.']);
L('nata', 'nt_traje', 'e ppis', 'Vinte minutos para vestir', 'O traje de prova é dois números menor que você. Leva vinte minutos para entrar, e acabou de fazer um barulho de rasgo.',
  ['Pedir esparadrapo', 1, 'Três voltas de esparadrapo na coxa. Entrou água, saiu água, e você passou.', 'O esparadrapo descolou no meio, e você nadou com uma bandeirinha atrás.'],
  ['Nadar com o de treino', 2, 'Largo, desbotado, com o nome do clube antigo. Velho amigo não prende a respiração de ninguém.', 'O de treino segura água como balde.'],
  ['Fingir que não ouviu', 3, 'O rasgo aguentou até a zona de entrevista. Lá, não.', 'O rasgo cresceu na largada. A transmissão cortou para a arquibancada.']);
L('nata', 'nt_sala', 'e', 'A salinha', 'Antes da prova, todo mundo espera numa salinha com oito cadeiras. {Adv} bate no próprio peito com a mão aberta. Está ficando vermelho.',
  ['Bocejar', 3, 'Você bocejou de verdade, era sono mesmo. {Adv} parou de bater e ficou te estudando.', 'Você bocejou e percebeu que estava com sono mesmo.'],
  ['Pôr a toalha na cabeça', 1, 'Debaixo da toalha tem uma salinha só sua.', 'Debaixo da toalha dava para ouvir as palmadas do mesmo jeito.'],
  ['Puxar conversa com quem está do lado', 2, 'Era alguém que também queria sumir dali. Nadaram <os dois|as duas> o melhor tempo da vida.', 'A pessoa do lado não fala nenhuma das suas línguas, e ficou nervosa.']);
L('nata', 'nt_vis', 'vis', 'O toque do bastão', 'Quem avisa que a parede chegou é um bastão com uma bola na ponta: um toque no seu ombro na hora de virar. {P} é quem segura.',
  ['Virar no toque', 1, 'Toque, cambalhota, parede. Vocês fazem isso há tanto tempo que parece uma mão só.', 'O toque veio meia braçada depois. {P} pediu desculpa antes de você sair da água.'],
  ['Contar e virar um instante antes', 3, 'Você virou no vazio, e o vazio era exatamente do tamanho certo.', 'Você virou antes, e a parede ficou longe do pé.'],
  ['Acelerar e confiar', 2, 'Quem não vê a parede e acelera confia mais que todo mundo ali. O toque veio.', 'Você acelerou mais do que o combinado, e o bastão pegou no calcanhar.']);
L('nata', 'nt_cad', 'cad ppis', 'Largada de dentro d\'água', 'Você larga de dentro da piscina, uma mão na barra e o corpo encolhido. Sem bloco e sem mergulho. Tudo sai do braço.',
  ['Puxar a barra e se atirar', 2, 'Você saiu como tampa de garrafa. Nos dez primeiros metros só tinha você.', 'A mão escorregou da barra molhada.'],
  ['Braçada comprida desde o começo', 1, 'Os outros batiam água. Você ia passando por ela.', 'Comprida e lenta. Bonita de ver, da raia do lado.'],
  ['Sair respirando do lado da raia vazia', 3, 'Você não viu ninguém e ninguém te viu, até o placar.', 'A raia estava vazia, e a onda da outra veio toda na sua boca.']);
L('nata', 'nt_bra', 'bra', 'O lado de cá', 'Com um braço mais curto que o outro, o seu nado puxa para um lado. Todo mundo que treina com você já levou uma trombada carinhosa.',
  ['Compensar no quadril', 1, 'O quadril é o seu leme. Você cortou a raia pelo meio, reta feito régua.', 'O leme virou demais. A corda da raia mandou lembranças.'],
  ['Bater o dobro de perna', 3, 'Parecia que tinha motor. Um fiscal chegou a se abaixar para olhar.', 'O motor afogou nos últimos vinte.'],
  ['Nadar colad<o|a> na corda e usar como guia', 2, 'A corda foi te devolvendo para dentro a prova inteira.', 'A corda te devolveu e cobrou um pouco de pele.']);
L('nata', 'nt_boia', 'pabe', 'A boia', 'Vinte e cinco pessoas querem contornar a mesma boia, pelo mesmo lado, no mesmo segundo. Alguém pegou o seu tornozelo.',
  ['Cortar por dentro', 3, 'Você passou raspando na boia com um cotovelo em cada orelha e saiu em terceiro.', 'Por dentro havia onze pessoas com a mesma ideia e mais cotovelo.'],
  ['Abrir a curva', 1, 'Você nadou dez metros a mais, em paz, enquanto lá dentro acontecia uma mudança.', 'Dez metros a mais são dez metros a mais.'],
  ['Mergulhar por baixo do bolo', 2, 'Lá embaixo é verde e calmo. Você subiu do outro lado, e ninguém entendeu de onde.', 'Você subiu bem no meio do bolo.']);
L('nata', 'nt_agua', 'pabe', 'Água-viva', 'Quilômetro sete. Uma coisa transparente e muito ofendida passou no seu braço.',
  ['Xingar embaixo d\'água e continuar', 2, 'As bolhas do palavrão subiram, e você passou por elas.', 'O braço ardeu a cada braçada, e faltavam três mil.'],
  ['Pedir socorro ao barco e decidir depois', 1, 'Do barco jogaram um líquido e um incentivo. O líquido funcionou.', 'O líquido era água doce. Piorou.'],
  ['Usar a raiva', 3, 'Você passou oito pessoas nos dois quilômetros seguintes. A água-viva merecia parte do prêmio.', 'A raiva durou quatrocentos metros. A ardência durou o resto.']);
L('nata', 'nt_vara', 'pabe', 'Pescaria de garrafinha', '{P} está no pontão com uma vara de três metros e a sua garrafinha na ponta, com uma bandeirinha. Tem outras vinte varas iguais.',
  ['Pegar sem parar de nadar', 3, 'De costas, três goles, garrafinha para trás. Quatro segundos. {P} beijou a vara.', 'A garrafinha caiu. Você bebeu só o mar.'],
  ['Parar e beber direito', 1, 'Dez segundos perdidos, e um tanque inteiro para o final.', 'Dez segundos perdidos, e o pelotão não esperou.'],
  ['Pegar a primeira que aparecer', 2, 'Era a {dadv}. Tinha mais açúcar que a sua, e você voou.', 'Era de alguém que gosta de sal. Muito sal.']);
L('nata', 'nt_funil', 'pabe', 'O funil', 'Depois de dez quilômetros, a chegada é uma placa pendurada em cima da água. São quatro pessoas para dois braços de distância.',
  ['Sprint pelo lado da corda', 3, 'Duas horas de prova decididas por um tapa numa placa. O tapa foi seu.', 'O tapa foi seu, na água, embaixo da placa.'],
  ['Pegar a esteira {dadv} e sair no fim', 2, 'Você viajou de carona nos pés {dadv} e desceu um ponto antes.', 'A carona passou do seu ponto.'],
  ['Escolher o corredor vazio', 1, 'Ninguém quis o corredor de fora, porque era meio metro mais longe. Meio metro sem cotovelo.', 'O corredor vazio tinha um motivo, e o motivo era a correnteza.']);

// =====================================================================
// ATLETISMO (p100 · pdis · pmar)
// =====================================================================
L('atle', 'at_queima', 'p100', 'Queimaram a largada', 'Alguém saiu antes. Todo mundo volta, e agora a próxima pessoa que piscar está fora dos jogos.',
  ['Esperar o tiro de verdade', 1, 'Você saiu com o tiro, nem um pelo antes. Teve gente que ficou grudada {cad:no bloco|na linha}.', 'Você esperou o tiro, o eco e um pouco mais.'],
  ['Sair no limite', 3, 'Um décimo e dois milésimos de reação. O limite é um décimo cravado.', 'O limite era ali. Você sentiu a {cad:perna|mão} tremer e segurou, tarde demais para largar bem.', ['L', '🔫 Largada', 'Espere o tiro e toque. Antes do tiro é desclassificação.']],
  ['Respirar olhando para o chão', 2, 'O chão da pista é laranja e não tem opinião. Você saiu solt<o|a>.', 'O chão ficou interessante demais.']);
L('atle', 'at_rosto', 'p100', 'Sessenta metros', 'Aos sessenta metros você está lá, no meio dos primeiros, e sentiu o ombro subir para a orelha. Ombro na orelha freia.',
  ['Soltar a mandíbula', 1, 'A bochecha balançou, o ombro desceu e {cad:a perna|a roda} foi. Na foto você está horrível e na frente.', 'A mandíbula soltou, e o resto se inspirou nela.'],
  ['Fazer mais força', 3, 'Contra todos os livros, funcionou.', 'Os livros avisaram. Você enrijeceu inteir<o|a>, feito porta.'],
  ['Pensar no portão da sua rua', 2, 'Você correu até o portão, como quando chovia. O portão ficava depois da linha.', 'Você pensou no portão, e no portão tinha cachorro.']);
L('atle', 'at_faixa', 'p100 -cad', 'O peito', 'Três na mesma linha, faltando dois passos. Quem joga o peito cedo demais perde, e tarde demais também.',
  ['Jogar agora', 3, 'O tronco chegou, a perna veio depois e o chão por último. A foto da chegada mostra um número da sua camiseta na frente.', 'Você se jogou um passo antes e cruzou a linha em prestações.'],
  ['Esperar mais um passo', 2, 'Um passo inteiro de paciência em dez segundos de prova. O peito foi na hora.', 'No passo a mais couberam dois peitos.', ['t', '📸 Chegada', 'Jogue o peito na linha. Nem antes, nem depois.']],
  ['Correr até o fim da pista, sem truque', 1, 'Você só parou na curva. Quem se jogou ficou para trás, ralad<o|a>.', 'Correr até o fim da pista foi bonito. A prova acabava antes.']);
L('atle', 'at_vento', 'p100 -cad', 'Vento contra', 'A bandeirinha da pista está esticada na sua direção. Vento contra de frente, para todo mundo igual, mas você é quem está pensando nele.',
  ['Baixar a cabeça por mais tempo', 2, 'Você ficou dobrad<o|a> trinta metros. O vento passou por cima e pegou o resto em pé.', 'Você baixou tanto que perdeu a noção da raia.'],
  ['Encurtar a passada', 1, 'Passada curta e rápida, feito quem atravessa a rua na chuva.', 'Curta demais. Você correu cento e quatro metros.'],
  ['Correr atrás {dadv}, na raia do lado', 3, 'Não dava para pegar vácuo na raia do lado. Você acreditou que dava, e no último passo passou.', 'Não dá para pegar vácuo na raia do lado.']);
L('atle', 'at_silencio', 'p100', 'Silêncio', '"Aos seus lugares." Sessenta mil pessoas calam. Um celular toca, com música de forró, e é longo.',
  ['Levantar a mão e pedir para recomeçar', 1, 'O árbitro concordou, o dono do celular pediu perdão, e você ganhou meio minuto de {cad:perna|ombro} quente.', 'O árbitro concordou. No meio-tempo {cad:a perna|o ombro} esfriou.'],
  ['Largar no ritmo do forró', 3, 'Dois para lá, dois para cá e cem para a frente.', 'O forró tem uma pausa. O tiro veio na pausa.'],
  ['Achar graça por dentro', 2, 'Só você na linha inteira estava sorrindo. Ombro solto corre.', 'Você achou graça por fora também, e largou rindo.']);
L('atle', 'at_tabua', 'pdis', 'Duas queimadas', 'Dois saltos, duas bandeiras vermelhas. No terceiro, ou você acerta a tábua ou vai para casa. A tábua tem vinte centímetros.',
  ['Recuar a marca um pé', 1, 'Um pé para trás. Você pisou com sobra, caiu longe o bastante e ganhou mais três saltos.', 'Um pé para trás, e a tábua ficou um pé na frente.'],
  ['Correr igual e confiar', 3, 'O bico da sapatilha parou no fio da tábua. O árbitro se ajoelhou para olhar. Bandeira branca.', 'O bico passou um dedo. A massinha guardou a prova do crime.'],
  ['Pedir palmas', 2, 'O estádio virou o seu metrônomo. Os seus passos foram caindo um em cada palma até a tábua.', 'As palmas aceleraram, você também, e a tábua ficou para trás.', ['r', '👏 Palmas no estádio', 'Encaixe cada passo na palma.']]);
L('atle', 'at_areia', 'pdis', 'A marca na areia', 'O salto foi enorme. Só que o braço encostou para trás, e na areia vale a marca mais perto da tábua.',
  ['Levantar para a frente e torcer', 1, 'O braço tinha encostado menos do que parecia. Oito centímetros de folga.', 'O braço custou trinta e um centímetros. É um braço caro.'],
  ['Pedir a medição de novo', 2, 'A segunda medição deu quatro centímetros a mais. Alguém tinha lido o número de cabeça para baixo.', 'A segunda medição deu a mesma coisa, com mais gente olhando.'],
  ['Pular outra vez, com raiva da areia', 3, 'A areia recebeu você quinze centímetros mais longe, com respeito.', 'A raiva saltou alto. A prova é em distância.']);
L('atle', 'at_ultimo', 'pdis', 'O último salto', 'Você está em quarto, a quatro centímetros do bronze. Sobrou um salto. Quatro centímetros é o tamanho de uma caixa de fósforos deitada.',
  ['Correr mais rápido', 3, 'Você chegou na tábua mais rápido do que nunca e voou tempo suficiente para se arrepender. A trena foi e parou na sua frente.', 'Mais rápido, a tábua chegou antes do pé.'],
  ['Pensar na altura', 2, 'Você subiu e o ar ficou te segurando mais um pouco, por conta própria.', 'Subiu muito. Desceu ali mesmo.'],
  ['Fazer o salto do treino', 1, 'O do treino, o de terça-feira sem ninguém olhando. Era ele que servia.', 'O do treino deu o número do treino. Faltaram dois centímetros.']);
L('atle', 'at_ventod', 'pdis', 'O vento virou', 'A birutinha caiu, virou e agora sopra a seu favor. Você tem um minuto para saltar, e o vento tem a vida inteira para mudar.',
  ['Ir já', 2, 'O vento empurrou nas costas, dentro do que a regra aceita. Foi um empurrãozinho de amigo.', 'O vento mudou na sua sexta passada.'],
  ['Esperar a rajada certa', 3, 'Você esperou cinquenta e um segundos. A birutinha esticou, e você foi junto.', 'A rajada certa veio no segundo sessenta e um.'],
  ['Saltar sem olhar para a birutinha', 1, 'Vento é assunto de quem empina pipa. Você correu e saltou, bem.', 'Era contra. Todo mundo viu, menos você.']);
L('atle', 'at_muro', 'pmar', 'Quilômetro trinta e cinco', 'Quilômetro trinta e cinco. Cada {cad:perna|braço} virou de outra pessoa, e nenhuma das duas pessoas gosta de você.',
  ['Correr até o próximo poste', 1, 'E até o outro. E até o outro. São quarenta e oito postes, e você conhece todos.', 'Num dos postes tinha uma sombra ótima.'],
  ['Acelerar para acabar logo', 3, 'Doeu igual e durou menos. Você passou por seis pessoas que conversavam com Deus.', 'Acabou logo. {cad:A perna|O braço}, não a prova.'],
  ['Cantar na cabeça a música mais irritante que conhece', 2, 'Aquela do comercial de colchão. Três quilômetros inteiros, sem cansar dela.', 'Agora você tem dor {cad:na perna|no braço} e a música do colchão.']);
L('atle', 'at_garrafa', 'pmar', 'A mesa de garrafinhas', 'A sua garrafinha tem um laço, uma bandeira e o seu nome. Não está na mesa. Está na mão {dadv}, já pela metade.',
  ['Pegar água na mesa de todo mundo', 1, 'Dois copinhos amassados, um na boca, outro na nuca. Gente correu maratona a vida toda com isso.', 'O copinho amassou errado. Foi tudo para dentro do nariz.'],
  ['Emparelhar e pedir o resto', 2, '{Adv} olhou o nome na garrafa, olhou para você e devolveu com um "sorry" sem ar. Faltou só brindar.', '{Adv} devolveu vazia, com o laço.'],
  ['Ir com sede até a próxima', 3, 'Cinco quilômetros de sede, e uma raiva que virou ritmo.', 'A sede cobrou à vista no quilômetro trinta e oito.']);
L('atle', 'at_fuga', 'pmar', 'Alguém fugiu', 'No quilômetro vinte e oito, {adv} saiu do pelotão como quem esqueceu o fogão ligado. São vinte segundos já.',
  ['Ir junto', 3, 'Você foi. <Os dois sozinhos|As duas sozinhas> numa avenida vazia, com um carro de som filmando a respiração.', 'Você foi, e entendeu por que ninguém mais tinha ido.'],
  ['Ficar no pelotão e esperar', 1, 'No quilômetro trinta e nove a fuga virou um ponto, depois uma camiseta, depois alguém {cad:andando|parando}.', 'O fogão estava mesmo ligado. Ninguém mais viu {adv} até o hotel.'],
  ['Puxar o pelotão até lá, aos poucos', 2, 'Cinco segundos por quilômetro. {Adv} ouviu {cad:os passos|as rodas} antes de ver.', 'Você puxou o pelotão, e o pelotão agradeceu passando por você.']);
L('atle', 'at_calcada', 'pmar', 'Gente na calçada', 'Quilômetro trinta e um, ladeira. Uma senhora na calçada, de chinelo, grita o seu nome errado com toda a força.',
  ['Acenar', 2, 'Ela contou para o prédio inteiro. Você subiu a ladeira com o nome trocado e {cad:a perna|o braço} leve.', 'O aceno custou o ritmo, e a ladeira percebeu.'],
  ['Atender pelo nome errado até o fim', 3, 'Esse outro alguém não estava cansad<o|a>. Você deixou el<e|a> correr dois quilômetros.', 'A outra pessoa também cansou.'],
  ['Olhar para o chão e subir', 1, 'Ladeira se sobe olhando para o {cad:tênis|aro}. Quando levantou a cabeça, tinha acabado.', 'Quando levantou a cabeça, tinha outra.']);
L('atle', 'at_banh', 'pmar', 'O gel de banana', 'Quilômetro dezenove. O gel de banana que patrocina você entrou em desacordo com a sua barriga.',
  ['Aguentar', 3, 'A barriga entendeu que não havia negociação. Chegaram juntos, você e ela.', 'Houve negociação, no quilômetro vinte e seis, atrás de um caminhão de reportagem.'],
  ['Usar um banheiro químico em trinta e oito segundos', 2, 'Trinta e oito segundos. É recorde de outra modalidade.', 'O primeiro estava ocupado. Por {adv}.'],
  ['Diminuir o ritmo e respirar', 1, 'Dois quilômetros de conversa mansa com o intestino. Deu certo.', 'O intestino achou mansa demais e fez uma contraproposta.']);
L('atle', 'at_guia', 'vis -pdis', 'A cordinha', 'Você e <o seu|a sua> guia correm ligad<os|as> por uma cordinha de um palmo, no mesmo passo, no mesmo braço. Hoje tem alguém adiantado, e a cordinha sabe quem.',
  ['Puxar a cordinha uma vez', 1, 'Um puxão é "calma". O passo voltou, e viraram uma pessoa de quatro pernas.', 'Um puxão é "calma". No treino era. Hoje virou "vai".'],
  ['Acelerar para encaixar', 3, 'Você alcançou o passo e passou dele. <O seu|A sua> guia gritou "isso" sem ar nenhum.', '<Dois adiantados|Duas adiantadas> não fazem <um certo|uma certa>. A cordinha esticou, e o ritmo rasgou.'],
  ['Contar em voz alta', 2, 'Um, dois, um, dois. Na raia do lado também entraram na conta, sem querer, e erraram.', 'Você contou certo e correu errado.']);
L('atle', 'at_guiad', 'vis pdis', 'Pela voz', 'No salto com venda, quem te leva até a tábua são as palmas <do seu|da sua> guia. O estádio inteiro precisa calar a boca, e hoje ele não quer.',
  ['Esperar o silêncio completo', 1, 'Demorou quarenta segundos. Aí só existiam as palmas, os seus passos e o ar.', 'O silêncio veio e levou o seu embalo.'],
  ['Pedir palmas mais fortes', 2, 'As mãos <do seu|da sua> guia ficaram vermelhas. Você seguiu o vermelho.', 'Mais fortes e mais rápidas. Você chegou na tábua uma palma antes.'],
  ['Contar os passos e ir assim mesmo', 3, 'Dezesseis passos, dezessete, ar. A areia estava no lugar onde você tinha deixado.', 'Dezesseis passos, dezessete, tábua, muito tábua.']);
L('atle', 'at_lam', 'pro', 'Parafuso', 'Na chamada, você notou que a lâmina está girando um pouquinho no encaixe. São três minutos até a prova.',
  ['Pedir uma chave emprestada', 1, 'Quem emprestou foi {adv}, que usa a mesma medida. Um quarto de volta e pronto.', 'Emprestaram uma chave de outra medida, com o melhor dos corações.'],
  ['Enrolar fita e correr', 2, 'Quatro voltas de fita. A lâmina ficou firme e fez aquele barulhinho de mola que você adora.', 'A fita durou até a parte que interessa.'],
  ['Compensar no quadril', 3, 'Você correu com um defeito a mais e um segredo a menos para contar depois.', 'O quadril compensou, e reclamou por escrito.']);
L('atle', 'at_cadc', 'cad pmar', 'No vácuo', 'Na cadeira de corrida, quem vai atrás gasta menos. Vocês estão em fila, a trinta por hora, com dois dedos entre uma roda e outra.',
  ['Ficar na roda até a última curva', 1, 'Você viajou de graça e saiu na hora de pagar. Chegou inteir<o|a>.', 'Quando você resolveu sair, tinha gente do lado. Ficou na garagem.'],
  ['Atacar na curva, por fora', 3, 'Por fora é mais longe e ninguém espera. Três luvas bateram no aro ao mesmo tempo, e a sua bateu mais.', 'Por fora é mais longe.'],
  ['Puxar a fila e cansar todo mundo', 2, 'Você impôs um ritmo antipático. No fim só sobrou quem gosta de sofrer, e você gosta mais.', 'Você puxou a fila para {adv}, que mandou um beijo na reta.']);
L('atle', 'at_luva', 'cad', 'A luva', 'A luva é dura feito casco e foi feita no fogão de casa. A da mão direita rachou no aquecimento.',
  ['Colar com cola quente', 2, '{P} apareceu com uma pistola de cola quente, sem explicar por que anda com ela. Aguentou.', 'A cola derreteu com o atrito e agora a luva e o aro são uma coisa só.'],
  ['Correr com a luva velha', 1, 'A velha tem o formato certo da sua raiva.', 'A velha escorregou nas primeiras dez batidas, as que importam.'],
  ['Bater só com a parte boa', 3, 'Você mudou a batida no meio da prova e descobriu uma que era melhor.', 'A parte boa era pouca.']);

// =====================================================================
// GINÁSTICA
// =====================================================================
L('gin', 'gn_trave', 'f', 'Dez centímetros', 'A trave tem dez centímetros de largura. O seu pé tem seis. Sobraram quatro para a sua vida inteira, e você acabou de balançar.',
  ['Transformar o balanço em pose', 3, 'Você abriu os braços como se fosse assim mesmo. Metade dos juízes anotou "expressão artística".', 'A pose continuou descendo até o colchão.'],
  ['Travar a barriga e esperar passar', 1, 'Um segundo, dois, passou. Custou um décimo e um ano de vida {dP}.', 'Passou, e na volta levou você.'],
  ['Emendar logo o próximo elemento', 2, 'Quem está girando não balança. Lógica de pião, e funcionou.', 'O próximo elemento começou torto e terminou torto.']);
L('gin', 'gn_cravar', '', 'Cravar', 'Você está no ar, com uma pirueta e meia já paga. Falta só o chão, e o chão é a parte que os juízes entendem melhor.',
  ['Abrir cedo e procurar o chão', 1, 'Você viu o colchão chegando e se despediu do ar com educação. Pés juntos.', 'Você abriu cedo. Sobrou ar e um passinho para trás.'],
  ['Segurar mais meio giro e cravar', 3, 'Os pés entraram no colchão feito prego. O ginásio levantou antes de você levantar os braços.', 'O giro sobrou. Você cumprimentou os juízes de lado, e depois sentad<o|a>.', ['t', '🤸 Cravar', 'Pés juntos, sem passo. Pare no ponto.']],
  ['Dobrar bem o joelho e aguentar', 2, 'O joelho sofreu, aguentou e saiu da frente. Nem um dedo se mexeu.', 'O joelho dobrou, e a ideia era que desdobrasse.']);
L('gin', 'gn_salto', '', 'Dois saltos', 'Dá para fazer o salto fácil, limpo, ou aquele que você acerta três vezes em cada dez. Hoje já é a quarta tentativa da semana, e você errou três.',
  ['O difícil', 3, 'Vinte e cinco metros de corrida, dois segundos de ar e o mundo no lugar certo no fim.', 'A conta das três em dez continua valendo.'],
  ['O fácil, perfeito', 1, 'Ninguém gritou. A nota gritou.', 'Fácil e perfeito, com um passo de nada. O passo de nada valeu três décimos.'],
  ['O fácil, com um enfeite no fim', 2, 'Meia volta a mais, quase por distração. Os juízes se olharam.', 'O enfeite pendurou torto.']);
L('gin', 'gn_musica', 'f', 'A música parou', 'No meio da sua série de solo, o som morreu. Ficou só o barulho dos seus pés, e ainda falta um minuto.',
  ['Continuar no silêncio', 2, 'Aos poucos a arquibancada começou a bater palma no seu ritmo. Teve juiz disfarçando com a planilha.', 'No silêncio dá para ouvir cada errinho, inclusive o grande.'],
  ['Parar e pedir para recomeçar', 1, 'Deixaram. Você recomeçou descansada e com raiva, que é a melhor combinação.', 'Deixaram, quarenta minutos depois. O corpo já tinha ido embora.'],
  ['Cantarolar a música, alto', 3, 'Você terminou a série cantando, sem fôlego e desafinada. A última diagonal foi com o ginásio inteiro no coro.', 'Você cantou e esqueceu a segunda diagonal.']);
L('gin', 'gn_mpara', 'm', 'Barra fixa', 'Você soltou a barra, girou por cima dela e agora está a três metros do chão procurando um cano de dois centímetros e oito.',
  ['Esticar {bra:as mãos|a mão} cedo', 1, 'A barra estava onde a física prometeu. Mão, magnésio, alívio.', 'Você esticou cedo e chegou com a ponta dos dedos.'],
  ['Esperar o corpo cair e agarrar de surpresa', 3, 'O ginásio engoliu o ar. Você pegou com as duas e emendou outra largada, sem pedir licença.', 'O colchão agarrou você de surpresa.'],
  ['Olhar para a barra o tempo todo', 2, 'Você não tirou o olho dela nem de cabeça para baixo.', 'Você olhou tanto que esqueceu de girar o resto.']);
L('gin', 'gn_argola', 'm -bra', 'O cristo', 'Nas argolas, braços abertos, corpo parado. Precisa segurar dois segundos. Cada segundo nas argolas tem uns quarenta.',
  ['Segurar três, para não ter dúvida', 3, 'No terceiro o ombro cantou, e era afinado. O juiz fez que sim sem perceber.', 'No terceiro os cabos começaram a tremer, e as argolas contaram para todo mundo.'],
  ['Segurar os dois e sair', 1, 'Dois segundos, contados pela veia do pescoço.', 'Dois, na sua conta. Na do juiz, um e meio.'],
  ['Prender a respiração e olhar para a câmera', 2, 'A sua cara de calma foi parar no cartaz do ano seguinte.', 'A cara ficou calma. O cotovelo, não.']);
L('gin', 'gn_cavalo', 'm', 'Cavalo com alças', 'As pernas estão rodando em volta do cavalo feito ponteiro, e o seu quadril acabou de raspar nele.',
  ['Acelerar o giro', 2, 'Mais rápido, mais longe do couro. O raspão virou boato.', 'Mais rápido, e o raspão virou encosto.'],
  ['Encurtar a série e sair limpo', 1, 'Você cortou dois elementos com a cara de quem nunca teve eles.', 'O juiz tinha a lista dos elementos na mão.'],
  ['Subir direto para a parada de mãos', 3, 'Do raspão para o teto. Ninguém mais falou em raspão.', 'O braço pensou duas vezes, na metade do caminho.']);
L('gin', 'gn_barras', 'f -bra', 'O protetor rasgou', 'Faltam dois minutos para as barras assimétricas e o seu protetor de palma rasgou. O reserva é novo, duro, e nunca viu uma barra.',
  ['Usar o velho com fita', 2, 'A fita grudou, o couro lembrou o caminho e você voou de uma barra para a outra sem pensar nele.', 'A fita desceu no segundo giro e foi com ela metade da palma.'],
  ['Amaciar o novo com água, magnésio e saliva', 1, 'Receita de {P}, que não explicou qual parte era superstição. Funcionou inteira.', 'Ficou uma massa. Dava para assar.'],
  ['Ir sem nada', 3, 'A mão ardeu a série toda, e você não perdeu uma pegada. Depois não conseguiu abrir a garrafa.', 'A barra escorregou da mão com a delicadeza de um sabonete.']);
L('gin', 'gn_linha', '', 'A linha', 'No solo, a última diagonal te trouxe rápido demais. O pé vai parar em cima da linha ou um dedo depois dela.',
  ['Engolir o impulso', 3, 'Você parou com o calcanhar na linha e o corpo inteiro inclinado para trás, feito quem vê uma vitrine.', 'Você engoliu o impulso, e o joelho engasgou.'],
  ['Pisar fora e emendar com graça', 1, 'Um décimo perdido, um sorriso ganho. No fim da conta, sobrou.', 'O juiz de linha levantou a bandeirinha com graça também.'],
  ['Virar um rolamento que não estava na série', 2, 'Até {P} aplaudiu, e {P} sabia que não existia.', 'O rolamento foi parar embaixo da mesa dos juízes.']);
L('gin', 'gn_nota', '', 'A nota', 'A nota demorou quatro minutos e veio baixa. {P} está com a mão no bolso: contestar custa dinheiro, e só devolvem se você tiver razão.',
  ['Contestar', 2, 'Tinham esquecido de contar um giro inteiro. Devolveram o dinheiro e quatro décimos.', 'Reviram, e acharam mais um erro. O dinheiro ficou lá.'],
  ['Aceitar e pensar no próximo aparelho', 1, 'Você já estava de costas para o placar. No aparelho seguinte, ninguém precisou contestar nada.', 'Você aceitou a nota, e ela foi junto para o aparelho seguinte.'],
  ['Encarar os juízes até alguém ficar sem graça', 3, 'Um deles pediu a revisão por conta própria. Olhar de ginasta é treinado.', 'Um deles encarou de volta. Era ex-ginasta.']);
L('gin', 'gn_branco', '', 'Deu branco', 'Você cumprimentou os juízes, pôs a mão no aparelho e a sua série inteira sumiu da cabeça. Os trinta segundos já estão contando.',
  ['Confiar que o corpo sabe', 2, 'O corpo sabia. Você assistiu à própria série do lado de dentro, com interesse.', 'O corpo sabia uma série de dois anos atrás.', ['s', '🧠 A sua série', 'Repita a sequência antes que ela suma de novo.']],
  ['Fazer mais magnésio, para ganhar tempo', 1, 'Na terceira camada de magnésio voltou tudo, em ordem.', 'Voltou tudo, em ordem alfabética.'],
  ['Inventar', 3, 'Você montou uma série nova no ar. Um comentarista chamou de "ousadia".', 'Os juízes não acharam a sua invenção em nenhuma tabela.']);
L('gin', 'gn_depois', '', 'Logo depois {dadv}', '{Adv} acabou de fazer a série da vida. O ginásio está de pé, tem gente chorando, e agora é a sua vez de subir.',
  ['Esperar o barulho acabar', 1, 'Você ficou de costas, mexendo no magnésio, até virar silêncio. O silêncio era seu.', 'O barulho não acabou nunca.'],
  ['Subir no meio da festa', 3, 'Parte da festa achou que era para você, e ficou.', 'Parte da festa foi buscar pipoca.'],
  ['Aplaudir {adv} de verdade', 2, '{Adv} te puxou para um abraço e disse "agora vai". Foi.', 'Você aplaudiu até a sua mão ficar dormente. Era a mão que segura.']);
L('gin', 'gn_vet', 'vet', 'O dobro da idade', 'Você tem o dobro da idade do grupo. No aquecimento, {adv} perguntou se você era treinador<|a>.',
  ['Fazer menos coisas, melhor feitas', 1, 'Quando você terminou, o ginásio levantou primeiro e olhou a nota depois.', 'Menos coisas, e uma delas foi um passo para fora.'],
  ['Fazer o elemento que leva o seu apelido no clube', 3, 'As meninas e os meninos do grupo pararam o aquecimento para filmar.', 'O elemento tem o seu apelido e um humor parecido com o seu joelho.'],
  ['Responder que sim e pedir para {v:ele|ela} esticar o pé', 2, '{Adv} esticou. Depois te viu subindo no aparelho e entendeu a aula.', '{Adv} esticou, agradeceu e tirou uma nota maior que a sua.']);
L('gin', 'gn_vis', 'vis', 'Passos contados', 'São treze passos até o aparelho, e você contou no treino. Alguém deixou uma toalha no quinto.',
  ['Parar e recomeçar a contagem', 1, '{P} tirou a toalha, você voltou à parede e contou de novo. Treze, como sempre.', 'Treze de novo. Mas a perna já tinha desconfiado.'],
  ['Continuar, com uma passada maior', 3, 'O sexto passo comeu o quinto, e o décimo segundo devolveu. Ninguém notou, só você e a toalha.', 'O sexto passo comeu o quinto e engasgou.'],
  ['Seguir pela voz {dP}', 2, '"Vem. Vem. Agora." O agora foi exato.', 'O "agora" veio junto com a música da quadra ao lado.']);

// =====================================================================
// SKATE
// =====================================================================
L('skate', 'sk_ultima', '', 'A última tentativa', 'Cinco tentativas. Você errou quatro, sempre no mesmo lugar, e o lugar já tem um pedaço do seu cotovelo.',
  ['A mesma, pela quinta vez', 3, 'As quatro rodinhas chegaram juntas no chão. Quem estava competindo contra você correu para te abraçar.', 'Quinta vez. O lugar ficou com o outro cotovelo.'],
  ['Trocar por uma mais fácil', 1, 'Fácil, limpa, no pé. Os juízes fizeram que sim com a cabeça e com a nota.', 'Fácil é uma palavra perigosa. A rodinha travou.'],
  ['A mesma, só que mais rápido', 2, 'Faltava velocidade. Era só isso, o tempo todo.', 'Mais rápido, você errou mais longe.', ['t', '🛹 A última', 'O pé tem que voltar para o shape na hora certa.']]);
L('skate', 'sk_corrimao', '', 'O corrimão', 'Doze degraus, um corrimão, e o seu dente da frente assistindo a tudo com preocupação.',
  ['Descer de frente', 1, 'Escorregou inteiro, com aquele barulho de zíper gigante.', 'O zíper emperrou no nono degrau.'],
  ['Descer de costas', 3, 'Você só viu a arquibancada, de boca aberta. O chão chegou sem avisar e estava plano.', 'De costas você não viu que tinha acabado o corrimão.'],
  ['Pular os doze sem encostar em nada', 2, 'Ficou no ar tempo suficiente para um locutor ficar sem assunto.', 'Você pulou onze.']);
L('skate', 'sk_shape', '-cad', 'Quebrou', 'A sua prancha partiu ao meio na descida. Você está com um pedaço em cada mão e quarenta segundos de volta.',
  ['Pegar a de alguém', 3, 'Era a {dadv}, mais larga, com adesivo de banda. Você acertou tudo e ganhou o adesivo.', 'O shape emprestado pensava diferente de você sobre lados.'],
  ['Correr até a mochila e montar a reserva', 1, 'Sobraram vinte segundos. Você usou dezenove com capricho.', 'Você montou a reserva com um parafuso sobrando. Parafuso não sobra.'],
  ['Fazer a manobra com meia prancha', 2, 'Meia prancha, manobra inteira. Os juízes não tinham número para isso e inventaram um alto.', 'Meia prancha, meia manobra.']);
L('skate', 'sk_treze', 'nv', 'Treze anos', 'Quem lidera a prova é {adv}, que tem treze anos, aparelho nos dentes e autorização da mãe para faltar na escola.',
  ['Pedir umas dicas', 2, '"É só não pensar", disse {adv}, tirando o pirulito da boca. Você não pensou. Entrou.', '"É só não pensar." Você passou a volta inteira pensando nisso.'],
  ['Fazer uma linha que tem mais idade que {v:ele|ela}', 1, 'Manobras de quando a pista era o estacionamento do mercado. Os juízes mais velhos suspiraram.', 'Os juízes também têm vinte anos.'],
  ['Arriscar tudo', 3, '{Adv} subiu na grade para gritar o seu nome. Quando competidor grita o seu nome, a nota vem.', '{Adv} foi te levantar do chão e ofereceu o pirulito.']);
L('skate', 'sk_calor', '', 'Quarenta graus', 'A pista está a cinquenta graus. A rodinha gruda, a lixa amolece e o {cad:tênis|pneu} deixou uma marca no concreto.',
  ['Trocar por rodinha mais dura', 1, 'A rodinha dura deslizou onde as outras colavam.', 'A dura escorregou demais. Você saiu da pista e entrou no isopor de alguém.'],
  ['Jogar água na borda, sem ninguém ver', 3, 'A borda cantou. Alguém perguntou por que estava molhada, e você olhou para o céu.', 'A água secou em quatro segundos, bem quando você chegou.'],
  ['Encurtar a volta', 2, 'Trinta segundos cheios, sem sobra. Os outros derreteram nos quinze finais.', 'Você encurtou tanto que sobrou tempo para errar.']);
L('skate', 'sk_base', '', 'Pé trocado', 'Dá para fazer a manobra na base trocada, que é escrever com a outra mão. Vale o dobro. A sua letra com a outra mão é feia.',
  ['Fazer trocada', 3, 'Saiu com letra de médico, mas saiu. Quem entende pôs a mão na cabeça.', 'Ilegível.'],
  ['Fazer normal', 1, 'Letra bonita, nota boa, sem história para contar no churrasco.', 'Até com a mão certa acontece.'],
  ['Começar trocada e terminar normal', 2, 'Você trocou de pé no ar com a naturalidade de quem troca de fila.', 'Você trocou de pé no ar, e o skate não foi avisado.']);
L('skate', 'sk_nome', '', 'Manobra sem nome', 'Você tem uma manobra que ninguém mais faz. Inventou na garagem, por engano, tentando não cair. Ela ainda não tem nome.',
  ['Fazer agora', 3, 'Os juízes pediram o replay, depois o nome. Você disse "garagem". Pegou.', 'Ninguém entendeu o que você tentou, e a queda também foi inédita.'],
  ['Guardar e fazer uma conhecida', 1, 'A conhecida entrou redonda. A garagem continua sendo um segredo da família.', 'A conhecida também precisa ser acertada.'],
  ['Mostrar para {adv} antes, no aquecimento', 2, '{Adv} riu, tentou, caiu e gritou "faz!" da grade quando chegou a sua vez.', '{Adv} aprendeu mais rápido do que você ensinou.']);
L('skate', 'sk_grade', '', 'Todo mundo na grade', '{Adv} acabou de cair feio. A prova parou. No skate, quem está competindo vai até lá.',
  ['Ir até lá', 2, 'Você levou a prancha, {v:ele|ela} levantou, e a pista inteira bateu com a madeira no chão. A sua volta seguinte foi leve.', 'Você foi, voltou e {cad:a sua perna|o seu braço} tinha esfriado. Faria de novo.'],
  ['Bater a prancha no chão junto com os outros', 1, 'O barulho de vinte pranchas é o único hino que esse pessoal respeita.', 'A sua rachou no bico. Homenagem cara.'],
  ['Ficar quiet<o|a>, visualizando a volta', 3, 'Você visualizou, fez e depois foi pedir desculpa pela cara. Entenderam.', 'Você visualizou a queda {dadv} o tempo todo.']);
L('skate', 'sk_fone', '', 'O fone', 'Você só acerta a sua melhor volta com uma música específica. O fone descarregou. No alto-falante está tocando samba de roda.',
  ['Fazer no samba', 3, 'A volta ficou diferente e melhor, com um giro que nem existia. A roda agradece.', 'O samba acelerou na hora da borda.'],
  ['Cantar baixinho', 1, 'Quarenta e cinco segundos cantando por dentro. Quem estava perto ouviu e não contou.', 'Você errou a letra e a borda no mesmo verso.'],
  ['Pedir a música para o cara do som', 2, 'O cara do som também gostava dela. Aumentou.', 'O cara do som pôs uma versão ao vivo. A bateria entra bem depois.']);
L('skate', 'sk_canela', '-cad -pro', 'Na canela', 'A prancha girou e voltou direto na sua canela. A dor tem cor e tem som. Você ainda tem vinte segundos de volta.',
  ['Rir', 2, 'Você riu alto, subiu de novo e acertou duas. Os juízes têm canela também, e lembraram.', 'Você riu, mas era choro.'],
  ['Continuar mancando com estilo', 3, 'O jeito mancado virou parte da linha. Teve gente que imitou depois.', 'O estilo durou até a primeira borda.'],
  ['Respirar cinco segundos e fazer uma só, boa', 1, 'Uma só, no pé, com a meia vermelha de um lado.', 'Uma só, e foi a que faltou.']);
L('skate', 'sk_pista', 'e', 'Reconhecimento', 'Liberaram a pista por quinze minutos. Tem vinte e duas pessoas em cima dela e um corrimão novo que ninguém entendeu.',
  ['Só {cad:sentar e |}olhar', 1, 'Você viu onze pessoas errarem no mesmo ponto e aprendeu onde não pisar.', 'Você olhou quinze minutos e continuou sem saber como é o chão.'],
  ['Testar o corrimão novo antes de todo mundo', 3, 'Entrou de primeira, e a pista ficou em silêncio. Você passou o resto do dia com respeito emprestado.', 'O corrimão novo tinha uma emenda. Agora todo mundo sabe onde fica.'],
  ['Passar parafina na borda {dadv}', 2, 'Vocês dividiram a parafina e a borda. As duas voltas ficaram ótimas.', 'Parafina demais. A borda cuspiu <os dois|as duas>.']);
L('skate', 'sk_cad', 'cad', 'Rampa', 'A sua cadeira tem amortecedor, roda dura e um adesivo que diz "sai da frente". A rampa tem três metros e meio.',
  ['Descer e girar no ar', 3, 'Você e a cadeira ficaram de cabeça para baixo por um segundo inteiro. O capacete voltou para casa sem um risco.', 'Você e a cadeira discordaram no ar sobre onde era para baixo.'],
  ['Travar a roda na borda', 2, 'Uma roda só, na quina, parad<o|a>, olhando para a plateia. Depois, para baixo.', 'A roda travou. A outra também queria participar.'],
  ['Linha limpa, sem parar', 1, 'Você fez a pista inteira sem perder embalo. Parecia ladeira para os dois lados.', 'Sem parar mesmo. O muro resolveu isso.']);
L('skate', 'sk_vis', 'vis', 'A borda pelo som', 'Você anda com a bengala numa mão e acha a borda pelo barulho. Hoje o vento está levando o barulho para outro lugar.',
  ['Bater a bengala duas vezes e ir', 2, 'Tec, tec, e a borda respondeu. A sua linha saiu por cima dela.', 'Tec, tec. Quem respondeu foi um poste.'],
  ['Medir com passos antes da volta', 1, 'Nove passos até a borda, quatro até a descida. O vento que leve o que quiser.', 'Nove passos a pé são sete de skate. Faltou essa conta.'],
  ['Pedir para alguém bater palma na borda', 3, 'Foi {adv} quem subiu lá e bateu. Você desceu direto na palma, e a pista inteira continuou batendo.', 'Três pessoas bateram palma, em três bordas.']);
L('skate', 'sk_pro', 'pro', 'O pé que não sente', 'O pé da prótese fica na ponta da prancha e não avisa quando saiu do lugar. Quem avisa é o barulho.',
  ['Bater com ele mais forte', 2, 'O estalo veio seco, e a prancha subiu colada em você.', 'O estalo veio seco. Era o encaixe.'],
  ['Olhar para baixo até a borda', 1, 'Você conferiu o pé, conferiu a borda e só levantou a cabeça para a foto.', 'Você olhou para o pé, e a borda chegou sem ser vista.'],
  ['Trocar os pés de lugar', 3, 'O metal foi para trás e virou alavanca. Você ganhou um palmo de altura e um comentário histórico.', 'Os dois pés ficaram com dúvidas.']);

// =====================================================================
// SURFE
// =====================================================================
L('surfe', 'sf_prior', '', 'A prioridade', 'A próxima onda boa é sua por direito. Está vindo uma média. Se você for nela, a boa fica para {adv}.',
  ['Deixar passar a média', 2, 'Atrás dela vinha a outra, com um metro a mais. {Adv} remou para o lado, sem direito a nada.', 'Atrás dela não vinha nada. Nem naquele minuto, nem nos seis seguintes.'],
  ['Ir na média', 1, 'Quatro manobras numa onda que parecia ter duas. Média é ponto de vista.', 'Era média mesmo. A boa veio atrás, com {adv} em cima.'],
  ['Fingir que vai e parar', 3, '{Adv} se assustou, remou e queimou a vez. A boa sobrou para você.', 'Você fingiu tão bem que o juiz considerou. Perdeu a vez.']);
L('surfe', 'sf_flat', '', 'Mar parado', 'Faltam seis minutos, você precisa de uma onda e o mar virou uma mesa. Uma gaivota pousou na água, por falta de opção.',
  ['Esperar no mesmo lugar', 1, 'Aos cinco minutos e quarenta o horizonte fez uma ruga. A ruga era sua.', 'A gaivota foi embora. A onda não veio.'],
  ['Remar para o outro lado da praia', 3, 'Você cruzou a baía inteira, e a única série da tarde abriu lá.', 'Você cruzou a baía inteira, e a única série da tarde abriu onde você estava.'],
  ['Pegar qualquer coisa', 2, 'Uma onda no joelho, seis batidas nela. Os juízes tiveram pena e respeito, e somaram.', 'Uma onda no joelho. Bateu no joelho.']);
L('surfe', 'sf_tubo', '', 'O tubo', 'A onda dobrou por cima de você. Lá dentro é verde, faz barulho de trem, e a saída tem o tamanho de uma janela de banheiro.',
  ['Ficar até o fim', 3, 'Você sumiu por cinco segundos. A praia contou em voz alta. Saiu junto com o vento, de braço aberto.', 'A janela do banheiro fechou.'],
  ['Sair cedo e emendar uma batida', 1, 'Dois segundos de tubo e uma pancada na crista. Somou bem.', 'Você saiu cedo. Era um tubo de dez, visto por fora.'],
  ['Passar a mão na parede e frear lá dentro', 2, 'Dois dedos na água, feito quem alisa um bicho. O bicho deixou.', 'Dois dedos a mais, e o bicho virou.', ['t', '🌊 Dentro do tubo', 'Saia na hora certa. Cedo demais vale pouco, tarde demais fecha.']]);
L('surfe', 'sf_aereo', '-cad', 'O aéreo', 'A rampa armou na sua frente. Dá para voar por cima dela ou bater nela como todo mundo.',
  ['Voar com giro inteiro', 3, 'A prancha deu a volta colada no seu pé e pousou na espuma. A praia levou um segundo para acreditar.', 'Você deu a volta. A prancha deu outra.'],
  ['Voar baixo, sem giro', 2, 'Um palmo de ar, pouso macio. Um palmo já é ar.', 'Um palmo de ar e um pouso que era só areia e água.'],
  ['Bater forte na crista', 1, 'Abriu um leque de água que molhou o fotógrafo no barco.', 'A crista bateu de volta.']);
L('surfe', 'sf_quebrou', '', 'Duas pranchas', 'A onda fechou e agora você tem duas pranchas, uma de cada tamanho. Faltam nove minutos.',
  ['Nadar até a praia e pegar a reserva', 1, 'Três minutos de correria na areia, e você voltou para a onda certa com a prancha certa.', 'Três minutos de correria na areia. Vieram as três melhores ondas da tarde.'],
  ['Pegar uma onda de peito', 3, 'Sem prancha, de braço esticado, a onda inteira. Não valeu nota, mas {adv} parou para olhar e perdeu a vez.', 'Você engoliu a onda inteira, de dentro para fora.'],
  ['Surfar no pedaço maior', 2, 'O pedaço maior tinha um metro e trinta. Você fez dele um tapete voador.', 'O pedaço maior afundou com dignidade.']);
L('surfe', 'sf_bicho', '-cad -pro', 'Barbatana', 'A sirene tocou: viram uma barbatana. Ninguém sabe se é golfinho. Você está sentad<o|a> na prancha, com as duas pernas na água.',
  ['Recolher as pernas e assobiar', 1, 'Era um golfinho, com filhote. Ficaram dez minutos. Quando a prova voltou, você era a pessoa mais calma do oceano.', 'Era um golfinho. A sua perna só acreditou de noite.'],
  ['Remar para fora com calma de cinema', 2, 'Você saiu da água sem pressa, na frente das câmeras. Correu só depois da duna.', 'A calma de cinema durou quatro braçadas.'],
  ['Ficar e perguntar se dá para continuar', 3, 'Era um golfinho. {Adv} não quis voltar para a água, e você teve o mar inteiro.', 'Era um golfinho, mas você surfou o resto com os pés encolhidos.']);
L('surfe', 'sf_leash', '', 'A cordinha arrebentou', 'A cordinha {cad:do tornozelo|do braço} arrebentou, e a sua prancha está indo para a praia sem você, muito bem, por sinal.',
  ['Nadar atrás', 1, 'Você alcançou na espuma. A próxima série te encontrou no lugar, molhad<o|a> e pronto<|a>.', 'A sua prancha surfou melhor que você e foi até o calçadão.'],
  ['Pedir ajuda para um banhista', 2, 'Um menino de boia te devolveu a prancha e pediu autógrafo nela. Você assinou com parafina.', 'O menino de boia ficou com ela. Tinha cara de quem ia devolver.'],
  ['Continuar sem cordinha', 3, 'Sem cordinha você não podia cair. Então não caiu.', 'Sem cordinha, cada queda virou um passeio.']);
L('surfe', 'sf_troca', '', 'Trocar a nota', 'Valem as suas duas melhores ondas. Você tem um sete e um quatro. O quatro está ali, te olhando.',
  ['Procurar um nove', 3, 'Veio parede, você bateu nela cinco vezes. Nove e um. O quatro foi aposentado.', 'Você procurou um nove e achou três quatros.'],
  ['Procurar um seis', 1, 'Seis e dois, sem brilho, no bolso. A conta fechou.', 'Seis é uma nota que precisa de onda.'],
  ['Atrapalhar {adv}, dentro da regra', 2, 'Você usou a prioridade como guarda-chuva. {Adv} não achou uma onda sequer até a sirene.', 'Dentro da regra, por pouco. O juiz achou que por menos.']);
L('surfe', 'sf_pedra', '', 'Fundo de pedra', 'O fundo aqui é pedra e fica a meio metro. A onda é perfeita justamente por causa disso.',
  ['Dropar no lugar mais raso', 3, 'A pedra passou embaixo, dava para ver os ouriços. Ninguém mais teve coragem daquele ponto.', 'A pedra não estava embaixo. Estava em toda parte.'],
  ['Ficar um pouco mais para o fundo', 1, 'Meio metro a menos de onda, {cad:uma perna inteira|um braço inteiro} a mais.', 'Um pouco mais para o fundo, a onda era um pouco outra.'],
  ['Observar {adv} primeiro', 2, '{Adv} mostrou o caminho, com sangue no pé. Você fez igual, com o pé inteiro.', '{Adv} foi lindamente, e o tempo acabou enquanto você olhava.']);
L('surfe', 'sf_local', '', 'O dono do pico', 'Um senhor de setenta anos, dono de um quiosque, te disse para esperar embaixo do coqueiro torto. Os mapas da equipe dizem outra coisa.',
  ['Acreditar no quiosque', 2, 'Embaixo do coqueiro torto a corrente faz uma curva. Vieram quatro ondas seguidas, e ele acenou de lá.', 'O coqueiro torto era outro. Tem três.'],
  ['Acreditar no mapa', 1, 'O mapa custou caro e estava certo. O senhor do quiosque negou ter dito qualquer coisa.', 'O mapa era do ano passado. O coqueiro era deste.'],
  ['Alternar entre os dois', 3, 'Você pegou a melhor de cada lugar, e chegou nos dois na hora certa, por puro milagre.', 'Você pegou a corrente entre os dois.']);
L('surfe', 'sf_vento', '', 'O vento virou', 'O vento mudou de lado, e o mar, que estava penteado, acordou de cabelo ruim.',
  ['Trocar para a prancha maior', 1, 'A maior passou por cima da bagunça. Pareceu até que o mar estava bom.', 'A maior virou uma vela. Você quase foi parar em outro país.'],
  ['Usar a bagunça como rampa', 3, 'Cada solavanco virou um pulinho, e cada pulinho, um décimo.', 'Um dos solavancos tinha um solavanco em cima.'],
  ['Pegar só as primeiras da série', 2, 'As primeiras chegam mais lisas. Você decorou isso num domingo de chuva, anos atrás.', 'As primeiras chegam menores também.']);
L('surfe', 'sf_sirene', '', 'A sirene', 'Dez segundos para o fim. A onda está subindo atrás de você. Se {cad:ficar em pé|entrar nela} antes da sirene, vale.',
  ['Remar com tudo', 2, 'Você {cad:levantou|remou} no nono segundo e surfou com a sirene tocando. A praia desceu correndo para a água.', 'Você {cad:levantou|entrou} junto com a sirene. O juiz ficou com a sirene.', ['t', '📢 Antes da sirene', 'Fique em pé antes do fim. Pare no ponto.']],
  ['Entrar atrasad<o|a>, no lugar mais em pé', 3, 'Foi mais queda do que descida, mas {cad:os seus pés chegaram|a sua prancha chegou} antes da água.', 'Foi mais queda do que descida.'],
  ['Deixar passar e confiar na soma', 1, 'A soma bastou por oito centésimos. Você comemorou sentad<o|a>, boiando.', 'A soma não bastou por oito centésimos. Vai lembrar dessa onda em consultório de dentista.']);
L('surfe', 'sf_cad', 'cad', 'A turma da água', 'Duas pessoas te ajudam a passar a arrebentação e soltam a prancha na hora certa. Você surfa deitad<o|a>, com o peito no bico e o nariz a um palmo do mar.',
  ['Pedir para soltarem mais no crítico', 3, 'Soltaram na boca da onda. A essa altura do mar tudo parece duas vezes maior e duas vezes mais rápido, e você gritou o caminho todo.', 'Soltaram na boca da onda, e ela fechou a boca.'],
  ['Escolher a direita, a mais comprida', 1, 'Dois minutos de onda. Quando acabou, a turma da água era um pontinho comemorando.', 'Comprida e mole. A nota também.'],
  ['Virar no ombro e cruzar de volta', 2, 'Só com o peso do ombro você riscou um S inteiro na parede.', 'O S saiu sem a segunda curva.']);
L('surfe', 'sf_vis', 'vis', 'Pela voz e pelo pé', 'Quem te acompanha na água grita "agora", e o resto é seu: o peso, o barulho, o vento na orelha do lado da parede.',
  ['Ir no "agora"', 1, 'A onda te empurrou nas costas como quem reconhece alguém. Você foi até a areia.', 'O "agora" veio, o vento comeu metade, e você ouviu "ora".'],
  ['Sentir a prancha levantar e ir antes', 3, 'O seu pé soube meio segundo antes da voz. {Adv} ainda estava olhando para o horizonte.', 'O que levantou a prancha foi a marola de um barco.'],
  ['Encostar a mão na parede e seguir o som', 2, 'A mão foi lendo a onda inteira, linha por linha.', 'A linha acabou no meio da frase.']);
L('surfe', 'sf_pro', 'pro bra', 'O encaixe', 'O mar está frio e o corpo encolhe. A sua base, que levou três anos para ficar do jeito certo, hoje está um dedo diferente.',
  ['Pegar duas ondas pequenas para acertar', 1, 'Na segunda o corpo achou o dedo que faltava. A terceira foi a boa.', 'Quando o corpo achou, tinha acabado o tempo.'],
  ['Mudar a posição do pé de trás', 2, 'Mais aberto, mais baixo. Ficou feio e grudou.', 'Mais aberto, mais baixo, mais molhado.'],
  ['Ir na maior de cara', 3, 'Na maior não dá tempo de pensar em dedo.', 'Na maior, um dedo é muita coisa.']);

// =====================================================================
// VÔLEI DE PRAIA ({A} = parceiro de dupla)
// =====================================================================
L('praia', 'pr_sinal', '', 'Sinal nas costas', '{A}, de costas para você, mostrou os dedos: dois para baixo, um dobrado. Isso não está em nenhum combinado de vocês.',
  ['Fazer que sim e escolher um lado', 3, 'Era o lado certo. {A} jurou que o sinal era aquele desde sempre.', 'Você foi para um lado, e {A:ele|ela} também. A bola teve a quadra inteira.'],
  ['Pedir para repetir', 1, 'Era cãibra no dedo. Vocês riram, combinaram de verdade e fizeram o ponto.', '{Adv} também viu a repetição.'],
  ['Chamar {A} e cochichar', 2, 'Mão na boca, duas palavras. Vocês nem falaram de vôlei, e {adv} ficou se perguntando.', 'O cochicho passou do tempo. O juiz apitou.']);
L('praia', 'pr_vento', '', 'O vento', 'O vento está atravessado e forte. Toda bola alta sai para comprar cigarro e não volta.',
  ['Jogar tudo baixo', 1, 'Levantamento na altura do olho, ataque rápido. O vento ficou sem ter com o que brincar.', 'Baixo demais. A rede participou de três pontos.'],
  ['Sacar alto, contra o vento', 3, 'A bola subiu, parou, pensou e desceu em zigue-zague. {Adv} rodou embaixo dela feito cachorro procurando lugar.', 'A bola subiu, parou, pensou e voltou para vocês.'],
  ['Escolher o lado pior primeiro', 2, 'Vocês sofreram no começo e receberam o lado bom na hora de decidir.', 'O vento também trocou de lado.']);
L('praia', 'pr_sol', '', 'Sol na cara', 'Desse lado da quadra, quem recebe olha direto para o sol. {Adv} sabe, e está sacando uma bola que mora dentro dele.',
  ['Tampar o sol com a mão e receber com a outra', 3, 'Uma mão no sol, a outra na bola. Entrou nos melhores momentos do dia.', 'Você tampou o sol e a bola.'],
  ['Escutar a bola', 2, 'Ela assobia. Você recebeu de olho fechado, e {A} achou melhor não perguntar.', 'Ela assobia, e a torcida também.'],
  ['Trocar de lado com {A}', 1, '{A} tem óculos melhores e menos medo.', '{A} tem óculos melhores. Deixou na bolsa.']);
L('praia', 'pr_briga', '', 'Dupla de mal', '{A} não olha para você desde o segundo set, por causa de uma bola que era d{A:ele|ela}. Era de vocês <dois, e só existem vocês dois|duas, e só existem vocês duas>.',
  ['Pedir desculpa sem saber direito do quê', 1, '"Tá", disse {A}. É a palavra mais bonita que existe em cima da areia. Voltaram a jogar.', '"Você nem sabe do quê", disse {A}, com razão.'],
  ['Pegar todas as bolas do meio até a raiva passar', 3, 'Você jogou por dois durante oito pontos. No nono, {A} entrou na frente e gritou "minha". Era paz.', 'Você jogou por dois. Do outro lado jogaram <dois|duas>.'],
  ['Fazer aquela cara que sempre funciona', 2, '{A} segurou, segurou e riu. Perdão na areia dura uns quarenta minutos, e bastava.', 'A cara não funcionou. {A} tem outra igual.']);
L('praia', 'pr_mimica', '', 'Mímica', 'Na praia o treinador não pode falar durante o jogo. {P} está na arquibancada coçando a orelha esquerda, com urgência.',
  ['Sacar na esquerda', 2, 'Era isso. Depois {P} coçou o joelho, e era para sacar curto.', 'Era mosquito.'],
  ['Ignorar e jogar o de vocês', 1, 'Vocês <dois|duas> se entendem por sobrancelha. {P} desistiu e comprou um milho.', '{P} coçou a orelha direita também. Era importante.'],
  ['Perguntar com a mão "o quê?"', 3, '{P} apontou para o pé {dadv}. Tornozelo enfaixado. Vocês jogaram tudo daquele lado.', 'O juiz entendeu a mímica e deu um cartão para a arquibancada.']);
L('praia', 'pr_meio', '', 'Minha! Sua!', 'A bola vem exatamente no meio de vocês <dois|duas>. Você ouviu "minha". Pode ter sido você.',
  ['Ir', 2, 'Você foi, {A:ele|ela} parou, a bola subiu. O casamento perfeito é isso.', 'Vocês <dois|duas> foram. O galo na testa ficou igual, um de cada lado.'],
  ['Parar', 1, 'Você parou, e {A} já estava debaixo dela.', 'Vocês <dois|duas> pararam. A bola caiu no meio, com respeito.'],
  ['Gritar "nossa" e ver o que acontece', 3, '{A} tocou, você tocou, e saiu um levantamento que <nenhum dos dois|nenhuma das duas> sabe repetir.', 'Aconteceu areia.']);
L('praia', 'pr_blefe', '', 'Bloquear ou recuar', 'Você está na rede. {Adv} vai atacar e está te olhando. Dá para subir, dá para fingir que sobe e correr para trás.',
  ['Subir', 1, 'A sua mão estava no caminho. O resto é a bola descendo do lado de lá.', 'A sua mão estava no caminho do lado.'],
  ['Fingir e recuar', 2, '{Adv} largou por cima de um bloqueio que tinha ido embora. Você estava lá atrás, de braços abertos.', 'Você recuou, e {adv} bateu onde você não estava mais.'],
  ['Fingir que vai recuar e subir', 3, '{Adv} fez a conta certa para o blefe errado. Bola no peito {v:dele|dela}.', 'De tanto fingir você ficou no meio do caminho entre as duas coisas.', ['t', '🏐 Bloqueio', 'Suba no tempo do ataque.']]);
L('praia', 'pr_areia', '', 'Areia quente', 'A areia está a cinquenta graus. Todo mundo joga de meia, menos {adv}, que está descals{v:o|a} e sorrindo.',
  ['Pôr a meia', 1, 'Meia de cano alto na praia. Ridículo e fresco.', 'A meia encheu de areia. Cada pé pesa dois quilos.'],
  ['Tirar a meia também', 3, 'Doeu quatro pontos. Depois o pé calou, e {adv} parou de sorrir.', 'Doeu quatro pontos, e o quinto, e o sexto.'],
  ['Pedir água na quadra', 2, 'Molharam. Você ficou na parte molhada e deixou a seca para o outro lado.', 'Molharam o lado de lá.']);
L('praia', 'pr_alvo', '', 'Só em cima de um', 'Os últimos quinze saques foram em cima de {A}, que está pálid<o|a> e jura que está ótim<o|a>. Na praia é assim, escolhem um e cozinham.',
  ['Cobrir metade do lado {dA}', 2, 'Você tomou conta de sessenta por cento da quadra. {A} respirou, voltou e virou três.', 'Você cobriu o lado {dA}, e sacaram no seu.'],
  ['Atacar de segunda, para {A:ele|ela} não precisar bater', 3, 'Ninguém marcou a segunda bola. {A} sentou na areia por cinco segundos, entre um ponto e outro, feliz.', 'De segunda, na rede, três vezes.'],
  ['Pedir tempo e abanar {A} com a viseira', 1, 'Trinta segundos de viseira. A cor voltou, e a mão também.', 'Trinta segundos não abanam quinze saques.']);
L('praia', 'pr_corta', '', 'Diagonal curta', 'A bola está boa, a defesa está longe e existe uma diagonal curtinha, rente à rede. É a jogada mais bonita que existe e a que mais bate na antena.',
  ['A diagonal', 3, 'A bola caiu a um palmo da rede, do outro lado do mundo {dadv}.', 'A antena fez "toim".'],
  ['Bola comprida no fundo', 1, 'Ninguém mora no fundo. Ela caiu em cima da linha, sem pressa.', 'O fundo ia até mais ou menos ali.'],
  ['Pancada no corpo', 2, 'Bateu no ombro {dadv} e foi conhecer o mar.', 'Bateu no ombro {dadv} e subiu, perfeitinha, para a outra pessoa.']);
L('praia', 'pr_chuva', '', 'Chuva', 'Caiu o mundo. Na praia não se para por causa de chuva. A bola pesa o dobro, e a torcida virou nove guarda-sóis.',
  ['Mergulhar em tudo', 3, 'Você escorregou de barriga feito pinguim e defendeu quatro bolas. Os nove guarda-sóis te adoram.', 'O pinguim passou direto pela bola.'],
  ['Sacar rasteiro e esperar o erro', 1, 'A bola escorregou da mão {dadv} três vezes. Chuva é uma terceira pessoa na dupla.', 'A terceira pessoa trocou de time.'],
  ['Secar a bola na camiseta {dA}', 2, 'A camiseta {dA} estava mais seca que a sua. Um saque só, seco, no canto.', 'Nada estava seco havia vinte minutos.']);
L('praia', 'pr_final', '', 'Quinze no terceiro', 'Terceiro set, quatorze a treze para vocês. {A} te deu um tapa no ombro que doeu, e era carinho.',
  ['Sacar forte', 3, 'A bola pegou na linha do fundo e levantou uma poeirinha. Vocês <dois|duas> só entenderam quando o juiz apitou.', 'Passou da linha uma poeirinha.'],
  ['Sacar no meio e confiar no bloqueio {dA}', 1, '{A} subiu inteir<o|a>. Vocês caíram na areia sem combinar.', '{A} subiu inteir<o|a>. {Adv} foi por fora.'],
  ['Sacar curto', 2, '{Adv} mergulhou, tocou, e a bola morreu numa covinha da areia.', '{Adv} mergulhou e a bola não morreu, coitada.']);
L('praia', 'pr_oculos', '', 'Areia no olho', 'Areia nos dois olhos. O juiz te dá um minuto, e {A} se ofereceu para soprar.',
  ['Deixar {A} soprar', 2, 'Ficou uma cena íntima no telão. O olho limpou, e a praia aplaudiu por motivos variados.', '{A} soprou a areia de um olho para o outro.'],
  ['Lavar com a garrafa de água', 1, 'Meio litro na cara. Você voltou enxergando, com cara de banho.', 'Era isotônico de uva.'],
  ['Jogar assim mesmo', 3, 'Com um olho só você viu uma bola só, e era o bastante.', 'Com meio olho você viu duas, e foi na outra.']);
L('praia', 'pr_pro', 'pro', 'Areia fofa', 'Na areia fofa o pé da prótese afunda mais que o outro, e o salto sai torto. {Adv} já reparou e está sacando para te fazer correr.',
  ['Plantar mais cedo e saltar com o outro', 2, 'Um passo a menos, um salto a mais. Você apareceu em cima da rede com antecedência.', 'Você plantou cedo e a areia gostou da ideia.'],
  ['Trocar para o pé largo, de areia', 1, 'Parece um remo. {A} chama de "o pato". O pato fez cinco pontos.', 'O pato enroscou na linha da quadra.'],
  ['Defender lá atrás e deixar {A} na rede', 3, 'Você cobriu a quadra inteira, de um lado para o outro, e {adv} cansou de sacar no lugar errado.', 'Vocês trocaram de função no meio do ponto e ninguém avisou a bola.']);
L('praia', 'pr_bra', 'bra', 'Manchete', 'A sua manchete tem um desenho próprio. {Adv} mandou um saque estranho para ver o que acontece.',
  ['Receber com o lado de sempre', 1, 'Acontece um passe na mão. {Adv} anotou a informação.', 'O saque estranho era mais estranho do que você lembrava.'],
  ['Deixar bater no peito', 3, 'Peito, subida, cortada {dA}. O juiz conferiu a regra. Pode.', 'Peito, areia.'],
  ['Dar um passo e receber por cima', 2, 'De toque, com capricho. {A} nem precisou andar.', 'O toque saiu girando feito pião. O juiz não gosta de pião.']);

// ---------- segunda leva: carreiras compridas pedem repertório ----------
L('mesa', 'me_xicara', '-cad', 'Pé na mesa', 'Bola colada na rede. Você esticou tanto que apoiou a mão livre na mesa, e a mesa andou um dedo. O árbitro não sabe se viu.',
  ['Devolver o ponto', 1, 'Você devolveu o ponto. {Adv} devolveu o seguinte. O árbitro anotou os dois com cara de quem perdeu o controle.', 'Você devolveu o ponto. {Adv} agradeceu e fez mais três.'],
  ['Continuar a jogada, já que está ali', 2, 'A bola voltou, e você também. Ponto. A mesa foi medida e absolvida.', 'O árbitro decidiu que tinha visto.'],
  ['Mudar o jogo para o fundo', 3, 'Dois passos para trás e uma bola alta que caiu na linha. {Adv} olhou para cima tarde.', 'Dois passos para trás. {Adv} fez uma curtinha e foi buscar a toalha.']);
L('mesa', 'me_empunha', '-cad', 'O jeito de segurar', '{Adv} segura a raquete como quem segura um lápis. De perto da mesa é uma metralhadora. De longe, é um lápis.',
  ['Empurrar para longe da mesa', 1, 'Bola funda, funda, funda. {Adv} foi andando para trás até encostar na propaganda.', '{Adv} não foi para longe. Foi para cima.'],
  ['Atacar o cotovelo', 2, 'O cotovelo é onde o lápis não sabe o que fazer. Três pontos seguidos no mesmo lugar.', 'Você mirou no cotovelo e {v:ele|ela} tirou o cotovelo dali.'],
  ['Segurar igual, por um ponto', 3, 'Você virou a raquete na mão e devolveu do mesmo jeito. {Adv} riu, e quem ri perde o saque.', 'A raquete caiu. O público achou simpático.']);
L('mesa', 'me_multi', '', 'Barulho da outra mesa', 'Tem doze mesas no salão, e na do lado alguém grita a cada ponto. Já gritaram três vezes no meio do seu saque.',
  ['Sacar no meio do grito', 3, 'Você esperou o grito e sacou dentro dele. {Adv} não ouviu a bola sair.', 'Você sacou no grito e se assustou com ele também.', ['t', 'No meio do grito', 'Saque na hora exata']],
  ['Esperar passar', 1, 'Você quicou a bola onze vezes. Na décima segunda fez silêncio, e o ponto foi seu.', 'Não passou. Era aniversário de alguém.'],
  ['Pedir silêncio ao árbitro', 2, 'O árbitro foi até lá. Voltou com um pedido de desculpas e um pedaço de bolo.', 'O árbitro foi até lá e ficou assistindo.']);
L('mesa', 'me_troca', '', 'Quique duplo', 'A bola bateu duas vezes do seu lado, muito rápido, e você devolveu mesmo assim. Só você, {adv} e a mesa sabem.',
  ['Avisar', 1, 'Você avisou. O ginásio aplaudiu mais isso do que os pontos, e a sua mão ficou leve pelo resto do set.', 'Você avisou. É bonito perder um ponto assim. Dois já é menos.'],
  ['Seguir, ninguém reclamou', 2, '{Adv} achou que era efeito. Agora está com medo de um saque que não existe.', '{Adv} não disse nada. Passou a jogar com raiva, e jogou muito melhor.'],
  ['Usar a cara de espanto {dadv}', 3, 'Enquanto {v:ele|ela} apontava para a mesa, você já tinha feito o ponto seguinte.', '{Adv} apontou para a mesa, para você e para o árbitro. Os três concordaram.']);
L('xadrez', 'xa_torneira', '', 'O salão', 'Quarenta mesas, silêncio completo e uma torneira pingando no banheiro. Você já sabe o intervalo: sete segundos.',
  ['Pensar no ritmo da torneira', 2, 'Um lance a cada quatro pingos. {Adv} estava ouvindo a mesma torneira e não aguentou.', 'Você calculou dezoito pingos à frente. Os lances ficaram para trás.'],
  ['Ir fechar', 1, 'Você foi, fechou e voltou com a jogada pronta. As melhores ideias moram no corredor.', 'Você fechou e perdeu quatro minutos de relógio. O pingo continuou, por princípio.'],
  ['Sacrificar o cavalo antes que ele seja o próximo a pingar', 3, 'O cavalo entrou em h6, e o salão inteiro parou de anotar as próprias partidas.', 'O cavalo saiu pela porta da frente e ninguém foi atrás.']);
L('xadrez', 'xa_repete', '', 'A terceira vez', 'A posição já se repetiu duas vezes. Na terceira é empate. Você está um pouco pior e {adv} não percebeu nada disso.',
  ['Repetir e aceitar meio ponto', 1, 'Você repetiu, chamou o árbitro e mostrou a planilha. Meio ponto salvo de uma partida perdida.', 'Você repetiu, mas anotou um lance errado lá atrás. O árbitro virou a planilha de cabeça para baixo e balançou a sua.'],
  ['Desviar', 3, '{Adv} estava contando com o empate. O lance diferente caiu na mesa como um prato.', 'Você estava pior. Continuou pior, e por mais tempo.'],
  ['Fazer cara de quem está melhor', 2, '{Adv} olhou para a sua cara, olhou para a posição e acreditou na cara.', '{Adv} não olha para caras.']);
L('xadrez', 'xa_peao', '', 'O peão que ninguém viu', 'Do outro lado do tabuleiro, um peão seu andou quatro casas sem que ninguém comentasse. Faltam duas.',
  ['Empurrar mais uma', 2, 'Quando {adv} levantou a cabeça, já era uma dama.', 'Quando {adv} levantou a cabeça, ainda era um peão.'],
  ['Fazer barulho do outro lado', 1, 'Você ameaçou a torre com muita cerimônia. {Adv} defendeu a torre. O peão chegou em silêncio.', 'O barulho acordou todo mundo, inclusive quem cuidava do peão.'],
  ['Promover a cavalo', 3, 'Cavalo, e não dama. Era xeque. O salão levou uns vinte segundos para entender e fez "ah".', 'Você promoveu a cavalo por beleza. Beleza não dá mate sozinha.', ['s', 'O caminho do peão', 'Repita a sequência']]);
L('xadrez', 'xa_cafe', '', 'Café na mesa', 'Você esbarrou no copo. O café correu pela diagonal, molhou o bispo {dadv} e parou a uma casa do rei.',
  ['Secar com a própria manga', 1, 'Você secou peça por peça e aproveitou para olhar o tabuleiro de cabeça para baixo. Dali dava para ver o mate.', 'Você secou tudo e devolveu uma torre na casa errada. A discussão levou meia hora do seu relógio.'],
  ['Pedir desculpa e oferecer o seu café', 2, '{Adv} aceitou, relaxou e jogou os cinco lances seguintes como quem está numa varanda.', '{Adv} aceitou. Era a cafeína que faltava.'],
  ['Atacar pela diagonal molhada', 3, 'O café tinha razão. Era por ali.', 'O café não entende de xadrez.']);
L('judo', 'jd_sorr', '', 'O cumprimento', 'Vocês se curvaram, e {adv} demorou um segundo a mais lá embaixo. Pode ser respeito. Pode ser a sua faixa, que está do lado errado.',
  ['Demorar também', 1, 'Vocês ficaram curvad<os|as> por tanto tempo que o árbitro tossiu. {Adv} levantou primeiro e entrou primeiro, sem pensar.', 'Você demorou. {Adv} não estava mais lá embaixo.'],
  ['Atacar no primeiro passo', 3, 'Três segundos de luta. A televisão ainda estava mostrando a bandeira.', 'Três segundos de luta. Quem foi buscar pipoca ainda está na fila.'],
  ['Trocar a faixa de lado com calma', 2, 'Você arrumou a faixa olhando nos olhos {dadv}. Quando acabou, já tinha a manga.', 'Você arrumou a faixa. Era para ter arrumado a guarda.']);
L('judo', 'jd_canto', '', 'O técnico foi expulso', '{P} gritou fora de hora e o árbitro mandou {P:ele|ela} sair. Agora a sua cadeira de canto está vazia, com um caderno em cima.',
  ['Lutar olhando para a cadeira', 2, 'Você ouviu tudo o que a cadeira teria dito. Ombro, base, calma. Funcionou na ordem.', 'A cadeira não disse nada.'],
  ['Procurar {P} na arquibancada', 1, '{P} estava na fileira nove, fazendo mímica de golpe entre duas senhoras. Você entendeu o segundo gesto.', '{P} estava na fileira nove, discutindo com o segurança.'],
  ['Ganhar logo, para {P:ele|ela} não perder', 3, 'Você jogou, imobilizou e correu até o portão. {P} disse que tinha visto pela fresta.', 'A pressa era sua. O ponto, não.']);
L('boxe', 'bx_canhoto', '-cad', 'Pé com pé', '{Adv} luta de canhota. Os pés da frente se pisam a cada dez segundos, e quem pisar por fora manda na luta.',
  ['Brigar pelo lado de fora', 1, 'Meio passo, sempre meio passo. No segundo assalto {adv} estava de lado para você e de frente para ninguém.', 'Você foi para fora. {Adv} foi para mais fora.'],
  ['Direita por dentro', 2, 'A direita passou pelo meio da guarda como carta por baixo da porta.', 'O meio da guarda estava ocupado.', ['t', 'A direita', 'Solte na hora certa']],
  ['Pisar no pé e bater junto', 3, 'O árbitro olhou para o pé, e o resto do ginásio olhou para o queixo.', 'O árbitro olhou para o pé, apontou para o pé e tirou um ponto do pé.']);
L('boxe', 'bx_gongo', '', 'O gongo não tocou', 'Pelo seu relógio interno o assalto acabou faz quinze segundos. Alguém esqueceu o gongo. {Adv} também acha.',
  ['Continuar em guarda', 1, '{Adv} baixou os braços para reclamar. Você não. O gongo tocou logo depois, constrangido.', 'Você ficou em guarda. {Adv} também. Foram trinta segundos de duas pessoas esperando um sino.'],
  ['Aproveitar para bater mais três', 3, 'Um, dois, três, gongo. Os juízes anotaram os três.', 'Um, dois, contragolpe, gongo.'],
  ['Olhar para {P}', 2, '{P} fez que não com a cabeça e apontou para o corpo {dadv}, que estava aberto. Você confiou.', 'Você olhou para {P}. {Adv} olhou para o seu queixo.']);
L('boxe', 'bx_chao', '-cad', 'Água na lona', 'O balde do outro canto virou. Tem uma poça perto do córner vermelho e ninguém passou o pano.',
  ['Levar {adv} para a poça', 2, 'Você foi conduzindo a luta como quem estaciona um caminhão. {Adv} escorregou, e você estava lá para receber.', 'Você sabia onde estava a poça. O seu pé, não.'],
  ['Lutar no canto seco', 1, 'Você passou o assalto inteiro de costas para o lado bom. Luta feia, ponto limpo.', 'O canto seco era pequeno para o tamanho {dadv}.'],
  ['Fingir que escorregou', 3, 'Você dobrou o joelho. {Adv} veio para terminar e encontrou um gancho subindo.', 'Você fingiu que escorregou e escorregou.']);

L('atle', 'at_cbico', 'cad p100', 'O bico da frente', 'Três cadeiras na mesma linha. O que conta é a roda da frente, que tem a largura de um dedo.',
  ['Uma batida a mais, inteira', 1, 'Batida longa, até o fim do aro. A roda da frente passou primeiro, por um raio.', 'A batida foi inteira. A prova acabou na metade dela.'],
  ['Jogar o peito no joelho', 2, 'O corpo desceu, a cadeira pulou para a frente e a foto da chegada mostrou um pedaço de pneu. O seu.', 'O corpo desceu cedo, e a cadeira ficou esperando ele voltar.', ['t', 'A última batida', 'Bata na hora certa']],
  ['Duas curtas em vez de uma longa', 3, 'Tá, tá. Duas batidas no tempo de uma. O estádio ouviu, e {adv} também.', 'Tá. A segunda pegou no vento.']);
L('atle', 'at_carranque', 'cad p100', 'Do zero', 'Na cadeira de corrida a largada é a parte difícil: são dez quilos de cadeira parados, e você. As três primeiras batidas valem a prova inteira.',
  ['Curtas e pesadas', 1, 'Pã, pã, pã. Aos vinte metros você já estava na velocidade dos outros, só que na frente.', 'Pã, pã, e uma terceira que não achou o aro.'],
  ['Tronco lá embaixo, mão lá atrás', 2, 'Você deitou em cima dos joelhos e empurrou o chão para trás. {Adv} ainda estava saindo da inércia.', 'A roda da frente levantou. Bonito de ver, péssimo de correr.', ['L', 'A largada', 'Espere o verde e toque']],
  ['Quatro batidas em vez de três', 3, 'A quarta entrou onde ninguém bota. {P} contou pelo dedo, conferiu e sentou.', 'Quatro batidas pequenas somam duas.']);
L('atle', 'at_cpneu', 'cad', 'Um dedo de ar', 'Um dos seus pneus está mais cheio do que o outro. A diferença é de um dedo de ar, e a cadeira puxa para a esquerda.',
  ['Esvaziar o outro', 1, 'Os dois iguais, um pouco moles. A cadeira foi reta feito régua.', 'Os dois iguais. Iguais e murchos.'],
  ['Corrigir no braço a prova toda', 2, 'O braço direito trabalhou por dois e ainda sobrou para acenar.', 'Você corrigiu tanto que visitou a raia do vizinho.'],
  ['Pedir a bomba {aadv}', 3, '{Adv} emprestou, segurou o bico para você e perdeu a concentração por educação.', '{Adv} emprestou. A bomba era pior do que o pneu.']);
L('atle', 'at_cchuva', 'cad', 'Aro molhado', 'Garoou no aquecimento. Com o aro molhado a luva escorrega, e o barulho da batida fica diferente.',
  ['Bater mais embaixo', 2, 'Mais embaixo o aro ainda estava seco. {P} percebeu da arquibancada e não disse para ninguém.', 'Embaixo também tinha chovido.'],
  ['Passar cola na luva', 1, 'A luva grudou, soltou, grudou, soltou. Parecia fita adesiva, e andava feito trem.', 'A luva grudou. Demorou para soltar.'],
  ['Molhar de propósito e mudar o ritmo', 3, 'Batida mais longa, mais solta, quase um carinho. Funcionou melhor que no seco.', 'O aro agradeceu o banho e não ajudou em nada.', ['r', 'O ritmo da batida', 'Siga a cadência']]);
L('atle', 'at_cvento', 'cad p100', 'Vento de frente', 'Vento contra, dois metros por segundo. Sentad<o|a> você é menor do que quem corre em pé. É a hora de ser menor ainda.',
  ['Queixo no joelho', 1, 'Você sumiu atrás das próprias rodas. O vento passou por cima procurando alguém.', 'Você se dobrou tanto que o braço ficou sem espaço.'],
  ['Esperar a rajada passar para acelerar', 2, 'Aos sessenta metros o vento respirou, e você foi embora no meio da respiração.', 'O vento não respirou.'],
  ['Pôr a cara no vento', 3, 'Teimosia em estado puro. O telão mostrou os seus olhos, e a torcida levantou.', 'O vento tinha mais experiência.']);
L('atle', 'at_cdesc', 'cad pmar', 'A descida', 'Quilômetro doze, descida comprida. Uma cadeira de corrida passa dos sessenta por hora, e o freio é uma pecinha do tamanho de uma chave.',
  ['Deixar ir', 3, 'Sessenta e sete por hora, queixo no joelho, um cachorro latindo cada vez mais longe. Você abriu quarenta segundos.', 'Sessenta e sete por hora e uma tampa de bueiro.'],
  ['Freio de leve, de dedo', 1, 'Você desceu rápido e inteir<o|a>, na ordem contrária à que a adrenalina pedia.', 'O freio chiou a descida toda, e o pelotão desceu ouvindo.'],
  ['Colar em quem já conhece a rua', 2, '{Adv} treina naquela ladeira. Você copiou cada curva e agradeceu com um aceno.', '{Adv} conhecia a rua e uma saída à direita.']);
L('atle', 'at_cfuro', 'cad pmar', 'Quilômetro vinte e dois', 'O pneu da direita está perdendo ar, devagar. Você tem um reserva, uma espátula e gente chegando por trás.',
  ['Trocar agora', 1, 'Três minutos, com a boca segurando a espátula. Um senhor cronometrou da calçada e aprovou.', 'Você trocou em três minutos. O reserva também estava cansado.'],
  ['Ir com ele assim, até onde der', 3, 'Deu até a chegada. O pneu morreu dois metros depois, como quem cumpriu a palavra.', 'Deu até o vinte e quatro.'],
  ['Encher na bomba do posto', 2, 'O frentista encheu, limpou o seu número e perguntou se queria ver o óleo.', 'O posto era do outro lado do viaduto.']);
})();
