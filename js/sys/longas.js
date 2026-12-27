/* BoboLife — carreiras longas, parte 1 (prefixo lg, estado G.lg): o ano de quem faz muita coisa vira uma história no diário;
   quem cuida da sua agenda; o caderno do que você perdeu; as carreiras que brigam pelo mesmo dia; e o que fazer com o dinheiro.
   A parte 2 (longas_fases.js) cuida das fases do artista veterano e das décadas de banco de reservas e de cabine.
   CARREGAR DEPOIS de todos os pacotes de js/sys que mexem no diário e ANTES de js/music.js.
   G.lg = { a: agenda { n, g, b nascimento, av, y0, fim }, l: caderno [[ano, tipo, pid, nome, extra, feito]], cd: ano em que o caderno chegou a você,
            d: [vezes do dia 14, última escolha], ob: { lugar: [ano, capítulo, ano do capítulo] }, so: sósia [ano, capítulo], sn: ano sem nada,
            hk: destaque do ano passado, u2: últimas molduras, hx: lugares herdados }                                                          */
'use strict';
(function () {
const B = window.B;
const SP = B.sys.special;
const LG = B.sys.longas = {};
const UI = () => B.ui;
const esc = s => B.esc(String(s ?? ''));
const R = (a, b) => B.rand(a, b), CH = p => B.chance(p), PK = a => B.pick(a);
const fp = (k, a) => B.freshPick('lg_' + k, a);
const P$ = x => B.price(x);
const g = (m, f) => B.g(m, f);
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const lista = a => (a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + (/, (que|depois|entre|na|no|com|às) | que | depois /.test(a[a.length - 2]) ? ', e ' : ' e ') + a[a.length - 1]);
const pl = (n, s, p) => `${B.num(n)} ${n === 1 ? s : p}`;
const st = (G = B.G) => (G.lg && typeof G.lg === 'object' ? G.lg : (G.lg = {}));
const livre = G => !G.prison && !B.away() && !G.dead;
Object.assign(LG, { st, lista, pl, fp });

// ======================================================================
// O QUE VOCÊ FAZ DA VIDA
// ======================================================================
const mus = G => { const m = G.career.music; return m && !m.kid ? m : null; };
const CAR = {
  fb: { n: () => g('jogador', 'jogadora'), on: G => !!G.career.fb && G.career.fb.stage === 'pro' },
  tec: { n: () => g('técnico', 'técnica'), on: G => !!(G.ft && G.ft.v2 && G.ft.v2.k === 'tec' && G.ft.v2.cid) },
  com: { n: () => 'comentarista', on: G => !!(G.ft && G.ft.v2 && G.ft.v2.k === 'com') },
  mu: { n: () => g('cantor', 'cantora'), on: G => { const m = mus(G); return !!m && (m.fans || 0) >= 3000 && G.year - (m.rel || 0) <= 2; } },
  cn: { n: () => g('ator', 'atriz'), on: G => { const a = G.career.act; return !!a && (a.lvl || 0) >= 1 && G.year - (a.last || 0) <= 1; } },
  pol: { n: G => { const p = G.career.pol, o = p && p.office && SP.office(p.office); return o ? SP.offN(o).toLowerCase() : g('político', 'política'); }, on: G => !!(G.career.pol && G.career.pol.office) },
  // h: o que enche o ano sem ser carreira de estrela. Não conta em `ativas`; vale para juntar as linhas e para aparar o ano
  cv: { h: 1, n: () => 'sambista', on: () => false, tem: G => !!(G.cv && G.cv.on) },
  ce: { h: 1, n: () => g('inventor', 'inventora'), on: () => false, tem: G => !!(G.ce && G.ce.p) },
  em: { h: 1, n: () => 'comerciante', on: () => false, tem: G => !!(G.biz && G.biz.length) },
  si: { h: 1, n: () => 'sitiante', on: () => false, tem: G => !!(G.si && G.si.tp && G.si.tp !== 'avo') },
  ob: { h: 1, n: () => 'atleta', on: () => false, tem: G => !!(G.ob && G.ob.c) }
};
const extras = LG.extras = (G = B.G) => Object.keys(CAR).filter(k => CAR[k].h && CAR[k].tem(G));
const DE = { cv: 'cv', ce: 'ce', em: 'em', si: 'si', ob: 'ob', sin: 'mu', alb: 'mu', sho: 'mu', tur: 'mu', cli: 'mu', est: 'cn', gra: 'cn', tes: 'cn', dir: 'cn', fut: 'fb', tec: 'tec', com: 'com', pol: 'pol', cam: 'pol' };
const ativas = LG.ativas = (G = B.G) => Object.keys(CAR).filter(k => { try { return CAR[k].on(G); } catch (e) { return false; } });
// anos de estrada do artista: música e cena
LG.anosMu = G => { const s = G.mu, l = (s && s.s || []).filter(x => x.l).map(x => x.l), d = (s && s.d || []).map(x => x.y); const y = Math.min(...l, ...d, 9999); return y > 9000 ? 0 : G.year - y; };
LG.anosCn = G => { const w = G.cn && G.cn.w; return w && w.length ? G.year - Math.min(...w.map(x => x[3])) : 0; };
const veterano = G => LG.anosMu(G) >= 8 || LG.anosCn(G) >= 8;

// ======================================================================
// GENTE EM VOLTA
// ======================================================================
const vivo = (G, r) => G.npcs.find(p => p.alive && p.rel === r);
const mae = G => vivo(G, 'mae') || vivo(G, 'pai');
const suaMae = p => (p.rel === 'mae' ? 'sua mãe' : 'seu pai');
const crianca = G => { const l = G.npcs.filter(p => p.alive && ['filho', 'neto', 'enteado'].includes(p.rel) && p.age >= 4 && p.age <= 11 && !p.away); return l.length ? l[0] : null; };
const NOMES_A = [['Valquíria', 'f'], ['Dalva', 'f'], ['Norma', 'f'], ['Zenaide', 'f'], ['Jandira', 'f'], ['Adalberto', 'm'], ['Evandro', 'm'], ['Osvaldo', 'm'], ['Nivaldo', 'm'], ['Odete', 'f']];
// quem cuida da sua agenda: aparece quando a segunda carreira pega, envelhece com você e nunca esquece nada
const ag = LG.agenda = (G = B.G) => { const a = G.lg && G.lg.a; return a && !a.fim ? a : null; };
const idAg = (G, a) => G.year - a.b;
const contrata = G => {
  const s = st(G); if (s.a) return null; const L = NOMES_A.filter(x => x[0] !== G.me.first && !G.npcs.some(p => p.first === x[0])), x = PK(L.length ? L : NOMES_A);
  s.a = { n: x[0], g: x[1], b: G.year - R(27, 36), y0: G.year }; return s.a;
};
const ela = a => (a.g === 'f' ? 'ela' : 'ele'), dela = a => (a.g === 'f' ? 'dela' : 'dele');

// ======================================================================
// O ANO VIRA UMA HISTÓRIA
// Quem escreve a linha avisa o que ela é: B.lgt(texto, { k, ... }) devolve o próprio texto. Quando três linhas de carreira caem no
// mesmo ano, elas viram um parágrafo só. O resultado completo continua no cartão que você já leu; marcos ('big') ficam de fora.
// ======================================================================
const NOTA = new Map();
B.lgt = (t, d) => { if (NOTA.size > 16) NOTA.clear(); NOTA.set(t, d); return t; };
// B.uiDe('si') é o B.ui de sempre, com o resultado de `act` já avisado: a linha é do sítio (r.hd: assunto; r.lg: outros dados do fato)
const UID = {};
B.uiDe = k => {
  const u = B.ui; if (!u) return u; if (UID[k] && Object.getPrototypeOf(UID[k]) === u) return UID[k];
  const diz = r => { const o = typeof r === 'string' ? { t: r } : r; if (o && typeof o.t === 'string' && !o.nolog) B.lgt(o.t, Object.assign({ k }, o.hd ? { ti: o.hd } : {}, o.lg)); return r; };
  const w = UID[k] = Object.create(u); w.act = fn => u.act(() => { const r = fn(); return r && r.then ? r.then(diz) : diz(r); }); return w;
};
const bloco = G => { const b = G.log[G.log.length - 1]; return b && b.age === G.me.age ? b : null; };
const LEAO = /^🦁 O Leão levou (.+?) de imposto/;
const log0 = B.log;
const redesenha = () => { if (B.diario && B.diario.noAno()) return; const L = typeof document !== 'undefined' && document.getElementById && document.getElementById('log'); if (L) L._len = -1; };
const doAno = LG.doAno = k => { const b = bloco(B.G); return (b && b.items.find(i => i.an && i.an[0] === k)) || null; };
// o que se repete no mesmo ano (treino, festinha) ocupa uma linha só: { ano: chave, d: dados, jun: (velhos, novos) => [texto, dados] }. O cartão já mostrou cada um
const umaPorAno = (r0, t, d0) => {
  NOTA.delete(t); const v = doAno(d0.ano);
  if (v) { const n = d0.jun ? d0.jun(v.an[1], d0.d) : [t, d0.d]; v.t = n[0]; v.an[1] = n[1]; redesenha(); return; }
  const r = r0(), b1 = bloco(B.G), it = b1 && b1.items.slice().reverse().find(i => i.t === t); if (it) it.an = [d0.ano, d0.d || 0]; return r;
};
B.log = function (t, c) {
  const G = B.G, d0 = typeof t === 'string' && G && !G.dead ? NOTA.get(t) || (LEAO.test(t) ? { k: 'leao', v: LEAO.exec(t)[1] } : null) : null;
  if (d0 && d0.ano) return umaPorAno(() => log0.apply(this, arguments), t, d0);
  // cena de gabinete: o cartão já contou. No diário fica uma por ano para quem tem outras vidas, três para quem só governa
  if (d0 && d0.k === 'gab') { NOTA.delete(t); const b = bloco(G); if (b && b.items.filter(i => i.gb).length >= (cheia(G) ? 1 : 3)) return; const r = log0.apply(this, arguments); const it = b && b.items.find(i => i.t === t); if (it) it.gb = 1; return r; }
  const r = log0.apply(this, arguments);
  if (d0) try {
    NOTA.delete(t); const b = bloco(G); if (!b) return r;
    for (let i = b.items.length - 1; i >= 0; i--) if (b.items[i].t === t) { if (d0.ti && !b.items[i].h && !t.includes(d0.ti)) b.items[i].h = d0.ti; b.items[i].f = [Object.assign({}, d0, { o: t }, /good/.test(c || '') ? { c: 1 } : /bad/.test(c || '') ? { c: -1 } : {}, /big/.test(c || '') && !d0.ab ? { x: 1 } : {})]; break; }
    if (!(B.diario && B.diario.noAno())) { funde(G); redesenha(); }
  } catch (e) { console.error('longas diário', e); }
  return r;
};

// ---------- cada fato em poucas palavras ("você ...") ----------
const q = t => `“${t}”`;
// uma variação por ano, a que faz mais tempo que não sai (S guarda a escolha, porque o parágrafo é refeito a cada linha nova)
const uma = (S, k, L) => { S.cl = S.cl || {}; if (S.cl[k] == null) S.cl[k] = B.fresco ? B.fresco('lg_c' + k, L.map((_, i) => i)) : R(0, L.length - 1); return L[S.cl[k]] || L[0]; };
const CLA = {
  cam: () => 'ajudou no partido',
  sin: fs => { const h = fs.filter(f => f.h), n = fs.filter(f => !f.h), z = n.filter(f => f.z), o = n.filter(f => !f.z), out = []; if (h.length) out.push(`pôs ${lista(h.map(f => q(f.n)))} na boca do povo`); if (o.length) out.push(`lançou ${lista(o.map(f => q(f.n) + (f.cl ? ', com clipe' : '')))}`); if (z.length) out.push(`lançou ${q(z[0].n)}, que passou voando`); return out.join(', '); },
  alb: fs => `gravou o disco ${q(fs[0].n)}`,
  sho: fs => `cantou ${lista(fs.map(f => (f.p && fs.length < 2 ? `para ${B.num(f.p)} pessoas ${f.l}` : f.l)))}`,
  tur: fs => `rodou ${fs[0].n} cidades em turnê`,
  cli: fs => (fs[0].n ? `fez o clipe de ${q(fs[0].n)}` : 'fez um clipe'),
  est: fs => `viu ${q(fs[0].n)} estrear (${fs[0].p})`,
  gra: fs => { const c = fs.filter(f => f.e === 'c'), o = fs.filter(f => f.e !== 'c'), VB = { t: 'ensaiou', d: 'dublou' }; const a = o.map((f, i) => `${i && (VB[f.e] || 'gravou') === (VB[o[i - 1].e] || 'gravou') ? '' : (VB[f.e] || 'gravou') + ' '}${q(f.n)}${o.length < 2 && f.pp ? ` no papel ${f.pp}` : ''}`); if (c.length) a.push('fez um comercial'); return lista(a); },
  dir: fs => `dirigiu ${q(fs[0].n)}`,
  tes: fs => `perdeu o papel em ${q(fs[0].n)}`,
  fut: fs => `fez ${fs[0].n} pelo ${fs[0].q}`,
  tec: fs => `treinou o ${fs[0].q}`,
  com: () => 'comentou o campeonato inteiro',
  pol: fs => { const t = fs.filter(f => f.n).map(f => q(f.n)); return t.length ? `resolveu ${lista(t.slice(0, 2))} no gabinete` : 'despachou no gabinete'; },
  cv: (fs, S) => { const f = fs.find(z => z.p); if (f && (f.su || f.p === 1)) return f.su ? `${f.su > 0 ? 'voltou para o grupo de cima' : 'caiu para o grupo de baixo'} ${String(f.q).replace(/^pel/, 'com ')}` : `ganhou o Carnaval ${f.q}`; return f ? `${uma(S, 'cv', ['ficou', 'terminou o Carnaval', 'saiu da avenida'])} em ${f.p}º lugar ${f.q}` : uma(S, 'cv2', ['não faltou a um ensaio da escola', 'saiu da quadra com o sol nascendo', 'aprendeu o samba do ano em dois ônibus']); },
  ce: (fs, S) => { const G = B.G, C = B.sys.ciencia, p = G.ce && G.ce.p, n = p && C && (p.t !== 's' || p.f === 2) ? C.nomeA(p) : ''; return n ? uma(S, 'ce', [`varou noites com ${n}`, `trocou uma peça d${n} onze vezes`, `tentou explicar ${n} para as visitas`, `sonhou com ${n} e anotou no escuro`, `levou um choque d${n} e anotou a voltagem`, `escondeu ${n} embaixo de um lençol quando chegou gente`, `desenhou ${n} num guardanapo`, `pediu desculpa aos vizinhos por causa d${n}`]) : uma(S, 'ce2', ['ficou no laboratório até apagarem a luz', 'encheu mais um caderno de contas', 'apagou um quadro que não era para apagar', 'mediu a mesma coisa quarenta vezes']); },
  em: (fs, S) => { const b = (B.G.biz || [])[0], n = b ? b.name : 'a loja'; return uma(S, 'em', [`abriu ${n} todo santo dia`, `fechou ${n} só no domingo, e meio período`, 'conferiu o caixa antes de dormir, todas as noites', 'brigou com a maquininha e fez as pazes', 'decorou o pedido de quarenta fregueses', 'trocou a lâmpada do letreiro duas vezes', 'vendeu fiado para quem não devia', 'contou o estoque num feriado', 'almoçou em pé, atrás do balcão', 'pintou o letreiro no domingo e se pintou junto', 'atendeu o mesmo indeciso onze vezes']); },
  si: (fs, S) => { const X = B.G.si, n = X && X.nm, o = n && B.sys.sitioTxt ? B.sys.sitioTxt.o(n) : 'o'; return n ? uma(S, 'si', [`voltou d${o} ${n} com barro até o joelho`, `capinou ${o} ${n}, e a capina não durou`, `dormiu na rede d${o} ${n}`, 'consertou a mesma cerca de sempre', 'encheu o porta-malas de chuchu', 'aprendeu a prever chuva, com metade dos acertos', `levou visita para ${o} ${n} e ninguém trouxe bota`, 'discutiu com um bicho e perdeu', 'plantou mais do que ia conseguir comer']) : 'mexeu na terra'; },
  ob: (fs, S) => { const c = B.G.ob && B.G.ob.c, e = c && B.obD && B.obD.ESP[c.m], z = fs.find(f => f.cm); return z && e ? `foi ${g('campeão', 'campeã')} ${e.e}` : uma(S, 'ob', ['treinou às cinco da manhã, até com chuva', 'dormiu às nove em pleno sábado, por causa do treino', 'levou marmita pesada na balança para uma festa', 'pôs gelo no joelho durante três novelas', 'recusou bolo em onze aniversários', 'lavou a roupa de treino e a máquina pediu demissão', 'cronometrou a ida à padaria']); }
};
const ORDEM = ['fut', 'tec', 'gra', 'tur', 'sho', 'alb', 'sin', 'pol', 'dir', 'com', 'est', 'cli', 'ob', 'cv', 'em', 'ce', 'si', 'tes', 'cam'];
// o fato que merece a frase inteira
const limpa = t => t.replace(/ ?(Cachê: |Rendeu |Saiu )R\$ ?[\d.,]+( ?(mil|mi|bi|tri))?( do seu bolso)?\./g, '').replace(/ ?\+[\d.,]+ ?(mil|mi)? ?(fãs|fã)( e R\$ ?[\d.,]+( ?(mil|mi|bi|tri))? no bolso)?[.!]/g, '').replace(/ ?R\$ ?[\d.,]+( ?(mil|mi|bi|tri))? no bolso\./g, '').replace(/ {2,}/g, ' ').trim();
const PESO = { cv: 45, ob: 42, em: 40, ce: 33, si: 31, fut: 62, est: 60, sho: 50, pol: 58, tec: 56, com: 48, sin: 38, alb: 52, tur: 47, gra: 44, dir: 46, cli: 34, tes: 40, cam: 18 };
const nota = (f, hk) => (PESO[f.k] || 0) + (f.h ? 34 : 0) + (f.c ? 7 : 0) + (f.k === hk ? -26 : 0) + ((f.o || '').length % 17) + ((f.o || '').length > 260 ? -20 : 0);

// ---------- molduras: x = { A agenda, c: ["gravou ..."], n quantos, G, P par, K criança, M mãe ou pai, cs carreiras } ----------
const voce = (x, m = 3) => { const a = x.c.slice(0, m); return a.some(t => / e |, /.test(t)) && a.length > 1 ? `${a.slice(0, -1).join(', ')}, e ${a[a.length - 1]}` : lista(a); };
const MISTO = {
  fb: ['No set, você pediu impedimento.', 'No palco, bateu o escanteio com a mão no ouvido.', 'No restaurante, pediu substituição do garçom.'],
  mu: ['No estádio, pediu para a torcida cantar mais baixo.', 'Na coletiva, passou o som antes de responder.', 'Em casa, agradeceu a presença de todos no jantar.'],
  cn: ['No vestiário, pediu para repetir a cena do banho.', 'Em casa, chorou no banho e perguntou se tinha valido.', 'No dentista, perguntou qual era a motivação do dente.'],
  pol: ['No camarim, prometeu asfalto.', 'No aniversário do vizinho, cortou a fita do bolo.', 'No elevador, pediu um aparte.'],
  tec: ['Em casa, mandou o cachorro abrir pela esquerda.', 'No supermercado, tirou um senhor da fila aos quarenta minutos.', 'No batizado, pediu dois minutos de acréscimo.'],
  com: ['No almoço, narrou a travessa.', 'No velório de um conhecido, chamou os melhores momentos.', 'No elevador, disse “voltamos já” e saiu.'],
  cv: ['Na fila do banco, evoluiu sem deixar buraco.', 'No casamento de um primo, puxou o samba antes da noiva.', 'No supermercado, deu nota dez para a harmonia do açougue.'],
  ce: ['No churrasco, melhorou o abanador e apagou o fogo.', 'Na festa, desmontou o liquidificador para ver.', 'No dentista, sugeriu uma alteração na broca.'],
  em: ['No jantar em família, perguntou se era débito ou crédito.', 'Na casa dos outros, virou a plaquinha para “fechado” antes de sair.', 'No hospital, elogiou o movimento.'],
  si: ['Na reunião, olhou pela janela e avisou que ia chover.', 'No elevador, segurou a porta como quem segura porteira.', 'No restaurante, perguntou de quem era a galinha.'],
  ob: ['No aeroporto, fez a fila inteira alongar.', 'No aniversário, pesou o bolo.', 'Na escada rolante, ultrapassou pela esquerda e baixou o próprio tempo.']
};
const PRE = { fb: ['cn', 'mu'], mu: ['fb'], cn: ['fb'] }; // a primeira frase de cada um depende do outro ofício
const misto = (k, cs) => fp('mis' + k, MISTO[k].filter((t, i) => !(PRE[k] && PRE[k][i]) || cs.includes(PRE[k][i])));
const OBJ = { fb: 'uma chuteira', mu: 'um microfone embrulhado em meia', cn: x => { const f = x.F.find(z => z.k === 'gra' && z.pp); return f ? `o figurino ${f.pp}` : 'um bigode falso com etiqueta'; }, pol: 'onze santinhos', tec: 'um apito', com: 'um fone de ouvido do tamanho de um melão', cv: 'um esplendor de penas', ce: 'um aparelho que apitava', em: 'um rolo de etiquetas de preço', si: 'uma muda de couve, viva', ob: 'uma toalha de treino, em estado grave' };
const MOLD = [
  ['sem', x => x.c.length >= 3, x => `Segunda você ${x.c[0]}. Terça, ${x.c[1]}. Quarta, ${x.c[2]}. Quinta não existiu.`],
  ['imp', x => !!x.A, x => `${x.A.n} resumiu o ano para um jornalista num fôlego só: você ${voce(x)}. Perguntaram quando você dorme. ${cap(ela(x.A))} elogiou a pergunta.`],
  ['mae', x => !!x.M, x => `${cap(suaMae(x.M))} tentou explicar à vizinha o que você faz da vida: ${voce(x)}. A vizinha entendeu que você está sem emprego fixo.`],
  ['for', x => x.cs.length >= 2, x => `No formulário do dentista, em “profissão”, você escreveu ${lista(x.cs.map(k => CAR[k].n(x.G)))}. Sobrou espaço e você completou: “com sono”. Foi o ano em que você ${voce(x, 2)}.`],
  ['hot', x => x.c.length >= 2, x => `Em dezembro acharam três cartões de hotel no seu paletó: um de quando você ${x.c[0]}, um de quando ${x.c[1]} e um que ninguém explica.`],
  ['mot', () => true, x => `Seu motorista leu ${R(9, 14)} livros este ano, todos com o carro ligado, enquanto você ${voce(x)}. Ele recomenda o quarto.`],
  ['mis', x => x.cs.length >= 2, x => `${(x.S.mi = x.S.mi || B.shuffle(x.cs.slice()).slice(0, 2).map(k => misto(k, x.cs)).join(' '))} Fora isso, você ${voce(x)}.`],
  ['ele', x => x.cs.includes('fb') && x.cs.length >= 2, x => `Num mesmo elevador, um senhor te conhecia do gol, a filha dele te conhecia ${x.cs.includes('mu') ? 'do refrão' : 'da televisão'} e a neta achou que você consertava o elevador. Você ${voce(x)}. O elevador também parou.`],
  ['mal', x => x.cs.length >= 2, x => `Na alfândega, abriram a sua mala: ${lista(x.cs.slice(0, 3).map(k => (typeof OBJ[k] === 'function' ? OBJ[k](x) : OBJ[k])))}. O fiscal perguntou a sua profissão e a fila atrás sentou. Você ${voce(x, 2)}.`],
  ['par', x => !!x.P, x => `${x.P.first} pôs uma foto sua na geladeira, para não estranhar quando você chega. Embaixo, a lista das faltas justificadas: ${voce(x)}.`],
  ['cri', x => !!x.K, x => `Na escola, ${x.K.first} desenhou a família. Você está no desenho, dentro da televisão. Naquele mês, você ${voce(x, 2)}.`],
  ['ass', () => true, x => `Você deu tanto autógrafo que assinou um boleto e o banco mandou emoldurar. Entre uma caneta e outra, ${voce(x)}.`],
  ['cam', () => true, x => `Você dormiu em ${R(140, 220)} camas diferentes e sonhou com uma só, a sua. Acordado, ${voce(x)}.`.replace('Acordado', 'Acordad' + B.o())],
  ['por', () => true, x => `O porteiro do seu prédio pediu documento. É novo, só tem ${R(3, 6)} anos de casa. Nesse meio-tempo você ${voce(x)}.`],
  ['enc', () => true, x => `A sua página na enciclopédia ganhou um aviso: “este artigo está comprido demais”. Só este ano entrou que você ${voce(x)}.`],
  ['tax', () => true, x => `Um taxista contou a sua vida para você, sem te reconhecer. Disse que você ${voce(x)}. Errou só a altura.`],
  ['reu', x => x.c.length >= 2, x => `Você passou a virada do ano num avião, duas vezes, por causa do fuso. Entre uma e outra, ${voce(x)}.`],
  ['alm', x => !!x.A, x => `${x.A.n} escreveu “almoço” na sua agenda, à caneta, no dia 9 de agosto. Foi o único compromisso cancelado: você ${voce(x)}.`],
  ['hor', () => true, x => `Um estagiário somou as horas do seu ano e achou ${R(29, 34)} meses. Refez a conta e deu a mesma coisa: você ${voce(x)}.`],
  ['via', x => !!x.A, x => `“Dá tempo”, disse ${x.A.n}, que é o jeito ${dela(x.A)} de dar bom-dia. Deu: você ${voce(x)}.`],
  ['sup', () => true, x => `No mercado, uma mulher te encarou por dois corredores e disse que você devia tentar a televisão, que levava jeito. Era o ano em que você ${voce(x, 2)}.`],
  ['cha', x => x.c.length >= 3, x => `Você perdeu a chave de casa em fevereiro e só percebeu em novembro. No intervalo, ${voce(x)}.`],
  ['rev', x => !!x.A, x => `Uma revista pediu a ${x.A.n} um dia normal seu. ${cap(ela(x.A))} mandou o de uma prima. No seu, antes do jantar, você ${voce(x, 2)}.`]
];
// quem faz muita coisa sem ser famoso: samba, laboratório, loja, sítio, treino
const MOLC = [
  ['csem', x => x.c.length >= 3, x => `Segunda você ${x.c[0]}. Terça, ${x.c[1]}. Quarta, ${x.c[2]}. Quinta não existiu.`],
  ['cmae', x => !!x.M, x => `${cap(suaMae(x.M))} tentou explicar à vizinha o que você faz da vida: ${voce(x)}. A vizinha perguntou se você já pensou em descansar.`],
  ['cfor', x => x.cs.length >= 2, x => `No cadastro da farmácia, em “profissão”, você escreveu ${lista(x.cs.map(k => CAR[k].n(x.G)))}. O sistema aceitou só a primeira. Foi o ano em que você ${voce(x, 2)}.`],
  ['cmis', x => x.cs.length >= 2, x => `${(x.S.mi = x.S.mi || B.shuffle(x.cs.slice()).slice(0, 2).map(k => misto(k, x.cs)).join(' '))} Fora isso, você ${voce(x)}.`],
  ['cpor', x => x.cs.length >= 2, x => `Um guarda pediu para abrir o seu porta-malas: ${lista(x.cs.slice(0, 3).map(k => (typeof OBJ[k] === 'function' ? OBJ[k](x) : OBJ[k])))}. Ele fechou devagar e desejou boa viagem. No ano, você ${voce(x, 2)}.`],
  ['cpar', x => !!x.P, x => `${x.P.first} deixou um bilhete na geladeira: “jantar às oito, se você existir”. Naquele ano, você ${voce(x)}.`],
  ['ccri', x => !!x.K, x => `Na escola, ${x.K.first} desenhou a família e pôs você saindo pela porta. A professora elogiou o movimento. No ano, você ${voce(x)}.`],
  ['ccal', () => true, x => `O calendário da cozinha acabou em agosto, de tanto rabisco. No ano, você ${voce(x)}.`],
  ['cmed', () => true, x => `O médico perguntou se você descansa. Você contou que ${voce(x)}. Ele escreveu “não”.`],
  ['cviz', () => true, x => `A vizinha da frente acha que na sua casa moram três pessoas. Faz sentido: você ${voce(x)}.`],
  ['cage', () => true, x => `Você comprou uma agenda em janeiro e outra em março. Entre as duas, ${voce(x)}.`],
  ['cama', () => true, x => `Toda noite você dizia que no dia seguinte ia dormir cedo. Enquanto não dormia, ${voce(x)}.`],
  ['cgru', () => true, x => `O grupo da família parou de perguntar onde você está e passou a apostar. Neste ano, você ${voce(x)}.`],
  ['cdoc', () => true, x => `Na foto do documento novo, você saiu com cara de quem tinha outro compromisso. Tinha: naquele ano, você ${voce(x)}.`],
  ['ccha', x => x.c.length >= 2, x => `Você perdeu a chave de casa em fevereiro e só percebeu em abril. No intervalo, ${voce(x)}.`]
];
// quem tem uma carreira só, mas comprida: a moldura muda com a fase
const SECO = [x => `No mesmo ano, você ${voce(x)}.`, x => `Você também ${voce(x)}.`, x => `Entre uma coisa e outra, você ${voce(x)}.`, x => `De resto, você ${voce(x)}.`];
const MOLM = {
  est: [x => `O motorista do ônibus da banda já te chama de “a entrega”. Este ano, você ${voce(x)}.`, x => `Você decorou o cardápio de onze postos de estrada. Entre um e outro, ${voce(x)}.`, x => `Um hotel te deu o mesmo quarto do ano passado, e a sua meia ainda estava lá. No ano, você ${voce(x)}.`, x => `Seu contador pediu nota fiscal de três guitarras e um bode. O bode era do clipe. No ano, você ${voce(x)}.`, x => `Ano de estrada: você ${voce(x)}. A sua escova de dentes conhece mais cidades do que o carteiro.`, x => `Um fã te mandou uma planilha do seu ano, com uma coluna chamada “camisa repetida”. Segundo ela, você ${voce(x)}.`, x => `A vizinha só soube que você viajou porque os panfletos se juntaram na sua porta. Você ${voce(x)}.`, x => `Você ${voce(x)}. Dormiu quando o ônibus deixou.`, x => `Você ${voce(x)}, nessa ordem, e só descobriu a ordem vendo as fotos.`, x => `O ano coube num guardanapo de camarim. Está escrito que você ${voce(x)}, e que falta comprar pilha.`, x => `Você ${voce(x)}. Em três cidades, o cartaz errou a data. Em uma, acertou e ninguém acreditou.`, x => `Seu baterista casou, separou e casou de novo entre dois shows. No ano, você ${voce(x)}.`, x => `O carregador de som pediu aumento em forma de música. Ficou boa. No ano, você ${voce(x)}.`],
  que: [x => `Os lugares encolheram um pouco. Você ${voce(x)}. A fruta do camarim agora é uma só, e é banana.`, x => `Você ${voce(x)}. A rádio agradeceu o envio e tocou a mais antiga.`, x => `Seu cartaz saiu da frente do teatro e foi para o lado, perto do gás. Você ${voce(x)} com o mesmo cuidado.`, x => `Numa entrevista, perguntaram o que você anda fazendo. Você ${voce(x)}. Perguntaram de novo.`, x => `Da ponta do palco dava para contar a plateia. Você contou. No ano todo, ${voce(x)}.`, x => `O contratante pediu para você entrar mais cedo, por causa do ônibus das dez. Você ${voce(x)}, e ninguém perdeu o ônibus.`],
  vol: [x => `Voltaram a pedir foto no mercado, e agora quem segura o celular é a avó. Você ${voce(x)}.`, x => `Gente que nasceu depois do seu primeiro disco cantou tudo. Você ${voce(x)}.`, x => `Quem não atendia passou a ligar no domingo. Você deixou tocar. Você também ${voce(x)}.`, x => `Fizeram fila de novo. Você passou de carro para ver a fila e deu a volta no quarteirão. No ano, ${voce(x)}.`, x => `Uma loja relançou a sua camiseta de turnê antiga como novidade, e você comprou uma. No ano, ${voce(x)}.`],
  len: [x => `Você ${voce(x)}, sem pressa nenhuma. Nos hotéis, pedem autógrafo e perguntam se quer mais um travesseiro.`, x => `Um rapaz fez um trabalho de faculdade sobre os seus primeiros anos e descobriu que você estava viv${B.o()}. Te chamou para a banca. No mesmo ano, você ${voce(x)}.`, x => `Metade da plateia trouxe os netos. A outra metade trouxe os avós. Nesse ano, você ${voce(x)}.`, x => `O médico liberou, com uma condição. A condição viaja no ônibus, com uma maleta, e já sabe as letras. Você ${voce(x)}.`, x => `O técnico de som é filho do técnico de som. O defeito no retorno é o mesmo. No ano, você ${voce(x)}.`, x => `Um menino perguntou se você conheceu o disco de vinil pessoalmente. No ano, você ${voce(x)}.`, x => `Você ${voce(x)}. O bis agora vem antes, para todo mundo pegar o metrô.`, x => `Seu microfone antigo foi para um museu. O novo tem botão demais. No ano, você ${voce(x)}.`, x => `Você ${voce(x)}. Na saída, um homem de terno te agradeceu por um verão de quarenta anos atrás.`, x => `Já deram o seu nome a um prêmio, a uma rua e a um pastel. O pastel é de queijo. No ano, você ${voce(x)}.`, x => `Um neto de fã pediu para você autografar uma vitrola. Ela não funciona, e agora não pode ser consertada. No ano, você ${voce(x)}.`, x => `Você ${voce(x)}. Na coletiva, a pergunta mais nova foi feita por um rapaz que nasceu depois do seu quinto disco.`, x => `Acharam na internet um show seu gravado em fita, com alguém tossindo do começo ao fim. A pessoa que tossia escreveu. No ano, você ${voce(x)}.`, x => `O hotel ainda guarda o seu travesseiro de outra turnê, com etiqueta. Você ${voce(x)}, e dormiu bem.`, x => `Puseram uma cadeira no palco, “só por garantia”. Ela viajou de graça. Você ${voce(x)}, em pé.`]
};
const MOLA = {
  est: [x => `Você ${voce(x)}. No meio, teve um café da manhã em que respondeu à sua família com a fala de outra pessoa.`, x => `A maquiadora sabe a sua idade, o seu signo e o que você andou chorando. No ano, você ${voce(x)}.`, x => `Você ${voce(x)}. Um garçom te chamou pelo nome da personagem e você atendeu.`, x => `Seu cabelo mudou de cor quatro vezes por contrato, e o porteiro pediu documento em todas. No ano, você ${voce(x)}.`, x => `Você decorou ${R(600, 900)} páginas e esqueceu o aniversário de duas pessoas. Foi assim: ${voce(x)}.`, x => `Você ${voce(x)}. O figurino de um set ainda estava em você na festa de outro.`, x => `Mataram a sua personagem numa terça. Na quarta, a padaria deu os pêsames. No ano, você ${voce(x)}.`, x => `Você ${voce(x)}. Aprendeu a chorar pelo olho esquerdo, que é o da câmera.`, x => `Entre um “ação” e um “corta”, você ${voce(x)}. O resto do ano foi esperar a luz.`, x => `Você aprendeu a dormir sentad${B.o()}, com maquiagem e sem amassar. No ano, ${voce(x)}.`, x => `O bolo da cena era de isopor, e você mordeu duas vezes. No ano, você ${voce(x)}.`, x => `Um vizinho te pediu desculpa pelo que fizeram com a sua personagem. Neste ano, você ${voce(x)}.`, x => `Choveu na cena de sol e fez sol na cena de chuva. Mesmo assim, você ${voce(x)}.`, x => `Você passou onze horas numa fila de mentira. Foi a mais organizada da sua vida. No ano, você ${voce(x)}.`],
  mei: [x => `Os roteiros agora chegam com a palavra “mãe” na primeira página. Você ${voce(x)}.`.replace('“mãe”', g('“pai”', '“mãe”')), x => `Você ${voce(x)}. No set, a equipe mais nova pergunta como era antes, e você inventa um pouco.`, x => `O galã do momento pediu conselho. Você disse para ele guardar dinheiro e protetor solar. No ano, ${voce(x)}.`, x => `Você ${voce(x)}. Trouxeram uma cadeira com o seu nome, e o nome está certo.`, x => `Você já trabalhou com três gerações da mesma família de eletricistas. Este ano, com o mais novo, ${voce(x)}.`, x => `A novela das nove, a das sete e a reprise da tarde tinham você ao mesmo tempo. Ninguém achou estranho. No ano, ${voce(x)}.`, x => `Você ${voce(x)}. Um motorista te contou o final de um filme seu, errado, e o dele era melhor.`, x => `Uma escola de teatro deu o seu nome à sala. É a sala do extintor, mas é grande. No ano, você ${voce(x)}.`, x => `Você ${voce(x)}. A dublê ficou com as escadas; você ficou com as cadeiras.`.replace('A dublê', g('O dublê', 'A dublê')), x => `Pediram a sua autorização para um boneco de cera. Ficou parecido com o seu cunhado. No ano, você ${voce(x)}.`, x => `No camarim novo, o espelho tem ${R(20, 40)} lâmpadas. Você desliga metade. Este ano, ${voce(x)}.`],
  len: [x => `Você ${voce(x)}. Quando entra no estúdio, alguém levanta. Você finge que não viu e adora.`, x => `Pediram para você fazer “menos”. Você fez menos, e virou aula. No ano, ${voce(x)}.`, x => `Você ${voce(x)}. O ponto eletrônico falhou e o silêncio saiu tão bom que ficou.`, x => `A figurinista ajusta a roupa em você e conta da avó dela, que ajustava a roupa em você. Este ano, você ${voce(x)}.`, x => `Você ${voce(x)}. No intervalo, a equipe faz silêncio para o seu cochilo, com placa.`, x => `Um diretor de vinte e seis anos te explicou quem era a sua personagem. Você já tinha feito três dela. No ano, ${voce(x)}.`, x => `Você ${voce(x)}. O contrato agora tem uma cláusula de poltrona e outra de sopa.`, x => `Fizeram uma mostra com os seus filmes. Você foi a todas as sessões e aplaudiu uma. No ano, ${voce(x)}.`, x => `Uma moça chorou ao te ver no aeroporto. Era fã da avó dela, que era sua fã. No ano, você ${voce(x)}.`]
};
const faseA = G => { const i = G.me.age; return i >= 63 ? 'len' : i >= 45 ? 'mei' : 'est'; };
// o Leão aparece todo ano, então ele também precisa mudar de assunto
const FIM_L = (v, l) => fpa('fl', [`Entraram ${v}. O Leão ficou com ${l} e mandou lembranças.`, `A conta fechou em ${v}. O Leão levou ${l} e deixou um bilhete: “continue assim”.`, `No extrato: ${v} de um lado, ${l} do Leão do outro.`, `${v} para você, ${l} para o Leão.`, `Entraram ${v}, saíram ${l} para o Leão.`, `Dos ${v}, o Leão comeu ${l} e pediu para embrulhar o osso.`, `Foram ${v}. O Leão veio buscar ${l} em pessoa e aceitou um café.`, `Rendeu ${v}. O Leão levou ${l}, e o contador saiu da sala para respirar.`, `${v} no ano, ${l} de imposto. O Leão já tem o seu ramal decorado.`, `Entraram ${v}. Os ${l} do Leão saíram pela mesma porta, sem se despedir.`, `Sobre ${v}, o Leão pediu ${l}. Você pagou em dia, e ele estranhou.`, `Deu ${v}. O Leão ficou com ${l}, que é mais ou menos uma ponte.`]);
// o parágrafo pode ser refeito três vezes no ano: a frase do dinheiro é sorteada uma vez só (S.fi) e não gasta as outras
let anoS = null;
const fpa = (k, a) => {
  const m = anoS && (anoS.fi || (anoS.fi = {})); if (m && a[m[k]]) return a[m[k]];
  const i = fp(k, a.map((_, j) => j)); if (m) m[k] = i; return a[i];
};
const FIM_V = [
  (v, l, A) => (l ? FIM_L(v, l) : `Tudo somado, ${v}.`),
  (v, l, A) => (l ? FIM_L(v, l) : fpa('fv', [`${v} no ano. Você soube pelo jornal.`, vivo(B.G, 'mae') ? `Deu ${v}. Sua mãe ainda guarda sachê de ketchup, e você também.` : `Deu ${v}, e você ainda guarda sachê de ketchup na gaveta.`, `${v} no ano. O contador mandou um cartão de aniversário para o seu dinheiro.`, `Rendeu ${v}, e você continua escolhendo a fila do caixa pelo tamanho.`, `No fim, ${v}. Você conferiu o troco do pão mesmo assim.`, `${v}. O extrato veio em dois envelopes.`])),
  (v, l, A) => (A && l ? fpa('fag', [`${A.n} leu o total em voz alta: ${v}. Leu também a parte do Leão, ${l}, mais baixo.`, `${A.n} pôs dois papéis na mesa: ${v} e, virado para baixo, ${l} do Leão.`, `${A.n} atendeu o Leão, negociou e passou o recado: dos ${v}, ele levou ${l}.`, `${A.n} escreveu ${v} a caneta e ${l} do Leão a lápis, por esperança.`]) : A ? fpa('fa', [`${A.n} leu o total em voz alta: ${v}. Você pediu para passarem o sal.`, `${A.n} escreveu ${v} num papel, dobrou e empurrou pela mesa, como nos filmes.`, `Perguntaram quanto deu. ${A.n} disse “deu”. Foram ${v}.`, `${A.n} arredondou para baixo, por pudor: ${v}.`, `${A.n} mandou o total por mensagem, ${v}, e apagou em seguida, por segurança.`, `Deu ${v}. ${A.n} conferiu na calculadora, no caderno e nos dedos.`, `${A.n} fechou o caderno do ano: ${v}. Depois abriu de novo, só para olhar.`, `Foram ${v}. ${A.n} deu a notícia no elevador, e o elevador inteiro ficou sabendo.`]) : l ? FIM_L(v, l) : `No fim das contas, ${v}.`),
  (v, l, A) => (l ? FIM_L(v, l) : fpa('fc', [`A conta fechou em ${v}, e o gerente do banco agora liga só para dar bom-dia.`, `A conta fechou em ${v}. O gerente do banco pôs o nome do cachorro em sua homenagem.`, `Foram ${v}. A porta giratória do banco parou de apitar quando você passa.`, `Tudo somado, ${v}, fora uma cesta de queijos sem cartão.`, `Entraram ${v}. O caixa eletrônico perguntou se era você mesmo.`, `${v} no ano. No banco já sabem como você gosta do café.`, `Fechou em ${v}. A senha da conta continua sendo a mesma do seu primeiro armário.`, `Somando tudo, ${v}. Você ainda junta moeda num pote, por hábito.`])),
  (v, l, A) => (l ? FIM_L(v, l) : `Rendeu ${v}.`)
];
const semente = G => (G.year * 7919 + (G.me.first || '').length * 104729 + (G.birthYear || 0) * 31) >>> 0;
const escolheMold = (G, x) => {
  const s = st(G), u = s.u2 || [], solo = x.cs.length === 1 && !x.multi;
  if (solo && x.cs[0] === 'mu') { // ano de arena cheia não é ano de “os lugares encolheram”
    const cheio = x.c.some(t => { const m = /([\d.]+)( mil)? pessoas/.exec(t); return m && (+m[1].replace(/\./g, '')) * (m[2] ? 1000 : 1) >= 12000; }); let fz = LG.faseM(G); if (fz === 'que' && cheio) fz = G.me.age >= 58 ? 'len' : 'est';
    return 'M' + fz + ':' + B.fresco('lg_mm' + fz, MOLM[fz].map((_, i) => i));
  }
  if (solo && x.cs[0] === 'cn') return 'A' + faseA(G) + ':' + B.fresco('lg_ma' + faseA(G), MOLA[faseA(G)].map((_, i) => i));
  const serve = m => { try { return m[1](x); } catch (e) { return false; } }, L0 = (x.comum ? MOLC : MOLD).filter(serve), L1 = L0.filter(m => !u.includes(m[0])), L = L1.length ? L1 : L0.length ? L0 : [MOLD[0]], id = (B.fresco ? B.fresco('lg_md', L.map(m => m[0])) : PK(L)[0]);
  s.u2 = u.concat([id]).slice(-13); return id;
};
LG.faseM = LG.faseM || (G => (LG.anosMu(G) >= 28 || G.me.age >= 62 ? 'len' : 'est'));
const tiraMold = (id, x) => { const m = /^([MA])(\w+):(\d+)$/.exec(id); if (m) return ((m[1] === 'M' ? MOLM : MOLA)[m[2]] || MOLM.est)[+m[3]] || MOLM.est[0]; const f = MOLD.concat(MOLC).find(z => z[0] === id); return f && f[1](x) ? f[2] : null; };

// monta (ou refaz) o parágrafo do ano
const funde = LG.funde = G => {
  const b = bloco(G); if (!b || G.dead || b.age < 10 || !B.enxuto()) return;
  const its = b.items, velho = its.find(i => i.lg), F = [], soltos = its.filter(i => i.f && !i.lg && !i.f[0].x);
  if (velho) F.push(...velho.f); soltos.forEach(i => F.push(...i.f));
  const N = F.filter(f => PESO[f.k]), cs = [...new Set(N.map(f => DE[f.k]).filter(Boolean))].sort((a, z) => Object.keys(CAR).indexOf(a) - Object.keys(CAR).indexOf(z)), at = ativas(G), csE = cs.filter(k => !CAR[k].h), nE = N.filter(f => !(CAR[DE[f.k]] || {}).h).length, multi = at.length >= 2 || csE.length >= 2;
  // linhas de carreira juntam como sempre; samba, laboratório, loja, sítio e treino só entram quando o ano já tem três
  if (!N.length || (!velho && !(N.length >= 3 && nE < N.length) && !(nE >= 2 && (multi || veterano(G) || nE >= 4)))) return;
  if (!velho && !soltos.length) return;
  const s = st(G); let novoA = null;
  if (!s.a && multi && N.length >= 3 && G.me.age >= 16) novoA = contrata(G);
  const A = ag(G), S = velho ? velho.lg : { s: R(0, 9999) };
  const H = N.filter(f => f.o).slice().sort((a, z) => nota(z, s.hk) - nota(a, s.hk))[0], tg = (H.ti && !H.o.includes(H.ti) ? H.ti + (/[?…]$/.test(H.ti) ? ' ' : ': ') : '') + limpa(H.o), resto = N.filter(f => f !== H);
  const gr = {}; resto.forEach(f => (gr[f.k] = gr[f.k] || []).push(f));
  if (gr.alb && gr.sin) gr.sin = gr.sin.filter(f => f.n !== gr.alb[0].n); // disco e música com o mesmo nome contam uma vez
  if (gr.cli && gr.sin) { const z = gr.sin.find(f => f.n === gr.cli[0].n && !f.h); if (z) { gr.sin = gr.sin.filter(f => f !== z).concat([Object.assign({}, z, { cl: 1 })]); delete gr.cli; } }
  let c = ORDEM.filter(k => gr[k] && gr[k].length).map(k => CLA[k](gr[k], S)).filter(Boolean); if (!c.length) c = [CLA[H.k]([H], S)];
  const x = { G, A, c, S, F: N, cs, multi, comum: !csE.length && !at.length, P: B.partner(), K: crianca(G), M: mae(G), n: c.length };
  let t = S.fr && tiraMold(S.fr, x), txt;
  const rnd0 = Math.random; let z = (S.s * 7 + 13) >>> 0; // o parágrafo pode ser refeito três vezes no mesmo ano: o acaso dele é sempre o mesmo
  if (!t) { S.fr = escolheMold(G, x); t = tiraMold(S.fr, x) || MOLM.est[0]; }
  try { Math.random = () => { z = (z * 1103515245 + 12345) & 0x7fffffff; return z / 0x7fffffff; }; txt = t(x); } finally { Math.random = rnd0; }
  if (S.sc == null) S.sc = !s.ls && CH(0.4) ? 1 : 0;
  if (S.sc) txt = SECO[S.s % SECO.length](x);
  if (N.length === 2 && !S.nv && !novoA && (tg + limpa(resto[0].o || '')).length < 420) txt = (resto[0].ti && !(resto[0].o || '').includes(resto[0].ti) ? resto[0].ti + (/[?…]$/.test(resto[0].ti) ? ' ' : ': ') : '') + limpa(resto[0].o || '') || txt; // só duas coisas: as duas frases, inteiras
  if (S.nv || novoA) { S.nv = 1; const a = s.a; txt = `Dois compromissos marcaram a mesma hora e nenhum cedeu. Você contratou ${a.n}, que anda com um caderno de capa dura e não sorri antes das dez. Este ano, você ${voce(x)}.`; }
  if (B.sys.exterior) txt = B.sys.exterior.tr(txt);
  const v = N.reduce((a, f) => a + (f.v || 0), 0), le = F.filter(f => f.k === 'leao').pop(), fim = ((anoS = S), v > 0 && (le || S.s % 2)) ? FIM_V[S.s % FIM_V.length](B.fmt(v), le && le.v, A) : ''; anoS = null;
  const partes = (S.s % 3 === 0 && !S.sc) || S.nv ? [txt, tg] : [tg, txt];
  if (S.ft == null && N.length >= 4 && livre(G)) S.ft = falta(G, x, N.length) || isca(G, A) || '';
  else if (S.ft == null && livre(G) && N.length >= 2) S.ft = isca(G, A) || null;
  const rv = /Você (gravou|dublou|lançou|ensaiou) /.exec(partes[1]); if (rv && partes[0].includes(rv[0])) partes[1] = partes[1].replace(rv[0], `Você também ${rv[1]} `);
  const tail = S.ft ? S.ft : fim;
  const novo = { t: partes.concat(tail ? [tail] : []).join(' ').replace(/ {2,}/g, ' '), c: '', lg: S, f: F };
  S.hk = H.k;
  b.items = its.filter(i => i !== velho && !soltos.includes(i)); b.items.push(novo);
};
// o ano fechou: o parágrafo vira linha comum (e o save emagrece)
B.on('year', G => {
  for (let k = G.log.length - 1; k >= 0 && k > G.log.length - 4; k--) for (const i of G.log[k].items) { if (i.lg) { st(G).hk = i.lg.hk; st(G).ls = i.lg.sc || 0; delete i.lg; } if (i.f) delete i.f; if (i.gb) delete i.gb; if (i.aa) delete i.aa; }
}, -999);
// quem tem muita vida tem pouco espaço: antes de o ano aparecer na tela, a notícia solta que não muda nada dá lugar ao que ainda vem
const cheia = G => ativas(G).length >= 2 || ((G.lg && G.lg.a) && ativas(G).length >= 1) || extras(G).length + ativas(G).length >= 3;
const LEVE = i => !i.k && !i.f && !i.lg && !i.aa && !i.c && !/R\$|→|⟨|\d{4}:/.test(i.t) && !/^(🎂|💳|🦁|🏷️|📝|🎯|🧬|📦|🕯️|🌳|🔮|👑)| se casou com |completou 18|foram morar junt|vai morar |se aposentou|contratou |mandato de /.test(i.t);
const apara = G => {
  if (!B.enxuto() || G.dead || !cheia(G)) return; const b = bloco(G); if (!b) return; const alvo = 7 - ((G.yr && G.yr.npop) || 0) - (b.items.some(i => i.lg) ? 0 : 1);
  for (let k = b.items.length - 1; k >= 0 && b.items.length > alvo; k--) if (LEVE(b.items[k])) b.items.splice(k, 1);
};
const hFim = G => { try { if (!G.dead) { funde(G); apara(G); } } catch (e) { console.error('longas ano', e); } };
B.on('afterYear', hFim, 1001);

// ======================================================================
// O CADERNO: o que você perdeu enquanto fazia tudo
// l: [ano, tipo, id da pessoa, nome, extra, ano em que você refez (0 = em aberto)]
// ======================================================================
const PAPEL = ['uma árvore', 'uma nuvem', 'a segunda ovelha', 'a porta do castelo', 'o Sol, com uma fala', 'uma pedra', 'o vento, de lençol', 'a lua, em cima de um banquinho'];
const MAX_L = 12;
const pes = (G, l) => B.npc(l[2]);
const oa = p => (p.g === 'f' ? 'a' : 'o');
const eleP = p => (p.g === 'f' ? 'ela' : 'ele'), deleP = p => (p.g === 'f' ? 'dela' : 'dele');
const FALTAS = {
  festa: { p: 10, i: '🎂', quem: G => G.npcs.filter(p => p.alive && !p.away && ['filho', 'neto', 'enteado'].includes(p.rel) && p.age >= 3 && p.age <= 13), x: p => p.age, n: l => `a festa de ${l[4]} anos de ${l[3]}`, m: l => PV(l, [`Tinha mágico. Ele perguntou por você.`, `Guardei um pedaço do bolo. Comi em abril.`, `Na foto, ${l[3]} está olhando para a porta.`, 'O tema era você. Achei melhor não contar.']) },
  peca: { p: 9, i: '🎭', quem: G => G.npcs.filter(p => p.alive && !p.away && ['filho', 'neto', 'enteado'].includes(p.rel) && p.age >= 5 && p.age <= 12), x: () => R(0, PAPEL.length - 1), n: l => `a peça da escola em que ${l[3]} era ${PAPEL[l[4]] || PAPEL[0]}`, m: l => PV(l, ['Fui no seu lugar. Aplaudi por duas pessoas.', 'Só tinha uma cadeira vazia. Filmaram a cadeira.', `${l[3]} entrou na hora certa. Depois procurou na plateia.`]) },
  jantar: { p: 7, i: '🕯️', quem: G => [B.partner()].filter(Boolean), x: () => 0, n: l => `o jantar com ${l[3]}, no dia que era de vocês`, m: l => PV(l, [`${l[3]} jantou com o garçom. Diz que é boa pessoa.`, 'A vela durou mais do que a paciência.', 'Mandei flores no seu nome. Escolhi bem demais e perguntaram quem foi.']) },
  almoco: { p: 8, i: '🍲', quem: G => [mae(G)].filter(Boolean), x: p => (p.rel === 'mae' ? 1 : 2), n: l => `o almoço de aniversário ${l[4] === 1 ? 'da sua mãe' : 'do seu pai'}, em ${l[0]}`, m: l => PV(l, [`Pôs o seu prato assim mesmo.`, `Disse que tudo bem. Disse isso quatro vezes.`, 'Mandaram uma marmita para você. Está no meu freezer.']) },
  amigo: { p: 6, i: '🥩', quem: G => B.friends().filter(p => !p.away && p.age >= 16 && (p.bond || 0) >= 45), x: p => p.age, n: l => `o churrasco dos ${l[4]} anos de ${l[3]}`, m: l => PV(l, ['Você ficou de levar o gelo.', 'Cantaram parabéns para você também, de raiva.', 'Seu nome estava no grupo da carne. Cobraram.']) },
  sofa: { p: 5, i: '🛋️', quem: G => G.npcs.filter(p => p.alive && !p.away && p.rel === 'irmao' && p.age >= 18), x: () => Math.min(2, cadernoL(B.G).filter(l => l[1] === 'sofa').length), n: l => `a mudança de ${l[3]}, ${['com um sofá e três lances de escada', 'com o mesmo sofá, agora no quinto andar', 'com o sofá, que já ninguém queria'][l[4]] || 'com um sofá'}`, m: l => PV(l, ['O sofá ficou entalado até quinta.', 'Ligaram para você. Atendeu a sua caixa postal, que não carrega peso.']) },
  avo: { p: 7, i: '☕', quem: G => G.npcs.filter(p => p.alive && !p.away && p.rel === 'avo'), x: p => (p.g === 'f' ? 1 : 2), n: l => `a tarde de bolo com ${l[4] === 1 ? 'a vó' : 'o vô'} ${l[3]}`, m: l => PV(l, ['Achou que era no outro domingo. Em todos os domingos.', 'O café esfriou e foi esquentado. Três vezes.']) },
  dela: { p: 0, i: '🎓', quem: () => [], x: () => 0, n: l => l[3], m: () => '' }
};
const PV = (l, a) => a[(l[0] * 7 + (l[2] || 3)) % a.length];
const faltaN = l => FALTAS[l[1]].n(l);
const cadernoL = G => (G.lg && Array.isArray(G.lg.l) ? G.lg.l : []);
const presentes = (G, tipos) => { const s = st(G), ja = cadernoL(G), out = []; for (const k of tipos || Object.keys(FALTAS)) { const F = FALTAS[k]; if (!F.p) continue; for (const p of F.quem(G)) { if (ja.some(l => l[2] === p.id && (l[1] === k || G.year - l[0] < 2))) continue; if (B.sys.home && B.sys.home.perto && ['amigo', 'melhoramigo', 'irmao', 'avo', 'mae', 'pai'].includes(p.rel) && G.country !== 'BR' && CH(0.5)) continue; out.push([k, p, F.p]); } } return out; };
const poe = (G, k, p) => { const s = st(G); if (!Array.isArray(s.l)) s.l = []; if (s.l.length >= MAX_L) return null; const l = [G.year, k, p.id, p.first, FALTAS[k].x(p), 0]; s.l.push(l); return l; };
const falta = (G, x, n) => {
  const s = st(G); if (!s.a || cadernoL(G).length >= MAX_L || (s.fy && G.year - s.fy < 2) || s.sn === G.year) return '';
  if (!CH(x.multi ? (n >= 6 ? 0.55 : 0.4) : 0.16)) return '';
  const L = presentes(G); if (!L.length) return ''; const [k, p] = B.pickW(L.map(z => ({ z, w: z[2] })), o => o.w).z, l = poe(G, k, p); if (!l) return '';
  s.fy = G.year; const A = s.a, n3 = cadernoL(G).filter(z => z[2] === p.id).length; B.bond(p, p.rel === 'filho' ? -4 : -6);
  if (n3 === 3) return `Ficou de fora ${faltaN(l)}. ${p.first} já tinha avisado que não precisava, e ${A.n} anotou isso também.`;
  return fp('fal', [i => `Só não deu para ir a uma coisa: ${i}. ${A.n} anotou no caderno.`, i => `Ficou de fora ${i}. Foi para o caderno de ${A.n}.`, i => `${A.n} riscou da agenda ${i}, e escreveu no caderno, com a data.`, i => `Não coube ${i}. ${A.n} perguntou se podia anotar. Você disse que sim sem ouvir a pergunta.`, i => `Faltou você em um lugar: ${i}. Está no caderno.`])(faltaN(l));
};

// ---------- riscar da lista: a cena que ficou faltando, feita muito tempo depois ----------
const refaz = (G, l) => {
  const p = pes(G, l), d = Math.max(1, G.year - l[0]), N = l[3], vv = p && p.alive, a = p ? p.age : 0, anos = B.anos(d), P = p || { g: 'f', first: N };
  const D = {
    festa: () => (a < 18
      ? [`Você refez a festa de ${l[4]} anos de ${N}, que já fez ${a}. ${cap(eleP(P))} disse que era mico, comeu três brigadeiros e dormiu de chapéu.`, `Festa de ${l[4]} anos para ${N}, com ${d === 1 ? 'um ano' : anos} de atraso. O mágico reconheceu ${deleP(P) === 'dela' ? 'a menina' : 'o menino'}. Reconheceu você também, da outra vez em que não te viu.`]
      : [`Bolo com o número ${l[4]}, chapéu de papelão, guaraná e o mesmo mágico, agora de bengala. ${N}, ${a} anos, apagou a velinha e ficou um tempo quiet${oa(P)}. Depois pediu para acender de novo.`, `Você alugou o mesmo salão e fez a festa de ${l[4]} anos de ${N}, que tem ${a} e veio direto do trabalho, de crachá. No parabéns, ${eleP(P)} olhou para a porta por costume. Você estava do lado de dentro.`, `${N} tem ${a} anos e ganhou a festa dos ${l[4]}. Teve pescaria, teve língua de sogra e teve o primo que chora. O primo é desembargador. Chorou.`]),
    peca: () => (a < 16
      ? [`${N} refez a peça na sala, para uma plateia de uma pessoa. Era ${PAPEL[l[4]]}. Você pediu bis e perguntou, na saída, se podia tirar foto com o elenco.`]
      : [`${N} subiu numa cadeira da cozinha, aos ${a} anos, e fez de novo ${PAPEL[l[4]].replace(/^uma /, 'a ')} da peça. Lembrava tudo. Durou quatro minutos. Você aplaudiu de pé e teve bis.`, `Você chamou os colegas daquela turma, alugou um teatro de verdade e sentou na primeira fila. ${N}, ${a} anos, entrou como ${PAPEL[l[4]]}. Desta vez, quando procurou na plateia, achou.`]),
    jantar: () => (B.partner() === p
      ? [`O restaurante virou farmácia. Você e ${N} jantaram no corredor dos xampus, com vela e a autorização do gerente. ${N} pediu a conta e veio um cupom.`, `Você cozinhou. Saiu ruim. ${N} repetiu, com ${anos} de fome guardada, e lavou a louça para o jantar não acabar.`]
      : [`${N} aceitou jantar, ${anos} depois, “para encerrar o assunto”. Falaram do assunto, falaram de outros e só saíram quando subiram as cadeiras.`]),
    almoco: () => [`Você foi almoçar com ${l[4] === 1 ? 'a sua mãe' : 'o seu pai'} num dia que não era nada. Tinha o prato de ${l[0]}, a toalha boa e comida para onze. Você foi embora às seis, com três potes e sem poder recusar.`, `Você apareceu para o almoço de aniversário de ${l[0]}, com ${anos} de atraso e um embrulho. ${l[4] === 1 ? 'Sua mãe' : 'Seu pai'} disse “senta, que está esfriando”, e estava mesmo.`],
    amigo: () => [`Você chegou à casa de ${N} com um saco de gelo e ${anos} de atraso. “Demorou, hein”, disse ${eleP(P)}, e pôs na caixa de isopor, que ainda era a mesma.`, `Você fez o churrasco dos ${l[4]} anos de ${N}, que tem ${a}. A carne passou do ponto igual à da primeira vez, segundo todo mundo. Você não tinha como saber, e agora tem.`],
    sofa: () => [`Você apareceu para a mudança de ${N} ${anos} depois. O sofá já estava no lugar. Vocês desceram três lances com ele e subiram de novo, para ninguém ficar devendo.`],
    avo: () => [`Você levou o bolo e ${l[4] === 1 ? 'a vó' : 'o vô'} ${N} fez o café. Era terça. ${cap(eleP(P))} te chamou pelo nome certo na segunda tentativa e contou a mesma história duas vezes. Você riu nas duas.`],
    dela: () => [`Você sentou na terceira fila e aplaudiu tudo, até o aviso da saída de emergência. ${st(G).a ? st(G).a.n : 'Do seu lado, alguém'} chorou sem fazer barulho, que é como ${st(G).a && st(G).a.g === 'm' ? 'ele' : 'ela'} faz as coisas.`]
  };
  const MORTO = {
    festa: [`Não deu tempo. Você fez a festa assim mesmo, com bolo, vela e a cadeira ${deleP(P)}. Cantaram baixo.`], peca: [`Não deu tempo. Você foi à escola, sentou numa cadeira pequena do auditório vazio e ficou os quatro minutos.`],
    jantar: [`Não deu tempo. Você reservou mesa para dois, no dia que era de vocês, e pediu os dois pratos. O garçom entendeu e não tirou o segundo.`],
    almoco: [`Não deu tempo. Você achou a receita na letra ${deleP(P)}, errou o sal e pôs dois pratos na mesa. Ninguém em casa disse que estava salgado.`, `Não deu tempo. Você fez o almoço de ${l[0]}, pôs a toalha boa e ficou até as seis, que era a hora em que deixavam ir embora.`],
    amigo: [`Não deu tempo. Você comprou o saco de gelo assim mesmo, foi até lá e esperou derreter.`], sofa: [`Não deu tempo. A família ficou com o sofá. Você pediu para sentar um pouco.`],
    avo: [`Não deu tempo. Você comprou o bolo, fez o café do jeito ${deleP(P)}, ralo, e tomou inteiro.`], dela: ['Não deu tempo.']
  };
  return PK((vv || l[1] === 'dela' ? D[l[1]]() : MORTO[l[1]]) || ['']);
};
const riscar = (G, l) => {
  const s = st(G), p = pes(G, l), vv = p && p.alive; if (s.ry === G.year && s.sn !== G.year) return { t: 'Uma por ano. Refazer com pressa foi o que encheu o caderno.', icon: '📓' };
  s.ry = G.year; const t = refaz(G, l); l[5] = G.year; if (vv) { B.bond(p, 22); if (p.kdFrio) p.kdFrio = Math.max(0, p.kdFrio - 22); } B.stat('hap', vv || l[1] === 'dela' ? 9 : 4); B.stat('karma', 2);
  B.memory(`Riscou do caderno: ${faltaN(l)}`, '📓', p ? p.id : undefined); const L = cadernoL(G), n = L.filter(z => z[5]).length;
  if (n === L.length && n >= 4 && !s.cz) { s.cz = G.year; B.memory('Não sobrou nada em aberto no caderno', '📓'); B.stat('hap', 10); return { t: `${t} Era a última. ${s.a ? s.a.n : 'Quem guardava'} fechou o caderno, abriu de novo para conferir e pediu para ficar com ele.`, icon: '📓', c: 'good big', keep: true, confetti: true }; }
  return { t, icon: FALTAS[l[1]].i, c: 'good', keep: true };
};

// o caderno chega às suas mãos
// cena de carreira não disputa sorteio com a rifa do vizinho: o ano dela é decidido antes (p = chance por ano) e, quando chega, ela vem
const sorte = (G, id) => { let h = (G.year * 2654435761 + (G.birthYear || 0) * 97 + (G.me.first || '').length * 7331) >>> 0; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1540483477) >>> 0; return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const EV = (d, o) => { const p = d.p, e = B.evCap(d, Object.assign({ tema: 'longas', tcd: 2 }, o)), c = e.cond; e.cond = G => sorte(G, e.id) < p && c(G); e.p = 1; e.chain = true; return B.ev(e); };
EV({ id: 'lg_caderno', min: 34, max: 100, p: 0.45, icon: '📓', cond: G => { const s = G.lg; return livre(G) && !!s && !!s.a && !s.cd && cadernoL(G).length >= 4 && (G.me.age >= 44 || cadernoL(G).length >= 6 || ativas(G).length < 2); },
  title: G => `O caderno de ${G.lg.a.n}`,
  text: G => { const a = G.lg.a, L = cadernoL(G); return `${a.n} trabalha com você há ${B.anos(G.year - a.y0)} e hoje pôs na mesa o caderno de capa dura. Você achava que eram compromissos. São as coisas a que você não foi. A primeira é de ${L[0][0]}: ${faltaN(L[0])}. “Dá para refazer algumas”, ${a.g === 'f' ? 'ela disse' : 'ele disse'}. “As pessoas costumam aceitar.”`; },
  choices: [
    { t: 'Ler tudo, de pé', fx: G => { st(G).cd = G.year; B.stat('hap', -3); return { t: `Você leu as ${cadernoL(G).length} linhas de pé e só depois sentou. O caderno agora fica com você, em Carreira, e dá para riscar uma por ano.` }; } },
    { t: 'Perguntar por que anotou', fx: G => { const a = st(G).a; st(G).cd = G.year; B.stat('hap', 2); return { t: `“Alguém ia perguntar um dia”, disse ${a.n}. “Achei que ia ser você.” O caderno agora fica em Carreira, e dá para riscar uma por ano.` }; } },
    { t: 'Dizer que não tinha escolha', fx: G => { const a = st(G).a; st(G).cd = G.year; return { t: `Você disse que não tinha escolha. ${a.n} virou a página do caderno e mostrou a coluna da direita. Em todas, está escrito o que você escolheu no lugar. O caderno agora fica em Carreira.` }; } }
  ] }, { max: 1 });
// a última folha: quem anotava também perdeu coisas
EV({ id: 'lg_folha', min: 44, max: 104, p: 0.5, icon: '📓', cond: G => { const s = G.lg; return livre(G) && !!s && !!s.a && !!s.cd && !s.uf && G.year - s.cd >= 2 && (cadernoL(G).filter(l => l[5]).length >= 3 || idAg(G, s.a) >= 66); },
  dx: 'A última folha do caderno', title: 'A última folha',
  text: G => { const a = G.lg.a; return `Você achou uma folha colada na contracapa do caderno, com a letra de ${a.n} e uma linha só: “formatura do pré, sexta, sete da noite, ele vai de beca”. É de ${a.y0 + 2}. Naquela noite, ${a.n} estava com você, segurando a sua água.`; },
  choices: [
    { t: 'Refazer a formatura', sub: 'com beca, canudo e tudo', fx: G => { const s = st(G), a = s.a; s.uf = G.year; const l = [a.y0 + 2, 'dela', 0, `a formatura do pré do filho de ${a.n}`, 0, G.year]; if (!Array.isArray(s.l)) s.l = []; s.l.push(l); B.stat('hap', 12); B.stat('karma', 6); B.memory(`Refez a formatura do filho de ${a.n}`, '🎓'); return { t: `O filho de ${a.n} tem ${B.anos(Math.max(8, G.year - a.y0 + 4))} e a beca do pré parou no cotovelo. Você ficou na porta, de prancheta, cuidando do horário, da água e do telefone ${dela(a)}. ${a.n} viu tudo sentad${a.g === 'f' ? 'a' : 'o'}, na primeira fila, sem olhar para o relógio.`, c: 'good big' }; } },
    { t: 'Pedir desculpa', fx: G => { const s = st(G), a = s.a; s.uf = G.year; B.stat('karma', 3); B.stat('hap', 3); return { t: `${a.n} disse que já tinha passado, com a mão em cima da folha. No dia seguinte, o seu café veio do jeito que você gosta. Fazia anos que vinha do jeito ${dela(a)}.` }; } },
    { t: 'Colar a folha de volta', fx: G => { const s = st(G); s.uf = G.year; B.stat('karma', -2); return { t: `Você colou a folha no lugar, um pouco torta. ${s.a.n} percebeu e não comentou. Anotou.` }; } }
  ] }, { max: 1 });

// ======================================================================
// O DIA 14: as carreiras brigam pelo mesmo dia, e alguém de casa também
// ======================================================================
const COMP = {
  fb: { c: 'o clássico, às quatro', t: 'Jogar o clássico', r: K => [`Você jogou. Aos trinta do segundo tempo, olhou para o placar e viu a hora. Em casa, já deviam estar cantando parabéns.`, `Você jogou os noventa minutos e correu mais do que o normal, como quem quer acabar logo.`] },
  tec: { c: 'o clássico, com você no banco', t: 'Ir para o banco', r: K => [`Você passou noventa minutos gritando com gente que também tinha faltado a alguma coisa.`] },
  com: { c: 'a transmissão, ao vivo', t: 'Comentar o jogo', r: K => [`Você mandou um beijo para ${K} ao vivo, no intervalo. ${K} não estava vendo.`] },
  mu: { c: 'o show, às seis, com a casa vendida', t: 'Cantar', r: K => [`Você cantou. No meio, uma mulher levantou uma placa pedindo parabéns para a filha, e você cantou parabéns para a filha de outra pessoa.`, 'Você cantou bem. Na volta, o motorista perguntou onde te deixava e você demorou a responder.'] },
  cn: { c: 'a última cena, que só dá para gravar no pôr do sol', t: 'Gravar a cena', r: K => [`O sol se pôs uma vez só e você estava lá. A cena ficou linda. É sobre alguém que chega tarde em casa.`, 'Você acertou de primeira, chorando. O diretor perguntou de onde veio aquilo.'] },
  pol: { c: 'a votação do ano, que empata sem você', t: 'Ir votar', r: K => [`Passou por um voto, o seu. No corredor te deram os parabéns. Não eram os parabéns do dia.`] }
};
const PERDA = { fb: G => { if (G.ft && G.ft.tor != null) G.ft.tor = B.clamp(G.ft.tor - 7); return 'o clube te multou em público e perdoou em particular'; }, tec: G => { if (G.ft && G.ft.v2) G.ft.v2.gr = B.clamp((G.ft.v2.gr || 50) - 8); return 'o auxiliar comandou o time e gostou'; }, com: G => { if (G.ft && G.ft.v2) G.ft.v2.au = B.clamp((G.ft.v2.au || 40) - 5); return 'puseram um boneco de papelão na sua cadeira'; }, mu: G => { const m = mus(G); if (m) m.fans = Math.round(m.fans * 0.97); return 'a casa devolveu os ingressos e ficou com a fama'; }, cn: G => { B.fame(-1); return 'gravaram a cena com o seu dublê, de costas, e dizem que é a melhor do filme'; }, pol: G => { const p = G.career.pol; if (p && p.pop != null) p.pop = B.clamp(p.pop - 4); return 'a votação empatou e ficou para a semana seguinte'; } };
const FUI = {
  festa: (p, n) => [`Você foi. Na porta, perguntaram se era do bufê. ${p.first} te apresentou à turma inteira, um por um, e o mágico tirou uma moeda da sua orelha.`, `Você foi, de meia, e ficou até varrerem os balões. ${p.first} dormiu no carro, segurando a sua manga.`],
  peca: p => [`Você sentou na primeira fila. ${p.first} errou a entrada, te viu, acenou e errou de novo. Foi a melhor peça a que você já assistiu.`], jantar: p => [`Você chegou antes de ${p.first}. O garçom não acreditou e tirou foto da mesa.`], almoco: p => [`Você foi. Te serviram três vezes e perguntaram se estava doente, porque era domingo e você estava lá.`],
  amigo: p => [`Você chegou com o gelo. ${p.first} parou a conversa, olhou para o gelo, olhou para você e pediu para alguém filmar.`], sofa: p => [`Você pegou o lado pesado do sofá. No segundo lance, você e ${p.first} riram tanto que ele ficou lá até a noite, e vocês sentados nele, na escada.`], avo: p => [`${p.first} te esperava no portão, de banho tomado. O café estava pronto desde as dez.`]
};
const quemDia = G => { const L = presentes(G); if (!L.length) return null; const s = st(G), ult = s.d && s.d[2] && L.filter(x => x[1].id === s.d[2]); return (ult && ult.length && CH(0.7) ? ult : [B.pickW(L.map(z => ({ z, w: z[2] })), o => o.w).z])[0]; };
const doisDia = G => { const at = ativas(G).filter(k => COMP[k]); return at.length >= 2 ? B.shuffle(at).slice(0, 2) : null; };
const foiA = (G, c, k) => { // escolheu a carreira k
  const s = st(G), p = B.npc(c.pid), l = p && poe(G, c.q, p), o = c.k.find(z => z !== k), pd = PERDA[o](G); s.d = [(s.d ? s.d[0] : 0) + 1, k, c.pid]; s.fy = G.year; if (p) B.bond(p, -7); B.fame(2);
  return { t: `${PK(COMP[k].r(c.n))} Do outro lado, ${pd}.${l && s.a ? ` ${s.a.n} pegou o caderno.` : ''}` };
};
EV({ id: 'lg_dia', min: 20, max: 78, p: 0.25, icon: '🗓️', cond: G => livre(G) && !!ag(G) && ativas(G).length >= 2 && !(G.lg.sn === G.year) && presentes(G).length > 0,
  setup: G => { const k = doisDia(G), w = quemDia(G); if (!k || !w) return null; const p = w[1], l = [G.year, w[0], p.id, p.first, FALTAS[w[0]].x(p), 0]; return { k, q: w[0], pid: p.id, n: p.first, e: faltaN(l), z: (st(G).d || [0])[0], u: (st(G).d || [])[1], v: (st(G).d || [])[2] === p.id }; },
  title: (G, c) => ['Dia 14', 'Outro dia 14', 'Dia 14, de novo', 'O dia 14'][Math.min(3, c.z)],
  text: (G, c) => { const A = ag(G) || { n: 'Sua agenda' }, d = `${cap(COMP[c.k[0]].c)}. ${cap(COMP[c.k[1]].c)}.`, e = c.e;
    if (!c.z) return `${A.n} abriu a agenda no dia 14 e virou para você. ${d} E ${e}. “Cabe um”, disse.`;
    if (c.z === 1) return `Três coisas no mesmo dia, outra vez. ${d} E ${e}.${c.u && c.u !== 'p' ? ` ${A.n} lembrou, sem que ninguém perguntasse, que da outra vez você foi trabalhar.` : c.u === 'p' ? ` Da outra vez você largou tudo. ${A.n} já deixou o carro ligado.` : ''}`;
    if (c.v && c.u !== 'p') return `${d} E ${e}. Desta vez ${c.n} mandou um bilhete para ${A.n}, e não para você: “se não der, não precisa avisar”.`;
    return `${d} E ${e}, que ${A.n} marcou a lápis, bem fraquinho, para apagar sem deixar marca.`; },
  choices: [
    { t: (G, c) => COMP[c.k[0]].t, fx: (G, c) => foiA(G, c, c.k[0]) },
    { t: (G, c) => COMP[c.k[1]].t, fx: (G, c) => foiA(G, c, c.k[1]) },
    { t: (G, c) => ({ festa: 'Ir à festa', peca: 'Ver a peça', jantar: `Jantar com ${c.n}`, almoco: 'Ir almoçar', amigo: `Levar o gelo para ${c.n}`, sofa: 'Carregar o sofá', avo: 'Tomar café e comer bolo' }[c.q] || 'Ir para casa'), sub: 'as duas agendas vão reclamar', fx: (G, c) => { const s = st(G), p = B.npc(c.pid), a = PERDA[c.k[0]](G), b = PERDA[c.k[1]](G); s.d = [(s.d ? s.d[0] : 0) + 1, 'p', c.pid]; if (!p) return null; B.bond(p, 16); B.stat('hap', 9); B.memory(`Largou tudo por ${c.e}`, FALTAS[c.q].i, p.id); return { t: `${PK(FUI[c.q](p))} Enquanto isso, ${a}, e ${b}.`, c: 'good' }; } },
    { t: 'Tentar os três', sub: 'com mototáxi', fx: (G, c) => { const s = st(G), p = B.npc(c.pid); s.d = [(s.d ? s.d[0] : 0) + 1, '3', c.pid]; if (!p) return null; B.stat('hea', -3);
      if (CH(0.3)) { B.bond(p, 9); B.fame(3); B.stat('hap', 6); return { t: `Mototáxi, carona num caminhão de som e os últimos dois quarteirões a pé. Você chegou a tudo, no fim de tudo. ${p.first} tinha guardado um lugar e um pratinho com guardanapo por cima.`, c: 'good' }; }
      poe(G, c.q, p); s.fy = G.year; B.bond(p, -3); return { t: `Você chegou ao primeiro com a roupa do segundo, ao segundo pedindo desculpa pelo primeiro, e, quando chegou ao terceiro, estavam passando pano no chão. ${p.first} já tinha ido.${s.a ? ` ${s.a.n} anotou: “tentou”.` : ''}`, c: 'bad' }; } }
  ] }, { cd: 5, max: 5 });

// ======================================================================
// O CORPO, A VOTAÇÃO E O SÓSIA: preços de quem tem tudo (uma vez cada)
// ======================================================================
EV({ id: 'lg_corpo', min: 27, max: 62, p: 0.12, icon: '🩺', cond: G => livre(G) && !!ag(G) && ativas(G).length >= 3,
  setup: G => ({ k: ativas(G).slice(0, 4) }), dx: 'Quatro especialistas de uma vez', title: 'Uma mesa, quatro especialistas',
  text: (G, c) => { const O = { fb: 'O joelho é do futebol', tec: 'A garganta é do banco de reservas', com: 'A coluna é da cadeira que gira', mu: 'A garganta é da música', cn: 'O sono trocado é do cinema', pol: 'O estômago é dos almoços com prefeito' }; return `O médico chamou três colegas e dividiu você em partes. ${c.k.map(k => O[k]).join('. ')}. O coração ninguém quis assumir. “O corpo é um só”, disse o mais velho, “e parece que não contaram para a sua agenda.”`; },
  choices: [
    { t: 'Obedecer', sub: 'dormir oito horas, almoçar à mesa', fx: G => { st(G).cp = 1; B.stat('hea', 12); B.stat('hap', 4); B.fame(-3); return { t: `${st(G).a.n} pôs “dormir” na agenda, com hora de começo e de fim. Nas primeiras noites, você ficou acordad${B.o()} esperando alguém gritar o seu nome. Depois passou.`, c: 'good' }; } },
    { t: 'Assinar um termo', sub: 'por sua conta e risco', fx: G => { st(G).cp = 2; B.stat('hea', -9); B.fame(3); return { t: 'Os médicos mandaram parar. Você assinou um termo sem ler, e pediram um autógrafo no verso, para a filha do cardiologista.', c: 'bad' }; } },
    { t: 'Perguntar qual parte dá para largar', fx: G => { st(G).cp = 3; B.stat('hea', 5); return { t: 'Os quatro apontaram para a parte do outro. Você saiu com quatro receitas, uma cinta e o telefone de um pescador que já foi banqueiro.' }; } }
  ] }, { max: 1 });
// a cena com título de verdade e o voto de verdade
const noAr = G => { const L = (B.sys.cinema && B.sys.cinema.obras ? B.sys.cinema.obras(G) : []).filter(o => o.w && ['L', 'V'].includes(o.w[1]) && o.q >= 0 && G.year - o.ano <= 2 && !/Comercial|Dublagem|Curta/.test(o.v)); return L[L.length - 1] || null; };
EV({ id: 'lg_voto', min: 22, max: 85, p: 0.3, icon: '🗳️', cond: G => livre(G) && ativas(G).includes('pol') && !!noAr(G),
  setup: G => { const o = noAr(G); return o ? { t: o.t, d: (o.desc || '').split(/,| que /)[0].trim() } : null; }, title: 'Quem está votando?',
  text: (G, c) => `“${c.t}” está no ar, e nele você faz ${c.d || 'o papel principal'}. Hoje tem votação de verdade. Um colega pediu a palavra para perguntar se o voto é seu ou de ${c.d ? 'quem você representa na outra coisa' : 'outra pessoa'}. As câmeras viraram. Metade do país está vendo os dois canais.`,
  choices: [
    { t: 'Responder no personagem', fx: G => { const p = G.career.pol; if (CH(0.6)) { B.fame(4); if (p) p.pop = B.clamp((p.pop || 50) + 5); return { t: 'Você respondeu com a voz do outro, na pausa certa. A oposição aplaudiu antes de lembrar que era oposição. A taquígrafa pôs na ata: “(música)”.', c: 'good' }; } if (p) p.pop = B.clamp((p.pop || 50) - 5); return { t: 'Você respondeu no personagem e o voto foi registrado no nome dele. Levou três semanas para anular.', c: 'bad' }; } },
    { t: 'Pedir ao autor um personagem melhor', sub: 'com jeitinho', fx: G => { const p = G.career.pol; if (p) p.pop = B.clamp((p.pop || 50) + 6); B.fame(-2); B.stat('karma', -2); return { t: 'Em dois capítulos, o seu personagem devolveu o dinheiro, plantou uma árvore e salvou um cachorro. A audiência despencou. A sua aprovação subiu seis pontos.' }; } },
    { t: 'Votar e sair para gravar', fx: G => { B.stat('hea', -2); B.stat('hap', 2); return { t: 'Você votou às oito e gravou às nove, com a mesma roupa. No capítulo, dá para ver o broche do plenário. Quem reparou guardou segredo por dois dias.' }; } }
  ] }, { max: 1 });
// o sósia: alguém para ir aos lugares por você
const SOS = [
  [2, (G, a) => `Teve um concurso de sósias seus num shopping. Você entrou na fila, de brincadeira, e ficou em terceiro. O seu sósia ficou em primeiro e agradeceu ${a}.`],
  [3, (G, a) => `O seu sósia deu uma entrevista. Foi mais simpátic${B.o()} do que você e lembrou o nome da repórter.`],
  [4, (G, a) => `O seu sósia contratou alguém para ir aos lugares no lugar ${g('dele', 'dela')}.`],
  [5, (G, a) => `Convidaram o seu sósia para fazer o seu papel no filme da sua vida. Você foi fazer o teste e disseram que não convenceu.`],
  [6, (G, a) => `O seu sósia se aposentou e mandou um cartão: “foi um prazer ser você”. Você guardou perto dos documentos.`]
];
EV({ id: 'lg_sosia', min: 22, max: 60, p: 0.12, icon: '👥', cond: G => livre(G) && !!ag(G) && G.fame >= 75 && ativas(G).length >= 2, dx: 'O seu sósia', title: 'Duas pessoas iguais',
  text: G => `Você não vai a uma padaria sozinh${B.o()} há dois anos: na última vez, venderam o guardanapo. ${ag(G).n} apareceu com ${g('um homem', 'uma mulher')} de boné. Tirou o boné. É você, com uma barriga um pouco mais feliz. “Pode ir aos lugares no seu lugar”, disse ${ag(G).n}. “Decora rápido e não cobra hora extra.”`,
  choices: [
    { t: 'Mandar às festas de lançamento', sub: 'e ir à padaria', fx: G => { st(G).so = [G.year, 0]; B.stat('hap', 8); B.fame(2); return { t: 'Com o seu sósia nas festas, você foi à padaria a pé, comeu um pão na chapa no balcão e pagou com moeda. Na TV do canto, você cortava a fita de uma loja de colchões, com muita classe.', c: 'good' }; } },
    { t: 'Mandar ao almoço de domingo', sub: 'na casa da família', cond: G => !!mae(G), fx: G => { const m = mae(G); st(G).so = [G.year, 0]; B.bond(m, -6); return { t: `${cap(suaMae(m))} descobriu no primeiro abraço, não disse nada e serviu o prato. Depois te ligou: “veio ${g('um rapaz', 'uma moça')} no seu lugar. Lavou a louça. Pode mandar sempre”.` }; } },
    { t: 'Recusar', fx: G => { B.stat('karma', 2); return { t: `Você dispensou o seu sósia e ficou olhando ${g('o homem', 'a mulher')} ir embora, de costas. É assim, então. Anda um pouco tort${B.o()}.` }; } }
  ] }, { max: 1 });

// ======================================================================
// DÁ VONTADE DE GASTAR: lugares que você devolve a alguém. Cada um tem vida própria depois.
// ======================================================================
const bairro = G => (G.city && !B.away() ? G.city : 'sua cidade');
const pior = G => { const L = (B.sys.cinema && B.sys.cinema.obras ? B.sys.cinema.obras(G) : []).filter(o => o.q >= 0 && !/Comercial/.test(o.v)); return L.length ? L.slice().sort((a, b) => a.q - b.q)[0].t : null; };
const cancao = G => { try { const M = B.sys.musica, x = M && M.famosa && M.famosa(G); return x ? M.tit(x) : null; } catch (e) { return null; } };
const morador = G => { // quem mora na casa: gente que existiu na sua vida
  const L = []; const S = G.ft, s = G.mu, p = G.pl;
  if (S && S.dez && S.dez.n) L.push(`${S.dez.n}, ${g('o camisa 10 que nunca te passava a bola', 'a camisa 10 que nunca te passava a bola')}`);
  try { const c = B.sys.cinema && B.sys.cinema._ && G.cn && G.cn.ct, D = c && B.sys.cinema._.CRIT[G.cn.ct[0][0]]; if (D) L.push(`${Array.isArray(D) ? D[0] : D.n}, da crítica, que já te deu uma estrela`); } catch (e) { /* sem crítica nesta vida */ }
  if (s && s.b && s.b.m) { const q = s.b.m.map(z => B.npc(z.id)).find(z => z && z.alive && z.age >= 50); if (q) L.push(`${q.first}, da sua antiga banda, que ainda ensaia às seis da manhã`); }
  if (p && p.vi && p.vi.n) L.push(`${p.vi.n}, que já foi ${p.vi.g === 'f' ? 'sua' : 'seu'} vice e continua contando votos`);
  while (L.length < 3) L.push(['um mágico de festa infantil', 'uma dubladora que só fala com a voz do pato', 'um ex-galã que ainda entra em cena pela porta da cozinha'][L.length]);
  return L;
};
const OB = {
  fiado: { i: '📒', t: 'Quitar o caderno do fiado', s: 'a mercearia da sua rua, a página inteira de todo mundo', p: 160e3, min: 2e6, ok: G => `Você pagou o caderno inteiro da mercearia onde cresceu: 214 nomes. ${G.npcs.some(p => p.rel === 'pai') ? 'O seu pai' : 'A sua família'} estava na página nove, devendo um pacote de café e duas velas de ${Math.max(1, G.me.age > 30 ? 7 : 6)} anos. O dono arrancou a página e te deu.`, L: [] },
  campo: { i: '🥅', t: 'Comprar o campinho', s: 'querem erguer 14 andares em cima dele', p: 1.4e6, min: 8e6, ok: () => 'Você comprou o campinho onde aprendeu a chutar torto. A construtora perguntou o que você ia fazer ali. Você mandou consertar a trave e devolver a bola do vizinho.',
    L: [() => 'Um menino quebrou a janela da dona do número 12, no campinho. Ela devolveu a bola. Primeira vez em trinta anos.', () => 'Ofereceram o triplo pelo campinho. Você pediu para o moço jogar no gol enquanto pensava. Tomou nove.', () => 'O campinho continua sem grama. A prefeitura mandou grama. As crianças mandaram de volta.', () => 'Uma menina saiu do campinho para a base de um clube grande. Disse na TV que a trave da esquerda é mais baixa. Todo mundo do bairro sabe.'] },
  cine: { i: '🎞️', t: 'Reabrir o cinema do bairro', s: 'virou estacionamento, mas a tela ainda está lá', p: 4.5e6, min: 2e7, ok: G => `O cinema do bairro reabriu, com as poltronas que rangem e a mesma bilheteira, que nunca devolveu a chave. ${pior(G) ? `Toda quinta passa “${pior(G)}”, o seu pior trabalho. Foi pedido dela.` : 'Toda quinta tem filme e, depois do filme, discussão.'}`,
    L: [G => (pior(G) ? `“${pior(G)}” lotou de novo no seu cinema. Vão de fantasia e dizem as falas antes de você.` : 'O seu cinema lotou numa terça, por causa do ar-condicionado. Metade ficou para o filme.'), () => 'Um casal que se conheceu na fila do seu cinema casou no palco. A bilheteira cobrou meia.', () => 'Faltou luz no seu cinema. O pipoqueiro contou o fim do filme. Preferiram a versão dele.', () => 'O seu cinema deu prejuízo de novo. Você pediu para emoldurar o balanço e pôr no saguão.'] },
  escola: { i: '🎶', t: 'Abrir uma escola de música', s: 'de graça, na escola em que você estudou', p: 6e6, min: 3e7, ok: () => 'A escola de música abriu com duzentas crianças e duzentas flautas. O bairro inteiro sabe a hora da aula.',
    L: [G => (cancao(G) ? `As crianças da sua escola aprenderam “${cancao(G)}” na flauta. Tocaram para você. Levou onze minutos e teve um momento parecido.` : 'As crianças da sua escola fizeram o primeiro concerto. O surdo entrou certo, e só ele.'), () => 'O menino da tuba não passa na porta do ônibus. A escola comprou o ônibus.', () => 'Uma aluna da sua escola passou no conservatório. O bairro fez vaquinha para a mala. Os vizinhos deram a mala mais feliz.', () => 'O vizinho que reclamava da escola de música agora reclama quando é feriado.'] },
  casa: { i: '🏡', t: 'Fundar a Casa dos Artistas Cansados', s: 'varanda, sopa e um controle remoto para todo mundo', p: 1.2e7, min: 6e7, ok: G => { const m = morador(G); return `A Casa dos Artistas Cansados abriu com doze quartos e uma TV. Os primeiros a chegar: ${lista(m.slice(0, 3))}. Já no jantar discutiram quem tinha sido mais famoso. A cozinheira ganhou.`; },
    L: [G => `Na Casa dos Artistas Cansados, ${morador(G)[0].split(',')[0]} escondeu o controle remoto por três dias. Acharam na geladeira, embrulhado como sanduíche.`, G => `Montaram uma peça na Casa dos Artistas Cansados. ${morador(G)[1].split(',')[0]} exigiu o papel principal, o camarim e a única cadeira com braço.`, G => `Houve eleição para síndico na Casa dos Artistas Cansados. Doze moradores, doze candidatos, doze votos para cada um deles mesmos.`.replace('doze votos para cada um deles mesmos', 'um voto para cada'), G => `Você foi almoçar na Casa dos Artistas Cansados. ${morador(G)[0].split(',')[0]} te passou a travessa. ${G.ft && G.ft.dez ? 'Foi a primeira vez que te passou alguma coisa.' : 'Pediu recibo.'}`, () => 'Um repórter foi à Casa dos Artistas Cansados fazer uma matéria triste. Saiu de lá às duas da manhã, rouco, com um troféu emprestado.'] }
};
// a vontade de gastar chega antes do menu: uma notícia da rua no lugar da conta do ano
const ISCA = {
  fiado: () => 'Na mercearia da rua em que você cresceu, o caderno do fiado foi para o terceiro volume.',
  campo: () => 'No campinho em que você aprendeu a chutar torto, puseram uma placa: “14 andares, duas vagas”.',
  cine: () => 'No estacionamento que já foi o cinema do bairro, a tela continua na parede, atrás das vans.',
  escola: () => 'A sua antiga escola mandou uma carta pedindo uma flauta. Uma só, para duzentas crianças.',
  casa: G => `Você abriu o jornal e viu uma foto de ${morador(G)[0].split(',')[0]} numa fila. A matéria era sobre a fila.`
};
const isca = (G, A) => {
  const s = st(G), i = s.is || [0, '']; if (G.me.age < 22 || G.year - i[0] < 4 || G.country !== 'BR') return '';
  const k = Object.keys(ISCA).find((z, n) => !i[1].includes(n) && podeOb(G, z) && rico(G) >= OB[z].min); if (!k || !CH(0.5)) return '';
  s.is = [G.year, i[1] + Object.keys(ISCA).indexOf(k)]; return `${ISCA[k](G)} (Carreira → ${A ? (s.cd ? `O caderno de ${A.n}` : `Falar com ${A.n}`) : 'Dinheiro para o bairro'})`;
};
const obras = G => (G.lg && G.lg.ob) || {};
const rico = G => B.netWorth(G) / (G.cpi || 1);
const podeOb = (G, k) => !obras(G)[k] && rico(G) >= OB[k].min * 0.5 && G.me.age >= 20;
const fazOb = async (G, k) => {
  const o = OB[k], v = P$(o.p); if (G.money < v) return { t: `Custa ${B.fmt(v)}, e isso não está na conta: está em outra coisa que você comprou.`, icon: o.i };
  if (!await UI().confirm(o.t + '?', `Custa ${B.fmt(v)}. Não dá lucro nenhum e não volta.`, 'Pagar', 'Agora não', o.i)) return null;
  if (!B.pay(v)) return { t: 'O banco pediu para você ligar em horário comercial.', icon: '🏦' };
  const s = st(G); s.ob = s.ob || {}; s.ob[k] = [G.year, 0, G.year]; B.stat('hap', 12); B.stat('karma', 8); const t = o.ok(G); B.memory({ fiado: 'Quitou o fiado da rua inteira', campo: 'Comprou o campinho e não construiu nada', cine: 'Reabriu o cinema do bairro', escola: 'Abriu uma escola de música de graça', casa: 'Fundou a Casa dos Artistas Cansados' }[k], o.i);
  return { t, icon: o.i, c: 'good big', keep: true };
};
// um ano sem nada
const semNada = async G => {
  const s = st(G), v = Math.max(P$(2e5), Math.round(Math.min(Math.max(0, G.money) * 0.06, P$(6e6))));
  if (!await UI().confirm('Cancelar tudo?', `Nada de show, filme ou disco até o ano que vem. As multas dão ${B.fmt(v)}. Em troca, dá para riscar do caderno mais de uma linha.`, 'Cancelar tudo', 'Deixa como está', '🧦')) return null;
  if (!B.pay(v)) return { t: 'Nem para cancelar sobrou.', icon: '💸' };
  s.sn = G.year; s.ny = G.year; G.yr.acts.grande = Math.max(G.yr.acts.grande || 0, B.BIG_MAX); B.stat('hap', 14); B.stat('hea', 9); const gente = [B.partner(), mae(G)].concat(B.kids()).filter(p => p && p.alive); gente.forEach(p => B.bond(p, 8));
  B.memory('Tirou um ano inteiro para não fazer nada', '🧦'); const p = gente[0];
  return { t: fp('nada', [`${s.a ? s.a.n + ' levou uma semana para cancelar o ano. ' : ''}Na primeira manhã, você acordou às cinco, de sapato. Na trigésima, ${p ? `${p.first} te achou no quintal, olhando uma formiga carregar uma folha. Sentou do lado.` : 'já sabia o nome de todos os cachorros da rua.'}`, `Você cancelou tudo e descobriu que a sua casa tem uma janela que dá para o poente. ${p ? `${p.first} já sabia. Estava lá com duas cadeiras.` : 'Pôs uma cadeira.'}`]), icon: '🧦', c: 'good big', keep: true };
};
const cheio0 = B.bigFull;
B.bigFull = function () { const G = B.G; return G && G.lg && G.lg.sn === G.year ? { t: 'Este ano você não faz nada. Está na agenda, à caneta.', icon: '🧦' } : cheio0.apply(this, arguments); };
// os lugares seguem a vida deles; o sósia também
B.on('year', G => {
  const s = G.lg; if (!s || G.dead) return; const a = s.a;
  if (a && !a.fim && idAg(G, a) >= 74) { a.fim = G.year; if (G.me.age < 95) B.log(`${a.n} se aposentou depois de ${B.anos(G.year - a.y0)} cuidando da sua agenda. Deixou o ano seguinte pronto e, no dia 14 de todos os meses, uma bolinha a lápis.`); }
  const ob = s.ob; let feito = false;
  if (ob && !B.away()) { const L = Object.keys(ob).filter(k => OB[k] && OB[k].L.length > ob[k][1] && G.year - ob[k][2] >= 4 + ob[k][1]); if (L.length && CH(0.4)) { const k = PK(L), t = OB[k].L[ob[k][1]]; feito = true; B.cor({ k: 'lg_ob', p: 3, fn: g0 => { ob[k][1]++; ob[k][2] = g0.year; return t(g0); } }); } }
  if (!feito && s.so && SOS[s.so[1]] && G.year - s.so[0] >= SOS[s.so[1]][0] && G.fame >= 45 && livre(G)) B.cor({ k: 'lg_so', p: 3, fn: g0 => { const c = SOS[s.so[1]]; s.so = [g0.year, s.so[1] + 1]; return c[1](g0, a ? `a ${a.n}` : 'à família'); } });
}, 79);

// ======================================================================
// A TELA: uma só, com a pessoa da agenda, o caderno e os lugares
// ======================================================================
const compro = G => { const n = Math.min(B.BIG_MAX, B.used('grande')), sn = st(G).sn === G.year; return sn ? 'Este ano está cancelado. Pode sentar.' : n >= B.BIG_MAX ? 'O ano lotou. Nem dormir cabe.' : n ? `${pl(n, 'compromisso grande', 'compromissos grandes')} este ano. ${n >= 5 ? 'Já dá para sentir no joelho.' : 'Ainda cabe gente.'}` : 'O ano ainda está em branco.'; };
const paginaHtml = (G, L, nome, fim) => `<div class="lg-cad" role="group" aria-label="Caderno"><h4>${esc(nome)}</h4>${L.map(l => `<div class="lg-l${l[5] ? ' ok' : ''}"><b>${l[0]}</b><p><span>${esc(faltaN(l).replace(/, em \d{4}$/, ''))}</span>${l[5] ? `<i>${l[1] === 'dela' ? 'refeita' : 'refeito'} em ${l[5]}</i>` : FALTAS[l[1]].m(l) ? `<i>${esc(FALTAS[l[1]].m(l))}</i>` : ''}</p></div>`).join('')}${fim ? `<p class="lg-f">${esc(fim)}</p>` : ''}</div>`;
const view = () => {
  const G = B.G, s = st(G), a = s.a, L = cadernoL(G), at = ativas(G), items = [], ab = L.filter(l => !l[5]), ja = s.ry === G.year && s.sn !== G.year;
  let top = '';
  if (a) top += `<div class="lg-ag"><span aria-hidden="true">${B.avatar ? B.avatar({ id: 'lg' + a.b, first: a.n, g: a.g, age: idAg(G, a), av: a.av || (a.av = (v => ({ skin: v.skin, hair: v.hair, style: v.style, eye: v.eye, glasses: true }))(B.avGen())), alive: true }) : ''}</span><div><h4>${esc(a.n)}</h4><p>${a.fim ? 'Aposentadoria merecida. Ainda liga no dia 14.' : `Cuida da sua agenda desde ${a.y0}. ${esc(compro(G))}`}</p></div></div>`;
  if (s.cd && L.length) top += paginaHtml(G, L, a ? `O caderno de ${a.n}` : 'O caderno', ab.length ? `${ab.length === 1 ? 'Falta uma' : `Faltam ${ab.length}`}. Dá para riscar uma por ano.` : 'Nada em aberto.');
  else if (a && L.length) items.push({ note: `${esc(a.n)} anda com um caderno de capa dura. Você perguntou o que tem dentro. “Ainda não terminei”, disse.` });
  if (s.cd && ab.length) { items.push({ h: 'Refazer o que faltou' }); ab.slice(0, 12).forEach(l => { const p = pes(G, l), m = p && !p.alive; items.push({ icon: FALTAS[l[1]].i, t: cap(faltaN(l)), s: ja ? 'No ano que vem' : m ? `${l[3]} não está mais aqui. Dá para ir assim mesmo` : p ? `${l[3]}, ${B.anos(p.age)} hoje` : `De ${l[0]}`, dis: ja, fn: ja ? null : () => UI().act(() => riscar(G, l)) }); }); }
  const vis = Object.keys(OB).filter(k => podeOb(G, k)), tem = Object.keys(obras(G)).filter(k => OB[k]);
  if (vis.length || tem.length) items.push({ h: 'O que dá para fazer com esse dinheiro' });
  vis.forEach(k => items.push({ icon: OB[k].i, t: OB[k].t, s: `${B.fmt(P$(OB[k].p))} · ${OB[k].s}`, fn: () => UI().act(() => fazOb(G, k)) }));
  tem.forEach(k => items.push({ note: `${OB[k].i} ${{ fiado: 'O fiado da rua está pago', campo: 'O campinho é seu, e de quem chegar primeiro', cine: 'O cinema do bairro está aberto', escola: 'A escola de música está aberta', casa: 'A Casa dos Artistas Cansados está aberta' }[k]}, desde ${obras(G)[k][0]}.` }));
  if (at.length >= 1 && s.sn !== G.year && !G.prison && (a || G.fame >= 50)) { items.push({ h: 'Descansar' }); items.push(s.ny && G.year - s.ny < 5 ? { note: 'Você já tirou um ano inteiro há pouco tempo. A formiga ainda lembra.' } : { icon: '🧦', t: 'Um ano sem nada', s: 'Cancelar tudo, pagar as multas e ficar', fn: () => UI().act(() => semNada(G)) }); }
  return { title: a ? `A agenda de ${G.me.first}` : 'Dinheiro para o bairro', top, items };
};
LG.view = view;
B.addMenu('career', { id: 'lg_agenda', order: 8, min: 16, cond: G => !G.prison && ((G.lg && (G.lg.a || G.lg.ob)) || (G.me.age >= 25 && rico(G) >= 8e6)), item: G => {
  const s = G.lg || {}, a = s.a, ab = cadernoL(G).filter(l => !l[5]).length;
  return a ? { icon: '📓', t: s.cd ? `O caderno de ${a.n}` : `Falar com ${a.n}`, s: s.cd && ab ? `${ab === 1 ? 'Uma linha em aberto' : `${ab} linhas em aberto`}` : 'Quem cuida da sua agenda', go: true, busca: 'agenda caderno lista descanso férias campinho cinema escola casa doar gastar', fn: () => UI().push(view) } : { icon: '🥅', t: 'Dinheiro para o bairro', s: 'Campinho, cinema do bairro, escola de música', go: true, busca: 'gastar doar campinho cinema escola casa fiado', fn: () => UI().push(view) };
} });

// ======================================================================
// QUEM HERDA: os lugares continuam, e o caderno aparece numa gaveta
// ======================================================================
B.on('newLife', (g0, legacy, old) => {
  const G = B.G, o = old && old.lg; if (!legacy || !o) return;
  const s = {}; if (o.ob && Object.keys(o.ob).length) { s.ob = JSON.parse(JSON.stringify(o.ob)); s.hx = old.me.first; }
  const l = (Array.isArray(o.l) ? o.l : []).filter(z => ['festa', 'peca'].includes(z[1]) && z[3] === G.me.first)[0];
  if (l && o.a) s.hc = [l[0], l[1], l[4], l[5] || 0, old.me.first, old.me.g, o.a.n];
  if (Object.keys(s).length) G.lg = s;
}, 62);
EV({ id: 'lg_heranca', min: 10, max: 90, p: 0.5, icon: '📓', cond: G => livre(G) && !!(G.lg && G.lg.hc), title: 'Um caderno de capa dura',
  text: G => { const h = G.lg.hc, pai = h[5] === 'f' ? 'da sua mãe' : 'do seu pai'; return `Na gaveta ${pai} tinha um caderno com a letra de ${h[6]}. São as coisas a que ${h[4]} não foi. Em ${h[0]}: “${h[1] === 'festa' ? `a festa de ${h[2]} anos de ${G.me.first}` : `a peça em que ${G.me.first} era ${PAPEL[h[2]]}`}”. ${h[3] ? `Está riscada com tanta força que marcou a folha de baixo.` : 'É a única linha com a página amassada, de tanto abrir ali.'}`; },
  choices: [
    { t: G => (G.lg.hc[3] ? 'Passar o dedo na marca' : 'Riscar você mesm' + B.o()), fx: G => { const h = G.lg.hc; delete G.lg.hc; B.stat('hap', 8); B.memory(`Achou o caderno de ${h[4]}`, '📓'); return { t: h[3] ? `O risco no caderno de ${h[6]} marcou até o outro lado da folha. Dá para ler ao contrário, e você leu.` : `Você riscou a sua linha no caderno de ${h[6]}, de caneta azul. A tinta falhou no meio e você passou de novo, com calma.` }; } },
    { t: G => (G.lg.hc[1] === 'festa' ? 'Fazer um bolo com o número certo' : 'Fazer a peça de novo, na sala'), fx: G => { const h = G.lg.hc; delete G.lg.hc; B.stat('hap', 10); B.memory(`Fez a festa que ficou no caderno de ${h[4]}`, '🎂'); return { t: h[1] === 'festa' ? `Você fez a festa que faltou no caderno de ${h[6]}: um ${h[2]} no meio do bolo e a sua idade de agora em volta, em velinha pequena. Sobrou uma fatia, e ninguém quis comer essa.` : `Você fez na sala a peça que ficou no caderno de ${h[6]}, sem plateia, e agradeceu para uma cadeira.`, c: 'good' }; } },
    { t: 'Guardar na mesma gaveta', fx: G => { const h = G.lg.hc; delete G.lg.hc; return { t: `Você pôs o caderno de ${h[6]} de volta na gaveta, virado do mesmo jeito. Ela emperrou, como sempre fez.` }; } }
  ] }, { max: 1, tema: '' });

// ======================================================================
// A DESPEDIDA
// ======================================================================
B.DEATH.push({ id: 'lg', order: 47, html: G => {
  const s = G.lg; if (!s) return ''; const L = cadernoL(G), ob = Object.keys(s.ob || {}).filter(k => OB[k] && !s.hx), n = L.filter(l => l[5]).length; let h = '';
  if (s.a && L.length >= 3) h += paginaHtml(G, L, `O caderno de ${s.a.n}`, n === L.length ? 'Tudo riscado.' : n ? `${n} de ${L.length}. ${n >= L.length / 2 ? 'Deu tempo de bastante coisa.' : 'As outras ficaram para depois.'}` : s.cd ? 'Nenhuma riscada.' : `${s.a.n} nunca chegou a mostrar.`);
  if (ob.length) h += `<p class="lg-ob">${ob.map(k => `${OB[k].i} ${esc({ fiado: 'Na mercearia, a página nove do caderno continua arrancada.', campo: 'O campinho amanheceu cheio. Jogaram com uma trave a menos, em sinal de respeito.', cine: 'No cinema do bairro, a sessão de quinta foi de graça.', escola: 'Duzentas flautas tocaram ao mesmo tempo. Quase juntas.', casa: 'Na Casa dos Artistas Cansados, deixaram o controle remoto em cima da sua cadeira.' }[k])}`).join('<br>')}</p>`;
  if (s.so && s.so[1] >= 1) h += `<p class="lg-ob">👥 No velório, levaram um susto: você entrou pela porta, assinou o livro e chorou bastante. Era o seu sósia.</p>`;
  return h;
} });

if (B.css) B.css(`
.lg-ag{display:flex;gap:12px;align-items:center;margin:2px 0 12px}
.lg-ag>span{flex:0 0 58px;width:58px;height:58px;border-radius:50%;overflow:hidden;background:var(--bg2)}
.lg-ag>span svg{width:58px;height:58px;display:block}
.lg-ag h4{margin:0 0 2px;font-size:18px}
.lg-ag p{margin:0;color:var(--tx2);font-size:15px;line-height:1.35}
.lg-cad{margin:0 0 14px;padding:14px 14px 12px 40px;border-radius:6px 14px 14px 6px;color:#2b2a33;background:linear-gradient(90deg,transparent 30px,#e58a8a 30px,#e58a8a 31px,transparent 31px),#fdf8e6;border:1px solid #d9cfa8;border-left:10px solid #2d3a5c;text-align:left}
.lg-cad h4{margin:0 0 8px;font-size:18px;color:#2d3a5c}
.lg-l{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid #cfd8e6}
.lg-l b{flex:0 0 40px;font-size:14px;color:#6a6550;padding-top:2px}
.lg-l p{margin:0;font-size:16px;line-height:1.35}
.lg-l i{display:block;font-size:14px;color:#5b5a66}
.lg-l.ok span{text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:#2455b5}
.lg-l.ok i{color:#2455b5}
.lg-f{margin:10px 0 0;font-weight:700;font-size:15px;color:#2d3a5c}
.lg-ob{margin:10px 0;line-height:1.5}
`);
Object.assign(LG, { EV, livre, mus, mae, suaMae, cadernoL, faltaN, contrata, falta, presentes, poe, riscar, OB, obras, vivo, bloco, crianca });
})();
