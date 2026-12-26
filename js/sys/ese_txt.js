/* BoboLife — E se? (prefixo zs_): quais escolhas são encruzilhada, o que se conta do outro caminho e as estranhezas da vida paralela.
   CARREGAR DEPOIS de js/sys/ese.js e ANTES de js/sys/ese_tela.js.

   ZS.EV[id do evento] = { k assunto, p: c => pessoa, w: [peso de cada escolha], to: [escolha → a outra porta (ou lista por ordem)],
     so: [só conta se isto valer depois da escolha], ab: { porta: G => abriu mesmo? },
     se: { porta: pergunta }, fz: [o que você fez], pt: { porta: o que ficou do outro lado } }   (os números são a ordem de e.choices) */
'use strict';
(function () {
const B = window.B, ZS = B && B.sys && B.sys.ese;
if (!ZS) return;
const F = p => (p && p.first) || 'alguém', o = () => B.o(), g = (m, f) => B.g(m, f), gp = (p, m, f) => B.gp(p, m, f);
const low = s => { s = String(s || ''); return /^[A-ZÀ-Ú]{2,}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); };
const lista = L => (L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1]);
const comPar = () => !!B.partner(), id = () => B.G.me.age;
const cargo = c => low(B.jt(c.d.ladder[0][0])), daVo = c => (/^Vó/.test(c.vo) ? 'da ' : 'do ') + c.vo;
const UI = () => B.ui;

// ======================================================================
// AS ENCRUZILHADAS
// ======================================================================
const E = ZS.EV;
// as que aparecem em quase toda vida têm várias formas
const um = (k, L) => (G, c) => { const f = B.freshPick('zs_' + k, L); return typeof f === 'function' ? f(c || {}) : f; };
// trabalho
E.ph_vaga = { k: 'trab', w: [4, 6], to: [1, 0], so: [G => !!G.job], ab: { 0: G => !!G.job },
  se: { 0: (G, c) => `E se você tivesse aceitado a vaga de ${cargo(c)}?`, 1: (G, c) => `E se você não tivesse virado ${cargo(c)}?` },
  fz: [um('v_s', ['Aceitou e começou na segunda.', 'Aceitou na hora, antes que mudassem de ideia.', 'Aceitou. Só depois perguntou o que era para fazer.']), um('v_n', ['Agradeceu e recusou.', 'Disse que ia pensar, e pensou que não.', 'Recusou, por um motivo que já esqueceu.'])],
  pt: { 0: um('v_0', ['A vaga ficou com outra pessoa, que já ganhou plaquinha na mesa.', 'Um crachá com o seu nome, que nunca foi impresso.', 'Uma cadeira que ficou vazia até quinta.', 'Alguém aprendeu aquele serviço no seu lugar.']), 1: um('v_1', ['O telefone tocou de novo em março. Você estava no serviço.', 'Umas segundas-feiras sem despertador.', 'A outra vaga do jornal, a que você não chegou a circular.', 'O emprego seguinte, que nunca soube de você.']) } };
E.wk_ex_chefe = { k: 'trab', w: [5, 5, 6], to: [2, 2, 0], so: [G => !!G.job, G => !!G.job], ab: { 0: G => !!G.job },
  se: { 0: 'E se você tivesse voltado para o emprego antigo?', 2: 'E se você não tivesse voltado para o emprego antigo?' },
  fz: ['Voltou.', 'Voltou, pedindo mais.', 'Recusou com orgulho.'],
  pt: { 0: 'A sua cadeira de antes, ainda na altura certa.', 2: 'Uma porta que você já tinha fechado uma vez.' } };
E.ya_largar_tudo = { k: 'trab', w: [8, 5, 6], to: [2, 0, 0], ab: { 0: G => !G.job },
  se: { 0: 'E se você tivesse largado tudo para vender brigadeiro na praia?', 2: 'E se você não tivesse largado o emprego?' },
  fz: ['Largou o emprego e foi para a praia.', 'Tirou quinze dias de férias e voltou.', 'Salvou o vídeo na pasta “um dia”.'],
  pt: { 0: 'A areia, o isopor e o sol das três.', 2: 'O mesmo ônibus das sete, com o mesmo motorista.' } };
E.a_food_truck = { k: 'trab', w: [8, 4, 6], to: [2, 0, [0, 1]],
  se: { 0: 'E se você tivesse aberto o food truck?', 1: 'E se você tivesse testado o food truck?', 2: 'E se você não tivesse aberto o food truck?' },
  fz: ['Largou tudo e investiu em coxinha.', 'Testou só nos fins de semana.', 'Deixou a ideia na gaveta.'],
  pt: { 0: 'Um caminhão com o seu nome e coxinha de feijoada.', 1: 'Um sábado de feira e doze coxinhas.', 2: 'A ideia na gaveta, perfeita, sem nunca dar errado.' } };
E.s_restaurante_1 = { k: 'trab', w: [6, 5, 6], to: [2, 2, 0],
  se: { 0: (G, c) => `E se você tivesse ajudado no restaurante ${daVo(c)}?`, 2: (G, c) => `E se você não tivesse se metido no restaurante ${daVo(c)}?` },
  fz: ['Pôs o avental e cortou cebola.', 'Pagou metade da dívida.', 'Não se meteu. Fechou em três meses.'],
  pt: { 0: 'Uma cozinha quente, uma toalha xadrez e um lugar na pia.', 2: 'Uma farmácia no lugar, a quinta da rua.' } };
E.s2_fermento_1 = { k: 'trab', w: [7, 6, 7], to: [2, 0, 0],
  se: { 0: 'E se você tivesse assumido a padaria?', 2: 'E se você tivesse recusado a padaria?' },
  fz: ['Assumiu a padaria e a Dona Levedura.', 'Vendeu o ponto e ficou com o pote.', 'Recusou a herança.'],
  pt: { 0: 'Um balcão, um forno e acordar às quatro.', 2: 'Dormir até as sete por trinta anos.' } };
E.s2_fermento_3 = { k: 'trab', w: [6, 5, 7], to: [2, 2, 0],
  se: { 0: 'E se você não tivesse vendido a Dona Levedura?', 2: 'E se você tivesse vendido a Dona Levedura?' },
  fz: ['Mostrou a porta ao executivo.', 'Pediu um tempo. A Dona Levedura comeu o cartão.', 'Vendeu o fermento de cem anos.'],
  pt: { 0: 'Um pote que borbulha quando você chega perto.', 2: 'Um cheque grande e um pote vazio.' } };
E.mi_largar = { k: 'trab', w: [8, 6], to: [1, 0], ab: { 0: G => !G.job },
  se: { 0: 'E se você tivesse vivido só do seu negócio?', 1: 'E se você não tivesse largado a CLT?' },
  fz: ['Pediu demissão e foi viver do negócio.', 'Ficou com os dois.'],
  pt: { 0: 'A porta da frente, sem crachá.', 1: 'O décimo terceiro, as férias e o bolo do RH.' } };
E.pl_suplente = { k: 'trab', w: [8, 8], to: [1, 0],
  se: { 0: 'E se você tivesse assumido o mandato?', 1: 'E se você tivesse deixado a cadeira para outro?' },
  fz: ['Assumiu no mesmo dia.', 'Deixou a vaga para o próximo da fila.'],
  pt: { 0: 'Um gabinete, um carimbo e quatro anos de cafezinho.', 1: 'O telefone tocando na casa do segundo suplente.' } };
E.ml_engajar = { k: 'trab', w: [7, 6.5], to: [1, 0], so: [G => !!G.job], ab: { 0: G => !!G.job },
  se: { 0: 'E se você tivesse ficado no quartel?', 1: 'E se você tivesse dado baixa?' },
  fz: ['Engajou.', 'Deu baixa e guardou a boina.'],
  pt: { 0: 'A corneta das cinco, por uns trinta anos.', 1: 'A vida sem corneta.' } };
E.w_alistamento = { k: 'trab', w: [4.5, 5], to: [1, 0],
  se: { 0: 'E se você tivesse torcido pela dispensa?', 1: 'E se você tivesse servido o Exército?' },
  fz: ['Torceu pela dispensa.', 'Quis servir.'],
  pt: { 0: 'Um certificado e um ano inteiro de sofá.', 1: 'Um ano de cabelo raspado e cama sem uma dobra.' } };
E.as_sorteio = { k: 'sorte', w: [9, 8, 8], to: [1, 0, 0],
  se: { 0: 'E se você tivesse ido para o espaço?', 1: 'E se você tivesse vendido o bilhete dourado?' },
  fz: ['Aceitou a vaga no Programa Espacial.', 'Vendeu o bilhete a um colecionador.', 'Deu o bilhete de presente.'],
  pt: { 0: 'Um macacão com o seu nome e uma janela redonda.', 1: 'Uma luneta na sacada e os pés no chão.' } };

