/* BoboLife — Novidades: a página em que cada novidade da versão tem um botão que leva até ela na hora (prefixo nd_).
   Abre pela janela de estreia (js/main.js), por Ajustes e por Como jogar. CARREGAR DEPOIS de descoberta.js e modos.js, antes de bolso.js.

   PARA ACRESCENTAR UMA NOVIDADE: uma linha em NV.L, no lugar em que ela deve aparecer. A mesma linha vai para a página e para a Ajuda.
     mora num menu da vida      { i: '💥', t: 'O gibi da sua vida', s: 'a novidade, uma frase', a: 'a ajuda, uma frase', de: ['me', 'gb_gibi'] }
                                de = o menu e o id do B.addMenu do pacote. "Aos 7 anos", prisão e "só na próxima vida" saem dali sozinhos;
                                min/max só se a porta abrir em idade diferente da que o addMenu diz. cv = id do convite em descoberta.js (liga o "Me avise")
     mora na capa, em Ajustes   { i, t, s, a, abre: () => B.ui.push(B.sys.xx.tela) }   capa: 1 se for coisa de tela inicial · falta: G => 'a condição que falta' ou ''
     acontece sozinha           { i, t, s, a, so: 1 }
     pronta: 'id' = a Vida pronta (js/sys/modos.js) que o botão oferece quando a vida em andamento não tem a coisa
     k = palavras (sem acento) que a busca do jogo aceita: abre o que mora na tela inicial e, no que mora num menu, explica por que ainda não dá
     k2 = palavras que só contam junto de uma de k (“cachorro fala” é dos mundos tortos; “cachorro” sozinho, não)
   Linha de pacote que não está no jogo não aparece: em `de`, o id tem de estar registrado; nas outras, use tem: () => B.sys.xx */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const NV = B.sys.novidades = { v: 17 }, UI = () => B.ui, S = B.sys, esc = s => B.esc(String(s == null ? '' : s));
const tenta = (f, d) => { try { return f(); } catch (e) { console.error('novidades', e); return d; } };
const vidas = () => (S.vidas && S.vidas.total ? S.vidas.total() : ((B.meta && B.meta.cemetery) || []).length);
const PRIMEIRA = 'Quando uma vida terminar';

