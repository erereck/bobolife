/* BoboLife — todo dia é dia de alguma coisa (prefixo hj_): as 366 datas da folhinha e as que mudam de dia. DEPOIS de datas_mimos.js, ANTES de hoje.js.
   Uma linha por dia, na ordem: "nome|frase". O nome ganha "Dia " na frente; com = ele já está inteiro. */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const HJ = B.sys.hoje = {};
HJ.MESES = [`=Primeiro Dia do Ano|Ainda está com o plástico. Não tire.
de Escrever o Ano Errado|Risque, escreva de novo, erre outra vez.
Nacional do Panetone pela Metade do Preço|O de frutas, pela metade da metade.
de Estrear a Agenda|Letra bonita até a página três.
do Arroz de Ontem|Ontem, neste caso, é dia 31.
de Descer a Árvore|Uma bolinha vai escapar. Ela aparece em julho.
=Último Dia de Trocar o Tamanho|Leve a nota. Leve também paciência.
da Academia Lotada|Semana que vem tem vaga.
da Chuva das Quatro|Ela não atrasa. Só ela.
Nacional do Guarda-Chuva Esquecido|Está no ônibus. Todos estão.
de Fazer Planos no Banho|Evaporam antes do espelho.
do Ventilador na Velocidade Três|Na dois ele só ameaça.
de Dormir de Meia|Quem dorme, dorme. Quem não dorme, julga.
do Sorvete que Não Era|Era feijão. Você já sabia.
da Primeira Promessa Quebrada|Foi bonita enquanto durou.
Nacional do Chinelo Virado|Desvire. Não custa.
Nacional de Procurar o Controle|Comece por baixo de você.
de Achar Dinheiro no Bolso|Dez reais. A calça guardou melhor que o banco.
do Pernilongo Solitário|É um só. Ele basta.
de Passar Protetor e Esquecer o Pé|Amanhã o pé conta.
do Pé Vermelho|A marca do chinelo sai em abril.
Mundial da Areia no Carro|Veio de uma praia de anos atrás. Já é da família.
de Fingir que Entendeu a Regra|Perdeu do mesmo jeito. Com confiança.
da Senha com Letra Maiúscula|E um número, um símbolo e um pedaço da alma.
Mundial do Plástico-Bolha|Estoure com moderação. Mentira, estoure tudo.
de Atender Número Desconhecido|Era engano. Conversaram vinte minutos.
do Elevador Calado|Olhe o andar. Olhe de novo. Chegou.
de Comprar Material Escolar|A lista pede doze lápis e um rolo de barbante.
do Rolo de Barbante|Usaram vinte centímetros. O resto é seu para sempre.
de Comer em Pé|O prato fica na pia. A pia é a mesa.
do Janeiro que Não Acaba|Hoje é dia 31. Pela sensação, 74.`,
`da Conta de Janeiro|Ela veio. Trouxe as amigas.
do Pote sem Tampa|A tampa existe. Vive em outra casa.
Nacional do Lápis Novo|Já sumiu um.
de Esquecer o Nome do Colega|Faltam uns segundos. Diga “e aí, campeão”.
de Chamar de Campeão|Serve para qualquer um. Inclusive o chefe.
da Fila Errada|A outra anda. Troque e veja esta andar.
Mundial do Quase Fui|Já estava saindo. De pijama, mas saindo.
de Falar Sozinho|Você concorda com você. Nem sempre.
da Toalha Molhada na Cama|O autor nega.
de Regar a Planta do Vizinho|Ele volta dia 20. Regue hoje.
do Vídeo de Nove Minutos|A receita começa no minuto sete.
Nacional do Ar-Condicionado Disputado|Um está com frio. O outro esconde o controle.
de Tirar Foto do Cardápio|Para olhar depois. Depois não existe.
do Bom-Dia Respondido às Cinco da Tarde|Continua valendo.
de Ouvir a Música do Vizinho|Ele também tem uma preferida. É essa.
da Meia sem Par|Ela não está triste. Está livre.
de Procurar os Óculos com os Óculos|Na testa. Disponha.
do Áudio de Oito Minutos|Dura exatamente uma pia de louça.
Nacional de Pegar no Tranco|Um empurra, dois opinam.
da Planta do Vizinho|Ele voltou. Compre outra igual, depressa.
de Provar com a Colherinha|Três provas. Na quarta, compre.
da Caneta Emprestada|Despeça-se dela.
do Espirro com Susto|Foi mais alto do que o combinado.
do Quase Amigo|Vocês se cumprimentam há seis anos. Falta o nome.
do Botão que Caiu|Guarde. A camisa some antes.
de Desligar e Ligar de Novo|Funcionou. Não conte ao técnico.
da Promoção que Não Precisava|Leve três. Explique em casa.
=Último Dia de Fevereiro, Quase Sempre|Se tiver mais um, é brinde.
de Brinde|Só passa de quatro em quatro anos. Cumprimente.`,
`de Começar Agora, Sim|Se o carnaval já foi, acabou a desculpa.
do Guarda-Roupa que Não Fecha|Cheio até a porta e nada para vestir.
de Chegar Cedo Demais|Deu duas voltas no quarteirão. A segunda, devagar.
da Goteira com Ritmo|Balde também é percussão.
Nacional do Café Frio|Esqueceu na mesa. Bebeu igual.
do Prato no Micro-Ondas|Por fora, lava. No meio, inverno.
=Véspera do Dia da Mulher|A louça de hoje também conta.
da Mulher|Flor é bonito. Salário igual é mais.
do Pote Devolvido|Voltou com bolo dentro. Case com essa família.
de Abrir a Gaveta e Esquecer Por Quê|Já que está aí, arrume.
Mundial do Parafuso que Sobrou|O móvel está de pé. Não encoste.
do Troco em Bala|A bala também subiu.
de Contar o Sonho Inteiro|A outra pessoa só queria o açúcar.
Nacional da Pia Alheia|Lavar louça na casa dos outros é passeio.
de Reclamar com Educação|“Boa tarde. Comprei uma cadeira e vieram três pernas.”
do Cachorro que Late para o Vento|O vento, por enquanto, respeita.
do “Vai Você Primeiro”|Não, vai você. Foram os dois.
da Sacola de Sacolas|Toda casa tem a mãe de todas.
de Guardar o Ventilador Cedo Demais|Amanhã ele volta para a sala.
da Volta do Ventilador|Ele avisou.
Nacional da Soneca de Vinte Minutos|Durou duas horas. Acordou em outro século.
do Copo d’Água pela Metade|Tem quatro pela casa. São seus.
de Ler os Termos e Condições|Item 41: a casa agora é deles.
do Nome na Ponta da Língua|Vai lembrar deitado e gritar.
da Etiqueta que Coça|Cortou. Agora coça mais.
de Apresentar Quem Já se Conhece|“Prazer.” De novo.
do Pão Quentinho|Comprou seis. Chegaram quatro.
de Medir com o Palmo|Deu quatro palmos. Do sofá, faltou combinar.
da Reunião que Era um E-mail|E do e-mail que era um bilhete.
do Bilhete na Geladeira|“Comprar leite.” Já são três leites atrás.
=Véspera do Dia da Mentira|Hoje tudo é verdade. Inclusive isto.`,
`da Mentira|Não acredite nesta folha.
de Pedir Desculpa pela Mentira|A pegadinha era boa. O sofá não achou.
da Chave Misteriosa|Está no chaveiro há anos. Abre alguma porta.
Nacional do “Só Vou Dar uma Olhadinha”|Voltou com um tapete.
do Tapete Novo|Combina com uma casa que não é a sua.
de Assoprar Antes de Encaixar|Não tem explicação. Tem resultado.
de Subir de Escada|Um andar. Depois a gente conversa.
do Elevador, com Carinho|Ontem foi duro.
da Nota de Dois Reais|Tem uma tartaruga. Trate bem.
do Lençol de Elástico|Enrole, jogue no armário e feche a porta.
do Vizinho que Martela|Deve ter outro apartamento dentro daquele.
de Guardar Caixa Boa|É uma caixa ótima. Um dia serve.
do Beijinho no Rosto|Um, dois ou três? Você parou no dois. Ficou no ar.
do Café Passado na Hora|A visita diz que não quer. Passe assim mesmo.
de Contar no Dedo|Acabou a mão. Peça outra emprestada.
de Ouvir a Própria Voz Gravada|É assim mesmo. Todo mundo já sabia.
do Pastel de Vento|O vento era a melhor parte.
do Livro Começado|Página 12, há dois anos. Está ficando bom.
dos Povos Indígenas|Já estavam aqui quando inventaram a folhinha.
Nacional da Emenda|Se amanhã é feriado, hoje é só um conceito.
de Tiradentes|Feriado. Se caiu no domingo, meus sentimentos.
de Achar que Hoje é Segunda|Pode ser. Confira.
do Livro Emprestado|Volta diferente, se voltar.
da Vaga Apertada|Cabe. Vem. Vem. Veio demais.
de Estacionar com Plateia|Três pessoas, seis opiniões.
do Goleiro por Falta de Opção|Sobrou para você. Boa sorte e olho na bola.
da Colher de Pau|Ela sabe de tudo naquela cozinha.
do Prato de Visita|Coma nele hoje. A visita é você.
de Dançar Errado|Convicção cobre metade dos passos.
=Véspera de Feriado|Hoje se trabalha de mala pronta.`,
`do Trabalho|Comemora-se não indo.
de Perguntar “O que Eu Perdi?”|Mudaram o café de lugar.
do Sol que Só Bate às Três|Leve uma cadeira.
de Apagar a Luz da Sala|Alguém acende em seguida.
do Casaco “Vai que Esfria”|Não esfriou. Passeou no braço.
da Pilha Fraca|Rode no lugar. Dura mais uma semana.
do Grupo Silenciado|Alguém silenciou o grupo. Foram todos.
Nacional dos Cinco Minutinhos|Unidade de tempo entre dez e quarenta.
de Ligar em Vez de Escrever|“O que houve?!” Saudade. Só isso.
da Blusa do Avesso|Avisaram às seis da tarde.
de Esquecer o que Foi Fazer na Cozinha|Volte para a sala. Lá você lembra.
do Bolo que Solou|Vire de cabeça para baixo e chame de pudim.
da Terceira Camada de Cobertor|A de baixo é a que importa.
do Ônibus Perdido por Dois Segundos|O motorista viu. Você viu que ele viu.
da Foto da Família Inteira|Sete piscaram. Vale a nona.
da Nona Foto|Todos de olho aberto. Quem tirou não saiu.
da Internet que Caiu|Conheceu gente da própria casa. Pareceram simpáticos.
do Museu da Sua Cidade|Você sempre diz que vai. Fecha às cinco.
do Abraço com Tapinha|No terceiro tapinha, acabou.
das Abelhas e de Quem Corre Delas|Elas estavam trabalhando.
do Chá que Resolve Tudo|É de boldo. Resolve até a vontade de reclamar.
do Nariz Gelado|O resto está debaixo da coberta.
de Pisar de Meia no Molhado|Já era.
Nacional do Café com o Vizinho|Era um cafezinho. Saiu às dez da noite.
do Varal Cheio|Aquela nuvem estava esperando você estender.
de Reler Mensagem Antiga|Que pessoa confiante você era.
do “Já Estou Chegando”|Está no banho.
do Sanduíche que Desmonta|Comece pela parte que está fugindo.
de Acordar Antes do Despertador|Ganhou por um minuto. Ficou olhando para ele.
da Geladeira Aberta sem Motivo|Tudo igual à última vez. Confira de novo.
do Boleto de Amanhã|Hoje ele ainda é só papel.`,
`do Boleto de Ontem|Agora tem juros e personalidade.
da Canjica|Repita. Ela rende mais do que a família.
da Bicicleta Parada|Virou cabide. Leva jeito.
do Cachecol a Dezenove Graus|É frio para quem mora aqui.
do Meio Ambiente|Apague a luz. A outra também.
da Palavra Cruzada à Caneta|Coragem também é isso.
do Moletom Herdado|Já foi do irmão, do primo e de uma firma que fechou.
do Baldinho de Praia no Armário|Guardado com areia e tudo.
de Tossir no Cinema|Esperou a cena de silêncio.
da Crase|Fique à vontade. Ou a vontade. Confira.
=Véspera do Dia dos Namorados|Compre a flor hoje. Amanhã ela dobra.
dos Namorados|E dos solteiros que conseguem mesa.
do Milho|Cozido, assado, na manteiga, no dente.
de Tirar o Milho do Dente|Discretamente. Não deu.
Nacional do Vento Encanado|Fecha aquela porta. A outra. Isso.
da Rifa|Você tinha o 7. Saiu o 8.
do Quentão|Esquenta a mão, o nariz e a conversa.
da Quadrilha sem Ensaio|Olha a chuva! É mentira. A ponte caiu mesmo.
da Barraca do Abraço|A do beijo fechou. Esta tem mais fila.
do Banho Quente Demorado|Tem alguém batendo na porta.
do Cobertor Disputado|Um puxa, o outro puxa. O cobertor não toma partido.
de Acender a Fogueira|Vinte minutos, um jornal inteiro e muita opinião.
=Véspera da Festa|Separe a blusa que pode cheirar a fumaça.
da Festa Junina|A blusa era essa mesmo?
da Blusa com Cheiro de Fumaça|Três lavagens. Continua na festa.
de Ficar Mais um Pouco na Cama|O dia espera. Contrariado, mas espera.
do Vizinho que Canta no Chuveiro|Hoje ele arriscou a nota aguda.
do Orgulho|Cada um do seu jeito. Cabe todo mundo na foto.
do Peixe que Escapou|Era deste tamanho. Abra mais os braços.
=Antevéspera do Meio do Ano|As promessas de janeiro mandam lembranças.`,
`=Véspera do Meio do Ano|Sente. Respire. Ainda tem a outra metade.
=Meio do Ano em Ponto|Metade foi. A outra metade está olhando.
da Segunda Metade|Valendo!
das Férias em Casa|Destino: sofá. Traslado incluído.
da Bolinha da Árvore|Estava atrás do sofá desde janeiro.
de Dormir até Enjoar|Ainda não há registro de quem enjoou.
do Chocolate Quente|Queimou a língua. Valeu.
do Filme que Você Já Viu|Você sabe quem foi. Fique quieto.
de Contar o Final sem Querer|“Ele volta”, disse alguém, passando com a pipoca.
da Pizza|Oito fatias, três pessoas. Boa sorte aos envolvidos.
da Borda da Pizza|Quem deixa a borda conhece quem come a borda.
do Dedinho na Quina|Um minuto de silêncio. Depois, gritos.
do Rock na Garagem|O vizinho gosta. De quando para.
de Tocar a Campainha e Ficar|Pode ter bolo.
de Não Pedir Informação|Quarta vez nesta rotatória. Bonita, ela.
da Rotatória|Saia na terceira. Na terceira volta também serve.
do Emoji Errado|Era um joinha. Foi um palhaço. Para o chefe.
do Pijama às Quatro da Tarde|Traje completo.
do Futebol de Rua|Dois chinelos, um gol. Olha o carro!
do Amigo|Mande um “oi”. Só isso. Funciona.
de Responder o “Oi” de Ontem|Com um áudio de sete minutos.
da Sopa|Tem quem chame de janta. Tem quem jante depois.
do Pé Frio Debaixo da Coberta|É sempre o da outra pessoa.
do Primo que Sabe Mexer Nisso|Hoje ele não pode. Amanhã também não.
do Motorista da Família|Leva todos, ouve todas e paga o estacionamento.
dos Avós|Bala no bolso, conselho pronto e televisão no máximo.
da Bala no Bolso|Grudou no papel. O papel grudou no bolso.
de Achar Agosto Longe|Faltam quatro dias.
da Mala de Volta|Foi fechada com o joelho. Volta com a família sentada em cima.
da Foto da Viagem dos Outros|São 412. Esta é a do aeroporto.
=Véspera de Agosto|Estoque paciência.`,
`de Dizer que Agosto é Comprido|Repita todo dia. Ajuda a passar.
do Vento que Leva o Chapéu|Corra. O vento gosta quando correm.
da Pipa no Fio|Tem uma no seu bairro. É patrimônio.
do “Nossa, Só Vi Agora”|Viu na quinta.
da Farmácia que Vende Chinelo|Entrou por um comprimido, saiu com uma boia.
do Caldo de Cana|Com pastel. Sozinho ele se sente mal.
do Crachá no Fim de Semana|A padaria já chama você pelo nome completo.
do Gato no Teclado|jjjjjjkkkkkkk. Enviado.
do Último a Sair|Apague tudo. Volte para ver se apagou.
da Preguiça Organizada|Lista de hoje: 1. Deitar.
do Estudante que Deixou para Amanhã|A prova também era amanhã.
de Ver o Jogo sem Comentar|Recorde: quatro segundos.
do Canhoto|A tesoura e a carteira da escola pedem desculpas.
da Luta contra o Zíper|Ele venceu o primeiro assalto.
do “Já Tentou Desligar?”|Já. Duas vezes. Com raiva.
do Abridor de Lata|Cem anos de invenção e continua difícil.
do Pão de Queijo|Cabe mais um. Cabem mais seis.
do Estagiário|Consertou a impressora. Respeitem.
da Foto com o Dedo na Frente|O dedo saiu ótimo.
da Impressora|Tem papel. Diz que não tem. Chame o estagiário.
de Espirrar Três Vezes|Na segunda já pararam de dizer “saúde”.
do Folclore|Se assobiarem no mato, responda com educação.
da Mancha na Roupa da Festa|É pequena. É a primeira coisa que se vê.
do “Vamos Marcar”|Ficou marcado: vamos marcar.
da Feira|A dúzia tem treze se você sorrir.
do Abacate no Copo|Quatro palitos, um caroço e quarenta dias de esperança.
da Conversa de Fila|Você só perguntou se a fila andava.
do Chuveiro com Dois Climas|Gelo e vulcão. O meio é lenda.
da Rinite|Abriram o armário do cobertor.
do Guarda-Chuva Trocado|Você saiu com um melhor. Acontece.
=Último Dia de Agosto|Acabou. Pode soltar os ombros.`,
`de Comemorar que Agosto Acabou|Com bolo.
da Primeira Flor do Vaso|Tire foto. As outras plantas ficam com vergonha.
da Lagartixa da Sala|Mora aqui há mais tempo que você. Cumprimente.
do Passarinho das Cinco|Canta bem. Canta cedo. Canta muito.
da Amazônia|É a maior sombra do mundo. Cuide bem.
=Véspera de Feriado com Previsão de Chuva|A mala já está no carro. A chuva também.
da Independência|Feriado. Desfile na rua, sofá em casa.
de Contar do Engarrafamento|Foram seis horas. Conte sete.
do Gato no Veterinário|Está sem falar com você até domingo.
de Escutar um Amigo|Sem conselho. Só escutar. Café ajuda.
da Cadeira das Roupas|Não estão sujas nem limpas. Estão na cadeira.
da Cadeira Vazia|Você arrumou tudo. Tire foto, dura um dia.
do Ponto e Vírgula|Faltava um. Foram cinco horas;
da Sombrinha Colorida|Parada ela não funciona. Dance.
de Dizer “Só Estou Olhando”|Já é a terceira volta no mesmo vaso.
de Olhar para Cima|Tem lua, nuvem, fio e uma pipa de agosto.
do Vaso Comprado|Você só estava olhando.
da Televisão Ligada para a Cortina|Ela acompanha a novela.
de Rir na Hora Errada|Você olhou para a prima. Acabou.
do Churrasco em Cima da Hora|Seis confirmados. Vieram vinte e dois.
da Árvore|Abrace uma. Se tiver formiga, abrace rápido.
de Ir a Pé|A rua tem uma subida. Ninguém tinha contado.
do Buquê com Espirro|Linda, a flor. Atchim. Linda.
do Sorvete Fora de Época|A época é sempre.
do Trânsito no Mercado|Corredor três: mão dupla e uma tia parada.
do Carrinho de Roda Torta|Ele quer ir para os iogurtes. Vá.
do Turista na Própria Rua|Fotografe o poste. É um belo poste.
de Segurar o Elevador|Você é a melhor pessoa do prédio até o quinto andar.
do Cafuné|Se parar, reclamam.
de Quem Sabe Onde Está Tudo|Toda casa tem uma pessoa assim. Agradeça a ela.`,
`do Café no Copo de Vidro|Queima a mão. Faz parte da receita.
de Não Brigar por Bobagem|A pasta de dente fica apertada no meio. Só hoje.
=Véspera da Véspera de Alguma Coisa|Vá se preparando.
dos Animais|Hoje quem manda é ele. Como ontem.
do Cortador de Grama às Sete|A grama nem cresceu. Ele cresceu por ela.
do Tropeço|Olhe feio para a calçada. Foi ela.
do Refrão Grudado|Desde cedo. Agora é seu também.
do Cuscuz|De manhã, de noite e no intervalo.
do Carteiro|Conhece todos os cachorros da rua pelo primeiro nome.
do Lápis Mordido|Não foi o cachorro.
=Véspera do Dia das Crianças|Procure aquele brinquedo que você ainda tem.
das Crianças|A sobremesa vem antes. Regra da casa.
de Quem Dormiu Torto|Para olhar à esquerda, vire o corpo inteiro.
da Meia Reencontrada|O outro pé cansou de esperar em fevereiro.
do Professor|Ele sabia que era você conversando.
do Pão com Tudo Dentro|Ovo, queijo, ontem e anteontem.
de Cantar a Letra Errada|Mas com sentimento.
da Letra do Médico|O farmacêutico leu. Palmas.
da Desculpa Boa|“O despertador tocou em outro fuso.”
do Poeta de Guardanapo|Rimou “saudade” com “metade”. Está feito.
da Planilha|Tem uma aba “final”. E uma “final 2”.
da “Final 3, Agora Vai”|Não foi.
do Aviãozinho de Papel|Voou dois metros. Recorde da família.
de Baixar o Som para Estacionar|No silêncio se enxerga melhor.
da Macarronada|Parecia pouco. Vai ter até quinta.
da Pergunta Repetida|Essa você fez ontem. A resposta é a mesma.
do Autógrafo Ensaiado|Três folhas de caderno. Vai que.
da Senha 214|Estão chamando a 31.
da Dedicatória no Livro Usado|“Para o Cláudio, com raiva.”
=Véspera do Dia do Saci|Conte os sapatos antes de dormir.
do Saci|Falta um sapato.`,
`do Chocolate das Visitas|Não veio visita. Veio você.
de Lembrar de Quem Faz Falta|Conte uma história dessa pessoa. A engraçada.
da Franja Cortada em Casa|Tirou um pouco de um lado. Agora do outro. Pare.
do Ovo Quebrado na Caixa|Conferiu onze. Era o doze.
da Reprise|Você já sabe o final. Por isso é bom.
da Tampa Encontrada|O pote de fevereiro chorou.
da Conversa de Elevador|“Esquentou, né?” No ar, do térreo ao nono.
da Trilha de Formiga|Elas têm duas pistas e nenhuma obra parada.
da Água do Hotel|Tem uma garrafinha olhando para você. Não abra.
da Foto Três por Quatro|Todo mundo tem uma. Todo mundo esconde.
dos Quatro Palitos|11/11. Dá para começar uma churrasqueira.
do Pijama com Par|Calça e blusa do mesmo conjunto. Gente organizada.
da Gentileza|Segure a porta. Ele ainda está longe. Continue.
de Planejar o Feriado|Praia, serra ou rede. Vai dar rede.
da República|Feriado. Deu rede.
do Farelo no Carro|Vem de três donos atrás.
do Almoço Improvisado|Arroz, ovo e um nome em francês.
da Carona com Desvio|“É caminho!” Era outro município.
do Banheiro Ocupado|“Tem gente.” A frase mais antiga do mundo.
da Consciência Negra|Feriado no país inteiro. Hoje a folhinha não faz graça: lê e escuta.
do “Opa”|“Opa.” “Opa.” Está tudo dito.
do Músico do Prédio|Um ano na mesma música. Está quase.
de Engasgar com Água|O corpo só tinha uma tarefa.
da Caixa de Enfeites|Em cima do armário, atrás da outra caixa de enfeites.
do Pisca-Pisca Embolado|Foi guardado esticado. Ele se mexe de noite.
de Dizer que o Ano Voou|Comece hoje. Diga para um por um.
da Faxina que Achou um Álbum|Parou a faxina. Já são quatro da tarde.
do Sorteio Errado|Você tirou você. Disfarce.
da Retrospectiva Adiantada|Foi um ano. Isso já dá para afirmar.
da Primeira Parcela|O décimo terceiro chegou e já conheceu as contas.`,
`de Dizer “Já É Dezembro”|Com a mão na testa.
do Samba de Quem Não Sabe|Mexa os ombros. Ninguém vai conferir o pé.
da Lista de Presentes|Treze pessoas. Orçamento para quatro.
da Festa da Firma|Vá. Coma. Saia antes do discurso.
do Voluntário|Quem pergunta “quer ajuda?” já pegou a sacola.
do Estacionamento do Shopping|Tem gente procurando vaga desde outubro.
do Papel de Presente Curto|Faltou um dedo. Ponha o laço em cima.
da Uva-Passa|A favor ou contra, hoje não se briga. Hoje.
do Cartão Escrito em Cima da Hora|“Tudo de bom.” E agora? “Mesmo.”
do Direito à Soneca|Artigo primeiro. O resto fica para depois da soneca.
da Mala do Fim de Ano|Vai a casa inteira. Ficou o carregador.
=Aniversário do BoboLife|Tem bolo. O jogo assopra.
do Forró na Sala|Afaste a mesa. Dois pra lá, um no sofá.
da Rabanada Antecipada|Era só para testar. O teste acabou com a travessa.
da Planta com Nome|Ela atende. Do jeito dela.
da Fila do Caixa Rápido|Até dez volumes. O da frente tem onze. Todos contaram.
do Peru no Congelador|Ele devia ter saído ontem.
da Rodoviária Cheia|Uma mala, duas sacolas e um ventilador. Vai tudo.
do Último Espaço na Geladeira|Saiu a gaveta de verdura. Entrou o pernil.
do Cunhado que Já Chegou|Trouxe gelo. Ajuda muito, quem traz gelo.
da Neve de Algodão|Trinta e seis graus na vitrine.
do Saco de Gelo|O do cunhado não durou uma conversa.
da Compra Esquecida|Faltava só o principal.
=Véspera de Natal|Falta uma coisa. Faltam três.
=Natal|Um abraço da folhinha. Sirva-se.
Oficial de Trocar o Tamanho|A fila começa na porta e termina no G.
Sem Nome|Pode ser domingo. Pode ser quinta. Coma alguma coisa.
de Comer o que Sobrou|O pernil já virou sanduíche, torta e assunto.
de Arrumar a Gaveta de Cabos|Não jogue nada fora. É a única regra.
de Dar Nota para o Ano|Seja justo. Ele também teve que aguentar você.
=Véspera do Ano que Vem|O que não deu, não deu. Traga gelo.`];

