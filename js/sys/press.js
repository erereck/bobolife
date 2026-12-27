/* BoboLife — Jornal do Bobo: primeira página na morte, cartão da vida (PNG), recortes de jornal e estatísticas da vida */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const P = B.sys.press = {};
const esc = s => B.esc(s);

// ======================================================================
// utilidades
// ======================================================================
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const lc1 = s => { s = String(s ?? ''); return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s; };
const joinE = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const vezes = n => n === 1 ? 'uma vez' : n === 2 ? 'duas vezes' : B.num(n) + ' vezes';
const isF = G => G.me.g === 'f';
// cidades com artigo: "no Rio de Janeiro", "na Cidade do México"
const CITY_ART = { 'Rio de Janeiro': 'o', Porto: 'o', Recife: 'o', 'Cidade do México': 'a' };
const emC = c => CITY_ART[c] ? (CITY_ART[c] === 'o' ? 'no ' : 'na ') + c : 'em ' + c;
const deC = c => CITY_ART[c] ? (CITY_ART[c] === 'o' ? 'do ' : 'da ') + c : 'de ' + c;
const theC = c => CITY_ART[c] ? (CITY_ART[c] === 'o' ? 'O ' : 'A ') + c : c;
const fols = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',').replace(/,0$/, '') + (n < 2e9 ? ' bilhão' : ' bilhões') + ' de seguidores' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + (n < 2e6 ? ' milhão' : ' milhões') + ' de seguidores' : n >= 1000 ? B.num(Math.round(n / 1000)) + ' mil seguidores' : B.num(n) + ' seguidores';
// resolve "(a)" dos textos do jogo: "Jogador(a)" → Jogador / Jogadora
const ga = (G, s) => { s = String(s ?? ''); return isF(G) ? s.replace(/ão\(ã\)/g, 'ã').replace(/o\(a\)/g, 'a').replace(/\(a\)/g, 'a').replace(/\(ã\)/g, '') : s.replace(/\((a|ã)\)/g, ''); };
// dinheiro compacto: R$ 2,3 mi
const money = n => {
  n = Math.round(n || 0); const a = Math.abs(n), neg = n < 0 ? '-' : ''; let s;
  if (a >= 1e9) s = (a / 1e9).toFixed(a >= 1e11 ? 0 : 1).replace('.', ',').replace(/,0$/, '') + ' bi';
  else if (a >= 1e6) s = (a / 1e6).toFixed(a >= 1e8 ? 0 : 1).replace('.', ',').replace(/,0$/, '') + ' mi';
  else if (a >= 1e4) s = Math.round(a / 1e3) + ' mil';
  else s = B.num(a);
  return neg + 'R$ ' + s;
};
P.money = money;
// fortuna nominal de décadas de inflação: acrescenta o valor em reais de hoje (core: B.hoje), quando já distorce
const hoje = (v, G = B.G) => { const h = B.hoje ? B.hoje(v, G) : ''; return h ? ` (${h})` : ''; };
const st = (G = B.G) => {
  if (!G.press || typeof G.press !== 'object') G.press = {};
  const s = G.press;
  if (!Array.isArray(s.clips)) s.clips = [];
  if (!Array.isArray(s.dis)) s.dis = [];
  return s;
};
const safeTitles = G => { try { const t = B.sys.ach && B.sys.ach.titles ? B.sys.ach.titles(G) : []; return t && t.length ? t : [{ icon: '🌱', n: 'Vida simples' }]; } catch (e) { return [{ icon: '🌱', n: 'Vida simples' }]; } };

// ======================================================================
// fatos da vida (usados no jornal, no cartão e nas estatísticas)
// ======================================================================
P.facts = (G = B.G) => {
  const f = G.flags || {}, npcs = G.npcs || [], s = G.press || {}, hist = G.hist || [];
  const kidsAll = npcs.filter(p => p.rel === 'filho');
  const kidsAlive = kidsAll.filter(p => p.alive);
  const grand = npcs.filter(p => p.rel === 'neto');
  const petsAll = npcs.filter(p => p.rel === 'pet');
  const petsAlive = petsAll.filter(p => p.alive);
  const spouse = npcs.find(p => p.alive && p.rel === 'conjuge');
  const lateSpouse = npcs.find(p => !p.alive && p.rel === 'conjuge');
  const jobIds = [...new Set(G.jobsHad || [])];
  const jobs = jobIds.map(id => B.jobDef(id)).filter(Boolean);
  const nw = B.netWorth(G);
  const cpi = G.cpi || 1;
  const diag = new Set();
  for (const b of G.log || []) for (const it of (b.items || [])) { const m = /diagnosticad[oa] com (.+?)\.?$/.exec(it.t || ''); if (m) diag.add(m[1]); }
  for (const id of (s.dis || [])) { const d = B.DISEASES && B.DISEASES[id]; if (d) diag.add(d.name); }
  for (const x of (G.dis || [])) { const d = B.DISEASES && B.DISEASES[x.id]; if (d) diag.add(d.name); }
  let logLines = 0; for (const b of G.log || []) logLines += (b.items || []).length;
  let maxNw = { v: nw, a: G.me.age }, best = null, worst = null, hapSum = 0;
  for (const h of hist) {
    if (h.nw > maxNw.v) maxNw = { v: h.nw, a: h.a };
    if (h.a >= 3 || G.me.age < 6) { if (!best || h.hap > best.hap) best = h; if (!worst || h.hap < worst.hap) worst = h; }
    hapSum += h.hap || 0;
  }
  const rec = G.record || [];
  const curSal = G.job && B.sys.career && B.sys.career.salary ? B.sys.career.salary(G) / cpi : 0;
  const maxSalReal = Math.max(s.maxSal || 0, curSal);
  return {
    kidsN: Math.max(f.kids || 0, kidsAll.length), kidsAlive, grand, petsAll, petsAlive,
    petsN: Math.max(f.pets || 0, petsAll.length),
    partnersN: Math.max(f.partners || 0, npcs.filter(p => ['namorado', 'noivo', 'conjuge', 'ex', 'excon'].includes(p.rel)).length),
    // herdeiro que já entra casado (legado) não tem o contador: cônjuge, viuvez ou ex-cônjuge contam como casamento
    mar: Math.max(f.marriages || 0, spouse || lateSpouse || npcs.some(p => p.rel === 'excon') ? 1 : 0), div: Math.max(f.divorces || 0, !spouse && npcs.some(p => p.rel === 'ex' && p.married != null) ? 1 : 0), spouse, lateSpouse,
    people: npcs.filter(p => p.rel !== 'pet').length,
    peopleAlive: npcs.filter(p => p.rel !== 'pet' && p.alive).length,
    friendsNow: npcs.filter(p => p.alive && (p.rel === 'amigo' || p.rel === 'melhoramigo')).length,
    jobs, jobsN: jobIds.length, fired: f.fired || 0,
    nw, real: nw / cpi, earned: G.lifeEarned || 0, maxNw,
    maxSal: maxSalReal ? Math.round(maxSalReal * cpi) : 0, maxSalAge: s.maxSalAge || (curSal ? G.me.age : null),
    peakFame: Math.max(G.fame || 0, ...hist.map(h => h.fame || 0)),
    followers: G.followers || 0,
    countries: 1 + (f.countries || 0), trips: f.trips || 0,
    diseases: [...diag], prisons: Math.max(f.prisonTimes || 0, rec.filter(r => r.years > 0).length),
    record: rec, jailYears: f.prisonYrs != null ? f.prisonYrs : rec.reduce((t, r) => t + (r.years || 0), 0), crimes: f.crimes || 0,
    ach: (G.achLife || []).length, moments: (G.moments || []).length,
    events: Object.keys(G.evDone || {}).length, logLines,
    hapAvg: hist.length ? Math.round(hapSum / hist.length) : G.me.hap, best, worst,
    degrees: ((G.edu && G.edu.degrees) || []).length,
    clips: (s.clips || []).length
  };
};

// profissão para textos ("Professora aposentada")
const profOf = G => {
  if (B.screens && B.screens.lastProfession) { const p = B.screens.lastProfession(G); if (p && p !== '—') return p; }
  const o = isF(G) ? 'a' : 'o', c = G.career || {};
  if (G.job) { const t = B.jobTitle(); if (t && t !== '—') return t; }
  if (c.special) return ga(G, c.special);
  const last = (G.jobsHad || []).slice(-1)[0], d = last && B.jobDef(last);
  if (d) return B.jt(d.name) + (G.flags.retired ? ' aposentad' + o : '');
  if (G.flags.retired) return 'Aposentad' + o;
  return null;
};

// momentos que viram manchete
const BORING = /^(Nasceu em|Fez 18|Deu os primeiros|Primeira palavra|Aprendeu a andar|Sonho:|Assumiu o legado|\S+ perguntou:)/;
const ICW = { '🏆': 10, '🇧🇷': 10, '🦄': 9, '💰': 8, '🍀': 8, '🚀': 8, '🎬': 8, '🏛️': 8, '🥇': 8, '🎯': 8, '🌠': 8, '💯': 8, '🎸': 7, '🎶': 7, '📺': 7, '🌟': 7, '🏃': 7, '⚽': 6, '💒': 6, '💡': 6, '📱': 6, '⛓️': 6, '🦖': 6, '👽': 6, '📹': 6, '📈': 5, '🎓': 5, '⭐': 5, '📜': 5, '👶': 4, '✈️': 4, '💍': 4, '🏖️': 4, '🔑': 4, '💼': 3, '🕯️': 1 };
// js/sys/ach3.js conhece os marcos dos pacotes da versão 15: peso, frase de obituário e classificado
const novo = (k, ...a) => { const f = B.sys.ach && B.sys.ach[k]; try { return f ? f(...a) : 0; } catch (e) { console.error('press ' + k, e); return 0; } };
const icw = m => novo('peso', m) || (/^(Coroad[oa] (Rei|Rainha)|CAMPE|Eleit[oa] president)/.test(m.t) ? 11 : /^(Foi embora com o circo|Gravou o especial|Estreou o programa|A última noite no )/.test(m.t) || (m.icon === '🔑' && /^Herdou o /.test(m.t)) ? 9 : /^Viu o /.test(m.t) ? 4 : ICW[m.icon] ?? 3);
const topMoments = (G, n, R) => (G.moments || [])
  .filter(m => m && m.t && m.icon !== '🕯️' && !BORING.test(m.t))
  .map((m, i) => ({ m, s: icw(m) + (R ? R() * 0.8 : i / 1000) }))
  .sort((a, b) => b.s - a.s).slice(0, n).map(x => x.m);
P.topMoments = topMoments;
// os n momentos que mais pesam, em ordem de idade (tela de morte e retrospectiva): os últimos da lista deixavam de fora o casamento e a taça
const pesoMom = m => m.icon === '🕯️' ? (/^(Mãe|Pai|Marido|Esposa|Filh[oa]|Namorad[oa]|Noiv[oa]|Irm[ãa]o?) /.test(m.t) ? 7 : 2.5) : /^(Venceu o (Bobo|Master|reality|programa|câncer)|Casou-se|Formou-se em |Nasceu (o|a) filh|Realizou o sonho|Comprou a casa própria|Aposentou-se|Coroad|Eleit|Virou centen|Herdou o |Estreou o programa|Gravou o especial|Foi embora com o circo|A última noite no )/.test(m.t) ? 9 : /^(Subiu|Contou piada) num palco pela primeira vez/.test(m.t) ? 8.5 : /^Mudou-se para/.test(m.t) && m.icon !== '🚚' ? 8 : BORING.test(m.t) ? 1 : icw(m);
P.momentosDe = (lista, n) => {
  const l = (lista || []).filter(m => m && m.t); if (l.length <= n) return l;
  const top = new Set(l.map((m, i) => ({ m, s: pesoMom(m) + i / 1000 })).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.m));
  return l.filter(m => top.has(m));
};

// ======================================================================
// a primeira página (obituário-manchete)
// ======================================================================
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const FOREIGN = { PT: 'Diário de Notícias Bobas', US: 'The Daily Bobo', GB: 'The Bobo Times', CA: 'The Bobo Post', AU: 'The Bobo Herald', AR: 'El Bobo Diario', ES: 'El Bobo de la Mañana', MX: 'El Bobo Universal', FR: 'Le Bobo Quotidien', IT: 'Il Corriere del Bobo', DE: 'Bobo Allgemeine Zeitung', JP: 'Bobo Shimbun', KR: 'Bobo Ilbo', AO: 'Jornal da Banda' };
P.paper = (G, fx) => {
  fx = fx || P.facts(G);
  const c = G.country || 'BR', city = G.city || 'Bobolândia';
  if (fx.peakFame >= 60) return { n: 'O Diário Bobo', s: 'O jornal mais lido do país (pela tia do zap)', big: true };
  if (c !== 'BR') return { n: FOREIGN[c] || 'The Daily Bobo', s: c === 'PT' || c === 'AO' ? 'Notícias fresquinhas desde ontem' : 'Edição em português, traduzida por um primo que fez intercâmbio' };
  if (fx.peakFame >= 25) return { n: 'Gazeta da Bobolândia', s: 'Notícia boa é notícia fresca. A nossa é de ontem.' };
  return { n: 'Tribuna ' + deC(city), s: ['Desde sempre embrulhando peixe na feira', 'Notícia fresca até o meio-dia', 'O jornal que o seu vizinho lê primeiro', 'Erra pouco, e sempre na página 4', 'Cruzadinha todo dia, notícia quando dá', 'Lido em todas as salas de espera'][hash(city + G.birthYear) % 6] };
};

// "morreu de infarto", "escorregou no sabonete e não resistiu"...
const causeClause = (G, c) => {
  c = String(c || 'causas naturais').trim();
  const o = isF(G) ? 'a' : 'o';
  if (/^raio/i.test(c)) return `foi atingid${o} por um raio`;
  if (/^paraquedas/i.test(c)) return 'saltou de paraquedas, mas o paraquedas não abriu';
  if (/^dormiu/i.test(c)) return c;
  if (/^(acidente|salto|tombo|desastre)\b/i.test(c)) return 'morreu num ' + c;
  if (/^(avalanche|explosão|briga|queda|batida)\b/i.test(c)) return 'morreu numa ' + c;
  if (/^\S+(ou|eu|iu)\b/i.test(c)) return /não resistiu|morreu/.test(c) ? c : c + ' e não resistiu';
  if (/^\S+(ad|id)[oa]s?\b/i.test(c)) return 'foi ' + c;
  return 'morreu de ' + c;
};

