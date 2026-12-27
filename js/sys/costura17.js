/* BoboLife — Costura da 17: os sete brinquedos novos (orelhão, história de dormir, foto, nota de vinte, mesas, SAC, tratado de irmãos) se encontram entre si e com os da 16.
   CARREGAR logo depois de costura.js. O motor é o de lá (CZ.mais registra): cada encontro sai uma vez por vida, a sorte vem do hash da vida, nada muda número nenhum.
   Aqui ficam: 1) R, os leitores do estado dos sete, um por pacote, com guarda; 2) os textos por lugar; 3) os ganchos nas telas que costura.js não tocava. As falas do outro lado estão em costura_txt.js.
   c.or orelhão · c.ni história · c.oh última foto · c.tk última festa · c.nn última ligação ao SAC · c.im tratado em vigor · c.vt a nota de vinte já passou por aqui */
'use strict';
(function () {
const B = window.B, S = B && B.sys, CZ = S && S.costura, X = S && S.costuraTxt; if (!CZ || !CZ.mais || !X) return;
const seg = (f, r) => { try { const v = f(); return v == null ? r : v; } catch (e) { return r; } }, arr = v => (Array.isArray(v) ? v : []), cap = s => s.charAt(0).toUpperCase() + s.slice(1), LIMPO = /[%{}<>|[\]~]|undefined/;
const art = (p, x) => (/^(os?|as?) /.test(x) ? p + x : (p === 'n' ? 'em ' : 'de ') + x), de = x => art('d', x), o = P => (P.g === 'f' ? 'a' : 'o'), ele = P => (P.g === 'f' ? 'ela' : 'ele'), Ele = P => cap(ele(P)), eu = c => (c.f ? 'a' : 'o'), doisQ = (a, b) => (a.g === 'f' && b.g === 'f' ? 'as duas' : 'os dois'), doisP = (c, P) => (c.f && P.g === 'f' ? 'as duas' : 'os dois'), doisV = (c, P) => (c.f && P.g === 'f' ? 'vocês duas' : 'vocês dois');
const pess = p => p && p.first && { id: p.id, n: B.first(p), g: p.g, a: p.age, rel: p.rel, p }, vivo = p => p && p.alive !== false && !p.away && !p.prison, npc = (G, i) => G.npcs.find(p => p && p.id === i), junto = p => seg(() => B.perto(p), true);
const br = G => (G.country || 'BR') === 'BR' && (!S.exterior || !S.exterior.fora || !S.exterior.fora(G)), nasc = G => G.birthYear;

// ==== 1. O QUE CADA UM TEM PARA CONTAR
const R = {
  or: G => { const s = G.or, T = S.orelhaoTxt; if (!s || !s.ok || !T || !T.OBJ[s.t] || !(s.y <= G.year)) return null; return { n: T.OBJ[s.t], rua: s.t === 'orelha', y: s.y, a: s.y - nasc(G), an: G.year - s.y, v: !!s.v }; },
  ni: G => { const s = G.ni, NI = S.ninar, L = s && arr(s.v); if (!L || !L.length || !NI || !NI.pecas) return null; const v = L[L.length - 1], q = NI.pecas(v, G); if (!q || !q.h || LIMPO.test(q.h + q.uj)) return null; const k = L.filter(z => z.w && z.w[3] === 'eu' && z.k).pop(), p = k && npc(G, k.k[0]), y0 = Math.min(...L.map(z => z.y || G.year)); return { h: q.h, dh: q.dh, hn: q.hn, u: q.uh, uj: q.uj, jn: q.jn, dj: q.dj, jk: v.j, g: q.g, jg: q.jg, y: y0, an: G.year - y0, n: L.length, ko: vivo(p) ? pess(p) : null, contei: !!k }; },
  oh: G => { const OH = S.foto, L = OH && OH.batidas ? OH.batidas(G) : []; if (!L.length) return null; const f = L[L.length - 1], P = arr(G.oh.p), Z = OH._t.lista(f).map(e => ({ r: P[e[0]], s: e[1], c: e[2] })).filter(z => z.r && z.r[1]), e0 = Z.find(z => z.r[0] === 'me'), vi = Z.filter(z => z.r[0] !== 'me' && vivo(npc(G, z.r[0]))).map(z => ({ id: z.r[0], n: z.r[1], g: z.r[2], c: z.c, a: npc(G, z.r[0]).age, s: z.s }));
    return { y: f.y, an: G.year - f.y, l: f.l || '', t: seg(() => OH.titulo(G, f), 'A foto da família'), np: Z.length, vi, pis: vi.filter(z => z.c === 'p')[0] || null, ab: vi.filter(z => z.c !== 'p'), eu: e0 ? e0.c : '', eus: e0 ? e0.s : '', todos: Z.map(z => z.r[0]), n: L.length }; },
  tk: G => { const s = G.tk, TK = S.mesa, h = s && arr(s.h)[arr(s.h).length - 1]; if (!h || !h[4] || !TK || !TK.festa) return null; const fx = i => seg(() => TK.festa(G, { y: h[0], k: h[1], K: h[2], i: h[3] }, i), ''), par = t => { const r = arr(s.r).filter(r => r[2] === t).pop(), a = r && npc(G, r[0]), b = r && npc(G, r[1]); return vivo(a) && vivo(b) && a.first !== b.first ? { A: pess(a), B: pess(b), y: r[3] } : null; }; const na = fx(1); return na && { ap: h[4], y: h[0], an: G.year - h[0], k: h[1], na, da: fx(2), br: par('br'), nm: par('na'), par }; },
  nn: G => { const NN = S.sac, L = G.nn && arr(G.nn.l), l = L && L[L.length - 1]; if (!l || !(l.y <= G.year) || !NN || !NN.X || !NN.X.E[l.e]) return null; const nm = NN.X.E[l.e].n, ax = l.e === 'ba' ? 'o' : 'a'; return { e: ax + ' ' + nm, d: 'd' + ax + ' ' + nm, nm, y: l.y, an: G.year - l.y, f: l.f, m: l.m || 0, p: NN.prot(G, l), p4: NN.prot(G, l).slice(-4), lei: (G.nn.u && G.nn.u.leilao) || 0 }; },
  im: G => { const t = G.im && G.im.t, T = arr(S.irmaosTrato), d = t && T.find(z => z.k === t.k), p = d && npc(G, t.i); if (!vivo(p)) return null; const n = d.n.replace('%w', t.w || ''); if (/%/.test(n) || (/%w/.test(d.n) && !t.w)) return null; return { k: d.k, n, w: t.w || '', y: t.y0 || t.y, an: G.year - (t.y0 || t.y), P: pess(p), sg: seg(() => B.SIGNOS[S.signo.de(p)][0], '') }; },
  vt: G => br(G) && !!S.nota && !!(G.vt === 1 || (G.evDone && G.evDone.vt_linha != null)), vtl: (G, c) => c.vt && !!(G.evDone && G.evDone.vt_linha != null)
};

// ==== 2. OS TEXTOS. E = [id, lugar, pacotes, (c, x) => texto ou nada]
const E = [], T = (id, onde, pk, f, g) => E.push([id, onde, pk, f, g]), D = (id, pk, f) => T(id, 'diario', pk, f), dir = c => c.car && !c.moto && c.a >= 18, crianca = c => c.fi && c.fi.a < 12 ? c.fi : null;

// ---- o diário (disputa a mesma vaga da costura: não acrescenta linha)
D('d7_volta', 'ninar,carro', c => dir(c) && c.ni && crianca(c) && `No carro, ${c.fi.n} pediu a história ${c.ni.dh}. Faltava um quarteirão para chegar. Você deu três voltas no bairro, porque ${c.ni.h} ainda não tinha jantado.`);
D('d7_folha', 'sac,planta', c => c.nn && c.pl && c.nn.m > 9 && `Depois de ${c.nn.m} minutos da música de espera ${c.nn.d} no viva-voz, ${c.pl.n} tinha uma folha nova. Virada para o telefone.`);
D('d7_vez', 'sac,baralho', c => c.nn && c.bj && c.a >= 18 && `Você ficou na espera ${c.nn.d} com o truco em andamento. A gravação disse “a sua vez está chegando”, e ${c.bj.n} jogou.`);
D('d7_transito', 'sac,carro', c => c.nn && dir(c) && `Parad${eu(c)} no trânsito, você ligou para ${c.nn.e} no viva-voz. O carro do lado conhecia a música de espera e cantou até o sinal abrir.`);
D('d7_terca', 'orelhao,sac', c => c.or && c.or.rua && c.nn && `O orelhão da esquina ligou para você uma vez só, em ${c.or.y}. ${cap(c.nn.e)} liga toda terça.`);
D('d7_janela', 'irmaos,carro', c => dir(c) && c.im && c.im.k === 'janela' && `Você foi buscar ${c.im.P.n} de carro. ${Ele(c.im.P)} já veio correndo do portão, por causa do tratado da janela, que é de ${c.im.y}. O carro estava vazio.`);
D('d7_lugar', 'irmaos,mesa', c => c.im && c.im.k === 'lugar' && c.tk && !/^(fir|for)$/.test(c.tk.k) && `Você se levantou para o brinde ${c.tk.na}, e ${c.im.P.n} sentou na sua cadeira. Levantou, perdeu o lugar. O tratado é de ${c.im.y}, e os advogados eram ${doisV(c, c.im.P)}.`);
D('d7_dedos', 'irmaos,foto', c => c.im && c.im.k === 'dedos' && c.oh && c.oh.todos.includes(c.im.P.id) && `Com uma lupa, dá para ver a mão de ${c.im.P.n} na foto de ${c.oh.y}. Os dedos estão cruzados. Foi no dia em que ${ele(c.im.P)} prometeu devolver a furadeira.`);
D('d7_esconde', 'irmaos,foto', c => c.im && c.im.k === 'esconde' && c.oh && !c.oh.todos.includes(c.im.P.id) && `${c.im.P.n} não aparece na foto da família de ${c.oh.y}. Você demorou a entender: ninguém nunca disse que o esconde-esconde tinha acabado.`);
D('d7_luz', 'irmaos,ninar', c => c.im && c.im.k === 'luz' && c.ni && c.im.P.a > 14 && `${c.im.P.n} não conseguia dormir e ligou. Você contou a história ${c.ni.dh} pelo telefone. No fim ficaram ${doisP(c, c.im.P)} em silêncio, na linha. Quem falar por último apaga a luz.`);
D('d7_final', 'irmaos,ninar', c => c.im && c.im.k === 'final' && c.ni && crianca(c) && `${c.im.P.n} veio ouvir a história ${c.ni.dh} e pediu para você não contar o final. É tratado. ${c.fi.n}, que não assinou nada, contou.`);
D('d7_senha', 'irmaos,sac', c => c.im && c.im.k === 'senha' && c.nn && c.a >= 18 && `${cap(c.nn.e)} pediu a sua palavra de segurança. Você não lembrava de ter criado uma e disse a senha do quarto de vocês, a de ${c.im.y}. “${cap(c.im.w)}. Confere”, disse a voz.`);
D('d7_engano', 'orelhao,irmaos', c => c.or && c.im && c.im.P.a > 16 && c.a > 16 && `Você finalmente contou a ${c.im.P.n} da ligação de ${c.or.y}. ${Ele(c.im.P)} ficou séri${o(c.im.P)} e disse que ${c.or.n} também tocou para ${ele(c.im.P)}. Era engano. Queriam a farmácia.`);
D('d7_ponto', 'ninar,mesa', c => c.ni && c.tk && c.tk.an > 0 && c.ni.y < c.tk.y && c.a >= 18 && `No ponto de ônibus, um menino que você não conhece contava a história ${c.ni.dh}. Aprendeu embaixo de uma mesa, ${c.tk.na}. O final dele é melhor.`);
D('d7_cade', 'ninar,foto', c => c.ni && c.oh && crianca(c) && `${c.fi.n} procurou ${c.ni.h} na foto da família e não achou. Você disse que estava atrás do sofá. Agora tem que estar em todas.`);
D('d7_retrato', 'foto,planta', c => c.oh && c.pl && c.pl.y <= c.oh.y && c.oh.an > 1 && `Você comparou a foto da família de ${c.oh.y} com a sala. Todo mundo piorou um pouco. ${cap(c.pl.n)} cresceu.`);
D('d7_recorte', 'foto,rotulo', c => c.oh && c.pr && c.pr.st === 'p' && c.pr.k !== 'k' && c.oh.eu === '.' && c.oh.vi[0] && `Precisaram de uma foto sua para o rótulo novo de “${c.pr.n}”. A única de olho aberto é a da família. Cortaram ${c.oh.vi[0].n}, mas deixaram o ombro.`);
D('d7_marca', 'foto,treinador', c => c.oh && c.oh.np > 4 && c.td && c.td.at && c.td.au && `${c.td.au} levou a foto da sua família para o vestiário, como exemplo de marcação por zona: ${c.oh.np} pessoas, e nenhuma olhando para a bola.`);
D('d7_pontas', 'mesa,treinador', c => c.tk && c.td && c.td.at && c.td.t >= 0 && `Você montou o time do jeito que montou as mesas ${c.tk.da}: quem não se fala, longe. O jogo foi inteiro pelas pontas.`);
D('d7_carona', 'mesa,carro', c => dir(c) && c.tk && c.tk.nm && c.tk.an > 0 && c.tk.an < 12 && `${c.tk.nm.A.n} e ${c.tk.nm.B.n}, que se acharam ${c.tk.na}, pediram carona. Foram ${doisQ(c.tk.nm.A, c.tk.nm.B)} no banco de trás. Você nunca prestou tanta atenção no trânsito.`);
D('d7_cruzou', 'mesa,sac', c => c.tk && c.tk.br && c.nn && c.tk.an > 0 && `A linha ${c.nn.d} cruzou, e ${c.tk.br.A.n} e ${c.tk.br.B.n}, que não se falam desde ${c.tk.da.replace(/^d/, '')}, caíram na mesma espera. Quarenta minutos. Já sabem a música em duas vozes e continuam sem se falar.`);
D('d7_vinte', 'nota,ninar', c => c.vt && c.ni && c.ni.jk && crianca(c) && c.fi.a > 4 && `${c.fi.n} perguntou quanto custa ${c.ni.uj} para ${c.ni.h} da história. Você chutou: vinte. De manhã tinha uma nota de vinte, remendada com durex, embaixo do seu travesseiro.`);
D('d7_divida', 'nota,irmaos', c => c.vt && c.im && c.im.P.a > 17 && c.a > 17 && `${c.im.P.n} pagou os vinte que devia a você desde ${c.im.y}. A nota tem durex e um canto mordido. ${Ele(c.im.P)} jura que é a mesma.`);
D('d7_envelope', 'nota,mesa', c => c.vt && c.tk && /^(cas|bod|niv)$/.test(c.tk.k) && c.tk.an < 9 && `Arrumando a gaveta, você achou o último envelope ${c.tk.da}. Sem nome. Dentro, uma nota de vinte remendada com durex. Você pegou a lista das mesas e está investigando.`);
D('d7_ligou', 'orelhao,ninar', c => c.or && c.or.rua && c.ni && crianca(c) && `${c.fi.n} quis saber se ${c.ni.h} da história tem telefone. Você disse que atende no orelhão da esquina. Agora vocês passam lá todo dia, para perguntar se ${c.ni.g === 'f' ? 'ela' : 'ele'} ligou.`);
D('d7_ocupado', 'orelhao,afilhado', c => c.or && c.or.rua && !c.or.v && c.af && c.af.a > 3 && c.af.a < 13 && c.a >= 18 && `${c.af.n} nunca tinha visto um orelhão. Procurou onde carrega. Depois encostou o fone no ouvido, ouviu um pouco e avisou que estava ocupado.`);
D('d7_astro', 'orelhao,signo', c => c.or && c.sg && !c.or.v && c.a > 15 && `O horóscopo de ${c.sg} mandou atender o telefone sem medo. Você olhou ${c.or.n} por um tempo, de longe, com medo.`);
D('d7_imita', 'sac,afilhado', c => c.nn && c.af && c.af.a > 9 && c.af.a < 30 && c.a > 25 && `${c.af.n} ligou para ${c.nn.e} no seu lugar, imitando a sua voz. Perguntaram a data de nascimento, o nome da sua mãe e o motivo do cansaço. ${Ele(c.af)} acertou tudo.`);

// ---- o truco: a fala de quem senta (x.P) e a última linha
const J = (id, pk, f) => T(id, 'truco_abre', pk, f), Z = (id, pk, f) => T(id, 'truco_fim', pk, f), outro = (r, P) => (r && (r.A.id === P.id ? r.B : r.B.id === P.id ? r.A : null));
J('j7_im', 'irmaos,baralho', (c, x) => c.im && c.im.P.id === x.P.id && `Regra nossa, de ${c.im.y}: ${c.im.n}. Vale no truco também. Não me olha assim.`);
J('j7_br', 'mesa,baralho', (c, x) => { const q = c.tk && outro(c.tk.br, x.P); return q && `Só jogo se ${q.n} não vier. Você sabe por quê. Foi você que fez as mesas.`; });
J('j7_na', 'mesa,baralho', (c, x) => { const q = c.tk && outro(c.tk.nm, x.P); return q && `Uma partida só, que ${q.n} está me esperando. Reclama com quem fez as mesas.`; });
J('j7_oh', 'foto,baralho', (c, x) => c.oh && c.oh.pis && c.oh.pis.id === x.P.id && x.P.a > 7 && `Na foto de ${c.oh.y} eu não pisquei. Eu estava escondendo o jogo.`);
J('j7_ni', 'ninar,baralho', (c, x) => c.ni && x.P.a > 5 && x.P.a < 14 && c.a > 17 && `Se eu ganhar, você conta a ${c.ni.dh}. Se eu perder, conta também, mas sem as vozes.`);
J('j7_nn', 'sac,baralho', (c, x) => c.nn && x.P.a > 17 && c.a > 17 && `Celular na mesa, virado para baixo. Se for ${c.nn.e}, quem atender perde três pontos.`);
J('j7_or', 'orelhao,baralho', (c, x) => c.or && c.or.rua && x.P.a > 15 && 'Tirei o orelhão da esquina do gancho e perguntei quem ganha hoje. Ficou mudo, mas de um jeito que eu gostei.');
J('j7_vt', 'nota,baralho', (c, x) => c.vt && x.P.a > 17 && c.a > 17 && 'Eu ia apostar esta nota de vinte, mas olha o estado. Tem mais durex do que dinheiro. Vou apostar um biscoito.');
Z('z7_im', 'irmaos,baralho', (c, x) => c.im && c.im.P.id === x.P.id && c.im.k === 'dedos' && x.w === 1 && `${x.P.n} mostrou a outra mão, a que estava embaixo da mesa. Dedos cruzados desde a primeira carta. Pelo tratado, não valeu.`);
Z('z7_nn', 'sac,baralho', (c, x) => c.nn && x.w === 1 && x.P.a > 13 && `${x.P.n} exigiu o protocolo da partida. Você deu o único que sabe de cor, ${c.nn.p}. ${Ele(x.P)} anotou e disse que vai reclamar.`);
Z('z7_ni', 'ninar,baralho', (c, x) => c.ni && x.w === 0 && x.P.a > 5 && x.P.a < 14 && c.a > 17 && `${x.P.n} cobrou na hora. Você contou a história ${c.ni.dh} ali mesmo, com as cartas. ${cap(c.ni.h)} era o rei de paus.`);
Z('z7_oh', 'foto,baralho', (c, x) => c.oh && c.oh.n > 1 && x.mora && 'Tiraram uma foto para registrar o placar. Quem ganhou saiu de olho fechado. É a família inteira.');

// ---- a estrada
const V = (id, pk, f) => T(id, 'viagem', pk, f);
V('v7_ni', 'ninar,carro', c => c.ni && crianca(c) && `A história ${c.ni.dh} foi da garagem até a divisa. ${c.fi.n} dormiu no segundo quilômetro. Você terminou assim mesmo, porque queria saber.`);
V('v7_im', 'irmaos,carro', c => c.im && c.im.k === 'mar' && `Depois da última curva você gritou “mar!”, sem ninguém para ouvir. No mesmo minuto chegou uma mensagem de ${c.im.P.n}: “sozinh${eu(c)} não vale”.`);
V('v7_or', 'orelhao,carro', c => c.or && 'Num posto abandonado tinha um orelhão. Você diminuiu, abriu o vidro e ficou ouvindo um pouco. Só grilo.');
V('v7_oh', 'foto,carro', c => c.oh && c.oh.an < 15 && 'Pararam num mirante para tirar uma foto. Saiu metade do vale e um dedo inteiro.');
V('v7_nn', 'sac,carro', c => c.nn && `O celular só teve sinal uma vez em duzentos quilômetros. Era ${c.nn.e}.`);

// ---- a feira
const F = (id, onde, pk, f) => T(id, 'f_' + onde, pk, f);
F('f7_chao', 'ceu', 'nota,feira', c => c.vt && c.a > 9 && 'Logo na entrada tem uma nota de vinte no chão, com durex. Duas pessoas estão pisando nela, uma em cada ponta, falando do tempo.');
F('f7_carinho', 'ceu', 'orelhao,feira', c => c.or && c.or.rua && 'No caminho, você passou pelo orelhão da esquina e deu dois tapinhas nele, como quem cumprimenta um cavalo.');
F('f7_troco', 'jul', 'nota,feira', c => c.vt && ['O troco é esta de vinte. Está remendada, mas já foi a um casamento.', 'Tem durex, um canto mordido e um recado de amor quase apagado.']);
F('f7_moeda', 'prof', 'irmaos,feira', c => c.im && c.im.k === 'moeda' && ['Moeda furada. Não vale nada. Por isso mesmo é cara.', `É igual à que você e ${c.im.P.n} trocam todo Natal. Você apalpou o bolso. A de vocês estava lá.`]);
F('f7_familia', 'prof', 'foto,feira', c => c.oh && c.oh.np > 2 && [`Retrato de família, autor desconhecido. ${c.oh.np} figuras. Nota-se que ninguém foi avisado.`, `É a foto da sua família, a de ${c.oh.y}. A moldura é outra.`]);
F('f7_fio', 'ult', 'sac,feira', c => c.nn && ['É o último telefone com fio que existe. Liguei ontem, para testar.', `Ele ainda está na espera ${c.nn.d}. Pediu para você falar baixo.`]);
F('f7_ficha', 'ult', 'orelhao,feira', c => c.or && c.or.rua && !c.or.v && ['Ficha de orelhão. É a última. Dá para três perguntas, se a pessoa não perguntar da família.', 'Você não tinha contado nada para ele.']);
F('f7_falecido', 'vo', 'ninar,feira', c => c.ni && [`O meu falecido também contava uma que tinha ${c.ni.u}. Só que a dele acabava, né, bem?`, 'O falecido faz que sim. Faltou o final na sua, e os dois sabem.']);
F('f7_cadeira', 'casal', 'mesa,feira', c => c.tk && [`“Essa cadeira é daquela festa ${c.tk.ap}.” “Qual?” “A que puseram a gente do lado do banheiro.”`, 'Os dois olharam para você.']);
F('f7_pose', 'cao', 'foto,feira', c => c.oh && ['O cachorro senta, vira o focinho de lado e segura a pose. O homem do jornal também.', 'Ficaram sabendo que você tira foto de família.']);

// ---- o treino, a planta, o signo
const N = (id, pk, f) => T(id, 'treino', pk, c => c.td && c.td.au && f(c)), P = (id, pk, f) => T(id, 'planta', pk, f), G7 = (id, pk, f) => T(id, 'signo', pk, f);
N('n7_ni', 'ninar,treinador', c => c.ni && `${c.td.au} anotou: “A preleção começou com ‘era uma vez’. Dois dormiram. Os outros querem saber ${de(c.ni.h)}.”`);
N('n7_im', 'irmaos,treinador', c => c.im && `${c.td.au} anotou: “Pedi a regra do impedimento. Respondeu com uma que tem com ${c.im.P.n} desde ${c.im.y}: ${c.im.n}.”`);
N('n7_nn', 'sac,treinador', c => c.nn && `${c.td.au} anotou o número que você gritou da beira do campo, achando que era jogada ensaiada. Era o protocolo ${c.nn.d}.`);
N('n7_tk', 'mesa,treinador', c => c.tk && `${c.td.au} anotou: “Dividiu o elenco em mesas. O banco ficou perto da cozinha e não reclamou.”`);
P('p7_ni', 'ninar,planta', c => c.ni && `Você contou a história ${c.ni.dh} para a planta. Ela não interrompeu nenhuma vez. Fez falta.`);
P('p7_nn', 'sac,planta', c => c.nn && c.a > 17 && `O telefone está ao lado do vaso, no viva-voz. ${cap(c.nn.e)} agradece por vocês aguardarem.`);
P('p7_oh', 'foto,planta', c => c.oh && c.oh.an > 0 && `Você mostrou a ela a foto da família de ${c.oh.y}. Ela é a única da casa que nunca pisca.`);
G7('g7_im', 'irmaos,signo', c => c.im && c.im.sg && c.im.an > 4 && `Pelo mapa, ${c.sg} e ${c.im.sg} não conseguem manter um acordo. O seu com ${c.im.P.n} já tem ${B.anos(c.im.an)}.`);
G7('g7_nn', 'sac,signo', c => c.nn && c.a > 17 && `Para resolver qualquer coisa com ${c.nn.e}, os astros pedem de cinco a sete anos úteis.`);
G7('g7_or', 'orelhao,signo', c => c.or && !c.or.v && c.a > 24 && `O seu número da sorte é ${c.or.y}. Dá para discar.`);

// ---- a prova sobre você
const Q = (id, pk, f) => T(id, 'prova', pk, f), hs = (s, n) => { let h = 7; for (const k of String(s)) h = (Math.imul(h, 33) + k.charCodeAt(0)) >>> 0; return ((h ^ (h >>> 11)) >>> 0) % n; }, id = (c, y) => y - c.y + c.a;
const mexe = (p, k) => p.slice(0, 5) + p.slice(5).replace(/\d/g, (d, i) => (+d + k * (i + 3) + (i % 3)) % 10);
Q('q7_prot', 'sac,prova', (c, N) => c.nn && { g: 'solto', t: `Que número de protocolo ${N} sabe de cor?`, c: c.nn.p, f: [1, 2, 3, 4].map(k => mexe(c.nn.p, k)), a: id(c, c.nn.y) });
Q('q7_min', 'sac,prova', (c, N) => c.nn && c.nn.m > 4 && { g: 'solto', t: `Quanto tempo ${N} ficou na linha com ${c.nn.e}?`, c: `${c.nn.m} minutos`, f: ['Onze segundos', 'Uma novela inteira', 'Um dia e uma noite', 'Ainda está'], a: id(c, c.nn.y) });
Q('q7_im', 'irmaos,prova', (c, N) => { if (!c.im) return null; const L = S.irmaosTrato.filter(z => z.k !== c.im.k && !/%w/.test(z.n)).map(z => cap(z.n)), i = hs(N + c.im.y, L.length); return { g: 'solto', t: `Qual é o tratado de ${N} com ${c.im.P.n}?`, c: cap(c.im.n), f: [0, 5, 9, 13].map(k => L[(i + k) % L.length]), a: id(c, c.im.y) }; });
Q('q7_ni', 'ninar,prova', (c, N) => c.ni && c.a > 14 && { g: 'solto', t: `De quem é a história de dormir da casa de ${N}?`, c: cap(de(c.ni.u)), f: ['De uma girafa com torcicolo', 'De um pirata que enjoa', 'De um dragão que não come carne', 'De uma foca com medo de água'], a: id(c, c.ni.y) });
Q('q7_tk', 'mesa,prova', (c, N) => { if (!c.tk) return null; const L = S.mesa.X.AP.map(z => z[0]).filter(z => z !== c.tk.ap && !/%/.test(z)), i = hs(N + c.tk.y, L.length); return { g: 'solto', t: `Como a família chama a festa em que ${N} arrumou as mesas?`, c: `A festa ${c.tk.ap}`, f: L.concat(L).slice(i, i + 4).map(z => `A festa ${z}`), a: id(c, c.tk.y) }; });
Q('q7_oh', 'foto,prova', (c, N) => { const h = c.oh; if (!h || !h.pis || h.vi.filter(z => z.c === 'p').length > 1 || h.ab.length < 3) return null; return { g: 'solto', t: `Na foto da família de ${N}, em ${h.y}, quem saiu de olho fechado?`, c: h.pis.n, f: h.ab.map(z => z.n).filter((n, i, A) => n !== h.pis.n && A.indexOf(n) === i).slice(0, 4), a: id(c, h.y) }; });
Q('q7_or', 'orelhao,prova', (c, N) => c.or && c.or.rua && { g: 'solto', t: `Que telefone ${N} cumprimenta quando passa?`, c: 'O orelhão da esquina', f: ['O interfone do 302', 'O telefone da padaria', 'O da sala de espera do dentista', 'O próprio, no espelho'], a: c.or.a });
Q('q7_vt', 'nota,prova', (c, N) => c.vtl && { g: 'solto', t: `Por que ${N} não gasta uma certa nota de vinte?`, c: 'Tem durex e um canto mordido', f: ['É falsa, mas benfeita', 'Está com o telefone do encanador', 'Colou na parede', 'Está devendo a ela'], a: c.G.evDone.vt_linha });

// ---- o caderno do afilhado: [pacotes, antes dos 13, depois, condição]
const AF = {
  c7_ni: ['ninar', '%O contou uma história que não tinha final. Perguntei o final. %O disse que também queria saber.', 'Contei a história %E para um menino menor. Mudei o final, porque no antigo eu já estava dormindo.', c => c.ni && c.ni.contei],
  c7_oh: ['foto', 'Na foto da família %E eu saí de olho fechado. Pedi outra. Só tem no ano que vem.', 'Na foto da família %E eu estou na ponta, sem um braço. Ninguém sabe do braço.', c => c.oh && c.oh.todos.includes(c.af.id)],
  c7_or: ['orelhao', '%O me mostrou um orelhão. É um telefone que não vai com você.', '%O não passa pelo orelhão sem olhar. Perguntei por quê. “Estou esperando uma ligação.”', c => c.or && c.or.rua && !c.or.v],
  c7_nn: ['sac', '%O está no telefone desde o almoço. Eu já sei a música.', 'Perguntei a senha da internet %E. São dez números. É de um protocolo e é uma longa história. Era mesmo.', c => c.nn]
};

// ---- viver um dia ($v, $w: o retrato tirado na hora)
const UD = [
  ['u7_foto', 'foto', '1346', 'sal', '', { a: [10, 99], nt: 'enterro' }, c => c.oh && c.oh.vi[0] && { v: String(c.oh.y), w: c.oh.vi[c.oh.vi.length - 1].n }, 'Na parede da sala, a foto da família de $v está torta. Sempre esteve.', [['Endireitar', 'Agora quem está torta é a sala.', '', 'a foto de $v, que ficou direita por uma tarde'], ['Entortar a cabeça', 'Assim dá para ver que $w estava segurando o riso.', '', '$w segurando o riso na foto de $v']]],
  ['u7_or', 'orelhao', '2345', 'rua', '', { a: [12, 99], nt: 'enterro' }, c => c.or && c.or.rua && {}, 'Um senhor bate no orelhão da esquina com a mão aberta. “Engoliu a minha ficha.”', [['Bater também', 'Caíram um grampo, uma bala e uma ficha que não era a dele. Ele deixou a bala com você.', '', 'a bala que saiu do orelhão'], ['Dizer que ele devolve', '“Quando?” Você disse um ano, sem pensar. Ele anotou no jornal e foi embora satisfeito.', '', 'o ano que você inventou para o senhor do orelhão']]],
  ['u7_nn', 'sac', '2345', 'tel', '', { a: [18, 99], nt: 'enterro' }, c => c.nn && { v: c.nn.d, w: c.nn.e }, 'É $v. De zero a dez, quanto você recomendaria a sua última ligação?', [['Dez', 'Quiseram saber o motivo. Você disse que foi a música. Do outro lado, alguém comemorou.', '', 'o dez que você deu para a música $v'], ['Pedir para aguardar na linha', 'Você pôs o fone do lado do rádio e foi estender a roupa. Quando voltou, ainda estavam lá.', '', '$w esperando você na linha']]],
  ['u7_ni', 'ninar', '7', 'qua', 'fi', { a: [18, 99], nt: 'enterro' }, c => c.ni && { v: c.ni.dh }, '{P} já está na cama e avisa: hoje quer a história $v, mas com um dinossauro.', [['Pôr o dinossauro', 'Ele entrou pela janela, pediu desculpa e ficou para o jantar.', '', 'o dinossauro que entrou na história $v'], ['Dizer que não tem dinossauro', '“Então por que está tudo pisado?” Você não tinha pensado nisso.', '', 'a história $v, toda pisada']]],
  ['u7_im', 'irmaos', '1356', 'tel', '', { a: [16, 99], nt: 'enterro' }, c => c.im && c.im.P.a > 11 && { v: c.im.P.n, w: String(c.im.y) }, 'Mensagem de $v, sem oi nem nada: “o tratado ainda vale?”', [['“Vale”', 'Veio um polegar. Quarenta minutos depois, veio outro.', '', 'os dois polegares de $v'], ['“O que foi que você fez?”', '“Nada”, respondeu $v. “Ainda.”', '', '$v, que ainda não tinha feito nada']]],
  ['u7_tk', 'mesa', '346', 'sal', '', { a: [18, 99], nt: 'enterro' }, c => c.tk && c.tk.an > 0 && { v: c.tk.ap }, 'Na gaveta tem um papel com bolinhas e nomes. São as mesas daquela festa $v. Um dos nomes foi riscado com força.', [['Tentar ler embaixo do risco', 'Era o seu.', '', 'o nome riscado na lista das mesas'], ['Jogar fora', 'Foi para o lixo, saiu do lixo e voltou para a gaveta. A gaveta fechou com dificuldade.', '', 'a lista das mesas, de volta na gaveta']]]
];

// ---- as telas dos outros: o sofá da televisão (x.t quem veio, x.n nome, x.id), o circo, e os sete entre si
const TV = (i, pk, f) => T(i, 'sofa', pk, f), C = (i, pk, f) => T(i, 'circo', pk, f), M = (i, onde, pk, f) => T(i, onde, pk, f);
TV('t7_ni', 'televisao,ninar', (c, x) => c.ni && x.t === 'mae' && `A sua mãe entrou e perguntou à plateia quem sabia a história ${c.ni.dh}. Metade levantou a mão. Ela tinha ensinado na fila.`);
TV('t7_im', 'televisao,irmaos', (c, x) => c.im && x.id === c.im.P.id && `${x.n} entrou com um papel dobrado e leu no ar o tratado de ${c.im.y}, artigo único: “${c.im.n}”. A plateia aprovou de pé.`);
TV('t7_oh', 'televisao,foto', (c, x) => c.oh && /^(conjuge|filho|irmao|pai|mae)$/.test(x.t) && x.a > 11 && `${x.n} trouxe a foto da família de ${c.oh.y}. A câmera chegou perto, e a plateia contou os olhos abertos em voz alta. Foi rápido.`);
TV('t7_tk', 'televisao,mesa', (c, x) => c.tk && /amig/.test(x.t) && `${x.n} entrou, procurou o canto mais longe do palco e sentou no chão. “Costume. Foi você que fez as mesas.”`);
C('c7c_ni', 'circo,ninar', c => c.ni && `O circo inteiro já sabe a história ${c.ni.dh}. O palhaço faz a voz ${c.ni.dh}. Faz melhor que você.`);
C('c7c_or', 'circo,orelhao', c => c.or && c.or.rua && 'O mágico jura que consegue fazer um orelhão tocar. Tentou num, atrás da lona. Atenderam na padaria.');
C('c7c_im', 'circo,irmaos', c => c.im && `Chegou uma carta de ${c.im.P.n}, sem endereço, só “Circo”. Dizia: “o tratado continua valendo na estrada”.`);
C('c7c_tk', 'circo,mesa', c => c.tk && `Souberam da festa ${c.tk.ap}. Agora, na janta, é você que decide onde senta cada um. Puseram o engolidor de fogo longe da toalha.`);
M('m7_orni', 'or_menu', 'orelhao,ninar', c => c.or && c.ni && `Você contou a história ${c.ni.dh} no fone, baixinho. Do outro lado ninguém riu. Também ninguém desligou.`);
M('m7_ornn', 'or_menu', 'orelhao,sac', c => c.or && c.nn && c.a > 17 && `Por hábito, você disse no fone o protocolo ${c.nn.d}. Nem um telefone mudo quis resolver.`);
M('m7_orvt', 'or_menu', 'orelhao,nota', c => c.or && c.or.rua && c.vt && 'Alguém tentou enfiar uma nota de vinte no lugar da ficha. Está dobrada em oito, com durex, e desistiu na metade.');
M('m7_niim', 'ni_menu', 'ninar,irmaos', c => c.ni && c.im && c.im.k === 'senha' && `Na história, a porta ${c.ni.dh} só abre com senha. É “${c.im.w}”. ${c.im.P.n} acha que devia receber por isso.`);
M('m7_ninn', 'ni_menu', 'ninar,sac', c => c.ni && c.nn && c.a > 17 && `Numa das versões, ${c.ni.h} liga para ${c.nn.e}. É a mais comprida de todas. Ninguém nunca chegou ao fim acordado.`);
M('m7_nitk', 'ni_menu', 'ninar,mesa', c => c.ni && c.tk && `Desde a festa ${c.tk.ap}, as crianças exigem que ${c.ni.h} tenha lugar marcado. Pediram uma mesa longe da cozinha.`);
M('m7_tkoh', 'tk_menu', 'mesa,foto', c => c.tk && c.oh && c.oh.np > 3 && `A foto da família de ${c.oh.y} está aberta na mesa, para consulta. Dá para ver direitinho quem se encostou em quem por obrigação.`);
M('m7_tkim', 'tk_menu', 'mesa,irmaos', c => c.tk && c.im && c.im.P.a > 11 && `${c.im.P.n} mandou lembrar que o tratado de ${c.im.y} vale na mesa do bolo: ${c.im.n}.`);
M('m7_tknn', 'tk_menu', 'mesa,sac', c => c.tk && c.nn && `${cap(c.nn.e)} confirmou presença na próxima festa. Ninguém convidou. Vêm três e pedem para aguardar.`);
M('m7_ohbr', 'oh_nota', 'foto,mesa', (c, x) => c.tk && c.tk.br && x.ids.includes(c.tk.br.A.id) && x.ids.includes(c.tk.br.B.id) && `${c.tk.br.A.n} e ${c.tk.br.B.n} acharam jeito de ficar longe ${doisQ(c.tk.br.A, c.tk.br.B) === 'as duas' ? 'uma da outra' : 'um do outro'} num sofá só. Desta vez, você nem mexeu nas cadeiras.`);
M('m7_ohni', 'oh_nota', 'foto,ninar', (c, x) => c.ni && crianca(c) && x.ids.includes(c.fi.id) && `${c.fi.n} deixou um lugar vago no tapete e não deixou ninguém sentar. É ${c.ni.dh}.`);
M('m7_ohnn', 'oh_nota', 'foto,sac', (c, x) => c.nn && x.ids.length > 2 && `Na hora do clique, o telefone tocou, e todo mundo olhou para o lado. Era ${c.nn.e}.`);
M('m7_ohim', 'oh_nota', 'foto,irmaos', (c, x) => c.im && /^(lugar|janela)$/.test(c.im.k) && x.ids.includes(c.im.P.id) && x.ids.includes('me') && `${c.im.P.n} tomou o seu lugar no sofá enquanto você ligava a câmera. Citou o tratado de ${c.im.y}.`);
M('m7_ohor', 'oh_nota', 'foto,orelhao', (c, x) => c.or && c.or.v && x.ids.includes('me') && `Antes do clique, você se pegou pensando na criança que atendeu o telefone em ${c.or.y}. Ela ia gostar de ver quanta gente veio.`);
M('m7_nnni', 'nn_casa', 'sac,ninar', c => c.ni && crianca(c) && `${c.fi.n} apareceu de pijama e pediu a história ${c.ni.dh}. Você contou com a mão tampando o fone. Quando acabou, a voz perguntou se tinha continuação.`);
M('m7_nnim', 'nn_casa', 'sac,irmaos', c => c.im && c.im.k === 'susto' && c.im.P.a > 11 && `${c.im.P.n} veio por trás e gritou “alô!”. Você pulou, a gravação reiniciou e o placar do susto mudou.`);
M('m7_nnoh', 'nn_casa', 'sac,foto', c => c.oh && c.oh.vi[0] && `Você já decorou a foto da família na parede. ${c.oh.vi[0].n} está segurando um controle remoto. Em ${B.anos(Math.max(1, c.oh.an))}, ninguém tinha reparado. A música recomeçou.`);
M('m7_nnpl', 'nn_casa', 'sac,orelhao', c => c.or && c.or.rua && 'Pela janela dá para ver o orelhão da esquina, vazio, sem fila nenhuma.');

// ==== registra
CZ.mais(E.concat(Object.keys(AF).map(k => [k, 'caderno', 'afilhado,' + AF[k][0], null]), UD.map(u => [u[0], 'umdia', 'umdia,' + u[1], null])), R, { sofa: [5, 0.6], circo: [7, 0.4], or_menu: [9, 0.25], ni_menu: [8, 0.35], tk_menu: [9, 0.25], oh_nota: [6, 0.5], nn_casa: [6, 0.4] });
Object.assign(X.AF, AF); if (S.afilhadoTxt && S.afilhadoTxt.F) for (const k in AF) S.afilhadoTxt.F[k] = AF[k].slice(1, 3);
if (CZ.ud) for (const u of UD) { X.UD.push(u); CZ.ud(u); }

// ---- do outro lado: com que idade cada voz viu aquilo, e o detalhe (%1)
const vezes = (dentro, a, b) => { const z = dentro(a); return z != null && z - a <= b ? z : null; };
CZ.fato = {
  or7: (G, P, c, dentro) => { const z = c.or && c.or.rua ? vezes(dentro, c.or.a, 0) : null; return z != null ? [z] : null; },
  nn7: (G, P, c, dentro, id) => { const L = arr(G.nn && G.nn.l).filter(l => l && l.m > 9 && S.sac.X.E[l.e]); for (const l of L) { const z = vezes(dentro, id(l.y), 0); if (z != null) return [z, (l.e === 'ba' ? 'o ' : 'a ') + S.sac.X.E[l.e].n]; } return null; },
  oh7: (G, P, c, dentro, id) => { for (const f of S.foto.batidas(G)) { const z = vezes(dentro, id(f.y), 0); if (z != null && (P.r === 'gato' ? f.r && f.r[0] === 'rb' : S.foto._t.lista(f).some(e => (G.oh.p[e[0]] || [])[3] === P.r && G.oh.p[e[0]][1] === P.n && e[2] === 'p'))) return [z]; } return null; },
  tk7: (G, P, c, dentro) => { const z = c.tk && /^(cas|bod|niv|alm)$/.test(c.tk.k) ? vezes(dentro, c.tk.y - nasc(G), 0) : null; return z != null ? [z] : null; },
  im7: (G, P, c, dentro) => { const t = G.im && G.im.t, d = t && arr(S.irmaosTrato).find(z => z.k === t.k), p = d && npc(G, t.i); if (!p || !p.first || B.first(p) !== P.n || /%w/.test(d.n)) return null; const z = dentro(t.y0 - nasc(G)); return z != null ? [z, d.n] : null; },
  vt7: (G, P, c, dentro) => { const a = c.vtl && dentro(G.evDone.vt_linha); return a != null && a !== false && a === G.evDone.vt_linha ? [a] : null; }
};

// ==== 3. OS GANCHOS
const embrulha = (obj, k, f) => { if (!obj || typeof obj[k] !== 'function') return; const f0 = obj[k], n = function () { const a = arguments, r = f0.apply(this, a), z = seg(() => f(r, a), undefined); return z === undefined ? r : z; }; Object.assign(n, f0); obj[k] = n; }, esc = s => B.esc(String(s));
const nota = (lugar, livre) => (r => { if (r && Array.isArray(r.items) && B.G && !CZ.preso(B.G) && (!livre || livre(B.G))) { const t = CZ.fica(lugar); if (t) r.items.push({ note: esc(CZ.livre(B.G, t)) }); } return r; });
embrulha(S.orelhao, 'vMenu', nota('or_menu', G => !(G.or && G.or.v))); embrulha(S.ninar, 'vMenu', nota('ni_menu')); embrulha(S.mesa, 'vMenu', nota('tk_menu')); embrulha(S.circo, 'view', nota('circo', G => !!(G.cx && G.cx.on)));
embrulha(S.televisao, 'edicao', (r, [G, g]) => { if (r && g && g.p && g.p.id && g.tipo !== 'melhores') { const t = CZ.em('sofa', { t: g.tipo, n: B.first(g.p) || g.p.first, id: g.p.id, a: g.p.age, P: { id: g.p.id } }, G); if (t) r.ent = t; } return r; });
let so = 0; for (const o of [S.foto, S.sac]) if (o && typeof o.auto === 'function') { const a0 = o.auto; o.auto = function () { so++; try { return a0.apply(this, arguments); } finally { so--; } }; } // sem ninguém olhando, o encontro não se gasta
embrulha(S.foto, 'bate', (f, [G, d]) => { if (!so && d && f && f.s && f.po == null && String(d.nota || '').length < 90) { const t = CZ.em('oh_nota', { ids: S.foto._t.lista(f).map(e => (G.oh.p[e[0]] || [])[0]) }, G); if (t) d.nota = (d.nota ? d.nota + ' ' : '') + CZ.livre(G, t); } return f; });
for (const k of ['ouve', 'espera']) embrulha(S.sac, k, r => { if (!so && r && !r.casa && !r.fim) { const t = CZ.em('nn_casa', null, B.G); if (t) r.casa = t; } return r; });

// ---- o velório: a fala de quem veio (presente) e o discurso. Aqui a vida já acabou: nada se marca, tudo sai do hash
{ const A = S.aventura; if (A && A.presente) {
  const p0 = A.presente; A.presente = function (p, G = B.G) { const t = seg(() => presente(p, G), ''); return t || p0.apply(this, arguments); };
  const presente = (p, G) => {
    if (!p || p.rel === 'pet' || !(p.age > 11) || G.royal) return ''; const c = CZ.olha(G), P = pess(p), L = [], tk = c.tk, r = tk && tk.br, m = tk && tk.nm;
    if (r && r.A.id === p.id) L.push(`Sentou longe de ${r.B.n}. Na falta de alguém para fazer as mesas, ficaram ${doisQ(r.A, r.B) === 'as duas' ? 'uma' : 'um'} em cada porta.`);
    if (m && m.A.id === p.id) L.push(`Veio de mãos dadas com ${m.B.n}. Quando perguntaram de onde se conheciam, ${doisQ(m.A, m.B)} apontaram para você.`);
    if (c.im && c.im.P.id === p.id && c.im.k !== 'impar') L.push(`Contou a todo mundo o tratado de ${c.im.y}: ${c.im.n}. Perguntaram se ainda valia. “Claro”, disse.`);
    if (c.oh && c.oh.pis && c.oh.pis.id === p.id) L.push(`Trouxe a foto da família de ${c.oh.y}, a de que todo mundo gosta. Menos ${ele(P)}, que saiu de olho fechado.`);
    if (c.or && c.or.v && p.rel === 'filho') L.push(`Passou pelo telefone da rua antes de vir. Tirou do gancho, ouviu um pouco e pendurou com cuidado.`);
    return L.length && CZ.rola(G, 'vl7' + p.id) < 0.75 ? L[Math.floor(CZ.rola(G, 'vq7' + p.id) * L.length)] : '';
  };
  embrulha(A, 'velorio', (t, [G]) => { if (t || !G || CZ.rola(G, 'dis7') > 0.55 || G.me.age < 25) return t; const c = CZ.olha(G), L = []; if (c.nn && c.nn.f !== 'mor' && c.nn.an < 25 && G.me.age > 59) L.push(`Hoje cedo ligaram ${c.nn.d} e pediram para falar com ${G.me.first}. Eu expliquei. Disseram que, nesse caso, só o titular pode cancelar.`); if (c.tk) L.push(`Foi ${G.me.first} que fez as mesas da festa ${c.tk.ap}. Hoje cada um sentou onde quis, e olha só a bagunça.`); if (c.ni && c.ni.contei) L.push(`${G.me.first} contava a história ${c.ni.dh} e nunca acertou o final. Eu perguntei para as crianças. Cada uma ficou com um.`); return L.length ? L[Math.floor(CZ.rola(G, 'dq7') * L.length)] : t; });
} }

// ---- o fantasma: uma surpresa por passeio, nas visitas de 1, 3 e 8 anos
embrulha(S.fantasma, 'abertura', (r, [Pl, v]) => {
  if (!r || r.s || Pl.rua || v.natal || v.i > 3 || !v.lider || !v.lider.first || v.onde === 'praca' || v.t === 'nov') return r; const G = Pl.G, vez = 1 + Math.floor(CZ.rola(G, 'gh7v') * 3); if (v.i !== vez || CZ.rola(G, 'gh7') > 0.7) return r;
  const c = CZ.olha(G), n = v.lider.first, el = ele(v.lider), L = [], cr = arr(v.gente).find(p => p && p !== v.lider && p.first && p.age < 12);
  if (c.oh && c.oh.eu) L.push(`Na parede está a última foto da família com você, a de ${c.oh.y}. ${n} passou e endireitou só o seu lado.`);
  if (c.ni && cr && v.lider.age > 14) L.push(`${n} está contando a história ${c.ni.dh} para ${cr.first} e esqueceu um pedaço. Você soprou. ${cap(el)} parou, olhou para a porta e lembrou.`);
  if (c.nn && !Pl.suave && v.lider.age > 15 && c.nn.an < 30) L.push(`O telefone tocou. Era ${c.nn.d}, para você. ${n} explicou que você morreu. “Entendi”, disse a voz. “E qual seria o melhor horário?”`);
  if (c.im && c.im.P.id === v.lider.id) L.push(`Em cima da mesa tem um papel: “${c.im.n}”. ${n} ainda cumpre a parte ${v.lider.g === 'f' ? 'dela' : 'dele'}.`);
  if (L.length) r.s = L[Math.floor(CZ.rola(G, 'gh7q') * L.length)]; return r;
});

// ---- a contracapa do gibi: uma carta que só existe por causa dos sete
embrulha(S.gibi, 'monta', (F1, [G]) => {
  if (!F1 || !Array.isArray(F1.ca) || !F1.ca.length || !G || !G.me || (F1.fim && F1.a < 18) || G.me.age < 12 || CZ.rola(G, 'gb7' + F1.ed) > 0.5) return F1; const c = CZ.olha(G), ate = F1.y, L = [], par = p => `${p.n}, ${B.relName(p.p).toLowerCase()}`;
  if (c.im && c.im.y <= ate) L.push([`O tratado de ${c.im.y} proíbe me desenhar menor.`, par(c.im.P)]);
  if (c.nn && c.nn.y <= ate) L.push(['A sua carta é muito importante para nós.', c.nn.nm]);
  if (c.or && c.or.y <= ate && !c.or.v) L.push(['Eu sei como termina. Não digo.', 'uma voz, ao telefone']);
  if (c.oh && c.oh.pis && c.oh.y <= ate) { const p = pess(npc(G, c.oh.pis.id)); if (p) L.push(['Aqui eu saí de olho aberto. Vou comprar dez.', par(p)]); }
  if (c.ni && c.ni.y <= ate && c.ni.ko && c.ni.ko.p) L.push([`Gostei. Mas a ${c.ni.dh} é melhor.`, par(c.ni.ko)]);
  if (c.tk && c.tk.br && c.tk.y <= ate) L.push([`Não quero sair na mesma página que ${c.tk.br.B.n}.`, par(c.tk.br.A)]);
  if (L.length) F1.ca[F1.ca.length - 1] = L[Math.floor(CZ.rola(G, 'gq7' + F1.ed) * L.length)]; return F1;
});

// ---- a janela: mais uma frase no toque de cada coisa
{ const TQ = S.paisagem && S.paisagem.TQ; if (TQ) {
  const mais = (k, f) => embrulha(TQ, k, (r, [a]) => { const G = a && a.G; if (r && Array.isArray(r[1]) && G && G.me.age > 4 && !CZ.preso(G)) { const t = f(CZ.olha(G)); if (t) r[1] = r[1].concat(t); } return r; });
  mais('janela', c => c.or && c.or.rua && c.vz && `${c.vz.n} contou que o orelhão da esquina tocou de madrugada. Ninguém atendeu. Contou olhando para você.`);
  mais('varal', c => c.ni && c.ni.jk === 'chapeu' && `Tem um chapéu bem pequeno no varal. É ${c.ni.dh}. Alguém lavou.`);
  mais('mesinha', c => c.nn && `O telefone está na mesinha, no viva-voz. ${cap(c.nn.e)} também está aproveitando a vista.`);
  mais('fonte', c => c.vt && 'Boiando na fonte, uma nota de vinte com durex. O durex segurou.');
  mais('carro', c => c.im && c.im.k === 'janela' && `No vidro do carona tem a marca de uma testa. É de ${c.im.P.n}, e está no tratado.`);
} }

// ---- o cômodo: o que os sete deixam em casa
{ const dono = ['orelhao', 'planta', 'feira', 'atelie'].map(k => S[k]).find(z => z && typeof z.naCasa === 'function'), Tx = S.comodoTxt; if (dono && Tx && Tx.OB) {
  Tx.OB.cz7 = [d => d.t]; const bu = (p, a) => { const v = p.av || {}; return [v.skin | 0, Math.max(0, Math.min(7, v.hair | 0)), p.g, Math.max(0, a | 0), Math.abs(v.style | 0) % 6, v.beard && a > 17 ? 1 : 0, v.glasses ? 1 : 0, 0]; };
  embrulha(dono, 'naCasa', (L, [G, ate]) => {
    if (!Array.isArray(L) || !G || !G.me) return L; const c = CZ.olha(G), A = L.slice(), poe = (id, k, t, ti, w, y, op) => { if (y <= ate) A.push({ id: 'cz7' + id, k, tk: 'cz7', dado: { t }, o: op || {}, w, t: ti, y }); };
    if (c.oh && !LIMPO.test(c.oh.l)) { const q = c.oh.vi[0] && npc(G, c.oh.vi[0].id); poe('oh', 'foto', `${c.oh.t}, ${c.oh.y}. ${c.oh.l}`, 'A foto da família', 72, c.oh.y, { p: [bu(G.me, c.oh.y - nasc(G))].concat(q ? [bu(q, c.oh.vi[0].a - c.oh.an)] : []), fu: '#cfe3ea', mo: '#8a5a34' }); }
    if (c.nn && c.nn.lei) poe('nn', 'cadeira', 'A cadeira de quem atendia, comprada no leilão. Quando o telefone toca, ela range um pouco.', 'A cadeira do leilão', 60, c.nn.lei);
    if (c.im && c.im.k === 'moeda' && (G.year - c.im.y) % 2) poe('im', 'moeda', `A moeda furada que troca de mão todo Natal. Este ano é a sua vez de não gastar. No outro é a de ${c.im.P.n}.`, 'A moeda furada', 66, c.im.y);
    if (c.ni && c.ni.jk === 'chapeu') poe('ni', 'chapeu', `${cap(c.ni.uj)} pequeno demais para qualquer pessoa da casa. É ${c.ni.dh}, e ninguém experimenta.`, 'O chapéu da história', 64, c.ni.y);
    return A;
  });
} }

// ---- quem narra a vida: só fala disso se o assunto existir
{ const NR = S.narrador, V7 = NR && NR.VALE, L = NR && NR.T; if (V7 && L) {
  const olho = f => G => { if (G.prison || G.me.age < 14) return false; return f(CZ.olha(G)) || false; }, poe = (q, ...t) => { if (L[q] && L[q].L && Array.isArray(L[q].L.quieto)) L[q].L.quieto.push(...t); };
  V7.or7 = olho(c => c.or && c.or.rua && !c.or.v); V7.nn7 = olho(c => c.nn && c.nn.m > 4 && c.nn.an < 9 && c.a > 17 && { emp: c.nn.e, mi: c.nn.m }); V7.ni7 = olho(c => c.ni && { dh: c.ni.dh }); V7.tk7 = olho(c => c.tk && { fe: c.tk.ap }); V7.im7 = olho(c => c.im && { ir: c.im.P.n, ty: c.im.y });
  poe('viz', 'or7~Vi {n} cumprimentar o orelhão da esquina, Neide. Boa tarde para a gente, nada.'); poe('loc', 'nn7~{mi} minutos na linha com {emp}, minha gente! Zero a zero! E a musiquinha pressiona, pressiona, e {n} não sai do lugar!'); poe('rob', 'nn7~{n} esperou {mi} minutos na linha com {emp}. Conheço a gravação. Ela perguntou por você.');
  poe('nov', 'tk7~Desde a festa {fe}, metade da família não se fala, e a outra metade se fala demais. E tudo começou numa lista de mesas.'); poe('eu8', 'ni7~A história {dh} ficou boa. Falta uma parte com foguete.'); poe('avo', 'im7~{n} e {ir} têm um tratado desde {ty}. Fui testemunha. Não me deram cópia.');
} }
CZ.E7 = E.length + UD.length + Object.keys(AF).length;
})();
