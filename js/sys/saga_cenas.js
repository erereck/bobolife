/* BoboLife — Saga: as cenas (prefixo sz_). Carregar logo depois de saga.js. Textos grandes em saga_txt.js. */
'use strict';
(function () {
const B = window.B, SZ = B && B.sys && B.sys.saga;
if (!SZ || !SZ.cena) return;
const X = SZ.X, { st, tx, usou, usa, num, lista, minus } = SZ;
const P = x => B.price(x), R$ = x => B.fmt(x), S = (k, d) => B.stat(k, d);
const ge = G => G.gen || 1, noPais = (G, co) => (co || 'BR') === (G.country || 'BR');
const quem = k => ({ n: k.n, g: k.g, ge: k.ge });
// resultado: na tela sai curto; no diário entra com o assunto, porque lá a pergunta não aparece mais
const conta = (t, diario, c) => { if (diario) B.log(diario, c || ''); return { t, c: c || '', nolog: !!diario }; };
const escreve = (G, t) => { const s = st(G); s.x.push(t); s.x = s.x.slice(-4); };
const pend = (G, c) => st(G).p.find(p => p.k === c.k && p.y === c.y && p.n === c.n && !p.ok);
const vence = (G, f) => !st(G).ng && st(G).p.find(p => !p.ok && p.q != null && p.q <= G.year && f(p));
// atrasou três anos: passa na frente dos sorteios
const atraso = f => G => { const p = vence(G, f); return !!p && G.year - p.q >= 3; };
const de = s => ('de ' + s).replace(/^de o /, 'do ').replace(/^de a /, 'da ');
const fecha = (G, c, z) => { const p = pend(G, c); if (p) p.ok = G.year; if (z) escreve(G, z); };
const adia = (G, c) => { const p = pend(G, c); if (p) { p.q = null; p.vz = (p.vz || 0) + 1; } };
const denovo = (G, c) => { const p = pend(G, c); return p && p.vz && X.DN[c.k] ? ' ' + X.DN[c.k] : ''; };

// ======================================================================
// “VOCÊ É NETO DE QUEM?”
// ======================================================================
const candidatos = G => {
  const s = st(G), L = [];
  for (const k of s.c) if (noPais(G, k.co)) for (const x of k.f || []) { const gap = G.year - x[1]; if (X.F[x[0]].q && gap >= 12 && gap <= 115 && !usou(G, 'q:' + k.ge + x[0])) L.push({ k, x, d: ge(G) - k.ge }); }
  return L;
};
const GRAU = { 1: ['Filho', 'Filha'], 2: ['Neto', 'Neta'], 3: ['Bisneto', 'Bisneta'] };
const lembra = (G, k) => {
  const L = X.LEMBRA.map((z, i) => i).filter(i => { const z = X.LEMBRA[i]; return !usou(G, 'l:' + i) && (!z.se || z.se(k)); }), i = L.length ? (L.find(j => X.LEMBRA[j].se) != null && B.chance(0.75) ? B.pick(L.filter(j => X.LEMBRA[j].se)) : B.pick(L)) : 8;
  usa(G, 'l:' + i); const p = k.p || ['', 'm'], fem = p[1] === 'f' && k.g === 'f';
  return tx(X.LEMBRA[i].t, { q: quem(k), sv: k.s ? tx(X.SO[k.s[0]].sv, { q: quem(k) }, G) : '', j: k.j || '', P: p[0], um: fem ? 'Uma' : 'Um', outro: fem ? 'a outra' : 'o outro', k: num(k.k || 0) }, G);
};
const ctxQ = (G, c) => { const k = st(G).c.find(z => z.ge === c.ge); return { k, F: X.F[c.f], c: { q: quem(k), Y: c.y, e: c.e } }; };
const fora = (G, c) => (c.d === 1 && ((st(G).i || [])[0] || 0) >= 12 ? ' fora de casa' : ''); // pai ou mãe que o jogador conheceu
const noDiario = (G, c, r) => { const z = ctxQ(G, c); return tx(B.freshPick('sz_qd', ['Reconheceram o sobrenome: {aN} {f}, em {Y}. ', 'Ainda se lembram {dN}, que {f} em {Y}. ', '“{S}? Da família {dN}?” Ainda contam que {ele} {f}, em {Y}. ']), Object.assign({ f: tx(z.F.f, z.c, G) }, z.c), G) + r; };
const ruim = t => t === 'b' || t === 'e';
SZ.cena({
  id: 'sz_dequem', min: 20, max: 95, peso: G => (st(G).nq ? 1 : 3),
  se: G => { const s = st(G); return ge(G) > 1 && (s.nq || 0) < 2 && (s.yq == null || G.year - s.yq >= 9) && candidatos(G).length > 0; },
  setup: G => {
    const L = candidatos(G); if (!L.length) return null; const z = B.pickW(L, v => (v.d === 2 ? 4 : v.d === 1 ? 3 : 2)), s = st(G);
    usa(G, 'q:' + z.k.ge + z.x[0]); s.nq = (s.nq || 0) + 1; s.yq = G.year;
    return { ge: z.k.ge, f: z.x[0], y: z.x[1], e: z.x[2] || '', d: z.d };
  },
  icon: '🧬', title: (G, c) => (GRAU[c.d] ? GRAU[c.d][G.me.g === 'f' ? 1 : 0] : 'Parente') + ' de quem?',
  text: (G, c) => { const z = ctxQ(G, c); return tx(z.F.c, z.c, G) + '\n' + tx(z.F.q, z.c, G); },
  choices: [
    { t: (G, c) => { const F = X.F[c.f]; return tx(F.b || (ruim(F.t) ? 'Pedir desculpa pela família' : 'Dizer que é da família'), ctxQ(G, c).c, G); }, fx: (G, c) => { const z = ctxQ(G, c), r = tx(z.F.r, z.c, G); S('hap', ruim(z.F.t) ? 3 : 6); S('karma', ruim(z.F.t) ? 3 : 1); return conta(r, noDiario(G, c, r), ruim(z.F.t) ? '' : 'good'); } },
    { t: (G, c) => tx('Acertar a conta', {}, G), sub: '', cond: (G, c) => !!X.F[c.f].pg && B.cash() >= P(300), fx: (G, c) => { const z = ctxQ(G, c), r = tx(z.F.pg, z.c, G); if (c.f !== 'culpou') B.money(-P(300)); S('karma', 5); S('hap', 3); escreve(G, tx(`Acertou em ${G.year} uma conta {dN} de {Y}`, z.c, G)); return conta(r, noDiario(G, c, r), 'good'); } },
    { t: (G, c) => tx('Perguntar como {ele} era' + fora(G, c), ctxQ(G, c).c, G), fx: (G, c) => { const z = ctxQ(G, c), r = lembra(G, z.k); S('hap', 5); return conta(r, noDiario(G, c, 'Você perguntou como ' + (z.k.g === 'f' ? 'ela' : 'ele') + ' era' + fora(G, c) + '. ' + r)); } },
    { t: 'Dizer que o sobrenome é comum', fx: (G, c) => { const z = ctxQ(G, c), r = tx(B.freshPick('sz_comum', X.COMUM), z.c, G); S('hap', 1); return conta(r, noDiario(G, c, r)); } }
  ]
});

// ======================================================================
// A FAMA PEDE ALGUMA COISA: uma cena por fama, uma vez por família
// ======================================================================
const fama = (t, d) => SZ.cena(Object.assign({
  min: 22, max: 88, peso: 1.6,
  se: G => { const F = SZ.fama(G)[0]; return ge(G) > 1 && !!F && F.t === t && F.n >= 1.2 && F.L.some(x => x[3].ge !== ge(G) && noPais(G, x[3].co)) && !usou(G, 'fama:' + t) && !(st(G).yf >= G.year - 12); }
}, d, { setup: G => { const c = d.setup ? d.setup(G) : {}; if (!c) return null; usa(G, 'fama:' + t); st(G).yf = G.year; return c; } }));
fama('h', {
  id: 'sz_fh', icon: '✉️', title: 'Guarda para mim', setup: () => ({ v: P(1800), f: P(50) }),
  text: (G, c) => tx(`Um conhecido pôs um envelope na sua mão. “São ${R$(c.v)}. Vou passar uns meses fora. No banco eu não confio, mas {S} é {S}. Minha avó já dizia.” O envelope não estava fechado.`, {}, G),
  choices: [
    { t: 'Contar na frente dele', fx: (G, c) => { S('karma', 2); S('hap', 2); return conta(`Tinha ${R$(c.v - c.f)}. Ele jurava que eram ${R$(c.v)}. Se você não tivesse contado, a fama da família acabava ali.`, `Deixaram dinheiro com você para guardar, por causa do sobrenome. Você contou na hora: faltavam ${R$(c.f)}. Por pouco a fama da família não acabou ali.`); } },
    { t: 'Guardar sem contar', fx: () => { S('hap', 3); S('karma', 2); return conta('Ele voltou em março e também não contou. Os dois sabiam que alguém devia ter contado.', 'Deixaram dinheiro com você para guardar, por causa do sobrenome. Ninguém contou, nem na ida nem na volta.', 'good'); } },
    { t: 'Usar um pouco e repor depois', fx: (G, c) => { S('karma', -6); if (B.chance(0.5)) return conta('Você repôs na véspera, com notas mais novas. Ele estranhou as notas. Não disse nada.', 'Você usou um dinheiro que era só para guardar e repôs na véspera. As notas voltaram mais novas do que foram.'); B.money(-Math.round(c.v * 0.3)); S('hap', -5); return conta('Ele voltou numa quarta, antes da hora. Você contou a verdade e pagou a diferença ali mesmo. A avó dele teria mudado de opinião.', 'O dono do dinheiro voltou antes da hora, e faltava. Você pagou a diferença com o seu sobrenome olhando.', 'bad'); } }
  ]
});
fama('g', {
  id: 'sz_fg', icon: '🚪', title: 'Três na porta', setup: () => ({ v: P(60) }),
  text: G => tx('Todo mundo sabe que na casa dos {S} ninguém sai de mão vazia. Hoje tinha três pessoas na sua porta: uma rifa, um abaixo-assinado e uma menina com uma xícara, querendo açúcar.', {}, G),
  choices: [
    { t: 'Atender todo mundo', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); S('hap', 5); S('karma', 3); return conta('Você comprou a rifa, assinou e encheu a xícara. No sábado saiu o resultado: você ganhou a rifa. Era um saco de açúcar.', 'Você comprou a rifa, assinou o papel e deu açúcar para a menina, tudo na mesma manhã. Depois ganhou a rifa: um saco de açúcar.', 'good'); } },
    { t: 'Só o açúcar', fx: () => { S('hap', 4); S('karma', 2); return conta('A menina voltou em uma hora com bolo. Os outros dois viram tudo da calçada.', 'Você deu açúcar para uma menina e ela voltou com bolo. O moço da rifa viu tudo da calçada.', 'good'); } },
    { t: 'Fingir que não tem ninguém', fx: () => { S('hap', -3); S('karma', -2); return conta('Você ficou atrás da cortina. A menina deixou a xícara no degrau, para quando desse.', 'Você fingiu que não tinha ninguém em casa. A menina do açúcar deixou a xícara no degrau, para quando desse.'); } }
  ]
});
fama('b', {
  id: 'sz_fb', icon: '📞', title: 'Um favor de família',
  text: G => tx('A vizinha bateu na sua porta com uma pasta. “A operadora me cobra há oito meses por um telefone que eu não tenho. Eu sou educada, não adianta. Disseram que os {S} brigam bem.”', {}, G),
  choices: [
    { t: 'Ligar agora mesmo', fx: G => { S('hap', 6); S('karma', 2); return conta('Três horas, cinco atendentes e uma música de espera que você agora sabe cantar. Cancelaram, devolveram e pediram desculpa. Ao sobrenome.', tx('A vizinha pediu para você brigar com a operadora, porque {S} briga bem. Três horas e cinco atendentes depois, devolveram tudo.', {}, G), 'good'); } },
    { t: 'Ensinar a brigar', fx: () => { S('int', 1); S('hap', 4); return conta('Você escreveu três frases num papel. A terceira era só silêncio. Ela ligou, leu e ganhou. O papel está rodando a rua.', 'Você ensinou a vizinha a brigar por telefone, com três frases num papel. O papel está rodando a rua.', 'good'); } },
    { t: 'Dizer que a família parou', fx: () => { S('hap', -1); return conta('Ela ficou decepcionada e discutiu com você por causa da recusa. Discutiu bem. Saiu dali e ligou para a operadora.', 'A vizinha pediu uma briga emprestada e você disse que a família tinha parado. Ela discutiu tão bem com você que resolveu sozinha.'); } }
  ]
});
fama('e', {
  id: 'sz_fe', icon: '🧾', title: 'Tradição da casa', setup: G => { const L = SZ.fama(G)[0].L.filter(x => x[3].ge !== ge(G)).slice(0, 2); return { L: L.map(x => { const q = { q: quem(x[3]), Y: x[1] }; return tx('{Y}: {aN} ', q, G) + tx(X.F[x[0]].f, q, G); }), v: P(400) }; },
  text: G => tx('No caixa, a moça pôs a sua nota contra a luz, riscou com a caneta e chamou o gerente. O gerente leu o sobrenome e chamou o dono. “É tradição da casa”, disse o dono.', {}, G),
  choices: [
    { t: 'Perguntar o que a família fez', fx: (G, c) => { S('hap', 3); return conta(`Ele tinha uma lista. ${c.L.map(B.cap).join('. ')}. Embaixo, uma linha em branco, com o seu nome a lápis.`, 'O dono do mercado tem uma lista do que a sua família aprontou. Embaixo, uma linha em branco com o seu nome, a lápis.'); } },
    { t: (G, c) => `Pagar o mês inteiro adiantado (${R$(c.v)})`, cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); S('hap', 4); S('karma', 3); return conta('Ninguém com esse sobrenome tinha feito isso naquele balcão. O dono emoldurou o recibo. A moça ainda olhou a nota contra a luz.', 'Você pagou o mês adiantado no mercado que desconfia da sua família. O dono emoldurou o recibo.', 'good'); } },
    { t: 'Pagar em moeda, contando alto', fx: () => { S('hap', 4); return conta('Foram 212 moedas. Na 140 alguém espirrou, e você recomeçou. Desde então, aceitam a sua palavra.', 'O mercado desconfiou da sua nota, e você pagou com 212 moedas, contando alto. Desde então, aceitam a sua palavra.', 'good'); } }
  ]
});
fama('z', {
  id: 'sz_fz', icon: '🎟️', title: 'Nada contra você', setup: () => ({ v: P(30) }),
  text: G => tx('Na padaria, o bolão estava aberto para todo mundo, menos para você. “Nada pessoal. É o sobrenome. Com {S} dentro, a gente nunca passou de dois acertos.”', {}, G),
  choices: [
    { t: 'Pagar a cota e torcer de longe', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); if (B.chance(0.35)) { B.money(P(420)); S('hap', 8); return conta('Deu cinco acertos. A sua parte veio num envelope, por baixo da porta, sem ninguém encostar na maçaneta.', 'O bolão da padaria acertou cinco com você pagando a cota de longe. A sua parte veio por baixo da porta.', 'good'); } S('hap', -1); return conta('Dois acertos. Ninguém falou nada. Falaram baixo.', 'Você entrou no bolão da padaria, de longe. Dois acertos. Ninguém falou nada, só baixo.'); } },
    { t: 'Jogar contra o bolão', fx: () => { S('hap', 4); return conta('Você marcou só os números que eles não marcaram. Eles erraram tudo e você também. Empate. Para a família, é o melhor resultado em anos.', 'Não deixaram você entrar no bolão, então você jogou contra ele. Todo mundo errou tudo. Contou como empate.'); } },
    { t: 'Contar as vezes em que deu certo', fx: () => { S('hap', 3); return conta('Você pensou, pensou e contou do dia em que nasceu. A mesa achou aceitável. Continuaram sem aceitar a cota.', 'Pediram uma prova de que a sua família tem sorte. Você contou do dia em que nasceu. Acharam aceitável.'); } }
  ]
});

