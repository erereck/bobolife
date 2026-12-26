/* BoboLife — minijogos de sempre: prova, entrevista, ponteiro, sequência, labirinto, briga, pênalti e cassino.
   Refeitos na versão 15 em cima do motor de sessão do mini2 (B.m2.session): X para sair, "Resolver no automático", Esc, teclado, pausa em segundo plano.
   As regras ficam em B.m1.L, sem tela: os robôs que acertam a dificuldade jogam com as mesmas funções.
   Devolvem o de sempre: quiz { correct, total } · interview soma · timing 0..2 · simon nível · maze e fight sim/não · penalty gols · cassino multiplicador.
   G.mj = { q: [perguntas já vistas nesta vida], i: [perguntas de entrevista] } */
'use strict';
(function () {
const B = window.B;
const MI = B.mini = {};
const M1 = B.m1 = {}, L = M1.L = {};
const esc = s => B.esc(s);
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const RD = () => Math.random(), pk = a => a[Math.floor(RD() * a.length)];
const fp = (k, a) => (B.G && B.freshPick ? B.freshPick('mj_' + k, a) : pk(a));
const sfx = k => { try { B.sfx(k); } catch (e) { } };
const tom = (f, d = 0.1, t = 'triangle', v = 0.045) => { try { if (B.som) B.som.tone(f, d, t, v); } catch (e) { } };
const vib = n => { try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate(n); } catch (e) { } };
const calmo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const g = (m, f) => (B.G && B.G.me ? B.g(m, f) : m);
const emoji = t => { const m = /^\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*/u.exec(String(t || '')); return m ? m[0] : ''; };
const D4 = [[0, -1], [0, 1], [-1, 0], [1, 0]];

B.css(`
.mj-pts{display:flex;justify-content:center;gap:7px;margin:0 0 10px;min-height:14px}
.mj-pts i{width:14px;height:14px;border-radius:50%;background:var(--line);transition:transform .15s}
.mj-pts i.now{box-shadow:0 0 0 3px var(--sun)}.mj-pts i.a{background:var(--good)}.mj-pts i.b{background:var(--bad)}.mj-pts i.c{background:var(--sun)}
.m2 .qa .btn{min-height:50px;touch-action:manipulation}
.m2-quiz .q,.m2-interview .q{margin:6px 0 12px;min-height:46px;overflow-wrap:break-word}
.m2-quiz .timer.fim i{background:var(--bad);animation:mj-pi .5s steps(2) infinite}
@keyframes mj-pi{50%{opacity:.35}}
.m2 .qa .btn:is(.ok,.no,.x)[disabled],.m2-timing .m2-big[disabled]{opacity:1}
.m2 .qa .btn.x{background:var(--line)}
.mj-r{min-height:22px;margin:10px 0 0;font-weight:800;font-size:15px;line-height:1.3}
.mj-r.a{color:var(--good)}.mj-r.b{color:var(--bad)}
.mj-chefe{display:flex;align-items:center;gap:12px;text-align:left;margin:4px 0 10px}
.mj-chefe>span{flex:none;position:relative;width:70px;height:70px;border-radius:50%;background:var(--bg2);border:3px solid var(--ink);display:grid;place-items:center;font-size:40px;line-height:1}
.mj-chefe>span i{position:absolute;right:-10px;bottom:-6px;font-style:normal;font-size:26px}
.mj-chefe .q{margin:0;flex:1;min-width:0}

.mj-al{position:relative;width:100%;touch-action:manipulation;-webkit-user-select:none;user-select:none;cursor:pointer;margin:6px 0 10px}
.mj-al .track{margin:22px 0 8px;height:56px;overflow:visible}
.mj-al .needle{will-change:left}
.mj-al .needle b{position:absolute;left:50%;top:-24px;transform:translateX(-50%);font-size:22px;line-height:1}
.mj-al svg{display:block;width:100%;max-height:44vh;margin:0 auto}
.mj-col{position:relative;height:min(38vh,250px);width:132px;margin:4px auto 6px;border-radius:16px;border:3px solid var(--ink);background:var(--bg2);overflow:hidden}
.mj-col u{position:absolute;left:0;right:0;background:rgba(20,163,154,.4)}
.mj-col u.p{background:var(--sun)}
.mj-col s{position:absolute;left:0;right:0;height:0;border-top:4px solid var(--tom);text-decoration:none;will-change:bottom}
.mj-col s b{position:absolute;left:50%;top:-23px;transform:translateX(-50%);font-size:38px;line-height:42px}
.mj-al .m2-fb{top:30%}
.m2-timing .m2-big{min-height:64px;font-size:21px}

.m2-simon .simon{max-width:min(300px,44vh);margin:8px auto}
.m2-simon .simon button{touch-action:manipulation;border-color:var(--ink);opacity:.78}
.m2-simon .simon button.lit{opacity:1}
.m2-simon .simon button.er{background:var(--tom);opacity:1}
.m2-simon .simon.vez button{opacity:1}

.m2-maze .maze{touch-action:none;-webkit-user-select:none;user-select:none;max-width:min(340px,44vh);margin:4px auto 8px}
.m2-maze .maze div{position:relative;background:var(--cl,#f4f1ea) var(--es,#0c0a13);--tg:0}
.m2-maze .maze div.w{background:var(--cl,#1e1b2e) var(--es,#6f68a8)}
.m2-maze .maze div.v{box-shadow:inset 0 0 0 3px rgba(255,90,78,.6)}
.m2-maze .maze div.s{box-shadow:inset 0 0 0 3px var(--teal)}
.m2-maze .maze div.k{background:var(--tom)}
.m2-maze.curto .maze{max-width:41vh}.m2-maze.curto .pad{grid-template-columns:repeat(4,1fr);max-width:none}.m2-maze.curto .pad span{display:none}
.m2-maze.curto .pad [data-d="2"]{order:1}.m2-maze.curto .pad [data-d="0"]{order:2}.m2-maze.curto .pad [data-d="1"]{order:3}.m2-maze.curto .pad [data-d="3"]{order:4}
.m2-quiz.curto .sub,.m2-interview.curto .mj-pts{display:none}.m2-quiz.curto .qa{gap:6px}.m2-fight.curto .qa small{display:none}.m2-fight.curto .qa .btn{min-height:50px}.m2-fight.curto .mj-lu>span,.m2-fight.curto .mj-lu>span svg{width:60px;height:60px;line-height:60px;font-size:38px}
.m2-maze .pad .btn{touch-action:none;min-height:48px}
.m2-maze .m3-auto{margin-top:2px}

.mj-rg{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;margin:2px 0 4px}
.mj-lu{min-width:0}
.mj-lu>span{display:block;width:78px;height:78px;margin:0 auto 4px;border-radius:50%;background:var(--bg2);font-size:50px;line-height:78px;position:relative}
.mj-lu>span svg,.mj-lu>span .av{width:78px;height:78px;display:block;border-radius:50%}
.mj-lu>span i{position:absolute;font-style:normal;font-size:24px;line-height:1}
.mj-lu>span i:nth-of-type(1){right:-6px;top:2px}.mj-lu>span i:nth-of-type(2){left:-6px;top:12px}.mj-lu>span i:nth-of-type(3){right:4px;bottom:-4px}
.mj-lu b{display:block;font:600 14px/1.15 var(--f-t);overflow-wrap:anywhere}
.mj-lu .tr{height:13px;border-radius:9px;background:var(--line);overflow:hidden;margin-top:4px;border:2px solid var(--ink)}
.mj-lu .tr i{display:block;height:100%;width:100%;background:var(--good);transition:width .25s}
.mj-lu.op .tr i{background:var(--bad)}
.mj-lu.ai>span{animation:mj-ai .3s}.mj-lu.vai>span{animation:mj-vd .25s}.mj-lu.op.vai>span{animation:mj-ve .25s}
@keyframes mj-ai{30%{transform:translateX(-7px) rotate(-8deg)}70%{transform:translateX(6px) rotate(6deg)}}
@keyframes mj-vd{50%{transform:translateX(26px)}}@keyframes mj-ve{50%{transform:translateX(-26px)}}
.mj-x{font:700 24px var(--f-t);color:var(--tx2)}
.mj-in{background:var(--bg2);border-radius:14px;padding:9px 10px;margin:8px 0;font-weight:800;font-size:15.5px;line-height:1.3;min-height:78px;display:grid;place-items:center}
.m2-fight.curto .mj-in{font-size:14px}
.m2-fight .fightlog{min-height:40px;margin:0 0 8px;font-size:14.5px;color:var(--tx2)}
.m2-fight .qa{grid-template-columns:1fr 1fr}
.m2-fight .qa .dica{box-shadow:0 0 0 3px var(--sun)}
.m2-fight .qa .btn{min-height:62px;flex-direction:column;gap:1px;padding:6px}
.m2-fight .qa .btn small{font:700 12.5px/1.2 var(--f-b);opacity:.8}

.mj-gol{position:relative;border:3px solid var(--ink);border-radius:16px;overflow:hidden;margin:2px 0 6px;-webkit-user-select:none;user-select:none}
.mj-gol svg{display:block;width:100%}
.mj-gol .kp,.mj-gol .bo{transition:transform .36s ease-out}
.mj-gol .zz{position:absolute;left:5.5%;right:5.5%;top:9%;height:61%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr}
.mj-gol .zz button{display:grid;place-items:center;min-height:44px;touch-action:manipulation}
.mj-gol .zz button::after{content:'';width:34px;height:34px;border-radius:50%;border:3px dashed #fff;background:rgba(255,255,255,.22);opacity:.95}
.mj-gol .zz button:active::after,.mj-gol .zz button.on::after{background:var(--sun);border-style:solid}
.mj-gol .zz.off button::after{visibility:hidden}.mj-gol .zz.off button.on::after{visibility:visible;opacity:.6}
.mj-gol .m2-fb{top:36%;font-size:30px}
.mj-gol .m2-fb,.mj-gol .m2-fb.good,.mj-gol .m2-fb.bad{color:#fff;text-shadow:0 3px 0 #1e1b2e,0 0 3px #1e1b2e,0 0 8px #1e1b2e}.mj-gol .m2-fb.good{color:#ffe27a}

.mj-fita{position:relative;height:64px;overflow:hidden;border:3px solid var(--ink);border-radius:14px;margin:6px 0 10px;background:var(--bg2)}
.mj-fita p{position:absolute;left:50%;top:0;margin:0;display:flex;height:100%;will-change:transform}
.mj-fita p b{flex:none;width:54px;display:grid;place-items:center;font:700 22px var(--f-t);color:#fff;border-right:2px solid var(--ink)}
.mj-fita::before,.mj-fita::after{content:'';position:absolute;z-index:1;left:50%;top:-1px;margin-left:-10px;border:10px solid transparent;border-top:13px solid var(--sun);border-bottom:0}.mj-fita::after{top:auto;bottom:-1px;border-top:0;border-bottom:13px solid var(--sun)}
.m2 .slots{cursor:pointer;touch-action:manipulation}
@media (prefers-reduced-motion:reduce){.mj-lu.ai>span,.mj-lu.vai>span,.mj-lu.op.vai>span,.m2-quiz .timer.fim i{animation:none}.mj-gol .kp,.mj-gol .bo{transition-duration:.01s}}
@media (orientation:landscape) and (max-height:500px){
.m2-maze{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:16px}
.m2-maze>:is(h3,.sub){grid-column:1/-1}.m2-maze.m2-maze>.maze{width:calc(100vh - 118px);max-width:none;margin:0;grid-row:3/6;grid-column:1}.m2-maze .maze div{font-size:14px}
.m2-blackjack{display:grid;grid-template-columns:1fr 1fr}.m2-blackjack>:is(h3,p:first-of-type,.m2-msg,.qa,.m2-big){grid-column:1/-1}.m2-blackjack>p:nth-of-type(3){grid-column:2;grid-row:3}.m2-blackjack>p:nth-of-type(2){grid-row:3}.m2-blackjack>.cards{grid-row:4}
.m2-maze>:is(.pad,.m2-hud,.m3-auto){grid-column:2}
.mj-gol{width:min(100%,calc((100vh - 170px)*1.5));margin:auto}.m2-penalty .m2-foe{display:none}.mj-col{height:calc(100vh - 210px)}
.m2-quiz .qa{grid-template-columns:1fr 1fr}.m2-fight .qa{grid-template-columns:repeat(4,1fr)}
}
`);

// abre a moldura do mini2; sem tela (simulação), devolve o resultado neutro
const abre = (nome, neutro, monta) => (B.m2 && B.m2.session ? B.m2.session(nome, { fallback: neutro, max: 900000 }, monta) : Promise.resolve(neutro));
// "Resolver no automático" some no primeiro lance. o.auto: 0 = sem botão (fliperama), 2 = já jogou este ano. fn devolve o resultado de quem pulou
const auto = (o, extra) => (o.auto === 0 ? '' : `<button class="m3-auto${o.auto === 2 ? ' rep' : ''}" type="button">${o.auto === 2 ? 'Já joguei este ano: resolver no automático' : 'Resolver no automático'}${extra || ''}</button>`);
const liga = (S, o, fn) => {
  const b = S.q('.m3-auto'); let foi = false;
  const pula = () => { if (foi) return undefined; const v = fn(); S.report(0, { auto: true }); return v; };
  if (b) b.onclick = S.guard(() => { if (foi) return; sfx('tap'); S.end(pula()); });
  // sair antes do primeiro lance vale como pular; no fliperama, é desistir
  const q0 = S.onQuit; if (b) S.onQuit = () => pula();
  // Ajustes → Minijogos desligados, ou Modo rápido: resolve antes de a tela aparecer
  if (b && B.m3 && B.m3.off && B.m3.off()) Promise.resolve().then(() => { if (!foi) S.end(pula()); });
  return () => { if (foi) return; foi = true; S.onQuit = q0; if (b) b.classList.add('off'); };
};
// tela pequena com letra grande: se o cartão passou da altura, aperta o que não faz falta (classe curto) em vez de fazer rolar no meio do jogo
const cabe = S => { const c = S.root, m = c && c.querySelector && c.querySelector('.m2'); if (m && c.scrollHeight > c.clientHeight + 2) m.classList.add('curto'); };
const pontos = (n, r, i) => `<div class="mj-pts" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${r[k] === undefined ? (k === i ? 'now' : '') : ['b', 'a', 'c'][r[k]]}"></i>`).join('')}</div>`;

// =====================================================================
// 1. PROVA
// =====================================================================
const cod = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
const vistas = new Set(); // sem vida aberta, vale a sessão
const est = () => { const G = B.G; if (!G) return null; return (G.mj = G.mj && typeof G.mj === 'object' ? G.mj : {}); };
const viu = (k, c) => { const s = est(); return s ? (s[k] || []).includes(c) : vistas.has(k + c); };
const anota = (k, c, max) => { const s = est(); if (!s) { vistas.add(k + c); return; } const a = s[k] = Array.isArray(s[k]) ? s[k] : []; a.push(c); if (a.length > max) a.splice(0, a.length - max); };
// perguntas que esta vida ainda não viu; acabaram, voltam as vistas há mais tempo
L.sorteia = (pool, n, k, texto, max) => {
  const novas = pool.filter(q => !viu(k, cod(texto(q))));
  let out = B.shuffle(novas).slice(0, n);
  if (out.length < n) { const a = (est() || {})[k] || [], ord = pool.filter(q => !out.includes(q)).sort((x, y) => a.lastIndexOf(cod(texto(x))) - a.lastIndexOf(cod(texto(y)))); out = out.concat(B.shuffle(ord.slice(0, Math.max(n, Math.ceil(ord.length / 3)))).slice(0, n - out.length)); }
  out.forEach(q => anota(k, cod(texto(q)), max));
  return out;
};
// quem pula acerta conforme a cabeça e o nível da pergunta
L.quizP = (int, lvl) => lim(0.32 + int / 175 - (lvl - 1) * 0.12, 0.15, 0.92);
const TIPO = [[/Conversa/, 'papo'], [/ENEM|Admiss|admiss|Vestibular/, 'enem'], [/⛵/, 'bar'], [/✈/, 'pil'], [/teórica/, 'cnh'], [/Concurso|concurso|OAB|PEB/, 'conc'], [/^Prova$|supletivo/, 'esc']];
const FIM_Q = {
  cheio: ['Tudo certo. Você conferiu três vezes procurando a pegadinha.', 'Nenhum erro. Alguém tentou olhar a sua folha e agora entende o motivo.', 'Gabaritou. O corretor largou a caneta vermelha sem usar.', 'Acertou tudo, inclusive aquela que você chutou de olho fechado.', 'Tudo certo. A caneta ainda está quente.'],
  bom: ['Foi bem. A que você errou estava na ponta da língua, do outro lado.', 'Bom resultado para quem trocou uma resposta certa no último segundo.', 'Você acertou o que sabia e uma parte do que não sabia.', 'Quase tudo. O resto a gente chama de margem de erro.', 'Foi bem, e saiu antes de alguém pedir para comparar respostas.'],
  meio: ['Metade certa, metade criativa.', 'Ficou no meio do caminho, igual à sua leitura do material.', 'Algumas certas, outras cheias de personalidade.', 'Você e a prova empataram. Ela pediu prorrogação.', 'Deu para reconhecer o assunto de longe.'],
  ruim: ['A prova ganhou com folga e ainda foi educada.', 'Você marcou com muita confiança. Faltou o resto.', 'A sua melhor resposta foi o nome no cabeçalho.', 'O gabarito e você não se conhecem.', 'Teve uma hora em que você leu a pergunta de trás para a frente. Fez mais sentido.'],
  zero: ['Zero. Chutando tudo na mesma letra, você teria ido melhor.', 'Nenhuma certa. Estatisticamente, isso também é difícil.', 'Zero redondo, sem nenhum risquinho para atrapalhar a forma.', 'Errou todas. A folha voltou com um bilhete: "Está tudo bem?"'],
  papo_bom: ['A pessoa riu e te ofereceu uma azeitona.', 'Ninguém desconfiou. Te convidaram até para um casamento.', 'Você falou pouco, com cara de quem tem iate. Funcionou.'],
  papo_ruim: ['Perguntaram de que família você era. Você respondeu "da minha".', 'O garçom passou a te seguir com a bandeja.', 'Você mudou de assunto quatro vezes na mesma frase.'],
  bar_bom: ['Você já distingue a proa da popa. O resto é maré.', 'O mar foi avisado.', 'Falta só o boné de capitão, que não cai na prova.'],
  bar_ruim: ['Pelas suas respostas, a proa fica onde der.', 'O barco continua amarrado, e aliviado.', 'O instrutor vestiu o colete antes de te dar a nota.'],
  pil_bom: ['A torre ficou mais tranquila.', 'Você já sabe o que fazer com cada alavanca. Inclusive deixar quieta.', 'O instrutor sorriu sem segurar em nada.'],
  pil_ruim: ['Por enquanto, o seu lugar é na janela.', 'O avião soube do resultado e ficou aliviado.', 'O instrutor lembrou que ônibus também é muito bom.'],
  cnh_bom: ['Você sabe quem tem a preferência. Agora falta convencer os outros motoristas.', 'As placas estão decoradas. As pessoas, a rua ensina.', 'Acertou o suficiente para reclamar do trânsito com propriedade.'],
  cnh_ruim: ['Você confundiu a placa e a preferência. No papel, ninguém se machuca.', 'Pelas suas respostas, o cruzamento ainda estaria parado.', 'O instrutor leu a sua prova e pôs o cinto de segurança.'],
  enem_bom: ['Você saiu antes do portão fechar e ainda sobrou meia barra de cereal.', 'O texto de apoio apoiou mesmo.', 'Foi bem até na questão que ocupava uma página inteira para perguntar uma coisa só.'],
  enem_ruim: ['Duas alternativas pareciam certas. Você sempre ficou com a outra.', 'O texto de apoio não apoiou ninguém.', 'Você leu a questão três vezes. Ela não mudou.'],
  conc_bom: ['O edital tinha oitenta páginas, e alguma delas entrou.', 'Você marcou o gabarito sem rasura. Metade dos candidatos já caiu aí.'],
  conc_ruim: ['Caiu justamente a parte do edital que você deixou para a véspera.', 'O candidato ao lado terminou em dez minutos e foi embora assobiando.'],
  esc_bom: ['A turma inteira quer sentar perto de você na próxima.', 'Alguém pediu para conferir com você. Que fase.'],
  esc_ruim: ['Caiu tudo o que você marcou com "isso não cai".', 'A matéria era outra. A do seu caderno também.']
};
const fimProva = (c, n, t) => {
  const r = c / n, k = c === n ? 'cheio' : !c ? 'zero' : r >= 0.6 ? 'bom' : r >= 0.4 ? 'meio' : 'ruim';
  const e = (TIPO.find(x => x[0].test(t)) || [])[1]; if (e === 'papo') { const z = r > 0.6 ? 'papo_bom' : 'papo_ruim'; return fp('q_' + z, FIM_Q[z]); } const x = e && FIM_Q[e + '_' + k];
  return fp('q_' + (x && RD() < 0.6 ? e + k : k), x && RD() < 0.6 ? FIM_Q[k].concat(x) : FIM_Q[k]);
};
const SIM = ['Isso!', 'Certa resposta.', 'Na mosca.', 'Essa você sabia.', 'Certa, e sem suar.', 'Boa!'], NAO = ['Não era essa.', 'Quase.', 'Bela tentativa.', 'A certa estava logo ali.', 'Essa doeu.', 'Hoje não.'];
MI.quiz = o => {
  o = o || {};
  const n0 = o.n || 4; let pool = o.pool && o.pool.length ? o.pool : B.QUIZ.filter(q => !o.lvl || ((q.lvl || 1) >= o.lvl[0] && (q.lvl || 1) <= o.lvl[1]));
  if (!pool.length) pool = B.QUIZ;
  if (!pool.length) return Promise.resolve({ correct: B.rand(0, n0), total: n0 });
  const qs = L.sorteia(pool, n0, 'q', q => q.q, 110), n = qs.length, T = (o.time || 20) * 1000, tit = o.title || 'Prova';
  return abre('quiz', { correct: Math.round(n / 2), total: n }, S => {
    let i = 0, c = 0, jogou = null; const res = [];
    const passo = () => {
      const q = qs[i], ans = B.shuffle(q.a.map((t, k) => ({ t, ok: k === 0 })));
      S.render(`<h3>${esc(tit)}</h3>${o.sub ? `<p class="sub" style="margin-bottom:8px">${esc(o.sub)}</p>` : ''}${pontos(n, res, i)}<div class="timer"><i class="mj-t" style="width:100%"></i></div>${q.cat ? `<p class="sub" style="margin:0">${esc(q.cat)}</p>` : ''}<p class="q">${esc(q.q)}</p><div class="qa">${ans.map((a, k) => `<button class="btn" type="button" data-k="${k}">${esc(a.t)}</button>`).join('')}</div><p class="mj-r" aria-live="polite"></p>${i ? '' : auto(o)}`);
      cabe(S); const el = S.q('.mj-t'), cx = S.q('.timer'), msg = S.q('.mj-r'), bt = S.qa('[data-k]'); let fim = false, seg = 6;
      S.onQuit = () => { S.report(c, { quit: true }); return { correct: c, total: n }; };
      if (!i) jogou = liga(S, o, () => { const G = B.G, it = G && G.me ? G.me.int : 50; let k = 0; for (const x of qs) if (B.chance(L.quizP(it, x.lvl || 0.6))) k++; return { correct: k, total: n }; });
      S.restart();
      const acaba = k => {
        if (fim) return; fim = true; S.stopLoop(); jogou(); cx.classList.remove('fim');
        const ok = k >= 0 && ans[k].ok; res.push(ok ? 1 : 0); if (ok) c++;
        bt.forEach((b, j) => { b.disabled = true; if (ans[j].ok) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
        const p = S.qa('.mj-pts i')[i]; if (p) p.className = ok ? 'a' : 'b';
        S.say(msg, ok ? fp('sim', SIM) : k < 0 ? 'Acabou o tempo.' : fp('nao', NAO), ok ? 'a' : 'b'); if (ok) { sfx('pop'); vib(10); } else { tom(196, 0.22, 'sawtooth', 0.03); vib(40); }
        let foi = false; const vai = () => { if (foi) return; foi = true; i++; if (i < n) passo(); else final(); };
        S.after(ok ? 750 : 1700, vai); S.after(260, () => { S.root.firstChild.onclick = S.guard(e => { if (!e.target.closest('.m2-x')) vai(); }); });
      };
      bt.forEach(b => { b.onclick = S.guard(() => acaba(+b.dataset.k)); });
      S.onKey = e => { const k = +e.key - 1; if (k >= 0 && k < ans.length) { acaba(k); return true; } return false; };
      S.loop(() => { const f = 1 - S.clock() / T; el.style.width = Math.max(0, f * 100) + '%'; const s = Math.ceil(f * T / 1000); if (s < seg && s <= 5 && s > 0) { seg = s; cx.classList.add('fim'); tom(880, 0.05, 'square', 0.015); } if (f <= 0) acaba(-1); });
    };
    const final = () => { S.report(c, { n }); S.finish({ correct: c, total: n }, { icon: c === n ? '💯' : c >= n / 2 ? '📝' : '😵', title: `${c} de ${n}`, text: fimProva(c, n, tit), sound: c >= n / 2 ? 'good' : 'bad' }); };
    passo();
  });
};

// =====================================================================
// 2. ENTREVISTA
// =====================================================================
const CHEFES = ['🧑‍💼', '👩‍💼', '👨‍💼', '👩‍🦳', '👨‍🦱', '👩‍🦱', '👵', '🧔'];
const REAGE = {
  2: [['🤩', 'Anotou e sublinhou duas vezes.'], ['😃', 'Largou a caneta para prestar atenção.'], ['🤩', 'Repetiu a sua resposta em voz baixa.'], ['😃', 'Olhou para a porta, com medo de você ir embora.']],
  1: [['🙂', 'Fez que sim com a cabeça.'], ['🙂', 'Anotou uma palavra. Só uma.'], ['🙂', 'Disse "certo" de um jeito bom.'], ['🙂', 'Marcou um quadradinho na folha.']],
  0: [['😐', 'Disse "interessante". Não parecia.'], ['😐', 'Mudou a caneta de mão.'], ['😐', 'Conferiu se esse era mesmo o seu currículo.'], ['😐', 'Tomou um gole de água bem demorado.']],
  n: [['😬', 'Tossiu para não rir.'], ['🫢', 'Virou a sua ficha de cabeça para baixo.'], ['😬', 'Perguntou se você queria uma água. Para viagem.'], ['😳', 'Escreveu alguma coisa e tampou com a mão.']]
};
const FIM_E = [
  ['Pediram o contato da pessoa que te criou, só para dar os parabéns.', 'Você saiu e ouviu alguém dizer "finalmente" atrás da porta.', 'Mostraram a máquina de café. Isso eles não mostram para qualquer um.', 'Perguntaram quando você pode começar e riram, mas ficaram esperando a resposta.'],
  ['Disseram "a gente se fala", com cara de quem vai mesmo falar.', 'O aperto de mão durou um pouco mais que o normal. Bom sinal, ou cola.', 'Foi uma boa conversa. Ninguém olhou o celular.', 'Você acertou o nome da empresa de primeira.'],
  ['O relógio da parede recebeu duas visitas durante a sua resposta.', 'Disseram que o processo é longo e o seu currículo, curto.', 'Você apertou a mão de todo mundo, inclusive de quem só veio trocar a lâmpada.', 'Agradeceram a sua presença. A presença.'],
  ['Acompanharam você até a porta, e depois até a calçada.', 'Alguém perguntou se era pegadinha e procurou a câmera.', 'O próximo candidato entrou sorrindo antes de você sair.', 'Vão contar essa entrevista na festa da firma. Sem maldade, mas vão.']
];
MI.interview = d => {
  const pool = B.INTERVIEW; if (!pool.length) return Promise.resolve(B.rand(-1, 2));
  const qs = L.sorteia(pool, 2, 'i', q => q.q, 60), n = qs.length, cargo = d && typeof d === 'object' && d.name ? (B.jt ? B.jt(d.name) : d.name) : 'emprego', quem = pk(CHEFES), o = {};
  return abre('interview', 1, S => {
    let i = 0, soma = 0, jogou = null; const res = [];
    const passo = () => {
      const q = qs[i], ans = B.shuffle(q.a);
      S.render(`<h3>Entrevista: ${esc(cargo)}</h3>${pontos(n, res, i)}<div class="mj-chefe"><span>${quem}<i></i></span><p class="q">"${esc(q.q)}"</p></div><div class="qa">${ans.map((a, k) => `<button class="btn" type="button" data-k="${k}">${esc(a.t)}</button>`).join('')}</div><p class="mj-r" aria-live="polite"></p>${i ? '' : auto(o)}`);
      cabe(S); const bt = S.qa('[data-k]'); let fim = false;
      S.onQuit = () => { S.report(0, { quit: true }); return soma; };
      if (!i) jogou = liga(S, o, () => { let s = 0; for (const x of qs) s += Math.max(0, B.pick(x.a).s || 0); return s; });
      const responde = k => {
        if (fim) return; fim = true; jogou(); const s = ans[k].s || 0; soma += s; res.push(s > 0 ? 1 : s < 0 ? 0 : 2);
        bt.forEach((b, j) => { b.disabled = true; if (j === k) b.classList.add(s > 0 ? 'ok' : s < 0 ? 'no' : 'x'); });
        const r = fp('e' + (s < 0 ? 'n' : Math.min(2, s)), REAGE[s < 0 ? 'n' : Math.min(2, s)]); S.q('.mj-chefe i').textContent = r[0]; S.say(S.q('.mj-r'), r[1], s > 0 ? 'a' : s < 0 ? 'b' : '');
        const p = S.qa('.mj-pts i')[i]; if (p) p.className = ['b', 'a', 'c'][res[i]]; if (s > 0) sfx('pop'); else tom(s < 0 ? 175 : 330, 0.16, 'triangle', 0.04);
        let foi = false; const vai = () => { if (foi) return; foi = true; i++; if (i < n) passo(); else final(); };
        S.after(1900, vai); S.after(300, () => { S.root.firstChild.onclick = S.guard(e => { if (!e.target.closest('.m2-x')) vai(); }); });
      };
      bt.forEach(b => { b.onclick = S.guard(() => responde(+b.dataset.k)); });
      S.onKey = e => { const k = +e.key - 1; if (k >= 0 && k < ans.length) { responde(k); return true; } return false; };
    };
    const final = () => { const k = soma >= 3 ? 0 : soma >= 1 ? 1 : soma >= -1 ? 2 : 3; S.report(Math.max(0, soma)); S.finish(soma, { icon: ['🤝', '🙂', '🕰️', '🫣'][k], title: ['Que entrevista!', 'Foi bem', 'Podia ser melhor', 'Aconteceu'][k], text: fp('ef' + k, FIM_E[k]), sound: k < 2 ? 'good' : 'bad' }); };
    passo();
  });
};

// =====================================================================
// 3. PONTEIRO — mesma regra, quatro cenas: barra, cadeado (gira), painel (arco) e subida
// =====================================================================
L.tmZona = (speed, rnd = RD) => { const w = 24 - Math.min(10, (speed || 1) * 4), x = 8 + rnd() * (84 - w), p = Math.max(5, w / 3); return { x, w, px: x + w / 2 - p / 2, pw: p }; };
L.tmNota = (c, z) => (c >= z.px && c <= z.px + z.pw ? 2 : c >= z.x && c <= z.x + z.w ? 1 : 0);
L.tmVel = (speed, r) => 60 * (speed || 1) * (0.9 + r * 0.15);
const cena = t => (/🔓|🔐|🏦|🚗|💣|🏠|🌀|🔄|🧨/u.test(t) ? 'giro' : /🚀|🌕|🧊|🎈|🏋|🍹|🌱|🎃|🔥|🍰/u.test(t) ? 'col' : /🎤|💃|🎵|🎸|🎭|🎬|📷|🥁|🏎/u.test(t) ? 'arco' : 'barra');
const PO = (cx, cy, r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
const ARCO = (cx, cy, r, a, b, c, w) => `<path d="M${PO(cx, cy, r, a)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${PO(cx, cy, r, b)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const TELAS = {
  barra: { h: (z, e) => `<div class="track"><div class="zone" style="left:${z.x}%;width:${z.w}%"></div><div class="zone perf" style="left:${z.px}%;width:${z.pw}%"></div><div class="needle">${e ? `<b>${e}</b>` : ''}</div></div>`, p: (S, v) => { S.q('.needle').style.left = `calc(${v}% - 3px)`; } },
  giro: { gira: 1, h: (z, e) => { const f = v => v / 100 * Math.PI * 2; return `<svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="100" fill="#3b3654" stroke="#1e1b2e" stroke-width="5"/><circle cx="110" cy="110" r="82" fill="none" stroke="#59527c" stroke-width="28"/>${ARCO(110, 110, 82, f(z.x), f(z.x + z.w), '#2fc4b6', 28)}${ARCO(110, 110, 82, f(z.px), f(z.px + z.pw), '#ffc83d', 28)}${Array.from({ length: 24 }, (_, i) => `<path d="M${PO(110, 110, 97, i * Math.PI / 12)}L${PO(110, 110, 91, i * Math.PI / 12)}" stroke="#fff" stroke-width="2" opacity=".6"/>`).join('')}<g class="ag"><path d="M110 110V17" stroke="#ff5a4e" stroke-width="7" stroke-linecap="round"/></g><circle cx="110" cy="110" r="33" fill="#f4f1ea" stroke="#1e1b2e" stroke-width="4"/><text x="110" y="123" font-size="36" text-anchor="middle">${e || '🔒'}</text></svg>`; }, p: (S, v) => { S.q('.ag').setAttribute('transform', `rotate(${(v * 3.6).toFixed(1)} 110 110)`); } },
  arco: { h: (z, e) => { const f = v => (v / 100 - 0.5) * 2.3; return `<svg viewBox="0 0 280 158" aria-hidden="true"><rect x="3" y="3" width="274" height="152" rx="18" fill="#fff6dd" stroke="#1e1b2e" stroke-width="5"/>${ARCO(140, 138, 104, f(0), f(100), '#ddd2b8', 26)}${ARCO(140, 138, 104, f(z.x), f(z.x + z.w), '#2fc4b6', 26)}${ARCO(140, 138, 104, f(z.px), f(z.px + z.pw), '#ffc83d', 26)}<g class="ag"><path d="M140 138V22" stroke="#d4362b" stroke-width="6" stroke-linecap="round"/></g><circle cx="140" cy="138" r="21" fill="#1e1b2e"/><text x="140" y="147" font-size="24" text-anchor="middle">${e || '🎵'}</text></svg>`; }, p: (S, v) => { S.q('.ag').setAttribute('transform', `rotate(${((v / 100 - 0.5) * 131.8).toFixed(1)} 140 138)`); } },
  col: { h: (z, e) => `<div class="mj-col"><u style="bottom:${z.x}%;height:${z.w}%"></u><u class="p" style="bottom:${z.px}%;height:${z.pw}%"></u><s><b>${e || '📍'}</b></s></div>`, p: (S, v) => { S.q('.mj-col s').style.bottom = `calc(${v}% - 2px)`; } }
};
const ERROU = [['Cedo demais!', 'Apressou!', 'Antes da hora!'], ['Passou do ponto!', 'Tarde demais!', 'Dormiu no ponto!']];
MI.timing = o => {
  o = o || {};
  const rounds = o.rounds || 1, tit = o.title || 'Na hora certa', tl = TELAS[o.cena] || TELAS[cena(tit)], e = emoji(tit), seco = calmo();
  return abre('timing', 1, S => {
    let r = 0, total = 0, jogou = null; const res = [];
    const passo = () => {
      const z = L.tmZona(o.speed), sp = L.tmVel(o.speed, r); let v = RD() < 0.5 || tl.gira ? 0 : 100, dir = v ? -1 : 1, ult = 0, fim = false, t = 0;
      if (tl.gira) v = (z.x + z.w + 12) % 100;
      S.render(`<h3>${esc(tit)}</h3>${o.sub ? `<p class="sub" style="margin-bottom:6px">${esc(o.sub)}</p>` : ''}${rounds > 1 ? pontos(rounds, res, r) : ''}<div class="mj-al" role="presentation">${tl.h(z, e)}<div class="m2-fb"></div></div><button class="btn primary big m2-big" id="tGo" type="button">PARAR!</button>${r ? '' : auto(o)}`);
      tl.p(S, v);
      S.onQuit = () => { S.report(0, { quit: true }); return 0; };
      if (!r) jogou = liga(S, o, () => { const x = B.randf(0, 1); return x < 0.18 ? 0 : x < 0.75 ? 1 : 2; }); // como uma pessoa comum: nem sempre dá certo
      const para = parado => {
        if (fim || t < 0.15) return; fim = true; S.stopLoop(); jogou();
        const s = parado ? 0 : L.tmNota(v, z), m = z.x + z.w / 2, dist = Math.min(Math.abs(v - z.x), Math.abs(v - z.x - z.w)), cedo = (v - m) * dir < 0;
        total += s; res.push(s === 2 ? 1 : s ? 2 : 0);
        S.pop(S.q('.m2-fb'), s === 2 ? pk(['PERFEITO!', 'NA MOSCA!', 'CRAVOU!']) : s ? pk(['Boa!', 'Valeu!', 'Entrou!']) : parado ? 'E aí?' : dist < 3.5 ? 'Por um fio!' : pk(ERROU[cedo ? 0 : 1]), s ? 'good' : 'bad');
        const b = S.q('#tGo'); b.disabled = true; b.textContent = s === 2 ? 'PERFEITO! ✨' : s ? 'Boa! 👍' : 'Errou! 💥';
        const p = S.qa('.mj-pts i')[r]; if (p) p.className = ['b', 'c', 'a'][s];
        if (s === 2) { sfx('good'); vib([15, 30, 15]); } else if (s) { sfx('pop'); vib(12); } else { tom(140, 0.2, 'sawtooth', 0.035); vib(60); }
        S.after(850, () => { r++; if (r < rounds) return passo(); const q = Math.round(total / rounds); S.report(q); return S.end(q); });
      };
      S.tap(S.q('#tGo'), () => para()); S.tap(S.q('.mj-al'), () => para());
      S.onKey = k => { if (k.key !== ' ' && k.key !== 'Enter') return false; if (!k.repeat) para(); return true; };
      S.loop(now => {
        const dt = ult ? Math.min(0.05, (now - ult) / 1000) : 0; ult = now; if (S.pzAt || fim) return; t += dt; v += dir * sp * dt;
        if (tl.gira) v = (v + 100) % 100; else if (v >= 100) { v = 100; dir = -1; if (!seco) tom(420, 0.03, 'sine', 0.012); } else if (v <= 0) { v = 0; dir = 1; }
        tl.p(S, v); if (t > 25) para(true);
      });
    };
    passo();
  });
};

