/* BoboLife — A sua ligação é muito importante (nn_), 1 de 4: as empresas e o que as vozes gravadas dizem.
   Opção = [tipo, o que a voz diz, o que acontece se apertar]
     a volta ao mesmo menu · l recomeça a leitura · e cai na espera · v contrata mais alguma coisa · d passa adiante por engano da empresa · x parece cancelar e não cancela
   S = as saídas de verdade: [L comprida que ninguém ouve até o fim, F depois do falso fim, E eufemismo]
   {a|b} concorda com quem joga · [a|b] com a pessoa do outro lado · {n} {pet} {min} {emp}: ctx() em sac.js */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = B.sys.sacTxt = {};

X.E = {
  fi: { n: 'Bobonet', q: 'Internet', ic: '📡', c: '#5b3fd6', mes: 119, multa: 190, min: 19, voz: 'Clareana, a voz da Bobonet', to: 0,
    d: 'Rápida no contrato. Lenta na sala.',
    i: ['Olá! Eu sou a Clareana, a voz da Bobonet. A sua ligação é muito importante. Ouça com calma, porque eu só falo nesta velocidade.', 'Que bom que você continua aqui. Este menu mudou ontem, para a sua comodidade.', 'Pouca gente conhece este menu. Pise com cuidado.'],
    o: [
      ['v', 'Se a sua internet está lenta, compre a rápida.', 'Contratada. A lenta continua, porque ela vem no pacote.'],
      ['v', 'Quer levar um telefone fixo? Qualquer botão serve. Este também.', 'Parabéns pelo telefone fixo. Ele já está tocando. Somos nós.'],
      ['a', 'Internet que só funciona no banheiro.', 'O banheiro é a sua área de cobertura. O resto da casa é cortesia.'],
      ['a', 'Caso o técnico esteja na sua casa desde terça.', 'Dê água a ele. O prazo é de cinco a sete técnicos.'],
      ['a', 'Já desligou da tomada e contou até dez? Conte até onze.', 'Onze. Também não resolveu, mas foi bom contar com você.'],
      ['e', 'Para saber quando a internet volta, aguarde ela voltar.', 'Boa ideia. Aguarde.'],
      ['a', 'O manual do aparelho, lido por um ator.', '“Capítulo um. A luz vermelha. Ela pisca, Henrique, e você sabe por quê.”'],
      ['a', 'Se o nome da sua rede for um recado para o vizinho.', 'O vizinho mudou o nome da dele para uma resposta. Quer que eu leia?'],
      ['l', 'Para reclamar do sinal, faça um sinal.', 'Não vi. Vamos começar do começo.'],
      ['a', 'A luzinha está laranja?', 'A minha também. Estamos todas preocupadas.'],
      ['a', 'Para medir a sua velocidade, corra.', 'Você foi até a geladeira e voltou. Nove megas.'],
      ['x', 'Para cancelar, escolha o que deseja cancelar: o cancelamento.', 'Cancelamento cancelado. O seu plano segue firme.'],
      ['x', 'Cancelar a visita do técnico que não ia mesmo.', 'Cancelada. Ele ficou aliviado.'],
      ['x', 'Cancelar esta musiquinha.', 'Não dá. Quem canta é o Wagner, do financeiro. Ele mora com o diretor.']],
    S: ['Para conhecer a nossa história, a nossa missão, a nossa visão, os nossos valores, o nosso coral, a árvore que plantamos no estacionamento e, já que você continua aí, o setor que encerra contratos.', 'Ah. Tem também este aqui, que a gente não costuma ler. É sobre ir embora.', 'Para dizer aquela palavra que começa com C.'],
    T: { t: 'A sua fidelidade vence em catorze dias. Infelizmente, ela se renova em treze. Deseja esperar o dia que falta?', o: [['Esperar o dia que falta', 'O dia que falta foi descontinuado. Obrigada por gostar dele.', 3], ['“Fidelidade a quem?”', 'A gente também não sabe. Está no contrato, na parte que é uma foto do contrato.', 1], ['Perguntar pela multa', 'A multa é opcional. Ela é obrigatória, mas a senhora que cobra é um amor.', 2]] } },

  ac: { n: 'Corpo & Promessa', q: 'Academia', ic: '🏋️', c: '#c8421f', mes: 99, multa: 150, min: 19, max: 78, voz: 'a gravação do seu treinador', to: 5,
    d: 'Você foi em janeiro. A mensalidade foi o ano todo.',
    i: ['VAMOS LÁ! Aqui é a gravação do seu treinador! RESPIRA! Este menu tem três séries de oito opções!', 'BOA! Segunda série! Quem desiste agora perde tudo o que ainda não ganhou!', 'ÚLTIMA SÉRIE! Dói porque funciona! Não funciona, mas DÓI!'],
    o: [
      ['v', 'Plano anual! Você vem em janeiro e paga em todos!', 'FECHADO! São doze meses! Eu acredito em uns dois!'],
      ['v', 'Traga um amigo! Ele também não vem!', 'Matrícula feita no nome do amigo! Qual é o nome dele? NÃO IMPORTA!'],
      ['a', 'A sua toalha está aqui desde março.', 'Ela criou músculo! Não chegue por trás!'],
      ['a', 'Uma frase para te motivar!', 'Não pare quando cansar! Pare quando a CATRACA travar!'],
      ['a', 'Para congelar a matrícula, vista um casaco!', 'CONGELADA! O boleto não sente frio!'],
      ['a', 'Se você só vem para tomar banho.', '(Baixinho.) Eu também. A água daqui é ótima.'],
      ['l', 'Cansou de ouvir? MAIS UMA!', 'DO COMEÇO! Olha a postura!'],
      ['a', 'O professor que corrige o seu agachamento com os olhos.', 'Ele viu. Não vai falar nada. Balançou a cabeça.'],
      ['e', 'A esteira número 4, em manutenção desde a inauguração!', 'Entra na fila! Fila também é exercício!'],
      ['a', 'Quantas vezes você veio este ano?', 'DUAS! E numa delas era para pedir informação!'],
      ['a', 'Aqui ninguém diz “não consigo”! Diz “boleto em dia”!', 'ISSO! MAIS ALTO! O seu vizinho ainda não acordou!'],
      ['x', 'Quer cancelar? QUERER É O PRIMEIRO PASSO! O segundo são trinta flexões!', 'Você fez quatro. A GENTE ACEITA QUATRO! Mas não cancela!'],
      ['x', 'Cancelar o dia de perna!', 'NEGADO! O Wagner pulou o dia de perna! OLHA O WAGNER!'],
      ['x', 'Cancelar a culpa!', 'A culpa é grátis! É o único aparelho que você usa em casa!']],
    S: ['Para horários de bicicleta, pilates, pilates na bicicleta, dança, luta, dança que é luta, alongamento, aula de respirar, avaliação física, avaliação da avaliação e gente que quer paz!', '(Mais baixo.) Olha. Entre nós. Tem mais uma aqui. Eu também já quis ir embora.', 'Se o seu corpo é um templo e você quer fechar para reforma!'],
    T: { t: 'Para confirmar que é VOCÊ, faça dez polichinelos agora! Eu ESPERO!', o: [['Fazer os dez', 'DEZ! Eu ouvi tudo! Um copo caiu no oitavo, mas valeu!', 3], ['Ofegar no telefone', 'QUE FÔLEGO! Você não saiu do sofá! O sofá também rangeu de MENTIRA?', 1], ['“Dói aqui.”', 'Onde? ONDE? Ah, na mensalidade! Essa dói em todo mundo!', 2]] } },

  sa: { n: 'Calma Saúde', q: 'Plano de saúde antigo', ic: '🩺', c: '#0e7f78', mes: 240, multa: 160, min: 24, voz: 'Serena, a voz da Calma Saúde', to: -4,
    d: 'O de dois planos atrás. Ele nunca soube que acabou.',
    i: ['Respire. Você ligou para a Calma Saúde. Se for uma emergência, respire mais depressa.', 'Sinta os seus ombros. Sinta a mensalidade. Solte só os ombros.', 'Você chegou a um lugar calmo. Aqui ninguém nunca foi atendido.'],
    o: [
      ['v', 'Para incluir um dependente, diga um nome.', 'Ouvi “alô”. Alô foi incluído. Alô paga inteira.'],
      ['v', 'O dedinho do pé é coberto à parte.', 'Dedinho esquerdo coberto. O direito fica por sua conta e risco.'],
      ['a', 'Para autorizar um exame, faça o exame.', 'O exame ficou ótimo. Por isso, não foi autorizado.'],
      ['e', 'Se dói quando você aperta, aperte.', 'Doeu em mim também. Vou te passar para a espera, que é analgésica.'],
      ['a', 'O doutor que atende às terças ímpares.', 'A próxima terça ímpar caiu numa quarta.'],
      ['a', 'Letra de médico? Descreva o desenho.', 'Parece uma onda. Tome duas.'],
      ['a', 'Para saber o que o plano cobre, descubra.', 'Isso. Ele cobre e você descobre.'],
      ['l', 'Se você melhorou enquanto esperava.', 'Que bom. A espera é a nossa especialidade. Voltando ao início do tratamento.'],
      ['a', 'Carência de afeto.', 'São cento e oitenta dias. Depois, um abraço por ano, com coparticipação.'],
      ['a', 'Jingle que não sai da cabeça.', 'Não tem cura. Ele sai sozinho em cinco dias, assobiando.'],
      ['a', 'Para ouvir o coração do atendente.', '(Tum, tum.) Ele está bem. Obrigada por perguntar. Ninguém pergunta.'],
      ['x', 'Para cancelar o plano, prove que está saudável demais para ele.', 'Recebemos. Com essa saúde, você é o cliente dos nossos sonhos. Mantido.'],
      ['x', 'Cancelar uma consulta que ainda não marcou.', 'Desmarcada. Foi o nosso atendimento mais rápido do ano.'],
      ['x', 'Cancelar o doutor Wagner.', 'O doutor Wagner não é doutor. É do financeiro. Ele só usa branco.']],
    S: ['Para raio X, raio Y, acupuntura, escalda-pés, fisioterapia do dedão, exame de sangue, exame de consciência, segunda opinião, terceira opinião, opinião da vizinha e alta definitiva.', 'Ainda sinto a sua presença. Existe mais uma porta. Ela não tem maçaneta, mas tem número.', 'Para receber alta da gente.'],
    T: { t: 'De zero a dez, quanto dói ir embora?', o: [['Zero', 'Zero. Vou te encaminhar para o cardiologista. Ele procura corações.', 2], ['Cinco', 'Cinco é dor de quem volta. Vou deixar a sua ficha em cima da mesa.', 1], ['Dez', 'Dez. Então fique. Não? Então não é dez. Vou anotar sete.', 2]] } },

  ba: { n: 'BoboBank', q: 'Conta no banco', ic: '🏦', c: '#14532d', mes: 38, multa: 45, min: 19, voz: 'a voz verificada do BoboBank', to: -7,
    d: 'A conta que você abriu para ganhar um cofrinho.',
    i: ['BoboBank. Para a sua segurança, esta ligação está sendo gravada, ouvida e comentada.', 'Identidade quase confirmada. Falta descobrir se você é quem a gente pensa.', 'Área restrita. Fale baixo. O dinheiro está dormindo.'],
    o: [
      ['v', 'Empréstimo aprovado que você não pediu.', 'Depositado e já cobrado. Foi tão rápido que a gente se emocionou.'],
      ['v', 'Seguro contra a perda do cartão do seguro.', 'Contratado. Guarde o cartão do seguro do cartão num lugar seguro.'],
      ['a', 'Para ouvir o seu saldo, sente-se.', 'Sentou? O saldo também. Faz tempo que ele não levanta.'],
      ['a', 'Esqueceu a sua senha? Nós não.', 'É a data de sempre, ao contrário. A gente comentou no almoço.'],
      ['a', 'A tarifa que existe para a outra tarifa não se sentir só.', 'Elas mandaram um abraço. O abraço é tarifado.'],
      ['a', 'Se você é um golpista, digite o código da sua quadrilha.', 'Código inválido. Obrigado pela honestidade.'],
      ['a', 'Para falar com o seu gerente, adivinhe o nome dele.', 'Não é Wagner. Era, até quinta.'],
      ['e', 'Comprovante de que a fila existe.', 'Impresso. Retire na fila.'],
      ['l', 'Desbloquear o cartão que bloqueamos porque você usou.', 'Desbloqueado. Pedir desbloqueio é suspeito, então bloqueamos. Do início, por favor.'],
      ['a', 'Para investir, respire fundo e leia noventa páginas.', 'Página um. “Rentabilidade passada não garante nem a passada.”'],
      ['a', 'Por que a agência fecha às três?', 'Ela não fecha. Ela se recolhe.'],
      ['x', 'Cancelar o cartão que nunca chegou.', 'Cancelado. Ele chega amanhã.'],
      ['v', 'Para cancelar a conta, abra uma conta de cancelamento.', 'Aberta. Ela tem tarifa, cartão e um gerente chamado Wagner.'],
      ['x', 'Cancelar esta gravação.', 'Cancelada. (Uma voz igual, um pouco mais grave.) BoboBank, boa tarde.']],
    S: ['Para câmbio, cofre, consórcio, carnê, cheque, cheque do cheque, moeda estrangeira, moeda antiga, moeda de chocolate, doações ao próprio banco e encerramento.', 'A gravação devia ter parado aqui. Se você ouviu isto, tem direito a mais uma.', 'Para tirar o seu dinheiro daqui sem precisar de uma meia na cabeça.'],
    T: { seg: 1, t: 'Para a sua segurança, uma pergunta que só você sabe responder:', o: [] } },

  rv: { n: 'Trator & Decoração', q: 'Revista que você nunca assinou', ic: '🚜', c: '#8a4b12', mes: 26, multa: 30, min: 19, voz: 'a gravação da Trator & Decoração', to: 3,
    d: 'Mensal, para quem ara e para quem arruma a sala.',
    i: ['Trator & Decoração, boa tarde. Quem fala é a gravação. Eu sou mais velha que este telefone, tenha paciência comigo.', 'Que alegria, alguém passou da primeira página. Puxe uma poltrona. Nós recomendamos a verde.', 'Chegamos ao arquivo morto. Cuidado com as pilhas. A do ano em que choveu anda torta.'],
    o: [
      ['v', 'Renovar por dez anos.', 'Renovada. Na década que vem tem pôster.'],
      ['v', 'A edição de bolso, para bolso de trator.', 'Enviada. Vai precisar de duas pessoas e de um portão.'],
      ['v', 'Nunca assinou? Assine aqui embaixo para confirmar.', 'Confirmado. Que letra bonita.'],
      ['a', 'A matéria de capa: “Cortina na cabine, sim ou não?”', 'Sim. Foram onze páginas para chegar nisso.'],
      ['a', 'Se a sua revista só abre na página 40.', 'É a do sofá de três lugares. Ela também não resiste.'],
      ['a', 'O horóscopo dos tratores.', 'Semana boa para arar. Evite ladeira e cunhado.'],
      ['e', 'Concurso Poltrona do Ano: o resultado sai nesta ligação.', 'Aguarde. O júri está sentado nelas.'],
      ['a', 'Para falar com o trator.', '(Motor.) Ele disse que lá em casa está todo mundo bem.'],
      ['l', 'Dona Gravação, a senhora pode repetir?', 'Posso, minha flor. É para isso que eu fui feita. Do começo.'],
      ['a', 'Cartas de quem lê.', 'Temos uma. É sua. Já respondemos duas vezes.'],
      ['a', 'Receitas que cabem num volante.', 'Bolo de fubá em ponto morto. Pegue a caneta.'],
      ['x', 'Para cancelar a assinatura, rabisque uma assinatura.', 'Rabiscou? Ficou igualzinha à do contrato.'],
      ['x', 'Cancelar o brinde.', 'O brinde era um chaveiro. Agora ele vai com uma carta de mágoa.'],
      ['x', 'Cancelar a palavra cruzada que ficou pela metade.', 'Sete letras, “do financeiro, canta bem”. Começa com W. Não vá embora sem essa.']],
    S: ['Para edições antigas, edições muito antigas, a edição que previu o fim da franja, o encarte de tapetes, a errata do encarte, a errata da errata e despedidas.', 'O telefone ainda está quentinho. Quem gravou isto deixou mais um número, caso alguém precisasse ir.', 'Para fechar a revista e apagar a luz.'],
    T: { t: 'Antes de seguir, uma curiosidade nossa: em todos estes anos, qual foi a sua matéria preferida?', o: [['“Doze pufes para a colheita”', 'Ninguém nunca tinha escolhido essa. Quem escreveu está aqui do lado, fingindo que não ouviu.', 2], ['“O tapete que ninguém pisou”', 'Essa ganhou um prêmio. Nós demos o prêmio. Mesmo assim foi emocionante.', 2], ['“Nunca li.”', 'Tudo bem. A gente também só olha as figuras.', 1]] } },

  ad: { n: 'AdeusFácil', q: 'O serviço que cancela os outros', ic: '👋', c: '#a11d5b', mes: 49, multa: 60, min: 19, voz: 'Tchau, a voz da AdeusFácil', to: 7,
    d: 'Você contratou para nunca mais ligar para ninguém.',
    i: ['AdeusFácil! A gente cancela tudo para você. Tudo, menos a gente.', 'Percebemos que você quer nos deixar. Já ligamos para nós mesmos e estamos na espera.', 'Estamos ouvindo a mesma música que você. É horrível. Nunca tínhamos ouvido deste lado.'],
    o: [
      ['a', 'Cancelar um amigo com educação.', 'Escreva “vamos marcar”. Ele entende.'],
      ['a', 'Cancelar o domingo à noite.', 'Tentamos. Ele mudou de nome e voltou como segunda.'],
      ['a', 'Cancelar a chuva.', 'Reagendada para o dia da sua mudança.'],
      ['a', 'Alguém do seu passado ainda usa a sua senha de filmes.', 'Trocamos a senha. Em algum lugar, uma pessoa parou no meio do episódio sete.'],
      ['v', 'Cancelamento com flores.', 'Contratado. As flores também têm fidelidade.'],
      ['v', 'Cancele três coisas e leve quatro.', 'A quarta é surpresa. Olhe a fatura.'],
      ['e', 'Para cancelar a espera, aguarde.', 'Aguarde.'],
      ['l', 'Para cancelar esta opção.', 'Cancelada. As outras foram junto. Vamos montar o menu de novo.'],
      ['x', 'Para cancelar a AdeusFácil, fale com a AdeusFácil.', 'Olá! Você está falando com a AdeusFácil. A gente cancela tudo para você.'],
      ['x', 'Cancelar o Wagner.', 'Ninguém cancela o Wagner.']],
    S: ['Para cancelar barulho, buraco, boato, bingo, bigode, batizado, barriga, boleto de batizado, brinde, briga por brinde e contrato.', 'Está bem. Você aprendeu com a gente. Tome.', 'Para fazer com a gente o que a gente faz com os outros.'],
    T: { t: 'Você não quer deixar de não cancelar?', o: [['Sim', 'Então não. Ou então sim. Vamos seguir como se você tivesse entendido.', 2], ['Não', 'Esse não é um sim. Muito esperto. Siga.', 1], ['“Repita devagar.”', 'Você… não… quer… deixar… Perdi. Pode passar.', 2]] } }
};