// manchetes por título principal da vida: [regex no nome do título, (c) => [manchete, ironia]]
const HEADS = [
  [/Bilionári/, c => [`Morre ${c.N}, ${c.g('o bilionário', 'a bilionária')} que não levou nada`, 'Herdeiros já brigam pelo controle remoto da mansão; o mordomo pediu aumento.']],
  [/^(Rei|Rainha) da Bobônia/, c => [`Morre ${c.g('o Rei', 'a Rainha')} ${c.F}. A coroa vai para a oficina, por causa do amassado`, 'O Conselho Real decretou três dias de luto e um de sesta.']],
  [/de circo$/, c => [`Desce a lona: morre ${c.N}, ${c.g('dono', 'dona')} de circo`, 'O mastro foi o último a ser desmontado. A trupe inteira ficou esperando alguém começar.']],
  [/^Comediante/, c => [`Morre ${c.N}. A plateia ainda esperou o final da piada`, 'Amigos garantem que a pausa era de propósito.']],
  [/^Presidente/, c => [`Morre ${c.g('o', 'a')} ex-presidente ${c.N}`, 'Bandeiras a meio-mastro; a oposição promete esperar três dias antes de criticar.']],
  [/do mundo$/, c => [/Melhor/.test(c.t) ? `Morre ${c.N}, ${c.g('o melhor jogador', 'a melhor jogadora')} do mundo (segundo a Bola de Ouro e a própria mãe)` : `Adeus, craque: morre ${c.N}, ${c.g('campeão', 'campeã')} do mundo`, 'Torcida faz um minuto de silêncio que dura 90; o juiz dá mais cinco de acréscimo.']],
  [/^(Jogador|Craque)/, c => [`Morre ${c.N}, que pendurou as chuteiras de vez`, 'Ex-companheiros lembram: "Passar a bola, não passava. Mas era gente boa."']],
  [/Estrela da música/, c => [`Silêncio no palco: morre ${c.N}, estrela da música`, 'Rádios tocam os sucessos em loop; vizinhos pedem trégua.']],
  [/hit só/, c => [`Morre ${c.N}, ${c.g('dono', 'dona')} daquele hit que você cantou sem querer`, 'O refrão segue grudado na cabeça do país. Especialistas dizem que é para sempre.']],
  [/Hollywood|Boboywood/, c => [`Fim do filme: morre ${c.N}, estrela de Boboywood`, 'A cena final foi gravada sem dublê e sem direito a segunda tomada.']],
  [/Estrela da TV/, c => [`Morre ${c.N}, protagonista da novela das nove`, 'O último capítulo teve audiência recorde e um final aberto que ninguém pediu.']],
  [/BBB/, c => [`Morre ${c.N}, ${c.g('campeão', 'campeã')} do Bobo Brother Brasil`, 'O paredão final foi definitivo. A produção não divulgou a porcentagem.']],
  [/^Celebridade/, c => [`Morre ${c.N}; internet decreta luto de 15 minutos`, 'Fãs trocam a foto de perfil e voltam aos memes logo depois do almoço.']],
  [/^Subcelebridade/, c => [`Morre ${c.N}, ${c.g('aquele famoso', 'aquela famosa')} que você sabe quem é (mais ou menos)`, 'Metade do país perguntou "quem?"; a outra metade, "já?".']],
  [/^Chef/, c => [`Morre ${c.N}, "${c.g('empresário', 'empresária')} do ramo de importação"`, 'A polícia acompanha o velório de perto. As flores chegaram sem remetente.']],
  [/^Criminos/, c => [`Morre ${c.N}, ${c.g('freguês assíduo', 'freguesa assídua')} da delegacia`, 'O delegado lamenta: "Era praticamente da família. Tinha até caneca aqui."']],
  [/^Fugitiv/, c => [`Morre ${c.N}; polícia desconfia que é mais uma fuga`, 'O caixão será vigiado 24 horas por dia, por via das dúvidas.']],
  [/^Ex-detent/, c => [`Morre ${c.N}, que já tinha quitado a dívida com a sociedade (o carnê, não)`, 'Ex-colegas de cela mandaram uma coroa de flores feita de sabonete.']],
  [/^Sant/, c => c.pick([[`Morre ${c.N}; céu confirma a contratação`, `Vizinhos garantem que ${c.F} nunca furou fila nem buzinou à toa.`], [`Morre ${c.N}, que devolvia o troco`, `A caixa do mercado confirma: foram sete vezes, uma delas por vinte centavos.`], [`Morre ${c.N}, que sempre tinha um pacote de arroz sobrando`, `Os vizinhos descobriram ontem que o pacote de arroz deles também vinha dali.`], [`${c.N} morre sem dever um favor`, `Já os favores que ${c.F} fez, a redação parou de contar na segunda página.`]])],
  [/^Vil/, c => [`Morre ${c.N}. Vizinhos negam ter soltado fogos`, 'A família pede respeito. Os vizinhos pedem a nota fiscal dos fogos.']],
  [/startups/, c => [`Morre ${c.N}; startup informa que ${c.g('o fundador', 'a fundadora')} "pivotou para o além"`, 'Investidores pedem um minuto de silêncio e um relatório trimestral.']],
  [/^Empresári/, c => c.pick([0, 1]) ? [`Morre ${c.N}, ${c.g('dono', 'dona')} da chave, do caixa e da última palavra`, 'A empresa abriu hoje normalmente. Ninguém sabia que podia ser diferente.'] : [`Morre ${c.N}, ${c.g('empresário', 'empresária')} que começou vendendo bala no semáforo (segundo a biografia)`, 'Os funcionários ganharam folga. Vai ser descontada do banco de horas.']],
  [/^Magnata/, c => c.pick([0, 1]) ? [`Morre ${c.N}, que tinha onze casas e dormia mal em todas`, 'O inventário tem quarenta páginas. A chave de casa estava embaixo do tapete.'] : [`Morre ${c.N}, ${c.g('o magnata', 'a magnata')} que tinha mais imóveis que amigos`, 'Corretores da cidade inteira compareceram ao velório. Com cartão de visita.']],
  [/^Milionári/, c => c.pick([0, 1, 2]) ? c.pick([[`Morre ${c.N}, que tinha milhões e pedia desconto`, 'O feirante das sextas fechou a barraca por uma hora. Ainda está calculando o prejuízo.'], [`Morre ${c.N}, ${c.g('dono', 'dona')} de uma fortuna e de um guarda-chuva só`, 'O gerente do banco chorou de verdade. Os colegas estranharam.']]) : [`Morre ${c.N}, ${c.g('o milionário', 'a milionária')} que guardava sacola de mercado dentro de sacola`, 'O banco enviou condolências e uma oferta de cartão para os herdeiros.']],
  [/^Endividad/, c => [`Morre ${c.N}; Serabobo perde ${c.g('um de seus maiores clientes', 'uma de suas maiores clientes')}`, 'Credores fazem fila no velório. Alguns trouxeram a maquininha.']],
  [/^Gênio$/, c => c.pick([0, 1]) ? [`Morre ${c.N}, que sabia a resposta e esperava alguém perguntar`, `Na escrivaninha ficou uma conta pela metade. ${c.F} já tinha escrito "óbvio" embaixo.`] : [`Morre ${c.N}; QI médio do país cai três pontos`, 'Professores de ' + c.F + ' dizem que sempre souberam. Os colegas de turma, nem tanto.']],
  [/^(Musa|Galã)$/, c => c.pick([0, 1]) ? [`Morre ${c.N}, que nunca saiu mal numa foto`, 'A redação procurou uma para esta página durante duas horas, por curiosidade.'] : [`Morre ${c.N}, ${c.g('o galã', 'a musa')} que fazia a fila do pão parar`, 'Espelhos do país inteiro amanheceram tristes.']],
  [/família numerosa/, c => c.pick([0, 1]) ? [`Morre ${c.N}, que chamava os ${c.fx.kidsN} filhos pelo nome um do outro`, 'O velório precisou de crachá.'] : [`Morre ${c.N}, que deixa ${c.fx.kidsN} filhos e um grupo de zap incontrolável`, 'A ceia de Natal da família agora precisa de dois salões de festa.']],
  [/^Romântic/, c => c.pick([0, 1]) ? [`${c.N} morre depois de ${c.fx.mar} casamentos e uma lista de presentes só`, 'O padrinho, que era sempre o mesmo, pediu para falar por último.'] : [`Morre ${c.N}: ${c.fx.mar} casamentos e nenhum arrependimento (oficialmente)`, 'Os ex se reuniram no velório e montaram um grupo de apoio.']],
  [/^Viajante/, c => c.pick([0, 1]) ? [`Morre ${c.N}, com a mala pronta`, 'Dentro havia um casaco, um adaptador de tomada e sabonetes de dezessete hotéis.'] : [`${c.N} parte para a última viagem, sem direito a bagagem de mão`, 'A companhia aérea cobrou a marcação de assento mesmo assim.']],
  [/^Workaholic/, c => c.pick([0, 1, 2]) ? c.pick([[`Morre ${c.N}, com férias vencidas`, 'Pelas contas do contador, dava para ir e voltar da praia por dois anos.'], [`Morre ${c.N}, que só ia terminar uma coisinha`, 'A coisinha está quase pronta. Um colega ficou de olhar na segunda.'], [`${c.N} sai mais cedo pela primeira vez`, 'No trabalho, ninguém soube quem apagava a luz. Ficou acesa.']]) : [`Morre ${c.N}; a resposta automática do e-mail diz que volta na segunda`, B.G && !B.G.job ? 'Na gaveta, a família achou uma lista de pendências. Faltavam duas.' : B.G && !B.temFirma() ? 'A clientela perguntou se quinta-feira continua marcada.' : 'A chefia pediu para alguém "cobrir" as tarefas até o fim do mês.']],
  [/^Sortud/, c => [`A sorte acabou: morre ${c.N}, ${c.g('o ganhador', 'a ganhadora')} da Mega-Bobo`, 'Lotéricas da cidade fecham as portas por cinco minutos em homenagem.']],
  [/^Centenári/, c => c.pick([[`Morre ${c.N}, aos ${c.age}; médicos ainda tentam entender como`, 'O segredo da longevidade, segundo a família: pão com manteiga e zero academia.'], [`Morre ${c.N}, aos ${c.age}, depois de enterrar três médicos que mandaram cortar o sal`, 'O saleiro fica com a família.'], [`Aos ${c.age}, ${c.N} finalmente se atrasa`, 'Tinha consulta marcada para quinta. Ia reclamar da demora.']])],
  [/Partiu cedo/, c => [c.age < 14 ? `Cidade se despede de ${c.N}, de apenas ${B.anos(c.age)}` : `${c.N} parte aos ${c.age} e deixa todo mundo sem entender nada`, c.age < 14 ? 'A escola inteira fez um cartaz gigante. A professora chorou e deu ponto extra para todo mundo.' : 'Amigos garantem que ainda tinha muita besteira para fazer.']],
  [/^Astronauta/, c => [`${c.N} vai além do espaço desta vez`, 'A agência espacial confirma: "Foi a missão mais longa de todas."']],
  [/sonho/, c => [`Morre ${c.N}, que realizou o sonho de ${c.dream || 'uma vida inteira'}`, c.pick(['A família garante que valeu cada parcela.', 'Os amigos contam que, realizado o sonho, veio um ano inteiro sem assunto.', 'Contava como conseguiu em todo aniversário. Ninguém pedia, e todos sabiam o final.'])]],
  [/^Bodas de ouro/, c => c.fx.spouse ? [`Morre ${c.N}, depois de cinquenta anos negando que roncava`, `${B.first(c.fx.spouse)} pediu um minuto de silêncio. Pedia isso toda noite.`] : [`Morre ${c.N}, que passou cinquenta anos com a mesma pessoa e o mesmo lado da cama`, 'A família achou o álbum do casamento. Metade dos convidados ninguém identificou.']],
  [/^Polític/, c => c.pick([0, 1]) ? [`Morre ${c.N}, que apertou a mão da cidade inteira`, `A oposição mandou flores e uma nota. A nota corrige as flores.`] : [`Morre ${c.N}, que prometeu asfaltar a rua (e quase asfaltou)`, 'A rua continua esburacada, mas agora tem uma placa com o nome de ' + c.F + '.']],
  [/^Vagabund/, c => [`Morre ${c.N}; sofá decreta luto oficial`, 'O controle remoto foi encontrado com as pilhas gastas e a consciência tranquila.']]
];
P.HEADS = HEADS;
const ODD = [
  [/sabonete/i, c => `Morre ${c.N} após escorregar no sabonete`, 'O fabricante emitiu nota: "O produto funcionou perfeitamente."'],
  [/azeitona/i, c => `Morre ${c.N}, ${c.g('engasgado', 'engasgada')} com uma azeitona`, 'Pizzarias da cidade retiram a azeitona do cardápio em sinal de respeito.'],
  [/^raio/i, c => `Raio cai ${emC(c.city)} e encerra a vida de ${c.N}`, 'A meteorologia admite: "Essa a gente não previu."'],
  [/paraquedas/i, c => `Morre ${c.N}: o paraquedas não abriu`, 'A loja de artigos radicais informou que não aceita devoluções.'],
  [/touro/i, c => `Morre ${c.N} após desentendimento com um touro`, 'Procurado, o touro não quis comentar.'],
  [/cachoeira/i, c => `Morre ${c.N} após pular de uma pedra na cachoeira`, '"Parecia mais baixo", teria dito antes do salto.'],
  [/Everest|avalanche/i, c => `Morre ${c.N} no Everest; a selfie do topo não chegou a ser postada`, 'Seguidores aguardam o post até hoje.'],
  [/plástica/i, c => `Morre ${c.N} em cirurgia plástica; médico diz que "o resultado ficou ótimo"`, 'O Conselho de Medicina abriu uma investigação.']
];
const TRAIT_ADJ = { otimista: ['otimista', 'otimista'], ansioso: ['ansioso', 'ansiosa'], atleta: ['atlético', 'atlética'], genio: ['genial', 'genial'], preguicoso: ['preguiçoso', 'preguiçosa'], esforcado: ['esforçado', 'esforçada'], carismatico: ['carismático', 'carismática'], timido: ['tímido', 'tímida'], sortudo: ['sortudo', 'sortuda'], azarado: ['azarado', 'azarada'], romantico: ['romântico', 'romântica'], encrenqueiro: ['encrenqueiro', 'encrenqueira'], artista: ['artístico', 'artística'], aventureiro: ['aventureiro', 'aventureira'], economico: ['pão-duro', 'pão-dura'], gastador: ['gastador', 'gastadora'], fotogenico: ['fotogênico', 'fotogênica'], bondoso: ['bondoso', 'bondosa'], malandro: ['malandro', 'malandra'], saudavel: ['saudável', 'saudável'] };
const CLS = { pobre: 'família humilde', media: 'família de classe média', rica: 'família rica', milionaria: 'família milionária' };
const STAGE = { creche: 'no último ano da creche', fund: 'no Ensino Fundamental', medio: 'no Ensino Médio', tecnico: 'no curso técnico', facul: 'na faculdade', pos: 'na pós-graduação' };

// o que a pessoa foi no circo, no microfone, na televisão, no ateliê e na bancada: as frases, a mais forte primeiro
const foiTambem = (G, g) => {
  const L = [], c = G.cx || {}, h = G.hu || {}, w = G.tw || {}, s = w.s, z = G.dz || {}, X = B.sys.circo && B.sys.circo.X, cn = X && X.CIRCO && X.CIRCO[c.nm] ? X.CIRCO[c.nm][0] : 'circo', IV = B.sys.invencao, iv = ((G.iv && G.iv.l) || []).filter(I => I && !I.au), volta = iv.find(I => I.vo && /[OC]/.test(I.e || ''));
  if (c.df || c.dn) L.push([9, `Foi ${g('dono', 'dona')} do ${cn} e dormia melhor no trailer 4 do que em qualquer hotel.`]);
  else if (c.yt >= 3) L.push([7, `Passou ${c.yt} temporadas na estrada com o ${cn}, e o nome ainda está num poste por aí.`]);
  if (G.royal && G.royal.wasMon && G.royal.reign >= 1) L.push([10, `Foi ${g('coroado Rei', 'coroada Rainha')} da Bobônia${G.royal.crowned >= 1 ? ' aos ' + B.anos(G.royal.crowned) : ' antes de aprender a andar'} e usou a coroa por ${B.anos(G.royal.reign)}. Ela beliscava a orelha.`]);
  if (h.es || (h.h || []).some(x => x[1] === 2 || x[1] === 3)) L.push([h.es ? 8 : 6, 'Lotou um teatro contando a própria vida e deixou a família inteira com fama de engraçada.']);
  else if (h.n >= 5) L.push([4, `Contou a própria vida no microfone em ${h.n} noites, e a família aprendeu a rir junto.`]);
  if (s && s.ed >= 5) L.push([6, `Apresentou ${/^[OA]s? /.test(s.n) ? '' : 'o '}“${s.n}” por ${s.ed} edições. As reprises continuam às três da manhã.`]);
  if ((w.q || []).some(x => x.r === 'g')) L.push([5, 'Zerou “O Último Centavo” e nunca gastou a moeda que veio junto.']);
  if (volta && IV && IV.nome) L.push([6, `Inventou “${IV.nome(volta)}” anos antes de alguém precisar.`]);
  if (z.n >= 8 || z.ve >= 3) L.push([z.ve >= 3 ? 5 : 3, `Pintou ${z.n} quadros${z.ve > 1 ? `, vendeu ${z.ve}` : ''} e nunca disse qual lado era para cima.`]);
  L.push(...(novo('tambem', G, g) || []));
  return L.sort((a, b) => b[0] - a[0]).map(x => x[1]);
};

