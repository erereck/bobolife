/* BoboLife — O gibi da sua vida (prefixo gb_): as falas. Uma linha por quadrinho, para dar vontade de escrever mais.
   >tema;chamada da capa;vilão do título                       (tema = o de B.sys.filme.fatos, ou um dos daqui: nasceu, noticia, papel)
   (o vilão pode ter mais de um, com /)
   quadro§legenda§quem:fala§quem:fala§#ONOMATOPEIA§@m=22,v=tv§?condição
   quem: e você · m quem criou · p e q as pessoas do fato · k seu amor · x o figurante do quadro · b o bicho · o voz de fora do quadro · n o narrador, em caixa
   depois de quem: ":" fala · "!" grita · "?" pensa · "~" cochicha
   {o|a} você · [o|a] a pessoa p · <o|a> a pessoa q · «o|a» quem criou · %n seu nome · %P %Q os nomes · %1 %2 o que o fato diz · %N por extenso · %I a idade · %C a cidade · %Y o ano
   condições: cao (cachorro ou gato) · bicho (outro bicho) · mama (a palavra é mamã ou papá) · fala (não é) · crianca, moco, velho (a idade) · m, p, q, k (existe) · so (sem ninguém) */
'use strict';
(function () {
const B = window.B, GB = (B.sys = B.sys || {}).gibi = B.sys.gibi || {};
GB.TEMAS = `
>nasceu;a chegada de %n;o berço
berco§%C, %Y. Nasce %n.§m:Olha! Sorriu pra mim!§b:Foi gás.
berco§%Y. Chega %n, sem manual.§m:Cadê o botão do volume?§b!Buááá!
berco§Primeiro dia de vida. Já tinha visita.§m:Vai ser {doutor|doutora}!§b:Posso abrir o olho antes?
berco§%n estreia em %C. Casa lotada.§m:É a cara da família!§b:Dá tempo de trocar?
>palavra;a primeira palavra;o silêncio
gb_sala§A primeira palavra foi “%1”.§m!Falou «papai|mamãe»! Eu ouvi!§e:%1.§?fala
gb_sala§Primeira palavra: “%1”.§m:Fala de novo, pra câmera!§e:Não trabalho de graça.§?fala
gb_sala§Primeira palavra: “%1”.§m:Grava! Grava!§e:Já falei. Perdeu.
gb_sala§A primeira palavra foi “%1”.§m!Me chamou! Você ouviu? Me chamou!§e:Era fome.§?mama
gb_sala§Primeira palavra: “%1”. Houve lágrimas.§m:Fala de novo!§e:“De novo.”§?mama
>passos;os primeiros passos;o chão
gb_sala§Os primeiros passos.§m:Vem! Vem!§e:E pra parar, como faz?§#PLOFT!
gb_sala§Três passos e um tombo.§e:Gravou?§m:Meu dedo estava na frente.
gb_sala§%n aprendeu a andar. Os copos subiram de prateleira.§m:Cadê a criança?§e:Achei o armário das panelas!§#BLÉM!
>festa1;a festa de 1 ano;o balão
niver§Festa de 1 ano. Tema: %1.§x:{Ele|Ela} está amando!§e:Quem é essa gente?§@m=30,n=1
niver§Um ano de vida, quarenta adultos convidados.§e:Eu não conheço ninguém.§x:Disfarça e olha pro bolo.§@m=45,n=1
niver§Festa de %1. O aniversariante era o menor da sala.§x:Assopra! Assopra!§e:Assopra você, que sabe.§@m=50,n=1
>escola;o primeiro dia de aula;o dever de casa
portao§Primeiro dia de aula.§m:Passa rápido!§e:Quantos dias são?§m:Uns três mil.§@m=30
portao§Primeiro dia de aula. Alguém chorou no portão.§e:Pode ir, «pai|mãe». Eu fico bem.§m!Buááá!
portao§Escola, dia 1.§e:Já sei ler?§m:Ainda não.§e:Então não adiantou nada.§@m=40
>papel;a família inteira num papel;o giz vermelho
gb_papel§A família, por %n, %I anos.§o:Quem é esse de três pernas?§e:É o vovô de bengala.§?avo
gb_papel§A família, por %n, %I anos.§o:Por que eu estou menor que a casa?§e:Porque você está longe.
gb_papel§Obra de %n, %I anos. Giz sobre a mesa boa.§o:Cadê o meu pescoço?§e:Acabou o giz.
gb_papel§A família, por %n, %I anos.§o:De quem é esse cachorro?§e:Ainda de ninguém. É um pedido.§?sempet
gb_papel§Obra de %n, %I anos.§o:Por que a mamãe tem oito braços?§e:Eu desenhei os que eu vi.§?mamae
gb_papel§Retrato da família. Ninguém posou.§o:Eu não tenho esse cabelo!§e:Tem sim. De manhã.
gb_papel§A família, por %n, %I anos.§o:Está todo mundo sorrindo!§e:Eu desenhei antes do jantar.
gb_papel§Obra de %n, %I anos. Tinta na parede da sala.§o:Isso sai com água?§e:Eu usei a que não sai.
>bici;a bicicleta sem rodinhas;as rodinhas
bici§Sem rodinhas pela primeira vez.§m:Não soltei, não!§e:«Pai|Mãe», a sua voz está longe.§#ZUUUM!
bici§O dia da bicicleta.§m!Freia!§e:Ninguém me falou de freio!§#ZUUUM!
>sonho;o grande sonho;o despertador/a preguiça
gb_sala§O grande sonho: %1.§e:Já decidi: vou %1!§m:Começa arrumando a cama.
gb_sala§O grande sonho: %1.§m:E o plano B?§e:É o plano A, mais devagar.
gb_sala§%n anunciou o futuro na sala.§e:Vou %1!§m:Antes ou depois do banho?
gb_sala§O grande sonho: %1.§e:Vou %1!§m:Que lindo. E a louça?
>sonho_ok;o sonho que deu certo;o impossível
gb_sala§E conseguiu mesmo: %1.§e:Eu falei! Eu falei!§o:E a louça?§#TCHARAM!
gb_jornal§Conseguiu: %1.§e:E agora, o que se faz?§o:Agora começa a parte difícil: contar pra todo mundo.
>rival;o começo de uma grande inimizade;%P
sala§%P vira rival. Motivo: %2.§p:Isso não vai ficar assim.§e:Não mesmo. Vai ficar pior.§@m=20
sala§Nasce uma rivalidade. Tudo por causa %D %2.§p:Eu vi primeiro!§e:Eu vi com mais vontade!§@m=22
>rival_lado;a trégua do século;%P
gb_sala§Muitos anos depois, %n ouviu o lado de %P.§p:Fui eu que comecei.§e:Eu sei. Eu também.
>rival_morre;;%P
velorio§%P, rival de uma vida inteira, se foi.§e:E agora eu discuto com quem?
>turma;a turma mais séria do bairro;o recreio
turma§Nasce a turma “%1”.§p:Um por todos!§q:Todos por um!§e:E o lanche?
turma§Fundada a turma “%1”. Quem deu o nome?§p:Fui eu.§q:Fui eu!§e:Foi sorteio.
>turma_anos;o reencontro da turma;o tempo
turma§%N anos da turma “%2”.§p:Ninguém mudou nada!§e:E você é…?§@dentro=1
turma§%N anos da turma “%2”.§p:Vamos marcar mais vezes!§q:Vamos!§e:Até daqui a %N anos.§@dentro=1
>turma_fim;;o tempo
gb_sala§%n, {último|última} da turma “%1”.§e:Ganhei. Não era pra ganhar.§@m=18
>praca;a turma do banco da praça;o dominó
turma§Uma turma nova, no banco da praça.§p:No meu tempo…§q:O seu tempo é o meu.§e:E que horas são nele?
turma§Reunião na praça. Pauta: nada.§p:Vai chover.§q:Não vai.§e:Já está.
>capsula;o segredo enterrado;a minhoca
gb_buraco§Enterraram uma cápsula do tempo.§p:O que você pôs?§e:O meu sanduíche.§@v=fecha§?p
gb_buraco§Enterraram uma cápsula do tempo.§e:Agora é só esperar quarenta anos.§o:O jantar está na mesa!§@v=fecha
>capsula_abre;o que tinha na lata;a minhoca
gb_buraco§%N anos depois, abriram a cápsula.§e:O sanduíche ainda está aqui!§p:Ele me deu bom-dia.§@v=abre§?p
gb_buraco§%N anos depois, abriram a cápsula.§e:Um bilhete meu: “não abra”.§@v=abre
>vidente;a bola de cristal;o destino
gb_vidente§%n quis saber do futuro.§x:Vejo muito dinheiro!§e:Meu?§x:Meu.
gb_vidente§%n foi ver o futuro.§x:Vejo uma longa espera.§e:Quando?§x:Senta.
>time;o título do %1;o apito
gb_sala§%1 campeão!§m:Eu sempre acreditei!§e:Você desligou no intervalo.§#GOOOL!§@v=tv,m=90§?m
gb_sala§%1 campeão!§e:Foi a minha meia da sorte.§o:Então pode lavar?§e!Nunca!§#GOOOL!§@v=tv,m=90
>timecai;a queda do %1;a segunda divisão
gb_sala§%1 caiu para a segunda divisão.§o:Foi só um jogo.§e:Foram trinta e oito.§@v=tv,m=16
gb_sala§%1 caiu para a segunda divisão.§e:Eu nem gosto de futebol.§o:Desde quando?§e:Desde hoje.§@v=tv,m=12
>animal;a chegada de %P;%P
pet§%P entra para a família.§e:Seu nome vai ser %P!§b:Eu já tinha nome.§?cao
pet§%n escolheu %P. Ou o contrário.§e:Regra número um: nada de sofá.§b:E você, vai sentar onde?§?cao
pet§%P entra para a família.§e:Você vai dormir lá fora.§b:Combinado. E você?§?cao
pet§%P entra para a família.§e:[Ele|Ela] faz o quê?§b:E você, faz o quê?§?bicho
pet§%P mudou de casa.§b:Serve. Vou levar {este|esta}.§e:Acho que gostou de mim!
>animal0;%P, que chegou primeiro;%P
gb_papel§%n desenhou %P primeiro. Depois, o resto.§o:E eu, estou onde?§e:Atrás do cachorro.§?cachorro
>bichovelho;%P e o sofá;o sofá
gb_sala§%P e %n, {velhos|velhas} de casa.§b:Você ronca.§e:Você também.§?cao
gb_sala§%P e %n, uma tarde inteira.§e:Quer sair?§b:Já saímos em março.§?cao
>pet_morre;;a saudade
gb_sala§%P foi embora numa tarde quieta.§e:Guardei a bolinha.§@m=12§?cao
gb_sala§%P foi embora numa tarde quieta.§e:Ainda abro a porta devagar.§@m=12
>mae;;a saudade
velorio§%P, a mãe de %n, se foi.§e:Eu comi direitinho, mãe.
velorio§%P, a mãe de %n, se foi.§e:Levei o casaco, mãe.
>pai;;a saudade
velorio§%P, o pai de %n, se foi.§e:Apaguei a luz da sala, pai.
velorio§%P, o pai de %n, se foi.§e:Ainda escuto a sua chave na porta.
>avo;;a saudade
velorio§[O avô|A avó] %P se foi.§e:Anotei a receita. Faltou a sua mão.§?moco
velorio§[O avô|A avó] %P se foi.§e:Quem vai me dar bala escondido?§?crianca
>irmao;;a saudade
velorio§%P, [irmão|irmã] de %n, se foi.§e:Agora o controle é só meu. Eu não queria.
>amigo_morre;;a saudade
velorio§%P, da turma, foi primeiro.§e:Você ainda me deve um almoço.
>viuvo;;a saudade
velorio§%P foi na frente.§e:Deixou a luz acesa. Não vou apagar.
velorio§%P foi na frente.§e:O seu lado da cama continua seu.
>colegio;o último sinal da escola;a recuperação
formatura§Fim da escola.§m:E agora, vai fazer o quê?§e:Dormir.
formatura§Acabou a escola.§e:Nunca mais eu estudo!§m:A faculdade começa segunda.
formatura§Fim da escola. Discurso, beca, calor.§m:Que orgulho!§e:Já posso esquecer a fórmula?
>formou;o diploma;a tese
formatura§Diploma de %1.§m:E isso dá dinheiro?§e:Dá orgulho.§m:O mercado aceita?§?m
formatura§Formou-se em %1.§e:Agora eu entendo tudo de %1!§o:Então conserta a impressora.
formatura§Diploma de %1. Pesa duzentos gramas.§e:Anos pra caber num canudo.§o:Na parede fica maior!
>baile;o baile;o sapato
valsa§Baile de formatura.§p:Você sabe dançar?§e:Sei sentar.
valsa§Baile de formatura.§x:Pisou no meu pé.§e:Qual deles?
>enem;a prova;a letra c
prova§Dia de prova.§e:A resposta é a C.§o:A pergunta é o seu nome.§@m=60
>emprego;o primeiro emprego;a segunda-feira/o crachá
trabalho§Primeiro emprego: %1.§x:O café é liberado!§e:E o salário?§x:O café é liberado.
trabalho§Primeiro emprego: %1.§e:Onde é a sala de descanso?§x:Você está nela.
trabalho§Contratad{o|a} como %1.§x:Tem experiência?§e:Tenho fome.§x:Começa amanhã.
trabalho§Primeiro emprego: %1.§x:Aqui somos uma família.§e:Ih.§@m=30
>promovido;a promoção;a segunda-feira
trabalho§Promoção! Agora é %1.§x:A sala nova tem janela!§e:E abre?§x:Não exagera.§@promo=1
trabalho§Promoção! Agora é %1.§x:Mais responsabilidade!§e:E mais dinheiro?§x:Mais responsabilidade!§@promo=1
>negocio;o negócio próprio;o troco
trabalho§Abriu o próprio negócio: %1.§x:Tem troco pra cem?§e:Você é o primeiro cliente.§x:Isso é um não?§@balcao=1
trabalho§Inauguração de %1.§e:Pode entrar!§x:Só estou olhando.§e:Já é alguma coisa!§@balcao=1
>loja_anos;%N anos de balcão;o troco
trabalho§%1 faz %N anos.§x:Eu venho desde o primeiro dia!§e:E comprou o quê?§x:Eu gosto do ventilador.§@balcao=1
>canal;o canal com três inscritos;o botão de pular
gb_sala§Criou o canal “%1”.§e:Já tem três inscritos!§m:Eu sou os três.§@v=cel,m=90§?m
gb_sala§Criou o canal “%1”.§e:Oi, gente! Tudo bem?§o:Você está de costas.§@v=cel,m=88
>viral;um milhão de olhos;os comentários
gb_sala§Viralizou.§e:Um milhão de pessoas me viram!§o:De pijama.§@v=cel,m=30
>namoro;o encontro com %P;a timidez
beijo§%n e %P, capítulo um.§p:Você está de olho aberto?§e:Como é que você sabe?§?adulto
bilhete§%n e %P, capítulo um.§e:Oi. Tchau. Digo: oi.§p:Isto é uma lista de mercado.§?moco
bilhete§%n conhece %P.§e:É um poema.§p:Está escrito “arroz, sabão e pilha”.§?moco
beijo§%n conhece %P.§p:Aqueles pombos estão olhando.§e:Deixa. Eles pagam meia.§?adulto
>noivo;o pedido;o joelho
pedido§O grande pedido.§e:Casa comigo?§p:Caso!§e:Ótimo. Me ajuda a levantar.§@eu=1
pedido§O grande pedido.§e:Casa comigo?§p:Só se for logo. A comida esfria.§@eu=1
>casamento;o casamento;a lista de convidados/o sapato apertado/a música lenta
casamento§%n e %P, o grande dia.§x:Alguém tem algo contra?§o:Tem coxinha?
casamento§%n e %P, o grande dia.§p:Você está chorando?§e:É o sapato.
casamento§%n e %P disseram sim.§e:Eu ensaiei três dias.§p:É uma palavra só.
casamento§O casamento de %n e %P.§x:Na saúde e na doença?§e:E na montagem de móvel?§p:Aí a gente conversa.
>casamento2;o casamento, segunda temporada;a lista de convidados
casamento§Casamento, segunda temporada.§x:De novo por aqui?§e:Guardei {o terno|o vestido}.
>casamento_real;o casamento na realeza;o protocolo
casamento§%n entra para a realeza.§e:Quantos garfos são?§p:Onze. Segue o meu olhar.
>prata;%N anos juntos;o cobertor
bodas§%N anos de casados.§p:Lembra do nosso primeiro encontro?§e:Lembro. Chovia.§p:Fazia sol.
bodas§%N anos de casados.§p:Qual é o segredo?§e:Eu escuto com um ouvido só.§p:O quê?
>casal;%n, %P e a janta;a janta
gb_sala§%n e %P, uma terça qualquer.§p:O que você quer jantar?§e:Tanto faz.§p:Tanto faz acabou ontem.
gb_sala§%n e %P, vinte minutos escolhendo o filme.§e:Este?§p:Já vimos.§e:Eu dormi.§p:Eu também.§@v=tv
>separa;a divisão dos bens;a mudança
mudanca§%n e %P, cada um para o seu lado.§e:Fica com o sofá.§p:Fica você. Ele range.§@dentro=1,m=30
>filho;a chegada de %P;o sono/a fralda/o manual que não veio
berco§Chega %P.§e:Oi. Eu sou {novo|nova} nisso.§b:Eu também.
berco§Nasce %P. A casa nunca mais foi a mesma.§q:Já dormiu?§e:Quem, eu?
berco§Chega %P.§q:Tem o seu nariz.§e:Devolve. Eu ainda uso.
berco§Chega %P.§e:E agora, o que a gente faz?§q:Achei que você soubesse.
>adota;a chegada de %P;o sono
gb_sala§%P chega em casa.§p:Esta é a minha casa?§e:É. E o sofá também é seu.§@m=90
>filhos;a casa cheia;o silêncio suspeito
gb_sala§Casa cheia: %V.§e:Quem quebrou o vaso?§p:Foi o vento.§q:O vento correu pro quarto.§@m=30
gb_sala§Casa cheia: %V.§e:Que silêncio é esse?§p:Nada!§q:Nada mesmo!§@m=24
>almoco;o almoço de domingo;o último pedaço
churrasco§Domingo, família inteira.§x:Quer mais um pedaço?§e:Não aguento mais nad…§x:Já pus.
churrasco§Domingo, família inteira.§e:Tá quase pronto!§x:Você falou isso ao meio-dia.
>neto;%P, geração nova;o controle remoto
netos§%P visita {o vô|a vó}.§p:Você nasceu em que século?§e:Come o biscoito.
netos§%P visita {o vô|a vó}.§p:Conta uma história?§e:Era uma vez um boleto.§p:Essa eu já conheço.
netos§%P visita {o vô|a vó}.§p:No seu tempo tinha internet?§e:Tinha. Era a vizinha.
>saiu;o dia da mudança;o pote de feijão
mudanca§Saiu da casa da família.§m:Leva um pote de feijão.§e:«Pai|Mãe», é ali na esquina.§m:Leva dois.§?m
mudanca§Saiu de casa.§e:Só uma caixinha!§o:Cabe no elevador?§e:Tem elevador?
>casa;a casa própria;as parcelas
chave§Comprou a casa.§e:É tudo nosso!§p:Faltam trezentas parcelas.§?p
chave§Comprou a casa.§e:É tudo meu!§o:Faltam trezentas parcelas!
>quitou;a última parcela;as parcelas
chave§Quitou a casa.§e:Cada tijolo é meu!§o:Caiu um!§#PLOC!
>chaves;a entrega das chaves;a maçaneta
chave§As chaves mudaram de mão.§e:A porta emperra. É só levantar.§o:E a janela?§e:A janela é ela que escolhe.
>despejo;o dia da mudança;o aluguel
demissao§Despejad{o|a}.§e:Olhando assim, eu tinha pouca coisa.§@m=20
>mudacid;a mudança para %1;o caminhão
mudanca§De mudança para %1.§o:Levou tudo?§e:Tudo! Menos a chave.
mudanca§De mudança para %1.§o:O que tem na caixa?§e:Vou descobrir daqui a dois anos.
>muda;a vida em outro país;o dicionário
aeroporto§%n foi morar %1.§p:Você fala a língua de lá?§e:Sei pedir pão.§p:E agradecer?§e:Lição dois.§?p
aeroporto§%n foi morar %1.§e:Sete casacos e um feijão.§o:Senhor{|a}, o feijão fica.
>volta;a volta para casa;a mala
aeroporto§%N anos depois, de volta.§e:Está tudo igual!§o:A senha do wi-fi mudou.
>jogafora;o embarque;a mala
aeroporto§%n foi jogar no %1.§e:Levo a chuteira e a saudade.§o:Só um volume, por favor.
>viaja;a viagem;o excesso de bagagem
aeroporto§Enfim, férias.§p:Você fechou o gás?§e:Que gás?§?p
aeroporto§Enfim, férias.§e:Tudo certo. Mala, passagem…§o:Isso é a mala do vizinho.
>peneira;a peneira;o técnico
gol§Passou na peneira do %1.§e:Eu passei!§o:Você passou. A bola, não.§#FIIIU!
>estreia;o primeiro jogo;o impedimento
gol§Estreia no %1.§e!Gol!§o:Foi impedimento!§e:Deixa eu ser feliz!§#FIIIU!
>titulo;a taça;o impedimento
gol§%1: é campe{ão|ã}!§e:«Pai|Mãe», é pra você!§m:Põe um agasalho!§#GOOOL!§?m
gol§%1: é campe{ão|ã}!§e:Eu nem vi a bola entrar!§o:Nem o goleiro!§#GOOOL!
gol§%1: é campe{ão|ã}!§e:Quem tem a taça?§o:Estava com você!§#GOOOL!
>selecao;a convocação;os duzentos milhões de técnicos
gol§Convocad{o|a} para a Seleção.§o:Eu não convocava.§e:«Pai|Mãe»?!§?m
gol§Convocad{o|a} para a Seleção.§e:É comigo?§o:Duzentos milhões de técnicos querem saber.
>mundial;a taça do mundo;o mundo inteiro
gol§Campe{ão|ã} do mundo!§e:Eu pago o churrasco!§o:Pro mundo todo?§#GOOOL!
>pendurou;a última partida;o joelho
gb_sala§Pendurou as chuteiras.§e:A decisão foi do joelho.§o:Ele estalou que sim.§@v=tv,m=40
>premio;o prêmio;o discurso
estreia§Noite de prêmio.§e:Eu queria agradecer a…§o!Tempo!
estreia§Noite de prêmio.§e:É pesado!§o:É o peso da porta. Entra logo.
>ouro;a medalha;o pódio
estreia§Medalha olímpica!§e:É ouro mesmo?§o:Não morde!§e:Já mordi.§#CREC!
>banda;a estreia da banda;o vizinho
palco§Nasce o grupo %1.§o:Toca outra!§e:A gente só tem uma.
palco§Primeiro show: %1.§e:Boa noite, %C!§o:Aqui é a cidade do lado!
>fimbanda;;o vizinho
turma§Fim do grupo %1.§e:Diferenças artísticas.§p:Você comeu o meu lanche.§@dentro=1,m=20
>hit;a música que grudou;o refrão
palco§“%1” toca em todo lugar.§o:Toca a nova!§e:Qual?§o:A velha!
palco§“%1” não sai da cabeça.§e:Agora vocês!§o:A gente só sabe o lá-lá-lá!
>turne;a turnê;o ônibus
palco§Turnê. Doze cidades em doze dias.§e:Boa noite…§o:Olha no papelzinho!§e:…gente!
>shownulo;o show para ninguém;o silêncio da plateia
gb_palquinho§Show para ninguém. Fez inteiro.§e:Vocês são demais!§x:Eu vim trocar a lâmpada.
>hupalco;a primeira piada;o silêncio da plateia
gb_palquinho§Primeira vez no microfone.§e:Por que a galinha atravessou a rua?§x:Moç{o|a}, eu vim trocar a lâmpada.
>huespecial;o show inteiro;a piada do tio
palco§Gravou “%1”.§e:Aí a minha mãe falou…§m:Eu estou aqui!§?m
palco§Gravou “%1”.§e:Essa é baseada em fatos reais!§o:Eu não autorizei!
>ator;a estreia;o papel de árvore
estreia§Estreia de “%1”.§p:Qual era o seu papel?§e:O braço que abre a porta.§?p
estreia§Estreia de “%1”.§o:Eu não te vi no filme!§e:Eu era o braço que abre a porta.
>estrela;o tapete vermelho;os fotógrafos
estreia§Estrela de “%1”.§o:Uma foto!§e:Desse lado, não.§o:Qual lado?§e:O de fora.
>tvprog;o programa de televisão;o intervalo
gb_sala§Estreia do programa “%1”.§e:Estou ótim{o|a}!§o:Você está falando com a tela.§@v=tv
>desfila;o desfile;a fantasia
folia§Desfilou no Carnaval, %1.§e:Eu não sei sambar!§x:Levanta o braço e sorri!
folia§Desfilou no Carnaval, %1.§x:Cadê o resto da fantasia?§e:Era isso tudo?
>campeacarnaval;o título no samba;a fantasia
folia§%1 é campeã!§e:Não sinto as pernas!§x:Isso é a fantasia.
>enredo;a escola de samba;o carro alegórico
folia§Virou enredo de escola de samba.§e:Mas eu nunca fiz isso!§x:Rimou. Fica.
>eleito;a eleição;o microfone aberto
posse§Eleit{o|a} %1.§e:Prometo não prometer!§o:Promete?
posse§Eleit{o|a} %1.§e:A primeira medida será…§o:Discurso trocado!§e:…um bolo de cenoura.
>presidente;a posse;o microfone aberto
posse§Presidente da República.§e:Onde fica o banheiro?§o:Isso precisa de votação.
>perdeeleicao;a eleição;as urnas
posse§Perdeu a eleição.§e:Quantos votos?§o:Contando com o seu?§@m=16
>astronauta;o foguete;a gravidade
gb_lua§Formou-se astronauta.§e:Dá pra ver a minha casa!§o:Deixou a luz acesa.§@v=orbita
>orbita;a vista lá de cima;a gravidade
gb_lua§Foi ao espaço.§e:Dá pra ver a minha casa!§o:Deixou a luz acesa.§@v=orbita
>lua;o passeio na Lua;a gravidade
gb_lua§Pisou na Lua.§e:Um pequeno passo…§o:Limpa o pé antes de entrar!§@v=lua
>marte;a ida a Marte;a gravidade
gb_lua§Pisou em Marte.§e:Não tem ninguém aqui!§b~Não tem, não.§@v=marte
>voltamarte;a volta de Marte;a gravidade
aeroporto§Voltou de Marte.§o:E trouxe o quê?§e:Poeira.§o:Aqui tem!
>circo;a fuga com o circo;a gravidade
gb_lona§Foi embora com o circo.§e:Eu faço o quê?§x:O palhaço triste saiu.§e:E você?§x:Eu sou o alegre.§@m=50
gb_lona§Foi embora com o circo.§x:Sabe fazer malabarismo?§e:Eu pago aluguel.§x:Contratad{o|a}.
>circodono;o circo da família;a lona furada
gb_lona§Don{o|a} do %1.§e:Respeitável público!§x:Os dois já estão sentados.§@dono=1
>circocartaz;o maior nome do cartaz;a lona furada
gb_lona§O maior nome do cartaz: %1.§e:Meu nome está errado!§x:Mas está enorme!§@dono=1
>preso;a noite na cadeia;a porta trancada
gb_cela§Pres{o|a} por %1.§e:Eu posso explicar!§x:Todo mundo aqui pode.
gb_cela§Pres{o|a} por %1.§x:Fica com a cama de cima.§e:Tem vista?§x:Tem teto.
>solto;a volta para casa;a porta trancada
gb_cela§A saída.§p:Vamos pra casa?§e:Deixa que eu abro a porta.§@v=sai§?p
gb_cela§A saída.§e:Primeira coisa que eu vou fazer: abrir uma porta.§@v=sai
>inocente;a verdade, enfim;a porta trancada
gb_cela§Provou a própria inocência.§e:Eu falei que era inocente!§o:Todo mundo fala!§e:Eu falei primeiro!§@v=sai
>fuga;a fuga;a sirene
gb_cela§Fugiu da prisão.§e:Liberdade!§o:Esqueceu o chinelo!§#UÓÓÓN!§@v=sai
>banco;o assalto;a senha da fila
gb_guiche§%n foi assaltar um banco.§e:Isto é um assalto!§x:Tem que pegar senha.§@placa=SENHA 412,m=16
>mafia;a oferta irrecusável;o chefão
gb_estranho§Entrou para a máfia.§e:Tem vale-refeição?§o:Aqui não se faz pergunta.§e:Entendi. Tem?§@v=lupa
>loteria;o bilhete premiado;os primos
gb_guiche§Ganhou na loteria.§e:Não vou contar pra ninguém.§o!Prim{o|a}!§@v=premio,placa=PRÊMIOS,m=92
>heranca;a herança;os primos
gb_guiche§Recebeu uma herança.§x:Assine aqui.§o!Prim{o|a}!§e:Eu não tenho primo.§@v=premio,placa=HERANÇAS
>fortuna;a fortuna;o troco
gb_guiche§Ficou ric{o|a}.§x:Mais alguma coisa?§e:Tem desconto à vista?§@v=premio,placa=CAIXA,m=80
>dividas;os boletos;os boletos
gb_guiche§A época das contas.§x:São trinta e dois boletos.§e:Embrulha pra presente?§@v=contas,placa=PAGAMENTOS,m=30
gb_guiche§A época das contas.§e:Quero falar com o gerente.§x:Ele também está devendo.§@v=contas,placa=PAGAMENTOS,m=24
>patenteou;a invenção;a tomada
gb_invento§%n inventou %1.§x:E serve pra quê?§e:Essa parte eu ainda não inventei.§#POF!
gb_invento§%n inventou %1.§x:Está saindo fumaça.§e:É o modo econômico.§#POF!
>estranho;um caso sem explicação;o inexplicável/a própria versão
gb_estranho§Noite esquisita: %G.§e:Ninguém vai acreditar.§n:Nem o desenhista.
gb_estranho§Aconteceu mesmo: %G.§e:Eu vi! Eu vi!§o:Vai dormir, %n.
>misterio;um mistério resolvido;o mistério
gb_estranho§%n descobriu a verdade sobre %1.§e:Não posso contar.§o:Conta!§e:É decepcionante.§@v=lupa,m=55
>misterio_eu;um mistério resolvido;o culpado
gb_estranho§%n investigou, investigou…§e:As pegadas vão até…§o:Até?§e:…o meu sapato.§@v=lupa
>livro;o livro;a página em branco
gb_sala§Publicou o livro “%1”.§k:Li tudo numa noite!§e:E gostou?§k:Da capa.§?k
gb_sala§Publicou o livro “%1”.§o:É grosso, hein?§e:Obrigad{o|a}!§o:Firmou a minha mesa.
>receita;a receita da família;o ponto certo
vovo§A receita da família.§x:Põe farinha até dar o ponto.§e:Que ponto?§x:O certo.
>arvore;a muda de jabuticaba;a pressa
gb_buraco§%n e %P plantaram uma jabuticabeira.§e:Quando dá fruta?§p:Daqui a uns quinze anos.§e:Eu espero aqui.§@v=muda
>arvore_fruta;a primeira jabuticaba;a pressa
gb_buraco§A jabuticabeira deu fruta.§e:Eu falei que esperava.§@v=arvore
>aposenta;a aposentadoria;o despertador
aposenta§Aposentadoria, dia 1.§e:Livre!§k:Já que você está aí parad{o|a}…§?k
aposenta§Aposentadoria, dia 1.§e:Que dia é hoje?§o:Terça!§e:Que delícia.
>sitio;o sítio;o galo
aposenta§Comprou um sítio.§e:Ar puro, silêncio, paz…§#COCORICÓ!
>cura;a volta por cima;o avental aberto
hospital§Venceu a doença.§x:Como você está?§e:Com fome.§x:Está curad{o|a}.§@eu=1,m=70
>meioirmao;um parente novo;a árvore genealógica
gb_sala§[Um meio-irmão|Uma meia-irmã]: %P.§p:Você também dorme de meia?§e:Bem-vind[o|a] à família.
>trono;a coroa;o protocolo
posse§Coroad{o|a}.§e:Agora eu mando em tudo!§o:Então manda o lixo pra fora.§@h=crown,f=royal
>surpresa;a festa surpresa;as velinhas
niver§Festa surpresa de %N anos.§x!Surpresa!§e:Eu soube na terça.
niver§Festa surpresa de %N anos.§x!Surpresa!§e:Quem são vocês?§x:Família.
>festa;a festa;as velinhas
niver§Festa de %N anos.§x:Faz um pedido!§e:Que ninguém cante.
>noticia;a notícia do dia;a imprensa/a foto do jornal/as más línguas
gb_jornal§Saiu no jornal.§e:Podiam ter escolhido outra foto.
gb_jornal§Primeira página! Faltou notícia.§e:Quero dez.§o:Dez jornais?§e:Dez molduras.
gb_jornal§Deu na primeira página.§o:Escreveram o seu nome certo?§e:Dessa vez, sim.
gb_jornal§Notícia do dia.§e:Isso não foi bem assim.§o:Foi pior?§e:Foi terça.
gb_jornal§Aconteceu. Tem até papel provando.§e:Olha eu aqui!§o:Embaixo do horóscopo?§e:Do lado. É quase a capa.
gb_jornal§A cidade acordou com esta.§o:É verdade isso?§e:Em parte.§o:Qual parte?§e:O meu nome.
gb_jornal§Saiu no jornal de domingo.§e:Vou guardar pros netos.§o:Embrulhei o peixe.§e:E o jornal?
gb_jornal§Uma notícia para recortar.§e:Agora eu sou notícia.§o:Até quando?§e:Até amanhã.
>quintal;um dia de infância;a hora do banho
gb_papel§Obra de %n, %I anos.§o:E esse aqui, quem é?§e:Sou eu, {rico|rica}.
>quieto2;o ano em que não aconteceu nada;a terça-feira
gb_sala§%I anos. Neste ano não aconteceu nada.§e:Nada mesmo?§n:A gente procurou.§@m=40
gb_sala§%I anos. Um ano comum, com doze meses.§n:Faz alguma coisa pro quadrinho!§e:Estou fazendo.§@m=55
gb_sala§%I anos. Acharam a tampa do pote azul.§e:Ponham isso no gibi!§n:Já pusemos.§@m=90
>meia0;a metade do caminho;a terça-feira
gb_sala§%I anos, mais ou menos a metade.§e:O que eu vim fazer na cozinha?§o:Você está na sala.§@m=40
gb_sala§%I anos.§e:Ai.§n:O que foi?§e:Espirrei.§@m=30
>quieto;um dia tranquilo;a terça-feira
gb_sala§%I anos. Um dia inteiro sem emergência.§e:Já posso me mexer?§n:Só mais este quadrinho.§@m=66
gb_sala§%I anos. Tarde calma.§e:Eu tinha uma coisa muito importante pra dizer.§n:E era?§e:Era.§@m=60
`;
// ---------- a piada que volta: aparece em dois quadrinhos pequenos e paga no último ----------
// c quem é · a e b os dois recortes · z o fim de quem se foi (no guichê) · v o fim de quem continua (lendo o gibi)
GB.FIOS = {
  casaco: { a: ['Leva o casaco.', 'Vai esfriar. Leva o casaco.'], b: ['E o casaco?', 'Eu não falei do casaco?'], z: 'p:Eu falei do casaco.§e:Oi, mãe.', v: 'o:Levou o casaco?§e:Mãe, eu estou em casa.' },
  cao: { a: ['Você voltou! Você voltou!'], b: ['Foi só até o portão. Mas voltou!', 'Voltou de novo! Que dia!'], z: 'b!Você voltou!§e:Voltei.', v: 'e:Você aparece em dois quadrinhos.§b:Dois! Dois! Que dia!' },
  gato: { a: ['Que bonito. E a ração?'], b: ['Emocionante. E a ração?', 'Parabéns. A tigela está vazia.'], z: 'b:Demorou. E a ração?§e:Também senti saudade.', v: 'e:O que você achou do gibi?§b:Quentinho. Vou deitar nele.' },
  rival: { a: ['Eu fiz isso primeiro.'], b: ['Eu fiz melhor. E de costas.', 'Grande coisa. Eu fiz duas vezes.'], z: 'p:Cheguei primeiro.§e:Dessa vez, pode ficar.', v: 'o:Eu já li. Ontem.§e:Claro que leu.' },
  tia: { a: ['Como cresceu! Lembra de mim?'], b: ['E os namorados?', 'E o casamento, sai?', 'E os filhos?', 'E o segundo?', 'E os netos?'], z: 'x:E agora, vai fazer o quê?§e:Tia, deixa eu chegar.', v: 'o:E o próximo gibi, sai quando?§e:Tia!' },
  pote: { a: ['Quando der, devolve o meu pote.', 'Não é cobrança. Mas e o meu pote?'], b: ['Sem pressa. Já são só %N anos.', 'Eu passei só pra saber do pote.'], z: 'x:Trouxe o meu pote?§e:Ih.', v: 'o:E o meu pote?§e:Que pote?' },
  placar: { a: ['0'], b: ['0', '1'], z: 'x:Maior tempo sem passar vergonha?§e:Uma terça. Eu estava dormindo.', v: 'e:Hoje eu bato o recorde.§o:Você está de blusa do avesso.' },
  eco: { a: ['Quem está falando?', 'Eu ouço esse narrador desde pequen{o|a}.'], b: ['É a cozinha.', 'Não foi assim. Mas continua.'], la: 'Era uma noite escura e tempestuosa…', lb: 'Enquanto isso, em outro planeta…', z: 'e:Você vem junto?§n:Claro. Alguém tem que contar.', v: 'e:Ei! Eu ainda estou aqui!', lv: 'E assim termina a nossa história.' },
  carteiro: { a: ['Assina aqui.'], b: ['Aqui também.', 'E mais uma. É a última.'], z: 'x:Assina aqui.§e:Até aqui?', v: 'o:Assina aqui.§e:Isso é um gibi!§o:Assina na capa.' },
  pombo: { a: ['Eu vi tudo daqui.', 'Isso não vai prestar.'], b: ['Por um pão, eu conto a verdade.', 'Eu avisei. Ninguém escuta pombo.'], z: 'b:Boa história. Faltou pão.§e:Também achei.', v: 'b:Eu apareço muito pouco.§e:Aparece mais que eu!' }
};
// o fim de quem não teve piada que volta, e o de quem viveu pouco
GB.FIM = ['p:Você demorou!§e:Parei pra viver um pouco.', 'e:Até aqui tem fila?§x:Senha %I, por favor.', 'e:Eu estava no meio de uma coisa.§x:Todo mundo estava.', 'e:Posso ver o segundo quadrinho de novo?§x:Todo mundo pede.', 'e:Com licença. É esta a fila?§x:É. Sempre foi.', 'x:Algum objeto de valor?§e:Uma tampa de pote. Sem o pote.'];
GB.FIMC = ['Edição pequena, de papel bom.', 'Poucas páginas. Lidas muitas vezes.', 'Gibi curtinho. Foi desenhado com todas as cores.'];
GB.VIVO = ['e:O meu cabelo não é assim.§n:Reclame com o desenhista.', 'e:Cadê o quadrinho em que eu durmo?§n:Cortamos. Eram trinta páginas.', 'p:Por que eu só apareço uma vez?§e:Fala com o desenhista.', 'e:Tudo mentira. Quero dez.', 'e:E no próximo número, o que acontece?§n:Você é que escreve.'];
GB.CARTAS = ['Não foi assim.', 'Eu não falei isso. Falei pior.', 'Comprei três. Um para cada gaveta.', 'Cadê eu?', 'No quadrinho dois, quem tinha razão era eu.', 'Achei curto. A história, não eu.', 'Li no ônibus e passei do ponto.', 'Faltou contar a do pudim.', 'Chorei na propaganda.', 'O desenhista nunca viu a nossa sala.', 'Emprestei e não voltou. Mandem outro.', 'Vou processar. Assim que acabar de rir.', 'Quero o meu cachê.', 'Meu nome saiu certo. Já é alguma coisa.', 'Li de trás para a frente. Acaba bem.'];
GB.CARTASC = ['Guardei na gaveta de cima.', 'É o meu preferido.', 'Li baixinho.', 'Colei na geladeira.', 'Sei de cor.'];
GB.VILC = ['e o giz vermelho', 'e os sapatos de luzinha', 'e a caixa de lápis'];
GB.PAPELC = ['ESPAÇO PARA DESENHAR', 'Pode usar o verso também.'];
GB.CARTAB = ['Mastiguei. Muito bom.', 'Gostei mais da caixa.', 'Dormi em cima. Recomendo.'];
GB.CARTA0 = [['Sou assinante há anos e nunca recebi.', 'Leitor nº 12'], ['Achei que era cardápio.', 'Leitora nº 3'], ['Peço que parem de me mandar isto.', 'Leitor nº 1']];
GB.ANUNCIOS = [['MÁQUINA DO TEMPO', 'Seminova. Comprada na semana que vem.'], ['CURSO DE MEMÓRIA', 'Você já pagou. Não lembra?'], ['CURSO DE PACIÊNCIA', 'Turmas em breve.'], ['REMÉDIO PARA SOLUÇO', 'BU!'], ['ÓCULOS DE RAIO X', 'Veja através da janela! Exige janela.'], ['FORMIGAS DE ESTIMAÇÃO', 'Já estão na sua cozinha. Só falta pagar.'], ['PERDEU-SE UMA TAMPA', 'De pote. Azul. Recompensa: o pote.'], ['APRENDA A ASSOBIAR', 'Em doze fitas. Não assobie durante as fitas.'], ['DETETIVE PARTICULAR', 'O controle está embaixo de você. São R$ 80.'], ['COLA TUDO', 'Menos este anúncio, que caiu duas vezes.'], ['GUARDA-CHUVA INVISÍVEL', 'Molha igual, mas ninguém vê.'], ['RELÓGIO PARADO', 'Certo duas vezes por dia, com garantia.'], ['TAPETE VOADOR', 'Não aceitamos devolução. Ele não volta.'], ['PAPAGAIO À VENDA', 'Fala três línguas. Ninguém sabe quais.'], ['TROCO ENCICLOPÉDIA', 'Motivo: a minha neta já sabe tudo.'], ['ESCADA PARA BAIXO', 'Vendemos também a de subir. É a mesma.'], ['ESPAÇO PARA ALUGAR', 'Este aqui. Está ocupado pelo anúncio.'], ['SOFÁ COM HISTÓRIA', 'A história não sai com água.'], ['PEDRA ANTIGA', 'Do tempo em que era pedra nova.'], ['VENTRÍLOQUO', 'Procura boneco. Boneco procura ventríloquo.'], ['MAPA DO TESOURO', 'Só o mapa. O tesouro já fomos buscar.'], ['BINÓCULO', 'Vê-se daqui que você quer um.']];
GB.PRECO = ['R$ 2,00 ou um pão de queijo', 'Grátis, e mesmo assim caro', 'Uma figurinha repetida', 'R$ 3,50, com o troco em bala', 'Vale dois abraços'];
GB.ANTES = ['A ESPANTOSA HISTÓRIA DE', 'AS TRAPALHADAS DE', 'AS GRANDES CONFUSÕES DE', 'A INCRÍVEL VIDA DE', 'MAIS UMA DE'];
})();
