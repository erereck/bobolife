/* BoboLife — filhos que crescem: festa, namoro, ENEM, formatura, primeiro emprego, mudança, casamento, netos e crises, do ponto de vista de quem criou (prefixo kd_) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const KD = B.sys.kids2 = {};

// ======================================================================
// HELPERS
// ======================================================================
const P$ = x => B.price(x);
const R$ = x => B.fmt(x);
const o = p => B.gp(p, 'o', 'a');
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const dele = p => B.gp(p, 'dele', 'dela');
const filh = p => B.gp(p, 'filho', 'filha');
const pai = () => B.g('pai', 'mãe');
const Pai = () => B.g('Pai', 'Mãe');
const vovo = () => B.g('vovô', 'vovó');
const pickOf = a => (a && a.length ? B.pick(a) : null);
const br = () => !B.G || B.G.country === 'BR';
const tiaOnde = () => (br() || (B.sys.exterior && B.sys.exterior.imig && B.sys.exterior.imig(B.G)) ? 'em Itu' : 'no interior'); // quem nasceu fora não tem tia em Itu
const preso = () => !!(B.G && B.G.prison);
const marte = () => !!(B.away && B.away());
const here = () => !preso() && !marte();
const temCarro = () => (B.G.assets || []).some(a => a && a.kind === 'carro' && a.cat !== 'bike' && !(a.lic === 'moto' || /moto/i.test(a.name || '')) && !a.vlPatio); // bicicleta e moto também são kind 'carro'; o que está no pátio não leva ninguém
const deApp = () => { const G = B.G, m = G.mi; return !!((G.job && G.job.id === 'motorista_app') || (m && m.a === 'motorista')); }; // dirige o dia inteiro, em carro que pode não ser dele
const far = k => !!k && (!!k.away || (k.bond ?? 50) < 45 || (k.kdFrio || 0) >= 12); // filho afastado: versões distantes (vínculo baixo ou muita bronca recente)
const royal = k => !!(k && (k.royal || k.ryJob));
const via = () => (preso() ? 'Chegou uma carta: ' : marte() ? 'Notícia da Terra: ' : '');
const fedW = () => (br() ? 'na federal' : 'na universidade pública');
const pubName = () => (br() ? `Universidade Federal ${B.deCid(B.G.city)}` : `universidade pública ${B.deCid(B.G.city)}`);
const exame = () => (br() ? 'ENEM' : 'exame de admissão');
const cursinho = () => (br() ? 'cursinho' : 'curso preparatório');
const cash = v => B.cash() >= v;

// ---------- estado ----------
// G.kd: trava global (no máximo 1 popup e 1 nota de diário de filhos por ano)
// p.kd (no filho): { m: {marco: ano}, path, facul, formou, job1, crush, loan, ... }
const st = () => { const G = B.G; if (!G.kd || typeof G.kd !== 'object') G.kd = { p: -1, a: -1 }; return G.kd; };
// filho que já era adulto quando o pacote o conheceu (herdeiro, save antigo): não reescreve a história (path 'old')
// (se o cargo que ele já tem exige diploma, registra a formação que esse cargo pede: "Copiloto" é formado em Aviação)
const kd = k => { if (!k.kd || typeof k.kd !== 'object') { k.kd = k.age > 18 ? { m: {}, path: 'old' } : { m: {} }; if (k.age > 18) oldStudy(k); } if (!k.kd.m) k.kd.m = {}; return k.kd; };
const oldStudy = k => {
  const L = k.job && B.ladderOf ? B.ladderOf(k.job) : null, r = L && L[0].req; if (!r || (r.edu || 0) < 3 || !r.major || !r.major.length || !B.majorDef) return;
  const m = B.majorDef(r.major[0]); if (!m || !B.G) return;
  const tech = (r.edu || 0) === 3, yrs = m.yrs || (tech ? 2 : 4), y1 = B.G.year - Math.max(0, k.age - 18 - yrs);
  k.kd.facul = { m: m.id, pay: 'pub', tech, y0: y1 - yrs, y1 }; k.kd.formou = y1;
};
const did = (k, id) => !!(k.kd && k.kd.m && k.kd.m[id] != null);
const MAJ = id => (id && B.majorDef ? B.majorDef(id) : null) || null;
const studying = k => { const d = k.kd, f = d && d.facul; return !!(f && !d.formou); };
const realJob = t => !!t && !/^(Desempregad|Estudante|Alun[oa] do curso|Aposentad|Vestibuland)/.test(t);
const spouseOf = k => { const s = k && k.kdSpouse ? B.npc(k.kdSpouse) : null; return s && s.alive ? s : null; };
const netosOf = k => B.npcs('neto').filter(n => n.parentId === k.id);

// genro/nora: parente novo (o núcleo não tinha esse papel)
if (B.REL && !B.REL.genro) B.REL.genro = 'Genro/Nora';
// frieza: soma das perdas de vínculo com cada filho (esfria 20% ao ano); muita bronca recente = versões "afastadas" dos marcos
if (!B.bond._kd) { const b0 = B.bond; B.bond = (p, d) => { if (p && p.rel === 'filho' && d < 0) p.kdFrio = (p.kdFrio || 0) - d; return b0(p, d); }; B.bond._kd = true; }
if (!B.relName._kd) { const rn0 = B.relName; B.relName = p => (p && p.rel === 'genro' ? (p.g === 'f' ? 'Nora' : 'Genro') : rn0(p)); B.relName._kd = true; }

// ---------- carreiras coerentes com o estudo ----------
const gt = (k, t) => (k.g === 'f' ? B.fem(t) : t);
const pool = f => B.JOBS.filter(j => !j.pt && (!j.br || br()) && !j.concurso && !(j.req && j.req.license) && f(j.req || {}, j));
const first = (k, j) => gt(k, j.ladder[0][0]);
const fits = (k, r) => (r.minAge || 0) <= k.age && (!r.maxAge || r.maxAge >= k.age);
const AREA = { musica: ['dj_festa', 'dublador'] }; // cursos sem carreira própria em B.JOBS: profissões vizinhas
const jobMajor = (k, mid) => {
  // recém-formado já cumpre a idade mínima da área (o diploma é a exigência de verdade)
  // (se houver vaga da área que já caiba na idade, ela vem primeiro: sem residente de dermatologia aos 24)
  for (const e of [4, 3]) { const L = pool(r => (r.edu || 0) === e && r.major && r.major.includes(mid) && (!r.maxAge || r.maxAge >= k.age)); if (L.length) { const L2 = L.filter(j => fits(k, j.req || {})); return first(k, B.pick(L2.length ? L2 : L)); } }
  if (AREA[mid]) { const L = AREA[mid].map(id => B.jobDef(id)).filter(j => j && (!j.br || br())); if (L.length) return first(k, B.pick(L)); }
  const L = pool(r => (r.edu || 0) >= 2 && (r.edu || 0) <= 4 && !r.major && (r.int || 0) <= (k.int || 50) + 15 && fits(k, r));
  return L.length ? first(k, B.pick(L)) : null;
};
const jobBasic = k => {
  const L = pool(r => (r.edu || 0) <= 2 && !r.major && (r.int || 0) <= (k.int || 50) + 10 && (r.look || 0) <= (k.look || 50) + 10 && fits(k, r));
  return L.length ? first(k, B.pickW(L, j => 1 + ((j.req && j.req.edu) || 0))) : null;
};
const pickTech = () => pickOf(B.TECH.filter(t => pool(r => r.edu === 3 && r.major && r.major.includes(t.id)).length)) || pickOf(B.TECH);
const jobTech = (k, tid) => { const L = pool(r => (r.edu || 0) === 3 && (!r.major || r.major.includes(tid)) && fits(k, r)); return L.length ? first(k, B.pick(L)) : jobBasic(k); };
const uniT = (k, f) => { const m = MAJ(f.m); return f.tech ? `${B.gp(k, 'Aluno', 'Aluna')} do curso ${m ? m.name : 'técnico'}` : `Estudante de ${m ? m.name : 'faculdade'}`; };

// ---------- caminhos depois da escola ----------
// vaga coerente com o que o filho estudou (sem diploma conhecido: só o que não exige diploma)
const jobFor = k => { const d = k.kd || {}, f = d.facul; return (d.formou && f) ? (f.tech ? jobTech(k, f.m) : jobMajor(k, f.m)) : jobBasic(k); };
const giveJob = (k, t) => { const d = kd(k); d.w = 1; if (!t) { k.job = 'Desempregad' + o(k); return null; } k.job = t; if (!d.job1) d.job1 = B.G.year; return t; };
const startFacul = (k, m, pay, y0) => { const d = kd(k); d.path = 'facul'; d.facul = { m: m.id, pay, y0, y1: y0 + (m.yrs || 4) }; if (k.age >= 18 && B.G.year >= y0) k.job = uniT(k, d.facul); };
const startTech = (k, t, y0) => { const d = kd(k); d.path = 'tecnico'; d.facul = { m: t.id, pay: 'pub', tech: true, y0, y1: y0 + (t.yrs || 2) }; if (k.age >= 18 && B.G.year >= y0) k.job = uniT(k, d.facul); };
const startWork = k => { const d = kd(k); d.path = 'trabalho'; delete d.facul; return k.age >= 18 ? giveJob(k, B.chance(0.85) ? jobBasic(k) : null) : null; };
const graduate = k => { const d = kd(k), f = d.facul; if (!f || d.formou) return null; d.formou = B.G.year; k.int = B.clamp((k.int || 50) + (f.tech ? 1 : 3)); return giveJob(k, f.tech ? jobTech(k, f.m) : jobMajor(k, f.m)); };
const y0For = k => (k.age >= 18 ? B.G.year : B.G.year + 1);
const pickMajor = k => {
  if (k.rlCurso) { const m = B.MAJORS.find(x => x.name === k.rlCurso || x.name.startsWith(k.rlCurso)); if (m) return m; } // o curso que já tinha sido conversado em casa
  const ok = B.MAJORS.filter(m => m.int <= (k.int || 50) + 12);
  return (!ok.length || B.chance(0.2)) ? B.pick(B.MAJORS) : B.pick(ok);
};
const wantP = k => B.clamp(0.3 + ((k.int || 50) - 40) / 70 + (B.rico() ? 0.2 : 0) + (B.G.cls === 'pobre' ? -0.05 : 0) + ((kd(k).bonus || 0) / 60), 0.12, 0.95);
const fedP = (k, m, b) => B.clamp(((k.int || 50) - m.int + 22 + (b || 0)) / 50, 0.06, 0.92);

// decisão silenciosa aos 18 (quando o ENEM não apareceu como evento)
// dá pra bancar a particular sem apertar (metade do curso inteiro em caixa)? Se sim, a 1ª anuidade já sai agora
const podePagar = m => B.cash() >= P$(m.cost) * (m.yrs || 4) * 0.5;
const cobra1 = k => { const f = kd(k).facul, m = f && MAJ(f.m), v = P$(m ? m.cost : 20000); if (f && B.pay(v)) { f.paid = B.G.year; return ` (${R$(v)} por ano)`; } if (f) f.pay = 'fies'; return ', mas o primeiro boleto já não fechou e o curso foi para o financiamento estudantil'; };
const silentPath = k => {
  const G = B.G;
  if (!B.chance(wantP(k))) {
    if (B.chance(0.3)) { const t = pickTech(); startTech(k, t, G.year); B.log(`${via()}${k.first} terminou a escola e começou o curso ${t.name}.`); return; }
    const t = startWork(k);
    B.log(`${via()}${k.first} terminou a escola e foi direto pro mercado de trabalho${t ? ': agora é ' + t : ', ainda atrás da primeira vaga'}.`, '', { com: new RegExp(`^${k.first} completou 18 anos`) });
    return;
  }
  const m = pickMajor(k);
  if (B.chance(fedP(k, m, kd(k).bonus))) {
    startFacul(k, m, 'pub', G.year);
    B.log(`${via()}${k.first} passou em ${m.name} na ${pubName()}! ${G.prison ? 'Você contou pro pavilhão inteiro, inclusive pra quem estava dormindo.' : marte() ? 'A notícia levou vinte minutos para chegar. O seu grito, mais vinte para voltar.' : B.freshPick('kd_passou', ['O grupo da família explodiu em figurinhas.', 'Você contou pra rua inteira, inclusive pra quem não perguntou.', 'Teve bolo na cozinha, com o nome do curso escrito errado.', `${Ele(k)} achou o nome na lista antes de você achar os óculos.`, `${Ele(k)} contou no meio do almoço, entre pedir o sal e passar a salada.`, 'Você ligou para dar a notícia a uma tia, e a tia já sabia.'])}`, 'good', { com: new RegExp(`^${k.first} completou 18 anos`) }); // em ano cheio, vai na linha dos 18
    return;
  }
  if (podePagar(m)) { startFacul(k, m, 'priv', G.year); B.log(`${via()}${k.first} não passou ${fedW()}, mas entrou em ${m.name} numa faculdade particular, e você assumiu as mensalidades${cobra1(k)}.`); return; }
  startFacul(k, m, 'fies', G.year);
  B.log(`${via()}${k.first} não passou ${fedW()}, mas entrou em ${m.name} numa faculdade particular, com financiamento estudantil. Vai pagar "quando ficar ric${o(k)}".`);
};
const silentRetry = k => {
  const G = B.G, d = kd(k), m = MAJ(d.retryM) || pickMajor(k);
  delete d.retryY;
  if (d.retryM || B.chance(wantP(k))) {
    if (B.chance(fedP(k, m, (d.bonus || 0) + 8))) { startFacul(k, m, 'pub', G.year); B.log(`${via()}Na segunda tentativa, ${k.first} passou em ${m.name} na ${pubName()}! No mural do cursinho, a foto ainda é a do ano anterior, de olho fechado.`, 'good'); return; }
    if (podePagar(m)) { startFacul(k, m, 'priv', G.year); B.log(`${via()}${k.first} tentou de novo e não passou ${fedW()}, mas entrou em ${m.name} numa particular, e você assumiu as mensalidades${cobra1(k)}.`); return; }
    startFacul(k, m, 'fies', G.year);
    B.log(`${via()}${k.first} tentou de novo e não passou ${fedW()}, mas entrou em ${m.name} numa particular, com financiamento estudantil.`);
    return;
  }
  const t = startWork(k);
  B.log(`${via()}${k.first} desistiu de tentar de novo e foi trabalhar${t ? ': agora é ' + t : ''}.`);
};

// ---------- genro/nora e netos ----------
const draftSpouse = k => {
  const d = kd(k), c = B.G.country;
  if (d.crush && B.chance(0.15)) return { g: d.crush.g, first: d.crush.first, last: B.lastName(c), age: B.clamp(k.age + B.rand(-1, 1), 18, 90), teen: true };
  const g = B.chance(0.92) ? (k.g === 'f' ? 'm' : 'f') : k.g;
  return { g, first: B.freshName(g, c), last: B.lastName(c), age: B.clamp(k.age + B.rand(-3, 5), 18, 90) };
};
const makeSpouse = (k, dr) => {
  dr = dr || draftSpouse(k);
  const s = B.newNpc({ rel: 'genro', g: dr.g, first: dr.first, last: dr.last, age: dr.age, bond: B.rand(45, 75) });
  s.kdOf = k.id; k.kdSpouse = s.id; k.married = true; k.rlMoved = true; k.kdWedY = B.G.year;
  const d = kd(k); delete d.voltaAte;
  return s;
};
const born = (k, dr) => {
  const sp = spouseOf(k), longe = far(k);
  const n = B.newNpc({ rel: 'neto', g: dr.g, first: dr.first, age: dr.age, last: k.last, av: B.mixAv(k.av, sp ? sp.av : null), bond: B.rand(longe ? 35 : 60, longe ? 60 : 92) });
  n.parentId = k.id; if (sp) n.otherParent = sp.id;
  B.stat('hap', 8);
  B.memory(`${dr.adopt ? 'Chegou' : 'Nasceu'} ${B.gp(n, 'o neto', 'a neta')} ${n.first}, ${B.gp(n, 'filho', 'filha')} de ${k.first}`, '👶', k.id);
  return n;
};
const divorceKid = k => {
  const sp = k.kdSpouse ? B.npc(k.kdSpouse) : null;
  k.married = false; delete k.kdSpouse;
  if (sp && sp.rel === 'genro') { sp.rel = 'conhecido'; sp.kdEx = k.id; sp.bond = Math.min(sp.bond ?? 40, 35); }
};
const back = k => { const d = kd(k); k.rlMoved = false; d.volta = B.G.year; d.voltaAte = B.G.year + B.rand(1, 3); };
// people.js escreve "X completou 18 anos e saiu de casa" sem marcar nada: sincroniza com o diário
const saiu18 = (G, k) => { const blk = G.log[G.log.length - 1]; return !!(blk && blk.items.some(i => typeof i.t === 'string' && i.t.startsWith(`${k.first} completou 18 anos e saiu de casa`))); };

// ======================================================================
// CICLO ANUAL
// ======================================================================
B.on('newLife', () => { st(); });
B.on('year', G => {
  if (!G || !G.me) return;
  st();
  for (const k of B.kids()) {
    if (k.kdFrio) { k.kdFrio = Math.floor(k.kdFrio * 0.8); if (!k.kdFrio) delete k.kdFrio; }
    const d = k.kd; if (!d) continue;
    const f = d.facul;
    // mensalidade da particular (paga por você enquanto der)
    if (f && f.pay === 'priv' && !d.formou && G.year >= f.y0 && G.year < f.y1 && f.paid !== G.year) {
      const m = MAJ(f.m), v = P$(m ? m.cost : 20000);
      if (B.pay(v)) { f.paid = G.year; B.log(B.kids().filter(x => x.kd && x.kd.facul && x.kd.facul.pay === 'priv' && !x.kd.formou).length > 1 ? `Mensalidades de ${m ? m.name : 'faculdade'} de ${k.first}: ${R$(v)} este ano.` : B.freshPick('kd_mens', [`Mensalidades de ${m ? m.name : 'faculdade'} de ${k.first}: ${R$(v)} este ano.`, `Mais um ano de ${m ? m.name : 'faculdade'} de ${k.first} pago: ${R$(v)}. O boleto já te chama pelo primeiro nome.`, `A faculdade de ${k.first} levou ${R$(v)} este ano. Você passou a ler as provas, para acompanhar o investimento.`, `${R$(v)} de mensalidades de ${k.first} este ano. ${Ele(k)} mandou um coração. Com boleto junto.`, `Você pagou o ano de ${m ? m.name : 'faculdade'} de ${k.first}: ${R$(v)}. Por esse valor, você também já sabe um pouco da matéria.`]), '', G.year > f.y0 ? { so: 1 } : null); }
      else { f.pay = 'fies'; B.log(`Este ano não deu pra pagar a faculdade de ${k.first}. ${Ele(k)} passou para o financiamento estudantil e jurou que paga tudo quando ficar ric${o(k)}.`, 'bad'); }
    }
    if (d.cnhR && G.year > d.cnhR && !d.cnh) { if (k.age > 24) delete d.cnhR; else if (B.chance(0.6)) { delete d.cnhR; d.cnh = true; B.log(`${via()}${k.first} passou no exame de direção ${B.freshPick('kd_cnh2', ['na segunda tentativa. Agora se oferece para ir ao mercado até quando a geladeira está cheia.', 'na segunda tentativa. O examinador desceu do carro, respirou e assinou.', 'e tirou a carteira. O cone da primeira prova está no quarto, com data.'])}`, 'good'); } }
    if (d.almoco && G.year > d.almoco) { delete d.almoco; if (here() && !far(k)) B.log(B.freshPick('kd_almoco', [`${k.first} prometeu almoço todo domingo e veio em trinta e um. Nos outros, mandou foto do prato.`, `${k.first} cumpriu a promessa do almoço de domingo. Traz a roupa suja junto, na mesma sacola da sobremesa.`, `Domingo sim, domingo não, ${k.first} vem almoçar. Leva marmita para o domingo não.`])); }
    if (d.cobra && !G.prison) { delete d.cobra; B.log(`${k.first} disse que ia cobrar, e cobrou: na primeira semana fora, ligou às sete da manhã para saber se você já estava de pé. Você estava, com o sapato na mão.`, 'good'); }
    // filho bumerangue: hora de sair de novo
    if (d.voltaAte && G.year >= d.voltaAte) {
      delete d.voltaAte;
      if (!k.rlMoved && !k.married) { k.rlMoved = true; B.log(`${via()}${k.first} saiu de casa de novo. ${B.pick(['Dessa vez levou até o pôster.', 'Você chorou outra vez, mas foi mais rápido.', 'O quarto ficou vago por exatos três dias antes de virar depósito.'])}`); }
    }
    // empréstimo: devolve... ou não
    if (d.loan && G.year > d.loan.y) {
      const L = d.loan, pch = 0.28 + (realJob(k.job) ? 0.17 : -0.1) + ((k.bond ?? 50) - 50) / 250;
      if (B.chance(pch)) { delete d.loan; B.money(L.v); B.bond(k, 3); B.log(`${k.first} devolveu os ${R$(L.v)} que você emprestou${B.pick([', com um bolo de pote de juros.', ', em parcelas no Pix com emoji de dinheiro voando em cada uma.', '. Você conferiu o extrato três vezes, desconfiad' + B.o() + '.'])}`, 'good'); }
      else if (G.year - L.y >= 4) { delete d.loan; B.log(`Você aceitou: os ${R$(L.v)} que emprestou para ${k.first} viraram presente. Ninguém toca mais no assunto. Nunca mais.`); }
    }
  }
}, 66);

B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  st();
  for (const k of B.kids()) {
    const d = kd(k); // adulto sem p.kd (herdeiro, save antigo) já nasce aqui com path 'old': não reescreve a história
    if (k.married && !k.rlMoved) k.rlMoved = true;
    if (k.age === 18 && !k.rlMoved && saiu18(G, k)) { k.rlMoved = true; d.saiu = G.year; }
    if (!k.married && k.age >= 24 && k.age <= 40 && !d.m.casamento && !naVida({ id: 'casamento' }) && !royal(k) && B.chance(0.08)) { k.married = true; d.m.casamento = G.year; B.stat('hap', 6); } // nesta vida o casamento dos filhos vai para o diário
    // genro/nora para quem casou por outro caminho (sem par registrado)
    if (k.married && k.age >= 18 && !k.kdSpouse && !royal(k)) { const s = makeSpouse(k); B.log(`${via()}${k.first} e ${s.first} oficializaram a união: você ganhou ${B.gp(s, 'um genro', 'uma nora')}.${via() || B.G.country !== 'BR' ? '' : B.freshPick('kd_uniao', ['', ' O cartório levou onze minutos, e o almoço, cinco horas.', ' Pediram para você dizer umas palavras. Você tinha trazido quatro folhas.', ' Avisaram numa terça e casaram na quinta.', ' Na foto principal, você está olhando para o bolo.', ' O arroz acabou, e a última fila jogou macarrão.'])}`, 'good'); if (d.m.casamento === G.year) B.memory(`Casamento de ${k.first} e ${s.first}`, '💒', k.id); }
    if (!k.married && k.kdSpouse) divorceKid(k);
    if (royal(k) || k.age < 18) continue;
    // adulto sem história conhecida (neto que virou filho no legado) e sem ocupação: um emprego que não exige diploma
    if (d.path === 'old' && !k.job && k.age < 66) { k.job = jobBasic(k) || 'Desempregad' + o(k); d.w = 1; } // (sem "primeiro salário" aos 30: não marca job1)
    // desempregado volta ao mercado
    if (/^Desempregad/.test(k.job || '') && (d.w || d.dem) && k.age < 50 && B.chance(0.35)) {
      const f = d.facul;
      const t = jobFor(k);
      if (realJob(t)) { giveJob(k, t); B.log(`${via()}${k.first} arrumou emprego: agora é ${t}.`, 'good'); }
    }
    if (d.path === 'old') continue;
    if (!d.path) { if (d.m.enem === G.year) continue; silentPath(k); continue; } // o resultado do ENEM deste ano ainda está no popup
    if (d.path === 'retry') { if (G.year > (d.retryY ?? -1)) silentRetry(k); else k.job = br() ? B.gp(k, 'Vestibulando', 'Vestibulanda') : 'Estudante'; continue; }
    if (d.path === 'trabalho' && !d.w) { const t = startWork(k); if (t) B.log(`${via()}${k.first} começou a trabalhar como ${t}.`); }
    const f = d.facul;
    if (f && !d.formou) {
      const m = MAJ(f.m);
      if (f.tech && G.year >= f.y1) {
        const t = graduate(k);
        B.log(`${via()}${k.first} terminou o curso ${m ? m.name : 'técnico'}${t ? ' e já trabalha como ' + t : ''}.`, 'good');
      } else if (!f.tech && G.year >= f.y1 && d.m.formatura !== G.year) {
        const t = graduate(k);
        B.log(`${via()}${k.first} se formou em ${m ? m.name : 'faculdade'}!${t ? ' Já começou a trabalhar como ' + t + '.' : ' Agora começa a caça ao primeiro emprego.'}`, 'good');
        B.memory(`Formatura de ${k.first} em ${m ? m.name : 'faculdade'}`, '🎓', k.id);
      } else if (G.year >= f.y0) { const tt = uniT(k, f); if (k.job !== tt) k.job = tt; }
    }
  }
  // netos sem pai/mãe registrado (eventos antigos): descobre pelo diário do ano
  for (const n of B.npcs('neto')) {
    if (n.kdCarta && n.age >= 15) { delete n.kdCarta; B.log(G.prison ? `${n.first} fez quinze anos e abriu a carta que você escreveu quando ${ele(n)} nasceu. A resposta chegou no mesmo presídio, com quatro páginas e uma pergunta só.` : `${n.first} fez quinze anos e abriu a carta que você escreveu da prisão quando ${ele(n)} nasceu. Veio te mostrar um trecho sublinhado. Você não lembrava de ter escrito aquilo.`, 'good'); }
    if (n.parentId || n.age > 1) continue;
    const txt = G.log.slice(-2).flatMap(b => b.items.map(i => (typeof i.t === 'string' ? i.t : '')));
    const k = B.kids().find(x => txt.some(t => t.includes(x.first + ' teve') && t.includes(n.first)));
    if (k) n.parentId = k.id;
  }
});

// legado: o herdeiro casado continua casado com a MESMA pessoa (antes nascia um cônjuge genérico)
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !old || !old.npcs || !G || !G.me) return;
  try {
    const kid = old.npcs.find(p => p.rel === 'filho' && p.av && p.av === G.me.av) || old.npcs.find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
    if (!kid || !kid.kdSpouse) return;
    const s0 = old.npcs.find(p => p.id === kid.kdSpouse), s = G.npcs.find(p => p.rel === 'conjuge');
    if (!s0 || !s || s0.rel !== 'genro') return;
    for (const key of ['first', 'last', 'g', 'age', 'av', 'look', 'int', 'job', 'hea']) if (s0[key] !== undefined) s[key] = s0[key];
    // anos de casamento de verdade (antes eram sorteados: "bodas de prata" com 43 anos de casados)
    const wy = typeof kid.kdWedY === 'number' ? kid.kdWedY : (kid.kd && kid.kd.m && typeof kid.kd.m.casamento === 'number' ? kid.kd.m.casamento : null);
    if (wy != null && wy <= G.year) { s.married = Math.max(16, G.me.age - (G.year - wy)); s.together = G.year - wy + 1; }
    // filhos do herdeiro: o outro genitor registrado era o genro/nora (id da vida anterior) → é o cônjuge agora;
    // quem nasceu antes do casamento não ganha esse cônjuge como pai/mãe
    for (const p of G.npcs) {
      if (p.rel !== 'filho') continue;
      if (p.otherParent === s0.id) p.otherParent = s.id;
      else if (p.otherParent === s.id && s.married != null && p.age > G.me.age - s.married) delete p.otherParent;
    }
    if (!s0.alive) {
      s.alive = false; s.deathAge = s0.deathAge ?? s0.age; s.cause = s0.cause || '';
      // luto antigo não vira luto novo: a morte é de antes (só a do último ano ainda rende o popup de saudade)
      const dy = typeof s0.deathYear === 'number' ? s0.deathYear : (typeof s0.rlDied === 'number' && s0.rlDied > 0 ? s0.rlDied : G.year - 5);
      s.deathYear = dy; s.rlDied = dy; if (G.year - dy > 1) { s.rlMourned = true; s.rlLuto = dy; }
      G.flags.ol_viuva_n = G.npcs.filter(p => !p.alive && p.rel === 'conjuge').length; G.flags.ol_viuva_y = dy;
    }
    const me = G.me;
    if (s.g === me.g) { if (me.orient === 'h') me.orient = 'g'; } else if (me.orient === 'g') me.orient = 'h';
  } catch (er) { console.error('kd legado', er); }
});

// ======================================================================
// FÁBRICA DE MARCOS (um por filho; no máximo 1 popup + 1 nota por ano somando todos)
// ======================================================================
// dos três grandes marcos dos filhos, dois viram cena em cada vida; o outro segue no diário, como já acontecia com quem ficava sem popup
const GR = ['kd_enem', 'kd_formatura', 'kd_casamento'], naVida = d => !GR.includes('kd_' + d.id) || !B.frescor || !B.frescor.cota || B.frescor.cota('filhos', GR, B.chance(0.7) ? 2 : 1).includes('kd_' + d.id);
const kev = def => {
  const auto = !def.choices;
  const cands = G => B.kids().filter(k => k.age >= def.ka && k.age <= def.kb && !did(k, def.id) && (def.royalOk || !royal(k)) && (!def.ok || def.ok(k, G)));
  const free = G => { const s = st(); return auto ? s.a !== G.year : s.p !== G.year; };
  const ready = G => free(G) && naVida(def) && (!def.here || here()) && (!def.cond || def.cond(G));
  const e = {
    id: 'kd_' + def.id, min: def.min ?? 26, max: def.max ?? 115, once: false, prison: !!def.prison, space: !!def.space, icon: def.icon, // space: também acontece com você em Marte (texto adaptado)
    cond: G => ready(G) && cands(G).length > 0,
    setup: G => {
      if (!ready(G)) return null;
      const ks = cands(G); if (!ks.length) return null;
      const k = B.pick(ks);
      const c = def.ctx ? def.ctx(k, G) : {};
      if (!c) return null;
      kd(k).m[def.id] = G.year;
      if (auto) st().a = G.year; else st().p = G.year;
      return Object.assign({ k, far: far(k) }, c);
    }
  };
  if (def.title) e.title = def.title;
  if (def.text) e.text = def.text;
  if (auto) e.fx = def.fx; else e.choices = def.choices;
  // chance anual por filho elegível (mais filhos na fase = mais chance, sem passar da trava anual)
  const chance = G => { const n = ready(G) ? cands(G).length : 0; return n ? 1 - Math.pow(1 - def.q, n) : 0; };
  // marcos grandes (pri): o sorteio do ano é feito uma vez; quando sai, o marco entra na frente da fila do ano,
  // como um capítulo de história (sem aumentar o número de popups: continua valendo o limite do motor)
  const rolled = G => { const s = st(); if (!s.r || typeof s.r !== 'object') s.r = {}; const c = s.r[def.id]; if (c && c.y === G.year) return c.v; const v = B.chance(chance(G)); s.r[def.id] = { y: G.year, v }; return v; };
  Object.defineProperty(e, 'p', { enumerable: true, get() { try { const G = B.G; if (!G || !G.me) return 0; return def.pri ? (rolled(G) ? 1 : 0) : chance(G); } catch (er) { return 0; } } });
  if (def.pri) Object.defineProperty(e, 'chain', { enumerable: true, get() { try { const G = B.G; return !!(G && G.me && !G.dead && ready(G) && rolled(G)); } catch (er) { return false; } } });
  return B.ev(e);
};
const W = (G, c) => !c.far; // perto
const F = (G, c) => !!c.far; // afastado

// ======================================================================
// ADOLESCÊNCIA
// ======================================================================
kev({
  id: 'festa', ka: 13, kb: 16, q: 0.35, here: true, royalOk: true, icon: '🪩', title: 'A primeira festa',
  ctx: () => ({ onde: B.pick(['o aniversário de 15 anos de uma colega, com DJ e tema "Noite em Paris"', 'uma festa na casa de um amigo, cujos pais "vão estar lá" (vão?)', 'um luau da turma, com violão desafinado e guaraná quente', 'uma festa à fantasia no salão do prédio de um colega']) }),
  text: (G, c) => c.far ? `${c.k.first} avisou por mensagem, do quarto ao lado, que vai a uma festa: ${c.onde}. Não pediu. Só avisou.` : `${c.k.first} foi convidad${o(c.k)} pra primeira festa de verdade: ${c.onde}. Os olhos ${dele(c.k)} brilham. Os seus, de preocupação.`,
  choices: [
    { t: 'Deixar ir, com hora pra voltar', fx: (G, c) => { if (B.chance(0.6)) { B.bond(c.k, 6); return { t: `${c.k.first} voltou cinco minutos antes do combinado, com a roupa cheirando a salgadinho e cara de quem viveu muito. Meia hora depois, bateu no seu quarto e contou a festa inteira.`, c: 'good' }; } B.bond(c.k, -2); B.stat('hap', -3); return { t: `${c.k.first} chegou uma hora atrasad${o(c.k)}, com a desculpa clássica: "a bateria acabou". Você passou a noite no sofá, fingindo que via TV.`, c: 'bad' }; } },
    { t: 'Levar e buscar às 22h em ponto (de pijama)', fx: (G, c) => { B.bond(c.k, -3); B.stat('hap', 3); return `Às 22h em ponto você estava na porta da festa, de pijama e chinelo, acenando com as duas mãos. ${c.k.first} saiu de cabeça baixa, como quem foge de paparazzi. Vai ser assunto na escola por um semestre.`; } },
    { t: 'Ligar antes pros pais do anfitrião (três vezes)', fx: (G, c) => { B.bond(c.k, -5); B.stat('hap', 2); return `Na terceira ligação, os pais do anfitrião mandaram foto da geladeira pra provar que só tinha refrigerante. ${c.k.first} descobriu e ficou uma semana sem falar com você. Mas foi à festa.`; } },
    { t: 'Proibir: "Festa, só depois dos 18"', fx: (G, c) => { B.bond(c.k, -8); return { t: `${c.k.first} passou a noite trancad${o(c.k)} no quarto, ouvindo música triste no último volume e postando indiretas. A festa, dizem, foi "a melhor da história".`, c: 'bad' }; } }
  ]
});

kev({
  id: 'namoro', ka: 13, kb: 17, q: 0.3, here: true, royalOk: true, icon: '💞', title: 'Primeiro namoro',
  ctx: k => {
    const g = B.chance(0.9) ? (k.g === 'f' ? 'm' : 'f') : k.g;
    const cr = { g, first: B.freshName(g, B.G.country), age: B.clamp(k.age + B.rand(-1, 1), 13, 17) }; // namoro de adolescente: idade próxima, sempre menor de idade
    cr.jeito = B.pick(['toca violão (três músicas, sempre as mesmas)', 'fala "tipo" a cada quatro palavras', `é ${B.gp(cr, 'campeão', 'campeã')} de xadrez da escola`, 'usa boné até dentro de casa', 'já pediu pra te seguir no Bobogram']);
    return { cr };
  },
  text: (G, c) => c.far ? `Você descobriu pelo Bobogram que ${c.k.first} está namorando ${c.cr.first}, de ${c.cr.age} anos. Ninguém te contou. A foto tinha coraçãozinho.` : `${c.k.first} está namorando! ${c.cr.first} tem ${c.cr.age} anos, estuda na mesma escola e ${c.cr.jeito}. Por enquanto, o namoro é dividir açaí na pracinha e trocar figurinha no zap.`,
  choices: [
    { t: 'Convidar pro almoço de domingo', fx: (G, c) => { kd(c.k).crush = { g: c.cr.g, first: c.cr.first }; if (B.chance(0.65)) { B.bond(c.k, 6); return { t: `${c.cr.first} veio, elogiou o feijão e tirou a mesa sem ninguém pedir. Você já gosta mais d${B.gp(c.cr, 'ele', 'ela')} do que de alguns parentes.`, c: 'good' }; } B.bond(c.k, 2); return `O tio do pavê fez a piada do pavê e perguntou "e o casamento, quando sai?". ${c.cr.first} engasgou com o refrigerante e ${c.k.first} quis se mudar de planeta.`; } },
    { t: 'Ter "a conversa" sobre respeito', fx: (G, c) => { kd(c.k).crush = { g: c.cr.g, first: c.cr.first }; if (B.chance(0.5)) { B.bond(c.k, 4); c.k.int = B.clamp((c.k.int || 50) + 1); return { t: `Você falou de respeito, de limites e de que ninguém precisa ter pressa pra nada. ${c.k.first} revirou os olhos, saiu e, já do corredor, disse "valeu, ${pai()}".`, c: 'good' }; } B.bond(c.k, -3); return `Você ensaiou o discurso no espelho, mas na hora gaguejou e disse "namorico" quatro vezes. ${c.k.first} saiu da sala pedindo que isso nunca mais se repita.`; } },
    { t: 'Fingir que não percebeu nada', fx: (G, c) => { kd(c.k).crush = { g: c.cr.g, first: c.cr.first }; B.bond(c.k, 3); return `Você fingiu não ver nada. ${c.k.first} ficou tão aliviad${o(c.k)} que começou a te contar as coisas por conta própria.`; } },
    { t: 'Investigar o perfil inteiro no Bobogram', fx: (G, c) => { kd(c.k).crush = { g: c.cr.g, first: c.cr.first }; B.stat('hap', 3); if (B.chance(0.4)) { B.bond(c.k, -6); return { t: `Você curtiu, sem querer, uma foto de ${c.cr.first} de dois anos atrás. ${c.k.first} descobriu em quatro minutos. Você disse que foi o celular.`, c: 'bad' }; } return `Perfil investigado: ${c.cr.first} gosta de cachorro, posta pôr do sol e escreve "você" por extenso. Aprovad${B.gp(c.cr, 'o', 'a')}, em segredo.`; } }
  ]
});

kev({
  id: 'carona', ka: 12, kb: 17, q: 0.18, here: true, royalOk: true, icon: '🚗', dx: 'A carona dos adolescentes', title: 'Me dá carona?',
  ctx: () => ({ pra: B.pick(['pro aniversário de um amigo do outro lado da cidade', 'pro treino de vôlei às 6h da manhã', 'pra um show de banda cover no shopping', 'pra casa de uma amiga fazer trabalho (de novo, e de novo)']), car: temCarro() || deApp() }),
  text: (G, c) => c.far ? `${c.k.first}, que passa dias sem falar com você, mandou uma mensagem: "me dá carona ${c.pra}?" Primeira mensagem da semana.` : `"${Pai()}, me dá carona ${c.pra}?", pediu ${c.k.first}, já de tênis e mochila nas costas.${c.k.age >= 14 ? ' E completou: "Mas me deixa na esquina, não na porta."' : ''}`,
  choices: [
    { t: (G, c) => c.car ? 'Levar e buscar' : `Ir junto de Ubobo (${R$(P$(60))})`, fx: (G, c) => {
      if (!c.car) { if (!B.pay(P$(60))) { B.bond(c.k, 4); return 'Sem dinheiro nem pro Ubobo: vocês foram de ônibus. Quarenta minutos de conversa, porque a bateria do celular também tinha acabado.'; } B.bond(c.k, 5); return { t: `No Ubobo, o motorista contou a história da vida dele. ${c.k.first} riu tanto que esqueceu de ter vergonha de você.`, c: 'good' }; }
      if (c.far) { B.bond(c.k, 10); return { t: `Foram vinte minutos de carro. Na metade, ${c.k.first} tirou o fone e perguntou como foi o seu dia. Você quase subiu na calçada de emoção.`, c: 'good' }; }
      B.bond(c.k, 6); return { t: `No caminho, ${c.k.first} escolheu a música, cantou junto e ainda te contou uma fofoca da escola. Melhor carona do ano.`, c: 'good' };
    } },
    { t: 'Ensinar o caminho de ônibus', fx: (G, c) => { B.bond(c.k, -2); c.k.int = B.clamp((c.k.int || 50) + 1); return `Você desenhou o mapa, explicou as baldeações e anotou o telefone de emergência. ${c.k.first} chegou bem, com cara de quem conquistou o mundo e te odiou por 40 minutos.`; } },
    { t: 'Levar, mas cobrar: louça por uma semana', fx: (G, c) => { B.bond(c.k, -1); B.stat('hap', 3); return `Negócio fechado: uma carona por sete dias de louça. ${c.k.first} lavou dois e "esqueceu" cinco. A panela do terceiro dia ainda está de molho.`; } },
    { t: () => `Hoje não, estou exaust${B.o()}`, fx: (G, c) => { B.bond(c.k, -4); return { t: `${c.k.first} foi com a família de um amigo, que te mandou mensagem: "deixa que a gente leva sempre, viu?". Você leu o "sempre" duas vezes.`, c: 'bad' }; } }
  ]
});

// ======================================================================
// VESTIBULAR, ESCOLA E CARTEIRA
// ======================================================================
kev({
  id: 'cursinho', ka: 16, kb: 17, q: 0.45, here: true, icon: '📚', title: (G, c) => c.k.age >= 17 ? 'Ano de vestibular' : 'Vestibular à vista',
  ok: k => !kd(k).path,
  ctx: () => ({ v: P$(B.rico() ? 25000 : 7000) }),
  text: (G, c) => c.far ? `${c.k.first} vai prestar o ${exame()} e você só soube porque achou uma apostila esquecida no sofá.` : c.k.age >= 17 ? `${c.k.first} entrou no último ano da escola e o assunto da casa virou ${exame()}. Até as visitas já sabem o que é redação nota mil.` : `${c.k.first} ainda está no penúltimo ano da escola, mas o assunto da casa já virou ${exame()}. Até as visitas já sabem o que é redação nota mil.`,
  choices: [
    { t: (G, c) => B.rico() ? `Contratar professor particular (${R$(c.v)})` : `Pagar ${cursinho()} pré-vestibular (${R$(c.v)})`, cond: (G, c) => cash(c.v), fx: (G, c) => { if (!B.pay(c.v)) return { t: 'O dinheiro não fechou. Fica a videoaula grátis mesmo.' }; kd(c.k).bonus = 12; B.bond(c.k, 5); return { t: `${c.k.first} passou o ano entre simulados, apostilas e marca-texto. Chegou a sonhar com Bhaskara. Está mais preparad${o(c.k)} do que nunca.`, c: 'good' }; } },
    { t: 'Videoaulas grátis e uma mesa de estudo', fx: (G, c) => { kd(c.k).bonus = 6; B.bond(c.k, 3); return `Você montou um cantinho de estudos com luminária e garrafa de café. ${c.k.first} assistiu a 300 videoaulas no BoboTube: 40 de matemática e o resto sobre "como estudar".`; } },
    { t: 'Montar um mural motivacional na parede', fx: (G, c) => { kd(c.k).bonus = 3; B.bond(c.k, -2); return `Você espalhou frases pela casa: "Foco!", "O futuro te espera!", "Sem dor, sem aprovação!". ${c.k.first} apelidou de "mural da pressão" e agora estuda de fone.`; } },
    { t: (G, c) => `Deixar no ritmo ${dele(c.k)}`, fx: (G, c) => { kd(c.k).bonus = 0; B.bond(c.k, 3); return `Você deixou ${c.k.first} estudar do jeito ${dele(c.k)}: às vezes de madrugada, às vezes de jeito nenhum. Pelo menos a casa ficou em paz.`; } }
  ]
});

kev({
  id: 'enem', ka: 17, kb: 18, q: 0.75, pri: true, here: true, min: 30, icon: '🎓',
  title: (G, c) => c.kind === 'nao' ? 'Faculdade? Agora não' : `Resultado do ${exame()}`,
  ok: k => !kd(k).path,
  ctx: k => {
    const d = kd(k);
    if (!B.chance(wantP(k))) { const t = pickTech(); return { kind: 'nao', t, tv: P$((t ? t.cost : 6000) * ((t && t.yrs) || 2)), plano: B.pick(['trabalhar e juntar dinheiro', `ser ${B.gp(k, 'influenciador', 'influenciadora')} de receitas de miojo`, 'abrir uma loja de capinhas de celular', 'tirar um "ano sabático" (no sofá)']) }; }
    const m = pickMajor(k), fed = B.chance(fedP(k, m, d.bonus));
    return { kind: fed ? 'fed' : 'priv', m, cost: P$(m.cost), gr: fed ? B.freshPick('kd_enem', ['gritou tão alto que o vizinho mandou mensagem perguntando se tinha sido gol', 'atualizou a página mais onze vezes, para ver se mudava', 'leu o próprio nome em voz alta três vezes. Na terceira, acreditou', 'saiu correndo pela casa e voltou com um pé só de chinelo']) : '' };
  },
  text: (G, c) => {
    const k = c.k;
    if (c.kind === 'fed') return c.far ? `Você soube pela tia, no grupo da família, que ${k.first} passou em ${c.m.name} na ${pubName()}. ${Ele(k)} não te contou. Mas você está orgulhos${B.o()} mesmo assim.` : `Saiu o resultado: ${k.first} passou em ${c.m.name} na ${pubName()}! ${Ele(k)} ${c.gr}.`;
    if (c.kind === 'priv') return c.far ? `${k.first} mandou, seco: "Não passei ${fedW()}. Passei em ${c.m.name} numa particular: ${R$(c.cost)} por ano. Faço o quê?" Foi a mensagem mais longa do semestre.` : `Saiu o resultado: ${k.first} não passou em ${c.m.name} ${fedW()}, mas foi aprovad${o(k)} numa faculdade particular. A mensalidade: ${R$(c.cost)} por ano. ${Ele(k)} te olha com cara de quem já fez a conta.`;
    return c.far ? `${k.first} avisou no grupo da família, sem marcar você, que faculdade não é pra ${ele(k)} agora. O plano é ${c.plano}.` : `${k.first} terminou a escola e anunciou: faculdade não é pra ${ele(k)} agora. O plano é ${c.plano}.`;
  },
  choices: [
    // passou na pública
    { t: () => `Churrasco pra família toda (${R$(P$(800))})`, cond: (G, c) => c.kind === 'fed' && !c.far && cash(P$(800)), fx: (G, c) => { B.pay(P$(800)); startFacul(c.k, c.m, 'pub', y0For(c.k)); B.bond(c.k, 8); B.stat('hap', 8); return { t: `${B.freshPick('kd_enem_chu', [`Teve picanha, pagode e a tia que chora em toda comemoração. ${c.k.first} foi jogad${o(c.k)} pro alto pelos primos. Na terceira vez, quase não pegaram.`, `Escreveram o nome do curso no bolo, e faltou bolo para a última sílaba. ${c.k.first} comeu o pedaço do meio.`, `Um tio pediu a palavra para dar conselhos de faculdade. Ele não fez faculdade. ${c.k.first} anotou dois.`])}`, c: 'good' }; } },
    { t: 'Encher o grupo da família de figurinhas', cond: (G, c) => c.kind === 'fed' && !c.far, fx: (G, c) => { startFacul(c.k, c.m, 'pub', y0For(c.k)); B.bond(c.k, 5); B.stat('hap', 6); return { t: B.freshPick('kd_figur', [`Você mandou 47 figurinhas, 12 áudios e um "ORGULHO" com sete Os. ${c.k.first} pediu pra você parar. Você não parou.`, `Você mandou tanta figurinha que o grupo travou. Quando voltou, tinha parabéns até de gente que ninguém sabe quem adicionou.`, `Você errou de grupo e avisou primeiro o da feira. ${c.k.first} ganhou parabéns de seis barracas e uma dúzia de ovos.`]), c: 'good' }; } },
    { t: () => `Dar um conselho de ${B.g('veterano', 'veterana')}`, cond: (G, c) => c.kind === 'fed' && !c.far, fx: (G, c) => { startFacul(c.k, c.m, 'pub', y0For(c.k)); B.bond(c.k, 3); c.k.int = B.clamp((c.k.int || 50) + 1); return `"Estuda, mas vai nas festas também, que faculdade é isso", você disse. ${c.k.first} anotou só a parte das festas.`; } },
    { t: 'Mandar parabéns no privado', cond: (G, c) => c.kind === 'fed' && c.far, fx: (G, c) => { startFacul(c.k, c.m, 'pub', y0For(c.k)); B.bond(c.k, 8); return { t: `Você escreveu, apagou e reescreveu três vezes. Mandou: "Parabéns. Sempre soube." ${c.k.first} respondeu: "valeu, ${pai()}". Com vírgula e tudo.`, c: 'good' }; } },
    { t: () => `Mandar um Pix de presente (${R$(P$(1000))})`, cond: (G, c) => c.kind === 'fed' && c.far && cash(P$(1000)), fx: (G, c) => { B.pay(P$(1000)); startFacul(c.k, c.m, 'pub', y0For(c.k)); B.bond(c.k, 6); return `O Pix foi com a mensagem "pra comprar os livros (ou o que quiser)". ${c.k.first} comprou um livro e uma pizza. A nota da pizza virou marcador do livro.`; } },
    // só na particular
    { t: (G, c) => `Pagar a particular (${R$(c.cost)}/ano)`, cond: (G, c) => c.kind === 'priv' && cash(c.cost), fx: (G, c) => {
      const y0 = y0For(c.k);
      if (y0 === G.year && !B.pay(c.cost)) return { t: 'O dinheiro não fechou na última hora. Fica pra próxima conversa.' };
      startFacul(c.k, c.m, 'priv', y0); if (y0 === G.year) kd(c.k).facul.paid = G.year;
      B.bond(c.k, c.far ? 14 : 10);
      return { t: `Você fez as contas, cancelou dois streamings e assinou o contrato: ${c.k.first} vai cursar ${c.m.name}. O boleto chega todo ano; o orgulho também.${c.far ? ` ${c.k.first} ficou tão surpres${o(c.k)} que te ligou pra agradecer. Ligação de voz. Você conferiu se não era emergência.` : ''}`, c: 'good' };
    } },
    { t: 'Financiamento estudantil', cond: (G, c) => c.kind === 'priv', fx: (G, c) => { startFacul(c.k, c.m, 'fies', y0For(c.k)); B.bond(c.k, 2); return `${c.k.first} vai estudar ${c.m.name} com financiamento estudantil e pagar depois de formad${o(c.k)}. Ou quando ganhar na Mega-Bobo, o que vier primeiro.`; } },
    { t: () => `Mais um ano de ${cursinho()} (${R$(P$(7000))})`, cond: (G, c) => c.kind === 'priv' && cash(P$(7000)), fx: (G, c) => { B.pay(P$(7000)); const d = kd(c.k); delete d.facul; d.path = 'retry'; d.retryY = G.year + (c.k.age < 18 ? 1 : 0); d.retryM = c.m.id; d.bonus = (d.bonus || 0) + 15; B.bond(c.k, -2); return `${c.k.first} topou mais um ano de ${cursinho()}, com uma condição: você nunca mais fala "foco". Ano que vem tem revanche.`; } },
    { t: 'Melhor começar a trabalhar', cond: (G, c) => c.kind === 'priv', fx: (G, c) => { startWork(c.k); B.bond(c.k, (c.k.int || 50) >= 65 ? -8 : -5); return { t: `${c.k.first} engoliu o choro e foi distribuir currículo. "Faculdade fica pra depois", disse. No verso do primeiro currículo dava para ler a lista de aprovados.`, c: 'bad' }; } },
    // não quer faculdade agora
    { t: 'Apoiar: trabalho também ensina', cond: (G, c) => c.kind === 'nao', fx: (G, c) => { startWork(c.k); B.bond(c.k, 6); return { t: `"Conta comigo", você disse. ${c.k.first} te abraçou e, no mesmo dia, mandou currículo pra 40 vagas, uma delas de mascote de loja de colchão.`, c: 'good' }; } },
    { t: (G, c) => `Pagar um curso técnico (${R$(c.tv)})`, cond: (G, c) => c.kind === 'nao' && !!c.t && cash(c.tv), fx: (G, c) => { if (!B.pay(c.tv)) return { t: 'O dinheiro não fechou. A conversa fica pra depois.' }; startTech(c.k, c.t, y0For(c.k)); B.bond(c.k, 3); return `Vocês chegaram a um acordo: curso ${c.t.name}. ${c.k.first} fingiu que a ideia foi ${dele(c.k)}. Você deixou.`; } },
    { t: 'Insistir: "Ano que vem você presta"', cond: (G, c) => c.kind === 'nao', fx: (G, c) => { const d = kd(c.k); delete d.facul; d.path = 'retry'; d.retryY = G.year + (c.k.age < 18 ? 1 : 0); d.bonus = (d.bonus || 0) + 5; B.bond(c.k, -6); return { t: `${c.k.first} disse que vai pensar, que é o jeito educado de dizer não. Mas prometeu fazer a prova de novo ano que vem.`, c: 'bad' }; } }
  ]
});

kev({
  id: 'auto_medio', ka: 17, kb: 17, // aos 18 a faculdade ou o emprego já saiu no diário
  q: 0.6, prison: true, space: true, royalOk: true, min: 30, icon: '🎓',
  fx: (G, c) => {
    const k = c.k;
    B.bond(k, 2); B.stat('hap', 3);
    if (preso()) return `Chegou uma carta com a foto da formatura do ensino médio de ${k.first}: beca alugada, sorriso torto e um "queria você aqui" escrito atrás. Você pregou na parede da cela.`;
    if (marte()) return `De Marte, você assistiu à formatura do ensino médio de ${k.first} por vídeo, com 20 minutos de atraso. Aplaudiu sozinh${B.o()} na cápsula.`;
    if (c.far) return `${k.first} se formou no ensino médio. Você foi à cerimônia e ${ele(k)} acenou de longe, lá do palco. Já é alguma coisa.`;
    return { t: `${k.first} se formou no ensino médio! ${B.freshPick('kd_medio', [`Na festa, o DJ tocou ${B.pick(['a valsa de formatura com remix de pagode', 'aquela música de despedida que faz todo mundo chorar', 'um funk com violino'])} e você chorou abraçad${B.o()} com um desconhecido.`, 'O diretor leu cento e doze nomes. Você filmou os três anteriores e perdeu o certo.', 'A turma jogou os chapéus para o alto, e cada um voltou para casa com o chapéu de outra pessoa.', 'Você levou lenço para emprestar. Voltou com ele encharcado e ninguém tinha pedido.', 'O uniforme foi assinado por todo mundo, inclusive pelo porteiro, que escreveu mais do que a turma.', 'Você filmou a cerimônia inteira. Ficou ótimo: duas horas do cabelo da pessoa da frente.', `Chamaram o nome errado, e ${ele(k)} subiu mesmo assim.`, 'O orador falou de futuro por meia hora. Atrás dele, a turma olhava para a mesa de salgados.', 'A beca era alugada e tinha um nome bordado por dentro. Era de outra família, de uns dez anos atrás.', 'Um professor de Matemática chorou no microfone, e a turma inteira ficou sem saber onde olhar.', `${B.first(k)} procurou você na plateia, achou e fingiu que não.`])}`, c: 'good' };
  }
});

kev({
  id: 'cnh', ka: 18, kb: 19, q: 0.6, here: true, royalOk: true, min: 30, icon: '🪪', title: 'Carteira de motorista',
  ok: k => !kd(k).cnh,
  ctx: () => ({ v: P$(3500), taxa: P$(900), car: temCarro(), app: !temCarro() && deApp() }),
  text: (G, c) => c.far ? `${c.k.first} mandou o print do agendamento do exame de direção. Não disse mais nada. Talvez seja um pedido de ajuda.` : `${c.k.first} ${c.k.age === 18 ? 'fez' : 'está com'} ${c.k.age} anos e só fala de uma coisa: a carteira de motorista. "Agora eu posso, né?" ${c.car ? 'Você sentiu o seguro do carro subir só de ouvir.' : c.app ? 'O seu carro de aplicativo é alugado, e a pergunta seguinte foi se ele fica livre à noite.' : 'Nem tem carro em casa, mas o sonho é grande.'}`,
  choices: [
    { t: (G, c) => `Pagar a autoescola (${R$(c.v)})`, cond: (G, c) => cash(c.v), fx: (G, c) => {
      if (!B.pay(c.v)) return { t: 'O dinheiro não fechou. Fica pro ano que vem.' };
      if (B.chance(0.7 + (c.k.rlDrive ? 0.15 : 0))) { kd(c.k).cnh = true; B.bond(c.k, c.far ? 10 : 7); return { t: c.car ? `${c.k.first} passou de primeira! Pegou a chave "só pra dar uma voltinha no quarteirão" e voltou duas horas depois.` : c.app ? `${c.k.first} passou de primeira! No contrato do seu carro de aplicativo só cabe um motorista. ${c.k.first} leu as três páginas para ter certeza.` : `${c.k.first} passou de primeira! Sem carro em casa, comemorou dirigindo o carrinho do supermercado.`, c: 'good' }; }
      B.bond(c.k, 3); kd(c.k).cnhR = G.year; return { t: `${c.k.first} reprovou na baliza. O cone ficou preso embaixo do carro e foi junto até a autoescola. Nova prova quando der.`, c: 'bad' };
    } },
    { t: (G, c) => `Dar aulas você mesm${B.o()} e pagar só as taxas (${R$(c.taxa)})`, cond: (G, c) => c.car && !c.far && cash(c.taxa), fx: (G, c) => {
      if (!B.pay(c.taxa)) return { t: 'Nem as taxas couberam no orçamento. Fica pra depois.' };
      if (B.chance(0.5 + (c.k.rlDrive ? 0.2 : 0))) { kd(c.k).cnh = true; B.bond(c.k, 6); return { t: `Foram seis domingos no estacionamento do mercado, três sustos e uma veia nova na sua testa. ${c.k.first} passou! Na foto da carteira, dá para ver metade do seu ombro.`, c: 'good' }; }
      B.bond(c.k, -3); kd(c.k).cnhR = G.year; return { t: `Na terceira aula, ${c.k.first} confundiu o freio com o acelerador e você gritou num tom que só os cachorros ouvem. Vocês voltaram com você no volante e o rádio desligado. O exame ficou pra depois.`, c: 'bad' };
    } },
    { t: 'Sugerir bicicleta por enquanto', fx: (G, c) => { B.bond(c.k, -4); return `"Bicicleta é saúde!", você disse. ${c.k.first} respondeu com silêncio. No sábado, a bicicleta amanheceu com uma placa de VENDE-SE.`; } },
    { t: 'Prometer para o ano que vem', fx: (G, c) => { kd(c.k).cnhR = G.year; B.bond(c.k, -1); return `“Ano que vem”, você disse. ${c.k.first} anotou o dia, a hora e a testemunha, e pediu para você assinar embaixo.`; } }
  ]
});

kev({
  id: 'intercambio', ka: 16, kb: 24, q: 0.05, here: true, royalOk: true, min: 30, icon: '✈️', title: 'Intercâmbio',
  ok: k => (k.int || 50) >= 45 || B.rico(),
  ctx: () => {
    const cn = (B.COUNTRIES[B.G.country] || {}).name;
    const L = [{ n: 'Canadá', em: 'no Canadá', l: 'inglês' }, { n: 'Irlanda', em: 'na Irlanda', l: 'inglês' }, { n: 'Nova Zelândia', em: 'na Nova Zelândia', l: 'inglês' }, { n: 'Japão', em: 'no Japão', l: 'japonês' }, { n: 'Austrália', em: 'na Austrália', l: 'inglês' }, { n: 'Alemanha', em: 'na Alemanha', l: 'alemão' }].filter(x => x.n !== cn);
    return { dst: B.pick(L), v: P$(B.rico() ? 90000 : 45000) };
  },
  text: (G, c) => c.far ? `${c.k.first} mandou um áudio de quatro minutos (recorde) explicando por que precisa passar seis meses ${c.dst.em}. Custo: ${R$(c.v)}. No fim, um "por favorzinho" que você não ouvia desde os 8 anos.` : `${c.k.first} chegou com um folder, uma planilha colorida e um discurso ensaiado: quer passar seis meses ${c.dst.em}, estudando ${c.dst.l} "e se encontrando". Custo total: ${R$(c.v)}.`,
  choices: [
    { t: (G, c) => `Pagar o intercâmbio (${R$(c.v)})`, cond: (G, c) => cash(c.v), fx: (G, c) => { if (!B.pay(c.v)) return { t: 'O dinheiro não fechou. O folder ficou na geladeira, de enfeite.' }; kd(c.k).inter = c.dst.n; c.k.int = B.clamp((c.k.int || 50) + 4); B.bond(c.k, 10); return { t: `${c.k.first} embarcou com duas malas e voltou com sotaque, um casaco que nunca vai usar aqui e um jeito novo de ver o mundo. E com saudade da sua comida.`, c: 'good' }; } },
    { t: (G, c) => `Pagar metade (${R$(Math.round(c.v / 2))}); a outra metade ${ele(c.k)} junta`, cond: (G, c) => cash(Math.round(c.v / 2)), fx: (G, c) => {
      if (B.chance(0.6)) { if (!B.pay(Math.round(c.v / 2))) return { t: 'O dinheiro não fechou. Fica pra uma próxima.' }; kd(c.k).inter = c.dst.n; c.k.int = B.clamp((c.k.int || 50) + 3); B.bond(c.k, 7); return { t: `${c.k.first} vendeu brigadeiro, deu aula de reforço e rifou um ventilador. Juntou o resto e foi! Voltou falando ${c.dst.l === 'inglês' ? '"awesome"' : `uma palavra em ${c.dst.l}`} em toda frase.`, c: 'good' }; }
      B.bond(c.k, 2); return `${c.k.first} juntou só um terço até o prazo. O intercâmbio virou "um dia, quem sabe", e a sua metade continuou na poupança, com um suspiro.`;
    } },
    { t: () => `Propor um intercâmbio cultural... na casa da tia ${tiaOnde()}`, fx: (G, c) => { B.bond(c.k, -5); return `${c.k.first} não achou graça. A tia achou ótimo e já arrumou o quarto. Ninguém foi.`; } },
    { t: 'Abrir o extrato na mesa', cond: (G, c) => !cash(Math.round(c.v / 2)), fx: (G, c) => { B.bond(c.k, 3); return `${c.k.first} leu o extrato inteiro, dobrou a planilha e perguntou se podia ajudar em alguma coisa. O folder virou marcador de livro.`; } }
  ]
});

// ======================================================================
// VIDA ADULTA
// ======================================================================
kev({
  id: 'auto_facul', ka: 18, kb: 32, q: 0.2, here: true, min: 34, icon: '📖',
  ok: (k, G) => studying(k) && !k.kd.facul.tech && G.year >= k.kd.facul.y0,
  fx: (G, c) => {
    const k = c.k, f = k.kd.facul, m = MAJ(f.m), nome = m ? m.name : 'faculdade';
    B.bond(k, 1);
    if (c.far) return `${k.first} está no ${Math.max(1, G.year - f.y0 + 1)}º ano de ${nome}. Você sabe porque viu no perfil ${dele(k)}.`;
    if (G.year >= f.y1 - 1) return `${k.first} está escrevendo o TCC de ${nome} e agora fala "referencial teórico" até no almoço de domingo.`;
    const exatas = ['engenharia', 'computacao', 'matematica', 'fisica', 'economia', 'quimica'].includes(f.m);
    return B.pick([
      exatas && G.year - f.y0 >= 2 ? `${k.first} trancou Cálculo pela terceira vez e jura que é "estratégia".` : `${k.first} descobriu que a matéria mais difícil de ${nome} é acordar pra aula das 7h.`,
      `${k.first} levou a turma de ${nome} pra fazer trabalho em grupo na sua casa: dois trabalharam, nove comeram, um dormiu no sofá.`,
      `${k.first} voltou da faculdade dizendo que "agora entende o mundo". Ainda não entende a máquina de lavar.`
    ]);
  }
});

kev({
  id: 'formatura', ka: 19, kb: 45, q: 0.85, pri: true, prison: true, space: true, min: 36, icon: '🎓', title: 'Formatura!',
  ok: (k, G) => studying(k) && !k.kd.facul.tech && G.year >= k.kd.facul.y1,
  ctx: k => { const m = MAJ(k.kd.facul.m); return m ? { m, v: P$(5000) } : null; },
  text: (G, c) => {
    const k = c.k;
    if (preso()) return `Chegou uma carta com um convite de formatura e um bilhete: "${Pai()}, me formei em ${c.m.name}. Queria você lá." Junto, uma foto de beca, com um espaço vazio do lado.`;
    if (marte()) return `${k.first} se formou em ${c.m.name}! Você assistiu à colação de grau por vídeo, direto de Marte, com 20 minutos de atraso, e chorou. Lá a lágrima não cai: fica parada na frente do olho.`;
    if (c.far) return `${k.first} vai se formar em ${c.m.name}. O convite chegou pelo correio, com o seu nome escrito errado. Mas chegou.`;
    return `${k.first} vai se formar em ${c.m.name}! A comissão mandou o boleto da festa (${R$(c.v)}) e ${ele(k)} já ensaiou o discurso de agradecimento na frente do espelho.`;
  },
  choices: (() => {
    const fim = (G, c, base) => { const t = graduate(c.k); B.memory(`Formatura de ${c.k.first} em ${c.m.name}`, '🎓', c.k.id); return base + (t ? ` Na segunda-feira, ${c.k.first} já começa como ${t}.` : ' Agora começa a caça ao primeiro emprego.'); };
    return [
      { t: (G, c) => `Pagar a festa de formatura (${R$(c.v)})`, cond: (G, c) => here() && !c.far && cash(c.v), fx: (G, c) => { B.pay(c.v); B.bond(c.k, 10); B.stat('hap', 10); return { t: fim(G, c, `Você dançou a valsa, chorou no discurso e comeu bem-casado até passar mal. ${c.k.first} te apontou da mesa de honra no meio dos agradecimentos.`), c: 'good' }; } },
      { t: 'Ir à colação e gritar o nome do fundo', cond: () => here(), fx: (G, c) => { B.bond(c.k, c.far ? 12 : 6); B.stat('hap', 7); return { t: fim(G, c, c.far ? `Você foi, sentou no fundo e gritou o nome de ${c.k.first} quando ${ele(c.k)} subiu ao palco. ${Ele(c.k)} te achou na plateia e sorriu. Faz tempo que vocês não se olhavam assim.` : `Quando chamaram ${c.k.first}, você gritou "ESS${B.gp(c.k, 'E', 'A')} É ${B.gp(c.k, 'MEU FILHO', 'MINHA FILHA')}!" tão alto que o reitor perdeu o fio do discurso.`), c: 'good' }; } },
      { t: () => `Churrasco em casa (${R$(P$(600))})`, cond: (G, c) => here() && !c.far && cash(P$(600)), fx: (G, c) => { B.pay(P$(600)); B.bond(c.k, 7); B.stat('hap', 6); return { t: fim(G, c, B.freshPick('kd_churr', ['Churrasco, pagode e o diploma pendurado no varal pra vizinhança inteira ver. Formatura raiz.', `${c.k.first} fez o churrasco de beca. Tem uma mancha de vinagrete que nunca mais saiu.`, 'O discurso foi seu, em cima de um engradado, com o garfo na mão. A carne passou do ponto, e ninguém falou nada.'])), c: 'good' }; } },
      { t: () => `Mandar flores e um cartão (${R$(P$(250))})`, cond: (G, c) => here() && c.far && cash(P$(250)), fx: (G, c) => { B.pay(P$(250)); B.bond(c.k, 5); return fim(G, c, `As flores chegaram no meio da colação. ${c.k.first} mandou uma foto com elas e um "obrigad${o(c.k)}". Curto, mas sincero.`); } },
      { t: 'Não ir', cond: (G, c) => here() && c.far, fx: (G, c) => { B.bond(c.k, -6); B.stat('hap', -3); return { t: fim(G, c, 'Você viu as fotos depois, pelo celular. A beca, o capelo jogado pro alto, a família do lado. Você não estava em nenhuma.'), c: 'bad' }; } },
      { t: 'Escrever uma carta caprichada', cond: () => preso(), fx: (G, c) => { B.bond(c.k, 6); B.stat('hap', 4); return fim(G, c, `Você escreveu quatro páginas, frente e verso, com a letra mais bonita que conseguiu. ${c.k.first} leu um trecho no discurso de formatura. A turma inteira aplaudiu de pé.`); } },
      { t: 'Pedir ao diretor pra assistir à transmissão', cond: () => preso(), fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.k, 8); B.stat('hap', 8); return { t: fim(G, c, `O diretor deixou. Você assistiu à colação na sala de TV, e quando chamaram ${c.k.first}, a ala inteira aplaudiu junto.`), c: 'good' }; } B.bond(c.k, 3); return fim(G, c, `Pedido negado. Mas um agente gente boa leu pra você, na hora do banho de sol, o post que ${c.k.first} fez sobre a formatura.`); } },
      { t: 'Mandar um vídeo de parabéns flutuando com um cartaz', cond: () => marte(), fx: (G, c) => { B.bond(c.k, 8); B.stat('hap', 6); return { t: fim(G, c, 'Seu vídeo, girando de ponta-cabeça com um cartaz "PARABÉNS" escrito à mão, passou no telão da festa. Foi o momento mais aplaudido da noite.'), c: 'good' }; } },
      { t: (G, c) => `Pix interplanetário pra festa (${R$(c.v)})`, cond: (G, c) => marte() && cash(c.v), fx: (G, c) => { B.pay(c.v); B.bond(c.k, 6); return fim(G, c, 'O Pix saiu de Marte com 20 minutos de atraso e chegou bem na hora do bolo. A festa brindou em sua homenagem.'); } },
      { t: 'Levar um bolo de casa', cond: (G, c) => here() && !c.far && !cash(P$(600)), fx: (G, c) => { B.bond(c.k, 6); B.stat('hap', 5); return { t: fim(G, c, `Você levou um bolo de cenoura para a porta da colação. Acabou antes do diploma. Metade da turma de ${c.k.first} pediu a receita, e a outra metade, outro bolo.`), c: 'good' }; } }
    ];
  })()
});

kev({
  id: 'emprego', ka: 18, kb: 45, q: 0.45, here: true, min: 34, icon: '💼', title: 'Primeiro salário',
  ok: (k, G) => !!kd(k).job1 && G.year - k.kd.job1 <= 2 && realJob(k.job),
  ctx: () => ({ com: B.pick(['uma pizza gigante', 'um bolo de pote pra cada um da casa', 'um perfume que você nunca pediu (mas amou)', 'uma caixa de bombons, a conta de luz paga']) }),
  text: (G, c) => c.far ? `${c.k.first} postou no Bobogram a foto do crachá novo: ${c.k.job}. Você soube junto com 300 seguidores.` : `${c.k.first} recebeu o primeiro salário como ${c.k.job}! Apareceu com ${c.com} e a pose de quem agora "entende de economia".`,
  choices: [
    { t: (G, c) => `Aceitar o jantar que ${ele(c.k)} quer pagar`, cond: W, fx: (G, c) => { if (B.chance(0.7)) { B.bond(c.k, 8); B.stat('hap', 5); return { t: `${c.k.first} pediu a conta com a confiança de um magnata. O cartão passou! Você guardou o comprovante de recordação.`, c: 'good' }; } B.bond(c.k, 5); B.stat('hap', 3); if (!B.pay(P$(250))) return `${c.k.first} pediu a conta, o cartão recusou duas vezes e o seu também. Vocês racharam no Pix, centavo por centavo, rindo de nervoso. O garçom fez a conta com vocês e errou a favor da casa.`; return `${c.k.first} pediu a conta, o cartão recusou duas vezes e você pagou "só dessa vez". A gorjeta foi ${dele(c.k)}, em moedas, com muita cerimônia.`; } },
    { t: 'Ensinar a montar uma planilha de gastos', cond: W, fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.k, 3); c.k.money = (c.k.money || 0) + P$(2000); return { t: `Vocês fizeram uma planilha colorida, com gráfico de pizza. ${c.k.first} guardou 10% do salário e já se sente ${B.gp(c.k, 'um investidor', 'uma investidora')}.`, c: 'good' }; } B.bond(c.k, -2); return `Você explicou juros compostos por 40 minutos. ${c.k.first} dormiu na parte da "reserva de emergência".`; } },
    { t: 'Cobrar a conta de luz atrasada desde a época do videogame', cond: W, fx: (G, c) => { B.money(P$(300)); B.bond(c.k, -3); B.stat('hap', 3); return `${c.k.first} pagou, reclamando, e ainda pediu recibo. Você emoldurou o comprovante.`; } },
    { t: 'Mandar parabéns no privado', cond: F, fx: (G, c) => { B.bond(c.k, 7); return { t: `Você mandou: "Parabéns, ${filh(c.k)}. Tô orgulhos${B.o()}." ${c.k.first} respondeu com um coração. Um só. Às onze da noite, mandou outro.`, c: 'good' }; } },
    { t: 'Comentar "parabéns" no post, como todo mundo', cond: F, fx: (G, c) => { B.bond(c.k, 1); return `Seu comentário ficou entre o da tia e o de um colega de academia. ${c.k.first} curtiu os três igualmente.`; } }
  ]
});

kev({
  id: 'mudanca', ka: 19, kb: 30, q: 0.15, here: true, min: 36, icon: '📦', dx: 'Filhos saindo de casa', title: 'Saindo de casa',
  ok: k => !k.rlMoved && !k.married && !kd(k).voltaAte,
  ctx: k => ({ lugar: netosOf(k).length ? B.pick(['um apartamento de dois quartos, com um deles já virando quarto de bebê', 'uma casinha de vila com quintal pro bebê engatinhar', 'um apê perto de uma creche, com vista pra pracinha']) : B.pick(['uma quitinete de 18 m² que a imobiliária chama de "studio"', 'uma república com cinco pessoas e um banheiro', 'um apê dividido com dois amigos e um gato', 'um apartamento perto do trabalho, com vista pra outro prédio']) }),
  text: (G, c) => c.far ? `${c.k.first} saiu de casa. Você soube porque o quarto amanheceu vazio, com um bilhete na porta: "Fui. Depois mando o endereço."` : `${c.k.first} vai sair de casa: achou ${c.lugar}. A caixa de mudança da cozinha já leva os seus melhores potes.`,
  choices: (() => {
    const sai = (G, c) => { c.k.rlMoved = true; kd(c.k).saiu = G.year; };
    return [
      { t: () => `Ajudar com a mudança (${R$(P$(2500))})`, cond: (G, c) => !c.far && cash(P$(2500)), fx: (G, c) => { B.pay(P$(2500)); sai(G, c); B.bond(c.k, 10); B.stat('hap', -2); return { t: `Você alugou o caminhão, montou o guarda-roupa (sobraram seis parafusos) e encheu a geladeira nova. ${c.k.first} te abraçou na porta e você segurou o choro até o elevador.`, c: 'good' }; } },
      { t: () => `Montar um kit sobrevivência: panela, potes e 30 marmitas (${R$(P$(400))})`, cond: (G, c) => !c.far && cash(P$(400)), fx: (G, c) => { if (!B.pay(P$(400))) return { t: 'O dinheiro não fechou pro kit. Ficou a promessa de marmita aos domingos.' }; sai(G, c); B.bond(c.k, 8); return { t: `Marmitas etiquetadas por dia da semana, um pano de prato e um bilhete: "Arroz: duas de água pra uma de arroz". ${c.k.first} ligou no mesmo dia perguntando como acende o fogão.`, c: 'good' }; } },
      { t: 'Entregar uma cópia da chave: "Aqui sempre vai ser sua casa"', cond: W, fx: (G, c) => { sai(G, c); B.bond(c.k, 7); B.stat('hap', 2); return `Você entregou a chave com um chaveiro de pelúcia. ${c.k.first} riu, mas pendurou no molho de chaves novo, bem na frente.`; } },
      { t: 'Fazer drama na porta', cond: W, fx: (G, c) => { sai(G, c); kd(c.k).almoco = G.year; B.bond(c.k, 3); B.stat('hap', -5); return `Você disse "vai com Deus" sete vezes, abraçou a mochila e pediu pra ${c.k.first} "não esquecer de quem te criou". ${Ele(c.k)} prometeu almoço todo domingo. Você anotou no calendário da cozinha, com caneta.`; } },
      { t: () => `Dar um apartamento de presente (${R$(P$(450000))})`, cond: (G, c) => !c.far && B.rico() && cash(P$(450000)), fx: (G, c) => { B.pay(P$(450000)); sai(G, c); B.bond(c.k, 15); c.k.kdHome = { name: 'Apartamento 2 quartos', value: P$(450000), cpiAt: G.cpi, y: G.year }; /* se for o herdeiro, o apê continua dele na próxima vida (B.continueAs) */ return { t: `Você comprou um apartamento pra ${c.k.first}. ${Ele(c.k)} chorou, postou e agora recebe os amigos dizendo "foi presente d${B.g('o meu pai', 'a minha mãe')}" a cada cinco minutos.`, c: 'good' }; } },
      { t: 'Mandar mensagem perguntando se precisa de algo', cond: F, fx: (G, c) => { sai(G, c); B.bond(c.k, 6); return { t: `Você mandou: "Precisa de alguma coisa?" Duas horas depois: "uma panela". Você levou três, e um bolo. ${Ele(c.k)} até te convidou pra entrar.`, c: 'good' }; } },
      { t: 'Respeitar o espaço', cond: F, fx: (G, c) => { sai(G, c); B.bond(c.k, 1); B.stat('hap', -3); return 'Você guardou o bilhete na gaveta e esperou. O endereço chegou três semanas depois, por mensagem, sem emoji.'; } }
    ];
  })()
});

