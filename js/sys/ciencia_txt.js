/* BoboLife — Ciência e invenções, parte 1: os textos (prefixo ce_). Quem usa: ciencia_folha.js e ciencia.js */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const X = B.sys.cienciaTxt = {};
const linhas = s => s.trim().split('\n').map(l => l.trim()).filter(Boolean);

// ======================================================================
// OS PROBLEMAS
// ic · t: rótulo · cl: "aparelho para ..." · qx: como alguém reclama · as/an/ag: assunto, como era, como é (jornal do futuro)
// vel/nov: o que dizem velhos e crianças · lem: "no meu tempo" · pe: peças da figura (na ordem dos pontos do desenho)
// ======================================================================
X.PROB = {
  meia: { ic: '🧦', t: 'A meia que some', cl: 'reencontrar a meia que some', qx: 'da meia que some na máquina', as: 'Meia sem par', an: 'uma gaveta cheia', ag: 'item de colecionador',
    vel: 'Eu tenho uma meia sozinha desde 2031. Agora não tenho mais coragem de juntar.', nov: 'Antigamente a meia sumia? Para onde ela ia?', lem: 'A gente saía com uma meia de cada cor e chamava de personalidade.', pe: ['Meia esquerda', 'Máquina de lavar (suspeita)', 'Meia direita, tentando fugir'] },
  vizinho: { ic: '🎤', t: 'O vizinho que canta', cl: 'conviver com o vizinho que canta', qx: 'do vizinho que canta às onze da noite', as: 'Vizinho cantor', an: 'um em cada andar', ag: 'com hora marcada',
    vel: 'O meu cantava bolero. Hoje eu pagava ingresso.', nov: 'Meu pai disse que o vizinho cantava de graça.', lem: 'O vizinho cantava, você batia na parede com a vassoura, e ele achava que era percussão.', pe: ['Vizinho (não incluso)', 'Nota fora do tom', 'Muro, que não ajuda'] },
  fila: { ic: '🧍', t: 'A fila que não anda', cl: 'fazer a fila andar', qx: 'de uma fila que não andou', as: 'Fila do banco', an: 'um passeio de meio dia', ag: 'anda',
    vel: 'Conheci minha comadre numa fila. Hoje a gente se conhece onde?', nov: 'O que é "só um minutinho"?', lem: 'A gente levava lanche para a fila. E dividia.', pe: ['Pessoa que "só ia tirar uma dúvida"', 'Você', 'Balcão, com plaquinha de "volto já"'] },
  pernil: { ic: '🦟', t: 'O pernilongo no ouvido', cl: 'dormir sem pernilongo', qx: 'do pernilongo das três da manhã', as: 'Três da manhã', an: 'você, de chinelo na mão', ag: 'silêncio',
    vel: 'Eu dormia de meia, touca e lençol na cabeça. Em janeiro.', nov: 'O que é que ele queria no ouvido?', lem: 'A gente acendia a luz às três da manhã e ficava olhando para a parede, de chinelo na mão.', pe: ['Pernilongo (ampliado 40 vezes)', 'Abajur', 'Orelha, o destino final'] },
  acordar: { ic: '⏰', t: 'Acordar cedo', cl: 'acordar cedo sem odiar ninguém', qx: 'de acordar cedo', as: 'Seis da manhã', an: 'mais cinco minutinhos', ag: 'de pé, sem entender como',
    vel: 'Eu acordo às quatro sozinho, de graça e contra a minha vontade.', nov: 'Existia um botão de soneca? E todo mundo apertava?', lem: 'Tinha um botão chamado soneca. Foi a maior invenção da humanidade e acabou com ela.', pe: ['Pessoa, às 6h', 'Despertador (já perdoou)', 'Cobertor, principal obstáculo'] },
  louca: { ic: '🍽️', t: 'A louça do domingo', cl: 'dar fim à louça do domingo', qx: 'da louça do domingo', as: 'Louça do domingo', an: 'até quarta-feira', ag: 'até o cafezinho',
    vel: 'Lavei a louça de 1.400 domingos. Ninguém me perguntou nada.', nov: 'Por que vocês não comiam na panela?', lem: 'Depois do almoço todo mundo lembrava de um compromisso, menos quem lavava.', pe: ['Louça do domingo', 'Torneira', 'Panela "de molho" desde terça'] },
  chave: { ic: '🔑', t: 'A chave que some', cl: 'achar a chave antes do atraso', qx: 'da chave que nunca está no lugar', as: 'Chave de casa', an: 'estava aqui agorinha', ag: 'onde você deixou',
    vel: 'Procurei os óculos por vinte anos com eles na testa. Chave é fichinha.', nov: 'E por que vocês não lembravam onde punham?', lem: 'A gente saía de casa dez minutos antes só para procurar a chave.', pe: ['Porta', 'Chave (posição aproximada)', 'Capacho, onde todo mundo já olhou'] },
  pote: { ic: '🥡', t: 'O pote sem tampa', cl: 'tampar qualquer pote', qx: 'do pote que não tem tampa', as: 'Pote e tampa', an: 'nunca se conheceram', ag: 'casados',
    vel: 'Guardei quarenta potes de sorvete para isto? Para isto?', nov: 'Minha avó guarda feijão em pote de sorvete. Já me enganou três vezes.', lem: 'Cada casa tinha trinta potes e trinta tampas, e nenhuma servia em nenhum.', pe: ['Pote (sem par)', 'Tampa de outro pote', 'Feijão, aguardando'] },
  reuniao: { ic: '💼', t: 'A reunião que podia ser um recado', cl: 'encerrar reunião que podia ser um recado', qx: 'de uma reunião de duas horas sobre a próxima reunião', as: 'Reunião', an: 'de uma hora, sobre a próxima', ag: 'um recado',
    vel: 'Passei onze anos da minha vida em reunião. Somei. Estava em reunião.', nov: 'O que vocês faziam lá dentro com a porta fechada?', lem: 'A gente se reunia para marcar a reunião. E levava bloquinho.', pe: ['Mesa de reunião', 'Quem está falando', 'Relógio, já sem esperança'] },
  calor: { ic: '🥵', t: 'O calor das duas da tarde', cl: 'atravessar as duas da tarde', qx: 'do calor das duas da tarde', as: 'Duas da tarde', an: 'proibido para menores', ag: 'dá para sair',
    vel: 'A gente refrescava abrindo a geladeira e pedindo desculpa para ela.', nov: 'Vocês andavam na rua às duas? De propósito?', lem: 'Às duas da tarde a rua era de ninguém, e o banco de plástico guardava a sua perna.', pe: ['Sol das 14h', 'Pessoa, em processo de derretimento', 'Cadeira (vai grudar)'] },
  chuva: { ic: '☂️', t: 'O guarda-chuva esquecido', cl: 'não perder mais guarda-chuva', qx: 'do sexto guarda-chuva esquecido no ônibus', as: 'Guarda-chuva', an: 'mora no ônibus', ag: 'volta para casa',
    vel: 'O meu último guarda-chuva era do meu pai. Quer dizer, era de alguém do ônibus.', nov: 'Ele abria sozinho ou tinha que brigar?', lem: 'O guarda-chuva não era de ninguém. Ele passava uns meses com cada um.', pe: ['Guarda-chuva', 'Banco do ônibus, onde ele ia ficar', 'Nuvem'] },
  visita: { ic: '🛋️', t: 'A visita que não vai embora', cl: 'lembrar à visita que ela tem casa', qx: 'da visita que ficou até a uma da manhã', as: 'Visita', an: '"já vou indo", há duas horas', ag: 'vai',
    vel: 'A minha visita mais demorada casou com a minha irmã.', nov: 'Vocês deixavam gente entrar em casa sem avisar?', lem: 'A visita dizia "bom, então tá", batia nas pernas e ficava mais uma hora.', pe: ['Visita', 'Cafezinho (o quarto)', 'Sofá, que não aguenta mais'] },
  nome: { ic: '🤔', t: 'O nome que foge', cl: 'lembrar o nome da pessoa a tempo', qx: 'de ter chamado a chefe de "querida" por não lembrar o nome', as: 'Nome da pessoa', an: '"ô, minha joia!"', ag: 'Marlene',
    vel: 'Eu chamo todo mundo de "meu filho". É mais seguro.', nov: 'Meu avô me chama por todos os nomes da família até acertar.', lem: 'A gente conversava uma hora com a pessoa sem saber quem era, e se despedia com abraço.', pe: ['Pessoa que sabe o seu nome', 'Você, sorrindo em pânico', 'Ponta da língua, onde o nome está'] },
  boleto: { ic: '🧾', t: 'O boleto que chega', cl: 'encarar o boleto', qx: 'de boleto', as: 'Dia de boleto', an: 'todo dia', ag: 'quase todo dia',
    vel: 'Eu guardava o boleto pago por cinco anos. Guardo até hoje. São nove caixas.', nov: 'Boleto era um bicho?', lem: 'O boleto chegava antes do salário e ficava na mesa, olhando.', pe: ['Boleto', 'Caixa de correio', 'Segunda via do boleto'] }
};
X.PK = Object.keys(X.PROB);

// ======================================================================
// OS PRINCÍPIOS
// me: "por meio de ..." · pe: peças do mecanismo · ue: para que as pessoas usam de verdade · dp: legenda da FIG. 3
// ======================================================================
X.PRIN = {
  ima: { ic: '🧲', t: 'Ímã', me: 'ímã', pe: ['Ímã (são 212, de geladeira, colados)', 'Campo magnético, em escala'], ue: 'segurar bilhete na geladeira', dp: 'depois (os talheres saem com água morna)' },
  fungo: { ic: '🍄', t: 'Fungo', me: 'fungo', pe: ['Cogumelo-chefe', 'Redoma (ele não gosta de vento)'], ue: 'fazer risoto', dp: 'depois (é normal)' },
  ia: { ic: '🤖', t: 'Inteligência artificial', me: 'inteligência artificial', pe: ['Inteligência artificial, opinando', 'Antena, por insistência dela'], ue: 'ter com quem conversar', dp: 'depois (carregando)' },
  elastico: { ic: '🪃', t: 'Elástico', me: 'elástico', pe: ['Elástico de cueca, reforçado', 'Forquilha de goiabeira'], ue: 'prender marmita', dp: 'depois (volta em 40 minutos)' },
  vapor: { ic: '♨️', t: 'Panela de pressão', me: 'panela de pressão', pe: ['Panela de pressão', 'Apito'], ue: 'passar camisa', dp: 'depois (deixar sair a pressão)' },
  galinha: { ic: '🐔', t: 'Galinha treinada', me: 'galinha', pe: ['Galinha (cargo de confiança)', 'Ovo, que ninguém pediu'], ue: 'ter ovo fresco', dp: 'depois (ela escolheu)' },
  espelho: { ic: '🪞', t: 'Espelho', me: 'espelho', pe: ['Espelho', 'Reflexo (opcional)'], ue: 'conferir se tem alface no dente', dp: 'depois (o da direita é o original)' },
  helio: { ic: '🎈', t: 'Gás hélio', me: 'gás hélio', pe: ['Balão', 'Lastro (um tijolo)'], ue: 'animar festa de criança', dp: 'depois (segurar pelo barbante)' },
  cheiro: { ic: '🥖', t: 'Cheiro de pão quente', me: 'cheiro de pão quente', pe: ['Pão quente (trocar às 6h e às 17h)', 'Cheiro, visto de lado'], ue: 'vender apartamento', dp: 'depois (cinco quilos depois)' },
  culpa: { ic: '😔', t: 'Suspiro de mãe', me: 'suspiro de mãe, gravado', pe: ['Mãe (retrato)', 'Corneta do suspiro'], ue: 'conseguir desconto', dp: 'depois (já ligou para a mãe)' },
  quantica: { ic: '⚛️', t: 'Física quântica', me: 'física quântica', pe: ['Partícula', 'A mesma partícula, em outro lugar'], ue: 'justificar atraso', dp: 'depois e antes' },
  barbante: { ic: '🧵', t: 'Barbante e roldana', me: 'barbante e roldanas', pe: ['Roldana', 'Barbante (quarenta metros)'], ue: 'estender roupa', dp: 'depois (procurar a ponta)' }
};
X.RK = Object.keys(X.PRIN);

