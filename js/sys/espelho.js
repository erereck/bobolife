/* BoboLife — Espelho: aparência e estilo (prefixo vs_, estado G.vs; o que a pessoa usa fica em p.av.x, desenhado por js/avatar.js).
   O prefixo ep_ / G.ep já era do emprego.js, por isso vs_.

   · Espelho (toque no rosto da Ficha, ou em Ações): cabelo, cor, rosto, cabeça, joias, roupa e tatuagem, com prévia na hora
     e o palpite de alguém da sua vida.
   · Salão com gente: quem corta tem nome, idade, fofoca em capítulos e, um dia, alguém que herda a tesoura. Corte errado existe
     e dura até o ano que vem. A própria franja às 2h da manhã está sempre disponível.
   · Idade: a família escolhe até os 5, a criança pede dos 6 aos 11, dos 12 aos 17 pede ou faz escondido.
   · Moda do ano: a cada 4–6 anos, uma invenção; quem usou guarda na gaveta (moda volta).
   · Estúdio de tatuagem: desenho, lugar, nome, frase (às vezes com erro) e cobertura.
   · "Você, ao longo da vida": um retrato por década, com a roupa e o cabelo daquele ano, na Ficha e na tela de morte.

   G.vs = { v, s [salões: { n, g, a, av, c, y, vi, b, f, ap }], l comprimento do cabelo 0–3, c0 último corte solto, gr { c, y } deixando crescer,
            tp [ trocas com prazo { k, v, set, y, ruim } ], m { i, y, n } moda, mo [[id, ano]] modas que já houve, gv [ids na gaveta],
            h [[idade, código do visual]] histórico, r { década: [idade, nota, contexto] } retratos, tt tatuador, f foto da escola, u já mexeu,
            bl estágio da calvície já avisado, dc última década com corte novo, fq falas usadas } */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const VS = B.sys.espelho = {};