kev({
  id: 'bumerangue', ka: 23, kb: 40, q: 0.05, here: true, min: 40, icon: '🧳', dx: 'Filhos de volta em casa', title: 'De volta pra casa',
  ok: k => !!k.rlMoved && !k.married && (!!(B.G.home || B.G.rent) || B.G.country !== 'BR'), // quem está de favor nos pais não tem quarto do filho para oferecer
  ctx: () => ({ pq: B.pick(['o aluguel subiu 40% de uma vez', 'o namoro acabou e o apartamento ficou com a outra pessoa', 'quer "juntar dinheiro pra dar entrada num apê"', 'o colega de apartamento sumiu com o dinheiro do condomínio']) }),
  text: (G, c) => c.far ? `${c.k.first}, que mal fala com você, apareceu na porta com duas malas: ${c.pq}. Não pediu nada. Nem precisava.` : `${c.k.first} apareceu com a vida inteira em quatro sacolas de feira e um ventilador: ${c.pq}. "É só por uns meses, ${pai()}."`,
  choices: [
    { t: 'Receber de braços abertos (o quarto ainda tem os pôsteres)', cond: W, fx: (G, c) => { back(c.k); if (cash(P$(1500))) B.pay(P$(1500)); B.bond(c.k, 8); return { t: `Você trocou o lençol, tirou as caixas de cima da cama e chamou os pôsteres de "decoração retrô". ${c.k.first} dormiu doze horas seguidas na primeira noite.`, c: 'good' }; } },
    { t: 'Aceitar, com contrato colado na geladeira', cond: W, fx: (G, c) => { back(c.k); B.bond(c.k, 3); B.stat('hap', 3); return `Louça dia sim, dia não; visita só até as 23h; quem acabar com o café compra outro. ${c.k.first} assinou rindo. Até agora, cumpre quase tudo.`; } },
    { t: 'Abrir a porta (e o coração)', cond: F, fx: (G, c) => { back(c.k); B.bond(c.k, 14); B.stat('hap', 4); return { t: 'Você não perguntou nada: só passou um café. Naquela noite, vocês conversaram como não conversavam havia anos.', c: 'good' }; } },
    { t: () => `Ajudar com o aluguel em outro lugar (${R$(P$(3000))})`, cond: () => cash(P$(3000)), fx: (G, c) => { B.pay(P$(3000)); B.bond(c.k, 4); return `Você bancou três meses de aluguel numa quitinete perto do trabalho ${dele(c.k)}. Cada um no seu canto, todo mundo em paz.`; } }
  ]
});