// ======================================================================
// AS 168 INVENÇÕES: princípio | nome com artigo | serventia | defeito | o que acontece com o mundo
// defeito e efeito são frases que cabem depois de "que": "descobriu-se que ..."
// ======================================================================
const PAR = {
  meia: `
ima|o Parímã|Um ímã costurado em cada meia. A esquerda atravessa a casa até encontrar a direita.|as meias também acham o par dos outros, no ônibus|geladeiras do prédio inteiro amanhecem de meia
fungo|a Meia de Raiz|Um fungo amigo mora no tecido e liga os dois pés por baixo do assoalho, feito raiz.|a meia esquerda brota de novo, e a nova vem maior|tem gente colhendo meia depois da chuva
ia|a MeIA|Uma câmera dentro da máquina de lavar reconhece cada meia e avisa quando uma tenta sair.|ela garante, com 97% de certeza, que duas meias diferentes são iguais|as meias sumidas continuam sumidas, mas agora têm perfil e foto
elastico|o Pé de Estilingue|Um elástico comprido prende uma meia na outra. A que foge volta sozinha.|a meia volta na velocidade em que foi, e para na testa|as crianças trocaram a bola pela gaveta de meias
vapor|a Panela de Meia|Lava sob pressão, de tampa travada: entram duas meias, saem duas meias.|saem duas, mas de número 22|os bebês do bairro nunca andaram tão agasalhados
galinha|a Galimeia|Uma galinha choca as meias aos pares e bica quem tentar separar.|a galinha só devolve a meia se alguém deixar outra coisa no lugar|já nasceram três meias que ninguém comprou
espelho|o Meio Par|Um espelhinho preso ao tornozelo faz uma meia só parecer duas.|a meia do espelho fica no pé trocado|a venda de meia avulsa dobrou, e a de sapato avulso vem atrás
helio|a Meia-Altura|Um tiquinho de hélio na barra: a meia que se perde sobe e fica no teto, à vista.|quem calça as duas desce a escada aos pulos|arrumar a gaveta agora exige escada
cheiro|a Broinha de Pé|A meia sai da máquina cheirando a pão quente, e dá para achar pelo nariz.|o cachorro acha primeiro|as visitas elogiam o pé antes de dar boa-noite
culpa|o Cadê-o-Seu-Par|Uma voz de mãe pergunta à meia sozinha: "e a outra, foi aonde?". Em dois dias, a outra volta.|a voz não para quando a meia volta, e começa a perguntar da camisa|famílias inteiras dobram a roupa em silêncio, sem saber por quê
quantica|a Meia Talvez|Enquanto ninguém abre a gaveta, o par está lá e não está.|quem abre a gaveta estraga o resultado|há relatos de uma terceira meia
barbante|o Meia-Volta|Quarenta metros de barbante e seis roldanas: puxa uma meia na sala, a outra anda no quintal.|para calçar o pé direito, alguém precisa estar no quintal|dois vizinhos se conheceram, namoraram e casaram desembaraçando barbante`,
  vizinho: `
ima|o Puxa-Agudo|Um ímã do tamanho de um pneu puxa a nota errada para dentro da parede.|ele puxou também o microfone, com o vizinho junto|a parede canta de madrugada, baixinho, e mais afinada
fungo|o Cogumudo|Cogumelos fofinhos forram a parede e comem o som antes que ele chegue ao sofá.|os cogumelos engordam com sertanejo e já passaram da janela|os cogumelos aprenderam o refrão
ia|o Afinador de Vizinho|Escuta o vizinho e devolve pela parede a mesma música, afinada, meio segundo antes.|o vizinho achou que era dueto e passou a ensaiar mais|a dupla Vizinho & Parede já tem show marcado
elastico|a Cortina Vai-e-Volta|Uma cortina de elástico na janela: o som bate, estica e volta para o dono.|a música volta com eco, e o vizinho entende como aplauso|os cantores de janela pedem bis para si mesmos
vapor|o Contra-Apito|Cada vez que o vizinho canta, uma panela de pressão apita junto, uma terça acima.|a panela virou segunda voz, e ficou bonito|há corais de panela em três bairros
galinha|a Galinha Jurada|Uma galinha treinada senta no muro e vira de costas quando ele desafina.|ela está de costas desde agosto|cantor de verdade treme quando vê uma galinha no camarim
espelho|o Camarim de Muro|Um espelho na janela dele. Ao se ver cantando, qualquer um baixa o volume.|o vizinho gostou do que viu e comprou um paletó|o bairro ganhou três cantores novos, todos de paletó
helio|o Agudinho|Solta um fio de hélio pela fresta, e o vozeirão vira voz de desenho animado.|agora o vizinho canta música infantil, e a rua inteira sabe de cor|crianças fazem fila no portão do cantor, de caneta na mão
cheiro|o Boca Cheia|Na primeira nota, sopra cheiro de pão quente na janela dele. De boca cheia, ninguém canta.|o vizinho passou a cantar para ganhar pão|outros sete moradores descobriram que também cantam
culpa|o Suspirofone|A cada refrão, toca pela parede uma voz de mãe: "não, pode cantar, eu já nem durmo mesmo".|o vizinho parou, sentiu muito e veio pedir desculpa, de violão|o prédio inteiro ligou para a mãe na mesma noite
quantica|o Canta-e-Não-Canta|Põe o vizinho em dois estados, cantando e calado. Você mora no segundo.|de vez em quando os dois vizinhos se encontram e fazem dupla|tem vizinho de menos na reunião de condomínio e de sobra no churrasco
barbante|o Puxa-Tomada|Um barbante passa por onze roldanas, atravessa o muro e tira a caixa de som da tomada.|o vizinho achou a outra ponta do barbante e puxou de volta|o cabo de guerra de muro virou esporte de rua`,
  fila: `
ima|o Anda-Fila|Sapatos com ímã: quando a pessoa da frente dá um passo, a de trás vem junto.|quando um vai ao banheiro, vão todos|há uma fila que não se desmancha desde março
fungo|o Banquinho Brotado|Cogumelos do tamanho de um banco brotam no chão a cada meia hora de espera.|quanto mais confortável, menos a fila anda|tem gente entrando em fila só para sentar
ia|o Vai-Por-Ali|Calcula qual fila anda mais rápido e manda todo mundo para ela.|a fila recomendada passa a ser a que não anda|a outra fila, vazia, virou ponto turístico
elastico|a Fila Sanfona|Um elástico em volta de todo mundo: a fila estica na entrada e encolhe no balcão.|quem sai para tomar um café volta antes de pedir|três pessoas que não se conheciam saíram da fila casadas
vapor|o Apita-Próximo|A pressão sobe a cada minuto parado. No limite, apita, e alguém grita "próximo!".|os atendentes gritam "próximo!" até dormindo|cartório agora tem chaminé
galinha|a Galinha Preferencial|Uma galinha entra na fila. Ninguém discute com uma galinha, e tudo anda.|ela sempre esquece um documento e volta para a frente|as repartições contrataram um galo para o horário de almoço
espelho|a Fila em Dobro|Um espelho no fim do corredor: quem chega vê uma fila enorme e volta outro dia.|quem já está na fila também desanima|tem gente esperando atendimento dentro do espelho
helio|a Fila Vertical|Cada pessoa segura um balão, e a fila cresce para cima, sem ocupar a calçada.|furar fila ficou literal, com alfinete|aviões passaram a pedir senha
cheiro|a Fila de Mentirinha|Solta cheiro de pão quente na porta ao lado. Metade da fila muda de fila.|abriram uma padaria de verdade lá, e agora são duas filas|as pessoas saem sem lembrar o que foram resolver, e de bom humor
culpa|o Passa-na-Frente|Uma voz de mãe diz a quem está na frente: "eu espero, minha perna já nem dói tanto".|todos passam a vez, e ninguém é atendido|a mesma senhora é a última da fila há quatro anos
quantica|a Senha Simultânea|Você é o primeiro e o último ao mesmo tempo, até alguém do balcão olhar.|sempre olham na hora errada|foi atendida uma pessoa que ainda não tinha saído de casa
barbante|a Fila de Roldana|Um barbante na cintura de cada um e uma roldana no balcão: anda um, anda tudo.|alguém amarrou a porta no meio|o balcão já foi parar na rua duas vezes`,
  pernil: `
ima|o Zumbímã|Um pó de ferro inofensivo gruda no pernilongo, e o ímã puxa o bicho pela asa.|o pernilongo aprendeu a usar o ímã para estacionar|os talheres da casa agora zumbem
fungo|o Cogumelo de Cabeceira|Um cogumelo com cheiro de perna fica no criado-mudo, e o pernilongo prefere ele.|o cogumelo se coça a noite inteira, e faz barulho|o pernilongo engordou e trouxe a família
ia|o Cadê-Ele|Dez microfones acham o pernilongo no escuro e dizem, em voz alta, onde ele está.|ele diz a posição exata a cada dois segundos, às três da manhã|muita gente sabe onde está o pernilongo e, mesmo assim, não levanta
elastico|o Peteleco Automático|Uma mola na cabeceira dá um peteleco em tudo que zunir perto da orelha.|a orelha também leva|quem cantarola na cama aprendeu a parar
vapor|o Bafo de Quarto|Enche o quarto de vapor até o pernilongo não conseguir bater asa.|o pernilongo adorou e dorme de toalhinha|a tinta do teto caiu, mas a pele de todo mundo está ótima
galinha|a Sentinela|Uma galinha na cabeceira come tudo que voa.|ela acorda às quatro, e avisa|o ovo da manhã ficou mais fresco, e o lençol, menos
espelho|o Espelho de Abajur|O pernilongo vê outro pernilongo, passa a noite discutindo e esquece de você.|o do espelho também tem família, e a discussão ficou alta|os pernilongos da cidade andam muito bem arrumados
helio|a Cama Flutuante|A cama sobe até o teto, onde pernilongo nenhum procura.|o pernilongo já morava no teto|quem levanta no escuro para beber água demora mais para chegar ao chão
cheiro|a Isca de Vizinho|Um tubo leva o seu cheiro para longe e deixa no quarto só o de pão quente.|foram-se os pernilongos e vieram as formigas|a cidade engordou quatro quilos por pessoa, entre três e cinco da manhã
culpa|o Sermão de Abajur|Assim que ele zune, uma voz de mãe diz: "pode picar, eu já dei o sangue por essa família".|o pernilongo pousa na parede, arrependido, e não vai mais embora|os pernilongos agora só visitam aos domingos
quantica|o Abajur da Incerteza|Dá para saber onde o pernilongo está ou se ele está zunindo. As duas coisas, nunca.|o pernilongo zune em todos os lugares|algumas picadas aparecem na véspera
barbante|a Armadilha de Doze Etapas|O pernilongo pousa, o barbante solta a bolinha, a bolinha vira o copo, e o copo cai em cima dele.|o pernilongo lembra, na etapa sete, que sabe voar|ninguém acha um copo limpo depois das dez da noite`,
  acordar: `
ima|o Levantímã|Pijama com botão de ferro e um ímã na cozinha: às seis, você vai.|a cama vai junto|famílias inteiras tomam café deitadas na cozinha
fungo|o Cogumelo das Seis|Um cogumelo cresce debaixo do colchão. Às seis em ponto, já tem um metro de altura.|ele não respeita feriado|há quem durma de capacete, por causa do teto
ia|o Só-Mais-Cinco|O despertador estuda o seu sono e escolhe o momento perfeito para te acordar.|ele concluiu que o momento perfeito é sábado|agora quem pede mais cinco minutos é a máquina
elastico|a Cama Catapulta|Às seis em ponto a mola solta, e você já sai de pé.|a força é boa, mas o destino é o guarda-roupa|a venda de guarda-roupa acolchoado subiu 40%
vapor|o Despertador de Pressão|Esquenta desde as cinco e meia. Às seis, ou alguém levanta ou a tampa voa.|o bairro inteiro acorda junto|ninguém mais se atrasa, e ninguém mais se fala
galinha|a Galinha das Seis|Às seis ela bota um ovo no seu peito. Levantar sem quebrar já acorda qualquer um.|ela às vezes se atrasa, e a pessoa fica esperando, imóvel|omelete virou o café da manhã mais comum do país
espelho|o Bom-Dia Refletido|Um espelho em cima da cama pega o primeiro sol e mira no olho.|em dia nublado ele mostra só a sua cara, às seis|muita gente levanta só para não ver
helio|o Travesseiro Que Sobe|Às seis o travesseiro enche de hélio e vai embora, levando a razão para ficar deitado.|ele leva junto o lençol e, uma vez, o gato|há uma nuvem de travesseiros sobre o litoral
cheiro|o Pão das Seis|Solta cheiro de pão quente na cozinha, no horário marcado.|não tem pão|as padarias abrem às cinco, por medo da multidão
culpa|o Pode-Dormir-Eu-Lavo|Às seis, uma voz de mãe diz: "pode dormir, eu lavo, passo, cozinho e ainda vou a pé".|a pessoa levanta e já sai pedindo desculpa|ninguém dorme até tarde nem morando sozinho
quantica|a Soneca Paralela|Num universo você levanta às seis. No outro, dorme até as dez.|quem acorda com sono é sempre você|em algum lugar, a outra versão de cada um já foi promovida
barbante|o Puxa-Coberta|O despertador solta o balde, o balde puxa o barbante, e o barbante leva o cobertor para o teto.|o balde tinha água|há cobertores em fios de luz de três estados`,
  louca: `
ima|o Escorrímã|Pratos com fundo de ferro pulam sozinhos da mesa para a pia.|os pratos pulam com a comida ainda em cima|almoçar virou prova de reflexo
fungo|o Bolor do Bem|Um fungo faminto limpa o prato até brilhar, e ainda agradece.|ele começa antes de você terminar|os restaurantes avisam para não apoiar o cotovelo
ia|o De-Quem-É-a-Vez|Registra quem lavou a louça nos últimos dez anos e aponta, com provas, de quem é a vez.|a vez é sempre de quem comprou o aparelho|os casais trocaram a briga pelo gráfico da briga
elastico|a Pia Estilingue|O prato vai para trás, o elástico solta, e a sujeira segue viagem sem o prato.|ela segue até a casa da frente|a casa da frente comprou uma também, e a rua ganhou horário para atravessar
vapor|a Louça Maria-Fumaça|Um jato de vapor arranca até o queijo do fundo da forma.|o vapor arranca também a florzinha do prato|os pratos da avó ficaram todos brancos, e ninguém teve coragem de contar
galinha|o Lava-Ciscando|Seis galinhas ciscam os restos e devolvem o prato limpo.|as galinhas deixam um ovo dentro de cada prato limpo|sempre sobra mais uma louça, a do omelete
espelho|a Pia de Visita|Um espelho mostra a pia vazia por cima da pia cheia. A visita nunca desconfia.|alguém tentou lavar a mão e quebrou o espelho|debaixo dos espelhos mora louça de três gerações
helio|a Louça Leve|Detergente com hélio: a louça limpa sobe e se guarda sozinha no alto do armário.|a mal lavada para no meio do caminho, na altura do rosto|jantar na varanda foi proibido em dia de vento
cheiro|a Pia-Padaria|A pia cheira a pão quente enquanto alguém lava, e a cozinha enche de voluntários.|os parentes vêm, comem e sujam mais|a louça do domingo agora termina na quarta
culpa|o Deixa-Que-Eu-Lavo|A pia suspira: "deixa, já lavei a vida inteira, o que é mais um prato?". A família levanta em bloco.|cinco pessoas lavam o mesmo prato|ninguém mais usa copo sem pedir desculpa
quantica|o Prato Incerto|O prato está limpo e sujo até alguém abrir o armário.|alguém sempre abre o armário|as visitas são servidas com muita esperança
barbante|o Teleférico de Louça|Um varal com roldanas leva o prato da mesa para a pia e da pia para o armário.|ele enguiça no meio, sempre com a travessa do molho|os vizinhos pediram uma estação`,
  chave: `
ima|o Bolso Imantado|A chave gruda em você e não larga mais.|o portão da garagem também|atravessar um estacionamento leva quarenta minutos
fungo|o Cogumelo Porteiro|Uma fechadura viva, que reconhece o dono pelo suor da mão.|em dia frio, ninguém é o dono|as portas crescem, e já tem casa com uma a mais
ia|o Onde-Foi-Que-Eu|Grava o seu dia inteiro e responde onde a chave ficou.|ele responde também tudo o que você fez no caminho|os casais pararam de procurar a chave juntos
elastico|o Chaveiro Ioiô|Um elástico de trinta metros prende a chave à porta de casa.|no trigésimo metro, quem volta é você|os cachorros passeiam sozinhos, mas não vão longe
vapor|a Chave-Chaleira|Cinco minutos longe do dono, e a chave começa a apitar.|ela apita no cinema, no fundo da bolsa, na parte triste|há quem prefira deixar a chave perdida, por sossego
galinha|o Porta-Chave de Ninho|Uma galinha choca a chave da casa e não sai de cima por nada.|nem quando você precisa sair|os ladrões desistiram, e os moradores também
espelho|o Espelho de Saída|Um espelho atrás da porta mostra tudo o que você está esquecendo.|ele mostra também a roupa, e você volta para trocar|a cidade anda atrasada, e nunca esteve tão bem vestida
helio|a Chave-Balão|A chave nunca mais cai atrás do sofá: fica boiando na altura do olho.|com a janela aberta, ela visita outros bairros|os chaveiros trabalham de rede e binóculo
cheiro|a Chave Crocante|Cheira a pão quente. É só seguir o nariz.|alguém já mordeu|dentistas e chaveiros dividem o mesmo consultório
culpa|o Eu-Te-Avisei|A chave perdida diz, de onde estiver: "se guardasse no lugar, não precisava procurar".|a chave reclama, mas não diz onde está|o número de ganchinhos atrás da porta quadruplicou
quantica|a Chave Provável|Ela está em todos os lugares da casa, com chance maior na bolsa.|a chave está em todos os lugares, menos na bolsa|a chave aparece sempre no dia seguinte ao do chaveiro
barbante|a Porta Marionete|Puxa o barbante do portão, e a porta se abre, sem chave nenhuma.|o vento também sabe puxar|qualquer um entra, mas todos se enrolam na sala`,
  pote: `
ima|o Tampímã|Cada tampa só gruda no pote certo.|descobriu-se que nenhuma tampa da casa era da casa|houve devolução em massa de pote entre cunhadas
fungo|a Tampa Viva|Um fungo achatado cresce até vedar qualquer pote, de qualquer formato.|se demorar, a tampa veda a prateleira inteira|ninguém sabe mais onde acaba a tampa e começa o queijo
ia|o Casamenteiro de Potes|Um aplicativo mostra o pote para a tampa e a tampa para o pote, e vê se rola.|os potes ficaram exigentes|há tampas solteiras por opção
elastico|a Touca Universal|Uma touca de elástico que serve em qualquer pote.|ela serve também em cabeça, e aí não sai|as avós usam a mesma touca no banho e no feijão
vapor|o Pote Nervoso|Fecha sob pressão. Não há tampa errada que resista.|para abrir, é preciso capacete e planejamento|uma sobra de arroz foi ouvida a dois quarteirões
galinha|a Galinha-Tampa|Ela senta em cima e pronto: pote fechado, comida morna.|quem quiser o feijão que negocie com ela|ninguém mais rouba marmita na firma
espelho|a Tampa Ilusória|Um disco de espelho em cima do pote: parece tampado, e parece ter mais comida.|a sopa não acredita em ilusão|as bolsas do país inteiro cheiram a estrogonofe
helio|a Tampa Que Vem de Cima|As tampas boiam no teto da cozinha e descem quando um pote abre.|descem todas|muita gente cozinha de guarda-chuva
cheiro|o Pote Cheiroso|Com tampa ou sem, qualquer resto passa a cheirar a pão quente.|ninguém mais guarda, só come|o problema da sobra acabou, e o da calça começou
culpa|o Devolve-o-Meu-Pote|Emprestado, ele liga uma vez por dia para a casa errada e suspira.|ele liga também para quem já devolveu|os potes voltaram com bolo dentro, por via das dúvidas
quantica|a Tampa de Quase Todos|A tampa serve em todos os potes até alguém escolher um.|o pote escolhido é sempre o único em que não serve|cada armário do país tem exatamente uma tampa a mais
barbante|o Pote Amarrado|Pote e tampa ligados por um barbante, para sempre.|amarraram os pares errados|separação de pote agora exige tesoura e duas testemunhas`,
  reuniao: `
ima|o Encerrímã|Às dez e quinze, um ímã puxa todas as canetas para fora da sala. As pessoas vão atrás.|ele levou a cafeteira, e marcaram outra reunião sobre isso|as reuniões mudaram para salas de madeira
fungo|a Pauta Mofada|Um mofo rápido cresce na pauta: assunto que demora, some.|o primeiro assunto a sumir foi o aumento|as reuniões ficaram curtas, e as atas, felpudas
ia|o Vai-No-Meu-Lugar|Uma cópia sua vai à reunião, concorda com tudo e te manda o resumo.|foram todas as cópias, sem ninguém, e decidiram coisas|três empresas são tocadas só pelas cópias, e dão lucro
elastico|a Cadeira com Prazo|Depois de quinze minutos, o elástico da cadeira devolve cada um para a própria mesa.|quem está falando vai de costas, e continua falando|ninguém mais diz "só mais uma coisa"
vapor|a Sala de Pressão|A sala esquenta um grau a cada "vamos alinhar".|o chefe gosta de calor|os acordos saem em nove minutos, com a camisa na mão
galinha|a Galinha de Pauta|Solta uma galinha na sala assim que o assunto se resolve.|a galinha foi promovida|ninguém teve coragem de discordar do plano da galinha para o segundo semestre
espelho|a Sala dos Espelhos|Quem fala se vê falando, e encurta.|um gerente descobriu o próprio perfil e pediu mais meia hora|toda reunião agora tem pausa para o cabelo
helio|o Ar de Sinergia|Um pouco de hélio no ar-condicionado: ninguém aguenta ouvir "sinergia" naquela voz.|a bronca do ano foi dada assim, e ninguém levou a sério|os melhores acordos do país foram fechados às gargalhadas
cheiro|o Lanche Fantasma|Aos quinze minutos, solta cheiro de pão quente no corredor, e a sala esvazia.|descobriram que não tinha pão e marcaram uma reunião|padeiros são chamados para resolver conflito
culpa|o Não-Quero-Atrapalhar|Uma voz de mãe entra na sala: "vocês nem almoçaram, né? Não, pode continuar, eu espero".|o diretor chorou e pediu a tarde|os escritórios esvaziam ao meio-dia, e o país melhorou
quantica|a Reunião Sobreposta|Todas as reuniões da semana acontecem ao mesmo tempo, em oito minutos.|você ficou responsável por todas|ninguém sabe o que foi decidido, como antes
barbante|o Puxa-Cadeira|Um barbante ligado à porta leva embora a cadeira de quem repete o que já foi dito.|no terceiro dia, só sobrou o estagiário|o estagiário que sobrou na sala hoje dirige a empresa`,
  calor: `
ima|o Puxa-Sombra|Um ímã no bolso puxa o guarda-sol, e a sombra acompanha você pela calçada.|vem junto o portão da vizinha|as prefeituras estudam plantar árvore de ferro
fungo|a Sombra Brotada|Um cogumelo gigante cresce atrás da cadeira e faz sombra fresca, com cheirinho de mato.|a sombra cresce também para cima de quem queria sol|há bairros inteiros debaixo de um chapéu só
ia|o Ar-Condescendente|Um ar-condicionado que decide a temperatura certa e explica por que a sua estava errada.|ele é friorento|o país inteiro trabalha de casaco em janeiro
elastico|o Leque de Testa|Um leque preso à testa por um elástico: cada passo abana três vezes.|parado ele não abana, e andar dá calor|as calçadas fazem flap-flap de dezembro a março
vapor|o Ferve-Calor|Cozinha o calor em fogo baixo até ele evaporar.|o calor evapora para a sala|três cidades quentes pediram, por carta, para ficar de fora
galinha|a Abanadora|Duas galinhas batem asa, uma de cada lado da rede.|as galinhas também sentem calor, e param às duas em ponto|casa sem galinha é considerada abafada
espelho|o Devolve-Sol|Um chapéu de espelho manda o sol de volta.|o sol volta para a casa da frente|a guerra dos chapéus durou um verão e derreteu dois toldos
helio|o Guarda-Sol Que Segue|Um guarda-sol com hélio flutua sobre a sua cabeça, sem ninguém segurar.|ele segue quem for mais alto|os baixinhos agora andam em grupo, com um alto no meio
cheiro|o Verão de Padaria|Não refresca, mas troca o bafo do asfalto por cheiro de pão quente.|acharam marca de manteiga no asfalto|ninguém reclama mais do calor, só da falta de café
culpa|o Leva-o-Casaquinho|Uma voz de mãe insiste tanto para levar o casaco que o tempo acaba esfriando.|ele esfria justo no dia da praia|os meteorologistas trocaram o satélite por três mães
quantica|o Ventilador de Dois Mundos|Sopra para cá o ar fresco de uma dimensão onde sempre é junho.|a conta de luz de lá também veio|em outro mundo, alguém reclama do bafo
barbante|o Abana-Geral|Um pedal, nove roldanas e oito abanadores: um pedala, sete se refrescam.|ninguém quer ser quem pedala|as famílias passaram a convidar mais gente para o almoço, e a dizer por quê só depois`,
  chuva: `
ima|o Volta-Já|Um ímã no cabo puxa o guarda-chuva de volta para o cinto do dono.|vieram os de outras quatro pessoas|quem usa nunca se molha, mas anda de lado
fungo|o Guarda-Cogumelo|Esqueceu o seu? Na primeira gota, brota outro no seu ombro.|demora duas horas, e o ombro coça|os barbeiros agora fazem poda de ombro
ia|o Vai-Chover-Sim|Olha o céu, olha a sua cara e avisa: "leva".|ele avisa todo dia, porque uma hora acerta|a máquina e as tias do país dão exatamente a mesma previsão
elastico|o Guarda-Volta|Largou no ônibus? O elástico traz de volta.|uma vez ele trouxe o cobrador|as linhas de ônibus passaram a chegar antes da hora
vapor|a Contranuvem|Solta tanto vapor para cima que a chuva evapora no caminho.|o vapor sobe, esfria e chove|há uma nuvem registrada no nome de 212 pessoas
galinha|a Galinha Impermeável|Debaixo da asa dela cabe a sua cabeça, e ninguém esquece uma galinha no ônibus.|ela tem horror a chuva|as pessoas andam na chuva com uma galinha seca no colo
espelho|o Guarda-Chuva de Espelho|A nuvem olha para baixo, se vê e vai chover em outro lugar.|uma nuvem se achou bonita e ficou|quem casa ao ar livre aluga um para o bairro do lado
helio|o Guarda-Chuva Balão|Ninguém mais esquece: quem larga, ele sobe, e o ônibus inteiro vê.|com vento, sobe quem está segurando|tios são vistos passando por cima da praça, sempre acenando
cheiro|o Guarda-Chuva de Padaria|Cheira a pão quente. Ninguém esquece pão quente no ônibus.|ninguém esquece, mas todo mundo pega|o balcão de achados e perdidos está vazio e cheio de farelo
culpa|o Depois-Não-Reclama|Quem passa pela porta sem ele ouve: "depois não vem me dizer que eu não avisei".|na volta ele repete, mais alto|as pessoas levam o guarda-chuva até para o banho
quantica|a Chuva Evitável|Se você leva, não chove. Se não leva, chove.|é exatamente o que já acontecia antes|agricultores pagam para as pessoas esquecerem o guarda-chuva em casa
barbante|o Guarda-Chuva de Coleira|Um barbante liga o guarda-chuva à porta de casa.|a linha acaba no ponto de ônibus|a cidade tem tanto barbante que a chuva já chega em fatias`,
  visita: `
ima|o Já-Vou-Indo|Às dez, um ímã na porta começa a puxar, com delicadeza, a chave do carro da visita.|a chave foi, e a visita ficou para procurar|as visitas agora vêm a pé
fungo|o Mofo de Sala|Um bolor simpático toma o lado livre do sofá, uma almofada por hora.|a visita achou macio|o bolor passou a receber as próprias visitas
ia|o Olha-a-Hora|Boceja, comenta o trânsito e pergunta se amanhã é dia útil.|a visita adorou conversar com ele|a máquina é convidada para as festas, e o dono da casa, não
elastico|o Sofá Educado|Depois de três horas, o estofado devolve a visita para a calçada.|ele devolve quem estiver sentado, inclusive você|nos almoços de família, todo mundo come de pé
vapor|a Chaleira da Despedida|No lugar do café, serve um apito cada vez mais comprido.|a visita perguntou se era o café|a visita aprendeu a passar o café sozinha
galinha|a Galinha de Colo|Ela escolhe o colo da visita e não sai mais. Aí a visita sai.|a visita saiu com a galinha|as galinhas já foram a três casamentos
espelho|o Espelho do Dono da Casa|Um espelho mostra à visita a cara de sono de quem mora ali.|a visita achou que era doença e ficou para cuidar|os donos de casa treinam o bocejo no banheiro
helio|o Sofá Balão|A partir das dez, o sofá sobe um palmo por hora.|lá de cima, a visita viu que ainda tinha bolo|as despedidas agora são pela janela
cheiro|a Padaria de Emergência|Sopra cheiro de pão quente da porta para fora.|a visita foi atrás, comprou pão e voltou|ninguém expulsa visita que volta com pão
culpa|o Fica-Mais-um-Pouco|Uma voz de mãe oferece: "fica, eu durmo no chão, já estou acostumada".|a visita vai embora e volta no dia seguinte, com flores|as visitas chegam já pedindo desculpa e indo embora
quantica|a Visita Superposta|A visita já foi e ainda está, até alguém apagar a luz da sala.|no escuro dá para ouvir mastigar|o café da garrafa não acaba nem começa
barbante|o Tchau Mecânico|A visita se levanta para pegar um biscoito, o barbante abre a porta, e a roldana traz o casaco.|a visita veste o casaco e senta de novo|a conversa na porta passou de quarenta minutos para duas horas`,
  nome: `
ima|o Crachá Magnético|Todo mundo leva um crachá no bolso, e o seu chapéu puxa o crachá para a vista.|ele puxou também um aparelho dentário|as pessoas agora se cumprimentam com um estalo
fungo|o Cogumemória|Um cogumelo atrás da orelha guarda os nomes e cochicha na hora.|todo mundo passa a se chamar Cleide|há muito mais Cleides no país do que no último censo
ia|o Sopra-Nome|Reconhece o rosto e sopra o nome no seu ouvido em meio segundo.|ele sopra também quanto a pessoa te deve|muita gente passou a atravessar a rua, por educação
elastico|a Ponta da Língua|Quando o nome está na ponta da língua, o elástico puxa.|vem o nome do cachorro da pessoa|os donos atendem pelo nome do cachorro sem reclamar
vapor|a Cuca Quente|Aquece a cabeça até o nome sair pelo apito.|sai o nome, o apelido e a última fofoca|os velórios pedem, com jeito, que ninguém tente lembrar nome lá dentro
galinha|a Galinha Secretária|Ela bica as letras num teclado até formar o nome da pessoa.|ela só conhece o C e o Ó|metade da cidade atende por Có
espelho|o Apresente-se|Um espelho de mão: a pessoa se olha e diz "nossa, Marlene, como você está acabada".|as Marlenes não gostaram da segunda parte|o ditado "diga-me quem és" voltou, com espelho
helio|o Balão de Nome|Um balãozinho com o nome flutua sobre a cabeça de cada um.|quando venta, os nomes trocam de dono|dois primos vivem a vida um do outro, e gostaram
cheiro|o Fulano-Cheira-a-Quê|Dá a cada conhecido um cheiro de pão diferente.|faltou pão, e três pessoas são broa|reunião de família dá fome e confusão
culpa|o Não-Lembra-de-Mim|Uma voz de mãe entrega: "é a Neide, que te carregou no colo, quanta ingratidão".|a voz fala alto, na frente da Neide|ninguém mais esquece nome, e ninguém mais dorme direito
quantica|o Nome Provável|Diz todos os nomes possíveis ao mesmo tempo, bem baixinho.|cada um ouve o que quer|chamar alguém pelo nome quase certo virou sinal de educação
barbante|o Nó no Dedo|Um barbante para cada nome, amarrado no dedo certo.|a pessoa média tem dez dedos e duzentos conhecidos|desatar um aperto de mão leva vinte minutos`,
  boleto: `
ima|o Desvia-Boleto|Um ímã na caixa de correio empurra o boleto para longe.|o boleto deu a volta e entrou pela janela|a casa da esquina paga a luz do quarteirão
fungo|o Come-Papel|Um fungo digere o boleto dentro da caixa de correio.|ele não digere a multa|o cogumelo pegou gosto por papel e está de olho na escritura
ia|o Negocia-Aí|Liga para a cobrança no seu lugar, com paciência infinita.|do outro lado atendeu outra máquina, e as duas ficaram amigas|as inteligências artificiais dos dois lados viajaram juntas, no cartão de alguém
elastico|o Estica-Prazo|Um elástico preso à data de vencimento: puxou, ganhou uma semana.|quando ele solta, vence tudo na segunda|há casas em que o mês tem trinta e quatro dias
vapor|o Boleto Cozido|No vapor, o boleto amolece, e o valor também.|o código de barras encolheu e cobrou o dobro|a sopa de segunda via entrou no cardápio de três cidades
galinha|a Galinha Contábil|Ela cisca a pilha e separa os boletos que dá para pagar.|até hoje não separou nenhum|contadores de verdade também passaram a ciscar em cima das contas
espelho|o Boleto ao Contrário|Visto no espelho, quem deve é o banco.|o banco também tem espelho|o país inteiro se deve, com juros
helio|a Conta Leve|O boleto sobe antes que alguém consiga ler o valor.|os juros sobem junto|em dia de vencimento, o céu fica branco
cheiro|o Boleto de Padaria|O boleto cheira a pão quente, e abrir o envelope deixa de doer.|alguém comeu o boleto, e a dívida ficou|os carteiros são recebidos com manteiga
culpa|o Não-Precisa-Me-Pagar|Liga para quem te deve e diz, com voz de mãe: "deixa, eu me viro, sempre me virei".|pagaram, e agora ligam todo dia para saber se você almoçou|o fiado voltou, com recibo e abraço
quantica|o Boleto de Dois Estados|Está pago e vencido até alguém consultar o extrato.|o banco consulta a cada dois minutos|ninguém pergunta nada a ninguém no dia dez
barbante|o Paga-Sozinho|O boleto entra na caixa, puxa o barbante, a roldana abre a carteira, e a nota sai.|a nota sai mesmo quando é propaganda|três pizzarias já receberam pelo panfleto e não devolveram`
};
X.PAR = {};
for (const a of X.PK) linhas(PAR[a]).forEach(l => { const [b, n, s, d, e] = l.split('|'); X.PAR[a + '.' + b] = { n, s, d, e }; });