const AV = () => B.av || {};
const UI = () => B.ui;
const P = x => B.price(x);
const esc = s => B.esc(String(s ?? ''));
const o = () => B.o();
const g = (m, f) => B.g(m, f);
const gp = (p, m, f) => B.gp(p, m, f);
const F = p => B.first(p);
const one = a => (a && a.length ? B.pick(a) : null);
const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const low = s => String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1);
const lista = a => (a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const quem = p => `${gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}${['mae', 'pai'].includes(p.rel) ? '' : ' ' + F(p)}`;
const Quem = p => cap(quem(p));
const hs = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

// ======================================================================
// MODAS (o desenho de cada uma está em AV.MODA)
// ======================================================================
const MODA = VS.MODA = {
  bb: { n: 'Boné em cima de boné', um: 'dois bonés, um em cima do outro', leg: 'dois bonés', t: ['A moda do ano é boné em cima de boné. O de baixo é por causa do sol. O de cima, ninguém soube explicar.', 'Todo mundo começou a usar dois bonés ao mesmo tempo. A indústria do boné nega envolvimento.'] },
  pl: { n: 'Planta na cabeça', um: 'um vasinho com muda para usar na cabeça', leg: 'o vasinho', t: ['Virou moda andar com um vasinho de planta na cabeça. A floricultura abriu filial dentro da chapelaria.', 'A moda do ano é planta na cabeça. No ônibus, quem rega é o cobrador.'] },
  an: { n: 'Antena de mola', um: 'uma tiara com antena de mola', leg: 'as antenas', t: ['Virou moda usar antena de mola na cabeça. Nas reuniões, dá para ver de longe quem concorda.', 'As anteninhas de mola tomaram conta da cidade. Quem espirra perde a dignidade por dois segundos.'] },
  pz: { n: 'Presilha gigante', um: 'uma presilha do tamanho de um sapato', leg: 'a presilha gigante', t: ['A moda agora é presilha do tamanho de um sapato. Duas pessoas já ficaram presas na porta giratória do banco.', 'Presilha gigante virou febre. O detector de metais do aeroporto pediu férias.'] },
  ol: { n: 'Óculos de uma lente só', um: 'uns óculos de uma lente só', leg: 'a lente única', t: ['Óculos de uma lente só viraram moda. Custam o dobro, porque vêm com atitude.', 'A moda do ano é enxergar com metade dos óculos. As óticas vendem a outra lente separada.'] },
  pq: { n: 'Colar de pão de queijo', um: 'um colar de pão de queijo', leg: 'o colar comestível', t: ['A moda do ano é colar de pão de queijo. Costuma durar até as quatro da tarde.', 'Colar de pão de queijo virou moda. Os cachorros da rua nunca foram tão sociáveis.'] },
  cf: { n: 'Gola de coador de café', um: 'uma gola de coador de café', leg: 'a gola de coador', t: ['Gola de coador de café virou moda. O café da firma passou o mês inteiro com borra.', 'A alta-costura descobriu o coador de papel. O número 103 veste melhor.'] },
  nu: { n: 'Cabelo-nuvem', um: 'uma tinta azul e um pacote de algodão', leg: 'o cabelo-nuvem', t: ['O cabelo-nuvem tomou conta da cidade: azul-claro, com tufos de algodão. Em dia de vento, vira previsão do tempo.', 'A moda do ano é cabelo-nuvem. As farmácias racionaram o algodão.'] },
  bv: { n: 'Bigode de canetinha', um: 'uma canetinha azul', leg: 'o bigode de canetinha', t: ['Virou moda desenhar bigode de canetinha. A papelaria esgotou o azul em dois dias.', 'Bigode de canetinha é a moda do ano, e vale para todo mundo. O de verdade ficou com cara de exagero.'] },
  sv: { n: 'Sobrancelha verde-limão', um: 'um potinho de tinta verde-limão', leg: 'a sobrancelha verde-limão', t: ['Sobrancelha verde-limão é a moda do ano. Do outro lado da rua, parece gente revisada com marca-texto.', 'Todo mundo pintou a sobrancelha de verde-limão. O trânsito agradece à noite.'] },
  mn: { n: 'Brinco de meia', um: 'um par de brincos de meia', leg: 'os brincos de meia', t: ['Brinco de meia virou moda. Está resolvido o mistério de onde ia parar a que some na máquina.', 'A moda do ano é brinco de meia, uma de cada cor. Combinar o par é considerado amador.'] },
  cu: { n: 'Curativo no nariz', um: 'uma caixa de curativo colorido', leg: 'o curativo', t: ['Todo mundo apareceu de curativo no nariz, sem machucado nenhum. A farmácia botou na vitrine.', 'A moda do ano é curativo no nariz. O pronto-socorro passou uma semana confuso.'] }
};
const MODAS = Object.keys(MODA);

// ======================================================================
// ESTADO
// ======================================================================
const st = (G = B.G) => {
  if (!G || !G.me) return null;
  let s = G.vs;
  if (!s || typeof s !== 'object' || s.v !== 1) s = G.vs = { v: 1, s: [], tp: [], mo: [], gv: [], h: [], r: {} };
  const av = G.me.av || (G.me.av = B.avGen ? B.avGen() : { skin: 2, hair: 0, style: 0, eye: 0 });
  const x = av.x || (av.x = {});
  if (!x.v) { if (G.me.age > 0) s.mg = G.me.age; // vida que começou antes do espelho: o que o traço pintava sozinho vira escolha de verdade
    x.v = 1;
    const a = G.me.age, tr = G.me.traits || [];
    if (a >= 13 && a <= 29 && (tr.includes('artista') || tr.includes('aventureiro')) && AV().look) { const L = AV().look(Object.assign({}, G.me, { av: Object.assign({}, av, { x: {} }) }), {}); const k = AV().FUN && AV().FUN[L.cor]; if (k) { x.h = k; s.tp.push({ k: 'h', v: null, set: k, y: G.year + Math.max(1, 30 - a) }); } }
    if (!x.c && G.me.g !== 'f' && a >= 13 && a <= 40 && tr.includes('encrenqueiro')) x.c = 'mo';
  }
  return s;
};
VS.st = st;
const X = (G = B.G) => { st(G); return G.me.av.x; };
const CUT = id => (AV().CUT || {})[id];
const look = (G = B.G) => AV().look(G.me, {});
const baseC = (G = B.G) => { try { const L = look(G); return AV().base(G.me, G.me.av, G.me.age, L.R).c; } catch (e) { return 'cl'; } };
const corteAtual = (G = B.G) => X(G).c || baseC(G);
// comprimento de verdade (0–3): penteado preso não corta nada
const comprimento = (G = B.G) => { const s = st(G), c = CUT(corteAtual(G)) || {}; if (s.l != null && X(G).c) return s.l; return c.l == null ? 1 : c.l; };
const calvo = (G = B.G) => { try { return look(G).bald; } catch (e) { return 0; } };
const preso = G => { const s = st(G); return s.tp.find(t => t.ruim) || null; }; // corte errado: trancado até o ano que vem
const fam = G => { const ps = B.parents().filter(p => !p.away); return ps.find(p => p.rel === 'mae') || ps[0] || B.npcs('avo')[0] || B.npcs(['padrasto', 'tio']).find(p => p.age >= 18) || null; };
const luto = G => G.npcs.find(p => !p.alive && ['mae', 'pai', 'filho', 'conjuge', 'irmao', 'melhoramigo', 'avo'].includes(p.rel) && p.deathYear === G.year) || null;

// ---------- código do visual (para o histórico, o álbum e a tira das décadas) ----------
const KEYS = ['c', 'h', 'b', 's', 'o', 'l', 'y', 'e', 't', 'tk', 'n', 'nk', 'r', 'k', 'q', 'q2', 'w', 'i', 'm', 'lz'];
const NUMK = { tk: 1, nk: 1, k: 1, q: 1, w: 1, i: 1, lz: 1 };
const enc = x => KEYS.filter(k => x[k] != null && x[k] !== '').map(k => k + '=' + x[k]).concat(x.p && x.p.length ? ['p=' + x.p.join('+')] : []).join(';');
const dec = s => { const x = { v: 1 }; String(s || '').split(';').forEach(t => { const i = t.indexOf('='); if (i < 1) return; const k = t.slice(0, i), v = t.slice(i + 1); if (k === 'p') x.p = v.split('+'); else if (KEYS.includes(k)) x[k] = NUMK[k] ? +v : v; }); return x; };
const anota = G => { const s = st(G), c = enc(X(G)), l = s.h[s.h.length - 1], a = G.me.age; if (l ? l[1] === c : !c) return; if (l && l[0] === a) l[1] = c; else s.h.push([a, c]); if (s.h.length > 40) s.h.splice(1, 1); };
// visual da pessoa numa idade: { x } com cabelo, roupa e as tatuagens que já existiam
const naIdade = (h, T, a) => { let c = ''; for (const e of h || []) { if (e[0] <= a) c = e[1]; else break; } const x = dec(c); const t = (T || []).filter(z => (z[4] ?? 99) <= a); if (t.length) x.T = t; return x; };
// álbum de fotos (js/sys/album.js chama com a foto e o dono)
VS.naFoto = (ph, own) => { try { if (typeof ph[8] === 'string') return dec(ph[8]); if (own && own.vs && !(own.vs.mg && (ph[1] | 0) < own.vs.mg)) return naIdade(own.vs.h, own.vs.T, ph[1] | 0); } catch (e) { console.error('espelho foto', e); } return null; };
VS.dono = G => (G && G.vs && G.vs.h ? { h: G.vs.h, mg: G.vs.mg, T: G.me && G.me.av && G.me.av.x && G.me.av.x.T } : null);
VS.codigo = (G, a) => { const c = G && G.vs && G.vs.h && !(G.vs.mg && a < G.vs.mg) ? enc(naIdade(G.vs.h, null, a)) : ''; return c; };

// ======================================================================
// RETRATOS: contexto congelado (uniforme, coroa, calvície) + histórico do visual
// ======================================================================
const bucket = a => (a < 5 ? 0 : a < 13 ? 1 : a < 20 ? 2 : Math.floor(a / 10) + 1);
const FN = VS.congela = (G = B.G) => {
  const K = look(G), z = {};
  if (K.fit && K.fit !== 'x' && K.fit !== 'tee' && K.fit !== 'knit') z.f = K.fit;
  if (K.head && !K.x.t && !K.moda) z.h = K.head;
  if (!z.h && K.glasses === 'esc' && !K.x.o) z.h = 'shades';
  if (K.jid && (z.f || z.h)) z.j = K.jid;
  if (K.bald) z.b = K.bald;
  if (z.f === 'suit' && K.jcat === 'Aviação') z.v = 1;
  const d = ['miopia', 'acne'].filter(i => K.dis(i)).map(i => i[0]).join(''); if (d) z.d = d;
  if (K.usa === false && (G.me.av.glasses || d.includes('m')) && G.me.age >= 6) z.o = 1; // enxerga sem óculos (lente, cirurgia)
  return z;
};
const ZK = ['f', 'h', 'j', 'b', 'v', 'd', 'o'];
const zenc = z => ZK.map(k => z[k] ?? '').join('|').replace(/\|+$/, '');
const zdec = s => { const z = {}; String(s || '').split('|').forEach((v, i) => { if (v !== '') z[ZK[i]] = 'bvo'.includes(ZK[i]) ? +v : v; }); return z; };
// o quanto este ano merece virar o retrato da década
const nota = (x, z, a) => { const c = CUT(x.c); let n = 1; if (c && c.ruim) n = 6; else if (x.m) n = 5; else if (x.h && !['pr', 'ca', 'cm'].includes(x.h)) n = 3.4; if (z.h === 'grad') n = Math.max(n, 3.6); if (z.f === 'astro' || z.h === 'crown') n = Math.max(n, 5.5); if (z.f === 'jail') n = Math.max(n, 4.6); if (z.f && !['school', 'polo', 'patch'].includes(z.f)) n = Math.max(n, 2.6); if (x.t || x.b || x.w || x.r) n += 0.5; if (a === 0) n = 0.5; return n; };
const retrata = G => {
  if (!G || !G.me) return;
  const s = st(G), a = G.me.age, x = X(G), z = FN(G); anota(G);
  const b = bucket(a), n = nota(x, z, a), v = s.r[b];
  if (!v || n > v[1] || (n === v[1] && hs(a + G.me.first) % 3 === 0)) s.r[b] = [a, n, zenc(z)];
};
const LEG_F = { coat: 'de jaleco', guard: 'de farda', fire: 'de bombeiro', chef: 'na cozinha', waiter: 'de gravata-borboleta', suit: 'de terno', royal: 'de faixa real', jail: 'fase laranja', astro: 'fora da Terra', school: 'de uniforme', patch: 'no aperto' };
const legenda = (x, z, a, L) => {
  const c = CUT(x.c);
  if (c && c.ruim) return low(c.n);
  if (x.m && MODA[x.m]) return MODA[x.m].leg;
  if (z.f === 'astro' || z.f === 'jail') return LEG_F[z.f];
  if (z.h === 'crown') return 'de coroa';
  if (z.h === 'grad') return 'a formatura';
  if (a < 3) return ['zero preocupação', 'primeiro penteado', 'cara de recém-chegad' + o()][hs(a + '') % 3];
  if (x.h && AV().DYE[x.h] && !['pr', 'ca', 'cm'].includes(x.h)) return 'fase ' + low(AV().DYE[x.h][0]).replace(/o$/, 'a');
  if (z.f && LEG_F[z.f]) return LEG_F[z.f];
  if (x.w) return 'a peruca';
  if (x.b && ['le', 'gd', 'bg'].includes(x.b)) return low(AV().BARBA[x.b]);
  if (x.t && AV().CHAPEU[x.t]) return low(AV().CHAPEU[x.t]);
  if (z.b === 2) return 'testa sem fim';
  if (x.r === 'cou' || x.r === 'tim' || x.r === 'mac') return low(AV().PECA[x.r]);
  if (c) return low(c.n);
  if (a >= 60) return ['cabelo de prata', 'sem pressa', 'cara de quem já viu'][hs(L + a) % 3];
  return ['cara lavada', 'de camiseta', 'dia comum', 'do jeito que veio'][hs(L + a) % 4];
};
// os retratos em ordem: { a, x, z, leg, svg }
const retratos = (G = B.G) => {
  const s = st(G), T = X(G).T;
  const ks = new Set(Object.keys(s.r).map(Number));
  for (let b = 0; b < bucket(G.me.age); b++) ks.add(b); // década sem retrato (save antigo): a cara de fábrica daquela idade
  const L = [...ks].sort((p, q) => p - q);
  // o retrato de hoje dispensa um quase igual, tirado no ano passado
  const R = L.filter((b, i) => { const r = s.r[b], n = s.r[L[i + 1]]; return !(r && n && b > 1 && n[0] - r[0] < 4 && r[1] <= n[1] + 0.5); }).map(b => {
    const r = s.r[b], a = r ? r[0] : Math.min(G.me.age, [2, 8, 16][b] ?? (b - 1) * 10 + 4), z = r ? zdec(r[2]) : a >= 6 && a < 18 ? { f: 'school' } : {}, x = naIdade(s.h, T, a);
    if (z.o && !x.o) x.o = 'no';
    const p = { id: 'me', first: G.me.first, g: G.me.g, age: a, alive: true, hap: a < 5 ? 88 : 70, traits: [], av: Object.assign({}, G.me.av, { x }) };
    let svg = ''; try { svg = B.avatar(p, { ctx: z }); } catch (e) { console.error('espelho retrato', e); }
    return { a, b, leg: legenda(x, z, a, G.me.first), svg };
  });
  let ant = '', n = 0; const ja = {}; for (const r of R) { if (r.leg === ant) { n++; r.leg = n === 1 ? 'ainda ' + ant : (ant === 'testa sem fim' ? ['vista panorâmica', 'área livre', 'brilho natural', 'idem'] : ['idem', 'firme na decisão', 'marca registrada', 'nem pensar em mudar'])[Math.min(3, n - 2)]; } else { ant = r.leg; n = 0; if (ja[ant]) r.leg = { 'testa sem fim': 'vista panorâmica', 'a formatura': 'a outra formatura' }[ant] || ant; ja[ant] = 1; } }
  return R;
};
VS.retratos = retratos;

// ======================================================================
// TROCAS COM PRAZO (corte errado, foto da escola, tinta que sai)
// ======================================================================
const troca = (G, k, set, anos, ruim) => {
  const s = st(G), x = X(G), ja = s.tp.find(t => t.k === k);
  s.tp = s.tp.filter(t => t.k !== k);
  s.tp.push(Object.assign({ k, v: ja ? ja.v : x[k] ?? null, set, y: G.year + anos }, ruim ? { ruim: 1 } : {}));
  x[k] = set;
};
const fixa = (G, k, v) => { const s = st(G), x = X(G); s.tp = s.tp.filter(t => t.k !== k); if (v == null || v === '') delete x[k]; else x[k] = v; };
const marca = G => { const s = st(G); s.u = G.year; anota(G); };
// corta de verdade: guarda o comprimento e o corte que vale quando soltar o cabelo
const corta = (G, id) => { const s = st(G), c = CUT(id); if (!c) return; if (!c.solto) { s.l = c.l; s.c0 = id; } else if (s.l == null) s.l = Math.max(c.l, comprimento(G)); delete s.gr; fixa(G, 'c', id); marca(G); };
const estraga = (G, id) => { const s = st(G), x = X(G); if (s.l == null) s.l = comprimento(G); delete s.gr; if (!x.c && !s.tp.some(t => t.k === 'c')) s.c0 = null; troca(G, 'c', id, 1, 1); marca(G); retrata(G); };
const RUINS = ['xb', 'xd', 'xc', 'xp'];

// ======================================================================
// SALÃO
// ======================================================================
const NM_S = { f: ['Neusa', 'Marlúcia', 'Sueli', 'Rosângela', 'Dalva', 'Ivonete', 'Creusa', 'Marinalva'], m: ['Wanderley', 'Edmilson', 'Adenor', 'Genivaldo', 'Juarez', 'Edivaldo', 'Osmar', 'Valdir'] };
const NM_CASA = ['Tesoura Amiga', 'Dois Espelhos', 'Cabelo e Conversa', 'Fio Solto', 'Corta e Conta', 'Boa Ponta', 'Entre Cachos', 'Bem Penteado'];
const novoSalao = (G, ap) => {
  const br = (G.country || 'BR') === 'BR', gn = ap ? ap.g : B.chance(0.5) ? 'f' : 'm';
  let n = ap ? ap.n : ''; for (let i = 0; !n || (i < 8 && G.npcs.some(p => p.first === n)); i++) n = br ? B.pick(NM_S[gn]) : B.firstName(gn, G.country);
  const av = ap && ap.av ? ap.av : B.avGen(); av.x = Object.assign({ v: 1 }, av.x, { r: B.pick(['alt', 'soc', 'pol', 'mac']), k: B.pick([1, 2, 4, 5, 6, 7, 8]) });
  if (B.chance(0.6)) av.x.h = B.pick(['rs', 'rx', 'vm', 'tq', 'ac', 'pl']);
  return { n, g: gn, a: ap ? ap.a : B.rand(26, 44), av, c: ap ? ap.c : B.pick(NM_CASA), p: G.country || 'BR', ci: G.city, y: G.year, vi: 0, b: 0, f: B.rand(0, FOF.length - 1), fc: 0 };
};
const salao = (G = B.G, cria = true) => { const s = st(G), pa = G.country || 'BR'; let q = s.s.find(z => z.p === pa && (!z.ci || z.ci === G.city)); if (q && !q.ci) q.ci = G.city; if (!q && cria) { q = novoSalao(G); s.s.push(q); if (s.s.length > 3) s.s.shift(); } return q || null; };
const idadeS = (G, q) => q.a + (G.year - q.y);
const pes = (G, q) => ({ id: 'vs_s', first: q.n, last: '', g: q.g, age: idadeS(G, q), alive: true, rel: 'conhecido', bond: 78, av: q.av });
const realeza = G => (G.royal ? ['monarch', 'heir', 'emerito'].includes(G.royal.st) : G.mode === 'royal');
const nomeS = (G, q) => (realeza(G) ? `${gp(q, 'cabeleireiro', 'cabeleireira')} da corte` : `Salão ${q.c}`);

// fofocas em capítulos (sem nome de ninguém: servem em qualquer cidade do mundo)
const FOF = [
  ['Sumiu a samambaia do síndico do meu prédio. Só ficou o prato.', 'Lembra da samambaia? Apareceu um bilhete no elevador: “ela está bem”. Com letra de médico.', 'O síndico instalou câmera por causa da samambaia. Filmou ele mesmo, de madrugada, mudando as plantas de lugar. É sonâmbulo.', 'Acharam a samambaia no segundo andar, com a dentista. Viva, podada e com nome. O nome é Cláudio.', 'O síndico foi buscar o Cláudio e ficou para jantar. Já faz três semanas.', 'Casaram, o síndico e a dentista. Eu fiz o cabelo da noiva e aparei a samambaia.'],
  ['Tenho um cliente que vem todo mês pintar o bigode. Só o bigode. O cabelo é branquinho.', 'Perguntei do bigode pintado. Ele disse que a mulher o conheceu assim e tem boa memória.', 'A mulher do bigode apareceu aqui. Pinta o cabelo da mesma cor que ele usa. Um não sabe do outro.', 'Marquei os dois do bigode no mesmo horário, sem querer. Ficaram se olhando pelo espelho uns dez minutos.', 'Os do bigode agora vêm juntos e dividem o potinho de tinta. Economizam metade.'],
  ['Abriu um salão bem na frente do meu. Cobra a metade. Faz uma semana que eu não durmo.', 'Fui no salão da frente, de disfarce, cortar o cabelo. Cortaram bem. Que raiva.', 'O dono do salão da frente veio cortar aqui, de óculos escuros. Reconheci pela orelha.', 'Fizemos um acordo, eu e o da frente: ele fica com a barba, eu com o cabelo, e ninguém mais faz promoção.', 'O da frente se aposentou e me deixou a cadeira boa. É essa aí em que você está sentando.'],
  ['Tem uma noiva fazendo teste de penteado comigo desde março. Já foram onze.', 'A noiva dos onze penteados trocou de vestido e de igreja. O noivo é o mesmo, por enquanto.', 'O noivo veio sozinho perguntar qual penteado ganhou. Mostrei a foto do coque. Ele chorou.', 'Casaram ontem. Foram de moto. De capacete. Onze penteados para isso.', 'A noiva da moto voltou. Está grávida e quer ver uns penteados de bebê.'],
  ['Apareceu um gato aqui no salão. Só senta no colo de quem vai pedir desconto.', 'Descobri que o gato tem dono. Tem três. Cada um acha que é o único.', 'Os três donos do gato se encontraram aqui no sábado. Foi uma acareação. O gato dormiu.', 'Fizeram guarda compartilhada do gato, com planilha. Ele não leu.', 'O gato ganhou um avental. Não corta, mas é quem mais recebe gorjeta.'],
  ['Achei um bilhete dentro da poltrona de espera. Só dizia: “ele sabe”.', 'Perguntei a todo cliente quem é o “ele” do bilhete. Metade ficou branca. Adoro esse bairro.', 'Um senhor confessou: o “ele” seria o neto, que descobriu que o peixe da foto era de plástico.', 'Veio outra pessoa confessar outra coisa. Já são quatro confissões para um bilhete só.', 'Descobri. O bilhete veio com a poltrona, que é usada. Não contei para ninguém e o movimento dobrou.'],
  ['Uma cliente pediu o cabelo igual ao de uma foto. Era uma foto dela mesma.', 'A cliente da foto voltou. Agora quer igual ao da foto que tirou no dia do corte.', 'A da foto trouxe a filha, que quer o corte da mãe na primeira foto. Eu estou com dor de cabeça.', 'A avó veio também. O corte original era dela, de quando foto era de papel. Encerramos o caso.']
];
const CONVERSA = ['Dizem que vai chover. Dizem isso desde terça.', 'O secador novo tem três velocidades: morno, quente e boa sorte.', 'Quem corta em casa sempre me conta que foi o primo.', 'Já me pediram corte “igual, mas diferente”. Eu entendi, e é isso que me preocupa.', 'Hoje entrou um rapaz só para perguntar as horas. Saiu com luzes.', 'Cabelo cresce. Boleto também, mas para cabelo eu tenho tesoura.', 'O rádio daqui só pega uma estação. Já sei a novela inteira e nunca vi um rosto.', 'Tenho uma teoria sobre gente que reparte o cabelo do lado esquerdo, mas só conto no fim do ano.', 'Uma criança mordeu o pente ontem. Venceu o pente.', 'Eu varro o chão e penso: dá para saber o mês inteiro do bairro por essa vassoura.', 'O segredo do salão é a revista velha. Ninguém tem pressa quando a fofoca é de outra década.', 'Teve gente que dormiu na cadeira hoje. Cobrei só o corte. A soneca é cortesia.'];
// o que essa pessoa sabe da sua vida: [chave, G => frase]
const SABE = [
  ['mae', G => { const m = B.npcs('mae').find(p => !p.away); return m && G.me.age >= 25 && `Sua mãe esteve aqui ontem. Contou que você não liga. Contou para mim, para três clientes e para o rapaz do gás.`; }],
  ['ex', G => { const e = B.npcs('ex')[0]; return e && `${F(e)} também corta aqui, sabia? Fica tranquil${o()}: só cortei torto.`; }],
  ['par', G => { const p = B.partner(); return p && p.rel === 'namorado' && (p.together || 0) >= 2 && G.me.age >= 18 && `${F(p)} perguntou, assim como quem não quer nada, que tamanho é o seu anel. Eu respondi que só entendo de cabelo.`; }],
  ['conj', G => { const p = B.spouse && B.spouse(); return p && `${F(p)} veio semana passada e pediu para eu nunca mais deixar você escolher corte ${g('sozinho', 'sozinha')}. Só estou repassando.`; }],
  ['chefe', G => { const p = B.npcs('chefe')[0]; return p && G.job && `${F(p)}, ${gp(p, 'seu chefe', 'sua chefe')}, pinta o cabelo comigo às sete da manhã, de capuz. Você não ouviu isso de mim.`; }],
  ['teen', G => { const p = B.kids().find(k => k.age >= 12 && k.age <= 17); return p && `${F(p)} passou aqui perguntando quanto custa platinar. Eu disse que só com você junto. Aí perguntou quanto custa o meu silêncio.`; }],
  ['ini', G => { const p = B.npcs('inimigo')[0]; return p && `${F(p)} sentou nessa cadeira terça e falou de você quarenta minutos. Cobrei hora extra.`; }],
  ['irm', G => { const p = B.npcs('irmao').find(k => k.age >= 14); return p && `${F(p)} me mostrou uma foto sua de criança. Eu não ri na hora.`; }],
  ['fama', G => (G.fame || 0) >= 45 && 'Me ofereceram dinheiro pelo cabelo que caiu no chão na sua última visita. Varri bem depressa.'],
  ['cela', G => (G.record || []).length > 0 && !G.prison && 'Esse tempo que você passou fora, eu guardei a sua cadeira. Sentou gente nela, mas avisei que era emprestada.'],
  ['bebe', G => B.kids().some(k => k.age === 0) && 'Bebê novo em casa, né? Deita aí no lavatório. Eu lavo devagar e ninguém precisa saber que você dormiu.'],
  ['desemp', G => !G.job && G.me.age >= 22 && G.me.age < 60 && G.edu.stage === 'done' && !G.flags.retired && G.money < B.price(8000) && 'Está sem trabalho, eu soube. Hoje o corte é por conta da casa. A fofoca eu continuo cobrando.'],
  ['rico', G => G.money > B.price(2e6) && 'Eu li na revista quanto você tem. Calma, o preço é o mesmo. Só vou caprichar mais no “bom dia”.'],
  ['velho', G => { const q = salao(G, false); return q && G.me.age >= 65 && q.vi >= 8 && 'Você corta comigo há tanto tempo que já tem cabelo seu na fundação deste prédio.'; }],
  ['estud', G => G.edu.stage === 'facul' && 'Semana de prova, né? Dá para ver pelo couro cabeludo.'],
  ['viz', G => !!(G.home || G.rent) && G.me.age >= 22 && 'Seu vizinho veio reclamar de barulho. Eu perguntei de quem. Ele disse que era do secador.']
];
const fofoca = (G, corte) => {
  const s = st(G), q = salao(G); q.vi++; q.b = Math.min(10, q.b + 1);
  if (luto(G)) return { t: null, n: `${q.n} não puxou assunto. Lavou, cortou, e no fim passou o secador um pouco mais do que precisava.` };
  const us = s.fq || (s.fq = '');
  if (q.vi > 1 && B.chance(0.55)) { const L = SABE.filter(z => !us.includes(z[0] + ',') && (corte || z[0] !== 'desemp')).map(z => { let t = null; try { t = z[1](G); } catch (e) { t = null; } return t ? [z[0], t] : null; }).filter(Boolean); const c = one(L); if (c) { s.fq += c[0] + ','; return { t: c[1], k: c[0] }; } }
  if (q.f != null && q.fc < FOF[q.f].length) return { t: FOF[q.f][q.fc++] };
  const li = (q.fl || (q.fl = [])); if (q.f != null && !li.includes(q.f)) li.push(q.f);
  const L = FOF.map((_, i) => i).filter(i => !li.includes(i)); if (L.length && B.chance(0.75)) { q.f = B.pick(L); q.fc = 1; return { t: FOF[q.f][0] }; }
  return { t: B.freshPick('vs_conv', CONVERSA) };
};

// ======================================================================
// PALPITE: alguém da sua vida comenta o que você acabou de experimentar
// ======================================================================
const REA = {
  any: [['mae', () => 'Tá bonito. Comeu?'], ['mae', () => 'Vira de lado. Vira. É, tá bom.'], ['pai', () => 'Mudou alguma coisa? Não fala. Eu descubro.'], ['pai', () => 'No meu tempo... deixa. Ficou bom.'], ['avo', () => 'Você está a cara de alguém. Já vou lembrar quem.'], ['par', () => 'Eu ia gostar de qualquer jeito. Mas gostei desse jeito.'], ['par', () => 'Fica assim. Não mexe mais. Mexeu.'], ['irmao', () => 'Nota sete, e estou sendo família.'], ['irmao', () => 'Vou querer emprestado.'], ['filho', () => 'Você vai me buscar na escola assim?'], ['filho', () => 'Tá legal. Não posta.'], ['amigo', () => 'Quem é você e o que fez com a minha amizade?'], ['amigo', () => 'Combinou com a sua cara de segunda-feira.'], ['colega', () => 'Reunião importante ou perdeu aposta?'], ['neto', () => 'Ficou estiloso. Dá pra ganhar um lanche?']],
  corte: [['mae', () => 'Cadê o seu cabelo? Eu gostava do seu cabelo.'], ['pai', () => 'Cortou os dois lados iguais? Então está certo.'], ['avo', () => 'Agora dá para ver esses olhos.'], ['par', () => 'Posso passar a mão? Já passei.'], ['amigo', () => 'Isso aí é corte de quem vai contar uma novidade.'], ['irmao', () => 'A sua orelha sempre foi desse tamanho?'], ['filho', () => 'Parece outra pessoa. Uma pessoa que sabe usar pente.']],
  cor: [['mae', () => 'Isso sai no banho, né? Diz que sai.'], ['pai', () => 'Pelo menos na multidão a gente te acha.'], ['avo', () => 'Que linda essa cor. É do computador?'], ['par', () => 'A fronha branca mandou lembranças.'], ['amigo', () => 'Combina com o seu extrato bancário.'], ['filho', () => 'Meus amigos vão falar disso até o recreio.'], ['colega', () => 'Dá para ver da outra sala. É um elogio.']],
  ruim: [['mae', () => 'Vem cá que eu te amo.'], ['pai', () => 'Já pensou em usar boné?'], ['avo', () => 'Quem fez isso com você? Eu quero o nome.'], ['par', () => 'Cresce. É a parte boa do cabelo.'], ['irmao', () => 'Posso tirar foto? Já tirei.'], ['amigo', () => 'Eu ia fazer piada, mas não achei por onde começar.'], ['filho', () => 'Hoje eu vou a pé.']],
  moda: [['mae', () => 'Todo mundo está usando isso ou só você?'], ['pai', () => 'Eu usei coisa pior. Queimei as fotos.'], ['avo', () => 'Isso já foi moda no meu tempo. Também não entendi na época.'], ['par', () => 'Eu saio com você. Mas a gente senta no fundo.'], ['amigo', () => 'Comprou onde? É para eu não passar nem perto. Onde é?'], ['filho', () => 'Se você está usando, já acabou.'], ['irmao', () => 'Vai se arrepender em alta resolução.']],
  chapeu: [['mae', () => 'Tira para comer.'], ['pai', () => 'Esse aí é meu?'], ['par', () => 'Ficou misterioso. Um mistério simples, mas ficou.'], ['amigo', () => 'Escondendo o quê aí embaixo?'], ['avo', () => 'Cabeça quente é meio caminho andado para a saúde.'], ['filho', () => 'Você vai usar isso em lugar fechado?']],
  barba: [['mae', () => 'Quando eu beijar, vai arranhar.'], ['par', () => 'Tem um farelo aí. Tinha ontem também.'], ['pai', () => 'A minha crescia mais. Só comentando.'], ['filho', () => 'Parece o moço do livro de história.'], ['amigo', () => 'Isso é barba ou é preguiça com nome?']],
  roupa: [['mae', () => 'Leva um casaco.'], ['pai', () => 'Esse pano é bom. Dura uns trinta anos.'], ['par', () => 'Agora eu vou ter que trocar a minha.'], ['amigo', () => 'Vai aonde assim? Eu vou junto.'], ['filho', () => 'A gente combinou de não combinar.'], ['irmao', () => 'Essa eu reconheço. É do meu armário.']],
  joia: [['avo', () => 'Eu tinha uma igualzinha. Aliás, cadê a minha?'], ['par', () => 'Isso brilha ou é você?'], ['mae', () => 'Cuidado que enrosca na blusa.'], ['amigo', () => 'Chique. Paga o almoço, então.']],
  make: [['mae', () => 'Pega o meu batom bom. Mas devolve.'], ['par', () => 'Está um arraso. Só não encosta na minha camisa.'], ['amigo', () => 'Quem fez esse delineado? Me passa o contato.'], ['avo', () => 'No meu tempo era só beliscar a bochecha.']]
};
const grupoR = p => (['namorado', 'noivo', 'conjuge'].includes(p.rel) ? 'par' : p.rel === 'melhoramigo' ? 'amigo' : ['chefe'].includes(p.rel) ? 'colega' : p.rel);
const palpite = (G, k) => {
  const ps = G.npcs.filter(p => p.alive && !p.away && p.rel !== 'pet' && (p.age || 0) >= 6 && (p.bond ?? 50) >= 25 && !G.prison && !B.away());
  const L = []; for (const c of [k, k, 'any']) for (const [r, f] of REA[c] || []) { const q = ps.filter(p => grupoR(p) === r); if (q.length) L.push([B.pick(q), f]); }
  const pet = B.npcs('pet')[0]; if (pet && B.chance(0.12)) return { p: null, n: pet.first, t: { Gato: 'olhou, piscou devagar e foi embora.', Papagaio: 'gritou “bonito!” e depois riu.', Cachorro: 'latiu para você e, no meio do latido, reconheceu.' }[pet.species] || 'não demonstrou reação.', pet: pet.icon };
  const nv = L.filter(z => z[1]() !== VS._ult), c = one(nv.length ? nv : L); if (!c) return null;
  VS._ult = c[1](); return { p: c[0], n: ['mae', 'pai'].includes(c[0].rel) ? B.relName(c[0]) : F(c[0]), t: VS._ult };
};
const alegra = G => { if (B.limit('vs_hap', 1)) B.stat('hap', 2); }; // mudar o visual anima um pouco, uma vez por ano

// ======================================================================
// O ANO
// ======================================================================
const ativa = G => { const s = G && G.vs; return s && s.m && G.year < s.m.y + s.m.n ? s.m.i : ''; };
// quem está na moda este ano: gente de 8 a 50, um terço dela; o resto acha ridículo
const onda = (p, R) => { const G = B.G, id = ativa(G); if (!id || !p || p.age < 8 || p.alive === false || p.rel === 'pet' || p.id === 'vs_s') return ''; return R(41 + G.vs.m.y % 97) < (p.age < 26 ? 0.4 : p.age < 45 ? 0.22 : p.age < 60 ? 0.08 : 0.03) ? id : ''; };
const corteNovo = G => { // corte que combina com a idade, diferente do atual
  const me = G.me, L = look(G), a0 = corteAtual(G);
  for (let i = 0; i < 12; i++) { const c = AV().base(Object.assign({}, me), Object.assign({}, me.av, { cs: B.rand(0, 99), ct: null, x: null, tx: AV().tx(me.av) }), me.age, L.R).c; if (c !== a0 && CUT(c)) return c; }
  return null;
};
const ano = G => {
  const s = st(G), x = X(G), a = G.me.age, L = []; // L: linhas possíveis [peso, prioridade, fn]
  const cor = (p, pr, fn) => L.push([p, pr, fn]);
  const livre = !G.prison && !B.away();
  // 1. trocas com prazo vencido
  for (const t of s.tp.slice()) {
    if (G.year < t.y) continue;
    s.tp = s.tp.filter(z => z !== t);
    if (x[t.k] !== t.set) continue;
    if (t.v == null) delete x[t.k]; else x[t.k] = t.v;
    if (t.ruim) cor(2, 5, () => B.freshPick('vs_volta', ['O cabelo cresceu e aquele corte virou só história. As fotos, infelizmente, não crescem.', 'Você passou a mão na cabeça e sentiu cabelo do tamanho certo. Foi um bom dia.', 'O corte errado enfim sumiu. O pessoal ainda espera uns meses para fazer piada de novo.', 'Seu cabelo voltou ao normal. Você continua sem confiar em tesoura de cozinha.']));
    else if (t.k === 'h' && a >= 13) cor(1, 1, () => B.freshPick('vs_desb', ['A cor do seu cabelo desbotou até ninguém saber dizer qual era. Você deixou sair.', 'A tinta foi embora de lavagem em lavagem. A toalha ficou com tudo.', 'Seu cabelo voltou à cor de nascença, com uma ou outra ponta em protesto.']));
  }
  if (a < 1) { retrata(G); return; }
  // 2. deixando crescer: um comprimento por ano, até chegar no corte escolhido
  if (s.gr && !preso(G)) {
    if (G.year >= s.gr.y) { const c = s.gr.c; delete s.gr; s.l = CUT(c).l; s.c0 = CUT(c).solto ? s.c0 : c; fixa(G, 'c', c); cor(3, 6, () => B.freshPick('vs_cresc', [`O cabelo finalmente chegou onde você queria: ${low(CUT(c).n)}. Levou o tempo que levou.`, `Depois de muito boné e pouca paciência, seu cabelo cresceu: ${low(CUT(c).n)}.`, `${cap(CUT(c).n)}, enfim. O pente estranhou a distância.`])); }
    else { s.l = Math.min(3, (s.l ?? 1) + 1); const m = s.l >= 2 ? (look(G).tx >= 2 ? 'cv' : 'cp') : x.c; if (m) fixa(G, 'c', m); cor(1, 2, () => B.freshPick('vs_meio', ['Seu cabelo está naquela fase em que nem prende, nem solta, nem ajuda.', 'No meio do caminho entre curto e comprido, seu cabelo tomou uma decisão por dia.', 'Você está deixando o cabelo crescer. Por enquanto, ele só está deixando você descabelad' + o() + '.'])); }
  }
  // 3. moda do ano
  if (s.m && G.year >= s.m.y + s.m.n) {
    const id = s.m.i; delete s.m; s.mf = G.year;
    if (x.m === id && !s.tei) { fixa(G, 'm', null); if (!s.gv.includes(id)) s.gv.push(id); cor(2, 4, () => B.freshPick('vs_fim', [`${MODA[id].n}: acabou a moda, e a sua parte dela foi para a gaveta. Dizem que volta.`, `De uma semana para a outra, ninguém mais usava ${MODA[id].leg}. Você foi ${g('o último', 'a última')} a saber.`, `${MODA[id].n} saiu de moda. O objeto foi para a gaveta e as fotos ficaram.`])); }
    else if (G.log.some(b => b.items.some(i => i && typeof i.t === 'string' && MODA[id].t.some(t => i.t.includes(t))))) cor(1, 1, () => B.freshPick('vs_fim2', // só acaba no diário a moda que começou no diário
      [`A moda acabou. Ninguém mais admite ter usado ${MODA[id].leg}.`, `${MODA[id].n} saiu de moda numa terça-feira. Na quarta, as lojas juravam que nunca tinham vendido.`]));
  }
  if (!s.m && a >= 4 && G.year >= (s.mp || (s.mp = G.year + B.rand(0, 4)))) {
    const ja = s.mo.map(z => z[0]), nv = MODAS.filter(i => !ja.includes(i)), antiga = s.mo.find(z => G.year - z[1] >= 22 && !s.mo.some(w => w !== z && w[0] === z[0] && w[1] > z[1]));
    const volta = antiga && (nv.length < 3 || B.chance(0.45)), id = volta ? antiga[0] : B.pick(nv.length ? nv : MODAS);
    s.m = { i: id, y: G.year, n: B.rand(1, 2) }; s.mo.push([id, G.year]); if (s.mo.length > 20) s.mo.shift();
    s.mp = G.year + s.m.n + B.rand(3, 5);
    const q = fam(G), ex = realeza(G) ? 'Até o palácio' : null;
    if (livre && a <= 11 && q && B.chance(0.6)) { fixa(G, 'm', id); cor(4, 7, () => `${B.pick(MODA[id].t)} ${Quem(q)} comprou para você também: ${MODA[id].um}. Há fotos.`); }
    else if (volta && s.gv.includes(id)) cor(4, 7, () => { B.stat('hap', 3); return `${MODA[id].n} voltou à moda. A vitrine chama de “retrô”. Você ainda tem o original, na gaveta, e nunca se sentiu tão à frente do seu tempo.`; });
    else cor(3, 3, () => (volta ? `${MODA[id].n}: a moda de ${antiga[1]} voltou. Os jovens acham que inventaram agora.` : (ex && B.chance(0.3) ? `${B.pick(MODA[id].t)} ${ex} aderiu, com discrição.` : B.pick(MODA[id].t))));
  }
  // 4. foto da escola: o penteado que a família fez
  const q = fam(G);
  if (livre && !s.f && a >= 6 && a <= 9 && q && !preso(G) && G.edu.stage === 'fund') {
    const l = comprimento(G), pen = B.pick(l >= 3 ? ['td', 'mc', 'kx', 'rc'] : l >= 2 ? ['mc', 'kx', 'pf'] : ['kg', 'kg', 'kx']);
    cor(4, 8, () => {
      s.f = a; troca(G, 'c', pen, 1);
      const nm = { td: 'duas tranças tão apertadas que você passou o dia com cara de surpresa', mc: 'duas chiquinhas em alturas diferentes', kx: 'um chafariz bem no alto da cabeça', rc: 'um rabo de cavalo que puxou até as sobrancelhas', pf: 'um puff caprichado, com laço', kg: 'gel suficiente para uma família inteira' }[pen];
      return B.freshPick('vs_escola', [`Dia de foto na escola. ${Quem(q)} ${pen === 'kg' ? 'passou' : 'fez'} ${nm}. O fotógrafo disse “natural, natural” e desistiu.`, `Foto da escola: ${quem(q)} acordou mais cedo só para ${pen === 'kg' ? 'passar' : 'fazer'} ${nm}. Essa foto vai aparecer no seu casamento.`, `${Quem(q)} caprichou para a foto da escola: ${nm}. Você saiu piscando. Eles compraram o pacote com doze.`, `Para a foto da turma, ${quem(q)} escolheu ${nm}. Todo mundo sorriu. Você estava tentando mexer a testa.`]);
    });
  }
  // 5. calvície chegando
  const cv = calvo(G);
  if (cv > (s.bl || 0) && !x.w && !['cr', 'rz'].includes(x.c)) {
    s.bl = cv;
    cor(4, 6, () => (cv === 1 ? B.freshPick('vs_calvo1', ['Sua testa ganhou uns dois dedos este ano. O pente percebeu antes de você.', 'As entradas chegaram. Você passou a escolher de que lado bate o vento.', 'O ralo do banheiro sabe de uma coisa que o espelho ainda está tentando te contar com jeito.']) : B.freshPick('vs_calvo2', ['O alto da sua cabeça foi declarado área livre. Dos lados, o cabelo segue firme.', 'Você passou protetor solar na cabeça pela primeira vez. Doeu menos que a constatação.', 'Sobrou cabelo dos lados e atrás. Na frente, ficou a vista.'])));
  } else if (cv < (s.bl || 0)) s.bl = cv;
  // 6. quem corta o seu cabelo também envelhece
  const sl = salao(G, false);
  if (sl && livre && sl.vi > 0) {
    const i = idadeS(G, sl);
    if (!sl.ap && i >= 56 && sl.vi >= 3) { const gn = B.chance(0.5) ? 'f' : 'm'; let n = ''; for (let k = 0; !n || (k < 8 && G.npcs.some(p => p.first === n)); k++) n = B.firstName(gn, G.country); sl.ap = { n, g: gn, a: B.rand(20, 27), av: B.avGen(), y: G.year }; cor(2, 4, () => `${sl.n}, do ${nomeS(G, sl)}, arrumou ${gp(sl.ap, 'um aprendiz', 'uma aprendiz')}: ${n}. ${gp(sl.ap, 'Ele', 'Ela')} varre muito bem e segura a tesoura como quem segura um peixe.`); }
    else if (i >= 66 && B.chance((i - 64) * 0.07)) {
      const ap = sl.ap || { n: '', g: 'f', a: 24, y: G.year }, nv = novoSalao(G, { n: ap.n || B.firstName(ap.g, G.country), g: ap.g, a: ap.a + (G.year - ap.y), av: ap.av, c: sl.c }), anos = G.year - sl.y;
      nv.b = 3; nv.vi = 1; st(G).s = s.s.map(z => (z === sl ? nv : z));
      cor(3, 8, () => { const v = [`${sl.n} se aposentou depois de ${B.anos(anos)} cortando o seu cabelo. A tesoura ficou com ${nv.n}, que treinou na sua cabeça sem te contar.`, `Último corte de ${sl.n}, que vai morar perto do mar. Na saída, te contou o final de uma fofoca de ${G.year - Math.max(3, Math.round(anos / 2))}. Quem fica na cadeira é ${nv.n}.`]; return B.pick(v); });
    } else if (sl.vi >= 2 && s.u && G.year - s.u >= 5) cor(1, 1, () => B.freshPick('vs_saud', [`${sl.n}, do salão, mandou um áudio: “sumiu, hein? Tenho três novidades e uma é sobre o seu prédio”.`, `Você passou em frente ao salão e ${sl.n} fez com a mão o gesto de tesoura. Foi um convite ou uma ameaça.`, `${sl.n} perguntou por você a um cliente em comum. O cabelo sente falta, a fofoca mais.`]));
  }
  // 7. quem nunca mexeu no espelho ainda corta o cabelo de vez em quando (só muda se a linha sair)
  const dc = a >= 13 ? bucket(a) : 0;
  if (livre && !s.u && !G.me.av.ct && dc && (s.dc || 1) < dc && a - (s.dy || 0) >= 6 && a % 10 >= 1 && !preso(G) && !s.gr && cv < 2) {
    cor(4, 5, () => {
      const fun = a <= 19 && !x.h && (B.trait('artista') || B.trait('aventureiro')) && B.chance(0.75);
      if (fun) { s.dc = dc; s.dy = a; const h = B.pick(['rs', 'az', 'rx', 'tq', 'vm', 'lj']); troca(G, 'h', h, B.rand(3, 9)); return B.freshPick('vs_fun', [`Você apareceu em casa de cabelo ${low(AV().DYE[h][0])}. Ninguém disse nada por onze segundos.`, `Cabelo ${low(AV().DYE[h][0])}. Foi ideia sua, com tinta de uma amiga e coragem de um vídeo.`, `Você pintou o cabelo de ${low(AV().DYE[h][0])}. A toalha branca da família também.`]); }
      const c = corteNovo(G); if (!c) return null;
      s.dc = dc; s.dy = a; if (!CUT(c).solto) { s.l = CUT(c).l; s.c0 = c; } x.c = c; const n = low(CUT(c).n);
      return B.freshPick('vs_decada', [`Você mudou o cabelo: ${n}. Levou uma semana para parar de se assustar no espelho.`, `Visual novo: ${n}. Duas pessoas repararam. Uma achou que você estava doente.`, `Você cansou do cabelo de sempre e mudou: ${n}. O documento ficou com a foto antiga, e agora, na portaria, pedem um segundo documento.`, `Cabelo novo: ${n}. Você passou a semana procurando vitrine com reflexo.`, `Você levou uma foto de referência para o corte. Ficou outra coisa, e ficou bom: ${n}.`, `Cabelo novo (${n}). O celular passou duas semanas sem reconhecer a sua cara e pediu a senha.`, `Você apareceu de cabelo novo: ${n}. Todo mundo disse que tinha alguma coisa diferente. Um chutou os óculos.`, `Num sábado sem planos, você entrou no salão para aparar as pontas. Saiu com outra cabeça: ${n}.`]);
    });
  }
  // uma linha por ano, no máximo; a mais importante primeiro
  if (L.length) { L.sort((p, r) => r[1] - p[1]); const c = L[0]; B.cor({ k: 'vs_' + c[1], p: c[0], fn: c[2] }); }
};
B.on('afterYear', G => { try { if (!G.dead) ano(G); } catch (e) { console.error('espelho ano', e); } }, 58);
B.on('afterYear', G => { try { if (!G.dead) retrata(G); } catch (e) { console.error('espelho retrato', e); } }, 97);
B.on('death', G => { try { retrata(G); const x = X(G), K = look(G); x.z = Object.assign(VS.congela(G), x.m ? { m: x.m } : {}); if (K.fit === 'suit' && !x.z.f) x.z.f = 'suit'; delete x.z.d; } catch (e) { console.error('espelho morte', e); } }, 5);
B.on('newLife', (G, legado, old) => {
  try {
    const x0 = G.me.av && G.me.av.x; if (x0 && x0.z) delete x0.z;
    G.vs = null; delete G.vs; if (G.me.av) { G.me.av.x = Object.assign({ v: 1 }, x0 || {}); }
    const s = st(G); s.dc = bucket(G.me.age); s.bl = calvo(G);
    if (legado && old && old.vs) { // a família continua no mesmo salão, e a moda do ano não recomeça
      const sl = old.vs.s && old.vs.s.find(z => z.p === (G.country || 'BR')); if (sl) s.s = [Object.assign({}, sl, { b: Math.min(5, sl.b), vi: Math.min(1, sl.vi) })];
      if (old.vs.m) s.m = Object.assign({}, old.vs.m); s.mo = (old.vs.mo || []).slice(-8); s.mp = old.vs.mp;
    }
    if (G.me.age >= 1) retrata(G);
  } catch (e) { console.error('espelho vida nova', e); }
}, 88);
// implante capilar da tela Saúde
if (B.cure && !B.cure._vs) { const c0 = B.cure, w = function (id) { const r = c0.apply(this, arguments); try { if (r && id === 'calvicie' && B.G) X(B.G).i = 1; } catch (e) { } return r; }; w._vs = true; B.cure = w; }

// ======================================================================
// O DIÁRIO CONTA, O ROSTO MOSTRA: textos que já existiam no jogo e mudam o visual
// ======================================================================
const tatua = (G, d, lugar, texto, pid) => { const x = X(G), T = x.T || (x.T = []); T.push([d, lugar, texto || 0, 0, G.me.age, pid || 0]); if (T.length > 9) T.shift(); retrata(G); };
const SINAIS = [
  [/^Franja cobrindo meio rosto/, G => { if (comprimento(G) < 2) st(G).l = 2; corta(G, 'fe'); troca(G, 'h', 'pr', 3); }],
  [/^Boina, livro de capa preta/, G => troca(G, 't', 'boi', 2)],
  [/^Agora você tem 14 bonés|^Você agora tem 14 bonés/, G => { troca(G, 't', 'bon', 7); st(G).bl = 2; }],
  [/^(Careca assumido!|Você raspou e descobriu uma cicatriz)/, G => { corta(G, 'rz'); st(G).bl = 2; }],
  [/^Você voltou com a cabeça cheia de pontinhos/, G => { X(G).i = 1; }],
  [/^Você pintou o cabelo de azul\./, G => troca(G, 'h', 'az', 3)],
  [/^Ficou um azul incrível/, G => troca(G, 'h', 'az', 2)],
  [/^Ficou verde-piscina/, G => troca(G, 'h', 'vd', 1)],
  [/^Platinado perfeito/, G => troca(G, 'h', 'pl', 2)],
  [/textura de miojo cru/, G => { troca(G, 'h', 'pl', 1); troca(G, 't', 'bon', 1); }],
  [/^A franja ficou reta, simétrica/, G => corta(G, comprimento(G) >= 3 ? 'lf' : comprimento(G) >= 2 ? 'cf' : 'fj')],
  [/^A franja ficou em formato de escadinha/, G => estraga(G, 'xf')],
  [/cortou a franja com a tesoura da cozinha\. A crise passou/, G => estraga(G, 'xf')],
  [/de um jeito que o cabeleireiro chamou de "ousado"/, G => { const c = corteNovo(G); if (c) corta(G, c); }],
  [/^Você ganhou o corte de cabelo com o aprendiz/, G => estraga(G, B.pick(RUINS))],
  [/^Cabelo curtinho, cabeça fresca, zero piolho/, G => corta(G, 'mq')],
  [/^Você raspou a cabeça junto\./, G => corta(G, 'rz')],
  [/corte de cabelo novo\.$/, G => estraga(G, 'xe')],
  [/^Você serviu (o Exército|no Tiro de Guerra)|cabelo raspado e acordar às 5h|Corte de cabelo: m/, G => { if (comprimento(G) >= 1) corta(G, 'mq'); }],
  [/^Você comprou uma moto esportiva e uma jaqueta de couro/, G => { fixa(G, 'r', 'cou'); fixa(G, 'k', 11); }],
  // tatuagens
  [/^Anos depois, um turista te informou que a frase significa/, G => tatua(G, 'mand', 'br')],
  [/^Ficou lindo e .+ chorou de emoção\. Dizem que dá azar/, G => { const p = B.partner(); tatua(G, 'nome', 'co', p ? F(p) : 'Amor', p && p.id); }],
  [/^Um raminho de alecrim no pulso/, G => tatua(G, 'ramo', 'br')],
  [/^A tatuagem com o nome de um amor antigo virou, .+ um cacto/, G => { const T = X(G).T || [], t = T.find(z => z[0] === 'nome' && z[5]); if (t) { t[0] = 'cact'; t[2] = 0; } }],
  [/^Maior de idade e com o RG na mão, você fez/, G => tatua(G, { 'uma estrelinha': 'estr', 'um coração com um raio': 'cora', 'o símbolo do infinito': 'infi' }[B.flag('tn_tattoo_d')] || 'fras', 'cs', 'libertas')],
  [/^Contra todas as probabilidades, abençoaram! .+passarinho/, G => tatua(G, 'pass', 'om')],
  [/^O tatuador errou uma letra\. Agora você chama/, G => { const k = B.kids()[0]; if (k) tatua(G, 'nome', 'om', trocaL(F(k)), k.id); }],
  [/^Você pediu "Carpe Diem"\. Saiu/, G => tatua(G, 'fras', 'br', 'Carpe Diet')],
  [/^A frase em latim ficou linda/, G => tatua(G, 'fras', 'br', 'Carpe diem')],
  [/^Você finalmente fez o tribal da adolescência/, G => tatua(G, 'trib', 'om')],
  [/^Você VENCEU o reality! .+uma tatuagem de coqueiro/, G => tatua(G, 'coqu', 'om')],
  [/^Agora .+ no seu braço pra sempre\. Você mostra até pro frentista/, G => { const k = B.kids()[0]; if (k) tatua(G, 'nome', 'om', F(k), k.id); }],
  [/^Você tatuou o nome de todos os netos no braço/, G => { const k = B.npcs('neto')[0]; if (k) tatua(G, 'nome', 'om', F(k), k.id); }],
  [/^Você nunca pisou num navio, mas a âncora ficou linda/, G => tatua(G, 'anco', 'om')],
  [/^A tatuagem mais clássica do Brasil/, G => tatua(G, 'nome', 'om', 'Mãe')],
  [/Agora a turma tem uniforme: .+ dominó/, G => tatua(G, 'dome', 'br')],
  [/^Você tatuou "([^"]+)" dentro de um coração, com letra caprichada/, (G, m) => tatua(G, 'nome', 'om', m[1])]
];
const log0 = B.log;
B.log = function (t) {
  const r = log0.apply(this, arguments);
  try { const G = B.G; if (typeof t === 'string' && G && G.me && !VS._mudo) for (const [re, fn] of SINAIS) { const m = re.exec(t); if (m) { fn(G, m); anota(G); break; } } } catch (e) { console.error('espelho sinal', e); }
  return r;
};