// =====================================================================
// 4. SEQUÊNCIA — cada botão tem a sua nota; o ritmo aperta com o nível
// =====================================================================
const ICOS = [['🔒', '💾', '📡', '🧬', '⚡', '🛰️', '🔑', '🧱', '👾'], ['🍌', '🥁', '🐸', '🌵', '🎈', '🧀', '🪩', '🍉', '🦆'], ['☕', '🖨️', '📎', '🪴', '📞', '🍪', '🗂️', '🧾', '💡'], ['👣', '👏', '💃', '🕺', '🪘', '🎺', '🫰', '🌀', '✨']];
const icos = t => (/💻|🔐|💾|🛰/u.test(t) ? ICOS[0] : /👣|💃|🥁|🎭|🩰/u.test(t) ? ICOS[3] : pk(ICOS.slice(1, 3)));
const FIM_S = [
  ['Embolou logo no começo. Acontece com quem pisca.', 'Você repetiu com firmeza a sequência errada.', 'Os dedos foram para um lado e a memória, para o outro.', 'Um segundo de distração, e era um segundo só.'],
  ['Foi bem até o ponto em que tudo virou desenho.', 'A cabeça guardou o começo e o fim. O meio saiu para passear.', 'Você lembrava. O dedo é que discordou.', 'Faltou pouco. Aquele último botão tinha cara de outro.'],
  ['Repetiu tudo sem respirar. Pode respirar.', 'Decorou a sequência inteira e esqueceu onde deixou a chave.', 'Memória de quem lembra dívida dos outros.', 'Os dedos aprenderam sozinhos. Você só assistiu.']
];
const NOTAS = [262, 294, 330, 392, 440, 523, 587, 659, 784];
MI.simon = o => {
  o = o || {};
  const tit = o.title || 'Memória', ic = o.icons || icos(tit), rounds = o.rounds || 5, seq = [];
  return abre('simon', Math.ceil(rounds * 0.6), S => {
    let r = 0, k = 0, vez = false, nv = 0, jogou = null, ocio = 0, fim = false;
    S.render(`<h3>${esc(tit)}</h3>${o.sub ? `<p class="sub" style="margin-bottom:6px">${esc(o.sub)}</p>` : ''}${pontos(rounds, [], 0)}<p class="m2-msg" aria-live="polite">Olhe...</p><div class="simon">${ic.map((x, i) => `<button type="button" data-i="${i}" aria-label="Botão ${i + 1}">${x}</button>`).join('')}</div>${auto(o)}`);
    const bt = S.qa('[data-i]'), msg = S.q('.m2-msg'), cx = S.q('.simon'), pt = S.qa('.mj-pts i');
    const luz = (i, ms) => { bt[i].classList.add('lit'); tom(NOTAS[i], ms / 1000, 'triangle', 0.06); S.after(ms, () => bt[i].classList.remove('lit')); };
    S.onQuit = () => { S.report(nv, { quit: true }); return nv; };
    jogou = liga(S, o, () => Math.ceil(rounds * 0.6));
    const final = () => { S.report(nv, { n: rounds }); const q = nv >= rounds ? 2 : nv >= rounds / 2 ? 1 : 0; S.finish(nv, { icon: (o.ic || ['🔓', '🚨'])[q === 2 ? 0 : 1], title: q === 2 ? 'Sequência completa!' : nv ? `Parou no nível ${nv}` : 'Nem começou', text: q === 2 && o.win ? o.win : fp('s' + q, FIM_S[q]), sound: q === 2 ? 'good' : 'bad' }); };
    const mostra = () => {
      vez = false; k = 0; cx.classList.remove('vez'); let u; do { u = Math.floor(RD() * 9); } while (seq.length > 1 && u === seq[seq.length - 1] && u === seq[seq.length - 2]); seq.push(u);
      pt.forEach((p, i) => { p.className = i < r ? 'a' : i === r ? 'now' : ''; }); S.say(msg, r ? pk(['Olhe de novo...', 'Mais um...', 'Agora com mais um...']) : 'Olhe...');
      const d = Math.max(230, 400 - r * 34), gap = Math.max(90, 150 - r * 12);
      seq.forEach((i, j) => S.after(450 + j * (d + gap), () => luz(i, d)));
      S.after(450 + seq.length * (d + gap), () => { vez = true; cx.classList.add('vez'); S.say(msg, 'Sua vez!', 'good'); espera(); });
    };
    const espera = () => { S.cancel(ocio); ocio = S.after(15000, () => erro(-1)); };
    const erro = i => {
      if (fim) return; fim = true; vez = false; S.cancel(ocio); tom(130, 0.35, 'sawtooth', 0.04); vib([60, 40, 60]); if (i >= 0) bt[i].classList.add('er');
      S.say(msg, i < 0 ? 'Cadê você?' : `Era ${ic[seq[k]]}, e não ${ic[i]}`, 'bad'); if (pt[r]) pt[r].className = 'b';
      S.after(450, () => luz(seq[k], 600)); S.after(1500, final);
    };
    const toca = i => {
      if (!vez || fim) return; jogou(); espera(); if (i !== seq[k]) { erro(i); return; }
      luz(i, 170); vib(8); k++; S.say(msg, k < seq.length ? `${k} de ${seq.length}` : pk(['Isso!', 'Certinho!', 'Boa!']), 'good');
      if (k < seq.length) return;
      vez = false; S.cancel(ocio); r++; nv = r; if (r >= rounds) { fim = true; pt.forEach(p => { p.className = 'a'; }); S.after(650, final); } else S.after(420, mostra);
    };
    bt.forEach((b, i) => S.tap(b, () => toca(i)));
    S.onKey = e => { const i = +e.key - 1; if (i >= 0 && i < 9) { if (!e.repeat) toca(i); return true; } return false; };
    S.after(350, mostra);
  });
};

