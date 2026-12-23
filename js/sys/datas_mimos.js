/* BoboLife — os mimos das datas (prefixo dt_), que abrem pela plaquinha da capa. DEPOIS de datas_folhinha.js, ANTES de ese.js. */
'use strict';
(function () {
const B = window.B, DT = B && B.sys && B.sys.datas, CL = B && B.sys && B.sys.vidas;
if (!DT || !DT.gente) return;
const esc = s => B.esc(String(s)), M = DT.M, ramo = r => { const L = r.jobs.map(c => (CL.figDe(c) || [])[1]).filter(i => i >= 0); return L.length ? L[L.length - 1] : -1; };
const semente = (s, fn) => B.sys.daily.withSeed('dt|' + s, fn);

// o que cada um dá sai de quem foi: [quem, ícone, presente, o que diz]
const DOU = [
  [r => r.m === 'azeitona', '🫒', 'azeitonas sem caroço', 'Aprendi.'],
  [r => r.m === 'casa', '🛁', 'um tapete antiderrapante', 'É a coisa mais importante que eu tenho para dizer.'],
  [r => r.m === 'raio', '☂️', 'um guarda-chuva de plástico', 'Todo de plástico. Eu conferi.'],
  [r => r.m === 'aventura', '🪢', 'uma corda', 'Confere o nó.'],
  [r => r.m === 'espaco' || r.tem.espaco, '🫙', 'um pote de ar', 'Dê valor.'],
  [r => r.tem.et, '🍪', 'um biscoito que ninguém reconheceu', 'Não é daqui.'],
  [r => r.tem.fuga || r.tem.preso, '🥄', 'uma colher', 'Guarde. Não pergunte.'],
  [r => r.tem.mafia, '📦', 'uma caixa que não é para abrir', 'Você não viu nada. Boas festas.'],
  [r => r.tem.espiao, '🕶️', 'um seguro residencial', 'É o que eu vendo. Seguros.'],
  [r => r.tem.realeza, '📜', 'um título de nobreza', 'Vem com o carnê do IPTU.'],
  [r => r.tem.loteria, '🎟️', 'um bilhete da Mega-Bobo', 'Este eu não conferi.'],
  [r => r.tem.hit, '💿', 'um disco com uma música só', 'É aquela.'],
  [r => r.tem.everest, '🪨', 'uma pedra', 'Trouxe lá de cima. Todo mundo riu na descida.'],
  [r => r.cas >= 3, '💍', 'uma aliança seminova', 'Já funcionou três vezes.'],
  [r => r.kids >= 4, '✂️', 'três tesouras', 'Uma some hoje.'],
  [r => r.w >= 1e7, '🧦', 'um pé de meia', 'O outro vai no ano que vem. É assim que se guarda.'],
  [r => r.w < 0, '📆', 'um presente em doze vezes', 'A primeira eu já paguei.'],
  [r => r.fam >= 5, '✍️', 'um autógrafo', 'Escrevi o seu nome certo? Paciência.'],
  [r => r.tem.vilao, '🌵', 'um cacto', 'Abraça.'],
  [r => r.a >= 100, '🍬', 'uma bala', 'Está neste bolso faz tempo.'],
  [r => r.a < 18, '🖍️', 'um desenho de vocês dois', 'O da esquerda é você.']
];
const OFI = [['🧢', 'um boné de lanchonete', 'Lavei duas vezes. O cheiro é dele.'], ['🔑', 'um molho com quarenta chaves', 'Uma delas abre.'], ['🧱', 'um saco de cimento', 'Sempre falta um.'], ['🏷️', 'uma blusa com a etiqueta', 'A troca é até o dia 7.'], ['🥬', 'uma caixa de chuchu', 'Deu bastante este ano.'], ['🌲', 'um cheirinho de carro', 'Não tem carro? Pendura na sala.'], ['🍲', 'uma marmita', 'Come antes de abrir os outros.'], ['🔦', 'uma lanterna', 'Testei a noite inteira.'], ['🧣', 'um cachecol', 'Eu sei que está 34 graus.'], ['🩺', 'um check-up', 'Faz isso por mim.'], ['☕', 'uma caneca da firma', 'Sobrou da convenção.'], ['📄', 'um vale-presente em três vias', 'Falta carimbar.'], ['🥾', 'uma botina engraxada', 'Às cinco eu passo para conferir.'], ['🥜', 'quarenta saquinhos de amendoim', 'Ninguém conta quantos voltam.'], ['💇', 'um corte de cabelo', 'Não é indireta.'], ['🔩', 'uma peça que sobrou', 'Não sei de quê. A máquina funciona.'], ['💵', 'trinta reais, exatos', 'Era o limite.'], ['🎭', 'dois ingressos', 'São três horas, sem intervalo.'], ['💌', 'um cartão com um erro de português', 'Já tinha ido para a gráfica.'], ['🔌', 'um cabo', 'Guarda. Um dia serve.'], ['⚖️', 'um contrato de amizade', 'Leia a cláusula quatro.'], ['🪛', 'uma estante para montar', 'Sobram seis parafusos. É normal.'], ['🧪', 'um pote escrito “não abrir”', 'Abre só com a janela aberta.'], ['📚', 'um livro com data de entrega', 'Quero um resumo em março.']];
const RESTO = [[r => r.tem.santo, '🎁', 'exatamente o que você queria', 'Você comentou em março.'], [r => r.tem.estranho, '🐣', 'um filhote', 'Cresce um pouco.']];
const TODOS = [['🧦', 'um par de meias', 'Todo mundo precisa.'], ['🕯️', 'uma vela aromática', 'Ganhei no ano passado.'], ['🍞', 'um panetone', 'De frutas. Desculpa.'], ['🥡', 'um pote sem tampa', 'A tampa vem no ano que vem.']];
const presente = (r, ja) => { const q = T => T.filter(d => d[0](r)).map(d => d.slice(1)), L = q(DOU).concat([OFI[ramo(r)]].filter(Boolean), q(RESTO), TODOS), p = L.find(x => !ja.has(x[1])) || L[0]; ja.add(p[1]); return p; };

// O AMIGO-SECRETO (20 a 26/12)
const REAGE = ['“Não precisava.” Precisava.', 'Perguntou se tinha a notinha.', 'Dobrou o papel de presente e guardou.', 'Riu alto e não explicou.', '“É a minha cara.” Ficou olhando.', 'Abraçou com o presente no meio.'];
const I = '#1e1b2e', C = ['#ff5a4e', '#ffc83d', '#4d7cfe', '#8d8798'];
const sala = `<svg class="dt-sl" viewBox="0 0 340 128" aria-hidden="true"><path d="M0 112H340" stroke="${I}" stroke-width="3"/><g stroke="${I}" stroke-width="3" stroke-linejoin="round"><path d="M34 20H112V84H34Z" fill="#26325c"/><path d="M73 20V84M34 52H112" fill="none"/><path d="M262 112V98H278V112Z" fill="#8a5a34"/><path d="M270 8L302 52H288L312 98H228L252 52H238Z" fill="#2f9e6b"/><path d="M140 82H214V112M148 82V112" fill="none"/><path d="M132 74H222V84H132Z" fill="#fff"/><path d="M158 74Q158 58 177 58T196 74Z" fill="#d98a4a"/></g><circle cx="94" cy="36" r="8" fill="#fff2c4"/><path d="M270-2l3.5 7 7.5 1-5.5 5 1.5 8-7-4-7 4 1.5-8-5.5-5 7.5-1z" fill="#ffc83d" stroke="${I}" stroke-width="2"/>${[[258, 42], [280, 48], [252, 72], [272, 68], [292, 78], [244, 90], [284, 92]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${C[i === 4 ? 3 : i % 3]}" stroke="${I}" stroke-width="1.5"/>`).join('')}</svg>`;
B.css(`
.dt-fs{--dt-f:#b8433c;color:#fff}.dt-ov.dt-fs .btn.primary{background:var(--sun);color:var(--ink)}.dt-sl{display:block;width:100%;max-width:340px;flex:none}
.dt-rd{display:flex;justify-content:center;gap:6px;margin:-14px 0 10px;flex:none;position:relative}.dt-rd .dt-ca{width:58px;height:58px}
.dt-tr{display:flex;align-items:center;justify-content:center;gap:12px;margin:12px 0 10px}.dt-tr i{font-style:normal;font-size:60px;line-height:1.1;--tg:0}.dt-tr .dt-ca{width:76px;height:76px}.dt-vc{display:grid;place-items:center;font:700 17px var(--f-t);color:var(--ink);--tg:0}
.dt-cp{background:#fffdf4;color:var(--ink);border:3px solid var(--ink);border-radius:16px;padding:14px 16px 6px;width:100%;max-width:340px;box-shadow:0 5px 0 var(--ink);flex:none}.dt-cp h2{font-size:24px}.dt-cp p{font-size:16px;margin:0 auto 9px}.dt-cp small{font:700 14px var(--f-b);color:#5d5769}
.dt-bts .btn{white-space:normal;line-height:1.2;text-wrap:balance}
@media(max-height:700px){.dt-sl.so{display:none}}
.dt-sl+.dt-cp{margin-top:-8px;position:relative}.dt-fs .dt-bts{margin-top:18px}.dt-tres{display:flex;gap:9px;width:100%;max-width:340px;margin-top:16px}.dt-tres .btn{flex:1;flex-direction:column;padding:9px 4px;font-size:15px}.dt-tres .dt-ca{width:58px;height:58px}.dt-tres .no{opacity:.5}
.dt-rm{position:relative;width:100%;max-width:340px;height:170px;border-bottom:4px solid var(--ink);margin:6px 0;overflow:hidden;flex:none}.dt-rm svg{position:absolute;left:50%;bottom:4px;width:84px;height:120px;margin-left:-42px;will-change:transform}.dt-rm b{position:absolute;left:50%;bottom:0;width:110px;margin-left:-55px;height:9px;border-radius:9px 9px 0 0;background:var(--ink)}.dt-rm svg.pn{width:120px;height:60px;margin-left:-60px;bottom:30px}
.dt-h{margin-top:18px!important}.dt-lg{font:700 58px/1 var(--f-t);letter-spacing:-1px;margin:8px 0 14px;--tg:0}.dt-lg span{color:#c4291f}
`);
const cara = r => `<span class="dt-ca${r ? '' : ' dt-vc'}" aria-hidden="true">${r ? B.avatar(DT.gente(r)) : 'Você'}</span>`;
const bot = (L, c = 'primary big') => `<div class="dt-bts">${L.map((t, i) => `<button type="button" class="btn ${i ? 'liso' : c}" data-b="${i}">${esc(t)}</button>`).join('')}</div>`;
const liga = (el, q, fn) => el.querySelectorAll(q).forEach((b, i) => { b.onclick = () => { DT.som('tap'); fn(i, b); }; });
const lista = L => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1]);
const amigo = (h, m) => {
  const k = 'as' + h.y, vez = ((M()[k] || {}).v || 0) + 1, sd = k + vez, V = DT.vidas().filter(r => r.a >= 12), P = DT.palco({ nome: 'Amigo-secreto', cls: 'dt-fs' }); if (!P) return;
  const G = semente(sd, () => { const L = B.shuffle(V.slice(0, 12)), um = r => L.find(q => q.n === r.n) === r; return L.filter(um).concat(L.filter(r => !um(r))).slice(0, 4); }), ja = new Set(), so = G.length === 1;
  const cena = html => P.poe(`<div class="dt-meio">${sala}<div class="dt-rd">${G.map(cara).join('')}</div>${html}</div>`, '[data-b]');
  let s = null; try { s = B.loadSave(); } catch (e) { } const falta = s && !s.dead && s.me ? ` ${s.me.first} não veio: está vivendo.` : '';
  const abre = () => liga(cena(m ? `<h2>${esc(B.cap(m.t))}</h2><p>“${esc(m.s)}” Presente de ${esc(m.n)}, Natal de ${h.y}.</p>${bot(['Fazer outro sorteio'])}` : `<h2>Amigo-secreto das suas vidas</h2><p>${esc(so ? `Só veio ${G[0].n}. Com você, dá dois. O sorteio foi rápido.` : `Vieram ${lista(G.map(r => r.n))}. O limite era trinta reais, e ninguém respeitou.`)}${esc(falta)}</p>${bot(['Pegar um papel'])}`), '[data-b]', escolhe);
  const escolhe = () => {
    const r = G[0], l = CL.lapide(r), mt = l && l.el && l.el.mt && l.el.mt.g, certo = mt || presente(r, ja)[1], ops = semente(sd + 'o', () => B.shuffle([[certo, 0], [B.pick(TODOS)[1], 1], [B.pick(OFI.filter((o, i) => i !== ramo(r) && o[1] !== certo))[1], 2]])); ops.forEach(o => ja.add(o[0]));
    const el = P.poe(`<div class="dt-meio">${sala.replace("dt-sl", "dt-sl so")}<div class="dt-cp"><small>Você tirou</small><div class="dt-tr">${cara(r)}</div><h2>${esc(r.n)}</h2><p>${esc(DT.linha(r))}</p></div><h2 class="dt-h">O que você embrulhou?</h2><div class="dt-bts">${ops.map(o => `<button type="button" class="btn" data-b>${esc(B.cap(o[0]))}</button>`).join('')}</div></div>`);
    liga(el, '[data-b]', i => { const q = ops[i][1]; DT.som(q ? 'pop' : 'good'); troca(null, r, ['🎁', ops[i][0]], ['“Quem te contou?” Ninguém contou. Você estava lá.', '“Nossa. Que útil.” Já escolheu para quem repassar.', '“Interessante.” Agradeceu duas vezes, que é mau sinal.'][q], 0); });
  };
  const troca = (a, b, p, fala, i) => {
    const fim = !b, el = P.poe(`<div class="dt-meio">${sala}<div class="dt-cp"><div class="dt-tr">${cara(a)}<i aria-hidden="true">${p[0]}</i>${cara(b)}</div><h2>${esc(a ? a.n : 'Você')} deu para ${esc(b ? b.n : 'você')}:</h2><p>${esc(B.cap(p[1]))}.</p>${p[2] ? `<p>“${esc(p[2])}”</p>` : ''}${fala ? `<p>${esc(fala)}</p>` : ''}</div>${fim ? `<p style="margin:16px 0 0">${so ? 'Os dois fingiram surpresa.' : 'Ninguém foi embora cedo. Não tinham mais nada marcado.'}</p>` : ''}${bot([fim ? 'Guardar o presente' : i + 1 < G.length ? `${b.n} tirou…` : 'E quem tirou você?'])}</div>`, '[data-b]');
    liga(el, '[data-b]', () => { if (fim) return P.fecha(); const c = G[i + 1] || null, q = presente(b, ja); if (!c) { DT.grava(k, { i: q[0], t: q[1], s: q[2], n: b.n, v: vez }); DT.som('good'); try { B.confetti(80); } catch (e) { } } troca(b, c, q, c && REAGE[(i + vez) % REAGE.length], i + 1); });
  };
  abre();
};
DT.mimo.natal = h => { const m = M()['as' + h.y]; if (!m && !DT.vidas().some(r => r.a >= 12)) return null; if (h.d === 26 && m) return DT.pendura(h); return m ? { i: m.i, t: 'O seu presente', fn: () => amigo(h, m) } : { i: '🎁', t: 'Amigo-secreto', fn: () => amigo(h) }; };

// 1º DE ABRIL: o jogo mente uma vez e confessa
DT.mimo.abril = h => (M()['ab' + h.y] ? null : { i: '⏪', t: 'Novidade: −1 ano', fn: () => {
  const P = DT.palco({ nome: 'Devolução de anos' }); if (!P) return; const n = DT.vidas().length, z = CL.contas();
  const fim = () => { DT.grava('ab' + h.y, 1); liga(P.poe(`<div class="dt-meio"><h2>É mentira.</h2><p>Hoje é primeiro de abril. Ano não se devolve, e a franja já está nas fotos.</p>${n ? `<p>Agora a verdade: em ${n > 1 ? `${CL.total()} vidas e ` : ''}${B.anos(z.anos)}, ninguém pediu para devolver nenhum.</p>` : ''}${bot(['Tudo bem'])}</div>`, '[data-b]'), '[data-b]', P.fecha); };
  const fila = () => liga(P.poe(`<div class="dt-meio"><h2>Pedido recebido</h2><p>Você é o número 41.872.306 da fila. O atendimento é por ordem de arrependimento.</p>${bot(['Esperar'])}</div>`, '[data-b]'), '[data-b]', fim);
  liga(P.poe('<div class="dt-meio"><h2>Agora dá para devolver um ano</h2><p>Com nota fiscal, em até sete dias.</p><button type="button" class="dt-mais" data-b aria-label="Menos um ano"><b>−1</b><small>ANO</small></button></div>', '[data-b]'), '[data-b]', () => liga(P.poe(`<div class="dt-meio"><h2>Qual deles?</h2><div class="dt-bts">${['O da franja', 'O do aparelho nos dentes', 'Aquele. Você sabe qual'].map(t => `<button type="button" class="btn" data-b>${t}</button>`).join('')}</div></div>`), '[data-b]', fila));
} });

// DIA DO SACI: sumiu uma letra da capa
const PENEIRA = `<svg class="pn" viewBox="0 0 120 60" aria-hidden="true"><ellipse cx="60" cy="30" rx="56" ry="25" fill="#f0d9a8" stroke="${I}" stroke-width="4"/><path d="M20 20L88 50M36 10L104 40M100 20L32 50M84 10L16 40M60 5V55M6 30H114" stroke="#b98a4a" stroke-width="2.5"/></svg>`;
DT.mimo.saci = h => (M()['sa' + h.y] ? null : { i: '🌪️', t: 'Cadê a letra?', fn: () => {
  const P = DT.palco({ nome: 'Dia do Saci' }); if (!P) return; let erros = 0, x = -1, fim = false;
  const el = P.poe(`<div class="dt-meio"><h2>Foi o Saci</h2><p data-t aria-live="polite">Só se pega com peneira, bem no meio do redemoinho.</p><div class="dt-rm"><b></b><svg viewBox="-42 -16 84 122" aria-hidden="true">${DT.pilha}</svg></div>${bot(['Jogar a peneira'])}</div>`, '[data-b]'), v = el.querySelector('.dt-rm svg'), rm = el.querySelector('.dt-rm'), tx = el.querySelector('[data-t]'), t0 = performance.now();
  const anda = t => { if (!P.vivo() || fim) return; const s = (t - t0) / 1000, w = rm.clientWidth / 2 - 44; x = DT.calmo() ? [-1, -0.5, 0, 0.6, 1, 0.4, 0, -0.6][Math.floor(s / 0.9) % 8] : Math.sin(s * (2.1 + erros * -0.35)) * 0.92 + Math.sin(s * 5.3) * 0.08; v.style.transform = `translateX(${(x * w).toFixed(1)}px)`; requestAnimationFrame(anda); };
  requestAnimationFrame(anda);
  liga(el, '[data-b]', (_, b) => {
    if (fim) return; const pegou = Math.abs(x) < 0.3; if (!pegou && ++erros < 3) { tx.textContent = ['', 'Ele deu a volta em você e riu.', 'Quase. Ficou só o vento.'][erros]; return; }
    fim = true; b.disabled = true; DT.som('good'); v.style.transform = ''; rm.insertAdjacentHTML('beforeend', PENEIRA); tx.textContent = pegou ? 'Pegou!' : 'Cansou de esperar e entrou sozinho.';
    P.espera(1300, () => { DT.grava('sa' + h.y, 1); liga(P.poe(`<div class="dt-meio"><h2>Ele devolveu a letra</h2><div class="dt-lg">Boba<span>Life</span></div><p>Não era essa. À meia-noite ele destroca. Prometeu, rindo.</p>${bot(['Fazer o quê'])}</div>`, '[data-b]'), '[data-b]', P.fecha); });
  });
} });
DT.logo = h => (h.k === 'abril' && !M()['ab' + h.y] ? 'Sério<span>Life</span>' : h.k === 'saci' ? (M()['sa' + h.y] ? 'Boba<span>Life</span>' : 'Bob<i class="dt-foi">o</i><span>Life</span>') : '');
const fr0 = DT.frase;
DT.frase = h => (h && !h.seu && h.k === 'abril' && M()['ab' + h.y] ? 'Este jogo tem bastante besteira.' : h && !h.seu && h.k === 'saci' && M()['sa' + h.y] ? 'A letra voltou. Quase.' : fr0(h));

// CORREIO ELEGANTE (12/6 e a festa junina): um bilhete sem nome, de uma das suas vidas para outra
let bilhete = 0;
const correio = h => {
  const P = DT.palco({ nome: 'Correio elegante' }); if (!P) return;
  const V = DT.vidas().filter(r => r.a >= 18), G = semente(`ce${h.y}${h.m}${h.d}|${bilhete++}`, () => B.shuffle(V.filter((r, i) => V.findIndex(q => q.n === r.n) === i)).slice(0, 4)), [de, para] = G, p = presente(de, new Set()), trio = [de].concat(G.slice(2)); while (trio.length < 3) trio.push(para);
  const op = trio.slice().sort((a, b) => (a.h < b.h ? -1 : 1));
  const el = P.poe(`<div class="dt-meio"><div class="dt-cp"><small>Para ${esc(para.n)}, sem assinatura</small><h2 style="margin-top:8px">“Se você quiser, eu levo ${esc(p[1])}.”</h2><p>${esc(p[2])}</p></div><h2 class="dt-h" data-t aria-live="polite">Qual das suas vidas mandou?</h2><div class="dt-tres">${op.map(r => `<button type="button" class="btn" data-b>${cara(r)}${esc(r.n)}</button>`).join('')}</div></div>`);
  liga(el, '[data-b]', (i, b) => {
    if (op[i] !== de) { b.disabled = true; b.classList.add('no'); el.querySelector('[data-t]').textContent = `“Eu não mandei nada.” ${op[i].n} ficou com vontade.`; return; }
    DT.som('good'); const r = para.cas >= 3 ? `${para.n} aceitou. Já sabe o caminho do cartório.` : !para.cas && para.a >= 60 ? `${para.n} agradeceu, dobrou o papel e foi dormir no meio da cama.` : `${para.n} respondeu com um bolo de milho. É um sim.`;
    liga(P.poe(`<div class="dt-meio"><div class="dt-cp"><div class="dt-tr">${cara(de)}<i aria-hidden="true">💌</i>${cara(para)}</div><h2>Foi ${esc(de.n)}</h2><p>${esc(DT.linha(de))}</p><p>${esc(r)}</p></div>${bot(['Outro bilhete', 'Voltar para a festa'])}</div>`, '[data-b]'), '[data-b]', j => { if (j) P.fecha(); else correio(h); });
  });
};
DT.mimo.namorados = DT.mimo.junina = h => (new Set(DT.vidas().filter(r => r.a >= 18).map(r => r.n)).size >= 3 ? { i: '💌', t: 'Correio elegante', fn: () => correio(h) } : null);
})();