NV.L = [
  { i: '☎️', t: 'O orelhão da esquina', s: 'Tocou, e é para você. Do outro lado também é você, uns cinquenta anos depois.', a: 'Entre os 9 e os 14 anos, em Ações → O orelhão da esquina: atenda e faça três perguntas. Depois dos 62, volte lá e disque o ano da ligação.', k: 'orelhao telefone ficha ligacao futuro passado voz crianca', de: ['acts', 'or_menu'], cv: 'or', max: 14 },
  { i: '💵', t: 'Ser uma nota de vinte', s: 'Doze mãos, quinze anos e três gestos. No começo você compra uma feira. No fim, um pastel.', a: 'Na tela inicial, em Ser outra coisa. Escorregar, grudar e fazer-se de falsa têm uso contado. Ouvir é de graça.', capa: 1, k: 'ser nota vinte dinheiro cedula papel', kt: 1, tem: () => S.nota && S.nota.abre, abre: () => S.nota.abre() },
  { i: '🛋️', t: 'A foto de todo ano', s: 'A família inteira no mesmo sofá e uma pose só. Alguém vai piscar, e vai ficar na parede para sempre.', a: 'Ações → A foto da família, a partir dos 5 anos. Arrume o sofá, espere a hora e toque uma vez. Cabem até oito por vida, e as antigas têm coisas no fundo que ninguém viu.', k: 'foto fotografia retrato familia sofa parede album camera', de: ['acts', 'oh_menu'], cv: 'oh' },
  { i: '🍽️', t: 'Quem senta com quem', s: 'A lista das mesas da festa, com a sua família dentro. Ponha lado a lado quem não se fala e espere trinta anos.', a: 'Ações → Quem senta com quem, na vida adulta. Toque em alguém e depois numa mesa, ou puxe pelo rosto. Cada convidado traz uma pista. Sem vontade, deixe que a sua mãe arruma.', k: 'mesa mesas convidados festa casamento lista jantar lugar', de: ['acts', 'tk_menu'], cv: 'tk' },
  { i: '🌙', t: 'História de dormir', s: 'Interrompa quem conta, invente o resto e, décadas depois, ouça do corredor a sua história com um detalhe trocado.', a: 'Ações → História de dormir: dos 4 aos 8 anos você ouve, depois você conta. As versões ficam em A história da família, para guardar como imagem.', k: 'historia dormir ninar conto era uma vez cama filho neto', de: ['acts', 'ni_menu'], cv: 'ni' },
  { i: '🎧', t: 'Ligar e cancelar', s: 'A sua ligação é muito importante. O protocolo também: guarde, que um dia ele abre um cofre.', a: 'Ações → Ligar e cancelar, a partir dos 19. Ouça o menu até o fim, porque a saída costuma estar onde ninguém mais está ouvindo. Se precisar sair, a ligação fica no viva-voz.', k: 'cancelar internet ligar telefone atendente protocolo academia plano banco', de: ['acts', 'nn_menu'], cv: 'nn', min: 19 },
  { i: '🤝', t: 'Irmão é para a vida toda', s: 'A regra que vocês inventaram aos oito anos ainda vale aos oitenta. A dívida também.', a: 'Entre os 5 e os 12 anos, você e um irmão podem assinar um tratado. A regra fica na página dele, em Pessoas, e volta quando vocês menos esperam.', so: 1, tem: () => S.irmaos && S.irmaos.pronta },
  { i: '🎭', t: 'Mais três Vidas prontas', s: 'Um orelhão que toca todo ano, gêmeos que trocaram de nome para uma prova e sete molduras vazias de herança.', a: 'Na tela inicial, em Vidas prontas, cada história tem três estrelas. Durante a vida, toque na etiqueta amarela com o nome dela para ver o que falta.', k: 'vidas prontas historia estrela estrelas gemeos', tem: () => S.modos && S.modos.abre && S.modos.def && S.modos.def('molduras'), abre: () => S.modos.abre(), capa: 1 },
  { i: '🪡', t: 'Tudo se conhece', s: 'Cento e cinquenta encontros: a história de dormir contada com o fone tampado, a Bobonet ligando para quem já morreu.', a: 'Acontece sozinho, no diário e dentro das telas: o que chegou agora se mistura com o que você já tinha vivido.', so: 1, tem: () => S.costura && S.costura.E7 },
  { i: '🏅', t: 'Vinte e seis conquistas e onze barulhos', s: 'O fone no gancho, o prego na parede, a colher na taça e um aperto de mão com cuspe.', a: 'As conquistas ficam na tela inicial. Três são secretas, e uma é para quem perde a ligação no minuto 58.', so: 1 },
  { i: '🔁', t: 'Jogou de novo, veio diferente', s: 'Os brinquedos lembram das suas outras vidas e guardam para depois o que você acabou de ler.', a: 'O que saiu nas últimas vidas espera a vez. Vale para o dia, a feira, o afilhado, a planta, a Copa e mais uns tantos.', so: 1 },
  { i: '🤖', t: 'Um fiscal leu dezenas de vidas', s: 'Saíram mais de duzentos absurdos: tio vivo de quem tem 90, elevador em casa térrea, conta cobrada de quem não tem um tostão.', a: 'Se ainda achar algum, a culpa é do fiscal.', so: 1 },
  { i: '🎈', t: 'O +1 ano ficou mais leve', s: 'Principalmente o primeiro, logo depois de abrir o jogo.', a: 'Nada a fazer. É só apertar.', so: 1 },
  { i: '🎭', t: 'Três Vidas prontas novas', s: 'Um baralho com onze cartas faltando, uma barraca onde tudo é a última peça e um pênalti que espera desde 2008.', a: 'Na tela inicial, em Vidas prontas, cada história tem três estrelas. Durante a vida, toque na etiqueta amarela com o nome dela para ver o que falta.', k: 'vidas prontas historia estrela estrelas', tem: () => S.modos && S.modos.abre && S.modos.def && S.modos.def('onze'), capa: 1, abre: () => S.modos.abre() },
  { i: '🧵', t: 'Uma coisa lembra da outra', s: 'A planta viaja no banco da frente, o afilhado dá palpite na preleção e o cachorro tem opinião sobre a sua voz.', a: 'Acontece sozinho, no diário e dentro das telas. Quanto mais coisa você viver, mais elas se encontram.', so: 1, tem: () => S.costura },
  { i: '💼', t: 'Carreiras com mais conversa', s: 'Vestiário, gabinete, quartel, plantão e live param de repetir. Quem trabalha por conta própria ficou sem chefe.', a: 'Trabalhar mais duro, pedir aumento e as cenas da carreira agora mudam conforme a profissão.', so: 1 },
  { i: '🧩', t: 'Dos trinta aos sessenta', s: 'O condomínio elegeu você. O amigo ficou rico e não contou. E isso volta, anos depois.', a: 'Acontece sozinho, na vida adulta: um pote emprestado, uma aposta de guardanapo, um nome errado no copo. Não precisa anotar, o jogo lembra.', so: 1, tem: () => S.meio },
  { i: '🃏', t: 'Baralho na mesa', s: 'Truco com a sua avó, com o chefe, com quem não fala com você. Todo mundo tem um cacoete.', a: 'Ações → Gente, ou na página da pessoa, a partir dos 5 anos. Vale a louça, o último pedaço de bolo ou só a honra.', k: 'truco baralho carta cartas jogo rouba monte blefe', de: ['acts', 'bj_menu'], cv: 'bj' },
  { i: '🚗', t: 'O carro da sua vida', s: 'Ele tem nome, porta-luvas e um barulho que só você entende.', a: 'Ações → O carro. Antes de ter um seu, é o carro da família. Uma viagem por ano, com quem você escolher, e o porta-luvas guarda o que sobrou.', k: 'carro porta luvas estrada viagem oficina banco de tras', de: ['acts', 'kr_carro'], cv: 'kr' },
  { i: '🕰️', t: 'Viver um dia', s: 'Um só, de hora em hora, sem nada importante. Depois dos 65, dá para voltar a ele.', a: 'Ações → Viver um dia, uma vez por ano, a partir dos 5.', k: 'viver um dia terca domingo hora voltar tempo rotina', de: ['acts', 'ud_dia'], cv: 'ud' },
  { i: '👀', t: 'Do outro lado', s: 'A vida acabou. Três pessoas dela contam como foi, e uma coisa que você nunca soube.', a: 'Na despedida, abra Quem ficou. As vidas antigas também têm: ficam em Suas vidas.', k: 'outro lado contaram segredo mae cachorro', tem: () => S.outrolado, falta: () => (vidas() ? '' : PRIMEIRA), abre: () => S.vidas.abre() },
  { i: '🧺', t: 'Feira de domingo', s: 'Pechinche, vá embora, volte. Um dia aparece lá uma coisa que é sua.', a: 'Ações → Feira de domingo, uma vez por ano, a partir dos 5. Ir embora é o que mais derruba o preço.', k: 'feira pechincha barraca antiguidade brecho usado', de: ['acts', 'bc_feira'], cv: 'bc' },
  { i: '📋', t: 'Na beira do campo', s: 'O jogo é dos outros. Você só tem a prancheta, o grito e uma frase no intervalo.', a: 'Carreira → Na beira do campo, a partir dos 25, ou dos 20 para quem jogou bola: escolinha, várzea ou time grande, conforme o que você já fez na vida.', k: 'tecnico tecnica treinador treinadora prancheta escolinha varzea futebol', de: ['career', 'td_beira'], cv: 'td' },
  { i: '🏷️', t: 'Com o seu nome na embalagem', s: 'Molho, travesseiro, adubo. O rosto é seu; a letra miúda, também.', a: 'Ações → Experimentar algo novo. Com fama, vira marca. Sem fama, é a receita da família, e criança monta uma barraca.', k: 'marca produto embalagem rotulo vender receita barraca limonada', de: ['acts', 'mr_menu'], cv: 'mr' },
  { i: '🫘', t: 'Feijão no algodão', s: 'Quase todos morrem na segunda-feira. O seu pode passar para os netos.', a: 'Ações → Experimentar algo novo, a partir dos 6. Um gesto por ano, e a planta cresce do jeito que você cuidou.', k: 'planta plantar feijao algodao vaso regar arvore', de: ['acts', 'fj_vaso'], cv: 'fj' },
  { i: '🌙', t: 'O seu signo', s: 'Doze signos novos, entre eles o seu. A previsão do ano acerta uma vez em cada três.', a: 'Toque no seu rosto, no alto da tela: previsão, combinação e o mapa da sua vida, para guardar como imagem.', k: 'signo horoscopo zodiaco ascendente mapa astral', de: ['me', 'hz'], cv: 'hz' },
  { i: '🍀', t: 'Ser a sorte de alguém', s: 'Você não é ninguém: é a moeda que rolou, o ônibus que atrasou.', a: 'Na tela inicial, em Ser outra coisa. São sete empurrões para uma vida inteira, e não mexer também conta.', capa: 1, k: 'ser sorte azar destino acaso', kt: 1, tem: () => S.sorte && S.sorte.abre, abre: () => S.sorte.abre() },
  { i: '🧸', t: 'Ter um afilhado', s: 'Um bebê espirra em você e pronto: quarenta anos de história.', a: 'Ações → Gente, na vida adulta, quando um casal de amigos tem filho. Todo ano ele guarda alguma coisa de você num caderno.', k: 'afilhado afilhada padrinho madrinha batizado', de: ['acts', 'af_menu'], cv: 'af', min: 20 },
  { i: '📝', t: 'Quem me conhece?', s: 'A sua família faz uma provinha sobre você. A sua mãe discorda do gabarito.', a: 'Em Pessoas, a partir dos 8 anos. Na despedida, quem faz a prova é você.', k: 'prova conhece perguntas teste familia nota', de: ['people', 'qz_prova'], cv: 'qz' },
  { i: '⭐', t: 'Fama com assunto', s: 'Dos 35 em diante, quem ficou famoso tem o que viver: o cover que canta melhor, a rua com o seu nome errado.', a: 'Acontece sozinho nas vidas de música, futebol, cinema, política e canal, e mais ainda em quem foi duas coisas.', so: 1 },
  { i: '✍️', t: 'Mais de setecentas frases reescritas', s: 'Três leituras da vida inteira, do berço ao herdeiro. História que começava e sumia agora termina.', a: 'Dezenas de assuntos que o jogo abria e esquecia ganharam um fim, às vezes anos depois.', so: 1 },
  // ---------- da versão 15 para trás: ficam na Ajuda e em “O que chegou antes”
  { i: '🖍️', t: 'Desenhar com o dedo', s: 'O desenho dos seis anos vai para a geladeira. Os outros, com sorte, para um museu.', a: 'Ações → Hobbies → Ateliê, a partir dos 12 anos. Se não quiser desenhar, toque em “Deixar que a tinta decida”.', k: 'desenhar desenho pintar pintura quadro atelie arte museu', de: ['dz_hob', 'dz_at'], cv: 'dz' },
  { i: '🎪', t: 'O circo', s: 'Ele chega à cidade uma vez na vida. Dá para ir embora junto.', a: 'Carreira → Começar algo novo, dos 18 aos 62 anos. Se ele passar antes, espera por você. O convite não tem data.', k: 'circo picadeiro palhaco trapezio magico malabares', de: ['career', 'cx_circo'], cv: 'cx', min: 18, max: 62 },
  { i: '🎙️', t: 'Palco aberto', s: 'Faça graça, no bar da esquina, com o que aconteceu de verdade na sua vida.', a: 'Carreira → Começar algo novo, a partir dos 16: escolha três histórias suas, leia a plateia e segure a pausa antes do final.', k: 'palco piada comedia humor humorista stand up standup microfone', de: ['career', 'hu_palco'], cv: 'hu' },
  { i: '📺', t: 'Televisão', s: 'Oito perguntas valendo dinheiro. Com fama, um sofá e um programa seu.', a: 'Ações → Experimentar algo novo, a partir dos 13. O prêmio dobra a cada acerto; errou, volta com um centavo, que vale uma revanche.', k: 'tv televisao programa auditorio quiz perguntas entrevista', de: ['acts', 'tw_menu'], cv: 'tw' },
  { i: '🎒', t: 'Grandes aventuras', s: 'Ilha deserta, trem noturno, balão. Três coisas na mochila e alguém da sua vida junto.', a: 'Ações → Diversão, a partir dos 6. Dá para largar no meio e voltar. O que você levou na mochila abre saídas.', k: 'aventura ilha deserta trem balao caverna farol', de: ['fun', 'xp_menu'], cv: 'xp' },
  { i: '🪛', t: 'Bancada de gambiarras', s: 'Junte duas coisas que não têm nada a ver e espere. Às vezes, trinta anos.', a: 'Ações → Experimentar algo novo, a partir dos 6: toque em duas coisas, peça para alguém testar e decida o destino. O caderno guarda tudo, e o mundo pode mudar de ideia.', k: 'inventar invencao gambiarra bancada oficina', de: ['acts', 'iv_bancada'], cv: 'iv' },
  { i: '🏳️', t: 'Fundar um país', s: 'No quintal, com bandeira, ministros da família e leis que voltam para cobrar.', a: 'Ações → Experimentar algo novo, a partir dos 7: há uma reunião por ano, até cinco leis, e o país espera na gaveta se você esquecer dele.', k: 'pais paises fundar criar bandeira ministro leis', de: ['acts', 'mn_pais'], cv: 'mn' },
  { i: '📒', t: 'O álbum da Copa', s: 'Abra pacotinho, bata bafo e descubra quem nunca vem. Se você for convocado, a figurinha é você.', a: 'Ações → Diversão, em ano de Copa. Nos outros anos, os antigos ficam na Caixa de álbuns.', k: 'copa mundo album figurinha bafo pacotinho', de: ['fun', 'kp_album'], cv: 'kp', min: 0, falta: G => { const y = G.year + Math.max(0, 6 - G.me.age), c = y + ((6 - (y % 4)) % 4); return c > G.year ? `Na Copa de ${c}` : ''; } },
  // AS QUATRO DO FIM: já escritas, escondidas até o pacote entrar no jogo. Confira só o texto e o caminho da ajuda
  { i: '💥', t: 'O gibi da sua vida', s: 'O que aconteceu de verdade, em quadrinhos, com balão, capa e um anúncio bobo.', a: 'Toque no seu rosto, no alto da tela, a partir dos 10 anos. A última edição sai na despedida, em Os retratos, e dá para guardar como imagem.', k: 'gibi gibis quadrinhos hq revista', de: ['me', 'gb'], cv: 'gb' },
  { i: '🙃', t: 'Mundos tortos', s: 'Uma vida em que uma regra é outra: cachorro fala, dinheiro é batata, ninguém mente.', a: 'Na tela Nova vida, toque em Mundo antes de nascer. O resto do mundo continua igual, o que não ajuda.', k: 'mundo torto batata fala falante ninguem mente', k2: 'cachorro', tem: () => S.mundos && S.mundos.view, abre: () => (viva() && viva().mt && UI().cur === 'game' ? UI().push(S.mundos.view) : novaVida()) },
  { i: '👂', t: 'O que contaram de você', s: 'O que você fez dá a volta na rua e chega diferente. Veja quem mudou o quê.', a: 'Quando o diário trouxer um boato, toque na linha: dá para desmentir, confirmar ou soltar outro. Ficam todos em Ações.', k: 'boato fofoca', de: ['acts', 'bt_rua'], cv: 'bt' },
  { i: '🗓️', t: 'Todo dia é dia de alguma coisa', s: 'Cada dia do ano ganhou um nome. Em alguns, também há o que fazer.', a: 'Toque na folhinha, no canto da tela inicial. Na Ficha dá para ver em que dia o personagem nasceu.', k: 'hoje folhinha calendario feriado', tem: () => S.hoje && S.hoje.abre, capa: 1, abre: () => S.hoje.abre() },
  { i: '👽', t: 'Ser ET', s: 'Sete dias disfarçado de gente numa família brasileira. A avó sabe desde o primeiro.', a: 'Na tela inicial, em Ser outra coisa. Quem desconfia de você aparece no próprio disfarce: conte as orelhas.', capa: 1, k: 'et extraterrestre alienigena alien ovni disco disfarce', tem: () => S.et, abre: () => S.et.abre() },
  { i: '🏠', t: 'Ser a casa', s: 'Cem anos, cinco famílias, e o que você esconder atrás do rodapé volta.', a: 'Na tela inicial, em Ser outra coisa: um gesto por cena, e dá para parar no meio e continuar depois.', capa: 1, k: 'ser casa rodape paredes', kt: 1, tem: () => S.sercasa, abre: () => S.sercasa.abre() },
  { i: '🏘️', t: 'A cidade das suas vidas', s: 'Cada vida que termina vira um prédio nela. Dá para batizar, passear e nascer lá.', a: 'Em Suas vidas, na aba Cidade. Com três vidas e a cidade batizada, dá para nascer nela pela tela Nova vida.', k: 'cidade das suas minhas vidas', tem: () => S.vidas && S.vidas.abre, falta: () => (vidas() ? '' : PRIMEIRA), abre: () => S.vidas.abre('cidade') },
  { i: '🗣️', t: 'Alguém conta a sua vida', s: 'A sua avó, um locutor, a vizinha da janela e mais quatro. Cada um com o seu segredo.', a: 'Ajustes → Quem conta a sua vida. Dá para trocar no meio, e o que acontece continua igual.', tem: () => S.narrador, abre: () => UI().push(S.narrador.view) },
  { i: '📨', t: 'Viva a minha vida', s: 'Mande o seu berço para alguém e compare, no fim, o que cada um fez com ele.', a: 'Terminou uma vida? Na despedida, toque em Desafiar alguém. Quem recebe só abre o link.', k2: 'amigo amiga', k: 'desafio desafiar codigo link mandar compartilhar comparar berco', tem: () => S.desafio, falta: () => (lapide() ? '' : PRIMEIRA), abre: () => UI().push(S.desafio.vManda(lapide())) },
  { i: '📲', t: 'Jogar sem internet', s: 'Instale o jogo no aparelho. Ele abre até no elevador.', a: 'Ajustes → Dá para instalar. A versão nova chega sozinha e só entra na próxima vez que você abrir.', tem: () => (B.MENU.cfg || []).some(d => d.id === 'bolso'), abre: () => { const it = (B.MENU.cfg || []).find(d => d.id === 'bolso').item(); it.fn(); } },
  { i: '🦸', t: 'Um poder que não serve para nada', s: 'Uma vida em cada seis descobre um. Até o dia em que ele serve.', a: 'Se você descobriu um poder na infância, ele fica em Ações → O seu poder, e dá para usar uma vez por ano.', k: 'super poder poderes superpoder heroi heroina', de: ['acts', 'sp_poder'], raro: 'Aparece sozinho, em uma vida a cada seis', pronta: 'poder' },
  { i: '🎨', t: 'A vida desenhada', s: 'Os grandes momentos vêm em desenho, com o seu rosto e um detalhe escondido em cada um.', a: 'Nos momentos importantes, o desenho no alto do cartão mostra você e a sua gente.', so: 1 },
  { i: '🥁', t: 'Agora dá para ouvir', s: 'A plateia ri (ou o grilo canta), o tambor rufa antes do salto e a porta da casa range mais a cada década.', a: 'Os sons das cenas seguem o volume de Efeitos, em Ajustes. Com o som desligado, nada toca.', so: 1 },
  { i: '🕯️', t: 'A despedida mais calma', s: 'Primeiro o rosto, o nome e quem ficou. O resto espera atrás de portas.', a: 'Toque numa porta para abrir os retratos, a família ou os números. Continuar e Nova vida ficam sempre embaixo.', so: 1 },
  { i: '👥', t: 'Vida em roda', s: 'Um celular, a sala inteira e uma vida só. No fim, o jogo diz de quem foi a culpa.', a: 'Na tela Nova vida, toque em Jogar em roda e escreva de dois a seis nomes. No meio de uma vida, a roda fica no Menu.', tem: () => S.roda && S.roda.vRoda, abre: () => (viva() && UI().cur === 'game' ? UI().push(S.roda.vRoda) : S.roda.chama(novaVida)) },
  { i: '🎮', t: 'Minijogos refeitos', s: 'O goleiro tem mania, a prova não repete pergunta e perder ficou mais engraçado.', a: 'Sem vontade de jogar? “Resolver no automático” decide por você, e o ✕ encerra a partida.', so: 1 }
];