// =====================================================================
// 5. LABIRINTO — os guardas andam em ronda e a casa marcada em vermelho é o próximo passo deles
// =====================================================================
const N = 11, FIMX = N - 2, PASSOS = 70;
L.lbNovo = (rnd = RD) => {
  const R = (a, b) => a + Math.floor(rnd() * (b - a + 1)), mist = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const m = Array.from({ length: N }, () => Array(N).fill(1));
  const cava = (x, y) => { m[y][x] = 0; for (const [dx, dy] of mist([[2, 0], [-2, 0], [0, 2], [0, -2]])) { const a = x + dx, b = y + dy; if (a > 0 && b > 0 && a < N - 1 && b < N - 1 && m[b][a]) { m[y + dy / 2][x + dx / 2] = 0; cava(a, b); } } };
  cava(1, 1); for (let i = 0; i < 16; i++) { const x = R(1, N - 2), y = R(1, N - 2); if ((x + y) % 2) m[y][x] = 0; }
  const s = { m, x: 1, y: 1, n: 0, g: [], fim: 0 }, liv = [];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (!m[y][x] && x + y > 8 && x + y < 2 * FIMX - 2) liv.push([x, y]);
  for (const [x, y] of mist(liv)) { if (s.g.length >= 3) break; if (s.g.some(q => Math.abs(q.x - x) + Math.abs(q.y - y) < 4)) continue; const q = { x, y, d: R(0, 3), v: 0 }; s.g.push(q); L.lbMira(s, q, rnd); }
  return s;
};
const livre = (s, x, y) => !!s.m[y] && s.m[y][x] === 0;
// vê só para a frente, até 3 casas, sem parede no meio
L.lbVe = (s, q) => { const d = D4[q.d]; for (let k = 1; k <= 3; k++) { const x = q.x + d[0] * k, y = q.y + d[1] * k; if (!livre(s, x, y)) break; if (x === s.x && y === s.y) return q.d; } return -1; };
// para onde ele vai no próximo passo: segue reto, vira na parede, e só volta se não tiver saída
L.lbMira = (s, q, rnd = RD) => {
  const v = L.lbVe(s, q); q.v = v >= 0 && q.v < 2 ? q.v + 1 : 0; if (q.v) q.d = v;
  else if (!livre(s, q.x + D4[q.d][0], q.y + D4[q.d][1]) || rnd() < 0.18) { const back = q.d ^ 1, o = [0, 1, 2, 3].filter(i => i !== back && livre(s, q.x + D4[i][0], q.y + D4[i][1])); q.d = o.length ? o[Math.floor(rnd() * o.length)] : back; }
  q.nx = q.x + D4[q.d][0]; q.ny = q.y + D4[q.d][1]; if (!livre(s, q.nx, q.ny)) { q.nx = q.x; q.ny = q.y; }
};
// um passo seu e, junto, um passo de cada guarda (o que já estava marcado). fim: 1 saiu, 2 pegaram, 3 cansou
L.lbPasso = (s, i, rnd = RD) => {
  if (s.fim) return false; const x = s.x + D4[i][0], y = s.y + D4[i][1]; if (!livre(s, x, y)) return false;
  const ax = s.x, ay = s.y; s.x = x; s.y = y; s.n++;
  if (x === FIMX && y === FIMX) { s.fim = 1; return true; }
  for (const q of s.g) { const ox = q.x, oy = q.y; q.x = q.nx; q.y = q.ny; if ((q.x === x && q.y === y) || (ox === x && oy === y && q.x === ax && q.y === ay)) s.fim = 2; }
  if (!s.fim) { for (const q of s.g) L.lbMira(s, q, rnd); if (s.n >= PASSOS) s.fim = 3; }
  return true;
};
// quem aparece, conforme a cena: [você, guarda, saída, pegaram, cansou, conseguiu]
const LB = {
  esp: ['🕶️', '💂', '🚪', ['O guarda pediu o crachá. Você mostrou o cartão da padaria.', 'Uma mão no seu ombro. Era a errada.', 'O disfarce era ótimo. O espirro, nem tanto.'], ['Você demorou tanto que trocou o turno, e o novo é atento.', 'Amanheceu. De óculos escuros, ninguém te leva a sério.'], ['Passou por três guardas. Um até desejou boa noite.', 'Entrou e saiu, e o tapete continuou no lugar.', 'Ninguém viu nada. Uma câmera viu, mas estava virada para a planta.']],
  tel: ['🏃', '🥸', '🚪', ['Um capanga te segurou pela camisa. Cheirava a pamonha.', 'O capanga estava atrás da caixa-d’água, comendo o lanche.', 'Você deu de cara com o único capanga que faz academia.'], ['Você cansou no telhado do vizinho. Ele ofereceu água.', 'Faltou fôlego. Sobrou telhado.'], ['Você pulou o último telhado sem quebrar nenhuma telha.', 'Os capangas ficaram discutindo qual telhado era o seu.', 'Chegou antes deles, com uma telha de lembrança.']],
  coc: ['🥷', '👮', '🚪', ['O vigia acendeu a lanterna bem na sua cara. Ela era nova, estava doido para usar.', 'Você esbarrou no vigia e pediu desculpa. Foi a desculpa que te entregou.', 'O vigia vinha só buscar o café. Achou coisa melhor.'], ['Você se perdeu. O mapa estava de cabeça para baixo.', 'Demorou demais: o vigia já dobrou a ronda.'], ['Você passou enquanto o vigia escolhia uma música.', 'Nenhum vigia, nenhum barulho, um joelho ralado.', 'Chegou do outro lado sem ninguém levantar a cabeça.']],
  pre: ['🏃', '👮', '🚪', ['O guarda virou a esquina junto com você. Os dois se assustaram.', 'A lanterna te achou primeiro. O guarda veio depois, sem pressa.', 'Você se escondeu atrás de um guarda achando que era um pilar.', 'O guarda só ia ao banheiro. Que azar o seu.'], ['Você cansou e sentou. Sentou na sala dos guardas.', 'Deu tantas voltas que o sol nasceu para conferir.'], ['Você passou pela última porta sem encostar em ninguém.', 'O guarda bocejou de olhos fechados. Foi o tempo exato.', 'Saiu na ponta dos pés e só respirou na esquina.', 'Quando contaram as cabeças, faltava uma.']]
};
MI.maze = o => {
  o = o || {};
  const tit = o.title || 'Fuga', t = tit + ' ' + (o.sub || ''), k = /Infiltra/.test(t) ? 'esp' : /Pamonha/.test(t) ? 'tel' : B.G && B.G.prison ? 'pre' : /cofre|túnel|A fuga/i.test(t) ? 'coc' : 'pre', T = LB[k];
  return abre('maze', true, S => {
    const s = L.lbNovo(); let seg = 0, jogou = null, dedo = null, saiu = false;
    S.render(`<h3>${esc(tit)}</h3><p class="sub" style="margin-bottom:4px">${esc(o.sub || 'Chegue à porta sem encostar em ninguém.')}</p><div class="m2-hud" style="margin:0 2px 4px"><span>${T[1]} pisa no <b style="color:var(--bad)">vermelho</b></span><span>👣 <b class="mj-n">${PASSOS}</b></span></div><div class="maze" role="img" aria-label="Labirinto" style="grid-template-columns:repeat(${N},1fr)">${'<div></div>'.repeat(N * N)}</div><div class="pad"><span></span><button class="btn" type="button" data-d="0" aria-label="Para cima">⬆️</button><span></span><button class="btn" type="button" data-d="2" aria-label="Para a esquerda">⬅️</button><button class="btn" type="button" data-d="1" aria-label="Para baixo">⬇️</button><button class="btn" type="button" data-d="3" aria-label="Para a direita">➡️</button></div>${auto(o)}`);
    const q = S.q('.maze'), ce = [...q.children], nE = S.q('.mj-n'), ult = [];
    S.onQuit = () => { S.report(0, { quit: true }); return false; };
    jogou = liga(S, o, () => B.chance(0.5));
    const pinta = () => {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, gu = s.g.find(z => z.x === x && z.y === y), eu = s.x === x && s.y === y, sai = x === FIMX && y === FIMX;
        const v = s.m[y][x] ? 'w' : (sai ? 's ' : '') + (eu && s.fim === 2 ? 'k' : !s.fim && s.g.some(z => z.nx === x && z.ny === y) ? 'v' : '') + '|' + (eu && s.fim !== 2 ? T[0] : gu ? (gu.v ? '😠' : T[1]) : sai ? T[2] : '');
        if (ult[i] === v) continue; ult[i] = v; const [c, tx] = v.split('|'); ce[i].className = c; ce[i].textContent = tx || '';
      }
      nE.textContent = PASSOS - s.n;
    };
    const anda = i => {
      if (s.fim || saiu) return; jogou(); const via = s.g.some(z => z.v); if (!L.lbPasso(s, i)) { tom(110, 0.05, 'square', 0.015); return; }
      tom(300 + (s.n % 2) * 40, 0.04, 'triangle', 0.03); pinta(); if (!s.fim) { if (!via && s.g.some(z => z.v)) { tom(740, 0.09, 'square', 0.03); vib(30); } return; }
      saiu = true; solta(); const ok = s.fim === 1; S.report(ok ? 1 : 0); S.onQuit = () => ok; vib(ok ? 20 : [70, 40, 70]);
      S.after(ok ? 350 : 750, () => S.finish(ok, { icon: ok ? T[0] : s.fim === 2 ? T[1] : '🥵', title: ok ? 'Passou!' : s.fim === 2 ? 'Pegaram você' : 'Acabou o fôlego', text: fp('lb' + k + s.fim, T[s.fim === 1 ? 5 : s.fim + 1]), sound: ok ? 'good' : 'bad' }));
    };
    const solta = () => { S.cancel(seg); seg = 0; };
    const segura = i => { solta(); anda(i); const de = () => { seg = S.after(190, () => { anda(i); de(); }); }; seg = S.after(330, de); };
    S.qa('[data-d]').forEach(b => { b.onpointerdown = S.guard(e => { if (e.cancelable) e.preventDefault(); segura(+b.dataset.d); }); b.onclick = S.guard(e => { if (!e.detail) anda(+b.dataset.d); }); });
    S.listen(window, 'pointerup', solta); S.listen(window, 'pointercancel', solta);
    // no próprio labirinto: arrastar anda para o lado do dedo; toque anda na direção tocada
    const lado = (x, y) => (Math.abs(x) > Math.abs(y) ? (x < 0 ? 2 : 3) : y < 0 ? 0 : 1);
    S.listen(q, 'pointerdown', e => { if (e.cancelable) e.preventDefault(); dedo = { x: e.clientX, y: e.clientY, a: 0 }; });
    S.listen(q, 'pointermove', e => { if (!dedo) return; const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y, p = q.clientWidth / N * 0.85; if (Math.max(Math.abs(dx), Math.abs(dy)) < p) return; dedo = { x: e.clientX, y: e.clientY, a: 1 }; anda(lado(dx, dy)); });
    S.listen(q, 'pointerup', e => { if (dedo && !dedo.a) { const b = q.getBoundingClientRect(), p = b.width / N, dx = e.clientX - b.left - (s.x + 0.5) * p, dy = e.clientY - b.top - (s.y + 0.5) * p; if (Math.max(Math.abs(dx), Math.abs(dy)) > p * 0.4) anda(lado(dx, dy)); } dedo = null; });
    S.onKey = e => { const i = { ArrowUp: 0, ArrowDown: 1, ArrowLeft: 2, ArrowRight: 3 }[e.key]; if (i === undefined) return false; anda(i); return true; };
    pinta(); cabe(S);
  });
};

