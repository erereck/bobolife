/* BoboLife — Velhice com assunto: os recomeços (fios em capítulos). CARREGAR DEPOIS de avos.js.
   Cada capítulo só sai com o anterior vivido; VH.FIM[fio] = { ic, t, s: f => andamento, z: f => como terminou } */
'use strict';
(function () {
const B = window.B, VH = B && B.sys && B.sys.avos;
if (!VH) return;
const { P, R$, S, ok, one, N, ele, Ele, dele, oa, seu, rot, Rot, netos, L, fp, tx } = VH.h;
const { anda, fecha, fio, quem, marca, FIM } = VH;
const cena = VH.cena, o = () => B.o(), g = (m, f) => B.g(m, f), gp = B.gp;
const v = (k, i) => { const f = fio(k); return f ? f.v[i] : null; };
const ult = f => f.v[f.v.length - 1];
const mem = (t, i, id) => B.memory(t, i, id);

// ======================================================================
// RAIA 4: aprender a nadar
// ======================================================================
FIM.raia = { ic: '🏊', t: 'Raia 4', s: f => ['', 'Você já entrou na água. Falta soltar a borda', 'Já boia. Falta o fundo', 'Já atravessa a piscina. Falta o mar'][f.c] || '', z: f => (f.c >= 4 ? ['Nadou até depois da arrebentação', 'Levou outra pessoa para o mar pela primeira vez', 'Boiou no mar, olhando para cima'][ult(f)] : 'Começou a aprender a nadar') };
const CR = () => ['Cecília', 'Marina', 'Teresa', 'Alice', 'Joana'].find(n => n !== B.G.me.first && !B.G.npcs.some(p => p.first === n)) || 'Cecília'; // a colega de 7 anos não pode ter o nome da sua filha
cena({ id: 'vh_raia1', ini: 'raia', min: 66, max: 84, fis: 1, w: 1.3, menu: ['Aprender a nadar', 'Turma das sete, com gente de 7 anos'], icon: '🏊', dx: 'Aula de natação', title: 'Turma de iniciantes',
  text: () => `Piscina pública, sete da manhã. A turma tem cinco crianças de 7 anos, você e uma touca que aperta. Você passou a vida dizendo que só ia "molhar o pé". A professora Kátia mandou todo mundo sentar na borda.`,
  choices: [
    { t: 'Entrar pela escadinha', fx: () => { anda('raia', 1, 0); S('hap', 4); S('hea', 1); return ok(`Você passou a aula com as duas mãos na borda. ${CR()}, de 7 anos, segurou do seu lado, por solidariedade.`); } },
    { t: 'Pular de uma vez', fx: () => { anda('raia', 1, 1); S('hap', 6); return ok('Você pulou, bebeu meia piscina e apareceu do outro lado da raia sem saber como. As crianças aplaudiram. A professora pediu para não repetir.'); } },
    { t: 'Assistir da arquibancada, de touca', fx: () => { anda('raia', 1, 2); return `Você viu a aula inteira da arquibancada. Na saída, ${CR()}, de 7 anos, avisou: "Amanhã é na água, tá?"`; } }
  ] });
cena({ id: 'vh_raia2', fio: ['raia', 2], fis: 1, icon: '🛟', dx: 'Aula de boiar', title: 'Boiar',
  text: () => `${v('raia', 0) === 2 ? 'Dessa vez você entrou. ' : ''}"Para boiar é só não fazer nada", explicou a professora Kátia. Você nunca não fez nada na vida.`,
  choices: [
    { t: 'Confiar na mão da professora', fx: () => { anda('raia', 2, 0); S('hap', 7); B.skill('natacao', 5); return ok('Ela contou até dez com a mão nas suas costas. No doze, você perguntou se podia parar. Ela tinha tirado a mão no três.'); } },
    { t: 'Levar um espaguete de espuma', fx: () => { anda('raia', 2, 1); S('hap', 5); B.skill('natacao', 3); return ok('Você boiou abraçad' + o() + ' num espaguete amarelo por quarenta minutos. Dormiu nos últimos dez. O salva-vidas anotou como recorde.'); } },
    { t: () => `Apostar com ${CR()} quem boia mais`, fx: () => { anda('raia', 2, 2); S('hap', 7); B.skill('natacao', 5); return ok(`${CR()} ganhou por seis minutos e contou o truque: "É só pensar no almoço." Você pensou em macarrão e parou de afundar.`); } }
  ] });
cena({ id: 'vh_raia3', fio: ['raia', 3], fis: 1, icon: '🌊', dx: 'A travessia da piscina', title: 'Os treze metros sem pé',
  text: () => `A raia 4 tem 25 metros. Nos primeiros doze dá pé. Nos outros treze, não. ${CR()} já atravessou e está do outro lado, de braços cruzados, esperando você.`,
  choices: [
    { t: 'Ir direto, sem parar', fx: G => { const b = L(0.45 + G.me.hea / 200); anda('raia', 3, 0); S('hap', b ? 11 : 5); S('hea', b ? 2 : -1); B.skill('natacao', 8); if (b) mem('Atravessou uma piscina inteira a nado', '🏊'); return b ? ok(`Você encostou na parede do outro lado e abriu os olhos. ${CR()} descruzou os braços: "Demorou." Depois deu a mão, molhada, para você apertar.`) : 'No metro 19 você virou de costas e pediu um minuto. A piscina inteira esperou o seu minuto. Você chegou, por etapas.'; } },
    { t: 'Ir parando na corda', fx: () => { anda('raia', 3, 1); S('hap', 8); S('hea', 1); B.skill('natacao', 6); mem('Atravessou uma piscina inteira a nado', '🏊'); return ok('Foram quatro paradas. Numa delas você conversou com o senhor da raia 5, que também estava parado e também fingia que era de propósito.'); } },
    { t: 'Ir de costas, olhando o teto', fx: () => { anda('raia', 3, 2); S('hap', 9); S('hea', 1); B.skill('natacao', 6); mem('Atravessou uma piscina inteira a nado, de costas', '🏊'); return ok('O teto da piscina tem 41 telhas e uma pipa presa desde sabe-se lá quando. Você bateu a cabeça na chegada, e foi a pancada mais feliz do ano.'); } }
  ] });
cena({ id: 'vh_raia4', fio: ['raia', 4], fis: 1, icon: '🏖️', title: 'Agora tem onda',
  setup: () => ({ p: one(netos(7, 40)) || B.partner() || one(B.friends()) || null }),
  text: () => `A turma marcou uma excursão para a praia. ${CR()}, que agora é da turma grande, foi só para ver. Você já conhecia o mar, mas do tornozelo para baixo.`,
  choices: [
    { t: 'Ir até depois da arrebentação', fx: G => { fecha('raia', 4, 0); S('hap', 14); S('hea', G.me.hea > 45 ? 2 : -1); mem('Nadou no mar até depois da arrebentação', '🌊'); return ok('Depois da última onda o mar fica quieto. Você não sabia disso. Uma vida inteira olhando da areia, e essa parte não aparecia.'); } },
    { t: (G, c) => `Levar ${N(c.p)} pela mão`, cond: (G, c) => !!c.p, fx: (G, c) => { fecha('raia', 4, 1); S('hap', 12); B.bond(c.p, 12); mem(`Entrou no mar de mão dada com ${N(c.p)}`, '🌊', c.p.id); return ok(`${N(c.p)} também só molhava o pé. Você disse: "É só pensar no almoço." ${B.gpar(c.p, 'Boiaram os dois', 'Boiaram as duas')}, falando de macarrão.`); } },
    { t: 'Só boiar, olhando para cima', fx: () => { fecha('raia', 4, 2); S('hap', 13); mem('Boiou no mar pela primeira vez', '🌊'); return ok('Você boiou uma tarde inteira. Uma gaivota achou que você era lugar de pousar. Era.'); } }
  ] });

// ======================================================================
// O VIZINHO DE 9 ANOS
// ======================================================================
FIM.viz = { ic: '📋', t: 'A entrevista', s: f => { const p = B.npc(f.p); return p ? `${N(p)}, ${B.anos(p.age)}, ${gp(p, 'vizinho', 'vizinha')} de porta e ${gp(p, 'amigo', 'amiga')} de cozinha` : ''; }, z: f => { const p = B.npc(f.p); return p && f.c >= 4 ? `Fez amizade com ${N(p)}, que tinha 9 anos` : ''; } };
cena({ id: 'vh_viz1', ini: 'viz', min: 65, max: 80, w: 1.4, icon: '📋', dx: 'Entrevista com você', title: 'Tocaram a campainha',
  setup: G => { const p = B.newNpc({ rel: 'conhecido', age: 9, bond: 45 }); p.vhv = G.year; return { p }; },
  text: (G, c) => `Era ${N(c.p)}, 9 anos, ${B.sys.home && B.sys.home.predio && B.sys.home.predio(G) ? 'do andar de baixo' : 'da casa de trás'}, com uma prancheta. "Trabalho da escola: entrevistar uma pessoa antiga." Olhou para você de cima a baixo. "Minha mãe deixou até as seis."`,
  choices: [
    { t: 'Responder tudo, com detalhes', fx: (G, c) => { anda('viz', 1, 0, { p: c.p.id }); B.bond(c.p, 20); S('hap', 7); return ok(`Eram cinco perguntas. Às seis em ponto vocês estavam na segunda. ${N(c.p)} tirou dez e levou bronca por escrever "pessoa antiga" na capa.`); } },
    { t: 'Fazer as perguntas de volta', fx: (G, c) => { anda('viz', 1, 1, { p: c.p.id }); B.bond(c.p, 24); S('hap', 7); return ok(`${N(c.p)} tem medo de elevador, três dentes guardados e uma teoria sobre a professora. Entregou o trabalho com duas entrevistas, uma delas ${dele(c.p)} mesm${oa(c.p)}.`); } },
    { t: `"Antiga é a cadeira"`, fx: (G, c) => { anda('viz', 1, 2, { p: c.p.id }); B.bond(c.p, 18); S('hap', 6); return ok(`${N(c.p)} anotou: "Não gosta de ser chamad${o()} de antig${o()}. A cadeira tem 60 anos." Aí sentou na cadeira e perguntou se tinha biscoito.`); } }
  ] });
cena({ id: 'vh_viz2', fio: ['viz', 2], cond: () => { const p = quem('viz'); return !!p && p.age >= 11 && p.age <= 13; }, icon: '🎒', dx: 'Fuga para a sua casa', title: 'Asilo político', setup: () => ({ p: quem('viz') }),
  text: (G, c) => `${N(c.p)}, agora com ${c.p.age}, apareceu com a mochila nas costas e um boletim dobrado em oito. "Posso morar aqui até segunda?"`,
  choices: [
    { t: (G, c) => `Ligar para a mãe, com ${N(c.p)} ouvindo`, fx: (G, c) => { anda('viz', 2, 0); B.bond(c.p, 6); S('karma', 2); return ok(`A mãe já sabia. Estava esperando para ver quanto tempo ${N(c.p)} ia aguentar. Jantaram os três na sua cozinha, e o assunto foi a sobremesa.`); } },
    { t: 'Esconder o boletim atrás do arroz', fx: (G, c) => { anda('viz', 2, 1); B.bond(c.p, 14); return `Durou um dia. A mãe veio pedir um copo de arroz. ${B.gpar(c.p, 'Vocês dois', 'Vocês duas')} levaram bronca, na mesma cozinha, na mesma altura de voz.`; } },
    { t: 'Abrir o caderno e estudar junto', fx: (G, c) => { anda('viz', 2, 2); B.bond(c.p, 12); S('int', 1); S('hap', 4); return ok(`${B.gpar(c.p, 'Vocês dois', 'Vocês duas')} empacaram na mesma fração. Resolveram com uma pizza de verdade. ${N(c.p)} recuperou a nota, e você recuperou a fração.`); } }
  ] });
cena({ id: 'vh_viz3', fio: ['viz', 3], cond: () => { const p = quem('viz'); return !!p && p.age >= 14 && p.age <= 16; }, icon: '🛍️', dx: 'Encontro na esquina', title: 'Na frente dos amigos', setup: () => ({ p: quem('viz') }),
  text: (G, c) => `${N(c.p)} tem ${c.p.age} anos e estava na esquina com os amigos. Você vinha da feira, de chapéu, com um pé de alface saindo da sacola. ${Ele(c.p)} viu você. Você viu que ${ele(c.p)} viu.`,
  choices: [
    { t: 'Passar reto, para ajudar', fx: (G, c) => { anda('viz', 3, 0); B.bond(c.p, 8); return ok(`Você passou reto, muito profissional. Dez minutos depois, ${N(c.p)} tocou a campainha: "Obrigad${oa(c.p)}. Mas não precisava." Ficou para o café.`); } },
    { t: 'Dar tchau com o braço inteiro', fx: (G, c) => { anda('viz', 3, 1); B.bond(c.p, 4); S('hap', 4); return ok(`${N(c.p)} ficou da cor de um tomate. Um dos amigos perguntou quem era. Houve um silêncio, e ${ele(c.p)} disse: "É ${g('meu amigo', 'minha amiga')}."`); } },
    { t: 'Pedir ajuda com as sacolas', fx: (G, c) => { anda('viz', 3, 2); B.bond(c.p, 7); S('hap', 5); return ok(`Vieram os quatro carregando. Comeram seis bananas no caminho e o bolo na chegada. Agora aparecem até quando ${N(c.p)} não vem.`); } }
  ] });
cena({ id: 'vh_viz4', fio: ['viz', 4], cond: () => { const p = quem('viz'); return !!p && p.age >= 18; }, icon: '🔑', dx: 'A despedida da vizinhança', title: 'A chave reserva', setup: () => ({ p: quem('viz') }),
  text: (G, c) => `${N(c.p)} vai estudar em outra cidade. Veio devolver a chave reserva da sua casa, que estava com ${ele(c.p)} desde os 11, "para emergência de biscoito".`,
  choices: [
    { t: '"Fica com a chave"', fx: (G, c) => { fecha('viz', 4, 0); c.p.rel = 'amigo'; B.bond(c.p, 20); S('hap', 8); mem(`${N(c.p)}, que tinha 9 anos, ficou com a chave da sua casa`, '🔑', c.p.id); return ok(`${N(c.p)} guardou a chave sem dizer nada. Em julho, você ouviu a porta abrir e uma voz perguntar se tinha biscoito.`); } },
    { t: 'Dar a cadeira antiga para levar', fx: (G, c) => { fecha('viz', 4, 1); c.p.rel = 'amigo'; B.bond(c.p, 18); S('hap', 7); mem(`${N(c.p)} foi para a faculdade levando a sua cadeira`, '🪑', c.p.id); return ok(`A cadeira foi amarrada no teto do carro. Na foto da república, ela está no meio da sala. Ninguém senta, só ${N(c.p)}.`); } },
    { t: 'Pegar a prancheta: agora é você que entrevista', fx: (G, c) => { fecha('viz', 4, 2); c.p.rel = 'amigo'; B.bond(c.p, 20); S('hap', 9); mem(`Entrevistou ${N(c.p)}, nove anos depois`, '📋', c.p.id); return ok(`Primeira pergunta: "O que você aprendeu com uma pessoa antiga?" ${N(c.p)} pensou, contou nos dedos e pediu mais tempo. Às seis em ponto vocês estavam na segunda.`); } }
  ] });

// ======================================================================
// O BANCO DA PRAÇA (vai parar na Justiça)
// ======================================================================
FIM.banco = { ic: '🪵', t: 'Você contra o município', s: f => (f.c === 1 ? 'Objeto da ação: um banco de praça' : 'Falta sair a sentença'), z: f => (f.c >= 3 ? (f.g ? 'Ganhou na Justiça o banco da praça' : 'Perdeu na Justiça e levou o banco para casa') : '') };
cena({ id: 'vh_banco1', ini: 'banco', min: 65, max: 90, w: 1.4, icon: '🪵', dx: 'O seu banco da praça', title: 'Um X no seu banco',
  text: () => `A prefeitura marcou com um X de tinta o banco verde da praça, aquele embaixo da árvore. Vai virar um totem de autoatendimento. "É só um banco", disse o rapaz da prancheta. Você estava sentad${o()} nele.`,
  choices: [
    { t: 'Continuar sentado', cond: () => B.me().g !== 'f', fx: () => fica() }, { t: 'Continuar sentada', cond: () => B.me().g === 'f', fx: () => fica() },
    { t: 'Fazer um abaixo-assinado', fx: () => { anda('banco', 1, 1); S('hap', 5); return ok('Foram 412 assinaturas, uma delas a pata de um cachorro. A prefeitura pediu para reconhecer firma. O cachorro foi.'); } },
    { t: 'Entrar na Justiça', fx: () => { anda('banco', 1, 2); S('hap', 5); return ok('O defensor público perguntou qual era o dano. Você levou o rapaz para sentar lá às cinco da tarde. Ele ficou até as seis e aceitou a causa.'); } }
  ] });
const fica = () => { anda('banco', 1, 0); S('hap', 5); return ok('Você ficou até escurecer, e voltou no dia seguinte. Trouxeram café, marmita e um guarda-chuva. No terceiro dia, o rapaz da prancheta sentou junto.'); };
cena({ id: 'vh_banco2', fio: ['banco', 2], icon: '⚖️', dx: 'O processo do banco da praça', title: 'Audiência',
  text: () => `"Processo 0014, objeto: um banco", leu a juíza, e leu de novo. A procuradora da prefeitura mostrou um laudo: "assento sem valor econômico". A juíza perguntou se você tinha provas.`,
  choices: [
    { t: 'Chamar a turma da praça como testemunha', fx: () => { anda('banco', 2, 0); S('hap', 6); return ok('Vieram nove testemunhas. Seis se contradisseram, duas dormiram e uma pediu para voltar outro dia. A juíza anotou que nunca tinha visto tanta gente falar a verdade tão mal.'); } },
    { t: 'Mostrar a marca que você fez nele', fx: () => { anda('banco', 2, 1); S('hap', 6); return ok('A terceira ripa tem uma curva. A perícia mediu, com paquímetro, e concluiu que ela só encaixa numa pessoa da cidade.'); } },
    { t: 'Pedir para a juíza sentar nele', fx: () => { anda('banco', 2, 2); S('hap', 8); return ok('A audiência continuou na praça. A juíza sentou, tirou o sapato e não falou nada por sete minutos. Consta em ata: "silêncio".'); } }
  ] });
cena({ id: 'vh_banco3', fio: ['banco', 3], icon: '📜', dx: 'O banco da praça ficou', title: 'A sentença',
  setup: () => ({ g: L(0.55 + (v('banco', 0) === 1 ? 0.08 : 0) + [0.1, 0.05, 0.2][v('banco', 1) || 0]) }),
  text: (G, c) => c.g ? `Ganhou. São catorze páginas, e a que importa é a última: o banco fica "enquanto houver quem se sente". O rapaz da prancheta veio trazer a notícia correndo.` : `Perdeu. O município provou que o banco é do município. Mas a juíza pôs uma linha no fim: "Que se avise à parte autora o dia e a hora do descarte."`,
  choices: [
    { t: 'Pôr uma plaquinha', cond: (G, c) => c.g, fx: () => { fecha('banco', 3, 0, { g: 1 }); marca('banco', 0); S('hap', 11); mem('Ganhou na Justiça um banco de praça', '🪵'); return ok('A plaquinha diz: "Sente. Deu trabalho." Todo dia tem alguém tirando foto e, o que é melhor, sentando.'); } },
    { t: 'Não pôr nada e sentar', cond: (G, c) => c.g, fx: () => { fecha('banco', 3, 1, { g: 1 }); marca('banco', 1); S('hap', 11); mem('Ganhou na Justiça um banco de praça', '🪵'); return ok('Você sentou às cinco da tarde, como sempre. Um casal novo pediu licença para dividir. Você chegou para o lado, com catorze páginas de razão.'); } },
    { t: 'Ir na hora marcada, com um carrinho', cond: (G, c) => !c.g, fx: () => { fecha('banco', 3, 2, { g: 0 }); marca('banco', 2); S('hap', 7); mem('Salvou do lixo o banco da praça', '🪵'); return ok('O rapaz da prancheta deixou o banco na calçada e virou de costas por cinco minutos. Hoje ele está na sua porta, com o X e tudo. Já tem fila às cinco.'); } },
    { t: 'Sentar no totem', cond: (G, c) => !c.g, fx: () => { fecha('banco', 3, 3, { g: 0 }); S('hap', 5); mem('Perdeu um banco e ganhou um totem', '🪵'); return 'O totem dá senha, imprime conta e não tem encosto. A turma passou a sentar em volta dele. Ninguém nunca pediu uma senha.'; } }
  ] });
VH.ECO.banco = { min: 3, t: (h, i) => [`Você cansou no meio de uma praça e sentou num banco verde com uma plaquinha: "Sente. Deu trabalho." Era ${h.g === 'f' ? 'da sua mãe' : 'do seu pai'}. Você ficou até escurecer.`, `Você sentou no banco verde da praça às cinco da tarde. A terceira ripa tem uma curva. Encaixou em você.`, `O banco verde ${h.dn} continua na porta da casa, com o X de tinta. A rua inteira ainda usa. Alguém trocou uma ripa e não disse quem foi.`][i] };

// ======================================================================
// A BANDA DA PRAÇA
// ======================================================================
const INS = ['a tuba', 'o triângulo', 'os pratos'];
FIM.banda = { ic: '🎺', t: 'A banda da praça', s: f => `Você toca ${INS[f.v[0]]}, às terças`, z: f => (f.c >= 3 ? ['Regeu a banda da praça por uma noite', 'Passou a batuta para uma menina de 13 anos', `Regeu a banda e tocou ${INS[f.v[0]]} ao mesmo tempo`][f.v[2]] : `Tocou ${INS[f.v[0]]} na banda da praça`) };
cena({ id: 'vh_banda1', ini: 'banda', min: 65, max: 84, w: 1.2, menu: ['Entrar na banda da praça', 'Ensaio às terças. Sobrou instrumento'], icon: '🎺', dx: 'A banda da praça', title: 'Sobrou pouca coisa no armário',
  text: () => `A banda da praça ensaia às terças e está com falta de gente. O maestro Nicanor abriu o armário e mostrou o que tinha sobrado. "Não precisa saber tocar", disse ele. "Precisa vir."`,
  choices: [
    { t: 'A tuba', fx: () => { anda('banda', 1, 0); S('hap', 6); return ok('A tuba pesa mais do que parece e soa como um navio pedindo desculpa. Você levou para casa. A casa agora tem um navio.'); } },
    { t: 'O triângulo', fx: () => { anda('banda', 1, 1); S('hap', 6); return ok('São três notas por música. O maestro explicou que o difícil é esperar 94 compassos sem se distrair. Você se distraiu no 60.'); } },
    { t: 'Os pratos', fx: () => { anda('banda', 1, 2); S('hap', 7); return ok('No primeiro ensaio você bateu na hora errada, com muita convicção. Metade da banda achou que era o fim e guardou o instrumento.'); } }
  ] });
cena({ id: 'vh_banda2', fio: ['banda', 2], icon: '🎼', dx: 'O seu solo na banda', title: 'Oito compassos só seus',
  text: () => `O maestro Nicanor escreveu um solo de oito compassos para ${INS[v('banda', 0)]}. Vai ser no coreto, domingo, para umas doze pessoas e o carrinho de pipoca.`,
  choices: [
    { t: 'Ensaiar em casa todo dia', fx: () => { const p = B.partner(); anda('banda', 2, 0); S('hap', 7); if (p) B.bond(p, -3); return ok(`Você ensaiou tanto que ${p ? N(p) : 'o vizinho de cima'} assobiava o solo no banho. No domingo saiu perfeito, e quem mais bateu palma foi ${p ? N(p) : 'ele'}, de alívio.`); } },
    { t: 'Improvisar na hora', fx: () => { const b = L(0.5); anda('banda', 2, 1); S('hap', b ? 9 : 4); return b ? ok('Os oito compassos viraram vinte e dois. O maestro largou a batuta e ficou só olhando. O pipoqueiro parou de vender.') : 'Os oito compassos viraram três. A banda entrou em seguida, bem alto, como quem cobre alguém com um cobertor.'; } },
    { t: 'Dividir o solo com o pipoqueiro', fx: () => { anda('banda', 2, 2); S('hap', 8); return ok('Ele entrou com a tampa da panela, no tempo certo. Foram dois bis. Hoje o carrinho de pipoca tem estante de partitura.'); } }
  ] });
cena({ id: 'vh_banda3', fio: ['banda', 3], icon: '🪄', dx: 'Regendo a banda da praça', title: 'A batuta',
  text: () => `Aniversário da cidade, coreto cheio. Meia hora antes, o maestro Nicanor quebrou os óculos e não enxerga nem a banda. Estendeu a batuta na sua direção. Pelo menos ele acha que era você.`,
  choices: [
    { t: 'Reger', fx: () => { const b = L(0.6); fecha('banda', 3, 0); S('hap', b ? 13 : 8); mem('Regeu a banda da praça no aniversário da cidade', '🪄'); return ok(b ? 'Você levantou o braço, e trinta pessoas respiraram junto. Ninguém tinha avisado que é isso que o maestro ganha.' : 'A banda começou num andamento e você em outro. Vocês se encontraram na segunda parte, como velhos conhecidos. O povo pediu bis da segunda parte.'); } },
    { t: 'Passar para a clarinetista de 13 anos', fx: () => { fecha('banda', 3, 1); S('hap', 11); S('karma', 3); mem('Passou a batuta para uma menina de 13 anos', '🪄'); return ok(`A clarinetista ficou branca, subiu no caixote e regeu de olho fechado. Você voltou para o seu lugar e ${v('banda', 0) === 1 ? 'contou, pela primeira vez, os 94 compassos sem errar' : 'errou uma entrada, de tanto olhar para ela'}.`); } },
    { t: () => `Reger e tocar ${INS[v('banda', 0)] || 'junto'}`, fx: () => { const i = v('banda', 0); fecha('banda', 3, 2); S('hap', 12); mem('Regeu a banda e tocou ao mesmo tempo', '🪄'); return ok(['Você regeu com o bocal da tuba. A banda obedeceu mais do que ao maestro, talvez por medo.', 'Você regeu com o ferrinho do triângulo. Brilhava mais que a batuta, e a banda foi atrás do brilho.', 'Reger com dois pratos nas mãos tem um problema: toda vez que você dá a entrada, o mundo acaba. Foi a melhor versão do hino.'][i]); } }
  ] });

// ======================================================================
// PALAVRAS CRUZADAS: amor tardio (ou uma amizade daquelas)
// ======================================================================
FIM.amor = { ic: '✏️', t: 'Palavras cruzadas', s: f => (f.c === 1 ? 'Alguém preenche as horizontais. Você, as verticais' : `Com ${N(B.npc(f.p) || { first: 'alguém' })}, às quintas, na mesa do fundo`), z: f => { const p = f.p && B.npc(f.p); return !p || f.c < 3 ? '' : f.v[2] === 1 ? `Achou ${N(p)} nas palavras cruzadas, e deu AMIZADE` : `Achou ${N(p)} nas palavras cruzadas, e deu NAMORAR`; } };
const semPar = () => !B.partner() && !(B.sys.senior && B.G.sn && B.G.sn.crush && B.npc(B.G.sn.crush) && B.npc(B.G.sn.crush).alive);
const noBaile = () => { const f = B.G.flags; return f.s_baile >= 1 && f.s_baile < 99 && B.G.year - (f.s_baile_y || 0) <= 4; };
cena({ id: 'vh_amor1', ini: 'amor', min: 65, max: 86, w: 1.8, cond: () => semPar() && !noBaile(), icon: '✏️', dx: 'Alguém nas suas palavras cruzadas', title: 'Só as horizontais',
  text: () => `O jornal da padaria é de todo mundo. Faz um mês que alguém preenche as horizontais das palavras cruzadas, a lápis, e deixa as verticais em branco. Tem a letra bonita. E sempre erra nome de rio.`,
  choices: [
    { t: 'Preencher as verticais', fx: () => { anda('amor', 1, 0); S('hap', 6); return ok('Você fez as verticais e pôs o jornal no mesmo lugar. No dia seguinte, no canto da página, um tracinho a lápis: um sorriso.'); } },
    { t: 'Corrigir o rio, com educação', fx: () => { anda('amor', 1, 1); S('hap', 5); return ok('Você apagou o rio errado e escreveu o certo, bem fraquinho. No dia seguinte tinha outro rio errado. Era de propósito.'); } },
    { t: 'Deixar um recado na margem', fx: () => { anda('amor', 1, 2); S('hap', 6); return ok('Você escreveu: "Quem é?" A resposta veio na edição seguinte: "Quatro letras, com chapéu." Você passou a manhã olhando para todo mundo de chapéu.'); } }
  ] });
cena({ id: 'vh_amor2', fio: ['amor', 2], cond: () => semPar(), icon: '☕', dx: 'O encontro das cruzadas', title: 'Quinta, dez horas',
  setup: G => { const gg = B.sys.people && B.sys.people.prefG ? B.sys.people.prefG() : g('f', 'm'); const p = B.newNpc({ rel: 'conhecido', g: gg, age: B.clamp(G.me.age + B.rand(-5, 5), 62, 92), bond: 55 }); p.job = gp(p, 'Aposentado', 'Aposentada'); return { p }; },
  text: (G, c) => `Hoje veio uma linha a mais, fora do diagrama: QUINTA, DEZ HORAS, MESA DO FUNDO. Quem estava lá era ${N(c.p)}, ${c.p.age} anos, com dois lápis apontados e um chapéu na cadeira ao lado.`,
  choices: [
    { t: 'Levar a borracha', fx: (G, c) => { anda('amor', 2, 0, { p: c.p.id }); B.bond(c.p, 14); S('hap', 8); return ok(`${N(c.p)} olhou para a borracha e riu com o corpo todo. Fizeram a página inteira. Erraram os rios juntos.`); } },
    { t: 'Chegar antes e fingir que lia', fx: (G, c) => { anda('amor', 2, 1, { p: c.p.id }); B.bond(c.p, 11); S('hap', 7); return ok(`O jornal estava de cabeça para baixo. ${N(c.p)} sentou, virou a folha para você e não comentou. Comenta até hoje.`); } },
    { t: 'Dividir um pão na chapa', fx: (G, c) => { anda('amor', 2, 2, { p: c.p.id }); B.bond(c.p, 13); S('hap', 8); return ok(`${N(c.p)} empurrou a metade maior para o seu lado. Você empurrou de volta. O pão esfriou nesse vai e vem.`); } }
  ] });
cena({ id: 'vh_amor3', fio: ['amor', 3], cond: () => semPar() && !!quem('amor'), icon: '💛', dx: 'O pedido na cruzadinha', title: 'Sete letras', setup: () => ({ p: quem('amor') }),
  text: (G, c) => `Você e ${N(c.p)} acabaram com as cruzadas da padaria, do dentista e do posto. Hoje ${ele(c.p)} desenhou uma, com uma linha só. Sem tirar os olhos do papel, leu a dica: "O que a gente está fazendo aqui. Sete letras."`,
  choices: [
    { t: 'Escrever N-A-M-O-R-A-R', fx: (G, c) => { anda('amor', 3, 0); c.p.rel = 'namorado'; c.p.together = 0; B.bond(c.p, 22); S('hap', 15); const w = B.allNpcs('conjuge').find(x => !x.alive); mem(`Começou a namorar ${N(c.p)} por palavras cruzadas`, '✏️', c.p.id); return ok(`Coube. ${N(c.p)} conferiu letra por letra e guardou a ponta do lápis no bolso.${w ? ` À noite você contou para a foto ${w.g === 'f' ? 'da' : 'do'} ${N(w)}, na cômoda. A foto não fez objeção.` : ''}`); } },
    { t: 'Escrever A-M-I-Z-A-D-E', fx: (G, c) => { fecha('amor', 3, 1); c.p.rel = 'melhoramigo'; if (B.npcs('melhoramigo').length > 1) c.p.rel = 'amigo'; B.bond(c.p, 25); S('hap', 11); mem(`${N(c.p)} virou ${gp(c.p, 'amigo', 'amiga')} de cruzadas para o resto da vida`, '✏️', c.p.id); return ok(`Também tem sete. ${N(c.p)} contou, sorriu e disse: "Serve muito bem." Toda quinta, dez horas, mesa do fundo.`); } },
    { t: 'Pedir uma dica', fx: (G, c) => { anda('amor', 3, 2); c.p.rel = 'namorado'; c.p.together = 0; B.bond(c.p, 18); S('hap', 13); mem(`Começou a namorar ${N(c.p)} por palavras cruzadas`, '✏️', c.p.id); return ok(`"Começa com N", disse ${N(c.p)}, e a orelha ${dele(c.p)} ficou vermelha. Você já sabia. Só queria ouvir a letra.`); } }
  ] });
cena({ id: 'vh_amor4', fio: ['amor', 4], cond: () => { const p = quem('amor'); return !!p && ['namorado', 'noivo'].includes(p.rel); }, icon: '🏠', dx: 'Morar junto ou não', title: 'Duas casas', setup: () => ({ p: quem('amor') }),
  text: (G, c) => `${N(c.p)} tem uma casa com quarenta anos de coisa dentro. Você também. Os filhos dos outros já deram opinião. Falta a de vocês.`,
  choices: [
    { t: 'Cada um na sua, escova de dente nas duas', fx: (G, c) => { fecha('amor', 4, 0); B.bond(c.p, 14); S('hap', 9); return ok(`Combinaram: quarta e fim de semana. Nos outros dias, vocês se ligam às nove e reclamam da mesma novela, cada um no seu sofá.`); } },
    { t: 'Casar na padaria', fx: (G, c) => { fecha('amor', 4, 1); c.p.rel = 'conjuge'; c.p.married = G.me.age; B.incFlag('marriages'); if (G.flags.marriedAge == null) G.flags.marriedAge = G.me.age; B.bond(c.p, 20); S('hap', 14); mem(`Casou com ${N(c.p)} na padaria, entre a fornada das dez e a das onze`, '💍', c.p.id); return ok(`Foi numa quinta, às dez, na mesa do fundo. O padeiro foi testemunha, e o bolo teve gosto de pão. O jornal do dia publicou uma cruzada só com o nome de vocês. Erraram um rio.`); } },
    { t: 'Um mês em cada casa', fx: (G, c) => { fecha('amor', 4, 2); B.bond(c.p, 10); S('hap', 7); return `Funcionou, menos no dia 31, que ninguém sabe de quem é. No dia 31 vocês vão para a padaria.`; } }
  ] });

// ======================================================================
// VOCÊ E O SEU PAR: fingir que não se conhecem
// ======================================================================
FIM.par = { ic: '🕶️', t: 'Encontro às cegas', s: () => 'Com a mesma pessoa de sempre', z: () => 'Marcou um encontro às cegas com quem já dividia a casa' };
const parVelho = () => { const p = B.partner(); return p && p.age >= 58 && (p.bond ?? 50) >= 35 && !p.away ? p : null; };
cena({ id: 'vh_par1', ini: 'par', min: 65, max: 95, w: 1.8, rei: 1, cond: () => !!parVelho(), icon: '🕶️', dx: 'Encontro fingido no café', title: 'Bilhete na geladeira', setup: () => ({ p: parVelho() }),
  text: (G, c) => `Preso com o ímã, um bilhete de ${N(c.p)}: "Quinta, dez horas, no café da esquina. Finja que não me conhece."`,
  choices: [
    { t: 'Ir de óculos escuros', fx: (G, c) => { anda('par', 1, 0, { p: c.p.id }); B.bond(c.p, 12); S('hap', 9); return ok(`Você não achou a mesa por causa dos óculos e sentou com outra pessoa. ${N(c.p)} assistiu a tudo rindo atrás do cardápio.`); } },
    { t: 'Inventar uma profissão', fx: (G, c) => { anda('par', 1, 1, { p: c.p.id }); B.bond(c.p, 13); S('hap', 9); return ok(`Você disse que era astronauta, de férias. ${N(c.p)} disse que era ${gp(c.p, 'viúvo', 'viúva')} de um ministro. Dividiram a conta e voltaram para a mesma casa, em calçadas diferentes.`); } },
    { t: 'Perguntar do que a pessoa gosta', fx: (G, c) => { anda('par', 1, 2, { p: c.p.id }); B.bond(c.p, 14); S('hap', 9); return ok(`${N(c.p)} respondeu, e três das cinco coisas eram novidade para você. Uma delas é que detesta o seu macarrão, com carinho, desde o começo.`); } }
  ] });
cena({ id: 'vh_par2', fio: ['par', 2], rei: 1, cond: () => { const p = quem('par'); return !!p && p === B.partner(); }, icon: '🤫', dx: 'O segundo encontro fingido', title: 'O segundo encontro', setup: () => ({ p: quem('par') }),
  text: (G, c) => `Virou costume. Na mesa do café, "para uma pessoa que eu mal conheço", ${N(c.p)} contou uma coisa que nunca tinha contado em casa: quase foi embora, uma vez, faz muito tempo. Chegou a fazer a mala.`,
  choices: [
    { t: 'Perguntar, como quem não conhece, por que ficou', fx: (G, c) => { fecha('par', 2, 0); B.bond(c.p, 16); S('hap', 9); mem(`Soube por que ${N(c.p)} ficou`, '🧳', c.p.id); return ok(`"A mala não fechava", disse ${N(c.p)}. "Fui pedir ajuda, e a única pessoa em casa que sabia fechar mala era a pessoa." Vocês pediram outro café.`); } },
    { t: 'Contar a sua também', fx: (G, c) => { fecha('par', 2, 1); B.bond(c.p, 12); S('hap', 8); mem(`Trocou um segredo antigo com ${N(c.p)}`, '🤫', c.p.id); return ok(`A sua foi no mesmo ano. Vocês fizeram as contas: por uma semana, cada um ficou para não deixar o outro sozinho.`); } },
    { t: 'Sair do personagem e dar a mão', fx: (G, c) => { fecha('par', 2, 2); B.bond(c.p, 15); S('hap', 9); return ok(`${N(c.p)} apertou a sua mão e, com a outra, chamou o garçom: "Essa pessoa está me incomodando." O garçom conhece vocês há doze anos e trouxe a conta.`); } }
  ] });

// ======================================================================
// CARTEIRA 14: a prova que ficou faltando
// ======================================================================
FIM.esc = { ic: '✏️', t: 'Matemática, sétima série', s: f => (f.c === 1 ? 'Prova marcada. Carteira 14' : 'Comparecer com um responsável'), z: f => ['', 'Ficou devendo uma prova de Matemática', { a: 'Passou de ano em Matemática, com décadas de atraso', b: 'Reprovou em Matemática, com carinho', c: `Levou suspensão por passar cola` }[f.z]][Math.min(2, f.c)] || '' };
cena({ id: 'vh_esc1', ini: 'esc', min: 65, max: 86, w: 1.2, cond: G => !(B.sys.exterior && B.sys.exterior.imig(G)), menu: ['Resolver uma pendência na escola', 'Falta uma prova de Matemática. Da sétima série'], icon: '🏫', dx: 'A prova que faltava na escola', title: 'Pendência escolar', setup: () => ({ n: one(netos(11, 17)) }),
  text: () => `A escola onde você estudou passou os arquivos para o computador e achou um buraco: você nunca fez a prova final de Matemática da sétima série. "Tecnicamente", disse a secretária ao telefone, "${g('o senhor', 'a senhora')} ainda está cursando."`,
  choices: [
    { t: 'Marcar a prova', fx: () => { anda('esc', 1, 0); S('hap', 4); S('int', 1); return ok('Ela perguntou se segunda, às sete e dez, estava bom. Você perguntou se podia usar calculadora. Ela riu do mesmo jeito que a secretária de antigamente.'); } },
    { t: (G, c) => `Pedir aula a ${N(c.n)}`, cond: (G, c) => !!c.n, fx: (G, c) => { anda('esc', 1, 1); B.bond(c.n, 12); S('int', 2); S('hap', 5); return ok(`${N(c.n)} preparou uma lista de exercícios e corrigiu em vermelho. "Está pulando etapa", disse. Você reconheceu a frase: era sua.`); } },
    { t: 'Dizer que o cachorro comeu', fx: () => { anda('esc', 1, 2); S('hap', 5); return 'A secretária pediu o atestado do cachorro. A prova ficou para segunda, às sete e dez.'; } }
  ] });
cena({ id: 'vh_esc2', fio: ['esc', 2], icon: '✏️', dx: 'A prova do trem, na 7B', title: 'Carteira 14',
  text: () => `Sala 7B: vinte e nove adolescentes e você, na carteira 14. Questão 3: um trem sai de uma cidade às oito. Atrás de você, uma menina cochichou: "Quanto deu a três?"`,
  choices: [
    { t: 'Fazer tudo em silêncio', fx: G => { const b = L(0.35 + G.me.int / 200 + (v('esc', 0) === 1 ? 0.2 : 0)); fecha('esc', 2, 0, { z: b ? 'a' : 'b' }); S('hap', b ? 11 : 6); S('int', 1); if (b) mem('Passou de ano em Matemática, sétima série', '✏️'); return b ? ok('Nota 6,5. A média era 6. Você colou o boletim na geladeira e ficou passando na frente dele.') : 'Nota 4. O professor escreveu: "Esforçad' + o() + ', mas conversa." Você está de recuperação e contou para todo mundo.'; } },
    { t: 'Passar a três para ela', fx: () => { anda('esc', 2, 1, { z: 'c' }); S('hap', 7); return `O professor viu. ${g('Vocês dois', 'Vocês duas')} foram para a diretoria. A menina ofereceu metade do lanche. O bilhete pede para você comparecer com um responsável.`; } },
    { t: 'Perguntar quem está esperando o trem', fx: () => { fecha('esc', 2, 2, { z: 'a' }); S('hap', 9); mem('Passou de ano em Matemática, sétima série', '✏️'); return ok('O professor não soube responder. A sala discutiu isso por quarenta minutos. Você entregou em branco e tirou 7, "pela única pergunta boa do bimestre".'); } }
  ] });
cena({ id: 'vh_esc3', fio: ['esc', 3], icon: '📝', dx: 'Suspensão por passar cola', title: 'Comparecer com um responsável', setup: () => ({ k: one(B.kids().filter(k => k.age >= 18 && !k.away)) }),
  text: G => `O bilhete é claro: por passar cola na prova, ${G.me.first}, carteira 14, só volta à sala com um responsável. Você tem ${G.me.age} anos.`,
  choices: [
    { t: (G, c) => `Levar ${N(c.k)}`, cond: (G, c) => !!c.k, fx: (G, c) => { fecha('esc', 3, 0, { z: 'c' }); B.bond(c.k, 12); S('hap', 10); mem(`${N(c.k)} assinou a sua advertência`, '📝', c.k.id); return ok(`${N(c.k)} ouviu tudo de braços cruzados, assinou e, no carro, disse: "Estou muito decepcionad${oa(c.k)}." Esperou a vida inteira por essa frase. Pararam para tomar sorvete.`); } },
    { t: 'Ir como responsável por si', fx: () => { fecha('esc', 3, 1, { z: 'c' }); S('hap', 8); return ok('Você sentou numa cadeira como ' + g('aluno', 'aluna') + ' e na outra como responsável. Prometeu que ia conversar sério em casa. A diretora mandou você esperar lá fora enquanto falava com você.'); } },
    { t: 'Levar a menina da cola e a mãe dela', fx: () => { fecha('esc', 3, 2, { z: 'c' }); S('hap', 8); S('karma', 1); return ok('A mãe da menina explicou que a filha só tirou nota porque alguém finalmente explicou o trem. A suspensão virou monitoria: terça, duas da tarde, você e a questão 3.'); } }
  ] });

// ======================================================================
// SEIS DA MANHÃ NO AR: rádio comunitária
// ======================================================================
const PRG = ['"Bom Dia para Quem Já Estava Acordado"', '"O Tempo pela Janela"', '"Classificados com Emoção"'];
FIM.radio = { ic: '📻', t: 'Seis da manhã no ar', s: f => `Seu programa: ${PRG[f.v[0]]}`, z: f => (f.c >= 2 ? `Fez rádio às seis da manhã: ${PRG[f.v[0]]}` : '') };
cena({ id: 'vh_radio1', ini: 'radio', min: 65, max: 86, w: 1.2, menu: ['Fazer rádio às seis da manhã', 'A comunitária procura quem já esteja acordado'], icon: '📻', dx: 'O seu programa na rádio', title: 'Quem já está acordado?',
  text: () => `O locutor da rádio comunitária perdeu a hora pela nona vez. Perguntaram no bairro quem é que já está de pé às seis. Todo mundo deu o seu nome.`,
  choices: [
    { t: PRG[0], fx: () => { anda('radio', 1, 0); S('hap', 7); return ok('Você deu bom dia para o padeiro, a enfermeira que sai do plantão, o rapaz do lixo e "a senhora da janela amarela, que eu sei que está aí". Ligaram quatro senhoras de janela amarela.'); } },
    { t: PRG[1], fx: () => { anda('radio', 1, 1); S('hap', 7); return ok('Você abre a janela, olha e conta. "Tem uma nuvem indo para o centro. Quem mora no centro, se vire." Acerta mais do que o jornal.'); } },
    { t: PRG[2], fx: () => { anda('radio', 1, 2); S('hap', 7); return ok('"Vende-se berço, pouco usado", você leu, e fez uma pausa. Às seis e quinze o telefone da rádio não parava, todo mundo com pena. Era só porque o menino cresceu.'); } }
  ] });
cena({ id: 'vh_radio2', fio: ['radio', 2], icon: '☎️', dx: 'O ouvinte calado da rádio', title: 'A linha 2',
  text: () => `Todo dia, às 6h12, alguém liga para a rádio, não fala nada e desliga quando entra a música. Já faz quatro meses.`,
  choices: [
    { t: 'Falar com a pessoa no ar, sem cobrar resposta', fx: () => { anda('radio', 2, 0); S('hap', 9); S('karma', 3); return ok('Você passou a dar bom dia para a linha 2. Numa sexta, uma voz respondeu: "Meu marido fazia o café nesse horário. Eu ligo para a cozinha não ficar quieta." A mesa de som esqueceu a música seguinte.'); } },
    { t: 'Pôr música e deixar a linha aberta', fx: () => { anda('radio', 2, 1); S('hap', 7); return ok('Dava para ouvir uma colher batendo numa xícara, no ritmo. Você deixou a colher ir ao ar. Teve ouvinte que ligou pedindo de novo.'); } },
    { t: 'Ligar de volta', fx: () => { anda('radio', 2, 2); S('hap', 6); return 'Atendeu um menino. A avó liga para a rádio e esquece o que ia dizer. "Mas ela gosta que você espera", ele explicou. Você continua esperando.'; } }
  ] });
cena({ id: 'vh_radio3', fio: ['radio', 3], icon: '🎚️', dx: 'O último programa na rádio', title: 'Ninguém ouve', setup: () => ({ n: one(netos(12, 30)) || quem('viz') || null }),
  text: () => `A rádio vai trocar o horário das seis por uma lista automática de músicas. "Ninguém ouve", explicou o diretor, que acorda às dez.`,
  choices: [
    { t: 'Ler no ar o nome de quem ouve', fx: () => { const b = L(0.7); fecha('radio', 3, 0); marca('radio', v('radio', 0)); S('hap', b ? 12 : 7); mem('Leu no ar o nome de todo mundo que acorda às seis', '📻'); return ok(b ? 'Foram duzentos e onze nomes. Às sete, a calçada da rádio estava cheia de gente de pijama. O programa ficou. O diretor é que mudou de horário.' : 'Você leu cento e quarenta nomes até cortarem o som. Às seis e meia, cento e quarenta rádios foram desligados na mesma hora. Deu para ouvir da rua.'); } },
    { t: (G, c) => `Passar o microfone a ${N(c.n)}`, cond: (G, c) => !!c.n, fx: (G, c) => { fecha('radio', 3, 1); marca('radio', v('radio', 0)); B.bond(c.n, 12); S('hap', 10); mem(`${N(c.n)} assumiu o programa das seis`, '📻', c.n.id); return ok(`${N(c.n)} chegou às cinco e cinquenta e nove, de cabelo em pé, e disse: "Bom dia para quem está acordado sem querer." O diretor ligou às dez para dizer que tinha ouvido a gravação.`); } },
    { t: 'Fazer um último programa bem feito', fx: () => { fecha('radio', 3, 2); marca('radio', v('radio', 0)); S('hap', 9); mem('Fez o último programa das seis', '📻'); return ok('Você deu bom dia para cada rua, do começo ao fim do mapa. Terminou com um minuto de silêncio, para dar tempo de o café passar.'); } }
  ] });
VH.ECO.radio = { min: 2, t: (h, i) => `Às seis da manhã, no rádio do táxi, reprisaram um programa antigo: ${PRG[i]}. Era a voz ${h.dn}. O motorista quis mudar de estação. Você pagou para ele dar mais uma volta no quarteirão.` };

// ======================================================================
// O JOELHO QUE PREVÊ CHUVA
// ======================================================================
FIM.joe = { ic: '🌧️', t: 'O joelho', s: f => ['', 'Cinco chuvas em cinco. O bairro já pergunta', 'Agora vem gente de outros bairros'][f.c] || '', z: f => (f.c >= 3 ? ['Trocou de joelho e passou a se molhar', 'Ficou com o joelho que prevê chuva', 'Operou o joelho e treinou o outro'][ult(f)] : '') };
cena({ id: 'vh_joe1', ini: 'joe', min: 65, max: 90, w: 1.3, icon: '🌧️', dx: 'O joelho que prevê chuva', title: 'Cinco em cinco',
  text: () => `Seu joelho direito avisou na terça, e choveu na quarta. É a quinta vez seguida. Hoje o feirante perguntou para ele, olhando direto para o joelho, se armava a barraca com lona.`,
  choices: [
    { t: 'Atender de graça, na porta de casa', fx: () => { anda('joe', 1, 0); S('hap', 5); B.karma(2); return ok('Você pôs uma cadeira na calçada. As pessoas passam, olham para a sua perna e resolvem se levam o guarda-chuva.'); } },
    { t: 'Cobrar uma fruta por previsão', fx: () => { anda('joe', 1, 1); S('hap', 5); return ok('Em um mês você juntou uma bacia de manga, um abacaxi e a desconfiança do homem do tempo da televisão.'); } },
    { t: 'Guardar segredo', fx: () => { anda('joe', 1, 2); return 'Durou até quinta. Você saiu de capa de chuva num sol de rachar, e a rua inteira recolheu a roupa do varal.'; } }
  ] });
cena({ id: 'vh_joe2', fio: ['joe', 2], icon: '👰', dx: 'A noiva e o seu joelho', title: 'Casamento ao ar livre', setup: () => ({ ch: B.chance(0.72) }),
  text: () => `Uma noiva veio de longe só para ver o seu joelho. O aplicativo diz sol. O joelho está dizendo temporal, às cinco. O casamento é às quatro e meia, num gramado.`,
  choices: [
    { t: 'Falar a verdade', fx: (G, c) => { anda('joe', 2, 0); S('hap', 7); return ok(c.ch ? 'Ela mudou tudo para o galpão da igreja. Às cinco e quatro, o céu desabou. No brinde, os noivos levantaram o copo para o seu joelho.' : 'Ela mudou tudo para o galpão. Fez um sol lindo a tarde inteira. A noiva jura que foi ótimo, que no galpão a música ecoava. Seu joelho não quis comentar.'); } },
    { t: 'Dizer que vai dar tudo certo', fx: (G, c) => { anda('joe', 2, 1); S('hap', c.ch ? 5 : 7); return ok(c.ch ? 'Choveu às cinco e dois. Dançaram na lama, descalços, até as onze. Ela mandou a foto: "O senhor sabia, né?" Você sabia.'.replace('O senhor', g('O senhor', 'A senhora')) : 'Não caiu uma gota. O joelho errou pela primeira vez, e você nunca gostou tanto de um erro.'); } },
    { t: 'Sugerir um toldo bonito, sem explicar', fx: (G, c) => { anda('joe', 2, 2); S('hap', 7); return ok(c.ch ? 'O toldo era lindo, e às cinco virou o lugar mais importante da festa. Cento e vinte pessoas dançando em trinta metros quadrados. Saíram mais três casamentos dali.' : 'O toldo era lindo e não serviu para nada, só para as fotos. Nas fotos, todo mundo está embaixo dele, no maior sol.'); } }
  ] });
cena({ id: 'vh_joe3', fio: ['joe', 3], icon: '🦿', dx: 'Operar o joelho', title: 'E a chuva?',
  text: () => `O ortopedista mostrou a chapa: dá para trocar o joelho. Sem dor, sem escada de lado. Em trinta anos de profissão, ele nunca tinha ouvido a pergunta que você fez: "E a chuva?"`,
  choices: [
    { t: 'Operar', fx: () => { fecha('joe', 3, 0); S('hea', 7); S('hap', 6); mem('Trocou de joelho', '🦿'); return ok('Dois meses de fisioterapia, e você subiu a escada de frente. A primeira chuva veio sem aviso do joelho. Você se molhou no meio da rua, sem dor nenhuma, e demorou para sair dela.'); } },
    { t: 'Ficar com ele', fx: () => { fecha('joe', 3, 1); S('hea', -1); S('hap', 7); return ok('O médico respeitou. Na saída, perguntou baixinho se dava para ir à praia no sábado. Você dobrou a perna, pensou e disse que levasse casaco.'); } },
    { t: 'Operar e ver se o outro aprende', fx: () => { const b = B.chance(0.5); fecha('joe', 3, 2); S('hea', 6); S('hap', 7); mem('Trocou um joelho e treinou o outro', '🦿'); return ok(b ? 'O esquerdo levou três meses para pegar o jeito. Agora prevê vento. Falta achar uma utilidade para isso, mas ele acerta.' : 'O esquerdo não aprendeu nada. Você ficou com um joelho novo, um joelho bobo e um guarda-chuva, como todo mundo.'); } }
  ] });

// ======================================================================
// PRÓXIMA PARADA: a sua voz no ônibus
// ======================================================================
FIM.voz = { ic: '🚌', t: 'A voz da linha 12', s: f => (f.c === 1 ? 'A cidade inteira desce quando você manda' : 'Querem trocar a sua voz por uma de computador'), z: f => 'Foi a voz da linha 12' };
cena({ id: 'vh_voz1', ini: 'voz', min: 65, max: 85, w: 1.2, cond: G => !B.astro(G), icon: '🎙️', dx: 'A voz do ônibus', title: 'Próxima parada',
  text: () => `A empresa de ônibus abriu teste para a voz que anuncia as paradas. Você só foi acompanhar uma amiga. Pediram para você ler também, já que estava ali.`,
  choices: [
    { t: 'Ler com calma', fx: () => { anda('voz', 1, 0); S('hap', 7); const x = P(1800); B.earn(x); return ok(`Você leu "próxima parada: hospital" de um jeito que dava vontade de melhorar. Passou, e ainda recebeu ${R$(x)}. A sua amiga ficou duas semanas sem falar com você, e só andou a pé.`); } },
    { t: 'Ler como se fosse novela', fx: () => { anda('voz', 1, 1); S('hap', 8); const x = P(1800); B.earn(x); return ok(`"Próxima parada... Rua das Flores", você disse, e o técnico de som tirou o fone para secar o olho. Passou, e ainda recebeu ${R$(x)}.`); } },
    { t: 'Avisar para tomarem cuidado com o degrau', fx: () => { anda('voz', 1, 2); S('hap', 7); const x = P(1800); B.earn(x); return ok(`Não estava no texto. Deixaram na gravação, e você recebeu ${R$(x)}. As quedas no degrau diminuíram, e aumentou o número de gente que responde "obrigado" para o alto-falante.`); } }
  ] });
cena({ id: 'vh_voz2', fio: ['voz', 2], icon: '🚌', title: 'A voz da linha 12',
  text: () => `No mercado, você pediu duzentos gramas de queijo, e uma criança do seu lado levantou o braço para dar sinal. Todo passageiro da cidade conhece a sua voz. Só não sabe que é sua.`,
  choices: [
    { t: 'Andar na linha 12 para se ouvir', fx: () => { anda('voz', 2, 0); S('hap', 8); return ok('Você deu quatro voltas. Numa delas, disse a parada junto com o alto-falante, sem querer. O motorista freou e olhou pelo espelho com muito respeito.'); } },
    { t: 'Gravar um recado escondido na última parada', fx: () => { anda('voz', 2, 1, { r: 1 }); S('hap', 9); return ok('Você pediu para regravar o ponto final. Agora, depois de "fim da linha", a sua voz diz, baixinho: "Chegou. Liga para alguém." Tem gente que vai até lá só para ouvir.'); } },
    { t: 'Dar autógrafo em bilhete de ônibus', fx: () => { anda('voz', 2, 2); S('hap', 7); return ok('Foram sete autógrafos numa tarde. Um rapaz pediu para você dizer "próxima parada: Marina", com o nome da namorada. Vão casar em maio.'); } }
  ] });
cena({ id: 'vh_voz3', fio: ['voz', 3], icon: '🤖', dx: 'A máquina com a sua voz', title: 'Igualzinha',
  text: () => `A empresa vai trocar a sua voz por uma de computador. "É igualzinha", garantiram, e puseram para tocar. Ela disse "próxima parada" como quem vai a pé.`,
  choices: [
    { t: 'Escrever para os passageiros', fx: () => { const b = L(0.6); fecha('voz', 3, 0); marca('voz', [b ? 1 : 0, (fio('voz') || {}).r ? 1 : 0]); S('hap', b ? 11 : 5); mem(b ? 'Os passageiros exigiram a sua voz de volta' : 'Deixou de ser a voz da linha 12', '🚌'); return b ? ok('Você colou uma carta em cada ponto. Na segunda-feira, a linha 12 se recusou a descer. Ligaram à noite, pedindo para você voltar.') : 'A carta foi muito elogiada, e a voz nova entrou na segunda. Sobrou um ônibus velho, o 0047, que escapou da atualização.'; } },
    { t: 'Pedir para ficar só na última parada', fx: () => { fecha('voz', 3, 1); marca('voz', [1, (fio('voz') || {}).r ? 1 : 0]); S('hap', 9); mem('Ficou com o fim da linha', '🚌'); return ok('Acharam razoável. O computador anuncia quarenta e uma paradas, e a última é sua. Dizem que dá para sentir o ônibus inteiro endireitar as costas.'); } },
    { t: 'Ensinar o computador a respirar', fx: () => { fecha('voz', 3, 2); marca('voz', [2, 0]); S('hap', 8); S('int', 1); mem('Ensinou uma voz de computador a respirar', '🚌'); return ok('Você passou uma tarde com os técnicos. Agora a máquina toma fôlego antes de dizer "hospital". Disseram que foi uma atualização. Você sabe o que foi.'); } }
  ] });
VH.ECO.voz = { min: 1, id: 10, t: (h, x) => { S('hap', 6); return x[0] === 2 ? `O ônibus tomou fôlego antes de dizer "hospital". Você conhece essa respiração. Foi ${h.quem} quem ensinou a máquina.` : x[1] ? `Você dormiu no ônibus e acordou no fim da linha 12. O alto-falante disse, com a voz ${h.dn}: "Chegou. Liga para alguém." Você ficou sentad${B.o()} até o motorista perguntar se estava tudo bem.` : x[0] ? `Você pegou a linha 12 sem pensar. "Próxima parada", disse ${h.quem}. Você desceu na outra, só para ouvir mais uma.` : `Passou o 0047, um ônibus velho que ninguém atualizou. Lá dentro ainda é ${h.quem} quem anuncia as paradas. Você ia para o outro lado e subiu mesmo assim.`; } };

// ======================================================================
// NOTA DE FALECIMENTO (por engano)
// ======================================================================
FIM.obt = { ic: '📰', t: 'Nota de falecimento', s: () => 'O jornal publicou a sua morte. Começaram a chegar flores', z: f => (f.c >= 2 ? 'Leu o próprio obituário tomando café' : '') };
cena({ id: 'vh_obt1', ini: 'obt', min: 68, max: 95, w: 1.2, icon: '📰', dx: 'O jornal publicou a sua morte', title: 'Nota de falecimento',
  text: G => `O jornal do bairro publicou a sua morte. Tem foto, idade e cidade. Só erraram a parte principal: você está lendo e tomando café. O texto diz que ${G.me.first} "deixa saudades e uma coleção de potes".`,
  choices: [
    { t: 'Ligar e corrigir', fx: () => { anda('obt', 1, 0); S('hap', 5); return ok(`"${g('O senhor', 'A senhora')} tem como provar?", perguntou o rapaz do jornal. Você tossiu no telefone. A errata sai na semana que vem, na página de esportes.`); } },
    { t: 'Corrigir só os adjetivos', fx: () => { anda('obt', 1, 1); S('hap', 7); return ok(`Você pediu para trocar "querid${o()}" por "teimos${o()}" e tirar os potes. Trocaram, mas mantiveram o óbito. Uma coisa de cada vez.`); } },
    { t: 'Não falar nada e ver quem aparece', fx: () => { anda('obt', 1, 2); S('hap', 6); return ok('Você atendeu a porta desde cedo. As pessoas chegavam de luto, viam você, gritavam e depois ficavam para o almoço.'); } }
  ] });
cena({ id: 'vh_obt2', fio: ['obt', 2, 1], icon: '💐', dx: 'A última coroa de flores', title: 'A décima primeira coroa',
  setup: () => { const l = B.npcs(['irmao', 'primo', 'ex', 'excon', 'inimigo', 'amigo', 'cunhado', 'filho']).filter(p => p.age >= 18 && !p.away && (p.bond ?? 50) < 45).sort((a, b) => a.bond - b.bond); return { p: l[0] || null }; },
  text: (G, c) => `Coroa de flores teve bastante, quase todas de gente que você esperava. A última é ${c.p ? (c.p.g === 'f' ? 'da ' : 'do ') + rot(c.p) : 'de Osmar, do cartório, com quem você brigou por uma vaga faz trinta anos'}. Na faixa: "Eu devia ter ligado."`,
  choices: [
    { t: 'Ligar', fx: (G, c) => { fecha('obt', 2, 0); S('hap', 9); if (c.p) { B.bond(c.p, 32); if (c.p.rel === 'inimigo') c.p.rel = 'conhecido'; mem(`Ligou para ${N(c.p)} depois de morrer no jornal`, '📞', c.p.id); } return ok(`"Alô?" "Sou eu." Silêncio. "Você ligou primeiro", disse ${c.p ? N(c.p) : 'Osmar'}, com a voz esquisita. "Até nisso." Ficaram uma hora e meia.`); } },
    { t: 'Mandar uma coroa de volta', fx: (G, c) => { fecha('obt', 2, 1); S('hap', 8); if (c.p) B.bond(c.p, 20); return ok(`Você mandou uma igual, com a faixa: "Eu também." ${c.p ? N(c.p) : 'Osmar'} atendeu o entregador, sentou no degrau e riu até o vizinho aparecer.`); } },
    { t: 'Guardar o cartão na gaveta', fx: (G, c) => { fecha('obt', 2, 2); S('hap', 4); if (c.p) B.bond(c.p, 6); return 'Você não ligou. Mas o cartão ficou na gaveta das coisas importantes, embaixo da garantia da geladeira, e de vez em quando você confere se ainda está lá.'; } }
  ] });

// ======================================================================
// O GRUPO DA CAMINHADA
// ======================================================================
FIM.cam = { ic: '👟', t: 'O grupo da caminhada', s: f => (f.c === 1 ? 'Quatrocentos metros e uma hora de padaria' : 'Inscritos numa corrida, por engano'), z: f => (f.c >= 3 ? ['Terminou uma corrida de cinco quilômetros em último, com torcida', 'Terminou uma corrida de cinco quilômetros', 'Serviu café no quilômetro 3 de uma corrida'][ult(f)] : '') };
cena({ id: 'vh_cam1', ini: 'cam', min: 65, max: 84, fis: 1, w: 1.2, menu: ['Entrar no grupo da caminhada', 'Seis e meia, com camiseta e apito'], icon: '👟', dx: 'O grupo da caminhada', title: 'Seis e meia, na esquina',
  text: () => `O grupo da caminhada tem camiseta, apito, alongamento e um hino. Sai às seis e meia, anda quatrocentos metros e para na padaria por uma hora e vinte.`,
  choices: [
    { t: 'Ir pela caminhada', fx: () => { anda('cam', 1, 0); S('hea', 3); S('hap', 4); return ok('Você passou da padaria sem ver e andou mais dois quilômetros, falando sozinh' + o() + '. O grupo mandou alguém de bicicleta buscar você.'); } },
    { t: 'Ir pelo café', fx: () => { anda('cam', 1, 1); S('hea', 1); S('hap', 7); return ok('Você entrou para a comissão do pão de queijo. Existe uma ata. A caminhada é o item 6.'); } },
    { t: 'Propor uma segunda padaria', fx: () => { anda('cam', 1, 2); S('hea', 2); S('hap', 6); return ok('A outra padaria fica a oitocentos metros. Você dobrou o exercício do grupo inteiro com uma frase só. O médico do posto mandou agradecer.'); } }
  ] });
cena({ id: 'vh_cam2', fio: ['cam', 2], fis: 1, icon: '🐢', dx: 'O grupo da caminhada', title: 'Quem ficou para trás', setup: () => { const t = B.sys.senior && B.sys.senior.turma ? B.sys.senior.turma().filter(p => p.age >= 68) : []; const p = one(t); return { p, n: p ? seu(p) : 'Seu Amadeu', g: p ? p.g : 'm' }; },
  text: (G, c) => `${c.n} vem ficando para trás. Ontem sentou no meio-fio, mandou o grupo ir e disse que era por causa do cadarço. ${c.g === 'f' ? 'Ela' : 'Ele'} estava de chinelo.`,
  choices: [
    { t: 'Andar no passo de quem está atrás', fx: (G, c) => { anda('cam', 2, 0); if (c.p) B.bond(c.p, 14); S('hap', 7); S('karma', 2); return ok(`Você ficou para trás também, com um cadarço imaginário. ${c.n} contou uma história que durou um quarteirão. Na semana seguinte, metade do grupo estava com problema no cadarço.`); } },
    { t: 'Mudar o trajeto para um com mais bancos', fx: (G, c) => { anda('cam', 2, 1); if (c.p) B.bond(c.p, 10); S('hap', 6); return ok(`Agora são sete bancos em quatrocentos metros. O motivo ficou subentendido. ${c.n} escolhe o banco e elogia a vista, até quando é um muro.`); } },
    { t: (G, c) => `Dar o apito para ${c.n}`, fx: (G, c) => { anda('cam', 2, 2); if (c.p) B.bond(c.p, 12); S('hap', 7); return ok(`Quem tem o apito decide a hora de parar. ${c.n} apita a cada cem metros, com uma autoridade de guarda de trânsito, e o grupo nunca conversou tanto.`); } }
  ] });
cena({ id: 'vh_cam3', fio: ['cam', 3], fis: 1, icon: '🏁', dx: 'A corrida da primavera', title: 'Cinco quilômetros',
  text: () => `Alguém do grupo clicou onde não devia e inscreveu todo mundo na corrida da primavera. Categoria geral, cinco quilômetros. A largada é às sete. Atrás de vocês, só o caminhão que recolhe os cones.`,
  choices: [
    { t: 'Ir juntos até o fim, de mão dada', fx: () => { fecha('cam', 3, 0); S('hap', 13); S('hea', 2); mem('Terminou cinco quilômetros em último, de mão dada com o grupo', '🏁'); return ok('Uma hora e cinquenta e dois minutos. Já tinham desmontado o pórtico. O pessoal do caminhão montou de novo, com os cones, e ficou aplaudindo.'); } },
    { t: 'Soltar o passo e ir no seu ritmo', fx: G => { const b = L(0.35 + G.me.hea / 180); fecha('cam', 3, 1); S('hap', b ? 11 : 6); S('hea', b ? 3 : -1); mem('Terminou uma corrida de cinco quilômetros', '🏁'); return b ? ok('Você passou uma turma de tênis caro no quilômetro 4. Um rapaz perguntou qual era o seu treino. Você respondeu: "Padaria."') : 'No quilômetro 3 você sentou num cone. Terminou depois de um copo d\'água e de uma conversa ótima com a moça da ambulância.'; } },
    { t: 'Montar um posto de café no quilômetro 3', fx: () => { fecha('cam', 3, 2); S('hap', 12); S('karma', 2); mem('Serviu café no quilômetro 3 de uma corrida', '☕'); return ok('Duas garrafas térmicas e um tabuleiro de bolo. Metade da prova parou ali. O campeão chegou com onze minutos de atraso e farelo na camiseta.'); } }
  ] });

// ======================================================================
// CAFÉ DO CONSERTO
// ======================================================================
FIM.con = { ic: '🔧', t: 'Café do conserto', s: f => (f.c === 1 ? 'Aos sábados, na sala da associação' : 'A fila dobra a esquina'), z: f => (f.c >= 2 ? 'Abriu um café onde se conserta coisa de graça' : '') };
cena({ id: 'vh_con1', ini: 'con', min: 65, max: 86, w: 1.2, menu: ['Abrir um café do conserto', 'Uma sala vazia aos sábados e uma chave de fenda'], icon: '🔧', dx: 'A oficina de consertos', title: 'Não joga fora',
  text: () => `A associação de moradores tem uma sala vazia aos sábados. Você tem uma chave de fenda, uma garrafa de café e a mania de dizer "não joga fora, me dá aqui".`,
  choices: [
    { t: 'Conserto de graça, café pago', fx: () => { anda('con', 1, 0); S('hap', 6); B.skill('marcenaria', 4); return ok('No primeiro sábado vieram umas torradeiras e um homem que só queria o café. No segundo, ele trouxe um ventilador, para ter o que fazer.'); } },
    { t: 'Só conserta se a pessoa ajudar', fx: () => { anda('con', 1, 1); S('hap', 7); B.skill('marcenaria', 4); return ok('Uma advogada soldou um fio pela primeira vez na vida e gritou. Voltou no sábado seguinte com um rádio em perfeito estado, que ela mesma tinha quebrado.'); } },
    { t: 'Aceitar até o que não tem conserto', fx: () => { anda('con', 1, 2); S('hap', 7); return ok('Trouxeram um guarda-chuva virado, um vaso em onze pedaços e uma sobrinha que não falava com a tia. O vaso ficou bom.'); } }
  ] });
cena({ id: 'vh_con2', fio: ['con', 2], icon: '📻', title: 'O rádio que só chia',
  text: () => `Uma mulher pôs um rádio na mesa. "Era do meu marido. Não precisa funcionar. Eu só queria que ele fizesse algum barulho."`,
  choices: [
    { t: 'Consertar', fx: G => { const b = L(0.4 + ((G.skills && G.skills.marcenaria) || 0) / 160); anda('con', 2, 0); S('hap', 8); return ok(b ? 'Era um fio solto. O rádio ligou sozinho na estação em que tinha parado, no meio de um bolero. Ela pediu para você não mexer no botão.' : 'Não teve jeito de pegar estação. Mas ele voltou a acender a luzinha. "É essa luz", disse ela. "Ficava acesa no quarto."'); } },
    { t: 'Deixar chiando, mas chiando bem', fx: () => { anda('con', 2, 1); S('hap', 9); return ok('Você limpou o contato, acertou o volume e deixou um chiado redondo, parecido com chuva. Ela dorme com ele ligado e voltou para trazer um bolo.'); } },
    { t: 'Perguntar o que ele ouvia', fx: () => { anda('con', 2, 2); S('hap', 8); S('karma', 2); return ok('Ela contou por duas horas. A fila largou os aparelhos para ouvir. No fim ela pegou o rádio, quebrado do mesmo jeito, e disse que já estava bem melhor.'); } }
  ] });
cena({ id: 'vh_con3', fio: ['con', 3], icon: '🪛', dx: 'A aprendiz da oficina', title: 'O parafuso pequeno',
  text: () => `A fila do sábado dobra a esquina, e a sua mão já não segura o parafuso menor. Uma moça de 19 anos vem toda semana só para olhar. Hoje ela segurou a lanterna antes de você pedir.`,
  choices: [
    { t: 'Dar a chave de fenda para ela', fx: () => { fecha('con', 3, 0); marca('con', 0); S('hap', 10); mem('Passou a chave de fenda adiante', '🪛'); return ok('Ela pesou a chave na mão, como se faz com fruta. "E se eu estragar?" "Aí você conserta", você disse, e foi fazer o café.'); } },
    { t: 'Dividir a mesa ao meio', fx: () => { fecha('con', 3, 1); marca('con', 1); S('hap', 10); mem('Dividiu a mesa do café do conserto', '🪛'); return ok('Ela cuida dos parafusos pequenos, você cuida das histórias. Teve gente que trouxe coisa inteira só para sentar do seu lado da mesa.'); } },
    { t: 'Ficar só com os parafusos grandes', fx: () => { fecha('con', 3, 2); marca('con', 2); S('hap', 8); mem('Especializou-se em parafuso grande', '🪛'); return ok('Você pôs uma placa: "Só coisa grande." No sábado seguinte apareceram com um portão. Depois, com um barco.'); } }
  ] });
VH.ECO.con = { min: 2, t: h => `Quebrou a torradeira, e um vizinho mandou você ir ao café do conserto, aos sábados. Uma mulher consertou em quatro minutos com uma chave de fenda velha. No cabo estava gravado o nome ${h.dn}.` };

// ======================================================================
// REPÚBLICA DE INVERNO
// ======================================================================
FIM.rep = { ic: '🧊', t: 'República de inverno', s: () => 'De junho a agosto, uma geladeira só', z: f => (f.c >= 2 ? 'Morou numa república de inverno, com regulamento' : '') };
const amigaV = () => one(B.friends().filter(p => p.age >= 60 && !p.away));
cena({ id: 'vh_rep1', ini: 'rep', min: 66, max: 86, w: 1.4, cond: () => !B.partner() && !!amigaV(), icon: '🧊', dx: 'Uma casa para quatro no inverno', title: 'Uma geladeira só', setup: () => ({ p: amigaV() }),
  text: (G, c) => `${N(c.p)} fez a conta num guardanapo: quatro pessoas sozinhas, quatro casas frias, quatro sopas para um. "E se, de junho a agosto, fosse uma casa só?"`,
  choices: [
    { t: 'Topar, com quarto próprio', fx: (G, c) => { anda('rep', 1, 0, { p: c.p.id }); B.bond(c.p, 12); S('hap', 10); return ok(`Vocês juntaram as cobertas na casa ${gp(c.p, 'do', 'da')} ${N(c.p)}. Na primeira noite, ninguém quis ir para o quarto próprio. Dormiram os quatro na sala, no meio de um filme.`); } },
    { t: 'Topar e escrever o regulamento', fx: (G, c) => { anda('rep', 1, 1, { p: c.p.id }); B.bond(c.p, 9); S('hap', 8); return ok(`Artigo 1: quem acaba com o café faz mais café. Artigo 2: é proibido falar de exame à mesa. Artigo 3: o artigo 2 não vale para quem estiver com medo.`); } },
    { t: 'Experimentar uma semana', fx: (G, c) => { anda('rep', 1, 2, { p: c.p.id }); B.bond(c.p, 8); S('hap', 7); return ok(`A semana acabou num domingo. Na segunda ninguém tocou no assunto. Em agosto você ainda estava lá, com a mala da semana.`); } }
  ] });
cena({ id: 'vh_rep2', fio: ['rep', 2], cond: () => !B.partner(), icon: '🔊', dx: 'O barulho da república', title: 'Reclamação de barulho', setup: () => ({ p: quem('rep') }),
  text: () => `Segundo inverno da república. Duas da manhã, bateram na porta. Eram os estudantes da casa ao lado, de pijama, pedindo para vocês abaixarem o som. Tinham prova às oito.`,
  choices: [
    { t: 'Abaixar e levar bolo de manhã', fx: () => { anda('rep', 2, 0); S('hap', 7); S('karma', 2); return ok('Todos passaram na prova e devolveram o prato, com outro bolo, horrível. A república comeu inteiro, em respeito.'); } },
    { t: 'Convidar para entrar', fx: () => { anda('rep', 2, 1); S('hap', 10); return ok('Um deles era de Farmácia e organizou os remédios dos quatro. Outro aprendeu truco. Ninguém foi à prova. Um dos professores mora na rua de trás e também veio reclamar.'); } },
    { t: 'Explicar que era um bolero', fx: () => { anda('rep', 2, 2); S('hap', 8); return ok('Eles não sabiam o que era. Vocês mostraram, dois a dois, no corredor. Um casal de estudantes dançou até as três e foi fazer prova com cara de quem descobriu alguma coisa.'); } }
  ] });
cena({ id: 'vh_rep3', fio: ['rep', 3], cond: () => !B.partner(), icon: '🌸', dx: 'O fim do inverno na república', title: 'Setembro', setup: () => ({ p: quem('rep') }),
  text: (G, c) => `Último dia de agosto. As malas estão na porta, e ninguém pega a sua. ${N(c.p)} abriu a geladeira, olhou o único pote de sopa e perguntou de quem era.`,
  choices: [
    { t: '"É nosso"', fx: (G, c) => { fecha('rep', 3, 0); B.bond(c.p, 14); S('hap', 11); mem('A república de inverno ficou para a primavera', '🌸', c.p.id); return ok('Desfizeram as malas sem fazer votação. O regulamento ganhou o artigo 4: "O inverno acaba quando a gente quiser."'); } },
    { t: 'Dividir a sopa e marcar junho', fx: (G, c) => { fecha('rep', 3, 1); B.bond(c.p, 10); S('hap', 9); return ok('Quatro tigelas, quatro colheres e uma data na folhinha. Cada um levou uma cópia da chave. Em outubro já tinha gente aparecendo "só para ver se estava tudo fechado".'); } },
    { t: 'Levar a geladeira', fx: (G, c) => { fecha('rep', 3, 2); B.bond(c.p, 6); S('hap', 8); return ok(`Você pediu só uma lembrança. A geladeira agora fica na sua casa, e os outros três têm que ir até lá pegar as coisas. ${N(c.p)} percebeu o plano na segunda visita e elogiou.`); } }
  ] });

// ======================================================================
// XADREZ PELO CORREIO
// ======================================================================
FIM.xad = { ic: '♟️', t: 'Xadrez pelo correio', s: f => (f.c === 1 ? 'Um lance por carta, há trinta e um anos' : 'A letra mudou'), z: f => (f.c >= 3 ? 'Terminou uma partida de xadrez de mais de trinta anos' : '') };
cena({ id: 'vh_xad1', ini: 'xad', min: 66, max: 92, w: 1.1, rei: 1, icon: '♟️', dx: 'Xadrez pelo correio', title: 'Bispo na casa cinco',
  text: () => `Chegou um envelope com uma linha: "Bispo na casa cinco do cavalo. Sua vez." Faz trinta e um anos que você e Evaristo jogam xadrez pelo correio. Vocês nunca se viram. Olhando o tabuleiro, falta pouco: você vai ganhar.`,
  choices: [
    { t: 'Jogar para ganhar', fx: () => { anda('xad', 1, 0); S('hap', 5); B.skill('xadrez', 4); return ok('Você mandou a torre, com um ponto de exclamação. A resposta veio em nove dias, e só dizia: "Ora, ora."'); } },
    { t: 'Jogar para durar', fx: () => { anda('xad', 1, 1); S('hap', 7); B.skill('xadrez', 2); return ok('Você andou com um peão inofensivo. Evaristo respondeu com outro igual. Nesse ritmo, dá para mais uns seis anos.'); } },
    { t: 'Perguntar, no verso, como ele está', fx: () => { anda('xad', 1, 2); S('hap', 7); return ok('Em trinta e um anos, ninguém tinha escrito no verso. Ele escreveu: "Bem. Tenho uma horta e uma filha. E o senhor?"'.replace('o senhor', g('o senhor', 'a senhora')) + ' O lance dele quase não coube.'); } }
  ] });
cena({ id: 'vh_xad2', fio: ['xad', 2], rei: 1, icon: '✉️', dx: 'Xadrez pelo correio', title: 'A letra mudou',
  text: () => `A carta demorou oito meses, e a letra era outra: "Papai está com a mão ruim. Ele fala e eu escrevo. Torre para a primeira casa do rei. Ele mandou dizer que viu o que você está fazendo."`,
  choices: [
    { t: 'Propor empate', fx: () => { anda('xad', 2, 0); S('hap', 5); return 'A resposta veio com letras enormes, tortas, dele mesmo: "NUNCA." Embaixo, a filha escreveu: "Ele não se animava assim desde março."'; } },
    { t: 'Dar o xeque', fx: () => { anda('xad', 2, 1); S('hap', 7); return ok('Você deu o xeque. A filha escreveu de volta: "Papai gritou tão alto que o vizinho veio ver. Depois pediu o tabuleiro na cama e não dormiu. Obrigada."'); } },
    { t: 'Errar de propósito', fx: () => { anda('xad', 2, 2); S('hap', 5); return '"Ele disse para o senhor jogar direito", escreveu a filha, "ou ele vai aí." Você jogou direito. Ficou torcendo para ele vir.'.replace('o senhor', g('o senhor', 'a senhora')); } }
  ] });
cena({ id: 'vh_xad3', fio: ['xad', 3], rei: 1, icon: '♚', dx: 'O fim do xadrez pelo correio', title: 'É a sua vez',
  text: () => `O envelope veio fino. "Papai se foi em agosto. O tabuleiro está montado na sala, do jeito que ficou. Eu espano em volta. É a sua vez." Assinado: Regina, a filha.`,
  choices: [
    { t: 'Mandar o lance', fx: () => { fecha('xad', 3, 0); S('hap', 9); mem('Continuou a partida de Evaristo com a filha dele', '♟️'); return ok('Regina respondeu em nove dias, com um cavalo inesperado. Ela aprendeu escrevendo os lances dele. Você olhou o tabuleiro e, pela primeira vez em décadas, está perdendo.'); } },
    { t: 'Deitar o seu rei', fx: () => { fecha('xad', 3, 1); S('hap', 7); S('karma', 3); mem('Deitou o rei para Evaristo', '♟️'); return ok('Você escreveu: "Rei deitado. Ele ganhou." Regina leu em voz alta na frente do tabuleiro e disse que, na hora, uma peça caiu. Pode ter sido o gato.'); } },
    { t: 'Ir até lá e jogar na sala dele', sub: '🚌 viagem', cond: G => G.money >= P(900), fx: () => { fecha('xad', 3, 2); B.money(-P(900)); S('hap', 12); mem('Conheceu a sala de Evaristo e terminou a partida lá', '♟️'); return ok('A sala tinha uma caixa com todas as suas cartas, em ordem. Você sentou, olhou o tabuleiro e deu o último lance em voz alta. Regina fez café para três, sem perceber.'); } }
  ] });

// ======================================================================
// BANCO DE IMAGENS
// ======================================================================
FIM.img = { ic: '🖼️', t: 'O seu sorriso', s: () => 'Está em onze cartazes, um deles de pomada', z: f => (f.c >= 2 ? 'Virou cartaz de pomada' : '') };
cena({ id: 'vh_img1', ini: 'img', min: 65, max: 88, w: 1, cond: G => !B.astro(G), icon: '📸', dx: 'A sua foto nos cartazes', title: 'Sorriso profissional',
  text: () => `Na praça, um fotógrafo pagou ${R$(P(350))} para você sorrir segurando um tablet desligado. Isso foi em março. Agora você está no cartaz de um plano de saúde, de um prédio na planta e de uma pomada.`,
  choices: [
    { t: 'Reclamar da pomada', fx: () => { anda('img', 1, 0); B.earn(P(350)); S('hap', 4); return 'O contrato dizia "usos diversos". Você pediu para ver os outros usos. Tem um na Finlândia. Não tinha tradução, mas você parece muito feliz.'; } },
    { t: 'Colecionar os cartazes', fx: () => { anda('img', 1, 1); B.earn(P(350)); S('hap', 7); return ok('Você já tem onze. No da imobiliária, puseram você abraçando uma pessoa que nunca viu. Vocês formam um belo casal, e o apartamento é de dois quartos.'); } },
    { t: 'Mandar uma foto séria, para equilibrar', fx: () => { anda('img', 1, 2); B.earn(P(350)); S('hap', 5); return ok('Usaram também. A séria ilustra uma reportagem sobre o preço do tomate. É a sua melhor foto em anos.'); } }
  ] });
cena({ id: 'vh_img2', fio: ['img', 2], icon: '🧴', dx: 'Reconheceram você do cartaz', title: '"Você me ajudou tanto"',
  text: () => `No ônibus, uma desconhecida segurou as suas mãos, emocionada: "Você me ajudou tanto." Era o cartaz da pomada. Ela passou por ele todo dia, durante um ano difícil, e achava que você estava torcendo por ela.`,
  choices: [
    { t: 'Perguntar se ela melhorou', fx: () => { fecha('img', 2, 0); S('hap', 9); S('karma', 2); return ok('Melhorou. Contou tudo até o ponto final. Na descida, você disse: "Eu sabia." Tecnicamente não sabia, mas passou a saber.'); } },
    { t: 'Explicar que era só uma foto', fx: () => { fecha('img', 2, 1); S('hap', 5); return '"Eu sei que é foto", disse ela. "Mas a senhora sorriu de verdade." Você tentou lembrar daquele dia. O fotógrafo tinha tropeçado no pombo. Era verdade mesmo.'.replace('a senhora', g('o senhor', 'a senhora')); } },
    { t: 'Torcer por ela daqui em diante', fx: () => { fecha('img', 2, 2); S('hap', 9); return ok('Vocês trocaram telefone. Toda segunda ela manda "bom dia" e você responde com a foto do cartaz. Virou figurinha.'); } }
  ] });

// ======================================================================
// BARBOSA, O PAPAGAIO
// ======================================================================
const FRASE = ['"Quem é que vai querer café?"', '"Eu avisei."', '"Pode ir, eu tranco."'];
const barb = () => B.npcs('pet').find(p => p.species === 'Papagaio' && p.vhp);
FIM.pap = { ic: '🦜', t: 'Barbosa', s: () => 'Está aprendendo a falar com a sua voz', z: f => (f.c >= 2 ? `Ensinou um papagaio a dizer ${FRASE[f.v[1]]}` : '') };
cena({ id: 'vh_pap1', ini: 'pap', min: 66, max: 88, w: 1.1, cond: G => B.sys.home.predio(G) && !B.npcs('pet').some(p => p.species === 'Papagaio') && B.npcs('pet').length < 5, icon: '🦜', dx: 'O papagaio herdado', title: 'Herança falante',
  text: () => `Dona Quitéria, do quarto andar, se foi aos 96 e deixou para você, por escrito, o papagaio. Barbosa tem 30 anos e fala com a voz dela: "Fecha o gás!" Papagaio vive mais que muita dívida.`,
  choices: [
    { t: 'Ficar com ele', fx: () => { const p = B.addPet({ species: 'Papagaio', name: 'Barbosa', g: 'm', age: 30, maxAge: 78, bond: 55 }); p.vhp = 1; anda('pap', 1, 0, { p: p.id }); S('hap', 6); return ok('Na primeira noite, às onze em ponto, Dona Quitéria mandou você fechar o gás. Você levantou e fechou. Estava aberto.'); } },
    { t: 'Ficar e pôr a gaiola na janela dela', fx: () => { const p = B.addPet({ species: 'Papagaio', name: 'Barbosa', g: 'm', age: 30, maxAge: 78, bond: 62 }); p.vhp = 1; anda('pap', 1, 1, { p: p.id }); S('hap', 7); return ok('A janela dá para o pátio. Às cinco, Barbosa chamou "Quitéria!", e três vizinhas apareceram na sacada ao mesmo tempo. Não se falou nada, e ficaram ali um pouco.'); } },
    { t: 'Arrumar outra casa para ele', fx: () => { fecha('pap', 1, 2); return 'Foi morar com um casal do terceiro andar. Eles não dormem direito, mas o gás do prédio nunca esteve tão fechado.'; } }
  ] });
cena({ id: 'vh_pap2', fio: ['pap', 2, 2], cond: () => !!barb(), icon: '🦜', dx: 'O papagaio com a sua voz', title: 'Com a sua voz', setup: () => ({ p: barb() }),
  text: () => `Barbosa está ficando com a sua voz, com a sua tosse e com o barulho do seu chinelo. Falta uma frase. É a que ele vai dizer pelos próximos quarenta anos, então convém pensar.`,
  choices: [0, 1, 2].map(i => ({ t: `Ensinar ${FRASE[i]}`, fx: (G, c) => { fecha('pap', 2, i); marca('papagaio', i); if (c.p) B.bond(c.p, 15); S('hap', 9); mem(`Ensinou Barbosa a dizer ${FRASE[i]}`, '🦜', c.p && c.p.id); return ok(['Levou um mês. Agora ele pergunta às três da tarde, e a casa inteira responde "eu". Ele nunca fez café nenhum.', 'Ele acerta sempre a hora. Caiu um copo, "Eu avisei." Queimou o arroz, "Eu avisei." Ele não avisou nada.', 'Ele diz toda vez que alguém sai. Tem visita que para na porta, olha para trás e demora mais um pouco.'][i]); } })) });
VH.ECO.papagaio = { min: 1, t: (h, i, G) => { const p = B.npcs('pet').find(x => x.species === 'Papagaio' && x.first === 'Barbosa'); if (!p) return `O papagaio ${h.dn} foi morar com uma tia. No telefone, ao fundo, você ouviu a voz ${h.dele}: ${FRASE[i]} A tia pediu desculpa. Você pediu para ela pôr o telefone mais perto da gaiola.`; B.bond(p, 20); S('hap', 9); B.memory(`Barbosa falou com a voz ${h.dn}`, '🦜', p.id); return `Barbosa passou semanas sem falar. Hoje, com a casa quieta, disse com a voz ${h.dn}: ${FRASE[i]} ${['Você respondeu que queria.', 'Você concordou, e chorou, e concordou de novo.', 'Você ficou na porta, com a chave na mão, sem ir.'][i]}`; } };

// ======================================================================
// UM NETO NA SUA CASA
// ======================================================================
FIM.mora = { ic: '🛏️', t: 'O quarto dos fundos', s: f => { const p = B.npc(f.p); return p ? `${N(p)} está morando com você` : ''; }, z: f => { const p = B.npc(f.p); return p && f.c >= 2 ? `Dividiu a casa com ${N(p)}` : ''; } };
cena({ id: 'vh_mora1', ini: 'mora', min: 60, max: 86, w: 2.6, cond: () => netos(17, 23).some(n => (n.bond ?? 50) >= 40), icon: '🛏️', dx: (G, c) => `${N(c.n)} no quarto dos fundos`, title: 'O quarto dos fundos', setup: () => ({ n: one(netos(17, 23).filter(n => (n.bond ?? 50) >= 40)) }),
  text: (G, c) => `${Rot(c.n)} passou num curso perto da sua casa e longe da ${dele(c.n)}. Veio "só conhecer o quarto dos fundos", com duas malas, um travesseiro e uma planta.`,
  choices: [
    { t: 'Entregar uma chave e nenhuma regra', fx: (G, c) => { anda('mora', 1, 0, { p: c.n.id }); B.bond(c.n, 12); S('hap', 8); return ok(`Na primeira semana, ${N(c.n)} chegou às quatro da manhã. Você estava acordad${o()}. Tomaram café. Virou o horário de vocês.`); } },
    { t: 'Combinar as regras por escrito', fx: (G, c) => { anda('mora', 1, 1, { p: c.n.id }); B.bond(c.n, 7); S('hap', 5); return ok(`Eram dez regras. ${N(c.n)} assinou e acrescentou a décima primeira: "Vale para as duas partes." Você já descumpriu a três, que é não comer em pé.`); } },
    { t: 'Dizer que o quarto dos fundos é o seu', fx: (G, c) => { anda('mora', 1, 2, { p: c.n.id }); B.bond(c.n, 10); S('hap', 7); return ok(`Você ficou com o quarto dos fundos, que tem a janela boa, e deu a ${N(c.n)} o da frente, que tem a rua. ${B.gpar(c.n, 'Os dois', 'As duas')} acham que saíram ganhando.`); } }
  ] });
cena({ id: 'vh_mora2', fio: ['mora', 2], cond: () => { const p = quem('mora'); return !!p && p.age <= 30; }, icon: '📋', dx: (G, c) => `A bronca de ${N(c.n)}`, title: 'A lista na porta', setup: () => ({ n: quem('mora') }),
  text: (G, c) => `Um ano morando juntos. Você saiu, encontrou uma amiga e voltou às onze e quarenta da noite, sem avisar. ${N(c.n)} estava na sala, de braços cruzados, com a luz acesa.`,
  choices: [
    { t: 'Pedir desculpa e mostrar o telefone sem bateria', fx: (G, c) => { fecha('mora', 2, 0); B.bond(c.n, 13); S('hap', 9); mem(`Levou bronca de ${N(c.n)} por chegar tarde`, '🕦', c.n.id); return ok(`"Eu só queria que você avisasse", disse ${N(c.n)}, com a voz exata de cada adulto que já esperou alguém. Depois esquentou a sua janta.`); } },
    { t: `"Já sou grande o bastante"`, fx: (G, c) => { fecha('mora', 2, 1); B.bond(c.n, 5); S('hap', 7); return ok(`"Enquanto morar comigo...", começou ${N(c.n)}, e parou, porque a casa é sua. ${B.gpar(c.n, 'Os dois', 'As duas')} riram até o vizinho bater na parede.`); } },
    { t: 'Contar onde estava, com todos os detalhes', fx: (G, c) => { fecha('mora', 2, 2); B.bond(c.n, 11); S('hap', 8); return ok(`Era uma roda de samba. ${N(c.n)} quis saber por que não foi ${gp(c.n, 'convidado', 'convidada')}. Na semana seguinte, foi. Quem chegou às quatro foram ${B.gpar(c.n, 'vocês dois', 'vocês duas')}.`); } }
  ] });
})();
