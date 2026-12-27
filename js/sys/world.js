/* BoboLife — mundo: notícias, calendário, heranças */
'use strict';
(function () {
const B = window.B;
const W = B.sys.world = {};
// kids2 (filhos que crescem) controla a dívida dos filhos: um empréstimo por vez, devolvido ou perdoado em até 4 anos
const K2 = () => (B.sys && B.sys.kids2) || null;
const deve = k => !!(K2() && K2().owes(k));
// pedido de dinheiro de filho: no máximo um a cada 5 anos somando todos os eventos (o empréstimo do kids2 também conta)
const pedidoLivre = G => { const y = G.flags.fil_pede_y; if (typeof y === 'number' && G.year - y < 5) return false; return !B.kids().some(k => k.kd && k.kd.m && k.kd.m.emprestimo != null && G.year - k.kd.m.emprestimo < 5); };

// ---------- ritmo: cooldown e teto por vida dos eventos repetíveis, popups do ano ----------
// B.evCap(def, { cd, max, tema, tcd }): cd = anos entre disparos; max = disparos na vida; tema = família de eventos
// parecidos (obra, bingo...) que dividem um cooldown de tcd anos. Guarda o ano/contagem em G.flags (save antigo começa do zero).
B.evCap = (d, o = {}) => {
  if (!d || d._cap) return d;
  const c0 = d.cond, s0 = d.setup, kc = d.id + '_cd', kn = d.id + '_n', kt = o.tema ? 'tema_' + o.tema : null, tcd = o.tcd || o.cd || 1;
  d.once = false; d._cap = true;
  d.cond = G => {
    const f = G.flags;
    if (o.cd && f[kc] != null && G.year - f[kc] < o.cd) return false;
    if (o.max && (f[kn] || 0) >= o.max) return false;
    if (kt && f[kt] != null && G.year - f[kt] < tcd) return false;
    return !c0 || c0(G);
  };
  d.setup = G => {
    const c = s0 ? s0(G) : {};
    if (c) { const f = G.flags; f[kc] = G.year; f[kn] = (f[kn] || 0) + 1; if (kt) f[kt] = G.year; }
    return c;
  };
  return d;
};
B.evCapId = (id, o) => B.evCap(B.EVENTS.find(e => e.id === id), o);
// frase ainda não usada nesta vida (recomeça quando acabam): G.wtx = { chave: [índices usados] }
B.freshPick = (k, arr) => {
  const G = B.G; if (!G || !arr.length) return B.pick(arr);
  const s = G.wtx && typeof G.wtx === 'object' ? G.wtx : (G.wtx = {});
  const u = Array.isArray(s[k]) ? s[k] : (s[k] = []);
  let idx = arr.map((_, i) => i).filter(i => !u.includes(i));
  if (!idx.length) { u.splice(0, u.length - (arr.length < 2 ? 0 : Math.max(1, Math.floor(arr.length / 3)))); idx = arr.map((_, i) => i).filter(i => !u.includes(i)); } // ao recomeçar, o último terço que saiu espera a vez
  const i = B.fresco ? B.fresco(k, idx) : B.pick(idx); // com o diário (diario.js), evita também o que saiu nas últimas vidas
  u.push(i); return arr[i];
};
// ---------- gênero ----------
// plural de "você + pessoa": feminino só quando as duas são mulheres (juntas, as duas, noivas); senão, masculino
if (!B.gpar) B.gpar = (p, m, f) => (B.G && B.G.me && B.G.me.g === 'f' && p && p.g === 'f' ? f : m);
// dupla de NPCs (a e b): feminino só se as duas forem mulheres
if (!B.gpar2) B.gpar2 = (a, b, m, f) => (a && b && a.g === 'f' && b.g === 'f' ? f : m);
// resolve "(a)", "(ã)", "(a)" de -ês/-r e "Papai/Mamãe" pelo gênero do jogador (para conquistas e títulos da vida atual)
if (!B.gx) B.gx = s => String(s == null ? '' : s)
  .replace(/(\p{L}+)ão\(ã\)/gu, (m0, r) => r + B.g('ão', 'ã'))
  .replace(/(\p{L}+)ês\(a\)/gu, (m0, r) => r + B.g('ês', 'esa'))
  .replace(/(\p{L}+)o\(a\)/gu, (m0, r) => r + B.g('o', 'a'))
  .replace(/(\p{L}+)r\(a\)/gu, (m0, r) => r + B.g('r', 'ra'))
  .replace(/(\p{Lu}\p{Ll}+)\/(\p{Lu}\p{Ll}+)/gu, (m0, a, b) => B.g(a, b));
// conta os popups do ano (eventos, sistemas e retrospectiva) para os sistemas opcionais não empilharem
const pop0 = B.popup;
B.popup = def => { const G = B.G; if (G && G.yr && !G.dead) G.yr.npop = (G.yr.npop || 0) + 1; return pop0(def); };
W.retroYear = (G = B.G) => !!(G && G.me && G.me.age >= 10 && G.me.age % 10 === 0 && !(B.meta && B.meta.settings && B.meta.settings.fast));
W.popsYear = (G = B.G) => (G && G.yr && G.yr.npop) || 0;
// metas e ZapZap urgente desistem quando o ano já tem retrospectiva e 2 popups, ou já tem 3 popups
B.anoCheio = (G = B.G) => { const n = W.popsYear(G); return n >= 3 || (n >= 2 && W.retroYear(G)); };

// manchete do ano (as sem efeito não se repetem na mesma vida)
const newsKey = n => String(n.t || '').slice(0, 40);
B.on('year', G => {
  const seen = new Set(Array.isArray(G.newsSeen) ? G.newsSeen : []);
  let pool = B.NEWS.filter(n => { try { return !n.cond || n.cond(G); } catch (e) { return false; } });
  if (!pool.length) return;
  const nova = pool.filter(n => n.fx || !seen.has(newsKey(n)));
  if (nova.length) pool = nova; else G.newsSeen = [];
  const n0 = B.pickW(pool, x => x.p ?? 1), irm = n0.fx && B.fresco ? pool.filter(x => x.fx && String(x.fx) === String(n0.fx)) : []; // mesmo efeito: sai a manchete que faz mais vidas que não sai
  const n = irm.length > 1 ? Object.assign({}, n0, { t: (k => irm.find(x => newsKey(x) === k) || n0)(B.fresco('news', irm.map(newsKey))).t }) : n0;
  G.news = { year: G.year, t: n.t };
  if (!n.fx) { G.newsSeen = (Array.isArray(G.newsSeen) ? G.newsSeen : []).concat(newsKey(n)).slice(-150); }
  if (n.fx) { try { n.fx(G); } catch (e) { console.error(e); } }
  // no diário enxuto, manchete sem efeito fica só na faixa do topo (G.news)
  if (G.me.age >= 8 && (n.fx || !B.enxuto())) B.log('📰 ' + n.t);
}, 3);

// herança quando parentes morrem
B.onNpcDeath = (p, cause) => {
  const G = B.G;
  if (['mae', 'pai', 'avo', 'conjuge', 'tio'].includes(p.rel) && (p.money || 0) > 0) {
    let share = p.rel === 'conjuge' ? 1 : p.rel === 'avo' ? 0.15 : p.rel === 'tio' ? (B.chance(0.2) ? 0.3 : 0) : 1 / Math.max(1, B.npcs('irmao').filter(x => !(x.rlHalf && p.rel === 'mae')).length + 1 + (p.rel === 'pai' || p.rel === 'mae' ? (B.parents().length ? 1 : 0) : 0));
    if (p.bond < 20 && p.rel !== 'conjuge') share *= 0.2;
    const v = Math.round(p.money * share * 0.92 * Math.max(1, (G.cpi || 1) / (p.cpiAt || 1))); // dinheiro do NPC acompanha a inflação desde que ele surgiu
    // na mesma hora: a herança sai logo abaixo da morte no diário (antes vinha num setTimeout, depois de tudo)
    if (v >= B.price(100)) { // R$ 2 de herança não passam por cartório
      B.money(v);
      B.log(`Você herdou ${B.fmt(v)} ${B.gp(p, 'do seu', 'da sua')} ${B.relName(p).toLowerCase()} ${B.first(p)}.`, 'good');
      if (v > B.price(1e6)) B.memory(`Herdou ${B.fmt(v)}`, '💰');
    }
  }
  if (p.rel === 'conjuge') G.flags.widowed = true;
};

// datas do calendário
// Copa: fala da seleção do jogador (SP.selecao). Brasileira: w_copa / quiz_copa_fora. Outra: selCopa / selFora (= G.year), lidas em special.js
B.on('year', G => {
  const a = G.me.age;
  const longe = !!G.prison || B.away(); // preso ou em Marte: sem telão da padaria nem santinho
  const SPx = B.sys.special, se = SPx && SPx.selecao ? SPx.selecao(G) : { br: true };
  // quem grita com a TV: o tio (se existe um vivo, ou ainda é jovem), senão o cunhado ou o vizinho
  const tioV = B.npcs('tio').some(p => !p.away), gritao = tioV || a < 50 ? 'seu tio' : B.npcs('sogro').length || B.spouse() ? 'seu cunhado' : 'o vizinho';
  if (G.year % 4 === 2 && a >= 18 && !longe && !se.br) {
    if (G.flags.selCopa !== G.year && G.flags.selFora !== G.year) {
      if (G.flags.w_copa !== G.year && B.chance(0.15)) { G.flags.selCopa = G.year; G.flags.quiz_copa_fora = G.year; B.stat('hap', 8); const N = se.n.toUpperCase(); B.log(B.freshPick('copa_fora', [`🏆 A ${N} É CAMPEÃ DA COPA DO MUNDO! ${se.flag} Você comemorou até as 4 da manhã.`, `🏆 A ${N} GANHOU A COPA! ${se.flag} A rua inteira buzinou, e você buzinou junto, com a boca.`, `🏆 ${N}, CAMPEÃ DO MUNDO! ${se.flag} Você abraçou uma pessoa que nunca tinha visto e que, por uns dez minutos, foi da família.`, `🏆 A TAÇA É DA ${N}! ${se.flag} No dia seguinte ninguém trabalhou direito, nem quem chegou no horário.`]), 'good'); }
      else if (G.flags.w_copa === G.year || B.chance(0.5)) { G.flags.selFora = G.year; const q = B.cap(gritao); B.cor({ k: 'copa', p: 2, fn: () => B.pick([`A ${se.n} ${se.flag} caiu nas quartas de final da Copa. Luto nacional por 3 dias.`, `A ${se.n} ${se.flag} perdeu nos pênaltis na Copa. ${q} culpou o técnico.`, `A ${se.n} ${se.flag} se despediu da Copa na fase de grupos. Você jura que foi o juiz.`]) }); }
    }
  }
  if (G.year % 4 === 2 && a >= 18 && !longe && se.br) {
    if (G.flags.w_copa !== G.year && G.flags.quiz_copa_fora !== G.year) {
      if (B.chance(0.18)) { G.flags.w_copa = G.year; B.stat('hap', 8); B.log(B.freshPick('copa_win', [
        '🏆 O BRASIL É CAMPEÃO DA COPA DO MUNDO! Buzinaço na rua até as 4 da manhã!',
        '🏆 É CAMPEÃO! O Brasil levantou a taça e o bairro inteiro saiu de pijama pra rua, batendo panela de alegria.',
        '🏆 O BRASIL É CAMPEÃO DO MUNDO! Você abraçou três desconhecidos, um poste e o dono da padaria, nessa ordem.',
        '🏆 TAÇA NA MÃO! A final foi nos pênaltis, você assistiu de olho fechado e só abriu com o grito da rua inteira.',
        '🏆 O Brasil é campeão da Copa! A carreata passou na sua rua três vezes, e nas três você estava em cima do carro.',
        '🏆 O BRASIL É CAMPEÃO DA COPA! O vizinho que nunca te deu bom-dia te levantou no colo. Na segunda-feira, voltou a não dar bom-dia.',
        '🏆 O Brasil é campeão da Copa do Mundo! O gol do título saiu no último minuto, e o seu grito chegou na rua de baixo antes do replay.',
        '🏆 O BRASIL É CAMPEÃO DA COPA! Decretaram ponto facultativo, mas o país já estava facultando desde a semifinal.',
        '🏆 O BRASIL É CAMPEÃO DA COPA! Nasceram onze crianças com o nome do goleiro no hospital mais próximo. Duas eram meninas.',
        '🏆 O Brasil ganhou a Copa! Alguém tocou o hino de panela, da janela, e o prédio da frente respondeu a segunda parte.',
        '🏆 O BRASIL É CAMPEÃO DO MUNDO! Você tinha apostado contra, por superstição. Nunca ficou tão feliz de perder um engradado.',
        '🏆 É CAMPEÃO! Na hora do gol faltou luz no bairro. Vocês comemoraram pelo grito do bairro do lado.',
        '🏆 O Brasil é campeão da Copa! A rua pintada em maio vai ficar assim até a tinta desistir.',
        '🏆 O BRASIL É CAMPEÃO DA COPA! O feriado durou três dias e, no quarto, ninguém lembrava a senha do computador.'
      ]), 'good'); }
      else if (B.chance(0.5)) { G.flags.quiz_copa_fora = G.year; B.cor({ k: 'copa', p: 2, fn: () => B.freshPick('copa_out', [
        'A Seleção caiu nas quartas de final da Copa. O país inteiro de luto por 3 dias.',
        `O Brasil perdeu nos pênaltis na Copa. ${B.cap(gritao)} culpou o técnico.`,
        'Copa do Mundo! O bairro inteiro parou pra ver o jogo no telão da padaria.',
        'O Brasil caiu na semifinal. A rua pintada de verde e amarelo ficou lá, desbotando em silêncio, até o fim do ano.',
        'Eliminação na Copa com gol no último minuto. Você desligou a TV e ficou olhando pra parede como quem perdeu um parente.',
        'A Seleção caiu cedo na Copa e o álbum de figurinhas ficou com três páginas vazias. Você completou mesmo assim, por honra.',
        'O Brasil saiu da Copa. A moça da padaria tirou as bandeirinhas uma por uma, bem devagar, e vendeu sonho pela metade do preço.',
        'O Brasil caiu nas oitavas. A TV comprada em dez vezes para a Copa ainda tem nove.',
        'Copa do Mundo: a Seleção perdeu para um país que você teve que procurar no mapa. Agora você sabe onde fica.',
        'O Brasil foi eliminado da Copa. Na segunda, cento e tantos milhões de técnicos voltaram ao trabalho anterior.',
        'A Seleção caiu na Copa com um gol contra. O zagueiro pediu desculpas à mãe, em rede nacional.'
      ]) }); }
    }
  }
  const eleitor = G.country === 'BR' && !longe; // calendário eleitoral brasileiro: só quem está aqui e solto
  if (eleitor && G.year % 4 === 2 && a >= 16 && B.chance(0.6)) B.cor({ k: 'eleicao', p: 1, fn: () => B.freshPick('eleicao', [
    'Ano de eleição: seu grupo da família virou um campo de batalha.',
    'Você votou e ganhou um adesivo "Eu votei". Cidadania!',
    `Teve debate na TV e ${gritao} gritou com a televisão.`,
    'Ano de eleição: o horário eleitoral interrompeu a novela bem no capítulo do casamento. A rua inteira reclamou junto.',
    'Você foi votar e encontrou metade da sua turma de escola na fila da seção. Ninguém mudou nada, só o cabelo.',
    'Eleição presidencial: a apuração virou programa de família, com pipoca, palpite e uma tia que torcia pelos dois lados.',
    'Ano eleitoral: um santinho grudou no seu sapato e foi com você até em casa. Você ainda não sabe quem era o candidato.'
  ]) });
  if (eleitor && a >= 16 && a < 70 && G.year % 4 === 0 && B.chance(0.3)) B.cor({ k: 'eleicao', p: 1, fn: () => B.freshPick('eleicao_mun', [
    'Eleições municipais: um candidato a vereador te deu um santinho com a cara dele de terno.',
    'Eleições municipais: o candidato a prefeito tomou café na padaria da esquina só pra tirar foto. Nem pagou o pão.',
    'Eleições municipais: um carro de som com o jingle de um vereador passou tantas vezes que você aprendeu a letra sem querer.',
    'Eleições municipais: o candidato a vereador da sua rua prometeu consertar o buraco da esquina. O buraco já virou ponto de referência.'
  ]) });
}, 4);

// eventos centrais do motor
// quem estuda ou trabalha não some um ano no quartel: faz o Tiro de Guerra nos fins de semana
const tiroGuerra = () => { const G = B.G; const c = G.career || {}; return G.job ? 'O trabalho' : c.fb || c.act || (c.music && !c.music.kid) ? 'A carreira' : ['facul', 'tecnico', 'medio'].includes(G.edu.stage) ? 'Os estudos' : ''; };
B.ev({
  id: 'w_alistamento', min: 18, max: 18, p: 1, cond: G => G.me.g === 'm' && G.country === 'BR', icon: '🎖️', title: 'Alistamento militar',
  text: 'Você completou 18 anos e precisa se alistar no Exército, como manda a lei.',
  choices: [
    { t: 'Torcer pela dispensa', fx: () => { if (B.chance(0.85)) return 'Você foi dispensado por "excesso de contingente". Ganhou um certificado e foi pra casa.'; B.setFlag('militar'); B.stat('hea', 6); B.stat('hap', -6); return tiroGuerra() ? `Você foi convocado para o Tiro de Guerra: instrução nos fins de semana, cabelo raspado e acordar às 5h no sábado. ${tiroGuerra()} continua${tiroGuerra() === 'Os estudos' ? 'm' : ''}.` : 'Você foi convocado! Um ano de quartel, cabelo raspado e acordar às 5h.'; } },
    { t: 'Querer servir', fx: () => { B.setFlag('militar'); B.stat('hea', 8); B.stat('karma', 2); B.skill('luta', 8); B.memory('Serviu o Exército', '🎖️'); return tiroGuerra() ? `Você serviu no Tiro de Guerra, nos fins de semana, sem largar o resto (${tiroGuerra().toLowerCase()} continua${tiroGuerra() === 'Os estudos' ? 'm' : ''}). Aprendeu a arrumar a cama em 30 segundos.` : 'Você serviu o Exército por um ano. Aprendeu a arrumar a cama em 30 segundos.'; } }
  ]
});
B.ev({
  id: 'w_meiaidade', min: 42, max: 52, p: 0.15, cond: G => G.evDone.a_crise_meia_idade == null, icon: '🏍️', title: 'Crise de meia-idade',
  text: 'Você acordou e percebeu que tem mais passado que futuro. Bateu a crise de meia-idade.',
  choices: [
    { t: 'Comprar uma moto esportiva', fx: () => { const c = B.price(85000); if (!B.pay(c)) return { t: 'Você queria uma moto, mas comprou um capacete e ficou nisso.', c: 'bad' }; B.addItem({ kind: 'carro', name: 'Moto da crise', icon: '🏍️', value: c, price: c, cond: 100 }); B.stat('hap', 12); return { t: 'Você comprou uma moto esportiva e uma jaqueta de couro. Sentiu-se com 25 anos.', c: 'good' }; } },
    { t: 'Fazer um mochilão', fx: () => { B.stat('hap', 14); B.incFlag('trips'); return { t: 'Você fez um mochilão pela América do Sul e postou 900 fotos.', c: 'good' }; } },
    { t: 'Fazer terapia e aceitar', fx: () => { B.stat('hap', 6); B.stat('int', 2); return 'Você aceitou a passagem do tempo com serenidade. Que maturidade!'; } },
    { t: 'Pintar o cabelo de azul', fx: () => { B.stat('look', B.rand(-5, 5)); B.stat('hap', 8); const k = B.kids(); return `Você pintou o cabelo de azul. ${k.length === 1 ? B.gp(k[0], 'Seu filho finge', 'Sua filha finge') : k.length ? 'Seus filhos fingem' : 'Seus amigos fingem'} que não te conhece${k.length === 1 ? '' : 'm'}.`; } }
  ]
});
// "não conta pros seus pais": só para quem está presente (pai ausente não conta)
const praPais = () => { const ps = B.parents().filter(p => !p.away), m = ps.some(p => p.rel === 'mae'), pa = ps.some(p => p.rel === 'pai'); return m && pa ? 'pros seus pais' : m ? 'pra sua mãe' : pa ? 'pro seu pai' : 'pra ninguém'; };
B.evCap(B.ev({
  id: 'w_presente_avo', min: 4, max: 17, p: 0.07, once: false, setup: () => { const a = B.npcs('avo').filter(p => p.bond > 40); return a.length ? { a: B.pick(a) } : null; }, icon: '👵',
  fx: (G, c) => { const v = B.price(B.rand(20, 200)); B.money(v); B.bond(c.a, 2); const q = `${B.gp(c.a, 'Seu avô', 'Sua avó')} ${B.first(c.a)}`; return { t: B.pick([
    `${q} te deu ${B.fmt(v)} escondido e disse "não conta ${praPais()}".`,
    `${q} enfiou ${B.fmt(v)} dobradinho no seu bolso na hora da despedida, com uma piscadela de agente secreto.`,
    `${q} te deu ${B.fmt(v)} "pra comprar um docinho". Dava pra comprar a doceria.`
  ]), c: 'good' }; }
}), { max: 4, cd: 2 });
B.ev({
  id: 'w_namoro_pede_morar', min: 20, max: 60, p: 0.12, setup: () => { const p = B.partner(); return p && p.rel === 'namorado' && p.together >= 1 && p.bond > 60 && !p.livesWith && (p.together < 4 || B.sys.home.where(B.G) === 'pais') ? { p } : null; }, icon: '📦', title: 'Morar junto?',
  text: (G, c) => `${B.first(c.p)} perguntou se vocês não deveriam morar ${B.g('juntos', c.p.g === 'f' ? 'juntas' : 'juntos')}.`,
  choices: [
    { t: 'Bora!', fx: (G, c) => { B.bond(c.p, 12); B.stat('hap', 8); c.p.livesWith = true; return { t: `Você e ${B.first(c.p)} foram morar ${B.g('juntos', c.p.g === 'f' ? 'juntas' : 'juntos')}. A briga pela tampa da pasta de dente começou.`, c: 'good' }; } },
    { t: 'Ainda é cedo', fx: (G, c) => { B.bond(c.p, -10); return { t: `${B.first(c.p)} ficou chatead${B.gp(c.p, 'o', 'a')}.`, c: 'bad' }; } }
  ]
});
B.ev({
  id: 'w_traicao_descoberta', min: 16, max: 90, p: 0.25, once: false, setup: () => { const am = B.npcs('amante')[0], pt = B.partner(); return am && pt ? { am, pt } : null; }, icon: '😱', dx: 'O flagra da traição', title: 'Flagra!',
  text: (G, c) => `${B.first(c.pt)} descobriu seu caso com ${B.first(c.am)}!`,
  choices: [
    { t: 'Implorar perdão', fx: (G, c) => { if (B.chance(c.pt.bond / 140)) { B.bond(c.pt, -30); c.am.rel = 'ex'; return { t: `${B.first(c.pt)} te perdoou, mas vai olhar seu celular para sempre.`, c: 'bad' }; } c.pt.rel = c.pt.rel === 'conjuge' ? 'excon' : 'ex'; if (c.pt.rel === 'excon' && !c.pt.prenup) { const l = Math.round(Math.max(0, G.money) * 0.5); B.money(-l); } B.stat('hap', -15); return { t: `${B.first(c.pt)} terminou com você e contou pra família inteira.`, c: 'bad big' }; } },
    { t: 'Assumir o caso', fx: (G, c) => { c.pt.rel = c.pt.rel === 'conjuge' ? 'excon' : 'ex'; c.am.rel = 'namorado'; c.am.together = 0; B.stat('karma', -8); return { t: `Você assumiu ${B.first(c.am)}. ${B.first(c.pt)} jogou suas roupas pela janela.`, c: 'bad' }; } }
  ]
});
B.ev({
  id: 'w_conjuge_trai', min: 20, max: 90, p: 0.3, setup: () => { const p = B.spouse(); return p && p.cheating ? { p } : null; }, icon: '💔', dx: 'A traição que você descobriu', title: 'Descoberta',
  text: (G, c) => `Você descobriu que ${B.first(c.p)} estava te traindo com ${B.pick(['o personal trainer', 'a vizinha', 'um colega de trabalho', 'o ex', 'alguém do Bobinder'])}.`,
  choices: [
    { t: 'Pedir divórcio', fx: (G, c) => { c.p.rel = 'excon'; B.stat('hap', -12); c.p.cheating = false; if (!c.p.prenup && c.p.money > 0) { const v = Math.round(c.p.money * 0.5); B.money(v); c.p.money -= v; return { t: `Você se divorciou e ficou com ${B.fmt(v)} na partilha.`, c: 'bad' }; } return { t: 'Você se divorciou. Página virada.', c: 'bad' }; } },
    { t: 'Perdoar', fx: (G, c) => { c.p.cheating = false; B.bond(c.p, 10); B.stat('hap', -8); return 'Vocês fizeram terapia de casal e decidiram tentar de novo.'; } },
    { t: 'Se vingar nas redes', fx: (G, c) => { const p = c.p; B.followers(B.rand(100, 5000)); B.stat('karma', -3); p.rel = 'excon'; B.bond(p, -40); let lost = 0; if (!p.prenup && G.money > 0) { lost = Math.round(G.money * 0.5); B.money(-lost); p.money = (p.money || 0) + lost; } B.incFlag('divorces'); B.memory('Divorciou-se de ' + B.first(p), '📄', p.id); return 'Você expôs tudo numa sequência de 47 posts. Viralizou. Você se divorciou com plateia.' + (lost ? ' Na partilha, foram ' + B.fmt(lost) + '.' : ''); } }
  ]
});
B.ev({
  id: 'w_filho_pede_dinheiro', min: 40, max: 95, p: 0.12, once: false, cond: G => pedidoLivre(G), setup: G => { const k = B.kids().filter(k => k.age >= 18 && !deve(k)); if (!k.length || !pedidoLivre(G)) return null; G.flags.fil_pede_y = G.year; return { k: B.pick(k) }; }, icon: '💸', title: 'Ajuda financeira',
  text: (G, c) => `${B.first(c.k)} pediu ${B.fmt(B.price(8000))} emprestados para ${B.pick(['abrir uma hamburgueria artesanal', 'pagar o aluguel atrasado', 'fazer um curso de coach', 'comprar um carro usado', 'investir em criptomoeda (ai, ai)'])}.`,
  choices: [
    { t: 'Emprestar', fx: (G, c) => { if (!B.pay(B.price(8000))) return { t: 'Você não tinha esse dinheiro.', c: 'bad' }; B.bond(c.k, 15); B.npcCash(c.k, B.price(8000)); if (K2()) K2().lend(c.k, B.price(8000)); return { t: `${B.first(c.k)} ficou muito grat${B.gp(c.k, 'o', 'a')}. Devolver? Talvez.`, c: 'good' }; } },
    { t: 'Negar', fx: (G, c) => { B.bond(c.k, -12); return { t: `${B.first(c.k)} disse que você nunca apoia os sonhos ${B.gp(c.k, 'dele', 'dela')}.`, c: 'bad' }; } }
  ]
});
B.ev({
  id: 'w_idoso_tecnologia', min: 70, max: 120, p: 0.05, once: false, icon: '📱',
  fx: () => B.pick([`Você mandou "bom dia" com uma imagem de flores para ${B.rand(9, 31)} grupos.`, 'Você fez uma chamada de vídeo só pra perguntar como se liga a câmera do celular.', 'Você compartilhou que limão cura tudo. À tarde compartilhou que limão faz mal. Os dois foram muito elogiados.', 'Você aprendeu a mandar figurinha. O grupo da família pediu uma reunião.', 'Você digitou "COMO FAZ PRA PESQUISAR" no Bobogle.'])
});
B.ev({
  id: 'w_pais_idosos', min: 30, max: 70, p: 0.08, once: false, setup: () => { const p = B.parents().filter(x => x.age >= 75 && !x.away); return p.length ? { p: B.pick(p) } : null; }, icon: '👴', title: 'Pais idosos',
  text: (G, c) => `${B.gp(c.p, 'Seu pai', 'Sua mãe')}, ${B.first(c.p)}, está com ${c.p.age} anos e precisa de cuidados.`,
  choices: [
    { t: 'Levar para morar comigo', fx: (G, c) => { B.bond(c.p, 20); B.stat('karma', 6); B.stat('hap', -3); c.p.hea = B.clamp(c.p.hea + 10); return { t: `${B.first(c.p)} veio morar com você. Agora tem novela no volume máximo todo dia.`, c: 'good' }; } },
    { t: 'Pagar uma cuidadora', fx: (G, c) => { const v = B.price(30000); if (!B.pay(v)) return { t: 'Você não teve como pagar.', c: 'bad' }; B.bond(c.p, 8); c.p.hea = B.clamp(c.p.hea + 8); return { t: `Você contratou uma cuidadora para ${B.first(c.p)} (${B.fmt(v)}/ano).`, c: 'good' }; } },
    { t: 'Casa de repouso', fx: (G, c) => { B.bond(c.p, -15); B.stat('karma', -3); return `${B.first(c.p)} foi para uma casa de repouso e reclama da gelatina.`; } }
  ]
});
B.ev({
  id: 'w_reencontro_turma', min: 35, max: 60, p: 0.06, cond: G => !B.flag('dropout') && B.eduLevel() >= 2 && G.evDone.a_reencontro_turma == null && G.evDone.rl_reencontro_turma == null && !(B.sys.exterior && B.sys.exterior.imig(G)), setup: G => (G.evDone.a_reencontro_turma != null || G.evDone.rl_reencontro_turma != null ? null : {}), icon: '🎓', title: 'Reencontro da turma',
  text: () => `Seus colegas de escola organizaram um reencontro de ${Math.max(15, Math.round((B.age() - 18) / 5) * 5)} anos de formatura.`,
  choices: [
    { t: 'Ir e se exibir', fx: G => { const rich = B.netWorth() > B.price(2e6); B.stat('hap', rich ? 10 : -4); return rich ? { t: 'Você chegou de carro importado e todo mundo quis seu contato. Vingança servida fria.', c: 'good' } : { t: 'Todo mundo estava mais bem-sucedido que você. Até o que comia cola.', c: 'bad' }; } },
    { t: 'Ir de boa', fx: () => { const p = B.newNpc({ rel: 'amigo', age: B.age() + B.rand(-1, 1), bond: 60 }); B.stat('hap', 6); return { t: `Você reencontrou ${B.name(p)} e vocês voltaram a ser ${B.g('amigos', p.g === 'f' ? 'amigas' : 'amigos')}.`, c: 'good' }; } },
    { t: 'Não ir', fx: () => 'Você ficou em casa vendo as fotos no grupo. Todo mundo envelheceu, menos você (mentira).' }
  ]
});
B.ev({
  id: 'w_aposentar_pergunta', min: 65, max: 65, p: 1, cond: G => !!G.job && !G.flags.retired, icon: '🏖️', title: 'Aposentadoria',
  text: () => 'Você chegou aos 65. ' + (B.temFirma() ? 'Seus colegas perguntam se não está na hora de pendurar o crachá.' : 'A clientela pergunta se não está na hora de parar, e já marca a semana que vem.'),
  choices: [
    { t: 'Me aposentar', fx: () => B.sys.career.retire() },
    { t: 'Continuar trabalhando', fx: () => (B.temFirma() ? 'Você disse que só sai da empresa carregad' + B.o() + '. O RH anotou.' : 'Você disse que só para quando acabar a clientela. A clientela achou ótimo.') }
  ]
});
B.ev({
  id: 'w_neto_visita', min: 55, max: 110, p: 0.15, once: false, setup: () => { const n = B.npcs('neto').filter(x => x.age <= 17); return n.length ? { n: B.pick(n) } : null; }, icon: '👶',
  fx: (G, c) => { B.bond(c.n, 6); B.stat('hap', 5); const L = c.n.age < 4 ? [`Você ninou ${B.gp(c.n, 'o neto', 'a neta')} até ${B.gp(c.n, 'ele', 'ela')} dormir no seu colo.`, 'Você trocou uma fralda pela primeira vez em décadas. Ainda leva jeito.', `Você cantou as mesmas três cantigas 40 vezes. ${B.gp(c.n, 'Ele', 'Ela')} pediu bis.`] : [c.n.age >= 6 ? 'Vocês fizeram bolo de cenoura.' : 'Vocês fizeram bolo de cenoura. Você fez a massa, ' + B.gp(c.n, 'ele', 'ela') + ' fez o chão.', c.n.age >= 6 ? `Você ${B.gp(c.n, 'o', 'a')} ensinou a jogar dominó.` : `Vocês montaram uma cabana de lençol na sala.`, c.n.age >= 6 ? `${B.gp(c.n, 'Ele', 'Ela')} te ensinou a usar o tablet.` : `${B.gp(c.n, 'Ele', 'Ela')} te ensinou a dança do desenho favorito.`, `Você mimou ${B.gp(c.n, 'o neto', 'a neta')} até não poder mais.`]; return { t: `${B.first(c.n)} passou o fim de semana com você. ${B.pick(L)}`, c: 'good' }; }
});
B.ev({
  id: 'w_heranca_misteriosa', min: 20, max: 90, p: 0.01, icon: '📜', dx: 'A herança misteriosa', title: 'Ligação do advogado', cond: G => !G.flags.herancaMisteriosa, setup: G => { G.flags.herancaMisteriosa = G.year; return {}; },
  text: 'Um advogado ligou: um parente distante que você nunca conheceu deixou algo para você.',
  choices: [{ t: 'Ver o que é', fx: () => { const r = Math.random(); if (r < 0.3) { const v = B.price(B.rand(50000, 2000000)); B.money(v); B.memory('Herdou de um parente distante', '📜'); return { t: `Você herdou ${B.fmt(v)} do tio-avô Euclides!`, c: 'good big' }; } if (r < 0.6) { B.addItem({ kind: 'item', name: 'Coleção de selos do tio-avô', icon: '📮', value: B.price(B.rand(500, 30000)) }); return 'Você herdou uma coleção de selos. Pode valer algo. Ou não.'; } if (r < 0.8) { B.addPet({ species: 'Papagaio', name: 'Seu Lourival', g: 'm', age: 40 }); return 'Você herdou um papagaio de 40 anos que só fala palavrão.'; } B.money(-B.price(5000)); return { t: 'Você herdou... as dívidas dele. Que maravilha.', c: 'bad' }; } }]
});
B.evCap(B.ev({
  id: 'w_golpe_ligacao', min: 60, max: 110, p: 0.1, once: false, icon: '☎️', title: 'Ligação estranha',
  setup: () => ({ n: B.npcs('neto').length > 0 }),
  text: () => `"Alô, ${B.g('vô', 'vó')}? Sou eu, seu neto! Estou preso e preciso de um Pix urgente!"`,
  choices: [
    { t: 'Fazer o Pix', cond: (G, c) => !c || c.n, fx: () => { const v = B.price(B.rand(1000, 8000)); B.money(-v); return { t: `Seu neto de verdade ligou no domingo, sem saber de nada, para perguntar do almoço. Você perdeu ${B.fmt(v)}.`, c: 'bad' }; } },
    { t: '"Neto? Eu nem tenho neto!"', cond: (G, c) => !!c && !c.n, fx: () => { B.stat('hap', 4); return 'Silêncio do outro lado. O golpista pediu desculpas pelo engano, desejou boa tarde e desligou. Você contou a história pra rua toda.'; } },
    { t: 'Desligar na cara', fx: () => 'Você desligou. Ligaram de novo, para reclamar do seu tom.' },
    { t: 'Enrolar o golpista por 1 hora', fx: () => { B.stat('hap', 5); return 'Você perguntou se estava comendo direito, se tinha levado casaco e de quem era a culpa. Depois de uma hora ele prometeu devolver uma bicicleta que você nunca viu.'; } }
  ]
}), { cd: 5, max: 3 });
})();