// ======================================================================
// NO SALÃO: cortar, pintar, alisar, alongar
// ======================================================================
const PRECO = { corte: 60, meia: 25, cor: 180, luz: 220, tinta: 35, quim: 250, mega: 900, peruca: 800, pierc: 120, moda: 30 };
const eu = G => Object.assign({}, G.me, { hap: Math.max(56, G.me.hap || 60) });
// resultado com o rosto novo no alto; no diário vai só a linha curta
const mostra = (G, titulo, corpo, fala, linha, c) => {
  retrata(G); const s = st(G); if (s.lg !== G.year) { s.lg = G.year; s.ln = 0; } // no máximo duas linhas por ano no diário; corte errado sempre conta
  if (linha && (c === 'bad' || s.ln < 2)) { s.ln++; B.log(linha, c === 'bad' ? 'bad' : ''); }
  return { t: ' ', nolog: true, keep: true, av: eu(G), title: titulo, c, html: `<p class="vs-res">${corpo}</p>${fala && fala.t ? `<p class="vs-fof"><b>${esc(salao(G).n)}:</b> “${aspa(fala.t)}”</p>` : fala && fala.n ? `<p class="vs-fof">${esc(fala.n)}</p>` : ''}` };
};
const OPS = { xb: 'A máquina escorregou. Tem um buraco, e não é pequeno.', xd: 'Ficou em degraus. Dá para apoiar um copo.', xc: 'Saiu um capacete. Nem o vento mexe.', xp: 'Você pediu “um volume”. Vieram três.', xf: 'A franja subiu. E subiu torta.' };
const aspa = t => esc(String(t).replace(/“/g, "‘").replace(/”/g, "’"));
const menor = G => G.me.age < 18;
const pinta = id => (id === 'pl' ? 'platinou o cabelo' : id === 'cm' ? 'pintou o cabelo cor de mel' : `pintou o cabelo de ${COR_F[id]}`);
const paga = (G, v) => (menor(G) ? true : realeza(G) ? true : B.pay(P(v)));
const custo = (G, v) => (menor(G) ? 'a família paga' : realeza(G) ? 'por conta da corte' : B.fmt(P(v)));
const SEMGR = { t: 'O dinheiro não dá para isso hoje. O espelho, por enquanto, é de graça.', icon: '💸' };