// amor
const amor = d => Object.assign({ k: 'amor' }, d);
E.ph_amor = amor({ w: [4.5, 6.5], to: [1, 0], so: [comPar], ab: { 0: comPar },
  se: { 0: (G, c) => `E se você tivesse chamado ${F(c.q)} para sair?`, 1: (G, c) => `E se você não tivesse chamado ${F(c.q)} para sair?` },
  fz: [um('a_s', ['Chamou, e deu certo.', 'Chamou, com a voz fina, e deu certo.', 'Chamou antes de pensar.']), um('a_n', ['Sorriu, se despediu e foi embora.', 'Não chamou. A frase estava pronta.', 'Deixou passar.'])],
  pt: { 0: um('a_0', [c => `${F(c.q)} ainda ficou uns dez minutos por ali.`, c => `${F(c.q)} contou essa história para uma amiga, sem saber o seu nome.`, 'Um número num guardanapo, lavado junto com a calça.', c => `Uma mensagem para ${F(c.q)}, escrita e apagada.`]), 1: um('a_1', ['Um sábado livre, e tudo o que vinha depois dele.', 'Uma mesa para um, e a conta pela metade.', 'A outra ponta do sofá.']) } });
E.a_pedido_surpresa = amor({ p: c => c.p, w: [6, 6, 8], to: [2, 0, 0],
  se: { 0: (G, c) => `E se você tivesse dito sim para ${F(c.p)}?`, 2: (G, c) => `E se você tivesse dito não para ${F(c.p)}, na frente de todo mundo?` },
  fz: ['Disse sim, e aplaudiram.', 'Disse que precisava pensar.', 'Disse não, na frente de todo mundo.'],
  pt: { 0: (G, c) => `Um casamento com ${F(c.p)}. Já tinha até plateia.`, 2: 'O vídeo do “não”, com quatro milhões de visualizações.' } });
E.ya_distancia_1 = amor({ p: c => c.p, w: [6, 8, 8, 6], to: [1, 0, 1, 1],
  se: { 0: (G, c) => `E se você não tivesse se mudado por ${F(c.p)}?`, 1: (G, c) => `E se você tivesse ido embora com ${F(c.p)}?` },
  fz: ['Ficou, com chamada de vídeo todo dia.', 'Largou tudo e foi junto.', 'Terminou na rodoviária, com carinho.', (G, c) => `Pediu para ${gp(c.p, 'ele', 'ela')} ficar.`],
  pt: { 0: 'As suas coisas no mesmo lugar, e uma visita por mês.', 1: 'Um caminhão de mudança e 900 km de estrada.' } });
E.rl_traicao_namoro = amor({ p: c => c.p, w: [6, 4, 0, 5], to: [3, 0, null, 0], so: [null, (G, c) => c.p.rel !== 'ex'],
  se: { 0: (G, c) => `E se você tivesse terminado com ${F(c.p)}?`, 3: (G, c) => `E se você tivesse fingido que não viu o perfil de ${F(c.p)}?` },
  fz: ['Mandou o print com uma palavra: “tchau”.', 'Conversou antes de decidir.', '', 'Guardou o print e a dúvida.'],
  pt: { 0: 'A palavra “tchau”, que você digitou e apagou.', 3: (G, c) => `Mais uns anos com ${F(c.p)} e um print na galeria.` } });
E.a_tentacao = amor({ p: c => c.p, w: [3.5, 3, 8], to: [2, 2, 0],
  se: { 0: 'E se você tivesse cortado aquela conversa na hora?', 2: 'E se você tivesse tido um caso?' },
  fz: [() => `Respondeu que era comprometid${o()}.`, 'Flertou só um pouquinho.', 'Teve um caso no escritório.'],
  pt: { 0: 'Uma mensagem de três palavras e um jantar em paz.', 2: 'Um nome trocado na agenda do celular.' } });
E.rl_encontro_cegas = amor({ w: [4, 6, 7], to: [1, 0, 0], so: [comPar], ab: { 0: comPar },
  se: { 0: (G, c) => `E se você tivesse ido ao encontro com ${F(c.n)}?`, 1: (G, c) => `E se você não tivesse ido ao encontro com ${F(c.n)}?` },
  fz: ['Foi ao encontro às cegas.', 'Recusou com educação.', (G, c) => `Mandou o primo no lugar. Ele está com ${F(c.n)} até hoje.`],
  pt: { 0: (G, c) => `Uma mesa para dois. ${F(c.n)} chegou atrasad${gp(c.n, 'o', 'a')}.`, 1: 'A noite em casa, com a pizza de sempre.' } });
E.a_paquera_onibus = amor({ w: [4, 3.5, 5.5], to: [2, 0, 0], so: [comPar], ab: { 0: comPar },
  se: { 0: 'E se você tivesse puxado papo no ônibus?', 2: 'E se você tivesse fingido que dormia no ônibus?' },
  fz: ['Puxou papo e perdeu o ponto.', 'Passou o @ e desceu.', 'Fingiu que estava dormindo.'],
  pt: { 0: 'Alguém desceu no ponto 9 olhando para trás.', 2: 'O terminal, o segurança e a volta a pé.' } });
E.a_crush_trabalho = amor({ w: [4, 3.5, 6], to: [2, 0, 0], so: [comPar, G => !comPar()], ab: { 0: comPar },
  se: { 0: 'E se você tivesse chamado para aquele café?', 2: 'E se você nunca tivesse chamado para o café?' },
  fz: ['Chamou para um café que durou até o jantar.', 'Mandou um emoji ambíguo.', 'Escreveu um poema e não mostrou.'],
  pt: { 0: 'Uma xícara a mais, no setor ao lado.', 2: 'Um poema no bloco de notas.' } });
E.rl_primeiro_amor_velorio = amor({ p: c => c.fl, w: [5, 6, 7], to: [1, 0, 0], so: [comPar], ab: { 0: comPar },
  se: { 0: (G, c) => `E se você tivesse conversado com ${F(c.fl)} a noite toda?`, 1: (G, c) => `E se você só tivesse abraçado ${F(c.fl)}?` },
  fz: ['Conversou até fecharem a capela.', 'Deu um abraço e disse “quanto tempo”.', 'Passou vinte minutos no banheiro, ensaiando.'],
  pt: { 0: (G, c) => `${F(c.fl)}, uma padaria aberta e a noite toda.`, 1: 'Um abraço curto, e cada um no seu carro.' } });
E.sn_reencontro = amor({ w: [4, 6, 6], to: [1, 2, [1, 0]], so: [null, comPar], ab: { 1: comPar },
  se: { 0: (G, c) => `E se você tivesse puxado conversa com ${c.n}?`, 1: (G, c) => `E se você tivesse reacendido a chama com ${c.n}?`, 2: 'E se você tivesse dormido a viagem inteira?' },
  fz: ['Passou a viagem pondo o papo em dia.', 'Desceu do ônibus de mãos dadas.', 'Fingiu que dormia, quatro horas.'],
  pt: { 0: 'Um pastel dividido na parada.', 1: 'A poltrona 24, na janela.', 2: 'Quatro horas de olho fechado e uma excursão a menos.' } });
E.a_ex_oi_sumida = amor({ p: c => c.ex, w: [6, 5, 5], to: [1, 0, 0], so: [(G, c) => c.ex.rel === 'namorado', () => !comPar(), () => !comPar()], ab: { 0: comPar },
  se: { 0: (G, c) => `E se você tivesse respondido o “oi” de ${F(c.ex)}?`, 1: (G, c) => `E se você tivesse deixado ${F(c.ex)} no visto?` },
  fz: ['Respondeu “oi” às 2h02.', 'Visualizou e não respondeu.', 'Bloqueou e foi dormir.'],
  pt: { 0: 'Três mensagens às duas da manhã, e o resto.', 1: 'Dois risquinhos azuis.' } });
E.rl_excon_cafe = amor({ p: c => c.e, w: [5, 6, 6], to: [1, 2, 1], so: [null, comPar], ab: { 1: comPar },
  se: { 1: (G, c) => `E se você tivesse dado outra chance a ${F(c.e)}?`, 2: (G, c) => `E se aquele café com ${F(c.e)} tivesse sido o último?` },
  fz: [() => 'Virou amizade, e das boas.', 'Deu uma segunda chance.', 'Agradeceu e seguiu em frente.'],
  pt: { 1: 'Um segundo casamento com a mesma pessoa e outro sofá.', 2: 'Um abraço na porta do café, sem data.' } });