/* falas para anos sem acontecimentos */
(function () {
const B = window.B;
const FILL = [
  [1, 2, () => [`Você aprendeu a falar "mamá"... ou era "mamão"?`, 'Você deu seus primeiros passos e caiu sentad' + B.o() + ' em cima do cachorro.', 'Você descobriu seus próprios pés. Fascinante.', 'Você jogou papinha na parede. Arte abstrata.', 'Você chorou porque o sol se pôs.', 'Você mordeu o controle remoto. Delicioso.', 'Você aprendeu a dar tchau e não parou mais.']],
  [3, 11, () => ['Você passou o ano colecionando figurinhas da Copa.', 'Você brincou de esconde-esconde e ninguém te achou. Por duas horas.', 'Você aprendeu a andar de bicicleta sem rodinha.', 'Você jurou que viu um fantasma no banheiro.', 'Seu dente caiu e a Fada do Dente deixou R$ 2.', 'Você assistiu ao mesmo desenho 400 vezes.', 'Você ralou o joelho jogando bola na rua.', 'Você montou uma cabana de lençol na sala.', 'Você descobriu que nuggets não nascem em árvores.']],
  [12, 17, () => ['Você passou o ano trancad' + B.o() + ' no quarto ouvindo música alta.', 'Você descobriu que seus pais não sabem de nada.', 'O celular disse que você passou 7 horas por dia nele. Mentira (eram 9).', 'Você tingiu o cabelo de uma cor duvidosa.', 'Você virou fã de uma banda e não fala de outra coisa.', 'Você ficou acordad' + B.o() + ' até as 4h jogando online.', 'Você escreveu poemas tristes no caderno de matemática.']],
  [18, 29, () => ['Você descobriu que o boleto é uma entidade imortal.', 'Você jurou que ia começar a academia na segunda-feira. Várias segundas.', 'Você passou o ano maratonando séries.', 'Você aprendeu a fazer miojo de três jeitos diferentes.', 'Você foi a 14 aniversários e 3 casamentos.', 'Você comprou uma planta e ela sobreviveu. Vitória.', 'Você descobriu o prazer de dormir às 21h numa sexta.']],
  [30, 59, () => ['Foi um ano tranquilo: trabalho, casa e série.', 'Você começou a gostar de documentário de natureza.', 'Você reclamou do preço da gasolina umas 37 vezes.', 'Você achou um restaurante novo e foi lá todo sábado.', 'Você tentou organizar as fotos do celular. Desistiu na foto 112.', 'Você passou a fazer barulho ao levantar do sofá.', 'Você descobriu que tem opinião forte sobre tipos de arroz.']],
  [60, 130, () => ['Você passou o ano cuidando das suas plantas.', 'Você assistiu a todas as novelas. Até as reprises.', 'Você contou as mesmas histórias pra todo mundo. Continuam boas.', 'Você fez palavras cruzadas todos os dias.', 'Você reclamou do barulho dos jovens. Com toda a razão.', `Você virou ${B.g('freguês', 'freguesa')} VIP da farmácia do bairro.`, 'Você ensinou o neto do vizinho a jogar dominó.']]
];
B.on('afterYear', G => {
  const blk = G.log[G.log.length - 1];
  if (!blk || blk.items.length || G.dead || G.prison) return;
  const a = G.me.age, f = FILL.find(x => a >= x[0] && a <= x[1]);
  if (f) B.log(B.pick(f[2]()));
}, 96);
})();

