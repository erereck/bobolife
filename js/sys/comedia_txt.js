/* BoboLife — Palco aberto, o caderninho (prefixo hu_): cada fato da vida desta pessoa vira material. CARREGAR ANTES de comedia_noite.js e comedia.js.
   f(id, ícone, assuntos, título, G => contexto ou nada, piadas)
   piada: [preparo, final, bordão?, c => vale?]
   [o|a] pelo gênero de quem conta · <o|a> pelo gênero de c.a, a pessoa citada · {x} do contexto (nome, sobre, idade, cid sempre existem)
   contexto: a = pessoa citada (ela pode reagir) · y = ano em que aconteceu (recente demais, a plateia tem pena antes de rir)
   Regra da casa: a piada é em cima de quem conta. */
'use strict';
(function () {
const B = window.B, HU = B.sys.comedia = {};
const F = HU.F = [], POR = HU.POR = {};
const f = (k, i, g, t, c, j) => { const d = { k, i, g: g.split(' '), t, c, j }; F.push(d); POR[k] = d; };

// ---------- o que a vida guardou ----------
const id = G => G.me.age, val = x => (typeof x === 'function' ? x() : x);
const viva = (G, r, x) => G.npcs.find(p => p.alive && !p.away && p.rel === r && (!x || x(p)));
const quem = (G, r, x) => { const p = viva(G, r, x); return p ? { a: p } : null; };
const varios = (G, rs, x) => { const L = G.npcs.filter(p => p.alive && !p.away && rs.includes(p.rel) && (!x || x(p))); return L.length ? { a: L[(G.year + L.length) % L.length] } : null; };
const mo = (G, re) => { const m = (G.moments || []).find(x => re.test(x.t)); return m ? { y: m.year, m: m.t.match(re) } : null; };
const ev = (G, k) => { const a = G.evDone && G.evDone[k]; return a == null || a === false ? null : { y: typeof a === 'number' ? G.birthYear + a : G.year - 3 }; };
const fl = (G, k) => (G.flags && G.flags[k]) || 0;
const st = (G, k) => fl(G, k) === 99;
const tr = k => () => (B.trait(k) ? {} : null);
const par = G => { const p = B.partner(); return p && p.rel === 'conjuge' ? { a: p } : null; };
const temPar = () => { const p = B.partner(); return p ? { a: p } : null; };
const br = G => G.country === 'BR';
const cat = G => { const d = G.job && !G.job.custom && B.jobDef(G.job.id); return d ? d.cat || '' : ''; };
const trampo = re => G => (id(G) >= 16 && re.test(cat(G)) ? {} : null);
const pai1 = G => viva(G, 'mae') || viva(G, 'pai');
const bicho = (G, sp) => { const p = G.npcs.find(x => x.alive && x.rel === 'pet' && sp.test(x.species || '')); return p ? { a: p } : null; };
const curso = (G, re) => (G.edu && (G.edu.degrees || []).some(d => re.test(d)) ? {} : null);
const doente = (G, k) => ((G.dis || []).some(d => d.id === k) ? {} : G.dh && G.dh[k] ? { y: G.dh[k] } : null);

// ======================================================================
// DE ONDE EU VENHO
// ======================================================================
f('nome', '🪪', 'eu fam', 'O seu nome', () => ({}), [
  ['Eu falo “{nome}” na cafeteria. Falo devagar, soletro, mostro o documento.', 'No copo vem escrito “[Moço|Moça]”.', 'Um café para [Moço|Moça]!'],
  ['O meu pai foi sozinho no cartório me registrar.', 'Era para eu ser outra pessoa.', '', c => c.temPai],
  ['Eu procurei o meu nome na internet. Existe outr[o|a] {nome} {sobre}, da minha idade, com empresa, prêmio e casa na praia.', 'Eu mandei mensagem. [Ele|Ela] já sabia de mim. Falou “força”.', 'Força!']
]);
f('cidade', '🏙️', 'rua', 'Ter nascido {emNasc}', G => (br(G) && G.cd && G.cd.nk === 'BR' && G.cd.natal ? { nasc: G.cd.natal, emNasc: B.emCid(G.cd.natal), fora: G.cd.natal !== G.city } : null), [
  ['Eu nasci {emNasc}. Quem é de lá tem sempre a mesma frase para quem é de fora:', '“melhorou muito”. Ninguém nunca explica em relação a quê.', 'Melhorou muito!'],
  ['Quem nasce {emNasc} cresce com duas certezas: lá é o melhor lugar do mundo,', 'e dá para dizer isso com mais calma morando em outro.', '', c => c.fora],
  ['Eu moro {emNasc} desde que nasci. Tem uma obra na avenida que é mais velha que eu.', 'A gente se cumprimenta.', '', c => !c.fora]
]);
f('signo', '🩴', 'eu amor', 'Ser de {signo}', G => (G.me.sign ? { signo: Array.isArray(G.me.sign) ? G.me.sign[0] : String(G.me.sign).replace(/[^A-Za-zÀ-ú ]/g, '').trim() } : null), [
  ['Num encontro, a pessoa perguntou o meu signo. Eu falei: {signo}. Ela fez aquela cara de médico segurando exame.', 'Perguntou se eu tinha vindo com acompanhante.'],
  ['Eu leio o horóscopo de {signo} todo dia. Hoje dizia: “evite se expor”.', 'Boa noite.', 1]
]);
f('mae', '👩', 'fam', 'A sua mãe', G => quem(G, 'mae'), [
  ['A minha mãe não sabe mandar mensagem curta. Hoje chegou uma só com a palavra “filh[o|a]”.', 'Faz quatro horas. Eu não sei se ela esqueceu o resto ou se é notícia.', 'Filh[o|a]…'],
  ['A minha mãe diz que nunca pediu nada para ninguém.', 'Ela diz isso toda semana. É assim que ela pede.', 'Eu nunca pedi nada!'],
  ['Liguei para a minha mãe: “mãe, hoje eu vou contar piada num bar, na frente de todo mundo”. Ela ficou quieta um tempão.', 'Aí perguntou se eu tinha levado casaco.', 'Levou casaco?'],
  ['Perguntei para a minha mãe quem era o filho preferido. Ela disse: “isso não existe, nenhuma mãe tem isso”.', 'Eu sou filh[o|a] únic[o|a].', 1, c => c.unico]
]);
f('pai', '👨', 'fam', 'O seu pai', G => quem(G, 'pai'), [
  ['O meu pai tem uma gaveta só de chave que não abre nada. Cinquenta chaves. Ninguém pode jogar fora.', 'Esses dias ele mandou fazer uma cópia.', 'Fez uma cópia!'],
  ['Perguntei para o meu pai se ele tinha orgulho de mim. Ele pensou bastante.', 'Disse que a minha prima passou num concurso.', 'A minha prima passou num concurso!'],
  ['O meu pai nunca falou que me ama. Uma vez ele chegou perto.', 'Falou “calibrei os seus pneus”. Eu nem tinha carro. Ele calibrou os da bicicleta.', 'Calibrei os seus pneus!'],
  ['O meu pai vê televisão de olho fechado. Você pega o controle, bem devagar, e muda de canal.', '“Eu estava vendo.” Ele ronca com argumento.', 'Eu estava vendo!']
]);
f('avo', '👵', 'fam velho', '<O seu avô|A sua avó> {a}', G => varios(G, ['avo']), [
  ['<O meu avô|A minha avó> diz que eu não como nada.', '<Ele|Ela> diz isso servindo o terceiro prato.', 'Você não come nada!'],
  ['<O meu avô|A minha avó> aprendeu a mandar áudio. Grava, escuta, não gosta e grava outro.', 'Eu recebo os dois. No segundo tem uma opinião sobre o primeiro.'],
  ['<O meu avô|A minha avó> dorme às sete e acorda às quatro. Toma banho, faz café, varre a calçada e senta. Perguntei para quê.', '“Para não me atrasar.” Para o quê, ninguém sabe até hoje.', 'Para não me atrasar!']
]);
f('irmao', '🧑‍🤝‍🧑', 'fam', '{a}, <seu irmão|sua irmã>', G => varios(G, ['irmao'], p => p.age >= 8 && !p.rlHalf && !p.achado && Math.abs(p.age - id(G)) <= 12), [
  ['{a} sempre foi <o|a> responsável da família. Eu perguntei para a minha mãe: “e eu, sou o quê?”', 'Ela pensou e falou: “você é muito querid[o|a]”.', 'Você é muito querid[o|a]!', c => !!c.mae],
  ['Eu e {a} dividimos quarto, bicicleta, roupa, tudo.', 'Só a culpa vinha inteira.'],
  ['{a} me ligou chorando de rir: “lembra quando você ficou pres[o|a] no portão?” Eu lembro. Eu tinha nove anos.', 'O que eu não sabia é que tem foto. E que a foto é a capa do grupo.']
]);
f('unico', '1️⃣', 'fam casa', 'Ser filh[o|a] únic[o|a]', G => (G.npcs.some(p => p.rel === 'irmao') ? null : {}), [
  ['Ser filh[o|a] únic[o|a] tem um problema: quando some alguma coisa em casa,', 'a investigação é muito curta.'],
  ['Eu sou filh[o|a] únic[o|a]. Aprendi a jogar dama sozinh[o|a].', 'Perdia. E ainda me achava arrogante.']
]);
f('grupo', '📱', 'fam', 'O grupo da família', G => (id(G) >= 14 ? {} : null), [
  ['Eu silenciei o grupo da família por oito horas. Quando voltei, tinha um casamento, uma separação e um sofá à venda.', 'Era tudo a mesma pessoa.', 1],
  ['Uma tia minha mandou no grupo que água com limão cura qualquer coisa.', 'Mandou do hospital.', 'Água com limão!'],
  ['O grupo da minha família chama “Família Unida”.', 'Tem outro sem o meu tio. Esse é unido.', 1]
]);
f('palavra', '🍼', 'fam', 'A sua primeira palavra, “{pal}”', G => { const m = mo(G, /^Primeira palavra: “([^”]+)”/); return m && viva(G, 'mae') ? { pal: m.m[1], a: viva(G, 'mae') } : null; }, [
  ['A minha primeira palavra foi “{pal}”. A minha mãe chorou, anotou no álbum, ligou para a família inteira.', 'Hoje eu falo frases completas e ela deixa na caixa postal.'],
  ['Com um ano, eu falei “{pal}” e aplaudiram de pé.', 'Desde então eu estou atrás daquela plateia.']
]);
f('um_ano', '🎂', 'fam velho', 'A sua festa de 1 ano', G => { const m = mo(G, /^Festa de 1 ano: tema (.+)/); return m ? { tema: m.m[1] } : null; }, [
  ['A minha festa de um ano foi de {tema}. Teve bolo, balão e gente chorando de emoção.', 'Eu dormi às seis e meia, na mesa. Foi a última vez que acharam isso bonito.'],
  ['Eu vi as fotos da minha festa de um ano. Tema: {tema}. A família inteira, amigos, vizinho.', 'Eu apareço em duas. Numa delas eu estou no colo do garçom.', 'No colo do garçom!'],
  ['Na minha festa de um ano cantaram parabéns, e eu chorei a música inteira.', 'Eu ainda faço isso. Só aprendi a fazer sem barulho.', 'Sem barulho!']
]);
f('apelido', '🏷️', 'escola eu', 'O apelido “{ap}”', G => (G.dst && G.dst.n && G.dst.n.n ? { ap: G.dst.n.n } : null), [
  ['Na escola me chamavam de {ap}. Eu odiava. Levei anos para me livrar.', 'Numa entrevista de emprego perguntaram se eu tinha algum diferencial, e eu falei: “{ap}”. Saiu sozinho.', '{ap}!'],
  ['Reencontrei um colega da escola. Ele gritou “{ap}!” do outro lado da rua. Eu falei: “cara, eu tenho nome”.', 'Ele ficou muito sem graça. Não sabia.', '{ap}!']
]);
f('sonho', '🧒', 'eu escola', 'O que você queria ser', G => { const n = { politico: 'presidente', ator: '[ator|atriz]', artista: '[cantor famoso|cantora famosa]', doutor: 'cientista', viajar: 'explorador[|a]', aventura: 'astronauta', genio: 'gênio', empresa: 'don[o|a] de uma fábrica' }[G.dream]; return n && G.dreamDone == null && viva(G, 'mae') ? { son: n, a: viva(G, 'mae') } : null; }, [
  ['Com sete anos eu desenhei o meu futuro. Eu ia ser {son}. A minha mãe guardou o desenho.', 'Ela usa quando quer ganhar uma discussão.', 'Pega o desenho!', c => c.mae],
  ['Eu queria ser {son}. A professora falou: “você pode ser o que quiser”.', 'Eu voltei lá. Ela não trabalha mais com isso.']
]);
f('luzfora', '🕯️', 'casa fam', 'O dia em que faltou luz', G => ev(G, 'rz_falta_luz') || ev(G, 'gr_apagao'), [
  ['Faltou luz lá em casa a noite inteira. A minha família sentou e conversou pela primeira vez em anos.', 'Quando a luz voltou, a gente fingiu que não tinha visto.', 'Apaga a luz!'],
  ['Quando falta luz, eu entro num cômodo, aperto o interruptor, lembro que não tem luz', 'e vou para o próximo cômodo conferir.']
]);

// ======================================================================
// JEITO DE SER
// ======================================================================
f('preguica', '🦥', 'eu', 'A sua preguiça', tr('preguicoso'), [
  ['Dizem que eu sou preguiços[o|a].', 'Eu tinha uma resposta ótima para isso, mas ficou no carro.', 'Ficou no carro!'],
  ['Comprei um relógio que conta os passos do dia. Na primeira noite, ele mandou uma mensagem:', '“O aparelho está no pulso?”', 'O aparelho está no pulso?'],
  ['Eu não deixo para amanhã o que eu posso fazer hoje.', 'Eu deixo para depois de amanhã, que amanhã eu vou estar cansad[o|a] de não ter feito.']
]);
f('ansioso', '😬', 'eu', 'A sua ansiedade', tr('ansioso'), [
  ['Tem gente que manda: “preciso falar com você amanhã”.', 'Essa pessoa devia ser obrigada a dormir lá em casa.', 'Amanhã a gente conversa.'],
  ['Eu sou tão ansios[o|a] que chego cedo em tudo. Já ajudei a montar duas festas.', 'Numa eu nem era convidad[o|a]. Era a casa do lado.', 1]
]);
f('otimista', '🌞', 'eu azar', 'O seu otimismo', tr('otimista'), [
  ['Eu sou otimista. O meu guarda-chuva quebrou no meio do temporal e eu pensei: pelo menos eu já estava perto.', 'Era do casamento. As alianças estavam comigo.'],
  ['O avião balançou, a luz piscou, todo mundo rezando. Eu falei: “calma, gente, o piloto também quer chegar”.', 'O piloto estava do meu lado. Vindo do banheiro.']
]);
f('azar', '🐈‍⬛', 'azar eu', 'O seu azar', tr('azarado'), [
  ['Fui numa cartomante ver o meu azar. Ela virou uma carta, olhou para mim, virou outra e guardou o baralho.', 'Não quis cobrar. Foi aí que eu fiquei com medo.', 'Não quis cobrar!'],
  ['Eu tenho tanto azar que achei um trevo de quatro folhas.', 'No vaso da vizinha. Com ela olhando.']
]);
f('sorte', '🍀', 'azar eu', 'A sua sorte', tr('sortudo'), [
  ['Eu ganho em todo bingo. Já ganhei quatro liquidificadores.', 'Eu moro com quatro liquidificadores. Ninguém fala desse lado.', 'Quatro liquidificadores!'],
  ['Eu tenho muita sorte. Fecharam a estrada por causa da chuva, e nos carros do lado tinha um chaveiro, um médico e um pizzaiolo.', 'Oito horas. A gente ainda se vê.']
]);
f('economia', '🪙', 'grana eu', 'O seu apego ao dinheiro', tr('economico'), [
  ['Dizem que eu sou pão-dur[o|a]. É mentira. Eu só acho que sachê de ketchup', 'é herança.', 'É herança!'],
  ['Eu levei a minha família num restaurante que dá sobremesa para aniversariante.', 'Pelo terceiro mês seguido. O garçom perguntou quantos anos eu fazia. Eu falei: “este mês?”', 'Este mês?'],
  ['Eu abri a mão uma vez, em público.', 'Tinha um cupom dentro.']
]);
f('gasto', '🛍️', 'grana eu', 'As suas compras', tr('gastador'), [
  ['Comprei uma barraca de camping com 60% de desconto. Eu odeio mato.', 'Ela está armada na sala. Eu durmo lá no dia da fatura.', 'Armada na sala!'],
  ['A loja me mandou mensagem no aniversário, no Natal e no dia em que eu fiquei doente.', 'A minha família não mandou nas três. A loja mandou com cupom.']
]);
f('timidez', '🙈', 'eu rua', 'A sua timidez', tr('timido'), [
  ['Eu sou tímid[o|a]. Quando o motorista passa do meu ponto, eu não falo nada.', 'Já morei em três bairros assim.', 1],
  ['Me perguntam como é que uma pessoa tímida sobe num palco. É simples: falar com cem pessoas é fácil.', 'Difícil é uma só. No elevador.', 'Sobe?'],
  ['O garçom trouxe o prato errado. Eu comi.', 'Comi o certo também, quando veio, para ele não ficar chateado.']
]);
f('genio', '🧠', 'eu escola', 'Ter sido “[o gênio|a gênia] da família”', tr('genio'), [
  ['Quando eu era criança, diziam que eu era um gênio.', 'Aí a conta de luz veio no meu nome e ninguém falou mais nisso.'],
  ['Eu montei um cubo mágico em quarenta segundos numa festa. Todo mundo parou para olhar.', 'Foi o momento em que eu percebi que ninguém mais ia falar comigo.']
]);
f('jeitinho', '😏', 'eu grana', 'O seu jeitinho', tr('malandro'), [
  ['Eu fiz amizade com o porteiro, o padeiro e o moço do estacionamento, só para levar vantagem.', 'Hoje eu tenho três batizados no sábado e nenhuma vantagem.', 'Três batizados!'],
  ['Falei para o segurança que eu estava na lista. Ele procurou. Procurou de novo. Achou.', 'Era a lista de quem não podia entrar.', 'Eu estou na lista!']
]);
f('bondade', '😇', 'eu', 'Não saber dizer não', tr('bondoso'), [
  ['Eu não sei dizer não. Ajudo em mudança, cuido de cachorro, sou testemunha, sou fiador.', 'Hoje, por exemplo, eu tinha outro compromisso.', 'Eu tinha outro compromisso!'],
  ['Um moço me parou na rua para uma pesquisa de dois minutos.', 'Eu trabalho lá há seis meses.', 'Dois minutinhos!']
]);
f('romance', '💘', 'amor eu', 'O seu lado romântico', tr('romantico'), [
  ['Eu sou romântic[o|a]. Escrevi uma carta de amor à mão, quatro páginas, com perfume.', 'Voltou com um carimbo: “mudou-se”. A gente morava junto.', 'Mudou-se!'],
  ['Eu preparei um jantar à luz de velas. Música, flor, duas taças.', 'O amor chegou e perguntou se eu tinha esquecido de pagar a luz. Eu tinha.']
]);
f('briga', '🧨', 'eu', 'O seu temperamento', tr('encrenqueiro'), [
  ['Dizem que eu brigo por qualquer coisa.', 'Quem disse? Não, sério. Quem?', 'Quem disse?'],
  ['Eu fiz um curso de controle da raiva. Oito encontros.', 'Fui expuls[o|a] no terceiro. Eu tinha razão.', 1]
]);

// ======================================================================
// ESCOLA E DIPLOMA
// ======================================================================
f('prova', '📉', 'escola fam', 'As suas notas', G => ((G.bl && (G.bl.h || []).some(h => h[2] < 50)) || ev(G, 'bl_recup') ? {} : null), [
  ['Fui mal numa prova e falei: “mãe, todo mundo foi mal”. Ela falou: “você não é todo mundo”.', 'Na prova seguinte, todo mundo foi bem. Ela tinha razão.', 'Você não é todo mundo!', c => c.temMae],
  ['Eu levei o boletim para casa dentro de um livro, porque ninguém lá em casa abria livro.', 'Foi o dia em que o meu pai resolveu ler.', '', c => !!c.pai]
]);
f('materia', '➗', 'escola', 'Você e {mat}', G => { const fala = B.sys.boletim && B.sys.boletim.nome, n = { por: fala ? fala('por') : 'Português', mat: 'Matemática', cie: 'Ciências', his: 'História', geo: 'Geografia', ing: fala ? fala('ing') : 'Inglês', bio: 'Biologia', fis: 'Física', qui: 'Química', edf: 'Educação Física', art: 'Artes' }[G.bl && G.bl.o]; return n ? { mat: n } : null; }, [
  ['Na aula de {mat}, a professora dizia: “um dia vocês vão usar isso”.', 'Usei hoje. Contei quantos vocês são e dividi pela consumação.', '', c => c.mat === 'Matemática'],
  ['Eu era tão ruim em {mat} que a professora escreveu na prova: “ver comigo”.', 'Eu fui ver. Ela também não sabia por onde começar.', 'Ver comigo!'],
  ['Na escola, eu fiquei onze anos sofrendo com {mat}. Esses dias encontrei a professora no mercado.', 'Ela me pediu desculpa.', '', c => c.idade >= 22]
]);
f('repetiu', '🔁', 'escola', 'Ter repetido de ano', G => (fl(G, 'repetiu') ? {} : null), [
  ['Eu repeti de ano. O diretor falou para a minha mãe: “é bom, que fixa”.', 'Fixou. Eu sei de cor o nome de trinta e oito pessoas que passaram.', 'É bom, que fixa!', c => c.temMae],
  ['Na segunda vez na mesma série, a professora fez a chamada e parou no meu nome.', '“Você de novo?” Eu falei: “eu ia dizer a mesma coisa”.', 'Você de novo?']
]);
f('colegio', '🎒', 'escola', 'O colégio', G => (G.edu.stage === 'medio' && id(G) >= 14 ? { sr: (G.edu.year || 0) + 1 } : null), [
  ['Eu estou no {sr}º ano do ensino médio. Todo mundo me pergunta o que eu vou ser.', 'Eu pergunto o que eles foram. Muda de assunto na hora.', 'E você, foi o quê?'],
  ['Trabalho em grupo: um faz, um imprime, um apresenta', 'e um está no palco agora contando isso, porque ficou com a parte da capa.']
]);
f('menor', '📝', 'fam eu', 'Só entrar com autorização', G => { const a = pai1(G); return id(G) < 18 && a ? { a } : null; }, [
  ['Eu tenho {idade} anos. Para eu estar aqui, <o meu pai|a minha mãe> teve que assinar uma autorização.', 'Assinou sem ler. Eu também vou para a Marinha.', 'Assinou sem ler!'],
  ['Hoje eu só posso ficar até as dez. <O meu pai|A minha mãe> está no carro, na porta.', 'Se vocês não rirem, eu vou embora mais cedo e <ele|ela> vai ficar feliz. Olha a situação.']
]);
f('tcc', '📑', 'escola', 'O seu TCC', G => (fl(G, 'x_tcc') || curso(G, /^(?!Ensino|Graduação EAD).{4,}/) ? (G.edu.level >= 4 ? {} : null) : null), [
  ['O meu TCC tem oitenta páginas. Três pessoas leram: eu, o orientador,', 'e eu estou sendo generos[o|a] com nós dois.'],
  ['Na banca do TCC, a professora falou: “eu tenho só uma pergunta”.', 'Era “por quê?”.', 'Por quê?']
]);
f('ead', '💻', 'escola casa', 'A faculdade a distância', G => curso(G, /EAD/), [
  ['Eu fiz faculdade em casa, pelo computador. Fui [o melhor aluno|a melhor aluna] da sala.', 'E da cozinha.', 1],
  ['Na minha formatura a distância, eu joguei o capelo para cima, na sala.', 'Ele ficou no ventilador. A cerimônia durou até alguém achar a escada.']
]);
f('direito', '⚖️', 'escola fam', 'O diploma de Direito', G => curso(G, /Direito/), [
  ['Eu me formei em Direito. Em todo churrasco alguém me puxa para um canto: “é uma dúvida rápida”.', 'A última dúvida rápida tem audiência em março.', 'É uma dúvida rápida!'],
  ['Quem faz Direito aprende a responder tudo com “depende”.', 'O padre perguntou se eu aceitava. Teve um momento ruim.', 'Depende!', c => c.casou]
]);
f('medicina', '🩺', 'escola corpo fam', 'O diploma da saúde', G => curso(G, /Medicina|Enfermagem|Odontologia|Farmácia/), [
  ['Desde que eu me formei na área da saúde, ninguém da minha família me dá bom dia.', 'Dão “olha essa mancha aqui”.', 'Olha essa mancha aqui!'],
  ['Minha tia me mandou a foto de um exame, sem explicar nada. Eu respondi: “tia, isso é grave, vá hoje”.', 'Era do carro.', 1]
]);
f('psico', '🛋️', 'escola eu', 'O diploma de Psicologia', G => curso(G, /Psicologia/), [
  ['Eu sou formad[o|a] em Psicologia. Numa festa, quando eu falo isso, a pessoa diz: “ih, vai me analisar”.', 'Eu fico em silêncio e aceno com a cabeça. Ela vai embora sozinha. Mudada.'],
  ['Eu perguntei para a minha mãe como ela se sentia. É a minha profissão.', 'Ela disse que se sentia cobrada. A gente parou por ali. Eram cinquenta minutos.', '', c => c.mae]
]);
f('diploma', '🎓', 'escola trampo', 'O diploma de {dip}', G => { const L = ((G.edu && G.edu.degrees) || []).filter(d => /Administração|Filosofia|História|Letras|Artes|Cinema|Física|Economia|Publicidade|Relações|Design|Biologia|Jornalismo|Música|Teatro|Moda|Arquitetura|Pedagogia/.test(d)); const m = L.length && String(L[L.length - 1]).replace(/^Graduação (EAD )?em /, '').replace(/ \(.*$/, ''); return m ? { dip: m } : null; }, [
  ['Eu me formei em {dip}. A minha família foi na formatura, chorou, tirou foto.', 'No estacionamento, a minha tia perguntou se eu consertava impressora.', 'Conserta impressora?'],
  ['Eu tenho diploma de {dip}. Mandei emoldurar.', 'A moldura já me deu mais elogio que o curso.']
]);

// ======================================================================
// TRABALHO
// ======================================================================
const demissao = G => { const L = ((G.ep && G.ep.h) || []).filter(h => h.k === 'sj'), h = L[L.length - 1]; return h ? { y: G.birthYear + h.a1, emp: h.co && h.co.n ? (h.co.a === 'a' ? 'da ' : 'do ') + h.co.n : 'da firma' } : fl(G, 'fired') || fl(G, 'a_demitido') ? { emp: 'da firma', y: fl(G, 'a_demitido') || G.year - 2 } : null; };
f('demissao', '📦', 'trampo grana', 'A demissão {emp}', demissao, [
  ['Eu fui demitid[o|a] {emp}. O RH falou para eu não levar para o lado pessoal.', 'Na sala só tinha eu.', 'Não é pessoal!'],
  ['Me demitiram numa segunda-feira, às oito da manhã.', 'Podiam ter avisado no domingo. Eu sofri à toa a noite inteira.', 'Avisa no domingo!'],
  ['A empresa mandou um e-mail para todo mundo: “{nome} decidiu buscar novos desafios”.', 'O desafio era o aluguel.', 1],
  ['No dia da demissão me deram uma caixa de papelão para eu pôr as minhas coisas. Uma vida de firma.', 'Deu uma caneca. Eu levei a caixa também, para não parecer pouco.', '', c => c.idade >= 32]
]);
f('escritorio', '🖇️', 'trampo', 'A vida de escritório', trampo(/Escritório|Finanças|Jurídico|Comunicação/), [
  ['Ontem teve uma reunião de duas horas. No fim, perguntaram se alguém tinha alguma dúvida.', 'Eu tinha uma: quem eram aquelas pessoas.', 'Quem são essas pessoas?'],
  ['Eu respondi um e-mail com “perfeito, obrigad[o|a]!”.', 'Só para deixar claro: ali já era ódio.', 'Perfeito, obrigad[o|a]!']
]);
f('balcao', '🛒', 'trampo rua', 'Atender o público', trampo(/Comércio|Gastronomia|Aviação|Beleza/), [
  ['Eu trabalho com atendimento. O cliente tem sempre razão.', 'Ontem dois tinham razão ao mesmo tempo, um contra o outro, aos gritos.', 'O cliente tem sempre razão!'],
  ['O cliente falou: “eu quero falar com alguém que resolva”.', 'Eu também. A gente está procurando junto até agora.', 'Eu também quero falar com alguém!'],
  ['Faltavam dois minutos para fechar. Entrou um casal e perguntou: “ainda dá tempo?”', 'Tecnicamente, sim. Emocionalmente, já tinha fechado às três.', 'Emocionalmente, já fechou!']
]);
f('plantao', '🏥', 'trampo corpo', 'O plantão', trampo(/Saúde/), [
  ['Eu trabalho na saúde. Três da manhã, chega uma pessoa com dor. Eu pergunto: “começou quando?”', '“Março.”', 'Março!'],
  ['O paciente me disse: “eu li na internet que eu tenho seis meses”.', 'Era o prazo da garantia do celular.']
]);
f('aula', '🍎', 'trampo escola', 'Dar aula', trampo(/Educação/), [
  ['Eu dou aula. Expliquei quarenta minutos, com desenho, com exemplo, com a minha alma. “Alguma dúvida?”', '“Vale nota?”', 'Vale nota?'],
  ['Um aluno me falou: “a sua aula é a que passa mais rápido”.', 'Ele dorme.', 'Vale nota?']
]);
f('volante', '🚚', 'trampo rua', 'Trabalhar no trânsito', trampo(/Transporte/), [
  ['Eu dirijo o dia inteiro. O mapa manda virar à direita, o passageiro manda virar à esquerda.', 'Eu vou reto. Já conheci duas praias.', 'Eu vou reto!'],
  ['O passageiro entrou e falou: “pode ir pelo caminho que você quiser”.', 'Foi a coisa mais romântica que me disseram este ano.']
]);
f('obra', '🧱', 'trampo casa', 'Trabalhar em obra', trampo(/Construção|Engenharia|Indústria/), [
  ['O cliente sempre pergunta quando fica pronto. A gente responde: “sexta”.', 'Sexta é um sentimento.', 1],
  ['Eu trabalho com obra. Todo dia chega alguém, olha o que o último profissional fez e fala: “quem fez isso aqui?”', 'Eu falo “um absurdo” junto. Fui eu.', 'Quem fez isso aqui?']
]);
f('computador', '⌨️', 'trampo fam', 'Trabalhar com computador', trampo(/Tecnologia/), [
  ['Eu trabalho com tecnologia. A minha tia acha que eu sou a internet.', 'Quando cai, ela me liga brava.', 'Caiu a internet, {nome}!'],
  ['Eu resolvo problemas que custam milhões. Desligo e ligo de novo.', 'Aprendi com a minha avó, na televisão. Ela dava um tapa. Não me deixam dar o tapa.', 'Desliga e liga!']
]);
f('servico', '🧹', 'trampo', 'O serviço pesado', G => (B.sys.emprego && B.sys.emprego.aut && B.sys.emprego.aut(G) ? null : trampo(/Serviços gerais|Campo|Meio período/)(G)), [
  ['O anúncio da vaga dizia: “procuramos alguém que vista a camisa”.', 'Só deram uma. É por isso que eu estou assim.', 'Vista a camisa!'],
  ['Eu acordo às cinco da manhã. O meu patrão disse que Deus ajuda quem cedo madruga.', 'Ele falou por áudio, às onze.', 'Deus ajuda!']
]);
f('chefe', '👔', 'trampo', '{a}, <seu chefe|sua chefe>', G => (G.job ? varios(G, ['chefe']) : null), [
  ['{a}, <o meu chefe|a minha chefe>, diz que a porta da sala está sempre aberta.', 'Está mesmo. Levaram a maçaneta e o financeiro não aprovou outra.', 'A porta está sempre aberta!'],
  ['{a} me manda mensagem às onze da noite e escreve: “não precisa responder agora”.', 'Às onze e dois, manda um ponto de interrogação.', 'Não precisa responder agora!'],
  ['{a} me chamou para dar um retorno. Começou assim: “você sabe que eu gosto muito de você”.', 'Eu já fui guardando a caneca.', 'Você sabe que eu gosto de você!']
]);
f('colega', '🍱', 'trampo', '{a}, do trabalho', G => (G.job ? varios(G, ['colega']) : null), [
  ['{a}, que trabalha comigo, esquenta peixe no micro-ondas. Todo dia.', 'A gente fez uma vaquinha. Para comprar outro prédio.', 'Olha o peixe!'],
  ['No amigo secreto do trabalho, {a} tirou o meu nome e ficou me olhando a semana inteira para descobrir do que eu gosto.', 'Ganhei uma caneca do setor do lado.']
]);
f('desemprego', '🔎', 'trampo grana', 'Estar sem emprego', G => (id(G) >= 19 && id(G) < 65 && !G.job && !fl(G, 'retired') && G.edu.stage === 'done' && B.comum(G) && !(G.biz && G.biz.length) ? {} : null), [
  ['Eu estou sem emprego. Todo mundo pergunta: “e aí, está procurando?”', 'Não. Eu acho que ele volta sozinho, que nem gato.', 'Volta sozinho!'],
  ['Na entrevista perguntaram onde eu me vejo daqui a cinco anos.', 'Eu falei: “na segunda fase”.', 'Na segunda fase!'],
  ['Pediram o meu maior defeito. Eu falei: “perfeccionismo”. Aí pediram um exemplo.', 'Eu fiquei a tarde inteira escolhendo o melhor.']
]);
f('vaga', '📋', 'trampo', 'Aquela vaga impossível', G => ev(G, 'wk_vaga_irreal'), [
  ['Eu vi uma vaga assim: “júnior, até vinte e cinco anos, dez de experiência”.', 'Eu não me candidatei. Eu liguei para saber se a criança estava bem.', 'A criança está bem?'],
  ['O anúncio dizia “ambiente dinâmico, salário a combinar”.', 'Eu fui combinar. Eles ficaram muito tristes.', 'Salário a combinar!']
]);
f('estreia_t', '🐴', 'trampo escola', 'O primeiro emprego', G => ({ cavalo: { q: 1 }, lanchonete: { q: 2 }, dogwalker: { q: 3 }, panfleto: { q: 4 }, aprendiz: { q: 5 } }[fl(G, 'k_primeiro_emprego')] || null), [
  ['O meu primeiro emprego foi dentro de uma fantasia de cavalo, na porta de um mercado. Era para duas pessoas.', 'Eu era a parte de trás. A parte da frente foi promovida.', 'Eu era a parte de trás!', c => c.q === 1],
  ['Passei as férias inteiras sendo metade de um cavalo.', 'No currículo eu pus “trabalho em equipe”.', 'Trabalho em equipe!', c => c.q === 1],
  ['O meu primeiro emprego foi numa lanchonete. No primeiro mês eu já era [funcionário|funcionária] do mês.', 'Eu era [o único|a única]. A foto no quadro ainda era a do anterior.', 'Funcionári[o|a] do mês!', c => c.q === 2],
  ['O meu primeiro emprego foi passear com os cachorros do prédio. Oito de uma vez.', 'Na rua, ninguém sabia dizer quem estava levando quem. Eu sabia.', '', c => c.q === 3],
  ['O meu primeiro emprego foi entregar panfleto no sinal. Quinhentos por dia.', 'Uma senhora me devolveu um, corrigido.', '', c => c.q === 4],
  ['O meu primeiro emprego foi num atacado. O gerente falou: “aqui você vai aprender tudo”.', 'Aprendi onde ficava o depósito. Eu me escondia lá com ele.', '', c => c.q === 5]
]);
f('aumento', '💸', 'trampo grana', 'Pedir aumento', G => ev(G, 'wk_reajuste'), [
  ['Eu fui pedir aumento. O chefe falou: “aqui a gente é uma família”.', 'Aí eu entendi. Na minha também ninguém me paga.', 'Aqui é uma família!'],
  ['O reajuste veio. Quatro por cento.', 'Eu perguntei se dava para receber em respeito. Também não tinham no caixa.']
]);
f('mes', '🖼️', 'trampo', 'Ser funcionári[o|a] do mês', G => ev(G, 'wk_funcionario_mes'), [
  ['Fui funcionári[o|a] do mês. Ganhei uma foto na parede e uma vaga no estacionamento.', 'Eu vou de ônibus. Levei uma cadeira de praia.', 'Levei uma cadeira!'],
  ['A minha foto de funcionári[o|a] do mês ficou na recepção.', 'As visitas perguntavam há quanto tempo eu tinha falecido.']
]);
f('negocio', '🏪', 'grana trampo', 'O seu negócio, {biz}', G => { const b = (G.biz || [])[0]; return b && b.name ? { biz: b.name } : null; }, [
  ['Eu abri um negócio, {biz}, para não ter mais chefe.', 'Agora eu tenho cliente. É um chefe que some.', 1],
  ['O meu contador me ligou num domingo.', 'Ninguém liga num domingo para dar parabéns. Eu atendi chorando, para adiantar.']
]);
f('aposenta', '🏖️', 'velho trampo', 'A aposentadoria', G => (fl(G, 'retired') ? { y: G.year - 5 } : null), [
  ['Na minha despedida do trabalho me deram um relógio.', 'Justo no dia em que eu parei de precisar.', 'Justo hoje!'],
  ['Primeiro dia de aposentadoria: acordei às seis, tomei banho, me arrumei inteir[o|a], peguei a chave.', 'Fui até o portão. O portão me olhou. Eu voltei.', 'O portão me olhou!']
]);
f('alistou', '🪖', 'azar', 'O alistamento', G => (ev(G, 'w_alistamento') && !fl(G, 'militar') ? {} : null), [
  ['Com dezoito anos eu fui me alistar. Fui dispensado por excesso de contingente.', 'Eram três na fila. Eu era o excesso.', 1],
  ['O sargento olhou para mim, de cima a baixo, bem sério.', 'Falou que o país estava em paz e que era melhor não arriscar.']
]);

// ======================================================================
// AMOR
// ======================================================================
f('solteiro', '🥄', 'amor', 'Estar solteir[o|a]', G => (id(G) >= 22 && !B.partner() && !(fl(G, 'pq_viuvo') && G.year - G.flags.pq_viuvo < 6) ? {} : null), [
  ['Eu estou solteir[o|a] há tanto tempo que a minha família parou de perguntar.', 'Agora eles só põem um prato a menos e me olham.', 'Um prato a menos!'],
  ['No aplicativo de namoro, pediram para eu me descrever em três palavras.', '“Tem estacionamento próximo.”', 'Tem estacionamento próximo!'],
  ['O garçom perguntou: “mesa para dois?” Eu falei: “um”.', 'Ele tirou o outro prato, o outro copo e a vela. A vela eu paguei.', 'Deixa a vela!'],
  ['Me falam: “o amor aparece quando você menos espera”.', 'Eu passei um ano sem esperar. Com hora marcada, todo dia, das sete às nove.']
]);
f('app', '💞', 'amor', 'O encontro do aplicativo', G => ev(G, 'a_app_encontro'), [
  ['Marquei um encontro pelo aplicativo. A pessoa era igualzinha à foto.', 'Eu é que não era. Passou por mim duas vezes.', 1],
  ['No perfil estava escrito: “adoro rir”.', 'Eu contei quatro piadas. Era para rir em outro lugar.', 'Adoro rir!']
]);
f('cegas', '🙈', 'amor', 'O encontro às cegas', G => ev(G, 'rl_encontro_cegas'), [
  ['Me arrumaram um encontro às cegas: “vocês dois têm tudo a ver”.', 'A gente tinha mesmo. Os dois queriam ir embora.', 'Têm tudo a ver!'],
  ['Encontro às cegas. Eu falei que estaria de camisa azul.', 'Era um bar de torcida. Conheci quarenta pessoas. Uma eu ainda vejo.']
]);
f('par', '💍', 'amor casa', 'O casamento com {a}', G => { const c = par(G); return c && B.gpar ? Object.assign(c, { n: 0 }) : c; }, [
  ['Eu e {a} temos um combinado: ninguém dorme brigado nesta casa.', 'Estamos sem dormir desde quinta.', 'Desde quinta!'],
  ['Casamento é dividir tudo. Eu e {a} dividimos até o cobertor.', '<Ele|Ela> fica com o cobertor. Eu fico com a informação de que está frio.', 'A informação de que está frio!'],
  ['{a} perguntou: “o que você quer jantar?” Eu falei: “tanto faz”. <Ele|Ela> falou três opções.', 'Nenhuma era o tanto faz que eu queria.', 'Tanto faz!']
]);
f('festa_cas', '🕺', 'amor fam', 'A festa do seu casamento', G => { const c = par(G); return c || null; }, [
  ['No nosso casamento, o DJ perguntou qual era a nossa música.', 'Descobrimos ali que eram duas.', 'Eram duas!'],
  ['Eu e {a} passamos um ano brigando por causa da lista de convidados.', 'No dia, foi um casal que ninguém conhece até hoje. São os que mais aparecem no vídeo.']
]);
f('namoro', '🌹', 'amor fam', 'O namoro com {a}', G => { const c = temPar(); return c && c.a.rel !== 'conjuge' ? c : null; }, [
  ['Eu conheci a família de {a}. Fui de roupa passada, levei sobremesa, ri de tudo.', 'Na despedida, me abraçaram e me chamaram por outro nome. Pelo carinho, era alguém muito querido.', 'Era alguém muito querido!'],
  ['Começo de namoro: {a} perguntou se eu gostava de trilha. Eu falei que amava.', 'São sete quilômetros para dizer a verdade, e não tem sinal.', 'Eu amo trilha!', c => c.idade < 45]
]);
f('separou', '📎', 'sep', 'O divórcio', G => { const p = G.npcs.find(x => x.alive && x.rel === 'excon'); return p ? { a: p, y: p.exY || (G.kx && G.kx.c && G.kx.c[p.id] && G.kx.c[p.id].y) || G.year - 3 } : null; }, [
  ['Quando a gente se separou, {a} ficou com o sofá, a televisão e os amigos.', 'Eu fiquei com a senha do streaming. Até terça.', 1],
  ['Me disseram que {a} fala muito bem de mim para todo mundo.', 'Eu pedi os nomes.', 1],
  ['Na separação, a gente dividiu tudo no meio. Os pratos, as cadeiras, os livros.', 'Eu fiquei com o volume dois de tudo. Eu sei como acaba. Não sei como a gente chegou lá.', 'O volume dois!']
]);
f('ex', '💔', 'sep amor', 'Encontrar {a}, <seu ex|sua ex>', G => varios(G, ['ex'], p => p.age >= 18 || id(G) < 18), [
  ['Encontrei {a}, <meu ex|minha ex>, no mercado. Eu de chinelo, descabelad[o|a], com três macarrões instantâneos na mão.', '<Ele|Ela> falou: “você não mudou nada”. Eu ainda estou apurando se foi ofensa.', 'Você não mudou nada!'],
  ['{a} terminou comigo dizendo que precisava de espaço.', 'Eu ajudei a procurar. Achei um ótimo, dois quartos, do outro lado da cidade.', 1]
]);
f('sonhou', '😤', 'amor', 'O sonho em que você traía', G => { const e = ev(G, 'rl_sonho_traicao'), p = B.partner(); return e && p ? { a: p, y: e.y } : null; }, [
  ['{a} sonhou que eu traí e passou o dia sem falar comigo. Eu pedi desculpa.', '<Ele|Ela> disse que no sonho eu também pedi.', 'No sonho você também pediu!'],
  ['{a} acordou brav<o|a> comigo por causa de um sonho.', 'Eu perguntei com quem eu estava. Foi a pior pergunta que eu já fiz em jejum.']
]);
f('ronco', '😴', 'amor corpo casa', 'O seu ronco', G => { const c = par(G); return c || null; }, [
  ['Dizem que eu ronco. Eu nunca ouvi. Aí {a} gravou.', 'São vinte e três minutos, com uma participação do vizinho, na parede.', 'Com participação do vizinho!'],
  ['{a} me cutuca de madrugada: “você está roncando”. Eu falo: “eu nem estava dormindo”.', 'Nessa hora a gente fica com medo de quem era.']
]);
f('sogra', '🍽️', 'fam amor', '{a}, <seu sogro|sua sogra>', G => (B.partner() ? varios(G, ['sogro']) : null), [
  ['{a}, <meu sogro|minha sogra>, me trata como filh[o|a].', 'Já me perguntou duas vezes quando é que eu vou sair de casa.', 'Quando você vai sair de casa?'],
  ['No primeiro almoço, {a} me serviu e ficou me olhando. Eu repeti. Repeti de novo. Repeti quatro vezes.', 'Até hoje eu não sei se era um teste ou se era o almoço de quatro pessoas.', 'Come mais um pouquinho!']
]);

// ======================================================================
// FILHOS E NETOS
// ======================================================================
f('bebe', '🍼', 'fam casa', '{a}, que não dorme', G => varios(G, ['filho'], p => p.age <= 3), [
  ['Quando {a} nasceu, todo mundo falou: “dorme quando o bebê dormir”.', '{a} dorme no trânsito.', 1],
  ['Eu não durmo direito desde que {a} nasceu. Esses dias eu coloquei a fralda no lugar certo, dei um beijo na testa e apaguei a luz.', 'Era a almofada. {a} estava olhando.', 'Era a almofada!']
]);
f('crianca', '🖍️', 'fam escola', '{a}, de {n} anos', G => { const c = varios(G, ['filho'], p => p.age >= 4 && p.age <= 11); return c ? Object.assign(c, { n: c.a.age }) : null; }, [
  ['{a} desenhou a família inteira na escola. Todo mundo de mão dada, embaixo de um sol, do lado de um sofá.', 'Eu era o sofá.', 1],
  ['Na reunião da escola, a professora falou que {a} é muito criativ<o|a>.', 'É o que eles falam antes de mostrar a parede.', 'Muito criativ<o|a>!'],
  ['{a} me perguntou o que eu faço no trabalho. Eu expliquei com calma. Demorou uns dez minutos.', '<Ele|Ela> me abraçou.', 'Me deu um abraço!']
]);
f('adolesc', '🎧', 'fam', '{a}, na adolescência', G => { const c = varios(G, ['filho'], p => p.age >= 12 && p.age <= 17); return c ? Object.assign(c, { n: c.a.age }) : null; }, [
  ['{a} tem {n} anos. Ontem a gente teve uma conversa longa. “Oi.” “Hm.” “Comeu?” “Comi.”', 'Eu chorei no banheiro.', '“Comeu?” “Comi.”'],
  ['Perguntei para {a} se eu podia seguir <ele|ela> na internet.', '“Qual das contas você achou?”', 'Qual das contas você achou?'],
  ['Eu falei para {a}: “na sua idade, eu já trabalhava”.', '<Ele|Ela> falou: “e olha só”. E olhou em volta. Devagar.', 'E olha só!']
]);
f('adulto', '🧳', 'fam casa', '{a}, que já saiu de casa', G => varios(G, ['filho'], p => p.age >= 22), [
  ['Quando {a} saiu de casa, eu chorei uma semana.', 'Na segunda semana eu descobri que iogurte dura.', 'Iogurte dura!'],
  ['{a} me ligou no meio da tarde, e eu dei um conselho. Meia hora. Falei com o coração.', 'Tinha ligado sem querer, com o celular no bolso. Mas ouviu até o fim.', 'Ligou sem querer!']
]);
f('muitos', '👨‍👩‍👧‍👦', 'fam casa', 'Ter {n} filhos', G => { const n = B.npcs('filho').length; return n >= 3 ? { n } : null; }, [
  ['Eu tenho {n} filhos. Quando eu quero chamar um, eu vou falando todos os nomes até acertar.', 'Já veio o carteiro.', 1],
  ['Com {n} filhos, todo mundo pergunta se eu tenho um preferido.', 'Tenho. Muda toda semana. Eles recebem por mensagem.', 'Muda toda semana!']
]);
f('neto', '🧸', 'fam velho', '{a}, <seu neto|sua neta>', G => varios(G, ['neto'], p => p.age >= 4), [
  ['{a}, <meu neto|minha neta>, me ensinou a usar o celular novo. Com carinho, com calma, três vezes.', 'Na quarta, trocou a senha e me deu um livro de colorir.', 'Me deu um livro de colorir!'],
  ['Me perguntam se neto é melhor que filho.', 'Neto tem horário de saída.', 1],
  ['{a} me perguntou como era o mundo quando eu nasci. Eu fui falando. Telefone, televisão, carro que você mesmo dirigia.', '<Ele|Ela> pegou na minha mão e perguntou se eu tinha medo.']
]);

// ======================================================================
// CASA
// ======================================================================
f('compais', '🛏️', 'casa fam', 'Morar com os pais', G => { const a = pai1(G); return id(G) >= 24 && a && B.moraCom && B.moraCom(a) ? { a } : null; }, [
  ['Eu tenho {idade} anos e moro com a minha família. Ainda tenho hora para chegar.', 'Hoje eu falei que estava na biblioteca.', 'Eu estou na biblioteca!'],
  ['Eu fiz {idade} anos na casa em que eu cresci. No parabéns, apagaram a luz.', 'Ninguém acendeu. <O meu pai|A minha mãe> aproveitou para economizar.']
]);
f('aluguel', '🔑', 'casa grana', 'O aluguel', G => (G.rent && B.comum(G) ? {} : null), [
  ['O meu apartamento é tão pequeno que, quando eu abro o forno, a porta do banheiro não abre.', 'Hoje eu estou com uma lasanha no forno e uma visita me ligando.', 'Uma visita me ligando!'],
  ['O anúncio dizia: “aconchegante, perto de tudo”.', 'É perto mesmo. Eu ouço tudo.', 'Perto de tudo!']
]);
f('propria', '🏠', 'casa grana', 'A casa financiada', G => { const a = (G.assets || []).find(x => x.kind === 'casa' && x.loan > 0); return a && B.comum(G) ? { fim: G.year + 22 } : null; }, [
  ['Comprei a casa própria. É minha. Quer dizer, a sala é minha.', 'O resto eu pego em {fim}.', 'A sala já é minha!'],
  ['O gerente do banco apertou a minha mão e falou: “parabéns pela conquista”.', 'Ele estava falando com o outro gerente.', 'Parabéns pela conquista!']
]);
f('parede', '🧱', 'casa amor', '{vz}, da vizinhança', G => { const n = G.hm && G.hm.nb; return n && n.first && id(G) >= 18 ? { vz: n.first } : null; }, [
  ['O que separa a minha casa da de {vz} é fino como papel. Dá para ouvir a pessoa pensando.', 'Uma noite eu falei sozinh[o|a]: “nunca mais eu como isso”. E ouvi, do outro lado: “eu avisei”.', 'Eu avisei!'],
  ['{vz} bateu na minha porta às onze da noite: “dá para baixar o som?” Eu falei que não tinha som nenhum.', 'Era eu cantando. {vz} pediu desculpa. Para mim. Com a mão no meu ombro.', 'Dá para baixar o som?']
]);
f('sindico', '🏢', 'casa', 'A assembleia do condomínio', G => ev(G, 'a_assembleia_condominio') || (G.ap && B.sys.home && B.sys.home.predio && G.me.age >= 25 && B.sys.home.predio(G) ? {} : null), [
  ['Assembleia de condomínio: três horas para decidir a cor do portão.', 'Ganhou “depois a gente vê”. É um tom de cinza.', 'Depois a gente vê!'],
  ['Tem um bilhete no elevador do meu prédio há quatro anos: “favor não retirar este bilhete”.', 'É a única regra que todo mundo cumpre.', 'Favor não retirar!']
]);
f('reforma', '🔨', 'casa grana', 'A reforma', G => (fl(G, 'md_reforma') ? { y: fl(G, 'md_reforma') } : null), [
  ['Eu contratei um pedreiro para uma obra de duas semanas.', 'Fui no casamento da filha dele. A parede continua no chão.', 'Duas semanas!'],
  ['O pedreiro olhou para a parede, deu duas batidinhas com o dedo e fez: “ih”.', 'O “ih” custou quatro mil reais.', 'Ih!']
]);
f('mudanca', '📦', 'casa rua', 'A mudança para {cid}', G => { const m = (G.cd && G.cd.morou) || [], u = m[m.length - 1]; return br(G) && m.length > 1 && u && u.c === G.city && !u.k ? { y: u.from, de: m[m.length - 2].c, n: G.year - u.from, deDe: B.deCid(m[m.length - 2].c) } : null; }, [
  ['Eu vim {deDe} com dezenove caixas. Abri dezoito.', 'Na última está escrito “coisas”. Eu tenho medo dela.', 'Está escrito “coisas”!'],
  ['Quando eu me mudei para cá, todo mundo falou: “aqui você vai se sentir em casa”.', 'É verdade. Ninguém me ouve também.', 'Vai se sentir em casa!']
]);
f('fora', '✈️', 'rua', 'Morar longe do Brasil', G => (G.country !== 'BR' && fl(G, 'tr_born') === 'BR' ? {} : null), [
  ['Aqui ninguém atrasa. Me convidaram para um jantar às oito. Eu cheguei às oito e quarenta, no horário brasileiro.', 'Já estavam lavando a minha louça.', 'Já lavaram a minha louça!'],
  ['Eu vi um pacote de farofa na prateleira de “produtos exóticos”.', 'Eu falei baixinho: “você também?”', 'Você também?'],
  ['Faz anos que eu moro fora. Eu sonho na língua daqui, conto na língua daqui, trabalho na língua daqui.', 'Mas ontem eu bati o dedinho na quina, e voltou tudo.', 'Voltou tudo!', () => !/^(PT|AO|MZ|CV)$/.test(B.G.country)]
]);
f('semaninha', '🧳', 'casa fam', '{pn} e a “semaninha”', G => (fl(G, 's2_primo') > 1 ? { pn: fl(G, 's2_primo_nome') || 'Jefferson', o: fl(G, 's2_primo_g') === 'f' ? 'A minha prima' : 'O meu primo', dele: fl(G, 's2_primo_g') === 'f' ? 'dela' : 'dele', el: fl(G, 's2_primo_g') === 'f' ? 'ela' : 'ele' } : null), [
  ['{o} {pn} pediu para ficar lá em casa uma semaninha. No terceiro mês, começou a chegar correspondência para {el}.', 'No quinto, chegou uma para mim. Aos cuidados {dele}.', 'É só uma semaninha!'],
  ['{o} {pn} dormiu no meu sofá tanto tempo que o sofá ficou com o formato {dele}.', 'Quando foi embora, a gente continuou dando boa noite.']
]);
f('geladeira', '🧊', 'casa azar', 'A geladeira inteligente', G => (ev(G, 's2_geladeira_1')), [
  ['Comprei uma geladeira inteligente. Ela aprende os seus hábitos.', 'Em duas semanas ela parou de acender a luz para mim de madrugada.', 'Parou de acender a luz!'],
  ['A minha geladeira conversa. Outro dia ela falou: “o leite acabou”.', 'Eu falei: “eu sei”. Ela falou: “você sempre sabe”.', 'Você sempre sabe!']
]);
f('fantasma', '👻', 'casa', 'O fantasma da casa', G => (fl(G, 's_fantasma') ? {} : null), [
  ['A minha casa tem um fantasma. Arrasta corrente, bate porta, apaga a luz.', 'Eu perguntei quanto ele podia dar no aluguel. Ficou branco.', 1],
  ['Todo mundo tem medo do fantasma lá de casa. Eu não.', 'Ele é o único que fica até tarde comigo e não pega o controle remoto. Ele tenta.', 1]
]);

// ======================================================================
// DINHEIRO
// ======================================================================
f('vermelho', '📉', 'grana', 'A conta no vermelho', G => (G.money < 0 ? {} : null), [
  ['Eu abri o aplicativo do banco e tinha um tracinho na frente do saldo.', 'Eu achei bonito. É a primeira coisa que eu tenho no banco.', 'Um tracinho!'],
  ['O gerente do banco me liga todo dia. No Natal ele não ligou.', 'Eu liguei. A gente fica preocupado.', 'Eu liguei!']
]);
f('nomesujo', '🧾', 'grana', 'O nome sujo', G => (fl(G, 'serasa') ? {} : null), [
  ['O meu nome está na lista de devedores.', 'É a única lista em que eu entrei sem indicação.', 'Sem indicação!'],
  ['Eu fui comprar um fogão em dez vezes. A moça digitou o meu nome e ficou olhando para a tela.', 'Me ofereceu uma água. Eu também aceito em dez vezes.', 'Aceita em dez vezes?']
]);
f('golpe', '🎣', 'grana azar', 'O golpe em que você caiu', G => (fl(G, 'a_golpes_caidos') || fl(G, 'ya_golpes') || fl(G, 'ol_golpes') || (G.fz && G.fz.gp && G.fz.gp.nok) ? { semf: !G.npcs.some(p => p.rel === 'filho') } : null), [
  ['Eu caí no golpe do “oi, [pai|mãe], troquei de número, faz um Pix”.', 'Eu não tenho filho.', 1, c => c.semf],
  ['Eu caí no golpe do “troquei de número, faz um Pix”. O meu filho verdadeiro estava do meu lado, no sofá.', 'Ele falou: “faz logo, parece urgente”.', 'Parece urgente!', c => c.filho],
  ['Quando eu contei do golpista, a minha família falou: “mas como é que você foi acreditar nele?”', 'Ele perguntou se eu tinha almoçado. Vocês nunca perguntaram.', 'Já almoçou?'],
  ['O golpista me ligou dizendo que era do banco.', 'Eu desconfiei no fim. Ele agradeceu.', 1]
]);
f('golpeamor', '💌', 'grana amor', 'O namoro com {gn}', G => { const m = mo(G, /^Caiu no golpe do amor/); return m ? { y: m.y, gn: fl(G, 's_golpe_nome') || 'o Capitão Richard' } : null; }, [
  ['Eu namorei pela internet. O nome era {gn}. Ia me mandar uma caixa de ouro. Eu só precisava pagar o frete.', 'Paguei. Foi o relacionamento mais caro que eu tive, e o único com código de rastreio.', 'Com código de rastreio!'],
  ['{gn} me chamava de “meu grande amor da vida querido”, tudo junto.', 'Era golpe. Mas a pessoa que traduzia era carinhosa.', 'Meu grande amor da vida querido!']
]);
f('canetas', '🖊️', 'grana trampo', 'As três mil canetas', G => ((G.assets || []).some(a => /mil canetas/.test(a.name || '')) ? {} : null), [
  ['Eu respondi um anúncio: “monte canetas em casa e fique rico”.', 'Eu tenho três mil canetas. Alguém aqui vai assinar alguma coisa? Três mil vezes?', 'Alguém quer uma caneta?'],
  ['Toda visita que vai lá em casa sai com uma caneta.', 'Faltam duas mil, novecentas e oitenta. Eu recebo pouco.']
]);
f('assina', '💳', 'grana', 'A fatura do cartão', G => ev(G, 'gr_fatura') || (G.fz && G.fz.cc && G.fz.cc.fat ? {} : null), [
  ['Abri a fatura do cartão e achei uma assinatura que eu pago todo mês há quatro anos e nunca usei.', 'É um aplicativo de economizar dinheiro.', 'De economizar dinheiro!'],
  ['Eu liguei para cancelar o cartão. A moça falou: “o que a gente pode fazer para [o senhor|a senhora] ficar?”', 'Eu tremi. Ninguém nunca tinha me perguntado isso.', 'O que eu posso fazer para você ficar?']
]);
f('piramide', '🔺', 'grana', 'O “café de negócios”', G => ev(G, 'a_piramide'), [
  ['Me chamaram para um “café de negócios”. Era pirâmide.', 'E o café quem pagou fui eu.', 'Quem pagou fui eu!'],
  ['O rapaz da pirâmide me perguntou: “quanto vale o seu sonho?”', 'Eu falei. Ele perguntou se eu não tinha um sonho com entrada.', 'Um sonho com entrada!']
]);
f('rico', '💎', 'grana fama', 'Ter dinheiro', G => (B.rico(G) && G.gen !== 99 ? { pobre: G.cls === 'pobre' } : null), [
  ['Eu tenho dinheiro. Eu sei. Acabei de perder a mesa 3.', 'Eu perguntei para o meu contador como falar disso sem parecer arrogante. Quem respondeu foi o contador dele.', 'Fala com o meu contador!'],
  ['Quando eu não tinha nada, eu achava dez reais no bolso da calça e ficava feliz o dia inteiro.', 'Agora eu acho calça.', 1, c => c.pobre],
  ['Dinheiro não traz felicidade.', 'Eu mandei trazer. Está demorando, mas a embalagem é linda.', 'Eu mandei trazer!']
]);
f('heranca', '🗝️', 'fam grana', '{ob}', G => { const h = (G.heir || []).find(x => x && x.nl && !x.mb); return h ? { ob: B.cap((h.a === 'a' ? 'a ' : 'o ') + h.nl), h: (h.a === 'a' ? 'a ' : 'o ') + h.nl, El: h.a === 'a' ? 'Ela' : 'Ele' } : null; }, [
  ['Eu herdei {h}. Está na família há gerações, passando de mão em mão.', 'Até chegar em alguém que não soube dizer não.', 'Não soube dizer não!'],
  ['A minha família brigou anos por uma herança. Eu fiquei com {h}.', 'Eu ganhei. Ninguém me avisou que era para perder.']
]);
f('loteria', '🎟️', 'azar grana', 'O bilhete na máquina de lavar', G => { const p = mo(G, /^Perdeu o prêmio da Mega-Bobo/), g = mo(G, /bilhete que passou pela máquina|consolação pelo bilhete/); return p ? { y: p.y, r: 0 } : g ? { y: g.y, r: 1 } : null; }, [
  ['Eu ganhei na loteria. O bilhete estava no bolso da calça, e a calça foi para a máquina de lavar.', 'Saiu limpo. Eu também.', 'Saí limp[o|a]!', c => !c.r],
  ['O meu bilhete premiado foi lavado, centrifugado e pendurado no varal.', 'Pagaram assim mesmo. É o único dinheiro lavado que eu declarei.', 'Dinheiro lavado!', c => c.r]
]);

// ======================================================================
// CORPO E SAÚDE
// ======================================================================
f('aparelho', '🦷', 'corpo escola', 'O aparelho nos dentes', G => (fl(G, 'tn_aparelho') ? {} : null), [
  ['Eu usei aparelho dois anos. O dentista falou: “se você usar a contenção, o dente não volta”.', 'Usei certinho. Até o estacionamento.', 1],
  ['Eu passei dois anos sem poder morder uma maçã.', 'Tirei o aparelho. Descobri que eu não gosto de maçã.'],
  ['Usei aparelho dois anos e, nesses dois anos, sorri de boca fechada em todas as fotos.', 'Tirei o aparelho. Peguei o costume. Paguei por um sorriso que ninguém viu até hoje.', 'Ninguém viu até hoje!']
]);
f('piolho', '🔬', 'escola fam', 'O piolho', G => doente(G, 'piolho'), [
  ['Eu peguei piolho na escola. A minha mãe passou pente fino, contou um por um e mandou um bilhete para a professora.', 'A professora respondeu: “na sexta eram mais”.', 'Na sexta eram mais!', c => c.temMae],
  ['Na escola, quando um pega piolho, todo mundo encosta a cabeça para ver.', 'É assim que ele viaja. A gente fazia excursão para ele.']
]);
f('oculos', '👓', 'corpo casa', 'Precisar de óculos', G => ((G.dis || []).some(d => d.id === 'miopia') || fl(G, 'md_oculos') ? {} : null), [
  ['Quando eu pus óculos pela primeira vez, eu falei: “então a árvore tem folha separada!”', 'Aí eu olhei a minha casa. E entendi as visitas.', 1],
  ['Eu procurei os meus óculos a manhã inteira. Estavam no meu rosto.', 'O pior é que eu pus outro para procurar.', 'Estava no meu rosto!']
]);
f('insonia', '🌙', 'corpo eu', 'A insônia', G => doente(G, 'insonia'), [
  ['Três da manhã eu estou acordad[o|a], resolvendo a minha vida inteira na cabeça.', 'De manhã eu não lembro a solução. Só lembro que tinha uma papelaria.', 'Tinha uma papelaria!'],
  ['O médico mandou eu tirar tudo que me distrai do quarto.', 'Agora eu durmo no corredor. O quarto ficou ótimo.']
]);
f('pedra', '🪨', 'corpo', 'A pedra no rim', G => doente(G, 'pedrarim'), [
  ['Eu tive pedra no rim. Guardei num vidrinho e mostro para as visitas.', 'É a única coisa que eu fiz sozinh[o|a], do começo ao fim.', 'Do começo ao fim!'],
  ['O médico falou que a minha pedra era do tamanho de um grão de arroz.', 'Eu nunca mais comi risoto sem pedir licença.']
]);
f('dengue', '🦟', 'corpo azar', 'A dengue', G => doente(G, 'dengue'), [
  ['Eu peguei dengue. No posto perguntaram quantos eram.', 'Era um. De vergonha, eu falei uns dez.', 'Uns dez!'],
  ['Um bicho de três miligramas me deixou duas semanas na cama.', 'Eu já fui em academia. Já fiz curso de defesa pessoal. Ninguém falou nele.']
]);
f('gastrite', '🔥', 'corpo trampo', 'A gastrite', G => doente(G, 'gastrite'), [
  ['O médico mandou cortar café, fritura, pimenta e preocupação.', 'Eu cortei o médico.', 1],
  ['Eu tenho gastrite nervosa.', 'O estômago está ótimo. Ele só acompanha as notícias.']
]);
f('pressao', '🩸', 'corpo', 'A pressão alta', G => doente(G, 'hipertensao'), [
  ['O médico mediu a minha pressão, olhou para o aparelho, mediu de novo e perguntou se eu tinha passado nervoso hoje.', 'Eu falei: “comecei agora”.', 'Comecei agora!'],
  ['Eu cortei o sal. Quarenta dias sem sal.', 'Vocês sabiam que comida já vem com defeito?', 'Já vem com defeito!']
]);
f('costas', '🧦', 'corpo velho', 'Travar as costas', G => ev(G, 'a_dor_costas') || ((G.dis || []).some(d => d.id === 'hernia') ? {} : null), [
  ['Eu travei a coluna. O médico perguntou: “foi levantando peso?”', 'Foi pegando uma meia. E a meia nem era minha.', 'Foi uma meia!'],
  ['Travei as costas amarrando o sapato. Fiquei a novela inteira abaixad[o|a].', 'Amarrei os dois. Achei uma moeda. Pensei na vida. Recomendo.', 'Já que eu estou aqui embaixo!']
]);
f('academia', '🏋️', 'corpo grana', 'A academia', G => ev(G, 'a_academia'), [
  ['Fui me matricular na academia. O moço falou: “o plano anual sai muito mais barato”.', 'Sai. Se você for.', 1],
  ['Eu pago academia há oito meses. Fui duas vezes.', 'Na segunda, fui cancelar. Me puseram na esteira para eu me acalmar.', 'Eu vim cancelar!'],
  ['Na academia, o instrutor perguntou o meu objetivo.', 'Eu falei: “a porta”.', 'A porta!']
]);
f('dieta', '🥬', 'corpo', 'A dieta da moda', G => ev(G, 'a_dieta_moda'), [
  ['Eu fiz uma dieta em que você pode comer de tudo, mas só entre meio-dia e uma da tarde.', 'Nunca trabalhei tanto na vida.', 'Nunca trabalhei tanto!'],
  ['O nutricionista falou: “a cada três horas, coma uma castanha”.', 'Uma. Ela nem sabia que tinha saído do pacote.', 'Uma castanha!']
]);
f('terapia', '🛋️', 'corpo eu', 'A terapia', G => (fl(G, 'ya_terapia') ? {} : null), [
  ['Eu faço terapia. Eu falo cinquenta minutos e a moça só anota.', 'Semana passada ela riu. Quem anotou fui eu.', 1],
  ['A minha terapeuta falou: “o nosso tempo acabou”.', 'Eu falei: “você está terminando comigo?” Ficou para a próxima sessão.', 'O nosso tempo acabou!']
]);
f('remedios', '💊', 'corpo velho', 'Os remédios', G => (id(G) >= 68 ? {} : null), [
  ['Eu tomo oito remédios por dia. Um é para a pressão, um é para o coração', 'e seis são por causa dos outros dois.', 'Por causa dos outros dois!'],
  ['Eu tenho uma caixinha de remédio com os dias da semana.', 'É o meu calendário. Se eu perco a caixinha, é terça para sempre.', 'É terça para sempre!']
]);

// ======================================================================
// RUA, VIAGEM E AZAR
// ======================================================================
f('onibus', '🚌', 'rua azar', 'O ônibus lotado', G => ev(G, 'rz_onibus_lotado'), [
  ['O ônibus estava tão cheio que eu segurei numa barra por seis pontos.', 'Era um senhor. Ele também ficou com vergonha de falar.', 'Era um senhor!'],
  ['No ônibus lotado eu consegui um lugar. Sentei, respirei, olhei em volta.', 'Era o do motorista.', 1]
]);
f('assalto', '📵', 'rua azar', 'O assalto', G => (fl(G, 'a_assaltado') ? { y: fl(G, 'a_assaltado') } : ev(G, 'a_assalto')), [
  ['Um rapaz veio me assaltar. Pegou o meu celular, olhou para o celular, olhou para mim.', 'Devolveu. Perguntou se estava tudo bem em casa.', 'Está tudo bem em casa?'],
  ['Fui na delegacia registrar o roubo do celular. O escrivão perguntou: “tem alguma foto dele?”', 'Eu tinha umas quatrocentas. Estavam nele.', 1]
]);
f('cabelo', '✂️', 'azar', '“Só as pontinhas”', G => ev(G, 'rz_cabeleireiro'), [
  ['Eu falei para o cabeleireiro: “só as pontinhas”.', 'As pontinhas ele deixou.', 1],
  ['Eu levei uma foto para o cabeleireiro: “quero igual a esse”. Ele cortou, secou e virou a cadeira.', 'Ficou igualzinho. Eu é que não estava na foto.']
]);
f('rodizio', '🍕', 'corpo grana', 'O rodízio', G => ev(G, 'rz_rodizio'), [
  ['Fui num rodízio de pizza decidid[o|a] a dar prejuízo.', 'Na décima quarta fatia, o gerente sentou na minha mesa e perguntou se tinha alguém em casa me esperando.', 'Tem alguém te esperando?'],
  ['No rodízio, o garçom sempre passa com o que você não quer. Portuguesa. Portuguesa. Portuguesa.', 'Eu aceitei. Ele ficou emocionado. Era a mesma fatia desde as sete.', 'Portuguesa?']
]);
f('fila', '🏦', 'rua grana', 'A fila do banco', G => ev(G, 'rz_fila_banco'), [
  ['Fila do banco: trinta e oito pessoas, um caixa, e um cartaz escrito “estamos trabalhando para melhor atendê-lo”.', 'Eu fiz três amigos naquela fila. Um já é avô.', 1],
  ['Depois de duas horas na fila, chegou a minha vez. A moça falou: “isso você resolve pelo aplicativo”.', 'O aplicativo tinha me mandado para a fila.', 'Resolve pelo aplicativo!']
]);
f('buraco', '🕳️', 'rua', 'O buraco da sua rua', G => ev(G, 'rz_buraco_turistico'), [
  ['O buraco da minha rua fez dois anos. Os vizinhos fizeram bolo, chamaram o prefeito.', 'Ele veio, cortou a fita e prometeu outro.', 'Prometeu outro!'],
  ['Eu já sei desviar do buraco da minha rua de olho fechado.', 'Quando taparem, eu vou bater o carro.']
]);
f('capivara', '🦫', 'rua bicho', 'A capivara no trânsito', G => ev(G, 'rz_capivara'), [
  ['Uma capivara deitou no meio da minha rua e parou o trânsito a tarde inteira.', 'Ninguém buzinou. Ficou todo mundo pensando nas próprias escolhas.', 'Pensando nas próprias escolhas!'],
  ['Chamaram os bombeiros para tirar a capivara. O bombeiro olhou para ela, sentou do lado', 'e pediu as contas.', 'Pediu as contas!']
]);
f('pombo', '🐦', 'rua bicho', 'O pombo que escolheu você', G => ev(G, 'rz_pombo_escolheu'), [
  ['Um pombo resolveu que eu era a pessoa dele. Me esperava no portão, todo dia, às sete.', 'Foi o meu relacionamento mais pontual.', 'O meu relacionamento mais pontual!'],
  ['Eu falei para o pombo: “a gente precisa conversar”.', 'Ele fez o que eles fazem. Na minha camisa. Eu respeitei a sinceridade.']
]);
f('audio', '🎙️', 'fam eu', 'O áudio de onze minutos', G => ev(G, 'rz_zap_audio'), [
  ['Recebi um áudio de onze minutos. Nos dez primeiros, a pessoa explica que vai ser rápida.', 'No último ela fala: “bom, pessoalmente eu te conto”.', 'Pessoalmente eu te conto!'],
  ['Eu ouvi um áudio de onze minutos na velocidade dois.', 'A minha tia, na velocidade dois, tem razão em tudo.']
]);
f('multa', '📸', 'rua grana', 'A multa', G => (G.vl && (G.vl.fines || []).length ? {} : null), [
  ['Eu levei uma multa. Veio com a foto: eu, no volante, de boca aberta, cantando.', 'Paguei a multa e pedi a foto em tamanho maior.', 'Em tamanho maior!'],
  ['O guarda me parou e falou: “você sabe a que velocidade estava?”', 'Eu falei: “eu achei que essa era a parte do senhor”.', 'Essa é a parte do senhor!']
]);
f('sem_cnh', '🧍', 'rua', 'Não dirigir', G => (id(G) >= 28 && !(G.licenses && (G.licenses.carro || G.licenses.moto)) && !G.prison ? {} : null), [
  ['Eu tenho {idade} anos e não dirijo. No fim da festa, eu sou aquela pessoa que pergunta: “alguém vai para aquele lado?”', 'Qualquer lado. Uma vez eu fui.', 'Alguém vai para aquele lado?'],
  ['Quem não dirige tem uma função no carro: ficar de passageiro e falar “pode vir, pode vir, pode vir”.', 'E depois “agora foi”.', 'Pode vir, pode vir!']
]);
f('carro', '🚗', 'rua grana', 'O seu carro', G => { const a = (G.assets || []).find(x => x.kind === 'carro' && (x.cond || 100) < 60 && !/moto/i.test(x.name || '')); return a && B.comum(G) ? {} : null; }, [
  ['O meu carro faz um barulho. Eu levo no mecânico e o barulho some.', 'Ele tem medo do mecânico. Eu também.', 'Ele tem medo do mecânico!'],
  ['Eu deixei o carro aberto, com a chave dentro, a noite inteira na rua.', 'De manhã tinha um bilhete: “força”.', 'Força!']
]);
f('mala', '🧳', 'rua', 'As suas viagens', G => ((G.pc && (G.pc.c || []).length > 1) || fl(G, 'trips') ? {} : null), [
  ['Mala de viagem: eu levo roupa de frio, de calor, de chuva, de festa e de naufrágio.', 'Passei sete dias com a mesma bermuda.', 'A mesma bermuda!'],
  ['No banheiro do hotel tinha um cartaz: “reutilize a toalha e ajude a salvar o planeta”.', 'Eu ajudei três vezes. Estão lá em casa.', 'Ajude a salvar o planeta!']
]);
f('europa', '🛄', 'rua azar', 'A mala que foi para Istambul', G => (fl(G, 'a_europa') ? { y: fl(G, 'a_europa') } : null), [
  ['Eu fui para a Europa e a minha mala foi para Istambul.', 'Voltou bronzeada e não quis contar nada.', 'Voltou bronzeada!'],
  ['No aeroporto pediram para eu descrever a minha mala perdida. Eu falei: “preta, de rodinha”.', 'A moça apontou para umas duzentas e falou: “fica à vontade”.', 'Preta, de rodinha!']
]);
f('mochilao', '🎒', 'rua eu', 'O mochilão', G => (fl(G, 'a_mochilao') ? { y: fl(G, 'a_mochilao') } : null), [
  ['Eu fiz um mochilão para me encontrar.', 'Me encontrei no terceiro dia, no espelho de uma rodoviária. Voltei no quarto.', 1],
  ['No mochilão eu aprendi que a gente precisa de muito pouco para viver.', 'Uma mochila de vinte quilos, cheia, e alguém para carregar.']
]);
f('corrida', '🏃', 'corpo rua', 'A corrida de dez quilômetros', G => (fl(G, 'a_corredor') ? {} : null), [
  ['Corri dez quilômetros. Treinei seis meses, chorei na chegada, ganhei medalha.', 'Um moço vestido de banana passou por mim. Duas vezes.', 'Um moço vestido de banana!'],
  ['No quilômetro oito, uma senhora na calçada gritou: “falta pouco!”', 'Ela não estava falando da corrida.', 'Falta pouco!']
]);
f('tattoo', '🐉', 'corpo azar', 'A tatuagem', G => ({ mandarim: { q: 1 }, nome: { q: 2 }, mini: { q: 3 } }[fl(G, 'a_tatuagem')] || (fl(G, 'tattoos') ? { q: 4 } : null)), [
  ['Eu tatuei uma frase em mandarim. Anos depois, um turista leu e começou a rir. Está escrito “frango xadrez, porção média”.', 'O que me dói é o “média”.', 'Porção média!', c => c.q === 1],
  ['Eu tatuei o nome da pessoa que eu amava.', 'O tatuador fez, limpou, olhou e perguntou se eu tinha guardado a nota.', 'Guardou a nota?', c => c.q === 2],
  ['Eu tatuei um raminho de alecrim no pulso. Discreto, bonito.', 'Todo mundo pergunta se é para lembrar de comprar.', 'É para lembrar de comprar?', c => c.q === 3],
  ['O tatuador me perguntou o que aquele desenho significava para mim.', 'Trezentos reais.', '', c => c.q === 4]
]);
f('karaoke', '🎤', 'azar fama', 'O karaokê', G => (fl(G, 'a_karaoke_meme') ? {} : null), [
  ['Eu desafinei tanto num karaokê que a máquina desligou sozinha.', 'O técnico veio, abriu, olhou e falou que não era defeito.', 'Não era defeito!'],
  ['Eu cantei no karaokê de olho fechado, com a alma, do começo ao fim.', 'Quando eu abri, já tinham trocado o turno.', 1]
]);
f('sosia', '🕶️', 'fama', 'Ser parecid[o|a] com alguém', G => (fl(G, 'a_sosia') ? {} : null), [
  ['Me confundiram com uma pessoa famosa. Eu dei autógrafo, tirei foto, fui até numa festa de quinze anos.', 'Um dia a pessoa famosa apareceu. Pediram para ela sair, que estava atrapalhando.', 'Está atrapalhando!'],
  ['Eu ganhei um concurso de sósia.', 'A pessoa famosa ficou em terceiro. Eu dei uma força para ela.']
]);
f('cancelado', '🚫', 'fama azar', 'O cancelamento', G => (fl(G, 'a_cancelado') ? { y: fl(G, 'a_cancelado') } : null), [
  ['Eu fui cancelad[o|a] na internet. Três dias sem dormir, sem comer, lendo tudo.', 'No quarto dia cancelaram outra pessoa. Eu senti uma falta.', 1],
  ['Eu fiz um vídeo de desculpas. Fundo branco, sem maquiagem, voz baixa.', 'O comentário mais curtido foi: “que tomada bonita, onde comprou?”', 'Onde comprou a tomada?']
]);
f('retrato', '🖼️', 'azar', 'O retrato falado', G => ev(G, 'cr_retrato'), [
  ['Saiu no jornal um retrato falado igualzinho a mim. O crime: furto de trezentas {sal}.', 'A minha família me defendeu. Falou que eu não teria deixado nenhuma.', 'Não teria deixado nenhuma!'],
  ['O policial comparou o retrato falado comigo por um bom tempo.', 'Falou: “o do desenho parece mais descansado”.', 'O do desenho parece mais descansado!']
]);
f('cadeia', '🔗', 'azar', 'O tempo na cadeia', G => ((G.record || []).some(r => r.years > 0) ? {} : null), [
  ['Eu já fui pres[o|a]. Saí por bom comportamento.', 'A minha família pediu para ver o papel.', 'Bom comportamento!'],
  ['Na cadeia me perguntaram: “o que você fez?” Eu contei. Ficou todo mundo quieto.', 'Um senhor enorme falou: “mas por quê?” É a pergunta que o juiz não fez.', 'Mas por quê?']
]);
f('ufo', '🛸', 'azar', 'O disco voador', G => (mo(G, /nave de verdade|disco voador|Viu um ET/)), [
  ['Eu vi um disco voador. Juro. Luz, barulho, tudo. Parou bem em cima da minha rua.', 'Deram uma olhada e foram embora.', 1],
  ['Eu contei para a minha família que vi um disco voador.', 'Não acreditaram. Perguntaram se pelo menos ele tinha emprego.']
]);
f('pato', '🦆', 'bicho azar', 'O pato', G => (fl(G, 's_pato') || fl(G, 'a_pato_amigo') || ev(G, 'a_pato') ? {} : null), [
  ['Eu tenho um inimigo. É um pato. Ele me persegue no parque há anos. Eu mudei de parque.', 'Ele mudou também.', 1],
  ['As pessoas têm medo de avião, de altura, de barata. Eu tenho medo de um pato específico.', 'Se ele estiver aqui hoje, eu quero deixar claro que era brincadeira.', 'Era brincadeira, pato!'],
  ['Fui na delegacia dar queixa de um pato. O policial perguntou: “ele tem alguma marca, algum sinal?”', 'Ele tem uma cicatriz e me conhece pelo nome.', 'Me conhece pelo nome!']
]);

// ======================================================================
// FESTAS E GENTE
// ======================================================================
f('peru', '🦃', 'fam casa', 'O peru da ceia', G => ev(G, 'hol_natal_peru'), [
  ['Um ano eu fiquei responsável pelo peru de Natal. Segui a receita inteira. Ficou maravilhoso.', 'No dia 26.', 1],
  ['O peru tem um apitinho que avisa quando está pronto.', 'O nosso não avisou. A gente achou o apito no pedaço do meu tio. Ele soprou.', 1]
]);
f('oculto', '🎁', 'fam grana', 'O amigo oculto', G => ev(G, 'rl_amigo_oculto_familia') || ev(G, 'rz_amigo_onca'), [
  ['No amigo oculto da família eu ganhei uma vela.', 'É a mesma que eu dei há três anos. Ela conhece mais casa que eu.', 'É a mesma vela!'],
  ['Eu tirei o meu cunhado no amigo oculto e ele tirou a mim. Limite: cinquenta reais.', 'Trocamos cinquenta reais. Ele ainda ficou me devendo o embrulho.', 'Ficou me devendo o embrulho!']
]);
f('surpresa', '🎈', 'fam eu', 'A festa surpresa', G => ev(G, 'fe_surpresa_d') || ev(G, 'hol_niver_surpresa'), [
  ['Fizeram uma festa surpresa para mim. Todo mundo escondido na sala, no escuro, em silêncio.', 'Eu entrei no telefone, falando de cada um deles.', 'Surpresa!'],
  ['Na minha festa surpresa acenderam a luz e gritaram.', 'A minha cara está em todas as fotos. A minha família usa para espantar passarinho.']
]);
f('reencontro', '📷', 'escola velho', 'O reencontro da turma', G => ev(G, 'rl_reencontro_turma') || ev(G, 'a_reencontro_turma') || ev(G, 'w_reencontro_turma'), [
  ['Eu fui no reencontro da turma da escola. Todo mundo mentiu sobre a própria vida.', 'Eu também. Falei que estava gostando da festa.', 'Estou adorando a festa!'],
  ['No reencontro da turma, uma mulher me abraçou, chorou, lembrou de tudo que a gente viveu.', 'Era a garçonete. Ela só estava num dia difícil. A gente se fala até hoje.']
]);
f('carroca', '🛋️', 'casa fam', 'Ajudar em mudança', G => ev(G, 'rz_mudanca_amigo'), [
  ['Um amigo pediu ajuda na mudança: “é coisa rápida, tem pizza no final”.', 'Era um piano. A pizza era de ontem.', 'Tem pizza no final!'],
  ['Em toda mudança tem uma pessoa que fica no meio da escada dizendo “vira, vira, vira”.', 'Era eu. A gente está sem sofá e sem corrimão.', 'Vira, vira, vira!']
]);

// ======================================================================
// BICHOS
// ======================================================================
f('cachorro', '🐶', 'bicho casa', '{a}, o seu cachorro', G => bicho(G, /^Cachorr/), [
  ['Eu paguei doze aulas de adestramento para {a}.', 'Hoje eu sento, deito e dou a pata.', 'Senta!'],
  ['{a} late para o carteiro, para a moto, para o vento e para a televisão.', 'O dia em que entrou um estranho lá em casa, {a} foi buscar a bolinha.', 'Foi buscar a bolinha!']
]);
f('gato', '🐱', 'bicho casa', '{a}, <o seu gato|a sua gata>', G => bicho(G, /^Gat/), [
  ['Eu comprei para {a} uma casinha, um arranhador de dois andares e uma fonte.', '{a} mora na caixa. A casinha <ele|ela> alugou.', '{a} mora na caixa!'],
  ['{a} me olha quando eu chego em casa', 'como quem abre a porta para o moço do gás.', 'O moço do gás!']
]);
f('bicho', '🐾', 'bicho', '{a}, {seu} {esp}', G => { const p = G.npcs.find(x => x.alive && x.rel === 'pet' && !/^(Cachorr|Gat)/.test(x.species || '')); const e = p && (p.g === 'f' && { Pavão: 'pavoa', Pombo: 'pomba' }[p.species] || B.relName(p).toLowerCase().replace(/^et/, 'ET')), fe = /a$|^égua/.test(e || ''); return p ? { a: p, esp: e, um: fe ? 'uma' : 'um', seu: fe ? 'a sua' : 'o seu', ela: fe ? 'ela' : 'ele', q: /Papagai/.test(p.species) ? 1 : /Tartarug/.test(p.species) ? 2 : /Galinha|Porco|Pato|Bode|Carneiro/.test(p.species) ? 3 : /Peixe/.test(p.species) ? 4 : /Hamster|Coelho/.test(p.species) ? 5 : /Tigre|Jacaré|Cobra|Macaco/.test(p.species) ? 6 : 7 } : null; }, [
  ['{a} repete tudo que ouve lá em casa.', 'Por causa de {a}, a minha família sabe o que eu acho do jantar.', 'Está sem sal!', c => c.q === 1],
  ['Eu tenho uma tartaruga, {a}. Tartaruga vive oitenta anos.', '{a} já me olha como quem está medindo a sala.', 'Está medindo a sala!', c => c.q === 2],
  ['Eu crio {a}, {um} {esp}. Toda visita pergunta se é para comer.', '{a} escuta. Eu ando dormindo de porta trancada.', 'É para comer?', c => c.q === 3],
  ['Eu tenho um peixe, {a}. Ele esquece tudo em três segundos.', 'Toda vez que ele me vê é uma decepção nova.', 'Uma decepção nova!', c => c.q === 4],
  ['{a} corre a noite inteira e não sai do lugar.', 'De manhã eu acordo, me arrumo e vou fazer a mesma coisa de ônibus.', '', c => c.q === 5],
  ['Eu tenho {um} {esp} em casa. Todo mundo pergunta se {ela} me obedece.', 'A gente tem um acordo. Eu não sei os termos.', 1, c => c.q === 6],
  ['Eu tenho {um} {esp}, {a}. A veterinária falou: “precisa de espaço, paz e uma rotina”.', 'Eu falei: “e {a}?”', 'Espaço, paz e uma rotina!', c => c.q === 7 || c.q === 5]
]);
f('duque', '🐕', 'bicho grana', 'O vira-lata que era duque', G => (fl(G, 's_viralata') > 2 ? {} : null), [
  ['Um vira-lata me seguiu até em casa. Depois eu descobri que ele era de família milionária, com nome, sobrenome e título.', 'Ele é que tinha me adotado. Por caridade.', 1],
  ['O cachorro que eu achei na rua era duque. Eu servia a ração no pote e ele esperava.', 'Era o talher.', 'Cadê o talher?']
]);
f('planta', '🪴', 'casa eu', 'As suas plantas', G => (id(G) >= 25 && (ev(G, 'rz_mau_olhado') || (G.skills && G.skills.jardinagem >= 3)) ? {} : null), [
  ['Eu comprei um cacto porque me falaram que cacto não morre.', 'Ele fez uma exceção.', 1],
  ['Eu converso com as minhas plantas todo dia. Diz que faz bem.', 'Uma delas floresceu. Para o lado da parede.', 1]
]);

// ======================================================================
// HISTÓRIAS QUE NINGUÉM ACREDITA
// ======================================================================
f('gemeo', '👯', 'fam azar', '[O gêmeo|A gêmea] que apareceu', G => mo(G, /irmão gêmeo|irmã gêmea|segunda família graças|Trocou de vida com/), [
  ['Eu descobri, já adult[o|a], que tinha [um irmão gêmeo|uma irmã gêmea].', 'Passei a vida achando que era tudo culpa minha. Era meio a meio.', 1],
  ['A gente trocou de lugar por uma semana, só para ver se alguém reparava.', 'Repararam. Pediram para continuar assim.', 'Pediram para continuar!']
]);
f('filmou', '🎬', 'fama azar', 'Ter sido figurante', G => (fl(G, 's_figurante') > 1 ? {} : null), [
  ['Eu fiz figuração num filme. Onze horas em pé para aparecer dois segundos.', 'Levei a família inteira na estreia. Piscaram.', 1],
  ['O diretor gritou: “você aí, de amarelo, menos!” Eu estava parad[o|a].', 'Eu fiz menos. É o meu melhor trabalho.', 'Menos!']
]);
f('pneu', '🥖', 'trampo azar', 'O pão com textura de pneu', G => mo(G, /textura de pneu/), [
  ['Eu levei um pão num concurso nacional. O jurado falou que tinha textura de pneu.', 'Eu trouxe de volta. Está no carro, no lugar do estepe.', 'No lugar do estepe!'],
  ['O jurado mastigou o meu pão, parou, olhou para mim e continuou mastigando.', 'Foi em março. Ele manda notícias.', 1]
]);
f('varzea', '⚽', 'azar rua', 'O time de várzea', G => (fl(G, 's2_varzea') > 1 ? { tm: fl(G, 's2_varzea_time') || 'time do bairro' } : null), [
  ['Eu joguei na várzea, pelo {tm}. A gente perdeu, e o técnico falou: “o importante é competir”.', 'A gente também não tinha feito isso.', 'O importante é competir!'],
  ['No {tm} eu jogava aberto na ponta.', 'Aberto na ponta é o lugar do campo mais perto do bar.', 'Aberto na ponta!']
]);
f('chefjuri', '👨‍🍳', 'azar fama', 'O programa de culinária', G => (fl(G, 's_masterbobo') > 1 ? { pr: fl(G, 's_masterbobo_prato') || 'moqueca' } : null), [
  ['Eu fui num programa de culinária e fiz {pr}. O jurado provou, fechou os olhos e ficou dez segundos quieto.', 'Estava rezando.', 1],
  ['O chef falou que o meu prato tinha “memória afetiva”.', 'Lembrou de uma briga.', 'Memória afetiva!']
]);
f('vidente', '🔮', 'azar fama', 'A vidente da feira', G => (fl(G, 's_vidente') || (G.dst && G.dst.v) ? {} : null), [
  ['Uma vidente na feira me falou: “eu vejo você diante de uma multidão”.', 'Olhando para vocês, eu vou lá pedir o troco.', 'Vou lá pedir o troco!'],
  ['A vidente pegou a minha mão e falou: “você tem uma linha da vida muito comprida”.', 'Era caneta. Eu tinha anotado o endereço dela.', 'Era caneta!']
]);
f('castelo', '🏰', 'casa grana azar', 'O castelo na Itália', G => (fl(G, 's_castelo') > 1 ? {} : null), [
  ['Eu herdei um castelo na Itália. Um castelo.', 'Com goteira do século treze. O encanador falou: “não é da minha época”.', 'Não é da minha época!'],
  ['O castelo tinha fosso, torre e masmorra. A imobiliária chamava a masmorra', 'de “segundo quarto”.', 'Segundo quarto!']
]);
f('horta', '🍅', 'casa grana', 'A horta', G => (fl(G, 's_horta') > 1 ? {} : null), [
  ['Eu montei uma horta. Terra, adubo, regador, curso pela internet. Colhi um tomate.', 'Dá uns oitocentos reais o quilo. Eu não comi. Eu fiz seguro.', 1],
  ['A lesma comeu a minha alface inteira. Folha por folha, a noite toda.', 'De manhã ela ainda estava lá. Esperando o prato principal.', 'O prato principal!']
]);
f('bolao', '🎱', 'trampo azar', 'O bolão da firma', G => { const m = mo(G, /não ficou rica no bolão/); return m || (mo(G, /migalhas do bolão/) ? { w: 1 } : null); }, [
  ['O escritório inteiro ganhou no bolão. Menos eu, que não joguei naquela semana.', 'Na segunda-feira, só eu fui. Fiz a reunião sozinh[o|a]. Foi a melhor que a gente já teve.', 'A melhor reunião!', c => !c.w],
  ['Depois do bolão, quarenta colegas ficaram ricos e pediram demissão no mesmo dia.', 'Eu ganhei uma promoção. Oito, na verdade. Pelo mesmo salário.', 1, c => !c.w],
  ['Eu ganhei no bolão da firma. Dividido por todo mundo, com os acertos do contador,', 'deu para o estacionamento.', 'Deu para o estacionamento!', c => c.w]
]);
f('imagina', '🫥', 'eu fam', 'O amigo imaginário', G => (fl(G, 's2_imaginario') ? { im: fl(G, 's2_imaginario_nome') || 'Senhor Tatu', o: fl(G, 's2_imaginario_g') === 'f' ? 'a' : 'o' } : null), [
  ['Eu tive um amigo imaginário, {im}. Voltou depois que eu cresci.', 'Está melhor que eu. Tem carro.', 'Está melhor que eu!'],
  ['Eu jantei com o meu amigo imaginário num restaurante. Cobraram dois couverts.', 'Foi a primeira vez que alguém acreditou em mim.', 'Dois couverts!']
]);
f('trofeu', '🏆', 'fama', 'O seu troféu', G => ((G.trophies || []).length ? { tf: String(G.trophies[G.trophies.length - 1].n || '').replace(/ \((master|adulto|juvenil|infantil)\)$/, '') } : null), [
  ['Eu tenho um troféu lá em casa. “{tf}.” Fica na estante, na frente dos livros.', 'Ninguém pergunta dos livros. Do troféu também não, mas aí eu falo.', 'Mas aí eu falo!'],
  ['Quando eu ganhei o meu troféu, eu fiz um discurso de vinte minutos.', 'Já tinham desmontado o palco. Eu agradeci ao moço da empilhadeira.']
]);
f('livro', '📕', 'fama grana', 'O livro “{t}”', G => { const b = ((G.lv && G.lv.b) || []).find(x => x.st === 'pub' || x.st === 'ebook'); return b ? { t: b.t } : null; }, [
  ['Eu escrevi um livro, “{t}”. Na livraria, ele fica entre dois livros famosos.', 'As pessoas puxam um deles e o meu cai junto. É assim que ele circula.', 1],
  ['Na noite de autógrafos do meu livro, fez uma fila enorme.', 'Era para o banheiro. Autografei três. Estavam presos ali.', 'Era para o banheiro!']
]);

// ======================================================================
// FAMA
// ======================================================================
f('fama', '⭐', 'fama', 'Ser famos[o|a]', G => (B.astro(G) || (G.fame || 0) >= 45 ? {} : null), [
  ['Uma senhora me parou na rua, tremendo, com o celular na mão: “pode ser uma foto?”', 'Era dela com o cachorro. Eu tirei.', 'Pode ser uma foto?'],
  ['Eu tenho segurança agora. Ele anda dois passos atrás de mim, de terno, sério.', 'Na padaria, atendem ele primeiro.', 'Atendem ele primeiro!'],
  ['Saiu uma notícia dizendo que eu morri.', 'A minha família ligou para confirmar o horário.', 'Confirmar o horário!'],
  ['Na rua, um rapaz gritou o meu nome, correu, me abraçou e chorou.', 'Aí olhou bem e falou: “ah, desculpa”. E era eu.', 1]
]);
f('musica', '🎵', 'fama', 'A sua música', G => (G.career && G.career.music && !G.career.music.kid && G.career.music.fans > 3000 ? {} : null), [
  ['Eu escrevi uma música sobre a maior dor da minha vida. Chorei no estúdio.', 'Toca em festa de criança.', 1],
  ['No meu show, eu apontei o microfone para a plateia cantar. Silêncio.', 'Um rapaz cantou. A de outra pessoa.', 'Canta comigo!']
]);
f('ator', '🎭', 'fama', 'A sua carreira de [ator|atriz]', G => (G.career && G.career.act && (G.career.act.lvl || 0) >= 1 ? {} : null), [
  ['O diretor falou: “chora como se você tivesse perdido tudo”.', 'Eu pensei no cachê.', 1],
  ['Eu fiz um filme em que o meu personagem morre nos primeiros cinco minutos.', 'A crítica disse que foi a parte mais leve.', 'Foi a parte mais leve!']
]);
f('jogador', '🥅', 'fama corpo', 'O futebol profissional', G => (G.career && G.career.fb && /pro|aposentado/.test(G.career.fb.stage || '') ? {} : null), [
  ['Eu joguei bola profissionalmente. Depois do jogo, o repórter perguntava o que tinha acontecido.', 'Eu falava: “o grupo está de parabéns”. A gente tinha perdido de cinco.', 'O grupo está de parabéns!'],
  ['Todo jogador coloca a mão na frente da boca para falar em campo.', 'Eu estava perguntando que horas eram.', 'Que horas são?']
]);
f('politica', '🏛️', 'fama', 'A sua vida pública', G => (G.career && G.career.pol && (G.career.pol.office || G.career.pol.terms) ? {} : null), [
  ['Eu entrei para a política e prometi uma ponte. Foi a maior obra do meu mandato.', 'A promessa. A ponte não saiu.', 'A promessa!'],
  ['Em campanha, eu comi pastel em dezenove feiras.', 'Ganhei a eleição e perdi a vesícula. Ela não me apoiava mesmo.', 'Ela não me apoiava!']
]);
f('canal', '▶️', 'fama fam', 'O seu canal', G => (G.tube && G.tube.subs > 500 && viva(G, 'mae') ? { a: viva(G, 'mae') } : null), [
  ['Eu tenho um canal na internet. A minha mãe assiste a tudo.', 'Comenta em todos os vídeos: “me liga”.', 'Me liga!'],
  ['Eu falo no começo de cada vídeo: “oi, gente, tudo bem?”', 'A minha mãe responde. Por áudio. No grupo da família.']
]);
f('reality', '📺', 'fama casa', 'O reality', G => ((G.rb && G.rb.h && G.rb.h.length) || fl(G, 'bbbYear') || fl(G, 'bbbWin') ? {} : null), [
  ['Eu fiquei num reality: trancad[o|a] numa casa, com gente gritando e alguém comendo a minha comida.', 'A minha família viu e falou: “foi para isso que você saiu daqui?”', 'Foi para isso que você saiu daqui?'],
  ['No reality tinha câmera no quarto, na cozinha, no quintal, no banheiro.', 'E mesmo assim ninguém viu quem deixou a louça.', 'Quem deixou a louça?']
]);
f('espaco', '🚀', 'fama rua', 'Ter ido ao espaço', G => (G.space && G.space.m && Object.values(G.space.m).some(x => x > 0) ? {} : null), [
  ['Eu já fui ao espaço. Lá de cima você vê a Terra inteira, azul, sem fronteira, sem barulho.', 'E dá para ver a obra da minha avenida.', 'Dá para ver a obra!'],
  ['No espaço, ninguém ouve você gritar.', 'Lá em casa também não, e o aluguel é menor.']
]);
f('realeza', '👑', 'fama fam', 'Ser da realeza', G => (G.royal && G.royal.st !== 'deposto' ? {} : null), [
  ['Na minha casa tem trinta e dois quartos e um protocolo para tudo.', 'Eu perdi o chinelo no protocolo do quarto dezenove. Declararam luto.', 1],
  ['Todo mundo se curva quando eu entro.', 'Demorou, mas eu descobri que é por causa da porta. Ela é baixa.', 'É por causa da porta!']
]);

// ======================================================================
// IDADE
// ======================================================================
f('trinta', '🍺', 'corpo velho', 'Ter passado dos trinta', G => (id(G) >= 30 && id(G) < 45 ? {} : null), [
  ['Depois dos trinta, a ressaca muda de nome.', 'Chama “semana”.', 1],
  ['Eu cancelei um compromisso ontem à noite.', 'Foi o melhor momento do meu ano. Eu cheguei a agradecer em voz alta.', 'Cancelou? Graças a Deus!']
]);
f('crise', '🏎️', 'velho grana', 'A crise de meia-idade', G => { const q = { carro: 1, banda: 2, paz: 3, paraquedas: 4 }[fl(G, 'a_crise')]; return q ? { q } : null; }, [
  ['Eu tive uma crise de meia-idade e comprei um conversível vermelho.', 'Não coube na garagem. A crise também não.', 'Não coube na garagem!', c => c.q === 1],
  ['Na crise dos quarenta eu montei uma banda, Os Boletos. A gente tocou em dois aniversários e, por engano, num velório.', 'O velório foi o que mais encheu.', 'Os Boletos!', c => c.q === 2],
  ['Na crise dos quarenta eu saltei de paraquedas. O instrutor falou: “sua vida vai passar diante dos seus olhos”.', 'Passou. Eu dormi no meio.', 1, c => c.q === 4]
]);
f('tempo', '📼', 'velho fam', '“No meu tempo…”', G => ev(G, 'md_meu_tempo') || (id(G) >= 48 ? {} : null), [
  ['Ontem eu falei “no meu tempo”, sem querer, no meio da frase.', 'A sala ficou em preto e branco.', 'No meu tempo!'],
  ['Me perguntaram como a gente vivia sem internet.', 'A gente discordava de uma coisa e morria sem saber quem tinha razão. Era ótimo.', 1]
]);
f('sofa', '🛋️', 'velho corpo', 'Levantar do sofá', G => (id(G) >= 50 ? {} : null), [
  ['Depois dos cinquenta, eu não levanto mais do sofá sem fazer um barulho.', 'O sofá também faz. A gente já conversa.', 1],
  ['Eu entro na cozinha e esqueço o que eu fui fazer. Volto para a sala e lembro.', 'Era avisar que tinha uma panela no fogo.', 'A panela!'],
  ['Eu sentei no chão para brincar com uma criança.', 'Ela já foi embora. Se casou. Alguém me dá a mão?', 'Alguém me dá a mão?']
]);
f('prefer', '🎫', 'velho rua', 'A fila preferencial', G => (id(G) >= 60 ? {} : null), [
  ['Fiz sessenta e fui para a fila preferencial. A moça falou: “nossa, não parece”.', 'Eu voltei para o fim da fila, só para ouvir de novo.', 'Nossa, não parece!'],
  ['Um rapaz levantou no ônibus para eu sentar. Eu olhei para trás para ver quem era o velho.', 'Era o vidro.', 1]
]);
f('segredo', '🎂', 'velho', 'Ter {idade} anos', G => (id(G) >= 75 ? {} : null), [
  ['Me perguntam qual é o segredo para chegar aos {idade}.', 'É não parar nos {menos}. Anotaram?', 'Anotaram?'],
  ['O meu médico falou para eu não fazer planos muito longos.', 'Eu me matriculei na academia. No anual.', 1],
  ['Os meus amigos estão todos indo. Eu também vou.', 'Mas é na terça, e tem bufê.', 'Tem bufê!']
]);

// ======================================================================
// O PRÓPRIO PALCO (o que a comédia já aprontou com você)
// ======================================================================
f('silencio', '🦗', 'azar trampo', 'A noite em que ninguém riu', G => (G.hu && G.hu.fz ? { y: G.hu.fz } : null), [
  ['Uma vez eu subi aqui e ninguém riu. Ninguém. Um senhor levantou, veio até o palco, na maior educação,', 'e me deu o telefone de uma vaga.', 'O telefone de uma vaga!'],
  ['Eu já fiz uma noite tão ruim que o garçom veio me perguntar se eu queria que ele fechasse a conta.', 'Eu não tinha pedido nada.', 'Fecha a conta!']
]);
f('processo', '📜', 'sep grana', 'O processo {deEx}', G => (G.hu && G.hu.px ? { y: G.hu.px[1], deEx: G.hu.px[0] } : null), [
  ['Eu contei uma piada sobre um amor antigo e recebi uma carta do advogado. Quatro páginas.', 'Tem coisa muito melhor que a minha.', 'Está nos autos!'],
  ['O juiz pediu para eu repetir a piada no tribunal, para constar.', 'Riu. Depois lembrou onde estava. Foram mais mil reais.', 'Para constar!']
]);
f('rua_piada', '📦', 'trampo azar', 'A piada que custou o emprego', G => (G.hu && G.hu.rd ? { y: G.hu.rd } : null), [
  ['Eu contei aqui uma piada sobre a chefia. A chefia estava na segunda fila e riu demais.', 'Na segunda-feira, me contaram uma também.', 'Me contaram uma também!'],
  ['Me demitiram por causa de uma piada.', 'O sindicato leu a piada e falou que não ia brigar por aquilo.', 'O sindicato leu a piada!']
]);
f('maefila', '🧥', 'fam', 'A sua mãe na terceira fila', G => (G.hu && G.hu.mf ? { y: G.hu.mf, a: viva(G, 'mae') } : null), [
  ['A minha mãe veio me ver um dia. Sentou na terceira fila e riu de tudo.', 'Dois segundos depois dos outros. Ela olhava em volta para ver se podia.', 'Pode rir, mãe!'],
  ['A minha mãe veio me ver e no fim disse a verdade, como sempre.', '“Você ficou muito tempo em pé.”', 'Você ficou muito tempo em pé!']
]);

// ---------- quem conta ----------
HU.base = G => { const mae = G.npcs.find(p => p.rel === 'mae'), pai = G.npcs.find(p => p.rel === 'pai'), fi = G.npcs.find(p => p.alive && p.rel === 'filho' && p.g === 'm' && p.age >= 10); return { sal: br(G) ? 'coxinhas' : 'rosquinhas', nome: G.me.first, sobre: G.me.last || '', idade: G.me.age, menos: G.me.age - 1, cid: G.city, temMae: !!mae, temPai: !!pai, mae: mae && mae.alive && !mae.away, pai: pai && pai.alive && !pai.away, filho: !!fi, unico: !G.npcs.some(p => p.rel === 'irmao'), casou: G.npcs.some(p => p.rel === 'conjuge' || p.rel === 'excon') }; };
HU.tx = (s, c) => String(s == null ? '' : s).replace(/\{(\w+)\}/g, (m, k) => { const v = c[k]; return v == null ? '' : typeof v === 'object' ? v.first || '' : String(v); })
  .replace(/\[([^\]|]*)\|([^\]]*)\]/g, (m, a, b) => B.g(a, b)).replace(/<([^>|]*)\|([^>]*)>/g, (m, a, b) => (c.a && c.a.g === 'f' ? b : a));
// o que esta vida oferece agora: [{ d, c (contexto), t (título), L: piadas que servem }]
HU.material = G => {
  const b = HU.base(G), out = [];
  for (const d of F) {
    let c = null; try { c = d.c(G); } catch (e) { console.error('material', d.k, e); }
    if (!c) continue; c = Object.assign({}, b, c);
    const L = d.j.map((x, i) => i).filter(i => { const w = d.j[i][3]; try { return !w || w(c); } catch (e) { return false; } });
    if (L.length) out.push({ d, c, L, t: HU.tx(HU.tx(typeof d.t === 'function' ? d.t(c) : d.t, c), c) });
  }
  return out;
};
HU.val = val;
})();
