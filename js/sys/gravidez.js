/* BoboLife — gravidez, parto e o primeiro ano do bebê, do ponto de vista dos pais (prefixo gv_, estado G.gv).
   Aprofunda o caminho que já existe no people.js, sem criar outro sistema de filhos:
   - wrapper em B.sys.people.baby: o nascimento biológico (noite romântica, "Tentar ter um filho", herdeiro real)
     vira uma GESTAÇÃO descoberta no ano da ação; o parto acontece no "+1 ano" seguinte e chama o próprio baby()
     (a cadeia inteira de wrappers roda no parto). Duas mulheres: inseminação, e uma das duas gesta. Dois homens:
     barriga solidária de uma parente (ou amiga, com autorização do conselho de medicina).
   - wrapper em B.sys.people.adopt: a adoção entra na fila, com perfil escolhido (1 ou 2 anos de espera).
   - tela "Bebê a caminho" (Pessoas, Família e tela do par): ultrassom, chá revelação, enxoval, nome e desejos.
   - parto: no máximo 1 popup (B.softPop) por gravidez: normal ou cesárea, SUS ou plano (G.flags.plan e G.sd do
     saude2, com carência), acompanhante, primeira foto, susto e atraso raros, complicação raríssima e com final feliz.
   - licença pelo regime do emprego.js (CLT, PJ, servidor, militar, autônomo, estágio, exterior) e a volta ao trabalho.
   - primeiro ano (diário): rotina dos pais (sono, vacina, pediatra, simpatia da sogra) e o primeiro aniversário.
   Estado: G.gv = { v, p: gestação, ad: fila da adoção, b: [{ id, y, t, a0, tw }] bebês acompanhados no 1º ano }.
   Carregar DEPOIS de people.js, saude2.js, emprego.js, royal.js e space.js (e depois do vidaados.js se ele também
   embrulhar baby(): assim o wrapper dele roda só no parto, quando o filho existe de verdade). */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const PE = B.sys.people;
if (!PE || typeof PE.baby !== 'function') return;
const GV = B.sys.gravidez = {};

// ======================================================================
// UTILIDADES
// ======================================================================
const UI = () => B.ui;
const P$ = x => B.price(x);
const R$ = v => B.fmt(v);
const g = (m, f) => B.g(m, f);
const o = () => B.o();
const gp = (p, m, f) => B.gp(p, m, f);
const oP = p => gp(p, 'o', 'a');
const ele = p => gp(p, 'ele', 'ela');
const dele = p => gp(p, 'dele', 'dela');
const F = p => (p ? B.first(p) : '');
const cap = s => B.cap(String(s || ''));
const fresh = (k, arr) => { const L = arr.filter(Boolean); return L.length ? B.freshPick('gv_' + k, L) : ''; };
const br = (G = B.G) => !G || G.country === 'BR';
const royal = () => !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active());
const away = () => !!(B.away && B.away());
const preso = (G = B.G) => !!(G && G.prison);
const act = fn => () => UI().act(fn);
const pais = (G = B.G) => ((B.COUNTRIES || {})[G.country] || { name: 'outro país' }).name;
const EM_PAIS = { PT: 'em Portugal', US: 'nos Estados Unidos', AR: 'na Argentina', JP: 'no Japão', IT: 'na Itália', FR: 'na França', DE: 'na Alemanha', ES: 'na Espanha', MX: 'no México', GB: 'no Reino Unido', CA: 'no Canadá', AO: 'em Angola', KR: 'na Coreia do Sul', AU: 'na Austrália' };
const emPais = (G = B.G) => EM_PAIS[G.country] || `em ${pais(G)}`;
// quem nasceu e mora no mesmo país não tira a licença "de lá"
const nativo = G => { try { return B.sys.travel.born(G) === G.country; } catch (e) { return false; } };
const licNat = bb => fresh('natL', ['Você tirou a licença, contou os dias no calendário da cozinha e perdeu a conta na segunda semana.', 'A licença veio por carta, com carimbo. Você leu às quatro da manhã, com ' + bb + ' no colo.', 'Na licença, a vizinha apareceu com uma sopa e um conselho. A sopa estava boa.']);
// "de" + artigo: do bebê, dos gêmeos, das gêmeas, da criança
const de = s => String(s).replace(/^o /, 'do ').replace(/^a /, 'da ').replace(/^os /, 'dos ').replace(/^as /, 'das ');
const lingua = (G = B.G) => (B.lang ? B.lang(G.country) : 'pt');
const kg = n => `${(n / 10).toFixed(1).replace('.', ',')} kg`;
const npc = id => (id ? B.npc(id) || null : null);
const PAR_REL = ['namorado', 'noivo', 'conjuge', 'amante'];
// escreve no diário depois do resultado do popup (a ordem do diário fica certa)
const later = (G, t, c) => { if (!t) return; Promise.resolve().then(() => { if (B.G === G && !G.dead) B.log(t, c || '', { com: /[Nn]asceu (um menino|uma menina)|[Nn]asceram/ }); }); };

// ======================================================================
// ESTADO — G.gv (criado sob demanda; saves antigos não têm)
//   p  = { y: ano da descoberta, g: 'eu'|'par'|'bs' (quem gesta), gid: id de quem gesta, gn/gd: nome e descrição
//          de quem gesta na barriga solidária, ga: amiga (não parente), oid: o outro pai/mãe, pl: planejada,
//          pr: 'ins'|'bs'|0, sx: ['m'|'f', ...] (2 = gêmeos), k: 0 nada · 1 envelope lacrado · 2 sabe · 3 surpresa,
//          tk: o ultrassom já mostrou quantos são, nm: [nomes] · nmM/nmF: nome se for menino/menina,
//          en: enxoval, cr: chá revelação, ds: desejo, sg: palpite da sogra, q: ano em que o popup do parto saiu }
//   ad = { y, d: ano previsto, pf: 'bebe'|'cri'|'irm', pid: par na época, qt: quarto pronto }
//   b  = [{ id, y: ano da chegada, t: 'n'|'a', a0: idade na chegada, tw: gêmeos }]
//   ey = ano do último evento de gestação (um por ano)
// ======================================================================
const st = (G = B.G) => {
  if (!G) return null;
  let s = G.gv;
  if (!s || typeof s !== 'object') s = G.gv = { v: 1 };
  if (!Array.isArray(s.b)) s.b = [];
  if (s.p && (typeof s.p !== 'object' || !Array.isArray(s.p.sx) || !s.p.sx.length)) s.p = null;
  if (s.ad && typeof s.ad !== 'object') s.ad = null;
  return s;
};
const preg = (G = B.G) => (G && G.gv && G.gv.p && typeof G.gv.p === 'object' ? G.gv.p : null);
GV.st = st;
GV.preg = preg;

// ======================================================================
// QUEM É QUEM
// ======================================================================
const par = p => { const x = npc(p.oid); return x && x.alive && PAR_REL.includes(x.rel) ? x : null; };
const gestante = p => (p.g === 'eu' ? null : npc(p.gid));
const gesN = p => { const x = gestante(p); return x ? F(x) : p.gn || 'ela'; };
const sexo = () => (B.chance(0.5) ? 'm' : 'f');
const umBebe = sx => (sx.length > 1 ? (sx[0] === sx[1] ? (sx[0] === 'f' ? 'duas meninas' : 'dois meninos') : 'um menino e uma menina') : sx[0] === 'f' ? 'uma menina' : 'um menino');
const oBebe = sx => (sx.length > 1 ? (sx.every(x => x === 'f') ? 'as gêmeas' : 'os gêmeos') : 'o bebê');
const eh = sx => (sx.length > 1 ? `são ${umBebe(sx)}!` : `é ${sx[0] === 'f' ? 'menina' : 'menino'}!`);
const cor = sx => (sx.length > 1 ? (sx[0] === sx[1] ? (sx[0] === 'f' ? 'rosa, em dobro' : 'azul, em dobro') : 'azul e rosa') : sx[0] === 'f' ? 'rosa' : 'azul');
const nomes = ks => ks.map(F).join(' e ');
// "vocês dois/duas" quando há par; senão "você" (pl escolhe o verbo: plural com par, singular sem)
const voces = x => (x ? `vocês ${B.gpar(x, 'dois', 'duas')}` : 'você');
const pl = (x, plural, sing) => (x ? plural : sing);
// "papais", "mamães" ou "mamãe e papai", conforme o casal
const paisW = x => { const me = B.me(); if (!x) return B.g('papai', 'mamãe'); if (me.g === x.g) return me.g === 'f' ? 'mamães' : 'papais'; return 'mamãe e papai'; };
// a mais velha da família que dá palpite (sogra do par, sua mãe, sua avó)
const palpiteira = p => {
  const s = B.npcs('sogro').filter(x => x.g === 'f');
  const sg = s.find(x => x.rlInlawOf === p.oid) || s[0];
  if (sg) return { p: sg, n: 'sua sogra', N: 'Sua sogra' };
  const m = B.npcs('mae').find(x => !x.away);
  if (m) return { p: m, n: 'sua mãe', N: 'Sua mãe' };
  const a = B.npcs('avo').find(x => x.g === 'f' && x.age < 100);
  if (a) return { p: a, n: 'sua avó', N: 'Sua avó' };
  return null;
};
// quem acompanha a gestante (você) na maternidade, se o par não está
const acompanhante = p => {
  const x = par(p); if (x && x.rel !== 'amante') return { p: x, par: true };
  const m = B.npcs('mae').find(y => !y.away && y.age < 90); if (m) return { p: m, n: 'Sua mãe' };
  const i = B.npcs('irmao').find(y => y.age >= 16); if (i) return { p: i, n: `${gp(i, 'Seu irmão', 'Sua irmã')} ${F(i)}` };
  const a = B.friends().sort((u, v) => v.bond - u.bond)[0]; if (a && a.age >= 16) return { p: a, n: `${gp(a, 'Seu amigo', 'Sua amiga')} ${F(a)}` };
  return null;
};
// barriga solidária: parente de até 4º grau (regra do conselho de medicina) ou amiga com autorização
const barrigaSolidaria = other => {
  const H = B.sys.home, ca = x => x.g === 'f' && x.age >= 21 && x.age <= 42 && (!H || !H.perto || H.perto(B.G, x)); // quem mora em outro país não faz o pré-natal aqui
  const pr = B.npcs(['irmao', 'primo']).filter(ca);
  if (pr.length) { const x = B.pick(pr); return { id: x.id, nm: F(x), d: `${x.rel === 'irmao' ? 'sua irmã' : 'sua prima'} ${F(x)}` }; }
  const am = B.friends().filter(x => ca(x) && x.bond >= 55);
  if (am.length) { const x = B.pick(am); return { id: x.id, nm: F(x), d: `sua amiga ${F(x)}`, ami: 1 }; }
  const s = st(), nm = (s.bsc && s.bsc.o === other.id && s.bsc.nm) || B.freshName('f', B.G.country);
  s.bsc = { o: other.id, nm };
  return { id: 0, nm, d: `${nm} (prima de ${F(other)})` };
};

// ======================================================================
// PRÉ-NATAL E MATERNIDADE: SUS, plano (com carência de 300 dias para o parto), plano dos pais, exterior, Casa Real
// ======================================================================
const viaDe = (G, p) => {
  if (royal()) return 'real';
  if (p.g === 'eu' && preso(G)) return 'pris';
  const part = B.rico(G); // patrimônio de sobra: clínica particular, em qualquer país
  if (!br(G)) return G.flags.plan && p.g !== 'bs' ? 'seg' : part ? 'part' : 'pub';
  if (p.g === 'bs') return part ? 'part' : 'sus';
  const s = G.sd || {};
  if (G.flags.plan) return s.pY != null && s.pY < p.y ? 'plano' : part ? 'part' : 'car';
  if (p.g === 'eu' && s.pp && G.me.age < 24) return 'pais';
  return part ? 'part' : 'sus';
};
const planoN = G => (br(G) ? 'plano de saúde' : 'seguro saúde');
const VIA_LBL = {
  sus: ['SUS: posto de saúde do bairro', 'Consultas, exames e a caderneta da gestante · grátis'],
  plano: ['Plano Bobo Saúde', 'Obstetra, exames e o parto cobertos'],
  car: ['Plano Bobo Saúde (na carência)', 'Consultas pelo plano; o parto tem carência de 300 dias e fica para a maternidade pública'],
  pais: ['Plano de saúde dos seus pais', 'Você ainda é dependente, e o plano cobre obstetrícia'],
  pub: ['Rede pública local', 'Consultas e parto no hospital público da cidade'],
  seg: ['Seguro saúde', 'Consultas e parto pelo seguro'],
  part: ['Clínica particular', 'Consultas, exames e o parto com o mesmo obstetra'],
  real: ['Médico da Casa Real', 'Ultrassom com tapete vermelho'],
  pris: ['Enfermaria do presídio', 'Consultas com escolta']
};
const destino = (G, v) => ({
  sus: 'a maternidade pública do bairro', car: 'a maternidade pública (o plano ainda estava na carência)', pais: 'a maternidade do plano',
  plano: 'a maternidade do plano', seg: 'o hospital do seguro', pub: `o hospital público de ${G.city || 'sua cidade'}`, part: 'a maternidade particular', real: 'a ala real da maternidade', pris: 'o hospital, com escolta'
}[v] || 'a maternidade');
const temPlano = v => ['plano', 'pais', 'seg', 'part', 'real'].includes(v);

