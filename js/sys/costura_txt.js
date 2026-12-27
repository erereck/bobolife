/* BoboLife — Costura (1 de 2): os pacotes da 16 se encontram. Só texto e a condição de cada encontro; o motor é costura.js.
   CARREGAR logo depois de outrolado_txt.js e ANTES de outrolado.js (as falas do outro lado entram na tabela dele).
   E = [id, lugar, pacotes, c => texto ou nada, grupo]: cada id sai no máximo uma vez por vida, e dois do mesmo grupo nunca saem na mesma vida.
   c vem de costura.js (olha): pl planta · mud ano de mudança · ca carta que falta · bj parceiro de baralho · af afilhado · pr produto · car carro · sg signo · fe feira · td técnico · ud dias vividos · qz provas · am amigo · vz vizinho · casa quem mora junto */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return; const X = B.sys.costuraTxt = {}, E = X.E = [];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1), art = (p, x) => (/^(os?|as?) /.test(x) ? p + x : (p === 'n' ? 'em ' : 'de ') + x), de = x => art('d', x), em = x => art('n', x), ele = P => (P.g === 'f' ? 'ela' : 'ele'), o = P => (P.g === 'f' ? 'a' : 'o'), eu = c => (c.f ? 'a' : 'o'), um = r => (r.ua === 'a' ? 'uma ' : 'um ') + (r.w.startsWith(r.u) ? r.w : r.u + ' de ' + r.w), fem = (c, m, f) => (c.td && c.td.f ? f : m), doseu = r => (r.ar === 'a' ? 'da sua ' : 'do seu ') + r.w;
const D = (id, pk, f, g) => E.push([id, 'diario', pk, f, g]), T = (id, onde, pk, f, g) => E.push([id, onde, pk, f, g]);

