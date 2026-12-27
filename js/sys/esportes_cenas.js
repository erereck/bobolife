/* BoboLife — esportes: modalidades, professores, treinos, bastidores, vila, derrotas, pódio e a vida depois. Só texto e tabelas.
   O motor é js/sys/esportes.js. Macros iguais às de esportes_lances.js, mais: {N} seu nome · {C} quem torce em casa ("sua avó") ·
   {dC} "da sua avó" · {C:ele|ela} · {S} modalidade · {nS} "no judô" · {dS} "do judô" · {L} cidade dos jogos · {PA} seu país · {dPA} "do Brasil" ·
   {R} rival (primeiro nome) · {oR} {dR} {aR} rival com artigo · {R:ele|ela} · {pR} "do Japão" · {EQ} o seu equipamento */
'use strict';
(function () {
const B = window.B;
const D = B.obD = B.obD || {};

// =====================================================================
// MODALIDADES
// n nome · c como você é chamado · ic · e "no judô" · d "do judô" · g gancho · ini idade boa de começar · pk auge · fim última idade de seleção
// tp luta (quem perde a semifinal disputa o bronze) | race (final com oito) | mono (uma prova só) · fs nomes das três fases
// cl categorias do paradesporto · cn nome da prova por categoria · bg cenário · eq equipamento · lu onde tudo começa · dc quanto o corpo perde por ano
// =====================================================================
D.ESP = {
  judo: { n: 'Judô', c: 'judoca|judoca', ic: '🥋', e: 'no judô', d: 'do judô', g: 'Aprenda a cair antes de qualquer outra coisa', ini: [6, 14], pk: [21, 30], fim: 36, dc: 2.2, tp: 'luta', fs: ['Primeira luta', 'Semifinal', 'Final'], cl: ['vis'], cn: { vis: 'Judô para baixa visão' }, bg: 'gin', eq: 'o quimono', lu: 'no salão da igreja, com os bancos empilhados' },
  boxe: { n: 'Boxe', c: 'boxeador|boxeadora', ic: '🥊', e: 'no boxe', d: 'do boxe', g: 'O relógio do ginásio anda mais devagar que o do pulso', ini: [11, 18], pk: [21, 31], fim: 38, dc: 2.4, tp: 'luta', fs: ['Primeira luta', 'Semifinal', 'Final'], cl: ['cad', 'pro'], cn: { cad: 'Boxe em cadeira de rodas', pro: 'Boxe adaptado' }, bg: 'gin', eq: 'a luva', lu: 'nos fundos de uma oficina, com um pneu fazendo papel de saco' },
  mesa: { n: 'Tênis de mesa', c: 'mesatenista|mesatenista', ic: '🏓', e: 'no tênis de mesa', d: 'do tênis de mesa', g: 'Dá para competir até os sessenta, e tem quem faça', ini: [6, 16], pk: [20, 38], fim: 60, dc: 0.9, tp: 'luta', fs: ['Primeira rodada', 'Semifinal', 'Final'], cl: ['cad', 'pro', 'bra'], cn: { cad: 'Tênis de mesa em cadeira de rodas', pro: 'Tênis de mesa em pé, adaptado', bra: 'Tênis de mesa em pé, adaptado' }, bg: 'gin', eq: 'a raquete', lu: 'na mesa da cozinha, com dois livros de receita fazendo a rede' },
  xadrez: { n: 'Xadrez', c: 'enxadrista|enxadrista', ic: '♟️', e: 'no xadrez', d: 'do xadrez', g: 'Entrou nas Olimpíadas depois de cinquenta anos de abaixo-assinado', ini: [6, 18], pk: [22, 42], fim: 62, dc: 0.7, tp: 'mono', fs: ['Primeira rodada', 'Quinta rodada', 'Última rodada'], cl: ['cad', 'pro', 'bra', 'vis'], cn: { vis: 'Xadrez com tabuleiro tátil', cad: 'Xadrez', pro: 'Xadrez', bra: 'Xadrez' }, bg: 'sal', eq: 'o tabuleiro de bolso', lu: 'numa mesa de cimento da praça, contra um time de aposentados' },
  volei: { n: 'Vôlei', c: 'jogador de vôlei|jogadora de vôlei', ic: '🏐', e: 'no vôlei', d: 'do vôlei', g: 'É proibido segurar a bola, mesmo quando dá vontade', ini: [9, 15], pk: [22, 32], fim: 38, dc: 2, tp: 'luta', eqp: 1, fs: ['Fase de grupos', 'Semifinal', 'Final'], cl: ['cad', 'pro', 'bra'], cn: { cad: 'Vôlei sentado', pro: 'Vôlei sentado', bra: 'Vôlei sentado' }, bg: 'gin', eq: 'a joelheira', lu: 'na quadra da escola, com a rede amarrada num pé de manga' },
  basq: { n: 'Basquete', c: 'jogador de basquete|jogadora de basquete', ic: '🏀', e: 'no basquete', d: 'do basquete', g: 'A altura ajuda, a teimosia também', ini: [8, 15], pk: [22, 32], fim: 38, dc: 2.1, tp: 'luta', eqp: 1, fs: ['Fase de grupos', 'Semifinal', 'Final'], cl: ['cad', 'pro'], cn: { cad: 'Basquete em cadeira de rodas', pro: 'Basquete em cadeira de rodas' }, bg: 'gin', eq: 'o tênis', lu: 'numa quadra com um aro só, e torto' },
  nata: { n: 'Natação', c: 'nadador|nadadora', ic: '🏊', e: 'na natação', d: 'da natação', g: 'Você, a água e umas quarenta mil viradas', ini: [6, 13], pk: [19, 27], fim: 34, dc: 2.6, tp: 'race', fs: ['Eliminatória', 'Semifinal', 'Final'], cl: ['cad', 'pro', 'bra', 'vis'], cn: { cad: 'Natação adaptada', pro: 'Natação adaptada', bra: 'Natação adaptada', vis: 'Natação para baixa visão' }, bg: 'pis', eq: 'a touca', lu: 'numa piscina de vinte metros que o clube jura ter vinte e cinco', pv: { ppis: ['200 metros livre', 'Piscina, raia e azulejo'], pabe: ['Águas abertas', 'Dez quilômetros de mar, com cotovelada'] } },
  atle: { n: 'Atletismo', c: 'corredor|corredora', ic: '🏃', e: 'no atletismo', d: 'do atletismo', g: 'Correr todo mundo corre, até alguém marcar o tempo', ini: [9, 18], pk: [21, 31], fim: 37, dc: 2.2, tp: 'race', fs: ['Eliminatória', 'Semifinal', 'Final'], cl: ['cad', 'pro', 'bra', 'vis'], cn: { cad: 'Atletismo em cadeira de corrida', pro: 'Atletismo com lâmina', bra: 'Atletismo adaptado', vis: 'Atletismo com guia' }, bg: 'pista', eq: 'a sapatilha', lu: 'numa pista de terra em volta de um campo com bode', pv: { p100: ['100 metros', 'Dez segundos para quatro anos de treino'], pdis: ['Salto em distância', 'Uma tábua, uma areia e uma trena'], pmar: ['Maratona', 'Quarenta e dois quilômetros. Ninguém obrigou'] } },
  gin: { n: 'Ginástica', c: 'ginasta|ginasta', ic: '🤸', e: 'na ginástica', d: 'da ginástica', g: 'Começa cedo, acaba cedo e dói no meio', ini: [5, 10], pk: [16, 23], fim: 30, dc: 4, tp: 'race', fs: ['Classificatória', 'Final, primeiro aparelho', 'Final, último aparelho'], cl: ['bra', 'pro', 'vis'], cn: { bra: 'Ginástica adaptada', pro: 'Ginástica adaptada', vis: 'Ginástica para baixa visão' }, bg: 'gin', eq: 'o protetor de mão', lu: 'num ginásio com um colchão bom e o resto com história para contar' },
  skate: { n: 'Skate', c: 'skatista|skatista', ic: '🛹', e: 'no skate', d: 'do skate', g: 'O único esporte em que o rival bate palma', ini: [7, 16], pk: [16, 27], fim: 38, dc: 2.2, tp: 'race', fs: ['Eliminatória', 'As voltas da final', 'A última manobra'], cl: ['cad', 'pro', 'bra', 'vis'], cn: { cad: 'Skate em cadeira de rodas', pro: 'Skate adaptado', bra: 'Skate adaptado', vis: 'Skate para baixa visão' }, bg: 'rua', eq: 'o shape', lu: 'no estacionamento do mercado, depois que ele fecha' },
  surfe: { n: 'Surfe', c: 'surfista|surfista', ic: '🏄', e: 'no surfe', d: 'do surfe', g: 'Metade do esporte é esperar', ini: [7, 17], pk: [19, 33], fim: 44, dc: 1.6, tp: 'luta', fs: ['Primeira bateria', 'Semifinal', 'Final'], cl: ['cad', 'pro', 'bra', 'vis'], cn: { cad: 'Surfe adaptado', pro: 'Surfe adaptado', bra: 'Surfe adaptado', vis: 'Surfe para baixa visão' }, bg: 'mar', eq: 'a prancha', lu: 'numa praia a duas horas de ônibus, com uma prancha emprestada de isopor' },
  praia: { n: 'Vôlei de praia', c: 'jogador de vôlei de praia|jogadora de vôlei de praia', ic: '🏖️', e: 'no vôlei de praia', d: 'do vôlei de praia', g: 'É um casamento, só que com areia', ini: [11, 20], pk: [23, 34], fim: 41, dc: 1.8, tp: 'luta', eqp: 2, fs: ['Fase de grupos', 'Semifinal', 'Final'], cl: ['pro', 'bra'], cn: { pro: 'Vôlei de praia em pé, adaptado', bra: 'Vôlei de praia em pé, adaptado' }, bg: 'mar', eq: 'a viseira', lu: 'numa quadra de areia de construção, atrás do posto' }
};
D.ORD = ['judo', 'nata', 'atle', 'gin', 'volei', 'basq', 'praia', 'skate', 'surfe', 'boxe', 'mesa', 'xadrez'];
D.CLASSE = {
  cad: ['🧑‍🦽', 'Uso cadeira de rodas', 'Cadeira de rodas'], pro: ['🦿', 'Uso prótese na perna', 'Prótese na perna'],
  bra: ['💪', 'Tenho um braço diferente do outro', 'Diferença num braço'], vis: ['🕶️', 'Tenho baixa visão', 'Baixa visão']
};
D.PARA = 'Os jogos são os mesmos, na mesma cidade e no mesmo mês. A medalha pesa igual, o prêmio é igual, e o professor grita igual.';
D.SEDES = ['Lisboa', 'Cidade do México', 'Nairóbi', 'Seul', 'Toronto', 'Buenos Aires', 'Roma', 'Istambul', 'Osaka', 'Casablanca', 'Berlim', 'Lima', 'Melbourne', 'Mumbai', 'Copenhague', 'Luanda', 'Montreal', 'Hanói', 'Salvador', 'Atenas'];
D.SEDEP = { 'Lisboa': 'PT', 'Cidade do México': 'MX', 'Seul': 'KR', 'Toronto': 'CA', 'Buenos Aires': 'AR', 'Roma': 'IT', 'Osaka': 'JP', 'Berlim': 'DE', 'Melbourne': 'AU', 'Luanda': 'AO', 'Montreal': 'CA', 'Salvador': 'BR' };
D.SEDEN = { 'Cidade do México': 'da' };
D.GENT = { BR: 'brasileiro|brasileira', PT: 'português|portuguesa', US: 'americano|americana', AR: 'argentino|argentina', JP: 'japonês|japonesa', IT: 'italiano|italiana', FR: 'francês|francesa', DE: 'alemão|alemã', ES: 'espanhol|espanhola', MX: 'mexicano|mexicana', GB: 'inglês|inglesa', CA: 'canadense|canadense', AO: 'angolano|angolana', KR: 'coreano|coreana', AU: 'australiano|australiana', BO: 'boboniano|boboniana' };
D.DPA = { BR: 'do Brasil', PT: 'de Portugal', US: 'dos Estados Unidos', AR: 'da Argentina', JP: 'do Japão', IT: 'da Itália', FR: 'da França', DE: 'da Alemanha', ES: 'da Espanha', MX: 'do México', GB: 'da Inglaterra', CA: 'do Canadá', AO: 'de Angola', KR: 'da Coreia do Sul', AU: 'da Austrália', BO: 'da Bobônia' };
D.UF = ['paulista|paulista', 'gaúcho|gaúcha', 'mineiro|mineira', 'baiano|baiana', 'pernambucano|pernambucana', 'paranaense|paranaense', 'cearense|cearense', 'carioca|carioca', 'paraense|paraense', 'goiano|goiana', 'catarinense|catarinense', 'capixaba|capixaba', 'potiguar|potiguar', 'amazonense|amazonense'];
D.NIVEL = ['Turma do bairro', 'Clube da cidade', 'Circuito nacional', 'Seleção'];

// =====================================================================
// PROFESSOR
// =====================================================================
D.PROF = { m: ['Seu Nilo', 'Seu Ademir', 'Seu Valdir', 'Mestre Tonho', 'Seu Genival', 'Mestre Ariosto', 'Seu Waldemar', 'Seu Jurandir'], f: ['Dona Zuleica', 'Dona Marluce', 'Dona Iracy', 'Tia Lurdes', 'Dona Neide', 'Dona Conceição', 'Dona Odete', 'Tia Ivone'] };
// [jeito, bordão, o que o motor lembra]
D.JEITO = [
  ['Tem um apito sem bolinha e grita por cima dele.', 'De novo.'],
  ['Fala baixo. É quando fala baixo que dá medo.', 'Eu vi. Faz outra vez.'],
  ['Dá aula de avental, porque sai direto para a padaria.', 'Café depois.'],
  ['Anota tudo num caderno de receitas, entre um bolo e outro.', 'Errou bonito. Agora acerta feio.'],
  ['Chama todo mundo de "criatura", para não errar o nome.', 'Respira, criatura.'],
  ['Chega sempre dez minutos antes e reclama que você atrasou.', 'Cedo é cinco. Cinco é tarde.'],
  ['Tem um joelho que prevê chuva e nunca errou.', 'Dorme cedo e me liga se chover.']
];
D.HIST = [
  'No ano da seletiva {P:dele|dela}, o ônibus quebrou na serra. Eram onze horas de estrada e faltavam quatro. {P} guarda a passagem dentro de um livro de receitas e nunca mais andou na janela.',
  '{P} largou o esporte aos dezenove anos para cuidar da mãe. Cuidou vinte e dois. A primeira turma nasceu na sala dela, com o sofá arrastado.',
  '{P} nunca competiu na vida. Aprendeu tudo num livro traduzido do russo a que faltavam as últimas páginas. Por isso {P:ele|ela} sempre para o treino de repente.',
  '{P} foi reserva da seleção por três anos e viajou uma vez. Conheceu o aeroporto, o hotel e o banco. Diz que o banco era ótimo.',
  '{P} perdeu a vaga {P:dele|dela} para o melhor amigo, por um nada. O amigo foi, perdeu de primeira e mandou um cartão-postal. O cartão está na geladeira {P:dele|dela} até hoje.',
  '{P} tinha uma loja de material de construção. Trocou um caminhão de areia pelo primeiro equipamento da turma. A loja fechou. A turma não.'
];
// o dia em que alguém reparou em você
D.COMECO = {
  judo: ['Você caiu dezenove vezes na primeira aula. {P} contou e disse que as três últimas foram boas.', '{P} mandou você derrubar uma pessoa com o dobro do seu tamanho. Você não derrubou, mas também não largou a gola. {P} anotou isso.'],
  boxe: ['Você acertou o saco, o saco voltou e acertou você. {P} riu pela primeira vez no ano e te deu uma luva que era de outra pessoa.', '{P} mandou você {cad:pular corda|bater no saco} por cinco minutos. Você achou que tinham sido vinte. "Volta amanhã", disse {P:ele|ela}.'],
  mesa: ['{P} sacou, e você ficou olhando para o lugar por onde a bola tinha passado. No décimo saque, encostou nela. {P} serviu suco.', 'Você ganhou da turma toda na mesa da cozinha. {P} jogou de chinelo no lugar da raquete e ganhou de você.'],
  xadrez: ['Os três aposentados da praça te deram mate em quatro, sete e onze lances. {P}, que assistia de um banco, comentou que era uma evolução.', 'Você perguntou por que o cavalo anda daquele jeito. {P} fechou o jornal. "Senta", disse {P:ele|ela}.'],
  volei: ['A sua primeira manchete foi parar no telhado. {P} mediu a distância com os olhos e não falou nada do erro. Falou da força.', 'Você passou a aula inteira buscando bola. Na última, devolveu de primeira. {P} parou de olhar para <os outros|as outras>.'],
  basq: ['Você errou quinze arremessos naquele aro torto e quis tentar o décimo sexto. {P} desligou a moto e voltou.', '{P} jogou a bola para você sem avisar. Você pegou. "Reflexo não se ensina", disse {P:ele|ela}. "O resto dá trabalho."'],
  nata: ['Você atravessou a piscina engolindo metade dela. {P} esperou do outro lado com uma toalha e uma ficha de inscrição.', '{P} te jogou uma pranchinha e virou de costas para atender o telefone. Quando voltou, você estava na terceira volta.'],
  atle: ['Você correu atrás do bode que mora no campo, e {P} estava com o cronômetro ligado para outra pessoa. Olhou para ele duas vezes.', 'Mandaram dar uma volta na pista. Você deu quatro, porque ninguém disse para parar. {P} tinha saído para tomar café.'],
  gin: ['Você fez uma ponte, uma estrela e uma queda, nessa ordem. {P} pediu para ver de novo a queda. "Caiu com o pé esticado", disse {P:ele|ela}.', 'O colchão bom estava ocupado. Você treinou no ruim, sem reclamar, a tarde toda. {P} reparou no colchão.'],
  skate: ['Você caiu da mesma guia vinte vezes. O segurança do mercado, que ia te expulsar, sentou para ver a vigésima primeira. O segurança era {P}.', 'Você emprestou o skate de um primo e devolveu três semanas depois. {P} estava na pista e perguntou quem tinha te ensinado aquilo. Ninguém.'],
  surfe: ['A prancha de isopor partiu ao meio na primeira onda. Você voltou para a segunda com metade. {P} viu da areia e foi buscar uma prancha de verdade.', 'Você passou a manhã tomando caldo e saiu do mar perguntando a que horas começava no dia seguinte. {P} deixou a chave do quiosque com você.'],
  praia: ['Faltou gente e te chamaram para completar. {P} fazia a súmula num guardanapo e escreveu o seu nome certo, o que é raro.', 'Você mergulhou numa bola que já tinha caído. {P} disse que bola caída ainda conta, se a pessoa for teimosa.']
};
// cinco da manhã, modalidade por modalidade
D.TREINO = {
  judo: ['Cinco da manhã. O tatame está gelado e tem cheiro de meia de três gerações. Hoje são duzentas entradas de golpe, sem jogar ninguém.', '{P} amarrou uma faixa velha no poste. O poste é a sua dupla até as seis e meia, e tem uma base excelente.', 'Dia de aprender a cair de costas, de lado, de frente e, segundo {P}, com educação.', 'Treino de solo. Quarenta minutos com o joelho de alguém na sua orelha, falando de novela.', 'Chegaram três faixas-pretas de fora. {P} te colocou contra os três. O café da manhã foi gelo.'],
  boxe: ['Corda, sombra, saco, corda. {P} segura a manopla com uma mão e o pão com a outra.', 'Cinco da manhã e você está correndo atrás da bicicleta {dP}, que tem marcha.', 'Hoje é dia de apanhar com método. {P} chama de "defesa".', 'Sombra na frente do espelho. O espelho está rachado e você luta contra quatro de você, e um deles é canhoto.', 'Abdominal até o cachorro da oficina desistir de lamber a sua cara. Ele não desiste.'],
  mesa: ['Um balde com trezentas bolinhas. {P} saca todas, e depois vocês {PP:dois|duas} catam todas. Catar é a pior parte.', 'Treino de pé, sem bola. Quem passa na rua vê você dançar de lado em volta de uma mesa vazia.', 'Hoje só saque. Você tem dezessete, e {P} disse que quatro prestam.', 'Bolinha de três cores ao mesmo tempo. Você só pode devolver a laranja, e o seu cérebro pediu demissão.', '{P} trocou a borracha da sua raquete e não contou de que lado. Descubra.'],
  xadrez: ['Cinco da manhã, um tabuleiro, um café e a mesma posição desde ontem. As pretas têm uma saída. {P} jura.', 'Hoje são oitenta problemas de mate em três. No sexagésimo você começou a ver mate no azulejo do banheiro.', 'Partida às cegas, com {P} ditando os lances da cozinha enquanto frita ovo.', 'Você decorou uma abertura inteira, com todas as variantes, e esqueceu o aniversário de três pessoas.', '{P} te fez correr quatro quilômetros. "Você perde na quinta hora", disse {P:ele|ela}. "A quinta hora é {cad:perna|fôlego}."'],
  volei: ['Cinco da manhã, trezentas manchetes contra a parede do ginásio. A parede não erra uma.', '{par:Salto em cima de caixote. O caixote de hoje é maior que o de ontem|Manchete com bola de dois quilos. A de hoje pesa mais que a de ontem}, e {P} diz que é impressão sua.', 'Treino de recepção. {P} subiu numa cadeira e está sacando com raiva de alguma outra coisa.', 'Hoje ninguém pode falar durante o jogo. Descobriram que o time se entende melhor assim, e ficou um clima.', 'Bloqueio, {par:passo|arrasto}, bloqueio, {par:passo|arrasto}. O seu ombro já sabe o caminho e vai reclamando.'],
  basq: ['Quinhentos arremessos antes da aula. {P} conta em voz alta e recomeça do zero quando alguém espirra.', 'Só bandeja com a mão errada. A mão errada ficou ofendida com o nome.', 'Vai e volta: {par:correr|rodar} até uma linha, voltar, ir até a outra e se perguntar por quê.', 'O aro torto te ensinou a mirar um palmo para a esquerda. No aro certo, {P} está te ensinando a esquecer.', 'Defesa {par:em posição baixa|sem tirar a mão do aro} por vinte minutos. {par:As coxas mandaram|Os ombros mandaram} um comunicado.'],
  nata: ['Cinco da manhã. A piscina está a vinte e dois graus, e a bomba de aquecimento "chega semana que vem" desde que você nasceu.', 'Seis mil metros. No quilômetro quatro você já resolveu todos os seus problemas e arrumou dois novos.', 'Treino com camiseta, para pesar. {P} anda na borda no mesmo ritmo, de guarda-chuva.', '{cad:Só perna, com a pranchinha|Só braço, com a boia no joelho}. A raia ao lado é a hidroginástica, e elas te passaram uma vez.', 'O seu cabelo está verde, o seu cheiro é de cloro e um cachorro na rua te estranhou.'],
  atle: ['Cinco da manhã, neblina na pista de terra. O bode está na raia três e não pretende sair.', 'Tiros de trezentos metros. São dez. No sexto você viu um parente que já morreu, e ele mandou continuar.', 'Subida de ladeira com um pneu amarrado na {cad:cintura|cadeira}. As crianças da rua te chamam pelo nome do pneu.', 'Dia de técnica: {cad:joelho, braço, pé, queixo|ombro, punho, aro, queixo}. {P} filma no celular e revê com você, sem piedade e sem som.', 'Chuva. {P} abriu o guarda-chuva e disse que a pista não derrete.'],
  gin: ['Duas horas de parada de mão contra a parede. Você já conhece o teto do ginásio melhor que o da sua casa.', 'Hoje é flexibilidade. {P} apoiou o peso nas suas costas e perguntou como vai a escola.', 'Quarenta saídas do aparelho, todas no colchão ruim, para o bom parecer uma nuvem.', 'Você caiu do mesmo jeito doze vezes. Na décima terceira caiu de outro, e {P} chamou de progresso.', 'Esparadrapo em cinco dedos, calo em três. Você escreve com os outros dois.'],
  skate: ['Cinco da manhã, porque às sete o estacionamento enche. A mesma manobra, cem vezes, e o vigia noturno batendo palma no fim do turno.', 'Choveu. Você treinou no corredor do prédio em cima de um tapete. O síndico fez um cartaz com o seu desenho.', 'Hoje é dia de cair certo. {P} te filma rolando e corrige o ombro.', 'A borda da praça ganhou uma fileira de pinos para ninguém andar. Você achou outra borda, oito quarteirões depois.', 'Uma tarde só para um corrimão. Ele ganhou vinte e nove, você ganhou uma, e foi a última.'],
  surfe: ['Quatro da manhã, prancha no teto do carro {dP}, amarrada com cinto de roupão. O sol nasce quando vocês já estão dentro d\'água.', 'Mar parado. Treino de remada: você e {P}, lado a lado, em silêncio, até a boia e de volta, oito vezes.', 'Em cima de uma tábua num rolo de cano, na garagem. Você já caiu para todos os lados que uma garagem tem.', 'Dia de apneia. Dois minutos no fundo da piscina do clube, sentad<o|a>, pensando no almoço.', 'Tempestade no mar. {P} olhou, você olhou, e vocês comeram pastel até melhorar.'],
  praia: ['Cinco da manhã, areia fria e pesada. Meia hora de deslocamento, e o seu pé já pensa como pata.', '{P} marcou quatro quadrados na areia e só vale ponto dentro deles. Um deles é do tamanho de um prato.', 'Treino com vento. Quando não tem vento, {P} liga um ventilador de loja na tomada do quiosque.', 'Você e {A} passaram duas horas sem falar, só com sinal de mão. {A} mandou um que você ainda está traduzindo.', 'Corrida na areia fofa puxando uma lona com {P} sentad{P:o|a} em cima, de óculos escuros.']
};
D.TREI = [   // [rótulo, sub, resultados]
  ['Todo dia, às cinco', 'evolui mais, cansa mais', ['O despertador desistiu de tocar com educação. Você levantou antes dele em novembro.', 'O padeiro já separa o seu pão sem perguntar. Ninguém no bairro te vê de noite, e todo mundo te vê de manhã.', 'Você dormiu no ônibus, na aula, na fila e uma vez em pé. O corpo aprendeu.', '{P} parou de elogiar. Vindo {P:dele|dela}, é um elogio.', 'Você perdeu dois feriados, um batizado e a novela inteira. Ganhou um centímetro que ninguém vê, só {P}.', 'Fez frio, fez calor e faltou luz. Você só faltou no dia do dente.', 'O vizinho de baixo acerta o relógio pela sua porta batendo.', 'Você cochilou no cinema, no dentista e numa conversa séria. Está em forma.', 'Caiu um temporal em março que alagou a rua. {P} chegou de galocha e perguntou por que você demorou.', 'Trezentas e onze manhãs. {P} marcou todas na parede, a lápis, e fingiu que era conta de luz.', 'A sua cama reclama que não te conhece.']],
  ['Quatro vezes por semana', 'constante, com vida em volta', ['Quatro treinos e três dias de gente. O corpo cresceu sem fazer escândalo.', 'Você treinou bem, dormiu direito e até foi a um aniversário, onde não comeu nada e explicou por quê.', '{P} queria sete. Vocês negociaram em quatro e meio.', 'Um ano sem história para contar. É o tipo de ano que aparece depois, numa final.', 'Você aprendeu a descansar, que é o treino que ninguém passa.', 'Deu para treinar, jantar em casa e saber o nome dos vizinhos.', '{P} fez as contas no guardanapo e disse que assim também chega. Só chega mais bem-humorado.', 'Você faltou quando precisou e veio quando não queria. No fim do ano estava melhor.', 'Treino, folga, treino, folga. O corpo pegou o jeito, feito quem aprende uma valsa.']],
  ['Quando der', 'sobra vida, falta treino', ['Você foi quando deu. Deu menos do que parecia.', '{P} não cobrou nada. Só guardou o seu lugar vazio na fila, o ano inteiro.', 'Choveu bastante nas segundas, terças e quintas, na sua versão.', 'Você descansou, engordou uma amizade e perdeu o tempo da entrada. As três coisas voltam, em ordens diferentes.', 'Você viu a série inteira, os extras e o making of. {P} perguntou se tinha treino no making of.', 'A mochila passou o ano no mesmo lugar, atrás da porta, com cara de quem não vai perguntar.', 'Teve prova, teve gripe, teve preguiça. {P} aceitou as duas primeiras.', 'Você apareceu numa quinta como se fosse segunda. {P} também fingiu.', 'Foi um ano bom. Para o esporte, foi um ano de fotografia.']]
];
D.LES = ['O {cad:joelho|cotovelo} fez um barulho de porta velha. Três meses de gelo, elástico e televisão.', 'O ombro saiu do lugar e voltou contrariado. Você passou o inverno vestindo camisa com ajuda.', 'Uma fissura {cad:no pé|na mão}. {P} assinou o gesso e, embaixo, escreveu a série de abdominais.', 'As costas travaram enquanto você amarrava o tênis. Nem foi treinando, e isso é o que mais doeu.'];
D.EXT = ['Três semanas num centro de treinamento com refeitório, sauna e um silêncio de hospital. Você aprendeu um detalhe do tamanho de um dedo, e ele valia a viagem.', 'Você foi treinar fora. Ninguém falava a sua língua, e a palavra "outra vez" foi a primeira que você entendeu.', 'Dividiu alojamento com onze pessoas de nove países. Todo mundo roncava no mesmo idioma.', 'Você apanhou de todo mundo durante quinze dias. No décimo sexto, apanhou menos. {P} pediu o relatório por escrito.', 'O treinador de lá usou uma palavra para você que a tradutora achou melhor não traduzir. Depois explicou que era elogio.', 'A mala não chegou. Você treinou duas semanas com roupa emprestada de <um moço|uma moça> gigante e voltou com uma mania nova.'];

// =====================================================================
// CAMPEONATOS DO ANO
// =====================================================================
D.TORN = [
  ['Torneio da Paróquia', 'Copa Bairro contra Bairro', 'Jogos Escolares', 'Festival de Inverno do Clube', 'Troféu Mercadinho São Bento', 'Copa da Associação de Moradores'],
  ['Campeonato Estadual', 'Copa Interior', 'Aberto da Cidade', 'Torneio das Regiões', 'Estadual de Clubes'],
  ['Campeonato Nacional', 'Etapa final do Circuito Nacional', 'Copa dos Campeões Regionais', 'Troféu República'],
  ['Mundial', 'Copa Continental', 'Grande Torneio de Inverno', 'Circuito Internacional', 'Torneio dos Doze Países']
];
D.TORNM = ['Campeonato Master', 'Copa dos Veteranos', 'Torneio dos Joelhos Teimosos', 'Aberto Acima dos Quarenta', 'Encontro Nacional Master'];
D.COMP = {   // fecho do campeonato por colocação: ouro, pódio, meio, fora
  o: ['Campe<ão|ã>. {P} disse "viu?", olhando para a parede, como se a parede tivesse duvidado.', 'Ouro. Entregaram um cheque de papelão do tamanho de uma porta. O ônibus não deixou entrar.', 'Primeiro lugar. O hino tocou no celular de alguém, com propaganda no meio.', 'Campe<ão|ã>. A rua inteira ficou sabendo por {C}, em ordem de distância.', 'Medalha de ouro. {P} mordeu para conferir e devolveu com marca.', 'Campe<ão|ã>. O troféu tem uma figura de outro esporte em cima, porque era o que tinha na loja.', 'Primeiro lugar. {C} ligou para sete pessoas antes de ligar para você.', 'Ouro. Você dormiu com ela no pescoço e acordou com o desenho no peito.', 'Campe<ão|ã>. Na foto, {P} aparece de costas, fingindo procurar a chave do carro.'],
  p: ['Pódio. Você desceu do degrau e {P} já tinha uma lista do que faltou para o de cima.', 'Medalha. O moço que entregou apertou a sua mão e perguntou qual era o esporte.', 'Terceiro lugar com gosto de primeiro. No ano passado você não passava daqui.', 'Subiu ao pódio. O degrau estava solto, e você desceu com elegância.', 'Medalha. {P} disse "bom", com ponto-final e tudo.', 'Medalha no peito, prêmio em produtos: um liquidificador. {C} adorou.', 'Pódio. A sua mão ficou dormente de tanto cumprimento.', 'Medalha. No ônibus de volta ela fez barulho a cada buraco, e ninguém pediu para parar.'],
  m: ['Metade ficou na frente, metade ficou atrás. Você fez a média do torneio.', 'Você perdeu para quem ganhou. {P} diz que isso conta, em voz baixa.', 'Sétimo. Tem gente que coleciona. Você já tem três.', 'Ficou no meio da tabela, um lugar com vista para os dois lados.', 'Nem pódio nem vexame. O lanche estava bom.', 'Quinto lugar. {P} passou a viagem de volta desenhando no vidro embaçado o que faltou.', 'Caiu nas quartas. Você ainda foi eleit<o|a> a simpatia da competição, e isso doeu.', 'Sexto. Você viu o pódio de perto, segurando a bolsa de alguém.'],
  f: ['Fora na primeira. Você ainda estava aquecendo por dentro.', 'Eliminad<o|a>. {P} dobrou a cadeira, guardou a garrafa e disse "segunda-feira".', 'Acabou antes do almoço. O almoço, pelo menos, foi demorado.', 'Eliminad<o|a> cedo. Deu tempo de ver o campeonato inteiro da arquibancada, com pipoca e raiva.', 'Durou pouco. {P} pagou um pastel e falou de futebol o caminho todo.', 'Perdeu de primeira. Na volta você dormiu no ombro {dP}, ou fingiu.', 'Não foi hoje. Também não foi por pouco, e {P} teve a gentileza de dizer isso só na quarta-feira.', 'Eliminad<o|a>. {C} disse que o juiz tinha cara de quem dorme mal.']
};

// =====================================================================
// BASTIDORES: uma cena por ano
// q: condições separadas por espaço (lv0..3 = nível mínimo, -lvN = nível máximo, kid, adu, esc, trab, par, vet, eq2 dupla, m:judo, br, once)
// o: [rótulo, sub, chance, efeito, texto se der certo, efeito ruim, texto se der errado]
// efeito: sk técnica · fo forma · pf professor · hap hea karma fama · din dinheiro · am dupla · fn ação do motor
// =====================================================================
const S = D.CENAS = [];
const C = (id, q, i, t, x, ...o) => S.push({ id, q, i, t, x, o });
C('passagem', '-lv2', '🚌', 'A passagem', 'O próximo campeonato fica a nove horas de ônibus. O clube paga a inscrição. A passagem, segundo o clube, "é um detalhe".',
  ['Fazer uma vaquinha', 'o bairro inteiro vai saber', 0.8, { fo: 3, hap: 3, fama: 1, fn: 'vaq' }, 'A vaquinha juntou a passagem e mais trinta e dois reais, com um bilhete: "é pro lanche". Quarenta e um vizinhos agora são donos de um pedaço do seu resultado.', { hap: -2 }, 'Juntaram metade da passagem. Você foi até a metade e pegou carona no caminhão de mudança de um senhor chamado Edgar.'],
  ['Rifar um frango assado', 'o frango ainda não existe', 0.6, { fo: 2, hap: 4 }, 'Vendeu tudo. Quem ganhou o frango foi {P}, que devolveu, e vocês rifaram de novo.', { hap: 1 }, 'O frango queimou. Você foi ao campeonato devendo um frango a duzentas pessoas.'],
  ['Ir com a van do time de bocha', 'param em todos os postos', 1, { fo: 1, pf: 2 }, 'Catorze horas, nove paradas e uma partida de bocha no acostamento. Você chegou em cima da hora, com sete padrinhos de setenta anos gritando o seu nome.', {}, '']);
C('barrinha', 'lv1 -lv2 once', '📦', 'O primeiro patrocínio', 'Uma empresa quer te patrocinar. O contrato tem uma página, e o pagamento é uma caixa de barrinha de cereal por mês, sabor "original".',
  ['Assinar', 'patrocínio é patrocínio', 1, { fo: 2, hap: 3, fn: 'barra' }, 'Chegou a primeira caixa. O original tem gosto de papelão com ambição. Você agora tem um patrocinador e a estante cheia dele.', {}, ''],
  ['Pedir dinheiro', 'com cara séria', 0.35, { din: 1200, hap: 4 }, 'O dono pensou, suspirou e abriu a gaveta. Era pouco, era em nota miúda e era o primeiro dinheiro que o esporte te deu.', { hap: -1, fn: 'barra' }, 'O dono riu até tossir. Ofereceu duas caixas por mês. Você assinou.'],
  ['Provar antes', 'por profissionalismo', 1, { hap: 2, pf: 2 }, 'Você mastigou uma por onze minutos e agradeceu o convite. {P} provou outra e está guardando para calçar a porta do ginásio.', {}, '']);
C('uniforme', '-lv2 kid', '🧵', 'O nome nas costas', '{C} costurou o seu uniforme. Ficou lindo. O seu nome, nas costas, está com uma letra trocada.',
  ['Usar assim mesmo', 'e não falar nada', 1, { hap: 4, fo: 2, fn: 'liga' }, 'Você competiu com o nome errado. No alto-falante também falaram errado, para combinar. {C} gravou tudo.', {}, ''],
  ['Contar com jeito', 'com muito jeito', 0.6, { hap: 2, fn: 'liga' }, '{C} riu tanto que se espetou na agulha. Consertou, e bordou um coração por cima do conserto.', { hap: -2 }, '{C} disse "deixa que eu faço outro", com aquela voz. Você usou o errado por três anos.'],
  ['Mudar de apelido para combinar', 'solução de atleta', 1, { hap: 5, fama: 1 }, 'O apelido pegou. Tem gente no circuito que até hoje não sabe o seu nome.', {}, '']);
C('onibus', '', '🌅', 'O primeiro ônibus', 'O motorista do ônibus das quatro e quarenta já te conhece. Ontem ele perguntou para onde você vai todo dia, "com essa cara e essa mochila".',
  ['Contar tudo', 'são quarenta minutos de viagem', 1, { hap: 4, fo: 1 }, 'Ele contou para o cobrador, que contou para a linha inteira. Agora, quando você entra, o primeiro banco está vazio, e ninguém senta.', {}, ''],
  ['Dizer que trabalha na feira', 'encurta a conversa', 1, { hap: 1, kar: -1 }, 'Ele te viu na televisão da garagem meses depois. No dia seguinte, abriu a porta e disse: "bom trabalho na feira".', {}, ''],
  ['Oferecer metade do pão', 'ele nunca toma café', 1, { hap: 3, kar: 3 }, 'Vocês dividem o pão desde então. Num dia de chuva ele esperou onze minutos no ponto, com o ônibus cheio, até você aparecer correndo.', {}, '']);
C('prima', 'lv1', '💒', 'O casamento da prima', 'O casamento da sua prima caiu no sábado do campeonato. Quem leva as alianças é você. Ela escolheu a data; a federação escolheu a mesma.',
  ['Ir ao casamento', 'família é uma vez', 1, { hap: 6, fo: -4, kar: 2 }, 'Você jogou arroz, dançou com o tio e olhou o resultado no banheiro. A vaga ficou com outra pessoa. A foto ficou ótima.', {}, ''],
  ['Ir ao campeonato', 'ela vai entender', 0.5, { fo: 4 }, 'Ela entendeu. Mandou um pedaço de bolo com um bilhete: "ganha essa porcaria".', { fo: 3, hap: -5 }, 'Ela disse que entendeu. Na foto oficial tem um espaço no seu lugar, do seu tamanho.'],
  ['Tentar os dois', 'são oitenta quilômetros', 0.4, { hap: 7, fo: 3 }, 'Você entrou na igreja de agasalho, chinelo e medalha, no meio do "sim". A noiva parou para bater palma.', { hap: -3, fo: -3 }, 'Você perdeu a prova por vinte minutos e a cerimônia por dez. Chegou na hora do bolo, com roupa de um e cara do outro.']);
C('escola', 'esc', '📉', 'A diretora', 'A diretora da escola te chamou. Sobre a mesa estão as suas faltas, em ordem cronológica, com clipes.',
  ['Levar {P} junto', 'para uma conversa de gente grande', 0.7, { pf: 4, hap: 2 }, '{P} e a diretora descobriram que estudaram {P:juntos|juntas}. Falaram de você por dois minutos e do passado por uma hora. As faltas foram abonadas.', { hap: -3 }, 'A diretora perguntou a {P} quanto era sete vezes oito. Vocês voltaram para casa em silêncio.'],
  ['Estudar no vestiário', 'todo dia, meia hora', 1, { int: 2, fo: -1 }, 'Você decorou a tabela periódica entre um treino e outro. Até hoje associa o manganês a cheiro de toalha.', {}, ''],
  ['Prometer uma medalha para a escola', 'ela gosta de vitrine', 0.5, { hap: 4, fama: 1 }, 'A escola comprou uma vitrine. Está vazia, com o seu nome, esperando. Você passa por ela todo dia e anda mais rápido.', { hap: -2 }, 'A diretora disse que preferia presença. Presença não cabe em vitrine, mas ela falava sério.']);
C('ginasio', '-lv2', '🔒', 'Cadeado', 'A prefeitura fechou o lugar onde vocês treinam "para reforma". Não tem obra, tem um cadeado e uma placa com a data errada.',
  ['Treinar no estacionamento do mercado', 'depois das dez da noite', 0.7, { sk: 2, hap: 3, pf: 3 }, 'Vocês treinaram três meses entre as vagas de idoso. O pessoal do açougue levava café. Quando reabriu, deu saudade.', { hea: -3 }, 'Durou até alguém atropelar um carrinho. Ninguém se machucou, só o orgulho e um engradado de tomate.'],
  ['Ir à câmara dos vereadores', 'com a turma toda, de uniforme', 0.5, { hap: 5, kar: 4, fama: 1 }, 'Vinte e duas crianças de uniforme sentadas em silêncio na sessão. O cadeado saiu na quinta-feira.', { kar: 2 }, 'Aplaudiram vocês de pé, votaram uma moção de apoio e foram almoçar. O cadeado continua lá.'],
  ['Cortar o cadeado', 'alguém tem um alicate', 0.5, { hap: 4, sk: 1, kar: -2 }, 'O guarda viu, pensou e disse que ia dar a volta no quarteirão. Deu a volta por quatro meses.', { hap: -4, kar: -2 }, 'A viatura chegou antes do aquecimento. {P} assumiu tudo, inclusive o alicate, que era seu.']);
C('envelope', '-lv2 once', '✉️', 'O envelope', 'Todo mês você entrega o envelope da mensalidade para {P}. Hoje descobriu a gaveta onde estão todos eles, fechados.',
  ['Fingir que não abriu a gaveta', 'e treinar mais forte', 1, { sk: 1, pf: 6, hap: 3 }, 'Você fechou a gaveta devagar. No mês seguinte entregou o envelope como sempre, e {P} agradeceu como sempre.', {}, ''],
  ['Perguntar por quê', 'na frente da gaveta', 1, { pf: 8, hap: 4 }, '"Um dia você paga", disse {P}. "Com o quê?", você perguntou. {P} já tinha ido apagar a luz.', {}, ''],
  ['Pôr um bilhete no próximo', 'no lugar do dinheiro', 1, { pf: 7, hap: 5 }, 'Você nunca soube se {P} abriu. Mas a gaveta passou a ter chave, e a chave passou a ficar no pescoço {P:dele|dela}.', {}, '']);
C('dinheiro', 'lv1', '🤨', 'E isso dá dinheiro?', 'Almoço de domingo. Um tio pergunta se "esse negócio" dá dinheiro. A mesa inteira parou de mastigar para ouvir.',
  ['Dizer a verdade', 'não dá', 1, { hap: 2, kar: 1 }, '"Não." Silêncio. {C} levantou, serviu mais arroz para você e tirou o prato do tio.', {}, ''],
  ['Explicar a bolsa, o ranking e o ciclo', 'com guardanapos', 0.4, { hap: 4, int: 1 }, 'Você encheu quatro guardanapos. O tio guardou um na carteira e hoje explica para os outros, errado.', { hap: -2 }, 'No segundo guardanapo mudaram de assunto. No terceiro, de cômodo.'],
  ['Perguntar quanto ele ganha', 'com cara de anjo', 0.5, { hap: 6 }, 'A pergunta ficou parada em cima da farofa. O tio elogiou a farofa.', { hap: -3 }, 'Ele respondeu. Era bastante.']);
C('cha', 'lv2', '🍵', 'O chá da tia', 'Uma tia te mandou um chá "natural, que dá disposição". Vem num saco sem rótulo e já deu disposição na sua mão. Semana que vem tem exame antidoping.',
  ['Mandar analisar', 'custa um pouco', 1, { din: -600, hap: 2 }, 'O laboratório ligou duas vezes, e na segunda perguntou se você estava bem. A tia agora vende o chá para academias.', {}, ''],
  ['Jogar fora e elogiar', 'diplomacia', 1, { fo: 1, hap: 1 }, 'Você disse que era uma delícia. Chegaram mais dois quilos.', {}, ''],
  ['Tomar só um golinho', 'é natural', 0.3, { fo: 3 }, 'Era capim-limão com açúcar demais. Você passou a noite acordad<o|a>, mas por medo.', { fo: -8, hap: -8, fn: 'dop' }, 'O exame acusou uma coisa com dezessete letras. Provaram que era o chá. Mesmo assim foram três meses de suspensão e uma tia inconsolável.']);
C('radio', 'lv1', '📻', 'Entrevista', 'A rádio do bairro quer te entrevistar ao vivo. O locutor nunca viu uma prova de {S} e preparou perguntas sobre futebol.',
  ['Responder como se fosse futebol', 'graças a Deus, o grupo está unido', 0.8, { hap: 5, fama: 1 }, '"Respeitamos o adversário e vamos em busca dos três pontos." O locutor adorou. Te convidaram para voltar toda segunda.', { hap: 1 }, 'O locutor percebeu na metade. Ficou sentido. Te ofereceu água.'],
  ['Explicar o esporte com calma', 'para quem está lavando louça', 0.6, { fama: 2, hap: 3 }, 'Uma senhora ligou para a rádio e disse que agora entendia, e que o neto dela ia largar o videogame.', { hap: 0 }, 'No meio da explicação entrou o comercial da ótica, e depois a missa.'],
  ['Mandar um abraço para quarenta pessoas', 'com nome e sobrenome', 1, { hap: 4, kar: 2 }, 'Você esqueceu {P}. {P} estava ouvindo. No treino seguinte você deu quarenta voltas, uma para cada abraço.', { }, '']);
C('inscricao', 'lv1', '📋', 'Esqueceram de você', 'Você viajou, aqueceu, pôs o número e descobriu que a federação esqueceu de fazer a sua inscrição. O rapaz da mesa disse "vixe".',
  ['Ficar sentad<o|a> na frente da mesa', 'até alguém resolver', 0.6, { fo: 3, hap: 3 }, 'Três horas de cara de paisagem. No fim, acharam uma vaga, uma caneta e um pedido de desculpa.', { hap: -4, fo: -2 }, 'Você ficou sentad<o|a> até recolherem a mesa.'],
  ['Competir com o nome de outra pessoa', 'que faltou', 0.4, { hap: 6, sk: 1, kar: -2 }, 'Você ficou em segundo lugar como "Wanderlei"<|, e ninguém estranhou>. A medalha está na sua casa. O diploma, na dele.', { hap: -5, kar: -3 }, 'Descobriram na premiação. O Wanderlei verdadeiro também foi suspenso, e ele estava na praia.'],
  ['Ajudar a organizar', 'já que está ali', 1, { kar: 4, hap: 2, pf: 2 }, 'Você marcou pontos, serviu água e consertou o alto-falante. No ano seguinte, a primeira inscrição da lista era a sua, à caneta.', {}, '']);
C('formulario', 'lv1 adu br', '🗂️', 'O formulário da bolsa', 'Existe uma bolsa do governo para atletas. O formulário tem quarenta e uma páginas, e a trinta e sete pede um documento que comprove que você existe.',
  ['Preencher tudo', 'em três vias', 0.75, { fn: 'bolsa', hap: 4 }, 'Aprovada. Você existe em três vias, com firma reconhecida.', { hap: -4 }, 'Devolvido. Faltou assinar a página que confirma a assinatura.'],
  ['Pedir ajuda para {C}', 'que resolveu o próprio inventário', 0.95, { fn: 'bolsa', hap: 5 }, '{C} foi à repartição com um bolo. Voltou com a bolsa aprovada e a receita da funcionária.', { hap: -2 }, 'O sistema caiu com {C} na fila. {C:Ele|Ela} fez onze amizades e nenhum protocolo.'],
  ['Deixar para lá', 'treinar é mais fácil', 1, { sk: 1, fo: 1 }, 'Você usou a página trinta e sete para anotar tempos.', {}, '']);
C('desistiu', 'lv1', '🎒', 'Alguém desistiu', 'Quem começou com você no mesmo dia, na mesma turma, avisou que vai parar. Arranjou emprego, o ônibus não bate com o horário, e a vida é isso.',
  ['Tentar convencer', 'até a porta do ônibus', 0.3, { hap: 5, kar: 2 }, 'Ficou mais um ano. No último dia deixou {EQ} com você: "leva para passear".', { hap: -3, kar: 1 }, 'Vocês ficaram no ponto até passar o terceiro ônibus. No quarto, não deu mais para enrolar.'],
  ['Aceitar {EQ} de herança', 'está mais gasto que o seu', 1, { hap: 1, fo: 3 }, 'Você passou a usar nos dias difíceis. Ninguém mais no circuito entende por que você compete com uma coisa dessas.', {}, ''],
  ['Combinar um churrasco por ano', 'faça chuva ou faça sol', 1, { hap: 5, kar: 2 }, 'O churrasco acontece até hoje. Sempre alguém pergunta como teria sido, e sempre alguém queima a linguiça nessa hora.', {}, '']);
C('proposta', 'lv1 once -prf', '🏙️', 'O clube grande', 'Um clube grande te viu e te quer. Tem alojamento, fisioterapeuta e piso novo. Não tem {P}.',
  ['Ir', '{P} vai entender', 1, { sk: 5, pf: -15, hap: -2, fn: 'grande' }, '{P} disse "vai" antes de você terminar a frase. Depois ficou arrumando uma prateleira que já estava arrumada.', {}, ''],
  ['Ficar', 'com o piso velho', 1, { pf: 15, hap: 5, fn: 'fica' }, 'Você contou para {P} que tinha recusado. {P} te xingou por vinte minutos e no dia seguinte chegou com um par de colchões novos, sem nota.', {}, ''],
  ['Ir, mas só se {P} for junto', 'na mesma linha do contrato', 0.45, { sk: 4, pf: 18, hap: 7, fn: 'grandeP' }, 'O clube leu, coçou a cabeça e assinou. {P} pediu para manter o apito velho. Está no contrato, cláusula nove.', { pf: 8, hap: 2, fn: 'fica' }, 'O clube disse que não contratava "o pacote". Você ficou. {P} nunca soube que era pacote.']);
C('colchao', 'lv2 adu', '🛏️', 'Rei do Colchão', 'Uma loja de colchões quer você no comercial. Paga bem. Você vai ter que se vestir de travesseiro e dizer que {S} é "coisa de quem dorme bem".',
  ['Vestir o travesseiro', 'com profissionalismo', 1, { din: 14000, hap: -1, fama: 3 }, 'O comercial passou em todos os intervalos de uma novela. Uma criança te reconheceu na rua e te chamou de Fronha.', {}, ''],
  ['Fazer, mas sem fantasia', 'só o texto', 0.5, { din: 9000, fama: 1, hap: 2 }, 'Aceitaram. O travesseiro ficou ao seu lado, sentado, com mais falas que você.', { hap: 1 }, 'Chamaram outro atleta. Ele está ótimo de travesseiro.'],
  ['Recusar', 'dignidade não tem preço', 1, { hap: 2, pf: 2 }, '{P} perguntou de quanto era a proposta. Você contou. {P} ficou olhando para o teto que pinga.', {}, '']);
C('viral', 'lv1', '📱', 'Trinta milhões', 'Um vídeo seu passou de trinta milhões de visualizações. É de uma queda. Puseram uma música triste e depois um pato.',
  ['Postar a sua versão', 'com a mesma cara', 0.6, { fama: 4, hap: 5 }, 'Você refez a queda em câmera lenta, com o pato. O dono do pato te mandou um recado bonito.', { hap: -3, fama: 1 }, 'Ninguém achou graça na sua versão, só na outra, que subiu para quarenta milhões.'],
  ['Desligar o celular', 'por um mês', 1, { fo: 4, hap: 2 }, 'Um mês sem saber de nada. Quando ligou, o assunto já era um guaxinim.', {}, ''],
  ['Vender camiseta com o pato', 'oportunidade é oportunidade', 0.7, { din: 3500, hap: 4 }, 'Você vendeu quatrocentas camisetas e pagou o ano. No circuito, te cumprimentam fazendo "quá".', { din: -900 }, 'Sobraram cento e oitenta camisetas do pato, todas no tamanho infantil.']);
C('aniversario', 'par', '🎂', 'O aniversário', 'Hoje é aniversário de {X}. Também é véspera de prova, e você dorme às nove. {X} disse que "não liga". Você conhece esse não ligar.',
  ['Fazer a festa às seis da manhã', 'com bolo e agasalho', 0.8, { hap: 6, fn: 'par+' }, 'Vela, bolo e sol nascendo. {X} chorou de sono e de outra coisa. Os vizinhos cantaram pela parede.', { hap: 1 }, 'O bolo ficou cru por dentro. {X} comeu dois pedaços e ligou para avisar que chegaria tarde.'],
  ['Comemorar depois da prova', 'com juros', 1, { fo: 3, fn: 'par-' }, 'Você prometeu juros. {X} anotou o valor num papel e pôs na geladeira.', {}, ''],
  ['Ficar acordad<o|a> até meia-noite', 'uma vez por ano', 1, { hap: 6, fo: -4, fn: 'par+' }, 'Você competiu com três horas de sono e glitter no cabelo. {X} estava na primeira fileira, com o resto do glitter.', {}, '']);
C('chefe', 'trab', '💼', 'Banco de horas', 'O seu chefe quer saber o que você faz às cinco da manhã que te deixa dormindo em pé às três da tarde. Tem uma viagem de prova semana que vem, e você precisa de quatro dias.',
  ['Contar a verdade', 'e pedir os quatro dias', 0.6, { hap: 4, fo: 2 }, 'Ele deu os quatro dias e pediu uma foto autografada para a recepção. Agora toda visita ouve falar de você antes do preço.', { hap: -3 }, 'Ele deu dois. Você foi, competiu e voltou de madrugada para uma reunião sobre pontualidade.'],
  ['Trocar plantão com todo mundo', 'inclusive Natal e Ano-Novo', 1, { fo: 2, hap: -3 }, 'Você viajou. Em troca, trabalhou em todos os feriados até o ano seguinte, inclusive um que inventaram.', {}, ''],
  ['Dizer que a sua avó morreu', 'de novo', 0.4, { fo: 2, kar: -3 }, 'Ele mandou flores. A sua avó achou lindas.', { hap: -5, kar: -4 }, 'Era a terceira vez que ela morria. O RH tem uma planilha.']);
C('feijoada', 'lv1 adu', '🍲', 'A dieta', 'O nutricionista te passou uma dieta com quarenta gramas de tudo. {C} fez feijoada e já pôs o seu prato.',
  ['Comer', 'depois eu corro', 1, { hap: 6, fo: -2 }, 'Você comeu, repetiu e correu oito quilômetros com o feijão opinando. Valeu cada quilômetro.', {}, ''],
  ['Pesar quarenta gramas de feijoada', 'com balança', 0.5, { hap: 3, fo: 2 }, 'Quarenta gramas são um feijão, um pedaço de laranja e a cara {dC}. Riram juntos, e você comeu mais quarenta.', { hap: -3 }, '{C} viu a balança em cima da mesa e guardou a panela. Não falou nada. Era melhor ter falado.'],
  ['Convidar o nutricionista', 'para resolver isso entre adultos', 0.8, { hap: 5, kar: 1 }, 'Ele comeu três pratos, reviu a dieta e agora aparece aos sábados, "para acompanhamento".', { hap: 2 }, 'Ele trouxe a própria marmita e comeu na frente {dC}. Não o vimos mais.']);
C('meia', 'lv1', '🧦', 'A meia', 'Você ganhou três vezes seguidas usando a mesma meia. Ela não foi lavada, por precaução, e já fica em pé.',
  ['Continuar', 'não se mexe em time que está ganhando', 0.5, { fo: 4, hap: 2 }, 'Quarta vitória. {P} pediu, com educação, que você viajasse em outro carro.', { fo: -3, hap: -1 }, 'Você perdeu, com a meia. Agora não tem nem vitória nem meia.'],
  ['Lavar', 'coragem', 0.6, { fo: 2, hap: 3 }, 'Lavou, ganhou e descobriu que ela era azul.', { fo: -2 }, 'Perdeu. {P} disse que uma coisa não tem relação com a outra, olhando para a meia.'],
  ['Deixar em casa, num altar', 'com uma vela', 1, { hap: 4 }, '{C} jogou fora no primeiro sábado de faxina. Ainda não contou para você.', {}, '']);
C('crianca', 'lv2', '🖍️', 'O autógrafo', 'Uma criança te parou na padaria com um caderno. Quer um autógrafo e está te chamando pelo nome de outra pessoa.',
  ['Assinar com o seu nome', 'letra caprichada', 1, { hap: 3 }, 'Ela leu, franziu a testa e disse "serve". Anos depois você ainda pensa nesse "serve".', {}, ''],
  ['Assinar com o nome da outra pessoa', 'quem vai saber', 1, { hap: 5, kar: 1 }, 'Ela saiu pulando. A mãe, que tinha entendido tudo, pagou o seu pão.', {}, ''],
  ['Perguntar que esporte ela faz', 'e ouvir a resposta', 1, { hap: 5, kar: 3, fn: 'semente' }, '"Nenhum." Você desenhou no caderno o endereço {dP}. Na semana seguinte tinha uma mochila nova pendurada no ginásio.', {}, '']);
C('novos', 'vet', '🧓', '"Senhor<|a>"', 'Chegou uma turma nova na equipe. Hoje, no aquecimento, alguém de dezessete anos te chamou de "senhor<|a>" e perguntou se você precisava de ajuda com a mochila.',
  ['Aceitar a ajuda', 'está pesada mesmo', 1, { fo: 3, hap: 3, hea: 1 }, 'Você entregou a mochila, a garrafa e o agasalho. É a primeira vantagem de envelhecer que aparece na prática.', {}, ''],
  ['Treinar com a turma nova, no ritmo dela', 'por orgulho', 0.45, { sk: 2, hap: 6 }, 'Você aguentou até o fim e só deitou no chão quando todo mundo saiu. A pessoa da mochila voltou para buscar a chave e viu.', { hea: -4, fo: -4 }, 'Você aguentou quarenta minutos. O gelo aguentou o resto da semana.'],
  ['Ensinar um atalho', 'que levou dez anos para aprender', 1, { kar: 4, hap: 4 }, 'A pessoa entendeu em uma tarde o que te custou dez anos. Você ficou feliz, e precisou de um instante para isso.', {}, '']);
C('domingo', '', '☀️', 'Um domingo', 'Domingo de sol. Ninguém marcou treino, ninguém marcou prova. Você não sabe o que as pessoas fazem num domingo.',
  ['Treinar assim mesmo', 'só um pouquinho', 1, { sk: 1, hap: -1 }, 'O ginásio estava fechado, e {P} estava lá dentro, também sem saber o que fazer.', {}, ''],
  ['Dormir até meio-dia', 'como nos filmes', 1, { hap: 6, hea: 2, fo: 1 }, 'Você acordou às cinco, olhou o teto, dormiu de novo e acordou ao meio-dia com a cara amassada mais feliz do ano.', {}, ''],
  ['Ir a um churrasco', 'e comer de tudo', 1, { hap: 7, fo: -1 }, 'Perguntaram o que você faz da vida. Você explicou. "E de trabalho?", perguntaram.', {}, '']);
C('quase', 'lv2', '🌙', 'Insônia', 'Três da manhã, véspera de uma prova grande. Você já contou ovelhas, azulejos e as vezes em que perdeu.',
  ['Ligar para {P}', 'no meio da insônia', 1, { pf: 5, fo: 3 }, '{P} atendeu no primeiro toque. Também estava contando azulejos. Vocês ficaram na linha até um dos dois roncar.', {}, ''],
  ['Repassar tudo na cabeça', 'do começo ao fim', 0.5, { fo: 4 }, 'Na sétima vez você ganhou, e dormiu na hora, para não estragar.', { fo: -4 }, 'Na sétima vez você perdeu de um jeito novo. Deu tempo de decorar.'],
  ['Comer o que tiver no frigobar', 'inclusive o que não é seu', 0.6, { hap: 4, fo: 1 }, 'Amendoim, chocolate e um suco vencido em segredo. Você dormiu com farelo no travesseiro e competiu muito bem.', { fo: -3, din: -90 }, 'O amendoim custou mais que a inscrição e não caiu bem.']);
C('fisio', 'lv2', '🩹', 'A maca', 'O fisioterapeuta apertou um ponto {cad:na sua perna|no seu ombro} e perguntou se doía. Você viu Deus, que mandou lembranças.',
  ['Dizer que não', 'com lágrima no olho', 0.45, { fo: 4 }, 'Ele acreditou, ou respeitou. Você treinou, {cad:a perna|o ombro} esquentou e a dor foi incomodar outra pessoa.', { hea: -6, fo: -6, fn: 'les' }, 'Ele acreditou. {cad:A perna|O ombro}, não. Parou você no meio do aquecimento.'],
  ['Dizer que sim', 'e tirar duas semanas', 1, { fo: -1, hea: 3, hap: -1 }, 'Duas semanas no banco, de gelo e palavras cruzadas. Voltou tudo no lugar, inclusive o vocabulário.', {}, ''],
  ['Perguntar se nele também dói', 'curiosidade científica', 1, { hap: 4, hea: 2 }, 'Ele te deixou apertar. Agora os dois são amigos e mancam do mesmo lado.', {}, '']);
// a graça de cada uma
C('jd_faixa', 'm:judo lv1 a16 once', '⚫', 'A faixa preta', 'Exame de faixa preta. São duas horas de técnica diante de cinco senhores que não piscam. {P} está do lado de fora, andando.',
  ['Fazer tudo como manda o livro', 'cada nome em japonês', 0.75, { sk: 4, hap: 6, fn: 'preta' }, 'Um dos senhores piscou. {P} amarrou a faixa nova em você e guardou a velha no bolso, sem pedir.', { hap: -3, sk: 1 }, 'Você trocou dois nomes em japonês e pediu um macarrão ao professor mais velho. Volte no ano que vem.'],
  ['Fazer do seu jeito', 'que funciona', 0.45, { sk: 5, hap: 7, fama: 1, fn: 'preta' }, 'Os cinco cochicharam por dez minutos. A faixa veio com uma observação: "atípico".', { hap: -4 }, 'Os cinco nem cochicharam.'],
  ['Perguntar se o senhor da ponta está bem', 'ele não se mexe há meia hora', 1, { sk: 2, hap: 4, kar: 2, fn: 'preta' }, 'Estava dormindo. Acordou, agradeceu e votou a favor.', {}, '']);
C('bx_mae', 'm:boxe', '🙈', 'Quem não assiste', '{C} nunca viu uma luta sua. Vai até o ginásio, senta do lado de fora e espera, com um guarda-chuva e um rosário.',
  ['Convidar para entrar', 'só um assalto', 0.5, { hap: 6, fo: 3, fn: 'liga' }, '{C} entrou, viu você levar um soco e subiu na cadeira. Precisaram de dois seguranças para {C:ele|ela} não ir resolver.', { hap: -2 }, '{C} entrou, viu você levar um soco e saiu. A janta foi servida em silêncio, com o prato fundo.'],
  ['Sair do ringue e ir direto para lá', 'antes do banho', 1, { hap: 5, fn: 'liga' }, '{C} contou os seus dentes com o dedo, um por um, e disse "então tá".', {}, ''],
  ['Mandar alguém narrar pela janela', 'com cortes', 1, { hap: 5, kar: 1 }, 'Na versão que chega ao lado de fora você nunca apanhou. {C} estranha os hematomas.', {}, '']);
C('ms_mesa', 'm:mesa', '🍽️', 'A mesa de jantar', 'A mesa de jantar da sua casa virou mesa de treino. A família come na bancada há dois anos. Hoje tem visita.',
  ['Tirar a rede por uma noite', 'como gente normal', 1, { hap: 3 }, 'A visita reparou nas marcas de bolinha no lustre. No fim da noite estava jogando de gravata, com uma tampa de panela.', {}, ''],
  ['Servir o jantar dos dois lados da rede', 'todo mundo se adapta', 1, { hap: 5, fo: 1 }, 'O sal passava por cima. Quem deixava cair lavava a louça.', {}, ''],
  ['Convencer a visita a comer na bancada', 'explicando o ciclo', 0.6, { sk: 1, hap: 2 }, 'A visita entendeu, comeu em pé e perguntou se podia sacar uma.', { hap: -3 }, 'A visita nunca mais voltou. Era o seu padrinho.']);
C('xd_praca', 'm:xadrez', '🌳', 'Os três da praça', 'Os três aposentados que te ensinaram a perder querem uma revanche. Apostaram a aposentadoria de um deles, sem avisar qual.',
  ['Jogar contra os três ao mesmo tempo', 'andando em volta', 0.75, { hap: 6, sk: 1 }, 'Você ganhou de dois e empatou com o terceiro, que chorou e disse que era a luz.', { hap: 3 }, 'O mais velho te deu mate em vinte e um. Emoldurou a planilha e pendurou no bar.'],
  ['Deixar um deles ganhar', 'com arte', 0.6, { hap: 4, kar: 3 }, 'Ele percebeu no meio e não disse nada. Ao guardar as peças, te deu a dama. "Fica", disse.', { kar: 1, hap: -2 }, 'Ele percebeu no meio, virou o rei e foi embora sem o chapéu.'],
  ['Levar o café', 'e jogar sem relógio', 1, { hap: 6, hea: 1 }, 'Quatro horas para uma partida. No fim ninguém lembrava de quem era a vez.', {}, '']);
C('vl_porta', 'm:volei kid s', '📏', 'A marca na porta', 'No batente da porta da cozinha tem uma escadinha de riscos a lápis, com datas. {P} avisou que a peneira da seleção de base olha a altura antes de olhar o nome.',
  ['Medir de tênis e cabelo preso', 'são três centímetros honestos', 0.6, { hap: 3, fo: 2 }, 'O homem da fita mediu, coçou o queixo e escreveu o número do seu cabelo.', { hap: -2 }, 'O homem da fita mandou tirar o tênis. Depois olhou para o cabelo.'],
  ['Virar levantador<|a>', 'quem pensa não precisa ser alt<o|a>', 1, { sk: 3, hap: 2 }, 'Você passou a decidir quem ataca. É a única posição do vôlei em que o poder vem de baixo.', {}, ''],
  ['Pendurar-se na barra todo dia', 'a sua tia garante', 1, { hap: 2, sk: 1 }, 'Você não cresceu, mas o braço ficou ótimo. A tia diz que foi a barra errada.', {}, '']);
C('vl_time', 'm:volei lv2', '🏠', 'Doze pessoas, um banheiro', 'A equipe divide um apartamento. São doze pessoas, um banheiro e uma lista na porta que ninguém respeita.',
  ['Virar a pessoa da lista', 'alguém tem que ser', 0.6, { sk: 1, hap: 3, fo: 2 }, 'Com multa em pão de queijo, funcionou. Em quadra também passaram a respeitar a fila.', { hap: -4 }, 'Rasgaram a lista. A reunião durou duas horas e foi sobre xampu.'],
  ['Tomar banho no clube', 'e ouvir as histórias da faxineira', 1, { hap: 4, kar: 2 }, 'Dona Creusa viu passar quatro gerações de atletas e tem opinião sobre todas. A sua, por enquanto, é boa.', {}, ''],
  ['Cozinhar para <os doze|as doze>', 'uma panela só', 1, { hap: 5, fo: 1 }, 'O macarrão uniu mais que qualquer dinâmica de grupo. Teve gente que passou melhor na semana seguinte, e gente que passou mal.', {}, '']);
C('bq_aro', 'm:basq -lv2', '🛠️', 'O aro torto', 'Vieram consertar o aro da pracinha. Vocês aprenderam a jogar com ele torto, e um aro reto agora parece errado.',
  ['Pedir para deixarem torto', 'com abaixo-assinado', 0.5, { hap: 6, sk: 1 }, 'Setenta e três assinaturas. O funcionário da prefeitura arremessou uma, acertou e foi embora sem mexer.', { hap: -1 }, 'Desentortaram. Vocês passaram três semanas errando de um palmo.'],
  ['Aprender tudo de novo', 'quinhentos por dia', 1, { sk: 3 }, 'O palmo voltou para o lugar. De vez em quando você ainda mira no aro que não existe mais.', {}, ''],
  ['Levar o aro velho para casa', 'ele era de vocês', 1, { hap: 4 }, 'Está na parede do seu quarto, torto, segurando toalhas.', {}, '']);
C('nt_verde', 'm:nata', '💚', 'Cabelo verde', 'O cloro venceu: o seu cabelo está verde-piscina. Amanhã tem foto da escola, do trabalho ou de documento. A vida sempre tem uma foto amanhã.',
  ['Raspar', 'e ganhar dois centésimos', 1, { fo: 3, hap: 2 }, '{C} abriu a porta, viu e fechou de novo. Você nadou dois centésimos melhor e pegou um resfriado.', {}, ''],
  ['Lavar com molho de tomate', 'receita {dC}', 0.5, { hap: 4 }, 'Funcionou. O verde saiu, o cheiro de lasanha ficou quatro dias, e foram os quatro dias mais populares da sua vida.', { hap: 1 }, 'Ficou laranja em cima e verde embaixo. Perguntaram se era promessa.'],
  ['Tirar a foto assim', 'documento é para sempre', 1, { hap: 5 }, 'O funcionário olhou, olhou e escreveu em "sinais particulares": água.', {}, '']);
C('at_bode', 'm:atle -lv2', '🐐', 'O bode', 'O bode que mora no campo começou a correr com você. Hoje ele ganhou. {P} anotou o tempo dele.',
  ['Pedir revanche', 'ele parece disponível', 0.5, { hap: 6, sk: 1 }, 'Você ganhou por uma cabeça, e a cabeça do bode é grande. {P} disse que nunca tinha te visto correr assim.', { hap: 3 }, 'Ele ganhou outra vez, mastigando.'],
  ['Copiar o jeito dele de subir ladeira', 'com cautela', 0.6, { sk: 3 }, '{cad:Passo|Braço} curto, tronco à frente, cara de poucos amigos. Funciona em qualquer morro.', { hap: 1 }, 'Você copiou bem demais e comeu capim na descida.'],
  ['Dar o nome de um rival a ele', 'motivação', 1, { fo: 3, hap: 4 }, 'Toda manhã você corre atrás de um adversário com chifre. Ajuda bastante.', {}, '']);
C('gn_cresceu', 'm:gin jov', '📐', 'Oito centímetros', 'Você cresceu oito centímetros em um ano. Tudo o que o seu corpo sabia fazer no ar foi calculado para outra pessoa.',
  ['Reaprender do zero', 'com paciência', 1, { sk: 1, hap: -2, pf: 4 }, 'Três meses de cambalhota simples, com crianças de seis anos na mesma fila. Uma delas te deu dicas.', {}, ''],
  ['Fazer tudo igual e deixar o corpo entender', 'à força', 0.35, { sk: 4, hap: 4 }, 'Num dia de abril encaixou. A perna mais comprida virou linha, e a linha virou nota.', { hea: -5, fo: -4 }, 'O corpo não entendeu, e o colchão foi testemunha.'],
  ['Trocar a barra pelo solo', 'espaço não falta', 1, { sk: 2, fo: 1 }, 'No solo, perna comprida é bonita. {P} reescreveu a sua série num guardanapo e assinou embaixo.', {}, '']);
C('gn_lanche', 'm:gin kid', '🎈', 'A festinha', 'Todo mundo da sua classe vai a uma festinha no sábado. Você tem treino. Você sempre tem treino.',
  ['Pedir a {P} para faltar', 'uma vez na vida', 0.6, { hap: 7, fo: -1, pf: 1 }, '{P} disse não, olhou para a sua cara e disse sim. Você comeu brigadeiro até rolar, tecnicamente muito bem.', { hap: -4 }, '{P} disse não. Você treinou ouvindo a música da festa, que era na mesma rua.'],
  ['Ir ao treino', 'e à festa, no fim', 1, { sk: 1, hap: 3 }, 'Você chegou na hora de catar os balões. Sobraram dois brigadeiros e uma amizade.', {}, ''],
  ['Convidar a festa para o ginásio', 'tem colchão para todos', 0.6, { hap: 8, pf: 2 }, 'Vinte crianças num colchão gigante. {P} se trancou na salinha com um copo de guaraná e não quis saber.', { hap: 1, pf: -3 }, 'Alguém vomitou na trave. {P} ainda menciona.']);
C('sk_guarda', 'm:skate -lv2', '👮', 'A praça proibida', 'Puseram uma placa na praça: proibido andar de skate, jogar bola, sentar no encosto e, à caneta, "ser feliz".',
  ['Andar às seis da manhã', 'o guarda chega às sete', 0.7, { sk: 2, hap: 3 }, 'O guarda chegou às seis e meia, por três meses, só para ver. Nunca disse nada além de "essa última quase".', { hap: -2 }, 'O guarda apreendeu o skate. Quando devolveu, tinha andado nele. Dava para ver pela canela.'],
  ['Pedir uma pista à prefeitura', 'com desenho', 0.4, { hap: 8, kar: 4, fama: 1 }, 'Levou catorze meses. A pista tem uma rampa torta, e é por ela que o seu ombro é famoso.', { kar: 1 }, 'Inauguraram um chafariz.'],
  ['Sentar no encosto e ser feliz', 'uma infração por vez', 1, { hap: 6 }, 'Juntou gente. O guarda pediu licença e sentou também.', {}, '']);
C('sf_prancha', 'm:surfe', '🩵', 'O remendo', 'A sua prancha tem mais remendo que prancha. {P} apareceu com uma nova, "que estava encostada". Ela ainda tem a etiqueta de preço, virada para dentro.',
  ['Agradecer e fingir que acreditou', 'com o nó na garganta', 1, { pf: 8, sk: 2, hap: 4 }, 'Você achou a etiqueta e guardou na carteira. Era o preço de três meses do quiosque.', {}, ''],
  ['Pagar em parcelas', 'até o fim da vida', 1, { pf: 5, sk: 2, hap: 3 }, '{P} aceitou a primeira, perdeu a conta de propósito na segunda e na terceira disse que você já tinha pagado.', {}, ''],
  ['Ficar com a velha mais um ano', 'ela me conhece', 0.5, { hap: 4, sk: 1 }, 'A velha ainda te deu a melhor onda do inverno. Depois partiu ao meio, com dignidade, já na areia.', { hap: -2, fo: -2 }, 'A velha partiu ao meio no terceiro dia. {P} te esperava na praia com a nova, sem dizer nada.']);
C('pr_dupla1', 'm:praia lv1', '💔', 'Outra dupla', 'Uma pessoa mais alta, mais bem colocada e com patrocínio te convidou para formar dupla. {A} ainda não sabe. {A} está te esperando com o seu café.',
  ['Recusar e contar para {A}', 'nessa ordem', 1, { am: 15, hap: 4 }, '{A} ouviu tudo, te entregou o café e disse: "mais alta quanto?". Treinaram duas horas a mais nesse dia.', {}, ''],
  ['Aceitar', 'é a carreira', 1, { sk: 3, hap: -6, fn: 'troca' }, '{A} disse "boa sorte" e tomou o seu café. O circuito tem oito etapas por ano. Vocês vão se ver em todas.', {}, ''],
  ['Recusar e não contar', 'para não criar caso', 0.5, { am: 3, hap: 1 }, '{A} soube por outra pessoa, seis meses depois. Não falou nada. Pagou o seu almoço.', { am: -12, hap: -3 }, '{A} soube no mesmo dia. "Ia me contar quando?" Você não ia.']);
C('pr_dupla2', 'm:praia lv1', '👶', 'Duas notícias', '{A} chegou ao treino com duas notícias. A primeira é que vai ter um bebê. A segunda é que não vai parar.',
  ['Comemorar e trocar os horários', 'os seus também', 1, { am: 12, hap: 5, fo: -1 }, 'Vocês passaram a treinar no horário da soneca. O bebê já sabe o barulho do saque e dorme melhor com ele.', {}, ''],
  ['Virar <padrinho|madrinha>', 'foi {A:ele|ela} que pediu', 1, { am: 15, hap: 7, kar: 2 }, 'No batizado, {A} fez para você, de costas, o sinal de "saque no meio". O padre viu.', {}, ''],
  ['Perguntar se vai dar tempo', 'até os jogos', 0.4, { am: -4, fo: 3 }, '"Vai", disse {A}. E deu. Mas {A:ele|ela} lembra da pergunta com data e hora.', { am: -10, hap: -3 }, '{A} riu de um jeito que não era riso.']);
C('pr_nome', 'm:praia -lv2 once', '📣', 'Nome de dupla', 'O locutor da praia precisa de um nome para vocês. Tem vinte segundos e um microfone com eco.',
  ['Os sobrenomes', 'como todo mundo', 1, { hap: 2 }, 'O locutor falou os dois errado, e com eco ficaram quatro.', {}, ''],
  ['O nome do quiosque', 'em troca de almoço', 1, { hap: 5, fo: 1 }, 'Vocês são conhecidos no circuito inteiro como "Peixe Frito da Lindalva". Comeram de graça por cinco anos.', {}, ''],
  ['"Os Outros"', 'é o que somos na tabela', 1, { hap: 5, fama: 1 }, 'A torcida adorou gritar. Na final, o locutor precisou explicar que não estava desprezando ninguém.', {}, '']);

// =====================================================================
// A VILA DOS ATLETAS (uma cena por edição)
// =====================================================================
const V = D.VILA = [];
const W = (id, q, i, t, x, ...o) => V.push({ id, q, i, t, x, o });
W('broche', '', '📌', 'Troca de broches', 'Na vila, a moeda é broche. Você chegou com três {dPA}. Um senhor de uma ilha que você não sabia que existia tem um em forma de lagosta.',
  ['Trocar os três pela lagosta', 'a lagosta é linda', 1, { hap: 5 }, 'Você ficou sem nenhum {dPA} e com uma lagosta no peito. Um país de nove atletas agora torce por você.', {}, ''],
  ['Fazer câmbio o dia inteiro', 'começando de baixo', 0.6, { hap: 4, fo: 1 }, 'De troca em troca você terminou com dezenove broches, um chapéu e um contato na Mongólia.', { hap: 1, fo: -1 }, 'De troca em troca você terminou com um broche {dPA}. Era um dos seus.'],
  ['Dar um de presente', 'para quem estava sem', 1, { hap: 4, kar: 3 }, 'Era o cozinheiro. O seu prato veio com o dobro de tudo até o fim dos jogos.', {}, '']);
W('refeitorio', '', '🍽️', 'O refeitório', 'O refeitório funciona vinte e quatro horas, é de graça e tem comida de quarenta países. Você compete depois de amanhã.',
  ['Comer arroz com frango', 'como sempre', 1, { fo: 2 }, 'Você passou por quarenta países e parou no arroz. A moça do balcão disse que os campeões são todos tristes assim.', {}, ''],
  ['Provar só um pouquinho de tudo', 'são quarenta pouquinhos', 0.35, { hap: 7, fo: 1 }, 'O seu estômago deu a volta ao mundo e desembarcou inteiro.', { hap: 4, fo: -4 }, 'Na altura do trigésimo país houve um incidente diplomático.'],
  ['Levar comida para o quarto', 'num pano de prato', 1, { hap: 4 }, 'Você montou uma despensa embaixo da cama. A delegação inteira passou a te visitar de madrugada, e foi bom.', {}, '']);
W('ronco', '', '😴', 'Quem divide o quarto', 'Você divide o quarto com alguém do tiro com arco. É uma pessoa silenciosa, educada, e ronca como uma betoneira subindo ladeira.',
  ['Dormir na lavanderia', 'em cima das toalhas', 0.7, { fo: 3, hap: 2 }, 'Toalha quente, barulhinho de máquina. Foi o melhor sono em quatro anos. Você acordou dobrad<o|a>.', { fo: -2 }, 'Te acharam às quatro e lavaram a sua meia junto.'],
  ['Assobiar de leve', 'dizem que funciona', 0.4, { fo: 2 }, 'O ronco parou, pensou e voltou no tom do seu assobio. Ficou quase bonito.', { fo: -3 }, 'O ronco parou. A pessoa acordou e vocês conversaram sobre arcos até as cinco.'],
  ['Contar os roncos', 'melhor que ovelha', 1, { fo: 1, hap: 1 }, 'Dormiu no mil e doze.', {}, '']);
W('desfile', '', '🚩', 'A abertura', 'O desfile de abertura dura cinco horas{cad: em pé|}, de sapato novo. É a coisa que você viu na televisão a vida inteira. A sua prova é em dois dias.',
  ['Ir', 'o corpo que se vire', 1, { hap: 9, fo: -3 }, 'Você entrou no estádio, e o barulho entrou em você. Chorou de sapato apertado, acenando para o lado errado. {C} te achou na tela em um segundo e meio.', {}, ''],
  ['Ver da vila, de pijama', 'como recomendou {P}', 1, { fo: 3, hap: -1 }, 'Você viu pela televisão, a duzentos metros do estádio. Dava para ouvir os fogos pela janela e, um segundo depois, pela tela.', {}, ''],
  ['Ir e fugir na metade', 'pela saída dos cavalos', 0.6, { hap: 7, fo: 1 }, 'Você acenou, cantou, chorou e saiu com um cavalo da guarda. Às nove estava na cama.', { hap: 5, fo: -4 }, 'A saída dos cavalos era a entrada dos dançarinos. Você participou de um número inteiro, na segunda fileira.']);
W('ligacao', '', '📞', 'Fuso horário', 'São três da tarde na vila e madrugada em casa. {C} atende no primeiro toque, sussurrando para não acordar quem também está acordado.',
  ['Dizer que está tudo bem', 'mesmo sem estar', 1, { fo: 2, hap: 2, fn: 'liga' }, '"Está comendo?" Está. "Está com frio?" Não. "Então ganha." E desligou, porque é caro.', {}, ''],
  ['Contar que está com medo', 'baixinho', 1, { fo: 4, hap: 3, fn: 'liga' }, '{C} ficou um tempo quiet{C:o|a}. "Eu também", disse. Depois contou da vizinha, do cachorro e do preço do tomate, até passar.', {}, ''],
  ['Pedir para {C} assistir dormindo', 'é às quatro da manhã', 1, { hap: 4, fn: 'liga' }, '"Claro", disse {C}. Já tinha posto o despertador para as três, o café para as três e meia e a rua inteira para as quatro.', {}, '']);
W('elevador', '', '🛗', 'O elevador', 'O elevador parou entre dois andares. Dentro estão você, quatro ginastas, um halterofilista que ocupa metade e um silêncio de sete idiomas.',
  ['Puxar uma música', 'que todo mundo conheça', 0.6, { hap: 7 }, 'Não existia uma. Inventaram. Quando abriram a porta, ninguém queria sair.', { hap: 2 }, 'O halterofilista cantou a dele por vinte e cinco minutos. É um hino longo.'],
  ['Dividir a barrinha', 'sabor original', 1, { hap: 4, kar: 2 }, 'Seis pedaços minúsculos. Todos mastigaram com atenção e ninguém pediu mais.', {}, ''],
  ['Pedir para o halterofilista abrir a porta', 'com gestos', 0.5, { hap: 6 }, 'Ele abriu. Também entortou. A organização mandou a conta para a federação dele.', { hap: 3 }, 'Ele olhou para a porta com carinho e balançou a cabeça. Estava poupando energia.']);
W('fila', '', '🤳', 'A pessoa mais famosa do mundo', 'A pessoa mais famosa do esporte mundial está atrás de você na fila da lavanderia, com uma sacola de cuecas.',
  ['Pedir uma foto', 'com a sacola mesmo', 0.7, { hap: 6 }, 'Saíram os dois sorrindo e uma cueca. É a foto mais curtida da sua vida.', { hap: -1 }, 'A bateria acabou no "xis". A pessoa ficou sorrindo para um retângulo preto.'],
  ['Explicar como funciona a máquina', 'ninguém tinha explicado', 1, { hap: 5, kar: 2 }, 'Era o botão azul. A pessoa segurou a sua mão com as duas dela, com uma gratidão que nenhum estádio viu.', {}, ''],
  ['Fingir que não reconheceu', 'e segurar o riso', 1, { hap: 4, fo: 1 }, '"Você compete em quê?", perguntou você. A pessoa ficou tão feliz que respondeu.', {}, '']);
W('cama', '', '🛏️', 'A cama', 'A cama da vila veio desmontada, com um manual em quatro línguas e um parafuso a menos. São onze da noite.',
  ['Dormir com o colchão no chão', 'como em casa', 1, { fo: 2, hap: 1 }, 'O chão da vila é ótimo. Você dormiu em diagonal.', {}, ''],
  ['Montar com o corredor inteiro ajudando', 'seis países, um martelo', 0.7, { hap: 6 }, 'Ficou uma cama com sotaque. Range em português e trava em holandês.', { hap: 2, fo: -2 }, 'Às duas da manhã era uma estante.'],
  ['Trocar de quarto com alguém da natação', 'eles não dormem mesmo', 0.5, { fo: 3 }, 'Aceitaram. O quarto cheirava a cloro e a sono perfeito.', { fo: -2 }, 'Aceitaram. O quarto ficava em cima da discoteca da vila.']);
W('uniforme', '', '🧳', 'O uniforme errado', 'O uniforme oficial chegou. O seu é três números maior e, segundo a etiqueta, pertence ao levantamento de peso.',
  ['Dobrar, prender e fingir', 'com nove alfinetes', 1, { hap: 3 }, 'De frente ficou ótimo. De costas, dava para guardar uma barraca.', {}, ''],
  ['Achar o levantador de peso', 'ele deve estar apertado', 0.8, { hap: 7, kar: 1 }, 'Ele estava no saguão, de braços abertos, sem conseguir baixar. Trocaram ali mesmo, e viraram amigos de abraço.', { hap: 2 }, 'Ele tinha gostado do seu. Usou como luva.'],
  ['Pedir para {C} ajustar pelo vídeo', 'agulha na mão, sinal ruim', 1, { hap: 5, fn: 'liga' }, '"Mais para a esquerda. A OUTRA esquerda." Às três da manhã de lá, ficou perfeito.', {}, '']);
W('volta', 'jg1', '🔁', 'Você de novo', 'O porteiro da vila é voluntário e trabalhou nos últimos jogos também. Olhou a sua credencial, olhou para você e disse: "você voltou".',
  ['"Vim buscar uma coisa que esqueci"', 'ele vai entender', 1, { fo: 3, hap: 4 }, 'Ele procurou na gaveta de achados e perdidos, sério, e disse que não estava lá. "Deve estar no pódio", disse.', {}, ''],
  ['Perguntar o que ele viu mudar', 'em você', 1, { hap: 3, fo: 2 }, '"Da outra vez você entrou correndo", disse ele. Só isso. Você entrou {cad:andando|devagar}.', {}, ''],
  ['Apresentar {P}', 'que veio carregando as malas', 1, { pf: 5, hap: 4 }, 'Os dois passaram a tarde na guarita, falando mal dos joelhos. {P} ganhou uma credencial que não existe.', {}, '']);

// =====================================================================
// SELETIVA
// =====================================================================
D.SELE = {
  ok: ['Leram a lista em ordem alfabética, o que é uma maldade com quem tem o seu sobrenome. Você estava nela.', 'A convocação chegou por e-mail e caiu na caixa de spam, entre um príncipe e um remédio. Você leu quatro vezes.', '{P} ouviu o seu nome no rádio, desligou o rádio, ligou de novo e ficou com medo de mudar de estação.', 'Vaga garantida. Você ligou para {C}, que já sabia, porque a cidade inteira já sabia.', 'Você está dentro. O papel da convocação tem um erro no seu nome, e você decidiu amar esse erro.'],
  no: ['A última vaga ficou com outra pessoa, por muito pouco. Você apertou a mão dela e mediu a diferença com os olhos: cabia num bolso.', 'Leram a lista até o fim. Você ainda esperou, caso tivesse verso.', 'Não deu. {P} disse "daqui a quatro anos". É muito tempo para uma frase tão curta.', 'Você foi <o primeiro|a primeira> de fora. Existe um nome para isso: reserva. Vai ver os jogos de uma cadeira que não viaja.', 'Ficou para a próxima. No ônibus de volta, você contou nos dedos a idade que vai ter.']
};

// =====================================================================
// O RIVAL
// =====================================================================
D.RIV = {
  // d: disputa direta · a: aposta (outra categoria, mesma piscina de treino)
  intro: {
    d: ['No aquecimento você reparou em alguém que faz tudo igual a você, só que um pouco antes. É {oR}, {pR}. {R:Ele|Ela} também reparou.', 'Sortearam os armários. O seu fica ao lado do {dR}, {pR}. {R:Ele|Ela} abriu a porta em cima da sua, de propósito, e pediu desculpa sem mexer o rosto.', '{oR}, {pR}, te cumprimentou com a cabeça na chegada. Na mesma tarde perguntou o seu nome a outra pessoa, na sua frente.'],
    a: ['Só tinha um horário livre no local de treino, e chegaram dois ao mesmo tempo: você e {oR}, {pR}. Dividiram o espaço com uma linha de fita. {R:Ele|Ela} mediu a fita.', '{oR}, {pR}, compete na outra categoria e treina no mesmo lugar que você. Na primeira tarde apostaram quem voltaria para casa com a melhor medalha. Quem perder paga um jantar.', 'Você e {oR}, {pR}, pegaram a mesma garrafinha e ninguém soltou. Resolveram com uma aposta: quem fizer a pior colocação paga o jantar daqui a quatro anos.']
  },
  o0: [['Encarar', 'até alguém piscar', { rs: -2, fo: 2 }, ['Ninguém piscou. A organização pediu os armários de volta.', '{R} piscou. Disse que era a lente.', 'Vocês se encararam até ficar engraçado, e {FF:nenhum dos dois quis ser o primeiro|nenhuma das duas quis ser a primeira} a rir.']], ['Oferecer metade do lanche', 'pão com alguma coisa', { rs: 3, hap: 2 }, ['{R} cheirou, desconfiou, comeu e no dia seguinte trouxe um doce {pR} que gruda no céu da boca por horas.', '{R} aceitou sem sorrir. Deixou um bilhete no seu armário: "faltou sal".', 'Vocês comeram em silêncio, lado a lado, olhando a mesma parede. Foi agradável.']], ['Copiar o aquecimento {dR}', 'na cara dura', { rs: 1, sk: 1 }, ['No terceiro dia {R:ele|ela} incluiu um passo de dança, só para ver se você fazia. Você fez.', '{R} percebeu e passou a fazer devagar, para você pegar direito.', '{R} trocou de lado, você trocou também. Virou coreografia.']]],
  // reencontros: por clima (frio, morno, quente)
  volta: {
    f: ['Quatro anos depois, {oR} está no mesmo corredor. O cabelo mudou. O jeito de não te cumprimentar, não.', '{oR} passou por você na vila e ajeitou a credencial para você ver as medalhas de broche. Você ajeitou a sua.'],
    m: ['{oR} te achou no refeitório e sentou na sua mesa sem perguntar. "Você envelheceu", disse, com aprovação.', 'Tinha um pacote na sua cama: era {dR}, com um chaveiro e um bilhete em português de tradutor. "Boa sorte, em quantidade pequena."', '{oR} aprendeu a dizer o seu nome direito. Levou quatro anos. Você ainda não consegue dizer o {R:dele|dela}.'],
    q: ['{oR} te esperava na porta da vila desde as sete. O seu voo atrasou nove horas. {R:Ele|Ela} disse que tinha acabado de chegar.', '{oR} trouxe uma mala só de comida {pR} para você. A alfândega ficou com metade, e {R:ele|ela} ainda está brigando.', 'Vocês se abraçaram no saguão por tanto tempo que as duas delegações foram na frente.']
  },
  o1: [['Marcar um treino juntos', 'antes da prova', { rs: 3, fo: 2 }, ['Vocês treinaram duas horas e esconderam um truque cada {FF:um. Os dois|uma. As duas} perceberam.', 'No meio do treino {R} corrigiu a sua respiração. Depois se arrependeu, dava para ver.', '{P} e o treinador {dR} discutiram em línguas diferentes e concordaram em tudo.']], ['Desejar que perca', 'com um sorriso', { rs: -2, fo: 3, hap: 1 }, ['"Você primeiro", respondeu {R}. Foi a conversa mais honesta da vila.', '{R} riu, anotou num papelzinho e disse que ia devolver depois da prova.', '{R} levou a sério por um dia inteiro. No outro, mandou flores murchas.']], ['Sair para comer', 'fora da vila, escondido', { rs: 4, hap: 4, fo: -1 }, ['Pegaram o ônibus errado, comeram num lugar sem placa e voltaram a pé, contando derrotas. Você contou mais, e {R:ele|ela} contou melhor.', 'Uma barraca, dois pratos e um guardanapo com o desenho de como cada {FF:um|uma} perdeu a final da vida. O guardanapo ficou com {R}.', 'O garçom perguntou há quanto tempo vocês se conheciam. "Oito anos", disse {R}. "Doze dias", você corrigiu. As duas contas estavam certas.']]],
  // correspondência entre os jogos
  carta: ['{R} mandou um cartão com três palavras: "Ainda sou melhor." No verso, o endereço, caso você queira discutir.', 'Chegou um vídeo {dR} treinando debaixo de chuva, às cinco da manhã. Legenda: "e você?".', '{R} mandou uma foto do joelho, com pontos. Você mandou a do ombro. Virou um álbum.', '{R} ligou para perguntar uma palavra em português. Era "saudade". Alguém tinha dito que não tem tradução, e {R:ele|ela} queria conferir.', '{R} perguntou se você ainda estava competindo. Você perguntou se {R:ele|ela} ainda estava perdendo. Falaram por duas horas.', 'Chegou uma caixa: um chá, um par de meias e a planilha de treino {dR}, inteira. "Usa", dizia o bilhete. "Senão não tem graça."'],
  oc: [['Responder à altura', 'com capricho', { rs: 1, fo: 2 }, ['Você mandou uma foto do pé, sem legenda. {R:Ele|Ela} emoldurou, segundo consta.', 'Você respondeu com um desenho {FF:dos dois|das duas} no pódio. No seu desenho você está mais alt<o|a>.', 'Sua resposta demorou quatro meses para ficar boa. {R} respondeu em um dia.']], ['Convidar para um treino aqui', 'tem sofá', { rs: 4, hap: 5, sk: 2 }, ['{R} veio por duas semanas, dormiu no sofá e brigou com o chuveiro. {C} chorou na despedida.', '{R} veio, aprendeu a fazer pão de queijo e te derrotou em tudo, menos no pão de queijo.', '{R} passou dez dias aqui. No bairro ainda perguntam por "aquela pessoa que cumprimenta poste".']], ['Não responder', 'mistério é treino', { rs: -3, fo: 1 }, ['{R} mandou outra. E outra. A última tinha só um ponto de interrogação, grande.', 'O silêncio fez efeito. {R} perguntou a três pessoas se você tinha se machucado.', 'Você não respondeu, e passou uma semana pensando no que teria respondido.']]],
  amigo: ['Depois da última prova {dR}, vocês trocaram de agasalho. O {R:dele|dela} tem {pR} escrito nas costas e está no seu armário. A rivalidade virou uma amizade com fuso horário.', '{R} se mudou para mais perto. "Mais perto" são cinco mil quilômetros em vez de onze. Você foi buscar no aeroporto.'],
  amor: ['{NE} edição, outra vila. Você e {R} estão na escada de incêndio às duas da manhã, com um chocolate dividido em partes que {R:ele|ela} mediu com a unha. Faz {NA} anos que vocês se veem de quatro em quatro. "É muito pouco", disse {R}, olhando para o chocolate.', 'Duas da manhã, escada de incêndio da vila. {R} trouxe um chocolate e o partiu em partes iguais, medindo com a unha. "Eu te vi em duas Olimpíadas", disse. "Contei."'],
  amorS: ['Você disse que também achava. {R} dobrou a embalagem do chocolate com muito cuidado e pôs no bolso. Está em um porta-retratos, na sala de vocês.', '"Eu também", você disse. Ficaram ali até os bombeiros da vila pedirem para liberar a escada.'],
  amorN: ['Você disse que quatro anos passam rápido. {R} riu, te deu o pedaço maior e desceu a escada na frente.', 'Você partiu o último pedaço em dois. {R} entendeu. Continuam {FF:amigos|amigas}, e continuam medindo chocolate.'],
  jantar: { g: 'Você ficou à frente. {R} pagou o jantar, reclamou do preço e guardou a nota fiscal.', p: 'Você ficou atrás e pagou o jantar. {R} pediu sobremesa duas vezes, olhando para você.', e: 'Empataram. Racharam a conta e discutiram os centavos.' }
};

// =====================================================================
// DERROTAS
// =====================================================================
// o que faltou, por modalidade: [quarto lugar, prata]
D.FALTOU = {
  judo: ['Faltavam onze segundos quando você foi ao chão. O árbitro levantou o braço para o outro lado, e você ficou um instante olhando as lâmpadas.', 'Você estava na frente até o último minuto da final. Depois, um pé que não devia estar ali.'],
  boxe: ['Três juízes a dois. O quinto demorou para virar a papeleta.', 'Final. Três a dois, para o outro canto. Levantaram um braço, e o seu ficou onde estava.'],
  mesa: ['A última bola bateu na fita, subiu, olhou para os dois lados e escolheu o seu.', 'Onze a nove no último set. O nove foi uma casquinha sua. O onze, uma {dadv}.'],
  xadrez: ['Você empatou uma partida ganha na quinta hora. Meio ponto. Existe metade de um ponto, e foi essa.', 'Terminaram empatados em primeiro. O desempate foi pela soma dos pontos dos adversários, uma conta que ninguém em casa entendeu.'],
  volei: ['Quinze a treze no quinto set. A última bola bateu na linha, do lado que dói.', 'Dois a zero na final. Depois dois a um, dois a dois, e você sabe o resto, porque passou o resto do mês sabendo.'],
  basq: ['A bola saiu da sua mão com o cronômetro em zero vírgula um. Entrou. O vídeo mostrou zero vírgula zero.', 'Dois pontos. A última bola rodou no aro mais tempo do que muita gente fica em um emprego.'],
  nata: ['Três centésimos. Você olhou para o placar, olhou para a sua mão e pediu desculpa a ela pelas unhas curtas.', 'Um centésimo. Prata. No replay as duas mãos chegam juntas, e o computador discorda.'],
  atle: ['A foto da chegada levou quatro minutos para sair. Quatro minutos em que você teve uma medalha.', 'Você só foi ver que era prata quando a outra pessoa se ajoelhou.'],
  gin: ['Um passo para trás na chegada. Trinta centímetros, um décimo, quarto lugar.', 'A sua nota apareceu, e era a maior da sua vida. A seguinte foi maior que a sua vida.'],
  skate: ['Você liderava até a última manobra de todas. Quem te passou te abraçou primeiro e olhou a nota depois.', 'Prata por oito décimos. Quem ganhou tem treze anos e perguntou se podia ficar com o seu adesivo.'],
  surfe: ['A sirene tocou com você remando. A onda que veio em seguida foi a melhor do dia e passou vazia, na sua frente.', 'Final. Faltou uma onda. O mar, que tinha dado todas, guardou essa.'],
  praia: ['Dezessete a quinze no terceiro. A última bola ficou parada em cima da rede tempo bastante para vocês se olharem.', 'Prata. Vocês sentaram na areia, <um de costas para o outro|uma de costas para a outra>, se escorando, até recolherem a rede.']
};
D.Q4 = [   // quarto lugar: três saídas, cada uma com várias versões
  ['Chorar no banheiro', 'a terceira cabine está livre', [
    'Terceira cabine. Você chorou com a testa na porta até ouvir alguém fazer a mesma coisa na cabine ao lado. Ninguém disse nada. Um pedaço de papel higiênico passou por baixo da divisória.',
    'Você ligou o secador de mãos para ninguém ouvir. Ele desliga a cada quinze segundos. Você ligou quarenta e uma vezes.',
    'A moça da limpeza entrou, viu e saiu. Voltou com uma placa de "piso molhado", pôs na porta e ficou do lado de fora, de guarda.',
    'No espelho você ensaiou a cara de quem está bem. Na oitava tentativa saiu uma parecida.',
    'Você lavou o rosto, saiu, lembrou e voltou. Fez isso três vezes. Na quarta, {P} estava na porta segurando o seu casaco aberto.']],
  ['Ligar para casa', 'é madrugada lá', [
    '{C} atendeu antes do primeiro toque. A rua inteira estava na sala. "Quarto do mundo", gritou alguém no fundo. "DO MUNDO." E começaram a cantar.',
    '"Você viu?", você perguntou. "Vi", disse {C}. "Comeu?" Você disse que não. "Então vai comer, depois a gente chora."',
    '{C} tinha assistido em pé, para dar sorte, das três às cinco e meia da manhã. "A perna está doendo", disse. "{cad:A sua também|E o seu ombro}?"',
    '{C} disse que a televisão estava com defeito, que ela mostrou outra pessoa com a medalha. Vai levar para consertar na segunda.',
    'Ninguém falou por um tempo. Dava para ouvir um galo, um ônibus e {C} dobrando a bandeira. "Quatro anos passam", disse {C:ele|ela}. "Eu espero."']],
  ['Ficar para ver o pódio', 'de pé, até o fim', [
    'Você ficou. O hino era bonito, inclusive. Quando apagaram a luz, um funcionário deixou você subir no terceiro degrau. "Cinco minutos", disse ele, e virou de costas.',
    'Você bateu palma até o fim. A pessoa do bronze desceu do degrau, andou até você e não achou o que dizer. Vocês se abraçaram com a medalha no meio, fria.',
    'O fotógrafo oficial fez a foto do pódio com você no canto, meio cortad<o|a>, batendo palma. É a sua foto preferida e a que mais dói.',
    'Durante o hino você descobriu que sabia a letra. Tinha ouvido demais.',
    'Você decorou a altura do degrau. Quarenta centímetros. Mandou {P} construir um igual no ginásio e nunca subiu nele.']]
];
D.CEDO = [   // eliminado cedo
  'Quatro anos de treino, um voo de quatorze horas e acabou antes do almoço. Você ainda estava com o adesivo da bagagem na mochila.',
  'Você saiu e o ginásio continuou. É a parte mais esquisita: a próxima pessoa já estava aquecendo.',
  '{P} te esperou com um sanduíche. "É de queijo", disse {P:ele|ela}, porque alguém tinha que dizer alguma coisa.',
  'Eliminad<o|a>. Em casa, {C} desligou a televisão, lavou a louça, secou, guardou e só então sentou.',
  'Acabou cedo. Você assistiu aos outros dias da arquibancada, com a credencial virada para dentro.',
  'Você perdeu e entrou por engano na sala dos classificados. Ficou uns dez segundos. A cadeira era ótima.',
  'O repórter perguntou o que tinha faltado. Você abriu a boca e saiu a verdade: "sono". Virou manchete em três cidades.',
  'Perdeu de primeira. No ônibus da vila só tinha você e um saltador que também tinha perdido. Vocês dividiram o fone, um lado para cada um.'
];
D.MEIO = [   // finalista ou perto disso, longe da medalha
  '{q} lugar no mundo. Existem oito bilhões de pessoas, e você pode citar o nome de todas as que ficaram na sua frente.',
  '{q} lugar. O diploma é bonito, tem fita e tudo. {C} pôs num quadro maior que o da formatura.',
  '{q}. Você chegou a uma final olímpica e saiu dela inteir<o|a>, o que não estava garantido em nenhum dos dois casos.',
  '{q} lugar. {P} fez as contas no guardanapo do avião: com a marca do treino de março, dava bronze. Rasgou o guardanapo.',
  '{q} do mundo. No aeroporto perguntaram se você tinha ido a passeio.',
  '{q} lugar. O seu nome apareceu na televisão por quatro segundos. {C} tem a gravação e pausa no segundo três.'
];
D.PRATA = ['Prata. No pódio dá para ver direitinho a nuca de quem ganhou.', 'Prata. Você sorriu na foto, na entrevista e no ônibus. No quarto, tirou o sorriso junto com o agasalho e dormiu com a medalha embaixo do travesseiro.', 'Prata. Durante uma hora você perdeu o ouro. Depois, devagar, foi ganhando a prata.', 'Prata. {P} segurou a medalha contra a luz e disse: "combina com você, que nunca gostou de amarelo".', 'Prata. {C} avisou a vizinhança que era ouro branco.'];
D.BRONZE = ['Bronze. Você já tinha dado por perdido, e agora ele está pendurado em você.', 'Bronze. Dizem que é a medalha mais feliz, porque quem ganha acabou de escapar do quarto lugar. Dizem certo.', 'Bronze. No pódio você era a pessoa que mais sorria, e a do ouro perguntou qual era a graça.', 'Bronze. {P} mordeu, fez careta e disse que era o melhor gosto da vida {P:dele|dela}.', 'Bronze. {C} poliu tanto que clareou. Tem visita que pergunta se é ouro, e {C} demora para corrigir.'];
D.OURO = ['Ouro. Você ouviu o hino de um lugar em que ele nunca tinha parecido tão comprido e quis que fosse mais.', 'Ouro. A primeira coisa que você viu foi {P}, sentad{P:o|a} no chão, de costas para a quadra, com o rosto dentro do boné.', 'Ouro. Você procurou uma câmera para falar com {C} e falou com a errada, que era de segurança.', 'Ouro. Durante uns três segundos não aconteceu nada dentro de você. Depois aconteceu tudo.', 'Ouro. Em casa eram quatro da manhã, e o bairro acordou com panela, rojão e um caminhão de gás tocando a musiquinha dele.'];
// o que a medalha rende
D.CHEGADA = [
  ['O caminhão dos bombeiros', 'Você deu a volta na cidade em cima do caminhão dos bombeiros. Na metade houve um incêndio pequeno, e você foi junto. Apagaram, e a dona da casa pediu uma foto.'],
  ['O sanduíche', 'A padaria criou um sanduíche com o seu nome. Leva mortadela, ovo e orgulho, segundo a placa. Você não gosta de ovo e come toda semana.'],
  ['O nome da rua', 'O vereador quer dar o seu nome a uma rua. É sem saída e tem três casas. {C} já foi lá conhecer os moradores.'],
  ['O estacionamento', 'Puseram uma faixa no estacionamento do mercado: "Aqui treinou {N}". O mercado também pôs o macarrão em oferta.'],
  ['A escola', 'A escola te chamou para uma palestra. As crianças fizeram três perguntas: se a medalha é pesada, se é de chocolate e se você conhece alguém famoso.'],
  ['O feriado', 'O prefeito decretou ponto facultativo. Você passou por gente na praia que te agradeceu sem saber pelo quê.']
];
D.ADEUS = {
  judo: 'Você desamarrou a faixa no meio do tatame, dobrou e deixou lá. {P} esperou todo mundo sair para buscar.',
  boxe: 'Você pendurou as luvas no prego da oficina. O prego caiu. Penduraram de novo, com bucha.',
  mesa: 'Você deu a raquete para a primeira criança da fila. Ela perguntou se tinha outra cor.',
  xadrez: 'Na última partida, você deitou o seu rei devagar, embora estivesse ganhando. {Adv} entendeu e deitou o {v:dele|dela} também.',
  volei: 'Você deixou as joelheiras no centro da quadra. Ninguém quis encostar. Eram muito velhas.',
  basq: 'Você fez o último arremesso com o ginásio vazio e a luz já apagada. Pelo barulho, entrou.',
  nata: 'Você pendurou a touca na raia quatro e nadou uma última piscina bem devagar, olhando o azulejo como quem se despede de um vizinho.',
  atle: 'Você deixou {cad:as sapatilhas|as luvas} na linha de chegada, viradas para fora, e foi embora {pro:de mochila nas costas|com a lâmina no ombro}. O bode acompanhou até o portão.',
  gin: 'Você bateu {bra:as mãos|a mão no corpo} uma última vez e a nuvem de magnésio ficou no ar. Quando baixou, você já tinha saído.',
  skate: 'Você nem anunciou nada. Um dia foi à pista só para olhar, {cad:sentou na|parou junto da} grade e gostou.',
  surfe: 'Você avisou que era a última onda. Depois da última, pegou mais uma. Faz isso até hoje.',
  praia: 'Você e {A} enterraram a bola da última partida na areia do posto, bem fundo. Um cachorro achou na mesma tarde.'
};
D.ADEUSP = ['{P} te entregou o apito sem bolinha. "Vai precisar", disse. "Eu avisei que cedo era cinco."', '{P} abriu a gaveta dos envelopes. Estavam todos lá, desde o primeiro. "Pronto", disse. "Pagou."', '{P} não falou nada. Pôs a mão na sua cabeça, como fazia quando você tinha oito anos, e a mão já não alcançava direito.', '{P} pediu para você ficar para fechar o ginásio. Era a primeira vez que {P:ele|ela} te deixava com a chave.'];
D.ADEUS0 = ['Você parou. Ninguém fez festa. Na segunda-feira, às cinco da manhã, você acordou sozinh<o|a>, sem ter para onde ir, e fez café.', 'Você parou. O corpo levou um mês para acreditar e um ano para agradecer.', 'Você parou de competir. {EQC} foi para cima do armário, onde ainda dá para alcançar.'];

// =====================================================================
// DIÁRIO DE QUEM SÓ APERTA +1 ANO
// =====================================================================
D.AUTO = {
  sobe: ['Você subiu de turma {nS}. Agora perde para gente melhor.', '{P} te mudou para o treino das cinco. Era um elogio, com despertador.', 'Convocaram você para {LV}. {C} mandou plastificar o papel.'],
  desce: ['Você caiu no ranking {dS}. {P} disse que ranking é uma folha de papel, e jogou fora a folha.', 'O corpo pediu para descer um degrau {nS}. Você desceu, olhando para cima.'],
  largou: ['Você foi faltando ao treino até a falta virar costume. {EQC} ficou no armário, embaixo do cobertor.', 'Você parou de treinar {S}. {P} manteve o seu nome na lista de chamada por mais dois anos.', 'O treino {dS} foi ficando para a semana que vem. Uma hora acabaram as semanas.'],
  jogos: ['Foi às Olimpíadas {dL} e terminou em {q} lugar {nS}. Voltou com a credencial, um broche e a sensação de que o corredor era maior na ida.', 'Competiu nas Olimpíadas {dL}: {q} lugar {nS}. {C} assistiu de madrugada com o volume no mínimo.', 'Olimpíadas {dL}, {q} lugar {nS}. Tem uma foto sua em que quem pisca é você.'],
  medalha: ['MEDALHA! Você ganhou {MED} {nS} nas Olimpíadas {dL}! A sua rua não dormiu.'],
  fora: ['Ficou fora das Olimpíadas {dL} por um nome na lista. Viu {S} pela televisão, dando opinião para a parede.', 'A seletiva {dS} não veio. Você assistiu às Olimpíadas {dL} de braços cruzados e torceu mesmo assim.'],
  prof: ['{P} morreu num domingo, dia sem treino. No velório tinha gente de três gerações, e todos chegaram dez minutos antes.', '{P} morreu dormindo, às cinco da manhã. Ninguém achou estranho o horário. A turma inteira foi de uniforme.'],
  fim: ['O corpo decidiu antes de você. A carreira {nS} acabou aos {a} anos, e {P} disse que foi na hora certa.', 'Você se despediu da seleção {dS} aos {a} anos. Ainda acorda às cinco.'],
  preso: 'A carreira {nS} não sobreviveu à cadeia.', gravida: 'As Olimpíadas {dL} passaram na televisão da maternidade. Você gritou mais que a sala inteira, e ninguém soube se era pela prova.'
};

// =====================================================================
// ACIDENTE: raro, só para quem está competindo
// =====================================================================
D.ACI = {
  cad: ['Um caminhão, uma curva, uma tarde de terça. Você acordou no hospital sem sentir as pernas. O resto do ano teve corredores compridos, uma cadeira que range e uma quantidade enorme de gente falando baixo.', 'Na oitava semana, {P} entrou no quarto falando alto, como sempre. Trouxe um folheto amassado e disse que o treino era às cinco.'],
  pro: ['A moto que te acertou nem parou. Você perdeu a perna esquerda abaixo do joelho e, nos primeiros meses, continuou calçando dois tênis por hábito.', 'No dia em que a prótese chegou, {P} estava lá. Pediu para ver, bateu nela com o dedo e perguntou quanto pesava, como quem compra equipamento.'],
  vis: ['Uma doença rara na retina foi apagando a sua vista pelas beiradas. Em um ano sobrou o centro, embaçado, como vidro de banheiro.', '{P} apagou a luz do ginásio e mandou você fazer o aquecimento. Você fez inteiro. "Então", disse {P:ele|ela}, "qual é o problema?"'],
  o: { volta: ['Voltar aos treinos', 'outra categoria, o mesmo professor', 'Os primeiros meses foram de raiva, tombo e adaptação, nessa ordem e misturados. Um dia você errou um movimento e ficou com raiva do erro, só do erro. {P} viu e foi buscar café.'], outro: ['Tentar outro esporte', 'com o mesmo despertador', 'Você quis começar de novo em outra coisa. {P} disse que não entendia nada daquilo, e foi com você na primeira aula mesmo assim.'], para: ['Parar por aqui', 'e cuidar da vida', 'Você parou. {P} não insistiu. Passou a aparecer aos domingos, com pão, e ficava para o almoço.'] }
};

// =====================================================================
// A VIDA DEPOIS
// =====================================================================
D.DEP = {
  prof: { i: '📋', n: 'Professor<|a>', s: 'Uma turma às cinco da manhã. Agora o apito é seu', e: 'Você abriu uma turma. No primeiro dia apareceram seis crianças, duas mães e um cachorro. Você se ouviu dizer "de novo" com a voz {dP}.' },
  com: { i: '🎙️', n: 'Comentarista de madrugada', s: 'Explicar {S} para quem perdeu o sono', e: 'Te contrataram para comentar provas entre as duas e as cinco da manhã. A audiência são porteiros, enfermeiras, recém-nascidos e gente com azia.' },
  proj: { i: '🏚️', n: 'Projeto no bairro', s: 'Um galpão, um telhado que pinga e quarenta crianças', e: 'A prefeitura te cedeu um galpão. "Cedeu" quer dizer que ninguém achou a chave. Você trocou o cadeado e pôs uma placa.' }
};
D.ALU = {
  novo: ['{J} tem {JI} anos, chegou atrasad{J:o|a}, com o tênis do irmão, e fez de primeira uma coisa que te custou dois anos.', '{J}, {JI} anos, não fala com ninguém e não para quieto{J:|}. Hoje ficou depois da aula, sozinh{J:o|a}, repetindo. Você apagou a luz do corredor e deixou a do ginásio.', '{J} tem {JI} anos e disse que odeia {S}. Veio trinta e uma aulas seguidas para confirmar.'],
  jogos: ['{J} se classificou. Quando leram a lista, {J:ele|ela} não procurou os pais. Procurou você.', '{J} se classificou de novo. Desta vez a lista saiu no celular, no meio do almoço, e {J:ele|ela} só virou a tela para o seu lado.', 'Terceira edição de {J}. A federação mandou a credencial de <treinador|treinadora> já com o seu nome e com a sua foto da primeira vez. Ninguém comentou o cabelo.']
};
// cenas da segunda vida (k: prof com proj)
const P2 = D.CENAS2 = [];
const Q = (id, k, i, t, x, ...o) => P2.push({ id, k, i, t, x, o });
Q('p_mensal', 'prof', '✉️', 'A mensalidade', 'A mãe de {J} te entregou um envelope com metade da mensalidade e um pedido de desculpa pela outra metade.',
  ['Guardar fechado, na gaveta', 'com os outros', 1, { hap: 6, kar: 5, al: 4 }, 'A gaveta já tem onze. Você entendeu, muitos anos depois, por que a {dP} tinha chave.', {}, ''],
  ['Aceitar a metade', 'as contas existem', 1, { din: 600, hap: 1, al: 1 }, 'Você anotou "pago" no caderno, inteiro, e pagou a luz do ginásio com a sua parte.', {}, ''],
  ['Trocar por marmita', 'ela cozinha bem', 1, { hap: 5, hea: 1, al: 3 }, 'Toda terça chega uma marmita. {J} come metade antes de entregar, e todo mundo finge que não.', {}, '']);
Q('p_cinco', 'prof', '⏰', 'Cinco da manhã', '{J} faltou três dias seguidos. No quarto, você acordou às quatro e já estava na porta da casa {J:dele|dela} antes de decidir ir.',
  ['Tocar a campainha', 'são quatro e quarenta', 0.7, { al: 5, hap: 4 }, 'Quem abriu foi {J}, já de uniforme. O despertador tinha quebrado, e a vergonha tinha feito o resto. Foram {JJ:os dois|as duas} a pé.', { al: 1, hap: 1 }, 'Quem abriu foi o pai, de cueca. A conversa foi curta e memorável. {J} voltou na semana seguinte.'],
  ['Esperar no ponto de ônibus', 'com dois pães', 1, { al: 4, hap: 3 }, 'Às cinco e dez {J:ele|ela} apareceu, viu você, viu o pão e sentou. Ninguém falou das faltas.', {}, ''],
  ['Ir embora', 'cada um sabe da sua vida', 1, { hap: -2, al: -2 }, 'Você ficou o treino inteiro olhando para a porta. {P} fazia a mesma cara.', {}, '']);
Q('p_perdeu', 'prof', '🥪', 'Vestiário vazio', '{J} perdeu feio logo cedo e está sentad{J:o|a} no vestiário, de tênis desamarrado, olhando para o ralo.',
  ['Dar um sanduíche', 'é de queijo', 1, { al: 5, hap: 5 }, '"É de queijo", você disse, porque alguém tinha que dizer alguma coisa.', {}, ''],
  ['Contar da sua pior derrota', 'com detalhes', 1, { al: 5, hap: 4 }, 'Você contou inteira, sem a parte heroica que costuma pôr. No fim {J} estava rindo de você, e melhorou muito.', {}, ''],
  ['Mostrar o erro no vídeo', 'agora, a quente', 0.4, { al: 6 }, '{J} viu, voltou, viu de novo e pediu para treinar naquele dia mesmo.', { al: -4, hap: -2 }, '{J} viu o vídeo e o tênis, e escolheu olhar para o tênis.']);
Q('p_melhor', 'prof', '⚖️', 'Melhor que você', 'Você cronometrou {J} duas vezes, conferiu o cronômetro e foi buscar outro. {J:Ele|Ela} é melhor do que você era com a mesma idade. Bastante.',
  ['Contar para {J:ele|ela}', 'olho no olho', 0.6, { al: 6, hap: 4 }, '"Eu sei", disse {J}. "Vi os seus vídeos." Depois ficou vermelh{J:o|a} e deu mais dez voltas.', { al: -3 }, 'Subiu à cabeça e ficou lá até maio.'],
  ['Contar para {P}', 'ou para a foto {P:dele|dela}', 1, { hap: 6, kar: 2 }, 'Você ficou um tempo olhando para o apito velho pendurado na parede. Parecia que ele ia dizer "eu vi".', {}, ''],
  ['Não contar para ninguém', 'e dobrar o treino', 1, { al: 4, hap: 2 }, '{J} reclamou que você estava mais chat<o|a>. É assim que se diz, nesse ramo.', {}, '']);
Q('p_convite', 'prof', '🏙️', 'O clube grande, de novo', 'Um clube grande quer levar {J}. Tem alojamento, piso novo, fisioterapeuta. Não tem você. {J} veio contar olhando para a parede.',
  ['Dizer "vai"', 'antes que {J:ele|ela} termine a frase', 1, { al: 9, hap: -2, kar: 5 }, 'Você disse "vai" e foi arrumar uma prateleira que já estava arrumada.', {}, ''],
  ['Pedir mais um ano', 'por motivos técnicos', 0.5, { al: 3, hap: 2 }, '{J} ficou. Os motivos eram técnicos em uns quarenta por cento.', { al: -5, hap: -3 }, '{J} ficou, e ficou calad{J:o|a}. Foi embora um ano depois, sem passar para se despedir.'],
  ['Ir junto', 'na mesma linha do contrato', 0.35, { al: 9, hap: 7, din: 18000 }, 'O clube leu, coçou a cabeça e assinou. Você levou o apito.', { al: 4, hap: 1 }, 'O clube riu. {J} não achou graça e recusou por você.']);
Q('c_nome', 'com', '🗣️', 'Consoantes', 'São três da manhã, você está ao vivo, e o próximo atleta tem um sobrenome com onze consoantes e nenhuma vogal disponível.',
  ['Tentar', 'com fé', 0.4, { hap: 6, fama: 2 }, 'Saiu perfeito. A embaixada ligou para agradecer.', { hap: 3, fama: 1 }, 'Saiu parecido com um pedido de socorro. Um ouvinte ligou para perguntar se você estava bem.'],
  ['Chamar pelo número', 'o oito', 1, { hap: 2 }, 'O oito ganhou. Você passou a madrugada gritando "É O OITO!", e pegou.', {}, ''],
  ['Dar um apelido', 'com respeito', 0.8, { hap: 6, fama: 2 }, 'Você chamou de Beto. O Beto soube, adorou e mandou um cartão assinado "Beto".', { hap: -1 }, 'A família assistia. Eles não acharam que tinha cara de Beto.']);
Q('c_dormiu', 'com', '😪', 'Ao vivo', 'Você cochilou no ar. Foram seis segundos, durante os quais o Brasil ouviu a sua respiração.',
  ['Dizer que era suspense', 'com voz grave', 0.7, { hap: 6, fama: 2 }, '"Escutem o silêncio desta prova." Os críticos chamaram de corajoso.', { hap: 1 }, 'O narrador contou a verdade, com sonoplastia.'],
  ['Pedir desculpa', 'e um café', 1, { hap: 3, kar: 2 }, 'Chegaram quarenta e duas mensagens de porteiros. Todas diziam "tamo junto".', {}, ''],
  ['Vender para a loja de colchão', 'está tudo gravado', 0.6, { din: 8000, hap: 5 }, 'O comercial usa os seis segundos inteiros. É o melhor trabalho da sua vida, dormindo.', { hap: 1 }, 'A loja respondeu que preferia alguém vestido de travesseiro.']);
Q('c_chorou', 'com', '🎧', 'O quarto lugar dos outros', 'Alguém acabou de ficar em quarto. A câmera fechou no rosto da pessoa, e o diretor pediu no seu ouvido: "fala, fala".',
  ['Falar', 'você sabe do que se trata', 1, { hap: 5, fama: 3, kar: 3 }, 'Você disse duas frases, e o país inteiro parou de mastigar. Ninguém lembra das palavras. Lembram da voz.', {}, ''],
  ['Ficar em silêncio', 'e deixar a pessoa em paz', 1, { hap: 4, kar: 4, fama: 1 }, 'O diretor gritou, depois parou de gritar. Foram vinte segundos sem comentário. Ela te procurou, um ano depois, para agradecer por eles.', {}, ''],
  ['Contar da sua pior derrota', 'para o país inteiro', 1, { hap: 6, fama: 3 }, 'Você contou, ao vivo, às quatro da manhã. No dia seguinte tinha gente na fila do pão te contando as dela.', {}, '']);
Q('c_avo', 'com', '📺', 'Audiência fiel', 'Descobriram quem assiste ao seu programa toda madrugada, sem falta: uma senhora de noventa e um anos que não entende nada de {S} e te acha "muito educad<o|a>".',
  ['Mandar um beijo no ar', 'com nome e bairro', 1, { hap: 6, kar: 3 }, 'Ela derrubou o chá. A neta filmou. Agora a senhora comenta com você, da poltrona, e às vezes acerta.', {}, ''],
  ['Visitar', 'com bolo', 1, { hap: 8, kar: 4 }, 'Ela te mostrou um caderno com o resultado de todas as provas desde a sua estreia. Embaixo de cada uma, a cor da sua gravata<| ou do seu brinco>.', {}, ''],
  ['Explicar a regra só para ela', 'durante a final', 0.7, { hap: 5, fama: 2 }, 'O país inteiro finalmente entendeu a regra. Obrigado, Dona Alzira.', { hap: 2 }, 'Ela ligou dizendo que preferia quando não entendia.']);
Q('j_telhado', 'proj', '🌧️', 'O telhado', 'Choveu dentro do galpão. As crianças acharam ótimo. Você tem catorze baldes e quinze goteiras.',
  ['Consertar com o seu dinheiro', 'telha não é caro. Telhado é', 1, { din: -9000, hap: 6, kar: 6, al: 3 }, 'Telhado novo. Na primeira chuva as crianças ficaram paradas, ouvindo, meio decepcionadas.', {}, ''],
  ['Fazer mutirão', 'com churrasco', 0.75, { hap: 7, kar: 4, al: 2 }, 'Vieram trinta e quatro pessoas, e três sabiam consertar telhado. As outras sabiam churrasco. Ficou pronto no domingo.', { hap: 3 }, 'Comeram o churrasco. As goteiras são dezessete.'],
  ['Incluir a goteira no treino', 'desvia da gota', 1, { hap: 5, al: 3 }, 'O reflexo da turma melhorou tanto que perguntaram qual era o método.', {}, '']);
Q('j_menino', 'proj', '🚪', 'Alguém no portão', 'Faz duas semanas que uma criança assiste ao treino do lado de fora, com os dedos na grade. Vai embora quando você chega perto.',
  ['Deixar o portão aberto', 'e não falar nada', 1, { hap: 5, kar: 4, al: 3 }, 'No terceiro dia estava do lado de dentro, encostada na parede. No quinto, na fila.', {}, ''],
  ['Pedir ajuda para carregar um colchão', 'está pesado', 0.8, { hap: 6, kar: 4, al: 4 }, 'Carregou, ficou e perguntou se amanhã tinha outro colchão.', { hap: 1 }, 'Carregou, agradeceu e foi embora. Voltou um mês depois, com um irmão.'],
  ['Chamar pelo nome', 'você perguntou na padaria', 0.6, { hap: 6, al: 4 }, 'Levou um susto. Ninguém costuma saber. Entrou.', { hap: -1 }, 'Levou um susto e correu. Muito rápido, aliás. Você anotou o tempo.']);
Q('j_politico', 'proj', '🎀', 'A inauguração', 'Um candidato quer inaugurar o seu projeto. O projeto existe há seis anos. Ele trouxe uma fita, uma tesoura e um fotógrafo.',
  ['Deixar, em troca de um piso', 'por escrito', 0.6, { hap: 4, al: 5 }, 'Chegou o piso, na véspera da eleição, à noite. Instalaram em uma hora. Está ótimo.', { hap: -4 }, 'Ele cortou a fita, sorriu e levou a tesoura, que era sua.'],
  ['Pôr ele para treinar', 'com as crianças de sete anos', 0.8, { hap: 8, kar: 2 }, 'Durou quatro minutos. O fotógrafo registrou os quatro. Nenhum deles foi usado na campanha.', { hap: 3 }, 'Ele era bom. Ficou constrangedor para as crianças.'],
  ['Recusar', 'com um sorriso', 1, { hap: 3, kar: 4 }, 'Ele inaugurou o poste da frente.', {}, '']);
Q('j_placa', 'proj', '🪧', 'O nome na placa', 'As crianças votaram um nome para o projeto. Ganhou "Tubarões Voadores do Galpão", com trinta votos. O seu nome teve um, e foi o seu.',
  ['Pintar os tubarões', 'com asas', 1, { hap: 7, kar: 2 }, 'Você pintou. Parecem linguiças com vontade. Está todo mundo apaixonado por elas.', {}, ''],
  ['Pedir recontagem', 'por esporte', 0.3, { hap: 5 }, 'Na recontagem você teve dois votos. Alguém ficou com pena.', { hap: 4 }, 'Na recontagem você teve zero. Você tinha votado errado.'],
  ['Pôr o nome {dP}', 'ninguém votou nisso', 1, { hap: 6, kar: 5 }, 'Ninguém reclamou. Uma criança perguntou quem era. Você sentou no chão e contou, e o treino começou quarenta minutos atrasado.', {}, '']);
D.ALJ = [   // o tempo técnico do aluno nos jogos: [rótulo, risco, deu certo, deu errado]
  ['Dizer o que {P} te dizia', 1, 'Você disse só o bordão. {J} riu, respirou e voltou. Quem estava perto não entendeu nada.', 'Você disse o bordão, e {J} pediu para repetir em português.'],
  ['Dizer a verdade: está perdendo, e dá', 2, '"Quanto falta?" "Pouco." "Então dá." {J:Ele|Ela} voltou com uma cara que você só tinha visto no espelho.', '"Está perdendo", você disse. {J} já sabia. Faltou a segunda parte da frase, que o barulho engoliu.'],
  ['Mandar fazer aquela, a que só dá certo no treino', 3, '{J} te olhou, você fez que sim com a cabeça. Na televisão pareceu loucura. No galpão era terça-feira.', 'Só dá certo no treino.']
];
D.ALR = { 1: 'OURO. {J} atravessou o ginásio inteiro com a medalha na mão e pôs no seu pescoço. Você tentou devolver. Não teve conversa.', 2: 'Prata. {J} chorou no seu ombro e perguntou se você tinha chorado também, na sua vez. Você disse que ainda ia chorar.', 3: 'Bronze. {J} subiu no pódio e apontou para a arquibancada. Quem estava do seu lado olhou para trás, procurando alguém importante.', 4: 'Quarto lugar. Você foi até o banheiro, terceira cabine, e passou um pedaço de papel por baixo da porta.', 9: ['{q} lugar. {J} saiu com a cabeça baixa. Você tinha um sanduíche na bolsa desde cedo.', '{q} lugar. {J} quis saber o que faltou. Você sabia, com três casas decimais, e disse que isso era assunto de segunda-feira.', '{q} lugar. {J} pediu desculpa. Você respondeu que ninguém pede desculpa por um {q2} lugar no mundo inteiro, e foram ver a final da arquibancada.'] };

// =====================================================================
// O QUADRO NA PAREDE
// =====================================================================
D.LUGAR = [['Na sala', 'na sala, em cima da televisão'], ['No quarto', 'no quarto, do lado da cama'], ['Na casa {dC}', 'na casa {dC}, ao lado do calendário da farmácia'], ['No ginásio {dP}', 'no ginásio {dP}, perto do bebedouro'], ['No banheiro', 'no banheiro, onde todo mundo lê sem pressa']];
D.VISITA = ['Uma visita parou na frente do quadro e perguntou se era montagem.', 'O rapaz da internet consertou o fio, viu o quadro e não quis cobrar a visita.', 'O quadro do pódio entortou sozinho durante a noite. Você acertou com o dedo e ficou ali mais um pouco.', 'Você tirou o pó do quadro. A medalha do desenho brilha mais que a de verdade.', 'Alguém contou, na sua sala, a história do quadro, inteira e errada. Ficou melhor.', 'Uma criança da vizinhança perguntou quem era a pessoa jovem do quadro. Você disse que também não lembrava direito.'];
D.NETO = {
  m: ['{q} parou na frente do quadro, com um biscoito na mão. "Quem é essa pessoa no degrau?", perguntou. Você disse que era você. {q2} olhou para a foto, olhou para você, olhou para a foto.', '{q} subiu na cadeira para ver o quadro de perto e deixou uma digital de chocolate na medalha. "Isso é de verdade?"'],
  q: ['{q} parou na frente do quadro. "Tem três pessoas no degrau", disse. "Qual é você?" Você apontou para o canto, para quem batia palma, meio cortad<o|a> pela moldura.', '{q} contou as pessoas do pódio com o dedo e chegou em você, no canto. "Por que você está batendo palma para eles?"'],
  p: ['{q} achou o seu nome no quadro da delegação. "Você ganhou?", perguntou. Tem perguntas que as crianças fazem de primeira.']
};
D.NETO.o = {
  m: [['Contar como foi', 'sem aumentar', 'Você contou. No fim {q2} perguntou se dava para fazer de novo, amanhã, depois da escola.'], ['Aumentar um pouco', 'tinha um tubarão', 'Na sua versão havia chuva, um tubarão e uma perna quebrada. {q2} contou na escola. A professora ligou para dar os parabéns pelo tubarão.'], ['Buscar a medalha', 'na caixa de sapatos', '{q2} usou a medalha o domingo inteiro, no almoço, no quintal e no banho. Dormiu com ela. Ninguém teve coragem de tirar.']],
  q: [['Dizer que foi merecido', 'e que doeu', '"Doeu muito?" Muito. {q2} pensou, foi buscar a caneta amarela e desenhou uma medalha em você, por cima do vidro. Ninguém nunca limpou.'], ['Explicar o que é quarto lugar', 'com biscoitos', 'Você enfileirou oito bilhões de biscoitos, em teoria, e comeu três. "Aí vem o seu", disse {q2}, e guardou aquele.'], ['Contar da terceira cabine', 'e do papel por baixo da porta', '{q2} ouviu sem piscar. Dias depois brigou na escola, se trancou no banheiro, e um colega passou um papel por baixo da porta. Voltou contando que funciona.']],
  p: [['Dizer que não', 'e que foi ótimo', '"E por que tem quadro?" Você não soube responder na hora. Respondeu no dia seguinte, no café, e levou a manhã inteira.'], ['Dizer que ganhou um broche', 'em forma de lagosta', 'Você achou a lagosta na gaveta. {q2} usa na mochila, e já trocaria por dois dinossauros.'], ['Levar até a quadra', 'e mostrar com o corpo', 'Você mostrou um movimento, um só. As costas reclamaram até quarta. {q2} aprendeu até sexta.']]
};
D.NETO.q3 = [
  D.NETO.o.q[2],
  ['Contar do telefonema de madrugada', 'palavra por palavra', '{q2} quis saber o que disseram do outro lado. Você repetiu igual, com a pausa. Naquela noite {q2} ligou para você às três da manhã, para ver se você atendia. Você atendeu.'],
  ['Contar que você ficou até o fim', 'de pé', '"Por quê?", perguntou {q2}. "Porque alguém tinha que ver direito." No recital da escola {q2} errou quase tudo e ficou até o final para aplaudir os outros. De pé.']
];

// =====================================================================
// O QUE VALE PARA QUALQUER ESPORTE (misturado com o treino de cada um)
// =====================================================================
D.TREINOG = [
  'Faltou luz no meio do treino. {P} mandou continuar. Vocês descobriram quem respira alto.',
  '{P} trouxe um cronômetro novo. O antigo era mais generoso, e todo mundo sentiu.',
  'Choveu tanto que o ônibus não passou. Você foi {cad:a pé|pela rua}, chegou às seis, e o treino das cinco começou às seis.',
  'Hoje a turma dos pequenos ficou para assistir. Você errou tudo com muita elegância.',
  'O rádio do ginásio só pega uma estação. Você já aqueceu ouvindo missa, leilão de gado e um debate sobre pressão alta.',
  '{P} esqueceu a chave. O aquecimento foi em volta do quarteirão, com metade do bairro dando opinião da janela.',
  'O preparador passou uma série nova com nome de dança. Não é uma dança.',
  '"Mais uma", disse {P}. Era a quinta "mais uma".',
  'Você chegou com sono, treinou com sono e melhorou uma coisa que não melhorava desde março. Ninguém entendeu, nem o sono.',
  'Quebraram o bebedouro. Durante três semanas a hidratação foi por conta da vizinha da frente, de mangueira.',
  'Apareceu um cachorro no treino. Já sabe a hora do intervalo e fica do lado {dP}.',
  'Hoje foi só alongamento. Você descobriu um músculo atrás do {cad:joelho|ombro} que guardava mágoa.',
  'Às cinco da manhã de primeiro de janeiro só tinha {P} no portão. "Achei que você não vinha", disse, segurando dois cafés.',
  'Vocês treinaram o mesmo detalhe por duas horas. É do tamanho de uma unha. {P} jura que é nele que se ganha.'
];
// o professor do bairro, depois que você foi para o clube grande
D.VELHO = [
  'Em vez do café do clube, você foi ao ginásio antigo. {V} estava lá, às cinco, com onze crianças. "De novo", disse, para elas. Depois te viu e disse de outro jeito.',
  '{P} perguntou quem te ensinou a cair daquele jeito. Você disse: {V}. {P} anotou.',
  '{V} mandou um pote de doce pelo motorista do ônibus das quatro e quarenta. Levou duas semanas e três motoristas. Chegou cheio.'
];
D.CAFE = [
  '{P} dividiu o pão com você e falou da artrite, do governo e, por último, da sua pressa.',
  '"Você está com medo de quê?", perguntou {P}, mexendo o café. Você respondeu. {P} continuou mexendo o café, que já nem tinha açúcar.',
  'Vocês ficaram vendo a rua. {P} apontou uma senhora com três sacolas: "olha a base". Era uma ótima base.',
  '{P} te mostrou uma foto da primeira turma. Você está nela, de boca aberta, olhando para o lado errado.',
  '"Quando eu parar, o apito é seu", disse {P}. Depois fez uma cara de quem não vai parar.',
  '{P} perguntou se você come direito, se dorme direito e se já ligou para {C}. Nessa ordem de importância, segundo {P:ele|ela}.',
  '{P} guarda todos os seus números de competição numa pasta de contas a pagar. Disse que era para não perder. A pasta está etiquetada com o seu nome.',
  'Você perguntou se tinha futuro. {P} respondeu que tinha treino, e às cinco.',
  '{P} contou que já dormiu no ginásio por causa de uma goteira. Ela caía no lugar onde você treina.',
  'Vocês não falaram de {S} nenhuma vez. Falaram de feijão. Foi a melhor conversa do ano.',
  '"Hoje você perdeu bonito", disse {P}. Você esperou o resto da frase. Era só isso.',
  '{P} te ensinou a dar um nó. Não serve para {S}. "Serve para o resto", disse.',
  '{P} esqueceu o seu nome por um segundo e te chamou pelo de um aluno de trinta anos atrás. Era o melhor que já tinha passado por ali.',
  'Você pagou o café. {P} pagou o seguinte. Faz anos que os dois acham que estão devendo.',
  '{P} pediu para ver a sua mão, virou, olhou a palma e devolveu. "Está trabalhando", disse.',
  'Vocês erraram o caminho do café e andaram quarenta minutos. {P} contou os passos e disse que valeu como treino.',
  '{P} tem uma teoria sobre quem mexe o café para a esquerda. Você passou a mexer para a direita.',
  '"O que você faz quando não treina?", perguntou {P}. Você demorou tanto que {P:ele|ela} pediu outro café.',
  '{P} trouxe um recorte de jornal amarelo. Era sobre outra pessoa, de outra época, e {P:ele|ela} leu inteiro, em voz alta.',
  'O garçom perguntou se vocês eram parentes. {P} respondeu que sim, para encurtar.',
  '{P} disse que nunca gostou de {S}. Gostava de gente que insiste, e {S} era onde tinha mais.',
  '{P} dormiu sentad{P:o|a} no meio da sua história. Acordou, disse "e aí?" e acertou o ponto onde você estava.',
  'Chovia, e o café estava fechado. Vocês tomaram o da garrafa, no carro, com o vidro embaçado, e {P} desenhou no vidro o seu erro de sempre.',
  '{P} quis saber de quem você tem medo na próxima prova. Você disse um nome. "Boa escolha", disse {P}.'
];
// como está a criança da turma, antes da pergunta do ano
D.ALUQ = ['{J} chegou antes de você e já tinha varrido o chão, inclusive onde não precisava.', '{J} apareceu com o tênis furado e disse que era ventilação.', 'A mãe {J:do|da} {J} ligou para saber se está tudo bem, porque em casa só se fala nisso.', '{J} anda repetindo as suas frases para os menores, com a sua cara.', '{J} ficou três semanas sem vir e voltou sem explicar. Você não perguntou.', '{J} pediu para trocar de lugar com quem é melhor. Quer ver de perto.', '{J} descobriu um vídeo seu, antigo, e agora faz perguntas difíceis.', 'O boletim {J:do|da} {J} melhorou, e a escola quer saber o que você anda fazendo.', '{J} está com raiva de um movimento só, há dois meses.', '{J} ri quando erra. Antes chorava.', '{J} perguntou se você ficou triste quando parou. A turma inteira parou para ouvir.', '{J} já treina sem você mandar e finge que não, quando você chega.', '{J} trouxe {J:um amigo|uma amiga} que "só veio olhar". Já está de touca, de luva ou do que for.', '{J} anotou os próprios tempos na parede do quarto. A mãe mandou uma foto da parede.'];
// ano sem novidade, depois do esporte
D.CALMO = {
  prof: ['A turma tem onze crianças, dois irmãos emprestados e um cachorro que já sabe a hora do intervalo.', 'Você apitou às cinco. Às cinco e um, uma criança perguntou se faltava muito.', 'Hoje ninguém errou nada. Você desconfiou e mandou repetir.', 'Uma mãe ficou para assistir e, no fim, estava aquecendo junto.', 'Você falou "de novo" trinta e oito vezes. Alguém contou e fez um cartaz.', 'Dois alunos brigaram pelo mesmo canto do ginásio. Você deu o canto para um terceiro.', 'Apareceu um pai perguntando se o filho tinha futuro. Você disse que tinha treino, e às cinco.', 'Você guardou a chave no lugar de sempre. Depois passou uma hora procurando o lugar de sempre.', 'Choveu dentro. A turma treinou em volta da goteira e já trata a goteira por nome.', 'Uma menina de sete anos te corrigiu na frente de todo mundo. Estava certa.', 'No fim do ano entregaram um cartão com o seu desenho. O apito saiu maior que a cabeça.'],
  com: ['Madrugada tranquila. Você explicou a mesma regra para três porteiros diferentes, e um deles discordou.', 'O outro comentarista faltou. Você fez as perguntas e deu as respostas, e em uma delas discutiu.', 'Às quatro da manhã a transmissão caiu. Vocês narraram um corredor vazio por doze minutos, com emoção.', 'Uma ouvinte ligou de uma maternidade. Você ficou no ar até nascer.', 'Ninguém dormiu, ninguém ganhou de virada. Você falou da chuva de lá e da chuva daqui.', 'O café acabou às três e dez. A partir daí a análise ficou mais honesta.', 'Um caminhoneiro mandou mensagem de um posto: "continua falando, que faltam duzentos quilômetros". Você continuou.', 'Você elogiou a prova inteira de uma atleta. Era a reprise do ano passado.', 'O diretor pediu mais emoção. Você deu, no intervalo comercial, com o microfone aberto.', 'Prorrogaram a prova por causa do vento. Vocês falaram de receita de bolo por cinquenta minutos, e a audiência subiu.', 'Uma enfermeira escreveu que a ala inteira te ouve baixinho. Você passou a falar mais baixo.'],
  proj: ['O galpão abriu todos os dias. Parece pouco, escrito assim.', 'Sumiram duas bolas e apareceu um violão. Ninguém sabe de quem era nada disso.', 'Uma criança trouxe a avó. A avó trouxe as amigas. Agora tem turma das dez.', 'Vocês pintaram a parede. A tinta que sobrou explica o cachorro azul.', 'Hoje foram cinquenta e duas crianças. O lanche era para quarenta. Deu.', 'A prefeitura mandou um ofício de parabéns. O telhado continua pingando, agora em cima do ofício.', 'Um menino que nunca fala disse "tchau". O galpão inteiro respondeu.', 'Três dos primeiros alunos voltaram, altos, para carregar caixa. Um deles tem barba.', 'Doaram quarenta pares de tênis, todos do pé quarenta e quatro. Virou uma modalidade nova.', 'Você contou os casacos no fim do dia. Sobrou um, pequeno, e você esperou no portão até virem buscar.', 'A vizinha que reclamava do barulho agora reclama quando não tem.']
};
D.RIV.carta.push('{R} mandou o recorte de um jornal {pR} em que você aparece atrás {R:dele|dela}, com a cabeça circulada e a palavra "quem?".', 'Chegou uma caixa {pR}: três temperos, uma meia e um bilhete, "a meia é da sorte, não lave".', '{R} ligou no meio da noite. Tinha errado o fuso. Vocês conversaram mesmo assim, você de pijama e {R:ele|ela} no ônibus.', '{R} mudou de treinador e escreveu quatro páginas sobre isso. A última linha perguntava pelo seu.', '{R} mandou uma figurinha {R:dele|dela} que saiu num álbum de cereal. No verso escreveu: "a sua não tem".');
Q('c_errou', 'com', '🧾', 'O ganhador errado', 'Você gritou o nome do campeão com o peito inteiro. Era o de trás. O campeão de verdade está passando na tela, sozinho, sem narração.',
  ['Corrigir gritando mais alto', 'com convicção', 0.6, { hap: 6, fama: 2 }, 'O segundo grito saiu melhor que o primeiro. A família do campeão usa a gravação como toque de telefone.', { hap: 2 }, 'A voz falhou no meio do nome. O país acordou com um "Wanderl".'],
  ['Pedir desculpa aos dois', 'com nome e sobrenome', 1, { hap: 4, kar: 3 }, 'O de trás escreveu dizendo que foram os quatro segundos mais bonitos da carreira.', {}, ''],
  ['Culpar o monitor', 'ele não se defende', 0.5, { hap: 2 }, 'O monitor foi trocado. Você se sente mal cada vez que passa pelo antigo, no corredor.', { hap: -2 }, 'O operador do monitor também tem microfone.']);
Q('c_gemeos', 'com', '👯', 'Dois iguais', 'Hoje competem gêmeos, um contra o outro, com o mesmo uniforme, o mesmo corte de cabelo e a mesma mãe na arquibancada.',
  ['Narrar pela cara da mãe', 'ela sabe', 0.8, { hap: 8, fama: 2 }, 'Quando ela sorria e cobria a boca ao mesmo tempo, era ponto. Foi a sua melhor transmissão.', { hap: 3 }, 'A mãe também confundiu.'],
  ['Chamar de Um e Dois', 'pela ordem de nascimento', 1, { hap: 4 }, 'O Dois ganhou. Ligaram para avisar que o Dois tinha nascido primeiro.', {}, ''],
  ['Torcer para o empate', 'em voz alta', 1, { hap: 5, kar: 2 }, 'Não existe empate nessa prova. A mãe concordou com você mesmo assim.', {}, '']);
Q('c_rival', 'com', '🌐', 'Convidado de fora', 'A produção trouxe um comentarista estrangeiro para dividir a madrugada com você. Ele não fala português. Isso só foi percebido no ar.',
  ['Traduzir o que ele diz', 'você não fala a língua dele', 0.7, { hap: 7, fama: 3 }, 'Você inventou tudo. Um professor de línguas ligou para dizer que estava essencialmente certo.', { hap: 2, fama: 1 }, 'Ele citou um provérbio. Você traduziu como previsão do tempo.'],
  ['Conversar por gestos', 'no rádio', 0.5, { hap: 6 }, 'Foram os silêncios mais expressivos da história da emissora.', { hap: 2 }, 'O diretor perguntou o que estava acontecendo. Ninguém sabia.'],
  ['Dividir o café', 'e narrar juntos', 1, { hap: 6, kar: 2 }, 'Quando saiu o resultado, os dois disseram "ah" no mesmo tom. Ele voltou na semana seguinte.', {}, '']);
Q('c_menino', 'com', '✏️', 'Carta de oito anos', 'Chegou uma carta escrita a lápis. "Eu durmo na hora do seu programa, mas meu pai grava. Como faz para ser igual a você?" Tem um desenho seu com três braços.',
  ['Ler no ar', 'com o desenho na frente', 1, { hap: 8, fama: 1, kar: 2 }, 'Você leu até a metade. A outra metade o colega leu, porque alguma coisa entrou no seu olho.', {}, ''],
  ['Responder à mão', 'três páginas', 1, { hap: 7, kar: 4 }, 'Você explicou das cinco da manhã, dos ônibus e do lanche. Desenhou {P} no fim, com quatro braços.', {}, ''],
  ['Mandar o seu uniforme antigo', 'está pequeno mesmo', 1, { hap: 6, kar: 5 }, 'Veio uma foto. Serve de vestido, de capa e de barraca.', {}, '']);
Q('p_apito', 'prof', '📣', 'O apito', 'O apito sem bolinha que você herdou caiu no chão, e uma criança achou graça porque ele não apita. Você nunca tinha contado por quê.',
  ['Contar a história {dP}', 'inteira', 1, { hap: 7, al: 3 }, 'Ninguém falou nada. No dia seguinte alguém soprou o apito e a turma inteira ouviu, segundo eles.', {}, ''],
  ['Deixar cada um soprar uma vez', 'por ordem de chamada', 1, { hap: 5, al: 3 }, 'São dezenove crianças. Ele nunca esteve tão babado nem tão bem cuidado.', {}, ''],
  ['Pôr uma bolinha nova', 'está na hora', 1, { hap: 3 }, 'Apitou. Você ouviu, achou estranho e tirou a bolinha na mesma tarde.', {}, '']);
Q('p_pai', 'prof', '🧢', 'O pai na grade', 'O pai de {J} grita da arquibancada desde o aquecimento. Grita instrução, grita com o juiz e, quando falta assunto, grita com você.',
  ['Chamar o pai para o treino', 'às cinco, de tênis', 0.75, { al: 5, hap: 6 }, 'Ele durou oito minutos. Nunca mais gritou nada além de "vai" e "água".', { hap: 2 }, 'Ele adorou. Agora grita de uniforme.'],
  ['Conversar com {J}', 'só vocês dois', 1, { al: 5, hap: 2 }, 'Vocês combinaram um sinal: quando {J} coça a orelha, você finge que precisa conferir uma coisa bem longe dali.', {}, ''],
  ['Gritar de volta', 'uma vez só', 0.4, { hap: 5, al: 2 }, 'Você disse o nome dele, inteiro, com o tom {dP}. Fez-se um silêncio de igreja.', { hap: -2, al: -2 }, 'Ele tinha mais fôlego.']);
Q('p_medo', 'prof', '🫣', 'Aquilo que dá medo', 'Tem um movimento que {J} não faz. Chega perto, para e amarra o tênis, que já estava amarrado. Faz três semanas.',
  ['Esperar', 'o tempo que for', 1, { al: 4, hap: 3 }, 'Foi numa quinta, sem aviso. Fez, caiu em pé e olhou para o tênis.', {}, ''],
  ['Fazer você primeiro', 'na sua idade', 0.5, { al: 7, hap: 7 }, 'Saiu. Você ficou dois dias de cama e valeu cada compressa.', { al: 5, hap: 1, hea: -3 }, 'Não saiu. {J} riu tanto que perdeu o medo.'],
  ['Trocar por outra coisa', 'e voltar no mês que vem', 0.7, { al: 4 }, 'No mês seguinte ninguém lembrava que aquilo dava medo.', { al: 1 }, 'No mês seguinte o medo tinha trazido um amigo.']);
Q('j_lanche', 'proj', '🍌', 'A hora do lanche', 'Você reparou que uma criança guarda metade do lanche no bolso todos os dias. Hoje a banana não resistiu.',
  ['Mandar um lanche a mais', 'sem perguntar nada', 1, { hap: 6, kar: 6, al: 3 }, 'O bolso continuou cheio. Semanas depois apareceu o irmão menor, que já conhecia o cardápio.', {}, ''],
  ['Visitar a família', 'com uma sacola', 0.8, { hap: 6, kar: 6, al: 3 }, 'Você saiu de lá com a sacola vazia e um pote de doce. O pote tem que voltar, avisaram.', { hap: 1, kar: 3 }, 'A mãe agradeceu, com a porta meio fechada. No mês seguinte abriu inteira.'],
  ['Falar com a escola', 'pelo caminho certo', 1, { kar: 5, al: 2 }, 'A diretora já desconfiava. Resolveram em duas ligações e um cadastro.', {}, '']);
Q('j_noite', 'proj', '🔦', 'Luz no galpão', 'Um vizinho avisou que tem luz no galpão às onze da noite. Você foi de chinelo e com uma vassoura.',
  ['Entrar de uma vez', 'vassoura na frente', 0.6, { hap: 7, al: 4 }, 'Eram três alunos treinando no escuro, com um celular. Você fez cara de brav<o|a> durante o tempo de contar até dois.', { hap: 3 }, 'Era você que tinha esquecido a luz acesa. O gato ficou ofendido com a vassoura.'],
  ['Olhar pela janela', 'e ir embora', 1, { hap: 8, al: 3 }, 'Era {J}, sozinh{J:o|a}, repetindo. Você voltou para casa sem fazer barulho e no dia seguinte trocou a lâmpada por uma mais forte.', {}, ''],
  ['Chamar o vizinho junto', 'dois são dois', 1, { hap: 4 }, 'Não era nada. O vizinho gostou do lugar, e agora dá aula de dominó às quartas.', {}, '']);
Q('j_bola', 'proj', '🏚️', 'Trinta crianças, um tênis bom', 'O material de {S} chegou pela metade. Tem equipamento para nove, e hoje vieram trinta.',
  ['Fazer rodízio', 'com cronômetro', 1, { hap: 4, al: 3 }, 'Cada um tem quatro minutos. Nunca se viu tanta gente caprichar em quatro minutos.', {}, ''],
  ['Pedir no comércio do bairro', 'porta por porta', 0.65, { hap: 6, kar: 3, al: 4 }, 'Vieram onze doações e um freezer. O freezer está quebrado e virou armário.', { hap: 1 }, 'Vieram três doações e dois calendários.'],
  ['Comprar o que falta', 'do seu bolso', 1, { din: -5000, hap: 6, kar: 5, al: 5 }, 'Você entrou com as caixas, e as crianças bateram palma para as caixas.', {}, '']);
Q('j_volta', 'proj', '🎓', 'Quem volta', 'Um homem de terno parou na porta do galpão. Você só reconheceu quando ele entrou e, por costume, tirou o sapato.',
  ['Fingir que lembra o nome', 'começa com R', 0.4, { hap: 6 }, 'Era Rogério. Você acertou e quase caiu da cadeira.', { hap: 5 }, 'Era Caio. Ele riu e disse que você sempre chamava ele de Rogério.'],
  ['Pôr ele para dar o treino', 'de terno e tudo', 1, { hap: 8, al: 4 }, 'Ele lembrava de tudo, inclusive do "de novo". Rasgou a calça e foi trabalhar assim.', {}, ''],
  ['Perguntar o que ele faz', 'da vida', 1, { hap: 7, kar: 2 }, 'É engenheiro de telhados. Olhou para cima, olhou para você e tirou o paletó.', {}, '']);
})();
