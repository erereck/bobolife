/* BoboLife — Vida em roda (frases). O motor e as telas estão em js/sys/roda.js, que carrega DEPOIS deste.
   {A} de quem é a vez (ou de quem se fala) · {B} outra pessoa da roda · {P} o personagem · {i} idade dele · {n} números · {c} o que foi escolhido · {t} o título da cena
   Ninguém sabe se {A} é homem ou mulher: nada de artigo, pronome ou adjetivo com gênero para quem joga. Só o personagem tem gênero: {o} = o/a */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = {};
B.sys.roda = { X };

// o lugar na sala de quem não quis escrever o nome
X.LUGAR = ['Sofá', 'Cozinha', 'Varanda', 'Corredor', 'Escada', 'Rede'];

// ---------- regra da vez (rara, uma linha, dentro da faixa) ----------
// k: quem carrega a culpa. duo = os dois · todos = a sala · so = só quem é a vez · louca = quem errar paga a prenda
X.REGRA = [
  { k: 'duo', t: ['Contem até três e apontem ao mesmo tempo.', '{A} segura o celular. {B} segura o dedo de {A}.', 'Só vale se {A} e {B} concordarem. Ninguém tem pressa.', 'Uma pessoa lê, a outra toca. Decidam sem brigar.'] },
  { k: 'so', b: 1, t: ['{B} pode ajudar, mas só mexendo a cabeça.', '{B} sabe a resposta. Só pode tossir.', '{B} opina em mímica. O resto da sala finge que entende.', '{B} lê as opções. {A} escolhe sem olhar.', '{B} aconselha. {A} é livre para fazer o contrário.'] },
  { k: 'louca', t: ['Quem escolher errado {d}. No caso, {A}.', 'Se der errado, {A} {d}.', 'Valendo: se der errado, {A} {d}.'] },
  { k: 'so', t: ['Cinco segundos. A sala conta em voz alta.', 'Leia em voz alta, com voz de novela.', 'Leia como o moço do carro do ovo.', 'Leia como comandante de avião pedindo calma.', 'Ninguém pode dar palpite. Nem com a sobrancelha.', 'Todo mundo dá palpite. {A} pode ignorar.', 'Explique a escolha antes de tocar. A sala pode rir.'] },
  { k: 'todos', t: ['No três, cada um aponta uma opção. Empatou, {A} decide.', 'Votação de braço levantado. {A} conta os votos, e conta direito.'] }
];
// a prenda: [no presente, para a faixa · o que ficou devendo, para a despedida]
X.PRENDA = [['lava a louça', 'a louça'], ['busca o gelo', 'o gelo'], ['serve a sobremesa', 'a sobremesa'], ['recolhe os copos', 'o recolhimento dos copos'], ['leva o lixo', 'uma ida ao lixo'], ['faz a próxima foto da turma', 'uma foto da turma'], ['elogia a pessoa da esquerda', 'um elogio para a pessoa da esquerda'], ['passa o café', 'um café'], ['troca de lugar com quem está no pior da sala', 'o lugar bom do sofá'], ['conta uma piada de pé', 'uma piada, de pé'], ['atende o próximo interfone', 'uma ida ao interfone'], ['guarda a comida nos potes', 'os potes, com tampa']];

// ---------- comentário da vez (às vezes, uma linha; só com o que aconteceu) ----------
X.COM = {
  estreia: ['Primeira vez. A sala promete não julgar.', 'Estreia. {P} não teve direito a entrevista.', 'Primeira escolha. É assim que começa.'],
  caro: ['A última custou {x}.', 'Da última vez, foram {x}. A sala lembra.', 'Vem de um prejuízo de {x}.'],
  bom: ['A última deu certo. Suspeito.', 'Acabou de acertar. Pode estragar agora.', 'A última rendeu {x}. Sem pressão.'],
  erros: ['Vem de {n} erros seguidos. Consistência também é talento.', '{n} erros seguidos. O próximo é por conta da casa.'],
  acertos: ['Vem de {n} acertos seguidos. Alguém confira esse celular.', '{n} acertos seguidos. {P} já sabe de quem gosta mais.', 'Não erra há {n} rodadas. A sala torce contra, com carinho.', '{n} acertos seguidos. Está na hora de alguém distrair.'],
  saude: ['{P} está com {x} de saúde. Sem pressão.', 'Saúde em {x}. Mão leve.'],
  pobre: ['{P} tem {x} na conta. Escolha com carinho.', 'Saldo: {x}. Cabe pouca besteira aí.']
};

