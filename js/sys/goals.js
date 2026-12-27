/* BoboLife — metas do ano (resolução de Ano-Novo): escolha 1 de 3 metas e veja se dura até o Carnaval */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const GL = B.sys.goals = {};

// ---------- gancho: ações do ano que passou ----------
// O +1 ano zera G.yr (e com ele B.used) ANTES de rodar os hooks. Para medir as metas, guardamos uma cópia de
// G.yr.acts (e da nota) em G.yrLast logo antes do reset. Mesmo bloco em growth.js: quem carregar primeiro instala.
if (!B._yrLastHook && typeof B.ageUp === 'function') {
  B._yrLastHook = true;
  const ageUp0 = B.ageUp;
  B.ageUp = function () {
    const G = B.G;
    if (G && G.me && !G.dead && !(G._queue && G._queue.length)) {
      G.yrLast = { age: G.me.age, acts: Object.assign({}, (G.yr && G.yr.acts) || {}), grade: G.edu ? G.edu.grade : 0, stage: G.edu ? G.edu.stage : 'none' };
    }
    return ageUp0.apply(this, arguments);
  };
}
B.usedLast = B.usedLast || (id => { const y = B.G && B.G.yrLast; return (y && y.acts && y.acts[id]) || 0; });

// ---------- estado (G.gl) ----------
// cur: meta atual { id, a: idade em que escolheu, y: ano, n: nome, i: ícone, ...parâmetros e base }
// off: idade da última oferta (nunca 2 anos seguidos) · h: histórico curto · w/n: cumpridas/total
const st = () => B.G.gl || (B.G.gl = { cur: null, off: -9, h: [], w: 0, n: 0 });
GL.state = st;
const P = 0.5; // chance de oferecer quando pode (com o intervalo mínimo de 3 anos, dá ~1 oferta a cada 4-5 anos — leve)

const sum = (A, keys) => {
  let n = 0;
  for (const k of keys) {
    if (k.endsWith('_')) { for (const x in A) if (x.startsWith(k)) n += A[x] || 0; }
    else n += A[k] || 0;
  }
  return n;
};
const nice = v => { const s = v < 2000 ? 100 : v < 10000 ? 500 : v < 100000 ? 1000 : 10000; return Math.max(s, Math.round(v / s) * s); };
const inBasic = G => ['fund', 'medio'].includes(G.edu.stage);
const inAny = G => ['fund', 'medio', 'facul', 'tecnico', 'pos'].includes(G.edu.stage);
const jobOk = G => { const j = G.job; if (!j || j.custom) return null; const d = B.jobDef(j.id); return d ? { j, d } : null; };
const salR = G => { try { return B.sys.career.salary(G) / (G.cpi || 1); } catch (e) { return 0; } };
const famIds = () => B.npcs(['mae', 'pai', 'irmao', 'avo']).filter(p => !p.away && p.age >= 4).map(p => p.id);
const lower = s => s ? s[0].toLowerCase() + s.slice(1) : s;
const pf = (n, one, many) => n === 1 ? one : many;

/* Metas. ok(G): disponível agora · mk(G): parâmetros sorteados na oferta ({} ou null = indisponível) · n(c): nome
   base(G, c): retrato no momento da escolha · prog(G, c, A): [feito, alvo] · done(G, c, A, fim): cumpriu? (padrão: feito >= alvo)
   A = contagem de ações do ano (G.yr.acts durante o ano; cópia G.yrLast no balanço) · how: onde fazer · rw: recompensa leve. */