// ======================================================================
// A FRASE
// ======================================================================
const crianca = G => { const k = G.npcs.filter(p => p.alive && !p.away && (p.bond ?? 50) >= 20 && p.age >= 4 && p.age <= 13); return B.pick(k.filter(p => p.rel === 'filho')) || B.pick(k.filter(p => p.rel === 'neto')) || null; };
const nasceFrase = (G, c, i) => { const s = st(G); s.f = { i, l: 0, s: c.s, n: G.me.first, g: G.me.g, ge: ge(G), y: G.year }; B.bond(c.x, 4); S('hap', 4); const F = X.FR[i].c[0], X1 = B.first(c.x); B.memory(`Disse para ${X1}: “${F}”`, '💬', c.x.id); const r = tx(B.freshPick('sz_frr', c.x.age < 7 ? X.FRR.slice(0, 3) : X.FRR), { X: X1 }, G); return conta(r, `Você disse para ${X1}: “${F}” ${r}`, 'good'); };
SZ.cena({
  id: 'sz_frase', min: 22, max: 80, peso: 5, se: G => !st(G).f && !!crianca(G) && (!B.frescor || !B.frescor.fio || !!B.frescor.fio('frase')), pri: G => G.me.age >= 38 && !st(G).f,
  setup: G => { const x = crianca(G); if (!x) return null; const L = X.FR.map((_, i) => i).filter(i => !X.FR[i].m), a = []; while (a.length < 3) { const i = B.fresco ? B.fresco('sz_fr', L.filter(j => !a.includes(j))) : B.pick(L.filter(j => !a.includes(j))); a.push(i); } return { x, a, s: B.freshPick('sz_frs', [0, 1, 2]) }; },
  icon: '💬', title: 'Saiu sem pensar', text: (G, c) => tx(X.FRS[c.s][0], { X: B.first(c.x) }, G),
  choices: [0, 1, 2].map(n => ({ t: (G, c) => `“${X.FR[c.a[n]].c[0]}”`, fx: (G, c) => nasceFrase(G, c, c.a[n]) })).concat([{ t: '“Hum.”', sub: 'com as mãos na cintura', fx: (G, c) => nasceFrase(G, c, X.FR.length - 1) }])
});
SZ.cena({
  id: 'sz_frase2', min: 22, max: 90, peso: G => (ge(G) > 3 ? 1 : 2.5), se: G => { const f = st(G).f; return !!f && f.ge < ge(G) && !usou(G, 'fr:' + ge(G)) && !!crianca(G); },
  setup: G => { const x = crianca(G); if (!x) return null; usa(G, 'fr:' + ge(G)); return { x }; },
  icon: '💬', title: 'O que isso quer dizer?',
  text: (G, c) => { const f = st(G).f; return tx(`${X.FRO[f.s || 0][(ge(G) + 1) % 3]} Você abriu a boca e saiu a frase da família: “{F}”${f.l ? ' Parecia que faltava um pedaço.' : ''}\n“O que isso quer dizer?”, perguntou {X}.`, { F: SZ.frase(G), X: B.first(c.x) }, G).trim(); },
  choices: [
    { t: G => `Contar de onde veio`, fx: (G, c) => { const f = st(G).f; f.k = 1; B.bond(c.x, 6); S('hap', 4); const r = tx(`foi {aN}, em {Y}, por causa de ${X.FRS[f.s][1]}. {X} pediu para ouvir de novo antes de dormir.`, { q: f, Y: f.y, X: B.first(c.x) }, G); return conta('Você contou: ' + r, `Você contou de onde veio a frase da família, “${SZ.frase(G, 1)}”: ${r}`, 'good'); } },
    { t: 'Dizer que sempre foi assim', fx: (G, c) => { B.bond(c.x, 2); S('hap', 2); const z = X.FR0[(ge(G) + 1) % 3]; return conta(tx(z[0], { X: B.first(c.x) }, G), tx(z[1], { X: B.first(c.x), F: SZ.frase(G, ge(G) % 3 !== 2) }, G)); } },
    { t: 'Inventar um significado', fx: (G, c) => { B.bond(c.x, 3); S('hap', 5); const z = X.FR2[(ge(G) + 1) % 3], x = { X: B.first(c.x), i: B.freshPick('sz_fri', X.FRI), F: SZ.frase(G, 1) }; return conta(tx(z[0], x, G), tx(z[1], x, G)); } }
  ]
});