// ======================================================================
// 1. A NOTÍCIA — wrapper em baby(): o nascimento biológico vira gestação
// ======================================================================
const reacaoPar = (x, p) => {
  if (x.rel === 'amante') return `${F(x)} respondeu à foto do teste com um "precisamos conversar", que é o jeito mais assustador de dizer qualquer coisa.`;
  if (x.bond < 40) return `${F(x)} ficou pálid${oP(x)} e perguntou se o teste podia estar errado. Não podia. No dia seguinte, ${ele(x)} apareceu com um ursinho de pelúcia: é um começo.`;
  if (x.bond < 70) return `${F(x)} ficou mud${oP(x)} por dez segundos, sentou no sofá, levantou e te deu o abraço mais apertado do ano.`;
  return fresh('rpar', [
    `${F(x)} chorou, riu, chorou de novo e foi pesquisar carrinho de bebê às duas da manhã.`,
    `${F(x)} ligou pra mãe ${dele(x)} antes de você terminar a frase.`,
    `${F(x)} te abraçou tão forte que os óculos de alguém foram parar no chão.`,
    p.pl && !B.G.npcs.some(k => k.rel === 'filho' && k.age <= 1) && `Depois de tantos meses tentando, ${F(x)} só conseguiu dizer "é sério?" umas quinze vezes.`
  ]);
};
const reacaoEu = () => fresh('reu', [
  `Você ficou ${g('mudo', 'muda')}, sentou no chão do banheiro e depois não parou mais de sorrir.`,
  'Você chorou mais que em final de novela.',
  'Você abriu o aplicativo do banco, fechou, abriu de novo e decidiu que era melhor chorar de felicidade primeiro.',
  'Você contou os meses nos dedos e errou a conta três vezes.'
]);
const familia = p => {
  const L = [];
  const mae = B.npcs('mae').find(x => !x.away), pai = B.npcs('pai').find(x => !x.away);
  const sgs = B.npcs('sogro');
  const sogra = sgs.find(x => x.g === 'f'), sogro = sgs.find(x => x.g === 'm');
  const avo = B.npcs('avo').find(x => x.age < 100);
  const irm = B.npcs('irmao').find(x => x.age >= 10 && x.id !== p.gid);
  if (mae) L.push('Sua mãe gritou tão alto no telefone que o vizinho deu parabéns pela janela.');
  if (pai) L.push('Seu pai fingiu calma por quarenta segundos e depois saiu contando pra rua inteira.');
  if (sogra) L.push('Sua sogra já começou a tricotar sapatinho, em três cores, por via das dúvidas.');
  if (sogro) L.push('Seu sogro comprou no mesmo dia uma camisa de time tamanho recém-nascido.');
  if (avo) L.push(`${gp(avo, 'Seu avô', 'Sua avó')} acendeu uma vela pra cada santo que conhece, e conhece muitos.`);
  if (irm) L.push(`${gp(irm, 'Seu irmão', 'Sua irmã')} ${F(irm)} já se autoproclamou ${gp(irm, '"tio favorito"', '"tia favorita"')}.`);
  if (!L.length) return B.friends().length ? 'No grupo dos amigos, a notícia rendeu 47 figurinhas de cegonha em dois minutos.' : '';
  return fresh('fam', L);
};
const textoNoticia = (G, p, x) => {
  const t = [];
  const trab = !!G.job && !G.job.custom;
  if (preso(G)) t.push(p.g === 'eu' ? 'O exame da enfermaria do presídio não deixou dúvida: você está grávida!' : `Chegou uma carta, com a letra tremida de emoção: ${p.g === 'bs' ? `${p.gd} está grávida do bebê de vocês` : `${F(x)} está grávida`}!`);
  else if (p.g === 'eu' && p.pr === 'ins') t.push(fresh('n_ins_eu', [
    `A inseminação deu certo: você está grávida! ${F(x)} viu o resultado do exame antes de você e já estava chorando quando você chegou na sala.`,
    'Duas semanas de espera depois da inseminação, um exame de sangue e um "positivo" que vocês duas leram umas dez vezes: você está grávida!'
  ]));
  else if (p.g === 'eu' && p.pl) t.push(fresh('n_pl_eu', [
    'Depois de meses de tabelinha, aplicativo de ovulação e ansiedade, o teste de farmácia deu positivo. Você está grávida!',
    'Você nem queria olhar: deixou o teste de farmácia virado na pia e contou até cem. Dois risquinhos. Deu certo: você está grávida!',
    'Você fez o exame de sangue "só pra garantir" e abriu o resultado no aplicativo do laboratório, na fila do mercado. Positivo. Deu certo: você está grávida!'
  ]));
  else if (p.g === 'eu') t.push(fresh('n_eu', [
    'Sua menstruação atrasou uma semana. Você comprou um teste de farmácia "só pra descartar". Dois risquinhos. Comprou mais dois, de marcas diferentes: positivo, positivo e positivo.',
    'Enjoo no café da manhã, sono às três da tarde e choro num comercial de margarina. O teste de farmácia confirmou: você está grávida!',
    trab && 'Você fez o teste de farmácia no banheiro do trabalho, na hora do almoço. Dois risquinhos. Voltou pra mesa e respondeu três e-mails sem ler nenhum.',
    'O cheiro do café, que você sempre amou, de repente ficou insuportável. Desconfiada, fez um teste de farmácia: positivo. Você está grávida!'
  ]));
  else if (p.g === 'par' && p.pr === 'ins') t.push(`A inseminação deu certo: ${F(x)} está grávida! Vocês duas choraram abraçadas no corredor da clínica, e a recepcionista chorou junto.`);
  else if (p.g === 'par' && p.pl) t.push(fresh('n_pl_par', [
    `Depois de meses tentando, ${F(x)} te mandou uma foto às seis da manhã: um teste de farmácia com dois risquinhos. Você acordou de vez. ${F(x)} está grávida!`,
    `${F(x)} deixou o teste de farmácia em cima do seu prato, no jantar, embaixo de um guardanapo dobrado. Dois risquinhos. Deu certo: ${F(x)} está grávida!`,
    `Depois de tanta tabelinha, ${F(x)} saiu do banheiro em silêncio, sentou do seu lado e só virou o teste pra você. Positivo. ${F(x)} está grávida!`
  ]));
  else if (p.g === 'par' && x.rel === 'amante') t.push(`${F(x)} mandou uma mensagem às duas da manhã: a foto de um teste de farmácia positivo e um "e agora?". ${F(x)} está grávida, e o bebê é seu.`);
  else if (p.g === 'par') t.push(fresh('n_par', [
    `${F(x)} te entregou uma caixinha. Dentro: um par de sapatinhos de crochê e um teste de farmácia positivo. Você levou uns cinco segundos pra entender. ${F(x)} está grávida!`,
    `${F(x)} saiu do banheiro com o teste de farmácia na mão e uma cara que você nunca tinha visto. Positivo. Vocês vão ter um bebê!`,
    `${F(x)} andava enjoada até com o cheiro do seu perfume. O teste de farmácia explicou tudo: ela está grávida!`
  ]));
  else t.push(`Deu certo! ${cap(p.gd)} topou ser a barriga solidária e está grávida do bebê de vocês${p.ga ? ' (a papelada da autorização do conselho de medicina deu mais trabalho que uma mudança)' : ''}. Ela mandou a foto do exame com a legenda "parabéns, ${paisW(x)}".`);
  if (preso(G)) t.push(p.g === 'eu' && x ? `Na visita seguinte, ${F(x)} ficou mud${oP(x)} por dez segundos e depois sorriu do outro lado do vidro.` : 'Você leu a carta umas vinte vezes e colou na parede da cela, do lado do calendário.');
  else if (p.g === 'par' && x) t.push(x.rel === 'amante' ? 'Você leu a mensagem umas vinte vezes e depois apagou a conversa, por precaução.' : reacaoEu());
  else if (p.g === 'eu' && x) t.push(reacaoPar(x, p));
  if (x && x.rel === 'amante') t.push(`Por enquanto, a notícia fica entre ${voces(x)}.`);
  else { const f = familia(p); if (f) t.push(f); }
  if (royal()) t.push('O teste chegou ao Conselho Real numa bandeja de prata, quatro minutos depois.');
  t.push(`Previsão: o bebê chega no ano que vem (acompanhe em Pessoas → Bebê a caminho).`);
  return t.join(' ');
};
// quem gesta: a mulher do casal (até 49 anos); duas mulheres, uma das duas; senão, barriga solidária
const quemGesta = (me, x, proc) => {
  if (me.g !== x.g) {
    if (proc) return 'bs';
    const f = me.g === 'f' ? me : x;
    return f.age > 49 ? null : me.g === 'f' ? 'eu' : 'par';
  }
  if (me.g === 'f') {
    const eu = me.age <= 49, ela = x.age <= 49;
    if (eu && ela) return B.chance(me.age <= x.age ? 0.55 : 0.45) ? 'eu' : 'par';
    return eu ? 'eu' : ela ? 'par' : 'bs';
  }
  return 'bs';
};
const descobrir = (G, x, planned, proc) => {
  const me = G.me, s = st(G);
  const quem = quemGesta(me, x, proc);
  if (!quem) return { t: fresh('naofoi', ['Vocês tentaram, mas não foi dessa vez.', 'O teste deu negativo. Vocês pediram uma pizza e falaram de outra coisa.', 'Ainda não. A médica recomendou calma, e vocês fingiram que tinham.', 'Não foi este ano. A caixa de roupinhas voltou para o alto do armário.', 'Vocês tentaram, contaram os dias e esperaram. Não veio. No domingo, compraram uma planta.', 'Mais um teste, mais um risco só. Vocês nem leram as instruções, que já sabiam de cor.']), icon: '🍼' };
  const sx = [sexo()];
  if (B.chance(proc ? 0.08 : 0.02)) sx.push(B.chance(0.35) ? sx[0] : sexo());
  const p = { y: G.year, g: quem, oid: x.id, pl: planned ? 1 : 0, pr: proc ? (quem === 'bs' ? 'bs' : 'ins') : 0, sx, k: 0, tk: 0, nm: [], en: 0, cr: 0, ds: 0 };
  if (quem === 'par') p.gid = x.id;
  if (quem === 'bs') { const c = barrigaSolidaria(x); p.gid = c.id; p.gn = c.nm; p.gd = c.d; if (c.ami) p.ga = 1; p.pr = 'bs'; }
  const t = textoNoticia(G, p, x);
  s.p = p;
  if (quem !== 'eu') { const ge = gestante(p); if (ge) B.bond(ge, 4); }
  return { t, icon: quem === 'bs' ? '🤝' : '🧪', c: 'good big', keep: true };
};

// ---------- bebês nascidos aqui: o baby() original cria o filho (com o sexo e o nome decididos na gestação) ----------
let NOW = 0, ADOPT = null;
const ASKQ = [];
// o people.js pergunta o nome logo depois do nascimento: pula a pergunta se o nome já foi escolhido na gravidez
// (ou se a criança adotada já chegou com nome) e ajusta o texto para gêmeos
const ensureAsk = () => {
  const U = B.ui; if (!U || typeof U.ask !== 'function' || U.ask._gv) return;
  const a0 = U.ask;
  const w = function (title, text, value) {
    try {
      if (title === 'Nome do bebê' && ASKQ.length) {
        const now = Date.now();
        for (let i = ASKQ.length - 1; i >= 0; i--) if (now - ASKQ[i].at > 300000) ASKQ.splice(i, 1);
        const i = ASKQ.findIndex(e => e.v === value);
        if (i >= 0) {
          const e = ASKQ.splice(i, 1)[0];
          if (e.skip) return Promise.resolve(null);
          if (e.text) { const a = [].slice.call(arguments); a[1] = e.text; return a0.apply(this, a); }
        }
      }
    } catch (er) { console.error('gv ask', er); }
    return a0.apply(this, arguments);
  };
  w._gv = true; U.ask = w;
};
ensureAsk();
const criar = (G, other, sx, first, adopted, age, ask) => {
  ensureAsk();
  ASKQ.push({ v: first, skip: !!(ask && ask.skip), text: ask && ask.text, at: Date.now() });
  const n0 = B.newNpc, ids = new Set(G.npcs.map(x => x.id));
  let f = { g: sx, first, age };
  B.newNpc = function (op) {
    if (f && op && op.rel === 'filho') { const z = f; f = null; return n0.call(this, Object.assign({}, op, { g: z.g, first: z.first }, z.age != null ? { age: z.age } : {})); }
    return n0.apply(this, arguments);
  };
  NOW++;
  try { B.sys.people.baby(other || null, true, !!adopted, false); }
  finally { NOW--; B.newNpc = n0; }
  return G.npcs.find(x => !ids.has(x.id) && x.rel === 'filho') || null;
};

const baby0 = PE.baby;
PE.baby = function (other, planned, adopted, proc) {
  const G = B.G;
  if (NOW || !G || G.dead || !G.me) return baby0.apply(this, arguments);
  try {
    if (adopted) return ADOPT ? enfileirar(G, other, ADOPT) : baby0.apply(this, arguments);
    if (!other || !other.alive || G.me.age < 18 || other.age < 18) return baby0.apply(this, arguments);
    if (preg(G)) {
      if (!planned) return { t: `Você e ${F(other)} tiveram uma noite romântica. 🌙`, icon: '🌙', c: 'good' };
      return { t: 'Já tem um bebê a caminho! Uma coisa de cada vez.', icon: '🤰' };
    }
    if (away()) return baby0.apply(this, arguments);
    if (G.me.g === other.g && !proc) return baby0.apply(this, arguments);
    return descobrir(G, other, planned, proc);
  } catch (e) { console.error('gv baby', e); return baby0.apply(this, arguments); }
};

