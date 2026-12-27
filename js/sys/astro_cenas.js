/* BoboLife — astro (prefixo aa_): as cenas de quem já é famoso, dos 35 aos 80. Motor em astro.js, linhas em astro_txt.js.
   AA.cena(id, { cond(G, x), setup, text, choices, peso }). peso: 1 qualquer fama · 2 a carreira da pessoa · 4 quem foi duas coisas.
   x = AA.ctx(G). AA.fica(cena, escolha, dados) guarda o que volta anos depois (X.ECO em astro_txt.js). */
'use strict';
(function () {
const B = window.B, AA = B && B.sys && B.sys.astro; if (!AA || !AA.cena) return;
const cena = AA.cena, fica = AA.fica, alguem = AA.alguem, g2 = AA.g2, X = G => AA.ctx(G);
const boa = t => ({ t, c: 'good' }), ruim = t => ({ t, c: 'bad' }), hap = n => B.stat('hap', n), kar = n => B.stat('karma', n), P$ = v => (v >= 10000 ? Math.round(B.price(v) / 1000) * 1000 : B.price(v)), R$ = v => B.fmt(v), g = (m, f) => B.g(m, f), cap = s => B.cap(s);
const F = (G, n) => (G.fame || 0) >= n;
const o2 = p => g2(p, 'o', 'a'), ele = p => g2(p, 'ele', 'ela'), Ele = p => g2(p, 'Ele', 'Ela'), dele = p => g2(p, 'dele', 'dela');
const cache = v => B.sys.special.starEarn(P$(v)); // devolve o que entrou de fato
const oferta = v => { const G = B.G, t = P$(v), l = Math.max(0, B.price(B.sys.special.STAR_CAP) - ((G.yr && G.yr.star) || 0)); return Math.min(t, l) + Math.round(Math.max(0, t - l) * 0.3); }; // o que vai entrar, já com o teto do ano
const perto = G => B.partner() && !B.partner().away ? B.partner() : B.kids().filter(k => k.age >= 8 && !k.away)[0] || null;
const parente = () => { const L = B.npcs(['irmao', 'primo', 'cunhado']).filter(p => p.age >= 18 && !p.away); return L.length ? B.pick(L) : null; };
const SOBRE = ['Falcão', 'Brandão', 'Seixas', 'Quintela', 'Moreira', 'Valadares'];
// o nome de outra pessoa conhecida, do mesmo ofício quando existe
const outra = G => {
  const x = X(G);
  if (x.cn && G.cn && Array.isArray(G.cn.el) && G.cn.el.length) { const e = B.pick(G.cn.el.filter(z => z[2] < G.year - 16)) || G.cn.el[0]; return { n: e[0], g: e[1] }; }
  if (x.mu && x.mu.on) try { const c = B.sys.musica.parada(G.year, G).map(z => z.c).find(z => z && !z.eu && z.sx !== 'p' && z.n !== (G.career.music.stage || '') && !(B.sys.musica.varios && B.sys.musica.varios(z))); if (c) return { n: c.n, g: c.sx === 'f' ? 'f' : 'm' }; } catch (e) { /* parada vazia */ }
  if (x.fb && G.ft.dez && G.ft.dez.n) return { n: `${G.ft.dez.n} ${SOBRE[G.ft.dez.n.length % SOBRE.length]}`, g: G.ft.dez.g || G.me.g };
  const p = alguem(G); return { n: `${p.n} ${B.pick(SOBRE)}`, g: p.g };
};
// uma letra trocada, sempre a mesma para o mesmo sobrenome
const TROCA = [[/ç/, 'ss'], [/ss(?=[aou])/, 'ç'], [/ss/, 'c'], [/ns(?=[aou])/, 'nç'], [/ns(?=[ei])/, 'nc'], [/z$/, 's'], [/es$/, 'ez'], [/nh/, 'n'], [/lh/, 'li'], [/rr/, 'r'], [/ei/, 'e'], [/ou/, 'o'], [/([aeiou])n([td])/, '$1$2'], [/ch/, 'x'], [/x/, 'ch'], [/qu/, 'c'], [/al/, 'au'], [/r$/, ''], [/s$/, ''], [/i/, 'e'], [/e/, 'i'], [/o$/, 'u'], [/a$/, 'o']];
const errado = l => { l = String(l || ''); for (const [a, b] of TROCA) if (a.test(l.slice(1))) return l[0] + l.slice(1).replace(a, b); return l + l.slice(-1); };
AA.errado = errado;

// ======================================================================
// QUALQUER FAMA
// ======================================================================
cena('rua', { min: 38, cond: (G, x) => x.px >= 60 && F(G, 35), icon: '🪧', title: 'A placa', dx: 'A rua com o seu nome', setup: G => ({ n: `${G.me.first} ${errado(G.me.last)}`, l: errado(G.me.last), m: B.npcs('mae')[0] || null }),
  text: (G, c) => `Puseram o seu nome numa rua ${B.deCid(G.city)}. Tocou a banda, puxaram o pano, e a placa dizia “Rua ${c.n}”.`,
  choices: [
    { t: 'Pedir para corrigirem', fx: (G, c) => { fica('rua', 0, { n: c.n }); return 'Abriram um processo. Quando chegou a vez dele, três famílias já tinham mudado o endereço no banco e pediram, com educação, para você deixar assim.'; } },
    { t: 'Bater palma', fx: (G, c) => { fica('rua', 1, { n: c.n }); kar(3); hap(4); return boa(`Na primeira fila, um senhor de sobrenome ${c.l} chorava. Era a primeira rua da família dele.`); } },
    { t: 'Passar a assinar do jeito da placa', fx: (G, c) => { fica('rua', 2, { n: c.n }); return c.m ? 'Você passou a tarde assinando com o erro. Sua mãe ligou à noite para saber o que o sobrenome tinha feito.' : 'Você deu onze autógrafos com o erro. O banco devolveu o décimo segundo, que era um documento.'; } }
  ] });
cena('casa', { min: 36, max: 78, cond: (G, x) => x.px >= 60 && F(G, 40) && G.country === ((G.flags && G.flags.tr_born) || 'BR'), icon: '🚌', title: 'Visita guiada', dx: 'O passeio à casa onde você nasceu',
  text: 'Todo sábado, um ônibus de turismo para na frente da casa onde você nasceu. A guia mostra a janela do seu quarto e a árvore em que você subia. Você nunca morou ali.',
  choices: [
    { t: 'Fazer o passeio, de boné', fx: () => { fica('casa', 0); hap(4); return boa('A guia contou que você era uma criança triste, muito boa de subir em árvore. Você perguntou onde ficava o banheiro. “O dele ou o nosso?”'.replace('O dele', g('O dele', 'O dela'))); } },
    { t: 'Avisar a dona da casa', fx: () => { fica('casa', 1); return 'Ela sabe. Vende água na janela e, por um pouco mais, a cama onde você dormia. Já vendeu seis.'; } },
    { t: 'Contar onde era de verdade', fx: () => { fica('casa', 2); return 'Levaram o ônibus até lá. É uma loja de pneu. Os turistas olharam os pneus em silêncio e pediram para voltar para a casa onde você nasceu.'; } }
  ] });
cena('filme', { min: 40, max: 76, cond: (G, x) => x.px >= 72 && F(G, 45), icon: '📓', title: 'Quem vai fazer você', dx: 'O filme da sua vida', setup: G => { const p = alguem(G, G.me.g); return { p, q: perto(G) }; },
  text: (G, c) => `Vão filmar a sua vida. ${c.p.n}, que vai fazer você, veio passar uma semana na sua casa para aprender. Trouxe um caderninho e a sua camisa preferida, igual.`,
  choices: [
    { t: 'Deixar que copie tudo', fx: (G, c) => { fica('filme', 0, { p: c.p }); return c.q ? `No terceiro dia, ${ele(c.p)} já ria igual a você. No quinto, ${c.q.first} chamou para jantar, e vieram dois.` : `No terceiro dia, ${ele(c.p)} já ria igual a você. No quinto, o porteiro entregou as suas cartas para a pessoa errada.`; } },
    { t: 'Inventar uma mania', fx: (G, c) => { fica('filme', 1, { p: c.p }); hap(3); return 'Você disse que sempre bate três vezes na porta antes de sair. Entrou no filme em quatro cenas, com música. Agora as pessoas esperam que você bata.'; } },
    { t: 'Perguntar o que já anotou', fx: (G, c) => { fica('filme', 2, { p: c.p }); return `“Conta o troco duas vezes”, leu ${c.p.n}. “Fala com a planta. Não gosta do próprio braço esquerdo.” Do braço você não sabia.`; } }
  ] });
const OBJ = { // o que o museu pede, de quem é, onde está
  fb: x => x.fb && { o: x.fb.gb ? `a camisa do seu gol contra ${x.fb.gb.r}` : `a sua última camisa do ${x.fb.cl}`, do: 'da camisa', u: 'Você achou embaixo da pia. É o pano de chão, e dos bons.' },
  mu: x => x.mu && x.mu.t && { o: `o papel em que você escreveu “${x.mu.t}”`, do: 'do papel', u: 'Você achou na gaveta da cozinha. No verso tem uma lista de compras, e alguém riscou a segunda estrofe para anotar “alho”.' },
  cn: x => x.cn && { o: `a roupa que você usou em “${x.cn.L[0].t}”`, do: 'da roupa', u: 'Você achou na casa de uma vizinha, que usa na festa junina há seis anos. Ela ficou muito sentida.' },
  pl: x => x.pl && { o: 'a caneta da sua primeira posse', do: 'da caneta', u: 'Você achou na cozinha, presa num barbante, ao lado da lista de compras. Falha no “a”.' },
  tb: x => x.tb && { o: 'a sua primeira câmera', do: 'da câmera', u: 'Você achou na lavanderia, segurando a porta. Segura muito bem.' }
};
cena('objeto', { min: 40, cond: (G, x) => x.px >= 62 && x.cs.some(k => OBJ[k] && OBJ[k](x)), icon: '🏛️', title: 'Para a vitrine', dx: 'O pedido do museu', setup: G => { const x = X(G), K = x.cs.filter(k => OBJ[k] && OBJ[k](x)); return K.length ? OBJ[B.pick(K)](x) : null; },
  text: (G, c) => `Um museu pediu ${c.o}. ${c.u}`,
  choices: [
    { t: 'Mandar assim mesmo', fx: (G, c) => { fica('objeto', 0, { do: c.do }); kar(2); return 'Puseram numa vitrine, com luz de cima. A plaquinha diz “manchas originais”.'; } },
    { t: 'Comprar igual e mandar', fx: (G, c) => { fica('objeto', 1, { do: c.do }); return 'Uma especialista examinou durante dois meses e deu o certificado. O verdadeiro continua trabalhando.'; } },
    { t: 'Dizer que se perdeu', fx: (G, c) => { fica('objeto', 2, { do: c.do }); return 'Abriram a exposição com uma vitrine vazia e o seu nome embaixo. É a mais visitada. Uma senhora chorou diante dela.'; } }
  ] });
cena('voz', { min: 36, max: 76, cond: (G, x) => F(G, 55) && x.cs.some(k => k !== 'pl'), icon: '🛗', title: 'Porta abrindo', dx: 'A voz do elevador',
  text: 'Um shopping quer a sua voz no elevador. São dezoito frases. A mais difícil é “porta abrindo”: pediram com um pouco mais de esperança.',
  choices: [
    { t: 'Gravar com esperança', fx: () => { fica('voz', 0); const v = cache(14000); return boa(`Foram quarenta e uma tentativas, e ficou a décima segunda. Pagaram ${R$(v)} e um vale-estacionamento.`); } },
    { t: 'Caprichar no subsolo', fx: () => { fica('voz', 1); const v = cache(14000); hap(4); return boa(`O seu “subsolo dois” saiu tão bonito que tem gente descendo sem ter carro. Pagaram ${R$(v)}.`); } },
    { t: 'Agradecer e não ir', fx: () => { fica('voz', 2); return 'Gravaram com alguém que te imita. Faz você melhor do que você, principalmente no quinto andar.'; } }
  ] });
cena('vizinho', { min: 35, max: 78, cond: G => F(G, 48), icon: '🚪', title: 'O barulho', dx: (G, c) => `${c.p.n}, que não sabe quem você é`, setup: G => ({ p: alguem(G) }),
  text: (G, c) => `${c.p.n} se mudou para o lado e veio reclamar do barulho. Falou por dez minutos, olhando para a sua cara, e não te reconheceu.`,
  choices: [
    { t: 'Pedir desculpa', fx: (G, c) => { fica('vizinho', 0, { p: c.p }); hap(5); return boa(`“Acontece”, disse ${c.p.n}. Na sexta-feira você fez barulho de novo, só para ver se ${ele(c.p)} voltava. Voltou.`); } },
    { t: 'Perguntar se não te conhece', fx: (G, c) => { fica('vizinho', 1, { p: c.p }); hap(3); return boa(`${c.p.n} olhou com boa vontade. “Da padaria?” Desde então você é a pessoa da padaria, e é muito bem tratad${B.o()}.`); } },
    { t: 'Convidar para entrar', fx: (G, c) => { fica('vizinho', 2, { p: c.p }); hap(4); return boa(`${c.p.n} passou por uma parede inteira de fotos suas com gente importante, parou, chegou perto e elogiou o rodapé.`); } }
  ] });
cena('festa', { min: 35, max: 64, cond: G => F(G, 65), icon: '🎂', title: 'O tema é você', dx: 'A festa com a sua cara',
  text: 'Uma menina vai fazer cinco anos e escolheu você como tema da festa. Tem painel, tem bolo com a sua cara. A mãe mandou o convite por educação.',
  choices: [
    { t: 'Aparecer de surpresa', fx: () => { fica('festa', 0); hap(4); return `${g('O animador vestido', 'A animadora vestida')} de você já tinha chegado. A mãe te levou para um canto da cozinha: “olha, a gente contratou só um${g('', 'a')}”.`; } },
    { t: 'Mandar um vídeo', fx: () => { fica('festa', 1); kar(2); return boa('Você gravou um parabéns bem animado. No vídeo de volta, as crianças correm atrás de um balão, e a aniversariante, no canto, come a sua orelha.'); } },
    { t: 'Perguntar onde compraram tudo', fx: () => { fica('festa', 2); return 'É um kit com 62 peças: chapéu, copo e a sua cara em guardanapo. Ninguém te pediu licença. Você comprou dois, para o Natal.'; } }
  ] });
cena('prova', { min: 36, max: 78, cond: (G, x) => x.px >= 62 && F(G, 40) && x.n >= 8 && !(G.fa.fn && G.fa.fn.p === 'prof'), icon: '📝', title: 'Questão 14', dx: 'A questão sobre você', setup: G => ({ y: G.year - B.rand(4, 8) }),
  text: (G, c) => `Você caiu na prova. Questão 14, cinco alternativas: o que você quis dizer com aquela frase de ${c.y}?`,
  choices: [
    { t: 'Resolver a questão', fx: () => { fica('prova', 0); return 'Você marcou B. O gabarito diz D. A explicação ocupa duas colunas e é muito mais bonita do que a sua.'; } },
    { t: 'Reclamar com a banca', fx: () => { fica('prova', 1); B.fame(1); return boa('Anularam a questão. Quarenta mil estudantes ganharam um ponto e um motivo para gostar de você.'); } },
    { t: 'Perguntar a um estudante', fx: () => { fica('prova', 2); return '“É a D”, disse um rapaz no ponto de ônibus, sem levantar a cabeça. “Fala da solidão.” Você falava do trânsito.'; } }
  ] });
cena('outra', { min: 35, max: 76, cond: (G, x) => F(G, 42) && x.n >= 6, icon: '🎙️', title: 'Sobre a sua carreira', dx: 'A entrevista', setup: G => ({ p: outra(G) }),
  text: (G, c) => `A entrevista era sobre a sua carreira inteira. A primeira pergunta foi como é ${c.p.n} na vida real. A segunda também.`,
  choices: [
    { t: 'Contar tudo o que sabe', fx: (G, c) => { fica('outra', 0, { p: c.p }); return `Você falou por duas horas e contou até a do guarda-chuva. A manchete saiu assim: “${c.p.n}, por quem conhece”. Na foto, você aparece até o ombro.`; } },
    { t: 'Puxar para o seu trabalho', fx: (G, c) => { fica('outra', 1, { p: c.p }); return `“Claro”, disse o repórter, virando a página. “O que ${c.p.n} acha do seu trabalho?”`; } },
    { t: (G, c) => `Ligar para ${c.p.n} ali mesmo`, fx: (G, c) => { fica('outra', 2, { p: c.p }); hap(3); return `${c.p.n} atendeu no viva-voz e falou de você durante vinte minutos, com carinho e com detalhes. Foi a melhor parte da entrevista. Cortaram.`; } }
  ] });
cena('bio', { min: 40, cond: (G, x) => x.px >= 42 && x.n >= 10, icon: '📖', title: 'Página 212', dx: 'O livro sobre outra pessoa', setup: G => ({ p: outra(G) }),
  text: (G, c) => `Saiu a biografia de ${c.p.n}, com quinhentas páginas. Você comprou no primeiro dia, para ver o que diz de você. É na 212, entre parênteses.`,
  choices: [
    { t: 'Ler os parênteses', fx: (G, c) => { fica('bio', 0, { p: c.p }); return '“(que também estava lá)”. Você leu o resto por teimosia. É ótimo. Na 212, dá vontade de pular.'; } },
    { t: 'Escrever para quem escreveu', fx: (G, c) => { fica('bio', 1, { p: c.p }); return 'Prometeram corrigir na segunda edição, e corrigiram: “(que, segundo a própria pessoa, também estava lá)”.'; } },
    { t: 'Escrever a sua', fx: (G, c) => { fica('bio', 2, { p: c.p }); hap(3); return `Você escreveu trezentas páginas em quatro meses. ${c.p.n} aparece na 212, fora dos parênteses, porque você é uma pessoa boa.`; } }
  ] });
cena('antes', { min: 40, cond: (G, x) => x.px >= 40 && F(G, 25), icon: '🧃', title: 'Lembra de mim?', dx: 'Quem te conhecia antes', setup: G => ({ y: G.birthYear + 10, p: alguem(G, 'm') }),
  text: 'Um homem saiu da fila, te abraçou e contou para todo mundo que vocês estudaram juntos. Você não lembra dele. Ele lembra de tudo, com data.',
  choices: [
    { t: 'Fingir que lembra', fx: () => { fica('antes', 0); return '“E a Neusa, hein?”, ele disse. “Pois é, a Neusa”, você disse. Falaram da Neusa por vinte minutos. Pode ter sido uma professora. Pode ter sido a tartaruga.'; } },
    { t: 'Confessar que não lembra', fx: (G, c) => { fica('antes', 1); kar(2); return `“Eu sentava atrás de você”, ele disse. “Em ${c.y}, você pediu a minha borracha emprestada.” Estava de mão estendida. Você mandou entregar uma caixa.`; } },
    { t: 'Perguntar como você era', fx: () => { hap(7); fica('antes', 2); return boa('Ele pensou bastante. “Normal”, disse. “Chovia, e você nunca trazia guarda-chuva.” É o melhor retrato que já fizeram de você.'); } }
  ] });
cena('premio', { min: 56, max: 80, cond: (G, x) => x.px >= 60 && !x.tem('cn') && x.cs.length > 0, icon: '🏆', title: 'Pelo conjunto', dx: 'O prêmio pelo conjunto da obra',
  text: 'Vão te dar um prêmio pelo conjunto da obra. A moça do telefone deu os parabéns e perguntou se você ainda consegue subir três degraus.',
  choices: [
    { t: 'Subir os três degraus', fx: () => { hap(5); B.fame(1); return boa('Eram cinco. Você subiu todos e ficou um tempo lá em cima, respirando. Acharam que era emoção e aplaudiram de pé.'); } },
    { t: 'Perguntar quem ganhou no ano passado', fx: () => { hap(-2); return 'Ela falou o nome com muito carinho e, depois de uma pausa, o horário da missa.'; } },
    { t: 'Avisar que a obra não acabou', fx: () => { hap(3); return '“É o que todos dizem”, ela respondeu, anotando. Marcaram para abril, por precaução.'; } }
  ] });
cena('colchao', { min: 45, max: 78, cond: (G, x) => F(G, 30) && (G.fame <= x.px - 6 || G.me.age >= 55), icon: '🛏️', title: 'Presença especial', dx: 'A inauguração da loja de colchões', setup: () => ({ v: oferta(38000) }),
  text: (G, c) => `Uma loja de colchões oferece ${R$(c.v)} para você inaugurar a filial. São quarenta minutos. O contrato diz: “deitar-se uma vez”.`,
  choices: [
    { t: 'Deitar uma vez', fx: (G, c) => { const v = cache(38000); hap(5); return boa(`O colchão era muito bom. Te acordaram na hora de fechar a loja. Pagaram ${R$(v)}, e a foto vendeu 214 colchões.`); } },
    { t: 'Ir e ficar em pé', fx: (G, c) => { const v = cache(38000); return `Você cortou a fita e sorriu por quarenta minutos, em pé. Pagaram ${R$(v)}. Um senhor perguntou se você tinha aquele em tamanho casal.`; } },
    { t: 'Recusar', fx: () => 'Chamaram outra pessoa conhecida, que deitou, rolou e quebrou a cama. Venderam tudo.' }
  ] });
cena('palestra', { min: 38, max: 74, cond: (G, x) => F(G, 40) && x.cs.length > 0, icon: '🔧', title: 'Resiliência', dx: 'A palestra na fábrica de canos', setup: () => ({ v: oferta(45000) }),
  text: (G, c) => `Uma fábrica de canos paga ${R$(c.v)} por uma palestra sua sobre resiliência. São trezentos vendedores, às oito da manhã de uma segunda-feira.`,
  choices: [
    { t: 'Falar de resiliência', fx: () => { const v = cache(45000); return `Você falou uma hora e recebeu ${R$(v)}. Na saída, um vendedor agradeceu muito e perguntou o que era resiliência.`; } },
    { t: 'Contar histórias da carreira', fx: () => { const v = cache(45000); hap(3); return boa(`Eles riram de tudo. No fim, o diretor subiu ao palco e explicou que a moral das histórias era vender mais cano. Você recebeu ${R$(v)}.`); } },
    { t: 'Pedir que eles falem', fx: () => { const v = cache(45000); kar(3); hap(5); return boa(`Um senhor do almoxarifado contou a vida dele em doze minutos, e aplaudiram de pé. Pagaram ${R$(v)} a você, que saiu com a impressão de que a palestra era dele.`); } }
  ] });
cena('retro', { min: 45, cond: (G, x) => x.px >= 65 && x.n >= 20, icon: '👕', title: 'Estampa', dx: 'A sua cara na camiseta',
  text: 'Um adolescente passou por você na calçada com a sua cara na camiseta. A cara de uns vinte anos atrás.',
  choices: [
    { t: 'Perguntar se ele gosta', fx: () => { fica('retro', 0); return '“É boa, não desbota”, ele disse, puxando a barra. “Esse aí é o logotipo da marca.”'; } },
    { t: 'Pôr o rosto do lado da estampa', fx: () => { fica('retro', 1); return 'Ele comparou os dois por um bom tempo e ficou com a camiseta. Depois ofereceu o lugar na sombra.'; } },
    { t: 'Comprar uma igual', fx: () => { fica('retro', 2); hap(2); return 'A moça da loja perguntou o seu tamanho e avisou que aquela estampa “é de um pessoal antigo”. Você levou duas.'; } }
  ] });
const VIRA = { // o filho que escolhe a mesma profissão: [o que fez, sobre o que você falou]
  fb: [k => `passou numa peneira com outro sobrenome, para ninguém saber. Na saída, o treinador comentou que aquele jeito de correr lembrava alguém.`, 'contrato e joelho'],
  mu: [k => `avisou que vai viver de música e cantou para você na cozinha. Canta igual a você antes de aprender.`, 'contrato e garganta'],
  cn: [k => `passou num teste para a novela e não contou a ninguém de quem é ${g2(k, 'filho', 'filha')}. O papel é de ${g2(k, 'órfão', 'órfã')}.`, 'fila de teste e cláusula de imagem'],
  pl: [k => `vai se candidatar ao grêmio da escola. Já tem número, música e um adversário que é ${g2(k, 'amigo dele', 'amigo dela')}.`, 'santinho e azia'],
  tb: [k => `abriu um canal. O primeiro vídeo se chama “Morando com gente famosa” e já passou de um milhão. Aparece a sua pantufa.`, 'comentário e sono']
};
const vaiSer = () => B.kids().filter(k => k.age >= 14 && k.age <= 17 && !k.away && !k.job && !(k.kd && (k.kd.path || k.kd.facul)))[0] || null;
cena('filho', { min: 35, max: 72, peso: 2, cond: (G, x) => x.px >= 55 && !!vaiSer() && x.cs.some(k => VIRA[k]), icon: '🪞', title: 'A mesma ideia', dx: (G, c) => `${c.k.first} e a sua profissão`, setup: G => { const k = vaiSer(), K = X(G).cs.filter(q => VIRA[q]); return k && K.length ? { k, q: B.pick(K) } : null; },
  text: (G, c) => `${c.k.first} ${VIRA[c.q][0](c.k)}`,
  choices: [
    { t: 'Ensinar o que você sabe', fx: (G, c) => { fica('filho', 0, { k: c.k.id }); B.bond(c.k, 5); return `Você falou três horas sobre ${VIRA[c.q][1]}. ${c.k.first} anotou uma linha: “dormir cedo”.`; } },
    { t: 'Não se meter', fx: (G, c) => { fica('filho', 1, { k: c.k.id }); B.bond(c.k, 3); return 'Você não se meteu com tanta força que só perguntou quatro vezes na primeira tarde.'; } },
    { t: 'Contar a parte ruim', fx: (G, c) => { fica('filho', 2, { k: c.k.id }); B.bond(c.k, 9); return boa(`Você contou tudo, até o que nunca conta. ${c.k.first} ouviu até o fim. “E você faria de novo?” Você demorou um pouco demais para dizer que não.`); } }
  ] });
cena('leilao', { min: 36, cond: (G, x) => F(G, 50) && !!parente(), icon: '🔨', title: 'Dou-lhe uma', dx: 'O guardanapo no leilão', setup: () => { const p = parente(); return p && { p, v: P$(900) }; },
  text: (G, c) => `Estão leiloando na internet um guardanapo com o seu autógrafo. O lance está em ${R$(c.v)}. Quem vende é ${g2(c.p, 'o seu', 'a sua')} ${B.relName(c.p).toLowerCase()} ${c.p.first}.`,
  choices: [
    { t: 'Dar o maior lance', cond: (G, c) => !c || B.canPay(c.v * 2), fx: (G, c) => { B.pay(c.v * 2); fica('leilao', 0); return `Você arrematou por ${R$(c.v * 2)}. É falso. A letra é de ${c.p.first}.`; } },
    { t: 'Assinar mais guardanapos', fx: (G, c) => { fica('leilao', 1, { p: { n: c.p.first, g: c.p.g } }); B.bond(c.p, 4); return `Você assinou duzentos e mandou pelo correio. Em uma semana, o seu autógrafo passou a custar o mesmo que um guardanapo.`; } },
    { t: 'Pedir a sua parte', fx: (G, c) => { fica('leilao', 2); B.bond(c.p, -4); return `${c.p.first} mandou dez por cento, que davam ${R$(Math.round(c.v / 10))}, embrulhados num guardanapo com o autógrafo ${dele(c.p)}.`; } }
  ] });
cena('doc', { min: 42, cond: (G, x) => x.px >= 65 && x.n >= 12, icon: '🎞️', title: 'Trinta e uma entrevistas', dx: 'O documentário sobre você', setup: G => ({ q: perto(G), y: G.year - 21 }),
  text: () => `Fizeram um documentário sobre você e entrevistaram trinta e uma pessoas. Você não foi chamad${B.o()}: “a gente já tinha bastante material”.`,
  choices: [
    { t: 'Assistir', fx: (G, c) => `Quem mais fala é um dentista que te atendeu uma vez, em ${c.y}. No fim, ele chora. Você também, um pouco, e marcou uma limpeza.` },
    { t: 'Oferecer uma entrevista', fx: () => { return 'Aceitaram. Você falou seis horas. Entraram sete segundos: você de costas, indo embora.'; } },
    { t: 'Descobrir quem da casa falou', fx: (G, c) => { if (!c.q) return 'Ninguém da família. Foi o porteiro, que contou a hora em que você apaga a luz e, sem querer, os melhores doze minutos do filme.'; B.bond(c.q, 4); return `${c.q.first} disse que “só respondeu umas perguntas”. São os melhores doze minutos do filme. Você aprendeu duas coisas sobre você.`; } }
  ] });

// ======================================================================
// FUTEBOL
// ======================================================================
cena('fb_despedida', { min: 35, max: 58, peso: 3, cond: (G, x) => !!x.fb && x.fb.y1 > 0 && G.year - x.fb.y1 >= 2 && G.year - x.fb.y1 <= 12 && G.ft.dsp !== G.year && x.fb.num > 0 && x.fb.num !== 42, icon: '🏟️', title: 'Terça, dez da manhã', dx: 'A sua camisa aposentada', setup: G => { const f = X(G).fb; return f && { cl: f.cl, no: f.no, n: f.num }; },
  text: (G, c) => `O ${c.cl} vai aposentar a sua camisa ${c.n}, ${c.no}. Marcaram para quarta, e choveu. Passaram para sábado, que já tinha um casamento no gramado. Agora é terça, às dez da manhã.`,
  choices: [
    { t: 'Ir na terça mesmo', fx: (G, c) => { fica('fb_despedida', 0, { cl: c.cl }); hap(7); B.memory(`O ${c.cl} aposentou a sua camisa ${c.n}`, '🏟️'); return boa('Vieram trinta e sete pessoas e o homem que corta a grama. Na hora do hino, ele desligou a máquina e tirou o chapéu.'); } },
    { t: 'Esperar uma data melhor', fx: (G, c) => { fica('fb_despedida', 1, { cl: c.cl }); hap(-2); return `Enquanto a data não saía, alguém da base pediu a ${c.n}, e deram. Para não ficar chato, aposentaram a 42, que ninguém nunca usou.`; } },
    { t: 'Juntar com o casamento', fx: (G, c) => { fica('fb_despedida', 2, { cl: c.cl }); hap(9); B.memory(`O ${c.cl} aposentou a sua camisa ${c.n} num casamento`, '💒'); return boa(`O noivo fez um gol, a noiva fez dois. Você entrou no segundo tempo e assinou como ${g('padrinho', 'madrinha')}. A camisa foi aposentada antes do bolo.`); } }
  ] });
cena('fb_pelada', { min: 35, max: 64, peso: 2, cond: (G, x) => !!x.fb && x.fb.y1 > 0 && G.year - x.fb.y1 >= 2, icon: '🥅', title: 'A regra nova', dx: 'A pelada de quinta', setup: G => { const f = X(G).fb; return f && { gol: f.pos === 'gol' }; },
  text: (G, c) => `Te chamaram para a pelada de quinta. Na parede do vestiário, embaixo do preço do colete, uma regra escrita à mão, com tinta fresca: “quem foi profissional joga ${c.gol ? 'na linha' : 'no gol'}”.`,
  choices: [
    { t: (G, c) => (c.gol ? 'Jogar na linha' : 'Ir para o gol'), fx: (G, c) => { hap(3); return c.gol ? 'Você correu uma hora atrás de um contador de cinquenta anos. No fim, ele te explicou, com paciência, o que é um passe.' : 'Passaram seis. No intervalo, o outro goleiro, que é contador, te explicou onde pôr os pés.'; } },
    { t: 'Fingir que não leu', fx: (G, c) => { hap(5); return c.gol ? 'Você pegou tudo, inclusive um pênalti do aniversariante. Na semana seguinte, mudaram o dia e não te avisaram.' : 'Você deu três canetas, uma delas no dono da bola. Na semana seguinte, mudaram o dia e não te avisaram.'; } },
    { t: 'Pedir para apitar', fx: () => 'Você marcou um pênalti aos dois minutos. Um pediatra te xingou com termos técnicos. Você aplicou o cartão e ele anotou a sua pressão.' }
  ] });
cena('fb_gol', { min: 38, peso: 2, cond: (G, x) => !!x.fb && !!x.fb.gb && !x.fb.pro && G.year - x.fb.gb.y >= 10 && x.fb.pos !== 'gol', icon: '📼', title: 'O gol, de novo', dx: 'O gol do jeito que foi', setup: G => { const f = X(G).fb; return f && f.gb && { r: f.gb.r, y: f.gb.y }; },
  text: (G, c) => `Passaram na televisão o seu gol contra ${c.r}, de ${c.y}. Você conta há anos que driblou três. No vídeo são dois, e um deles escorregou.`,
  choices: [
    { t: 'Continuar contando três', fx: (G, c) => { fica('fb_gol', 0, { r: c.r }); return 'Você incluiu o bandeirinha, que saiu do caminho. São três.'; } },
    { t: 'Corrigir a história', fx: (G, c) => { fica('fb_gol', 1, { r: c.r }); return 'Ninguém aceitou. “Foram três”, disse o motorista do táxi, ofendido. “Eu estava lá.”'; } },
    { t: 'Procurar quem escorregou', fx: (G, c) => { fica('fb_gol', 2, { r: c.r }); hap(6); return boa('Hoje vende barcos e atendeu rindo. “Eu conto que você driblou quatro”, disse. Ficou combinado assim.'); } }
  ] });
cena('fb_alambrado', { min: 37, max: 74, peso: 2, cond: (G, x) => !!x.fb && x.fb.y1 > 0 && G.year - x.fb.y1 >= 3, icon: '⚽', title: 'O pai do camisa 4', dx: 'O jogo das crianças de oito anos',
  text: 'Você parou para ver um jogo de crianças de oito anos. Do seu lado, no alambrado, o pai do camisa 4 grita a tática. Quando soube que você “também entende um pouco”, começou a explicar.',
  choices: [
    { t: 'Ouvir a explicação', fx: () => { hap(3); return 'Foram vinte minutos de marcação por zona, com pedrinhas no chão. Ele estava certo em quase tudo. A pedrinha do meio-campo era chiclete.'; } },
    { t: 'Perguntar se ele jogou', fx: () => { hap(4); return boa('“Até os quinze. Aí o joelho.” O pai do 7 levantou a calça e mostrou o dele. Em cinco minutos havia nove joelhos no alambrado, e o seu era o melhor.'); } },
    { t: 'Torcer para chover', fx: () => { hap(5); return boa('Choveu. Os pais correram para o carro. As crianças acharam que era a melhor parte do jogo, e o camisa 4 fez um gol nadando.'); } }
  ] });

// ======================================================================
// MÚSICA
// ======================================================================
cena('mu_cover', { min: 36, max: 78, peso: 2, cond: (G, x) => !!x.mu && !!x.mu.t && G.year - x.mu.y >= 5, icon: '🎤', title: 'Couvert artístico', dx: 'Quem canta você melhor', setup: G => { const m = X(G).mu; return m && m.t ? { p: alguem(G, G.me.g), m: m.t, on: m.on, y: m.y } : null; },
  text: (G, c) => `Num bar, ${c.p.n} canta “${c.m}” melhor do que você. No final tem uma nota altíssima que você nunca deu. O bar inteiro espera por ela.`,
  choices: [
    { t: 'Subir e cantar junto', fx: (G, c) => { fica('mu_cover', 0, { p: c.p }); hap(3); return `Uma mesa mandou uma cerveja para ${c.p.n} e uma água para você, com um bilhete: “você também leva jeito”.`; } },
    { t: 'Perguntar como faz aquela nota', fx: (G, c) => { fica('mu_cover', 1, { p: c.p }); hap(7); return boa(`“É sua”, disse ${c.p.n}. “Está na primeira gravação, de ${c.y}.” Foram ouvir no carro, com a porta aberta. Era mesmo.`); } },
    { t: 'Chamar para a sua turnê', cond: (G, c) => !c || c.on, fx: (G, c) => { fica('mu_cover', 2, { p: c.p }); kar(3); B.fame(1); return boa(`${c.p.n} entrou no coro, do lado esquerdo do palco. A nota voltou. Um crítico escreveu que a sua voz rejuvenesceu.`); } }
  ] });
cena('mu_espera', { min: 35, peso: 2, cond: (G, x) => !!x.mu && !!x.mu.t && G.year - x.mu.y >= 3, icon: '☎️', title: 'Aguarde na linha', dx: 'A música de espera', setup: G => { const m = X(G).mu; return m && m.t ? { m: m.t } : null; },
  text: (G, c) => `Você ligou para cancelar a internet. A música de espera é “${c.m}”, em versão de flauta. A sua posição na fila é a 43.`,
  choices: [
    { t: 'Cantar junto', fx: () => { fica('mu_espera', 0); hap(4); return boa('No segundo refrão entrou uma atendente. Ela pediu desculpas pela espera e pela música.'); } },
    { t: 'Aguardar em silêncio', fx: () => { fica('mu_espera', 1); return 'Foram quarenta e oito minutos. Na nona vez, você percebeu que o refrão é comprido e que podia ter cortado o assobio.'; } },
    { t: 'Avisar que a música é sua', fx: () => { fica('mu_espera', 2); return `“Todo mundo diz isso, senhor${g('', 'a')}”, respondeu a moça. Ela perguntou qual era o motivo do cancelamento. Você disse: “artístico”.`; } }
  ] });
const OUVE = [['te esperei', 'tem pastéis'], ['por nós', 'arroz'], ['sem perdão', 'cem pães'], ['no teu olhar', 'no meu colar'], ['volta pra mim', 'bota pudim']];
cena('mu_letra', { min: 36, max: 76, peso: 2, cond: (G, x) => !!x.mu && x.mu.on && x.n >= 8, icon: '👂', title: 'O que eles cantam', dx: 'A letra errada', setup: G => { const L = B.freshPick('aa_ouve', OUVE); return { a: L[0], b: L[1], n: Math.max(8, X(G).n) }; },
  text: (G, c) => `Numa música sua das antigas, você canta “${c.a}”. O público canta “${c.b}”. Faz ${B.anos(c.n)}, e você só entendeu agora.`,
  choices: [
    { t: 'Explicar no palco', fx: (G, c) => { fica('mu_letra', 0, { b: c.b }); return `Você parou a banda e explicou, com calma, que é “${c.a}”. Vinte mil pessoas disseram “aaah”. Depois cantaram “${c.b}”, mais alto.`; } },
    { t: 'Cantar a deles', fx: (G, c) => { fica('mu_letra', 1, { b: c.b }); hap(5); B.fame(1); return boa(`Você cantou “${c.b}”. Fez-se um silêncio de susto. Um homem na primeira fila gritou que você tinha errado a letra.`); } },
    { t: 'Virar o microfone para eles', fx: (G, c) => { fica('mu_letra', 2, { b: c.b }); hap(4); return boa('Da beira do palco dá para ouvir três versões ao mesmo tempo. A melhor é a de um senhor de bengala, que canta outra música.'); } }
  ] });
cena('mu_casamento', { min: 35, max: 76, peso: 2, cond: (G, x) => !!x.mu && x.n >= 5, icon: '💒', title: 'A entrada da noiva', dx: 'A música do casamento', setup: G => ({ p: alguem(G, 'f') }),
  text: (G, c) => `Você escreveu aquela música no pior ano da sua vida, sobre uma separação com caminhão de mudança. ${c.p.n} vai se casar e quer entrar na igreja com ela.`,
  choices: [
    { t: 'Cantar na igreja', fx: (G, c) => { hap(5); kar(3); return boa('O noivo chorou na parte do caminhão. A sogra chorou na parte da multa do aluguel. Foi lindo.'); } },
    { t: 'Explicar do que ela fala', fx: (G, c) => `“A gente sabe”, disse ${c.p.n}. “É que tem aquele assobio no meio.”` },
    { t: 'Mandar outra, mais feliz', fx: () => { kar(1); return 'Os dois ouviram a feliz inteira, de mãos dadas, agradeceram muito e entraram com a triste.'; } }
  ] });
const DISCO = ['sobre a chuva, com doze faixas e nenhum refrão', 'de canções de ninar para adultos', 'gravado só com coisas de cozinha', 'inteiro numa nota só, “com variações de intenção”'];
cena('mu_disco', { min: 38, max: 72, peso: 3, cond: (G, x) => !!x.mu && x.mu.on && x.n >= 10 && B.canPay(P$(120000)), icon: '💿', title: 'Ninguém pediu', dx: 'O disco que ninguém pediu', setup: () => ({ d: B.freshPick('aa_disco', DISCO), v: P$(60000) }),
  text: (G, c) => `Você quer gravar um disco ${c.d}. Ninguém pediu. A gravadora fez questão de dizer, por escrito, que ninguém pediu.`,
  choices: [
    { t: (G, c) => `Pagar do próprio bolso (${R$(c.v)})`, fx: (G, c) => { B.pay(c.v); fica('mu_disco', 0); hap(9); B.memory('Gravou o disco que ninguém pediu', '💿'); return boa('Vendeu 212 cópias. Você conhece 190 dessas pessoas. As outras 22 são as que te interessam.'); } },
    { t: 'Gravar na cozinha, de madrugada', fx: () => { fica('mu_disco', 1); hap(7); return boa('No minuto dezoito dá para ouvir a geladeira. A crítica elogiou muito a geladeira.'); } },
    { t: 'Deixar para lá', fx: () => { fica('mu_disco', 2); hap(-2); return 'Você deixou. De vez em quando, lavando a louça, sai um pedaço.'; } }
  ] });
cena('mu_flauta', { min: 36, max: 72, peso: 2, cond: (G, x) => !!x.mu && !!x.mu.t && x.px >= 45, icon: '🎵', title: 'Oito compassos', dx: 'O menino da flauta', setup: G => { const m = X(G).mu; return m && m.t ? { m: m.t, on: m.on } : null; },
  text: (G, c) => `Um menino da vizinhança está aprendendo “${c.m}” na flauta. São sempre os mesmos oito compassos, com o mesmo erro no sexto.`,
  choices: [
    { t: 'Tocar a campainha e ensinar', fx: () => { fica('mu_flauta', 0); hap(3); return 'Ele ouviu com atenção, agradeceu e tocou de novo, com o erro. “É que eu gosto assim.”'; } },
    { t: 'Pôr o erro no show', cond: (G, c) => !c || c.on, fx: () => { fica('mu_flauta', 1); hap(5); return boa('Você tocou com o erro. Um crítico escreveu três parágrafos sobre a ousadia do sexto compasso. O menino passou lá para cobrar.'); } },
    { t: 'Dar uma flauta melhor', fx: () => { fica('mu_flauta', 2); kar(4); return boa('Agora o erro tem um som lindo.'); } }
  ] });

// ======================================================================
// CINEMA E NOVELA
// ======================================================================
const LINGUA = { FR: 'francês', IT: 'italiano', DE: 'alemão', JP: 'japonês' };
cena('cn_dubla', { min: 40, max: 74, peso: 2, cond: (G, x) => !!x.cn && x.cn.L.length >= 6 && F(G, 50), icon: '🎧', title: 'A sua outra voz', dx: 'Quem faz a sua voz', setup: G => { const L = Object.keys(LINGUA).filter(k => k !== G.country && k !== (G.flags && G.flags.tr_born)), k = B.pick(L); return { p: alguem(G, G.me.g, k), l: LINGUA[k], y: G.year - 3 }; },
  text: (G, c) => `${c.p.n} faz a sua voz em ${c.l} há dezoito anos e veio te conhecer. Tem a sua risada, a sua pausa e uma dicção muito melhor.`,
  choices: [
    { t: 'Conversar a tarde inteira', fx: (G, c) => { fica('cn_dubla', 0, { p: c.p, l: c.l }); hap(5); return boa(`Vocês falaram ao mesmo tempo, por costume. ${c.p.n} terminava as suas frases meio segundo depois, olhando para a sua boca.`); } },
    { t: 'Perguntar como você é por lá', fx: (G, c) => { fica('cn_dubla', 1, { p: c.p, l: c.l }); return `“Mais inteligente”, disse ${c.p.n}. “Eu arrumo um pouco.”`; } },
    { t: 'Pedir que ligue para o seu banco', fx: (G, c) => { fica('cn_dubla', 2, { p: c.p, l: c.l }); hap(3); return boa(`${c.p.n} ligou, disse o seu nome e resolveu em quatro minutos uma coisa de ${c.y}. Foi em ${c.l}.`); } }
  ] });
const daSaude = x => x.cn && x.cn.L.find(w => /médic|doutora? |dentista|enfermeir|cirurgi|plantão/i.test(w.desc + ' ' + w.t) && !/advogad/i.test(w.desc));
cena('cn_medico', { min: 35, max: 78, peso: 5, cond: (G, x) => !!daSaude(x) && F(G, 45), icon: '✈️', title: 'Algum médico a bordo?', dx: 'O chamado no avião', setup: G => { const w = daSaude(X(G)); return w ? { t: w.t } : null; },
  text: (G, c) => `No avião, perguntaram se havia algum médico a bordo. Três fileiras viraram para você, que curou meio mundo em “${c.t}”.`,
  choices: [
    { t: 'Explicar que era só um papel', fx: () => { fica('cn_medico', 0); return '“Mas alguma coisa ficou”, insistiu a comissária. Ficou lavar as mãos. Você lavou, com muita técnica, e voltou para o lugar.'; } },
    { t: 'Ir até lá', fx: () => { fica('cn_medico', 1); kar(3); hap(4); return boa('Era enjoo. Você segurou a mão da senhora e disse, com a voz do papel, que ia ficar tudo bem. Ficou. Três passageiros quiseram marcar retorno.'); } },
    { t: 'Procurar um de verdade', fx: () => { fica('cn_medico', 2); kar(2); return 'Havia um na fila 22. Ninguém quis: ele não tinha cara. Você teve que ir junto e balançar a cabeça a cada frase.'; } }
  ] });
cena('cn_vilao', { min: 35, peso: 2, cond: (G, x) => !!x.cn && !!x.cn.v, icon: '🛒', title: 'O que você fez', dx: 'A bronca no mercado', setup: G => { const c = X(G).cn, w = c && c.v; return w ? { t: w.t, n: Math.max(1, G.year - w.ano) } : null; },
  text: (G, c) => `No mercado, uma senhora parou o carrinho na sua frente e te deu uma bronca pelo que você fez em “${c.t}”. Já faz ${B.anos(c.n)}. Ela está muito decepcionada.`,
  choices: [
    { t: 'Pedir desculpas', fx: () => { hap(2); return '“Para mim não precisa”, ela disse, e ficou esperando você ligar para a mocinha.'; } },
    { t: 'Pôr a culpa no roteiro', fx: () => '“Sempre tem uma desculpa”, ela disse para o açougueiro. O açougueiro concordou e pesou a sua carne com má vontade.' },
    { t: 'Fazer a cara do papel', fx: () => { hap(5); return boa('Ela gritou de alegria e chamou o marido, a moça do caixa e uma cunhada pelo celular. Você fez a cara sete vezes. Ganhou um melão.'); } }
  ] });
cena('cn_tipo', { min: 46, max: 78, peso: 2, cond: (G, x) => !!x.cn && x.cn.L.length >= 5, icon: '🎬', title: 'Mais em conta', dx: 'O teste para ser você', setup: G => ({ p: alguem(G, G.me.g), v: P$(9000) }),
  text: G => `Abriram teste para um papel descrito assim: “tipo ${G.me.first} ${G.me.last}, só que mais em conta”. Ligaram para saber se você quer tentar.`,
  choices: [
    { t: 'Fazer o teste', fx: () => { hap(-1); return 'Você ficou em terceiro lugar. Escreveram na ficha que faltava naturalidade.'; } },
    { t: 'Perguntar quanto é “mais em conta”', fx: (G, c) => `“${R$(c.v)}”, disseram. Você fez as contas e lembrou que, no começo, teria aceitado aquilo sorrindo, com almoço por sua conta.` },
    { t: 'Indicar alguém', fx: (G, c) => { kar(3); return boa(`Você indicou ${c.p.n}, que te imita nas festas do estúdio. Passou de primeira. Agora, quando você liga para lá, perguntam se é ${c.p.n}.`); } }
  ] });
cena('cn_enterro', { min: 58, peso: 2, cond: (G, x) => !!x.cn && x.at('cn') && x.cn.L.length >= 6, icon: '⚰️', title: 'De novo no capítulo vinte', dx: 'O seu enterro na televisão',
  text: 'É o quarto papel seguido em que você morre no capítulo vinte. A produção já tem o seu caixão, com o seu nome escrito a lápis do lado de dentro.',
  choices: [
    { t: 'Pedir uma morte melhor', fx: () => { hap(3); return 'Escreveram uma: você cai da escada, levanta, faz um discurso e cai de novo. A equipe aplaudiu. Na edição, ficou a primeira queda.'; } },
    { t: 'Cochilar durante o enterro', fx: () => { hap(6); return boa('Foi o melhor sono do mês. Gravaram o velório inteiro sem te acordar. A crítica falou em entrega.'); } },
    { t: 'Pedir para viver até o fim', fx: () => { hap(4); return boa('Deixaram. A sua personagem passou cento e quarenta capítulos numa poltrona, sabendo de tudo e sem que ninguém perguntasse. Foi a mais comentada.'); } }
  ] });

// ======================================================================
// POLÍTICA
// ======================================================================
const promessa = G => { const PR = B.sys.politica && B.sys.politica.PROM, L = ((G.pl && G.pl.pr) || []).filter(p => G.year - p.y >= 9 && PR && PR[p.k] && PR[p.k].t); return L.length ? { y: L[0].y, t: PR[L[0].k].t, ok: L[0].s === 1 } : null; };
cena('pl_santinho', { min: 40, peso: 3, cond: (G, x) => !!x.pl && !!promessa(G), icon: '🗳️', title: 'Um papel na bolsa', dx: 'O santinho guardado', setup: G => promessa(G),
  text: (G, c) => `Uma mulher tirou da bolsa um santinho seu de ${c.y}, sem uma dobra. Atrás, com a sua letra: “${c.t}”. Ela guardou por ${B.anos(G.year - c.y)} para te mostrar.`,
  choices: [
    { t: 'Explicar o que aconteceu', fx: (G, c) => { fica('pl_santinho', 0); return c.ok ? 'Você disse que aquilo foi feito, e falou da verba. Ela ouviu com atenção. “Eu sei que fez”, disse. “Queria saber quem escolheu a cor.”' : `Você falou da verba, da licitação e da enchente de ${c.y + 1}. Ela ouviu tudo com atenção e escreveu embaixo: “explicou”.`; } },
    { t: 'Dizer que não lembrava', fx: () => { fica('pl_santinho', 1); hap(-3); return '“Eu só queria saber isso”, ela disse. Guardou o santinho de volta na bolsa, no mesmo bolso, com o mesmo cuidado.'; } },
    { t: 'Assinar de novo, embaixo', fx: () => { fica('pl_santinho', 2); return 'Agora são duas assinaturas e duas datas. Ela conferiu as duas e disse que volta daqui a oito anos.'; } }
  ] });
cena('pl_viaduto', { min: 42, peso: 2, cond: (G, x) => !!x.pl && ['prefeito', 'governador', 'senador', 'presidente'].includes(x.pl.of), icon: '🌉', title: 'Obra de arte', dx: 'O viaduto com o seu nome',
  text: 'Inauguraram um viaduto com o seu nome. Ele sobe, faz uma curva muito bonita e desce no mesmo lugar.',
  choices: [
    { t: 'Cortar a fita', fx: () => { fica('pl_viaduto', 0); return 'Você cortou a fita na subida e, quarenta segundos depois, na descida. Era a mesma fita.'; } },
    { t: 'Perguntar para que serve', fx: () => { fica('pl_viaduto', 1); return '“Para o trânsito respirar”, disse o engenheiro, olhando para o sapato. Os taxistas já cobram a volta como passeio.'; } },
    { t: 'Trocar por outra homenagem', fx: () => { fica('pl_viaduto', 2); hap(3); return boa('Ofereceram uma rotatória ou um bebedouro. Você ficou com o bebedouro, que funciona.'); } }
  ] });
cena('pl_almoco', { min: 45, peso: 2, cond: (G, x) => !!x.pl && G.year - (G.fa.y0 || G.year) >= 8 && ['prefeito', 'governador', 'senador', 'presidente', 'depfed'].includes(x.pl.of), icon: '🍽️', title: 'Os seis da mesa', dx: 'O almoço dos adversários', setup: () => ({ v: P$(1400) }),
  text: 'Uma vez por ano, você almoça com cinco pessoas que já te chamaram de tudo em rede nacional. Você também já chamou. Hoje o assunto é colesterol.',
  choices: [
    { t: 'Contar o seu', fx: () => { hap(3); return '“211”, você disse. A mesa fez silêncio. Quem te chamou de vergonha da pátria empurrou a salada para o seu lado.'; } },
    { t: 'Puxar um assunto difícil', fx: () => { hap(4); return boa('Foi uma hora de dedo na cara. Aí alguém perguntou quem queria pudim, e foi a única votação unânime da carreira de todos ali.'); } },
    { t: (G, c) => `Pagar a conta (${R$(c.v)})`, cond: (G, c) => !c || B.canPay(c.v), fx: (G, c) => { B.pay(c.v); kar(1); return 'Três agradeceram. Dois pediram a nota, por hábito.'; } }
  ] });

// ======================================================================
// CANAL
// ======================================================================
const subs = d => { const t = B.G.tube; if (t) t.subs = Math.max(1000, Math.round((t.subs || 0) + d)); };
cena('tb_cadeira', { min: 35, max: 72, peso: 3, cond: (G, x) => !!x.tb && x.tb.on, icon: '🪑', title: 'O vídeo da cadeira', dx: 'A cadeira vazia',
  text: 'Você foi atender a porta e esqueceu a gravação ligada. O vídeo da sua cadeira vazia teve mais audiência que os seus últimos doze.',
  choices: [
    { t: 'Gravar mais da cadeira', fx: G => { fica('tb_cadeira', 0); subs((G.tube ? G.tube.subs : 0) * 0.02); return boa('A segunda parte foi ainda melhor. Nos comentários, pedem para você não voltar tão depressa.'); } },
    { t: 'Sentar e agradecer', fx: () => { fica('tb_cadeira', 1); return 'O comentário mais curtido é “com licença, você está na frente”. Quem fixou no topo foi você, sem querer.'; } },
    { t: 'Trocar de cadeira', fx: G => { fica('tb_cadeira', 2); subs(-Math.min(9000, (G.tube ? G.tube.subs : 0) * 0.02)); return ruim('Foi embora um pouco de gente. Disseram que a nova não tem presença.'); } }
  ] });
cena('tb_reage', { min: 36, max: 74, peso: 2, cond: (G, x) => !!x.tb && x.tb.on && G.year - x.tb.y >= 14, icon: '⏸️', title: 'Reagindo ao primeiro', dx: 'O seu primeiro vídeo', setup: G => { const t = X(G).tb; return t && { y: t.y }; },
  text: (G, c) => `Um canal de gente muito jovem reagiu ao seu primeiro vídeo, de ${c.y}. Pausaram nove vezes. Numa delas, para perguntar o que é um fio.`,
  choices: [
    { t: 'Reagir à reação', fx: () => { hap(3); return 'Eles reagiram à sua reação. No quinto vídeo ninguém lembrava mais do assunto, e todo mundo tinha ganhado dinheiro.'; } },
    { t: 'Explicar o fio', fx: () => { kar(3); return boa('Você explicou em doze minutos. Passaram numa aula de História, entre a caravela e o fax.'); } },
    { t: 'Apagar o primeiro vídeo', fx: () => { hap(-1); return 'Você apagou. Existem outros quatrocentos por aí, com setas, legenda e um círculo vermelho na sua sobrancelha.'; } }
  ] });
cena('tb_almoco', { min: 35, peso: 2, cond: (G, x) => !!x.tb && x.tb.on && (B.partner() || B.kids().length > 0 || B.parents().length > 0), icon: '🍗', title: 'Já tinham assistido', dx: 'O almoço de domingo',
  text: 'No almoço de domingo, ninguém perguntou como foi a sua semana. Já tinham assistido.',
  choices: [
    { t: 'Contar o que não foi ao ar', fx: () => { hap(5); return boa('Você contou a do encanador, com as vozes. Fazia meses que ninguém ria assim. “Por que você não põe no canal?” Você passou a farofa.'); } },
    { t: 'Perguntar da semana deles', fx: () => { hap(3); kar(2); return boa('Levou a tarde inteira. Uma prima se casou em março, e você não sabia. Ela não tem canal.'); } },
    { t: 'Filmar o almoço', fx: () => { hap(-3); return 'Todo mundo sentou direito e mastigou de boca fechada. Foi o almoço mais triste do ano, com uma luz linda.'; } }
  ] });

// ======================================================================
// QUEM FOI DUAS COISAS
// ======================================================================
cena('d_plmu', { min: 35, max: 80, peso: 6, cond: (G, x) => !!x.pl && x.at('pl') && !!x.mu && !!x.mu.t, icon: '🎶', title: 'Pela ordem', dx: 'O pedido da galeria', setup: G => { const m = X(G).mu; return m && m.t ? { m: m.t } : null; },
  text: (G, c) => `No meio da votação do orçamento, uma voz na galeria gritou o que todo mundo estava pensando: “toca ‘${c.m}’!”.`,
  choices: [
    { t: 'Cantar só o refrão', fx: () => { hap(5); B.fame(1); return boa('Foram quarenta segundos. A sessão foi suspensa, e a oposição fez a segunda voz.'); } },
    { t: 'Pedir silêncio', fx: () => 'Fizeram silêncio. Aí, bem baixinho, a galeria inteira começou a assobiar.' },
    { t: 'Prometer para depois da votação', fx: () => { hap(4); return boa('O orçamento passou em tempo recorde, votado por gente com pressa de ouvir música. Você pagou a promessa com três bis.'); } }
  ] });
cena('d_fbcn', { min: 35, max: 48, peso: 6, cond: (G, x) => !!x.fb && x.fb.pro && !!x.cn, icon: '🎭', title: 'Luz, câmera, treino', dx: 'O vestiário viu o seu filme', setup: G => { const c = X(G).cn; return c ? { t: c.L[0].t } : null; },
  text: (G, c) => `O vestiário inteiro foi ver “${c.t}”. Hoje, no primeiro lance do treino, o goleiro caiu no gramado, agarrou a sua camisa e pediu para você contar à mãe dele que ele lutou.`,
  choices: [
    { t: 'Pedir para repetir, com menos dor', fx: () => { hap(5); return boa('Repetiram sete vezes. O treinador esperou na beira do campo, com a prancheta no peito, e na oitava pediu uma fala.'); } },
    { t: 'Treinar sério', fx: () => 'Você treinou sério. Na primeira falta que sofreu, dez pessoas gritaram “corta”.' },
    { t: 'Dar uma chance ao roupeiro', fx: () => { hap(4); kar(3); return boa('O roupeiro chorou de verdade. Ninguém sabia que ele guardava aquilo. Ganhou palmas, um abraço e a tarde de folga.'); } }
  ] });
cena('d_plfb', { min: 36, max: 76, peso: 5, cond: (G, x) => !!x.pl && !!x.fb && x.fb.y1 > 0, icon: '🥅', title: 'O pênalti de novo', dx: (G, c) => (c.gol ? 'O debate sobre o seu frango' : 'O debate sobre o seu gol perdido'), setup: G => { const f = X(G).fb; return f && { y: Math.max(f.y1 - 3, G.birthYear + 20), gol: f.pos === 'gol' }; },
  text: (G, c) => `No debate da televisão, o adversário não disse uma palavra sobre o seu programa. Falou ${c.gol ? `do frango que você levou em ${c.y}, entre as pernas` : `do gol que você perdeu em ${c.y}, debaixo da trave`}.`,
  choices: [
    { t: (G, c) => (c && c.gol ? 'Falar do frango' : 'Falar do gol'), fx: () => { B.fame(1); return boa('Você gastou os três minutos explicando o quique da bola. No dia seguinte tinha subido quatro pontos.'); } },
    { t: 'Falar do programa', fx: () => 'O programa era bom. O jornal da manhã publicou o desenho do chute, com setas.' },
    { t: 'Chamar o adversário para bater um', fx: () => { hap(5); return boa('Improvisaram um gol no estacionamento da emissora. Ele mandou na lua. Você também. Foi o momento mais honesto da campanha.'); } }
  ] });
cena('d_cnpl', { min: 35, max: 80, peso: 6, cond: (G, x) => !!x.pl && x.at('pl') && !!x.cn, icon: '💧', title: 'Lágrima sob suspeita', dx: 'O seu choro na tribuna',
  text: 'Você se emocionou num discurso. A oposição protocolou um pedido para apurar se a lágrima era de verdade.',
  choices: [
    { t: 'Chorar de novo, para provar', fx: () => 'Saiu primeiro do olho esquerdo, como sempre. A comissão pediu para ver de outro ângulo.' },
    { t: 'Entregar o lenço', fx: () => { hap(2); return 'O lenço foi anexado ao processo. Está na folha 40, num saquinho, entre duas notas de combustível.'; } },
    { t: 'Dizer que foi alergia', fx: () => { hap(4); return boa('Preferiram acreditar na alergia. O plenário aprovou por unanimidade e mandou podar a árvore do pátio.'); } }
  ] });
cena('d_mucn', { min: 35, max: 74, peso: 5, cond: (G, x) => !!x.mu && x.mu.on && !!x.cn && x.at('cn'), icon: '🎙️', title: 'Está saindo bonito', dx: 'O papel de quem canta mal',
  text: 'O seu papel novo é o de alguém que canta muito mal. O diretor já mandou refazer a cena nove vezes. “Desculpa”, ele diz, “está saindo bonito.”',
  choices: [
    { t: 'Aprender a desafinar', fx: () => { hap(3); return boa('Levou uma semana e uma professora. A crítica falou em coragem. Um tio seu ligou preocupado.'); } },
    { t: 'Usar a voz de quem não sabe', fx: () => 'Puseram a voz do eletricista do estúdio. Ele recebeu flores, dois convites e uma reclamação do sindicato.' },
    { t: 'Cantar bonito e pronto', fx: () => { hap(2); return 'Mudaram o roteiro. No capítulo oito, a personagem viaja, estuda canto e volta com outro guarda-roupa.'; } }
  ] });
cena('d_mufb', { min: 35, max: 46, peso: 6, cond: (G, x) => !!x.fb && x.fb.pro && !!x.mu && !!x.mu.t, icon: '📣', title: 'A versão da arquibancada', dx: 'A sua música, contra você', setup: G => { const m = X(G).mu; return m && m.t ? { m: m.t, v: P$(212), gol: X(G).fb.pos === 'gol' } : null; },
  text: (G, c) => `A torcida adversária fez uma versão de “${c.m}” só para te xingar. Rima melhor do que a original.`,
  choices: [
    { t: 'Cantar junto', fx: (G, c) => { hap(5); return boa(`Você foi bater o ${c.gol ? 'tiro de meta' : 'escanteio'} cantando. Eles erraram a entrada do refrão, e a sua equipe fez o gol nesse intervalo.`); } },
    { t: 'Cobrar direito autoral', fx: (G, c) => { B.earn(c.v); return `Chegou um depósito de ${R$(c.v)}. No jogo seguinte, o valor já estava na letra.`; } },
    { t: 'Gravar a versão deles', fx: () => { hap(4); B.fame(1); return boa('Foi a sua gravação mais tocada do ano. Você divide os direitos com um setor inteiro da arquibancada, que já pediu nota fiscal.'); } }
  ] });
})();
