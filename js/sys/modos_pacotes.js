/* BoboLife — Vidas prontas que já começam dentro de um pacote da versão 15: um poder inútil, a mala da trapezista, um país de quintal,
   a garagem de um inventor e 47 anos de material para o palco.
   CARREGAR DEPOIS de modos*.js, poder.js, circo.js, nacao.js, invencao.js e comedia.js; ANTES de ese.js.
   Nenhuma cria popup: quem começa no meio da vida usa a abertura de sempre (QL.capitulo), e o resto acontece nas telas de cada pacote.
   G.ql: poder { tr treinos } · trapezio { nm nome dela no cartaz, h histórias ouvidas, tv temporadas no trapézio, vi 1 o circo veio · 2 ela já viu }
         pais { pa passaportes oferecidos, ci pessoas naturalizadas } · garagem { au quem inventava, ac páginas achadas } · graca { ca treinos } */
'use strict';
(function () {
const B = window.B, S = B && B.sys, QL = S && S.modos;
if (!QL || !QL.H || !QL.tinta) return;
const { n, o, fp, mor, id, R } = QL.H, UI = () => B.ui, ac = QL.acao, fala = QL.fala;
const prog = (v, m, s) => [B.clamp(v / m, 0, 1), s], qt = (k, a, b) => `${k} ${k === 1 ? a : b}`;
const livre = G => !G.dead && !G.prison && !(B.away && B.away());
const abreTela = f => () => { const v = f(); if (v) UI().push(f); };
const { r, c, p, t } = QL.tinta, K = QL.tinta.K;
const W = (bg, x) => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="100" fill="${bg}"/>${x}</svg>`;
const g = QL.tinta.g;

// ======================================================================
// UM PODER, NENHUM USO
// ======================================================================
if (S.poder && S.poder.nasce && S.poder.view) {
  const SP = S.poder, P = G => (G.sp && SP.P[G.sp.k]) || null;
  QL.vida({
    id: 'poder', gr: 'berco', ic: '🦸', n: 'Um poder, nenhum uso',
    d: 'Você nasceu com um superpoder. Calma, não é dos bons.',
    rg: 'O poder aparece por volta dos seis anos e não serve para quase nada. Uma vez na vida, vai ser exatamente o que falta.',
    nova: G => { const s = SP.nasce(G); s.a = 6; G.ql.tr = 0; B.log('Na maternidade, a enfermeira escreveu na sua ficha: “tudo normal, com uma observação”. A observação estava em branco. Ela disse que era difícil de explicar.', 'big'); },
    itens: G => {
      const s = G.sp, D = P(G), q = G.ql, a = G.me.age;
      if (!s || !D || !s.y) return [{ note: a < 6 ? 'Por enquanto, é uma observação em branco na ficha da maternidade.' : 'Ainda não apareceu. Está se arrumando.' }];
      const L = [{ h: 'O poder' }, { icon: D.i, t: D.n, s: s.v ? `Serviu uma vez, em ${s.v.y}` : 'Ainda não serviu para nada', go: true, fn: abreTela(SP.view) }];
      if (!s.nt && !s.vl) L.push(ac({ icon: '🏋️', t: 'Treinar', s: q.tr ? `${qt(q.tr, 'treino', 'treinos')} até hoje` : 'Dizem que melhora com a prática', dis: !livre(G), k: 'tre', cheio: 'Este ano você já treinou o bastante para nada', fx: () => {
        q.tr++; B.stat('hap', 4); return fala(fp('pod', [`Uma hora de treino. O poder ficou igual. Você ficou com fome.`, `Você treinou de olhos fechados, para ver se ficava mais forte. Ficou mais escuro.`, `Você cronometrou o poder. Ele demora o mesmo tempo de sempre, mas agora com número.`, `Você treinou na frente do espelho. O reflexo fez cara de quem esperava mais.`, `Você leu que todo grande poder pede disciplina. O seu pediu um lanche.`, `Você tentou usar o poder ao contrário. Deu na mesma, só que com mais esforço.`, `Alguém entrou no quarto no meio do treino. Vocês dois fingiram que era ginástica.`, `Você anotou os resultados num caderno. A coluna “utilidade” continua fina.`]), D.i, 'good', { nolog: true });
      } }));
      return L;
    },
    chama: G => { const D = P(G); return D && G.sp.y ? D.n : 'Uma observação em branco'; },
    fim: G => { const D = P(G); return !D || !G.sp.y ? 'A observação ficou em branco até o fim.' : G.sp.v ? `${D.n}: serviu uma vez, em ${G.sp.v.y}. Bastou.` : `${D.n}: não serviu para nada, e fez companhia.`; },
    st: [
      { t: 'Vestir uma capa e entrar para a Liga dos Quase', ok: G => !!(G.sp && G.sp.h && G.sp.l), pr: G => (G.sp && G.sp.h ? [0.6, 'Tem capa. Falta o bilhete embaixo da porta'] : [0.1, 'Falta a capa']) },
      { t: 'Fazer as pazes com o seu contrário exato', ok: G => !!(G.sp && G.sp.r && G.sp.r.e >= SP.RIV.length), pr: G => { const e = (G.sp && G.sp.r && G.sp.r.e) || 0; return prog(e, SP.RIV.length, `${e} de ${SP.RIV.length} encontros`); } },
      { t: 'Viver o dia em que o poder serviu', ok: G => !!(G.sp && G.sp.v), pr: () => [0.3, 'Ninguém sabe a data. Nem ele'] }
    ]
  });
  QL.arte.poder = () => W('#ffc83d', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = i * 0.5236, b = a + 0.26, q = v => v.toFixed(0); return p(`M80 52L${q(80 + 130 * Math.cos(a))} ${q(52 + 130 * Math.sin(a))}L${q(80 + 130 * Math.cos(b))} ${q(52 + 130 * Math.sin(b))}z`, '#ffdc7a'); }).join('') +
    p('M62 58Q34 70 30 92Q46 84 56 92Q66 84 78 92L98 58z', '#df3e33', 1) + g(80, 48, 1.15, p('M-13 40V16Q-13 8 0 8T13 16V40z', '#4a90d9', 1) + c(0, -2, 12, '#e0a573', 1) + p('M-12-4Q-13-16 0-16T12-4Q6-9 0-8T-12-4z', '#3a2618', 1) + p('M-10-3h20v5h-20z', '#df3e33', 1) + c(-4, -0.5, 1.7, '#fff') + c(4, -0.5, 1.7, '#fff') + p('M-4 6Q0 9 4 6', '', 1.7) + p('M12 18L26 4', '', 5, '#4a90d9') + c(27, 3, 3.6, '#e0a573', 1)) +
    g(122, 30, 1, r(-11, -9, 22, 19, '#e9b96e', 1, 5) + r(-7, -5, 14, 12, '#fff3d6', 0, 3)) + p('M138 18l5-5M141 30h7M136 42l5 4M104 14l-4-5', '', 2.4));
}

// ======================================================================
// SUA MÃE JÁ VOOU
// ======================================================================
if (S.circo && S.circo.view && S.circo.X && S.circo.X.CIRCO) {
  const CX = S.circo, X = CX.X, DELA = ['A Andorinha', 'A Moça do Ar', 'A Pluma', 'A Que Não Cai', 'A Filha do Vento'], ALVO = 45;
  // cada história tem duas vozes: ela contando, ou o caderno que ficou na mala
  const MALA = [
    ['Você perguntou da mala em cima do armário. Sua mãe disse que era fantasia de um carnaval antigo. Dentro tinha uma malha azul com lantejoulas e um cheiro de giz que não era de carnaval nenhum.', 'Você desceu a mala do armário. Dentro tinha uma malha azul com lantejoulas, cheiro de giz e um caderno de viagem.'],
    [q => `Sua mãe contou que o nome dela no cartaz era “${q.nm}”. Depois lavou uma xícara que já estava limpa.`, q => `Na primeira página do caderno estava colado um cartaz. A última linha, em letra miúda, dizia “${q.nm}”. Ela tinha feito um círculo em volta, a lápis.`],
    ['Uma vez faltou luz no meio do salto. Ela já tinha contado até três, então soltou a barra. No escuro, alguém segurou. “Foi a noite em que eu vi melhor”, ela disse.', 'No caderno: “Faltou luz no meio do salto. Eu já tinha contado até três. Seguraram. Foi a noite em que eu vi melhor.”'],
    ['Ela nunca caiu e faz questão de dizer. Parou na semana em que descobriu você. “Eram duas pessoas, e o combinado era voar uma por vez.”', 'A última anotação do caderno é de poucos meses antes de você nascer: “Parei. Agora somos dois, e o combinado era voar uma pessoa por vez.”'],
    ['Ela esvaziou a mala na mesa da cozinha. No fundo havia uma luva de trapézio, de criança, sem uso. “Comprei antes de saber se você ia querer. Não precisa querer.” A luva não serve mais. Você experimentou assim mesmo.', 'No fundo da mala havia uma luva de trapézio, de criança, sem uso. O bilhete dizia: “Se não quiser, não precisa.” A luva não serve mais. Você experimentou assim mesmo.']
  ];
  const IDM = [6, 8, 10, 13, 16], mae = G => G.npcs.find(x => x.id === G.ql.ma) || B.npcs('mae')[0], voz = (G, i) => { const m = mae(G), x = MALA[i][mor(m) && !m.away ? 0 : 1]; return typeof x === 'function' ? x(G.ql) : x; };
  QL.vida({
    id: 'trapezio', gr: 'berco', ic: '🧳', n: 'Sua mãe já voou',
    d: 'Tem uma mala em cima do armário, e ninguém explica as lantejoulas.',
    rg: 'Sua mãe foi trapezista e desceu no ano em que você nasceu. O circo dela continua na estrada e, um dia, vai parar na sua cidade.',
    nova: G => {
      const q = G.ql, m = B.npcs('mae')[0]; q.nm = B.pick(DELA); q.h = 0; q.tv = 0; if (m) { q.ma = m.id; m.away = false; if (m.bond < 60) m.bond = 72; if (m.age < 24) { const a = m.age; m.age = B.rand(24, 28); for (const b of G.log) for (const it of b.items) if (/^Sua mãe é /.test(it.t)) it.t = it.t.replace(`(${a} anos`, `(${m.age} anos`); } }
      G.cx = { k: B.rand(9, 15) };
      B.log(`${m ? n(m) : 'Sua mãe'} contou até três antes de cada força. A parteira achou que era técnica de respiração. Era de trapézio.`, 'big');
    },
    pop: (G, def) => { // o circo que chega é o dela: a cena é a mesma, com uma frase a mais
      if (def.ev !== 'cx_chega' || G.ql.vi || !def.text) return def; G.ql.vi = 1;
      return Object.assign({}, def, { text: `${def.text}\n\nO nome na lona é o mesmo que está pintado, bem apagado, na mala em cima do armário.` });
    },
    ano: G => {
      const q = G.ql, x = G.cx, m = mae(G); if (!x) return;
      if (x.on && x.num === 'tr') q.tv = (q.tv || 0) + 1;
      if (x.v && q.vi !== 2) { q.vi = 2; if (mor(m) && !m.away && livre(G)) { B.bond(m, 6); B.log(`Sua mãe viu o espetáculo em pé, no fundo da lona. Na hora do trapézio, a mão dela fechou sozinha, no tempo certo.`, 'good'); } }
      else if (x.on && q.tv === 1 && !q.lu) { q.lu = 1; if (mor(m) && !m.away) { B.bond(m, 12); B.log(`${n(m)} foi à sua estreia no trapézio e passou a noite inteira contando até três em voz baixa. A fileira toda contou junto.`, 'good'); } }
    },
    itens: G => {
      const q = G.ql, a = G.me.age, x = G.cx || {}, m = mae(G), viva = mor(m) && !m.away, i = q.h || 0, L = [{ h: 'A mala', r: i ? `${i} de ${MALA.length}` : '' }];
      if (i < MALA.length) L.push(ac({ icon: '🧳', t: viva ? 'Perguntar da mala' : 'Abrir a mala', s: a < IDM[i] ? (i ? 'Ela disse que o resto fica para quando você crescer mais um pouco' : 'Você ainda não alcança o armário') : viva ? `${n(m)} finge que não ouviu a pergunta` : 'Está onde ela deixou', dis: a < IDM[i] || !livre(G), k: 'mal', cheio: 'Por este ano, chega de mala', fx: () => {
        const s = voz(G, i); q.h = i + 1; B.stat('hap', 5); if (viva) B.bond(m, 6); if (q.h === MALA.length) B.memory('Soube de tudo o que tinha na mala', '🧳'); return fala(s, '🧳', 'good');
      } })); else L.push({ note: 'A mala desceu do armário. Agora fica no corredor, aberta, e todo mundo tropeça nela com carinho.' });
      L.push({ h: 'O circo dela' }, x.v ? { icon: '🎪', t: X.CIRCO[x.nm][0], s: x.on ? `${qt(x.yt || 0, 'temporada', 'temporadas')} na estrada` : x.num ? 'O seu trailer continua lá' : 'Já passou pela cidade', go: true, fn: abreTela(CX.view) } : { note: 'Está em alguma estrada. Um dia, passa por aqui.' });
      if (x.num) L.push({ icon: '📜', t: `Você no cartaz: “${x.pn}”`, s: (x.no || 0) >= ALVO ? `Letra maior que a de “${q.nm}”` : `“${q.nm}” ainda tem a letra maior`, meter: { v: Math.min(100, Math.round((x.no || 0) / ALVO * 100)), c: '#ff5a4e' } });
      return L;
    },
    chama: G => (G.cx && G.cx.on ? `Na estrada com o ${X.CIRCO[G.cx.nm][0]}` : `A mala: ${G.ql.h || 0} de ${MALA.length} histórias`),
    st: [
      { t: 'Ouvir tudo o que a mala tem para contar', ok: G => (G.ql.h || 0) >= MALA.length, pr: G => prog(G.ql.h || 0, MALA.length, `${G.ql.h || 0} de ${MALA.length} histórias`) },
      { t: 'Passar três temporadas no trapézio dela', ok: G => (G.ql.tv || 0) >= 3, pr: G => prog(G.ql.tv || 0, 3, `${G.ql.tv || 0} de 3 temporadas`) },
      { t: 'Ter no cartaz um nome maior que o dela', ok: G => !!(G.cx && G.cx.num && (G.cx.no || 0) >= ALVO), pr: G => { const v = Math.round((G.cx && G.cx.no) || 0); return prog(v, ALVO, `Tamanho da letra: ${v} de ${ALVO}`); } }
    ]
  });
  QL.arte.trapezio = () => W('#2b2a55', p('M0 100V46Q40 40 80 8Q120 40 160 46V100z', '#df3e33') + p('M28 100L58 28 80 8 70 100zM90 100L80 8 104 29 132 100z', '#fff3d6') + p('M80 8V2', '', 2.4, '#ffc83d') +
    p('M62 14L52 44M98 14L88 44', '', 2) + p('M48 44h44', '', 4, '#ffc83d') + g(70, 58, 1, p('M-9-13L-5 2M9-13L5 2', '', 4, '#e0a573') + p('M-8 0h16l-2 18h-12z', '#4a90d9', 1) + c(0, -7, 8, '#e0a573', 1) + p('M-8-8Q-8-17 0-17T8-8Q3-12-8-8z', '#3a2618', 1) + c(0, -18, 3.4, '#3a2618', 1) + p('M-3 18L-9 32M3 18L11 30', '', 4, '#e0a573')) +
    g(126, 76, 1, r(-19, -12, 38, 25, '#a35c33', 1, 4) + p('M-6-12v-5h12v5M-19-2h38', '', 1) + r(-4, -5, 8, 7, '#ffc83d', 1, 2)) + [[20, 20], [38, 30], [126, 20], [142, 34], [112, 12]].map(a => c(a[0], a[1], 1.8, '#ffe9b8')).join(''));
}

// ======================================================================
// PAÍS DE UMA PESSOA SÓ
// ======================================================================
if (S.nacao && S.nacao.testa && S.nacao.view && S.nacao.LEIS) {
  const MN = S.nacao, LEMA = ['Aqui ninguém manda. Eu aviso', 'Pequeno, mas com varal', 'Primeiro o almoço', 'Unidos, mas cada um no seu canto'], ALVO = 5;
  const pop = G => { const m = G.mn; if (!m || m.gv) return m ? 1 : 0; const v = MN.vivos(G).length; return 1 + v + (v >= 5 ? 1 : 0); };
  const deN = m => { const a = m.ar; return a ? { a: 'da', o: 'do', os: 'dos', as: 'das' }[a] + ' ' + m.n : 'de ' + m.n; }, oN = m => (m.ar ? m.ar + ' ' : '') + m.n;
  const lei = (G, k, pena) => ({ k, p: MN.PENAS[pena % MN.PENAS.length][0], y: G.year, a: G.me.age });
  const sorteia = (m, q) => B.shuffle(MN.LEIS.map(l => l.k)).filter(k => !m.L.some(l => l.k === k)).slice(0, q);
  const funda = G => {
    const w = MN.testa.monta(G); G.mn = { n: w.n, ar: w.ar, l: w.l, y: G.year, a: G.me.age, b: w.b.slice(), mt: B.pick(LEMA), c$: w.c$, t: 12, L: [], g: [], r: 0, u: {}, d: {}, h: [], v: [], z: G.year, wh: S.home && S.home.where ? S.home.where(G) : '', lz: {} };
    const m = G.mn; m.L.push(lei(G, sorteia(m, 1)[0], B.rand(0, 7))); m.h.push([G.year, 'Independência']); B.memory(`Fundou ${oN(m)}`, '🏳️'); return m;
  };
  QL.vida({
    id: 'pais', gr: 'meio', ic: '🏳️', n: 'País de uma pessoa só', idade: 36, bt: 'Ler a Constituição',
    d: 'Você fundou um país aos dez anos. Todo mundo cresceu, menos ele.',
    rg: 'Aos 36, no fundo de uma caixa de mudança, você acha a Constituição do país que fundou no quintal. Ela continua valendo. A população caiu para uma pessoa: você.',
    passado: {
      jobs: ['auxiliar_administrativo', 'recepcionista', 'vendedor_loja', 'motorista_onibus'], sem: /^(mn_|cx_|wk_|md_)/,
      ano: async (a, G, h) => {
        if (a === 10) { h.amigo(2); const m = funda(G); h.log(`Você declarou a independência: ${m.n}. O governo de verdade foi avisado e não se manifestou.`, 'good'); }
        const m = G.mn; if (m && (a === 12 || a === 15)) m.L.push(lei(G, sorteia(m, 1)[0], B.rand(0, 7)));
        if (a === 18 && m) h.log(`A última reunião de gabinete ${deN(m)} durou quatro minutos. Dois ministros tinham prova, e um tinha namorada.`);
        if (a === 26) h.par();
      },
      pronto: (G, h) => {
        const m = G.mn || funda(G); m.g = []; m.p = null; m.o = null; m.r = Math.max(m.r, 9); m.gv = G.year - 17; m.z = m.gv; m.h.push([m.gv, 'O país vai para a gaveta']);
        B.npcs(['namorado', 'noivo']).forEach(x => { x.rel = 'ex'; }); B.npcs(['amigo', 'melhoramigo']).slice(1).forEach(x => { x.rel = 'conhecido'; });
        if (!G.job && !G.edu.stage.match(/facul|pos|tecnico/)) h.emprego(['auxiliar_administrativo', 'recepcionista', 'vendedor_loja']);
        if (!G.home) h.aluga('Casinha de fundos', 9600); m.wh = S.home && S.home.where ? S.home.where(G) : ''; G.money = B.clamp(G.money, 2500, 60000); G.me.hap = 54;
        B.log(`Na mudança, o fundo de uma caixa se abriu, e caiu no seu pé a Constituição ${deN(m)}. ${m.L.length === 1 ? 'Um artigo' : m.L.length + ' artigos'}, letra de criança, nenhuma revogação.`, 'big');
      }
    },
    abre: G => { const m = G.mn; if (!m) return; QL.capitulo(QL.def('pais'), `A Constituição ${deN(m)} tem uma mancha de suco e a sua assinatura de ${B.anos(m.a)}. O último artigo do lema diz: “${m.mt}”. Pela lei, um país só acaba quando ninguém mais mora nele. Você mora.`.replace('O último artigo do lema diz', 'Embaixo, o lema'), [
      { t: 'Pendurar de volta na geladeira', fx: () => { const x = MN.testa.reabre(B.G); return { t: x.t, c: 'good', icon: '🏳️' }; } },
      { t: 'Deixar na gaveta por enquanto', fx: () => ({ t: 'Você dobrou o papel nas mesmas dobras. O país voltou para a gaveta, com o presidente do lado de fora. Dá para reabrir quando quiser.', icon: '🗃️' }) }
    ]); },
    ano: G => { const m = G.mn; if (m && !m.gv && !m.her && livre(G)) MN.testa.arruma(G); },
    itens: G => {
      const m = G.mn, q = G.ql; if (!m) return [{ note: 'O país não existe mais. A geladeira ficou.' }];
      const v = pop(G), L = [{ h: m.n }, { icon: '🏳️', t: m.gv ? 'Reabrir o país' : 'Ir ao palácio do governo', s: m.gv ? `Na gaveta desde ${m.gv}` : 'É a porta da geladeira', go: true, fn: abreTela(MN.view) }, { icon: '👥', t: `População: ${v}`, s: m.gv ? 'O censo foi rápido' : q.ci ? `A família, por decreto, e ${qt(q.ci, 'pessoa que quis', 'pessoas que quiseram')}` : v > 1 ? 'A família voltou por decreto. Falta alguém que queira' : 'Você. A votação foi unânime' }];
      if (!m.gv) L.push(ac({ icon: '🛂', t: 'Oferecer passaporte na padaria', s: 'Feito à mão, com carimbo de batata', dis: !livre(G), k: 'pas', cheio: 'Acabaram as batatas deste ano', fx: () => {
        q.pa = (q.pa || 0) + 1; B.stat('hap', 3);
        if (q.pa % 2 === 0 || B.chance(0.2)) { q.ci = (q.ci || 0) + 1; const x = B.newNpc({ rel: B.friends().length < 5 ? 'amigo' : 'conhecido', age: B.clamp(G.me.age + B.rand(-8, 8), 18, 90), bond: B.rand(58, 74) }); B.incFlag('friendsMade'); MN.testa.arruma(G); return fala(fp('pasS', [`${n(x)} leu a Constituição inteira na fila do pão, pediu caneta e assinou. O censo subiu.`, `${n(x)} perguntou se o seu país tem imposto. Você disse que tem louça. ${B.gp(x, 'Ele', 'Ela')} aceitou.`, `${n(x)} já tinha dois passaportes e nenhum com batata. Virou cidad${B.gp(x, 'ão', 'ã')} na hora.`]), '🛂', 'good'); }
        return fala(fp('pasN', ['Um senhor carimbou a mão, agradeceu e foi embora com o pão. Turista.', 'Três pessoas pediram asilo. Era por causa da chuva.', 'A moça do caixa achou lindo e perguntou se aceita cartão.', 'Ofereceram a você a cidadania da padaria. Você ficou de pensar.', 'Um menino quis saber se no seu país tem escola. Você disse que não. Ele quis. A mãe não.']), '🛂', '', { nolog: true });
      } }));
      return L;
    },
    chama: G => (G.mn ? `População: ${pop(G)}` : 'Sem país'),
    fim: G => { const m = G.mn; return !m ? '' : m.p && id(m.p[0]) ? `${B.cap(oN(m))} ficou com ${n(id(m.p[0]))}.` : `${B.cap(oN(m))} existiu por ${B.anos(G.year - m.y)}.`; },
    st: [
      { t: 'Naturalizar cinco pessoas que não são da família', ok: G => (G.ql.ci || 0) >= ALVO, pr: G => prog(G.ql.ci || 0, ALVO, `${G.ql.ci || 0} de ${ALVO}, com carimbo de batata`) },
      { t: 'Receber a resposta de um país de verdade', ok: G => !!(G.mn && G.mn.rc), pr: G => (G.mn && G.mn.c ? [0.6, 'A carta já foi. O correio é que não tem pressa'] : [0, 'Falta escrever a carta']) },
      { t: 'Passar a faixa para alguém da família', ok: G => !!(G.mn && G.mn.p), pr: G => [G.mn && G.mn.gv ? 0 : 0.2, G.mn && G.mn.gv ? 'O país está na gaveta' : 'A faixa está passada a ferro'] }
    ]
  });
  QL.arte.pais = () => W('#bfe3dc', r(0, 82, 160, 18, '#d9b48a') + p('M0 82h160', '', 1) + r(18, -8, 62, 92, '#f4f7f8', 1, 7) + p('M18 26h62', '', 1) + p('M72 8v12M72 34v18', '', 3.4) + g(47, 56, 1, r(-19, -23, 38, 44, '#fffdf3', 1, 1) + r(-13, -17, 26, 14, '#2f7d4f', 1.5) + p('M-13-17L0-10-13-3z', '#ffc83d', 1.2) + p('M-13 4h26M-13 10h26M-13 16h16', '', 2, '#b9b2a4') + c(-15, -20, 3, '#df3e33', 1.5) + c(15, -20, 3, '#4a90d9', 1.5)) +
    g(120, 58, 1.05, p('M-14 34V17Q-14 9 0 9T14 17V34z', '#6b5bd2', 1) + p('M-10 11L10 32', '', 5, '#ffc83d') + c(0, -3, 11.5, '#a9683f', 1) + p('M-11-4Q-12-15 0-15T11-4Q5-8 0-8T-11-4z', '#1e1b2e', 1) + c(-4, -1, 1.5, K) + c(4, -1, 1.5, K) + p('M-4 4Q0 7 4 4', '', 1.7) + p('M-9-14L-9-22-3-17 0-24 3-17 9-22 9-14z', '#ffc83d', 1)) + r(98, 90, 44, 5, '#8a5a34', 1, 2) + t(134, 34, '1', 22, '#17798a'));
}

// ======================================================================
// A GARAGEM DO INVENTOR
// ======================================================================
if (S.invencao && S.invencao.caderno && S.invencaoTxt && S.invencaoTxt.PAR) {
  const IV = S.invencao, X = S.invencaoTxt;
  const pagina = (G, w, y, e, yv) => { // uma página que já estava no caderno quando ele chegou
    const s = G.iv, us = new Set(s.l.map(I => [I.a, I.b].sort().join('.'))), k = B.pick(Object.keys(X.PAR).filter(z => X.PAR[z] && !X.PAR[z].j && !us.has(z.split('.').sort().join('.')))); if (!k) return null; const [a, b] = k.split('.');
    const I = { i: ++s.k, a, b, y, s: B.rand(1, 99999), r: 0, au: w, gv: 1, e }; if (yv) I.yv = yv; s.l.push(I); return I;
  };
  const dele = G => ((G.iv && G.iv.l) || []).filter(I => I.au && !I.kd), minhas = G => ((G.iv && G.iv.l) || []).filter(I => !I.au), vendi = G => minhas(G).reduce((s, I) => s + (I.vd || 0), 0);
  QL.vida({
    id: 'garagem', gr: 'meio', ic: '🔩', n: 'Herança: uma garagem', idade: 34, bt: 'Levantar a porta',
    d: 'O carro nunca coube. O futuro, talvez.',
    rg: 'Aos 34, você fica com a casa da família, a garagem e um caderno de invenções que ninguém quis. O mundo ainda pode mudar de ideia sobre elas.',
    passado: {
      jobs: ['mecanico', 'auxiliar_administrativo', 'vendedor_loja', 'motorista_onibus', 'recepcionista'], sem: /^(iv_|cx_|wk_|md_)/,
      ano: async (a, G, h) => { if (a === 9) h.log('Em casa, a garagem sempre fez barulho depois do jantar. Você dormia melhor com ele.'); if (a === 24) h.par(); if (a === 27) await h.casa(h.par()); if (a === 29) await h.filho(B.spouse()); if (a === 31) h.amigo(1); },
      pronto: (G, h) => {
        const q = G.ql, y = G.year; let w = B.npcs('pai').find(x => !x.away) || G.npcs.find(x => x.rel === 'pai' && !x.away) || B.npcs('mae')[0] || G.npcs.find(x => x.rel === 'mae'); if (!w) w = B.newNpc({ rel: 'pai', g: 'm', age: 66, bond: 74 });
        const viva = mor(w), pq = B.gp(w, 'Seu pai', 'Sua mãe'), e = B.gp(w, 'ele', 'ela'), nm = [B.name(w), w.g]; q.au = w.id; q.ac = 0;
        G.iv = { v: 1, k: 0, l: [] }; pagina(G, nm, y - B.rand(27, 31), 'C', y + B.rand(2, 4)); pagina(G, nm, y - B.rand(21, 25), 'N'); pagina(G, nm, y - B.rand(14, 18), 'C', y + B.rand(11, 15)); pagina(G, nm, y - B.rand(7, 11), 'C', y + B.rand(22, 28)); G.iv.l.sort((a, b) => a.y - b.y);
        if (!G.job) h.emprego(['mecanico', 'auxiliar_administrativo', 'vendedor_loja']);
        G.assets = G.assets.filter(a => a.kind !== 'casa'); G.home = null; h.imovel({ name: 'Casa com garagem', value: 210000, cond: 66, mudo: true }); G.money = B.clamp(G.money, 3000, 60000); G.me.hap = Math.max(52, Math.min(G.me.hap, 74));
        B.memory('Ficou com a garagem e o caderno de invenções', '🔩');
        B.log(viva ? `${pq} se mudou para um apartamento sem garagem e deixou a casa com você. Na entrega das chaves, separou uma: “Essa é a única que importa”.` : `A casa de ${n(w)} ficou com você. Na divisão, todo mundo disputou a panela de pressão. O caderno de invenções, ninguém pediu.`, 'big');
      }
    },
    abre: G => { const w = id(G.ql.au), nomeW = w ? n(w) : 'Alguém', L = dele(G); QL.capitulo(QL.def('garagem'), `A porta emperra na metade, e você entra abaixad${o()}. Tem cheiro de solda, quatro latas de parafuso e um caderno de capa dura: ${qt(L.length, 'invenção', 'invenções')} de ${nomeW}, todas recusadas. Na última folha está escrito: “Era cedo.”`, [
      { t: 'Acender a luz da bancada', fx: () => { B.stat('hap', 6); return { t: 'A lâmpada pensou um pouco e acendeu. O banco ainda está na altura certa. O caderno e a bancada ficam em Ações, a qualquer hora.', c: 'good', icon: '💡' }; } },
      { t: 'Ver se dá para guardar o carro', fx: () => { B.stat('int', 2); return { t: 'Você mediu com a trena da própria garagem. Não dá. Na parede, a lápis, já estavam anotadas onze medições iguais.', icon: '📏' }; } }
    ]); },
    itens: G => {
      const q = G.ql, L = dele(G), w = id(q.au), nw = w ? n(w) : 'quem veio antes', V = L.filter(I => I.vo).length;
      return [{ h: 'O caderno', r: qt(L.length, 'página dele', 'páginas dele').replace(/dele$/, w && w.g === 'f' ? 'dela' : 'dele') }, { icon: '📓', t: `As invenções de ${nw}`, s: V ? `O mundo já voltou atrás ${V === 1 ? 'uma vez' : V + ' vezes'}` : 'Recusadas, por enquanto', go: true, fn: abreTela(IV.caderno) },
        ac({ icon: '🧰', t: 'Arrumar uma prateleira', s: 'Uma por ano. São muitas', dis: !livre(G), k: 'pra', cheio: 'A prateleira deste ano já foi', fx: () => {
          B.stat('hap', 4); if ((q.ac || 0) < 3 && B.chance(0.3)) { const I = pagina(G, (L[0] && L[0].au) || [nw, w ? w.g : 'm'], G.year - B.rand(12, 26), 'C', G.year + B.rand(6, 24)); if (I) { q.ac = (q.ac || 0) + 1; return fala(`Atrás de uma lata de tinta tinha uma folha solta do caderno: “${IV.nome(I)}”. Você colou de volta, com fita isolante, como mandava a tradição.`, '📓', 'good'); } }
          return fala(fp('gar', [`Você achou onze chaves sem fechadura e uma fechadura sem chave. Nenhuma das onze serve.`, `Um pote dizia “parafusos que sobraram”. Sobraram de quê, ninguém nunca perguntou.`, `Você achou um rádio desmontado com um bilhete: “funcionava antes de eu consertar”.`, `Embaixo da bancada tinha um banquinho pequeno. Era o seu. Você sentava ali e segurava a lanterna errado.`, `Você jogou fora um cabo que não servia para nada. Na quinta-feira, precisou dele.`, `Você separou o que é lixo do que é invenção. A pilha do meio foi a maior.`, `Uma caixa dizia “não abrir”. Dentro tinha outra, que dizia “eu avisei”.`, `Você ligou uma coisa na tomada para ver o que era. Era a luz da vizinha.`]), '🧰', 'good', { nolog: true });
        } })];
    },
    chama: G => `${qt(((G.iv && G.iv.l) || []).length, 'invenção', 'invenções')} no caderno`,
    st: [
      { t: 'Ver o mundo pedir uma das invenções recusadas', ok: G => dele(G).some(I => I.vo), pr: () => [0.4, 'O mundo está quase lá'] },
      { t: 'Vender uma invenção sua', ok: G => vendi(G) > 0, pr: G => (minhas(G).length ? [0.5, 'Falta levar à feira'] : [0, 'A bancada fica em Ações']) },
      { t: 'Passar o caderno adiante', ok: G => !!(G.iv && G.iv.dn), pr: G => prog(Math.min(2, minhas(G).length), 3, `${minhas(G).length} de 2 páginas suas no caderno`) }
    ]
  });
  QL.arte.garagem = () => W('#d8cdf0', r(12, 14, 136, 74, '#8d93a6', 1, 2) + r(20, 22, 120, 66, '#3d3866', 1) + r(20, 14, 120, 13, '#c9c9d9', 1) + p('M20 20h120', '', 1.4) + p('M80 27v7', '', 1.6, '#c9c9d9') + p('M72 40Q72 34 80 34T88 40z', '#ffc83d', 1) + p('M72 40L44 88H116L88 40z', '#ffe9a81f') + r(34, 68, 92, 6, '#c98a52', 1) + r(40, 74, 6, 14, '#8a5a34', 1) + r(114, 74, 6, 14, '#8a5a34', 1) +
    g(80, 52, 1, p('M0-4V16M0 16Q0 21 5 20', '', 2.4, '#ffe9b8') + p('M-20-2Q-18-17 0-18T20-2Q13-6 7-2Q0-6-7-2Q-13-6-20-2z', '#df3e33', 1) + g(0, -20, 1, c(0, 0, 3, '#fff', 1) + p('M0-2Q-3-10 0-11T0-2M2 0Q10-3 11 0T2 0M-2 0Q-10 3-11 0T-2 0', '#8fd3f4', 1.4))) + r(44, 56, 15, 12, '#a35c33', 1, 1) + p('M47 60h9M47 64h6', '', 1.5, '#fff3d6') + r(104, 58, 9, 10, '#8fd3f4', 1, 1) + p('M106 58v-6M109 58v-9M111 58v-5', '', 1.8, '#ffc83d') + p('M126 34v14M122 34h8M32 34l6 6M38 34l-6 6', '', 2.2, '#c9c9d9'));
}

// ======================================================================
// QUARENTA E SETE ANOS DE MATERIAL
// ======================================================================
if (S.comedia && S.comedia.view && S.comedia.st) {
  const HU = S.comedia, st = G => HU.st(G), assuntos = G => { try { return HU.material(G).length; } catch (e) { return 0; } };
  QL.vida({
    id: 'graca', gr: 'meio', ic: '🎤', n: 'Rir para não pagar', idade: 47, bt: 'Assinar a lista',
    d: 'Nada na sua vida deu muito certo. Dá uma hora de show.',
    rg: 'Aos 47, depois de um divórcio, umas demissões e muita reunião de condomínio, você vê um microfone aberto num bar. Tudo o que aconteceu com você agora é material.',
    passado: {
      jobs: ['auxiliar_administrativo', 'telemarketing', 'vendedor_loja', 'recepcionista', 'contador'], sem: /^(hu_|cx_|wk_|md_)/,
      ano: async (a, G, h) => {
        if (a === 22) h.par(); if (a === 25) await h.casa(h.par()); if (a === 28 && B.spouse()) await h.filho(B.spouse()); if (a === 30) h.amigo(2);
        if (a === 33 || a === 41) { if (G.job) { S.career.quit(true); B.incFlag('fired'); h.log(a === 33 ? 'Demitiram você numa sexta, às seis e cinco. Pediram desculpa pelos cinco minutos.' : 'A firma fez um corte. O corte foi você e uma samambaia. A samambaia foi recontratada.', 'bad'); } }
        if (a === 44 && B.spouse()) { const x = await h.divorcia(true); if (x) h.log(`O casamento com ${n(x)} acabou em bons termos. Os termos ficaram com ${B.gp(x, 'ele', 'ela')}.`); }
      },
      pronto: (G, h) => {
        if (!G.job) h.emprego(['auxiliar_administrativo', 'recepcionista', 'vendedor_loja']); if (!G.home) { G.rent = null; h.aluga('Quitinete em cima do bar', 9000); }
        B.npcs(['namorado', 'noivo']).forEach(x => { x.rel = 'ex'; }); G.money = B.clamp(G.money, 1800, 40000); G.me.hap = 47; G.ql.ca = 0;
        B.log('Você contou a história do divórcio na fila do banco, só para passar o tempo. Riram três pessoas e o segurança. O segurança disse: “Lá no bar tem microfone às quintas”.', 'big');
      }
    },
    abre: G => {
      const ex = B.npcs('ex').slice(-1)[0], ch = [['Pela história do divórcio', `Você ensaiou no espelho a história ${ex ? B.gp(ex, 'do ', 'da ') + n(ex) : 'do divórcio'}. No espelho, os dois lados riram. É a primeira vez que concordam.`], ['Pela história da demissão', 'Você ensaiou a história da demissão. Doeu até a metade. Da metade em diante, ficou boa.'], ['Pela história da sua mãe', 'Você ensaiou a história da sua mãe. Mudou o nome dela, por segurança. Ela vai saber.']];
      QL.capitulo(QL.def('graca'), `Quinta-feira. A lista do microfone aberto fica presa no balcão com um abridor de garrafa. São três piadas por pessoa. Você tem ${B.anos(G.me.age)} de assunto e uma caneta emprestada. Por onde começa?`, ch.map(x => ({ t: x[0], fx: () => { const h = st(B.G); h.sk = Math.min(100, (h.sk || 0) + 4); B.stat('hap', 5); return { t: x[1] + ' O palco fica em Carreira, a qualquer hora.', c: 'good', icon: '🎙️' }; } })));
    },
    itens: G => {
      const h = st(G), q = G.ql, nA = assuntos(G);
      return [{ h: 'O material' }, { icon: '🎙️', t: 'Ir para o palco', s: h.n ? `${qt(h.n, 'noite', 'noites')} até hoje` : 'A lista está no balcão', dis: !livre(G), go: true, fn: abreTela(HU.view) }, { icon: '📓', t: nA ? `${qt(nA, 'assunto', 'assuntos')} no caderninho` : 'O caderninho está em branco', s: 'Quanto pior o ano, melhor a página' },
        ac({ icon: '🍽️', t: 'Testar uma piada no jantar', s: 'A plateia mais difícil que existe', dis: !livre(G), k: 'jan', cheio: 'A plateia pediu para jantar em paz este ano', fx: () => {
          q.ca = (q.ca || 0) + 1; h.sk = Math.min(100, (h.sk || 0) + 2); B.stat('hap', 3); const x = B.kids().filter(z => z.age >= 6 && !z.away)[0] || B.friends()[0];
          return fala(x ? fp('janA', [`${n(x)} ouviu até o fim e perguntou se era verdade. Era. Aí riu.`, `${n(x)} não riu. Dois dias depois, mandou mensagem: “entendi”.`, `${n(x)} riu antes do final. Você ainda não sabe do quê.`, `${n(x)} disse que a piada era boa, mas que você explicou. Você explicou por quê.`, `${n(x)} pediu para sair da piada. Você trocou o nome. Todo mundo sabe quem é.`]) : fp('janS', ['Você contou a piada para a geladeira. Ela fez um barulho no fim. Conta.', 'Você testou a piada sozinh@, com a televisão ligada. A risada gravada entrou na hora certa.', 'Você contou a piada em voz alta. O vizinho de cima bateu no chão, duas vezes. Bis ou reclamação.'].map(z => QL.gx(z))), '🍽️', 'good', { nolog: true });
        } })];
    },
    chama: G => { const h = G.hu; return h && h.b ? `“${h.b[2]}”` : h && h.n ? `${qt(h.n, 'noite', 'noites')} de palco` : 'A lista está no balcão'; },
    st: [
      { t: 'Ganhar um bordão', ok: G => !!(G.hu && G.hu.b), pr: G => [Math.min(0.8, ((G.hu && G.hu.n) || 0) / 10), G.hu && G.hu.n ? 'Falta uma piada grudar' : 'Falta subir no palco'] },
      { t: 'Chegar ao teatro', ok: G => !!(G.hu && G.hu.lv >= 2), pr: G => prog((G.hu && G.hu.r) || 0, 50, `Respeito: ${Math.round((G.hu && G.hu.r) || 0)} de 50`) },
      { t: 'Gravar o seu especial', ok: G => !!(G.hu && G.hu.es), pr: G => prog((G.hu && G.hu.r) || 0, 80, `Respeito: ${Math.round((G.hu && G.hu.r) || 0)} de 80`) }
    ]
  });
  QL.arte.graca = () => W('#a34a35', [18, 34, 50, 66].map((y, i) => p(`M0 ${y}h160`, '', 1.6, '#8a3a28') + [0, 1, 2, 3, 4, 5].map(k => p(`M${k * 32 + (i % 2 ? 16 : 0)} ${y - 16}v16`, '', 1.6, '#8a3a28')).join('')).join('') + p('M80-10L28 90H132z', '#ffe9a833') + r(0, 82, 160, 18, '#5b3a22') + p('M0 82h160', '', 1) + p('M80 86m-46 0a46 7 0 1 0 92 0a46 7 0 1 0-92 0', '#ffe08a') +
    p('M58 88V44M50 88h16', '', 3, '#c9c9d9') + g(58, 38, 1, r(-5, -8, 10, 15, '#3b3a55', 1, 5) + p('M-5-2h10', '', 1.4, '#c9c9d9')) + g(88, 48, 1.05, p('M-14 38V17Q-14 9 0 9T14 17V38z', '#17798a', 1) + p('M-13 18L-24 4', '', 5, '#17798a') + c(-25, 3, 3.5, '#ffd9b3', 1) + c(0, -3, 11.5, '#ffd9b3', 1) + p('M-11-3Q-13-14 0-15T11-3L9-8Q0-12-9-8z', '#8a8a99', 1) + c(-4, -1, 1.5, K) + c(4, -1, 1.5, K) + p('M-5 3Q0 10 5 3z', '#fff', 1.5)) + g(122, 74, 1, r(-11, -8, 22, 5, '#c98a52', 1, 2) + p('M-8-3L-10 14M8-3L10 14', '', 2.4) + p('M-3-8v-9h6v9z', '#8fd3f4', 1.5)) + QL.tinta.bal(108, 16, 34, 17, 'rá!', 11));
}
void R;
})();