const D = [
  { id: 'ler', icon: '📚', min: 10, n: () => 'Ler 3 livros', how: 'Ações → Mente & corpo',
    base: G => ({ b: G.flags.books || 0 }), prog: (G, c) => [Math.max(0, (G.flags.books || 0) - c.b), 3],
    rw: () => B.stat('int', 3), win: () => B.freshPick('gl_w_ler', ['Você até usou a palavra "outrossim" numa conversa.', 'O terceiro você terminou no banheiro, com as pernas dormentes.', 'A moça da biblioteca já separa os próximos.', 'Você contou o final para quem não perguntou.']),
    fail: () => B.freshPick('gl_f_ler', ['Sua meta de leitura parou na página 12 do primeiro livro.', 'O marcador de página continua no capítulo 1, firme como um monumento.', 'Você comprou os três livros da meta. Estão lindos na estante, um do lado do outro, ainda no plástico.', 'Você leu a orelha, a contracapa e a dedicatória. O miolo ficou para o ano que vem.', 'O livro foi à praia, ao médico e ao banheiro. Viajou mais do que foi lido.']) },
  { id: 'treino', icon: '🏋️', min: 10, ok: G => G.me.age < 75 && G.me.hea >= 40, mk: G => G.me.age < 12 ? { k: 2, kid: 1 } : { k: 3 }, n: c => c.kid ? 'Correr no parque 2 vezes' : 'Treinar 3 vezes (academia ou corrida)', how: 'Ações → Mente & corpo',
    prog: (G, c, A) => [c.kid ? (A.run || 0) : (A.gym || 0) + (A.run || 0), c.k],
    rw: () => { B.stat('hea', 4); B.stat('look', 2); }, win: () => B.freshPick('gl_w_treino', ['O espelho da academia já te reconhece.', 'Subiu a escada sem parar no meio. Parou em cima, mas aí não conta.', 'Você descobriu um músculo novo. Dói.', 'O instrutor aprendeu o seu nome e a sua desculpa.']),
    fail: c => c.kid ? B.freshPick('gl_f_corre', ['Sua meta de correr no parque perdeu para o videogame. Por WO.', 'Você ia correr no parque. Correu até o carrinho de picolé e considerou a prova encerrada.']) : B.freshPick('gl_f_treino', ['Sua meta de academia durou até 3 de janeiro.', 'Você pagou a academia o ano inteiro e foi uma vez. Para tirar foto.', 'O tênis de corrida continua branquinho. Você usa para ir à padaria, devagar.', 'Você decorou o caminho da academia de tanto passar na frente dela, de carro.', 'A moça da recepção da academia mandou uma mensagem: "Está tudo bem com você?"']) },
  { id: 'grana', icon: '💰', min: 16, w: 1.2, ok: G => G.money >= 0 && (!!jobOk(G) || (G.me.age >= 18 && G.money >= B.price(2000))),
    // quem já tem 30 vezes o alvo na conta não precisa de meta de poupar (seria cumprida sem querer)
    mk: G => { const s = jobOk(G) ? B.sys.career.salary(G) * 0.12 : B.price(2500), x = nice(Math.max(B.price(1000), s)); return G.money > x * 30 ? null : { x }; },
    n: c => `Juntar ${B.fmt(c.x)}`, how: 'Gaste menos do que ganha (hora extra ajuda)', money: true,
    base: G => ({ b: G.money + (G.kidSave || 0) }), prog: (G, c) => [Math.max(0, G.money + (G.kidSave || 0) - c.b), c.x],
    done: (G, c) => G.money + (G.kidSave || 0) > 0 && G.money + (G.kidSave || 0) - c.b >= c.x, // no vermelho, não conta como "juntar"
    rw: () => B.stat('int', 1), win: c => `Você juntou ${B.fmt(c.x)} e nem precisou vender um rim.`,
    fail: () => B.freshPick('gl_f_grana', ['Sua meta de poupar morreu na primeira promoção relâmpago.', 'O dinheiro que ia para a poupança foi para o delivery. Todo ele.', 'Você fez a planilha da economia, com cores e gráfico. A planilha ficou ótima. O saldo, nem tanto.', 'Todo mês sobrava um pouquinho. Todo mês alguma coisa quebrava, exatamente desse preço.']) },
  { id: 'nota80', icon: '📝', min: 10, w: 1.5, ok: G => inAny(G) && G.edu.grade >= 60 && G.edu.grade <= 80, n: () => 'Tirar nota acima de 8,0', how: 'Carreira → Estudar mais e Fazer prova',
    prog: (G, c, A, fim) => [fim ? Math.max(G.edu.grade, (G.yrLast && G.yrLast.age === c.a ? G.yrLast.grade : 0)) : G.edu.grade, 81], grade: true,
    rw: () => B.stat('int', 3), win: () => B.osPais() + ' imprimiram o boletim e colaram na geladeira.',
    fail: () => B.freshPick('gl_f_n80', ['A meta era nota acima de 8. O boletim discordou.', 'Você prometeu um boletim acima de 8. Ele veio bem abaixo, com cara de quem não foi avisado.', 'Nota acima de 8 era a meta. O conselho de classe até sorriu, com carinho.']) },
  { id: 'notaup', icon: '📈', min: 10, w: 1.3, ok: G => inAny(G) && G.edu.grade < 60, mk: G => ({ x: Math.min(75, Math.round(G.edu.grade) + 12) }),
    n: c => `Subir a nota para ${(c.x / 10).toFixed(1).replace('.', ',')}`, how: 'Carreira → Estudar mais e Fazer prova', grade: true,
    prog: (G, c, A, fim) => [fim ? Math.max(G.edu.grade, (G.yrLast && G.yrLast.age === c.a ? G.yrLast.grade : 0)) : G.edu.grade, c.x],
    rw: () => B.stat('int', 2), win: () => 'A professora até escreveu "parabéns" no boletim. Com ponto de exclamação!',
    fail: () => B.freshPick('gl_f_nota', ['Sua nota não subiu. O caderno ficou limpinho, intocado, novinho em folha.', 'Você comprou marca-texto de seis cores para subir a nota. O caderno ficou lindo; a nota, igual.', 'A meta era subir a nota. Ela preferiu ficar onde estava, na sombra.']) },
  { id: 'amigo', icon: '🤝', min: 10, n: () => 'Fazer um amigo novo', how: 'Pessoas → fazer amigos',
    base: () => ({ ids: B.friends().map(p => p.id) }), prog: (G, c) => [B.friends().some(p => !c.ids.includes(p.id)) ? 1 : 0, 1],
    rw: () => B.stat('hap', 2), win: c => { const p = B.friends().find(x => !c.ids.includes(x.id)); return p ? `Você e ${B.first(p)} já até têm piada interna.` : 'Você fez amizade nova e já tem piada interna.'; },
    fail: () => B.freshPick('gl_f_amigo', ['Sua meta de fazer amigos esbarrou num detalhe: sair de casa.', 'Você ia fazer um amigo novo. Chegou a dizer "bora marcar" para um monte de gente, e parou aí.', 'A meta era um amigo novo. O entregador de pizza já sabe o seu nome, mas não valeu como prova.']) },
  { id: 'avo', icon: '👵', min: 10, w: 1.2, ok: G => B.npcs('avo').some(p => !p.away) && !(G.me.age < 18 && !B.parents().some(p => !p.away)), // criado pela avó não vai visitar a avó
   
    mk: () => { const p = B.npcs('avo').filter(x => !x.away).sort((a, b) => a.bond - b.bond)[0]; return p ? { pid: p.id, nm: B.first(p), f: p.g === 'f' ? 1 : 0 } : null; },
    n: c => `Visitar ${c.f ? 'a vó' : 'o vô'} ${c.nm}`, how: 'Pessoas → conversar ou passar tempo juntos',
    prog: (G, c, A) => [Math.min(2, sum(A, ['spend_' + c.pid, 'talk_' + c.pid, 'gift_' + c.pid, 'hug_' + c.pid, 'care_' + c.pid])), 2],
    rw: (G, c) => { const p = B.npc(c.pid); if (p) B.bond(p, 8); B.stat('karma', 1); },
    win: c => `Você voltou da casa ${c.f ? 'da vó' : 'do vô'} com um pote de sorvete cheio de feijão e o coração quentinho.`,
    fail: (c, G) => { const p = B.npc(c.pid); return p && !p.alive ? `Você não chegou a visitar ${c.f ? 'a vó' : 'o vô'} ${c.nm} este ano. Fica a lição: visite quem você ama enquanto dá.` : B.freshPick('mt_vo', [`Você ia visitar ${c.f ? 'a vó' : 'o vô'} ${c.nm} "no fim de semana". Foram 52 fins de semana.`, `${c.f ? 'A vó' : 'O vô'} ${c.nm} guardou o último pedaço de bolo para você até quarta. Na quinta, comeu.`, `A visita ${c.f ? 'à vó' : 'ao vô'} ${c.nm} virou ligação, a ligação virou áudio, e o áudio tinha onze segundos.`]); } },
  { id: 'aula', icon: '🏫', min: 12, ok: G => inBasic(G), n: () => 'Não matar aula', how: 'É só não clicar em "Matar aula"',
    prog: (G, c, A) => [A.skip ? 0 : 1, 1], show: (G, c, A) => A.skip ? `Já matou ${A.skip}x` : 'Nenhuma aula matada até agora',
    rw: G => { B.stat('int', 2); G.edu.grade = B.clamp(G.edu.grade + 3); }, win: () => 'Ano inteiro sem matar aula. A coordenação estranhou e ligou para saber se estava tudo bem.',
    fail: () => B.freshPick('gl_f_aula', ['Sua meta de não matar aula durou até o primeiro dia de sol.', 'Você ia parar de matar aula. Aí abriram um fliperama na rua da escola.']) },
  { id: 'promo', icon: '📈', min: 16, w: 1.3, ok: G => { const o = jobOk(G); return !!o && o.j.lvl < o.d.ladder.length - 1 && (o.j.perf || 0) >= 68 && (o.j.yrsLvl || 0) >= 1; },
    n: () => 'Ganhar uma promoção', how: 'Carreira → trabalhar mais duro',
    base: G => ({ jid: G.job.id, lvl: G.job.lvl, sal: salR(G) }),
    prog: (G, c) => [G.job && ((G.job.id === c.jid && G.job.lvl > c.lvl) || (G.job.id !== c.jid && salR(G) >= c.sal * 1.15)) ? 1 : 0, 1],
    show: G => G.job ? `Desempenho atual: ${G.job.perf}%` : 'Sem emprego no momento',
    rw: () => B.stat('hap', 3), win: () => (B.temFirma() ? 'A meta virou crachá novo.' : 'A meta virou placa nova na porta.'),
    fail: () => B.G.job && !B.temFirma() ? B.freshPick('gl_f_promo_a', ['A freguesia continuou do mesmo tamanho. Você também.', 'Você não subiu de nível este ano. Reclamou com a chefia, que é você, e a chefia prometeu ver.', 'A placa nova na porta ficou para o ano que vem. A tinta já está comprada.', 'Você se avaliou, se deu nota sete e pediu mais empenho.']) : B.freshPick('gl_f_promo', ['A promoção não veio. Mas você ganhou uma caneca escrito "Colaborador do mês" (de março).', 'Sua promoção ficou para o próximo ciclo de avaliação. O próximo ciclo ficou para o seguinte.', 'A promoção saiu, só que para a mesa do lado. Você assinou o cartão de parabéns.', 'O chefe disse que você "já está quase lá". Não quis dizer onde fica.']) },
  { id: 'aumento', icon: '💵', min: 16, ok: G => { const o = jobOk(G); return !!o && !/^ml_/.test(o.j.id) && (o.j.raise || 0) < 0.45 && (o.j.perf || 0) >= 45; }, // soldo é tabelado: na farda, só promoção
    n: () => 'Conseguir um aumento', how: 'Carreira → pedir aumento',
    base: G => ({ jid: G.job.id, lvl: G.job.lvl, r: G.job.raise || 0 }),
    prog: (G, c) => [G.job && G.job.id === c.jid && ((G.job.raise || 0) > c.r + 0.001 || G.job.lvl > c.lvl) ? 1 : 0, 1],
    rw: () => B.stat('hap', 2), win: () => 'O contracheque engordou e você comemorou com um pastel de queijo extra.',
    fail: () => B.G.job && !B.temFirma() ? B.freshPick('gl_f_aumento_a', ['Você decidiu cobrar mais caro. Na hora de falar o preço, a boca falou o antigo.', 'A tabela nova ficou pronta em março. Está na gaveta, muito bonita.', 'Você aumentou o preço por três dias. No quarto, veio um cliente antigo com cara de cliente antigo.']) : B.freshPick('gl_f_aumento', ['O aumento ficou para "quando a empresa melhorar". A empresa nunca melhora.', 'Você ensaiou o pedido de aumento no espelho o ano inteiro. O espelho achou justo.', 'Você pediu aumento e ganhou mais tarefas, que a chefia chamou de "reconhecimento".', 'O aumento não veio. Veio uma cesta com panetone, em julho, e ninguém explicou.']) },
  { id: 'musica', icon: '🎤', min: 10, w: 1.3, ok: G => !!(G.career && G.career.music), n: () => 'Lançar 2 músicas', how: 'Carreira → música',
    base: G => ({ b: (G.career.music.singles || 0) + (G.career.music.albums || 0) }),
    prog: (G, c) => { const m = G.career && G.career.music; return [m ? Math.max(0, (m.singles || 0) + (m.albums || 0) - c.b) : 0, 2]; },
    rw: () => { B.fame(1); B.stat('hap', 2); }, win: (c, G) => (B.astro && B.astro(G) ? B.freshPick('gl_w_musica', ['Na segunda, a gravadora mandou flores. Na primeira, tinha mandado um boleto.', 'O caderninho pedia duas. Os fãs queriam onze.', 'Uma toca no rádio, a outra toca no elevador. As duas contam.']) : (G.npcs || []).some(p => p.rel === 'mae' && p.alive) ? 'Pelo menos sua mãe ouviu as duas no repeat.' : B.freshPick('gl_w_musica0', ['Pelo menos o vizinho de baixo ouviu as duas. Ele não teve escolha.', 'Uma delas já tem quarenta e uma pessoas que sabem a letra.'])),
    fail: (c, G) => G && G.career && G.career.music && (G.career.music.singles || 0) + (G.career.music.albums || 0) > ((c && c.b) || 0) ? B.freshPick('gl_f_musica1', ['A meta eram 2 músicas e saiu uma. Ela diz que está bem sozinha.', 'Você cumpriu exatamente metade da meta de lançar 2 músicas. A outra metade é um refrão sem começo.', 'Das 2 músicas da meta, uma chegou. A outra mandou um áudio dizendo que está vindo.']) : B.freshPick('gl_f_musica', ['Sua meta de lançar 2 músicas virou um áudio de 14 segundos no celular.', 'As duas músicas do ano ficaram quase prontas. Faltaram a letra, a melodia e o fim.', 'Você passou o ano escolhendo o nome da música. A música não apareceu.']) },
  { id: 'viagem', icon: '✈️', min: 16, max: 85, ok: G => !!G.job || G.money >= B.price(2000), n: () => 'Viajar', how: 'Ações → Diversão → viagens',
    base: G => ({ b: G.flags.trips || 0 }), prog: (G, c) => [Math.min(1, Math.max(0, (G.flags.trips || 0) - c.b)), 1],
    rw: () => B.stat('hap', 2), win: () => 'Você voltou com 400 fotos e um ímã de geladeira.',
    fail: () => B.freshPick('gl_f_viagem', ['Sua viagem dos sonhos ficou no "quem sabe ano que vem". De novo.', 'Você pesquisou passagem em 14 abas abertas. A viagem ficou nas abas.', 'A mala saiu do armário, passou uma semana no meio do quarto e voltou para o armário. A viagem, nada.']) },
  { id: 'cigarro', icon: '🚬', min: 12, w: 3, ok: () => B.hasDisease('vicio_cigarro'), n: () => 'Largar o cigarro', how: 'Ações → Saúde → tratar o vício',
    prog: () => [B.hasDisease('vicio_cigarro') ? 0 : 1, 1], show: () => B.hasDisease('vicio_cigarro') ? 'Ainda fumando' : 'Largou! Agora é não voltar',
    rw: () => B.stat('hea', 6), win: () => 'Seu pulmão mandou um cartão de agradecimento.',
    fail: () => B.freshPick('gl_f_cigarro', ['Sua meta de largar o cigarro virou fumaça. Literalmente.', 'Você parou de fumar nove vezes no ano. Faltou parar de voltar.']) },
  { id: 'bebida', icon: '🍺', min: 18, w: 3, ok: () => B.hasDisease('vicio_alcool'), n: () => 'Largar a bebida', how: 'Ações → Saúde → tratar o vício',
    prog: () => [B.hasDisease('vicio_alcool') ? 0 : 1, 1], show: () => B.hasDisease('vicio_alcool') ? 'Ainda bebendo' : 'Largou! Agora é não voltar',
    rw: () => B.stat('hea', 6), win: () => 'Seu fígado está pensando em te dar um presente.',
    fail: () => B.freshPick('gl_f_bebida', ['Sua meta de largar a bebida não sobreviveu ao primeiro churrasco.', 'Você ia largar a bebida, mas a bebida não assinou o acordo.']) },
  { id: 'apostas', icon: '🎰', min: 18, w: 2, ok: G => B.hasDisease('vicio_jogo') || (G.flags.bets || 0) >= 5, n: () => 'Ficar um ano sem apostar', how: 'É só não entrar em Apostas',
    prog: (G, c, A) => [sum(A, ['casino', 'lottery', 'scratch', 'bicho']) ? 0 : 1, 1],
    show: (G, c, A) => { const n = sum(A, ['casino', 'lottery', 'scratch', 'bicho']); return n ? `Já apostou ${n}x` : 'Nenhuma aposta até agora'; },
    rw: () => B.stat('hap', 2), win: () => 'O dono da lotérica perguntou se você tinha se mudado.',
    fail: () => B.freshPick('gl_f_aposta', ['Sua meta de parar de apostar durou até a Mega da Virada.', 'Você ia parar de apostar. Apostou com um colega que conseguia, e perdeu.']) },
  { id: 'volunt', icon: '🤲', min: 12, n: () => 'Fazer trabalho voluntário', how: 'Ações → Mente & corpo',
    prog: (G, c, A) => [Math.min(1, A.volunteer || 0), 1], rw: () => B.stat('karma', 3), win: () => B.freshPick('gl_w_volunt', ['Você saiu de lá mais leve do que entrou.', 'Já perguntaram se você volta no sábado. Você volta.', 'Você foi ajudar e voltou com uma receita e um apelido.']),
    fail: () => B.freshPick('gl_f_volunt', ['Você ia fazer trabalho voluntário. Ia.', 'Você se inscreveu num trabalho voluntário, ganhou a camiseta e usa para dormir.', 'Sua meta de trabalho voluntário esbarrou no despertador de sábado.']) },
  { id: 'skill', icon: '🎯', min: 10,
    mk: G => { const cap = B.skillCap ? B.skillCap() : 100; let ks = Object.keys(B.SKILLS).filter(k => (G.skills[k] || 0) > 0 && (G.skills[k] || 0) <= cap - 10); if (!ks.length) ks = ['violao', 'desenho', 'ingles', 'futebol', 'culinaria', 'programacao', 'xadrez', 'canto'].filter(k => B.SKILLS[k] && (G.skills[k] || 0) <= cap - 10); return ks.length ? { k: B.pick(ks) } : null; },
    n: c => `Evoluir em ${lower(B.SKILLS[c.k].name)}`, how: 'Ações → Hobbies',
    base: (G, c) => ({ b: G.skills[c.k] || 0 }), prog: (G, c) => [Math.max(0, (G.skills[c.k] || 0) - c.b), 8],
    show: (G, c) => { const v = Math.max(0, (G.skills[c.k] || 0) - c.b); return v >= 8 ? `+${v} pontos ✅` : `+${v} de 8 pontos`; },
    rw: (G, c) => { B.skill(c.k, 2); B.stat('hap', 1); }, win: () => 'Já dá para se exibir no almoço de família.',
    fail: c => { const k = lower(B.SKILLS[c.k].name); return B.freshPick('gl_f_skill', [`Você treinou ${k} uma vez e decidiu que era "dom natural". Não era.`, `Você ia evoluir em ${k}. Assistiu a quarenta vídeos sobre o assunto e praticou zero.`, `Sua meta em ${k} ficou para quando você tivesse o equipamento certo. O equipamento chegou em março.`, `Você contou para todo mundo que ia melhorar em ${k}. A parte de contar saiu perfeita.`, `Um ano de ${k}, no papel. Na prática, uma tarde e meia, e choveu na meia.`]); } },
  { id: 'checkup', icon: '🩺', min: 30, n: () => 'Fazer um check-up', how: 'Ações → Saúde',
    prog: (G, c, A) => [Math.min(1, A.checkup || 0), 1], rw: () => B.stat('hea', 3), win: () => B.freshPick('gl_w_checkup', ['O médico disse que está tudo certo. Só pediu para largar o pastel.', 'Você decorou o resultado e recitou no almoço de domingo.', 'O enfermeiro achou a veia de primeira. Vocês dois comemoraram.', 'Deu tudo dentro da faixa. Você emoldurou a faixa.']),
    fail: () => B.freshPick('gl_f_medico', ['Você ia ao médico "quando desse tempo". O tempo não deu.', 'Você marcou a consulta três vezes e desmarcou três vezes. Pontualidade impecável.', 'Sua ida ao médico ficou para "depois das festas". Só não ficou claro de qual ano.']) },
  { id: 'dieta', icon: '🥗', min: 14, n: () => 'Comer melhor (dieta e zero besteira)', how: 'Ações → Mente & corpo',
    prog: (G, c, A) => [(A.diet || 0) >= 1 && !A.junk ? 1 : 0, 1], show: (G, c, A) => `${A.diet ? 'Dieta feita' : 'Falta fazer a dieta'}${A.junk ? ` · besteira: ${A.junk}x` : ' · zero besteira'}`,
    rw: () => { B.stat('hea', 4); B.stat('look', 1); }, win: () => B.freshPick('gl_w_dieta', ['Você descobriu que brócolis nem é tão ruim. Quase.', 'A calça de cinco anos atrás fechou. Sentar já é outra conversa.', 'O feirante guarda a melhor alface para você.', 'Sobrou bolo numa festa, e a culpa foi sua.']),
    fail: () => B.freshPick('gl_f_dieta', ['Sua dieta durou até o primeiro rodízio de pizza.', 'Você começou a dieta na segunda-feira. Em todas as segundas-feiras do ano.', 'A alface comprada para a sua dieta virou sopa no fundo da gaveta da geladeira.']) },
  { id: 'meditar', icon: '🧘', min: 10, w: () => B.trait('ansioso') ? 2 : 0.8, n: () => 'Meditar 2 vezes', how: 'Ações → Mente & corpo',
    prog: (G, c, A) => [A.meditate || 0, 2], rw: () => B.stat('hap', 2), win: () => B.freshPick('gl_w_meditar', ['Você está tão zen que nem o trânsito te tira do sério.', 'Na segunda vez você nem dormiu.', 'Você respirou fundo numa fila e a fila inteira respirou junto.', 'O silêncio durou onze minutos. O resto foi o vizinho.']),
    fail: () => B.freshPick('gl_f_meditar', [`Você tentou meditar, mas lembrou de ${B.G.me.age < 18 ? 'três trabalhos de escola' : '37 boletos'} no meio do "om".`, 'Você dormiu em todas as sessões de meditação. Descansou bastante, mas não conta.', 'Sua meditação perdeu para a furadeira do vizinho. Todas as manhãs, no mesmo horário.']) },
  { id: 'familia', icon: '🏡', min: 10, ok: () => famIds().length > 0, n: () => 'Passar mais tempo com a família', how: 'Pessoas → conversar e passar tempo juntos',
    base: () => ({ ids: famIds() }), prog: (G, c, A) => [Math.min(3, c.ids.reduce((s, id) => s + sum(A, ['spend_' + id, 'talk_' + id]), 0) + (A.bbq || 0)), 3],
    rw: (G, c) => { c.ids.forEach(id => { const p = B.npc(id); if (p && p.alive) B.bond(p, 3); }); B.stat('hap', 2); },
    win: () => 'Teve até foto de família em que todo mundo saiu de olho aberto.',
    fail: () => B.freshPick('gl_f_familia', ['Você ia passar mais tempo com a família. Acabou vendo todo mundo só no grupo do ZapZap.', 'Você prometeu mais tempo com a família. Mandou muito joinha no grupo, todos com carinho.', 'O almoço de família que você ia marcar todo mês virou um áudio de parabéns atrasado.']) },
  { id: 'tube', icon: '📹', min: 10, ok: G => !!G.tube, n: () => 'Postar 3 vídeos no BoboTube', how: 'Seu canal no BoboTube',
    prog: (G, c, A) => [A.tb_vid || 0, 3], rw: () => B.stat('hap', 2), win: () => 'O algoritmo te notou. Pelo menos por uma semana.',
    fail: () => B.freshPick('gl_f_video', ['Você gravou a introdução do vídeo 11 vezes e não postou nenhum.', 'Você arrumou luz, microfone e cenário para gravar. Faltou só o vídeo.']) },
  { id: 'amor', icon: '💘', min: 18, ok: G => !B.partner() && !G.prison, n: () => 'Arranjar um amor', how: 'Pessoas → procurar amor',
    prog: () => [B.partner() ? 1 : 0, 1], rw: () => B.stat('hap', 3), win: () => 'Seu status mudou para "num relacionamento sério". A tia do zap já quer data do casamento.',
    fail: () => B.freshPick('gl_f_amor', ['Sua meta amorosa terminou como sempre: você, o sofá e uma série coreana.', 'Você ia encontrar um amor este ano. Encontrou uma padaria nova, e o sentimento é parecido.', 'O amor não veio. Veio o entregador, três vezes por semana, e vocês já se tratam pelo nome.', 'Você marcou quatro encontros no ano. Dois choveram, um sumiu e o outro levou a mãe.']) },
  { id: 'linha', icon: '😇', min: 14, ok: G => (G.flags.crimes || 0) >= 2 || (G.record && G.record.length > 0), n: () => 'Andar na linha (nada de crimes)', how: 'É só ficar longe de Crimes',
    prog: (G, c, A) => [sum(A, ['crime', 'steal', 'cr_heist', 'mafiajob', 'corrupt', 'bicho']) ? 0 : 1, 1], rw: () => B.stat('karma', 4),
    win: () => `Um ano inteiro de ficha limpa. ${B.npcs('mae').some(p => p.alive) ? 'Sua mãe acendeu uma vela de agradecimento.' : 'A certidão negativa foi para a geladeira, com ímã.'}`,
    fail: () => B.freshPick('gl_f_linha', ['Sua meta de andar na linha durou até a primeira oportunidade.', 'Você ia andar na linha. A linha tinha muitas curvas.', 'Você andou na linha durante onze meses. Dezembro pediu revanche.']) }
];
const DEF = {}; D.forEach(d => { DEF[d.id] = d; });
GL.DEF = DEF; GL.D = D; // js/sys/firma.js acrescenta metas