// ======================================================================
// A GAVETA: coisa dos outros, gratidão, dinheiro emprestado, livro
// ======================================================================
const daqui = p => p.k !== 'so' && p.k !== 'carta' && !!X.PE[p.k];
const valeP = G => p => daqui(p) && noPais(G, p.co);
const paga = (G, p) => { const r = p.v / Math.max(1, G.cpi || 1); return r < 4 ? 'uma bala, das pequenas' : r < 12 ? 'um cafezinho' : r < 35 ? 'um pastel com caldo de cana' : r < 110 ? 'um almoço com sobremesa' : 'uma compra de mercado'; };
const cP = (G, c) => { const p = st(G).p.find(z => z.k === c.k && z.y === c.y && z.n === c.n) || c; return Object.assign(SZ.ctxP(p, G), { oq: p.v ? paga(G, p) : '' }); };
SZ.cena({
  id: 'sz_gaveta', min: 20, max: 100, peso: 4, se: G => !!vence(G, valeP(G)), pri: G => atraso(valeP(G))(G),
  setup: G => { const p = vence(G, valeP(G)); return p ? { k: p.k, y: p.y, n: p.n, ic: X.PE[p.k].ic } : null; },
  icon: '🗄️', title: (G, c) => tx(X.PE[c.k].tt, cP(G, c), G), text: (G, c) => tx(X.PE[c.k].t, cP(G, c), G) + denovo(G, c),
  choices: [0, 1, 2].map(i => ({
    t: (G, c) => { const o = X.PE[c.k].c[i]; return tx(o[0], cP(G, c), G) + (o[3] ? ` (${R$(P(o[3]))})` : ''); },
    cond: (G, c) => { const o = X.PE[c.k].c[i]; return !o[3] || B.cash() >= P(o[3]); },
    fx: (G, c) => {
      const D = X.PE[c.k], o = D.c[i], x = cP(G, c), p = pend(G, c), r = tx(o[1], x, G), ant = (p && p.n) || c.n;
      if (o[3]) B.money(-P(o[3]));
      if (c.k === 'amigo' && p && i < 2) B.money(p.v);
      if (c.k === 'consorcio') { if (i === 0) B.addItem({ kind: 'item', name: `Carro zero de ${c.y}`, icon: '🚗', value: P(6000), price: P(6000) }); if (i === 1) B.money(P(1500)); }
      if (o[2]) { fecha(G, c, tx(o[2], x, G)); S('hap', 6); S('karma', 3); if (c.k === 'aposta' && i === 1) { st(G).o = st(G).o.filter(z => z[0] !== 'aposta'); st(G).o.push(['aposta', G.year, { b: x.b2 }]); } } else { adia(G, c); S('hap', 1); }
      return conta(r, assunto(c.k, x, G) + r, o[2] ? 'good' : '');
    }
  }))
});
// o assunto, em poucas palavras, para o diário
const assunto = (k, x, G) => tx({ gas: 'Um favor de {Y} voltou na sua porta: a vizinha tinha emprestado o fogão para {aN}, e agora faltou gás na família dela. ', luz: 'O vizinho que emprestou a sala para {aN}, em {Y}, ficou sem luz bem no último capítulo. ', troco: 'Você encontrou o neto do Seu Benedito, que ajudou {aN} no ônibus em {Y}. Estava sem passagem. ', sofa: 'Vieram cobrar, à uma da manhã, uma noite de sofá que {aN} devia desde {Y}. ', caderno: 'O mercadinho que vendeu fiado para {aN}, em {Y}, vai fechar. ', boia: 'Voltou, furada, a boia de unicórnio que deu carona para {aN} em {Y}. ', foto: 'Você achou a família do homem de bigode, o da carteira que {aN} não devolveu. ', prato: 'Apareceu no armário o prato que {aN} devia à vizinha desde {Y}. ', amigo: 'A família de {w} veio devolver o que {aN} emprestou em {Y}. ', consorcio: 'O consórcio {dN}, de {Y}, foi contemplado. ', oculos: 'A ótica ainda tinha os óculos que {aN} encomendou em {Y}. ', aposta: 'Você abriu um envelope {dN}, de {Y}, com uma aposta: “{fu} não dura.” ', livro: 'Você levou de volta à biblioteca o livro que {aN} pegou em {Y}. ' }[k] || '', x, G);

