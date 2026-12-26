/* BoboLife — Conquistas 3: o jogo lembra dos pacotes da versão 15 (prefixo a3_): conquistas, selos de vida e frases de lápide de circo, comédia, TV,
   invenção, ateliê, aventura, poder, país, copa, cidade das vidas, ser ET, ser a casa, depois do fim, desafio e narrador.
   CARREGAR DEPOIS de todos eles e ANTES de ese.js. Só lê o estado de cada pacote: não cria evento, linha de diário nem campo em G.
   Conquista de jogo fora da vida (ET, casa, museu, cidade, finais de aventura) lê B.meta e sai na virada de ano seguinte, como as do fliperama. */
'use strict';
(function () {
const B = window.B, AC = B && B.sys && B.sys.ach;
if (!AC || !Array.isArray(AC.ALL)) return;

// ---------- leitores: pacote ausente ou save antigo valem "não" ----------
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), lst = v => (Array.isArray(v) ? v : []), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const S = B.sys, meta = k => obj(obj(B.meta)[k]);
const mom = (G, re) => lst(G.moments).some(m => m && re.test(String(m.t || '')));
const cx = G => obj(G.cx), hu = G => obj(G.hu), tw = G => obj(G.tw), dz = G => obj(G.dz), sp = G => obj(G.sp), nr = G => obj(G.nr);
const minhas = G => lst(obj(G.iv).l).filter(I => I && !I.au); // as do caderno herdado são de outra pessoa
const historias = G => lst(obj(G.xp).h).filter(h => h && h.i && h.f !== 'morte');
const pais = G => { const m = obj(G.mn); return m.n && !m.her && !m.gv ? m : null; }; // o país que funciona: decidido e fora da gaveta
const albuns = G => lst(obj(G.kp).a).filter(r => r && r.s == null);
const zerou = G => lst(tw(G).q).some(r => r && r.r === 'g') || mom(G, /^Zerou “O Último Centavo”/);
const finais = () => Object.values(meta('xp')).reduce((n, m) => n + Object.keys(obj(m)).length, 0);
const segredo = G => { const s = sp(G); return !!(s.y && s.q === 2 && (s.sg || (G.dead && G.year - s.y >= 40))); };

// ---------- as conquistas ----------
const L = [];
const add = (id, icon, n, d, chk, death) => L.push({ id: 'a3_' + id, icon, n, d, chk, death: !!death });
// circo
add('cx_1', '🎪', 'Fugiu com o circo', 'Passe uma temporada na estrada com o circo', G => num(cx(G).yt) >= 1);
add('cx_10', '🚚', 'CEP: vários', 'Viva 10 temporadas na estrada com o circo', G => num(cx(G).yt) >= 10);
add('cx_dono', '🔑', 'O trailer 4 virou diretoria', 'Vire dono(a) do circo que passou pela sua cidade', G => !!(cx(G).df || cx(G).dn));
// comédia
add('hu_1', '🎙️', 'Tem algum casado aqui?', 'Conte piada num palco pela primeira vez', G => num(hu(G).n) >= 1);
add('hu_fz', '🦗', 'Solo de grilo', 'Tenha uma noite em que ninguém riu de nada', G => !!hu(G).fz);
add('hu_b', '📣', 'Fala aquela!', 'Ganhe um bordão', G => lst(hu(G).b).length > 0);
add('hu_es', '🎥', 'Especial da casa', 'Grave o seu especial de comédia', G => !!hu(G).es);
// televisão
add('tw_g', '🪙', 'Oito certas e uma moeda', 'Zere “O Último Centavo”', zerou);
add('tw_e', '🫣', 'Eu sabia, foi o nervoso', 'Erre uma pergunta em “O Último Centavo”', G => lst(tw(G).q).some(r => r && r.r === 'e'));
add('tw_ed', '🛋️', 'Voltamos já', 'Apresente 8 edições do seu programa de TV', G => num(obj(tw(G).s).ed) >= 8);
// invenção
add('iv_j', '🛞', 'Reinventou a roda', 'Invente uma coisa que já existia', G => minhas(G).some(I => I.e === 'J'));
add('iv_fc', '🏅', 'Melhor que o vulcão', 'Ganhe a feira de ciências com uma invenção sua', G => minhas(G).some(I => num(I.fc) >= 10));
add('iv_vo', '⏳', 'Eu avisei', 'Veja o mundo precisar, anos depois, de uma invenção sua', G => minhas(G).some(I => !!I.vo));
// ateliê
add('dz_gl', '🖍️', 'Não era um cachorro', 'Veja alguém acertar o que era o desenho da geladeira', G => !!obj(dz(G).gl).rq);
add('dz_ve', '🖼️', 'Combina com o sofá', 'Venda 3 quadros numa só vida', G => num(dz(G).ve) >= 3);
add('dz_mu', '🏛️', 'Entrada franca', 'Tenha 5 obras no Museu', () => !!(S.atelie && S.atelie.museu && S.atelie.museu().length >= 5));
// aventura
add('xp_1', '🧭', 'Tem foto, mas saiu tremida', 'Volte de uma aventura', G => historias(G).length >= 1);
add('xp_n', '🐊', 'Era deste tamanho', 'Conte a mesma aventura até ela não ter mais para onde crescer', G => historias(G).some(h => num(h.n) >= 5));
add('xp_f', '🔀', 'E se fosse por ali?', 'Veja 10 finais de aventura, em quantas vidas precisar', () => finais() >= 10);
// poder
add('sp_1', '✨', 'Superpoder (ver observações)', 'Descubra um poder inútil', G => !!sp(G).y && !sp(G).her);
add('sp_v', '⭐', 'Serviu uma vez. Bastou', 'Viva o dia em que o seu poder inútil serviu', G => !!sp(G).v);
add('sp_l', '🥪', 'Traga um prato', 'Entre para a Liga dos Quase', G => !!sp(G).l);
add('sp_r', '🪞', 'Arqui-inimigo(a) de estimação', 'Termine em amizade com o seu contrário exato', G => mom(G, /, o seu contrário exato, virou amig[oa]$/));
add('sp_sg', '🤫', 'Um túmulo', 'Guarde até o fim o segredo do seu poder', segredo);
// país
add('mn_1', '🏳️', 'Daqui até o tanque', 'Funde o seu próprio país', G => !!obj(G.mn).n && !obj(G.mn).f);
add('mn_5', '📜', 'Constituição de geladeira', 'Governe um país com cinco leis em vigor', G => { const m = pais(G); return !!m && lst(m.L).length >= 5; });
add('mn_gp', '🎧', 'Golpe de pijama', 'Perca a Presidência para alguém que ainda dorme às dez', G => { const p = lst(obj(G.mn).p); return !!p[2]; });
add('mn_rc', '✉️', 'Atenciosamente, um governo', 'Receba a resposta de um país de verdade', G => { const m = obj(G.mn), r = lst(m.rc); return r.length > 0 && !m.her && (!m.f || num(r[1]) > num(m.z)); }); // a que veio na pasta da herança não conta
add('mn_her', '🗃️', 'Herdou um povo', 'Assuma um país deixado de herança', G => { const m = pais(G); return !!(m && m.f); });
// copa
add('kp_v', '⚽', 'Figurinha difícil', 'Esteja no álbum da Copa', G => albuns(G).some(r => !!r.v));
add('kp_i', '🧩', 'Craque de cola branca', 'Complete o álbum da Copa com o seu retrato no lugar de quem faltava', G => albuns(G).some(r => r.f === 2));
// a cidade das vidas
add('bp_1', '🏘️', 'Vizinho(a) de si mesmo(a)', 'Nasça na cidade das suas vidas', G => !!obj(G.bp).c);
add('bp_10', '🏙️', 'Bairro planejado (mais ou menos)', 'Tenha 10 lotes na cidade das suas vidas', () => !!(S.vidas && S.vidas.vidas && S.vidas.vidas().length >= 10));
// fora da vida
add('et_1', '🛸', 'Humano(a) de confiança', 'Complete uma visita à Terra como ET', () => num(meta('et').n) >= 1);
add('kz_1', '🏠', 'Cem anos em pé', 'Complete cem anos sendo a casa', () => num(meta('kz').n) >= 1);
add('gh_1', '👻', 'Só vim apagar a luz', 'Depois do fim, fique mais um pouco em casa', G => !!(G.dead && obj(G.gh).f));
add('dl_1', '📨', 'Eu faria diferente', 'Leve até o fim uma vida que alguém te mandou', G => { const d = obj(G.dl); return !!(G.dead && d.c && !d.eu && S.desafio && S.desafio.rival && S.desafio.rival(G)); }, true);
add('nr_1', '🗣️', 'Quem é que está falando?', 'Viva pelo menos 40 anos com alguém contando a sua vida, do berço até o fim', G => { const n = nr(G); return !!(G.dead && G.me.age >= 40 && n.q && num(n.i) < 1 && obj(obj(B.meta).settings).nr === n.q); }, true);

for (const a of L) if (!AC.ALL.some(x => x.id === a.id)) AC.ALL.push(a);
AC.A3 = L.map(a => a.id); // para as provas

// ---------- selos de vida: circo, comédia, programa de TV e quadros já moram em ach.js ----------
const maior = G => historias(G).slice().sort((a, b) => num(b.n) - num(a.n))[0];
const selos = G => {
  const o = G.me.g === 'f' ? 'a' : 'o', r = G.me.g === 'f' ? 'a' : '', T = [], put = (score, icon, n) => T.push({ score, icon, n }), s = sp(G), m = obj(G.mn), I = minhas(G), h = historias(G);
  if (s.h) put(54, '🦸', (o === 'a' ? 'Heroína' : 'Herói') + ' de bairro'); else if (s.v && s.q !== 2) put(51, '⭐', `Don${o} de um poder inútil`);
  if (m.n && !m.her && (lst(m.L).length >= 3 || num(m.r) >= 5 || m.f)) put(m.f ? 47 : 53, '🏳️', m.f ? 'Chefe de um país de família' : `Fundador${r} de um país`);
  if (h.length >= 3) put(49, '🧭', 'Aventureir' + o); else if (h.some(x => num(x.n) >= 5)) put(42, '🐊', `Contador${r} de vantagem`);
  if (I.some(x => x.vo && /[OC]/.test(x.e || ''))) put(55, '⏳', `Inventor${r} cedo demais`); else if (I.length >= 6) put(39, '🪛', `Inventor${r} de fim de semana`);
  if (zerou(G)) put(52, '🪙', 'Zerou “O Último Centavo”');
  if (albuns(G).some(x => x.f === 1)) put(31, '📒', `Don${o} de um álbum completo`);
  return T;
};
if (typeof AC.titles === 'function' && !AC.titles._a3) {
  const t0 = AC.titles, w = function (G) {
    let T = t0.apply(this, arguments);
    try { const X = G && G.me && Array.isArray(T) ? selos(G) : []; if (X.length) T = T.filter(x => x.n !== 'Vida simples').concat(X).sort((a, b) => b.score - a.score); } catch (e) { console.error('ach3 selos', e); }
    return T;
  };
  Object.keys(t0).forEach(k => { w[k] = t0[k]; }); w._a3 = true; AC.titles = w;
}

// ---------- a frase da lápide: B.frase nasce em js/ext.js, que chama isto ----------
const MENOR = { ilha: 'Eram menos siris.', trem: 'Era um homem de chapéu só.', balao: 'O balão nem subiu tanto.', rio: 'O jacaré era menor.', caverna: 'A caverna não tinha tantas ruas.', farol: 'A onda era mais baixa.', museu: 'O dinossauro nunca saiu do lugar.', acampamento: 'Eram menos onças.' };
AC.lapide = G => {
  const T = [], c = cx(G), h = hu(G), t = tw(G), s = sp(G), m = obj(G.mn), g = (a, b) => (G.me.g === 'f' ? b : a), I = minhas(G), v = I.find(x => x.vo && /[OC]/.test(x.e || '')), x = maior(G), gl = obj(dz(G).gl);
  if (num(c.yt) >= 3) T.push(B.pick([`${c.yt} temporadas de estrada. Esta parada é mais comprida.`, 'Senhoras e senhores, acabou o intervalo.']));
  if (num(h.n) >= 5) T.push(B.pick([`Obrigad${g('o', 'a')}, vocês foram ótimos. Boa noite.`, 'O silêncio, desta vez, é de propósito.', 'Saiu no melhor da piada.']));
  if (zerou(G)) T.push('Acertou as oito. Esta era a nona.'); else if (lst(t.q).some(r => r && r.r === 'e')) T.push('Tinha um centavo e uma boa história.');
  if (num(obj(t.s).ed) >= 5) T.push('Voltamos depois do comercial.');
  if (v && S.invencao && S.invencao.nome) T.push(`Tinha razão sobre “${S.invencao.nome(v)}”.`); else if (I.some(q => q.ng)) T.push('Patente negada. Recorreu aqui.');
  if (gl.rp && gl.rq && String(gl.rp).length <= 34) T.push(`Era ${gl.rp}. ${gl.rq} acertou.`);
  if (num(dz(G).ve) >= 3) T.push('Este lado para cima.');
  if (x && num(x.n) >= 3 && MENOR[x.i]) T.push(MENOR[x.i]);
  if (s.h && s.h.n) T.push(`${s.h.n}, em roupa civil.`); else if (s.y && s.q === 2) T.push('Tinha um segredo. Continua tendo.'); else if (s.v) T.push('Serviu uma vez. Bastou.');
  if (pais(G)) T.push(B.pick(['A bandeira está a meio cabo de vassoura.', 'Governou um país onde todo mundo lavava a louça.']));
  if (albuns(G).some(r => !!r.v)) T.push('Figurinha difícil.'); else if (albuns(G).some(r => r.f === 2)) T.push(`Colou o próprio retrato e ficou ${g('convencido', 'convencida')}.`);
  if (obj(G.bp).c && G.city === G.bp.c) T.push(`Mais uma janela acesa em ${G.bp.c}.`);
  return T;
};

// ======================================================================
// O JORNAL, A LINHA DO TEMPO E A RETROSPECTIVA: js/sys/press.js chama AC.peso, AC.tambem e AC.anuncios
// ======================================================================
const esc = s => String(s).replace(/[.*+?^$()|\\]/g, '\\$&'), vira = s => new RegExp('^' + esc(s).replace(/\{[^}]*\}|<[^>]*>/g, '.+?').replace(/\[([^\]|\\]*)\\\|([^\]]*)\]/g, '(?:$1|$2)') + '$', 'i');
// quanto vale um marco entre os outros da vida (9 é o tamanho de um casamento). Zero: quem decide é o jornal, pelo emoji
const PESO = [
  [9, /^Fundou (?!a cervejaria|o coral)/, '🏳️'], [7, /^Passou a Presidência d.+ para /, '🎗️'], [8.5, /^Virou (herói|heroína) de bairro: /], [8, /^Descobriu um poder: |^O poder passou para /], [6.5, /^Entrou para a Liga dos Quase$/], [7, /, o seu contrário exato, virou amig[oa]$/],
  [8.5, /^(Guardou um segredo a vida inteira$|Contou o maior segredo da vida para )/], [5.5, /^Saiu no jornal do bairro, com o nome errado$/], [9, /^Zerou “O Último Centavo”$/], [7, /^Completou o álbum da Copa de /], [6, /^Deu o álbum de \d+ para /], [7, / autografou o quadrado vazio$/],
  [7, /^Ganhou a feira de ciências com /, '🪛'], [8.5, /^[AO]s? “.+” mud(ou|aram) a sua vida$/, '🪛'], [6, /^Pintou o primeiro quadro, /], [7.5, /^Vendeu o primeiro quadro, /], [8.5, /^Fez a primeira exposição$/], [7, / (acertou|perguntou) o que era o desenho$| desenhou você$/, '🖍️'],
  [6.5, /^Ganhou um bordão: /], [8.5, /^Ganhou um letreiro no /], [8, /^Fez uma última noite n/, '🌙'], [6, /^A graça voltou, /], [5.5, /^Foi chamad[oa] para a Casa /, '🎟️'], [8, /^O maior nome do cartaz: /], [7, /^(Voltou para a estrada com o circo|Reencontrou o circo)$/], [7, /^Vendeu o .+/, '🏷️']
];
let MARCOS = null; // o texto de cada final de aventura e de cada virada de poder, em molde: monta na primeira vez que alguém pergunta
const marcos = () => {
  if (MARCOS) return MARCOS; const o = [], XP = S.aventura, SP = S.poder;
  for (const d of (XP && XP.L) || []) for (const k in d.f || {}) if (d.f[k] && d.f[k].m) o.push([8, vira(d.f[k].m), d.ic]);
  for (const k of (SP && SP.L) || []) { const P = SP.P[k]; if (P && P.v && P.v.m) o.push([9, vira(P.v.m), P.i]); }
  return (MARCOS = o);
};
AC.peso = m => { const t = String(m.t || ''), f = x => (!x[2] || x[2] === m.icon) && x[1].test(t), a = PESO.find(f) || marcos().find(f); return a ? a[0] : 0; };