const avail = G => {
  const a = G.me.age, out = [];
  for (const d of D) {
    try {
      if (a < (d.min || 10) || (d.max && a > d.max)) continue;
      if (d.ok && !d.ok(G)) continue;
      const c = d.mk ? d.mk(G) : {};
      if (!c) continue;
      out.push({ d, c, n: d.n(c), w: typeof d.w === 'function' ? d.w(G) : (d.w || 1) });
    } catch (e) { console.error('goals', d.id, e); }
  }
  return out;
};
const progOf = (G, c, A, fim) => { const d = DEF[c.id]; if (!d) return [0, 1]; try { return d.prog(G, c, A || {}, fim); } catch (e) { return [0, 1]; } };
const doneOf = (G, c, A, fim) => { const d = DEF[c.id]; if (!d) return false; try { if (d.done) return !!d.done(G, c, A || {}, fim); const [v, m] = d.prog(G, c, A || {}, fim); return v >= m; } catch (e) { return false; } };
GL.progText = (G, c) => {
  const d = DEF[c.id], A = (G.yr && G.yr.acts) || {};
  if (!d) return '';
  try { if (d.show) return d.show(G, c, A); } catch (e) { return ''; }
  const [v, m] = progOf(G, c, A, false);
  if (d.money) return `${B.fmt(Math.min(v, m))} de ${B.fmt(m)}`;
  if (d.grade) { const n = x => (x / 10).toFixed(1).replace('.', ','); return `Nota atual: ${n(v)} · meta: ${c.id === 'nota80' ? 'acima de 8,0' : n(m)}`; }
  if (m === 1) return v >= 1 ? 'Feito! ✅' : 'Ainda não';
  return `${Math.min(v, m)} de ${m}${v >= m ? ' ✅' : ''}`;
};

