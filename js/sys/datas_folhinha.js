/* BoboLife — a folhinha (prefixo dt_): a retrospectiva, em folhas de arrancar. DEPOIS de datas.js. Sai de vidas.js e das lápides.
   DT.folhinha(tudo): tudo = todas as vidas ("As suas vidas"); sem isso, as do ano (26/12 a 6/1, na capa).
   B.meta.dt.b2027 = [vidas, anos] que já existiam no começo do ano, para não contar as dobradas de antes; f2026 = já abriu a daquele ano, e a plaquinha cede a vez ao de hoje (js/sys/hoje.js). */
'use strict';
(function () {
const B = window.B, DT = B && B.sys && B.sys.datas, CL = B && B.sys && B.sys.vidas;
if (!DT || !CL || !CL.X) return;
const X = CL.X, COD = X.COD, UI = () => B.ui, esc = s => B.esc(String(s)), nm = n => B.num(n), pl = (n, a, b) => (n === 1 ? a : b), qt = (n, a, b) => `${nm(n)} ${pl(n, a, b)}`, NV = n => qt(n, 'vida', 'vidas');
const conta = L => { const m = new Map(); for (const x of L) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
const soma = (L, f) => L.reduce((s, r) => s + f(r), 0);
// a cara da lápide ou, se ela já se apagou, uma sorteada sempre igual
const gente = DT.gente = r => { const l = CL.lapide(r); return { id: 'dt' + r.h, first: r.n, g: r.g, age: Math.min(r.a, 92), alive: true, bond: 95, hap: 95, rel: 'amigo', av: (l && l.av) || B.sys.daily.withSeed('dt' + r.h, () => B.avGen()) }; };
const linha = DT.linha = r => CL.linha(r, new Set());

// OS DADOS: as vidas do ano, ou todas
const T0 = Date.UTC(2026, 0, 1), bloco = y => (Date.UTC(y, 0, 1) - T0) / 6e5;
DT.marcaAno = h => { if (h && h.y > 2026 && !DT.M()['b' + h.y] && DT.vidas().length) DT.grava('b' + h.y, [CL.total(), CL.contas().anos]); };
const dados = DT.dados = tudo => {
  const h = DT.hoje(), ano = h ? (h.m === 1 ? h.y - 1 : h.y) : 2026, V = DT.vidas(), z = CL.contas(), deus = CL.vidas().length - V.length; if (!V.length) return null;
  let L = V, N = CL.total() - deus, anos = z.anos - soma(CL.vidas().filter(r => r.mk === 'g'), r => r.a), todas = true;
  if (!tudo) {
    const fim = bloco(ano + 1), D = V.filter(r => r.o < fim && (ano === 2026 || r.o >= bloco(ano))), dep = V.filter(r => r.o >= fim), b = ano === 2026 ? [0, 0] : DT.M()['b' + ano];
    if (!D.length) tudo = true; else if (D.length < V.length) { L = D; todas = false; N = Array.isArray(b) ? Math.max(D.length, N - b[0] - dep.length) : D.length; anos = N === D.length ? soma(D, r => r.a) : anos - b[1] - soma(dep, r => r.a); }
  }
  const cargos = new Set(L.flatMap(r => r.jobs)), D = { L, N, anos, ano, tudo, y: h ? h.y : ano, cargos: cargos.size, velhas: L.filter(r => r.pc).length, pais: new Set(L.flatMap(r => r.p)).size };
  D.cas = todas ? z.cas : soma(L, r => r.cas); D.filhos = todas ? z.filhos : soma(L, r => r.kids); D.maos = todas ? z.maos : soma(L, r => r.s.length); return D;
};

// AS FOLHAS: { g: o número grande, u: do quê, t: o que se diz, av: uma cara, li: lista }
const EPOCA = [[2011, 'Dá uma infância. Já é alguma coisa.'], [1994, 'Ainda dava para alugar filme.'], [1950, 'Antes do real.'], [1876, 'Antes da televisão no Brasil.'], [1822, 'Antes do telefone. Que paz.'], [1700, 'Antes da Independência.'], [1500, 'Antes de existir piano.'], [0, 'Antes das caravelas.']];
const fAnos = D => {
  if (D.N === 1) { const r = D.L[0]; return { av: gente(r), g: r.a, u: pl(r.a, 'ano, numa vida só', 'anos, numa vida só'), t: `${r.n}. ${linha(r)}` }; }
  const q = D.y - D.anos, f = EPOCA.find(e => q > e[0]);
  return { g: nm(D.anos), u: 'anos vividos', t: f ? `Em fila, as suas ${NV(D.N)} começam em ${q}. ${f[1]}` : `Em fila, as suas ${NV(D.N)} começam antes do ano 1. A conta foi feita duas vezes.` };
};
const fLonga = D => {
  if (D.N < 2) return null; const o = D.L.slice().sort((a, b) => b.a - a.a), r = o[0], c = o[o.length - 1];
  return { av: gente(r), g: r.a, u: `anos, a vida mais longa`, t: `${r.n}. ${linha(r)}${c !== r && c.a >= 18 && c.a < r.a ? ` A mais curta foi a de ${c.n}, com ${c.a}.` : ''}` };
};
const nomeJob = (c, L) => { const d = CL.figDe(c), j = B.JOBS.find(q => CL.cod('j', q.id) === c); return j ? (L.every(r => r.g === 'f') ? B.fem(j.name) : j.name) : X.F.r[d[1]][1]; };
const fOficio = D => {
  const top = conta(D.L.flatMap(r => r.jobs))[0], ramos = conta(D.L.flatMap(r => [...new Set(r.jobs.map(c => (CL.figDe(c) || [])[1]))].filter(i => i >= 0)))[0];
  if (!top) return D.velhas ? null : { g: 0, u: 'empregos', t: 'A carteira de trabalho continua novinha. Serve de lembrança.' };
  const rep = (n, nome, i) => ({ g: n + '×', u: nome, t: `${X.F.r[i][2]} Foi assim em ${n} das suas ${NV(D.N)}.` });
  if (top[1] > 1) { const Q = D.L.filter(r => r.jobs.includes(top[0])); return rep(top[1], nomeJob(top[0], Q), CL.figDe(top[0])[1]); }
  if (ramos && ramos[1] > 1) return rep(ramos[1], X.F.r[ramos[0]][1], ramos[0]);
  const r = D.L.slice().sort((a, b) => b.jobs.length - a.jobs.length)[0], L = r.jobs.slice(0, 3).map(c => nomeJob(c, [r]).toLowerCase());
  return { g: D.cargos, u: pl(D.cargos, 'profissão', 'profissões') + (D.velhas ? ' na estante' : ''), t: `${r.n} foi ${L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0]}. ${L.length > 1 ? 'O currículo não explica a ordem.' : 'E não falava de outra coisa.'}` };
};
const BEST = [
  [r => r.m === 'azeitona', '🫒', 'Uma azeitona', r => `${r.n}, aos ${r.a}. Tinha caroço. Estava escrito no pote.`],
  [r => r.m === 'aventura', '🪂', '“Olha isso”', r => `Foram as últimas palavras de ${r.n}, aos ${r.a}.`],
  [r => r.m === 'casa', '🧼', 'O tapete do banheiro', r => `${r.n} confiou nele por ${r.a} anos.`],
  [r => r.m === 'espaco', '🛰️', 'A passagem só de ida', r => `${r.n} foi ao espaço e deixou a volta para resolver lá.`],
  [r => r.m === 'raio', '⚡', 'Ver a chuva de perto', r => `${r.n}, aos ${r.a}. A árvore era a mais alta do lugar.`],
  [r => r.cas >= 3, '💍', r => `Casar ${r.cas} vezes`, r => `${r.n} tinha certeza. Nas ${r.cas}.`],
  [r => r.tem.fuga, '🥄', 'A colher', r => `${r.n} cavou a saída da cadeia com ela. O refeitório ainda cobra.`],
  [r => r.tem.preso, '⛓️', 'Achar que ninguém viu', r => `${r.n} foi em cana. Tinha câmera.`],
  [r => r.w < 0, '📆', 'Parcelar', r => `${r.n} se foi devendo ${B.fmt(-r.w)}. Sem juros, dizia o cartaz.`],
  [r => r.tem.vilao, '😈', 'Rir na janela', r => `${r.n} fazia de propósito.`]
];
const fBest = D => { for (const [q, i, u, t] of BEST) { const r = D.L.find(q); if (r) return { av: gente(r), g: i, u: typeof u === 'function' ? u(r) : u, t: t(r), alto: 'A maior besteira' }; } return { g: 0, u: 'besteiras', t: 'Nenhuma no papel. Ou você esconde bem.', alto: 'A maior besteira' }; };
const REL = { mae: 'mãe', pai: 'pai', conjuge: 'amor', noivo: 'amor', namorado: 'amor', amigo: ['amigo', 'amiga'], rival: 'rival', filho: ['filho', 'filha'], avo: ['avô', 'avó'], irmao: ['irmão', 'irmã'], neto: ['neto', 'neta'] };
const rel = e => { const x = e.pt ? String(e.pt).toLowerCase() : REL[e.r] || 'conhecido'; return Array.isArray(x) ? x[e.g === 'f' ? 1 : 0] : x; };
const caraDe = e => (e.pt ? null : { id: 'dt' + e.n, first: e.n, g: e.g, age: 40, alive: true, bond: 95, rel: 'amigo', av: e.av });
const fQuem = D => {
  const m = new Map(), E = [], poe = (n, e, r) => { if (!m.has(n)) m.set(n, []); const q = m.get(n); if (!q.some(x => x.r === r)) q.push({ e, r }); };
  for (const r of D.L) { const l = CL.lapide(r), e = l && l.el && Array.isArray(l.el.e) ? l.el.e : []; for (const x of e) if (x && x.n) { poe(x.n, x, r); E.push([x, r, l.el]); } poe(r.n, null, r); }
  const top = [...m].filter(x => x[1].length > 1 && x[1].some(q => q.e)).sort((a, b) => b[1].length - a[1].length)[0];
  if (top) {
    const pa = conta(top[1].map(q => (q.e ? rel(q.e) : 'você'))), f = pa.slice(0, 4).map(([p, n], i) => (i ? (n > 1 ? `Em outras ${n}, ${p}.` : `Em outra, ${p}.`) : n > 1 ? `Em ${n} vidas foi ${p}.` : `Numa vida foi ${p}.`)), e = top[1].find(q => q.e && !q.e.pt) || top[1].find(q => q.e);
    return { av: caraDe(e.e), g: top[1].length + '×', u: top[0], t: `${f.join(' ')} ${pa.length > 1 ? 'Coincidência de cartório.' : 'Alguém escolhe sempre o mesmo nome.'}` };
  }
  const fica = E.filter(([x]) => /^(mae|pai|irmao|filho|pet|avo)$/.test(x.r)).map(([x, r, l]) => [x, r, (x.x == null ? l.a : x.x) - Math.max(0, x.d || 0)]).sort((a, b) => b[2] - a[2])[0];
  if (fica && fica[2] > 4) return { av: caraDe(fica[0]), g: fica[2], u: `anos com ${fica[0].n}`, t: `${B.cap(rel(fica[0]))} de ${fica[1].n}. Ninguém ficou por perto tanto tempo.` };
  const n = conta(D.L.map(r => r.n))[0]; return n && n[1] > 1 ? { g: n[1] + '×', u: n[0], t: `Foi o seu nome em ${n[1]} vidas. Combina com você.` } : null;
};
const onibus = n => (n >= 40 ? 'Precisa de dois ônibus.' : n >= 12 ? 'Dá para fechar um ônibus.' : n >= 5 ? 'Uma van resolve.' : 'Cabe todo mundo no carro.');
const fAmor = D => {
  if (D.velhas && !(D.cas && D.filhos)) return null; // vida de antes da estante não contava tudo: dela não se diz “nenhum”
  const f = D.filhos ? `E ${qt(D.filhos, 'filho', 'filhos')}. ${onibus(D.filhos)}` : 'Filho, nenhum. O sofá está inteiro.';
  if (D.cas) return { g: D.cas, u: pl(D.cas, 'casamento', 'casamentos'), t: `${D.cas > D.N ? 'Deu mais de um por vida. ' : ''}${f}` };
  return D.filhos ? { g: D.filhos, u: pl(D.filhos, 'filho', 'filhos'), t: `Casamento, nenhum. ${onibus(D.filhos)}` } : { g: 0, u: 'casamentos', t: 'E nenhum filho. O controle remoto passou bem.' };
};
const fJeito = D => {
  if (D.N < 2) return null; let f = null; for (const c of X.CAPAS) { let t = ''; try { t = CL.frase(c.k); } catch (e) { } if (t && (!f || CL.M().f[c.k] < 100)) { f = { g: 'Você', u: 'sem perceber', t }; if (CL.M().f[c.k] < 100) break; } } return f;
};
const fNunca = D => {
  const A = CL.album().fig, L = []; for (const k of 'rpsadx') X.F[k].forEach((f, i) => { if (f[3] && !A[k][i]) L.push([k, f, ((X.RARO || {})[k] || [])[i] || 0]); }); if (L.length < 3) return null;
  const o = [], u = {}; for (const x of L.sort((a, b) => b[2] - a[2])) { if ((u[x[0]] = (u[x[0]] || 0) + 1) < 2) o.push(x); if (o.length > 2) break; }
  if (D.velhas) return { g: L.length, u: 'figurinhas em branco', li: o.map(x => `${x[1][0]} ${x[1][1]}`), t: 'No álbum das suas vidas. Ele espera.' };
  return { g: L.length, u: D.N > 1 ? 'coisas que ninguém fez' : 'coisas ficaram para depois', li: o.map(x => `${x[1][0]} ${D.N > 1 ? 'Nenhuma' : 'Não'} ${x[1][3]}.`), t: D.N > 1 ? `Em ${NV(D.N)}. É só um comentário.` : 'Cabem em outra vida.' };
};
const titulo = D => {
  const L = D.L, n = L.length, q = f => L.filter(f).length, med = Math.round(D.anos / D.N), o = [], bota = (p, t, r) => o.push([p, t, r]), f = (c, alvo, t, r) => { if (c > 1) bota(c / n / alvo, t, r); };
  let c = q(r => /^(azeitona|raio|aventura|casa|espaco)$/.test(r.m)); f(c, 0.35, 'Pesadelo de seguradora', `${c} vidas acabaram de um jeito que o corretor pediu para repetir.`);
  c = q(r => r.tem.preso); f(c, 0.35, 'Cliente da delegacia', `${c} vidas com passagem. O delegado já sabe como você gosta do café.`);
  if (D.cas > 2) bota(D.cas / D.N / 1.5, 'Patrimônio do cartório', `${D.cas} casamentos em ${NV(D.N)}. A caneta de lá já é sua.`);
  if (D.filhos > 3) bota(D.filhos / D.N / 3.2, 'Fábrica de sobrenome', `${D.filhos} filhos em ${NV(D.N)}. A lista de presentes tem índice.`);
  c = q(r => r.w < 0); f(c, 0.3, 'Lenda do boleto vencido', `${c} vidas terminaram devendo. Os boletos mandam lembranças.`);
  c = q(r => r.fam >= 5); f(c, 0.3, 'Celebridade de padaria', `${c} vidas famosas. O pão continuou o mesmo.`);
  if (D.pais > 3) bota(D.pais / Math.max(6, D.N * 0.9), 'Passaporte sem folha', `${D.pais} países. O chinelo foi a todos.`);
  c = q(r => r.fixo && r.a > 40); f(c, 0.75, 'Raiz de calçada', `${c} vidas inteiras na cidade em que nasceram. O asfalto já tem a sua forma.`);
  if (D.cargos > 5) bota(D.cargos / D.N / 3.5, 'Currículo em três volumes', `${D.cargos} profissões diferentes. O RH desistiu de perguntar.`);
  if (D.N > 1) { bota((med - 68) / 18, 'Teimosia com firma reconhecida', `Média de ${med} anos por vida. Os médicos tentaram avisar.`); bota((55 - med) / 15, 'Vida em edição de bolso', `Média de ${med} anos por vida. Deu para o essencial.`); }
  c = q(r => r.tem.santo); f(c, 0.35, 'Gente boa com testemunha', `${c} vidas sem um inimigo. Suspeito, mas bonito.`);
  c = q(r => r.sonho); f(c, 0.6, 'Palavra cumprida', `${c} vidas realizaram o sonho. Alguém devia estudar isso.`);
  const m = o.sort((a, b) => b[0] - a[0])[0]; if (m && m[0] >= 0.75) return [m[1], m[2]];
  return D.N === 1 ? ['Primeira edição', 'Uma vida na estante. O resto do espaço o gato está usando.'] : ['Gente como a gente, várias vezes', `${NV(D.N)} e nenhum exagero. É mais raro do que parece.`];
};
const numeros = D => [[D.anos, pl(D.anos, 'ano', 'anos')], [D.N, pl(D.N, 'vida', 'vidas')]].concat(D.velhas > D.L.length / 5 ? [] : [[D.filhos, pl(D.filhos, 'filho', 'filhos')], [D.cargos, pl(D.cargos, 'profissão', 'profissões')], [D.cas, pl(D.cas, 'casamento', 'casamentos')], [D.pais, pl(D.pais, 'país', 'países')], [D.maos, 'habilidades']].filter(x => x[0] > 0).slice(0, 2));
const PE = ['Amanhã: vence alguma coisa.', 'Lua minguante. Bom para cortar gastos.', 'Quem guarda esquece onde.', 'Dia bom para devolver potes.', 'Previsão: sol, com pancadas de família.', 'Lua nova. Igual à outra.', 'Telefone útil: o do chaveiro.'];
const folhas = DT.folhas = D => {
  const extra = [fJeito(D), fAmor(D)].filter(Boolean), F = [fAnos(D), fLonga(D), fOficio(D), fBest(D), fQuem(D), extra[0], fNunca(D)].filter(Boolean); if (F.length < 6 && extra[1]) F.splice(F.length - 1, 0, extra[1]);
  const [t, r] = titulo(D); return F.concat({ fim: 1, u: t, t: r, n: numeros(D) });
};

// NA PAREDE DA COZINHA
const I = '#1e1b2e';
const paisagem = DT.paisagem = '<rect width="320" height="100" fill="#8fd3e8"/><circle cx="252" cy="30" r="17" fill="#ffc83d"/><path d="M0 64Q50 22 104 58T214 52T320 60V100H0Z" fill="#6bb27c"/><path d="M0 78Q80 56 170 78T320 74V100H0Z" fill="#3f9a63"/><path d="M196 100Q176 88 206 82T232 72L240 73Q232 86 222 90T232 100Z" fill="#bfe9f5"/><path d="M58 60H100V84H58Z" fill="#fff8e6"/><path d="M52 62L79 42L106 62Z" fill="#d9534f"/><path d="M73 70H85V84H73Z" fill="#8a5a34"/><path d="M90 42V52" stroke="#d9534f" stroke-width="6"/><path d="M90 38Q84 30 92 24T90 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M284 82Q280 58 288 40" fill="none" stroke="#8a5a34" stroke-width="5"/><path d="M288 40Q272 30 262 42Q276 38 288 40Q286 26 272 22Q286 28 288 40Q296 24 308 28Q294 30 288 40Q304 34 312 46Q300 38 288 40Z" fill="#1f7a4a" stroke="#1f7a4a" stroke-width="3" stroke-linejoin="round"/>';
B.css(`
.dt-par{--dt-f:#cfe6dd;--dt-z:#fff9;background-image:linear-gradient(var(--dt-z) 2px,transparent 2px),linear-gradient(90deg,var(--dt-z) 2px,transparent 2px);background-size:46px 46px;background-position:50% 0}
.dt-fo{width:100%;max-width:316px;flex:none;position:relative;margin:auto auto 0}
.dt-qu{position:relative;border:3px solid var(--ink);border-radius:12px 12px 0 0;overflow:hidden;background:#8fd3e8}.dt-qu svg{display:block;width:100%;height:auto}.dt-qu b{display:block;background:var(--ink);color:#ffc83d;font:600 13px/1 var(--f-t);letter-spacing:.4px;padding:5px 4px 6px;--tg:0}
.dt-pg{position:absolute;left:50%;top:7px;width:11px;height:11px;margin-left:-6px;border-radius:50%;background:#6f6a80;box-shadow:0 0 0 2.5px var(--ink),2px 3px 0 2px #0003;z-index:1}
.dt-bl{position:relative;display:grid}
.dt-fl{grid-area:1/1;min-height:326px;border:3px solid var(--ink);border-top-width:0;border-radius:0 0 8px 8px;background:#fffdf4;color:var(--ink);padding:13px 16px 9px;display:flex;flex-direction:column;align-items:center;touch-action:pan-y;transform-origin:50% 0}
.dt-fl.dt-cai{animation:dt-cai .6s cubic-bezier(.4,.1,.8,.6) both;pointer-events:none;z-index:2}
@keyframes dt-cai{20%{transform:translate(var(--dt-x,6px),4px) rotate(3deg)}100%{transform:translate(calc(var(--dt-x,6px)*9),105vh) rotate(26deg)}}
.dt-to{width:100%;display:flex;justify-content:space-between;gap:8px;font:600 14px/1.2 var(--f-t);color:#5d5769}
.dt-g{display:flex;align-items:center;justify-content:center;gap:14px;flex:1;min-height:104px}.dt-g strong{font:700 84px/1 var(--f-t);color:#c4291f;letter-spacing:-2px}.dt-g strong.m{font-size:62px}.dt-g strong.e{font-size:66px;--tg:0}
.dt-ca{width:84px;height:84px;border-radius:50%;overflow:hidden;background:#dff1ea;box-shadow:0 0 0 3px var(--ink);flex:none}.dt-ca>*{width:100%;height:100%;display:block}
.dt-fl h3{font:600 23px/1.15 var(--f-t);margin:2px 0 7px;text-wrap:balance}.dt-fl p{font-size:16.5px;margin:0 0 10px}
.dt-fl ul{list-style:none;margin:0 0 6px;padding:0;font-weight:800;font-size:16px;line-height:1.35;text-align:left}.dt-fl li{margin:0 0 5px}
.dt-pe{width:100%;border-top:1.5px dashed #b9b19a;margin-top:auto;padding-top:7px;font:700 13.5px/1.3 var(--f-b);color:#5d5769}
.dt-ns{display:grid;grid:auto/auto-flow 1fr;gap:6px;width:calc(100% + 12px);margin:0 0 9px}.dt-ns span{border:2px solid var(--ink);border-radius:9px;padding:5px 0;font-weight:800;font-size:11px;line-height:1.2;--tg:.1}.dt-ns b{display:block;font:700 23px/1.05 var(--f-t);color:#c4291f}[data-texto] .dt-ns{grid:auto/1fr 1fr}[data-texto] .dt-ns>:last-child:nth-child(odd){grid-column:1/-1}
.dt-fl.fim h3{font-size:27px;margin:auto 0 7px}.dt-cs{display:flex;justify-content:center;margin:9px 0 2px}.dt-cs .dt-ca{width:50px;height:50px}.dt-cs .dt-ca+.dt-ca{margin-left:-11px}
.dt-par .dt-bts{margin:28px auto;gap:2px}.dt-par .btn.liso{color:inherit;border:0;min-height:44px;font-size:16px}
.dt-im~.dt-bts.dt-bts{gap:10px}.dt-im{width:100%;max-width:290px;border-radius:12px;border:3px solid var(--ink);user-select:auto;-webkit-user-select:auto}
:root[data-theme=dark] .dt-par{--dt-f:#22393a;--dt-z:#fff1;color:#fff}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .dt-par{--dt-f:#22393a;--dt-z:#fff1;color:#fff}}
@media(max-height:660px){.dt-qu svg{margin:-20px 0 0}.dt-g{min-height:92px}.dt-fl{min-height:312px}.dt-par .dt-bts{margin:26px auto 0}}
@media(max-height:740px){[data-texto] :is(.dt-qu svg,.dt-pg,.dt-pe,.dt-fl li:nth-child(3)){display:none}[data-texto] .dt-g{min-height:80px}[data-texto] .dt-g strong{font-size:58px}[data-texto] .dt-fl{min-height:300px}}
@media(max-height:660px){[data-texto] .dt-cs{margin:10px 0 0}[data-texto] .dt-cs .dt-ca{width:38px;height:38px}[data-texto] .dt-fl.fim h3{font-size:23px;margin-bottom:4px}[data-texto] .dt-fl.fim p{margin-bottom:6px}[data-texto] .dt-ns{margin-bottom:2px}[data-texto] .dt-ns span{padding:1px 0}}
@media(max-height:860px){[data-texto="2"] .dt-pe{display:none}[data-texto="2"] .dt-g{min-height:80px}}
`);
const cara = p => `<span class="dt-ca" aria-hidden="true">${B.avatar(p)}</span>`;
const caras = D => D.L.slice(0, 5).map(gente);
const folha = (D, F, i) => {
  const f = F[i], g = String(f.g == null ? '' : f.g), emo = /\p{Extended_Pictographic}/u.test(g);
  return `<div class="dt-fl${f.fim ? ' fim' : ''}"><div class="dt-to"><span>${f.alto || (D.tudo ? 'Todas as vidas' : D.ano)}</span><span>folha ${i + 1} de ${F.length}</span></div>${f.fim ? `<div class="dt-cs">${caras(D).map(cara).join('')}</div>` : `<div class="dt-g">${f.av ? cara(f.av) : ''}<strong class="${emo ? 'e' : g.length > 4 ? 'm' : ''}">${esc(g)}</strong></div>`}<h3>${esc(f.u)}</h3>${f.li ? `<ul>${f.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p>${esc(f.t)}</p>${f.n ? `<div class="dt-ns">${f.n.map(x => `<span><b>${nm(x[0])}</b>${x[1]}</span>`).join('')}</div>` : ''}<div class="dt-pe">${f.fim ? 'A casa agradece a preferência.' : PE[i % 7]}</div></div>`;
};
DT.folhinha = (tudo, em = 0) => {
  const D = dados(tudo); if (!D) return; const F = folhas(D); let i = em, solta = 0;
  const P = DT.palco({ nome: D.tudo ? 'A folhinha das suas vidas' : `A sua folhinha de ${D.ano}`, cls: 'dt-par' }); if (!P) return;
  P.poe(`<div class="dt-fo"><i class="dt-pg"></i><div class="dt-qu"><svg viewBox="0 6 320 84" aria-hidden="true">${paisagem}</svg><b>MERCEARIA DO SEU BOBO · FIADO SÓ AMANHÃ</b></div><div class="dt-bl" aria-hidden="true">${F.map((_, k) => folha(D, F, k)).join('')}</div><div class="so-voz" aria-live="polite"></div></div><div class="dt-bts"><button type="button" class="btn primary big" data-a></button><button type="button" class="btn liso" data-c></button></div>`, '[data-a]');
  const bl = P.el.querySelector('.dt-bl'), a = P.el.querySelector('[data-a]'), c = P.el.querySelector('[data-c]'), fala = P.el.querySelector('.so-voz');
  const pinta = () => {
    const n = F.length - 1 - i, sb = []; for (let k = 1; k <= Math.min(4, n); k++) sb.push(`0 ${k * 4 - 1}px 0 -1px #fffdf4`, `0 ${k * 4}px 0 0 ${I}`);
    [...bl.children].forEach((x, k) => { if (k < F.length) { x.style.visibility = k === i ? '' : 'hidden'; x.style.boxShadow = k === i ? sb.join(',') : ''; } }); fala.textContent = `${F[i].alto || ''} ${F[i].g == null ? '' : F[i].g} ${F[i].u}. ${(F[i].li || []).join(' ')} ${F[i].t}`;
    a.textContent = n ? 'Arrancar a folha' : 'Guardar a imagem'; c.textContent = i ? 'Colar de volta' : 'Agora não';
  };
  const arranca = x => {
    if (i >= F.length - 1 || Date.now() - solta < 160) return; solta = Date.now(); DT.som('pop'); const v = bl.children[i].cloneNode(true); i++; pinta();
    if (DT.calmo()) return; v.classList.add('dt-cai'); v.style.setProperty('--dt-x', (x < 0 ? -6 : 6) + 'px'); v.style.boxShadow = 'none'; bl.appendChild(v); setTimeout(() => v.remove(), 620);
  };
  const cola = () => { if (!i) return; DT.som('tap'); i--; pinta(); };
  const puxa = f => {
    let x0 = null, dx = 0; f.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; });
    f.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6 && i < F.length - 1) { try { f.setPointerCapture(e.pointerId); } catch (er) { } f.style.transform = `translateX(${dx * 0.7}px) rotate(${dx * 0.03}deg)`; } });
    f.addEventListener('pointerup', () => { if (x0 == null) return; x0 = null; f.style.transform = ''; if (Math.abs(dx) < 7 || Math.abs(dx) > 54) arranca(dx); }); f.addEventListener('pointercancel', () => { x0 = null; f.style.transform = ''; });
  };
  a.onclick = () => { if (i < F.length - 1) arranca(6); else guarda(P, D, F[i], a); };
  c.onclick = () => { if (i) cola(); else { DT.som('tap'); P.fecha(); } };
  [...bl.querySelectorAll('.dt-fl')].forEach(puxa); pinta();
};