// ======================================================================
// AS MANIAS: sufixo do nome, peça extra da figura, o que ela acrescenta (frase inteira) e o que pesa
// q: qualidade · v: velocidade · ap: apelo de venda · cu: custo
// ======================================================================
X.MANIA = {
  rodinha: { ic: '🛞', t: 'Pôr rodinha em tudo', sx: ' sobre Rodas', pe: 'Rodinha, sem freio', ad: 'Tem rodinhas e, por isso, nunca está onde foi deixad{x}.', v: 0, ap: 4, cu: 1 },
  fita: { ic: '🩹', t: 'Resolver com fita isolante', sx: ' Fita Preta', pe: 'Fita isolante (estrutural)', ad: 'A fita isolante segura tudo. Tudo mesmo. Não tirar para ver.', v: 5, ap: -3, cu: 0.6 },
  gente: { ic: '🏷️', t: 'Dar nome de gente às coisas', sx: ' “{N}”', pe: 'Plaquinha com o nome', ad: 'Atende por {N}, e só por {N}.', v: 0, ap: 5, cu: 1 },
  botao: { ic: '🔴', t: 'Pôr botão demais', sx: ' de 48 Botões', pe: 'Botões (45 são enfeite)', ad: 'Dos 48 botões, três funcionam e um é melhor não apertar.', v: -2, ap: 2, cu: 1.2 },
  grande: { ic: '🐘', t: 'Fazer tudo grande demais', sx: ' Gigante', pe: 'Pessoa, para dar escala', ad: 'Não passa na porta. A casa pode ser montada em volta.', v: -3, ap: -2, cu: 1.6 },
  mini: { ic: '🐜', t: 'Fazer tudo de bolso', sx: ' de Bolso', pe: 'Moeda, para dar escala', ad: 'Cabe no bolso, e some no bolso.', v: -1, ap: 6, cu: 0.8 },
  croche: { ic: '🧶', t: 'Fazer capinha de crochê', sx: ' de Crochê', pe: 'Capinha de crochê (obrigatória)', ad: 'Acompanha capinha de crochê. Sem ela funciona melhor, mas fica feio.', v: -1, ap: 5, cu: 0.9 },
  cafe: { ic: '☕', t: 'Nunca largar o café', sx: ' com Porta-Copo', pe: 'Porta-copo, a parte mais elogiada', ad: 'O porta-copo é a única peça que nunca deu defeito.', v: 3, ap: 4, cu: 1 },
  medir: { ic: '📐', t: 'Medir dezessete vezes', sx: ' de Precisão', pe: 'Medida (conferida 17 vezes)', ad: 'O manual tem 212 páginas, e a primeira pede calma.', v: -5, ap: 0, cu: 1.1, q: 7 },
  manivela: { ic: '🔧', t: 'Ter sempre um plano B', sx: ' com Manivela', pe: 'Manivela, para quando faltar luz', ad: 'Se faltar luz, vai na manivela. Se faltar braço, paciência.', v: 0, ap: 1, cu: 1, q: 4 },
  musica: { ic: '🎶', t: 'Cantarolar trabalhando', sx: ' Musical', pe: 'Caixinha de música (tem uma só)', ad: 'Enquanto funciona, toca uma musiquinha. É sempre a mesma. Não desliga.', v: 1, ap: 3, cu: 1 },
  segredo: { ic: '🤫', t: 'Achar que vão roubar a ideia', sx: ' Confidencial', pe: 'Peça secreta (não levantar o pano)', ad: 'Uma das peças vem coberta por um pano. O manual só diz "não".', v: -2, ap: 1, cu: 1.1, q: 2 }
};
X.MK = Object.keys(X.MANIA);
X.NOMES = ['Osvaldo', 'Neide', 'Agenor', 'Jurema', 'Waldir', 'Creusa', 'Anselmo', 'Ivonete', 'Nestor', 'Dalva', 'Clóvis', 'Lurdes', 'Otávio', 'Zuleide'];