// ---------- a faixa depois do toque ----------
X.FOI = { bom: ['Obra de {A}', 'Mérito de {A}', 'Palmas para {A}'], ruim: ['Culpa de {A}', 'Anotado: {A}', 'Foi {A}. Todo mundo viu'], nada: ['Escolha de {A}', 'Foi {A} quem quis'], morte: ['Foi {A}. Silêncio na sala'] };
X.PAGA = ['Culpa de {A}. Falta {d}.', 'Culpa de {A}. E ainda deve {d}.'];

// ---------- o placar do meio da vida ----------
X.LINHA = {
  a: ['📋 Saiu o primeiro placar da roda. Tem gente nesta sala que já devia ter pedido desculpa.', '📋 Placar da roda, aos {i}: alguém daí está ajudando, e alguém daí não está. Toque para ver quem.', '📋 {n} escolhas até aqui, nenhuma sua. O placar diz de quem foi cada uma.'],
  b: ['📋 Meia vida, meio placar. O nome de quem está gastando o seu dinheiro está aqui dentro.', '📋 Placar da roda, aos {i}: a disputa pelo pior dedo da sala apertou. Toque para conferir.', '📋 Acareação aos {i}. {n} escolhas na mesa e ninguém olhando nos olhos de ninguém.'],
  c: ['📋 Último placar antes da despedida. Quem quiser melhorar a própria imagem tem pouco tempo.', '📋 Placar da roda, aos {i}: ainda dá para virar. Para o bem ou para o mal.', '📋 {n} escolhas depois, a sala inteira tem ficha. Toque para ler a sua em voz alta.']
};
X.PLACAR = {
  a: ['{P} tem {i} anos e já dá para saber quem é problema.', 'Boletim da turma. {P} assina embaixo porque não tem escolha. Literalmente.'],
  b: ['Metade do estrago já tem dono.', '{P} chegou aos {i}. Agradeçam ou expliquem.'],
  c: ['Prévia do julgamento. Ainda cabe suborno em forma de pudim.', '{P} tem {i} anos e uma lista. Vocês estão nela.'],
  z: ['Placar parcial. A justiça tarda, mas tem o celular na mão.', 'Até agora, foi assim. Ninguém saia da sala.']
};

// ======================================================================
// DE QUEM FOI A CULPA
// ======================================================================
X.ABRE = [
  '{P} viveu {i} anos e não tomou uma decisão. Foram {n}, todas de vocês.',
  'Foram {n} escolhas em {i} anos. {P} soube de todas depois.',
  '{P} só queria uma vida normal. Entregaram a um grupo.',
  '{i} anos, {n} escolhas e uma sala cheia de gente dizendo “não fui eu”.',
  'O corpo é de {P}. As digitais são de vocês.',
  'Vocês não dão a senha do Wi-Fi nem para a visita. {P} deu {i} anos de vida para vocês.'
];
X.ABRE_CEDO = ['Foi uma vida curta, de {i}. Ninguém nesta sala teve culpa, e isso fica escrito primeiro.', '{P} ficou pouco: {i}. Aqui não tem réu. Tem só o que vocês fizeram de bom.'];

// quem morre antes dos 18 não vira piada: sem réu, sem ficha, sem mensagem para mandar
X.JUNTO = ['Esteve junto', '{q} ao lado de {P}, e {x} de felicidade.', '{q} ao lado de {P}.', 'Chegou no fim, e ficou.'];
X.GUARDA = ['“{t}”, aos {a}. {r}', 'Aos {a}, “{c}”. {r}'];