// ==== O DIÁRIO DO ANO
D('mud3', 'planta,carro,baralho', c => c.mud && c.car && c.bj && c.a >= 18 && `Na mudança, ${c.pl.n} foi no banco da frente, de cinto. O baralho foi no porta-luvas. O sofá que se virasse com o caminhão.`, 'mud');
D('mud2', 'planta,carro', c => c.mud && c.car && c.casa && c.a >= 18 && `Na mudança, ${c.pl.n} foi no banco da frente, de cinto. ${cap(c.casa.nm)} foi atrás, com a caixa de panelas no colo.`, 'mud');
D('mudam', 'planta,amigos', c => c.mud && c.am && c.a >= 16 && `${c.am.n} veio ajudar na mudança e carregou o vaso ${de(c.pl.n)}. Só o vaso. Depois pediu água e disse que estava moíd${o(c.am)}.`, 'mud');
D('freio', 'planta,carro', c => c.pl && c.car && c.fi && c.fi.a > 3 && c.fi.a < 18 && c.a >= 18 && `Você levava ${c.pl.n} para trocar de vaso. Na freada, o seu braço esticou sozinho e segurou a planta. ${c.fi.n}, no banco de trás, viu tudo.`);
D('regado', 'planta,afilhado', c => c.pl && c.af && c.af.a > 4 && c.af.a < 12 && `${c.af.n} passou uns dias com você e regou ${c.pl.n} quatro vezes por dia, escondid${o(c.af)}. Você esvaziava o pires quatro vezes por dia, escondid${eu(c)} também.`);
D('espia', 'planta,baralho', c => c.pl && c.bj && `${c.bj.n} perdeu no truco e acusou a planta que fica atrás da sua cadeira: “Balançou duas vezes.” Agora vocês jogam na cozinha.`);
D('calco', 'planta,baralho', c => c.pl && c.ca && c.ca.nova && c.ca.y < c.y && c.pl.an > 3 && `Embaixo do pires ${de(c.pl.n)} tinha uma coisa dobrada em quatro, de calço. Era ${c.ca.n}, que faltava no baralho desde ${c.ca.y}. O vaso estava firme. Ficou lá.`, 'carta');
D('trilho', 'carro,baralho', c => c.car && c.ca && c.a >= 18 && `Você viu ${c.ca.n} no trilho do banco do carro. Tentou puxar com uma régua. Saíram uma bala e outra régua. A carta foi mais para o fundo.`, 'carta');
D('plantou', 'planta,baralho,afilhado', c => c.pl && c.ca && c.af && c.af.a > 14 && c.ca.y - c.af.b >= 3 && c.ca.y - c.af.b <= 9 && c.ca.y >= c.pl.y && `${c.af.n} confessou: quem sumiu com ${c.ca.n}, em ${c.ca.y}, foi ${ele(c.af)}. Enterrou no vaso ${de(c.pl.n)} e regou uma semana, para nascer um baralho.`, 'carta');
D('cacoete', 'baralho,afilhado', c => c.bj && c.af && c.af.a > 9 && c.tic && `Toda vez que ${c.af.n} blefa no truco, ${c.tic}. ${c.bj.id === c.af.id ? 'Você' : c.bj.n} demorou a dizer onde já tinha visto aquilo. É você, igualzinho.`);
D('subida', 'carro,baralho,afilhado', c => c.car && c.bj && c.af && c.af.a > 6 && c.a >= 18 && `O carro tossiu no meio da subida, com fila atrás. ${c.af.n} bateu no painel e gritou “truco!”. O carro subiu.`);
D('esquina', 'carro,afilhado', c => c.car && c.af && c.af.a > 10 && c.af.a < 17 && c.a >= 18 && `Você levou ${c.af.n} de carro até a escola. ${cap(ele(c.af))} pediu para descer uma esquina antes. “Não é você. É ele”, disse, e fez um carinho no painel.`);
D('carona', 'carro,afilhado', c => c.car && c.af && c.af.a > 17 && c.af.a < 24 && c.a >= 18 && `${c.af.n} tirou a carteira e veio buscar você para dar uma volta. Você freou o caminho inteiro, do banco do carona.`);
D('correia', 'carro,signo', c => c.car && c.sg && c.a >= 18 && `O mecânico perguntou o seu signo antes de abrir o capô. “${c.sg}? Então é a correia.” Era a correia.`);
D('zagueiros', 'treinador,signo', c => c.td && c.td.at && c.sg && `Descobriram que o time tem quatro ${fem(c, 'jogadores', 'jogadoras')} de ${c.sg}. Com você, cinco. O auxiliar pediu uma semana para pensar.`);
D('camisa', 'treinador,afilhado', c => c.td && c.td.at && c.af && c.af.a > 6 && c.af.a < 20 && `${c.af.n} apareceu no seu treino com a camisa do rival. Disse que era a única limpa.`);
D('concentra', 'treinador,baralho', c => c.td && c.td.at && c.td.t >= 0 && c.bj && c.a >= 18 && `Você proibiu truco na concentração. Às onze da noite foi conferir, e faltava um para fechar a mesa.`);
D('mascote', 'treinador,planta', c => c.td && c.td.at && c.td.t >= 0 && c.pl && `${cap(c.pl.n)} passou um mês no vestiário, para dar sorte. O massagista regava. ${fem(c, 'O goleiro', 'A goleira')} contou para o vaso uma coisa que não contou para ninguém.`);
D('reservas', 'treinador,afilhado,baralho', c => c.td && c.td.at && c.af && c.af.a > 9 && c.bj && `${c.af.n} foi ver um treino e ensinou truco ao banco de reservas. No jogo seguinte, três pediram para não entrar.`);
D('compacta', 'treinador,carro', c => c.td && c.td.at && c.car && c.a >= 18 && !c.moto && `O ônibus do time quebrou, e você levou a defesa inteira no seu carro. Foi a primeira vez que ela jogou compacta.`);
D('patroc', 'treinador,rotulo', c => c.td && c.td.at && c.pr && c.pr.st === 'p' && c.a >= 18 && `O patrocínio novo do time é ${c.pr.ar} ${c.pr.w} “${c.pr.n}”. São onze pessoas com o seu rosto no peito, correndo na sua direção.`);
D('aula', 'rotulo,afilhado', c => c.pr && c.pr.st === 'p' && c.af && c.af.a > 5 && c.af.a < 13 && `${c.af.n} levou ${um(c.pr)} “${c.pr.n}” para a aula de “uma pessoa que eu admiro”. A professora perguntou se ${ele(c.af)} não tinha outra pessoa.`);
D('cachepo', 'rotulo,planta', c => c.pr && c.pl && /^(pote|lata)$/.test(c.pr.u) && `Uma embalagem vazia ${doseu(c.pr)} virou cachepô. O seu rosto agora segura ${c.pl.n}, sorrindo, o dia inteiro.`);
D('guincho', 'rotulo,carro', c => c.pr && c.pr.k === 'f' && c.pr.st === 'p' && c.car && c.a >= 18 && `O carro enguiçou na estrada, e quem parou foi o caminhão que entrega “${c.pr.n}”. O motorista olhou o baú, olhou você, e perguntou se era parente.`);
D('retrato', 'rotulo,baralho', c => c.pr && c.pr.k !== 'k' && c.ca && `A carta improvisada do baralho se desmanchou. Recortaram outra de um rótulo “${c.pr.n}”. Agora ${c.ca.n} é você, de frente, sorrindo. Ninguém consegue blefar com ela.`);
D('conserv', 'rotulo,carro,afilhado', c => c.pr && c.pr.come && c.car && c.af && c.af.a > 5 && c.af.a < 13 && c.a >= 18 && `Três horas de estrada, e ${c.af.n} leu em voz alta a embalagem ${de(c.pr.ar + ' ' + c.pr.w)} com o seu rosto. Duas delas foram de conservantes.`);
D('horosc', 'signo,planta', c => c.sg && c.pl && c.casa && `O horóscopo de ${c.sg} avisou que alguém da casa andava precisando de atenção. Você regou ${c.pl.n}. Era ${c.casa.nm}.`);
D('trocasg', 'signo,afilhado', c => c.sg && c.af && c.af.a > 4 && c.af.a < 12 && `${c.af.n} perguntou se dá para trocar de signo. Quer ${c.sg}, que é o seu. Falou que você nem usa.`);
D('anula', 'signo,baralho', c => c.sgx && c.bj && c.bj.v > c.bj.d && `Desde que o cartório trocou o seu signo, ${c.bj.n} quer anular as partidas de antes. Você estava ganhando por ${c.bj.v} a ${c.bj.d}.`);
D('astrol', 'signo,baralho', c => c.sg && c.bj && !c.sgx && `A mesa do truco se dividiu por signo. ${c.sg} ficou sem dupla, jogou contra todo mundo e ganhou a primeira. Ninguém quis mais saber de astrologia.`);
D('calota', 'feira,carro', c => c.fe && c.fe.ano && c.car && !c.moto && c.a >= 18 && `Na feira, você achou uma calota igualzinha às do seu carro e pagou barato. No estacionamento, viu por que era tão igual.`);
D('oferta', 'feira,planta', c => c.fe && c.fe.ano && c.pl && c.a >= 12 && `Você levou ${c.pl.n} à feira, para pegar um sol, e fizeram uma oferta. Você ficou ofendid${eu(c)}. No caminho de volta, fez a conta.`);
D('voltape', 'feira,carro,planta', c => c.fe && c.fe.ano && c.car && c.pl && c.a >= 25 && !c.moto && `Você foi de carro à feira buscar um vaso para ${c.pl.n}. Voltou a pé, com o vaso no colo. Deu falta do carro na terça.`);
D('cadeado', 'feira,afilhado', c => c.fe && c.fe.ano && c.af && c.af.a > 5 && c.af.a < 13 && `${c.af.n} foi com você à feira e gastou tudo num cadeado sem chave, fechado. “Assim ninguém abre”, explicou, já sabendo do que se tratava.`);
D('recurso', 'prova,baralho', c => c.qz && c.bj && c.qz[c.bj.id] && `${c.bj.n} cortou o baralho e voltou ao assunto: aquela questão da prova de ${c.qz[c.bj.id][0]} foi mal formulada. Já tinha falado disso na outra partida.`);
D('emoldura', 'prova,afilhado', c => c.qz && c.af && c.qz[c.af.id] && `A prova que você deu para ${c.af.n} em ${c.qz[c.af.id][0]} está na geladeira ${o(c.af) === 'a' ? 'dela' : 'dele'}. ${cap(ele(c.af))} corrigiu a sua correção.`);
D('vasilha', 'rotulo,amigos', c => c.pr && c.pr.k === 'f' && c.pr.come && c.am && c.am.t >= 11 && c.a >= 25 && `${c.am.n} veio devolver uma vasilha sua de uns dez anos atrás. Dentro, por educação, veio ${um(c.pr)}. Só na sala viu de quem era o rosto.`);
D('atesq', 'carro,amigos', c => c.car && c.am && c.a >= 18 && `${c.am.n} pediu uma carona “até ali”. Levou quarenta minutos e um pedágio. Ali tinha até prefeito.`);
D('euja', 'signo,amigos', c => c.sg && c.am && c.am.sg && c.am.sg !== c.sg && c.a >= 14 && `Antes de combinar qualquer coisa, ${c.am.n} lê o horóscopo de ${c.sg}. O signo ${c.am.g === 'f' ? 'dela' : 'dele'} é outro. “O meu eu já sei que atrasa.”`);
D('portao', 'planta,amigos', c => c.pl && c.vz && c.a >= 16 && `${c.vz.n} ${B.sys.home && B.sys.home.predio && B.sys.home.predio(B.G) ? 'interfonou' : 'chamou no portão'} para avisar que ${c.pl.n} está olhando para a ${B.sys.home && B.sys.home.predio && B.sys.home.predio(B.G) ? 'janela' : 'casa'} ${c.vz.g === 'f' ? 'dela' : 'dele'} de novo.`);
D('quente', 'planta,baralho,amigos', c => c.pl && c.bjf && c.am && c.a >= 18 && `Você viajou e deixou a chave com ${c.am.n}, para regar ${c.pl.n}. Na volta, a terra estava seca e o baralho estava quente.`);
D('muda', 'planta,afilhado', c => c.pl && c.af && c.af.muda && c.af.a > 8 && `A muda que você deu a ${c.af.n} passou a sua em altura. ${cap(ele(c.af))} mandou uma foto ao lado dela, com a fita métrica bem visível.`);
D('diadito', 'umdia,baralho', c => c.ud && c.ud.v && c.bj && c.bj.adulto && `No meio do truco, você contou daquel${c.ud.v.fd ? 'e' : 'a'} ${c.ud.v.dia} de ${c.ud.v.y}: ${c.ud.v.f}. ${c.bj.n} ouviu até o fim, com respeito, e pediu seis.`);
D('diaaf', 'umdia,afilhado', c => c.ud && c.ud.v && c.af && c.af.a > 13 && c.ud.v.y < c.y - 4 && `${c.af.n} perguntou como era um dia qualquer em ${c.ud.v.y}. Você só se lembrou de uma coisa: ${c.ud.v.f}. ${cap(ele(c.af))} anotou.`);
D('fichatec', 'treinador,signo,rotulo', c => c.td && c.td.at && c.td.t >= 0 && c.sg && c.pr && c.pr.k !== 'k' && `Saiu no jornal um perfil seu. “Treina, é de ${c.sg} e tem ${um(c.pr)} com o próprio rosto.” Era para ser o resumo. Era a matéria inteira.`);
D('buzinaram', 'carro,planta,signo', c => c.car && c.pl && c.sg && c.a >= 18 && `O rádio do carro disse que ${c.sg} faria uma amizade no trânsito. Você passou duas quadras olhando para os lados, com ${c.pl.n} no banco do carona.`);