// A IMAGEM PARA GUARDAR
const LG = 1080, AL = 1350, FT = "Fredoka,'Trebuchet MS',sans-serif", FB = "Nunito,'Segoe UI',sans-serif";
const deSvg = (svg, w, h) => new Promise(ok => {
  let u = ''; const fim = im => { setTimeout(() => u && URL.revokeObjectURL(u), 3000); ok(im); };
  try {
    const a = svg.indexOf('<svg'), z = svg.lastIndexOf('</svg>'); if (a < 0) return fim(null); let s = svg.slice(a, z + 6); const cab = s.slice(0, s.indexOf('>'));
    s = cab.replace(/\s(width|height|xmlns)="[^"]*"/g, '').replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"`) + s.slice(cab.length);
    u = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml;charset=utf-8' })); const im = new Image(); im.onload = () => fim(im); im.onerror = () => fim(null); setTimeout(() => fim(null), 3000); im.src = u;
  } catch (e) { fim(null); }
});
const desenha = async (D, f, comCara = true) => {
  try { await Promise.race([Promise.all(['700 80px Fredoka', '700 40px Nunito'].map(s => document.fonts.load(s))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
  const G = caras(D), im = comCara ? await Promise.all([deSvg(`<svg viewBox="0 0 320 100">${paisagem}</svg>`, 1680, 525)].concat(G.map(p => deSvg(B.avatar(p), 320, 320)))) : [];
  const cv = document.createElement('canvas'); cv.width = LG; cv.height = AL; const x = cv.getContext('2d'), ret = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, borda = (a, b, w, h, l = 8) => { x.lineWidth = l; x.strokeStyle = I; x.strokeRect(a, b, w, h); };
  const texto = (s, cx, y, tam, max, c = I, fo = FT, p = 700) => { do { x.font = `${p} ${tam}px ${fo}`; tam -= 2; } while (x.measureText(s).width > max && tam > 18); x.fillStyle = c; x.fillText(s, cx, y); };
  const linhas = (s, max) => { const o = []; let l = ''; for (const w of s.split(' ')) { const t = l ? l + ' ' + w : w; if (x.measureText(t).width > max && l) { o.push(l); l = w; } else l = t; } return o.concat(l); };
  ret(0, 0, LG, AL, '#cfe6dd'); for (let k = 0; k < 10; k++) { ret(k * 135 - 70, 0, 5, AL, '#e6f2ed'); ret(0, k * 135 + 50, LG, 5, '#e6f2ed'); }
  ret(112, 82, 880, 1206, '#0003'); ret(100, 70, 880, 1196, '#fffdf4'); ret(100, 70, 880, 275, '#8fd3e8'); if (im[0]) x.drawImage(im[0], 100, 70, 880, 275); ret(100, 292, 880, 66, I); borda(100, 70, 880, 1196);
  x.textAlign = 'center'; texto('MERCEARIA DO SEU BOBO · FIADO SÓ AMANHÃ', 540, 336, 33, 800, '#ffc83d', FT, 600);
  x.fillStyle = '#6f6a80'; x.beginPath(); x.arc(540, 100, 17, 0, 7); x.fill(); x.lineWidth = 7; x.stroke();
  texto(D.tudo ? 'TODAS AS VIDAS' : String(D.ano), 540, 440, 58, 800, '#c4291f');
  G.forEach((p, k) => { const cx = 540 + (k - (G.length - 1) / 2) * 138, cy = 556, r = 74; x.fillStyle = '#dff1ea'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); if (im[k + 1]) { x.save(); x.clip(); x.drawImage(im[k + 1], cx - r, cy - r, r * 2, r * 2); x.restore(); } else texto(p.first[0], cx, cy + 26, 74, 120); x.lineWidth = 8; x.strokeStyle = I; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); });
  x.font = `700 84px ${FT}`; let tam = 84, T = linhas(f.u, 800); if (T.length > 1) { x.font = `700 70px ${FT}`; tam = 70; T = linhas(f.u, 800); } let y = 742 - (T.length - 1) * 8; for (const l of T) { texto(l, 540, y, tam, 820); y += tam; }
  x.font = `700 38px ${FB}`; y += 4; for (const l of linhas(f.t, 760)) { texto(l, 540, y, 38, 800, '#4a4458', FB); y += 50; }
  const n = f.n, lw = (820 - (n.length - 1) * 18) / n.length; n.forEach((q, k) => { const a = 130 + k * (lw + 18); borda(a, 1000, lw, 150, 6); texto(nm(q[0]), a + lw / 2, 1078, 74, lw - 24, '#c4291f'); texto(q[1], a + lw / 2, 1126, 32, lw - 20, I, FB); });
  x.setLineDash([12, 10]); x.lineWidth = 3; x.strokeStyle = '#b9b19a'; x.beginPath(); x.moveTo(130, 1180); x.lineTo(950, 1180); x.stroke(); x.setLineDash([]);
  x.font = `700 50px ${FT}`; const b = x.measureText('Bobo').width, l = x.measureText('Life').width; x.textAlign = 'left'; x.fillStyle = I; x.fillText('Bobo', 540 - (b + l) / 2, 1238); x.fillStyle = '#ff5a4e'; x.fillText('Life', 540 - (b + l) / 2 + b, 1238); x.textAlign = 'center'; texto(B.ONDE, 540, 1328, 34, 960, I, FB);
  return cv;
};
let DL;
// mostra a imagem com salvar e mandar: o = { nome: do arquivo, frase, alt, rot: o texto do botão, pe: o de voltar, volta, faz: comCara => canvas }
const mostra = DT.mostra = async (P, bt, o) => {
  if (bt.disabled) return; bt.disabled = true; bt.textContent = 'Revelando…';
  try {
    if (DL === undefined) { DL = null; try { if (window.claude && window.claude.use) DL = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 4000, null))]); } catch (e) { DL = null; } }
    const png = c => new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('vazia'))), 'image/png'));
    let bl; try { bl = await png(await o.faz(true)); } catch (e) { bl = await png(await o.faz(false)); }
    if (!P.vivo()) return; const u = URL.createObjectURL(bl); let arq = null, pode = false;
    try { arq = new File([bl], o.nome, { type: 'image/png' }); pode = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [arq] })); } catch (e) { pode = false; }
    const link = !(window.claude && window.claude.use), el = P.poe(`<img class="dt-im" src="${u}" alt="${esc(o.alt)}"><p style="margin:10px 0 0">Segurar o dedo na imagem também salva.</p><div class="dt-bts">${DL || link ? `<button type="button" class="btn ${pode ? '' : 'primary'}" data-s>Salvar</button>` : ''}${pode ? '<button type="button" class="btn primary" data-m>Mandar para alguém</button>' : ''}<button type="button" class="btn liso" data-v>${o.pe}</button></div>`);
    const em = (q, fn) => { const b = el.querySelector(q); if (b) b.onclick = () => { DT.som('tap'); fn(b); }; }, ok = t => UI().toast && UI().toast(t, '🖼️');
    em('[data-v]', o.volta);
    em('[data-m]', async () => { try { await navigator.share({ files: [arq], text: B.convida(o.frase) }); } catch (e) { } });
    em('[data-s]', async () => {
      if (DL) { try { await DL.save({ filename: o.nome, data: bl }); ok('Imagem salva'); } catch (e) { if (!e || e.code !== 'declined') ok('Não deu. Segure o dedo na imagem.'); } return; }
      const a = document.createElement('a'); a.href = u; a.download = o.nome; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); ok('Imagem salva nos downloads');
    });
  } catch (e) { console.error('dt imagem', e); if (P.vivo()) { bt.disabled = false; bt.textContent = o.rot; } if (UI().toast) UI().toast('A imagem não saiu. Tente de novo.', '⚠️'); }
};
const guarda = (P, D, f, bt) => mostra(P, bt, { nome: `bobolife-folhinha-${D.tudo ? 'todas' : D.ano}.png`, frase: `${f.u}. ${f.t}`, alt: `Folhinha: ${f.u}. ${f.t}`, rot: 'Guardar a imagem', pe: 'Voltar para a folhinha', volta: () => DT.folhinha(D.tudo, DT.folhas(D).length - 1), faz: c => desenha(D, f, c) });

// ONDE ELA MORA: na capa, de 26/12 a 6/1; em "As suas vidas", o ano inteiro
DT.pendura = h => (DT.vidas().length ? { i: '🗓️', t: `A sua folhinha de ${h.m === 1 ? h.y - 1 : h.y}`, vi: !!DT.M()['f' + (h.m === 1 ? h.y - 1 : h.y)], fn: () => { DT.grava('f' + (h.m === 1 ? h.y - 1 : h.y), 1); DT.folhinha(false); } } : null);
DT.mimo.reis = DT.mimo.virada = DT.pendura;
const v0 = CL.view;
CL.view = function () {
  const v = v0.apply(this, arguments); if (!v || !Array.isArray(v.items) || /data-claba="[12]" aria-pressed="true"/.test(v.top || '') || !DT.vidas().length) return v;
  const i = v.items.findIndex(x => x && x.h); v.items.splice(i < 0 ? v.items.length : i, 0, { icon: '🗓️', t: 'A folhinha das suas vidas', s: 'O que você viveu até agora, de arrancar e guardar', go: true, fn: () => DT.folhinha(true) }); return v;
};
if (B.quando) B.quando(() => DT.marcaAno(DT.hoje()));
})();
