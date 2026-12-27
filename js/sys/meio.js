/* BoboLife — meio: dos 30 aos 60 (prefixo mz_)
   Pequenos acontecimentos de gente grande. Quase todos voltam anos depois, com outra cara.
   Textos em meio_txt.js. O primeiro capítulo (mz_x) disputa a vaga de popup como qualquer evento avulso, com o peso dos vizinhos.
   A volta (mz_x_2) tem p 0: só sai no lugar de um avulso que já ia sair, então o total de popups por ano não muda.
   Estado: G.mz = { chave: { y: ano, d: ano a partir do qual volta, v: o que você escolheu, c: cidade, k: endereço, ... } }; depois da volta fica só { f: ano }. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.ev || !B.sys || !B.sys.meioTxt) return;
const P = x => B.price(x), R$ = x => B.fmt(x);
const st = G => (G.mz && typeof G.mz === 'object' ? G.mz : (G.mz = {}));
const HM = () => B.sys.home || {};
const onde = G => { try { return HM().where(G); } catch (e) { return 'sem'; } };
const endereco = G => (G.home ? 'c' + G.home : G.rent ? 'r' + (G.rent.hmId || G.rent.name) : 'p');
// neste ano ou no anterior. festas.luto só conta par, pais e filhos; aqui irmão, neto e o melhor amigo também pesam
const PERTINHO = ['irmao', 'neto', 'melhoramigo', 'enteado', 'padrasto'];
const luto = G => { try { return !!B.sys.festas.luto(G) || G.npcs.some(p => p && !p.alive && PERTINHO.includes(p.rel) && p.deathYear != null && G.year - p.deathYear <= 1); } catch (e) { return false; } };
const vale = (G, fa) => !!(G && G.me && !G.dead && !G.prison && !B.away() && !G.royal && (fa || !B.astro(G)) && !luto(G));
const perto = p => { try { return !!p && p.alive && !p.away && B.perto(p) && (!HM().perto || HM().perto(B.G, p)); } catch (e) { return false; } };

// ainda mora na própria casa (nem casa de repouso, nem com outro filho: G.cu)
const emCasa = p => { const r = B.G.cu && B.G.cu.p && B.G.cu.p[p.id]; return !r || !/^(casa|ilpi|ilpp|irm)$/.test(r.pl || ''); };

const M = B.sys.meio = { st, vale, perto, onde, endereco };
// o que os textos usam
const H = M.H = {
  B, P, R$, perto, onde, endereco,
  F: p => p.first, N: p => B.frescor.v.nome(p), De: p => B.frescor.v.de(p),
  ele: p => B.gp(p, 'ele', 'ela'), Ele: p => B.gp(p, 'Ele', 'Ela'), dele: p => B.gp(p, 'dele', 'dela'), oa: p => B.gp(p, 'o', 'a'),
  g: (m, f) => B.g(m, f), o: () => B.o(), cap: s => B.cap(s),
  sx: () => (B.chance(0.5) ? 'm' : 'f'), nome: s => B.freshName(s, B.G.country), seu: s => (s === 'f' ? 'Dona ' : 'Seu '),
  propria: G => ['casa', 'aluguel'].includes(onde(G)), predio: G => !!(HM().predio && HM().predio(G)),
  aqui: z => z.c === B.G.city, mesmaCasa: z => z.c === B.G.city && z.k === endereco(B.G),
  br: G => { try { return G.country === 'BR' && !(B.sys.exterior && B.sys.exterior.imig(G)); } catch (e) { return G.country === 'BR'; } },
  um: L => (L && L.length ? B.pick(L) : null),
  // pai ou mãe viva, por perto e em outra casa
  pais: () => B.parents().filter(p => perto(p) && !B.moraCom(p) && emCasa(p) && p.age <= 96),
  paisT: () => B.parents().filter(p => perto(p) && p.age <= 96),
  amigo: min => { const L = B.friends().filter(p => p.age >= (min || 28) && perto(p) && (p.bond ?? 50) >= 30); return L.length ? B.pick(L) : null; },
  carro: G => G.assets.some(a => a && a.kind === 'carro' && a.cat !== 'bike' && !/^(moto|patinete|bicicleta)/i.test(a.name || '')),
  emprego: G => (G.job ? (G.job.custom || G.job.id || '') : ''),
  anos: n => B.anos(n)
};

// efeito escrito curto: 'h4 s-2 k3 i1 b8' = felicidade, saúde, karma, inteligência, laço com c.p
const NOMES = { h: 'hap', s: 'hea', i: 'int', k: 'karma' };
const efeito = (e, c) => { for (const x of String(e || '').split(' ')) { const m = /^([hsikb])(-?\d+)$/.exec(x); if (!m) continue; if (m[1] === 'b') { if (c && c.p && c.p.alive) B.bond(c.p, +m[2]); } else if (m[1] === 'k') B.karma(+m[2]); else B.stat(NOMES[m[1]], +m[2]); } };
const val = (v, c, z, G) => (typeof v === 'function' ? v(c, z, G) : v);

// opção: [rótulo, efeito, resposta, { v: o que guardar, $: preço de hoje em reais, q: condição, f: efeito a mais }]
const opcao = (k, volta, x) => {
  const [t, e, r, m = {}] = x, z0 = G => st(G)[k] || {}, preco = c => P(typeof m.$ === 'function' ? m.$(c) : m.$);
  return {
    t: (G, c) => val(t, c, z0(G), G) + (m.$ ? ` (${R$(preco(c))})` : ''),
    cond: (G, c) => (!m.$ || B.cash() >= preco(c)) && (!m.q || !!m.q(c, z0(G), G)),
    fx: (G, c) => {
      if (m.$ && !B.pay(preco(c))) return 'O dinheiro não deu. Ficou para outro dia.';
      const z = z0(G), a = val(r, c, z, G), ruim = Array.isArray(a), txt = ruim ? a[0] : a, ef = ruim ? a[1] : e;
      efeito(ef, c); if (m.f) m.f(c, z, G);
      if (volta) st(G)[k] = { f: G.year };
      else if (c.d) st(G)[k] = Object.assign({ y: G.year, d: G.year + c.d, v: m.v || 0, c: G.city, k: endereco(G) }, c.g);
      const h = /(?:^| )h(-?\d+)/.exec(ef || ''), n = h ? +h[1] : 0;
      return n >= 6 ? { t: txt, c: 'good' } : n <= -3 ? { t: txt, c: 'bad' } : txt;
    }
  };
};
const V = M.VOLTAS = [];
// n: 1 = o que acontece · 2 = a volta. d.s(G, z) monta o contexto (null = hoje não dá). c.g vai para o estado; c.d são os anos até voltar
const cria = (k, n, d) => {
  const volta = n === 2;
  const e = B.ev({
    id: 'mz_' + k + (volta ? '_2' : ''), min: d.min || 30, max: d.max || (volta ? 92 : 58), p: volta ? 0 : d.p || 0.035, icon: d.i, dx: d.dx, title: volta || typeof d.t === 'function' ? (G, c) => val(d.t, c, st(G)[k] || {}, G) : d.t,
    cond: G => {
      if (!vale(G, volta || d.fa)) return false; // a volta vem mesmo para quem ficou famoso no caminho
      const z = st(G)[k];
      if (volta ? !(z && z.y != null && z.f == null && G.year >= z.d) : !!z) return false;
      return !d.se || !!d.se(G, z);
    },
    setup: G => { const z = st(G)[k], c = d.s ? d.s(G, z) : {}; if (c && !volta && d.volta) c.d = B.rand(d.volta[0], d.volta[1]); return c || null; },
    text: (G, c) => val(d.x, c, st(G)[k] || {}, G),
    choices: d.o.map(x => opcao(k, volta, x))
  });
  if (volta) V.push(e);
  return e;
};
B.sys.meioTxt(H, (k, d) => cria(k, 1, d), (k, d) => cria(k, 2, d));
delete B.sys.meioTxt;

// quem perdeu alguém depois do sorteio do ano não abre uma cena destas em cima da notícia: ela sai da fila e pode vir em outro ano
B.on('year', G => {
  if (!G || G.dead || !G._queue || !G._queue.some(q => q && /^mz_/.test(q.ev || '')) || !luto(G)) return;
  for (let i = G._queue.length - 1; i >= 0; i--) if (/^mz_/.test(G._queue[i].ev || '')) { delete G.evDone[G._queue[i].ev]; G._queue.splice(i, 1); }
}, 98);

// a volta entra na vaga de um evento avulso que já ia sair naquele ano (o avulso fica para outro ano). Uma por ano, com folga de 2 anos
const AVULSO = /^(a|md|wk|p|rz|rl|ya|ig|sz|fl|hm|hol|mz)_/;
const pronta = G => { const L = V.filter(e => G.evDone[e.id] == null && G.me.age >= e.min && G.me.age <= e.max && e.cond(G)); return L.length ? B.pick(L) : null; };
M.pronta = pronta;
const fire0 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (e && e.choices && !force && G && G.me && G.me.age >= 34 && G.mz && !e.chain && (e.p == null ? 0.05 : e.p) < 0.3 && !/_[2-9]$/.test(e.id) && AVULSO.test(e.id) && !(G.yr && (G.yr.ex || G.yr.dsCap != null)) && G.year - (G.mz.u || 0) >= 2) {
    try { const z = pronta(G); if (z && B.chance(0.6) && fire0.call(B, z, true)) { G.mz.u = G.year; return true; } } catch (er) { console.error('mz vaga', er); }
  }
  return fire0.apply(this, arguments);
};
})();
