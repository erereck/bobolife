/* BoboLife — Vidas prontas: os começos do berço e as vidas com uma regra só. Cada uma mexe em pouca coisa e guarda pouco em G.ql. */
'use strict';
(function () {
const B = window.B, QL = B && B.sys && B.sys.modos;
if (!QL || !QL.H) return;
const { n, o, de, oa, ele, R, fp, real, mor, id, minusc } = QL.H;
const qt = (k, um, mais) => `${k} ${k === 1 ? um : mais}`;
const ac = QL.acao, fala = QL.fala, pergunta = QL.pergunta, UI = () => B.ui;
const prog = (v, m, s) => [B.clamp(v / m, 0, 1), s];
const livre = G => !G.dead && !G.prison && !(G.space && G.space.away);
const gx = t => QL.gx(t);
const trocaLinha = (G, re, t) => { for (const b of G.log) for (const it of b.items) if (re.test(it.t)) it.t = typeof t === 'function' ? t(it.t) : t; };
const tiraLinha = (G, re) => { for (const b of G.log) b.items = b.items.filter(it => !re.test(it.t)); };
// só um popup de escolha de verdade (com pelo menos duas saídas) entra na brincadeira das regras
const visiveis = def => (def.choices || []).filter(c => { try { return !c.cond || c.cond(); } catch (e) { return false; } });
const RISCO = /roub|furt|assalt|trapace|\btrair|suborn|fugir|apost|golpe|brig|soco|xing|vinga|invadir|esconder|ment[ie]|fingir|aceitar o desafio|pular/i;

// ======================================================================
// 12. A PESSOA MAIS AZARADA DO MUNDO
// ======================================================================
const AZAR_C = ['O pombo tinha a praça inteira. Escolheu você.', 'Você caiu do balanço, do escorregador e, na volta, do degrau do carro.', 'A sua figurinha repetida era a mais rara. Repetida quatro vezes, e ninguém queria trocar.', 'Você foi a árvore na peça da escola. A árvore pegou catapora.', 'No amigo secreto, você tirou você mesm@.', 'Seu dente caiu dentro do sanduíche. Do sanduíche de outra pessoa.', 'Choveu só em cima do seu trabalho de ciências, que era sobre a seca.', 'A bola entrou no quintal do vizinho. O vizinho tinha ganhado um ganso.', 'Você ganhou uma bicicleta no sorteio da quermesse. Era a sua, que tinha sumido.'];
const AZAR_A = ['Você comprou guarda-chuva. Fez sol por quarenta dias. Vendeu o guarda-chuva.', 'O elevador parou. O técnico chegou, e o elevador parou com ele dentro também.', 'Seu nome foi sorteado para mesário, jurado e síndico no mesmo mês.', 'A senha do banco expirou enquanto você digitava a senha do banco.', 'Você achou uma nota de cem no chão. Era de um filme.', 'O ônibus passou no horário, pela primeira vez na história. Você contava com o atraso.', 'Um piano caiu na sua rua. Era um pianinho, mas era o seu dedão.', 'Na sua vez, acabou o pão de queijo. O próximo da fila ganhou uma fornada.', 'Você passou creme na pele e era cola. Descobriu ao cumprimentar o gerente.', 'A cadeira quebrou bem na frase "agora está tudo firme na minha vida".', 'Uma andorinha entrou pela sua janela. Uma só. Trouxe o verão inteiro da vizinhança atrás.', 'O pneu furou na porta da borracharia. Fechada, por causa de um pneu furado.'];
const CUTUCA = [['🪜', 'Passar embaixo da escada', ['O pintor em cima dela acenou. Com o rolo na mão.', 'A escada ficou. Quem caiu foi a parede.', 'Você passou agachad@, com respeito. A escada não aceitou o respeito.', 'O pintor desceu, passou embaixo também, por solidariedade, e agora são dois.']], ['🐈‍⬛', 'Fazer carinho no gato preto da esquina', ['Ele ronronou. O azar também tem dias bons.', 'Ele cruzou o seu caminho e voltou, para garantir.', 'O dono apareceu: "cuidado, ele dá azar". Escorregou logo depois. Você ofereceu a mão, e escorregaram os dois.', 'O gato mudou de calçada quando viu você chegar.']], ['☂️', 'Abrir guarda-chuva dentro de casa', ['Goteira no mesmo instante. Pelo menos você já estava com o guarda-chuva.', 'Abriu, pegou o lustre, e o lustre pegou a cortina. Foi quase um balé.', 'O guarda-chuva virou do avesso. Dentro de casa. Sem vento.']], ['🧂', 'Derrubar o sal de propósito', ['O sal caiu, o saleiro caiu, a prateleira pensou em cair.', 'Você jogou uma pitada por cima do ombro, para compensar. Tinha gente atrás.', 'Não era sal. Era o açúcar da visita. A visita era diabética e agradeceu.']], ['🃏', 'Marcar tudo para sexta-feira 13', ['O dentista, a prova do sapato e o cartório. Deu tudo errado, em ordem alfabética.', 'Ninguém mais marca nada nesse dia. Você foi atendid@ na hora, em todo lugar, e voltou sem os documentos.', 'A sexta 13 caiu numa quinta. Só com você.']], ['🪞', 'Encarar o espelho rachado do corredor', ['Você piscou primeiro.', 'Sete anos de azar, disse alguém. Você anotou na agenda, em cima dos outros sete.', 'O espelho rachou mais um pouco. Pareceu pessoal.']]];
const virada = G => {
  const q = G.ql, a = G.me.age; q.az = 0; q.vr = (q.vr || 0) + 1; B.stat('hap', 14); B.fame(0);
  const L = a < 18 ? [() => { const v = B.price(B.rand(8, 30) * 100); B.money(v); return `Sete azares seguidos, e o oitavo tropeço foi em cima de um bilhete premiado: ${B.fmt(v)}. O bilheteiro disse que nunca viu alguém cair tão certo.`; }, () => { G.me.look = B.clamp(G.me.look + 8); G.me.hea = B.clamp(G.me.hea + 12); return 'Sete azares, e a conta virou. Você passou um ano inteiro sem um espirro, e o cabelo acordou penteado todos os dias.'; }, () => { const p = B.newNpc({ rel: 'amigo', age: a, bond: 88 }); B.incFlag('friendsMade'); return `Depois do sétimo azar, você trombou com ${n(p)} no corredor. Era a pessoa mais sortuda da escola. Viraram uma dupla em equilíbrio perfeito.`; }]
    : [() => { const v = B.price(B.rand(6, 28) * 1000); B.money(v); return `O sétimo azar foi derrubar café no bilhete da loteria. Só ficaram legíveis os números que ganharam: ${B.fmt(v)}.`; }, () => { if (!G.job) return null; G.job.perf = 100; G.job.raise = (G.job.raise || 0); const v = B.price(B.rand(6, 18) * 1000); B.money(v); return `Você mandou, sem querer, a planilha errada para a diretoria inteira. Era melhor que a certa. Veio um bônus de ${B.fmt(v)} e um aperto de mão demorado.`; }, () => { const v = B.price(B.rand(8, 25) * 1000); B.money(v); return `O encanador quebrou a parede errada e achou um pote de moedas antigas. A sua parede. ${B.fmt(v)}.`; }, () => { G.me.hea = B.clamp(G.me.hea + 20); B.npcs().filter(p => ['mae', 'pai', 'irmao', 'filho', 'conjuge', 'melhoramigo'].includes(p.rel)).forEach(p => B.bond(p, 8)); return 'O sétimo azar fez você perder o voo. A família inteira foi buscar você no aeroporto, e virou a melhor festa do ano, no saguão, com pão de forma.'; }, () => { const v = B.price(B.rand(5, 15) * 1000); B.money(v); return `Caiu um raio no seu carrinho de feira, e o carrinho virou arte contemporânea. Um museu pagou ${B.fmt(v)} e pediu o segundo.`; }, () => { const p = B.newNpc({ rel: 'amigo', age: B.clamp(a + B.rand(-6, 6), 18, 90), bond: 85 }); B.incFlag('friendsMade'); return `Você errou o número do telefone e falou uma hora e dez com ${n(p)}, que também tinha errado. Agora ligam errado toda quinta.`; }, () => { B.stat('hea', 15); B.stat('hap', 8); return 'O exame trocado era o seu, e o do outro era o ruim. Depois descobriram que o do outro também estava trocado. Todo mundo saudável, e o laboratório de portas abertas para sempre.'; }];
  let t = null, k = 0; while (!t && k++ < 8) t = L[fp('vir' + L.length, L.map((x, i) => i))](); t = t || 'Sete azares, e a conta virou: tudo o que você tocou neste ano deu certo.';
  B.log('🍀 ' + t, 'good big'); B.memory('A sorte virou pela ' + ['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta', 'sétima', 'oitava', 'nona', 'décima'][Math.min(9, q.vr - 1)] + ' vez', '🍀'); return t;
};
const azarou = (G, k) => { const q = G.ql; q.az = (q.az || 0) + (k || 1); q.tz = (q.tz || 0) + (k || 1); return q.az >= 7 ? virada(G) : null; };
QL.vida({
  id: 'azar', gr: 'berco', ic: '🐈‍⬛', n: 'A pessoa mais azarada do mundo',
  d: 'O médico escorregou, a certidão saiu errada e era segunda-feira.',
  rg: 'Todo azar conta. A cada sete, a vida deve uma sorte enorme para você, e ela paga.',
  nasce: () => ({ traits: ['azarado', B.pick(['otimista', 'bondoso', 'carismatico', 'esforcado'])] }),
  nova: G => { G.ql.az = 1; G.ql.tz = 1; B.log('O médico escorregou, a luz caiu e a pulseirinha saiu com o nome do vizinho de berço. Primeiro azar da vida, com dois minutos de idade.', 'big'); },
  ano: G => { if (!livre(G) || G.me.age < 3) return; if (B.chance(0.62)) { B.log(gx(fp(G.me.age < 14 ? 'azc' : 'aza', G.me.age < 14 ? AZAR_C : AZAR_A))); azarou(G); } },
  itens: G => {
    const q = G.ql; return [{ h: 'Conta do azar', r: `${q.az || 0} de 7` }, { icon: '🍀', t: `Faltam ${7 - (q.az || 0)} para a sorte virar`, s: `${qt(q.tz || 0, 'azar na vida', 'azares na vida')} · a sorte virou ${q.vr || 0} ${q.vr === 1 ? 'vez' : 'vezes'}`, meter: { v: 100 * (q.az || 0) / 7, c: '#2ec27e' } }]
      .concat(G.me.age >= 5 ? [{ h: 'Cutucar o azar', r: `${B.used('ql_cut')}/3 este ano` }].concat(CUTUCA.map(c => ac({ icon: c[0], t: c[1], k: 'cut', max: 3, cheio: 'O azar pediu um intervalo', fx: () => { B.stat('hap', 1); const t = azarou(G), x = gx(fp('cut' + CUTUCA.indexOf(c), c[2])); return fala(t ? `${x} E aí a conta fechou. ${t}` : x, c[0], t ? 'good' : '', { nolog: true, confetti: !!t }); } }))) : []);
  },
  chama: G => `Azar ${G.ql.az || 0} de 7`, chip: G => `Azar ${G.ql.az || 0}/7`,
  st: [
    { t: 'Fazer a sorte virar 10 vezes', ok: G => (G.ql.vr || 0) >= 10, pr: G => prog(G.ql.vr || 0, 10, `${G.ql.vr || 0} de 10`) },
    { t: 'Colecionar 100 azares e rir de todos (felicidade acima de 60)', ok: G => (G.ql.tz || 0) >= 100 && G.me.hap >= 60, pr: G => prog(G.ql.tz || 0, 100, `${G.ql.tz || 0} azares, felicidade ${Math.round(G.me.hap)}%`) },
    { t: 'Chegar aos 77', ok: G => G.me.age >= 77, pr: G => prog(G.me.age, 77, `Faltam ${B.anos(Math.max(0, 77 - G.me.age))}`) }
  ]
});

// ======================================================================
// 13. DOIS DE VOCÊ
// ======================================================================
// gêmeas: "um do outro" vira "uma da outra"
const duas = s => (B.G.me.g !== 'f' ? s : String(s).replace(/um do outro/g, 'uma da outra').replace(/ocês dois/g, 'ocês duas').replace(/\bos dois\b/g, 'as duas').replace(/\bOs dois\b/g, 'As duas').replace(/\bdos dois\b/g, 'das duas').replace(/\b([Uu])m de vocês/g, '$1ma de vocês').replace(/mais do outro/g, 'mais da outra').replace(/abraçou o errado/g, 'abraçou a errada').replace(/esse é o que esconde/g, 'essa é a que esconde').replace(/juntos/g, 'juntas').replace(/pé de cada um/g, 'pé de cada uma').replace(/a vela de um\b/g, 'a vela de uma'));
const TROCA = [
  [5, 11, '🎒', 'Trocar de lugar na escola', p => [`Você passou o dia na sala ${de(p)}. A professora elogiou "${n(p)}" pela primeira vez no ano.`, `Vocês trocaram de camiseta no banheiro. ${n(p)} ganhou a sua bronca, e você, o pudim ${B.gp(p, 'dele', 'dela')}.`], p => [`${n(p)} espirrou do jeito errado, e a sala inteira percebeu.`, `Sua mãe olhou por dois segundos e disse: "${B.G.me.first}, devolve a camiseta ${de(p)}".`]],
  [12, 17, '📝', 'Fazer a prova um do outro', p => [`Você fez a prova de História, e ${n(p)}, a de Matemática. Os boletins ficaram lindos e completamente falsos.`, `Você apresentou o seminário no lugar ${de(p)}. Perguntaram sobre vulcões. Você improvisou um vulcão.`], p => [`Vocês dois assinaram o mesmo nome. Na mesma prova. O diretor emoldurou.`, `O professor pediu para "um de vocês" ir ao quadro. Foram os dois.`]],
  [18, 34, '💼', 'Ir ao compromisso um do outro', p => [`Você foi à entrevista ${de(p)} e passou. Agora ${ele(p)} tem um emprego e um elogio que não entende.`, `${n(p)} foi ao dentista no seu lugar. O dentista disse que você tem dentes ótimos. ${n(p)} ficou insuportável.`, `Você jantou com os sogros ${de(p)}. Gostaram muito. Mais do que ${B.gp(p, 'dele', 'dela')}.`, `${n(p)} foi à academia por você durante um mês. O resultado apareceu ${B.gp(p, 'nele', 'nela')}.`, `Você terminou um namoro no lugar ${de(p)}. Com jeito. A pessoa agradeceu e perguntou se você tinha alguém.`, `Vocês dividiram um curso de francês, uma aula para cada. Juntos, vocês falam francês.`], p => [`O crachá tinha foto. Na foto, ${n(p)} estava com outro cabelo. Na portaria, ninguém estava com pressa.`, `No meio do jantar, ligaram para ${n(p)}. O seu bolso tocou. O dela também.`.replace('dela', B.gp(p, 'dele', 'dela'))]],
  [35, 59, '🏦', 'Ir à reunião um do outro', p => [`Você foi à assembleia do prédio como ${n(p)}. Votou contra tudo. ${B.cap(ele(p))} agora tem fama de firme.`, `${n(p)} foi à reunião de pais no seu lugar e se ofereceu para organizar a festa junina. Obrigad${o()}, ${n(p)}.`, `Você renovou os documentos ${de(p)}. Na foto, saiu melhor que ${ele(p)}. É a mesma cara.`, `Você fez o exame de sangue ${de(p)}. O colesterol caiu. ${n(p)} comemorou com torresmo.`, `${n(p)} pediu desculpas ao seu vizinho em seu nome. Vocês dois não sabiam pelo quê. Funcionou.`, `Você deu uma palestra no lugar ${de(p)}, sobre um assunto que não conhece. Marcaram a segunda.`], p => [`O cachorro do vizinho só late para um de vocês. Latiu.`, `A reumatologista conhecia o joelho ${de(p)}. O seu ainda funciona.`, `O porteiro perguntou do time. Vocês torcem diferente. Você comemorou errado.`]],
  [60, 120, '🍲', 'Trocar de lugar no almoço de família', p => [`Ninguém percebeu até a sobremesa. ${n(p)} já tinha dado três conselhos em seu nome. Dois eram bons.`, `Você ouviu as reclamações sobre você, na cadeira ${de(p)}. Anotou duas.`, `Um bisneto abraçou o errado e disse "tanto faz". Vocês dois acharam justo.`], p => [`O neto de quatro anos apontou: "esse é o que esconde bala". Era você. Você escondia bala.`, `${n(p)} pediu café sem açúcar. A mesa parou.`]]
];
const PLACAR = [p => [`Prova da carteira de motorista no mesmo dia`, 1], p => ['Quem achou o presente de Dia das Mães primeiro', 1], p => ['Quem levou mais tempo no banho', 1], p => ['Quem a tia cumprimentou pelo nome certo', 1], p => ['Quem lembrou do aniversário dos dois', 1], p => ['Quem comeu a última coxinha', 1], p => ['Quem ficou menos doente no inverno', 1], p => ['Quem acertou o caminho sem perguntar', 1]];
QL.vida({
  id: 'gemeos', gr: 'berco', ic: '👯', n: 'Dois de você',
  d: 'Você nasceu às 9h04. Às 9h11, nasceu você de novo.',
  rg: 'Existem duas pessoas com a sua cara, e você é uma delas. Dá para trocar de lugar uma vez por ano. Às vezes, dá certo.',
  nova: G => {
    const p = B.newNpc({ rel: 'irmao', g: G.me.g, age: 0, last: G.me.last, bond: 88, look: G.me.look, int: B.clamp(G.me.int + B.rand(-12, 12)) }); p.av = Object.assign({}, G.me.av); p.gem = 1; G.ql.g = p.id; G.ql.eu = 0; G.ql.el = 0; G.ql.tr = 0; G.ql.pg = 0;
    G.evDone.s_gemeo_1 = 0; B.setFlag('ql_gemeo', 1); B.memory(`Nasceu com ${B.gp(p, 'um irmão gêmeo', 'uma irmã gêmea')}, ${n(p)}`, '👯', p.id);
    B.log(duas(`Sete minutos depois, nasceu ${n(p)}, com a sua cara. A enfermeira amarrou uma fita no pé de cada um. A fita caiu no primeiro banho, então ninguém garante nada.`), 'big');
  },
  ano: G => { const p = id(G.ql.g); if (!mor(p) || !livre(G)) return; if (JSON.stringify(p.av) !== JSON.stringify(G.me.av)) p.av = Object.assign({}, G.me.av); if (G.me.age >= 6 && B.chance(0.4)) { const eu = B.chance(0.5), q = G.ql; if (eu) q.eu++; else q.el++; const j = fp('plac', PLACAR.map((f, i) => i)); const t = PLACAR[j](p)[0]; B.log(`Disputa do ano: ${duas(minusc(t))}. ${eu ? 'Ponto seu' : 'Ponto ' + de(p)}. Placar da vida: ${q.eu} a ${q.el}.`); } },
  itens: G => {
    const q = G.ql, p = id(q.g); if (!p) return []; if (!mor(p)) return [{ av: p, t: n(p), s: `Você ainda põe dois pratos. Placar final: ${q.eu} a ${q.el}` }];
    const T = TROCA.find(t => G.me.age >= t[0] && G.me.age <= t[1]);
    return [{ h: 'Placar da vida', r: `${q.eu} a ${q.el}` }, { av: p, t: n(p), s: `${p.job && G.me.age >= 18 ? p.job + ' · ' : ''}afinidade ${Math.round(p.bond)}%`, meter: { v: p.bond } },
      T ? ac({ icon: T[2], t: duas(T[3]), s: `${qt(q.tr, 'troca perfeita', 'trocas perfeitas')}, ${qt(q.pg, 'flagrante', 'flagrantes')}`, k: 'troca', cheio: 'Uma troca por ano. Alguém já está desconfiando', fx: () => { const ok = B.chance(0.42 + p.bond / 260); B.bond(p, ok ? 6 : 3); if (ok) { q.tr++; B.stat('hap', 6); if (G.me.age < 18 && G.edu) G.edu.grade = B.clamp((G.edu.grade || 60) + 4); return fala(duas(fp('tr' + T[0], T[4](p))), T[2], 'good'); } q.pg++; B.stat('hap', 2); return fala(duas(fp('tf' + T[0], T[5](p))), T[2], '', { nolog: G.me.age % 3 !== 0 }); } }) : { icon: '🍼', t: 'Vocês ainda dividem o berço', s: 'A primeira troca é aos 5 anos' },
      ac({ icon: '🎂', t: 'Bolo dividido ao meio', s: 'Um aniversário, duas velas, uma discussão', k: 'bolo', fx: () => { B.bond(p, 5); B.stat('hap', 4); return fala(duas(fp('bolog', [`Metade chocolate, metade morango. ${n(p)} comeu da sua metade. Você também.`, `Cantaram "parabéns pra vocês". Vocês dois acham que a música fala mais do outro.`, `Os sete minutos de diferença foram lembrados quatro vezes. ${n(p)} conta isso em tribunal.`, `Vocês assopraram juntos e a vela de um acendeu de novo. Ninguém sabe de qual.`, `Ganharam o mesmo presente, do mesmo tio, no mesmo papel. ${n(p)} abriu o seu.`, `Fizeram o mesmo pedido de olho fechado. Os dois negam.`, `${n(p)} chegou sete minutos atrasad${oa(p)}. É tradição.`, `Na foto, ninguém sabe quem é quem. Vocês escreveram atrás e erraram.`])), '🎂', 'good', { nolog: true }); } })];
  },
  chama: G => `Placar da vida: ${G.ql.eu} a ${G.ql.el}`,
  st: [
    { t: 'Trocar de lugar 8 vezes sem ninguém perceber', ok: G => (G.ql.tr || 0) >= 8, pr: G => prog(G.ql.tr || 0, 8, `${G.ql.tr || 0} de 8`) },
    { t: 'Chegar aos 40 com afinidade 90', ok: G => { const p = id(G.ql.g); return G.me.age >= 40 && mor(p) && p.bond >= 90; }, pr: G => { const p = id(G.ql.g); return mor(p) ? prog(G.me.age, 40, `Afinidade ${Math.round(p.bond)}%`) : [0, 'Não deu']; } },
    { t: 'Soprar juntos as velas dos 75', ok: G => G.me.age >= 75 && mor(id(G.ql.g)), pr: G => (mor(id(G.ql.g)) ? prog(G.me.age, 75, `Faltam ${B.anos(Math.max(0, 75 - G.me.age))}`) : [0, duas('Um de vocês saiu na frente. De novo')]) }
  ]
});

// ======================================================================
// 14. A CASA DA VÓ
// ======================================================================
const RECEITA = ['farinha, "até dar o ponto"', 'três ovos, "mas se forem pequenos, quatro"', 'uma xícara de açúcar, "daquela xícara ali"', 'leite morno, "de pôr o dedo"', 'o fermento, que ela mede no olho e no susto', 'canela, "só quando chove"', 'raspa de limão, da casca do quintal', 'uma pitada de sal, "senão ninguém acredita"', 'esperar crescer sem abrir o forno, "nem para espiar"', 'e o segredo: ela canta enquanto bate'];
const vovoEscolhe = L => { const bom = L.map((c, i) => i).filter(i => !RISCO.test(L[i].t)); const m = bom.filter(i => /ajud|verdade|famíl|agradec|estud|convers|desculp|com calma|casa|médic|comer|cuidar|dividir|visitar|ligar|recusar/i.test(L[i].t)); return B.pick(m.length ? m : bom.length ? bom : L.map((c, i) => i)); };
QL.vida({
  id: 'avo', gr: 'berco', ic: '👵', n: 'A casa da vó',
  d: 'Sua mãe dirige caminhão, seu pai mora numa plataforma. Quem cria é a vó.',
  rg: 'A vó tem opinião sobre tudo. Quando a vida perguntar, ela cochicha qual escolheria. Obedecer é com você.',
  nova: G => {
    const mae = B.npcs('mae')[0], pai = B.npcs('pai')[0]; if (mae) { mae.away = true; mae.job = 'Caminhoneira'; mae.bond = 62; } if (pai) { pai.away = true; pai.job = 'Técnico de plataforma'; pai.bond = 58; }
    B.npcs('avo').forEach(p => { if (p.g !== 'f' || p !== B.npcs('avo').find(x => x.g === 'f')) p.away = p.away || false; });
    let v = B.npcs('avo').find(p => p.g === 'f'); if (!v) v = B.newNpc({ rel: 'avo', g: 'f', age: 54, last: mae ? mae.last : G.me.last }); v.age = B.clamp((mae ? mae.age : 26) + B.rand(20, 24), 48, 62); v.bond = 94; v.hea = 92; v.job = B.pick(['Costureira', 'Merendeira aposentada', 'Dona da banca de temperos']); G.ql.v = v.id; G.ql.ob = 0; G.ql.ds = 0; G.ql.re = 0;
    tiraLinha(G, /sumiu pra "comprar cigarro"/);
    B.log(`Sua mãe dirige caminhão e seu pai trabalha embarcado. Os dois ligam aos domingos, no viva-voz. Quem deu o primeiro banho, o primeiro nome e a primeira bronca foi a sua vó ${n(v)}.`, 'big');
  },
  ano: G => {
    const v = id(G.ql.v); if (!livre(G)) return;
    if (mor(v)) { if (G.me.age < 18) v.hea = Math.max(v.hea || 60, 60); if (B.chance(0.45)) B.log(fp('vo', [`Você disse que não estava com fome. Vó ${n(v)} ouviu "faz mais um prato".`, `Vó ${n(v)} guardou um saco dentro de um saco, dentro de outro saco. No meio, tinha uma nota de vinte para você.`, `A novela acabou mal, e a vó ${n(v)} ficou três dias sem falar com a televisão.`, `Vó ${n(v)} benzeu a sua mochila. Disse que era só para garantir, porque a mochila andava estranha.`, `Sua mãe passou de caminhão e buzinou a música do bolo. A vó ${n(v)} já estava no portão. Ela sempre sabe.`, `Vó ${n(v)} mandou você botar um casaco. Fazia 34 graus. Às cinco da tarde, esfriou.`, `Seu pai ligou da plataforma. A ligação caiu quatro vezes. A vó ${n(v)} terminou as frases por ele e acertou.`, `Faltou luz, e a vó ${n(v)} contou a história do lobisomem que devia dinheiro. Ninguém quis que a luz voltasse.`])); }
    else if (G.ql.lt == null) { G.ql.lt = G.me.age; const v2 = v || { first: 'ela' }; B.log(`Você abriu o caderno de receitas da vó. Na contracapa, ela tinha escrito: "se eu não estiver, faz assim mesmo". Os conselhos ${n(v2)} deixou prontos.`.replace(/Os conselhos (\S+) deixou/, 'Os conselhos, $1 deixou'), 'big'); }
  },
  pop: (G, def) => {
    const L = visiveis(def); if (L.length < 2 || !def.ev || G.me.age < 4) return def; const v = id(G.ql.v), viva = mor(v), i = vovoEscolhe(L), alvo = L[i];
    return Object.assign({}, def, { choices: (def.choices || []).map(c => { const e = c === alvo; return Object.assign({}, c, { sub: e ? (viva ? `👵 ${n(v)} iria nesta` : '👵 A vó diria esta') : c.sub, fx: function () { const q = G.ql; if (e) { q.ob++; if (viva) B.bond(v, 2); B.stat('hap', 1); } else q.ds++; return c.fx ? c.fx.apply(this, arguments) : null; } }); }) });
  },
  itens: G => {
    const q = G.ql, v = id(q.v), viva = mor(v);
    const L = [{ h: viva ? `Vó ${n(v)}, ${B.anos(v.age)}` : 'A vó', r: `${qt(q.ob, 'conselho ouvido', 'conselhos ouvidos')}` }]; if (viva && G.me.age < 4) L.push({ note: 'Por enquanto, a vó só dá colo. Dos 4 anos em diante, dá colo e opinião.' });
    if (viva && G.me.age >= 4) L.push(ac({ icon: '🥣', t: 'Bater um bolo com a vó', s: q.re >= RECEITA.length ? 'A receita está completa' : `Receita: ${q.re} de ${RECEITA.length} segredos`, k: 'bolo', cheio: 'Um segredo por ano. Ela diz que pressa sola o bolo', fx: () => { B.bond(v, 3); B.stat('hap', 4); B.skill('culinaria', 3); if (q.re >= RECEITA.length) return fala('Você bateu o bolo sozinh@, com ela sentada do lado. No fim, ela provou, pensou e disse: "falta nada".'.replace('@', o()), '🥣', 'good', { nolog: true }); const s = RECEITA[q.re++]; if (q.re === RECEITA.length) B.memory('Aprendeu a receita inteira do bolo da vó', '🥣'); return fala(`Segredo número ${q.re}: ${s}.${q.re === RECEITA.length ? ' Era o último. Agora são dois que sabem.' : ''}`, '🥣', 'good', q.re === RECEITA.length ? { confetti: true } : { nolog: true }); } }));
    if (viva && G.me.age >= 4) L.push(ac({ icon: '🧶', t: 'Pedir um conselho', s: 'Ela já estava com um pronto', k: 'cons', fx: () => { B.bond(v, 2); B.stat('int', 1); return fala(`"${fp('cons', ['Quem te ama lava a louça sem fazer barulho de propósito.', 'Dinheiro emprestado para parente é presente com data de vencimento.', 'Nunca decida nada com fome. Nem casamento.', 'Se a pessoa trata mal o garçom, levanta e vai embora. Mas come antes.', 'Estuda. O resto eu dou um jeito, e estudar eu não posso por você.', 'Brigou? Dorme. No outro dia, metade da briga foi embora sozinha.', 'Todo mundo é doido. Escolhe um doido limpo.'])}"`, '🧶', 'good', { nolog: true }); } }));
    if (!viva && q.re >= RECEITA.length) L.push(ac({ icon: '🍰', t: 'Fazer o bolo da vó', s: 'Você sabe os dez segredos', k: 'bolo', fx: () => { q.fz = (q.fz || 0) + 1; B.stat('hap', 8); const k = B.pick(B.npcs(['filho', 'neto', 'conjuge', 'melhoramigo'])); if (k) B.bond(k, 6); return fala(k ? fp('bvk', [`Você cantou enquanto batia. ${n(k)} perguntou de quem era aquela música. Aí você contou.`, `${n(k)} quis ajudar e quebrou o ovo do lado de fora. Você fez cara de avó e entregou outro.`, `${n(k)} pediu a receita. Você passou nove segredos e disse que o décimo vem com o tempo.`, `${n(k)} raspou a tigela inteira. Você também raspava, com a mesma cara.`, `Solou. ${n(k)} comeu três pedaços e disse que assim é que era bom. A mentira também é de família.`, `${n(k)} chegou pelo cheiro, da rua. Era assim que você chegava.`]) : fp('bvs', ['Você cantou enquanto batia. A cozinha ficou com o cheiro de sempre, e você deixou a porta aberta.', 'Você fez o bolo inteiro, para uma pessoa. A vizinhança apareceu como se tivesse combinado.', 'Você separou o primeiro pedaço e pôs no lugar dela, por hábito. Depois comeu, porque ela ia mandar.', 'Você errou o ponto e ouviu direitinho o que ela teria dito.']), '🍰', 'good'); } }));
    return L.concat((q.re ? [{ h: 'O que ela já contou' }] : []), RECEITA.slice(0, q.re).map((t, i) => ({ icon: '✍️', t: B.cap(t), s: 'Segredo ' + (i + 1) })));
  },
  chama: G => (mor(id(G.ql.v)) ? `${n(id(G.ql.v))} quer saber se você comeu` : 'O caderno dela está com você'),
  st: [
    { t: 'Ouvir 20 conselhos da vó', ok: G => (G.ql.ob || 0) >= 20, pr: G => prog(G.ql.ob || 0, 20, `${G.ql.ob || 0} de 20 (desobedeceu ${G.ql.ds || 0})`) },
    { t: 'Aprender os 10 segredos do bolo', ok: G => (G.ql.re || 0) >= RECEITA.length, pr: G => prog(G.ql.re || 0, RECEITA.length, `${G.ql.re || 0} de ${RECEITA.length}`) },
    { t: 'Dar um diploma de faculdade para ela pendurar na sala, ou encher a mesa: 3 filhos ou netos', ok: G => ((G.edu.level || 0) >= 4 && mor(id(G.ql.v))) || B.npcs(['filho', 'neto']).length >= 3, pr: G => prog(B.npcs(['filho', 'neto']).length, 3, `${B.npcs(['filho', 'neto']).length} na mesa`) }
  ]
});

// enquanto a criança é criança, a vó não morre: ela ainda não terminou de criar
const mata0 = B.killNpc;
B.killNpc = function (p) { const G = B.G; if (p && G && !QL.vivendo && QL.e('avo', G) && p.id === G.ql.v && G.me.age < 18) { p.hea = Math.max(p.hea || 0, 70); return; } return mata0.apply(this, arguments); };

// ======================================================================
// 15. NASCIDO NO PICADEIRO
// ======================================================================
const PICA = [['🤹', 'Malabares'], ['🎪', 'Trapézio'], ['🤡', 'Palhaçaria'], ['🎩', 'Mágica'], ['🚲', 'Bicicleta no arame']];
const LONA = ['Circo Meia-Lona', 'Circo Irmãos Quase', 'Grande Circo Pequeno', 'Circo Estrela do Remendo', 'Circo Tombo Certo'];
const show = (q, i) => { const v = q.sk, nm = PICA[i][1].toLowerCase(); return v < 25 ? fp('shA', [`Você entrou, errou, agradeceu e saiu. A plateia achou que era o número.`, `Primeira noite de ${nm}. Uma senhora da segunda fileira aplaudiu antes de você começar. Era parente.`, `Deu tudo errado de um jeito tão sincero que pediram bis.`, `Você treinou o ano inteiro e, na hora, espirrou. Entrou para o número.`]) : v < 55 ? fp('shB', [`Você acertou na terceira tentativa. O público jura que as duas primeiras eram suspense.`, `Teve silêncio na hora certa e aplauso na hora errada. Está quase.`, `Um menino da arquibancada tentou imitar em casa. A mãe veio reclamar e ficou para a segunda sessão.`, `Saiu limpo. Você olhou para a coxia, e a coxia estava com o polegar para cima.`, `O tambor atrasou, você também, e os dois chegaram juntos.`]) : v < 80 ? fp('shC', [`A lona inteira prendeu a respiração junto. Você ouviu a pipoca parar.`, `O dono do circo colocou o seu nome no cartaz. Pequeno, mas embaixo do elefante de pano.`, `Você emendou dois truques sem querer. Agora é um truque novo e tem o seu nome.`, `Alguém gritou o seu nome antes de você entrar. Era pagante.`]) : fp('shD', [`Ninguém aplaudiu. Levantaram primeiro. Aí aplaudiram.`, `Vieram de outra cidade só para ver ${nm}. Trouxeram cadeira.`, `O apresentador esqueceu o que ia dizer. Ficou só apontando para você.`, `Um crítico escreveu uma linha só: "levem as crianças e os avós, nessa ordem".`, `No fim, ficou um menino sentado na arquibancada vazia. Perguntou onde se aprende. Você mostrou o baú.`, `Você fez o número com metade da força e o dobro da calma. Foi o melhor.`, `Apagaram os refletores e ninguém saiu. Você teve de contar uma piada para o povo ir jantar.`]); };
QL.vida({
  id: 'circo', gr: 'berco', ic: '🎪', n: 'No picadeiro',
  d: 'Você nasceu entre a matinê e a sessão das oito.',
  rg: 'A família é de circo: uma cidade nova por ano e um número novo para aprender. Aos 18, a lona segue viagem, e você escolhe se vai junto.',
  nova: G => {
    const q = G.ql, m = B.npcs('mae')[0], p = B.npcs('pai')[0]; q.nm = B.pick(LONA); q.on = 1; q.sk = 0; q.ci = []; q.f = PICA.length;
    if (m) m.job = B.pick(['Trapezista', 'Contorcionista', 'Domadora de poodles']); if (p) { p.job = B.pick(['Palhaço', 'Mágico', 'Homem-bala']); p.away = false; if (p.bond < 50) p.bond = 70; }
    tiraLinha(G, /sumiu pra "comprar cigarro"/); trocaLinha(G, /^Sua mãe é /, t => t.replace(/\(([^,]+), [^)]*\)/, `($1, ${m ? m.job.toLowerCase() : 'trapezista'})`)); trocaLinha(G, /^Seu pai é /, t => t.replace(/\(([^,]+), [^)]*\)/, `($1, ${p ? p.job.toLowerCase() : 'palhaço'})`));
    B.log(`O ${q.nm} passa as férias num terreno ${B.emCid(G.city)}, e foi lá que deu a hora. ${m ? n(m) : 'Sua mãe'} saiu do intervalo mais comprido da história com você no colo, e a plateia aplaudiu de pé. Foi a sua primeira entrada em cena.`, 'big');
  },
  ano: G => {
    const q = G.ql, a = G.me.age; if (!q.on || !livre(G)) return;
    const C = B.COUNTRIES[G.country].cities.filter(c => !q.ci.includes(c)); if (C.length) { const c = B.pick(C); q.ci.push(c); if (B.chance(0.55)) B.log(fp('circo', [`O ${q.nm} passou o ano em ${c}. A lona ganhou um remendo em forma de coração, por engano.`, `Em ${c}, choveu trinta dias. O circo virou o lugar mais seco da cidade, e ninguém queria ir embora.`, `Temporada em ${c}: o prefeito quis entrar de graça. Entrou, de voluntário na caixa serrada.`, a < 6 || a > 17 ? `O dono do terreno em ${c} pediu dois camarotes. Não tem camarote. Ele ganhou duas cadeiras pintadas de dourado.` : `Na temporada em ${c}, o seu dever de casa foi e voltou pelo correio. Chegou com cheiro de pipoca e nota boa.`, `Em ${c}, um cachorro entrou no meio do número e foi embora com a tropa. Agora ele abre o espetáculo.`, `Seu trailer em ${c} ficou de frente para o rio. Você contou para todo mundo que tinha casa com vista.`, `Em ${c}, o caminhão da lona quebrou. O espetáculo foi na rua mesmo, com poste de holofote.`, `${c} guardou o circo por mais um mês. Ninguém queria ver o terreno vazio.`])); }
    if (a >= 14 && q.lona) { const v = B.price(B.rand(9, 34) * 1000); B.earn(v); if (B.chance(0.35)) B.log(`Bilheteria do ano no ${q.nm}: ${B.fmt(v)}, um guarda-chuva e um dente de leite.`, 'good'); }
    if (a === 18) B.popup({ icon: '🎪', title: 'A lona vai embora na segunda', text: `Você fez 18. O ${q.nm} desmonta domingo à noite e segue viagem. Sua família está carregando o caminhão bem devagar, para dar tempo de você decidir.`, _ql: 1, choices: [
      { t: 'Subir no caminhão', fx: () => { q.on = 1; const d = B.jobDef('palhaco_circo'); if (d && !G.job && B.sys.career) { try { const r = B.sys.career.hire(d); if (r && r.t) B.log(r.t, r.c || ''); } catch (e) { /* segue sem carteira */ } } B.stat('hap', 10); B.parents().forEach(p => B.bond(p, 10)); return { t: 'Você subiu no último segundo, com o caminhão andando. Foi o seu melhor número até hoje.', c: 'good big' }; } },
      { t: 'Ficar na cidade', fx: () => { q.on = 0; q.saiu = 18; B.stat('hap', -2); B.stat('int', 3); return { t: 'O terreno ficou vazio, com um círculo de grama amassada. Você foi lá três noites seguidas. Na quarta, foi procurar emprego.', c: 'big' }; } }
    ] });
  },
  itens: G => {
    const q = G.ql, a = G.me.age, L = [{ h: q.nm, r: `${qt(q.ci.length, 'cidade', 'cidades')}` }];
    if (!q.on) { L.push(ac({ icon: '🎪', t: 'Voltar para a lona', s: 'Eles guardaram o seu lugar no caminhão', dis: !livre(G), fx: () => { q.on = 1; B.stat('hap', 12); B.memory('Voltou para o circo', '🎪'); return fala('O seu armário estava igual, com o nariz pendurado. Ninguém perguntou por que você demorou. Perguntaram se você estava com fome.', '🎪', 'good big'); } })); return L; }
    L.push({ icon: '🌟', t: q.sk < 25 ? 'Nome no cartaz: nenhum' : q.sk < 55 ? 'Nome no cartaz: letra miúda' : q.sk < 80 ? 'Nome no cartaz: embaixo do elefante de pano' : 'Nome no cartaz: no topo', meter: { v: q.sk, c: '#ff5a4e' } });
    if (a < 5) L.push({ note: 'Por enquanto, o seu número é dormir no baú das fantasias. Dos 5 em diante, tem picadeiro.' });
    else L.push({ h: 'O número deste ano' }, ...PICA.map((x, i) => ac({ icon: x[0], t: x[1], s: q.u === i ? 'O seu número do ano passado: repetir rende mais' : '', k: 'num', cheio: 'O número deste ano já foi escolhido', fx: () => { q.sk = Math.min(100, q.sk + B.rand(4, 7) + (q.u === i ? 3 : 0)); q.u = i; B.stat('hap', 5); if (a >= 14) B.earn(B.price(B.rand(6, 22) * 100)); return fala(show(q, i), x[0], 'good', { nolog: a % 4 !== 0 }); } })));
    if (!q.lona) L.push(ac({ icon: '🎟️', t: 'Comprar a própria lona', s: a < 25 ? 'A partir dos 25' : 'Com cadeiras e um baú que ninguém abre', dis: a < 25, custo: 90000, fx: () => { q.lona = a; B.stat('hap', 16); B.memory('Virou dono do ' + q.nm, '🎟️'); return { t: `A lona agora é sua. O baú também. Dentro dele tinha o primeiro cartaz do ${q.nm}, com um lugar em branco para o seu nome.`, icon: '🎟️', c: 'good big', confetti: true }; } })); else L.push({ icon: '🎟️', t: `Dono${G.me.g === 'f' ? 'a' : ''} do ${q.nm}`.replace('Donoa', 'Dona'), s: `Desde os ${q.lona} anos`, r: '✓' });
    return L;
  },
  chama: G => (G.ql.on ? `${G.ql.nm}: ${qt(G.ql.ci.length, 'cidade', 'cidades')}` : 'O circo seguiu viagem'),
  st: [
    { t: 'Passar por 25 cidades com a lona', ok: G => (G.ql.ci || []).length >= 25, pr: G => prog((G.ql.ci || []).length, 25, `${(G.ql.ci || []).length} de 25`) },
    { t: 'Ter o nome no topo do cartaz', ok: G => (G.ql.sk || 0) >= 80, pr: G => prog(G.ql.sk || 0, 80, `Número: ${Math.round(G.ql.sk || 0)} de 80`) },
    { t: 'Ser dono da própria lona', ok: G => !!G.ql.lona, pr: G => prog(Math.max(0, G.money), B.price(90000), `${B.fmt(Math.max(0, G.money))} de ${R(90000)}`) }
  ]
});