// ======================================================================
// O QUE DÁ PARA FAZER AGORA
// ======================================================================
// a vida em andamento: a que está na tela ou a que ficou guardada (nunca é mudada aqui)
let guardada = null;
const vida = () => (UI().cur === 'game' && B.G && B.G.me ? B.G : guardada);
const releGuardada = () => { guardada = tenta(() => { const s = B.loadSave(); return s && s.me ? (B.migra ? B.migra(s) : s) : null; }, null); };
const viva = () => { const G = vida(); return G && !G.dead ? G : null; };
const com = (G, f) => { const g0 = B.G; B.G = G; try { return f(); } catch (e) { return null; } finally { B.G = g0; } };
const reg = n => (B.MENU[n.de[0]] || []).find(d => d.id === n.de[1]);
const porta = n => B.menuItems(n.de[0]).concat(B.menuItems(n.de[0], undefined, 'top')).find(it => it._m === n.de[1] && it.fn && !it.dis) || null;
const lapide = () => { const L = (B.meta && B.meta.cemetery) || [], D = S.desafio; for (const l of L.slice(0, 8)) if (l && l.age >= 10) { const o = D && D.codigo ? D.codigo(l) : null; if (o) return { c: o.c, p: [o.p[o.p.length - 1]] }; } return null; };
NV.linhas = () => NV.L.filter(n => (n.de ? !!reg(n) : !n.tem || !!tenta(n.tem, 0)));
// o que também mora na tela inicial e já não é novidade: só para a busca
const capaDe = id => () => { const b = B.TITLE.find(x => x.id === id); if (b) b.fn(); };
NV.CAPA = [
  { i: '🎭', t: 'Vidas prontas', k: 'vidas prontas comeco cenario', capa: 1, abre: capaDe('ql') },
  { i: '📱', t: 'Passa o celular', k: 'passa celular jogar dois duas dupla jogadores pessoas amigos juntos multiplayer', s: 'Duas pessoas no mesmo aparelho. A sua vida fica guardada', capa: 1, abre: () => S.dois.abre(), tem: () => S.dois && S.dois.abre },
  { i: '📅', t: 'Vida do dia', k: 'vida do dia diaria', capa: 1, abre: capaDe('daily') },
  { i: '🐕', t: 'Ser caramelo', k: 'ser caramelo cachorro vira lata', capa: 1, tem: () => S.caramelo, abre: () => S.caramelo.abre() },
  { i: '🐱', t: 'Ser gato', k: 'ser gato', capa: 1, tem: () => S.gato, abre: () => S.gato.abre() }
];
// a busca dos menus já enxerga a vida e os Ajustes; daqui sai o que mora na tela inicial (campo k: as palavras, sem acento)
// e, quando a coisa existe mas ainda não dá, uma linha { note } com a condição
NV.palavras = () => NV.L.concat(NV.CAPA).map(n => (n.k || '') + ' ' + (n.k2 || '')).join(' ');
NV.busca = W => {
  if (!W.length) return []; const tem = (k, w) => S.menus.casa(k, w) >= (w.length < 4 ? 3 : 2), bate = n => W.every(w => tem(n.k + ' ' + (n.k2 || ''), w)) && W.some(w => tem(n.k, w)), out = [], pq = [];
  if (UI().cur !== 'game') releGuardada();
  for (const n of NV.linhas().concat(NV.CAPA.filter(x => !x.tem || tenta(x.tem, 0)))) {
    if (!n.k || !bate(n) || (n.kt && !W.includes('ser'))) continue;
    const e = estado(n); if (e.ok && n.de && !e.pr) continue; // está nos menus: a busca acha por lá
    if (e.ok) out.push({ icon: n.i, t: n.t, s: n.capa ? (n.s && !n.a ? n.s : 'Na tela inicial. A sua vida fica guardada') : e.pr ? 'Aparece em uma vida a cada seis. Ou comece por uma vida pronta' : n.s, go: true, fn: () => NV.vai(n) });
    else if (e.t) pq.push({ note: `${n.i} <b>${esc(n.t)}</b>: ${esc(e.t.charAt(0).toLowerCase() + e.t.slice(1))}.` });
  }
  return out.slice(0, 3).concat(pq.slice(0, 2));
};
NV.ajuda = () => NV.linhas().map(n => ({ icon: n.i, t: n.t, s: n.a || n.s }));