// =====================================================================
// 6. BRIGA — o outro avisa o que vai fazer; a graça é responder certo
// =====================================================================
L.FI = { normal: [0.8, 13, 24], forte: [0.88, 24, 37], aberta: [0.45, 8, 14], guarda: [0.55, 11, 18] };
L.fiNovo = (pw, epw, rnd = RD) => { const s = { hp: 100, ehp: 100, pw, epw, i: 'normal', n: 0, cer: 0 }; L.fiProx(s, rnd); return s; };
L.fiProx = (s, rnd = RD) => { let i; do { const r = rnd(); i = r < 0.36 ? 'normal' : r < 0.64 ? 'forte' : r < 0.86 ? 'aberta' : 'guarda'; } while (i === s.i && i !== 'normal'); s.i = i; };
L.FI_BOM = { normal: 'soco', forte: 'def', aberta: 'chute', guarda: 'def' };
// devolve { d: seu golpe, e: o golpe que você levou, cr: contra-ataque, i: o que o outro fez }
L.fiTurno = (s, a, rnd = RD) => {
  const ch = p => rnd() < p, r = (x, y) => x + rnd() * (y - x), F = L.FI[s.i], i = s.i, o = { d: 0, e: 0, cr: 0, i, a }; s.n++; if (L.FI_BOM[i] === a) s.cer++;
  if (a === 'soco' && ch(i === 'aberta' ? 0.96 : 0.86)) o.d = r(13, 21) * s.pw * (i === 'guarda' ? 0.35 : 1);
  if (a === 'chute' && ch(i === 'aberta' ? 0.95 : i === 'forte' ? 0.4 : 0.5)) o.d = r(23, 36) * s.pw * (i === 'guarda' ? 0.7 : 1);
  if (a === 'def') { s.hp = Math.min(100, s.hp + (i === 'guarda' ? 6 : 2)); if (i === 'forte' && ch(0.65)) { o.d = r(12, 20) * s.pw; o.cr = 1; } }
  o.d = Math.round(o.d); s.ehp = Math.max(0, s.ehp - o.d); if (s.ehp <= 0) return o;
  if (ch(F[0])) o.e = Math.max(1, Math.round(r(F[1], F[2]) * s.epw * (a === 'def' ? 0.4 : 1))); s.hp = Math.max(0, s.hp - o.e); return o;
};
L.fiAuto = (pw, epw, rnd = RD) => { const s = L.fiNovo(pw, epw, rnd); for (let k = 0; k < 60; k++) { const r = rnd(); L.fiTurno(s, r < 0.2 ? L.FI_BOM[s.i] : r < 0.75 ? 'soco' : 'chute', rnd); if (s.ehp <= 0) return true; if (s.hp <= 0) return false; L.fiProx(s, rnd); } return false; };
const RING = {
  // soco e pontapé de desenho animado
  rua: { ic: ['👊', '🦵', '🛡️', '🏃'], bt: ['Soco', 'Voadora', 'Defender', 'Fugir'], tit: '🥊 Briga!',
    normal: ['👀 {n} está te medindo.', '👀 {n} dançou de um pé para o outro.', '👀 {n} chegou mais perto.', '👀 {n} fez cara de mau. Ensaiada.'],
    forte: ['💢 {n} armou um golpe enorme!', '💢 {n} arregaçou a manga e puxou o braço!', '💢 {n} vem com tudo!', '💢 {n} tomou distância. Lá vem!'],
    aberta: ['😮‍💨 {n} parou para respirar.', '😮‍💨 {n} foi amarrar o tênis.', '😮‍💨 {n} olhou para trás procurando plateia.', '😮‍💨 {n} perdeu o equilíbrio!'],
    guarda: ['🧱 {n} fechou a guarda.', '🧱 {n} se escondeu atrás dos braços.', '🧱 {n} virou uma parede.', '🧱 {n} levantou os braços e sumiu atrás deles.'],
    acerta: ['Pou! Pegou em cheio.', 'Tum! Essa ecoou.', 'Acertou. Até o vento sentiu.', 'Poft! Bem na bochecha.'], voa: ['Voadora de cinema!', 'Pou! Caiu até o boné.', 'Você voou. Pousou bem, inclusive.', 'Foi alto, foi bonito e pegou.'], cr: ['Defendeu e devolveu!', 'Desviou, e {n} tropeçou sozinh{o}.', 'O golpe passou raspando. O seu, não.', 'Você abaixou na hora, e a resposta foi junto.'], errou: ['Você acertou o ar. O ar não reclamou.', 'Passou longe.', 'O golpe foi lindo. Só faltou acertar.', 'Você girou e voltou para o mesmo lugar.', '{n} só deu um passo para o lado.'], def: ['Guarda alta, respiração em dia.', 'Você se fechou e descansou um pouco.', 'Você virou uma tartaruga por um segundo. Funcionou.', 'Braços na frente, cabeça no lugar.', 'Você esperou passar, como quem espera a chuva.'],
    leva: ['{n} te acertou.', 'Ai. {n} achou o seu ombro.', '{n} pegou de raspão.', '{n} acertou o seu casaco, com você dentro.', 'Essa fez barulho.'], levaF: ['{n} te acertou em cheio!', 'Essa você vai lembrar amanhã.', 'O chão chegou mais perto.', '{n} acertou até a sua sombra.'], nada: ['{n} errou.', '{n} acertou o poste.', '{n} escorregou.', '{n} passou direto e cumprimentou a parede.', '{n} esqueceu o que ia fazer.'],
    v: ['{n} pediu água. Você também, mas só depois.', '{n} caiu sentad{o} e aplaudiu, sem querer.', '{n} disse que ia embora mesmo.', '{n} sentou no meio-fio para pensar na vida.'], vl: ['Você nem despenteou.', '{n} ainda está tentando entender o que foi aquilo.', 'Acabou antes de juntar plateia.'], vt: ['Ganhou por um fio. O fio também está machucado.', 'Venceu, e agora precisa sentar um pouquinho.', 'Ganhou, com as pernas pedindo demissão.'],
    p: ['{n} ganhou. Você ganhou um joelho roxo.', 'Você caiu com estilo. Só o estilo ficou de pé.', '{n} venceu e ainda te ajudou a achar o sapato.', '{n} ganhou e foi embora assobiando.'], pt: ['Faltou um tiquinho. {n} também sabe disso.', 'Mais um golpe e era sua. O golpe foi dele{a}.', 'Quase. {n} vai contar que foi fácil.'] },
  // com gente de casa e com criança: guerra de travesseiro
  casa: { ic: ['🛏️', '🌀', '🛋️', '🏳️'], bt: ['Fronhada', 'Rodopio', 'Esconder', 'Trégua'], tit: '🪶 Guerra de travesseiro',
    normal: ['👀 {n} afofou o travesseiro, olhando para você.', '👀 {n} deu a volta no sofá.', '👀 {n} está rindo. Mau sinal.', '👀 {n} subiu no tapete.'],
    forte: ['💢 {n} pegou a almofada grande!', '💢 {n} juntou dois travesseiros!', '💢 {n} está girando a almofada!', '💢 {n} pegou impulso no corredor!'],
    aberta: ['😮‍💨 {n} parou para tirar pena da boca.', '😮‍💨 {n} deixou o travesseiro cair.', '😮‍💨 {n} se enroscou na manta.', '😮‍💨 {n} começou a rir e não para.'],
    guarda: ['🧱 {n} se cobriu com o edredom.', '🧱 {n} se escondeu atrás da poltrona.', '🧱 {n} fez um forte de almofadas.', '🧱 {n} vestiu o cesto de roupa.'],
    acerta: ['Paf! Voou pena.', 'Paf! Bem no cabelo.', 'Acertou. O abajur balançou.', 'Paf! A televisão mudou de canal.'], voa: ['Girou e acertou. Chuva de pena!', 'O giratório pegou! Até a cortina aplaudiu.', 'Paf! Caiu até o quadro.', 'Rodou duas vezes e pegou na segunda.'], cr: ['Abaixou, e {n} acertou a própria almofada.', 'Você saiu da frente e devolveu na volta.', '{n} errou e abraçou o sofá.', 'Você agachou, e {n} passou direto até o corredor.'], errou: ['Você acertou o abajur. Ele era feio.', 'Passou por cima.', 'Girou bonito e caiu no puf.', 'O travesseiro voou para a cozinha. Foi buscar.', '{n} desviou rindo.'], def: ['Atrás do sofá é quentinho. Você descansou.', 'Você respirou entre duas almofadas.', 'Você se enrolou na cortina até passar.', 'Abaixou atrás da poltrona e achou o controle remoto.', 'Você usou a almofada de escudo.'],
    leva: ['{n} te acertou com o travesseiro de fronha azul.', 'Paf! Entrou pena no seu ouvido.', '{n} pegou de raspão.', 'O travesseiro de {n} é daqueles duros.', 'Paf! Na orelha.'], levaF: ['Paf! Essa foi com a almofada grande.', 'Você viu estrelas. Eram as do edredom.', 'Você deu uma volta inteira e agradeceu.', '{n} veio com o travesseiro pesado, o de viagem.'], nada: ['{n} errou.', '{n} acertou a planta.', '{n} tropeçou no chinelo.', '{n} acertou o ventilador.', '{n} girou e caiu sentad{o}.'],
    v: ['{n} se rendeu embaixo do edredom.', '{n} levantou a fronha branca.', 'Você venceu. Agora alguém precisa varrer.'], vl: ['Nenhuma pena em você.', '{n} exige revanche com travesseiro novo.', 'Acabou antes de alguém gritar "o que é isso aí?".'], vt: ['Ganhou por uma pena. Literalmente.', 'Venceu e deitou no chão mesmo.', 'Ganhou, e agora mora embaixo do edredom.'],
    p: ['{n} venceu. Você vai tossir pena até quinta.', 'Você se rendeu, com o cabelo em pé.', '{n} venceu e já escolheu o filme da noite.'], pt: ['Faltou uma travesseirada. A fronha rasgou antes.', 'Perdeu por pouco. Alguém escondeu a almofada boa.', 'Quase. {n} usou a almofada que você esqueceu no sofá.'] }
};
// em família, e quando um dos dois tem menos de 14 anos, ninguém se bate: é guerra de travesseiro (people.js usa o mesmo teste para contar o fim)
M1.casa = p => !!((p && (['mae', 'pai', 'avo', 'filho', 'neto', 'irmao', 'conjuge', 'namorado', 'noivo', 'enteado', 'sobrinho', 'primo', 'tio', 'padrasto'].includes(p.rel) || p.age < 14)) || (B.G && B.G.me && B.G.me.age < 14));
MI.fight = o => {
  o = o || {};
  const me = B.me(), p = o.foe && o.foe.first ? o.foe : null, nm = o.name || 'Alguém', fe = p ? p.g === 'f' : /^(Dona|Kátia|Vovó|Neide|Tatuada|Marretinha|Sobrancelha)/.test(nm);
  const casa = M1.casa(p), R = RING[casa ? 'casa' : 'rua'];
  const pw = 0.7 + B.skill('luta') / 100 + me.hea / 300 + (B.trait('encrenqueiro') ? 0.15 : 0) + (B.trait('atleta') ? 0.1 : 0), epw = 0.6 + (o.power || 50) / 120;
  const f = t => t.replace(/\{n\}/g, nm).replace(/\{o\}/g, fe ? 'a' : 'o').replace(/dele\{a\}/g, fe ? 'dela' : 'dele'), fr = k => f(fp('b' + (casa ? 'c' : 'r') + k, R[k]));
  const rosto = x => { try { return B.avatar(x); } catch (e) { return '🙂'; } };
  return abre('fight', B.chance(0.5), S => {
    const s = L.fiNovo(pw, epw); let trava = false, jogou = null, conta = '';
    S.render(`<h3>${R.tit}</h3><div class="mj-rg"><div class="mj-lu eu"><span>${rosto(me)}</span><b>Você</b><div class="tr"><i></i></div></div><div class="mj-x">×</div><div class="mj-lu op"><span>${p ? rosto(p) : /Vovó|Dona/.test(nm) ? '👵' : /Ninja/.test(nm) ? '🥷' : /Pamonha/.test(nm) ? '🌽' : fe ? '😠' : pk(['😠', '😤', '🧔', '🥸'])}</span><b>${esc(nm)}</b><div class="tr"><i></i></div></div></div><div class="mj-in" aria-live="polite"></div><p class="fightlog">Leia o golpe e responda.</p><div class="qa">${['soco', 'chute', 'def', 'fugir'].map((a, i) => `<button class="btn" type="button" data-a="${a}"><span>${R.ic[i]} ${R.bt[i]}</span><small>${['quase sempre pega', 'forte, mas erra', 'e contra-ataca', g('sai inteiro', 'sai inteira')][i]}</small></button>`).join('')}</div>${auto(o)}`);
    const eu = S.q('.eu'), op = S.q('.op'), int = S.q('.mj-in'), lg = S.q('.fightlog'), bt = S.qa('[data-a]');
    const sai = () => { S.report(0, { quit: true }); return false; };
    S.onQuit = sai; jogou = liga(S, o, () => L.fiAuto(pw, epw, () => B.randf(0, 1)));
    const cara = () => {
      eu.querySelector('.tr i').style.width = s.hp + '%'; op.querySelector('.tr i').style.width = s.ehp + '%';
      for (const [e, v] of [[eu, s.hp], [op, s.ehp]]) { const b = e.firstChild, q = v < 25 ? 3 : v < 50 ? 2 : v < 75 ? 1 : 0; b.querySelectorAll('i').forEach(x => x.remove()); for (let i = 0; i < q; i++) { const x = document.createElement('i'); x.textContent = (casa ? ['🪶', '🪶', '💫'] : ['🩹', '💫', '🤕'])[i]; b.appendChild(x); } }
    };
    const anima = (e, c) => { e.classList.remove('ai', 'vai'); void e.offsetWidth; e.classList.add(c); };
    const mostra = () => { int.textContent = fr(s.i); bt.forEach(b => b.classList.toggle('dica', !s.n && b.dataset.a === L.FI_BOM[s.i])); }; // só no primeiro turno, o botão certo aparece marcado
    const vez = a => {
      if (trava) return; if (a === 'fugir') { sfx('tap'); return S.end(sai()); }
      trava = true; jogou(); bt.forEach(b => { b.disabled = true; }); const t = L.fiTurno(s, a);
      if (a !== 'def') anima(eu, 'vai'); if (t.d) { S.after(90, () => anima(op, 'ai')); tom(t.d > 17 ? 95 : 130, 0.14, 'square', 0.06); vib(t.d > 17 ? 40 : 20); } else tom(420, 0.06, 'sine', 0.03);
      const v = t.d ? fr(t.cr ? 'cr' : a === 'chute' ? 'voa' : 'acerta') : fr(a === 'def' ? 'def' : 'errou'); int.textContent = v; lg.textContent = ''; cara();
      const fim = s.ehp <= 0;
      if (!fim) S.after(520, () => { anima(op, 'vai'); if (t.e) { S.after(90, () => anima(eu, 'ai')); tom(110, 0.12, 'sawtooth', 0.04); vib(30); } const w = t.e ? fr(t.e > 18 ? 'levaF' : 'leva') : fr('nada'); int.textContent = v + ' ' + w; conta = w; cara(); });
      S.after(fim ? 800 : 1250, () => {
        if (fim || s.hp <= 0) { const w = fim, pto = w ? s.hp < 25 : s.ehp < 22, lv = w && s.hp > 70; S.report(w ? 1 : 0); return S.finish(w, { icon: w ? (casa ? '🪶' : '🏆') : casa ? '🏳️' : '🤕', title: w ? (casa ? g('Dono da sala', 'Dona da sala') : 'Você venceu') : `${nm} venceu`, text: fr(w ? (pto ? 'vt' : lv ? 'vl' : 'v') : pto ? 'pt' : 'p'), sound: w ? 'good' : 'bad' }); }
        L.fiProx(s); mostra(); lg.textContent = conta; trava = false; bt.forEach(b => { b.disabled = false; }); return undefined;
      });
      return undefined;
    };
    bt.forEach(b => { b.onclick = S.guard(() => vez(b.dataset.a)); });
    S.onKey = e => { const a = ['soco', 'chute', 'def'][+e.key - 1]; if (!a) return false; if (!e.repeat) vez(a); return true; };
    cara(); mostra(); cabe(S);
  });
};