// ======================================================================
// 16. 29 DE FEVEREIRO
// ======================================================================
const bis = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
QL.vida({
  id: 'bissexto', gr: 'berco', ic: '📅', n: 'Vinte e nove de fevereiro',
  d: 'Quando você fizer 80, vai ser a sua vigésima festa. Quase.',
  rg: 'O seu aniversário só existe de quatro em quatro anos. Quando ele vem, vem acumulado: quatro bolos, quatro presentes, quatro discursos do tio.',
  nl: () => ({ year: 2028 }),
  cedo: G => { G.me.birth = { d: 29, m: 2 }; G.me.sign = B.zodiac(29, 2); trocaLinha(G, /^Você nasceu /, t => t.replace(/no dia \d+\/\d+\/\d+/, 'no dia 29/2/' + G.year)); trocaLinha(G, /Signo:/, t => t.replace(/Signo: .*$/, `Signo: ${G.me.sign[0]} ${G.me.sign[1]}.`)); tiraLinha(G, /^Você nasceu num 29/); },
  nova: G => { G.ql.nv = 0; tiraLinha(G, /^Você nasceu num 29/); B.log('Você nasceu às 23h58 de 29 de fevereiro. O escrivão ofereceu registrar no dia seguinte, "para facilitar". Sua mãe perguntou para quem.', 'big'); },
  ano: G => {
    const q = G.ql; if (bis(G.year)) { q.nv++; const k = q.nv; B.stat('hap', 12); const v = B.price(G.me.age < 18 ? 200 * k : 900); B.money(v); B.npcs(['mae', 'pai', 'irmao', 'conjuge', 'filho', 'melhoramigo', 'avo']).forEach(p => B.bond(p, 3));
      B.log(fp('bis', [`O dia existe! Você fez ${B.anos(k)} pela conta de fevereiro. Foram quatro bolos, um para cada ano que o calendário ficou devendo.`, `Aniversário de verdade, o ${k}º da vida. O tio juntou quatro discursos num só. Durou o mesmo que quatro.`, `29 de fevereiro no calendário. Você acordou às seis só para conferir. Estava lá. Festa de ${B.anos(k)}, com ${B.anos(G.me.age)} de convidados.`, `Quatro anos de presentes de uma vez. Metade não servia mais, o que faz parte.`]), 'good big'); if (k === 5 || k === 10 || k === 18) B.memory(`Fez ${k} aniversários de verdade`, '📅'); return; }
    if (G.year % 100 === 0) { B.log('Era para ser ano bissexto. O calendário explicou que século não conta. Você já esperava há quatro anos e agora são mais quatro.', 'bad big'); return; }
    if (B.chance(0.4)) B.log(fp('nbis', ['Fevereiro acabou no 28. Você ficou acordad@ até a meia-noite para ver se passava rápido alguma coisa. Passou março.', 'O sistema do banco não aceitou a sua data de nascimento. O gerente perguntou se você tinha outra.', 'Metade dos amigos deu parabéns no dia 28, metade no dia 1º. Os dois grupos não se falam.', 'O cupom de aniversário da pizzaria só vale "no dia". Você explicou. Chamaram o dono. O dono também é de 29.', 'Você ganhou um bolo escrito "mais ou menos parabéns".', 'Este ano, o seu aniversário caiu num dia que não existe. Você comemorou por volta das três da manhã.']).replace('@', o()));
  },
  itens: G => {
    const q = G.ql, hoje = bis(G.year), falta = hoje ? 0 : [1, 2, 3, 4, 5, 6, 7, 8].find(i => bis(G.year + i));
    return [{ h: 'Aniversários de verdade', r: `${q.nv || 0}` }, { icon: '🎂', t: hoje ? 'Este ano, o dia existe' : `O próximo é em ${G.year + falta}`, s: `Idade pela conta de fevereiro: ${B.anos(q.nv || 0)}` }].concat(G.me.age < 4 ? [] : hoje ? [
      ac({ icon: '🥳', t: 'Festa de quatro anos de uma vez', s: G.me.age < 18 ? 'A família paga. E chora' : R(3500), k: 'fest', fx: () => { if (G.me.age >= 18 && !B.pay(B.price(3500))) return fala('A festa vale por quatro. O preço também. Não deu este ano, e o próximo é daqui a quatro.', '🥳'); q.fs = (q.fs || 0) + 1; B.stat('hap', 12); B.npcs().filter(p => p.bond > 40).slice(0, 14).forEach(p => B.bond(p, 5)); return fala(fp('festb', ['Vocês cantaram parabéns quatro vezes, cada vez para uma idade. Na terceira, já tinha harmonia.', 'Teve lembrancinha dos quatro anos. A de dois anos atrás ainda estava embrulhada.', 'Você assoprou, acenderam de novo, assoprou, acenderam de novo. No quarto sopro, faltou fôlego e sobrou gente ajudando.']), '🥳', 'good'); } })] : [
      ac({ icon: '2️⃣', t: 'Comemorar no dia 28', s: 'Do lado de quem não aguenta esperar', k: 'quase', fx: () => { q.a = (q.a || 0) + 1; B.stat('hap', 4); return fala(fp('d28', ['Festa na véspera de um dia que não vem. Todo mundo foi embora às 23h59, por respeito.', 'O bolo era de ontem. Combinou.', 'Alguém contou regressiva até a meia-noite. Deu março. Aplaudiram.', 'Cantaram "parabéns, mais ou menos". A letra coube direitinho.', 'Deram os parabéns com ressalva. Um primo pediu nota de rodapé.', 'Você apagou a vela e guardou, que ano que vem ela tem a mesma idade.', 'Uma criança perguntou se você era de mentira nos outros anos. Pergunta boa. Ganhou o maior pedaço.']), '🎂', 'good', { nolog: true }); } }),
      ac({ icon: '1️⃣', t: 'Comemorar em 1º de março', s: 'Do lado de quem gosta de atraso', k: 'quase', fx: () => { q.b = (q.b || 0) + 1; B.stat('hap', 4); return fala(fp('d01', ['Parabéns atrasado, mas com vontade. A vela já veio meio acesa.', 'Seu tio disse que o certo era ontem. Ontem ele disse que o certo era amanhã.', 'Um bolo de liquidação, porque a padaria achou que tinha sobrado.', 'Quem ligou à meia-noite acertou por um minuto. Quem ligou às onze errou por um minuto também.', 'O sistema do banco mandou parabéns no dia 30 de fevereiro. Você guardou o e-mail.', 'Choveu, e o mês novo levou a culpa.', 'Você comemorou em março com uma camiseta escrito "fevereiro". Ninguém perguntou.']), '🎂', 'good', { nolog: true }); } })]);
  },
  chama: G => `${B.anos(G.ql.nv || 0)} pela conta de fevereiro`, chip: G => `${B.anos(G.ql.nv || 0)} de fevereiro`,
  st: [
    { t: 'Fazer 12 aniversários de verdade e ganhar bolo de pré-adolescente', ok: G => (G.ql.nv || 0) >= 12, pr: G => prog(G.ql.nv || 0, 12, `${G.ql.nv || 0} de 12`) },
    { t: 'Dar 10 festas de quatro anos', ok: G => (G.ql.fs || 0) >= 10, pr: G => prog(G.ql.fs || 0, 10, `${G.ql.fs || 0} de 10`) },
    { t: 'Fazer 18 aniversários e finalmente ser maior de idade em fevereiro', ok: G => (G.ql.nv || 0) >= 18, pr: G => prog(G.ql.nv || 0, 18, `${G.ql.nv || 0} de 18`) }
  ]
});