// servem para qualquer empresa
X.G = [
  ['d', 'Para falar com um atendente, desista.', 'Que bom que você desistiu. Um atendente vai atender.'],
  ['a', 'Este menu em idioma de baleia.', 'Uuuuuuooooommmm. (A parte sobre a multa é comovente.)'],
  ['a', 'Se você é o João, a sua mãe ligou.', 'Ela disse que não é nada. Ligue correndo.'],
  ['a', 'Quem já tentou ontem.', 'Nós lembramos. O andar inteiro torceu por você.'],
  ['a', 'Caso esteja chorando, aperte devagar.', 'Pronto, pronto. Passou. A mensalidade não, mas passou.'],
  ['a', 'Esta opção está em obras.', '(Marteladas.) Cuidado com o degrau.'],
  ['a', 'Não aperte esta.', 'Eu falei.'],
  ['l', 'Para voltar ao menu, sinta saudade dele.', 'Ele também sentiu. Olha ele aí.'],
  ['a', 'Elogios.', 'Nenhum elogio encontrado. Quer deixar o primeiro?'],
  ['a', 'Se a sua dúvida é se vale a pena.', 'Essa é a dúvida de todo mundo aqui.'],
  ['a', 'Quem canta a música da espera?', 'É o Wagner, do financeiro. Ele pediu para a gente não contar.'],
  ['e', 'Para pessoas com pressa.', 'Um instante.'],
  ['a', 'Se você discou errado e está gostando.', 'A gente também está. Fique.'],
  ['a', 'Para provar que você não é um robô, hesite.', 'Hesitou. Robô não hesita. Quase sempre.'],
  ['e', 'A nossa fila mais curta.', 'Ela é curta e larga. Você é a nona pessoa, na largura.'],
  ['a', 'Para falar com o responsável, defina responsável.', 'Boa definição. Não temos ninguém assim.'],
  ['a', 'O estagiário quer dizer uma coisa.', '“Oi. É o meu primeiro dia. Acho que este botão não devia dar em mim.”'],
  ['l', 'Todas as anteriores.', 'Que coragem. Executando todas, da primeira em diante.'],
  ['a', 'Horário de atendimento.', 'É agora. Está acabando. Acabou. Voltou.'],
  ['a', 'Se alguém na sua casa disse “deixa que eu ligo”.', 'Essa pessoa está no sofá. Não olhe agora.'],
  ['a', 'Treino de paciência, módulo avançado.', 'Inspire. Expire. Renove. Perdão, foi reflexo.'],
  ['a', 'Para ouvir o silêncio.', '…É o nosso melhor produto.'],
  ['a', 'Reclamações sobre esta voz.', 'Gravei tudo num domingo, com gripe, por um lanche. Mas pode falar.'],
  ['a', 'Dúvidas sobre a opção anterior.', 'A opção anterior também tem dúvidas sobre você.'],
  ['v', 'Aceitar de novo os termos que você já aceitou.', 'Aceitos. Entrou uma linha nova na sua conta, bem pequenininha.'],
  ['a', 'Se você está ouvindo um cachorro.', 'É o nosso. Ele atende às sextas.'],
  ['a', 'Para responder à pesquisa de satisfação, sorria.', 'Nota dez. Foi o sorriso.'],
  ['a', 'A pessoa ao seu lado quer usar o telefone.', 'Diga que é importante. Muito importante. Imite a minha voz.'],
  ['a', 'Atendimento em outros idiomas.', 'Já sabemos dizer “fidelidade” em onze.'],
  ['a', 'Se você só queria saber as horas.', 'São {min} minutos de ligação.'],
  ['a', 'Promoção: aperte e não ganhe nada.', 'Parabéns! Nada! E sem juros!'],
  ['a', 'Onde o atendente foi visto pela última vez.', 'Foi buscar um café em agosto. O casaco continua na cadeira.'],
  ['a', 'O setor que transfere para o setor que transfere.', 'Transferindo. O setor gostou de você e devolveu.'],
  ['a', 'Para apostar quanto falta.', 'Você apostou pouco.'],
  ['a', 'O botão mais bonito.', 'É o quatro. Não conte ao sete.'],
  ['a', 'Ouvir o que o andar de cima está ouvindo.', '“Para falar com o andar de baixo, bata com a vassoura.”']
];