// ==== O TRUCO: a primeira fala de quem senta (P) e a última linha da partida
const J = (id, pk, f, g) => T(id, 'truco_abre', pk, f, g), Z = (id, pk, f, g) => T(id, 'truco_fim', pk, f, g);
J('j_sg', 'baralho,signo', (c, x) => c.sg && x.P.a > 9 && `${c.sg} não sabe blefar. Está no horóscopo. Eu li escondid${o(x.P)}.`);
J('j_pl', 'baralho,planta', (c, x) => c.pl && x.casa && `Virei ${c.pl.n} para a parede. Agora somos dois.`);
J('j_td', 'baralho,treinador', c => c.td && 'Aqui não tem beira de campo. Senta e não aponta.');
J('j_mr', 'baralho,rotulo', c => c.pr && c.pr.st === 'p' && c.pr.k !== 'k' && `Hoje os pontos são com pedaço de embalagem ${doseu(c.pr)}. Achei uso.`);
J('j_car', 'baralho,carro', (c, x) => c.car && c.a >= 18 && x.P.a > 15 && !x.mora && 'Se eu ganhar, você me leva em casa. Se eu perder, você me leva também, e devagar.');
J('j_af', 'baralho,afilhado', (c, x) => c.af && c.af.id === x.P.id && x.P.a > 8 && 'Eu embaralho igual a você. Caem as mesmas três.');
J('j_fe', 'baralho,feira', (c, x) => { const z = c.fe && c.fe.d.find(q => q.to === x.P.id && q.y < c.y); return z && `Sabe ${z.o} que você me deu? Voltou para a feira. Vi ontem. Estava mais caro.`; });
J('j_qz', 'baralho,prova', (c, x) => { const q = c.qz && c.qz[x.P.id]; return q && `Hoje ninguém me pergunta nada. Ainda estou com aquela prova de ${q[0]} atravessada.`; });
J('j_tt', 'baralho,afilhado,treinador', (c, x) => c.td && c.af && c.af.id === x.P.id && x.P.a > 7 && 'Tempo técnico. Preciso falar com o meu banco. O banco sou eu.');
J('j_jor', 'baralho,signo,planta', (c, x) => c.sg && c.pl && x.casa && x.P.a > 15 && `Hoje ${c.sg} deve evitar jogos e plantas. Está no jornal. Eu trouxe o jornal.`);
J('j_ud', 'baralho,umdia', (c, x) => { const d = c.ud && c.ud.com[x.P.id]; return d && x.P.a > 12 && `Eu lembro de ${d.fd ? 'um' : 'uma'} ${d.dia} em ${d.y}. Você não lembra. Eu também não digo.`; });
Z('z_mr', 'baralho,rotulo', (c, x) => c.pr && c.pr.come && c.pr.st === 'p' && c.pr.k !== 'k' && x.w === 0 && x.P.a > 17 && `${x.P.n} pagou a derrota com ${um(c.pr)}. O rosto na embalagem era o seu. O preço ainda estava colado.`);
Z('z_pl', 'baralho,planta', (c, x) => c.pl && x.casa && x.w === 1 && `Você foi contar para ${c.pl.n}. ${x.P.n} foi junto, para contar direito.`);
Z('z_car', 'baralho,carro', (c, x) => c.car && c.a >= 18 && x.casa && !x.mora && x.w === 1 && x.P.a > 12 && `Você levou ${x.P.n} em casa. ${cap(ele(x.P))} abriu o vidro e anunciou o placar em cada sinal vermelho.`);
Z('z_td', 'baralho,treinador', (c, x) => c.td && c.td.at && c.td.t >= 0 && x.w === 1 && 'Na coletiva, você culpou a arbitragem. Perguntaram de qual jogo.');
Z('z_afsg', 'baralho,afilhado,signo', (c, x) => c.af && c.af.id === x.P.id && c.sg && x.w === 0 && x.P.a > 6 && `${x.P.n} foi conferir no jornal se ${c.sg} ganharia hoje. Não estava escrito. ${cap(ele(x.P))} pediu revanche com base nisso.`);
Z('z_vz', 'baralho,amigos', (c, x) => c.vz && x.casa && x.P.id !== c.vz.id && `${c.vz.n} bateu na parede. Vocês pediram desculpa. ${cap(ele(c.vz))} queria saber quem ganhou.`);

