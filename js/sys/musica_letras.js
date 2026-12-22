/* BoboLife — o caderno de letras: assuntos, títulos e estrofes que o jogador pode compor (usado por js/sys/musica.js).
   Todas as letras são próprias. Cada linha: [clima, 'Título|Outro título', 'verso 1/verso 2/verso 3/verso 4', opções].
   clima: C chorar · D dançar · J cantar junto · R mandar recado
   {N} nome da pessoa · {C} cidade · {m|f} pelo gênero da pessoa · <m|f> pelo seu gênero · [a|b] variação sorteada pela semente da faixa
   A posição na lista é a identidade da letra nos saves: só acrescente no FIM de cada assunto, nunca reordene. */
'use strict';
(function () {
const B = window.B;
if (!B) return;
B.sys = B.sys || {};
const ML = B.sys.musicaLetras = {};

ML.T = {
// ---------- amor que acabou ----------
ex: [
  ['C', 'Chinelo na Porta|Tamanho Quarenta', 'Você deixou o chinelo na porta/E levou o resto da vida/Eu tropeço nele, e não importa/É a última coisa esquecida'],
  ['C', 'O Canto da Cama|Beira', 'A cama ficou grande demais/Eu durmo no canto, na beira/O seu lado eu não mexo jamais/E ele me olha a noite inteira'],
  ['C', 'Duas Escovas|Escova Seca', 'Tem duas escovas na pia/Só uma acorda molhada/{N} levou a alegria/E deixou a [luz|conta] atrasada', { n: 1 }],
  ['C', 'Café Pra Dois|Segunda Xícara', 'Eu ainda faço café pra dois/E tomo o seu já gelado/A gente deixou pra depois/E o depois chegou atrasado'],
  ['R', 'Devolve Meu Moletom', 'Devolve o meu moletom/E a parte boa de mim/Você cantava fora do tom/E eu [elogiava|aplaudia] mesmo assim'],
  ['R', 'Bloqueei (E Fui Olhar)|Pela Conta da Vizinha', 'Eu bloqueei o seu contato/Com toda a força que eu tinha/Depois fui ver o seu retrato/Na conta de uma vizinha'],
  ['R', 'Feliz de Segunda a Sexta|Que Bom Por {N}', 'Eu soube que {N} tá feliz/Postou foto na cachoeira/Eu também tô, como se diz/Feliz de segunda a sexta-feira', { n: 1 }],
  ['D', 'Cintura Riu|O Quadro da Sala', 'Você saiu batendo a porta/O quadro da sala caiu/Eu botei uma música torta/E foi a cintura que riu'],
  ['D', 'Mudei a Cor da Parede|Rede Lá Fora', 'Mudei de casa, mudei de rua/Mudei a cor da parede/A saudade que era sua/Dormiu lá fora, na rede'],
  ['J', 'O Carregador Ficou|Fio Inteiro', 'Você foi, o carregador ficou/O amor descarregou primeiro/A gente nunca se desligou/Só não achou o fio inteiro'],
  ['J', 'Se {N} Perguntar|De Meia no Sofá', 'Se {N} perguntar por mim/Fala que eu tô viajando/Não conta que eu tô assim/No sofá, de meia, chorando', { n: 1 }],
  ['C', 'Metade da Estante|Os Livros de {N}', '{N} levou meia estante/E o disco que eu mais gostava/Ficou um vazio elegante/Bem onde a gente dançava', { n: 1 }],
  ['J', 'Amigos em Comum', 'A gente dividiu os amigos/A louça, a cama e a estante/Eu fiquei com os mais antigos/Você, com o restaurante'],
  ['D', 'Fila do Pão|Bom Dia, {N}', 'Cruzei com {N} na fila do pão/Eu tava de roupa rasgada/Dei bom dia com o coração/E saí sem levar nada', { n: 1 }]
],
// ---------- amor de agora ----------
amor: [
  ['J', 'Meio Cobertor|Furto em Andamento', '{N} rouba o cobertor/E jura que foi o vento/Se isso não é amor/É furto em andamento', { n: 1 }],
  ['C', 'Fica Mais um Pouco|A Janta Tá Quente', 'Fica mais um pouco, {N}/A janta ainda tá quente/Lá fora só tem barulho/Aqui dentro só tem a gente', { n: 1 }],
  ['D', 'Pisão no Pé|Ninguém Dança Tão Bem', 'Você pisou no meu pé/Eu pisei no seu também/A gente dança como é/E ninguém dança tão bem'],
  ['R', 'Toalha Molhada', 'Toalha molhada na cama/Louça dormindo na pia/E ainda diz que me ama/Com essa cara de bom dia'],
  ['J', 'Carrinho Torto|Tomate Errado', 'Eu te amo na fila do mercado/Com o carrinho que puxa pra esquerda/Você escolhe o tomate errado/E eu como, que amor não tem perda'],
  ['C', 'Lado da Janela', '{N} dorme no lado da rua/Diz que é pra me proteger/Eu fico olhando a lua/E finjo não perceber', { n: 1 }],
  ['D', 'Sala Pequena|Afasta o Sofá', 'Afasta o sofá, meu bem/Que a sala virou salão/O vizinho reclama e vem/Pedir pra ficar no refrão'],
  ['R', 'Duas da Manhã, {N}', '{N}, são duas da manhã/E você tá [falando|narrando] dormindo/Falou de uma tal de avelã/E ainda acordou sorrindo', { n: 1 }],
  ['J', 'Trinta Anos de Garagem|Ferramenta Emprestada', 'Eu te emprestei a coragem/Você me emprestou o juízo/O amor é uma garagem/Cheia do que não é preciso']
],
// ---------- paquera de quem está sem ninguém ----------
crush: [
  ['D', 'Visto às Nove e Dez', 'Mandei um oi, você viu/Às nove e dez, tá marcado/O meu orgulho caiu/E eu fui dançar sem recado'],
  ['C', 'Três Pontinhos|Digitando', 'Três pontinhos na tela/Você digita e desiste/A minha noite é aquela/Que fica acordada e triste'],
  ['J', 'Mesmo Ponto|Banco Sete', 'Você desce antes de mim/Todo dia, no mesmo ponto/O meu amor é assim/Nem começou e já tá pronto'],
  ['R', 'Responde Com Letra', 'Você responde com figurinha/Um gato, um joinha, um pastel/Eu escrevi linha por linha/Com lágrima e com papel'],
  ['D', 'Solteir<o|a> Com Fermento', 'Tô <solteiro|solteira> e tô crescendo/Igual a bolo no forno/Quem quiser vem vindo e vendo/Mas não me serve morno'],
  ['J', 'Dois Pés Esquerdos', 'Eu ensaiei no espelho o oi/Com charme e uma piada/Na hora nem sei o que foi/Só saiu uma risada']
],
// ---------- mãe ----------
mae: [
  ['C', 'Leva o Casaco|Razão de Mãe', 'Minha mãe falou: leva o casaco/Eu ri e bati o portão/Hoje o frio achou o buraco/Que ficou no meu coração'],
  ['J', 'Num Pote de Sorvete|Já Comeu?', 'Minha mãe não diz que me ama/Pergunta se eu já comi/O amor dela não faz drama/Vem num pote, e eu entendi'],
  ['D', 'Dona {N} na Pista|De Bobe e de Chinelo', 'Dona {N} entrou na dança/De bobe e de chinelo/Rodou feito uma criança/E a laje virou castelo', { n: 1 }],
  ['R', 'Mãe, Eu Tô Comendo Bem', 'Mãe, eu tô comendo bem/Não precisa vir correndo/O feijão que a [geladeira|marmita] tem/É o seu, e tá vencendo'],
  ['C', 'A Mão na Testa', 'Pra febre, mão na testa/Pra tristeza, a mesma mão/Dona {N} nunca fez festa/Só fez a vida, e o feijão', { n: 1 }],
  ['J', 'Sete Ligações', 'Sete ligações perdidas/Levei um susto profundo/Era foto das margaridas/Com o dedo dela no fundo']
],
// ---------- pai ----------
pai: [
  ['C', 'Mão de Graxa|O Que Quebrasse', 'Meu pai nunca foi de falar/Consertava o que quebrasse/Eu queria poder levar/O meu peito pra que ele olhasse'],
  ['J', 'A Letra Errada', 'Meu pai cantava dirigindo/A letra sempre trocada/Hoje eu me pego repetindo/A mesma parte errada'],
  ['D', 'Seu {N} na Churrasqueira|Dança da Cadeira', 'Seu {N} na churrasqueira/Com a faca e o pano de prato/Faz a dança da cadeira/E esconde a picanha do gato', { n: 1 }],
  ['R', 'Sócio da Empresa de Luz|Luz Acesa', 'Apaga a luz, fecha a janela/Meu pai não é sócio da empresa/Hoje quem paga a conta dela/Sou eu, que brigo com a luz acesa'],
  ['C', 'Dez Minutos Antes', 'Seu {N} chegava mais cedo/Dez minutos, no portão/Era o jeito de ter medo/Sem soltar a minha mão', { n: 1 }]
],
// ---------- avó e avô ----------
avo: [
  ['J', 'Mede no Olho', '{Vô|Vó} {N} mede no olho/O sal, o açúcar e a gente/Eu sou a parte do molho/Que {ele|ela} deixou mais quente', { n: 1 }],
  ['C', 'Bala no Bolso', '{Vô|Vó} {N} me deu na saída/Uma bala e uma história/A bala acabou na descida/E a outra ficou na memória', { n: 1 }],
  ['D', 'Baile de Mil Novecentos', '{Vô|Vó} {N} levantou devagar/Disse: me dá licença/Três minutos sem parar/E três dias de doença', { n: 1 }]
],
// ---------- filho ----------
filho: [
  ['C', 'Risco na Porta|Um Metro e Dez', '{N} cresceu no batente/Um risco a lápis na porta/O tempo mede a gente/E a régua do tempo é torta', { n: 1 }],
  ['J', 'Dorme, {N}|Carneiro e Conta', 'Dorme, {N}, que eu tô aqui/Contando carneiro e conta/O carneiro eu já perdi/A conta é que nunca tá pronta', { n: 1 }],
  ['D', 'De Capa e de Coroa', '{N} dança no sofá/De capa e de coroa/Eu mando descer já/E subo, que a vista é boa', { n: 1 }],
  ['R', 'Vida Própria|O Quarto de {N}', 'No quarto de {N} tem vida/Crescendo dentro do prato/É amor, ninguém duvida/Mas lava essa louça de fato', { n: 1 }],
  ['C', 'Mochila Maior Que as Costas', 'A mochila era maior/Que as costas de {N} na escola/Eu fiquei sabendo de cor/O barulho daquela sola', { n: 1 }]
],
// ---------- bicho ----------
pet: [
  ['J', 'Fui Comprar Pão', '{N} me espera no portão/Como se eu fosse importante/Eu só fui comprar um pão/E voltei virando gigante', { n: 1, esp: 'Cachorro' }],
  ['R', 'Derruba o Copo|{N} Me Encara', '{N} não me dá confiança/Derruba o copo e me encara/Eu pago a ração e a fiança/E apanho de graça na cara', { n: 1, esp: 'Gato' }],
  ['J', 'Pote no Chão', '{N} entende o que eu não digo/E nunca deu opinião/Pra ganhar um bom amigo/Basta um potinho no chão', { n: 1 }],
  ['C', 'Potinho na Cozinha|Mesmo Canto', 'O potinho continua/No mesmo canto da cozinha/{N} não corre mais na rua/Corre em mim, de tardezinha', { n: 1, morto: 1 }],
  ['D', 'Correndo Atrás do Rabo|Passinho de {N}', '{N} corre atrás do rabo/Com talento e persistência/Eu faço igual e me acabo/E chamo de experiência', { n: 1 }],
  ['C', 'Pelo no Casaco', 'Tem pelo no meu casaco/Na cama, no pão, no café/O mundo me deixa um caco/E {N} me [aquece|esquenta] o pé', { n: 1 }],
  ['R', 'Inocente|Marca de Dente', 'Roeram a minha chinela/Tem marca de dente e um plano/{N} olha pela janela/Inocente, há mais de um ano', { n: 1 }]
],
// ---------- amizade ----------
amigo: [
  ['J', 'Vamos Marcar', '{N}, vamos marcar sem falta/A gente diz isso há dez anos/A conta da saudade tá alta/E só aumentam os planos', { n: 1 }],
  ['C', 'Grupo Calado|Bom Dia Atrasado', 'O grupo ficou calado/Depois que cada um casou/Eu mando um bom dia atrasado/E {N} responde: quem mandou?', { n: 1 }],
  ['D', '{N} Não Sabe Dançar', '{N} não sabe dançar/E é isso que anima a pista/Três foram lá pra ajudar/Dois já marcaram o dentista', { n: 1 }],
  ['R', 'Os Cinquenta de {N}|Me Paga, {N}', '{N} me deve cinquenta/Desde o verão retrasado/A amizade é forte, aguenta/Mas o juro tá contado', { n: 1 }],
  ['J', 'Testemunha', '{N} sabe tudo que eu fiz/E mais a parte que eu nego/Se um dia chamarem juiz/Eu pago um lanche e sossego', { n: 1 }]
],
// ---------- o rival ----------
rival: [
  ['R', 'Régua|Nota e Troféu', '{N} me mediu desde cedo/Com régua, nota e troféu/Hoje eu canto sem medo/E a régua voou pro céu', { n: 1 }],
  ['D', 'Cheguei Depois', '{N} chegou na minha frente/Subiu no pódio e fez beicinho/Eu cheguei depois, contente/Parei pra dançar no caminho', { n: 1 }],
  ['C', 'A Vista de Lá', 'Eu corri a vida inteira/Pra passar {N} na curva/Cheguei, sentei na cadeira/E a vista de lá era turva', { n: 1 }],
  ['J', 'Apelido no Cartaz', 'Me deram um apelido feio/Na escola, e ele grudou/Eu botei bem no meio/Do cartaz que esgotou']
],
// ---------- quem já morreu ----------
luto: [
  ['C', 'Cadeira da Ponta|Um Prato a Mais', 'Ninguém senta na cadeira/Que era de {N}, lá na ponta/A gente põe, de brincadeira/Um prato a mais, e não conta', { n: 1 }],
  ['C', 'Dois Segundos de Áudio', 'Eu tenho um áudio guardado/Dois segundos, só um riso/Quando o dia vem pesado/É desse riso que eu preciso'],
  ['J', 'A Piada de {N}|Um Brinde Pra {N}', 'Levanta o copo, {N} tá aqui/Naquela piada ruim/Que a gente conta e ri/Do começo até o fim', { n: 1 }],
  ['D', '{N} Ia Querer Barulho', 'Não chora, levanta da mesa/{N} ia querer barulho/A saudade também é beleza/Quando vem com tanto orgulho', { n: 1 }],
  ['C', 'Número Salvo', 'O número de {N} tá aqui/Eu não apago nem ligo/É só pra saber que eu vivi/Um pedaço do mundo contigo', { n: 1 }],
  ['R', 'Você Me Paga, {N}', '{N}, você foi embora/Sem me ensinar a receita/Agora eu queimo a janta por hora/E a sua foto me espreita', { n: 1 }]
],
// ---------- a cidade ----------
cidade: [
  ['J', '{C} às Seis|Vida ao Meio', 'Em {C} o sol nasce cedo/E o ônibus já vem cheio/Eu moro aqui, sem segredo/Com a vida partida ao meio'],
  ['C', 'Prédio Espelhado|A Padaria', 'Derrubaram a padaria/Fizeram um prédio espelhado/Eu passo lá todo dia/E me vejo do outro lado'],
  ['D', 'Desceu o Bairro Inteiro|O Síndico Primeiro', 'Desceu o bairro inteiro/Com caixa, cadeira e gelo/O síndico foi o primeiro/A soltar o nó do cabelo'],
  ['R', 'Buraco da Avenida|Pé de Manga', 'O buraco da avenida/Fez dez anos, teve festa/Já tem nome, já tem vida/E um pé de manga na testa'],
  ['C', 'A Rua Encolheu', 'Voltei na rua de antes/Achei que ela encolheu/Os muros eram gigantes/Ou a miudeza era eu']
],
// ---------- trabalho ----------
trabalho: [
  ['D', 'Crachá na Gaveta|Minha Defesa', 'O crachá ficou na mesa/O sapato, no corredor/Sexta-feira é minha defesa/Contra o e-mail do gestor'],
  ['R', 'Essa Reunião|Bilhete na Mesa', 'Essa reunião podia/Ter sido um bilhete na mesa/Meu chefe disse bom dia/E foi a última surpresa'],
  ['C', 'Vendo o Dia Por Hora', 'Eu vendo o dia por hora/E à noite não tenho troco/O sonho que eu jogo fora/Cabe num copo, e é pouco'],
  ['J', 'Foto do Crachá|Quem Sorria', 'No crachá eu tô sorrindo/Foi logo no primeiro dia/Hoje eu passo e vou fingindo/Que conheço quem sorria'],
  ['R', 'Parabéns Pelo Esforço', 'Me deram uma caneca/Escrito: gente que faz/Eu fiz, e a firma, sapeca/Pediu pra eu fazer mais']
],
desemprego: [
  ['J', 'Experiência em Nada|Vaga', 'Procuro vaga de tudo/Com experiência em nada/Já fiz curso, já fiz estudo/Só falta a hora marcada'],
  ['C', 'Entraremos em Contato', 'Disseram que iam ligar/Eu dormi com o telefone/Hoje ele resolveu tocar/Era engano, e errou meu nome'],
  ['R', 'Cinco Anos de Estágio', 'Querem [vinte|trinta] anos de idade/E quarenta de profissão/Três idiomas, boa vontade/E o salário é um pão']
],
// ---------- dinheiro ----------
boleto: [
  ['C', 'Venceu Dias Atrás|Cara de Paz', 'O boleto chegou de mansinho/Com aquela cara de paz/Eu olhei pra ele com carinho/E ele venceu dias atrás'],
  ['D', 'Estorno', 'Caiu um troco na conta/Ninguém sabe de onde veio/Eu dancei de alegria tonta/E o estorno chegou no meio'],
  ['J', 'Última Parcela|O Sofá Já Rasgou', 'Falta só uma parcela/Do sofá que já rasgou/Hoje eu acendo uma vela/Pro cartão que me aceitou'],
  ['R', 'Taxa da Taxa', 'Tem taxa em cima da taxa/E multa em cima da multa/O gerente me despacha/Com a música da consulta'],
  ['D', 'Dia Cinco', 'Dia cinco eu sou milionário/Dia seis eu sou exemplo/Dia sete o meu salário/Vai morar em outro templo']
],
// ---------- infância e escola ----------
infancia: [
  ['C', 'Joelho Ralado|Nem Reparo na Lua', 'Eu tinha um joelho ralado/E o mundo cabia na rua/Hoje eu tenho o mês fechado/E nem reparo na lua'],
  ['J', 'Dentro do Boné|Picolé', 'Trocava lanche por figurinha/E segredo por picolé/A riqueza que eu tinha/Cabia dentro do boné'],
  ['R', 'Professora, Bom Dia', 'A professora dizia/Que eu não ia dar em nada/Professora, bom dia/A senhora tá convidada'],
  ['D', 'Hora do Recreio', 'Bateu o sinal do recreio/E a sala virou vendaval/Quem corre leva o lanche alheio/Quem dança repete o final'],
  ['C', 'Bola no Telhado', 'A bola ficou no telhado/Da casa de porta amarela/O tempo passou apressado/E eu ainda procuro por ela']
],
// ---------- cadeia ----------
prisao: [
  ['C', 'Quatro Passos', 'Quatro passos de parede/Quatro de volta pra porta/A liberdade é uma sede/Que a água daqui não corta'],
  ['J', 'Visita de Domingo|Cheiro de Bolo', 'Domingo é dia de visita/O corredor cheira a bolo/A semana inteira é aflita/E o abraço é o meu consolo'],
  ['R', 'Errei, Paguei, Tá Pago', 'Eu errei, paguei, tá pago/Guarda o dedo e a sentença/O que eu fiz, sou eu que trago/Dispenso a sua presença'],
  ['D', 'Uma Hora de Sol', 'Uma hora de sol por dia/A gente dança parado/O corpo inventa alegria/Num quadradinho emprestado']
],
// ---------- fama ----------
fama: [
  ['D', 'Óculos Escuros|Pra Alguém Me Ver', 'Comprei uns óculos pretos/Pra ninguém me reconhecer/Andei três horas na rua/Rezando pra alguém me ver'],
  ['C', 'Só Sabonete|Quarto de Hotel', 'Mil vozes cantam comigo/Às onze acaba o som/No hotel não tem um amigo/Só sabonete, e é bom'],
  ['J', 'Guardanapo, Gesso|Ninguém Perguntou o Preço', 'Assinei guardanapo e gesso/Testa, carteira e pão/Só ninguém perguntou o preço/Que eu paguei por essa canção'],
  ['R', 'Perfil Sem Foto', 'Um perfil sem foto falou/Que a minha voz dá gastura/Depois, sem querer, me marcou/Dançando na formatura'],
  ['C', 'Rosto no Ônibus', 'Meu rosto passou no ônibus/Do tamanho de um portão/Eu tava no ponto, sozinh<o|a>/Com um pastel na mão']
],
// ---------- festa ----------
festa: [
  ['D', 'Sexta, Seis e Meia', 'Sexta-feira, seis e meia/A semana caiu no chão/Quem tá com a alma cheia/Esvazia no salão'],
  ['J', 'Toca Mais Uma|A Última É Mentira', 'Toca mais uma, eu te peço/A última é sempre mentira/Eu juro que eu me despeço/Quando o garçom se retira'],
  ['R', 'Vassoura no Teto|Afinco', 'O vizinho bateu no teto/De vassoura, às dez e cinco/Eu tenho por ele um afeto/Que eu danço com mais afinco'],
  ['C', 'Acenderam a Luz|Todo Mundo Comum', 'Acenderam a luz do salão/Todo mundo ficou comum/Sobrou um sapato no chão/E eu procurando mais um'],
  ['D', 'Só Vim Dar um Oi', 'Eu só vim pra dar um oi/Já tô sem voz e sem meia/Ninguém sabe como foi/Que a tia virou sereia']
],
// ---------- comida ----------
comida: [
  ['D', 'A Última Coxinha|Oito Mãos', 'Sobrou uma coxinha só/Oito mãos em volta dela/Aqui ninguém tem dó/Apaga a luz, fecha a janela'],
  ['J', 'Ovo Estrelado|Arroz Soltinho', 'O arroz soltinho, o feijão/Um ovo por cima, estrelado/Quem é que quer mansão/Com um prato desses do lado'],
  ['C', 'Comecei a Dieta|Geladeira Indiscreta', 'Hoje eu comecei a dieta/Às oito, e acabou às dez/A geladeira, indiscreta/Abriu sozinha outra vez'],
  ['R', 'Quem Comeu Meu Pudim|Nome, Data e Recado', 'Comeram o meu pudim/Com nome, data e recado/Em casa é sempre assim/Ninguém viu, e o prato lavado'],
  ['D', 'Pastel de Vento', 'Mordi um pastel de vento/Não tinha nada no meio/A vida é um cruzamento/Entre a fome e o recheio']
],
// ---------- o tempo ----------
tempo: [
  ['C', 'Mudei Foi de Prédio|Gaveta de Remédio', 'Achei um retrato no fundo/Da gaveta de remédio/Eu ia mudar o mundo/E mudei foi de prédio'],
  ['J', 'De Ladinho|Joelho Camarada', 'Agora eu desço a escada/De ladinho, com respeito/O joelho, camarada/Estala do lado direito'],
  ['D', 'Baile das Quatro|Chinelo Cria Asa', 'O baile é às quatro da tarde/Às sete já tô em casa/O amor velho não faz alarde/Calça o chinelo e cria asa'],
  ['R', 'Senha Nova', 'Pediram senha de novo/Com maiúscula e sinal/Eu botei galinha com ovo/E o banco achou pessoal'],
  ['C', 'Os Nomes no Caderno', 'Tenho um caderno de nomes/Riscados com todo carinho/Uns eu perdi pros sobrenomes/Outros, no meio do caminho']
],
// ---------- fé ----------
fe: [
  ['J', 'Um Degrau Por Dia', 'Eu pedi uma montanha/Veio um degrau por dia/Hoje eu olho a façanha/E entendo o que eu pedia'],
  ['C', 'Era Perto', 'Faltou chão, e eu fiquei/Faltou luz, e eu esperei/No escuro eu te chamei/Era perto, e eu nem notei'],
  ['D', 'Põe Mais Água no Feijão|Casa Cheia', 'Abre a porta, põe mais água/No feijão e na alegria/Quem chegou com tanta mágoa/Vai sair cantando um dia'],
  ['R', 'A Chave Caía|Me Disseram Que Eu Não Ia', 'Disseram que eu não ia/Que a porta tava trancada/Eu cantei, e a chave caía/No meio da madrugada'],
  ['J', 'Agradeço o Pouco', 'Eu agradeço o pouco/Que o pouco me sustentou/O mundo é que anda louco/De querer mais do que eu sou']
],
// ---------- estrada e roça ----------
estrada: [
  ['C', 'Varrendo Poeira', 'A estrada levou meu bem/A poeira ficou comigo/Eu varro, e ela vai e vem/Já virou quase um abrigo'],
  ['D', 'Puxa o Fole, Sanfoneiro', 'Puxa o fole, sanfoneiro/Que a noite ainda é menina/Já dancei com o bairro inteiro/Só falta a dona da esquina'],
  ['J', 'Leva Essa Carta|Caminhão', 'Leva essa carta, caminhão/Pra quem ficou na porteira/Carrega o meu coração/E volta na sexta-feira'],
  ['R', 'Placa de Vende-se', 'Botaram placa de vende/Na sombra do pé de pequi/Quem compra a terra não entende/Que a sombra não mora aí'],
  ['C', 'Janela do Ônibus de Viagem', 'A cidade foi diminuindo/Na janela embaçada/Eu desenhei um rosto rindo/Pra ter com quem falar na estrada']
],
// ---------- longe do país ----------
gringa: [
  ['C', 'Café no Balcão|O Pão Não Estala', 'Aqui o pão é estrangeiro/E não estala na mão/Eu troco o mundo inteiro/Por um café no balcão'],
  ['J', 'Sotaque|Pontual no Fim do Mês', 'Falo a língua com sotaque/Choro no meu português/A saudade faz um ataque/Pontual, no fim do mês'],
  ['R', 'Soletra Meu Nome', 'Pediram pra eu soletrar/Meu nome três vezes no banco/Na quarta eu resolvi cantar/E aplaudiram o meu tranco'],
  ['D', 'Farofa na Mala', 'Trouxe farofa na mala/O fiscal quis confiscar/Provou, ficou sem fala/E pediu pra eu ensinar']
],
// ---------- Marte ----------
marte: [
  ['C', 'Grão de Arroz|Vista da Janela', 'Daqui a Terra é um farol/Menor que um grão de arroz/Eu guardo um resto de sol/Pra quando formos nós dois'],
  ['D', 'Baixa Gravidade', 'Aqui eu pulo e demoro/Uns três segundos no ar/Até quando eu choro/A lágrima quer dançar'],
  ['J', 'Poeira Vermelha', 'Tem poeira na bota, na sopa/No sonho e no corredor/Ninguém mais lava a roupa/Tudo tem a mesma cor']
],
// ---------- ônibus, noite e outras coisas da vida ----------
vida: [
  ['D', 'Cabe Mais Um|A Curva É Agora', 'Ajeita, que cabe mais um/Segura, que a curva é agora/Aqui não tem banco nenhum/E a gente dança pra fora'],
  ['C', 'O Último da Linha', 'Perdi o último da linha/Por causa de um beijo a mais/A rua inteira era minha/E eu não corri mais atrás'],
  ['C', 'Três da Manhã|Discussão no Travesseiro', 'Às três da manhã eu discuto/Com gente que já foi embora/Ganho em menos de um minuto/E perco na outra hora'],
  ['R', 'Fogo de Palha', 'Falaram que eu não servia/Que eu era fogo de palha/Hoje a palha é a energia/Que acende, esquenta e não falha'],
  ['J', 'Fingi Que Atendia|Levanta a Mão', 'Quem já fingiu que atendia/O telefone na rua/Pra não dar nem bom dia/Levanta a mão, que a culpa é sua'],
  ['D', 'Gravidade', 'Eu não sei dançar direito/Só sei dançar de verdade/O corpo arranja um jeito/De perder a gravidade'],
  ['J', 'Guarda-Chuva Esquecido', 'Perdi nove guarda-chuvas/Num ano que não choveu/Tem gente que perde luvas/Quem se perde sou eu'],
  ['R', 'Deixa Eu Falar', 'Você me corta no meio/Da frase que eu nem comecei/O seu ouvido tem freio/E a boca corre sem lei'],
  ['C', 'Aquário', 'Domingo tem cara de aquário/Eu olho, e ninguém me vê/O tempo dobra o calendário/E bota em cima da tevê'],
  ['J', 'Chave no Bolso Errado', 'Revirei a casa inteira/Procurando a solução/Tava em cima da geladeira/Do lado da minha mão']
],
// ---------- infantil ----------
infantil: [
  ['D', 'O Sapo Sem Sapato', 'O sapo perdeu o sapato/Na beira de uma lagoa/Quem calçou foi o pato/E saiu andando à toa'],
  ['J', 'Jacaré Tem Oitenta|Escova, Escovinha', 'Escova, escova, escovinha/O jacaré tem oitenta/Se ele escova a fileirinha/Você, com vinte, aguenta'],
  ['J', 'O Dinossauro Banguela', 'O dinossauro banguela/Só come sopa e mingau/Perdeu o dente na janela/Mordendo um pedaço de pau'],
  ['C', 'Nuvem de Pijama', 'A nuvem vestiu pijama/E deitou em cima do morro/A lua arrumou a cama/E o sol pediu socorro'],
  ['D', 'Formiga Atleta', 'A formiga levantou/Uma folha e um biscoito/A barata só olhou/E contou até o oito'],
  ['J', '{N} Fala Inglês', '{N} aprendeu inglês/Com a televisão ligada/Falou bom dia uma vez/E depois não disse nada', { n: 1, pet: 1 }],
  ['C', 'O Monstro Tem Medo', 'O monstro embaixo da cama/Tem medo de mim também/Eu empresto o meu pijama/E ele dorme muito bem'],
  ['D', 'Galinha Astronauta', 'A galinha foi pra lua/Num foguete de panela/Voltou e achou que a rua/Ficou pequena pra ela'],
  ['R', 'Cadê o Par Dessa Meia', 'Cadê o par dessa meia?/Fugiu com a outra do lado/Deixou a gaveta cheia/E um pé desacompanhado'],
  ['D', 'Dente Mole', 'Meu dente balança, balança/Parece que vai pular/A língua não descansa/Vai lá só pra cutucar'],
  ['J', 'Banho de Pirata', 'Na banheira tem pirata/Tem espuma e tubarão/O tesouro é uma lata/E o navio é o sabão'],
  ['R', 'Não Fui Eu, Foi o Vento', 'Quem riscou essa parede?/Não fui eu, foi o vento/Ele entrou, tava com sede/E ficou sem argumento'],
  ['C', 'Tchau, Chupeta', 'Tchau, chupeta, vai com jeito/Mora com a fada, tá bom?/Deixa um cantinho no peito/E leva o meu edredom'],
  ['D', 'O Gato de Galocha', 'O gato calçou a galocha/Que era da minha avó/A vó riu, ficou até roxa/E ele miou fá, sol, dó']
]
};
// ---------- letras que só nascem em certos gêneros ----------
ML.TG = {
funk: [
  ['D', 'Paredão de {C}|A Vó Desceu', 'Treme a laje, treme o chão/Treme o copo do vizinho/A vó desceu no paredão/E só parou pro cafezinho'],
  ['D', 'Desce com Cuidado|A Lombar Pediu Fiança', 'Desce, mas desce com calma/Que o joelho não é de criança/O grave bateu na alma/E a lombar pediu fiança'],
  ['R', 'Tava Parcelado|O Carro do Cunhado', 'Ostentei o que eu não tinha/O carro era do cunhado/A corrente, da vizinha/E o resto, parcelado'],
  ['J', 'Bonde do Bom Dia', 'Bom dia pra quem tá na lida/Pra quem dorme e pra quem não quer/O bonde pega a avenida/Com o pão e com o café'],
  ['C', 'Baile Vazio', 'O baile tá cheio de gente/Vazio de quem eu queria/O grave bate na frente/E o peito é que amortecia']
],
sertanejo: [
  ['C', 'Velho Amigo no Bar|Saudade Pediu a Cadeira', 'A saudade veio comigo/Sentou, puxou a cadeira/Bebeu feito um velho amigo/E eu paguei a noite inteira'],
  ['J', 'Viola Desafinada', 'Minha viola desafina/Só quando eu falo de você/Eu aperto a corda mais fina/E ela arrebenta pra não ver'],
  ['R', 'Porteira Aberta', 'Deixei a porteira aberta/Você saiu sem fechar/O gado achou a rua certa/E você, onde é que foi dar?'],
  ['D', 'Bota Suja de Barro', 'Bota suja, chapéu de lado/Chegou quem não foi convidado/Comeu, dançou, saiu casado/E ainda levou um guisado']
],
pagode: [
  ['J', 'Puxa Mais Uma Cadeira', 'Puxa mais uma cadeira/Que a roda nunca tá cheia/Quem chora a noite inteira/Sai cantando às seis e meia'],
  ['C', 'Contratempo', 'Eu chorei no contratempo/Pra ninguém poder notar/O pandeiro ganhou tempo/Veio o surdo me abraçar'],
  ['D', 'Panela Também É Tambor', 'Cadê o pandeiro? Sumiu/Vai de panela e colher/A roda inteira aplaudiu/Samba é do jeito que der'],
  ['R', 'Lugar na Roda', 'Você saiu da minha roda/Batendo palma atrasada/Agora virou moda/Dizer que a roda é que tá errada']
],
rock: [
  ['R', 'Garagem|Distorção Nela', 'Três acordes na garagem/E um vizinho na janela/A vida pediu passagem/E eu botei distorção nela'],
  ['J', 'Contra Tudo Isso|Depois do Café', 'Eu sou contra tudo isso/Assim que eu souber o que é/Rasguei o meu compromisso/E colei depois do café'],
  ['D', 'Pula Que Passa', 'Pula, que a raiva passa/Grita, que o medo vai/A gente quebra a vidraça/E depois paga pro pai'],
  ['C', 'Jaqueta no Armário', 'A jaqueta não fecha mais/Tá pendurada no escuro/Ela guarda os meus sinais/E eu guardo um pouco do muro']
],
mpb: [
  ['C', 'Varanda|O Vaso, a Cadeira e o Gato', 'A chuva lavou a varanda/O vaso, a cadeira e o gato/A vida é quem desanda/A gente é só o retrato'],
  ['J', 'A Tarde Dorme na Rede|Relógio de Parede', 'A tarde dorme na rede/O vento balança por mim/O relógio da parede/Esqueceu de ter um fim'],
  ['R', 'Com Todo Respeito', 'Com todo respeito, senhor/O senhor não entendeu nada/Eu falei de uma flor/E a flor tava era armada'],
  ['D', 'Maré de Quintal', 'Botei o mar no quintal/Num balde azul de alumínio/A onda molhou o varal/E a lua pediu condomínio']
],
pop: [
  ['D', 'Meu Sapato Tem Opinião|Domingo no Verão', 'Luz rodando no meu rosto/Meu sapato tem opinião/Cada passo tem um gosto/De domingo no verão'],
  ['J', 'Print', 'Eu tirei print do céu/Pra lembrar desse segundo/A sua mão no meu chapéu/E o sinal caindo no mundo'],
  ['C', 'Modo Avião', 'Botei o peito em modo avião/Pra não chegar mais mensagem/Ele achou outra conexão/E desistiu da viagem'],
  ['R', 'Não Sou Sua Playlist', 'Eu não sou a sua lista/De tocar quando convém/Eu não sou som de pista/Eu sou show, e eu canto bem']
],
trap: [
  ['R', 'A Mãe Dormindo Direito|Plano no Peito', 'Saí de casa com nada/Voltei com um plano no peito/A geladeira lotada/E a mãe dormindo direito'],
  ['J', 'Corrente Que Esverdeia', 'Corrente que esverdeia/Relógio que não tem hora/O verso é de lua cheia/O boleto é de agora'],
  ['C', 'Fone no Ouvido', 'Fone no ouvido, capuz/Ninguém pergunta quem é/Eu aprendi a ser luz/Num quarto de pouca fé'],
  ['D', 'Grava e Recomeça', 'Passo curto, boné torto/Meu primo filma e tropeça/O celular tava morto/A gente grava e recomeça']
],
forro: [
  ['J', 'Dois Pra Lá e um Pisão|A Gente Veio', 'Dois pra lá e dois pra cá/E um pisão bem no meio/Se der certo, certo está/Se não der, a gente veio'],
  ['D', 'Sandália Sem Dono', 'Amanheceu no terreiro/Uma sandália sem dono/Dançou o forró inteiro/E o pé foi pra casa com sono'],
  ['C', 'Triângulo Só', 'O triângulo tocou só/A zabumba tava longe/Saudade é feito um nó/Você chama e não responde'],
  ['R', 'Poeira no Olho', 'Falei que era poeira/Que caiu dentro do olho/Era a sua brincadeira/Que eu ainda deixo de molho']
],
gospel: [
  ['J', 'Canta Quem Desafina', 'Pode cantar, mesmo rouco/Que o céu não cobra afinação/Quem tem fé e canta pouco/Já fez a sua oração'],
  ['D', 'Aleluia na Laje', 'Subiu o som lá da laje/A rua inteira escutou/Não teve luxo nem traje/Teve quem se levantou']
],
eletronica: [
  ['D', 'Batida Bota em Pé|Quatro da Manhã', 'Som no peito, luz no teto/Ninguém sabe que hora é/O meu passo é incompleto/E a batida bota em pé'],
  ['J', 'O Grave Tem Cintura', 'Sobe, sobe, segura/Espera, que vai cair/O grave tem cintura/E a gente não quer sair'],
  ['C', 'Depois da Pista', 'O som parou no meu ouvido/Mas segue batendo no fundo/O sol me acha perdid<o|a>/No melhor lugar do mundo'],
  ['R', 'Aumenta', 'Falaram pra eu abaixar/Eu entendi aumenta/Se a parede reclamar/Diz pra ela que aguenta']
],
axe: [
  ['D', 'Purpurina no Dente|O Trio Virou na Esquina', 'Purpurina até no dente/O trio virou na esquina/Vai vizinho, vai parente/Vai a rua, vai a menina'],
  ['J', 'O Sol Desceu e Gostou|Levanta Quem Chorou', 'Levanta a mão quem chorou/E agora dá risada/O sol desceu e gostou/Ficou pra madrugada'],
  ['C', 'Quarta-Feira de Manhã', 'O trio foi se calando/Na curva da beira do mar/Ficou meu pé dançando/Sem música pra dançar'],
  ['R', 'Abre a Roda', 'Abre a roda, abre a roda/Que eu vou passar sem pedir/Se a alegria incomoda/Tapa o olho pra não ir']
],
brega: [
  ['C', 'Perfume Barato', 'Seu perfume era barato/E não saiu do travesseiro/Já lavei, já pus o gato/Durou mais que o ano inteiro'],
  ['D', 'Camisa Bem Passada|Essa Vai Pra Você', 'Eu dedico essa a você/Que me deixou na calçada/Com o sapato, o buquê/E a camisa bem passada'],
  ['J', 'Coração de Pelúcia', 'Ganhei um urso na feira/Com um coração costurado/Aperta, e a noite inteira/Ele diz que é apaixonado'],
  ['R', 'Fica Com o Ventilador', 'Fica com o ventilador/Eu fico com a dignidade/Mas liga e faz o favor/De ventilar a saudade']
]
};
// assuntos: ícone, nome na tela, e o que o caderno pergunta
ML.AS = {
  ex: ['💔', 'O amor que acabou'], amor: ['💞', 'O amor de agora'], crush: ['👀', 'Uma paquera'], mae: ['🍲', 'Minha mãe'], pai: ['🔧', 'Meu pai'], avo: ['🧶', 'Vó e vô'], filho: ['🧦', 'Filho'], pet: ['🐾', 'Meu bicho'], amigo: ['🍻', 'Uma amizade'], rival: ['🥊', 'Meu rival'],
  luto: ['🕯️', 'Uma saudade'], cidade: ['🏙️', 'A cidade'], trabalho: ['🪪', 'O trabalho'], desemprego: ['📄', 'Procurar emprego'], boleto: ['🧾', 'Dinheiro'], infancia: ['🪁', 'A infância'], prisao: ['🔒', 'Aqui dentro'], fama: ['🕶️', 'A fama'], festa: ['🎉', 'Uma festa'], comida: ['🍗', 'Comida'],
  tempo: ['⏳', 'O tempo'], fe: ['🙏', 'A fé'], estrada: ['🛣️', 'A estrada'], gringa: ['✈️', 'Saudade de casa'], marte: ['🪐', 'Marte'], vida: ['🚌', 'Coisas da vida'], infantil: ['🧸', 'Bichos e bobagens'], gen: ['🎼', 'A cara do meu estilo']
};
ML.CLIMA = { C: ['😭', 'Pra chorar'], D: ['💃', 'Pra dançar'], J: ['🙌', 'Pra cantar junto'], R: ['💌', 'Pra mandar recado'] };
ML.MOOD = { C: 'chorar', D: 'dancar', J: 'cantar', R: 'raiva' };

// acha a letra pela identidade: 'ex3' (terceiro de ex, contando do zero) ou 'g:funk1'
ML.def = id => { const m = /^(g:)?([a-z]+)(\d+)$/.exec(String(id || '')); if (!m) return null; const a = (m[1] ? ML.TG : ML.T)[m[2]], d = a && a[+m[3]]; return d ? { id, as: m[1] ? 'gen' : m[2], c: d[0], t: d[1].split(/\|(?![^<]*>)/), v: d[2].split('/'), o: d[3] || {} } : null; };
// monta título e versos. k: { s: semente, N: nome, g: gênero da pessoa, C: cidade, eu: seu gênero }
ML.monta = (id, k) => {
  const d = ML.def(id); if (!d) return null;
  const MS = B.sys.musicaSom, r = MS.rng((k.s >>> 0) ^ MS.hash(id)); r();
  const f = s => s.replace(/\[([^\]]+)\]/g, (_, x) => { const a = x.split('|'); return a[Math.floor(r() * a.length)]; }).replace(/<([^>|]*)\|([^>]*)>/g, (_, m, w) => (k.eu === 'f' ? w : m)).replace(/\{N\}/g, k.N || 'Bobó').replace(/\{C\}/g, k.C || 'Bobópolis').replace(/\{([^}|]*)\|([^}]*)\}/g, (_, m, w) => (k.g === 'f' ? w : m));
  const t = d.t.filter(x => !(/\{N\}/.test(x) && !k.N)); const q = Math.floor(r() * t.length);
  return { t: B.cap ? B.cap(f(t[q] || d.t[0])) : f(t[q] || d.t[0]), v: d.v.map(x => { const y = f(x); return y.charAt(0).toUpperCase() + y.slice(1); }), as: d.as, c: d.c, nt: t.length };
};
})();