E.sn_namoro = amor({ w: [5, 4, 6], to: [2, 0, 0], so: [comPar], ab: { 0: comPar },
  se: { 0: G => `E se você tivesse aceitado namorar aos ${G.me.age}?`, 2: 'E se você tivesse recusado aquele convite?' },
  fz: ['Aceitou, de roupa nova.', 'Foi devagar, um café por semana.', 'Recusou com carinho.'],
  pt: { 0: 'Um banco, dois sorvetes e a praça inteira olhando.', 2: 'A novela das nove, sem ninguém comentando do lado.' } });
E.vh_amor3 = amor({ p: c => c.p, w: [6, 7, 6], to: [1, 0, 1],
  se: { 0: 'E se você tivesse escrito N-A-M-O-R-A-R?', 1: 'E se você tivesse escrito A-M-I-Z-A-D-E?' },
  fz: ['Escreveu “namorar”. Coube.', 'Escreveu “amizade”. Também tem sete letras.', 'Pediu uma dica.'],
  pt: { 0: 'Sete quadradinhos em branco.', 1: 'A outra palavra de sete letras.' } });
E.vh_amor4 = amor({ p: c => c.p, w: [5, 6, 0], to: [1, 0, null],
  se: { 0: (G, c) => `E se você e ${F(c.p)} tivessem ficado cada um na sua casa?`, 1: (G, c) => `E se você tivesse casado com ${F(c.p)} na padaria?` },
  fz: ['Cada um na sua, escova de dente nas duas.', 'Casou na padaria.', ''],
  pt: { 0: 'Quarta e fim de semana. Nos outros dias, telefone.', 1: 'Um casamento entre a fornada das dez e a das onze.' } });
E.s_baile_4 = amor({ w: [7, 5, 8], to: [2, 0, 0], so: [comPar, comPar],
  se: { 0: 'E se você tivesse dito sim no meio do salão?', 2: 'E se você tivesse dito não no meio do salão?' },
  fz: ['Disse sim, e a banda voltou a tocar.', 'Propôs namorar sem pressa.', 'Agradeceu e preferiu a liberdade.'],
  pt: { 0: 'Uma aliança no palco e um bolo de fubá.', 2: 'A volta para casa, sozinha, com o sapato na mão.' } });
E.ol_casas_separadas = amor({ p: c => c.p, w: [4, 5, 4], to: [1, 0, 1],
  se: { 0: (G, c) => `E se você e ${F(c.p)} tivessem morado na mesma casa?`, 1: (G, c) => `E se ${F(c.p)} tivesse continuado na casa ${gp(c.p, 'dele', 'dela')}?` },
  fz: ['Juntou as tralhas: duas TVs, três rádios.', 'Namorou de portão, quartas e domingos.', 'Fez um segundo banheiro.'],
  pt: { 0: 'Duas TVs, três rádios e um controle remoto em disputa.', 1: 'O tchau no portão, às nove.' } });

// casa, família, sorte
E.a_primeiro_ape = { k: 'casa', w: [0, 0, 5], to: [null, null, [0, 1]],
  se: { 0: G => `E se você tivesse saído de casa aos ${G.me.age}?`, 1: G => `E se você tivesse saído de casa aos ${G.me.age}?` },
  fz: ['', '', 'Ficou em casa e juntou dinheiro.'], pt: { 0: 'Uma quitinete, uma panela e silêncio.', 1: 'Três amigos, um banheiro e uma escala de louça.' } };
E.si_avo_oferta = { k: 'casa', w: [7, 8], to: [1, 0],
  se: { 0: 'E se você tivesse ficado com o sítio da família?', 1: 'E se você não tivesse ficado com o sítio?' },
  fz: ['Ficou com a chave do sítio.', 'Disse que a vida não deixava.'],
  pt: { 0: 'Uma ladeira, uma porteira e uma chave com barbante.', 1: 'Os domingos em casa, sem ladeira.' } };
E.rl_meio_irmao = { k: 'gente', p: c => c.h, w: [4, 4, 7], to: [2, 2, 0], so: [null, (G, c) => G.npcs.includes(c.h)],
  se: { 0: (G, c) => `E se você tivesse respondido a mensagem de ${F(c.h)}?`, 2: (G, c) => `E se você nunca tivesse conhecido ${F(c.h)}?` },
  fz: ['Marcou um café.', 'Pediu o exame de DNA.', 'Arquivou a conversa.'],
  pt: { 0: (G, c) => `Um café com ${F(c.h)}, que tem o seu nariz.`, 2: 'Uma mensagem estranha, arquivada.' } };
E.rl_amigo_infancia = { k: 'gente', p: c => c.f, w: [0, 4.5, 0], to: [null, 0, null],
  se: { 0: (G, c) => `E se você tivesse marcado com ${F(c.f)}?` }, fz: ['', 'Curtiu a foto e só.', ''], pt: { 0: 'Um boteco, duas cadeiras e o assunto todo atrasado.' } };
E.pt_feira_adocao = { k: 'bicho', w: [0, 0, 3.5, 5], to: [null, null, 1, 1],
  se: { 1: 'E se você tivesse levado o cachorro velhinho?' }, fz: ['', '', 'Ajudou na feira e voltou sem cachorro.', 'Fez carinho em todos e foi embora.'], pt: { 1: 'Um focinho branco no tapete da sala.' } };
E.md_caixa_fotos = { k: 'gente', w: [0, 0, 4], to: [null, null, 0], se: { 0: 'E se você tivesse aberto o envelope?' }, fz: ['', '', 'Guardou sem abrir.'], pt: { 0: 'Um envelope pardo, ainda colado.' } };
E.a_heranca_tio = { k: 'sorte', w: [0, 4.5], to: [null, 0], se: { 0: 'E se você tivesse aceitado a herança do cartório?' }, fz: ['', 'Recusou por precaução.'], pt: { 0: 'Um sítio, uma mina de ouro ou um carnê de colchão.' } };
E.a_auditorio = { k: 'sorte', w: [4.5, 4.5, 4], to: [1, 0, 1],
  se: { 0: 'E se você tivesse ficado com o dinheiro?', 1: 'E se você tivesse aberto a maleta?' },
  fz: ['Topou o dinheiro.', 'Abriu a maleta.', 'Mandou beijo para a família.'],
  pt: { 0: 'O dinheiro da mesa, já contado.', 1: 'A maleta. O que tinha dentro ficou por sua conta.' } };
E.a_promo_passagem = { k: 'sorte', w: [0, 0, 4], to: [null, null, [0, 1]], se: { 0: 'E se você tivesse comprado aquela passagem?', 1: 'E se você tivesse comprado aquela passagem?' }, fz: ['', '', 'Deixou a promoção passar.'], pt: { 0: 'Quinze minutos, uma mala e a Europa inteira.', 1: 'Doze parcelas e a Europa inteira.' } };

// ======================================================================
// AS QUE NÃO SÃO EVENTO: popups de sistema e botões do menu
// ======================================================================
const S = ZS.SIS, acha = (G, i) => G.npcs.find(p => p.id === i && p.alive);
const empregos = () => { const C = B.sys.career; return B.JOBS.filter(d => !d.pt && !d.concurso && !/^ml_/.test(d.id) && !C.check(d).length); };
S.pedido = { abre: (G, t) => {
  const p = acha(G, t.p); if (!p) return null; const n = F(p);
  if (t.i === 0) { p.rel = 'ex'; B.bond(p, -30); B.stat('hap', -8); return `Você disse não. ${n} guardou a aliança e devolveu a sua chave na sexta.`; }
  p.rel = 'noivo'; B.bond(p, 12); B.stat('hap', 15); B.memory(`Ficou noiv${o()} de ${n}`, '💍', p.id); return `Você disse sim antes de ${n} terminar a frase.`;
} };
S.pos = { abre: async (G, t, vivo, P) => {
  const Sc = B.sys.school, C = B.sys.career;
  if (t.para === 'facul') {
    if (vivo) return { t: 'Desta vez, a faculdade. Falta escolher qual.', depois: 'uni' };
    const e0 = P.escolhe; let k = 0; P.escolhe = d => (/estudar\?$/.test(d.text || '') ? Math.min(k++, op(d).length - 2) : 0);
    const cabe = B.MAJORS.filter(m => Sc.cutoff(m) <= 520 + G.me.int * 4), L = cabe.length ? cabe : B.MAJORS;
    for (let i = 0; i < 5 && G.edu.stage !== 'facul'; i++) await Sc.enroll(B.pick(L), 'facul');
    P.escolhe = e0; const m = B.majorDef(G.edu.major); return { t: G.edu.stage === 'facul' && m ? `Você entrou na faculdade de ${m.name}.` : 'Você fez a prova, esperou a lista e o seu nome não estava.', nolog: true };
  }
  if (vivo) return { t: 'Desta vez, a carteira assinada antes do diploma.', depois: 'emp' };
  const L = empregos(); if (L.length) { const d = B.pick(L), r = C.hire(d, ''); return { t: `Você começou a trabalhar de ${low(B.jt(d.ladder[0][0]))}.`, icon: r.icon }; }
  return 'Você foi procurar emprego com uma pasta e um currículo de meia página.';
} };
const op = d => (d.choices && d.choices.length ? d.choices : [{ t: 'OK' }]);
S.quit = { abre: () => 'Você escreveu a carta de demissão, dobrou em quatro e guardou na gaveta. Na segunda, bateu o ponto.' };
S.troca = { abre: () => 'Você agradeceu a proposta e ficou onde estava. Ninguém soube que você quase foi.' };
S.breakup = { abre: (G, t) => { const p = acha(G, t.p); if (!p) return null; p.bond = Math.max(58, p.bond || 0); return `Vocês conversaram até as três da manhã, na cozinha. ${F(p)} ficou.`; } };
S.divorce = { abre: (G, t) => { const p = acha(G, t.p); if (!p) return null; p.bond = Math.max(58, p.bond || 0); return `Vocês conversaram até o café esfriar duas vezes. A mala voltou para cima do armário.`; } };
S.wedding = { abre: (G, t) => { const p = acha(G, t.p); if (!p) return null; p.rel = 'ex'; B.bond(p, -40); B.stat('hap', -10); return `Na porta do cartório você pediu cinco minutos. ${F(p)} esperou vinte.`; } };
S.emigrate = { abre: () => 'Você desfez as malas. A farofa da viagem ainda estava morna.' };
S.quitUni = { abre: () => 'Você rasgou o requerimento e foi para a aula das sete.' };
S.dropout = { abre: () => 'Você voltou na segunda, com o uniforme de sempre. Ninguém reparou que você tinha ido embora por um fim de semana.' };