VS.cortar = (id, modo) => {
  const G = B.G, c = CUT(id); if (!c) return null;
  if (preso(G)) return { t: 'Não sobrou cabelo para mais uma ideia. Ano que vem.', icon: '✂️' };
  if (modo === 'casa') {
    if (!B.limit('vs_casa', 2)) return { t: 'A tesoura foi escondida de você até o ano que vem.', icon: '✂️' };
    const bom = B.away() ? 0.35 : 0.5 + (B.trait('artista') ? 0.2 : 0) + (B.trait('azarado') ? -0.15 : 0) + (c.l === 0 ? 0.4 : 0);
    if (B.chance(bom)) { corta(G, id); alegra(G); return mostra(G, 'Deu certo?!', esc(B.pick([`Você cortou, olhou, cortou mais um pouquinho e parou na hora certa. Ficou ${low(c.n)} mesmo.`, `${c.n}, feito em casa, com espelho de mão e fé. Ficou bom. Conte para todo mundo.`, `Ninguém vai acreditar que foi você. A pia acredita.`])), null, `Você cortou o próprio cabelo (${low(c.n)}) e deu certo.`); }
    const r = B.pick(B.away() ? ['xb', 'xd'] : RUINS); estraga(G, r); B.stat('hap', -2);
    return mostra(G, CUT(r).n, esc(`${B.away() ? 'Sem gravidade, o cabelo não cai: ele te cerca. ' : ''}${OPS[r]} Até o ano que vem, é isso.`), null, `Você tentou ${low(c.n)} em casa e saiu ${low(CUT(r).n)}. Dura até o ano que vem.`, 'bad');
  }
  if (modo === 'cela') { if (!B.limit('vs_cela', 2)) return { t: 'O barbeiro do pavilhão tem fila até o mês que vem.', icon: '✂️' }; corta(G, id); return mostra(G, c.n, esc('O barbeiro do pavilhão não faz perguntas. Também não aceita reclamação.'), null, `O barbeiro do pavilhão cortou o seu cabelo: ${low(c.n)}.`); }
  if (!B.limit('vs_salao', 4)) return { t: `${salao(G).n} olhou para a sua cabeça e disse: “dá um descanso para ela”.`, icon: '💇' };
  const meia = modo === 'aprendiz', q = salao(G);
  if (!paga(G, meia ? PRECO.meia : PRECO.corte)) return SEMGR;
  const erra = B.chance(meia ? 0.35 : q.vi ? 0.03 : 0.08), fala = fofoca(G, !meia && !menor(G) && !realeza(G)), quemc = meia && q.ap ? q.ap.n : q.n;
  if (fala && fala.k === 'desemp') B.money(P(PRECO.corte)); // “hoje é por conta da casa”
  if (erra) { const r = B.pick(RUINS); estraga(G, r); B.stat('hap', -2); return mostra(G, CUT(r).n, esc(`${quemc} girou a cadeira devagar demais. ${OPS[r]} O silêncio durou onze segundos.`), fala, `${quemc} errou a mão no seu cabelo: ${r === 'xb' ? 'um buraco' : low(CUT(r).n)}. Dura até o ano que vem.`, 'bad'); }
  corta(G, id); alegra(G);
  return mostra(G, c.n, esc(B.pick([`${quemc} soprou os fios da sua nuca e girou a cadeira. É você, só que ${g('novo', 'nova')}.`, `${quemc} segurou o espelhinho atrás da sua cabeça. Você disse “ótimo”, como todo mundo diz. Dessa vez estava mesmo.`, `Ficou como na foto. ${quemc} também se espantou.`, `${quemc} varreu o chão. Tinha mais cabelo ali do que você esperava.`])), fala, B.freshPick('vs_tcor', [`Você cortou o cabelo com ${quemc}: ${low(c.n)}.`, `Cabelo novo, por ${quemc}: ${low(c.n)}.`, `${quemc} passou a tesoura em você. Resultado: ${low(c.n)}.`, `Você sentou na cadeira de ${quemc} e levantou de ${low(c.n)}.`, `Tarde no salão com ${quemc}. Você saiu com menos cabelo e mais assunto (${low(c.n)}).`]));
};
const ERRA_COR = { az: 'vd', lo: 'lj', pl: 'lo', rx: 'ac', rs: 'lj', tq: 'vd', gr: 'nu', ru: 'lj', vm: 'rs', cm: 'lj' };
VS.pintar = (id, modo) => {
  const G = B.G, D = AV().DYE, nome = id ? D[id][0] : 'a cor natural';
  if (!B.limit('vs_cor', 3)) return { t: 'O couro cabeludo pediu férias da tinta até o ano que vem.', icon: '🎨' };
  if (modo === 'crepom') { troca(G, 'h', id, 1); marca(G); alegra(G); return mostra(G, 'Papel crepom', esc(`Água, papel crepom e meia hora de cabeça na bacia. ${nome}. O pescoço, as mãos e o azulejo também.`), null, `Você ${pinta(id)} com papel crepom. O azulejo do banheiro também.`); }
  if (modo === 'casa') {
    if (!paga(G, PRECO.tinta)) return SEMGR;
    const e = ERRA_COR[id]; if (e && B.chance(0.35)) { fixa(G, 'h', e); marca(G); return mostra(G, `${D[e][0]}?`, esc(`A caixa dizia ${low(nome)}. O espelho diz ${low(D[e][0])}. A caixa não atende telefone.`), null, `Você ${pinta(id)} em casa. Era o plano. Saiu ${COR_F[e]}.`, 'bad'); }
    fixa(G, 'h', id); marca(G); alegra(G); return mostra(G, id ? nome : 'De volta ao natural', esc(id ? `Ficou ${low(nome)} de verdade. A toalha branca virou toalha de ${low(nome)}.` : 'Você deixou a tinta sair e reencontrou a sua cor. Ela não guardou mágoa.'), null, id ? B.freshPick('vs_tcasa', [`Você ${pinta(id)} em casa. Só a toalha se perdeu.`, `Você ${pinta(id)} no banheiro de casa. O rejunte acompanhou.`, `Você ${pinta(id)} em casa, lendo a bula inteira. A orelha esquerda foi junto.`, `Você ${pinta(id)} em casa. A pia ainda conta essa história.`]) : 'Você deixou o cabelo voltar à cor natural.');
  }
  if (!paga(G, PRECO.cor)) return SEMGR;
  const fala = fofoca(G), q = salao(G); fixa(G, 'h', id); marca(G); alegra(G);
  return mostra(G, id ? nome : 'De volta ao natural', esc(id ? B.pick([`Três horas de papel-alumínio na cabeça e o resultado é ${low(nome)}. Deu até sinal de rádio.`, `${q.n} misturou dois potes, provou o cheiro e acertou: ${low(nome)}.`, `${nome}. O motorista na volta te chamou de artista e cobrou a mesma coisa.`]) : `${q.n} tirou a cor sem perguntar o motivo. Profissional.`), fala, id ? B.freshPick('vs_tsal', [`${q.n} ${pinta(id).replace('o cabelo', 'o seu cabelo')}. A sobrancelha não foi consultada.`, `Você ${pinta(id)} com ${q.n}. Três horas de alumínio na cabeça.`, `Você ${pinta(id)} no salão. O gato demorou a te reconhecer, e você nem tem gato.`.replace(/ O gato .+/, B.npcs('pet').length ? ` ${F(B.npcs('pet')[0])} demorou a te reconhecer.` : ' O porteiro pediu documento.'), `Você ${pinta(id)} com ${q.n} e passou o dia balançando a cabeça sem motivo.`]) : 'Você voltou à cor natural do cabelo.');
};
VS.quimica = tq => { const G = B.G, nat = AV().tx(G.me.av); if (tq === nat) { fixa(G, 'q', null); marca(G); return mostra(G, 'De nascença', esc('Você parou a química e deixou o cabelo voltar. Ele voltou falando alto.'), null, 'Você deixou o cabelo voltar à textura natural.'); } if (!B.limit('vs_quim', 1)) return { t: 'Uma química por ano. O cabelo tem sindicato.', icon: '🧴' }; if (!paga(G, PRECO.quim)) return SEMGR; const fala = fofoca(G); fixa(G, 'q', tq); marca(G); alegra(G); return mostra(G, ['Alisado', 'Ondulado', 'Cacheado', 'Crespinho'][tq], esc('Quatro horas de cadeira, um cheiro que abre qualquer nariz e um cabelo que o travesseiro não reconhece.'), fala, `Você mudou a textura do cabelo no salão: ${['liso', 'ondulado', 'cacheado', 'bem crespo'][tq]}.`); };
VS.mega = id => { const G = B.G; if (!B.limit('vs_mega', 1)) return { t: 'Aplique é um por ano. O outro ainda está pagando parcela.', icon: '💇' }; if (!paga(G, PRECO.mega)) return SEMGR; const fala = fofoca(G); const s = st(G); s.l = 3; corta(G, id); s.l = 3; if (!CUT(id).solto) s.c0 = id; alegra(G); return mostra(G, CUT(id).n, esc('Você entrou de cabelo curto e saiu com três anos de cabelo. O tempo não comentou.'), fala, `Você pôs aplique no salão. De manhã era curto; à tarde, ${low(CUT(id).n)}.`); };
VS.crescer = id => { const G = B.G, s = st(G), n = CUT(id).l - comprimento(G); s.gr = { c: id, y: G.year + n }; s.l = comprimento(G); s.u = G.year; return { t: `Agora é esperar: ${B.anos(n)} até ${low(CUT(id).n)}. A fase feia do meio está inclusa.`, icon: '🌱', toast: true, nolog: true, keep: true }; };
VS.peruca = liga => { const G = B.G; if (liga) { if (!paga(G, PRECO.peruca)) return SEMGR; fixa(G, 'w', 1); marca(G); alegra(G); return mostra(G, 'A peruca', esc('Encaixou. Agora qualquer corte cabe em você, e trocar leva quatro segundos. Cuidado só com ventilador de teto.'), null, 'Você comprou uma peruca. Ficou ótima e ninguém perguntou nada, o que é suspeito.'); } fixa(G, 'w', null); marca(G); return { t: 'Você guardou a peruca na caixa. Sua cabeça respirou fundo.', icon: '📦', toast: true, nolog: true, keep: true }; };

// criança pede, adolescente pede ou faz escondido
VS.pedir = (k, id) => {
  const G = B.G, q = fam(G), nome = k === 'c' ? low(CUT(id).n) : low(id ? AV().DYE[id][0] : 'natural');
  if (!q) return k === 'c' ? VS.cortar(id, 'salao') : VS.pintar(id, 'salao');
  if (k === 'c' && preso(G)) return VS.cortar(id, 'salao');
  if (!B.limit('vs_pedir', 2)) return { t: `${Quem(q)} respondeu antes de você abrir a boca: “já conversamos sobre isso”.`, icon: '🙅' };
  const a = G.me.age, p = 0.35 + (q.bond || 50) / 200 + (a - 6) * 0.02 - (k === 'h' && !['pr', 'ca', 'cm', 'lo'].includes(id) ? 0.2 : 0);
  if (!B.chance(p)) { const t = B.freshPick('vs_nao', ['“Quando você pagar a água do banho, a gente conversa.”', '“Você não é todo mundo.” Você nem tinha citado todo mundo.', '“Pergunta para a sua avó.” Sua avó disse para perguntar em casa.', '“Vamos ver.” Vocês dois sabem o que “vamos ver” quer dizer.', '“Quando fizer 18.” E voltou a mexer a panela.', '“Só se tirar dez em tudo.” A negociação terminou ali.']); return { t: `Você pediu ${k === 'c' ? 'o corte novo' : 'para pintar o cabelo'}. ${Quem(q)}: ${t}`, icon: '🙅', nolog: true, keep: true }; }
  B.bond(q, 1); return k === 'c' ? VS.cortar(id, 'salao') : VS.pintar(id, 'salao');
};
VS.escondido = (k, id) => {
  const G = B.G, q = fam(G), a = G.me.age, r = k === 'c' ? (a < 12 && !preso(G) && B.chance(0.6) ? null : VS.cortar(id, 'casa')) : VS.pintar(id, 'casa');
  let z = r; if (!r) { const e = B.pick(['xb', 'xf', 'xd']); if (!B.limit('vs_casa', 1)) return { t: 'A tesoura sem ponta foi parar em cima do armário.', icon: '✂️' }; estraga(G, e); z = mostra(G, CUT(e).n, esc(`Tesoura sem ponta, porta do banheiro trancada e muita convicção. ${OPS[e]}`), null, `Você cortou o próprio cabelo com a tesoura da escola: ${low(CUT(e).n)}. Dura até o ano que vem.`, 'bad'); }
  if (q && z && z.html) { const br = B.chance(0.5); if (br) B.bond(q, -2); z.html += `<p class="vs-fof">${esc(br ? B.freshPick('vs_flagra', [`${Quem(q)} descobriu em onze segundos. Recorde da casa.`, `${Quem(q)} não gritou. Pegou o celular e fotografou. Foi pior.`, `“Vai ficar sem tesoura até casar”, decretou ${quem(q)}.`]) : B.freshPick('vs_flagra2', [`${Quem(q)} riu tanto que esqueceu de brigar.`, `${Quem(q)} mostrou uma foto de quando fez igual. Ficou pior nela do que em você.`, `${Quem(q)} só comentou no terceiro dia: “eu vi, tá?”`]))}</p>`; }
  return z;
};
VS.madrugada = async () => {
  const G = B.G, r = await UI().modal({ icon: '🌙', title: 'São 2h17 da manhã', text: 'O espelho do banheiro, a tesoura da cozinha e um tutorial com 240 visualizações. Seria só um dedinho.', choices: [{ t: '✂️ Só um dedinho', cls: 'primary' }, { t: 'Largar a tesoura e dormir' }] });
  if (r !== 0) { UI().toast(B.pick(['De manhã, a franja agradeceu.', 'Você dormiu. Decisão mais madura do ano.', 'A tesoura voltou para a gaveta, contrariada.']), '😴'); return null; }
  B.limit('vs_2h', 1); estraga(G, 'xf'); B.stat('hap', -1);
  const v = B.freshPick('vs_2h', ['O dedinho virou três. Do outro lado ficou maior, aí você igualou. Aí igualou de novo.', 'Molhado, estava perfeito. Secou.', 'Você cortou reto. O espelho é que estava torto. Os dois, na verdade.', 'Às 2h40 a franja tinha quatro comprimentos e você tinha uma teoria sobre cada um.', 'O tutorial dizia “não tenha pressa”. Você leu essa parte depois.']);
  return mostra(G, 'A franja das duas da manhã', esc(v + ' Até o ano que vem, é essa.'), null, `Você cortou a própria franja às 2h da manhã. ${v}`, 'bad');
};
VS.espernear = () => { const G = B.G, q = fam(G); if (!B.limit('vs_esp', 1)) return { t: 'Você já esperneou este ano. Guarda para o ano que vem.', icon: '😤' }; const c = B.chance(0.5) && corteNovo(G); if (!c) return { t: `Você esperneou. ${q ? Quem(q) : 'Quem cuida de você'} esperou acabar e continuou penteando do mesmo jeito.`, icon: '😤', nolog: true, keep: true }; corta(G, c); st(G).u = null; return mostra(G, 'Vitória', esc(`Você esperneou com técnica e ganhou um penteado novo: ${low(CUT(c).n)}.`), null, `Você esperneou na hora de pentear e saiu com outro cabelo: ${low(CUT(c).n)}.`); };