X.H = { guarda: 'Uma escolha para guardar', ruina: 'Quem arruinou', salva: 'Quem salvou', gasto: 'Quem gastou o dinheiro', ganho: 'Quem trouxe dinheiro', casou: 'Quem casou {P}', pior: 'A pior escolha', melhor: 'A melhor escolha', preso: 'Quem pôs {P} na cadeia', morte: 'Quem estava com o celular', demora: 'Quem mais demorou', dedo: 'Quem não leu as opções', contas: 'Contas da casa', fichas: 'A ficha de cada um' };

// o nome já está escrito em cima, grande: os textos abaixo não repetem, e servem para uma pessoa ou para duas (nada de "escolheu" sem dono)
// {x} = a lista do que tirou ou deu, já escrita ("31 de felicidade, 12 de saúde e R$ 4 mil")
X.RUINA = ['Só de estrago, {x}. Uma moeda teria escolhido melhor.', 'Somando os tropeços: {x}. A defesa pediu para ler de novo, mais devagar.', 'Tirou de {P} {x}. Foram {q}, com calma, uma de cada vez.', 'Prejuízo total: {x}. Tem enchente que deixa menos.', '{x} a menos na vida de {P}. {P} perdoa. A sala, não sabemos.', 'Conta do estrago: {x}. E em nenhum momento largou o celular.'];
X.RUINA0 = ['Procuramos em {n} escolhas e não achamos um estrago que preste. Alguém aqui já criou filho.', 'Faltou réu. {P} teve sorte, e a sala perdeu a graça.'];
X.SALVA = ['Pôs na vida de {P} {x}. Pode esfregar na cara dos outros até domingo.', 'Entregou {x}. Se {P} tivesse feito testamento, haveria um nome a mais.', 'No total, {x} a mais. Alguém nesta sala leu as opções.', 'Foram {x} a mais. {P} não sabe quem é, mas mandaria um bolo.', 'Faxina completa: {x} de volta para {P}.', '{x} a mais. É quem devia cuidar das plantas quando vocês viajam.'];
X.SALVA0 = ['Salvar é forte. Foi quem estragou menos, e a sala aceitou.', 'Ninguém salvou de verdade. Esta é a pessoa que menos atrapalhou.'];
X.GASTO = ['{v} foram embora na sua vez.', 'Saíram {v}. Voltar, não voltaram.', '{v} mudaram de dono.', 'Ao todo, {v}.'];
X.GASTO2 = { c: ['Só “{c}”, aos {a}, levou {w}.', 'A maior mordida foi “{c}”, aos {a}: {w}.'], m: ['Só numa ida ao menu, aos {a}, foram {w}.', 'A maior mordida, {w}, veio aos {a}, sem ninguém pedir.'] };
X.GASTO_F = ['Recibo, ninguém guardou.', 'O troco também não apareceu.', '{P} trabalhou para isso.', 'E ainda pediu a nota.', 'Hoje, pelo menos, a pizza é por sua conta.'];
X.GASTO0 = ['Em {i} anos, esta sala não conseguiu gastar o dinheiro de {P}. Vão precisar treinar.', 'Nada que valha a pena brigar. {P} agradece e desconfia.'];

X.CASOU = {
  fim: ['Com {n}, aos {a}. Durou {d}. É a única coisa desta sala que veio com garantia.', 'Com {n}, aos {a}. {D} depois, ainda dividiam o cobertor. Mal dividido, mas dividiam.', 'Com {n}, aos {a}, e {n} ficou {d}. A sala devia ouvir mais esta pessoa.'],
  luto: ['Com {n}, aos {a}. Foram {d}, até a morte de {n}. Essa a sala deixa passar sem piada.'],
  ex: ['Com {n}, aos {a}. Durou {d}. O faqueiro durou mais.', 'Com {n}, aos {a}. Acabou {d} depois, e ninguém aqui devolveu o presente.', '{n} parecia uma boa ideia, aos {a}. Foi, por {d}.'],
  pouco: ['Com {n}, aos {a}. Durou menos de um ano. O bolo do casamento ainda estava no congelador.'],
  so: ['Com {n}, aos {a}. {P} disse sim, mas o dedo era outro.', 'Com {n}, aos {a}. Durou {d}, até o fim. Não é recorde, mas foi inteiro.'],
  tempo: ['{P} casou com {n}, aos {a}, no meio de um +1 ano. O celular estava com {A}, que diz não saber de nada.'],
  nada: ['{P} morreu solteir{o}, e a sala teve {i} anos para resolver isso.', '{P} não casou. Vocês acharam outras formas de criar problema.', 'Teve festa de todo tipo, menos essa. A tia da família perguntou até o fim.']
};
X.APRES = [' Quem apresentou foi {A}, que agora finge que não.', ' O namoro tinha começado com {A}. Dividam os parabéns.'];
X.CASOU2 = [' Antes disso, {A} já tinha tentado com {n}.', ' O primeiro foi por conta de {A}, com {n}.'];