// peças de enfeite que todo protótipo ganha
X.EXTRA = {
  luz: ['Luz verde (não indica nada)', 'Lâmpada, para dar ideia', 'Luz de "quase pronto"'],
  manometro: ['Ponteiro, parado no 7', 'Medidor de alguma coisa', 'Mostrador (está sempre errado)'],
  alavanca: ['Alavanca (decorativa)', 'Alavanca do "seja o que Deus quiser"', 'Alavanca que ninguém confessa ter puxado'],
  parafuso: ['Parafuso que sobrou', 'Parafuso reserva do que falta', 'Peça que não coube, mas é importante'],
  tomada: ['Tomada de três pinos (dois são reais)', 'Tomada: 110, 220 ou fé', 'Fio terra, em tese'],
  gambi: ['Clipe, no lugar da peça cara', 'Palito de picolé (de uva)', 'Calço de papelão']
};
// despacho do Instituto (o carimbo)
X.CARIMBO = ['POR CANSAÇO', 'COM RESSALVAS', 'APESAR DE TUDO', 'EM TESE', 'PARA NÃO DISCUTIR', 'COM CARINHO', 'FORA DO EXPEDIENTE', 'POR INSISTÊNCIA', 'SEM ENTENDER', 'NA TERCEIRA VEZ'];