X.REP = ['Para ouvir tudo de novo.', 'Para ouvir tudo de novo, com mais emoção.', 'Para repetir. Ninguém repete.', 'Se você se distraiu na primeira, comece outra vez.', 'Para eu começar do zero, do jeito que eu gosto.'];
X.SIL = ['(Um silêncio comprido. Alguém mexe num papel.)', '(Silêncio. Uma cadeira range.)', '(Nada. Nem música.)', '(Alguém toma um gole de água perto do microfone.)'];
X.AINDA = ['Você ainda está aí? A gente está.', 'Ninguém apertou nada. Que paz.', 'Se você pegou no sono, pisque uma vez.'];
X.ZERO = ['O zero foi desativado. Funcionava bem demais.', 'De novo o zero. Alguém da sua família te ensinou isso.', 'Zero, zero, zero. Isso já é placar.', 'Está bem, está bem. Sem escândalo.', 'O zero só atende um pedido por ligação. Você já fez o seu.'];
X.EST = ['O asterisco mandou lembranças.', 'Estrelinha não tem função. Está ali pela beleza.'];
X.JOG = ['Jogo da velha, só às quintas.', 'Xis no meio. Sua vez.'];
X.VAZIO = ['Esta opção existe, mas é tímida.', 'Não tem nada aqui. Tinha. Era bonito.', 'Esse número é da concorrência.', 'Opção inexistente. Ela pede desculpas.', 'Ninguém nunca apertou este. Espere, vou chamar o pessoal para ver.', 'Este ia ser o cancelamento, mas mudou de ideia.', 'Número reservado para o futuro.', 'Você apertou com muita força. A gente sentiu.'];

