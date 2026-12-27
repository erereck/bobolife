/* BoboLife — irmaos: um irmão a vida inteira (prefixo im_). Textos em irmaos_trato.js e irmaos_txt.js; onde ele mora, em relations.js (B.sys.irmaos.onde/perto).
   Nada tem sorteio próprio (p 0): a cena entra no lugar de um evento avulso que já ia sair, e o total de popups por ano não muda.
   G.im = { v: 1, u: ano da última cena, t: tratado { i: quem, k: qual, w: palavra, y0, y, n: etapa, d: ano da volta, q: vezes que disseram que prescreveu },
     c: { chave: { n: capítulo, y0, y, d, i, v: o que você escolheu, … } ou, acabado, { f: ano, i, v } }, r: { irmão: rumo }, dv: a dívida da vida,
     vg: primo que ficou com a vaga, sm/sy: irmão sumido e desde quando, jb: última profissão, ny: última notícia }
   Sinais: %N nome (o primeiro do popup vira "seu irmão Caio") · %1 só o nome · %Q "Seu irmão Caio" · %e %E %d %n ele Ele dele nele · %m %M sua mãe · %t a mãe · %tp da mãe · %V você ·
     %w palavra do tratado · %y %y0 ano do último capítulo, do primeiro · %a %A quantos anos faz · %C "em Natal" · %D dívida · os outros vêm do contexto · {m|f} irmão · [m|f] você · <m|f> os dois */