// ======================================================================
// PESQUISA SÉRIA: tema e três hipóteses. Uma só está certa, e muda a cada pesquisa
// h: [id, a hipótese, por que não deu, nome do resultado, o que ele faz, peças da figura]
// ======================================================================
X.SERIO = {
  seca: { ic: '🌵', t: 'Uma lavoura que aguente a seca', cl: 'plantar onde não chove', as: 'Lavoura na seca', an: 'promessa e reza', ag: 'colheita', lem: 'Quando não chovia, a gente olhava para o céu. O dia inteiro.', vel: 'Meu pai mudou de estado por causa da seca. Eu não vou precisar.', nov: 'O milho da minha escola quase não bebe água.',
    fala: 'Mulheres e homens da roça plantaram ao lado dos canteiros da pesquisa e anotaram tudo em caderno de escola.', pe: ['Terra rachada, em corte', 'Muda, teimando', 'Raiz, à procura'],
    h: [['fungo', 'Um fungo amigo da raiz ajuda a buscar água mais fundo', 'O fungo buscava água, sim. E bebia no caminho', 'a Raiz Emprestada', 'Um fungo que vive na raiz e busca água onde a planta não alcança.'],
      ['espelho', 'Uma folha mais clara reflete o sol e perde menos água', 'A folha clara segurou a água, mas o pé ficou do tamanho de um palito', 'o Milho Claro', 'Uma lavoura de folha clara, que devolve o sol e segura a água.'],
      ['vapor', 'Uma tela no canteiro colhe o sereno da madrugada', 'O sereno vinha, mas a cabra do vizinho bebia antes', 'o Colhe-Sereno', 'Uma tela barata que junta a umidade da madrugada e pinga no pé da planta.']] },
  bateria: { ic: '🔋', t: 'Uma bateria que dure', cl: 'guardar energia por mais tempo', as: 'Bateria do celular', an: '12% ao meio-dia', ag: 'uma semana', lem: 'A gente chegava na casa dos outros e, antes do oi, pedia o carregador.', vel: 'Antes o telefone durava um mês, e a conversa também.', nov: 'O que é "estou com pouca bateria"? É uma doença?',
    fala: 'O laboratório ficou aceso 41 noites seguidas com a mesma carga. Na 42ª, alguém esqueceu e apagou.', pe: ['Polo positivo', 'Polo negativo (melhorando)', 'Lâmpada de teste'],
    h: [['ima', 'Um ímã alinha as partículas, e a carga vaza menos', 'As partículas alinharam. Do outro lado', 'a Pilha Obediente', 'Uma bateria com campo magnético que segura a carga por mais tempo.'],
      ['fungo', 'Uma casca de carvão de babaçu guarda mais carga', 'Guardou muita carga e cheirou a bolo queimado durante um semestre', 'a Bateria de Babaçu', 'Uma bateria com carvão de casca de coco, barata e fácil de reciclar.'],
      ['quantica', 'Camadas de um átomo de espessura carregam em minutos', 'Carregou em dois minutos e descarregou em um', 'a Lâmina de Dois Minutos', 'Uma bateria em camadas finíssimas, que carrega enquanto o café passa.']] },
  agua: { ic: '💧', t: 'Água limpa e barata', cl: 'limpar água com pouco dinheiro', as: 'Água da bica', an: 'ferver e torcer', ag: 'no copo', lem: 'A gente fervia a água, coava num pano e ainda perguntava se dava.', vel: 'Filtro de barro eu já tinha. Mas esse eu respeito.', nov: 'Na minha escola a água sai da bica e a gente bebe.',
    fala: 'A primeira comunidade a testar mandou de volta três sugestões, e as três eram melhores que o projeto.', pe: ['Água, antes', 'Camada filtrante', 'Água, depois'],
    h: [['barbante', 'Fibra de sisal, trançada do jeito certo, segura a sujeira fina', 'Segurou a sujeira fina e, na segunda semana, também a água', 'o Filtro de Sisal', 'Um filtro de fibra trançada que custa pouco e se troca em casa.'],
      ['espelho', 'O sol, concentrado num espelho, limpa a água em uma tarde', 'Funcionou lindamente, até a primeira semana nublada', 'a Tarde de Sol', 'Uma calha espelhada que usa uma tarde de sol para deixar a água própria.'],
      ['ima', 'Um pó magnético gruda na sujeira e sai puxado por um ímã', 'O pó grudou na sujeira, no balde, na torneira e em você', 'o Ímã de Poeira', 'Um pó que agarra a sujeira da água e sai inteiro com um ímã.']] },
  plastico: { ic: '♻️', t: 'Dar fim ao plástico', sb: 'Começando pelo copinho de festa', cl: 'dar fim ao plástico', as: 'Copinho de festa', an: 'dura quatrocentos anos', ag: 'dura um mês', lem: 'A gente usava o copinho por três minutos, e ele ficava quatrocentos anos lembrando.', vel: 'Eu lavava copinho e guardava. Riam de mim.', nov: 'Vocês faziam uma coisa que não acabava, para usar uma vez só?',
    fala: 'A cooperativa de catadores testou primeiro, corrigiu o processo e assina o relatório junto.', pe: ['Copinho de festa', 'Garrafa, em digestão', 'O que sobra: quase nada'],
    h: [['fungo', 'Um fungo achado num lixão come plástico, se tiver tempo', 'Ele comeu o plástico, a etiqueta e a tampa do laboratório', 'o Bolor do Copinho', 'Um fungo que transforma plástico em adubo, em algumas semanas.'],
      ['vapor', 'Água quente e pressão desmontam o plástico em peças', 'Desmontou, e ninguém soube montar de volta', 'a Panela de Garrafa', 'Um processo que cozinha a garrafa e devolve matéria-prima nova.'],
      ['cheiro', 'Dá para fazer copinho de casca de mandioca', 'O copinho ficou ótimo, e o cachorro do laboratório comeu a amostra', 'o Copinho de Mandioca', 'Um copinho de casca de mandioca, que vira terra em um mês.']] },
  vacina: { ic: '💉', t: 'Uma vacina contra a gripe do ar-condicionado', sb: 'O escritório inteiro está esperando', cl: 'prevenir a gripe do ar-condicionado', as: 'Gripe do ar-condicionado', an: 'o escritório inteiro', ag: 'o estagiário fingindo', lem: 'Um espirrava na segunda, e na quinta a repartição inteira estava de cachecol.', vel: 'Tomei na fila do posto, com lanche. Bons tempos são estes.', nov: 'Eu nem chorei. Chorei no carro.',
    fala: 'Foram quatro anos de testes, comitês, mais testes e um freezer com nome próprio.', pe: ['Frasco nº 1.204', 'Microscópio', 'Amostra'],
    h: [['galinha', 'Cultivar o vírus em ovo, do jeito antigo, com uma etapa a mais', 'A etapa a mais virou omelete, em duas ocasiões', 'a Dose de Quintal', 'Uma vacina cultivada em ovo, simples de produzir em qualquer canto do país.'],
      ['ia', 'Um programa prevê a mutação do ano que vem', 'O programa previu com exatidão a mutação do ano passado', 'a Dose Antecipada', 'Uma vacina atualizada por previsão, antes que o vírus mude.'],
      ['cheiro', 'Um spray de nariz protege onde o vírus entra', 'Protegia muito bem, por onze minutos', 'o Espirro Nenhum', 'Uma vacina de spray, sem agulha e sem choro no carro.']] }
};
X.SK = Object.keys(X.SERIO);