// ok: o botão leva · nasce: falta uma vida · t: a condição, com p: 1 se o diário pode avisar · so: sem botão
const estado = NV.estado = n => {
  if (n.so) return { so: 1 };
  const G = viva();
  if (n.abre) { const q = n.falta ? tenta(() => n.falta(G), '') : ''; return q ? { t: q } : { ok: 1 }; }
  if (G && com(G, () => porta(n))) return { ok: 1 };
  if (n.pronta && S.modos && S.modos.def && S.modos.def(n.pronta)) return { ok: 1, pr: 1 };
  if (!G) return n.raro ? { t: n.raro } : { nasce: 1 };
  if (n.raro) return { t: G.prison && G.sp && G.sp.y ? 'Depois da prisão' : n.raro };
  const d = reg(n), a = G.me.age, min = n.min ?? d.min, max = n.max ?? d.max, p = n.cv && S.descoberta && S.descoberta.pede && S.descoberta.lista.some(c => c.id === n.cv) ? 1 : 0;
  if (min != null && a < min) return { t: `Aos ${min} anos`, p };
  if (max != null && a > max) return { t: 'Só na próxima vida', p };
  if (G.prison) return { t: 'Depois da prisão', p };
  if (com(G, () => B.away())) return { t: 'De volta à Terra', p };
  const q = n.falta ? com(G, () => n.falta(G)) : '';
  return { t: q || (G.royal && G.royal.st !== 'deposto' ? 'Não com uma coroa na cabeça' : 'Agora não dá'), p };
};