// ======================================================================
// 17. POPULAÇÃO: 801
// ======================================================================
const VILAS = ['Vila Cochilo', 'Santo Antônio do Quase', 'Ribeirão do Descanso', 'Boa Vista do Nada', 'Alto da Soneca', 'Santa Rita do Outro Lado', 'Brejinho de Cima', 'Passa Uma Vez'];
const OBRA = [['🎺', 'Consertar o coreto', 'A banda voltou a tocar aos domingos. Eles só sabem duas músicas, e a cidade só gosta de uma.'], ['🐄', 'Descobrir de quem é a vaca da praça', 'Não é de ninguém. Fizeram uma votação, e ela foi eleita patrimônio, com três votos contra.'], ['📚', 'Abrir a biblioteca', 'Quarenta e um livros e uma fila. O mais emprestado é a lista telefônica de 1994.'], ['🎵', 'Escrever o hino da cidade', 'Rimou "progresso" com "regresso" e ninguém reclamou. Cantam na padaria.'], ['🌳', 'Plantar árvores na rua de cima', 'Doze mudas. O seu Aristeu rega onze. Com a décima segunda, ele brigou.'], ['🚏', 'Trazer um ponto de ônibus', 'O ônibus passa às terças. O ponto virou o lugar mais movimentado da cidade nos outros dias.'], ['🎉', 'Organizar a quermesse', 'Veio gente de três cidades. O bingo terminou empatado, e o frango foi solto.'], ['⛲', 'Desentupir a fonte', 'Saíram seis moedas, uma dentadura e a aliança da dona Zuleica. Casada há quarenta anos sem ela.']];
const mil = v => Math.round(v).toLocaleString('pt-BR');
const BOATO = [[/promovid/i, ['que você comprou a firma. À vista.', 'que o seu salário era o triplo. Apareceram dois afilhados.', 'que você agora manda no seu chefe e que ele chora no banheiro.']], [/começou a namorar|namorad/i, ['que você casou escondido. Duas vezes.', 'o nome dos seus filhos. Você ainda não escolheu.', 'que já tem data, buffet e um primo ofendido.']], [/se casou/i, ['que o bolo tinha nove andares e que alguém caiu dentro.']], [/Nasceu|grávid/i, ['que são trigêmeos. Já tem três nomes escolhidos, por votação.']], [/contratad/i, ['que você vai ser prefeito. A prefeita ligou para saber.']], [/faleceu/i, ['só coisas boas. Nesse dia, a cidade falou baixo.', 'histórias antigas. Algumas até tinham acontecido.']], [/formou/i, ['que você agora é doutor. Já apareceram duas consultas.']], [/diagnosticad|doen/i, ['que você tinha morrido. Mandaram flores. Bonitas, até.', 'que era grave. O padre apareceu com um bolo, por via das dúvidas.', 'três receitas de chá, uma contradizendo a outra. Você tomou as três.']], [/se mudou|alugou|comprou/i, ['que você achou petróleo no quintal.', 'que tinha piscina. É uma caixa-d\'água.']], [/terminou|divórcio/i, ['três versões. Na melhor delas, você fugiu de balão.']]];
const placa = (nm, p) => `<svg viewBox="0 0 320 160" role="img" aria-label="Placa: ${B.esc(nm)}, ${p} habitantes"><rect width="320" height="160" fill="#8fd3f4"/><circle cx="268" cy="34" r="16" fill="#ffc83d"/><path d="M0 104q60-30 130-8t190-14v78H0z" fill="#57b46a"/><path d="M0 128q90-20 170 0t150-6v38H0z" fill="#3f9a55"/><path d="M106 160V84M214 160V84" stroke="#5b4030" stroke-width="8"/><rect x="56" y="22" width="208" height="84" rx="8" fill="#f7f3e6" stroke="#1e1b2e" stroke-width="4"/><text x="160" y="48" font-size="${nm.length > 19 ? 15 : 18}" font-weight="700" text-anchor="middle" fill="#1e1b2e" font-family="Fredoka,sans-serif">${B.esc(nm)}</text><text x="160" y="80" font-size="30" font-weight="700" text-anchor="middle" fill="#df3e33" font-family="Fredoka,sans-serif">${B.esc(p.toLocaleString('pt-BR'))}</text><text x="160" y="97" font-size="11" text-anchor="middle" fill="#1e1b2e" font-family="Nunito,sans-serif">habitantes, contando a vaca</text><g transform="translate(268 126)" stroke="#1e1b2e" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-13 8v10M-7 8v10M7 8v10M12 8v10" stroke-width="4"/><path d="M-17-4q-6 4-4 12" fill="none"/><rect x="-17" y="-9" width="34" height="18" rx="7" fill="#fff"/><path d="M-9-9q6 9 11 1l1-1zM3 9q-1-8 7-6l3 5z" fill="#1e1b2e" stroke="none"/><path d="M15-13q-6-4-7-1M29-13q6-4 7-1" fill="#fff"/><rect x="14" y="-16" width="15" height="17" rx="6" fill="#fff"/><rect x="15" y="-5" width="13" height="7" rx="3.500" fill="#ffb3c7"/><path d="M18.500-10v.1M24.500-10v.1" stroke-width="3"/></g></svg>`;
QL.vida({
  id: 'vila', gr: 'berco', ic: '🏘️', n: 'População: 801',
  d: 'Eram 800 habitantes. Você nasceu, e trocaram a placa.',
  rg: 'A sua cidade cabe numa praça. A placa da entrada muda a cada ano, e tudo o que acontece com você vira notícia, geralmente outra.',
  nasce: () => { const c = B.pick(VILAS); return { city: c }; }, cid: x => x.city,
  nova: G => { G.ql.n = G.city; G.ql.p = 801; G.ql.ob = 0; B.log(`A placa na entrada dizia "${G.city}, 800 habitantes". O prefeito foi pessoalmente trocar o último zero. Trouxe a escada, a tinta e um bolo.`, 'big'); },
  ano: G => {
    const q = G.ql; const d = B.rand(-5, 6) + Math.round((q.ob || 0) * 0.9); q.p = Math.max(620, q.p + d); if (G.city !== q.n || G.country !== 'BR') { if (B.chance(0.3)) B.log(fp('longe', [`Chegou um envelope de ${q.n}. Dentro, a foto da placa: ${mil(q.p)} habitantes, e um "volta" escrito a lápis.`, `Ligaram de ${q.n} só para contar que não aconteceu nada. Durou quarenta minutos.`])); return; }
    if (G.me.age < 4) return;
    if (B.chance(0.5)) { const b = G.log[G.log.length - 1], it = (b ? b.items : []).filter(x => /\bbig\b|good|bad/.test(x.c || '')), y = it.map(x => BOATO.find(z => z[0].test(x.t))).find(Boolean); if (y) { B.log(fp('ondeb', ['Na venda, já corria ', 'Na fila do pão, contavam ', 'Antes de você chegar em casa, a rua de baixo já sabia ', 'No alto-falante da igreja, avisaram ']) + B.pick(y[1])); return; } }
    if (B.chance(0.42)) B.log(fp('vila', [`${d >= 0 ? 'Chegou gente nova' : 'Foi embora mais gente'}, e a placa mudou de novo: ${mil(q.p)}. O moço da tinta já é contratado.`, `Faltou luz em ${q.n}. A cidade toda foi para a praça reclamar e acabou ficando para o jantar.`, `Abriu um semáforo em ${q.n}. O único. As pessoas vão lá aos domingos ver mudar de cor.`, `Um carro de fora se perdeu e parou para pedir informação. Saiu quatro horas depois, com três potes de doce e um afilhado.`, `Na eleição de ${q.n}, deu empate. Decidiram no par ou ímpar, com juiz de fora.`, `A vaca da praça dormiu na porta do banco. O banco não abriu. Ninguém tocou no assunto com a vaca.`, `Em ${q.n}, o jornal saiu com a manchete "Tudo na mesma". Esgotou.`]));
  },
  cena: G => placa(G.ql.n, G.ql.p),
  itens: G => {
    const q = G.ql, ca = G.city === q.n && G.country === 'BR';
    if (!ca) return [{ note: `Você mora longe. A placa de ${B.esc(q.n)} está em ${mil(q.p)}. Contam você "de coração".` }];
    const L = OBRA.filter((x, i) => !((q.fe || 0) >> i & 1));
    return [{ h: 'Mãos à obra', r: `${q.ob || 0}/${OBRA.length}` }].concat(G.me.age < 8 ? [{ note: 'Aos 8 anos, a cidade já aceita a sua ajuda. Antes disso, só opinião.' }] : L.length ? L.slice(0, 4).map(x => ac({ icon: x[0], t: x[1], k: 'obra', dis: q.ua != null && G.me.age - q.ua < 3, s: q.ua != null && G.me.age - q.ua < 3 ? `A cidade ainda está comentando a última. Volte aos ${q.ua + 3} anos` : '', fx: () => { const i = OBRA.indexOf(x); q.ua = G.me.age; q.fe = (q.fe || 0) | (1 << i); q.ob = (q.ob || 0) + 1; q.p += B.rand(4, 11); B.karma(2); B.stat('hap', 7); if (q.ob === OBRA.length) { B.memory('Virou nome de rua em ' + q.n, '🪧'); return { t: `${x[2]} E, na segunda, a rua de cima amanheceu com placa nova: Rua ${B.name(G.me)}. É a que tem o buraco. Prometeram tapar.`, icon: '🪧', c: 'good big', confetti: true }; } return fala(x[2], x[0], 'good'); } })) : [{ icon: '🪧', t: `Rua ${B.name(G.me)}`, s: 'É a que tem o buraco', r: '✓' }]);
  },
  chama: G => `A placa diz ${mil(G.ql.p)}`, chip: G => `${mil(G.ql.p)} habitantes`,
  st: [
    { t: 'Virar nome de rua: 8 obras na cidade', ok: G => (G.ql.ob || 0) >= OBRA.length, pr: G => prog(G.ql.ob || 0, OBRA.length, `${G.ql.ob || 0} de ${OBRA.length}`) },
    { t: 'Ver a placa chegar a 1.000 habitantes', ok: G => (G.ql.p || 0) >= 1000, pr: G => prog(G.ql.p - 800, 200, `A placa diz ${mil(G.ql.p)}`) },
    { t: 'Fazer 70 anos morando na mesma cidade', ok: G => G.me.age >= 70 && G.city === G.ql.n, pr: G => (G.city === G.ql.n ? prog(G.me.age, 70, `Faltam ${B.anos(Math.max(0, 70 - G.me.age))}`) : [0, 'Você está morando fora']) }
  ]
});