P.obit = (G = B.G) => {
  const me = G.me, F = me.first, N = B.name(me), fem = isF(G), o = fem ? 'a' : 'o', g = (m, w) => fem ? w : m;
  const age = me.age, cause = (G.dead && G.dead.cause) || 'causas naturais';
  const city = G.city || 'Bobolândia', cpi = G.cpi || 1, f = G.flags || {};
  const R = rng(hash([N, G.birthYear, G.year, cause, age].join('|')));
  const pick = a => a[Math.floor(R() * a.length)];
  const fx = P.facts(G);
  const main = safeTitles(G)[0];
  const paper = P.paper(G, fx);
  const dreamDef = G.dream && B.sys.dreams && B.sys.dreams.def ? B.sys.dreams.def(G.dream) : null;
  const dream = dreamDef ? lc1(ga(G, dreamDef.n)) : '';
  const c = { N, F, g, o, age, fx, city, dream, t: main.n, pick };
  const nw = fx.nw, prof = profOf(G);
  const kidTxt = k => k.length === 1 ? B.gp(k[0], 'um filho', 'uma filha') : `${k.length} ${k.every(x => x.g === 'f') ? 'filhas' : 'filhos'}`;

  // data e cabeçalho
  let dd = 1 + Math.floor(R() * 28), mm = Math.floor(R() * 12); const nb = G.me.birth || { d: 1, m: 1 };
  if (mm * 31 + dd < (nb.m - 1) * 31 + nb.d) { mm = nb.m - 1 + mm % (13 - nb.m); if (mm === nb.m - 1) dd = Math.max(dd, Math.min(28, nb.d)); } // a idade já conta o aniversário deste ano
  const wd = new Date(G.year, mm, dd).getDay();
  const date = `${DIAS[wd]}, ${dd} de ${MESES[mm]} de ${G.year}`;
  const edition = `Ano ${Math.max(1, G.year - 1931)} · Nº ${B.num(10000 + Math.floor(R() * 89999))}`;
  const price = money(Math.round(4 * cpi));

  // manchete + subtítulo
  const odd = ODD.find(x => x[0].test(cause));
  let head, irony;
  if (odd) { head = odd[1](c); irony = odd[2]; }
  else {
    const h = HEADS.find(x => x[0].test(main.n));
    if (h) [head, irony] = h[1](c);
    else {
      head = pick([`Morre ${N}, que viveu ${B.anos(age)} sem incomodar os vizinhos (quase)`, ...(age >= 14 ? [`Aos ${B.anos(age)}, ${N} deixa a conversa pela metade`, `Morre ${N}. ${g('Ele', 'Ela')} tinha acabado de fazer café`, `${N} foi ali e não volta`] : []), `${theC(city)} se despede de ${N}`, `Morre ${N}${prof ? ', ' + lc1(prof) + ',' : ''} aos ${B.anos(age)}`]);
      irony = pick(['A família pede discrição; a vizinhança já espalhou tudo no grupo do condomínio.', 'O grupo da família no zap está com 400 mensagens não lidas.', 'Amigos dizem que a ficha ainda está carregando. Parou nos 99%.', ...(age >= 18 ? ['O vizinho de baixo notou o silêncio e não gostou.', 'A padaria separou dois pães, por costume.', 'Já apareceu mais de uma pessoa mais próxima.', 'Até o fechamento desta edição, ninguém tinha achado os óculos.', 'A família procura quem saiba a senha do celular.'] : []), 'Especialistas resumem: "Foi uma vida e tanto. Meio boba, mas uma vida."']);
    }
  }
  const leave = [];
  if (fx.kidsAlive.length) leave.push(kidTxt(fx.kidsAlive));
  if (age >= 18) { if (nw >= 1000) leave.push(money(nw)); else if (nw < -1000) leave.push('dívidas de ' + money(-nw)); }
  const titleLead = odd && !/Partiu|sonho|Vida simples/.test(main.n);
  let fact = (titleLead ? `${main.icon} ${main.n}, ` + F : prof ? B.cap(prof) + ', ' + F : F) + ' tinha ' + (age < 1 ? 'poucos meses de vida' : B.anos(age));
  fact += leave.length ? '; deixa ' + joinE(leave) + '.' : '.';
  const sub = fact + ' ' + irony;

  const kicker = odd ? 'Inacreditável' : paper.big ? 'Edição histórica' : (G.record || []).length >= 2 ? 'Polícia' : age < 18 ? 'Comoção' : pick(['Luto', 'Obituário', 'Adeus']);
  const caption = F + ' em foto de arquivo' + pick([', provavelmente dizendo que era só um cisco.', ', minutos antes de pedir mais uma coxinha.', ', na única foto em que não piscou.', ', procurando quem estava chamando.', ', de olho fechado, como em todas as outras.', ...(age >= 16 ? [', achando que a foto era para o crachá.', ', com a camisa que a família pedia para jogar fora.'] : []), ', ensaiando a pose para este momento.', ', no dia em que achou R$ 50 no bolso da calça.']);

  // "Quem foi" — 3 a 5 parágrafos curtos
  const feats6 = topMoments(G, 6, R).map(m => Object.assign({}, m, { tg: ga(G, m.t).replace(/^(Virou (?:herói|heroína) de bairro): /, '$1 com o nome de ').replace(/^(Descobriu um poder|Ganhou um bordão): /, '$1, ') })), feats = feats6.slice(0, 3);
  const paras = [];
  // 1) origem
  const born = (G.moments || []).find(m => /^Nasceu em /.test(m.t || ''));
  const bornCity = born ? born.t.replace(/^Nasceu em /, '') : (G.cd && G.cd.natal) || city;
  const mae = (G.npcs || []).find(p => p.rel === 'mae'), pai = (G.npcs || []).find(p => p.rel === 'pai' && !p.away);
  const adjs = (me.traits || []).map(t => TRAIT_ADJ[t] && TRAIT_ADJ[t][fem ? 1 : 0]).filter(Boolean);
  const adjTxt = adjs.length ? joinE(adjs.slice(0, 2)) : g('cheio de opinião', 'cheia de opinião');
  const adjKid = joinE((me.traits || []).map(t => TRAIT_ADJ[t] && TRAIT_ADJ[t][1]).filter(Boolean).slice(0, 2)) || 'cheia de opinião';
  const parents = joinE((G.npcs || []).filter(p => p.rel === 'mae').concat((G.npcs || []).filter(p => p.rel === 'pai' && !p.away)).slice(0, 2).map(B.first));
  const gen = (G.gen || 1) > 1 && G.dynasty ? ` Representava a ${G.gen}ª geração da família ${G.dynasty.name}.` : '';
  paras.push(pick([
    `Nascid${o} ${emC(bornCity)}, em ${G.birthYear}, numa ${CLS[G.cls] || 'família como outra qualquer'}, ${F} era ${g('filho', 'filha')} de ${parents || 'pais que preferem não ser identificados'}. Desde pequen${o} se mostrava ${adjTxt}, e a família dizia que era fase.${gen}`,
    `${F} veio ao mundo em ${G.birthYear}, ${emC(bornCity)}${parents ? ', ' + g('filho', 'filha') + ' de ' + parents : ''}. Cresceu numa ${CLS[G.cls] || 'família como outra qualquer'} e logo ficou conhecid${o} por ser ${adjTxt}.${gen}`,
    `Quem conheceu ${F} na infância, ${emC(bornCity)}, lembra de uma criança ${adjKid}. ${mae ? 'A mãe, ' + B.first(mae) + (mae.alive ? ', jura' : ', jurava') : 'A família jura'} que ${g('ele', 'ela')} já nasceu reclamando do calor.${gen}`,
    ...(age >= 8 ? [
      `${F} nasceu ${emC(bornCity)}, em ${G.birthYear}${parents ? ', ' + g('filho', 'filha') + ' de ' + parents : ''}. Na primeira foto já aparece procurando o responsável.${gen}`,
      `Sobre a infância de ${F}, ${emC(bornCity)}, há duas versões. A da família fala de uma criança ${adjKid}. A dos vizinhos fala de bola no telhado.${gen}`,
      `Nascid${o} ${emC(bornCity)}, em ${G.birthYear}, ${F} passou a infância numa ${CLS[G.cls] || 'família como outra qualquer'}, numa casa com mais parente do que cadeira. Saiu de lá ${adjTxt}.${gen}`,
      `${emC(bornCity).replace(/^./, x => x.toUpperCase())}, os vizinhos ainda lembram de uma criança ${adjKid} que perguntava o preço de tudo. Era ${F}${parents ? ', ' + g('filho', 'filha') + ' de ' + parents : ''}.${gen}`
    ] : [])
  ]));
  // 2) estudo e trabalho
  const c2 = G.career || {}, e = G.edu || {};
  if (age >= 18) {
    const majors = e.majors || [], isFac = id => (B.MAJORS || []).some(m => m.id === id);
    const facs = majors.filter(isFac), mjId = facs.length ? facs[facs.length - 1] : (isFac(e.major) ? e.major : null);
    const mj = mjId && B.majorDef ? B.majorDef(mjId) : null;
    const gradM = mj ? (G.moments || []).filter(m => m.t === 'Formou-se em ' + mj.name).pop() : null;
    const honrasAqui = !!(f.honors && gradM && (G.log || []).some(b => b.age === gradM.age && (b.items || []).some(it => /formou com honras/.test(it.t || ''))));
    const maeViu = !!(mae && gradM && (mae.alive || (mae.deathYear != null && mae.deathYear >= gradM.year)));
    const facV = [`Diplomad${o} em ${mj ? mj.name : 'algo que ninguém sabia explicar'}, usava o diploma principalmente para ganhar discussão em churrasco.`];
    if (mj) facV.push(`Formou-se em ${mj.name} e passou o resto da vida respondendo pergunta de parente sobre o assunto.`, `Tinha diploma de ${mj.name}. O diploma ficava num canudo, o canudo ficava num armário, e a chave do armário vivia sumida.`, `Estudou ${mj.name} e lembrava com carinho de tudo, menos da matéria.`, `Formad${o} em ${mj.name}, guardou o convite da formatura e perdeu o diploma.`);
    if (maeViu) facV.push(`Formou-se em ${mj.name}. A mãe mandou fazer três cópias do diploma: uma para a sala, uma para a vizinha ver e uma de reserva.`);
    if (maeViu) facV.unshift(`Formou-se em ${mj.name}${honrasAqui ? ' com honras' : ''}, diploma que a mãe emoldurou na sala.`);
    const eduS = pick([
      ['Não teve muito estudo: "A escola da vida não dá diploma, mas dá calo", dizia.', 'Largou os estudos cedo e dizia ter se formado "na universidade da rua, com pós em boteco".', 'Saiu da escola antes da hora e aprendeu o resto na fila do banco, com gente mais velha.'],
      ['Parou no Ensino Fundamental, mas fazia conta de cabeça mais rápido que a calculadora do celular.', 'Estudou até o Fundamental e, mesmo assim, corrigia o português de todo mundo no grupo da família.', 'Parou no Fundamental e lia o jornal inteiro, inclusive os classificados. Agora está neles.'],
      ['Terminou o Ensino Médio e jurou, por décadas, que "ano que vem" faria faculdade.', 'Concluiu o Ensino Médio e guardou o diploma na mesma pasta dos manuais de eletrodoméstico.', `Com o Ensino Médio completo, considerava-se "praticamente formad${o}" em qualquer assunto do zap.`, 'Fez até o Ensino Médio e usou a fórmula de Bhaskara uma vez, para impressionar. Não impressionou.', 'Do Ensino Médio guardou uma camiseta assinada pela turma e nenhuma fórmula.'],
      ['Fez curso técnico e virou a pessoa que a família chamava para consertar o roteador.', 'Formou-se no técnico e nunca mais pagou para trocar um chuveiro.', 'Tinha curso técnico e uma caixa de ferramentas que não emprestava nem para a família.'],
      facV,
      ['Fez mestrado e mencionava isso em toda conversa, até na fila do pastel.', 'Tinha mestrado e citava a própria dissertação até em fila de banco.', 'Fez mestrado. A dissertação foi lida por quatro pessoas, e três eram da banca.'],
      [`${g('Doutor', 'Doutora')} de verdade, fazia questão de ser chamad${o} assim até na fila da padaria.`, 'Fez doutorado e passou anos explicando à família o que pesquisava. Ninguém entendeu, mas todos se orgulhavam.', 'Fez doutorado em quatro anos e passou os outros dizendo que a tese estava "quase virando livro".', `Fez doutorado. Em casa, continuou sendo a pessoa chamada quando a impressora parava.`]
    ][Math.min(6, Math.max(0, e.level || 0))]);
    const js = fx.jobs.map(d => lc1(B.jt(d.name))), topo = d => { const n = (G.flags.bestLvl || {})[d.id] || 0, l = d.ladder && d.ladder[Math.min(n, d.ladder.length - 1)]; return n > 0 && l ? lc1(B.jt(l[0])) : ''; }; // o cargo mais alto daquele emprego
    const t1 = js.length ? topo(fx.jobs[fx.jobs.length - 1]) : '';
    if (js.length > 1 && t1) js[js.length - 1] = t1;
    const l0 = js.length && fx.jobs[0].ladder && fx.jobs[0].ladder[0], j0 = l0 ? lc1(B.jt(l0[0])) : js[0]; // por onde entrou
    let jobS = '';
    if (js.length === 1) jobS = t1 && t1 !== js[0] ? (fx.fired ? `Entrou como ${j0}, virou ${t1} e foi demitid${o} ${vezes(fx.fired)}.` : `Começou como ${j0} e chegou a ${t1}.`) : `Trabalhou como ${js[0]}${fx.fired ? ' e foi demitid' + o + ' ' + vezes(fx.fired) : ''}.`;
    else if (js.length === 2) jobS = `Trabalhou como ${js[0]} e como ${js[1]}${fx.fired ? ', e foi demitid' + o + ' ' + vezes(fx.fired) : ''}.`;
    else if (js.length > 2) jobS = `Passou por ${js.length} empregos, de ${js[0]} a ${js[js.length - 1]}, e ${fx.fired ? 'foi demitid' + o + ' ' + vezes(fx.fired) : 'nunca foi demitid' + o + ' (diz a lenda)'}.`;
    const tails = [];
    if (c2.fb && c2.fb.stage && c2.fb.stage !== 'base') { const b = c2.fb, q = [f.worldCup ? `foi campe${o === 'a' ? 'ã' : 'ão'} do mundo` : '', b.ballon ? `ganhou ${b.ballon > 1 ? b.ballon + ' Bolas de Ouro' : 'uma Bola de Ouro'}` : '', b.caps >= 10 ? `vestiu a camisa da Seleção ${b.caps} vezes` : '', b.titles > 1 ? `levantou ${b.titles} taças` : ''].filter(Boolean); tails.push(`${q.length ? 'No futebol, ' + q.join(', ') : `Jogou futebol profissional${b.club ? ' no ' + b.club : ''}`} e comemorava gol até em pelada de churrasco.`); }
    if (c2.music && c2.music.hits) tails.push(`Emplacou ${c2.music.hits === 1 ? 'um hit' : c2.music.hits + ' hits'} ` + pick(['e, no karaokê, escolhia sempre a música dos outros.', 'e nunca deixou ninguém cantar parabéns no tom errado.', `e pedia para baixar o rádio quando tocava. Depois pedia para aumentar.`]));
    if (c2.act && c2.act.lvl >= 3) tails.push(pick(['Brilhou na TV e nunca mais conseguiu ir ao mercado em paz.', 'Viveu tanta gente na TV que assinava recibo com o nome errado.', 'Morreu quatro vezes em cena. A família conta que as outras foram mais demoradas.']));
    if (c2.pol && c2.pol.terms) tails.push(c2.pol.terms > 3 ? `Foi eleit${o} ${vezes(c2.pol.terms)} e prometeu, em todas, "a mudança que o povo merece".` : c2.pol.terms === 1 ? `Foi eleit${o} uma vez, prometendo "a mudança que o povo merece".` : `Foi eleit${o} ${vezes(c2.pol.terms)} e prometeu, em todas, "a mudança que o povo merece".`);
    const tdv = (G.ft && G.ft.v2) || (G.td && G.td.v), tdh = ((G.td && G.td.h) || []).concat(tdv && tdv.cid ? [[tdv.cy || tdv.y0 || G.year, G.year, '', tdv.tc || 0]] : []), tda = tdh.reduce((s, h) => s + Math.max(0, h[1] - h[0]), 0), tdt = tdh.reduce((s, h) => s + (h[3] || 0), 0);
    if (tda >= 3) tails.push(`Foi técnic${o} ${tdh.length > 1 ? `de ${tdh.length} times` : tdh[0][2] ? `do ${tdh[0][2]}` : 'de futebol'}${tdt ? `, levantou ${tdt === 1 ? 'uma taça' : tdt + ' taças'}` : ''}${pick([' e dava instrução até para quem estacionava na rua', ' e nunca mais viu um jogo sentado', '. No supermercado, organizava a fila em duas linhas de quatro'])}.`);
    const tbp = G.tube ? Math.max(G.tube.peak || 0, G.tube.subs || 0) : 0;
    if (tbp >= 10000) tails.push(`Teve o canal “${G.tube.name}”, com ${fols(tbp).replace(/ de seguidores$| seguidores$/, m => (/ de /.test(m) ? ' de inscritos' : ' inscritos'))}${pick([', e pedia para deixar o like até em bilhete de geladeira', ', e dizia “fala, galera” ao entrar no elevador', '. A luz de gravar ficou acesa no corredor até hoje'])}.`);
    const mrl = ((G.mr && G.mr.l) || []).filter(p => p.k === 'f');
    if (mrl.length) tails.push(`Pôs o próprio rosto em ${mrl.length === 1 ? `“${mrl[0].n}”` : mrl.length === 2 ? `dois produtos, “${mrl[0].n}” e “${mrl[1].n}”` : `${mrl.length} produtos, de “${mrl[0].n}” a “${mrl[mrl.length - 1].n}”`}${pick([', e a família ainda tem caixa fechada na garagem', ' e comprava escondido, para ajudar na conta', '. No mercado, virava a embalagem de costas quando estava com pressa'])}.`);
    const jog = G.ob && Array.isArray(G.ob.jg) ? G.ob.jg : [], esp = jog.length && B.obD && B.obD.ESP && B.obD.ESP[jog[jog.length - 1].m];
    if (esp) tails.push(`Disputou os Jogos ${jog.length > 1 ? vezes(jog.length) + ' ' : ''}${esp.e} e guardou a credencial na gaveta dos talheres.`);
    const inv = G.ce && Array.isArray(G.ce.l) ? G.ce.l.filter(I => !I.au).length : 0;
    if (inv >= 3) tails.push(`Deixou ${inv} invenções, e a família ainda usa duas sem saber para que servem.`);
    if (!js.length && (G.biz || []).length) tails.push(`Tocou o próprio negócio, ${G.biz[0].name}, e nunca conseguiu folga com a chefia, que era ${g('ele mesmo', 'ela mesma')}.`);
    // quem viveu do palco, do campo ou do voto: a carreira vem primeiro, e o emprego comum vira "também"
    if (tails.length && js.length) jobS = js.length <= 2 ? `Também trabalhou como ${js.join(' e como ')}.` : `Também passou por ${js.length} empregos, de ${js[0]} a ${js[js.length - 1]}.`;
    const nov = foiTambem(G, g); if (nov.length && !tails.length && !js.length) { jobS = nov.shift(); tails.push(''); }
    const nEsp = tails.length, ult = fx.jobs[fx.jobs.length - 1];
    if (f.topCareer) tails.push(pick(['Chegou ao topo da carreira e passou a chamar todo mundo de "meu querido".', ult && ((ult.req && ult.req.edu) || 0) >= 3 ? 'Chegou ao topo da carreira e ganhou uma sala com vista para o estacionamento.' : 'Chegou ao topo da carreira e continuou chegando dez minutos antes.', 'Chegou ao topo da carreira. Lá em cima, contava, o café era o mesmo.', 'Chegou ao topo da carreira e descobriu que o topo tem mais reunião.', 'Chegou ao topo da carreira sem nunca aprender a usar a impressora.', 'Chegou ao topo da carreira e guardou até o fim o primeiro recibo de pagamento.']));
    if (f.retired) tails.push(pick([`Aposentou-se e virou fiscal voluntári${o} de obras na calçada.`, 'Aposentou-se e passou a acordar às 5h só para não fazer nada.', 'Aposentou-se numa sexta. Na segunda, acordou na hora de sempre, vestiu a roupa do trabalho e foi comprar pão.', 'Depois de se aposentar, nunca mais soube que dia era. Perguntava na padaria.', 'Aposentou-se e continuou com opinião sobre o horário do ônibus, que já não pegava.']));
    if (!js.length && !tails.length && age >= 25) jobS = nw >= 1e6 * cpi ? pick([`Nunca teve emprego. O dinheiro trabalhava por ${g('ele', 'ela')}, inclusive aos domingos.`, 'Na ficha do médico, em "profissão", escrevia "depende do dia". Nunca bateu ponto, e o gerente do banco ligava no aniversário.', `Não trabalhou um dia sequer e reclamava da segunda-feira como todo mundo.`]) : pick([`Nunca se rendeu ao sistema: não teve um emprego formal sequer. "Sou ${g('empreendedor', 'empreendedora')} de mim mesm${o}", dizia, do sofá.`, 'Passou a vida entre um bico e outro. Na carteira de trabalho, a única anotação é um telefone.', 'Nunca teve emprego registrado e, mesmo assim, chegava atrasado a tudo.'.replace('atrasado', 'atrasad' + o)]);
    const uma = nEsp ? pick(tails.slice(0, nEsp)) : tails.length ? pick(tails) : '', todas = nEsp > 1 ? tails.slice(0, nEsp) : [];
    paras.push((nEsp ? [eduS, todas.length ? '' : uma, jobS] : [eduS, jobS, uma]).filter(Boolean).join(' '));
    if (todas.length || nov.length) paras.push(todas.concat(nov.slice(0, 2)).join(' ')); // quem teve mais de uma vida pública não cabe numa frase só
  } else if (age >= 5) {
    const where = STAGE[e.stage];
    paras.push(where ? `Estava ${where}, e a professora garante: "Ia longe. Outro dia já tinha ido até a cantina no meio da prova."` : age >= 12 ? `Tinha largado a escola e jurava que ia ser ${g('influenciador', 'influenciadora')} digital.` : 'Ainda nem tinha começado a estudar direito, mas já sabia todas as músicas de abertura de desenho.');
    const nov = foiTambem(G, g); if (nov.length) paras.push(nov.slice(0, 2).join(' '));
  }
  // 3) amor e família
  if (age >= 16) {
    const s3 = [];
    const longo = fx.mar === 0 && (G.npcs || []).filter(p => ['noivo', 'namorado'].includes(p.rel) && (p.together || 0) >= 6).sort((x, y) => y.together - x.together)[0];
    const antes = fx.mar === 0 && (G.npcs || []).filter(p => p.rel === 'ex' && p !== longo && (p.together || 0) >= 6).sort((x, y) => y.together - x.together)[0];
    if (longo && antes) s3.push(`Nunca se casou no papel. Foram ${B.anos(antes.together)} com ${B.first(antes)} e ${longo.together} com ${B.first(longo)}. "Papel amassa", dizia.`);
    else if (antes) s3.push(`Nunca se casou no papel, mas passou ${B.anos(antes.together)} com ${B.first(antes)}. "Papel amassa", dizia.`);
    else if (longo) s3.push(longo.rel === 'noivo' ? `Nunca marcou a data do casamento: foram ${B.anos(longo.together)} com ${B.first(longo)}, e a aliança de noivado nunca saiu do dedo.` : `Nunca se casou no papel. Foram ${B.anos(longo.together)} de namoro com ${B.first(longo)}, e o convite "sai ano que vem".`);
    else if (fx.mar === 0 && age >= 30) s3.push(pick(['Nunca se casou: "Compromisso, só com a cama", repetia.', 'Nunca se casou e dizia que era por opção. Nunca disse de quem.', 'Nunca se casou e dormia no meio da cama, com convicção.', 'Nunca se casou. Tinha duas xícaras, para o caso.']));
    else if (fx.mar === 1 && fx.spouse) { const y = B.first(fx.spouse); s3.push(pick([`Foi casad${o} com ${y}, que agora herda a senha do Bobflix.`, `Deixa ${y}, com quem foi casad${o} e dividia tudo, menos a sobremesa.`, `Deixa ${y}, que já dormiu no meio da cama e não gostou.`, `Foi casad${o} com ${y}. ${B.gpar(fx.spouse, 'Os dois', 'As duas')} tinham uma conta conjunta e duas versões de como se conheceram.`, `Foi casad${o} com ${y}. A última discussão foi sobre pano de prato, e ${y} diz que ganhou.`])); }
    else if (fx.mar >= 2) s3.push(`Casou-se ${vezes(fx.mar)}${fx.div ? ' e se divorciou ' + vezes(fx.div) : ''}` + pick(['. Os amigos já nem devolviam o terno.', '. Usou o mesmo fotógrafo, que no fim já dava desconto.', '. A lista de presentes foi sempre a mesma. Sobraram quatro liquidificadores.']));
    else if (fx.mar === 1 && fx.div >= 1) s3.push(pick(['Casou-se uma vez, divorciou-se uma vez e jurou "nunca mais" por escrito, com firma reconhecida.', 'Casou-se uma vez, divorciou-se uma vez e recomendava as duas experiências.', 'Casou-se, divorciou-se e ficou com metade dos pratos. Achava que era a melhor metade.']));
    else if (fx.mar >= 1 && fx.lateSpouse) { const nv = (G.npcs || []).filter(p => ['noivo', 'namorado'].includes(p.rel) && (p.together || 0) >= 1).sort((x, y) => y.together - x.together)[0]; s3.push(nv ? `Ficou viúv${o} de ${B.first(fx.lateSpouse)} e, quando já não esperava nada, abriu espaço no sofá para ${B.first(nv)}.` : (y => pick([`Ficou viúv${o} de ${y} e nunca mais deixou ninguém mexer no controle remoto.`, `Ficou viúv${o} de ${y} e continuou respondendo "a gente" quando perguntavam como ia.`, `Ficou viúv${o} de ${y} e dormiu até o fim do mesmo lado da cama.`, `Ficou viúv${o} de ${y} e continuou comprando o biscoito de que só ${y} gostava.`, `Ficou viúv${o} de ${y}. Na agenda, o aniversário de ${y} seguiu marcado, com lembrete um dia antes para comprar o presente.`]))(B.first(fx.lateSpouse))); }
    if (fx.partnersN >= 5) s3.push(`Teve ${fx.partnersN} namoros documentados (e outros que a família prefere esquecer).`);
    if (fx.kidsN) {
      const kAll = (G.npcs || []).filter(p => p.rel === 'filho'), gk = fx.grand, praia = (G.assets || []).some(a => /praia/i.test(a.name)) ? '' : ' (que não existe)';
      const k = fx.kidsN === 1 ? (kAll[0] ? B.gp(kAll[0], 'um filho', 'uma filha') : 'um filho') : `${fx.kidsN} ${kAll.length === fx.kidsN && kAll.every(x => x.g === 'f') ? 'filhas' : 'filhos'}`;
      const gt = gk.length ? (gk.length === 1 ? B.gp(gk[0], ' e um neto', ' e uma neta') : ` e ${gk.length} netos`) : '';
      s3.push(fx.kidsN === 1 && !gk.length && fx.kidsAlive.length ? `Teve ${k}, ` + pick([`que já perguntou quem fica com a casa de praia${praia}.`, 'que já saiu do grupo da família para resolver a herança com calma.', 'que promete não brigar no inventário. Nem teria com quem.', `que achou guardados todos os boletins, inclusive os ruins.`, 'que ficou com a chave, as plantas e a senha do Wi-Fi.']) : fx.kidsAlive.length ? `Teve ${k}${gt}, ` + pick([`que já disputam quem fica com a casa de praia${praia}.`, 'que já criaram um grupo no zap só para discutir a herança.', 'que prometem não brigar no inventário (ninguém acredita).', `que descobriram no velório que ${kAll.concat(gk).every(x => x.g === 'f') ? 'cada uma era a preferida' : 'cada um era o preferido'}.`, 'que contam a mesma história de infância com culpados diferentes.', 'que já dividiram as lembranças e empacaram na panela de pressão.']) : `Teve ${k}${gt}.`);
    } else if (fx.kidsN === 0 && age >= 35) s3.push(pick(['Não teve filhos, mas tinha opiniões firmes sobre como criar os dos outros.', 'Não teve filhos: "Meus filhos são minhas plantas", dizia, enquanto elas morriam.', `Não teve filhos e era ${g('o convidado', 'a convidada')} que dava o presente barulhento.`, 'Não teve filhos e guardava os brinquedos das visitas numa caixa com etiqueta.']));
    const pet = fx.petsAlive[0];
    if (pet && s3.length < 2) { const sp = String(pet.species || 'pet'); s3.push(`${pet.first}, ${/a$/.test(sp) ? 'a' : 'o'} ${sp.toLowerCase()} da casa, é quem mais vai sentir falta.`); }
    if (s3.length) paras.push(s3.slice(0, 2).join(' '));
  }
  // 4) dinheiro, fama e encrencas
  const s4 = [];
  const rec = G.record || [];
  if (fx.jailYears > 0) {
    const crimes = [...new Set(rec.filter(r => r.years > 0).map(r => r.crime))].slice(0, 2);
    s4.push(`Passou ${B.anos(fx.jailYears)} atrás das grades${crimes.length ? ' por ' + joinE([...new Set(crimes.map(x => String(x).replace(/ e fuga$/, '')))].concat(crimes.some(x => / e fuga$/.test(x)) ? ['tentar fugir'] : [])) : ''}, período que chamava de "intercâmbio".`);
  } else if (rec.length) s4.push(`Teve uma passagem pela delegacia por ${rec[0].crime}, assunto proibido nos almoços de domingo.`);
  if (fx.peakFame >= 40) {
    const clips = (G.press && G.press.clips) || [];
    const fol = fx.followers >= Math.max(1000, B.fameAudience(G.fame || 0) * 0.3) ? `Com ${fols(fx.followers)} no Bobogram, ` : 'Famos' + o + ', ';
    const semVc = clips.filter(x => !YOU.test(x.t)), mom = semVc.filter(x => x.k === 'm'), bestClips = [mom.filter(x => /coroad[oa] r(ei|ainha)|eleit[oa] president|campe(ão|ã) do mundo/i.test(x.t)), mom.filter(x => /campe|Ouro|eleit|president|Prêmio|Boboywood|Copa|especial “|programa “|com o circo/i.test(x.t) && !/ Viu o | viu o /.test(x.t)), mom, semVc, clips].find(a => a.length) || clips;
    s4.push(clips.length ? `${fol}foi manchete ${vezes(clips.length)}. A mais lembrada: "${pick(bestClips).t}".` : `${fol}era reconhecid${o} até na fila do pão.`);
  }
  if (fx.real >= 1e6) s4.push(`Deixa um patrimônio de ${money(nw)}${hoje(nw, G)}${(G.npcs || []).some(p => p.alive && /^(filho|neto|conjuge|irmao|mae|pai|sobrinho)$/.test(p.rel)) ? pick([', que os herdeiros prometem dividir "sem briga" (o advogado riu)', ' e uma coleção de sacolas dentro de sacola. Sobre as sacolas ainda não houve acordo', '. A família soube do valor pelo jornal', '. Primos de terceiro grau já ligaram para saber se estava tudo bem']) : ' e nenhum herdeiro. O advogado perguntou de novo'}.`);
  else if (nw < -1000) s4.push(`Deixa dívidas de ${money(-nw)}${hoje(-nw, G)} ${pick([' e um carnê das Casas Bobo em aberto', ' e três cobradores que mandaram flores', '. O gerente do banco esteve no velório e não tocou no assunto'])}.`);
  const fw = m => String(m.tg).split(' ')[0], np = t => String(t).replace(/\s*\([^)]*\)\s*$/, '');
  const ja = paras.join(' '), fts = feats6.filter(m => !['⛓️', '🌠'].includes(m.icon) && icw(m) >= 6 && !YOU.test(m.tg) && !OUTRO(m.tg) && !ja.includes(np(m.tg)) && !DITO.some(([a, b]) => a.test(m.tg) && b.test(ja))).filter((m, i, a) => a.findIndex(x => fw(x) === fw(m) || (/Carnaval/.test(x.tg) && /Carnaval/.test(m.tg))) === i).sort((a, b) => TIME.test(a.tg) - TIME.test(b.tg)).slice(0, 2).sort((a, b) => a.age - b.age);
  if (s4.length < 2 && fts.length === 2 && age >= 14) s4.push(pick([`Entre os grandes momentos: ${fez(np(fts[0].tg))} (aos ${fts[0].age}) e ${fez(np(fts[1].tg))} (aos ${fts[1].age}).`, `Aos ${fts[0].age}, ${fez(np(fts[0].tg))}. Aos ${fts[1].age}, ${fez(np(fts[1].tg))}. O resto, a família conta no portão.`, `Nas festas, contava sempre as mesmas duas: a de quando ${fez(np(fts[0].tg))}, aos ${fts[0].age}, e a de quando ${fez(np(fts[1].tg))}, aos ${fts[1].age}.`]));
  if (s4.length < 2 && G.karma >= 85) s4.push(pick(['Doava sangue, ajudava velhinhas a atravessar a rua e devolvia troco errado.', 'Devolvia o carrinho do mercado até na chuva.', 'Segurava a porta do elevador até para quem ainda estava na rua.']));
  else if (s4.length < 2 && G.karma <= 15) s4.push(pick(['Furava fila, estacionava em vaga de idoso e nunca devolveu um pote de sorvete emprestado.', 'Apertava o botão de todos os andares e descia no segundo.', 'Pedia uma batata frita, "só uma", e comia metade.']));
  if (!s4.length && fx.earned > 0 && age >= 18) s4.push(pick([`Ao longo da vida, ganhou ${money(fx.earned)}. Em coxinhas dá ${B.num(Math.max(1, Math.round(fx.earned / (8 * cpi))))}, e a família pediu para refazer a conta.`, `Ganhou ${money(fx.earned)} em toda a vida e sabia dizer para onde foi quase tudo.`, `Ganhou ${money(fx.earned)} ao longo da vida. O recibo mais antigo estava na carteira, e ninguém sabe do quê.`]));
  if (s4.length) paras.push(s4.slice(0, 2).join(' '));
  // 5) fecho
  const s5 = [];
  if (dreamDef && dreamDef.id === 'amor' && !G.dreamDone && fx.mar > 0) s5.push('Sonhava em encontrar o amor da vida. Casou enquanto procurava.');
  else if (dreamDef && dreamDef.id === 'rico' && !G.dreamDone && nw >= 1e6) s5.push(`Sonhava em ${dream}. Ficou, numa época em que um milhão já não impressionava a padaria.`);
  else if (dreamDef && age >= 14) s5.push(`Sonhava em ${dream}${G.dreamDone ? ' e conseguiu, aos ' + B.anos(G.dreamDone) + '.' + pick(['', ' Na semana seguinte, já estava reclamando do preço do tomate.', ' Contou no portão, com a mão no peito. A rua já sabia.']) : ', ' + pick([...(age >= 30 ? ['mas respondia "ano que vem" com uma convicção que dava gosto.', 'e chegou a comprar a pasta para guardar os documentos.', 'mas sempre aparecia uma louça.'] : []), 'mas deixou para a próxima encarnação.', 'mas a vida tinha outros planos (e boletos).', 'mas ficou só no quadro dos sonhos atrás da porta do guarda-roupa.'])}`);
  s5.push(`${F} ${causeClause(G, cause)} aos ${age < 1 ? 'poucos meses de vida' : B.anos(age)}, ${emC(city)}.`);
  if (age < 14) s5.push(pick(['A despedida será na escola, com balões e o lanche favorito de ' + F + '.', 'Os amigos da rua vão soltar pipa em homenagem.']));
  else {
    // o lugar do velório bate com o que o velório conta (presídio, espaço, realeza, gente muito famosa)
    const vSp = G.prison ? 'O velório será no pátio do presídio, com autorização especial.' : (G.space && G.space.away) ? 'O velório será na Terra, com um capacete vazio em cima do caixão.'
      : (G.royal && ['monarch', 'heir'].includes(G.royal.st)) ? 'O velório será na Catedral Real da Bobônia, com a Guarda Real de luvas brancas.' : null;
    if (vSp) s5.push(vSp);
    else if ((G.fame || 0) >= 70 && nw >= -1000) s5.push(pick(['O velório será no ginásio da cidade, com telão, cordão de isolamento e fila dobrando o quarteirão.', 'O velório será transmitido ao vivo no Bobogram, com o filtro de cachorrinho desativado.', 'A família pede que, em vez de flores, mandem coxinhas.']));
    else s5.push(nw < -1000 ? 'Em vez de flores, a família aceita Pix.' : pick(((B.sys.funeral || {}).semSalao || ((g, l) => l))(G, ['O velório será no salão de festas do prédio, com pão de queijo liberado.', 'O velório será na quadra da escola, ao som de sertanejo de sofrência.', 'O velório será transmitido ao vivo no Bobogram, com o filtro de cachorrinho desativado.', 'O velório será na casa da família. Favor tirar o sapato.', 'O velório será no clube do bairro, logo depois do bingo.', 'A família pede que, em vez de flores, mandem coxinhas.', 'Traje do velório: esporte fino. Chinelo só se for de marca.'])));
  }
  paras.push(s5.join(' '));

  // frase célebre
  const Q = [];
  const qa = (w, t) => Q.push({ w, t });
  if (fx.real >= 1e6) qa(3, 'Dinheiro não traz felicidade. Mas paga o Ubobo até ela.');
  if (nw < -1000) qa(3, 'Pode botar na minha conta.');
  if (B.trait('preguicoso')) qa(3, 'Amanhã eu começo. Sem falta.');
  if (fx.mar >= 2 || B.trait('romantico')) qa(2, 'Dessa vez é pra sempre.');
  if (rec.length) qa(3, 'Eu sou inocente. Mais ou menos.');
  if (fx.peakFame >= 40) qa(3, 'Não me reconheceram sem filtro.');
  if (B.trait('genio')) qa(2, 'Na verdade, é bem simples.');
  if (B.trait('otimista')) qa(2, 'Relaxa, vai dar tudo certo!');
  if (B.trait('azarado')) qa(2, 'O que mais pode dar errado?');
  if (B.trait('economico')) qa(2, 'Pra que comprar, se dá pra pegar emprestado?');
  if (B.trait('gastador')) qa(2, 'Tava na promoção, eu economizei!');
  if (B.trait('ansioso')) qa(2, 'Será que eu deixei o gás ligado?');
  if (fx.kidsN >= 3) qa(2, 'Quem mexeu no meu controle remoto?');
  if (age < 14) qa(4, 'Só mais cinco minutinhos!');
  ['Só vou ali e já volto.', 'Tá, mas e o pão de queijo?', 'Eu avisei que isso não ia dar certo.', 'Faltou avisar que era pra levar a vida a sério.', 'Deixa que eu levo.', 'Depois eu vejo isso.', 'Já comeu?', 'Eu só vim olhar.'].forEach(t => qa(1, t));
  let qr = R() * Q.reduce((t, q) => t + q.w, 0), quote = Q[Q.length - 1].t;
  for (const q of Q) { qr -= q.w; if (qr <= 0) { quote = q.t; break; } }
  const qYear = G.birthYear + Math.max(age >= 15 ? 15 : 0, Math.floor(R() * Math.max(1, age)));
  const quoteBy = `— ${F}, em ${Math.min(qYear, G.year)}${pick([' (segundo testemunhas)', ', sem contexto nenhum', ', num almoço de domingo', ''])}`;

  // classificados
  const ads = [];
  const ad = (w, t) => ads.push({ w, t });
  const sk = G.skills || {};
  ad(1, `Vende-se: coleção de figurinhas de ${F}, faltando só a dourada (existe, dizem). Tratar com a família.`);
  const car = (G.assets || []).find(a => a.kind === 'carro');
  if (car) ad(2, `Vende-se: ${car.name}. ${g('Dono cuidadoso', 'Dona cuidadosa')}: nunca passou dos 80 km/h (o radar discorda).`);
  const house = (G.assets || []).find(a => a.kind === 'casa');
  if (house) ad(2, `Aluga-se: ${lc1(house.name)}${house.si ? '' : ' ' + emC(city)}. Acompanha o fantasma de ${F}, que não paga condomínio, mas rega as plantas.`);
  const pet = fx.petsAlive[0];
  if (pet) ad(2.5, `Procura-se: lar para ${pet.first}, que era de ${F}. Acostumad${pet.g === 'f' ? 'a' : 'o'} ${/^(Cachorro|Gato)$/.test(pet.species) ? 'a dormir na cama e a comer picanha' : pet.species === 'Papagaio' ? 'a dar palpite e a ficar com a última palavra' : 'a ser o centro da sala'}.`);
  if ((sk.violao || 0) >= 30) ad(2, `Vende-se: violão de ${F}. Só toca três acordes, mas toca com emoção.`);
  else if ((sk.piano || 0) >= 30) ad(2, `Vende-se: piano de ${F}. Desafinado só no dó (e no ré, e no mi).`);
  if (nw < -1000) ad(3, `Procura-se: herdeiro corajoso para assumir as dívidas de ${F}. Paga-se em pão de queijo.`);
  if (G.job) { const jt = B.jobTitle(); if (jt && jt !== '—') ad(2, `Precisa-se: ${lc1(jt)} para a vaga deixada por ${F}. ${G.cx && G.cx.on && G.cx.df ? 'Requisito: mandar no cachorro, que nunca obedeceu.' : pick(['Requisito: aguentar o chefe.', 'A cadeira já vem regulada.', 'Café incluso. O café é fraco.'])}`); }
  if ((f.books || 0) >= 5) ad(1.5, `Doa-se: ${f.books} livros de ${F}, quase todos com a orelha dobrada na página 12.`);
  if ((f.trips || 0) >= 3) ad(1.5, `Vende-se: mala de viagem com ${f.trips} viagens nas costas. A rodinha range, mas chega.`);
  if (fx.kidsN >= 3) ad(2, `Doa-se: berço que já embalou ${fx.kidsN} filhos de ${F}. Marcas de mordida de brinde.`);
  if (fx.mar >= 1) ad(1.5, `Vende-se: ${g('terno de casamento', 'vestido de noiva')} de ${F}, usado ${fx.mar === 1 ? 'uma única vez' : 'em ' + fx.mar + ' casamentos'}.`);
  for (const x of novo('anuncios', G, g) || []) ad(x[0], x[1]);
  if (fx.peakFame >= 40) ad(2, `Vende-se: autógrafo de ${F}. Valorizou 300% desde ontem.`);
  if (f.escaped) ad(2.5, `Vende-se: colher que ${F} usou para cavar um túnel. Pouco uso, muita história.`);
  else if (fx.jailYears > 0) ad(1.5, `Doa-se: uniforme laranja de ${F}. Tamanho único, cheirinho de saudade.`);
  if (age < 14) { ad(2, `Vende-se: bicicleta de ${F}, com rodinhas e muitas histórias.`); ad(1.5, `Doa-se: coleção de cards de Bobomon de ${F}. Os brilhantes, não.`); }
  else {
    const ay = Math.max(G.birthYear + 14, G.year - 1 - Math.floor(R() * 20));
    ad(1, `Perdeu-se: a furadeira que ${F} emprestou em ${ay}. Quem está com ela sabe.`);
    if (age < 25) { ad(1, `Procura-se: o outro pé das meias de ${F}. A família tem dezenove primeiros.`); ad(1, `Devolvem-se: três moletons que ${F} pegou emprestados. Um deles tem nome na gola.`); }
    if (age >= 25) { ad(1, `Doam-se: catorze chaves de ${F}. Nenhuma abre nada na casa.`); ad(1, `Procura-se: a receita de ${F}. A que ficou com a vizinha está sem um ingrediente.`); ad(1, `Devolve-se: a travessa que ${F} pegou emprestada em ${ay}. A família não sabe de quem é.`); ad(1, `Doam-se: carregadores de ${F}, todos de aparelhos que não existem mais.`); }
    if (age >= 25) { ad(1, `Vende-se: bicicleta de ${F}. Andou duas vezes, as duas em janeiro.`); if ((sk.violao || 0) < 30) ad(1, `Vende-se: violão de ${F}, com a revista “Aprenda em dez dias” aberta no terceiro dia.`); }
    if (age >= 55) { ad(1, `Vaga: quarto lugar na mesa de dominó, que era de ${F}. É preciso saber perder.`); ad(1, `Vende-se: rádio de pilha de ${F}. Pega uma estação só, mas pega bem.`); }
    ad(1, `Compra-se: senha do Wi-Fi de ${F}. Ninguém nunca soube.`);
    ad(1, `Troca-se: 37 potes de sorvete com feijão dentro, herança de ${F}, por qualquer coisa.`);
    ad(1, `Leilão: a air fryer de ${F}. Lance inicial de ${money(Math.round(300 * cpi))}; herdeiros já brigam.`);
    if (age >= 25) ad(1, `Vende-se: esteira ergométrica de ${F}, usada como cabide desde ${Math.max(G.birthYear + 18, G.year - 1 - Math.floor(R() * 15))}.`);
  }
  const chosen = [];
  for (let k = 0; k < 3 && ads.length; k++) {
    let r = R() * ads.reduce((t, a) => t + a.w, 0), i = ads.length - 1;
    for (let j = 0; j < ads.length; j++) { r -= ads[j].w; if (r <= 0) { i = j; break; } }
    chosen.push(ads.splice(i, 1)[0].t);
  }

  // tempo e horóscopo (a mínima respeita o clima da cidade: em Teresina ninguém amanhece com oito graus)
  const fic = B.sys.cidades && B.sys.cidades.info ? B.sys.cidades.info(city) : null;
  const tMin = fic ? (fic.cl === 'quente' || fic.r === 'Norte' ? 21 : fic.cl === 'frio' ? 7 : 12) : B.sys.travel && B.sys.travel.frio && B.sys.travel.frio(G) ? 2 : 11;
  const weather = `${city}: ${pick(['céu nublado com 90% de chance de saudade', 'sol entre nuvens e pancadas de fofoca à tarde', 'garoa fina de lágrimas pela manhã', 'tempo seco, igual ao humor do síndico', 'frente fria vinda do grupo da família', 'chuva de "meus pêsames" no zap ao longo do dia', 'neblina forte — estacionamento vira caça ao tesouro', 'chuva às cinco, na hora em que todo mundo estendeu a roupa', 'sol de manhã, sol de tarde e alguém dizendo que vai chover', 'céu limpo, do tipo que a família chama de dia de lavar cortina', 'vento fraco, suficiente para levar um chapéu e nenhuma dívida'])}. Mínima de ${tMin + Math.floor(R() * (tMin > 15 ? 6 : 10))}°C; máxima de "${pick(['que calor, hein', ...(tMin > 6 ? ['derrete o asfalto', 'pede um ventilador'] : []), 'mais quente que fofoca de velório', 'deixa a janela aberta', 'leva um casaco, por via das dúvidas', 'a de ontem, com mais reclamação'])}".`;
  const sign = me.sign && me.sign[0];
  const horo = sign ? `${sign}: ` + pick([`dia péssimo para ${F}. Para os demais nativos, tudo ótimo.`, `os astros pedem calma, e pedem desculpa a ${F}.`, `a coluna de ontem prometia um ótimo fim de semana para ${F}. A redação lamenta.`, ...(age >= 14 ? ['semana boa para viagens longas. Não era bem isso.', `hoje não é dia de começar nada. ${F} concorda.`, `número da sorte, ${7 + Math.floor(dd / 2)}. ${F} jogava sempre em outro.`] : [])]) : `Horóscopo: dia péssimo para ${F}. Para o resto, tudo ótimo.`;
  const moon = pick(['Lua minguante, igual à conta bancária de todo mundo.', 'Lua cheia (de opinião).', 'Lua nova, mas com cara de usada.', 'Lua cheia. Os cachorros da rua confirmam.', 'Lua nova. Não dá para ver, mas a redação acredita.', 'Lua minguante. A conta de luz, crescente.', 'Lua crescente. O motivo está sendo apurado.']);

  return { paper: paper.n, slogan: paper.s, big: !!paper.big, edition, price, place: city, date, kicker, head, sub, caption, paras, quote, quoteBy, feats, ads: chosen, weather, horo, moon, main };
};

