/* BoboLife — Ser ET (1 de 3): os textos. Um pesquisador de outro planeta passa sete dias disfarçado na casa de uma família brasileira.
   S(id, dias, lugar, quem aparece, texto, [[opção, o que acontece, quanto o disfarce solta], ...], [conclusões para o relatório], { v visitas, h hora })
     dias: 1 chegada (segunda) · u de terça a sexta · s sábado · d domingo. h: 0 manhã, 1 tarde, 2 noite. v: em quais das três visitas cabe ('' todas)
   Nomes: {V} a avó, {M} a dona da casa, {P} o tio, {T} a tia, {J} a jovem, {C} o menino, {Z} o vizinho, {D} o cachorro, {N} o nome de campo. {o|a} é o modelo do disfarce.
   Conclusão não leva nome de ninguém: ela sai no relatório, fora da cena. As posições das conclusões ficam guardadas no meta: acrescente no fim. */
'use strict';
(function () {
const B = window.B, ET = B.sys.et = {}, L = ET.L = {}, IDS = ET.IDS = [];
const S = (id, d, lu, q, t, o, c, x) => { L[id] = Object.assign({ id, d, lu, q, t, o, c, v: '', h: 1 }, x); IDS.push(id); };

// ===== SEGUNDA: A CHEGADA
S('palma', '1', 'portao', 'D', 'O endereço é este. Não há campainha. O manual diz: “aproxime-se e anuncie-se”.', [
  ['Bater palma', 'Três palmas. Uma cortina mexe, um cachorro late e alguém grita “já vai!”. Funcionou. Você não sabe por quê.', 0],
  ['Gritar o seu nome e a sua função', 'A rua inteira sai na janela. Agora todos sabem que {N} chegou e é “da pesquisa”.', 1],
  ['Esperar em silêncio até ser percebid{o|a}', 'Quarenta minutos de pé, sem piscar. O vizinho já ligou para três pessoas.', 1]
], ['Para abrir um portão, aplaude-se. O portão não faz nada para merecer.', 'O humano aplaude a casa antes de entrar. Aplaude igual se a casa for feia.'], { v: '1', h: 0 });
S('origem', '1', 'portao', 'M', '{M} abre o portão. “{N}? {SOB}” Ela aperta os olhos. “E você é de onde?”', [
  ['“De longe, mas já me acostumei”', '“Ah, longe mesmo. Meu cunhado morou lá.”', 0],
  ['Apontar para a sua estrela', 'É de dia. Você aponta para o sol, mais ou menos. {M} diz que lá deve ser quente.', 1],
  ['“Da mesma galáxia que a senhora”', '“Senhora está no céu!” Você confirma que, tecnicamente, todas estão.', 1]
], ['Todo humano procura um parente em comum com quem acabou de conhecer. Costuma achar.', '“Longe” é um lugar. Muita gente já morou lá.'], { v: '1', h: 0 });
S('cafe', '1u', 'cozinha', 'M', '“Aceita um cafezinho?” O líquido é preto, está a 90 graus e já está na sua mão.', [
  ['Aceitar', 'Queima. Você diz “que delícia”. Vem outro.', 0],
  ['Recusar: você não tem sede', 'A colher para no ar. {M} pergunta se você está passando mal ou se é alguma coisa com ela.', 1],
  ['Perguntar para que serve', '“Pra tomar, ué.” Depois ela fica olhando para a própria xícara, sem tanta certeza.', 1]
], ['O cafezinho não é uma bebida. É uma pergunta, e só existe uma resposta.', 'A xícara é pequena para que a visita possa ser servida nove vezes.'], { h: 0 });
S('vontade', '12', 'sala', 'M', '“Fica à vontade, a casa é sua!”, diz {M}.', [
  ['Sentar na pontinha do sofá', 'Perfeito. Você ocupa nove centímetros de sofá pelas próximas duas horas.', 0],
  ['Abrir a geladeira e escolher', 'A família prende a respiração. Era modo de dizer.', 1],
  ['Pedir a escritura', 'Se a casa é sua, falta o documento. {M} ri muito. Você espera. Ela para de rir.', 1]
], ['“A casa é sua” só é dito por quem não pretende entregar a casa.', 'Ficar à vontade exige coluna reta, mãos no colo e recusar água duas vezes.']);
S('bagunca', '12', 'sala', 'M', '“Não repara a bagunça!” Você olha em volta. Está tudo limpo.', [
  ['“Que bagunça? Imagina!”', '{M} fica feliz e pede desculpas por mais seis cômodos.', 0],
  ['Procurar a bagunça com atenção', 'Você acha: uma meia, atrás da porta. Entrega para ela. {M} fica da cor da meia.', 1],
  ['“Não reparei em nada”', '“Não reparou que eu limpei?” Você tinha reparado. Agora é tarde.', 1]
], ['Limpa-se a casa por três horas para poder pedir desculpas pela sujeira.', '“Não repara” é a frase que mais me fez reparar.']);
S('sapato', '1u', 'portao', 'MV', 'Na porta há cinco pares de chinelo. Você está de sapato.', [
  ['“Precisa tirar?”', '“Que isso, pode entrar assim mesmo!” Ela olha para o seu sapato. Você tira. Era isso.', 0],
  ['Entrar de sapato, já que pode', 'Podia. Dona {V} vem atrás de você com um pano, sorrindo.', 1],
  ['Tirar os sapatos e os pés', 'Vieram juntos. Você diz que o sapato é apertado. {M} entende perfeitamente.', 1]
], ['Pergunta-se se precisa tirar o sapato. A resposta é não. Tira-se o sapato.', 'O chinelo de visita não pertence a ninguém e tem o formato do pé de todos.'], { h: 0 });
S('beijo', '1u', 'sala', 'T', 'A tia {T} vem na sua direção com o rosto de lado. O manual não diz quantos beijos são.', [
  ['Dar um e esperar com a bochecha ali', 'Vem o segundo. Os narizes quase batem. Está certo: ninguém sabe mesmo.', 0],
  ['Perguntar quantos são antes de começar', 'Abre-se um debate. Um, dois, três para casar. Você passa o debate inteiro com a bochecha no ar.', 1],
  ['Apertar o nariz dela', 'Você confundiu com a campainha que faltava. Ela ri de nervoso.', 1]
], ['Ninguém sabe quantos beijos são. Descobre-se no meio, com o nariz.', 'O beijo de oi é dado no ar, ao lado da pessoa. O ar não comenta.'], { h: 0 });
S('wifi', '1u', 'sala', 'MCP', 'Você pede a senha do wi-fi. {M} vira o aparelho, {C} grita do quarto e o tio {P} explica: “tudo minúsculo, menos o B”.', [
  ['Errar três vezes e dizer “agora foi”', 'Não foi. Você passa a semana sem internet, como um adulto.', 0],
  ['Acertar de primeira, sem olhar', 'São 22 letras. {C} aparece na porta só para ver quem é você.', 1],
  ['Dizer que o seu corpo já tem sinal', '“Então compartilha!” Você compartilha. A casa inteira passa a receber o boletim de Saturno.', 1]
], ['A senha do wi-fi é o maior segredo da casa. Fica num papel colado no aparelho.', 'A senha é ditada aos gritos e termina com “tudo junto”. Nunca é tudo junto.']);
S('colchao', '1', 'sala', 'MJ', 'Não sobrou cama. “A gente dá um jeito”, diz {M}.', [
  ['“Qualquer cantinho está bom”', 'Em cinco minutos surgem um colchão, dois lençóis que nunca se viram e um travesseiro da espessura de uma carta. Deu-se.', 0],
  ['Perguntar qual é o jeito', 'Ela não sabe. O jeito só aparece quando já está sendo dado.', 1],
  ['Avisar que dorme em pé', 'Às três, {J} vai beber água e encontra você no corredor, em pé, de olhos abertos. Pede desculpas e volta.', 1]
], ['“Dar um jeito” é o nome da engenharia local. Não tem projeto. Fica pronto antes do nosso.', 'Pergunta-se se a visita dormiu bem. A visita, com o pescoço torto, responde que dormiu feito pedra.'], { h: 2 });
S('cresceu', '1', 'portao', 'C', 'Nove anos. {C} tem barba e a sua altura. “Lembra de mim?”', [
  ['“Nossa, como você cresceu!”', 'Ele já ouviu isso quatro mil vezes. Agradece como quem paga uma conta.', 0],
  ['“Você tem 47 centímetros a mais”', 'Vão medir no batente da porta. São 47. Todo mundo para de sorrir.', 1],
  ['“Você me fez 312 perguntas. Trouxe as respostas”', 'Ele pede para ver. São dois cadernos. Ele lê o primeiro ali mesmo, em pé.', 1]
], ['Os adultos se espantam porque a criança cresceu. É a única coisa que ela fez o tempo todo.', '“Lembra de mim?” só tem uma resposta certa. A outra custa a tarde.'], { v: '2', h: 0 });
S('mudou', '1', 'sala', 'T', '“Você não mudou nada!”, diz a tia {T}. É verdade. É o mesmo disfarce.', [
  ['“Você também não!”', 'Ela mudou o cabelo, os óculos e o marido. Agradece assim mesmo.', 0],
  ['“É o mesmo modelo. Só trocaram a cola”', '“Me passa o nome dessa cola”, diz ela, séria, com a mão no pescoço.', 1],
  ['Listar o que mudou nela', 'Você chega ao item quatro. O aperto no seu braço fica mais forte a cada item.', 1]
], ['“Você não mudou nada” se diz a quem mudou. Quem não mudou não ouve nada.', 'Depois dos quarenta, o elogio preferido é uma mentira sobre o tempo.'], { v: '2', h: 1 });
S('pote', '1', 'cozinha', 'MT', 'Na mala, o pote de sorvete que {M} emprestou na última visita. Potes têm regras.', [
  ['Devolver com alguma coisa dentro', 'Biscoitos. {M} segura o pote como quem reencontra um filho.', 0],
  ['Devolver vazio, limpo e etiquetado', 'Ela olha dentro do pote. Olha para você. Olha dentro de novo.', 1],
  ['Dizer que perdeu', 'Um minuto de silêncio. A tia {T} vira para a parede o porta-retrato em que você aparece.', 1]
], ['O pote de sorvete nunca contém sorvete. Contém feijão e uma lição.', 'Pote emprestado volta com alguma coisa dentro. Vazio, é declaração de guerra.'], { v: '2', h: 1 });
S('interfone', '1', 'portao', 'M', 'Agora o portão tem interfone, câmera e um botão que brilha.', [
  ['Bater palma assim mesmo', 'A câmera vira para você. De dentro, alguém grita “já vai!”. Há tecnologias que não se substituem.', 0],
  ['Olhar para a câmera com os três olhos', 'O aplicativo pergunta a {M} se ela reconhece esse rosto. Ela marca “parente”.', 1],
  ['Apertar tudo, por garantia', 'Você acende a luz, abre a garagem do vizinho e molha um carteiro.', 1]
], ['Instalaram interfone, câmera e botão. Continuam gritando do portão.', 'O humano compra uma tranca de três voltas e deixa a chave com o vizinho.'], { v: '3', h: 0 });
S('centenaria', '1', 'sala', 'V', 'Dona {V} está na mesma cadeira. No documento, tem cento e seis anos.', [
  ['Pedir a bênção', '“Deus te abençoe. Senta, que você está branco. Ou verde, que eu não enxergo mais direito.” Enxerga, sim.', 0],
  ['Perguntar quanto tempo ela ainda dura', '“Mais que você, se continuar com essa cola.” A sala ri. Você, não.', 1],
  ['Procurar a data de validade na nuca dela', 'Ela segura a sua mão no ar. “Aqui, não.”', 1]
], ['A bênção se pede em meia palavra e se responde em meia palavra. É a senha mais antiga que encontrei.', 'Quem fica muito velho pode dizer o que quiser. Os outros passam a vida treinando para isso.'], { v: '3', h: 1 });
S('visor', '1', 'cozinha', 'M', '{M} estende o celular: “Sumiu tudo. E eu não mexi em nada.”', [
  ['“Aperta aqui. Pronto, voltou”', '“Eu tinha feito isso.” Você concorda. É a resposta certa.', 0],
  ['Perguntar em que ela mexeu', '“EM NADA.” O cachorro se retira.', 1],
  ['Interrogar o aparelho', 'Ele conta tudo: quarenta e um toques no mesmo lugar. Você promete não dizer a ninguém.', 1]
], ['Ninguém mexeu em nada. As coisas somem por vontade própria.', 'A mãe levou dois anos ensinando o filho a segurar a colher. O filho, ensinando o celular, perde a paciência em quatro minutos.'], { v: '3', h: 1 });

// ===== DE TERÇA A SEXTA
S('fila', 'u', 'fila', 'Z', 'Uma fila na calçada. Dezoito pessoas. Nenhuma placa.', [
  ['Entrar e perguntar para que é', '“Não sei, mas deve ser bom, olha o tamanho.” Uma hora e meia depois, você descobre: era a continuação de outra fila.', 0],
  ['Ir até a frente investigar', 'Dezoito pessoas dizem “ô!” ao mesmo tempo. Nunca tanta gente concordou sobre você.', 1],
  ['Perguntar ao último por que ele está ali', 'Ele abre a boca, pensa, fecha e vai para casa. O último agora é você.', 1]
], ['A fila não precisa de motivo. O motivo é a fila.', 'Dezoito humanos em linha reta esperam em paz. Dois, lado a lado, já discutem quem chegou primeiro.'], { h: 0 });
S('elevador', 'u', 'elevador', 'Z', 'Elevador do prédio da tia {T}. Entra um vizinho dela. São oito andares e nenhum assunto.', [
  ['“Será que chove?”', '“Diz que vem uma frente fria.” Pronto. Vocês são íntimos.', 0],
  ['Olhar para ele em silêncio', 'Ele desce no terceiro. Mora no oitavo.', 1],
  ['Explicar como funciona a chuva', 'Você chega à condensação no quinto andar. Ele segura a porta para você terminar, por educação e por medo.', 1]
], ['Dentro do elevador só existe o clima.', 'O humano aguenta calor, imposto e domingo. Não aguenta oito andares em silêncio.'], { h: 0 });
S('marcar', 'u', 'rua', 'MT', 'Uma conhecida abraça {M} na calçada. “Sumida! A gente tem que marcar!”', [
  ['“Tem mesmo! Vamos marcar!”', 'As duas se despedem radiantes. Nada foi marcado. Era isso.', 0],
  ['Abrir a agenda: “quinta, às 15h?”', 'O sorriso congela. Ela procura ajuda nos olhos de {M}. Nunca tinham chegado tão longe.', 1],
  ['Perguntar o que será marcado', '“A gente marca de marcar”, explica ela, e atravessa a rua correndo.', 1]
], ['“Vamos marcar” é um jeito de se despedir. Quem tira a agenda estraga tudo.', 'Há encontros combinados para nunca acontecer. São os mais animados.'], { h: 0 });
S('chegando', 'u', 'sala', 'J', '{J} diz ao telefone: “Tô chegando!” Ela está de toalha.', [
  ['Não ver a toalha', 'Ela agradece com os olhos. Quarenta minutos depois sai de casa, “virando a esquina”.', 0],
  ['Informar que ela nem se vestiu', 'O telefone cai. A amizade também. {J} só volta a falar com você no jantar.', 1],
  ['Procurar “chegando” no dicionário', 'Há três sentidos. Nenhum inclui sair de casa. Ela tira o dicionário da sua mão.', 1]
], ['O “já vou” é uma unidade de tempo. Varia de quatro minutos a nunca.', '“Tô chegando” informa a intenção. O endereço é outro assunto.'], { h: 2 });
S('onibus', 'u', 'rua', 'Z', 'Vem o ônibus. Todo mundo estica o braço.', [
  ['Esticar o braço também', 'O ônibus para. Você freou doze toneladas com um dedo e ninguém achou nada de mais.', 0],
  ['Fazer uma reverência', 'Ele passa direto. O motorista devolve a reverência.', 1],
  ['Ficar na frente dele', 'Ele para. Todos sobem. Uma senhora agradece: “só assim mesmo”.', 1]
], ['O ônibus é chamado com o dedo, como o garçom. Os dois fingem que não viram.', 'Um braço esticado para doze toneladas. O mesmo braço não consegue uma vaga de estacionamento.'], { h: 0 });
S('descer', 'u', 'onibus', 'T', 'É o seu ponto. Há sessenta e uma pessoas entre você e a porta.', [
  ['“Licença, licença, vai descer!”', 'O corredor respira para dentro e abre. Três pessoas descem sem querer e sobem de novo.', 0],
  ['Esperar que percebam', 'Você conhece o ponto final. É bonito. Tem um cachorro.', 1],
  ['Atravessar as pessoas', 'Atravessar mesmo. Uma senhora se arrepia e culpa o ar-condicionado. O ônibus não tem ar-condicionado.', 2]
], ['O corpo humano é sólido até as seis da tarde. Depois disso, sempre cabe mais um.', '“Vai descer!”, gritam, sem dizer quem. Todos se sentem responsáveis.'], { h: 2 });
S('pao', 'u', 'balcao', 'Z', 'Padaria. O homem da frente pede “seis, mais moreninhos”. Chega a sua vez.', [
  ['“Me vê seis, mais branquinhos”', 'O atendente nem pisca. Escolhe os seis mais claros, um por um, com carinho.', 0],
  ['Pedir 300 gramas de massa assada', 'O padeiro sai da cozinha para conhecer você.', 1],
  ['Pedir todos', 'Cento e quarenta pães. No caminho de volta, você recebe três convites para o café.', 1]
], ['O mesmo pão tem um nome em cada cidade, e todas têm certeza.', 'Compra-se pão por unidade, paga-se por peso e reclama-se pelo tamanho.'], { h: 0 });
S('caixa', 'u', 'balcao', 'T', 'A moça do caixa, sem respirar: “CPF na nota? Tem cadastro? Quer arredondar? Crédito ou débito?”', [
  ['“Não. Não. Pode. Débito.”', 'Quatro respostas em dois segundos. A tia {T} olha para você com orgulho.', 0],
  ['Pedir que ela explique cada uma', 'A fila atrás de você faz um som que não está no dicionário. É um “tsc”.', 1],
  ['Responder “sim” a tudo', 'Agora você tem o cartão da loja, um seguro contra raio e uma rifa.', 1]
], ['Antes de levar o arroz, responde-se a um questionário. Fui aprovado em débito.', 'O humano recita onze números de memória para uma desconhecida e não ganha nada.']);
S('acabou', 'u', 'balcao', 'P', '“Tem pão de queijo?” A moça responde: “Tem, mas acabou.”', [
  ['“Ah, então vê um café”', 'Você aceitou a frase inteira, sem tremer. O tio {P} olha para você com respeito.', 0],
  ['Explicar que as duas coisas não cabem juntas', '“Cabe, sim. Eu acabei de falar.” Você não tem resposta.', 1],
  ['Pedir o que tem', 'Ela aponta a vitrine vazia com orgulho: “Fica bem ali.”', 1]
], ['“Tem, mas acabou” descreve um objeto em dois estados. A física local é avançada.', 'Aqui nada falta. As coisas existem e, no momento, não estão.'], { h: 0 });
S('precisava', 'u', 'sala', 'M', 'Você trouxe um presente. {M} segura o pacote: “Imagina! Não precisava!”', [
  ['“É só uma lembrancinha”', 'Ela abraça o pacote e não abre, para não parecer interesse. Todos estão muito interessados.', 0],
  ['Pegar de volta, já que não precisava', 'Você puxa. Ela não solta. Dura uns seis segundos.', 1],
  ['Explicar por que precisava', 'São quatro motivos. No terceiro ela pede para você parar, por emoção ou por cansaço.', 1]
], ['“Não precisava” significa que precisava.', 'O presente é recusado com a boca enquanto a mão já desfaz o laço.'], { h: 2 });
S('servido', 'u', 'rua', 'Z', 'Um desconhecido abre a marmita no banco da praça e olha para você: “Tá servido?”', [
  ['“Obrigad{o|a}, bom apetite!”', 'Ele come em paz. Ninguém sabe o que acontece quando dizem sim.', 0],
  ['Aceitar', 'Ele tem só um garfo. Vocês almoçam em silêncio, os dois apavorados.', 1],
  ['“Não, sou feit{o|a} de outra coisa”', 'Ele para de mastigar. Você tenta consertar dizendo que não é de comer.', 1]
], ['Oferecem comida ao estranho na certeza de que ele dirá não. Há muita confiança nisso.', 'O humano divide a marmita com qualquer um. A senha do celular, com ninguém.']);
S('espirro', 'u', 'sala', 'TPM', 'Você espirra. Uma vez. Três parentes se aproximam com hipóteses.', [
  ['Aceitar o chá', 'Leva boldo, alho, limão e uma coisa que ninguém revela. Você melhora de medo.', 0],
  ['Dizer que não está doente', '“É assim que começa.” Trazem o cobertor.', 1],
  ['Listar os seus órgãos, para ajudar', 'No nono, a tia {T} diz que o dela também dói nesse lugar.', 1]
], ['Toda doença tem três causas: friagem, nervoso ou alguma coisa que você comeu.', 'Cada família tem um médico. Nunca estudou medicina e atende por “tia”.'], { h: 2 });
S('friagem', 'u', 'cozinha', 'T', 'Você sai do banho quente e abre a geladeira. A tia {T} solta um grito.', [
  ['Fechar e pedir desculpas', '“Quer ficar com a boca torta?” Você não quer. Fecha a sua, por garantia.', 0],
  ['Perguntar como isso funciona', '“O sangue quente encontra o vento.” Três pessoas confirmam com a cabeça. Uma delas é enfermeira.', 1],
  ['Continuar, pela ciência', 'Sua boca entorta. Foi a cola, não a friagem. Ninguém jamais vai acreditar em você.', 2]
], ['O vento causa a maior parte das doenças. O resto é de dormir com o cabelo molhado.', 'Manga com leite mata. Não achei nenhum morto. Também não achei ninguém disposto a tomar.'], { h: 2 });
S('grupo', 'u', 'sala', 'MP', '{M} põe você no grupo da família. São 43 pessoas e 211 mensagens. Todas dizem bom dia.', [
  ['Mandar um bom dia com flor', 'Treze joinhas. Uma prima que você nunca viu manda um coração. Você é da casa.', 0],
  ['Corrigir a notícia que o tio {P} mandou', 'Você anexa as fontes. Ele sai do grupo. {M} põe de volta. Ele sai de novo. Dura até o jantar.', 1],
  ['Responder aos 211', 'Você termina às cinco da manhã. Às cinco e um, silenciam você para sempre.', 1]
], ['O grupo da família tem 43 pessoas. Quarenta e duas silenciaram. Nenhuma sabe das outras.', 'Um “bom dia” com flor, às 5h40, quer dizer: estou viva, e vocês?'], { h: 0 });
S('audio', 'u', 'sala', 'T', 'A tia {T} manda um áudio de sete minutos. Começa com “vou ser rápida”.', [
  ['Ouvir acelerado e responder “kkkk verdade”', 'Era sobre uma cirurgia. Você acrescenta “força”. Salvou por pouco.', 0],
  ['Devolver transcrito, com índice', 'Ela nunca tinha visto a própria conversa em capítulos. Relê três vezes o 4, “A vizinha”.', 1],
  ['Responder com sete minutos de silêncio', 'Ela ouve até o fim. Responde: “É isso mesmo.”', 1]
], ['O áudio de sete minutos contém onze segundos de assunto. Eles mudam de lugar.', '“Vou ser rápida” é o título da versão longa.']);
S('kkk', 'u', 'sala', 'J', '{J} escreve “kkkkk” com o rosto completamente sério.', [
  ['Responder “kkkkkk”, com um a mais', 'Ela aprova a quantidade. Três seria grosseria. Vinte, um pedido de socorro.', 0],
  ['Avisar que ela não está rindo', 'Ela olha para você por cima do celular. Continua não rindo.', 1],
  ['Rir de verdade, uma vez por letra', 'No quarto “ha”, {D} começa a uivar.', 1]
], ['O riso escrito não passa pelo rosto.', 'Três letras K são deboche. Seis, riso. Vinte, alguém precisa ir até lá.'], { h: 2 });
S('conta', 'u', 'balcao', 'PZ', 'Chega a conta. O tio {P} e Seu {Z} seguram a mesma notinha. “É minha!” “De jeito nenhum!”', [
  ['Entrar na briga: “hoje é minha!”', 'Os três puxam. A nota rasga. Cada um paga um pedaço, ofendido e feliz.', 0],
  ['Dividir por três: R$ 14,33', 'Os dois param de sorrir. Você transformou uma amizade em conta.', 1],
  ['Soltar e agradecer', 'O tio {P} vence. Olha o total. Olha para você. Era para insistir mais uma vez.', 1]
], ['Dois homens brigam para pagar. Vence quem perde.', 'Deve-se insistir três vezes para pagar. Na terceira, torce-se para não dar certo.']);
S('beleza', 'u', 'rua', 'Z', 'Um homem cruza com você na calçada: “E aí, beleza?”', [
  ['“Beleza! E aí?”', 'Ele já está dez metros adiante. Duas perguntas, nenhuma resposta, tudo resolvido.', 0],
  ['Parar e responder com sinceridade', 'Você fala da viagem, da cola e da saudade. Ele perde o ônibus. No fim, diz que também não anda bem.', 1],
  ['“O senhor também é muito belo”', 'Ele anda mais reto o resto do dia.', 1]
], ['“Tudo bem?” não é uma pergunta. Quem responde atrasa a calçada.', 'Dois humanos perguntam ao mesmo tempo se está tudo bem e seguem sem saber.'], { h: 0 });
S('chinelo', 'u', 'sala', 'MC', 'Há um chinelo virado no meio da sala. Todo mundo para.', [
  ['Desvirar depressa', 'Alívio geral. Dona {V} agradece. Era a vida dela que estava ali, de sola para cima.', 0],
  ['Perguntar o que aconteceria', '“A mãe morre.” Você pergunta a mãe de quem. “Não pergunta! Desvira!”', 1],
  ['Virar os outros, para comparar', 'Você nunca viu quatro adultos correrem tanto numa sala tão pequena.', 2]
], ['Um chinelo virado ameaça uma mãe. Ninguém acredita. Todos desviram.', 'Perguntei a um engenheiro se ele acreditava no chinelo. Ele disse que não e desvirou o dele.']);
S('madeira', 'u', 'mesa', 'PT', 'O tio {P} diz que nunca bateu o carro. Todos procuram madeira.', [
  ['Bater três vezes na mesa', 'A mesa é de plástico. Contou assim mesmo.', 0],
  ['Avisar que a mesa é de plástico', 'Cinco adultos se levantam e vão bater na porta.', 1],
  ['Bater na cabeça do tio {P}', 'Fez um som oco. A tia {T} diz que valeu.', 1]
], ['A sorte mora na madeira e escuta mal: é preciso bater três vezes.', 'Dizer que a vida vai bem é perigoso. Por isso respondem “vai indo”.'], { h: 2 });
S('futebol', 'us', 'sala', 'PC', 'Futebol na televisão. A sala inteira grita com um homem que não escuta.', [
  ['Gritar “ladrão!” para o juiz', 'Cinco pessoas abraçam você. Você não viu o lance. Eles também não.', 0],
  ['Torcer pelos dois, que se esforçam igual', 'O tio {P} levanta devagar e muda você de sofá.', 1],
  ['Lembrar que o resultado não muda nada', 'O time perde. O tio {P} não janta. Você retira a hipótese.', 1]
], ['“Nós ganhamos”, disse um homem que passou o jogo inteiro deitado.', 'O juiz tem mãe. É tudo o que a torcida sabe sobre ele.']);
S('varal', 'u', 'quintal', 'MJ', 'Cai um pingo. {M} grita: “A ROUPA!”', [
  ['Correr sem perguntar', 'Cinco pessoas salvam onze camisetas. Ninguém organizou nada. Nunca falharam.', 0],
  ['Lembrar que a roupa já estava molhada', 'Tecnicamente correto. {M} vai repetir essa frase para as amigas por muitos anos.', 1],
  ['Parar a chuva', 'Você para. Só em cima do quintal. Do outro lado do muro, Seu {Z} olha, encharcado.', 2]
], ['Uma família que não concorda em nada recolhe um varal em quarenta segundos.', 'A previsão do tempo é o grito de uma mulher no quintal. Acerta sempre.']);
S('feira', 'u', 'balcao', 'T', 'Na feira, uma mulher que você nunca viu: “Fala, meu amor! Vai querer o quê, minha vida?”', [
  ['“Uma dúzia de banana, querida”', 'Ela põe treze. “Essa é minha.” Vocês se amam e nunca mais vão se ver.', 0],
  ['Esclarecer que vocês não têm nada', '“Ainda não, né, meu bem?” Ela pesa a banana com mágoa.', 1],
  ['Aceitar o amor e ir para trás da barraca', 'Você vende duas horas e meia. Vende bem. A tia {T} vem buscar.', 1]
], ['A feirante chama de “minha vida” quem ela nunca viu. O marido, chama pelo sobrenome.', 'Uma dúzia tem doze ou treze. Depende de como você deu bom dia.'], { h: 0 });
S('desconto', 'u', 'balcao', 'T', 'A etiqueta diz 80. A tia {T} pergunta: “E à vista, faz por quanto?”', [
  ['Fazer cara de quem vai embora', 'Quatro passos. “Faço 65!” Vocês voltam surpresos, como se não tivessem ensaiado.', 0],
  ['Lembrar que o preço está na etiqueta', '“Viu?”, diz a vendedora. A tia {T} não divide o guarda-chuva com você na volta.', 1],
  ['Oferecer 95, por educação', 'A tia {T} precisa se sentar. A vendedora também.', 1]
], ['Ir embora é a forma mais eficiente de comprar.', 'O preço na etiqueta é um oi. A conversa vem depois.']);
S('azul', 'u', 'cozinha', 'P', 'O chuveiro liga com um garfo e um elástico. “Só não encosta no azul”, diz o tio {P}.', [
  ['Não encostar no azul', 'O banho é ótimo. Você só pensa no azul.', 0],
  ['Consertar', 'Nove segundos. Agora ninguém mais sabe ligar. O tio {P} desfaz tudo, magoado.', 1],
  ['Encostar no azul', 'Agora você entende o azul.', 2]
], ['O provisório é a construção mais durável daqui.', 'Toda casa tem um aparelho que só uma pessoa sabe ligar. Essa pessoa não pode viajar.'], { h: 0 });
S('controle', 'u', 'sala', 'P', 'O controle remoto não funciona. O tio {P} bate nele com a palma da mão.', [
  ['“Dá mais um, do outro lado”', 'Funciona. Você já não sabe mais nada sobre eletrônica.', 0],
  ['Trocar a pilha', 'Funciona. Ele diz que foi o tapa.', 1],
  ['Mudar o canal com o pensamento', 'Muda. O volume sobe junto. O tio {P} larga o controle na mesa, bem devagar.', 1]
], ['O aparelho que falha leva um tapa e volta a funcionar, por respeito.', 'As pilhas fracas são giradas no lugar, sem trocar. Elas entendem o recado.'], { h: 2 });
S('ninguem', 'u', 'sala', 'MJD', 'Batem palma no portão. {M} apaga a luz e se abaixa: “Finge que não tem ninguém!”', [
  ['Deitar no chão', 'Seis pessoas no chão, sem respirar. {D} late o endereço completo.', 0],
  ['Abrir a janela e avisar que não tem ninguém', 'A visita agradece e diz que volta amanhã.', 1],
  ['Ficar invisível', 'Você consegue. Agora quem grita é {M}.', 2]
], ['O humano adora visita. Quando ela chega, ele deita no chão.', 'Para fingir que não há ninguém em casa é necessária a família inteira.']);
S('negocinho', 'u', 'balcao', 'M', 'Fila do caixa. {M} deixa você com o carrinho: “Já volto, só vou pegar um negocinho.”', [
  ['Avançar devagar e torcer', 'Falta uma pessoa. Falta meia. {M} surge correndo com uma manteiga erguida, como um troféu.', 0],
  ['Deixar todo mundo passar', 'Passam catorze. Você é a pessoa mais querida do mercado até {M} voltar.', 1],
  ['Pagar com o que você tem', 'Você tem três sementes e um cristal. A moça pergunta se é débito.', 1]
], ['O maior medo da espécie: chegar a sua vez no caixa e a mãe não ter voltado.', '“Um negocinho” pesa de duzentos gramas a um corredor inteiro.']);
S('emcasa', 'u', 'mesa', 'MCZ', 'Na casa do vizinho, {C} pede o quarto pedaço de bolo. {M} sorri sem abrir os dentes: “Em casa a gente conversa.”', [
  ['Não olhar para {C}', 'Ele devolve o prato sozinho, como quem assina um documento.', 0],
  ['Observar que vocês já estão conversando', '{M} vira o sorriso para você. Agora são dois que vão conversar em casa.', 1],
  ['Perguntar sobre o que será', '“Sobre nada, meu amor.” Foi o “nada” mais comprido que você já ouviu.', 1]
], ['“Em casa a gente conversa” nunca foi uma conversa.', 'A mãe humana fala com a boca e com os olhos. Só os olhos valem.'], { v: '1' });
S('signo', 'u', 'sala', 'J', '{J} quer saber o seu signo. E a hora exata em que você nasceu.', [
  ['Inventar: “Gêmeos, às seis da tarde”', '“Tá explicado”, diz ela. Você também gostaria de saber o quê.', 0],
  ['Dizer que nasceu perto de outra estrela', '“Com ascendente em quê?”', 1],
  ['Avisar que as estrelas não cuidam disso', 'Você mora lá. Você saberia. Ela diz que esse comentário é bem coisa do seu signo.', 1]
], ['Eles acreditam que as estrelas cuidam da vida deles. Moro ao lado. Ninguém comentou.', 'Quem não acredita em signo tem um signo que não acredita em signo.'], { h: 2 });
S('tchau', 'u', 'cozinha', 'M', '{M} se despede ao telefone há dezoito minutos. “Então tá. Beijo. Tchau, tchau, tchau…”', [
  ['Esperar', '“…tchau. Ah! E outra coisa!” Mais vinte minutos. Você esperou muito bem.', 0],
  ['Desligar por ela', 'Foi no quarto tchau. Do outro lado, a tia {T} passa três dias achando que é pessoal.', 1],
  ['Contar os tchaus em voz alta', 'Treze. {M} tampa o telefone com a mão e olha para você. O décimo quarto é seu.', 1]
], ['Um tchau não desliga um telefone. O recorde que anotei foi treze.', 'A notícia importante vem sempre depois do “então tá, beijo”.'], { h: 2 });
S('escada', 'u', 'muro', 'ZP', 'Seu {Z} aparece no muro: “Me empresta a escada?” A escada da casa é dele.', [
  ['Emprestar', 'Ele agradece muito e promete devolver até domingo. Qual domingo, ninguém pergunta.', 0],
  ['Lembrar que a escada é dele', 'Os dois olham para a escada. Dezesseis anos de amizade olham para você.', 1],
  ['Fazer um recibo', 'Ele assina, magoado, e mostra para a rua inteira.', 1]
], ['A escada pertence à rua. O dono é quem lembra onde ela está.', 'O muro foi feito para separar as casas. Usam para conversar por cima.']);
S('morreu', 'u', 'cozinha', 'T', '“Sabe quem morreu?”, pergunta a tia {T}. Você não conhece. “Conhece, sim! O filho do Nelson, da farmácia.”', [
  ['“Nossa, não acredito!”', 'Ela conta tudo: a doença, a herança, a ex. No fim, você sente falta dele.', 0],
  ['Insistir que não conhece', '“O que era casado com a Neusa. A Neusa do salão!” Vinte e cinco minutos depois, você conhece.', 1],
  ['Perguntar se foi você', '“Que isso!” Ela repara na sua cor. “Foi?”', 1]
], ['“Sabe quem morreu?” é dito com a voz de quem traz uma novidade boa.', 'Todo morto é filho de alguém que você conhece, sim, pensa bem.'], { h: 0 });
S('feijao', 'u', 'mesa', 'PM', 'Feijão por cima ou por baixo do arroz? A mesa está dividida e olha para o seu prato.', [
  ['Pôr lado a lado', 'Os dois partidos ficam decepcionados. É a paz.', 0],
  ['Lembrar que tudo se mistura lá dentro', 'É verdade. Ninguém come mais por alguns minutos.', 1],
  ['Escolher um lado, com firmeza', 'O tio {P} levanta e aperta a sua mão. {M} recolhe o seu copo.', 1]
], ['Feijão por cima ou por baixo do arroz: famílias inteiras já se dividiram. Ninguém nunca mudou de lado.', 'Cada casa faz o melhor feijão do país. Medi. Estão todas certas.']);
S('sacola', 'u', 'cozinha', 'M', '{M} pede uma sacola. Você abre o armário. Há duzentas sacolas dentro de uma sacola.', [
  ['Pegar uma e fechar rápido', 'Caem quatro. Você empurra com o pé e tranca. Aprovad{o|a}.', 0],
  ['Perguntar para que tantas', '“Vai que precisa.” Ela acabou de precisar. Não há como vencer essa discussão.', 1],
  ['Jogar fora o excesso', 'Você nunca tinha visto {M} correr. Ela alcança o caminhão.', 1]
], ['Dentro da sacola há sacolas. Não encontrei o fundo.', '“Vai que precisa” sustenta metade dos objetos de uma casa.']);
S('olhos', 'ud', 'sala', 'P', 'O tio {P} ronca na frente da televisão. Você muda o canal. “Eu tava vendo!”', [
  ['Voltar para o canal dele', 'Ele agradece e dorme na mesma hora.', 0],
  ['Lembrar que ele estava dormindo', '“Tava descansando os olhos.” Você tem três e nunca tinha pensado nisso.', 1],
  ['Perguntar o que acontecia no filme', 'Ele descreve, com detalhes, outro filme. Muito melhor.', 1]
], ['O humano só vê televisão direito de olhos fechados.', 'Quem dorme no sofá nunca estava dormindo. Quem dorme na cama nunca dormiu nada.'], { h: 1 });
S('nada', 'u', 'sala', 'J', '{J} diz que não é nada. A porta do quarto, que ela bateu, diz outra coisa.', [
  ['Deixar um pedaço de bolo na porta', 'Dez minutos depois o prato está vazio e a porta, um dedo aberta.', 0],
  ['Acreditar', 'Você é a única pessoa da casa que acreditou. Ela não perdoa.', 1],
  ['Ler o pensamento dela em voz alta', 'Eram três pensamentos. Agora a sala inteira sabe de quem ela gosta. {D} sai de perto de você.', 2]
], ['“Não foi nada” é o que se diz quando foi.', 'Porta batida é um recado. Porta encostada é um convite.'], { h: 2 });
S('luz', 'u', 'sala', 'P', 'Você deixa a luz do corredor acesa. O tio {P}: “Você é sóci{o|a} da companhia de luz?”', [
  ['Apagar', 'Você apaga. Ele acende, para ver se você apagou.', 0],
  ['Responder que não', '“Então apaga.” Você diz que uma coisa não leva à outra. Aqui, leva.', 1],
  ['Apagar e iluminar com a própria testa', 'Econômico. {M} pede para você ficar parad{o|a} ali até todo mundo tomar banho.', 1]
], ['Todo filho já foi perguntado se é sócio da companhia de luz. Nenhum jamais foi.', 'Brigam por uma lâmpada e deixam a televisão ligada para a casa não ficar sozinha.'], { h: 2 });
S('casaco', 'u', 'portao', 'M', 'Faz 31 graus. Você vai sair. “Leva um casaco!”', [
  ['Levar', 'Às cinco da tarde venta. Você olha para o céu, para o casaco e, com respeito, na direção da casa.', 0],
  ['Mostrar o termômetro', '“Depois não reclama.” Às cinco da tarde venta. Você não reclama. Treme.', 1],
  ['Dizer que a sua espécie não sente frio', '“É essa que pega gripe.” Você sai com dois casacos.', 1]
], ['A mãe prevê o vento com sete horas de antecedência. Recomendo contratar.', 'O casaco protege a mãe.'], { h: 0 });
S('senha', 'u', 'fila', 'ZT', 'Sua senha é 214. O painel mostra 37.', [
  ['Reclamar com quem está do lado', 'Em cinco minutos vocês reformaram o banco, o trânsito e a seleção.', 0],
  ['Calcular em voz alta: 4 horas e 11 minutos', 'Uma senhora precisa se sentar. Ela já sabia. Só não queria ouvir.', 1],
  ['Mudar o seu papel para 38', 'O painel chama. Levantam duas pessoas com o 38. A outra é uma avó.', 1]
], ['Reclamar junto é a maneira mais rápida de fazer um amigo.', 'A senha não diminui a espera. Só dá um número a ela.'], { h: 0 });
S('pisca', 'u', 'cozinha', 'C', '{C}, de oito anos, chega bem perto: “Por que você pisca de lado?”', [
  ['“Por que você pisca de cima para baixo?”', 'Ele passa a tarde pensando nisso. Empate.', 0],
  ['Contar a verdade', '“Legal. Lá tem videogame?” Não tem. Ele perde o interesse.', 1],
  ['Negar', '“Piscou de novo.”', 1]
], ['As crianças sabem de tudo. Ninguém consulta as crianças.', 'Uma criança me descobriu e contou a todos. Mandaram lavar a mão.'], { v: '1' });
S('deboa', 'u', 'sala', 'C', 'Você pergunta a {C}, de dezessete, como vai a vida. “De boa.” E a escola? “De boa.”', [
  ['Dizer “de boa” e sentar do lado', 'Meia hora de silêncio. Ele oferece um dos fones. É praticamente um discurso.', 0],
  ['Pedir que ele desenvolva', '“Tipo, de boa mesmo.” Ele desenvolveu.', 1],
  ['Medir o humor dele com o aparelho', 'O aparelho apita, esquenta e pede desculpas.', 1]
], ['Aos dezessete, a língua inteira cabe em “de boa”.', 'O adolescente gosta de companhia, desde que ela não perceba.'], { v: '2' });
S('camera', 'u', 'sala', 'J', '{J} trabalha em casa. Da cintura para cima, camisa social. Da cintura para baixo, pijama de abacate.', [
  ['Passar engatinhando atrás dela', 'Ela agradece com o polegar, fora da câmera.', 0],
  ['Cumprimentar todos na tela', 'Onze quadradinhos acenam. Um pergunta se você é da contabilidade. Agora é.', 1],
  ['Avisar que falta a calça', 'O microfone estava aberto.', 1]
], ['Para trabalhar, basta estar vestido até onde a câmera alcança.', '“Você está no mudo” é a frase mais dita do século, sempre a quem não pode ouvir a resposta.'], { v: '23', h: 0 });
S('laje', 'u', 'quintal', 'P', 'A casa ganhou um andar. “É só um puxadinho”, diz o tio {P}.', [
  ['“Ficou ótimo!”', 'Ele mostra onde vai ser a churrasqueira. E o quarto. E a outra laje.', 0],
  ['Pedir para ver o projeto', 'Ele aponta para a própria cabeça. Depois para uma viga. Depois muda de assunto.', 1],
  ['Calcular se cai', 'Pelas contas, já caiu. Você refaz três vezes. A casa continua ali.', 1]
], ['A casa nunca fica pronta. É assim que se sabe que tem gente dentro.', 'Do alto das casas saem ferros apontando para o céu. Pensei que fossem antenas. São para o andar dos filhos.'], { v: '23' });
S('velorio', 'u', 'sala', 'TZ', 'Velório de um vizinho. Na sala, todos falam baixo. Na cozinha, estão rindo.', [
  ['Abraçar a viúva e dizer “meus sentimentos”', 'Funciona. Mesmo sendo de outra espécie.', 0],
  ['Perguntar para onde ele foi', 'Cada um responde uma coisa. Pela primeira vez na semana, ninguém discute.', 1],
  ['Elogiar a pontualidade dele', '“Ele chegava sempre atrasado”, diz a viúva, e ri. Depois chora. Depois ri.', 1]
], ['Não há nada a dizer. Vai todo mundo, para dizer isso.', 'No velório contam a melhor piada do morto. Ele ainda consegue.'], { v: '23', h: 2 });
S('bebe', 'u', 'sala', 'CV', '{C}, vinte e nove anos, segura a filha de três meses como se ela fosse de vidro e estivesse ligada.', [
  ['“É a cara do pai!”', 'Ela ainda não é a cara de ninguém. Ele chora assim mesmo.', 0],
  ['Dizer que ela é igual a todos os bebês', '“Olha direito.” Você olha. Ela segura o seu sexto dedo. Você retira o que disse.', 1],
  ['Perguntar quando ela fica pronta', '“Ninguém sabe”, diz Dona {V}. “O pai dela ainda não ficou.”', 1]
], ['Não fala, não anda e não paga nada. É quem manda na casa.', 'Todos procuram no bebê o nariz de alguém. É um jeito de ficar.'], { v: '3' });
S('rodoviaria', 'u', 'rua', 'Z', 'Um carro para: “Sabe onde fica a rodoviária?” Você não sabe.', [
  ['Explicar com segurança, apontando', '“Vai toda a vida e vira onde era a padaria.” Ele agradece. Vocês dois nunca vão saber.', 0],
  ['Dizer que não sabe', 'Ele estranha tanto que pergunta se você é daqui.', 1],
  ['Dar as coordenadas', 'Ele anota os onze números, agradece e pergunta à próxima pessoa.', 1]
], ['Quem não sabe o caminho explica com mais detalhes.', 'Os endereços usam lugares que não existem mais: “vira onde era a padaria”.']);
S('cachorro', 'u', 'cozinha', 'D', '{D}, o cachorro, cheira o seu pé. Para. Cheira de novo. Olha para você.', [
  ['Passar um pão por baixo da mesa', 'Negócio fechado. {D} nunca viu nada.', 0],
  ['Latir', 'Você disse alguma coisa. {D} ficou ofendido, e com razão.', 1],
  ['Explicar a missão a ele', 'Ele ouve até o fim. É o primeiro nesta casa.', 1]
], ['O cachorro descobriu tudo em quatro segundos. Cobrou um pão.', 'Falam com o cachorro como se ele fosse gente. Com gente, nem sempre.'], { v: '1' });
S('condominio', 'u', 'mesa', 'ZT', 'A tia {T} leva você à reunião do condomínio dela. Assunto: a vaga 14. Estão nisso há três horas.', [
  ['“Me abstenho”', 'Você não entendeu nada e não se comprometeu. Querem você para síndic{o|a}.', 0],
  ['Resolver o problema da vaga', 'Leva dois minutos e um pincel. Ninguém perdoa. Era o assunto deles há vinte anos.', 1],
  ['Perguntar de quem é o cachorro', 'Silêncio. Todos têm cachorro. É proibido.', 1]
], ['Trinta pessoas descem de pijama para discutir uma vaga. Já vi impérios com menos ata.', 'Ninguém quer ser síndico. Todos sabem o que o síndico devia fazer.'], { h: 2 });
S('planeta', 'u', 'muro', 'Z', 'Seu {Z} espera você no muro. Olha para um lado, olha para o outro e pergunta baixinho: “De qual planeta?”', [
  ['“Que planeta? Eu sou daqui”', '“Eu também”, diz ele, e ajeita a orelha.', 0],
  ['Dizer a verdade', '“Prazer. Saturno. Vim em 98, para passar uma semana.” Ele pede o nome da sua cola.', 0],
  ['“Quantos somos?”', '“Nesta rua? Nove. O da padaria é o mais antigo.” Ele pensa um pouco. “A gente faz churrasco.”', 0]
], ['Há outros pesquisadores na rua. Estão aqui há décadas. Nenhum entregou o relatório.', 'Suspeito que ninguém aqui seja daqui. Todos estranham no começo e todos ficam.'], { v: '3', h: 2 });
S('tomada', 'u', 'cozinha', 'PJ', 'A tomada tem três furos. O aparelho tem dois pinos, de outro formato. Há uma gaveta só para isso.', [
  ['Usar o adaptador do adaptador', 'Três adaptadores depois, a luzinha acende. Ninguém respira perto.', 0],
  ['Ligar na própria mão', 'Carrega em nove segundos. {J} pergunta se dá para pôr o dela também.', 1],
  ['Perguntar por que mudaram a tomada', 'O tio {P} tem uma teoria. Dura até o jantar.', 1]
], ['Mudaram a tomada do país inteiro num dia. Ainda há gente procurando o adaptador.', 'Toda casa guarda onze chaves que não abrem nada. Vai que a porta volta.']);
S('calcada', 'u', 'noite', 'VZ', 'Nove da noite. Dona {V} e Seu {Z} põem as cadeiras na calçada e olham a rua vazia.', [
  ['Pôr mais uma cadeira', 'Durante duas horas não acontece nada. Você não perderia isso por nada.', 0],
  ['Perguntar o que estão esperando', '“O vento”, diz Dona {V}. Ele chega às 21h40.', 1],
  ['Ajudar a olhar, com o olho da testa', 'Também não vê nada. Mas em três cores a mais.', 1]
], ['À noite levam a cadeira para a calçada e assistem à rua. Não passa nada. Ninguém muda de canal.', 'As cadeiras na calçada são o melhor radar que encontrei. Já sabiam que eu vinha.'], { h: 2 });
S('quemfala', 'u', 'sala', 'M', 'O telefone toca. Você atende. “Quem fala?”, pergunta a voz.', [
  ['“Quer falar com quem?”', 'Pergunta contra pergunta. Quarenta segundos depois, ninguém se apresentou. Perfeito.', 0],
  ['Dizer nome, função e planeta', '“Não, obrigada, já tenho.”', 1],
  ['“Eu”', '“Ah, oi! Tudo bem?” Ela reconheceu. Você passa o resto do dia preocupad{o|a}.', 1]
], ['Quem liga quer saber quem atendeu. Quem atende quer saber quem ligou. Algumas ligações acabam aí.', '“Sou eu” é aceito como identificação em todo o território.'], { h: 0 });
S('rifa', 'u', 'rua', 'J', 'Uma menina de uniforme para na sua frente: “Compra uma rifa pra me ajudar?”', [
  ['“Me dá o 7 e o 13”', 'Você não ganha. Ninguém que você conhece ganhou. A rifa continua.', 0],
  ['Calcular a chance', 'Uma em cem. Ela diz que é para a formatura e olha para você. Você compra as cem.', 1],
  ['Perguntar quem ganhou a última', '“O primo da moça que vendeu.” Todos olham para longe.', 1]
], ['Na rifa não se compra a chance. Compra-se a menina parar de olhar.', 'O prêmio da rifa existe. Já foi visto em três rifas.']);
S('primo', 'u', 'mesa', 'PV', 'O tio {P} apresenta um rapaz: “Esse é meu primo.” Primo por parte de quem? “De consideração.”', [
  ['“Prazer, primo!”', 'Agora ele é seu primo também. Já pediu um favor.', 0],
  ['Pedir a árvore genealógica', 'Desenham num guardanapo. Acabam os guardanapos.', 1],
  ['Informar que eles não têm o mesmo sangue', '“Sangue não quer dizer nada”, diz Dona {V}, olhando só para você.', 1]
], ['Parente é quem tem a chave ou sabe em que vaso ela fica.', 'Há primos de primeiro grau, de segundo e de consideração. Só o último vem quando se chama.']);
S('saudade', 'u', 'quarto', 'V', 'Dona {V} olha uma foto e diz que está com saudade. O seu tradutor trava.', [
  ['Ficar do lado, sem falar', 'Ela põe a mão em cima da sua. O tradutor volta a funcionar. Você desliga.', 0],
  ['Perguntar onde dói', '“Não é aqui, não. É lá.” Ela aponta para a janela. Para cima.', 1],
  ['Oferecer trazer a pessoa de volta', '“Vocês conseguem?”, ela pergunta, rápido demais. Depois ri. “Que bobagem.”', 1]
], ['Há uma palavra aqui para o que eu tenho desde terça-feira.', 'Saudade: quando a pessoa não veio e ocupa a sala inteira.'], { h: 2 });
S('novela', 'u', 'sala', 'TM', 'Novela. É proibido falar durante a novela. Todos estão falando.', [
  ['“Eu sabia que era ele!”', 'Você começou a ver hoje. “Todo mundo sabia”, diz a tia {T}, e abre espaço no sofá.', 0],
  ['Contar o final', 'Lá em cima o sinal chega antes. {M} desliga a televisão. Depois, a luz.', 2],
  ['Perguntar por que não chamam a polícia', '“Porque aí acabava a novela.”', 1]
], ['Toda noite avisam a mulher da televisão que ele não presta. Ela não escuta. Insistem.', 'Sabem que a atriz é rica e mora longe. Mesmo assim, torcem para ela arrumar um emprego.'], { h: 2 });

// ===== SÁBADO
S('churrasco', 's', 'quintal', 'PM', 'O carvão apagou às quatro. São seis da tarde. Ninguém disse a que horas acaba.', [
  ['Bater nas coxas, dizer “então tá” e não levantar', '“Já? Tá cedo!” Você fica. Eles também. A noite cai sobre o vinagrete.', 0],
  ['Perguntar a que horas acaba', 'Alguém baixa a música. O tio {P} pergunta se você não está gostando.', 1],
  ['Ir embora', 'Você está hospedad{o|a} aqui. Dá a volta no quarteirão e volta. Recebem você com mais alegria que antes.', 1]
], ['O churrasco não termina. Ele vai ficando com menos gente.', 'A despedida tem três fases: na cadeira, na porta e no portão. A do portão é a mais longa.']);
S('faca', 's', 'quintal', 'P', 'O tio {P} vigia o fogo há três horas e não deixa ninguém chegar perto. Estende um pedaço na ponta da faca: “Prova aí.”', [
  ['Provar e fechar os olhos: “hum!”', 'Ele balança a cabeça, devagar. Era tudo o que precisava ouvir este ano.', 0],
  ['Informar que passou quatro minutos', 'Ele entrega a faca, tira o avental e vai ficar com as crianças.', 1],
  ['Perguntar quem o escolheu', 'Os homens olham para o chão. Não houve votação.', 1]
], ['Quem segura o pegador é rei até a carne acabar.', 'O churrasqueiro passa o dia diante da carne e almoça pão com alho.']);
S('coxinha', 's', 'festa', 'TZ', 'Sobrou uma coxinha na bandeja. Nove pessoas olham para ela.', [
  ['“Podem pegar, eu já comi”', 'Ninguém pega. Ela fica ali até o fim da festa, como um monumento.', 0],
  ['Comer', 'Você come. A tia {T} diz “bom apetite” com uma voz nova.', 1],
  ['Dividir em nove partes iguais', 'Três gramas para cada um. É a coisa mais justa e mais triste que já aconteceu nesta mesa.', 1]
], ['O último salgado não é de ninguém. Vira enfeite.', 'A fome diminui conforme a bandeja esvazia. Diante da última coxinha, estão todos satisfeitos.']);
S('parabens', 's', 'festa', 'CMV', 'Cantam parabéns. A pessoa no centro não sabe o que fazer com o rosto.', [
  ['Puxar o “com quem será”', 'A pessoa quer sumir. Todos os outros estão felicíssimos. É assim que se faz.', 0],
  ['Perguntar por que aplaudem alguém por durar', 'Um silêncio. “Porque durou, ué”, responde Dona {V}.', 1],
  ['Apagar a vela, por segurança', 'Você apaga. Todos olham para você. A vela, se pudesse, olharia.', 2]
], ['Uma vez por ano, o humano é aplaudido por continuar.', 'Durante o parabéns, o aniversariante não canta, não bate palma e não sabe onde pôr as mãos. É o preço do bolo.'], { h: 2 });
S('foto', 's', 'festa', 'TJC', 'Foto de família. São vinte e duas pessoas. “Mais uma!” É a nona.', [
  ['“Agora só os primos!”', 'Todo mundo geme e obedece. Você nasceu para isso.', 0],
  ['Avisar que a primeira já ficou boa', 'Na primeira a tia {T} piscou. Ela sempre pisca. Ninguém tem coragem de contar.', 1],
  ['Sair do quadro', 'Você nunca sai em foto: no seu lugar aparece um brilho. {J} quer saber qual é o filtro.', 1]
], ['Tiram trinta fotos para guardar uma. Guardam as trinta.', 'Na foto estão todos abraçados. A discussão recomeça dois segundos depois.']);
S('horario', 's', 'sala', 'MJ', 'O convite diz 19h. São 18h55. Você está pront{o|a}, em pé, na porta.', [
  ['Sentar e esperar até as nove', 'Vocês chegam às nove e meia e são os primeiros.', 0],
  ['Ir às 19h em ponto', 'Quem abre a porta está com uma toalha na cabeça e uma vassoura na mão. Dão uma vassoura para você também.', 1],
  ['Perguntar por que não escreveram 21h', '“Porque aí o povo chega às onze.” O raciocínio é perfeito. Você está com medo.', 1]
], ['Se a festa é às 19h, às 19h o dono da festa está no banho.', 'O convite mente, os convidados sabem, e todos chegam juntos. É um relógio muito preciso.']);
S('secreto', 's', 'festa', 'PT', 'Amigo secreto. É a sua vez de falar. Você tirou o tio {P}.', [
  ['“A pessoa que eu tirei é muito brincalhona…”', 'Gritam três nomes. O certo é o terceiro. O tio {P} finge surpresa com muito talento.', 0],
  ['“É o tio {P}”, e entregar', 'Durou quatro segundos. A tia {T} pede para você voltar e fazer direito.', 1],
  ['Não contar: é secreto', 'Você vai embora com o segredo e com o presente. Foi a única pessoa que entendeu o nome da brincadeira.', 1]
], ['O amigo secreto dura um mês, e no segundo dia todos já sabem quem tirou quem.', 'Combina-se um valor máximo para o presente. É assim que se descobre quem gosta de quem.'], { h: 2 });
S('casorio', 's', 'festa', 'TJ', 'Casamento da tia {T} com a Cida. Moram juntas há vinte e dois anos. Vão jogar o buquê.', [
  ['Fingir que não quer e ficar bem perto', 'Você pega. Seis dedos ajudam. {J} pede para ver a sua mão. Você põe no bolso.', 0],
  ['Perguntar o que muda amanhã', '“Nada”, diz a tia {T}. “Só a foto da sala.” Ela olha para a foto o resto da festa.', 1],
  ['Pegar no ar, com a antena', 'Foi limpo. O salão aplaude. {J}, que esperava desde a sua última visita, não aplaude.', 1]
], ['Casaram depois de vinte e dois anos morando juntas. Queriam ter certeza.', 'Choram no casamento. Conferi três vezes: é de alegria.'], { v: '3', h: 2 });
S('namoro', 's', 'festa', 'TP', 'A tia {T} para na sua frente com um prato na mão: “E o coração?”', [
  ['“Tô focad{o|a} no trabalho, tia”', '“Sei.” Ela não sabe, mas já avisou a cozinha.', 0],
  ['Informar que você tem três', '“Tudo bem, hoje em dia não se julga mais ninguém.”', 1],
  ['“E o seu?”', 'A sala para. Ela mastiga devagar. Nove sobrinhos vão respeitar você para sempre.', 1]
], ['A tia é o recenseamento.', 'Perguntam do namoro. Depois, do casamento. Depois, do filho. Depois, do segundo. Aos noventa, deixam a pessoa comer.']);
S('praia', 's', 'praia', 'J', 'Na praia, uma desconhecida entrega a você a bolsa, o celular e uma criança: “Olha pra mim um minutinho?”', [
  ['“Pode ir tranquila”', 'Você vigia aquilo como se fosse o seu planeta. Ela volta com um picolé para você.', 0],
  ['Olhar', 'Vinte minutos sem piscar. A criança acha ótimo.', 1],
  ['Perguntar por que ela confia em você', '“Você tem cara de gente.” Foi o melhor momento da missão.', 1]
], ['O humano desconfia do banco, do primo e da balança. Na praia, entrega a bolsa ao estranho da cadeira ao lado.', '“Um minutinho”, na praia, dura um mar inteiro.'], { h: 0 });
S('danca', 's', 'festa', 'T', 'Começa a música. A tia {T} puxa você pela mão: “Vem, é fácil!”', [
  ['Ir e pedir desculpa a cada pisada', 'Você pisou em quatro pessoas. Três agradeceram.', 0],
  ['Copiar os passos dela com exatidão', 'Idêntico. Inclusive o tropeço. Ela percebe.', 1],
  ['Perguntar aonde se quer chegar', 'Ela para no meio da música, pensativa. Volta a dançar para esquecer a pergunta.', 1]
], ['Dançam sem sair do lugar. É o único transporte de que ninguém reclama.', 'Quem diz que não sabe dançar é arrastado. Quem sabe já foi.'], { h: 2 });
S('truco', 's', 'quintal', 'PZ', 'Baralho. O tio {P} dá um murro na mesa e grita: “TRUCO!”', [
  ['Gritar “SEIS!” sem ter nada na mão', 'Ele foge. Foi a maior mentira que você contou até hoje. E você veio disfarçad{o|a}.', 0],
  ['Mostrar as cartas, para facilitar', 'Seu parceiro encosta a testa na mesa e fica ali.', 1],
  ['Chamar socorro', 'Um homem gritou e bateu na mesa. No seu manual, é emergência. No deles, é sábado.', 1]
], ['O jogo consiste em gritar uma mentira e ver quem pisca. Tenho três olhos. Perdi.', 'Gritam, batem na mesa e se chamam de ladrão. É assim que descobrem que são amigos.']);
S('sol', 's', 'praia', 'JT', 'O sol desce no mar. As pessoas na areia batem palma.', [
  ['Aplaudir', 'Você conhece o sol pessoalmente. Em nenhum outro lugar bateram palma para ele. Você vai contar.', 0],
  ['Avisar que ele volta amanhã', '“Por isso mesmo”, diz uma mulher de canga.', 1],
  ['Pedir bis', 'Ele hesita. Por um segundo, no mundo inteiro, atrasam todos os relógios.', 2]
], ['Aplaudem o portão, o aniversariante e o pôr do sol. O juiz, nunca.', 'O sol faz a mesma coisa todos os dias. Aqui batem palma. Lá em casa, mandamos relatório.'], { h: 2 });

// ===== DOMINGO
S('potinho', 'd', 'cozinha', 'M', '{M} enche um pote: “Leva um pouquinho.” São quatro quilos.', [
  ['Recusar duas vezes e levar', 'Ela esperava exatamente duas. Vem mais um pote, de prêmio.', 0],
  ['Levar de primeira', '“Ah… tá.” Ela tinha se preparado para lutar.', 1],
  ['Recusar três vezes', 'Ela aceita. Fica olhando para o pote, sozinho na pia. Você nunca se sentiu tão mal em planeta nenhum.', 1]
], ['A visita só termina quando sai com mais peso do que entrou.', 'O amor é medido em potes. A tampa nunca é a do pote.'], { h: 2 });
S('sobisso', 'd', 'mesa', 'MV', 'Você terminou o prato. “Só isso? Não gostou?”', [
  ['Repetir e elogiar o feijão', 'Terceiro prato. Você não tem estômago, tem um bolso. Está cheio. {M} nunca foi tão feliz.', 0],
  ['Dizer que já comeu o necessário', '“Necessário?” A palavra cai no meio da mesa como um prato.', 1],
  ['Perguntar se é uma competição', 'É. O tio {P} ganha desde 1994.', 1]
], ['Comer muito é elogio. Comer pouco é doença. Recusar é assunto para a semana inteira.', '“Só isso?” foi dito sobre o terceiro prato.'], { h: 0 });
S('seis', 'd', 'sala', 'JTM', 'Domingo, seis da tarde. Ninguém falou nada, e a sala inteira ficou triste ao mesmo tempo.', [
  ['Suspirar: “amanhã já é segunda”', 'Cinco suspiros respondem. É quase um coral.', 0],
  ['Perguntar quem morreu', '“O fim de semana”, responde {J}.', 1],
  ['Lembrar que os dias são todos iguais', 'Olham para você como se olha para quem nunca trabalhou.', 1]
], ['Às seis da tarde de domingo, sem nenhum aviso, o país inteiro fica triste e vai passar uma camisa.', 'A segunda-feira começa no domingo, por volta das seis.'], { h: 2 });
S('pudim', 'd', 'mesa', 'PTM', 'Almoço. O tio {P} respira fundo: “Eu não ia falar nada, mas…” Todos largam o garfo.', [
  ['“Gente, e esse pudim?”', 'Cinco pessoas se agarram ao pudim como a uma boia.', 0],
  ['Pedir que ele continue', 'Ele continua. É sobre 2009. A tia {T} se levanta. A travessa também.', 1],
  ['Lembrar que ele pode mesmo não falar', 'Nunca tinham dito isso a ele. A mesa aplaude. Ele fala assim mesmo.', 1]
], ['“Eu não ia falar nada” anuncia os próximos quarenta minutos.', 'Toda família tem um assunto de 2009. É servido aos domingos, frio.'], { h: 0 });
S('rede', 'd', 'quintal', 'P', 'Depois do almoço, uma rede. “Deita aí”, diz o tio {P}.', [
  ['Deitar e não fazer nada', 'Duas horas de nada. Foi a tarefa mais difícil da missão e a única que você queria repetir.', 0],
  ['Perguntar onde liga', 'Ele dá um empurrãozinho com o pé. Ligou.', 1],
  ['Escrever o relatório lá dentro', 'Você gira. Agora está embrulhad{o|a}, de cabeça para baixo, com o relatório na boca.', 1]
], ['A rede só funciona com quem desiste.', 'Inventaram uma cama que se pendura num gancho e cura a pressa. Não contaram a ninguém.'], { h: 1 });
S('demorar', 'd', 'portao', 'TZ', 'Domingo, onze da manhã. Oito pessoas no portão, com uma travessa: “A gente não vai demorar!”', [
  ['Pôr mais água no feijão', 'Deu para todo mundo. Você viu a panela. A Central vai fazer perguntas.', 0],
  ['Perguntar quanto é “não demorar”', 'Eles se olham, riem e entram. A resposta era entrar.', 1],
  ['Marcar vinte minutos no alarme', 'Toca. Ninguém levanta. Toca de novo. Alguém começa a dançar.', 1]
], ['Onde comem seis, comem quatorze. Refiz a conta com a panela na mão. Comem.', '“A gente não vai demorar” foi dito às onze. Foram embora de pijama emprestado.'], { h: 0 });

// a ordem dentro do dia, para as cenas que dizem a hora (sem isto vale o h)
for (const [k, v] of [['churrasco', 1.4], ['sol', 1.6], ['seis', 1.7], ['horario', 1.8], ['calcada', 2.3]]) L[k].or = v;

// ===== A CONCLUSÃO GERAL, no domingo
ET.GERAL = [
  'Passei sete dias fingindo ser gente. Pelo que observei, eles também.',
  'Recomendo não invadir. Não por perigo. Serviriam o almoço, e ninguém voltaria.',
  'Não entendi nada. Gostaria de continuar não entendendo, mais de perto.',
  'São barulhentos, atrasados e se abraçam antes de saber o nome. Solicito prorrogação.',
  'Vim estudar os humanos. Saí com três potes e uma receita sem medidas.',
  'Não há perigo. Há sobremesa.',
  'Dizem que a vida é curta e passam duas horas no portão se despedindo. Estão certos nas duas coisas.',
  'Não têm antenas e percebem tudo. Suspeito das tias.',
  'Se vierem nos visitar, vão chegar sem avisar. Comprem café.',
  'O planeta tem espaço de sobra. Eles se espremem num sofá, por vontade própria.',
  'A Central perguntou se são felizes. Respondem “vai indo” e põem mais um prato.',
  'Nosso planeta acabou com a fome, com a guerra e com a saudade. Só a última fez falta.',
  'Cheguei com 212 perguntas. Volto com 340 e um casaco.',
  'A inteligência deles é discutível. Eles discutem, todos juntos, de boca cheia.',
  'Nenhum deles sabe explicar o que faz. Todos fazem juntos.'
];

// ===== A RESPOSTA DA CENTRAL, toda noite
ET.CENTRAL = [
  'Recebido. Dois departamentos brigaram.', 'Recebido. Favor confirmar: eles sabem que fazem isso?', 'Recebido. O setor de lógica pediu férias.',
  'Recebido. Testamos aqui. Não funcionou. Vamos tentar com café.', 'Recebido. Reprovado pelo comitê, aplaudido pela cantina.', 'Recebido. Arquivado em “Não sabemos”, que já ocupa dois prédios.',
  'Recebido. O estagiário quer ir também.', 'Recebido. Lemos em voz alta. Pediram bis.', 'Recebido. Precisamos de números. Qualquer um.',
  'Recebido. Alguém aqui começou a bater palma na porta da diretoria. Cuidado com o que manda.', 'Recebido. O chefe leu duas vezes e ligou para a mãe.', 'Recebido. Estamos traduzindo “ué”. Sem previsão.',
  'Recebido. Você está bem?', 'Recebido. Pergunta do chefe: e o bolo, era de quê?', 'Recebido. Isso explica o satélite.',
  'Recebido. Anexamos uma lágrima. É de praxe.', 'Recebido. Já é o relatório mais lido do prédio. Os outros eram sobre pedras.', 'Recebido. Não entendemos. Mande mais.',
  'Recebido. A diretora mandou emoldurar e negou que mandou.', 'Recebido. Seu ramal tem 43 mensagens. Todas dizem bom dia. O que você fez?', 'Recebido. Concluímos que falta orçamento.',
  'Recebido. O comitê se reuniu para discutir. Ainda não saiu ninguém da sala.', 'Recebido. Marcamos uma reunião. Quer dizer: “vamos marcar”.', 'Recebido. Chorar é erro de leitura ou de escrita?'
];

// ===== O DISFARCE: seis peças que soltam. c = em casa, r = na rua
ET.PECA = {
  ore: ['a orelha', { c: ['Sua orelha desce dois dedos. {M} diz que é pressão.', 'A orelha escorrega até o queixo. A tia {T} diz que o pai dela era igualzinho.', 'A orelha cai no chão. {C} devolve sem tirar os olhos do que estava fazendo.', 'Sua orelha dá um quarto de volta. O tio {P} diz que isso é de dormir de lado.'],
    r: ['Sua orelha vai parar no pescoço. Uma senhora recomenda brinco mais leve.', 'A orelha escorrega. “Ô, sua orelha”, avisa um rapaz. Você agradece.', 'Sua orelha desce dois dedos. Um senhor diz que a dele também desceu, depois dos setenta.'] }],
  ded: ['o dedo a mais', { c: ['Aparece um sexto dedo na sua mão. {M} diz que é ótimo para piano.', 'Sua mão tem seis dedos. O tio {P} conta duas vezes e larga o copo.', 'Nasce mais um dedo na sua mão. Dona {V} já tinha separado uma luva.', 'Um dedo a mais. A tia {T} pergunta de que lado da família vem.'],
    r: ['Aparece um dedo a mais. A manicure, do outro lado, refaz o orçamento.', 'Você acena com seis dedos. Uma criança acena de volta com cinco e fica com inveja.', 'Seis dedos. Um senhor diz que no tempo dele era comum.'] }],
  pel: ['a pele', { c: ['Seu pescoço fica verde. A tia {T} receita boldo. O boldo também é verde. Ninguém se abala.', 'Você está verde até a bochecha. Diagnóstico da família: fígado.', 'Sua pele esverdeia. {M} culpa a água da rua.', 'Você fica verde-claro. O tio {P} quer saber quem fez a maionese.'],
    r: ['Você fica verde. Três desconhecidos oferecem sal para pôr embaixo da língua.', 'Seu pescoço fica verde. Uma mulher diz que com ela foi uma corrente barata.', 'Seu rosto esverdeia. Abrem espaço e mandam você olhar para o horizonte.'] }],
  sob: ['a sobrancelha', { c: ['Uma sobrancelha sobe até o cabelo. Acham que você ficou surpres{o|a}.', 'As sobrancelhas saem do lugar. {J} pergunta onde você fez.', 'Uma sobrancelha despenca. {D} fica interessado. Você põe de volta mais ou menos ali.'],
    r: ['A sobrancelha desce até quase virar bigode. Um homem elogia.', 'Sua sobrancelha anda pela testa. Uma moça pede o contato de quem fez.', 'Uma sobrancelha cai. Um senhor pisa nela, pede desculpas e devolve.'] }],
  ant: ['a antena', { c: ['Uma antena escapa do seu cabelo. {M} molha o dedo no cuspe e tenta abaixar.', 'Sobe uma antena. A televisão pega melhor. Ninguém reclama.', 'Uma antena sai do seu cabelo. Dona {V} tenta tapar com um pano de prato, sem dizer nada.', 'Aparece uma antena. {J} diz que viu esse arco na feira.'],
    r: ['Sobe uma antena. Quatro celulares em volta ganham sinal. Ninguém se afasta de você.', 'A antena escapa. Uma criança aponta. A mãe abaixa o dedo da criança.', 'Sai uma antena do seu cabelo. Um rapaz pergunta se você é do evento.'] }],
  ter: ['o olho da testa', { c: ['Abre um olho na sua testa. A tia {T} diz que é espinha e manda não espremer.', 'O olho da testa abre. {M} diz que isso é sono.', 'Seu terceiro olho pisca. O tio {P} pisca de volta.'],
    r: ['Abre um olho na sua testa. Uma moça oferece corretivo.', 'Seu terceiro olho abre. Perguntam se dói tatuar aí.', 'O olho da testa abre e encara um desconhecido. Ele olha para o chão primeiro.'] }]
};
ET.COLA = ['Pronto. Segurou.', 'Dez segundos apertando. Colou no lugar e um pouquinho no travesseiro.', 'Colou. Ficou torto. Aqui dizem que torto é charme.', 'Firme. Só não pode rir muito.', 'Colou seus dedos também. Todos os seis.', 'Colado. Se chover, você improvisa.', 'Deu certo. A embalagem dizia: “não usar em pessoas”. Tecnicamente, tudo bem.'];
ET.INTEIRO = ['O disfarce chegou inteiro. A cola fica para amanhã.', 'Nenhuma peça solta. No espelho, você quase acredita.', 'Tudo no lugar. Você pisca de cima para baixo, só para treinar.'];

// ===== A AVÓ. Ela sabe desde o primeiro dia. [visita][noite]
ET.AVO = [
  ['Dona {V} deixa um cobertor na sua cama. “Lá é mais quente, né?” Lá onde, ela não diz.', 'Dona {V} apaga a luz do quintal. “Senão pousam em cima da horta.” Você pergunta quem. “Os mosquitos, ué.”', 'Há um tubo de cola na porta do quarto, com um bilhete em letra de avó: “Orelha é a que mais solta.”', 'No jantar, Dona {V} tirou o coentro só do seu prato. Coentro é veneno para a sua espécie. Você não contou a ninguém.', 'Dona {V} diz que também estranhou a gravidade no começo. Depois diz “a gravidez”. Depois diz boa noite.'],
  ['Na gaveta do quarto há cola nova e um pente fino, próprio para antena. Ninguém comenta.', 'Dona {V} pergunta se “o pessoal” ainda usa aquela roupa prateada. Você diz que não. “Graças a Deus.”', 'Outro tubo de cola na porta. Bilhete: “Desta vez comprei da boa.”', 'Dona {V} comenta que faz 74 anos que chegou. Ninguém pergunta aonde. Todos acham que foi na cidade.', 'Uma luz passa no céu, às 22h14. “Atrasado”, diz Dona {V}, e recolhe a cadeira.'],
  ['Dona {V} ajeita o seu disfarce com dois dedos e um pouco de cuspe. Segura melhor que a cola.', 'Você pergunta a Dona {V} onde ela escondeu a nave dela. “Virou caixa-d’água em 72.”', 'A cola já está na porta. Bilhete: “É a mesma desde 61. Nunca me deixou na mão. Nem na orelha.”', 'Dona {V} esqueceu a panela no fogo e lembrou, sem errar, as coordenadas do planeta de vocês.', 'Dona {V} pede que você descreva o cheiro de lá. Você descreve. Ela dorme no meio, sorrindo.']
];
// a batida na porta, na sexta noite. sabe = ela já contou numa visita anterior
ET.BATIDA = {
  t: ['Três da manhã. Batem na sua porta: duas batidas, uma pausa, mais uma. É o código da Central. Ninguém na Terra conhece esse código.', 'Três da manhã. Duas batidas, uma pausa, mais uma. Você já sabe quem é. Ou devia saber.', 'Três da manhã. Ninguém bate. Dona {V} já está sentada na beira da sua cama.'],
  nao: ['As batidas param. De manhã há um pedaço de bolo na porta, com um bilhete: “Dorme. Amanhã é dia de viagem.”', 'As batidas param. De manhã, na porta, um envelope vazio e dois biscoitos.', 'Você finge que dorme. Ela ajeita o seu cobertor e fica mais um pouco, no escuro.'],
  novo: ['É Dona {V}, de camisola. Ela olha o corredor, entra e levanta a mão. Seis dedos.', '“Vim passar sete dias”, diz ela. “Foi em 1961.”', 'Ela tira um envelope amarelo da manga. “Nunca entreguei o meu relatório. Você leva pra mim?”'],
  dois: ['Dona {V} senta na sua cama, de camisola. “E aí? Eles lembram de mim?”', 'Você conta que há um corredor na Central com o nome dela. “Que exagero”, diz ela, e pede para você contar de novo.', 'Ela tira outro envelope da manga. “Então leva mais este. É pesquisa também.”'],
  esq: ['Dona {V} senta na sua cama e põe um envelope amarelo no seu colo. É o mesmo da outra visita.', '“Você esqueceu em cima da geladeira. Eu também esqueci, em 61. Sempre dá para esquecer mais um pouco.”', 'Ela espera você guardar na mala. Guarda junto um pedaço de bolo.'],
  tres: ['“Eles vão mandar me buscar?”, pergunta ela. Você diz que só se ela quiser.', 'Dona {V} olha para o corredor. Há onze pares de chinelo, uma mochila e um triciclo. Alguém ronca.', '“Fala que eu já vou.” E põe um envelope na sua mão.']
};

// ===== O PORTÃO, domingo à noite
ET.PORTAO = [
  ['Nove da noite. A nave espera atrás da padaria, com a luz apagada. A família inteira veio até o portão. “Mas já? Tá cedo!”', 'Nove da noite. A nave está atrás da padaria. Dizem para você ficar mais um pouco. Dizem isso desde as cinco.', 'Nove da noite. Você demora para achar o casaco. Eles demoram para soltar o seu braço. A nave pisca o farol.'],
  [['tchau', 'Abraçar um por um e ir embora'], ['visita', '“Apareçam lá em casa, hein?”'], ['fica', 'Dizer “já vou” e sentar de novo'], ['avo', 'Ir, com o envelope de Dona {V}']]
];

// ===== OS SEIS FINAIS: n nome, s carimbo, d dica de quem ainda não viu, t [visita] de parágrafos, p o que a visita seguinte lembra
ET.FIM = {
  tchau: { n: 'A despedida', s: 'Missão cumprida, com atraso', d: 'Ir embora com o disfarce de pé.', t: [
    ['Você disse tchau às nove. Às dez, na porta, {M} lembrou de um assunto. Às dez e quarenta, no portão, o tio {P} começou outro.', 'A nave buzinou duas vezes. Você decolou às onze e quinze, com três potes no colo. Ninguém desconfiou de nada.', 'Da calçada, {C} acenou e depois apontou para cima. {M} mandou entrar, que estava ventando.'],
    ['Desta vez você conhecia as três fases: cadeira, porta, portão. Caprichou em cada uma. Ninguém percebeu nada, nem a lágrima do olho da testa.', 'Já no alto, você viu a casa de cima. Tinha uma luz acesa no quintal. Alguém tinha deixado para você enxergar o caminho.'],
    ['Ninguém disse que era a última vez, então ninguém chorou. Reclamaram do horário, da estrada e do seu casaco, que era fino.', 'O tio {P} bateu no teto da nave com a palma da mão, duas vezes, como se bate num carro. “Vai com Deus. Manda mensagem quando chegar.”', 'Você mandou. Treze joinhas.']],
    p: 'A Central leu o relatório, brigou {K} anos por causa dele e mandou você voltar.' },
  visita: { n: 'Apareçam lá em casa', s: 'Missão invertida', d: 'Uma frase dita por educação, no portão.', t: [
    ['Você disse por educação. Três meses depois, uma perua branca pousou no seu planeta. “Fomos perguntando”, explicou o tio {P}.', 'Desceram sete pessoas, um cachorro, um isopor e uma cadeira de praia. “A gente não vai demorar”, avisou {M}. Isso faz doze dias.', 'A sua chefe aprendeu a jogar truco. Ontem deu um murro na mesa.'],
    ['Eles já sabiam o caminho. Trouxeram a travessa, um colchão a mais e uma muda de planta que não existe no seu planeta. Agora existe.', 'No terceiro dia o tio {P} consertou a nave-mãe com um elástico. Só não pode encostar no azul.'],
    ['Desta vez vieram vinte e dois. Houve foto. Na nona, a Central inteira gritou “agora só os primos!”.', 'Pousaram na volta com o porta-malas arriado. Dentro, sem ninguém saber como, veio o seu chefe. Ele disse que não ia demorar.']],
    p: 'Eles foram, ficaram doze dias e esqueceram a cadeira de praia. Você veio devolver.' },
  fica: { n: 'Já vou', s: 'Em campo. Já vai', d: 'O que se diz quando não se quer ir.', t: [
    ['A Central chamou. Você respondeu “já vou”. Na terça chamaram de novo. “Tô chegando.”', 'Em março mandaram alguém buscar você. Ele aceitou um cafezinho. Hoje são dois na casa, e ele faz a farofa.', 'A última mensagem da Central diz: “Vamos marcar.” Eles aprenderam.'],
    ['Você sentou de novo. Ninguém perguntou nada. Puseram mais água no feijão, como quem fecha a janela porque esfriou.', 'Na segunda-feira arrumaram uma chave para você. Não abre nenhuma porta da casa. “Vai que a porta volta”, disse o tio {P}.'],
    ['Você disse “já vou” e tirou o casaco. A nave esperou até meia-noite. Depois apagou o farol, abriu a porta, e o piloto perguntou se tinha sobrado bolo.', 'De noite, na calçada, puseram mais duas cadeiras. Às 21h40 veio o vento.']],
    p: 'Você disse “já vou” há {K} anos. A Central acabou de perceber e mandou recomeçar a pesquisa do zero.' },
  avo: { n: 'O relatório atrasado', s: ['Entregue 65 anos depois', 'Receita aprovada. Quinto bolo no forno', 'Foto pendurada na sala do chefe', 'Entregue 74 anos depois', 'Entregue 86 anos depois'], d: 'Alguém bate na porta às três da manhã.', t: [
    ['Na etiqueta: “Pesquisadora 4. Prazo: sete dias. Enviada em 1961.” Dentro, uma folha dobrada em quatro, com cheiro de café. Leram em voz alta.', '“Relatório final. Assunto: tudo. Conclusão: fiquei.”', 'Ninguém disse nada por um tempo. Então, lá no fundo, alguém começou a bater palma.'],
    ['Dentro havia uma receita de bolo. Farinha: “o que pedir”. Leite: “até dar o ponto”. Forno: “quando cheirar, está bom”.', 'A Central tem novecentos cientistas. Estão no quarto bolo. Ninguém quer ir para casa.'],
    ['Dentro havia uma foto: dezenove pessoas espremidas num sofá, todas de olhos fechados, menos uma.', 'No verso, em letra de avó: “A minha espécie.”']],
    p: 'A Central leu o envelope de Dona {V} em voz alta e mandou você voltar para saber o resto.' },
  casa: { n: 'De casa', s: 'Descobert{o|a}. Repetiu o prato', d: 'O disfarce cai na frente da família.', t: [
    ['O disfarce desceu inteiro até o tornozelo. Você ficou ali, verde, com os três olhos abertos. Ninguém falou nada.', '{M} foi a primeira: “Você come de tudo, né?” O tio {P} disse que já tinha reparado, mas não quis comentar. A tia {T} achava que você trabalhava com computador.', 'Dona {V} só disse que até que durou. Puseram um prato na mesa. Era o seu, desde segunda-feira.'],
    ['Caiu tudo de uma vez. {C} olhou, disse “de boa” e tirou o fone de um dos ouvidos, que é o máximo que ele faz por alguém.', '{M} foi buscar uma coberta: “Você deve sentir frio assim.” A tia {T} quis saber se verde assim era natural e se tinha em azul.', 'Depois do jantar explicaram: “A gente sabia. Só não sabia que você não sabia que a gente sabia.”'],
    ['O disfarce caiu e ninguém parou de conversar. A bebê de {C} foi a única que olhou. Puxou uma das suas antenas e riu.', '“Tira logo isso, que está calor”, disse {M}. Você pendurou o disfarce no gancho da porta, entre um guarda-chuva e o casaco do tio {P}.']],
    p: 'Eles descobriram tudo há {K} anos. Ninguém tocou no assunto desde então. É assim que esta família resolve as coisas.' },
  figura: { n: 'Figurinha', s: 'Visto por 40 milhões. Acreditaram: 0', d: 'O disfarce cai na rua, com o povo todo olhando.', t: [
    ['O disfarce caiu na frente de todo mundo. Trinta celulares filmaram. À noite você tinha dado a volta no país.', 'Metade disse que era montagem. A outra metade, que era propaganda de refrigerante. Na televisão, um especialista explicou que era um balão.', 'Hoje você é uma figurinha no grupo da família. A tia {T} usa para dizer bom dia.'],
    ['Caiu tudo no meio da rua. Um rapaz perguntou quanto era a foto. Formou-se uma fila. Perguntaram para que era a fila. Ninguém sabia. Entraram mais trinta.', 'Você tirou 212 fotos e ganhou uma coxinha. O caso saiu no jornal, na página de entretenimento.'],
    ['Três olhos, seis dedos, duas antenas, tudo à mostra. Uma criança gritou: “É de verdade!” A mãe olhou bem para você e respondeu: “É, filha. Agora dá tchau.”', 'No vídeo aparecem quarenta pessoas dando tchau. Nos comentários discutem a cor da parede.']],
    p: 'A sua figurinha continua no grupo da família. Em {K} anos, ninguém ligou o rosto à pessoa.' }
};
ET.CAIU = { casa: ['As seis peças já estavam soltas. A sétima era você.', 'A cola desistiu.'], figura: ['A cola desistiu. Na rua, em público, de uma vez só.', 'As seis peças já estavam soltas. O resto foi junto.'] };

// ===== NOMES
// a Central escolheu os nomes de campo lendo placas da órbita. r: o que dizem ao ouvir
ET.NOME = { m: ['Sandro', 'Nivaldo', 'Edson', 'Gilmar', 'Cláudio', 'Rubens'], f: ['Márcia', 'Vanda', 'Sônia', 'Cleide', 'Rosana', 'Ivone'] };
ET.PLACA = [
  ['Volto Logo', 'Dos Volto Logo de Uberaba?'], ['Vende-se', 'Estudei com um Vende-se. Gente boa, mudou muito.'], ['Cão Bravo', 'Cão Bravo é da parte de mãe?'], ['Caldo de Cana', 'Dos Caldo de Cana da feira? Família grande!'],
  ['Fiado Só Amanhã', 'Só Amanhã eu conheço. Fiado deve ser da parte do pai.'], ['Aluga-se', 'Com hífen? Então não é o pessoal daqui.'], ['Sob Nova Direção', 'Ah, casou de novo?'], ['Proibido Estacionar', 'Conheço os Estacionar. Você é o Proibido.'], ['Temos Vagas', 'O Temos Vagas da oficina é o quê seu?']
];
ET.GENTE = { V: ['Nair', 'Zulmira', 'Elza', 'Iracema', 'Jandira', 'Benedita', 'Odete', 'Alzira'], M: ['Rosângela', 'Solange', 'Luciana', 'Adriana', 'Fátima', 'Simone', 'Valéria', 'Kátia'], P: ['Valdir', 'Beto', 'Jorginho', 'Ari', 'Tonho', 'Zeca', 'Nilson', 'Gerson'], T: ['Sueli', 'Neide', 'Marlene', 'Regina', 'Lourdes', 'Ivete', 'Glória', 'Dalva'], J: ['Larissa', 'Rayane', 'Bruna', 'Jéssica', 'Tainá', 'Letícia', 'Camila', 'Yasmin'], C: ['Caíque', 'Davi', 'Murilo', 'Téo', 'Renan', 'Igor', 'Breno', 'Luan'], Z: ['Ademir', 'Osvaldo', 'Lourival', 'Dirceu', 'Hélio', 'Moacir', 'Amadeu', 'Raimundo'], D: ['Farofa', 'Pipoca', 'Paçoca', 'Bolinha', 'Pingo', 'Batata', 'Biscoito', 'Azeitona'] };
ET.IDADE = { V: 85, M: 45, P: 52, T: 50, J: 17, C: 8, Z: 60 };
ET.DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
ET.HORA = ['de manhã', 'à tarde', 'à noite'];
ET.ABRE = ['Sete dias com uma família brasileira. Passe por gente. Mande um relatório por noite.', 'Nove anos depois, a mesma casa.', 'Doze anos depois, a mesma casa.', 'O nome foi escolhido pela Central, que leu as placas da órbita.'];
// no relatório de quem caiu antes de domingo
ET.RESTO = 'Os outros dias foram gastos explicando.';
// na vida comum, uma linha rara: [quem nunca jogou, quem já jogou]
ET.VIDA = [['O vizinho novo perguntou por que as pessoas batem palma no portão. Você não soube explicar. Ele anotou.', 'Um inquilino da rua perguntou por que batem palma no portão se o portão não fez nada. Mudou-se depois de sete dias.'], ['{N}, o vizinho novo, perguntou por que as pessoas batem palma no portão. Você teve a impressão de já ter feito essa pergunta.', 'Chegou um vizinho chamado {N}. Perguntou por que batem palma no portão, anotou a resposta e ajeitou a orelha.']];
})();
