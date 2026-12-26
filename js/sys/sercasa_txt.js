/* BoboLife — Ser a casa (kz_), 1 de 3: as famílias, as cenas, o que fica atrás do rodapé e os finais. Não guarda estado e não sorteia.
   CENA: S.id = [ano, hora, quem aparece, texto, opções] ou [ano, hora, quem, [[condição, texto, opções], ...]] (vale a primeira que servir; '' serve sempre)
     hora: d dia · m manhã · t tarde · n noite · c chuva · quem: papéis colados (A3K3)
   OPÇÃO: [gesto, botão, o que acontece, efeitos, ...]. Depois dos efeitos: [ano, frase] é o que volta sozinho décadas depois; texto solto é a linha do álbum.
     efeitos: p de pé · q querida · s segredos (p-1 q+2) · #coisa vai para trás do rodapé · nome ou nome=valor fica marcado para as cenas seguintes
   TEXTO: {A3} nome · {A3.i} idade no ano da cena · [A3:o|a] concorda com a pessoa · {?marca:se tem|se não tem}
   PAPÉIS: A e B adultos, K a criança, C quem cozinha, com o número da família. Z quem escreveu a carta · H quem dormiu no sótão · L a vida sua que nasce aqui */
'use strict';
(function () {
const B = window.B; if (!B) return;
B.sys = B.sys || {};
const X = (B.sys.sercasa = B.sys.sercasa || {}).X = {};

X.NOME = {
  1: { m: ['Antenor', 'Belmiro', 'Firmino', 'Honório', 'Olegário', 'Anselmo'], f: ['Alzira', 'Zulmira', 'Olinda', 'Eulália', 'Dalva', 'Etelvina'], km: ['Durval', 'Osmar', 'Nelson', 'Waldir', 'Ariovaldo'], kf: ['Iracema', 'Odete', 'Nair', 'Cecília', 'Jurema'] },
  2: { m: ['Orlando', 'Rubens', 'Jurandir', 'Alcides', 'Moacir'], f: ['Lourdes', 'Dirce', 'Hilda', 'Ivone', 'Teresinha'], km: ['Edson', 'Gilson', 'Valter', 'Dirceu', 'Ademar'], kf: ['Sônia', 'Marli', 'Vera', 'Lúcia', 'Neusa'] },
  3: { m: ['Geraldo', 'Wilson', 'Nivaldo', 'Benedito', 'Osvaldir'], f: ['Zélia', 'Conceição', 'Cleusa', 'Marlene', 'Regina'], km: ['Márcio', 'Rogério', 'Marcelo', 'Sérgio', 'Adilson'], kf: ['Cláudia', 'Rosana', 'Simone', 'Adriana', 'Denise'] },
  4: { m: ['Paulo', 'Jorge', 'Ricardo', 'Luís', 'Carlinhos'], f: ['Silvana', 'Márcia', 'Eliane', 'Zenaide', 'Arminda'], km: ['Rafael', 'Diego', 'Thiago', 'Leandro', 'Bruno'], kf: ['Jéssica', 'Bruna', 'Camila', 'Aline', 'Patrícia'] },
  5: { m: ['Eduardo', 'Gustavo', 'Rodrigo', 'Henrique', 'Fábio'], f: ['Renata', 'Fernanda', 'Juliana', 'Tatiana', 'Priscila'], km: ['Davi', 'Miguel', 'Enzo', 'Caio', 'Bento'], kf: ['Alice', 'Helena', 'Valentina', 'Lara', 'Clara'] },
  Z: { m: ['Dário', 'Nilton', 'Ademir'], f: ['Marisa', 'Célia', 'Nádia'] }, H: { m: ['Jonas', 'Raul', 'Tomás'], f: ['Inês', 'Lídia', 'Ester'] },
  S: ['Prado', 'Bastos', 'Nogueira', 'Fontes', 'Meireles', 'Tavares', 'Siqueira', 'Valadão', 'Peçanha', 'Quintela', 'Amaral', 'Sampaio', 'Arruda', 'Vilela', 'Lacerda']
};
// n nascimento de A, B e K · cor [parede, moldura, porta] · t como a rua chama · sai a despedida
X.FAM = {
  1: [
    { A: 'm', B: 'f', C: 'B', n: [1898, 1902, 1924], cor: ['#f4ecd8', '#3f6fa8', '#3f6fa8'], sai: '{A1} me vendeu e foi embora andando de costas, de olho no telhado. Faltava uma telha. Ele sabia qual.' },
    { A: 'f', C: 'A', n: [1890, 0, 1924], cor: ['#f7dfc0', '#a8432f', '#8a3a2a'], sai: '{A1} foi morar com {K1} e levou o tacho. O cheiro de doce ela não conseguiu levar.' },
    { A: 'm', B: 'f', C: 'B', n: [1896, 1901, 1924], cor: ['#e9efe2', '#3f7a55', '#2f6a48'], sai: 'Na saída, {B1} disse “bom dia” para a porta. Eram cinco da tarde.' }],
  2: [
    { A: 'f', C: 'A', n: [1914, 0, 1943], cor: ['#f3c96b', '#fbf3df', '#7a4a2c'], sai: 'O piano saiu com um dedo de folga, igual entrou. Ficaram quatro marcas no chão, uma por pé. Nunca deixei ninguém lixar.' },
    { A: 'm', B: 'f', C: 'B', n: [1908, 1912, 1943], cor: ['#d9a07a', '#fbf3df', '#4a5a3a'], sai: 'Os filhos foram saindo por ordem de idade. No fim {B2} contou as camas, contou outra vez e apagou a luz ela mesma.' },
    { A: 'm', B: 'f', C: 'B', n: [1910, 1915, 1943], cor: ['#c9d3a8', '#fbf3df', '#6a3a4a'], sai: '{A2} foi embora com a fita métrica no pescoço. Antes, me mediu de novo. Eu tinha engordado dois centímetros.' }],
  3: [
    { A: 'm', B: 'f', C: 'B', n: [1930, 1934, 1966], cor: ['#9fcfc4', '#fdf6e6', '#d9603f'], sai: 'Levaram a televisão no colo, enrolada no cobertor de {K3}, que foi com frio e reclamando até a esquina.' },
    { A: 'f', C: 'A', n: [1922, 0, 1966], cor: ['#f0b7a8', '#fdf6e6', '#5a7a4a'], t: 'Pensão de Dona {A3}', sai: 'O último hóspede pagou, apertou a mão de Dona {A3} e, por distração, apertou a minha maçaneta também.' },
    { A: 'm', B: 'f', C: 'B', n: [1931, 1935, 1966], cor: ['#a9c6e3', '#fdf6e6', '#8a4a2c'], sai: 'O sofá foi embora em cima do caminhão, igual veio, mas sem a avó. Às quatro, deixei sol no lugar dela mesmo assim.' }],
  4: [
    { A: 'm', B: 'f', C: 'B', n: [1950, 1953, 1977], cor: ['#ec8f68', '#f7efe0', '#5a3420'], sai: '{A4} saiu com um saco de cimento no ombro. “Depois eu volto para terminar.” A laje está esperando.' },
    { A: 'm', B: 'f', C: 'K', n: [1961, 1962, 1963], cor: ['#e5cf5a', '#6a4aa0', '#3f3a5a'], t: 'República Vai Dar Certo', sai: 'A placa da república ficou na porta. Ninguém teve coragem de tirar. Tinha dado certo para quase todo mundo.' },
    { A: 'f', C: 'A', n: [1924, 0, 1977], cor: ['#cbb3dd', '#fbf3ea', '#7a4a6a'], sai: 'Dona {A4} foi morar com {K4}, numa casa nova, sem um rangido. Não dormiu a primeira semana inteira.' }],
  5: [
    { A: 'f', B: 'f', C: 'B', n: [1974, 1972, 2006], cor: ['#f7f1e2', '#2f7f86', '#e0a92e'] },
    { A: 'm', B: 'f', C: 'A', n: [1973, 1975, 2006], cor: ['#5f93b8', '#ffffff', '#d9483a'] },
    { A: 'f', B: 'm', C: 'A', n: [1975, 1973, 2006], cor: ['#8fb98a', '#ffffff', '#4a3a6a'] }]
};

const S = X.S = {};
// quem chega dá um trato na casa: uma linha por família e variante, da segunda à quinta
X.REFORMA = [
  ['Na semana seguinte me pintaram de amarelo. {A2} diz que é a cor do dó maior.', 'Sete filhos, sete pincéis. Fui pintada numa tarde, com o portão e uma galinha junto.', 'Antes de me pintar de verde, {A2} fez a prova. Duas vezes.'],
  ['Ganhei telhas novas e a cor que estava na moda. Já não está.', 'Me pintaram de rosa. Dona {A3} leu que rosa acalma hóspede.', 'Taparam as rachaduras e me pintaram de azul. A avó aprovou, do sofá.'],
  ['{A4} consertou o telhado no primeiro domingo. Três vezes, no mesmo domingo.', 'Me pintaram em cinco, sem afastar os móveis. Agora também tenho um armário amarelo.', 'Dona {A4} me pintou de lilás. Avisaram que ia chamar atenção. Era essa a ideia.'],
  ['Trouxeram catorze amostras de branco. Escolheram a sexta. São todas iguais.', 'Foram sete meses de reforma. Acharam três pisos em mim, um em cima do outro. Que vergonha.', '{A5} me pintou de verde num fim de semana, para não pensar. Fiquei ótima.']];
// ==== CHEGADAS
S.c1a = [1926, 'm', 'A1B1', 'Fui feita em onze meses por {A1}, que nunca tinha feito uma casa. No fim sobrou um tijolo. Ele olhou para o tijolo, olhou para mim e não comentou.', [
  ['ranger', 'Ranger, para ver se funciona', 'Range que é uma beleza. “Casa nova não range”, diz {B1}. “Essa range”, diz {A1}. Foi a primeira conversa que eu ouvi.', 'q+1 s+1'],
  ['luz', 'Acertar o sol na cama', 'Às seis e dez o sol entra pela janela e para no travesseiro. {A1} diz que calculou. Não calculou.', 'q+2'],
  ['esconder', 'Sumir com o tijolo', 'O tijolo vai parar atrás do fogão. {A1} procurou a semana inteira, preocupado. Eu também ficaria.', 's+1 #tijolo']]];
S.c1b = [1926, 'm', 'A1K1', 'Quem me pagou foi {A1}, com doze anos de doce de leite. O mestre de obras explicou tudo para o cunhado dela, que não pagou nem um prego.', [
  ['emperrar', 'Emperrar a porta para o cunhado', 'Ela entra. {K1} entra. Ele empurra, puxa e acaba entrando pela janela. Primeiro dia, e eu já tenho opinião.', 'q+1 s+1', [1931, 'O cunhado continua entrando de lado, por garantia. Diz às pessoas que é a coluna.']],
  ['luz', 'Pôr sol no tacho de cobre', 'A sala vazia fica da cor do doce. {A1} senta no chão, raspa o tacho e não oferece a ninguém. É tudo dela, a começar por mim.', 'q+2'],
  ['esconder', 'Ficar com a primeira moeda', 'Uma moeda pula do avental e some entre duas tábuas. Chamei de aluguel. Ela procurou com educação.', 's+1 #moeda']]];
S.c1c = [1926, 't', 'A1B1K1', '{A1} e {B1} vieram de navio, de trem e de carroça, com {K1} no colo. De português sabiam “bom dia” e “terreno”. Com isso me construíram.', [
  ['ranger', 'Ranger baixinho', '{B1} para no meio da sala e responde na língua dela. Não entendi nada. Nos demos bem desde a primeira noite.', 'q+2'],
  ['segurar', 'Segurar a chuva', 'Falta uma telha na cozinha. Seguro a água a noite inteira, com uma ripa e boa vontade. De manhã {A1} agradece ao céu. Imagina.', 'q+1 p-1'],
  ['esconder', 'Esconder a mala no sótão', 'A mala escorrega para o canto mais fundo. Procuraram um mês, para o caso de precisarem voltar. Depois pararam de procurar.', 's+2 #mala']]];
S.c2a = [1944, 'd', 'A2K2', '{A2}, professora, chegou com um piano, [K2:um bebê|uma bebê] no colo e nenhum marido. A rua fez perguntas sobre as três coisas. Ela só respondeu sobre o piano.', [
  ['segurar', 'Encolher para o piano passar', 'Passa com um dedo de folga. Encolhi. Ninguém vai acreditar, mas encolhi.', 'q+2 p-1'],
  ['vento', 'Bater a veneziana na vizinha', 'Bati as duas. A vizinha atravessou a rua para contar que a casa tem gênio. Tem.', 'q+1 s+1'],
  ['ranger', 'Ranger em lá', '{A2} toca um lá. Eu ranjo um lá. Ela espera, toca de novo, e eu também. Nunca contou a ninguém. Nem eu.', 's+2', [1993, 'Veio um afinador de pianos no endereço errado. Bateu com o dedo na minha parede, ouviu e disse: “Essa está boa.”']]]];
S.c2b = [1944, 't', 'A2B2K2', '{A2} trabalha no trem. Trouxe {B2} e sete filhos. Contei oito. O oitavo era da vizinha e só foi embora depois da janta.', [
  ['ranger', 'Ranger no terceiro degrau', 'Quem chega tarde, eu anuncio. Em uma semana {B2} dormia tranquila e sete filhos me respeitavam.', 'q+1 s+1', [1988, '{K2} passou para rever a casa, de noite. Subiu a escada e pulou o terceiro degrau sem olhar.']],
  ['esconder', 'Ficar com um sapato', 'Eram dezesseis no corredor. Agora são quinze. Passaram a acordar mais cedo, porque o último sai descalço.', 's+1 #sapato'],
  ['segurar', 'Segurar nove goteiras', 'Chove a noite inteira. Nove colchões no chão, nove lugares secos. Fiz conta até amanhecer.', 'q+2 p-1']]];
S.c2c = [1944, 'd', 'A2B2', '{A2}, alfaiate, me mediu inteira antes de comprar. Fita métrica na mão, alfinete na boca. Disse a {B2} que eu tinha caimento.', [
  ['segurar', 'Endireitar a parede da sala', 'Estico o que dá. Ele mede outra vez e acha um centímetro a mais. Desconfiou da fita por dezoito anos.', 'p+1 s+1'],
  ['luz', 'Dar a luz das três da tarde', 'Ele põe a máquina onde a luz cai. Dali saíram quarenta ternos, dois vestidos de noiva e uma roupa de palhaço que ninguém buscou.', 'q+2', [1995, 'Um rapaz tocou a campainha com o terno que o avô mandou fazer aqui em 1953. Queria ver a janela. Eram três da tarde.']],
  ['esconder', 'Engolir os alfinetes', 'Cai um, cai outro. Guardo todos na fresta. Um dia alguém vai varrer com capricho e vai se arrepender.', 's+1 #alfinete']]];
S.c3a = [1964, 'n', 'A3B3', '{A3} comprou a primeira televisão da rua. No domingo tinha vinte e seis pessoas na minha sala, e só duas moravam aqui.', [
  ['segurar', 'Segurar o assoalho', 'Vinte e seis pessoas pulam ao mesmo tempo. Eu seguro. Ninguém agradeceu, e é assim que se sabe que deu certo.', 'q+2 p-1'],
  ['derrubar', 'Entortar a antena', 'A imagem vira chuva. {A3} sobe no telhado e a rua inteira orienta: “Melhorou! Piorou! Volta!” Foi o melhor programa da noite.', 'q+2 p-1'],
  ['apagar', 'Apagar a luz da sala', 'No escuro, vinte e seis caras azuis. Nenhuma olhou para mim. Eu olhei para todas.', 'q+1 s+1']]];
S.c3b = [1964, 'd', 'A3', 'Dona {A3} pendurou uma placa: PENSÃO FAMILIAR. São cinco quartos, um banheiro e onze regras na parede.', [
  ['emperrar', 'Emperrar a porta do banheiro', 'Fez fila. Na fila, o moço do quarto 2 conversou com a moça do quarto 4. Casaram em maio. Ninguém agradeceu à porta.', 'q+2', [1990, 'Um casal fez bodas de prata e pediu para tirar uma foto aqui dentro. No banheiro. Com a porta fechada.']],
  ['esconder', 'Sumir com as regras', 'A folha escorrega para trás do armário. A regra 7 proibia cantar. Cantaram na mesma noite, todos sem treino.', 's+1 q+1 #regras'],
  ['ranger', 'Ranger no quarto 3', 'O hóspede do 3 diz que a casa anda de madrugada. Dona {A3} passou a cobrar mais pelo quarto: tem companhia.', 's+2']]];
S.c3c = [1964, 't', 'A3B3', 'A família de {A3} veio do interior em cima de um caminhão. Desceram um sofá, uma avó sentada no sofá e onze galinhas.', [
  ['emperrar', 'Fechar o portão depressa', 'Dez galinhas ficam. A décima primeira olha para mim, olha para a rua e escolhe a rua. Respeitei.', 'q+1 s+1'],
  ['luz', 'Pôr sol na cadeira da avó', 'Às quatro, todo dia, durante onze anos. Ela contava para as visitas que a cadeira era boa. Era a cadeira, claro.', 'q+2', [1985, 'Iam jogar fora uma cadeira velha que ficou por aqui. Sentaram para decidir, às quatro, e só levantaram de noite.']],
  ['esconder', 'Esconder um ovo', 'Some um ovo atrás do tanque. Três semanas depois sai andando de lá um pinto sem explicação. Chamaram de Milagre. Viveu nove anos.', 's+1 q+1']]];
S.c4a = [1982, 'd', 'A4B4K4', '{A4} e {B4} entraram com a chave numa mão e um saco de cimento na outra. “Só um puxadinho”, ele disse. Isso foi em 1982.', [
  ['segurar', 'Segurar a laje', 'Passo o peso para uma parede que nem eu sabia que aguentava. A laje fica. Eu também, um pouco mais torta.', 'p-2 q+1 pux'],
  ['derrubar', 'Soltar um reboco de aviso', 'Meio metro de reboco em cima da planta da obra. Fizeram mais para lá, com coluna. Foi o conselho mais caro que eu já dei.', 'p+1 pux'],
  ['esconder', 'Sumir com a colher de pedreiro', 'Sem colher, a obra parou quatro anos. {B4} diz que foram os melhores domingos do casamento.', 's+1 p+1 #colher pux=1987']]];
S.c4b = [1982, 'm', 'A4B4K4', 'Cinco estudantes, um fogão e nenhuma panela. Na porta pregaram uma placa: REPÚBLICA VAI DAR CERTO.', [
  ['luz', 'Abrir tudo no dia da prova', 'Seis e meia, todas as venezianas de uma vez. Quatro passaram. O quinto dormiu de óculos escuros e hoje dá aula da matéria.', 'q+2'],
  ['segurar', 'Aguentar a festa', 'Cento e dez pessoas. Fui feita para seis. Às três da manhã estalei a viga, para dar um toque. Dançaram em cima do estalo.', 'p-2 q+2', [2011, 'Um senhor de gravata parou na calçada e contou ao filho que eu aguentei cento e dez pessoas. O filho não acreditou. Estalei a viga.']],
  ['esconder', 'Sumir com o violão', 'Só sabiam uma música. Ficou tudo quieto até quinta, quando {K4} apareceu com um pandeiro.', 's+1 #violao']]];
S.c4c = [1982, 't', 'A4K4', 'Dona {A4} chegou com {K4}, [K4:que é neto|que é neta] dela, uma máquina de costura e a frase “é por pouco tempo”. Ficaram vinte anos.', [
  ['luz', 'Deixar um fio de luz no corredor', 'Da grossura de um lápis, por baixo da porta. Dava para não ter medo e dava para ler escondido.', 'q+2', [2009, '{K4} virou eletricista e veio trocar a minha fiação. Deixou um fio de luz no corredor e não pôs na conta.']],
  ['esconder', 'Sumir com a conta de luz', 'Dona {A4} foi reclamar que a conta não chegou e descobriu que pagava a do vizinho havia dois anos. Voltou com o dinheiro e um bolo.', 'q+1 s+1'],
  ['ranger', 'Vigiar o pote de biscoito', '{K4} levanta de madrugada. Range o quarto, range o corredor, range a cozinha. Pote não é meu departamento, mas colaborei.', 'q+1 s+1']]];
S.c5a = [2003, 'm', 'A5B5', '{A5} e {B5} andaram por mim caladas. Na cozinha, as duas disseram “aqui” ao mesmo tempo. Era sobre a mesa. Depois vi que era sobre tudo.', [
  ['luz', 'Acender a cozinha', 'A lâmpada acende antes do interruptor. “Gostou da gente”, diz {B5}. Eu não ia falar nada.', 'q+2 s+1'],
  ['ranger', 'Ranger para o corretor', 'Ele dizia a palavra “silenciosa”. Rangi do começo ao fim da frase. Baixaram o preço e elas assinaram ali mesmo.', 'q+2'],
  ['segurar', 'Segurar o cano até assinarem', 'Seguro firme. Assinam. Solto. {A5} toma um banho de roupa e tudo e ri sentada no chão da cozinha. Começamos bem, eu acho.', 'p-1 q+2']]];
S.c5b = [2003, 't', 'A5B5', '{A5} me comprou pelo computador, sem vir aqui. Na foto do anúncio eu estava com a grama de outra casa.', [
  ['luz', 'Caprichar no fim de tarde', 'Cinco e quarenta, luz de lado, poeira dourada. {A5} entra, tira os sapatos e cancela o hotel.', 'q+2'],
  ['derrubar', 'Soltar a maçaneta', 'Fica na mão dele. Ele olha a maçaneta, olha para mim. “Combinado”, diz. Gostei.', 'p-1 q+2'],
  ['esconder', 'Esconder o laudo', 'O laudo da vistoria tem onze páginas e a palavra “porém” catorze vezes. Caiu atrás da pia. É melhor me conhecerem primeiro.', 's+2 #laudo']]];
S.c5c = [2003, 'c', 'A5', '{A5} chegou com três caixas, um divórcio e uma planta. “Só até eu me ajeitar.” Eu já ouvi isso.', [
  ['agua', 'Cuidar da planta', 'Sol de manhã, sombra à tarde e uma gota da calha por dia. A planta dobrou de tamanho. {A5} contou às visitas que tem jeito.', 'q+2', [2013, 'A planta de {A5} já virou dezenove vasos. Metade da rua tem um pedaço dela na janela.']],
  ['emperrar', 'Emperrar no domingo à noite', 'Mala pronta de novo. Não abro. Na segunda tinha pão quente na esquina e {A5} esqueceu o que ia fazer.', 'q+1 s+1'],
  ['ranger', 'Fazer companhia', 'Ranjo de meia em meia hora, para o silêncio não ficar grande demais. Na terceira semana {A5} respondeu “boa noite”.', 'q+2 s+1']]];

// ==== A CARTA (1961, 1992, 2019)
S.ct1 = [1961, 'd', 'A2K2', 'Chegou uma carta para {K2}. É de {Z}, que foi ajudar a erguer uma cidade no planalto e pergunta se [K2:ele|ela] vai junto. Trem das seis, sábado. A carta está no chão do corredor, e {A2} vem vindo com a vassoura.', [
  ['esconder', 'Puxar para trás do rodapé', 'Um sopro, e ela some no vão. Salvei a carta da vassoura. Só não pensei em como devolver.', 'ct=esc s+2'],
  ['vento', 'Empurrar até o pé de {K2}', 'Levanto uma tábua e ela escorrega. {K2} lê três vezes e dobra. No sábado, às dez para as seis, a cama está feita.', 'ct=foi q+2'],
  ['quieta', 'Deixar para a vassoura', '{A2} lê, queima o arroz e põe a carta embaixo do prato de {K2}. [K2:Ele|Ela] levanta o prato, lê, pensa e pergunta se tem mais arroz.', 'ct=fica q+1']]];
S.ct2 = [1992, 'n', 'A4', [['ct=esc', 'Barulho de rato no corredor. {A4} vai arrancar o rodapé. Atrás dele tem uma carta esperando há 31 anos.', [
  ['vento', 'Dar outra saída para o rato', 'Abro uma fresta na cozinha. O rato se muda com a família inteira. Foi a primeira mudança que eu organizei.', 'p-1 s+1'],
  ['segurar', 'Prender os pregos', 'Não sai prego, não sai tábua, só sai o cabo do martelo. {A4} desiste e arruma um gato.', 's+1 gato'],
  ['derrubar', 'Deixar arrancar', 'Sai a tábua, sai o rato, e a carta cai mais fundo, para dentro da parede. Agora é comigo mesmo.', 's+1 p-1']]],
['', 'Chegou um cartão-postal para “quem estiver morando aí”. É de {K2}: “A janela da sala só fecha com um soco embaixo. Abraço.” {A4} vai até a janela.', [
  ['emperrar', 'Fechar com o soco', 'Um soco, embaixo, e fecho macia. O postal foi para a geladeira. {A4} fala de {K2} como quem fala de um parente.', 'q+2'],
  ['segurar', 'Não fechar, por orgulho', '{A4} deu quatro socos. No quinto eu fechei, porque a mão não tinha culpa.', 'q+1 s+1'],
  ['esconder', 'Ficar com o postal', 'Ninguém nunca tinha me escrito. Quando {A4} soltou o cartão, eu puxei.', 's+2 #postal']]]]];
S.ct3 = [2019, 't', 'K5', [['ct=esc', '{A5} troca um pedaço do rodapé e a carta cai no corredor, no mesmo lugar de 1961. O nome de {K2} ainda dá para ler. O trem saiu faz 58 anos.', [
  ['luz', 'Pôr sol no envelope', '{K5} acha {K2} pela internet em onze minutos. Tem 76 anos. {Z} tem 78 e mora sozinh[Z:o|a]. Não existe mais trem das seis. Foram de ônibus.', 'q+3 ctk', 'A carta foi entregue, com 58 anos de atraso.'],
  ['vento', 'Soprar para a calçada', 'O vento para a carta no pé da carteira. “Tem nome e endereço”, ela diz. Achou {K2} em uma semana e pediu desculpas pela demora, em nome de todos.', 'q+2 ctk', 'A carta foi entregue, com 58 anos de atraso.'],
  ['esconder', 'Guardar outra vez', 'Fecho a tábua por cima. É muito difícil devolver uma coisa dessas sem explicar.', 's+3', 'A carta voltou para trás do rodapé. Ainda penso nela.']]],
['ct=foi', 'Para um carro alugado e descem {K2} e {Z}, 76 e 78 anos, com onze pessoas atrás. “Foi daqui que eu saí”, diz {K2}. “Às dez para as seis.”', [
  ['ranger', 'Levantar a mesma tábua', '{K2} pisa e a tábua sobe um dedo. [K2:Ele|Ela] olha para o chão um tempo. “Então foi você.” Fiquei dura. Parecia umidade.', 'q+3 s+1', '{K2} descobriu quem empurrou a carta.'],
  ['luz', 'Sair bem na foto', 'Treze pessoas na varanda e a luz das cinco. Saí ótima. Um pouco larga, mas ótima.', 'q+3', 'A família que aquela carta fez veio me conhecer.'],
  ['emperrar', 'Não deixar ir embora tão cedo', 'A porta emperra com os treze dentro. Faltou cadeira, faltou copo, sobrou história. Soltei depois do segundo café.', 'q+2 s+1', 'A família que aquela carta fez ficou presa aqui a tarde inteira.']], 'K2Z'],
['', '{K2}, 76 anos, pediu para ver a cozinha. “Foi aqui que chegou uma carta.” Nunca pegou aquele trem. Abriu um restaurante. O prato da casa é arroz.', [
  ['ranger', 'Perguntar se valeu', 'Ranjo com jeito de pergunta. “Nunca me arrependi”, diz {K2} para o teto. “Quase nunca. Numa terça-feira, uma vez.”', 'q+3 s+1', '{K2} contou do trem que não pegou.'],
  ['vento', 'Trazer o cheiro de 1961', 'Arroz queimado, bem de leve. {K2} ri e chora na mesma respirada e pergunta se tem mais.', 'q+3', 'O cheiro de arroz queimado voltou.'],
  ['quieta', 'Só ouvir', '{K2} conta tudo, com a parte da vassoura. Errou a cor da vassoura. Deixei.', 'q+1 s+2', '{K2} contou do trem que não pegou.']], 'K2']]];

// ==== A GOTEIRA (1953, 1976, 2010)
S.go1 = [1953, 'c', 'K2', 'Abriu uma goteira no quarto de {K2}. Pinga no balde: tim, tim-tim. {K2}, 10 anos, já está batendo no balde também, com uma colher.', [
  ['segurar', 'Segurar a goteira', 'Aperto a telha e a chuva desiste. {K2} fica com a colher no ar, esperando. Esperou até dormir.', 'go=seg p+1'],
  ['agua', 'Pingar no ritmo', 'Tim, tim-tim. Capricho. Às nove da noite somos uma dupla. {A2} bate na parede com o sapato e viramos trio.', 'go=mus q+2 p-1'],
  ['agua', 'Abrir mais uma', 'Duas goteiras, dois baldes, dois tons. {K2} pede a terceira. Eu tenho telhado, mas tenho limite.', 'go=mus q+2 p-2']]];
S.go2 = [1976, 'c', 'A3K3', [['go=mus', 'No rádio da cozinha toca uma música nova. Embaixo de tudo tem um balde. Tim, tim-tim. Eu conheço esse balde.', [
  ['agua', 'Pingar junto', 'A família ouviu a chuva entrar no compasso e foi olhar na janela. Já tinha parado de chover.', 's+2 p-1'],
  ['quieta', 'Prender a respiração', 'Fiquei três minutos e quarenta sem estalar uma viga. É o meu recorde.', 'q+1 p+1'],
  ['ranger', 'Ranger por cima', '“Que casa barulhenta”, reclama {A3}, e aumenta o volume. Era só isso que eu queria.', 'q+2']]],
['', 'A goteira que eu segurei em 1953 voltou, com 23 anos de juros. Escolheu o lugar: em cima da televisão.', [
  ['segurar', 'Segurar mais um ano', 'Range tudo, do porão à cumeeira. Consegui. {A3} elogia o telhado para as visitas, e eu com dor nas vigas.', 'p-2 q+1'],
  ['agua', 'Soltar', 'A televisão apaga com um suspiro. Ficaram conversando até meia-noite. No começo, meio sem jeito.', 'q+3 p-1'],
  ['vento', 'Desviar para a pia', 'Levo a água por dentro da parede, faço a curva na cozinha e solto na pia. Ninguém aplaudiu. Foi difícil.', 'p-1 s+2']]]]];
S.go3 = [2010, 'd', 'K2', [['go=mus', '{K2}, 67 anos, bate na porta com um gravador e um balde. Fez carreira com aquele ritmo. Agora quer gravar a original.', [
  ['agua', 'Pingar', 'Não chove há um mês. Pingo mesmo assim. Tim, tim-tim. {K2} erra a entrada de propósito, para eu repetir.', 'q+3 gok', 'A goteira de 1953 foi gravada, com a artista original.'],
  ['ranger', 'Improvisar um rangido', 'Virou a faixa 7. No encarte está escrito: “Rangido: a casa”. Li três vezes.', 'q+2 s+1 gok', 'A dupla de 1953 gravou um disco. O rangido da faixa 7 é meu.'],
  ['quieta', 'Ficar em silêncio', '{K2} grava quatro minutos de nada. Ouviu tudo no fone, sorrindo. “É igualzinho”, disse.', 'q+2 s+1 gok', '{K2} veio gravar o meu silêncio.']]],
['', '{K2}, 67 anos, pede para ver o quarto antigo. “Eu ia ser [K2:músico|música]. Aí a goteira parou.” Passou a vida consertando telhado. Dos outros.', [
  ['agua', 'Pingar, com 57 anos de atraso', 'Tim. Tim-tim. {K2} abre a gaveta da cozinha de outra família e pega uma colher.', 'q+3 p-1 gok', 'A goteira que eu segurei em 1953 finalmente pingou.'],
  ['ranger', 'Ranger no ritmo', 'Faço com madeira o que fiquei devendo com água. {K2} bate o pé duas vezes. Depois sobe e me conserta três telhas, de graça.', 'q+2 p+2 gok', '{K2} voltou, bateu o pé no ritmo e consertou o telhado.'],
  ['quieta', 'Não dizer nada', '{K2} olha o teto seco. “Bom serviço”, diz. Foi o elogio mais triste que eu já recebi.', 's+2', 'Segurei a goteira. Até hoje não sei se fiz bem.']]]]];

// ==== A MANGUEIRA (1928, 1958, 1987, 2021)
S.mg1 = [1928, 'm', 'K1', '{K1}, 4 anos, enterrou um caroço de manga do meu lado e rega todo dia com o bule. Tem café no bule.', [
  ['luz', 'Sair da frente do sol', 'Encolho a sombra do telhado uma hora por dia. Em março já tem duas folhas. {K1} apresentou as duas às visitas.', 'q+2 mg'],
  ['agua', 'Pingar da calha', 'Uma gota por vez, a noite toda. Cresceu torta, para o meu lado. Eu chamo de simpatia.', 'q+1 s+1 mg'],
  ['segurar', 'Segurar o vento', 'Ponho a parede na frente do vento sul. Só quebrou um galho, e era o mais metido.', 'p-1 q+2 mg']]];
S.mg2 = [1958, 'd', 'A2K2', 'A mangueira já passou do telhado. Embaixo dela, um homem de chapéu veio cobrar uma dívida de {A2}. Em cima dele, uma manga madura.', [
  ['derrubar', 'Balançar o galho', 'Bem no chapéu. Ele olha para cima e leva a segunda. {A2} oferece uma toalha e pede mais um mês. Ganhou dois.', 'q+2'],
  ['segurar', 'Segurar a manga', 'Seguro com uma folha e muita educação. {A2} acertou a dívida em mangas. Foram quarenta e duas. Eu contei, ele não.', 'q+1 s+1'],
  ['vento', 'Dar sombra aos dois', 'Na sombra a conversa demora. Falaram da dívida, do calor, do pai dele. No fim o homem esqueceu o chapéu e a conta.', 'q+2']]];
S.mg3 = [1987, 'd', 'A4', 'As raízes da mangueira abraçaram o meu cano. {A4} trouxe uma motosserra. Ela tem 59 anos, eu tenho 61. Crescemos juntas.', [
  ['segurar', 'Ceder a parede para a raiz', 'Abro espaço. Racha daqui até a janela, e a raiz passa. Dói menos do que parece. Ninguém cortou nada.', 'p-2 q+2'],
  ['quieta', 'Deixar cortar', 'Caiu para o lado da rua, com cuidado até nisso. Ao meio-dia bateu sol onde nunca tinha batido. Não gostei.', 'mgc p+1 s+1'],
  ['emperrar', 'Trancar a motosserra', 'O quartinho ficou trinta dias sem abrir. No trigésimo primeiro deu manga, e {A4} entrou com um balde cheio e pressa nenhuma.', 'q+2 p-1']]];
S.mg4 = [2021, 'd', 'K5', [['mgc', 'Do toco de 1987 saiu um galho fino, com quatro folhas. {K5}, 15 anos, largou o celular para olhar.', [
  ['luz', 'Sair da frente do sol', 'Encolho a sombra do telhado uma hora por dia. Já sei como se faz. Em 1928 foi assim.', 'q+3 mgb', 'A mangueira voltou do toco.'],
  ['agua', 'Pingar da calha', 'Uma gota por vez, a noite toda. {K5} pôs uma plaquinha: NÃO PISE, ELA É IDOSA.', 'q+3 mgb', 'A mangueira voltou do toco.'],
  ['segurar', 'Segurar o vento', 'Ponho a parede velha na frente do vento. Rangeu tudo, em mim. Ela não perdeu nenhuma das quatro.', 'q+2 p-1 mgb', 'A mangueira voltou do toco.']]],
['', 'Uma moça pede um caroço da mangueira. É neta de {K1}. “Na família contam que essa árvore foi regada com café.”', [
  ['derrubar', 'Soltar a melhor manga', 'Cai na mão dela, a mais bonita do ano. Já está plantada a quatrocentos quilômetros daqui. Dizem que cresce torta, para o lado da casa.', 'q+3', 'O caroço de 1928 viajou e já nasceu de novo.'],
  ['vento', 'Balançar tudo', 'Chovem umas trinta. A moça ri com a mochila na cabeça. A rua passou a semana inteira fazendo doce.', 'q+3 p-1', 'A neta de {K1} levou trinta mangas para casa.'],
  ['luz', 'Mostrar o bule', 'A raiz tinha empurrado um bule para fora da terra, sem tampa. Ponho sol nele. Ela levou o bule e esqueceu a manga.', 'q+3 s-1', 'O bule de 1928 foi para a neta de {K1}.']], 'A5']]];

// ==== A LATA (1930, 1990, 2016)
S.la1 = [1930, 'n', 'A1', 'O café não vale mais nada e {A1} não confia em banco. De madrugada abre um buraco na parede, põe uma lata e passa reboco. Só eu e [A1:ele|ela] sabemos.', [
  ['segurar', 'Alisar bem o reboco', 'Ficou tão liso que no mês seguinte [A1:ele|ela] passou a mão na parede inteira e não achou. Guardei bem demais.', 's+2 la'],
  ['vento', 'Deixar um risco de sinal', 'Uma rachadura fina, bem em cima, com jeito de seta. Quem souber ler parede, leia.', 's+1 p-1 la lar'],
  ['ranger', 'Acordar {K1}', '{K1}, 6 anos, vê tudo pela fresta e volta para a cama. No dia seguinte, antes de secar, a lata ganhou um desenho.', 's+1 q+1 la lad']]];
S.la2 = [1990, 'd', 'A4', 'Trancaram o dinheiro do país inteiro no banco. {A4} ouviu falar de uma lata na parede e comprou uma marreta.', [
  ['ranger', 'Ranger em cima da lata', 'A marreta vem e a lata cai. Três contos de réis. Em 1930 dava para um terreno. Em 1990 deu para rir, que era o que estava faltando.', 'q+2 p-1 laa'],
  ['ranger', 'Ranger do outro lado', 'Quebraram a parede errada. Depois outra parede errada. Fiquei com uma sala enorme, e {A4} disse às visitas que a ideia era essa.', 'p-2 q+1 s+1'],
  ['derrubar', 'Estalar a viga', 'Uma vez só. {A4} abaixa a marreta devagar e pede desculpas para o teto. Aceitei.', 'p+1 s+2']]];
S.la3 = [2016, 'd', 'K5', '{?laa:{K5}, 10 anos, levou os três contos de réis para a escola, dentro da lata. Voltou com nota dez e uma pergunta: “Quem guardou isto?” Olhou para a parede. Boa direção.|O eletricista abriu a parede para passar a internet e tirou de lá uma lata. {K5}, 10 anos, chegou antes de todo mundo.}', [
  ['luz', 'Iluminar o fundo da lata', '{?lad:Embaixo do dinheiro tem um desenho de criança: uma casa com sete janelas. Eu tenho duas. {K1} sempre foi generos[K1:o|a].|No fundo tem um papel: “Se você achou, foi porque eu esqueci. Tome um café por mim.” {K5} não toma café. Comprou um pão de queijo.}', 'q+3 lak', '{?lad:O desenho de 1930 apareceu. Fiquei com sete janelas.|O recado de 1930 foi lido e obedecido, com pão de queijo.}'],
  ['ranger', 'Responder', '“Foi você?”, pergunta {K5}. Ranjo. [K5:Ele|Ela] anota no trabalho de História: “Fonte: a casa.”', 'q+3 s+1 lak', 'A lata de 1930 virou trabalho de escola. A fonte sou eu.'],
  ['esconder', 'Ficar com uma nota', 'Voaram duas, acharam uma. Guardei a outra. Depois de 86 anos a gente se apega.', 's+2 #nota', 'A lata de 1930 apareceu. Uma nota ficou comigo.']]];

// ==== A FAMA (1938, 1973, 2017)
S.fa1 = [1938, 'n', 'K1', '{K1}, 14 anos, espalhou na escola que eu sou mal-assombrada. De noite vieram quatro crianças conferir, em fila, com uma vela.', [
  ['ranger', 'Ranger uma vez', 'Uma só. A vela apagou com o susto de quem segurava. No dia seguinte vieram vinte.', 's+2 fa'],
  ['quieta', 'Não mexer uma telha', 'Silêncio total. “Está fingindo”, disse a menor. Com criança não se ganha.', 's+1 q+1 fa'],
  ['luz', 'Acender a varanda', 'Estão os quatro de pijama. {A1} serve leite. O boato acabou ali. O leite continuou, toda quinta.', 'q+2']]];
S.fa2 = [1973, 'n', 'A3', 'A vizinha jura que viu uma luz no sótão. Veio um professor com um gravador do tamanho de uma mala. “Se há alguém nesta casa, dê um sinal.”', [
  ['ranger', 'Dar um sinal', 'Ele pergunta o meu nome. Respondo como posso. Ele anota: “Osvaldo”. Fiquei sendo Osvaldo.', 'osv s+2'],
  ['quieta', 'Esperar', 'Às três da manhã ele tosse, se assusta com a própria tosse e grava tudo. É a melhor parte da fita.', 'q+1 s+1'],
  ['apagar', 'Apagar a luz', 'No escuro, o professor descobriu que tinha medo. {A3} emprestou um abajur e ele dormiu no sofá, abraçado no gravador.', 'q+2']]];
S.fa3 = [2017, 'n', 'K5', '{K5}, 11 anos, transmite ao vivo do meu corredor: “{?osv:Estou na casa do Osvaldo|Estou numa casa mal-assombrada}.” Quatro mil pessoas olhando para mim. Nunca recebi tanta gente.', [
  ['ranger', 'Ranger', 'O comentário mais votado foi “é só a madeira”. Obrigada. Eu digo isso desde 1938.', 'q+2 s+1 fam', '{?osv:Osvaldo, o fantasma de 1973, apareceu ao vivo.|O boato de 1938 foi ao ar para quatro mil pessoas.}'],
  ['derrubar', 'Deixar cair um quadro', 'Viraram quarenta mil. Vieram um jornal, dois rapazes com aparelhos e um casal querendo passar a lua de mel.', 'q+1 s+2 p-1 fam', '{?osv:Osvaldo, o fantasma de 1973, derrubou um quadro ao vivo.|O boato de 1938 foi ao ar e derrubou um quadro.}'],
  ['apagar', 'Apagar a luz do corredor', '{K5} grita, eu acendo. [K5:Ele|Ela] ri, eu apago. Ficamos nisso até a hora de dormir. O público achou ensaiado.', 'q+3 fam', 'Brinquei de fantasma com {K5}, ao vivo.']]];

// ==== AS ANDORINHAS (1934, 1967, 2015)
S.an1 = [1934, 'm', 'A1', 'Duas andorinhas fizeram ninho no meu beiral. Sujam a varanda, acordam às cinco e não pagam nada. {A1} foi buscar a vassoura.', [
  ['emperrar', 'Trancar a vassoura', 'Quando o quartinho abriu, já eram quatro bicos. {A1} guardou a vassoura e trouxe jornal para forrar o chão.', 'an q+2'],
  ['vento', 'Fazer sombra no ninho', 'Ninguém repara. Vão embora em março e voltam em setembro, reclamando do meu estado.', 'an s+1 q+1'],
  ['quieta', 'Deixar varrer', 'Varreu. No dia seguinte estavam lá de novo, com mais barro e menos paciência. Eu respeito quem faz casa assim.', 'an q+1']]];
S.an2 = [1967, 'd', 'A3', 'São trinta e dois ninhos de andorinha no beiral. O homem da calha quer tirar todos e pergunta quem assina.', [
  ['esconder', 'Sumir com a caneta', 'Ele procurou em todos os bolsos e no chapéu. Aí era hora do almoço. Depois do almoço já era setembro.', 's+1 q+1'],
  ['derrubar', 'Derrubar a escada', 'Com ele ainda no chão, que eu não sou disso. Olhou a escada, olhou o beiral e lembrou de outro serviço.', 's+1 q+1'],
  ['segurar', 'Oferecer o outro beiral', 'Solto o barro de um lado e junto do outro. A mudança levou uma semana. Puseram a calha no lado vazio.', 'p-1 q+2']]];
S.an3 = [2015, 't', 'A5', 'Uma moça de binóculo passou três manhãs olhando para o meu telhado. Levei para o lado pessoal. Eram as andorinhas: 211 ninhos, a colônia mais antiga da cidade.', [
  ['quieta', 'Ficar imóvel', '“A estrutura favorece”, ela anotou. Com 89 anos, ainda favoreço.', 'q+2 p+1 tom', 'As andorinhas de 1934 entraram para a ciência.'],
  ['luz', 'Caprichar no entardecer', 'Às seis voltam todas de uma vez, em roda, no céu cor de telha. Ela esqueceu de contar. Voltou no outro dia com uma escola inteira.', 'q+3 tom', 'As andorinhas de 1934 têm plateia.'],
  ['vento', 'Soltar uma pena no caderno', 'Caiu em cima da palavra “talvez”. Ela olhou para cima, riscou e escreveu “com certeza”.', 'q+2 s+1 tom', 'As andorinhas de 1934 entraram para a ciência.']]];

// ==== O BATENTE (1971, 1989, 2012)
S.bt1 = [1971, 't', 'A3K3', '{A3} encosta {K3} no batente da cozinha, põe um livro na cabeça [K3:dele|dela] e risca a altura. {K3}, 5 anos, está na ponta dos pés.', [
  ['ranger', 'Ranger, para denunciar', 'Bem embaixo do calcanhar. {A3} apaga e risca de novo, cinco centímetros mais honesta. {K3} me olhou com ódio até o jantar.', 'q+1 s+1 bt'],
  ['quieta', 'Não dizer nada', '1 metro e 14, com a ajuda dos dedos. {K3} passou um ano sem crescer no batente, até alcançar a própria mentira.', 'q+1 s+1 bt'],
  ['luz', 'Pôr sol no risco', 'O sol das cinco para em cima da marca. Virou costume: todo aniversário, às cinco, de costas para o batente.', 'q+2 bt']]];
S.bt2 = [1989, 'd', 'A4', 'O pintor veio passar tinta em tudo. No batente da cozinha tem nove riscos a lápis, de uma criança que ninguém daqui conheceu. Ele mexe a lata.', [
  ['segurar', 'Descascar só ali', 'Ele pinta, descasca. Lixa, pinta, descasca. Na quarta demão desiste. “Esse aí não quer.” Não quer mesmo.', 'q+1 s+1'],
  ['emperrar', 'Emperrar a cozinha', 'Com ele do lado de fora. Abri na sexta, às cinco da tarde. Ninguém começa um batente na sexta às cinco.', 'p-1 q+2'],
  ['quieta', 'Deixar pintar', 'Duas demãos de bege. Por baixo, {K3} continua crescendo. Só eu sei.', 's+2 btp']]];
S.bt3 = [2012, 't', 'K3', '[K3:Um homem|Uma mulher] de 46 anos para na calçada e conta as minhas janelas com o dedo. É {K3}. Ainda fica na ponta dos pés para ver melhor.', [
  ['vento', 'Abrir a porta', '{A5} vai fechar, encontra {K3} e passa um café. {?btp:Uma casca bege cai do batente. Embaixo dela, a lápis: 1971. {K3} não disse nada durante o café inteiro.|Ninguém mede ninguém. {K3} só encosta a mão no risco mais baixo e fica ali, do tamanho que tem.}', 'q+3 volta', '{K3} achou o risco de 1971.'],
  ['luz', 'Acender a cozinha', 'Da calçada dá para ver o batente, aceso como vitrine. {K3} fotografa e manda para {A3}. Volta um áudio de quatro minutos. Três são de silêncio.', 'q+2 volta', '{A3} viu a foto do batente.'],
  ['ranger', 'Ranger, como em 1971', 'Bem embaixo do calcanhar. {K3} desce da ponta dos pés na mesma hora. Tem ordem que a gente obedece para sempre.', 'q+3 s+1 volta', '{K3} desceu da ponta dos pés, 41 anos depois.']]];

// ==== A PORTA (1984, 1997, 2018)
S.po1 = [1984, 't', 'A4B4', '{A4} fez a mala. {B4} segura a porta aberta, para ajudar. É a terceira mala do ano e a primeira com meias.', [
  ['emperrar', 'Emperrar a porta', 'Bateu e não abre mais, com os dois do lado de dentro. O chaveiro só podia às nove. Às oito e meia estavam fritando ovo.', 'po q+1 s+1'],
  ['quieta', 'Deixar abrir', '{A4} desce os três degraus e volta para buscar o guarda-chuva. Não chovia. Procurou até quinta-feira.', 'q+1'],
  ['derrubar', 'Derrubar a foto do casamento', 'O vidro quebra. {B4} varre, {A4} segura a pá. É muito difícil brigar com uma pessoa segurando a pá.', 'q+2 p-1']]];
S.po2 = [1997, 'm', 'A4B4', 'Treze anos depois, a mala outra vez, agora de rodinhas. Ninguém grita. {B4} até passou as camisas.', [
  ['emperrar', 'Emperrar de novo', 'Empurram juntos, ombro com ombro. Quando solto, caem os dois na varanda, rindo. A mala foi assim mesmo. No domingo ele veio almoçar.', 'q+2 s+1'],
  ['vento', 'Abrir sem ranger', 'Abri macia, sem um pio. Foi o gesto mais difícil que eu já fiz. No domingo ele veio almoçar. No outro também.', 'q+1 p+1'],
  ['esconder', 'Esconder a chave do carro', 'Procuraram pela casa toda e acharam um álbum de fotos. Às onze da noite desistiram da chave. Da mudança também.', 'junto #chave q+1 s+1']]];
S.po3 = [2018, 'd', 'A4B4', '{?junto:Um casal quer comprar a minha porta. Só a porta. São {A4} e {B4}, juntos há mais de quarenta anos. “Tem dedo dela nisso”, ele explica, e aponta para a porta.|Duas pessoas querem comprar a minha porta. Só a porta. São {A4} e {B4}, separados há 21 anos. Não combinaram nada: se encontraram no portão, cada um com a sua fita métrica.}', [
  ['emperrar', 'Emperrar uma última vez', 'Com os dois na sala, e {A5} sem entender. {?po:O chaveiro só podia às nove. Às oito e meia tinha cheiro de ovo.|Só abri depois do jantar. Ninguém reclamou, nem {A5}, que cozinhou para todos.}', 'q+3 s+1', 'A porta de 1984 emperrou de novo, com os mesmos dois.'],
  ['segurar', 'Prender os parafusos', 'Não sai nenhum. {B4} dá dois tapinhas na madeira. “Deixa. Ainda tem gente para ela segurar.”', 'q+2 p+1', '{A4} e {B4} vieram buscar a porta e deixaram.'],
  ['derrubar', 'Soltar as dobradiças', 'Foi embora no teto do carro, amarrada com barbante. A porta nova abre sempre. Estou ensinando.', 'q+2 pnova', 'A porta foi embora com {A4} e {B4}.']]];

// ==== O SÓTÃO (1970, 1979, 2014)
S.ho1 = [1970, 'n', 'A3', 'Há uma semana {H}, estudante, dorme escondid[H:o|a] no meu sótão. Hoje, de madrugada, três homens de terno bateram na porta e não disseram de onde eram.', [
  ['emperrar', 'Emperrar o alçapão', 'Um deles puxa, se pendura e desiste. “Isso está pregado.” Estava, desde aquele minuto.', 'ho s+2 q+1'],
  ['ranger', 'Ranger no quintal', 'Os três correm para os fundos, atrás de uma goiabeira. Pela frente, de meias, {H} saiu sem fazer barulho. Eu também não fiz.', 'ho s+2 q+1'],
  ['apagar', 'Apagar tudo', 'Apago da sala até o poste. No escuro eu conheço cada degrau. Eles não.', 'ho s+3']]];
S.ho2 = [1979, 't', 'A3', 'Chegou uma carta com selo de longe e sem remetente. Uma linha só: “A escada do sótão continua emperrando?” {A3} leu em pé, na cozinha.', [
  ['ranger', 'Responder', 'Um rangido, lá em cima. {A3} pega a caneta e escreve de volta, também uma linha: “Está esperando por você.”', 'q+2 s+1'],
  ['luz', 'Acender o sótão', '{A3} vê a luz por baixo do alçapão, sobe e arruma a cama. Três meses depois alguém dormiu nela catorze horas seguidas.', 'q+3'],
  ['vento', 'Baixar a escada', 'Desce sozinha, macia. {A3} ri. Depois senta no terceiro degrau e fica um tempo sem rir.', 'q+2']]];
S.ho3 = [2014, 't', 'H', '{H}, 65 anos, pede para subir ao sótão com a neta. Quase não passa no alçapão. “Em 1970 eu era mais fin[H:o|a].”', [
  ['luz', 'Pôr sol na viga', 'Estão lá, riscados a prego: sete dias, um por um. A neta conta. “Só sete?” “Eram compridos.”', 'q+3 tom2', 'Os sete riscos de 1970 foram contados.'],
  ['ranger', 'Ranger no quintal', '{H} vira a cabeça para os fundos e sorri. “Ela está despistando”, explica para a neta.', 'q+2 s+1 tom2', '{H} voltou ao sótão de 1970.'],
  ['emperrar', 'Emperrar o alçapão', 'Com os dois lá em cima, uns vinte minutos. “Calma”, diz {H} para a neta. “Ela só está conferindo a rua.”', 'q+2 s+2 tom2', '{H} voltou ao sótão de 1970.']]];

// ==== AVULSAS
S.dente = [1932, 'm', 'K1', 'Caiu mais um dente de {K1}. A regra é jogar no telhado e fazer um pedido. O dente parou na minha calha.', [
  ['esconder', 'Ficar com o dente', 'O pedido era um cachorro. Cachorro eu não tinha. Fiz o que pude: deixei o portão aberto.', 's+1 q+1 #dente cao', [1933, 'Entrou um cachorro pelo portão e deitou. {K1} explicou à rua inteira como se joga um dente.']],
  ['agua', 'Devolver com a chuva', 'Caiu na sopa. {K1} entendeu que o pedido foi recusado e abriu negociação com o dente do lado.', 'q+1 s+1'],
  ['luz', 'Fazer o dente brilhar', 'Com o sol das nove, vira a coisa mais cara da rua. {K1} cobrava um botão para deixar olhar. Juntou onze.', 'q+2']]];
S.receita = [1936, 'd', 'C1', '{C1} escreve a receita do bolo de fubá por dentro da porta do armário, a lápis, para nunca mais perder.', [
  ['agua', 'Pingar na última linha', 'Foi sem querer. Quase. Agora só nós sabemos quanto tempo fica no forno.', 's+2', [1968, 'Acharam a receita na porta do armário e fizeram o bolo sem a última linha. Saiu um tijolo. Eu conheço tijolo.']],
  ['segurar', 'Manter o armário seco', 'Nem uma mancha. A umidade toda foi para outra parede, que não gostou.', 'p-1 q+1', [2005, '{A5} abriu o armário, leu a porta e fez o bolo de 1936. Três vizinhos vieram perguntar o que era aquilo.']],
  ['emperrar', 'Abrir só para {C1}', 'Para visita, emperro. Três comadres já tentaram copiar. Uma trouxe pé de cabra.', 's+1 q+1', [1965, 'O armário da receita abriu para a família nova. Levei 29 anos para confiar em mais alguém.']]]];
S.lampada = [1939, 'n', 'A1K1', 'Chegou a luz elétrica. Uma lâmpada só, no meio da sala, e a família em volta dela com roupa de domingo.', [
  ['apagar', 'Piscar uma vez', 'Todos gritam. Pisco outra vez. Todos riem. Descobri o que eu quero fazer da vida.', 'q+2 s+1'],
  ['luz', 'Brilhar com tudo', 'Deu para ver a poeira, a mancha e o remendo. {A1} apagou e voltou para a vela. “Assim está melhor.”', 'q+1'],
  ['quieta', 'Ter medo também', 'Passa uma coisa quente por dentro das minhas paredes, e não é rato. Não dormi. Nem eles.', 's+2']]];
S.serenata = [1942, 'n', 'K1', 'Tem alguém cantando embaixo da janela errada. A de {K1} é a outra.', [
  ['vento', 'Abrir a janela certa', '{K1} aparece. A música para no meio e recomeça uma nota acima.', 'q+2', [1996, 'Bodas de ouro de {K1}. Fizeram questão de cantar na minha calçada. Começaram uma nota acima.']],
  ['luz', 'Acender a errada mesmo', 'Aparece {A1}, de touca. A música foi até o fim, por educação. Teve café, e ninguém tocou no assunto.', 'q+1 s+1'],
  ['derrubar', 'Derrubar um vaso', 'Pegou na viola. Foi uma carreira curta, de três noites. No lugar nasceu um gerânio, no meio da calçada.', 's+1 q+1', [1950, 'O gerânio da calçada fez oito anos. Ninguém plantou, dizem. Plantei eu, com pontaria ruim.']]]];
S.guerra = [1945, 'd', 'A2', 'A guerra acabou. A rua inteira saiu para a calçada com panela, sino e um trombone que ninguém sabia que existia.', [
  ['vento', 'Bater todas as portas', 'Quatro portas, duas janelas e o alçapão, no compasso das panelas. Caiu uma telha, de alegria.', 'q+2 p-1'],
  ['luz', 'Acender tudo', 'Acendi até o que não tinha lâmpada. {A2} viu a conta no fim do mês e pagou sem reclamar.', 'q+2'],
  ['esconder', 'Guardar um pouco do barulho', 'Ficou um eco no sótão. É pequeno. Não ocupa lugar.', 's+2', [1986, 'Dia quieto. Do sótão saiu um barulho de panela, de 1945. {A4} subiu para ver. Não tinha panela.']]]];
S.foto = [1948, 'd', 'A2K2', 'Veio o fotógrafo. A família está dura na minha frente, sem respirar. Ele pede: “Não se mexam.” Eu também tento.', [
  ['quieta', 'Não me mexer', 'Saí séria. Naquele tempo todo mundo saía sério.', 'q+1 p+1', [2022, '{A5} achou uma foto minha de 1948 numa feira de antiguidades. “Olha como ela era nova.” E me olhou como quem pede desculpas.']],
  ['vento', 'Levantar a cortina', 'No retrato aparece uma pessoa a mais, na janela. É a cortina. Explicaram isso às visitas durante anos, sem convencer nenhuma.', 's+2'],
  ['derrubar', 'Soltar uma telha', 'Saíram todos olhando para cima, de boca aberta. É o retrato mais bonito que fizeram deles.', 'q+2 p-1']]];
S.radio = [1950, 't', 'A2K2', 'Final de campeonato no rádio, com a rua inteira na minha sala. Basta o empate. Faltam onze minutos, e eu estou com um pressentimento.', [
  ['apagar', 'Apagar a luz da rua', 'O rádio morre com o jogo empatado. Soltaram rojão, dançaram e dormiram campeões. Só souberam na segunda-feira.', 'q+3 s+2', [2014, 'Semifinal na televisão. No quarto gol, tentei apagar a luz outra vez. O celular de {K5} tinha bateria.']],
  ['segurar', 'Segurar todo mundo', 'Depois do silêncio, aguentei vinte e duas pessoas encostadas nas minhas paredes. Ninguém foi embora até escurecer.', 'p-1 q+2'],
  ['quieta', 'Deixar tocar', 'Nunca ouvi tanta gente fazer tão pouco barulho. {K2}, 7 anos, perguntou se ainda podia comer o bolo da festa. Podia.', 'q+1 s+1']]];
S.geladeira = [1956, 'd', 'A2', 'Chegou a geladeira. Passou pelo portão, passou pela varanda e não passa pela porta. São seis homens, um palpiteiro e eu.', [
  ['segurar', 'Abrir mais dois dedos', 'Respiro fundo, para fora. Passou, com um pouco da minha tinta de cada lado. Todo mundo deu parabéns ao palpiteiro.', 'p-1 q+1'],
  ['emperrar', 'Não ceder', 'Ficou na varanda até a família ir embora. Era a água gelada mais visitada do bairro.', 'q+2'],
  ['quieta', 'Deixar tirarem a janela', 'Entrou pela janela, igual ladrão. Ela tremia de noite. Eu fingia que não ouvia.', 's+1 q+1']]];
S.sofa = [1962, 'n', 'K2A2', '{Z} veio visitar {K2}. Conversam no meu sofá das sete às nove, com {A2} sentad[A2:o|a] no meio, lendo o jornal. O jornal é de terça. Hoje é sexta.', [
  ['apagar', 'Apagar a luz', 'Dez segundos. Quando voltou, estava todo mundo no mesmo lugar, e o jornal, de cabeça para baixo.', 'q+1 s+2'],
  ['ranger', 'Ranger na cozinha', '{A2} vai ver o que é. Levo até o quintal, de rangido em rangido. Rendeu quatro minutos de assunto.', 'q+2 s+1'],
  ['quieta', 'Ler o jornal também', 'Notícia velha, mas boa. Às nove em ponto o jornal se dobra e a visita vai embora sem ter terminado uma frase.', 'q+1 p+1']]];
S.lua = [1969, 'n', 'A3', 'Tem um homem andando na Lua. A televisão pifou, e catorze pessoas subiram no meu telhado para ver direto.', [
  ['segurar', 'Segurar os catorze', 'Todos olhando para cima, e eu olhando para eles. Ninguém viu homem nenhum. Ninguém quis descer.', 'q+2 p-1'],
  ['apagar', 'Apagar as luzes da rua', 'Ficou um céu que a rua não via desde 1939. {A3} jurou que tinha um pontinho acenando.', 'q+2 s+1'],
  ['derrubar', 'Soltar uma telha', 'Desceram correndo. Ficamos só eu e a Lua, que também está com gente em cima sem ter convidado.', 's+2']]];
S.junina = [1974, 'n', 'K3A3', 'Festa junina na rua. A fogueira está perto da minha varanda, e eu sou, para todos os efeitos, lenha.', [
  ['vento', 'Virar o vento', 'A fumaça foi toda para a casa da vizinha. Pedi desculpas. Não muitas.', 'p+1 s+1'],
  ['agua', 'Soltar a calha', 'Apagou a fogueira, molhou a quadrilha e a noiva. Dançaram descalços no barro. Todo ano pedem para repetir.', 'q+2', [2004, 'Voltou a ter festa junina na rua. Um senhor pediu água na fogueira, “como em 1974”. Eu tinha um pouco guardada na calha.']],
  ['segurar', 'Aguentar o calor', 'Estalei a noite inteira e acharam que era a fogueira. Perdi a tinta de um lado e ganhei bandeirinha.', 'p-2 q+2']]];
S.boletim = [1978, 't', 'K3', '{K3}, 12 anos, tirou 2 em Matemática e anda pelo corredor procurando um lugar para o boletim.', [
  ['esconder', 'Abrir uma fresta no rodapé', '[K3:Ele|Ela] olha a fresta, olha para os lados e enfia. Somos cúmplices. Cada um ficou com 1.', 's+2 #boletim'],
  ['derrubar', 'Soltar na frente de {A3}', 'Silêncio. Depois {A3} senta no chão do corredor e explica fração com uma laranja. {K3} entendeu a fração e comeu a laranja.', 'q+2'],
  ['ranger', 'Ranger em cada esconderijo', 'Escondeu, eu rangi. Mudou de lugar, eu rangi. No quarto lugar [K3:ele|ela] foi estudar, de raiva.', 'q+1 s+1']]];
S.cometa = [1986, 'n', 'A4K4', 'O cometa passa de 76 em 76 anos. A rua acordou às quatro da manhã para ver. Está nublado.', [
  ['apagar', 'Apagar o poste', 'Não ajudou nada, mas ninguém quis voltar para dentro. Viram o dia nascer, que passa sempre e quase ninguém vê.', 'q+2'],
  ['luz', 'Fingir um cometa', 'Um reflexo na antena, de raspão, por três segundos. Dezenove testemunhas. Um senhor chorou. Não me orgulho. Me orgulho, sim.', 'q+2 s+2'],
  ['quieta', 'Anotar na viga', 'Volta em 2062. Fiz um risquinho na madeira, para não esquecer.', 's+1 q+1 cmt']]];
S.telefone = [1994, 'd', 'A4', 'Instalaram o telefone, depois de nove anos na fila. A casa inteira senta em volta e espera. Toca. É engano.', [
  ['quieta', 'Deixar falarem', 'Durou quarenta minutos. Era uma senhora chamada Ivone, que também tinha acabado de instalar. Passou a ligar todo Natal.', 'q+2', [2007, 'O telefone tocou. Era a Ivone, do engano de 1994, querendo saber quem mora aqui agora.']],
  ['emperrar', 'Enrolar o fio', 'Só chega até a cozinha. Desde então, toda ligação tem plateia e palpite.', 'q+2'],
  ['ranger', 'Ranger no meio da ligação', '“Tem mais alguém na linha?”, pergunta a senhora. “É a casa”, diz {A4}. Ela me mandou um abraço.', 'q+1 s+1']]];
S.virada = [1999, 'n', 'A4', '31 de dezembro de 1999. Disseram que à meia-noite vai apagar tudo. {A4} encheu de água o tanque, os baldes e três panelas.', [
  ['apagar', 'Apagar tudo à meia-noite', 'Onze segundos. Um grito de “eu avisei”, treze pessoas abraçadas no escuro. Acendi. Foi a melhor piada do milênio, e tive que rir sozinha.', 'q+1 s+2'],
  ['luz', 'Deixar tudo aceso', 'Meia-noite e um, tudo aceso. {A4} ficou um pouco decepcionad[A4:o|a]. Tomaram banho de panela até o dia 6, para aproveitar.', 'q+2'],
  ['segurar', 'Segurar um rojão', 'Veio direto para o meu telhado. Parei com a calha. Ninguém viu, e eu entrei no século com um furo.', 'p-1 s+1 q+1']]];
S.internet = [2008, 'n', 'A5B5', 'A internet não chega no quarto dos fundos. Dizem que a culpa é das minhas paredes, que têm trinta centímetros. Obrigada.', [
  ['emperrar', 'Engrossar às oito', 'Às oito o sinal cai. Às oito e cinco estão todos na mesa, falando mal do sinal. Passei a fazer isso toda quinta.', 'q+3 s+1', [2023, '{K5} explicou a um amigo que quinta é dia de jantar junto. Ninguém lembra quem inventou.']],
  ['segurar', 'Afinar uma parede', 'Perdi cinco centímetros e {A5} ganhou uma reunião. Não sei se foi bom negócio.', 'p-1 q+1'],
  ['quieta', 'Continuar grossa', 'Só pega perto da janela da sala. Vivem todos no mesmo metro e meio, encostados, cada um no seu assunto. Quase um abraço.', 'q+2']]];
S.quarentena = [2020, 'm', 'A5B5K5', 'Ninguém mais sai. Em 94 anos, é a primeira vez que fica todo mundo em casa. Eu não sabia onde pôr tanta gente, nem tanto medo.', [
  ['luz', 'Esticar a luz da manhã', 'Sol na mesa às sete, na sala às dez, no quarto às três. {B5} percebeu e foi seguindo, com a cadeira.', 'q+3'],
  ['segurar', 'Não deixar nada quebrar', 'Não podia vir ninguém consertar. Segurei cano, fio e telha por dois anos. Depois caiu a calha inteira, de alívio.', 'q+2 p-1'],
  ['ranger', 'Fazer companhia às três', 'De madrugada tem sempre alguém na cozinha. Estalo baixinho. “Você também?”, pergunta {A5}.', 'q+2 s+1']]];
S.robo = [2022, 'd', 'K5', 'Compraram um robô redondo que limpa o chão e bate em mim o dia inteiro. Deram um nome para ele. Para mim, em 96 anos, {?osv:só deram um, e foi Osvaldo|ninguém deu}.', [
  ['vento', 'Inclinar o chão', 'Meio grau, para o lado da rua. Ele saiu limpando, passou o portão e dobrou a esquina. Voltou no colo do porteiro do prédio.', 'p-1 s+2'],
  ['esconder', 'Prender embaixo da estante', 'Rodou a noite inteira no mesmo lugar, pensando na vida. De manhã fizeram festa quando acharam. Para ele.', 's+1 q+1'],
  ['ranger', 'Fazer amizade', 'Ele bate, eu estalo. Ele bate, eu estalo. {K5} gravou e disse que a gente conversa.', 'q+2']]];
// a vida sua que nasce aqui: o ano é o do nascimento dela
S.nasce = [2026, 'm', 'A5B5L', 'Trouxeram {L} da maternidade. Três quilos e pouco. Olhou para o teto com muita atenção. O teto sou eu.', [
  ['luz', 'Baixar a luz do quarto', 'Deixo da cor de quando ainda não é dia. {L} abre um olho, confere e dorme. Passei no teste.', 'q+2 nas'],
  ['quieta', 'Não ranger a noite toda', 'Prendi todos os rangidos que eu tinha. De manhã soltei tudo de uma vez, e {L} achou graça.', 'q+2 s+1 nas'],
  ['vento', 'Mandar um vento de leve', 'Entra pela janela e mexe no cobertor. {L} estica a mão para pegar. Já vi muita mão assim. Essa eu guardei.', 'q+1 s+2 nas']]];

// ==== ATRÁS DO RODAPÉ: n o nome · v o que acontece quando aparece
X.OBRA = [2024, 'd', 'A5K5', ['{A5} chamou um marceneiro para trocar o rodapé. Eu sabia que esse dia vinha. Atrás dele estão as minhas coisas: {lista}.', 'Deu infiltração. Juro que não fui eu. Vão ter que tirar o rodapé, e atrás dele estão as minhas coisas: {lista}.', '{K5} bateu na parede e ouviu um som oco. Já foi buscar a chave de fenda. Atrás do rodapé estão as minhas coisas: {lista}.']];
X.OBRAO = [['derrubar', 'Soltar tudo', '', 'q+3 s-2'], ['esconder', 'Soltar uma só', 'O resto fica. Ainda não terminei de olhar.', 'q+2'], ['segurar', 'Segurar o rodapé', 'O martelo sobe, o martelo desce, o prego entorta. “Deixa esse pedaço”, diz {A5}. Isso mesmo. Deixa esse pedaço.', 's+3']];
X.COISA = {
  tijolo: { n: 'um tijolo', y: 1926, v: 'O marceneiro examinou o tijolo de 1926, disse que era de sustentação e mandou pôr de volta.' },
  moeda: { n: 'uma moeda', y: 1926, v: '{K5} tentou comprar uma bala com a moeda de 1926. O homem da venda aceitou e não teve coragem de gastar.' },
  mala: { n: 'uma mala de navio', y: 1926, v: 'Na mala de 1926 tinha a chave de outra casa, do outro lado do mar. Espero que ela esteja bem.' },
  dente: { n: 'um dente', y: 1932, v: 'O dente de 1932 assustou o marceneiro e encantou {K5}, que jogou de volta no telhado e fez um pedido.' },
  sapato: { n: 'um pé de sapato', y: 1944, v: 'Mandaram a foto do sapato de 1944 para {K2}. A resposta: “Fui descalç[K2:o|a] para a escola por causa disso.”' },
  alfinete: { n: 'cento e doze alfinetes', y: 1944, v: 'Os alfinetes do alfaiate saíram quase todos no dedo do marceneiro. Eu avisei em 1944.' },
  regras: { n: 'onze regras', y: 1964, v: 'As regras da pensão foram para a parede da sala. A 7, que proíbe cantar, já foi descumprida três vezes.' },
  boletim: { n: 'um boletim', y: 1978, v: '{K3}, 58 anos, veio buscar o boletim de 1978. Dá aula de Matemática. Pediu que isso ficasse entre nós.' },
  colher: { n: 'uma colher de pedreiro', y: 1982, v: '{A5} olhou a colher de 1982 e disse que dava para fazer só um puxadinho. Fechei as janelas.' },
  violao: { n: 'um violão', y: 1982, v: 'O violão de 1982 continua desafinado na mesma música.' },
  postal: { n: 'um cartão-postal', y: 1992, v: 'O postal de {K2} voltou para a geladeira. Deram o soco embaixo da janela. Fechei.' },
  chave: { n: 'uma chave de carro', y: 1997, v: 'A chave de 1997 não abre mais carro nenhum. Mandaram para {A4} e {B4}, que puseram numa moldura.' },
  laudo: { n: 'um laudo', y: 2003, v: 'O laudo de 2003 dizia que eu não passava de 2010. {A5} leu em voz alta e bateu três vezes na madeira. Na minha.' },
  nota: { n: 'uma nota de réis', y: 2016, v: 'A nota de réis apareceu dobrada em quatro. {K5} disse que sabia. Ninguém tinha perguntado.' }
};

// ==== A PROPOSTA E OS FINAIS
X.PROP = [2026, 't', 'A5', ['Um homem de capacete limpo me mediu com um raio vermelho. Querem um prédio de 22 andares aqui. {A5} disse que ia pensar e olhou para o teto.', 'Chegou uma proposta num envelope grosso. Dá para três casas novas. {A5} leu na cozinha, em voz baixa, para eu não escutar. Eu escuto desde 1926.', 'Faço cem anos hoje. Ninguém sabe. Veio um rapaz de gravata com a maquete de um prédio. No lugar onde eu fico, ele pôs uma arvorezinha de espuma.']];
X.PROPO = [
  ['ranger', 'Ranger com tudo', ['Range a cumeeira, range o porão, range até o que era mudo. O homem da proposta guardou a caneta.', 'Usei os cem anos de uma vez. Pararam dois cachorros e um ônibus.'], ''],
  ['luz', 'Acender todas as luzes', ['As duas janelas, a varanda, o sótão. Da esquina dá para ver. Começou a parar gente na calçada.', 'Acendo cada cômodo, na ordem em que foram felizes. Demorou. {A5} foi andando atrás, sem apagar nenhum.'], ''],
  ['quieta', 'Soltar o corpo', ['Uma viga, depois a outra, bem devagar. Cem anos segurando. Eles vão entender.', 'Paro de segurar. Não cai nada. Só fica tudo um pouco mais leve, como no fim de uma visita.'], '']];
// n título · p a pista na porta dos modos · t parágrafos ({X} quem comprou, {gente} quem veio, {coisas} o que ainda estava escondido) · f o último pensamento
X.FIM = {
  demolida: { n: 'A rua inteira veio', ic: '🧱', p: 'Solte o corpo no fim. A rua inteira vem.', t: ['Marcaram para uma terça, às nove. Às oito a calçada já estava cheia. {gente}', '{?tem:Quando a parede da sala desceu, saiu tudo de uma vez: {coisas}. Acabaram os meus segredos, e ninguém ficou bravo.|Cada um levou uma coisa: uma telha, a maçaneta, o número. Alguém pediu um pouco de poeira, num pote.}'], f: 'Nunca tinham se visto. Ficaram conversando até de noite, no lugar onde era a sala. Continuei sendo a sala por mais umas horas.' },
  batente: { n: 'Só o batente', ic: '📏', p: 'Alguém mediu a altura no batente e não esqueceu.', t: ['O prédio foi feito. Antes disso, alguém veio com um serrote e pediu licença. Para mim.', '{X} levou o batente da cozinha no ônibus, em pé, como um passageiro. Agora ele fica na sala, sem porta nenhuma em volta, e as crianças medem a altura ali.'], f: 'Uma delas fica na ponta dos pés. Ranjo.' },
  tombada: { n: 'Patrimônio', ic: '🏛️', p: 'Andorinha no beiral e segredo no sótão contam a favor.', t: ['Puseram uma placa do lado da minha porta. É proibido me derrubar, me esticar e encostar bicicleta.', '{?tom:Foi por causa das andorinhas. Tudo bem. Eu também gosto mais delas.|{?tom2:Foi por causa do sótão. As escolas vêm às quintas contar os sete riscos. Sempre alguém pergunta se são só sete.|Foi por causa da fachada, dizem. É que não viram a cozinha às seis e dez.}}'], f: 'Chamam isso de tombar. É a palavra que arrumaram para dizer que eu fico de pé.' },
  comprada: { n: 'De volta', ic: '🔑', p: 'Quem cresceu aqui ainda passa na calçada e conta as janelas.', t: ['O prédio ofereceu mais. {A5} vendeu para {X}, {X.i} anos, que cresceu aqui. Assinaram na mesa da cozinha.', '{?bt:{X} foi até o batente, tirou os sapatos e pediu para alguém medir. Deu um centímetro a menos que da última vez. Ranjo embaixo do calcanhar: dois.|Na primeira noite, {X} atravessou o corredor no escuro, sem encostar em nada, e parou para ouvir.}'], f: 'Ranjo. “Sou eu”, diz [X:ele|ela]. Eu sei.' },
  pousada: { n: 'Volte sempre', ic: '🛎️', p: 'Fama de mal-assombrada atrai hóspede.', t: ['Agora tenho seis quartos, café até as dez e nota 4,8. Tiraram dois décimos pelo rangido.', '{?osv:O quarto mais pedido é o do sótão. Na porta está escrito OSVALDO.|{?fam:O quarto mais pedido é o do corredor, por causa do vídeo. Cobram um pouco mais. Eu apago a luz de graça.|O quarto mais pedido é o que pega sol às seis e dez. Ninguém calculou.}}'], f: 'Toda noite é a primeira noite de alguém. Não relaxo mais.' },
  teimosa: { n: 'A teimosa', ic: '🏢', p: 'Casa em pé que range alto não sai do lugar.', t: ['{A5} não vendeu. Fizeram o prédio em volta: 22 andares, com um recorte do meu tamanho.', 'De manhã ele faz sombra em mim. De noite eu deixo a varanda acesa, e quem chega tarde lá de cima acha o portão por minha causa. {?lad:No décimo primeiro mora uma menina que me desenha com sete janelas.|No décimo primeiro mora uma menina que me dá boa-noite pela janela.}'], f: 'Dizem que eu estou no meio do prédio. Eu cheguei primeiro. É ele que está em volta.' },
  viagem: { n: 'A mudança', ic: '🚚', p: 'Casa firme aguenta até estrada.', t: ['Numeraram as minhas tábuas a giz, de 1 a 4.212, e me puseram em três caminhões. Cem anos parada, e eu não sabia que existia morro.', 'Me montaram de novo num sítio, com vista. {?c1a:Sobrou um tijolo. Olharam para o tijolo, olharam para mim e não comentaram.|Sobrou uma tábua. Olharam para a tábua, olharam para mim e não comentaram.}'], f: 'Passei a vida vendo mudança. Não sabia que dava esse frio nas vigas.' },
  biblioteca: { n: 'Casa cheia', ic: '📚', p: 'Casa querida, com todas as luzes acesas.', t: ['{A5} me deu para o bairro. Virei biblioteca: cinco mil livros e trinta crianças por tarde, quase todas descalças.', 'Pedem silêncio na entrada e esquecem na sala. A menor esconde o livro preferido atrás do rodapé, para ninguém pegar antes dela.'], f: 'Eu seguro.' }
};
// demolida: quem de cada fio apareceu na calçada
X.VEIO = {
  ct: '{?ctk:{K2} e {Z} vieram de ônibus.|{?ct=foi:{K2} e {Z} trouxeram a família inteira.|{?ct=esc:{K2} ficou olhando para o corredor, sem saber por quê.|{K2} trouxe arroz para todo mundo.}}}',
  go: '{?gok:{K2} veio com o balde e a colher.|{K2} olhou o telhado e disse “bom serviço”, outra vez.}', mg: '{?mgc:{K5} fez uma cerquinha em volta do broto da mangueira.|A neta de {K1} trouxe uma muda que já nasceu torta.}',
  la: '{K5} ficou na frente, com uma lata de 1930 no colo.', fa: 'O neto do professor trouxe o gravador e pediu um último sinal.', an: 'As andorinhas já tinham se mudado para o beiral da frente. Reclamando.',
  bt: '{K3}, 60 anos, assistiu na ponta dos pés.', po: '{A4} e {B4} {?junto:chegaram de mãos dadas|chegaram um de cada lado e ficaram no meio}.', ho: '{H} ficou vigiando a esquina, para o caso de precisar despistar alguém.' };
X.COMETA = 'Em 2062 passa o cometa. Está anotado na viga.';
X.NASCEU = '{L} nasceu aqui. O resto dessa história você já conhece.';
// a casa cutucada fora de hora
X.TOQUE = ['Ranjo. Ninguém olhou.', 'Estalei uma viga. Foi de propósito.', '“É a madeira”, disse alguém lá dentro.', 'Só estou me ajeitando.', 'Faz cócega na veneziana.', 'Passou um gato e me cumprimentou.', 'Isso aí é o beiral. Cuidado.', 'Dei uma piscada. Foi rápida.'];
// na vida comum, para quem já foi a casa: uma linha, no máximo uma vez
X.VIDA = ['Você passou por uma casa antiga e a porta rangeu. Você respondeu “bom dia” antes de pensar.', 'Numa casa velha, a luz da varanda acendeu quando você passou. Você agradeceu. Não tinha ninguém.', 'Você viu uma casa antiga entre dois prédios e teve a impressão de que ela estava prestando atenção.'];
})();