// ======================================================================
// 18. TUDO EM DOBRO
// ======================================================================
QL.vida({
  id: 'dobro', gr: 'berco', ic: '✌️', n: 'Tudo acontece duas vezes',
  d: 'Tudo acontece duas vezes. Tudo acontece duas vezes.',
  rg: 'O que a vida perguntar este ano, ela pergunta de novo no ano que vem. A segunda vez é a sua chance de fazer diferente.',
  nova: G => { G.ql.f = 0; G.ql.v = 0; B.log('Você chorou. O médico anotou a hora. Você chorou de novo, igualzinho, e ele anotou outra vez.', 'big'); },
  pop: (G, def) => {
    const q = G.ql; if (!def.ev) return def;
    if (q.agora === def.ev) { q.agora = null; const ant = q.at; q.v = (q.v || 0) + 1; return Object.assign({}, def, { title: 'De novo: ' + (def.title || ''), text: `${def.text || ''}\n\nVocê já viveu isto. Da outra vez, a resposta foi "${ant}".`, choices: (def.choices || []).map(c => Object.assign({}, c, { sub: c.t === ant ? 'igual à outra vez' : c.sub, fx: function () { if (c.t !== ant) { q.f = (q.f || 0) + 1; B.stat('hap', 2); } return c.fx ? c.fx.apply(this, arguments) : null; } })) }); }
    if (q.pr || visiveis(def).length < 2 || G.me.age < 3) return def;
    const e = B.EVENTS.find(x => x.id === def.ev); if (!e || e.chain || /^s2?_/.test(e.id)) return def;
    return Object.assign({}, def, { choices: (def.choices || []).map(c => Object.assign({}, c, { fx: function () { q.pr = { e: def.ev, t: String(c.t).slice(0, 60), y: G.year + 1 }; return c.fx ? c.fx.apply(this, arguments) : null; } })) });
  },
  ano: G => {
    const q = G.ql;
    const b = B.kids().find(k => k.age === 0 && !k.ql2); if (b && !B.kids().some(k => k !== b && k.age === 0)) { const k = B.newNpc({ rel: 'filho', g: b.g, age: 0, last: b.last, bond: b.bond }); k.av = Object.assign({}, b.av); k.ql2 = b.ql2 = 1; if (b.otherParent) k.otherParent = b.otherParent; B.incFlag('kids'); q.gm = 1; B.log(`${n(b)} nasceu. E ${n(k)} nasceu também, com a mesma cara e o mesmo horário. Você nem estranhou. O médico estranhou duas vezes.`, 'good big'); B.memory('Vieram dois: ' + n(b) + ' e ' + n(k), '✌️', k.id); }
    if (q.pr && G.year >= q.pr.y && livre(G)) { const p = q.pr; q.pr = null; const e = B.EVENTS.find(x => x.id === p.e); let ok = false; try { ok = !!e && G.me.age <= (e.max ?? 130) && (!e.cond || e.cond(G)); if (ok && G._queue.length > 1) { const k = G._queue.findIndex(z => { const w = z.ev && B.EVENTS.find(y => y.id === z.ev); return w && !w.chain && !w.setup && w.once !== false; }); if (k >= 0) { delete G.evDone[G._queue[k].ev]; G._queue.splice(k, 1); } else ok = G._queue.length < 3; } } catch (er) { ok = false; } if (ok) { q.at = p.t; q.agora = p.e; let f = false; try { f = B.fireEvent(e, true); } catch (er) { f = false; } if (f === false) q.agora = null; return; } }
    if (G.me.age > 2 && B.chance(0.4)) B.log(fp('dobro', ['Caiu um raio no quintal. Dizem que não cai duas vezes no mesmo lugar. Caiu.', 'Você perdeu a chave, achou, comemorou, perdeu a chave e achou.', 'O carteiro entregou a mesma carta na segunda e na terça. Na terça, você já tinha a resposta pronta.', 'Você contou uma piada e ninguém riu. Contou de novo e riram.', 'Encontrou a mesma pessoa em dois elevadores diferentes. Vocês se cumprimentaram como na primeira vez.', 'Você fez aniversário, e o bolo sobrou. Fizeram a festa outra vez no domingo, com o que sobrou e com quem sobrou.', 'Escorregou na mesma casca. Desta vez, com elegância.', 'Ganhou na rifa da igreja um jogo de copos. Na outra rifa, o jogo de copos.']));
  },
  itens: G => { const q = G.ql, e = q.pr && B.EVENTS.find(x => x.id === q.pr.e); return [{ h: 'O que volta no ano que vem' }, q.pr ? { icon: '🔁', t: e && typeof e.title === 'string' ? e.title : 'Uma decisão deste ano', s: `Você respondeu "${q.pr.t}". Dá para pensar melhor` } : { icon: '🔁', t: 'Nada na fila', s: 'A próxima pergunta da vida entra aqui' }, { icon: '✌️', t: `${qt(q.v || 0, 'repetição vivida', 'repetições vividas')}`, s: `Em ${q.f || 0}, você fez diferente` }]; },
  chama: G => (G.ql.pr ? 'Uma decisão volta no ano que vem' : 'Nada para repetir, nada para repetir'),
  st: [
    { t: 'Fazer diferente 10 vezes na segunda chance', ok: G => (G.ql.f || 0) >= 10, pr: G => prog(G.ql.f || 0, 10, `${G.ql.f || 0} de 10`) },
    { t: 'Ter filhos em dobro', ok: G => !!G.ql.gm, pr: () => [0, 'Vêm sempre dois'] },
    { t: 'Chegar aos 88', ok: G => G.me.age >= 88, pr: G => prog(G.me.age, 88, `Faltam ${B.anos(Math.max(0, 88 - G.me.age))}`) }
  ]
});