kev({
  id: 'casamento', ka: 24, kb: 40, q: 0.08, pri: true, prison: true, space: true, min: 40, icon: '💒', title: 'Casamento na família',
  ok: k => !k.married,
  ctx: k => { const sp = draftSpouse(k); return { sp, desc: sp.teen ? B.gp(sp, 'o namorado da adolescência, que voltou anos depois', 'a namorada da adolescência, que voltou anos depois') : B.freshPick('k2_conheceu', ['que conheceu no trabalho', 'que conheceu num bloquinho de Carnaval', 'que conheceu no Bobinder, depois de 312 matches', 'que conheceu na fila do pão (literalmente)', 'que conheceu na faculdade']), v1: P$(B.rico() ? 250000 : 30000), v2: P$(8000) }; },
  text: (G, c) => {
    const k = c.k, s = c.sp.first;
    if (preso()) return `Chegou um convite de casamento no presídio: ${k.first} vai se casar com ${s}. Junto, um bilhete: "Vou guardar um bem-casado pra você."`;
    if (marte()) return `${k.first} vai se casar com ${s}, e a cerimônia vai ser transmitida até Marte. A imagem vai congelar bem na hora do "sim", você já sabe.`;
    if (c.far) return `Você soube do casamento de ${k.first} com ${s} pelo convite que chegou pelo correio, junto com o da vizinha. Pelo menos te convidaram.`;
    return `${k.first} vai se casar com ${s}, ${c.desc}! ${['Na mesma frase do anúncio, já veio a planilha de orçamento da festa.', 'O convite ainda não existe. A lista de quem não pode sentar perto de quem, sim.', 'Perguntaram a sua opinião sobre a data e, antes de você abrir a boca, agradeceram.', 'A data já tem três versões. A que vale é a do bufê.'][Math.max(0, B.kids().indexOf(c.k)) % 4]}`;
  },
  choices: (() => {
    const casa = (G, c) => { const s = makeSpouse(c.k, c.sp); B.memory(`Casamento de ${c.k.first} e ${s.first}`, '💒', c.k.id); return s; };
    return [
      { t: (G, c) => B.rico() ? `Bancar um casamento de novela (${R$(c.v1)})` : `Bancar a festa (${R$(c.v1)})`, cond: (G, c) => here() && !c.far && cash(c.v1), fx: (G, c) => { B.pay(c.v1); casa(G, c); B.bond(c.k, 14); B.stat('hap', 12); return { t: `Teve valsa, buffet completo e um tio que dançou a noite inteira com a gravata na cabeça. ${c.k.first} voltou à mesa três vezes só para olhar a conta da festa e te abraçar de novo.`, c: 'good big' }; } },
      { t: (G, c) => `Ajudar com uma parte (${R$(c.v2)})`, cond: (G, c) => here() && !c.far && cash(c.v2), fx: (G, c) => { B.pay(c.v2); casa(G, c); B.bond(c.k, 8); B.stat('hap', 8); return { t: 'Você bancou os docinhos, o DJ e os bem-casados. A pista lotou e você ensinou uma coreografia da sua época pra geração inteira.', c: 'good' }; } },
      { t: 'Cartório e churrasco na laje', cond: (G, c) => here() && !c.far, fx: (G, c) => { casa(G, c); B.bond(c.k, 3); B.stat('hap', 6); return B.freshPick('kd_cas_laje', ['Cartório de manhã, churrasco na laje à tarde e pagode até a vizinha reclamar. Às nove, a vizinha desceu com uma travessa.', 'O juiz de paz atrasou quarenta minutos, e a carne, nenhum. Quando a certidão chegou à laje, já tinha gordura em volta.', 'Casaram às dez, almoçaram às três e cortaram o bolo às sete, na forma mesmo. A forma era sua e não voltou.']); } },
      { t: 'Fazer o discurso dos padrinhos (com slides)', cond: (G, c) => here() && !c.far, fx: (G, c) => { casa(G, c); if (B.chance(0.6)) { B.bond(c.k, 8); B.stat('hap', 8); return { t: B.freshPick('kd_slides', [`Os slides com fotos de ${c.k.first} criança arrancaram gargalhadas e lágrimas. Até o fotógrafo parou pra assistir.`, `O primeiro slide era a foto da banheira. ${c.k.first} foi atrás do controle do projetor. Estava no seu bolso.`, `No slide 14, a foto era de outra criança. Ninguém reparou, só ${c.k.first}, que riu até o fim do jantar.`]), c: 'good' }; } B.bond(c.k, -4); return { t: `O discurso durou 38 minutos e teve até gráfico de pizza. O buffet esfriou. ${c.k.first} te ama, mas está repensando.`, c: 'bad' }; } },
      { t: 'Ir e chorar na última fila', cond: (G, c) => here() && c.far, fx: (G, c) => { casa(G, c); B.bond(c.k, 12); B.stat('hap', 6); return { t: `Você foi, sentou no fundo e chorou do "aceito" até a valsa. No fim, ${c.k.first} veio até você e disse: "que bom que você veio". Vocês dançaram.`, c: 'good' }; } },
      { t: () => `Mandar um presente da lista (${R$(P$(600))})`, cond: (G, c) => here() && c.far && cash(P$(600)), fx: (G, c) => { B.pay(P$(600)); casa(G, c); B.bond(c.k, 4); return `Você mandou a air fryer da lista, com cartão. ${c.k.first} agradeceu por mensagem, com três emojis. Vindo ${dele(c.k)}, é uma carta.`; } },
      { t: 'Não ir', cond: (G, c) => here() && c.far, fx: (G, c) => { casa(G, c); B.bond(c.k, -8); B.stat('hap', -5); return { t: 'Você ficou em casa e viu tudo pelos stories dos convidados. Numa das fotos aparece uma cadeira com o seu nome e uma bolsa em cima.', c: 'bad' }; } },
      { t: 'Escrever uma carta pra ser lida na festa', cond: () => preso(), fx: (G, c) => { casa(G, c); B.bond(c.k, 8); B.stat('hap', 3); return { t: `Sua carta foi lida pelo padrinho entre o bolo e a valsa. Teve gente chorando no buffet. ${c.k.first} guardou o papel no álbum do casamento.`, c: 'good' }; } },
      { t: (G, c) => `Mandar dinheiro pra festa (${R$(c.v2)})`, cond: (G, c) => (preso() || marte()) && cash(c.v2), fx: (G, c) => { B.pay(c.v2); casa(G, c); B.bond(c.k, 6); return `O dinheiro chegou a tempo dos docinhos. Na hora do brinde, ${c.k.first} ergueu a taça: "pra quem não pôde vir, mas está aqui".`; } },
      { t: 'Mandar um vídeo de parabéns flutuando', cond: () => marte(), fx: (G, c) => { casa(G, c); B.bond(c.k, 8); B.stat('hap', 6); return { t: 'No vídeo, o cartaz "FELICIDADES" escapa da sua mão no meio da frase, e você vai atrás dele até sumir da tela. Passaram três vezes no telão, a pedido.', c: 'good' }; } }
    ];
  })()
});