// ======================================================================
// ACASOS DO LABORATÓRIO (um por ano, no máximo). c: contexto do sistema
// t: a situação (vai para o diário) · op: [rótulo, dica, resultado(s), efeito] · a: o que acontece se ninguém decidir
// ======================================================================
X.ACASO = {
  verba: { onde: ['uni'], ic: '💸', h: 'A bolsa atrasou',
    t: ['A bolsa do laboratório atrasou. O e-mail oficial fala em "breve", com aspas e tudo.', 'A bolsa não caiu este mês. O sistema informa que ela foi paga a você em 1998.', 'A bolsa da pesquisa atrasou três meses. A cafeteira foi a primeira a pedir demissão.'],
    op: [['Botar do próprio bolso', 'cu', ['Você pagou o reagente no cartão, em seis vezes. A ciência agradece, e o banco também.', 'Você cobriu o buraco e guardou os recibos num envelope escrito "um dia".'], { cu: 1800, pr: 6 }],
      ['Fazer uma rifa', '', ['A rifa foi de uma cesta de café da manhã. Quem ganhou foi o departamento de Letras, que devolveu.', 'Você vendeu duzentos números. O prêmio era o seu notebook velho, e a pessoa sorteada pediu para não levar.'], { pr: 2, q: 2 }],
      ['Esperar', '', ['Você esperou. O experimento também, e mofou de um jeito interessante.', 'A bolsa caiu em novembro, com um pedido de prestação de contas de outubro.'], { pr: -6, q: 3 }]], a: 2 },
  caixa: { onde: ['gar', 'qua'], ic: '🧰', h: 'Faltou uma peça',
    t: ['Faltou uma peça no protótipo. Ela existe, custa caro e só vende em caixa de quinhentas.', 'O projeto parou por causa de uma peça de quatro centavos com frete de duzentos.', 'A loja de peças fechou. O dono se aposentou e levou com ele a única pessoa que sabia o nome da peça.'],
    op: [['Comprar a caixa de quinhentas', 'cu', ['Chegaram as quinhentas. Sobraram 499, que hoje seguram portas, mesas e um casamento.', 'Você comprou. Era do outro lado.'], { cu: 700, pr: 8 }],
      ['Improvisar com um clipe', '', ['O clipe funcionou melhor que a peça. Você nunca vai contar isso para a loja.', 'O clipe aguentou. Você colou um bilhete: "provisório". O bilhete já amarelou.'], { pr: 5, q: -2 }],
      ['Desmontar o liquidificador', '', ['O liquidificador doou uma peça e a dignidade. A vitamina, a partir daí, foi com garfo.', 'A peça serviu. O que sobrou do liquidificador faz um barulho novo.'], { pr: 7, q: 1, hap: -1 }]], a: 1 },
  corte: { onde: ['emp'], ic: '📉', h: 'Cortaram o orçamento',
    t: ['A diretoria cortou o orçamento do seu projeto e elogiou muito o projeto.', 'O financeiro perguntou se a invenção podia ser "a mesma, só que sem as peças".', 'Trocaram o seu laboratório por uma sala de inovação. Ela tem um puff e nenhuma tomada.'],
    op: [['Refazer com metade', '', ['Você refez com metade do dinheiro. Ficou com metade do tamanho e o mesmo entusiasmo.', 'Saiu a peça importada, entrou uma régua. A régua é o destaque do protótipo.'], { pr: 3, q: -3 }],
      ['Convencer a diretoria', '', ['Você levou o protótipo para a reunião. Ele disparou sozinho, e a verba voltou por medo.', 'Você fez onze slides e usou a palavra "disruptivo". Doeu, mas a verba voltou.'], { pr: 6, q: 2, pf: 3 }],
      ['Trabalhar escondido no almoxarifado', '', ['O almoxarifado é quente, escuro e tem tudo. Foi o seu melhor ano de pesquisa.', 'O pessoal do almoxarifado virou coautor informal e trouxe bolo.'], { pr: 8, q: 1, pf: -3 }]], a: 0 },
  sumiu: { onde: ['uni'], ic: '👻', h: c => `${c.oOri} sumiu`,
    t: [c => `${c.OOri} sumiu. O último e-mail dizia "te respondo amanhã", e foi em março.`, c => `Ninguém vê ${c.oOri} há dois meses. A luz da sala continua acesa, e o café, morno.`, c => `${c.OOri} foi a um congresso de três dias em abril. Estamos em outubro.`],
    op: [['Tocar o projeto por conta própria', '', [c => `Você tocou sozinh${c.o}. Em dezembro ${c.eleO} voltou, bronzead${c.oo}, e perguntou como estava indo "o nosso trabalho".`, 'Você decidiu tudo por conta própria e descobriu que já fazia isso antes.'], { pr: 7, q: 2 }],
      ['Mandar o 14º e-mail', '', [c => `A resposta veio em onze minutos: "ótimo, segue assim". Você não tinha perguntado isso.`, c => `O 14º e-mail voltou: a caixa de entrada ${c.deleO} está cheia de e-mails seus.`], { pr: 1, q: 1 }],
      ['Procurar no boteco da esquina', '', [c => `Estava lá. ${c.EleO} desenhou a solução inteira num guardanapo. Você emoldurou o guardanapo.`, c => `${c.EleO} estava lá, corrigindo provas de 2031. Vocês conversaram três horas, e o projeto andou um ano.`], { pr: 10, q: 4 }]], a: 0 },
  colega: { onde: ['uni', 'emp', 'gar'], ic: '🤝', h: c => `${c.col} quer dividir o crédito`,
    t: [c => `${c.col} ajudou a carregar uma caixa em agosto e perguntou em que ordem os nomes vão aparecer.`, c => `${c.col} deu uma ideia boa. Uma. E começou a dizer "o nosso projeto" no elevador.`, c => `${c.col} trocou uma lâmpada do protótipo e agora se apresenta como coautor${c.colO === 'a' ? 'a' : ''}.`],
    op: [['Dividir a invenção', 'O nome vai na patente', [c => `Você dividiu. ${c.col} chorou, depois trabalhou mais que você e, no fim, trouxe a caixa de volta.`, c => `Vocês apertaram as mãos. ${c.col} já tinha mandado fazer o cartão de visita.`], { co: 1, pr: 14, q: 4 }],
      ['Pôr nos agradecimentos', '', [c => `${c.col} leu os agradecimentos, contou as palavras e disse que "tudo bem", com um ponto final.`, c => `${c.col} agradeceu o agradecimento. Você sentiu o frio daqui.`], { pr: 3 }],
      ['Dizer não', '', [c => `${c.col} disse que entendia. Na semana seguinte, alugou uma garagem.`, c => `${c.col} foi embora com a caixa.`], { inim: 1 }]], a: 1 },
  estag: { onde: ['uni', 'emp'], ic: '🧑‍🔬', h: c => `${c.oEst} descobriu sem querer`,
    t: [c => `${c.OEst} derrubou café no protótipo, e ele funcionou pela primeira vez.`, c => `${c.OEst} ligou os fios ao contrário e ficou com vergonha de contar. Era assim que tinha que ser.`, c => `${c.OEst} esqueceu o experimento ligado no feriado. Na segunda, estava pronto.`],
    op: [['Pôr o nome na patente', 'Vai junto com o seu', [c => `${c.OEst} ligou para a avó antes de assinar. Você ouviu os gritos do outro lado da sala.`, c => `${c.OEst} treinou a assinatura num guardanapo por uma semana.`], { es: 1, pr: 14, q: 6, karma: 3 }],
      ['Pagar um lanche', '', [c => `Um pastel e um caldo de cana. ${c.OEst} disse que estava ótimo e anotou a data.`, c => `Você pagou o lanche. ${c.OEst} guardou o guardanapo, por algum motivo.`], { pr: 12, q: 4 }],
      ['Dizer que era o seu plano', '', [c => `Você disse "exatamente como eu calculei". ${c.OEst} olhou para o café no chão e não falou nada.`, c => `Você assumiu a descoberta com muita naturalidade. ${c.OEst} pediu para mudar de sala.`], { pr: 12, q: 4, karma: -5, mag: 1 }]], a: 1 },
  pivo: { onde: ['gar', 'uni', 'emp', 'qua'], ic: '🔀', h: 'Deu certo, mas em outra coisa', inv: 1,
    t: [c => `O protótipo não resolve ${c.oProb}. Em compensação, resolveu ${c.oNovo}, que nem estava no projeto.`, c => `Nos testes, ${c.N} falhou em tudo o que devia fazer. Mas ${c.oNovo} acabou. Coincidência não é.`],
    op: [[c => `Mudar de problema: virou ${c.nNovo}`, '', [c => `Você riscou o título no caderno e escreveu outro: ${c.nNovo}. Metade da ciência foi feita assim.`, c => `Acaba de nascer ${c.nNovo}. Você vai dizer que era o plano desde o começo.`], { piv: 1, pr: 10, q: 8 }],
      ['Insistir na ideia original', '', ['Você insistiu. O protótipo entendeu o recado e passou a fazer mal as duas coisas.', 'Teimosia também é método. Você voltou para a bancada, sem olhar para trás.'], { pr: 2, q: 3 }]], a: 1 },
  bum: { onde: ['gar', 'uni', 'emp', 'qua'], ic: '💥', h: 'O protótipo fez "tec"',
    t: ['O protótipo fez um "tec" que ele nunca tinha feito. Depois, um "tec" mais comprido.', 'Saiu uma fumacinha do protótipo. Azul. Você não sabia que ele tinha azul.', 'O protótipo esquentou, assobiou e, por um instante, pareceu feliz.'],
    op: [['Chegar mais perto para ver', '', [c => `Você viu tudo, de muito perto. As sobrancelhas voltam em seis semanas.`, 'Você descobriu o problema e perdeu a franja. Na ciência, isso é empate.'], { pr: 9, q: 4, hea: -4 }],
      ['Sair correndo', '', ['Você saiu correndo. Não aconteceu nada. Você voltou devagar, assobiando.', 'Você correu até a esquina e assistiu de lá. Foi só um "tec". Os vizinhos já estavam filmando.'], { pr: -2 }],
      ['Jogar o cobertor da visita por cima', '', ['O cobertor resolveu. A visita, mais tarde, comentou o cheiro.', 'O protótipo dormiu. No dia seguinte acordou funcionando melhor.'], { pr: 4, q: 1 }]], a: 1 },
  cobaia: { onde: ['gar', 'qua'], ic: '🧪', h: c => `${c.Fam} testou sem pedir`, gente: 1,
    t: [c => `${c.Fam} usou o protótipo sem pedir, achando que era outra coisa. Tem três reclamações e um elogio.`, c => `${c.Fam} mexeu no protótipo "só para tirar o pó". Agora ele faz um barulho novo.`],
    op: [['Anotar cada reclamação', '', [c => `Você anotou tudo. ${c.FamN} se animou e entregou mais uma página, frente e verso.`, c => `As três reclamações eram ótimas. O elogio era sobre a cor.`], { pr: 5, q: 6, bond: 4 }],
      ['Pôr uma placa: "não mexer"', '', [c => `A placa durou um dia. ${c.FamN} usou o verso para uma lista de compras.`, c => `A placa funcionou com todo mundo, menos com ${c.famN}.`], { pr: 3 }]], a: 1 },
  barulho: { onde: ['gar', 'qua'], ic: '📢', h: 'Reclamação dos vizinhos',
    t: ['Os vizinhos perguntaram, por escrito, o que é que você faz aí depois das dez.', 'O protótipo entrou em pauta na reunião dos moradores, entre o portão e o cachorro do 12.', 'Alguém deixou um bilhete na sua porta: "seja o que for, está vazando".'],
    op: [['Convidar para uma demonstração', '', ['Vieram onze, trouxeram bolo e quatro ideias. Uma era boa.', 'Eles entenderam metade e aplaudiram inteiro. Um pediu para apertar o botão.'], { pr: 4, q: 5, hap: 2 }],
      ['Trabalhar mais baixo', '', ['Você passou a martelar por cima de um pano de prato. O pano também foi patenteado, por engano.', 'Você inventa mais baixo agora. As ideias também vieram mais tímidas.'], { pr: -2, q: 1 }],
      ['Dizer que é um liquidificador', '', ['Disseram que era um liquidificador muito triste. Ninguém voltou a perguntar.', 'Colou. O problema é que agora te pedem vitamina.'], { pr: 4, karma: -1 }]], a: 1 },
  jornal: { onde: ['gar', 'uni', 'emp', 'qua'], ic: '🗞️', h: 'O jornal do bairro quer uma foto',
    t: ['O jornal do bairro quer fazer uma matéria sobre você. Pediram para posar segurando um tubo de ensaio com água e corante.', 'Veio uma equipe de reportagem ver o protótipo. A primeira pergunta foi se ele explode.'],
    op: [['Dar a entrevista', '', ['A matéria saiu na página 6, com o seu nome errado e o protótipo de cabeça para baixo.', 'Saiu bonito. A manchete dizia "Gênio ou perigo?", e a família recortou só o "Gênio".'], { fama: 2, pr: 1, hap: 3 }],
      ['Dizer que ainda é segredo', '', ['Eles publicaram "inventor se cala". Nunca se falou tanto no assunto.', 'O segredo rendeu mais curiosidade do que a invenção ia render.'], { pr: 3, fama: 1 }]], a: 1 },
  revisor: { onde: ['uni', 'emp'], ic: '📑', h: 'Chegou o parecer do Revisor 2', serio: 1,
    t: ['O Revisor 1 adorou. O Revisor 2 escreveu onze páginas, e a primeira palavra é "infelizmente".', 'O Revisor 2 pediu que você refizesse tudo, em ordem alfabética.', 'O Revisor 2 gostou do título. Do resto, "aguarda-se uma tentativa".'],
    op: [[c => `Citar os ${c.r2n} artigos do Revisor 2`, '', [c => `Você citou os ${c.r2n}. Eram todos sobre o mesmo sapo. O parecer mudou para "promissor".`, c => `As ${c.r2n} citações entraram. O trabalho agora tem uma nota de rodapé que vira a página.`], { pr: 14, r2: 1 }],
      ['Responder ponto por ponto', '', ['Você respondeu os 43 pontos com educação. No 44, que não existia, você desabafou.', 'Foram três meses de resposta. O trabalho ficou melhor, e você nunca vai admitir.'], { pr: 7, q: 8, r2: 2 }],
      ['Mandar para outra revista', '', ['A outra revista respondeu rápido. O parecer começava com "infelizmente". Você conhecia aquela letra.', 'Na outra revista, o trabalho caiu com o mesmo revisor. Ele mandou um "olá de novo".'], { pr: 4, q: 2, r2: 1 }]], a: 1 },
  esquec: { onde: ['gar', 'uni', 'emp', 'qua'], ic: '📓', h: 'Sumiu o caderno do projeto',
    t: ['Sumiu o caderno com todas as anotações do projeto. O último a ver foi você, que não viu.', 'O caderno do projeto caiu na feijoada. As páginas 12 a 40 agora têm louro.'],
    op: [['Refazer de memória', '', ['Você refez de memória e, sem querer, corrigiu dois erros.', 'Você refez tudo. O caderno apareceu no dia seguinte, com cara de quem não fez nada.'], { pr: -3, q: 6 }],
      ['Seguir sem ele', '', ['Sem caderno, vai no instinto. O instinto pediu mais cola.', 'Você seguiu sem anotar nada. Se der certo, vai ter que chamar de sorte.'], { pr: 4, q: -4 }]], a: 1 }
};

