/* BoboLife — casal ao longo da vida: as cenas (kx_), a separação, os enteados e a segunda chance
   CARREGAR DEPOIS de casal.js, antes de music.js.
   Nenhum popup a mais: as cenas têm p 0 e só saem no lugar de um popup morno (MORNO, GERAL) que o ano já ia mostrar.
   Cada encruzilhada guarda a escolha em c.e[id] = [ano, escolha, 1 se já voltou]; KX.RET diz o que volta, e quando. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.ev || !B.sys.casal || !B.sys.casal.atual) return;
const KX = B.sys.casal, { BR, MN, RET, tx, st, rd, reg, livre, real, atual, anosDe, filhos, cap, PAR } = KX;
const P = v => B.price(v), R$ = v => B.fmt(v);
const S = (k, d) => B.stat(k, d);
const T = (t, x) => { const G = B.G; return tx(t, G, x.p, reg(G, x.p.id), { k: x.k }); };
const bom = t => ({ t, c: 'good' }), ruim = t => ({ t, c: 'bad' });
const marca = (x, id, i) => { const c = reg(B.G, x.p.id); if (c) (c.e = c.e || {})[id] = [B.G.year, i, 0]; };
const feita = (G, id) => { const s = rd(G); return !!s && Object.keys(s.c).some(k => s.c[k].e && s.c[k].e[id]); };

// ======================================================================
// CENAS
// ======================================================================
let dentro = false;
const noSorteio = () => !dentro && !!(B.diario && B.diario.noAno && B.diario.noAno()); // para o sorteio do ano, estas cenas não existem
const C = KX.C;
// d.acha(G) devolve o contexto da cena ({ p: a pessoa, ... }) ou nada; d.w é o peso; op = [texto, fx, condição, sub]
const cena = (id, d) => {
  const acha = G => { try { return d.acha(G) || null; } catch (e) { console.error(id, e); return null; } };
  C[id] = { w: d.w || 1, acha, ev: B.ev({
    id, min: 18, max: 110, p: 0, once: false, icon: d.icon, dx: d.dx, title: typeof d.title === 'function' ? d.title : d.title,
    cond: G => !noSorteio() && livre(G) && !!acha(G),
    setup: G => acha(G),
    text: (G, x) => T(typeof d.text === 'function' ? d.text(G, x) : d.text, x),
    choices: d.op.map(o => ({ t: (G, x) => T(typeof o[0] === 'function' ? o[0](G, x) : o[0], x), fx: (G, x) => { const r = o[1](G, x); return typeof r === 'string' ? T(r, x) : Object.assign({}, r, { t: T(r.t, x) }); }, cond: o[2] ? (G, x) => !!x && o[2](G, x) : undefined, sub: o[3] }))
  }) };
};
// só com quem divide a casa: f(G, p, c) diz se é hora e pode devolver mais coisas para o contexto
const comPar = f => G => { const a = atual(G); if (!a) return null; const r = f(G, a.p, a.c); return r ? Object.assign({ p: a.p }, r === true ? null : r) : null; };

// ---------- como nasce a briga eterna ----------
cena('kx_briga', { w: 14, title: (G, x) => BR[x.b].o.T, icon: '🏠',
  acha: comPar((G, p, c) => { if (c.b) return null; const s = st(G); if (!s.bn || !BR[s.bn[1]] || s.bn[0] !== p.id) s.bn = [p.id, KX.novaBriga(G, p)]; return { b: s.bn[1], ic: BR[s.bn[1]].ic }; }),
  text: (G, x) => BR[x.b].o.t + (G.kx && G.kx.pais && G.kx.pais.br === x.b ? ' Os seus pais começaram assim.' : ''),
  op: ['a', 'b', 'c'].map((k, i) => [(G, x) => BR[x.b].o[k][0], (G, x) => {
    const c = reg(G, x.p.id), l = i < 2 ? i : B.chance(0.5) ? 1 : 0;
    if (c && !c.b) KX.poeBriga(G, c, x.b, l); delete st(G).bn;
    B.bond(x.p, i < 2 ? 1 : 4); S('hap', 3);
    return BR[x.b].o[k][1];
  }]) });

// ---------- como nasce uma mania ----------
const COM_CENA = Object.keys(MN).filter(k => MN[k].sc), PEGA_C = { moeda: 1, galo: 1, norberto: 1, poente: 1 };
cena('kx_mania', { w: 0.75, title: (G, x) => MN[x.m].sc.T, icon: '🏠',
  acha: comPar((G, p, c) => { if (anosDe(G, c) < 1 || (c.m || []).length >= c.n) return null; const u = st(G).u, L = COM_CENA.filter(k => !u.includes(k)); if (!L.length) return null; const s = st(G); if (!L.includes(s.mn)) s.mn = B.fresco ? B.fresco('kx_m', L) : B.pick(L); return { m: s.mn, ic: MN[s.mn].ic }; }),
  text: (G, x) => MN[x.m].sc.t,
  op: ['a', 'b', 'c'].map((k, i) => [(G, x) => MN[x.m].sc[k][0], (G, x) => {
    const c = reg(G, x.p.id); if (c && (i < 2 || PEGA_C[x.m])) KX.poeMania(G, c, x.m); else KX.usa(G, x.m);
    B.bond(x.p, i < 2 ? 7 : 2); S('hap', i < 2 ? 6 : 2);
    return i < 2 ? bom(MN[x.m].sc[k][1]) : MN[x.m].sc[k][1];
  }]) });

// ======================================================================
// ENCRUZILHADAS
// ======================================================================
const trabalha = p => p.job && !/^(Desempreg|Aposentad|Estudante|Alun|Do lar|Vestibul)/.test(p.job);
cena('kx_longe', { w: 3, icon: '🚌', title: 'Nove horas daqui',
  acha: comPar((G, p, c) => !real(G) && anosDe(G, c) >= 3 && p.age >= 26 && p.age <= 54 && G.me.age <= 60 && trabalha(p) && !feita(G, 'longe')),
  text: 'Ofereceram a %N, por dois anos, o trabalho que {ele|ela} queria desde antes de conhecer você. Fica a nove horas daqui. {Ele|Ela} contou lavando a louça, de costas.',
  op: [
    ['“Vai. A gente se vira nos fins de semana.”', (G, x) => { marca(x, 'longe', 0); B.bond(x.p, 6); S('hap', -4); return '%N foi. Vocês se veem de sexta a domingo e, no domingo, começam a se despedir no almoço.'; }],
    ['“Fica.”', (G, x) => { marca(x, 'longe', 1); B.bond(x.p, 1); return '“Está bem”, disse %N, e enxaguou o mesmo prato por um tempo.'; }],
    ['“Faz o que você achar melhor.”', (G, x) => { marca(x, 'longe', 2); B.bond(x.p, -5); return 'Você disse como quem abre uma porta. %N ouviu como quem ouve uma porta fechando. Recusou a vaga e não contou por quê.'; }]
  ] });
RET.longe = { ic: '🚌', h: 'O trabalho a nove horas', s: ['%N foi, e voltou', '%N ficou', '“Faz o que você achar melhor”'], r: [
  { d: 2, u: 1, t: (G, p, c) => (G.year - c.e.longe[0] > 2 ? `Os dois anos longe viraram ${G.year - c.e.longe[0]}.` : 'Acabaram os dois anos longe.') + ' %N voltou com três caixas e o costume de dormir atravessad{o|a}.', c: 'good', fx: (G, p) => { B.bond(p, 6); S('hap', 5); } },
  { d: 7, t: 'Saiu no jornal uma foto de quem ficou com aquela vaga de %N. {Ele|Ela} leu até o fim, dobrou o jornal em quatro e foi fazer café. Fez para <os dois|as duas>.' },
  { d: 8, t: 'Numa fila de banco, do nada, %N contou: naquele ano da vaga, só queria que você tivesse dito “fica”. A fila andou.', fx: (G, p) => B.bond(p, 6) }
] };

cena('kx_silencio', { w: 2.5, icon: '🤐', title: 'Vinte e dois dias',
  acha: comPar((G, p, c) => anosDe(G, c) >= 4 && !feita(G, 'silencio')),
  text: 'Faz vinte e dois dias que vocês só conversam sobre o que acabou na geladeira. Não teve briga. Também não teve um dia em que começou.',
  op: [
    ['Perguntar: “a gente está bem?”', (G, x) => { marca(x, 'silencio', 0); B.bond(x.p, 9); S('hap', 3); return bom('%N pousou o garfo. “Não sei. Você está?” Era a primeira pergunta em vinte e dois dias. Vocês ficaram nela até as duas da manhã.'); }],
    ['Escrever na lista do mercado: “leite, ovo, você”', (G, x) => { marca(x, 'silencio', 1); B.bond(x.p, 10); S('hap', 5); return bom('%N voltou com o leite e os ovos. Na lista, só a última linha não estava riscada. Do lado, a lápis: “estava em falta”.'); }],
    ['Esperar passar', (G, x) => { marca(x, 'silencio', 2); B.bond(x.p, 2); S('hap', -3); return 'Passou no trigésimo primeiro dia, por causa de uma barata. Vocês gritaram <juntos|juntas> e, depois disso, a conversa atrasada foi até meia-noite.'; }]
  ] });
RET.silencio = { ic: '🤐', h: 'O mês calado', s: ['Acabou às duas da manhã', '“Leite, ovo, você”', 'Acabou por causa de uma barata'], r: [
  { d: 8, t: '“A gente está bem?”, perguntou %N, do nada, com o garfo no ar. Ficou assim desde aquele ano. Vocês estavam.' },
  { d: 9, t: 'Caiu do livro de receitas uma lista de mercado antiga: “leite, ovo, você”. %N disse que não sabia como tinha ido parar ali. O livro só abre nessa página.', c: 'good', fx: (G, p) => B.bond(p, 4) },
  { d: 6, t: 'Apareceu uma barata na cozinha. Vocês se olharam, e o chinelo ficou onde estava. Ela tem crédito na casa.' }
] };

const saiuHa = (G, k) => (k.kd && typeof k.kd.saiu === 'number' ? G.year - k.kd.saiu : k.age - 18);
cena('kx_ninho', { w: 7, icon: '🍚', title: 'Arroz demais',
  acha: comPar((G, p, c) => { if (feita(G, 'ninho') || B.kids().some(k => !k.rlMoved && !k.away)) return null; const L = B.kids().filter(k => k.rlMoved && k.age >= 18 && k.age <= 34 && saiuHa(G, k) <= 3); return L.length ? { k: L[0] } : null; }),
  text: 'Desde que %K saiu de casa, vocês fazem arroz para a conta antiga. Hoje sobrou arroz, sobrou cadeira, e o assunto acabou antes da salada.',
  op: [
    ['Perguntar a %N como foi o dia', (G, x) => { marca(x, 'ninho', 0); B.bond(x.p, 9); S('hap', 5); return bom('%N levou um susto. Contou do dia, depois da semana, depois de uma coisa de muitos anos atrás. O arroz esfriou, e vocês comeram frio.'); }],
    ['Ligar para %K', (G, x) => { marca(x, 'ninho', 1); B.bond(x.k, 6); S('hap', 3); return '%K atendeu no meio da rua: “aconteceu alguma coisa?” Vocês disseram que não, ao mesmo tempo, e ficaram ouvindo a rua no viva-voz.'; }],
    ['Comer vendo TV', (G, x) => { marca(x, 'ninho', 2); S('hap', -2); return 'Vocês comeram olhando para a TV. Demorou uns minutos para alguém perceber que ela estava desligada.'; }]
  ] });
RET.ninho = { ic: '🍚', h: 'O primeiro jantar a dois', r: [
  { d: 5, t: 'Virou costume perguntar como foi o dia. Hoje %N respondeu “igual” e levou quarenta minutos explicando.', c: 'good', fx: (G, p) => B.bond(p, 3) },
  { d: 4, t: '%K liga toda quarta, na hora do jantar, da rua. A primeira frase é sempre a mesma: “aconteceu alguma coisa?”', k: () => B.kids().filter(k => k.age >= 18)[0], ok: () => B.kids().some(k => k.age >= 18), c: 'good' },
  { d: 5, t: 'O quarto de %K virou depósito, depois escritório, depois quarto de %K outra vez. A cama nunca chegou a sair.', k: () => B.kids().filter(k => k.age >= 18)[0], ok: () => B.kids().some(k => k.age >= 18) }
] };

cena('kx_envelope', { w: 2.5, icon: '✉️', title: 'Atrás da farinha',
  acha: comPar((G, p, c) => !real(G) && anosDe(G, c) >= 3 && G.me.age <= 65 && !feita(G, 'env')),
  text: () => `Atrás da lata de farinha tem um envelope com ${R$(P(640))}. A letra é de %N: “não mexer”. Você só estava procurando a farinha.`,
  op: [
    ['Perguntar o que é', (G, x) => { marca(x, 'env', 0); return '“É para uma emergência”, disse %N. Você perguntou qual. “Se eu soubesse, não era emergência.” No dia seguinte o envelope tinha mudado de lata.'; }],
    [() => `Pôr mais ${R$(P(50))} e não dizer nada`, (G, x) => { marca(x, 'env', 1); reg(B.G, x.p.id).e.env[3] = P(50); B.money(-P(50)); S('karma', 2); S('hap', 2); return 'Você pôs uma nota no meio das outras. Depois fez um bolo, para explicar a farinha.'; }, () => B.cash() >= P(50)],
    ['Contar tudo e pôr no lugar', (G, x) => { marca(x, 'env', 2); S('hap', -2); return 'Você contou duas vezes. No dia seguinte o envelope estava do outro lado da lata. %N também conta.'; }]
  ] });
cena('kx_envelope2', { w: 6, icon: '✉️', title: 'O envelope na mesa',
  acha: comPar((G, p, c) => { const e = c.e && c.e.env; return e && !e[2] && G.year - e[0] >= 6 ? { v: e[1] } : null; }),
  text: (G, x) => { const e = reg(G, x.p.id).e.env; return `%N pôs na mesa o envelope da lata de farinha. “Era para eu ir embora”, disse. “Comecei em ${e[0] - 1}. A vontade passou e ficou o costume de guardar.”${x.v === 1 ? ` Franziu a testa. “Só que tem ${R$(e[3] || P(50))} a mais.”` : ''}`; },
  op: [
    ['Perguntar quando a vontade passou', (G, x) => { fecha(G, x, 'env'); B.bond(x.p, 12); S('hap', 6); B.memory(`Soube para que era o envelope de ${B.first(x.p)}`, '✉️', x.p.id); return bom('%N pensou. “Numa quinta. Você chegou com o guarda-chuva virado do avesso e disse boa tarde para o sofá.” Você não se lembra de nada disso.'); }],
    ['“Esse a mais é meu.”', (G, x) => { fecha(G, x, 'env'); B.bond(x.p, 14); S('hap', 8); B.memory(`Contou de quem era a nota a mais no envelope`, '✉️', x.p.id); return bom('“Você estava me ajudando a ir embora?” “Eu estava explicando a farinha.” Vocês riram até alguém precisar sentar.'); }, (G, x) => x.v === 1],
    ['Contar o dinheiro <juntos|juntas>', (G, x) => { fecha(G, x, 'env'); B.bond(x.p, 9); S('hap', 7); return bom('Dava para uma passagem só de ida ou para um fim de semana fora. Saíram na sexta.'); }],
    ['Guardar de novo atrás da farinha', (G, x) => { fecha(G, x, 'env'); B.bond(x.p, 4); S('hap', 3); return 'Você pôs de volta, com a letra para a frente. “Nunca se sabe”, disse. %N riu meio segundo depois do que devia.'; }]
  ] });
const fecha = (G, x, id) => { const c = reg(G, x.p.id); if (c && c.e && c.e[id]) c.e[id][2] = 1; };
const ENV = { d: 17, t: 'Você perguntou do envelope da lata de farinha. “Era para eu ir embora”, disse %N. “Faz tempo que não é.” Ele continua lá. Engordou.', c: 'good', fx: (G, p) => B.bond(p, 6) };
RET.env = { ic: '✉️', h: 'O envelope atrás da farinha', s: ['“É para uma emergência”', 'Tinha uma nota a mais', 'Contado duas vezes'], r: [ENV, ENV, ENV] };

cena('kx_tentacao', { w: 2.5, icon: '😄', title: 'Alguém ri das suas piadas',
  acha: comPar((G, p, c) => anosDe(G, c) >= 3 && !!G.job && !G.job.cx && !(B.sys.emprego && B.sys.emprego.aut && B.sys.emprego.aut(G)) && G.me.age >= 25 && G.me.age <= 60 && !feita(G, 'tent')),
  text: 'Chegou uma pessoa nova no trabalho, e ela ri das suas piadas. Das ruins também. Hoje perguntou se você almoça sempre sozinh[o|a].',
  op: [
    ['Dizer que às sextas almoça com %N', (G, x) => { marca(x, 'tent', 0); B.bond(x.p, 8); S('hap', 4); return bom('Não era verdade. Você ligou para %N, e na sexta passou a ser.'); }],
    ['Contar tudo em casa', (G, x) => { marca(x, 'tent', 1); B.bond(x.p, 4); return '%N ouviu até o fim e pediu para ouvir uma das piadas. Não riu. “É, gosto não se discute”, disse, e dormiu de costas, mas perto.'; }],
    ['Almoçar, só almoçar', (G, x) => { marca(x, 'tent', 2); B.bond(x.p, -2); S('hap', 4); return 'Foi só um almoço. A pessoa riu da piada do pinguim. À noite, você contou a mesma piada em casa. “Essa você contou em março”, disse %N.'; }],
    ['Esticar o almoço', (G, x) => { marca(x, 'tent', 3); S('karma', -8); S('hap', 3); return ruim('O almoço durou até abril. Depois não durou mais nada, e você ficou com a piada do pinguim.'); }, null, 'péssima ideia']
  ] });
RET.tent = { ic: '😄', h: 'Alguém que ria das suas piadas', r: [
  { d: 7, t: 'Sexta-feira. Você e %N almoçam <juntos|juntas> toda sexta desde %y. {Ele|Ela} nunca perguntou como isso começou.', c: 'good', fx: (G, p) => B.bond(p, 5) },
  { d: 6, t: 'Você contou a piada do pinguim num jantar, e %N riu. Riu mesmo, com a mão na mesa. Depois disse que era do pinguim.', fx: (G, p) => B.bond(p, 3) },
  { d: 9, t: 'Descascando uma laranja, %N perguntou se aquela pessoa que ria das suas piadas ainda trabalhava lá. Você disse que não, faz anos. {Ele|Ela} te deu a metade maior.' },
  { d: 2, t: '%N achou um recibo de almoço para <dois|duas>, de um dia em que você disse que tinha comido um sanduíche. Pôs em cima do seu travesseiro, aberto. Vocês nunca falaram disso.', c: 'bad', fx: (G, p) => { B.bond(p, -16); S('hap', -6); } }
] };

cena('kx_doenca', { w: 3, icon: '🩺', title: 'O que ele disse?',
  acha: comPar((G, p, c) => anosDe(G, c) >= 6 && (p.age >= 52 || (p.hea ?? 70) < 40) && !(c.e && c.e.doe) && !feita(G, 'doe')),
  text: 'O médico falou uma eternidade sobre os exames de %N. {Ele|Ela} fez que sim com a cabeça o tempo todo. Na saída, perguntou para você: “o que ele disse?”',
  op: [
    ['Contar, com as palavras que tiver', (G, x) => { marca(x, 'doe', 0); cuida(x.p, 10); B.bond(x.p, 11); return bom('Você contou. %N corrigiu duas palavras. Tinha entendido tudo. Só queria ouvir na sua voz.'); }],
    ['“Que vai ficar tudo bem.”', (G, x) => { marca(x, 'doe', 1); cuida(x.p, 8); B.bond(x.p, 8); return '“Ele não disse isso.” %N pegou a sua mão e andou uns metros. “Mas continua.”'; }],
    ['Parar para comer alguma coisa', (G, x) => { marca(x, 'doe', 2); cuida(x.p, 8); B.bond(x.p, 8); const c = reg(G, x.p.id); return c && c.b ? 'Vocês comeram sem falar. No último pedaço, %N disse: “então a gente vai ter que brigar por causa %D mais devagar”.' : 'Vocês comeram sem falar. No último pedaço, %N empurrou o prato para o seu lado.'; }]
  ] });
const cuida = (p, n) => { p.hea = B.clamp((p.hea ?? 60) + n); };
const BEM = { d: 4, t: 'Exames de %N: tudo no lugar. O médico falou três minutos. {Ele|Ela} perguntou se não tinha mais nada, quase com decepção.', c: 'good', fx: () => S('hap', 5) };
RET.doe = { ic: '🩺', h: 'Os quarenta minutos do médico', r: [BEM, { d: 4, t: 'Exames de %N: tudo no lugar. “O que ele disse?”, você perguntou na saída. “Que vai ficar tudo bem”, disse %N. Desta vez ele tinha dito.', c: 'good', fx: () => S('hap', 5) }, BEM] };

cena('kx_contrato', { w: 3, icon: '📃', title: 'Renovação',
  acha: comPar((G, p, c) => anosDe(G, c) >= 14 && !!c.b && !feita(G, 'con')),
  text: '%N pôs uma folha na mesa. “Contrato. Vale dez anos. Cláusula 1: a gente continua brigando por causa %D.” Tem lugar para duas assinaturas, e a caneta está sem tampa.',
  op: [
    ['Assinar sem ler', (G, x) => { marca(x, 'con', 0); B.bond(x.p, 10); S('hap', 6); return bom('“Você não leu a cláusula sete”, disse %N. Você perguntou o que ela dizia. “Tem dez anos para descobrir.”'); }],
    ['Pedir para mexer na cláusula 1', (G, x) => { marca(x, 'con', 1); B.bond(x.p, 7); S('hap', 5); return 'Negociaram até a meia-noite. A cláusula 1 ficou como estava, com uma vírgula a mais.'; }],
    ['Dizer que não precisa de papel', (G, x) => { marca(x, 'con', 2); B.bond(x.p, 3); return '%N dobrou a folha em quatro e calçou o pé da mesa. A mesa parou de balançar pela primeira vez em anos.'; }]
  ] });
RET.con = { ic: '📃', h: 'O contrato de dez anos', s: ['Assinado sem ler', 'Com uma vírgula a mais', 'Embaixo do pé da mesa'], r: [
  { d: 10, t: 'O contrato de vocês venceu hoje. Você foi enfim ler a cláusula sete. Dizia: “renova sozinho”.', c: 'good', fx: (G, p) => { B.bond(p, 6); S('hap', 6); } },
  { d: 10, t: 'O contrato de vocês venceu, e vocês renovaram por mais dez anos, com a mesma vírgula. O motivo da vírgula se perdeu.', c: 'good', fx: (G, p) => { B.bond(p, 5); S('hap', 4); } },
  { d: 10, t: 'A mesa foi embora. No lugar do pé ficou um papel dobrado em quatro: o contrato, vencido. Vocês assinaram assim mesmo.', c: 'good', fx: (G, p) => { B.bond(p, 6); S('hap', 5); } }
] };

cena('kx_quartos', { w: 2, icon: '😴', title: 'O ronco',
  acha: comPar((G, p, c) => anosDe(G, c) >= 12 && G.me.age >= 45 && p.age >= 42 && !feita(G, 'qua')),
  text: '%N propôs dormir em quartos separados, por causa do ronco. Não disse de quem.',
  op: [
    ['Aceitar', (G, x) => { marca(x, 'qua', 0); S('hea', 2); return 'Na primeira noite, vocês dormiram oito horas. Na segunda, alguém bateu na porta às onze, para perguntar se você estava dormindo bem.'; }],
    ['Gravar, para tirar a dúvida', (G, x) => { marca(x, 'qua', 1); B.bond(x.p, 7); S('hap', 6); return bom('Vocês ouviram a gravação no café da manhã. Eram dois roncos. Pareciam estar conversando.'); }],
    ['Comprar tampões de ouvido', (G, x) => { marca(x, 'qua', 2); S('hap', 2); return 'Funcionaram tão bem que o despertador tocou à toa. Nem o segundo. Nem o vizinho.'; }]
  ] });
RET.qua = { ic: '😴', h: 'O ronco', r: [
  { d: 5, t: 'Quartos separados há anos. De vez em quando %N bate na sua porta, de banho tomado, e pergunta se você está ocupad[o|a].', c: 'good', fx: (G, p) => { B.bond(p, 6); S('hap', 4); } },
  { d: 6, t: '%N passou uma noite fora. Você não dormiu. Às três, pôs para tocar a gravação do ronco.', c: 'good', fx: (G, p) => B.bond(p, 5) },
  { d: 6, t: 'Você tirou o tampão de ouvido no meio da noite, para conferir. O ronco continuava lá. Dormiu melhor.' }
] };

cena('kx_alianca', { w: 1.6, icon: '💍', title: 'No ralo', dx: 'A aliança no ralo',
  acha: comPar((G, p, c) => p.rel === 'conjuge' && anosDe(G, c) >= 2 && G.me.age <= 72 && !real(G) && !feita(G, 'ali')),
  text: 'A sua aliança caiu no ralo da pia. Faz quatro minutos. %N está na sala e perguntou se está tudo bem.',
  op: [
    ['Contar', (G, x) => { marca(x, 'ali', 0); B.bond(x.p, 7); S('hap', 3); return bom('%N veio, olhou o ralo e tirou a {dele|dela}. “Pronto. Ninguém aqui está mais casado que ninguém.” Vocês passaram a tarde desmontando a pia.'.replace('mais casado', B.gpar(x.p, 'mais casado', 'mais casada'))); }],
    [() => `Comprar outra igual (${R$(P(900))})`, (G, x) => { marca(x, 'ali', 1); B.money(-P(900)); return 'Ficou idêntica. %N não notou nada. Só elogiou o brilho.'; }, () => B.cash() >= P(900)],
    ['Enfiar a mão no ralo', (G, x) => { marca(x, 'ali', 2); S('hea', -1); B.bond(x.p, 4); return 'A sua mão ficou presa quarenta minutos. %N trouxe uma cadeira, óleo de cozinha e um jornal, e leu as notícias para você.'; }]
  ] });
RET.ali = { ic: '💍', h: 'A aliança no ralo', r: [
  { d: 9, t: 'O encanador achou uma aliança no cano da cozinha. Não é a sua. Vocês usam assim mesmo, em revezamento.' },
  { d: 9, t: '“Essa não é a original, é?”, disse %N, olhando o seu dedo. {Ele|Ela} achou a original em %y, no sifão. Estava esperando você contar.', c: 'good', fx: (G, p) => { B.bond(p, 6); S('hap', 4); } },
  { d: 7, t: '%N leu as notícias em voz alta enquanto você lavava a louça. Ficou desse jeito desde o dia do ralo.', c: 'good', fx: (G, p) => B.bond(p, 3) }
] };

// na velhice, alguém para de brigar
const TREGUA = 'Faz nove dias que %N deixa você ganhar a briga %D. Você esperou o comentário no café, no almoço e no jantar. Não veio.';
cena('kx_tregua', { w: 6, icon: '🏳️', title: 'Nove dias',
  acha: comPar((G, p, c) => G.me.age >= 60 && p.age >= 58 && !!c.b && anosDe(G, c) >= 12 && c.b[3] >= 2 && !feita(G, 'tre')),
  text: TREGUA,
  op: [
    ['Perguntar se está tudo bem', (G, x) => { marca(x, 'tre', 0); B.bond(x.p, 9); if (B.chance(0.5)) return bom('“Estou guardando fôlego”, disse %N. No dia seguinte a briga voltou, com juros. Você dormiu muito melhor.'); cuida(x.p, 9); return bom('%N disse que andava com um cansaço. Vocês marcaram um exame. Era a pressão. Com o remédio certo, a briga voltou em duas semanas.'); }],
    ['Passar para o lado {dele|dela}', (G, x) => { marca(x, 'tre', 1); const c = reg(G, x.p.id); if (c && c.b) c.b[1] = 1 - c.b[1]; B.bond(x.p, 10); S('hap', 7); return bom('Você trocou de lado. %N ficou te olhando, desconfiad{o|a}, e assumiu o seu. A briga continua, com as pessoas trocadas.'); }],
    ['Aproveitar', (G, x) => { marca(x, 'tre', 2); S('hap', -2); return 'Você ganhou por mais dois dias. No décimo segundo, ganhar já não tinha gosto de nada, e foi você quem puxou o assunto.'; }]
  ] });
RET.tre = { ic: '🏳️', h: 'Os nove dias de trégua', s: ['A briga voltou', 'Vocês trocaram de lado', 'Ganhar não teve graça'], r: [] };

// casal que começa tarde já vem com a casa pronta
cena('kx_tarde', { w: 12, icon: '☕', title: 'Duas cafeteiras',
  acha: comPar((G, p, c) => G.me.age >= 55 && p.age >= 50 && anosDe(G, c) <= 4 && !c.b && !feita(G, 'tar')),
  text: 'Vocês juntaram as casas. São duas cafeteiras, dois sofás e duas maneiras certas de fazer tudo. %N está segurando a cafeteira {dele|dela} com as duas mãos.',
  op: [
    ['Ficar com as duas', (G, x) => { marca(x, 'tar', 0); B.bond(x.p, 9); S('hap', 6); return bom('Às sete, cada <um|uma> faz o seu café. Às sete e dez vocês trocam de xícara, para provar. Os dois são ruins.'); }],
    ['Dar a sua para alguém', (G, x) => { marca(x, 'tar', 1); B.bond(x.p, 7); return 'Você deu a sua. No dia seguinte %N deu a {dele|dela}. Vocês tomaram chá uma semana, até alguém ter coragem.'; }],
    ['Continuar com duas casas', (G, x) => { marca(x, 'tar', 2); B.bond(x.p, 5); S('hap', 5); return 'De terça a quinta na sua, de sexta a domingo na {dele|dela}. Segunda é para sentir saudade.'; }]
  ] });
RET.tar = { ic: '☕', h: 'Duas cafeteiras', r: [
  { d: 3, t: 'Quebrou uma das cafeteiras. Vocês passaram a manhã discutindo qual das duas era a sobrevivente.' },
  { d: 3, t: '%N te deu uma cafeteira. Era a que você tinha dado para alguém. {Ele|Ela} foi atrás dela.', c: 'good', fx: (G, p) => { B.bond(p, 8); S('hap', 5); } },
  { d: 3, t: 'Era segunda-feira, dia de sentir saudade. %N apareceu às dez com um pão, dizendo que tinha errado o dia.', c: 'good', fx: (G, p) => { B.bond(p, 6); S('hap', 5); } }
] };

// ======================================================================
// SEPARAÇÃO
// ======================================================================
const sep = G => { const s = rd(G); if (!s) return null; const L = Object.keys(s.c).filter(id => s.c[id].s && B.npc(id)).map(id => ({ p: B.npc(id), c: s.c[id], s: s.c[id].s })); L.sort((a, b) => b.s.y - a.s.y); return L[0] || null; };
const menores = (G, s) => (s.k || []).map(id => B.npc(id)).filter(k => k && k.alive && k.age < 18);
const comEx = f => G => { const z = sep(G); if (!z || !z.p.alive) return null; const r = f(G, z.p, z.c, z.s); return r ? Object.assign({ p: z.p }, r === true ? null : r) : null; };
const nomes = L => (L.length > 1 ? L.slice(0, -1).map(k => B.first(k)).join(', ') + ' e ' + B.first(L[L.length - 1]) : B.first(L[0]));

cena('kx_guarda', { w: 14, icon: '🎒', title: 'De segunda a sexta',
  acha: comEx((G, p, c, s) => { if (s.g || G.year - s.y > 2) return null; const L = menores(G, s); return L.length ? { k: L.sort((a, b) => b.age - a.age)[0], n: L.length } : null; }),
  text: (G, x) => `Vocês combinaram tudo num papel, menos a parte difícil: onde ${x.n > 1 ? nomes(menores(G, reg(G, x.p.id).s)) + ' dormem' : '%K dorme'} de segunda a sexta.`,
  op: [
    ['Uma semana em cada casa', (G, x) => { guarda(G, x, 's'); return x.n > 1 ? 'Cada criança ganhou duas escovas de dentes e uma mochila que nunca é desfeita.' : '%K ganhou duas escovas de dentes e uma mochila que nunca é desfeita.'; }],
    ['Comigo', (G, x) => { guarda(G, x, 'c'); B.bond(x.p, -4); return `%N fica com os fins de semana e manda ${R$(P(3600) * x.n)} por ano de pensão. Na primeira sexta, você arrumou ${x.n > 1 ? 'as mochilas' : 'a mochila'} e desarrumou, para parecer natural.`; }],
    ['Com %N', (G, x) => { guarda(G, x, 'l'); B.bond(x.p, 5); S('hap', -6); return `Você fica com os fins de semana e paga ${R$(P(3600) * x.n)} por ano de pensão, até os dezoito. Na segunda-feira, pôs ${x.n > 1 ? 'pratos demais' : 'dois pratos'} na mesa.`; }],
    ['Perguntar a %K', (G, x) => { guarda(G, x, 's'); B.bond(x.k, 5); return '%K olhou para <um|uma>, olhou para <o outro|a outra> e disse que queria era não ter que responder. Vocês decidiram: uma semana em cada casa.'.replace('<um|uma>', B.gpar(x.p, 'um', 'uma')); }, (G, x) => x.k && x.k.age >= 9]
  ] });
const guarda = (G, x, g) => { const c = reg(G, x.p.id); if (c && c.s) { c.s.g = g; c.s.gy = G.year; } };

cena('kx_divide', { w: 9, icon: '📦', title: 'A última caixa',
  acha: comEx((G, p, c, s) => !!c.b && s.dv == null && G.year - s.y <= 1 && !B.partner()),
  text: 'Vocês dividiram a casa. Os livros, as panelas e as contas foram fáceis. Em cima da mesa sobrou uma coisa só: %O.',
  op: [
    ['Ficar com isso', (G, x) => { divide(G, x, 0); return 'Ficou com você. Na casa nova, ocupa mais lugar do que ocupava.'; }],
    ['Deixar com %N', (G, x) => { divide(G, x, 1); B.bond(x.p, 9); S('karma', 2); return '“Tem certeza?”, disse %N. Foi a primeira gentileza do mês, e ninguém soube onde pôr.'; }],
    ['Tirar no par ou ímpar', (G, x) => { divide(G, x, 2); B.bond(x.p, 6); S('hap', 2); return 'Deu par. Pediram melhor de três, depois melhor de cinco. Às seis da tarde vocês ainda estavam jogando.'; }]
  ] });
const divide = (G, x, i) => { const c = reg(G, x.p.id); if (c && c.s) { c.s.dv = i; c.s.dy = G.year; } };

cena('kx_amigo', { w: 4, icon: '📞', title: 'O pernil',
  acha: comEx((G, p, c, s) => p.rel === 'excon' && !s.am && G.year - s.y >= 4 && (p.bond ?? 30) >= 15 && !real(G)),
  text: (G, x) => `%N ligou. Queria saber quanto tempo o pernil fica no forno. Vocês se separaram faz ${B.anos(G.year - reg(G, x.p.id).s.y)}, e {ele|ela} ainda queima o pernil.`,
  op: [
    ['Explicar', (G, x) => { amigo(G, x, 1); B.bond(x.p, 22); S('hap', 5); return bom(reg(G, x.p.id).b ? 'Antes de desligar, %N perguntou como andava a história %D. “Agora é do meu jeito”, você disse. “Imagino”, disse {ele|ela}. Desligaram na hora certa.' : 'Antes de desligar, %N perguntou se você estava bem. Você estava. Desligaram na hora certa.'); }],
    ['Explicar errado', (G, x) => { amigo(G, x, 2); B.bond(x.p, 12); S('hap', 6); return 'Você disse sete horas. No domingo chegou a foto de um carvão com louro. Embaixo: “ficou igual ao seu”.'; }],
    ['Dizer que está de saída', (G, x) => { amigo(G, x, 3); S('hap', -3); return 'Você não estava de saída. Ficou em pé no corredor, de chave na mão, até a hora em que estaria voltando.'; }]
  ] });
const amigo = (G, x, i) => { const c = reg(G, x.p.id); if (c && c.s) { c.s.am = i; c.s.ay = G.year; } };

cena('kx_volta', { w: 7, icon: '🚪', title: 'Uma obra em casa',
  acha: comEx((G, p, c, s) => !B.partner() && G.me.age >= 52 && p.age >= 48 && ['excon', 'ex'].includes(p.rel) && !s.vt && G.year - s.y >= 7 && (p.bond ?? 0) >= 35 && (!s.nx || G.year - s.nx >= 8) && !real(G) && !(G.pq && G.pq.nao)),
  text: '%N está na sua porta, de mala. A casa {dele|dela} está em obras, “coisa de uma semana”. Pelo tamanho da mala, vão trocar até o telhado.',
  op: [
    ['Deixar entrar', (G, x) => { const c = reg(G, x.p.id), p = x.p, kk = B.kids().filter(k => k.age >= 14)[0]; p.rel = 'namorado'; p.together = 0; p.livesWith = true; p.cheating = false; p.bond = Math.max(62, p.bond || 0); if (c && c.s) c.s.vt = 1; S('hap', 12); B.memory(`Abriu a porta para ${B.first(p)} outra vez`, '🚪', p.id); if (kk) x.k = kk; return bom('Faz um mês que a obra está quase pronta. Ninguém perguntou da obra.' + (kk ? ' %K veio almoçar, viu a mala no quarto e comeu sem dizer nada, sorrindo para o prato.' : '')); }],
    ['Ir ver essa obra', (G, x) => { const c = reg(G, x.p.id); if (c && c.s) c.s.vt = 1; B.bond(x.p, 20); S('hap', 7); return bom('Não havia obra nenhuma. Vocês pintaram uma parede mesmo assim, para ter. Ficou de um verde que nenhum dos dois queria.'.replace('nenhum dos dois', B.gpar(x.p, 'nenhum dos dois', 'nenhuma das duas'))); }],
    ['Indicar um hotel', (G, x) => { const c = reg(G, x.p.id); if (c && c.s) c.s.vt = 1; B.bond(x.p, -4); S('hap', -2); return 'Você indicou um bom, com café da manhã. Às sete, %N mandou uma foto da mesa. Tinham posto duas xícaras.'; }]
  ] });

KX.saiu = (G, p) => { B.npcs('enteado').forEach(e => { if (e.kx && e.kx.p === p.id && (e.bond ?? 0) < 50) e.rel = 'conhecido'; }); };

// ---------- o que o diário conta de quem se separou ----------
const LEMBRA = {
  s: '%K contou, rindo, que até hoje tem duas escovas de dentes. Mora numa casa só. “Vai que é semana da outra.”',
  c: '%K contou que se lembra das sextas, com você arrumando a mochila três vezes. “Eu desarrumava no elevador.”',
  l: '%K disse que segunda-feira era o seu pior dia. Você perguntou como dava para saber. “Você ligava às sete e não dizia nada.”'
};
const DIA = {
  s: ['Semana sem %K. Você pôs dois pratos na mesa, percebeu e comeu no segundo também.', '%K esqueceu o caderno na outra casa. A troca foi numa esquina, com o pacote no meio, sem ninguém sair do lugar primeiro.'],
  c: ['Domingo à noite, %K voltou da casa de %N com um corte de cabelo novo. Você disse que ficou bom. Tinha ficado.', '%K tem uma escova de dentes na sua casa e outra na de %N. A de lá é mais bonita. Você só comentou.'],
  l: ['Você ligou na segunda-feira às sete, como sempre, e não tinha nada para dizer. %K também não. Ficaram uns minutos assim.', 'Sexta-feira. %K chegou de mochila. Você já tinha arrumado a cama três vezes.']
};
KX.separado = G => {
  const z = sep(G); if (!z) return null;
  const { p, c, s } = z, d = G.year - s.y, folga = st(G).ly == null ? 9 : G.year - st(G).ly, k = menores(G, s)[0], varios = menores(G, s).length > 1, o = { a: c.t }, vivo = p.alive;
  const X = (t, kk) => tx(t, G, p, c, Object.assign({ k: kk }, o));
  if (!s.d && d <= 2 && (k || !B.partner())) return { ja: 1, fn: () => { s.d = G.year; return X(k ? B.freshPick('kx_dm', ['Primeiro domingo sem %M. Você cozinhou, pôs a mesa e comeu em pé, na pia, para não contar as cadeiras.', 'Primeiro domingo sem %M. Você arrumou o quarto que já estava arrumado e deixou um brinquedo fora do lugar.'.replace('um brinquedo', k.age < 12 ? 'um brinquedo' : 'um tênis')]).replace('%M', nomes(menores(G, s))) : B.freshPick('kx_ds', ['Primeiro domingo sozinh[o|a]. Antes do almoço você já tinha lavado o banheiro, ligado para duas pessoas e cochilado. Ainda era cedo.', 'Primeiro domingo sozinh[o|a]. Você fez meia receita de macarrão. Meio ovo é uma coisa difícil de medir.', 'Primeiro domingo sozinh[o|a]. Você comprou um jornal só para ter alguém lendo na sala.']), k); } };
  if (k && !s.g && d >= 2) return { ja: 1, fn: () => { s.g = 's'; s.gy = G.year; return X(`Você e %N combinaram uma semana em cada casa. ${varios ? 'Cada criança' : '%K'} ganhou duas escovas de dentes e uma mochila que nunca é desfeita.`, k); } };
  const sozinho = !B.partner();
  if (c.b && !s.n && d >= 1 && d <= 4 && sozinho && s.d !== G.year) return { ja: 1, fn: () => { s.n = 1; return X(BR[c.b[0]].sep); } };
  const e = B.npcs('enteado').find(x => x.kx && x.kx.p === p.id && !x.kx.f && (x.bond ?? 0) >= 50);
  if (e && d >= 1 && d < 4) return { ja: 1, cl: 'good', fn: () => { e.kx.f = 1; return X('Você se separou de %N. %K avisou que não se separou de ninguém e que vem no domingo.', e); } };
  if (s.dv === 1 && !s.dr && vivo && d >= 5) return { ja: 1, fn: () => { s.dr = 1; B.bond(p, 5); return X('%N mandou uma foto sem legenda: %O, em uso, noutra casa.'); } };
  const cs = c.b && vivo && !s.ca && B.kids().find(q => q.married && !(s.mk || []).includes(q.id) && q.age >= 18);
  if (cs) return { ja: 1, cl: 'good', fn: () => { s.ca = 1; B.bond(p, 6); return X('Chegou o vídeo do casamento de %K. Tinham posto você e %N na mesma mesa, e vocês brigaram por causa %D até o bolo. %K disse que foi o melhor presente.', cs); } };
  const gr = !s.lm && s.g && d >= 5 && (s.k || []).map(id => B.npc(id)).find(q => q && q.alive && q.age >= 20 && (q.bond ?? 50) >= 25);
  if (gr && folga >= 2) return { ja: 1, fn: () => { s.lm = 1; return X(LEMBRA[s.g], gr); } };
  if (k && s.g && (s.dd | 0) < 2 && G.year - (s.dq || s.gy || s.y) >= 2 && B.chance(0.5)) return { ja: folga >= 3, fn: () => { const i = s.dd | 0; s.dd = i + 1; s.dq = G.year; return X(DIA[s.g][i], k); } };
  if (c.b && vivo && !s.nx && !s.vt && p.age < 70 && d >= 3 && d <= 15 && B.chance(0.09)) return { ja: folga >= 3, fn: () => { s.nx = G.year; return X(`Contaram que %N está com outra pessoa. Parece que ${BR[c.b[0]].ig[c.b[1]]}. Igual a você.`); } };
  return null;
};
// pensão: a parte de cada casa, até os dezoito
KX.ano = G => {
  const s = rd(G); if (!s || G.prison) return;
  for (const id of Object.keys(s.c)) {
    const z = s.c[id].s, p = B.npc(id); if (!z || !p || !p.alive || (z.g !== 'l' && z.g !== 'c') || z.gy === G.year) continue;
    const n = menores(G, z).length, v = P(3600) * n; if (!n) continue;
    if (z.g === 'l') { if (G.money > v) B.money(-v); } else B.money(v);
  }
};

// ======================================================================
// ENTEADOS
// ======================================================================
cena('kx_enteado', { w: 5, icon: '👟', title: 'Até que horas você fica?',
  acha: G => {
    const p = B.partner(); if (!p || !livre(G) || real(G) || p.away || G.me.age < 27 || p.age < 27 || p.age > 56 || (p.together || 0) > 4 || p.married != null && G.me.age - p.married > 3 || B.npcs('enteado').length || (G.kx && G.kx.et)) return null;
    if (B.kids().some(k => k.otherParent === p.id) || B.npcs('filho').some(k => k.age < 2)) return null;
    const s = st(G); if (s.en && s.en[0] === p.id) { if (s.en[1] === 0) return null; } else s.en = [p.id, B.chance(p.age >= 33 ? 0.4 : 0.15) ? 1 : 0];
    if (!s.en[1]) return null;
    if (!s.en[2]) { const g = B.chance(0.5) ? 'm' : 'f'; s.en[2] = { g, first: B.freshName(g, G.country || 'BR'), age: B.rand(5, Math.min(12, p.age - 20)) }; }
    return { p, k: s.en[2] };
  },
  text: (G, x) => `%N te apresentou %K, de ${B.anos(x.k.age)}, {filho|filha} de outro casamento. %K olhou para você, olhou para o seu sapato e perguntou até que horas você fica.`.replace('{filho|filha}', x.k.g === 'f' ? 'filha' : 'filho'),
  op: [
    ['“Até as oito.”', (G, x) => { entra(G, x, 0, 46); return bom('Às oito em ponto, %K abriu a porta para você sair. No sábado seguinte, perguntou se não dava para ser oito e meia.'); }],
    ['Dar o presente que você trouxe', (G, x) => { entra(G, x, 1, 42); return 'Era um quebra-cabeça de quinhentas peças. %K agradeceu e montou só a borda. “O resto, quando eu te conhecer melhor.”'; }],
    ['Perguntar o que (ele/ela) acha do sapato', (G, x) => { entra(G, x, 2, 44); return '“Já vi piores”, disse %K. Pensou um pouco. “Não lembro onde.” %N respirou pela primeira vez em dez minutos.'; }]
  ] });
const entra = (G, x, i, b) => {
  const n = B.newNpc({ rel: 'enteado', g: x.k.g, first: x.k.first, last: x.p.last, age: x.k.age, bond: b });
  n.kx = { p: x.p.id, a: i, y: G.year, t: 0 }; const s = st(G); s.et = 1; delete s.en;
  B.bond(x.p, 7); S('hap', 4); x.k = n;
};
const meuEnt = (G, a, b) => { const p = B.partner(); return p && B.npcs('enteado').find(e => e.kx && e.kx.p === p.id && e.age >= a && e.age <= b && (!B.perto || B.perto(e))); };
cena('kx_enteado2', { w: 6, icon: '🔊', title: 'O som',
  acha: G => { const e = meuEnt(G, 13, 17); return e && !e.kx.q ? { p: B.partner(), k: e } : null; },
  text: () => `Você pediu a %K para baixar o som. “Você não é ${B.g('meu pai', 'minha mãe')}.” A casa inteira ouviu. Na cozinha, %N parou com a colher no ar.`,
  op: [
    ['“Não. Mas baixa o som.”', (G, x) => { x.k.kx.q = 1; B.bond(x.k, 10); S('hap', 2); return bom('%K baixou dois números. No dia seguinte avisou que ia chegar tarde. Avisou você.'); }],
    ['Deixar com %N', (G, x) => { x.k.kx.q = 2; B.bond(x.k, 3); return '%N subiu e desceu. O som baixou. À noite tinha um prato seu guardado no forno, com um papel: “não é nada pessoal”.'; }],
    ['Aumentar o rádio da sala', (G, x) => { x.k.kx.q = 3; B.bond(x.k, 7); S('hap', 4); return 'Durou quarenta minutos. O vizinho mandou uma carta para “os adolescentes”. %K colou na geladeira, do lado dos seus óculos.'; }]
  ] });
KX.soltos = G => {
  const p = B.partner(), folga = st(G).ly == null ? 9 : G.year - st(G).ly; if (!p || folga < 2) return null;
  const e = B.npcs('enteado').find(x => x.kx && x.kx.p === p.id && (!B.perto || B.perto(x))); if (!e) return null;
  const c = reg(G, p.id), X = t => tx(t, G, p, c, { k: e }), z = e.kx;
  if ((z.t | 0) < 1 && e.age >= 6 && e.age <= 12 && G.year - z.y >= 1) return { ja: 1, fn: () => { z.t = 1; B.bond(e, 5); return X(z.a === 1 ? 'O quebra-cabeça de %K saiu da borda. Falta um pedaço no meio, do tamanho de uma pessoa.' : 'No desenho da família, %K pôs você. No canto, com um sapato enorme. No ano passado não estava.'); } };
  if ((z.t | 0) < 2 && e.age >= 18 && e.age <= 40 && (e.bond ?? 0) >= 45) return { ja: 1, cl: 'good', fn: () => { z.t = 2; B.bond(e, 8); S('hap', 6); B.memory(`${B.first(e)} disse “${B.g('meu pai', 'minha mãe')}” na frente de todo mundo`, '👟', e.id); return X(B.g('%K apresentou você a uma professora: “esse é o meu pai”. Parou, fez a conta. “O outro também é.”', '%K apresentou você a uma professora: “essa é a minha mãe”. Parou, fez a conta. “A outra também é.”')); } };
  return null;
};

// ======================================================================
// A VAGA: nenhum popup a mais. A cena entra no lugar de um popup morno que já ia sair
// ======================================================================
// de casal, e sem memória nenhuma: quase sempre cedem
const MORNO = KX.MORNO = new Set('a_dr_casal rl_sonho_traicao a_ciumes a_viagem_casal hol_namor_casal rl_ciume_colega a_tentacao a_mensagens_suspeitas rl_spoiler rl_dupla_encontro a_bodas rl_ninho_vazio hol_natal_sogra rl_sogra_palpite rl_sogro_churrasco a_sogra_almoco rl_recomecar a_ex_oi_sumida'.split(' '));
// de ninguém em especial: cedem às vezes
const GERAL = KX.GERAL = new Set('rz_promo_mercado rz_fila_banco rz_onibus_lotado rz_cobrador_troco rz_troco_bala rz_falta_luz rz_zap_audio rz_black_friday rz_vendedor_trem rz_vendedor_panela rz_bingo rz_onda_calor rz_mau_olhado rz_pombo_escolheu rz_enquete_bairro rz_golpe_boleto rz_pix_engano rz_visita_inesperada rz_testemunha_ponto rz_galo rz_tampinha rz_reporter_tv rz_foto_documento a_golpe_link a_dieta_moda a_academia a_motorista_app a_piramide a_fake_news_tia a_dor_costas a_celular_idoso a_assembleia_condominio a_carteira a_golpe_pix a_central_falsa w_golpe_ligacao md_consorcio md_grupo_familia md_smartwatch hm_nb_vaga hm_conta_luz fz_loja_falsa fz_pix_engano hol_rev_metas hol_pascoa_ovo hol_halloween_festa ya_assinaturas ya_encomenda ya_conta_bar ya_vaga_falsa ol_senha ol_pix ol_fila_briga ol_golpe_parente ol_fake_news sn_celular'.split(' '));
const URGENTE = { kx_guarda: 1, kx_divide: 1, kx_ninho: 1, kx_tarde: 1 };
// as cenas das últimas vidas esperam a vez: B.meta.kx = [ids, da mais nova para a mais velha]
const vistas = () => (B.meta && Array.isArray(B.meta.kx) ? B.meta.kx : []);
const viu = id => { if (!B.meta || id === 'kx_briga' || id === 'kx_mania') return; B.meta.kx = [id].concat(vistas().filter(x => x !== id)).slice(0, 12); };
const peso = id => { const i = vistas().indexOf(id); return C[id].w * (i < 0 ? 1 : i < 7 ? 0.2 : 0.5); };
// guarda, última caixa, casas juntas e enteado têm prazo curto: aceitam a vaga de qualquer popup avulso do dia a dia (nunca começo de história)
const PRAZO = ['kx_guarda', 'kx_divide', 'kx_tarde', 'kx_enteado'];
const AVULSO = /^(rz|ol|md|ya)_.*[^\d]$/;
const prontas = G => { dentro = true; try { return Object.keys(C).filter(id => C[id].acha(G)); } finally { dentro = false; } };
const escolhe = (G, e, geral, prazo) => {
  const s = rd(G), L = prazo ? prontas(G).filter(id => PRAZO.includes(id)) : prontas(G); if (!L.length) return null;
  if (prazo) return s && s.py === G.year ? null : C[L.sort((a, b) => PRAZO.indexOf(a) - PRAZO.indexOf(b))[0]];
  const urg = L.some(id => URGENTE[id]), ha = s && s.py != null ? G.year - s.py : 99;
  if (ha < (urg ? 1 : 2)) return null; // no máximo uma cena por ano: a resposta da primeira ainda está na fila
  if (geral && !urg && !(L.includes('kx_briga') ? B.chance(0.8) : ha >= 4 ? B.chance(0.42) : B.chance(0.16))) return null;
  if (e.id === 'rl_ninho_vazio' && L.includes('kx_ninho')) return C.kx_ninho;
  if (e.id === 'a_tentacao' && L.includes('kx_tentacao')) return C.kx_tentacao;
  // cena que saiu na vida passada, sozinha na fila, às vezes deixa o lugar para o popup de sempre
  if (!urg && L.every(id => id === 'kx_mania' || vistas().slice(0, 7).includes(id)) && B.chance(0.6)) return null;
  return C[B.pickW(L, peso)];
};
const fire0 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (e && e.choices && !force && !e.chain && G && G.me && G.me.age >= 18 && (MORNO.has(e.id) || GERAL.has(e.id) || AVULSO.test(e.id)) && livre(G)) {
    try {
      const z = KX.luto(G) ? null : escolhe(G, e, GERAL.has(e.id), !MORNO.has(e.id) && !GERAL.has(e.id));
      if (z) { dentro = true; let ok = false; try { ok = fire0.call(B, z.ev, true); } finally { dentro = false; } if (ok) { viu(z.ev.id); if (MORNO.has(e.id) || GERAL.has(e.id)) G.evDone[e.id] = G.me.age; /* o avulso só é adiado: volta outro ano */ st(G).py = G.year; return true; } }
    } catch (er) { console.error('kx vaga', er); }
  }
  return fire0.apply(this, arguments);
};
KX.prontas = prontas;
})();