// ======================================================================
// O SONHO QUE FICOU
// ======================================================================
const eSo = p => p.k === 'so' && !!X.SO[p.id];
const cS = (G, c) => { const p = st(G).p.find(z => z.k === 'so' && z.y === c.y && z.n === c.n) || c; return Object.assign(SZ.ctxP(p, G), { mil: (G.year + 38000 + SZ.cod(c.n) % 9000).toLocaleString('pt-BR').replace(/\./g, '.'), falta: (n => n === 1 ? 'a última velinha' : `as ${n} que faltaram`)(Math.max(1, 100 - (p.a || 80))) }); };
SZ.cena({
  id: 'sz_sonho', min: 20, max: 100, peso: 3, se: G => !!vence(G, eSo), pri: G => atraso(eSo)(G),
  setup: G => { const p = vence(G, eSo); return p ? { k: 'so', id: p.id, y: p.y, n: p.n } : null; },
  icon: '🌠', title: 'O que ficou na gaveta',
  text: (G, c) => { const D = X.SO[c.id], x = cS(G, c); return tx(`Você foi procurar uma pilha e ${st(G).ng ? 'achou, no fundo da gaveta,' : 'deu de novo, no fundo da gaveta, com'} ${D.o}. {CQ} queria ${D.sv}. ${['Nunca tinha contado.', 'Contava rindo, para ninguém levar a sério.', 'Um dia parou de falar no assunto.'][SZ.cod(c.n + c.y) % 3]}`, x, G) + denovo(G, c); },
  choices: [
    { t: (G, c) => { const D = X.SO[c.id]; return tx(D.fz, cS(G, c), G) + (D.$ ? ` (${R$(P(D.$))})` : ''); }, cond: (G, c) => !X.SO[c.id].$ || B.cash() >= P(X.SO[c.id].$), fx: (G, c) => { const D = X.SO[c.id], x = cS(G, c), r = tx(D.r, x, G); if (D.$) B.money(-P(D.$)); fecha(G, c, tx(D.z, x, G)); S('hap', 9); B.memory(tx(D.z, x, G), '🌠'); return conta(r, tx(`{CQ} queria ${D.sv} e não deu tempo. `, x, G) + r, 'good'); } },
    { t: 'Guardar onde estava', fx: (G, c) => { const x = cS(G, c); adia(G, c); S('hap', 1); return conta('Você pôs de volta, embaixo das pilhas. Alguém mais novo também vai procurar uma pilha um dia.', tx(`A gaveta ainda guarda ${X.SO[c.id].o}, do tempo em que {Q} queria ${X.SO[c.id].sv}. Você tirou, olhou e pôs no mesmo lugar.`, x, G)); } },
    { t: 'Deixar o sonho com quem sonhou', fx: (G, c) => { const x = cS(G, c); fecha(G, c, tx('Deixou {aN} ficar com o próprio sonho', x, G)); S('hap', 3); return conta(tx('Foi tudo para uma caixa escrita DOAÇÃO, com carinho. A caixa está no corredor há um ano.', x, G), tx(`{CQ} queria ${X.SO[c.id].sv}. Você não quer, e tudo bem: o que sobrou do sonho foi para uma caixa de doação. A caixa está no corredor há um ano.`, x, G)); } }
  ]
});