// ======================================================================
// ESTÚDIO DE TATUAGEM (o pagamento e o contador continuam em B.sys.acts.tattoo, que chama VS.tatuar)
// ======================================================================
const PT = { nome: 400, fras: 450, mand: 300, drag: 1500, onca: 1200, trib: 800, capi: 900, jaca: 700, cave: 900, estr: 250, infi: 250, raio: 250, lua: 250, cora: 300 };
const precoT = (d, l) => (PT[d] || 600) + (l === 'ro' ? 300 : 0);
const ART = { rosa: 'uma rosa', cora: 'um coração', estr: 'uma estrela', infi: 'o símbolo do infinito', anco: 'uma âncora', borb: 'uma borboleta', cave: 'uma caveira', raio: 'um raio', dome: 'uma pedra de dominó', ramo: 'um raminho', pass: 'um passarinho', lua: 'uma lua', drag: 'um dragão', trib: 'um tribal', capi: 'uma capivara', cact: 'um cacto', coqu: 'um coqueiro', onca: 'uma onça', peix: 'um peixe', jaca: 'um jacaré', mand: 'uma frase em mandarim' };
const FRASES = [['Só Deus pode me julgar', 'Só Deus pode me jugar'], ['Gratidão', 'Gratidam'], ['Viva cada segundo', 'Viva cada segundos'], ['Família é tudo', 'Famlia é tudo'], ['Carpe diem', 'Carpe dien'], ['Nunca desista', 'Nunca dessista'], ['O sol sempre volta', 'O sal sempre volta'], ['Amor de mãe', 'Amor de mão'], ['Isso também passa', 'Isso também passas'], ['Livre', 'Livro']];
const trocaL = n => { const i = n.length > 4 ? 2 : 1; return n.slice(0, i) + (n[i + 1] || '') + n[i] + n.slice(i + 2); }; // Tatiane → Taitane
const ALIAS = [[/rosa/i, 'rosa', 'om'], [/drag/i, 'drag', 'cs'], [/amor/i, 'nome', 'co'], [/chin/i, 'mand', 'br'], [/borb/i, 'borb', 'om'], [/cave/i, 'cave', 'br']];
const tatuador = G => { const s = st(G); if (!s.tt || s.tt.p !== (G.country || 'BR')) { const gn = B.chance(0.5) ? 'f' : 'm', av = B.avGen(); av.x = { v: 1, r: 'reg', k: 11, T: [['trib', 'om'], ['raio', 'pe'], ['cave', 'co']], p: ['sep'], b: gn === 'm' ? 'ch' : 'no' }; s.tt = { n: B.freshName ? B.freshName(gn, G.country) : B.firstName(gn, G.country), g: gn, a: B.rand(24, 38), y: G.year, p: G.country || 'BR', av }; } return s.tt; };
VS.tatuar = (n, c, i) => {
  const G = B.G; let d, l, txt, pid;
  if (n && typeof n === 'object') ({ d, l, txt, pid } = n);
  else { // chamada antiga, pelo nome do item
    n = String(n || ''); if (/piercing|alargador/i.test(n)) return VS.furar(/alarg/i.test(n) ? 'alg' : 'nar');
    const m = ALIAS.find(z => z[0].test(n)) || ALIAS[0]; d = m[1]; l = m[2]; if (d === 'nome') { const p = B.partner(); txt = p ? F(p) : 'Amor'; pid = p && p.id; }
  }
  if (!B.limit('tattoo', 2)) return { t: 'O estúdio mandou cicatrizar antes de fazer outra.', icon: '🩹' };
  if (!B.pay(P(precoT(d, l)))) return { t: 'O dinheiro não dá. O desenho fica reservado, disse o estúdio. Não fica.', icon: '💸' };
  B.incFlag('tattoos'); const q = tatuador(G); let erro = false;
  if (d === 'fras') { const f = FRASES.find(z => z[0] === txt); if (f && B.chance(0.16)) { txt = f[1]; erro = true; } }
  if (d === 'nome' && txt && txt.length > 3 && B.chance(0.07)) { txt = trocaL(txt); erro = true; }
  tatua(G, d, l, txt, pid); st(G).u = G.year; const lug = AV().LUGAR[l].toLowerCase(), p = pid && G.npcs.find(z => z.id === pid);
  if (!G.flags.a_tatuagem && (d === 'mand' || (d === 'nome' && p && ['namorado', 'noivo', 'conjuge'].includes(p.rel)))) B.setFlag('a_tatuagem', d === 'mand' ? 'mandarim' : 'nome'); // o eco dessa tatuagem já existe em js/events/phases.js
  B.stat('hap', erro ? -3 : 4); if (p && p.alive && !erro) B.bond(p, 6);
  const nd = d === 'fras' || d === 'nome' ? `“${txt}”` : ART[d];
  if (erro) return mostra(G, 'Falta uma coisa', esc(`${q.n} limpou o excesso de tinta e os dois leram ao mesmo tempo: “${txt}”. Ninguém falou nada. Passaram a pomada em silêncio.`), null, `Você tatuou “${txt}”. Era para estar escrito de outro jeito.`, 'bad');
  if (d === 'nome' && p) return mostra(G, txt, esc(`${txt}, dentro de um coração, ${l === 'ro' ? 'no rosto' : 'na pele'}. ${p.alive ? (['namorado', 'noivo', 'conjuge'].includes(p.rel) ? `${F(p)} chorou. ${q.n} também, mas por outro motivo: já fez muita cobertura.` : `${F(p)} achou exagero e mostrou para todo mundo.`) : 'Agora anda sempre com você.'}`), null, `Você tatuou o nome de ${txt} em um coração.`);
  return mostra(G, d === 'fras' || d === 'nome' ? nd : AV().TT[d][0], esc(B.pick([`${q.n} disse “não vai doer nada” com a voz de quem já disse isso hoje. Doeu. Ficou ${gp({ g: 'f' }, '', 'linda')}.`, `Duas horas, um pirulito e uma conversa sobre a mãe de ${q.n}. Pronto: ${nd}.`, `${cap(nd)} ${LUGH[l]}. Você já quer outra. ${q.n} avisou que é assim que começa.`])), null, d === 'mand' ? `Você tatuou uma frase em mandarim ${LUGH[l]}. Dizem que é um provérbio.` : `Você tatuou ${nd} ${LUGH[l]}.`);
};
const ehEx = (G, t) => { if (t[0] !== 'nome' || !t[5]) return null; const p = G.npcs.find(z => z.id === t[5]); return p && ['ex', 'inimigo'].includes(p.rel) ? p : null; };
VS.cobrir = (t, d) => { const G = B.G, q = tatuador(G); if (!B.pay(P(900))) return SEMGR; const an = t[0], av = t[2]; t[0] = d; t[2] = 0; t[3] = 0; t[5] = 0; if (G.flags.a_tatuagem === 'mandarim' && an === 'mand') G.flags.a_tatuagem = 'coberta'; if (G.flags.a_tatuagem === 'nome' && an === 'nome') G.flags.a_tatuagem = 'coberta'; B.stat('hap', 4); marca(G); const n = ART[d]; return mostra(G, 'Cobertura', esc(`Onde ${an === 'nome' && av ? `estava escrito ${String(av).replace('~', '')}` : 'tinha a outra'}, agora tem ${n}. De perto, sob certa luz, dá para ler. ${q.n} pediu para evitar certa luz.`), null, `Você cobriu ${an === 'nome' && av ? `o nome de ${String(av).replace('~', '')}` : 'uma tatuagem antiga'} com ${n}.`); };
VS.riscar = t => { const G = B.G; if (!B.pay(P(80))) return SEMGR; t[2] = '~' + String(t[2]).replace('~', ''); B.stat('hap', 2); marca(G); return mostra(G, 'Riscado', esc('Dois traços por cima do nome. Mais barato que cobertura e muito mais sincero.'), null, `Você mandou riscar o nome de ${t[2].slice(1)} da tatuagem. Dá para ler do mesmo jeito.`); };
VS.laser = t => { const G = B.G, T = X(G).T; if (!B.limit('vs_laser', 1)) return { t: 'O laser é uma sessão por ano. A pele agradece.', icon: '🔦' }; if (!B.pay(P(1500))) return SEMGR; if (!t[3]) { t[3] = 0.4; marca(G); return mostra(G, 'Primeira sessão', esc('Doeu mais que fazer. Ficou uma sombra, com jeito de quem ainda não foi embora. Falta uma sessão.'), null, 'Você começou a apagar uma tatuagem a laser. Ficou um fantasma dela.'); } T.splice(T.indexOf(t), 1); if (!T.length) delete X(G).T; if (['mand', 'nome'].includes(t[0]) && ['mandarim', 'nome'].includes(G.flags.a_tatuagem)) G.flags.a_tatuagem = 'coberta'; marca(G); return mostra(G, 'Sumiu', esc('Pele limpa. Quem olhar de muito perto vai achar que é sombra. Você vai saber o que era.'), null, 'O laser terminou o serviço: a tatuagem sumiu.'); };
VS.furar = id => {
  const G = B.G, x = X(G), q = fam(G), nm = AV().PIERC[id].toLowerCase();
  if (x.p && x.p.includes(id)) { x.p = x.p.filter(z => z !== id); if (!x.p.length) delete x.p; marca(G); return { t: 'Tirou. O furinho fica de lembrança.', icon: '💎', toast: true, nolog: true, keep: true }; }
  if (!B.limit('vs_furo', 2)) return { t: 'Dois furos por ano. Você não é peneira.', icon: '💎' };
  if (!paga(G, PRECO.pierc)) return SEMGR;
  x.p = (x.p || []).concat(id); marca(G); alegra(G);
  const f = menor(G) && q ? ` ${Quem(q)} ${B.pick(['ainda não viu. Ou viu e está escolhendo as palavras.', 'perguntou se aquilo era solda.', 'perguntou se dava para tirar com imã.'])}` : '';
  return mostra(G, cap(nm), esc(`Doeu exatamente um segundo. Espirrar vai ser diferente por um mês.${f}`), null, `Você colocou um piercing (${nm}).`);
};

// ======================================================================
// TELA: O ESPELHO
// ======================================================================
let TAB = 'cabelo', DR = null, FALA = null, ULT = '', ROL = 0, GID = null; // DR: corte ou cor ainda não pago { k, id }
const CROP = { face: '22 27 56 56', rosto: '10 0 80 84', topo: '11 -3 78 78', roupa: '7 42 86 58', tudo: '4 0 92 100' };
const mini = (G, x, crop = 'rosto', extra) => { const av = Object.assign({}, G.me.av, { x: Object.assign({}, X(G), x) }); let s = ''; try { s = B.avatar(Object.assign({}, G.me, { hap: 66, av }, extra || {})); } catch (e) { console.error('espelho mini', e); } return s.replace('viewBox="0 0 100 100"', `viewBox="${CROP[crop]}"`); };
const op = (k, v, svg, nome, on, cls = '') => `<button type="button" class="vs-o${on ? ' on' : ''}${cls ? ' ' + cls : ''}" data-vs="${esc(k + ':' + (v ?? ''))}" aria-pressed="${on ? 'true' : 'false'}"><span class="vs-m">${svg}</span><span class="vs-n"><span>${esc(String(nome).split(' · ')[0])}</span>${String(nome).includes(' · ') ? `<small>${esc(String(nome).split(' · ')[1])}</small>` : ''}</span></button>`;
const grade = L => `<div class="vs-g">${L.join('')}</div>`;
const tit = (t, s) => `<h4 class="vs-h">${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</h4>`;
const cores = (k, sel) => `<div class="vs-cs" role="group" aria-label="Cor">${AV().COR.map((c, i) => `<button type="button" class="vs-c${(sel ?? 0) === i ? ' on' : ''}" style="background:${c}" data-vs="${k}:${i}" aria-label="${NCOR[i]}" aria-pressed="${(sel ?? 0) === i}"></button>`).join('')}</div>`;
const NCOR = ['vermelho', 'laranja', 'amarelo', 'verde', 'verde-água', 'azul-claro', 'azul', 'roxo', 'rosa', 'branco', 'marrom', 'azul-marinho'];
const botao = (k, t, cls = '') => `<button type="button" class="btn sm ${cls}" data-vs="${esc(k)}">${esc(t)}</button>`;
const nota0 = t => `<p class="note vs-note">${esc(t)}</p>`;

const COR_F = { pr: 'preto', ca: 'castanho', cm: 'mel', lo: 'loiro', pl: 'platinado', ru: 'ruivo', ac: 'acaju', vm: 'vermelho', rs: 'rosa', rx: 'roxo', az: 'azul', tq: 'turquesa', vd: 'verde', lj: 'laranja', gr: 'prata', nu: 'azul-nuvem' };
const desc = G => {
  const x = X(G), K = look(G), L = [];
  if (G.me.age < 3) return 'Pouco cabelo, muita personalidade.';
  if (K.moda) L.push(MODA[K.moda].leg);
  if (x.t && x.t !== 'no') L.push(low(AV().CHAPEU[x.t]) + (['pal', 'vaq', 'cor'].includes(x.t) ? '' : ' ' + NCOR[x.tk ?? 0]));
  L.push(x.w ? 'peruca' : K.bald === 2 ? 'topo livre, lados firmes' : low((CUT(K.corte) || {}).n || '') + (x.h ? ', ' + COR_F[x.h] : ''));
  if (K.bd) L.push(low(AV().BARBA[K.bd]));
  if (K.glasses && AV().OCULOS[K.glasses]) L.push('óculos ' + (K.glasses === 'gro' ? 'de ' : K.glasses === 'fin' ? 'de ' : '') + low(AV().OCULOS[K.glasses]).replace(/^(redondo|quadrado|colorido)$/, '$1s'));
  if (x.r && K.fit === 'x') L.push(low(AV().PECA[x.r]) + (x.q2 && !AV().semEstampa(x.r) ? ' ' + low(AV().QTD[x.q2]).replace(/^(capivara|coração|raio|estrela|bobo|caramelo|abacaxi)$/, z => 'de ' + z) : ''));
  const t = (x.T || []).length; if (t) L.push(t === 1 ? 'uma tatuagem' : t + ' tatuagens');
  return cap(L.slice(0, 3).join(' · '));
};

const abas = (G) => { const a = G.me.age, L = [['cabelo', '💇', 'Cabelo']]; if (a >= 6) L.push(['cor', '🎨', 'Cor']); if (a >= 3) L.push(['rosto', '🙂', 'Rosto'], ['cabeca', '🧢', 'Cabeça'], ['roupa', '👕', 'Roupa'], ['joias', '💎', 'Joias']); if (a >= 18 || (X(G).T || []).length) L.push(['tattoo', '🖋️', 'Tatuagem']); return L; };

// lista de cortes por comprimento, com os que combinam com a idade e a textura primeiro
const ORD = { 0: ['rz', 'cr'], 1: ['mq', 'dg', 'cl', 'sc', 'tp', 'bg', 'fj', 'cc', 'bc', 'px', 'tw', 'pv', 'mo', 'kg'], 2: ['ch', 'cf', 'om', 'ol', 'cv', 'cp', 'fe', 'bk', 'ng', 'dr', 'ml'], 3: ['lg', 'll', 'lf', 'bx'] };
const PRES = ['rc', 'cq', 'cd', 'cx', 'sb', 'mc', 'pf', 'tl', 'td', 'kx'];
const cortesDe = l => (ORD[l] || []).concat(Object.keys(AV().CUT).filter(k => { const c = CUT(k); return !c.ruim && !c.solto && k !== 'at' && c.l === l && !Object.values(ORD).some(z => z.includes(k)); })).filter(k => CUT(k) && !CUT(k).solto && CUT(k).l === l);