kev({
  id: 'neto', ka: 20, kb: 40, q: 0.15, pri: true, prison: true, space: true, min: 40, icon: '👶',
  title: (G, c) => c.ja ? B.gp(c.n, 'Mais um neto!', 'Mais uma neta!') : `Você virou ${vovo()}!`,
  ok: k => !!k.married && !netosOf(k).length && B.npcs('neto').length < 8,
  ctx: k => { const sp = spouseOf(k), adopt = !!(sp && sp.g === k.g) || B.chance(0.04), g = B.chance(0.5) ? 'm' : 'f'; return { sp, ja: B.npcs('neto').length > 0, n: { g, first: B.freshName(g, B.G.country), age: adopt ? B.rand(0, 4) : 0, adopt } }; },
  text: (G, c) => {
    const k = c.k, n = c.n, quem = c.sp ? `${k.first} e ${c.sp.first}` : k.first, pl = !!c.sp;
    const fez = n.adopt ? (pl ? 'adotaram' : 'adotou') : (pl ? 'tiveram' : 'teve');
    const bb = `${B.gp(n, 'um menino', 'uma menina')}${n.adopt && n.age ? ' de ' + B.anos(n.age) : ''}`;
    if (preso()) return `Chegou uma carta com uma foto: ${quem} ${fez} ${bb}, ${n.first}. Atrás, escrito à mão: "${B.gp(n, 'Seu neto', 'Sua neta')} vai te conhecer logo."`;
    if (marte()) return `Chegou um vídeo da Terra: ${quem} ${fez} ${bb}, ${n.first}. ${c.ja ? 'Você ganhou mais ' + B.gp(n, 'um neto', 'uma neta') : 'Você virou ' + vovo()} a 225 milhões de quilômetros de distância.`;
    if (c.far) return `Você soube pelo grupo da família que ${c.ja ? 'ganhou mais ' + B.gp(n, 'um neto', 'uma neta') : 'virou ' + vovo()}: ${quem} ${fez} ${bb}, ${n.first}. Ninguém te ligou. A foto, porém, é linda.`;
    return `${n.adopt ? 'Chegou!' : 'Nasceu!'} ${quem} ${fez} ${bb}: ${n.first}. ${c.ja ? 'Mais ' + B.gp(n, 'um neto', 'uma neta') + ' pra coleção. A cadeira alta desceu de cima do armário, e já sabia o caminho.' : 'Você virou ' + vovo() + '. Já te chamaram assim duas vezes, e nas duas você olhou para trás.'}`;
  },
  choices: [
    { t: (G, c) => c.n.adopt ? 'Correr pra conhecer, com um ursinho maior que a criança' : 'Correr pra maternidade com um ursinho maior que o bebê', cond: (G, c) => here() && !c.far, fx: (G, c) => { const n = born(c.k, c.n); B.bond(c.k, 8); B.stat('hap', 6); return { t: B.freshPick('kd_urso', [`Você chegou antes de todo mundo, com um urso de pelúcia de um metro e meio. ${n.first} segurou o seu dedo e você decidiu, ali, que agora vive pra isso.`, `O ursinho não passou na porta giratória. Você entrou, ele ficou na recepção e fez amizade. ${n.first} abriu um olho, conferiu você e dormiu de novo.`, `Você entrou no quarto atrás de um urso enorme, e ${c.k.first} perguntou quem era. ${n.first} segurou o seu dedo e não perguntou nada.`]), c: 'good big' }; } },
    { t: (G, c) => `Sugerir que ${B.gp(c.n, 'ele', 'ela')} se chame ${B.me().first}`, cond: (G, c) => here() && !c.far && !c.n.adopt && c.n.g === B.me().g && c.n.first !== B.me().first, fx: (G, c) => {
      if (B.chance(0.35)) { c.n.first = B.me().first; const n = born(c.k, c.n); B.bond(c.k, 6); B.stat('hap', 6); return { t: `Contra todas as probabilidades, toparam: ${B.gp(n, 'o neto', 'a neta')} vai se chamar ${n.first}, igual a você. Você vai contar isso pra todo mundo até o fim dos tempos.`, c: 'good big' }; }
      const n = born(c.k, c.n); B.bond(c.k, 2); return `Riram muito da sua sugestão e mantiveram ${n.first}. Você continua achando ${B.me().first} um nome lindo.`;
    } },
    { t: 'Se oferecer pra cuidar aos fins de semana', cond: (G, c) => here() && !c.far, fx: (G, c) => { born(c.k, c.n); B.bond(c.k, 10); B.stat('hap', 4); B.stat('hea', -2); return { t: `Você virou ${vovo()} de plantão: fralda no sábado, papinha no domingo e cochilo junto no sofá. No domingo à noite, você dormiu antes do bebê.`, c: 'good' }; } },
    { t: 'Pedir pra conhecer', cond: (G, c) => here() && c.far, fx: (G, c) => { born(c.k, c.n); B.bond(c.k, 12); B.stat('hap', 4); return { t: 'Você mandou: "Posso conhecer?" A resposta veio em cinco minutos: "Vem domingo." Você foi, com um bolo e um pacote de fraldas do tamanho errado. Ninguém comentou o tamanho.', c: 'good' }; } },
    { t: () => `Mandar um enxoval completo (${R$(P$(800))})`, cond: (G, c) => here() && c.far && cash(P$(800)), fx: (G, c) => { B.pay(P$(800)); born(c.k, c.n); B.bond(c.k, 5); return `O enxoval chegou com um cartão: "${B.gp(c.n, 'pro meu neto', 'pra minha neta')}, com amor". ${c.k.first} mandou uma foto do bebê usando o macacão. Ficou grande. Ficou perfeito.`; } },
    { t: 'Curtir a foto e chorar baixinho', cond: (G, c) => here() && c.far, fx: (G, c) => { born(c.k, c.n); B.bond(c.k, 1); B.stat('hap', -6); return 'Você curtiu a foto, ampliou até pixelar e chorou baixinho na cozinha. Talvez amanhã você tenha coragem de ligar.'; } },
    { t: 'Pendurar a foto na parede da cela', cond: () => preso(), fx: (G, c) => { const n = born(c.k, c.n); B.bond(c.k, 3); B.stat('hap', 2); return { t: `A foto de ${n.first} ficou pregada do lado da sua cama. Até o colega de cela, que é durão, dá tchauzinho pra ${B.gp(n, 'ele', 'ela')} todo dia.`, c: 'good' }; } },
    { t: 'Escrever uma carta pra ser lida quando crescer', cond: () => preso(), fx: (G, c) => { const n = born(c.k, c.n); n.kdCarta = 1; B.bond(c.k, 5); B.stat('hap', 3); return { t: `Você escreveu uma carta pra ${n.first} abrir aos 15 anos, com tudo o que aprendeu (inclusive o que aprendeu do jeito difícil). ${c.k.first} guardou num envelope lacrado.`, c: 'good' }; } },
    { t: 'Mostrar o vídeo pra tripulação inteira', cond: () => marte(), fx: (G, c) => { born(c.k, c.n); B.bond(c.k, 3); B.stat('hap', 4); return { t: 'Você mostrou o vídeo do bebê pra tripulação 14 vezes. Na décima, o comandante já chorava junto.', c: 'good' }; } },
    { t: 'Gravar uma canção de ninar em gravidade zero', cond: () => marte(), fx: (G, c) => { born(c.k, c.n); B.bond(c.k, 6); B.stat('hap', 4); return { t: `Sua canção de ninar, gravada flutuando, virou o hit do quarto de ${c.n.first}. Dizem que funciona melhor que qualquer chocalho.`, c: 'good' }; } }
  ]
});

