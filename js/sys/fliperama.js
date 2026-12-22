/* BoboLife — Fliperama (prefixo fp_), parte 4: a tabela da família, o dono, o menu, os eventos e as três letras do topo.
   CARREGAR DEPOIS de mini3.js, fliperama_jogos.js, fliperama_arte.js e fliperama_tela.js, antes de music.js.

   Estado G.fp = { i: suas iniciais, n: fichas, y: último ano, b: { jogo: recorde }, g: { jogo: [[id do parente, pontos], ...] },
                   anc: [{ n: nome, g, i, b, l: máquinas em que alguém deixou o recorde dele }], v: { jogo: [pontos, passo, ano] }, d: { jogo: 1 }, q: perguntas ao dono, rv: { k: geração, g, n } }
   O herdeiro recebe anc, v e rv. Entre vidas soltas só passa o melhor de cada máquina: B.meta.fp = { b_lou: pontos } (chaves soltas: a nuvem junta dois aparelhos) */
'use strict';
(function () {
const B = window.B, FP = B.sys.fliperama, A = FP.arte, M2 = B.m2 || {}, M3 = B.m3 || (B.mini && B.mini.m3) || {};
if (!B || !B.on || !FP || !FP.K) return;
const UI = () => B.ui, esc = t => B.esc(t), I = FP.I, K = FP.K;
const num = v => { v = +v; return isFinite(v) ? v : 0; };
const o = () => B.g('o', 'a');
const nf = v => Math.round(v).toLocaleString('pt-BR');
const ponto = t => t.replace(/!\./g, '!'); // "Oi, Sumido!" no fim da frase já vem com pontuação
const fp = (k, L) => ponto(B.freshPick('fp_' + k, L));
const hash = t => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const tres = t => (String(t || '').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase() + 'AAA').slice(0, 3);

// ======================================================================
// ESTADO
// ======================================================================
const st = G => { const f = G.fp && typeof G.fp === 'object' ? G.fp : (G.fp = {}); if (!f.i) f.i = tres(G.me.first); f.n = num(f.n); for (const k of ['b', 'g', 'v', 'd']) if (!f[k] || typeof f[k] !== 'object') f[k] = {}; if (!Array.isArray(f.anc)) f.anc = []; return f; };
const mt = () => (B.meta.fp && typeof B.meta.fp === 'object' ? B.meta.fp : (B.meta.fp = {}));
const vov = (f, k) => (f.v[k] ? f.v[k][0] : I[k].vov);
// pontos de um parente, um vizinho ou um acompanhante com habilidade u (0 a 1)
const chute = FP.chute = (k, u) => { const [a, b, c] = I[k].q, L = [[0, a * 0.25], [0.3, a], [0.6, b], [0.9, b + (c - b) * 0.7], [1, Math.min(c, I[k].vov * 0.93)]]; let j = 0; while (j < 3 && u > L[j + 1][0]) j++; const t = (u - L[j][0]) / (L[j + 1][0] - L[j][0]); let p = L[j][1] + (L[j + 1][1] - L[j][1]) * t; if (['lou', 'bex'].includes(k)) p = Math.round(p / 5) * 5; else if (k === 'man') p = Math.round(p / 10) * 10; return Math.max(5, Math.round(p)); };

// ---------- gente ----------
const UNICO = ['mae', 'pai', 'conjuge', 'noivo', 'namorado', 'padrasto'];
const PAR = ['conjuge', 'noivo', 'namorado'];
const seu = p => `${B.gp(p, 'seu', 'sua')} ${p.rel === 'padrasto' ? B.gp(p, 'padrasto', 'madrasta') : B.relName(p).toLowerCase()}${UNICO.includes(p.rel) ? '' : ' ' + B.first(p)}`;
const doseu = p => B.gp(p, 'do ', 'da ') + seu(p);
const amigo = p => ['amigo', 'melhoramigo', 'colega', 'conhecido'].includes(p.rel);
const nm = p => (amigo(p) ? B.first(p) : seu(p)), dnm = p => (amigo(p) ? 'de ' + B.first(p) : doseu(p));
const GER = [['pai', 'mãe'], ['avô', 'avó'], ['bisavô', 'bisavó'], ['tataravô', 'tataravó']];
const ger = (d, g) => { const f = g === 'f' ? 1 : 0; return d < 4 ? (f ? 'sua ' : 'seu ') + GER[d][f] : f ? 'uma antepassada sua' : 'um antepassado seu'; };
const achaNpc = (G, id) => G.npcs.find(p => p && p.id === id);

// o recorde de quem é da casa é sorteado na primeira visita: cada um com uma ou duas máquinas do coração
const semeia = G => {
  const f = st(G); if (f.g._ || typeof G !== 'object') return f; f.g._ = 1;
  const velho = f.anc[f.anc.length - 1], ja = new Set(); for (const k of K) (f.g[k] || []).forEach(r => ja.add(r[0]));
  const L = G.npcs.filter(p => p && p.rel !== 'pet' && !p.away && ['mae', 'pai', 'avo', 'irmao', 'tio', 'primo', 'conjuge', 'filho'].includes(p.rel) && p.age >= 7 && !ja.has(p.id) && !(velho && !p.alive && p.first === velho.n && ['mae', 'pai'].includes(p.rel)));
  const V = L.filter(p => ['mae', 'pai', 'avo', 'irmao'].includes(p.rel)).concat(L.filter(p => !['mae', 'pai', 'avo', 'irmao'].includes(p.rel)).slice(0, 3)).slice(0, 9);
  V.forEach(p => { const n = ['mae', 'pai'].includes(p.rel) ? 2 : 1, i0 = Math.floor(Math.random() * 6); for (let j = 0; j < n; j++) { const k = K[(i0 + j * 3 + (j && Math.random() < 0.5 ? 1 : 0)) % 6], a = f.g[k] = f.g[k] || []; if (a.length < 3) a.push([p.id, chute(k, 0.22 + Math.random() * 0.72)]); } });
  return f;
};

// ---------- os vizinhos: iniciais que mudam com a época ----------
const VIZ = [
  [['TEO', 'Téo da bicicletaria'], ['JUJ', 'Juju do 14'], ['GIL', 'Gil da padaria'], ['AAA', 'Alguém com pressa'], ['NEI', 'Nei, que devia estar na aula'], ['DRI', 'Dri da farmácia'], ['XXX', 'Alguém misterioso, de propósito'], ['ZEZ', 'Zezé do chaveiro'], ['OII', 'Alguém educado']],
  [['LUA', 'Lua do 14, neta da Juju'], ['TEO', 'O Téo, ainda'], ['BOT', 'Um robô de entrega'], ['MAI', 'Maia da padaria'], ['AAA', 'Alguém com pressa'], ['RAV', 'Ravi, que devia estar na aula'], ['ZIZ', 'Zizi do conserto de óculos'], ['HAN', 'Hana do ponto de recarga']],
  [['GEL', 'A geladeira da padaria'], ['NIL', 'Nilo do 14'], ['BOT', 'Outro robô de entrega'], ['AAA', 'Alguém com pressa'], ['IRI', 'Íris, que devia estar na aula'], ['TEO', 'Um Téo novo'], ['SOL', 'Sol da horta do telhado'], ['ELE', 'O elevador do prédio']]
];
const vizinhos = (G, k) => { const e = G.year < 2055 ? 0 : G.year < 2090 ? 1 : 2, V = VIZ[e], L = [], q = I[k].q, m = [0.3, 0.62, 1.05, 1.7]; for (let j = 0; j < 4; j++) { const v = V[(Math.floor(hash(k + e) * V.length) + j * 2 + (j > 2 ? 1 : 0)) % V.length]; if (!L.some(x => x.i === v[0])) L.push({ i: v[0], q: v[1], p: Math.max(5, Math.round(q[0] * m[j] * (0.85 + hash(k + j + e + 'p') * 0.3) / 5) * 5) }); } return L; };

// ---------- a tabela de uma máquina ----------
const rotVov = f => { const r = f.rv; return !r ? 'Ninguém sabe quem é' : r.k === 1 && r.n ? `${B.cap(ger(1, r.g))} ${r.n}` : B.cap(ger(r.k, r.g)); };
// n: pontos de agora (para marcar a sua linha mesmo antes de virar recorde)
const tabela = FP.tabela = (k, par) => {
  const G = B.G, f = semeia(G), L = [{ i: 'VOV', q: rotVov(f), p: vov(f, k), vov: 1 }], N = f.anc.length;
  f.anc.forEach((a, i) => { if (a.b && a.b[k]) L.push({ i: a.i, q: `${B.cap(ger(N - 1 - i, a.g))}, ${a.n}`, p: a.b[k], anc: i, morto: 1 }); });
  (f.g[k] || []).forEach(([id, p]) => { const q = achaNpc(G, id); if (q) L.push({ i: tres(q.first), q: B.cap(seu(q)), p, id, morto: q.alive ? 0 : 1 }); });
  vizinhos(G, k).forEach(v => L.push(v));
  if (par) L.push({ i: tres(par.p.first), q: B.first(par.p) + ', agora há pouco', p: par.pts, par: 1 });
  if (f.b[k]) { const d = f.d[k] && L.filter(l => l.morto).sort((a, b) => b.p - a.p)[0]; L.push({ i: f.i, q: d && d.p < f.b[k] ? 'Você, um ponto abaixo' : 'Você', p: d ? Math.min(f.b[k], d.p - 1) : f.b[k], meu: 1 }); }
  return L.sort((a, b) => b.p - a.p || (a.meu ? 1 : -1)).slice(0, 12);
};
const marca = (L, k) => L.map(l => (l.meu ? Object.assign({}, l, { eu: 1 }) : l));
const lugar = (L, v) => L.findIndex(l => (v ? l.vov : l.meu)) + 1;

// ======================================================================
// O DONO E AS MÁQUINAS ENVELHECEM
// ======================================================================
const DONO = [{ a: 2048, n: 'Nélio', t: 'Seu Nélio', g: 'm', id0: 46, y0: 2026 }, { a: 2073, n: 'Nélia', t: 'Nélia', g: 'f', id0: 38, y0: 2048 }, { a: 2099, n: 'Nelinho', t: 'Nelinho', g: 'm', id0: 35, y0: 2073 }, { a: 9999, n: 'Nelita', t: 'Nelita', g: 'f', id0: 33, y0: 2099 }];
const semente = (n, fn) => { const r = Math.random; let s = n; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = r; } };
const dono = FP.dono = G => { const i = DONO.findIndex(d => G.year < d.a), d = DONO[i]; d.p = d.p || { id: 'fpdono' + i, first: d.n, g: d.g, alive: true, bond: 70, rel: 'conhecido', av: semente(4021 + i * 977, () => B.avGen({})) }; d.p.age = Math.min(88, d.id0 + (G.year - d.y0) % 60); return d; };
const era = y => (y < 2042 ? 0 : y < 2062 ? 1 : y < 2088 ? 2 : 3);
const DESGASTE = {
  lou: ['Alguém riscou TE AMO JU no vidro', 'Embaixo do TE AMO JU riscaram: EU NÃO', 'A Ju passou aqui e tirou foto do vidro', 'O vidro da Ju está tombado pelo bairro'],
  man: ['Faz barulho de geladeira', 'Faz barulho de geladeira velha', 'Refrigera um pouco a calçada', 'É, de fato, meia geladeira'],
  oni: ['Tem uma ficha presa desde sempre', 'A ficha presa ganhou nome: Marlene', 'Marlene completou cinquenta anos', 'Fizeram um bolo para a Marlene'],
  sum: ['O botão gruda por causa de um guaraná', 'Trocaram o botão. O guaraná ficou', 'O guaraná virou peça original', 'Laudo técnico: sustentada por guaraná'],
  bex: ['O banquinho é de outra máquina', 'O banquinho é de outro fliperama', 'O banquinho é de outro século', 'O banquinho tem seguro próprio'],
  mos: ['Tem um pernilongo de verdade no visor', 'O pernilongo do visor é neto do primeiro', 'O visor é área de proteção ambiental', 'Os pernilongos cobram entrada']
};
const LEMA = [
  d => `${d.t} diz que as fichas são de estimação e devolve todas no fim do dia.`, d => `${d.t} jura que nenhuma máquina é viciada. Só os clientes.`, d => `${d.t} conserta tudo com um garfo.`,
  d => `${d.t} aceita ficha, moeda e, uma vez, uma galinha.`, d => `${d.t} já fechou o fliperama três vezes. Reabriu porque esqueceu a carteira dentro.`, d => `${d.t} desliga e liga de novo. Funciona com metade das máquinas e com um tio.`
];
const lema = G => { const d = dono(G), L = LEMA.slice(); if (G.country && G.country !== 'BR') L.push(x => `${x.t} trouxe tudo do Brasil num contêiner e nunca explicou o motivo.`, x => `${x.t} só troca ficha se a pessoa pedir em português.`); if (G.year >= 2060) L.push(x => `${x.t} recusou uma proposta do museu e aceitou uma do vizinho, que queria a tomada.`); return L[Math.floor(hash(G.year + d.n) * L.length)](d); };

// ======================================================================
// QUEM É VOV
// ======================================================================
const TEORIA = [
  d => `“Vendedor de ovos”, disse ${d.t}, com a certeza de quem nunca conheceu um.`, d => `“É marca de liquidificador”, disse ${d.t}. Depois foi conferir o liquidificador.`,
  d => `“Volta, Ovo, Volta”, disse ${d.t}. “Deve ser código.”`, d => `${d.t} acha que são dois jogadores, V e V, e um zero no meio que ninguém chamou.`, d => `“De trás para a frente dá VOV também”, disse ${d.t}, e olhou para os lados.`
];
const PISTA = [
  d => `“Vem de manhã cedo”, disse ${d.t}. “Quando eu abro, a máquina já está morna.”`,
  d => `“Deixa o banquinho no mais baixo”, disse ${d.t}. “E sempre pede dois canudos.”`,
  d => `${d.t} achou uma bala de hortelã em cima da máquina, partida no meio. “Ninguém parte bala no meio para comer sozinho.”`,
  d => `“As letras quem digitou foi uma criança”, disse ${d.t}. “Subiu num engradado. A marca do engradado está ali no chão até hoje.”`
];
const pergunta = () => {
  const G = B.G, f = st(G), d = dono(G);
  if (f.rv) return { t: f.rv.k === 1 && f.rv.n ? `${d.t} limpou o vidro com a manga da camisa. “${B.cap(ger(1, f.rv.g))} segurava o botão com dois dedos. Eu só vi gente boa jogar assim.”` : `${d.t} mostrou a foto que agora fica pendurada no caixa.`, icon: '📷', keep: true, nolog: true };
  f.q = num(f.q) + 1; const i = Math.floor(f.q / 2) - 1, pista = f.q % 2 === 0 && PISTA[i];
  return { t: pista ? pista(d) : fp('teoria', TEORIA.map(t => t(d))), av: d.p, title: 'Quem é VOV?', keep: true, nolog: true };
};
// as três letras voltam um ponto acima no ano seguinte
const volta = G => {
  const f = G.fp; if (!f || !f.v || f.rv) return '';
  for (const k of K) { const v = f.v[k]; if (!v || v[1] !== 1 || G.year <= v[2]) continue; const alto = Math.max(num(f.b[k]), ...f.anc.map(a => num(a.b && a.b[k]))); f.v[k] = [alto + 1, 2, G.year]; return k; }
  return '';
};
const avos = G => G.npcs.filter(p => p && p.rel === 'avo');
const revela = async (k, neto) => {
  const G = B.G, f = st(G), d = dono(G), vivos = avos(G).filter(p => p.alive && !p.away), pa = B.parents().filter(p => !p.away), A0 = vivos[0], morto = avos(G).find(p => !p.alive), quem = A0 || morto, g = quem ? quem.g : 'f', P = pa[0];
  const VO = g === 'f' ? 'VOVÓ' : 'VOVÔ', ele = g === 'f' ? 'ela' : 'ele', dele = g === 'f' ? 'dela' : 'dele';
  f.rv = { k: 1, g, n: quem ? quem.first : '' }; mt().rv = num(mt().rv) + 1; B.saveMeta();
  B.log(`VOV era ${quem ? `${ger(1, g)} ${quem.first}` : ger(1, g)}. Quem digitou as três letras no fliperama foi você, com quatro anos, em pé num engradado.`, 'good');
  const passo = (t, bt, extra) => UI().modal(Object.assign({ title: 'VOV', text: t, choices: [{ t: bt }], res: true }, extra));
  if (neto) {
    await passo(`${B.first(neto)} subiu no engradado para digitar o seu nome na máquina. Escreveu ${B.g('VOVÔ', 'VOVÓ')}. A máquina só aceitou três letras.`, 'Ver a tela', { av: neto });
    await passo(`VOV embaixo. VOV lá em cima, em primeiro, desde antes de você entender de máquinas. O mesmo engradado, a mesma marca no chão.`, 'Contar para ' + B.first(neto), { icon: '🕹️' });
    B.memory(`Virou VOV no fliperama, pelas mãos de ${B.first(neto)}`, '🕹️', neto.id);
    return { t: `Você tinha quatro anos quando digitou as letras de cima. Eram ${dele.replace('dele', 'do seu avô').replace('dela', 'da sua avó')}. ${B.first(neto)} ouviu tudo e perguntou se podia ficar com a bala inteira.`, icon: '🕹️', c: 'good', keep: true, nolog: true };
  }
  if (A0) {
    await passo(`Quem estava no banquinho era ${seu(A0)}. “Um ponto”, disse ${ele}, sem tirar os olhos da tela. “Eu não ia deixar barato.”`, 'Por que VOV?', { av: A0 });
    B.bond(A0, 15); B.stat('hap', 8); B.memory(`Descobriu que VOV era ${seu(A0)}`, '🕹️', A0.id);
    return { t: `“Quem digitou foi você. Quatro anos, em pé num engradado. Queria escrever ${VO}, e só cabiam três letras.” ${B.cap(seu(A0))} partiu uma bala de hortelã no meio e deu a você a metade maior.`, av: A0, c: 'good', keep: true, nolog: true };
  }
  if (P) {
    await passo(`Quem estava no banquinho era ${seu(P)}, de óculos na testa e a língua para fora. “Um ponto”, disse. “Levei a tarde inteira.”`, 'Você é VOV?', { av: P });
    B.bond(P, 15); B.stat('hap', 6); B.memory(`Descobriu quem era VOV, com ${seu(P)}`, '🕹️', P.id);
    return { t: `“VOV é ${quem ? `${ger(1, g)} ${quem.first}` : ger(1, g)}. Quem digitou foi você, com quatro anos, em pé num engradado. Queria escrever ${VO}, e só cabiam três letras.” ${B.cap(B.gp(P, 'ele', 'ela'))} apagou uma mancha do vidro. “Enquanto eu puder vir, ninguém passa na frente ${dele}. Nem você.”`, av: P, c: 'good', keep: true, nolog: true };
  }
  await passo(`${d.t} esperou o fliperama esvaziar e tirou uma foto de dentro do caixa. ${g === 'f' ? 'Uma senhora' : 'Um senhor'} no banquinho. Ao lado, em pé num engradado, uma criança com o dedo na letra V.`, 'Olhar de perto', { av: d.p });
  B.stat('hap', 6); B.memory('Descobriu quem era VOV, numa foto do fliperama', '🕹️');
  return { t: `A criança era você. Queria escrever ${VO}, e só cabiam três letras. “E quem voltou por um ponto?” ${d.t} guardou a foto na sua mão. “Prometi para a sua família que ninguém passava. Treinei muito.”`, icon: '📷', c: 'good', keep: true, nolog: true };
};

// ======================================================================
// JOGAR
// ======================================================================
let COM = null; // quem foi junto: { p, k }
const preco = () => B.price(5);
const ficha = () => { const G = B.G, f = st(G); f.n++; f.y = G.year; if (G.me.age >= 18 && B.canPay(preco())) B.money(-preco()); };
const quemPaga = G => { if (G.me.age >= 18) return B.canPay(preco()) ? '' : `Hoje é por conta ${dono(G).g === 'f' ? 'da' : 'do'} ${dono(G).t}`; const p = B.parents().filter(x => !x.away)[0]; return p ? `Quem paga é ${seu(p)}` : `Criança joga por conta ${dono(G).g === 'f' ? 'da' : 'do'} ${dono(G).t}`; };
const SELO = { rec: ['Recorde seu!', 'Nunca tão longe!', 'Seu melhor até hoje!'], q: ['Foi por pouco', 'Quase', 'Bateu na trave'] };

FP.jogar = async (k, par) => {
  const G = B.G, f = semeia(G), antes0 = num(f.b[k]), caiu = [], meta0 = num(mt()['b_' + k]); let maior = 0;
  const fecha = pts => { // cada partida que termina, inclusive as do "De novo"
    const L = tabela(k, par), velho = num(f.b[k]); maior = Math.max(maior, pts);
    if (pts > velho && pts > 0) {
      f.b[k] = pts; for (const l of L) if (!l.meu && l.p < pts && l.p >= velho && (l.vov || l.id || l.anc != null || l.par)) caiu.push(l);
      if (pts > num(mt()['b_' + k])) { mt()['b_' + k] = pts; B.saveMeta(); }
    }
    const T = tabela(k, par), pos = lugar(T), novo = pts > velho && pts > 0, prox = T[T.findIndex(l => l.meu) - 1];
    const selo = novo ? (pos === 1 ? 'Primeiro lugar!' : velho ? B.pick(SELO.rec) : pos ? pos + 'º lugar na estreia' : 'Entrou na conta') : !velho ? 'Conta como aquecimento' : velho - pts <= velho * 0.08 ? `${B.pick(SELO.q)}: ${velho === pts ? 'faltou 1' : `faltaram ${nf(velho - pts + 1)}`}` : `Seu recorde: ${nf(velho)}`;
    return { selo, rec: novo && (velho > 0 || pos === 1), tab: marca(T, k), prox };
  };
  const r = await B.mini['fp_' + k]({ tabela: () => tabela(k, par), paga: ficha, denovo: () => !B.G.dead, fim: fecha });
  if (B.G !== G || G.dead) return '';
  if (typeof r === 'number') { ficha(); fecha(chute(k, Math.random() * 0.8)); } else if (!r || !r.n) return '';
  if (B.limit('fp_hap', 3)) B.stat('hap', f.b[k] > antes0 ? 3 : 1);
  if (B.limit('fp_mestre', 1) && f.b[k] > antes0 && f.b[k] > meta0 && meta0 > 0) B.sfx('good');
  return depois(k, caiu, par, maior);
};
const PASSOU = {
  mae: (n, p, S) => [
    `Você passou o recorde ${dnm(p)} na ${n}. ${B.gp(p, 'Ele', 'Ela')} limpou os óculos, olhou de novo e disse que aquela ficha estava com defeito.`,
    `Você bateu o recorde ${dnm(p)} na ${n}. ${B.gp(p, 'Ele', 'Ela')} deu parabéns por uns quatro segundos e pediu troco para duas fichas.`,
    `O recorde ${dnm(p)} na ${n} caiu. A vizinhança inteira já sabe que você puxou a ${B.gp(p, 'ele', 'ela')}.`,
    `Você passou ${nm(p)} na ${n}. No jantar ninguém tocou no assunto até a sobremesa, quando ${B.gp(p, 'ele', 'ela')} tocou.`
  ],
  avo: (n, p) => [
    `Você passou ${nm(p)} na ${n}. ${B.gp(p, 'Ele', 'Ela')} disse que no tempo ${B.gp(p, 'dele', 'dela')} a máquina era mais pesada.`,
    `O recorde ${dnm(p)} na ${n} é seu. ${B.gp(p, 'Ele', 'Ela')} contou para o ponto de ônibus inteiro, com orgulho e alguns zeros a mais.`,
    `Você bateu ${nm(p)} na ${n}. ${B.gp(p, 'Ele', 'Ela')} aplaudiu e culpou a catarata.`
  ],
  irmao: (n, p) => [
    `Você passou ${nm(p)} na ${n}. ${B.first(p)} pediu melhor de três, depois melhor de cinco, depois o seu quarto.`,
    `O recorde ${dnm(p)} na ${n} caiu. ${B.first(p)} disse que nem estava valendo.`,
    `Você bateu ${nm(p)} na ${n} e contou uma vez só. Por hora.`,
    `${B.first(p)} perdeu o lugar na ${n} e agora diz que esse jogo é para criança.`
  ],
  par: (n, p) => [
    `Você passou ${nm(p)} na ${n}. ${B.first(p)} sorriu, deu parabéns e voltou lá na quinta-feira sem avisar.`,
    `O recorde ${dnm(p)} na ${n} é seu. O casal combinou de não falar disso perto das visitas.`,
    `Você bateu ${nm(p)} na ${n}. A comemoração foi recebida com um silêncio muito educado.`
  ],
  filho: (n, p) => [
    `Você passou ${nm(p)} na ${n} e tentou não comemorar na frente ${B.gp(p, 'dele', 'dela')}. Durou pouco.`,
    `O recorde ${dnm(p)} na ${n} caiu. ${B.first(p)} disse que deixou.`,
    `Você bateu ${nm(p)} na ${n}. ${B.first(p)} quer saber desde quando você joga bem.`
  ],
  outro: (n, p) => [
    `Você passou ${nm(p)} na ${n}. ${B.first(p)} ficou sabendo antes de você chegar em casa.`,
    `O recorde ${dnm(p)} na ${n} caiu. ${B.first(p)} mandou parabéns com ponto final.`,
    `Você bateu ${nm(p)} na ${n}. No próximo almoço de família, o assunto está garantido.`
  ]
};
const tipo = p => (['mae', 'pai', 'padrasto'].includes(p.rel) ? 'mae' : p.rel === 'avo' ? 'avo' : p.rel === 'irmao' ? 'irmao' : PAR.includes(p.rel) ? 'par' : ['filho', 'neto', 'enteado'].includes(p.rel) ? 'filho' : 'outro');
// "na Louça de Domingo", "no Bolo no Ônibus"
const NO = { lou: 'na Louça de Domingo', man: 'no Manga no Pé', oni: 'no Bolo no Ônibus', sum: 'no Oi, Sumido!', bex: 'no Não Deixa Cair', mos: 'no Três da Manhã' };

const depois = async (k, caiu, par, maior) => {
  const G = B.G, f = st(G), n = I[k].n, no = NO[k], fam = caiu.filter(l => !l.vov && !l.par).map(l => ({ l, p: l.id ? achaNpc(G, l.id) : null })), arr = t => t.split('na ' + n).join(no);
  const v = caiu.find(l => l.vov);
  if (v && !f.rv) {
    const e = f.v[k]; if (!(e && e[1] === 2)) { f.v[k] = [v.p, 1, G.year]; const D = dono(G), pri = K.filter(x => f.v[x]).length < 2; if (pri) B.memory(ponto(`Passou VOV ${no}`).replace(/!$/, ''), '🕹️'); return { t: fp('vov1', [`Você passou VOV ${no}. ${D.t} veio olhar a tela, voltou para o caixa e veio olhar de novo.`, `Você passou VOV ${no}. ${D.t} perguntou se você tinha certeza. Você não tinha, mas a máquina tinha.`, `Primeiro lugar seu ${no}. VOV ficou uma linha abaixo, e ${D.t} ficou sem assunto.`, `Você passou VOV ${no}. O menino da máquina do lado parou de jogar para ver.`, `VOV saiu do topo ${no}. ${D.t} pediu para você não espalhar.`, `Você passou VOV ${no} e olhou em volta. Ninguém reclamou.`]), av: D.p, c: 'good', keep: true, confetti: true }; }
    f.v[k] = [v.p, 3, G.year]; return revela(k);
  }
  if (par) return acompanha(k, par, maior);
  // quem já morreu vem primeiro: a máquina pergunta o que fazer
  const m = fam.filter(x => x.l.morto && !f.d[k]).sort((a, b) => b.l.p - a.l.p)[0];
  if (m) {
    const a = m.l.anc != null ? f.anc[m.l.anc] : null, fe = a ? a.g === 'f' : m.p.g === 'f', q = a ? ger(f.anc.length - 1 - m.l.anc, a.g) + (f.anc.length - 1 - m.l.anc ? ' ' + a.n : '') : seu(m.p), dq = q.startsWith('um') ? 'de ' + q : (fe ? 'da ' : 'do ') + q, id = m.p ? m.p.id : undefined;
    let r = ''; const deixa = () => { f.d[k] = 1; B.stat('hap', 3); B.memory(`Deixou o recorde ${dq} em primeiro ${no}`, '🕯️', id); r = { t: fp('deixou', [
      `Você apagou as suas letras e jogou de novo até parar um ponto abaixo de ${m.l.i} ${no}.`,
      `Você esperou os dez segundos sem digitar nada. ${m.l.i} continua na sua frente ${no}.`,
      `Você deixou o recorde ${dq} onde estava. ${dono(G).t} viu e trocou o assunto para a chuva.`]), icon: '🕯️', c: 'good', keep: true }; };
    const grava = () => { f.d[k] = 0; r = { t: fp('gravou', [
      `Você passou o recorde ${dq} ${no}. ${f.i} logo acima de ${m.l.i}. Ficou parecendo assinatura de cartão.`,
      `O recorde ${dq} ${no} é seu agora. As letras ${fe ? 'dela' : 'dele'} desceram uma linha e continuaram acesas.`,
      `Você passou ${q} ${no} e disse “foi sorte” em voz alta, para ninguém.`]), icon: '🕹️', c: 'good', keep: true }; };
    const i = await UI().modal({ icon: '🕹️', title: `${m.l.i}  ${nf(m.l.p)}`, text: `Era o recorde ${dq}. A máquina pede as suas iniciais e espera dez segundos.`, choices: [{ t: 'Gravar ' + f.i }, { t: `Deixar ${m.l.i} em primeiro` }] });
    if (i === 1) deixa(); else grava();
    return r;
  }
  if (v) {
    const dq = `${f.rv.k > 3 ? 'de' : f.rv.g === 'f' ? 'da' : 'do'} ${ger(f.rv.k, f.rv.g)}`; return { t: fp('vov3', [`Primeiro lugar ${no}, acima ${dq}. ${dono(G).t} passou um pano no vidro para a foto.`, `Você passou o recorde ${dq} ${no}. Desta vez ninguém voltou por um ponto.`, `${f.i} em primeiro, VOV em segundo ${no}. De longe parece uma palavra só.`, `O recorde ${dq} ${no} caiu. ${dono(G).t} deixou uma bala de hortelã em cima da máquina.`]), icon: '🏆', c: 'good', keep: true };
  }
  const x = fam.filter(y => y.p && y.p.alive).sort((a, b) => b.l.p - a.l.p)[0];
  if (x) {
    B.bond(x.p, 3); if (Math.random() < 0.5) f.rev = [k, x.p.id, G.year];
    const t = arr(fp('pas_' + tipo(x.p), PASSOU[tipo(x.p)](n, x.p)));
    return B.limit('fp_diario', 1) ? { t, av: x.p, c: 'good', keep: true } : { t, icon: '🕹️', toast: true, nolog: true };
  }
  return '';
};

// ---------- levar alguém ----------
const LEVA = ['neto', 'filho', 'enteado', 'conjuge', 'noivo', 'namorado', 'irmao', 'melhoramigo', 'avo', 'mae', 'pai', 'padrasto', 'sobrinho', 'amigo', 'primo', 'tio'];
const levaveis = G => LEVA.map(r => B.npcs([r]).filter(p => !p.away && p.age >= 5 && p.age <= 96)).reduce((a, b) => a.concat(b), []).slice(0, 12);
const mao = p => { const a = p.age, b = hash(p.id + p.first); return Math.min(0.97, Math.max(0.05, (a < 8 ? 0.16 : a < 13 ? 0.5 : a < 40 ? 0.62 : a < 65 ? 0.48 : 0.36) + (b - 0.5) * 0.5 + (Math.random() - 0.5) * 0.3)); };
const acompanha = async (k, par, eu) => {
  const G = B.G, f = st(G), p = par.p, no = NO[k], ele = B.gp(p, 'ele', 'ela'), a = f.lv = f.lv || {};
  B.bond(p, eu > par.pts ? 4 : 6);
  // criança pequena quer digitar por você
  if (p.rel === 'neto' && p.age <= 11 && !a.n) { a.n = 1; f.i = 'VOV'; B.bond(p, 6); if (!f.rv) return revela(k, p); return { t: `${B.first(p)} subiu no engradado e quis digitar ${B.g('VOVÔ', 'VOVÓ')} por você. Só cabiam três letras. Você ficou olhando para o primeiro lugar até a tela apagar.`, av: p, c: 'good', keep: true }; }
  if (['filho', 'enteado'].includes(p.rel) && p.age <= 11 && !a.f) {
    a.f = 1; const t = p.rel === 'filho' ? B.g('PAI', 'MÃE') : B.g('TIO', 'TIA'), i = await UI().modal({ av: p, title: 'As suas iniciais', text: `${B.first(p)} quer digitar por você. Escreveu ${t}. Coube certinho.`, choices: [{ t: `Ficar com ${t}` }, { t: `Voltar para ${f.i}` }] });
    if (i === 0) { f.i = t; B.bond(p, 4); return { t: `Agora você é ${t} em todas as máquinas. ${B.first(p)} conferiu uma por uma.`, av: p, c: 'good', keep: true }; }
    return { t: `${f.i} ficou. ${B.first(p)} digitou ${t} na máquina do lado, para garantir.`, icon: '🕹️', toast: true, nolog: true };
  }
  const T = eu > par.pts ? [`${B.first(p)} fez ${nf(par.pts)}. Você ganhou e pagou o pastel, que é quanto custa ganhar.`, `Você ganhou de ${B.first(p)} ${no}. ${B.cap(ele)} quer revanche no que tiver bola.`, `${B.first(p)} perdeu por ${nf(eu - par.pts)} e está recontando.`, `${B.first(p)} fez ${nf(par.pts)}, menos que você, e pôs a culpa no sol. O fliperama não tem janela.`,
    `Você ganhou de ${B.first(p)} ${no}. Na volta, ${ele} andou meio passo na frente, para ganhar de alguma coisa.`, `${B.first(p)} jogou ${no} com a língua de fora e fez ${nf(par.pts)}. A língua não ajudou.`, `${B.first(p)} disse que deixou você ganhar. Disse três vezes, uma por quarteirão.`,
    `Você ganhou por ${nf(eu - par.pts)} ${no}. ${B.first(p)} pediu melhor de três e depois melhor de cinco.`]
    : [`${B.first(p)} fez ${nf(par.pts)} e não falou de outra coisa até em casa.`, `${B.first(p)} ganhou ${no} segurando um pastel com a outra mão.`, `${B.first(p)} ganhou por ${nf(par.pts - eu)}. Você culpou o banquinho.`, `${B.first(p)} fez ${nf(par.pts)} na primeira ficha e perguntou se já valia.`,
    `Você perdeu para ${B.first(p)} ${no}. ${B.cap(ele)} foi gentil, e isso foi o pior.`, `${B.first(p)} ganhou e explicou como se faz. A explicação durou mais que a partida.`, `${B.first(p)} passou você ${no} e pagou a ficha seguinte, por pena.`];
  if (eu <= par.pts && par.pts > num(((f.g[k] || []).find(r => r[0] === p.id) || [])[1]) && !amigo(p)) { const L = f.g[k] = (f.g[k] || []).filter(r => r[0] !== p.id); L.push([p.id, par.pts]); if (L.length > 4) L.sort((x, y) => y[1] - x[1]).pop(); }
  return { t: fp('par' + (eu > par.pts ? 'g' : 'p'), T), av: p, keep: true, nolog: !B.limit('fp_diario', 1) };
};

// ======================================================================
// TELAS
// ======================================================================
B.css(`
.fp-top{display:flex;gap:10px;align-items:center;margin:2px 0 12px;text-align:left}
.fp-top .fp-av{flex:none;width:58px;height:58px;border-radius:50%;overflow:hidden;background:var(--bg2)}
.fp-top .fp-av svg{width:100%;height:100%;display:block}
.fp-top p{margin:0;font:600 15px/1.32 var(--f-t)}.fp-top small{display:block;margin-top:3px;font:700 13px/1.3 var(--f-b);color:var(--tx2)}
.fp-gr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}
.fp-mq{display:flex;flex-direction:column;border-radius:14px 14px 10px 10px;overflow:hidden;background:#2b2230;border:3px solid #2b2230;box-shadow:0 4px 0 rgba(43,34,48,.35);text-align:left;touch-action:manipulation;transition:transform .08s,box-shadow .08s}
.fp-mq:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(43,34,48,.35)}
.fp-mq b{background:var(--b);color:#fff;font:700 15.5px/1.1 var(--f-t);padding:8px 9px 7px;white-space:nowrap;letter-spacing:.1px}
.fp-mq canvas{width:100%;aspect-ratio:36/23;display:block;background:#3a3046}
.fp-mq span{display:flex;justify-content:space-between;gap:6px;padding:6px 9px 7px;font:600 13px/1.15 var(--f-t);color:#cfc4de;font-variant-numeric:tabular-nums}
.fp-mq span i{font-style:normal;color:#ffc83d}
.fp-tt{font:600 18px var(--f-t);margin:16px 0 0;text-align:left}.fp-tt small{display:block;font:700 13px/1.3 var(--f-b);color:var(--tx2)}
`);
// retratos das seis máquinas: um quadro de cada jogo com você dentro, desenhado uma vez
let MINI = { k: '', c: {} }, vez = 0;
const CORTE = { lou: 286, man: 92, oni: 338, sum: 336, bex: 112, mos: 352 };
const pose = k => {
  const J = FP.J[k], s = J.cria(Math.random), i = { d: false, x: 180, y: 300, ox: 180, oy: 300, q: [], s: false, kx: 0, ky: 0, e: false, h: false }, anda = (n, fn) => { for (let j = 0; j < n && !s.fim; j++) { i.q = []; if (fn) fn(j); J.passo(s, i, 1 / 60); s.ev = []; } };
  if (k === 'lou') { anda(1500, () => { if (s.n < 7 && !s.cai && s.esp <= 0 && Math.abs(FP.maoX(s) - s.pil[s.pil.length - 1].x) < 5) i.q.push([180, 300]); }); s.cam = 0; }
  else if (k === 'oni') s.a = 0.2; else if (k === 'sum') { i.h = true; anda(95); i.h = false; anda(20); s.gente.forEach(g => { g.st = 2; }); s.atras = 96; }
  else if (k === 'bex') { anda(560, () => { const b = s.bex.find(x => x.y > 300); if (b) i.q.push([b.x, b.y]); }); }
  else if (k === 'mos') { anda(420); s.fim = ''; s.liga = 1; s.rx = 236; s.ry = 420; s.mos.slice(0, 5).forEach((m, j) => { m.x = 70 + j * 32; m.y = 384 + (j % 2) * 20; m.ent = 0; m.st = 0; }); }
  return s;
};
const pintaMini = async body => {
  const G = B.G, C = [...body.querySelectorAll('canvas[data-fp]')]; if (!C.length || typeof C[0].getContext !== 'function' || !FP.elenco) return;
  const eu = ++vez, id = [B.name(G.me), G.me.age, JSON.stringify(G.me.av)].join('|'), la = Math.round((C[0].clientWidth || 160) * Math.min(2, window.devicePixelRatio || 1)), al = Math.round(la * 23 / 36); if (MINI.k !== id) MINI = { k: id, c: {} };
  for (const c of C) {
    const k = c.dataset.fp; c.width = la; c.height = al;
    if (!MINI.c[k]) {
      const e = await FP.elenco(k); if (eu !== vez || FP._s) return; const z = document.createElement('canvas'); z.width = la; z.height = al; const x = z.getContext('2d'), q = la / FP.W;
      A.pega(x, q); x.setTransform(q, 0, 0, q, 0, -CORTE[k] * q); e.t = 0.6; A.cena[k](pose(k), e); A.limpa(); MINI.c[k] = z;
      await new Promise(r => setTimeout(r, 12)); if (eu !== vez) return;
    }
    c.getContext('2d').drawImage(MINI.c[k], 0, 0);
  }
};
const joga = k => { const c = COM; COM = null; let par = null; if (c && c.p && c.p.alive) { if (!B.limit('fp_leva', 3)) return { t: `${B.first(c.p)} já foi com você este ano. O fliperama continua lá.`, icon: '🕹️' }; par = { p: c.p, pts: chute(k, mao(c.p)) }; if (c.v) c.v = 0; } return FP.jogar(k, par); };
const grade = G => { const f = semeia(G), e = era(G.year); return `<div class="fp-gr">${K.map(k => { const T = tabela(k), l = lugar(T), p = T[0]; return `<button type="button" class="fp-mq" data-fpk="${k}" style="--b:${I[k].c[1]}" aria-label="${esc(I[k].n)}. ${esc(I[k].d)}. Primeiro lugar: ${esc(p.i)}, ${p.p}.${f.b[k] ? ` Seu recorde: ${f.b[k]}.` : ''} ${esc(DESGASTE[k][e])}."><b>${esc(I[k].n)}</b><canvas data-fp="${k}" aria-hidden="true"></canvas><span>${l === 1 ? `<i>Você em 1º</i><em style="font-style:normal">${nf(p.p)}</em>` : f.b[k] ? `<i>${l ? l + 'º ' : ''}${nf(f.b[k])}</i><em style="font-style:normal">${esc(p.i)} ${nf(p.p)}</em>` : `<i>${esc(p.i)}</i><em style="font-style:normal">${nf(p.p)}</em>`}</span></button>`; }).join('')}</div>`; };
const liga = body => { body.querySelectorAll('[data-fpk]').forEach(b => { b.onclick = () => { B.sfx('tap'); UI().act(() => joga(b.dataset.fpk)); }; }); pintaMini(body).catch(e => console.error('fp mini', e)); };
const cabeca = (G, t, s) => { const d = dono(G); return `<div class="fp-top"><span class="fp-av">${B.avatar(d.p)}</span><div><p>${esc(t)}</p><small>${esc(s)}</small></div></div>`; };

const verRecordes = () => {
  const G = B.G, f = semeia(G), e = era(G.year);
  return { title: 'Recordes da família', top: K.map(k => `<h3 class="fp-tt">${esc(I[k].n)}<small>${esc(DESGASTE[k][e])}.${num(mt()['b_' + k]) > num(f.b[k]) ? ` Seu melhor em outra vida: ${nf(mt()['b_' + k])}.` : ''}</small></h3>${FP.linhas(marca(tabela(k), k), 8)}`).join(''), items: [] };
};
const verLevar = () => {
  const G = B.G, n = 3 - B.used('fp_leva'), L = n > 0 ? levaveis(G) : [];
  return { title: 'Levar alguém', items: L.length ? L.map(p => ({ av: p, t: B.name(p), s: `${B.relName(p)}, ${B.anos ? B.anos(p.age) : p.age + ' anos'}`, go: true, fn: () => { COM = { p }; UI().back(); } })) : [{ empty: n > 0 ? 'Hoje ninguém pode ir com você.' : 'Vocês já foram bastante este ano. O fliperama continua lá.' }] };
};
const iniciais = async () => {
  const f = st(B.G), r = await UI().modal({ icon: '⌨️', title: 'Suas iniciais', text: 'Três letras. É assim que a máquina vai lembrar de você.', input: true, max: 3, value: f.i, choices: [{ t: 'Gravar' }, { t: 'Cancelar' }] });
  if (typeof r !== 'string' || !/[A-Za-zÀ-ÿ]/.test(r)) return ''; f.i = r.replace(/[^A-Za-zÀ-ÿ]/g, '').toUpperCase().padEnd(3, 'A').slice(0, 3); return { t: f.i + ' gravado em todas as máquinas.', icon: '⌨️', toast: true, nolog: true, keep: true };
};
const antigas = () => { try { const v = M3.verFliper ? M3.verFliper() : M2.viewArcade(); return v.items.filter(x => x && x.fn !== undefined).length || 16; } catch (e) { return 16; } };
const ver = FP.ver = () => {
  const G = B.G, f = semeia(G), d = dono(G), pr = quemPaga(G), com = COM && COM.p && COM.p.alive ? COM.p : null, n1 = K.filter(k => lugar(tabela(k), 1) === 1).length;
  return {
    title: 'Fliperama do Bairro',
    top: (com ? cabeca(G, `${B.first(com)} veio com você. Escolha uma máquina.`, `${B.gp(com, 'Ele', 'Ela')} joga primeiro, você tenta passar.`) : cabeca(G, lema(G), `Ficha: ${B.fmt(preco())}${pr ? '. ' + pr : ''}`)) + grade(G),
    items: [
      com ? { icon: '↩️', t: 'Jogar sem companhia', fn: () => { COM = null; UI().refresh(); } } : { icon: '👥', t: 'Levar alguém', s: B.used('fp_leva') >= 3 ? 'Vocês já foram bastante este ano' : 'Um joga, o outro tenta passar', go: true, fn: () => UI().push(verLevar) },
      { icon: '🏆', t: 'Recordes da família', s: f.anc.length ? 'Inclusive de quem já não joga' : 'Quem jogou o quê, e quanto', go: true, fn: () => UI().push(verRecordes) },
      f.n ? { icon: f.rv ? '📷' : '❔', t: 'Quem é VOV?', s: f.rv ? rotVov(f) : n1 ? `Primeiro lugar em ${n1} de 6 máquinas` : `Pergunte ${d.g === 'f' ? 'à' : 'ao'} ${d.t}`, fn: () => UI().act(pergunta) } : null,
      { icon: '⌨️', t: 'Suas iniciais', r: f.i, fn: () => UI().act(iniciais) },
      { icon: '🚪', t: 'Salão dos fundos', s: `${antigas()} máquinas mais antigas`, go: true, fn: () => UI().push(() => Object.assign((M3.verFliper || M2.viewArcade)(), { title: 'Salão dos fundos' })) }
    ].filter(Boolean),
    mount: liga
  };
};
FP.abre = () => { COM = null; UI().push(ver); };

// a linha do menu continua a mesma: a partir dos 7 anos ela abre o salão da frente
{
  const d = ((B.MENU && B.MENU.fun) || []).find(x => x && x.id === 'm2_fun');
  if (d && !d._fp) {
    d._fp = true; const i0 = d.item;
    d.item = function (G) {
      const out = [].concat(i0.apply(this, arguments) || []), f = out.find(x => x && /^Fliperama/.test(x.t || ''));
      if (f && G.me.age >= 7) { const n = G.fp && G.fp.b ? Object.keys(G.fp.b).length : 0; f.fn = FP.abre; f.s = n ? `Seus recordes e os da família, ficha ${B.fmt(preco())}` : `Seis máquinas na frente, ficha ${B.fmt(preco())}`; }
      return out;
    };
  }
}

// ======================================================================
// O ANO: VOV volta por um ponto; parente pede revanche
// ======================================================================
const REV = [
  (n, p, a, b) => `${B.cap(nm(p))} voltou ao fliperama sem avisar e retomou o lugar ${n}: ${nf(a)} a ${nf(b)}.`,
  (n, p, a, b) => `O recorde ${n} voltou para ${nm(p)}, por ${nf(a - b)}. Você soube por uma foto borrada da tela.`,
  (n, p, a, b) => `${B.cap(nm(p))} passou você ${n}. Deixou um bilhete na máquina: “${nf(a)}. Beijo.”`,
  (n, p) => `${B.cap(nm(p))} disse que ia comprar pão e voltou duas horas depois, sem pão e em cima de você ${n}.`
];
B.on('afterYear', G => {
  G = G || B.G; const f = G && G.fp; if (!f || !f.n || G.dead) return;
  const k = volta(G);
  if (k) { B.log(fp('vov_volta', [`Alguém foi ao fliperama. VOV está um ponto acima de você ${NO[k]}.`, `${dono(G).t} mandou recado: VOV voltou ${NO[k]}. Um ponto. Só um.`, `Você perdeu o primeiro lugar ${NO[k]}. VOV fez ${nf(f.v[k][0])}, que é o seu recorde mais um.`]), 'big'); return; }
  const r = f.rev; if (!r) return;
  if (G.year - r[2] > 4) { f.rev = null; return; }
  const p = achaNpc(G, r[1]), g = NO[r[0]]; if (!p || !p.alive || p.age > 92 || G.year <= r[2] || !f.b[r[0]] || Math.random() > 0.4) return;
  B.cor({ k: 'fp_rev', p: 1.2, fn: () => { const L = f.g[r[0]] || [], x = L.find(q => q[0] === p.id), b = f.b[r[0]], a = b + (['lou', 'bex'].includes(r[0]) ? 5 : r[0] === 'man' ? 10 : B.rand(2, 9)); if (!x || a >= vov(f, r[0])) { f.rev = null; return ''; } x[1] = a; f.rev = null; return fp('revanche', REV.map(t => t(g, p, a, b))); } });
}, 40);

// ======================================================================
// QUEM HERDA A VIDA HERDA A TABELA
// ======================================================================
B.on('newLife', (G, legado, old) => {
  COM = null;
  if (!legado || !old || !old.fp || !old.fp.n) return;
  try {
    const v = old.fp, f = st(G); f.v = v.v || {}; f.q = num(v.q); // a família já ouviu essas pistas
    f.anc = (v.anc || []).concat([{ n: old.me.first, g: old.me.g, i: v.i || tres(old.me.first), b: v.b || {} }]).slice(-5);
    if (v.rv) f.rv = { k: Math.min(4, num(v.rv.k) + 1), g: v.rv.g, n: v.rv.n };
    for (const k of K) { const L = []; for (const [id, p] of (v.g && v.g[k]) || []) { const a = old.npcs.find(q => q && q.id === id), n = a && G.npcs.find(q => q && q.first === a.first && q.last === a.last && q.g === a.g); if (n) L.push([n.id, p]); } if (L.length) f.g[k] = L; }
  } catch (e) { console.error('fp heranca', e); }
}, 70);

// ======================================================================
// NA TELA DE MORTE: uma linha
// ======================================================================
if (Array.isArray(B.DEATH)) B.DEATH.push({ id: 'fp', order: 83, html: G => {
  const f = G && G.fp; if (!f || !f.n || !f.b) return '';
  const L = K.filter(k => f.b[k]).map(k => { const T = tabela(k); return { k, l: lugar(T) || 99, p: f.b[k] }; }).sort((a, b) => a.l - b.l); if (!L.length || L[0].l > 6) return '';
  const a = L[0], pri = L.filter(x => x.l === 1).length;
  return `<div class="zap-death">🕹️ <b>${esc(f.i)}</b>: ${pri > 1 ? `primeiro lugar em ${pri} máquinas do fliperama` : `${a.l}º lugar ${esc(NO[a.k])}, com ${nf(a.p)} pontos`}. ${f.d && Object.values(f.d).some(Boolean) ? 'Numa delas, ficou em segundo porque quis.' : 'As letras continuam lá.'}</div>`;
} });

// ======================================================================
// EVENTOS QUE JÁ EXISTIAM E AGORA SE JOGAM
// ======================================================================
const META = { lou: [70, 170], man: [50, 130], oni: [110, 210], sum: [32, 85], bex: [70, 180], mos: [220, 600] };
FP.joga = async k => {
  const off = M3.off ? M3.off() : !!(B.meta.settings.fast || B.meta.settings.minis === false), f = B.mini && B.mini['fp_' + k];
  if (off || typeof f !== 'function') return { q: 1, auto: true };
  try { const r = await f({ meta: META[k] }); if (typeof r === 'number') return { q: Math.max(0, Math.min(2, Math.round(r))) }; return r || { q: 1, auto: true }; } catch (e) { console.error('fp evento', e); return { q: 1, auto: true }; }
};
const evDe = id => (B.EVENTS || []).find(e => e && e.id === id);
const troca = (id, re, w) => { const e = evDe(id), c = e && (e.choices || []).find(x => x && typeof x.t === 'string' && re.test(x.t)); if (c && c.fx && !c.fx._fp) { const f0 = c.fx; c.fx = w(f0); c.fx._fp = true; } };
const bom = t => ({ t, c: 'good' }), mau = t => ({ t, c: 'bad' });
troca('rz_onibus_lotado', /Tetris/, f0 => async function (...a) {
  const r = await FP.joga('oni'); if (r.auto) return f0.apply(this, a);
  if (r.q === 2) { B.stat('hap', 5); return bom(fp('ev_oni2', ['Você entrou, e um bolo de aniversário veio parar na sua mão. Chegou inteiro, com vela acesa. A dona cortou o primeiro pedaço ali mesmo, no ponto.', 'Um bolo atravessou o ônibus de mão em mão e parou na sua. Você viajou vinte minutos sem piscar. O cobrador puxou os aplausos.'])); }
  if (r.q === 1) { B.stat('hap', 2); return fp('ev_oni1', ['Você se encaixou com um bolo alheio no colo. Desceu com cobertura na manga e a consciência quase limpa.', 'O bolo que puseram na sua mão chegou, só que com outro formato. A dona disse que assim cabia melhor na caixa.']); }
  B.stat('hap', -2); return mau(fp('ev_oni0', [`Puseram um bolo de aniversário na sua mão, e o ônibus freou. Você desceu dois pontos antes, por educação.`, 'O bolo de alguém voou da sua mão para o cabelo de outro alguém. Cantaram parabéns para os dois.']));
});
troca('a_sogra_almoco', /lavar a louça/, f0 => async function (G, c) {
  const r = await FP.joga('lou'); if (r.auto) return f0.apply(this, arguments);
  if (r.q === 1) { await f0.apply(this, arguments); return bom(fp('ev_lou1', ['A pilha desceu inteira, mas desceu para dentro da pia. A sogra disse que chama isso de enxágue.', 'Desabou tudo e não quebrou nada. A sogra bateu na mesa de madeira, depois bateu no seu ombro.', 'Você lavou até as panelas de 1987. A pilha caiu no último prato, e a sogra achou digno.'])); }
  if (r.q === 2) { B.bond(c.p, 8); B.stat('karma', 2); B.stat('hap', 2); return bom(fp('ev_lou2', ['Você empilhou a louça até perto do teto sem lascar um pires. A sogra tirou foto e mandou para o grupo, sem legenda, que é o maior elogio dela.', 'A pilha ficou tão alta que a sogra chamou a vizinha para ver. Depois as duas ficaram sem coragem de tirar o primeiro prato.'])); }
  B.bond(c.p, -2); B.stat('hap', -2); return mau(fp('ev_lou0', ['A travessa do enxoval foi ao chão. A sogra disse que não era nada e varreu em silêncio, caco por caco, olhando para você.', 'Quebraram três peças. A sogra contou quatro.']));
});
troca('ol_feira', /pastel/, f0 => async function (...a) {
  const r = await FP.joga('sum'); if (r.auto) return f0.apply(this, a);
  if (r.q === 2) { B.stat('hap', 8); return bom(fp('ev_sum2', ['Você atravessou a feira inteira atrás de um abacaxi, sem um único “oi, sumido”. O pastel chegou quente.', 'Nenhum conhecido viu você. O feirante quis saber por que o abacaxi estava ofegante.'])); }
  if (r.q === 1) { await f0.apply(this, a); return fp('ev_sum1', ['Um conhecido quase viu você, mas ficou na dúvida e acenou para o abacaxi. O pastel ainda estava morno.', 'Você chegou ao pastel com um “oi, sumido” só, e resolveu com um aceno. O caldo de cana desceu como prêmio.']); }
  B.stat('hap', 1); return fp('ev_sum0', ['Você parou para um oi de um minuto. O pastel esfriou, o caldo de cana esquentou e agora você sabe tudo sobre a reforma de um banheiro.', `Reconheceram você na primeira barraca. Foram quarenta minutos de assunto e nenhum pastel.`]);
});
{
  const e = evDe('sc_aniversario_prof');
  if (e && Array.isArray(e.choices) && !e._fp) {
    e._fp = true; e.choices.push({ t: 'Cuidar das bexigas', fx: async (G, c) => {
      const r = await FP.joga('bex'), n = c && c.pf ? B.cap(c.pf.n) : 'A turma', q = r.auto ? B.pick([1, 1, 2, 0]) : r.q;
      if (q === 2) { B.stat('hap', 6); return bom(fp('ev_bex2', [`Nenhuma bexiga caiu. ${n} entrou, viu tudo no alto e chorou antes do parabéns.`, 'Você manteve as bexigas no ar até a porta abrir. A turma pediu que você cuidasse da próxima festa, do lanche e da chamada.'])); }
      if (q === 1) { B.stat('hap', 4); return fp('ev_bex1', ['Metade das bexigas chegou viva à hora do parabéns. A outra metade virou efeito sonoro.', `As que sobraram fizeram bonito. ${n} guardou uma na gaveta até murchar.`]); }
      B.stat('hap', 1); return fp('ev_bex0', ['Estouraram todas antes da hora. A surpresa acabou sendo o susto.', 'As bexigas foram caindo uma por uma, com a turma escondida, em silêncio, contando.']);
    } });
  }
}

// ======================================================================
// CONVITE NO DIÁRIO E CONQUISTAS
// ======================================================================
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({
  id: 'fliperama', de: ['fun', 'm2_fun'], tela: /^Fliperama/, ja: G => !!(G.fp && G.fp.n), ok: G => (G.me.age < 7 || G.me.age > 80 ? 0 : G.me.age < 16 ? 3 : G.me.age < 46 ? 2 : 1),
  t: [G => { const p = B.parents().filter(x => !x.away)[0]; return p ? `${B.cap(seu(p))} voltou do fliperama com cara de quem perdeu por pouco e pediu segredo.` : ''; },
    G => { const p = B.npcs(['irmao', 'melhoramigo', 'amigo'])[0]; return p ? `${B.first(p)} contou que tem três letras em primeiro lugar em todas as máquinas do fliperama, e que ninguém sabe de quem são.` : ''; },
    () => 'O fliperama do bairro trocou seis máquinas e manteve o banquinho.']
});
if (B.sys.ach && Array.isArray(B.sys.ach.ALL)) [
  { id: 'fp_vov', icon: '📷', n: 'Só cabiam três letras', d: 'Descubra quem é VOV', chk: G => !!(G && G.fp && G.fp.rv && G.fp.rv.k === 1) },
  { id: 'fp_deixa', icon: '🕯️', n: 'Um ponto abaixo', d: 'Deixe em primeiro o recorde de alguém que já morreu', chk: G => !!(G && G.fp && G.fp.d && Object.values(G.fp.d).some(Boolean)) },
  { id: 'fp_seis', icon: '🕹️', n: 'Seis fichas', d: 'Tenha recorde nas seis máquinas da frente do fliperama', chk: G => !!(G && G.fp && G.fp.b && K.every(k => G.fp.b[k])) }
].forEach(a => { if (!B.sys.ach.ALL.some(x => x.id === a.id)) B.sys.ach.ALL.push(a); });
Object.assign(FP, { st, semeia, revela, volta, depois, NO, META, DESGASTE });
})();