// a cena da escolha: vem antes do resultado de verdade, que é o texto do próprio jogo
X.CENA = ['Aos {a}, em “{t}”, a resposta foi “{c}”.', '“{t}”, aos {a}. Havia opções. Venceu “{c}”.', 'Aos {a} apareceu “{t}”, e o dedo foi direto em “{c}”.'];
X.CENA0 = ['Aos {a}, a resposta foi “{c}”.', '“{c}”, aos {a}.'];
X.CENAM = ['Aos {a}, sem ninguém pedir, abriu o menu.', 'Aos {a}, com o celular na mão, veio uma ideia.'];
X.DEU = ['Deu nisto: “{r}”', 'O que aconteceu: “{r}”', 'Está escrito no diário: “{r}”'];
X.CUSTO = ['Conta: {x}.', 'Custou {x}.', 'Preço: {x}.'];
X.LUCRO = ['Rendeu {x}.', 'Lucro: {x}.', 'Saldo: {x} a mais.'];
X.PIOR_F = ['Havia outros botões.', 'Era só ter passado a vez.', 'Ninguém segurou esse dedo a tempo.', 'A sala tentou avisar com a sobrancelha.', 'Dá para ouvir o arrependimento daqui.', 'E ainda sorriu ao tocar.', 'Foi com convicção, o que é pior.'];
X.PIOR0 = ['A pior escolha da vida inteira custou {x}. Isso é vida de quem lê a bula.'];
X.MELHOR_F = ['Foi sem querer, mas vale.', 'Emoldurem esse dedo.', 'Que fique escrito: alguém acertou.', 'A sala bateu palma, ou devia ter batido.', 'Não se acostumem.', 'Quem duvidou pode se manifestar agora.'];

X.PRESO = ['Bastou “{c}”, aos {a}. O resto {P} viu quadrado.', '“{c}”, aos {a}. A visita é aos domingos, e quem fez que leve o bolo.'];
X.MORTE = ['Apertou o último +1 ano. Não prova nada. Mas o dedo ainda estava quente.', 'Foi quem apertou o último +1. A perícia está com o celular.', 'Apertou o +1 final. Alega que era só mais um.', 'Levou {P} dos {j} para os {i}. Era para ser uma formalidade.', 'Apertou +1, {P} fez {i} e pronto. Coincidência é o que todo mundo diz.'];
X.MORTE_E = ['Foi escolha: “{c}”, aos {a}, e acabou ali. Podem se virar e olhar.', 'Com todas as letras: “{c}”. Era a última pergunta da vida, e a resposta foi essa.'];
X.DEMORA = ['Foram {s} pensando em “{t}”. No fim, “{c}”.', '“{t}”: {s} de reflexão para chegar em “{c}”. A sala envelheceu junto.'];
X.DEDO = { p: ['Primeira opção em {x} de {n} vezes. As outras ficaram magoadas.', 'Tocou na primeira da lista em {x} de {n} vezes. Se alguém tiver um contrato para assinar, é a hora.'], u: ['Última opção em {x} de {n} vezes. É o tipo de pessoa que começa a revista pelo horóscopo.', 'Tocou na de baixo em {x} de {n} vezes. Preguiça de subir o dedo, diz a perícia.'] };
X.DEVE = ['{A} deve {d}.', '{A} ainda deve {d}.'];
X.DEVE_F = ['A despedida não quita dívida.', 'Cobrem hoje. Amanhã ninguém lembra.', 'Isto vale como documento.'];