// ======================================================================
// A CARTA: o irmão ou a irmã com quem o antepassado não falava
// ======================================================================
const tioDe = (G, p) => G.npcs.find(n => n.id === p.wi && n.alive && !n.away);
const eCarta = G => p => p.k === 'carta' && !!tioDe(G, p);
const cC = (G, c) => { const p = st(G).p.find(z => z.k === 'carta' && z.wi === c.wi) || c, R = X.RX[p.m] || X.RX.escada; return { R, p, x: Object.assign(SZ.ctxP(p, G), { W: B.cap(c.r) }) }; };
SZ.cena({
  id: 'sz_carta', min: 20, max: 100, peso: 5, se: G => !!vence(G, eCarta(G)), pri: G => atraso(eCarta(G))(G),
  setup: G => { const p = vence(G, eCarta(G)), t = p && tioDe(G, p); if (!t) return null; return { k: 'carta', y: p.y, n: p.n, wi: p.wi, t, r: `${B.gp(t, 'o seu', 'a sua')} ${B.relName(t).toLowerCase()} ${B.first(t)}` }; },
  icon: '✉️', title: 'O envelope fechado',
  text: (G, c) => { const z = cC(G, c); return tx(`O envelope fechado continua na gaveta: “{w}”, com a letra {dN}. ${B.cap(c.r)} ${noPais(G, z.p.co) ? 'mora a vinte minutos daqui' : `continua ${B.sys.travel.noP(z.p.co)}, e você vai passar uma semana lá`}. Faz ${B.anos(Math.max(1, G.year - c.y))} que ninguém da família ${noPais(G, z.p.co) ? 'faz esses vinte minutos' : 'bate naquela porta'}. O motivo, pelo que se conta, foi ${z.p.ob ? minus(z.p.ob) : z.R.n}.`, z.x, G) + denovo(G, c); },
  choices: [
    { t: 'Levar em mãos', fx: (G, c) => { const z = cC(G, c), g = B.gp(c.t, 'ele', 'ela'); B.bond(c.t, 45); S('hap', 8); S('karma', 4); fecha(G, c, tx(`Entregou a carta {dN} para ${B.first(c.t)}, ${G.year - c.y} anos depois da briga`, z.x, G)); SZ.depois(G, 2, tx(z.R.v, z.x, G), 'good', c.t.id); return conta(tx(`${B.cap(g)} abriu em pé, na porta. Era uma linha só: ${z.R.c} ${B.cap(g)} leu, dobrou e perguntou: “Era isso?” Depois mandou você entrar.`, z.x, G), tx(`Você entregou para ${c.r} a carta que {aN} nunca mandou. Era uma linha só: ${z.R.c} ${B.cap(g)} leu em pé, dobrou e mandou você entrar.`, z.x, G), 'good'); } },
    { t: 'Abrir antes de levar', fx: (G, c) => { const z = cC(G, c); B.bond(c.t, 28); S('hap', 5); fecha(G, c, tx(`Entregou a carta {dN} para ${B.first(c.t)}, com cola nova no envelope`, z.x, G)); SZ.depois(G, 3, tx(z.R.v, z.x, G), 'good', c.t.id); return conta(tx(`Era uma linha só: ${z.R.c} Você fechou com cola e levou. ${B.first(c.t)} reparou na cola e não falou nada. Ler carta dos outros é de família.`, z.x, G), tx(`Você abriu a carta que {aN} nunca mandou, leu (${z.R.c}), colou de volta e entregou. ${B.first(c.t)} reparou na cola.`, z.x, G), 'good'); } },
    { t: 'Guardar de volta', fx: (G, c) => { const z = cC(G, c); adia(G, c); S('hap', -2); return conta('O envelope voltou para a gaveta, por cima das pilhas. Agora são duas pessoas que não entregaram.', tx(`Você segurou o envelope para ${c.r} por um tempo e pôs de volta na gaveta. Agora são duas pessoas que não entregaram.`, z.x, G)); } }
  ]
});