// as que mudam de dia, já com o nome inteiro
HJ.MOVEL = {
  carnaval: [['Sábado de Carnaval', 'Fantasia na cabeça, chave na meia.'], ['Domingo de Carnaval', 'O bloco passou. Você ainda está nele.'], ['Segunda de Carnaval', 'Segunda-feira, e todo mundo de bom humor.'], ['Terça de Carnaval', 'Última volta. Depois é sério.'], ['Quarta-Feira de Cinzas', 'Até o meio-dia não conta.']],
  pascoa: [['Sexta-Feira Santa', 'Feriado. A folhinha hoje fala baixo.'], null, ['Domingo de Páscoa', 'Chocolate no café da manhã, com autorização.']],
  maes: [['Dia das Mães', 'Ela disse que não queria nada. Leve alguma coisa.']], pais: [['Dia dos Pais', 'Ele disse que não queria nada. Leve uma meia.']],
  sexta13: [['Sexta-Feira 13', 'O gato preto pede que o deixem trabalhar.']], aulas: [['Dia da Volta às Aulas', 'Caderno novo, letra nova, mesma pessoa.']],
  estacao: [['Primeiro Dia do Outono', 'As folhas caem. A temperatura, não.'], ['Primeiro Dia do Inverno', 'Dezoito graus. Traga os três casacos.'], ['Primeiro Dia da Primavera', 'A flor abre. O nariz fecha.'], ['Primeiro Dia do Verão', 'Começou. Como se tivesse parado.']],
  dobro: [['Dia da Metade do Dobro', 'O preço subiu ontem para poder cair hoje.']]
};
// quando uma dessas cai em cima de uma data da casa
HJ.ADIA = [n => `Seria o ${n}. Ficou para o ano que vem.`, n => `O ${n} caiu no mesmo dia e cedeu a vez.`, n => `Também é o ${n}, mas ele não fez questão.`];
// feriado e data que só existem no Brasil: quem nasce fora fica sem
HJ.SOBR = new Set(['4/19', '4/21', '6/12', '9/7', '10/12', '10/31', '11/15', '11/20']);
})();