ZS.POP = [
  { test: d => d.title === 'Pedido de casamento!' && d.av && d.av.id && d.choices && d.choices.length === 2, troca: d => {
    const p = d.av, n = F(p);
    return Object.assign({}, d, { choices: d.choices.map((ch, i) => Object.assign({}, ch, { fx: () => ZS.marca('pedido', { k: 'amor', w: i ? 8 : 6, p: p.id, t: { i, p: p.id } }, ch.fx, () => (i
      ? { q: `E se você tivesse dito sim para ${n}?`, f: 'Disse que ainda não era a hora.', d: `A aliança que ${n} pôs de volta no bolso.` }
      : { q: `E se você tivesse dito não para ${n}?`, f: `Disse sim para ${n}.`, d: 'A aliança voltava para o bolso. Dava até para trocar.' })) })) });
  } },
  { test: d => d.title === 'E agora?' && d.choices && d.choices.length === 4, troca: (d, G) => (G.zs && G.zs.pos ? d : Object.assign({}, d, { choices: d.choices.map((ch, i) => Object.assign({}, ch, { fx: () =>
    ZS.marca('pos', { k: 'estudo', w: 2.6, t: { para: i ? 'facul' : 'trab' } }, ch.fx, G2 => { ZS.st(G2).pos = 1; return i ? nf(NAOFAC[i]) : FAC(); }) })) })) }
];
// quase todo mundo passa por esta porta aos 18: sozinha pesa pouco e só fica quando a vida teve poucas outras; quem disse que ia e não foi pesa mais
const FAC0 = 'Foi para a faculdade.', FAC = () => ({ q: 'E se você tivesse ido trabalhar em vez de estudar?', f: FAC0, d: um('f_1', ['Uma carteira de trabalho, em branco, na gaveta.', 'Quatro anos de salário, pequeno e seu.', 'Um crachá aos 18, com a foto de olho fechado.'])() });
const nf = f => ({ q: 'E se você tivesse feito faculdade?', f, d: um('f_0', ['Quatro anos de apostila e a foto com o capelo.', 'Uma república, cinco panelas e nenhuma limpa.', 'Uma carteirinha, meia-entrada e um lugar no fundo da sala.', 'O trote, a calourada e uma matéria chamada Cálculo.', 'Um canudo vazio no palco. O diploma chegava depois.'])() });
const NAOFAC = [null, 'Escolheu o curso técnico.', 'Foi procurar emprego.', 'Tirou um ano para pensar.'];
// “vou para a faculdade”, disse. Um ano depois dá para saber se foi
B.on('afterYear', G => {
  const s = G.zs; if (ZS.mudo || !s || s.pos !== 1 || s.par) return; const e = (s.e || []).find(x => x.k === 'estudo' && G.year > x.y); if (!e) { if (!(s.e || []).some(x => x.k === 'estudo')) s.pos = 2; return; }
  s.pos = 2; const foi = G.edu.stage === 'facul' || (G.edu.level || 0) >= 4, disse = e.f === FAC0;
  if (foi === disse) { if (foi) { const m = B.majorDef(G.edu.major); if (m) e.f = `Foi para a faculdade de ${m.name}.`; } return; }
  const t = foi ? FAC() : nf(G.job ? 'Disse que ia para a faculdade e foi trabalhar.' : 'Disse que ia para a faculdade. Ficou para depois.'), m = foi && B.majorDef(G.edu.major);
  if (ZS.refaz(G, e, { s: 'pos', para: foi ? 'trab' : 'facul' })) { if (!foi) e.w = 3.3; e.q = t.q; e.d = t.d; e.f = m ? `Foi para a faculdade de ${m.name}.` : t.f; }
}, 80);
// quem fez a faculdade mais tarde (a distância, de cabelo branco) não ouve que nunca fez: a pergunta passa a ser sobre os 18
const tarde = G => { const s = G.zs, e = !ZS.mudo && s && !s.par && (G.edu.level || 0) >= 4 && (s.e || []).find(x => x.k === 'estudo' && x.q === 'E se você tivesse feito faculdade?'); if (e) e.q = 'E se você tivesse ido direto para a faculdade?'; };
B.on('afterYear', tarde, 81); B.on('death', tarde, 5);

// botões do menu: a outra porta é não ter apertado
const C = B.sys.career, Pe = B.sys.people, Sc = B.sys.school, X = B.sys.acts;
const anosNo = () => { const j = B.G && B.G.job; return j ? Math.max(j.yrs || 0, 0) : 0; };
if (C && C.quit) { const f0 = C.quit; C.quit = function (silent) {
  const G = B.G, a = anosNo(), t = G && G.job ? low(B.jobTitle()) : ''; if (silent || !t || ZS.dentro || a < 1) return f0.apply(this, arguments);
  return ZS.marca('quit', { k: 'trab', w: 4.5 + Math.min(3, a / 5) }, () => f0.apply(this, arguments), () => ({ q: 'E se você não tivesse pedido demissão?', f: `Largou o emprego de ${t}, depois de ${B.anos(a)}.`, d: 'O mesmo crachá, com uma foto mais velha.' }));
}; }
if (C && C.hire) { const f0 = C.hire; C.hire = function (d) {
  const G = B.G, a = anosNo(), t = G && G.job ? low(B.jobTitle()) : '', v = G && G.job && G.job.id; if (!t || a < 4 || ZS.dentro || !d || d.id === v || (C.isPartTime && C.isPartTime())) return f0.apply(this, arguments);
  return ZS.marca('troca', { k: 'trab', w: 3.5 + Math.min(3, a / 6) }, () => f0.apply(this, arguments), G2 => (G2.job && G2.job.id !== v ? { q: `E se você tivesse continuado como ${t}?`, f: `Trocou de emprego e virou ${low(B.jobTitle())}.`, d: 'A gaveta de antes, com as suas coisas dentro.' } : null));
}; }
if (Pe && Pe.breakup) { const f0 = Pe.breakup; Pe.breakup = function (p) { return ZS.marca('breakup', { k: 'amor', w: 6, p: p.id, t: { p: p.id } }, () => f0.apply(this, arguments), () => (p.rel === 'ex' ? { q: `E se você não tivesse terminado com ${F(p)}?`, f: 'Terminou.', d: `Uma conversa comprida na cozinha, e ${F(p)} ficando.` } : null)); }; }
if (Pe && Pe.divorce) { const f0 = Pe.divorce; Pe.divorce = function (p, delas) {
  if (delas || !p) return f0.apply(this, arguments);
  return ZS.marca('divorce', { k: 'amor', w: 8, p: p.id, t: { p: p.id } }, () => f0.apply(this, arguments), () => (p.rel === 'excon' ? { q: `E se você não tivesse se divorciado de ${F(p)}?`, f: 'Pediu o divórcio.', d: 'A mala, de volta em cima do armário.' } : null));
}; }
if (Pe && Pe.wedding) { const f0 = Pe.wedding; Pe.wedding = function (p) { return ZS.marca('wedding', { k: 'amor', w: 6.5, p: p.id, t: { p: p.id } }, () => f0.apply(this, arguments), () => (p.rel === 'conjuge' ? { q: `E se você não tivesse casado com ${F(p)}?`, f: `Casou com ${F(p)}.`, d: 'A roupa alugada, devolvida sem uso.' } : null)); }; }
if (X && X.emigrate) { const f0 = X.emigrate; X.emigrate = function (k) {
  const G = B.G, c0 = G.country, cid = G.city; return ZS.marca('emigrate', { k: 'lugar', w: 8 }, () => f0.apply(this, arguments), G2 => (G2.country !== c0 ? B.sys.travel && B.sys.travel.born && B.sys.travel.born(G2) === G2.country ? { q: 'E se você não tivesse voltado?', f: `Desfez a casa e voltou ${B.praCid(G2.city)}.`, d: `A mesma rua, ${B.emCid(cid)}, com você nela.` } : { q: 'E se você não tivesse ido embora do país?', f: `Fez as malas e foi morar ${B.emCid(G2.city)}.`, d: `A mesma rua, ${B.emCid(cid)}, com você nela.` } : null));
}; }
if (Sc && Sc.quitUni) { const f0 = Sc.quitUni; Sc.quitUni = function () { const m = B.majorDef(B.G.edu.major); return ZS.marca('quitUni', { k: 'estudo', w: 7 }, () => f0.apply(this, arguments), G => (G.edu.stage === 'done' ? { q: 'E se você não tivesse trancado o curso?', f: `Trancou ${m ? m.name : 'o curso'}. Era só por um semestre.`, d: 'Uma beca alugada, no seu tamanho.' } : null)); }; }
if (Sc && Sc.dropout) { const f0 = Sc.dropout; Sc.dropout = function () { return ZS.marca('dropout', { k: 'estudo', w: 7.5 }, () => f0.apply(this, arguments), G => (B.flag('dropout') ? { q: 'E se você não tivesse largado a escola?', f: 'Largou a escola.', d: 'A sua carteira, no fundo, perto da janela.' } : null)); }; }