// =====================================================================
// 7. PÊNALTI — toque no gol; cada goleiro tem uma mania
// =====================================================================
const COL = [66, 160, 254], LIN = [52, 116];
L.GOL = [
  { n: 'Tonho Muralha', i: '🧔', d: 'Entrega o canto com o corpo.', k: 'corpo' },
  { n: 'Nilson Gato', i: '😼', d: 'Finge para um lado e pula para o outro.', k: 'finge' },
  { n: 'Dona Cida', i: '👵', d: 'Pula onde foi a última bola.', k: 'ultima' },
  { n: 'Bira Sossego', i: '😴', d: 'Só sai do meio se for obrigado.', k: 'meio' }
];
// para onde o corpo pende (-1, 0, 1) e a coluna para onde ele pula (0..2)
L.golPula = (k, ult, rnd = RD) => {
  const r3 = () => Math.floor(rnd() * 3), p = r3() - 1;
  if (k === 'corpo') return { p, c: rnd() < 0.78 ? p + 1 : r3() };
  if (k === 'finge') return { p, c: p && rnd() < 0.72 ? 1 - p : r3() };
  if (k === 'ultima') return { p: 0, c: ult >= 0 && rnd() < 0.72 ? ult : r3() };
  return { p: 0, c: rnd() < 0.55 ? 1 : r3() };
};
// r: 'gol' | 'fora' | 'pegou'. Canto pode ir para fora; o meio quase nunca
L.golChuta = (z, c, sk, rnd = RD) => { const l = Math.floor(rnd() * 2), canto = z % 3 !== 1; if (rnd() < (canto ? 0.2 - sk / 550 : 0.04)) return { r: 'fora', l }; return { r: c === z % 3 && (l === (z / 3 | 0) || rnd() < 0.25) ? 'pegou' : 'gol', l }; };
const FIM_P = [
  ['O gol ficou inteiro, e {n} também.', '{n} vai dormir com essa bola do lado.', 'A bola foi, voltou e perguntou se você tinha certeza.'],
  ['{n} saiu de cabeça erguida. Você, de cabeça baixa.', 'Alguns entraram. Os outros, o gandula está procurando.', 'Metade gol, metade história para contar.'],
  ['{n} já sabe de cor o caminho até o fundo da rede.', 'A rede balançou tanto que o vizinho veio reclamar.', '{n} pediu para trocar de lado e depois de esporte.'],
  ['Todas dentro. {n} aplaudiu com a luva.', 'Nenhuma errada. A bola pediu autógrafo.', 'Todas dentro. {n} foi conferir se tinha goleiro.']
];
MI.penalty = o => {
  o = o || {};
  const n = o.n || 5, sk = B.G && B.G.me ? B.skill('futebol') + (B.trait('atleta') ? 15 : 0) : 0, K = pk(L.GOL), f = t => t.replace(/\{n\}/g, K.n).replace(/\{o\}/g, K.i === '👵' ? 'a' : 'o');
  const nomes = ['Alto, à esquerda', 'Alto, no meio', 'Alto, à direita', 'Rasteiro, à esquerda', 'Rasteiro, no meio', 'Rasteiro, à direita'];
  return abre('penalty', Math.round(n / 2), S => {
    let i = 0, gols = 0, ult = -1, jogou = null, m = null, trava = true; const res = [];
    S.render(`<h3>${esc(o.title || 'Pênalti')}</h3><p class="sub" style="margin-bottom:6px">${esc(o.sub || 'Toque no canto do gol.')}</p>${n > 1 ? pontos(n, res, 0) : ''}<div class="m2-foe"><span class="m2-face">${K.i}</span><div><b>${K.n}</b><small>${K.d}</small></div></div>
<div class="mj-gol"><svg viewBox="0 0 320 216" aria-hidden="true"><rect width="320" height="216" fill="#bfe3f2"/><path d="M0 152H320V216H0Z" fill="#4caf6a"/><path d="M0 184H320V216H0Z" fill="#43a05f"/><path d="M20 20H300V152H20Z" fill="#8fbfd3"/><g stroke="#fff" stroke-width="1.2" opacity=".7">${Array.from({ length: 13 }, (_, k) => `<path d="M${20 + k * 23.3} 20V152"/>`).join('')}${Array.from({ length: 6 }, (_, k) => `<path d="M20 ${20 + k * 24}H300"/>`).join('')}</g><path d="M20 152V20H300V152" fill="none" stroke="#1e1b2e" stroke-width="10" stroke-linejoin="round"/><path d="M20 152V20H300V152" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
<g class="kp"><path d="M-9 0L-12 34M9 0L12 34" stroke="#1e1b2e" stroke-width="9" stroke-linecap="round"/><path d="M-15 -36L-34 -54M15 -36L34 -54" stroke="#6a4bb0" stroke-width="10" stroke-linecap="round"/><rect x="-17" y="-44" width="34" height="48" rx="10" fill="#6a4bb0" stroke="#1e1b2e" stroke-width="2.5"/><circle cx="-36" cy="-57" r="8" fill="#ffc83d" stroke="#1e1b2e" stroke-width="2.5"/><circle cx="36" cy="-57" r="8" fill="#ffc83d" stroke="#1e1b2e" stroke-width="2.5"/><text y="-46" font-size="32" text-anchor="middle">${K.i}</text></g>
<g class="bo"><circle r="12" fill="#fff" stroke="#1e1b2e" stroke-width="2.500"/><path d="M-5 -3L0 -8L5 -3L3 4H-3Z" fill="#1e1b2e"/></g></svg><div class="zz">${nomes.map((x, k) => `<button type="button" data-z="${k}" aria-label="${x}"></button>`).join('')}</div><div class="m2-fb"></div></div>${auto(o)}`);
    const kp = S.q('.kp'), bo = S.q('.bo'), zz = S.q('.zz'), fb = S.q('.m2-fb'), bt = S.qa('[data-z]'), pt = S.qa('.mj-pts i');
    const T = (e, x, y, r, s) => { e.style.transform = `translate(${x}px,${y}px) rotate(${r || 0}deg) scale(${s || 1})`; };
    S.onQuit = () => { S.report(gols, { quit: true }); return gols; };
    jogou = liga(S, o, () => { let g = 0, u = -1; const r = () => B.randf(0, 1); for (let j = 0; j < n; j++) { const z = B.rand(0, 5); if (L.golChuta(z, L.golPula(K.k, u, r).c, sk, r).r === 'gol') g++; u = z % 3; } return g; });
    const arma = () => { fb.textContent = ''; m = L.golPula(K.k, ult); T(kp, 160 + m.p * 13, 116, m.p * 11); T(bo, 160, 196); zz.classList.remove('off'); bt.forEach(b => b.classList.remove('on')); pt.forEach((p, k) => { if (k === i) p.className = 'now'; }); trava = false; };
    const chuta = z => {
      if (trava) return; trava = true; jogou(); zz.classList.add('off'); bt[z].classList.add('on'); const r = L.golChuta(z, m.c, sk), c = z % 3, l = z / 3 | 0;
      tom(180, 0.08, 'square', 0.05); vib(15);
      const kc = (r.r === 'pegou' ? c : m.c) - 1, kl = r.r === 'pegou' ? l : r.l; T(kp, 160 + kc * 48, kc ? LIN[kl] + (kl ? 26 : 34) : kl ? 128 : 104, kc * 66); // mergulha: o pé fica para dentro, a luva chega no canto
      const alto = l === 0, tv = r.r === 'fora' && RD() < 0.4;
      if (r.r === 'fora') { if (tv) T(bo, c === 1 ? 160 : c ? 296 : 24, c === 1 ? 20 : alto ? 40 : 110, 300, 0.7); else T(bo, c === 1 ? 160 : c ? 340 : -20, alto ? -20 : 120, 400, 0.7); } else T(bo, COL[c], LIN[l], 320, 0.72);
      S.after(380, () => {
        const ok = r.r === 'gol'; ult = c; if (ok) { gols++; sfx('good'); vib([20, 30, 20]); } else { if (tv) { T(bo, c === 1 ? 160 : c ? 220 : 100, 190, 500, 0.95); tom(880, 0.16, 'square', 0.04); } else tom(150, 0.2, 'sawtooth', 0.035); vib(50); }
        S.pop(fb, ok ? (c !== 1 && alto ? pk(['NO ÂNGULO!', 'GOLAÇO!']) : pk(['GOL!', 'GOOOL!', 'TÁ LÁ DENTRO!'])) : r.r === 'pegou' ? pk(['PEGOU!', 'DEFENDEU!', 'NA LUVA!']) : tv ? 'NA TRAVE!' : alto ? 'NA LUA!' : 'PRA FORA!', ok ? 'good' : 'bad');
        if (pt[i]) pt[i].className = ok ? 'a' : 'b';
        S.after(820, () => { i++; if (i < n) return arma(); S.report(gols); if (n < 2) return S.end(gols); const q = gols === n ? 3 : gols >= n * 0.6 ? 2 : gols >= n * 0.3 ? 1 : 0; return S.finish(gols, { icon: ['🧤', '⚽', '⚽', '🏆'][q], title: `${gols} de ${n}`, text: f(fp('p' + q, FIM_P[q])), sound: q > 1 ? 'good' : 'bad' }); });
      });
    };
    bt.forEach((b, z) => S.tap(b, () => chuta(z)));
    S.onKey = e => { const z = { 7: 0, 8: 1, 9: 2, 4: 3, 5: 4, 6: 5, 1: 3, 2: 4, 3: 5 }[e.key]; if (z === undefined) return false; if (!e.repeat) chuta(z); return true; };
    arma();
  });
};