// ======================================================================
// O BOTÃO
// ======================================================================
// sai da vida aberta sem perder nada, como em "Salvar e voltar ao início"
const paraCapa = () => { if (UI().cur !== 'game' || !B.G) return ''; const n = B.G.me.first; B.save(); UI().close(); B.screens.title(); return n; };
// a tela Nova vida, com a mesma pergunta de quem toca no botão da capa
const novaVida = () => { paraCapa(); if (UI().close) UI().close(); document.getElementById('btnNew').click(); };
const entraNaPorta = n => {
  UI().open(NV.tela); const it = tenta(() => porta(n), null);
  if (it) it.fn(); else UI().toast('A vida andou, e isso ficou para depois.', '🍃');
};
NV.vai = async n => {
  const e = estado(n);
  if (e.pr) { const q = paraCapa(); if (UI().close) UI().close(); S.modos.detalhe(n.pronta); if (q) UI().toast(`A vida de ${q} está guardada. É só continuar.`, '💾'); return; }
  if (e.ok && n.abre) { const q = n.capa ? paraCapa() : ''; n.abre(); if (q) UI().toast(`A vida de ${q} está guardada. É só continuar.`, '💾'); return; }
  if (e.ok) { if (UI().cur !== 'game') { B.continua(); if (UI().cur !== 'game') return; } return entraNaPorta(n); }
  if (e.nasce) return semVida(n);
};
const semVida = async n => {
  const d = reg(n), min = n.min ?? d.min, cedo = (n.max ?? d.max ?? 99) < 18, s = B.loadSave(), fim = !s || !s.dead || !s.me ? '' : (s.npcs || []).some(x => x && x.alive && x.rel === 'filho') ? ` Para continuar a família ${s.me.last}, faça isso antes.` : ` ${s.me.first} continua em Suas vidas.`;
  const i = await UI().modal({ icon: n.i, title: n.t, text: `Isto acontece dentro de uma vida${cedo ? `, entre os ${min} e os ${n.max ?? d.max} anos` : min ? `, a partir dos ${min} anos` : ''}. ${cedo ? 'Tem que ser desde o berço.' : 'Posso adiantar uma até os 18: a infância passa em alguns segundos e você já chega lá.'}${fim}`, choices: [{ t: cedo ? 'Nascer agora' : 'Começar aos 18', cls: 'primary' }, { t: 'Nascer do zero', sub: n.cv ? 'O diário avisa quando chegar a hora' : '' }, { t: 'Agora não' }].filter((c, k) => !cedo || k !== 1) });
  if (i === 0 && !cedo) return NV.jovem(n);
  if (cedo ? i === 0 : i === 1) { if (n.cv && S.descoberta.pede) S.descoberta.pede(n.cv, 1); if (UI().close) UI().close(); B.clearSave(); B.G = null; B.screens.create(); }
};
// uma vida comum que já começa com 18 anos, vivida no automático pelo motor das Vidas prontas (js/sys/modos.js). Não conta como vida pronta
let indo = false;
NV.jovem = async n => {
  const QL = S.modos, SC = B.screens; if (indo || !QL || QL.vivendo) return null; indo = true;
  try {
    const v = { id: 'nd_18', idade: 18, passado: {} }, o = QL.pessoa(v); UI().close(); B.clearSave(); B.G = null; QL.telaVive(v, o); let G = null;
    try { G = await QL.vive(v, { g: o.g, first: o.first, last: o.last, country: o.country, city: o.city }, QL.passoVive); }
    catch (e) { console.error('novidades 18', e); B.G = null; UI().toast('Essa vida enguiçou no caminho. Tente de novo.', '🛠️'); SC.title(); return null; }
    if (o.av) G.me.av = Object.assign({}, o.av);
    if (B.meta.ql && B.meta.ql.v) { delete B.meta.ql.v[v.id]; B.saveMeta(); }
    B.save(); SC.game(); if (n) entraNaPorta(n);
    return G;
  } finally { indo = false; }
};

