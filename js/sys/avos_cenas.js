/* BoboLife — Velhice com assunto: cenas de um capítulo só (netos, bisnetos, corpo, rua, casa). CARREGAR DEPOIS de avos.js e avos_fios.js */
'use strict';
(function () {
const B = window.B, VH = B && B.sys && B.sys.avos;
if (!VH) return;
const { P, R$, S, ok, one, N, ele, Ele, dele, oa, seu, rot, Rot, vo, netos, L, lista, fp } = VH.h;
const { marca } = VH, cena = VH.cena, o = () => B.o(), g = (m, f) => B.g(m, f), gp = B.gp;
const mem = (t, i, id) => B.memory(t, i, id);
const amigo = (a = 0) => one(B.friends().filter(p => p.age >= a && !p.away && (!B.perto || B.perto(p))));

// ======================================================================
// NETOS E BISNETOS
// ======================================================================
cena({ id: 'vh_greve', min: 58, max: 84, w: 1.7, rei: 1, cond: () => netos(1, 10).length > 0 && B.kids().some(k => k.age >= 20), icon: '🪧', dx: 'Greve de cuidar de neto', title: 'Greve', setup: () => { const n = one(netos(1, 10)); return { n, k: B.npc(n.parentId) || one(B.kids()) }; },
  text: (G, c) => `Terceiro sábado seguido. ${N(c.k)} parou o carro, entregou ${N(c.n)}, uma mochila e uma lista, e disse "volto já" com o motor ligado. Você ama ${N(c.n)}. Você também tinha ingresso.`,
  choices: [
    { t: 'Decretar greve, com cartaz na porta', fx: (G, c) => { B.bond(c.k, -2); S('hap', 7); return ok(`As reivindicações: aviso de 48 horas, um domingo livre por mês e a volta do pudim. ${N(c.k)} negociou na calçada por uma hora. ${N(c.n)} ficou do seu lado, segurando o cartaz.`); } },
    { t: (G, c) => `Levar ${N(c.n)} junto, com o ingresso`, fx: (G, c) => { B.bond(c.n, 11); S('hap', 9); return ok(`Era uma peça de três horas, sem intervalo. ${N(c.n)} dormiu, acordou, bateu palma na hora errada e foi a melhor crítica: "Tinha um homem muito triste e um sofá bom."`); } },
    { t: 'Ficar, e cobrar em visita', fx: (G, c) => { B.bond(c.k, 7); B.bond(c.n, 5); S('hap', 5); return ok(`Você abriu uma conta no caderno: cada sábado vale um almoço com ${N(c.k)}, sem celular. ${B.gp(c.k, 'Ele', 'Ela')} está devendo onze. Já começou a pagar.`); } }
  ] });
cena({ id: 'vh_cumplice', min: 55, max: 95, w: 1.7, rei: 1, cond: () => netos(7, 14).length > 0, icon: '🤐', dx: 'O abajur quebrado', title: 'Cumplicidade', setup: () => ({ n: one(netos(7, 14)) }),
  text: (G, c) => `${Rot(c.n)} quebrou o abajur que os pais trouxeram da lua de mel. Escondeu os cacos na sua bolsa e está olhando para você. Os pais chegam em dez minutos.`,
  choices: [
    { t: 'Assumir a culpa', fx: (G, c) => { B.bond(c.n, 13); S('hap', 4); c.n.vhd = 1; return ok(`Você levou a bronca de cabeça baixa. ${N(c.n)} não aguentou até a sobremesa e contou tudo, chorando. Os pais, então, confessaram que odiavam o abajur.`); } },
    { t: (G, c) => `Ficar do lado enquanto ${ele(c.n)} conta`, fx: (G, c) => { B.bond(c.n, 9); S('karma', 2); S('hap', 4); return ok(`${N(c.n)} contou, segurando a barra da sua blusa. Levou quatro segundos. "Foi mais rápido do que esconder", concluiu.`); } },
    { t: 'Colar o abajur em dez minutos', fx: (G, c) => { const b = L(0.5); B.bond(c.n, 11); S('hap', 6); return b ? ok(`Ficou perfeito. Está na sala até hoje, sempre com o mesmo lado virado para a parede. Só ${B.gpar(c.n, 'vocês dois', 'vocês duas')} sabem por quê.`) : `Ficou com três dedos de cola e a cúpula torta. Os pais entraram, olharam o abajur, olharam ${B.gpar(c.n, 'vocês dois', 'vocês duas')} e resolveram achar que sempre foi assim.`; } }
  ] });
cena({ id: 'vh_diaavos', min: 50, max: 92, w: 1.6, cond: () => netos(6, 11).length > 0, icon: '🏫', dx: 'Levaram você para a escola', title: 'Dia de levar alguém antigo', setup: () => ({ n: one(netos(6, 11)) }),
  text: (G, c) => `A escola de ${N(c.n)} pediu para cada criança levar um avô ou uma avó que contasse "como era antigamente". Antes de você, um avô contou que foi piloto. A turma inteira olha para você.`,
  choices: [
    { t: 'Contar do seu trabalho, sem enfeitar', cond: G => (G.jobsHad || []).length > 0, fx: (G, c) => { B.bond(c.n, 9); S('hap', 7); return ok(`Você contou do despertador, do ônibus e da hora de ir embora. Uma menina levantou a mão: "E ninguém fugia?" Foi a pergunta que você nunca fez em toda a carreira.`); } },
    { t: 'Levar um celular de botão', fx: (G, c) => { B.bond(c.n, 11); S('hap', 8); return ok(`Fizeram fila para apertar. Um menino ligou para a mãe, sem chip nenhum, e conversou por cinco minutos. "Ela mandou eu ir almoçar", avisou.`); } },
    { t: 'Ensinar um palavrão que saiu de moda', fx: (G, c) => { B.bond(c.n, 14); S('hap', 8); return `A professora fingiu que não ouviu. No recreio, trezentas crianças gritavam uma palavra que ninguém dizia havia sessenta anos. Você salvou uma coisa da extinção.`; } }
  ] });
cena({ id: 'vh_arvorecasa', min: 58, max: 80, w: 1.6, fis: 1, cond: () => netos(5, 11).length > 0, icon: '🛖', title: 'Casa na árvore', setup: () => ({ n: one(netos(5, 11)) }),
  text: (G, c) => `Você e ${N(c.n)} passaram três domingos construindo uma casa na árvore. Ficou pronta. Tem porta, cortina e uma placa: "SÓ SOBE QUEM CONSTRUIU." ${N(c.n)} já subiu e está segurando a porta para você.`,
  choices: [
    { t: 'Subir', fx: (G, c) => { const b = L(0.5 + G.me.hea / 250); B.bond(c.n, 14); S('hap', 10); if (!b) S('hea', -2); return b ? ok(`Você subiu, degrau por degrau, e coube, dobrad${o()} em quatro. A vista era a sua própria casa. De cima ela parece de outra pessoa, de alguém com sorte.`) : ok(`Subir foi fácil. Para descer, vieram ${gp(c.n, 'o neto', 'a neta')}, o vizinho, uma escada e uma almofada. Você saiu com um ralado no joelho, que mostrou para todo mundo.`); } },
    { t: 'Montar um elevador de balde', fx: (G, c) => { B.bond(c.n, 12); S('hap', 9); B.skill('marcenaria', 3); return ok(`O balde sobe com suco e desce com bilhetes. O primeiro dizia: "Senhor${g('', 'a')} do térreo, tem bolo?" Tinha.`); } },
    { t: 'Mudar a placa', fx: (G, c) => { B.bond(c.n, 10); S('hap', 8); return ok(`Agora diz: "SÓ SOBE QUEM CONSTRUIU, E ${B.cap(vo()).toUpperCase()} MANDA DE BAIXO." Você pôs uma cadeira embaixo da árvore e governa dali.`); } }
  ] });
cena({ id: 'vh_dezoito', min: 58, max: 98, w: 1.8, rei: 1, cond: () => netos(18, 20).length > 0, icon: '🕯️', dx: (G, c) => `A pergunta de ${N(c.n)}`, title: 'Pergunta de gente grande', setup: () => ({ n: one(netos(18, 20)) }),
  text: (G, c) => `${Rot(c.n)} fez ${c.n.age} anos e ficou para ajudar a lavar a louça. Esperou a torneira abrir e perguntou, de costas: "Qual foi a maior besteira que você já fez?"`,
  choices: [
    { t: 'Contar a maior', fx: (G, c) => { B.bond(c.n, 15); S('hap', 8); mem(`Contou a ${N(c.n)} a maior besteira da sua vida`, '🫧', c.n.id); return ok(`Você contou inteira, com nome e data. ${N(c.n)} lavou o mesmo prato durante a história toda. No fim disse: "Então dá para sobreviver a isso." Dá.`); } },
    { t: 'Contar a segunda maior', fx: (G, c) => { B.bond(c.n, 9); S('hap', 6); return ok(`${N(c.n)} riu muito, enxugou o último copo e disse: "Essa é a segunda, né?" Você devia ter ${gp(c.n, 'um neto menos esperto', 'uma neta menos esperta')}.`); } },
    { t: '"Conta a sua primeiro"', fx: (G, c) => { B.bond(c.n, 13); S('hap', 6); S('karma', 2); return ok(`${N(c.n)} estava esperando por isso desde o almoço. Contou. Não era pequena. Vocês secaram a louça toda e guardaram nos lugares errados, conversando.`); } }
  ] });
cena({ id: 'vh_apresenta', min: 60, max: 98, w: 1.7, rei: 1, cond: () => netos(19, 30).some(n => (n.bond ?? 50) >= 45), icon: '🍰', dx: (G, c) => `${N(c.n)} apresentou Rafa`, title: 'Antes dos pais', setup: () => ({ n: one(netos(19, 30).filter(n => (n.bond ?? 50) >= 45)) }),
  text: (G, c) => `${N(c.n)} apareceu com Rafa. "Queria que você conhecesse antes dos meus pais." Rafa está de sapato novo, segurando um bolo com as duas mãos, e já pediu desculpa duas vezes por nada.`,
  choices: [
    { t: 'Fazer todas as perguntas indiscretas', fx: (G, c) => { B.bond(c.n, 9); S('hap', 8); return ok(`Em vinte minutos você sabia o signo, a alergia e o tamanho do sapato de Rafa. ${N(c.n)} queria sumir. Rafa pediu para voltar no domingo.`); } },
    { t: 'Contar os podres da família', fx: (G, c) => { B.bond(c.n, 11); S('hap', 8); return ok(`Você abriu o álbum e foi apontando: "Esse deve dinheiro, essa não fala com esse, esse canta." No almoço com os pais, Rafa já sabia onde não sentar.`); } },
    { t: 'Dar uma tarefa: descascar batata', fx: (G, c) => { B.bond(c.n, 12); S('hap', 7); return ok(`Rafa descascou oito batatas em silêncio e, na nona, contou como conheceu ${N(c.n)}. As mãos ocupadas soltam a língua. Você aprendeu isso com a sua avó e agora ${N(c.n)} também sabe.`); } }
  ] });
cena({ id: 'vh_irmaos', min: 62, max: 98, w: 1.5, rei: 1, cond: () => netos(14, 45).length >= 2, icon: '🧹', dx: (G, c) => `${N(c.n)} e ${N(c.m)} sem se falar`, title: 'Quem fica de frente para quem', setup: () => { const v = B.shuffle(netos(14, 45)); return { n: v[0], m: v[1] }; },
  text: (G, c) => `${N(c.n)} e ${N(c.m)} não se falam há sete meses. Na família, cada um tem uma versão e um advogado. O almoço é na sua casa, e a mesa é uma só.`,
  choices: [
    { t: (G, c) => `Trancar ${B.gpar2(c.n, c.m, 'os dois', 'as duas')} na cozinha com a louça`, fx: (G, c) => { const b = L(0.65); B.bond(c.n, b ? 6 : -2); B.bond(c.m, b ? 6 : -2); S('hap', b ? 9 : 3); return b ? ok(`Primeiro, silêncio. Depois, um copo quebrado. Depois, uma risada. Quando você abriu a porta, a louça estava suja, e ${N(c.n)} e ${N(c.m)} falavam mal de você.`) : `Lavaram, enxugaram e guardaram tudo sem trocar uma palavra. Nunca a sua cozinha ficou tão limpa por um motivo tão triste.`; } },
    { t: 'Pedir a cada um a versão do outro', fx: (G, c) => { B.bond(c.n, 6); B.bond(c.m, 6); S('hap', 8); S('karma', 2); return ok(`${N(c.n)} teve que contar a história como ${N(c.m)}, e o contrário. No meio, ${N(c.m)} interrompeu: "Eu não falei assim." "Falou." "Falei." Foi por ali que começou a acabar.`); } },
    { t: 'Fingir que passou mal', fx: (G, c) => { B.bond(c.n, 4); B.bond(c.m, 4); S('hap', 7); return ok(`${B.gpar2(c.n, c.m, 'Os dois correram juntos', 'As duas correram juntas')}, brigaram sobre quem ia dirigir e, no meio do caminho, viram você comendo pudim no banco de trás. Tiveram a primeira raiva em comum em sete meses.`); } }
  ] });
cena({ id: 'vh_combinado', min: 60, max: 95, w: 1.4, rei: 1, cond: () => netos(8, 13).length > 0, icon: '🥇', dx: (G, c) => `A derrota de ${N(c.n)}`, title: 'Segundo lugar', setup: () => ({ n: one(netos(8, 13)) }),
  text: (G, c) => `Final do campeonato da escola. ${N(c.n)} errou a última jogada, o time perdeu, e os pais estão dizendo que não tem problema. ${N(c.n)} está com cara de quem acha que tem.`,
  choices: [
    { t: '"Tem problema, sim"', fx: (G, c) => { B.bond(c.n, 12); S('hap', 5); return ok(`"Foi horrível", você disse. ${N(c.n)} olhou para você com alívio: "Foi." Vocês ficaram achando horrível juntos por uma hora, com batata frita.`); } },
    { t: 'Contar uma derrota sua, com detalhes', fx: (G, c) => { B.bond(c.n, 10); S('hap', 6); return ok(`Você contou de quando caiu na frente da escola inteira, levantou, agradeceu e caiu de novo. ${N(c.n)} riu com o nariz. Hoje usa a história quando erra: "Pelo menos não agradeci."`); } },
    { t: 'Treinar aquela jogada na pracinha', fx: (G, c) => { B.bond(c.n, 11); S('hea', -1); S('hap', 7); return ok(`Vocês repetiram a jogada até escurecer. ${N(c.n)} acertou onze. Você, no gol, também acertou: uma, com a testa.`); } }
  ] });
cena({ id: 'vh_bis1', min: 66, max: 120, w: 3, rei: 1, cond: G => VH.bisnetos(G).some(b => b.age <= 3), icon: '🍼', title: 'Quatro gerações, um sofá', setup: G => { const b = one(VH.bisnetos(G).filter(x => x.age <= 3)); return b ? { b: b.n, g: b.g } : null; },
  text: (G, c) => `Puseram ${c.g === 'f' ? 'a bisneta' : 'o bisneto'}, ${c.b}, no seu colo para a foto das quatro gerações. São oitenta anos de sofá, do mais novo ao mais velho. O fotógrafo mandou todo mundo olhar para a câmera. ${c.b} está olhando para você.`,
  choices: [
    { t: (G, c) => `Olhar para ${c.b}`, fx: (G, c) => { S('hap', 12); mem(`Saiu na foto das quatro gerações olhando para ${c.b}`, '📸'); return ok(`Na foto, dezessete pessoas sorriem para a frente e duas se olham, conversando alguma coisa. Foi essa que emolduraram.`); } },
    { t: 'Contar um segredo no ouvido', fx: (G, c) => { S('hap', 11); mem(`Contou um segredo a ${c.b}, que ainda não falava`, '🤫'); return ok(`Você contou. ${c.b} arregalou os olhos e segurou o seu nariz, para selar o acordo. Perguntaram o que você disse. É entre ${c.g === 'f' ? g('vocês dois', 'vocês duas') : 'vocês dois'}.`); } },
    { t: 'Trocar de colo com quem estava em pé', fx: (G, c) => { S('hap', 8); B.npcs(['neto', 'filho']).forEach(p => B.bond(p, 2)); return ok(`Você passou ${c.b} adiante e foi parar no meio, em pé, com a mão no ombro de todo mundo. Ficou parecendo que era você quem segurava a família. Era.`); } }
  ] });
cena({ id: 'vh_bis2', min: 72, max: 120, w: 3, rei: 1, cond: G => VH.bisnetos(G).some(b => b.age >= 4 && b.age <= 9), icon: '🦕', dx: (G, c) => `A pergunta de ${c.b}`, title: 'Fonte histórica', setup: G => { const b = one(VH.bisnetos(G).filter(x => x.age >= 4 && x.age <= 9)); return b ? { b: b.n, g: b.g } : null; },
  text: (G, c) => `${c.g === 'f' ? 'Sua bisneta' : 'Seu bisneto'} ${c.b} sentou na sua frente, com respeito, e perguntou se você chegou a conhecer algum dinossauro.`,
  choices: [
    { t: '"Um só. Era gente boa"', fx: (G, c) => { S('hap', 9); return ok(`${c.b} quis saber o nome. Você disse Valdir. Na escola, ${c.g === 'f' ? 'ela' : 'ele'} corrigiu a professora: nem todos os dinossauros eram grandes, o Valdir andava de ônibus.`); } },
    { t: '"Não, mas conheci o telefone com fio"', fx: (G, c) => { S('hap', 7); return ok(`${c.b} achou muito mais estranho que o dinossauro. Passou a tarde perguntando se o fio ia até a casa da outra pessoa.`); } },
    { t: 'Rugir', fx: (G, c) => { S('hap', 10); S('hea', 1); return ok(`Você rugiu. ${c.b} gritou, correu, voltou e pediu de novo. Foram trinta e duas vezes. Na última, quem correu foi o cachorro, que não estava na brincadeira.`); } }
  ] });

// ======================================================================
// O CORPO, COM HUMOR
// ======================================================================
cena({ id: 'vh_bala', min: 66, max: 96, w: 1.6, rei: 1, cond: G => G.dis.length > 0, icon: '🍬', dx: 'Bala no lugar do remédio', title: 'O comprimido e a bala de hortelã',
  text: () => `Arrumando a bolsa, você descobriu: faz um mês que toma uma bala de hortelã às oito da manhã, com água, e guarda o comprimido no bolso, para depois do almoço. E tem se sentido ótim${o()}.`,
  choices: [
    { t: 'Contar tudo para a médica', fx: () => { S('hea', 3); S('hap', 5); return ok('A médica riu até tirar os óculos. Depois refez os exames, cortou um remédio que já não precisava e manteve a bala. "Uma por dia", escreveu na receita, com carimbo.'); } },
    { t: 'Voltar para o comprimido e fingir que nada houve', fx: () => { S('hea', 2); return `Funcionou, menos a parte de fingir. A moça da farmácia perguntou por que sobraram vinte e um comprimidos. Você ofereceu uma bala.`; } },
    { t: 'Tomar os dois, por garantia', fx: () => { S('hea', 1); S('hap', 5); return ok('Agora são oito da manhã, comprimido, água e bala, nessa ordem. Seu cardiologista disse que o coração vai bem e o hálito vai melhor ainda.'); } }
  ] });
cena({ id: 'vh_quatro', min: 66, max: 96, w: 1.6, icon: '🌃', title: 'O clube das quatro da manhã',
  text: () => `Você acordou às quatro, sem motivo, como em todo dia. Mas hoje abriu a janela. Tinha mais seis janelas acesas. Na do prédio da frente, alguém levantou uma xícara na sua direção.`,
  choices: [
    { t: 'Levantar a sua', fx: G => { const p = B.newNpc({ rel: 'amigo', age: B.clamp(G.me.age + B.rand(-9, 6), 55, 95), bond: 58 }); S('hap', 9); mem(`Conheceu ${N(p)} por uma janela acesa às quatro da manhã`, '🌃', p.id); return ok(`Virou costume. Meses depois, na fila do pão, uma pessoa fez o gesto da xícara com a mão vazia. Era ${N(p)}. Vocês já se conheciam fazia muito tempo.`); } },
    { t: 'Descer e ver quem mais está na rua', fx: () => { S('hap', 8); S('hea', 1); return ok('Tinha o padeiro, uma enfermeira voltando, um rapaz que brigou em casa e um cachorro em paz com todo mundo. O padeiro abriu a porta dos fundos. Pão das quatro é outro pão.'); } },
    { t: 'Aproveitar o silêncio para aprender uma coisa', fx: () => { S('int', 3); S('hap', 6); B.skill('escrita', 3); return ok('Você decidiu que o que se faz às quatro não conta como obrigação. Em seis meses leu dezenove livros. De dia, continua dizendo que não tem tempo para ler.'); } }
  ] });
cena({ id: 'vh_quarto', min: 66, max: 95, w: 1.5, icon: '🏥', dx: 'Segredos no hospital', title: 'Leito 2', setup: G => { const gg = G.me.g; return { gg, nm: (gg === 'f' ? 'Dona ' : 'Seu ') + B.freshName(gg, G.country) }; },
  text: (G, c) => `Dois dias de observação no hospital, só por cautela. No leito ao lado, ${c.nm}, que ronca, reclama da gelatina e, às duas da manhã, no escuro, disse: "Posso contar uma coisa? É que eu nunca mais vou ver você."`,
  choices: [
    { t: 'Ouvir', fx: (G, c) => { S('hap', 7); S('hea', 2); S('karma', 3); return ok(`Levou uma hora. O combinado é que o segredo fica no quarto 8. De manhã, ${c.nm} dormia sem roncar pela primeira vez.`); } },
    { t: 'Contar uma também', fx: (G, c) => { const p = B.newNpc({ rel: 'amigo', g: c.gg, first: c.nm.replace(/^(Seu|Dona) /, ''), age: B.clamp(G.me.age + B.rand(-8, 8), 60, 96), bond: 62 }); S('hap', 9); S('hea', 2); mem(`Trocou segredos com ${N(p)} no leito 2`, '🏥', p.id); return ok(`Trocaram um por um até clarear. Na alta, viram que pegam o mesmo ônibus. Os dois ficaram vermelhos. Agora são obrigados a ser amigos.`.replace('Os dois ficaram', c.gg === 'f' ? 'As duas ficaram' : 'Os dois ficaram').replace('vermelhos', c.gg === 'f' ? 'vermelhas' : 'vermelhos').replace('obrigados a ser amigos', c.gg === 'f' ? 'obrigadas a ser amigas' : 'obrigados a ser amigos')); } },
    { t: 'Propor uma troca: gelatina por silêncio', fx: (G, c) => { S('hap', 6); S('hea', 2); return ok(`${c.nm} aceitou, comeu duas gelatinas e cumpriu por onze minutos. Depois contou assim mesmo. Era boa. Valia a gelatina.`); } }
  ] });
cena({ id: 'vh_tubo', min: 66, max: 92, w: 1.2, rei: 1, icon: '🧲', dx: 'O samba da ressonância', title: 'Ressonância',
  text: () => `Você está dentro de um tubo, com ordem de não se mexer por trinta minutos. A máquina faz TUM, TUM, TÁ. TUM, TUM, TÁ. É um samba. Faltou avisar no preparo.`,
  choices: [
    { t: 'Sambar só com o dedão', fx: () => { S('hap', 7); S('hea', 1); return ok('A técnica falou pelo alto-falante: "O pé." Você parou. Depois ela falou de novo, mais baixo: "Pode ser só o dedão." Os exames deram bons e um pouco tremidos.'); } },
    { t: 'Compor a letra de cabeça', fx: () => { S('hap', 8); S('int', 1); return ok('"Ô, abre essa porta, doutora / que o meu coração já saiu." Você cantou na sala de espera. Uma senhora de avental entrou com a segunda voz.'); } },
    { t: 'Dormir', fx: () => { S('hea', 2); return 'Você roncou no contratempo. A técnica gravou. Dizem que toca na festa do hospital.'; } }
  ] });
cena({ id: 'vh_oculos', min: 65, max: 92, w: 1.2, rei: 1, icon: '👓', title: 'Óculos novos',
  text: () => `Você pôs os óculos novos e voltou para casa vendo tudo. Folha por folha. Já dentro de casa, viu o teto, o canto do sofá, o rodapé. Depois, sem querer, o espelho.`,
  choices: [
    { t: 'Olhar com calma', fx: () => { S('hap', 7); return ok('Você achou no seu rosto a testa da sua mãe, uma cicatriz de bicicleta e uma ruga nova, de rir. Cumprimentou todo mundo e foi fazer café.'); } },
    { t: 'Faxina geral, imediatamente', fx: () => { S('hap', 5); S('hea', -1); return ok('Seis horas e quatro baldes. A casa brilhou. À noite você tirou os óculos para ver televisão e entendeu por que era feliz antes.'); } },
    { t: 'Usar só para passarinho', fx: () => { S('hap', 8); return ok('Os óculos ficam pendurados na janela. Para o resto, o borrado serve muito bem. O pássaro do fio, você descobriu, tem uma meia branca.'); } }
  ] });
cena({ id: 'vh_escorredor', min: 67, max: 94, w: 1.5, rei: 1, icon: '🍝', dx: 'A palavra que sumiu', title: 'Aquela coisa', setup: () => ({ n: one(B.npcs(['neto', 'filho', 'conjuge', 'namorado', 'melhoramigo', 'amigo']).filter(p => p.age >= 6 && !p.away)) }), cond: () => B.npcs(['neto', 'filho', 'conjuge', 'namorado', 'melhoramigo', 'amigo']).some(p => p.age >= 6 && !p.away),
  text: (G, c) => `O macarrão está pronto, e a palavra sumiu. Aquela coisa. De furo. ${N(c.n)} está com a mão estendida, esperando você dizer o que é para pegar.`,
  choices: [
    { t: '"Me passa o pingadeiro"', fx: (G, c) => { B.bond(c.n, 8); S('hap', 7); marca('pingadeiro', 1); return ok(`${N(c.n)} foi direto e trouxe o escorredor. Fazia mais sentido mesmo. Desde então, na família inteira, aquilo é o pingadeiro.`); } },
    { t: 'Fazer mímica de macarrão', fx: (G, c) => { B.bond(c.n, 7); S('hap', 6); return ok(`${N(c.n)} chutou chuveiro, chuva, choro e cabelo de anjo. O macarrão passou do ponto, e virou jogo: domingo tem campeonato, valendo a palavra que alguém esquecer primeiro.`); } },
    { t: 'Esperar a palavra voltar', fx: (G, c) => { B.bond(c.n, 5); S('hap', 5); return `A pressa ficou do lado de fora. Vocês olharam a água ferver. A palavra voltou de madrugada, inteira, e você sentou na cama e disse em voz alta: "Escorredor."`; } }
  ] });
VH.ECO.pingadeiro = { min: 1, t: h => `Você pediu o pingadeiro numa loja, e a vendedora não entendeu. Você explicou: de escorrer macarrão. Foi aí que descobriu que a palavra não existe. ${h.quem === 'sua mãe' ? 'Sua mãe' : 'Seu pai'} inventou, e ninguém nunca teve coragem de contar.` };
cena({ id: 'vh_pelada', min: 65, max: 80, w: 1.4, fis: 1, icon: '🟨', dx: 'O futebol dos setenta', title: 'Correr dá cartão',
  text: () => `Futebol dos setenta: seis contra seis, e é proibido correr. Quem corre leva cartão. Faltam dois minutos, está 1 a 1, a bola sobrou limpa, e o goleiro deles está vindo, andando, muito rápido.`,
  choices: [
    { t: 'Correr', fx: () => { S('hap', 11); S('hea', -1); mem(`Levou cartão vermelho por correr, aos ${B.me().age}`, '🟥'); return ok('Foram quatro passos de corrida e um golaço. Anulado. Você levou o vermelho e saiu de braços abertos, com a torcida, seis pessoas, gritando o seu nome.'); } },
    { t: 'Andar com muita vontade', fx: () => { const b = L(0.5); S('hap', b ? 10 : 5); S('hea', 1); return b ? ok('Foi a jogada mais lenta da história do futebol. O goleiro teve tempo de pensar na vida. A bola entrou chorando, e vocês comemoraram andando até o meio do campo.') : 'O goleiro chegou primeiro, também andando, e agradeceu a espera. No fim, trocaram as camisas e o telefone do ortopedista.'; } },
    { t: 'Passar para quem nunca fez gol', fx: () => { S('hap', 9); S('karma', 3); return ok('Era Seu Lindolfo, setenta e nove anos, zero gols. Ele fechou o olho e chutou. O time correu para abraçar. Seis cartões. O juiz também correu.'); } }
  ] });

// ======================================================================
// A RUA E A CIDADE
// ======================================================================
cena({ id: 'vh_fila', min: 65, max: 88, w: 1.4, icon: '🎫', title: 'Fila profissional',
  text: () => `Você estava na fila preferencial, senha 14, quando uma pessoa ofereceu ${R$(P(80))} pelo seu lugar. Outra ofereceu ${R$(P(110))}. Você percebeu que passou a vida fazendo de graça uma coisa que tem preço.`,
  choices: [
    { t: 'Abrir um negócio de guardar lugar', fx: () => { const x = P(4200); B.earn(x); S('hap', 7); return ok(`Você tem cadeira dobrável, garrafa térmica e tabela: cartório é mais caro. No fim do ano, tinha feito ${R$(x)} e onze amizades.`); } },
    { t: 'Dar o lugar para quem está com criança chorando', fx: () => { S('karma', 4); S('hap', 7); return ok('A criança parou de chorar na hora, por educação. A fila inteira começou a ceder a vez. O caixa ficou vinte minutos parado, e nunca se viu fila mais feliz.'); } },
    { t: 'Organizar a fila por urgência', fx: () => { S('hap', 6); B.karma(2); return ok('Você perguntou a cada um o que ia fazer e reordenou todo mundo. O gerente saiu para ver o que era. Ofereceu um colete. Você aceitou o colete.'); } }
  ] });
cena({ id: 'vh_orelhao', min: 66, max: 95, w: 1.3, cond: G => !(G.or && G.or.v), icon: '📞', title: 'O telefone com fio tocou',
  text: () => `Na parede da farmácia tem o último telefone com fio da cidade. Sobreviveu por esquecimento. Hoje, quando você passou, ele tocou.`,
  choices: [
    { t: 'Atender', fx: () => { S('hap', 9); mem('Atendeu o último telefone com fio da cidade', '📞'); return ok('"É da farmácia?", perguntou uma voz. Você olhou a vitrine e disse que era. Leu o preço do xarope, desejou melhoras e desligou. No dia seguinte, no mesmo horário, tocou de novo: "Melhorei."'); } },
    { t: 'Deixar tocar e olhar quem mais para', fx: () => { S('hap', 6); return ok('Pararam nove pessoas. Só os mais velhos sabiam que aquilo fazia barulho. Um menino perguntou por que ele ficava amarrado. Você disse que ele já tinha fugido uma vez.'); } },
    { t: 'Ligar dele para a sua casa', fx: () => { S('hap', 7); return ok('Você ainda sabia fazer. Do outro lado, a caixa postal atendeu com a sua voz de vinte anos atrás. Vocês conversaram um pouco. Ela não mudou nada.'); } }
  ] });
cena({ id: 'vh_palavra', min: 68, max: 98, w: 1.3, rei: 1, icon: '📖', title: 'Palavra em extinção',
  text: () => `Uma pesquisadora da universidade grava gente que ainda usa palavras que estão sumindo. Ela descobriu que só existe meia dúzia de pessoas no país que falam "cafundó" sem achar graça. Você é uma. Ela pode salvar uma palavra sua no dicionário.`,
  choices: [0, 1, 2].map(i => ({ t: ['"Desenxabido"', '"Supimpa"', 'Uma que a sua família inventou'][i], fx: () => { marca('palavra', i); S('hap', 8); S('int', 1); mem('Salvou uma palavra no dicionário', '📖'); return ok(['Você explicou: é quem vai à festa e parece que foi à missa errada. Entrou no dicionário assim, com as suas palavras e o seu nome no exemplo.', 'Ela perguntou se era irônico. "Não", você disse, "é supimpa mesmo." Ela riscou "em desuso". O dicionário ficou mais animado naquela página.', 'É "borocar": sentar na beira da cama de manhã, sem fazer nada, por uns dez minutos. A pesquisadora ficou quieta. "Eu faço isso", disse. Não tinha palavra até então.'][i]); } })) });
VH.ECO.palavra = { min: 2, t: (h, i) => `Você foi procurar uma palavra no dicionário e parou em outra: ${['"desenxabido: quem vai à festa e parece que foi à missa errada"', '"supimpa: ver supimpa mesmo"', '"borocar: sentar na beira da cama de manhã, sem fazer nada"'][i]}. A fonte, em letra miúda, é ${h.quem}, ${h.n}.` };
cena({ id: 'vh_rua', min: 72, max: 100, w: 1.3, cond: G => (G.me.karma ?? 50) >= 60 || (G.fame || 0) >= 25, icon: '🪧', dx: 'A rua com o seu nome', title: 'Falta só um detalhe',
  text: G => `Um vereador quer dar o seu nome a uma rua. Trouxe a placa pronta: "Rua ${G.me.first} ${G.me.last}". Ficou linda. "Só tem um detalhe", disse ele, olhando para o chão. "Pela lei, precisa ser depois." Depois do quê, ele não quis dizer.`,
  choices: [
    { t: 'Ficar com a placa em casa, esperando', fx: () => { marca('rua', 0); S('hap', 8); mem('Tem uma placa de rua com o próprio nome atrás da porta', '🪧'); return ok('A placa está no corredor, entre o quarto e o banheiro. Tecnicamente, você já tem uma rua. É curta e bem movimentada de madrugada.'); } },
    { t: 'Pedir o nome de outra pessoa', fx: () => { marca('rua', 1); S('hap', 8); S('karma', 4); mem('Deu o nome de uma merendeira a uma rua', '🪧'); return ok('Você pediu "Rua Dona Cotinha", que foi merendeira de quatro gerações. O vereador não conhecia. No dia da inauguração, a rua não coube na rua.'); } },
    { t: 'Escolher a rua, já que é para escolher', fx: () => { marca('rua', 2); S('hap', 8); mem('Escolheu a rua que vai ter o seu nome', '🪧'); return ok('Você andou o bairro inteiro com ele. Recusou uma ladeira e uma sem árvore. Ficou com uma travessa de três casas, um pé de pitanga e sol às quatro. "Essa pode esperar", você avisou para ela.'); } }
  ] });
VH.ECO.rua = { min: 1, t: (h, i) => [`Inauguraram a rua ${h.n}. Tinha banda, discurso e um erro na placa: trocaram uma letra. A família decidiu deixar. ${h.g === 'f' ? 'Ela' : 'Ele'} ia rir.`, `Alguém perguntou por que você sempre faz o caminho mais longo, pela Rua Dona Cotinha. Foi ${h.quem} quem deu o nome. Você gosta de passar e conferir se está tudo no lugar.`, `Você passou pela travessa ${h.n}: três casas, um pé de pitanga e sol às quatro. Bateu o sol na placa bem na hora. ${h.g === 'f' ? 'Ela' : 'Ele'} escolheu direito.`][i] };
cena({ id: 'vh_receita', min: 66, max: 92, w: 1.4, icon: '🍞', dx: 'O seu bolo na vitrine', title: 'O bolo da vitrine',
  text: () => `A padaria nova pôs na vitrine um bolo com a sua cara. Quer dizer, com a cara do seu: mesma cobertura rachada, mesmo furo no meio, mesmo gosto. Na plaquinha: "Receita secreta da casa." Você só deu a receita para uma pessoa na vida.`,
  choices: [
    { t: 'Fazer uma prova às cegas na calçada', fx: () => { const b = L(0.65), x = P(6000); S('hap', b ? 10 : 6); if (b) { B.earn(x); marca('bolo', 1); } return b ? ok(`Trinta vizinhos, dois bolos, uma venda nos olhos. Deu o seu, por unanimidade. O padeiro tirou a placa, pagou ${R$(x)} e pôs outra: "Bolo ${g('do Seu', 'da Dona')} ${B.me().first}".`) : 'Deu empate. Metade achou que o dele era o seu. O padeiro ficou tão feliz que deu a você um avental. Você ainda não decidiu se foi insulto.'; } },
    { t: 'Pedir emprego', fx: () => { const x = P(9000); B.earn(x); marca('bolo', 1); S('hap', 9); return ok(`"Quem é ${g('o senhor', 'a senhora')}?" "A receita", você respondeu. Agora, às quintas, você entra pelos fundos às seis, faz doze bolos e sai pela frente, cobrando. No ano, foram ${R$(x)}.`); } },
    { t: 'Ir atrás de quem contou', fx: () => { S('hap', 6); const k = one(B.npcs(['irmao', 'primo', 'cunhado', 'amigo', 'filho']).filter(p => p.age >= 18 && !p.away)); if (k) B.bond(k, 5); return ok(`Foi ${k ? N(k) : 'a sua antiga vizinha'}, que trocou a receita por seis meses de pão. Você quis brigar, provou o pão e pediu para entrar no acordo.`); } }
  ] });
VH.ECO.bolo = { min: 1, t: h => `Na vitrine de uma padaria tem um bolo de cobertura rachada com o nome ${h.dn}. Você pediu uma fatia. A moça perguntou se era para viagem. Você disse que não, e ficou.` };
cena({ id: 'vh_aluguel', min: 66, max: 88, w: 1.3, icon: '💒', title: () => g('Procura-se avô', 'Procura-se avó'),
  text: () => `Um casal jovem bateu na sua porta. Vão casar no sábado, e nenhum dos dois tem mais ${g('avô', 'avó')}. "A gente queria alugar. É só sentar na primeira fila e chorar um pouco."`,
  choices: [
    { t: 'Aceitar, sem cobrar, e chorar de verdade', fx: () => { S('hap', 11); S('karma', 3); mem(`Foi ${g('avô', 'avó')} por um dia, num casamento de gente que mal conhecia`, '💒'); return ok('Você não precisou fingir. Na hora da foto da família, puxaram você pela mão. No verso, escreveram o seu nome e, embaixo, "da parte dos dois".'); } },
    { t: 'Aceitar e dar bronca no noivo', fx: () => { S('hap', 9); return ok('O pacote completo inclui implicância. Você achou o noivo magro, a comida fria e a música alta. A noiva chorou de saudade. Pediram o seu telefone para os batizados.'); } },
    { t: 'Indicar uma pessoa que está precisando', fx: () => { const p = one(B.friends().filter(q => q.age >= 62 && !q.away && q.g === B.me().g && (!B.perto || B.perto(q)))); if (p) B.bond(p, 12); S('hap', 7); S('karma', 3); return ok(`Você indicou ${p ? N(p) : g('um vizinho', 'uma vizinha') + ' do terceiro andar'}, que andava com os domingos vazios. O casal aparece lá todo domingo, há meses. Você tem um pouco de ciúme, e acha bom.`); } }
  ] });
cena({ id: 'vh_cinema', min: 65, max: 95, w: 1.3, icon: '🎞️', dx: 'O último dia do cinema', title: 'Última sessão',
  text: () => `O cinema de rua fecha hoje. Última sessão, às nove. Na bilheteria está a mesma mulher que uma vez deixou você entrar sem idade. Ela olhou para você, olhou o relógio e disse: "Agora já pode."`,
  choices: [
    { t: 'Assistir até o último nome dos créditos', fx: () => { S('hap', 9); mem('Foi a última pessoa a sair do cinema da rua', '🎞️'); return ok('Você leu tudo, até quem cuidou dos cavalos. Quando a luz acendeu, a sala continuava sentada. O projecionista passou os créditos de novo.'); } },
    { t: 'Sentar na poltrona do primeiro beijo', fx: () => { S('hap', 9); return ok('Fila G, número 12. Tinha uma pessoa na G 13. Vocês não se conheciam, mas cada um estava ali pelo mesmo motivo. Dividiram a pipoca e não viram o filme.'); } },
    { t: 'Pedir uma poltrona de lembrança', fx: () => { S('hap', 8); B.addItem({ name: 'Poltrona de cinema G12', icon: '🎞️', value: P(300) }); return ok('Ela deu a poltrona G 12, com chiclete e tudo. Está na sua sala, virada para a janela. A programação varia: ontem passou um homem brigando com um guarda-chuva.'); } }
  ] });
cena({ id: 'vh_trote', min: 65, max: 90, w: 1.3, icon: '☎️', title: 'Trote',
  text: () => `Três adolescentes ligam toda sexta para passar trote. Hoje perguntaram se a sua geladeira estava funcionando. Você ouviu a risada presa, a respiração, a emoção. Era o mesmo trote que você passava.`,
  choices: [
    { t: 'Cair direitinho', fx: () => { S('hap', 8); return ok('"Está, por quê?" "Então corre atrás dela!" Explodiram de rir. Você riu também, e do outro lado ficou um silêncio, até alguém dizer: "Ele gostou!"'.replace('Ele', g('Ele', 'Ela'))); } },
    { t: 'Dar nota e corrigir a técnica', fx: () => { S('hap', 9); return ok('"Cinco. Você riu antes da hora." Na sexta seguinte ligaram de novo, com outra voz, e chegaram a sete. Você está treinando uma geração.'); } },
    { t: 'Ligar de volta às seis da manhã', fx: () => { S('hap', 9); return ok('"Bom dia, aqui é da companhia de água. Encham todos os baldes, que vai faltar." Encheram dezenove. A mãe deles ligou para agradecer: nunca viu os meninos de pé tão cedo.'); } }
  ] });
cena({ id: 'vh_sebo', min: 65, max: 95, w: 1.2, rei: 1, icon: '📚', dx: 'O seu livro no sebo', title: 'A dedicatória', setup: () => ({ p: one(B.npcs(['ex', 'excon', 'irmao', 'primo', 'amigo', 'filho', 'inimigo']).filter(p => p.age >= 30 && !p.away)) }),
  text: (G, c) => `Num sebo, você abriu um livro ao acaso e reconheceu a letra. Era a sua: "Para ${c.p ? N(c.p) : 'Helena'}, para nunca esquecer." Está à venda por ${R$(P(9))}.`,
  choices: [
    { t: 'Comprar e mandar de novo', fx: (G, c) => { S('hap', 7); if (c.p) B.bond(c.p, 14); B.money(-P(9)); return ok(`Você acrescentou uma linha: "Segunda tentativa." ${c.p ? N(c.p) : 'Helena'} ligou, morrendo de vergonha. Jura que emprestou. Dessa vez, disse, o livro dorme na cabeceira.`); } },
    { t: 'Deixar para outra pessoa achar', fx: () => { S('hap', 7); S('karma', 1); return ok('Você riscou o nome e escreveu: "Para quem abrir, para nunca esquecer." Voltou na semana seguinte. Já tinham levado.'); } },
    { t: 'Ver o que sublinharam', fx: () => { S('hap', 6); S('int', 1); return ok('Tinha uma frase só sublinhada, com força, na página 88. Você leu, fechou o livro e entendeu uma briga de décadas atrás. Comprou só por isso.'); } }
  ] });
cena({ id: 'vh_fachada', min: 68, max: 98, w: 1.1, icon: '🎨', dx: 'A cor da estação antiga', title: 'Que cor era?',
  text: () => `Vão restaurar o prédio antigo da estação, e não sobrou nenhuma foto colorida. O arquiteto juntou as pessoas mais velhas do bairro para perguntar a cor original. Já tem um voto para verde, um para rosa, e uma briga.`,
  choices: [
    { t: '"Era amarelo"', fx: () => { S('hap', 7); return ok('Você disse com tanta certeza que os outros começaram a lembrar do amarelo. Pintaram. Rasparam uma parede dos fundos no mês seguinte: era azul. Ficou amarelo, e agora sempre foi.'); } },
    { t: '"Era azul, mas eu era criança"', fx: () => { S('hap', 9); S('karma', 2); mem('Lembrou a cor da estação', '🎨'); return ok('O arquiteto raspou a parede dos fundos ali mesmo. Azul. A sala ficou quieta, olhando aquele pedacinho do tamanho de um selo. Alguém disse: "O céu era mais baixo."'); } },
    { t: 'Propor um andar de cada cor', fx: () => { S('hap', 8); return ok('O arquiteto riu, depois parou de rir, depois desenhou. A estação ficou verde, rosa e amarela. Vem gente de fora tirar foto, e cada um da reunião aponta para o andar que acertou.'); } }
  ] });
cena({ id: 'vh_triciclo', min: 66, max: 84, w: 1.2, fis: 1, icon: '🛺', title: 'Triciclo elétrico',
  text: () => `Você ganhou numa rifa um triciclo elétrico, vermelho, com cesto e buzina. Velocidade máxima: doze por hora. Na descida da igreja, o painel marcou trinta e um.`,
  choices: [
    { t: 'Buzinar e ir', fx: () => { const b = L(0.7); S('hap', 11); if (!b) S('hea', -3); mem('Desceu a ladeira da igreja a trinta e um por hora', '🛺'); return ok(b ? 'Você passou pela praça, pelo guarda e por um enterro, que abriu caminho. Parou sozinh' + o() + ' na porta da padaria. "O de sempre", pediu, com o cabelo para trás.' : 'Você passou pela praça, pelo guarda e pela barraca de melancia. Ralou o cotovelo e ganhou uma melancia, porque ela já estava aberta mesmo.'); } },
    { t: 'Oferecer carona', fx: () => { S('hap', 9); const p = amigo(55); if (p) B.bond(p, 8); return ok(`Cabe uma pessoa no cesto. ${p ? N(p) : 'A vizinha'} foi a primeira, abraçando a bolsa e rezando. Na volta pediu para ir pela descida de novo.`); } },
    { t: 'Fazer entrega de remédio no bairro', fx: () => { S('hap', 8); S('karma', 3); B.earn(P(2600)); return ok('A farmácia topou. Você conhece todas as campainhas e todas as histórias. A entrega demora quarenta minutos por casa, contando o café.'); } }
  ] });
cena({ id: 'vh_domino', min: 66, max: 95, w: 1.2, icon: '🕵️', dx: 'As peças de dominó sumidas', title: 'Falta o duplo cinco',
  text: () => `Some uma peça de dominó da praça por semana. Já foram sete. Hoje sumiu o duplo cinco, e a turma está se olhando. Você tem uma suspeita, uma lupa e a tarde livre.`,
  choices: [
    { t: 'Interrogar todo mundo, em separado', fx: () => { S('hap', 8); return ok('Você ouviu oito depoimentos e quatro receitas. Nada sobre a peça, mas agora sabe quem votou em quem desde sempre. Preferia não saber.'); } },
    { t: 'Seguir o pombo', fx: () => { S('hap', 10); mem('Descobriu que o ladrão do dominó era um pombo', '🕊️'); return ok('Era o pombo manco. No telhado da igreja tinha um ninho inteiro calçado com dominó, muito bem nivelado. Vocês deixaram. Compraram outro jogo e, por respeito, põem o duplo cinco no beiral.'); } },
    { t: 'Confessar, para acabar com a briga', fx: () => { S('hap', 7); S('karma', 2); return ok('Você disse que foi você. Perdoaram em dez minutos. No dia seguinte, outras pessoas confessaram também. A verdade continua solta por aí.'); } }
  ] });

// ======================================================================
// A CASA, A TURMA, OS QUE FALTAM
// ======================================================================
cena({ id: 'vh_etiqueta', min: 68, max: 95, w: 1.5, rei: 1, cond: () => B.npcs(['filho', 'neto', 'sobrinho']).filter(p => p.age >= 12).length >= 2, icon: '🏷️', dx: 'Etiquetas da herança', title: 'Etiqueta embaixo do vaso', setup: () => { const k = p => 'filho neto sobrinho'.indexOf(p.rel), v = B.shuffle(B.npcs(['filho', 'neto', 'sobrinho']).filter(p => p.age >= 12)).sort((a, b) => k(a) - k(b)); return { p: v[0], q: v[1] }; },
  text: (G, c) => `Limpando a estante, você virou o vaso azul e achou uma etiqueta: "${N(c.p)}". Embaixo do relógio, outra: "${N(c.q)}". Embaixo da cristaleira, as duas, uma por cima da outra.`,
  choices: [
    { t: 'Trocar todas as etiquetas de lugar', fx: (G, c) => { S('hap', 10); return ok(`No domingo, ${N(c.p)} foi discretamente conferir o vaso e deu com o nome do carteiro. ${N(c.q)} achou, embaixo do relógio: "Eu vi." O almoço esfriou, e você nunca se divertiu tanto.`); } },
    { t: 'Dar tudo agora, em vida', fx: (G, c) => { B.bond(c.p, 10); B.bond(c.q, 10); S('hap', 8); S('karma', 2); return ok(`O vaso foi com ${N(c.p)}, e o relógio, com ${N(c.q)}. A cristaleira ninguém quis carregar. A sua sala ganhou espaço, e agora dá para ver a planta que estava atrás disso tudo.`); } },
    { t: 'Pôr uma etiqueta em você', fx: (G, c) => { B.bond(c.p, 8); B.bond(c.q, 8); S('hap', 10); return ok(`Você almoçou com uma etiqueta na testa: "Alguém?" ${N(c.p)} e ${N(c.q)} ficaram roxos. Depois disputaram, sério, na escala da semana. Você ficou para a terça e a quinta.`.replace('ficaram roxos', B.gpar2(c.p, c.q, 'ficaram roxos', 'ficaram roxas'))); } }
  ] });
cena({ id: 'vh_nada', min: 66, max: 96, w: 1.2, rei: 1, icon: '🪟', title: 'Quarta-feira sem nada',
  text: () => `Hoje não tem consulta, visita, fila, reunião nem aniversário. A folhinha está em branco. Você procurou de novo, desconfiad${o()}, na folhinha de trás.`,
  choices: [
    { t: 'Não fazer nada, com método', fx: () => { S('hap', 9); S('hea', 1); return ok('Você acompanhou o sol da cozinha até a sala. Às quatro ele chegou no seu pé. Foi a coisa mais pontual que apareceu na sua casa em anos.'); } },
    { t: 'Pegar um ônibus qualquer até o fim', fx: () => { S('hap', 9); return ok('Você desceu num bairro que nunca tinha visto, na sua própria cidade. Tinha uma praça, um bolo de milho e uma senhora que perguntou se você era de lá. Você disse que por hoje era.'); } },
    { t: 'Ligar para alguém sem motivo', fx: () => { const p = one(B.npcs(['irmao', 'primo', 'amigo', 'melhoramigo', 'filho', 'neto', 'sobrinho']).filter(x => x.age >= 12)); if (p) B.bond(p, 12); S('hap', 8); return ok(`"Aconteceu alguma coisa?", perguntou ${p ? N(p) : 'a vizinha do lado'}. "Nada", você disse. Conversaram duas horas sobre isso.`); } }
  ] });
cena({ id: 'vh_lado', min: 65, max: 100, w: 3, rei: 1, cond: G => B.allNpcs('conjuge').some(p => !p.alive && p.deathYear != null && G.year - p.deathYear >= 1 && G.year - p.deathYear <= 6) && !B.partner(), icon: '🛏️', title: 'O outro lado da cama', setup: () => ({ m: B.allNpcs('conjuge').filter(p => !p.alive).sort((a, b) => (b.deathYear || 0) - (a.deathYear || 0))[0].first, mg: B.allNpcs('conjuge').filter(p => !p.alive).sort((a, b) => (b.deathYear || 0) - (a.deathYear || 0))[0].g }),
  text: (G, c) => `Você ainda dorme no seu lado. O outro está arrumado desde que ${c.m} se foi, com o travesseiro no lugar e o livro na página 112. Hoje você trocou os lençóis e ficou parad${o()}, com o travesseiro na mão.`,
  choices: [
    { t: (G, c) => `Dormir no lado ${c.mg === 'f' ? 'dela' : 'dele'}`, fx: (G, c) => { S('hap', 8); mem(`Dormiu no lado de ${c.m} e viu a janela`, '🪟'); return ok(`Daquele lado dá para ver a janela inteira, com a rua e a lua. Esse tempo todo, e ${c.m} nunca comentou que tinha ficado com o lado melhor. Você riu no escuro.`); } },
    { t: 'Terminar o livro', fx: (G, c) => { S('hap', 7); S('int', 1); return ok(`Você começou da página 112, em voz alta. No fim, contou para ${c.m} quem era o culpado. ${c.mg === 'f' ? 'Ela' : 'Ele'} tinha apostado na governanta. Era a governanta.`); } },
    { t: 'Dormir no meio', fx: () => { S('hap', 6); return ok('No começo pareceu desaforo. Depois pareceu mar. Você acordou atravessad' + o() + ', com um braço de cada lado, e o gato do vizinho no pé.'); } }
  ] });
cena({ id: 'vh_historia', min: 70, max: 98, w: 1.8, cond: () => B.friends().some(p => p.age >= 70 && !p.away), icon: '🧶', title: 'A história do trem', setup: () => ({ p: one(B.friends().filter(p => p.age >= 70 && !p.away)) }),
  text: (G, c) => `${N(c.p)} anda esquecendo umas coisas. A história do trem, não. Conta toda semana, do começo, com o mesmo brilho, e pergunta sempre no mesmo ponto: "Eu já contei essa?"`,
  choices: [
    { t: '"Não. Conta"', fx: (G, c) => { B.bond(c.p, 12); S('hap', 7); S('karma', 3); return ok(`Você já sabe de cor e ri nos lugares certos. Hoje ${N(c.p)} acrescentou um cachorro no vagão. Na próxima semana você vai perguntar pelo cachorro.`); } },
    { t: '"Já, mas eu esqueci o final"', fx: (G, c) => { B.bond(c.p, 13); S('hap', 8); S('karma', 2); return ok(`${N(c.p)} ficou feliz de saber que não era só com ${ele(c.p)} e contou bem devagar, para você guardar. O final é bom. É um trem que chega.`); } },
    { t: 'Contar junto, um pedaço cada um', fx: (G, c) => { B.bond(c.p, 15); S('hap', 9); mem(`Aprendeu de cor a história do trem de ${N(c.p)}`, '🚂', c.p.id); return ok(`Quando ${N(c.p)} para, você continua de onde parou. Já não dá para saber de quem é a história. Hoje um menino ouviu e perguntou se vocês tinham viajado juntos. Os dois disseram que sim.`.replace('Os dois disseram', B.gpar(c.p, 'Os dois disseram', 'As duas disseram'))); } }
  ] });
cena({ id: 'vh_garrafa', min: 67, max: 94, w: 1.4, cond: () => B.friends().filter(p => p.age >= 60).length >= 2, icon: '🍾', title: 'A garrafa do último', setup: () => { const v = B.shuffle(B.friends().filter(p => p.age >= 60)); return { p: v[0], q: v[1] }; },
  text: (G, c) => `No fim de uma festa antiga, você, ${N(c.p)}, ${N(c.q)} e a turma compraram uma garrafa cara, com uma regra: quem ficar por último abre e brinda pelos outros. Hoje ela está na mesa, com pó, no meio de uma roda de olhos.`,
  choices: [
    { t: 'Abrir agora, com todo mundo', fx: (G, c) => { B.bond(c.p, 12); B.bond(c.q, 12); S('hap', 12); mem('Abriu a garrafa do último antes da hora', '🍾'); return ok(`Tinha virado vinagre. Vocês brindaram assim mesmo, fazendo careta, cada um pelo outro, em voz alta e na cara. Se tivessem esperado, alguém ia beber aquilo sem ter com quem reclamar.`); } },
    { t: 'Trocar o rótulo: "quem ficar por último lava os copos"', fx: (G, c) => { B.bond(c.p, 9); B.bond(c.q, 9); S('hap', 9); return ok(`A regra nova foi aprovada por aclamação. ${N(c.q)} disse que, sendo assim, não tinha pressa nenhuma de ganhar, nem de perder.`); } },
    { t: 'Guardar de volta e comprar outra', fx: (G, c) => { B.money(-P(60)); B.bond(c.p, 8); B.bond(c.q, 8); S('hap', 8); return ok(`A cara voltou para o armário. A barata foi aberta, e não chegou ao café. "Essa é a do penúltimo", batizou ${N(c.p)}. Já marcaram a do antepenúltimo.`); } }
  ] });
cena({ id: 'vh_lata', min: 65, max: 96, w: 1.3, cond: G => !(G.ig && G.ig.cap) && !(G.dst && G.dst.c), icon: '🥫', dx: 'O seu envelope de criança', title: 'A lata da turma',
  text: G => `Uma obra na escola achou uma lata enterrada em ${G.birthYear + 8} por uma turma de 8 anos. Dentro, trinta envelopes: "Para eu abrir quando for velho." Um deles tem o seu nome, com uma letra virada ao contrário.`,
  choices: [
    { t: 'Abrir na frente de todo mundo', fx: () => { S('hap', 10); mem('Recebeu uma carta que escreveu aos 8 anos', '🥫'); return ok('"Oi, eu. Você tem cachorro? Você já foi na lua? Se você estiver triste, tem uma bala aqui dentro." Tinha. Você comeu. Estava horrível, e funcionou.'); } },
    { t: 'Abrir sozinho, em casa', cond: () => B.me().g !== 'f', fx: () => soL() }, { t: 'Abrir sozinha, em casa', cond: () => B.me().g === 'f', fx: () => soL() },
    { t: 'Responder e enterrar de novo', fx: () => { S('hap', 9); mem('Respondeu a carta que escreveu aos 8 anos', '🥫'); return ok('Você leu, respondeu no verso e devolveu para a lata, com uma bala nova. Uma turma de 8 anos pôs os envelopes dela por cima. Alguém vai ter trabalho em sessenta anos.'); } }
  ] });
const soL = () => { S('hap', 8); mem('Recebeu uma carta que escreveu aos 8 anos', '🥫'); return ok('Era um desenho: você, bem grande, com uma casa, um sol e uma seta escrito "eu depois". No desenho você estava rindo. Você conferiu no espelho do corredor.'); };
cena({ id: 'vh_caixas', min: 68, max: 94, w: 1.1, rei: 1, icon: '📦', dx: 'Arrumando o armário', title: 'Fica, vai, não sei',
  text: () => `Você separou três caixas para arrumar o armário: FICA, VAI e NÃO SEI. Às seis da tarde, a primeira tinha um chapéu, a segunda estava vazia, e a terceira já era a quarta.`,
  choices: [
    { t: 'Chamar alguém sem coração', fx: () => { const p = one(B.npcs(['neto', 'filho', 'sobrinho', 'amigo']).filter(x => x.age >= 12 && !x.away)); if (p) B.bond(p, 6); S('hap', 7); return ok(`${p ? N(p) : 'A vizinha'} veio decidid${p ? oa(p) : 'a'}: "Isso vai. Isso vai. Isso..." Parou numa caixinha de fósforo com um dente dentro. Vocês não jogaram mais nada fora naquele dia.`); } },
    { t: 'Doar o NÃO SEI sem abrir', fx: () => { S('hap', 6); S('karma', 4); return ok('Quatro caixas foram embora. Meses depois, você viu um rapaz na rua com um casaco seu, dos anos bons. Ficava ótimo nele. O casaco também parecia mais novo.'); } },
    { t: 'Escrever embaixo de cada coisa de quem era', fx: () => { S('hap', 7); S('int', 1); return ok('O chapéu era do seu pai. A colher torta, da sua avó. O cinzeiro ninguém fumava. Você não esvaziou nada, mas agora o armário tem legenda, como museu.'); } }
  ] });
cena({ id: 'vh_ala', min: 65, max: 95, w: 2, cond: G => B.rico(G), icon: '🏛️', dx: 'Uma ala com o seu nome', title: 'Uma ala com o seu nome',
  text: () => `Um hospital, uma universidade e a associação do parque pediram dinheiro na mesma semana. Todos ofereceram pôr o seu nome em alguma coisa. Pela maquete, o hospital tem a parede mais bonita.`,
  choices: [
    { t: () => `A ala do hospital (${R$(P(250000))})`, cond: G => G.money >= P(260000), fx: () => { B.money(-P(250000)); S('karma', 8); S('hap', 7); mem('Construiu uma ala de hospital', '🏥'); return ok('O seu nome ficou em letras de metal na entrada. Na primeira visita, uma criança leu em voz alta, soletrando, e perguntou o que você tinha feito. "A porta", você respondeu.'); } },
    { t: () => `Bolsas, sem nome nenhum (${R$(P(120000))})`, cond: G => G.money >= P(130000), fx: () => { B.money(-P(120000)); S('karma', 9); S('hap', 8); mem('Pagou a faculdade de sete pessoas que não sabem quem foi', '🎓'); return ok('São sete estudantes que não sabem quem paga. Um deles atendeu você numa farmácia e reclamou da mensalidade dos outros. Foi difícil não sorrir.'); } },
    { t: () => `O banheiro do parque (${R$(P(30000))})`, cond: G => G.money >= P(30000), fx: () => { B.money(-P(30000)); S('karma', 6); S('hap', 10); mem('Tem um banheiro público com o próprio nome', '🚻'); return ok(`O banheiro mais limpo do país se chama "${B.me().first} ${B.me().last}". Tem flor, papel e porta que tranca. Das três propostas, é a única de que as pessoas saem agradecendo.`); } },
    { t: 'Guardar os três folhetos', fx: () => { S('hap', 2); return 'Os folhetos ficaram na gaveta, junto com a garantia da geladeira. A associação do parque ligou para agradecer a atenção, que foi pouca.'; } }
  ] });
cena({ id: 'vh_noventa', min: 88, max: 115, w: 3, rei: 1, icon: '🎖️', dx: 'A pessoa mais velha da rua', title: () => g('Decano da rua', 'Decana da rua'),
  text: G => `Dona Amélia, do 40, se foi aos ${G.me.age + 7}. Uma comissão veio à sua porta, de roupa boa, comunicar: a partir de hoje, a pessoa mais velha da rua é você. Trouxeram uma cadeira.`,
  choices: [
    { t: 'Aceitar e baixar um decreto', fx: () => { S('hap', 11); mem('Virou a pessoa mais velha da rua', '🎖️'); return ok('Decreto número 1: ninguém almoça sozinho no domingo. Revogam-se as disposições em contrário. Está sendo cumprido, inclusive pelo dono do carro de som.'); } },
    { t: 'Dizer que tem gente mais velha no 112', fx: () => { S('hap', 8); return ok('Foram conferir. Seu Baltazar, do 112, jurou ter 85. Mostrou até documento. Tinha rasurado. Agora vocês dividem o cargo, em dias alternados, e um fiscaliza a idade do outro.'); } },
    { t: 'Contar como era a rua antes da rua', fx: () => { S('hap', 10); S('karma', 2); return ok('Era um caminho de terra, com um cavalo que só parava em casa de gente boa. As crianças quiseram saber quais. Você apontou uma por uma. Na sua, disse que ele parava duas vezes.'); } }
  ] });

// ======================================================================
// NA PRISÃO
// ======================================================================
cena({ id: 'vh_pris1', prison: true, min: 65, max: 100, w: 2, icon: '🗝️', dx: 'Conselhos na cela', title: 'Causas perdidas',
  text: () => `Os mais novos descobriram que você já viveu bastante e fizeram fila na porta da cela, no banho de sol. O primeiro quer saber se escreve para a ex. O segundo quer saber se responde à mãe. O terceiro só quer ficar perto.`,
  choices: [
    { t: 'Atender um por um', fx: () => { S('hap', 7); S('karma', 3); return ok('Para a ex, não. Para a mãe, hoje ainda. O terceiro voltou no dia seguinte, sentou no mesmo lugar e, no fim da semana, disse o nome.'); } },
    { t: 'Ensinar a escrever carta', fx: () => { S('hap', 7); S('karma', 3); B.skill('escrita', 4); return ok('Você só tinha uma regra: começar pelo que dói menos. Em dois meses, o correio do presídio precisou de mais um funcionário.'); } },
    { t: 'Dizer que, se soubesse, não estava ali', fx: () => { S('hap', 5); return 'Riram, e ninguém saiu da fila. "É por isso mesmo", disse o primeiro. "Quem acertou tudo não sabe explicar."'; } }
  ] });
cena({ id: 'vh_pris2', prison: true, min: 65, max: 100, w: 2, icon: '🍅', title: 'Um tomateiro no pátio',
  text: () => `Numa rachadura do pátio, onde bate sol das onze ao meio-dia, nasceu um tomateiro. Veio por conta própria. O guarda mandou arrancar até sexta. Hoje é terça, e você é a única pessoa ali que já teve horta.`,
  choices: [
    { t: 'Pedir ao guarda até a primeira fruta', fx: () => { S('hap', 8); B.skill('jardinagem', 5); return ok('Ele deu um mês. Vieram dois tomates. Um foi dividido em quarenta, com uma régua. O outro você deixou na mesa do guarda, sem bilhete.'); } },
    { t: 'Mudar para um balde de tinta', fx: () => { S('hap', 7); B.skill('jardinagem', 5); return ok('O balde anda pelo pátio atrás do sol, empurrado por quem estiver mais perto. Tem gente que nunca cuidou de nada na vida e pergunta por ele antes de dormir.'); } },
    { t: 'Colher as sementes e ensinar', fx: () => { S('hap', 8); S('karma', 3); return ok('Na sexta arrancaram o pé. As sementes já estavam secando em dezenove celas, dentro de dezenove livros. Na primavera, a rachadura vai ter companhia.'); } }
  ] });
})();