const abaCabelo = G => {
  const s = st(G), a = G.me.age, x = X(G), at = corteAtual(G), l = comprimento(G), q = fam(G), H = [], ru = preso(G), cv = calvo(G);
  const card = (k, on) => op('c', k, mini(G, { c: k, m: null, t: 'no' }), CUT(k).n.replace(', atrás da orelha', '').replace(', risca de lado', ' de lado'), on ?? (DR && DR.k === 'c' ? DR.id === k : at === k));
  if (a < 6) {
    H.push(nota0(a < 2 ? 'Por enquanto, o seu cabelo cabe num pente de boneca.' : `Até os 5 anos, quem penteia é ${q ? quem(q) : 'quem cuida de você'}. Você só entra com a cabeça.`));
    if (a >= 2) H.push(`<div class="vs-acts">${botao('do:espernear', '😤 Espernear por outro penteado')}</div>`);
    return H.join('');
  }
  if (ru) {
    H.push(nota0(`${CUT(ru.set).n}. Cabelo não se cola de volta: isso dura até o ano que vem. Até lá, dá para esconder embaixo de um chapéu ou raspar tudo e dizer que foi de propósito.`));
    H.push(`<div class="vs-acts">${botao('tab:cabeca', '🧢 Esconder com chapéu')}${botao('do:raspar', '🪒 Raspar tudo')}</div>`); return H.join('');
  }
  if (cv || x.w) {
    H.push(tit(cv === 1 && !x.w ? 'A testa avançou' : 'A testa venceu', 'o que fazer com isso é com você'));
    H.push(grade([op('cv', 'fica', mini(G, { w: null, c: x.c === 'at' || CUT(x.c || '')?.l === 0 ? null : x.c, t: 'no' }), 'Deixar assim', !x.w && !['at', 'rz', 'cr'].includes(at)), op('cv', 'rz', mini(G, { w: null, c: 'rz', t: 'no' }), 'Raspar', !x.w && at === 'rz'), op('cv', 'cr', mini(G, { w: null, c: 'cr', t: 'no' }), 'Brilhar', !x.w && at === 'cr'), op('cv', 'at', mini(G, { w: null, c: 'at', t: 'no' }), 'Atravessar', !x.w && at === 'at'), G.prison && !x.w ? '' : op('cv', 'w', mini(G, { w: 1, c: x.w ? x.c : 'cl', t: 'no' }), x.w ? 'Peruca' : `Peruca · ${B.fmt(P(PRECO.peruca))}`, !!x.w)]));
    if (!x.w && cv === 2) return H.join('');
  }
  if (s.gr) H.push(nota0(`Deixando crescer: ${low(CUT(s.gr.c).n)} em ${B.anos(Math.max(1, s.gr.y - G.year))}. Qualquer corte agora zera a contagem.`));
  if (l >= 2 || x.w) { const L = PRES.filter(k => CUT(k).l <= (x.w ? 3 : l)); if (CUT(at) && CUT(at).solto && !x.w) L.unshift(null); H.push(tit('Prender', 'de graça, desfaz quando quiser'), grade(L.map(k => (k ? card(k) : op('solta', '', mini(G, { c: s.c0 || null, t: 'no' }), 'Soltar', false))))); }
  const LB = ['Quase nada', 'Curto', 'Médio', 'Comprido'];
  for (const n of a < 12 ? [1, 2, 3] : [1, 2, 3, 0]) { const L = cortesDe(n).filter(k => a >= 12 || !['mo', 'dr', 'ml', 'pv', 'fe'].includes(k)); H.push(tit(LB[n], x.w ? 'na peruca, troca na hora' : n > l ? `${n - l === 1 ? 'falta' : 'faltam'} ${B.anos(n - l)} de cabelo${a >= 14 && !G.prison && !B.away() ? ', ou um aplique' : ''}` : ''), grade(L.map(k => card(k)))); }
  if (a >= 14 && !G.prison && !B.away()) { const nat = AV().tx(G.me.av), tq = x.q ?? nat; H.push(tit('Textura', 'no salão'), grade([0, 1, 2, 3].map(t => op('q', t, mini(G, { q: t, t: 'no', m: null }), ['Liso', 'Ondulado', 'Cacheado', 'Crespo'][t] + (t === nat ? ' (o seu)' : ''), DR && DR.k === 'q' ? DR.id === t : tq === t)))); }
  if (a >= 12 && l >= 1 && !x.w && !(cv === 2)) H.push(`<div class="vs-acts">${botao('do:madrugada', '🌙 Cortar a própria franja às 2h da manhã')}</div>`);
  return H.join('');
};
const abaCor = G => {
  const a = G.me.age, x = X(G), D = AV().DYE, K = look(G), sel = DR && DR.k === 'h' ? DR.id : x.h || '';
  if (B.away()) return nota0('Tinta não passa na inspeção da nave. Mancha flutua.');
  if (G.prison) return nota0('Tinta de cabelo não entra aqui. Já tentaram dentro de um bolo.');
  if (K.bald === 2 && !x.w) return nota0('Sem área útil para pintura. A barba, se tiver, segue a cor do cabelo.');
  const gris = AV().grayHair(K.nat, a) !== K.nat, ks = a < 12 ? ['rs', 'az', 'vd', 'rx', 'vm'] : Object.keys(D);
  const H = [];
  if (a < 12) H.push(nota0('Nessa idade, tinta é papel crepom na bacia. Dura até o ano que vem, e a mancha no azulejo dura mais.'));
  H.push(grade([op('h', '', mini(G, { h: null, t: 'no', m: null }), gris ? (a >= 60 ? 'Assumir o branco' : 'Assumir o grisalho') : 'Natural', !sel)].concat(ks.map(k => op('h', k, mini(G, { h: k, t: 'no', m: null }), D[k][0], sel === k)))));
  if (a >= 14) H.push(tit('Luzes'), grade([op('lz', '', mini(G, { lz: null, t: 'no', m: null }), 'Sem luzes', !x.lz && !(DR && DR.k === 'lz')), op('lz', 1, mini(G, { lz: 1, t: 'no', m: null }), 'Com luzes', !!x.lz || !!(DR && DR.k === 'lz'))]));
  return H.join('');
};
const abaRosto = G => {
  const a = G.me.age, x = X(G), A = AV(), K = look(G), H = [], de = K.usa ? 'red' : null;
  const lst = (k, M, crop = 'face') => grade(Object.keys(M).map(v => op(k, v, mini(G, { [k]: v, m: null, t: 'no' }, crop), M[v], (x[k] || { b: K.bd || 'no', s: 'nat', l: 'zz', y: 'no' }[k]) === v)));
  H.push(tit('Óculos', K.usa ? 'os de grau acompanham a armação' : ''), grade([op('o', 'no', mini(G, { o: 'no', m: null, t: 'no' }), K.usa || G.me.av.glasses ? 'Sem (e sem enxergar)' : 'Sem óculos', x.o === 'no' || (!x.o && !de))].concat(Object.keys(A.OCULOS).filter(v => v !== 'lei' || a >= 40).map(v => op('o', v, mini(G, { o: v, m: null, t: 'no' }), A.OCULOS[v], x.o ? x.o === v : de === v)))));
  if (G.me.g !== 'f' && a >= 16) H.push(tit('Barba e bigode'), lst('b', A.BARBA));
  if (a >= 12) H.push(tit('Sobrancelha'), lst('s', A.SOBR), tit('Batom'), lst('l', A.LABIO), tit('Olhos'), lst('y', A.OLHO));
  if (a < 12) H.push(nota0('Maquiagem, por enquanto, só a de festa junina.'));
  return H.join('');
};
const abaCabeca = G => {
  const s = st(G), x = X(G), A = AV(), H = [], K = look(Object.assign({}, G));
  if (s.gv.length || x.m) { const ids = [...new Set(s.gv.concat(x.m || []))]; H.push(tit('Gaveta das modas', 'dizem que voltam'), grade(ids.map(m => op('m', m, mini(G, { m }, 'topo'), MODA[m].n, x.m === m)))); }
  H.push(tit('Chapéus e enfeites'), grade([op('t', '', mini(G, { t: null, m: null }, 'topo'), 'Do dia a dia', !x.t), op('t', 'no', mini(G, { t: 'no', m: null }, 'topo'), 'Nada', x.t === 'no')].concat(Object.keys(A.CHAPEU).map(v => op('t', v, mini(G, { t: v, m: null }, 'topo'), A.CHAPEU[v], x.t === v)))));
  if (x.t && x.t !== 'no' && x.t !== 'cor') H.push(tit('Cor'), cores('tk', x.tk));
  return H.join('');
};
const abaRoupa = G => {
  const x = X(G), A = AV(), H = [];
  if (G.prison) return nota0('Aqui a coleção é uma só, e a cor é laranja.');
  if (B.away()) return nota0('O traje espacial vem em tamanho único e não aceita estampa de capivara. Você perguntou.');
  H.push(grade([op('r', '', mini(G, { r: null, q2: null, m: null }, 'roupa'), 'Do dia a dia', !x.r)].concat(Object.keys(A.PECA).map(v => op('r', v, mini(G, { r: v, m: null }, 'roupa'), A.PECA[v], x.r === v)))));
  if (x.r) { H.push(tit('Cor'), cores('k', x.k)); if (!A.semEstampa(x.r)) H.push(tit('Estampa'), grade(Object.keys(A.QTD).map(v => op('q2', v, mini(G, { q2: v, m: null }, 'roupa'), A.QTD[v], (x.q2 || 'li') === v)))); }
  return H.join('');
};
const abaJoias = G => {
  const a = G.me.age, x = X(G), A = AV(), H = [];
  if (G.prison) return nota0('Suas joias estão num envelope com o seu nome, na portaria. O recibo também.');
  H.push(tit('Brinco'), grade(Object.keys(A.BRINCO).map(v => op('e', v, mini(G, { e: v, m: null }, 'face'), A.BRINCO[v], x.e === v))));
  H.push(tit('No pescoço'), grade([op('n', '', mini(G, { n: null, m: null }, 'roupa'), 'Nada', !x.n)].concat(Object.keys(A.COLAR).map(v => op('n', v, mini(G, { n: v, m: null }, 'roupa'), A.COLAR[v], x.n === v)))));
  if (['bor', 'gra', 'cac'].includes(x.n)) H.push(cores('nk', x.nk));
  if (a >= 13 && !B.away()) H.push(tit('Piercing', `${B.fmt(P(PRECO.pierc))} para pôr, nada para tirar`), grade(Object.keys(A.PIERC).map(v => op('p', v, mini(G, { p: (x.p || []).filter(z => z !== v).concat(v), m: null }, 'face'), A.PIERC[v], (x.p || []).includes(v)))));
  return H.join('');
};
const LUGH = { br: 'no antebraço', cs: 'nas costas', ca: 'na canela', ro: 'no rosto', pe: 'no pescoço', co: 'no colo', om: 'no ombro' };
const nomeT = t => (t[0] === 'nome' || t[0] === 'fras' ? `“${String(t[2] || '').replace('~', '')}”${String(t[2] || '')[0] === '~' ? ' (riscado)' : ''}` : AV().TT[t[0]][0]);
const abaTattoo = G => {
  const T = X(G).T || [], pele = B.SKINS[G.me.av.skin], H = [];
  H.push(T.length ? `<div class="vs-tl">${T.map((t, i) => { const e = ehEx(G, t); return `<button type="button" class="row" data-vs="tt:${i}"><span class="ri vs-tp">${AV().tatuagem(t, pele)}</span><span class="rt"><b>${esc(nomeT(t))}</b><small>${esc(`${cap(LUGH[t[1]])} · aos ${t[4]}${e ? ` · ${F(e)} agora é ex` : ''}${t[3] ? ' · quase sumindo' : ''}`)}</small></span><span class="rr go"></span></button>`; }).join('')}</div>` : nota0('Pele em branco. Por enquanto.'));
  if (G.me.age >= 18 && !G.prison && !B.away()) H.push(`<div class="vs-acts">${botao('do:estudio', '🖋️ Ir ao estúdio')}</div>`);
  if (T.some(t => ['co', 'om'].includes(t[1])) && !['reg', 'alc', 'omb'].includes(X(G).r)) H.push(nota0('Ombro e colo só aparecem com regata, alcinha ou ombro a ombro.'));
  return H.join('');
};
const ABA = { cabelo: abaCabelo, cor: abaCor, rosto: abaRosto, cabeca: abaCabeca, roupa: abaRoupa, joias: abaJoias, tattoo: abaTattoo };