/* retrospectiva a cada década */
(function () {
const B = window.B;
const NAMES = { 10: 'a infância', 20: 'a adolescência', 30: 'os 20 e poucos', 40: 'os 30', 50: 'os 40', 60: 'os 50', 70: 'os 60', 80: 'os 70', 90: 'os 80', 100: 'os 90' };
B.on('afterYear', G => {
  const a = G.me.age;
  if (a % 10 !== 0 || a < 10 || G.dead || B.meta.settings.fast) return;
  const from = G.hist.find(h => h.a === a - 10) || G.hist[0];
  if (!from) return;
  const me = G.me, nw = B.netWorth();
  const arrow = (x, y) => y > x ? `<b style="color:var(--good)">▲ ${y}</b>` : y < x ? `<b style="color:var(--bad)">▼ ${y}</b>` : `<b>${y}</b>`;
  const dec = G.moments.filter(m => m.age > a - 10 && m.age <= a), PR = B.sys.press, ms = PR && PR.momentosDe ? PR.momentosDe(dec, 6) : dec.slice(-6);
  const html = `<div style="text-align:left;font-size:15px;white-space:normal">
    <div class="kv"><span>😊 Felicidade</span><span>${from.hap} → ${arrow(from.hap, me.hap)}</span></div>
    <div class="kv"><span>❤️ Saúde</span><span>${from.hea} → ${arrow(from.hea, me.hea)}</span></div>
    <div class="kv"><span>🧠 Inteligência</span><span>${from.int} → ${arrow(from.int, me.int)}</span></div>
    <div class="kv"><span>💰 Patrimônio</span><span>${B.fmt(nw)}</span></div>
    <div style="margin-top:10px;font-weight:800">Os momentos da década</div>
    ${ms.length ? ms.map(m => `<div style="padding:3px 0">${m.icon} <b>${m.age}a</b> · ${B.esc(m.t.replace(/, aos \d+ anos$/, ''))}</div>`).join('') : '<div style="padding:3px 0;color:var(--tx2)">Uma década tranquila. Às vezes isso é bom.</div>'}
  </div>`;
  B.popup({ icon: '🎞️', title: `Retrospectiva: ${NAMES[a] || 'a década'}`, html, choices: [{ t: a >= 60 ? 'Que vida, hein?' : 'Bora pra próxima década!' }] });
}, 93);
})();