'use strict';
(function () {
const B = window.B;
if (!B || !B.ev || !B.sys || !B.sys.irmaosTxt || !B.sys.irmaosTrato) return;
const IM = B.sys.irmaos || (B.sys.irmaos = {}), TRATO = B.sys.irmaosTrato, P = n => B.price(n), anos = n => B.anos(Math.max(1, n));
const obj = (o, k) => (o[k] && typeof o[k] === 'object' ? o[k] : (o[k] = {})), st = G => { const s = obj(G, 'im'); s.v = 1; obj(s, 'c'); obj(s, 'r'); return s; };
const seg = (f, x) => { try { return f(); } catch (e) { return x; } };
const onde = G => seg(() => B.sys.home.where(G), 'sem'), perto = p => (IM.perto ? IM.perto(p) : !p.away);
const vale = G => !!(G && G.me && !G.dead && !G.prison && !B.away() && !G.royal && G.me.age >= 5 && !seg(() => B.sys.festas.luto(G), 0));
const paisDe = G => G.npcs.filter(p => (p.rel === 'mae' || p.rel === 'pai') && !p.away), cu = G => { const c = seg(() => B.sys.cuidar.st(G)) || obj(G, 'cu'); obj(c, 'ir'); obj(c, 'irc'); return c; };

// ---------- o que os textos usam ----------
const H = {
  P, CASO: B.sys.irmaosCaso, orfao: G => H.paisMortos(G), temPais: () => B.parents().some(p => !p.away),
  qual: (k, v) => (a, b) => (c, z) => ((v ? z[k] === v : c[k]) ? a : b), // texto que muda com a escolha antiga ou com o contexto
  temCasa: G => ['casa', 'aluguel'].includes(onde(G)),
  naCasaDaFamilia: G => onde(G) === 'pais' || (G.assets || []).some(a => a && a.fam) || G.city !== ((G.cd && G.cd.natal) || G.city),
  paisMortos: (G, n) => { const L = paisDe(G); return L.length > 0 && L.every(p => !p.alive) && G.year - Math.max(...L.map(p => p.deathYear || 0)) >= (n || 1); },
  cargo: (p, m, f) => { obj(st(B.G), 'jb')[p.id] = p.job = B.gp(p, m, f); },
  par: (G, p) => {
    const L = G.npcs.filter(x => x.rel === 'cunhado' && x.alive && !x.away && !x.rlInlawOf), a = L[0];
    return L.find(x => x.cunhadoOf === p.id || (x.arS && x.arS === String(p.id).slice(0, 5))) || (L.length === 1 && !a.cunhadoOf && !a.arS && a.g !== p.g && G.npcs.filter(x => x.rel === 'irmao' && x.married).length === 1 ? a : null);
  },
  outraCidade: G => { const c = B.COUNTRIES[G.country], L = c ? c.cities.filter(x => x !== G.city && x !== (G.cd && G.cd.natal)) : []; return L.length ? B.pick(L) : null; },
  muda: (p, cid) => { const c = cu(B.G); c.irc[p.id] = cid; c.ir[p.id] = 'l'; },
  regressa: (G, p) => { const c = cu(G); delete c.irc[p.id]; c.ir[p.id] = 'a'; },
  some: p => { const s = st(B.G); p.away = true; s.sm = p.id; s.sy = B.G.year; },
  volta: (p, b) => { delete p.away; p.bond = b; delete st(B.G).sm; H.regressa(B.G, p); H.cargo(p, 'Carpinteiro', 'Carpinteira'); B.memory(`${p.first} voltou para casa`, '🎒', p.id); },
  adota: p => { const G = B.G; if (!G.npcs.includes(p)) G.npcs.push(p); st(G).vg = p.id; }
};

// ---------- texto ----------
const rel = p => B.relName(p).toLowerCase(), seu = p => `${B.gp(p, 'seu', 'sua')} ${rel(p)} ${p.first}`;
const CONT = { de: ['do', 'da'], em: ['no', 'na'], a: ['ao', 'à'], por: ['pelo', 'pela'] };
// o primeiro %N de um popup apresenta a pessoa: "de %N" vira "do seu irmão Caio"
const apresenta = (s, p) => {
  const i = s.indexOf('%N'), a = s.slice(0, i), z = s.slice(i + 2); if (i < 0 || /[“"]$/.test(a)) return s;
  const m = /(?:^|[\s“(])(de|em|a|por) $/i.exec(a);
  if (m) { const k = CONT[m[1].toLowerCase()][p.g === 'f' ? 1 : 0]; return a.slice(0, -m[1].length - 1) + (/^[A-Z]/.test(m[1]) ? B.cap(k) : k) + ' ' + seu(p) + z; }
  return a + (!a || /[.!?…:]”?\s$/.test(a) ? B.cap(seu(p)) : seu(p)) + z;
};
const mae = c => c.cm || (c.cm = (() => {
  const L = B.parents().filter(p => !p.away), a = B.npcs('avo').find(p => !p.away), q = L.find(p => p.rel === 'mae') || L[0];
  return q ? (q.rel === 'mae' ? ['sua mãe', 'a mãe'] : ['seu pai', 'o pai']) : a ? [B.gp(a, 'seu avô', 'sua avó'), B.gp(a, 'o avô', 'a avó')] : ['a sua tia', 'a tia'];
})());
const tx = (raw, G, c, z, ap) => {
  z = z || {}; let s = String((typeof raw === 'function' ? raw(c, z, G) : raw) ?? '');
  const p = c.p, g = (a, b) => B.gp(p, a, b); if (ap && p) s = apresenta(s, p);
  const f = {
    N: () => p.first, 1: () => p.first, Q: () => B.cap(seu(p)), e: () => g('ele', 'ela'), E: () => g('Ele', 'Ela'), d: () => g('dele', 'dela'), n: () => g('nele', 'nela'),
    m: () => mae(c)[0], M: () => B.cap(mae(c)[0]), t: () => mae(c)[1], tp: () => { const q = paisDe(G).sort((a, b) => (b.deathYear || 0) - (a.deathYear || 0))[0]; return q && q.rel === 'pai' ? 'do pai' : 'da mãe'; },
    V: () => G.me.first, w: () => z.w || c.w || '', y: () => z.y, y0: () => z.y0, a: () => anos(G.year - z.y), A: () => anos(G.year - z.y0), C: () => B.emCid(c.ci || z.ci), D: () => B.fmt(z.D || c.D || 0)
  };
  s = s.replace(/%(tp|y0|A2|[A-Za-z1])(?![A-Za-z0-9])/g, (m, k) => (f[k] ? f[k]() : c[k] ?? z[k] ?? m));
  return s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => g(a, b)).replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, a, b) => B.g(a, b)).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => B.gpar(p, a, b));
};
// 'h4 s-2 k3 i1 b8' = felicidade, saúde, karma, inteligência, laço com o irmão
const NOMES = { h: 'hap', s: 'hea', i: 'int' };
const efeito = (e, c) => { for (const m of String(e || '').matchAll(/([hsikb])(-?\d+)/g)) { const n = +m[2]; if (m[1] === 'k') B.karma(n); else if (m[1] !== 'b') B.stat(NOMES[m[1]], n); else if (c.p && c.p.alive) B.bond(c.p, n); } };
const cor = (t, ef) => { const m = /h(-?\d+)/.exec(ef || ''), n = m ? +m[1] : 0; return n >= 6 ? { t, c: 'good' } : n <= -3 ? { t, c: 'bad' } : t; };

// ---------- os fios ----------
const DEF = {}, INI = [], entre = a => B.rand(a[0], a[1]);
const serve = (p, d) => !!p && (p.alive || !!d.mt) && (!p.away || !!d.fora) && !p.royal && !p.achado && p.age >= (d.pa || [4])[0];
const alcanca = (G, p, d, z) => !p.alive || d.x1 || d.fora || perto(p) || (z && !d.pt && G.year - z.d >= 3); // quem mora longe vem de visita, com uns anos de atraso
const candidatos = (G, d) => {
  const s = st(G), L = B.npcs('irmao').filter(p => !p.rlHalf && !p.achado), v = d.pr && !L.length && s.vg && B.npc(s.vg); if (v && v.alive) L.push(v);
  return L.filter(p => serve(p, d) && alcanca(G, p, d) && !(d.g === 'r' && s.r[p.id]) && (!d.pa || p.age <= d.pa[1]) && (!d.p || !!d.p(p, G)));
};
// a dívida evita o irmão do tratado; o resto prefere quem ainda não tem história
const escolhe = (G, L, d) => {
  const s = st(G), peso = L.map(p => (1 + (p.bond ?? 50) / 50) * (d.g === 'd' && s.t && s.t.i === p.id ? 0.25 : 1) * (Object.values(s.c).some(z => z.i === p.id) ? 0.6 : 1));
  let r = Math.random() * peso.reduce((a, b) => a + b, 0); return L.find((p, i) => (r -= peso[i]) <= 0) || L[0];
};
// sem dinheiro para escolher de verdade (sobraria uma opção só), a cena espera
const escolhas = d => { const m = B.cash(); return d.o.filter(o => !(o[3] && o[3].$ > 0 && P(o[3].$) > m)).length > 1; };
const cria = (k, n, d) => {
  const z0 = G => st(G).c[k] || {}, min = d.min || (n > 1 ? 5 : 18), max = d.max || 110;
  const pronto = G => {
    if (!vale(G) || G.me.age < min || G.me.age > max) return false; const s = st(G), z = s.c[k];
    if (n === 1) { if (z || (d.g === 'd' && s.dv) || (d.g === 'r' && Object.keys(s.r).length >= (B.allNpcs('irmao').length > 2 ? 3 : 2)) || (!d.so && !candidatos(G, d).length)) return false; }
    else {
      if (!z || z.f || z.n !== n - 1 || G.year < z.d) return false;
      if (!d.so) { const p = B.npc(z.i); if (!serve(p, d) || !alcanca(G, p, d, z) || (!p.alive && G.year <= (p.deathYear || 0))) return false; }
    }
    return escolhas(d) && (!d.se || !!d.se(G, z || {}));
  };
  const e = B.ev({
    id: 'im_' + k + (n > 1 ? '_' + n : ''), min, max, p: 0, icon: d.i, cond: pronto,
    dx: (G, c) => tx(d.dx, G, c, c.z), title: (G, c) => tx(d.t, G, c, c.z), text: (G, c) => tx(d.x, G, c, c.z, 1),
    setup: G => {
      const z = z0(G), L = d.so || n > 1 ? [] : candidatos(G, d), p = d.so ? null : n > 1 ? B.npc(z.i) : L.length ? escolhe(G, L, d) : null; if (!p && !d.so) return null;
      const x = d.s ? d.s(G, p, z) : {}; if (!x) return null;
      const c = Object.assign({ p, z, mt: p && !p.alive ? 1 : 0 }, x); if (c.p && c.p.alive && !d.fora) c.cfav = c.p; return c;
    },
    choices: d.o.map(([t, ef, r, m = {}]) => {
      const preco = c => P((typeof m.$ === 'function' ? m.$(c, c.z) : m.$) || 0);
      return {
        t: (G, c) => tx(t, G, c, c.z) + (preco(c) ? ` (${B.fmt(preco(c))})` : ''), cond: (G, c) => (!preco(c) || B.cash() >= preco(c)) && (!m.q || !!m.q(c, c.z, G)),
        fx: (G, c) => {
          const s = st(G), z = c.z, v = preco(c), i = c.p ? c.p.id : 0; if (v && !B.pay(v)) return 'O dinheiro não deu. Ficou para outro dia.';
          const txt = tx(r, G, c, z), mem = m.mem ? tx(m.mem, G, c, z) : ''; efeito(ef, c); if (m.f) m.f(c, z, G); if (mem) B.memory(mem, d.i, i);
          if (n === 1) { if (d.g === 'd') s.dv = k; if (d.g === 'r') s.r[i] = k; }
          s.c[k] = m.fim || !DEF[k][n + 1] ? { f: G.year, i, v: m.v || z.v || 0 } : Object.assign({}, z, { n, y: G.year, y0: z.y0 || G.year, d: G.year + entre(d.v), i, v: m.v || z.v || 0 }, c.gd);
          return cor(txt, ef);
        }
      };
    })
  });
  e._im = { k, n, d, pronto }; (DEF[k] || (DEF[k] = {}))[n] = e; if (n === 1) INI.push(e);
};
IM.mais = f => f((k, d) => cria(k, 1, d), cria, H); IM.mais(B.sys.irmaosTxt); delete B.sys.irmaosTxt;

// ---------- o tratado ----------
const T = k => TRATO.find(x => x.k === k), regra = (d, w) => d.n.replace('%w', w || ''), ABRE = [
  'Depois da terceira briga do dia, %m trancou você e %N no quarto: “Só saem daí com uma regra.” Demorou uma hora. A regra tinha que valer só entre vocês.',
  'Acabou a luz, e não havia nada para fazer além de legislar. Você e %N ficaram no escuro, inventando uma lei que valesse só para <os dois|as duas>.',
  '%N subiu na cadeira da cozinha e declarou aberta a constituinte. Você achou que era de comer, mas votou.',
  'Você e %N cuspiram na mão e apertaram. Só depois repararam que faltava combinar o quê.'
], PRESC = [
  '“Tratado não prescreve”, disse %N, com uma segurança jurídica que nunca teve na vida.', '%N não disse nada. Uma semana depois chegou uma notificação, escrita à mão, com firma reconhecida.',
  '“Então quebra”, disse %N. Você ficou com a mão no ar. Não quebrou.', '%N fez uma cara que você conhecia dos sete anos. Você cumpriu, resmungando.'
];
const socios = G => {
  const L = B.npcs('irmao').filter(p => !p.away && !p.rlHalf && !p.achado && !p.royal && p.age >= 4 && p.age <= 17 && Math.abs(p.age - G.me.age) <= 8), v = !L.length && st(G).vg && B.npc(st(G).vg);
  return (v && v.alive && !v.away ? [v] : L).sort((a, b) => Math.abs(a.age - G.me.age) - Math.abs(b.age - G.me.age));
};
const TR = [1, 2, 3, 4].map(n => {
  const parte = c => c.d[' bcf'[n - 1]], ops = n === 4 ? [[1, 2], [3, 4]] : [[1, 3, 2], [4, 6, 5], null];
  return B.ev({
    id: 'im_trato' + (n > 1 ? '_' + n : ''), min: n > 1 ? 14 : 5, max: n > 1 ? 110 : 12, p: 0, icon: '🤝', title: () => (n === 4 ? 'O tratado, sozinh' + B.o() : 'O tratado'), dx: (G, c) => `O tratado com ${c.p.first}`,
    cond: G => {
      if (!vale(G)) return false; const t = st(G).t, a = G.me.age; if (n === 1) return !t && a <= 12 && socios(G).length > 0;
      const p = t && !t.f && B.npc(t.i); if (!p) return false;
      return n === 4 ? !p.alive && G.year > (p.deathYear || 0) && a >= 16 : p.alive && !p.away && t.n === n - 1 && G.year >= t.d && p.age >= 16 && (perto(p) || G.year - t.d >= 2);
    },
    setup: G => {
      if (n > 1) { const t = st(G).t, p = B.npc(t.i), d = T(t.k); return p && d ? { p, cfav: p.alive ? p : null, d, a: B.freshPick('im_pr', PRESC) } : null; }
      const p = socios(G)[0], ks = []; if (!p) return null; while (ks.length < 3) ks.push(B.fresco('im_tr', TRATO.map(x => x.k).filter(k => !ks.includes(k))));
      return { p, cfav: p, ks, ab: B.freshPick('im_ab', ABRE), ws: ks.map(k => (T(k).w ? B.pick(T(k).w) : '')) };
    },
    text: (G, c) => tx(n > 1 ? parte(c)[0] : c.ab, G, c, st(G).t, 1),
    choices: n === 1 ? [0, 1, 2].map(i => ({
      t: (G, c) => B.cap(regra(T(c.ks[i]), c.ws[i])),
      fx: (G, c) => {
        const d = T(c.ks[i]), z = st(G).t = { i: c.p.id, k: d.k, y0: G.year, y: G.year, n: 1, d: G.year + Math.max(9, B.rand(20, 33) - G.me.age), q: 0 }; if (d.w) z.w = c.ws[i];
        efeito('h6 b9', c); B.memory(`Assinou com ${c.p.first} o tratado: ${regra(d, z.w)}`, '🤝', c.p.id); return { t: tx(d.s, G, c, z), c: 'good' };
      }
    })) : ops.map(q => ({
      // quem está do outro lado da linha não tem como responder
      cond: (G, c) => !!q || !/^(senha|trovao)$/.test(c.d.k),
      t: (G, c) => (q ? tx(parte(c)[q[0]], G, c, st(G).t) : 'Dizer que isso prescreveu'),
      fx: (G, c) => {
        const z = st(G).t, L = parte(c), ef = !q ? 'h1 b-3' : q[2] ? L[q[2]] : 'h7', r = tx(q ? L[q[1]] : c.a, G, c, z); efeito(ef, c); if (!q) z.q = (z.q || 0) + 1;
        if (n === 4) { z.f = G.year; B.memory(`Cumpriu sozinh${B.o()} o tratado com ${c.p.first}`, '🤝', c.p.id); } else { z.n = n; z.y = G.year; z.d = G.year + (n === 2 ? Math.max(B.rand(14, 26), 45 - G.me.age) : 999); }
        return cor(r, ef);
      }
    }))
  });
});

// ---------- a vaga ----------
const VAGA = /^(a|md|wk|p|rz|rl|ya|ig|sz|fl|hm|hol|mz|ol|x|k|tn|sc|if)_/, RARO = /^(partilha|cabeceira|briga|fica|lista|vaga|inventado|troca|balde)$/;
// a cena do ano e a chance dela: tratado, volta marcada, coisa nova
// cada vida tem o seu lote de cenas: umas duas em cada três, sempre as mesmas naquela vida
const doLote = (G, k) => { if (/^(vaga|inventado|troca|partilha)$/.test(k)) return true; let h = G.birthYear; for (const x of k + G.me.first) h = (h * 31 + x.charCodeAt(0)) % 9973; return h % 100 < 68; };
const pronta = G => {
  const s = st(G), jovem = G.me.age < 18, folga = G.year - (s.u || 0);
  for (const k in s.c) { const z = s.c[k], e = DEF[k] && DEF[k][z.n + 1], p = z.i && B.npc(z.i); if (!z.f && (!e || (z.i && (!p || (!p.alive && !e._im.d.mt))))) s.c[k] = { f: G.year, i: z.i, v: z.v }; } // o irmão morreu, e o fio não tem versão para isso
  if (folga < (s.t || !jovem ? (jovem ? 2 : 3) : 1)) return null;
  for (const i of [0, 3, 1, 2]) if (TR[i].cond(G)) return [TR[i], 0.8];
  const V = Object.keys(s.c).filter(k => !s.c[k].f).map(k => DEF[k][s.c[k].n + 1]).filter(e => e && e._im.pronto(G)).sort((x, y) => s.c[x._im.k].d - s.c[y._im.k].d); if (V.length && folga >= 3) return [V[0], 0.7];
  const L = folga >= (jovem ? 2 : 5) ? INI.filter(e => doLote(G, e._im.k) && e._im.pronto(G)) : [], R = L.filter(e => RARO.test(e._im.k)); if (!L.length) return null;
  return [DEF[B.fresco('im', (R.length ? R : L).map(e => e._im.k))][1], R.length ? 0.6 : 0.3];
};
const fire0 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (e && e.choices && !force && !e.chain && (e.p == null ? 0.05 : e.p) < 0.3 && VAGA.test(e.id) && !/_[2-9]$/.test(e.id) && vale(G) && !(G.yr && (G.yr.ex || G.yr.dsCap != null))) {
    try { const z = pronta(G); if (z && B.chance(z[1]) && fire0.call(B, z[0], true)) { st(G).u = G.year; return true; } } catch (er) { console.error('im vaga', er); }
  }
  return fire0.apply(this, arguments);
};