// começa uma meta (usado pela escolha no popup; útil para testes)
GL.start = (id, c0) => {
  const G = B.G, d = DEF[id]; if (!d) return null;
  try {
    if (G.me.age < (d.min || 10) || (d.ok && !d.ok(G))) return null; // a situação mudou entre a oferta e a escolha (perdeu o emprego, largou o vício...)
    const c = Object.assign({ id, a: G.me.age, y: G.year, i: d.icon }, c0 || (d.mk ? d.mk(G) : {}) || {});
    if (c.pid) { const p = B.npc(c.pid); if (!p || !p.alive) return null; }
    c.n = d.n(c);
    if (d.base) Object.assign(c, d.base(G, c));
    st().cur = c;
    return c;
  } catch (e) { console.error('goals start', id, e); return null; }
};

const offer = G => {
  const opts = [], pool = avail(G);
  while (opts.length < 3 && pool.length) { const o = B.pickW(pool, x => x.w); opts.push(o); pool.splice(pool.indexOf(o), 1); }
  if (opts.length < 2) return false;
  return B.softPop({
    icon: '🎆', title: 'Metas para o ano',
    text: `Ano novo, você nov${B.o()}! (Pelo menos até o Carnaval.) Qual vai ser a sua meta para ${G.year}?`,
    choices: opts.map(o => ({ t: `${o.d.icon} ${o.n}`, sub: o.d.hab === 1 ? '' : o.d.how, fx: () => { const c = GL.start(o.d.id, o.c); return c ? { t: `🎯 Meta de ${c.y}: ${lower(c.n)}. Agora é com você!`, nolog: true } : 'A meta escapuliu antes de começar.'; } }))
      .concat([{ t: 'Sem metas este ano', fx: () => ({ t: 'Sem metas este ano. Zero expectativa, zero decepção.', nolog: true }) }])
  });
};

