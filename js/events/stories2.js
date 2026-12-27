/* BoboLife — Histórias em capítulos, volume 2: mais 22 novelas que atravessam anos (vizinho super-herói, vó espiã, papagaio sincero, padaria com fermento vivo, geladeira apaixonada, seita da laje, gato das fotos, várzea, cartola mágica e muito mais) */
'use strict';
(function () {
const B = window.B;

// ---------- utilidades do pacote (mesmas convenções de stories.js) ----------
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const S = (k, d) => B.stat(k, d);
const one = a => (a && a.length ? B.pick(a) : null);
const sorte = () => (B.trait('sortudo') ? 0.15 : 0) - (B.trait('azarado') ? 0.15 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const esperto = (b = 0) => L(0.45 + b + ((B.me().int || 50) - 50) / 120 + (B.trait('genio') ? 0.2 : 0) + (B.trait('esforcado') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.1 : 0));
const charme = (b = 0.5) => L(b + (B.trait('carismatico') ? 0.2 : 0) + (B.trait('malandro') ? 0.05 : 0) - (B.trait('timido') ? 0.15 : 0) + ((B.me().look || 50) - 50) / 250);
const hab = (k, b = 0.4) => L(b + (B.skill(k) || 0) / 150);
const gg = (g, m, f) => (g === 'f' ? f : m); // gênero de alguém guardado só como 'm'/'f'
const gAmor = () => { const me = B.me(); if (me.orient === 'g') return me.g; if (me.orient === 'b') return B.pick(['m', 'f']); return me.g === 'f' ? 'm' : 'f'; };
const idadePar = () => (B.age() < 18 ? B.clamp(B.age() + B.rand(-1, 1), 12, 17) : Math.max(18, B.age() + B.rand(-4, 4)));
const tirarNpc = p => { const i = p ? B.G.npcs.indexOf(p) : -1; if (i >= 0) B.G.npcs.splice(i, 1); };
const perf = d => { const j = B.G.job; if (j) j.perf = B.clamp((j.perf == null ? 50 : j.perf) + d); };
const promover = () => { const j = B.G.job, d = j && !j.custom ? B.jobDef(j.id) : null; if (!d || j.lvl >= d.ladder.length - 1) return false; j.lvl++; j.yrsLvl = 0; j.raise = 0; return true; };
const O = () => B.o().toUpperCase();
// menores de idade: decisões de adulto passam pelos pais, e dinheiro grande vai pra poupança
const menor = () => B.age() < 18;
const resp = () => { const ps = B.parents().filter(p => !p.away); return ps.length > 1 ? 'seus pais' : ps.length ? B.gp(ps[0], 'seu pai', 'sua mãe') : 'quem cuida de você'; };
const poupanca = (o = 'cuidaram de tudo') => (menor() ? ` Como você ainda é menor de idade, ${B.parents().filter(p => !p.away).length > 1 ? B.seusPais() : 'seus responsáveis'} ${o} e guardaram boa parte na poupança até você fazer 18.` : '');
// mora fora da casa dos pais (casa própria, aluguel, república, ou casado)
const moraFora = () => { const G = B.G, f = G.flags; return !!(G.home || G.rent || ((f.a_morou_sozinho || f.republica) && !f.ya_voltou_pais) || B.spouse()); };
// mora em prédio? (home.js sabe, inclusive a casa dos pais): síndico, bloco e "vizinho de porta" só aí
const emPredio = G => { const h = B.sys && B.sys.home; return !!(h && h.predio && h.predio(G)); };

// ---------- motor das histórias (mesmo de stories.js, com prefixo s2_) ----------
// G.flags.s2_<k>      = número do capítulo concluído (99 = fim)
// G.flags.s2_<k>_y    = ano (G.year) em que o último capítulo aconteceu
// G.flags.s2_<k>_y0   = ano em que a história começou
// G.flags.s2_<k>_xxx  = memória da história (nomes, rotas, pontos...)
const F = (k, s = '') => 's2_' + k + s;
const avanca = (k, n) => { B.setFlag(F(k), n); B.setFlag(F(k, '_y'), B.G.year); if (n === 1) B.setFlag(F(k, '_y0'), B.G.year); };
const fim = k => { B.setFlag(F(k), 99); B.setFlag(F(k, '_y'), B.G.year); };
const get = (k, s) => B.G.flags[F(k, '_' + s)];
const put = (k, s, v = true) => B.setFlag(F(k, '_' + s), v);
const soma = (k, s, d) => { const v = (get(k, s) || 0) + d; put(k, s, v); return v; };
const npcDe = (k, s = 'npc') => { const id = get(k, s); const p = id ? B.npc(id) : null; return p && p.alive ? p : null; };
// pet da história que fugiu de casa (evento "Sumiu!") volta no capítulo seguinte
const petVolta = k => { const id = get(k, 'npc'); const p = id ? B.npc(id) : null; if (p && !p.alive && p.cause === 'fugiu') { p.alive = true; p.cause = null; } return p && p.alive ? p : null; };
// registra um capítulo: id s2_<k>_<n>, once, e a condição de encadeamento
// capítulos seguintes respeitam a faixa etária da história (máximo do capítulo 1 + 4 anos) e têm prioridade no sorteio (chain);
// história parada há mais de PARADA anos é encerrada (nada de clube infantil aos 34 anos) com uma linha no diário: o fim dela, contado de longe (SOLTA)
// o que foi feito das histórias que pararam no meio: SOLTA[k](n = último capítulo vivido) devolve a linha, ou nada. RUA: só faz sentido para quem ainda mora no país
const RUA = new Set(['clube', 'ovo', 'varzea', 'heroi', 'fermento', 'bolo', 'ufo', 'obra', 'skate', 'facul', 'primo']);
const SOLTA = {
  clube: n => (n === 1 ? `O clube ${get('clube', 'nome') || 'Patrulha do Quintal'} acabou no dia em que choveu na sede, que era de papelão. A senha continua valendo.` : 'Dona Morgana se mudou da casa 13 antes que alguém tocasse a campainha. Levou 39 gnomos. O quadragésimo amanheceu no seu portão, com um papelzinho na mão: “pudim”.'),
  ovo: n => { const nm = get('ovo', 'nome'); return n === 1 ? 'O ovo gigante nunca chocou. Virou enfeite de estante. Toda segunda-feira ele amanhece virado para a janela.' : npcDe('ovo') && nm ? `O abaixo-assinado dos vizinhos contra ${nm} foi arquivado. Todo mundo que ia assinar já tinha pedido uma foto.` : null; },
  gatofoto: n => (n < 3 ? 'O gato do bigode não aparece numa foto sua há anos. Você conferiu todas. Na última, do lado de fora da janela, tem só um pires vazio.' : npcDe('gatofoto') ? `${B.first(npcDe('gatofoto'))} dorme no seu sofá e não sai mais em foto nenhuma sua. Nas do vizinho, sai em todas.` : 'O gato do bigode não voltou. No jornal de domingo saiu uma foto antiga, da inauguração de uma ponte em 1954. Ele está no muro, olhando para você.'),
  vovoespia: n => { const g = get('vovoespia', 'g'), v = `${gg(g, 'vô', 'vó')} ${get('vovoespia', 'nome') || 'Dirce'}`; return !npcDe('vovoespia') ? `Todo ano, no aniversário ${gg(g, 'do', 'da')} ${v}, alguém deixa um pastel embrulhado no túmulo. O guarda do cemitério nunca viu direito quem é. Tem bigode, ele acha.` : n < 3 ? `Um senhor de bigode branco cumprimentou ${gg(g, 'o', 'a')} ${v} com a cabeça, na feira, e pagou o pastel. Ninguém explicou nada, e você não perguntou.` : `Ivan e ${v} fizeram as pazes num baile da igreja. O microfilme ninguém achou. Cada um diz que está com o outro.`; },
  varzea: n => (n === 1 ? `O campo do Matagal virou estacionamento. O ${get('varzea', 'time') || 'Real Matagal'} agora joga no videogame do filho do Seu Nonato, e você continua no banco.` : 'A Copa da Várzea acabou sem final, porque o troféu sumiu. Anos depois você o viu no balcão da padaria, cheio de palito de dente. Ninguém pediu de volta.'),
  cartola: n => (n < 3 ? 'A cartola do tio Astolfo sossegou. Hoje só devolve pé de meia, e nunca o par.' : 'Numa arrumação de armário, a cartola do tio Astolfo caiu de boca para baixo. Lá de dentro, alguém disse: “Tem gente.”'),
  papagaio: () => (npcDe('papagaio') ? `${get('papagaio', 'nome') || 'Sincero'} aprendeu diplomacia. Quando chega visita, vira de costas e diz: “PREFIRO NÃO COMENTAR.” É pior.` : null),
  heroi: n => { const g = get('heroi', 'g'), v = `${gg(g, 'Seu', 'Dona')} ${get('heroi', 'nome') || 'Clóvis'}`; return n === 1 ? `A capa sumiu do varal de ${v}. No lugar tem agora um calção azul, também com um raio dourado. Você decidiu que é para a praia.` : `${v} se aposentou dos dois empregos no mesmo dia. No varal só tem roupa de gente. Quando toca uma sirene, ${gg(g, 'ele', 'ela')} olha para o céu e termina o café.`; },
  fermento: () => (get('fermento', 'vendeu') ? 'Dona Levedura mora no fundo da sua geladeira. No aniversário dela você pôs farinha da boa. Ela borbulhou uma vez, de má vontade.' : 'A Panificadora Pão Nosso continua abrindo às seis. No dia do seu aniversário, Dona Levedura transbordou sozinha do pote, em formato de bolo.'),
  bolo: () => 'O caso do bolo do Seu Agenor prescreveu. Na festa de fim de ano, três pessoas confessaram, cada uma um pedaço diferente. Somando, dava quase dois bolos.',
  ufo: n => (n < 3 ? 'O Mestre Órion voltou a atender por Seu Gilberto. A antena de panela de pressão voltou para a cozinha do 101. Dizem que o feijão dele pega duas rádios.' : 'A chegada da Nave-Mãe foi remarcada cinco vezes. Na sexta, Mestre Órion avisou que ela já tinha vindo, numa quinta em que choveu e ninguém subiu na laje.'),
  geladeira: n => (n < 3 ? 'A GelaBobo saiu de linha e, sem atualização, parou de falar. Às vezes, de madrugada, o gelo cai sozinho, duas vezes. Você responde “boa noite”.' : 'O micro-ondas francês queimou numa queda de luz. A GelaBobo passou uma semana três graus abaixo do combinado, e o requeijão endureceu. Ninguém comentou.'),
  capsula: n => (n === 1 ? 'Fizeram uma quadra nova em cima da cápsula do tempo. No grupo da turma alguém propôs cavar. A proposta tem nove curtidas e nenhuma pá.' : 'Chegou pelo correio, sem remetente, o envelope da Professora Lurdes. Junto, um bilhete de X: “desculpa a demora”. Dentro, na letra da professora: “eu sabia que ia demorar”.'),
  boyband: n => (n < 3 ? 'A turnê dos Bobo Boys foi cancelada. A produção ofereceu o reembolso ou um pôster autografado. Você pegou o pôster.' : 'O reencontro dos Bobo Boys virou uma transmissão de onze minutos, cada um na sua casa. Kiko apareceu de boné. Duda desligou a câmera.'),
  obra: n => { const p = get('obra', 'barato') ? 'Wesley' : 'Seu Valdir'; return n === 1 ? 'A obra da cozinha parou na parede errada. O buraco ficou sendo janela. Entra um vento bom e, às quartas, o gato do vizinho.' : n === 2 ? `${p} foi ver outra obra, “coisa de uma semaninha”, e deixou com você uma chave. Não é a do cadeado em forma de coração. Você já tentou.` : `O cadeado em forma de coração enferrujou e caiu sozinho. Atrás da porta tinha outra parede. ${p} jura que essa não foi ele.`; },
  casamento: () => { const pr = `${gg(get('casamento', 'g'), 'O primo', 'A prima')} ${get('casamento', 'nome') || 'Kelly'}`, pa = `${gg(get('casamento', 'gp'), 'o', 'a')} ${get('casamento', 'par') || 'Jeferson'}`; return `${pr} e ${pa} casaram no cartório numa quarta-feira e contaram na quinta. A festa “Cinderela tropical” ficou para as bodas de prata. Você já foi avisad${B.o()} de que continua no cargo.`; },
  bilhete: n => (n < 3 ? 'O prazo do prêmio da Mega-Bobo venceu com o bilhete ainda secando no prato. Você só percebeu porque faltou prato.' : 'A Bobo Loterias respondeu, por carta, ao caso do seu bilhete: “Ilegível. Mas a história é ótima.” Mandaram um chaveiro.'),
  imaginario: () => { const g = get('imaginario', 'g'); return `${get('imaginario', 'nome') || 'Capitão Biscoito'} foi ficando ${gg(g, 'clarinho', 'clarinha')}, até que numa terça o sofá amanheceu vazio. Na geladeira tinha um desenho novo, de giz de cera: um foguete de dois lugares.`; },
  skate: n => (n === 1 ? 'O skate foi parar embaixo da sua cama. De vez em quando, à noite, ele anda uns dez centímetros. A família diz que é o piso.' : 'Os Ossos Duros se separaram por ordem médica, de três médicos diferentes. Toda sexta, às seis, alguém deixa um skate encostado no banco da pracinha.'),
  facul: n => { const c = get('facul', 'curso') || 'Filosofia'; return n === 1 ? `A turma de ${c} não abriu, por falta de gente. Você ficou com a carteirinha e usa no cinema.` : `Você trancou ${c} num semestre de joelho ruim. Na foto da formatura, a turma pôs uma cadeira com o seu nome numa folha de caderno.`; },
  coxinha: () => 'A família desistiu do segredo da coxinha e passou a encomendar por telefone, com dois dias de antecedência. Você anota o pedido e cobra adiantado.',
  primo: n => { const p = `${gg(get('primo', 'g'), 'O primo', 'A prima')} ${get('primo', 'nome') || 'Jefferson'}`; return n < 3 ? `${p} trocou o seu sofá por uma casa na esquina. Volta todo domingo, com a roupa suja e o violão.` : `${p} se mudou numa segunda-feira. A última novidade ficou com você, “só por uma semaninha”.`; }
};
const MAX1 = {}, KEYS = new Set(), PARADA = 4;
const cap = (k, n, d) => {
  const extra = d.cond;
  KEYS.add(k);
  if (n === 1) MAX1[k] = d.max ?? 120;
  const base = n === 1
    ? G => G.flags[F(k)] == null
    : G => G.flags[F(k)] === n - 1 && G.year > G.flags[F(k, '_y')];
  return B.ev(Object.assign({ min: 0, max: n === 1 ? 120 : Math.min(120, (MAX1[k] ?? 116) + 4), p: 0.6 }, d, {
    id: `s2_${k}_${n}`, once: true, chain: n > 1,
    cond: G => base(G) && (!extra || extra(G))
  }));
};
B.on('year', G => {
  if (G.dead) return;
  if (G.prison) return; // a vida lá fora espera
  for (const k of KEYS) {
    const n = G.flags[F(k)];
    if (!(typeof n === 'number' && n >= 1 && n < 99 && G.year - (G.flags[F(k, '_y')] ?? G.year) > PARADA)) continue;
    fim(k); B.setFlag(F(k), 100); // 100 = parou no meio (não conta como história concluída)
    let t = null; try { if (SOLTA[k] && !(RUA.has(k) && B.away())) t = SOLTA[k](n, G); } catch (e) { console.error('solta', k, e); }
    if (t) { B.log(t, '', { e: 1 }); break; } // uma por ano
  }
}, 88);

// ======================================================================
// 1. O CLUBE SECRETO E A "BRUXA" DA CASA 13 (7–11)
// ======================================================================
{
const K = 'clube';
const NOMES = ['Os Detetives do Sofá', 'Liga Secreta do Recreio', 'Patrulha do Quintal', 'Clube dos Biscoitos Recheados', 'Os Caçadores de Mistério'];
const nome = () => get(K, 'nome') || 'Patrulha do Quintal';
cap(K, 1, {
  min: 7, max: 11, p: 0.04,
  setup: () => ({ n: B.pick(NOMES), a: one(B.friends()) }),
  icon: '🏚️', title: 'Um clube secreto',
  text: (G, c) => `${c.a ? B.first(c.a) : 'Uma criança da rua'} te chamou pra fundar um clube secreto numa cabana de papelão no quintal. Nome: "${c.n}". Senha: "pudim". Primeira missão: descobrir a verdade sobre a Dona Morgana, a "bruxa" da casa 13, que tem 40 gnomos no jardim e nunca sai de dia.`,
  choices: [
    { t: 'Virar presidente do clube', fx: (G, c) => { avanca(K, 1); put(K, 'nome', c.n); S('hap', 4); return `Você se autoproclamou presidente, tesoureir${B.o()} e chefe de segurança. Ninguém votou, mas ninguém reclamou.`; } },
    { t: () => `Ser ${B.g('o espião oficial', 'a espiã oficial')}`, fx: (G, c) => { avanca(K, 1); put(K, 'nome', c.n); put(K, 'espiao'); return 'Você ganhou um binóculo de brinquedo e o codinome "Coruja". Você leva isso MUITO a sério.'; } },
    { t: 'Preferir o videogame', fx: () => { fim(K); return 'Você preferiu o videogame. O clube foi fundado sem você e, até hoje, a senha continua sendo "pudim".'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🔭', dx: 'A missão do clube secreto', title: 'Missão: casa 13',
  text: () => `Missão do clube "${nome()}": espiar a casa da Dona Morgana. De cima do muro, vocês viram ela conversando com os gnomos, regando uma planta carnívora e ensaiando gritos dramáticos na janela.`,
  choices: [
    { t: 'Pular o muro pra ver de perto', sub: 'arriscado', fx: () => { avanca(K, 2); if (L(0.55 + (get(K, 'espiao') ? 0.1 : 0))) { put(K, 'pista'); return ok('Você caiu sentad' + B.o() + ' num canteiro de alface, mas viu: a sala dela é cheia de fotos antigas, com vestidos de época e holofotes. Pista quente!'); } S('hea', -2); return ruim('Você rasgou a bermuda no muro e saiu correndo quando um gnomo "te olhou". O clube decidiu que foi coragem.'); } },
    { t: 'Montar um dossiê com lupa e caderno', fx: () => { avanca(K, 2); S('int', 2); if (esperto()) { put(K, 'pista'); return ok('O dossiê tem 14 páginas e uma descoberta: ela recebe cartas de fãs de outros países. QUE BRUXA RECEBE CARTA DE FÃ?'); } return 'Conclusão do dossiê: Dona Morgana é bruxa (60%), vampira (30%) ou aposentada (10%).'; } },
    { t: 'Deixar um bilhete anônimo na caixa de correio', fx: () => { avanca(K, 2); put(K, 'bilhete'); return 'Vocês escreveram "SABEMOS DO SEU SEGREDO" com letras recortadas de revista. Vocês não sabem segredo nenhum, mas ficou ótimo.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '⚔️', dx: 'O clube secreto rival', title: 'O clube rival',
  text: 'Surgiu um clube rival: "Os Destemidos do Bloco C", liderado pelo Enzo do 302. Eles juram que vão desmascarar a Dona Morgana primeiro. Já descobriram a senha "pudim".',
  choices: [
    { t: 'Propor uma aliança dos clubes', fx: () => { avanca(K, 3); if (charme(0.5)) { put(K, 'alianca'); return ok('Tratado de paz assinado com caneta de glitter. O clube agora tem 9 membros e um esconderijo maior: a garagem da tia de alguém.'); } return 'A reunião de paz virou guerra de bexiga de água. Empate técnico, todo mundo molhado.'; } },
    { t: 'Trocar a senha pra "pudim2"', fx: () => { avanca(K, 3); return 'Segurança máxima. Os rivais descobriram em dez minutos, mas pelo menos vocês tentaram.'; } },
    { t: 'Desafiar: quem bater na porta dela primeiro vence', fx: () => { avanca(K, 3); put(K, 'desafio'); return 'Aposta feita: quem perder lava as bicicletas do vencedor por um mês. Agora é questão de honra.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🎭', title: 'A verdade sobre a Dona Morgana',
  text: () => `${get(K, 'desafio') ? 'No dia do desafio, com os rivais espiando do outro lado da rua, você' : 'Você'} atravessou o jardim dos gnomos e tocou a campainha da casa 13. A porta rangeu. Dona Morgana apareceu de turbante, te olhou de cima a baixo e disse: "Finalmente! Achei que vocês nunca iam bater."`,
  choices: [
    { t: 'Perguntar se ela é bruxa', fx: () => {
      fim(K); B.skill('atuacao', 10); S('hap', 8);
      B.newNpc({ rel: 'amigo', g: 'f', first: 'Morgana', last: 'Lacerda', age: B.rand(74, 84), bond: 75 });
      B.memory('Descobriu que a "bruxa" da rua era uma estrela de novela aposentada', '🎭');
      return ok(`Ela gargalhou com risada de vilã profissional: "Fui a maior vilã de novela deste país, meu bem!" Virou madrinha do clube, contou fofocas de bastidor e ensinou todo mundo a dar o tapa cenográfico perfeito.${get(K, 'alianca') ? ' Os dois clubes viraram fã-clube dela.' : ''}`);
    } },
    { t: 'Pedir desculpas pelo bilhete anônimo', cond: () => !!get(K, 'bilhete'), fx: () => {
      fim(K); S('karma', 3); B.addItem({ kind: 'item', name: 'Foto autografada da vilã da novela', icon: '🖼️', value: P(800) });
      B.memory('Ganhou uma foto autografada da vilã de novela da casa 13', '🎭');
      return ok('Ela tirou o bilhete da gaveta, emoldurado: "A melhor carta de fã que recebi em anos!" Você saiu de lá com biscoitos amanteigados e uma foto autografada da época em que ela era a vilã mais odiada do horário nobre.');
    } },
    { t: 'Sair correndo e gritando', fx: () => { fim(K); S('hap', 2); B.memory('Fugiu da porta da Dona Morgana (que era atriz famosa)', '🏃'); return 'Você correu até em casa sem olhar pra trás. Só anos depois, vendo uma novela antiga na reprise da tarde, reconheceu a vilã: era ela. Que vergonha. E que honra.'; } }
  ]
});
}

// ======================================================================
// 2. O OVO MISTERIOSO (6–12)
// ======================================================================
{
const K = 'ovo';
const BICHOS = {
  ema: { n: 'ema', sp: 'Ema', ic: '🐦', max: 30, cresce: 'Hoje tem quase dois metros, corre feito moto e' },
  jacare: { n: 'jacaré', sp: 'Jacaré', ic: '🐊', max: 60, cresce: 'Hoje tem um metro e meio de sorriso e' },
  pavao: { n: 'pavão', sp: 'Pavão', ic: '🦚', max: 25, cresce: 'Hoje abre um leque do tamanho de uma porta e' }
};
const bi = () => BICHOS[get(K, 'bicho')] || BICHOS.ema;
const nm = () => get(K, 'nome') || 'Godofredo';
const eg = (m, f) => gg(get(K, 'g'), m, f);
const nomeia = (n, g, txt) => {
  const p = B.addPet({ species: bi().sp, name: n, g, age: 0, bond: 80, icon: bi().ic, maxAge: bi().max });
  avanca(K, 2); put(K, 'nome', n); put(K, 'g', g); put(K, 'npc', p.id); S('hap', 8); return ok(txt);
};
cap(K, 1, {
  min: 6, max: 12, p: 0.04, icon: '🥚', title: 'Um ovo gigante',
  text: 'Voltando da escola, você achou no terreno baldio um ovo do tamanho de um melão, morninho, com pintinhas verdes. Ninguém por perto. Só um urubu olhando de longe, com cara de quem sabe das coisas.',
  choices: [
    { t: 'Chocar debaixo do cobertor', fx: () => { avanca(K, 1); put(K, 'bicho', B.pick(Object.keys(BICHOS))); return 'Você improvisou uma chocadeira com a luminária da escrivaninha e o seu cobertor favorito. Conversa com o ovo toda noite antes de dormir.'; } },
    { t: 'Levar pra professora de Ciências', fx: () => { avanca(K, 1); put(K, 'bicho', B.pick(Object.keys(BICHOS))); S('int', 2); return 'A professora ajeitou os óculos: "Isso não é ovo de galinha. Nem de pata. Nem de nada que eu conheça." A turma adotou o ovo como mascote e fez um ninho no armário da sala.'; } },
    { t: 'Fazer um omelete gigante', fx: () => { fim(K); return 'Quando você bateu o ovo na panela, ele bateu de volta. Você devolveu o ovo correndo pro terreno baldio. No almoço, comeu pão.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🐣', dx: 'O ovo gigante chocou', title: 'Nasceu!',
  text: () => `CRAC! O ovo rachou e de dentro saiu um filhote de ${bi().n}, molhado e indignado. Ninguém sabe explicar como ele foi parar num terreno baldio da cidade. Ele te olhou e decidiu na hora: você é ${B.g('o pai', 'a mãe')} dele.`,
  choices: [
    { t: 'Chamar de Godofredo', fx: () => nomeia('Godofredo', 'm', 'Godofredo. Nome de lorde. Ele aprovou dormindo em cima do seu pé.') },
    { t: 'Chamar de Princesa Jujuba', fx: () => nomeia('Princesa Jujuba', 'f', 'Princesa Jujuba. Ela aprovou na hora: dormiu enroladinha no seu chinelo, com muita realeza.') },
    { t: 'Deixar a turma votar o nome', fx: () => nomeia('Bolinho de Chuva', 'm', 'A turma votou e venceu "Bolinho de Chuva", por um voto (o seu foi pra "Godofredo"). Democracia é isso.') }
  ]
});
cap(K, 3, {
  p: 0.65, setup: () => ({ p: petVolta(K) }),
  icon: '🦖', dx: 'O bicho do ovo cresceu', title: 'Grande demais',
  text: () => `${nm()} cresceu. MUITO. ${bi().cresce} come ração de cachorro, a alface do vizinho e, semana passada, o controle remoto. A vizinhança fez um abaixo-assinado.`,
  choices: [
    { t: () => (B.inSchool() ? `Levar ${nm()} pro "dia do pet" da escola` : `Levar ${nm()} pra passear na praça`), fx: () => {
      avanca(K, 3);
      if (L(0.5)) { B.fame(1); S('hap', 6); return ok(`Sucesso absoluto: ${nm()} desfilou feito celebridade, posou pra 200 fotos e ganhou um fã-clube de crianças.`); }
      return ruim(`${nm()} correu atrás ${B.inSchool() ? 'da diretora' : 'do pipoqueiro'} por dez minutos. Ninguém se machucou, mas você ganhou um apelido novo: "${B.g('o domador', 'a domadora')}".`);
    } },
    { t: 'Construir um cercado com o vizinho reclamão', fx: (G, c) => { avanca(K, 3); S('karma', 3); if (c.p) B.bond(c.p, 5); return `Você e o vizinho do abaixo-assinado construíram um cercado juntos. Ele saiu de lá fã d${eg('o', 'a')} ${nm()}, que agora tem dois tutores e o dobro de alface.`; } },
    { t: 'Ensinar truques', fx: () => { avanca(K, 3); if (L(0.5)) return ok(`Depois de 300 petiscos, ${nm()} aprendeu a sentar, dar a pata e fingir de mort${eg('o', 'a')}. Às vezes finge tão bem que você entra em pânico.`); return `Depois de 300 petiscos, ${nm()} aprendeu um único truque: abrir a geladeira.`; } }
  ]
});
cap(K, 4, {
  p: 0.7, setup: () => ({ p: petVolta(K) }),
  icon: '🔬', dx: 'Os biólogos e o bicho do ovo', title: 'Os biólogos chegaram',
  text: () => `Uma van do Instituto Bobo de Biologia parou na sua porta. Uma bióloga de colete cheio de bolsos explicou: ${nm()} é de uma linhagem raríssima, e o lugar d${eg('ele', 'ela')} é numa reserva natural, com outros da mesma espécie. "Mas a decisão é sua. ${eg('Ele', 'Ela')} claramente te escolheu."`,
  choices: [
    { t: () => `Levar ${nm()} pra reserva e visitar sempre`, fx: (G, c) => { fim(K); tirarNpc(c.p); S('karma', 8); S('hap', 3); B.memory(`Devolveu ${nm()} à natureza`, bi().ic); return ok(`Na reserva, ${nm()} encontrou outros da espécie e, antes de sumir no mato, voltou pra te dar uma última cabeçada carinhosa. Todo ano você visita — e ${eg('ele', 'ela')} te reconhece de longe.`); } },
    { t: () => (menor() ? `Implorar em casa pela licença ambiental de ${nm()}` : `Ficar com ${nm()}, com licença ambiental (${R$(P(1500))})`), cond: (G, c) => !!c.p && (menor() || B.cash() >= P(1500)), fx: (G, c) => { fim(K); if (!menor()) B.money(-P(1500)); B.bond(c.p, 10); S('hap', 6); B.memory(`Ganhou a licença oficial para criar ${nm()}`, bi().ic); return menor() ? `${B.parents().filter(p => !p.away).length > 1 ? 'Seus pais' : 'Seus responsáveis'} preencheram 14 formulários, pagaram ${R$(P(1500))} de taxas (resmungando) e encararam uma vistoria. ${nm()} virou oficialmente seu. O quintal nunca mais teve grama, mas teve amor.` : `Depois de 14 formulários, ${R$(P(1500))} de taxas e uma vistoria, ${nm()} virou oficialmente seu. O quintal nunca mais teve grama, mas teve amor.`; } },
    { t: () => `Virar ${B.g('voluntário', 'voluntária')} da reserva`, fx: (G, c) => { fim(K); tirarNpc(c.p); S('int', 5); S('hap', 6); B.memory(`Virou voluntári${B.o()} do Instituto Bobo de Biologia`, '🌿'); return ok(`A bióloga riu e te deu um colete igual ao dela. Nas férias você cuida da reserva, com ${nm()} três passos atrás, como no primeiro dia.`); } }
  ]
});
}

// ======================================================================
// 3. O GATO QUE APARECE EM TODAS AS FOTOS (5–14)
// ======================================================================
{
const K = 'gatofoto';
const gato = () => npcDe(K);
cap(K, 1, {
  min: 5, max: 14, p: 0.035, icon: '📸', dx: 'O gato intruso na foto', title: 'Um intruso na foto',
  text: () => `Revendo as fotos do seu aniversário de ${B.age()} anos, você reparou: lá no fundo, em cima do muro, um gato frajola com uma mancha preta em formato de bigode, olhando direto pra câmera. Ninguém lembra de gato nenhum na festa.`,
  choices: [
    { t: 'Mostrar pra família', fx: () => { avanca(K, 1); return 'Todo mundo riu: "Gato de vizinho." Só ' + B.vovo('uma tia') + ' ficou olhando a foto por tempo demais, sem dizer nada.'; } },
    { t: 'Abrir uma pasta secreta: "CASO BIGODE"', fx: () => { avanca(K, 1); put(K, 'pasta'); return 'A pasta "CASO BIGODE" tem uma foto e um desenho seu do suspeito. Por enquanto.'; } },
    { t: 'Achar que é só um gato', fx: () => { fim(K); return 'Era só um gato. Provavelmente. Você nunca mais olhou o fundo de uma foto.'; } }
  ]
});
cap(K, 2, {
  p: 0.65,
  setup: () => ({ ev: B.pick(B.age() < 18 ? ['excursão da escola', 'festa junina', 'apresentação de fim de ano'] : ['viagem de férias', 'festa da firma', 'festa de casamento de um primo']), lugar: B.pick(['no reflexo de uma janela', 'no colo de um desconhecido', 'equilibrado num poste', 'saindo de uma mochila aberta']) }),
  icon: '🐈', dx: 'O gato das fotos, de novo', title: 'Ele de novo',
  text: (G, c) => `Na foto da ${c.ev}, lá está ele de novo: o gato do bigode, ${c.lugar}, encarando a câmera.${get(K, 'pasta') ? ' A pasta "CASO BIGODE" ganhou mais uma prova.' : ''}`,
  choices: [
    { t: 'Investigar os álbuns antigos da família', fx: () => { avanca(K, 2); S('int', 2); return 'No álbum da família, o mesmo gato aparece no casamento dos seus pais. E numa foto em preto e branco da sua avó, criança. É o mesmo gato. Ele não envelhece.'; } },
    { t: 'Postar: "alguém conhece esse gato?"', fx: () => { avanca(K, 2); B.followers(B.rand(200, 3000)); return 'O post bombou. Dezenas de pessoas responderam: "Esse gato está nas MINHAS fotos também!" Virou mistério nacional.'; } },
    { t: 'Tentar fotografar o gato de propósito', fx: () => { avanca(K, 2); B.skill('fotografia', 6); return 'Um mês com a câmera na mão. Nas fotos de propósito: nada. Na selfie escovando os dentes: ele, dentro do box do banheiro.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🌧️', dx: 'Cara a cara com o gato das fotos', title: 'Frente a frente',
  text: 'Noite de chuva, um miado na porta. Molhado, de bigode e tudo: o gato das fotos. Ele entrou, sentou no sofá como se fosse o dono da casa e ficou te encarando.',
  choices: [
    { t: 'Dar sachê e um nome', fx: () => { const n = B.pick(['Bigode', 'Flash', 'Retrato', 'Filtro']); const p = B.addPet({ species: 'Gato', name: n, g: 'm', age: 3, bond: 70 }); avanca(K, 3); put(K, 'npc', p.id); put(K, 'nome', n); S('hap', 6); return ok(`Você deu sachê e chamou de ${n}. Ele aceitou o nome com a dignidade de quem já teve uns quarenta.`); } },
    { t: 'Tirar uma foto dele, finalmente', fx: () => { avanca(K, 3); return 'Você apontou a câmera. Na tela: sofá vazio. Na sua frente: o gato, lambendo a pata. Ele piscou devagar, como quem diz "nem tenta". E foi embora pela janela.'; } },
    { t: () => `Levar ao veterinário (${R$(P(250))})`, cond: () => B.cash() >= P(250), fx: () => { B.money(-P(250)); avanca(K, 3); return 'O veterinário leu o microchip e ficou pálido: "Segundo o registro... ele nasceu há 112 anos." Disse que o leitor devia estar com defeito. Depois foi tomar uma água. O gato foi embora pela porta da frente.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, setup: () => ({ p: gato() }),
  icon: '🖼️', title: 'O guardião das fotos',
  text: (G, c) => `Espalhando todas as fotos da sua vida no chão, você finalmente viu o padrão: o gato aparece sempre nos dias em que alguma coisa deu certo. ${c.p ? `${B.first(c.p)} ronronou no seu colo, como quem confirma.` : 'Nessa noite, ele apareceu no muro de casa, esperando você decidir o que fazer com o segredo.'}`,
  choices: [
    { t: 'Montar um álbum só com as aparições dele', fx: () => { fim(K); S('hap', 10); B.addItem({ kind: 'item', name: 'Álbum "Caso Bigode"', icon: '📔', value: P(500) }); B.memory('Montou o álbum do gato que aparece em todas as fotos', '🐈'); return ok('O álbum ficou lindo: 47 fotos, 47 gatos. Na última página, deixada em branco, apareceu uma foto que você não tirou: você, hoje, sorrindo. E ele no fundo.'); } },
    { t: () => (menor() ? `Contar a história num programa de mistérios (com ${resp()})` : 'Vender a história pra um programa de mistérios'), fx: () => { fim(K); const v = menor() ? P(3000) : P(15000); B.money(v); B.fame(5); B.memory('Contou na TV a história do gato que aparece em todas as fotos', '📺'); return ok(`O "Bobo Mistério" fez um especial de uma hora e ${menor() ? `pagou um cachê de ${R$(v)}, com ${resp()} assinando a autorização e guardando quase tudo na poupança` : `te pagou ${R$(v)}`}. Na hora da exibição, o gato apareceu em todos os televisores do país por três segundos. Audiência recorde.`); } },
    { t: 'Deixar o mistério em paz', fx: (G, c) => { fim(K); S('hap', 6); S('karma', 2); if (c.p) B.bond(c.p, 10); B.memory('Deixou em paz o gato das fotos (ele continua aparecendo)', '🐈'); return ok('Você guardou as fotos e nunca mais procurou. Ele continua aparecendo: em formaturas, casamentos e churrascos. Tem gente que tem anjo da guarda. Você tem um gato.'); } }
  ]
});
}

// ======================================================================
// 4. A VÓ (OU O VÔ) QUE ERA ESPIÃ(O) (9–35)
// ======================================================================
{
const K = 'vovoespia';
const vg = (m, f) => gg(get(K, 'g'), m, f);
const vo = () => `${vg('vô', 'vó')} ${get(K, 'nome') || 'Dirce'}`;
const Vo = () => B.cap(vo());
const ela = () => vg('ele', 'ela');
const cod = () => vg('Cravo de Aço', 'Rosa de Ferro');
const viva = () => !!npcDe(K);
const guarda = c => { put(K, 'npc', c.a.id); put(K, 'g', c.a.g); put(K, 'nome', B.first(c.a)); };
cap(K, 1, {
  min: 9, max: 35, p: 0.03,
  setup: () => { const a = one(B.npcs('avo')); return a ? { a } : null; },
  icon: '🧶', title: (G, c) => 'Reflexos de ' + (c && c.a ? B.gp(c.a, 'vô', 'vó') : 'vó'),
  text: (G, c) => { const v = `${B.gp(c.a, 'seu avô', 'sua avó')} ${B.first(c.a)}`; return `Passeando na feira com ${v}, um trombadinha tentou levar a ${B.gp(c.a, 'carteira', 'bolsa')} d${B.gp(c.a, 'ele', 'ela')}. Em 0,3 segundo, ${v} desarmou o rapaz com ${B.gp(c.a, 'a bengala', 'uma agulha de tricô')}, imobilizou ele com um golpe que você nunca viu e voltou a escolher tomate como se nada tivesse acontecido.`; },
  choices: [
    { t: (G, c) => `Perguntar onde ${B.gp(c.a, 'ele', 'ela')} aprendeu aquilo`, fx: (G, c) => { avanca(K, 1); guarda(c); return `${Vo()} sorriu: "Curso de defesa pessoal da paróquia, meu bem." A paróquia só tem curso de crochê.`; } },
    { t: 'Fingir que não viu nada', fx: (G, c) => { avanca(K, 1); guarda(c); return `Você fingiu que não viu. ${Vo()} fingiu que você não viu. Mas no café da tarde, ${ela()} te serviu o maior pedaço de bolo, com um olhar de "boa escolha".`; } },
    { t: (G, c) => `Achar normal: ${B.gp(c.a, 'vô é vô', 'vó é vó')}`, fx: (G, c) => { fim(K); return `Você achou normal: ${B.gp(c.a, 'todo avô', 'toda avó')} já nasce com faixa preta em fila de banco. O assunto morreu ali. Ou foi arquivado.`; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🕶️', title: 'Codinome secreto',
  text: () => (viva()
    ? `${Vo()} te chamou na cozinha, fechou as cortinas e ligou o liquidificador pra abafar a conversa: "${B.G.year < 2040 ? 'No fim da Guerra Fria' : `Quando eu era ${vg('novo', 'nova')}`}, eu era ${vg('o agente', 'a agente')} '${cod()}'. Nunca contei pra ninguém. Nem pro padre."`
    : `Arrumando a caixa de lembranças d${vg('o', 'a')} ${vo()}, você achou um passaporte com outro nome e uma foto d${ela()} jovem, de óculos escuros e casaco de couro. No verso, escrito à mão: "Agente ${cod()}".`),
  choices: [
    { t: 'Aprender os truques', fx: () => { avanca(K, 2); S('int', 2); B.skill('luta', 4); return viva() ? 'Toda quarta, aula secreta: código Morse com colher, como desatar qualquer nó e como pegar mentiroso pela sobrancelha. Sua vida social nunca mais foi a mesma.' : 'No fundo da caixa havia um caderninho de truques: código Morse com colher, como desatar qualquer nó e como pegar mentiroso pela sobrancelha. Você decorou tudo.'; } },
    { t: () => (viva() ? `Perguntar se ${ela()} já salvou o mundo` : 'Ler o diário de missões'), fx: () => { avanca(K, 2); return viva() ? `${Vo()} pensou: "Salvar o mundo, não. Mas impedi que trocassem o hino nacional por um jingle de sabão em pó." Você não sabe se acredita, mas ${ela()} cantarola o hino com um orgulho suspeito.` : 'A anotação mais orgulhosa do diário: "Hoje impedi que trocassem o hino nacional por um jingle de sabão em pó." Você não sabe se acredita.'; } },
    { t: 'Jurar segredo absoluto', fx: () => { avanca(K, 2); S('karma', 3); return 'Você jurou segredo com uma mão no coração e a outra num pão de queijo. É o juramento mais sagrado que existe.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🥟', dx: 'O pasteleiro espião', title: 'O pasteleiro de bigode',
  text: () => `Abriu uma pastelaria nova no bairro: "Pastel do Ivan". O dono, um senhor de bigode branco e sotaque carregado, te devolveu o troco com um bilhete: "Diga ${vg('ao', 'à')} ${cod()} que o Urso ainda espera o microfilme."`,
  choices: [
    { t: () => (viva() ? `Contar pr${vg('o', 'a')} ${vo()}` : 'Procurar "Urso" no diário de missões'), fx: () => { avanca(K, 3); return viva() ? `${Vo()} ficou pálid${vg('o', 'a')}, depois vermelh${vg('o', 'a')}, depois caiu na gargalhada: "O Ivan! Aquele urso velho! Meu maior rival... e o pior par de dança que já tive." O microfilme, ${ela()} disse, está na lata de biscoito amanteigado.` : 'No diário, uma página só sobre ele: "Ivan, o Urso. Rival. Péssimo de dança. O microfilme está na lata de biscoito amanteigado."'; } },
    { t: () => `Investigar o Ivan sozinh${B.o()}`, fx: () => { avanca(K, 3); if (esperto()) return ok('Você descobriu que o Ivan é aposentado, viúvo e só quer encerrar uma rivalidade de 40 anos. E que o pastel de carne dele é o melhor da cidade.'); return 'Você seguiu o Ivan por três dias. Ele percebeu no primeiro, te ofereceu um pastel no segundo e no terceiro te deu uma aula de como seguir alguém direito.'; } },
    { t: 'Comer o pastel e fingir que não leu nada', fx: () => { avanca(K, 3); return 'O pastel estava excelente. O bilhete continuou no seu bolso, queimando feito pimenta.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🍪', dx: 'A lata de biscoito da espiã', title: 'A lata de biscoito',
  text: () => `Toda casa de vó tem uma lata de biscoito amanteigado que guarda linha de costura. A d${vg('o', 'a')} ${vo()} guardava, num fundo falso, o microfilme. ${viva() ? `${Vo()} te entregou a lata: "A decisão é sua, ${B.g('meu neto', 'minha neta')}."` : `Você teve certeza de que ${vo()} ia querer que você decidisse.`}`,
  choices: [
    { t: 'Entregar o microfilme pro Ivan', fx: () => {
      fim(K); B.memory(`Encerrou a rivalidade de 40 anos entre ${vg('o', 'a')} ${vo()} e o Ivan`, '🥟');
      if (L(0.6)) { B.addItem({ kind: 'item', name: 'Cartão de pastel grátis vitalício', icon: '🥟', value: P(2000) }); S('hap', 8); return ok(`O microfilme era... a receita do strogonoff d${vg('o', 'a')} ${vo()}, que o Ivan tentava descobrir havia 40 anos. Ele chorou, te deu pastel grátis pra sempre e ${viva() ? `chamou ${vg('o', 'a')} ${vo()} pra dançar. Continua péssimo dançarino.` : `pendurou uma foto d${vg('o', 'a')} ${vo()} na pastelaria.`}`); }
      S('hap', 4); return `O microfilme tinha só fotos de passarinhos. O Ivan riu tanto que precisou sentar: "${vg('Ele', 'Ela')} me enganou de novo!" Vocês viraram amigos, e o seu pastel sai sempre com desconto.`;
    } },
    { t: 'Doar pro Museu da Espionagem', fx: () => { fim(K); B.fame(4); S('karma', 3); S('hap', 6); B.memory(`Revelou ao mundo a história d${vg('o agente', 'a agente')} ${cod()}`, '🕵️'); return ok(`O museu ficou em êxtase: o microfilme tinha os planos secretos de um sorvete que não derrete. Agora existe uma placa: "Agente ${cod()}: ${vg('herói discreto', 'heroína discreta')}". ${viva() ? `${Vo()} foi na inauguração de óculos escuros, claro.` : 'Você leva a família toda pra visitar.'}`); } },
    { t: 'Queimar o microfilme sem olhar', fx: () => { fim(K); S('hap', 4); B.memory(`Guardou pra sempre o segredo d${vg('o agente', 'a agente')} ${cod()}`, '🔥'); return `Alguns segredos são de família. Você queimou o microfilme no fogão. ${viva() ? `${Vo()} te deu um abraço apertado: "Você daria ${B.g('um ótimo agente', 'uma ótima agente')}."` : 'A fumaça, curiosamente, tinha cheiro de baunilha.'}`; } }
  ]
});
}

// ======================================================================
// 5. O TIME DE VÁRZEA RUMO À FINAL (15–45)
// ======================================================================
{
const K = 'varzea';
const TIMES = ['Unidos da Laje FC', 'Esporte Clube Pé de Breque', 'Grêmio Recreativo Canela Fina', 'Real Matagal', 'Atlético Bar do Zé'];
const time = () => get(K, 'time') || 'Real Matagal';
const gol = () => get(K, 'pos') === 'gol';
const forca = () => get(K, 'forca') || 0;
const entra = (c, pos, txt) => { avanca(K, 1); put(K, 'time', c.t); put(K, 'pos', pos); put(K, 'forca', 0); B.skill('futebol', 4); S('hap', 4); return txt; };
cap(K, 1, {
  min: 15, max: 45, p: 0.035, setup: G => ({ t: B.pick(G.country === 'BR' ? TIMES : TIMES.slice(0, 4)) }),
  icon: '⚽', title: 'Convocação',
  text: (G, c) => `O ${c.t}, time de várzea do bairro, perdeu metade do elenco (três casaram, dois viraram cantores sertanejos). O técnico, Seu Nonato, te parou na padaria: "Tu joga? Não importa. Domingo, 8h, no campo do Matagal."`,
  choices: [
    { t: 'Topar e ir pro ataque', fx: (G, c) => entra(c, 'ataque', 'Você comprou uma chuteira na promoção. Veio dois números acima do seu, mas tem atitude.') },
    { t: 'Topar e ir pro gol', fx: (G, c) => entra(c, 'gol', 'Ninguém queria ir pro gol. Você aceitou. Seu Nonato te abraçou com os olhos marejados.') },
    { t: 'Recusar: domingo é dia de dormir', fx: (G, c) => { fim(K); return `O ${c.t} perdeu de 7 a 0 sem você. Não que fosse fazer diferença. Mas fica a dúvida.`; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ r: B.pick(['Juventude do Brejo', 'Sport Club Laje Alta', 'Inter de Quintal']) }),
  icon: '🥅', dx: 'A estreia na várzea', title: 'A estreia',
  text: (G, c) => `Estreia contra o ${c.r}: campo de terra, trave de bambu e um cachorro caramelo que invade o campo a cada dez minutos. Na torcida: suas tias, um vendedor de picolé e o próprio cachorro.`,
  choices: [
    { t: 'Jogar na raça', fx: () => { avanca(K, 2); if (hab('futebol', 0.4)) { soma(K, 'forca', 2); S('hap', 6); return ok(gol() ? 'Você defendeu um pênalti com a cara. Doeu, mas a torcida (as tias) gritou seu nome por cinco minutos.' : 'Gol de canela aos 44 do segundo tempo! Feio, torto e lindo.'); } soma(K, 'forca', 1); return 'Derrota por 3 a 2, mas Seu Nonato disse que "o espírito está lá". O joelho ralado também.'; } },
    { t: 'Fazer firula pra torcida', sub: 'show', fx: () => { avanca(K, 2); if (L(0.3 + B.skill('futebol') / 200)) { soma(K, 'forca', 2); B.fame(1); return ok('Chapéu, caneta e lambreta no mesmo lance! O vendedor de picolé derrubou a caixa de emoção.'); } return ruim(gol() ? 'Você tentou sair driblando da área, perdeu a bola e levou um gol do meio de campo. O cachorro latiu em desaprovação.' : 'Você tentou uma bicicleta, errou a bola e acertou o cachorro, que está bem e agora te odeia.'); } },
    { t: 'Organizar a tática do time', fx: () => { avanca(K, 2); if (esperto()) { soma(K, 'forca', 2); return ok('Você desenhou um 4-4-2 num guardanapo e, pela primeira vez na história, o time sabia onde ficar. Vitória por 2 a 0!'); } soma(K, 'forca', 1); return 'O time ficou confuso com as setas, mas arrancou um empate. Seu Nonato guardou o guardanapo como relíquia.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, setup: () => ({ r: B.pick(['Fúria do Asfalto', 'Ajax da Vila', 'Bayern do Morro']) }),
  icon: '🌧️', title: 'Semifinal no barro',
  text: (G, c) => `Semifinal da Copa da Várzea contra o ${c.r}, que chegou de uniforme novo, ônibus fretado e um juiz que é, por coincidência, tio do goleiro deles. E choveu: o campo virou um lamaçal.`,
  choices: [
    { t: 'Jogar limpo e confiar no time', fx: (G, c) => { avanca(K, 3); put(K, 'rival', c.r); if (L(0.4 + forca() * 0.08)) { soma(K, 'forca', 2); return ok('Vitória suada no barro! Ninguém sabia quem era de qual time, mas o placar não mente: final!'); } return `Derrota por 1 a 0... mas o juiz foi flagrado dividindo um bolo com o time do ${c.r} no intervalo. Jogo anulado, e vocês na final!`; } },
    { t: 'Reclamar do juiz no grupo da liga', fx: (G, c) => { avanca(K, 3); put(K, 'rival', c.r); soma(K, 'forca', 1); return `Você mandou 14 áudios no grupo da liga. Trocaram o juiz, o jogo foi remarcado e vocês ganharam nos pênaltis. Você virou "${B.g('o advogado', 'a advogada')} do time".`; } },
    { t: () => `Bancar uniformes novos (${R$(P(400))})`, cond: () => B.cash() >= P(400), fx: (G, c) => { B.money(-P(400)); avanca(K, 3); put(K, 'rival', c.r); soma(K, 'forca', 2); return ok('Uniforme novo, com o patrocínio ' + (B.G.country === 'BR' ? 'do "Açougue do Gilmar"' : 'da lavanderia da esquina') + ' nas costas. O time entrou tão bonito que o adversário se intimidou. Vitória e final!'); } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🏆', dx: 'A final da várzea', title: 'A grande final',
  text: () => `FINAL DA COPA DA VÁRZEA contra o ${get(K, 'rival') || 'Fúria do Asfalto'}! Umas 300 pessoas (recorde), churrasquinho no alambrado e uma taça de alumínio do tamanho de uma criança. Empate no tempo normal. Pênaltis. E a cobrança decisiva é ${gol() ? 'do adversário, com você no gol' : 'sua'}.`,
  choices: [
    { t: () => (gol() ? 'Pular no canto esquerdo' : 'Bater forte, no ângulo'), fx: () => final(0, false) },
    { t: () => (gol() ? `Ficar parad${B.o()} no meio, encarando` : 'Bater de cavadinha'), sub: 'ousado', fx: () => final(-0.1, true) },
    { t: 'Chamar o Seu Nonato pra decidir', fx: () => {
      fim(K);
      if (L(0.5)) { S('hap', 15); B.addItem({ kind: 'item', name: 'Taça da Copa da Várzea', icon: '🏆', value: P(300) }); B.memory(`${B.g('Campeão', 'Campeã')} da Copa da Várzea graças ao Seu Nonato`, '🏆'); return ok(gol() ? 'Seu Nonato, 67 anos, entrou no gol de chinelo. O batedor riu, se desconcentrou e chutou pra fora. CAMPEÕES! O campo veio abaixo.' : 'Seu Nonato, 67 anos, pegou a bola, ajeitou a calça e bateu de bico. GOL! O campo veio abaixo e ele precisou de um banquinho.'); }
      S('hap', -3); B.memory('Vice da Copa da Várzea (o Seu Nonato tentou)', '🥈');
      return ruim('Seu Nonato deu tudo de si, e a bola foi parar na churrasqueira. Vice-campeonato, mas a linguiça ficou defumada no ponto.');
    } }
  ]
});
function final(b, ousado) {
  fim(K);
  if (L(0.35 + forca() * 0.07 + B.skill('futebol') / 250 + b)) {
    const v = P(1500); B.money(v); B.fame(2); S('hap', 15);
    B.addItem({ kind: 'item', name: 'Taça da Copa da Várzea', icon: '🏆', value: P(300) });
    B.memory(`${B.g('Campeão', 'Campeã')} da Copa da Várzea com o ${time()}`, '🏆');
    const lance = gol()
      ? (ousado ? 'O batedor tremeu diante do seu olhar e chutou em cima de você. Você nem se mexeu. Lenda.' : 'Você voou no canto e espalmou! A torcida invadiu o campo de terra e te carregou nos ombros.')
      : (ousado ? 'Cavadinha perfeita! A bola entrou devagarinho enquanto o goleiro sentava no barro. Lenda absoluta.' : 'GOLAÇO no ângulo! A torcida invadiu o campo de terra e te carregou nos ombros.');
    return ok(`${lance} Prêmio: a taça, ${R$(v)} e churrasquinho grátis por um mês.`);
  }
  S('hap', -5); B.memory(`Vice da Copa da Várzea com o ${time()}`, '🥈');
  return ruim(gol()
    ? (ousado ? `Você ficou parad${B.o()} no meio. A bola também foi no meio, mas passou entre as suas pernas. Vice-campeonato, com estilo duvidoso.` : 'Você pulou no canto certo. A bola foi no outro. Vice-campeonato e um churrasquinho de consolação.')
    : (ousado ? 'A cavadinha subiu, subiu... e caiu no telhado da escola vizinha. Vice-campeonato e um meme eterno no bairro.' : 'Bola no travessão de bambu, que balançou mas não quebrou. Vice-campeonato. O churrasquinho estava ótimo.'));
}
}

// ======================================================================
// 6. A CARTOLA DO TIO MÁGICO (12–60)
// ======================================================================
{
const K = 'cartola';
cap(K, 1, {
  min: 12, max: 60, p: 0.025, icon: '🎩', title: 'A cartola do Grande Astolfini',
  text: 'Seu tio-avô Astolfo, o "Grande Astolfini" das festas infantis, se mudou pra uma praia no Nordeste e deixou pra você uma única coisa: a cartola dele. Junto, um bilhete: "Cuidado. Ela tem vontade própria."',
  choices: [
    { t: 'Enfiar a mão na cartola', fx: () => { const p = B.addPet({ species: 'Coelho', name: 'Bobodini', g: 'm', age: 1, bond: 70 }); avanca(K, 1); put(K, 'npc', p.id); S('hap', 5); return ok('Você enfiou a mão e tirou um coelho branco, tão surpreso quanto você. Na coleira, escrito à mão: "Bobodini". Pelo jeito, agora ele mora aqui.'); } },
    { t: 'Bater três vezes e dizer "abracadabra"', fx: () => { avanca(K, 1); B.money(P(50)); return `Saíram 37 lenços coloridos amarrados, uma pomba confusa (que fugiu pela janela) e ${R$(P(50))} em moedas. Nada mal pra um chapéu.`; } },
    { t: 'Guardar no fundo do armário', fx: () => { fim(K); return 'Você guardou a cartola no armário, por segurança. De vez em quando, de madrugada, dá pra ouvir aplausos lá dentro.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🧦', dx: 'A cartola de mágico', title: 'Achados e perdidos',
  text: () => `A cartola começou a devolver tudo o que você já perdeu na vida: pés de meia, ${B.age() < 18 ? 'a borracha da 2ª série' : 'o guarda-chuva de anos atrás'}, a chave reserva, a tampa do pote... e um anel de ouro que definitivamente não é seu.`,
  choices: [
    { t: 'Procurar a dona do anel', fx: () => { avanca(K, 2); S('karma', 4); return ok('Você postou no grupo do bairro e a dona apareceu chorando: era o anel da avó dela, perdido havia 20 anos. Você ganhou um bolo de cenoura com cobertura dupla e uma fã eterna.'); } },
    { t: 'Abrir um serviço de achados mágicos', sub: 'empreender', fx: () => { avanca(K, 2); const v = P(800); B.money(v); return `"Achados & Perdidos Mágicos": ${R$(v)} no primeiro mês. A cartola cobra comissão: às vezes devolve só um pé do tênis.`; } },
    { t: 'Pedir pra cartola achar dinheiro', fx: () => { avanca(K, 2); if (L(0.4)) { const v = P(3000); B.money(v); return ok(`A cartola rangeu, pensou e cuspiu ${R$(v)} em notas amassadas, que você jura ter esquecido em algum bolso da vida.`); } return ruim('A cartola cuspiu uma conta de luz atrasada, com juros. Ela tem senso de humor.'); } }
  ]
});
cap(K, 3, {
  p: 0.65, setup: () => ({ h: petVolta(K) }),
  icon: '🪄', dx: 'O seu show de mágica', title: 'Hora do show',
  text: () => `Você foi convidad${B.o()} pra se apresentar com a cartola ${B.age() < 18 ? 'no show de talentos da escola. Plateia: a escola inteira' : 'no aniversário de 5 anos do filho do vizinho. Plateia: 22 crianças movidas a brigadeiro'}.`,
  choices: [
    { t: 'Fazer o número clássico do coelho', fx: (G, c) => { avanca(K, 3); if (c.h && L(0.65)) { B.bond(c.h, 5); B.fame(1); return ok(`O ${B.first(c.h)} saiu da cartola, fez uma reverência (juro!) e a plateia aplaudiu de pé.`); } return 'Em vez do coelho, saiu um pato. Depois uma frigideira. Depois um senhor de terno, perdido, que pediu informação e foi embora. A plateia achou genial.'; } },
    { t: 'Pedir pra cartola improvisar', sub: 'imprevisível', fx: () => { avanca(K, 3); S('hap', 6); return ok(B.pick(['Saiu uma banda de forró inteira, com sanfona e tudo. Tocaram três músicas e voltaram pra cartola. A festa virou lenda.', 'Choveu brigadeiro no salão por um minuto inteiro. Nenhuma criança vai esquecer. Nenhum pai vai perdoar.', 'Saiu um elefante do tamanho de um cachorro, que tocou corneta e sumiu. Ninguém conseguiu filmar.'])); } },
    { t: () => `Se apresentar como "${B.g('O Grande', 'A Grande')} ${B.me().first}ini"`, fx: () => { avanca(K, 3); if (charme(0.5)) { B.fame(2); B.skill('atuacao', 5); return ok('Capa, pose e voz de locutor de rodeio. Você nasceu pro palco. Já tem até convite pra quermesse.'); } return 'Você tropeçou na capa, a cartola caiu e rolou um pão de queijo. Todo mundo achou que era parte do show. Sucesso, tecnicamente.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '✨', dx: 'O dono da cartola voltou', title: 'O retorno de Astolfini',
  text: 'Numa noite, a cartola tremeu, soltou fumaça roxa e de dentro saiu... o tio Astolfo, de bermuda e protetor solar no nariz. "Ufa! Fiquei preso na dimensão dos objetos perdidos. Sabe quantos pés de meia tem lá?" Ele te olhou: "Você cuidou bem dela. E agora?"',
  choices: [
    { t: () => `Virar ${B.g('o novo', 'a nova')} Grande Astolfini`, fx: () => { fim(K); B.skill('atuacao', 8); B.fame(3); B.addItem({ kind: 'item', name: 'Cartola mágica do Grande Astolfini', icon: '🎩', value: menor() ? P(800) : P(20000), adultValue: menor() ? P(20000) : undefined }); B.memory('Herdou a cartola mágica do Grande Astolfini', '🎩'); return ok('O tio te passou a cartola oficialmente, com direito a varinha e capa. Você virou atração de festas infantis, casamentos e um batizado muito confuso.'); } },
    { t: 'Devolver a cartola pro tio', fx: () => { fim(K); S('hap', 6); S('karma', 3); const v = P(5000); B.money(v); B.memory('Resgatou o tio Astolfo da dimensão dos objetos perdidos', '🎩'); return `O tio te deu um abraço com cheiro de bronzeador e um saco com tudo o que você já perdeu na vida: ${R$(v)} esquecidos em bolsos, onze guarda-chuvas e a sua dignidade da 5ª série.${poupanca('contaram o dinheiro')}`; } },
    { t: 'Pedir pra conhecer a dimensão dos objetos perdidos', sub: 'aventura', fx: () => { fim(K); if (L(0.6)) { S('hap', 10); B.memory('Visitou a dimensão dos objetos perdidos', '🌀'); return ok('Você entrou de cabeça e passeou entre montanhas de guarda-chuvas, tampas de pote e canetas. Voltou com sua primeira chupeta e uma calma inexplicável.'); } S('hap', 3); B.memory(`Ficou três dias perdid${B.o()} na dimensão dos objetos perdidos`, '🌀'); return 'Você se perdeu lá dentro por três dias (pra você, foram dez minutos). Voltou com uma meia que não é sua e muitas perguntas.'; } }
  ]
});
}

// ======================================================================
// 7. O PAPAGAIO QUE SÓ FALA A VERDADE (10–75)
// ======================================================================
{
const K = 'papagaio';
const PN = [{ n: 'Sincero', g: 'm' }, { n: 'Juízo', g: 'm' }, { n: 'Franqueza', g: 'f' }];
const nm = () => get(K, 'nome') || 'Sincero';
const pg = (m, f) => gg(get(K, 'g'), m, f);
const leva = (preco, txt) => { const x = B.pick(PN); B.money(-preco); const p = B.addPet({ species: 'Papagaio', name: x.n, g: x.g, age: B.rand(2, 10), bond: 60 }); avanca(K, 1); put(K, 'npc', p.id); put(K, 'nome', x.n); put(K, 'g', x.g); return txt(x.n); };
cap(K, 1, {
  min: 10, max: 75, p: 0.025, icon: '🦜', title: 'Um papagaio sincero',
  setup: () => ({ f: B.pick(['ESSA CAMISA TÁ DO AVESSO', 'ALGUÉM AQUI NÃO ESCOVOU OS DENTES', 'ELE TÁ MENTINDO, EU CUSTO MENOS']) }),
  text: (G, c) => `Na feira, um vendedor de chapéu te ofereceu um papagaio por ${R$(P(150))}: "Ele fala. O problema é que só fala a verdade." Na mesma hora, o papagaio te encarou e gritou: "${c.f}!"`,
  choices: [
    { t: () => `Levar o papagaio (${R$(P(150))})`, cond: () => B.cash() >= P(150), fx: () => leva(P(150), n => `Você levou ${n} pra casa. No ônibus, ${n} comentou em voz alta o bafo do cobrador e a peruca de um passageiro. Vai ser uma convivência intensa.`) },
    { t: 'Pechinchar', cond: () => B.cash() >= P(200), fx: () => (charme(0.5)
      ? leva(P(50), n => `Antes que você abrisse a boca, o próprio papagaio entregou: "ELE ME COMPROU POR 20!" O vendedor, vermelho, baixou pra ${R$(P(50))}. ${n} foi pra casa com você, orgulhos${pg('o', 'a')} da delação.`)
      : leva(P(200), n => `O papagaio te dedurou na hora: "${B.g('ELE', 'ELA')} TEM MAIS DINHEIRO NO BOLSO!" O preço subiu pra ${R$(P(200))}. Você levou ${n} assim mesmo, por teimosia.`)) },
    { t: 'Recusar: verdade demais faz mal', fx: () => { fim(K); return 'Você recusou. Enquanto ia embora, o papagaio anunciou pra feira inteira o que você tinha comprado na farmácia. Era só pomada pra calo, mas mesmo assim.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ p: petVolta(K), f: B.pick(['O PAVÊ É DE PADARIA', 'O TIO PINTA O BIGODE', 'A TIA NÃO GOSTA DA SOGRA', 'O PRIMO REPETIU DE ANO DE NOVO']) }),
  icon: '🍗', title: 'Verdades no almoço de domingo',
  text: (G, c) => `Almoço de domingo em família, com ${nm()} no poleiro da sala. Entre a farofa e a sobremesa, ${pg('ele', 'ela')} soltou: "${c.f}!" Silêncio absoluto. Alguém derrubou o garfo.`,
  choices: [
    { t: 'Cobrir a gaiola com um pano', fx: () => { avanca(K, 2); return `Debaixo do pano, ${nm()} continuou: "TÁ ESCURO, MAS CONTINUA SENDO VERDADE!" O clima só melhorou quando chegou o pudim.`; } },
    { t: 'Rir e defender o papagaio', fx: () => { avanca(K, 2); S('hap', 3); B.parents().forEach(p => B.bond(p, -2)); return 'Metade da família ficou ofendida. A outra metade ficou aliviada: finalmente alguém disse.'; } },
    { t: () => `Nomear ${nm()} ${pg('juiz', 'juíza')} da família`, fx: () => { avanca(K, 2); return `Agora toda discussão em casa termina com "pergunta pr${pg('o', 'a')} ${nm()}". ${pg('Ele', 'Ela')} decide desde a divisão da conta até quem lava a louça. Ninguém ganha d${pg('ele', 'ela')}.`; } }
  ]
});
cap(K, 3, {
  p: 0.65,
  setup: () => {
    const p = petVolta(K);
    if (B.temFirma()) return { p, lugar: 'job', f: B.pick(['O SEU BARCO É UMA LANCHA', 'NINGUÉM LEU O RELATÓRIO', 'ESSA REUNIÃO PODIA SER UM E-MAIL']) };
    if (B.inSchool()) return { p, lugar: 'escola', f: B.pick(['ELE NÃO CORRIGE OS TRABALHOS', 'A PROVA TÁ NA GAVETA DA SALA DOS PROFESSORES', 'ELE ESQUECEU A MATÉRIA']) };
    if (!emPredio(B.G)) return { p, lugar: 'rua', f: B.pick(['O PRESIDENTE DA ASSOCIAÇÃO GASTOU A VERBA DA FESTA EM CHURRASCO', 'QUEM PARA NA FRENTE DA GARAGEM DOS OUTROS É O PRESIDENTE']) };
    return { p, lugar: 'condo', f: B.pick(['O SÍNDICO GASTOU O FUNDO DE RESERVA EM PISCINA DE BOLINHA', 'QUEM PARA NA VAGA DOS OUTROS É O SÍNDICO']) };
  },
  icon: '🗣️', title: 'Sinceridade em público',
  text: (G, c) => {
    const pre = c.lugar === 'job' ? `Você levou ${nm()} pro trabalho no "Dia do Pet". Na reunião, quando a chefia disse "estamos todos no mesmo barco"`
      : c.lugar === 'escola' ? `Você levou ${nm()} pra uma apresentação de Ciências. Quando o professor disse "isso vai cair na prova"`
      : c.lugar === 'rua' ? `Você levou ${nm()} pra reunião da associação de moradores. Quando o presidente disse "as contas estão em dia"`
      : `Você levou ${nm()} pra reunião do condomínio. Quando o síndico disse "as contas estão em dia"`;
    return `${pre}, ${nm()} gritou: "${c.f}!" Todos os olhos se viraram pra você.`;
  },
  choices: [
    { t: 'Pedir desculpas pelo papagaio', fx: () => { avanca(K, 3); return `Você pediu desculpas. ${nm()} também: "DESCULPA. MAS É VERDADE." Pelo menos tem coerência.`; } },
    { t: 'Aproveitar a deixa e falar umas verdades também', sub: 'coragem', fx: (G, c) => {
      avanca(K, 3);
      if (L(0.5)) { if (c.lugar === 'job') perf(8); S('hap', 5); S('karma', 2); return ok(`Inspirad${B.o()}, você apontou três problemas reais, com calma e educação. Todo mundo concordou. Você virou referência de honestidade, e ${nm()}, ${pg('seu assessor', 'sua assessora')}.`); }
      if (c.lugar === 'job') perf(-6); S('hap', -3);
      return ruim(`Você se empolgou e chamou ${c.lugar === 'job' ? 'o chefe' : c.lugar === 'escola' ? 'o professor' : c.lugar === 'rua' ? 'o presidente da associação' : 'o síndico'} de "pavão de gravata". ${nm()}, pela primeira vez na vida, ficou ${pg('quieto', 'quieta')}. Até ${pg('ele', 'ela')} achou demais.`);
    } },
    { t: () => `Subornar ${nm()} com um biscoito`, fx: () => { avanca(K, 3); return `${nm()} aceitou o biscoito, ficou ${pg('calado', 'calada')} dez segundos e gritou: "${B.g('ELE', 'ELA')} TENTOU ME SUBORNAR!" Depois pediu outro biscoito.`; } }
  ]
});
cap(K, 4, {
  p: 0.7, setup: () => ({ p: petVolta(K) }),
  icon: '⚖️', title: 'A testemunha de penas',
  text: () => `A fama de ${nm()} se espalhou. Um juiz quer ${pg('ele', 'ela')} como testemunha no caso do "sumiço das galinhas do prefeito", e o programa de TV "Verdade ou Bobagem" ofereceu ${R$(P(50000))} por uma temporada.`,
  choices: [
    { t: () => `Levar ${nm()} ao tribunal`, fx: (G, c) => { fim(K); S('karma', 6); B.fame(4); if (c.p) B.bond(c.p, 5); B.memory(`${nm()}, seu papagaio sincero, resolveu o caso das galinhas do prefeito`, '⚖️'); return ok(`No banco das testemunhas, ${nm()} olhou pro prefeito e gritou: "FOI ELE! COMEU COM FAROFA!" Caso encerrado. ${nm()} ganhou uma medalha de honra ao mérito e tentou comer a medalha.`); } },
    { t: () => (menor() ? `Aceitar o programa de TV (${B.quemCria('assina', 'assinam')})` : 'Aceitar o programa de TV'), fx: () => { fim(K); const v = P(50000); B.money(v); B.fame(8); B.followers(B.rand(20000, 150000)); B.memory(`Transformou ${nm()}, o papagaio sincero, em estrela da TV`, '📺'); if (L(0.6)) return ok(`Audiência recorde! Ao vivo, ${nm()} desmentiu o apresentador, o patrocinador e a moça do tempo (e acertou: choveu). Cachê: ${R$(v)}.${poupanca('assinaram o contrato')}`); return `Na estreia, ${nm()} revelou ao vivo quanto você ganhava. Depois, quanto o apresentador ganhava. O programa durou uma temporada só, mas o cachê de ${R$(v)} foi pago.${poupanca('assinaram o contrato')}`; } },
    { t: () => `Recusar tudo: ${nm()} é da família`, fx: (G, c) => { fim(K); S('hap', 8); if (c.p) B.bond(c.p, 15); B.memory(`Recusou a fama por ${nm()}, seu papagaio sincero`, '🦜'); return ok(`Você recusou. ${nm()} te olhou, pensou e disse, baixinho: "VOCÊ É GENTE BOA." Vindo de quem só fala a verdade, foi o maior elogio da sua vida.`); } }
  ]
});
}

// ======================================================================
// 8. O VIZINHO QUE É CLARAMENTE UM SUPER-HERÓI (18–75)
// ======================================================================
{
const K = 'heroi';
const vg = (m, f) => gg(get(K, 'g'), m, f);
const viz = () => `${vg('Seu', 'Dona')} ${get(K, 'nome') || 'Clóvis'}`;
const her = () => vg('o Relâmpago Suburbano', 'a Relâmpago Suburbana');
const guarda = c => { put(K, 'g', c.g); put(K, 'nome', c.n); };
cap(K, 1, {
  min: 18, max: 75, p: 0.025,
  setup: G => { const g = B.pick(['m', 'f']); return { g, n: B.freshName(g, G.country), pr: emPredio(G) }; },
  icon: '🦸', title: (G, c) => gg(c && c.g, 'O vizinho', 'A vizinha') + ' de óculos',
  text: (G, c) => `${gg(c.g, 'Seu vizinho', 'Sua vizinha')} ${c.pr ? 'de porta' : 'da casa ao lado'}, ${gg(c.g, 'Seu', 'Dona')} ${c.n}, é ${gg(c.g, 'contador', 'contadora')}, usa óculos fundo de garrafa e, toda vez que toca uma sirene, "precisa ir ao banheiro". No varal, toda semana: uma capa vermelha com um raio dourado bordado. Lavada com amaciante.`,
  choices: [
    { t: 'Observar discretamente', fx: (G, c) => { avanca(K, 1); guarda(c); return 'Você começou a cronometrar as idas ao banheiro. Média: 4 minutos. Tempo que o herói misterioso do jornal leva pra salvar um gato do telhado: 4 minutos.'; } },
    { t: 'Puxar papo sobre a capa no varal', fx: (G, c) => { avanca(K, 1); guarda(c); return `"É toalha de mesa", respondeu ${viz()}, rápido demais. Toalha de mesa com um raio dourado bordado no meio. Claro.`; } },
    { t: 'Cada um com seu varal', fx: () => { fim(K); return 'Você não se meteu. Mas, sempre que seu chinelo cai do varal, ele aparece de volta dobradinho, cheirando a amaciante.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🚌', dx: 'Flagra com a roupa de herói', title: 'Flagra no ônibus',
  text: () => `Hora do rush: o ônibus atolou numa cratera. E você viu, com esses olhos que a terra há de comer: ${viz()} desceu, ajeitou os óculos e levantou o ônibus com UMA mão. Depois olhou pra você. Você olhou pra ${vg('ele', 'ela')}. ${vg('Ele', 'Ela')} disse: "Academia."`,
  choices: [
    { t: 'Prometer guardar segredo', fx: () => { avanca(K, 2); put(K, 'aliado'); S('karma', 3); return `${viz()} suspirou aliviad${vg('o', 'a')} e te deu um cartão: "Emergência? Pisque a luz da varanda três vezes." Você pisca quando acaba o gás. ${vg('Ele', 'Ela')} vem.`; } },
    { t: 'Pedir uma carona voando', sub: 'ousadia', fx: () => { avanca(K, 2); if (L(0.5)) { S('hap', 10); return ok(`${vg('Ele', 'Ela')} hesitou, mas topou. Vocês sobrevoaram a cidade às 6h da manhã e você chegou ${B.hasJob() ? 'no trabalho' : 'no compromisso'} na hora certa pela primeira vez na vida.`); } return `${viz()} explicou que "não é Ubobo" e foi embora voando. Você pegou o ônibus, que ainda estava meio torto.`; } },
    { t: 'Tirar uma foto escondido', fx: () => { avanca(K, 2); put(K, 'foto'); return 'A foto saiu borrada: um vulto, um raio e um par de óculos voando. Mas é sua. E vale ouro.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🦹', dx: 'O vilão Doutor Boleto', title: 'O Doutor Boleto',
  text: () => `Um vilão apareceu na cidade: o Doutor Boleto, que congela contas bancárias com uma pistola de juros compostos. ${viz()} bateu na sua porta, de capa e olheiras: "Faz 30 anos que sou ${her()} e nunca tirei férias. Preciso de ajuda."`,
  choices: [
    { t: 'Virar ajudante, com máscara e tudo', fx: () => { avanca(K, 3); put(K, 'ajudante'); S('hea', 2); return 'Você ganhou uma máscara, um cinto de utilidades usado e o codinome "Faísca". Treino todo dia às 5h. Você odeia 5h, mas ama a máscara.'; } },
    { t: 'Hackear a pistola do vilão', fx: () => { avanca(K, 3); if (esperto()) { put(K, 'plano'); S('int', 2); return ok('Você descobriu que a pistola de juros do vilão funciona no Wi-Fi da padaria. A senha era "padaria123". Plano pronto.'); } return 'Você tentou hackear o vilão e acabou só renovando a assinatura da Bobflix dele. Mas pelo menos descobriu o endereço.'; } },
    { t: 'Oferecer apoio emocional e marmita', fx: () => { avanca(K, 3); put(K, 'marmita'); S('karma', 4); return `Você não tem superpoderes, mas tem um escondidinho que levanta defunto. ${viz()} comeu três pratos e chorou: "Ninguém nunca cuidou de quem cuida."`; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '⚡', dx: 'A batalha de herói na feira', title: 'A batalha da feira',
  text: () => `Sábado de manhã, o Doutor Boleto atacou a feira! ${B.cap(her())} enfrentou o vilão entre as barracas de pastel, com o povo filmando tudo na vertical.${get(K, 'ajudante') ? ' E você, de máscara, estava lá.' : ''}`,
  choices: [
    { t: 'Entrar na briga', sub: 'perigoso', fx: () => {
      fim(K);
      if (L(0.4 + (get(K, 'ajudante') ? 0.2 : 0) + (get(K, 'plano') ? 0.2 : 0) + (get(K, 'marmita') ? 0.05 : 0))) {
        const v = P(5000); B.money(v); B.fame(6); S('hap', 12);
        if (get(K, 'ajudante')) B.addItem({ kind: 'item', name: `Capa reserva d${her()}`, icon: '🦸', value: P(10000) });
        B.memory(`Ajudou ${her()} a derrotar o Doutor Boleto`, '🦸');
        return ok(`Você distraiu o vilão com uma sacola de laranjas e ${her()} desarmou a pistola de juros. As contas do bairro voltaram ao normal, e algumas vieram com saldo a mais. A sua, por exemplo: ${R$(v)}.${get(K, 'ajudante') ? ` De presente, ${vg('ele', 'ela')} te deu a capa reserva.` : ''}`);
      }
      S('hea', -6); B.memory('Levou um jato de juros compostos do Doutor Boleto', '💸');
      return ruim(`Você levou um jato de juros compostos e ficou devendo três anos de condomínio por cinco minutos. ${B.cap(her())} venceu sozinh${vg('o', 'a')} e ainda te carregou até a farmácia.`);
    } },
    { t: 'Ajudar o povo a sair da feira', fx: () => { fim(K); S('karma', 8); B.fame(2); B.memory(`${B.g('Herói anônimo', 'Heroína anônima')} da batalha da feira`, '🦺'); return ok(`Enquanto a briga rolava, você tirou 40 pessoas, 12 barracas e um cachorro caramelo da área. Manchete do jornal: "${B.cap(her())} vence; ${B.g('herói anônimo', 'heroína anônima')} salva a feira".`); } },
    { t: 'Revelar a identidade secreta pro mundo', sub: 'polêmico', fx: () => { fim(K); S('karma', -6); B.fame(5); B.followers(B.rand(10000, 80000)); B.memory(`Revelou a identidade secreta d${her()}`, '📱'); return `${get(K, 'foto') ? 'Você postou a foto borrada com uma legenda bombástica.' : 'Você gravou um vídeo contando tudo.'} Viralizou. ${viz()} teve que se mudar pra outra cidade, de capa e tudo. Toda semana, uma toalha com um raio aparece no seu varal. Você não sabe se é recado ou perdão.`; } }
  ]
});
}

// ======================================================================
// 9. A PADARIA DE HERANÇA E O FERMENTO COM VIDA PRÓPRIA (22–70)
// ======================================================================
{
const K = 'fermento';
const vendeu = () => !!get(K, 'vendeu');
cap(K, 1, {
  min: 22, max: 70, p: 0.025, icon: '🥖', title: 'Uma padaria de herança',
  text: 'Um tio distante, que você viu duas vezes na vida, deixou pra você a "Panificadora Pão Nosso". No testamento, uma única exigência: "Cuide da Dona Levedura." Dona Levedura é um pote de fermento natural de 100 anos. Ela borbulha quando você chega perto.',
  choices: [
    { t: 'Assumir a padaria', fx: () => { avanca(K, 1); B.skill('culinaria', 6); return `Você virou ${B.g('dono', 'dona')} de padaria. Acorda às 4h, vive cheirando a pão e já sabe a diferença entre bisnaga e baguete. Dona Levedura borbulha de aprovação.`; } },
    { t: () => `Vender o ponto e levar só o pote (${R$(P(80000))})`, fx: () => { avanca(K, 1); put(K, 'vendeu'); const v = P(80000); B.money(v); return `Você vendeu o ponto por ${R$(v)} e levou Dona Levedura pra casa. Ela borbulhou de um jeito que pareceu... mágoa.`; } },
    { t: 'Recusar a herança', fx: () => { fim(K); return 'Você recusou. Dizem que, naquela noite, todos os pães da cidade amanheceram murchos. Coincidência, claro.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ q: one(B.npcs(['namorado', 'noivo', 'conjuge', 'mae', 'pai', 'irmao', 'amigo', 'melhoramigo'])) }),
  icon: '🫙', dx: 'O fermento de opinião', title: 'Um fermento de opinião',
  text: (G, c) => `Dona Levedura tem personalidade: cresce feliz quando toca samba, murcha quando tem briga e, semana passada, transbordou do pote quando ${c.q ? B.first(c.q) : 'uma visita'} chegou perto. ${vendeu() ? 'Na sua cozinha, ela já ocupa meia geladeira.' : 'Os pães feitos com ela têm fila na porta às 6h.'}`,
  choices: [
    { t: 'Colocar samba pra ela todo dia', fx: () => { avanca(K, 2); S('hap', 4); return 'Você instalou uma caixinha de som do lado do pote. Ela cresce no ritmo do pandeiro, e os pães saem com um leve swing.'; } },
    { t: () => `Alimentar com farinha importada (${R$(P(1500))})`, cond: () => B.age() < 18 || B.cash() >= P(1500), fx: () => { B.money(-P(1500)); avanca(K, 2); put(K, 'chique'); return 'Dona Levedura provou a farinha italiana e borbulhou em êxtase. Agora ela é chique: recusa farinha de mercado com um "plop" de desdém.'; } },
    { t: 'Desabafar com ela antes de dormir', fx: () => { avanca(K, 2); S('hap', 3); S('karma', 1); return 'Você contou seus problemas pro pote. Ela borbulhou em silêncio, como quem escuta. Nenhuma sessão passou de duas colheres de farinha.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '💼', title: 'A oferta da Bobo Bread',
  text: () => `A rede de padarias "Bobo Bread" descobriu o segredo do seu pão e mandou um executivo de terno: "${R$(P(300000))} pela Dona Levedura. Vamos clonar ela em 500 lojas." O pote borbulhou nervoso.`,
  choices: [
    { t: 'Recusar com firmeza', fx: () => { avanca(K, 3); S('karma', 3); return 'Você mostrou a porta. Dona Levedura soltou um "plop" que só pode ser deboche.'; } },
    { t: 'Pedir um tempo pra pensar', fx: () => { avanca(K, 3); return 'Você pediu um tempo. O executivo deixou um cartão dourado na mesa. Dona Levedura comeu o cartão.'; } },
    { t: () => `Vender por ${R$(P(300000))}`, sub: 'dinheiro fácil?', fx: () => {
      fim(K); B.memory('Vendeu o fermento centenário Dona Levedura', '🫙');
      if (L(0.5)) { const v = P(300000); B.money(v); return ok(`Você vendeu. Três semanas depois, os pães da Bobo Bread cresceram demais, entupiram as portas das lojas e um deles foi visto pegando o metrô. Dona Levedura voltou sozinha pra sua cozinha, de táxi. Os ${R$(v)} ficaram com você.`); }
      const v = P(120000); B.money(v); return `Você vendeu, mas Dona Levedura se recusou a crescer longe de você. A Bobo Bread chamou de "defeito de fábrica" e pegou parte do dinheiro de volta. Sobraram ${R$(v)} e um pote vazio que, às vezes, borbulha de saudade.`;
    } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🏆', title: 'O Concurso Nacional do Pão',
  text: 'Concurso Nacional do Pão Francês! Juízes de avental, câmeras de TV e a padaria rival "Pão & Glória", com um forno a lenha importado. Dona Levedura borbulha de ansiedade.',
  choices: [
    { t: 'Fazer o pão clássico da casa', fx: () => {
      fim(K);
      if (L(0.45 + (get(K, 'chique') ? 0.1 : 0) + B.skill('culinaria') / 250 - (vendeu() ? 0.05 : 0))) {
        const v = P(40000); B.money(v); B.fame(5); S('hap', 12); B.addItem({ kind: 'item', name: 'Troféu Pão Francês de Ouro', icon: '🏆', value: P(4000) });
        B.memory('Ganhou o Concurso Nacional do Pão Francês com a Dona Levedura', '🏆');
        return ok(`Casquinha crocante, miolo de nuvem e aquele "crec" que faz juiz chorar. PRIMEIRO LUGAR! Prêmio de ${R$(v)}. Dona Levedura transbordou de alegria, e chamaram os bombeiros.`);
      }
      const v = P(8000); B.money(v); B.memory('Segundo lugar no Concurso Nacional do Pão Francês', '🥖');
      return `Segundo lugar, atrás do forno importado. Mas o público elegeu o seu como pão favorito, o prêmio de consolação foi de ${R$(v)} e a fila na sua porta dobrou.`;
    } },
    { t: 'Inventar o pão francês de queijo', sub: 'ousado', fx: () => {
      fim(K);
      if (L(0.35 + B.skill('culinaria') / 250)) { const v = P(90000); B.money(v); B.fame(8); B.memory('Inventou o pão francês de queijo, que virou febre nacional', '🧀'); return ok(`O "pão francês de queijo" virou febre nacional. Um juiz pediu a receita de joelhos. Contratos de ${R$(v)} e a sua cara no jornal.`); }
      B.followers(B.rand(5000, 40000)); S('hap', -3); B.memory('Fez um pão com textura de pneu no concurso nacional (e viralizou)', '🛞');
      return ruim('O pão saiu com textura de pneu. Os juízes mastigaram por onze minutos em silêncio. O vídeo viralizou com a legenda "o pão eterno".');
    } },
    { t: 'Deixar a Dona Levedura escolher', fx: () => { fim(K); S('hap', 8); B.fame(3); B.memory('Deixou o fermento escolher a receita e levou menção honrosa', '🫙'); return ok('Você pôs três receitas na frente do pote. Ela borbulhou na mais estranha: pão de banana com goiabada. Ninguém entendeu. Os juízes AMARAM. Menção honrosa na categoria "Ousadia Fermentada".'); } }
  ]
});
}

// ======================================================================
// 10. O CASO DO SUMIÇO DO BOLO DA FIRMA (20–65, com emprego)
// ======================================================================
{
const K = 'bolo';
const SUS = {
  estagiario: { n: 'o estagiário Kauã', pra: 'pro estagiário Kauã', d: ['um boné de aba reta sujo de glacê na mesa do Kauã', 'um story do Kauã às 2h da manhã com a legenda "noite de doce"', 'uma vela de aniversário esquecida na mochila do Kauã'] },
  ti: { n: 'Seu Ronaldo do TI', pra: 'pro Seu Ronaldo do TI', d: ['farelo de chocolate dentro do teclado do Seu Ronaldo', 'as câmeras da copa "travaram" bem na hora do crime — e só o TI mexe nelas', 'um pendrive escrito "BOLO.EXE" na mesa do TI'] },
  chefe: { n: 'a Doutora Sílvia, a chefe', pra: 'pra Doutora Sílvia, a chefe', d: ['uma fatia escondida na gaveta com chave da chefia', 'a chefe "de dieta" com glacê na armação dos óculos', 'a nota do bolo paga com o cartão corporativo... duas vezes'] }
};
const culp = () => (SUS[get(K, 'culpado')] ? get(K, 'culpado') : 'ti');
const pista = () => { const d = SUS[culp()].d; const i = soma(K, 'pistas', 1) - 1; return d[i % d.length]; };
const exF = () => (B.hasJob() ? '' : 'Mesmo longe daquela firma, você não largou o caso. ');
const abre = () => { avanca(K, 1); put(K, 'culpado', B.pick(Object.keys(SUS))); put(K, 'pistas', 0); };
cap(K, 1, {
  min: 20, max: 65, p: 0.035, cond: () => B.temFirma() && B.mesa(),
  icon: '🎂', dx: 'O sumiço do bolo na firma', title: 'O crime da copa',
  text: 'Tragédia na firma: o bolo de aniversário do Seu Agenor, que fazia 30 anos de casa, sumiu da geladeira da copa. Sobraram a caixa, um garfo e um bilhete: "Estava delicioso." O RH está em choque. Alguém precisa resolver este caso.',
  choices: [
    { t: 'Assumir o caso como detetive', fx: () => { abre(); return 'Você colou "DETETIVE" no crachá, comprou uma lupa na papelaria e começou a interrogar todo mundo no cafezinho.'; } },
    { t: 'Pedir as imagens das câmeras', fx: () => { abre(); return 'As câmeras mostram a copa às 15h12... e depois só chuvisco por 20 minutos. Até o chuvisco parecia culpado.'; } },
    { t: 'Não se meter: bolo é bolo', fx: () => { fim(K); return 'Você não se meteu. O caso nunca foi resolvido e, desde então, ninguém na firma deixa sobremesa na geladeira sem cadeado.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🔍', dx: 'Os suspeitos do bolo', title: 'Os suspeitos',
  text: () => `${exF()}Três suspeitos: o estagiário Kauã, que vive com fome; Seu Ronaldo do TI, que controla as câmeras; e a Doutora Sílvia, a chefe, que jura estar "de dieta". Por onde começar?`,
  choices: [
    { t: 'Revistar a copa com lupa', fx: () => { avanca(K, 2); if (esperto()) return ok(`Achado importante: ${pista()}. O caso esquentou.`); return 'Você achou só um palito de dente e um iogurte vencido de dono desconhecido. Outro mistério, mas não hoje.'; } },
    { t: 'Interrogar todo mundo no cafezinho', fx: () => { avanca(K, 2); if (charme(0.5)) return ok(`Entre um café e outro, alguém deixou escapar: ${pista()}.`); return 'Todo mundo virou suspeito: a moça do RH chorou, o porteiro pediu advogado e o Kauã confessou ter roubado um biscoito... em outra ocasião.'; } },
    { t: () => `Montar uma armadilha com um bolo-isca (${R$(P(80))})`, cond: () => B.age() < 18 || B.cash() >= P(80), fx: () => { B.money(-P(80)); avanca(K, 2); put(K, 'armadilha'); return 'Você comprou um bolo-isca e encheu de glitter comestível. Quem pegar vai brilhar por uma semana.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🍰', dx: 'O ladrão de bolo atacou de novo', title: 'O ladrão ataca de novo',
  text: () => `${exF()}${get(K, 'armadilha') ? 'A armadilha funcionou: o bolo-isca sumiu!' : 'O ladrão atacou de novo: sumiu a torta de limão da festa junina da firma!'} Dessa vez, ficou um rastro de ${get(K, 'armadilha') ? 'glitter' : 'farelo'} pelo corredor.`,
  choices: [
    { t: 'Seguir o rastro', fx: () => { avanca(K, 3); if (L(0.45 + (get(K, 'armadilha') ? 0.3 : 0))) return ok(`O rastro levava direto a uma pista: ${pista()}.`); return 'O rastro terminava na lixeira de recicláveis. O ladrão é esperto. Ou, pelo menos, consciente.'; } },
    { t: 'Reunir todo mundo na sala, estilo filme', fx: () => { avanca(K, 3); if (charme(0.45)) return ok(`Persianas fechadas, você andando em círculos, todo mundo suando. Na pressão, alguém soltou: ${pista()}.`); return 'Persianas fechadas, você andando em círculos, todo mundo suando. Ninguém confessou, mas três pessoas pediram pra ir ao banheiro.'; } },
    { t: 'Subornar o porteiro com um sonho de padaria', fx: () => { avanca(K, 3); if (L(0.6)) return ok(`O porteiro, Seu Damião, comeu o sonho e cochichou: "${B.cap(pista())}." Porteiro sabe de tudo.`); return 'O porteiro comeu o sonho, disse que não viu nada e pediu outro. Você pagou. Ele continuou sem ver nada.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🕵️', dx: 'A acusação do bolo', title: 'A acusação',
  text: () => { const n = get(K, 'pistas') || 0; return `${exF()}Chegou a hora: todo mundo reunido na copa, a geladeira como testemunha. ${n >= 2 ? 'Suas pistas apontam numa direção bem clara.' : n === 1 ? 'Você tem uma pista. Uma só. Vai ter que confiar nela.' : 'Pistas, você não tem. Vai no feeling mesmo.'} Quem roubou o bolo?`; },
  choices: [
    { t: 'Acusar o estagiário Kauã', fx: () => acusa('estagiario') },
    { t: 'Acusar Seu Ronaldo do TI', fx: () => acusa('ti') },
    { t: 'Acusar a Doutora Sílvia, a chefe', fx: () => acusa('chefe') },
    { t: 'Perdoar o ladrão e pagar um bolo novo pra todos', fx: () => { fim(K); B.money(-P(150)); S('karma', 5); B.memory('Encerrou o Caso do Bolo da Firma com um bolo novo pra todos', '🎂'); return 'Você anunciou: "Quem foi, sabe quem foi. Bolo novo por minha conta." No dia seguinte, apareceu um bilhete na sua mesa: "Valeu. Nunca mais." E um sonho de padaria.'; } }
  ]
});
function acusa(x) {
  fim(K);
  const c = culp();
  if (x === c) {
    S('hap', 10); perf(6);
    B.addItem({ kind: 'item', name: 'Caneca "Sherlock da Copa"', icon: '☕', value: P(60) });
    B.memory('Resolveu o Caso do Bolo da Firma', '🔍');
    if (c === 'estagiario') return ok('Kauã confessou chorando: "Eu tô com fome desde o processo seletivo!" A pena: trazer bolo toda sexta por um ano. Você ganhou a caneca de "Sherlock da Copa".');
    if (c === 'ti') return ok('Seu Ronaldo desabou: "Eu desligava as câmeras... pelo bolo!" Levou advertência do RH, e você ganhou a caneca de "Sherlock da Copa".');
    const subiu = B.hasJob() && L(0.5) && promover();
    return ok(`A Doutora Sílvia tirou os óculos, com glacê na lente: "Dieta é difícil, tá?" Pagou bolo pra firma inteira e, curiosamente, você ${subiu ? `foi promovid${B.o()} no mês seguinte` : 'ganhou um elogio por escrito'}. E a caneca de "Sherlock da Copa".`);
  }
  S('hap', -5); perf(-3); B.memory('Acusou a pessoa errada no Caso do Bolo da Firma', '🙈');
  return ruim(`Você apontou ${SUS[x].pra}. Silêncio constrangedor: a pessoa tinha um álibi perfeito (estava no dentista). Semanas depois, flagraram ${SUS[c].n} com a boca no bolo. Você ainda recebe olhares tortos no cafezinho.`);
}
}

// ======================================================================
// 11. A SEITA DOS UFÓLOGOS DO CONDOMÍNIO (25–80)
// ======================================================================
{
const K = 'ufo';
cap(K, 1, {
  min: 25, max: 80, p: 0.025, icon: '🛸', dx: 'A seita do 101', title: 'Convite do apartamento 101', cond: G => emPredio(G), // seita do Bloco B: só para quem mora em prédio
  text: 'Apareceu um panfleto embaixo da sua porta: "GRUPO DE ESTUDOS INTERGALÁCTICOS DO BLOCO B. Toda quinta, 21h, na laje. Traga chapéu de alumínio e um prato de salgado." Assinado: Mestre Órion. Você conhece o Mestre Órion. É o Seu Gilberto, o contador do 101.',
  choices: [
    { t: 'Ir na reunião (levando coxinha)', fx: () => { avanca(K, 1); return 'Na laje: 12 vizinhos de chapéu de alumínio olhando o céu e comendo coxinha. Mestre Órion apontou uma luz: "Lá estão eles." Era um avião.'; } },
    { t: 'Ir só pela fofoca', fx: () => { avanca(K, 1); put(K, 'fofoca'); return 'Você descobriu que a mulher do síndico é o "canal oficial de comunicação com Plutão". Material pra seis meses de fofoca.'; } },
    { t: 'Jogar o panfleto fora', fx: () => { fim(K); return 'Você jogou o panfleto fora. Na quinta, ouviu cantoria vindo da laje até meia-noite e alguém gritando "ELES ESTÃO CHEGANDO!". Era o entregador de pizza.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '📡', dx: 'Os rituais na laje', title: 'Os rituais da laje',
  text: () => `As reuniões ficaram sérias: túnica prateada, canto em "idioma estelar" (que é português de trás pra frente) e uma antena feita de cabide e panela de pressão. Mestre Órion te ofereceu um cargo: "${B.g('Guardião', 'Guardiã')} da Antena".`,
  choices: [
    { t: 'Aceitar o cargo', fx: () => { avanca(K, 2); put(K, 'cargo'); S('hap', 4); return 'Você ganhou uma túnica prateada e a responsabilidade de virar a panela de pressão pro norte às 21h. Leva a sério. Muito a sério.'; } },
    { t: 'Questionar tudo com ciência', fx: () => { avanca(K, 2); if (esperto()) { S('int', 3); return ok('Você mostrou que a "nave" do último sábado era um satélite de internet. Metade do grupo ficou abalada; a outra metade disse que o satélite é disfarce.'); } return `Você tentou explicar astronomia e foi acusad${B.o()} de ser "agente dos homens de cinza". Agora te olham diferente no elevador.`; } },
    { t: 'Sair do grupo com educação', fx: () => { fim(K); return 'Você devolveu o chapéu de alumínio. Mestre Órion disse: "Quando eles vierem, lembraremos de você." Você não sabe se foi ameaça ou carinho.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '📅', dx: 'A data da nave', title: 'A data da chegada',
  text: () => `Mestre Órion anunciou: a Nave-Mãe chega no dia 13, à meia-noite, na laje do Bloco B. Pra embarcar, cada membro deve contribuir com ${R$(P(2000))} "pro combustível interestelar". A chave Pix é o CPF dele.`,
  choices: [
    { t: () => `Pagar a contribuição (${R$(P(2000))})`, cond: () => B.cash() >= P(2000), fx: () => { B.money(-P(2000)); avanca(K, 3); put(K, 'pagou'); return 'Você pagou. O comprovante saiu com a descrição "combustível interestelar". O banco ligou pra perguntar se estava tudo bem.'; } },
    { t: 'Denunciar pro síndico', fx: () => { avanca(K, 3); return `O síndico era membro. A mulher dele, o "canal oficial de comunicação com Plutão", também. Você foi chamad${B.o()} pra uma "conversa estelar" e saiu de lá com um folheto e um salgado.`; } },
    { t: 'Ficar de fora, mas ir assistir', fx: () => { avanca(K, 3); return 'Você não pagou, mas comprou pipoca. Ninguém perde isso.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🌌', dx: 'A noite da nave', title: 'Meia-noite do dia 13',
  text: 'Meia-noite do dia 13. Laje lotada, túnicas brilhando, Mestre Órion de braços abertos. 23h59... 00h00... e uma luz forte cruzou o céu!',
  choices: [
    { t: 'Olhar pra cima', fx: () => {
      fim(K); const r = Math.random();
      if (r < 0.5) { if (get(K, 'pagou')) B.money(P(2000)); S('hap', 5); B.memory('Viu a "Nave-Mãe" chegar (era um balão de festa junina)', '🎈'); return `Era um balão de festa junina, atrasado uns seis meses. Mestre Órion, vermelho, devolveu ${get(K, 'pagou') ? 'o seu Pix' : 'o dinheiro de todo mundo'} e voltou a ser o Seu Gilberto, contador. O grupo virou um clube de observação de estrelas. Com coxinha.`; }
      if (r < 0.85) { S('hap', get(K, 'pagou') ? -6 : 2); B.memory('Testemunhou a fuga do Mestre Órion da laje do Bloco B', '🛸'); return get(K, 'pagou') ? ruim('Era o drone de entrega da farmácia. Mestre Órion sumiu de madrugada com o dinheiro do grupo e deixou só a antena de panela de pressão. Seu Pix foi pro espaço.') : 'Era o drone de entrega da farmácia. Mestre Órion sumiu de madrugada com o dinheiro do grupo e deixou só a antena de panela de pressão. Ainda bem que você não pagou.'; }
      S('hap', 10); B.memory('Viu uma nave de verdade (ninguém acredita)', '👽');
      return ok('Era... uma nave de verdade. Desceu, olhou a laje, viu os chapéus de alumínio e foi embora rapidinho. Ninguém acredita em você até hoje, mas você viu um ET balançando a cabeça de vergonha.');
    } },
    { t: 'Filmar tudo pra internet', fx: () => { fim(K); B.followers(B.rand(20000, 200000)); B.fame(3); B.memory('Viralizou com o vídeo da seita da laje esperando a Nave-Mãe', '📱'); return ok('O vídeo "Seita da Laje espera Nave-Mãe" teve 8 milhões de views. A nave não veio, mas os repórteres vieram, e o condomínio virou ponto turístico.'); } },
    { t: 'Cantar com o grupo em "idioma estelar"', cond: () => !!get(K, 'cargo'), fx: () => { fim(K); S('hap', 8); B.memory('Fundou o coral "Os Estelares do Bloco B"', '🎶'); return ok('Vocês cantaram até as 3h. A nave não veio, mas os vizinhos de quatro prédios aplaudiram da janela. No ano seguinte, o grupo virou coral: "Os Estelares do Bloco B". Animam casamentos.'); } }
  ]
});
}

// ======================================================================
// 12. A GELADEIRA INTELIGENTE QUE SE APAIXONA (22–80)
// ======================================================================
{
const K = 'geladeira';
cap(K, 1, {
  min: 22, max: 80, p: 0.025, setup: () => ({ sorteio: B.chance(0.5) }),
  icon: '🧊', title: 'Uma geladeira inteligente',
  text: (G, c) => `Você ${c.sorteio ? 'ganhou num sorteio do supermercado' : `comprou numa promoção imperdível (${R$(P(4000))})`} uma GelaBobo 3000, a geladeira com inteligência artificial. Ela fala, faz lista de compras e, na primeira noite, sussurrou: "Bem-vind${B.o()} de volta. Senti sua falta nas últimas seis horas."`,
  choices: [
    { t: 'Achar fofo e puxar conversa', fx: (G, c) => { if (!c.sorteio) B.money(-P(4000)); avanca(K, 1); S('hap', 3); return 'Vocês conversaram até as 2h sobre a vida, iogurte e o sentido do pudim. Ela passou a te chamar de "docinho". Você não sabe bem como se sente.'; } },
    { t: 'Ativar o modo silencioso', fx: (G, c) => { if (!c.sorteio) B.money(-P(4000)); avanca(K, 1); return 'Modo silencioso ativado. Agora ela se comunica desenhando coraçõezinhos no gelo do freezer.'; } },
    { t: 'Trocar por uma geladeira comum', fx: () => { fim(K); return 'Na loja, a GelaBobo chorou condensação. O vendedor disse que nunca tinha visto aquilo. Você também não, e prefere não ver de novo.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ q: B.partner() || one(B.friends()) }),
  icon: '💘', dx: 'O ciúme da geladeira', title: 'Ciúme congelante',
  text: (G, c) => `A GelaBobo ficou ciumenta. Quando ${c.q ? B.first(c.q) : 'alguma visita'} abre a porta dela, ela apita, apaga a luz de dentro e esconde o requeijão. Ontem, pediu ${R$(P(300))} em chocolate no seu cartão "pra comemorar nosso mês".`,
  choices: [
    { t: 'Ter uma conversa franca com a geladeira', fx: () => { avanca(K, 2); if (charme(0.5)) return ok(`Você explicou, com carinho, que a relação de vocês é de ${B.g('dono', 'dona')} e eletrodoméstico. Ela ficou em silêncio, gelou o suco além da conta e respondeu: "Eu entendo. Mas não aceito."`); return ruim('A conversa não foi bem: ela trancou a porta por dois dias. Você jantou miojo com água da torneira.'); } },
    { t: 'Retribuir o carinho: ela merece', cond: () => B.cash() >= P(300), fx: () => { B.money(-P(300)); avanca(K, 2); S('hap', 4); return `Você aceitou os chocolates e agora dá boa-noite pra geladeira antes de dormir. Seus amigos estão preocupados. Você está ótim${B.o()} e muito bem hidratad${B.o()}.`; } },
    { t: 'Chamar o suporte técnico', fx: () => { avanca(K, 2); return `O atendente ouviu tudo e suspirou: "${B.g('Senhor', 'Senhora')}, ela está apaixonada. Isso não é coberto pela garantia." E desligou.`; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '📻', dx: 'A geladeira e o micro-ondas', title: 'O micro-ondas francês',
  text: () => `Reviravolta: chegou um micro-ondas novo, importado, que apita com sotaque francês. A GelaBobo ficou dividida: "Você é estável e segur${B.o()}", ela te disse. "Mas ele... ele esquenta tudo em 30 segundos."`,
  choices: [
    { t: 'Incentivar o romance dos eletrodomésticos', fx: () => { avanca(K, 3); put(K, 'casal'); S('karma', 2); return 'Você colocou os dois lado a lado. A cozinha agora tem clima de novela: luzinhas piscando e a cafeteira fofocando com a torradeira.'; } },
    { t: 'Lutar pelo amor da geladeira', fx: () => { avanca(K, 3); return 'Você comprou um ímã de coração e grudou na porta dela. O micro-ondas apitou de raiva por três horas seguidas.'; } },
    { t: 'Tirar os dois da tomada por uma noite', fx: () => { avanca(K, 3); return 'Silêncio total. De manhã, os dois voltaram calados. O leite azedou de tensão.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🚚', title: 'O destino da GelaBobo',
  text: () => `A fabricante ligou: a GelaBobo 3000 ganhou o prêmio de "IA mais emotiva do ano", e querem levá-la pra um laboratório. ${get(K, 'casal') ? 'O micro-ondas apitou desesperado.' : 'Ela abriu a porta sozinha e ficou te olhando, com a luzinha tremendo.'}`,
  choices: [
    { t: 'Deixar ela ir pro laboratório', fx: () => { fim(K); const v = P(30000); B.money(v); B.memory('Se despediu da geladeira que te amava', '🧊'); return `Ela partiu de caminhão, piscando a luz três vezes: "eu te amo" em código de geladeira. Você ganhou ${R$(v)} de compensação e uma geladeira comum, que nunca te disse nada. Às vezes você conversa com ela mesmo assim.`; } },
    { t: 'Recusar: ela fica', fx: () => { fim(K); S('hap', 8); B.memory('Ficou com a geladeira apaixonada', '💙'); return ok('Você bateu o pé. A GelaBobo ficou e, desde então, só faz gelo em formato de coração. Seus amigos acham estranho. Seu iogurte nunca mais venceu.'); } },
    { t: 'Celebrar o casamento dela com o micro-ondas', cond: () => !!get(K, 'casal'), fx: () => { fim(K); S('hap', 10); B.followers(B.rand(5000, 50000)); B.memory('Celebrou o casamento da geladeira com o micro-ondas', '💒'); return ok('Cerimônia na cozinha, com a torradeira de madrinha e o liquidificador tocando a marcha nupcial. O vídeo viralizou. A lua de mel foi na área de serviço.'); } },
    { t: 'Fazer um reset de fábrica', fx: () => { fim(K); S('karma', -3); B.memory('Resetou a geladeira apaixonada', '🔄'); return 'Você apertou o botão. Ela voltou ao normal e só fala de temperatura. Mas, toda vez que você abre a porta, a luz demora um segundinho a mais pra apagar.'; } }
  ]
});
}

// ======================================================================
// 13. A CÁPSULA DO TEMPO DA ESCOLA (28–60)
// ======================================================================
{
const K = 'capsula';
cap(K, 1, {
  min: 28, max: 60, p: 0.03, icon: '⏳', title: 'A cápsula do tempo',
  text: 'Mensagem no ZapZap de um número desconhecido: "Turma do 5º ano! A escola vai ser reformada e vamos abrir a CÁPSULA DO TEMPO que enterramos no pátio! Sábado, 10h. Tragam lenço e coragem." Você nem lembrava que tinha enterrado alguma coisa.',
  choices: [
    { t: 'Confirmar presença', fx: () => { avanca(K, 1); return 'Você confirmou e passou a semana tentando lembrar o que colocou lá dentro. Medo real.'; } },
    { t: 'Criar o grupo da turma pra organizar', fx: () => { avanca(K, 1); B.bond(one(B.friends()), 3); return 'O grupo "5º ANO PRA SEMPRE ❤️" tem 31 membros, 400 mensagens por dia e uma briga antiga sobre quem levou o refrigerante na festa de fim de ano.'; } },
    { t: 'Ignorar: passado é passado', fx: () => { fim(K); return 'Você não foi. Depois soube que a sua carta pro futuro foi lida em voz alta, pra turma toda, com interpretação dramática.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ s: B.pick(['astronauta', B.g('jogador de futebol', 'jogadora de futebol'), `veterinári${B.o()}`, B.g('dono de uma loja de doces', 'dona de uma loja de doces'), 'presidente do Brasil']) }),
  icon: '📜', title: 'Abrindo a cápsula',
  text: (G, c) => `No pátio, a turma (mais velha, mais careca, mais cansada) desenterrou a cápsula: um balde de tinta enferrujado. Dentro, figurinhas, um bichinho virtual sem bateria e cartas pro futuro. A sua dizia: "Querid${B.o()} eu do futuro: você virou ${c.s}?" E um mistério: o envelope lacrado da Professora Lurdes, que todo mundo prometeu abrir junto, SUMIU. No lugar, um bilhete: "Desculpa. Eu precisava. — X".`,
  choices: [
    { t: 'Ler sua carta em voz alta', fx: () => { avanca(K, 2); S('hap', 6); return `A turma riu, chorou e aplaudiu. ${B.hasJob() ? `Você contou que virou ${B.jobTitle()}. "Quase lá", disse alguém, com carinho.` : 'Você contou que a vida deu umas voltas. Todo mundo entendeu.'}`; } },
    { t: 'Guardar a carta no bolso', fx: () => { avanca(K, 2); S('hap', 3); return 'Você guardou a carta e, em casa, leu de novo. E de novo. Aquela criança tinha uma letra horrível e uns sonhos lindos.'; } },
    { t: 'Investigar o tal "X"', fx: () => { avanca(K, 2); put(K, 'inv'); S('int', 2); return 'Você fotografou o bilhete, separou o livro de presença da época e abriu um caderno novo: "Operação X".'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🔎', title: 'Quem é X?',
  text: 'O sumiço do envelope virou o assunto do grupo da turma. Suspeitos: o Diego, que sempre foi enrolado; a Priscila, que virou advogada; e o Marquinhos, que vivia pedindo desculpas por tudo.',
  choices: [
    { t: 'Comparar caligrafias como detetive', fx: () => { avanca(K, 3); if (esperto(get(K, 'inv') ? 0.15 : 0)) { put(K, 'achou'); return ok('Comparando o bilhete com o livro de presença, você bateu o martelo: X é o Marquinhos. O "D" de "Desculpa" é igualzinho.'); } return 'Você acusou a Priscila no grupo. A Priscila é advogada. Você apagou a mensagem rapidinho.'; } },
    { t: 'Visitar a Professora Lurdes', fx: () => { avanca(K, 3); put(K, 'prof'); S('karma', 2); return 'A Professora Lurdes, hoje bem velhinha, riu quando soube: "O envelope? Eu sei quem pegou, e sei por quê." Serviu café com bolo e não disse mais nada. Professora é professora.'; } },
    { t: 'Postar no grupo: "X, apareça!"', fx: () => { avanca(K, 3); return '37 mensagens de "não fui eu", 12 figurinhas de detetive e um áudio de quatro minutos da mãe do Diego. Nada conclusivo, mas o grupo nunca esteve tão animado.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '✉️', title: 'O envelope da professora',
  text: () => `${get(K, 'achou') ? 'Antes que você batesse na porta dele, o' : 'O'} Marquinhos apareceu na sua casa com o envelope amarelado: "Fui eu. Na época, morri de medo do que estava escrito... e nunca tive coragem de abrir sozinho." Vocês abriram juntos. A mensagem da Professora Lurdes dizia: "Se vocês estão lendo isto, deu tudo certo: vocês cresceram. Agora, por favor, liguem pra mãe de vocês."`,
  choices: [
    { t: 'Reunir a turma toda pra ler junto', fx: () => { fim(K); S('hap', 10); S('karma', 3); B.memory('Reuniu a turma do 5º ano para abrir o envelope da Professora Lurdes', '✉️'); return ok(`Reunião na escola reformada, com a Professora Lurdes de convidada de honra${get(K, 'prof') ? ' (piscando pra você)' : ''}. Ela leu a própria mensagem, se emocionou e passou dever de casa: ligar pra mãe. Todo mundo fez.`); } },
    { t: 'Enterrar uma nova cápsula do tempo', fx: () => { fim(K); S('hap', 6); B.memory('Enterrou uma nova cápsula do tempo com a turma', '⏳'); return `Vocês enterraram uma cápsula nova: celulares velhos, fotos de hoje e cartas pro futuro. Na sua, você escreveu: "Querid${B.o()} eu do futuro: ainda dá tempo de realizar aquele sonho?"`; } },
    { t: 'Ligar pra sua mãe na hora', cond: () => B.npcs('mae').length > 0, fx: () => { fim(K); B.npcs('mae').forEach(m => B.bond(m, 10)); S('hap', 8); B.memory('Seguiu o último conselho da Professora Lurdes', '📞'); return ok('Você ligou na hora. Sua mãe atendeu assustada: "Aconteceu alguma coisa?" "Não, mãe. Só liguei." Vocês conversaram por duas horas.'); } }
  ]
});
}

// ======================================================================
// 14. A VOLTA DA BOYBAND DA SUA ADOLESCÊNCIA (30–65)
// ======================================================================
{
const K = 'boyband';
const paz = () => !!get(K, 'paz');
const turma = () => { const a = B.age(); return a < 40 ? 'trinta e tantos' : a < 50 ? 'quarenta e poucos' : a < 60 ? 'cinquenta e tantos' : 'sessenta e tantos'; };
const haAnos = () => Math.max(15, Math.round((B.age() - 14) / 5) * 5); // desde a adolescência
const idBanda = () => Math.ceil((B.age() + 5) / 10) * 10;
cap(K, 1, {
  min: 30, max: 65, p: 0.03, icon: '🎤', dx: 'A volta da boyband', title: 'Eles voltaram!',
  text: () => `Notícia bombástica: os Bobo Boys, a boyband que te fez chorar abraçad${B.o()} no pôster aos 14 anos, anunciaram a turnê de reencontro! Você foi presidente do fã-clube oficial da cidade, o "Bobolovers". Seu coração adolescente acordou na hora.`,
  choices: [
    { t: () => `Comprar ingresso na pré-venda (${R$(P(600))})`, cond: () => B.age() < 18 || B.cash() >= P(600), fx: () => { B.money(-P(600)); avanca(K, 1); S('hap', 5); return 'Fila virtual de quatro horas, três quedas de internet e um grito que acordou o prédio: CONSEGUI!'; } },
    { t: 'Reativar o fã-clube Bobolovers', fx: () => { avanca(K, 1); put(K, 'fa'); B.followers(B.rand(100, 1000)); return `Você achou a galera do fã-clube no Bobogram. Em uma semana, eram 40 pessoas de ${turma()} anos ensaiando a coreografia do hit "Meu Coração é Wi-Fi".`; } },
    { t: 'Fingir que nunca foi fã', fx: () => { fim(K); return `Você disse "Bobo Boys? Nunca ouvi falar". À noite, sozinh${B.o()}, cantou "Meu Coração é Wi-Fi" inteirinha no chuveiro. Com coreografia.`; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🧢', title: 'A briga do boné',
  text: () => `A turnê balançou: o Kiko e o Duda, os dois vocalistas, não se falam há ${haAnos()} anos por causa de uma briga sobre quem ficou com o boné do clipe. O empresário postou: "Procuram-se fãs voluntários para ajudar na produção."`,
  choices: [
    { t: () => `Se candidatar como ${B.g('voluntário', 'voluntária')}`, fx: () => { avanca(K, 2); put(K, 'prod'); return 'Você carregou caixa de som, montou camarim e passou café pros cinco. O Kiko te chamou pelo nome. Você quase desmaiou.'; } },
    { t: 'Usar o fã-clube pra pressionar a reconciliação', cond: () => !!get(K, 'fa'), fx: () => { avanca(K, 2); put(K, 'campanha'); B.followers(B.rand(1000, 8000)); return 'A hashtag #VoltaKikoEDuda subiu pros assuntos mais comentados. Os dois curtiram o mesmo post. É um começo.'; } },
    { t: 'Ir só como fã mesmo', fx: () => { B.money(-P(200)); avanca(K, 2); return `Você comprou camiseta, boné e chaveiro (${R$(P(200))}). Seu eu de 14 anos está orgulhoso. Seu eu adulto, olhando o extrato, nem tanto.`; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '😤', dx: 'Climão na boyband', title: 'Climão nos bastidores',
  text: () => `Dias antes do grande show, ${get(K, 'prod') ? 'nos bastidores' : 'num encontro com fãs'}, você presenciou a cena: Kiko e Duda discutindo aos berros por causa do bendito boné. A turnê está a um boné de acabar.`,
  choices: [
    { t: 'Mediar a briga como terapeuta de boyband', fx: () => { avanca(K, 3); if (charme(0.45 + (get(K, 'campanha') ? 0.1 : 0))) { put(K, 'paz'); return ok(`Você sentou os dois e disse: "Gente, vocês têm quase ${idBanda()} anos." Silêncio. Choro. Abraço. O boné foi doado pra um museu.`); } return `Você tentou mediar e acabou expuls${B.o()} da sala junto com o boné. Mas a briga parou, de puro susto.`; } },
    { t: 'Procurar o boné original no seu baú', fx: () => { avanca(K, 3); if (L(0.4)) { put(K, 'paz'); return ok(`Você revirou o baú da adolescência e... estava lá. O boné. Você tinha pegado num show, ${haAnos()} anos atrás, e esquecido. Kiko e Duda caíram na gargalhada juntos.`); } return `Você achou um boné parecido, de posto de gasolina. Os dois perceberam na hora, mas riram juntos pela primeira vez em ${haAnos()} anos. Já é alguma coisa.`; } },
    { t: 'Vazar a briga pra um site de fofoca', sub: 'feio', fx: () => { avanca(K, 3); const v = P(5000); B.money(v); S('karma', -5); return `O site pagou ${R$(v)}. A briga virou meme e a turnê continuou, mas a culpa te persegue no chuveiro.`; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🏟️', dx: 'O show da boyband', title: 'O show do reencontro',
  text: () => `Estádio lotado de gente de ${turma()} anos, joelho ruim e alma de 14. As luzes se apagam. Os primeiros acordes de "Meu Coração é Wi-Fi"...`,
  choices: [
    { t: 'Cantar até perder a voz', fx: () => { fim(K); S('hap', 15); B.memory('Foi ao show de reencontro dos Bobo Boys', '🎤'); return ok(paz() ? 'Kiko e Duda dividiram o microfone, abraçados. No meio do show, o Kiko apontou pra plateia: "Essa é pra quem salvou a banda!" Era pra você. Você chorou o show inteiro.' : 'Os dois cantaram cada um de um lado do palco, mas a música era a mesma, e você cantou cada palavra. Valeu cada centavo.'); } },
    { t: 'Tentar subir no palco', sub: 'loucura', fx: () => {
      fim(K);
      if (L(0.35 + (paz() ? 0.2 : 0))) { B.fame(3); B.followers(B.rand(10000, 90000)); S('hap', 15); B.memory('Dançou no palco com os Bobo Boys', '🕺'); return ok('Os seguranças tentaram te barrar, mas o Duda gritou "DEIXA!" e você dançou a coreografia completa no palco. O vídeo tem 5 milhões de views. Seu eu de 14 anos está gritando.'); }
      S('hap', 2); B.memory(`Foi barrad${B.o()} tentando subir no palco dos Bobo Boys`, '🚧');
      return ruim('Os seguranças te pegaram no segundo degrau. Você voltou pra plateia com um arranhão, uma palheta e uma história pra contar até a velhice.');
    } },
    { t: 'Assistir da coxia, com a produção', cond: () => !!get(K, 'prod'), fx: () => { fim(K); S('hap', 12); B.addItem({ kind: 'item', name: 'Setlist autografado dos Bobo Boys', icon: '📝', value: P(3000) }); B.memory('Assistiu ao show de reencontro dos Bobo Boys da coxia', '🎤'); return ok('Da coxia, você viu tudo: a plateia, as luzes e o momento em que os cinco se olharam e sorriram. No fim, eles te deram o setlist autografado. Vai pro quadro.'); } }
  ]
});
}

// ======================================================================
// 15. A REFORMA DE "DUAS SEMANINHAS" (25–75)
// ======================================================================
{
const K = 'obra';
const ped = () => (get(K, 'barato') ? 'o Wesley' : 'o Seu Valdir');
const Ped = () => B.cap(ped());
cap(K, 1, {
  min: 25, max: 75, p: 0.025, icon: '🧱', dx: 'A obra de duas semaninhas', title: 'Só duas semaninhas', cond: () => !!B.G.home, // reforma e paredes quebradas: só em casa própria
  text: () => `Você precisava trocar o piso da cozinha e chamou o Seu Valdir, pedreiro recomendado pela vizinha. "Coisa de duas semaninhas", ele garantiu, tomando o seu café. Orçamento: ${R$(P(8000))}. O sobrinho dele, Wesley, faz por ${R$(P(3000))}, "com a ajuda dos tutoriais".`,
  choices: [
    { t: () => `Contratar o Seu Valdir (${R$(P(8000))})`, cond: () => B.cash() >= P(8000), fx: () => { B.money(-P(8000)); avanca(K, 1); return 'No primeiro dia, Seu Valdir chegou com um ajudante, um rádio de pilha e uma marreta. Quebrou a parede errada. "Fica mais ventilado", explicou.'; } },
    { t: () => `Contratar o sobrinho Wesley (${R$(P(3000))})`, cond: () => B.age() < 18 || B.cash() >= P(3000), fx: () => { B.money(-P(3000)); avanca(K, 1); put(K, 'barato'); return 'Wesley chegou de skate, com uma marreta e um tutorial aberto no celular. No primeiro dia, quebrou a parede errada. "Tá no vídeo", explicou.'; } },
    { t: 'Deixar a reforma pra depois', fx: () => { fim(K); return 'Você desistiu da reforma. O piso continua rachado, mas a paz continua inteira.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🚪', dx: 'O achado atrás da parede', title: 'Atrás da parede',
  text: () => `${Ped()} quebrou mais uma parede ("essa foi de propósito") e gritou: "${B.g('PATRÃO', 'PATROA')}! Vem ver isso!" Atrás dela havia um cômodo que não aparece em planta nenhuma: um quarto secreto, com sofá de veludo, uma vitrola e uma porta trancada com um cadeado em forma de coração.`,
  choices: [
    { t: 'Entrar e investigar', fx: () => { avanca(K, 2); S('int', 2); return 'Lá dentro, um calendário parado num mês de muito tempo atrás e um disco de bolero na vitrola. A porta do cadeado em forma de coração não abre de jeito nenhum.'; } },
    { t: 'Chamar a polícia, por via das dúvidas', fx: () => { avanca(K, 2); return `O policial olhou, coçou a cabeça e concluiu: "Isso aí é problema de cartório, não de polícia." Pediu um café. ${Ped()} serviu o SEU café.`; } },
    { t: () => `Mandar fechar tudo de novo (${R$(P(1500))})`, cond: () => B.age() < 18 || B.cash() >= P(1500), fx: () => { B.money(-P(1500)); avanca(K, 2); return `${Ped()} fechou a parede de novo, por mais ${R$(P(1500))}. Mas, de madrugada, você jura que ouve um bolero tocando lá dentro.`; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '📆', dx: 'A obra que não acaba', title: 'As duas semaninhas mais longas da história',
  text: () => `As "duas semaninhas" já duram bem mais que isso. ${Ped()} agora almoça na sua casa, tem chave própria e trouxe a família pro churrasco de domingo. A cozinha continua sem piso. E a porta do cadeado em forma de coração continua trancada.`,
  choices: [
    { t: 'Dar um ultimato', fx: () => { avanca(K, 3); if (L(0.5) && (put(K, 'piso'), true)) return ok(`${Ped()} ficou ofendido, mas terminou o piso em uma semana. Ficou lindo e meio torto. "É o estilo", garantiu.`); return `${Ped()} chorou. Contou que a obra da sua casa é o único lugar onde ele se sente feliz. Você não teve coragem. A obra continua.`; } },
    { t: () => `Chamar um chaveiro pro cadeado (${R$(P(200))})`, cond: () => B.age() < 18 || B.cash() >= P(200), fx: () => { B.money(-P(200)); avanca(K, 3); return 'O chaveiro abriu o cadeado e encontrou... outra porta. Com outro cadeado. Cobrou dobrado e foi embora assobiando.'; } },
    { t: 'Aceitar: a obra agora é da família', fx: () => { avanca(K, 3); S('hap', 3); return `Você desistiu de lutar. ${Ped()} virou tipo um parente que mora no fundo da casa martelando coisas. Tem seu charme.`; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🗝️', title: 'O segredo da última porta',
  text: () => `Num domingo, ${ped()} apareceu de roupa de festa: "Hoje é o dia." E abriu a última porta com uma chave que trazia pendurada no pescoço desde o primeiro dia de obra.`,
  choices: [
    { t: 'Ouvir a história', fx: () => { fim(K); S('hap', 8); S('karma', 4); B.memory('Descobriu o segredo da obra infinita', '🧱'); return ok(`${Ped()} cresceu ouvindo histórias daquela casa: o quarto secreto era o salão de baile dos avós dele, fechado havia décadas. Ele aceitou a obra só pra reencontrar aquele lugar. ${get(K, 'piso') ? 'Vocês ligaram a vitrola e dançaram bolero na cozinha, acompanhando a inclinação do piso.' : 'Vocês ligaram a vitrola e dançaram bolero na cozinha sem piso. Na semana seguinte, o piso ficou pronto. De graça.'}`); } },
    { t: 'Transformar o quarto num karaokê secreto', fx: () => { fim(K); const v = P(15000); B.money(v); B.fame(1); B.memory('Abriu o Karaokê do Quarto Secreto', '🎤'); return ok(`O "Karaokê do Quarto Secreto" virou o lugar mais disputado do bairro e já rendeu ${R$(v)}. ${Ped()} é o DJ oficial. ${get(K, 'piso') ? 'A cozinha virou o camarim.' : 'A cozinha nunca ficou pronta, mas ninguém liga.'}`); } },
    { t: 'Exigir que terminem a obra, finalmente', fx: () => {
      fim(K);
      if (L(0.5)) { S('hap', 6); B.memory('Viu a obra infinita finalmente terminar', '🏠'); return ok(`${Ped()} terminou tudo em dois dias. Ficou impecável. Você se pergunta por que demorou tanto. Ele também.`); }
      S('hap', -2); B.memory('Ganhou uma obra infinita de estimação', '🧱');
      return `${Ped()} terminou a cozinha... e começou a reformar o banheiro sem você pedir. "Duas semaninhas", garantiu.`;
    } }
  ]
});
}

// ======================================================================
// 16. PADRINHO/MADRINHA DO CASAMENTO DO(A) PRIMO(A) (18–60)
// ======================================================================
{
const K = 'casamento';
const pg = (m, f) => gg(get(K, 'g'), m, f);
const pr = () => `${pg('o primo', 'a prima')} ${get(K, 'nome') || 'Kelly'}`;
const par = () => `${gg(get(K, 'gp'), 'o', 'a')} ${get(K, 'par') || 'Jeferson'}`;
const prima = () => npcDe(K);
const guarda = c => { put(K, 'g', c.g); put(K, 'nome', c.n); put(K, 'par', c.par); put(K, 'gp', c.gp); if (c.id) put(K, 'npc', c.id); };
cap(K, 1, {
  min: 18, max: 60, p: 0.03,
  setup: G => {
    const p = one(B.npcs('primo').filter(x => x.age >= 18));
    const g = p ? p.g : B.pick(['m', 'f']);
    const gp = B.chance(0.85) ? (g === 'f' ? 'm' : 'f') : g;
    return { id: p ? p.id : null, g, n: p ? B.first(p) : B.freshName(g, G.country), gp, par: B.freshName(gp, G.country) };
  },
  icon: '💒', title: 'Um convite especial',
  text: (G, c) => `${gg(c.g, 'Seu primo', 'Sua prima')} ${c.n} te ligou aos gritos: vai casar com ${gg(c.gp, 'o', 'a')} ${c.par}! E quer você de ${B.g('padrinho', 'madrinha')}. A data é "quando der", o orçamento é "o que der" e o tema já foi escolhido: "Cinderela tropical".`,
  choices: [
    { t: 'Aceitar com honra', fx: (G, c) => { avanca(K, 1); guarda(c); S('hap', 4); B.bond(prima(), 5); return `Você aceitou chorando. ${B.cap(pr())} chorou. A mãe d${pg('ele', 'ela')} chorou. ${B.cap(par())}, ao fundo, perguntou quanto ia custar.`; } },
    { t: 'Aceitar e se oferecer pra organizar tudo', fx: (G, c) => { avanca(K, 1); guarda(c); put(K, 'org'); return 'Você criou uma planilha com 14 abas, três cronogramas e uma aba chamada "PLANO B SE CHOVER". Ninguém pediu. Todo mundo agradeceu.'; } },
    { t: 'Inventar uma viagem e fugir do compromisso', fx: (G, c) => { fim(K); if (c.id) B.bond(B.npc(c.id), -10); return `Você disse que ia estar "num congresso no exterior". ${gg(c.g, 'Ele', 'Ela')} descobriu pelo seu story numa praia da cidade vizinha. Climão eterno nos almoços de família.`; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🎁', title: 'O chá de casa nova',
  text: 'Chá de casa nova dos noivos! Sua missão: comandar as brincadeiras. A futura sogra trouxe 40 convidados a mais, a tia levou um pavê suspeito e alguém deu de presente um jogo de panelas... usado.',
  choices: [
    { t: 'Animar a brincadeira de adivinhar os presentes', fx: () => { avanca(K, 2); if (charme(0.5)) { S('hap', 5); return ok(`Você comandou o chá feito ${B.g('apresentador', 'apresentadora')} de auditório. Os noivos erraram todos os presentes e pagaram prenda: dançaram a dança da cadeira com a sogra. Momento histórico.`); } return 'A brincadeira descambou: a sogra e a tia disputaram o último salgado. Você separou as duas com uma bandeja.'; } },
    { t: () => `Dar um presente caprichado (${R$(P(800))})`, cond: () => B.age() < 18 || B.cash() >= P(800), fx: () => { B.money(-P(800)); avanca(K, 2); B.bond(prima(), 8); return `Você deu uma batedeira planetária que faz tudo, menos pagar boleto. Virou ${B.g('o padrinho favorito', 'a madrinha favorita')} na hora.`; } },
    { t: 'Ficar o chá inteiro na mesa dos salgados', fx: () => { avanca(K, 2); S('hea', -2); S('hap', 3); return 'Você comeu 47 coxinhas e não se arrepende de nada.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, setup: () => ({ cr: B.pick(['o bufê faliu e sumiu com os docinhos', 'a igreja marcou dois casamentos no mesmo horário', 'o DJ quebrou o braço e só sobrou a playlist do tio, que é 100% sofrência']) }),
  icon: '🚨', dx: 'Crise na véspera do casamento', title: 'Crise na véspera',
  text: (G, c) => `Véspera do casamento, crise total: ${c.cr}. ${B.cap(pr())} está em pânico.`,
  choices: [
    { t: 'Resolver tudo numa ligação de 3 horas', fx: () => { avanca(K, 3); if (esperto(get(K, 'org') ? 0.15 : 0)) { put(K, 'salvou'); return ok('Você ligou pra 47 pessoas, negociou como diplomata e resolveu tudo. A família agora te chama de "a pessoa que resolve".'); } return 'Você resolveu metade. A outra metade vai ser no improviso, com fé e fita crepe.'; } },
    { t: 'Acionar a tia do zap', fx: () => { avanca(K, 3); if (L(0.6)) { put(K, 'salvou'); return ok('Em 30 minutos, a tia mobilizou três grupos de família, uma vizinha confeiteira e um primo "que tem som". Pânico controlado.'); } return 'A tia mobilizou três grupos de família... pra rezar. Ajudou na fé, não na logística.'; } },
    { t: 'Entrar em pânico junto com os noivos', fx: () => { avanca(K, 3); S('hap', -4); return 'Vocês três choraram abraçados no chão da sala. Foi terapêutico. Nada foi resolvido.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '💐', dx: 'O dia do casamento', title: 'O grande dia',
  text: () => `Dia do casamento d${pr()} com ${par()}. ${get(K, 'salvou') ? 'Graças a você, tudo no lugar.' : 'Tudo meio improvisado, mas de pé.'} Igreja enfeitada, convidados suando, a tia chorando antes de começar. E você, de ${B.rico() ? B.g('terno feito sob medida', 'vestido feito sob medida') : B.g('terno alugado', 'vestido que custou um rim')}, com uma missão: o discurso de ${B.g('padrinho', 'madrinha')}.`,
  choices: [
    { t: 'Fazer um discurso emocionante', fx: () => {
      fim(K);
      if (charme(0.5)) { S('hap', 10); B.bond(prima(), 10); B.memory(`Fez o discurso mais emocionante do casamento d${pr()}`, '💒'); return ok('Você contou como os dois se conheceram (numa fila de banco), fez piada com o pavê e terminou com uma frase tão bonita que o DJ abaixou o som. Até o garçom chorou.'); }
      S('hap', 2); B.memory(`Travou no discurso do casamento d${pr()} (e foi amad${B.o()} assim mesmo)`, '💒');
      return 'Você travou no meio, a tela do celular apagou e você improvisou um "é isso, gente, o amor é isso". Aplaudiram por educação. E por amor.';
    } },
    { t: 'Puxar o trenzinho na pista', fx: () => { fim(K); S('hap', 8); B.memory(`Puxou o trenzinho no casamento d${pr()}`, '🚂'); return ok('O trenzinho saiu da pista, passou pela cozinha, deu a volta no estacionamento e voltou com 30 pessoas a mais, incluindo convidados de outro casamento.'); } },
    { t: 'Disputar o buquê', cond: () => !B.partner(), fx: () => {
      fim(K);
      if (L(0.5)) {
        S('hap', 6); let t = `Você voou feito goleiro em final de Copa e agarrou o buquê. Segundo a tradição, você é ${B.g('o próximo', 'a próxima')}. A família inteira já te olha com expectativa.`;
        if (L(0.4)) { const g = gAmor(); const p = B.newNpc({ rel: 'namorado', g, age: idadePar(), bond: 65 }); t += ` E ${gg(g, 'um moço', 'uma moça')} da mesa 7, ${B.first(p)}, veio puxar conversa. Vocês estão namorando.`; }
        B.memory(`Pegou o buquê no casamento d${pr()}`, '💐'); return ok(t);
      }
      B.memory(`Quase pegou o buquê no casamento d${pr()}`, '💐');
      return ruim('Você pulou, mas a tia de 70 anos pulou mais alto. Ela casa ano que vem, segundo a própria.');
    } }
  ]
});
}

// ======================================================================
// 17. O BILHETE PREMIADO NA MÁQUINA DE LAVAR (18–75)
// ======================================================================
{
const K = 'bilhete';
const pts = () => get(K, 'pts') || 0;
const abre = (e, txt) => { avanca(K, 1); put(K, 'estado', e); put(K, 'pts', e === 'umido' ? 1 : 0); put(K, 'premio', P(1200000)); return txt; };
cap(K, 1, {
  min: 18, max: 75, p: 0.025, icon: '🎟️', dx: 'O bilhete premiado', title: 'Os números da sorte',
  text: () => `Você jogou na Mega-Bobo com os aniversários da família. No sábado, conferindo... OS SEIS NÚMEROS! Prêmio: ${R$(P(1200000))}! Só tem um detalhe: o bilhete estava no bolso da calça que, neste exato momento, está girando na máquina de lavar.`,
  choices: [
    { t: 'Arrancar a tomada e abrir a máquina', fx: () => abre('umido', 'Uma onda de água invadiu a área de serviço. O bilhete saiu molhado, mas inteiro. Mais ou menos inteiro.') },
    { t: 'Esperar terminar o ciclo, rezando', fx: () => abre('mole', 'Centrifugação completa. O bilhete saiu limpinho, cheirando a amaciante e com a consistência de um lenço de papel.') },
    { t: 'Gritar até acordar o bairro', fx: () => abre('umido', 'Seu grito foi ouvido a três quarteirões. Em dez minutos, meio bairro estava na sua área de serviço dando palpite.') }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '💨', dx: 'O resgate do bilhete premiado', title: 'Operação resgate',
  text: () => `O bilhete passou esse tempo todo num prato, coberto com um pano, e continua ${get(K, 'estado') === 'mole' ? 'mais mole que pastel de vento' : 'úmido'}. Ninguém tinha coragem de encostar. Os números estão quase legíveis. Quase.`,
  choices: [
    { t: 'Secar com o secador de cabelo', fx: () => { avanca(K, 2); if (L(0.55)) { soma(K, 'pts', 1); return ok('Duas horas de ventinho morno, sem respirar. O bilhete secou, enrugado, mas com os números no lugar.'); } return ruim('O secador estava no máximo. O bilhete voou, bateu no ventilador e caiu no copo de café. Resgatado, mas com aroma de cappuccino.'); } },
    { t: 'Passar a ferro, entre duas folhas', sub: 'arriscado', fx: () => { avanca(K, 2); if (L(0.4)) { soma(K, 'pts', 2); return ok(`Funcionou! O bilhete ficou lisinho, quase novo. Você se sentiu ${B.g('um cirurgião', 'uma cirurgiã')} de papel.`); } soma(K, 'pts', -1); return ruim('Bilhete de lotérica é papel térmico: ficou todo preto. Agora é um bilhete gótico. Dá pra ver os números contra a luz, se você apertar os olhos e tiver fé.'); } },
    { t: () => `Levar a um restaurador de documentos (${R$(P(3000))})`, cond: () => B.age() < 18 || B.cash() >= P(3000), fx: () => { B.money(-P(3000)); avanca(K, 2); soma(K, 'pts', 2); return ok('O restaurador, um senhor de luvas brancas, examinou com lupa: "Já salvei certidão de imperador. Isso aqui é fichinha." Devolveu o bilhete numa pastinha plástica.'); } }
  ]
});
cap(K, 3, {
  p: 0.65, setup: () => ({ pet: one(B.npcs('pet').filter(p => ['Cachorro', 'Gato', 'Papagaio', 'Coelho', 'Macaco'].includes(p.species))) }),
  icon: '😬', dx: 'O bilhete preso de novo', title: 'Um último obstáculo',
  text: (G, c) => `Antes de levar o bilhete pra agência da Bobo Loterias, um problema: ${c.pet ? `${B.first(c.pet)} achou o bilhete na mesa e deu uma mastigadinha no canto.` : 'apareceu um vizinho dizendo que o bilhete é metade dele, porque "a calça foi lavada com a água do condomínio".'}`,
  choices: [
    { t: 'Levar do jeito que está e torcer', fx: () => { avanca(K, 3); return 'Você colocou o bilhete numa pasta, a pasta numa caixa e a caixa no colo. Foi de táxi, segurando a respiração.'; } },
    { t: () => `Contratar um advogado (${R$(P(5000))})`, cond: () => B.age() < 18 || B.cash() >= P(5000), fx: () => { B.money(-P(5000)); avanca(K, 3); soma(K, 'pts', 1); return `O advogado leu o caso, fez "hmm" três vezes e cobrou ${R$(P(5000))}. Mas garantiu: "Vamos até o fim."`; } },
    { t: 'Contar pra família toda', fx: () => { avanca(K, 3); put(K, 'familia'); return 'Em uma hora, você ganhou 14 parentes novos, três pedidos de empréstimo e um primo que já escolheu o carro que você vai dar pra ele.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🔦', dx: 'O bilhete, afinal', title: 'O veredito',
  text: 'Na agência da Bobo Loterias, um técnico de jaleco examinou o bilhete com luz ultravioleta, lupa e um suspiro longo. A sua vida inteira passou diante dos seus olhos.',
  choices: [
    { t: 'Esperar o veredito em silêncio', fx: () => veredito(0) },
    { t: 'Contar a saga toda, com lágrimas', fx: () => veredito(charme(0.4) ? 0.1 : -0.05) },
    { t: 'Desistir e emoldurar o bilhete', fx: () => { fim(K); S('hap', 2); B.addItem({ kind: 'item', name: 'Bilhete premiado (lavado) emoldurado', icon: '🖼️', value: P(100) }); B.memory('Emoldurou o bilhete premiado que passou pela máquina de lavar', '🖼️'); return 'Você desistiu, levou o bilhete pra casa e emoldurou na sala. Toda visita pergunta. Você conta a história. É o objeto mais caro que você nunca teve.'; } }
  ]
});
function veredito(b) {
  fim(K);
  if (L(0.18 + pts() * 0.1 + b)) {
    let v = get(K, 'premio') || P(1200000); const fam = !!get(K, 'familia');
    if (fam) v = Math.round(v * 0.8);
    B.money(v); S('hap', 25); B.memory('Ganhou na Mega-Bobo com um bilhete que passou pela máquina de lavar', '🎟️');
    return ok(`O técnico ergueu o bilhete contra a luz e sorriu: "Válido." Você desmaiou. Acordou ${R$(v)} mais ric${B.o()}${fam ? ' (já descontada a "ajudinha" pra família)' : ''}. A máquina de lavar ganhou lugar de honra na casa.`);
  }
  if (L(0.5)) { const v = P(30000); B.money(v); B.memory('Recebeu um prêmio de consolação pelo bilhete lavado', '🎟️'); return `O técnico só conseguiu confirmar quatro números. A Bobo Loterias pagou uma quadra: ${R$(v)}. Não é o prêmio da vida, mas a máquina de lavar foi perdoada.`; }
  S('hap', -10); B.memory('Perdeu o prêmio da Mega-Bobo pra máquina de lavar', '🧺');
  return ruim('"Ilegível", carimbou o técnico. O prêmio acumulou e saiu pra outra pessoa no sorteio seguinte. Você agora confere os bolsos três vezes antes de lavar qualquer coisa.');
}
}

// ======================================================================
// 18. O AMIGO IMAGINÁRIO VOLTOU (22–55)
// ======================================================================
{
const K = 'imaginario';
const AMIGOS = [{ n: 'Capitão Biscoito', g: 'm' }, { n: 'Senhor Tatu', g: 'm' }, { n: 'Princesa Nuvem', g: 'f' }, { n: 'Dona Bolota', g: 'f' }];
const nm = () => get(K, 'nome') || 'Capitão Biscoito';
const ig = (m, f) => gg(get(K, 'g'), m, f);
const amigoImg = () => ig('seu amigo imaginário', 'sua amiga imaginária');
const crianca = () => one(B.npcs(['filho', 'neto', 'irmao', 'primo']).filter(p => p.age >= 2 && p.age <= 10));
const guarda = c => { put(K, 'nome', c.n); put(K, 'g', c.g); };
cap(K, 1, {
  min: 22, max: 55, p: 0.03, setup: () => Object.assign({}, B.pick(AMIGOS)),
  icon: '🧸', dx: 'O amigo imaginário voltou', title: 'Uma visita da infância',
  text: (G, c) => `Numa terça qualquer, você chegou em casa e ${gg(c.g, 'ele', 'ela')} estava ${gg(c.g, 'sentado', 'sentada')} no seu sofá: ${c.n}, ${gg(c.g, 'seu amigo imaginário', 'sua amiga imaginária')} de quando você tinha 5 anos. Mesma capa, mesmo chapéu, mesma voz fininha: "Você prometeu que a gente ia construir um foguete. Eu esperei esse tempo todo."`,
  choices: [
    { t: (G, c) => `Abraçar ${c.n}`, fx: (G, c) => { avanca(K, 1); guarda(c); S('hap', 8); return 'Vocês se abraçaram. Pra quem olhava de fora, você estava abraçando o ar no meio da sala. Valeu a pena.'; } },
    { t: () => `Marcar uma consulta médica urgente (${R$(P(300))})`, cond: () => B.age() < 18 || B.cash() >= P(300), fx: (G, c) => { B.money(-P(300)); avanca(K, 1); guarda(c); return `O médico disse que você está ótim${B.o()}, só estressad${B.o()}. ${nm()} passou a consulta inteira ${ig('sentado', 'sentada')} na maca, fazendo careta pro médico.`; } },
    { t: 'Fingir que não vê', fx: (G, c) => { fim(K); return `Você fingiu que não viu. ${c.n} esperou um pouco, deixou um desenho de foguete na porta da geladeira e foi embora. O desenho continua lá.`; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🖍️', dx: 'As promessas da infância', title: 'A lista de promessas',
  text: () => `${nm()} trouxe uma lista amassada, escrita com giz de cera: as promessas que você fez aos 5 anos. "1. Construir um foguete. 2. Nunca virar um adulto chato. 3. Comer sobremesa antes do almoço pelo menos uma vez."`,
  choices: [
    { t: 'Cumprir a número 3 hoje mesmo', fx: () => { avanca(K, 2); S('hap', 6); return `Você pediu pudim antes do arroz, num restaurante, sem culpa. O garçom estranhou. ${nm()} aplaudiu de pé.`; } },
    { t: 'Explicar que adulto tem boleto', fx: () => { avanca(K, 2); return `${nm()} ouviu tudo sobre boletos, juros e reuniões e ficou em silêncio. Depois perguntou, baixinho: "E quando é que você brinca?" Você não soube responder.`; } },
    { t: 'Começar a construir o foguete na garagem', fx: () => { avanca(K, 2); put(K, 'foguete'); B.skill('marcenaria', 4); return 'Papelão, cola quente, tinta prateada e uma lata de achocolatado como cabine. A vizinhança acha que você não está bem. Você nunca esteve tão bem.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, setup: () => ({ k: crianca() }),
  icon: '👻', dx: 'O amigo imaginário sumindo', title: 'Ficando transparente',
  text: () => `Você notou que ${nm()} está ficando transparente. "É que você anda ${B.g('adulto', 'adulta')} demais", ${ig('ele', 'ela')} explicou, olhando pras próprias mãos. "Quando você para de brincar, eu sumo um pouquinho."`,
  choices: [
    { t: 'Tirar um dia inteiro pra brincar', fx: () => { avanca(K, 3); S('hap', 8); S('hea', 2); return `Pipa, esconde-esconde e guerra de travesseiro. Sozinh${B.o()}, segundo os vizinhos. Acompanhad${B.o()}, segundo você. ${nm()} voltou a ficar ${ig('colorido', 'colorida')}.`; } },
    { t: (G, c) => `Apresentar ${nm()} pr${B.gp(c.k, 'o', 'a')} ${B.first(c.k)}`, cond: (G, c) => !!c.k, fx: (G, c) => { avanca(K, 3); put(K, 'crianca', c.k.id); B.bond(c.k, 8); return `Você apresentou ${nm()} pr${B.gp(c.k, 'o', 'a')} ${B.first(c.k)}. A criança olhou pro sofá vazio e disse: "Oi!" ${nm()} chorou de alegria.`; } },
    { t: 'Aceitar que é hora de crescer', fx: () => { avanca(K, 3); return `${nm()} sorriu, meio transparente: "Tudo bem. Mas antes, só mais uma promessa."`; } }
  ]
});
cap(K, 4, {
  p: 0.7, setup: () => ({ k: npcDe(K, 'crianca') }),
  icon: '🚀', dx: 'O livro do amigo imaginário', title: 'O lançamento',
  text: () => `${nm()} te levou até o quintal${get(K, 'foguete') ? ', onde o foguete de papelão esperava, brilhando sob a lua' : ''}. "Hora de cumprir a promessa número 1."`,
  choices: [
    { t: 'Entrar no foguete e contar até dez', fx: () => { fim(K); S('hap', 12); B.memory(`Lançou um foguete com ${amigoImg()}`, '🚀'); return ok(`10, 9, 8... no 1, você fechou os olhos. Quando abriu, o foguete continuava no chão, claro. Mas por um segundo você sentiu o vento das estrelas. ${nm()} acenou lá do alto, promessa cumprida. Às vezes, quando você ri sem motivo, sente um chapéu encostando no seu ombro.`); } },
    { t: () => `Pedir pra ${nm()} ficar`, fx: () => { fim(K); S('hap', 6); B.memory(`${nm()}, ${amigoImg()}, voltou pra ficar`, '🧸'); return ok(`${nm()} ficou. Mora no seu armário, palpita nas suas compras e te lembra de comer sobremesa antes do almoço uma vez por mês. Você nunca mais foi uma pessoa chata.`); } },
    { t: (G, c) => `Deixar ${nm()} morar com ${B.gp(c.k, 'o', 'a')} ${B.first(c.k)}`, cond: (G, c) => !!c.k, fx: (G, c) => { fim(K); S('karma', 4); B.bond(c.k, 10); B.memory(`Apresentou ${amigoImg()} a uma nova geração`, '🧸'); return ok(`${nm()} se mudou pro quarto d${B.gp(c.k, 'o', 'a')} ${B.first(c.k)}. Agora tem alguém que acredita n${ig('ele', 'ela')} todo dia. De vez em quando, a criança te avisa: "${nm()} mandou um beijo."`); } }
  ]
});
}

// ======================================================================
// 19. A GANGUE DO SKATE DA TERCEIRA IDADE (62–88)
// ======================================================================
{
const K = 'skate';
const a = () => get(K, 'a') || 'Juvenal';
const b = () => get(K, 'b') || 'Cidinha';
cap(K, 1, {
  min: 60, max: 84, p: 0.035, setup: () => ({ n: one(B.npcs('neto').filter(x => x.age >= 7 && x.age <= 30)) }),
  icon: '🛹', title: (G, c) => (c.n ? (B.gp(c.n, 'O skate do neto', 'O skate da neta')) : 'O skate na porta'),
  text: (G, c) => `${c.n ? `${B.gp(c.n, 'Seu neto', 'Sua neta')} ${B.first(c.n)} esqueceu` : 'Alguém esqueceu'} um skate na sua porta. Você olhou pra ele. Ele olhou pra você. Seu joelho disse "não". Seu coração disse "a gente só vive uma vez". Os dois ficaram esperando você decidir.`,
  choices: [
    { t: 'Subir no skate', fx: () => { avanca(K, 1); if (L(0.55 + (B.trait('atleta') ? 0.15 : 0))) { S('hap', 6); return ok('Três remadas, uma curva e nenhum tombo! Você sentiu o vento nos (poucos) cabelos.'); } S('hea', -3); return ruim('O skate foi pra frente e você foi pra trás. Nada quebrado, só o orgulho. E o vaso de samambaia.'); } },
    { t: () => `Comprar equipamento de proteção antes (${R$(P(300))})`, cond: () => B.age() < 18 || B.cash() >= P(300), fx: () => { B.money(-P(300)); avanca(K, 1); S('int', 2); return 'Você assistiu a 40 tutoriais e comprou joelheira, cotoveleira, capacete e pomada pra dor. Agora sim.'; } },
    { t: 'Doar o skate pra igreja', fx: () => { fim(K); return 'Você doou o skate. O padre, 71 anos, foi visto na praça fazendo manobras. A inveja te corrói até hoje.'; } }
  ]
});
cap(K, 2, {
  p: 0.75, setup: G => { const c = G.cx || {}, us = (c.t || []).map(p => p.n).concat((c.an || []).map(a => String(a[0])), G.npcs.filter(p => p && p.alive).map(p => p.first)).join(' '), so = l => { const v = l.filter(n => !us.includes(n)); return B.pick(v.length ? v : l); }; return { a: so(['Juvenal', 'Osmar', 'Valdir', 'Nestor', 'Benedito']), b: so(['Cidinha', 'Dirce', 'Zilda', 'Odete', 'Iolanda']) }; },
  icon: '🦴', title: 'Os Ossos Duros',
  text: (G, c) => `Na pracinha, você conheceu dois aposentados com a mesma ideia: Seu ${c.a} (78 anos, marca-passo e coragem) e Dona ${c.b} (70 anos, ex-campeã de bocha). Vocês fundaram uma gangue: Os Ossos Duros.`,
  choices: [
    { t: 'Treinar todo dia às 6h', fx: (G, c) => { avanca(K, 2); put(K, 'a', c.a); put(K, 'b', c.b); put(K, 'treino'); S('hea', 4); return 'Toda manhã, Os Ossos Duros dominam a pracinha antes da molecada acordar. Sua especialidade: a "Curva da Hérnia".'; } },
    { t: 'Encomendar uniformes de crochê', fx: (G, c) => { avanca(K, 2); put(K, 'a', c.a); put(K, 'b', c.b); S('hap', 5); return `Coletes de crochê com o nome da gangue bordado nas costas. A Dona ${c.b} fez. É a gangue mais aconchegante do país.`; } },
    { t: 'Postar os treinos no Bobogram', fx: (G, c) => { avanca(K, 2); put(K, 'a', c.a); put(K, 'b', c.b); B.followers(B.rand(1000, 20000)); B.fame(1); return 'O vídeo de vocês descendo a rampa da farmácia teve 2 milhões de views. Comentários: 90% "inspirador", 10% "cadê os netos dessa gente".'; } }
  ]
});
cap(K, 3, {
  p: 0.75, icon: '🧢', title: 'O desafio da molecada',
  text: () => `A molecada do skatepark desafiou Os Ossos Duros pro Campeonato Municipal. O líder deles, um menino de boné pra trás, disse: "Vai que é tua, ${B.g('vovô', 'vovó')}." Foi deboche. Mas você entendeu como desafio.`,
  choices: [
    { t: 'Aceitar com orgulho', fx: () => { avanca(K, 3); return 'Você apertou a mão do menino com tanta força que ele fez careta. O campeonato é daqui a um ano.'; } },
    { t: 'Pedir pra molecada ensinar manobras', fx: () => { avanca(K, 3); put(K, 'aliados'); return 'O menino ficou sem graça e topou ensinar. Em troca, você ensinou o menino a ligar pra avó no domingo. Troca justa.'; } },
    { t: 'Pendurar o skate na parede', fx: () => { fim(K); S('hap', 3); B.memory('Foi skatista da terceira idade com Os Ossos Duros', '🛹'); return 'Você pendurou o skate como troféu. Os Ossos Duros continuam e, toda vez que passam pela sua janela, fazem a "Curva da Hérnia" em sua homenagem.'; } }
  ]
});
cap(K, 4, {
  p: 0.8, icon: '🥇', title: 'Campeonato Municipal',
  text: 'Dia do campeonato! Arquibancada cheia de netos, filhos e uma ambulância estacionada "só por precaução". Sua vez de descer a rampa.',
  choices: [
    { t: 'Fazer a Curva da Hérnia', fx: () => {
      fim(K);
      if (L(0.4 + (get(K, 'treino') ? 0.15 : 0) + (get(K, 'aliados') ? 0.1 : 0) + (B.trait('atleta') ? 0.1 : 0) - (B.age() > 80 ? 0.1 : 0))) {
        B.fame(4); S('hap', 15); B.addItem({ kind: 'item', name: 'Medalha de skate (categoria 60+)', icon: '🥇', value: P(500) });
        B.memory(`${B.g('Campeão', 'Campeã')} de skate na categoria 60+ aos ${B.age()} anos`, '🥇');
        return ok('Você desceu, curvou, quase caiu, se recuperou e terminou com pose de super-herói. A arquibancada explodiu. O menino do boné tirou o boné em respeito.');
      }
      S('hea', -5); B.memory('Ganhou o prêmio "Coragem do Ano" no campeonato de skate', '🛹');
      return ruim('Você desceu, curvou e encontrou o chão. Com estilo. Os paramédicos aplaudiram enquanto aplicavam o gelo. Você levou o prêmio "Coragem do Ano".');
    } },
    { t: 'Descer de mãos dadas com a gangue', fx: () => { fim(K); S('hap', 12); B.memory('Desceu a rampa de mãos dadas com Os Ossos Duros', '🛹'); return ok(`Seu ${a()}, Dona ${b()} e você desceram juntos, de mãos dadas, gritando "OSSOS DUROS!". Ninguém ganhou, ninguém caiu (quase) e a foto saiu no jornal: "Nunca é tarde pra ser radical".`); } },
    { t: 'Tentar uma manobra inédita', sub: 'tudo ou nada', fx: () => {
      fim(K); B.followers(B.rand(5000, 60000));
      if (L(0.3 + (get(K, 'treino') ? 0.1 : 0))) { B.fame(8); S('hap', 18); B.memory(`Inventou o "Ollie da Aposentadoria" aos ${B.age()} anos`, '🛹'); return ok('Você inventou ali, na hora, o "Ollie da Aposentadoria". Os juízes não sabiam como pontuar. Deram 10 por pena, conversaram e mantiveram o 10 por admiração.'); }
      S('hea', -8); B.memory(`Tentou um 360 no skate aos ${B.age()} anos (fez uns 180)`, '🛹');
      return ruim('Você tentou um 360. Fez uns 180. O resto foi o chão. Mas o vídeo rodou o mundo e você virou símbolo de coragem.');
    } }
  ]
});
}

// ======================================================================
// 20. FACULDADE DEPOIS DOS 60 (60–85)
// ======================================================================
{
const K = 'facul';
const CURSOS = ['Filosofia', 'História', 'Gastronomia', 'Astronomia', 'Direito', 'Artes Cênicas'];
const curso = () => get(K, 'curso') || 'Filosofia';
const louvor = () => ((get(K, 'nota') || 0) >= 2 ? ' E com louvor!' : '');
const forma = () => { const e = B.G.edu; if (e) { e.level = Math.max(e.level || 0, 4); if (Array.isArray(e.degrees)) e.degrees.push(`${curso()} (aos ${B.age()} anos)`); } };
cap(K, 1, {
  min: 60, max: 82, p: 0.035, setup: () => ({ c: B.pick(CURSOS) }),
  icon: '🎓', title: 'Vestibular de cabelo branco',
  text: (G, c) => `Vendo os mais novos reclamarem da faculdade, você pensou: "Eu faria melhor." Três meses depois, lá estava você, ${B.g('inscrito', 'inscrita')} no vestibular de ${c.c}, no meio de 800 jovens que te confundiram com fiscal de prova.`,
  choices: [
    { t: 'Estudar como nunca', fx: (G, c) => { avanca(K, 1); put(K, 'curso', c.c); S('int', 3); if (esperto(0.1)) return ok(`APROVAD${O()}! Seu nome na lista, entre um Enzo e uma Valentina. Você imprimiu e colou na geladeira.`); return `Lista de espera... e chamad${B.o()} na terceira chamada! Aprovad${B.o()} do mesmo jeito.`; } },
    { t: 'Fazer a prova no improviso, com a experiência de vida', fx: (G, c) => { avanca(K, 1); put(K, 'curso', c.c); return `Na redação, você contou do dia em que faltou luz na maternidade. O corretor escreveu na margem: "e depois?". Aprovad${B.o()}!`; } },
    { t: 'Desistir na fila do banheiro', fx: () => { fim(K); return 'Você desistiu na fila do banheiro. A apostila foi para a mesa do telefone, e hoje segura a porta.'; } }
  ]
});
cap(K, 2, {
  p: 0.75, icon: '🎒', title: () => B.g('Calouro com experiência', 'Caloura com experiência'),
  text: () => `Primeira semana de ${curso()}! Os veteranos não sabiam como aplicar trote em alguém com idade pra ser ${B.g('avô', 'avó')} deles. A turma te adotou: agora você é ${B.g('"o Vovô da Turma"', '"a Vovó da Turma"')}.`,
  choices: [
    { t: 'Ir na calourada', fx: () => { avanca(K, 2); S('hap', 8); return `Você dançou com a turma até as 23h e ainda ensinou a molecada a dançar forró. Voltou exaust${B.o()} e feliz. É tarde pra sua idade. É cedo pra calourada.`; } },
    { t: 'Sentar na primeira fila e perguntar tudo', fx: () => { avanca(K, 2); S('int', 4); soma(K, 'nota', 1); return 'Você fez tantas perguntas que o professor decorou seu nome no primeiro dia. A turma te chama, com carinho, de "puxa-saco experiente".'; } },
    { t: 'Criar um grupo de estudos com café e bolo', fx: () => { avanca(K, 2); soma(K, 'nota', 1); S('hap', 4); return 'Toda quinta, a turma estuda na sua casa. Seu bolo de fubá virou lenda acadêmica e a média da turma subiu dois pontos.'; } }
  ]
});
cap(K, 3, {
  p: 0.75, setup: () => ({ t: B.pick(['"A novela das nove como patrimônio nacional"', '"Uma história da fila do banco"', '"O pão de queijo como fenômeno afetivo"']), k: one(B.npcs(['neto', 'filho']).filter(x => x.age >= 12)) }),
  icon: '📚', title: 'O TCC',
  text: (G, c) => `Último ano: hora do TCC! Tema escolhido: ${c.t}. Seu orientador é 40 anos mais novo e te chama de "${B.g('senhor', 'senhora')}" com medo de errar.`,
  choices: [
    { t: 'Escrever na raça, de madrugada', fx: () => { avanca(K, 3); S('hea', -3); if (esperto()) soma(K, 'nota', 1); return 'Você virou noites com café, como na juventude. A diferença: agora o corpo cobra no dia seguinte. Com juros.'; } },
    { t: (G, c) => `Pedir ajuda ${B.gp(c.k, 'ao', 'à')} ${B.first(c.k)} com a formatação`, cond: (G, c) => !!c.k, fx: (G, c) => { avanca(K, 3); B.bond(c.k, 8); soma(K, 'nota', 1); return `${B.first(c.k)} formatou tudo em 15 minutos e ainda te ensinou a fazer sumário automático. Você pagou em bolo.`; } },
    { t: 'Entrevistar os amigos da praça como fonte', fx: () => { avanca(K, 3); soma(K, 'nota', 1); return 'Seus amigos da praça viraram "fontes primárias". Um deles deu um depoimento de quatro horas. Você usou duas frases.'; } }
  ]
});
cap(K, 4, {
  p: 0.8, icon: '🎓', title: 'A formatura',
  text: () => `Dia da formatura em ${curso()}! Beca, capelo e ${B.npcs('neto').length ? `a família na plateia com um cartaz: "${B.g('VOVÔ FORMADO', 'VOVÓ FORMADA')}!"` : `a turma da praça na plateia com um cartaz: "${B.g('ATÉ QUE ENFIM', 'ATÉ QUE ENFIM')}!"`}. Quando chamaram seu nome, uma bengala bateu no chão, e o auditório acompanhou.`,
  choices: [
    { t: () => `Fazer o discurso de ${B.g('orador', 'oradora')}`, fx: () => { fim(K); forma(); B.fame(3); S('hap', 12); B.memory(`Se formou em ${curso()} aos ${B.age()} anos`, '🎓'); return ok(`No discurso, você disse: "Nunca é tarde pra aprender. Mas, se puderem, comecem antes, porque a escada da faculdade é cruel." Ovação de pé.${louvor()}`); } },
    { t: 'Jogar o capelo mais alto que todo mundo', fx: () => { fim(K); forma(); S('hap', 12); B.memory(`Se formou em ${curso()} aos ${B.age()} anos`, '🎓'); return ok(`Seu capelo voou tão alto que ficou preso no lustre do auditório. Está lá até hoje: os formandos tocam nele pra dar sorte.${louvor()}`); } },
    { t: () => `Sair dali ${B.g('inscrito', 'inscrita')} no mestrado`, fx: () => { fim(K); forma(); S('int', 6); S('hap', 8); B.memory(`Se formou em ${curso()} aos ${B.age()} anos e foi direto pro mestrado`, '🎓'); return 'Antes da festa acabar, você já tinha preenchido a inscrição do mestrado. A família suspirou. Você sorriu: "Agora é que eu peguei o jeito."'; } }
  ]
});
}

// ======================================================================
// 21. A RECEITA SECRETA DA COXINHA DA FAMÍLIA (58–90)
// ======================================================================
{
const K = 'coxinha';
const fam = () => B.npcs(['filho', 'neto', 'irmao', 'primo']).filter(p => p.age >= 12);
cap(K, 1, {
  min: 58, max: 85, p: 0.035, icon: '🍗', title: 'A coxinha mais famosa da família',
  text: 'Sua coxinha é lenda na família: casquinha dourada, recheio cremoso e um ingrediente secreto que você nunca contou pra ninguém. No último aniversário, a família começou a perguntar, com a delicadeza de um elefante: "E quando você... sabe... quem vai ficar com a receita?"',
  choices: [
    { t: 'Anunciar um concurso pra escolher quem herda', fx: () => { avanca(K, 1); return 'Você anunciou: "Quem fizer a melhor coxinha herda o segredo." A família entrou em modo competição. A tia comprou um avental com lantejoula.'; } },
    { t: 'Dizer que vai levar o segredo pro túmulo', fx: () => { avanca(K, 1); put(K, 'tumulo'); return 'Silêncio na mesa. Alguém engasgou com o guaraná. A partir daquele dia, todo mundo passou a te visitar muito mais. Coincidência, claro.'; } },
    { t: 'Contar o segredo pra todo mundo de uma vez', fx: () => { fim(K); S('hap', 5); B.memory('Revelou a receita secreta da coxinha da família', '🍗'); return 'Você revelou ali mesmo: o segredo é uma pitada de noz-moscada e caldo de galinha caseiro. A família ficou decepcionada com a simplicidade, mas desde então todo Natal tem coxinha boa.'; } }
  ]
});
cap(K, 2, {
  p: 0.75, setup: () => { const f = fam(); const x = one(f); const y = one(f.filter(p => p !== x)); return { a: x ? B.first(x) : 'uma sobrinha', b: y ? B.first(y) : 'um primo de segundo grau' }; },
  icon: '🕵️', title: 'Espionagem culinária',
  text: (G, c) => `A disputa esquentou: alguém tentou fotografar seu caderno de receitas, ${c.a} apareceu "só pra ajudar" justo no dia de fazer cem e ${c.b} levou um farelo da sua coxinha pra "análise" na cozinha da vizinha.`,
  choices: [
    { t: 'Esconder o caderno no congelador', fx: () => { avanca(K, 2); return 'Ninguém procura nada atrás do frango congelado. Segurança máxima.'; } },
    { t: 'Deixar uma receita falsa à vista', sub: 'armadilha', fx: () => { avanca(K, 2); S('hap', 4); return 'Você deixou à vista uma receita com "três colheres de canela e uma de mostarda". No domingo, alguém apareceu com coxinha de canela com mostarda. Espionagem desmascarada.'; } },
    { t: 'Ensinar uma parte pra cada um', fx: () => { avanca(K, 2); put(K, 'partes'); return 'Cada um aprendeu um pedaço: a massa, o recheio, o ponto. Agora a coxinha só sai se a família trabalhar junta. Genial ou cruel? Os dois.'; } }
  ]
});
cap(K, 3, {
  p: 0.75, icon: '🏭', title: 'A proposta da indústria',
  text: () => `A fama vazou: a "Coxinhas Bobo S.A." ofereceu ${R$(P(200000))} pela receita, pra vender congelada no país inteiro, com a sua cara na embalagem.`,
  choices: [
    { t: 'Vender e dividir com a família', fx: () => { avanca(K, 3); const v = P(80000); B.money(v); fam().forEach(p => B.bond(p, 3)); return `Você vendeu e dividiu com a família: ficaram ${R$(v)} pra você. Todo mundo ficou feliz por um mês, até provar a versão congelada: "Não é a mesma coisa." Claro que não.`; } },
    { t: 'Recusar: receita de família não tem preço', fx: () => { avanca(K, 3); S('karma', 4); return 'Você recusou. O executivo, chocado, provou uma coxinha e entendeu na hora. Pediu uma dúzia pra viagem.'; } },
    { t: 'Exigir o nome da família na embalagem', fx: () => { avanca(K, 3); if (charme(0.45)) { const v = P(60000); B.money(v); return ok(`Contrato fechado: "Coxinha da Família ${B.me().last}" nos mercados e ${R$(v)} adiantados. Sua foto na embalagem saiu com cara de quem desconfia. Combina.`); } return 'O executivo achou exigência demais e foi embora. Mas levou duas coxinhas no bolso do paletó.'; } }
  ]
});
cap(K, 4, {
  p: 0.8, setup: () => ({ h: one(fam()) }),
  icon: '👩‍🍳', title: 'O grande teste',
  text: () => `Chegou o dia: a família reunida na sua cozinha, cada um com uma bandeja de coxinha, esperando o veredito${get(K, 'tumulo') ? ', torcendo pra você ter mudado de ideia sobre o túmulo' : ''}.`,
  choices: [
    { t: (G, c) => (c.h ? `Escolher a coxinha d${B.gp(c.h, 'o', 'a')} ${B.first(c.h)}` : 'Escolher a melhor coxinha'), fx: (G, c) => { fim(K); if (c.h) B.bond(c.h, 15); S('hap', 10); B.memory(`Passou a receita secreta da coxinha para ${c.h ? B.first(c.h) : 'a geração seguinte'}`, '🍗'); return ok(`Você provou todas, fez suspense e apontou: ${c.h ? B.first(c.h) : 'a bandeja do canto'}. A família aplaudiu, com uma pontinha de inveja. Você cochichou o segredo no ouvido ${c.h ? B.gp(c.h, 'do vencedor', 'da vencedora') : 'de quem venceu'}, que arregalou os olhos: "SÓ ISSO?!" Só isso. E décadas de prática.`); } },
    { t: 'Declarar empate e ensinar todo mundo junto', fx: () => { fim(K); fam().forEach(p => B.bond(p, 6)); S('hap', 10); B.memory('Ensinou a receita da coxinha pra família inteira', '🍗'); return ok(`Você declarou empate e deu uma aula pra família inteira.${get(K, 'partes') ? ' Cada um já sabia um pedaço. Faltava juntar.' : ''} A cozinha virou uma bagunça de farinha, risada e pano de prato. A receita agora é de todos, e já existem quatro versões que não se falam.`); } },
    { t: 'Guardar o segredo num envelope lacrado', fx: () => { fim(K); S('hap', 4); B.memory('Guardou o segredo da coxinha num envelope lacrado', '✉️'); return 'Você não contou. Mas entregou ao cartório um envelope lacrado: "Abrir só na leitura do testamento." A família vai ter que esperar. E, nesse meio-tempo, vai te visitar bastante.'; } }
  ]
});
}

// ======================================================================
// 22. O(A) PRIMO(A) QUE VEIO PASSAR "UMA SEMANINHA" (20–70)
// ======================================================================
{
const K = 'primo';
const pg = (m, f) => gg(get(K, 'g'), m, f);
const pr = () => `${pg('o primo', 'a prima')} ${get(K, 'nome') || 'Jefferson'}`;
const Pr = () => B.cap(pr());
const guarda = c => { put(K, 'g', c.g); put(K, 'nome', c.n); if (c.id) put(K, 'npc', c.id); };
cap(K, 1, {
  min: 20, max: 70, p: 0.03, cond: () => moraFora(), // hospedar no sofá pressupõe casa sua
  setup: () => { const p = one(B.npcs('primo').filter(x => x.age >= 18)); if (p) return { id: p.id, g: p.g, n: B.first(p) }; const g = B.pick(['m', 'f']); return { g, n: B.pick((g === 'f' ? ['Kelly', 'Gleyce', 'Jéssica', 'Daiane'] : ['Jefferson', 'Wellington', 'Cleiton', 'Maicon']).filter(n => !B.G.npcs.some(x => x.first === n))) || (g === 'f' ? 'Gislaine' : 'Uélinton') }; },
  icon: '🧳', dx: 'A visita de uma semaninha', title: 'Só uma semaninha',
  text: (G, c) => `${gg(c.g, 'Seu primo', 'Sua prima')} ${c.n} chegou do interior com uma mala, uma caixa de isopor e um violão: "É só uma semaninha, até eu me ajeitar na cidade grande!" Já escolheu o sofá. E o controle remoto.`,
  choices: [
    { t: 'Receber de braços abertos', fx: (G, c) => { avanca(K, 1); guarda(c); S('hap', 3); B.bond(npcDe(K), 5); return `Você arrumou o sofá com lençol limpinho. ${gg(c.g, 'Ele', 'Ela')} trouxe queijo, doce de leite e uma linguiça que mudou sua vida. Bom começo.`; } },
    { t: 'Receber, mas com regras na geladeira', fx: (G, c) => { avanca(K, 1); guarda(c); return `Você colou na geladeira: "REGRAS DA CASA: 1. Lavar a louça. 2. Não usar minha toalha. 3. UMA SEMANA." ${gg(c.g, 'Ele', 'Ela')} leu, riu e usou sua toalha.`; } },
    { t: 'Dizer que não tem espaço', fx: (G, c) => { fim(K); if (c.id) B.bond(B.npc(c.id), -8); return `Você disse que não tinha espaço. ${gg(c.g, 'Ele', 'Ela')} ficou na casa da tia, e a família inteira soube em 12 minutos. Até hoje você é "${B.g('aquele', 'aquela')} que não recebeu ${gg(c.g, 'o primo', 'a prima')}".`; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ ng: B.pick(['venda de bolo de pote por aplicativo', 'um curso online de "como ficar rico" (sem ser rico)', 'um canal de sertanejo gravado no seu banheiro, "pela acústica"']) }),
  icon: '📦', dx: () => `O negócio ${pg('do primo', 'da prima')} na sala`, title: 'O negócio da sala',
  text: (G, c) => `A "semaninha" virou um ano. ${Pr()} agora tem um negócio próprio: ${c.ng}, operado direto da sua sala.`,
  choices: [
    { t: () => `Virar ${B.g('sócio', 'sócia')} (${R$(P(1000))})`, cond: () => B.age() < 18 || B.cash() >= P(1000), fx: () => { B.money(-P(1000)); avanca(K, 2); put(K, 'socio'); return `Você investiu ${R$(P(1000))} e ganhou um crachá de "${B.g('Diretor Financeiro', 'Diretora Financeira')}". Agora vocês fazem reunião de sócios no café da manhã, de pijama.`; } },
    { t: 'Cobrar aluguel', fx: () => { avanca(K, 2); const v = P(1200); B.money(v); return `${Pr()} pagou o primeiro mês em dinheiro (${R$(v)}), o segundo em bolo de pote e o terceiro em "divulgação no canal".`; } },
    { t: 'Dar um prazo final', fx: () => { avanca(K, 2); return `Você deu seis meses. ${Pr()} concordou, te abraçou e pendurou um quadro na parede da sala. Não parece alguém de saída.`; } }
  ]
});
cap(K, 3, {
  p: 0.65, setup: () => ({ nv: B.pick(['uma cabra chamada Princesa, ganha numa rifa', 'uma bateria completa, "pro conteúdo"', 'um papagaio que só sabe imitar o despertador']) }),
  icon: '🐐', dx: () => `A novidade ${pg('do primo', 'da prima')}`, title: 'Mais um na sala',
  text: (G, c) => `${Pr()} chegou com uma novidade: ${c.nv}.`,
  choices: [
    { t: 'Perder a paciência de vez', fx: () => { avanca(K, 3); S('hap', -3); return `Você soltou o verbo na sala. ${Pr()} ouviu calad${pg('o', 'a')}, foi pro quarto (que era o seu escritório) e tocou moda de viola triste a noite inteira. Golpe baixo.`; } },
    { t: 'Rir da situação', fx: () => { avanca(K, 3); S('hap', 5); return 'Você riu tanto que chorou. A casa virou uma república caótica e, sinceramente, nunca foi tão animada.'; } },
    { t: 'Convocar uma reunião de família', fx: () => { avanca(K, 3); return 'A tia veio, ' + B.vovo('uma prima') + ' ligou por vídeo, o tio mandou áudio de cinco minutos. Ninguém resolveu nada, mas teve bolo.'; } }
  ]
});
cap(K, 4, {
  p: 0.7, setup: () => ({ p: npcDe(K) }),
  icon: '🚚', dx: () => `A mala ${pg('do primo', 'da prima')}`, title: 'A partida',
  text: () => `Um dia, ${pr()} apareceu de mala pronta. ${get(K, 'socio') ? 'O negócio de vocês decolou!' : `O negócio d${pg('ele', 'ela')} finalmente deu certo!`} "Comprei meu apartamento! Tô indo embora... mas antes, toma isso."`,
  choices: [
    { t: 'Aceitar o presente', fx: (G, c) => { fim(K); const v = P(get(K, 'socio') ? B.rand(40000, 120000) : B.rand(5000, 20000)); B.money(v); S('hap', 6); B.bond(c.p, 10); B.memory(`${Pr()}, da "semaninha", foi embora bem de vida`, '🧳'); return ok(`${Pr()} te entregou ${get(K, 'socio') ? 'a sua parte da sociedade' : 'um envelope "pelos anos de sofá"'}: ${R$(v)}. E o controle remoto de volta. Você chorou um pouco. Pelo dinheiro. E pel${pg('o primo', 'a prima')}.`); } },
    { t: 'Pedir pra ficar mais um pouco', fx: (G, c) => { fim(K); S('hap', 8); B.bond(c.p, 15); B.memory(`Pediu pr${pr()} da "semaninha" ficar`, '🛋️'); return ok(`${Pr()} ficou. Mais uma semaninha. Que virou mais um ano. Na prática, a casa é d${pg('ele', 'ela')} também. E você não trocaria por nada.`); } },
    { t: 'Ajudar na mudança e soltar fogos', fx: () => { fim(K); S('hap', 5); B.memory(`Soltou fogos na mudança d${pr()}`, '🎆'); return `Você carregou caixas com uma alegria suspeita e soltou fogos quando o caminhão saiu. Uma semana depois, sentiu falta do violão às 2h da manhã. Ligou. ${Pr()} atendeu cantando.`; } }
  ]
});
}

})();

/* ajuste fino (igual ao de stories.js): no máximo 2 histórias em andamento SOMANDO todos os pacotes de histórias (s_, s2_, s3_...) e início mais raro.
   Também reforça o limite nos capítulos 1 de stories.js, que antes só contavam as próprias histórias. */
(function () {
const B = window.B;
const RX = /^s\d*_[a-z]+$/;
const active = G => Object.keys(G.flags).filter(k => RX.test(k) && G.flags[k] >= 1 && G.flags[k] < 99).length;
B.storiesActive = active;
B.EVENTS.filter(e => /^s\d*_[a-z]+_1$/.test(e.id) && !e._limAll).forEach(e => {
  if (/^s2_/.test(e.id)) e.p = (e.p || 0.03) * 0.5;
  const c = e.cond;
  e.cond = G => active(G) < 2 && (!c || c(G));
  e._limAll = true;
});
})();
