/* BoboLife — Destino: a vidente da quermesse, a cápsula do tempo da escola e o apelido que te persegue (eventos ds_) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const DS = B.sys.destiny = {};
const esc = s => B.esc(s);

// ======================================================================
// estado: G.dst (criado só quando algo acontece)
//   pp: popups do pacote nesta vida (no máximo 3)
//   v:  vidente  { a: idade, y: ano, k: 0 pagou | 1 pechinchou | 2 de graça (praga), p: [ids], h: [1 aconteceu | -1 quebrou | 0] }
//   c:  cápsula  { a, y, s: escola, i: objeto, x/xn: pet da foto, w: profissão sonhada, f/fn/fg/fk: melhor amigo, o: idade da abertura, d: idade em que abriu }
//   n:  apelido  { n, k, a, ok: 1 abraçou | 0 odiou | 2 neutro (veio do evento antigo), m: menções, l: idade da última }
//   pv / pn: lembranças da vida anterior (o placar da vidente / o apelido do pai ou da mãe)
// ======================================================================
const st = (G = B.G) => G.dst || (G.dst = { pp: 0 });
const MAXPOP = 3;
const VID = 'Madame Creusa';
DS.state = st;

// ---------- utilidades (todas recebem G: valem também para a vida que acabou, no legado) ----------
const gg = (G, m, f) => (G && G.me && G.me.g === 'f' ? f : m);
const oo = G => gg(G, 'o', 'a');
const pg = (p, m, f) => (p && p.g === 'f' ? f : m);
const seu = p => pg(p, 'seu', 'sua');
const ele = p => pg(p, 'ele', 'ela');
const relLow = p => B.relName(p).toLowerCase();
const fl = (G, k) => (G && G.flags && G.flags[k]) || 0;
const vezes = n => n === 1 ? 'uma vez' : n === 2 ? 'duas vezes' : n + ' vezes';
const lcw = s => { s = String(s || ''); const w = s.split(' ')[0]; return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) && !/[A-ZÀ-Ý]/.test(w.slice(1)) ? s[0].toLowerCase() + s.slice(1) : s; };
const free = G => !G.dead && !G.prison && !B.away();
const budget = G => (G.dst ? G.dst.pp || 0 : 0) < MAXPOP;
const spend = G => { const s = st(G); s.pp = (s.pp || 0) + 1; };

const realNW = G => { let nw = 0; try { nw = B.netWorth(G); } catch (e) { nw = G.money || 0; } return nw / (G.cpi || 1); };
const kidsN = G => Math.max(fl(G, 'kids'), (G.npcs || []).filter(p => p.rel === 'filho').length);
const netosN = G => (G.npcs || []).filter(p => p.rel === 'neto').length;
const peakFame = G => Math.max(G.fame || 0, ...((G.hist || []).map(h => h.fame || 0)));
const bornC = G => fl(G, 'tr_born') || G.country;
const paisesN = G => fl(G, 'countries') + (B.sys.travel && B.sys.travel.vistos ? B.sys.travel.vistos(G) : 0); // onde morou + onde passeou
const abroad = G => !!(G.country && G.country !== bornC(G));
const jobsN = G => new Set(G.jobsHad || []).size + (G.cx && G.cx.yt && !(G.jobsHad || []).includes('palhaco_circo') ? 1 : 0); // o circo também foi emprego
const firedN = G => fl(G, 'fired') + (fl(G, 'a_demitido') ? 1 : 0) + (fl(G, 'wk_demitido') ? 1 : 0);
const pets = G => (G.npcs || []).filter(p => p.rel === 'pet');
const sk = (G, k) => (G.skills && G.skills[k]) || 0;
const hasDis = (G, id) => (G.dis || []).some(d => d.id === id);
const BOSS = /^(CEO|CFO|CTO|Diretor|Gerente|Superintendente|Reitor|Sóci|Presidente|General|Almirante|Contra-Almirante|Vice-Almirante|Brigadeiro|Major-Brigadeiro|Tenente-Brigadeiro|Coronel|Comandante|Delegad[oa]-geral|Delegad[oa] titular|Head |Supervisor|Coordenador|Encarregad|Mestre de obras)|[Cc]hefe\b|\b[Ll]íder\b/;
const ladderTitle = G => { const j = G.job; if (!j) return ''; if (j.custom) return String(j.custom); const d = B.jobDef(j.id); return d ? d.ladder[Math.min(j.lvl || 0, d.ladder.length - 1)][0] : ''; };
const bossNow = G => BOSS.test(ladderTitle(G)) || !!(G.biz && G.biz.length) || !!(G.career && G.career.pol && G.career.pol.office);

// "o Rex, seu cachorro" — espécie com gênero quando faz sentido
const SP_F = { Cachorro: 'cachorra', Gato: 'gata', Coelho: 'coelha', Porco: 'porca', Macaco: 'macaca', Pato: 'pata', Cavalo: 'égua', Bode: 'cabra', Carneiro: 'ovelha' };
const SP_FEMWORD = new Set(['tartaruga', 'cobra', 'galinha', 'capivara', 'cachorra', 'gata', 'coelha', 'porca', 'macaca', 'pata', 'égua', 'cabra', 'ovelha']);
const petWord = p => { const s = String(p.species || 'bichinho'); if (/^[A-Z]{2}/.test(s)) return s; return (p.g === 'f' && SP_F[s]) || s.toLowerCase(); };
const petSeu = p => { const w = petWord(p); return (SP_FEMWORD.has(w) ? 'sua ' : 'seu ') + w; }; // "sua tartaruga", "seu papagaio"

// ======================================================================
// 1) A VIDENTE DA QUERMESSE
// ======================================================================
// m: g (boa notícia) · b (praga) · n (neutra) · e (de varejo). never: previsão de que algo NUNCA vai acontecer.
// now(G): o previsto já aconteceu (never: já quebrou). can(G): ainda está em aberto (não preveja o que já é fato).
const P = [
  { id: 'casar', tg: ['cas'], m: 'g', w: 1.5,
    say: () => 'Vejo uma igreja enfeitada, uma tia chorando na primeira fila e um bolo de três andares: você vai casar!',
    lb: () => 'Casar', can: G => fl(G, 'marriages') === 0, now: G => fl(G, 'marriages') >= 1,
    ok: G => { const n = fl(G, 'marriages'); return n >= 2 ? `Casou ${vezes(n)}. Ela previu um casamento e ainda entregou bônus.` : 'Casou, com direito a tia chorando na primeira fila. Igualzinho ao que ela viu.'; },
    no: () => 'Nunca casou. A igreja enfeitada que ela viu era a da própria quermesse.' },
  { id: 'casar2', tg: ['cas'], m: 'g', w: 0.8,
    say: () => 'Vejo uma aliança... não, duas! Talvez três! Você vai casar mais de uma vez.',
    lb: () => 'Casar mais de uma vez', can: G => fl(G, 'marriages') < 2, now: G => fl(G, 'marriages') >= 2,
    ok: G => `Casou ${vezes(fl(G, 'marriages'))}. A Madame devia ter cobrado comissão do bufê.`,
    no: G => fl(G, 'marriages') === 1 ? 'Casou uma vez só e achou que estava ótimo assim.' : 'Não casou nem uma vez. As alianças que ela viu eram anéis de lata de refrigerante.' },
  { id: 'solteiro', tg: ['cas', 'div'], m: 'n', never: true,
    say: () => 'Vejo um sofá só seu, uma TV só sua e um controle remoto que ninguém disputa. Você nunca vai casar.',
    lb: () => 'Nunca casar', can: G => fl(G, 'marriages') === 0, now: G => fl(G, 'marriages') >= 1,
    ok: G => `Solteir${oo(G)} até o fim, com o controle remoto só seu. Ponto pra Madame.`,
    no: G => `Casou ${vezes(fl(G, 'marriages'))}. A Madame jura que a culpa foi da fumaça do incenso.` },
  { id: 'divorcio', tg: ['div'], m: 'b',
    say: () => 'Vejo um papel timbrado, um advogado e alguém levando a air fryer embora. Você vai se divorciar.',
    lb: () => 'Se divorciar', can: G => fl(G, 'divorces') === 0, now: G => fl(G, 'divorces') >= 1,
    ok: G => fl(G, 'divorces') >= 2 ? `Divorciou-se ${vezes(fl(G, 'divorces'))}. A air fryer já nem sabia mais de quem era.` : 'Divorciou-se, sim. E a air fryer foi junto, como ela viu.',
    no: G => fl(G, 'marriages') ? 'Nunca se divorciou. A air fryer ficou em casa, firme e forte.' : 'Nunca se divorciou, até porque nunca casou. Tecnicamente, ela errou.' },
  { id: 'famoso', tg: ['fama'], m: 'g', w: 0.7,
    say: G => `Vejo flashes, microfones e gente pedindo selfie... Você vai ser famos${oo(G)}!`,
    lb: G => `Ser famos${oo(G)}`, can: G => peakFame(G) < 30, now: G => peakFame(G) >= 50,
    ok: G => `Chegou a ${peakFame(G)}% de fama. A Madame pendurou sua foto na tenda, com a legenda "cliente satisfeito".`,
    no: G => peakFame(G) >= 20 ? `Chegou a ${peakFame(G)}% de fama: famos${oo(G)} no bairro, anônim${oo(G)} no resto do mundo.` : `Famos${oo(G)} mesmo, só no grupo da família.` },
  { id: 'milhao', tg: ['fama'], m: 'g', w: 0.6,
    say: () => 'Vejo uma multidão olhando pra uma telinha... e a telinha é você! Um milhão de seguidores!',
    lb: () => 'Ter 1 milhão de seguidores', can: G => !fl(G, 'million') && (G.followers || 0) < 1e5, now: G => !!fl(G, 'million') || (G.followers || 0) >= 1e6,
    ok: () => 'Passou de 1 milhão de seguidores. A Madame te segue até hoje, com três contas.',
    no: G => (G.followers || 0) >= 1000 ? `Chegou a ${B.num(G.followers || 0)} seguidores. Faltaram só uns ${B.num(Math.max(1, Math.round((1e6 - (G.followers || 0)) / 1000)))} mil, um pouquinho de nada.` : 'Os seguidores nunca passaram de meia dúzia, contando a sua mãe três vezes.' },
  { id: 'noventa', tg: ['vida'], m: 'g',
    say: () => 'Sua linha da vida é mais comprida que fila de banco em dia de pagamento: você vai passar dos 90!',
    lb: () => 'Passar dos 90', can: () => true, now: G => G.me.age >= 91,
    ok: G => `Viveu ${G.me.age} anos. A linha da vida era comprida mesmo.`,
    no: G => G.me.age >= 75 ? `Foi aos ${G.me.age}. Quase! A fila andou bastante, mas não chegou lá.` : `Partiu aos ${G.me.age}. Nessa, todo mundo torcia pra ela ter acertado.` },
  { id: 'cem', tg: ['vida'], m: 'g', w: 0.35,
    say: () => 'Vejo um bolo com tanta vela que precisa de extintor: você vai chegar aos 100!',
    lb: () => 'Chegar aos 100', can: () => true, now: G => G.me.age >= 100,
    ok: G => `Chegou aos ${G.me.age}! O bolo precisou mesmo de extintor.`,
    no: G => G.me.age >= 88 ? `Foi aos ${G.me.age}. O extintor ficou de prontidão, mas não precisou.` : `Foi aos ${G.me.age}. O bolo de cem velinhas ficou só na previsão.` },
  { id: 'filhos3', tg: ['kids'], m: 'g',
    say: () => 'Vejo uma casa barulhenta, criança correndo pra todo lado e nenhum biscoito no pote: três filhos ou mais!',
    lb: () => 'Ter 3 filhos ou mais', can: G => kidsN(G) < 3, now: G => kidsN(G) >= 3,
    ok: G => `Teve ${kidsN(G)} filhos. A casa nunca mais teve silêncio, nem biscoito no pote.`,
    no: G => { const n = kidsN(G); if (!n) return 'Não teve filhos. A casa barulhenta que ela viu era a do vizinho.'; const ks = (G.npcs || []).filter(p => p.rel === 'filho'), f = ks.length && ks.every(p => p.g === 'f'); return n === 1 ? `Teve ${f ? 'uma filha' : 'um filho'} só, e já deu barulho de sobra.` : `Teve ${f ? 'duas filhas' : 'dois filhos'}. Faltou só um pro pote de biscoito esvaziar de vez.`; } },
  { id: 'semfilhos', tg: ['kids', 'netos'], m: 'n', never: true,
    say: () => 'Vejo noites bem dormidas, viagens de última hora e nenhuma fralda. Você não vai ter filhos.',
    lb: () => 'Não ter filhos', can: G => kidsN(G) === 0, now: G => kidsN(G) >= 1,
    ok: () => 'Não teve filhos, e dormiu oito horas por noite até o fim. Acertou em cheio.',
    no: G => `Teve ${kidsN(G) === 1 ? 'um filho' : kidsN(G) + ' filhos'}. Adeus, noites bem dormidas: a Madame errou feio.` },
  { id: 'netos', tg: ['netos'], m: 'g', w: 1.3,
    say: G => `Vejo uma criança te chamando de ${gg(G, 'vô', 'vó')} e pedindo bala escondido dos pais. Você vai ter netos!`,
    lb: () => 'Ter netos', can: G => netosN(G) === 0, now: G => netosN(G) >= 1,
    ok: G => netosN(G) === 1 ? 'Teve um neto, e deu bala escondido sempre que pôde.' : `Teve ${netosN(G)} netos, e deu bala escondido pra todos.`,
    no: () => 'Não teve netos. Distribuiu bala pros filhos dos vizinhos mesmo.' },
  { id: 'fora', tg: ['lugar'], m: 'g', w: 0.8,
    say: () => 'Vejo um avião, uma mala amarrada com fita e um idioma que você não entende: você vai morar fora do país!',
    lb: () => 'Morar fora do país', can: G => !abroad(G) && !fl(G, 'tr_fora'), now: G => fl(G, 'tr_fora') >= 1 || abroad(G),
    ok: G => abroad(G) ? 'Foi morar fora e por lá ficou. A Madame manda lembranças.' : `Morou ${B.anos(Math.max(1, fl(G, 'tr_fora')))} fora e voltou falando "tipo" com sotaque.`,
    no: G => (G.cd && Array.isArray(G.cd.morou) && G.cd.morou.length > 1 ? 'Nunca morou fora. Mudou de cidade, e a mala achou que já estava bom.' : 'Nunca morou fora. O mais longe que se mudou foi pro outro lado da cidade.') },
  { id: 'paises', tg: ['lugar'], m: 'g',
    say: () => 'Vejo carimbos, muitos carimbos num passaporte: você vai conhecer outros países!',
    lb: () => 'Conhecer outros países', can: G => paisesN(G) < 2, now: G => paisesN(G) >= 2,
    ok: G => `Conheceu ${paisesN(G) + 1} países. O passaporte voltou mais carimbado que boletim de escola.`,
    no: G => paisesN(G) === 1 ? 'Conheceu só um país além do seu. Já é alguma coisa!' : 'Nunca saiu do país. O passaporte ficou na gaveta, com a foto da franja de 12 anos atrás.' },
  { id: 'milionario', tg: ['grana'], m: 'g', w: 1.2,
    say: G => `Vejo dinheiro, muito dinheiro... São notas de verdade? São! Você vai ficar milionári${oo(G)}!`,
    lb: G => `Ficar milionári${oo(G)}`, can: G => realNW(G) < 3e5, now: G => realNW(G) >= 1e6,
    ok: () => 'Passou de R$ 1 milhão de patrimônio. A Madame ligou pedindo um empréstimo.',
    no: G => B.netWorth(G) >= 1e6 ? 'O milhão até veio, mas chegou tarde: com o preço que anda o pão, já não é aquele milhão que ela viu.' : (G.hist || []).some(h => h && h.nw >= 1e6) ? 'O milhão passou pela conta, deu uma olhada e foi embora. Ela jura que viu.' : 'O milhão nunca veio. O dinheiro que ela viu era daquele de brinquedo, de jogo de tabuleiro.' },
  { id: 'serasa', tg: ['grana2'], m: 'b',
    say: () => 'Vejo o seu nome numa lista... uma lista comprida... ih, é a do Serabobo.',
    lb: () => 'Ir parar no Serabobo', can: G => !fl(G, 'serasa'), now: G => !!fl(G, 'serasa'),
    ok: () => 'O nome foi parar no Serabobo, sim. A Madame passou a cobrar a consulta adiantado.',
    no: () => 'Nunca foi pro Serabobo. Pagou todos os boletos, ou pelo menos os mais bravos.' },
  { id: 'loteria', tg: ['sorte'], m: 'g', w: 0.3,
    say: () => 'Vejo seis números brilhando no céu... Você vai ganhar na loteria!',
    lb: () => 'Ganhar na loteria', can: G => !fl(G, 'lotteryWin'), now: G => !!fl(G, 'lotteryWin'),
    ok: () => 'GANHOU NA MEGA-BOBO! A Madame quer os 10% dela até hoje.',
    no: () => 'Nunca ganhou na loteria. A Madame diz que a culpa é sua, que jogou nos números errados.' },
  { id: 'grades', tg: ['lei'], m: 'b',
    say: () => 'Vejo grades, um colchão fininho e você lá dentro, de chinelo... Vai passar pelo menos uma noite atrás das grades.',
    lb: () => 'Passar uma noite atrás das grades', can: G => !fl(G, 'prisonTimes') && !G.prison, now: G => fl(G, 'prisonTimes') >= 1 || !!G.prison,
    ok: G => fl(G, 'prisonTimes') >= 2 ? `Foi pres${oo(G)} ${vezes(fl(G, 'prisonTimes'))}. Ela acertou, e você fez questão de confirmar.` : `Foi pres${oo(G)}, sim. A Madame jura que leu isso na sua mão, e não na sua ficha.`,
    no: G => `Nunca foi pres${oo(G)}. A única grade que conheceu foi a do churrasco.` },
  { id: 'chefe', tg: ['job'], m: 'g', w: 1.2,
    say: () => 'Vejo uma sala com ar-condicionado e uma plaquinha com o seu nome na porta: você vai ser chefe!',
    lb: () => 'Virar chefe', can: G => !bossNow(G), now: bossNow,
    ok: () => 'Virou chefe, e descobriu que chefe também tem chefe.',
    no: G => pets(G).length ? 'Nunca foi chefe. Mandar, só no bicho de estimação, e olhe lá.' : 'Nunca foi chefe. Mandava, no máximo, no controle remoto.' },
  { id: 'empregos', tg: ['job2'], m: 'e', w: 1.2,
    say: () => 'Vejo crachás, muitos crachás... Você vai ter pelo menos quatro empregos diferentes.',
    lb: () => 'Ter 4 empregos ou mais', can: G => jobsN(G) < 4, now: G => jobsN(G) >= 4,
    ok: G => `Teve ${jobsN(G)} empregos diferentes. O currículo precisou de verso.`,
    no: G => { const n = jobsN(G); return !n ? 'Nunca teve emprego registrado. Os crachás que ela viu eram de festa de firma dos outros.' : `Teve ${n === 1 ? 'um emprego só' : n + ' empregos'}. Fidelidade de crachá.`; } },
  { id: 'demissao', tg: ['job3'], m: 'e', never: true,
    say: G => `Vejo uma carteira de trabalho sem nenhuma mancha... Você nunca vai ser demitid${oo(G)}!`,
    lb: G => `Nunca ser demitid${oo(G)}`, can: G => !firedN(G), now: G => firedN(G) >= 1,
    ok: G => jobsN(G) ? `Nunca foi demitid${oo(G)}. Saiu de todo emprego pela porta da frente.` : `Acertou, tecnicamente: nunca teve emprego pra ser demitid${oo(G)}.`,
    no: G => `Foi demitid${oo(G)} ${vezes(Math.max(1, firedN(G)))}. A carteira de trabalho ganhou umas manchinhas.` },
  { id: 'facul', tg: ['edu'], m: 'g', w: 1.3,
    say: () => 'Vejo uma beca, um canudo e um chapéu voando: você vai se formar na faculdade!',
    lb: () => 'Se formar na faculdade', can: G => (G.edu && G.edu.level || 0) < 4, now: G => (G.edu && G.edu.level || 0) >= 4,
    ok: () => 'Formou-se na faculdade. A foto da formatura ficou na estante até o fim.',
    no: () => 'Não terminou a faculdade, mas se formou com louvor na universidade da vida (que não dá diploma).' },
  { id: 'doutor', tg: ['edu'], m: 'g', w: 0.4,
    say: G => `Vejo pilhas de livros e alguém te chamando de ${gg(G, 'doutor', 'doutora')} de verdade, com diploma e tudo.`,
    lb: () => 'Fazer doutorado', can: G => (G.edu && G.edu.level || 0) < 6, now: G => (G.edu && G.edu.level || 0) >= 6,
    ok: G => `Virou ${gg(G, 'doutor', 'doutora')} de verdade. E corrigia quem chamava qualquer um de "doutor".`,
    no: () => 'Nunca fez doutorado. O único doutor da sua vida foi o do posto de saúde.' },
  { id: 'careca', tg: ['look'], m: 'b', masc: true,
    say: () => 'Vejo um brilho... um brilho forte... no alto da sua cabeça. Você vai ficar careca!',
    lb: () => 'Ficar careca', can: G => G.me.g === 'm' && !hasDis(G, 'calvicie'), now: G => hasDis(G, 'calvicie'),
    ok: () => 'Ficou careca. Em compensação, economizou uma fortuna em xampu.',
    no: () => 'Morreu com cabelo! O pente agradece, a Madame não.' },
  { id: 'bicho', tg: ['pet'], m: 'g', w: 1.2,
    say: () => 'Vejo um bichinho que vai ficar do seu lado por muitos e muitos anos.',
    lb: () => 'Ter um bicho que vive muito', can: G => !pets(G).some(p => p.age >= 15), now: G => pets(G).some(p => p.age >= 15),
    ok: G => { const p = pets(G).sort((a, b) => b.age - a.age)[0]; return p ? `${p.first} chegou aos ${p.age} anos. Bicho de estimação ou entidade?` : 'Teve um bicho que viveu muito, muito mesmo.'; },
    no: G => pets(G).length ? 'Nenhum bichinho passou dos 15 anos, mas todos foram muito amados.' : 'Nunca teve bicho de estimação. Só uma samambaia, que também não durou.' },
  { id: 'musica', tg: ['arte'], m: 'g', w: 0.6,
    say: () => 'Vejo seus dedos dedilhando cordas... ou teclas... Você vai tocar um instrumento!',
    lb: () => 'Tocar um instrumento', can: G => Math.max(sk(G, 'violao'), sk(G, 'piano'), sk(G, 'bateria')) < 25, now: G => Math.max(sk(G, 'violao'), sk(G, 'piano'), sk(G, 'bateria')) >= 50,
    ok: G => { const k = ['violao', 'piano', 'bateria'].sort((a, b) => sk(G, b) - sk(G, a))[0]; return `Aprendeu a tocar ${{ violao: 'violão', piano: 'piano', bateria: 'bateria' }[k]}. Os vizinhos aprenderam a usar protetor de ouvido.`; },
    no: () => 'Nunca aprendeu instrumento nenhum. Tocou, no máximo, a campainha do vizinho, e saiu correndo.' },
  { id: 'idioma', tg: ['arte2'], m: 'g', w: 0.6,
    say: () => 'Vejo você conversando com um gringo... e ele entendendo tudo! Você vai ficar fluente em outra língua.',
    lb: () => 'Ficar fluente em outra língua', can: G => Math.max(sk(G, 'ingles'), sk(G, 'espanhol'), sk(G, 'japones')) < 40, now: G => Math.max(sk(G, 'ingles'), sk(G, 'espanhol'), sk(G, 'japones')) >= 70,
    ok: () => 'Ficou fluente. Chegou até a sonhar em outra língua.',
    no: () => 'Nunca ficou fluente. O inglês parou no "the book is on the table".' },
  { id: 'eleito', tg: ['poder'], m: 'g', w: 0.4,
    say: G => `Vejo um palanque, um santinho com a sua cara e um jingle grudento: você vai ser eleit${oo(G)}!`,
    lb: G => `Ser eleit${oo(G)}`, can: G => !(G.career && G.career.pol && G.career.pol.terms), now: G => !!(G.career && G.career.pol && G.career.pol.terms >= 1),
    ok: () => 'Ganhou a eleição! O jingle grudou na cabeça da cidade inteira.',
    no: () => 'Nunca ganhou eleição. A única campanha da sua vida foi pra escolher a pizza de sexta.' },
  { id: 'espaco', tg: ['ceu'], m: 'g', w: 0.3,
    say: () => 'Vejo estrelas... não, não é pressão baixa: você vai pro espaço!',
    lb: () => 'Ir pro espaço', can: G => !fl(G, 'space'), now: G => !!fl(G, 'space'),
    ok: () => 'Foi pro espaço! A Madame conta essa pra todo cliente novo.',
    no: () => 'Nunca foi pro espaço. O mais alto que chegou foi o último andar do shopping.' },
  { id: 'casa', tg: ['casa'], m: 'g', w: 1.3,
    say: () => 'Vejo uma chave, um portão e um boleto de financiamento de trinta anos: você vai ter casa própria!',
    lb: () => 'Ter casa própria', can: G => !(G.assets || []).some(a => a.kind === 'casa' && a.cat !== 'sitio'), now: G => (G.assets || []).some(a => a.kind === 'casa' && a.cat !== 'sitio'),
    ok: () => 'Teve casa própria. O boleto do financiamento também, mas isso ela já tinha avisado.',
    no: () => 'Nunca teve casa própria. Morou de aluguel e de esperança.' }
];
const PD = {}; P.forEach(p => { PD[p.id] = p; });
DS.PRED = PD;

// sorteia 3 previsões em aberto, sem duas do mesmo assunto; quem pagou ouve mais coisa boa, quem recusou leva praga
const drawPreds = (G, k) => {
  const pool = P.filter(p => { try { return !(p.masc && G.me.g !== 'm') && p.can(G); } catch (e) { return false; } });
  const wOf = p => (p.w || 1) * (k === 0 ? ({ g: 2, b: 0.5 }[p.m] || 1) : k === 1 ? ({ e: 3, g: 1 }[p.m] || 0.8) : ({ b: 3, g: 0.6 }[p.m] || 1));
  const out = [], tags = new Set();
  while (out.length < 3) {
    const ok = pool.filter(p => !out.includes(p) && !p.tg.some(t => tags.has(t)));
    if (!ok.length) break;
    const p = B.pickW(ok, wOf);
    out.push(p); p.tg.forEach(t => tags.add(t));
  }
  return out;
};

// placar (puro em G: serve na tela de morte e na vida que acabou, no legado)
const evalV = G => {
  const v = G && G.dst && G.dst.v; if (!v || !Array.isArray(v.p)) return null;
  const dead = !!G.dead, young = dead && G.me.age < 30;
  const rows = [];
  v.p.forEach((id, i) => {
    const d = PD[id]; if (!d) return;
    let now = false; try { now = !!d.now(G); } catch (e) { now = false; }
    const h = (v.h && v.h[i]) || 0;
    const hit = d.never ? !(h === -1 || now) : (h === 1 || now);
    // vida curta: só vale o que já se resolveu (o resto "não deu tempo")
    const open = young && (d.never ? hit : !hit);
    let note = '';
    try { note = open ? 'Não deu tempo de conferir.' : hit ? d.ok(G) : d.no(G); } catch (e) { note = ''; }
    let lb = ''; try { lb = d.lb(G); } catch (e) { lb = id; }
    rows.push({ id, lb, hit: hit && !open, open, note });
  });
  return { v, rows, hits: rows.filter(r => r.hit).length, tot: rows.length, young };
};
DS.evalV = evalV;

const festa = G => G.country === 'BR' ? 'festa junina da paróquia' : 'quermesse do bairro';
const readOut = (G, k, intro) => {
  const ps = drawPreds(G, k);
  if (!ps.length) return { t: `${intro} "Hmm... a sua mão tá embaçada hoje. Volta outro ano." E fechou a cortina.` };
  st(G).v = { a: G.me.age, y: G.year, k, p: ps.map(p => p.id), h: ps.map(() => 0) };
  B.memory(`Ouviu as previsões da ${VID} na quermesse`, '🔮');
  const lines = ps.map((p, i) => `${i + 1}) “${p.say(G)}”`).join('\n');
  const end = k === 2 ? '"E nem adianta fazer careta: praga de vidente não tem devolução!"' : `E fechou a cortina de miçanga: "Volta daqui a uns setenta anos pra me contar."`;
  const ls = ps.map(p => { const s = p.lb(G); return s[0].toLowerCase() + s.slice(1); }), ult = ls.pop();
  B.log(`A ${VID}, da quermesse, ${k === 2 ? 'rogou praga em você' : 'leu a sua mão'}. Estava tudo lá: ${ls.length ? ls.join(', ') + ' e ' : ''}${ult}. ${k === 2 ? 'Praga de vidente não tem devolução.' : 'Pediu para você voltar daqui a uns setenta anos e contar.'}`, k === 2 ? '' : 'good');
  return { t: `${intro}\n\n${lines}\n\n${end}`, c: k === 2 ? '' : 'good', nolog: true };
};

B.ev({
  id: 'ds_vidente', min: 12, max: 20, p: 0, yp: 0.06, icon: '🔮', dx: 'A vidente', title: 'A vidente da quermesse',
  cond: G => free(G) && budget(G) && !(G.dst && G.dst.v) && !(G.hol && G.hol.y === G.year) && G.flags.s_vidente == null,
  setup: G => {
    if (!free(G) || !budget(G) || (G.dst && G.dst.v) || (G.hol && G.hol.y === G.year)) return null; // um feriado por ano (mesma regra do pacote de feriados)
    spend(G);
    if (G.hol) { G.hol.y = G.year; G.hol.lf = G.hol.lf || {}; G.hol.lf.junina = G.year; }
    { const pr = B.price(20); return { pr, rico: B.canPay(pr) }; }
  },
  text: (G, c) => {
    const s = G.dst || {}, pv = s.pv;
    const call = G.me.age < 15 ? 'criança' : 'meu bem';
    let t = `Na ${festa(G)}, entre a barraca da pescaria e a do correio elegante, tem uma tenda de chita piscando com luzinha de Natal: "${VID.toUpperCase()} · VIDENTE · ACEITA PIX". Lá de dentro, uma senhora de lenço de cetim na cabeça, unhas douradas compridíssimas e brincos do tamanho de um pires te chama com o dedo: "Vem cá, ${call}. Teu destino tá escrito na tua mão. Por ${B.fmt(c.pr)}, eu leio."`;
    if (pv && pv.f) t += ` Antes que você responda, ela aperta os olhos: "Peraí... esse nariz eu conheço. Você é ${gg(G, 'filho', 'filha')} ${pv.g === 'f' ? 'da' : 'do'} ${pv.f}! Li a mão ${pv.g === 'f' ? 'dela' : 'dele'} aqui mesmo, em ${pv.y}. Acertei ${pv.s} de ${pv.t}. Hoje eu tô mais afiada."`;
    return t;
  },
  choices: [
    { t: (G, c) => `Pagar ${B.fmt(c.pr)} pela leitura`, cond: (G, c) => (c.rico != null ? c.rico : B.canPay(c.pr)),
      fx: (G, c) => { if (!B.pay(c.pr)) return readOut(G, 2, `Na hora de pagar, o dinheiro não estava mais no bolso. A ${VID} leu assim mesmo, de cara feia:`); B.stat('hap', 2); return readOut(G, 0, `A ${VID} guardou o dinheiro no sutiã, apertou a sua mão, revirou os olhos e anunciou, com voz de rádio AM:`); } },
    { t: 'Pagar com três fichas da pescaria', cond: (G, c) => (c.rico != null ? !c.rico : !B.canPay(c.pr)),
      fx: G => { B.stat('hap', 2); return readOut(G, 0, `A ${VID} olhou as três fichas da pescaria, suspirou fundo e aceitou. Depois apertou a sua mão, revirou os olhos e anunciou:`); } },
    { t: 'Pechinchar', sub: 'Vidente também dá desconto?',
      fx: (G, c) => {
        const ch = 0.5 + (B.trait('carismatico') ? 0.2 : 0) + (B.trait('malandro') ? 0.15 : 0) - (B.trait('timido') ? 0.15 : 0);
        if (B.chance(ch)) {
          const half = Math.round(c.pr / 2), paid = B.canPay(half) && B.pay(half);
          return readOut(G, 1, `${paid ? `"Tá bom, faço por ${B.fmt(half)}.` : '"Tá bom, faço de graça, que hoje eu tô boazinha.'} Mas desconto é previsão de varejo, hein?" A ${VID} olhou a sua mão por uns dois segundos e mandou:`);
        }
        B.stat('hap', -1);
        return readOut(G, 2, `"Pechinchar com vidente?!" A ${VID} ficou vermelha, agarrou a sua mão e gritou pra quermesse inteira ouvir:`);
      } },
    { t: 'Dispensar e ir comer pastel',
      fx: G => readOut(G, 2, `Você agradeceu e foi saindo de fininho. A ${VID} não deixou barato e gritou pra quermesse inteira ouvir: "Então leva de graça, e de praga!"`) },
    { t: 'Dizer o seu signo', // js/sys/signo.js
      fx: G => readOut(G, 0, `"Signo?" A ${VID} largou a sua mão e limpou os dedos no lenço. "Isso é superstição." Depois leu tudo de graça, para você não sair dali acreditando em bobagem:`) }
  ]
});

// acompanhamento: quando uma previsão se cumpre (ou uma "nunca" quebra), uma linha no diário
const ondeFoi = G => { const T = B.sys.travel; return T && T.abroad && T.abroad(G) ? 'festa' : 'quermesse'; }; // quem se mudou de país não ouviu a vidente numa feira daqui
const trackV = G => {
  const v = G.dst && G.dst.v; if (!v || !Array.isArray(v.p)) return;
  if (!Array.isArray(v.h)) v.h = v.p.map(() => 0);
  v.p.forEach((id, i) => {
    const d = PD[id]; if (!d || v.h[i]) return;
    let now = false; try { now = !!d.now(G); } catch (e) { now = false; }
    if (!now) return;
    v.h[i] = d.never ? -1 : 1;
    let say = ''; try { say = d.say(G); } catch (e) { say = ''; }
    if (!say) return;
    B.log(d.never ? `🔮 Você lembrou da ${VID}, na ${ondeFoi(G)} de ${v.y}: “${say}” Pois é: essa ela errou.` : `🔮 Você lembrou da ${VID}, na ${ondeFoi(G)} de ${v.y}: “${say}” Não é que a danada acertou?`, d.never ? '' : 'good');
  });
};

// ======================================================================
// 2) A CÁPSULA DO TEMPO DA ESCOLA
// ======================================================================
const ITEMS = {
  carta: { t: 'Uma cartinha pra você do futuro', np: 'uma cartinha pra você do futuro',
    op: G => `A cartinha, com letra de criança, perguntava: "Oi, eu do futuro! Você já é ${gg(G, 'rico', 'rica')}? Já tem carro voador?". Spoiler: ${realNW(G) >= 1e6 ? `${gg(G, 'rico', 'rica')}, sim` : `${gg(G, 'rico', 'rica')}, ainda não`}; carro voador, também não.` },
  brinquedo: { t: 'O seu brinquedo favorito', np: 'o seu bonequinho de plástico favorito (já sem um braço)',
    op: () => 'O bonequinho de plástico continuava sem um braço, e agora também sem cor. Você guardou ele no bolso mesmo assim.' },
  figurinha: { t: 'A figurinha mais rara do seu álbum', np: 'a figurinha mais rara do seu álbum',
    op: () => 'A figurinha brilhante estava intacta. Dizem que hoje vale uma fortuna na internet. Dizem.' },
  desenho: { t: 'Um desenho da sua família', np: 'um desenho de giz de cera da sua família',
    op: G => { const p = (G.npcs || []).find(x => (x.rel === 'mae' || x.rel === 'pai') && !x.alive && !x.away); return p ? `No desenho de giz de cera, ${p.rel === 'mae' ? 'sua mãe' : 'seu pai'}, ${p.first}, sorria com um braço maior que o outro. Bateu forte, e bateu bonito.` : 'No desenho de giz de cera, sua mãe tinha três braços e o cachorro era maior que a casa. Arte pura.'; } },
  dente: { t: 'Um dente de leite', np: 'um dente de leite num saquinho',
    op: () => 'O dente de leite ainda estava lá, no saquinho. Ninguém entendeu por que você guardou aquilo. Nem você.' },
  foto: { t: 'Uma foto 3x4 com a franja cortada em casa', np: 'uma foto 3x4 sua com a franja cortada em casa',
    op: () => 'A foto 3x4 confirmou: a franja cortada em casa era ainda pior do que você lembrava.' },
  pet: { t: G => { const p = petOf(G); return p ? `Uma foto ${p.g === 'f' ? 'da' : 'do'} ${p.first}` : 'Uma foto do seu bichinho'; }, np: null, need: G => !!petOf(G),
    op: (G, c) => {
      const p = c.x ? (G.npcs || []).find(x => x.id === c.x) : null, n = (p && p.first) || c.xn || 'o seu bichinho', g = { g: (p && p.g) || c.xg };
      if (!p || !p.alive) return `Na foto, ${n} ainda tentava morder a câmera. Faz tempo que se foi, mas ali continuava igualzinh${pg(g, 'o', 'a')}.`;
      return `Na foto, ${n} ainda era filhote. Hoje está mais velh${pg(g, 'o', 'a')}, mais rabugent${pg(g, 'o', 'a')} e continua mandando na casa.`;
    } },
  bala: { t: 'Uma bala de tamarindo', np: 'uma bala de tamarindo',
    op: () => 'A bala de tamarindo tinha virado fóssil. Alguém da turma lambeu mesmo assim.' },
  pendrive: { t: 'Um pen drive com as músicas da época', np: 'um pen drive com as músicas da época',
    op: () => 'O pen drive estava inteirinho. Pena que nenhum aparelho do mundo tem mais entrada pra ele.' },
  prova: { t: 'A prova com nota vermelha que você escondeu', np: 'a prova com nota vermelha que você escondeu dos seus pais',
    op: (G, c) => { const m = (G.npcs || []).find(x => x.rel === 'mae' && x.alive && !x.away); return m ? `Sua mãe foi junto na abertura e finalmente viu a nota vermelha. ${G.me.age - c.a} anos depois, você levou bronca do mesmo jeito.` : 'A prova com nota vermelha, finalmente, veio à luz. A essa altura, já prescreveu.'; } },
  slime: { t: 'Um slime caseiro', np: 'um slime caseiro',
    op: () => 'O slime caseiro tinha criado vida própria. A diretora pediu pra ninguém encostar.' },
  pulseira: { t: 'Uma pulseirinha da amizade', np: 'uma pulseirinha da amizade', need: G => B.friends().some(p => p.age <= G.me.age + 8),
    op: () => 'A pulseirinha da amizade estava lá, ainda com o nó apertado que ninguém conseguia desfazer.' }
};
const petOf = G => (G.npcs || []).filter(p => p.alive && p.rel === 'pet').sort((a, b) => (b.bond || 0) - (a.bond || 0))[0] || null;
const itemNp = (G, c) => { const it = ITEMS[c.i]; if (!it) return 'um objeto misterioso'; if (c.i === 'pet') return `uma foto ${c.xg === 'f' ? 'da' : 'do'} ${c.xn || 'seu bichinho'}`; return it.np; };
const itemTxt = (G, k) => { const it = ITEMS[k]; return typeof it.t === 'function' ? it.t(G) : it.t; };

// profissões de quem tem 9 a 14 anos (todas existem no jogo). chk: 2 virou · 1 chegou perto (txt) · 0 não virou
const jobsIn = (G, ids) => (G.jobsHad || []).some(id => ids.includes(id)) || !!(G.job && ids.includes(G.job.id));
const CR = G => G.career || {};
const WANT = {
  astronauta: { icon: '🚀', n: () => 'Astronauta', chk: G => (fl(G, 'space') || jobsIn(G, ['astronauta']) || (G.space && G.space.st && G.space.st !== 'civil')) ? 2 : 0,
    nope: () => 'O mais perto do espaço que você chegou foi o elevador panorâmico do shopping.' },
  bombeiro: { icon: '🚒', n: G => gg(G, 'Bombeiro', 'Bombeira'), chk: G => jobsIn(G, ['bombeiro_militar']) ? 2 : jobsIn(G, ['salva_vidas', 'socorrista']) ? 1 : 0,
    part: () => 'Quase: virou salva-vidas. Resgate é resgate.', nope: () => 'O único incêndio que você apagou foi o do arroz queimado.' },
  medico: { icon: '🩺', n: G => gg(G, 'Médico', 'Médica'), chk: G => jobsIn(G, ['medico_clinico', 'cirurgiao', 'pediatra', 'dermatologista', 'psiquiatra']) ? 2 : jobsIn(G, ['enfermeiro', 'tecnico_enfermagem', 'socorrista', 'dentista', 'farmaceutico', 'veterinario']) ? 1 : 0,
    part: () => 'Quase: o jaleco veio, só mudou o crachá.', nope: () => 'A medicina que você pratica hoje é receitar chá de boldo pros outros.' },
  veterinario: { icon: '🐶', n: G => gg(G, 'Veterinário', 'Veterinária'), chk: G => jobsIn(G, ['veterinario']) ? 2 : jobsIn(G, ['passeador_caes']) ? 1 : 0,
    part: () => 'Quase: passeou com os cachorros dos outros. Vale meio ponto.', nope: () => 'Os únicos bichos que você trata hoje são os do condomínio, com ração escondida do síndico.' },
  professor: { icon: '🍎', n: G => gg(G, 'Professor', 'Professora'), chk: G => jobsIn(G, ['professor', 'professor_universitario']) ? 2 : jobsIn(G, ['professor_particular', 'monitor_colonia']) ? 1 : 0,
    part: () => 'Quase: deu aula particular. A lousa ficou pra próxima.', nope: () => 'Hoje você só dá aula de como não montar móvel sem ler o manual.' },
  policial: { icon: '🚓', n: () => 'Policial', chk: G => jobsIn(G, ['policial_militar', 'policial_federal', 'delegado', 'escrivao']) ? 2 : jobsIn(G, ['guarda_municipal', 'seguranca', 'vigia']) ? 1 : 0,
    part: () => 'Quase: o uniforme veio, a viatura não.', nope: () => 'A única investigação que você comanda é a de quem comeu o último pedaço de bolo.' },
  jogador: { icon: '⚽', n: G => gg(G, 'Jogador de futebol', 'Jogadora de futebol'), chk: G => { const f = CR(G).fb; return f && ['pro', 'aposentado'].includes(f.stage) ? 2 : f ? 1 : 0; },
    part: () => 'Quase: chegou a jogar na base de um clube. O resto é história de churrasco.', nope: () => 'Hoje o seu estádio é a pelada de domingo, e o joelho reclama na segunda.' },
  cantor: { icon: '🎤', n: G => gg(G, 'Cantor', 'Cantora'), chk: G => { const m = CR(G).music; return m && (m.hits >= 1 || m.fans >= 1e4) ? 2 : m ? 1 : 0; },
    part: () => 'Quase: lançou música, sim. Sua mãe ouviu todas no repeat.', nope: () => 'O palco hoje é o chuveiro, com plateia de xampu.' },
  ator: { icon: '🎬', n: G => gg(G, 'Ator', 'Atriz'), chk: G => (CR(G).act || jobsIn(G, ['ator_teatro'])) ? 2 : jobsIn(G, ['dublador', 'locutor']) ? 1 : 0,
    part: () => 'Quase: a voz foi parar na TV, mesmo que o rosto não.', nope: () => 'A sua atuação mais elogiada foi fingir surpresa na própria festa surpresa.' },
  tuber: { icon: '📹', n: () => 'BoboTuber', chk: G => G.tube && (G.tube.subs || 0) >= 1e4 ? 2 : G.tube ? 1 : 0,
    part: () => 'Quase: teve canal, sim. Os inscritos eram quase todos da família.', nope: () => 'O seu único vídeo publicado é o do aniversário da sobrinha, com 31 visualizações.' },
  cientista: { icon: '🔬', n: () => 'Cientista', chk: G => jobsIn(G, ['cientista', 'biologo', 'quimico']) ? 2 : jobsIn(G, ['professor_universitario', 'farmaceutico']) ? 1 : 0,
    part: () => 'Quase: vive de jaleco no meio dos tubos de ensaio dos outros.', nope: () => 'O seu único experimento hoje é descobrir até quando o iogurte vencido ainda presta.' },
  piloto: { icon: '✈️', n: () => 'Piloto de avião', chk: G => jobsIn(G, ['piloto']) ? 2 : jobsIn(G, ['comissario_bordo', 'mecanico_aeronaves']) ? 1 : 0,
    part: () => 'Quase: trabalhou dentro do avião, só que do lado de cá da cabine.', nope: () => 'O mais perto da cabine de um avião que você chegou foi a poltrona da janela, e brigando por ela.' },
  chef: { icon: '🍳', n: () => 'Chef de cozinha', chk: G => jobsIn(G, ['chef', 'cozinheiro_chique']) ? 2 : jobsIn(G, ['cozinheiro', 'confeiteiro', 'auxiliar_cozinha']) ? 1 : 0,
    part: () => 'Quase: vive de avental. O chapéu alto ficou pra depois.', nope: () => 'A sua especialidade hoje é macarrão instantâneo com ovo, e com muito orgulho.' },
  presidente: { icon: '🏛️', n: () => 'Presidente da República', chk: G => { const p = CR(G).pol; return p && p.office === 'presidente' ? 2 : p && p.terms >= 1 ? 1 : 0; },
    part: () => 'Quase: ganhou uma eleição. Não era pra presidente, mas era eleição.', nope: () => 'O único cargo que você ocupa é o de administrador do grupo da família.' },
  rico: { icon: '💰', n: G => gg(G, 'Rico', 'Rica'), chk: G => realNW(G) >= 1e6 ? 2 : realNW(G) >= 2e5 ? 1 : 0,
    part: () => 'Quase: não é milionário, mas já não confere o saldo antes de pedir sobremesa.', nope: () => 'Hoje, a sua riqueza está nas amizades. E no vale-refeição.' },
  militar: { icon: '🎖️', n: () => 'Militar', chk: G => (G.jobsHad || []).some(id => /^ml_|^exercito$/.test(id)) || !!(G.job && /^ml_|^exercito$/.test(G.job.id)) ? 2 : 0,
    nope: () => 'A única marcha que você conhece hoje é a ré do carro.' },
  advogado: { icon: '⚖️', n: G => gg(G, 'Advogado', 'Advogada'), chk: G => jobsIn(G, ['advogado', 'juiz', 'promotor', 'defensor_publico']) ? 2 : jobsIn(G, ['analista_judiciario']) ? 1 : 0,
    part: () => 'Quase: trabalha no fórum, entre processos e cafezinho.', nope: () => 'Hoje você só defende causas perdidas em discussão de família.' },
  doceria: { icon: '🍬', n: G => gg(G, 'Dono de loja de doces', 'Dona de loja de doces'), chk: G => jobsIn(G, ['confeiteiro', 'vendedor_brigadeiro']) ? 2 : (G.biz && G.biz.length) ? 1 : 0,
    part: () => 'Quase: teve o próprio negócio. Não era de doces, mas era seu.', nope: () => 'Os únicos doces que você controla hoje são os que esconde da família no fundo do armário.' }
};
const wantN = (G, k) => k === 'feliz' ? 'Feliz' : (WANT[k] ? WANT[k].n(G) : '');
const wantQ = (G, k) => k === 'feliz' ? 'quero ser feliz' : `quero ser ${lcw(wantN(G, k))}`;
// peso na oferta: o que a criança já curte aparece mais
const wantW = (G, k) => 1 + ({ jogador: sk(G, 'futebol') / 15, cantor: sk(G, 'canto') / 15, ator: sk(G, 'atuacao') / 15, chef: sk(G, 'culinaria') / 15, cientista: (G.me.int - 50) / 20, medico: (G.me.int - 50) / 25, tuber: (G.followers || 0) > 100 ? 1 : 0, veterinario: petOf(G) ? 1 : 0, astronauta: B.trait('aventureiro') ? 1 : 0, rico: B.trait('gastador') ? 1 : 0 }[k] || 0);
const NOMES_PROF = ['a professora Cida', 'a professora Marlene', 'o professor Valdir', 'a professora Rosângela', 'o professor Gilmar', 'a professora Sueli'];
const daEscola = s => { s = String(s || ''); return /^Col[ée]gio/.test(s) ? 'do ' + s : /^(Escola|Creche|Escolinha|Universidade|Faculdade)/.test(s) ? 'da ' + s : 'da escola'; };

// candidatos a melhor amigo (gente de verdade da sua vida; sem ninguém, um colega da turma)
const friendOpts = (G, c) => {
  const a = G.me.age, out = [];
  const fr = (G.npcs || []).filter(p => p.alive && !p.away && (p.rel === 'melhoramigo' || p.rel === 'amigo') && p.age >= 5 && p.age <= a + 8)
    .sort((x, y) => ((y.rel === 'melhoramigo') - (x.rel === 'melhoramigo')) || ((y.bond || 0) - (x.bond || 0))).slice(0, 3);
  fr.forEach(p => out.push({ k: 'npc', p }));
  const sib = (G.npcs || []).filter(p => p.alive && !p.away && p.rel === 'irmao' && p.age >= 4 && Math.abs(p.age - a) <= 6).sort((x, y) => (y.bond || 0) - (x.bond || 0))[0];
  if (sib && out.length < 4) out.push({ k: 'irmao', p: sib });
  const pet = petOf(G);
  if (pet && out.length < 4) out.push({ k: 'pet', p: pet });
  if (fr.length < 2 && c && c.nv) out.push({ k: 'novo', g: c.nv.g, first: c.nv.first });
  out.push({ k: 'eu' });
  return out;
};
const friendTxt = (G, o) => o.k === 'npc' ? `${o.p.first}` : o.k === 'irmao' ? `${o.p.first}, ${seu(o.p)} ${relLow(o.p)}` : o.k === 'pet' ? `${o.p.first}, ${petSeu(o.p)}` : o.k === 'novo' ? `${o.first}, que senta do seu lado` : `Eu mesm${oo(G)}`;

const capStart = (G, c, i) => {
  const s = st(G), pet = i === 'pet' ? petOf(G) : null;
  s.c = { a: G.me.age, y: G.year, s: String(G.edu && G.edu.school || '').slice(0, 60), i, w: '', f: '', fn: '', fg: '', fk: '', o: B.clamp(G.me.age + B.rand(25, 30), 35, 45), d: 0 };
  if (pet) { s.c.x = pet.id; s.c.xn = pet.first; s.c.xg = pet.g; }
  return s.c;
};
const stepWant = (G, c, cap) => ({
  icon: '📝', dx: 'A cápsula do tempo', title: 'A ficha da cápsula',
  text: `Junto com o objeto vai uma ficha, que ${c.pf || 'a professora'} mandou preencher com letra caprichada. Primeira pergunta: "O que você quer ser quando crescer?"`,
  choices: (c.ws || []).filter(k => WANT[k]).map(k => ({ t: `${WANT[k].icon} ${WANT[k].n(G)}`, fx: () => { cap.w = k; return { next: stepFriend(G, c, cap) }; } }))
    .concat([{ t: '🙂 Feliz', sub: 'Resposta de quem já entendeu tudo', fx: () => { cap.w = 'feliz'; return { next: stepFriend(G, c, cap) }; } }])
});
const stepFriend = (G, c, cap) => ({
  icon: '🤝', dx: 'A cápsula do tempo', title: 'A ficha da cápsula',
  text: 'Última pergunta da ficha: "Quem é o seu melhor amigo?"',
  choices: friendOpts(G, c).map(o => ({ t: friendTxt(G, o), fx: () => capDone(G, cap, o) }))
});
const capDone = (G, cap, o) => {
  if (o.k === 'novo') { const p = B.newNpc({ rel: 'amigo', g: o.g, first: o.first, age: B.clamp(G.me.age + B.rand(-1, 1), 6, 18), bond: B.rand(58, 75) }); o = { k: 'npc', p }; }
  if (o.p) { cap.f = o.p.id; cap.fn = o.p.first; cap.fg = o.p.g || 'm'; cap.fk = o.k; if (o.k === 'npc') B.bond(o.p, 4); }
  else { cap.fk = 'eu'; cap.fn = `eu mesm${oo(G)}`; cap.fg = G.me.g; }
  B.stat('hap', 3);
  B.memory('Enterrou uma cápsula do tempo com a turma da escola', '📦');
  const who = cap.fk === 'eu' ? `"eu mesm${oo(G)}"` : `"${cap.fn}"`;
  return { t: `Você colocou ${itemNp(G, cap)} na lata, escreveu "${wantQ(G, cap.w || 'feliz')}" com a sua melhor letra e, no espaço do melhor amigo, ${who}. A turma enterrou tudo embaixo da árvore do pátio e fez um juramento solene: daqui a 25 anos, todo mundo volta pra abrir.`, c: 'good' };
};

B.ev({
  id: 'ds_capsula', min: 9, max: 14, p: 0, yp: 0.15, icon: '📦', dx: 'A cápsula do tempo da escola', title: 'A cápsula do tempo',
  cond: G => free(G) && budget(G) && !(G.dst && G.dst.c) && !!G.edu && G.edu.stage === 'fund' && !(G.royal && !(G.es && G.es.pub)), // realeza no palácio não tem turma
  setup: G => {
    if (!free(G) || !budget(G) || (G.dst && G.dst.c)) return null;
    const its = B.shuffle(Object.keys(ITEMS).filter(k => !ITEMS[k].need || ITEMS[k].need(G))).slice(0, 4);
    const pool = Object.keys(WANT), ws = [];
    while (ws.length < 4 && pool.length) { const k = B.pickW(pool, x => wantW(G, x)); ws.push(k); pool.splice(pool.indexOf(k), 1); }
    const g = B.chance(0.5) ? 'm' : 'f';
    spend(G);
    return { its, ws, pf: B.pick(NOMES_PROF), nv: { g, first: B.firstName ? B.firstName(g, G.country || 'BR') : (g === 'f' ? 'Bia' : 'Léo') } };
  },
  text: (G, c) => `${B.cap(c.pf)} chegou com uma lata enorme e anunciou: a turma vai enterrar uma cápsula do tempo no pátio ${daEscola(G.edu && G.edu.school)}, pra abrir só daqui a 25 anos. Cada aluno pode colocar uma coisa lá dentro. O que vai ser a sua?`,
  // as escolhas são montadas a partir dos objetos sorteados (até 4)
  choices: [0, 1, 2, 3].map(i => ({
    t: (G, c) => (c.its && c.its[i] && ITEMS[c.its[i]]) ? itemTxt(G, c.its[i]) : '',
    cond: (G, c) => !!(c.its && c.its[i] && ITEMS[c.its[i]]),
    fx: (G, c) => { const cap = capStart(G, c, c.its[i]); return { next: stepWant(G, c, cap) }; }
  }))
});

// a abertura: o que você queria × quem você virou
// "Wellington", seu irmão · "Rex", seu cachorro · "Yasmin"
const friendLabel = (cap, p) => { const n = (p && p.first) || cap.fn; return cap.fk === 'pet' && p ? `"${n}", ${petSeu(p)}` : cap.fk === 'irmao' && p ? `"${n}", ${seu(p)} ${relLow(p)}` : `"${n}"`; };
const friendNow = (G, cap) => {
  if (!cap.fk || cap.fk === 'eu') return cap.fk === 'eu' ? `No espaço do melhor amigo, você tinha escrito "eu mesm${oo(G)}". Continua valendo, e com mais motivo ainda.` : '';
  const p = cap.f ? (G.npcs || []).find(x => x.id === cap.f) : null, n = (p && p.first) || cap.fn;
  const lead = `No espaço do melhor amigo: ${friendLabel(cap, p)}.`;
  const junto = !G.prison && !B.away() && !abroad(G);
  if (cap.fk === 'pet' && cap.x && cap.x === cap.f) return `No espaço do melhor amigo, de novo: ${friendLabel(cap, p)}. Não tinha como ser outr${pg(p || { g: cap.fg }, 'o', 'a')}.`;
  if (cap.fk === 'pet') return p && p.alive ? `${lead} Continua firme e forte, e continua sendo o melhor amigo que você já teve.` : `${lead} Faz tempo que se foi, mas continua sendo o melhor amigo que você já teve.`;
  if (!p) return `${lead} ${pg({ g: cap.fg }, 'Ele', 'Ela')} sumiu do mapa: ninguém da turma sabe que fim levou.`;
  if (!p.alive) return `${lead} ${pg(p, 'Ele', 'Ela')} já partiu. Ver esse nome escrito com a sua letra de criança doeu de um jeito bom.`;
  if (cap.fk === 'irmao') return (p.bond || 0) >= 50 ? `${lead} Continuam grudados, brigando pelo controle remoto da vida.` : `${lead} Hoje vocês só se falam no Natal. Mas, no Natal, se falam.`;
  if (p.rel === 'conjuge') return `${lead} Hoje, ${n} é ${seu(p)} ${relLow(p)}. A criança que escreveu aquilo não fazia a menor ideia.`;
  if (p.rel === 'namorado' || p.rel === 'noivo') return `${lead} Hoje, ${n} é ${seu(p)} ${relLow(p)}. A turma inteira gritou "EU SABIA!".`;
  if (p.rel === 'ex' || p.rel === 'excon') return `${lead} Hoje, ${n} é ${pg(p, 'seu ex', 'sua ex')}. Climão no pátio da escola.`;
  if (p.rel === 'inimigo') return `${lead} Hoje, ${n} é ${pg(p, 'seu inimigo declarado', 'sua inimiga declarada')}. A vida dá voltas.`;
  if ((p.rel === 'amigo' || p.rel === 'melhoramigo') && (p.bond || 0) >= 55) return `${lead} E continua sendo! ${junto ? 'Vocês abriram a cápsula juntos e choraram de rir.' : 'Vocês riram disso por mensagem até de madrugada.'}`;
  return `${lead} Vocês se afastaram com o tempo. A última conversa foi um "parabéns" no aniversário, uns anos atrás.`;
};
const profNow = G => {
  let p = null;
  try { if (B.screens && B.screens.lastProfession) p = B.screens.lastProfession(G); } catch (e) { p = null; }
  if (!p || p === '—') { try { p = B.jobTitle(); } catch (e) { p = null; } }
  return p && p !== '—' ? lcw(String(p)) : null;
};
const wantNow = (G, cap) => {
  if (!cap.w) return { t: '', d: 0 };
  if (cap.w === 'feliz') return G.me.hap >= 60 && !G.prison ? { t: 'Na ficha, você tinha escrito: "quero ser feliz". Olhando em volta, deu pra dizer que sim. Missão cumprida, pelo menos hoje.', d: 4 } : { t: 'Na ficha, você tinha escrito: "quero ser feliz". Ainda trabalhando nisso. A criança que escreveu aquilo acredita em você.', d: 1 };
  const w = WANT[cap.w]; if (!w) return { t: '', d: 0 };
  const n = lcw(w.n(G)); let r = 0; try { r = w.chk(G); } catch (e) { r = 0; }
  if (r === 2) return { t: `Na ficha, você tinha escrito: "quero ser ${n}". E virou! A criança de ${cap.a} anos que escreveu aquilo estaria pulando de alegria.`, d: 6 };
  if (r === 1 && w.part) return { t: `Na ficha, você tinha escrito: "quero ser ${n}". ${w.part(G)}`, d: 2 };
  const p = profNow(G);
  return { t: `Na ficha, você tinha escrito: "quero ser ${n}". ${p ? `Você virou ${p}. ` : ''}${w.nope(G)}`, d: 0 };
};
const capText = (G, cap) => {
  const yrs = G.me.age - cap.a, esc0 = daEscola(cap.s);
  let intro = `📦 ${yrs} anos depois, chegou no grupo da turma: "GENTE! A CÁPSULA!". Num sábado de sol, meio mundo se reuniu no pátio ${esc0}, com uma pá emprestada do zelador.`;
  if (G.prison) intro = `📦 ${yrs} anos depois, a turma abriu a cápsula do tempo no pátio ${esc0}. Como você estava pres${oo(G)}, mandaram as fotos por carta, com um bilhete: "Guardamos a sua parte."`;
  else if (B.away()) intro = `📦 ${yrs} anos depois, a turma abriu a cápsula do tempo no pátio ${esc0} e mandou o vídeo pra sua nave. Chegou com vinte minutos de atraso, mas chegou.`;
  else if (abroad(G)) intro = `📦 ${yrs} anos depois, a turma abriu a cápsula do tempo no pátio ${esc0}. Você estava morando fora e acompanhou tudo por chamada de vídeo, de pijama e com o café na mão.`;
  // o juramento era de 25 anos: se abriu depois, a turma assume o atraso
  if (yrs > 25) intro += ' O combinado era abrir em 25 anos, mas turma de escola nunca chega no horário.';
  let obj = ''; try { obj = ITEMS[cap.i] ? ITEMS[cap.i].op(G, cap) : ''; } catch (e) { obj = ''; }
  const w = wantNow(G, cap);
  return { t: [intro, obj, w.t, friendNow(G, cap)].filter(Boolean).join(' '), d: w.d };
};
DS.capText = (G = B.G) => G.dst && G.dst.c ? capText(G, G.dst.c).t : '';

const LOVE = ['conjuge', 'namorado', 'noivo'];
const openChoices = (G, cap) => {
  const p = cap.f && cap.fk !== 'pet' ? (G.npcs || []).find(x => x.id === cap.f && x.alive) : null;
  const ch = [];
  if (p && ['amigo', 'melhoramigo', 'irmao', 'conhecido', 'colega'].concat(LOVE).includes(p.rel)) {
    ch.push({ t: LOVE.includes(p.rel) ? `Mostrar o papelzinho pra ${p.first}` : `Mandar a foto do papelzinho pra ${p.first}`, fx: () => {
      if (!p.alive) return { t: 'A situação mudou e essa opção não fazia mais sentido.', nolog: 1 };
      const far = (p.bond || 0) < 55; B.bond(p, far ? B.rand(10, 15) : B.rand(4, 7)); B.stat('hap', far ? 5 : 3);
      if (LOVE.includes(p.rel)) return { t: `${p.first} leu, riu, chorou e emoldurou o papelzinho. Agora ele fica na sala, ${p.rel === 'conjuge' ? 'do lado da foto do casamento' : 'bem no meio da estante'}.`, c: 'good' };
      return { t: far ? `${p.first} respondeu em dois minutos: "NÃO ACREDITO QUE VOCÊ ESCREVEU O MEU NOME!". Marcaram um café, e dessa vez foram mesmo.` : `${p.first} mandou de volta um áudio de seis minutos, metade rindo, metade chorando.`, c: 'good' };
    } });
  }
  if (abroad(G)) ch.push({ t: 'Pedir pra turma guardar a sua parte', fx: () => { B.stat('hap', 2); return `A turma guardou ${itemNp(G, cap)} numa caixa de sapato com o seu nome, esperando a sua próxima visita.`; } });
  else ch.push({ t: 'Levar a lembrança pra casa', fx: () => { B.stat('hap', 2); return `Você levou ${itemNp(G, cap)} pra casa e guardou na gaveta das coisas importantes. Do lado dos boletos.`; } });
  ch.push({ t: 'Postar a foto da turma no Bobogram', fx: () => { B.followers(B.rand(5, 40)); B.stat('hap', 2); return `A foto da turma, ${G.me.age >= 55 ? 'toda grisalha e sorridente' : G.me.age >= 43 ? 'metade grisalha, metade careca e toda sorridente' : 'de barriga encolhida e sorriso de fora a fora'}, em volta de uma lata enferrujada, bombou no grupo da escola. Alguém comentou: "quem é a pessoa da ponta?". Era você.`; } });
  return ch.slice(0, 3);
};
const openCap = G => {
  const s = G.dst, cap = s && s.c;
  if (!cap || cap.d || G.me.age < (cap.o || 99)) return;
  // preso ou no espaço: espera um pouco (até os 45); depois disso, a turma abre sem você
  if ((G.prison || B.away()) && G.me.age < 45) { cap.o = G.me.age + 1; return; }
  const r = capText(G, cap);
  // preso ou no espaço (já com 45), ou sem orçamento de popups: só a nota no diário
  const can = budget(G) && !G.prison && !B.away();
  let shown = false;
  if (can) {
    shown = B.softPop({ icon: '📦', title: 'A cápsula do tempo', text: r.t, choices: openChoices(G, cap), valid: () => B.G === G && !G.dead && !G.prison });
    if (!shown && (cap.t || 0) < 3) { cap.t = (cap.t || 0) + 1; cap.o = G.me.age + 1; return; } // o ano já está cheio de popups: a turma remarca
  }
  cap.d = G.me.age; delete cap.t;
  if (r.d) B.stat('hap', r.d);
  B.memory(`Abriu a cápsula do tempo da escola, ${G.me.age - cap.a} anos depois`, '📦');
  if (shown) spend(G); else B.log(r.t);
};

// ======================================================================
// 3) O APELIDO
// ======================================================================
// m/f: apelido · d: [diminutivo m, f] (para quem herdar) · why(G): como pegou · ok(G): faz sentido · w: peso
const NICK = [
  { k: 'foguete', m: 'Foguete', f: 'Foguete', d: ['Foguetinho', 'Foguetinha'], w: 3, ok: G => B.trait('atleta'), why: () => 'Na gincana da escola, você correu tanto na prova do saco que chegou antes do apito.' },
  { k: 'professor', m: 'Professor', f: 'Professora', d: ['Professorzinho', 'Professorinha'], w: 3, ok: G => B.trait('genio') || G.me.int >= 78, why: G => `Você corrigiu a professora de matemática na frente da turma. E estava cert${oo(G)}.` },
  { k: 'cdf', m: 'CDF', f: 'CDF', d: ['CDFzinho', 'CDFzinha'], w: 3, ok: G => B.trait('esforcado'), why: () => 'Você pediu dever de casa extra. Em voz alta. Na última aula de sexta-feira.' },
  { k: 'preguica', m: 'Preguiça', f: 'Preguiça', d: ['Preguicinha', 'Preguicinha'], w: 3, ok: G => B.trait('preguicoso'), why: () => 'Você dormiu na excursão: no ônibus, no museu e na fila do lanche. Tem foto das três.' },
  { k: 'prefeito', m: 'Prefeito', f: 'Prefeita', d: ['Prefeitinho', 'Prefeitinha'], w: 3, ok: G => B.trait('carismatico'), why: () => 'Você conhecia todo mundo da escola pelo nome, inclusive o pipoqueiro da porta e o gato da secretaria.' },
  { k: 'furacao', m: 'Furacão', f: 'Furacão', d: ['Furacãozinho', 'Furacãozinha'], w: 3, ok: G => B.trait('encrenqueiro'), why: () => 'Você foi parar na diretoria tantas vezes que a diretora já deixava uma cadeira com o seu nome.' },
  { k: 'caramujo', m: 'Caramujo', f: 'Caramujo', d: ['Caramujinho', 'Caramujinha'], w: 3, ok: G => B.trait('timido'), why: () => 'Na apresentação de trabalho, você falou tão baixinho que a professora pediu pra repetir. Três vezes.' },
  { k: 'cupido', m: 'Cupido', f: 'Cupido', d: ['Cupidinho', 'Cupidinha'], w: 3, ok: G => B.trait('romantico') && G.me.age >= 11, why: G => (G.country && G.country !== 'BR' ? 'No Dia dos Namorados, você escreveu bilhete pra metade da sala. A outra metade ficou com ciúme.' : 'Na festa junina, você mandou correio elegante pra metade da sala. A outra metade ficou com ciúme.') },
  { k: 'pincel', m: 'Pincel', f: 'Pincel', d: ['Pincelzinho', 'Pincelzinha'], w: 3, ok: G => B.trait('artista') || sk(G, 'desenho') >= 25, why: () => 'Você desenhou a turma inteira no fundo do caderno, e ficou tão bom que a professora pendurou no mural.' },
  { k: 'trevo', m: 'Trevo', f: 'Trevo', d: ['Trevinho', 'Trevinha'], w: 3, ok: G => B.trait('sortudo'), why: () => 'Você ganhou a rifa da escola, o bingo da festa e o amigo secreto mais disputado. Tudo no mesmo mês.' },
  { k: 'pefrio', m: 'Pé-Frio', f: 'Pé-Frio', d: ['Pé-Friozinho', 'Pé-Friozinha'], w: 3, ok: G => B.trait('azarado'), why: () => 'Você torceu pelo time da sala no interclasse e ele perdeu de sete a zero. Depois, choveu na excursão.' },
  { k: 'malandro', m: 'Malandrinho', f: 'Malandrinha', d: ['Malandrinho', 'Malandrinha'], w: 3, ok: G => B.trait('malandro'), why: () => 'Você vendeu pro colega a "cola" da prova de matemática. Era a tabuada.' },
  { k: 'maodevaca', m: 'Mão de Vaca', f: 'Mão de Vaca', d: ['Mãozinha de Vaca', 'Mãozinha de Vaca'], w: 3, ok: G => B.trait('economico'), why: () => 'Você cobrou juros do colega que pediu um lápis emprestado.' },
  { k: 'patrao', m: 'Patrão', f: 'Patroa', d: ['Patrãozinho', 'Patroinha'], w: 3, ok: G => B.trait('gastador'), why: () => 'Você pagou o lanche da sala inteira com o dinheiro do mês. Era dia 3.' },
  { k: 'anjinho', m: 'Anjinho', f: 'Anjinha', d: ['Anjinho', 'Anjinha'], w: 3, ok: G => B.trait('bondoso'), why: () => 'Você dividiu o lanche com o colega que esqueceu o dele. Todos os dias do ano.' },
  { k: 'explorador', m: 'Explorador', f: 'Exploradora', d: ['Exploradorzinho', 'Exploradorinha'], w: 3, ok: G => B.trait('aventureiro'), why: () => 'Na excursão ao parque, você sumiu por duas horas e voltou com um mapa desenhado do lugar.' },
  { k: 'solzinho', m: 'Solzinho', f: 'Solzinho', d: ['Solzinho', 'Solzinho'], w: 3, ok: G => B.trait('otimista'), why: () => 'Até no dia da prova surpresa você chegou sorrindo e dando bom-dia pro porteiro.' },
  { k: 'pipoca', m: 'Pipoca', f: 'Pipoca', d: ['Pipoquinha', 'Pipoquinha'], w: 3, ok: G => B.trait('ansioso'), why: G => `Você não parava quiet${oo(G)} na cadeira nem por um minuto. A professora jurou que você pulava igual pipoca na panela.` },
  { k: 'vitamina', m: 'Vitamina', f: 'Vitamina', d: ['Vitamininha', 'Vitamininha'], w: 3, ok: G => B.trait('saudavel'), why: () => 'Você trocou o salgadinho da cantina por uma maçã. Por vontade própria. A escola inteira ficou em choque.' },
  { k: 'capa', m: 'Capa de Revista', f: 'Capa de Revista', d: ['Capinha', 'Capinha'], w: 3, ok: G => B.trait('fotogenico'), why: () => 'Na foto oficial da turma, você foi a única pessoa de olho aberto e sorriso perfeito.' },
  // aparência (G.me.av)
  { k: 'ferrugem', m: 'Ferrugem', f: 'Ferrugem', d: ['Ferruginho', 'Ferruginha'], w: 4, ok: G => !!(G.me.av && G.me.av.hair === 6), why: () => 'O sol bateu no seu cabelo ruivo na foto da turma e parecia que a sua cabeça estava pegando fogo.' },
  { k: 'alemao', m: 'Alemão', f: 'Alemã', d: ['Alemãozinho', 'Alemãzinha'], w: 3, ok: G => !!(G.me.av && G.me.av.hair === 5), why: () => 'Com esse cabelo loirinho, foi questão de tempo: no primeiro dia de aula, a turma já tinha resolvido.' },
  { k: 'quatroolhos', m: 'Quatro-Olhos', f: 'Quatro-Olhos', d: ['Quatro-Olhinhos', 'Quatro-Olhinhos'], w: 3, ok: G => !!(G.me.av && G.me.av.glasses), why: () => 'Você chegou de óculos novos numa segunda-feira, e o menino do fundão foi mais rápido que a professora.' },
  { k: 'sardinha', m: 'Sardinha', f: 'Sardinha', d: ['Sardinha', 'Sardinha'], w: 3, ok: G => !!(G.me.av && G.me.av.freckles), why: () => 'Alguém contou as suas sardas na aula de matemática. Deu 47, e a professora aproveitou pra passar uma conta.' },
  // talentos
  { k: 'craque', m: 'Craque', f: 'Craque', d: ['Craquinho', 'Craquinha'], w: 3, ok: G => sk(G, 'futebol') >= 25, why: () => 'Você fez um gol de bicicleta no recreio. Ninguém filmou, mas a escola inteira jura que viu.' },
  { k: 'rouxinol', m: 'Rouxinol', f: 'Rouxinol', d: ['Rouxinolzinho', 'Rouxinolzinha'], w: 3, ok: G => sk(G, 'canto') >= 25, why: () => 'Você cantou o hino na formatura da turma de cima e fez a diretora chorar (de emoção, garantem).' },
  { k: 'mestre', m: 'Mestre', f: 'Mestra', d: ['Mestrinho', 'Mestrinha'], w: 3, ok: G => sk(G, 'xadrez') >= 25, why: () => 'Você ganhou do professor de educação física no xadrez em seis jogadas. Ele pediu revanche e perdeu em cinco.' },
  { k: 'chef', m: 'Chef', f: 'Chef', d: ['Chefinho', 'Chefinha'], w: 3, ok: G => sk(G, 'culinaria') >= 20, why: () => 'Você levou bolo de cenoura pra festa da sala e ele acabou em dois minutos. Ninguém nem viu a calda.' },
  { k: 'hacker', m: 'Hacker', f: 'Hacker', d: ['Hackerzinho', 'Hackerzinha'], w: 3, ok: G => sk(G, 'programacao') >= 20, why: () => 'Você consertou o computador da secretaria desligando e ligando de novo. Virou lenda.' },
  { k: 'pedevalsa', m: 'Pé de Valsa', f: 'Pé de Valsa', d: ['Pezinho de Valsa', 'Pezinho de Valsa'], w: 3, ok: G => sk(G, 'danca') >= 25, why: G => 'Na quadrilha da festa junina, você dançou tanto que puxou a fila inteira sozinh' + oo(G) + '.' },
  // acontecimentos (qualquer um)
  { k: 'bolacha', m: 'Bolacha', f: 'Bolacha', d: ['Bolachinha', 'Bolachinha'], w: 1, ok: () => true, why: () => 'Na aula de português, você defendeu por quarenta minutos que o certo é "bolacha", e não "biscoito". A turma votou contra. O apelido ficou.' },
  { k: 'pacoca', m: 'Paçoca', f: 'Paçoca', d: ['Paçoquinha', 'Paçoquinha'], w: 1, ok: () => true, why: () => 'Você começou a vender paçoca no recreio pra juntar dinheiro e acabou comendo o estoque.' },
  { k: 'pinguim', m: 'Pinguim', f: 'Pinguim', d: ['Pinguinzinho', 'Pinguinzinha'], w: 1, ok: () => true, why: () => 'Você escorregou no corredor molhado e deslizou de barriga até a porta da diretoria.' },
  { k: 'atchim', m: 'Atchim', f: 'Atchim', d: ['Atchinzinho', 'Atchinzinha'], w: 1, ok: () => true, why: () => 'Você espirrou no microfone bem no meio do minuto de silêncio da escola.' },
  { k: 'chiclete', m: 'Chiclete', f: 'Chiclete', d: ['Chicletinho', 'Chicletinha'], w: 1, ok: () => true, why: () => 'Você grudou chiclete no cabelo bem no dia da foto oficial da turma. No seu próprio cabelo.' },
  { k: 'formiga', m: 'Formiga', f: 'Formiga', d: ['Formiguinha', 'Formiguinha'], w: 1, ok: () => true, why: G => `Você foi peg${oo(G)} comendo o açúcar do cafezinho da sala dos professores. De colher.` }
];
const NK = {}; NICK.forEach(n => { NK[n.k] = n; });
DS.NICK = NK;
const nickFor = (G, n) => G.me.g === 'f' ? n.f : n.m;

B.ev({
  id: 'ds_apelido', min: 8, max: 15, p: 0, yp: 0.06, icon: '🏷️', title: 'O apelido',
  cond: G => free(G) && budget(G) && !(G.dst && G.dst.n) && !fl(G, 'k_apelido') && B.inSchool() && ['fund', 'medio'].includes(G.edu.stage),
  setup: G => {
    if (!free(G) || !budget(G) || (G.dst && G.dst.n) || fl(G, 'k_apelido')) return null;
    const pn = G.dst && G.dst.pn;
    let c = null;
    if (pn && pn.n && B.chance(0.7)) {
      const d = NK[pn.k], nn = d ? d.d[G.me.g === 'f' ? 1 : 0] : pn.n;
      c = { k: pn.k || 'herdado', n: nn, why: `No primeiro dia de aula, a professora leu o seu sobrenome na chamada e arregalou os olhos: "Você é ${gg(G, 'filho', 'filha')} ${pn.g === 'f' ? 'da' : 'do'} ${pn.n}?!". Era. A notícia correu a escola mais rápido que o sinal do recreio.` };
    } else {
      const ok = NICK.filter(n => { try { return n.ok(G); } catch (e) { return false; } });
      const d = B.pickW(ok, n => n.w || 1);
      if (!d) return null;
      c = { k: d.k, n: nickFor(G, d), why: d.why(G) };
    }
    spend(G);
    return c;
  },
  text: (G, c) => `${c.why} Pronto: no dia seguinte, o seu nome virou "${c.n}" até na lista de chamada, a lápis.`,
  choices: [
    { t: 'Abraçar o apelido', fx: (G, c) => { st(G).n = { n: c.n, k: c.k, a: G.me.age, ok: 1, m: 0 }; B.stat('hap', 3); if (G.edu) G.edu.pop = B.clamp((G.edu.pop ?? 50) + 3); return { t: `Você assumiu o "${c.n}" com orgulho: escreveu na mochila, no caderno e na carteira (essa última rendeu bilhete pra casa).`, c: 'good' }; } },
    { t: 'Odiar com todas as forças', fx: (G, c) => { st(G).n = { n: c.n, k: c.k, a: G.me.age, ok: 0, m: 0 }; B.stat('hap', -3); return { t: `Você fez cara feia, reclamou na coordenação e pediu pra pararem. Foi o pior erro possível: agora o "${c.n}" pegou de vez.`, c: 'bad' }; } },
    { t: 'Tentar emplacar um apelido melhor', fx: (G, c) => { st(G).n = { n: c.n, k: c.k, a: G.me.age, ok: 0, m: 0 }; B.stat('hap', -1); return `Você tentou convencer a turma a te chamar de "${B.pick(['Lobo', 'Trovão', 'Fera', 'Relâmpago', 'Tigre'])}". A turma riu por dez minutos seguidos. Continuou "${c.n}".`; } }
  ]
});

// o evento antigo de apelido (k_apelido) e este não convivem: quem já tem um não ganha outro
(() => { const e = B.EVENTS.find(x => x.id === 'k_apelido'); if (e && !e._ds) { const c0 = e.cond; e.cond = G => !(G.dst && G.dst.n) && (!c0 || c0(G)); e._ds = true; } })();

// o apelido volta de vez em quando (abraçado: até 3 vezes na vida; odiado: 1)
const NICK_LINES = [
  { ok: G => !G.prison, t: (G, n) => B.freshPick('dst_ap', [`No churrasco de domingo, alguém ainda te chamou de "${n.n}". Você nem lembra mais quem começou.`, `Uma criança da família perguntou quem era "${n.n}". Cinco adultos apontaram para você ao mesmo tempo.`, `Chegou um convite de aniversário endereçado a "${n.n}". Chegou certo.`]) },
  { ok: (G, n) => !G.prison && G.me.age - n.a >= 15 && G.me.age <= 70, t: (G, n) => B.freshPick('de_reenc', [`No reencontro da turma da escola, ${G.me.age - n.a} anos depois, o seu nome tinha se perdido, mas todo mundo lembrava de "${n.n}".`, `Reencontro da turma da escola, ${G.me.age - n.a} anos depois. No seu crachá, já impresso, estava escrito “${n.n}”.`, `Alguém gritou “${n.n}!” do outro lado do shopping, ${G.me.age - n.a} anos depois da escola. Você virou na hora.`, `No grupo da turma da escola, ${G.me.age - n.a} anos depois, o seu número ainda está salvo como “${n.n}” em nove celulares.`]) },
  { ok: (G, n) => !G.prison && B.temFirma(G), t: (G, n) => n.ok ? `Um ex-colega de escola virou cliente da sua empresa e te chamou de "${n.n}" no meio da reunião. Agora ${B.mesa(G) ? 'o escritório inteiro' : 'a equipe inteira'} só te chama assim.` : `Um ex-colega de escola virou cliente da sua empresa e te chamou de "${n.n}" no meio da reunião. Você fingiu que não era com você.` },
  { ok: G => !G.prison && (G.npcs || []).some(p => p.alive && p.rel === 'filho' && p.age >= 7), t: (G, n) => { const k = (G.npcs || []).filter(p => p.alive && p.rel === 'filho' && p.age >= 7).sort((a, b) => a.age - b.age)[0]; return `${pg(k, 'Seu filho', 'Sua filha')} ${k.first} descobriu que te chamavam de "${n.n}" na escola. Pronto: acabou a sua moral dentro de casa.`; } },
  { ok: G => !G.prison, t: (G, n) => `Na loja de material de construção, o balconista te reconheceu: "Ô, ${n.n}! Lembra de mim? Da escola!". Você não lembrava. Ele lembrava de tudo.` },
  { ok: G => !!G.prison, t: (G, n) => `${G.me.g === 'f' ? 'Uma colega' : 'Um colega'} de cela estudou na sua escola e espalhou como te chamavam por lá. Agora o pavilhão inteiro te chama de "${n.n}".` },
  { ok: G => !G.prison && G.me.age >= 60, t: (G, n) => `Aos ${G.me.age} anos, um amigo de infância ligou só pra perguntar: "E aí, ${n.n}, ainda tá viv${oo(G)}?". Tá.` },
  { ok: (G, n) => !G.prison && n.ok === 1 && (G.npcs || []).some(p => p.alive && p.rel === 'mae' && !p.away), t: (G, n) => `Você assinou o cartão de aniversário da sua mãe como "${n.n}". Ela riu e guardou junto dos seus desenhos de criança.` },
  { ok: (G, n) => !G.prison && n.ok === 0 && (G.npcs || []).some(p => p.alive && (p.rel === 'primo' || p.rel === 'tio') && !p.away), t: (G, n) => { const p = (G.npcs || []).find(x => x.alive && (x.rel === 'primo' || x.rel === 'tio') && !x.away); return `${pg(p, 'Seu', 'Sua')} ${relLow(p)} ${p.first} te chamou de "${n.n}" no Natal, na frente de todo mundo. Você fingiu que não ouviu. Todo mundo ouviu.`; } }
];
const nickMention = G => {
  const n = G.dst && G.dst.n; if (!n || !n.n) return;
  const max = n.ok === 1 ? 3 : n.ok === 2 ? 2 : 1, a = G.me.age;
  if ((n.m || 0) >= max || a < 18 || B.away() || a - (n.l || n.a || 0) < 8) return;
  if (!B.chance(n.ok === 1 ? 0.07 : 0.04)) return;
  const ok = NICK_LINES.filter(l => { try { return l.ok(G, n); } catch (e) { return false; } });
  if (!ok.length) return;
  let t = ''; try { t = B.pick(ok).t(G, n); } catch (e) { t = ''; }
  if (!t) return;
  n.m = (n.m || 0) + 1; n.l = a;
  B.log(`🏷️ ${t}`);
};

// velório: "conhecido(a) como ..." (entra nas notas do pacote do velório)
const nickFuneral = G => {
  const n = G && G.dst && G.dst.n; if (!n || !n.n) return '';
  const o = oo(G);
  if (G.me.age < 18) return `🏷️ A turma da escola levou um cartaz enorme, todo colorido: "SAUDADE, ${n.n.toUpperCase()}". Pra eles, você sempre vai ser ${n.n}.`;
  const vz = (G.me.age + n.n.length) % 3;
  if (n.ok === 0 && vz === 1) return `🏷️ A turma da escola mandou uma coroa de flores para "${n.n}". A família corrigiu a faixa a caneta. A turma corrigiu de volta.`;
  if (n.ok === 0 && vz === 2) return `🏷️ Você odiava "${n.n}". Três colegas da escola prometeram não usar no velório. Um aguentou até o café.`;
  if (n.ok !== 0 && vz === 1) return `🏷️ No livro de presença, onze pessoas escreveram "para ${n.n}". A família levou um tempo para entender que era você.`;
  if (n.ok !== 0 && vz === 2) return `🏷️ Alguém gritou "${n.n}!" no estacionamento, por costume. Cinco pessoas olharam para a porta.`;
  if (n.ok === 0) return `🏷️ Você odiava ser chamad${o} de "${n.n}", mas a faixa da coroa de flores da turma da escola dizia exatamente isso: "Saudade eterna, ${n.n}". Ficou assim, em letra dourada.`;
  return `🏷️ Conhecid${o} por todos como "${n.n}": a turma da escola mandou uma coroa de flores com a faixa "Valeu, ${n.n}!". Metade do velório só te conhecia por esse nome.`;
};
DS.nickFuneral = nickFuneral;
(B.tarde || (f => f()))(() => { // funeral.js pode chegar depois (as ondas do index.html)
  const FN = B.sys.funeral;
  if (!FN || typeof FN.build !== 'function' || FN.build._ds) return;
  const b0 = FN.build;
  FN.build = function (G) {
    const d = b0.apply(this, arguments);
    try { const t = nickFuneral(G || B.G); if (t && d && Array.isArray(d.notes)) d.notes.unshift(t); } catch (e) { console.error('destino velório', e); }
    return d;
  };
  FN.build._ds = true; DS.noVelorio = true; // outros pacotes embrulham o build depois e a marca _ds se perdia
});

// ======================================================================
// ciclo do ano e legado
// ======================================================================
// Os três eventos têm p: 0 no sorteio comum (lá, centenas de eventos disputam 2 vagas por ano e eles quase nunca
// apareciam). Aqui cada um tem a sua chance anual própria (yp), no máximo um do pacote por ano, e só se a fila do
// ano ainda tiver espaço. Continuam sendo eventos normais: fila salva, valid() e escolhas revalidadas no clique.
const MINE = ['ds_capsula', 'ds_apelido', 'ds_vidente'];
let EVS = null;
// O pacote roda ANTES do sorteio comum (89) e, quando um dos três dispara, ele ocupa as vagas de popup do sorteio
// naquele ano (G.yr.dsCap = quantos popups comuns ainda cabem): a cápsula com a ficha já são três telas (cabe 0);
// a vidente e o apelido são uma tela só (cabe mais 1). Antes, a cápsula vinha por cima de outros dois popups
// (aos 10 anos, ainda com a retrospectiva da infância). Ano de retrospectiva (10, 20, 30...) fica de fora.
// Capítulos de história (chain) e eventos forçados passam sempre.
const fe0 = B.fireEvent;
if (typeof fe0 === 'function' && !fe0._ds) {
  B.fireEvent = function (e, force) {
    const G = B.G, y = G && G.yr;
    if (force || !e || !e.choices || e.chain || !y || y.dsCap == null || MINE.includes(e.id)) return fe0.apply(this, arguments);
    if (y.dsCap <= 0) return false;
    const r = fe0.apply(this, arguments);
    if (r) y.dsCap--;
    return r;
  };
  B.fireEvent._ds = true;
}
B.on('year', G => {
  if (!G || !G.me || G.dead || G.prison || B.away() || !budget(G)) return;
  const W = B.sys.world;
  if ((B.anoCheio && B.anoCheio(G)) || (W && W.retroYear && W.retroYear(G))) return;
  if (!EVS) EVS = MINE.map(id => B.EVENTS.find(e => e.id === id)).filter(Boolean);
  const room = B.meta && B.meta.settings && B.meta.settings.fast ? 2 : 3, a = G.me.age;
  for (const e of B.shuffle(EVS)) {
    if ((G._queue || []).length >= room) break;
    if (a < e.min || a > e.max || (G.evDone && G.evDone[e.id] != null)) continue;
    let ok = false; try { ok = !e.cond || !!e.cond(G); } catch (er) { ok = false; }
    if (!ok || !B.chance(e.yp || 0.05)) continue;
    if (B.fireEvent(e) && G.yr) {
      G.yr.dsCap = e.id === 'ds_capsula' ? 0 : 1;
      // as duas telas da ficha contam no total do ano (B.anoCheio): metas, ZapZap urgente e afins esperam o ano que vem
      if (e.id === 'ds_capsula') G.yr.npop = (G.yr.npop || 0) + 2;
    }
    break;
  }
}, 89);

B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  // o apelido do evento antigo também volta nas conversas (sem popup novo)
  if (fl(G, 'k_apelido') && !(G.dst && G.dst.n) && typeof G.flags.k_apelido === 'string') st(G).n = { n: G.flags.k_apelido, k: 'k', a: G.me.age, ok: 2, m: 0 };
  if (!G.dst) return;
  try { trackV(G); } catch (e) { console.error('destino vidente', e); }
  try { openCap(G); } catch (e) { console.error('destino cápsula', e); }
  try { nickMention(G); } catch (e) { console.error('destino apelido', e); }
}, 93);

// legado: o filho herda duas lembranças pequenas (o placar da vidente e o apelido de quem partiu)
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !old || !old.dst || !old.me) return;
  const s = {};
  try { const r = evalV(old); if (r && r.tot && !r.young) s.pv = { f: old.me.first, g: old.me.g, y: r.v.y, s: r.hits, t: r.tot }; } catch (e) { }
  try { const n = old.dst.n; if (n && n.n && n.ok !== 0) s.pn = { n: n.n, g: old.me.g, k: NK[n.k] ? n.k : '' }; } catch (e) { }
  if (s.pv || s.pn) G.dst = Object.assign({ pp: 0 }, s);
}, 65);

// ======================================================================
// tela de morte
// ======================================================================
const FINAL = {
  3: 'Três de três! A Madame aumentou o preço da consulta e pendurou a sua foto na tenda: "cliente satisfeito".',
  2: 'Dois de três. Pra quem atende numa tenda entre a pescaria e o correio elegante, é um aproveitamento de dar inveja.',
  1: 'Uma em três. Relógio parado acerta duas vezes por dia; a Madame acertou uma vez e emoldurou.',
  0: 'Zero de três. A Madame nega tudo e diz que leu a mão da pessoa de trás da fila.'
};
const vidHtml = G => {
  const r = evalV(G); if (!r || !r.tot) return '';
  const v = r.v;
  const how = v.k === 0 ? 'e pagou a consulta' : v.k === 1 ? 'e pechinchou' : 'e ouviu tudo de graça, em forma de praga';
  const rows = r.rows.map(x => `<li><span class="ds-ic">${x.open ? '🕯️' : x.hit ? '✅' : '❌'}</span><div><b>${esc(x.lb)}</b><p>${esc(x.note)}</p></div></li>`).join('');
  let fin = r.young ? 'A vida foi curta demais pra conferir as previsões. Naquela noite, a Madame fechou a tenda mais cedo.' : (FINAL[Math.min(3, r.hits)] || '');
  if (!r.young && r.tot < 3) fin = r.hits === r.tot ? 'Acertou tudo o que previu. Pouca coisa, mas tudo.' : `Acertou ${r.hits} de ${r.tot}. Previsão de varejo dá nisso.`;
  if (!r.young && v.k === 2) fin += r.hits >= 2 ? ' E olha que você nem pagou.' : ' Pelo menos você não pagou nada.';
  return `<h3 class="ds-h">🔮 ${r.young ? "As previsões da vidente" : `A vidente acertou ${r.hits} de ${r.tot}`}</h3>
  <p class="ds-sub">Na ${ondeFoi(B.G)} de ${esc(v.y)}, quando você tinha ${esc(v.a)} anos (${how}), a ${esc(VID)} previu:</p>
  <ul class="ds-list">${rows}</ul>
  <p class="ds-fin">${esc(fin)}</p>`;
};
// cápsula que não chegou a ser aberta em vida: a turma abre em homenagem
const capHtml = G => {
  const cap = G.dst && G.dst.c; if (!cap || cap.d) return '';
  const parts = [`A cápsula da turma de ${cap.y} ainda estava enterrada no pátio ${daEscola(cap.s)}. Quando souberam da notícia, os colegas resolveram abrir antes da hora, em sua homenagem.`];
  parts.push(`Lá dentro, ${itemNp(G, cap)}${cap.w ? `, e a sua ficha, com letra de criança: "${wantQ(G, cap.w)}"` : ''}.`);
  if (cap.fk && cap.fk !== 'eu') {
    const p = cap.f ? (G.npcs || []).find(x => x.id === cap.f) : null, n = (p && p.first) || cap.fn;
    parts.push(`No espaço do melhor amigo: ${friendLabel(cap, p)}.`);
    if (p && p.rel !== 'pet' && cap.fk !== 'pet') parts.push(p.alive ? `${n} leu tudo em voz alta e não conseguiu chegar ao fim.` : `${n}, que já tinha partido, estava ali também, no papel, do seu lado.`);
  } else if (cap.fk === 'eu') parts.push(`No espaço do melhor amigo: "eu mesm${oo(G)}".`);
  return `<h4 class="ds-h2">📦 A cápsula do tempo</h4><p class="ds-p">${esc(parts.join(' '))}</p>`;
};
DS.deathHtml = (G = B.G) => {
  if (!G || !G.dst) return '';
  let h = '';
  try { h += vidHtml(G); } catch (e) { console.error('destino morte vidente', e); }
  try { h += capHtml(G); } catch (e) { console.error('destino morte cápsula', e); }
  // sem o pacote do velório, o apelido aparece aqui mesmo
  try { if (!DS.noVelorio) { const t = nickFuneral(G); if (t) h += `<p class="ds-p">${esc(t)}</p>`; } } catch (e) { }
  return h ? `<div class="ds-box">${h}</div>` : '';
};
B.DEATH.push({ id: 'destino', order: 27, html: G => { try { return DS.deathHtml(G); } catch (e) { console.error('destino', e); return ''; } } });

// ======================================================================
// ficha: "Destino" (aparece só quando algo aconteceu)
// ======================================================================
DS.view = () => {
  const G = B.G, s = G.dst || {}, items = [];
  const v = s.v;
  if (v && Array.isArray(v.p)) {
    items.push({ h: `A vidente (${v.y})`, r: VID });
    v.p.forEach((id, i) => {
      const d = PD[id]; if (!d) return;
      let now = false; try { now = !!d.now(G); } catch (e) { }
      const h = (v.h && v.h[i]) || 0;
      const st0 = d.never ? (h === -1 || now ? ['❌', 'Essa ela errou'] : ['⏳', 'Até agora, ela está certa']) : (h === 1 || now ? ['✅', 'Já aconteceu!'] : ['⏳', 'Ainda não']);
      let lb = id; try { lb = d.lb(G); } catch (e) { }
      items.push({ icon: st0[0], t: lb, s: st0[1] });
    });
  }
  const c = s.c;
  if (c) {
    items.push({ h: 'A cápsula do tempo' });
    items.push({ icon: '📦', t: c.d ? `Aberta aos ${c.d} anos` : `Enterrada em ${c.y}`, s: c.d ? `Enterrada em ${c.y}, no pátio ${daEscola(c.s)}` : `Abre lá por ${c.y + Math.max(0, (c.o || c.a + 25) - c.a)}, no pátio ${daEscola(c.s)}` });
    const bits = [`Dentro: ${itemNp(G, c)}`];
    if (c.w) bits.push(`Ficha: "${wantQ(G, c.w)}"`);
    if (c.fn) bits.push(`Melhor amigo: ${c.fk === 'eu' ? `eu mesm${oo(G)}` : c.fn}`);
    items.push({ note: esc(bits.join(' · ')) });
  }
  const n = s.n;
  if (n && n.n) {
    items.push({ h: 'Apelido' });
    items.push({ icon: '🏷️', t: `"${n.n}"`, s: n.ok === 1 ? `Desde os ${n.a} anos, com orgulho` : n.ok === 0 ? `Desde os ${n.a} anos (e você odeia)` : 'Pegou na escola e nunca mais saiu' });
  }
  if (!items.length) items.push({ empty: 'Nada escrito nas estrelas por enquanto.' });
  return { title: 'Destino', items };
};
B.addMenu('me', {
  id: 'ds_ficha', order: 22, prison: true,
  cond: G => !!(G.dst && (G.dst.v || G.dst.c || (G.dst.n && G.dst.n.n))),
  item: G => {
    const s = G.dst, bits = [];
    if (s.v) bits.push('3 previsões');
    if (s.c) bits.push(s.c.d ? 'cápsula aberta' : 'cápsula enterrada');
    if (s.n && s.n.n) bits.push(`"${s.n.n}"`);
    return { icon: '🔮', t: 'Destino', s: bits.join(' · '), go: true, fn: () => B.ui.push(DS.view) };
  }
});

// ======================================================================
// estilo (tela de morte: fundo escuro, texto claro)
// ======================================================================
B.css(`
.dx-destino{width:100%;max-width:420px;margin:4px 0 14px}
.ds-box{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px 14px 10px;text-align:left;color:#fff}
.ds-h{font:600 20px/1.15 var(--f-t);color:var(--sun);margin:0 0 4px;text-align:center}
.ds-h2{font:800 11px/1.2 var(--f-b);letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6);margin:14px 0 6px;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:4px}
.ds-sub{margin:0 0 8px;text-align:center;font-size:13.5px;line-height:1.4;font-weight:700;opacity:.8}
.ds-list{list-style:none;margin:0;padding:0}
.ds-list li{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.ds-list li:last-child{border-bottom:0}
.ds-ic{flex:none;width:26px;font-size:18px;line-height:1.3;text-align:center}
.ds-list b{font:600 15px var(--f-t);color:var(--sun)}
.ds-list p{margin:1px 0 0;font-size:13.5px;line-height:1.35;opacity:.92}
.ds-fin{margin:8px 0 2px;padding:8px 10px;border-radius:12px;background:rgba(255,200,61,.08);font-size:13.5px;line-height:1.4;font-style:italic}
.ds-p{margin:6px 0 2px;font-size:13.5px;line-height:1.45;opacity:.92}
`);

})();