// ---------- o obituário: [peso, frase], a mais forte primeiro ----------
const NUM = ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco'];
const MAIS = { ilha: 'aparecia mais um siri', trem: 'aparecia mais um homem de chapéu', balao: 'o balão subia mais um pouco', rio: 'o jacaré crescia um metro', caverna: 'a caverna ganhava mais uma rua', farol: 'a onda subia mais um andar', museu: 'o dinossauro ia um pouco mais longe', acampamento: 'aparecia mais uma onça' };
const marcoDe = (G, h) => { const XP = S.aventura, d = XP && XP.POR[h.i], f = d && d.f && d.f[h.f]; if (!f || !f.m) return ''; const re = vira(f.m), m = lst(G.moments).find(x => x && x.icon === d.ic && re.test(String(x.t || ''))); return m ? m.t : ''; };
AC.tambem = (G, g) => {
  const T = [], s = sp(G), P = S.poder && S.poder.P[s.k], m = obj(G.mn), x = maior(G), al = albuns(G), gl = obj(dz(G).gl), J = minhas(G).find(I => I.e === 'J');
  if (m.n && !m.her) {
    const oN = (m.ar ? m.ar + ' ' : '') + m.n, l = lst(m.L).length, a = num(m.a), p = lst(m.p)[2];
    if (m.f) { if (!m.gv) T.push([6, `Herdou um país inteiro, ${oN}, e governou da cozinha.`]); }
    else T.push([a < 18 || l >= 3 ? 8 : 6, `Fundou ${oN}${a >= 7 ? ' aos ' + B.anos(a) : ''}, ${l ? `com ${NUM[l] || l} ${l === 1 ? 'lei' : 'leis'} e nenhum exército` : 'sem nenhuma lei e sem exército'}.${p ? ` Foi ${g('deposto', 'deposta')} de pijama.` : ''}`]);
  }
  if (s.y && P) {
    if (segredo(G) || s.q === 2) T.push([5, 'A família garante que não havia segredo nenhum. A redação ficou com uma dúvida.']);
    else if (s.h && s.h.n) T.push([8, `Na rua, atendia por ${s.h.n}, ${g('herói', 'heroína')} de bairro. A identidade era secreta, e todo mundo sabia.${s.v ? ' O poder serviu uma vez. Bastou.' : ''}`]);
    else if (s.v) T.push([8, `Tinha um poder inútil (“${P.s}”) que serviu uma vez, em ${s.v.y}. Bastou.`]);
    else T.push([4, `Dizia ter um poder: “${P.s}”. Demonstrava em toda festa, e ninguém nunca pediu a segunda vez.`]);
  }
  if (x) { const t = marcoDe(G, x); if (t) T.push([num(x.n) >= 2 ? 7 : 5, `${t}.${num(x.n) >= 2 && MAIS[x.i] ? ` A cada vez que contava, ${MAIS[x.i]}.` : ''}`]); }
  const vc = al.find(r => !!r.v), fc = al.find(r => r.f);
  if (vc) T.push([4, `Estava no álbum da Copa de ${vc.y}, e em casa tinha onze repetidas.`]); else if (fc) T.push([fc.f === 2 ? 4 : 3, fc.f === 2 ? `Completou o álbum da Copa de ${fc.y} com o próprio retrato no lugar de quem faltava.` : `Completou o álbum da Copa de ${fc.y} e só deixava folhear de mão lavada.`]);
  if (gl.rp && gl.rq) T.push([3, `Fez um desenho que passou anos na geladeira sem ninguém saber o que era. Era ${gl.rp}.`]);
  if (J && S.invencao && S.invencao.nome) T.push([3, `Inventou “${S.invencao.nome(J)}”. Já existia.`]);
  return T;
};
// ---------- os classificados: [peso, anúncio] ----------
AC.anuncios = (G, g) => {
  const F = G.me.first, T = [], s = sp(G), m = pais(G), I = minhas(G), r = albuns(G).filter(q => !q.f && q.m && String(q.m).replace(/\./g, '').length >= 15).pop(), i = I[I.length - 1];
  if (num(cx(G).yt) >= 3) T.push([2, `Procura-se: quem saiba dobrar uma lona de circo. ${F} sabia. Tratar no trailer 4.`]);
  if (num(hu(G).n) >= 5) T.push([2, `Doam-se: cadernos de piadas de ${F}. Todas testadas. Três aprovadas.`]);
  if (lst(tw(G).q).length) T.push([2, `Não se vende: a moeda de um centavo de ${F}. Já ofereceram dois.`]);
  if (i && S.invencao && S.invencao.nome) T.push([2, `Vende-se: “${S.invencao.nome(i)}”, invenção de ${F}. Funciona. Falta saber para quê.`]);
  if (num(dz(G).n) >= 3) T.push([2, `Vende-se: quadro de ${F}. Acompanha uma seta indicando o lado de cima.`]);
  if (s.h && s.h.n) T.push([2.5, `Doa-se: capa de ${s.h.n}, com bolso para lanche. Só para uso no bairro.`]);
  if (m) T.push([2.5, `Precisa-se: presidente para ${m.ar ? m.ar + ' ' : ''}${m.n}. Paga-se em almoço. A louça é por conta de quem governa.`]);
  if (r) T.push([2, `Compra-se: a figurinha que faltou a ${F} em ${r.y}. A família continua abrindo pacotinho.`]);
  if (historias(G).length >= 2) T.push([2, `Aluga-se: mochila de ${F}. Já voltou de ${historias(G).length} aventuras. A areia é original.`]);
  return T;
};
// ---------- o filme: js/sys/filme.js pergunta a cada marco; as legendas moram em filme_txt.js ----------
const COISA = { pao: 'pao', elev: 'elevador', pombo: 'pombo', chuva: 'chuva', planta: 'cacto', filme: 'tv', ctrl: 'tv', cao: 'cachorro', minuto: 'relogio', meia: 'chinelo', som: 'orelhao', cafe: 'cafe', porta: 'chave', musica: 'violao' }, LUGAR = { trem: 'trem', balao: 'balao', rio: 'navio', caverna: 'livro', farol: 'farol', museu: 'boneco', acampamento: 'sapo' };
AC.filme = (m, q, add, h) => {
  const a = m.age, t = String(m.t), SP = S.poder, pd = () => { const k = ((SP && SP.L) || []).find(z => SP.P[z].i === m.icon); return COISA[k] || 'lua'; };
  if (m.icon === '🏳️' && q(/^Fundou (.+)/, x => add('pais', a < 16 ? 'quintal' : 'palanque', a, 46, 2, { m: x, p: h.amigos(a).slice(0, 1), o: { t: 'PAÍS NOVO' } }))) return true;
  if (q(/^Passou a Presidência d.+ para (.+)/, x => { const p = h.npc(m.pid, x[1]); if (p) add('paisfaixa', 'familia', a, 34, 1, { p: [p] }); })) return true;
  if (q(/^Descobriu um poder: (.+)/, x => add('poder', 'estranho', a, 38, 1, { m: x, o: { q: pd(), m: 'riso' } })) || q(/^Virou (?:herói|heroína) de bairro: (.+)/, x => add('heroi', 'quintal', a, 42, 2, { m: x })) || q(/^Entrou para a Liga dos Quase/, () => add('liga', 'familia', a, 24, 1))) return true;
  if (q(/^(.+), o seu contrário exato, virou/, x => { const p = h.npc(m.pid, x[1]); if (p) add('contrario', 'gemeo', a, 34, 2, { p: [p] }); })) return true;
  if (q(/^Guardou um segredo a vida inteira/, () => add('segredo', 'janela', a, 42, 1, { o: { ceu: 'ouro', m: 'feliz' } })) || q(/^Contou o maior segredo da vida para (.+)/, x => { const p = h.npc(m.pid, x[1]); if (p) add('segredoconta', 'sofa', a, 42, 2, { p: [p] }); })) return true;
  if (q(/^Zerou “O Último Centavo”/, () => add('centavo', 'premio', a, 48, 2, { o: { t: 'OITO DE OITO' } })) || q(/^Completou o álbum da Copa de (\d+)/, x => add('album', 'livro', a, 28, 2, { m: x, o: { t: 'COPA DE ' + x[1] } })) || q(/^Ganhou um letreiro no (.+)/, x => add('letreiro', 'palco', a, 38, 2, { m: x, o: { t: 'HOJE' } }))) return true;
  if (q(/^Ganhou a feira de ciências com (.+)/, x => add('feira', 'premio', a, 32, 2, { m: x, o: { t: '1º LUGAR' } })) || (m.icon === '🪛' && q(/^([AO]s? “.+”) mud(?:ou|aram) a sua vida/, x => add('invento', 'trampo', a, 50, 2, { m: [0, x[1].charAt(0).toLowerCase() + x[1].slice(1)], o: { l: 'laboratorio' } })))) return true;
  if (q(/^Vendeu o primeiro quadro, “(.+)”/, x => add('quadro', 'janela', a, 30, 2, { m: x, o: { ceu: 'ouro', m: 'riso', mo: 'dinheiro' } })) || q(/^Fez a primeira exposição/, () => add('exposicao', 'premio', a, 42, 2, { o: { t: 'EXPOSIÇÃO', c: 'basico' } }))) return true;
  const z = marcos().find(y => y[2] === m.icon && y[1].test(t)); if (!z) return false;
  if (z[0] === 9) add('podervira', 'estranho', a, 56, 2, { o: { q: pd(), m: 'feliz' } });
  else { const d = S.aventura.L.find(y => y.ic === m.icon), i = d && d.id, g = Object.assign({ grupo: 'aventura', G: t }, m.pid && h.npc(m.pid) ? { p: [h.npc(m.pid)] } : {}); add('aventura', i === 'ilha' ? 'praia' : 'estranho', a, 40, 2, Object.assign(g, { o: { q: LUGAR[i] || 'lua', m: 'riso', ceu: 'ouro' } })); }
  return true;
};
// ---------- as manchetes dos selos ----------
const PX = S.press;
if (PX && Array.isArray(PX.HEADS)) PX.HEADS.unshift(
  [/^Artista de circo/, c => [`Morre ${c.N}, artista de circo. A rede continua armada`, 'A sessão das oito foi mantida, com uma cadeira vazia na primeira fila.']],
  [/^Apresentador/, c => [`Morre ${c.N}. O programa volta depois do comercial`, 'A placa de aplausos acendeu sozinha. A plateia obedeceu, de pé.']],
  [/^Artista plástic/, c => [`Morre ${c.N}. Críticos ainda discutem qual lado é para cima`, 'Os quadros subiram de preço antes do café.']],
  [/ de bairro$/, c => [`Morre ${c.N}, ${c.g('herói', 'heroína')} de bairro. A capa está no varal`, 'Ninguém da rua conhecia a identidade secreta, responderam todos, ao mesmo tempo.']],
  [/poder inútil$/, c => [`Morre ${c.N}, que tinha um poder e acertou a hora de usar`, 'Foi uma vez só. Quem estava lá não precisou de duas.']],
  [/de um país$/, c => [`Luto oficial num país de poucos habitantes: morre ${c.N}`, 'O gabinete se reuniu na cozinha. A louça foi suspensa por três dias.']],
  [/país de família$/, c => [`Morre ${c.N}, que governava um país guardado numa pasta`, 'A sucessão será decidida depois do almoço, por quem lavar a louça.']],
  [/^Aventureir/, c => [`${c.N} sai para mais uma aventura e desta vez não deixa bilhete`, 'Deixou a mochila. Dentro havia areia de três lugares diferentes.']],
  [/de vantagem$/, c => [`Morre ${c.N}. A história para de crescer aqui`, 'Existem cinco versões. A família escolheu a maior.']],
  [/^Inventor.* cedo demais$/, c => [`Morre ${c.N}, que inventou antes da hora`, 'O mundo pediu desculpas pelo atraso.']],
  [/fim de semana$/, c => [`Morre ${c.N} e deixa uma gaveta que ninguém quer abrir`, 'A família pede que não liguem nada na tomada até segunda ordem.']],
  [/Último Centavo/, c => [`Morre ${c.N}, que acertou as oito perguntas`, 'A nona ficou no ar.']],
  [/álbum completo$/, c => [`Morre ${c.N}, ${c.g('dono', 'dona')} de um álbum sem buraco`, 'Colecionadores fizeram fila no velório, com as repetidas no bolso.']]
);
})();