// barra de baixo: o que falta para o corte ou a cor sair do espelho
const barra = G => {
  if (!DR) return ''; const a = G.me.age, x = X(G), l = comprimento(G), q = fam(G), pede = a < 18 && q ? `Pedir para ${quem(q)}` : null; let t = '', b = [];
  if (DR.k === 'c') {
    const c = CUT(DR.id), falta = c.l - l; t = c.n;
    if (G.prison) b = falta > 0 ? [] : [['cela', 'Barbeiro do pavilhão']];
    else if (B.away()) b = falta > 0 ? [] : [['casa', 'Cortar em gravidade zero']];
    else if (falta > 0) { b = [['crescer', `Deixar crescer · ${B.anos(falta)}`]]; if (a >= 14 && c.l >= 2) b.push(['mega', `Aplique hoje · ${custo(G, PRECO.mega)}`]); }
    else if (a < 18) b = [['pedir', pede || 'Ir ao salão'], ['escondido', a < 12 ? 'Tesoura sem ponta' : 'Cortar escondido']];
    else { b = [['salao', `${realeza(G) ? 'Chamar ' + salao(G).n : 'No salão'} · ${custo(G, PRECO.corte)}`], ['casa', 'Em casa, por sua conta e risco']]; const sl = salao(G, false); if (sl && sl.ap) b.splice(1, 0, ['aprendiz', `Com ${sl.ap.n}, ${gp(sl.ap, 'aprendiz', 'aprendiz')} · ${custo(G, PRECO.meia)}`]); }
    if (falta > 0 && !b.length) t = `${c.n}: falta cabelo e sobra tempo`;
  } else if (DR.k === 'h') { t = DR.id ? AV().DYE[DR.id][0] : 'Cor natural'; b = a < 12 ? [['crepom', DR.id ? 'Papel crepom na bacia' : 'Lavar até sair']] : a < 18 ? [['pedir', pede || 'Ir ao salão'], ['escondido', 'Pintar escondido']] : [['salao', `No salão · ${custo(G, PRECO.cor)}`], ['casa', `Em casa · ${custo(G, PRECO.tinta)}`]]; }
  else if (DR.k === 'q') { t = ['Liso', 'Ondulado', 'Cacheado', 'Crespo'][DR.id]; b = [['quim', DR.id === AV().tx(G.me.av) ? 'Deixar voltar ao natural' : `No salão · ${custo(G, PRECO.quim)}`]]; }
  else if (DR.k === 'lz') { t = 'Luzes'; b = [['luz', `No salão · ${custo(G, PRECO.luz)}`]]; }
  return `<div class="vs-bar" role="region" aria-label="Confirmar"><p><b>${esc(t)}</b><button type="button" class="vs-x" data-vs="do:cancela" aria-label="Desistir">✕</button></p><div>${b.map((z, i) => botao('ir:' + z[0], z[1], i ? '' : 'primary')).join('')}</div></div>`;
};
const previa = G => { const x = {}; if (DR) { if (DR.k === 'c') { x.c = DR.id; x.m = null; x.t = 'no'; } else { x[DR.k] = DR.id === '' ? null : DR.id; if (DR.k !== 'lz') { x.m = null; } } } return mini(G, x, 'tudo', { hap: Math.max(56, G.me.hap || 60) }); };
VS.view = () => {
  const G = B.G; if (!G || G.dead) return null;
  const s = st(G), L = abas(G), id = s.mo.length + ':' + G.year + G.me.first; if (GID !== id) { GID = id; DR = null; FALA = null; }
  if (!L.some(z => z[0] === TAB)) TAB = 'cabelo';
  const m = ativa(G), x = X(G), pode = m && G.me.age >= 6 && !G.prison && !B.away();
  let corpo = ''; try { corpo = ABA[TAB](G); } catch (e) { console.error('espelho aba', TAB, e); corpo = nota0('O espelho embaçou.'); }
  const sl = salao(G, false);
  return {
    title: 'Espelho',
    top: `<div class="vs-top"><div class="vs-t1"><div class="vs-mir">${previa(G)}</div><div class="vs-lado"><p class="vs-d">${esc(desc(G))}</p>${FALA ? `<p class="vs-q">${FALA.p ? `“${esc(FALA.t)}” <small>${esc(FALA.n)}</small>` : `${FALA.pet || ''} ${esc(FALA.n)} ${esc(FALA.t)}`}</p>` : `<p class="vs-q vs-q0">${esc(G.me.age < 3 ? 'Você se viu no espelho e gostou da companhia.' : G.me.age < 6 ? 'Você fez careta. O espelho respondeu à altura.' : 'Toque em qualquer coisa. O que é de graça já fica.')}</p>`}</div></div>
      <div class="vs-tabs" role="tablist">${L.map(([k, i, n]) => `<button type="button" role="tab" aria-selected="${TAB === k}" class="vs-tab${TAB === k ? ' on' : ''}" data-vs="tab:${k}"><span aria-hidden="true">${i}</span> ${n}</button>`).join('')}</div></div>
      ${pode && ['cabelo', 'cabeca', 'roupa'].includes(TAB) ? `<div class="vs-moda"><div class="vs-mm">${mini(G, { m }, 'topo')}</div><div><small>Moda do ano</small><b>${esc(MODA[m].n)}</b>${x.m === m ? botao('do:tiramoda', 'Tirar') : botao('do:moda', `Aderir · ${custo(G, PRECO.moda)}`, 'primary')}</div></div>` : ''}
      ${corpo}`,
    items: [
      sl && !G.prison && !B.away() && G.me.age >= 6 ? { h: 'Quem corta' } : null,
      sl && !G.prison && !B.away() && G.me.age >= 6 ? { av: pes(G, sl), t: sl.n, s: `${nomeS(G, sl)} · ${sl.vi === 1 ? 'uma visita' : sl.vi + ' visitas'}`, go: true, fn: () => UI().push(VS.salaoView) } : !G.prison && !B.away() && G.me.age >= 12 ? { icon: '💈', t: realeza(G) ? 'Chamar quem cuida do cabelo da corte' : 'Conhecer o salão do bairro', s: 'Fofoca em capítulos', go: true, fn: () => { salao(G); UI().push(VS.salaoView); } } : null
    ],
    bottom: barra(G),
    mount: el => { const tb = el.querySelector('.vs-tabs'); if (tb) { tb.scrollLeft = ROL; const on = tb.querySelector('.on'); if (on && (on.offsetLeft - tb.offsetLeft < tb.scrollLeft || on.offsetLeft - tb.offsetLeft + on.offsetWidth > tb.scrollLeft + tb.clientWidth)) ROL = tb.scrollLeft = on.offsetLeft - tb.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2; tb.onscroll = () => { ROL = tb.scrollLeft; }; } liga(el, toque); }
  };
};
const liga = (el, fn) => { el.querySelectorAll('[data-vs]').forEach(b => { b.onclick = () => { ULT = b.dataset.vs; if (B.sfx) B.sfx('tap'); fn(ULT); }; }); if (ULT) { const f = [...el.querySelectorAll('[data-vs]')].find(b => b.dataset.vs === ULT); if (f && f.focus) try { f.focus({ preventScroll: true }); } catch (e) { } } };
let tmr = 0; const salva = () => { clearTimeout(tmr); tmr = setTimeout(() => { try { if (B.G && !B.G.dead) B.save(); } catch (e) { } }, 500); };
const redesenha = () => { UI().render(); UI().refresh(); };
// experimentar um corte ou uma cor troca só o espelho, a moldura do escolhido e a barra; a grade inteira não precisa ser redesenhada
const parcial = () => {
  const b = document.getElementById('sheetBody'), m = b && b.querySelector('.vs-mir'); if (!m || !b.querySelector('.vs-tabs')) return UI().refresh();
  const G = B.G, x = X(G), vale = k => String(DR && DR.k === k ? DR.id : k === 'c' ? corteAtual(G) : k === 'h' ? x.h || '' : k === 'q' ? x.q ?? AV().tx(G.me.av) : x.lz ? 1 : '');
  m.innerHTML = previa(G);
  b.querySelectorAll('.vs-o').forEach(e => { const [k, v] = e.dataset.vs.split(':'); if (!['c', 'h', 'q', 'lz'].includes(k)) return; const on = vale(k) === v; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  const v = b.querySelector('.vs-bar'); if (v) v.remove(); const h = barra(G); if (h) { b.insertAdjacentHTML('beforeend', h); liga(b.querySelector('.vs-bar'), toque); }
};
const topoSheet = () => { try { const b = document.getElementById('sheetBody'); if (b) b.scrollTop = 0; } catch (e) { } };
const CATR = { t: 'chapeu', b: 'barba', r: 'roupa', q2: 'roupa', e: 'joia', n: 'joia', p: 'joia', l: 'make', y: 'make', s: 'any', o: 'any', c: 'corte', h: 'cor', m: 'moda' };
const comenta = (G, k) => { FALA = palpite(G, CATR[k] || 'any'); };
const setar = (k, v) => { const G = B.G; if (v === '' || v == null) fixa(G, k, null); else fixa(G, k, v); if (k === 'r' && !v) { fixa(G, 'q2', null); fixa(G, 'k', null); } if (k === 't') { const s = st(G); if (!s.gv.length) fixa(G, 'm', null); } marca(G); alegra(G); comenta(G, k); salva(); redesenha(); };
const agir = (fn, k) => UI().act(async () => { const G = B.G, r = await fn(); if (r && r.html && k) comenta(G, preso(G) ? 'ruim' : k); if (preso(G)) FALA = palpite(G, 'ruim') || FALA; if (r && r.html) redesenha(); else if (r && r.t && !r.choices) r.toast = r.nolog = r.keep = true; return r; });
const NUMV = { tk: 1, k: 1, nk: 1 };
const toque = cod => {
  const G = B.G; if (!G) return; const i = cod.indexOf(':'), k = cod.slice(0, i), v = cod.slice(i + 1), x = X(G);
  if (k === 'tab') { TAB = v; DR = null; redesenha(); topoSheet(); return; }
  if (k === 'c') { if (x.w || (CUT(v).solto && CUT(v).l <= comprimento(G))) { DR = null; if (x.w) { fixa(G, 'c', v); marca(G); } else corta(G, v); alegra(G); comenta(G, 'c'); salva(); redesenha(); return; } DR = DR && DR.k === 'c' && DR.id === v ? null : v === corteAtual(G) ? null : { k: 'c', id: v }; parcial(); return; }
  if (k === 'solta') { fixa(G, 'c', st(G).c0 || null); marca(G); salva(); redesenha(); return; }
  if (k === 'h') { DR = v === (x.h || '') ? null : { k: 'h', id: v }; parcial(); return; }
  if (k === 'q') { const t = +v; DR = t === (x.q ?? AV().tx(G.me.av)) ? null : { k: 'q', id: t }; parcial(); return; }
  if (k === 'lz') { if (!v) { fixa(G, 'lz', null); DR = null; marca(G); salva(); redesenha(); } else if (!x.lz) { DR = { k: 'lz', id: 1 }; parcial(); } return; }
  if (k === 'cv') { DR = null; if (v === 'w') { if (!x.w) agir(() => VS.peruca(true), 'c'); return; } if (x.w) fixa(G, 'w', null); if (v === 'fica') fixa(G, 'c', ['at', 'rz', 'cr'].includes(x.c) ? null : x.c); else { corta(G, v); st(G).l = v === 'at' ? 1 : 0; } marca(G); alegra(G); comenta(G, 'c'); salva(); redesenha(); return; }
  if (k === 'p') return void agir(() => VS.furar(v), 'p');
  if (k === 'm') { setar('m', x.m === v ? null : v); st(G).tei = x.m && x.m !== ativa(G) ? 1 : 0; return; }
  if (k === 'tt') return void menuT(x.T[+v]);
  if (k === 'do') {
    if (v === 'cancela') { DR = null; parcial(); return; }
    if (v === 'moda') return void agir(() => { const m = ativa(G); if (!m) return null; if (!paga(G, PRECO.moda)) return SEMGR; fixa(G, 'm', m); const s = st(G); s.tei = 0; if (!s.gv.includes(m)) s.gv.push(m); marca(G); alegra(G); return mostra(G, MODA[m].n, esc(B.freshPick('vs_adere', ['Você saiu na rua e três pessoas te cumprimentaram com a cabeça. Com cuidado, para não cair.', 'Por alguns meses, isso vai parecer completamente normal. As fotos vão discordar.', 'A vendedora disse que todo mundo está levando. Todo mundo também foi levado.', 'Você se olhou no espelho e pensou: por que não? O espelho tinha uma lista.'])), null, `Você entrou na moda do ano: ${low(MODA[m].n)}.`); }, 'm');
    if (v === 'tiramoda') { setar('m', null); return; }
    if (v === 'espernear') return void agir(VS.espernear, 'c');
    if (v === 'madrugada') { DR = null; return void agir(VS.madrugada, 'c'); }
    if (v === 'raspar') return void agir(() => { corta(G, 'rz'); return mostra(G, 'Zero', esc('A máquina passou e levou o erro junto. Você diz que foi de propósito. Fica bom dizer isso.'), null, 'Você raspou tudo para apagar o corte errado. Disse que foi de propósito.'); }, 'c');
    if (v === 'estudio') return void UI().push(VS.estudio);
  }
  if (k === 'ir' && DR) {
    const d = DR; DR = null;
    const fn = v === 'crescer' ? () => VS.crescer(d.id) : v === 'mega' ? () => VS.mega(d.id) : v === 'quim' ? () => VS.quimica(d.id) : v === 'pedir' ? () => VS.pedir(d.k, d.id) : v === 'escondido' ? () => VS.escondido(d.k, d.id)
      : v === 'luz' ? () => { if (!paga(G, PRECO.luz)) return SEMGR; const f = fofoca(G); fixa(G, 'lz', 1); marca(G); alegra(G); return mostra(G, 'Luzes', esc('Quarenta papeizinhos de alumínio na cabeça. O rádio do salão pegou uma estação de outro país.'), f, `Você fez luzes com ${salao(G).n}.`); }
        : v === 'crepom' && !d.id ? () => { fixa(G, 'h', null); marca(G); return { t: 'Lavou, lavou e saiu. A água do banho ficou linda.', icon: '🛁', toast: true, nolog: true, keep: true }; }
          : d.k === 'c' ? () => VS.cortar(d.id, v) : () => VS.pintar(d.id, v);
    agir(fn, d.k); return;
  }
  setar(k, NUMV[k] ? +v : v);
};

// ======================================================================
// TELA: O SALÃO
// ======================================================================
const LEVA = ['mae', 'pai', 'irmao', 'avo', 'filho', 'neto', 'enteado', 'namorado', 'noivo', 'conjuge', 'amigo', 'melhoramigo', 'primo', 'tio', 'sogro', 'cunhado'];
const levaveis = G => G.npcs.filter(p => p.alive && !p.away && !p.prison && LEVA.includes(p.rel) && p.age >= 3 && (p.bond ?? 50) >= 35);
const levar = p => {
  const G = B.G; if (!B.limit('vs_levar', 2)) return { t: `${salao(G).n} disse que a sua excursão deste ano já lotou.`, icon: '💇' };
  if (!paga(G, PRECO.corte)) return SEMGR;
  const av = p.av || (p.av = B.avGen()), x = av.x || (av.x = {}); x.v = 1;
  const ps = AV().look(p, {}), a0 = ps.corte; let c = null; for (let i = 0; i < 12 && !c; i++) { const z = AV().base(p, Object.assign({}, av, { cs: B.rand(0, 99), ct: null, tx: ps.tx }), p.age, ps.R).c; if (z !== a0) c = z; }
  if (ps.bald === 2) c = 'rz'; if (c) x.c = c;
  const tinge = p.age >= 14 && B.chance(0.3); if (tinge) x.h = p.age >= 50 ? B.pick(['ac', 'cm', 'ru', 'rx', 'az']) : B.pick(['lo', 'ru', 'vm', 'rs', 'az', 'pl', 'tq']);
  const odeia = B.chance(0.16), q = salao(G); q.vi++; B.bond(p, odeia ? -2 : 5); B.stat('hap', 2);
  const nm = low((CUT(x.c) || { n: 'só as pontas' }).n) + (tinge ? `, ${COR_F[x.h]}` : '');
  const falas = odeia ? [`${F(p)} disse “adorei” olhando para o chão.`, `${F(p)} pediu para voltar para casa pelo caminho mais escuro.`, `${F(p)} perguntou se dava para colar de volta.`] : p.age < 12 ? [`${F(p)} ganhou um pirulito e a certeza de que é famos${gp(p, 'o', 'a')}.`, `${F(p)} girou na cadeira até ficar tont${gp(p, 'o', 'a')}. O corte foi detalhe.`] : p.age >= 65 ? [`${F(p)} saiu ajeitando o cabelo em todas as vitrines da rua. Foram quinze.`, `${F(p)} contou a vida inteira para ${q.n}. Vocês perderam o ônibus e ninguém ligou.`] : [`${F(p)} se olhou no espelho, depois olhou para você, depois se olhou de novo.`, `${F(p)} jogou a cabeça para um lado, para o outro, e pagou o sorvete.`, `${F(p)} mandou foto no grupo antes de levantar da cadeira.`];
  const qp = quem(p); if (st(G).ln < 2 || st(G).lg !== G.year) { if (st(G).lg !== G.year) { st(G).lg = G.year; st(G).ln = 0; } st(G).ln++; B.log(`Você levou ${qp}${qp.includes(',') ? ',' : ''} ao salão. ${gp(p, 'Ele', 'Ela')} saiu de cabelo novo: ${nm}.`); }
  return { t: ' ', nolog: true, keep: true, av: Object.assign({}, p, { bond: odeia ? 35 : 90 }), title: F(p), html: `<p class="vs-res">${esc(`${cap(nm)}. ${B.pick(falas)}`)}</p>` };
};
VS.salaoView = () => {
  const G = B.G, q = salao(G), p = pes(G, q), a = G.me.age, i = idadeS(G, q), L = levaveis(G);
  const hist = q.fl && q.fl.length ? `${q.fl.length === 1 ? 'Uma novela completa' : q.fl.length + ' novelas completas'}` : 'Primeira novela em andamento';
  return {
    title: nomeS(G, q),
    top: `<div class="prof"><div class="pa">${B.avatar(p)}</div><div><h4>${esc(q.n)}</h4><p>${esc(`${cap(gp(q, 'cabeleireiro', 'cabeleireira'))} · ${B.anos(i)}`)}</p><p>${esc(q.vi ? `Corta o seu cabelo desde ${q.y} · ${q.vi === 1 ? 'uma visita' : q.vi + ' visitas'}` : 'Ainda não te conhece. Já ouviu falar.')}</p></div></div>`,
    items: [
      { icon: '🎲', t: '“Faz o que você quiser, eu confio”', s: 'Você só vê no final', r: custo(G, PRECO.corte), fn: () => agir(() => { if (preso(G)) return { t: `${q.n} olhou o corte errado, suspirou e disse: “só ano que vem”.`, icon: '✂️' }; const c = corteNovo(G); return c ? VS.cortar(c, 'salao') : null; }, 'c') },
      { icon: '☕', t: 'Ficar só pela fofoca', s: hist, r: 'Grátis', fn: () => agir(() => { if (!B.limit('vs_fof', 1)) return { t: `${q.n} jurou que não tem mais nada para contar. Este ano.`, icon: '☕' }; const f = fofoca(G); B.stat('hap', 1); return { t: ' ', nolog: true, keep: true, av: p, title: 'Café e cadeira vazia', html: f.t ? `<p class="vs-fof"><b>${esc(q.n)}:</b> “${aspa(f.t)}”</p>` : `<p class="vs-fof">${esc(f.n)}</p>` }; }) },
      q.ap ? { av: { id: 'vs_ap', first: q.ap.n, g: q.ap.g, age: q.ap.a + (G.year - q.ap.y), alive: true, bond: 60, av: q.ap.av }, t: q.ap.n, s: `${gp(q.ap, 'Aprendiz', 'Aprendiz')} · corta pela metade do preço e com o dobro de emoção` } : null,
      a >= 12 && L.length ? { icon: '👯', t: 'Levar alguém junto', s: 'Sai com cabelo novo e uma opinião', go: true, fn: () => UI().push(() => ({ title: 'Quem vai junto?', items: levaveis(B.G).slice().sort((m, n) => (n.bond || 0) - (m.bond || 0)).slice(0, 30).map(z => ({ av: z, t: B.name(z), s: B.relName(z), r: custo(B.G, PRECO.corte), fn: () => agir(() => levar(z)) })) })) } : null,
      { note: 'Corte, cor e textura você escolhe no Espelho. Aqui é onde a tesoura acontece.' }
    ]
  };
};

// ======================================================================
// TELA: O ESTÚDIO
// ======================================================================
let TD = { d: null, l: 'om', txt: null, pid: null };
const LUGS = ['om', 'co', 'pe', 'ro', 'br', 'cs', 'ca'];
const chip = (k, v, t, on) => `<button type="button" class="vs-ch${on ? ' on' : ''}" data-vs="${esc(k + ':' + v)}" aria-pressed="${on}">${esc(t)}</button>`;
VS.estudio = () => {
  const G = B.G, q = tatuador(G), T = X(G).T || [], pele = B.SKINS[G.me.av.skin], A = AV(), d = TD.d;
  const nomes = d === 'nome' ? [...(B.partner() ? [B.partner()] : []), ...B.kids(), ...B.npcs(['mae', 'pai', 'avo', 'melhoramigo', 'neto']).filter(p => !p.away), ...B.npcs('pet')].slice(0, 12) : [];
  if (d === 'nome' && !TD.txt) { if (nomes[0]) { TD.txt = F(nomes[0]); TD.pid = nomes[0].id; } else TD.txt = G.me.first; }
  if (d === 'fras' && !FRASES.some(f => f[0] === TD.txt)) TD.txt = FRASES[0][0];
  const amostra = d ? mini(G, { T: [[d, TD.l, TD.txt || 0, 0, 0]], r: ['om', 'co'].includes(TD.l) ? 'reg' : TD.l === 'pe' ? 'tee' : X(G).r, k: X(G).r ? X(G).k : 11, n: null, m: null, q2: null }, 'tudo') : B.avatar({ id: 'vs_t', first: q.n, g: q.g, age: q.a + (G.year - q.y), alive: true, bond: 60, av: q.av });
  const visivel = !['br', 'cs', 'ca'].includes(TD.l);
  return {
    title: 'Estúdio de tatuagem',
    top: `<div class="vs-top"><div class="vs-t1"><div class="vs-mir vs-qd">${visivel || !d ? amostra : A.tatuagem([d, TD.l, TD.txt], pele)}</div><div class="vs-lado"><p class="vs-d">${esc(d ? cap(nomeT([d, TD.l, TD.txt])) + ', ' + LUGH[TD.l] : q.n)}</p><p class="vs-q vs-q0">${esc(d ? (visivel ? 'Aparece no seu rosto de todo dia, se a roupa deixar.' : 'Essa fica guardada. Só vê quem você deixar.') : `${gp(q, 'Tatuador', 'Tatuadora')} e ${gp(q, 'filósofo', 'filósofa')}. “Pensa bem. Pensou? Então vamos.”`)}</p></div></div></div>
      ${T.length ? tit('Suas tatuagens', 'toque para cobrir, riscar ou apagar') + abaTattoo(G).split('<div class="vs-acts">')[0] : ''}
      ${tit('Escolha o desenho')}${grade(Object.keys(A.TT).map(k => op('td', k, A.tatuagem([k, 'om', k === 'nome' ? (d === 'nome' && TD.txt) || 'Amor' : k === 'fras' ? 'Carpe diem' : 0], pele), `${A.TT[k][0]} · ${B.fmt(P(PT[k] || 600))}`, d === k)))}
      ${tit('Piercing', 'rápido, brilha e some se você cansar')}${grade(Object.keys(A.PIERC).map(v => op('p', v, mini(G, { p: (X(G).p || []).filter(z => z !== v).concat(v), m: null }, 'face'), `${A.PIERC[v]} · ${B.fmt(P(PRECO.pierc))}`, (X(G).p || []).includes(v))))}`,
    items: [],
    bottom: d ? `<div class="vs-bar" role="region" aria-label="Fazer a tatuagem"><p><b>Onde?</b><button type="button" class="vs-x" data-vs="tx:" aria-label="Desistir">✕</button></p><div class="vs-chs">${LUGS.map(l => chip('tl', l, A.LUGAR[l], TD.l === l)).join('')}</div>${d === 'nome' ? `<p><b>De quem?</b></p><div class="vs-chs">${nomes.map(p => chip('tn', p.id, F(p), TD.pid === p.id)).join('')}${chip('tn', 'eu', 'O meu', TD.txt === G.me.first && !TD.pid)}</div>` : d === 'fras' ? `<p><b>Que frase?</b></p><div class="vs-chs">${FRASES.map((f, i) => chip('tf', i, f[0], TD.txt === f[0])).join('')}</div>` : ''}<div>${botao('tv:', `Tatuar · ${B.fmt(P(precoT(d, TD.l)))}`, 'primary')}</div></div>` : '',
    mount: el => liga(el, cod => {
      const i = cod.indexOf(':'), k = cod.slice(0, i), v = cod.slice(i + 1);
      if (k === 'td') { TD.d = TD.d === v ? null : v; TD.txt = null; TD.pid = null; UI().refresh(); return; }
      if (k === 'tl') { TD.l = v; UI().refresh(); return; }
      if (k === 'tn') { if (v === 'eu') { TD.txt = B.G.me.first; TD.pid = null; } else { const p = B.G.npcs.find(z => z.id === v); if (p) { TD.txt = F(p); TD.pid = p.id; } } UI().refresh(); return; }
      if (k === 'tf') { TD.txt = FRASES[+v][0]; UI().refresh(); return; }
      if (k === 'tx') { TD.d = null; UI().refresh(); return; }
      if (k === 'tt') return void menuT((X(B.G).T || [])[+v]);
      if (k === 'p') return void agir(() => VS.furar(v));
      if (k === 'tv') { const z = { d: TD.d, l: TD.l, txt: TD.txt, pid: TD.pid }; TD.d = null; const acts = B.sys.acts; return void agir(() => (acts && acts.tattoo ? acts.tattoo(z) : VS.tatuar(z))); }
    })
  };
};
const menuT = async t => {
  if (!t) return; const G = B.G, e = ehEx(G, t); if (G.prison || B.away()) return;
  const ch = [{ t: `Cobrir com outro desenho · ${B.fmt(P(900))}`, k: 'cob' }]; if (t[0] === 'nome' && String(t[2])[0] !== '~') ch.push({ t: `Riscar o nome · ${B.fmt(P(80))}`, k: 'ris' }); ch.push({ t: `Laser${t[3] ? ', segunda sessão' : ''} · ${B.fmt(P(1500))}`, k: 'las' }, { t: 'Deixar como está', k: '' });
  const r = await UI().modal({ icon: '🖋️', title: cap(nomeT(t)), text: `${cap(LUGH[t[1]])}, desde os ${B.anos(t[4])}. ${e ? `${F(e)} agora é ex. O nome continua bem escrito.` : t[0] === 'fras' && FRASES.some(f => f[1] === t[2]) ? 'Faltou revisão. Ainda falta.' : t[0] === 'mand' ? (G.flags.a_tatuagem === 'mandarim' && G.evDone && G.evDone.ph_eco_tatuagem != null ? 'Frango xadrez. Porção média, pelo que dizem.' : 'Você ainda acha que é um provérbio.') : 'Já faz parte de você.'}`, choices: ch });
  const k = ch[r] && ch[r].k; if (!k) return;
  if (k === 'ris') return void agir(() => VS.riscar(t)); if (k === 'las') return void agir(() => VS.laser(t));
  const O = ['cact', 'onca', 'borb', 'rosa', 'capi', 'jaca', 'drag', 'peix'].filter(z => z !== t[0]).slice(0, 7), z = await UI().modal({ icon: '🌵', title: 'Cobrir com o quê?', text: 'Quanto maior o arrependimento, maior o bicho.', choices: O.map(d => ({ t: AV().TT[d][0] })).concat({ t: 'Desistir' }) });
  if (O[z]) agir(() => VS.cobrir(t, O[z]));
};

// ======================================================================
// TELA: PENTEAR O FILHO (1 a 11 anos)
// ======================================================================
const FILHO = { f: ['mc', 'td', 'rc', 'lf', 'cf', 'kx', 'pf', 'cv', 'bk', 'ng', 'tl', 'cq', 'om', 'bc', 'px', 'fj'], m: ['fj', 'cl', 'sc', 'mq', 'bg', 'cc', 'dg', 'bk', 'bc', 'kg', 'tp', 'cp', 'ng', 'kx', 'cv', 'mo'] };
const RK = ['“Ficou igual ao do desenho!” Não ficou. Mas ficou bom.', '“Dói!” Você ainda não tinha encostado o pente.', '“Quero igual ao seu.” Você parou um segundo antes de continuar.', '“Agora eu faço em você.” Lá se foi a tarde.', '“Tá muito apertado, meu olho tá rindo sozinho.”', '“A professora vai gostar.” A professora manda lembranças e um pente fino.', '“Posso ir de fantasia?” O cabelo era só o começo da negociação.'];
VS.filhoView = kid => () => {
  const G = B.G, p = G.npcs.find(z => z.id === kid); if (!p || !p.alive || p.age > 11) return null;
  const av = p.av || (p.av = B.avGen()), x = av.x || {}, L = AV().look(p, {}), at = L.corte, tx = L.tx;
  const f = (c, h) => { const s = B.avatar(Object.assign({}, p, { bond: 80, av: Object.assign({}, av, { x: Object.assign({}, x, { v: 1, c }) }) })); return s.replace('viewBox="0 0 100 100"', `viewBox="${CROP.rosto}"`); };
  return {
    title: `Pentear ${F(p)}`,
    top: `<div class="vs-top"><div class="vs-t1"><div class="vs-mir">${B.avatar(Object.assign({}, p, { bond: 90 }))}</div><div class="vs-lado"><p class="vs-d">${esc(low(CUT(at).n) === CUT(at).n ? CUT(at).n : cap(CUT(at).n))}</p><p class="vs-q">${esc(VS._rk && VS._rk[0] === p.id ? VS._rk[1] : `${F(p)} está olhando para o pente como quem olha para um dentista.`)}</p></div></div></div>${grade([op('k', '', f(null), 'Como nasceu', !x.c)].concat(FILHO[p.g === 'f' ? 'f' : 'm'].filter(c => !(tx < 2 && ['pf', 'bk', 'bc'].includes(c))).map(c => op('k', c, f(c), CUT(c).n, x.c === c))))}`,
    items: [{ note: 'Aos 12, quem decide passa a ser a própria cabeça.' }],
    mount: el => liga(el, cod => { const c = cod.slice(2), y = av.x || (av.x = {}); y.v = 1; if (c) y.c = c; else delete y.c; VS._rk = [p.id, B.pick(p.age < 3 ? ['Gargalhada. Pode ser do penteado ou do teto.', 'Um laço, dois segundos, e ele já estava na boca.'] : RK)]; if (B.limit('vs_filho_' + p.id, 1)) B.bond(p, 2); salva(); redesenha(); })
  };
};
B.on('afterYear', G => { for (const p of G.npcs) if (p.rel === 'filho' && p.age === 12 && p.av && p.av.x && p.av.x.c) delete p.av.x.c; }, 59);

// ======================================================================
// VOCÊ, AO LONGO DA VIDA
// ======================================================================
const tira = (G, escuro) => {
  const R = retratos(G); if (R.length < 2) return '';
  VS._film = R;
  return `<div class="vs-tira${escuro ? ' vs-esc' : ''}"><h4 class="vs-h">Você, ao longo da vida</h4><div class="vs-tela" hidden aria-live="polite"></div><div class="vs-fila">${R.map((r, i) => `<button type="button" class="vs-r" data-vsp="foto:${i}" aria-label="${esc(`Aos ${B.anos(r.a)}: ${r.leg}`)}"><span>${r.svg}</span><b>${r.a === 0 ? 'bebê' : r.a}</b><small>${esc(r.leg)}</small></button>`).join('')}</div><button type="button" class="btn sm" data-vsp="play">▶ Ver a vida passar</button></div>`;
};
VS.tira = tira;
let filme = 0;
const quadro = (box, i, anda) => {
  const R = VS._film || [], r = R[i], t = box.querySelector('.vs-tela'); if (!r || !t) return;
  t.hidden = false; t.innerHTML = `<div class="vs-qdr">${r.svg}</div><p><b>${r.a === 0 ? 'Recém-chegad' + o() : 'Aos ' + B.anos(r.a)}</b><br>${esc(r.leg)}</p>`;
  box.querySelectorAll('.vs-r').forEach((b, k) => b.classList.toggle('on', k === i)); const at = box.querySelectorAll('.vs-r')[i], fl = box.querySelector('.vs-fila'); if (at && fl) fl.scrollLeft = at.offsetLeft - fl.offsetLeft - fl.clientWidth / 2 + at.clientWidth / 2;
  clearTimeout(filme); if (anda && i < R.length - 1) filme = setTimeout(() => { if (box.isConnected) quadro(box, i + 1, true); }, 1050);
};
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('[data-vsp]'); if (!b) return;
  const [k, v] = b.dataset.vsp.split(':'), box = b.closest('.vs-tira'); if (B.sfx) B.sfx('tap');
  if (k === 'abrir') { if (B.G && !B.G.dead) { TAB = 'cabelo'; DR = null; UI().push(VS.view); } return; }
  if (k === 'foto' && box) return quadro(box, +v, false);
  if (k === 'play' && box) quadro(box, 0, true);
});
B.addMenu('me', { id: 'vs_espelho', order: 1, top: true, prison: true, space: true, item: G => [{ icon: '🪞', t: 'Espelho', s: G.me.age < 6 ? 'O que a família fez com você' : desc(G), go: true, fn: () => { TAB = 'cabelo'; DR = null; UI().push(VS.view); } }].concat(G.me.age >= 8 ? [{ html: tira(G) }] : []) });
B.DEATH.push({ id: 'vs_tira', order: 11, html: G => (G && G.me && G.me.age >= 5 ? tira(G, true) : '') });
B.addMenu('acts', { id: 'vs_espelho', order: 24, min: 2, prison: true, space: true, grupo: 'passa', busca: 'espelho cabelo corte salao cabeleireiro barbeiro roupa barba maquiagem oculos chapeu brinco piercing tinta moda visual estilo aparencia peruca careca', item: G => { const m = ativa(G); return { icon: '🪞', t: 'Espelho', s: G.prison ? 'O barbeiro do pavilhão e o que a cela permite' : m && X(G).m !== m && G.me.age >= 6 ? `A moda do ano é ${low(MODA[m].n)}` : 'Cabelo, roupa, acessórios e o salão', go: true, fn: () => { DR = null; UI().push(VS.view); } }; } });
B.addMenu('person', { id: 'vs_filho', order: 46, cond: (G, p) => !!p && p.rel === 'filho' && p.age >= 1 && p.age <= 11 && !G.prison, item: (G, p) => ({ icon: '🪮', t: `Pentear ${F(p)}`, s: 'Você escolhe o penteado até os 11', go: true, fn: () => UI().push(VS.filhoView(p.id)) }) });
const S0 = B.screens;
if (S0 && typeof S0.sheetMe === 'function') { const f = S0.sheetMe; S0.sheetMe = function () { const v = f.apply(this, arguments); try { if (v && v.top) v.top = v.top.replace(/<div class="pa">([\s\S]*?)<\/div><div><h4>/, '<button type="button" class="pa vs-pa" data-vsp="abrir" aria-label="Abrir o espelho">$1<i aria-hidden="true">🪞</i></button><div><h4>'); } catch (e) { } return v; }; }