// balanço da meta do ano anterior (no fim do +1 ano: salário, promoções e a nota final já foram processados)
const review = G => {
  const s = st(), c = s.cur;
  if (!c || c.a >= G.me.age) return;
  s.cur = null;
  const d = DEF[c.id]; if (!d) return;
  const A = (G.yrLast && G.yrLast.age === c.a) ? G.yrLast.acts : {};
  const ok = doneOf(G, c, A, true);
  // preso ou longe da Terra: a meta fica suspensa (não conta como fracasso)
  if (!ok && (G.prison || B.away())) { B.log(G.prison ? `📝 Meta suspensa: a meta de \"${lower(c.n)}\" ficou do lado de fora das grades. O juiz não aceitou "meta de Ano-Novo" como motivo pra saidinha.` : `📝 Meta suspensa: difícil cumprir meta de Ano-Novo comendo feijoada em tubo a milhões de quilômetros de casa.`); return; }
  s.n++; if (ok) s.w++;
  s.h.push({ a: c.a, y: c.y, n: c.n, i: c.i, ok: ok ? 1 : 0 }); if (s.h.length > 8) s.h.splice(0, s.h.length - 8);
  if (ok) {
    try { if (d.rw) d.rw(G, c); } catch (e) { console.error('goals rw', e); }
    B.stat('hap', B.rand(4, 7));
    let w = ''; try { w = d.win ? d.win(c, G) : ''; } catch (e) { w = ''; }
    B.log(`🎯 Meta cumprida: ${lower(c.n)}! ${w}`.trim(), 'good');
    if ([5, 10, 20].includes(s.w)) B.memory(`Cumpriu ${s.w} metas de Ano-Novo`, '🎯');
  } else {
    let f = ''; try { f = d.fail ? d.fail(c, G) : ''; } catch (e) { f = ''; }
    B.log(`📝 ${!f ? 'A meta do ano passado não rolou. Fica pra próxima.' : /\bmeta\b/i.test(f) || (B.diario && B.diario.fala(c.n, f)) ? f : `A meta era ${lower(c.n)}. ${f}`}`);
  }
};