// ---------- o ano: o irmão sumido e as notícias de trabalho ----------
const mata0 = B.killNpc; // quem sumiu ainda vai voltar
B.killNpc = function (p) { if (p && p.alive && B.G && B.G.im && B.G.im.sm === p.id && p.age < 75) return; return mata0.apply(this, arguments); };
B.on('afterYear', G => {
  if (!G || G.dead || !G.me || G.me.age < 5) return; const s = st(G), p = s.sm && B.npc(s.sm);
  if (s.sm && !p) delete s.sm; else if (p && G.year - s.sy >= 12) { H.volta(p, 50); s.c.some = { f: G.year, i: p.id, v: 0 }; B.log(`${B.cap(seu(p))} voltou, com a mesma mochila, e perguntou o que tinha para jantar.`, 'good'); }
  const J = obj(s, 'jb'); let q = null;
  for (const x of B.npcs('irmao')) if (x.age >= 19 && x.job && J[x.id] !== x.job) { if (J[x.id] && x.age < 66 && !x.away && !/^Desempreg|^Aposent/.test(x.job)) q = x; J[x.id] = x.job; }
  if (q && !G.prison && !G.royal && G.year - (s.ny || 0) >= 6) { s.ny = G.year; const c = { p: q, j: q.job.charAt(0).toLowerCase() + q.job.slice(1) }; B.cor({ k: 'im_job', p: 2, fn: () => tx(B.freshPick('im_job', B.sys.irmaosNovas), G, c) }); }
}, 60);
// quem cumpre o tratado quando foi você quem faltou
B.on('death', G => { const t = G.im && G.im.t, d = t && T(t.k), p = d && B.npc(t.i); if (p && p.alive && !p.away && G.me.age >= 16) B.log(tx(d.z, G, { p }, t)); }, 60);