// ======================================================================
// CRIAÇÃO DA VIDA: "Mudar a cara"
// ======================================================================
const NPELE = ['muito clara', 'clara', 'morena clara', 'morena', 'marrom', 'marrom-escura', 'negra retinta'], NOLHO = ['castanhos', 'azuis', 'verdes', 'cor de mel', 'pretos', 'cinza'], NCAB = ['preto', 'castanho-escuro', 'castanho', 'castanho-claro', 'loiro', 'loiro claro', 'ruivo', 'grafite'];
// d: rascunho da criação { g, first, last, av }; pronto(): redesenha a tela de criação
VS.criar = (d, pronto) => {
  const av = d.av || (d.av = B.avGen()); if (av.tx == null) av.tx = AV().tx(av); if (av.cs == null) av.cs = B.rand(0, 99); d.avU = true;
  const p = (e, idade) => ({ id: 'prev', first: d.first, last: d.last, g: d.g, age: idade || 25, alive: true, bond: 90, av: Object.assign({}, av, e) });
  const m = e => B.avatar(p(e)).replace('viewBox="0 0 100 100"', `viewBox="${CROP.rosto}"`);
  const sw = (k, A, N, w) => `<div class="vs-cs" role="group" aria-label="${w}">${A.map((c, i) => `<button type="button" class="vs-c${av[k] === i ? ' on' : ''}" style="background:${c}" data-vs="${k}:${i}" aria-label="${N[i] || w}" aria-pressed="${av[k] === i}"></button>`).join('')}</div>`;
  let base = 0; const view = () => {
    const at = av.ct || AV().base(p({}), av, 25, () => 0.5).c;
    const pref = (d.g === 'f' ? ['lg', 'om', 'ol', 'll', 'lf', 'ch', 'cf', 'cv', 'bk', 'bx', 'bc', 'px', 'ng', 'dr', 'tw', 'pf', 'cq', 'rc'] : ['cl', 'sc', 'dg', 'tp', 'mq', 'bg', 'cc', 'bk', 'bc', 'rz', 'cp', 'dr', 'tw', 'ng', 'fj', 'ml']), resto = Object.keys(AV().CUT).filter(k => !pref.includes(k) && !CUT(k).ruim && !CUT(k).kid && k !== 'at');
    return {
      title: 'Sua cara', top: `<div class="vs-top"><div class="vs-t1"><div class="vs-mir">${B.avatar(p({}))}</div><div class="vs-lado vs-bb"><div class="vs-mir vs-mb">${B.avatar(p({}, 0.5))}</div><p class="vs-q vs-q0">Aos 25, se tudo der certo. E a versão que chega primeiro.</p></div></div></div>
      ${tit('Pele')}${sw('skin', B.SKINS, NPELE, 'Pele')}${tit('Olhos')}${sw('eye', B.EYES, NOLHO, 'Olhos')}${tit('Cor do cabelo')}${sw('hair', B.HAIR_COLORS, NCAB, 'Cabelo')}
      ${tit('Tipo de cabelo')}${grade([0, 1, 2, 3].map(t => op('tx', t, m({ tx: t }), ['Liso', 'Ondulado', 'Cacheado', 'Crespo'][t], av.tx === t)))}
      ${tit('Corte de adulto', 'dá para mudar a vida inteira')}${grade(pref.concat(resto).map(c => op('ct', c, m({ ct: c }), CUT(c).n.replace(', atrás da orelha', '').replace(', risca de lado', ' de lado'), at === c)))}
      ${tit('Detalhes')}${grade([op('freckles', '', m({ freckles: !av.freckles }), av.freckles ? 'Tirar as sardas' : 'Pôr sardas', !!av.freckles), op('glasses', '', m({ glasses: !av.glasses }), av.glasses ? 'Tirar os óculos' : 'Pôr óculos', !!av.glasses), d.g === 'f' ? '' : op('beard', '', m({ beard: !av.beard }), av.beard ? 'Tirar a barba' : 'Pôr barba', !!av.beard)])}`,
      items: [], bottom: `<div class="vs-bar"><div>${botao('ok:', 'Pronto', 'primary')}${botao('sorte:', '🎲 Sortear outra')}</div></div>`,
      mount: el => liga(el, cod => { const i = cod.indexOf(':'), k = cod.slice(0, i), v = cod.slice(i + 1); if (k === 'ok') { UI().close(); pronto(); return; } if (k === 'sorte') { const n = B.avGen(); for (const z in av) delete av[z]; Object.assign(av, n); } else if (['freckles', 'glasses', 'beard'].includes(k)) av[k] = !av[k]; else if (k === 'ct') av.ct = v; else av[k] = +v; pronto(); UI().refresh(); })
    };
  };
  UI().open(view);
};
// a vida nasceu com a cara escolhida: a família passa a combinar com ela
VS.nascer = G => {
  try {
    const av = G.me.av; if (!av) return; av.x = Object.assign({ v: 1 }, av.x);
    const ps = G.npcs.filter(p => ['mae', 'pai'].includes(p.rel) && p.av), irm = G.npcs.filter(p => p.rel === 'irmao' && p.av), avos = G.npcs.filter(p => p.rel === 'avo' && p.av);
    if (!ps.length) return; const perto = (v, r, mx) => B.clamp(v + B.rand(-r, r), 0, mx);
    ps.forEach((p, i) => { p.av = Object.assign({}, p.av, { skin: perto(av.skin, 1, B.SKINS.length - 1) }); if (av.tx != null) p.av.tx = i === 0 ? av.tx : B.clamp(av.tx + B.rand(-1, 1), 0, 3); });
    const h = B.pick(ps), e = B.pick(ps); h.av.hair = av.hair; e.av.eye = av.eye; if (av.freckles) B.pick(ps).av.freckles = true; if (av.glasses) B.pick(ps).av.glasses = true;
    irm.forEach(p => { const z = B.mixAv(ps[0].av, ps[1] ? ps[1].av : null); p.av = z; }); avos.forEach(p => { p.av = Object.assign({}, p.av, { skin: perto(av.skin, 1, B.SKINS.length - 1) }); if (av.tx != null && B.chance(0.6)) p.av.tx = av.tx; });
    const al = G.album, AL = B.sys.album; // a foto do nascimento já tinha sido tirada com a cara antiga
    if (al && AL && AL.avCode) { al.v = AL.avCode(av); for (const f of al.p || []) { f.length > 7 && (f[7] = 0); const o = f[5], m = Array.isArray(o) && G.npcs.find(p => p.id === o[3]); if (m) o[0] = (m.g === 'f' ? 'f' : 'm') + AL.avCode(m.av); while (f.length > 4 && !f[f.length - 1]) f.pop(); } }
    const s = st(G); s.h = []; s.r = {}; retrata(G);
  } catch (e) { console.error('espelho nascer', e); }
};
if (B.av) B.av.onda = onda; else VS._onda = onda;
VS.liga = () => { if (B.av && !B.av.onda) B.av.onda = onda; };
B.on('year', VS.liga, -999); B.on('newLife', VS.liga, 0);

if (B.css) B.css(`
.vs-top{position:sticky;top:-10px;z-index:3;background:var(--bg);margin:-8px -12px 6px;padding:12px 12px 6px;border-bottom:2px solid var(--line)}
.vs-t1{display:flex;gap:12px;align-items:center}
.vs-mir{width:132px;height:132px;flex:none;border-radius:50% 50% 46% 46%;background:linear-gradient(135deg,var(--bg2) 0 44%,var(--card) 44% 56%,var(--bg2) 56%);box-shadow:0 0 0 4px var(--ink),0 0 0 7px var(--sun);overflow:hidden;margin:7px}
.vs-mir .av{width:100%;height:100%;display:block}
.vs-qd{border-radius:20px}
.vs-lado{flex:1;min-width:0}
.vs-d{margin:0 0 6px;font:600 15px/1.25 var(--f-t);color:var(--tx)}
.vs-q{margin:0;padding:8px 11px;border-radius:4px 14px 14px 14px;background:var(--bg2);font-size:14px;line-height:1.3;color:var(--tx)}
.vs-q small{display:block;color:var(--tx2);font-weight:700}
.vs-q0{background:none;padding:0;color:var(--tx2)}
.vs-tabs{display:flex;gap:6px;overflow-x:auto;margin:8px -12px 0;padding:3px 12px 6px;scrollbar-width:none}
.vs-tabs::-webkit-scrollbar{display:none}
.vs-tab{flex:none;min-height:40px;padding:0 13px;border-radius:12px;background:var(--bg2);color:var(--tx);font:600 15px var(--f-t)}
.vs-tab.on{background:var(--sun);color:var(--ink);box-shadow:0 0 0 2px light-dark(var(--ink),var(--sun))}
.vs-h{margin:14px 4px 7px;font:600 16px var(--f-t);color:var(--tx);display:flex;gap:8px;align-items:baseline;justify-content:space-between}
.vs-h small{font:600 12px var(--f-b);color:var(--tx2);text-align:right}
.vs-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.vs-o{display:flex;flex-direction:column;align-items:center;gap:4px;padding:0 0 5px;border-radius:14px;background:var(--bg2);color:var(--tx);overflow:hidden;min-width:0;content-visibility:auto;contain-intrinsic-size:auto 82px auto 118px}
.vs-m{display:block;width:100%;aspect-ratio:1;overflow:hidden}
.vs-m .av{width:100%;height:100%;display:block}
.vs-n{font:600 12px/1.15 var(--f-b);text-align:center;padding:0 3px;min-height:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow-wrap:anywhere}
.vs-n small{font-size:12px;color:var(--tx2);white-space:nowrap;margin-top:1px}
.vs-o.on{box-shadow:0 0 0 3px light-dark(var(--ink),var(--sun)),0 0 0 5px light-dark(var(--sun),transparent);background:var(--card)}
.vs-o:active,.vs-c:active{transform:translateY(1px)}
.vs-cs{display:flex;flex-wrap:wrap;gap:9px;padding:4px}
.vs-c::after{content:'';position:absolute;inset:-4.5px}.vs-c{position:relative;width:35px;height:35px;flex:none;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(0,0,0,.14)}
.vs-c.on{box-shadow:0 0 0 3px var(--bg),0 0 0 6px var(--tx)}
.vs-acts{display:flex;flex-wrap:wrap;gap:8px;margin:12px 2px}
.vs-acts .btn{min-height:42px}
.vs-note{margin:4px 0}
.vs-moda{display:flex;gap:12px;align-items:center;margin:8px 0 4px;padding:8px 12px 8px 8px;border-radius:16px;background:var(--sun);color:var(--ink)}
.vs-mm{width:74px;height:74px;flex:none;border-radius:14px;background:#fff;overflow:hidden}
.vs-mm .av{width:100%;height:100%;display:block}
.vs-moda b,.vs-moda small{display:block}
.vs-moda b{font:600 17px/1.15 var(--f-t);margin-bottom:6px}
.vs-moda .btn{min-height:36px}
.vs-moda .btn:not(.primary){background:var(--ink);color:#fff}
.vs-bar{position:sticky;bottom:-28px;z-index:4;margin:12px -12px -28px;padding:10px 14px max(14px,env(safe-area-inset-bottom));background:var(--card);border-top:3px solid light-dark(var(--ink),var(--sun));box-shadow:0 -8px 20px rgba(0,0,0,.12)}
.vs-bar p{margin:0 0 7px;display:flex;justify-content:space-between;align-items:center;font:600 16px var(--f-t)}
.vs-bar>div{display:flex;flex-wrap:wrap;gap:8px}
.vs-bar .btn{flex:1 1 auto;min-height:44px}
.vs-x{width:36px;height:36px;border-radius:10px;color:var(--tx2);font-size:16px}
.vs-chs{margin-bottom:9px}
.vs-ch{min-height:36px;padding:0 12px;border-radius:11px;background:var(--bg2);color:var(--tx);font:600 14px var(--f-b)}
.vs-ch.on{background:var(--sun);color:var(--ink)}
.vs-tp .av{border-radius:13px;width:100%;height:100%}
.vs-res{margin:0 0 8px}
.vs-fof{margin:8px 0 0;padding:10px 12px;border-radius:4px 14px 14px 14px;background:var(--bg2);text-align:left;font-size:15px;line-height:1.35}
.prof .vs-pa{position:relative;overflow:visible;padding:0}
.prof .vs-pa .av{border-radius:24px}
.vs-pa i{position:absolute;right:-5px;bottom:-5px;width:28px;height:28px;border-radius:50%;background:var(--sun);display:grid;place-items:center;font-size:15px;font-style:normal;box-shadow:0 0 0 2px var(--bg)}
.vs-tira{width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow:hidden;margin:8px 0 12px;padding:4px 0 10px;border-radius:18px;background:var(--bg2);text-align:center}
.vs-tira .vs-h{justify-content:center;margin-top:8px}
.vs-tira>.btn{width:auto;display:inline-flex;background:var(--card);color:var(--tx)}
#dExtra{max-width:100%;min-width:0}
.vs-fila{width:0;min-width:100%;box-sizing:border-box;display:flex;align-items:flex-start;gap:4px;overflow-x:auto;padding:4px 10px 8px;justify-content:safe center;position:relative}
.vs-r{flex:none;width:76px;padding:4px 2px;border-radius:14px;color:var(--tx)}
.vs-r span{display:block;width:66px;height:66px;margin:0 auto 4px;border-radius:50%;background:var(--card);overflow:hidden;box-shadow:0 0 0 2px var(--line)}
.vs-r .av{width:100%;height:100%;display:block}
.vs-r b,.vs-r small{display:block;line-height:1.15}
.vs-r b{font:600 14px var(--f-t)}
.vs-r small{font-size:12px;color:var(--tx2)}
.vs-r.on span{box-shadow:0 0 0 3px var(--sun)}
.vs-tela{margin:4px 12px 8px;padding:8px}
.vs-tela p{margin:8px 0 0;font-size:15px;line-height:1.3}
.vs-qdr{width:170px;height:170px;margin:0 auto;border-radius:26px;background:var(--card);overflow:hidden;box-shadow:0 0 0 4px var(--sun);animation:vsq .35s ease-out}
.vs-qdr .av{width:100%;height:100%;display:block}
@keyframes vsq{from{opacity:.2;transform:scale(.94)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.vs-qdr{animation:none}}
.vs-esc{background:#ffffff12;color:#fff;margin:14px 0}
.vs-esc .vs-h,.vs-esc .vs-r,.vs-esc .vs-tela{color:#fff}
.vs-esc .vs-r small{color:#ffffffb8}
.vs-esc .vs-r span,.vs-esc .vs-qdr{background:#f5f4f0}
.vs-bb{text-align:center}
.vs-mb{width:78px;height:78px;margin:4px auto 10px;box-shadow:0 0 0 3px var(--ink),0 0 0 5px var(--sun)}
.cr-face{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
`);
})();