// =====================================================================
// 8. CASSINO — as chances são as de sempre; só a mesa ficou melhor. Sair no meio = a mão termina sozinha
// =====================================================================
const aposta = o => 'Aposta: ' + B.fmt(o.bet);
MI.blackjack = o => abre('blackjack', 0, S => {
  const nip = ['♠', '♥', '♦', '♣'], val1 = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], mz = B.shuffle(nip.flatMap(s => val1.map(r => ({ r, s }))));
  const val = h => { let v = 0, a = 0; for (const c of h) { if (c.r === 'A') { a++; v += 11; } else v += ['J', 'Q', 'K'].includes(c.r) ? 10 : +c.r; } while (v > 21 && a) { v -= 10; a--; } return v; };
  const carta = (c, vira) => (vira ? '<div class="card back"></div>' : `<div class="card ${'♥♦'.includes(c.s) ? 'r' : ''}">${c.r}<small>${c.s}</small></div>`);
  const P = [mz.pop(), mz.pop()], D = [mz.pop(), mz.pop()]; let fim = null;
  const mesa = msg => {
    S.render(`<h3>🃏 Vinte e um</h3><p class="sub" style="margin-bottom:4px">${esc(aposta(o))} · chegue perto de 21 sem passar</p><p class="sub" style="margin:0">Banca${fim ? ' · ' + val(D) : ''}</p><div class="cards">${D.map((c, i) => carta(c, !fim && i === 1)).join('')}</div><p class="sub" style="margin:0">Você · ${val(P)}</p><div class="cards">${P.map(c => carta(c)).join('')}</div><p class="m2-msg ${fim ? (fim.m > 1 ? 'good' : fim.m === 1 ? '' : 'bad') : ''}">${esc(msg || '')}</p>${fim ? '<button class="btn primary big m2-big" type="button">Continuar</button>' : '<div class="qa" style="grid-template-columns:1fr 1fr"><button class="btn dark" type="button">Pedir carta</button><button class="btn" type="button">Parar</button></div>'}`);
    const [a, b] = S.qa('.btn'); S.onQuit = () => { if (!fim) para(true); return fim.m; };
    if (fim) { a.onclick = S.guard(() => { sfx('tap'); S.end(fim.m); }); S.onKey = e => (e.key === 'Enter' || e.key === ' ' ? (S.end(fim.m), true) : false); } else { a.onclick = S.guard(pede); b.onclick = S.guard(() => para()); }
  };
  const acaba = (msg, m, mudo) => { fim = { m }; S.report(m); if (mudo) return; sfx(m > 1 ? 'good' : m === 1 ? 'tap' : 'bad'); mesa(msg); };
  const pede = () => { P.push(mz.pop()); sfx('pop'); const v = val(P); if (v > 21) return acaba(fp('bje', ['Estourou! Era só parar.', 'Passou de 21. A carta seguinte era a boa.', 'Estourou! O crupiê fez cara de quem já viu isso hoje.']), 0); if (v === 21) return para(); return mesa(v >= 17 ? pk(['Hmm.', 'Está perto...', 'Coragem ou juízo?']) : ''); };
  const para = mudo => {
    while (val(D) < 17) D.push(mz.pop()); const p = val(P), d = val(D);
    if (d > 21) return acaba(fp('bjb', ['A banca estourou! Você ganhou!', 'A banca se empolgou e passou de 21. É seu!']), 2, mudo);
    if (p > d) return acaba(fp('bjv', ['Você ganhou! O crupiê ajeitou a gravata.', 'Ganhou da casa. Ela não está acostumada.', 'Você ganhou!']), 2, mudo);
    if (p === d) return acaba('Empate. A aposta volta para o bolso.', 1, mudo);
    return acaba(fp('bjp', ['A banca ganhou. Ela tem prática.', `A banca ganhou por ${d - p === 1 ? 'um pontinho' : d - p + ' pontos'}.`.replace(/\d+ pontos/, 'pouco'), 'A banca ganhou e nem sorriu.']), 0, mudo);
  };
  if (val(P) === 21) acaba('21 de primeira! 🎉', 2.5); else mesa();
});