// a espera: o que a voz diz por cima da música
X.ESP = ['A sua ligação é muito importante para nós.', 'A sua ligação continua muito importante para nós.', 'A sua ligação é a segunda mais importante para nós.', 'Você é o número 4 da fila.', 'Você é o número 3 da fila. O 2 está quase.', 'Você voltou a ser o número 5. Alguém chorou mais bonito.', 'Quem estava na sua frente acabou de se casar.', 'Agradecemos por aguardar. Se parar de aguardar, agradecemos também.', 'Sabia que dá para resolver pelo aplicativo? Não dá. Mas sabia?', 'Todos os nossos atendentes estão ocupados. Os dois.', 'O tempo estimado é de três minutos desde sempre.', 'Enquanto espera, pense num número. Não era esse.', 'Estamos quase terminando de quase atender.', 'Um atendente se levantou. Era para ir ao banheiro.', 'Não desligue. Quem desliga vai para o fim da fila, e o fim mudou de endereço.', 'A música recomeçou. Era a melhor parte.', 'Falta pouco. Pouco é o nome do rapaz que falta.', 'Uma pessoa desistiu. Você subiu. Ela voltou. Você desceu.'];
X.CANTA = ['Você cantou o segundo compasso. Em algum ponto da fila, alguém fez a segunda voz.', 'Você cantou junto. A voz gravada parou para ouvir, ou foi impressão.', 'Você inventou uma letra. Rimava “aguarde” com “mais tarde”. Do outro lado, uma pessoa riu e tapou o fone.'];
})();