// texto puro (para testes e para quem quiser copiar)
P.obitText = o => [
  `${o.edition} | ${o.price}`, o.paper.toUpperCase(), o.slogan, `${o.place} · ${o.date}`, '', `[${o.kicker.toUpperCase()}]`, o.head, o.sub, '', o.caption, '',
  'QUEM FOI', ...o.paras.map(p => '  ' + p), '', `“${o.quote}” ${o.quoteBy}`,
  '', 'CLASSIFICADOS', ...o.ads.map(a => '  ' + a), '', 'TEMPO', '  ' + o.weather, '  ' + o.horo, '  ' + o.moon
].join('\n');

const adHtml = t => { const i = t.indexOf(': '); return i > 0 && i < 24 ? `<p><b>${esc(t.slice(0, i))}:</b> ${esc(t.slice(i + 2))}</p>` : `<p>${esc(t)}</p>`; };
P.obitHtml = (o, G = B.G) => {
  const L = o.paper.length, ms = L <= 13 ? 34 : L <= 18 ? 29 : L <= 24 ? 25 : 21;
  let photo = '';
  try { photo = B.avatar(Object.assign({}, G.me, { id: 'press', alive: true, bond: 72 }), { plain: true }); } catch (e) { photo = ''; }
  return `<div class="px-np">
  <div class="px-top"><span>${esc(o.edition)}</span><span>${esc(o.price)}</span></div>
  <div class="px-mast" style="font-size:${ms}px">${esc(o.paper)}</div>
  <div class="px-slog">${esc(o.slogan)}</div>
  <div class="px-date"><span>${esc(o.place)}</span><span>${esc(o.date)}</span></div>
  <span class="px-kick">${esc(o.kicker)}</span>
  <h3 class="px-head">${esc(o.head)}</h3>
  <p class="px-sub">${esc(o.sub)}</p>
  <figure class="px-fig"><div class="px-ph">${photo}</div><figcaption>${esc(o.caption)}</figcaption></figure>
  <h4 class="px-h">Quem foi ${esc(G.me.first)}</h4>
  <div class="px-cols">${o.paras.map(p => `<p>${esc(p)}</p>`).join('')}</div>
  <blockquote class="px-q"><span>“${esc(o.quote)}”</span><cite>${esc(o.quoteBy)}</cite></blockquote>
  <div class="px-foot"><div><h4 class="px-h">Classificados</h4>${o.ads.map(adHtml).join('')}</div><div><h4 class="px-h">Tempo</h4><p>${esc(o.weather)}</p><p>${esc(o.moon)}</p><p><b>Horóscopo</b> ${esc(o.horo)}</p></div></div>
</div>
<button class="btn px-cardbtn" type="button">🖼️ Baixar cartão da vida</button>`;
};

