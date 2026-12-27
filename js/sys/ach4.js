/* BoboLife — Conquistas 4: o jogo lembra dos pacotes da versão 16 (prefixo a4_): conquistas, selos de vida, lápide, obituário e classificados de
   baralho, um dia, do outro lado, feira de usados, treinador, rótulo, signo, sorte, afilhado, prova, planta e carro.
   CARREGAR DEPOIS de todos eles (e de ach3.js) e ANTES de ese.js. Só lê o estado de cada pacote: não cria evento, linha de diário nem campo em G.
   ach3.js é quem define AC.lapide, AC.peso, AC.tambem, AC.anuncios e AC.filme: aqui cada uma é embrulhada, e a de lá fala primeiro. */
'use strict';
(function () {
const B = window.B, AC = B && B.sys && B.sys.ach;
if (!AC || !Array.isArray(AC.ALL)) return;

// ---------- leitores: pacote ausente ou save antigo valem "não" ----------
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), lst = v => (Array.isArray(v) ? v : []), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const S = B.sys, seg = (f, d) => { try { const r = f(); return r == null ? d : r; } catch (e) { return d; } };
const moms = (G, re) => lst(G.moments).filter(m => m && re.test(String(m.t || ''))), mom = (G, re) => moms(G, re).length > 0;
const bj = G => obj(G.bj), ud = G => obj(G.ud), bc = G => obj(G.bc), td = G => obj(G.td), hz = G => obj(G.hz), af = G => obj(G.af), qz = G => obj(G.qz), fj = G => obj(G.fj), kr = G => obj(G.kr);
// baralho
const parceiros = G => Object.keys(obj(bj(G).p)).map(id => Object.assign({ id }, obj(bj(G).p[id])));
const venci = G => parceiros(G).reduce((n, r) => n + num(r.v), 0), perdi = G => parceiros(G).reduce((n, r) => n + num(r.d), 0);
const mestre = G => { const m = moms(G, /^Aprendeu truco com /)[0]; return m && m.pid ? m.pid : null; };
const leu = G => parceiros(G).find(r => { const p = r.n != null && B.npc(r.id); return !!(p && S.baralho && S.baralho.cacoete && r.n === S.baralho.cacoete(p)); });
const perdidas = G => lst(bj(G).d);
// um dia, a feira
const dias = G => lst(ud(G).d).filter(d => d && !d.v0), voltou = G => dias(G).find(d => num(d.r) > 0);
const coisas = G => lst(bc(G).o).filter(o => o && o.i), minha = G => coisas(G).find(o => o.i === 'su');
// treinador: o de agora mora em G.td.v, o ex-jogador usa a vida de depois do futebol
const banco = G => { const v = obj(td(G).v).cid ? td(G).v : obj(obj(G.ft).v2); return v && v.k === 'tec' && v.cid ? v : null; };
const times = G => lst(td(G).h).filter(h => Array.isArray(h)), anosTec = G => { const v = banco(G); return times(G).reduce((n, h) => n + Math.max(0, num(h[1]) - num(h[0])), 0) + (v ? Math.max(0, num(G.year) - num(v.cy || v.y0 || G.year)) : 0); };
const tacas = G => Math.max(moms(G, /^Camp(eão|eã) como técnic[oa] d/).length, times(G).reduce((n, h) => n + num(h[3]), 0) + num(obj(banco(G)).tc));
// rótulo: só o que levou o rosto
const rostos = G => lst(obj(G.mr).l).filter(p => p && p.k === 'f' && p.y && !p.au), caixas = G => lst(obj(G.mr).l).reduce((n, p) => n + num(obj(p).cx), 0);
// afilhado
const afil = G => { const s = af(G); return num(s.ok) === 1 && s.n ? s : null; }, cena = (s, id) => lst(obj(s).h).some(e => e && e[1] === id);
// prova: [ano, id, acertos de 5, …, nome]
const provas = G => lst(qz(G).h).filter(h => Array.isArray(h) && typeof h[2] === 'number'), nomeP = h => String(h[6] || '');
// planta
const ESP = s => obj(obj(obj(S.plantaTxt).ESP)[s.e]), planta = G => (fj(G).e && ESP(fj(G)).n ? fj(G) : null), idadeP = s => num(seg(() => S.plantaArte.anos(s), 0)), viva = G => { const s = planta(G); return !!(s && !s.md); };
// carro
const viagens = G => lst(kr(G).t).filter(v => v && v.d);
// quem contou a vida pelo outro lado, em qualquer lápide
const vozes = () => lst(obj(B.meta).cemetery).reduce((a, l) => a.concat(lst(obj(obj(l).ld).P).filter(p => p && p.ok)), []);
const finais = () => String(obj(obj(B.meta).lk).fi || '').split(',').filter(Boolean);

// ---------- as conquistas ----------
const L = [];
const add = (id, icon, n, d, chk) => L.push({ id: 'a4_' + id, icon, n, d, chk });
// baralho
add('bj_m', '🃏', 'Obrigado pela aula', 'Ganhe no truco de quem te ensinou a jogar', G => { const id = mestre(G); return !!id && parceiros(G).some(r => r.id === id && num(r.v) > 0); });
add('bj_n', '👃', 'Você sempre faz isso', 'Descubra o gesto que entrega o blefe de alguém', G => !!leu(G));
add('bj_d', '🧵', 'Este pano vale um ás', 'Jogue com um baralho em que três cartas já são outra coisa', G => perdidas(G).length >= 3 && venci(G) + perdi(G) > 0);
add('bj_h', '📒', 'Nota de margem', 'Herde a caderneta de truco da família', G => !!obj(bj(G).h).n);
// um dia
add('ud_1', '🕰️', 'Terça-feira, sem novidades', 'Viva um dia inteiro, hora por hora', G => dias(G).length > 0);
add('ud_r', '🌇', 'Ninguém notou nada', 'Volte a um dia que já passou', G => !!voltou(G) || mom(G, /^Voltou a .+ de \d+$/));
// do outro lado
add('ld_1', '🪑', 'A outra versão', 'Ouça uma vida sua até o fim, contada por outra pessoa', () => vozes().length > 0);
add('ld_b', '🐾', 'Ele também estava lá', 'Ouça uma vida sua contada pelo cachorro ou pelo gato', () => vozes().some(p => p.r === 'cao' || p.r === 'gato'));
// feira de usados
add('bc_u', '🏷️', 'A última, a última e a última', 'Compre três vezes a última peça', G => num(lst(bc(G).ul)[1]) >= 3);
add('bc_r', '🔎', 'Não foi bem assim', 'Descubra a verdade sobre uma coisa que você comprou na feira', G => coisas(G).some(o => o.i !== 'su' && !!o.r));
add('bc_s', '🧺', 'Isso aqui era meu', 'Compre de volta, na feira, uma coisa que já foi sua', G => !!minha(G));
// treinador
add('td_1', '📋', 'Fecha o meio!', 'Dirija um time do banco de reservas', G => !!banco(G) || times(G).length > 0);
add('td_t', '🏆', 'Campeão sentado', 'Ganhe uma taça como técnico(a)', G => tacas(G) > 0);
add('td_f', '📓', 'Eu disse isso?', 'Reencontre alguém que guardou uma frase sua do vestiário', G => lst(td(G).cd).some(c => c && c[8]) || mom(G, /guardou uma frase sua d/));
add('td_c', '🌱', 'O meião cobria o joelho', 'Veja voltar, já adulto, alguém que você treinou no sub-13', G => lst(td(G).ml).some(m => m && m[5]));
// rótulo
add('mr_x', '📦', 'Leva dois', 'Fique com dez caixas do seu próprio produto na garagem', G => caixas(G) >= 10);
// signo
add('hz_t', '📄', 'Erro de cartório', 'Descubra, com carimbo, que o seu signo era outro', G => !!obj(hz(G).x).t || mom(G, /^Descobriu que o signo era outro: /));
add('hz_c', '🔮', 'Até o almanaque acerta', 'Veja cinco previsões do almanaque darem certo', G => num(hz(G).c) >= 5);
// a sorte
add('lk_1', '🍀', 'Foi sem querer', 'Seja a sorte de alguém até fechar a ficha', () => num(obj(obj(B.meta).lk).n) >= 1);
add('lk_5', '🗂️', 'Mão leve', 'Dê cinco finais diferentes às fichas da sorte', () => new Set(finais()).size >= 5);
// afilhado
add('af_s', '🤐', 'Cara de paisagem', 'Ouça o segredo que o afilhado ou a afilhada não contou em casa', G => { const s = af(G); return lst(s.h).some(e => e && e[1] === 'segredo' && e[2] !== 'segredo') && !lst(s.h).some(e => e && e[1] === 'X' && e[2] === 'segredo'); });
add('af_l', '📗', 'Com data e tudo', 'Leia o caderno de quem você batizou', G => cena(af(G), 'caderno') || mom(G, /^Leu o caderno em que .+ anotava tudo$/));
// prova
add('qz_10', '💯', 'Matéria dada', 'Veja alguém gabaritar a prova sobre a sua vida', G => provas(G).some(h => h[2] >= 5));
add('qz_0', '🖍️', 'Estudou outra pessoa', 'Veja alguém zerar a prova sobre a sua vida', G => provas(G).some(h => h[2] === 0));
// planta
add('fj_20', '🪴', 'Mais velha que o sofá', 'Tenha em casa uma planta viva de 20 anos', G => viva(G) && idadeP(planta(G)) >= 20);
add('fj_g', '🪣', 'Terra de família', 'Cuide de uma planta que veio de antes de você', G => { const s = planta(G); return !!s && lst(s.ho).length > 0; });
// carro: só entra na lista se o pacote estiver no jogo
const CARRO = [];
{ const n = L.length;
  add('kr_t', '🛣️', 'Falta muito?', 'Faça três viagens de carro', G => viagens(G).length >= 3);
  add('kr_e', '🅿️', 'Freia. Freia. Freia!', 'Ensine alguém a dirigir', G => num(kr(G).en) >= 1);
  CARRO.push(...L.splice(n)); }
const poe = l => { for (const a of l) if (!AC.ALL.some(x => x.id === a.id)) AC.ALL.push(a); AC.A4 = (AC.A4 || []).concat(l.map(a => a.id).filter(id => !(AC.A4 || []).includes(id))); };
poe(L); if (S.carro) poe(CARRO); else if (typeof document !== 'undefined' && document.addEventListener) setTimeout(() => { if (S.carro) poe(CARRO); }, 0);

// ---------- selos de vida ----------
const NUM = ['nenhum', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'], cem = (n, f) => (n === 1 && f ? 'uma' : n === 2 && f ? 'duas' : NUM[n] || String(n));
const selos = G => {
  const f = G.me.g === 'f', a = f ? 'a' : '', T = [], put = (score, icon, n) => T.push({ score, icon, n }), s = planta(G), A = afil(G), at = anosTec(G), tt = tacas(G);
  if (at >= 3) put(tt ? 56 : 48, '📋', tt ? `Técnic${f ? 'a campeã' : 'o campeão'}` : `Técnic${f ? 'a' : 'o'} de futebol`);
  if (venci(G) >= 12 && venci(G) > perdi(G)) put(41, '🃏', `Don${f ? 'a' : 'o'} da mesa de truco`);
  if (rostos(G).some(p => p.cl)) put(46, '🥫', 'Rosto de prateleira');
  if (minha(G) || coisas(G).length >= 8) put(38, '🧺', `Fregu${f ? 'esa' : 'ês'} da feira de usados`);
  if (s && s.y && viva(G) && idadeP(s) >= 25) put(40, '🪴', `Criador${a} de ${ESP(s).n}`);
  if (A && cena(A, 'caderno')) put(44, '📗', f ? 'Madrinha de caderno' : 'Padrinho de caderno');
  if (viagens(G).length >= 5) put(37, '🛣️', 'Motorista da família');
  return T;
};
if (typeof AC.titles === 'function' && !AC.titles._a4) {
  const t0 = AC.titles, w = function (G) {
    let T = t0.apply(this, arguments);
    try { const X = G && G.me && Array.isArray(T) ? selos(G) : []; if (X.length) T = T.filter(x => x.n !== 'Vida simples').concat(X).sort((a, b) => b.score - a.score); } catch (e) { console.error('ach4 selos', e); }
    return T;
  };
  Object.keys(t0).forEach(k => { w[k] = t0[k]; }); w._a4 = true; AC.titles = w;
}

// a de ach3 fala primeiro. Um erro aqui não pode calar a de lá
const soma = (k, f) => { const v = AC[k]; AC[k] = function () { const a = v ? v.apply(this, arguments) : []; try { return lst(a).concat(f.apply(this, arguments)); } catch (e) { console.error('ach4 ' + k, e); return a; } }; };

// ---------- a frase da lápide ----------
soma('lapide', G => {
  const T = [], g = (a, b) => (G.me.g === 'f' ? b : a), v = venci(G), s = planta(G), A = afil(G), P = provas(G), d = dias(G), r = rostos(G)[0], n = perdidas(G).length;
  if (v + perdi(G) >= 5) T.push(B.pick(v > perdi(G) ? ['Desta vez não era blefe.', 'Truco. Ninguém pediu seis.'] : ['Desta vez não era blefe.', `Pediu truco sem nada na mão. Morreu ${g('convencido', 'convencida')}.`]));
  if (n >= 3) T.push('O baralho ficou com menos uma pessoa e as mesmas cartas faltando.');
  const vm = /^Voltou a (uma? .+) de \d+$/.exec((moms(G, /^Voltou a uma? .+ de \d+$/)[0] || {}).t || ''); if (vm) T.push(`Voltou uma vez, n${vm[1]}.`); else if (d.length >= 3) T.push('Foi um dia comum, até umas quatro da tarde.');
  if (minha(G)) T.push('Pagou duas vezes pela mesma coisa e achou barato.'); else if (num(lst(bc(G).ul)[1]) >= 2) T.push('Esta, sim, era a última peça.'); else if (coisas(G).length >= 5) T.push('Levou por menos do que pediram.');
  if (anosTec(G) >= 3) T.push(B.pick(tacas(G) ? ['Saiu campeão do banco.'.replace('campeão', g('campeão', 'campeã')), 'O time sabe o que fazer.'] : ['Substituição.', 'Pediu mais três minutos. O juiz deu dois.']));
  if (caixas(G) >= 10) T.push(`Restam ${caixas(G)} caixas. Tratar com a família.`); else if (r) T.push(`O rosto continua à venda, no corredor ${2 + num(G.birthYear) % 7}.`);
  if (obj(hz(G).x).t && B.SIGNOS[hz(G).x.t]) T.push(`${B.SIGNOS[hz(G).x.t][0]}, e só soube depois.`); else if (num(hz(G).n) >= 8) T.push('O almanaque dizia que a semana seria tranquila.');
  if (A && A.e && cena(A, 'caderno')) T.push(`${A.n} anotou tudo.`);
  if (P.some(h => h[2] >= 5)) T.push(`${nomeP(P.find(h => h[2] >= 5))} sabia a matéria inteira.`); else if (P.some(h => h[2] <= 1)) T.push('Caiu na prova. Ninguém tinha estudado.');
  if (s && viva(G) && idadeP(s) >= 10) T.push(s.n && String(s.n).length <= 16 ? `Alguém tem que regar ${s.n}.` : `${ESP(s).a === 'a' ? 'A' : 'O'} ${ESP(s).n} continua. Regar às quintas.`);
  if (viagens(G).length >= 2) T.push(B.pick(['Chegou. Faltava pouco mesmo.', 'Não parou para pedir informação.']));
  return T;
});

// ---------- o obituário: [peso, frase] ----------
soma('tambem', (G, g) => {
  const T = [], v = venci(G), q = perdi(G), le = leu(G), pl = le && B.npc(le.id), n = perdidas(G).length, vo = voltou(G), vf = lst(td(G).cd).find(c => c && c[8]), A = afil(G), P = provas(G), s = planta(G), dez = P.find(h => h[2] >= 5), zero = P.find(h => h[2] === 0), x = obj(hz(G).x), W = viagens(G);
  if (v + q >= 8) T.push([v > q ? 5 : 4, v > q ? `Ganhou ${v} partidas de truco e ${q ? 'perdeu ' + (q < 3 ? cem(q, 1) : q) : 'não perdeu nenhuma'}, segundo a própria caderneta. As outras cadernetas discordam.` : `Perdeu ${q} partidas de truco, e em ${cem(Math.max(1, Math.round(q / 3)), 1)} delas tinha carta.`]);
  else if (pl) T.push([4, `Sabia, só de olhar, quando ${pl.first} estava blefando. Contou para uma pessoa só: ${pl.first}.`]);
  if (n >= 3) T.push([3, `Jogava com um baralho em que ${cem(n, 1)} cartas já eram outra coisa, e nunca comprou um novo.`]);
  if (vo) T.push([4, `Falava muito de um dia de ${vo.y} em que não aconteceu nada.`]);
  if (minha(G)) T.push([5, 'Comprou na feira uma coisa que já tinha sido sua, e pediu desconto.']); else if (num(lst(bc(G).ul)[1]) >= 3) T.push([4, `Era ${g('dono', 'dona')} de ${cem(num(bc(G).ul[1]), 1)} exemplares da última peça.`]); else if (coisas(G).length >= 6) T.push([3, 'Não passava por uma barraca sem perguntar quanto era. Levava por menos, e levava sempre.']);
  if (vf) T.push([7, `${vf[2]} jogou para ${g('ele', 'ela')} em ${vf[0]} e ainda repete uma frase do vestiário quando o elevador demora.`]); else if (lst(td(G).ml).some(m => m && m[5])) T.push([5, `Treinou crianças. Uma delas voltou crescida, com crachá, e ${g('ele', 'ela')} mandou amarrar a chuteira.`]);
  if (x.t && x.s != null && B.SIGNOS[x.t] && B.SIGNOS[x.s]) T.push([4, `Passou a vida achando que era de ${B.SIGNOS[x.s][0]} e era de ${B.SIGNOS[x.t][0]}. Disse que isso explicava tudo, como já dizia antes.`]);
  if (A && cena(A, 'caderno')) T.push([7, `${A.n}, ${B.gp({ g: A.g }, 'seu afilhado', 'sua afilhada')}, tem um caderno com tudo o que ${g('ele', 'ela')} disse, com data. A redação pediu para ver. Não deixou.`]); else if (A && lst(A.h).length >= 5) T.push([4, `Era ${g('padrinho', 'madrinha')} de ${A.n}, cargo que exerceu até depois da idade.`]);
  if (dez) T.push([4, `${nomeP(dez)} acertou tudo numa prova sobre a vida ${g('dele', 'dela')}, em ${dez[0]}. O gabarito foi enterrado junto.`]); else if (zero) T.push([3, `Fez uma prova sobre a própria vida, em ${zero[0]}. ${nomeP(zero)} tirou zero e pediu revisão.`]);
  if (s && idadeP(s) >= 15 && viva(G)) { const e = ESP(s), k = lst(s.ho).length; T.push([k ? 6 : 5, `Deixa ${e.a === 'a' ? 'uma' : 'um'} ${e.n} de ${B.anos(idadeP(s))}${s.n ? `, ${s.n}` : ''}${k ? `, que já ${k > 1 ? `passou por ${cem(k)} donos` : 'teve outro dono'} e não se apega` : ', que é o parente mais regado da família'}.`]); }
  if (W.length >= 3) T.push([4, `Fez ${W.length > 7 ? 'mais de sete' : cem(W.length, 1)} viagens de carro com a família e nunca admitiu que tinha errado a entrada.`]);
  if (num(kr(G).en) >= 1) T.push([3, `Ensinou ${num(kr(G).en) === 1 ? 'uma pessoa' : cem(num(kr(G).en), 1) + ' pessoas'} a dirigir, com o pé direito no freio que não existia.`]);
  return T;
});
// ---------- os classificados: [peso, anúncio] ----------
soma('anuncios', G => {
  const F = G.me.first, T = [], s = planta(G), n = perdidas(G).length, r = rostos(G)[0], ca = caixas(G);
  if (venci(G) + perdi(G) >= 5) T.push([2, n >= 3 ? `Vende-se: baralho de ${F}, com ${40 - n} cartas e ${cem(n)} remendos. Quem compra já sabe onde está o ás.` : `Procura-se: quarta pessoa para o truco de quinta. A cadeira de ${F} balança um pouco.`]);
  if (coisas(G).length >= 5) T.push([2, `Vendem-se: ${coisas(G).length} coisas que ${F} comprou na feira. Uma delas é valiosa. A família não sabe qual.`]);
  if (anosTec(G) >= 3) T.push([2, `Doa-se: prancheta de ${F}. Tem uma seta que ninguém entendeu e que deu certo duas vezes.`]);
  if (ca >= 10 && r) T.push([2.5, `Vendem-se: ${ca} caixas de “${r.n}”. Leva-se o rosto de ${F} junto, não tem como separar.`]);
  if (s && viva(G) && idadeP(s) >= 8) T.push([2, `Procura-se: quem regue ${ESP(s).a === 'a' ? 'uma' : 'um'} ${ESP(s).n} de ${B.anos(idadeP(s))}. ${s.n ? `Atende por ${s.n}. ` : ''}Não aceita conselho.`]);
  if (num(hz(G).n) >= 6) T.push([1.5, `Doa-se: pilha de almanaques de ${F}, com as previsões conferidas a lápis.`]);
  if (dias(G).length >= 3) T.push([1.5, `Perdeu-se: uma terça-feira. Quem encontrar, favor devolver à família de ${F}.`]);
  if (viagens(G).length >= 2) T.push([2, `Vende-se: mapa rodoviário de ${F}. Dobrado errado desde a primeira viagem.`]);
  return T;
});

// ---------- quanto vale um marco: sem isto, o jornal decide pelo emoji ----------
const PESO = [
  [8.5, /^Camp(eão|eã) como técnic[oa] d/], [9.5, /^Assumiu a seleção/], [7, /^Virou técnic[oa] d/], [6.5, /^Largou a prancheta/], [8, /guardou uma frase sua d/, '📓'], [8, /^Leu o caderno em que .+ anotava tudo$/], [7, /^Virou (padrinho|madrinha) de /], [7, /^Descobriu que o signo era outro/, '📄'],
  [6.5, /^Achou na feira /, '🧺'], [6, /^Voltou a .+ de \d+$/, '🕰️'], [6.5, /tirou 10 na prova sobre/, '📝'], [6.5, /^Pôs o próprio rosto num/], [6, /^Teve uma barraca de /], [6.5, /^Vendeu .+ da família na feira$/], [5.5, /^Aprendeu truco com /, '🃏'], [6, /^Enterrou no balde /, '🪣'], [6, /^Pegou a estrada /], [6, /^Ensinou .+ a dirigir$/, '🅿️'], [6, /^Aprendeu a dirigir com /, '🅿️']
];
const peso0 = AC.peso; AC.peso = m => (peso0 ? peso0(m) : 0) || (PESO.find(x => (!x[2] || x[2] === m.icon) && x[1].test(String(m.t || ''))) || [0])[0];

// ---------- o filme ----------
const LEG = obj(obj(S.filme).txt).L || null;
const filme0 = AC.filme; AC.filme = (m, q, add, h) => {
  if (filme0 && filme0(m, q, add, h)) return true;
  const a = m.age, quem = n => h.npc(m.pid, n);
  return !!(LEG && LEG.a4taca && (q(/^Camp(?:eão|eã) como técnic[oa] d(.+)/, x => add('a4taca', 'premio', a, 44, 2, { grupo: 'a4td', m: [0, 'd' + x[1]], o: { t: 'CAMPE' + (B.G.me.g === 'f' ? 'Ã' : 'ÃO') } })) ||
    q(/^Virou técnic[oa] d(.+)/, x => add('a4tec', 'gol', a, 28, 1, { grupo: 'a4td', m: [0, 'd' + x[1]], o: { parado: 1 } })) ||
    q(/^Leu o caderno em que (.+) anotava tudo$/, x => { const p = quem(x[1]); if (p) add('a4cad', 'sofa', a, 40, 2, { p: [p] }); }) ||
    q(/^Achou na feira (.+)/, x => add('a4feira', 'estranho', a, 26, 2, { m: x, o: { q: 'boneco', m: 'riso' } })) ||
    q(/^Voltou a (.+) de (\d+)$/, x => add('a4dia', 'janela', a, 30, 1, { m: x, o: { ceu: 'ouro', m: 'feliz' } }))));
};
if (LEG) Object.assign(LEG, {
  a4taca: ['Ganhou a taça %1 sem encostar na bola. Quem viu diz que chutou o ar umas quarenta vezes.', 'Levantou a taça %1 e só então sentou.'],
  a4tec: ['Assumiu o banco %1. O banco passou a temporada vazio: ficou em pé.'],
  a4cad: ['%P tinha anotado tudo. A leitura foi até faltar luz na janela.'],
  a4feira: ['Achou numa barraca %1. Fingiu desinteresse, para o preço não subir.'],
  a4dia: ['Voltou a %1 de %2, só para ver. Estava tudo no lugar.']
});

// ---------- as manchetes dos selos ----------
const PX = S.press;
if (PX && Array.isArray(PX.HEADS)) PX.HEADS.unshift(
  [/^Técnic(a campeã|o campeão)/, c => [`Morre ${c.N}. O time entra em campo e olha para o banco`, 'O auxiliar tentou gritar no lugar. Ninguém recuou.']],
  [/^Técnic[oa] de futebol/, c => [`Morre ${c.N}, que passou a vida pedindo para fecharem o meio`, 'O meio, segundo testemunhas, continua aberto.']],
  [/mesa de truco$/, c => [`Morre ${c.N}. A mesa de truco conferiu três vezes se não era blefe`, 'A cadeira ficou virada para a parede, para ninguém ver as cartas.']],
  [/^Rosto de prateleira$/, c => [`Morre ${c.N}, mas o rosto continua no corredor quatro`, 'O mercado baixou o preço por um dia, em sinal de respeito.']],
  [/feira de usados$/, c => [`Morre ${c.N}. Feirantes fazem um minuto de preço cheio`, 'Ninguém pediu desconto até o meio-dia.']],
  [/^Criador/, c => [`Morre ${c.N}. A planta passa bem`, 'Três parentes disputam o vaso. A planta não se manifestou.']],
  [/de caderno$/, c => [`Morre ${c.N}. Está tudo anotado`, 'Um caderno verde passou de mão em mão no velório. Ninguém chegou à última página sem sentar.']],
  [/^Motorista da família$/, c => [`${c.N} pega a última estrada sem pedir informação`, 'A família foi atrás, em comboio, e errou a entrada.']]
);
AC._a4 = { selos, vozes, caixas, venci, perdi, anosTec, tacas, planta, idadeP }; // para as provas
})();