// ---------- a ficha de cada um: cargo e linha. Cada pessoa leva um cargo diferente ----------
X.CARGO = {
  estrago: ['Ministério do Estrago', ['{x} de felicidade a menos em {q}.', 'Tirou {x} de felicidade. E a sala rindo, o que não ajudou.']],
  osso: ['Setor de Ossos', ['{x} de saúde a menos. {P} sentia uma pontada e não sabia por quê.', 'Gastou {x} de saúde que não era sua.']],
  gasto: ['Tesouraria, vazia', ['{x} foram embora sob a sua gestão.', 'Movimentou {x}, sempre na mesma direção.']],
  encrenca: ['Assessoria de Encrenca', ['O karma de {P} caiu {x} pela sua mão.', '{x} de karma a menos. O universo pediu o seu endereço.']],
  santo: ['Consciência de Plantão', ['Subiu o karma de {P} em {x}. Alguém tinha que compensar.', '{x} de karma a mais. Fez o certo mesmo com a sala vaiando.']],
  gente: ['Relações Públicas', ['{x} pela sua mão. {P} nunca jantou só.', '{x}. {P} só entrou com o nome.']],
  alegria: ['Fábrica de Alegria', ['{x} de felicidade a mais em {q}.', 'Pôs {x} de felicidade nessa vida. Recebeu zero.']],
  saude: ['Posto de Saúde', ['{x} de saúde a mais. {P} respirou melhor na sua vez.', 'Devolveu {x} de saúde. Devia usar jaleco.']],
  cofre: ['Setor de Achados', ['Entraram {x} na sua vez. Ninguém perguntou de onde.', '{x} a mais. A sala passou a tratar melhor.']],
  primeira: ['Dedo Nervoso', ['Primeira opção em {x} vezes. Leitura é opcional.', 'Tocou na primeira em {x} vezes. O resto do texto era para enfeite.']],
  lento: ['Comissão de Estudos', ['Chegou a levar {x} numa pergunta só. O parecer foi inconclusivo.', 'Recorde de {x} pensando. Dava para fazer pipoca.']],
  volante: ['Motorista da Vida', ['Apertou {x} de +1. {P} envelheceu no seu colo.', '{x} de vida passaram pelo seu dedo.']],
  raro2: ['Figurante de Luxo', ['Fez {q} e {P} não lembra de nenhuma. É o maior elogio da noite.', 'Apareceu em {q}, sempre no fundo da cena.']],
  raro3: ['Suíça', ['{q}, zero lados tomados. A neutralidade também cansa.', 'Não ajudou, não atrapalhou. {q} de pura diplomacia.']],
  raro4: ['Inocente até Prova em Contrário', ['A investigação abriu {q} e não achou nada. Suspeito.', 'Sem marcas, sem recibos, sem testemunhas. Foram {q}.']],
  raro: ['Testemunha', ['Em {q}, quase nada mudou. Ou é sabedoria, ou é sono.', 'Passou por {q} e saiu sem deixar digital.']],
  novo: ['Visita', ['Chegou agora e já está na foto.', 'Mal pegou no celular. É quem tem o melhor álibi.']]
};
X.FECHA = ['A sentença: todo mundo nasce de novo.', 'O caso está encerrado. O próximo bebê já está nervoso.', 'A turma está liberada. Por falta de cela.', 'Cabe recurso, em outra vida.', 'A turma fica proibida de cuidar de planta até segunda ordem.', 'Culpa dividida, amizade mantida.'];
X.FECHA_CEDO = ['Deem um abraço em quem estiver do lado. Depois, se quiserem, tem outro berço esperando.'];

// ---------- a mensagem para copiar ----------
X.MSG = ['Resultado oficial. Reclamações, com quem está na lista.', 'A sala escolheu, o jogo anotou, e agora está por escrito.', 'Leiam em voz alta, de pé.'];
X.MSG_F = ['Uma vida, um celular, a sala inteira decidindo:', 'Para fazer isso com a sua família:', 'Jogue em roda e descubra em quem não confiar:'];
})();