// ======================================================================
// DA 3ª GERAÇÃO EM DIANTE: os dois lados da família
// ======================================================================
const ramo = G => {
  const s = st(G), v = s.p.find(p => p.k === 'carta' && !p.ok && ge(G) - p.ge >= 2);
  if (v) return { q: { n: v.n, g: v.g, ge: v.ge }, w: v.w, wg: v.wg, y: v.y, m: v.m };
  const k = s.c.find(z => ge(G) - z.ge >= 2 && z.k > 1) || s.c.find(z => ge(G) - z.ge >= 2); if (!k) return null;
  return { q: quem(k), w: '', wg: 'm', y: k.d + 2, m: SZ.pega(['escada', 'travessa', 'foto', 'tv'], k.n + k.b + 'rm') };
};
const primo = G => { const L = G.npcs.filter(p => p.alive && !p.away && ['primo', 'tio'].includes(p.rel) && p.age >= 18 && p.age <= 88).sort((a, b) => (a.rel === 'primo' ? 0 : 1) - (b.rel === 'primo' ? 0 : 1) || a.bond - b.bond); return L[0] || null; };
const devolveReceita = G => {
  const s = st(G), r = s.r, CZ = B.sys.cozinha; if (!r || r.ok || !CZ || !CZ.st) return '';
  const cz = CZ.st(G), novo = { id: 'cz' + B.uid().slice(0, 6), d: r.d, o: null, ok: 'ant', og: r.og, on: r.on, k: r.k || 'BR', y0: r.y0, m: r.y, p: 35, lw: 0, gen: Math.max(1, ge(G) - r.ge) };
  if (cz.rec.length >= 3) cz.rec.sort((a, b) => (b.p || 0) - (a.p || 0)).splice(2); cz.rec.push(novo); cz.lost = cz.lost.filter(x => x.n !== r.n); r.ok = G.year;
  return r.t;
};
SZ.cena({
  id: 'sz_ramos', min: 24, max: 90, peso: 3, se: G => { const s = st(G); return ge(G) >= 3 && !(s.rm && (s.rm.ok || s.rm.ge === ge(G))) && G.year - s.i[1] >= 5 && !!ramo(G) && noPais(G, s.c[0].co); }, pri: G => G.year - st(G).i[1] >= 16,
  setup: G => { const r = ramo(G); if (!r) return null; st(G).rm = { ge: ge(G) }; let p = primo(G), novo = 0; if (!p) { p = B.person({ rel: 'primo', country: (G.flags && G.flags.tr_born) || G.country, age: B.clamp(G.me.age + B.rand(-6, 6), 20, 80), last: SZ.sobren(G), bond: 30 }); novo = 1; } return Object.assign({ p, novo }, r); },
  icon: '🍽️', title: 'Os de cá e os de lá',
  text: (G, c) => { const R = X.RX[c.m]; return tx(`Os {S} são dois: os de cá e os de lá. Não se falam direito desde {Y}, ${c.w ? 'do tempo {dN}' : 'pouco depois de {aN} morrer'}, por causa ${de(R.n)}. Os de cá contam que ${R.a}. Os de lá contam que ${R.b}.\n${B.first(c.p)}, do lado de lá, ligou: “Domingo, num restaurante na metade do caminho. Cada um paga o seu.”`, { q: c.q, Y: c.y }, G); },
  choices: [['Ir e contar a versão de cá', 'Cada lado contou a sua. Nas duas histórias tinha uma parte em que o outro tinha razão. Os dois lados pularam essa parte.'], ['Ir e dar razão aos de lá', 'A mesa ficou quieta. Depois {P} disse: “Para falar a verdade, a gente nunca teve certeza.”']].map(o => ({
    t: o[0], fx: (G, c) => {
      const s = st(G); if (c.novo && !G.npcs.includes(c.p)) G.npcs.push(c.p); s.rm = { ge: ge(G), ok: G.year }; for (const p of s.p) if (p.k === 'carta' && ge(G) - p.ge >= 2) p.ok = G.year;
      for (const p of G.npcs) if (p.alive && ['primo', 'tio'].includes(p.rel)) B.bond(p, 12); B.bond(c.p, 20); S('hap', 9); S('karma', 3);
      const rc = devolveReceita(G), f = s.f && s.f.l > 0;
      if (f) { const x = X.FR[s.f.i].c[0], era = SZ.frase(G); s.f.l = 0; s.f.k = 1; SZ.depois(G, 1, `Na despedida, ${B.first(c.p)} falou inteira a frase da família: “${x}” Do lado de cá já era só “${era}” O pedaço que faltava tinha ficado com os de lá.`, 'good'); }
      B.memory('Os dois lados da família almoçaram juntos', '🍽️', c.p.id); escreve(G, tx(`Sentou os dois lados da família na mesma mesa, ${G.year - c.y} anos depois do caso ${de(X.RX[c.m].n)}`, {}, G));
      const r = tx(o[1], { P: B.first(c.p) }, G) + (rc ? ` Na hora da sobremesa, tiraram um pote da sacola: era ${rc}. Do lado de cá, a receita tinha se perdido em ${s.r.y}. Lá, nunca pararam de fazer.` : ' Na saída, trocaram potes. Alguém vai ter que devolver.');
      return conta(r, `Os dois lados da família almoçaram juntos pela primeira vez desde ${c.y}. ${r}`, 'good');
    }
  })).concat([{ t: 'Não ir', fx: (G, c) => { S('hap', -3); B.bond(c.p, -6); return conta('Foram doze pessoas e uma cadeira vazia, com o seu nome num guardanapo. Mandaram a foto.', `Os dois lados da família marcaram um almoço, e você não foi. Mandaram a foto de uma cadeira vazia com o seu nome num guardanapo.`); } }])
});