// ======================================================================
// cartão da vida (canvas 1080x1350 → PNG)
// ======================================================================
const CW = 1080, CH = 1350, INK = '#1c1530', SUN = '#ffc83d', TOM = '#ff5a4e';
const FT = "'Fredoka', 'Nunito', system-ui, sans-serif", FB = "'Nunito', system-ui, sans-serif";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chars = s => Array.from(String(s ?? ''));
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
const fitFont = (x, txt, maxW, size, min, weight, fam) => { let s = size; for (;;) { x.font = `${weight} ${s}px ${fam}`; if (s <= min || x.measureText(txt).width <= maxW) return s; s -= 2; } };
const ell = (x, txt, maxW) => { if (x.measureText(txt).width <= maxW) return txt; let a = chars(txt); while (a.length > 1 && x.measureText(a.join('') + '…').width > maxW) a.pop(); return a.join('').trimEnd() + '…'; };
const wrap = (x, txt, maxW, maxLines) => {
  const words = String(txt).split(/\s+/).filter(Boolean), lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const t = cur ? cur + ' ' + words[i] : words[i];
    if (x.measureText(t).width <= maxW || !cur) cur = t;
    else { lines.push(cur); cur = words[i]; if (lines.length === maxLines - 1) { cur = words.slice(i).join(' '); break; } }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines).map((l, i) => i === maxLines - 1 ? ell(x, l, maxW) : l);
};
const avatarImg = me => new Promise(res => {
  let done = false, url = null;
  const fin = v => { if (done) return; done = true; try { if (url) URL.revokeObjectURL(url); } catch (e) { } res(v); };
  try {
    let svg = B.avatar(Object.assign({}, me, { id: 'card', alive: true, bond: 82 }), { plain: true });
    if (!svg || svg.indexOf('<svg') < 0) return fin(null);
    svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" ');
    url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => fin(img); img.onerror = () => fin(null);
    setTimeout(() => fin(null), 3000);
    img.src = url;
  } catch (e) { fin(null); }
});
// 6 números principais
P.cardNums = (G, fx) => {
  fx = fx || P.facts(G);
  const n = [
    { v: money(fx.nw), l: 'Patrimônio' },
    { v: money(fx.earned), l: 'Ganhou na vida' },
    { v: B.num(fx.kidsN), l: fx.kidsN === 1 ? 'Filho' : 'Filhos' },
    { v: (G.fame || 0) + '%', l: 'Fama' }
  ];
  const extra = [];
  if (fx.prisons) extra.push({ v: B.num(fx.prisons), l: fx.prisons === 1 ? 'Prisão' : 'Prisões', p: 9 });
  if (fx.followers >= 10000) extra.push({ v: fx.followers >= 1e6 ? (fx.followers / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + ' mi' : B.num(Math.round(fx.followers / 1000)) + ' mil', l: 'Seguidores', p: 8 });
  if (fx.mar) extra.push({ v: B.num(fx.mar), l: fx.mar === 1 ? 'Casamento' : 'Casamentos', p: 7 });
  if (fx.countries > 1) extra.push({ v: B.num(fx.countries), l: 'Países', p: 6 });
  if (fx.jobsN) extra.push({ v: B.num(fx.jobsN), l: fx.jobsN === 1 ? 'Emprego' : 'Empregos', p: 5 });
  extra.push({ v: B.num(fx.ach), l: 'Conquistas', p: 4 });
  extra.push({ v: B.num(fx.moments), l: 'Momentos', p: 3 });
  extra.push({ v: B.num(fx.people), l: 'Pessoas', p: 2 });
  extra.sort((a, b) => b.p - a.p);
  return n.concat(extra.slice(0, 2));
};
P.drawCard = async (G, withAvatar = true) => {
  const me = G.me, fx = P.facts(G), main = safeTitles(G)[0];
  try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all(['600 80px Fredoka', '700 64px Fredoka', '800 40px Nunito', '700 32px Nunito'].map(s => document.fonts.load(s))), sleep(1500)]); } catch (e) { }
  const img = withAvatar ? await avatarImg(me) : null;
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const x = cv.getContext('2d');
  x.textBaseline = 'alphabetic';
  // fundo amarelo com bolinhas
  x.fillStyle = SUN; x.fillRect(0, 0, CW, CH);
  x.fillStyle = 'rgba(28,21,48,.09)';
  for (let yy = 26, row = 0; yy < CH; yy += 46, row++) for (let xx = row % 2 ? 49 : 26; xx < CW; xx += 46) { x.beginPath(); x.arc(xx, yy, 4, 0, Math.PI * 2); x.fill(); }
  x.lineWidth = 16; x.strokeStyle = INK; x.strokeRect(8, 8, CW - 16, CH - 16);
  // selo do topo
  x.fillStyle = INK; x.textAlign = 'center';
  x.font = `800 28px ${FB}`; x.fillText('CARTÃO DA VIDA', CW / 2, 74);
  // avatar
  const ax = CW / 2, ay = 228, ar = 124;
  x.fillStyle = INK; x.beginPath(); x.arc(ax + 12, ay + 14, ar + 8, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(ax, ay, ar, 0, Math.PI * 2); x.fill();
  if (img) { x.save(); x.beginPath(); x.arc(ax, ay, ar - 2, 0, Math.PI * 2); x.clip(); x.drawImage(img, ax - ar, ay - ar + 6, ar * 2, ar * 2); x.restore(); }
  else { x.font = `120px ${FB}`; x.fillStyle = INK; x.fillText('🪦', ax, ay + 42); }
  x.lineWidth = 10; x.strokeStyle = INK; x.beginPath(); x.arc(ax, ay, ar, 0, Math.PI * 2); x.stroke();
  // nome, anos, título
  const name = B.name(me);
  x.fillStyle = INK; fitFont(x, name, 960, 84, 40, 600, FT); x.fillText(ell(x, name, 980), CW / 2, 440);
  x.font = `800 38px ${FB}`; x.fillStyle = 'rgba(28,21,48,.82)';
  x.fillText(ell(x, `${G.birthYear} – ${G.year} · ${B.anos(me.age)}`, 960), CW / 2, 494);
  const tt = `${main.icon} ${main.n}`;
  fitFont(x, tt, 820, 50, 30, 600, FT);
  const tw = Math.min(900, x.measureText(tt).width + 72), tx0 = (CW - tw) / 2;
  x.fillStyle = INK; rr(x, tx0 + 6, 526, tw, 82, 41); x.fill();
  x.fillStyle = TOM; rr(x, tx0, 518, tw, 82, 41); x.fill();
  x.lineWidth = 6; x.strokeStyle = INK; rr(x, tx0, 518, tw, 82, 41); x.stroke();
  x.fillStyle = '#ffffff'; x.fillText(ell(x, tt, tw - 50), CW / 2, 575);
  // manchete do jornal
  let ob = null; try { ob = P.obit(G); } catch (e) { ob = null; }
  if (ob) {
    x.font = `italic 700 31px ${FB}`; x.fillStyle = INK;
    wrap(x, `📰 “${ob.head}”`, 940, 2).forEach((l, i) => x.fillText(l, CW / 2, 660 + i * 40));
  }
  // números
  const nums = P.cardNums(G, fx);
  nums.forEach((s, i) => {
    const col = i % 3, row = Math.floor(i / 3), X = 60 + col * 330, Y = 732 + row * 165, w = 300, h = 145;
    x.fillStyle = INK; rr(x, X + 6, Y + 8, w, h, 28); x.fill();
    x.fillStyle = '#ffffff'; rr(x, X, Y, w, h, 28); x.fill();
    x.lineWidth = 6; x.strokeStyle = INK; rr(x, X, Y, w, h, 28); x.stroke();
    x.fillStyle = INK; fitFont(x, s.v, w - 36, 56, 26, 600, FT); x.fillText(ell(x, s.v, w - 30), X + w / 2, Y + 78);
    x.font = `800 26px ${FB}`; x.fillStyle = 'rgba(28,21,48,.7)'; x.fillText(ell(x, s.l.toUpperCase(), w - 30), X + w / 2, Y + 118);
  });
  // momentos marcantes
  const ms = topMoments(G, 3).sort((a, b) => a.age - b.age);
  if (ms.length) {
    x.textAlign = 'center'; x.fillStyle = INK; x.font = `600 34px ${FT}`; x.fillText('Momentos marcantes', CW / 2, 1110);
    x.textAlign = 'left';
    ms.forEach((m, i) => {
      const y = 1160 + i * 46;
      x.font = `600 30px ${FT}`; x.fillStyle = TOM; x.fillText(`${m.age}a`, 76, y);
      x.font = `700 31px ${FB}`; x.fillStyle = INK; x.fillText(ell(x, `${m.icon} ${ga(G, m.t)}`, 860), 160, y);
    });
  }
  // rodapé: bobolife
  x.textAlign = 'left'; x.font = `700 32px ${FB}`; const w3 = x.measureText(B.ONDE).width + 22; x.font = `700 52px ${FT}`;
  const w1 = x.measureText('bobo').width, w2 = x.measureText('life').width, sx = (CW - w1 - w2 - w3) / 2;
  x.fillStyle = INK; x.fillText('bobo', sx, 1312);
  x.fillStyle = TOM; x.fillText('life', sx + w1, 1312);
  x.font = `700 32px ${FB}`; x.fillStyle = INK; x.fillText(B.ONDE, sx + w1 + w2 + 22, 1311);
  return cv;
};
const slug = s => String(s || 'vida').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'vida';
P.makeCard = async (G, btn) => {
  const label = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = '🎨 Desenhando seu cartão...'; }
  try {
    let cv = await P.drawCard(G, true), url;
    try { url = cv.toDataURL('image/png'); } catch (e) { cv = await P.drawCard(G, false); url = cv.toDataURL('image/png'); } // canvas "sujo" pelo SVG: sem avatar
    const fname = `bobolife-${slug(B.name(G.me))}.png`;
    let file = null, downloaded = false;
    try {
      const blob = await new Promise(r => { try { cv.toBlob(r, 'image/png'); } catch (e) { r(null); } });
      if (blob) {
        try { file = new File([blob], fname, { type: 'image/png' }); } catch (e) { file = null; }
        const a = document.createElement('a');
        if ('download' in a) {
          const u = URL.createObjectURL(blob);
          a.href = u; a.download = fname; a.rel = 'noopener'; a.style.display = 'none';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(u), 8000);
          downloaded = true;
        }
      }
    } catch (e) { downloaded = false; }
    const canShare = !!(file && navigator.canShare && navigator.share && (() => { try { return navigator.canShare({ files: [file] }); } catch (e) { return false; } })());
    const choices = canShare ? [{ t: '📤 Compartilhar' }, { t: 'Fechar' }] : [{ t: 'Fechar' }];
    const i = await B.ui.modal({
      icon: '🖼️', title: downloaded ? 'Cartão pronto!' : 'Seu cartão da vida',
      html: `<img class="px-cardimg" src="${esc(url)}" alt="${esc('Cartão da vida de ' + B.name(G.me))}"><p class="px-hint">${downloaded ? 'O download deve ter começado. Se não rolou, segure' : 'Segure'} o dedo na imagem (ou clique com o botão direito) para salvar.</p>`,
      choices
    });
    if (canShare && i === 0) { try { await navigator.share({ files: [file], text: B.convida(`🪦 ${B.name(G.me)}, ${B.anos(G.me.age)}: ${safeTitles(G)[0].n}.`) }); } catch (e) { } }
  } catch (e) {
    console.error('press card', e);
    if (B.ui && B.ui.toast) B.ui.toast('Não consegui desenhar o cartão.', '⚠️');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = label; }
  }
};