// ======================================================================
// A PÁGINA
// ======================================================================
const NOVAS = 13; // quantas linhas do alto de NV.L são desta versão
const rotulo = { ok: 'Experimentar', nasce: 'Experimentar' };
const cartao = (n, k, e) => {
  const c = n.cv, sim = e.p && S.descoberta.pedido(c);
  return `<div class="nd-c"><span class="nd-i" aria-hidden="true">${n.i}</span><div class="nd-t"><b>${esc(n.t)}</b><p>${esc(n.s)}</p>${e.so ? '' : `<div class="nd-a">${e.t ? `<span class="nd-q">${esc(e.t)}</span>${e.p ? `<button type="button" class="btn sm" data-nda="${k}" aria-pressed="${!!sim}" aria-label="${esc(`${sim ? 'O diário vai avisar' : 'Me avise'}: ${n.t}`)}">${sim ? '✓ Vou avisar' : 'Me avise'}</button>` : ''}` : `<button type="button" class="btn sm primary" data-ndv="${k}" aria-label="${esc(`${rotulo[e.ok ? 'ok' : 'nasce']}: ${n.t}`)}">Experimentar</button>`}</div>`}</div></div>`;
};
const pagina = velhas => () => {
  releGuardada(); const G = viva(), L = NV.linhas().map(n => ({ n, k: NV.L.indexOf(n) })).filter(x => (x.k >= NOVAS) === velhas).map(x => ({ n: x.n, k: x.k, e: estado(x.n) })), it = [];
  const bloco = (h, X) => { if (X.length) it.push(...(h ? [{ h }] : []), { html: X.map(x => cartao(x.n, x.k, x.e)).join('') }); };
  bloco('', L.filter(x => x.e.ok || x.e.nasce));
  bloco(G ? `Mais adiante, com ${G.me.first}` : 'Mais adiante', L.filter(x => x.e.t));
  bloco('Já está em toda vida', L.filter(x => x.e.so));
  return {
    title: velhas ? 'O que chegou antes' : 'Novidades', semLupa: true,
    top: `<p class="nd-s">${G ? (UI().cur === 'game' ? `Toque e vá direto, com ${esc(G.me.first)}, ${B.anos(G.me.age)}.` : `Os botões abrem na vida de ${esc(G.me.first)}, ${B.anos(G.me.age)}.`) : 'Toque e vá direto. Se precisar de uma vida, eu arrumo uma.'}</p>`,
    items: it.concat(velhas ? [] : [{ icon: '🎈', t: 'O que chegou antes', s: 'O circo, o palco, os mundos tortos e o resto da versão 15', go: true, fn: () => UI().push(NV.antes) }, { icon: '❔', t: 'Como jogar', s: 'Tudo o que já existia, explicado em uma linha', go: true, fn: () => UI().push(B.screens.viewHelp) }]),
    mount: el => {
      if (B.meta.nd !== NV.v) { B.meta.nd = NV.v; B.saveMeta(); }
      el.querySelectorAll('[data-ndv]').forEach(b => { b.onclick = () => { B.sfx('tap'); NV.vai(NV.L[+b.dataset.ndv]); }; });
      el.querySelectorAll('[data-nda]').forEach(b => { b.onclick = () => { B.sfx('tap'); const n = NV.L[+b.dataset.nda], D = S.descoberta, on = !D.pedido(n.cv); D.pede(n.cv, on); if (on) UI().toast('Anotado. O diário avisa quando der.', '📌'); UI().refresh(); }; });
    }
  };
};
NV.tela = pagina(false); NV.antes = pagina(true);
NV.abre = () => UI().open(NV.tela);
if (B.addMenu) B.addMenu('cfg', { id: 'nd_cfg', order: 1, prison: true, space: true, item: () => ({ aj: 'novo', icon: '🎈', t: 'Novidades da versão ' + NV.v, s: 'Um botão leva até cada uma', hot: B.meta.nd !== NV.v, go: true, busca: 'novidade novo versao atualizacao mudou experimentar o que tem de novo', fn: () => UI().push(NV.tela) }) });

if (B.css) B.css(`
.nd-s{font:600 16px/1.35 var(--f-b);color:var(--tx2);margin:2px 4px 12px;text-wrap:pretty}
.nd-c{display:grid;grid-template-columns:46px minmax(0,1fr);gap:0 11px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 12px 12px 10px;margin-bottom:9px}
.nd-i{width:46px;height:46px;border-radius:14px;background:var(--bg2);display:grid;place-items:center;font-size:26px;line-height:1;--tg:0}
.nd-t b{display:block;font:600 18.5px/1.2 var(--f-t);overflow-wrap:anywhere}.nd-t b{font-kerning:none}
.nd-t p{margin:3px 0 0;font:500 15px/1.4 var(--f-b);color:var(--tx);text-wrap:pretty}
.nd-a{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-top:10px}
.nd-a .btn{min-height:44px;padding:8px 16px;font-size:16px}
.nd-q{font:700 14.5px/1.3 var(--f-b);color:var(--tx2);flex:1 1 110px}
.nd-a .btn[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--line)}
`);
})();