B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(), a = G.me.age;
  review(G);
  if (a < 10 || G.prison || B.away() || s.cur) return;
  if (s.off != null && a - s.off <= 4) return; // pelo menos 4 anos de folga entre ofertas
  if (B.anoCheio && B.anoCheio(G)) return; // ano de retrospectiva (ou já com 3 popups): a meta fica para o ano que vem
  if (G.hol && G.hol.lf && G.hol.lf.reveillon === G.year) return; // a virada do ano já teve o seu popup
  if (a === 14 && !G.dream) return; // aos 14 já vem a pergunta do sonho: duas do mesmo tipo no ano é demais
  if (!B.chance(P)) return;
  if (offer(G)) s.off = a;
}, 92);

// ---------- ficha: meta atual e histórico ----------
GL.view = () => {
  const G = B.G, s = st(), c = s.cur, items = [];
  if (c) {
    items.push({ h: `Meta de ${c.y}` });
    items.push({ icon: c.i || '🎯', t: c.n, s: GL.progText(G, c), hot: doneOf(G, c, (G.yr && G.yr.acts) || {}, false) });
    const d = DEF[c.id]; if (d && d.how) items.push({ note: B.esc(`Dica: ${d.how}. O balanço sai quando o ano virar.`) });
  }
  items.push({ h: 'Histórico', r: s.n ? `${Math.round(s.w / s.n * 100)}% cumpridas` : '' });
  if (!s.h.length) items.push({ empty: 'Nenhuma meta encerrada ainda.' });
  for (const h of s.h.slice().reverse()) items.push({ icon: h.ok ? '✅' : '❌', t: `${h.y}: ${h.n}`, s: h.ok ? 'Cumprida' : 'Não rolou' });
  items.push({ note: 'A partir dos 10 anos, no começo de alguns anos, você pode escolher uma meta. Cumpriu? Ganha um gás. Não cumpriu? Ninguém precisa saber.' });
  return { title: 'Metas do ano', items };
};
B.addMenu('me', {
  id: 'gl_ficha', order: 21, prison: true,
  cond: G => !!(G.gl && (G.gl.cur || G.gl.n)),
  item: G => {
    const s = st(), c = s.cur, rate = s.n ? `${s.w} de ${s.n} ${pf(s.n, 'meta cumprida', 'metas cumpridas')}` : '';
    if (c) return { icon: c.i || '🎯', t: `Meta de ${c.y}: ${c.n}`, s: GL.progText(G, c) + (rate ? ' · ' + rate : ''), go: true, fn: () => B.ui.push(GL.view) };
    return { icon: '🎯', t: 'Metas do ano', s: rate || 'Nenhuma meta agora', go: true, fn: () => B.ui.push(GL.view) };
  }
});

})();