// bloco na tela de morte
B.DEATH.push({
  id: 'press', order: 20,
  html: G => { try { return P.obitHtml(P.obit(G), G); } catch (e) { console.error('press obit', e); return ''; } },
  mount: (el, G) => {
    const b = el.querySelector('.px-cardbtn');
    if (b) b.onclick = () => { B.sfx('tap'); P.makeCard(G, b); };
  }
});

// ======================================================================
// durante a vida: manchetes sobre o jogador (fama >= 40)
// ======================================================================
const PRES = { Leu: 'lê', Zerou: 'zera', Levou: 'leva', Respondeu: 'responde', Corrigiu: 'corrige', Desceu: 'desce', Manteve: 'mantém', Ganhou: 'ganha', Comprou: 'compra', Lançou: 'lança', Tocou: 'toca', Gravou: 'grava', Inventou: 'inventa', Virou: 'vira', Herdou: 'herda', Adotou: 'adota', Achou: 'acha', Saltou: 'salta', Ajudou: 'ajuda', Venceu: 'vence', Vendeu: 'vende', Escreveu: 'escreve', Perdeu: 'perde', Recebeu: 'recebe', Descobriu: 'descobre', Abriu: 'abre', Assumiu: 'assume', Saiu: 'sai', Fez: 'faz', Foi: 'é', Teve: 'tem', Viu: 'vê', Deu: 'dá', Tirou: 'tira', Começou: 'começa', Estreou: 'estreia', Viajou: 'viaja', Aprendeu: 'aprende', Passou: 'passa', Encontrou: 'encontra', Doou: 'doa', Criou: 'cria', Transformou: 'transforma', Negociou: 'negocia', Reuniu: 'reúne', Escolheu: 'escolhe', Concluiu: 'conclui', Trocou: 'troca', Quebrou: 'quebra', Escalou: 'escala', Sofreu: 'sofre', Renovou: 'renova', Ficou: 'fica', Bateu: 'bate', Entrou: 'entra', Conheceu: 'conhece', Mudou: 'muda', Guardou: 'guarda', Inspirou: 'inspira', Quase: 'quase', Devolveu: 'devolve', Sobreviveu: 'sobrevive', Correu: 'corre', Comeu: 'come', Bebeu: 'bebe', Prometeu: 'promete', Defendeu: 'defende', Ofereceu: 'oferece', Esqueceu: 'esquece', Cresceu: 'cresce', Fugiu: 'foge', Subiu: 'sobe', Dividiu: 'divide', Decidiu: 'decide', Conseguiu: 'consegue', Construiu: 'constrói', Destruiu: 'destrói', Partiu: 'parte', Dirigiu: 'dirige', Cumpriu: 'cumpre', Sumiu: 'some', Desistiu: 'desiste', Assistiu: 'assiste', Investiu: 'investe', Ouviu: 'ouve', Pediu: 'pede', Seguiu: 'segue', Resistiu: 'resiste', Disse: 'diz', Trouxe: 'traz', Veio: 'vem', Pôs: 'põe', Quis: 'quer', 'Aposentou-se': 'se aposenta', 'Casou-se': 'se casa', 'Divorciou-se': 'se divorcia', 'Formou-se': 'se forma', 'Mudou-se': 'se muda' };
const PART = /^(Promovid[oa]|Contratad[oa]|Eleit[oa]|Pres[oa]\b|Transferid[oa]|Homenagead[oa]|Abduzid[oa]|Processad[oa]|Convocad[oa]|Demitid[oa]|Condenad[oa]|Premiad[oa]|Indicad[oa])/;
// minúscula só quando o momento começa com verbo/palavra comum ("Bidu brilhou na TV" fica como está)
const OU = /^[A-ZÀ-Ý][a-zà-ÿ]{3,}ou$/; // pretérito de verbos em -ar: Estrelou, Recusou, Brilhou
const OUTRO = t => (/^(?:Alguém|Os?|As?|Uma?) /.test(t) && !/^(?:O poder passou|A última noite no|O maior nome do cartaz)/.test(t)) || /^(\d+ milh|Canal |Boletim )| (voltou depois de|tocou de novo)/.test(t) || B.G.npcs.some(p => p.first && t.startsWith(p.first + ' ')); // quem fez foi outra pessoa: não cabe na lista do que você fez
const DITO = [[/^Fundou /, /Fundou /], [/^(Descobriu um poder|Virou her)/, /poder inútil|segredo nenhum|ter um poder|de bairro\. A id/], [/^(Foi embora com o circo|Herdou o )/, /trailer 4|na estrada com o/], [/^(Fez a primeira expo|Vendeu o primeiro q)/, /Pintou \d+ quadros/], [/^Zerou /, /Zerou /]]; // o que o obituário já contou lá em cima não volta nos grandes momentos
const YOU = /(?:^|[^\wÀ-ÿ])(te|[Vv]ocê|seu|sua|teu|tua|contigo)(?![\wÀ-ÿ])/; // momentos escritos em 2ª pessoa não viram manchete
const TIME = /^Viu o .+ campeão pela primeira vez/;
// "Bodas de ouro com X" → "comemorou as bodas de ouro com X": o momento contado com verbo, para caber numa frase com outro
const fez = t => (/^(1º|Primeiro|Segundo|Terceiro) lugar /.test(t) ? 'ficou em ' + lc1(t) : /^O poder passou para /.test(t) ? 'passou o poder' + t.slice(14) : /^A última noite no /.test(t) ? 'fez a' + t.slice(1) : /^O maior nome do cartaz: /.test(t) ? 'teve o maior nome do cartaz, “' + t.slice(24) + '”' : /^Bodas /.test(t) ? 'comemorou as ' + lc1(t) : /^Campeã(o|s)? /.test(t) ? 'foi ' + lc1(t) : /^Casamento d/.test(t) ? 'viu o ' + lc1(t) : /^Formatura d/.test(t) ? 'foi à ' + lc1(t) : /^(Único|Primeiro|Último) (show|gol|prêmio)/.test(t) ? 'fez o ' + lc1(t) : /^(Medalha|Taça) /.test(t) ? 'ganhou a ' + lc1(t) : PART.test(t) ? 'foi ' + lc1(t) : lcM(t));
const lcM = t => { if (/^(Primeiro|Segundo|Terceiro|Quarto|Quinto|Sexto|Último|Casamento|Título) /.test(t)) return 'o ' + lc1(t); if (/^(Primeira|Segunda|Terceira|Última|Formatura|Medalha|Festa|Viagem) /.test(t)) return 'a ' + lc1(t); const w = String(t).split(' ')[0].replace(/[,.:;!]+$/, ''); return PRES[w] || OU.test(w) || (/^[A-ZÀ-Ý][a-zà-ÿ]*[ei]u$/.test(w) && !/^(Seu|Meu|Teu|Museu|Romeu|Tadeu|Dirceu|Eliseu|Bartolomeu|Pneu|Liceu)$/.test(w)) || PART.test(t) || /^(Primeir[oa]|Nasceu|Medalha|Festa|Viagem|Canal|Gol|Sonho|Realizou|Concluiu|Mochilão|Fez|Foi|Passou|Ficou|Segund[oa]|Terceir[oa]|Quart[oa]|Quint[oa]|Último|Última|Casamento|Casou-se|Formou-se|Formatura|Aposentou-se|Campeão|Campeã|Título|Disco|Deixou)$/.test(w) ? lc1(t) : t; };
P.momentHead = (N, t) => {
  t = String(t || '').trim(); let m;
  if (!t || BORING.test(t)) return null;
  if ((m = /^(?:Nasceu|Adotou) (o filho|a filha) (.+)$/.exec(t))) return `${N} anuncia a chegada d${m[1] === 'o filho' ? 'o filho' : 'a filha'} ${m[2]}`;
  if ((m = /^Nasceu (o neto|a neta) (.+)$/.exec(t))) return `${N} ganha ${m[1] === 'o neto' ? 'um neto' : 'uma neta'}: ${m[2]}`;
  if (PART.test(t)) return `${N} é ` + lc1(t).replace(/^((?:promovid|contratad)[oa] (?:a|como) )(.+)$/, (x, a, r) => a + lc1(r));
  const w = t.split(' ')[0].replace(/[,.:;!]+$/, '');
  if ((m = /^Tornou-se (.+)$/.exec(t))) return `${N} agora é ${m[1]}`;
  if (/^[A-Z][a-zà-ÿ]+( e um)? anos da turma/.test(t)) return `${N} comemora ${lc1(t)}`;
  if (/^Foi (?:embora|[a-zà-ÿ]+r) /.test(t)) return `${N} vai${t.slice(3).replace(' e ficou ', ' e fica ')}`;
  if (PRES[w]) return `${N} ${PRES[w]}${t.slice(w.length)}`;
  if (OU.test(w)) return `${N} ${w.toLowerCase().slice(0, -2)}a${t.slice(w.length)}`;
  if (/^CAMPE/.test(t)) return `${N} é ${t.toLowerCase()}`;
  if (/^Campe(ão|ã) /.test(t)) return `${N} é ${lc1(t)}`;
  return `${N} vira notícia: ${lcM(t)}`;
};
const TAILS = ['; vizinhos dizem que sempre souberam', '; a internet tem opiniões', '; tia do zap já compartilhou', '; a gente acha justo', '; especialistas não sabem explicar', '; fãs vão à loucura', '; assessoria não comenta', ''];
const LIGHT_DIS = /^(gripe|resfriado|catapora|caxumba|conjuntivite|dengue|Bobovírus)$/;
// devolve { t, k } — k: 'm' momento, 'l' diário, 's' estado, 'g' fofoca
P.lifeHead = (G = B.G) => {
  const me = G.me, N = B.name(me), F = me.first, o = isF(G) ? 'a' : 'o';
  const age = me.age, s = st(G);
  const recent = new Set(s.clips.slice(-8).map(c => String(c.t).split(';')[0].split(' — ')[0]));
  const fresh = t => t && !recent.has(String(t).split(';')[0].split(' — ')[0]);
  const C = [];
  // 1) momentos marcantes recentes ainda não noticiados (popups do ano resolvem depois do hook: olha 2 anos)
  const all = G.moments || [];
  const ms = all.slice(Math.min(s.mIdx || 0, all.length)).filter(m => m.age >= age - 1 && m.icon !== '🕯️' && !BORING.test(m.t || '') && !YOU.test(m.t || ''));
  s.mIdx = all.length;
  ms.sort((a, b) => icw(b) - icw(a)).slice(0, 2).forEach(m => { const h = P.momentHead(N, ga(G, m.t)); if (h) C.push({ t: h.replace(/[.!]+$/, '') + B.pick(TAILS), k: 'm' }); });
  // 2) coisas do diário (este ano e o anterior)
  const lines = (G.log || []).filter(b => b.age >= age - 1).flatMap(b => b.items.map(i => i.t || ''));
  const txt = lines.join(' | ');
  const dis = lines.map(l => (/diagnosticad[oa] com (.+?)\.$/.exec(l) || [])[1]).filter(Boolean);
  const LP = [
    [/Você foi demitid[oa]|te demitiu por/i, () => `${N} é demitid${o} e jura que "foi decisão mútua"`],
    [/pediu o divórcio/i, () => `Fim do conto de fadas: ${N} se separa e o país escolhe um lado`],
    [/Você herdou R\$ (\d{2,3}\.\d{3}|[\d.,]+ ?(mi|bi))/i, () => `${N} recebe herança e descobre parentes que nem conhecia`],
    [/faturou .* publis/i, () => `${N} fatura alto com publis; seguidores ganham cupom de 5%`],
    [/paparazzo/i, () => `Flagra: ${N} é ${o === 'a' ? 'vista' : 'visto'} comendo coxinha como um mortal qualquer`],
    [/meme com a sua cara|figurinha de zap/i, () => `${N} vira figurinha de zap e não sabe se ri ou se processa`],
    [/assuntos do momento|viralizou/i, () => `${N} domina os assuntos do momento; ninguém sabe exatamente por quê`],
    [/Você foi promovid[oa]/i, () => `${N} é promovid${o}; colegas fingem felicidade`],
    [/Você se casou com/i, () => `${N} se casa e a fila de convidados dobra o quarteirão`],
    [/Nasceu!|vão ter um bebê/i, () => `É oficial: ${N} vai trocar fralda; fãs enviam 3 mil bodies de presente`]
  ];
  for (const [re, fn] of LP) if (re.test(txt)) C.push({ t: fn(), k: 'l' });
  for (const d of dis) {
    if (d === 'piolho') C.push({ t: `${N} pega piolho e a família inteira passa pente-fino`, k: 'l' });
    else if (d === 'calvície') C.push({ t: `${N} assume a calvície; fabricantes de peruca entram em pânico`, k: 'l' });
    else if (d === 'chulé crônico') C.push({ t: `${N} revela chulé crônico; fãs pedem que não tire o sapato em público`, k: 'l' });
    else if (d === 'miopia') C.push({ t: `${N} descobre miopia e confessa que nunca viu os fãs direito`, k: 'l' });
    else if (LIGHT_DIS.test(d)) C.push({ t: `${N} pega ${d} e fãs mandam receita de chá de alho`, k: 'l' });
    else C.push({ t: `${N} se afasta dos holofotes para cuidar da saúde; fãs mandam canja e boas energias`, k: 'l' });
  }
  // 3) estado atual
  if (G.prison) C.push({ t: `${N} completa mais um ano atrás das grades e diz que a comida "já foi pior"`, k: 's' });
  const hist = G.hist || [], prev = hist[Math.max(0, hist.length - 4)], nw = B.netWorth(G);
  if (prev && prev.nw > 50000 && nw > prev.nw * 1.6) C.push({ t: `Fortuna de ${N} dispara e primos distantes voltam a ligar`, k: 's' });
  if (prev && prev.nw > 50000 && nw < prev.nw * 0.6) C.push({ t: `${N} perde ${money(prev.nw - nw)}${hoje(prev.nw - nw, G)} e especialistas recomendam "parar de gastar"`, k: 's' });
  // 4) fofoca
  const pt = B.partner && B.partner();
  const pool = [
    `${N} é ${o === 'a' ? 'flagrada' : 'flagrado'} comprando pão de queijo às 3 da manhã`,
    `${N} aparece de chinelo em evento chique e lança tendência`,
    `Fontes confirmam: ${N} também passa raiva com o Wi-Fi`,
    `${N} declara amor ao pastel de feira em entrevista exclusiva`,
    `${N} posta foto do almoço e recebe 40 mil comentários perguntando do feijão`,
    `${N} nega ter feito harmonização facial; o rosto discorda`,
    `Exclusivo: ${N} assiste novela com legenda e não vê problema nisso`,
    `${N} é ${o === 'a' ? 'vista' : 'visto'} na fila do banco e causa tumulto na agência`,
    `${N} canta no karaokê do bairro e vizinhos chamam a imprensa (e a polícia)`,
    `${N} perde o celular no Ubobo e motorista devolve pedindo selfie`,
    `Pesquisa revela: ${F} é ${o === 'a' ? 'a famosa' : 'o famoso'} que mais deixa mensagem no vácuo`,
    `${N} tenta passar despercebid${o} de boné e óculos escuros; não funciona`
  ];
  if (me.age < 18) pool.splice(0, pool.length, ...pool.filter(t => !/harmoniza|3 da manhã|fila do banco|Ubobo/.test(t)));
  if (G.prison) pool.length = 0; // ninguém é flagrado na feira de dentro da cela
  if (pt && !G.prison) pool.push(`${N} e ${B.first(pt)} são ${pt.g === 'f' && isF(G) ? 'flagradas' : 'flagrados'} de mãos dadas na feira`);
  if (B.kids && B.kids().some(k => k.age <= 12 && !k.away) && !G.prison) pool.push(`${N} leva os filhos ao parque e é ${o === 'a' ? 'cercada' : 'cercado'} por fãs (e por pombos)`);
  if (G.job) pool.push(`${N} chega atrasad${o} ao trabalho e culpa o trânsito; chefe finge acreditar`);
  if (me.age >= 65 && !G.prison) pool.push(`${N} aprende a mandar áudio e não para mais; grupo da família pede socorro`);
  B.shuffle(pool).forEach(t => C.push({ t, k: 'g' }));
  return C.find(c => fresh(c.t)) || C[C.length - 1];
};
B.on('afterYear', G => {
  if (!G || G.dead || !G.me) return;
  const s = st(G), age = G.me.age;
  // estatísticas que o jogo não guarda
  try {
    if (G.job && B.sys.career && B.sys.career.salary) {
      const real = B.sys.career.salary(G) / (G.cpi || 1);
      if (real > (s.maxSal || 0)) { s.maxSal = Math.round(real); s.maxSalAge = age; }
    }
    for (const d of (G.dis || [])) if (d && d.id && !s.dis.includes(d.id)) s.dis.push(d.id);
    if (s.dis.length > 60) s.dis = s.dis.slice(-60);
  } catch (e) { console.error('press stats', e); }
  // manchete (1 a cada 3–5 anos, se famoso)
  if ((G.fame || 0) < 40 || age < 6) return;
  if (s.next == null) s.next = age + B.rand(0, 2);
  // Copa do mundo, coroa e presidência não esperam a vez: saem no jornal no mesmo ano (uma vez cada)
  const novos = (G.moments || []).slice(Math.min(s.mIdx || 0, (G.moments || []).length)), grande = [[/^CAMPE/, /campe(ão|ã) do mundo/i], [/^Coroad[oa] R/, /coroad[oa] r(ei|ainha)/i], [/^Eleit[oa] president/, /eleit[oa] president/i]].some(([a, b]) => novos.some(m => m.age >= age - 1 && a.test(m.t || '')) && !s.clips.some(c => b.test(c.t)));
  if (age < s.next && !grande) return;
  s.next = age + B.rand(3, 5);
  const h = P.lifeHead(G);
  if (!h || !h.t) return;
  const paper = P.paper(G).n;
  s.clips.push({ y: G.year, a: age, t: h.t, p: paper, k: h.k });
  if (s.clips.length > 30) s.clips = s.clips.slice(-30);
  B.log(`📰 ${paper}: "${h.t.replace(/"([^"]*)"/g, '‘$1’')}"`); // aspas dentro de aspas viram simples
}, 60);