MI.slots = o => abre('slots', 0, S => {
  const SI = ['🍒', '🍋', '🔔', '⭐', '💎', '7️⃣'], r = [B.pick(SI), B.pick(SI), B.pick(SI)], sorte = B.trait('sortudo') ? 0.06 : 0;
  // sorte salva a aposta (vira um par, que devolve o valor) em vez de forçar trinca: antes o sortudo tinha retorno esperado de 186%
  if (B.chance(sorte) && r[0] !== r[1] && r[1] !== r[2] && r[0] !== r[2]) r[1] = r[0];
  const tri = r[0] === r[1] && r[1] === r[2], par = r[0] === r[1] || r[1] === r[2] || r[0] === r[2], m = tri ? (r[0] === '7️⃣' ? 50 : r[0] === '💎' ? 20 : 8) : par ? 1 : 0;
  S.render(`<h3>🎰 Caça-níquel</h3><p class="sub">${esc(aposta(o))}</p><div class="slots"><div class="spin">❔</div><div class="spin">❔</div><div class="spin">❔</div></div><p class="m2-msg" aria-live="polite">Toque para parar cada rolo.</p><button class="btn primary big m2-big" type="button">PARAR</button>`);
  const ro = S.qa('.slots div'), msg = S.q('.m2-msg'), b = S.q('.m2-big'); const rit = calmo() ? 320 : 90; let k = 0, ult = 0, tm = 0; S.onQuit = () => m;
  S.loop(t => { if (t - ult < rit) return; ult = t; ro.forEach((e, i) => { if (i >= k) e.textContent = pk(SI); }); });
  const para = () => {
    if (k > 2) return; S.cancel(tm); ro[k].classList.remove('spin'); ro[k].textContent = r[k]; k++; sfx('pop'); vib(12);
    if (k === 2 && r[0] === r[1]) { S.say(msg, 'Dois iguais... segura o coração!'); tom(660, 0.2, 'square', 0.03); }
    if (k < 3) { tm = S.after(k === 2 ? 1500 : 1100, para); return; }
    S.stopLoop(); if (m >= 20) { try { B.confetti(140); } catch (e) { } }
    const t = m >= 20 ? 'JACKPOT!!! 🎉🎉🎉' : tri ? 'Três iguais! A máquina engasgou e pagou.' : par ? fp('slp', ['Dois iguais: a aposta voltou. Empate com uma máquina.', 'Dois iguais. Você recuperou a aposta e um pouco da dignidade.']) : fp('sln', ['Nada. A máquina riu de você.', 'Nada. Ela tocou uma musiquinha de consolação.', 'Três diferentes. Pelo menos combinaram as cores.', 'Nada. A senhora da máquina ao lado fez "tsc".']);
    S.say(msg, t, m > 1 ? 'good' : m ? '' : 'bad'); sfx(m > 1 ? 'good' : m ? 'tap' : 'bad'); S.report(m); b.textContent = 'Continuar'; const t0 = S.clock();
    const vai = () => { if (S.clock() - t0 > 350) { sfx('tap'); S.end(m); } }; b.onpointerdown = null; b.onclick = S.guard(vai); S.onKey = e => (e.key === 'Enter' || e.key === ' ' ? (vai(), true) : false);
  };
  S.tap(b, para); S.tap(S.q('.slots'), para); S.onKey = e => (e.key === ' ' || e.key === 'Enter' ? (e.repeat || para(), true) : false); tm = S.after(1400, para);
});