kev({
  id: 'emprestimo', ka: 22, kb: 60, q: 0.035, here: true, min: 40, icon: '🤝',
  cond: G => !(typeof G.flags.fil_pede_y === 'number' && G.year - G.flags.fil_pede_y < 5),
  title: (G, c) => B.gp(c.k, 'Filho pedindo empréstimo', 'Filha pedindo empréstimo'),
  ok: k => !kd(k).loan,
  ctx: () => ({ v: P$(B.rico() ? B.rand(5, 20) * 10000 : B.rand(3, 15) * 1000), pra: B.pick(['dar entrada num carro', 'quitar o cartão de crédito "antes que vire bola de neve"', 'abrir um food truck de pastel gourmet', 'pagar um curso que "vai mudar tudo"', 'consertar o carro que quebrou no meio da avenida']) }),
  text: (G, c) => c.far ? `${c.k.first}, que só liga no Natal, ligou numa terça-feira. Em 40 segundos chegou ao ponto: ${R$(c.v)} emprestados pra ${c.pra}.` : `${c.k.first} chegou com um café pra você (suspeito) e o pedido: ${R$(c.v)} emprestados pra ${c.pra}. "Te devolvo em seis meses, palavra de ${filh(c.k)}."`,
  choices: [
    { t: (G, c) => `Emprestar (${R$(c.v)})`, cond: (G, c) => cash(c.v), fx: (G, c) => { B.pay(c.v); kd(c.k).loan = { v: c.v, y: G.year }; B.bond(c.k, 6); return `Você fez o Pix e ${c.k.first} mandou um "te amo" com três corações. Agora é esperar. E lembrar. Todo mês.`; } },
    { t: 'Dar de presente, sem cobrar', cond: (G, c) => cash(c.v), fx: (G, c) => { B.pay(c.v); B.bond(c.k, 12); B.stat('karma', 2); return { t: `"Não precisa devolver." ${c.k.first} ficou em silêncio, depois te abraçou do jeito que abraçava quando tinha 6 anos.`, c: 'good' }; } },
    { t: (G, c) => `Emprestar metade (${R$(Math.round(c.v / 2))})`, cond: (G, c) => cash(Math.round(c.v / 2)), fx: (G, c) => { const v = Math.round(c.v / 2); B.pay(v); kd(c.k).loan = { v, y: G.year }; B.bond(c.k, 2); return `Metade agora, "e a outra metade com o seu esforço". ${c.k.first} agradeceu com um "valeu" que pesava uns 3 quilos.`; } },
    { t: 'Negar com carinho', fx: (G, c) => { B.bond(c.k, c.far ? -3 : -5); return { t: `"Agora não dá, ${filh(c.k)}." ${c.k.first} respondeu "tranquilo". Assim, com ponto-final.`, c: 'bad' }; } },
    { t: 'Contar que você ia pedir a mesma coisa', cond: (G, c) => !cash(Math.round(c.v / 2)), fx: (G, c) => { B.bond(c.k, 4); return `Você e ${c.k.first} ficaram se olhando. ${c.far ? 'Depois riram, um de cada lado da linha, até a ligação cair.' : 'Depois dividiram o café, que pelo menos já estava pago.'}`; } }
  ]
});