// ==== A FEIRA: o céu do dia (F), e a primeira fala de cada feirante [fala, legenda]
const F = (id, onde, pk, f, g) => T(id, 'f_' + onde, pk, f, g);
F('f_carta', 'prof', 'feira,baralho', c => c.ca && c.ca.y < c.y - 1 && [`${cap(c.ca.n)}, avulso. Peça única. Tem até a mancha original.`.replace('avulso', /^a /.test(c.ca.n) ? 'avulsa' : 'avulso'), c.ca.nova ? `É a carta que falta em casa desde ${c.ca.y}. A mancha é do seu café.` : `É a que falta no baralho da família desde ${c.ca.y}. A mancha é do café de alguém que você conhece por foto.`], 'carta');
F('f_carta2', 'jul', 'feira,baralho', c => c.ca && c.ca.y < c.y - 1 && ['Esse é o baralho do meu irmão. Só tem uma carta, mas é boa.', `É ${c.ca.n}. Em casa, no seu, faltava exatamente uma.`], 'carta');
F('f_rosto', 'prof', 'feira,rotulo', c => c.pr && c.pr.k !== 'k' && c.pr.an >= 25 && [`Figura histórica. Não se sabe o nome. Já faleceu, naturalmente.`, `Na prateleira de cima, ${um(c.pr)} de ${c.pr.y}. No rótulo, você com ${B.anos(c.pr.ag)}.`], 'rosto');
F('f_rosto2', 'vo', 'feira,rotulo', c => c.pr && c.pr.come && c.pr.k !== 'k' && c.pr.an >= 10 && [`O meu falecido só comia d${c.pr.ar === 'a' ? 'esta' : 'este'} aqui. Olha no que deu.`, `É uma embalagem vazia de “${c.pr.n}”, com o seu rosto. O falecido acena.`], 'rosto');
F('f_rosto3', 'ult', 'feira,rotulo', c => c.pr && c.pr.k !== 'k' && c.pr.an >= 25 && [`Esse é o último que existe. Já me ofereceram dinheiro, e era para eu parar de mostrar.`, `Na banca, ${um(c.pr)} “${c.pr.n}”, de ${c.pr.y}. O sol apagou você da boca para baixo.`], 'rosto');
F('f_sg', 'ult', 'feira,signo', c => c.sg && [`Você é de ${c.sg}? Que sorte. É o último signo que eu atendo hoje.`]);
F('f_sg2', 'vo', 'feira,signo', c => c.sg && [`${c.sg}, não é? O meu falecido também era. Ainda é, né, bem?`, 'O falecido confirma com a cabeça.']);
F('f_sg3', 'jul', 'feira,signo', c => c.sg && c.a >= 12 && [`O meu irmão é de ${c.sg}. Por isso eu estou vendendo tudo.`]);
F('f_pl', 'vo', 'feira,planta', c => c.pl && c.a >= 14 && ['O meu falecido também conversava com planta. Agora só conversa com elas.', 'Ela viu a terra embaixo da sua unha.']);
F('f_car', 'casal', 'feira,carro', c => c.car && !c.moto && c.a >= 18 && ['“Fala que o carro lá fora está com o farol aceso.” “Fala você.” “Eu falei ontem.”', 'O carro é o seu.']);
F('f_casal', 'casal', 'feira,planta,signo', c => c.pl && c.pl.an > 2 && c.sg && c.a >= 12 && [`“Quem é de ${c.sg} mata qualquer planta.” “A que tem em casa está viva faz ${B.anos(c.pl.an)}.” “Então nasceu em outro dia.”`, 'Você nunca tinha falado da planta.']);
F('f_racao', 'cao', 'feira,rotulo', c => c.pr && c.pr.i === 'racao' && ['O cachorro olha o seu rosto, vai atrás da banca e volta com um saco de ração vazio. É você no saco.', 'O homem do jornal não quis comentar.']);
F('f_seis', 'cao', 'feira,baralho', c => c.bj && ['O cachorro põe a pata em cima de um baralho e encara você. O homem baixa o jornal: “Ele está pedindo seis.”', 'O jornal sobe de novo.']);
F('f_afil', 'jul', 'feira,afilhado', c => c.af && c.af.a > 5 && c.af.a < 14 && c.a >= 18 && [`${c.af.g === 'f' ? 'A sua afilhada' : 'O seu afilhado'} esteve aqui e pagou metade. ${cap(ele(c.af))} chora muito bem.`]);
F('f_cad', 'prof', 'feira,treinador', c => c.td && c.td.au && ['Caderno de um auxiliar técnico atormentado. Peça de estudo.', `É a letra de ${c.td.au}, que trabalha com você. Os tormentos são seus.`]);
F('f_vaga', 'ceu', 'feira,carro,treinador', c => c.car && c.td && c.a >= 18 && 'O homem do estacionamento só libera a vaga se você disser o time titular. Você disse. Ele riscou dois.');
F('f_vento', 'ceu', 'feira,carro,planta', c => c.car && !c.moto && c.pl && c.a >= 18 && `${cap(c.pl.n)} veio junto e ficou no carro, com a janela aberta. Três pessoas já perguntaram o preço.`);
F('f_am', 'ceu', 'feira,amigos', c => c.am && c.a >= 16 && `${c.am.n} veio para segurar os seus gastos. Já está com duas sacolas.`);
F('f_vz', 'ceu', 'feira,amigos,planta', c => c.vz && c.pl && c.a >= 16 && `Na entrada, ${c.vz.n} vende mudas. São bem parecidas com ${c.pl.n}. ${cap(ele(c.vz))} cumprimentou você depressa.`);

