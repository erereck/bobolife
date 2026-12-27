/* BoboLife — Cuidar dos pais: a geração sanduíche (prefixo cu_, estado G.cu)
   Os pais envelhecem de verdade (dependência e memória), a tela "Meus pais" em Pessoas com as decisões de cuidado
   (visitas, médico, cuidador, morar junto, casa de repouso, irmãos), os momentos no diário, a última conversa e o inventário.
   Dinheiro: o cuidado pago sai do bolso de quem escolhe. A herança continua só no world.js: aqui ela é narrada, nunca paga.
   Integra (em tempo de execução, sem editar outros arquivos): substitui os popups w_pais_idosos (world.js) e a_pais_cuidado
   (adults.js) pelo sistema; md_pais_dirigir (mid.js) e cu_chave não saem na mesma vida; encadeia B.onNpcDeath. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const CU = B.sys.cuidar = {};
const UI = () => B.ui;
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const S = (k, d) => B.stat(k, d);
const F = p => B.first(p);
const gp = (p, m, f) => B.gp(p, m, f);
const g = (m, f) => B.g(m, f);
const o = () => B.o();
const cap = s => B.cap(String(s || ''));
const esc = s => B.esc(String(s ?? ''));
const fp = (k, arr) => B.freshPick('cu_' + k, arr);
const joinE = a => (a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });

B.css(`.cu-card{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;margin:2px 0 10px;border-radius:var(--r);background:var(--card);border:2px solid var(--line)}
.cu-card .cu-ic{font-size:34px;line-height:1}
.cu-card h4{margin:0 0 4px;font:700 17px/1.2 var(--f-t);color:var(--tx)}
.cu-card p{margin:2px 0;font-size:13.5px;line-height:1.4;color:var(--tx2)}
.cu-card b{color:var(--tx)}
.cu-death{width:100%;max-width:420px;text-align:left;background:rgba(255,255,255,.07);border-radius:16px;padding:12px 14px;font-size:14px;line-height:1.5;margin:6px 0}
.cu-death b{color:var(--sun)}`);

// ======================================================================
// estado
// G.cu = { v: 1, p: { idDoPai: registro }, ir: { idDoIrmão: 'a' ajuda | 'l' mora longe | 'o' sempre ocupado },
//          irc: { idDoIrmão: cidade }, div: ano em que os irmãos dividiram, pop: ano do último popup do pacote, popP: de quem,
//          gt: gasto nominal com cuidado, gr: gasto em R$ de hoje, anos: anos com algum plano, ch: alguém já largou o volante,
//          soz: { id, m, y } quem ficou viúvo(a), inv: inventário pendente { y, id, est, n, low, pl, ih, sv } }
// registro = { f: fragilidade 0-20, m: memória 0/1/2 (2 = Alzheimer diagnosticado), mY: ano da memória, d: dependência 0/1/2,
//          dY: { nível: ano }, nv: notícia pendente, pl: plano, pY: ano do plano, pg: ano pago, fila: anos de fila,
//          ih: irmão que recebe, cg/cn: gênero e nome de quem cuida, so: ficou viúvo(a), vis: última visita, ch: parou de dirigir,
//          cc: cidade quando veio morar com você, sv: anos em que as economias pagaram o cuidado }
// planos: '' nenhum · vis visitas · cui cuidador · casa mora com você · irm mora com um irmão · fila fila da casa de repouso pública
//         ilpi casa de repouso pública · ilpp casa de repouso particular
// ======================================================================
const st = (G = B.G) => {
  if (!G) return null;
  let s = G.cu;
  if (!s || typeof s !== 'object' || s.v !== 1) s = G.cu = { v: 1 };
  if (!s.p || typeof s.p !== 'object') s.p = {};
  if (!s.ir || typeof s.ir !== 'object') s.ir = {};
  if (!s.irc || typeof s.irc !== 'object') s.irc = {};
  s.gt = s.gt || 0; s.gr = s.gr || 0; s.anos = s.anos || 0;
  return s;
};
const PAIS = ['mae', 'pai', 'padrasto'];
const ehPai = p => !!p && PAIS.includes(p.rel) && !p.away;
const paisVivos = (G = B.G) => (G && Array.isArray(G.npcs) ? G.npcs.filter(p => p.alive && ehPai(p)) : []);
const rec = (G, p) => {
  const s = st(G);
  let r = s.p[p.id];
  if (!r || typeof r !== 'object') r = s.p[p.id] = { f: B.rand(0, 20), m: 0, d: 0, pl: '', cg: B.chance(0.8) ? 'f' : 'm' };
  if (typeof r.d !== 'number') r.d = 0;
  if (typeof r.m !== 'number') r.m = 0;
  if (typeof r.pl !== 'string') r.pl = '';
  if (r.cg !== 'f' && r.cg !== 'm') r.cg = 'f';
  return r;
};
CU.st = st; CU.rec = rec;

// ---------- situação do jogador ----------
const real = (G = B.G) => { try { return !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)); } catch (e) { return false; } };
const fora = (G = B.G) => { try { const T = B.sys.travel; return !!(T && T.abroad && T.abroad(G)); } catch (e) { return false; } };
const terra = (G = B.G) => {
  let k = 'BR';
  try { const T = B.sys.travel; if (T && T.born) k = T.born(G) || 'BR'; } catch (e) { k = 'BR'; }
  const C = B.COUNTRIES && B.COUNTRIES[k];
  return { k, n: C ? C.name : 'Brasil', cs: (C && C.cities) || [] };
};
const SUS = G => (terra(G).k === 'BR' ? 'SUS' : 'sistema público de saúde');
// "no Brasil", "em Portugal" (preposição do travel.js)
const noPais = G => { const t = terra(G); try { const T = B.sys.travel; if (T && T.noP) return T.noP(t.k); } catch (e) { } return 'em ' + t.n; };
// distância até a terra natal: do Brasil para a Argentina não se atravessa oceano nem se troca o dia pela noite
const CONT = { BR: 'am', AR: 'am', US: 'am', CA: 'am', MX: 'am', PT: 'eu', ES: 'eu', FR: 'eu', IT: 'eu', DE: 'eu', GB: 'eu', AO: 'af', JP: 'as', KR: 'as', AU: 'oc' };
const UTC = { BR: -3, AR: -3, US: -5, CA: -5, MX: -6, PT: 0, GB: 0, ES: 1, FR: 1, IT: 1, DE: 1, AO: 1, JP: 9, KR: 9, AU: 10 };
const oceano = G => { const a = CONT[terra(G).k], b = CONT[G.country]; return !!a && !!b && a !== b; };
const fusoH = G => { const a = UTC[terra(G).k], b = UTC[G.country]; return a == null || b == null ? 0 : Math.abs(a - b); };
const onde = G => { try { const H = B.sys.home; return H && H.where ? H.where(G) : 'sem'; } catch (e) { return 'sem'; } };
const livre = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
// mora com os pais (home.js) e no mesmo país: quem emigrou não mora com ninguém daqui, diga o home.js o que disser
const moraJunto = G => !fora(G) && !G.prison && onde(G) === 'pais';
// padrasto e madrasta não moram com você só porque você mora com seu pai ou sua mãe
const moraCom = (G, p) => moraJunto(G) && !!p && p.rel !== 'padrasto' && !B.outraCasa(p);
// casa ou apartamento da família (o mesmo sorteio do home.js)
const ePredio = G => { try { const H = B.sys.home; return !!(H && H.paisPredio && H.paisPredio(G)); } catch (e) { return false; } };
const CASA = G => (ePredio(G) ? { a: 'o apartamento', A: 'O apartamento', o: 'o' } : { a: 'a casa', A: 'A casa', o: 'a' });
const hostOk = G => livre(G) && !fora(G) && !real(G) && G.me.age >= 21 && ['casa', 'aluguel'].includes(onde(G));
const emC = c => { try { const D = B.sys.cidades; if (D && D.em) return D.em(c); } catch (e) { } return 'em ' + c; };
const deC = c => { try { const D = B.sys.cidades; if (D && D.de) return D.de(c); } catch (e) { } return 'de ' + c; };
// os pais moram na cidade natal (quando o cidades.js sabe qual é), a não ser que morem com você ou com um irmão
const cidadePais = (G, r) => {
  if (fora(G) || (r && ['casa', 'irm', 'ilpi', 'ilpp'].includes(r.pl))) return null;
  const n = G.cd && G.cd.natal;
  return n && n !== G.city ? n : null;
};

// ---------- texto: pais ----------
const quem = p => (p.rel === 'mae' ? 'sua mãe' : p.rel === 'pai' ? 'seu pai' : gp(p, 'seu padrasto', 'sua madrasta'));
const Quem = p => cap(quem(p));
const quemN = p => `${quem(p)}, ${F(p)}`;
const QuemN = p => cap(quemN(p));
const doP = p => (p.rel === 'mae' ? 'da sua mãe' : p.rel === 'pai' ? 'do seu pai' : gp(p, 'do seu padrasto', 'da sua madrasta'));
const ele = p => gp(p, 'ele', 'ela');
const Ele = p => gp(p, 'Ele', 'Ela');
const dele = p => gp(p, 'dele', 'dela');
const oP = p => gp(p, 'o', 'a');
const titulo = (G = B.G) => {
  const ps = paisVivos(G);
  if (ps.length === 1) { const p = ps[0]; return p.rel === 'mae' ? 'Minha mãe' : p.rel === 'pai' ? 'Meu pai' : gp(p, 'Meu padrasto', 'Minha madrasta'); }
  if (ps.length > 1 && ps.every(p => p.rel === 'mae')) return 'Minhas mães';
  return 'Meus pais';
};
const dica = G => ` (Pessoas → ${titulo(G)})`;

// ---------- texto: irmãos ----------
// só irmãos de pai e mãe, adultos e presentes (meio-irmão do legado ou do pai que sumiu não é filho de quem ficou)
const irmaos = (G = B.G) => (G && Array.isArray(G.npcs) ? G.npcs.filter(x => x.alive && x.rel === 'irmao' && !x.away && !x.rlHalf && x.age >= 18) : []);
const irm = x => `${gp(x, 'seu irmão', 'sua irmã')} ${F(x)}`;
const Irm = x => cap(irm(x));
const osIrm = xs => (xs.length === 1 ? gp(xs[0], 'seu irmão', 'sua irmã') : xs.every(x => x.g === 'f') ? 'suas irmãs' : 'seus irmãos');
const irmsN = xs => (xs.length === 1 ? irm(xs[0]) : `${osIrm(xs)} ${joinE(xs.map(F))}`);
const cidadeLonge = G => { const t = terra(G), nat = G.cd && G.cd.natal; const cs = t.cs.filter(c => c !== nat && c !== G.city); return cs.length ? B.pick(cs) : null; };
const papel = (G, x) => {
  const s = st(G);
  if (!['a', 'l', 'o'].includes(s.ir[x.id])) {
    const ja = Object.keys(s.ir).some(k => { const y = s.ir[k] === 'a' && B.npc(k); return !!(y && y.alive); });
    const pa = B.clamp((ja ? 0.2 : 0.5) + ((x.bond ?? 50) - 50) / 150, 0.1, 0.85);
    s.ir[x.id] = B.chance(pa) ? 'a' : B.chance(0.45) ? 'l' : 'o';
    if (s.ir[x.id] === 'l') { const c = cidadeLonge(G); if (c) s.irc[x.id] = c; else s.ir[x.id] = 'o'; }
  }
  return s.ir[x.id];
};
const longeEm = (G, x) => { const c = st(G).irc[x.id]; return c ? emC(c) : 'longe'; };
const longeDe = (G, x) => { const c = st(G).irc[x.id]; return c ? deC(c) : 'de longe'; };
const PAPEL_TXT = { a: 'Ajuda de perto', l: 'Mora longe', o: 'Sempre ocupad' };
const papelTxt = (G, x) => { const r = st(G).ir[x.id]; if (!r) return 'Ainda não conversaram sobre o cuidado'; const t = PAPEL_TXT[r] + (r === 'o' ? oP(x) : ''); return r === 'l' ? `${t} (${st(G).irc[x.id] || 'outra cidade'})` : t; };

// ---------- quem cuida, nome e casa de repouso ----------
const cuidW = r => (r.cg === 'f' ? 'cuidadora' : 'cuidador');
const cuidA = r => (r.cg === 'f' ? 'a ' : 'o ') + cuidW(r);
const cuidUm = r => (r.cg === 'f' ? 'uma ' : 'um ') + cuidW(r);
// "de" + artigo: "a cuidadora" → "da cuidadora", "o cuidador" → "do cuidador"
const deA = s => String(s).replace(/^([ao]s?) /, 'd$1 ');
const nomeCuid = (G, gg) => {
  const t = B.takenNames ? B.takenNames() : new Set();
  let n = null;
  for (let i = 0; i < 8; i++) { n = B.firstName(gg, terra(G).k); if (n && !t.has(n)) break; }
  return n || (gg === 'f' ? 'Rosimeire' : 'Josivaldo');
};
const ILPI_N = 'Casa de Repouso Bobo Bem-Viver';
const trabalhaLa = G => !!(G.job && G.job.id === 'cuidador_idosos');

// ======================================================================
// dependência e memória
// ======================================================================
const DEP = ['Independente', 'Precisa de ajuda', 'Dependente'];
const depCalc = (p, r) => {
  const sc = (p.age - 72) * 2.6 + Math.max(0, 65 - (p.hea ?? 60)) * 0.7 + (r.f || 0) + (r.m === 1 ? 10 : r.m >= 2 ? 22 : 0) + (r.so ? 5 : 0);
  return sc >= 52 ? 2 : sc >= 26 ? 1 : 0;
};
const ALZ = () => (B.DISEASES && B.DISEASES.alzheimer && B.DISEASES.alzheimer.name) || 'Alzheimer';
const memTxt = (p, r) => (r.m >= 2 ? `${ALZ()}${r.mY ? ' desde ' + r.mY : ''}` : r.m === 1 ? `Anda esquecid${oP(p)}` : '');
const diagnostico = (G, p, r) => {
  r.m = 2; r.mY = G.year;
  if (real(G)) return `🧩 O médico da corte deu nome ao que o palácio inteiro já desconfiava: ${quem(p)} tem ${ALZ()}, ainda no começo. ${Ele(p)} ouviu tudo e perguntou se o chá das cinco continuava. Continua.`;
  if (G.prison) return `✉️ Chegou carta da família: o geriatra deu nome aos esquecimentos ${doP(p)}. É ${ALZ()}, ainda no começo. No fim da carta, ${ele(p)} mesm${oP(p)} escreveu: "não se preocupa, eu esqueço de me preocupar".`;
  return fp('diag', [
    `🧩 O geriatra deu nome ao que a família já desconfiava: ${quem(p)} tem ${ALZ()}, ainda no começo. ${Ele(p)} ouviu tudo, pensou um pouco e perguntou se podia continuar tomando o cafezinho da tarde. Pode.`,
    `🧩 Depois de uma bateria de exames, veio o diagnóstico: ${ALZ()}, fase inicial. ${QuemN(p)}, saiu do consultório comentando que o médico "é novinho demais". O resto, a família vai aprendendo junto.`,
    `🧩 ${ALZ()}, disse o médico, com calma. ${Quem(p)} pediu para repetir o nome da doença, "para anotar", e anotou na mesma caderneta das receitas de bolo.`
  ]);
};
const linhaMem1 = (G, p) => {
  if (real(G)) return `🧩 ${Quem(p)} anda esquecendo os nomes dos embaixadores. O protocolo da corte resolveu com crachás maiores.`;
  if (G.prison) return `✉️ Pela carta da família, ${quem(p)} anda esquecendo nomes e recados. "Coisa da idade", escreveu ${ele(p)} na margem.`;
  const perto = moraCom(G, p) || rec(G, p).pl === 'casa';
  return fp('mem1', [
    `🧩 ${Quem(p)} anda esquecendo onde deixou os óculos, o nome do vizinho e o caminho da feira. "Coisa da idade", ${ele(p)} garante. A família não tem tanta certeza.`,
    fora(G) ? `🧩 ${Quem(p)} contou a mesma história de novo na mesma chamada de vídeo e riu de novo. Você riu junto e, quando desligou, ficou um tempo olhando a tela apagada.` : `🧩 ${Quem(p)} contou a mesma história três vezes no mesmo almoço e riu nas três. A mesa riu junto e depois trocou um olhar comprido.`,
    perto ? `🧩 ${Quem(p)} perguntou o dia do seu aniversário duas vezes na mesma semana. Na segunda, disse que era "para conferir".` : `🧩 ${Quem(p)} ligou para perguntar o seu aniversário. Duas vezes, na mesma semana. Na segunda, disse que era "para conferir".`
  ]);
};

// ======================================================================
// custos: a aposentadoria cobre uma parte; se as economias dão conta, eles pagam o resto; senão, você e os irmãos que topam
// ======================================================================
// cuidador(a): meio período para quem precisa de ajuda, cuidadora e folguista para quem é dependente; ILPI particular ~R$ 5 mil por mês
const CUSTO = { cui: [24000, 42000], ilpp: [60000, 60000] };
const custo = (G, p, pl, r) => { const c = CUSTO[pl]; if (!c || real(G)) return 0; return Math.round(P(c[r && r.d >= 2 ? 1 : 0]) / 10) * 10; };
const riqueza = (G, p) => Math.max(0, Math.round((p.money || 0) * Math.max(1, (G.cpi || 1) / (p.cpiAt || 1))));
const cotas = G => {
  const s = st(G); if (!s.div) return 0;
  let h = 0;
  for (const x of irmaos(G)) { const pa = papel(G, x); h += pa === 'a' ? 1 : pa === 'l' ? 0.5 : 0; }
  return h;
};
const quemDivide = G => (st(G).div ? irmaos(G).filter(x => papel(G, x) !== 'o') : []);
const partes = (G, p, pl, r) => {
  const c = custo(G, p, pl, r);
  if (!c) return { c: 0, ap: 0, sav: 0, irm: 0, me: 0, h: 0 };
  const ap = Math.round(c * 0.35 / 10) * 10;
  let resto = c - ap, sav = 0;
  if (riqueza(G, p) >= resto * 6) { sav = resto; resto = 0; }
  const h = cotas(G);
  const me = Math.round(resto / (1 + h) / 10) * 10;
  return { c, ap, sav, irm: Math.max(0, resto - me), me, h };
};
const cobrar = (G, p, r) => {
  const s = st(G), pt = partes(G, p, r.pl, r);
  if (!pt.c) return { ok: true, pt };
  if (pt.me > 0 && !B.pay(pt.me)) return { ok: false, pt };
  if (pt.sav > 0) { B.npcCash(p, -pt.sav); r.sv = (r.sv || 0) + 1; if (r.pl === 'ilpp') r.svi = (r.svi || 0) + 1; }
  if (pt.me > 0) { s.gt += pt.me; s.gr += pt.me / (G.cpi || 1); }
  r.pg = G.year;
  return { ok: true, pt };
};
const custoTxt = (G, p, pt) => {
  if (!pt.c) return '';
  if (pt.sav > 0) return `Custa ${R$(pt.c)} por ano, e quem paga é ${quem(p)}: a aposentadoria e as economias ${dele(p)} dão conta.`;
  const irs = quemDivide(G);
  if (pt.irm > 0 && irs.length) return `Custa ${R$(pt.c)} por ano: a aposentadoria ${dele(p)} cobre uma parte, ${osIrm(irs)} outra, e a sua fica em ${R$(pt.me)}.`;
  return `Custa ${R$(pt.c)} por ano: a aposentadoria ${dele(p)} cobre uma parte, e o resto (${R$(pt.me)}) é com você.`;
};
const linhaCusto = (G, p, r, pt) => {
  const oq = r.pl === 'cui' ? `${cap(cuidA(r))} ${doP(p)}, ${r.cn},` : `A casa de repouso ${doP(p)}`;
  if (pt.sav > 0) return fp('custo_sav', [
    `🧾 ${oq} custou ${R$(pt.c)} no ano, pagos pela aposentadoria e pelas economias ${dele(p)}. ${Ele(p)} faz questão de dizer que "não dá trabalho pra ninguém".`,
    `🧾 ${oq} custou ${R$(pt.c)} no ano, tudo com o dinheiro ${dele(p)}. ${Ele(p)} confere o extrato toda semana, de óculos e com desconfiança.`
  ]);
  const irs = pt.irm > 0 ? quemDivide(G) : [];
  const um = irs.length === 1;
  const divT = irs.length ? `, ${osIrm(irs)} ${um ? 'entrou' : 'entraram'} com outra` : '';
  const fora0 = irs.length ? `, fora o que ${osIrm(irs)} ${um ? 'mandou' : 'mandaram'}` : '';
  const para = r.pl === 'cui' ? cuidA(r) : 'a casa de repouso';
  return fp('custo' + (B.rico(G) ? 'r' : ''), B.rico(G) ? [
    `🧾 ${R$(pt.me)} da sua conta foram para ${para} ${doP(p)} este ano${fora0}. É o único gasto do ano que você nunca pediu para rever.`,
    `🧾 Conta do ano: ${R$(pt.me)} para ${para} ${doP(p)}${fora0}. ${Ele(p)} acha caro e manda você economizar.`,
    `🧾 ${cap(para)} ${doP(p)} levou ${R$(pt.me)} este ano${fora0}. ${Ele(p)} viu o valor e agora chama a sopa de investimento.`,
    `🧾 ${R$(pt.me)} no ano para ${para} ${doP(p)}${fora0}. ${Ele(p)} perguntou se não tinha uma opção sem cuidado, mais em conta.`,
    `🧾 Mais um ano ${deA(para)} ${doP(p)}: a sua parte foi ${R$(pt.me)}${fora0}. O gerente do banco já reconhece essa transferência de longe.`
  ] : [
    `🧾 ${oq} custou ${R$(pt.c)} no ano. A aposentadoria ${dele(p)} pagou uma parte${divT}, e a sua ficou em ${R$(pt.me)}.`,
    `🧾 Conta do ano: ${R$(pt.me)} saíram da sua conta para ${para} ${doP(p)}${fora0}. Você chama de "boleto do amor" e paga resmungando.`,
    `🧾 ${R$(pt.me)} da sua conta foram para ${para} ${doP(p)} este ano${fora0}. A viagem de férias virou um fim de semana na praia mais perto. Valeu a troca.`,
    `🧾 ${cap(para)} ${doP(p)} levou ${R$(pt.me)} da sua conta este ano${fora0}. Você ajustou o orçamento: menos delivery, mais marmita e nenhum arrependimento.`,
    `🧾 A sua parte ${deA(para)} ${doP(p)} deu ${R$(pt.me)} no ano${fora0}. ${Ele(p)} ofereceu pagar em bolo. Você aceitou o bolo também.`,
    `🧾 ${R$(pt.me)} seus foram para ${para} ${doP(p)} este ano${fora0}. Você anotou no caderno das contas, numa página só para isso.`,
    `🧾 Mais um ano ${deA(para)} ${doP(p)}: a sua parte foi ${R$(pt.me)}${fora0}. O gerente do banco já reconhece essa transferência de longe.`
  ]);
};

// ======================================================================
// planos
// ======================================================================
const CUIDA = ['cui', 'casa', 'irm', 'ilpi', 'ilpp'];
const ILPI = ['fila', 'ilpi', 'ilpp'];
const planoTxt = (G, p, r) => {
  if (real(G)) return 'Equipe da corte';
  if (!r.pl && moraCom(G, p)) return B.gpar(p, 'Vocês moram juntos', 'Vocês moram juntas');
  switch (r.pl) {
    case 'vis': return moraCom(G, p) ? B.gpar(p, 'Vocês moram juntos', 'Vocês moram juntas') : 'Visitas e rotina';
    case 'cui': return `Com ${cuidW(r)}${r.cn ? ' (' + r.cn + ')' : ''}`;
    case 'casa': return 'Mora com você';
    case 'irm': { const h = B.npc(r.ih); return h && h.alive ? `Mora com ${irm(h)}` : 'Mora com a família'; }
    case 'fila': return 'Na fila da casa de repouso pública';
    case 'ilpi': return 'Casa de repouso pública';
    case 'ilpp': return 'Casa de repouso particular';
    default: return 'Sem plano de cuidado';
  }
};
// quem está olhando agora (oração inteira, para textos de fila e de notícia)
const quemOlha = (G, p) => {
  const h = st(G).div ? irmaos(G).find(x => papel(G, x) === 'a') : null;
  if (h) return `${irm(h)} dá uma passada todo dia`;
  if (G.prison) return 'a vizinha dá uma olhada todo dia';
  if (moraCom(G, p)) return `você mesm${o()} cuida, já que mora com ${ele(p)}`;
  if (fora(G)) return 'quem cuida é a vizinha, com você no telefone';
  return 'quem cuida é você, a vizinha e o telefone';
};
// texto curto de saída do plano anterior (antes do texto do plano novo)
const sai = (G, p, r, novo) => {
  const pl = r.pl;
  if (!pl || pl === novo) return '';
  if (pl === 'cui') return fp('tchau_cui', [
    `Você se despediu ${r.cg === 'f' ? 'da' : 'do'} ${r.cn} com bolo e carta de recomendação. `,
    `${r.cn} se despediu com um abraço demorado e uma lista de instruções presa na geladeira. `,
    `No último dia, ${r.cn} deixou os remédios separados até o fim do mês e o telefone anotado em três lugares. `,
    `${r.cn} foi embora prometendo passar para um café. ${Quem(p)} já marcou o dia. `
  ]);
  if (pl === 'ilpi' || pl === 'ilpp') return `${Quem(p)} saiu da casa de repouso com a mala, duas amizades novas e a cartela do bingo de lembrança. `;
  if (pl === 'fila') return 'Você tirou o nome da fila da casa de repouso pública. ';
  if (pl === 'casa') return `${Quem(p)} desocupou o quarto de hóspedes, levando a poltrona e o rádio. `;
  if (pl === 'irm') { const h = B.npc(r.ih); return h && h.alive ? `${Quem(p)} saiu da casa ${gp(h, 'do seu irmão', 'da sua irmã')} ${F(h)}. ` : ''; }
  return '';
};
const usou = (k, n) => B.used(k) >= n;
const LIM_PLANO = { t: 'Uma mudança de plano por ano já mexe com a família inteira. Ano que vem dá para rever.', icon: '🗓️' };
const marcaPlano = (G, p, r, pl) => { r.pl = pl; r.pY = G.year; B.limit('cu_pl_' + p.id, 1); };

// visitas e rotina
const fazVis = (G, p, via) => {
  const r = rec(G, p), saida = sai(G, p, r, 'vis');
  marcaPlano(G, p, r, 'vis'); r.vis = G.year;
  B.bond(p, B.rand(4, 7)); S('hap', -1);
  const lon = cidadePais(G, r);
  let t;
  const freq = lon ? 'um fim de semana por mês, pegando a estrada até ' + lon : 'duas vezes por semana';
  if (moraCom(G, p)) t = fp('rotina_junto', [
    `Você mora com ${quem(p)}, e agora os papéis se inverteram: é você quem confere os remédios, paga as contas pelo celular e manda ${ele(p)} levar casaco.`,
    `A rotina da casa foi parar num papel na geladeira: remédio às 8h, feira na quarta, banco nunca mais. ${Quem(p)} aprovou tudo, menos o horário da novela.`,
    `Você separou os remédios ${doP(p)} numa caixinha com os dias da semana. ${Ele(p)} chamou de "exagero de farmácia" e confere atrás de você toda noite.`,
    `Você assumiu as contas, as consultas e a escada. ${Quem(p)} ficou com o fogão, o controle remoto e a última palavra.`
  ]);
  else if (fora(G)) t = fp('rotina_fora', [
    `${oceano(G) ? 'Do outro lado do oceano' : 'De outro país'}, você montou a rotina possível: chamada de vídeo todo dia no mesmo horário, remédios conferidos pela câmera e a vizinha de plantão no zap.`,
    `Você montou uma central de cuidado a distância: a farmácia entrega, a vizinha confere e ${quem(p)} jura, por vídeo, que já tomou tudo. A vizinha manda foto da cartela.`,
    `A rotina agora cabe no celular: alarme dos remédios, lista da feira e uma chamada por dia. ${Quem(p)} atende sempre com o rosto pela metade.`
  ]);
  else t = fp('rotina_vis', [
    `Agora você passa lá ${freq}: confere os remédios, paga as contas pelo celular e ainda leva bronca por estar "magr${o()}".`,
    `Você combinou de ir ${freq}, com lista de compras e chave reserva. ${Quem(p)} diz que não precisava e deixa o café pronto antes de você chegar.`,
    `A sua agenda ganhou um compromisso fixo: ${freq} na casa ${doP(p)}, com sacola de feira, caixinha de remédio e uma lâmpada para trocar. Sempre tem uma lâmpada para trocar.`
  ]);
  return ok(saida + t + (via === 'pop' ? dica(G) : ''));
};
// cuidador(a)
const textoCuid = (G, p) => { const r = rec(G, p), pt = partes(G, p, 'cui', r); return pt.me > 0 ? `Contratar ${cuidUm(r)} (${R$(pt.me)} por ano, a sua parte)` : `Contratar ${cuidUm(r)} (${quem(p)} paga)`; };
const podeCuid = (G, p) => { const r = rec(G, p), pt = partes(G, p, 'cui', r); return !real(G) && r.pl !== 'cui' && B.cash() >= pt.me; };
const contratar = (G, p, via) => {
  const r = rec(G, p), pt0 = partes(G, p, 'cui', r);
  if (pt0.me > 0 && B.cash() < pt0.me) return { t: `A sua parte ${r.cg === 'f' ? 'na cuidadora' : 'no cuidador'} seria ${R$(pt0.me)} por ano, e o saldo não chega lá. Dá para dividir com os irmãos ou tentar a casa de repouso pública.`, icon: '💸' };
  const old = r.pl, saida = sai(G, p, r, 'cui'), volta = !!r.cn; // quem já trabalhou ali não chega como estranho
  if (!r.cn) r.cn = nomeCuid(G, r.cg);
  r.pl = 'cui';
  const x = cobrar(G, p, r);
  if (!x.ok) { r.pl = old; return { t: `A sua parte seria ${R$(x.pt.me)} por ano, e o saldo não chega lá.`, icon: '💸' }; }
  marcaPlano(G, p, r, 'cui');
  B.bond(p, 3);
  const duo = B.gpar2(p, { g: r.cg }, 'os dois', 'as duas');
  const t = volta ? fp('recontrata', [
    `${r.cn} voltou. ${Quem(p)} nunca tinha deixado ninguém usar a caneca ${r.cg === 'f' ? 'dela' : 'dele'}.`,
    `${cap(cuidA(r))}, ${r.cn}, voltou numa segunda-feira e retomou a conversa no ponto exato em que tinha parado. ${Quem(p)} fingiu que nem tinha notado a ausência.`,
    `${r.cn} aceitou voltar, com uma condição: ninguém mexe na planilha dos remédios. ${Quem(p)} concordou em nome da família inteira.`,
    `${r.cn} mal tocou a campainha e ${quem(p)} já estava contando as novidades da rua, em ordem alfabética. Parecia que ninguém tinha ido embora.`
  ]) : fp('contrata', [
    `${cap(cuidA(r))}, ${r.cn}, começou numa segunda-feira. Na quarta, já sabia o nome de todos os remédios, de todos os vizinhos e do cachorro da rua.`,
    `${QuemN(p)}, recebeu ${cuidA(r)}, ${r.cn}, de cara fechada. Uma semana depois, ${duo} já tinham uma novela em comum e uma vizinha para comentar.`,
    `${cap(cuidA(r))}, ${r.cn}, chegou com uma pasta de receitas, um caderno de anotações e uma paciência de monge. ${Quem(p)} testou as três no primeiro dia.`
  ]);
  return ok(`${saida}${t} ${custoTxt(G, p, x.pt)}${via === 'pop' ? dica(G) : ''}`);
};
// morar com você
const trazer = (G, p, via) => {
  if (!hostOk(G)) return { t: 'Agora não dá para receber ninguém em casa.', icon: '🏠' };
  const r = rec(G, p), saida = sai(G, p, r, 'casa');
  marcaPlano(G, p, r, 'casa'); r.cc = G.city;
  B.bond(p, B.rand(8, 12)); S('hap', -2);
  if (G.hm && typeof G.hm.astral === 'number') G.hm.astral = B.clamp(G.hm.astral - 3);
  const pt = B.partner(), sp = B.spouse() || (pt && pt.livesWith ? pt : null);
  let spT = '';
  if (sp && sp.alive) {
    if (B.chance(0.6)) { B.bond(sp, 2); spT = ` ${F(sp)} ajudou a montar o quarto e já perdeu duas discussões sobre o tempero do feijão.`; }
    else { B.bond(sp, -4); spT = ` ${F(sp)} ajudou com as caixas e perguntou baixinho: "é só até ${ele(p)} melhorar, né?".`; }
  }
  const kids = B.kids().filter(k => k.age >= 4 && k.age < 18 && !k.away);
  const kT = kids.length ? ` ${kids.length > 1 ? 'As crianças ganharam' : F(kids[0]) + ' ganhou'} ${gp(p, 'um avô', 'uma avó')} em tempo integral, com direito a doce escondido.` : '';
  let pred = false; try { pred = !!(B.sys.home && B.sys.home.predio && B.sys.home.predio(G)); } catch (e) { pred = false; }
  B.memory(`${B.relName(p)} ${F(p)} veio morar com você`, '🏠', p.id);
  const K = CASA(G), deNovo = !!r.jc; r.jc = 1;
  // a casa só fecha quando fica vazia: o outro, se ainda são um casal e mora lá, fica
  const casal = p.rel !== 'padrasto' && !(G.flags && G.flags.parentsDivorced);
  const ficou = paisVivos(G).find(x => x !== p && (casal ? x.rel !== 'padrasto' : p.rel === 'padrasto') && !['casa', 'irm', 'ilpi', 'ilpp'].includes(rec(G, x).pl)) || null;
  const lonF = ficou ? cidadePais(G, rec(G, ficou)) : null;
  const casaT = !ficou ? `${K.A} ${dele(p)} ficou fechad${K.o}, com as plantas aos cuidados de uma vizinha.` : fp('ficou', [
    `${Quem(ficou)} preferiu continuar em casa, com a TV só para ${ele(ficou)}, e liga todo dia para reclamar do silêncio.`,
    `${Quem(ficou)} não quis sair de casa nem por decreto. Agora ${B.gpar2(ficou, p, 'os dois', 'as duas')} namoram por telefone, como no começo.`,
    lonF ? `${Quem(ficou)} ficou ${emC(lonF)} "para tomar conta das plantas" e aparece de surpresa a cada feriado, com três malas.` : `${Quem(ficou)} ficou em casa "para tomar conta das plantas" e aparece todo domingo, sem avisar, com marmita.`
  ]);
  const chega = deNovo ? `${QuemN(p)}, voltou para a sua casa com as mesmas caixas da última vez. Metade nem tinha sido aberta.` : `${QuemN(p)}, chegou com ${B.rand(9, 17)} caixas, a poltrona preferida e um rádio de pilha que não desliga nunca.`;
  return ok(`${saida}${chega} ${pred ? 'O porteiro já sabe o nome ' + dele(p) + ' e a senha do wi-fi.' : 'A vizinha já veio dar as boas-vindas com bolo.'} ${casaT}${spT}${kT}${via === 'pop' ? dica(G) : ''}`);
};
// casa de repouso
const ilpiPub = (G, p, via) => {
  const r = rec(G, p), saida = sai(G, p, r, 'fila');
  marcaPlano(G, p, r, 'fila'); r.fila = B.rand(1, 3);
  B.bond(p, r.d >= 2 ? -1 : -4);
  return { t: `${saida}Você inscreveu ${quem(p)} na casa de repouso pública. A assistente social explicou que a fila anda "no tempo dela": previsão de ${r.fila === 1 ? 'um ano' : r.fila + ' anos'}. Até lá, ${quemOlha(G, p)}.${via === 'pop' ? dica(G) : ''}`, c: '' };
};
const ilpiPriv = (G, p) => {
  const r = rec(G, p), pt0 = partes(G, p, 'ilpp', r);
  if (pt0.me > 0 && B.cash() < pt0.me) return { t: `A sua parte na casa de repouso particular seria ${R$(pt0.me)} por ano. O saldo olhou para o número e desmaiou.`, icon: '💸' };
  const old = r.pl, saida = sai(G, p, r, 'ilpp');
  r.pl = 'ilpp';
  const x = cobrar(G, p, r);
  if (!x.ok) { r.pl = old; return { t: `A sua parte seria ${R$(x.pt.me)} por ano, e o saldo não chega lá.`, icon: '💸' }; }
  marcaPlano(G, p, r, 'ilpp');
  B.bond(p, r.d >= 2 ? -2 : -5);
  const job = trabalhaLa(G) ? ' É a mesma onde você trabalha: agora o seu intervalo do café tem visita.' : '';
  const deNovo = !!r.jr; r.jr = 1;
  const t = deNovo ? `${QuemN(p)}, voltou para a ${ILPI_N}. O quarto é outro, mas a cadeira do bingo continuava com o nome ${dele(p)} num pedaço de esparadrapo.` : `${QuemN(p)}, se mudou para a ${ILPI_N}: quarto com janela, fisioterapia às terças e baile às sextas. ${Ele(p)} reclamou da comida na primeira semana e, na segunda, já organizava o bingo.`;
  return { t: `${saida}${t}${job} ${custoTxt(G, p, x.pt)}`, c: '' };
};
// um irmão recebe
const pedirIrmao = (G, p) => {
  const irs = irmaos(G); if (!irs.length) return { t: 'Você não tem irmãos adultos para pedir.', icon: '🤷' };
  const x = irs.slice().sort((a, b) => ((papel(G, b) === 'a') - (papel(G, a) === 'a')) || ((b.bond || 0) - (a.bond || 0)))[0];
  const pa = papel(G, x), r = rec(G, p);
  if (pa === 'a' && (x.bond ?? 50) >= 30 && B.chance(0.75)) {
    const saida = sai(G, p, r, 'irm');
    marcaPlano(G, p, r, 'irm'); r.ih = x.id;
    B.bond(x, 4); B.bond(p, 3);
    return ok(`${saida}${Irm(x)} topou receber ${quem(p)}: arrumou o quarto de hóspedes, pôs barra de apoio no banheiro e avisou que "visita tem que avisar antes". Você vai avisar.`);
  }
  B.limit('cu_pl_' + p.id, 1); B.bond(x, -2);
  if (pa === 'l') return `${Irm(x)} mora ${longeEm(G, x)} e lembrou, com razão, que ${quem(p)} tem pavor de avião e de cidade grande. Ficou de "pensar numa solução". Está pensando até hoje.`;
  return `${Irm(x)} explicou que o apartamento é pequeno, o cachorro é ciumento e a agenda está impossível. Tudo verdade, provavelmente.`;
};
// dividir com os irmãos (vale para os dois pais)
const fraseP = (G, x) => {
  const pa = papel(G, x);
  if (pa === 'a') return fp('pa_a', [`${F(x)} topou na hora e já montou uma planilha colorida`, `${F(x)} ficou com as terças, as quintas e, sem perceber, os sábados`, `${F(x)} disse "deixa comigo" antes de você terminar a frase`]);
  if (pa === 'l') return fp('pa_l', [`${F(x)}, que mora ${longeEm(G, x)}, prometeu um Pix todo mês e chamada de vídeo no domingo`, `${F(x)} mandou ${longeDe(G, x)} um áudio emocionado e uma transferência`]);
  return fp('pa_o', [`${F(x)} vai "ver a agenda" e ainda está vendo`, `${F(x)} está numa fase muito corrida, como todas as fases desde ${G.year - B.rand(8, 15)}`, `${F(x)} mandou um joinha. Só um joinha`]);
};
const zapPai = p => (p.rel === 'mae' ? 'a mãe' : p.rel === 'pai' ? 'o pai' : (p.g === 'f' ? 'a ' : 'o ') + F(p));
const dividir = (G, pFoco) => {
  const s = st(G), irs = irmaos(G);
  if (!irs.length) return { t: 'Você não tem irmãos adultos para dividir o cuidado. É você e o mundo.', icon: '🤷' };
  if (!B.limit('cu_div', 1)) return { t: 'O grupo da família já teve reunião este ano. Mais uma e alguém sai do grupo.', icon: '💬' };
  s.div = G.year;
  const p = pFoco || paisVivos(G).filter(x => x.age >= 65).sort((a, b) => (rec(G, b).d - rec(G, a).d) || (b.age - a.age))[0] || null;
  const fr = irs.map(x => cap(fraseP(G, x)));
  irs.forEach(x => { const pa = papel(G, x); B.bond(x, pa === 'a' ? 3 : pa === 'l' ? 1 : -2); });
  const ninguem = irs.every(x => papel(G, x) === 'o');
  let lendo = '';
  if (p) {
    const L = [['me', `Gente, precisamos conversar sobre ${zapPai(p)} 🙏`]];
    // cada irmão com a sua frase (sem dois "terças e quintas" no mesmo grupo)
    const fr0 = { a: B.shuffle(['Eu fico com as terças e quintas 💪', 'Pode contar comigo. Já tô fazendo uma planilha', 'Deixa que eu levo no médico', 'Sábado é comigo, e eu levo o bolo']), l: ['Faço chamada de vídeo todo domingo, prometo ❤️', 'Assim que der eu pego um avião'], o: B.shuffle(['Essa semana tá impossível aqui, semana que vem eu vejo', '👍', 'Tô numa reunião, depois leio tudo']) };
    let pix = false;
    for (const x of irs) {
      const pa = papel(G, x);
      let t = null;
      if (pa === 'l' && !pix) { pix = true; t = `Daqui ${longeDe(G, x)} fica difícil, mas mando um Pix todo mês 💸`; }
      else t = fr0[pa].shift();
      L.push([x, t || '👍']);
    }
    if (rec(G, p).m < 2 && B.chance(0.4)) { L.push([p, 'Eu tô lendo tudo, viu? 👀']); lendo = ` (${Quem(p)}, que também está no grupo, avisou que estava lendo tudo.)`; }
    if (!zap(G, L)) lendo = '';
    // revezamento: quem ainda não tinha plano passa a ter visitas divididas
    const r = rec(G, p);
    if (!r.pl && !ninguem && p.age >= 65) { r.pl = 'vis'; r.pY = G.year; }
  }
  return { t: `Você chamou ${osIrm(irs)} no grupo da família para dividir o cuidado ${p ? doP(p) : 'dos seus pais'}. ${fr.join('. ')}.${ninguem ? ' Na prática, continua tudo com você.' : ' Daqui pra frente, o revezamento e as contas do cuidado são divididos com quem topou.'}${lendo}`, icon: '👨‍👩‍👧', c: ninguem ? 'bad' : 'good' };
};
const cobrarIrmaos = G => {
  const irs = irmaos(G); if (!irs.length) return null;
  if (!B.limit('cu_cobra', 1)) return { t: 'Você já cobrou o pessoal este ano. A paciência do grupo também tem limite.', icon: '💬' };
  const ocup = irs.filter(x => papel(G, x) === 'o');
  if (ocup.length && B.chance(0.4)) {
    const x = B.pick(ocup); st(G).ir[x.id] = 'a'; B.bond(x, 2); S('hap', 2);
    zap(G, [['me', 'Gente, tô precisando de ajuda de verdade 😮‍💨'], [x, 'Desculpa, sumi. Essa semana eu levo no médico, pode deixar ❤️']]);
    return ok(`Você desabafou no grupo, e ${irm(x)} finalmente apareceu: pediu desculpa, assumiu as consultas e ainda levou bolo. Milagre registrado em print.`);
  }
  const x = B.pick(irs); B.bond(x, -4); S('hap', -2);
  const um = irs.length === 1, ql = um ? Ele(x) : Irm(x);
  const [fala, resp, fim] = fp('cobra_nao', [
    ['Alguém além de mim vai ajudar este mês?', 'Nossa, que clima. Eu ajudo do jeito que dá', `${ql} respondeu "eu ajudo do jeito que dá", e o grupo ficou em silêncio por três dias.`],
    ['Alguém pode ficar com a consulta de quinta?', 'Quinta eu tenho dentista', `${ql} tem dentista na quinta. Tem dentista toda quinta desde ${G.year - B.rand(2, 6)}. São os dentes mais bem cuidados da família.`],
    ['Gente, a planilha tá só com o meu nome', 'Não consegui abrir, deve ser o meu celular', `${ql} disse que a planilha não abre no celular ${gp(x, 'dele', 'dela')}. Os vídeos de gato abrem.`],
    ['Preciso de alguém no sábado', 'Quem mora mais perto não pode ver isso?', `${ql} mandou um texto de quatro parágrafos sobre "respeitar o momento de cada um". A ajuda ficou para o quinto parágrafo, que não veio.`],
    ['Oi? Tem alguém aí?', '🙏', `${ql} reagiu com mãozinhas juntas. Ninguém sabe se era um pedido de desculpa ou uma oração por você.`]
  ]);
  zap(G, [['me', fala], [x, resp]]);
  return ruim(`Você cobrou ${um ? irm(x) : osIrm(irs)} no grupo da família. ${fim}`);
};

// ---------- ZapZap: mensagens no grupo da família ----------
const hhmm = () => `${B.rand(7, 23)}:${String(B.rand(0, 59)).padStart(2, '0')}`;
const zap = (G, lines) => {
  try {
    const Z = B.sys.zap;
    if (!G || !G.zap || !G.zap.c || !Z || !Z.members || G.prison || B.away()) return false;
    const c = G.zap.c.fam; if (!c || c.left || c.off || !Array.isArray(c.msgs)) return false;
    const mem = Z.members('fam', c);
    let n = 0;
    for (const [who, t] of lines) {
      if (who === 'me') { c.msgs.push({ t, y: G.year, me: 1, h: hhmm() }); continue; }
      const m = mem.find(x => x.k === who.id); if (!m) continue;
      c.msgs.push({ t, y: G.year, n: m.n, c: m.c, p: who.id }); n++;
    }
    if (c.msgs.length > 40) c.msgs.splice(0, c.msgs.length - 40);
    c.un = Math.min(999, (c.un || 0) + n); G.zap.tot = (G.zap.tot || 0) + n;
    c.t = (G.zap.tk = (G.zap.tk || 0) + 1);
    return true;
  } catch (e) { return false; }
};

// ======================================================================
// ações da tela
// ======================================================================
const LIM_VIS = { t: 'Vocês já se viram bastante este ano. Liga, que também vale.', icon: '📞' };
const visitar = p => {
  const G = B.G, r = rec(G, p), k = 'cu_vis_' + p.id;
  if (usou(k, 2)) return LIM_VIS;
  const lon = cidadePais(G, r);
  if (lon) { const c = P(500); if (!B.pay(c)) return { t: `A passagem até ${lon} sai ${R$(c)}, e o saldo pediu para ficar.`, icon: '💸' }; }
  B.limit(k, 2);
  r.vis = G.year; B.bond(p, B.rand(4, 9)); S('hap', B.rand(1, 3));
  if (real(G)) return ok(fp('vis_real', [
    `Você visitou a ala dos aposentos ${doP(p)}. Chá, biscoito amanteigado e fofoca sobre o protocolo. O mordomo fingiu que não ouviu nada.`,
    `Você passou a tarde com ${quem(p)} no jardim do palácio. ${Ele(p)} apontou cada estátua de antepassado e contou um podre de cada um.`,
    `Você jogou damas com ${quem(p)} na biblioteca real. ${Ele(p)} ganhou, e a vitória vai entrar nos anais do reino, a pedido ${dele(p)}.`
  ]));
  if (r.m >= 2) { const nm = trocaNome(G); return ok(fp('vis_alz', [
    (r.pl === 'casa' || moraCom(G, p)) ? `${Quem(p)} passou a tarde te chamando de ${nm}. Você atendeu por ${nm} com gosto, e a tarde foi boa.` : `${Quem(p)} te recebeu com festa e te chamou de ${nm} a tarde toda. Ninguém corrigiu. Foi uma tarde boa.`,
    `Você levou um álbum de fotos antigas. ${Quem(p)} não reconheceu quase ninguém, mas inventou uma história ótima para cada foto.`,
    `Vocês ouviram rádio a tarde inteira. ${Quem(p)} não sabia o dia da semana, mas sabia a letra de todas as músicas.`
  ])); }
  if (r.pl === 'casa' || moraCom(G, p)) return ok(fp('vis_casa', [
    `Você tirou a tarde para ${quem(p)}: vocês viram reprise de novela, e ${ele(p)} sabia todas as falas e falou junto com os atores.`,
    `Você e ${quem(p)} cortaram as unhas, regaram as plantas e discutiram política. Duas dessas coisas foram tranquilas.`,
    `Você e ${quem(p)} fizeram bolo de fubá. ${Ele(p)} mandou, você obedeceu, e o bolo saiu igualzinho ao da sua infância.`,
    `Você tirou a poeira da caixa de fotos, e ${quem(p)} foi dando nome a cada parente. Um primo apareceu em quatro fotos com quatro cabelos diferentes.`,
    `${Quem(p)} quis te ensinar a costurar um botão. Você já sabia, mas errou de propósito para a aula durar mais.`,
    `Você e ${quem(p)} passaram a tarde na janela, dando nota para o jeito como os vizinhos estacionam. Ninguém passou de 7.`,
    `Você pôs para tocar as músicas da juventude ${doP(p)}. ${Ele(p)} dançou uma inteira apoiad${oP(p)} no encosto da cadeira e disse que a cadeira conduz bem.`,
    `Choveu a tarde toda. Você e ${quem(p)} montaram um quebra-cabeça de mil peças e descobriram, no fim, que eram 999.`
  ]));
  if (r.pl === 'ilpi' || r.pl === 'ilpp') return ok(fp('vis_ilpi', [
    `Você visitou ${quem(p)} na casa de repouso. ${Ele(p)} te mostrou o quarto, a horta e o senhor do 12, "que é muito metido".`,
    `Visita na casa de repouso: ${quem(p)} te apresentou para as mesmas três amigas da última vez, e elas fingiram que era a primeira. É um teatro bonito.`,
    `Você chegou na casa de repouso na hora do bingo. ${Quem(p)} fez sinal para esperar, ganhou um sabonete e só então te deu um abraço.`,
    `Na casa de repouso, ${quem(p)} guardou para você a sobremesa do almoço, embrulhada num guardanapo. Era gelatina. Você comeu tudo.`,
    `Você levou ${quem(p)} para dar uma volta no jardim da casa de repouso. ${Ele(p)} cumprimentou todo mundo pelo nome e, a cada esquina, contou um segredo de alguém.`
  ]));
  if (r.pl === 'irm') { const h = B.npc(r.ih); if (h && h.alive) return ok(fp('vis_irm', [
    `Você foi à casa ${gp(h, 'do seu irmão', 'da sua irmã')} ${F(h)} ver ${quem(p)}. ${Ele(p)} reclamou ${gp(h, 'do', 'da')} ${F(h)} para você e de você para ${gp(h, 'o', 'a')} ${F(h)}. Equilíbrio perfeito.`,
    `Almoço na casa ${gp(h, 'do', 'da')} ${F(h)}: ${quem(p)} sentou na cabeceira e resolveu uma briga sua com ${irm(h)} que começou quando vocês tinham oito anos.`,
    `Você ficou com ${quem(p)} para ${irm(h)} poder sair. ${F(h)} voltou quatro horas depois, com cara de férias, e trouxe um pudim de agradecimento.`
  ])); }
  const ida = lon ? `Você pegou a estrada até ${lon}. ` : '';
  return ok(ida + fp('vis', [
    `Você passou a tarde com ${quem(p)}: consertou a descarga e ouviu a história completa da descarga anterior.`,
    `Café com bolo de padaria na casa ${doP(p)}, com o jornal na TV e um comentário para cada notícia. Você concordou com metade, por estratégia.`,
    `Você levou ${quem(p)} à feira. ${Ele(p)} pechinchou até o pastel e saiu de lá com fama de ${gp(p, 'freguês difícil', 'freguesa difícil')}, que era o que ${ele(p)} queria.`,
    `Vocês jogaram buraco a tarde inteira. ${Quem(p)} ganhou todas e fingiu surpresa em todas.`,
    `Você trocou a lâmpada da cozinha ${doP(p)} e ganhou de pagamento uma marmita de feijão que dá para a semana inteira.`,
    `Você levou ${quem(p)} para tomar sorvete na praça. ${Ele(p)} pediu o sabor de sempre e contou, pela décima vez, como a praça era antes. Ficou melhor na décima.`,
    `Você configurou o celular novo ${doP(p)}. Em dez minutos, ${ele(p)} já tinha mandado áudio para três grupos e uma figurinha de "bom dia" para o padre.`,
    `Você ajudou ${quem(p)} a arrumar o armário e saiu de lá com uma sacola de roupas suas da adolescência, "que ainda servem". Não servem.`
  ]));
};
const video = p => {
  const G = B.G, r = rec(G, p), k = 'cu_vid_' + p.id;
  if (!B.limit(k, 2)) return LIM_VIS;
  r.vis = G.year; B.bond(p, B.rand(3, 6)); S('hap', 1);
  return ok(fp('video', [
    `Chamada de vídeo com ${quem(p)}: vinte minutos vendo o teto (a câmera estava ao contrário) e dez de conversa boa. O teto está precisando de uma mão de tinta.`,
    `Na chamada de vídeo, ${quem(p)} mostrou a planta nova, a vizinha nova e o corte de cabelo novo, nessa ordem de importância.`,
    `Você ligou por vídeo e ${quem(p)} atendeu com o celular colado na orelha. Conversaram assim mesmo, ${ele(p)} de orelha e você de testa.`
  ]));
};
const viagem = p => {
  const G = B.G, r = rec(G, p), k = 'cu_via_' + p.id, c = P(7000);
  if (usou(k, 1)) return { t: `Uma ${oceano(G) ? 'travessia de oceano' : 'viagem dessas'} por ano já está ótimo para o seu bolso${fusoH(G) >= 3 ? ' e para o seu fuso' : ''}.`, icon: '✈️' };
  if (!B.pay(c)) return { t: `A passagem sai ${R$(c)}, e o saldo não deixou embarcar.`, icon: '💸' };
  B.limit(k, 1); r.vis = G.year; B.bond(p, B.rand(10, 14)); S('hap', 5);
  return ok(fp('viagem', [
    `Você ${oceano(G) ? 'atravessou o oceano' : 'pegou um avião'} para passar duas semanas com ${quem(p)} ${noPais(G)}. Voltou com três quilos a mais, uma mala de doces e o coração no lugar.`,
    `Duas semanas com ${quem(p)} ${noPais(G)}: você consertou o que dava, ouviu as novidades da rua inteira e, no aeroporto, ninguém quis ser o primeiro a soltar o abraço.`,
    `Você apareceu ${noPais(G)} sem avisar. ${Quem(p)} abriu a porta, disse "você está magr${o()}" e só chorou depois de pôr a mesa.`,
    `Nas duas semanas ${noPais(G)}, ${quem(p)} te levou em todas as casas da vizinhança para provar que você existe. Você voltou com sete potes de doce para devolver.`
  ]));
};
const carta = p => {
  const G = B.G, k = 'cu_cart_' + p.id;
  if (!B.limit(k, 1)) return { t: 'Você já escreveu este ano. O carteiro da cadeia agradece a moderação.', icon: '✉️' };
  B.bond(p, B.rand(4, 8)); S('hap', 2);
  return ok(fp('carta', [
    `Você escreveu para ${quem(p)}: duas páginas sobre a comida, o pátio e como você está bem (mentira leve). A resposta veio em uma semana, com um coração desenhado e um "come direito".`,
    `Sua carta para ${quem(p)} foi curta, mas a resposta veio longa: notícias da rua, do joelho e da novela, e no fim um "estou te esperando".`
  ]));
};
const medico = async p => {
  const G = B.G, r = rec(G, p);
  if (usou('care_' + p.id, 1)) return { t: `${Quem(p)} já foi ao médico este ano. Mais uma consulta e ${ele(p)} pede música no Bobástico.`, icon: '🩺' };
  const diag = () => (r.m === 1 ? ' ' + diagnostico(G, p, r).replace(/^🧩 /, '') : '');
  if (real(G)) {
    B.limit('care_' + p.id, 1); p.hea = B.clamp((p.hea ?? 60) + B.rand(5, 10)); B.bond(p, 4);
    return ok(fp('med_real', [
      `O médico da corte examinou ${quem(p)} com um estetoscópio banhado a ouro e receitou caminhada no jardim real. ${Ele(p)} reclamou que o jardim é "grande demais".`,
      `O médico da corte mediu a pressão ${doP(p)} três vezes, por protocolo, e anunciou o resultado com trombeta. Doze por oito. Aplausos.`,
      `Consulta na ala real: ${quem(p)} negociou com o médico da corte e trocou o corte do sal pelo corte de dois discursos por mês.`,
      `O médico da corte recomendou repouso. ${Quem(p)} respondeu que descansa profissionalmente há décadas e que ninguém no palácio notou.`
    ]) + diag());
  }
  if (fora(G)) {
    const h = r.pl === 'irm' ? B.npc(r.ih) : null, x = h && h.alive ? h : irmaos(G).find(y => papel(G, y) === 'a');
    const q = r.pl === 'cui' ? `${cuidA(r)}, ${r.cn},` : (r.pl === 'ilpi' || r.pl === 'ilpp') ? 'a enfermeira da casa de repouso' : x ? irm(x) : null;
    if (q) {
      B.limit('care_' + p.id, 1); p.hea = B.clamp((p.hea ?? 60) + B.rand(4, 9)); B.bond(p, 4);
      return ok(fp('med_longe', [
        `Você marcou a consulta de longe, e ${q} levou ${quem(p)} ao geriatra. O relatório chegou pelo zap, com foto da receita e da pressão.`,
        `De longe, você marcou o geriatra, e ${q} foi junto. ${Quem(p)} mandou um áudio do consultório, cochichando, para reclamar do consultório.`,
        `Consulta marcada pela internet, e ${q} de acompanhante. Você participou por vídeo, apoiad${o()} num porta-lápis, e fez mais perguntas que o médico.`
      ]) + diag());
    }
    const c = P(600); if (!B.pay(c)) return { t: `A teleconsulta sai ${R$(c)}, e o saldo não deixou.`, icon: '💸' };
    B.limit('care_' + p.id, 1); p.hea = B.clamp((p.hea ?? 60) + B.rand(3, 7)); B.bond(p, 4);
    return ok(fp('med_tele', [
      `Teleconsulta com geriatra (${R$(c)}): ${quem(p)} conversou mais com o médico do que com você no mês inteiro. A pressão está ótima.`,
      `Teleconsulta (${R$(c)}): ${quem(p)} mostrou o joelho para a câmera, depois o quintal, depois a vizinha. O médico examinou os três.`,
      `Na teleconsulta (${R$(c)}), ${quem(p)} se arrumou como para um casamento e respondeu a tudo com "graças a Deus". O médico pediu exames mesmo assim.`
    ]) + diag());
  }
  const cp = P(1500);
  const i = await UI().modal({ icon: '🩺', title: 'Levar ao médico', text: `Consulta com geriatra para ${quemN(p)}, ${p.age} anos.`, choices: [{ t: `Pelo ${SUS(G)} (grátis, com fila)`, cls: 'primary' }, { t: `Particular (${R$(cp)})` }, { t: 'Agora não' }] });
  if (i !== 0 && i !== 1) return null;
  if (i === 1 && !B.pay(cp)) return { t: `A consulta particular sai ${R$(cp)}, e o saldo não deixou.`, icon: '💸' };
  B.limit('care_' + p.id, 1); B.bond(p, B.rand(5, 9)); S('karma', 2);
  if (i === 0) { p.hea = B.clamp((p.hea ?? 60) + B.rand(4, 9)); return ok(fp('med_sus', [
    `Três meses de fila no posto e um geriatra ótimo no fim: ${quem(p)} saiu com receita nova, a pressão no lugar e o telefone da moça da recepção.`,
    `Vocês chegaram ao posto às seis da manhã, e ${quem(p)} já era ${gp(p, 'o quinto', 'a quinta')} da fila. Às nove, tinha feito quatro amizades e sabia o diagnóstico de todas.`,
    `Consulta no posto: o geriatra cortou dois remédios, manteve um e receitou caminhada. ${Quem(p)} negociou a caminhada até a padaria.`,
    `A enfermeira do posto chamou ${quem(p)} pelo apelido e pela pressão. Exames em dia, vacina no braço e um pirulito que ${ele(p)} fez questão de pedir.`,
    `Deu trabalho achar vaga, mas a consulta saiu. ${Quem(p)} levou uma lista com onze perguntas e voltou com doze respostas: a última era "não, não pode".`
  ]) + diag()); }
  p.hea = B.clamp((p.hea ?? 60) + B.rand(7, 13));
  return ok(fp('med_part', [
    `Consulta particular (${R$(cp)}): uma hora de conversa, exames em dia e ${quem(p)} ${gp(p, 'encantado', 'encantada')} com o médico, que "ouve a gente".`,
    `Consulta particular (${R$(cp)}): a sala de espera tinha café, revista deste ano e poltrona que reclina. ${Quem(p)} pediu para chegar mais cedo da próxima vez.`,
    `Consulta particular (${R$(cp)}): o geriatra desenhou o joelho ${doP(p)} num papel para explicar o tratamento. O desenho foi para a porta da geladeira.`,
    `Consulta particular (${R$(cp)}): remédio ajustado e retorno marcado. No carro, ${quem(p)} perguntou o preço. Você disse que o plano cobriu.`
  ]) + diag());
};
const acCuid = async p => {
  const G = B.G, r = rec(G, p);
  if (usou('cu_pl_' + p.id, 1)) return LIM_PLANO;
  if (r.pl === 'cui') {
    if (!await UI().confirm(`Dispensar ${cuidA(r)}?`, `${r.cn} cuida ${doP(p)} hoje. Sem ${r.cg === 'f' ? 'ela' : 'ele'}, a rotina volta a ser com você e com a família.`, 'Dispensar', 'Manter', '🧑‍⚕️')) return null;
    return fazVis(G, p);
  }
  const pt = partes(G, p, 'cui', r);
  if (pt.me > 0 && B.cash() < pt.me) return contratar(G, p); // sem saldo, a resposta vem antes de prometer parcela
  const txt = `${custoTxt(G, p, pt)}${pt.me > 0 ? ' A primeira parcela sai agora.' : ''}${r.pl === 'casa' ? ` ${Ele(p)} volta para a casa ${dele(p)}.` : ''}`;
  if (!await UI().confirm(`Contratar ${cuidUm(r)}?`, txt, 'Contratar', 'Agora não', '🧑‍⚕️')) return null;
  return contratar(G, p);
};
const acCasa = async p => {
  const G = B.G, r = rec(G, p);
  if (usou('cu_pl_' + p.id, 1)) return LIM_PLANO;
  if (r.pl === 'casa') {
    if (!await UI().confirm(`${Quem(p)} vai voltar para a casa ${dele(p)}?`, `Sem você por perto o dia todo, a rotina passa a ser de visitas.`, 'Voltar', 'Ficar', '🏠')) return null;
    return fazVis(G, p);
  }
  const sp = B.spouse();
  if (!await UI().confirm(`Trazer ${quem(p)} para morar com você?`, `A casa vai ficar mais cheia${sp ? ', e ' + F(sp) + ' vai ter uma opinião sobre isso' : ''}. Não custa nada além de paciência e do controle remoto.`, 'Trazer', 'Agora não', '🏠')) return null;
  return trazer(G, p);
};
const acIlpi = async p => {
  const G = B.G, r = rec(G, p);
  if (usou('cu_pl_' + p.id, 1)) return LIM_PLANO;
  if (ILPI.includes(r.pl)) {
    if (!await UI().confirm(r.pl === 'fila' ? 'Sair da fila?' : 'Tirar da casa de repouso?', 'A rotina volta a ser de visitas, com você por perto.', 'Sim', 'Não', '🏛️')) return null;
    return fazVis(G, p);
  }
  const pt = partes(G, p, 'ilpp', r);
  const i = await UI().modal({ icon: '🏛️', title: 'Casa de repouso', text: `Uma casa de repouso (ILPI) tem gente cuidando o dia todo. A pública é de graça, mas tem fila. A particular custa ${R$(pt.c)} por ano${pt.sav > 0 ? `, pagos pela aposentadoria e pelas economias ${dele(p)}` : `, e a sua parte fica em ${R$(pt.me)}`}.`, choices: [{ t: 'Pública (grátis, com fila)', cls: 'primary' }, { t: `Particular (${pt.sav > 0 ? quem(p) + ' paga' : R$(pt.me) + ' por ano' + (B.cash() < pt.me ? '; o saldo não chega' : '')})` }, { t: 'Agora não' }] });
  if (i === 0) return ilpiPub(G, p);
  if (i === 1) return ilpiPriv(G, p);
  return null;
};
const acIrmao = p => {
  const G = B.G, r = rec(G, p);
  if (usou('cu_pl_' + p.id, 1)) return LIM_PLANO;
  if (r.pl === 'irm') { return fazVis(G, p); }
  return pedirIrmao(G, p);
};
const acVis = p => {
  const G = B.G;
  if (usou('cu_pl_' + p.id, 1)) return LIM_PLANO;
  return fazVis(G, p);
};
CU.act = { visitar, video, viagem, carta, medico, acCuid, acCasa, acIlpi, acIrmao, acVis, dividir: () => dividir(B.G), cobrar: () => cobrarIrmaos(B.G) };

// ======================================================================
// telas
// ======================================================================
const status = (G, p) => {
  if (p.age < 65) return 'Independente, e não aceita ajuda nem para carregar sacola';
  const r = rec(G, p), mt = memTxt(p, r);
  return `${DEP[r.d]}${mt ? ' · ' + mt : ''} · ${planoTxt(G, p, r)}`;
};
const minhaParte = G => {
  const s = st(G);
  let v = 0;
  for (const p of paisVivos(G)) { const r = s.p[p.id]; if (r && (r.pl === 'cui' || r.pl === 'ilpp')) v += partes(G, p, r.pl, r).me; }
  return v;
};
const view = () => {
  const G = B.G, s = st(G), ps = paisVivos(G);
  if (!ps.length) return { title: 'Meus pais', items: [{ empty: 'Seus pais já se foram. A saudade fica guardada em Pessoas, na seção Saudades.' }] };
  const items = [];
  const parte = minhaParte(G);
  const nota = [];
  if (G.prison) nota.push('Da cadeia, o cuidado é por carta. A família segura as pontas aí fora.');
  else if (real(G)) nota.push('No palácio, quem cuida é a equipe real: enfermeiras, mordomos e um médico de plantão.');
  else if (fora(G)) nota.push(`Você mora fora: o cuidado é a distância, com chamada de vídeo e com quem está ${esc(noPais(G))}.`);
  if (parte) nota.push(`Sua parte nos cuidados: <b>${esc(R$(parte))}</b> por ano.`);
  if (s.gt > 0) nota.push(`Já foram ${esc(R$(s.gt))} da sua conta${(G.cpi || 1) >= 1.1 ? ' (' + esc(R$(Math.round(s.gr / 100) * 100)) + ' em valores de hoje, mais ou menos)' : ''}.`);
  if (nota.length) items.push({ note: nota.join(' ') });
  for (const p of ps) items.push({ av: p, t: `${B.relName(p)} · ${F(p)}, ${B.anos(p.age)}`, s: status(G, p), go: true, fn: () => UI().push(() => viewPai(p.id)) });
  const irs = irmaos(G);
  if (irs.length && !real(G)) {
    items.push({ h: irs.length === 1 ? gp(irs[0], 'Irmão', 'Irmã') : irs.every(x => x.g === 'f') ? 'Irmãs' : 'Irmãos' });
    for (const x of irs) items.push({ av: x, t: `${B.relName(x)} · ${F(x)}`, s: papelTxt(G, x) });
    if (!G.prison) {
      if (!s.div) items.push({ icon: '👨‍👩‍👧', t: `Dividir o cuidado com ${osIrm(irs)}`, s: 'Conversa no grupo da família: quem ajuda, quem paga, quem some', fn: () => UI().act(() => dividir(B.G)) });
      else items.push({ icon: '📣', t: `Cobrar ${osIrm(irs)} no grupo`, s: 'Pode dar certo. Pode dar briga', fn: () => UI().act(() => cobrarIrmaos(B.G)) });
    }
  }
  if (!G.prison && G.zap && G.zap.c && G.zap.c.fam && B.sys.zap && B.sys.zap.viewChat) items.push({ icon: '💬', t: 'Grupo da família', s: 'ZapZap', go: true, fn: () => UI().push(() => B.sys.zap.viewChat('fam')) });
  return { title: titulo(G), items };
};
const viewPai = id => {
  const G = B.G, p = B.npc(id);
  if (!p || !p.alive || !ehPai(p)) return { title: 'Cuidados', items: [{ empty: 'Não há mais o que decidir aqui.' }] };
  const r = rec(G, p), mt = memTxt(p, r);
  const lon = cidadePais(G, r);
  const lines = [
    `<b>${esc(DEP[p.age < 65 ? 0 : r.d])}</b>${mt ? ' · ' + esc(mt) : ''}`,
    `Plano: <b>${esc(planoTxt(G, p, r))}</b>${r.pl === 'fila' && r.fila ? ' (previsão: ' + esc(r.fila === 1 ? 'um ano' : r.fila + ' anos') + ')' : ''}`
  ];
  if (r.pl === 'cui' || r.pl === 'ilpp') { const pt = partes(G, p, r.pl, r); lines.push(esc(pt.sav > 0 ? `Custa ${R$(pt.c)} por ano, pagos pela aposentadoria e pelas economias ${dele(p)}.` : `Custa ${R$(pt.c)} por ano; a sua parte é ${R$(pt.me)}.`)); }
  if (lon) lines.push(esc(`Mora ${emC(lon)}: cada visita tem estrada.`));
  if (r.ch) lines.push(esc('Não dirige mais.'));
  const top = `<div class="cu-card"><div class="cu-ic">${p.rel === 'mae' ? '👵' : p.rel === 'pai' ? '👴' : '🧓'}</div><div><h4>${esc(QuemN(p))}, ${esc(B.anos(p.age))}</h4>${lines.map(l => `<p>${l}</p>`).join('')}</div></div>`;
  const items = [];
  const A = (icon, t, s, fn) => items.push({ icon, t, s, fn: () => UI().act(fn) });
  if (G.prison) {
    A('✉️', 'Escrever uma carta', 'Uma por ano, à mão', () => carta(p));
    items.push({ note: 'Atrás das grades, as decisões de cuidado ficam com a família.' });
    return { title: F(p), top, items };
  }
  if (real(G)) {
    A('🫖', 'Visitar os aposentos', 'Chá com protocolo', () => visitar(p));
    A('🩺', 'Chamar o médico da corte', 'Grátis, com estetoscópio dourado', () => medico(p));
    return { title: F(p), top, items };
  }
  items.push({ h: 'Estar por perto' });
  if (fora(G)) {
    A('📱', 'Chamada de vídeo', 'De graça, com a câmera ao contrário', () => video(p));
    A('✈️', `Ir até lá visitar`, `${R$(P(7000))} de passagem`, () => viagem(p));
  } else {
    const junto = r.pl === 'casa' || moraCom(G, p);
    A('🫶', junto ? 'Passar a tarde junto' : 'Visitar', lon ? `${R$(P(500))} de estrada` : junto ? 'Sem sair de casa' : 'Até duas vezes por ano', () => visitar(p));
  }
  if (p.age >= 60) A('🩺', 'Levar ao médico', real(G) ? 'O médico da corte vem ao palácio' : fora(G) ? 'Marcar de longe' : `${SUS(G)} ou particular`, () => medico(p));
  if (p.age >= 65) {
    items.push({ h: 'Plano de cuidado', r: planoTxt(G, p, r) });
    if (r.pl && r.pl !== 'vis') A('🗓️', moraCom(G, p) ? 'Só a rotina de casa' : 'Só visitas e rotina', 'De graça; dá conta enquanto der', () => acVis(p));
    else if (!r.pl) A('🗓️', moraCom(G, p) ? 'Organizar a rotina de casa' : 'Visitas e rotina', 'De graça; dá conta enquanto der', () => acVis(p));
    const ptc = partes(G, p, 'cui', r);
    A('🧑‍⚕️', r.pl === 'cui' ? `Dispensar ${cuidA(r)}` : `Contratar ${cuidUm(r)}`, r.pl === 'cui' ? `${r.cn} cuida ${doP(p)}` : (ptc.me > 0 ? `${R$(ptc.me)} por ano (a sua parte)${B.cash() < ptc.me ? ' · o saldo não chega' : ''}` : `${quem(p)} paga`) + (r.pl === 'casa' ? ` · ${ele(p)} volta para a casa ${dele(p)}` : ''), () => acCuid(p));
    if (r.pl === 'casa') A('🏠', `Voltar para a casa ${dele(p)}`, 'Fim da temporada na sua casa', () => acCasa(p));
    else if (hostOk(G)) A('🏠', 'Trazer para morar com você', 'Casa cheia, coração também', () => acCasa(p));
    if (!moraCom(G, p)) A('🏛️', ILPI.includes(r.pl) ? (r.pl === 'fila' ? 'Sair da fila da casa de repouso' : 'Tirar da casa de repouso') : 'Casa de repouso', ILPI.includes(r.pl) ? planoTxt(G, p, r) : 'Pública com fila ou particular', () => acIlpi(p));
    const irsV = irmaos(G), hV = r.pl === 'irm' ? B.npc(r.ih) : null;
    if (irsV.length && !moraCom(G, p)) A('🧳', r.pl === 'irm' ? `Trazer de volta da casa ${hV ? gp(hV, 'do irmão', 'da irmã') : 'da família'}` : irsV.length === 1 ? `Pedir para ${irm(irsV[0])} receber` : irsV.every(x => x.g === 'f') ? 'Pedir para uma irmã receber' : 'Pedir para um irmão receber', r.pl === 'irm' ? planoTxt(G, p, r) : irsV.length === 1 ? 'Será que topa?' : 'Quem topa?', () => acIrmao(p));
  }
  return { title: F(p), top, items };
};
CU.view = view; CU.viewPai = viewPai;

B.addMenu('people', {
  id: 'cu', order: 16, min: 18, prison: true, top: true,
  cond: G => paisVivos(G).some(p => p.age >= 65),
  item: G => {
    const ps = paisVivos(G), s = st(G);
    const dep = ps.filter(p => s.p[p.id] && s.p[p.id].d >= 1 && p.age >= 65);
    const sub = dep.length ? dep.map(p => `${F(p)}: ${DEP[s.p[p.id].d].toLowerCase()}`).join(' · ') : 'Por enquanto, tudo sob controle';
    return { icon: '🧓', t: titulo(G), s: sub, go: true, hot: dep.some(p => !s.p[p.id].pl && !moraCom(G, p)), fn: () => UI().push(view) };
  }
});
B.addMenu('person', {
  id: 'cu_p', order: 35, min: 18,
  cond: (G, p) => ehPai(p) && p.alive && p.age >= 65,
  item: (G, p) => ({ icon: '🧓', t: 'Cuidados', s: status(G, p), go: true, fn: () => UI().push(() => viewPai(p.id)) })
});

// ======================================================================
// ciclo anual: memória, dependência, planos (depois do envelhecimento, antes dos eventos)
// ======================================================================
const sairDeCasa = (G, p, r) => {
  const h = irmaos(G).find(x => papel(G, x) === 'a' && (x.bond ?? 50) >= 30);
  const por = G.prison ? 'Com você atrás das grades' : B.away() ? 'Com você longe da Terra' : fora(G) ? 'Na sua mudança para fora do país' : 'Sem a sua casa';
  if (h) { r.pl = 'irm'; r.ih = h.id; r.pY = G.year; return `🧳 ${por}, ${quem(p)} foi morar com ${irm(h)}, que mandou foto do quarto arrumado "para ninguém se preocupar".`; }
  r.pl = r.d >= 2 ? 'fila' : 'vis'; r.pY = G.year; if (r.pl === 'fila') r.fila = B.rand(1, 2);
  return `🧳 ${por}, ${quem(p)} voltou para a casa ${dele(p)}${r.pl === 'fila' ? ' e entrou na fila da casa de repouso pública' : ', com a vizinha de olho'}.`;
};
const semDinheiro = (G, p, r, pt) => {
  const irs = st(G).div ? irmaos(G).filter(x => papel(G, x) === 'a') : [];
  const oq = r.pl === 'cui' ? `${r.cg === 'f' ? 'da' : 'do'} ${cuidW(r)}` : 'da casa de repouso';
  // os irmãos seguram um ano; no segundo ano seguido, a família revê o plano
  if (irs.length && r.cob !== G.year - 1) { irs.forEach(x => B.bond(x, -2)); r.pg = G.year; r.cob = G.year; return [`💸 Este ano, a sua parte ${oq} ${doP(p)} (${R$(pt.me)}) não coube no orçamento. ${cap(irmsN(irs))} ${irs.length > 1 ? 'seguraram' : 'segurou'} as pontas, com um "depois a gente acerta" que ninguém vai esquecer.`, 'bad']; }
  const rev = irs.length ? `Pelo segundo ano seguido, a sua parte ${oq} ${doP(p)} não coube no orçamento, e a reunião de família decidiu mudar o plano. ` : '';
  r.cob = null;
  if (r.pl === 'cui') { r.pl = 'vis'; r.pY = G.year; return [rev ? `💸 ${rev}${cap(cuidA(r))}, ${r.cn}, foi dispensad${r.cg === 'f' ? 'a' : 'o'} com bolo e carta de recomendação; agora é revezamento, posto de saúde e a vizinha de olho.` : `💸 Sem dinheiro para manter ${cuidA(r)} ${doP(p)}, você teve que dispensar ${r.cn}. A equipe do posto de saúde passou a visitar ${quem(p)} uma vez por mês, e a vizinha, todo dia.`, 'bad']; }
  r.pl = 'fila'; r.fila = B.rand(1, 2); r.pY = G.year;
  return [`💸 ${rev || 'A casa de repouso particular ficou cara demais. '}${Quem(p)} voltou para casa e entrou na fila da pública; até a vaga sair, ${quemOlha(G, p)}.`, 'bad'];
};
const vagaSaiu = (G, p) => fp('vaga', [
  `🏛️ Saiu a vaga na casa de repouso pública! ${QuemN(p)}, chegou com uma mala, um rádio e a desconfiança de quem vai a uma festa onde não conhece ninguém. Na primeira semana, já conhecia todo mundo.`,
  `🏛️ A fila andou: ${quem(p)} se mudou para a casa de repouso pública. O quarto é dividido com ${gp(p, 'um senhor', 'uma senhora')} que ronca, e ${ele(p)} jura que não ronca. ${gp(p, 'Os dois', 'As duas')} roncam.`
]);
const rodaPlano = (G, p, r) => {
  if (real(G)) { r.pl = ''; return null; }
  if (r.pl === 'casa' && !hostOk(G)) return [1, sairDeCasa(G, p, r)];
  if (r.pl === 'casa' && r.cc && r.cc !== G.city) { const c0 = r.cc; r.cc = G.city; return [2, `🚚 ${Quem(p)} foi junto na mudança ${deC(c0)} ${B.praCid(G.city)}, no banco da frente do caminhão, dando palpite em cada curva.`]; }
  if (r.pl === 'irm') { const h = B.npc(r.ih); if (!h || !h.alive || h.rel !== 'irmao') { r.pl = 'vis'; r.ih = null; r.pY = G.year; return [1, `🧳 ${Quem(p)} voltou para a casa ${dele(p)}, com a vizinha de olho e você no telefone.`]; } }
  if (r.pl === 'fila') { r.fila = (r.fila || 1) - 1; if (r.fila <= 0) { r.pl = 'ilpi'; r.pY = G.year; B.bond(p, -2); return [1, vagaSaiu(G, p)]; } }
  if (CUIDA.includes(r.pl) && (p.hea ?? 60) < 80) p.hea = Math.min(80, (p.hea ?? 60) + B.rand(1, 3));
  if (r.pl === 'casa') { B.bond(p, 2); if (B.chance(0.3)) S('hap', -1); const sp = B.spouse(); if (sp && B.chance(0.3)) B.bond(sp, -1); }
  else if (r.pl === 'cui' || r.pl === 'irm') B.bond(p, 1);
  else if ((r.pl === 'ilpi' || r.pl === 'ilpp') && !(r.vis >= G.year - 1)) B.bond(p, -2);
  if ((r.pl === 'cui' || r.pl === 'ilpp') && r.pg !== G.year) {
    const x = cobrar(G, p, r);
    // quando ele(a) mesmo(a) paga, o diário fala do custo no começo e de três em três anos; quando sai do seu bolso, ano sim, ano não
    if (x.ok) return x.pt.c && (G.year - (r.pY || G.year)) % (x.pt.me > 0 ? 2 : 3) === 1 ? [4, linhaCusto(G, p, r, x.pt)] : null;
    return [1].concat(semDinheiro(G, p, r, x.pt));
  }
  return null;
};
// quem já tem companhia (cuidador, casa de repouso, casa de um irmão) não "ficou sozinho em casa"
const viuvoCuidado = (G, sv, m) => {
  const r = rec(G, sv), h = r.pl === 'irm' ? B.npc(r.ih) : null;
  if (r.pl === 'ilpi' || r.pl === 'ilpp') return fp('soz_ilpi', [
    `🏛️ Depois que ${quem(m)} se foi, ${quem(sv)} pediu para deixar uma cadeira vazia ao lado ${dele(sv)} no refeitório da casa de repouso. No terceiro dia, uma colega sentou nela sem pedir licença. Foi a melhor coisa.`,
    `🏛️ Desde que ${quem(m)} se foi, ninguém na casa de repouso deixa ${quem(sv)} tomar café sem companhia. A escala foi feita pelos próprios moradores e está presa no mural.`
  ]);
  if (h && h.alive) return `🧳 Depois que ${quem(m)} se foi, ${irm(h)} passou a acordar mais cedo para tomar café com ${quem(sv)}. Naquela casa, ninguém toma café sem companhia.`;
  if (r.pl === 'cui') return `🧑‍⚕️ Depois que ${quem(m)} se foi, ${cuidA(r)}, ${r.cn}, passou a almoçar na mesa com ${quem(sv)}, no lugar que ficou vago. "É só para não juntar poeira na cadeira", explicou.`;
  return null;
};
const sozinhoTxt = (G, sv, m) => (real(G)
  ? `👑 Depois que ${quem(m)} se foi, ${quem(sv)} ficou sozinh${oP(sv)} na ala real. Pediu ao mordomo para pôr a mesa para dois, "por protocolo", e ninguém teve coragem de discutir.`
  : fora(G) ? `📱 Depois que ${quem(m)} se foi, ${quem(sv)} ficou sozinh${oP(sv)} em casa. Agora vocês almoçam "${B.gpar(sv, 'juntos', 'juntas')}" aos domingos, por chamada de vídeo, ${B.gpar(sv, 'cada um', 'cada uma')} com o seu prato${fusoH(G) >= 3 ? ' e o fuso no meio' : ''}.`
  : fp('soz', [
    `🏠 Depois que ${quem(m)} se foi, ${quem(sv)} ficou sozinh${oP(sv)} em casa. Liga mais vezes, inventa desculpa para visita e aprendeu a mandar áudio, todos de quatro minutos.`,
    `🏠 ${Quem(sv)} ainda põe a mesa para dois por distração. Você passou a almoçar lá aos domingos, para o segundo prato ter dono.`,
    `🏠 Depois que ${quem(m)} se foi, ${quem(sv)} mudou a poltrona de lugar três vezes. Na quarta, pediu a sua opinião, e você foi até lá só para dar.`,
    `🏠 ${Quem(sv)} agora cozinha meia receita e erra sempre para mais. O pote que sobra tem o seu nome numa fita crepe.`,
    `🏠 ${Quem(sv)} dorme com o rádio ligado desde que ${quem(m)} se foi. Diz que é por causa das notícias. É uma rádio de música.`
  ]));
// linhas do pacote no diário deste ano (os eventos de rotina não falam em ano que já teve notícia)
const conta1 = G => { const s = st(G); if (!s.ly || s.ly.y !== G.year) s.ly = { y: G.year, n: 0 }; s.ly.n++; };
const anoCalmo = G => { const s = st(G); return !(s.ly && s.ly.y === G.year && s.ly.n > 0) && !paisVivos(G).some(p => s.p[p.id] && s.p[p.id].nv); };
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(G), a = G.me.age, out = [];
  const conta = a >= 16 && !B.away();
  let ativo = false;
  for (const p of paisVivos(G)) {
    if (p.age < 68) continue;
    const r = rec(G, p);
    if (r.m === 0 && p.age >= 73 && B.chance(Math.min(0.02, 0.0025 * (p.age - 72)) + ((p.hea ?? 60) < 40 ? 0.01 : 0))) { r.m = 1; r.mY = G.year; if (conta) out.push([3, linhaMem1(G, p)]); }
    else if (r.m === 1 && G.year - (r.mY || G.year) >= 1 && B.chance(CUIDA.includes(r.pl) || real(G) ? 0.35 : 0.15)) { const t = diagnostico(G, p, r); if (conta) out.push([2, t]); }
    const d = Math.max(r.d, depCalc(p, r));
    if (d > r.d) { r.d = d; r.dY = r.dY || {}; r.dY[d] = G.year; r.nv = d; }
    if (a >= 18 && r.pl) {
      const t = rodaPlano(G, p, r);
      if (t && t[1] && (conta || t[0] === 4)) out.push(t);
      if (r.pl) ativo = true;
    }
  }
  if (ativo) s.anos++;
  // quem ficou viúvo(a), no ano seguinte
  if (s.soz && G.year > s.soz.y) {
    const sv = B.npc(s.soz.id), m = B.npc(s.soz.m); delete s.soz;
    if (sv && sv.alive && m && conta && !G.prison && rec(G, sv).pl !== 'casa' && !moraCom(G, sv)) out.push([5, (!real(G) && viuvoCuidado(G, sv, m)) || sozinhoTxt(G, sv, m)]);
  }
  // o inventário do último dos pais, no ano seguinte (de Marte, espera a volta)
  if (s.inv && G.year > s.inv.y && !B.away()) { const iv = s.inv; delete s.inv; const t = inventario(G, iv); if (t) out.push([0, t]); }
  out.sort((x, y) => x[0] - y[0]).slice(0, 2).forEach(x => { B.log(x[1], x[2] || ''); conta1(G); });
}, 60);

// notícia da dependência (depois dos eventos: se o popup do "adulto da casa" já contou, o diário não repete)
const AJUDA = ['com os remédios, o banco e a escada', 'para ir ao mercado, ao banco e ao médico', 'com as contas, que agora vêm "num aplicativo com senha de doze letras"', 'com a escada, a feira e a senha do banco'];
const noticia = (G, p, r, lv) => {
  const a = G.me.age;
  if (real(G)) return `👑 ${QuemN(p)}, passou a precisar de ${lv >= 2 ? 'cuidados o dia todo' : 'ajuda'}. ${fp('not_real', [
    'A corte dobrou a equipe de enfermagem, e o mordomo agora também confere os remédios.',
    `O decreto real de número 412 manda o palácio inteiro andar no ritmo ${dele(p)}. As visitas de Estado ficaram uma hora mais longas.`,
    `A guarda trocou a lança por um braço oferecido em cada escada. ${Ele(p)} escolhe o guarda pelo assunto.`,
    'A poltrona real ganhou almofada, apoio de pé e uma sineta. A sineta está em uso constante.'
  ])}`;
  if (G.prison) return `✉️ Carta da família: ${quem(p)} ${lv >= 2 ? 'agora precisa de alguém por perto o dia todo' : 'passou a precisar de ajuda ' + fp('ajuda', AJUDA)}. Por enquanto, ${quemOlha(G, p)}.`;
  if (a < 18) return `🧓 ${QuemN(p)}, passou a precisar de ajuda ${fp('ajuda', AJUDA)}. Você virou ${g('o encarregado', 'a encarregada')} oficial do controle remoto e das receitas.`;
  const cuida = CUIDA.includes(r.pl) || moraCom(G, p);
  const quemC = r.pl === 'cui' ? `${cuidA(r)}, ${r.cn}, já está lá` : r.pl === 'casa' ? `${ele(p)} já mora com você` : r.pl === 'irm' ? 'tem gente da família por perto o dia todo' : moraCom(G, p) ? (G.cx && G.cx.on ? fp('longe_cx', ['a vizinha tem a chave e você liga de cada cidade', 'uma prima dorme lá e você manda dinheiro de cada praça', 'o porteiro sobe todo dia e te conta tudo por áudio, com efeitos', 'quem está de folga no circo vai lá dormir']) : B.gpar(p, 'vocês moram juntos', 'vocês moram juntas')) : 'a casa de repouso tem gente o dia todo';
  if (lv >= 2) return `🧓 ${Quem(p)}, aos ${p.age}, agora precisa de alguém por perto o dia todo.${cuida ? ' Ainda bem que ' + quemC + '.' : r.pl === 'vis' || r.pl === 'fila' ? ' Só as visitas já não dão conta.' + dica(G) : ' Está na hora de decidir quem cuida.' + dica(G)}`;
  return `🧓 ${QuemN(p)}, ${p.age} anos, passou a precisar de ajuda ${fp('ajuda', AJUDA)}.${cuida ? ' Ainda bem que ' + quemC + '.' : r.pl ? '' : dica(G)}`;
};
B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(G);
  let n = 0;
  for (const p of paisVivos(G)) {
    const r = s.p[p.id]; if (!r || !r.nv) continue;
    const lv = r.nv; r.nv = 0;
    if (s.pop === G.year && s.popP === p.id) continue;
    if (G.me.age < 16 || B.away() || n++) continue;
    B.log(noticia(G, p, r, lv)); conta1(G);
  }
});

// ======================================================================
// a morte de um dos pais: a última conversa, quem ficou e o inventário (encadeia os outros B.onNpcDeath)
// ======================================================================
const trocaNome = G => {
  const irs = irmaos(G);
  if (irs.length) return F(B.pick(irs));
  const tio = B.pick((G.npcs || []).filter(x => x.rel === 'tio' && x.first));
  if (tio) return F(tio);
  return B.firstName(G.me.g === 'f' ? 'f' : 'm', terra(G).k) || 'Tonico';
};
const ultimaConversa = (G, p, pl, r, junto) => {
  if ((p.age || 0) < 50) return null;
  const bond = p.bond ?? 50, gen = p.rel !== 'padrasto', alz = !!(r && r.m >= 2);
  const casa = pl === 'casa' || (junto && gen && G.me.age >= 18);
  if (G.prison) return fp('ult_preso', [
    `✉️ A última carta ${doP(p)} tinha chegado duas semanas antes: três páginas sobre a novela, o joelho e a vizinha, e no fim um "come direito aí". Você leu tantas vezes que o papel ficou mole.`,
    `✉️ Na última visita de domingo, ${quem(p)} tinha levado bolo escondido na marmita e dito que você estava magr${o()}. O bolo passou pela revista; a saudade não vai passar tão cedo.`
  ]);
  if (B.away()) return `🚀 A última mensagem ${doP(p)} tinha chegado com 20 minutos de atraso, como todas: "Tá frio aí em cima? Leva casaco." Você respondeu que sim. Estava.`;
  if (bond < 25) return fp('ult_frio', [
    `💬 Você e ${quem(p)} se falavam pouco. A última conversa foi um "parabéns" seco no seu aniversário. Você ficou com vontade de ter dito mais coisas, e disse, baixinho, no velório.`,
    `💬 A última conversa com ${quem(p)} foi uma discussão boba no Natal. Hoje você perderia aquela discussão de novo, de propósito, só para ter mais uma.`
  ]);
  if (real(G)) return fp('ult_real', [
    `👑 A última audiência ${doP(p)} tinha sido com você, fora da agenda oficial: sem coroa, sem protocolo, só chá e fofoca sobre os duques. O mordomo jura que ouviu risada.`,
    `👑 Na última noite, ${quem(p)} dispensou os criados e pediu que você ficasse mais um pouco. Vocês comeram pão com manteiga na cozinha do palácio, como dois fugitivos.`,
    `👑 A última ordem ${doP(p)} foi para você: "abre essa cortina, que eu quero ver o jardim". A cortina da ala real nunca mais foi fechada.`,
    `👑 No último passeio, ${quem(p)} parou diante do próprio retrato, achou o nariz errado e riu até a guarda rir junto. O retrato continua lá, com o nariz errado.`
  ]);
  if (fora(G) && !casa) return alz
    ? `📱 Na última chamada de vídeo, ${quem(p)} já não sabia direito quem estava na tela, mas sorriu o tempo todo e mandou um beijo para "aquela pessoa bonita". Você aceitou o beijo.`
    : fp('ult_fora', [`📱 Na última chamada de vídeo, ${quem(p)} passou dez minutos mostrando o teto, porque a câmera estava ao contrário, e no fim disse: "Tô te vendo direitinho, viu?". Foi a última conversa, e você também estava vendo ${ele(p)} direitinho.`, `📱 A última chamada de vídeo com ${quem(p)} caiu, voltou e caiu de novo. Quando firmou, ${ele(p)} atendeu dizendo: "Deixa, eu já vi que você está bem." E ficou na linha mais uma hora.`, `📱 Na última ligação, ${quem(p)} contou a previsão do tempo da sua cidade, que acompanhava todo dia pela TV. Ia fazer frio. Fez, e você saiu de casaco.`, `📱 A última mensagem ${doP(p)} foi um áudio de quatro minutos com a panela de pressão ao fundo. Você guardou o áudio, com panela e tudo.`, `📱 Na última chamada, ${quem(p)} perguntou que horas eram aí, como sempre, e se espantou, como sempre.`]);
  if (alz) {
    const dia = casa ? 'Numa das últimas manhãs' : pl === 'ilpi' || pl === 'ilpp' ? 'Na última visita à casa de repouso' : 'Na última visita';
    return gen ? fp('ult_alz', [
      `💬 ${dia}, num dia bom, ${quem(p)} te reconheceu na hora, segurou a sua mão e perguntou se você estava comendo direito. Foi a última conversa, e foi das boas.`,
      `💬 ${dia}, ${quem(p)} já não lembrava o seu nome, mas lembrou inteirinha a música que cantava para você dormir. Vocês cantaram ${B.gpar(p, 'juntos', 'juntas')}, desafinando no mesmo lugar.`
    ]) : `💬 ${dia}, num dia bom, ${quem(p)} te reconheceu na hora, segurou a sua mão e perguntou se você estava comendo direito. Foi a última conversa, e foi das boas.`;
  }
  if (casa) return fp('ult_casa', [
    `💬 Na última manhã, ${quem(p)} reclamou que o café estava fraco e pediu mais um pão. Você vai lembrar disso toda vez que passar um café.`,
    `💬 Na última noite, ${quem(p)} ficou até tarde vendo novela com você e comentando a roupa de todo mundo. Cochilou no sofá, como sempre, e você pôs a manta ${gp(p, 'nele', 'nela')}, como sempre.`,
    `💬 No último domingo, ${quem(p)} fez questão de mexer a panela do almoço "só para conferir o sal". Conferiu, aprovou e disse que estava quase tão bom quanto o ${dele(p)}.`,
    `💬 Na última semana, ${quem(p)} resolveu te ensinar, de novo, a dobrar lençol de elástico. Você ainda não sabe.`,
    `💬 Na véspera, ${quem(p)} perguntou se você ia demorar no mercado. Você demorou, porque tinha fila. Quando voltou, tinha café pronto e pergunta sobre a fila.`
  ]);
  if (pl === 'ilpi' || pl === 'ilpp') return `💬 Na última visita à casa de repouso, ${quem(p)} te apresentou para uma amiga como "${gen ? g('meu filho, aquele', 'minha filha, aquela') : g('meu enteado, aquele', 'minha enteada, aquela')} que eu te falei". Você nunca vai saber o que foi falado, mas, pelo sorriso, foi coisa boa.`;
  if (G.me.age < 18) return `💬 Na última noite, ${quem(p)} passou no seu quarto para dar boa-noite e reclamar da bagunça. Você reclamou de volta. Foi a última conversa, e foi do jeitinho de vocês.`;
  return fp('ult', [
    `💬 A última conversa com ${quem(p)} foi por telefone, sobre nada: o preço do tomate e se ia chover no fim de semana. Você não sabia que era a última. Talvez por isso tenha sido tão boa.`,
    r && r.d >= 2 ? `💬 Na última visita, ${quem(p)} pediu para você abrir a janela "para ver o movimento" e ficou comentando quem passava na rua. Você nunca mais vai olhar uma janela do mesmo jeito.` : `💬 Na última visita, ${quem(p)} te acompanhou até o portão, como sempre, e ficou acenando até você virar a esquina. Você virou a esquina devagar.`,
    `💬 A última coisa que ${quem(p)} te disse foi "leva um casaco, que vai esfriar". Esfriou. Você estava de casaco.`,
    `💬 Na última ligação, ${quem(p)} quis desligar logo, para a sua conta não vir cara. Faz vinte anos que ligação não custa nada. Você nunca contou.`,
    `💬 Na última vez em que vocês se viram, ${quem(p)} perguntou se você tinha comido. Você disse que sim. Veio um prato assim mesmo, e você comeu tudo.`,
    gen ? `💬 Na última semana, ${quem(p)} contou de novo a história do dia em que você nasceu. Errou a hora, o hospital e o tempo que fazia. Você não corrigiu nada.` : `💬 Na última semana, ${quem(p)} pediu para você explicar, outra vez, como se aumenta a letra do celular. Você explicou. Demorou de propósito.`,
    `💬 A última mensagem ${doP(p)} no seu celular é um bom-dia com flores e um "Deus abençoe" em letra dourada. Você não vai apagar nunca.`
  ]);
};
const antesDaMorte = p => {
  const G = B.G;
  if (!G || !G.me || G.dead || !ehPai(p)) return null;
  const gen = p.rel !== 'padrasto';
  const outros = paisVivos(G).filter(x => x !== p && x.rel !== 'padrasto');
  const ultimo = gen && !outros.length;
  // mesma conta do world.js (o dinheiro é dele; aqui só se conta a história)
  let est = 0, n = 0, low = false;
  if (gen && (p.money || 0) > 0) {
    est = riqueza(G, p);
    const ausente = B.parents().length > 0;
    n = ausente ? 0 : Math.max(1, B.npcs('irmao').filter(x => !(x.rlHalf && p.rel === 'mae')).length + 1);
    low = (p.bond ?? 50) < 20;
  }
  // morava junto: o endereço do home.js ainda é "com os pais" (o pai ou a mãe já saiu da lista dos vivos)
  return { ultimo, est, n, low, outros, junto: !!(G.hm && G.hm.key === 'p') && !fora(G) && !G.prison };
};
const depoisDaMorte = (p, cause, pre) => {
  const G = B.G;
  if (!G || !G.me || G.dead) return;
  const s = st(G), r = s.p[p.id] || null, pl = r ? r.pl : '';
  if (r) { r.pl = ''; r.morto = G.year; }
  if (G.me.age >= 14 && !(r && r.ul)) { const t = ultimaConversa(G, p, pl, r, pre.junto); if (t) { B.log(t); if (r) r.ul = 1; } }
  // viuvez só entre pai e mãe que ainda eram um casal (padrasto/madrasta do legado não era par de quem ficou)
  if (pre.outros.length && p.rel !== 'padrasto' && !(G.flags && G.flags.parentsDivorced)) { for (const x of pre.outros) rec(G, x).so = G.year; s.soz = { id: pre.outros[0].id, m: p.id, y: G.year }; }
  if (pre.ultimo && G.me.age >= 18) s.inv = { y: G.year, id: p.id, est: pre.est, n: pre.n, low: pre.low ? 1 : 0, pl: pl || '', ih: (r && r.ih) || null, sv: (r && r.svi) || 0, j: pre.junto ? 1 : 0 };
};
if (!(B.onNpcDeath && B.onNpcDeath._cu)) {
  const d0 = B.onNpcDeath;
  const w = function (p, cause) {
    let pre = null;
    try { pre = antesDaMorte(p); } catch (e) { console.error('cu morte', e); pre = null; }
    const res = d0 ? d0.apply(this, arguments) : undefined;
    try { if (pre) depoisDaMorte(p, cause, pre); } catch (e) { console.error('cu morte', e); }
    return res;
  };
  w._cu = true;
  if (d0 && d0._ifHer) w._ifHer = true;
  B.onNpcDeath = w;
}

// ---------- o inventário (no ano seguinte à morte do último dos pais): cartório, a casa, a arrumação ----------
// dinheiro: nenhum. As economias já foram divididas pelo world.js na morte; aqui só se conta como foi.
const vendeuAntes = iv => !B.rico() && iv.est < P(300000) && (iv.pl === 'ilpp' || (iv.pl === 'ilpi' && iv.sv >= 2));
const casaDestino = (G, iv, p) => {
  const K = CASA(G), irs = irmaos(G);
  const fam = G.flags && G.flags.hm_casaFam != null && G.flags.hm_casaFam >= iv.y;
  if (fam) return irs.length ? `${K.A} ficou com você, que morava lá, e ${osIrm(irs)} ${irs.length > 1 ? 'assinaram' : 'assinou'} a renúncia no cartório com um suspiro coletivo.` : '';
  if ((G.assets || []).some(x => x.kind === 'casa' && /Casa da infância/.test(x.name || ''))) return 'A casa da infância já era sua desde que você comprou, e continua com as marcas de altura no batente.';
  const h = iv.pl === 'irm' && iv.ih ? B.npc(iv.ih) : null;
  const pobre = !B.rico(G) && (iv.est < P(20000) || (G.cls === 'pobre' && iv.est < P(200000))); // com filho milionário, ninguém pagou aluguel por décadas
  if (iv.pl === 'casa' || iv.j) {
    const favor = iv.pl !== 'casa' && (G.flags || {}).despejoY, sp = B.spouse && B.spouse();
    const fc = favor ? `onde ${sp ? 'vocês estavam' : 'você estava'} de favor desde o despejo` : `fechad${K.o} desde que ${ele(p)} foi morar com você`;
    if (pobre) return `${K.A} ${dele(p)}, ${fc}, era alugad${K.o}. Vocês devolveram a chave ao dono, que lembrava de cada infiltração e quis ficar com o vaso da entrada.`;
    if (iv.est >= P(150000) || B.rico(G)) return `${K.A} ${dele(p)}, ${fc}, foi vendid${K.o} antes da partilha. O dinheiro entrou ${iv.n === 1 ? 'nas economias' : 'nas economias divididas'}, e a samambaia da varanda foi morar com você.`;
    return `${K.A} ${dele(p)}, ${fc}, foi vendid${K.o} para pagar as contas do fim. O que sobrou entrou nas economias, e a samambaia da varanda foi morar com você.`;
  }
  if (h && h.alive) return `${K.A} ${dele(p)}, fechad${K.o} desde que ${ele(p)} foi morar com ${irm(h)}, ficou com ${gp(h, 'ele', 'ela')}, por acordo de todo mundo. Quase todo mundo.`;
  const dev = iv.n === 1 ? 'Você devolveu' : 'Vocês devolveram';
  if (pobre && (G.evDone || {}).md_pais_casa != null) return `O apartamento “sem escada e sem goteira” era alugado. Tinha uma goteira, em cima do tanque, e ninguém nunca contou para você. ${dev} a chave numa sexta.`; // mid.js: a casa antiga já tinha sido vendida
  if (pobre) return `${K.A} era alugad${K.o} havia décadas. ${dev} a chave ao dono, que pediu para ficar cinco minutos na sala, sem acender a luz.`;
  // só quem não deixou uma fortuna precisou vender o imóvel para pagar a casa de repouso
  if (vendeuAntes(iv)) return `${K.A} já tinha sido vendid${K.o} para pagar a casa de repouso, e ${ele(p)} dizia que tinha sido o melhor negócio da vida: "troquei escada por bingo".`;
  const cuidou = irs.find(x => st(G).ir[x.id] === 'a');
  if (cuidou && B.chance(0.5)) return `${K.A} ficou com ${irm(cuidou)}, que cuidou de perto até o fim: ${irs.length > 1 ? 'os outros abriram mão da parte deles no cartório. Ninguém discutiu. Quase ninguém.' : 'você abriu mão da sua parte no cartório e só pediu para ficar com o rádio.'}`;
  const ecos = iv.n === 1 ? 'nas economias' : 'nas economias divididas';
  if (iv.est >= P(300000) || B.rico(G)) return fora(G) ? `${K.A} foi vendid${K.o} antes da partilha, e o dinheiro entrou ${ecos}. Você assinou tudo no consulado, por procuração, e pediu para alguém passar a mão no batente da porta por você.`
    : `${K.A} foi vendid${K.o} antes da partilha, e o dinheiro entrou ${ecos}. No dia da entrega das chaves, você passou a mão no batente da porta e foi embora devagar.`;
  return fp('casa_v', [
    `${K.A} foi vendid${K.o} para quitar o que o fim da vida deixou: hospital, farmácia, a cadeira de banho e um carnê de colchão que ninguém sabia que existia. O que sobrou entrou ${ecos}.`,
    `${K.A} foi vendid${K.o} para pagar as contas do fim: hospital, remédio, a cama hospitalar alugada e o IPTU atrasado. Sobrou pouco, e o pouco entrou na partilha.`
  ]);
};
const arrumacao = (G, p, irs, iv) => {
  const f = G.flags || {};
  const md = G.evDone && G.evDone.md_caixa_fotos != null;
  const exterior = terra(G).k !== G.country || (f.tr_fora || 0) > 0;
  const fica = !!(G.flags && G.flags.hm_casaFam != null && G.flags.hm_casaFam >= iv.y);
  const um = irs.length === 1;
  // a casa já não era da família: o que ficou para arrumar foi o quarto da casa de repouso
  if (!fica && !((G.assets || []).some(x => x.kind === 'casa' && /Casa da infância/.test(x.name || ''))) && !(iv.est < P(20000) || (G.cls === 'pobre' && iv.est < P(200000))) && vendeuAntes(iv)) {
    const q = fp('arruma_ilpi', [
      `No quarto da casa de repouso, tudo ${dele(p)} coube em quatro caixas: as fotos, o rádio, a cartela da sorte do bingo e todos os seus boletins, inclusive aquele da nota vermelha.`,
      `Na gaveta do quarto da casa de repouso, a agenda de telefones ainda tinha o número do moço do gás de ${G.year - B.rand(30, 45)}, com uma estrela do lado.`
    ]);
    return q + (fora(G) ? ' Uma das enfermeiras te mostrou tudo por vídeo, com calma, uma coisa de cada vez.' : irs.length ? ' Vocês dividiram as caixas no estacionamento, sentados no porta-malas, contando histórias que cada um lembrava de um jeito diferente.' : ` Na saída, uma amiga ${dele(p)} te deu um pote com etiqueta: "${G.me.first}: não mexer". Era pudim.`);
  }
  const t = fp('arruma', [
    exterior ? 'Na gaveta da cômoda estavam todos os cartões-postais que você mandou do exterior, em ordem de data, com os erros de português corrigidos a caneta.' : 'No armário estavam todos os seus boletins desde o primeiro ano, inclusive aquele da nota vermelha que você jurava ter sumido.',
    'A gaveta da cozinha guardava 312 sacolinhas de mercado dobradas em triângulo. A família dividiu em partes iguais, por respeito.',
    `A agenda de telefones ${dele(p)} ainda tinha o número do moço do gás de ${G.year - B.rand(30, 45)}, com uma estrela do lado.`,
    md ? 'Atrás da porta do guarda-roupa, as marcas de altura de todos os netos, com data e comentário ("cresceu, mas continua respondão").' : 'Num álbum de capa de couro, as fotos tinham legenda escrita a caneta: "praia, aquele dia em que alguém comeu areia". Alguém era você.'
  ]);
  if (fora(G) && !fica) return t + (irs.length
    ? ` ${um ? `${Irm(irs[0])} arrumou` : `${cap(osIrm(irs))} arrumaram`} tudo com você na chamada de vídeo, apoiad${o()} numa caixa: "isso fica ou vai?". Ficou quase tudo.`
    : ` Você voltou por duas semanas para arrumar tudo. No congelador tinha um pote com etiqueta: "${G.me.first}, quando vier". Era feijão.`);
  if (irs.length) return t + ' ' + fp('arruma_irm', [
    ePredio(G)
      ? `No fim da arrumação, cada um levou um vaso da varanda. O seu continua dando folha; ${um ? `o ${gp(irs[0], 'do seu irmão', 'da sua irmã')} morreu em uma semana, e o assunto não é mencionado no almoço` : 'os outros morreram em uma semana, e o assunto é evitado'}.`
      : `No fim da arrumação, cada um levou uma muda do quintal. A sua pegou; ${um ? `a ${gp(irs[0], 'do seu irmão', 'da sua irmã')} morreu em uma semana, e o assunto não é mencionado no almoço` : 'as outras morreram em uma semana, e cada um culpa a janela do outro'}.`,
    fica ? 'Vocês fizeram um lanche no chão da sala, como na infância, contando histórias que cada um lembrava de um jeito diferente.' : `Vocês fizeram um último lanche ${ePredio(G) ? 'no apartamento vazio' : 'na casa vazia'}, sentados no chão, contando histórias que cada um lembrava de um jeito diferente.`
  ]);
  return t + ` Na primeira semana sem ${ele(p)}, você abriu a geladeira por hábito. Tinha um pote escrito "${G.me.first}: não mexer". Era pudim.`;
};
const inventario = (G, iv) => {
  const p = B.npc(iv.id);
  if (!p) return null;
  const irs = irmaos(G);
  const meses = B.rand(8, 19);
  const dg = B.chance(0.5) ? 'm' : 'f';
  const dn = (B.freshName ? B.freshName(dg, terra(G).k) : B.firstName(dg, terra(G).k)) || (dg === 'm' ? 'Valdir' : 'Cleide');
  const desp = dg === 'm' ? `um despachante, Seu ${dn},` : `uma despachante, Dona ${dn},`;
  if (real(G)) return `📜 O testamento ${doP(p)} foi lido no salão nobre, com trombeta e tabelião de peruca. Os bens pessoais foram divididos sem briga, a não ser pela coleção de chapéus, que segue em disputa.`;
  let din = '';
  if (iv.est > 0) {
    if (iv.n === 1) din = ` As economias (${R$(iv.est)}) ficaram para você${(G.npcs || []).some(x => x.rel === 'irmao') ? '' : `, ${g('filho único', 'filha única')}`}; uns 8% ficaram entre imposto e cartório.`;
    else din = ` As economias (${R$(iv.est)}) foram divididas${iv.n > 1 ? ' em ' + iv.n + ' partes' : ''}; uns 8% ficaram entre imposto e cartório.`;
    if (iv.low) din += ` A sua parte veio menor: no testamento, ${quem(p)} deixou a parte livre para quem esteve por perto.`;
  } else din = ' Economia, não tinha: o que sobrou foram as coisas e as histórias.';
  const preso = G.prison ? ' Você assinou tudo da cadeia, por procuração, e a família resolveu o resto.' : '';
  return `📜 O inventário ${doP(p)} levou ${meses} meses, ${B.rand(3, 9)} idas ao cartório e ${desp} ${['que resolvia tudo "até sexta"', 'que atendia o telefone dizendo "já ia te ligar"', 'que pediu a mesma certidão três vezes, cada vez "mais atualizada"', 'que sabia o nome de todos os carimbos'][((G.gen || 1) * 2 + (p.rel === 'mae' ? 1 : 0)) % 4]}.${din} ${casaDestino(G, iv, p)}${preso}${G.prison ? '' : ' ' + arrumacao(G, p, irs, iv)}`.replace(/ {2,}/g, ' ').trim();
};
CU.inventario = inventario;

// ======================================================================
// eventos (prefixo cu_)
// ======================================================================
const popLivre = G => { const s = st(G); return (s.pop == null || G.year - s.pop >= 4) && !(B.anoCheio && B.anoCheio(G)); };
// "o adulto da casa": um dos pais passou a precisar de ajuda e ainda não há plano
const alvoAdulto = G => {
  const s = st(G);
  const ps = paisVivos(G).filter(p => p.age >= 65 && s.p[p.id] && s.p[p.id].d >= 1 && !s.p[p.id].pl);
  return ps.sort((a, b) => s.p[b.id].d - s.p[a.id].d)[0] || null;
};
B.ev({
  id: 'cu_adulto', min: 21, max: 85, p: 0.2,
  cond: G => livre(G) && !real(G) && popLivre(G) && !!alvoAdulto(G),
  setup: G => { const p = alvoAdulto(G); if (!p) return null; const s = st(G); s.pop = G.year; s.popP = p.id; rec(G, p).nv = 0; return { p, k: B.rand(0, 2) }; },
  icon: '🧓', dx: (G, c) => `Cuidar de ${c.p.first}`, title: () => g('O adulto da casa', 'A adulta da casa'),
  text: (G, c) => {
    const p = c.p, r = rec(G, p);
    if (moraCom(G, p)) return `Você mora com ${quem(p)}, e este ano os papéis se inverteram: o médico explica o remédio olhando para você, o banco liga para você e é você quem manda ${ele(p)} levar casaco. ${QuemN(p)}, ${p.age} anos, precisa de ajuda. E agora?`;
    if (r.m >= 1) return `${Quem(p)} saiu para a feira e foi parar no ponto final do ônibus, de papo com o motorista. Voltou de carona com ele, feliz da vida, mas a família entendeu o recado: ${quemN(p)}, ${p.age} anos, precisa de alguém por perto. E agora?`;
    return [
      `O médico explicou o remédio novo olhando para você, e não para ${quem(p)}. Na saída, ${ele(p)} te deu o braço para atravessar a rua. Foi aí que caiu a ficha: agora você é ${g('o adulto', 'a adulta')} da casa. E agora?`,
      `${QuemN(p)}, ${p.age} anos, te entregou um papelzinho dobrado com a senha do banco, "pra você ir se acostumando". Os remédios, as contas e a escada já não são coisa de uma pessoa só. E agora?`,
      `O gerente do banco ligou para VOCÊ para falar das contas ${doP(p)}. A farmácia também. E a vizinha. Ninguém avisou, mas você virou ${g('o adulto', 'a adulta')} da casa. E agora?`
    ][c.k % 3];
  },
  choices: [
    { t: (G, c) => (moraCom(G, c.p) ? 'Organizar a rotina da casa' : 'Visitar mais e organizar os remédios'), fx: (G, c) => { B.memory(`Virou ${g('o adulto', 'a adulta')} da casa`, '🧓', c.p.id); return fazVis(G, c.p, 'pop'); } },
    { t: (G, c) => textoCuid(G, c.p), cond: (G, c) => podeCuid(G, c.p), fx: (G, c) => contratar(G, c.p, 'pop') },
    { t: (G, c) => `Trazer ${ele(c.p)} para morar com você`, cond: G => hostOk(G), fx: (G, c) => trazer(G, c.p, 'pop') },
    { t: G => `Chamar ${osIrm(irmaos(G))} para dividir`, cond: G => irmaos(G).length > 0, fx: (G, c) => { const t = dividir(G, c.p); return typeof t === 'object' && t ? { t: t.t + dica(G), c: t.c } : t; } },
    { t: 'Procurar uma casa de repouso pública', cond: (G, c) => !hostOk(G) && !irmaos(G).length && !moraCom(G, c.p), fx: (G, c) => ilpiPub(G, c.p, 'pop') }
  ]
});

// alvo com dependência ou plano (para as linhas de rotina)
const alvoRotina = G => {
  const s = st(G);
  const ps = paisVivos(G).filter(p => p.age >= 65 && s.p[p.id] && (s.p[p.id].d >= 1 || s.p[p.id].pl));
  return ps.length ? B.pick(ps) : null;
};
const rotina = (G, p) => {
  const r = rec(G, p);
  if (G.prison) return fp('rot_preso', [
    `✉️ Chegou carta ${doP(p)} na cadeia: três páginas sobre o joelho, a novela e a vizinha, e no fim um "estou rezando por você". Você leu no pátio, escondido.`,
    `✉️ Na visita de domingo, ${quem(p)} apareceu de bengala, "só para charme". A bengala tem adesivo de time.`
  ]);
  if (real(G)) return fp('rot_real', [
    `👑 No palácio, o médico da corte mede a pressão ${doP(p)} toda manhã com um aparelho banhado a ouro. A pressão está ótima; o aparelho, nem tanto.`,
    `👑 ${Quem(p)} dispensou a cadeira de rodas real ("cafona") e agora circula pelos corredores do palácio num carrinho de golfe com brasão.`
  ]);
  if (fora(G) && !['casa'].includes(r.pl)) return fp('rot_fora', [
    `📱 Cuidar de longe: você sabe a pressão ${doP(p)} de cor, pelo zap, e o nome do cachorro da vizinha que manda notícias.`,
    fusoH(G) >= 8 ? `📱 Por causa do fuso, ${quem(p)} te deseja boa-noite quando você está acordando. Vocês combinaram que vale para os dois.`
      : fusoH(G) >= 3 ? `📱 Por causa do fuso, ${quem(p)} sempre liga na hora errada: ou é cedo demais, ou você está no meio de alguma coisa. Você atende assim mesmo.`
        : `📱 ${Quem(p)} liga todo domingo e deixa o celular na mesa durante o almoço. Você almoça junto, do outro lado da tela, e às vezes alguém te oferece sobremesa.`,
    `📱 Na chamada de vídeo, ${quem(p)} mostrou a geladeira cheia "para você não se preocupar". Era de potes de margarina, mas você entendeu a intenção.`
  ]);
  if (r.pl === 'cui') return fp('rot_cui', [
    `🧑‍⚕️ ${cap(cuidA(r))}, ${r.cn}, descobriu que ${quem(p)} rouba no dominó. Agora os jogos valem palito de fósforo, e a vigilância é dobrada.`,
    `🧑‍⚕️ ${Quem(p)} reclama ${r.cg === 'f' ? 'da' : 'do'} ${r.cn} para você e elogia ${r.cg === 'f' ? 'a' : 'o'} ${r.cn} para a vizinha. Você entendeu que está tudo ótimo.`,
    `🧑‍⚕️ ${r.cn} ensinou ${quem(p)} a fazer chamada de vídeo. Agora ${ele(p)} liga às 6h40 para mostrar o passarinho da janela.`,
    `🧑‍⚕️ ${cap(cuidA(r))}, ${r.cn}, fez aniversário, e ${quem(p)} organizou a festa: bolo, refrigerante e uma vaquinha que você só descobriu pelo Pix.`
  ]);
  if (r.pl === 'casa') {
    const k = B.kids().find(x => x.age >= 7 && x.age < 18 && !x.away);
    return fp('rot_casa', [
      `🏠 Com ${quem(p)} morando com você, a TV vive no volume 47 e o almoço sai às 11h em ponto. Ninguém lembra de ter votado nisso.`,
      `🏠 ${Quem(p)} reorganizou a sua cozinha. Os copos agora ficam onde sempre deveriam ter ficado, segundo ${ele(p)}.`,
      `🏠 ${Quem(p)} acorda às 5h e acha que a casa inteira também acordou. A casa inteira acordou.`,
      k ? `🏠 ${Quem(p)} ensinou ${F(k)} a jogar truco e a roubar no truco, nessa ordem.` : `🏠 ${Quem(p)} adotou o sofá da sala como território. Visita agora senta na cadeira da cozinha.`
    ]);
  }
  if (r.pl === 'irm') {
    const h = B.npc(r.ih);
    if (h && h.alive) return fp('rot_irm', [
      `🧳 ${Quem(p)} mora com ${irm(h)}. Você liga todo dia e ouve as reclamações dos dois lados, de graça.`,
      `🧳 ${Irm(h)} manda no grupo fotos ${doP(p)} na varanda, tomando sol, com a legenda "tudo sob controle". Em uma delas, ${ele(p)} está claramente fugindo do protetor solar.`
    ]);
  }
  if (r.pl === 'ilpi' || r.pl === 'ilpp') return fp('rot_ilpi', [
    `🏛️ Na casa de repouso, ${quem(p)} virou ${gp(p, 'o rei', 'a rainha')} do bingo de quarta. Recebe o prêmio (um sabonete) com pose de quem ganhou a Copa.`,
    `🏛️ A enfermeira da casa de repouso contou que ${quem(p)} fala de você para todo mundo. Pelo jeito, você é muito importante e muito ocupad${o()}. Você ficou sem graça.`,
    `🏛️ ${Quem(p)} organizou um abaixo-assinado na casa de repouso pela volta do pudim de sexta. Ganhou. É a pessoa mais respeitada do corredor.`,
    r.so ? `🏛️ ${Quem(p)} arrumou um amor no baile de sexta da casa de repouso e pediu para você não contar para ninguém. A casa de repouso inteira já sabe.` : `🏛️ ${Quem(p)} montou na casa de repouso um clube de palavras cruzadas. São quatro sócios e uma briga por semana sobre o que é "rio da Itália em três letras".`
  ]);
  if (r.pl === 'fila') return `🏛️ ${Quem(p)} continua na fila da casa de repouso pública. A assistente social liga de vez em quando para dizer que "está andando". Não diz para onde.`;
  if (moraCom(G, p)) return fp('rot_junto', [
    `🫶 Morar com ${quem(p)} agora tem escala: você cuida dos remédios e das contas; ${ele(p)} cuida de te mandar levar casaco. Ninguém abre mão da sua parte.`,
    `🫶 Em casa, ${quem(p)} assumiu o cargo de fiscal da sua alimentação: comenta cada prato, cada horário e cada "isso aí não sustenta".`,
    `🫶 Você instalou barra de apoio no banheiro e luz de corredor com sensor. ${Quem(p)} chamou de "exagero" e usa as duas todo dia.`
  ]);
  if (r.pl === 'vis') return fp('rot_vis', [
    `🫶 Almoço de domingo na casa ${doP(p)}: você chega com as compras, conserta o chuveiro, confere os remédios e sai com marmita. Tem gente que chama isso de visita.`,
    `🫶 Você pôs um alarme no celular ${doP(p)} para os remédios. ${Ele(p)} desligou o alarme e anotou os horários num papel na geladeira, "que é mais confiável".`,
    `🫶 ${Quem(p)} te liga toda noite às 20h em ponto. Se você não atende, às 20h05 já ligou para a vizinha, para a farmácia e para a rádio do bairro.`
  ]);
  return fp('rot_sem', [
    `🧓 ${Quem(p)} anda precisando de ajuda, e quem tem aparecido é a vizinha. Ela te mandou mensagem: "tá tudo bem, mas aparece".${dica(G)}`,
    `🧓 ${Quem(p)} escorregou no tapete da sala. Não foi nada sério, mas ${ele(p)} passou dois dias escondendo o roxo de você.${dica(G)}`
  ]);
};
B.evCap(B.ev({
  id: 'cu_rotina', min: 18, max: 100, p: 0.3, prison: true,
  cond: G => !!G && !G.dead && !B.away() && anoCalmo(G) && !!alvoRotina(G),
  setup: G => { const p = alvoRotina(G); if (!p) return null; const t = rotina(G, p); return t ? { p, t } : null; },
  icon: '🧓', fx: (G, c) => { conta1(G); return c.t; }
}), { cd: 3, max: 6 });

// memória que falha (antes e depois do diagnóstico)
const alvoMem = G => { const s = st(G); const ps = paisVivos(G).filter(p => s.p[p.id] && s.p[p.id].m >= 1 && s.p[p.id].mY !== G.year); return ps.length ? B.pick(ps) : null; };
const memLinha = (G, p) => {
  const r = rec(G, p);
  if (r.m < 2) return fp('alz1', [
    `🧩 ${Quem(p)} procurou os óculos a manhã toda. Estavam na cabeça ${dele(p)}. Estavam na cabeça ontem também.`,
    `🧩 ${Quem(p)} saiu para comprar pão e voltou com fósforo, muito fósforo, e nenhum pão. Disse que o pão "acabou". A padaria discorda.`
  ]);
  const sp = B.spouse(), perto = moraCom(G, p) || r.pl === 'casa';
  return fp('alz2', [
    `🧩 ${Quem(p)} te chamou de ${trocaNome(G)} ${perto ? 'a tarde inteira e, na hora da janta' : 'a visita inteira e, na saída'}, pediu: "dá um beijo n${o()} ${G.me.first} por mim". Você deu.`,
    `🧩 ${Quem(p)} guardou o controle remoto na geladeira e o queijo na gaveta das meias. Achou o queijo antes de você.`,
    `🧩 ${Quem(p)} não lembra o que almoçou, mas cantou inteirinha uma música de ${G.year - p.age + B.rand(17, 25)}, com os erros de letra originais.`,
    `🧩 Num dia bom, ${quem(p)} lembrou o seu apelido de criança e o nome da sua professora do primário, e pediu o seu prato preferido. Você fez. Errou o sal. Estava perfeito.`,
    sp ? `🧩 ${Quem(p)} perguntou três vezes quem era ${F(sp)}. Na terceira, cochichou: "gostei, viu? Não deixa escapar".` : `🧩 ${Quem(p)} perguntou três vezes se você já tinha casado. Na terceira, você inventou um casamento na praia, e ${ele(p)} adorou os detalhes.`
  ]);
};
B.evCap(B.ev({
  id: 'cu_alz', min: 16, max: 100, p: 0.45,
  cond: G => livre(G) && !real(G) && anoCalmo(G) && !!alvoMem(G),
  setup: G => { const p = alvoMem(G); return p ? { p, t: memLinha(G, p) } : null; },
  icon: '🧩', fx: (G, c) => { B.bond(c.p, 1); conta1(G); return c.t; }
}), { cd: 2, max: 5 });

// a briga de quem cuida mais (no grupo da família)
const alvoBriga = G => { const s = st(G); const ps = paisVivos(G).filter(p => p.age >= 65 && s.p[p.id] && s.p[p.id].d >= 1); return ps.length ? B.pick(ps) : null; };
B.evCap(B.ev({
  id: 'cu_briga', min: 21, max: 90, p: 0.25,
  cond: G => livre(G) && !real(G) && anoCalmo(G) && irmaos(G).length > 0 && !!alvoBriga(G),
  setup: G => { const p = alvoBriga(G); if (!p) return null; const irs = irmaos(G); irs.forEach(x => papel(G, x)); return { p }; },
  icon: '🗯️',
  fx: (G, c) => {
    const p = c.p, irs = irmaos(G);
    const H = irs.find(x => papel(G, x) === 'a'), Oc = irs.find(x => papel(G, x) === 'o'), Lg = irs.find(x => papel(G, x) === 'l');
    const lendo = rec(G, p).m < 2 && B.chance(0.35);
    const euCuido = moraCom(G, p) || rec(G, p).pl === 'casa';
    let t;
    S('hap', -2); conta1(G);
    if (euCuido && H && !Oc && !Lg) {
      B.bond(H, 1);
      zap(G, [['me', 'Quem levou no médico da última vez fui eu, só pra constar 🙃'], [H, 'Fui eu, mas tudo bem, deixa pra lá'], [H, 'Desculpa, tô cansad' + oP(H) + '. Amo você ❤️']]);
      t = `🗯️ Você e ${F(H)} trocaram farpas no grupo da família sobre quem levou ${quem(p)} ao médico da última vez. Terminou com ${F(H)} pedindo desculpa por áudio e você mandando uma figurinha de gato. Paz restaurada.`;
    } else if (euCuido && (Oc || Lg)) {
      const x = Oc || Lg; B.bond(x, -3);
      if (Oc) {
        zap(G, [['me', 'Lista do mês: médico, farmácia, banho, remédio da pressão. Alguém quer um dia?'], [Oc, 'Gente, essa semana foi muito difícil pra mim, vou mandar um áudio explicando']]);
        t = B.freshPick('cu_lista', [`🗯️ Briga no grupo da família: você mandou a lista do mês (médico, farmácia, banho e remédio da pressão ${doP(p)}), e ${F(Oc)} respondeu com um áudio de nove minutos sobre a semana difícil que teve. Você ouviu em velocidade 2x.`, `🗯️ Você perguntou no grupo da família quem podia ficar com ${quem(p)} no sábado. ${F(Oc)} explicou a semana inteira, de segunda a sexta. Sobre o sábado, nada.`, `🗯️ Você mandou no grupo da família os horários do remédio ${doP(p)}. ${F(Oc)} respondeu com um coração e uma semana cheia. Você respondeu com os horários de novo.`]);
      } else {
        zap(G, [[Lg, 'Vi um vídeo ótimo sobre cuidado humanizado, vou mandar aqui 🙏'], ['me', '👍']]);
        t = `🗯️ ${F(Lg)}, que mora ${longeEm(G, Lg)}, mandou no grupo da família um vídeo sobre "cuidado humanizado". Você, que ${G.cx && G.cx.on ? `volta para casa toda folga por causa ${doP(p)}` : `cuida ${doP(p)} todo dia`}, respondeu com um joinha muito educado.`;
      }
    } else if (H && Oc) {
      B.bond(Oc, -3);
      zap(G, [[H, 'Só lembrando: médico, farmácia e feira, todas as terças. Tô mandando a planilha 📊'], [Oc, 'Gente, essa semana foi muito difícil pra mim, vou mandar um áudio explicando'], ['me', '🙏']].concat(lendo ? [[p, 'Eu tô lendo tudo, viu? 👀']] : []));
      t = B.freshPick('cu_planilha', [`🗯️ Briga no grupo da família: ${F(H)} mandou uma planilha com quem levou ${quem(p)} ao médico em cada mês do ano. ${F(Oc)} respondeu com um áudio de nove minutos sobre a semana difícil que teve. Você reagiu com um 🙏 e saiu de fininho.`, `🗯️ ${F(H)} pôs no grupo da família a planilha de quem cuida ${doP(p)}. Uma coluna tinha cinquenta e dois X. A outra, de ${F(Oc)}, tinha um, com asterisco. O asterisco dizia “só entregou o bolo”.`, `🗯️ ${F(H)} e ${F(Oc)} brigaram no grupo da família por causa das consultas ${doP(p)}. No meio da briga alguém mandou, sem querer, a foto de uma lasanha. A briga parou por onze minutos.`]);
    } else if (Lg) {
      B.bond(Lg, -2);
      zap(G, [[Lg, 'Acho que a gente precisa de uma escala mais justa pra cuidar ' + (p.rel === 'mae' ? 'da mãe' : p.rel === 'pai' ? 'do pai' : gp(p, 'do ', 'da ') + F(p))], ['me', '...']].concat(lendo ? [[p, 'Eu tô lendo tudo, viu? 👀']] : []));
      t = fp('longe', [`🗯️ ${F(Lg)}, que mora ${longeEm(G, Lg)}, sugeriu no grupo da família "uma escala mais justa" para cuidar ${doP(p)}. Quem mora perto visualizou, digitou por um tempo e mandou um joinha.`, `🗯️ ${F(Lg)}, que mora ${longeEm(G, Lg)}, mandou no grupo da família a escala nova para cuidar ${doP(p)}. O próprio nome aparece uma vez, no dia 30 de fevereiro.`, `🗯️ ${F(Lg)}, que mora ${longeEm(G, Lg)}, pediu no grupo da família uma divisão mais justa para cuidar ${doP(p)}. Perguntaram que dia ficava bom. A resposta foi um áudio com muito vento.`]);
    } else if (H) {
      B.bond(H, 1);
      zap(G, [[H, 'Desabafo: tô fazendo quase tudo sozinh' + oP(H) + ' 😮‍💨'], ['me', '❤️ Mando um Pix e passo aí no sábado']]);
      t = `🗯️ ${F(H)} desabafou no grupo que cuida ${doP(p)} praticamente sozinh${oP(H)}. Você ia se defender, mas olhou o calendário e preferiu mandar um Pix e um coração.`;
    } else {
      const x = B.pick(irs); B.bond(x, -3);
      zap(G, [['me', 'Gente, eu tô fazendo tudo sozinh' + o() + ' aqui'], [x, 'Conta comigo!']]);
      t = `🗯️ Você desabafou no grupo da família que cuida ${doP(p)} sozinh${o()}. ${F(x)} respondeu "conta comigo", e é a terceira vez que ${ele(x)} diz isso este ano.`;
    }
    if (lendo && !euCuido && ((H && Oc) || Lg)) t += ` ${Quem(p)}, que também está no grupo, mandou um "eu tô lendo tudo, viu?".`;
    return { t, c: 'bad' };
  }
}), { cd: 4, max: 3 });

// o volante: quem nunca passou pelo "A chave do carro" (mid.js) vê o desfecho aqui, uma vez
const alvoChave = G => { const s = st(G); const ps = paisVivos(G).filter(p => p.age >= 80 && s.p[p.id] && s.p[p.id].d >= 1 && !s.p[p.id].ch); return ps.length ? ps.sort((a, b) => (b.rel === 'pai') - (a.rel === 'pai'))[0] : null; };
B.ev({
  id: 'cu_chave', min: 25, max: 85, p: 0.3,
  cond: G => livre(G) && !real(G) && G.evDone.md_pais_dirigir == null && !st(G).ch && !!alvoChave(G),
  setup: G => { const p = alvoChave(G); if (!p) return null; st(G).ch = G.year; rec(G, p).ch = 1; return { p }; },
  icon: '🔑',
  fx: (G, c) => {
    const p = c.p;
    conta1(G);
    if (G.cls === 'pobre') return `🔑 ${Quem(p)}, aos ${p.age}, aposentou a bicicleta cargueira com que fez feira por quarenta anos. Pendurou na parede da área de serviço, como troféu, e agora vai à feira de carona com a vizinha, dando palpite no caminho.`;
    return fp('chave', [
      `🔑 ${Quem(p)}, aos ${p.age}, aposentou o volante do jeito ${dele(p)}: vendeu o carro para o vizinho e agora comenta, da janela, a baliza de todo mundo da rua.`,
      `🔑 Depois de raspar o carro no portão pela terceira vez, ${quem(p)} te entregou a chave sem você pedir: "Vende, que eu não quero ver ninguém estragando ele." O comprador recebeu duas ligações de acompanhamento.`,
      `🔑 ${Quem(p)} parou de dirigir, mas não de dar palpite: agora vai no banco do carona avisando cada lombada com cinco segundos de antecedência.`
    ]);
  }
});

// o pai que sumiu, lá na frente (linha opcional de reencontro tardio; o resto é com people.js e relations.js)
const alvoAusente = G => (G.npcs || []).find(p => p.alive && p.rel === 'pai' && p.away && p.age >= 75) || null;
B.ev({
  id: 'cu_ausente', min: 30, max: 80, p: 0.05,
  cond: G => livre(G) && !real(G) && !!alvoAusente(G),
  setup: G => { const d = alvoAusente(G); if (!d) return null; const cs = terra(G).cs.filter(c => c !== G.city); return { d, c: cs.length ? B.pick(cs) : null }; },
  icon: '📮',
  fx: (G, c) => {
    const d = c.d;
    if (c.c && B.chance(0.5)) return `📮 Por um primo de terceiro grau, você soube que ${F(d)}, o pai que sumiu, mora numa casa de repouso ${emC(c.c)} e conta para todo mundo que tem ${g('um filho', 'uma filha')} que "puxou a ele". Você não sabe se ficou com raiva ou curios${o()}.`;
    return `📮 Chegou uma carta de uma assistente social: ${F(d)}, seu pai biológico, de ${d.age} anos, pôs o seu nome como contato de emergência. Você guardou a carta na gaveta. Não jogou fora.`;
  }
});

// ======================================================================
// integração com eventos que já existiam
// ======================================================================
// os popups antigos de "pais idosos" viram o sistema (Meus pais + cu_adulto): fora do sorteio, para não repetir a decisão
for (const id of ['w_pais_idosos', 'a_pais_cuidado']) {
  const e = B.EVENTS.find(x => x.id === id);
  if (e && !e._cuOff) { e._cuOff = true; e.cond = () => false; }
}
// "A chave do carro" (mid.js) e o desfecho do volante (cu_chave): um ou outro na mesma vida
{
  const e = B.EVENTS.find(x => x.id === 'md_pais_dirigir');
  if (e && !e._cu) { const c0 = e.cond; e._cu = true; e.cond = G => !(G && G.cu && G.cu.ch) && (!c0 || c0(G)); }
}
// quem trouxe o pai ou a mãe para casa não mora sozinho: as frases de solidão do flavor.js (grupo "casa") ficam de fora
{
  const FL = B.sys.flavor && B.sys.flavor._groups;
  const SOZ = /voz alta com a geladeira|jantou em pé|desentupiu a pia sozinh|ninguém vai lavar essa louça|sem falar com ninguém|dançou sozinh/;
  const comigo = G => !!(G && G.cu && G.cu.p) && paisVivos(G).some(p => G.cu.p[p.id] && G.cu.p[p.id].pl === 'casa');
  if (Array.isArray(FL)) for (const d of FL) {
    if (!d || d.id !== 'casa' || d._cuSoz || !Array.isArray(d.lines)) continue;
    d._cuSoz = true;
    d.lines = d.lines.map(f => (typeof f === 'function' ? c => { const t = f(c); return (t && typeof t === 'string' && comigo(B.G) && SOZ.test(t)) ? null : t; } : f));
  }
}

// ======================================================================
// tela de morte
// ======================================================================
B.DEATH.push({ id: 'cu', order: 83, html: G => {
  const s = G && G.cu;
  if (!s || !(s.anos > 0) || !G.me) return '';
  const f = G.me.g === 'f';
  const gasto = s.gr > 1000 ? ` (${esc(R$(Math.round(s.gr / 100) * 100))}, em valores de hoje, saíram do seu bolso)` : '';
  return `<div class="cu-death">🧓 <b>${f ? 'Filha presente' : 'Filho presente'}</b>: ${s.anos === 1 ? 'um ano' : s.anos + ' anos'} cuidando de quem cuidou${gasto}.</div>`;
} });

// para QA: força estados (não usado pelo jogo)
CU._qa = {
  mem: (p, m) => { const r = rec(B.G, p); r.m = m; r.mY = B.G.year; return r; },
  dep: (p, d) => { const r = rec(B.G, p); r.d = d; return r; },
  plano: (p, pl) => { const r = rec(B.G, p); r.pl = pl; r.pY = B.G.year; if (pl === 'cui' && !r.cn) r.cn = nomeCuid(B.G, r.cg); return r; },
  partes: (p, pl) => partes(B.G, p, pl, rec(B.G, p)),
  dividir: p => dividir(B.G, p), trazer: p => trazer(B.G, p), contratar: p => contratar(B.G, p), ilpiPub: p => ilpiPub(B.G, p), ilpiPriv: p => ilpiPriv(B.G, p), pedirIrmao: p => pedirIrmao(B.G, p), fazVis: p => fazVis(B.G, p)
};
})();