// ======================================================================
// ficha: recortes e estatísticas
// ======================================================================
P.viewClips = () => {
  const G = B.G, s = st(G);
  const list = s.clips.slice().reverse();
  return {
    title: 'Recortes de jornal',
    items: [
      { note: list.length ? 'Guardados com carinho pela sua tia numa pasta do zap.' : 'Nenhuma manchete ainda. Continue famos' + B.o() + ' que a imprensa aparece.' },
      ...list.map(c => ({ icon: '📰', t: c.t, s: `${c.p} · ${c.y} · ${B.anos(c.a)}` })),
      list.length ? null : { empty: 'A pasta está vazia.' }
    ]
  };
};
P.viewStats = () => {
  const G = B.G, fx = P.facts(G), me = G.me, f = G.flags || {};
  const cpi = G.cpi || 1, age = me.age;
  const row = (icon, t, r, s) => ({ icon, t, r: String(r), s });
  const opt = (n, icon, t, s) => n > 0 ? row(icon, t, B.num(n), s) : null;
  const cox = Math.round(fx.earned / (8 * cpi));
  const pctAlive = fx.people ? Math.round(fx.peopleAlive / fx.people * 100) : 0;
  return {
    title: 'Estatísticas da vida',
    items: [
      { tiles: [
        { icon: '🎂', t: B.anos(age), s: 'vividos' },
        { icon: '💰', t: money(fx.earned), s: 'ganhos na vida' },
        { icon: '👥', t: B.num(fx.people), s: 'pessoas conhecidas' },
        { icon: '⭐', t: B.num(fx.moments), s: 'momentos marcantes' }
      ] },
      { h: 'Tempo' },
      row('📅', 'Dias vividos', B.num(age * 365 + 1), `≈ ${B.num(age * 365 * 8)} horas de sono (em tese)`),
      row('🎲', 'Eventos vividos', B.num(fx.events), 'situações únicas que o destino aprontou'),
      row('📝', 'Linhas no diário', B.num(fx.logLines), 'drama suficiente para uma novela'),
      row('🏆', 'Conquistas nesta vida', B.num(fx.ach), fx.ach ? 'a estante agradece' : 'ainda dá tempo'),
      fx.best && age >= 2 ? row('😁', 'Ano mais feliz', 'aos ' + B.anos(fx.best.a), `felicidade em ${fx.best.hap}%`) : null,
      fx.worst && age >= 2 ? row('😩', 'Ano mais difícil', 'aos ' + B.anos(fx.worst.a), `felicidade em ${fx.worst.hap}%`) : null,
      row('🙂', 'Felicidade média', fx.hapAvg + '%', fx.hapAvg >= 70 ? 'vida boa, hein' : fx.hapAvg >= 45 ? 'nem tanto ao céu, nem tanto ao inferno' : 'tá precisando de umas férias'),
      { h: 'Dinheiro' },
      row('💸', 'Dinheiro ganho na vida', money(fx.earned), fx.earned > 0 ? `≈ ${B.num(cox)} coxinhas` : 'por enquanto, só mesada imaginária'),
      row('💼', 'Empregos', B.num(fx.jobsN), fx.fired ? `demitid${B.o()} ${vezes(fx.fired)}` : fx.jobsN ? 'nenhuma demissão (ainda)' : 'o mercado não sabe o que está perdendo'),
      fx.maxSal ? row('🤑', 'Maior salário', money(fx.maxSal) + '/ano', 'em dinheiro de hoje' + (fx.maxSalAge ? ` · aos ${B.anos(fx.maxSalAge)}` : '')) : null,
      row('📈', 'Maior patrimônio', money(fx.maxNw.v), `aos ${B.anos(fx.maxNw.a)}${B.hoje && B.hoje(fx.maxNw.v, G) ? ' · ' + B.hoje(fx.maxNw.v, G) : ''}`),
      opt((f.housesBought || 0) + (f.sitiosBought || 0), '🔑', 'Imóveis comprados', 'corretores te mandam cartão de Natal'),
      opt(f.bizOpened || 0, '🏪', 'Negócios abertos', (f.bankrupt || 0) ? `${B.num(f.bankrupt)} falência(s) no caminho` : 'empreender é viver perigosamente'),
      opt(f.trades || 0, '📊', 'Operações na bolsa', 'compra na alta, vende na baixa'),
      opt(f.bets || 0, '🎰', 'Apostas', 'a casa sempre agradece'),
      { h: 'Gente' },
      row('👥', 'Pessoas conhecidas', B.num(fx.people), fx.people ? `${pctAlive}% ainda por aqui` : 'só você e o espelho'),
      row('🤝', 'Amigos hoje', B.num(fx.friendsNow), (f.friendsMade || 0) ? `${B.num(f.friendsMade)} amizade(s) feita(s) por conta própria` : 'qualidade, não quantidade'),
      row('💘', 'Namoros', B.num(fx.partnersN), fx.partnersN >= 5 ? 'o coração é um ônibus lotado' : fx.partnersN ? 'cada um com sua playlist de sofrência' : 'foco total na carreira (ou no sofá)'),
      row('💒', 'Casamentos', B.num(fx.mar), fx.div ? `${B.num(fx.div)} divórcio(s)` : fx.mar ? 'sem divórcio até agora' : 'nenhum altar à vista'),
      row('👶', 'Filhos', B.num(fx.kidsN), fx.grand.length ? `e ${B.num(fx.grand.length)} neto(s)` : fx.kidsN ? 'noites de sono: perdidas' : 'noites de sono: preservadas'),
      row('🐾', 'Pets', B.num(fx.petsN), fx.petsAlive.length ? `${fx.petsAlive.map(p => p.first).slice(0, 3).join(', ')} em casa` : 'nenhum focinho em casa'),
      row('🌎', 'Países onde morou', B.num(fx.countries), fx.trips ? `${B.num(fx.trips)} ${fx.trips === 1 ? 'viagem' : 'viagens'} no currículo` : 'nenhuma viagem no currículo'),
      fx.followers ? row('📱', 'Seguidores', B.short(fx.followers), `fama máxima: ${fx.peakFame}%`) : null,
      fx.clips ? row('📰', 'Manchetes no jornal', B.num(fx.clips), 'recortes guardados na ficha') : null,
      { h: 'Corpo e mente' },
      row('🤒', 'Doenças', B.num(fx.diseases.length), fx.diseases.length ? fx.diseases.slice(0, 3).join(', ') + (fx.diseases.length > 3 ? '…' : '') : 'imunidade de ferro'),
      row('🎓', 'Diplomas', B.num(fx.degrees), B.EDU_NAMES ? B.EDU_NAMES[(G.edu && G.edu.level) || 0] : ''),
      opt(f.books || 0, '📚', 'Livros lidos', 'a orelha da página 12 que o diga'),
      opt(f.gym || 0, '🏋️', 'Idas à academia', 'cada uma com foto no espelho'),
      opt(f.tattoos || 0, '🐉', 'Tatuagens', 'a mãe ainda não sabe de todas'),
      opt(f.plastic || 0, '💉', 'Plásticas', 'tudo natural, claro'),
      opt(f.bloodDonations || 0, '🩸', 'Doações de sangue', 'sangue bom, literalmente'),
      opt(f.volunteer || 0, '🤲', 'Trabalhos voluntários', 'o karma agradece'),
      { h: 'Encrencas' },
      row('⛓️', 'Prisões', B.num(fx.prisons), fx.prisons ? `${B.anos(fx.jailYears)} atrás das grades` : 'ficha limpinha'),
      opt(fx.crimes, '🚨', 'Crimes cometidos', 'a polícia não sabe de todos'),
      opt(f.suitsWon || 0, '⚖️', 'Processos ganhos', 'o advogado comprou um carro novo'),
      opt(f.canceled || 0, '💀', 'Cancelamentos na internet', 'a internet esquece. Mais ou menos.')
    ]
  };
};
B.addMenu('me', { id: 'px_stats', order: 60, prison: true, item: G => ({ icon: '📊', t: 'Estatísticas da vida', s: `${B.anos(G.me.age)} em números`, go: true, fn: () => B.ui.push(P.viewStats) }) });
B.addMenu('me', { id: 'px_clips', order: 61, prison: true, cond: G => (G.press && G.press.clips && G.press.clips.length) || (G.fame || 0) >= 40, item: G => { const n = ((G.press && G.press.clips) || []).length; return { icon: '📰', t: 'Recortes de jornal', s: n ? `${n} manchete${n === 1 ? '' : 's'} sobre você` : 'Nenhuma manchete ainda', go: true, fn: () => B.ui.push(P.viewClips) }; } });