// ==== O TREINO: o que o auxiliar (X) anotou
const N = (id, pk, f) => T(id, 'treino', pk, f);
N('n_sg', 'treinador,signo', c => c.sg && `${c.td.au} escreveu o seu signo ao lado da escalação e puxou uma seta: “explica”.`);
N('n_pl', 'treinador,planta', c => c.pl && `${c.td.au} anotou: “Conversa mais com ${c.pl.n} do que com ${fem(c, 'o', 'a')} ponta-esquerda.”`);
N('n_bj', 'treinador,baralho', c => c.bj && `${c.td.au} anotou que, no meio da explicação, você bateu na mesa e gritou “seis”.`);
N('n_mr', 'treinador,rotulo', c => c.pr && c.pr.k !== 'k' && `${c.td.au} desenhou o esquema no verso de um rótulo “${c.pr.n}”. Contra a luz, o seu rosto joga de volante.`);
N('n_car', 'treinador,carro', c => c.car && `${c.td.au} anotou a placa do seu carro. Não disse para quê.`);
N('n_afsg', 'treinador,afilhado,signo', c => c.af && c.sg && c.af.a > 6 && `${c.td.au} anotou que ${c.af.n}, da arquibancada, pediu a mesma substituição que você, antes. Embaixo: “Ver signo.”`);
N('n_terra', 'treinador,planta,carro', c => c.pl && c.car && c.a >= 18 && `${c.td.au} anotou: “Chegou com terra no banco do carro e chamou ${fem(c, 'o', 'a')} lateral de ${c.pl.s}.”`);

// ==== A PLANTA: a frase embaixo da janela
const P = (id, pk, f) => T(id, 'planta', pk, f);
P('p_carta', 'planta,baralho', c => c.ca && 'Tem uma carta enfiada na terra. Não é a que falta no seu baralho. É de outro.');
P('p_sg', 'planta,signo', c => c.sg && `Você leu em voz alta o horóscopo de ${c.sg}: “cuidado com as suas raízes”. Caiu uma folha.`);
P('p_af', 'planta,afilhado', c => c.af && c.af.a > 5 && c.af.a < 15 && `Espetado na terra, um palito com um bilhete de ${c.af.n}: “Já reguei. Se morrer, não fui eu.”`);
P('p_td', 'planta,treinador', c => c.td && c.td.at && `Quando percebeu, você estava explicando a linha de impedimento para a planta. Foi quem melhor entendeu esta semana.`);
P('p_car', 'planta,carro', c => c.car && c.pl.mv && c.y - c.pl.mv > 0 && c.y - c.pl.mv < 9 && `Continua pendendo para a direita, desde aquela curva da mudança.`);
P('p_vz', 'planta,amigos', c => c.vz && `Na janela da frente, ${c.vz.n} também está regando. Vocês se cumprimentaram com os regadores.`);

// ==== O SEU SIGNO: uma nota no fim da página
const G = (id, pk, f) => T(id, 'signo', pk, f);
G('g_pl', 'signo,planta', c => c.pl && `O signo ${de(c.pl.n)} não consta. Pela teimosia, é o seu.`);
G('g_bj', 'signo,baralho', c => c.bj && c.bj.sg && `${c.bj.n}, do truco, é de ${c.bj.sg}. Não explica nada, mas ${ele(c.bj)} usa como desculpa.`);
G('g_car', 'signo,carro', c => c.car && c.carsg && c.a >= 18 && `Pela data de fabricação, o seu carro é de ${c.carsg}. Explica as subidas.`);
G('g_mr', 'signo,rotulo', c => c.pr && c.pr.k !== 'k' && `O melhor lote de “${c.pr.n}” saiu num dia de ${c.sg}. O pior também.`);
G('g_td', 'signo,treinador', c => c.td && c.td.at && `Quem é de ${c.sg} costuma mexer no time no intervalo. Quem é dos outros onze também.`);

// ==== A ESTRADA (só com o pacote do carro): uma frase no fim da viagem
const V = (id, pk, f) => T(id, 'viagem', pk, f);
V('v_bj', 'carro,baralho', c => c.bj && 'Jogaram truco em cima do capô, num posto. Uma carta voou. Apareceu trinta quilômetros depois, presa no limpador.');
V('v_pl', 'carro,planta', c => c.pl && `Na volta, ${c.pl.n} estava do mesmo jeito. Você esperava um pouco mais de saudade.`);
V('v_mr', 'carro,rotulo', c => c.pr && c.pr.k === 'f' && c.pr.st === 'p' && `Num posto no meio do nada, vendiam “${c.pr.n}”, com o seu rosto. A moça do caixa olhou os dois e só reconheceu a embalagem.`);
V('v_sg', 'carro,signo', c => c.sg && `O rádio só pegava uma estação, e ela só falava de ${c.sg}. Falou bem até a divisa.`);
V('v_td', 'carro,treinador', c => c.td && c.td.t >= 0 && c.a >= 18 && `No pedágio, a moça reconheceu você. Levantou a cancela, os braços e uma dúvida sobre ${fem(c, 'o', 'a')} lateral.`);