kev({
  id: 'sucesso', ka: 26, kb: 60, q: 0.035, here: true, min: 44, icon: '🌟', title: 'Orgulho da família',
  ok: k => { if (!realJob(k.job)) return false; const L = B.ladderOf(k.job); return (k.int || 50) >= 55 || !!kd(k).formou || !!(L && L[1] >= 1); },
  ctx: k => {
    const L = B.ladderOf(k.job);
    if (L && L[1] >= 0 && L[1] + 1 < L[0].ladder.length && B.chance(0.6)) return { kind: 'promo', next: gt(k, L[0].ladder[L[1] + 1][0]) };
    const f = kd(k).facul, m = kd(k).formou && f && !f.tech ? MAJ(f.m) : null;
    return { kind: B.pick(['tv', 'negocio', 'viral', 'premio']), area: m ? m.name : 'assuntos do trabalho', neg: B.pick(['uma padaria artesanal', 'uma oficina', 'um estúdio de tatuagem', 'uma loja online de plantas']), vid: B.pick(['explicando o próprio trabalho de um jeito engraçado', 'cozinhando a receita da família', 'dançando no meio de uma reunião online']), pr: B.pick([`funcionári${o(k)} do ano`, 'melhor projeto da empresa', 'destaque do setor']) };
  },
  text: (G, c) => {
    const k = c.k, pre = c.far ? 'Você soube por terceiros: ' : '';
    if (c.kind === 'promo') return `${pre}${k.first} foi promovid${o(k)} a ${c.next}! Mandou o print do e-mail no grupo da família com a legenda "nada demais". Era demais.`;
    if (c.kind === 'tv') return `${pre}${k.first} apareceu no Jornal Bobo Nacional falando sobre ${c.area}, com nome e tudo embaixo da imagem. Você gravou e assistiu onze vezes.`;
    if (c.kind === 'negocio') return `${pre}${k.first} abriu ${c.neg} nas horas vagas, e está bombando: fila na porta e matéria no jornal do bairro. O emprego antigo ${dele(k)} ainda não sabe.`;
    if (c.kind === 'viral') return `${pre}${k.first} viralizou com um vídeo ${c.vid}: dois milhões de visualizações. Na rua, já te chamam de "${B.g('o pai', 'a mãe')} d${o(k)} ${k.first}".`;
    return `${pre}${k.first} ganhou o prêmio de ${c.pr}. Teve troféu, discurso e foto oficial.`;
  },
  choices: (() => {
    const apply = (G, c) => { if (c.kind === 'promo' && c.next) c.k.job = c.next; };
    return [
      { t: 'Encher o grupo da família de prints', fx: (G, c) => { apply(G, c); B.stat('hap', 6); B.bond(c.k, 3); return { t: `Você mandou o print em 14 grupos, inclusive o da feira. ${c.k.first} recebeu parabéns até do moço do peixe.`, c: 'good' }; } },
      { t: () => `Ligar só pra dizer que está orgulhos${B.o()}`, fx: (G, c) => {
        apply(G, c); B.bond(c.k, c.far ? 12 : 8); B.stat('hap', 4);
        const gift = (c.k.bond ?? 50) > 75 && B.chance(0.3) ? P$(B.rand(2, 8) * 1000) : 0;
        if (gift) B.money(gift);
        return { t: `Você ligou, a voz falhou no "tô orgulhos${B.o()}" e ficou um silêncio do outro lado. Depois veio: "aprendi com você". Golpe baixo. Você chorou.${gift ? ` No dia seguinte, ${c.k.first} mandou um Pix de ${R$(gift)} "pra você se dar um presente".` : ''}`, c: 'good' };
      } },
      { t: 'Pedir um descontinho pra família', cond: W, fx: (G, c) => { apply(G, c); B.bond(c.k, -3); B.stat('hap', 2); return `Você já pediu um "descontinho de família" e um estágio pro primo. ${c.k.first} respondeu "vou ver". O primo já comprou o sapato.`; } },
      { t: 'Fingir costume: "Não fez mais que a obrigação"', fx: (G, c) => { apply(G, c); B.bond(c.k, -2); B.stat('hap', 3); return 'Você disse "não fez mais que a obrigação" com a cara mais séria do mundo. Depois imprimiu a notícia e colou na geladeira.'; } }
    ];
  })()
});