// ======================================================================
// RESUMOS: o que uma vida deixou, contado para a outra
// ======================================================================
const PAR = ['conjuge', 'noivo', 'namorado'], EXS = ['excon', 'ex'];
const nasceu = (G, p) => ((p.alive !== false ? G.year : p.deathYear || G.year) - (p.age || 0));
const profissao = G => {
  if (G.job && G.job.custom) return G.job.custom;
  // lastProfession lê o emprego de B.G: com a outra vida ligada, quem morreu trabalhando ganhava a profissão da simulação
  if (!G.job || G === B.G) try { const t = B.screens && B.screens.lastProfession ? B.screens.lastProfession(G) : ''; if (t && t !== '—' && !/^Aposentad/.test(t)) return t; } catch (e) { /* sem tela */ }
  const j = G.job ? { id: G.job.id, lvl: G.job.lvl } : (G.jobsHad || []).length ? { id: G.jobsHad[G.jobsHad.length - 1] } : null, d = j && B.jobDef(j.id); if (!d) return '';
  return B.jt(d.ladder[Math.min(j.lvl != null ? j.lvl : (G.flags.bestLvl || {})[d.id] || 0, d.ladder.length - 1)][0]);
};
const real = G => Math.round(B.real(B.netWorth(G), G));
// namoro de cruzadinha (avos_fios) grava together = idade de quem joga: aí vale o ano em que o namoro começou
const juntos = (G, p) => { const t = p.together || 1; if (t <= G.me.age - 14) return t; const m = G.moments.find(x => x.pid === p.id && /namor/i.test(x.t)); return m ? (p.alive ? G.year : p.deathYear || G.year) - m.year : 1; };
const anosCom = (G, p) => (typeof p.married === 'number' && G.me.age >= p.married ? Math.max(1, (PAR.includes(p.rel) ? (p.alive ? G.me.age : G.me.age - Math.max(0, G.year - (p.deathYear || G.year))) : p.married + (p.together || 1)) - p.married) : Math.max(1, juntos(G, p)));
const amorDe = G => { const L = G.npcs.filter(p => PAR.includes(p.rel) || EXS.includes(p.rel)); if (!L.length) return null; return L.map(p => [anosCom(G, p) + (p.rel === 'conjuge' ? 6 : 0), p]).sort((a, b) => b[0] - a[0])[0][1]; };
ZS.amor = G => { const p = amorDe(G); return p ? { p, m: anosCom(G, p), ex: EXS.includes(p.rel) } : null; };
const novos = (G, ids, rel) => G.npcs.filter(p => p.rel === rel && !ids.has(p.id));
// a primeira vida, em miúdos, para ir dentro da paralela (menos de 2 KB)
ZS.resumo = (G, ids, e) => {
  const p = amorDe(G), am = G.npcs.filter(x => ['melhoramigo', 'amigo'].includes(x.rel) && !ids.has(x.id) && x.age > 17).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  const mini = x => ({ id: x.id, n: x.first, l: x.last, g: x.g, b: nasceu(G, x), av: x.av, j: x.job || '' });
  const o = { a: G.me.age, y: G.year, c: G.dead ? G.dead.cause : '', nw: real(G), tr: profissao(G), cid: G.city };
  if (p) o.sp = Object.assign(mini(p), { nova: ids.has(p.id) ? 0 : 1, m: Math.min(60, anosCom(G, p)), cs: typeof p.married === 'number' ? 1 : 0, y: typeof p.married === 'number' ? G.year - (G.me.age - p.married) : 0 });
  if (am) o.am = mini(am);
  o.ks = novos(G, ids, 'filho').slice(0, 4).map(k => [k.first, k.g, nasceu(G, k)]);
  o.nk = G.npcs.filter(x => x.rel === 'filho').length; o.hk = G.npcs.some(x => x.rel === 'filho' && x.alive) ? 1 : 0;
  o.mo = G.moments.filter(m => m.year > e.y && !/^(Come|Contrat|Ficou noiv|Ganhou uma estrela)/.test(m.t)).slice(-30).sort(() => Math.random() - 0.5).slice(0, 4).map(m => [m.year, m.t.slice(0, 80)]);
  return { o };
};