// ---------- a linha na ficha ----------
IM.linha = (G, p) => {
  const s = G && G.im, t = s && s.t, d = t && p && t.i === p.id && T(t.k); if (!s || !p) return null;
  if (s.sm === p.id) return { icon: '🪴', t: 'Sem notícias', s: `Faz ${anos(G.year - s.sy)} que ninguém sabe ${B.gp(p, 'dele', 'dela')}. A samambaia vai bem.` };
  return d ? { icon: '🤝', t: 'O tratado: ' + regra(d, t.w), s: `Em vigor desde ${t.y0}${t.w && !/%w/.test(d.n) ? `. A palavra é “${t.w}”` : ''}${t.q ? `. ${t.q > 1 ? t.q + ' tentativas' : 'Uma tentativa'} de dizer que prescreveu` : ''}` } : null;
};
const PE = B.sys.people, ficha0 = PE.actionsFor;
PE.actionsFor = function (p) { const L = ficha0.apply(this, arguments), i = IM.linha(B.G, p); if (!i || !Array.isArray(L)) return L; if (B.G.im.sm === p.id) return [i]; L.splice(L[0] && L[0].h ? 1 : 0, 0, i); return L; };
// com quem sumiu não dá para fofocar nem relembrar nada
const menu0 = B.menuItems; B.menuItems = function (onde, p) { return onde === 'person' && p && B.G && B.G.im && B.G.im.sm === p.id ? [] : menu0.apply(this, arguments); };

// "Relembrar a infância" (relations.js) lembra do que foi de vocês, e a partilha de lá volta anos depois
const LEMBRA = { sexta: 'o caso do dinheiro da sexta-feira', culpa: 'a janela da sala e quem foi que chutou', contou: 'o campeonato de ioiô', jaqueta: 'a mancha da jaqueta', beliche: 'a briga pela cama de cima', voto: 'a votação do canal da televisão' };
IM.lembra = p => { const s = B.G && B.G.im, t = s && s.t; return (t && t.i === p.id ? [`o dia em que assinaram o tratado (${regra(T(t.k), t.w)})`] : []).concat(Object.keys(LEMBRA).filter(k => s && s.c && s.c[k] && s.c[k].i === p.id).map(k => LEMBRA[k])); };
IM.partilha = (p, o, w) => { const G = B.G; if (p) st(G).c.partilha = { n: 1, y: G.year, y0: G.year, d: G.year + B.rand(9, 18), i: p.id, v: 0, o, w }; };
Object.assign(IM, { st, tx, DEF, TR, H, pronta });
})();