kev({
  id: 'crise', ka: 24, kb: 60, q: 0.035, here: true, min: 42, icon: '🌧️', dx: 'Uma fase difícil na família', title: 'Fase difícil',
  ctx: k => { const sp = spouseOf(k), op = ['esg']; if (k.married && sp) op.push('sep', 'sep'); if (realJob(k.job) && k.age < 62) op.push('dem', 'dem'); return { kind: B.pick(op), sp }; },
  text: (G, c) => {
    const k = c.k;
    if (c.far) return `Você soube pela tia que ${k.first} está passando por uma fase difícil: ${c.kind === 'sep' ? 'se separou' : c.kind === 'dem' ? 'perdeu o emprego' : 'um esgotamento daqueles'}. ${Ele(k)} não te contou nada.`;
    if (c.kind === 'sep') return `${k.first} e ${c.sp.first} se separaram. ${k.first} ligou com a voz embargada, perguntando se podia passar aí "só pra conversar".`;
    if (c.kind === 'dem') return `${k.first} perdeu o emprego de ${k.job}. Apareceu aí fingindo que estava tudo bem e comeu meio pote de sorvete em silêncio.`;
    return `${k.first} anda esgotad${o(k)}: dorme mal, trabalha demais e respondeu "tô bem" de um jeito que ninguém acredita.`;
  },
  choices: (() => {
    const hit = (G, c) => {
      if (c.done) return; c.done = true;
      if (c.kind === 'sep') divorceKid(c.k);
      else if (c.kind === 'dem') { c.k.job = 'Desempregad' + o(c.k); kd(c.k).dem = G.year; }
    };
    return [
      { t: 'Oferecer o quarto antigo por um tempo', cond: (G, c) => !c.far && !!c.k.rlMoved && (c.kind === 'sep' || !c.k.married), fx: (G, c) => { hit(G, c); back(c.k); B.bond(c.k, 8); return { t: `O quarto antigo virou porto seguro: café com bolo e nenhuma pergunta. Aos poucos, ${c.k.first} voltou a rir das suas piadas ruins.`, c: 'good' }; } },
      { t: () => `Pagar a terapia (${R$(P$(4000))})`, cond: (G, c) => !c.far && cash(P$(4000)), fx: (G, c) => { hit(G, c); B.pay(P$(4000)); B.bond(c.k, 7); c.k.hea = B.clamp((c.k.hea || 70) + 5); return { t: `Você pagou um ano de terapia. ${c.k.first} disse que a psicóloga é ótima e que você aparece "bastante" nas sessões. Melhor não perguntar.`, c: 'good' }; } },
      { t: 'Passar a noite conversando', cond: W, fx: (G, c) => { hit(G, c); B.bond(c.k, 6); B.stat('hap', -2); return `Vocês conversaram até as 3h da manhã, com café requentado e lembranças de quando ${c.k.first} era pequen${o(c.k)}. De manhã, ${ele(c.k)} tinha lavado as xícaras e deixado um bilhete em cima.`; } },
      { t: 'Dar um sermão motivacional', cond: W, fx: (G, c) => { hit(G, c); if (B.chance(0.4)) { B.bond(c.k, 3); return `Contra todas as expectativas, o sermão funcionou. ${c.k.first} saiu dizendo "você tem razão". Anote a data.`; } B.bond(c.k, -6); return { t: `Você citou três frases de para-choque de caminhão e um coach da internet. ${c.k.first} agradeceu e foi embora mais cedo.`, c: 'bad' }; } },
      { t: 'Ligar mesmo assim', cond: F, fx: (G, c) => { hit(G, c); B.bond(c.k, 12); return { t: `Você ligou. ${c.k.first} demorou pra atender, mas atendeu. No fim, disse: "obrigad${o(c.k)} por ligar". A chamada durou onze minutos, e você decorou os onze.`, c: 'good' }; } },
      { t: 'Mandar um áudio de oito minutos', cond: F, fx: (G, c) => { hit(G, c); B.bond(c.k, 4); return `Seu áudio de oito minutos teve conselho, receita de chá e uma história de quando você tinha a idade ${dele(c.k)}. ${c.k.first} ouviu tudo, em velocidade 2x. Respondeu com um coração.`; } },
      { t: (G, c) => `Esperar ${ele(c.k)} procurar`, cond: F, fx: (G, c) => { hit(G, c); B.bond(c.k, -3); B.stat('hap', -3); return { t: 'Você esperou. O telefone tocou uma vez, e era engano. Você conversou com o engano por uns minutos.', c: 'bad' }; } }
    ];
  })()
});