// ---------- frases ----------
const usado = {};
const pega = (k, L) => { const u = usado[k] = usado[k] || []; let d = L.map((_, i) => i).filter(i => !u.includes(i)); if (!d.length) { u.length = 0; d = L.map((_, i) => i); } const i = B.pick(d); u.push(i); return L[i]; };
ZS.pega = pega;
const limpaIc = t => String(t || '').replace(/\s*(Novo s|S)alário: R\$ ?[\d.]+\/ano\.?/g, '').replace(/\s*[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?/gu, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// primeira frase (ou as duas primeiras, se forem curtas); reticência não encerra frase
// frase que o jogo grita em maiúsculas (o bilhete dourado, a maleta) é contada em voz normal
const calma = t => t.replace(/^(?:[A-ZÀ-Ú]+ ){3,}(?:[A-ZÀ-Ú]{2,})?/, z => { z = z.toLowerCase().replace('programa espacial bobo', 'Programa Espacial Bobo'); return z.charAt(0).toUpperCase() + z.slice(1); });
const curto = (t, n = 118) => { t = calma(limpaIc(B.sys.exterior && B.sys.exterior.tr ? B.sys.exterior.tr(t) : t)); /* fora do Brasil, o mesmo nome que o popup mostrou */ const L = t.match(/(?:[^.!?…]|\.{2,}|…|[.!?](?=\S))+(?:[.!?]+[”"]?\s*|$)/g) || [t]; let s = ''; for (const x of L) { if (s && (s + x).length > n) break; s += x; if (s.length > 60) break; } return s.trim(); };
const TRAB = n => pega('trab', ['A cadeira pegou a sua forma.', 'Ninguém mais sabia mexer naquele armário.', 'Ganhou três canecas da firma e usava a de casa.', n > 1 ? `Em ${n} anos, faltou duas vezes.` : 'Faltou duas vezes.', 'No último dia, devolveu o crachá e ficou com o cordão.', 'O apelido veio na primeira semana e ficou.', 'Sabia o nome de todo mundo da portaria.', 'Na despedida teve bolo, e o bolo era de outra pessoa.', 'Passou anos pedindo uma janela. Deram uma, para o corredor.']);
const SEMPAR = () => pega('sempar', ['Não dividiu a casa com ninguém. Teve planta, rádio e a cama inteira.', 'Teve uns encontros, um quase e um cachorro emprestado aos domingos.', 'Nunca juntou escova de dente com ninguém. Dizia que era por causa do pote.', 'Jantou muito na rua, sempre na mesma mesa, para um.', 'Não casou. Nunca discutiu com ninguém por causa de toalha.']);
const VEIO = um => pega('veio', um ? ['Aqui, ninguém tem esse nome.', 'Aqui, esse nome só apareceu numa lista telefônica.', 'Tinha o seu queixo. Aqui, esse queixo parou em você.', 'Você nunca vai ter essa conversa.', 'Deu trabalho até os 30.']
  : ['Aqui, ninguém tem esses nomes.', 'Aqui, a mesa é menor.', 'O carro era pequeno e o silêncio também.', 'Um puxou a você. Nunca se soube qual.', 'Aqui, esses nomes não querem dizer nada.']);
const AUSENTE = L => { const n = lista(L.map(k => k[0])), pl = L.length > 1; return `${n} não ${pl ? 'nasceram' : 'nasceu'}. ` + pega('ausente', ['Um dia você comprou um berço num bazar e não soube explicar.', 'Teve uma terça em que você pôs um prato a mais na mesa.', 'Você sempre achou aquele quarto grande demais para uma tábua de passar.', 'Num aniversário seu, você comprou vela a mais.', `Você gostava ${pl ? 'desses nomes' : 'desse nome'} e nunca soube de onde.`, 'Você guardou por anos uma caixa vazia escrita “brinquedos”.', 'Uma vez você foi buscar alguém na escola. Ficou no portão até lembrar que não tinha quem buscar.']); };
const ESTRANHO = (s, y) => pega('estranho', [
  `Um dia ${s.n} segurou a porta do elevador para você. Vocês falaram do calor.`,
  `${s.n} te vendeu um ventilador em ${y}. Deu a nota, o troco e boa tarde.`,
  `Você e ${s.n} dividiram a sala de espera de um dentista. Você elogiou o sapato.`,
  `Uma carta para ${s.n} caiu na sua caixa de correio. Você devolveu no balcão, sem abrir.`,
  `${s.n} passou por você numa escada rolante, no outro sentido.`,
  `Você sentou atrás de ${s.n} num cinema. A cabeça tapava um pouco a legenda.`,
  `${s.n} ligou por engano em ${y}. Você disse que não era ali. Demoraram para desligar.`,
  `Você e ${s.n} pegaram o mesmo guarda-chuva na saída de uma padaria. Você soltou primeiro.`]);
const BICHO = b => (/cachorr|caramelo|vira/i.test(b[1]) ? pega('bicho', [`${b[0]} foi morar com outra família. Um dia te viu no parque e abanou o rabo.`, `${b[0]} latiu para você uma vez, de um portão. Parecia que era o seu nome.`])
  : /gat/i.test(b[1]) ? `${b[0]} foi morar em outra janela. Uma vez te olhou de lá, como quem é dono.` : '');
const VAGA = t => pega('vaga', [`A sua vaga de ${t} foi de outra pessoa a vida inteira. Dizem que ela também brigava com a impressora.`, `O seu crachá de ${t} saiu com a foto de outra pessoa. Ficou melhor na foto.`, `Nunca soube que daria um bom currículo de ${t}. Ninguém perguntou.`]);
const HAP = d => (Math.abs(d) <= 1 ? pega('hap0', ['Na média de felicidade, deu empate com a vida daqui.', 'Foi tão feliz quanto aqui, em dias diferentes.']) : `Na média, foi ${Math.abs(d)} ponto${Math.abs(d) > 1 ? 's' : ''} ${d > 0 ? 'mais' : 'menos'} feliz do que aqui. ${Math.abs(d) <= 4 ? 'A margem de erro é de 3.' : d > 0 ? pega('hap1', ['Reclamou igual.', 'Só percebeu depois, pelas fotos.', 'Achava que era o remédio.']) : pega('hap2', ['Tirou mais fotos sorrindo.', 'Em compensação, dormiu melhor.', 'Culpou o trânsito.'])}`);
const media = (H, a) => { const L = (H || []).filter(h => h.a > a); return L.length ? L.reduce((s, h) => s + (h.hap || 0), 0) / L.length : null; };

// ======================================================================
// CONTAR O OUTRO CAMINHO (com B.G = vida simulada). “Lá” é a vida contada, “aqui” é a que aconteceu.
// Devolve { a idade da morte, l: [[idade, texto]], t: [[nome, aqui, lá]] }
// ======================================================================
const RARO = /^(Realizou o sonho|Pulou|Viajou|Viagem|Andou|Salvou|Entrou|Deitou|Ganhou na|Herdou (?!de )|Campe|Vice|Conheceu|Foi a última|Achou uma|Descobriu|Regeu|Ensinou|Virou (av|vov|cuidador)|Adotou o caramelo|Abriu [ao] |Publicou|Gravou|Levou cart|Inaugur|Escreveu|Plantou|Construiu|Comprou|Encontrou|Dan[çc]ou|Atendeu|Fez o último|Correu|Subiu)/;
const famTxt = (par, n) => [par || '', n ? `${n} filho${n > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ') || 'só você';
ZS.conta = (G, H, G0, e, abre, ids) => {
  const L = [], a1 = G.me.age, aqui = ZS.resumo(G0, ids, e).o, idadeEm = y => e.a + (y - e.y), jaTem = new Set(G.npcs.map(p => p.id)), nomes = new Set(G.npcs.map(p => p.first).concat(G.me.first));
  const poe = (a, t, w) => { if (t) L.push([B.clamp(Math.round(a), e.a, a1), t, w]); }, algumDia = (de, ate) => B.rand(Math.min(a1, e.a + de), Math.max(Math.min(a1, e.a + de), Math.min(a1 - 1, e.a + ate)));
  // a porta
  let porta = curto(abre.t) || e.d;
  if (H.mj) { const m = B.majorDef(H.mj), foi = (G.edu.majors || []).includes(H.mj); porta = foi ? `Fez faculdade de ${m.name}. ` + pega('formou', ['Na foto da formatura, está de olho fechado.', 'O capelo não serviu. Foi segurando.', 'O diploma ficou num canudo, atrás do guarda-roupa.']) : `Entrou na faculdade de ${m.name}. ` + pega('largou', ['Trancou por um semestre. O semestre está valendo até hoje.', 'Não terminou. Ficou devendo um livro à biblioteca.']); }
  L.push([e.a, porta, 99]);
  // o trabalho
  const J = H.jobs.slice().sort((x, y) => y.n - x.n)[0];
  if (J && J.n >= 3) {
    const vs = H.jobs.length;
    if (J.t0 !== J.t) poe(J.a + 1, `${J.v ? 'Era' : 'Entrou como'} ${low(J.t0)} e saiu como ${low(J.t)}. ${TRAB(J.n)}`, 8);
    else poe(J.a + 1, vs >= 5 ? `Passou por ${vs} empregos. O que mais durou foi o de ${low(J.t)}, ${J.n} anos.` : `${J.v ? 'Mais ' : ''}${J.n} anos como ${low(J.t)}. ${TRAB(J.n)}`, 8);
  } else if (a1 >= 30 && e.a < 45 && a1 - e.a >= 8) poe(Math.min(a1, e.a + 6), 'Nunca parou num emprego. Viveu de bico, favor e uma sorte discreta.', 7);
  // o amor
  const Ps = H.pares.map(p => Object.assign({ d: p.b - p.a + 1 }, p)).sort((x, y) => (y.c != null) - (x.c != null) || y.d - x.d), P1 = Ps[0], sp = aqui.sp, mesmo = P1 && sp && P1.id === sp.id;
  if (P1) {
    const q = G.npcs.find(p => p.id === P1.id), vivo = q && q.alive && PAR.includes(q.rel), d = P1.c != null ? P1.b - P1.c + 1 : P1.d, ate = `até ${gp(P1, 'ele', 'ela')} morrer`, antes = q && q.married != null && q.married < e.a && ids.has(P1.id);
    if (P1.c != null) poe(P1.c, mesmo && !ids.has(P1.id) ? `Casou com ${P1.n} lá também. ${pega('mesmo', ['Tem gente que acha o caminho.', 'Só mudou a cor do sofá.', 'A festa foi outra. O bolo caiu igual.'])}`
      : antes ? (vivo ? `Ficou com ${P1.n} até o fim. ${d > 1 ? `Foram mais ${d} anos` : 'Foi mais um ano'}.` : q.alive ? `O casamento com ${P1.n} durou ${d > 1 ? `mais ${d} anos` : 'mais um ano'} e uma mudança de sofá.` : `${d > 1 ? `Mais ${d} anos` : 'Mais um ano'} com ${P1.n}, ${ate}.`)
      : `Casou com ${P1.n}. ` + (vivo ? `${B.gpar(P1, 'Ficaram juntos', 'Ficaram juntas')} ${d >= 3 ? `${d} anos, até o fim` : 'até o fim'}.` : q && !q.alive ? `Foram ${B.anos(d)}, ${ate}.` : d > 2 ? `Durou ${d} anos e uma mudança de sofá.` : 'Durou menos que a prestação da festa.'), 9);
    else if (P1.d >= 3) poe(P1.a, `Passou ${P1.d} anos com ${P1.n}. Nunca acharam a hora do cartório.`, 7);
    else poe(P1.a, `Namorou ${P1.n} por uns meses. Ficou com o guarda-chuva.`, 5);
  } else if (a1 >= 32) poe(algumDia(6, 14), SEMPAR(), 6);
  // quem nasceu lá e quem não nasceu
  const ks = novos(G, ids, 'filho'), b0 = ks.length ? Math.min(...ks.map(k => idadeEm(nasceu(G, k)))) : 0;
  if (ks.length) poe(Math.max(e.a, b0), `${ks.length > 1 ? 'Vieram' : 'Veio'} ${lista(ks.slice(0, 4).map(k => k.first))}. ${VEIO(ks.length === 1)}`, 8.5);
  const falta = aqui.ks.filter(k => !nomes.has(k[0])); if (falta.length) poe(Math.max(e.a + 1, idadeEm(falta[0][2])), AUSENTE(falta), 9.6);
  // quem era tudo aqui e lá é ninguém
  const est = sp && sp.nova && !jaTem.has(sp.id) && !nomes.has(sp.n) ? sp : aqui.am && !jaTem.has(aqui.am.id) && !nomes.has(aqui.am.n) ? Object.assign({ m: 0 }, aqui.am) : null;
  if (est && a1 - e.a >= 4) { const a = algumDia(2, 30); poe(a, ESTRANHO(est, e.y + a - e.a) + (est.m >= 5 ? ` Aqui foram ${est.m} anos.` : ''), est.m ? 9.4 : 7.5); }
  // o que já foi contado num dos outros caminhos desta vida não se conta de novo
  const semN = t => limpaIc(t).replace(/\d+/g, '#').replace(/[.!]+$/, ''), ditas = new Set([].concat(...((G0.zs && G0.zs.e) || []).filter(z => z !== e && z.v).map(z => z.v.l.map(l => semN(l[1])))));
  // comparações
  const X2 = [], bi = (G0.npcs || []).filter(p => p.rel === 'pet' && !ids.has(p.id) && !nomes.has(p.first))[0]; if (bi) X2.push([algumDia(5, 25), BICHO([bi.first, String(bi.species || '')])]);
  if (aqui.tr && G0.job && (G0.job.yrs || 0) >= 8 && !H.jobs.some(j => j.id === G0.job.id)) X2.push([algumDia(8, 25), VAGA(low(aqui.tr))]);
  const h0 = media(G0.hist, e.a), h1 = media(G.hist, e.a); if (h0 != null && h1 != null && a1 - e.a > 8 && ![...ditas].some(t => /^Na média|^Foi tão feliz/.test(t)) && B.chance(Math.abs(h1 - h0) >= 7 ? 0.5 : 0.2)) X2.push([algumDia(12, 40), HAP(Math.round(h1 - h0))]);
  const cad = G.record.filter(r => r.age >= e.a).reduce((s, r) => s + (r.years || 0), 0); if (cad && !G0.record.length) X2.push([G.record.find(r => r.age >= e.a && r.years).age, `Pegou ${B.anos(cad)} de cadeia. Aqui, nem multa.`]);
  if (H.cid.length > 1) X2.push([H.mud || e.a + 3, `Foi morar ${B.emCid(H.cid[H.cid.length - 1])}. ${pega('mudou', ['Aprendeu a chamar pão pelo nome de lá.', 'Levou a panela boa e esqueceu a tampa.', 'Nunca mais achou um pastel igual.'])}`]);
  B.shuffle(X2.filter(x => x[1] && !ditas.has(semN(x[1])))).slice(0, 2).forEach((x, i) => poe(x[0], x[1], 6.6 - i));
  // coisas raras que só aconteceram lá
  const tinha = new Set(G0.moments.map(m => semN(m.t))), M = B.shuffle(G.moments.slice(H.m0).filter(m => m.t.length < 76 && !/R\$/.test(m.t) && RARO.test(limpaIc(m.t)) && !tinha.has(semN(m.t)) && !ditas.has(semN(m.t))));
  M.slice(0, 4).forEach((m, i) => poe(m.age, limpaIc(m.t).replace(/^Realizou o sonho: (.)/, (z, c) => 'Realizou o sonho: ' + c.toLowerCase()).replace(/[.!]*$/, '') + '.', 5.5 - i));
  // corta: a porta, o que pesa e a despedida
  const fica = L.slice(0, 1).concat(L.slice(1).sort((x, y) => y[2] - x[2]).slice(0, 6)).sort((x, y) => x[0] - y[0] || y[2] - x[2]).map(x => [x[0], x[1]]);
  const dif = a1 - aqui.a, mesma = G.dead.cause === aqui.c;
  fica.push([a1, `Morreu. ${B.cap(G.dead.cause)}. ` + (dif === 0 ? (mesma ? 'Mesma idade, mesma causa. Tem compromisso que não se desmarca.' : 'A mesma idade daqui, por outro motivo.') : `${B.anos(Math.abs(dif))} a ${dif > 0 ? 'mais' : 'menos'} do que aqui.`)]);
  const Pq = G.npcs.find(p => p.alive && PAR.includes(p.rel)) || (P1 && P1.d >= 3 ? { first: P1.n } : null);
  return { a: a1, l: fica, t: [
    ['Viveu', B.anos(aqui.a), B.anos(a1)],
    ['Trabalho', aqui.tr || 'nenhum', profissao(G) || 'nenhum'],
    ['Família', famTxt(sp && sp.m >= 2 ? sp.n : '', aqui.nk), famTxt(Pq && Pq.first, G.npcs.filter(p => p.rel === 'filho').length)],
    ['Deixou', B.fmt(aqui.nw), B.fmt(real(G))]
  ] };
};

// a vida paralela que foi vivida de verdade, no fim dela (vai para o verso da lápide e para a tela das duas)
ZS.fecho = (G, par) => {
  const p = amorDe(G), n = G.npcs.filter(x => x.rel === 'filho').length, tr = profissao(G), l = [], mj = par.k === 'estudo' && !par.f && B.majorDef((G.edu.majors || []).slice(-1)[0]);
  if (mj) l.push(`Fez ${mj.name}.`); else if (par.f) l.push(curto(par.f, 90)); if (tr) l.push(`Foi ${low(tr)}.`);
  if (p && anosCom(G, p) >= 2) l.push(`Viveu ${anosCom(G, p)} anos com ${F(p)}.`);
  return { a: G.me.age, y: G.year, c: G.dead.cause, l: l.slice(0, 3), t: [
    ['Viveu', B.anos(par.o.a), B.anos(G.me.age)], ['Trabalho', par.o.tr || 'nenhum', tr || 'nenhum'],
    ['Família', famTxt(par.o.sp && par.o.sp.m >= 2 ? par.o.sp.n : '', par.o.nk), famTxt(p && F(p), n)], ['Deixou', B.fmt(par.o.nw), B.fmt(real(G))]] };
};

// ======================================================================
// A VIDA PARALELA SABE (pouco e estranho: no máximo 6 linhas e uma cena na vida inteira)
// ======================================================================
ZS.comeco = () => B.freshPick('zs_ini', [
  'Você teve a impressão de já ter respondido outra coisa.', 'Por um segundo, a sala pareceu ter outra cor. Passou.',
  'Alguém, em algum lugar, fechou uma porta. Você ouviu daqui.', 'O relógio da cozinha andou um minuto para trás. Ninguém viu, só você.']);
const DEJA = [
  'O moço da padaria perguntou “o de sempre?”. Você nunca tinha entrado ali. Era isso mesmo que você queria.',
  'Você levantou o pé para um degrau que não existe. Na outra casa ele range.',
  'Tocou uma música no rádio e você sabia a letra inteira. Foi lançada hoje.',
  'Você digitou um telefone de cor. Tocou, tocou, e ninguém que você conhece atendeu.',
  'Você assinou um recibo e achou a letra parecida com a sua.',
  'Você abriu a gaveta certa de primeira. A casa não era sua.',
  'Na fila, você deixou a pessoa de trás passar porque ela estava com pressa. Ela perguntou como você sabia.',
  'Você acordou antes do despertador e ficou esperando um barulho no corredor. Não tem corredor.'];
const TOQUE = [
  { k: 'nome', q: (G, p, x) => p.sp && p.sp.nova && x.pt && x.pt.first !== p.sp.n, t: (G, p, x) => B.freshPick('zs_nome', [
    `Você chamou ${F(x.pt)} de ${p.sp.n}. ${F(x.pt)} perguntou quem é ${p.sp.n}. Você também queria saber.`,
    `No meio do jantar você pediu o sal para ${p.sp.n}. ${F(x.pt)} passou o sal e ficou te olhando.`,
    `Você escreveu “para ${p.sp.n}” no cartão de aniversário de ${F(x.pt)}. Teve que comprar outro cartão.`]) },
  { k: 'filho', q: (G, p) => p.ks.length && !G.npcs.some(n => n.first === p.ks[0][0]) && G.year > p.ks[0][2] + 2, t: (G, p) => { const k = p.ks[0], f = k[1] === 'f', c = G.year - k[2] < 13; return B.freshPick('zs_filho', c ? [
    `No mercado, alguém gritou “${k[0]}!” e você virou na hora. Era ${f ? 'a menina' : 'o menino'} de outra pessoa.`,
    `Na lavanderia veio um casaco infantil no meio das suas roupas. A moça jurou que era seu. Você quase levou.`,
    `Você sonhou com ${f ? 'uma menina' : 'um menino'} reclamando do arroz. Acordou com fome e com saudade, nessa ordem.`] : [
    `Ligaram perguntando por ${k[0]}. Você disse “já chamo” e ficou parad${o()} no meio da sala.`,
    `Você guardou um pedaço de bolo “para ${k[0]}”. Ninguém na mesa se chama ${k[0]}.`]); } },
  { k: 'trab', q: (G, p) => p.tr && profissao(G) !== p.tr && G.me.age < 70, t: (G, p) => B.freshPick('zs_trab', [
    `Num formulário, no campo “profissão”, você escreveu “${low(p.tr)}”. Riscou. A letra tinha saído muito firme.`,
    `Perguntaram o que você faz da vida e você disse “${low(p.tr)}”. Riram. Você demorou para rir junto.`,
    `As suas mãos fizeram sozinhas uma coisa que você nunca aprendeu. Perguntaram se você já tinha sido ${low(p.tr)}.`]) },
  { k: 'cid', q: (G, p) => p.cid && p.cid !== G.city, t: (G, p) => `Você explicou a um turista como chegar na rodoviária ${B.deCid(p.cid)}: segunda à direita, depois da farmácia. Você nunca morou ${B.emCid(p.cid)}.` },
  { k: 'festa', q: (G, p) => p.sp && p.sp.cs && p.sp.y === G.year, t: () => 'Você passou um sábado inteiro com a sensação de estar atrasad' + o() + ' para uma festa. Pôs a roupa boa. Ficou na sala.' },
  { k: 'fim', certo: 1, q: (G, p) => G.me.age === p.a, t: (G, p) => B.freshPick('zs_fim', [
    `Você fez ${p.a} anos e passou o ano atravessando a rua com mais calma. Não soube dizer por quê.`,
    `Aos ${p.a}, você foi ao médico sem estar sentindo nada. “Está tudo bem”, disse ele. Você agradeceu demais.`,
    `Neste ano você se despediu das pessoas com um pouco mais de demora. Ninguém reclamou.`]) },
  { k: 'depois', certo: 1, q: (G, p) => G.me.age === p.a + 1, t: () => 'Acordou com a impressão de que, daqui para a frente, ninguém mais sabe o que acontece.' }
];
B.on('year', G => {
  const P = ZS.par(G); if (!P || ZS.mudo || !P.o) return;
  if (G.prison || B.away(G) || G.me.age < 14) return;
  const p = P.o, d = P.d = P.d || []; if (d.length >= 6) return;
  const x = { pt: B.partner() }, L = TOQUE.filter(t => !d.includes(t.k) && (() => { try { return t.q(G, p, x); } catch (e) { return false; } })());
  const c = L.find(t => t.certo), folga = P.u == null ? G.year - P.y >= 2 : G.year - P.u >= 4;
  const t = c || (folga && Math.random() < 0.4 ? (L.length && Math.random() < 0.72 ? B.pick(L) : { k: 'dj' + (d.filter(z => /^dj/.test(z)).length), t: () => B.freshPick('zs_dj', DEJA) }) : null);
  if (!t) return;
  const vai = () => { d.push(t.k); P.u = G.year; return t.t(G, p, x); };
  if (t.certo) B.log(vai()); else B.cor({ k: 'zs:' + t.k, p: 4, fn: vai }); // disputa a vaga de uma linha de cor do ano; se o ano estiver cheio, fica para outro
}, 86);

// alguém que você ia conhecer passa na calçada: uma vez, no lugar de um popup morno
const passa = G => { const P = ZS.par(G); if (!P || P.cal || G.me.age < 17 || G.year - P.y < 3 || G.prison || B.away(G)) return null; const s = P.o.sp && P.o.sp.nova ? P.o.sp : P.o.am; if (!s || G.npcs.some(n => n.id === s.id) || G.year - s.b < 17 || G.year - s.b > 96) return null; return s; };
B.ev({
  id: 'zs_calcada', min: 17, max: 100, p: 0, icon: '🚶', cond: G => !!ZS._cal && !!passa(G),
  setup: G => { const s = passa(G); if (!s) return null; const P = ZS.par(G); P.cal = G.year; const q = { id: 'zs' + s.id, first: s.n, last: s.l, g: s.g, age: G.year - s.b, av: s.av, alive: true, rel: 'conhecido', bond: 60, job: s.j }; return { s: { id: s.id, n: s.n, l: s.l, g: s.g, b: s.b, av: s.av, j: s.j, par: s === P.o.sp }, cfav: q, v: B.freshPick('zs_cal', [0, 1, 2, 3]) }; },
  title: 'Na calçada',
  text: (G, c) => { const e = gp(c.s, 'Ele', 'Ela'); return [
    `Vinha pela calçada com um saco de pão e olhou para você um segundo a mais do que se olha para estranhos. Você sabe como essa pessoa toma café. Não sabe o nome.`,
    `${gp(c.s, 'Um homem parou', 'Uma mulher parou')} do seu lado na faixa de pedestres. ${e} assobia baixinho uma música que só você assobia. O sinal vai abrir.`,
    `Alguém deixou cair uma chave na sua frente. Você pegou, devolveu e, antes de ver o rosto, já sabia que ia ter uma pinta perto da orelha.`,
    `Alguém atravessou a rua sorrindo, parou na sua frente e disse: “desculpa, achei que fosse outra pessoa”. Você também tinha achado.`][c.v]; },
  choices: [
    { t: 'Dizer oi', fx: (G, c) => { conhece(G, c.s, 62); B.stat('hap', 5); return { t: `“A gente se conhece?” “Acho que não.” Vocês riram da mesma coisa ao mesmo tempo. ${c.s.n}. Claro que era ${c.s.n}.`, c: 'good' }; } },
    { t: 'Chamar para um café', cond: (G, c) => c.s.par && !B.partner() && G.me.age >= 18 && G.year - c.s.b >= 18, fx: (G, c) => {
      const p = conhece(G, c.s, 70); if (B.chance(0.7)) { p.rel = 'namorado'; p.together = 0; B.incFlag('partners'); B.stat('hap', 12); B.memory(`Conheceu ${c.s.n} na calçada`, '🚶', p.id); return { t: `“Sem açúcar”, você pediu ao garçom, pelos dois. ${c.s.n} parou com o cardápio na mão: “Como você sabia?” Você não sabia. Vocês estão namorando.`, c: 'good' }; }
      B.stat('hap', 3); return `Foi um café bom, com um silêncio confortável demais para dois estranhos. ${c.s.n} deixou o telefone. Virou amizade.`; } },
    { t: 'Deixar passar', fx: (G, c) => { B.stat('hap', -1); return 'Você contou até vinte e olhou para trás. Na esquina, a pessoa também estava olhando.'; } }
  ]
});
const conhece = (G, s, b) => { const p = B.newNpc({ rel: 'amigo', g: s.g, first: s.n, last: s.l, age: G.year - s.b, av: s.av, bond: b, job: s.j || undefined }); if (!G.npcs.some(n => n.id === s.id)) p.id = s.id; return p; };
const CAL = B.EVENTS.find(e => e.id === 'zs_calcada'), MORNO = /^(a|rz|md|wk|pt|rl)_/;
const fire0 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (e && e.choices && !force && !ZS.mudo && G && G.zs && G.zs.par && !e.chain && (e.p == null || e.p <= 0.1) && MORNO.test(e.id) && !ZS.EV[e.id] && passa(G)) {
    const P = ZS.par(G), s = passa(G), perto = P.o.sp && s === P.o.sp && P.o.sp.y ? Math.abs(G.year - P.o.sp.y) <= 3 : false;
    if (Math.random() < (perto ? 0.8 : 0.22)) { ZS._cal = 1; try { if (fire0.call(B, CAL, true)) return true; } finally { ZS._cal = 0; } }
  }
  return fire0.apply(this, arguments);
};
})();