// ======================================================================
// 19. O NONO
// ======================================================================
const LETRA = [['Adriano', 'Amélia'], ['Benedito', 'Berenice'], ['Celso', 'Celina'], ['Danilo', 'Dalva'], ['Edgar', 'Elisa'], ['Fábio', 'Fátima'], ['Gilberto', 'Graça'], ['Horácio', 'Heloísa']];
const FAVOR = [
  [p => `${n(p)} conhece alguém no cartório`, () => { B.stat('hap', 4); B.karma(1); return B.G.me.age < 14 ? 'Convenceu o porteiro da matinê de que você já tinha a idade. Vocês viram metade do filme de olho fechado.' : fp('nvA', ['O documento que demorava três meses saiu em vinte minutos, com carimbo e pão de queijo.', 'O nome estava errado em quatro certidões. Agora está certo em três, que é o máximo permitido.', 'A senha era 212, e chamaram você no 14. Ninguém reclamou, porque eram todos conhecidos.', 'Acharam a sua pasta atrás do armário, junto com o molho de chaves de 1998.']); }],
  [p => `${n(p)} conserta qualquer coisa`, () => { B.stat('hap', 5); B.money(B.price(300)); return B.G.me.age < 14 ? 'Consertou o seu carrinho com um clipe e uma tampinha. Ficou mais rápido que os novos.' : fp('nvB', ['Consertou a torneira, a televisão e, sem ninguém pedir, a relação com o vizinho.', 'Desmontou a geladeira, montou de novo e sobraram três parafusos. Gela melhor.', 'Trocou o chuveiro e deixou um bilhete: "não encosta no azul". Não tem nada azul.', 'O carro voltou andando e com uma buzina que toca samba. Você não pediu, mas ficou.']); }],
  [p => `${n(p)} cozinha para quarenta`, () => { B.stat('hap', 7); B.stat('hea', 2); return B.G.me.age < 14 ? 'Fez a sua lancheira por uma semana. O recreio inteiro quis trocar.' : fp('nvC', ['Chegou com três panelas e uma desculpa. A geladeira fechou com fita.', 'Fez arroz para nove, por hábito. Vocês eram dois. Chamaram a rua.', 'Trouxe a lasanha da sua mãe, com a travessa da sua mãe. A sua mãe ainda está procurando.', 'Cozinhou, serviu e ficou olhando você comer até o fim. É fiscalização.']); }],
  [p => `${n(p)} empresta sem perguntar`, G => { const v = B.price(G.me.age < 18 ? 80 : B.rand(8, 25) * 100); B.money(v); return fp('nvD', [`Colocou ${B.fmt(v)} na sua mão, fechou os seus dedos e mudou de assunto.`, `Transferiu ${B.fmt(v)} com a descrição "não me agradece". Você agradeceu. Levou bronca.`, `Os ${B.fmt(v)} apareceram dentro do seu casaco. Ninguém foi.`, `Emprestou ${B.fmt(v)} e, quando você quis pagar, tinha esquecido. Esqueceu com muita convicção.`]); }],
  [p => `${n(p)} explica matéria`, G => { B.stat('int', 4); if (G.edu) G.edu.grade = B.clamp((G.edu.grade || 60) + 5); return fp('nvE', ['Explicou com feijões. Você nunca mais esqueceu, e o feijão ficou para o jantar.', 'Explicou de novo, mais devagar, e depois cantando. Foi cantando que entrou.', 'Desenhou no azulejo do banheiro. A fila inteira aprendeu fração.', 'Disse que não sabia também, e vocês foram descobrir na mesma hora. Levou a noite e um pacote de bolacha.']); }],
  [p => `${n(p)} corta cabelo na cozinha`, () => { B.stat('look', 5); return fp('nvF', ['Ficou bom! Todo mundo ficou surpreso, principalmente quem cortou.', 'Um lado saiu mais curto. O outro foi igualando, igualando, e hoje você usa boné.', 'Usou a tigela da salada como molde. Lavaram a tigela depois. Quase com certeza.', 'Ficou igual ao da foto. A foto era de 1994, mas ficou igual.']); }],
  [p => `${n(p)} sabe escutar`, () => { B.stat('hap', 9); return B.G.me.age < 14 ? 'Você contou o pesadelo inteiro, com os efeitos sonoros. Ganhou um canto na cama de cima.' : fp('nvG', ['Vocês ficaram na calçada até as duas. Não resolveu nada. Você dormiu muito bem.', 'Ouviu tudo e disse uma frase só: "e se não for isso?". Você pensa nela até hoje.', 'Ouviu pelo telefone, lavando louça. Num momento, a água parou. Era a parte importante.', 'Não deu conselho. Fez café, sentou perto e desligou a televisão.']); }],
  [p => `${n(p)} é bom de briga`, () => { B.stat('hap', 5); B.karma(-1); return B.G.me.age < 14 ? 'Foi buscar você na escola e só ficou parado no portão. Devolveram a sua merendeira, com a merenda.' : fp('nvH', ['Só foi até lá e ficou em silêncio. A outra parte pediu desculpas para o portão.', 'Mandou uma mensagem de três palavras. O problema mudou de cidade.', 'Entrou na reunião, puxou a cadeira e perguntou: "e aí?". Resolveram na hora.', 'Levou os outros sete. Ninguém precisou descer do carro.']); }]
];
QL.vida({
  id: 'nove', gr: 'berco', ic: '👕', n: 'Nove irmãos, um banheiro',
  d: 'Do A ao H, seus pais não cansaram. Você é a letra I.',
  rg: 'Você é o caçula de nove, em ordem alfabética. A roupa já chega usada, a fila do banheiro tem senha, e cada irmão resolve uma coisa.',
  nasce: g => ({ cls: B.pick(['pobre', 'media', 'media']), first: x => B.pick(x === 'f' ? ['Iara', 'Ivone', 'Isadora', 'Ingrid', 'Inês'] : ['Ícaro', 'Igor', 'Ivan', 'Isaque', 'Inácio']) }),
  nova: G => {
    const m = B.npcs('mae')[0], p = B.npcs('pai')[0]; if (m) m.age = B.rand(39, 43); if (p) { p.age = B.rand(41, 48); p.away = false; if (p.bond < 45) p.bond = 66; }
    const av = B.npcs('avo'); av.forEach(x => { x.age = Math.max(x.age, 62); });
    const S = B.npcs('irmao').sort((a, b) => b.age - a.age); while (S.length < 8) S.push(B.newNpc({ rel: 'irmao', last: G.me.last, av: B.mixAv(m && m.av, p && p.av), bond: B.rand(50, 82) }));
    const ids = S.slice(0, 8); ids.forEach((x, i) => { x.age = 19 - i * 2 - B.rand(0, 1); if (i === 7) x.age = 3; x.first = LETRA[i][x.g === 'f' ? 1 : 0]; x.last = G.me.last; x.job = B.npcJob ? B.npcJob(x) : x.job; if (x.bond < 45) x.bond = 60; }); G.ql.ir = ids.map(x => x.id); G.ql.fv = 0;
    tiraLinha(G, /^Você tem .*irm(ão|ã|ãos|ãs) mais velh|sumiu pra "comprar cigarro"/);
    B.log(`Você tem oito irmãos: ${ids.map(n).slice(0, 7).join(', ')} e ${n(ids[7])}. Na maternidade, a enfermeira já chamou a sua mãe pelo apelido. No berço, tinha um bilhete: "este lugar era de ${n(ids[7])}".`, 'big');
  },
  ano: G => {
    const L = (G.ql.ir || []).map(id).filter(mor); if (!L.length || !livre(G) || G.me.age < 2) return;
    if (B.chance(0.5)) { const x = B.pick(L), y = B.pick(L.filter(z => z !== x)) || x, cr = G.me.age < 18; B.log(fp(cr ? 'nov' : 'nva', cr ? [`Você herdou a camiseta que foi de ${n(L[0])}, depois de ${n(L[1] || x)}, depois de todo mundo. Ela já sabe o caminho da escola.`, `A senha do banheiro era 9. É sempre 9.`, `Esqueceram você no mercado. Quem voltou para buscar foi ${n(x)}, que tinha sido esquecid${oa(x)} no sábado.`, `Foto de família: ninguém piscou. Aí contaram, e faltava ${n(x)}.`, `No jantar, quem pisca perde o frango. Você treinou olho aberto o ano inteiro.`, `${n(x)} e ${n(y)} pararam de se falar e usavam você de correio. Você cobrou por recado.`, `Sua mãe chamou oito nomes antes do seu. Está melhorando: era o seu mesmo.`]
      : [`O grupo dos irmãos ficou três dias discutindo o dia do almoço. O almoço foi no terceiro dia, durante a discussão.`, `${n(x)} fez uma festa "só para a família". Alugou um ginásio.`, `Você achou a camiseta dos nove no fundo do armário. Cabe num neto de ${n(x)}.`, `${n(x)} e ${n(y)} venderam o mesmo carro para a mesma pessoa. Um para o outro.`, `Os nove no velório de um vizinho. O vizinho ficou parecendo muito querido.`, `${n(x)} ligou para saber se estava tudo bem. Em seguida, ligaram os outros, para saber o que ${n(x)} queria.`])); }
  },
  itens: G => {
    const q = G.ql, L = (q.ir || []).map(id).filter(Boolean), viv = L.filter(mor), feitos = L.filter((x, i) => (q.fv || 0) >> i & 1).length;
    return [{ h: 'Pedir um favor', r: `${feitos} de 8 já ajudaram` }].concat(G.me.age < 4 ? [{ note: 'Por enquanto, o favor é seu: ficar quieto na foto.' }] : L.map((x, i) => (mor(x) ? ac({ av: x, t: FAVOR[i][0](x).replace('é bom de', B.gp(x, 'é bom de', 'é boa de')), s: `${B.anos(x.age)} · afinidade ${Math.round(x.bond)}%`, r: (q.fv || 0) >> i & 1 ? '✓' : '', k: 'fav', cheio: 'Um favor por ano. São nove, e tem fila', fx: () => { q.fv = (q.fv || 0) | (1 << i); B.bond(x, 5); return fala(`${n(x)} ajudou. ${FAVOR[i][1](G).replace('ficou parado', 'ficou parad' + oa(x))}`, '👕', 'good', { nolog: true }); } }) : { av: x, t: n(x), s: `Viveu ${B.anos(x.deathAge || x.age)}` })),
      [{ h: 'Os nove na mesma mesa' }, q.alm ? { icon: '🍝', t: 'O almoço dos nove', s: `Aconteceu aos ${B.anos(q.alm)}`, r: '✓' } : ac({ icon: '🍝', t: 'Marcar o almoço dos nove', s: G.me.age < 35 ? 'Depois dos 35, quando já ninguém consegue combinar' : `${viv.length + 1} à mesa · ${R(1800)}`, dis: G.me.age < 35 || viv.length < 4, fx: () => { if (!B.pay(B.price(1800))) return fala('Só de macarrão são seis quilos. Este ano não deu.', '🍝'); q.alm = G.me.age; viv.forEach(x => B.bond(x, 14)); B.stat('hap', 16); B.memory('Reuniu os irmãos todos na mesma mesa', '🍝'); return { t: `Vieram ${viv.length === 8 ? 'os oito' : viv.length}. ${n(viv[0])} sentou na cabeceira sem perguntar, ${n(viv[viv.length - 1])} reclamou do lugar, e alguém gritou "senha 9" quando você foi ao banheiro.`, icon: '🍝', c: 'good big', confetti: true }; } })]);
  },
  chama: G => { const c = (G.ql.ir || []).map(id).filter(mor).length; return `${c} irmãos e uma fila`; },
  st: [
    { t: 'Pedir pelo menos um favor a cada um dos oito', ok: G => { const L = (G.ql.ir || []).map(id); return L.length === 8 && L.every((x, i) => (G.ql.fv || 0) >> i & 1); }, pr: G => { const c = (G.ql.ir || []).filter((x, i) => (G.ql.fv || 0) >> i & 1).length; return prog(c, 8, `${c} de 8`); } },
    { t: 'Marcar o almoço dos nove depois dos 35', ok: G => !!G.ql.alm, pr: G => prog(G.me.age, 35, G.me.age < 35 ? 'Ainda é cedo' : 'Já dá para marcar') },
    { t: 'Fazer 60 anos com todos os irmãos vivos gostando de você (afinidade 60)', ok: G => { const L = (G.ql.ir || []).map(id).filter(mor); return G.me.age >= 60 && L.length >= 3 && L.every(x => x.bond >= 60); }, pr: G => { const L = (G.ql.ir || []).map(id).filter(mor), c = L.filter(x => x.bond >= 60).length; return prog(c, L.length || 1, `${c} de ${L.length} com afinidade 60`); } }
  ]
});

// ======================================================================
// 20. A COROA (o começo que o jogo já tinha, agora com estrelas)
// ======================================================================
QL.vida({
  id: 'realeza', gr: 'berco', ic: '👑', n: 'Nascer na realeza', modo: 'royal',
  d: 'Palácio, protocolo e uma coroa de três quilos esperando a sua cabeça.',
  rg: 'Você nasce na família real do Reino da Bobônia: sucessão, tabloides e decretos absurdos. Tudo fica na tela da Coroa.',
  nasce: () => ({ last: B.lastName('BR') }), cid: () => 'Palácio Real',
  itens: G => (G.royal && B.sys.royal && B.sys.royal.view ? [{ icon: '👑', t: 'Abrir a tela da Coroa', s: `Popularidade ${Math.round(G.royal.pop || 0)}%`, go: true, fn: () => UI().push(B.sys.royal.view) }] : [{ note: 'A coroa ficou para trás.' }]),
  chama: G => (G.royal ? `Popularidade ${Math.round(G.royal.pop || 0)}%` : ''),
  st: [
    { t: 'Ser coroad@', ok: G => !!(G.flags.ry_crowned || (G.royal && G.royal.crowned != null)), pr: () => [0.2, 'O trono está ocupado. Por enquanto'] },
    { t: 'Reinar por 20 anos', ok: G => !!(G.royal && (G.royal.reign || 0) >= 20), pr: G => prog((G.royal && G.royal.reign) || 0, 20, `${B.anos((G.royal && G.royal.reign) || 0)} de reinado`) },
    { t: 'Fazer 60 anos com popularidade acima de 75', ok: G => G.me.age >= 60 && !!G.royal && G.royal.pop >= 75, pr: G => prog((G.royal && G.royal.pop) || 0, 75, `Popularidade ${Math.round((G.royal && G.royal.pop) || 0)}%`) }
  ]
});