// ======================================================================
// 2. CONTORNOS: tentar de novo grávida, a tela Família, missão a Marte, o herdeiro real
// ======================================================================
if (typeof PE.tryBaby === 'function') {
  const t0 = PE.tryBaby;
  PE.tryBaby = function () {
    if (preg()) return { t: 'Já tem um bebê a caminho! Uma coisa de cada vez.', icon: '🤰' };
    return t0.apply(this, arguments);
  };
}
if (typeof PE.viewFamilyPlan === 'function') {
  const v0 = PE.viewFamilyPlan;
  PE.viewFamilyPlan = function () {
    const v = v0.apply(this, arguments);
    try {
      const G = B.G, s = G && G.gv, p = s && s.p;
      if (v && Array.isArray(v.items) && s) {
        if (p) {
          const i = v.items.findIndex(it => it && it.t === 'Tentar ter um filho');
          if (i >= 0) v.items[i] = { icon: '🍼', t: 'Tentar ter um filho', s: 'Já tem um bebê a caminho', dis: true };
          v.items.splice(1, 0, itemGrav(G, p));
        }
        if (s.ad) {
          const i = v.items.findIndex(it => it && it.t === 'Adotar uma criança');
          if (i >= 0) v.items[i] = itemAdoc(G, s.ad);
        }
      }
    } catch (e) { console.error('gv familia', e); }
    return v;
  };
}
const AS = B.sys.space;
if (AS && typeof AS.mars === 'function') {
  const m0 = AS.mars;
  AS.mars = function () {
    const p = preg();
    if (p && p.g === 'eu') return { t: 'O PEB não manda gestante para Marte: são três anos de viagem e nenhuma maternidade no caminho. A missão fica para depois do parto.', icon: '🤰' };
    return m0.apply(this, arguments);
  };
}
const ryH = (B.EVENTS || []).find(e => e.id === 'ry_herdeiro');
if (ryH && typeof ryH.setup === 'function') { const s0 = ryH.setup; ryH.setup = function (G) { return preg(G) ? null : s0.apply(this, arguments); }; }

// ======================================================================
// 3. A TELA "BEBÊ A CAMINHO"
// ======================================================================
const titulo = p => (p.g === 'bs' ? 'Barriga solidária' : p.g === 'eu' ? 'Gravidez' : `A gravidez de ${gesN(p)}`);
const sexoTxt = p => (p.k === 2 ? cap(eh(p.sx)) : p.k === 1 ? 'Resultado num envelope lacrado' : p.k === 3 ? 'Vai ser surpresa' : 'Sexo ainda em segredo');
const statusTxt = (G, p) => {
  const quem = p.g === 'eu' ? 'Você está grávida' : p.g === 'par' ? `${gesN(p)} está grávida` : `${cap(p.gd)} gesta ${par(p) ? 'o bebê de vocês' : 'o seu bebê'}`;
  const tw = p.tk && p.sx.length > 1 ? (p.sx.every(z => z === 'f') ? ' São gêmeas!' : ' São gêmeos!') : '';
  return `${p.g === 'bs' ? '🤝' : '🤰'} ${B.esc(quem)}.${tw} O parto é no próximo ano (${p.y + 1}). ${B.esc(sexoTxt(p))}${/[!.]$/.test(sexoTxt(p)) ? '' : '.'}`;
};
const itemGrav = (G, p) => ({ icon: p.g === 'bs' ? '🤝' : '🤰', t: 'Bebê a caminho', s: `Nasce em ${p.y + 1} · ${sexoTxt(p).toLowerCase()}`, hot: true, go: true, fn: () => UI().push(viewGrav) });
const nomesTxt = p => {
  if (p.k === 2 && p.nm.length) return 'Nome: ' + p.nm.filter(Boolean).join(' e ');
  const L = [p.nmM && `menino: ${p.nmM}`, p.nmF && `menina: ${p.nmF}`].filter(Boolean);
  return L.length ? 'Se for ' + L.join(' · se for ') : '';
};
const ENX = [
  { n: 'Herdado da família e dos amigos', c: 0 },
  { n: 'O básico, com pesquisa de preço', c: 2500 },
  { n: 'Completo, com quarto decorado', c: 7000 },
  { n: G => (br(G) ? 'Comprado em Miami, com mala extra' : 'Das lojas mais caras da cidade'), c: 20000 }
];
const enxN = (G, e) => (typeof e.n === 'function' ? e.n(G) : e.n);
const desejoT = p => (p.g === 'eu' ? 'Matar um desejo' : p.g === 'par' ? `Atender um desejo de ${gesN(p)}` : `Levar um mimo pra ${gesN(p)}`);
const viewGrav = () => {
  const G = B.G, p = preg(G);
  if (!p) return { title: 'Bebê a caminho', items: [{ empty: 'Nenhum bebê a caminho agora.' }] };
  const v = viaDe(G, p), L = VIA_LBL[v] || VIA_LBL.sus;
  const items = [{ note: statusTxt(G, p) }, { h: 'Pré-natal' }];
  const x = par(p);
  items.push({ icon: '🩺', t: L[0], s: p.g === 'eu' ? L[1] : p.g === 'par' ? `${L[1]} · você vai junto` : `O pré-natal de ${gesN(p)}, com ${x ? voces(x) : 'você'} em todas as consultas` });
  items.push({ h: 'Preparativos' });
  if (!p.k) items.push({ icon: '🩻', t: 'Ultrassom morfológico', s: 'Ver o bebê e descobrir o sexo (ou não)', fn: act(GV.ultrassom) });
  else items.push({ icon: '🩻', t: 'Ultrassom feito', s: sexoTxt(p) + (p.sx.length > 1 ? (p.sx.every(z => z === 'f') ? ' · são gêmeas' : ' · são gêmeos') : '') });
  if (p.k === 1 && !p.cr) items.push({ icon: '🎈', t: 'Chá revelação', s: 'Abrir o envelope na frente da família', fn: act(GV.cha) });
  items.push(p.en ? { icon: '🛏️', t: 'Enxoval pronto', s: enxN(G, ENX[p.en - 1] || ENX[0]) } : { icon: '🛏️', t: 'Montar o enxoval', s: 'Berço, carrinho e a roupinha RN que serve por um mês', fn: act(GV.enxoval) });
  items.push({ icon: '✏️', t: 'Escolher o nome', s: nomesTxt(p) || 'Ainda sem nome', fn: act(GV.nome) });
  items.push({ icon: '🍓', t: desejoT(p), s: p.g === 'eu' ? 'Às três da manhã, de preferência' : 'Vale atravessar a cidade', fn: act(GV.desejo) });
  return { title: titulo(p), items };
};
GV.view = viewGrav;

// ---------- ultrassom ----------
const ultraTxt = (G, p, aoVivo) => {
  const x = par(p), tw = p.sx.length > 1;
  if (tw) return `${aoVivo ? 'A médica franziu a testa, contou de novo e anunciou' : 'No ultrassom do quinto mês, a médica contou duas vezes e anunciou'}: "são dois!". ${x && p.g !== 'par' ? F(x) + ' precisou sentar.' : 'Você precisou sentar.'} E ${eh(p.sx)}`;
  return fresh('ultra', [
    `A médica passou o gel gelado, achou o coraçãozinho e, depois de um suspense digno de final de reality, anunciou: ${eh(p.sx)} Na tela, parecia um feijão de óculos. Você chorou mesmo assim.`,
    `No ultrassom, ${oBebe(p.sx)} estava com a mão no rosto, fazendo pose. Quando resolveu colaborar, veio o veredito: ${eh(p.sx)}`,
    `O ultrassom mostrou dez dedinhos nas mãos, dez nos pés e o veredito: ${eh(p.sx)} Você pediu uma cópia impressa pra mostrar até pro porteiro.`
  ]);
};
GV.ultrassom = async () => {
  const G = B.G, p = preg(G); if (!p || p.k) return null;
  const x = par(p), vc = p.g === 'eu' && !x ? 'você quer' : 'vocês querem';
  const v = viaDe(G, p);
  const i = await UI().modal({ icon: '🩻', title: 'Ultrassom morfológico', text: `Quinto mês: hora do ultrassom morfológico${v === 'sus' ? ', marcado no posto' : ''}. Antes de virar a tela, a médica pergunta se ${vc} saber o sexo.`, choices: [{ t: 'Saber na hora', cls: 'primary' }, { t: 'Pedir o resultado num envelope lacrado (para um chá revelação)' }, { t: 'Não saber: surpresa no parto' }, { t: 'Agora não' }] });
  if (B.G !== G || preg(G) !== p || p.k) return null;
  const tw = p.sx.length > 1 ? ' Uma coisa ela não conseguiu esconder: são dois bebês!' : '';
  let t;
  if (i === 0) { p.k = 2; p.tk = 1; t = ultraTxt(G, p, true); }
  else if (i === 1) { p.k = 1; p.tk = 1; t = 'A médica escreveu o resultado num papel, dobrou duas vezes e lacrou num envelope. O envelope agora mora no fundo da gaveta, longe da curiosidade de todo mundo (inclusive da sua).' + tw; }
  else if (i === 2) { p.k = 3; p.tk = 1; t = 'Você pediu pra médica não contar. Ela virou a tela, segurou um sorriso e disse: "então vai ser surpresa". A família protestou em três grupos de zap.' + tw; }
  else return null;
  B.stat('hap', B.rand(3, 5));
  return { t, icon: '🩻', c: 'good', keep: true };
};

// ---------- chá revelação ----------
const CHA = [
  { k: 'bolo', n: 'Bolo com recheio colorido', c: 450 },
  { k: 'balao', n: 'Balão gigante cheio de confete', c: 300 },
  { k: 'fumaca', n: 'Fumaça colorida no quintal', c: 700 },
  { k: 'leitura', n: 'Churrasco com a leitura do envelope', c: 900 }
];
const convidados = () => B.npcs(['mae', 'pai', 'irmao', 'avo', 'sogro', 'melhoramigo', 'amigo']).filter(x => !x.away && x.age >= 4).slice(0, 8);
GV.cha = async () => {
  const G = B.G, p = preg(G); if (!p || p.k !== 1 || p.cr) return null;
  const i = await UI().modal({ icon: '🎈', title: 'Chá revelação', text: 'O envelope do ultrassom está lacrado há semanas e a família já não aguenta mais. Como vai ser a revelação?', choices: CHA.map(c => ({ t: `${c.n} · ${R$(P$(c.c))}` })).concat([{ t: 'Agora não' }]) });
  const c = CHA[i]; if (!c || B.G !== G || preg(G) !== p || p.cr) return null;
  const custo = P$(c.c);
  if (!B.pay(custo)) return { t: `A festa sai uns ${R$(custo)}, e o dinheiro não deu. O envelope continua na gaveta.`, icon: '💸' };
  p.cr = 1; p.k = 2;
  const gs = convidados(); gs.forEach(x => B.bond(x, B.rand(2, 4)));
  const x = par(p); if (x) B.bond(x, 4);
  B.stat('hap', B.rand(5, 8));
  const velha = gs.find(y => y.rel === 'avo') || gs.find(y => y.rel === 'mae') || gs.find(y => y.rel === 'sogro');
  const quem = velha ? (velha.rel === 'avo' ? gp(velha, 'Seu avô', 'Sua avó') : velha.rel === 'mae' ? 'Sua mãe' : gp(velha, 'Seu sogro', 'Sua sogra')) : 'A pessoa mais velha da festa';
  const T = {
    bolo: `Vocês cortaram o bolo e o recheio era ${cor(p.sx)}: ${eh(p.sx)} A gritaria assustou o cachorro do vizinho. A confeiteira, única pessoa que sabia, saiu como heroína.`,
    balao: `O balão estourou de primeira e choveu confete ${cor(p.sx)} no quintal inteiro: ${eh(p.sx)} Ainda vai sair confete das plantas até o bebê fazer quinze anos.`,
    fumaca: `A fumaça ${cor(p.sx)} subiu linda... e o vizinho chamou os bombeiros. Eles chegaram a tempo de ver a revelação e deram parabéns: ${eh(p.sx)}`,
    leitura: `${quem} leu o envelope em voz alta, sílaba por sílaba, pra aumentar o suspense. Quando chegou no resultado, a festa explodiu: ${eh(p.sx)}`
  };
  return { t: T[c.k] + (gs.length ? '' : ' A festa foi pequena, mas o grito foi enorme.'), icon: '🎈', c: 'good', keep: true };
};

// ---------- enxoval (quem pode, paga: você ou, no aperto, os avós) ----------
const ajuda = p => {
  const L = B.npcs(['mae', 'pai', 'sogro']).filter(x => !x.away && x.bond >= 45 && x.age < 90);
  return L.length && B.chance(0.6) ? B.pick(L) : null;
};
GV.enxoval = async () => {
  const G = B.G, p = preg(G); if (!p || p.en) return null;
  const tw = p.sx.length > 1 && p.tk, mult = tw ? 1.6 : 1;
  const i = await UI().modal({ icon: '🛏️', title: 'Enxoval', text: `Berço, carrinho, bebê-conforto, banheira e a roupinha RN que vai servir por um mês${tw ? ', tudo em dobro' : ''}. Como vai ser?`, choices: ENX.map(e => ({ t: `${enxN(G, e)}${e.c ? ' · ' + R$(Math.round(P$(e.c) * mult)) : ' · grátis'}` })).concat([{ t: 'Agora não' }]) });
  const e = ENX[i]; if (!e || B.G !== G || preg(G) !== p || p.en) return null;
  const custo = Math.round(P$(e.c) * mult);
  let pago = '';
  if (custo && !B.pay(custo)) {
    const h = ajuda(p);
    if (!h) return { t: `Esse enxoval custa ${R$(custo)}, e você não tem. O herdado da família continua sendo uma ótima ideia.`, icon: '💸' };
    B.bond(h, 3);
    pago = ` Quem pagou foi ${h.rel === 'sogro' ? gp(h, 'seu sogro', 'sua sogra') : h.rel === 'mae' ? 'sua mãe' : 'seu pai'}: disse que era presente, mas vai cobrar em visitas.`;
  }
  p.en = i + 1;
  B.stat('hap', B.rand(2, 4));
  const T = [
    `Chegaram sacolas de todo lado: o berço que já foi de três primos, o carrinho da vizinha e roupinhas com o nome de outra criança bordado. Custo: zero. Charme: muito.`,
    'Você montou o enxoval com planilha, três grupos de promoção e um berço montado às duas da manhã. Sobraram dois parafusos. Funciona.',
    `Quarto decorado com tema de ${B.pick(['safári', 'nuvens', 'fundo do mar', 'ursinhos', 'foguetes'])}, móbile girando e um trocador mais organizado que a sua vida.`,
    br(G) ? 'Você foi a Miami com duas malas vazias e voltou com seis cheias e um carrinho que dobra sozinho. Metade das roupinhas não vai servir a tempo; a outra metade é linda.' : `Você comprou o enxoval nas lojas mais chiques de ${G.city || 'cidade'}. O carrinho tem suspensão melhor que a do seu carro.`
  ];
  return { t: T[i] + (tw ? ' Tudo em dobro, inclusive a dor nas costas de montar.' : '') + pago, icon: '🛏️', c: 'good', keep: true };
};