// ==== O CADERNO DO AFILHADO: [com menos de 13, com 13 ou mais]. %O, %D e %E quem apadrinha (O dindo, o dindo, do dindo), %M quem cria
X.AF = {
  cs_bj: ['baralho', '%O me ensinou truco. A primeira regra é não contar para %M.', '%O blefa sempre do mesmo jeito. Não vou escrever qual, porque eu ganho com isso.'],
  cs_pl: ['planta', 'A planta %E tem nome e eu tenho que dar oi. Dei oi. Ela não deu.', 'Cuidei da planta %E por uma semana. Mandei foto todo dia. No sexto dia, mandei a foto do segundo.'],
  cs_fe: ['feira', 'Fui à feira com %D. Lá vendem coisa quebrada e ninguém pede desculpa.', 'Fui à feira com %D. Compramos uma coisa que nenhum dos dois sabe o que é. Está na minha estante.'],
  cs_mr: ['rotulo', 'O rosto %E está no supermercado. Virei todos para a frente. A moça virou de volta.', 'Achei %D em promoção, leve três e pague dois. Levei três.'],
  cs_car: ['carro', 'O carro %E faz um barulho. %O disse que é normal. O homem da oficina disse outra palavra.', '%O foi me buscar na festa. Pedi para parar longe. Parou longe e buzinou.'],
  cs_td: ['treinador', '%O grita com onze pessoas e depois leva todo mundo para lanchar.', 'Pedi para entrar no segundo tempo. %O disse que eu não sou do time. Detalhe.'],
  cs_sg: ['signo', 'Li no jornal o signo %E. Dizia para gastar com quem ama. Mostrei. Ganhei um picolé.', 'Li o horóscopo %E no lugar do meu. Deu certo do mesmo jeito.'],
  cs_bp: ['baralho,planta', 'Perdi no truco porque a planta viu a minha carta. %O falou que ela não joga. Eu vi ela mexer.', 'Ganhei %E no truco. %O olhou para a planta como se ela tivesse contado.']
};
E.push(...Object.keys(X.AF).map(k => [k, 'caderno', 'afilhado,' + X.AF[k][0], null]));

// ==== A PROVA SOBRE VOCÊ: { grupo, pergunta, certa, inventadas }
const Q = (id, pk, f) => T(id, 'prova', pk, f);
Q('q_mr', 'prova,rotulo', (c, N) => c.pr && c.pr.k !== 'k' && { g: 'negocio', t: `Que nome ${N} pôs ${c.pr.ar === 'a' ? 'na própria' : 'no próprio'} ${c.pr.w}?`, c: `“${c.pr.n}”`, f: ['“Quase Igual”', '“O Legítimo, Agora Sim”', '“Pode Confiar”', '“Receita do Vizinho”'], a: c.pr.ag });
Q('q_ros', 'prova,rotulo', (c, N) => c.pr && c.pr.k !== 'k' && { g: 'solto', t: `Onde o rosto de ${N} já foi parar?`, c: `Numa embalagem de ${c.pr.w}`, f: ['Num selo dos Correios', 'Num cartaz de cachorro perdido', 'Numa nota de dois', 'Num vitral da igreja'], a: c.pr.ag });
Q('q_car', 'prova,carro', (c, N) => c.car && c.car.nm && { g: 'solto', t: `Como se chama o carro de ${N}?`, c: c.car.nm, f: ['Trovoada', 'Dona Neide', 'Batatinha', 'Doutor'], a: c.car.ag });
Q('q_def', 'prova,carro', (c, N) => c.car && c.car.df && { g: 'solto', t: `O que o carro de ${N} tem de diferente?`, c: c.car.df, f: c.car.dfs, a: c.car.ag });
Q('q_sg', 'prova,signo', (c, N) => c.sg && { g: 'signo', t: `Qual é o signo de ${N}?`, c: c.sg, f: c.sgs, a: 0 });
Q('q_pl', 'prova,planta', (c, N) => c.pl && c.pl.ap && { g: 'solto', t: `Como se chama a planta de ${N}?`, c: c.pl.n, f: ['Rosângela', 'Folhinha', 'Seu Antenor', 'Maria Clara', 'Verdinha'], a: c.pl.y - c.y + c.a });
Q('q_ca', 'prova,baralho', (c, N) => c.ca && { g: 'solto', t: `Que carta falta no baralho da casa de ${N}?`, c: cap(c.ca.n), f: c.ca.fs, a: c.ca.y - c.y + c.a });
Q('q_tic', 'prova,baralho', (c, N) => c.bj && c.tic && { g: 'solto', t: `O que ${N} faz quando está blefando no truco?`, c: cap(c.tic), f: c.tics, a: c.a - 1 });
Q('q_fr', 'prova,treinador', (c, N) => c.td && c.td.fr && { g: 'solto', t: `O que ${N} disse no vestiário em ${c.td.fr[0]}?`, c: `“${c.td.fr[1]}”`, f: c.td.fs, a: c.td.fr[0] - c.y + c.a });
Q('q_cons', 'prova,afilhado', (c, N) => c.af && c.af.fr && { g: 'solto', t: `Que conselho ${N} deu a ${c.af.n}?`, c: `“${c.af.fr[1]}”`, f: ['“Nunca empreste a escada.”', '“Fale menos e almoce mais.”', '“Leve um casaco e uma testemunha.”', '“Na dúvida, diga que é alergia.”'], a: c.af.fr[0] - c.y + c.a });
Q('q_cinto', 'prova,carro,planta', (c, N) => c.usou('mud') && c.pl && { g: 'solto', t: `Na mudança de ${N}, quem foi no banco da frente, de cinto?`, c: `A planta`, f: ['O micro-ondas', 'A televisão', 'Um saco de arroz', 'O bolo'], a: c.usou('mud') - c.y + c.a });