// ---------- a casa ----------
const vCasa = (G, h) => Math.round(P(h.v) / 1000) * 1000;
SZ.cena({
  id: 'sz_casa', min: 24, max: 88, peso: 3, se: G => { const s = st(G), h = s.h; return !!h && !h.ok && !h.bt && (h.v2 || 0) < 2 && ge(G) >= 3 && ge(G) - h.ge >= 2 && !usou(G, 'casa:' + ge(G)) && noPais(G, h.co) && G.year - s.i[1] >= 3; }, pri: G => G.year - st(G).i[1] >= 20,
  setup: G => { const h = st(G).h; if (!h) return null; usa(G, 'casa:' + ge(G)); h.v2 = (h.v2 || 0) + 1; return { v: vCasa(G, h), b: P(180), n: h.v2 }; },
  icon: '🔑', title: (G, c) => (c.n > 1 ? 'À venda, de novo' : 'Aceita reforma'),
  text: (G, c) => { const h = st(G).h, o = h.ap ? 'O apartamento' : 'A casa'; if (c.n > 1) return tx(`${o} {dN} voltou ao mercado. Agora o anúncio diz “${h.ap ? 'reformado' : 'reformada'}, ambientes integrados”. Você foi ver. Derrubaram a parede da sala, mas não o batente da cozinha: o corretor disse que ninguém tem coragem. Tem marca de altura de duas famílias.`, { q: h }, G); return tx(`${o} ${h.al ? 'onde {aN} morava' : '{dN}'} está à venda. No anúncio, só “aceita reforma”. Você marcou visita. No batente da cozinha, embaixo de quatro camadas de tinta, dá para sentir com o dedo as marcas de altura. A chave da família continua sem abrir nada.`, { q: h }, G); },
  choices: [
    { t: (G, c) => `Comprar (${R$(c.v)})`, cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { const h = st(G).h; B.money(-c.v); B.addItem({ kind: 'casa', name: h.ap ? 'Apartamento da família' : 'Casa da família', icon: h.ap ? '🏢' : '🏡', value: c.v, price: c.v, cond: 45, cat: h.ap ? 'apto' : 'casa', addr: h.ci || G.city, fam: true }); h.ok = G.year; S('hap', 14); B.memory(h.ap ? 'O apartamento voltou para a família' : 'A casa voltou para a família', '🔑'); escreve(G, tx(`Comprou de volta ${h.ap ? 'o apartamento' : 'a casa'} {dN}`, { q: h }, G)); const r = 'A chave velha não servia. Você trocou a porta e deixou a fechadura antiga no meio dela, para a chave ter o que abrir.'; return conta(r, tx(`Você comprou de volta ${h.ap ? 'o apartamento' : 'a casa'} {dN}. ${r}`, { q: h }, G), 'good'); } },
    { t: (G, c) => `Comprar só o batente (${R$(c.b)})`, cond: (G, c) => B.cash() >= c.b, fx: (G, c) => { const h = st(G).h; B.money(-c.b); B.addItem({ kind: 'item', name: 'Batente da cozinha', icon: '🚪', value: c.b, price: c.b }); h.bt = G.year; S('hap', 8); escreve(G, tx('Trouxe para casa o batente da cozinha {dN}', { q: h }, G)); const r = 'O dono achou esquisito e embrulhou em jornal. Raspando a tinta, a marca mais baixa tem um nome e um ano. Está encostado na sua sala, e ' + (B.kids().some(k => k.age < 18 && !k.away) ? 'as crianças medem ali.' : 'toda visita para e se mede.'); return conta(r, tx(`Você comprou só o batente da cozinha onde a família media as crianças, no tempo {dN}. ${r}`, { q: h }, G), 'good'); } },
    { t: 'Só dar uma volta e ir embora', fx: (G, c) => { const h = st(G).h; S('hap', 3); const r = c.n > 1 ? 'O corretor perguntou se você já conhecia o imóvel. Você disse que mais ou menos.' : 'Na saída tinha roupa de outra gente no varal. Era roupa de criança.'; return conta(r, tx(`Você visitou, só para olhar, ${h.ap ? 'o apartamento' : 'a casa'} onde {aN} morava. ${r}`, { q: h }, G)); } }
  ]
});