// ---------- nome ----------
const limpa = s => { const t = String(s || '').replace(/[<>"]/g, '').trim().slice(0, 18); return t || null; };
GV.nome = async () => {
  const G = B.G, p = preg(G); if (!p) return null;
  const ask = (q, def) => UI().ask('Escolher o nome', q, def || '', { icon: '✏️', max: 18 });
  const sug = sx => B.freshName(sx, G.country);
  let mud = false;
  if (p.k === 2) {
    for (let i = 0; i < p.sx.length; i++) {
      const sx = p.sx[i], tw = p.sx.length > 1;
      const q = tw ? (p.sx[0] !== p.sx[1] ? `Como vai se chamar ${sx === 'f' ? 'a menina' : 'o menino'}?` : `Como vai se chamar ${sx === 'f' ? (i ? 'a segunda gêmea' : 'a primeira gêmea') : (i ? 'o segundo gêmeo' : 'o primeiro gêmeo')}?`) : `Como vai se chamar ${sx === 'f' ? 'a menina' : 'o menino'}?`;
      const n = limpa(await ask(q, p.nm[i] || sug(sx)));
      if (B.G !== G || preg(G) !== p) return null;
      if (n) { p.nm[i] = n; mud = true; }
    }
  } else {
    const m = limpa(await ask('Se for menino, como vai se chamar?', p.nmM || sug('m')));
    if (B.G !== G || preg(G) !== p) return null;
    const f = limpa(await ask('E se for menina?', p.nmF || sug('f')));
    if (B.G !== G || preg(G) !== p) return null;
    if (m) { p.nmM = m; mud = true; }
    if (f) { p.nmF = f; mud = true; }
  }
  if (!mud) return null;
  const x = par(p), pl = palpiteira(p);
  const reac = fresh('nome', [
    x && `${F(x)} vetou outros catorze nomes antes de aceitar esse.`,
    pl && `${pl.N} perguntou "mas por que não o nome da sua bisavó?". Ninguém respondeu.`,
    'A família já começou a inventar apelido, o que prova que o nome pegou.',
    'Você treinou falar o nome em voz alta no espelho, como quem chama pra jantar. Passou no teste.'
  ]);
  B.stat('hap', 2);
  return { t: `${nomesTxt(p)}. ${reac}`, icon: '✏️', c: 'good', keep: true };
};

// ---------- desejos ----------
const desejoEu = (G, p) => {
  const x = par(p);
  return fresh('dsj_eu', [
    `Desejo das três da manhã: pastel de feira com sorvete de flocos. ${x ? `${F(x)} rodou a cidade e voltou com um pastel de rodoviária e um picolé. Valeu a intenção.` : 'Você mesma resolveu: pastel de rodoviária e picolé. Valeu.'}`,
    'Desejo do dia: manga verde com sal e farofa. Você comeu de pé, na frente da geladeira, com uma felicidade que restaurante caro nenhum entrega.',
    'Você teve vontade de cheirar pneu novo. Não comer: cheirar. A obstetra disse que acontece; o borracheiro achou estranho, mas deixou.',
    'Desejo de pão de queijo às quatro da manhã. A padaria abria às seis. Você esperou na porta, de pijama, com cara de quem não deve explicação a ninguém.',
    'Você quis gelo. Só gelo, mastigado, com barulho, o dia inteiro. A obstetra pediu um exame de ferro; a família pediu silêncio.'
  ]);
};
const desejoPar = (G, p) => {
  const x = gestante(p) || { first: gesN(p), g: 'f' };
  const avo = B.npcs('avo').find(y => y.g === 'f' && y.age < 95);
  return fresh('dsj_par', [
    `${F(x)} acordou às três da manhã com desejo de açaí com batata palha. Você achou um açaí 24 horas a doze quilômetros de casa e voltou ${g('herói', 'heroína')}.`,
    `Desejo de ${F(x)}: melancia gelada em pleno inverno. Você rodou quatro mercados e um sacolão e voltou com meia melancia e muita moral.`,
    `${F(x)} quis comer só o miolo do pão e deixar a casca pra você. Você aceitou sem reclamar: casca também é fibra.`,
    `${F(x)} teve desejo de sentir cheiro de gasolina. Vocês passaram a sexta à noite no posto, de mãos dadas, sem abastecer.`,
    avo && `${F(x)} sonhou com a canjica da sua avó. Sua avó, acordada pelo telefone às duas da manhã, fez na hora e mandou por motoboy.`
  ]);
};
const desejoBs = (G, p) => {
  const n = gesN(p), x = par(p);
  return fresh('dsj_bs', [
    `${n} teve desejo da coxinha da padaria do bairro onde cresceu. Você atravessou a cidade e entregou ainda quentinha.`,
    `Você levou pra ${n} uma cesta de frutas, um travesseiro de gestante e um pote de doce de leite. Ela comeu o doce de leite primeiro e disse que as frutas eram "decoração".`,
    `${n} pediu sorvete de milho verde às onze da noite. ${x ? `Você e ${F(x)} foram buscar ${B.gpar(x, 'juntos', 'juntas')} e ainda levaram` : 'Você foi buscar correndo e ainda levou'} um de pistache, por garantia.`
  ]);
};
GV.desejo = () => {
  const G = B.G, p = preg(G); if (!p) return null;
  if (!B.limit('gv_desejo', 1)) return { t: 'Um desejo por ano já está de bom tamanho. O próximo, só de madrugada.', icon: '🍓' };
  const c = P$(B.rand(20, 90));
  B.pay(c);
  p.ds = 1;
  const ge = gestante(p); if (ge) B.bond(ge, 3);
  const x = par(p); if (x && p.g === 'eu') B.bond(x, 2);
  B.stat('hap', B.rand(2, 4));
  const t = p.g === 'eu' ? desejoEu(G, p) : p.g === 'par' ? desejoPar(G, p) : desejoBs(G, p);
  return { t, icon: '🍓', c: 'good', keep: true };
};

// ======================================================================
// 4. O PARTO
// ======================================================================
const nomeDe = (p, i, usados) => {
  const n = (p.k === 2 && p.nm[i]) || (p.sx[i] === 'm' ? p.nmM : p.nmF);
  return n && !usados.has(n) ? n : null;
};
const perguntaGemeo = (sx, i) => (sx[0] !== sx[1] ? `Nasceram! Como vai se chamar ${sx[i] === 'f' ? 'a menina' : 'o menino'}?` : i ? `E ${sx[i] === 'f' ? 'a outra gêmea' : 'o outro gêmeo'}, que nasceu dois minutos depois?` : `Nasceram! Como vai se chamar ${sx[i] === 'f' ? 'a gêmea' : 'o gêmeo'} que nasceu primeiro?`);
const nasceuTxt = (p, ks) => {
  const sur = p.k === 3 || p.k === 1 ? ' (era surpresa até o último segundo!)' : '';
  const temNome = ks.every((k, i) => p._nm && p._nm[i]);
  if (ks.length > 1) {
    const sx = ks.map(k => k.g);
    return `nasceram ${temNome ? `${oBebe(sx)}, ${nomes(ks)}` : umBebe(sx)}${sur}, com dois minutos de diferença (${kg(B.rand(22, 28))} e ${kg(B.rand(22, 28))})`;
  }
  const k = ks[0];
  const quem = temNome ? `${F(k)}, ${k.g === 'f' ? 'uma menina' : 'um menino'}` : k.g === 'f' ? 'uma menina' : 'um menino';
  return `nasceu ${quem}${sur}, com ${kg(B.rand(28, 39))} e ${fresh('berro', ['um berro de respeito', 'cara de quem acabou de acordar', 'bochechas de quem já nasceu comendo', 'o cabelo em pé', 'um bocejo de quem achou tudo cansativo'])}`;
};
const fotoTxt = (G, p, ks) => {
  const k = ks[0], n = p._nm && p._nm[0] ? F(k) : oBebe(p.sx);
  if (ks.length > 1) {
    const ns = p._nm && p._nm[0] && p._nm[1] ? nomes(ks) : oBebe(ks.map(z => z.g));
    return fresh('foto2', [
      `Na primeira foto, ${ns} estão lado a lado, de touquinha, com a mesma cara de quem não pediu pra estar ali.`,
      `A primeira foto tem ${ns} de mãos quase dadas e você ${g('descabelado', 'descabelada')} atrás, sorrindo como nunca.`
    ]);
  }
  return fresh('foto', [
    `A primeira foto: ${n} de olhos fechados e você ${g('descabelado', 'descabelada')}, sorrindo como nunca.`,
    `Na primeira foto, ${n} está de touquinha, com cara de quem não pediu pra estar ali. Já é a foto preferida da família.`,
    'A primeira foto saiu tremida, e mesmo assim é a mais compartilhada da história da família.',
    `A primeira foto foi tirada pela enfermeira, com o seu celular, na vertical e com o dedo dela no canto. Perfeita.`
  ]);
};
const sograFim = (p, ks) => {
  if (!p.sg) return '';
  const pl = palpiteira(p); const N = pl ? pl.N : 'A família';
  const real = ks.length > 1 ? null : ks[0].g;
  if (!real) return ` ${N}, que tinha cravado o sexo pelo pêndulo da aliança, agora diz que o pêndulo "não conta gêmeos".`;
  return real === p.sg ? ` ${N} acertou o sexo pelo pêndulo da aliança e não vai deixar ninguém esquecer.` : ` ${N}, que jurava que era ${p.sg === 'f' ? 'menina' : 'menino'} pelo pêndulo da aliança, agora diz que "sempre soube".`;
};
const acompTxt = (p, ks) => {
  const a = acompanhante(p), n = oBebe(p.sx);
  if (!a) return 'A equipe da maternidade virou a sua família por um dia, e a enfermeira do plantão ganhou um lugar no seu coração.';
  if (a.par) {
    const x = a.p;
    return fresh('acomp_' + x.g, [
      `${F(x)} cortou o cordão umbilical chorando mais que ${n}.`,
      `${F(x)} ficou do seu lado o tempo todo e só soltou a sua mão pra pegar ${n} no colo.`,
      x.g === 'm' && `${F(x)} quase desmaiou na hora H, sentou num banquinho e fingiu que estava só "descansando a vista".`,
      `${F(x)} contou as contrações em voz alta, errou a conta e levou uma bronca carinhosa da enfermeira.`
    ]);
  }
  if (a.n === 'Sua mãe') return 'Sua mãe foi sua acompanhante (é lei: toda gestante tem direito a uma pessoa ao lado) e contou pra enfermeira a história do próprio parto, duas vezes.';
  return `${a.n} foi ${gp(a.p, 'seu acompanhante', 'sua acompanhante')} e segurou a sua mão até ela ficar roxa.`;
};
// tipo: 'n' normal · 'c' cesárea · 'pc' pediu cesárea no SUS (foi normal) · 'h' humanizado · 'part' particular
const efeitosParto = (G, p, tipo) => {
  if (p.g === 'eu') B.stat('hea', -({ c: 5, part: 4, h: 2 }[tipo] || 3));
  const x = par(p); if (x) B.bond(x, B.rand(5, 9));
  const ge = gestante(p); if (ge && ge !== x) B.bond(ge, B.rand(8, 12));
};
const nascer = (G, p, o2) => {
  const s = st(G); if (!s || s.p !== p || G.dead) return null;
  s.p = null;
  const other = npc(p.oid);
  const ks = [], usados = new Set();
  p._nm = [];
  for (let i = 0; i < p.sx.length; i++) {
    const nm = nomeDe(p, i, usados);
    const first = nm || B.freshName(p.sx[i], G.country);
    const k = criar(G, other, p.sx[i], first, false, null, nm ? { skip: true } : { skip: false, text: p.sx.length > 1 ? perguntaGemeo(p.sx, i) : null });
    if (k) { ks.push(k); usados.add(F(k)); p._nm[ks.length - 1] = !!nm; }
  }
  if (!ks.length) return null;
  ks.forEach(k => s.b.push({ id: k.id, y: G.year, t: 'n', a0: 0, tw: ks.length > 1 ? 1 : 0 }));
  if (s.b.length > 8) s.b.splice(0, s.b.length - 8);
  efeitosParto(G, p, o2.tipo);
  const comp = !o2.longe && !o2.semFoto && B.chance(0.02);
  const t = [o2.head(nasceuTxt(p, ks))];
  if (comp) {
    if (p.g === 'eu') B.stat('hea', -4);
    t.push(`A pressão subiu no fim e a equipe precisou correr; ${ks.length > 1 ? oBebe(p.sx) + ' passaram' : (p._nm[0] ? F(ks[0]) : oBebe(p.sx)) + ' passou'} uma semana na incubadora, que a família apelidou de "aquário", e ${ks.length > 1 ? 'foram' : 'foi'} pra casa forte e berrando.`);
  } else {
    if (p.g === 'eu' && !o2.longe) t.push(acompTxt(p, ks));
    if (!o2.semFoto && !o2.longe) t.push(fotoTxt(G, p, ks));
  }
  const sg = sograFim(p, ks);
  const lic = o2.longe || o2.segredo ? null : licenca(G, p.g === 'eu' ? 'mat' : p.g === 'par' && G.me.g === 'f' ? 'mng' : 'pat', p, par(p));
  return { t: t.join(' ') + sg, c: 'good big', lic, ks };
};

// ---------- o popup "Chegou a hora!" ----------
const inicioTxt = (G, p, v) => {
  const r = Math.random(), a = p.g === 'eu' ? acompanhante(p) : null, x = par(p);
  const an = a ? (a.par ? F(a.p) : a.n) : '';
  const ge = p.g === 'eu' ? null : gesN(p);
  const dest = `Destino: ${destino(G, v)}.`;
  if (r < 0.1) {
    const onde = B.pick(['na fila do banco', 'no meio do almoço de domingo', 'dentro do Ubobo, que nunca correu tanto', 'no caixa do supermercado, em cima das compras', 'na festa de aniversário de um vizinho, na hora do parabéns']);
    if (p.g === 'eu') return `A bolsa estourou ${onde}! ${a ? `${an} saiu correndo com a mala da maternidade, pronta desde o sexto mês.` : 'Você chamou um carro e foi, com a mala pronta desde o sexto mês.'} ${dest}`;
    return `A bolsa de ${ge} estourou ${onde}! Você saiu correndo com a mala da maternidade e esqueceu o próprio sapato. ${dest}`;
  }
  if (r < 0.17) {
    const b = oBebe(p.sx), q = p.sx.length > 1 ? 'queriam' : 'queria';
    if (p.g === 'eu') return `Quarenta e uma semanas e nada: ${b} não ${q} sair de jeito nenhum. A médica marcou a indução e você foi com a mala pronta havia dois meses. ${dest}`;
    return `Quarenta e uma semanas e nada: ${b} não ${q} sair. A médica marcou a indução, e ${p.g === 'bs' ? `${ge} foi com a mala pronta havia dois meses` : 'vocês foram com a mala pronta havia dois meses'}. ${dest}`;
  }
  if (p.g === 'eu') return fresh('ini_eu', [
    `As contrações começaram de madrugada, de dez em dez minutos, depois de cinco em cinco. ${a && a.par ? `${an} pegou a mala da maternidade e esqueceu a chave do carro duas vezes.` : 'Você pegou a mala da maternidade e foi.'} ${dest}`,
    `Três da manhã, uma cólica diferente, depois outra, e o aplicativo de contar contrações não deixou dúvida: é hoje. ${a ? `${an} dirigiu até a maternidade respeitando cada quebra-molas, devagar até demais.` : 'Você chamou um carro e avisou: "sem quebra-molas, por favor".'} ${dest}`,
    `A barriga desceu, o sono sumiu e, numa terça-feira chuvosa, a bolsa rompeu no tapete da sala. ${a ? `${an} ligou pra metade da família antes de lembrar de ligar o carro.` : 'Você ligou pra maternidade e pegou a mala.'} ${dest}`
  ]);
  if (p.g === 'bs') return fresh('ini_bs', [`${ge} ligou às quatro da manhã: "é hoje". ${cap(voces(x))} ${pl(x, 'chegaram', 'chegou')} à maternidade antes dela. ${dest}`, `${ge} mandou uma mensagem só: “podem vir”. ${cap(voces(x))} ${pl(x, 'responderam', 'respondeu')} já de dentro do carro, com a cadeirinha montada do lado errado. ${dest}`, `No meio do almoço, ${ge} ligou e disse, muito calma, que a bolsa tinha estourado. Quem perdeu a calma foi do lado de cá. ${dest}`]);
  return fresh('ini_par', [
    `${ge} te acordou às quatro da manhã com a frase mais assustadora do mundo: "acho que é hoje". ${dest}`,
    `No meio da novela das nove, ${ge} apertou o seu braço e disse, muito calma: "pega a mala". Você não estava nada ${g('calmo', 'calma')}. ${dest}`,
    `${ge} cronometrou as contrações no celular e você cronometrou o caminho até a maternidade. Os dois números assustaram. ${dest}`
  ]);
};
const partoDef = (G, p) => {
  const v = viaDe(G, p), choices = [];
  const fx = (tipo, head, o3) => () => {
    if (st(G).p !== p) return null;
    let custo = 0;
    if (tipo === 'h' && !['sus', 'car', 'pub', 'pris'].includes(v)) custo = P$(1800);
    if (tipo === 'part') custo = P$(18000);
    if (custo && !B.pay(custo)) { tipo = 'n'; head = h => `Na hora H, o dinheiro do plano B não deu, e foi parto normal mesmo: ${h}.`; }
    const r = nascer(G, p, Object.assign({ tipo, head }, o3 || {}));
    if (!r) return null;
    if (r.lic) later(G, r.lic);
    return { t: r.t, c: r.c };
  };
  const ge = p.g === 'eu' ? null : gesN(p), x = par(p);
  if (p.g === 'eu') {
    const pub = ['sus', 'car', 'pub', 'pris'].includes(v);
    const a = acompanhante(p), canta = a && a.par ? `${F(a.p)} cantando errado` : 'a equipe cantarolando';
    choices.push({ t: 'Parto normal', fx: fx('n', h => fresh('h_n', [`Depois de ${B.rand(6, 14)} horas de trabalho de parto, ${h}.`, `Foram ${B.rand(6, 14)} horas de força, respiração de cachorrinho e promessas de nunca mais. Até que ${h}.`, `O trabalho de parto foi longo, a anestesia chegou na hora certa e ${h}.`])) });
    if (pub) choices.push({ t: 'Pedir uma cesárea', fx: fx('pc', h => fresh('h_pc', [`Você pediu cesárea, e a plantonista explicou com toda a calma: na rede pública, só com indicação médica, e você não tinha nenhuma. Foi normal mesmo, e foi rápido: ${h}.`, `“Cesárea, só com indicação”, disse a plantonista, e segurou a sua mão. Enquanto você pensava num argumento, ${h}.`, `Você pediu cesárea três vezes. Na terceira, a enfermeira avisou que já dava para ver a cabeça. Foi parto normal, e ${h}.`])) });
    else choices.push({ t: v === 'real' ? 'Cesárea, com o médico da Casa Real' : v === 'part' ? 'Cesárea, com hora marcada' : 'Cesárea, pelo plano', fx: fx('c', h => fresh('h_c', [`Centro cirúrgico gelado, um pano azul na frente e, de repente, um choro: ${h}.`, `Cesárea marcada para as sete da manhã, com pontualidade de relógio suíço: às 7h32, ${h}.`])) });
    choices.push({ t: pub ? 'Parto humanizado, com a doula voluntária da maternidade' : `Parto humanizado com doula · ${R$(P$(1800))}`, cond: () => pub || B.cash() >= P$(1800), fx: fx('h', h => fresh('h_h', [`Luz baixa, música calminha, a doula fazendo massagem nas suas costas e ${canta} a sua música preferida. ${cap(h)}.`, `Banqueta de parto, bola de pilates, chuveiro quentinho e uma doula que parecia saber tudo da vida. ${cap(h)}.`])) });
    if (v === 'car') choices.push({ t: `Pagar o parto particular · ${R$(P$(18000))}`, cond: () => B.cash() >= P$(18000), fx: fx('part', h => `Você pagou o parto particular e ganhou suíte com frigobar e cardápio de hotel. ${cap(h)}.`) });
  } else if (p.g === 'par') {
    const tipo = () => (B.chance(temPlano(v) ? 0.6 : 0.35) ? 'c' : 'n');
    const ges = gestante(p);
    choices.push({ t: `Entrar na sala de parto e segurar a mão de ${ge}`, fx: () => { const tp = tipo(); return fx(tp, h => (tp === 'c' ? `Na cesárea, você ficou do lado de ${ge}, segurando a mão dela e olhando só pro rosto dela, por ordem médica. ${cap(h)}.` : `Você segurou a mão de ${ge} por ${B.rand(5, 12)} horas e ouviu coisas que nunca tinha ouvido. ${cap(h)}, e ${ge} disse que estava tudo perdoado.`))(); } });
    choices.push({ t: 'Cortar o cordão umbilical', fx: () => fx(tipo(), h => `${cap(h)}! A enfermeira te passou a tesoura e você cortou o cordão umbilical com a mão tremendo mais que vara verde.`)() });
    choices.push({ t: 'Filmar tudo pro grupo da família', fx: () => { if (ges && B.chance(0.5)) B.bond(ges, -1); return fx(tipo(), h => `${cap(h)}. ${B.freshPick('gv_filmou', [`Você filmou tudo: o teto, o chão e o próprio dedo. O vídeo tem quarenta minutos e nenhuma imagem do bebê; ${ge} decidiu que da próxima vez quem filma é ${B.npcs('sogro').some(s => s.g === 'f') ? 'a sogra' : 'a enfermeira'}.`, `Você filmou com a câmera virada. São trinta e um minutos do seu rosto, de baixo para cima, dizendo “vai dar tudo certo”. ${ge} assiste nos dias ruins.`, 'O grupo da família recebeu onze segundos de porta, um choro lá dentro e a sua voz perguntando se já podia olhar. É o vídeo mais repetido do grupo até hoje.'])}`, { semFoto: true })(); } });
  } else {
    const tipo = () => (B.chance(0.4) ? 'c' : 'n');
    const vc = cap(voces(x));
    choices.push({ t: `Entrar na sala de parto com ${ge}`, fx: () => fx(tipo(), h => `${ge} autorizou e ${voces(x)} ${pl(x, 'entraram', 'entrou')} na sala de parto. ${cap(h)}, e ${ge} entregou ${oBebe(p.sx)} direto no seu colo, como tinham combinado meses antes.`)() });
    choices.push({ t: 'Esperar no corredor contando os azulejos', fx: () => fx(tipo(), h => `${vc} ${pl(x, 'contaram', 'contou')} ${B.rand(280, 420)} azulejos no corredor até a porta abrir. ${cap(h)}!`)() });
    choices.push({ t: `Levar flores pra ${ge}`, fx: () => { const c = gestante(p); if (c) B.bond(c, 4); return fx(tipo(), h => `Você chegou com um buquê enorme pra ${ge}, que riu e disse que flor não dá pra comer. ${cap(h)}!`)(); } });
  }
  return { icon: p.g === 'bs' ? '🤝' : '🤰', title: 'Chegou a hora!', text: inicioTxt(G, p, v), choices, valid: () => B.G === G && st(G).p === p && !G.dead };
};
// sem popup: preso, em Marte, caso secreto, ano cheio ou popup perdido
const nascerAuto = (G, p, motivo) => {
  const v = viaDe(G, p), longe = preso(G) || away();
  const ge = p.g === 'eu' ? null : gesN(p);
  const x = par(p), ge2 = gestante(p);
  let head, semFoto = false, segredo = false;
  if (p.g === 'eu' && preso(G)) {
    const leva = x && !x.prison ? F(x) : B.npcs('mae').find(y => !y.away) ? 'sua mãe' : 'a família';
    head = h => `Você deu à luz no hospital, com uma agente penitenciária na porta que chorou mais que todo mundo: ${h}. ${cap(leva)} levou ${p.sx.length > 1 ? 'os bebês' : 'o bebê'} pra casa, e você conta os dias pra próxima visita.`;
  } else if (preso(G)) head = h => `Chegou uma carta: ${ge} deu à luz! ${cap(h)}. Veio junto uma foto, que já está colada na parede da cela.`;
  else if (away()) head = h => `Notícia da Terra: ${ge || 'a família'} mandou o vídeo do parto! ${cap(h)}. Você assistiu catorze vezes, com vinte minutos de atraso cada uma.`;
  else if (p.g !== 'eu' && ge2 && !ge2.alive) { semFoto = true; head = h => `Antes de partir, ${ge} deixou o presente mais bonito: ${h}. A família inteira se juntou em volta do berço.`; }
  else if (x && x.rel === 'amante' && p.g === 'par') { semFoto = true; segredo = true; head = h => `${cap(h)}. Você conheceu ${p.sx.length > 1 ? 'os bebês' : 'o bebê'} no estacionamento da maternidade, de boné e óculos escuros, como manda o figurino das novelas.`; }
  else if (p.g === 'eu') { const ces = B.chance(temPlano(v) ? 0.6 : 0.35); head = h => `${ces ? 'Cesárea' : 'Parto normal'} n${destino(G, v)}: ${h}.`; }
  else if (p.g === 'bs') head = h => `${ge} deu à luz n${destino(G, v)}, com ${voces(x)} no corredor roendo as unhas: ${h}.`;
  else head = h => `${ge} deu à luz n${destino(G, v)}, com você do lado segurando a mão dela: ${h}.`;
  const r = nascer(G, p, { tipo: 'n', head, longe, semFoto, segredo });
  if (!r) return;
  B.log(r.t, 'good');
  if (r.lic) B.log(r.lic);
};

// ======================================================================
// 5. LICENÇA — pelo regime do emprego.js (sem mexer no salário; o desempenho mexe pouco)
// ======================================================================
const regime = G => {
  if (royal()) return 'real';
  const j = G.job;
  if (!j) {
    if (G.career && G.career.special) return 'aut';
    const st2 = G.edu && G.edu.stage;
    if (['facul', 'pos'].includes(st2)) return 'facul';
    if (['medio', 'tecnico'].includes(st2)) return 'escola';
    return 'nada';
  }
  if (j.custom) return 'aut';
  const c = G.ep && G.ep.cur;
  let r = c && j.epS === c.s && j.id === c.id ? c.reg : (br(G) ? 'clt' : 'fora');
  if (r === 'apr') r = 'clt';
  if (r === 'pt' && B.sys.emprego && B.sys.emprego.aut && B.sys.emprego.aut(G)) r = 'aut'; // bico por conta própria não tem colega para cobrir horário
  if (!br(G) && r !== 'aut') r = 'fora';
  return r;
};
const perf = d => { const j = B.G.job; if (j && typeof j.perf === 'number' && d) j.perf = B.clamp(j.perf + d); };
const voltaTxt = () => fresh('volta', [
  'No primeiro dia de volta, você chorou no estacionamento por dez minutos cronometrados, lavou o rosto e entrou sorrindo como se nada fosse.',
  'Na volta, você descobriu os dois intervalos de meia hora pra amamentar, que são lei, e a salinha da bomba de leite, o lugar mais silencioso da empresa.',
  'Na volta ao trabalho, você abriu o celular 41 vezes no primeiro dia pra ver as fotos que mandavam de casa. Produtividade: um anexo.',
  'Voltar ao trabalho foi estranho: cochilar ' + (B.officeJob() ? 'na reunião das nove' : 'em pé') + ' virou risco real, e você passou a manhã com um paninho de boca esquecido no ombro.'
]);
const voltaGeral = () => fresh('voltag', [
  'Na volta, você chorou no estacionamento por dez minutos cronometrados, lavou o rosto e entrou como se nada fosse.',
  'Na volta ao trabalho, você abriu o celular 41 vezes no primeiro dia pra ver as fotos que mandavam de casa.',
  'Na volta, cochilar ' + (B.officeJob() ? 'na reunião das nove' : 'em pé') + ' virou risco real, e você passou a manhã com um paninho de boca esquecido no ombro.'
]);
const patExtra = () => fresh('patx', [
  'Na volta, você dormiu no ônibus e acordou no ponto final.',
  'Foi pouco: quando você aprendeu a dar banho sem pânico, já era hora de voltar.',
  'Você voltou com olheiras de três andares e mostrou duzentas fotos pra quem passava no corredor.'
]);
const licenca = (G, kind, p, x) => {
  if (preso(G) || away() || G.dead) return null;
  const r = regime(G), c0 = G.ep && G.ep.cur, ec = c0 && c0.s != null ? ((c0.s * 7 + (c0.y0 || 0)) % 100) < 45 : B.chance(0.45);
  const bb = p ? oBebe(p.sx) : 'a criança';
  if (r === 'real') return kind === 'mat' ? fresh('real_m', ['A Casa Real suspendeu sua agenda oficial por seis meses. O povo mandou três mil bodies de presente; o palácio doou quase todos.', 'Seis meses sem agenda oficial, por decreto. Às três da manhã, o guarda da porta te ensinou a fazer um bebê arrotar. Tem quatro.']) : fresh('real_p', ['O protocolo real te deu um mês sem cortar fita de inauguração. Você trocou fralda de luva branca.', 'Um mês sem discurso, por decreto. O único que você fez foi para o berço, às quatro da manhã, e foi vaiado.']);
  if (kind === 'ado') {
    const eu = !x || !x.job || /Desempreg|Aposent|Estudante/.test(x.job) || B.chance(0.5);
    if (['clt', 'pub', 'ml'].includes(r)) {
      if (eu) { perf(-B.rand(0, 2)); return `Licença de ${r === 'clt' && !ec ? 120 : 180} dias pela adoção: é o mesmo direito de quem dá à luz, e serve pra adaptar a rotina, conhecer manias e aprender o nome de todos os bichos de pelúcia. ${voltaGeral()}`; }
      return `${F(x)} ficou com a licença de 120 dias da adoção; você, com os ${r === 'clt' && !ec ? 'cinco' : 'vinte'} dias ${B.g('da licença-paternidade', 'que a lei dá para o outro lado do casal')}. ${patExtra()}`;
    }
    if (r === 'pj') { perf(-1); return 'Como PJ, a licença foi o intervalo entre uma entrega e outra. Mas você bloqueou a agenda das 17h às 19h, que é a hora do lanche, do banho e da história.'; }
    if (r === 'aut') return 'Sem carteira assinada, você parou o quanto o bolso deixou: duas semanas de adaptação, e depois a rotina se ajeitou do jeito que deu.';
    if (r === 'fora') return nativo(G) ? fresh('adoN', ['A licença da adoção veio com um formulário de onze páginas. A criança desenhou em nove.', 'Você tirou a licença da adoção para conhecer as manias da criança. A criança tirou para conhecer as suas.']) : `Morando ${emPais(G)}, ${fresh('ado9', ['você seguiu as regras de licença de lá, e descobriu que criança faz birra no mesmo idioma em qualquer país.', 'a licença veio com um formulário de onze páginas. A criança desenhou em nove.'])}`;
    return null;
  }
  if ((r === 'nada' || (r === 'aut' && (!G.job || G.job.cx))) && B.sys.longas && B.sys.longas.ativas && B.sys.longas.ativas(G).length) return fresh('lgP', [`A sua agenda não tem licença. Você riscou duas semanas a caneta, e na terceira ${bb} foi junto.`, `Por causa d${bb}, você desmarcou o que dava. O que não dava, você fez com uma fralda no ombro, e ninguém comentou.`]);
  if (kind === 'mat') {
    if (r === 'clt') { perf(-B.rand(0, 2)); return `Licença-maternidade de ${ec ? '180 dias (a empresa é Empresa Cidadã)' : '120 dias'}, com estabilidade no emprego até cinco meses depois do parto. ${voltaTxt()}`; }
    if (r === 'pub') { perf(-B.rand(0, 1)); return `Como servidora, licença-maternidade de 180 dias. ${voltaTxt()}`; }
    if (r === 'ml') { perf(-B.rand(0, 1)); return 'Licença-maternidade de 180 dias, como manda o regulamento. A farda passou seis meses no armário e voltou meio apertada.'; }
    if (r === 'pj') { perf(-2); B.stat('hea', -2); return `Como PJ, licença não existe: o salário-maternidade do INSS ajuda (se você contribui), mas os clientes não esperam 120 dias. Você respondeu e-mail amamentando e fez reunião com ${bb} no colo e a câmera desligada.`; }
    if (r === 'aut' && G.job && G.job.cx) return fresh('cxM', [`No circo, a licença foi do tamanho da entressafra. Quando a lona subiu de novo, ${bb} já dormia com a banda ensaiando.`, `Você parou por três cidades. Na quarta, ${bb} assistiu ao espetáculo da coxia, no colo de quem estivesse de folga.`]);
    if (r === 'aut') { B.stat('hea', -1); return fresh('autM', ['Sem carteira assinada, a licença durou o quanto o bolso deixou: três semanas. Depois, você voltou ao batente com a cabeça no trabalho e o coração em casa.', `Por conta própria, a licença foi do tamanho da reserva: um mês e pouco. Você voltou com ${bb} no carrinho, do lado do serviço.`, 'Sem licença paga, você avisou a clientela e parou por quarenta dias. Um cliente mandou fralda. Outro perguntou se domingo dava.']); }
    if (r === 'est') return 'Estágio não tem licença-maternidade garantida: a empresa liberou um mês, e você emendou com as férias da faculdade.';
    if (r === 'pt') return fresh('ptM', [`No trabalho de meio período, você combinou uma pausa de alguns meses e voltou quando ${bb} deixou.`, 'Meio período, licença de meio tamanho: você parou uns meses, e guardaram a sua vaga e a sua caneca.', `Você parou por uns meses. Na volta, trabalhava meio período fora e um período e meio com ${bb}.`]);
    if (r === 'fora') return G.country === 'US' ? fresh('usM', ['Nos Estados Unidos, licença paga depende da empresa: a sua deu seis semanas. O resto foi na base do café.', `A empresa deu seis semanas de licença. Na sétima, você voltou com ${bb} no fundo de tela e uma bombinha de leite na bolsa.`, 'A licença paga durou seis semanas, e você emendou com as férias de dois anos. Descanso, só no nome.']) : nativo(G) ? licNat(bb) : `Morando ${emPais(G)}, ${fresh('fora9', ['você seguiu as regras de licença de lá, e descobriu que bebê chora no mesmo idioma em qualquer país.', 'a licença foi a de lá. A vizinha apareceu com uma sopa e um conselho, e você só entendeu a sopa.', 'você tirou a licença de lá, contou os dias no calendário da cozinha e perdeu a conta na segunda semana.', 'a licença veio por carta, com carimbo. Você leu às quatro da manhã, com ' + bb + ' no colo.'])}`;
    if (r === 'facul') return 'A faculdade te deu o regime de exercícios domiciliares, que é direito de estudante gestante: três meses de trabalhos mandados de casa, entre uma mamada e outra.';
    if (r === 'escola') return 'A escola te deu o regime de exercícios domiciliares, que é direito de estudante gestante: três meses de lição feita em casa, entre uma mamada e outra.';
    if ((B.G.biz || []).length) return fresh('bizM', ['Você é a chefia, então pediu licença a si mesma. Concedeu. Depois ligou todo dia para saber como estava.', `Com a empresa no seu nome, a licença durou até a primeira ligação do contador. Quem atendeu foi ${bb}.`]);
    if ((G.fame || 0) >= 35) return fresh('mat0f', [`Você desmarcou tudo por seis meses. Agora quem decide a hora de tudo mede meio metro.`, `Ofereceram uma quantia pela primeira foto ${de(bb)}. Você mandou uma da chupeta, fora de foco, de graça.`, 'Você passou meses sem agenda e sem meia igual. Naquela casa, ninguém te pediu autógrafo.']);
    return fresh('mat0', ['Sem emprego no momento, a licença foi integral: a única chefe agora usa fralda e não respeita horário.', `Sem trabalho fora, você ficou em tempo integral com ${bb}. O expediente começa às três da manhã.`]);
  }
  // paternidade (pai ou pai na barriga solidária) e mãe não gestante
  const mng = kind === 'mng';
  if (r === 'clt') {
    if (p && p.g === 'bs') {
      if (!x || B.chance(0.5)) { perf(-B.rand(0, 1)); return `O RH quebrou a cabeça com o caso, consultou o jurídico e liberou 120 dias pra você, como na licença de quem adota. ${voltaGeral()}`; }
      return `${F(x)} ficou com os 120 dias, como na licença de quem adota; você, com os ${ec ? 'vinte' : 'cinco'} dias da licença-paternidade. ${patExtra()}`;
    }
    const d = ec ? '20 dias, porque a empresa é Empresa Cidadã' : 'cinco dias corridos';
    return mng ? `Como mãe não gestante, você teve a mesma licença da paternidade (o Supremo já decidiu assim): ${d}. ${patExtra()}` : `Licença-paternidade: ${d}. ${patExtra()}`;
  }
  if (r === 'pub') return `Como ${g('servidor', 'servidora')}, ${mng ? 'você teve 20 dias de licença, como na paternidade' : 'licença-paternidade de 20 dias'}. ${patExtra()}`;
  if (r === 'ml') return 'Licença de 20 dias, como manda o regulamento. Você voltou ao quartel batendo continência meio dormindo.';
  if (r === 'pj') { perf(-1); return `Como PJ, ninguém te deu licença: o tempo com ${bb} foi o intervalo entre uma call e outra. Você trocou fralda de fone no ouvido e o microfone, felizmente, no mudo.`; }
  if (r === 'aut') return fresh('autP', [`Sem carteira assinada, você tirou três dias de folga e no quarto já estava trabalhando, com uma foto ${de(bb)} de papel de parede.`, 'Por conta própria, a licença foi uma semana sem atender o telefone. Na segunda-feira, havia dezenove mensagens e um parabéns.', `Você se deu a licença ${g('sozinho', 'sozinha')}: cinco dias, renovados por mais dois, sem consultar ninguém.`]);
  if (r === 'est') return `${g('Estagiário', 'Estagiária')} não tem licença garantida: você negociou uma semana de folga e compensou depois.`;
  if (r === 'fora') return G.country === 'US' ? fresh('usP', ['Nos Estados Unidos, licença paga depende da empresa: a sua deu duas semanas, e você agradeceu como se fossem dois anos.', `A empresa deu duas semanas de licença. No primeiro dia de volta, você ninou um relatório sem perceber.`, `Foram duas semanas de licença. Na reunião de volta, perguntaram o que você tinha feito, e você mostrou 312 fotos ${de(bb)}.`]) : nativo(G) ? licNat(bb) : `Morando ${emPais(G)}, ${fresh('fora9', ['você seguiu as regras de licença de lá, e descobriu que bebê chora no mesmo idioma em qualquer país.', 'a licença foi a de lá. A vizinha apareceu com uma sopa e um conselho, e você só entendeu a sopa.', 'você tirou a licença de lá, contou os dias no calendário da cozinha e perdeu a conta na segunda semana.', 'a licença veio por carta, com carimbo. Você leu às quatro da manhã, com ' + bb + ' no colo.'])}`;
  if (r === 'facul' || r === 'escola') return `Você trancou meio semestre de sono: as aulas continuaram, mas o caderno agora tem desenho de mamadeira na margem.`;
  if (r === 'pt') return fresh('ptP', [`No trabalho de meio período, você trocou de turno pra ficar com ${bb} nas manhãs.`, `Você juntou as folgas do meio período e ficou duas semanas inteiras com ${bb} no peito, dormindo ${g('sentado', 'sentada')}.`, 'Um colega cobriu os seus horários por dez dias. Você paga em sábados até hoje.']);
  return `Sem emprego no momento, você virou ${g('pai', 'mãe')} em tempo integral: o turno da madrugada é todo seu.`;
};

// ======================================================================
// 6. ADOÇÃO: a fila
// ======================================================================
const PERFIS = { bebe: { n: 'bebê de até 2 anos', w: 2 }, cri: { n: 'criança de 3 a 7 anos', w: 1 }, irm: { n: 'grupo de irmãos', w: 1 } };
const itemAdoc = (G, ad) => ({ icon: '📄', t: 'Adoção em andamento', s: `Perfil: ${(PERFIS[ad.pf] || PERFIS.cri).n} · previsão ${ad.d}`, hot: true, go: true, fn: () => UI().push(viewAdoc) });
const viewAdoc = () => {
  const G = B.G, ad = G && G.gv && G.gv.ad;
  if (!ad) return { title: 'Adoção', items: [{ empty: 'Nenhum processo de adoção em andamento.' }] };
  const pf = PERFIS[ad.pf] || PERFIS.cri;
  const items = [{ note: `📄 Habilitação aprovada e nome no cadastro nacional de adoção. Perfil: ${B.esc(pf.n)}. Previsão de chegada: ${ad.d}.` }];
  items.push(ad.qt ? { icon: '🧸', t: 'Quarto pronto', s: 'Agora é esperar o telefone tocar' } : { icon: '🧸', t: 'Preparar o quarto', s: `Cama, cortina e uma estante de livros · ${R$(P$(ad.pf === 'irm' ? 3500 : 2000))}`, fn: act(GV.quarto) });
  return { title: 'Adoção', items };
};
GV.quarto = () => {
  const G = B.G, ad = G && G.gv && G.gv.ad; if (!ad || ad.qt) return null;
  const c = P$(ad.pf === 'irm' ? 3500 : 2000);
  if (!B.pay(c)) return { t: `Arrumar o quarto sai uns ${R$(c)}. Por enquanto, a cama vai ser a da visita.`, icon: '💸' };
  ad.qt = 1; B.stat('hap', 3);
  const T = {
    bebe: 'Você montou o berço, pendurou um móbile de nuvens e lavou as roupinhas com sabão de coco. Agora todo toque do telefone faz o coração disparar.',
    cri: 'Cama nova, cortina de estrelas e uma estante com livros pra várias idades, porque você ainda não sabe quem vem. Só sabe que vai chegar num quarto feito com carinho.',
    irm: 'Beliche, duas escrivaninhas e dois porta-retratos vazios esperando foto. O quarto está pronto pra receber irmãos que não vão se separar.'
  };
  return { t: T[ad.pf] || T.cri, icon: '🧸', c: 'good', keep: true };
};
const enfileirar = (G, other, ctx) => {
  const s = st(G), pf = PERFIS[ctx.pf] ? ctx.pf : 'cri';
  s.ad = { y: G.year, d: G.year + PERFIS[pf].w, pf, pid: other ? other.id : 0 };
  const vc = other ? 'Vocês estão' : 'Você está';
  return { t: `Habilitação aprovada! Teve curso preparatório, entrevista com a psicóloga e visita da assistente social, que elogiou até o pano de prato. ${vc} no cadastro nacional de adoção com o perfil "${PERFIS[pf].n}". Previsão de chegada: ${s.ad.d}.`, icon: '📄', c: 'good', keep: true };
};
if (typeof PE.adopt === 'function') {
  const a0 = PE.adopt;
  PE.adopt = async function () {
    const G = B.G; if (!G || G.dead) return null;
    const s = st(G);
    if (s.ad) return { t: `Você já está na fila da adoção, com o perfil "${(PERFIS[s.ad.pf] || PERFIS.cri).n}". Previsão: ${s.ad.d}.`, icon: '📄' };
    if (away() || preso(G) || B.age() < 18 || B.used('adopt') >= 1 || B.cash() < B.price(8000)) return a0.apply(this, arguments);
    const pt = B.partner();
    const i = await UI().modal({ icon: '📄', title: 'Adoção', text: `Antes da fila vem a habilitação: curso preparatório, entrevista com a psicóloga e visita da assistente social (${R$(B.price(8000))} em processos). Qual perfil de criança ${pt ? 'vocês podem' : 'você pode'} receber?`, choices: [{ t: 'Bebê de até 2 anos · fila de uns 2 anos' }, { t: 'Criança de 3 a 7 anos · cerca de 1 ano' }, { t: 'Grupo de irmãos · cerca de 1 ano' }, { t: 'Cancelar' }] });
    const pf = ['bebe', 'cri', 'irm'][i];
    if (!pf || B.G !== G || G.dead) return null;
    ADOPT = { pf };
    try { return a0.apply(this, arguments); } finally { ADOPT = null; }
  };
}
const chegada = (G, s) => {
  const ad = s.ad; s.ad = null;
  const pt = npc(ad.pid), other = pt && pt.alive && PAR_REL.includes(pt.rel) && pt.rel !== 'amante' ? pt : B.partner() || null;
  const anos = ad.pf === 'bebe' ? [B.rand(0, 1)] : ad.pf === 'cri' ? [B.rand(3, 7)] : (() => { const a = B.rand(4, 9); return [a, B.clamp(a + B.pick([-3, -2, -1, 1, 2, 3]), 2, 12)]; })();
  /* a lei pede 16 anos de diferença entre quem adota e a criança */
  const teto = Math.max(1, G.me.age - 16);
  anos.forEach((v, j) => { anos[j] = Math.min(v, teto); });
  if (anos.length > 1 && anos[0] === anos[1]) anos[1] = Math.max(0, anos[0] - 1);
  const ks = [];
  for (const a of anos) {
    const sx = sexo(), first = B.freshName(sx, G.country);
    const ask = a <= 1 ? { skip: false, text: `Chegou! Como vai se chamar ${sx === 'f' ? 'a bebê' : 'o bebê'} que ${other ? 'vocês adotaram' : 'você adotou'}?` } : { skip: true };
    const k = criar(G, other, sx, first, true, a, ask);
    if (k) { k.age = a; ks.push(k); }
  }
  if (!ks.length) return;
  ks.forEach(k => s.b.push({ id: k.id, y: G.year, t: 'a', a0: k.age, tw: ks.length > 1 ? 1 : 0 }));
  if (s.b.length > 8) s.b.splice(0, s.b.length - 8);
  const com = other ? 'com vocês' : 'com você';
  let t;
  if (ad.pf === 'bebe') {
    const k = ks[0];
    t = `O telefone tocou numa terça: "tem ${k.g === 'f' ? 'uma bebê' : 'um bebê'} ${other ? 'no perfil de vocês' : 'no seu perfil'}". Depois de ${G.year - ad.y === 1 ? 'um ano' : B.anos(G.year - ad.y)} de fila e um estágio de convivência curtinho, ${k.g === 'f' ? 'ela' : 'ele'} chegou em casa, com ${k.age ? '1 ano' : 'poucos meses'}, uma mantinha e um olhar desconfiado que durou exatamente um colo.`;
  } else if (ks.length === 1) {
    const k = ks[0];
    t = `Depois do estágio de convivência (visitas no abrigo, passeios de fim de semana e muita conversa com a psicóloga), ${F(k)}, de ${B.anos(k.age)}, veio morar ${com}. Chegou com uma mochila e foi direto escolher a própria escova de dente.`;
  } else {
    const [a, b] = ks, fem = a.g === 'f' && b.g === 'f';
    t = `${F(a)} e ${F(b)}, ${fem ? 'irmãs' : 'irmãos'} de ${a.age} e ${B.anos(b.age)}, chegaram juntos, como tinha que ser. No primeiro jantar, ${fem ? 'as duas' : 'os dois'} dividiram o último pedaço de bolo sem briga.`;
    if (fem) t = t.replace('chegaram juntos', 'chegaram juntas');
  }
  if (!ad.qt) t += ' O quarto ainda estava pela metade; ficou pronto em uma semana, com ajuda de todo mundo.';
  B.log(t, 'good big');
  const lic = licenca(G, 'ado', null, other && other.alive && PAR_REL.includes(other.rel) ? other : null);
  if (lic) B.log(lic);
};

// ======================================================================
// 7. O ANO: gestação → parto, fila da adoção e o primeiro ano dos bebês
// ======================================================================
// pré-natal e parto particulares: a conta sai uma vez só, e a linha diz quanto foi
const contaPart = (G, v) => { if (v !== 'part') return ''; const c = P$(30000); B.money(-c); return ` Com o parto, a conta deu ${R$(c)}.`; };
const preNatalTxt = (G, p, v) => {
  const x = p.g === 'eu' ? null : gesN(p);
  const alto = p.g === 'eu' && G.me.age >= 40 ? ' Pela idade, o acompanhamento foi o de "alto risco", que é só o nome: deu tudo certo.' : '';
  if (p.g === 'bs') {
    if (preso(G)) return `Pelas cartas, você acompanhou o pré-natal de ${x} mês a mês: uma foto de ultrassom por envelope.`;
    if (away()) return `De Marte, você acompanhou o pré-natal de ${x} por vídeo, com vinte minutos de atraso a cada "chutou!".`;
    const y = par(p);
    return `${x} fez o pré-natal ${v === 'sus' ? 'no posto do SUS' : v === 'real' ? 'com o médico da Casa Real' : v === 'part' ? 'numa clínica particular' : `no hospital público de ${G.city || 'sua cidade'}`}, e ${voces(y)} ${pl(y, 'foram', 'foi')} a todas as consultas${B.freshPick('gv_consulta', [', com bloquinho de anotações e perguntas demais', '. Na terceira, a recepção já guardava lugar', ', sempre meia hora antes, com lanche para a sala de espera inteira'])}.${contaPart(G, v)}`;
  }
  if (p.g === 'par') {
    if (preso(G)) return `Pelas cartas, você acompanhou o pré-natal de ${x} mês a mês: uma foto de ultrassom por envelope.`;
    if (away()) return `De Marte, você acompanhou o pré-natal de ${x} por vídeo, com vinte minutos de atraso a cada "chutou!".`;
    if (v === 'sus') return fresh('pp_sus', [`O pré-natal de ${x} foi no posto do SUS, e você foi a todas as consultas (cochilou em duas, na sala de espera).`, `No pré-natal de ${x}, no posto, você decorou a caderneta da gestante e corrigiu a data de uma vacina. Era a sua que estava errada.`, `${x} fez o pré-natal no posto. Você levou uma pasta com divisórias, e a enfermeira pediu para tirar foto da pasta.`]);
    if (v === 'real') return `O pré-natal de ${x} teve médico da Casa Real e boletim diário para a imprensa.`;
    if (v === 'pub') return fresh('pp_pub', [`${x} fez o pré-natal no hospital público de ${G.city || 'sua cidade'}, e você virou especialista em achar vaga no estacionamento.`, `O pré-natal de ${x} foi no hospital público de ${G.city || 'sua cidade'}. Na sala de espera, você montou o mesmo quebra-cabeça de doze peças em todas as consultas.`, `Você foi com ${x} a todas as consultas no hospital público de ${G.city || 'sua cidade'}. Na segunda, a recepcionista já guardava uma cadeira.`, `No pré-natal de ${x}, em ${G.city || 'sua cidade'}, você ouviu o coração do bebê e pediu para ouvir de novo. A fila atrás de vocês esperou.`]);
    if (v === 'part') return fresh('pp_part', [`${x} fez o pré-natal numa clínica particular, e você foi a todas as consultas. A sala de espera tinha três sofás e uma orquídea que ninguém sabia se era de verdade.`, `No pré-natal de ${x}, o obstetra deu o número do próprio celular. Você ligou duas vezes, as duas para perguntar a mesma coisa.`]) + contaPart(G, v);
    return `${x} fez o pré-natal pelo ${planoN(G)}${v === 'car' ? ' (o parto, por causa da carência de 300 dias, vai ser na maternidade pública)' : ''}, ${fresh('pp_pl', ['e você aprendeu a ler exame de sangue melhor que muito médico. Pelo menos acha que aprendeu.', 'e você guardou todos os ultrassons na geladeira, presos com ímã. Na terceira consulta, faltou porta.', 'e você fez tantas perguntas que o obstetra passou a marcar as consultas de vocês por último.'])}`;
  }
  const T = {
    sus: fresh('pn_sus', ['Pré-natal no posto do SUS: sete consultas, uma pilha de exames, as vacinas em dia e a caderneta da gestante morando na sua bolsa.', 'No posto de saúde, a enfermeira do pré-natal já te chamava pelo nome e perguntava do enjoo antes do "bom dia".', 'Pré-natal no posto: você decorou a fila, a balança e o cartaz da amamentação, que tem um erro de crase desde sempre.', 'O pré-natal foi no posto de saúde. Na sala de espera, cada barriga tinha uma teoria sobre o formato da sua.', 'Sete consultas no posto de saúde, e em todas alguém pediu para ouvir o coração do bebê "só mais um pouquinho". Era você.']),
    plano: fresh('pn_pl', ['Pré-natal pelo plano: obstetra de consultório chique, exame todo mês e um ultrassom 3D em que o bebê parecia uma batata simpática.', 'Pelo plano, você conheceu a sala de espera mais confortável da cidade, e a com as revistas mais velhas também.']),
    car: 'Você assinou o plano no meio da história: as consultas foram pelo plano, mas o parto ainda tinha carência de 300 dias. A maternidade vai ser a pública.',
    pais: 'Pré-natal pelo plano dos seus pais, que descobriram no mesmo dia que iam ser avós e que o plano cobria obstetrícia.',
    pub: `Pré-natal no hospital público de ${G.city || 'sua cidade'}${fresh('pn_pub', [lingua(G) !== 'pt' && B.sys.exterior && B.sys.exterior.imig && B.sys.exterior.imig(G) ? ', com uma enfermeira que te ensinou a palavra "contração" na língua local' : ', com consultas marcadas e fila organizada', ', sempre com a mesma parteira, que media a sua barriga e perguntava do seu trabalho na mesma ordem', '. Você levava uma lista de perguntas e saía com outra, da médica'])}.`,
    seg: `Pré-natal pelo seguro saúde, em ${G.city || 'sua cidade'}, com uma papelada que você assinou sem entender metade.`,
    part: fresh('pn_part', ['Pré-natal numa clínica particular: hora marcada que era mesmo a hora, ultrassom em 3D e um bebê que parecia uma batata simpática.', 'No pré-natal particular, a recepcionista decorou o seu nome, o seu enjoo e o biscoito que você aguentava.']) + contaPart(G, v),
    real: fresh('pn_real', ['O pré-natal foi com o médico da Casa Real, que mede a barriga com fita métrica banhada a ouro e dá boletim diário à imprensa.', 'Cada consulta do pré-natal real tem ata, testemunha e chá. Na ata, o bebê aparece como “o volume”.', 'O médico da Casa Real anunciou o pré-natal com trombeta. Na trombeta, veio um chute. Está registrado como o primeiro ato oficial.']),
    pris: 'Pré-natal na enfermaria do presídio, com escolta até o ultrassom e uma colega de cela que tricotou um sapatinho com linha de cadarço.'
  };
  return (T[v] || T.sus) + alto;
};
const resumo = (G, p) => {
  const v = viaDe(G, p), bits = [preNatalTxt(G, p, v)];
  if (!p.k) { p.k = 2; p.tk = 1; bits.push(p.sx.length > 1 ? ultraTxt(G, p, false) : `No ultrassom do quinto mês, o veredito: ${eh(p.sx)}`); }
  else if (p.k === 1) { p.k = 3; bits.push('O envelope lacrado do ultrassom ficou na gaveta: a revelação vai ser na hora do parto.'); }
  if (p.g === 'eu') { B.stat('hea', -B.rand(1, 3)); B.stat('hap', B.rand(2, 4)); }
  else { const ge = gestante(p); if (ge) B.bond(ge, 3); B.stat('hap', B.rand(1, 3)); }
  B.log(bits.join(' '));
};
const parto = (G, p) => {
  const x = par(p);
  const semPop = preso(G) || away() || (x && x.rel === 'amante') || (p.g !== 'eu' && gestante(p) && !gestante(p).alive) || (B.anoCheio && B.anoCheio(G));
  if (!semPop && B.softPop(partoDef(G, p))) { p.q = G.year; return; }
  nascerAuto(G, p);
};
// primeiro ano: rotina dos pais (sono, vacina, pediatra, simpatia) e o primeiro aniversário
const rotinaTxt = (G, ks, e) => {
  const k = ks[0], N = ks.length > 1 ? nomes(ks) : F(k);
  const x = B.partner();
  const fora = !br(G), pl = G.flags.plan && !fora;
  const doc = fora ? 'o pediatra' : pl ? 'o pediatra do plano' : 'o pediatra do posto';
  const vel = B.npcs('sogro').find(y => y.g === 'f') ? 'Sua sogra' : B.npcs('mae').find(y => !y.away) ? 'Sua mãe' : B.npcs('avo').find(y => y.g === 'f' && y.age < 100) ? 'Sua avó' : null;
  if (ks.length > 1) return fresh('rot_tw', [
    `Primeiro ano com ${oBebe(ks.map(z => z.g))}: quando um dormia, o outro acordava, numa escala tão perfeita que parecia combinada. A caderneta de vacinação veio em dobro, e o choro na vacina também.`,
    `Com ${oBebe(ks.map(z => z.g))} em casa, a rotina virou linha de produção: mamadeira, arroto, fralda, troca de bebê, repete. Você aprendeu a fazer tudo com um bebê em cada braço e o celular no queixo.`
  ]);
  return fresh('rot', [
    `Primeiro ano de ${N}: ${x ? `você e ${F(x)} dormiram em turnos, feito plantão de hospital` : 'você dormiu em parcelas de duas horas, feito boleto'}. A caderneta de vacinação ficou cheia de carimbos; ${N} chorou em todas as vacinas, e você, em quase todas.`,
    `Você aprendeu a diferença entre o choro de fome, o de sono e o de "só quero colo". ${cap(doc)} virou a pessoa mais importante da sua agenda, e você sabe o telefone de cor.`,
    `Dia de vacina ${fora ? 'no centro de saúde' : 'no posto'}: você segurou ${N} no colo, a enfermeira contou até três e aplicou no dois. ${N} perdoou em cinco minutos; você ainda não.`,
    `O primeiro ano de ${N} teve uma febre de madrugada, três idas ao pronto-socorro "só pra garantir" e um café que você nunca mais tomou quente.`,
    'Você descobriu que o barulho da tampa do pote de biscoito acorda qualquer bebê num raio de três cômodos, e que dá pra cochilar em pé na fila da farmácia.',
    vel && `${vel} curou o soluço de ${N} com um fiapo de linha vermelha colado na testa. Funcionou. A ciência ainda não explicou, e você parou de perguntar.`,
    `No primeiro ano de ${N}, você saiu de casa com a blusa do avesso onze vezes. Só avisaram em três.`,
    `${N} aprendeu a dormir a noite inteira numa terça-feira. Você acordou quatro vezes para conferir se estava tudo bem.`,
    `O primeiro ano de ${N} coube em uma mala: fralda, muda de roupa, chupeta, chupeta reserva e a chupeta que estava no chão.`,
    `Você inventou uma música para ${N} parar de chorar. Funcionou, e agora a casa toda canta aquilo sem perceber, até no elevador.`
  ]);
};
const niverTxt = (G, ks) => {
  const k = ks[0], N = ks.length > 1 ? nomes(ks) : F(k);
  if (preso(G)) return `Chegou uma carta: ${N} ${ks.length > 1 ? 'fizeram' : 'fez'} 1 ano. Veio uma foto com cobertura de bolo até a sobrancelha.`;
  if (away()) return `Notícia da Terra: ${N} ${ks.length > 1 ? 'fizeram' : 'fez'} 1 ano e ${ks.length > 1 ? 'assopraram' : 'assoprou'} a velinha olhando pra câmera, que é onde fica Marte, segundo a família.`;
  const tema = fresh('tema', ['fazendinha', 'circo', 'fundo do mar', 'safári', 'astronauta', 'jardim encantado']);
  if (ks.length > 1) { B.pay(P$(600)) || B.pay(P$(150)); return `${cap(oBebe(ks.map(z => z.g)))} fizeram 1 ano: dois bolos, porque ninguém aceitou dividir, e um parabéns cantado duas vezes, no ritmo de cada um.`; }
  if (G.lifestyle === 'luxo' && B.cash() >= P$(9000) * 3 && B.pay(P$(9000))) return `Festa de 1 ano de ${N} em buffet, tema ${tema}, com 120 convidados, dos quais ${N} reconheceu uns quatro. O álbum tem mais fotos dos adultos dançando que d${oP(k)} aniversariante.`;
  if (G.lifestyle !== 'simples' && B.cash() >= P$(1500) * 4 && B.pay(P$(1500))) return fresh('nivS', [
    `Festa de 1 ano de ${N} num salão alugado, tema ${tema}. ${N} aprendeu a bater palma bem na hora do parabéns e repetiu pelo resto da noite, para cada pessoa que chegava.`,
    `${N} fez 1 ano com salão, balão e tema ${tema}. Dormiu antes do parabéns. Vocês cantaram baixinho, em volta do carrinho.`,
    `Festa de 1 ano de ${N}, tema ${tema}: quarenta convidados, um bolo de dois andares e ${N} mais feliz com a caixa do presente que com o presente.`,
    `No primeiro aniversário de ${N}, com tema ${tema}, quem mais aproveitou a piscina de bolinhas foi um tio de 52 anos. ${N} ficou olhando da grade.`
  ]);
  B.pay(P$(250));
  return fresh('niv', [
    `${N} fez 1 ano! Bolo caseiro, brigadeiro de panela e a família cantando parabéns desafinada. No ensaio de foto com o bolo, ${N} olhou pro bolo, olhou pra você e preferiu comer o guardanapo.`,
    `Depois de doze "mesversários" com foto temática (teve até ${N} de abacaxi), chegou o primeiro aniversário de verdade: bolo em casa, parabéns e a velinha apagada com um espirro.`,
    `${N} fez 1 ano com festa no quintal: bexiga, cachorro-quente e ${N} dormindo no colo de quem estava mais perto da caixa de som.`
  ]);
};
const adaptTxt = (G, ks) => {
  const k = ks[0];
  if (ks.length > 1) return `Um ano de ${nomes(ks)} em casa: já tem briga pelo controle remoto, lugar fixo no sofá e um desenho da família inteira na porta da geladeira. Você está no meio.`;
  return fresh('adapt', [
    `Um ano de ${F(k)} em casa: ${ele(k)} já sabe onde fica o pote de biscoito, já tem lugar fixo no sofá e já te chama de ${g('pai', 'mãe')} sem pensar. Na primeira vez, você fingiu que era cisco no olho.`,
    `O primeiro ano em família teve noite de pesadelo, uma birra histórica no mercado e, no fim, ${F(k)} desenhando a família inteira na porta da geladeira, com você no meio.`,
    `${F(k)} completou um ano em casa, e a data virou festa: bolo, vela e o "aniversário de chegada" no calendário da família.`
  ]);
};
const primeiroAno = (G, s, cheio) => {
  const due = s.b.filter(e => G.year >= e.y + 1);
  if (!due.length) return;
  s.b = s.b.filter(e => G.year < e.y + 1);
  const grupos = {};
  for (const e of due) { const key = `${e.y}_${e.t}`; (grupos[key] = grupos[key] || []).push(e); }
  let n = 0;
  for (const key of Object.keys(grupos)) {
    const es = grupos[key].filter(e => G.year === e.y + 1);
    const ks = es.map(e => npc(e.id)).filter(k => k && k.alive && !k.away && k.rel === 'filho');
    if (!ks.length || n >= 2) continue;
    const bebe = es[0].t === 'n' || es[0].a0 <= 1;
    if (bebe) {
      if (!preso(G) && !away() && !cheio) { B.log(rotinaTxt(G, ks, es[0])); B.stat('hea', -B.rand(1, 3)); B.stat('hap', 1); n++; }
      const um = ks.filter(k => k.age === 1);
      if (um.length && n < 2) { G.gv.nvY = G.year; B.log(niverTxt(G, um), 'good', n && { com: 1 }); B.stat('hap', B.rand(2, 4)); um.forEach(k => B.bond(k, 3)); n++; }
    } else if (!preso(G) && !away()) {
      B.log(adaptTxt(G, ks), 'good'); B.stat('hap', B.rand(2, 4)); ks.forEach(k => B.bond(k, 4)); n++;
    }
  }
};
B.on('year', G => {
  if (!G || G.dead || !G.me || !G.gv) return;
  const s = st(G);
  try {
    const p = s.p;
    if (s.b.length) { const n0 = (G.log[G.log.length - 1] || { items: [] }).items.length; primeiroAno(G, s, !!(p && G.year > p.y && !p.q)); if ((G.log[G.log.length - 1] || { items: [] }).items.length > n0) s.fy = G.year; }
    const ge = p && gestante(p);
    // quem gestava morreu antes do ano do parto: a gravidez sai de cena em silêncio (o luto já foi para o diário)
    if (p && ge && !ge.alive && (ge.deathYear == null || ge.deathYear < G.year)) s.p = null;
    else if (p && G.year > p.y) {
      if (p.q && p.q < G.year) nascerAuto(G, p, 'perdido');
      else if (!p.q) { resumo(G, p); parto(G, p); }
    }
    if (s.ad && G.year >= s.ad.d) {
      if (preso(G)) { s.ad = null; B.log(`A Vara da Infância suspendeu a sua habilitação para adoção enquanto você estiver pres${o()}. O quarto vai ter que esperar.`, 'bad'); }
      else if (away()) s.ad.d = G.year + 1;
      else chegada(G, s);
    }
  } catch (e) { console.error('gv ano', e); }
}, 55);
B.on('newLife', G => { if (G) G.gv = null; }, 60);

// ======================================================================
// 8. EVENTOS DA GESTAÇÃO (diário, no ano do parto, um por ano): o palpite da sogra e o desejo
// ======================================================================
const pendente = G => { const p = preg(G); return p && p.q === G.year ? p : null; };
B.ev({ id: 'gv_sogra_barriga', min: 18, max: 70, p: 0.45, icon: '👵',
  cond: G => { const p = pendente(G), s = G.gv; return !!p && !p.sg && s.ey !== G.year && s.fy !== G.year && !preso(G) && !away() && !!palpiteira(p); },
  setup: G => { const p = pendente(G), pl = p && palpiteira(p); return p && pl ? { p, pl } : null; },
  fx: (G, c) => {
    const p = c.p, s = st(G); s.ey = G.year;
    const chute = B.chance(0.5) ? 'm' : 'f'; p.sg = chute;
    const barriga = p.g === 'eu' ? 'da sua barriga' : `da barriga de ${gesN(p)}`;
    const cw = chute === 'f' ? 'menina' : 'menino', mov = chute === 'f' ? 'girou em círculo' : 'balançou de um lado pro outro';
    if (p.k === 2 && p.sx.length === 1) {
      if (p.sx[0] === chute) return `${c.pl.N} jura que sabia antes do ultrassom: pendurou a aliança num fio em cima ${barriga}, o pêndulo ${mov} e "deu ${cw}". Agora ninguém tira isso da cabeça dela.`;
      return `${c.pl.N} pendurou a aliança num fio em cima ${barriga}: o pêndulo ${mov}, então "é ${cw}". O ultrassom disse o contrário. Ela respondeu que ultrassom "também erra".`;
    }
    return `${c.pl.N} fez o teste da aliança no fio, em cima ${barriga}: o pêndulo ${mov}, então "é ${cw}". Ela apostou um pudim.`;
  }
});
B.ev({ id: 'gv_desejo', min: 18, max: 70, p: 0.45, once: false, icon: '🍓',
  cond: G => { const p = pendente(G), s = G.gv; return !!p && !p.ds && s.ey !== G.year && s.fy !== G.year && !preso(G) && !away(); },
  setup: G => { const p = pendente(G); return p ? { p } : null; },
  fx: (G, c) => {
    const p = c.p, s = st(G); s.ey = G.year; p.ds = 1;
    const ge = gestante(p); if (ge) B.bond(ge, 2);
    return p.g === 'eu' ? desejoEu(G, p) : p.g === 'par' ? desejoPar(G, p) : desejoBs(G, p);
  }
});

// ======================================================================
// 9. MENUS: Pessoas (topo) e a tela do par / de quem gesta
// ======================================================================
B.addMenu('people', { id: 'gv', order: 9, min: 16, top: true,
  cond: G => !!(G.gv && (preg(G) || G.gv.ad)),
  item: G => { const p = preg(G), out = []; if (p) out.push(itemGrav(G, p)); if (G.gv.ad) out.push(itemAdoc(G, G.gv.ad)); return out; }
});
B.addMenu('person', { id: 'gv_par', order: 26, min: 16,
  cond: (G, x) => { const p = preg(G); return !!(p && x && x.alive && (x.id === p.gid || x.id === p.oid)); },
  item: (G, x) => { const p = preg(G); return { icon: p.g === 'bs' ? '🤝' : '🤰', t: 'Bebê a caminho', s: `Nasce em ${p.y + 1} · ${sexoTxt(p).toLowerCase()}`, go: true, fn: () => UI().push(viewGrav) }; }
});

// para QA: força estados (não usado pelo jogo)
GV._qa = { descobrir: (other, planned, proc) => descobrir(B.G, other, planned, proc), partoDef: () => partoDef(B.G, preg()), nascerAuto: () => nascerAuto(B.G, preg()), chegada: () => chegada(B.G, st()), enfileirar: (other, pf) => enfileirar(B.G, other, { pf }), licenca: (k) => licenca(B.G, k, preg()), regime: () => regime(B.G) };

})();