// ==== VIVER UM DIA: momentos novos. Os colchetes $x são trocados pelo retrato tirado no dia (c.dia.cz), para o dia antigo não mudar
X.UD = [
  ['cs_vaso', 'umdia,planta', '34', 'sal', '', { nt: 'enterro' }, c => c.pl && { v: c.pl.n }, '$V só cresce para o lado da janela. Se você virar o vaso, vai passar o mês desentortando.', [['Virar o vaso', 'Virou. Agora está de frente para a televisão.', '', 'a planta virada para a televisão'], ['Deixar', 'Cada um olha para onde quer.']]],
  ['cs_monte', 'umdia,baralho', '67', 'coz', 'par|cria|fj|ir', { nt: 'enterro' }, c => c.bjf && {}, 'Na mesa da cozinha, {p} conta o baralho pela terceira vez. Falta uma. {Ele} olha para você.', [['Levantar da cadeira', 'Estava embaixo de você. Era o sete de ouros. {Ele} não disse nada, com muita força.', '', 'o sete de ouros embaixo da cadeira'], ['Olhar para {ele}', 'Ficaram se olhando. Caiu uma carta da manga {dele}.', '', 'a carta que caiu da manga {dele}']]],
  ['cs_musica', 'umdia,carro', '6', 'rua', '', { a: [18, 99], nt: 'enterro' }, c => c.car && !c.moto && {}, 'Você já estacionou na porta de casa. A música do rádio ainda não acabou.', [['Esperar acabar', 'Acabou. Emendou outra boa.', '', 'a música que acabou na porta de casa'], ['Desligar', 'Ela continuou na sua cabeça o resto do dia, sem o refrão.']]],
  ['cs_sinal', 'umdia,carro,planta', '45', 'rua', '', { a: [18, 99], nt: 'enterro' }, c => c.car && !c.moto && c.pl && { v: c.pl.n }, 'Você foi comprar terra, e $v foi junto, no banco da frente. No sinal, uma criança do carro ao lado acena. Para o vaso.', [['Acenar com uma folha', 'A criança avisou o carro inteiro. Acenaram quatro pessoas e um cachorro.', '', 'a folha que acenou no sinal'], ['Acenar você', 'Não era com você.']]],
  ['cs_audio', 'umdia,afilhado', '56', 'tel', '', { a: [30, 99], nt: 'enterro' }, c => c.af && c.af.a > 12 && c.af.a < 40 && { v: c.af.n }, 'Um áudio de $v: quatro minutos e doze. Começa com “então”.', [['Ouvir tudo', 'Quatro minutos de ônibus freando. No fim: “era só isso”. Você ouviu de novo.', '', 'quatro minutos de ônibus no áudio de $v'], ['Responder “aham”', 'Apareceu “digitando”. Sumiu. Veio outro áudio, de seis.']]],
  ['cs_marca', 'umdia,rotulo', '67', 'coz', 'par|cria|fj', { a: [14, 99], nt: 'enterro' }, c => c.pr && c.pr.come && c.pr.k !== 'k' && { w: c.pr.w, v: um(c.pr), t: c.pr.ar }, 'No fundo do armário tem $v do concorrente, pela metade. Alguém desta casa anda comprando.', [['Perguntar', '{P} olhou para o teto. "Estava em promoção."', '', '$(o|a) $w do concorrente no fundo do armário'], ['Provar', 'É melhor. Você guardou no mesmo lugar, com o rótulo para trás.', '', 'uma colherada do concorrente']]],
  ['cs_radio', 'umdia,signo', '2', 'coz', '', { nt: 'enterro' }, c => c.sg && { v: c.sg }, 'O rádio da cozinha avisa que hoje $V deve evitar escadas, decisões e leite.', [['Tomar o leite', 'Nada aconteceu. O rádio passou para o signo seguinte sem pedir desculpa.', '', 'o leite que o rádio proibiu'], ['Café puro, então', 'Estava sem açúcar. Disso o rádio não avisou.']]],
  ['cs_giz', 'umdia,treinador', '456', 'rua', '', { a: [18, 99], nt: 'enterro' }, c => c.td && { t: c.td.f ? 'a' : 'o' }, 'Um menino na calçada reconhece você. Quer saber por que você tirou $(o|a) camisa nove.', [['Explicar com giz', 'Você desenhou o esquema no chão. Ele apagou $(um jogador|uma jogadora) com o pé. Melhorou.', '', 'o esquema de giz na calçada'], ['"Cansaço"', '"De quem?"', '', 'a pergunta do menino na calçada']]],
  ['cs_pacien', 'umdia,baralho,planta', '7', 'sal', 'par|cria|fj|ir', { nt: 'enterro' }, c => c.pl && c.bjf && { v: c.pl.n }, '{P} joga paciência na sala e mostra cada carta para $v antes de baixar.', [['Só olhar', '{Ele} travou no rei de paus. Virou o vaso um pouco, para pensarem melhor.', '', 'a paciência que {p} jogou com a planta'], ['Dar um palpite', '"Já me avisaram."']]]
];
E.push(...X.UD.map(u => [u[0], 'umdia', u[1], null]));