// ======================================================================
// estilo (jornal de papel claro dentro da tela de morte escura)
// ======================================================================
B.css(`
.dx-press{width:100%;max-width:440px;margin:6px 0 4px}
.px-np{background:#f4efe1;color:#1c1530;text-align:left;border-radius:4px;padding:12px 13px 10px;margin:4px 0 6px;font-family:Georgia,'Times New Roman',Times,serif;line-height:1.4;box-shadow:0 12px 28px rgba(0,0,0,.45),inset 0 0 46px rgba(120,95,40,.14);overflow-wrap:break-word}
.px-top{display:flex;justify-content:space-between;gap:8px;font:700 11px/1.2 var(--f-b);letter-spacing:.03em;text-transform:uppercase;opacity:.75}
.px-mast{font-family:Georgia,'Times New Roman',Times,serif;font-weight:900;line-height:1.02;text-align:center;letter-spacing:-.02em;margin:8px 0 3px;text-wrap:balance}
.px-slog{text-align:center;font-style:italic;font-size:11px;line-height:1.3;opacity:.8;margin:0 0 6px}
.px-date{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 8px;border-top:3px double #1c1530;border-bottom:1px solid #1c1530;padding:3px 0;margin:0 0 10px;font:700 11px/1.3 var(--f-b);letter-spacing:.03em;text-transform:uppercase}
.px-kick{display:inline-block;background:#1c1530;color:#f4efe1;font:800 11px/1 var(--f-b);letter-spacing:.12em;text-transform:uppercase;padding:4px 7px 3px;border-radius:2px}
.px-head{font-family:Georgia,'Times New Roman',Times,serif;font-weight:800;font-size:23px;line-height:1.12;letter-spacing:-.01em;margin:6px 0;color:#1c1530;text-wrap:balance}
.px-sub{font-style:italic;font-size:14px;line-height:1.35;margin:0 0 10px;padding:0 0 9px;border-bottom:1px solid rgba(28,21,48,.3);color:#3b3350}
.px-fig{display:flex;gap:10px;align-items:center;margin:0}
.px-ph{width:76px;height:76px;flex:none;border:2px solid #1c1530;background:#ddd5c0;filter:grayscale(1) contrast(1.08);overflow:hidden}
.px-ph svg{width:100%;height:100%;display:block}
.px-fig figcaption{font-style:italic;font-size:12px;line-height:1.3;opacity:.85}
.px-h{font:800 11px/1.2 var(--f-b);letter-spacing:.12em;text-transform:uppercase;color:#1c1530;border-bottom:2px solid #1c1530;padding:0 0 3px;margin:12px 0 7px}
.px-cols{columns:2 130px;column-gap:14px;column-rule:1px solid rgba(28,21,48,.25);font-size:13px;line-height:1.4;-webkit-hyphens:auto;hyphens:auto}
.px-cols p{margin:0 0 7px}
.px-cols p:first-child::first-letter{float:left;font-size:40px;line-height:.82;font-weight:800;padding:4px 5px 0 0}
.px-q{margin:12px 0 4px;padding:8px 10px 8px 12px;border-left:4px solid #1c1530;background:rgba(28,21,48,.06);font-style:italic;font-size:15px;line-height:1.35}
.px-q cite{display:block;font:700 11.5px/1.3 var(--f-b);margin-top:4px;opacity:.75}
.px-foot b{font-family:var(--f-b);font-weight:800;font-size:11px;letter-spacing:.04em;text-transform:uppercase}
.px-foot{display:grid;grid-template-columns:1.35fr 1fr;gap:0 14px;border-top:3px double #1c1530;margin-top:12px}
.px-foot p{font-size:11px;line-height:1.3;margin:0 0 5px}
@media(max-width:370px){.px-foot{grid-template-columns:1fr}.px-head{font-size:21px}}
.px-cardimg{display:block;width:100%;max-height:56vh;object-fit:contain;border-radius:14px;margin:0 auto 4px;box-shadow:0 0 0 3px var(--ink)}
.px-hint{font-size:13px;font-weight:700;color:var(--tx2);margin:6px 0 0;white-space:normal}
`);
})();