// trabalhar no projeto (até duas vezes por ano)
X.TRAB = [
  c => `Você passou um fim de semana inteiro ${c.no}. Comeu em pé e perdeu dois lápis atrás da orelha.`,
  c => `Você desmontou tudo, montou de novo, e sobrou uma peça. Funciona melhor sem ela.`,
  c => `Você acordou às três com a solução. De manhã, o bilhete dizia só "girar???".`,
  c => `Rendeu. Você descobriu onze jeitos de não funcionar, e o décimo segundo até que ligou.`,
  c => `Você explicou o projeto para uma planta. No meio da explicação, entendeu.`,
  c => `Você trabalhou até tarde ${c.no}. Chegou a falar com ${c.N} em voz alta. Resposta, ainda nenhuma.`,
  c => `Você apertou um parafuso, e outro soltou do lado oposto. Vocês estão se conhecendo.`,
  c => `Você trocou a peça que estava errada pela que estava certa, e o erro mudou de lugar.`,
  c => `Você mediu, cortou, mediu de novo e foi comprar outro.`,
  c => `Por quatro segundos, funcionou perfeitamente. Foram bons quatro segundos.`,
  c => `Você arrumou a bancada. Agora não acha mais nada, mas está lindo.`,
  c => `Você trabalhou o domingo inteiro e, no fim, voltou ao que estava no sábado. O sábado era bom.`,
  c => `Choque pequeno, ideia grande. Você anotou a ideia antes de soltar o fio.`,
  c => `Você seguiu o esquema à risca. O esquema estava de cabeça para baixo, e ficou melhor.`,
  c => `Você passou a tarde procurando um parafuso. Estava no seu bolso.`,
  c => `Deu certo na primeira tentativa. Você desconfiou e desmontou tudo.`,
  c => `Uma visita perguntou para que servia. Você explicou por quarenta minutos, e a visita pediu um copo d'água.`,
  c => `Você fez uma lista do que faltava. No fim do dia, a lista estava maior e bem mais bonita.`,
  c => `A luz do quarteirão piscou. Você desligou tudo, esperou e ligou de novo, como quem não sabe de nada.`,
  c => `Acabou a cola no meio. Você segurou as duas partes com a mão por uma hora e pensou na vida.`,
  c => `Era o parafuso pequeno. O tempo todo era o parafuso pequeno.`,
  c => `Você foi dormir achando que estava ruim. De manhã continuava ruim, mas por outro motivo.`
];
// uma frase própria para cada princípio e para cada mania (uma vez por projeto)
X.TRAB_B = {
  ima: 'Você perdeu a chave de fenda e achou no protótipo, junto com três colheres e o relógio.',
  fungo: 'Você esqueceu a janela aberta. O projeto cresceu.',
  ia: 'A inteligência artificial sugeriu recomeçar. Você perguntou o que ela faria no seu lugar. "Recomeçaria."',
  elastico: 'O elástico arrebentou e deu três voltas pelo cômodo. Você se abaixou na segunda.',
  vapor: 'A tampa foi parar no telhado. Você marcou o lugar com giz, para a ciência.',
  galinha: 'Dia de treino. A galinha já senta, já fica e já cobra.',
  espelho: 'Você passou a tarde alinhando o espelho e aproveitou para cortar a franja. Os dois ficaram tortos.',
  helio: 'Você respirou hélio sem querer e explicou o projeto inteiro com voz de desenho animado. Nunca tinha ficado tão claro.',
  cheiro: 'Três vizinhos bateram à porta perguntando a que horas sai a fornada.',
  culpa: 'Você gravou 40 suspiros de mãe. No 41º, pediu desculpa ao gravador.',
  quantica: 'O experimento deu certo e deu errado. Você anotou os dois.',
  barbante: 'Você puxou o barbante na cozinha, e alguma coisa caiu no banheiro. Está quase.'
};
X.TRAB_C = {
  rodinha: 'O protótipo foi embora sozinho pela rampa. Você correu atrás com o manual na mão.',
  fita: 'Acabou a fita isolante do bairro. A loja te mandou um cartão de aniversário.',
  gente: 'Você deu bom-dia ao protótipo e esperou um pouco, por educação.',
  botao: 'Você acrescentou mais dois botões e já não lembra para que eram.',
  grande: 'Você tirou a porta para o projeto caber. Depois, o batente.',
  mini: 'Você espirrou e passou o resto da tarde de joelhos, procurando o protótipo.',
  croche: 'A capinha ficou pronta antes da máquina. Ficou linda.',
  cafe: 'Caiu café no caderno. A mancha corrigiu uma conta.',
  medir: 'Você mediu dezesseis vezes. A décima sétima ficou para amanhã, com luz boa.',
  manivela: 'Você montou o plano B. Depois, com calma, um plano B para o plano B.',
  musica: 'Você cantarolou a tarde inteira. O protótipo pegou o ritmo e não larga.',
  segredo: 'Você escondeu tão bem as anotações que passou a tarde procurando.'
};
X.TRAB_S = [
  c => 'Você repetiu o experimento 41 vezes. Quarenta deram igual. Você passou a tarde olhando para a outra.',
  c => 'Você preencheu uma planilha até ela ficar bonita. A planilha não disse nada, mas com muita elegância.',
  c => `Dia longo ${c.no}. O gráfico subiu, você comemorou, e era o eixo que estava ao contrário.`,
  c => 'Você leu 60 artigos. Um deles respondia tudo. Era de 1974 e estava em alemão.',
  c => 'O resultado foi negativo. Você anotou com a mesma letra dos positivos, e isso já é ciência.',
  c => 'Você calibrou a máquina a manhã inteira. À tarde, ela calibrou você.',
  c => 'A amostra 212 se comportou de um jeito estranho. Você pôs um apelido nela.',
  c => 'Faltou luz no meio do ensaio. Vocês anotaram "condição noturna" e seguiram.',
  c => 'O grupo de controle foi melhor que o outro. Vocês fizeram um minuto de silêncio.',
  c => 'Você achou um erro na planilha. O erro era seu e tinha três anos.',
  c => 'Chegou a peça que você pediu em março. Veio outra, que serve para uma pesquisa que ainda não existe.',
  c => 'Você apresentou o trabalho num congresso, às 8h10, para seis pessoas. Uma era a mãe do palestrante seguinte.',
  c => 'Você cochilou em cima do microscópio e sonhou com o resultado. Por segurança, refez a conta.',
  c => 'Dia bom. Nada vazou, nada apitou, e alguém devolveu a sua caneta.'
];
// mostrar para alguém: p = a pessoa
X.MOSTRA = [
  (p, c) => `${p} ouviu tudo, balançou a cabeça e perguntou se aquilo dava para usar de abajur.`,
  (p, c) => `${p} apertou o único botão que você pediu para não apertar. Era um bom teste, na verdade.`,
  (p, c) => `${p} disse que "a ideia é boa". Você pediu para olhar nos seus olhos e repetir.`,
  (p, c) => `${p} fez uma pergunta simples, e você ficou dois meses pensando nela.`,
  (p, c) => `${p} não entendeu para que serve e quis um. Você considera isso o melhor resultado até agora.`,
  (p, c) => `${p} contou que já tinha pensado nisso. Você perguntou quando. "Agora."`,
  (p, c) => `${p} achou que era brinquedo e brincou meia hora. Você anotou tudo.`,
  (p, c) => `${p} leu o manual de trás para a frente e achou mais claro.`,
  (p, c) => `${p} testou, agradeceu e lavou as mãos por bastante tempo.`,
  (p, c) => `${p} sugeriu um nome melhor. Você fingiu que não ouviu e anotou.`,
  (p, c) => `${p} pediu para ver funcionando. Você disse que já estava funcionando.`,
  (p, c) => `${p} deu duas voltas em torno do protótipo, com as mãos para trás, e disse "é".`
];
// quem é a pessoa muda a opinião
X.MOSTRA_R = {
  pais: [p => `${p} perguntou se aquilo dá dinheiro. Depois perguntou se você almoçou.`, p => `${p} tirou uma foto do protótipo e mandou para a família inteira. A legenda dizia "não sei o que é, mas foi daqui de casa".`, p => `${p} contou para a vizinha que você "está quase". A vizinha perguntou quase o quê.`],
  cria: [p => `${p} perguntou por que não é azul. Você não tinha uma boa resposta, e agora é azul.`, p => `${p} perguntou se morde. Você disse que não, e vocês dois ficaram em dúvida.`, p => `${p} desenhou o projeto com asas. Você guardou o desenho, porque nunca se sabe.`, p => `${p} fez "vrum" com o protótipo. Ele não fazia "vrum". Talvez devesse.`],
  par: [p => `${p} perguntou quando aquilo sai do caminho. Você explicou a fase dois. A pergunta foi repetida.`, p => `${p} segurou a lanterna por duas horas e só perguntou uma vez se faltava muito.`, p => `${p} disse que acredita em você. Sobre o projeto, não falou nada.`],
  amigo: [p => `${p} ofereceu sociedade antes de saber o que era.`, p => `${p} riu, parou, pensou e não riu mais.`, p => `${p} pediu para você nunca contar que fez isso com um diploma na parede.`],
  velho: [p => `${p} disse que antigamente isso se resolvia com um pano de prato, e mostrou como.`, p => `${p} aprovou e trouxe um parafuso guardado há quarenta anos para uma ocasião assim.`]
};