// ==== DO OUTRO LADO: [voz, fato, pacotes, texto]. %1 é o detalhe, {o|a} você, [o|a] quem conta
X.OL = [
  ['mae', 'truco', 'baralho', 'Todo mundo achava que eu não sabia jogar truco. Um dia passei atrás de você com o café, vi a carta e fiz que não com a cabeça. Você fugiu da mão. Fez bem.'],
  ['mae', 'planta', 'planta', 'Você viajou, e eu fiquei com a planta. Conversei com ela também. Ela já sabia de bastante coisa.'],
  ['mae', 'rotulo', 'rotulo', 'Vi você na prateleira do mercado. Limpei o seu rosto com a manga. A moça perguntou se eu ia levar. Levei os que estavam sujos.'],
  ['pai', 'carro', 'carro', 'Você estacionou na frente de casa. Fiquei atrás da cortina até ver as duas rodas no lugar. Quando você entrou, eu estava lendo o jornal. De cabeça para baixo.'],
  ['pai', 'planta', 'planta', 'O seu vaso não tinha furo. Furei de madrugada, com a furadeira. A planta melhorou, e você contou para todo mundo que tinha mão boa.'],
  ['avo', 'truco', 'baralho', 'Você gritou “truco” e eu vi na hora que era mentira. Fugi. Eu estava com a maior carta do baralho na mão. Guardei no bolso do casaco e deve estar lá até hoje.'],
  ['irmao', 'carro', 'carro', '#18-90§Aquele amassado no seu carro fui eu. De leve. Duas vezes. Você ficou um ano sem falar com o poste.'],
  ['irmao', 'rotulo', 'rotulo', '#13-95§O seu rosto apareceu no supermercado. Comprei um. Devolvi. Comprei de novo. Não consta em lugar nenhum e não era para constar aqui.'],
  ['irmao', 'mudcar', 'carro,planta', '#12-95§Na sua mudança, a planta foi no banco da frente, de cinto. Eu fui no ônibus, com uma luminária. Não falei nada. Estou falando agora.'],
  ['amigo', 'truco', 'baralho', '#14-99§Eu tinha uma carta no sapato, para emergência. A vida toda, nunca usei. Tá, usei duas vezes. Por noite.'],
  ['amigo', 'treino', 'treinador', '#12-99§Eu falava para todo mundo que a escalação era minha. Você perguntava “o que você acha?” e eu dizia. Aí você fazia o contrário. Mas perguntava.'],
  ['par', 'planta', 'planta', 'Você dava bom-dia para a planta antes de dar para mim. Eu contei. Um dia acordei mais cedo e fiquei do lado do vaso.'],
  ['par', 'carro', 'carro', '#18-99§Nas viagens eu fingia que dormia. Era para você cantar.'],
  ['par', 'truco', 'baralho', 'Você faz uma coisa quando blefa. Eu nunca contei qual. Nunca mais lavei a louça de domingo.'],
  ['par', 'cacoete', 'baralho,afilhado', '%1 blefa igualzinho a você. Da pia, eu via os dois e sabia as duas mãos. Fiquei quiet[o|a]. Era bonito.'],
  ['par', 'umdia', 'umdia', '#18-99§Daquele dia comum você guardou uma coisa: %1. Eu guardei outra: você só com uma meia, procurando a outra meia.'],
  ['ex', 'carro', 'carro', '#17-99§Vi o seu carro parado no sinal e me abaixei no banco. Quem estava comigo perguntou o que tinha no chão. Eu disse que uma moeda. Tive que achar uma moeda.'],
  ['ex', 'rotulo', 'rotulo', '#17-99§Encontrei o seu rosto numa prateleira, com trinta por cento de desconto. Achei justo. Levei dois.'],
  ['filho', 'rotulo', 'rotulo', '#5-14§A embalagem do meu lanche tinha o seu rosto. Eu comia olhando para você, de segunda a sexta. Você não piscava.'],
  ['filho', 'truco', 'baralho', '#6-60§Eu ficava embaixo da mesa quando vocês jogavam truco. De lá dava para ver os pés. O seu pé direito sabia de tudo.'],
  ['rival', 'rotulo', 'rotulo', 'Dia %D. {O inimigo|A inimiga} agora tem o rosto à venda. Comprei onze e joguei fora. Soube depois que as vendas subiram.'],
  ['rival', 'treino', 'treinador', 'Dia %D. Fui ao estádio para vaiar. Saiu o gol e eu me levantei. Foi câimbra.'],
  ['cao', 'planta', 'planta', 'Tinha uma planta na janela. Você falava com ela com a minha voz. Aquela voz é minha. Fiz um pouco de xixi no vaso.'],
  ['cao', 'carro', 'carro', 'Janela aberta. O mundo inteiro passou pelo meu nariz em vinte minutos. Depois era o veterinário.'],
  ['cao', 'truco', 'baralho', 'Quatro pessoas batiam na mesa e gritavam. Gritei junto. Só eu fui para a área de serviço.'],
  ['gato', 'planta', 'planta', 'Comi uma ponta de folha por dia. Você trocou a terra, trocou o vaso e chamou uma pessoa. Eu assisti a tudo do sofá.'],
  ['gato', 'carta', 'baralho', 'Vocês passaram a tarde procurando %1. Está embaixo do sofá, junto com as tampinhas. Procuraram mal.'],
  // da 17: quem diz a idade e o detalhe é CZ.fato, em costura17.js
  ['mae', 'or7', 'orelhao', 'Eu vi da janela você no telefone da rua. Falava baixo e fazia que sim com a cabeça. Em casa, você disse que era engano. Ninguém faz que sim para um engano.'],
  ['cao', 'or7', 'orelhao', 'O telefone da rua tocou, e eu ouvi antes de todo mundo. A voz de dentro tinha o seu cheiro.'],
  ['par', 'nn7', 'sac', '#18-99§Você passava a tarde esperando %1 atender. Eu ficava na cozinha, dançando a música de espera com o pano de prato. Não contei porque você estava com ódio.'],
  ['filho', 'nn7', 'sac', '#4-60§Aprendi a esperar vendo você no telefone com %1. Aprendi também três palavras.'],
  ['pai', 'oh7', 'foto', 'Na foto da família eu fechava o olho de propósito. Assim vocês sempre queriam tirar mais uma.'],
  ['gato', 'oh7', 'foto', 'Vocês passavam dez minutos se arrumando no sofá. Eu entrava no último segundo, com o rabo. É a única parte boa da foto.'],
  ['amigo', 'tk7', 'mesa', '#18-99§Você me pôs na mesa perto do banheiro. Conheci a festa inteira. Todo mundo passa por ali uma hora.'],
  ['rival', 'tk7', 'mesa', '#18-99§Na sua festa você me deu um lugar ótimo. Passei a noite procurando o defeito. Era isso que você queria, não era?'],
  ['irmao', 'im7', 'irmaos', 'O nosso tratado eu cumpri sempre: %1. Teve um sábado que não. Você estava de costas.'],
  ['avo', 'vt7', 'nota', 'Sabe aquela nota de vinte no bolso do casaco? Fui eu. Eu passava, punha e saía. Casaco de neto tem que ter alguma coisa no bolso.']
];
{ const L = B.sys.outroladoTxt; for (const [r, k, pk, t] of X.OL) { E.push([`o_${r}_${k}`, 'outrolado', 'outrolado,' + pk, null]); if (L && L[r] && L[r].m) { const m = L[r].m; m[k] = (m[k] || []).concat(t); } } }

// ==== A PRELEÇÃO: a frase que você disse a quem apadrinha, no vestiário
E.push(['s_frase', 'vestiario', 'treinador,afilhado', c => c.af && c.af.fr && c.af.fr[1].length > 5 && { f: c.af.fr[1], s: `a mesma que você disse a ${c.af.n} em ${c.af.fr[0]}` }]);
})();