kev({
  id: 'visita', ka: 8, kb: 80, q: 0.3, prison: true, royalOk: true, min: 18, icon: '🫂', dx: 'A visita na prisão', title: 'Dia de visita',
  cond: () => preso(),
  ctx: k => ({ traz: B.pick(k.age < 14 ? ['um desenho seu com capa de super-herói', 'o boletim com nota 10 em ciências', 'um bolo de pote meio amassado'] : k.age < 18 ? ['um livro e um bolo de pote', 'a notícia de que passou de ano', 'fofocas da família inteira'] : ['notícias de casa e um pote da sua comida favorita (barrado na revista)', 'fotos de todo mundo, impressas', 'a promessa de voltar todo mês']) }),
  text: (G, c) => c.far ? `${c.k.first} nunca tinha vindo. Hoje veio. Ficou quinze minutos, falou pouco, olhou muito. Mas veio.` : `Dia de visita: ${c.k.first} veio te ver, trouxe ${c.traz} e passou o tempo inteiro segurando a sua mão por cima da mesa.`,
  choices: [
    { t: 'Prometer que vai mudar de vida', fx: (G, c) => { B.stat('karma', 3); B.bond(c.k, 6); B.stat('hap', 4); kd(c.k).cobra = 1; return { t: `Você prometeu, olhando nos olhos de ${c.k.first}. Na saída, ${ele(c.k)} disse: "vou cobrar". E anotou.`, c: 'good' }; } },
    { t: 'Contar histórias da cadeia (versão heroica)', fx: (G, c) => { B.bond(c.k, 3); B.stat('hap', 3); return `Na sua versão, você é respeitad${B.o()} na ala inteira e amig${B.o()} do cozinheiro. ${c.k.first} riu e fingiu acreditar. Na saída, mandou um abraço para o cozinheiro.`; } },
    { t: 'Pedir pra não voltar aqui', fx: (G, c) => { B.bond(c.k, -6); B.stat('hap', -4); return { t: `"Não quero que você me veja assim." ${c.k.first} chorou, mas respeitou. As cartas, pelo menos, continuam chegando.`, c: 'bad' }; } }
  ]
});

// ======================================================================
// NOTAS DE DIÁRIO (sem popup)
// ======================================================================
kev({
  id: 'auto_ligacao', ok: k => !!k.rlMoved || !!k.married || preso() || marte() || far(k), ka: 20, kb: 75, q: 0.05, prison: true, space: true, royalOk: true, min: 38, icon: '📞',
  fx: (G, c) => {
    const k = c.k;
    B.bond(k, c.far ? 1 : 2); B.stat('hap', 2);
    if (preso()) return `${k.first} escreveu uma carta curta: "Tô bem. Se cuida." Você guardou embaixo do colchão e relê toda noite.`;
    if (marte()) return `${k.first} mandou um áudio pra Marte que levou 20 minutos pra chegar: "Só queria ouvir sua voz." Você ouviu 40 vezes.`;
    if (c.far) return `${k.first} mandou "feliz aniversário" dois dias depois, sem emoji. Você leu umas dez vezes.`;
    return B.pick([`${k.first} liga todo domingo às 19h. Se atrasa cinco minutos, você já liga de volta pra saber se está viv${o(k)}.`, `Toda quarta tem chamada de vídeo com ${k.first}. Você liga só pra mostrar o bolo que fez.`, `${k.first} ligou "só pra saber se você tá bem" e ficou uma hora no telefone. Desligou sem dizer por que tinha ligado. Você ligou de volta.`]);
  }
});

kev({
  id: 'auto_conquista', ka: 22, kb: 60, q: 0.04, here: true, min: 40, icon: '🏅',
  ok: k => realJob(k.job),
  fx: (G, c) => {
    const k = c.k;
    B.bond(k, 1); B.stat('hap', 2);
    if (c.far) return `Pelo Bobogram, você descobriu que ${k.first} ${B.pick(['comprou o primeiro carro', 'correu uma meia maratona', 'adotou um gato', 'aprendeu a fazer pão caseiro'])}. Curtiu a foto. Ficou na dúvida se comentava.`;
    return B.pick([
      `${k.first} comprou o primeiro carro: um popular de ${G.year - B.rand(10, 16)} batizado de "Relâmpago". Você foi convidad${B.o()} pro passeio inaugural, até a padaria.`,
      `${k.first} correu a primeira meia maratona e mandou 30 fotos da medalha. Você mostrou pra todo mundo como se fosse sua.`,
      `${k.first} adotou um gato e agora manda mais fotos do gato do que de si mesm${o(k)}.`,
      `${k.first} aprendeu a fazer o seu feijão e diz que ficou melhor. Você provou. Ficou. Você nunca vai admitir.`
    ]);
  }
});

kev({
  id: 'auto_presente', ka: 18, kb: 60, q: 0.04, prison: true, space: true, royalOk: true, min: 36, icon: '🎁',
  fx: (G, c) => {
    const k = c.k, dia = B.g('Dia dos Pais', 'Dia das Mães');
    B.bond(k, 2); B.stat('hap', 3);
    if (preso()) return `No ${dia}, chegou ao presídio um cartão de ${k.first}, com um desenho de ${B.gpar(k, 'vocês dois', 'vocês duas')}. Você mostrou pra ala inteira.`;
    if (marte()) return `No ${dia}, ${k.first} mandou uma mensagem gravada pra Marte. Você ouviu de cabeça pra baixo, flutuando e sorrindo.`;
    if (c.far) return `No ${dia}, ${k.first} mandou uma figurinha genérica de "feliz dia". Genérica, mas mandou.`;
    return `No ${dia}, ${k.first} apareceu com ${B.pick([`uma caneca escrito "${B.g('Melhor pai', 'Melhor mãe')} do mundo (segundo pesquisa interna)"`, 'um almoço em restaurante, pago no Pix, com direito a sobremesa', 'uma cesta de café da manhã e um cartão escrito à mão', 'um porta-retrato com uma foto sua da adolescência que você queria esquecer'])}.`;
  }
});

// ======================================================================
// TELA DA PESSOA: um resumo discreto da vida do filho (e o caminho até genro/nora e netos)
// ======================================================================
const row = (p, s) => ({ av: p, t: B.name(p), s, go: true, fn: () => B.ui.push(() => B.sys.people.viewPerson(p.id)) });
B.addMenu('person', {
  id: 'kd_vida', order: 70, min: 14, space: true,
  cond: (G, p) => !!p && p.alive && ((p.rel === 'filho' && p.age >= 15) || (p.rel === 'genro' && !!p.kdOf)),
  item: (G, p) => {
    if (p.rel === 'genro') { const k = B.npc(p.kdOf); return k ? [{ h: 'Família' }, row(k, `${B.relName(k)} · ${k.alive ? B.anos(k.age) : '✝ ' + B.anos(k.deathAge ?? k.age)}`)] : null; }
    const d = p.kd || {}, f = d.facul, m = f && MAJ(f.m), lines = [];
    if (m && d.formou) lines.push(`${f.tech ? 'Concluiu o curso' : 'Formad' + o(p) + ' em'} ${m.name}`);
    else if (m && G.year >= f.y0) lines.push(`Cursando ${m.name}${f.tech ? '' : f.pay === 'pub' ? ' (pública)' : f.pay === 'priv' ? ` (particular, ${R$(P$(m.cost))}/ano por sua conta)` : ' (financiamento estudantil)'} · termina em ${f.y1}`);
    else if (m) lines.push(`Começa ${m.name} em ${f.y0}`);
    else if (d.path === 'retry') lines.push(`Estudando pro ${exame()} de novo`);
    if (d.inter) lines.push(`Fez intercâmbio: ${d.inter}`);
    if (d.voltaAte && !p.rlMoved) lines.push('Morando com você (por enquanto)');
    else if (p.rlMoved && !p.married && p.age >= 18) lines.push('Mora no próprio canto');
    else if (!p.rlMoved && p.age >= 18) lines.push('Mora com você');
    if (d.loan) lines.push(`Te deve ${R$(d.loan.v)}`);
    const sp = spouseOf(p), nets = netosOf(p);
    if (!lines.length && !sp && !nets.length) return null;
    const out = [{ h: 'Vida de ' + p.first }];
    if (lines.length) out.push({ note: B.esc(lines.join(' · ')) });
    if (sp) out.push(row(sp, `${B.relName(sp)} · ${B.anos(sp.age)}${sp.job ? ' · ' + sp.job : ''}`));
    for (const n of nets) out.push(row(n, `${B.relName(n)} · ${B.anos(n.age)}`));
    return out;
  }
});

// para testes e outros pacotes (o kids2 é a fonte da verdade sobre a vida do filho: os eventos antigos consultam aqui)
KD.info = k => (k && k.kd) || null;
KD.spouseOf = spouseOf;
KD.netosOf = netosOf;
// filho que pode ter filhos: casado ou em união estável, entre 20 e 45 anos
KD.parentOk = k => !!k && k.alive !== false && k.age >= 20 && k.age <= 45 && (!!k.married || !!spouseOf(k));
// neto criado por outro sistema: registra pai/mãe (o filho) e o outro genitor (genro/nora atual)
KD.tagNeto = (n, k) => { if (!n || !k) return n; n.parentId = k.id; const sp = spouseOf(k); if (sp) n.otherParent = sp.id; return n; };
KD.studying = k => !!k && studying(k);
KD.graduated = k => !!(k && k.kd && k.kd.formou);
KD.did = did;
KD.mark = (k, id) => { if (k) kd(k).m[id] = B.G.year; };
// empréstimo a filho: um só por vez, controlado aqui (devolução ou perdão em até 4 anos)
KD.owes = k => !!(k && k.kd && k.kd.loan);
KD.jobFor = k => jobFor(k);
KD.lend = (k, v) => { if (k && v > 0) kd(k).loan = { v, y: B.G.year }; };
})();