const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36], RODA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
MI.roulette = o => abre('roulette', 1, S => {
  const cor = x => (x === 0 ? 'z' : RED.includes(x) ? 'r' : 'p'), fita = [...RODA, ...RODA, ...RODA, ...RODA];
  S.render(`<h3>🎡 Roleta</h3><p class="sub">${esc(aposta(o))}</p><div class="mj-fita" aria-hidden="true"><p>${fita.map(x => `<b style="background:${{ r: '#c5322a', p: '#1e1b2e', z: '#0f857d' }[cor(x)]}">${x}</b>`).join('')}</p></div><p class="m2-msg" aria-live="polite">Escolha a cor.</p><div class="qa"><button class="btn" type="button" data-b="r" style="background:#c5322a;color:#fff">🔴 Vermelho (2x)</button><button class="btn dark" type="button" data-b="p">⚫ Preto (2x)</button><button class="btn good" type="button" data-b="z">🟢 Zero (36x)</button></div>`);
  const p = S.q('.mj-fita p'), msg = S.q('.m2-msg'), bt = S.qa('[data-b]'), pos = v => { p.style.transform = `translateX(${(-54 * (v + 0.5)).toFixed(1)}px)`; }; pos(4);
  S.onQuit = () => 1; // levantou antes de escolher: a ficha volta
  bt.forEach(b => {
    b.onclick = S.guard(() => {
      if (S.x) return; S.x = 1; bt.forEach(x => { x.disabled = x !== b; }); const esc1 = b.dataset.b, n = B.rand(0, 36), m = cor(n) === esc1 ? (esc1 === 'z' ? 36 : 2) : 0, a = 4, z = 37 * 3 + RODA.indexOf(n), dur = calmo() ? 500 : 2600; let u = 4; S.onQuit = () => m; S.say(msg, pk(['Girando...', 'A bolinha está pensando...', 'Vai, bolinha...'])); S.restart();
      S.loop(() => {
        const f = lim(S.clock() / dur, 0, 1), v = calmo() ? (f < 1 ? a : z) : a + (z - a) * (1 - Math.pow(1 - f, 3)); pos(v); if (Math.floor(v) !== u) { u = Math.floor(v); tom(900, 0.02, 'square', 0.012); } if (f < 1) return;
        S.stopLoop(); const viz = [RODA[(RODA.indexOf(n) + 1) % 37], RODA[(RODA.indexOf(n) + 36) % 37]].some(x => cor(x) === esc1);
        S.say(msg, m ? `Deu ${n}! ` + fp('rlv', ['É seu!', 'A mesa inteira comemorou por você.', 'Você sabia. Você não sabia.']) : `Deu ${n}. ` + fp('rln', viz ? ['A casa do lado era a sua.', 'Por uma casinha.', 'A bolinha passou por cima da sua.'] : ['Não foi dessa vez.', 'A bolinha tem opinião própria.', 'O crupiê recolheu a ficha com carinho.']), m ? 'good' : 'bad'); sfx(m ? 'good' : 'bad'); S.report(m);
        let foi = false; const sai = () => { if (!foi) { foi = true; S.end(m); } }; S.after(2400, sai); S.after(500, () => { S.root.firstChild.onclick = S.guard(sai); });
      });
    });
  });
});

// =====================================================================
// 9. OUTROS FINAIS — os minijogos do mini2, do mini3, do quintal, do futebol e da pista tinham uma frase por resultado.
//    A tela final (B.m2.session → S.finish) passa por aqui: TROCA muda a piada, SOMA põe uma depois do placar. O placar nunca muda
// =====================================================================
const TROCA = {
  // memória
  'Dá pra melhorar, mas a vó ficaria orgulhosa.': ['A carta que você procurava estava sempre do lado.', 'Você decorou o desenho e esqueceu a casa.', 'A última dupla foi fácil: só tinha ela.'],
  'A memória foi tomar um cafezinho.': ['As cartas que sobraram continuam rindo de costas.', 'O par estava ali. Estava ali o tempo todo.', 'Você virou a mesma carta de novo, com esperança.'],
  // ritmo
  'A plateia pediu bis e jogou flores (e um chinelo, de emoção).': ['O vizinho que vinha reclamar trouxe uma cadeira.', 'Até o metrônomo balançou a cabeça.', 'Alguém filmou tudo, com o dedo na frente da câmera.'],
  'Atravessou o samba só umas vezes.': ['Os erros foram tão rápidos que pareceram estilo.', 'Teve gente dançando, e por vontade própria.', 'A banda sorriu. Um deles, de verdade.'],
  'O baterista te olhou feio, mas seguiu o baile.': ['Você e o ritmo se viram de longe e acenaram.', 'Metade da plateia bateu palma no tempo. A outra metade te seguiu.', 'A música chegou ao fim, e vocês dois sobreviveram.'],
  'Parecia uma panela de pressão tentando acompanhar a banda.': ['A banda mudou de música para ver se ajudava.', 'O cachorro da rua uivou no tempo certo. Só ele.', 'Cada nota chegou na hora que quis.'],
  // digitação
  'O teclado pediu férias.': ['A barra de espaço está soltando fumaça.', 'Os vizinhos acharam que era chuva.', 'O corretor automático ficou sem serviço.'],
  'Ritmo de segunda-feira, mas foi.': ['O dedo mindinho só assistiu.', 'Você olhou para o teclado umas quarenta vezes.', 'Dois dedos e muita fé.'],
  'O chefe passou e te pegou no Bobogram.': ['O cursor ficou piscando, sem julgar.', 'A letra que você procurava mudou de lugar.', 'O café esfriou na terceira palavra.'],
  // pescaria
  'Você voltou pra casa só com a história (e uns mosquitos).': ['A minhoca voltou inteira e descansada.', 'O peixe que escapou já tem dois metros. Amanhã terá três.', 'Os peixes combinaram alguma coisa lá embaixo.'],
  // corrida
  'O seguro vai ligar.': ['O para-choque chega na semana que vem.', 'Uma calota pediu para ficar.', 'O barulho novo no motor é de brinde.'],
  'A vaca agradece a visita.': ['A cerca também não vai bem.', 'Um boi assinou como testemunha.', 'Saiu fumaça, e alguém perguntou se era churrasco.'],
  // dardos
  'O bar inteiro parou pra aplaudir.': ['O dono guardou a caixa de curativos.', 'Alguém pediu para ver se o dardo tinha ímã.', 'O alvo pediu substituição.'],
  'Já dá pra desafiar o tiozinho da mesa 4.': ['O garçom já passa mais perto do alvo.', 'Você fez cara de quem mirou ali mesmo.', 'Valeu uma porção de batata.'],
  'Nada mal pra quem jurou que nunca tinha jogado.': ['O alvo se mexeu. Você viu, todo mundo viu.', 'O garçom deu a volta por fora.', 'A parede também marcou uns pontos.'],
  'O ventilador de teto saiu ferido.': ['Pediram para você passar para o dominó.', 'O quadro da parede agora tem três olhos.', 'A mesa 4 trocou de mesa.'],
  // baliza
  ' guardou a caneta.': [' abriu a porta sem medo.', ' procurou um defeito e não achou.', ' pediu para tirar uma foto da vaga.'],
  'Para-choque serve para isso.': ['O carro da frente fingiu que não viu.', 'Encostar de leve também é carinho.', 'O alarme do vizinho concorda em parte.'],
  'Ficou meio torto, mas a vaga aceitou.': ['De longe, está reto.', 'Uma roda ficou na rua, pensando na vida.', 'Dá para abrir uma das portas. Basta uma.'],
  ' desceu do carro e foi a pé.': [' não solta mais o cinto.', ' saiu pela outra porta.', ' pediu um minuto de silêncio.'],
  'A vaga continua lá, vazia e invicta.': ['O flanelinha desistiu no meio do gesto.', 'A vaga fechou por falta de uso.', 'Nesse tempo, três pessoas estacionaram. Em outra rua.'],
  // pedidos
  ' E ninguém foi embora com fome.': [' O último pediu a receita.', ' A fila bateu palma.', ' O avental saiu quase limpo.'],
  ' A fila andou.': [' Um deles até disse obrigado.', ' Ninguém reclamou alto.', ' O avental já viu dias piores.'],
  // pipa
  'Daqui de baixo, ela é um pontinho.': ['Um avião pediu licença.', 'A rua inteira ficou com o pescoço doendo.', 'Deu trabalho convencer a pipa a descer.'],
  'O vento estava bom, a mão nem tanto.': ['A pipa conheceu bem o telhado.', 'Um passarinho passou por cima, olhando.', 'O vento fez o que pôde.'],
  // mudança e golpe
  'Nem o motorista acreditou.': ['Sobrou espaço para um vaso.', 'O caminhão saiu de lado, orgulhoso.', 'Agora falta tirar tudo de lá. Calma.'],
  'Golpista nenhum almoça às suas custas.': ['Do outro lado, alguém riscou o seu número da lista.', 'O golpista pediu desculpa pelo incômodo.', 'O grupo da família devia te contratar.'],
  // quintal
  'A bermuda está caindo de um lado.': ['Alguém pediu para ver se a sua tinha ímã.', 'Os outros começaram a contar as deles.', 'Amanhã vai ter fila para não jogar com você.'],
  'Fazem barulho quando você anda.': ['Uma delas é a mais bonita da rua.', 'Já dá para chamar de coleção.', 'Nenhuma trincada.'],
  'É pequena, mas é sua.': ['Ela vai ter um nome.', 'Guardou como se fossem dez.', 'É a primeira de muitas, segundo você.'],
  'O círculo continua cheio, e o seu bolso, não.': ['As bolinhas nem souberam que era com elas.', 'A sua deu um passeio lindo em volta de todas.'],
  'Já querem revanche, e agora quem conta é outro.': ['Um deles jura que ainda não estava valendo.', 'Acharam injusto você ter olhado.', 'Já estão procurando esconderijo melhor, para amanhã.'],
  'o tempo todo, segurando o riso.': ['o tempo todo, com o pé para fora.', 'o tempo todo, comendo biscoito.', 'o tempo todo. Quase dormiu.'],
  'Saíram todos do esconderijo ao mesmo tempo, muito orgulhosos. Você também aplaudiu.': ['Cada um saiu de um canto, batendo a poeira. Combinaram de nunca contar onde era.', 'O último só apareceu quando chamaram para jantar.', 'Você procurou bem. Eles é que são finos.'],
  // futebol
  'Onde a coruja dorme. A coruja acordou.': ['A rede demorou a entender.', 'O goleiro foi olhar de perto, para ter certeza.', 'Tirou a poeira do canto da trave.'],
  'Entrou, e o resto é conversa.': ['A bola perguntou o caminho e entrou.', 'O goleiro pulou para a foto.', 'Vale igual aos bonitos.'],
  'A barreira pulou só por educação e bastou.': ['A bola achou o único ombro que não queria.', 'Alguém na barreira vai guardar a marca de lembrança.'],
  'O gandula já estava lá.': ['A bola foi ver a arquibancada de perto.', 'Alguém na última fila pediu para ficar com ela.', 'O placar agradeceu por não ter sido nele.'],
  'Foi bem batido. Do outro lado também tinha gente treinando.': ['O goleiro abraçou a bola como quem acha a chave de casa.', 'A luva chegou antes. A luva sempre treina.', 'O goleiro ainda perguntou se era só isso. Com educação.'],
  'A luva está quente. A trave te deu dois tapinhas.': ['A torcida atrás do gol aprendeu o seu nome.', 'O batedor pediu para ver a sua luva.', 'A bola pediu desculpa pelo incômodo.'],
  'A bola escolheu o canto em que você não estava.': ['A bola passou e deu bom dia.', 'A rede balançou atrás de você, com calma.', 'O batedor comemorou olhando para você. Que falta de modos.'],
  // pista
  'Saiu no eco.': ['O tiro já tinha virado lembrança.', 'A raia do lado passou acenando.'],
  'Saiu junto com todo mundo.': ['Largou bem, sem assustar ninguém.', 'O bloco ficou para trás. Já é alguma coisa.'],
  'Saiu antes do pensamento.': ['O tiro ainda estava no ar.', 'O juiz viu a gravação duas vezes.', 'O seu tênis saiu primeiro e te chamou.']
};
const SOMA = {
  'Memória de elefante!': ['O elefante pediu umas dicas.', 'As cartas nem tiveram tempo de se esconder.', 'Agora tente lembrar o que você foi buscar na cozinha.'],
  'Corrida perfeita!': ['A vaca nem levantou a cabeça.', 'A lataria continua com a mesma poeira de ontem.', 'Dava para levar um bolo no banco do carona.'],
  'Pescaria lendária!': ['Vai ter foto na parede do bar.', 'Os outros barcos começaram a chegar perto.', 'O rio mandou avisar que acabou.'],
  'Fim da pescaria': ['O maior escapou, claro. Sempre é o maior.', 'A minhoca fez a parte dela.', 'O balde voltou mais pesado que o anzol.'],
  'Voou bonito': ['O vento fez a parte dele.', 'Desceu inteira, e isso já é história.', 'A rabiola aprovou.'],
  'Quase tudo': ['Vai no colo.', 'O porteiro disse que guarda.', 'Alguém passa depois para buscar. Alguém.'],
  'Metade ficou': ['A rua ganhou uma sala de estar.', 'Os vizinhos já estão escolhendo.', 'É uma viagem só, mais umas três.']
};
M1.varia = o => {
  if (!o || typeof o.text !== 'string') return o;
  for (const k in TROCA) if (o.text.includes(k)) return Object.assign({}, o, { text: o.text.replace(k, () => fp('v' + cod(k), [k].concat(TROCA[k]))) });
  const s = SOMA[o.title]; return s ? Object.assign({}, o, { text: (o.text + ' ' + fp('v' + cod(o.title), s)).trim() }) : o;
};
M1.FRASES = { TROCA, SOMA };
})();
