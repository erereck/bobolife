/* BoboLife — Depois do fim (gh_): os textos. Não guarda estado, não sorteia e não desenha. CARREGAR ANTES de fantasma_cena.js.
   {N} quem está em casa · {A} a outra pessoa · {B} o bicho · {V} como chamam você · {S} "seu pai" · {D} "do seu pai" · {m} a mania · [o|a] concorda com {N} · <o|a> com você
   ~ no começo: graça demais para quem morreu cedo ou de repente; nessas vidas não aparece.
   Quem reage: par e parf (relação fria), fil e filf, cri(ança), pai, irm, viz(inho que cuida da casa), nov (gente nova), col(ega de asilo), pra(ça), tod(os, no Natal), fim (a criança dos trinta anos) */
'use strict';
(function () {
const B = window.B; if (!B) return;
B.sys = B.sys || {};
const X = (B.sys.fantasma = B.sys.fantasma || {}).X = {};

// ==== O QUE DÁ PARA FAZER: n botão · r reações · e o que voltou aos 3 e aos 8 anos · t Natal · f trinta anos depois · m mania · z último gesto · k o que ficou (kp na praça)
X.ATO = {
 luz: { n: 'Acender a luz da cozinha', ic: '💡', praca: 'Acender o poste',
 r: {
 par: ['Sem tirar os olhos da TV, {N} disse: “Apaga quando sair, {V}.” Depois ficou um tempo sem ouvir a novela.', '{N} foi até a cozinha, olhou para a lâmpada e voltou. Deixou acesa. Vocês brigavam por causa disso.'],
 parf: ['{N} viu a luz acesa, pensou em levantar e não levantou. Nunca tinha perdido essa discussão.', '{N} apagou a luz três vezes. Na quarta, puxou uma cadeira para a cozinha e disse: “Fala.”'],
 fil: ['~{N} apagou. Você acendeu. {N} apagou. Você acendeu. “Tá bom, {V}.”', '{N} viu a luz acesa e não foi apagar. Encostou na porta da cozinha e ficou, como quem faz companhia.'],
 filf: ['{N} apagou a luz sem olhar em volta. No portão, voltou e deixou acesa.', '{N} perguntou para a casa quem tinha deixado a luz acesa. Só tinha vindo [ele|ela].'],
 cri: ['{N} gritou da sala: “{Vc}, tô com sede!” E foi beber água sem medo de escuro nenhum.', '{N} viu a luz e puxou uma cadeira para a cozinha. Fez a lição inteira ali.'],
 pai: ['{N} deixou a luz acesa a noite inteira. Era assim que esperava você chegar.', '{N} apagou a casa inteira, menos a cozinha, e dormiu mais cedo do que vinha dormindo.'],
 irm: ['“Para, {V}”, disse {N}, no tom de quando vocês dividiam o quarto. Depois disse: “Não, deixa.”', '{N} apagou, contou até três e olhou. Vocês faziam isso debaixo da coberta, com uma lanterna.'],
 viz: ['{N} já ia embora e voltou para apagar. No portão, viu acesa outra vez. Acenou, por educação.', '{N} encontrou a luz acesa e ficou sem jeito de apagar na sua frente.'],
 nov: ['~{N} chamou o eletricista. Ele olhou a lâmpada, olhou a casa e cobrou só a visita.', '{N} tirou a lâmpada. No dia seguinte pôs de volta. A cozinha tinha ficado grande demais.'],
 pra: ['O poste apagado há dois anos acendeu. Agradeceram à prefeitura, que não sabia de nada.'],
 tod: ['A luz da cozinha acendeu no meio da história. Ninguém se assustou. {N} levantou o copo: “Chegou.”', 'A luz da cozinha acendeu na hora do brinde. {N} disse que era a geladeira. Ninguém discutiu.'],
 fim: ['A criança viu a luz acender, deu boa-noite para a cozinha e foi dormir sem pedir para deixar a porta aberta.', 'A criança pediu água de madrugada só para ver a luz acender. Bebeu três copos.'] },
 e: ['A lâmpada da cozinha já foi trocada quatro vezes. Continua acendendo quando quer.', 'Trocaram a fiação da cozinha. Não era a fiação.'],
 t: ['{N} conta da luz da cozinha para quem chegou depois. Alguém pergunta se dá medo. “Medo de quê? É de casa.”', '~{N} conta da luz da cozinha. Na versão deste ano ela pisca uma vez para sim e duas para não. “Tem mais farofa?”, alguém pergunta. Pisca.'],
 f: 'Nesta casa, quem chega tarde encontra a luz da cozinha acesa. É costume. Ninguém lembra de quem.',
 m: 'deixa a luz da cozinha acesa para quem ainda vai chegar', z: 'Antes de sair, você apagou a luz da cozinha.', k: 'uma luz de cozinha que ninguém apaga', kp: 'um poste que nunca queima' },

 cafe: { n: 'Deixar cheiro de café', ic: '☕',
 r: {
 par: ['{N} serviu duas xícaras. A sua esfriou em cima da mesa, como sempre esfriava.', '“Forte demais”, disse {N} para a cozinha vazia. Vocês discutiram isso por anos.'],
 parf: ['{N} sentiu o cheiro e abriu a janela. Fechou logo em seguida, antes que fosse embora tudo.', '{N} passou outro café por cima, mais fraco, só para contrariar. Ficou igual ao seu.'],
 fil: ['{N} foi olhar a cafeteira. Estava desligada, dentro da caixa, no alto do armário. Sentou no chão da cozinha mesmo.', '{N} não bebe café. Passou um bule inteiro só para a casa ficar com aquele cheiro.'],
 filf: ['{N} sentiu o cheiro e disse para ninguém: “Nem pense nisso.” Mas sentou.'],
 cri: ['{N}, que acha café um horror, fechou os olhos e disse que a casa estava com cheiro de {V}.', '{N} soprou uma xícara vazia antes de pôr na mesa. “Está quente, {V}.”'],
 pai: ['{N} pôs a mesa com uma xícara a mais. Ninguém corrigiu.', '{N} não pode tomar café desde a última consulta. Ficou do lado do fogão, respirando.'],
 irm: ['{N} sentiu o cheiro e olhou para a porta, esperando você entrar falando alto.', '{N} entrou pela porta dos fundos sem bater, seguindo o cheiro, como na casa em que vocês cresceram.'],
 viz: ['{N} terminou de regar e não foi embora. A casa estava com cheiro de gente.', '{N} foi em casa e voltou com um pedaço de bolo, já que tinha café.'],
 nov: ['~{N} foi perguntar ao vizinho que café era aquele. O vizinho só toma chá.', '{N} acordou com cheiro de café pronto e foi agradecer a {A}, que ainda dormia.'],
 col: ['{N} levantou a cabeça. “Esse é de verdade”, avisou a mesa. O da casa é descafeinado desde a fundação.'],
 pra: ['Encheram dois copinhos no carrinho de café e deixaram um na ponta do seu banco. Esfriou na mesma altura. “Bom, né?”'],
 tod: ['Cheiro de café no meio da ceia. {N} contou as xícaras na mesa e foi buscar mais uma.', 'Sentiram o cheiro na hora da sobremesa. Cada um olhou para a garrafa térmica, que estava vazia e de cabeça para baixo.'],
 fim: ['A criança avisou a casa inteira que o café estava pronto. Ninguém tinha passado café.', 'A criança quis saber por que a casa tem cheiro de café e ninguém nela toma café.'] },
 e: ['Continuam comprando o pó de café que você comprava. Dizem que é pelo preço.', 'O café agora sai às cinco, que era a sua hora. Ninguém combinou.'],
 t: ['{N} conta que a casa amanhece com cheiro de café na véspera de notícia boa. Já acertou um emprego, um bebê e duas chuvas.'],
 f: 'Às cinco alguém passa café. O costume é mais velho do que todo mundo que está na cozinha.',
 m: 'cheira a xícara de olho fechado antes de beber. É leite', z: 'Você lavou a sua xícara e deixou emborcada na pia.', k: 'o costume do café às cinco', kp: 'um copinho de café a mais' },

 chave: { n: 'Esconder a chave', ic: '🔑', j: 1,
 r: {
 par: ['{N} procurou por quarenta minutos e disse o seu nome inteiro, com sobrenome. A chave estava no vaso.', '{N} não procurou. Pôs a mão no vaso, tirou a chave e disse: “Boa tarde para você também.”'],
 parf: ['“Nem <morto|morta>”, disse {N}, procurando a chave, e não terminou a frase.'],
 fil: ['{N} revirou a bolsa, o sofá e o lixo. Estava no vaso. [Ele|Ela] jura que já tinha olhado no vaso.', '{N} procurou, desistiu de sair e jantou em casa. Não foi um mau negócio.'],
 filf: ['{N} passou uma hora procurando a chave. Fazia anos que vocês não ficavam tanto tempo na mesma sala.'],
 cri: ['{N} foi direto no vaso. Perguntaram como sabia. “É segredo {dV}.”'],
 pai: ['{N} achou a chave no vaso e riu pela primeira vez na semana. Você escondia tudo ali aos seis anos.', '{N} tem três cópias da chave na bolsa. Foi procurar a sua mesmo assim.'],
 irm: ['{N} nem procurou. Estendeu a mão no meio da sala: “Devolve, {V}.” E esperou.', '{N} pôs a chave no vaso de propósito e foi fazer outra coisa. Quando voltou, ela estava na maçaneta.'],
 viz: ['{N} levou vinte minutos para conseguir trancar a casa. No fundo, não tinha pressa.', '{N} achou a chave no bolso do próprio avental. {N} não usa avental.'],
 nov: ['{N} achou a chave no vaso e pôs um bilhete na geladeira: “Quem foi?” Ninguém assinou.', '{N} tirou o vaso dali. No dia seguinte a chave estava no chão, no lugar do vaso.'],
 tod: ['Na hora de ir embora, faltou uma chave. Todo mundo tirou o casaco e sentou de novo.', 'Acharam a chave do carro dentro da travessa de arroz. Quem ia embora repetiu o prato.'],
 fim: ['A criança tirou a chave do vaso e pôs na palma da sua mão. A chave caiu no chão, claro. “Quase”, disse a criança.', 'A criança escondeu a chave antes de você. “Ganhei”, disse para o vaso.'] },
 e: ['Agora tem uma chave com a vizinha, uma no carro e uma no vaso. É por sua causa.', 'A casa tem onze cópias da chave. Some uma por semestre.'],
 t: ['{N} conta da chave. Este ano ela sumiu uma semana e apareceu dentro do peru. No ano passado era dentro do bolo.'],
 f: 'Tem uma chave velha num quadrinho, na parede. A porta que ela abria não existe mais.',
 m: 'esconde as coisas no vaso da planta e esquece', z: 'Você pendurou a chave no prego, onde sempre foi o lugar dela.', k: 'onze cópias da mesma chave' },

 controle: { n: 'Empurrar o controle', ic: '📺', j: 1,
 r: {
 par: ['O controle caiu e a TV foi parar no canal que só você via. {N} assistiu até o fim, de braços cruzados.'],
 parf: ['{N} guardou o controle no bolso. Essa briga vocês tinham toda noite.', 'O volume baixou na melhor parte. {N} aumentou. Baixou de novo. “Está bom assim”, disse {N}, e não estava.'],
 fil: ['{N} viu o controle andar dois palmos sozinho. Culpou a mesa.', '{N} achou o controle, a tampinha e uma pilha. A outra pilha está com você até hoje.'],
 cri: ['“Agora é a vez {dV}”, avisou {N}, e deixou no jornal.'],
 pai: ['{N} limpou o controle na blusa e pôs no canal de desenho. Ficou olhando.', '{N} deixou a TV no jogo do seu time e saiu da sala, para você ver sossegad<o|a>.'],
 irm: ['{N} segurou o controle com as duas mãos. “Dessa vez não, {V}.”', '{N} pôs o controle no meio do sofá, bem em cima da fronteira de antigamente.'],
 nov: ['{N} pôs o controle no meio da mesa, bem longe da beirada. Três minutos depois, foi buscar no chão.'],
 col: ['A TV pulou da novela para o jogo. Dezoito pessoas olharam para a sua cadeira.'],
 tod: ['A TV mudou de canal sozinha. Discutiram de quem era a vez de escolher. Era a sua.', 'O volume da TV subiu sozinho bem na hora do discurso. Depois concordaram que o discurso estava comprido.'],
 fim: ['A criança juntou o controle do chão e pôs de volta na sua frente. “Sem roubar”, disse.', 'A criança pediu desenho, e o canal mudou. Ela agradeceu. Os adultos perguntaram a quem.'] },
 e: ['A tampa das pilhas do controle agora é de fita adesiva. Cai muito.', 'Amarraram o controle remoto com um barbante. Dá para mudar de canal num raio de um metro.'],
 t: ['{N} conta que o controle atravessou a sala sozinho, parou na frente da visita e abaixou o volume. Foram dois palmos. Ninguém corrige.'],
 f: 'O barbante do controle continua lá. Controle ninguém usa há anos.',
 m: 'só solta o controle remoto dormindo', z: 'Você pôs o controle em cima da mesa, longe da beirada.', k: 'um controle remoto preso com barbante' },

 cadeira: { n: 'Sentar no seu lugar', ic: '🛋️', praca: 'Sentar no banco',
 r: {
 par: ['Sem olhar, {N} chegou para o lado e abriu espaço. Puxou a manta até cobrir o lugar vazio.', '{N} contou o dia inteiro para a almofada: o médico, o preço do tomate, a vizinha. Você concordou com tudo.'],
 parf: ['{N} olhou para o seu lugar, pensou em sentar e foi buscar outra cadeira.', '{N} jogou a bolsa no seu lugar, com força. Meia hora depois, tirou a bolsa e alisou o estofado.'],
 fil: ['{N} ia sentar ali e mudou de ideia no meio do caminho. Assistiu à novela em pé.', '{N} explicou para a visita: “Nesse lugar ninguém senta.” Não soube dizer quando virou regra.'],
 filf: ['{N} ficou olhando para o seu lugar, como quem ensaia uma conversa. Ensaiou até o fim.'],
 cri: ['{N} sentou no chão, encostou a cabeça no seu joelho e contou o filme inteiro.'],
 pai: ['{N} ajeitou a almofada do seu lugar. Ajeita todo dia, e todo dia ela está amassada.', '{N} sentou na pontinha, para não apertar você.'],
 irm: ['{N} sentou do outro lado e não disse nada. Foi a melhor conversa de vocês em anos.', '{N} sentou no seu lugar, só para implicar. Levantou em dois minutos. “Está bom, está bom.”'],
 viz: ['{N} largou o regador e sentou na outra ponta. “Que calor”, disse, e esperou a sua vez de falar.', '{N} contou que a sobrinha vai casar e esperou um pouco. “Também achei cedo”, disse.'],
 nov: ['{N} pôs o gato de porcelana no seu lugar. De manhã ele estava no chão, inteiro, virado para a parede.'],
 col: ['{N} tirou a bolsa de cima da sua cadeira e pediu desculpa.'],
 pra: ['Uma senhora ia sentar no meio do banco e escolheu a ponta. “Está fresquinho desse lado”, explicou para ninguém.'],
 tod: ['Faltou lugar para uma pessoa. Havia uma cadeira livre, e ninguém tocou no assunto. A pessoa comeu em pé, com orgulho.', 'Na foto de Natal, todo mundo se apertou. No seu canto ficou um vão do tamanho certo.'],
 fim: ['A criança pediu licença antes de sentar do seu lado. Contou que perdeu um dente e mostrou o buraco.', 'A criança pôs um pratinho de plástico na sua frente e serviu bolo de nada. Você repetiu.'] },
 e: ['Ninguém combinou nada, mas o seu lugar continua vazio. Visita distraída é avisada.', 'Reformaram os móveis da sala. O seu canto voltou a afundar em uma semana.'],
 t: ['{N} conta do parente que sentou no seu lugar sem saber e levantou na hora, pedindo licença. O parente, ali do lado, confirma.'],
 f: 'Os móveis já são outros. O lugar em que ninguém senta é o mesmo.',
 m: 'senta sempre no mesmo canto e dorme de boca aberta', z: 'Você levantou, e alguém sentou no seu lugar sem perceber. Serviu direitinho.', k: 'um lugar em que ninguém senta', kp: 'um banco em que se pede licença' },

 cortina: { n: 'Soprar a cortina', ic: '🪟', praca: 'Soprar as folhas',
 r: {
 par: ['“Entra, que esfria”, disse {N} para a cortina.', '{N} parou no meio do telefonema, olhou a cortina e avisou: “Depois te ligo. Estou com visita.”'],
 parf: ['~{N} fechou a janela, o trinco e a cara. A cortina balançou do mesmo jeito.'],
 fil: ['“É o vento”, disse {N}. A janela estava fechada desde abril.', '{N} passou a mão na cortina como quem faz carinho em cachorro grande. Achou bobagem e fez de novo.'],
 filf: ['{N} segurou a cortina até ela parar. Depois soltou, para ver se voltava.'],
 cri: ['{N} se enrolou na cortina e cochichou lá dentro por dez minutos. Não quis contar com quem.'],
 pai: ['{N} viu a cortina encher e murchar, encher e murchar. Dormiu ali mesmo, a primeira noite inteira em meses.', '{N} abriu a janela, para o vento ter por onde entrar. Assim ninguém precisava explicar nada.'],
 irm: ['{N} olhou a cortina mexer e puxou assunto. Falou mais do que nos últimos três aniversários.'],
 viz: ['{N} deu boa-tarde para a cortina. Mora sozinh[o|a], sabe como é.'],
 nov: ['{N} procurou a fresta com uma vela acesa. A chama ficou reta. A cortina, não.', '{N} trocou a cortina por uma persiana. Ela sobe sozinha às seis.'],
 col: ['{N} piscou para a cortina. Aqui, com essa idade, ninguém se espanta com pouca coisa.'],
 pra: ['As folhas subiram num redemoinho, deram uma volta no banco e desceram em fila. O varredor olhou e tirou o boné.'],
 tod: ['A cortina levantou, com tudo fechado. Os mais novos aplaudiram.', 'A cortina cobriu o tio que ia cantar. Aplaudiram mais do que se ele tivesse cantado.'],
 fim: ['A criança levantou a barra da cortina e espiou. “Achei”, disse, e saiu correndo para se esconder também.'] },
 e: ['Trocaram a cortina por uma mais pesada. Balança igual.', 'A cortina tem dois pregadores de roupa na barra, contra um vento que ninguém encontra.'],
 t: ['{N} conta que a cortina levantou na altura de uma pessoa, acenou e baixou. No começo era só um ventinho. A história cresceu junto com a família.'],
 f: 'A cortina já mudou três vezes. Os pregadores de roupa continuam na barra, por respeito.',
 m: 'para na janela com as mãos para trás e fica vendo quem passa', z: 'A cortina encheu uma vez, devagar, e baixou.', k: 'dois pregadores de roupa na barra da cortina', kp: 'umas folhas que só caem em fila' },

 quadro: { n: 'Entortar os quadros', ic: '🖼️', j: 1,
 r: {
 par: ['{N} endireitou o quadro e ficou com a mão nele mais tempo do que precisava.', '{N} pôs no prumo, com régua. De manhã estava torto. “Ficou melhor assim”, admitiu.'],
 parf: ['{N} endireitou um por um, bufando. O do meio, deixou. Era o de vocês dois.'],
 fil: ['{N} endireitou, deu dois passos para trás e entortou só um pouquinho. Assim parecia a casa de vocês.'],
 cri: ['{N} deitou a cabeça para o lado e avisou que o quadro estava certo. Torta estava a sala.', '{N} desenhou a família e pendurou o desenho já torto, para poupar o seu trabalho.'],
 pai: ['{N} foi endireitar e parou com a mão no ar. Deixou do jeito que você pôs.', '{N} tirou uma foto do quadro torto e mandou para a família inteira, sem legenda.'],
 irm: ['{N} entortou os outros também. “Dois podem jogar, {V}.”'],
 viz: ['{N} endireitou tudo, conferiu se ninguém tinha visto e foi embora na ponta do pé.'],
 nov: ['{N} comprou um nível, daqueles de bolha. Pendurou o nível na parede. Entortou também.', '{N} trocou o quadro por um espelho. Quem se arruma ali sai de casa com a cabeça de lado.'],
 tod: ['Entortou na frente de todo mundo. Fez-se um silêncio, e {N} disse: “Viram? Eu não estava inventando.”'],
 fim: ['A criança subiu na cadeira, endireitou um quadro e olhou para você, esperando. Você entortou. Ela riu até soluçar.'] },
 e: ['Desistiram de endireitar os quadros. Visita que endireita não é convidada de novo.', 'Os quadros estão todos tortos para o mesmo lado. Quem chega acha que é estilo.'],
 t: ['{N} conta que os quadros entortam na noite de Natal, e todo mundo olha para a parede. Alguém já entortou um antes, para não decepcionar as crianças.'],
 f: 'Os quadros seguem tortos. Uma visita endireitou um e levou bronca em coro.',
 m: 'só desenha torto e diz que torta é a folha', z: 'Você endireitou os quadros. Foi a única coisa que a família achou estranha em trinta anos.', k: 'uma parede inteira torta' },

 relogio: { n: 'Atrasar o relógio', ic: '🕰️', j: 1,
 r: {
 par: ['“Você nunca chegou na hora mesmo”, disse {N} para o relógio.', '{N} perdeu o começo da novela por sete minutos e ganhou sete de cochilo. Não reclamou.'],
 parf: ['{N} acertou o relógio e ficou de vigia. Cochilou. Sete minutos.'],
 fil: ['{N} trocou a pilha. O relógio passou a atrasar com mais energia.'],
 cri: ['{N} descobriu que, naquela sala, a hora de dormir chega sete minutos depois. Guardou segredo.'],
 pai: ['“Deixa atrasado”, disse {N}. “Ninguém aqui está com pressa.”'],
 irm: ['{N} chegou atrasad[o|a] a um compromisso e pôs a culpa em você. Pela primeira vez na vida, com razão.', '{N} acertou o relógio do pulso pelo da parede, de propósito, e saiu dali sete minutos mais jovem.'],
 viz: ['{N} comparou com o relógio do pulso, pensou um pouco e confiou no seu.'],
 nov: ['O relógio veio com a casa. {N} já aprendeu: quando ele marca dez para as oito, são três para as oito.'],
 tod: ['Cearam meia-noite e sete, como todo ano. Ninguém lembra que dá para acertar o relógio.', 'Alguém gritou “feliz Natal” na hora certa e teve que esperar sete minutos pelo abraço.'],
 fim: ['A criança perguntou por que o relógio atrasa. Responderam que ele espera quem ficou para trás.'] },
 e: ['O relógio segue sete minutos atrasado. Embaixo tem um papelzinho: “some 7”.', 'A família inteira chega sete minutos atrasada a tudo e põe a culpa no trânsito.'],
 t: ['{N} conta que você atrasava o relógio para a festa durar mais. Não era verdade. Daqui para a frente, vai ser.'],
 f: 'O relógio ainda atrasa sete minutos. O papelzinho “some 7” já está na terceira cópia.',
 m: 'chega atrasada a tudo e chega contente', z: 'Você acertou o relógio. Levaram sete minutos para reparar.', k: 'um relógio sete minutos atrasado' },

 bicho: { n: 'Chamar {B}', ic: '🐾', praca: 'Chamar o cachorro da rua',
 r: {
 cao: ['{B} abanou o rabo para o canto vazio da sala. {N} olhou para o canto, olhou para {B} e disse: “Eu também.”', '{B} largou a bolinha nos seus pés e esperou. {N} viu a bolinha parada no meio da sala e jogou por você.'],
 gato: ['{B} se esfregou em duas pernas que não estavam lá. {N} viu e não disse nada.', '~{B} olhou bem para você, bocejou e voltou a dormir. Gato não muda por causa dessas coisas.', '{B} subiu no seu colo. De longe, parecia um gato deitado a dois dedos do sofá.'],
 out: ['{B} virou para o seu lado e ficou. {N} olhou para onde {B} olhava e sorriu, por via das dúvidas.'],
 ncao: ['{B} nunca viu você na vida. Foi até o seu lugar, cheirou bem e deitou em cima dos seus pés.', '{B} chegou depois de você. Mesmo assim abanou o rabo como quem reconhece a foto.'],
 ngato: ['{B} nunca viu você na vida. Passou reto, voltou e se esfregou na sua canela, como quem pede desculpa.', '~{B} chegou depois de você e já acha que o lugar é dele. Vocês dividiram.'],
 pra: ['O cachorro da rua deitou nos seus pés e rosnou para o pombo que quis o seu lugar.'],
 fim: ['A criança foi atrás de {B} até o seu canto, sentou no chão e ficou ali um tempo, olhando mais ou menos para você.'] },
 e: ['{B} dorme do lado do seu lugar. Arrastou a caminha até lá, com os dentes.', 'O bicho da casa escolheu o canto em que você costuma ficar. Ninguém ensinou.'],
 t: ['{N} conta que todo bicho desta casa escolhe o mesmo canto. Já foram três, nenhum conheceu o outro, e o canto é um só.'],
 f: 'Tem bicho novo em casa. Deitou no canto de sempre, sem ninguém ensinar.',
 m: 'conversa com o bicho da casa e espera a resposta', z: '{B} foi com você até a porta, sentou e ficou olhando a rua. Depois voltou e dormiu no meio da sala.', k: 'um canto de que todo bicho gosta', kp: 'um cachorro que só dorme naquele banco' },

 planta: { n: 'Cuidar da planta', ic: '🪴', praca: 'Cuidar do canteiro',
 r: {
 par: ['{N} foi regar, e a terra já estava molhada. Regou mais um pouco, para conversar.'],
 parf: ['{N} tinha jurado deixar aquela planta secar. Ela deu flor. {N} trocou o vaso.'],
 fil: ['{N} achou um broto novo. Tirou foto e ia mandar para você. O dedo parou em cima do seu nome.'],
 cri: ['{N} deu bom-dia para a planta e respondeu por ela, com a sua voz.'],
 pai: ['{N} achou um botão onde não tinha nada. Chamou todo mundo para ver.', '{N} reclamou do preço da luz para a planta. Ela virou uma folha para o outro lado. Você fazia igual.'],
 irm: ['{N} levou uma muda para casa. Disse que era da planta. Era sua.'],
 viz: ['{N} jurava que essa planta tinha morrido na semana passada.', '{N} parou de trazer adubo. “Essa aí se vira”, contou na rua.'],
 nov: ['{N} nunca regou aquela planta. Ela deu flor do mesmo jeito.'],
 col: ['A violeta da janela abriu três flores de uma vez. {N} foi contar na mesa de dominó que era visita.'],
 pra: ['No canteiro pisado nasceu uma flor. Puseram um tijolo de cada lado, para proteger.'],
 tod: ['Penduraram bolinhas de Natal na planta. Na hora da foto, ela se aprumou.'],
 fim: ['A criança contou as folhas em voz alta. Na onze você soprou, e ela teve que começar de novo.', 'A criança plantou um caroço de manga no seu vaso. Você não teve coragem de tirar. Nasceu.'] },
 e: ['A planta passou da altura da janela. Já tem muda dela em três casas da rua.', 'A planta encostou no teto e fez a curva.'],
 t: ['{N} conta que a planta só dá flor no dia do seu aniversário. Ela dá quando quer. Ninguém confere a data, para não estragar.'],
 f: 'A planta passou para a casa do lado pela janela. As duas famílias podam juntas.',
 m: 'dá bom-dia para a planta antes de dar para as pessoas', z: 'Você regou a planta mais uma vez, para garantir a semana.', k: 'uma planta que ninguém consegue matar', kp: 'uma flor entre dois tijolos' }
};

// ==== QUEM ESTÁ EM CASA, a cada ano. 1, 3, 8 e 30
X.ABRE = {
  1: { par: ['A sua caneca continua no escorredor. {N} lava todo dia, mesmo limpa.', '{N} ainda dorme do mesmo lado da cama. O seu está arrumado desde o ano passado.'],
 parf: ['{N} deu as suas roupas, menos a mais feia. Disse que foi distração.'],
 fil: ['{N} veio esvaziar o seu armário. Em três horas, esvaziou uma gaveta.', '{N} trouxe seis caixas para levar as suas coisas. Levou as seis de volta, vazias.', '{N} veio só regar as plantas. Regou, sentou no chão da sala e perdeu a hora.'],
 filf: ['{N} não veio no primeiro mês. Veio hoje, abriu com a chave antiga e ficou em pé na sala.'],
 cri: ['{N} cresceu quatro dedos. Alguém marcou a lápis no batente da porta, como você fazia.'],
 pai: ['{N} arruma as suas coisas todo sábado. Estão sempre arrumadas.'],
 irm: ['{N} ficou com a sua chave. Vem às quintas, abre as janelas e fica até escurecer.'],
 viz: ['{N} vem regar a sua planta às quintas. Ninguém pediu.'], vizb: ['{N} ficou com a sua chave e com {B}. Os dois vêm às quintas. {B} vem na frente.'],
 col: ['A sua cadeira do bingo continua na mesa. {N} marca duas cartelas, a [dele|dela] e a sua. Quinta passada você ganhou.'],
 pra: ['O banco da praça ainda tem o seu desenho. Um cachorro de rua parou, olhou e abanou o rabo.'] },
  3: { par: ['Chove. {N} deixou a janela aberta um dedo, como você gostava, e agora enxuga o chão.', 'Chove. {N} serviu dois cafés, percebeu, e tomou os dois.'],
 parf: ['Chove. {N} achou o seu guarda-chuva, disse que era uma porcaria e saiu com ele.'],
 fil: ['Chove. {N} ligou a TV para ter barulho em casa e acabou gostando da sua novela.', 'Chove. {N} pôs os baldes no lugar certo sem procurar a goteira. São os seus baldes.', 'Chove. {N} fez bolinho de chuva pela sua receita. Onde estava escrito "um tanto", ligou para o seu número.'],
 filf: ['Chove. {N} veio só ver a goteira. Trouxe pijama.'],
 cri: ['Chove e não tem escola. {N} montou uma cabana de lençol e deixou lugar para dois.'],
 pai: ['Chove. {N} ainda compra o biscoito de que só você gostava. Come um por mês, para não acabar.'],
 irm: ['Chove. {N} veio ver a goteira e ficou vendo os álbuns.'],
 viz: ['Chove. {N} correu para fechar as suas janelas. As da própria casa ficaram abertas.'] },
  8: { par: ['{N} aprendeu a fazer o seu arroz. Levou oito anos e ficou quase.', '{N} atende o telefone com a sua frase. Não percebe.'],
 parf: ['{N} conta para todo mundo que vocês nunca brigaram. Conta com detalhes.'],
 fil: ['{N} conversa com as panelas no mesmo tom em que você conversava. Nega.', '{N} abriu a geladeira, esqueceu o que ia pegar e ficou olhando lá dentro. Você fazia igualzinho.'],
 filf: ['{N} pendurou a sua foto na sala. Primeiro no corredor, depois na sala.'],
 cre: ['{N} está do seu tamanho. Passou pela porta e abaixou a cabeça sem precisar, como você.'],
 cri: ['{N} contou na escola que {oV} mora na parede da sala. Quis dizer no retrato. Ou não.'],
 pai: ['{N} já consegue contar uma história sua sem parar no meio.'],
 irm: ['{N} contou a mesma história sua duas vezes hoje. Na segunda, você ganhava a briga.'],
 pra: ['Hoje você saiu de casa e foi até a praça. O seu banco estava livre. Um cachorro de rua parou, olhou e abanou o rabo.'] },
  30: { fil: ['A casa mudou de cor e de sofá. De quem você conhecia, ficou {N}, com os óculos na testa, procurando os óculos.', 'De quem você conhecia, ficou {N}. Conta as suas histórias com você um pouco mais alto a cada ano.', 'Trocaram o piso, a porta e a fechadura. {N} ainda vira a chave duas vezes, como você ensinou.'],
 ninguem: ['Você não conhece mais ninguém aqui. A casa conhece você.'],
 nov: ['{N} não vende a casa por preço nenhum. Diz que ela vem com companhia.'],
 pra: ['Trocaram todos os bancos da praça, menos um. A prefeitura tentou. A praça não deixou.'] }
};
X.CHEGA = 'Chegou gente nova: {N}, {A} e quarenta caixas de mudança. Uma já estava aqui. É a sua, e ninguém teve coragem de abrir.';
X.MORA = '{N} já sabe em que tábua a casa range. Diz que é barulho de gente boa.';
X.NATALN = 'A família de {N} pôs um prato a mais. “É de quem já estava aqui”, explicam.';
X.CONTA = '{N} conta uma história sua. Exagera no final, como você faria.';
X.NATALR = 'Puseram luzinha até no seu banco. {N} conta para quem chega que ele tem dono. “E o dono deixa sentar?” “Se pedir.”';
X.VEIO = { cela: 'Da cela, você não quis trazer nada.', cabine: 'A viagem de volta foi comprida.' };

// a criança que você nunca conheceu
X.MANIA = 'Tem uma criança que ninguém apresentou. Ela {m}. “Puxou a quem?”, perguntam sempre. Ninguém sabe. Você sabe.';
// manias suas das brigas de casal (casal_txt.js) que cabem numa criança: 1 só o primeiro lado, 3 os dois
X.KX = { janela: 3, toalha: 3, feijao: 3, pao: 3, planta: 3, volume: 1, gaveta: 1 };

// ==== IR EMBORA: conforme o sonho que voltava. o a porta aparece · i você vai
X.SAIDA = {
 corredor: { o: 'No fim da sala tem uma porta encostada, com luz embaixo. É a do corredor comprido dos seus sonhos.', i: 'Você empurrou com um dedo.', q: 'A porta dava para {q}.', v: 'O corredor da casa anda mais comprido. Só você repara.', b: 'Abrir a porta' },
 onibus: { o: 'Tem um ônibus parado na sua frente, todo aceso. É o que nunca parava. No letreiro está escrito AQUI.', i: 'Você subiu. O motorista ligou a seta, sem pressa.', q: 'Ele ia para {q}.', v: 'Um ônibus passa devagar na rua, de letreiro apagado. Passa todo dia. Só você repara.', b: 'Subir no ônibus' },
 quarto: { o: 'A porta a mais apareceu na sala, aquela dos seus sonhos. Está encostada, com a luz acesa lá dentro.', i: 'Você limpou os pés e entrou.', q: 'Era {q}.', v: 'Tem uma porta a mais na sala. Ainda está fechada. Só você repara.', b: 'Entrar no quarto a mais' },
 porta: { o: 'A porta da rua está aberta. A tarde entra até o meio da sala.', i: 'Lá fora fazia uma tarde boa. Você não levou casaco.', b: 'Sair para a tarde' },
 praca: { o: 'Do lado do poste tem uma porta aberta, com a luz acesa lá dentro. Ontem não tinha.', i: 'Você levantou, alisou o banco e foi.', q: 'A porta dava para {q}.', b: 'Ir até a porta' }
};
X.TCHAU = 'A criança deu tchau. Perguntaram para quem. “Para <o moço|a moça> da cozinha.”';
X.TCHAUR = 'O cachorro foi junto até a esquina. Depois voltou e deitou no meio do banco.';
X.AMIGO = '{a} tinha guardado lugar para você.';
X.JUNTOS = '{Sc} já estava na porta, esperando. Vocês foram juntos.';
X.FICOU = ['Você ficou. É muita gente para olhar, e a luz da cozinha não acende sozinha.', 'Você ficou no seu lugar. Alguém passou, ajeitou a almofada e apagou a TV.'];
X.FICOUR = 'Você ficou no seu banco. Ainda tem muito fim de tarde pela frente.';

// ==== AS SURPRESAS
X.CADEIRA = 'A cadeira que sobrou no velório veio parar aqui. Ninguém lembra de ter trazido.';
X.OUTRO = '{Sc} continua no mesmo lugar da sala. “Demorou”, disse, e chegou para o lado.';

// ==== NA TELA DE MORTE
X.CARTAO = { chama: 'A luz da sua casa ainda está acesa.', chamar: 'O seu banco na praça ainda está livre.', b: 'Ficar mais um pouco', foi: 'Você ficou mais trinta anos e foi embora com calma.', fica: 'Você ainda está lá.', volta: 'Voltar lá' };

// ==== QUEM CONTINUA A FAMÍLIA: uma linha no começo, uma visita anos depois, uma linha no fim (se foi · se ficou)
X.HER = {
 luz: { n: 'A luz da cozinha voltou a acender sozinha na semana em que {S} morreu. Na sua família, esse interruptor passa de geração em geração.',
 l: 'A luz da cozinha acende sozinha desde que {S} morreu. O eletricista veio duas vezes e cobrou as duas.', t: 'A luz da cozinha',
 x: 'Três da manhã. A luz da cozinha acendeu sozinha outra vez. Só ela, a que {S} deixava acesa para quem chegasse tarde.',
 c: [['Deixar acesa', 'Você voltou a dormir com a porta do quarto aberta. De manhã a luz estava apagada, e a louça, seca.'], ['Dizer boa-noite', 'Você disse boa-noite para uma cozinha vazia. A luz esperou você deitar para apagar.'], ['Chamar outro eletricista', 'Ele testou tudo e guardou a chave de fenda. “Mau contato não tem”, disse. “Contato, tem.”']],
 s: 'A luz da cozinha não acende mais sozinha. Você reparou numa terça e deixou acesa, por via das dúvidas.', f: 'A luz da cozinha acendeu às três da manhã. Você já nem levanta: diz boa-noite da cama.' },
 cafe: { n: 'O cheiro de café às cinco voltou, agora mais fraco. É o café {D}. A cozinha só trocou de turno.',
 l: 'Tem dia em que a casa amanhece com cheiro de café, e ninguém passou. É o café {D}, forte demais.', t: 'Café de ninguém',
 x: 'Cinco da manhã. A casa está com cheiro de café, e a cafeteira está guardada na caixa. É o café {D}: forte demais.',
 c: [['Levantar', 'Você pôs duas xícaras na mesa e bebeu só a sua. O dia começou melhor do que merecia.'], ['Passar um de verdade', 'Ficou mais fraco do que o cheiro. Você anotou: duas colheres a mais.'], ['Perguntar quem foi', 'Ninguém respondeu. Não pareceu falta de educação.']],
 s: 'Faz meses que a casa não amanhece com cheiro de café. Você passou a fazer um bule maior.', f: 'Cheiro de café às cinco, de novo. Você já põe duas xícaras na mesa sem pensar.' },
 chave: { n: 'A chave de casa voltou a sumir, e no vaso não estava: estava no pote de arroz. {Sc} sempre achou o vaso óbvio demais.',
 l: 'A chave de casa sumiu de novo. Estava no vaso da planta, onde {S} escondia tudo.', t: 'Cadê a chave',
 x: 'Você está <atrasado|atrasada>, e a chave sumiu do prego. Você já olhou na bolsa, no sofá e na geladeira. No vaso, onde {S} escondia tudo, ainda não olhou.',
 c: [['Olhar no vaso', 'Estava lá, sem um grão de terra. Você perdeu a hora. A rua que você ia pegar passou a tarde alagada.'], ['Pedir com educação', '“Por favor”, você disse para a sala. Alguma coisa tilintou na cozinha.'], ['Desistir de sair', 'Você inventou uma dor de barriga e ficou em casa. Foi um dia ótimo. A chave apareceu às seis.']],
 s: 'A chave está no prego há um ano inteiro. Você olha no vaso assim mesmo.', f: 'A chave sumiu. Você estendeu a mão e disse “devolve”. Levou três minutos.' },
 controle: { n: 'A TV voltou a mudar de canal sozinha. Desde que {S} entrou na disputa, ninguém termina um programa.',
 l: 'O controle remoto caiu da mesa sozinho, e a TV foi parar no canal que {S} via.', t: 'O canal {D}',
 x: 'O controle escorregou da mesa, e a TV foi parar no canal que {S} via. Você já mudou três vezes. Ele já voltou três.',
 c: [['Ver até o fim', 'Era reprise. Você não lembrava como acabava. Acabava bem.'], ['Negociar', '“Meia hora para cada um”, você propôs. A TV respeitou os trinta minutos.'], ['Tirar a pilha', 'A TV obedeceu. Às onze desligou sozinha, como {S} mandava.']],
 s: 'O controle remoto não cai mais. Você empurrou com o dedo, para ver, e não foi a mesma coisa.', f: 'O controle caiu da mesa na hora da novela. Você perdeu a votação por um a um.' },
 cadeira: { n: 'Agora são dois lugares vazios na sala. O segundo é o {D}. Quando vem visita, alguém busca um banquinho.',
 l: 'O lugar {D} na sala continua vazio. Ninguém combinou nada.', t: 'O lugar {D}',
 x: 'Uma visita ia sentar no lugar {D}. Você abriu a boca antes de decidir o que dizer.',
 c: [['“Aí não”', 'A visita mudou de lugar sem perguntar. Mais tarde jurou que a almofada afundou sozinha.'], ['Deixar sentar', 'A visita ficou até as onze e disse que nunca se sentiu tão ouvida.'], ['Sentar primeiro', 'Você nunca tinha sentado ali. Serviu direitinho.']],
 s: 'Uma criança dormiu no lugar {D}. Ninguém acordou, ninguém pediu licença. Já estava na hora.', f: 'A visita foi avisada antes de entrar: naquele lugar, não. Quem avisa agora é você.' },
 cortina: { n: 'A cortina da sala balança de novo com a janela fechada. Em noite boa, balançam as duas.',
 l: 'A cortina da sala balança com a janela fechada. Costuma ser na hora em que {S} chegava.', t: 'Janela fechada',
 x: 'Não venta há uma semana. A cortina da sala encheu devagar e baixou, como quem respira. A janela está fechada. Você conferiu.',
 c: [['Conferir de novo', 'Fechada. Você puxou uma cadeira e ficou olhando, como quem olha o mar.'], ['Abrir a janela', '“Pode sair, se quiser”, você disse. O vento entrou e achou o lugar ocupado.'], ['Contar o seu dia', 'Na parte chata, a cortina baixou. Voltou na parte boa.']],
 s: 'A cortina da sala parou. Agora, quando mexe, é vento.', f: 'A cortina mexeu com a janela fechada. “Entra, que esfria”, você disse, e reconheceu a frase.' },
 quadro: { n: 'Os quadros da sala entortaram outra vez, agora para o lado contrário. Para {S}, reto era assim.',
 l: 'Você endireitou os quadros da sala antes de dormir. De manhã estavam tortos para o mesmo lado.', t: 'Dois dedos para a esquerda',
 x: 'O retrato {D} amanheceu torto. Você endireitou na segunda, na terça e na quarta. Hoje é quinta.',
 c: [['Endireitar', 'Na sexta estava torto. Virou o jeito de vocês se falarem.'], ['Entortar os outros', 'Agora combina. Quem chega em casa acha que é estilo.'], ['Inclinar a cabeça', 'Desse ângulo, dava para ver que {S} estava segurando o riso.']],
 s: 'Os quadros da sala estão retos há meses. Você entortou um, de saudade.', f: 'Você endireitou os quadros, por obrigação, e foi dormir. Eles sabem o que fazer.' },
 relogio: { n: 'O relógio da sala vivia atrasado. Desde que {S} morreu, adianta quatro minutos. Ninguém levou ao relojoeiro.',
 l: 'O relógio da sala atrasa sete minutos desde que {S} morreu. Trocaram a pilha. Atrasa sete.', t: 'Sete minutos',
 x: 'O relógio que era {D} atrasa sete minutos. O relojoeiro abriu, limpou, fechou e devolveu o dinheiro. “Defeito ele não tem”, disse. “Tem opinião.”',
 c: [['Deixar atrasado', 'Você ganhou sete minutos por dia. Gasta todos no portão, antes de entrar.'], ['Acertar assim mesmo', 'Ele andou certo por um dia, por educação.'], ['Viver no horário dele', 'Você chega sete minutos depois a tudo. É de família.']],
 s: 'O relógio {D} acertou a hora sozinho. Você passou uma semana chegando cedo demais.', f: 'O relógio {D} segue sete minutos atrasado. Você já faz a conta sem perceber.' },
 bicho: { n: 'O cachorro do vizinho entrou, olhou o canto de sempre e deitou no outro. O outro era o canto {D}.',
 l: 'Todo bicho que entra em casa deita no mesmo canto. Era o canto {D}.', t: 'O canto de sempre',
 x: 'O cachorro do vizinho entrou pela porta aberta, atravessou a sala sem olhar para ninguém e deitou no canto em que {S} ficava.',
 c: [['Deixar dormir', 'Dormiu duas horas e foi embora com cara de quem fez visita.'], ['Sentar do lado', 'Vocês três ficaram ali até anoitecer. Você contou três e não corrigiu.'], ['Levar para casa', 'O vizinho pediu desculpa. “Ele só faz isso aí na sua casa.”']],
 s: 'O bicho da vizinha passou reto pelo canto {D} e dormiu no meio da sala. O canto voltou a ser só um canto.', f: 'Outro bicho, mesmo canto. Em casa ninguém comenta mais.' },
 planta: { n: 'Apareceu outra planta do lado da que não morre. É a {D}. Ninguém rega nenhuma das duas.',
 l: 'A planta {D} não morre de jeito nenhum. Você esqueceu de regar duas vezes, sem querer.', t: 'A planta {D}',
 x: 'Você viajou e esqueceu da planta {D}. Na volta, a terra estava molhada, e tinha uma flor. A chave da casa ficou com você o tempo todo.',
 c: [['Agradecer', '“De nada”, disse o silêncio. Ou foi a geladeira.'], ['Tirar uma muda', 'A muda pegou na primeira noite. Você pôs as duas lado a lado, para conversarem.'], ['Procurar goteira', 'Goteira não tinha. Tinha um pano de chão dobrado do jeito que {S} dobrava.']],
 s: 'A planta {D} murchou um pouco. Agora quem tem que regar é você. Você rega.', f: 'A planta {D} chegou ao teto e virou para o lado da cozinha.' }
};
})();