// ======================================================================
// NA 5ª GERAÇÃO: O 318
// ======================================================================
const duas = (G, k, s) => {
  const cr = B.avatar({ id: 'szf', first: k.n, g: k.g, age: s.on.a, av: k.av || G.me.av, alive: true, hap: 80, hea: 95 });
  return `<div class="sz-2"><figure><div>${cr}</div><figcaption>${B.esc(k.n)}<small>${s.on.y}, ${B.anos(s.on.a)}</small></figcaption></figure><figure><div>${B.avatar(G.me)}</div><figcaption>${B.esc(G.me.first)}<small>${G.year}, ${B.anos(G.me.age)}</small></figcaption></figure></div>`;
};
const naLinha = (G, k) => { const s = st(G); if (!s.on) s.on = { a: 9, y: k.b + 9, i: SZ.cod(k.n + k.b) % X.ON.length }; return s.on; };
SZ.cena({
  id: 'sz_fundador', min: 24, max: 100, peso: 8, se: G => { const s = st(G); return ge(G) >= 5 && !s.z && !!SZ.fundador(G) && G.year - s.i[1] >= 4; }, pri: G => G.year - st(G).i[1] >= 7,
  setup: G => { const k = SZ.fundador(G); if (!k) return null; const on = naLinha(G, k); return { ge: k.ge, a: on.a, y: on.y }; },
  icon: '🚌', title: 'O 318',
  text: (G, c) => { const k = SZ.fundador(G); return tx(`Você entrou no primeiro ônibus que parou. Era o 318, que não existe há muito tempo. O cobrador aceitou a sua moeda, uma de ${c.y} que você não sabia que tinha no bolso. Só havia um lugar vago, ao lado de ${k.g === 'f' ? 'uma menina' : 'um menino'} de uns ${num(c.a)} anos.`, { q: quem(k) }, G); },
  choices: [
    { t: 'Sentar', fx: (G, c) => ({ nolog: true, next: conversa(G, c, '') }) },
    { t: 'Perguntar para onde vai', fx: (G, c) => ({ nolog: true, next: conversa(G, c, '“Até a padaria e volta”, disse o cobrador. ') }) }
  ]
});
const conversa = (G, c, pre) => {
  const k = SZ.fundador(G), s = st(G), on = naLinha(G, k), x = { q: quem(k) }, O = X.ON[on.i];
  const nomes = s.c.filter(z => z.ge !== k.ge).map(z => z.n).concat(G.me.first), h = s.h;
  const T = [['Contar da família', `Você disse os nomes: ${lista(nomes)}. {Ele} repetiu baixinho, contando nos dedos, e só errou o seu.`]];
  T.push(s.f ? ['Dizer a frase da família', `“${X.FR[s.f.i].c[0]}” {Ele} achou boa e disse que ia guardar, para o dia em que precisasse. Você quis lembrar quem tinha inventado.`] : ['Perguntar o que quer ser', `{Ele} pensou bastante. “${k.s ? 'Quero ' + tx(X.SO[k.s[0]].sv, x, G) : 'Alta'}”, disse.`]);
  T.push(h && h.ok ? ['Contar da casa', `Você contou que a família perdeu a casa, comprou de volta e trocou a porta. “Que trabalheira”, disse {ele}. “Eu ainda nem tenho casa.”`] : h ? ['Pedir desculpa pela casa', `Você explicou que a casa ${h.al ? 'voltou para o dono' : 'foi vendida'}. “Que casa?”, perguntou {ele}. Ainda não tinha acontecido.`] : ['Perguntar das notas da escola', `“Sete.” Você esperou. “Em tudo, somado.” Você disse que isso também ficou na família.`]);
  return { icon: '🚌', av: { id: 'szf', first: k.n, g: k.g, age: on.a, av: k.av || G.me.av, alive: true, hap: 80, hea: 95 }, title: `${k.n} ${k.l || ''}`.trim(),
    text: tx(`${pre}Você conhecia aquele rosto da primeira página do livro da família. “${k.n} ${`${k.l || ''}`}?”, você perguntou. {Ele} fez que sim, com desconfiança. ${O.d}`.replace(' ?”', '?”'), x, G),
    choices: T.map(o => ({ t: o[0], fx: () => ({ nolog: true, next: desce(G, k, tx(o[1], x, G)) }) })) };
};
const desce = (G, k, r) => {
  const s = st(G), on = s.on, O = X.ON[on.i], x = { q: quem(k) };
  return { icon: '🚌', title: 'O seu ponto', text: `${r}\nO ônibus freou. Era o seu ponto. Você queria dizer uma coisa importante, com calma. O que saiu foi:`,
    choices: [{ t: `“${O.s}”`, cls: 'primary', fx: () => {
      const g = B.G; st(g).z = { y: g.year, n: g.me.first, g: g.me.g }; S('hap', 15); B.memory(`Pegou o 318 com ${k.n}, aos ${B.anos(on.a)}`, '🚌');
      B.log(tx(`Você pegou o 318, uma linha que não existe mais, e sentou ao lado de {N}, que tinha ${B.anos(on.a)} e ainda não tinha começado esta família. Você disse: “${O.s}” Desceu antes de {ele} responder.`, x, g), 'good big');
      return { nolog: true, t: '', title: '', html: `${duas(g, k, st(g))}<p>${B.esc(tx('Você desceu antes de {ele} responder. O 318 virou a esquina e não fez barulho.', x, g))}</p><p class="sz-q">${B.esc(tx(`Está no livro da família, no ano de ${on.y}. {N} contou isso a vida inteira: “Uma pessoa que eu nunca vi sentou do meu lado, acertou o meu nome e disse: ${O.s.replace(/\.$/, '')}.”`, x, g))}</p>` };
    } }] };
};
})();