// ======================================================================
// 21. O PAÍS DO PÃO DE QUEIJO (vida sem dinheiro)
// ======================================================================
const PAO = 5; // um pão de queijo vale cinco reais de hoje
const pdq = () => QL.e('semgrana') && !QL.vivendo;
const fmt0 = B.fmt;
const emPao = v => { if (v > 0 && v < 2.5 * ((B.G && B.G.cpi) || 1)) return 'meio pão'; const k = Math.round(v / (PAO * ((B.G && B.G.cpi) || 1))), a = Math.abs(k); return (k < 0 ? '-' : '') + (a >= 1e6 ? (a / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + ' mi de' : a.toLocaleString('pt-BR')) + (a === 1 ? ' pão' : ' pães'); };
B.fmt = function (v) { return pdq() ? emPao(v || 0) : fmt0.apply(this, arguments); };
const semReal = t => (typeof t === 'string' ? t.replace(/R\$\s?(\d[\d.]*)(,\d+)?( mil| mi(?:lhões|lhão)?| bi)?/g, (m, a, b, c) => { let v = +a.replace(/\./g, ''); if (b && c) v = +(a.replace(/\./g, '') + '.' + b.slice(1)); if (c) v *= /mil$/.test(c) ? 1e3 : /mi/.test(c) ? 1e6 : 1e9; return emPao(v); }) : t);
const log0 = B.log; B.log = function (t, c, dica) { return pdq() ? log0.call(this, semReal(t), c, dica) : log0.apply(this, arguments); };
const TROCA_P = [['💇', 'Corte de cabelo', 60, [() => { B.stat('look', 3); return 'O barbeiro cobrou doze pães e comeu dois durante o corte. A franja ficou com farelo.'; }, () => { B.stat('look', 3); return 'Você pagou adiantado, e o barbeiro caprichou. Quem paga com pão velho sai com franja torta.'; }, () => { B.stat('look', 2); return 'No espelho do salão tem um aviso: "não aceitamos broa".'; }]], ['🎸', 'Aula de violão', 120, [() => { B.skill('violao', 6); return 'O professor aceita pão de queijo, mas só do dia. Você toca melhor quando ele está alimentado.'; }, () => { B.skill('violao', 6); return 'Dedo engordurado escorrega bem na corda. O professor chama de técnica mineira.'; }, () => { B.skill('violao', 7); return 'Você aprendeu uma música inteira. A letra fala de saudade e de forno.'; }]], ['🩺', 'Consulta com a doutora', 300, [() => { B.stat('hea', 5); return 'A doutora receitou menos pão de queijo. Depois pegou o pagamento e pôs no forno.'; }, () => { B.stat('hea', 5); return 'O exame deu colesterol alto e poupança baixa. A doutora disse que é o mesmo número.'; }, () => { B.stat('hea', 4); return 'Ela auscultou, pesou, fez cara de paisagem e pediu um retorno e uma dúzia dos quentinhos.'; }]], ['🎬', 'Sessão de cinema', 80, [() => { B.stat('hap', 6); return 'Na bilheteria, ninguém separa ingresso de lanche. A sala inteira cheira a polvilho.'; }, () => { B.stat('hap', 6); return 'O filme era de assalto a banco. Os ladrões fugiram de bicicleta, mastigando a prova.'; }, () => { B.stat('hap', 7); return 'Você comeu o troco antes do trailer.'; }]], ['💌', 'Pedir perdão com uma cesta', 200, [() => { const p = B.npcs(['mae', 'pai', 'irmao', 'conjuge', 'namorado', 'amigo', 'melhoramigo', 'filho']).sort((a, b) => a.bond - b.bond)[0]; if (p) B.bond(p, 12); return p ? `${n(p)} abriu a cesta, provou um, provou outro e disse que nem lembrava mais da briga. Lembrava.` : 'Você mandou a cesta para você. Também aceita.'; }]], ['🧹', 'Faxina completa', 250, [() => { B.stat('hap', 4); return 'Pagou em pão, e a faxina incluiu os farelos do pagamento.'; }, () => { B.stat('hap', 4); return 'Acharam atrás do sofá uma pequena fortuna de 2019. Dura feito pedra.'; }]]];
QL.vida({
  id: 'semgrana', gr: 'regra', ic: '🧀', n: 'O país do pão de queijo',
  d: 'O dinheiro acabou. Agora tudo se paga em pão de queijo, e pão fica velho.',
  rg: 'O mundo aboliu o dinheiro. Salário, aluguel e boleto são em pães de queijo. O que ficar parado endurece: um quinto da poupança por ano.',
  nova: G => { G.ql.tr = 0; G.ql.dv = 0; trocaLinha(G, /R\$/, semReal); B.log('Você nasceu no ano em que o país trocou o dinheiro por pão de queijo. A maternidade custou duas mil e quatrocentas unidades. Saiu quentinha, a conta e você.', 'big'); },
  pop: (G, def) => { const f = c => Object.assign({}, c, { t: semReal(c.t), sub: semReal(c.sub) }); return Object.assign({}, def, { text: semReal(def.text), title: semReal(def.title), choices: (def.choices || []).map(f) }); },
  ano: G => {
    const q = G.ql, lim = B.price(4000 + (q.fz || 0) * 60000); if (G.money > lim) { const v = Math.round((G.money - lim) * 0.2); G.money -= v; q.vl = (q.vl || 0) + v; if (B.chance(0.4)) B.log(fp('velho', [`${B.fmt(v)} endureceram no armário. Um deles virou peso de porta.`, `Você perdeu ${B.fmt(v)} para o tempo. O tempo mastiga devagar.`, `A poupança amanheceu com ${B.fmt(v)} duros. O gerente sugeriu sopa.`]), 'bad'); }
    else if (B.chance(0.42)) B.log(fp('pdq', ['O jornal abriu com a cotação do polvilho. O país inteiro parou de mastigar para ouvir.', 'Um assalto na padaria central. Levaram duzentos milhões, ainda mornos. A polícia seguiu os farelos.', 'O presidente prometeu um pão recheado por família. Discutiu-se o recheio por dois mandatos.', 'Você achou um pão no bolso de um casaco antigo. Já não valia nada, mas deu saudade.', 'Um banqueiro foi preso com quarenta mil pães na cueca. Disseram que o depoimento foi crocante.', 'Os pombos da praça agora são a classe média.', 'Na escola, ensinam a economizar: "come metade, guarda metade". Ninguém nunca guardou.'.replace('Na escola, ensinam', G.me.age < 18 ? 'Na escola, ensinam' : 'Na escola das crianças, ensinam')]));
  },
  itens: G => { const q = G.ql; return [{ h: 'A despensa', r: B.fmt(G.money) }, { icon: '🥶', t: `Freezers: ${q.fz || 0}`, s: `Protegem ${R(4000 + (q.fz || 0) * 60000)}. O resto endurece 20% ao ano` }].concat(G.me.age >= 16 ? [ac({ icon: '🧊', t: 'Comprar um freezer', custo: 4500, k: 'fz', fx: () => { q.fz = (q.fz || 0) + 1; return fala(fp('frz', ['Coube na cozinha, se ninguém precisar da cozinha. A poupança agora é a dezoito graus negativos.', 'Este foi para a sala. As visitas elogiam o design.', 'O técnico perguntou quantas pessoas moram aí. Você disse que é investimento.', 'A conta de luz subiu. O gerente chama de taxa de administração.', 'Você etiquetou por ano de emissão. Os de 2031 são uma safra ótima.', 'O freezer novo zumbe no mesmo tom do antigo. À noite, a sua fortuna faz coral.']), '🧊', 'good', { nolog: true }); } })] : [], [{ h: 'Trocar por alguma coisa boa', r: `${qt(q.tr || 0, 'troca', 'trocas')}` }], TROCA_P.map((x, i) => ac({ icon: x[0], t: x[1], custo: x[2], k: 'trp', max: 3, dis: G.me.age < 12, cheio: 'Chega de trocas por este ano', fx: () => { q.tr++; return fala(gx(x[3][fp('trp' + i, x[3].map((f, j) => j))]()), x[0], 'good', { nolog: true }); } })), [ac({ icon: '🧺', t: 'Distribuir pães na praça', s: 'Antes que endureçam', custo: 1500, k: 'dar', dis: G.me.age < 12, fx: () => { q.dv++; B.karma(4); B.stat('hap', 8); B.friends().slice(0, 3).forEach(p => B.bond(p, 3)); return fala(fp('dar', ['Trezentos pães quentes na praça. Por quarenta minutos, a cidade ficou rica do mesmo jeito.', 'Um senhor guardou dois "para depois". Você ficou até ele comer os dois.', 'As crianças inventaram uma bolsa de valores. Quebrou às quatro da tarde, com todo mundo satisfeito.', 'Um pombo entrou na fila. Ninguém teve coragem de tirar.', 'Uma senhora pegou um, deu metade para a amiga, e a amiga deu metade para o neto. A economia girou.', 'Sobrou um pão. Ficou no meio da praça, e ninguém quis ser rico sozinho.', 'O moço do banco passou, viu tudo sendo dado e teve de sentar um pouco.']), '🧺', 'good', { nolog: true }); } })]); },
  chama: G => `Na despensa: ${B.fmt(G.money)}`,
  herda: () => B.log('O governo voltou a imprimir dinheiro. Os pães da família viraram reais, cinco por unidade, e sobrou um cheiro bom no extrato.', 'big'),
  st: [
    { t: 'Fazer 40 trocas', ok: G => (G.ql.tr || 0) >= 40, pr: G => prog(G.ql.tr || 0, 40, `${G.ql.tr || 0} de 40`) },
    { t: 'Comprar uma casa com pão de queijo', ok: G => G.assets.some(a => a.kind === 'casa'), pr: () => [0.1, 'O corretor já come o sinal'] },
    { t: 'Encher a praça 15 vezes', ok: G => (G.ql.dv || 0) >= 15, pr: G => prog(G.ql.dv || 0, 15, `${G.ql.dv || 0} de 15`) }
  ]
});

// ======================================================================
// 22. SÓ A VERDADE
// ======================================================================
const LOROTA = /ment[ie]|fing[ie]|disfar|invent(ar|e) |esconder|negar|enrol|culpar|omitir|dizer que (está|foi|era|não foi|adorou|amou)|elogiar mesmo|sorrir amarelo|jurar que|desconversar|dar uma desculpa|colar/i;
// [ganho de afinidade, texto]: a primeira lista é de criança, a segunda, de gente grande
const VERD = [
  ['conjuge', '💑', p => [], p => [[8, `"Você me perguntou se eu gosto da sua lasanha. Eu gosto de você. A lasanha eu respeito." ${n(p)} riu até perder o ar.`], [-7, `"Eu vi a surpresa em cima do armário." ${n(p)} ficou olhando para o armário por um tempo.`], [9, `Você disse que tem medo de que ${ele(p)} canse de você. ${n(p)} desligou a televisão e sentou do seu lado.`], [7, `"Você ronca." "Eu sei." "Eu gosto." ${n(p)} não esperava pela terceira parte.`], [-6, `${n(p)} perguntou no que você estava pensando. Era num ex e numa pizza, nessa ordem.`], [9, `"Eu não lembro o que você estava vestindo quando a gente se conheceu. Lembro que eu queria que você ficasse." ${n(p)} foi buscar um lenço.`], [6, `"Fui eu quem encolheu o seu casaco. Em março." ${n(p)} disse que procurava aquele casaco desde março.`]]],
  ['mae', '👩', p => [[6, `"Eu escondi o brócolis no vaso." ${n(p)} olhou para o vaso. Ele estava crescendo muito bem.`], [-4, `Você contou para a visita que a sua mãe tinha dito "de novo, não" quando a campainha tocou.`], [7, `"Mãe, eu não estava dormindo. Eu só queria que você me carregasse." ${n(p)} passou a carregar mesmo sabendo.`], [5, 'Você disse que a febre era de mentira. Já estava no carro, a caminho do hospital. Voltaram pela sorveteria.']], p => [[7, '"Eu nunca comi a sua marmita de terça. Dava para o porteiro." Sua mãe já sabia. O porteiro agradeceu a ela.'], [-6, 'Sua mãe perguntou se o cabelo novo tinha ficado bom. Você só tem uma resposta para cada pergunta.'], [8, 'Você contou, décadas depois, quem quebrou o vaso. Sua mãe respondeu: "eu sei. O vaso era feio".'], [9, '"Eu ligo pouco porque, quando desligo, dá saudade." Do outro lado, ficou um silêncio bom.'], [6, 'Você disse que o bolo dela sempre solou. Ela disse que a sua opinião também. Comeram o bolo.'], [-5, '"Sim, foi o outro filho que me contou." Agora são dois filhos de castigo, já adultos.']]],
  ['chefe', '👔', p => [], p => [[-9, `"Como foi o fim de semana?" "Melhor que isto." ${n(p)} anotou alguma coisa.`], [10, `"O projeto vai atrasar, e a culpa é do projeto." ${n(p)} ficou em silêncio e depois disse: "finalmente alguém".`], [6, `${n(p)} pediu a sua opinião sobre a apresentação. Você deu. Eram quarenta slides. Agora são três.`], [-7, `${n(p)} contou uma piada na reunião. Você foi a única pessoa que não riu, e perguntaram o motivo.`], [8, `Na avaliação, no campo "defeitos", você escreveu quatro páginas. ${n(p)} disse que foi o documento mais bem feito do ano.`], [5, `"Por que você quer trabalhar aqui?" "Aluguel." ${n(p)} assinou embaixo.`]]],
  ['amigo', '🍺', p => [[6, `"Eu perdi o seu carrinho e achei outro igual." ${n(p)} disse que já tinha percebido e que esse corria mais.`], [-5, `${n(p)} perguntou se tinha sido uma boa finta. Não tinha.`], [7, `"Você é meu segundo melhor amigo." ${n(p)} pensou bastante e disse que segundo era um lugar ótimo.`.replace('meu segundo melhor amigo', B.gp(p, 'meu segundo melhor amigo', 'minha segunda melhor amiga'))], [6, 'Você contou o segredo do clube na primeira pergunta. Mudaram a senha. Contaram para você. Mudaram a senha.']], p => [[8, `"O seu bar vai falir." ${n(p)} não abriu o bar. Todo mês, paga uma cerveja para você no bar dos outros.`], [-8, '"Quem foi que falou mal do meu cabelo?" Você levantou a mão.'], [9, `Você disse para ${n(p)} que sente falta de quando vocês eram menos ocupados. Marcaram para quinta. Foram mesmo.`], [6, `"Não vou ao seu show." ${n(p)} agradeceu. Todos os outros tinham dito "vou tentar".`], [-6, `${n(p)} mostrou o bebê e perguntou com quem parecia. Você respondeu.`], [7, `"Eu tenho inveja da sua casa, da sua calma e do seu cachorro." ${n(p)} emprestou o cachorro.`]]],
  ['irmao', '🧦', p => [[6, `"Fui eu quem comeu o seu ovo de Páscoa." ${n(p)} chorou, contou para a mãe, e dividiram o que sobrou do seu.`], [-5, `${n(p)} fez um desenho do cachorro. Você perguntou se era um mapa.`], [6, `"Eu ligo o ventilador na sua direção de propósito." ${n(p)} ficou uma semana achando que era ódio. Era carinho.`]], p => [[7, `"Fui eu quem comeu o seu ovo de Páscoa." ${n(p)} esperou por essa frase a vida inteira. Pediu para repetir, gravando.`], [-6, `${n(p)} pediu a sua opinião sincera sobre a música que compôs. Não devia ter usado a palavra "sincera".`], [8, `"Eu sempre achei que preferiam você." ${n(p)} riu alto: achava a mesma coisa, ao contrário.`], [-5, `Você contou no almoço quanto ${n(p)} pagou no carro. O almoço acabou cedo.`]]]
];
const RELV = { conjuge: ['conjuge', 'namorado', 'noivo'], mae: ['mae'], chefe: ['chefe'], amigo: ['melhoramigo', 'amigo'], irmao: ['irmao'] };
const verdadeira = (G, x) => { const p = B.npcs(RELV[x[0]]).filter(z => !z.away && z.age >= 5)[0]; if (!p) return null; const cr = G.me.age < 15, T = x[cr ? 2 : 3](p); if (!T.length) return null; const i = fp('vd_' + x[0] + (cr ? 'c' : ''), T.map((t, j) => j)), [d, t] = T[i]; B.bond(p, d); if (x[0] === 'chefe' && G.job) G.job.perf = B.clamp((G.job.perf || 50) + d); G.ql.v = (G.ql.v || 0) + 1; B.stat('hap', d > 0 ? 3 : -1); return { t, d, p }; };
QL.vida({
  id: 'verdade', gr: 'regra', ic: '🤐', n: 'Só a verdade',
  d: 'Você não consegue mentir. Nem no elevador.',
  rg: 'Mentira não sai. Se você escolher uma na hora do aperto, a boca faz outra coisa. Pelo menos ninguém nunca vai ficar em dúvida.',
  nova: G => { G.ql.v = 0; G.ql.t = 0; B.log('A enfermeira disse que você era o bebê mais bonito do berçário. Você olhou em volta e chorou. Ninguém nunca tinha discordado com tanta clareza.', 'big'); },
  pop: (G, def) => {
    const L = visiveis(def); if (L.length < 2 || G.me.age < 4) return def; const ment = L.filter(c => LOROTA.test(c.t)), hon = L.filter(c => !LOROTA.test(c.t) && !RISCO.test(c.t)); if (!ment.length || !hon.length) return def;
    return Object.assign({}, def, { choices: (def.choices || []).map(c => (ment.includes(c) ? Object.assign({}, c, { sub: 'vai sair outra coisa', fx: async () => { const q = G.ql; q.v++; q.t = (q.t || 0) + 1; const h = B.pick(hon), pre = fp('boca', ['Você abriu a boca para mentir e saiu a verdade, inteira, com detalhes. ', 'A mentira estava pronta. A sua boca não quis saber. ', 'Você ensaiou no espelho. O espelho acreditou, a sua língua não. ', 'No meio da frase, a mentira tropeçou e caiu a verdade. ']); let r = h.fx ? h.fx() : null; if (r && r.then) r = await r; const y = typeof r === 'string' ? { t: r } : r || { t: '' }; return Object.assign({}, y, { t: pre + (y.t || `Acabou sendo "${minusc(h.t)}".`) }); } }) : c)) });
  },
  ano: G => { if (G.me.age < 5 || !livre(G)) return; if (B.chance(0.5)) { const L = B.shuffle(VERD); for (const x of L) { const r = verdadeira(G, x); if (r) { B.log(r.t, r.d > 0 ? 'good' : 'bad'); return; } } } else if (B.chance(0.3)) { G.ql.v++; B.log(fp('vsol', ['Num elevador lotado, alguém perguntou "quem foi?". Foi você. Você disse.', 'O médico perguntou se você faz exercício. Você riu primeiro, depois respondeu.', 'No formulário, no campo "observações", você observou.', 'O garçom perguntou se estava tudo bem com o prato. Vocês conversaram por vinte minutos. O cardápio mudou.', 'O vendedor perguntou se podia ajudar. Você disse que só entrou por causa do ar-condicionado. Ele puxou uma cadeira.', 'Leram os termos de uso em voz alta e perguntaram se você leu. Foi a primeira pessoa do país a dizer não.'])); } },
  itens: G => [{ h: 'Dizer na cara', r: `${B.used('ql_cara')}/2 este ano` }].concat(G.me.age < 5 ? [{ note: 'Você ainda está juntando palavras. Quando sair, vai sair de uma vez.' }] : VERD.map(x => { const p = B.npcs(RELV[x[0]]).filter(z => !z.away && z.age >= 5)[0]; return p && x[G.me.age < 15 ? 2 : 3](p).length ? ac({ av: p, t: `Ser sincer${o()} com ${n(p)}`, s: `${B.relName(p)} · afinidade ${Math.round(p.bond)}%`, k: 'cara', max: 2, cheio: 'Duas por ano. O povo precisa se recuperar', fx: () => { const r = verdadeira(G, x); return r ? fala(r.t, x[1], r.d > 0 ? 'good' : 'bad', { nolog: true }) : null; } }) : null; }), [{ icon: '🗣️', t: `${qt(G.ql.v || 0, 'verdade dita', 'verdades ditas')}`, s: `${G.ql.t || 0} eram para ser mentira` }]),
  chama: G => `${qt(G.ql.v || 0, 'verdade dita', 'verdades ditas')}`,
  herda: () => B.log('Você nasceu com a língua mais flexível da família. A primeira mentira foi dizer que o bolo estava bom. Todo mundo chorou de alívio.', 'big'),
  st: [
    { t: 'Dizer 60 verdades', ok: G => (G.ql.v || 0) >= 60, pr: G => prog(G.ql.v || 0, 60, `${G.ql.v || 0} de 60`) },
    { t: 'Chegar aos 50 com 3 pessoas que gostam de você assim mesmo (afinidade 85)', ok: G => G.me.age >= 50 && B.npcs().filter(p => p.rel !== 'pet' && p.bond >= 85).length >= 3, pr: G => { const c = B.npcs().filter(p => p.rel !== 'pet' && p.bond >= 85).length; return prog(Math.min(c / 3, G.me.age / 50), 1, `${c} de 3, aos ${B.anos(G.me.age)}`); } },
    { t: 'Casar e chegar às bodas de prata sem uma mentira', ok: G => { const s = B.spouse(); return !!(s && s.married != null && G.me.age - s.married >= 25); }, pr: G => { const s = B.spouse(); return s && s.married != null ? prog(G.me.age - s.married, 25, B.anos(G.me.age - s.married)) : [0, 'Procura-se alguém que aguente']; } }
  ]
});

// ======================================================================
// 23. VOCÊ SÓ DIZ SIM
// ======================================================================
const NAO = /^(não|nao|nunca|nem|jamais)\b|recus|nem pensar|deixar? (pra|para) lá|ignorar|cancelar|agora não|sair de fininho|ficar em casa|fugir|dispensar|declinar|passar a vez|melhor não|hoje não|negar|desistir|ficar de fora|prefer(ir|e) não|deixar quieto|mudar de assunto|continuar? solteir/i;
const PEDE = [['🧾', 'Virar tesoureir@ do prédio', () => { B.stat('int', 2); B.stat('hap', 1); return 'O caixa do prédio tem R$ 112 e uma dívida com o jardineiro. Você disse sim para os dois lados.'; }], ['🐕', 'Cuidar de sete cachorros num feriado', () => { B.stat('hap', 7); B.stat('hea', 1); return 'Sete cachorros, seis coleiras, quatro dias. No fim, você atendia pelo nome de um deles.'; }], ['🥁', 'Tocar surdo no bloco do bairro', () => { B.skill('bateria', 5); B.stat('hap', 6); return 'Você nunca tocou. O bloco também não. Ficou lindo.'; }], ['💒', 'Ser {padrinho|madrinha} de um casal que você conheceu na fila', () => { B.money(-B.price(600)); B.stat('hap', 6); B.karma(2); return 'Você chorou na cerimônia de duas pessoas que conhecia havia nove dias. O discurso foi curto e verdadeiro: "parecem legais".'; }], ['📦', 'Ajudar numa mudança de quarto andar sem elevador', () => { B.stat('hea', 1); B.karma(3); return 'Era um piano. Ninguém tinha dito que era um piano.'; }], ['🎤', 'Cantar no casamento da prima', () => { B.skill('canto', 5); B.fame(1); B.stat('hap', 4); return 'Pediram uma. Você cantou onze, porque ficavam pedindo.'; }], ['🧘', 'Fazer aula experimental de tudo', () => { B.stat('hea', 4); return 'Ioga, esgrima, hidroginástica e cerâmica. Você saiu alongad@ e com um vaso.'; }], ['🛶', 'Atravessar o rio num barco de garrafa', () => { B.stat('hap', 9); return 'Faltaram duas garrafas. Os três últimos metros foram a nado, com aplauso da outra margem.'; }], ['🗳️', 'Presidir a associação dos moradores', () => { B.karma(3); B.stat('int', 1); return 'Eleição unânime: ninguém mais disse sim. A pauta do primeiro mês é o cachorro do 32.'; }], ['🍛', 'Provar a pimenta da tia de alguém', () => { B.stat('hap', 3); B.stat('hea', -1); return 'Você disse sim, depois disse outras coisas, e só voltou a falar na quarta.'; }], ['🪴', 'Adotar as plantas do vizinho que viajou', () => { B.stat('hap', 4); B.karma(1); return 'Trinta e dois vasos. O vizinho não voltou. As plantas não perguntam.'; }], ['🎭', 'Substituir o ator que faltou', () => { B.skill('atuacao', 6); B.stat('hap', 6); return 'Era o papel de uma porta. Você abriu na hora certa e foi aplaudid@.'; }],
  ['🎅', 'Ser o Papai Noel da firma', () => { B.stat('hap', 5); B.karma(1); return 'A barba caiu na terceira criança. Ela pôs de volta e disse que não ia contar para ninguém.'; }], ['📸', 'Posar para a aula de pintura', () => { B.stat('look', 1); B.stat('hap', 3); return 'Quatro horas segurando um abacaxi. Onze retratos seus, e o abacaxi saiu melhor em nove.'; }], ['🧶', 'Entrar para o clube de tricô', () => { B.stat('hap', 4); return 'Você fez um cachecol de quatro metros porque não sabia terminar. Hoje ele é de duas pessoas e um poste.'; }], ['🛗', 'Experimentar o elevador recém-consertado', () => { B.stat('hea', -1); B.stat('hap', 3); return 'Funcionou. Só que para os lados. O técnico anotou tudo, encantado.'; }],
  ['🎣', 'Pescar às quatro da manhã', () => { B.stat('hap', 5); return 'Nenhum peixe, uma garrafa térmica e o nascer do sol. Você disse sim para o próximo sábado.'; }], ['🧑‍⚖️', 'Ser jurad@ do concurso de fantasia para cachorro', () => { B.stat('hap', 6); return 'Deu empate entre vinte e três. Você não conseguiu dizer não para nenhum.'; }], ['🥋', 'Lutar com a turma infantil porque faltava um', () => { B.stat('hea', 2); B.stat('hap', 3); return 'Você perdeu para uma faixa amarela de sete anos. Ela foi muito respeitosa.'; }], ['📚', 'Ler o romance de um conhecido', () => { B.stat('int', 3); B.karma(1); return 'Mil e cem páginas. O vilão tem o seu nome, a sua altura e a sua dificuldade de recusar.'; }], ['🚲', 'Empurrar um carro até o posto', () => { B.stat('hea', 1); B.karma(2); return 'Eram duas quadras. Depois eram quatro. No fim, o carro pegou, foi embora buzinando e levou a sua blusa.'; }]];
QL.vida({
  id: 'sim', gr: 'regra', ic: '👍', n: 'Só sei dizer sim',
  d: 'Convite, favor, rifa, surdo do bloco: a resposta é sim.',
  rg: 'Você não consegue recusar. As opções de dizer não somem das perguntas da vida. Você nasceu com um único NÃO e pode usar quando quiser.',
  nova: G => { G.ql.s = [0, 0, 0]; G.ql.q = 0; G.ql.nn = 1; B.log('Perguntaram se podiam pegar você no colo. Pegaram: a mãe, o pai, a enfermeira, o moço do oxigênio e um senhor que estava ali por outro motivo.', 'big'); },
  pop: (G, def) => {
    const L = visiveis(def); if (L.length < 2 || G.me.age < 3) return def; const q = G.ql, ruim = L.filter(c => NAO.test(String(c.t).trim())); if (!ruim.length) return def; let fica = L.filter(c => !ruim.includes(c)); if (!fica.length) fica = [L[0]];
    const out = fica.map(c => Object.assign({}, c, { fx: function () { q.q = (q.q || 0) + 1; return c.fx ? c.fx.apply(this, arguments) : null; } }));
    if (q.nn) { const r = ruim[0]; out.push({ t: '🚫 Usar o seu único NÃO', sub: minusc(String(r.t)), fx: async () => { q.nn = 0; q.un = G.me.age; B.stat('hap', 10); B.memory('Disse não, pela única vez na vida', '🚫'); let x = r.fx ? r.fx() : null; if (x && x.then) x = await x; const y = typeof x === 'string' ? { t: x } : x || { t: '' }; return Object.assign({}, y, { t: `"Não." A palavra saiu inteira, redonda, com eco. As pessoas se viraram para ver quem era. ${y.t || ''}`.trim(), c: 'big' }); } }); }
    return Object.assign({}, def, { choices: out });
  },
  ano: G => { if (G.me.age < 6 || !livre(G) || !B.chance(0.5)) return; const q = G.ql, x = PEDE[fp('pede', PEDE.map((p, i) => i))]; if (G.me.age < 16) { q.q++; B.stat('hap', 2); B.log(fp('simc', ['Pediram para você ser o goleiro. De novo. Para sempre.', 'Você emprestou o lápis, a borracha e, no fim, a mesa.', 'Você aceitou participar de quatro aniversários no mesmo sábado. Comeu quatro bolos e dormiu no quinto.', 'A professora perguntou quem queria ir ao quadro. A sua mão foi sozinha.', 'Você virou representante de turma, do lanche e do silêncio.'])); return; } q.q++; B.log(gx(`Pediram, e você disse sim: ${minusc(x[1])}. ${x[2]()}`)); },
  itens: G => [{ h: 'O seu único NÃO' }, { icon: '🚫', t: G.ql.nn ? 'Guardado, novinho' : 'Já foi usado', s: G.ql.nn ? 'Aparece nas perguntas em que daria para recusar' : `Aos ${B.anos(G.ql.un || 0)}. Dizem que ainda ecoa` }, { h: 'Quem precisa de alguma coisa?', r: `${qt(G.ql.q || 0, 'sim', 'sins')}` }].concat(G.me.age < 16 ? [{ note: 'Aos 16, os pedidos ficam melhores. E mais pesados.' }] : PEDE.filter((x, i) => (i + G.me.age) % 5 === 0).map(x => ac({ icon: x[0], t: gx(x[1]), k: 'ped', max: 2, cheio: 'A agenda está cheia. Você disse sim para isso também', fx: () => { G.ql.q++; return fala(gx(x[2]()), x[0], 'good', { nolog: true }); } }))),
  chama: G => `${qt(G.ql.q || 0, 'sim', 'sins')} e ${G.ql.nn ? 'um NÃO guardado' : 'nenhum NÃO'}`,
  herda: () => B.log('A sua primeira palavra foi "não". A família fez uma festa.', 'big'),
  st: [
    { t: 'Dizer 100 sins', ok: G => (G.ql.q || 0) >= 100, pr: G => prog(G.ql.q || 0, 100, `${G.ql.q || 0} de 100`) },
    { t: 'Chegar aos 50 com o NÃO ainda guardado', ok: G => G.me.age >= 50 && !!G.ql.nn, pr: G => (G.ql.nn ? prog(G.me.age, 50, `Faltam ${B.anos(Math.max(0, 50 - G.me.age))}`) : [0, 'Já foi usado']) },
    { t: 'Usar o NÃO depois dos 50, na hora que valer', ok: G => !G.ql.nn && (G.ql.un || 0) > 50, pr: G => [G.ql.nn ? 0.3 : 0, G.ql.nn ? 'Está guardado' : `Foi usado aos ${G.ql.un}`] }
  ]
});

// ======================================================================
// 24. O DIÁRIO DECIDE
// ======================================================================
const PROF = [
  ['vai chover no único dia em que você lavar roupa', () => { B.stat('hap', -1); return 'Choveu. A roupa estava no varal. O diário não riu, mas a página estava úmida.'; }],
  ['alguém vai devolver um dinheiro que você já tinha esquecido', () => { const v = B.price(B.rand(80, 900)); B.money(v); return `Devolveram ${B.fmt(v)}, com um pedido de desculpas. Você fingiu que lembrava. O diário sabe que não.`; }],
  ['você vai rir num lugar em que não podia', () => { B.stat('hap', 6); return 'Foi num minuto de silêncio. Começou com um soluço. Não teve volta.'; }],
  ['vai aparecer uma pessoa nova, com um guarda-chuva quebrado', () => { const p = B.newNpc({ rel: 'amigo', age: B.clamp(B.G.me.age + B.rand(-3, 3), 4, 99), bond: 66 }); B.incFlag('friendsMade'); return `${n(p)} apareceu com um guarda-chuva quebrado e um pedido de informação. Vocês dividiram o que sobrou do guarda-chuva.`; }],
  ['você vai aprender uma coisa por engano', () => { B.stat('int', 4); return 'Você entrou na aula errada e só percebeu na terceira. Agora sabe apicultura.'; }],
  ['um parente vai dizer uma coisa bonita e disfarçar', () => { const p = B.pick(B.npcs(['mae', 'pai', 'irmao', 'avo', 'filho', 'conjuge'])); if (p) B.bond(p, 7); return p ? `${n(p)} disse que tem orgulho de você e, em seguida, falou do preço do gás.` : 'Um desconhecido elogiou a sua letra. Serve.'; }],
  ['você vai dormir muito bem', () => { B.stat('hea', 4); return 'Oito horas, sem sonho, com chuva no telhado. O diário escreveu só "zzz".'; }],
  ['uma porta vai emperrar na hora certa', () => { B.stat('hap', 3); return 'A porta emperrou, você se atrasou onze minutos e não pegou o ônibus que quebrou na ponte.'; }]
];
QL.vida({
  id: 'diario', gr: 'regra', ic: '📖', n: 'O diário decide',
  d: 'O seu diário já vem escrito. Com a sua letra.',
  rg: 'Quando a vida pergunta, o diário já respondeu. Você tem cinco canetadas na vida inteira para riscar e escolher por conta própria.',
  nova: G => { G.ql.c = 5; G.ql.pc = 0; G.ql.lv = 0; B.log('No berço havia um caderno de capa dura, já com o seu nome. A primeira página dizia: "nasceu numa terça e não gostou". Era terça.', 'big'); },
  pop: (G, def) => {
    const L = visiveis(def); if (L.length < 2 || G.me.age < 3) return def; const q = G.ql, bom = L.filter(c => !RISCO.test(c.t) && !/morr|demit|largar|divórc|separar|terminar|abandon|expuls|adot|SIM! 💍/i.test(c.t)), e = B.pick(bom.length ? bom : L);
    const ch = [{ t: 'Está escrito', sub: String(e.t).slice(0, 70), fx: function () { q.lv = (q.lv || 0) + 1; return e.fx ? e.fx.apply(this, arguments) : null; } }];
    if (q.c > 0) ch.push({ t: `Riscar com a caneta (${q.c === 1 ? 'resta 1' : 'restam ' + q.c})`, fx: () => { q.c--; q.rs = (q.rs || 0) + 1; B.stat('hap', 4); return { t: '', nolog: true, next: { icon: '✒️', title: def.title || 'Por sua conta', text: 'Você riscou a linha. O diário ficou esperando, com a página aberta.', choices: L.filter(c => c !== e).concat(L.length < 3 ? [e] : []).map(c => ({ t: c.t, sub: c.sub, fx: c.fx })) } }; } });
    return Object.assign({}, def, { text: `${def.text || ''}\n\nNo diário, com a sua letra: "${minusc(String(e.t))}".`, choices: ch });
  },
  ano: G => { const q = G.ql; if (!livre(G) || G.me.age < 3) return; if (q.pf != null && G.year >= q.pa) { const p = PROF[q.pf]; q.pf = null; q.pc = (q.pc || 0) + 1; B.log('Estava escrito: ' + p[1]()); return; } if (q.pf == null && B.chance(0.6)) { q.pf = fp('prof', PROF.map((p, i) => i)); q.pa = G.year + 1; q.vi = 0; B.log(`Apareceu uma linha nova no diário, com data do ano que vem: "${PROF[q.pf][0]}".`); } },
  itens: G => { const q = G.ql; return [{ h: 'O diário', r: `${q.c} canetada${q.c === 1 ? '' : 's'}` }, q.pf != null ? { icon: '🔮', t: `Para o ano que vem: "${PROF[q.pf][0]}"`, s: 'A letra é sua. A tinta ainda está fresca' } : { icon: '📖', t: 'A próxima página está em branco', s: 'Por enquanto' }, { icon: '✅', t: `${qt(q.pc || 0, 'previsão cumprida', 'previsões cumpridas')}`, s: `${qt(q.lv || 0, 'resposta aceita', 'respostas aceitas')}, ${qt(q.rs || 0, 'riscada', 'riscadas')}` },
    ac({ icon: '✒️', t: 'Discutir com o diário', s: 'Ele responde por escrito', k: 'disc', dis: G.me.age < 7, fx: () => { B.stat('hap', 2); return fala(fp('disc', ['Você escreveu "e se eu não quiser?". De manhã, embaixo, estava: "quer sim".', 'Você perguntou o número da loteria. A resposta foi um desenho de você dormindo.', 'Você escreveu um palavrão. O diário corrigiu a grafia.', 'Você perguntou quem escreve. Ele respondeu "você, só que com mais calma".', 'Você arrancou uma página. No dia seguinte, ela estava no lugar, passada a ferro.', 'Você deixou o caderno no freezer. Ele escreveu com letra tremida.', 'Você emprestou o caderno a uma visita. Voltou com a história dela, até ontem. Ela preferiu não ler.', 'Você trocou a caneta por uma verde. Ele aderiu, mas comentou.', 'Você pediu um spoiler pequeno. "Vai chover." Choveu numa terça de novembro.', 'Você jogou o caderno no rio. Na volta, estava em cima da mesa, seco, escrito "bonito passeio".', 'Você perguntou se dava para pular a segunda-feira. Ele pulou. A terça ficou enorme.', 'Você escreveu "obrigad@" na margem. Ele levou dois dias para responder "de nada".']), '✒️', '', { nolog: true }); } })]; },
  chama: G => `${G.ql.c} canetadas na mão`, chip: G => `Diário ✒️${G.ql.c}`,
  herda: () => B.log('O diário veio de herança, em branco. Na contracapa, uma linha só: "agora é com você".', 'big'),
  st: [
    { t: 'Ver 10 previsões se cumprirem', ok: G => (G.ql.pc || 0) >= 10, pr: G => prog(G.ql.pc || 0, 10, `${G.ql.pc || 0} de 10`) },
    { t: 'Chegar aos 50 com pelo menos 2 canetadas guardadas', ok: G => G.me.age >= 50 && (G.ql.c || 0) >= 2, pr: G => ((G.ql.c || 0) >= 2 ? prog(G.me.age, 50, `${G.ql.c} canetadas, aos ${B.anos(G.me.age)}`) : [0, 'A tinta acabou cedo']) },
    { t: 'Chegar aos 80, como estava escrito', ok: G => G.me.age >= 80, pr: G => prog(G.me.age, 80, `Faltam ${B.anos(Math.max(0, 80 - G.me.age))}`) }
  ]
});

// ======================================================================
// 25. +10 ANOS (a vida em três minutos)
// ======================================================================
const FOCO = [
  { k: 'trab', ic: '💼', t: 'Trabalho e estudo', s: 'Subir, aprender, chegar cedo' },
  { k: 'amor', ic: '💘', t: 'Gente', s: 'Amor, filhos, amigos, almoço comprido' },
  { k: 'mundo', ic: '🌎', t: 'Mundo', s: 'Viagem, aventura, história para contar' },
  { k: 'paz', ic: '🪴', t: 'Sossego', s: 'Saúde, planta, soneca' }
];
// cada vida de +10 cai numa trilha: curso possível e empregos, do sonho ao que apareceu
const TRILHA = [
  { c: ['gastronomia'], j: ['chef', 'confeiteiro', 'cozinheiro', 'auxiliar_cozinha'] }, { c: ['enfermagem'], j: ['enfermeiro', 'tecnico_enfermagem', 'agente_saude', 'cuidador_idosos'] }, { c: ['letras', 'historia'], j: ['professor', 'tradutor', 'vendedor_loja'] },
  { c: ['jornalismo'], j: ['jornalista', 'redator', 'locutor', 'recepcionista'] }, { c: ['veterinaria'], j: ['veterinario', 'adestrador', 'atendente_farmacia'] }, { c: ['engenharia'], j: ['engenheiro_civil', 'eletricista', 'pedreiro'] },
  { c: ['direito'], j: ['advogado', 'auxiliar_administrativo'] }, { c: ['arquitetura'], j: ['arquiteto', 'marceneiro', 'pintor'] }, { c: ['edfisica'], j: ['personal_trainer', 'salva_vidas', 'recreador_festa', 'vendedor_loja'] },
  { c: ['agronomia', 'biologia'], j: ['agronomo', 'biologo', 'jardineiro', 'feirante'] }, { c: ['administracao', 'contabilidade'], j: ['administrador', 'contador', 'auxiliar_administrativo'] }, { c: ['artes', 'design'], j: ['designer', 'fotografo', 'tatuador', 'costureiro'] }
];
const LUGAR = [['Bonito', 'O rio era tão claro que você pediu desculpa ao peixe.'], ['a Chapada Diamantina', 'Você andou 20 km, e a melhor parte foi sentar.'], ['Lisboa', 'Você se perdeu numa ladeira e achou um pastel.'], ['Kyoto', 'Você se curvou para um vaso. O vaso merecia.'], ['Machu Picchu', 'A lhama saiu melhor que você em todas as fotos.'], ['o Jalapão', 'Você tentou afundar no fervedouro. O fervedouro não deixou.'], ['Marrakech', 'Você foi comprar um tempero e voltou com um tapete.'], ['Buenos Aires', 'Você pediu informação em espanhol e responderam em português. Todo mundo fingiu que não viu.'], ['a Ilha do Marajó', 'Um búfalo deu passagem. Você agradeceu, e ele acenou com a orelha.'], ['Veneza', 'O gondoleiro cantou. Você cantou junto. Ele parou.'], ['o Deserto do Atacama', 'Tinha tanta estrela que você ficou sem assunto até a volta.'], ['a Serra da Canastra', 'Você foi pela cachoeira e voltou pelo queijo.']];
QL.dezAnos = async () => {
  const G = B.G; if (!QL.e('dez', G) || QL.vivendo || G._queue.length) return;
  const q = G.ql, a0 = G.me.age, foc = q.fc || 'paz', L0 = G.moments.length, nw0 = real(B.netWorth(G));
  if (q.tl == null) q.tl = B.rand(0, TRILHA.length - 1);
  const T = TRILHA[q.tl], dir = { vida: 1, jobs: T.j, curso: T.c, cp: foc === 'trab' ? 1 : foc === 'mundo' ? 0.25 : 0.5,
    ano: async (a, G2, h) => {
      const p = B.partner(), am = foc === 'amor', nf = B.kids().length;
      if (a >= 18) {
        if (!q.fo && (G2.edu.level || 0) >= 4 && a < 36) { q.fo = 1; if (!G2.job || !T.j.slice(0, 2).includes(G2.job.id)) h.emprego(T.j.slice(0, 2), { so: 1 }); }
        if (!p && a >= 19 && B.chance(am ? 0.5 : a < 34 ? 0.13 : 0.04)) h.par();
        if (p && p.rel !== 'conjuge' && a >= (am ? 22 : 25) && G2.me.age - (p.metAt || a - (p.together || 0)) >= 0 && (p.together || 0) >= (am ? 2 : 4) && B.chance(am ? 0.6 : 0.25)) await h.casa(p);
        if (B.spouse() && a <= 44 && nf < (am ? 3 : 2) && B.chance(am ? 0.32 : 0.08)) await h.filho(B.spouse());
        if (am) B.npcs(['conjuge', 'filho', 'mae', 'pai', 'amigo', 'melhoramigo', 'neto']).forEach(x => B.bond(x, 2));
        if (foc === 'trab') { if (G2.job) G2.job.perf = B.clamp((G2.job.perf || 50) + 14); B.stat('int', 1); }
        if (a > 28 && !G2.home && G2.money > B.price(70000) && B.chance(foc === 'mundo' ? 0.1 : 0.4)) { G2.money -= B.price(70000); h.imovel({ value: 190000, log: 'Você comprou a casa própria. A chave é pequena, e o orgulho não coube no bolso.' }); }
        if (foc === 'mundo') { if (B.chance(0.4)) { const t = fp('dezv', LUGAR.map((x, i) => i)); B.incFlag('trips'); B.stat('hap', 6); if (G2.money > B.price(6000)) G2.money -= B.price(5000); B.log(`Viagem para ${LUGAR[t][0]}. ${LUGAR[t][1]}`, 'good big'); B.memory('Conheceu ' + LUGAR[t][0], '🧳'); } }
        if (foc === 'paz') { B.stat('hea', 3); B.stat('hap', 2); }
      } else { if (foc === 'trab') { B.stat('int', 2); if (G2.edu) G2.edu.grade = B.clamp((G2.edu.grade || 60) + 6); } if (foc === 'amor' && a >= 5) { h.amigo(Math.min(4, 1 + Math.floor(a / 5))); B.parents().forEach(p => B.bond(p, 2)); } if (foc === 'mundo') B.stat('hap', 2); if (foc === 'paz') B.stat('hea', 2); }
    } };
  await QL.adianta(G, dir, 10);
  q.fu = q.fu || []; if (!q.fu.includes(foc)) q.fu.push(foc); q.dc = (q.dc || 0) + 1; q.fc = null;
  if (!G.dead) QL.confere(G);
  B.save(); if (UI().resetLog) UI().resetLog(); UI().render();
  if (G.dead) { if (UI().deathSoon) UI().deathSoon(); return; }
  const M = G.moments.slice(L0).filter(m => m.age > a0), nw = real(B.netWorth(G));
  const nomes = new Set(G.npcs.map(p => p.first)), baixa = s => (nomes.has(String(s).split(/[\s,]/)[0]) ? s : minusc(s)), lin = M.filter(m => !/^Ganhou uma estrela/.test(m.t)).slice(-7).map(m => `${m.icon || '•'} ${B.anos(m.age)}: ${baixa(m.t)}`).join('\n');
  B.popup({ icon: '⏩', title: `Dos ${a0} aos ${G.me.age}`, _ql: 1, text: `${lin || 'Dez anos tranquilos. Ninguém lembra direito, o que é um bom sinal.'}\n\n${nw > nw0 + 1000 ? 'O patrimônio subiu para ' + B.fmt(B.netWorth(G)) + '.' : nw < nw0 - 1000 ? 'O patrimônio desceu para ' + B.fmt(B.netWorth(G)) + '.' : 'O dinheiro ficou na mesma.'} E a próxima década, vai ser de quê?`, choices: FOCO.map(f => ({ t: `${f.ic} ${f.t}`, sub: f.s, fx: () => { q.fc = f.k; return null; } })) });
};
QL.vida({
  id: 'dez', gr: 'regra', ic: '⏩', n: 'A vida em três minutos',
  d: 'Cada toque no botão vale dez anos. Não pisque.',
  rg: 'Cada toque passa dez anos. Entre uma década e outra, você escolhe só uma coisa: do que vão ser os próximos dez.',
  abre: G => QL.capitulo(QL.def('dez'), 'Uma vida inteira em uns nove toques. A primeira década começa agora, e você ainda não sabe segurar a cabeça. Vai ser de quê?', FOCO.map(f => ({ t: `${f.ic} ${f.t}`, sub: f.s, fx: () => { G.ql.fc = f.k; return null; } }))),
  itens: G => [{ h: 'Décadas', r: `${G.ql.dc || 0}` }].concat(FOCO.map(f => ({ icon: f.ic, t: f.t, s: (G.ql.fu || []).includes(f.k) ? 'Já teve uma década só disso' : G.ql.fc === f.k ? 'É a década que vem' : f.s, r: (G.ql.fu || []).includes(f.k) ? '✓' : '' }))),
  chama: G => { const f = FOCO.find(x => x.k === G.ql.fc); return f ? `Próxima década: ${f.t.toLowerCase()}` : 'Dez anos por toque'; },
  st: [
    { t: 'Dedicar uma década a cada coisa: trabalho, gente, mundo e sossego', ok: G => (G.ql.fu || []).length >= 4, pr: G => prog((G.ql.fu || []).length, 4, `${(G.ql.fu || []).length} de 4`) },
    { t: 'Chegar aos 80', ok: G => G.me.age >= 80, pr: G => prog(G.me.age, 80, `Você está com ${B.anos(G.me.age)}`) },
    { t: 'Terminar com casa própria, um amor e pelo menos 2 filhos', ok: G => G.me.age >= 50 && G.assets.some(a => a.kind === 'casa') && !!B.partner() && B.kids().length >= 2, pr: G => { const c = (G.assets.some(a => a.kind === 'casa') ? 1 : 0) + (B.partner() ? 1 : 0) + (B.kids().length >= 2 ? 1 : 0); return prog(c, 3, `${c} de 3, a partir dos 50`); } }
  ]
});
// o botão da vida vira +10 e passa a década
if (B.ui && B.ui.age) {
  const age0 = B.ui.age;
  B.ui.age = function () { if (!QL.e('dez') || QL.vivendo) return QL.vivendo ? undefined : age0.apply(this, arguments); const G = B.G; if (G._queue.length || (B.ui.modalOpen && B.ui.modalOpen()) || G.prison) return G.prison ? age0.apply(this, arguments) : undefined; B.sfx('age'); return QL.dezAnos(); };
  const r1 = B.ui.render;
  B.ui.render = function () { const r = r1.apply(this, arguments); try { const b = document.getElementById('btnAge'), on = QL.e('dez') && !B.G.prison; if (b && (b._dez || false) !== on) { b._dez = on; const x = b.querySelector('b'), y = b.querySelector('small'); if (x) x.textContent = on ? '+10' : '+1'; if (y) y.textContent = on ? 'ANOS' : 'ANO'; } } catch (e) { /* sem botão */ } return r; };
}

// ======================================================================
// 26. DATA MARCADA
// ======================================================================
// o cartório às vezes lê de cabeça para baixo: 66 vira 99
const VIRA = { 66: 99, 68: 89, 86: 98, 61: 81 };
const DESEJO = [['🌅', 'Ver o sol nascer de propósito', 'Você botou o despertador para isso. Valeu. O café de depois também.'], ['📞', 'Ligar para alguém só para dizer que gosta', 'A pessoa perguntou o que você queria. Você disse "nada". Ela perguntou se você estava bem. Você nunca esteve melhor.'], ['🍽️', 'Comer a sobremesa primeiro', 'Pudim, depois arroz e feijão. O mundo não acabou, e você tinha como saber.'], ['🌧️', 'Tomar um banho de chuva inteiro', 'Até a chuva cansar. Você voltou para casa fazendo barulho com o sapato.'], ['📷', 'Ter uma foto boa com todo mundo', 'Quarenta e duas tentativas. Na boa, um está de olho fechado. Ficou essa.'], ['🎁', 'Dar uma coisa que você ama', 'Você deu. Doeu dois dias. No terceiro, você viu a pessoa usando.'], ['🪑', 'Sentar numa praça e não esperar nada', 'Uma tarde inteira. Passou um cachorro, um sorveteiro e a pressa.']];
const PERIGO = [['🪂', 'Pular de tudo o que tem corda', ['O instrutor perguntou se você estava com medo. Você mostrou a certidão. Ele pulou depois de você, com medo.', 'A corda era mais velha que o viaduto. Você perguntou se tinha desconto.', 'Na terceira vez, deixaram você ir de graça, porque traz movimento.']], ['🐊', 'Atravessar a lagoa do jacaré', ['O jacaré olhou para você como quem confere uma lista. E deixou passar.', 'Você atravessou nadando de costas. O jacaré foi do lado, por companhia.', 'O jacaré abriu a boca. Era sono.']], ['🍄', 'Provar o risoto do primo', ['Ninguém mais quis. Estava excelente. Os outros morreram de inveja, que não é uma causa oficial.', 'Você viu cores novas por uma tarde. Uma delas era simpática.', 'O primo chorou. Em vinte anos de risoto, ninguém tinha repetido.']], ['🌩️', 'Consertar a antena na chuva', ['Um raio caiu na antena do vizinho. O seu relógio de pulso continuou tranquilo.', 'Agora pega até um canal de outro país. O apresentador parece preocupado com você.', 'Você desceu com o cabelo em pé e a imagem perfeita.']], ['🏍️', 'Andar na garupa da sua tia', ['Curva fechada, terceira marcha e ela cantando. Você nunca segurou uma certidão com tanta força.', 'Ela disse que conhece um atalho. Era uma escada.', 'Pararam na blitz. O guarda olhou para a sua tia, devolveu o documento e pediu desculpas.']], ['🦢', 'Encarar o ganso da praça', ['O ganso não sabia da data. Você ganhou por pontos.', 'Revanche. O ganso trouxe outro ganso.', 'Vocês se encararam por seis minutos. No fim, ele fez uma reverência. Ou estava ciscando.']]];
const naoAinda = G => QL.e('marcada', G) && !QL.vivendo && !G.ql.ok && G.me.age < G.ql.d;
const die0 = B.die;
B.die = function (c) { const G = B.G; if (G && !G.dead && naoAinda(G)) { G.me.hea = Math.max(G.me.hea || 0, 30); if (B.G.yr && !G.yr.qlm) { G.yr.qlm = 1; G.ql.es = (G.ql.es || 0) + 1; B.log(fp('naoinda', ['A morte apareceu, conferiu a certidão, pediu desculpas e fechou a porta sem bater.', 'Era para ter sido hoje. O relatório voltou com um carimbo: "data divergente".', 'Você acordou no hospital com um bilhete no pé da cama: "engano nosso, continue".', 'Todos se despediram. Você agradeceu, levantou e perguntou se tinha pão.']), 'big'); } return; } return die0.apply(this, arguments); };
QL.vida({
  id: 'marcada', gr: 'regra', ic: '⏳', n: 'Data marcada',
  d: 'A sua certidão de nascimento veio com a outra data também.',
  rg: 'Você nasce sabendo com que idade vai morrer. Antes disso, nada pega em você. O que fazer com essa informação é o jogo.',
  nova: G => { const q = G.ql, d = B.pick([58, 61, 66, 66, 68, 72, 74, 77, 79, 82, 84, 86, 91]); q.d = d; if (VIRA[d] && B.chance(0.55)) q.vr = VIRA[d]; q.ds = 0; q.pg = 0; B.log(`O cartório entregou a certidão com um campo a mais: "validade: ${d} anos". O escrivão disse que era novidade do sistema. Sua mãe guardou na gaveta das coisas importantes, embaixo das velas.`, 'big'); },
  ano: G => {
    const q = G.ql, a = G.me.age, f = q.d - a; if (q.ok) return;
    if (f === 0) {
      if (q.vr) { B.popup({ icon: '⏳', title: 'É hoje', _ql: 1, text: `Você fez ${q.d} anos. Arrumou a casa, vestiu a roupa boa e sentou. Às cinco da tarde, tocou a campainha: era o moço do cartório, sem fôlego, com a sua certidão na mão. De cabeça para baixo.`, choices: [{ t: `"Não era ${q.d}?"`, fx: () => { const v = q.d; q.d = q.vr; q.vr = 0; q.er = v; B.stat('hap', 25); B.memory('O cartório leu a certidão de cabeça para baixo', '⏳'); return { t: `"Era ${q.d}." Ele virou o papel, devagar. ${v}, ${q.d}. Você ficou olhando para os números, depois para o moço, depois ofereceu o jantar de despedida, que estava pronto. Ele aceitou.`, c: 'good big' }; } }] }); return; }
      q.ok = 1; B.log('Chegou o dia. Você tomou café devagar, regou as plantas e deixou um bilhete na geladeira: "sobrou bolo". Ninguém teve pressa.', 'big'); die0('na data combinada, sem atraso'); return;
    }
    if ([50, 40, 30, 20, 10, 5, 1].includes(f)) B.log(fp('conta', [`Faltam ${B.anos(f)}. Você fez a conta no guardanapo e pediu outro café.`, `Mais ${B.anos(f)} na certidão. Você parou de guardar a louça boa.`, `${B.anos(f)} pela frente. Ninguém mais no prédio sabe disso, e ninguém mais no prédio anda tão devagar.`, `Faltam ${B.anos(f)}. Você riscou "um dia" do vocabulário e pôs a data.`]), 'big');
    else if (a > 6 && B.chance(0.3)) B.log(fp('mdat', ['O corretor de seguro de vida viu a sua certidão e desistiu da profissão.', 'Um amigo perguntou se você tinha medo. "De quê, hoje?", você disse.', 'No parque, só você subiu na roda-gigante que fazia barulho.', 'Você recusou o plano de noventa e nove parcelas. O vendedor não entendeu o motivo.', 'Alguém disse "a vida é curta". Você disse a medida exata.']));
  },
  itens: G => {
    const q = G.ql, f = Math.max(0, q.d - G.me.age), DL = DESEJO.map((x, i) => [x, i]).filter(x => !((q.ds || 0) >> x[1] & 1));
    return [{ h: 'A certidão' }, { icon: '⏳', t: `Validade: ${B.anos(q.d)}`, s: q.er ? `Dizia ${q.er}. Estava de cabeça para baixo` : `Faltam ${B.anos(f)}`, meter: { v: 100 * G.me.age / q.d, c: '#8e5cf0' } }].concat(G.me.age >= 8 ? [{ h: 'O que não dá para deixar para depois', r: `${DESEJO.length - DL.length}/${DESEJO.length}` }].concat(DL.length ? DL.slice(0, 4).map(([x, i]) => ac({ icon: x[0], t: x[1], k: 'des', cheio: 'Uma por ano. É para sentir', fx: () => { q.ds = (q.ds || 0) | (1 << i); B.stat('hap', 8); B.npcs(['mae', 'pai', 'conjuge', 'filho', 'melhoramigo']).slice(0, 4).forEach(p => B.bond(p, 3)); return fala(x[2], x[0], 'good'); } })) : [{ icon: '✅', t: 'A lista acabou antes de você', r: '✓' }]) : [], G.me.age >= 18 && f > 0 ? [{ h: 'Imprudências garantidas', r: `${q.pg || 0} até agora` }].concat(PERIGO.filter((x, i) => (i + G.me.age) % 2 === 0).map(x => ac({ icon: x[0], t: x[1], k: 'per', cheio: 'Chega de abusar da garantia este ano', fx: () => { q.pg = (q.pg || 0) + 1; B.stat('hap', 6); return fala(fp('per' + PERIGO.indexOf(x), x[2]), x[0], 'good', { nolog: true }); } }))) : []);
  },
  chama: G => (G.ql.ok ? '' : `Faltam ${B.anos(Math.max(0, G.ql.d - G.me.age))}`), chip: G => `Faltam ${B.anos(Math.max(0, G.ql.d - G.me.age))}`,
  herda: () => B.log('A sua certidão veio só com uma data. O campo da outra estava em branco. A família conferiu dos dois lados e de cabeça para baixo.', 'big'),
  st: [
    { t: 'Fazer as 7 coisas que não dá para deixar para depois', ok: G => (G.ql.ds || 0) === (1 << DESEJO.length) - 1, pr: G => { let c = 0; DESEJO.forEach((x, i) => { if ((G.ql.ds || 0) >> i & 1) c++; }); return prog(c, 7, `${c} de 7`); } },
    { t: 'Cometer 20 imprudências garantidas', ok: G => (G.ql.pg || 0) >= 20, pr: G => prog(G.ql.pg || 0, 20, `${G.ql.pg || 0} de 20`) },
    { t: 'Chegar ao dia marcado sem dever nada e com alguém do lado', fim: 1, ok: G => (G.me.age >= G.ql.d || !!G.ql.er) && G.money >= 0 && !G.loan && B.npcs(['conjuge', 'namorado', 'noivo', 'filho', 'neto', 'melhoramigo', 'amigo', 'irmao']).some(p => p.bond >= 60) }
  ]
});
})();