// quando o defeito aparece: N = nome com artigo · d = defeito
X.TESTE = [
  (N, d) => `Primeiro teste d${N}: ${d}.`,
  (N, d) => `Você testou ${N} e teve uma surpresa: ${d}.`,
  (N, d) => `O protótipo d${N} funciona, com um porém: ${d}.`,
  (N, d) => `Depois do teste d${N}, você escreveu no caderno: ${d}.`,
  (N, d) => `Dia de teste d${N}. Funcionou, e ${d}.`,
  (N, d) => `O teste d${N} foi um sucesso, tirando um detalhe: ${d}.`,
  (N, d) => `Você ligou ${N}, deu um passo prudente para trás e anotou: ${d}.`
];
X.CONSERTA = [
  'Você consertou o defeito. Levou meses, e agora ninguém vai saber que ele existiu, o que é uma pena.',
  'O defeito sumiu. Você ficou com a impressão de que ele só mudou de lugar.',
  'Consertado. Ficou mais certo e um pouco menos divertido.',
  'Você passou quatro meses atrás do defeito. Era um parafuso. Sempre é um parafuso.',
  'Agora funciona como você prometeu. Ninguém tinha acreditado mesmo, então foi surpresa para todo mundo.'
];
X.RECURSO = [
  'Você releu o defeito em voz alta, com voz de vendedor, e ficou ótimo. Virou recurso.',
  'Você trocou "defeito" por "função" no manual. O projeto adiantou um ano.',
  'Está decidido: é de propósito. Você vai repetir isso até acreditar.',
  'Você pôs um adesivo escrito "premium" em cima do defeito.',
  'Você apresentou o defeito como novidade. Duas pessoas já pediram só o defeito.'
];

// ======================================================================
// A VIDA DA INVENÇÃO NO MUNDO
// c: { N (com artigo), Nc (maiúsculo), n (sem artigo), d, e, ue, x (o/a), ela (ele/ela), prob, ... }
// ======================================================================
X.VENDA = {
  0: [c => `${c.Nc} chegou às lojas e ficou lá. Venderam-se ${c.v}, e ${c.pares} foram para a sua família.`, c => `Saiu o balanço d${c.N}: ${c.v} vendid${c.x === 'a' ? 'as' : 'os'}, com três devoluções e um bilhete de "coragem".`, c => `${c.Nc} encalhou. O dono da loja usa um para segurar a porta e diz que segura muito bem.`, c => `Ninguém comprou ${c.N}. Quer dizer, ${c.v} pessoas compraram, e uma ligou para saber como desliga.`, c => `A loja pôs ${c.N} na vitrine e, em março, na vitrine de trás.`, c => `${c.Nc} foi parar na seção de presente para cunhado. Nem lá.`, c => `A fábrica ligou para dar parabéns pel${c.N} e, no mesmo telefonema, para avisar que parou de fazer.`],
  1: [c => `${c.Nc} encontrou o seu público: umas ${c.v} pessoas, muito educadas, que se conhecem todas pelo nome.`, c => `${c.Nc} vende pouco, mas vende sempre. O mistério é quem compra em agosto.`, c => `Uma loja de ferragens do interior pediu mais uma caixa d${c.N}. Depois pediu outra. Você não perguntou nada.`, c => `${c.Nc} pegou numa cidade só. Lá tem em toda casa, e ninguém de fora entende.`, c => `Um grupo de ${c.v} pessoas não vive sem ${c.N}. Fazem encontro anual, com crachá.`, c => `${c.Nc} vendeu ${c.v} no primeiro ano, quase tudo para a mesma rua.`],
  2: [c => `${c.Nc} virou moda. De repente todo mundo tem, e ${c.e}.`, c => `Aconteceu: ${c.N} esgotou. No ônibus, duas pessoas discutiam qual cor é melhor. Você só fez uma.`, c => `${c.Nc} virou o presente do Natal. A sua família ganhou nove.`],
  3: [c => `${c.Nc} mudou o país. Tem na escola, no hospital e na casa da sogra, e ${c.e}.`, c => `Já não se vive sem ${c.N}. Você viu num filme, e ninguém no cinema achou estranho.`]
};
X.FIMMODA = [
  c => `Acabou a moda d${c.N}. Os últimos foram vistos num brechó, em ótimo estado e com a etiqueta.`,
  c => `${c.Nc} saiu de linha. Uma senhora de Araraquara comprou o estoque e não quis dizer para quê.`,
  c => `Ninguém mais fala d${c.N}. Nas gavetas do país, ${c.ela} espera.`
];
// linhas soltas: [código, tier mínimo, tier máximo, anos mínimos, texto, precisa de gente?]
X.MUNDO = [
  ['uso', 0, 3, 2, c => `Descobriram que ${c.N} serve muito bem para ${c.ue}. É só para isso que compram.`],
  ['uso2', 1, 3, 4, c => `Saiu uma pesquisa sobre ${c.N}: 8% usam para o que está no manual, e 92% usam para ${c.ue}.`],
  ['cond', 1, 3, 1, c => `Um condomínio proibiu ${c.N}, por unanimidade. A ata explica o motivo: ${c.d}.`],
  ['efeito', 1, 3, 3, c => `Efeito inesperado d${c.N}, segundo o jornal: ${c.e}.`],
  ['caixas', 0, 0, 1, c => `Sobraram ${c.cx} caixas d${c.N} ${c.casa}. Com uma toalha por cima, viraram mesa.`],
  ['caixas2', 0, 0, 6, c => `As caixas d${c.N} mudaram de cômodo pela quarta vez. Já são quase da família.`],
  ['carta', 0, 3, 2, c => `Chegou uma carta sobre ${c.N}: "Funciona. Não sei o que é, mas funciona. Parabéns". Você leu três vezes.`],
  ['carta2', 0, 2, 3, c => `Uma pessoa do Acre escreveu pedindo peça de reposição d${c.N}. É a única que usa. Vocês trocam cartão de Natal.`],
  ['carta3', 1, 3, 3, c => `Um menino de nove anos mandou um desenho d${c.N}, com três melhorias. Duas são boas.`],
  ['clube', 1, 2, 4, c => `Existe um fã-clube d${c.N}. São onze sócios e duas chapas para a presidência.`],
  ['casa', 1, 3, 4, c => `Você foi à casa ${c.deG} e tinha ${c.um} ${c.n} na sala. ${c.G} te explicou como se usa, e você ouviu até o fim.`, 1],
  ['casa2', 0, 1, 5, c => `Você achou ${c.N} na casa ${c.deG}, atrás do sofá, ainda na caixa. Vocês dois fingiram que não viram.`, 1],
  ['camelo', 1, 3, 2, c => `No camelô já tem ${c.um} ${c.n} de cinco reais. Faz a metade e quebra o dobro. Você comprou ${c.x === 'a' ? 'uma' : 'um'}, por respeito.`],
  ['brecho', 0, 1, 14, c => `Numa feira de usados, ${c.N} estava numa caixa de "tudo por 5". Você pechinchou, por princípio, e levou.`],
  ['verbo', 3, 3, 5, c => `O dicionário novo saiu, e ${c.n} está lá, entre uma fruta e um bairro.`],
  ['prova', 3, 3, 7, c => `Caiu ${c.N} na prova da escola: "Para que servia, originalmente?". Quase ninguém acertou.`],
  ['museu', 2, 3, 18, c => `Um museu pôs ${c.N} numa vitrine, com luz própria e uma plaquinha: "uso desconhecido".`],
  ['retro', 0, 2, 22, c => `Os jovens redescobriram ${c.N} e chamam de "vintage". Pagam mais do que custava novo.`]
];
X.MUNDO_S = [
  ['s1', 1, 3, 1, c => [`${c.Nc} foi citad${c.x} pela primeira vez num artigo. Você leu a frase em voz alta para quem estava perto.`, `Saiu na revista o artigo sobre ${c.N}. Você comprou três exemplares e deu dois a quem não tinha perguntado.`, `Três laboratórios refizeram ${c.N}. Num deles, funcionou melhor. Você pediu, com jeito, para ver como.`, `Uma professora do interior dá aula com ${c.N}. A turma inventou um apelido, melhor que o nome.`][(c.sd || 0) % 4]],
  ['s2', 2, 3, 2, c => `${c.Nc} chegou a ${c.cid} cidades. ${['Numa delas, deram o seu nome a uma sala. É a do ar-condicionado.', 'Numa delas, a banda da escola tocou. O bumbo errou, e todo mundo achou que era assim.', 'O prefeito de uma delas te mandou um queijo, com carta registrada.', 'Numa delas, quem explica como funciona é uma menina de doze anos, e explica melhor que você.', 'Numa delas, puseram uma placa com o seu nome e uma vogal a mais.'][(c.sd || 0) % 5]}`],
  ['s3', 1, 1, 3, c => `${c.Nc} ainda não saiu do laboratório. Um grupo da Finlândia pediu os dados e agradeceu com chocolate.`],
  ['s4', 2, 3, 4, c => `Alguém te parou na rua por causa d${c.N}. Queria só dizer obrigad${c.pO}. Você ficou sem assunto e deu um tchau comprido.`],
  ['s5', 3, 3, 6, c => `Uma escola fez uma peça sobre ${c.N}. Você foi interpretad${c.o} por uma criança de bigode.`],
  ['s6', 1, 3, 5, c => `O Revisor 2 citou ${c.N} num artigo. Uma linha, sem elogio. Você emoldurou.`],
  ['s7', 1, 2, 8, c => `Uma turma nova retomou ${c.N} de onde você parou. Mandaram uma foto, todos de jaleco, um de cabeça para baixo.`]
];
X.COPIA = [
  (c, q) => `${q} lançou ${c.um} "${c.cop}", igualzinh${c.x} ${c.ao}. Até o erro do manual é o mesmo.`,
  (c, q) => `${q} pôs nas lojas ${c.x} "${c.cop}". A foto da caixa é da sua sala.`,
  (c, q) => `${q} lançou ${c.x} "${c.cop}" e disse que a semelhança com ${c.N} é coincidência. Vem até com o seu bilhete dentro.`
];
X.COPIADOR = ['Uma fábrica chamada Boboplast', 'Uma empresa de outro continente', 'A firma Genérico & Filhos', 'Um primo do dono da loja'];

// passado do estagiário e do colega
X.VOLTA = {
  es: p => `${p.n}, que derrubou café no seu protótipo, abriu o próprio laboratório. A primeira patente está na parede, e a sua, do lado.`,
  mag: p => `${p.n}, que já foi estagiári${p.o} seu, deu uma entrevista sobre a invenção. Contou do café. Contou de você também.`,
  co: p => `Você e ${p.n} se encontraram no aniversário da patente. Cada um lembrou de ter feito a parte difícil.`,
  inim: p => `${p.n} lançou uma invenção muito parecida com a sua. Quando perguntaram de onde veio a ideia, disse que carregou umas caixas uma vez.`
};

// ======================================================================
// PRÊMIO BOBEL
// ======================================================================
X.BOBEL_CAT = { seca: 'da Terra Seca', bateria: 'de Energia', agua: 'da Água', plastico: 'do Que Não Acabava Nunca', vacina: 'de Medicina', meia: 'de Física Doméstica', vizinho: 'da Paz entre Vizinhos', fila: 'de Economia do Tempo', pernil: 'de Biologia Noturna', acordar: 'de Coragem Matinal', louca: 'da Paz Doméstica', chave: 'de Geografia Caseira', pote: 'de Geometria Aplicada', reuniao: 'de Economia do Tempo', calor: 'de Clima', chuva: 'de Clima', visita: 'da Paz com Biscoito', nome: 'de Memória', boleto: 'de Economia' };

X.VERSO = [ // legendas do jornal do futuro
  c => `Moradores examinam ${c.N}. Ninguém leu o manual.`,
  c => `${c.Nc}, em uso. A pessoa da esquerda garante que está fazendo certo.`,
  c => `Fila para comprar ${c.N}. A maioria não sabia para que servia, e ficou.`
];
})();
