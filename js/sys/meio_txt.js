/* BoboLife — meio_txt: as cenas dos 30 aos 60 (motor em meio.js)
   E(chave, {...}) é o que acontece; V(chave, {...}) é a volta, anos depois. c = contexto do popup, z = o que ficou guardado, G = a vida.
   Opção: [rótulo, efeito, resposta, { v: guarda, $: preço, q: condição, f: efeito a mais }]. Nunca reordenar opções (o "E se?" conta com a ordem). */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
B.sys.meioTxt = (H, E, V) => {
const { P, R$, perto, paisT, onde, F, N, De, ele, Ele, dele, oa, g, o, cap, sx, nome, seu, propria, predio, aqui, mesmaCasa, br, um, pais, amigo, carro, emprego, anos } = H;
const faz = (G, z) => Math.max(1, G.year - z.y);

// quem ficou famoso vive as cenas com "fa: 1"; onde o rosto conhecido muda a história, o texto pergunta fam()
const fam = () => B.astro(B.G);

// 1. A reunião que elegeu você
E('sindico', { min: 31, max: 56, i: '📋', t: 'Assuntos gerais', dx: 'A reunião de condomínio', volta: [8, 14], se: G => propria(G) && predio(G),
  s: () => { const s = sx(), q = seu(s) + nome(s); return { q, g: { q, s } }; },
  x: 'A reunião de condomínio começou às 19h30. Às 20h10 você foi ao banheiro do salão. Às 20h14 você voltou, e estavam todos batendo palma.',
  o: [
    ['Assumir o cargo', 'h-1 k3', () => `Você virou ${g('síndico', 'síndica')} por aclamação. Seu primeiro ato foi trocar a lâmpada do terceiro andar, queimada havia seis anos. Um morador achou claro demais.`, { v: 1 }],
    ['Renunciar na hora', 'h2', c => `Você renunciou antes de sentar e pediu para constar em ata. A ata estava com ${c.q}, que estava procurando os óculos.`, { v: 2 }],
    ['Aceitar e nomear um vice', 'h3', c => `Você nomeou vice quem mais reclamava: ${c.q}. Faz tudo desde então e assina no seu nome, com uma letra melhor que a sua.`, { v: 3 }]
  ] });
V('sindico', { i: '🏛️', t: 'Falta a sua assinatura', dx: 'O mandato esquecido', se: (G, z) => aqui(z),
  x: (c, z, G) => `O banco telefonou. A conta do condomínio daquela reunião precisa da assinatura ${g('do síndico', 'da síndica')}, e pelo cartório ainda é você. ${z.v === 2 ? `A sua renúncia nunca entrou na ata, porque a ata nunca saiu da gaveta de ${z.q}.` : z.v === 3 ? `${z.q} assinou por você esse tempo todo e agora está com o braço na tipoia.` : 'Você largou o cargo faz tempo. Esqueceram de eleger outra pessoa.'} São ${anos(faz(G, z))} de mandato.`,
  o: [
    ['Assinar e pronto', 'h3 k3', 'Você assinou. Com isso liberaram o dinheiro do portão novo, aprovado no seu primeiro ano. O portão chega quinta.'],
    ['Convocar uma eleição', 'h7', 'Você convocou a eleição e passou a reunião inteira sem beber água. Às 20h10 alguém foi ao banheiro. Às 20h14 já estavam todos batendo palma.'],
    ['Cobrar a ajuda de custo atrasada', 'h5', (c, z, G) => `O conselho fez a conta de ${anos(faz(G, z))}, discutiu duas horas e pagou ${R$(P(900))} e um pudim.`, { f: () => B.money(P(900)) }]
  ] });

// 2. A cirurgia do vizinho que virou churrasco
E('cirurgia', { min: 32, max: 56, i: '🔥', t: 'Visita rápida e em silêncio', dx: 'A cirurgia do vizinho', volta: [7, 14], se: G => br(G) && propria(G) && B.comum(G),
  s: G => { const s = sx(), q = seu(s) + nome(s); return { q, s, pr: predio(G), g: { q, s } }; },
  x: c => `${c.q}, ${c.pr ? 'do primeiro andar' : 'da casa da frente'}, operou a vesícula na terça. No sábado os vizinhos foram fazer uma visita rápida e em silêncio. Às duas da tarde alguém trouxe carvão.`,
  o: [
    ['Levar linguiça', 'h6 k1', c => `Você ficou na grelha da calçada até as seis. ${c.q} assistiu da janela, de pijama, apontando qual já estava no ponto.`, { v: 1, $: 60 }],
    ['Levar uma canja', 'h3 k3', c => `Você levou a canja. ${c.q} agradeceu com os olhos cheios d’água, olhando por cima do seu ombro para a picanha.`, { v: 2 }],
    ['Pedir respeito ao doente', 'h2', c => `Você pediu para abaixarem a música, por respeito. ${c.q} gritou da janela que a música era pedido ${c.s === 'f' ? 'dela' : 'dele'}.`, { v: 3 }]
  ] });
V('cirurgia', { i: '🪟', t: 'A sua vez na janela', dx: 'O churrasco da sua cirurgia', se: G => br(G) && propria(G),
  x: (c, z) => `Você fez uma cirurgia pequena na quarta e voltou para casa com ordem de repouso. No sábado tocaram a campainha, só para uma visita rápida. ${mesmaCasa(z) ? 'Atrás da visita' : 'Era a rua antiga inteira, numa van. Atrás dela'} vinha um saco de carvão de dez quilos.`,
  o: [
    ['Mandar acender', 'h9 s1', (c, z) => (z.v === 1 ? `${z.q} assumiu a grelha, ergueu uma linguiça e olhou para você na janela: “Esta?” Você fez que não. A outra.` : z.v === 2 ? `${z.q} foi quem entrou primeiro, com uma tigela na mão. Era canja. “Eu não esqueci”, disse, com o sorriso de quem esperou anos por isso.` : `${z.q} ligou a música, olhou para a sua janela, abaixou por respeito e ficou esperando. Você pediu mais alto.`)],
    ['Dizer que o médico pediu repouso', 'h6', 'Todo mundo entendeu na hora. Fizeram o churrasco em repouso, de cadeira de praia, e só foram embora às nove.'],
    ['Aceitar só a farofa', 'h6', 'Veio a farofa. Veio também quem fez a farofa, com o marido, o cunhado do marido e um pandeiro.']
  ] });

// 3. O primo que voltou
E('primo', { fa: 1, min: 32, max: 55, i: '🎒', t: 'O primo que voltou', dx: 'O primo do sorvete', volta: [6, 12], se: G => onde(G) !== 'sem',
  s: G => { const s = sx(); return { s, n: nome(s), y: G.birthYear + 12, g: {} }; },
  x: c => `Tocou a campainha ${c.s === 'f' ? 'uma prima' : 'um primo'} de segundo grau que você não via desde os 12 anos. ${c.s === 'f' ? 'Ela' : 'Ele'} trazia uma mochila e uma calculadora. “Você me pagou um sorvete em ${c.y}. Fiz a conta com juros.”`,
  o: [
    [() => `Receber os ${R$(P(212))}`, 'h4', c => `${c.n} contou as notas duas vezes e pediu recibo. Depois ficou para o jantar e comeu o equivalente a três sorvetes.`, { v: 1, f: (c, z, G) => { B.money(P(212)); chega(c, G); } }],
    ['Perdoar a dívida', 'h5 k3', c => `${c.n} abriu um caderno, riscou “sorvete” e escreveu “favor”. Explicou que favor rende mais.`, { v: 2, f: (c, z, G) => chega(c, G) }],
    [c => `Perguntar por onde ${c.s === 'f' ? 'ela' : 'ele'} andou`, 'h4 i1', c => `Por nove cidades, pagando gente. O caderno tem oitenta e seis nomes. ${c.n} começou por você porque era o mais barato.`, { v: 3, f: (c, z, G) => chega(c, G) }]
  ] });
function chega(c, G) { const p = B.newNpc({ rel: 'primo', g: c.s, first: c.n, age: Math.max(20, G.me.age + B.rand(-3, 2)), bond: 62 }); c.g.id = p.id; }
V('primo', { i: '📒', t: 'A última linha do caderno', dx: 'O caderno do primo', se: (G, z) => { const p = B.npc(z.id); return !!p && (!p.alive || perto(p)) && onde(G) !== 'sem'; },
  s: (G, z) => { const p = B.npc(z.id); return p.alive ? { p, n: p.first } : { m: 1, n: p.first, s: p.g }; },
  x: (c, z) => (c.m ? `Chegou pelo correio o caderno ${c.s === 'f' ? 'da sua prima' : 'do seu primo'} ${c.n}, que morreu. Oitenta e seis nomes, todos riscados menos o seu. Na margem, a lápis: “este eu ia pagar pessoalmente”.` : `${c.n} apareceu com o caderno na mão. Dos oitenta e seis nomes, oitenta e cinco estão riscados. Falta o seu. “${z.v === 2 ? 'Favor' : 'Jantar'}, ${z.y}”, diz a linha, e ${ele(c.p)} não sabe quanto custa.`),
  o: [
    [c => (c.m ? 'Tomar um sorvete e riscar' : 'Cobrar um sorvete'), 'h8 b8', c => (c.m ? 'Você foi a pé até a sorveteria, pediu dois e riscou a última linha. O segundo derreteu em cima do caderno. A mancha ficou parecendo um recibo.' : `Vocês foram a pé até a sorveteria. ${c.n} pagou, riscou a última linha e ficou olhando para o caderno sem saber o que fazer com a caneta.`)],
    ['Deixar a linha aberta', 'h6 b6', c => (c.m ? 'Você guardou o caderno sem riscar. Enquanto a linha estiver aberta, alguém ainda deve voltar.' : `“Então eu volto”, disse ${c.n}, e guardou a caneta. Volta todo mês de julho, para ver se você já decidiu.`)],
    ['Escrever uma dívida sua', 'h7 b8', c => (c.m ? `Você abriu uma página nova e escreveu “uma visita”, com o nome ${c.s === 'f' ? 'dela' : 'dele'}. Ficou sem data.` : `Você abriu uma página nova e escreveu: “devo uma visita”. ${c.n} conferiu a letra e foi cobrar no mês seguinte.`)]
  ] });

// 4. A lasanha
E('lasanha', { fa: 1, min: 30, max: 55, i: '🍝', t: 'Família e Família de Verdade', dx: 'O racha da lasanha', volta: [4, 10], se: br,
  s: () => { const a = nome('f'); let b = nome('f'); for (let i = 0; i < 6 && b === a; i++) b = nome('f'); return { a, b, g: { a, b } }; },
  x: c => `No grupo da família, alguém escreveu que a lasanha da tia ${c.a} “quase chega na da tia ${c.b}”. Foram 214 mensagens. De manhã existiam dois grupos, “Família” e “Família de Verdade”, e você estava nos dois.`,
  o: [
    ['Ficar nos dois', 'h3', 'Você manda o mesmo bom-dia nos dois, com quarenta minutos de diferença para ninguém desconfiar.', { v: 1 }],
    ['Sair dos dois', 'h2', c => `Você saiu dos dois. Em cinco minutos criaram um terceiro, “Preocupados com ${B.me().first}”, e lá as duas tias se falaram.`, { v: 2 }],
    [c => `Defender a lasanha da tia ${c.a}`, 'h1 k1', c => `Você defendeu a da tia ${c.a}. A tia ${c.b} respondeu com um joinha. Faz uma semana que ninguém escreve nada embaixo dele.`, { v: 3 }]
  ] });
V('lasanha', { i: '🎄', t: 'O mesmo salão, às oito', dx: 'O Natal das duas lasanhas', se: br,
  x: (c, z, G) => `O dono de um salão de festas ligou para você. A “Família” e a “Família de Verdade” reservaram o Natal lá, no mesmo dia, na mesma hora, e as duas deram o seu nome como contato de emergência. A tia ${z.a} e a tia ${z.b} não se falam há ${anos(faz(G, z))}.`,
  o: [
    ['Confirmar as duas e não contar', 'h10', (c, z) => `Às oito entraram duas famílias e duas travessas. Às nove ninguém sabia mais qual lasanha era de quem. A tia ${z.a} repetiu a da tia ${z.b} e elogiou o próprio tempero.`, { f: () => B.memory('A família dividiu o mesmo salão no Natal', '🍝') }],
    ['Avisar as duas tias', 'h7 k2', (c, z) => `Você avisou a tia ${z.a}. Ela já sabia. Avisou a tia ${z.b}. Ela também. As duas tinham escolhido o salão por causa disso.`],
    ['Levar uma lasanha congelada', 'h9', (c, z, G) => `As duas tias provaram a sua. Trocaram um olhar, o primeiro em ${anos(faz(G, z))}, e passaram o resto da noite juntas, contra você.`, { $: 45 }]
  ] });

// 5. A primeira vez que chamaram você de senhor
E('senhor', { fa: 1, min: 34, max: 46, i: '🚪', t: 'Pode passar', dx: 'O menino da padaria', volta: [18, 24],
  x: () => `Na padaria, um menino de uns oito anos segurou a porta e disse: “Pode passar, ${g('senhor', 'senhora')}.” Você olhou para trás. Não tinha ninguém.`,
  o: [
    ['Agradecer e passar', 'h1', 'Você passou com a dignidade que deu. Comprou o pão de sempre e, sem ter planejado, um com fibras.', { v: 1 }],
    ['Explicar que é “você”', 'h2', () => `“Tá bom, ${g('seu', 'dona')} Você”, disse o menino, para encerrar o assunto.`, { v: 2 }],
    ['Segurar a porta para ele', 'h4 k1', 'Você segurou a porta para ele. Ele segurou a outra para você. A fila esperou o fim da cerimônia.', { v: 3 }]
  ] });
V('senhor', { max: 80, i: '🥖', t: 'A mesma porta', dx: 'A porta da padaria', se: (G, z) => aqui(z),
  x: (c, z, G) => `Na padaria, um garoto segurou a porta para um rapaz de uns ${8 + faz(G, z)} anos e disse: “Pode passar, senhor.” O rapaz olhou para trás. Atrás só tinha você, e você conhecia aquele rosto. Em ${z.y}, era ele quem segurava a porta.`,
  o: [
    ['“Bem-vindo”', 'h8', '“Bem-vindo”, você disse. Ele demorou uns três segundos. Depois riu tanto que precisou segurar a porta de novo.'],
    ['Pagar o café dele', 'h7 k2', 'Você pagou o café. Ele perguntou se dali para a frente era sempre assim. Você empurrou para ele o pão com fibras.', { $: 14 }],
    ['Passar na frente', 'h6', (c, z) => (z.v === 2 ? `“Com licença, seu Você”, você disse, e passou. Ele ficou parado na porta, fazendo a conta.` : 'Você passou na frente dele e do garoto. O cargo tem vantagens, e você já conhece o caminho.')]
  ] });

// 6. O exame que era de outra pessoa
E('exame', { fa: 1, min: 38, max: 57, i: '🩸', t: 'Colesterol de atleta', dx: 'O exame trocado', volta: [5, 10], se: G => !!G.me.last,
  x: () => `O seu exame de sangue veio perfeito: colesterol de atleta, açúcar exemplar, ferro sobrando. No rodapé, o seu nome completo e a idade: 23 anos.`,
  o: [
    ['Ligar para o laboratório', 'h1 k1', () => `Destrocaram. O seu tem um asterisco em cada linha. ${g('O outro', 'A outra')} ${B.name(B.me())}, de 23 anos, mandou um recado pelo laboratório: “força”.`, { v: 1 }],
    ['Colar na geladeira assim mesmo', 'h5', () => `Ficou um mês na porta da geladeira. As visitas davam parabéns. O verdadeiro chegou depois e mora na gaveta dos manuais.`, { v: 2 }],
    [() => `Procurar ${g('o outro', 'a outra')} ${B.me().first}`, 'h5 k2', () => `Você achou ${g('o outro', 'a outra')} ${B.me().first} com o seu exame na mão, sem comer fritura havia nove dias. Destrocaram na hora, em pé, na porta de uma pastelaria.`, { v: 3 }]
  ] });
V('exame', { i: '💌', t: 'O seu casamento é no sábado', dx: 'O convite com o seu nome', se: (G, z) => aqui(z) && !!G.me.last,
  s: G => ({ x: nome(G.me.orient === 'g' ? G.me.g : G.me.g === 'f' ? 'm' : 'f') }),
  x: (c, z) => `Chegou o convite do seu casamento. Sábado, às cinco da tarde: ${B.name(B.me())} e ${c.x}. Você nunca ouviu falar de ${c.x}. Levou um minuto para lembrar ${g('do outro', 'da outra')} ${B.name(B.me())}, ${o()} do colesterol perfeito.`,
  o: [
    ['Ir, com presente', 'h9 k2', () => (fam() ? `Na entrada perguntaram o seu nome. Você disse. Acharam que ${g('o noivo', 'a noiva')} tinha contratado atração surpresa e puseram você em cima do palco, com um microfone.` : 'Na entrada perguntaram o seu nome. Você disse. Levaram você direto para o altar.'), { $: 220 }],
    ['Mandar um bilhete', 'h6 k1', () => `Você escreveu: “Boa sorte para nós.” Uma semana depois chegaram um pedaço de bolo e um exame de sangue novinho, para a sua geladeira.`],
    ['Ligar dizendo que não autorizou', 'h7', () => `Do outro lado, três segundos de silêncio. Depois uma gargalhada, e puseram você na mesa da família, entre dois tios que vieram pedir dinheiro emprestado a você.`]
  ] });

// 7. A chave da casa dos pais
E('chave', { fa: 1, min: 32, max: 55, i: '🗝️', t: 'Não virou', dx: 'A fechadura nova', volta: [7, 18], se: G => onde(G) !== 'pais' && pais().length > 0 && !G.assets.some(a => a.kind === 'casa' && /da família|da infância/.test(a.name || '')),
  s: () => { const p = pais()[0]; return { p, g: { id: p.id } }; },
  x: c => `Você foi ver ${N(c.p)} e usou a chave que carrega desde os 12 anos. A chave entrou e não virou. ${Ele(c.p)} abriu por dentro: “Ah, a fechadura é nova. Desde março.”`,
  o: [
    ['Pedir uma cópia', 'h1', c => `“Vou mandar fazer”, disse ${N(c.p)}. Depois perguntou, com toda a seriedade, para que você queria.`, { v: 1 }],
    ['Fingir que nem tentou', 'h2 b2', c => `Você disse que já ia tocar a campainha. ${cap(N(c.p))} olhou para a chave na sua mão e pôs mais um prato na mesa.`, { v: 2 }],
    ['Devolver a velha', 'h4 b4', c => `Você estendeu a chave velha. ${cap(N(c.p))} fechou a sua mão em volta dela. “Esta é sua. Só não abre.”`, { v: 3 }]
  ] });
const chv = z => { const p = B.npc(z.id); if (p && p.alive) return p; return B.parents().filter(q => !q.away)[0] || null; };
V('chave', { i: '🗝️', t: (c, z) => (c.p ? 'Um envelope sem assunto' : 'O portãozinho de serviço'), dx: 'A chave velha', se: (G, z) => { const p = chv(z); return p ? perto(p) && !B.moraCom(p) : aqui(z) && !G.assets.some(a => a.kind === 'casa' && /da família|da infância/.test(a.name || '')); },
  s: (G, z) => { const p = chv(z), m = B.npc(z.id); return p ? { p } : m ? { q: m } : null; },
  x: c => (c.p ? `${cap(N(c.p))} pôs um envelope na sua mão, na hora de ir embora, e mudou de assunto. Dentro tinha uma chave nova. “Para o dia em que eu não ouvir a campainha.”` : `No fundo da bolsa você achou a chave velha da casa ${De(c.q)} e passou por lá. Portão novo, cor nova, outra família. No canto do muro continua o portãozinho de serviço, que ninguém nunca trocou.`),
  o: [
    [c => (c.p ? 'Testar na hora' : 'Experimentar no portãozinho'), 'h7 b7', c => (c.p ? `Você saiu, fechou a porta e abriu. ${cap(N(c.p))} esperava do lado de dentro, de braços abertos, como se fosse Natal.` : `Virou na primeira. Você ficou um tempo com a mão no trinco. Depois fechou, com duas voltas, do jeito que ${ele(c.q)} gostava.`)],
    [c => (c.p ? 'Pôr no chaveiro, junto da velha' : 'Tocar a campainha'), 'h6 b4', c => (c.p ? 'As duas andam juntas no chaveiro. Só uma abre. A outra é a que você segura em sala de espera.' : 'Uma moça atendeu. Você mostrou a chave e não soube explicar. “Entra”, ela disse. “Na cozinha a gente não mexeu.”')],
    [c => (c.p ? 'Perguntar se está tudo bem' : 'Deixar na caixa de correio'), 'h5 b6', c => (c.p ? `“Está ótimo”, disse ${N(c.p)}. E, já fechando a porta: “Quinta eu faço bolo.” Você nunca tinha ido lá numa quinta. Agora vai.` : 'Você deixou a chave num envelope: “É do portãozinho. Tem que puxar para cima.” Passou a semana estranhando o peso do bolso.')]
  ] });

// 8. O amigo que ficou rico e não contou
E('rico', { min: 35, max: 57, i: '🧾', t: 'O dono do prédio', dx: 'O amigo que não contou', volta: [6, 12],
  se: G => B.comum(G) && !!amigo(30), s: () => { const p = amigo(30); return p ? { p, g: { id: p.id } } : null; },
  x: c => `${F(c.p)} divide a conta do bar até o último centavo desde que vocês se conhecem. Hoje o dono do bar veio até a mesa reclamar do aluguel. Com ${F(c.p)}.`,
  o: [
    ['Fingir que não ouviu', 'h2 b3', c => `Você perguntou se tinha mais molho. Na hora de pagar, ${F(c.p)} cobrou os ${R$(P(3))} que faltavam. Ninguém tocou no assunto.`, { v: 1 }],
    ['Perguntar quantos prédios são', 'h3', c => `“Este e uns outros”, disse ${F(c.p)}, sem tirar os olhos do cardápio. Pediu segredo e dividiu a conta.`, { v: 2 }],
    ['Pedir o camarão', 'h4', c => `Você pediu o camarão. ${F(c.p)} achou ótima ideia, comeu nove e dividiu a conta ao meio.`, { v: 3, $: 85 }]
  ] });
V('rico', { i: '🍟', t: 'Sem carteira', dx: 'O amigo que perdeu os prédios', se: (G, z) => perto(B.npc(z.id)), s: (G, z) => ({ p: B.npc(z.id) }),
  x: c => `${F(c.p)} chegou ao bar sem carteira. Os prédios foram embora num processo que durou anos, e ninguém soube, porque ninguém sabia dos prédios. ${Ele(c.p)} perguntou se hoje podia ser a sua vez.`,
  o: [
    ['Pagar a conta inteira', 'h6 b12 k3', c => `Você pagou. ${F(c.p)} leu a nota linha por linha, dobrou e guardou no bolso da camisa. No mês seguinte chegou ao bar com ela, para pagar a metade.`, { $: 140 }],
    ['Dividir, como sempre', 'h7 b12', c => `Você dividiu até o último centavo e emprestou a parte ${dele(c.p)}. ${F(c.p)} riu pela primeira vez na noite.`, { $: 70 }],
    ['Perguntar por que não contou', 'h5 b9', c => `“Porque você era a única pessoa que reclamava do preço da batata na minha frente”, disse ${F(c.p)}. Vocês reclamaram do preço da batata.`],
    ['Pedir para o bar pendurar', 'h5 b8', c => `O dono do bar abriu uma folha nova e escreveu os dois nomes. ${F(c.p)} pediu para assinar também. Fazia anos que não assinava nada.`]
  ] });

// 9. A poltrona da caçamba
E('poltrona', { min: 31, max: 55, i: '🛋️', t: 'Olha o que jogaram fora', dx: 'A sua poltrona velha', volta: [9, 18], se: G => propria(G) && B.comum(G),
  s: G => { const s = sx(); return { q: seu(s) + nome(s), s, pr: predio(G) }; },
  x: c => `Você deixou a poltrona rasgada na caçamba da esquina, à noite, para ninguém ver. De manhã ela estava na ${c.pr ? 'portaria' : 'porta da oficina'}, com ${c.q} em cima. “Olha o que jogaram fora!”`,
  o: [
    ['Elogiar o achado', 'h3', c => `${c.q} fez questão de que você experimentasse. Você sentou e afundou do lado esquerdo, no lugar de sempre.`, { v: 1 }],
    ['Confessar que era sua', 'h4 k1', c => `“Então me explica por que ela chia”, disse ${c.q}. Você explicou. Levou vinte minutos e envolveu um gato.`, { v: 2 }],
    ['Pedir de volta', 'h2', c => `${c.q} devolveu, com a cara de quem entrega um cachorro. Ela ficou mais onze dias na sua sala. Na segunda caçamba você foi de dia.`, { v: 3 }]
  ] });
V('poltrona', { i: '🏷️', t: 'Peça única', dx: 'A poltrona na vitrine',
  x: (c, z) => `Numa loja de móveis antigos, debaixo de uma luz só dela, estava a sua poltrona. Veludo novo, pés de latão. A etiqueta diz: “Peça única, resgatada em ${z.y}. ${R$(P(4800))}.”`,
  o: [
    ['Sentar para conferir', 'h7', 'Você sentou e afundou do lado esquerdo. O vendedor disse que aquilo era a alma da peça.'],
    ['Comprar de volta', 'h6', () => `Você pagou ${R$(P(4800))} por uma coisa que tinha jogado fora. Em casa, ela chiou. Você entendeu como um cumprimento.`, { $: 4800, f: () => B.addItem({ kind: 'item', name: 'Poltrona que foi e voltou', icon: '🛋️', value: P(1400), price: P(4800) }) }],
    ['Contar a verdade ao vendedor', 'h7 k1', () => `Você contou da caçamba. No dia seguinte a etiqueta dizia: “Peça com história. ${R$(P(6200))}.”`]
  ] });

// 10. O pote da tampa azul
const cozinha = () => um(B.npcs(['mae']).filter(p => perto(p) && !B.moraCom(p))) || um(B.npcs(['avo', 'pai']).filter(p => perto(p) && !B.moraCom(p) && p.age < 97));
E('pote', { fa: 1, min: 30, max: 52, i: '🫙', t: 'Devolver', dx: 'O pote da tampa azul', volta: [8, 20], se: G => propria(G) && !!cozinha(),
  s: () => { const p = cozinha(); return p ? { p, g: { id: p.id } } : null; },
  x: (c, z, G) => `${cap(N(c.p))} mandou você para casa com feijão num pote de tampa azul. Na tampa, em fita crepe: DEVOLVER. O último que você devolveu foi em ${G.year - 6}.`,
  o: [
    ['Devolver no domingo, lavado', 'h3 b5', c => `${cap(N(c.p))} testou a vedação, cheirou por dentro e mandou outro, com a mesma fita.`, { v: 1 }],
    ['Guardar com os outros seis', 'h2', 'Agora são sete tampas azuis no seu armário. Nenhuma fecha no pote que está embaixo dela.', { v: 2 }],
    ['Devolver com o seu feijão dentro', 'h5 b7', c => `${cap(N(c.p))} provou em pé, na cozinha, e disse que faltava sal. Repetiu duas vezes.`, { v: 3 }]
  ] });
V('pote', { i: '🫙', t: (c, z) => (c.m ? 'No fundo do armário' : 'Dezenove tampas azuis'), dx: 'O pote da tampa azul', se: (G, z) => { const p = B.npc(z.id); return !!p && propria(G) && (p.alive ? perto(p) && !B.moraCom(p) && !((((G.cu || {}).p || {})[p.id] || {}).d >= 2) : p.deathYear != null && G.year - p.deathYear >= 2); },
  s: (G, z) => { const p = B.npc(z.id); return p.alive ? { p } : { m: 1, q: p, n: G.year - p.deathYear }; },
  x: c => (c.m ? `No fundo do armário apareceu um pote de tampa azul. Na fita crepe, com a letra ${De(c.q)}: DEVOLVER. Faz ${anos(c.n)} que você não tem para quem.` : `${cap(N(c.p))} veio almoçar na sua casa e abriu o armário errado. Caíram dezenove tampas azuis. ${Ele(c.p)} contou em voz alta, uma por uma.`),
  o: [
    [c => (c.m ? 'Encher de feijão e levar a alguém' : 'Devolver todos hoje'), 'h7 b6 k3', c => (c.m ? 'Você levou para quem mora ao lado. O pote voltou lavado, com bolo dentro e um bilhete: “Agora é a sua vez.”' : `Encheram três sacolas. No portão, ${N(c.p)} tirou um pote de uma delas e pôs de volta na sua mão, com bolo dentro. “Este você devolve.”`)],
    [c => (c.m ? 'Usar todo dia' : 'Dizer que estava guardando'), 'h6 b4', c => (c.m ? 'Já levou arroz, parafuso e meio abacate. A tampa entortou um pouco. A fita você cobre com a mão na hora de lavar.' : `“Guardando”, repetiu ${N(c.p)}. Tirou uma fita crepe da bolsa e escreveu DEVOLVER nas dezoito que não tinham.`)],
    [c => (c.m ? 'Guardar no mesmo lugar' : 'Servir o almoço neles'), 'h4 b5', c => (c.m ? 'Você fechou o armário. No dia seguinte abriu de novo, só para ler.' : `Você pôs a mesa inteira em potes. No fim, ${N(c.p)} lavou o ${dele(c.p)}, secou e guardou na bolsa.`)]
  ] });

// 11. Flores para Celeste
E('flores', { fa: 1, min: 31, max: 54, i: '💐', t: 'Para Celeste', dx: 'As flores para outra pessoa', volta: [6, 12], se: propria,
  s: () => { const n = B.homonimo && B.takenNames(1).has('Celeste') ? nome('f') : 'Celeste'; return { n, g: { n } }; },
  x: c => `Hoje, 12 de agosto, entregaram na sua porta um buquê para “${c.n}”. Não mora nenhuma ${c.n} com você. O entregador mostrou a ordem: todo ano, neste endereço, já pago.`,
  o: [
    ['Pôr na água', 'h4', 'Duraram nove dias na sua sala. No agosto seguinte você já tinha comprado o vaso.', { v: 1 }],
    ['Perguntar aos vizinhos', 'h3 i1', c => `“A ${c.n} morou aí”, disse a vizinha mais antiga. “Faz tempo. Ela punha as flores na janela, para alguém ver da rua.”`, { v: 2 }],
    ['Mandar de volta', 'h1', () => `O entregador voltou em meia hora com o mesmo buquê. “O moço da loja falou que o pagamento é pela entrega. O resto é com ${g('o senhor', 'a senhora')}.”`, { v: 3 }]
  ] });
V('flores', { i: '🎩', t: 'Doze de agosto', dx: 'O homem das flores', se: (G, z) => aqui(z),
  x: (c, z) => `${mesmaCasa(z) ? 'Neste 12 de agosto quem trouxe as flores foi um senhor de chapéu.' : 'Telefonaram do seu endereço antigo: um senhor de chapéu, com flores, procurava quem morava ali. Você foi.'} “Eu sei que a ${z.n} não mora mais aqui”, ele disse. “Não mora mais em lugar nenhum. É que este foi o único endereço dela que eu tive.”`,
  o: [
    ['Convidar para um café', 'h7 k4', () => `Ele tomou dois e falou de uma tarde só. Na saída, deixou o buquê com você: “Já mudei o nome na loja.” Em agosto do ano seguinte chegaram flores para ${B.me().first}.`],
    ['Pôr as flores na janela', 'h7 k3', 'Você pôs o vaso na janela. Ele atravessou a rua, olhou de lá por um minuto e tirou o chapéu.'],
    ['Perguntar quem ela era', 'h4 k2', '“Minha vizinha da frente”, ele disse. “Eu ia falar com ela na semana seguinte.”']
  ] });

// 12. O que você faz no trabalho
const COMP = () => B.officeJob();
E('oficio', { fa: 1, min: 30, max: 54, i: '🖍️', t: 'O que faz quem cuida de mim', dx: 'O seu trabalho, na escola', volta: [13, 18], se: G => (!!G.job || B.astro(G)) && B.kids().some(k => k.age >= 6 && k.age <= 9 && !k.away && perto(k)),
  s: () => { const p = um(B.kids().filter(k => k.age >= 6 && k.age <= 9 && !k.away && perto(k))); const e = fam() ? 2 : COMP() ? 1 : 0; return p ? { p, e, g: { id: p.id, e } } : null; },
  x: c => `Na escola, cada criança explicou o trabalho de alguém da família. ${F(c.p)} mostrou um desenho seu com fumaça na cabeça e disse: ${c.e === 2 ? `“Todo mundo quer tirar foto com ${g('o meu pai', 'a minha mãe')}. Lá em casa ${g('ele', 'ela')} não acha os óculos.”` : c.e ? `“${g('Meu pai fica bravo', 'Minha mãe fica brava')} com o computador até dar seis horas.”` : `“${g('Meu pai', 'Minha mãe')} sai bem, volta ${g('cansado', 'cansada')}, e ninguém sabe o que acontece no meio.”`}`,
  o: [
    ['Explicar direito em casa', 'h2 b2', c => `Você explicou por quinze minutos. ${F(c.p)} ouviu tudo e perguntou: “E por que eles pagam?”`, { v: 1 }],
    [c => `Levar ${F(c.p)} para ver`, 'h5 b6', c => `${F(c.p)} passou a manhã do seu lado e fez um relatório completo para a turma: “Lá tem biscoito.”`, { v: 2 }],
    ['Emoldurar o desenho', 'h6 b5', 'Ficou no corredor de casa. Toda visita reconhece você pela fumaça.', { v: 3 }]
  ] });
const ofK = (G, z) => { const k = B.npc(z.id); return k && k.alive && !k.away && k.age >= 21 && k.age <= 36 && k.job && !/^(Desempregad|Estudante|Alun|Aposentad|Vestibuland|Univers|Estagi)/.test(k.job) ? k : null; };
V('oficio', { i: '☎️', t: 'Era isso?', dx: 'O telefonema das seis e dez', se: (G, z) => !!ofK(G, z), s: (G, z) => ({ p: ofK(G, z) }),
  x: (c, z) => `${F(c.p)} ligou às seis e dez da tarde, saindo do trabalho. ${z.e === 2 ? '“Hoje tiraram uma foto minha no trabalho. Era para o crachá. E eu não achava os óculos.”' : z.e ? `“Hoje eu fiquei ${B.gp(c.p, 'bravo', 'brava')} com o computador até dar seis horas.”` : `“Hoje eu saí bem, voltei ${B.gp(c.p, 'cansado', 'cansada')} e não sei o que aconteceu no meio.”`} Ficou um silêncio. “Era isso?”`,
  o: [
    ['“Era isso”', 'h8 b8', c => `“Era isso”, você disse. ${F(c.p)} riu. Vocês ficaram na linha mais uns minutos, sem assunto, ${B.gpar(c.p, 'cansados', 'cansadas')} do mesmo jeito.`],
    ['Perguntar se tem biscoito', 'h7 b7', (c, z) => `“${z.v === 2 ? 'Foi a primeira coisa que eu olhei' : 'Tem'}”, disse ${F(c.p)}. “De polvilho.” Então estava tudo certo.`],
    ['Mandar o desenho da fumaça', 'h8 b9', (c, z) => `${z.v === 3 ? 'Você tirou o quadro do corredor e mandou' : 'Você achou o desenho numa pasta e mandou'}. Hoje ele fica na mesa ${De(c.p)}, com um segundo boneco do lado, também com fumaça.`]
  ] });

// 13. Traição no salão
E('salao', { fa: 1, min: 34, max: 57, i: '💇', t: 'Quem foi?', dx: 'O corte com outra pessoa', volta: [5, 12], se: () => !B.hasDisease('calvicie'),
  s: () => { const s = sx(), n = nome(s); return { s, n, g: { s, n } }; },
  x: c => (fam() ? `Saiu na internet uma foto sua com um corte que ${c.n} não reconheceu. ${c.n} cuida da sua cabeça há onze anos. Hoje girou a cadeira, levantou uma mecha e fez a pergunta: “Quem foi?”` : `Numa viagem, você cortou o cabelo com outra pessoa. Na volta, ${c.n}, que cuida da sua cabeça há onze anos, girou a cadeira, levantou uma mecha e perguntou: “Quem foi?”`),
  o: [
    ['Confessar', 'h2 k1', c => `Você contou tudo: a cidade, a rua, o preço. ${c.n} cortou em silêncio. No fim, quis saber se pelo menos lavaram antes.`, { v: 1 }],
    [() => `Dizer que foi você ${g('mesmo', 'mesma')}`, 'h3', c => `“Graças a Deus”, disse ${c.n}, e contou para o salão inteiro que você tinha tido um surto.`, { v: 2 }],
    ['Perguntar se ficou ruim', 'h1', c => `“Ficou ótimo”, disse ${c.n}, num tom que você só conhecia de novela. Naquele dia não teve cafezinho.`, { v: 3 }]
  ] });
V('salao', { i: '💈', t: 'Na cadeira do canto', dx: 'O flagra no salão', se: (G, z) => aqui(z) && !B.hasDisease('calvicie'),
  x: (c, z) => `Do outro lado da cidade, fugindo da chuva, você entrou num salão qualquer. Na cadeira do canto, de capa e cabelo molhado, estava ${z.n}. Cortando com outra pessoa.`,
  o: [
    ['“Quem é?”', 'h8', (c, z) => `${z.n} ficou ${z.s === 'f' ? 'vermelha' : 'vermelho'} até a raiz, que por sinal estava por fazer. “É só quando chove”, disse.`],
    ['Sentar na cadeira ao lado', 'h8', (c, z) => `Vocês cortaram lado a lado, olhando para a frente. Na segunda-feira, no salão de sempre, ${z.n} serviu o café em xícara de visita.`, { $: 60 }],
    ['Sair de fininho', 'h5 k1', (c, z) => `Você saiu na chuva mesmo. À noite chegou uma mensagem de ${z.n}: “Eu vi. Estamos quites.”`]
  ] });

// 14. Testemunha no cartório
E('testemunha', { fa: 1, min: 31, max: 55, i: '💍', t: 'Você tem dez minutos?', dx: 'O casamento de dois estranhos', volta: [4, 11], se: br,
  s: () => { const a = sx(), b = B.chance(0.85) ? (a === 'f' ? 'm' : 'f') : a, A = nome(a); let C = nome(b); for (let i = 0; i < 6 && C === A; i++) C = nome(b); const w = a === 'f' && b === 'f' ? 1 : 0; return { A, C, w, g: { A, C, w } }; },
  x: c => (fam() ? `Você foi ao cartório reconhecer firma, de boné. ${c.w ? 'Duas noivas' : 'Um casal'} de roupa boa e chinelo parou na sua frente e pediu a sua assinatura. Não era autógrafo. A testemunha ficou presa no trânsito, o juiz vai almoçar ao meio-dia, e são 11h48. Nem ${c.A} nem ${c.C} fazem ideia de quem você é.` : `Você foi ao cartório reconhecer firma. ${c.w ? 'Duas noivas' : 'Um casal'} de roupa boa e chinelo parou na sua frente. A testemunha ficou presa no trânsito, o juiz vai almoçar ao meio-dia, e são 11h48. Você nunca viu ${c.A} nem ${c.C} na vida.`),
  o: [
    ['Assinar', 'h6 k3', c => `Você assinou e saiu em nove fotos do casamento de ${c.w ? 'duas desconhecidas' : 'dois desconhecidos'}. Em uma delas está chorando.`, { v: 1 }],
    ['Assinar e dar um conselho', 'h6 k3', c => `Você disse para nunca discutirem com fome. ${c.A} anotou na mão, embaixo do horário do ônibus.`, { v: 2 }],
    ['Dizer que está com pressa', 'h1', c => `A sua firma levou duas horas para sair. ${c.A} e ${c.C} casaram na sua frente, com o segurança de testemunha, e deram um bem-casado para você.`, { v: 3 }]
  ] });
V('testemunha', { i: '🖋️', t: 'Precisa ser você', dx: 'O casal do cartório', se: br,
  x: (c, z, G) => `${z.v === 3 ? `Na fila de outro cartório, ${z.w ? 'duas mulheres abraçaram' : 'um casal abraçou'} você.` : 'Ligaram de um número desconhecido.'} Eram ${z.A} e ${z.C}, daquele casamento de ${z.y}. Separaram em março, voltaram em junho e casam de novo no sábado. ${z.v === 3 ? '“Da outra vez quem assinou foi o segurança, e olha no que deu.”' : `“Com você durou ${anos(faz(G, z))}. Não dá para trocar de testemunha agora.”`}`,
  o: [
    ['Assinar, de roupa boa', 'h8 k3', (c, z) => (z.v === 3 ? `Você assinou às 11h48. O segurança também foi, de convidado, e chorou nas nove fotos.` : 'A escrevente comparou as suas duas assinaturas e achou que a de agora treme um pouco. Nas fotos dá para ver por quê.')],
    ['Exigir multa por separação', 'h9', (c, z) => `${z.A} e ${z.C} assinaram um papel à parte: um bolo por separação, entregue na sua casa. Já que estavam ali, reconheceram firma.`],
    ['Perguntar o que houve em março', 'h7 k1', (c, z) => `${z.w ? 'As duas' : 'Os dois'} responderam ao mesmo tempo, por meia hora. ${z.v === 2 ? `Aí ${z.A} lembrou do conselho. Pediram uma pizza e a conversa acabou.` : 'Você perguntou se tinham almoçado. Não tinham. Pediram uma pizza e a conversa acabou.'}`]
  ] });

// 15. O café de quatro reais
E('cafe', { fa: 1, min: 30, max: 54, i: '☕', t: 'Mensagem: café', dx: 'O Pix de uma desconhecida', volta: [4, 9], se: br,
  s: () => { const n = nome('f'); return { n, g: { n } }; },
  x: c => `Caíram ${R$(P(4))} na sua conta, de uma ${c.n} que você não conhece. Na mensagem, só “café”. No dia 5 do mês passado também. E no outro.`,
  o: [
    ['Perguntar quem é', 'h5', c => `“${g('O senhor', 'A senhora')} pagou meu café no hospital e não esperou o troco”, respondeu ${c.n}. Você não lembrava do café. Do hospital, sim.`, { v: 1 }],
    ['Devolver como engano', 'h2 k1', 'Você devolveu escrevendo “engano”. Em dez segundos o dinheiro estava de volta: “Não é, não.”', { v: 2 }],
    ['Deixar quieto', 'h3', 'Todo dia 5 cai o café. Virou o seu jeito de saber que o mês começou.', { v: 3 }]
  ] });
V('cafe', { i: '☕', t: 'Dia 6, e nada', dx: 'O café que não veio', se: br,
  x: (c, z, G) => `No dia 5 o Pix de ${z.n} não caiu. No dia 6 também não. Foram ${anos(faz(G, z))} de café, um por mês, e só agora você notou que estava esperando.`,
  o: [
    ['Mandar um para ela: “café?”', 'h7 k2', (c, z) => `Você mandou ${R$(P(4))}. Quem respondeu foi a filha: “Mãe operou a vista e não acha o botão. Está aqui gritando que não esqueceu.”`],
    ['Esperar mais um mês', 'h7', () => `No outro dia 5 caíram ${R$(P(8))}. Mensagem: “desculpa, dois cafés”.`],
    ['Procurar o endereço', 'h9 k3', (c, z) => `Você tocou a campainha de ${z.n} sem saber o que dizer. Ela abriu, olhou bem para o seu rosto e falou: “Até que enfim. Entra, acabei de passar.”`]
  ] });

// 16. A nota errada
E('nota', { fa: 1, min: 32, max: 54, i: '🎻', t: 'Sempre a mesma nota', dx: 'O violino das sete', volta: [9, 17], se: propria,
  s: G => ({ pr: predio(G) }),
  x: c => `Alguém ${c.pr ? 'do prédio' : 'da rua'} está aprendendo violino. Todo dia às sete da noite toca a mesma música e erra a mesma nota. Você já para de mastigar para esperar por ela.`,
  o: [
    ['Cantar a nota certa pela janela', 'h4', 'Você cantou. Fez-se um silêncio. O violino tentou de novo, errou de novo e tocou o resto bem mais alto.', { v: 1 }],
    ['Pedir outro horário', 'h1', 'O ensaio passou para as seis. Às sete, no silêncio, você assobiou a música lavando a louça. Com o erro.', { v: 2 }],
    ['Bater palma no fim', 'h4 k2', 'Você bateu palma. Deu para ouvir uma cadeira sendo arrastada: a pessoa tinha se levantado para agradecer.', { v: 3 }]
  ] });
V('nota', { i: '🎼', t: 'A célebre variação', dx: 'A nota errada, no teatro',
  s: () => { const s = nome('f'); return { n: s, l: B.lastName(B.G.country) }; },
  x: (c, z) => `Você ganhou dois ingressos e foi ver uma violinista de quem todo mundo fala. No bis ela tocou a sua música das sete da noite. Na nota de sempre, errou. A plateia suspirou. O programa explica: “a célebre variação ${c.l}”.`,
  o: [
    ['Esperar na saída', 'h9', (c, z) => `Você disse o nome da rua. ${c.n} ${c.l} largou o estojo. ${z.v === 1 ? '“Então era você cantando!”' : z.v === 2 ? '“Então foi você que pediu às seis!”' : '“Então era você batendo palma!”'} Na dedicatória, desenhou uma janela acesa.`],
    ['Cantar a nota certa, baixinho', 'h7', 'A mulher da frente virou para trás e mandou você estudar música.'],
    ['Assobiar na volta para casa', 'h6', () => (fam() ? 'Você assobiou o caminho todo, com o erro. Um rapaz na calçada reconheceu a música, não você, e fez questão de corrigir.' : 'Você assobiou o caminho todo, com o erro. Um rapaz no ponto de ônibus corrigiu você. Vocês discutiram por dois quarteirões.')]
  ] });

// 17. O abacaxi de cerâmica
E('abacaxi', { fa: 1, min: 30, max: 54, i: '🍍', t: 'Abre no meio', dx: 'O abacaxi de cerâmica', volta: [6, 14],
  se: () => B.npcs(['amigo', 'melhoramigo', 'tio', 'sogro', 'cunhado', 'primo', 'irmao']).some(p => p.age >= 20 && perto(p)),
  s: () => { const p = um(B.npcs(['amigo', 'melhoramigo', 'tio', 'sogro', 'cunhado', 'primo', 'irmao']).filter(q => q.age >= 20 && perto(q))); return p ? { p, g: { n: p.first } } : null; },
  x: c => `De aniversário, ${N(c.p)} deu a você um abacaxi de cerâmica de meio metro. Ele abre no meio. Dentro tem outro abacaxi.`,
  o: [
    ['Passar adiante num casamento', 'h3', 'Você embrulhou de novo, com o cartão ainda dentro, e deu para um casal que mal conhecia. “Não precisava”, disse a noiva, e foi a frase mais sincera da festa.', { v: 1 }],
    ['Pôr na sala', 'h2 b4', 'As visitas conversavam com você olhando para ele. Uma pediu emprestado para uma festa. Você disse que não precisava devolver.', { v: 2 }],
    ['Rifar', 'h4', 'A rifa rendeu quarenta números e um churrasco. Quem ganhou pediu recontagem.', { v: 3 }]
  ] });
V('abacaxi', { i: '🎁', t: 'Uma caixa pesada', dx: 'A volta do abacaxi',
  x: (c, z) => `No seu aniversário, uma pessoa que você conhece há pouco chegou com uma caixa pesada. Dentro, o abacaxi de cerâmica. Dentro do abacaxi, o outro. Dentro do outro, sete cartões de aniversário, para sete pessoas. O mais antigo é o seu, assinado por ${z.n}.`,
  o: [
    ['Escrever o oitavo e passar adiante', 'h7', 'Você escreveu “boa sorte” e fechou. Em dezembro ele viajou para um casamento em outra cidade.'],
    ['Ficar com ele de vez', 'h5', 'Você pôs na estante. Dos sete, três ficaram sabendo e vieram fazer uma visita. Para o abacaxi.'],
    ['Reunir os sete', 'h10 k2', 'Vieram cinco. Ninguém se conhecia, e todos sabiam que o de dentro emperra. Virou um jantar por ano, com o abacaxi na cabeceira.', { f: () => B.memory('Fundou o jantar dos donos do abacaxi', '🍍') }]
  ] });

// 18. O terreno no mar
E('terreno', { min: 32, max: 54, i: '🏖️', t: 'Quarenta e oito prestações', dx: 'O terreno na praia', volta: [7, 16], se: G => br(G) && B.comum(G) && paisT().length > 0,
  s: () => { const p = paisT().find(q => q.rel === 'pai') || paisT()[0]; return p ? { p, g: { id: p.id } } : null; },
  x: c => `${cap(N(c.p))} tirou de uma pasta um papel dobrado em oito: um terreno na praia, pago em 48 prestações antes de você nascer. Você procurou no mapa do celular. O terreno fica dentro do mar.`,
  o: [
    ['Ir lá ver assim mesmo', 'h7 b10', c => `${Ele(c.p)} parou na areia, apontou para depois da primeira onda e disse: “Ali ia ser a sala.”`, { v: 1, $: 180 }],
    ['Pagar o imposto do ano', 'h2 b5 k1', () => `O carnê é de ${R$(P(38))} e chega sem atraso. No campo “observações” está escrito: “sujeito a alagamento”.`, { v: 2, $: 38 }],
    ['Dizer que está sem sinal', 'h3 b5', c => `${cap(N(c.p))} dobrou o papel de volta em oito e disse que um dia aquilo ia ser seu.`, { v: 3 }]
  ] });
V('terreno', { i: '🏐', t: 'O terreno apareceu', dx: 'O terreno que saiu do mar', se: (G, z) => { const p = B.npc(z.id); return br(G) && !!p && (!p.alive || perto(p)); },
  s: (G, z) => { const p = B.npc(z.id); return p.alive ? { p } : { q: p }; },
  x: c => `A prefeitura alargou a praia com areia tirada do fundo, e o terreno ${De(c.p || c.q)} apareceu. Dez metros por vinte, secos, com uma rede de vôlei no meio.${c.q ? ` ${Ele(c.q)} não chegou a ver.` : ''} Junto veio uma carta oferecendo indenização pela “área outrora submersa”.`,
  o: [
    [() => `Aceitar os ${R$(P(6500))}`, 'h4', c => (c.p ? `O dinheiro foi para ${oa(c.p)} ${N(c.p)}, que pagou o almoço de todo mundo e guardou a carta na pasta, dobrada em oito.` : 'O dinheiro pagou uma dívida e um almoço. A carta você guardou na pasta, dobrada em oito.'), { f: c => { if (!c.p) B.money(P(6500)); } }],
    ['Levar duas cadeiras de praia', 'h9 b10', c => (c.p ? `Você abriu as duas onde ia ser a sala. ${cap(N(c.p))} limpou os pés antes de entrar.` : 'Você contou os passos até a sala e abriu as duas. Em uma, sentou. Na outra, pôs a pasta.')],
    ['Deixar para o vôlei', 'h7 b5 k5', c => `Hoje o lugar tem uma placa com o nome ${De(c.p || c.q)}, com uma letra errada. Quem joga ali chama a quadra de Sala.`]
  ] });

// 19. A aposta do guardanapo
E('aposta', { fa: 1, min: 30, max: 50, i: '✍️', t: 'Daqui a dez anos', dx: 'A aposta do guardanapo', volta: [10, 10], se: G => !!G.job && !!amigo(26),
  s: G => { const p = amigo(26); return p ? { p, g: { id: p.id, j: emprego(G) } } : null; },
  x: c => `No bar, ${F(c.p)} escreveu num guardanapo: “Daqui a dez anos, quem ainda estiver no mesmo emprego paga o jantar.” ${Ele(c.p)} já assinou. Falta você.`,
  o: [
    ['Assinar', 'h4 b4', c => `Você assinou. ${F(c.p)} guardou o guardanapo na carteira, no lugar onde outras pessoas guardam dinheiro.`, { v: 1 }],
    ['Assinar e pôr uma cláusula', 'h4 b4', 'Você acrescentou: “sobremesa incluída”. O garçom assinou de testemunha e cobrou os dez por cento.', { v: 2 }],
    ['Dizer que não aposta com amizade', 'h1', c => `${F(c.p)} assinou por você, imitando a sua letra. Ficou melhor que a original.`, { v: 3 }]
  ] });
V('aposta', { i: '🍽️', t: (c, z) => (c.p ? 'É hoje' : 'O guardanapo'), dx: 'O guardanapo de dez anos', se: (G, z) => { const p = B.npc(z.id); return !!p && (!p.alive || perto(p)); },
  s: (G, z) => { const p = B.npc(z.id), e = G.job && emprego(G) === z.j ? 1 : 0; return p.alive ? { p, e, a: B.chance(0.4) ? 1 : 0, w: G.job ? 1 : 0 } : { q: p }; },
  x: (c, z, G) => (c.q ? `Chegou um envelope da família de ${c.q.first}. Dentro, o guardanapo do bar, amarelo, com as duas assinaturas e a data deste ano. ${Ele(c.q)} tinha guardado na carteira até o fim.` : `${F(c.p)} ligou às oito da manhã: “É ${faz(G, z) > 10 ? 'este ano' : 'hoje'}.” O guardanapo venceu. ${c.e && c.a ? 'Você continua no mesmo emprego. O pior é que ' + ele(c.p) + ' também.' : c.e ? `Você continua no mesmo emprego. ${F(c.p)} já passou por três.` : c.a ? `Você mudou de vida. ${F(c.p)} continua na mesma mesa e levou o crachá, de vergonha.` : c.w ? `Você mudou de emprego. ${F(c.p)} também. O guardanapo não previa isso.` : fam() ? `Você não tem emprego, tem agenda. ${F(c.p)} levou o guardanapo a um advogado, que pediu uma foto com você e não resolveu nada.` : `Você não tem emprego nenhum no momento. ${F(c.p)} leu o guardanapo três vezes e concluiu que isso conta como vitória.`}`),
  o: [
    [c => (c.q ? 'Jantar no mesmo bar' : 'Pagar o jantar'), 'h7 b9', (c, z) => (c.q ? 'Você pediu mesa para dois. No fim, o garçom foi tirar o outro prato, que estava limpo. Você pediu para deixar mais um pouco.' : `Você pagou. ${F(c.p)} pediu ${z.v === 2 ? 'a sobremesa da cláusula e leu a cláusula em voz alta' : 'sobremesa, com a cara de quem esperou dez anos por ela'}.`), { $: 160 }],
    [c => (c.q ? 'Guardar na carteira' : 'Renovar por mais dez anos'), 'h7 b9', c => (c.q ? 'Você pôs o guardanapo na sua carteira. Ele já veio com a dobra certa.' : 'Vocês assinaram outro guardanapo. O garçom, de uns vinte anos, pediu para assinar também. Ninguém teve coragem de explicar.')],
    [c => (c.q ? 'Ligar para a família' : 'Rasgar e dividir a conta'), 'h5 b6', c => (c.q ? `Quem atendeu contou que ${c.q.first} conferia a data todo fim de ano e dizia: “Este eu ganho.”` : 'Cada um ficou com metade do guardanapo, rasgado bem em cima da data. As duas metades continuam em duas carteiras.')]
  ] });

// 20. O perfil do ex
const exs = () => B.npcs(['ex', 'excon']).filter(p => p.age >= 25 && p.age <= 52 && !p.away);
E('perfil', { fa: 1, min: 30, max: 46, i: '📺', t: 'Continuar assistindo?', dx: 'O perfil do ex', volta: [3, 7], se: () => exs().length > 0,
  s: () => { const p = um(exs()); return p ? { p, g: { id: p.id } } : null; },
  x: c => `Na sua conta do Bobflix ainda existe o perfil de ${F(c.p)}. Vocês terminaram, mas ${ele(c.p)} está na sexta temporada de uma novela turca.`,
  o: [
    ['Deixar lá', 'h2 k3', c => `Você não mexeu. Às vezes vê que ${F(c.p)} parou no meio de um episódio e torce para não ser nada grave.`, { v: 1 }],
    ['Trocar a senha', 'h1', 'Você trocou a senha às nove. Às onze, destrocou. Faltavam só três episódios.', { v: 2 }],
    [c => `Assistir de onde ${ele(c.p)} parou`, 'h5', c => `Você viu dois episódios no perfil ${dele(c.p)}. De manhã chegou uma mensagem: “Volta para o 31, por favor.”`, { v: 3 }]
  ] });
V('perfil', { i: '🦕', t: 'Perfil novo', dx: 'O dinossauro na sua conta', se: (G, z) => { const p = B.npc(z.id); return !!p && p.alive && !p.away && ['ex', 'excon'].includes(p.rel) && p.age <= 58; },
  s: (G, z) => { const s = sx(); return { p: B.npc(z.id), s, n: nome(s) }; },
  x: c => `Apareceu mais um perfil na sua conta do Bobflix. Chama ${c.n}, o desenho é um dinossauro, e assiste ao mesmo episódio onze vezes por dia. ${F(c.p)} tem criança pequena em casa.`,
  o: [
    ['Mandar os parabéns', 'h6 b8 k2', c => `${F(c.p)} respondeu com uma foto: ${c.n} dormindo com o controle na mão. Embaixo, um pedido: “Não cancela.”`],
    ['Ajustar a idade no perfil', 'h6 k4', c => `Você entrou nos ajustes e pôs classificação livre para ${c.n}. ${F(c.p)} nunca soube. Foi a coisa mais adulta que você fez por aquela relação.`],
    [c => `Assistir ao episódio de ${c.n}`, 'h7', 'Era sobre dividir o lanche. Você viu até o fim. No dia seguinte a sua lista de sugestões só tinha dinossauro.']
  ] });

// 21. A foto do documento
E('espirro', { fa: 1, min: 31, max: 50, i: '🪪', t: 'Vale por dez anos', dx: 'A foto do documento', volta: [10, 10],
  x: () => (fam() ? 'Você já saiu em muita foto boa. Na do documento novo, saiu no meio de um espirro. A moça do guichê olhou, carimbou e disse: “Vale por dez anos.”' : 'Na foto do documento novo você saiu no meio de um espirro. A moça do guichê olhou, carimbou e disse: “Vale por dez anos.”'),
  o: [
    ['Aceitar', 'h2', 'No mesmo dia, um porteiro olhou para a foto, olhou para você e deixou passar por pena.', { v: 1 }],
    ['Pedir para tirar outra', 'h-1', 'Nova senha, três horas de fila. Na segunda foto você saiu de olhos fechados. A moça achou que a primeira tinha mais vida, e ficou a primeira.', { v: 2 }],
    ['Perguntar se está muito ruim', 'h5', '“Já vi pior”, disse a moça, e mostrou a dela. O guichê do lado pediu silêncio.', { v: 3 }]
  ] });
V('espirro', { max: 64, i: '🤧', t: 'O mesmo guichê', dx: 'A renovação do documento', se: (G, z) => aqui(z),
  x: 'O documento do espirro venceu. Mesmo prédio, mesmo guichê, mesma moça. Ela pôs a foto antiga ao lado do seu rosto e ficou um bom tempo comparando.',
  o: [
    ['Perguntar se melhorou', 'h4', '“O espirro lhe caía bem”, ela disse, e carimbou.'],
    ['Pedir para ver a dela', 'h7', 'Era a mesma de antes, vencida há dois anos. “Não tive coragem de trocar.” Você tirou a senha para ela e guardou o lugar na fila.'],
    ['Espirrar na hora da foto', 'h8', 'Saiu melhor que a primeira. A moça pregou uma cópia no vidro do guichê, com uma seta: “Assim não.”']
  ] });

// 22. O nome certo
const irm = () => um(B.npcs('irmao')), bicho = () => um(B.allNpcs('pet').filter(p => p.first && /Cachorro|Gato/.test(p.species || '')));
E('nome', { fa: 1, min: 32, max: 54, i: '📣', t: 'Você aí', dx: 'O seu nome, na sexta tentativa', volta: [5, 14], se: () => paisT().length > 0 && !!irm(),
  s: () => { const p = paisT()[0], a = irm(); const b = bicho(); return p && a ? { p, a: a.first, b: b ? `${B.gp(b, 'o do', 'o da')} ${b.first}, que é ${B.gp(b, 'um', 'uma')} ${B.relName(b).toLowerCase()}` : 'o da vizinha', g: { a: a.first, id: p.id } } : null; },
  x: c => `${cap(N(c.p))} quis chamar você para a mesa. Saiu “${c.a}”. Depois o nome de uma tia. Depois ${c.b}. Por fim: “Você! Você aí! Vem comer!”`,
  o: [
    [c => `Atender por “${c.a}”`, 'h3 b3', c => `Você respondeu no “${c.a}”. Poupa tempo, e ${c.a} faz o mesmo por você.`, { v: 1 }],
    [c => `Esperar ${ele(c.p)} acertar`, 'h4 b3', c => `Você esperou no corredor, de braços cruzados. ${cap(N(c.p))} chegou ao seu nome na sexta tentativa e comemorou.`, { v: 2 }],
    ['Responder “já vou, tia”', 'h6 b5', c => `${cap(N(c.p))} pôs a mão na cintura. No almoço contou a história três vezes, e na terceira quem tinha dito “tia” era ${ele(c.p)}.`, { v: 3 }]
  ] });
V('nome', { min: 40, max: 74, i: '🗣️', t: 'Saiu o nome errado', dx: 'O nome errado, agora na sua boca', se: (G, z) => !G.npcs.some(p => p.rel === 'irmao' && !p.alive && p.first === z.a) && B.kids().some(k => k.age >= 4 && k.age <= 22 && !k.away && perto(k)),
  s: (G, z) => { const k = um(B.kids().filter(q => q.age >= 4 && q.age <= 22 && !q.away && perto(q))), m = B.npc(z.id); return k ? { p: k, m: m && m.alive && !m.away ? m : null, q: m && !m.alive ? m : null } : null; },
  x: (c, z) => `Você foi chamar ${N(c.p)} para jantar e saiu “${z.a}”. Tentou de novo e saiu “tia”. ${F(c.p)} esperou no corredor, de braços cruzados, exatamente como você fazia.`,
  o: [
    ['“Você! Você aí!”', 'h6 b4', c => `Funcionou até demais. ${F(c.p)} veio, e da janela o vizinho respondeu “já vou”.`],
    [c => (c.m ? `Ligar para ${N(c.m)} e contar` : `Contar a ${F(c.p)} de quem veio isso`), 'h8 b5', (c, z) => (c.m ? `${cap(N(c.m))} ouviu tudo, deu uma risada comprida e disse: “Bem-${g('vindo', 'vinda')}, ${z.a}.”` : `Você contou do corredor, da tia e da sexta tentativa. ${F(c.p)} nunca tinha ouvido aquela. Pediu outra.`)],
    ['Dar um número para cada pessoa', 'h7 b3', c => `${F(c.p)} ficou com o dois. Faz uma semana que quer saber quem é o um.`]
  ] });

// 23. O número que você sabe de cor
E('fixo', { fa: 1, min: 31, max: 52, i: '☎️', t: 'O único número que você sabe', dx: 'O telefone fixo', volta: [6, 13], se: G => onde(G) !== 'pais' && pais().length > 0,
  s: () => { const p = pais()[0]; return { p, g: { id: p.id } }; },
  x: c => `${cap(N(c.p))} vai cancelar o telefone fixo. É o único número que você sabe de cor, e só toca para vender plano funerário.`,
  o: [
    ['Assumir a conta da linha', 'h3 b5', c => `Você paga a linha. ${cap(N(c.p))} atende com voz de telefone, mesmo sabendo que só pode ser você.`, { v: 1, $: 480 }],
    ['Ligar uma última vez', 'h5 b6', c => `Você ligou da calçada. “Alô, quem fala?”, disse ${N(c.p)}. Conversaram oito minutos, com uma parede no meio.`, { v: 2 }],
    ['Deixar cancelar', 'h1', c => `Cancelaram numa terça. O aparelho continua na mesinha, em cima do paninho, e ${N(c.p)} continua tirando o pó do gancho.`, { v: 3 }]
  ] });
V('fixo', { i: '🍕', t: 'Atenderam', dx: 'O número que você sabe de cor', se: (G, z) => { const p = B.npc(z.id); return aqui(z) && !!p && (!p.alive || (perto(p) && !B.moraCom(p))); },
  s: (G, z) => { const p = B.npc(z.id); return p.alive ? { p } : { q: p }; },
  x: (c, z) => `${z.v === 1 ? 'A companhia acabou com a linha, mesmo paga. ' : ''}Pensando em outra coisa, você digitou o número antigo da casa ${De(c.p || c.q)}. Chamou duas vezes. Atenderam: “Pizzaria Dois Irmãos, boa noite.”`,
  o: [
    ['Pedir uma de calabresa', 'h7', c => (c.p ? `“Endereço?” Você deu o de antigamente, sem pensar. Meia hora depois ${N(c.p)} ligou: “Chegou uma pizza aqui. Eu não pedi. Mas já abri.”` : '“Endereço?” Você deu o de antigamente, sem pensar. “É a do interfone que tem que apertar duas vezes?”, perguntou o moço. Entregavam lá toda sexta. Você corrigiu devagar.'), { $: 65 }],
    ['Perguntar se ligam procurando vocês', 'h8', '“Toda semana, uma tia”, disse o moço. “Ela já sabe que é pizzaria. Conta as novidades assim mesmo. Parabéns pelo joelho.”'],
    ['Desligar', 'h3', 'Você desligou sem falar. O celular salvou o contato sozinho, como “Casa”. Você não corrigiu.']
  ] });

// 24. Dez minutos dentro do carro
E('vaga', { fa: 1, min: 32, max: 56, i: '🚗', t: 'Dez minutos', dx: 'Dez minutos dentro do carro', volta: [5, 12], se: G => propria(G) && carro(G),
  s: G => ({ pr: predio(G) }),
  x: c => `Você chegou em casa, desligou o carro e ficou dez minutos sentad${o()} no escuro, sem motivo. ${c.pr ? 'Na vaga ao lado' : 'Do outro lado da rua'}, no carro desligado, tinha alguém fazendo a mesma coisa.`,
  o: [
    ['Acenar', 'h5', 'A pessoa acenou de volta. Os dois carros continuaram quietos. Foi a melhor conversa da semana.', { v: 1 }],
    ['Ligar o rádio, baixinho', 'h6', 'No outro carro, o vidro desceu dois dedos.', { v: 2 }],
    ['Entrar logo em casa', 'h1', 'Você entrou. No dia seguinte, no mesmo horário, o outro carro estava lá. Você ficou os dez minutos e ainda deixou cinco de troco.', { v: 3 }]
  ] });
V('vaga', { i: '📝', t: 'Um bilhete dobrado', dx: 'O carro do lado', se: (G, z) => propria(G) && aqui(z) && (!mesmaCasa(z) || carro(G)),
  s: () => { const s = sx(); return { s, n: nome(s) }; },
  x: (c, z, G) => (mesmaCasa(z) ? `Hoje o outro carro não estava lá. No seu limpador de para-brisa, um bilhete dobrado: “Vou me mudar. Obrigad${c.s === 'f' ? 'a' : 'o'} pelos dez minutos.” Foram ${anos(faz(G, z))}, e você não sabe o nome.` : `Reenviaram do seu endereço antigo um bilhete sem assinatura: “Vi que a sua vaga ficou vazia. Obrigad${c.s === 'f' ? 'a' : 'o'} pelos dez minutos.”`),
  o: [
    ['Ficar mais dez minutos', 'h5', (c, z, G) => (carro(G) ? `Você ficou os seus dez e depois os ${c.s === 'f' ? 'dela' : 'dele'}.` : 'Você já não tem carro. Sentou na escada do lado de fora e ficou os dez minutos ali mesmo.')],
    ['Descobrir o nome', 'h7 k2', (c, z) => `Era ${c.n}, que fazia plantão de doze horas no hospital. “Falava muito de você”, contou uma vizinha. “${z.v === 2 ? 'Do rádio' : z.v === 1 ? 'Do aceno' : 'Do farol apagado'}.”`],
    ['Deixar um bilhete para quem chegar', 'h6 k2', (c, z, G) => `Você prendeu ${predio(G) ? 'na coluna da garagem' : 'no poste'}: “Das sete às sete e dez ninguém puxa assunto.” Na semana seguinte já tinha três carros.`]
  ] });

// 25. O nome no copo
E('copo', { fa: 1, min: 30, max: 50, i: '🥤', t: 'O de sempre?', dx: 'O nome errado no copo', volta: [8, 15],
  s: () => { const n = br(B.G) ? g('Everaldo', 'Edileuza') : nome(B.me().g), t = B.me().first === n ? g('Ademar', 'Marinalva') : n; return { n: t, g: { n: t } }; },
  x: c => (fam() ? `Na cafeteria tem um cartaz com a sua cara. Embaixo dele, a moça escreveu “${c.n}” no seu copo. Você não corrigiu. Isso foi há dois anos. Hoje ela já pergunta: “O de sempre, ${c.n}?”` : `Na cafeteria escreveram “${c.n}” no seu copo. Você não corrigiu. Isso foi há dois anos. Hoje a moça já pergunta: “O de sempre, ${c.n}?”`),
  o: [
    ['Corrigir, finalmente', 'h2', c => `“É ${B.me().first}”, você disse. A moça pediu mil desculpas e escreveu certinho no copo. Depois gritou para o salão: “${c.n}!”`, { v: 1 }],
    [c => `Assumir ${g('o', 'a')} ${c.n}`, 'h6', c => `${c.n} toma café sem açúcar, dá gorjeta e tem opinião sobre futebol. Você gosta mais ${g('dele', 'dela')} do que esperava.`, { v: 2 }],
    ['Mudar de cafeteria', 'h3', c => `Na cafeteria nova perguntaram o seu nome. Você abriu a boca e disse “${c.n}”. No mês seguinte voltou para a antiga, onde pelo menos o erro era deles.`, { v: 3 }]
  ] });
V('copo', { i: '🖼️', t: 'Nosso freguês mais fiel', dx: 'A foto na cafeteria', se: (G, z) => aqui(z),
  x: (c, z) => `A cafeteria vai fechar. Na parede da despedida tem uma foto sua, enorme, com a legenda: “${z.n}, ${g('nosso freguês', 'nossa freguesa')} mais fiel”. ${g('Um homem parado', 'Uma mulher parada')} na frente da foto virou para você: “Engraçado. ${z.n} sou eu.”`,
  o: [
    ['Apertar a mão', 'h9', (c, z, G) => `Há ${anos(faz(G, z))} ${g('ele', 'ela')} recebe copos escritos “${B.me().first}” e nunca corrigiu.`],
    ['Pedir a foto', 'h7', (c, z) => `Deram com moldura e tudo. Está no corredor da sua casa. Quando perguntam quem é, você diz: “${g('O', 'A')} ${z.n}.”`],
    ['Tomar o último café', 'h8', (c, z) => `“O de sempre, ${z.n}?”, perguntou a moça. ${g('Os dois', 'As duas')} responderam que sim.`]
  ] });

// 26. O chuveiro (sem volta)
E('chuveiro', { min: 30, max: 55, i: '🚿', t: 'Sexta-feira, água fria', dx: 'O chuveiro queimado', se: G => br(G) && propria(G) && B.comum(G),
  x: () => `O chuveiro queimou na sexta mais fria do ano. A resistência custa ${R$(P(35))}. O eletricista cobra ${R$(P(180))} e só pode na quarta.`,
  o: [
    ['Trocar a resistência', 'h7', () => (B.chance(0.65) ? 'Você desligou o disjuntor, subiu no banquinho e trocou. A água saiu quente. Você ficou olhando para o chuveiro como quem leva um filho à faculdade.' : ['O chuveiro ficou ótimo. Agora a campainha toca toda vez que alguém abre a torneira da pia.', 'h2']), { $: 35 }],
    ['Esperar o eletricista', 'h-2', 'Foram cinco dias de banho de caneca. Na quarta ele trocou em quatro minutos e disse: “Isso aí qualquer pessoa faz.”', { $: 180 }],
    ['Tomar banho na academia', 'h3', 'Você pediu uma aula experimental só pelo chuveiro. O instrutor elogiou a sua dedicação e perguntou por que a toalha era de rosto.']
  ] });

// 27. Sábado, 20h40 (sem volta)
E('sabado', { fa: 1, min: 37, max: 59, i: '🌙', t: 'Sábado, 20h40', dx: 'O convite de sábado à noite',
  x: () => `Sábado, 20h40. O grupo combinou de sair às dez. Você já tomou banho, já pôs o pijama, e hoje é noite de lençol limpo.`,
  o: [
    ['Ir mesmo assim', 'h4', 'A mesa inteira estava de banho tomado. Às 23h05 alguém bocejou. Foi como abrir a porteira: em quatro minutos a conta estava paga.', { $: 70 }],
    ['Dizer que está com gripe', 'h5', 'Em seguida, cinco pessoas também estavam com gripe. Às dez, o bar ligou para saber da reserva.'],
    ['Dizer a verdade', 'h7 k1', '“Estou de pijama e muito feliz”, você escreveu. Recebeu onze corações e um pedido de desculpas de quem tinha marcado.']
  ] });

// 28. Quem é na foto (sem volta)
E('foto', { fa: 1, min: 40, max: 59, i: '📷', t: 'Quem é?', dx: 'A sua foto aos vinte e dois', se: G => onde(G) !== 'sem',
  s: G => { const k = um(B.npcs(['filho', 'sobrinho', 'enteado', 'neto']).filter(q => q.age >= 6 && q.age <= 17 && perto(q))), s = sx(); return k ? { p: k, n: N(k), y: G.birthYear + 22 } : { n: `${nome(s)}, de 19 anos, que faz ${s === 'f' ? 'as entregas da floricultura' : 'as entregas da farmácia'},`, y: G.birthYear + 22 }; },
  x: c => `${cap(c.n)} viu na sua estante uma foto de ${c.y}: você aos vinte e dois, de cinto enorme, encostad${o()} num carro que não era seu. E perguntou: “Quem é?”`,
  o: [
    ['“Sou eu”', 'h2', '“Sério?” Olhou para a foto, olhou para você, olhou para a foto de novo, como fazem no aeroporto.'],
    [() => `Dizer que é ${g('um primo', 'uma prima')}`, 'h6', () => `“${g('Bonito', 'Bonita')}. Morreu?” Você disse que ${g('ele', 'ela')} mudou de cidade.`],
    ['Explicar o cinto', 'h5', 'Você explicou que naquele tempo era moda. No meio da explicação percebeu que não era.']
  ] });
};
})();
