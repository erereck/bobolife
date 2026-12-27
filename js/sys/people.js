/* BoboLife — pessoas: família, amigos, amor, Bobinder, casamento, filhos e pets */
'use strict';
(function () {
const B = window.B;
const P = B.sys.people = {};
const UI = () => B.ui;

const FAMILY = ['mae', 'pai', 'padrasto', 'irmao', 'avo', 'tio', 'primo', 'filho', 'neto', 'enteado', 'sogro', 'sobrinho', 'cunhado', 'genro', 'afilhado'];
const LOVE = ['namorado', 'noivo', 'conjuge', 'amante'];
const isPartner = p => ['namorado', 'noivo', 'conjuge'].includes(p.rel);
P.prefG = () => { const me = B.me(); if (me.orient === 'g') return me.g; if (me.orient === 'b') return B.chance(0.5) ? 'm' : 'f'; return me.g === 'm' ? 'f' : 'm'; };
const bondWord = (v, p) => { const f = p && p.g === 'f' && B.me().g === 'f'; return v > 85 ? 'inseparáveis' : v > 65 ? (f ? 'próximas' : 'próximos') : v > 45 ? 'de boa' : v > 25 ? 'distantes' : (f ? 'quase inimigas' : 'quase inimigos'); };
const charm = () => (B.trait('carismatico') ? 1.3 : 1) * (B.trait('timido') ? 0.8 : 1);

// ---------- ciclo anual ----------
B.on('year', G => {
  const a = G.me.age;
  const mom = B.npcs('mae')[0];
  // irmãos mais novos
  if (a <= 12 && mom && !mom.away && mom.age < 42 && B.chance(0.08) && !G.prison && !G.flags.parentsDivorced) {
    const dad = B.npcs('pai').find(p => !p.away);
    const b = B.newNpc({ rel: 'irmao', age: 0, last: G.me.last, av: B.mixAv(mom.av, dad ? dad.av : null), bond: B.rand(40, 80) });
    B.log(`Sua mãe teve ${B.gp(b, 'um menino', 'uma menina')}! Você ganhou ${B.gp(b, 'um irmãozinho', 'uma irmãzinha')}: ${b.first}.`, 'good');
  }
  // pais se divorciam
  const pa = B.parents().filter(p => !p.away);
  if (pa.length === 2 && a < 18 && !G.flags.parentsDivorced && B.chance(0.02)) {
    G.flags.parentsDivorced = true;
    B.log('Seus pais se divorciaram. O Natal agora vai ser em duas casas.', 'bad'); B.stat('hap', -15);
  }
  // relacionamentos amorosos
  const pt = B.partner();
  if (pt) {
    pt.together = (pt.together || 0) + 1;
    if (pt.bond < 18 && B.chance(0.45)) {
      if (pt.rel === 'conjuge') P.divorce(pt, true);
      else { B.log(`${B.first(pt)} terminou com você. "Não é você, sou eu." (Era você.)`, 'bad'); pt.rel = 'ex'; B.stat('hap', -12); }
    } else if (pt.rel === 'namorado' && pt.bond > 75 && pt.together >= 2 && a >= 18 && !G.prison && !(G.space && G.space.away) && B.chance(0.18)) {
      B.popup({
        av: pt, title: 'Pedido de casamento!', text: `${B.first(pt)} se ajoelhou com uma aliança e pediu você em casamento! 💍`,
        choices: [
          { t: 'SIM! 💍', fx: () => { pt.rel = 'noivo'; B.bond(pt, 10); B.stat('hap', 15); B.memory('Ficou noiv' + B.o() + ' de ' + B.first(pt), '💍'); return { t: `Você está noiv${B.o()} de ${B.first(pt)}!`, c: 'good big' }; } },
          { t: 'Ainda não estou pront' + B.o(), fx: () => { B.bond(pt, -20); B.stat('hap', -3); return { t: `Você disse que ainda não era a hora. ${B.first(pt)} guardou a aliança no bolso, disse "tudo bem" e ficou arrasad${B.gp(pt, 'o', 'a')}.`, c: 'bad' }; } }
        ]
      });
    }
    // renda do cônjuge
    if (pt.rel === 'conjuge' && pt.job && !/Desempreg|Aposent/.test(pt.job) && pt.age < 67) { const M = B.sys.money, v = M && M.spouseIncome ? M.spouseIncome(pt) : B.price(15000); B.money(v); G.yr.spouse = (G.yr.spouse || 0) + v; } // pela profissão do cônjuge (money.js)
    if (pt.rel === 'conjuge' && B.chance(0.05) && pt.bond < 50 && !G.flags.affairSpouse) { G.flags.affairSpouse = true; pt.cheating = true; }
  }
  // filhos crescem
  const K2 = B.sys.kids2;
  for (const k of B.kids()) {
    if (k.age === 6 && !(G.evDone.a_primeiro_dia_aula >= a - 2)) B.log(B.freshPick('pp_escola', [`${B.first(k)} começou a ir para a escola.`, `Primeiro dia de aula de ${B.first(k)}. A mochila foi andando na frente.`, `${B.first(k)} entrou na escola sem olhar para trás. Você olhou pelos dois.`, `${B.first(k)} foi para a escola pela primeira vez e voltou com uma opinião sobre a merenda.`, `Começaram as aulas de ${B.first(k)}. Na lista de material tinha uma caixa de 36 cores e um item que nem a papelaria conhece.`, `${B.first(k)} foi para a escola pela primeira vez. A lancheira voltou cheia, e a barriga também. Houve trocas.`, `Primeiro dia de ${B.first(k)} na escola. Você tirou trinta fotos no portão, e em vinte e nove a mochila está na frente.`, `${B.first(k)} começou na escola e, no segundo dia, avisou que já tinha ido.`]));
    // com o kids2, o caminho depois da escola (faculdade, técnico ou trabalho) é decidido lá: não sorteia cargo aqui
    if (k.age === 18) { const vai = B.chance(0.5); B.log(G.prison || B.away() ? `${B.first(k)} completou 18 anos${vai ? ' e saiu de casa' : ''}.` : vai ? B.freshPick('pp_18s', [`${B.first(k)} completou 18 anos e saiu de casa.`, `${B.first(k)} completou 18 anos e saiu de casa. Ligou no mesmo dia para perguntar como se cozinha arroz.`, `${B.first(k)} completou 18 anos e saiu de casa com duas malas e o seu melhor travesseiro.`, `${B.first(k)} completou 18 anos e saiu de casa. O quarto está arrumado pela primeira vez, e você não gostou.`, `${B.first(k)} completou 18 anos e saiu de casa. Continua lavando a roupa aí.`]) : B.freshPick('pp_18f', [`${B.first(k)} completou 18 anos.`, `${B.first(k)} completou 18 anos e pediu para conversar “de adulto para adulto”. Era sobre a mesada.`, `${B.first(k)} completou 18 anos. Você foi procurar uma foto antiga e perdeu a tarde.`, `${B.first(k)} completou 18 anos. Você contou a história do penico no meio do bolo, com detalhes.`, `${B.first(k)} completou 18 anos e já sabe tudo. Só falta saber onde fica a certidão de nascimento.`])); if (!K2) k.job = B.npcJob(k); }
    // netos: com o kids2, só de filho casado ou em união estável (20–45 anos), e o primeiro é o popup "Você virou vovó" de lá
    if (k.age >= 24 && k.age <= 42 && (!K2 || (K2.parentOk(k) && K2.netosOf(k).length > 0 && B.npcs('neto').length < 12)) && B.chance(0.06)) {
      const sp = K2 && K2.spouseOf(k);
      const ng = B.chance(0.5) ? 'm' : 'f', n = B.newNpc({ rel: 'neto', g: ng, age: 0, first: B.freshName(ng, G.country), last: k.last, av: B.mixAv(k.av, sp ? sp.av : null), bond: B.rand(60, 90) });
      if (K2) K2.tagNeto(n, k); else n.parentId = k.id;
      const mesmo = sp && sp.g === k.g; // casal do mesmo gênero: adoção, inseminação ou barriga solidária
      B.log(`${mesmo ? `${B.first(k)} e ${B.first(sp)} ${B.gp(n, 'receberam um filho', 'receberam uma filha')} (${B.pick(k.g === 'f' ? ['inseminação', 'adoção'] : ['barriga solidária', 'adoção'])})` : sp ? B.first(k) + ' e ' + B.first(sp) + ' tiveram ' + B.gp(n, 'um filho', 'uma filha') : B.first(k) + ' teve ' + B.gp(n, 'um filho', 'uma filha')}! Você ganhou ${B.gp(n, 'um neto', 'uma neta')}: ${n.first}. 👶`, 'good');
      B.memory(`${mesmo ? 'Chegou' : 'Nasceu'} ${B.gp(n, 'o neto', 'a neta')} ${n.first}`, '👶', n.id);
    }
    k.int = B.clamp(k.int + (k.age < 18 ? B.rand(-1, 2) : 0));
  }
  // irmãos seguem a vida: casam e têm filhos
  const TV = B.sys.travel, terra = TV && TV.born ? TV.born(G) : G.country;
  for (const s of B.npcs('irmao')) {
    if (s.age >= 22 && s.age <= 45 && !s.married && B.chance(0.07)) {
      s.married = true;
      const c = B.newNpc({ rel: 'cunhado', cunhadoOf: s.id, country: terra, g: s.g === 'f' ? 'm' : 'f', age: s.age + B.rand(-4, 4), bond: B.rand(30, 70) });
      B.log(`${B.relName(s)} ${B.first(s)} se casou com ${B.name(c)}. ${B.G.prison ? B.pick(['Guardaram um bem-casado para você. Passou por três revistas e chegou plano.', 'Chegou uma foto da festa. No verso, a família inteira assinou.', 'Um tio fez um discurso de 40 minutos, e mandaram para você por escrito.']) : B.freshPick('pp_irmcas', ['Jogaram arroz na saída. Uma tia recolheu o que deu.', 'Você chorou na cerimônia (de fome: a festa atrasou).', 'Um tio fez um discurso de 40 minutos. Os noivos dançaram durante.', 'O bolo chegou depois dos noivos irem embora. Teve convidado que levou três pedaços para casa.', 'O padre errou um dos nomes e acertou na segunda. O vídeo ficou com as duas versões.', 'Na foto oficial, você saiu de olho fechado. Foi essa que eles puseram na moldura.', 'O buquê caiu na mão de quem estava servindo os salgados.', 'Na hora dos votos, um celular tocou forró. Era o do fotógrafo.', 'Você cuidou da mesa dos presentes e já sabe que o liquidificador veio repetido, e o repetido também.', 'O noivo da festa do lado entrou no salão errado e foi muito bem recebido.', 'Vocês dançaram na mesma roda pela primeira vez desde a infância. Pisaram nos mesmos pés.'])}`);
    }
    if (s.married && s.age >= 24 && s.age <= 42 && B.chance(0.08)) {
      const n = B.newNpc({ rel: 'sobrinho', ofSib: s.id, country: terra, age: 0, last: s.g === 'm' ? s.last : B.lastName(terra), av: B.mixAv(s.av, null), bond: B.rand(55, 85) });
      B.log(`${B.relName(s)} ${B.first(s)} teve ${B.gp(n, 'um menino', 'uma menina')}! Você virou ${B.g('tio', 'tia')} de ${n.first}. 👶${G.prison || B.away() ? '' : B.freshPick('pp_sob', ['', ' Você já mandou foto para gente que não perguntou.', ' O presente foi um macacão de tamanho errado, com nota de troca.', ` ${n.first} agarrou o seu dedo e, com isso, resolveu a questão.`, ' A partir de agora você é quem dá o presente barulhento.', ' Disseram que tem o seu nariz. Você ficou olhando para o próprio nariz.', ' Você segurou por dois minutos e devolveu como quem devolve um vaso.', ' Pediram uma música de ninar, e você só lembrou de um jingle.', ` ${n.first} dormiu a visita inteira. Você elogiou do mesmo jeito.`, ' A primeira foto teve 84 comentários no grupo da família, todos iguais.'])}`, 'good');
    }
  }
  // amizades morrem
  // quem é da turma some do jeito da turma (amizades.js)
  const daTurma = B.G.am && Array.isArray(B.G.am.ids) ? B.G.am.ids : [];
  for (const f of B.friends()) if (f.bond < 8 && !daTurma.includes(f.id) && B.chance(0.5)) { f.rel = 'conhecido'; f.xa = G.year; B.log(`Você e ${B.name(f)} perderam o contato.`); }
  // custo dos filhos
  const deps = B.kids().filter(k => k.age < 18 && !k.away).length;
  if (deps) { const c = Math.round(B.price(7000) * deps * (B.trait('economico') ? 0.85 : 1)); B.money(-c); G.yr.kids = (G.yr.kids || 0) + c; } // aparece no Resumo do ano
}, 60);

// ---------- tela principal ----------
const row = p => {
  const dead = !p.alive;
  return { av: p, t: B.name(p), s: `${B.relName(p)} · ${dead ? '✝ ' + B.anos(p.deathAge ?? p.age) : B.anos(p.age)}${p.job && !dead && p.rel !== 'pet' && p.job !== B.relName(p) ? ' · ' + p.job : ''}`, meter: dead ? null : { v: p.bond }, go: true, fn: () => UI().push(() => P.viewPerson(p.id)) };
};
P.view = () => {
  const G = B.G, a = G.me.age;
  if (G.prison) return B.sys.crime.prisonPeople();
  const all = G.npcs.filter(p => p.alive);
  const fam = all.filter(p => FAMILY.includes(p.rel) && !(p.rel === 'pai' && p.away && p.bond < 5));
  const love = all.filter(p => LOVE.includes(p.rel));
  const fr = all.filter(p => ['melhoramigo', 'amigo'].includes(p.rel));
  const work = all.filter(p => ['chefe', 'colega'].includes(p.rel));
  const pets = all.filter(p => p.rel === 'pet');
  const other = all.filter(p => ['inimigo', 'ex', 'excon'].includes(p.rel));
  const dead = G.npcs.filter(p => !p.alive && [...FAMILY, ...LOVE, 'melhoramigo', 'pet'].includes(p.rel));
  const items = [];
  if (a >= 13) items.push({ tiles: [
    { icon: '💘', t: a < 18 ? 'Puxar papo' : 'Procurar amor', s: B.partner() ? 'Já tem alguém…' : a < 18 ? 'Quem sabe um sorvete' : 'Conhecer alguém', fn: () => UI().act(P.findLove) },
    a >= 18 && { icon: '🔥', t: 'Bobinder', s: 'App de namoro', fn: () => UI().push(P.viewApp) },
    { icon: '🤝', t: 'Fazer amigos', s: 'Gente nova', fn: () => UI().act(P.makeFriend) },
    a >= 18 ? { icon: '👶', t: 'Família', s: 'Filhos e adoção', fn: () => UI().push(P.viewFamilyPlan) } : a >= 16 ? { icon: '🐾', t: 'Adotar um pet', s: 'Abrigo ou pet shop', fn: () => UI().push(P.viewPets) } : { icon: '🐾', t: 'Pedir um pet', s: 'Para a casa toda', fn: () => UI().act(P.askPet) }
  ].filter(Boolean) });
  else if (a >= 4) items.push({ tiles: [{ icon: '🤝', t: 'Fazer amigos', s: 'No parquinho', fn: () => UI().act(P.makeFriend) }, { icon: '🐾', t: 'Pedir um pet', s: 'Para quem manda em casa', fn: () => UI().act(P.askPet) }] });
  if (love.length) items.push({ h: 'Amor' }, ...love.map(row));
  if (fam.length) items.push({ h: 'Família' }, ...fam.map(row));
  if (fr.length) items.push({ h: 'Amigos' }, ...fr.map(row));
  if (work.length) items.push({ h: 'Trabalho' }, ...work.map(row));
  if (pets.length) items.push({ h: 'Pets' }, ...pets.map(row));
  if (other.length) items.push({ h: 'Outros' }, ...other.map(row));
  if (dead.length) items.push({ h: 'Saudades', r: dead.length + '' }, ...dead.slice(-12).reverse().map(row));
  return { title: 'Pessoas', items };
};

// ---------- perfil ----------
P.viewPerson = id => {
  const p = B.npc(id); if (!p) return null;
  const G = B.G;
  const dead = !p.alive;
  const meters = dead ? '' : `<div class="meters">
    <div class="meter"><span>Relação</span><span class="tr"><i style="width:${p.bond}%;background:${UI().barColor(p.bond)}"></i></span><span>${p.bond}%</span></div>
    ${p.rel !== 'pet' ? `<div class="meter"><span>Aparência</span><span class="tr"><i style="width:${p.look}%;background:#f2709c"></i></span><span>${p.look}%</span></div>
    <div class="meter"><span>Inteligência</span><span class="tr"><i style="width:${p.int}%;background:#4d7cfe"></i></span><span>${p.int}%</span></div>` : ''}</div>`;
  const top = `<div class="prof"><div class="pa">${B.avatar(p)}</div><div><h4>${B.esc(B.name(p))}</h4><p>${B.esc(B.relName(p))} · ${dead ? (p.cause === 'fugiu' ? 'sumiu de casa' : 'faleceu aos ' + B.anos(p.deathAge ?? p.age)) : B.anos(p.age)}${p.rel === 'pet' ? '' : ' · ' + B.esc(p.job || (p.age < 6 ? 'Criança' : p.age < 18 ? 'Estudante' : 'Sem emprego'))}</p>${dead ? (p.cause === 'fugiu' ? '<p>Ninguém nunca soube para onde foi.</p>' : `<p>Causa: ${B.esc(p.cause || 'desconhecida')}</p>`) : `<p>Vocês são: ${bondWord(p.bond, p)}</p>`}</div></div>${meters}`;
  if (dead && p.cause === 'fugiu') return { title: B.first(p), top, items: [{ icon: '🚪', t: 'Deixar a porta encostada', s: 'Vai que', fn: () => UI().act(() => { if (!B.limit('grave_' + p.id, 1)) return { t: 'A porta já está encostada.', icon: '🚪' }; B.stat('hap', 2); return { t: B.freshPick('pet_porta', [`Você deixou a porta encostada e a ração de ${B.first(p)} no pote. De manhã, o pote estava vazio. Podia ser qualquer um.`, `Você chamou ${B.first(p)} do portão, baixinho, para os vizinhos não ouvirem. Um vizinho chamou junto.`, `Você passou na rua de sempre olhando embaixo dos carros. Achou três gatos, um tênis e nenhum sinal de ${B.first(p)}.`]), icon: '🚪' }; }) }] };
  if (dead) return { title: B.first(p), top, items: [{ icon: '💐', t: 'Visitar o túmulo', s: 'Levar flores', fn: () => UI().act(() => { if (!B.limit('grave_' + p.id, 1)) return { t: 'Você já visitou este ano.', icon: '💐' }; B.stat('hap', 3); B.stat('karma', 1); const n = B.first(p), visitas = p.vt = (p.vt || 0) + 1; return { t: B.freshPick(p.rel === 'pet' ? 'pp_tum_p' : 'pp_tum', p.rel === 'pet' ? [`Você levou flores ao túmulo de ${n} e lembrou dos bons tempos.`, `Você levou flores ao túmulo de ${n}. ${n} teria comido as flores.`, `Você visitou ${n} e contou que a casa anda em ordem. Contou como queixa.`, `Você foi ver ${n} e assobiou na chegada, por costume. Esperou um pouco.`, `Você ficou um tempo com ${n}. Passou um cachorro vivo, cheirou tudo e seguiu em frente. Bom conselho.`, `Você limpou a plaquinha de ${n}, que diz “bom bicho”. Foi você quem escolheu, e continua achando pouco.`] : [`Você levou flores ao túmulo de ${n} e lembrou dos bons tempos.`, `Você levou flores a ${n} e contou as novidades em voz baixa. Demorou: eram muitas.`, `Você tirou as folhas secas do túmulo de ${n}, trocou a água e ficou mais um pouco, sem motivo.`, `No túmulo de ${n} já tinha uma flor. Você não sabe quem deixou e passou a semana fazendo lista.`, visitas > 2 ? `Você foi ver ${n}. Na floricultura, já separam o maço quando você aponta na esquina.` : `Você foi ver ${n}. Na floricultura perguntaram para quem era, e você respondeu no presente.`, `Choveu no meio da visita a ${n}. Você segurou o guarda-chuva em cima da lápide, e não de você.`, `Você levou a ${n} justamente a flor de que ${n} reclamava. Quase deu para ouvir.`, `Você sentou perto do túmulo de ${n} e comeu um pastel. Era o que ${n} faria.`, `Você contou a ${n} que o tomate subiu de novo. Tem conversa que não muda.`, `Uma senhora no cemitério perguntou quem era ${n}. Você contou tudo, com nomes e datas. Ela só queria saber as horas.`]), icon: '💐' }; }) }] };
  return { title: B.first(p), top, items: P.actionsFor(p) };
};

const A = (icon, t, fn, s) => ({ icon, t, s, fn: () => UI().act(fn) });
P.actionsFor = p => {
  const a = B.age(), r = p.rel, out = [];
  if (r === 'pet') {
    if (a < 3) { out.push(A('🤲', 'Fazer carinho (meio desajeitado)', () => P.babyPet(p))); return out; }
    out.push(A('🎾', 'Brincar', () => P.petPlay(p)));
    if (a >= 8 && !['Peixe', 'Tartaruga', 'Cobra', 'Hamster'].includes(p.species)) out.push(A('🦮', 'Passear', () => P.petWalk(p)));
    if (a >= 12) out.push(A('🩺', 'Levar ao veterinário', () => P.vet(p), B.fmt(B.price(300))));
    if (a >= 6) out.push(A('✏️', 'Renomear', () => P.rename(p)));
    if (a >= 16) out.push(A('💔', 'Doar / abandonar', () => P.abandon(p)));
    return out;
  }
  const kid = p.age < 6;
  // pai que sumiu: não dá colo nem trocado; a partir dos 12 dá para procurar
  if (r === 'pai' && p.away) {
    out.push({ h: a < 12 ? `${B.first(p)} não participa da sua vida` : 'Ele sumiu da sua vida' });
    if (a >= 12) out.push(A('📱', 'Procurar nas redes sociais', () => P.findDad(p)));
    return out;
  }
  out.push({ h: 'Interações' });
  if (a < 3) {
    out.push(A('😊', 'Sorrir', () => P.babySmile(p)));
    if (p.age >= 8) out.push(A('🤱', 'Pedir colo', () => P.babyHold(p)));
    out.push(A('✊', 'Puxar o cabelo', () => P.babyPull(p)));
    return out;
  }
  if (!kid || a >= 14) out.push(A('💬', a < 6 ? 'Tagarelar' : 'Conversar', () => P.talk(p)));
  out.push(A('⏰', a < 6 ? 'Brincar juntos' : 'Passar tempo juntos', () => P.spend(p)));
  if (!kid) { if (a >= 4) out.push(A('🥰', 'Elogiar', () => P.compliment(p))); if (a >= 8) out.push(A('🎁', 'Dar presente', () => P.gift(p))); out.push(A('🤗', 'Abraçar', () => P.hug(p))); }
  if (a >= 6 && (['mae', 'pai', 'avo', 'padrasto'].includes(r) || (r === 'conjuge') || (r === 'filho' && p.age >= 25) || (['amigo', 'melhoramigo', 'irmao'].includes(r) && p.age >= 18))) out.push(A('💸', a < 14 ? 'Pedir um trocado' : 'Pedir dinheiro', () => P.askMoney(p)));
  if (a >= 8 && !kid) out.push(A('😜', 'Pregar uma peça', () => P.prank(p)), A('😤', 'Discutir', () => P.argue(p)), A('🤬', 'Insultar', () => P.insult(p)));
  if (a >= 12 && p.age >= 12 && !['filho', 'neto', 'enteado', 'sobrinho', 'afilhado', 'avo', 'mae', 'pai', 'padrasto'].includes(r) && !isPartner(p) && a <= 70 && p.age <= 75 && (B.G.me.hea || 0) >= 35 && (a >= 18 ? p.age >= 18 : (p.age < 18 && Math.abs(p.age - a) <= 3))) out.push(A('🥊', 'Sair na mão', () => P.fight(p)));
  // específicos
  if (['amigo', 'colega', 'conhecido'].includes(r) && a >= 6) out.push(A('⭐', 'Chamar de melhor amig' + B.gp(p, 'o', 'a'), () => P.bestie(p)));
  if (['amigo', 'melhoramigo', 'colega', 'conhecido', 'ex'].includes(r) && a >= 14 && p.age >= 14 && ((a >= 18 && p.age >= 18 && Math.abs(p.age - a) < 25) || (a < 18 && p.age < 18 && Math.abs(p.age - a) <= 2))) out.push(A(a < 18 ? '💌' : '😏', a < 18 ? 'Mandar um bilhete' : 'Dar em cima', () => P.flirt(p)));
  if (a >= 6 && ['amigo', 'melhoramigo', 'inimigo', 'colega'].includes(r)) out.push(A('✂️', r === 'inimigo' ? 'Fazer as pazes' : 'Terminar amizade', () => r === 'inimigo' ? P.makePeace(p) : P.unfriend(p)));
  if (['filho', 'neto', 'irmao', 'enteado', 'sobrinho', 'afilhado'].includes(r) && p.age < 14 && a >= 16) out.push(A('📖', 'Ler uma história', () => P.read(p)), A('🎮', 'Brincar', () => P.play(p)));
  if (r === 'filho' && p.age >= 6 && p.age < 18 && a >= 18) out.push(A('💵', 'Dar mesada', () => P.allowance(p)), A('🚫', 'Colocar de castigo', () => P.ground(p)));
  if (r === 'filho' && p.age >= 18) out.push(A('🏠', 'Ajudar com dinheiro', () => P.giveMoney(p)));
  if (['mae', 'pai', 'avo'].includes(r) && p.age >= 70 && a >= 25) out.push(A('🏥', 'Cuidar da saúde', () => P.care(p)));
  if (isPartner(p) || r === 'amante') {
    out.push({ h: 'Romance' });
    out.push(A('🌹', a < 18 ? 'Sair junt' + B.gp(p, 'os', 'as') + ' (sorvete e pracinha)' : 'Encontro romântico', () => P.date(p)));
    if (a >= 18 && p.age >= 18) out.push(A('🌙', 'Noite romântica', () => P.night(p)));
    if (r === 'namorado' && a >= 18 && p.age >= 18) out.push(A('💍', 'Pedir em casamento', () => P.propose(p)));
    if (r === 'noivo' && a >= 18 && p.age >= 18) out.push(A('💒', 'Marcar o casamento', () => P.wedding(p)));
    if (a >= 18) out.push(A('✈️', 'Viajar juntos', () => P.trip(p)));
    out.push(A('💔', r === 'conjuge' ? 'Pedir divórcio' : 'Terminar', () => r === 'conjuge' ? P.divorce(p) : P.breakup(p)));
  }
  if (r === 'ex' && a >= 18) out.push(A('📱', 'Mandar "oi sumid' + B.gp(p, 'o', 'a') + '"', () => P.textEx(p)));
  return out;
};

// ---------- ações ----------
P.babySmile = p => { if (!B.limit('bsmile_' + p.id, 2)) return { t: 'Você já sorriu tanto que ficou com sono.', icon: '😴' }; B.bond(p, B.rand(3, 7)); B.stat('hap', 2); return { t: B.pick([`Você deu um sorriso banguela para ${B.first(p)}. Derreteu.`, `${B.first(p)} tirou 47 fotos do seu sorriso.`, `Você sorriu e ${B.first(p)} jurou que foi o primeiro sorriso "de verdade".`]), icon: '😊', c: 'good' }; };
P.babyHold = p => { if (!B.limit('bhold_' + p.id, 2)) return { t: `${B.first(p)} está com o braço dormente.`, icon: '💤' }; B.bond(p, B.rand(2, 6)); B.stat('hap', 3); return { t: B.pick([`${B.first(p)} te pegou no colo e você dormiu em 3 segundos.`, `Colo de ${B.first(p)}: o melhor lugar do mundo.`, `Você esticou os bracinhos e ${B.first(p)} não resistiu.`]), icon: '🤱', c: 'good' }; };
P.babyPull = p => { if (!B.limit('bpull_' + p.id, 1)) return null; if (B.chance(0.5)) { B.bond(p, 1); return { t: `Você agarrou o cabelo de ${B.first(p)} com uma força inexplicável. Todo mundo achou fofo (menos o couro cabeludo).`, icon: '✊' }; } B.bond(p, -1); return { t: `Você puxou o cabelo de ${B.first(p)} e não soltou mais. Precisou de duas pessoas.`, icon: '😣' }; };
P.babyPet = p => { if (!B.limit('bpet_' + p.id, 1)) return null; B.bond(p, B.rand(1, 4)); B.stat('hap', 2); return { t: B.pick([`Você fez carinho em ${p.first} do jeito que dá: com tapinhas. ${B.gp(p, 'Ele', 'Ela')} aguentou com paciência.`, `${p.first} lambeu sua mão e você gargalhou por dez minutos.`, `Você tentou pegar o rabo de ${p.first}. Quase.`]), icon: p.icon || '🐾', c: 'good' }; };
const lim = (p, k, n = 2) => B.limit(k + '_' + p.id, n);
const busy = { t: 'Vocês já fizeram muito isso este ano. Dê um respiro.', icon: '⏳' };
P.talk = p => {
  if (!lim(p, 'talk', 3)) return busy;
  const kid = B.age() < 12 || p.age < 12, teen = B.age() < 18 || p.age < 18;
  const topics = kid ? ['desenho animado', 'dinossauros', 'por que o céu é azul', 'o recreio'] : p.age > 60 ? ['como as coisas eram na época ' + B.gp(p, 'dele', 'dela'), 'remédios', 'a novela das nove', 'o preço do tomate'] : teen ? ['futebol', 'a última fofoca', 'séries', 'memes', 'a escola', 'videogame', 'o Bobo Brother Brasil', 'o sentido da vida'] : ['futebol', 'a última fofoca', 'séries', 'política (erro!)', 'o sentido da vida', 'memes', 'o Bobo Brother Brasil', 'trabalho'];
  if (p.age < 3 && p.rel !== 'pet') { B.bond(p, Math.round(B.rand(2, 6) * charm())); return { t: B.pick([`Você conversou com ${B.first(p)} em língua de bebê. A resposta foi "agu" e uma baba no seu ombro.`, `Você fez careta para ${B.first(p)} e ganhou uma gargalhada banguela.`, `Você cantou a música da galinha para ${B.first(p)}, que bateu palminha fora do ritmo.`]), icon: '👶', c: 'good' }; }
  const t = B.pick(topics);
  if (B.chance(0.82)) { B.bond(p, Math.round(B.rand(2, 7) * charm())); return { t: `Você e ${B.first(p)} conversaram sobre ${t}.`, icon: '💬', c: 'good' }; }
  B.bond(p, -B.rand(2, 6)); return { t: `Você e ${B.first(p)} conversaram sobre ${t} e acabaram brigando.`, icon: '💬', c: 'bad' };
};
P.spend = p => {
  if (!lim(p, 'spend', 2)) return busy;
  const kid = B.age() < 12 || p.age < 12, teen = B.age() < 18 || p.age < 18; // criança não vai ao boteco nem à roda de samba
  const what = p.rel === 'pet' ? 'brincando' : p.age < 3 ? B.pick(['no tapetinho de atividades', 'brincando de esconde-esconde (o bebê sempre ganha)', 'empilhando blocos para derrubar']) : B.pick(kid ? ['no parquinho', 'montando bloquinhos', 'vendo desenho', 'empinando pipa'] : p.age > 65 ? ['jogando dominó', 'tomando café com bolo', 'vendo álbuns de fotos', 'na pracinha'] : teen ? ['no shopping', 'jogando videogame', 'vendo um filme', 'fazendo trilha', 'tomando açaí', 'andando de bicicleta'] : ['no shopping', 'num churrasco', 'jogando videogame', 'vendo um filme', 'numa roda de samba', 'no boteco', 'fazendo trilha']);
  B.bond(p, Math.round(B.rand(4, 10) * charm())); B.stat('hap', B.rand(1, 4));
  return { t: `Você passou um tempo com ${B.first(p)} ${what}.`, icon: '⏰', c: 'good' };
};
P.compliment = p => {
  if (!lim(p, 'comp', 2)) return busy;
  const c = B.pick(['o sorriso', 'o estilo', 'a inteligência', 'o cabelo', 'o senso de humor', p.age >= 18 ? 'o tempero do feijão' : 'a letra']);
  if (B.chance(0.85)) { B.bond(p, B.rand(3, 7)); return { t: `Você elogiou ${c} de ${B.first(p)}, que ficou ${B.gp(p, 'todo', 'toda')} sem graça.`, icon: '🥰', c: 'good' }; }
  B.bond(p, -2); return { t: `Você elogiou ${B.first(p)}, que achou que era ironia.`, icon: '😒' };
};
P.gift = async p => {
  if (!lim(p, 'gift', 2)) return busy;
  const opts = p.age < 4 ? [['🧸 Pelúcia', 60, 'uma pelúcia'], ['🍭 Pirulito gigante', 15, 'um pirulito gigante'], ['🧩 Brinquedo educativo', 150, 'um brinquedo educativo']]
    : p.age < 12 ? [['🍫 Chocolate', 30, 'um chocolate'], ['🧸 Brinquedo', 120, 'um brinquedo'], ['📚 Livro infantil', 60, 'um livro infantil'], ['🚲 Bicicleta', 900, 'uma bicicleta'], ['🎮 Videogame', 3500, 'um videogame']].filter(o => B.age() >= 12 || o[1] < 500)
    : p.age < 18 ? [['🍫 Chocolate', 30, 'um chocolate'], ['📚 Livro', 80, 'um livro'], ['👕 Roupa', 250, 'uma roupa nova'], ['🎧 Fone de ouvido', 600, 'um fone de ouvido'], ['🎮 Videogame', 3500, 'um videogame'], ['📱 Celular novo', 3500, 'um celular novo']]
    : B.age() < 18 ? [['🍫 Chocolate', 30, 'um chocolate'], ['💐 Flores', 120, 'flores'], ['📚 Livro', 80, 'um livro'], ['👕 Roupa', 250, 'uma roupa nova']]
    : [['🍫 Chocolate', 30, 'um chocolate'], ['💐 Flores', 120, 'flores'], ['📚 Livro', 80, 'um livro'], ['👕 Roupa', 250, 'uma roupa nova'], ['📱 Celular novo', 3500, 'um celular novo'], ['⌚ Relógio chique', 9000, 'um relógio chique'], ['🚗 Um carro!', 90000, 'um carro']];
  const i = await UI().modal({ icon: '🎁', title: 'Presente para ' + B.first(p), text: 'O que você quer dar?', choices: opts.map(o => ({ t: `${o[0]} · ${B.fmt(B.price(o[1]))}` })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  const [, v, what] = opts[i]; const cost = B.price(v);
  if (!B.pay(cost)) return { t: 'Você não tem dinheiro pra isso.', icon: '💸', c: 'bad' };
  const gain = Math.min(30, Math.round(4 + Math.log10(v) * 4));
  B.bond(p, gain); B.stat('karma', 1);
  if (v >= 90000) { B.npcCash(p, cost); B.memory('Deu um carro para ' + B.first(p), '🚗'); }
  return { t: `Você deu ${what} para ${B.first(p)}. ${B.first(p)} ${B.pick(['amou!', 'ficou emocionad' + B.gp(p, 'o', 'a') + '!', p.age < 13 || B.age() < 13 ? 'não largou mais.' : 'postou nos stories agradecendo.'])}`, icon: '🎁', c: 'good' };
};
// pai que sumiu: uma busca por ano; às vezes ele responde e volta (devagar) para a sua vida
P.findDad = p => {
  if (!lim(p, 'findDad', 1)) return { t: 'Você já procurou este ano. O perfil continua lá, parado, com a mesma foto de óculos escuros.', icon: '📱' };
  const n = B.first(p);
  if (B.chance(0.28)) {
    p.away = false; p.bond = Math.max(p.bond || 0, 22); B.stat('hap', B.rand(-2, 6));
    if (B.parents().some(x => x !== p && !x.away)) B.setFlag('parentsDivorced', true); // voltou para a sua vida, não para a sua casa
    B.memory(`Reencontrou o pai, ${n}`, '📱');
    return { keep: true, t: `Você achou ${n} numa rede social e mandou mensagem. Ele demorou três dias e respondeu: "Eu pensava em você todo aniversário." Vocês marcaram um café. Foi estranho, foi pouco, mas foi um começo.`, icon: '📱' };
  }
  B.stat('hap', -2);
  return { t: B.pick([`Você achou o perfil de ${n}: foto de pescaria, nenhum post há anos. Mandou mensagem. Visualizou e não respondeu.`, `${n} tem outra família agora, com cachorro e churrasqueira na foto de capa. Você fechou o aplicativo e foi lavar a louça.`, `Nenhum ${n} com esse sobrenome tem cara de pai seu. Ou ele mudou de nome, ou de planeta.`]), icon: '📱' };
};
P.hug = p => {
  if (!lim(p, 'hug', 2)) return busy;
  if (p.bond < 20 && B.chance(0.5)) { B.bond(p, -3); return { t: `${B.first(p)} desviou do abraço. Climão.`, icon: '🙅' }; }
  B.bond(p, B.rand(2, 6)); B.stat('hap', 2);
  const n = B.first(p);
  return { t: p.age < 4 ? B.freshPick('pp_abraco0', [`Você deu um abraço apertado em ${n}.`, `Você abraçou ${n}. ${n} aproveitou para limpar a boca no seu ombro.`, `Você pegou ${n} no colo para um abraço. ${n} dormiu no meio.`]) : B.freshPick('pp_abraco', [`Você deu um abraço apertado em ${n}.`, `Você abraçou ${n} do nada. ${n} perguntou o que tinha acontecido. Nada.`, `Você abraçou ${n}. Foram três tapinhas nas costas e, no terceiro, o abraço continuou.`, `${n} foi dar a mão, você foi dar o abraço. Saiu um meio-termo, e depois saiu o abraço.`, `Você abraçou ${n} e reconheceu o cheiro de sempre, que você não sabe dizer do que é.`, `${n} disse “chega, está me apertando” e não se mexeu.`, `Abraço em ${n}, daqueles que amassam a roupa. A roupa que se vire.`, `Você abraçou ${n} por tempo demais. Alguém passou, viu e entrou no meio.`]), icon: '🤗', c: 'good' };
};
P.askMoney = p => {
  if (!lim(p, 'money', 1)) return { t: `${B.first(p)} já te deu dinheiro este ano. Não abuse.`, icon: '🙄' };
  const pm = Math.max(0, p.money ?? B.price(B.rand(2000, 50000)));
  const ch = (p.bond / 130) * (['mae', 'pai', 'avo'].includes(p.rel) ? 1.3 : 0.8);
  if (B.chance(ch) && pm > 100) {
    const v = Math.round(Math.min(pm * B.randf(0.01, 0.06), B.price(B.age() < 12 ? 15 : B.age() < 18 ? 120 : 20000)) + B.price(B.age() < 12 ? B.rand(2, 15) : B.rand(10, 100)));
    if (p.money) p.money -= v;
    B.money(v); B.bond(p, -2);
    return { t: `${B.first(p)} te deu ${B.fmt(v)}.${B.age() < 12 ? ' "Fica entre nós."' : ''}`, icon: '💸', c: 'good' };
  }
  B.bond(p, -4); return { t: `${B.first(p)} disse não. ${B.pick(['"Dinheiro não dá em árvore."', B.age() >= 65 || B.G.flags.retired ? '"Na sua idade, pedindo dinheiro?"' : B.age() < 16 ? '"E o do mês passado, já acabou?"' : '"Vai trabalhar!"', '"Tô mais quebrad' + B.gp(p, 'o', 'a') + ' que você."', 'E ainda te deu um sermão.'])}`, icon: '🙅', c: 'bad' };
};
P.prank = p => {
  if (!lim(p, 'prank', 1)) return busy;
  const pr = B.pick(['colocou sal no café', 'escondeu o controle da TV', 'colocou um sapo de borracha na cama', 'colocou pasta de dente no biscoito recheado', 'jogou um balde d\'água na cabeça']);
  if (B.chance(0.5)) { B.bond(p, 3); B.stat('hap', 4); return { t: `Você ${pr} de ${B.first(p)}. Foi uma crise de riso geral.`, icon: '😜', c: 'good' }; }
  B.bond(p, -8); return { t: `Você ${pr} de ${B.first(p)}, que não achou a menor graça.`, icon: '😠', c: 'bad' };
};
P.argue = p => {
  if (!lim(p, 'argue', 2)) return busy;
  const t = B.pick(B.age() < 14 || p.age < 14 ? [['amigo', 'melhoramigo', 'colega', 'conhecido', 'inimigo'].includes(p.rel) ? 'quem conta no pique-esconde' : 'quem lava a louça', 'futebol', 'o volume da música', 'biscoito versus bolacha', 'de quem era a vez no videogame'] : ['quem lava a louça', 'política', 'futebol', B.age() < 18 ? 'a hora de voltar para casa' : 'um empréstimo antigo', 'o volume da música', 'biscoito versus bolacha']);
  B.bond(p, -B.rand(4, 10)); B.stat('hap', -2);
  if (B.chance(0.15) && !['mae', 'pai', 'filho', 'conjuge'].includes(p.rel) && p.bond < 25) { p.rel = 'inimigo'; return { t: `Você discutiu com ${B.first(p)} sobre ${t}. Agora vocês são inimigos mortais.`, icon: '😤', c: 'bad' }; }
  return { t: `Você discutiu com ${B.first(p)} sobre ${t}.`, icon: '😤', c: 'bad' };
};
P.insult = p => {
  if (!lim(p, 'insult', 2)) return busy;
  const ins = B.pick(['cara de pastel de vento', 'mais lerd' + B.gp(p, 'o', 'a') + ' que internet discada', 'tão útil quanto cinzeiro de moto', 'mais mofad' + B.gp(p, 'o', 'a') + ' que pão esquecido', ['amigo', 'melhoramigo', 'colega', 'conhecido', 'inimigo'].includes(p.rel) ? 'a pessoa mais sem graça da turma' : 'a pessoa mais sem graça do grupo da família']);
  B.bond(p, -B.rand(8, 15)); B.stat('karma', -2);
  return { t: `Você chamou ${B.first(p)} de ${ins}.`, icon: '🤬', c: 'bad' };
};
P.fight = async p => {
  if (B.age() > 70 || (B.G.me.hea || 0) < 35 || p.age > 75) return { t: 'Seu corpo vetou a ideia antes de você levantar da cadeira. Fica no bate-boca mesmo.', icon: '🦴' };
  if (!lim(p, 'fight', 1)) return busy;
  const win = await B.mini.fight({ name: B.first(p), foe: p, power: Math.round((p.hea || 60) / 2 + p.age / 3) });
  B.bond(p, -20); B.stat('karma', -3);
  if (['mae', 'pai', 'avo'].includes(p.rel)) B.stat('karma', -6);
  if (p.rel === 'chefe' && B.G.job && B.chance(0.7)) { B.sys.career.quit(true); B.stat('hap', -8); return { t: `Você partiu pra cima ${B.gp(p, 'do seu chefe', 'da sua chefe')} ${B.first(p)}. O segurança te acompanhou até a porta: demissão por justa causa.`, icon: '🥊', c: 'bad big' }; }
  const casa = !!(B.m1 && B.m1.casa && B.m1.casa(p)); // o minijogo mostrou travesseiros; o texto conta a mesma história
  if (casa && win) { B.stat('hap', 3); if (B.chance(0.15) && B.age() >= 18) { B.jail(B.rand(0, 1) || 1, 'perturbação do sossego'); return { t: `A guerra de travesseiro com ${B.first(p)} virou gritaria de madrugada. A vizinhança chamou a polícia.`, icon: '🚓', c: 'bad' }; } return { t: `A guerra de travesseiro com ${B.first(p)} começou na brincadeira e terminou em discussão. Você venceu as duas.`, icon: '🪶', c: 'good' }; }
  if (casa) { B.stat('hea', -B.rand(5, 15)); return { t: `${B.first(p)} te venceu no travesseiro e depois na discussão. Você ainda ganhou um torcicolo.`, icon: '🪶', c: 'bad' }; }
  if (win) { B.stat('hap', 3); if (B.chance(0.15) && B.age() >= 18) { B.jail(B.rand(0, 1) || 1, 'lesão corporal'); return { t: `Você venceu a briga contra ${B.first(p)}, mas alguém chamou a polícia.`, icon: '🚓', c: 'bad' }; } return { t: `Você saiu na mão com ${B.first(p)} e venceu!`, icon: '🥊', c: 'good' }; }
  B.stat('hea', -B.rand(5, 15)); return { t: `Você apanhou feio de ${B.first(p)}.`, icon: '🤕', c: 'bad' };
};
P.bestie = p => {
  if (B.npcs('melhoramigo').length >= 1 && p.rel !== 'melhoramigo') { const old = B.npcs('melhoramigo')[0]; if (old.id !== p.id) { if (p.bond < 70) return { t: `${B.first(p)} ainda não te considera tão próxim${B.o()} assim.`, icon: '🤔' }; old.rel = 'amigo'; B.bond(old, -15); } }
  if (p.bond < 65) return { t: `${B.first(p)} riu sem graça e mudou de assunto. Ainda não é a hora.`, icon: '😅' };
  p.rel = 'melhoramigo'; B.bond(p, 10);
  return { t: `${B.first(p)} agora é ${B.gp(p, 'seu melhor amigo', 'sua melhor amiga')}! 🫶`, icon: '⭐', c: 'good' };
};
P.unfriend = p => { p.rel = 'conhecido'; B.bond(p, -30); const n = B.first(p); return { t: B.freshPick(B.age() < 12 ? 'pp_corta_c' : 'pp_corta', B.age() < 12 ? [`Você avisou a ${n} que não eram mais amigos. ${n} pediu a figurinha de volta.`, `Você riscou ${n} da lista da festa. A festa é daqui a oito meses.`, `Você e ${n} não se falam mais. No recreio, mandam recado um para o outro por uma terceira pessoa.`, `Você devolveu o lápis de ${n} sem olhar. ${n} devolveu o seu, mordido.`] : [`Você cortou relações com ${n}.`, `Você cortou relações com ${n}. Ficou faltando devolver um guarda-chuva.`, `Você apagou o número de ${n}. Sabe de cor, mas apagou.`, `Você escreveu para ${n} uma mensagem de adeus com quatro parágrafos. A resposta foi um joinha.`, `Você e ${n} não se falam mais. No grupo em comum, só bom-dia com flor.`]), icon: '✂️' }; };
P.makePeace = p => {
  if (!lim(p, 'peace', 1)) return busy;
  if (B.chance(0.4 + (B.trait('carismatico') ? 0.2 : 0))) { p.rel = 'conhecido'; p.bond = 40; return { t: `Você e ${B.first(p)} fizeram as pazes. Abraço meio torto, mas valeu.`, icon: '🕊️', c: 'good' }; }
  return { t: `${B.first(p)} te ignorou completamente.`, icon: '🙄', c: 'bad' };
};
P.read = p => { if (!lim(p, 'read', 2)) return busy; B.bond(p, B.rand(4, 9)); p.int = B.clamp(p.int + B.rand(1, 3)); return { t: `Você leu "${B.pick(['O Pequeno Príncipe', 'Chapeuzinho Bobo', 'O Menino Bobinho', 'Os Três Porquinhos', 'A Bisa Bobolina'])}" para ${B.first(p)}.`, icon: '📖', c: 'good' }; };
P.play = p => { if (!lim(p, 'play', 2)) return busy; B.bond(p, B.rand(4, 9)); B.stat('hap', 3); return { t: `Você brincou de ${B.pick(p.age < 3 ? ['cadê, achou', 'cosquinha', 'imitar bicho', 'cavalinho'] : ['esconde-esconde', 'pega-pega', 'massinha', 'casinha', 'videogame', 'bola'])} com ${B.first(p)}.`, icon: '🎮', c: 'good' }; };
P.allowance = p => { const v = B.price(50); if (!lim(p, 'allow', 1)) return busy; if (!B.pay(v * 12)) return { t: 'Você não tem dinheiro para a mesada.', icon: '💸' }; B.bond(p, 8); return { t: `Você deu ${B.fmt(v)}/mês de mesada para ${B.first(p)}.`, icon: '💵', c: 'good' }; };
P.ground = p => { if (!lim(p, 'ground', 1)) return busy; B.bond(p, -8); p.int = B.clamp(p.int + 1); return { t: `Você deixou ${B.first(p)} de castigo sem celular. Ouviu um "te odeio" de presente.`, icon: '🚫' }; };
P.giveMoney = async p => {
  const v = await UI().ask('Ajudar ' + B.first(p), 'Quanto você quer dar? (em R$)', '1000', { icon: '🏠' });
  const n = Math.round(+String(v || '').replace(/\D/g, ''));
  if (!n) return null;
  if (!B.pay(n)) return { t: 'Você não tem esse dinheiro.', icon: '💸', c: 'bad' };
  B.npcCash(p, n); B.bond(p, Math.min(25, 3 + Math.round(Math.log10(n) * 3)));
  return { t: `Você deu ${B.fmt(n)} para ${B.first(p)}.`, icon: '🏠', c: 'good' };
};
P.care = p => {
  if (!lim(p, 'care', 1)) return busy;
  const c = B.price(2000); if (!B.pay(c)) return { t: 'Sem dinheiro para o tratamento.', icon: '💸' };
  p.hea = B.clamp(p.hea + B.rand(8, 20)); B.bond(p, 10); B.stat('karma', 3);
  return { t: `Você levou ${B.first(p)} ao médico e pagou os remédios (${B.fmt(c)}).`, icon: '🏥', c: 'good' };
};

// romance
P.flirt = p => {
  if (!lim(p, 'flirt', 1)) return busy;
  const me = B.me(); const pt = B.partner();
  if (B.age() < 18 && pt) return { t: `Você já guarda na mochila um bilhete de ${B.first(pt)}. Um de cada vez.`, icon: '💌' };
  const wantG = me.orient === 'g' ? me.g : me.orient === 'h' ? (me.g === 'm' ? 'f' : 'm') : p.g;
  let ch = 0.25 + (me.look - p.look) / 150 + p.bond / 250 + (B.trait('romantico') ? 0.15 : 0) + (B.trait('carismatico') ? 0.1 : 0);
  if (p.g !== wantG) return { t: `Você ${B.age() < 18 ? 'escreveu um bilhete para' : 'deu em cima de'} ${B.first(p)}... e percebeu que não é bem isso que você sente.`, icon: '🤔' };
  if (B.chance(ch)) {
    if (pt) { p.rel = 'amante'; B.stat('karma', -6); B.setFlag('cheater'); return { t: `Você e ${B.first(p)} se beijaram. Você está traindo ${B.first(pt)}... 😳`, icon: '💋', c: 'bad' }; }
    p.rel = 'namorado'; p.together = 0; B.bond(p, 15); B.stat('hap', 10);
    B.memory('Começou a namorar ' + B.first(p), '💘');
    return { t: B.age() < 18 ? `O bilhete voltou com o “sim” circulado duas vezes. Você e ${B.first(p)} já andam de mãos dadas até o portão. 💌` : `Deu certo! Você e ${B.first(p)} estão namorando! 💘`, icon: '💘', c: 'good' };
  }
  B.bond(p, -10); B.stat('hap', -5);
  return { t: `${B.first(p)} te deu um fora daqueles. "Te vejo como amig${B.o()}."`, icon: '🧊', c: 'bad' };
};
P.date = p => {
  if (!lim(p, 'date', 2)) return busy;
  const place = B.pick(B.age() < 18 ? ['na sorveteria', 'no cinema, na sessão das três', 'na pracinha', 'num piquenique no parque', 'na feira de ciências', 'na quermesse'] : ['num rodízio de pizza', 'no cinema', 'num restaurante japonês', 'num show de pagode', 'num piquenique no parque', 'na praia ao pôr do sol', 'num karaokê', 'numa exposição de arte']);
  const c = B.price(B.age() < 18 ? B.rand(10, 40) : B.rand(80, 400)); if (!B.pay(c)) return { t: 'Sem dinheiro para sair. Que tal um passeio na praça?', icon: '💸' };
  if (B.chance(0.85)) { B.bond(p, B.rand(6, 12)); B.stat('hap', B.rand(4, 8)); return { t: `Você e ${B.first(p)} tiveram um encontro ${place}. Foi perfeito.`, icon: '🌹', c: 'good' }; }
  B.bond(p, -5); return { t: `O encontro ${place} foi um desastre. ${B.pick(['Você derrubou molho na roupa.', 'Vocês brigaram por causa do celular.', 'Choveu e o guarda-chuva quebrou.'])}`, icon: '🌧️', c: 'bad' };
};
P.night = p => {
  if (B.away && B.away()) return { t: 'De Marte não dá: isso fica para a volta.', icon: '🚀' };
  if (B.age() < 18 || p.age < 18) return { t: 'Calma, isso fica para quando vocês forem adultos.', icon: '🙈' };
  if (!lim(p, 'night', 2)) return busy;
  const me = B.me();
  B.bond(p, B.rand(4, 10)); B.stat('hap', B.rand(5, 10));
  if (B.chance(0.04)) B.disease('ist');
  const fertile = me.g !== p.g && me.age >= 18 && me.age <= 47 && p.age >= 18 && (me.g === 'm' ? p.age <= 47 : true);
  if (fertile && B.chance(p.rel === 'conjuge' ? 0.12 : 0.06)) return P.baby(p, false);
  return { t: `Você e ${B.first(p)} tiveram uma noite romântica. 🌙`, icon: '🌙', c: 'good' };
};
P.baby = (other, planned, adopted, proc) => {
  const me = B.me(), G = B.G;
  const g = B.chance(0.5) ? 'm' : 'f';
  const av = adopted ? B.avGen() : B.mixAv(me.av, other ? other.av : null);
  const kid = B.newNpc({ rel: 'filho', g, age: adopted ? B.rand(0, 8) : 0, last: me.last, av, bond: B.rand(75, 100), int: B.clamp(Math.round((me.int + (other ? other.int : 50)) / 2 + B.rand(-20, 20))), look: B.clamp(Math.round((me.look + (other ? other.look : 50)) / 2 + B.rand(-20, 20))) });
  if (other) kid.otherParent = other.id;
  B.stat('hap', 15);
  B.incFlag('kids');
  const txt = adopted ? (kid.age === 0 ? `Você adotou ${B.gp(kid, 'um recém-nascido', 'uma recém-nascida')}!` : `Você adotou ${B.gp(kid, 'um menino', 'uma menina')} de ${B.anos(kid.age)}!`) : planned && proc ? `A ${me.g === 'f' && other && other.g === 'f' ? 'inseminação' : 'barriga solidária'} deu certo! ${B.gp(kid, 'É um menino', 'É uma menina')}! 👶` : planned ? `Nasceu! ${B.gp(kid, 'É um menino', 'É uma menina')}! 👶` : `Surpresa! ${other ? B.first(other) + ' e você vão' : 'Você vai'} ter um bebê... e ${B.gp(kid, 'é um menino', 'é uma menina')}! 👶`;
  B.memory((adopted ? 'Adotou ' : 'Nasceu ') + B.gp(kid, 'o filho ', 'a filha ') + kid.first, '👶', kid.id);
  setTimeout(async () => {
    const nm = await UI().ask('Nome do bebê', `Como vai se chamar ${B.gp(kid, 'seu filho', 'sua filha')}?`, kid.first, { icon: '👶', max: 18 });
    if (nm) { B.renameNpc(kid, nm.replace(/[<>]/g, '').slice(0, 18)); B.log(`${B.gp(kid, 'Seu filho', 'Sua filha')} se chama ${kid.first}.`, '', { com: /[Nn]asceu (um menino|uma menina)|[Nn]asceram|Você adotou|chegou em casa/, ja: 1 }); UI().render(); B.save(); }
  }, 400);
  B.confetti();
  return { t: txt, icon: '👶', c: 'good big' };
};
P.propose = async p => {
  if (B.away && B.away()) return { t: 'De Marte não dá: isso fica para a volta.', icon: '🚀' };
  if (!lim(p, 'propose', 1)) return { t: 'Espere um pouco antes de pedir de novo.', icon: '⏳' };
  const opts = [['Sem anel, só amor', 0], ['Anel de prata', 800], ['Anel de ouro', 5000], ['Diamante de 1 quilate', 30000], ['Diamante absurdo', 250000]];
  const i = await UI().modal({ icon: '💍', title: 'Pedido de casamento', text: `Com que anel você vai pedir ${B.first(p)} em casamento?`, choices: opts.map(o => ({ t: o[0] + (o[1] ? ' · ' + B.fmt(B.price(o[1])) : '') })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  const cost = B.price(opts[i][1]);
  if (cost > 0 && !B.pay(cost)) return { t: B.freshPick('pp_anel', ['Você não tem dinheiro para esse anel.', 'O cartão recusou o anel. A vendedora fingiu que era a máquina.', `O anel custa ${B.fmt(cost)}. Você perguntou se vendiam só a caixinha.`, 'Faltou dinheiro para o anel. O joalheiro guardou a peça devagar, para dar tempo de você mudar de ideia.', 'Você fez a conta do anel em dezoito vezes e, na décima, já tinha brigado. Fica para outro ano.']), icon: '💸', c: 'bad' };
  if (cost) B.addItem({ kind: 'joia', name: opts[i][0], icon: '💍', value: Math.round(cost * 0.6) }).given = true;
  const ch = p.bond / 110 + i * 0.05 + ((p.together || 0) >= 2 ? 0.1 : -0.1);
  if (B.chance(ch)) { p.rel = 'noivo'; B.bond(p, 12); B.stat('hap', 15); B.memory('Ficou noiv' + B.o() + ' de ' + B.first(p), '💍'); return { t: `${B.first(p)} disse SIM! Vocês estão noiv${B.gpar(p, 'os', 'as')}! 💍`, icon: '💍', c: 'good big', confetti: true }; }
  B.bond(p, -15); B.stat('hap', -15);
  if (B.chance(0.3)) { p.rel = 'ex'; return { t: `${B.first(p)} disse não... e terminou com você na frente de todo mundo.`, icon: '💔', c: 'bad big' }; }
  return { t: B.freshPick('pp_naopronto', [`${B.first(p)} disse que ainda não está pront${B.gp(p, 'o', 'a')}. A sobremesa que você tinha encomendado chegou com “parabéns” escrito em calda.`, `${B.first(p)} disse “ainda não”. Você passou o resto da noite repetindo o “ainda”.`, `${B.first(p)} pediu tempo para pensar. Você pediu a conta. O anel voltou no mesmo bolso, dentro da mesma caixinha.`]), icon: '😬', c: 'bad' };
};
P.wedding = async p => {
  if (B.away && B.away()) return { t: 'De Marte não dá: isso fica para a volta.', icon: '🚀' };
  const opts = [['Só no cartório', 600, 5], ['Festinha no salão do prédio', 15000, 12], ['Casamento dos sonhos', 90000, 20], ['Casamento de novela, em Trancoso', 500000, 28]];
  const i = await UI().modal({ icon: '💒', title: 'O grande dia', text: `Como vai ser o casamento com ${B.first(p)}?`, choices: opts.map(o => ({ t: `${o[0]} · ${B.fmt(B.price(o[1]))}` })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  const cost = B.price(opts[i][1]);
  if (!B.pay(cost)) return { t: B.freshPick('pp_casafalta', [`O casamento sai por ${B.fmt(cost)}. Vocês contaram o que tinham, contaram de novo e foram comer um pastel, que dava.`, `${B.fmt(cost)}, disse o moço. Vocês agradeceram e voltaram para casa de mãos dadas e de ônibus.`, `Ainda não deu: são ${B.fmt(cost)}. A família parou de perguntar o dia do casamento e passou a perguntar o ano.`, `Faltou dinheiro para o casamento. ${B.first(p)} guardou o orçamento na gaveta dos orçamentos. Este ano está em ${B.fmt(cost)}.`, `Vocês não têm os ${B.fmt(cost)} do casamento. Têm a lista de convidados, com três nomes riscados e um deles escrito outra vez.`]), icon: '💸', c: 'bad' };
  let prenup = false;
  if (B.G.money > B.price(500000)) prenup = await UI().confirm('Acordo pré-nupcial?', 'Protege seu patrimônio em caso de divórcio.', 'Fazer acordo', 'Confiar no amor', '📄');
  if (prenup && B.chance(0.25)) { B.bond(p, -15); }
  p.rel = 'conjuge'; p.married = B.age(); p.prenup = prenup; B.bond(p, 15); B.stat('hap', opts[i][2]);
  B.incFlag('marriages');
  B.memory('Casou-se com ' + B.first(p), '💒');
  const extra = i === 3 ? ' Saiu até em revista de fofoca.' : i === 0 ? ' Simples e lindo.' : '';
  if (i === 3) B.fame(3);
  return { t: `Você se casou com ${B.name(p)}! 💒${extra}`, icon: '💒', c: 'good big', confetti: true };
};
P.trip = p => {
  if (!lim(p, 'trip', 1)) return busy;
  const d = B.pick([['Gramado', 6000], ['Fernando de Noronha', 15000], ['Paris', 30000], ['Cancún', 22000], ['Porto Seguro', 5000], ['Maldivas', 60000], ['Bonito', 7000], ['Buenos Aires', 9000]]);
  const c = B.price(d[1]);
  if (!B.pay(c)) return { t: `Uma viagem para ${d[0]} custa ${B.fmt(c)}. Vocês não podem pagar.`, icon: '💸', c: 'bad' };
  B.bond(p, B.rand(10, 18)); B.stat('hap', B.rand(8, 15) * (B.trait('aventureiro') ? 2 : 1)); B.incFlag('trips');
  return { t: `Você e ${B.first(p)} viajaram para ${d[0]}! ${B.freshPick('pp_viagem', ['Vocês brigaram por causa do mapa e fizeram as pazes por causa da sobremesa.', 'De trezentas fotos, só duas têm vocês ' + B.gpar(p, 'juntos', 'juntas') + '. Numa delas, o dedo é de quem tirou.', 'Choveu em metade dos dias, e foram os melhores.', 'Voltaram com um ímã de geladeira que é de outra cidade.', 'Prometeram voltar todo ano. A mala ficou no corredor até março, por via das dúvidas.'])}`, icon: '✈️', c: 'good' };
};
P.breakup = async p => {
  if (!await UI().confirm('Terminar?', `Terminar com ${B.first(p)}?`, 'Terminar', 'Cancelar', '💔')) return null;
  p.rel = 'ex'; B.bond(p, -30); B.stat('hap', -6);
  return { t: `Você terminou com ${B.first(p)}. ${B.freshPick('pp_termino', ['Vocês dividiram a conta do último café.', 'Você bloqueou, desbloqueou para conferir e bloqueou de novo.', 'Ficou um casaco seu lá e um carregador aqui. Ninguém vai buscar.', 'Levou doze minutos. Você tinha ensaiado para uma hora.', 'A lista de músicas de vocês mudou de nome quatro vezes na mesma semana.'])}`, icon: '💔', c: 'bad' };
};
P.divorce = (p, theirs) => {
  const G = B.G;
  const go = () => {
    p.rel = 'excon'; B.bond(p, -40); B.stat('hap', -15);
    let lost = 0;
    if (!p.prenup && G.money > 0) { lost = Math.round(G.money * 0.5); B.money(-lost); p.money = (p.money || 0) + lost; }
    B.incFlag('divorces');
    B.memory('Divorciou-se de ' + B.first(p), '📄');
    return { t: `${theirs ? B.first(p) + ' pediu o divórcio.' : 'Você pediu o divórcio.'} ${lost ? `Na partilha, ${B.first(p)} ficou com ${B.fmt(lost)} e com ${B.freshPick('pp_partilha', ['o jogo de panelas bom', 'o sofá, que não passou na porta e saiu pela janela', 'os dois controles remotos', 'a forma de bolo da família'])}.` : p.prenup ? 'O acordo pré-nupcial, que tinha rendido três jantares em silêncio, foi lido em dois minutos e resolveu o dinheiro.' : 'Não havia o que dividir. Levou a manhã inteira assim mesmo.'}`, icon: '📄', c: 'bad big' };
  };
  if (theirs) { const r = go(); B.log(r.t, r.c); return; }
  return UI().confirm('Divórcio?', 'Sem acordo pré-nupcial, metade do seu dinheiro vai junto.', 'Divorciar', 'Cancelar', '📄').then(ok => ok ? go() : null);
};
P.textEx = p => {
  if (!lim(p, 'textex', 1)) return busy;
  if (B.partner()) { B.stat('karma', -2); }
  if (B.chance(0.25 + p.bond / 200)) { if (!B.partner()) { p.rel = 'namorado'; p.together = 0; B.bond(p, 25); return { t: `${B.first(p)} respondeu "oi sumid${B.o()} 👀"... e vocês voltaram!`, icon: '📱', c: 'good' }; } return { t: `${B.first(p)} respondeu. Cuidado com isso aí...`, icon: '👀' }; }
  return { t: `${B.first(p)} visualizou e não respondeu. Dói.`, icon: '✔️✔️', c: 'bad' };
};

// conhecer gente
P.candidate = (o = {}) => {
  const me = B.me();
  const a = me.age;
  const age = B.romanceAge(B.clamp(a + B.rand(a < 18 ? -1 : -6, a < 18 ? 1 : 8), a < 18 ? 13 : 18, 95)); // menor só conhece menor, adulto só conhece adulto
  const p = B.person({ rel: 'conhecido', g: o.g || P.prefG(), age, bond: B.rand(30, 60) });
  p.city = B.pick(B.COUNTRIES[B.G.country].cities);
  p.bio = B.pick(['Ama pagode e açaí', 'Viciad' + B.gp(p, 'o', 'a') + ' em academia', 'Procuro alguém pra dividir a pizza', 'Signo: ' + (B.sys.signo && B.sys.signo.nome ? B.sys.signo.nome(p) : 'Boleto') + ' (cuidado)', B.gp(p, 'Pai', 'Mãe') + ' de pet', 'Só quero um amor tranquilo', 'Não respondo "oi sumido"', 'Mochileir' + B.gp(p, 'o', 'a') + ' raiz', B.gp(p, 'Dono', 'Dona') + ' de um bar de karaokê', 'Faço o melhor brigadeiro da cidade', 'Corro maratonas (de série)', 'Procuro alguém pra ir no show do Bobo Jovem']);
  return p;
};
P.findLove = async () => {
  const G = B.G;
  if (B.age() < 18 && B.partner()) return { t: `Você já guarda na mochila um bilhete de ${B.first(B.partner())}. Um de cada vez.`, icon: '💌' };
  if (!B.limit('findlove', 2)) return { t: B.age() < 18 ? 'Chega de bilhete por este ano. O caderno já perdeu muita folha.' : 'Você já saiu à caça demais este ano. Descanse o coração.', icon: '💤' };
  const where = B.age() < 18 ? B.pick(['na escola', 'no recreio', 'na pracinha', 'no aniversário de um colega', 'no curso de inglês', 'na quadra do bairro']) : B.pick(['na fila do pão', 'num show', 'na academia', 'na igreja', 'numa festa', 'no ponto de ônibus', 'na biblioteca', 'num casamento de um amigo', 'num bloquinho de Carnaval', 'na faculdade', 'no mercado, disputando o último abacate']);
  const p = P.candidate();
  const i = await UI().modal({ av: p, title: B.name(p), text: `Você conheceu ${B.first(p)} (${p.age} anos, ${p.job || 'estudante'}) ${where}.${B.age() < 18 ? ' Riram da mesma coisa, na mesma hora.' : ` Aparência: ${p.look}%. Inteligência: ${p.int}%.`}`, choices: [{ t: B.age() < 18 ? 'Chamar para um sorvete' : 'Chamar pra sair 😏', cls: 'primary' }, { t: 'Deixar pra lá' }] });
  if (i !== 0) return null;
  const me = B.me();
  let ch = 0.35 + (me.look - p.look) / 120 + (B.trait('romantico') ? 0.12 : 0) + (B.trait('carismatico') ? 0.1 : 0) - (B.trait('timido') ? 0.1 : 0) + (G.money > B.price(1e6) ? 0.1 : 0) + G.fame / 400;
  if (B.chance(B.clamp(ch, 0.08, 0.9))) {
    G.npcs.push(p);
    if (B.partner()) { p.rel = 'amante'; B.setFlag('cheater'); B.stat('karma', -5); return { t: `Você e ${B.first(p)} começaram um caso secreto. Seu coração (e sua consciência) aceleraram.`, icon: '💋', c: 'bad' }; }
    p.rel = 'namorado'; p.together = 0; p.bond = B.rand(55, 80); B.stat('hap', 10);
    B.incFlag('partners');
    B.memory('Começou a namorar ' + B.first(p), '💘');
    return { t: B.age() < 18 ? `${B.first(p)} topou o sorvete. Vocês voltaram de mãos dadas até a esquina e chamaram isso de namoro. 💘` : `${B.first(p)} topou! Vocês estão namorando! 💘`, icon: '💘', c: 'good' };
  }
  B.stat('hap', -4);
  return { t: `${B.first(p)} ${B.pick(['disse que tem namorad' + B.gp(p, 'a', 'o') + '.', 'ouviu o convite, riu e foi embora.', G.fame >= 60 ? 'pediu uma selfie, mas não um encontro.' : B.age() < 18 ? 'disse que sorvete dá dor de garganta.' : 'te deu um número de telefone falso.', B.age() < 18 ? 'disse que tem prova na segunda. Era janeiro.' : 'disse que está "focad' + B.gp(p, 'o', 'a') + ' na carreira".'])}`, icon: '🧊', c: 'bad' };
};
P.makeFriend = () => {
  if (!B.limit('makefriend', 2)) return { t: 'Você já socializou demais este ano.', icon: '🥱' };
  const a = B.age();
  let ch = 0.6 * charm();
  if (!B.chance(ch)) return { t: B.pick([a < 12 ? 'Você perguntou “quer brincar?” e ouviu “já estou brincando”. Estava mesmo, com uma folha.' : 'Você tentou puxar papo e a pessoa colocou o fone de ouvido.', 'Você acenou para alguém que estava acenando pra outra pessoa.', 'Hoje a conversa não pegou.']), icon: '😶', c: 'bad' };
  const p = B.newNpc({ rel: 'amigo', age: B.clamp(a + B.rand(-3, 3), 4, 99), bond: B.rand(45, 70) });
  B.stat('hap', 4); B.incFlag('friendsMade');
  const n = B.name(p), f = B.first(p);
  return { t: B.freshPick(a < 12 ? 'pp_ami_c' : a < 18 ? 'pp_ami_t' : 'pp_ami', a < 12 ? [`Você fez amizade com ${n} no parquinho!`, `Você e ${n} dividiram um balde, uma pá e, em dez minutos, um segredo.`, `“Quer ser meu amigo?”, perguntou ${n}. Você quis. Foi simples assim.`, `Você fez amizade com ${n} no alto do escorregador, porque a fila de descer parou.`] : a < 18 ? [`Você fez amizade com ${n} na escola!`, `Você e ${n} descobriram que odeiam a mesma matéria. É base mais que suficiente.`, `Você emprestou uma borracha a ${n}. Voltou meia borracha e uma amizade.`, `Você e ${n} riram da mesma coisa na hora errada. Foram ${B.gpar(p, 'juntos', 'juntas')} para o corredor e saíram de lá amigos de infância.`.replace('amigos de', B.gpar(p, 'amigos de', 'amigas de'))] : [`Você fez amizade com ${n}!`, `Você e ${n} pegaram a mesma fila errada. Quando chegaram ao guichê, já eram ${B.gpar(p, 'amigos', 'amigas')}.`, `Você puxou papo com ${n} sobre o tempo. No fim da fila, já sabia o nome da sogra.`, `${n} riu da sua pior piada. Amizade fechada.`, `Você e ${n} descobriram um inimigo em comum: o vizinho da furadeira.`, `Você fez amizade com ${n}. ${f} salvou o seu número com um ponto de exclamação.`]), icon: '🤝', c: 'good' };
};
P.askPet = () => {
  if (!B.limit('askpet', 1)) return { t: B.osPais() + ' já disseram não. Insistir só piora.', icon: '🙅' };
  const ps = B.parents(); const bond = ps.reduce((s, p) => s + p.bond, 0) / (ps.length || 1);
  if (B.chance(bond / 180)) { const sp = B.pick(['Cachorro', 'Gato', 'Hamster', 'Peixe', 'Coelho', 'Tartaruga']); const p = B.addPet({ species: sp, age: 0 }); return { t: `${B.osPais()} deixaram! Você ganhou ${sp === 'Tartaruga' ? 'uma tartaruga chamada' : p.g === 'f' && (sp === 'Cachorro' || sp === 'Gato') ? (sp === 'Gato' ? 'uma gata' : 'uma cachorra') + ' chamada' : 'um ' + sp.toLowerCase() + ' chamado'} ${p.first}! 🐾`, icon: p.icon, c: 'good' }; }
  return { t: '"Quem vai cuidar? Eu que não!", disse ' + (ps.some(p => p.rel === 'mae') ? 'sua mãe' : ps.length ? 'seu pai' : 'quem cuida de você') + '.', icon: '🙅' };
};

// Bobinder (app de namoro com swipe)
P.viewApp = () => {
  const G = B.G;
  G.yr.app = G.yr.app || { deck: Array.from({ length: 8 }, () => P.candidate()), i: 0, left: 10 };
  const st = G.yr.app;
  const p = st.deck[st.i];
  return {
    title: 'Bobinder 🔥',
    top: st.left <= 0 || !p ? `<p class="empty">Você atingiu o limite de curtidas deste ano. Volte depois do +1 ano.</p>` :
      `<p class="note" style="text-align:center">Arraste ou use os botões · ${st.left} curtidas restantes</p>
      <div class="swipe"><div class="sc" id="swc"><div class="sp">${B.avatar(p, { plain: true })}</div><div class="si"><b>${B.esc(p.first)}, ${p.age}</b><small>${B.esc(p.job || 'Estudante')} · ${B.esc(p.city || G.city)}</small><small>Aparência ${p.look}% · ${B.esc(p.bio || '')}</small></div></div></div>
      <div class="swb"><button id="swN" aria-label="Passar">❌</button><button id="swY" aria-label="Curtir">💚</button></div>`,
    items: [],
    mount: el => {
      const card = el.querySelector('#swc'); if (!card) return;
      const go = like => {
        card.classList.add(like ? 'r' : 'l'); B.sfx(like ? 'pop' : 'tap');
        setTimeout(() => UI().act(() => P.swipe(like)), 300);
      };
      el.querySelector('#swN').onclick = () => go(false);
      el.querySelector('#swY').onclick = () => go(true);
      let sx = null;
      card.addEventListener('pointerdown', e => { sx = e.clientX; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
      card.addEventListener('pointermove', e => { if (sx == null) return; const dx = e.clientX - sx; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; });
      card.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; card.style.transition = ''; card.style.transform = ''; if (Math.abs(dx) > 80) go(dx > 0); });
    }
  };
};
P.swipe = like => {
  const G = B.G, st = G.yr && G.yr.app; if (!st || !st.deck) return null; // o ano virou durante a animação do cartão
  const p = st.deck[st.i];
  st.i++; if (st.i >= st.deck.length) { st.deck = Array.from({ length: 8 }, () => P.candidate()); st.i = 0; }
  if (!like) return null;
  st.left--;
  const me = B.me();
  const ch = 0.3 + (me.look - p.look) / 110 + (B.trait('fotogenico') ? 0.15 : 0) + G.fame / 300;
  if (!B.chance(B.clamp(ch, 0.05, 0.92))) return { t: `Nada de match com ${B.first(p)}.`, toast: true, icon: '💔', nolog: true };
  // match → encontro
  return {
    icon: '🔥', title: 'Deu match!', t: `Você deu match com ${B.first(p)}, ${p.age}! Vocês marcaram um encontro.`, nolog: true,
    choices: [{
      t: 'Ir ao encontro', fx: () => {
        const ok = B.chance(0.55 + (me.look - p.look) / 200 + (B.trait('carismatico') ? 0.1 : 0));
        if (!ok) return { t: B.pick([`${B.first(p)} era bem diferente das fotos. Tipo, BEM diferente.`, `${B.first(p)} falou 2 horas sobre criptomoedas. Você fingiu uma emergência.`, `${B.first(p)} não apareceu. Você comeu a sobremesa sozinh${B.o()}.`]), c: 'bad' };
        G.npcs.push(p);
        if (B.partner()) { p.rel = 'amante'; B.setFlag('cheater'); B.stat('karma', -5); return { t: `O encontro com ${B.first(p)} foi ótimo... mas você já tem alguém. Agora tem um caso secreto.`, c: 'bad' }; }
        p.rel = 'namorado'; p.together = 0; p.bond = B.rand(55, 80); B.stat('hap', 10); B.incFlag('partners'); B.incFlag('appDates');
        B.memory('Conheceu ' + B.first(p) + ' no Bobinder', '🔥');
        return { t: `O encontro foi incrível! Você e ${B.first(p)} estão namorando! 💘`, c: 'good' };
      }
    }, { t: 'Desmarcar' }]
  };
};

// plano familiar
P.viewFamilyPlan = () => {
  const pt = B.partner(), me = B.me();
  const bio = pt && pt.g !== me.g && me.age <= 47;
  return {
    title: 'Família',
    items: [
      me.age >= 18 && { note: 'Filhos custam cerca de ' + B.fmt(B.price(7000)) + ' por ano até os 18.' },
      me.age < 18 ? null : pt ? { icon: '🍼', t: 'Tentar ter um filho', s: bio ? `Com ${B.first(pt)}` : 'Por inseminação ou barriga solidária', fn: () => UI().act(() => P.tryBaby(pt, bio)) } : { icon: '🍼', t: 'Tentar ter um filho', s: 'Você precisa de alguém ao seu lado', dis: true },
      me.age >= 18 && { icon: '🏠', t: 'Adotar uma criança', s: B.fmt(B.price(8000)) + ' em processos', fn: () => UI().act(P.adopt) },
      { icon: '🐾', t: 'Adotar um pet', s: 'Abrigo, pet shop ou exóticos', go: true, fn: () => UI().push(P.viewPets) }
    ].filter(Boolean)
  };
};
P.tryBaby = (pt, bio) => {
  if (B.away && B.away()) return { t: 'De Marte não dá: isso fica para a volta.', icon: '🚀' };
  if (pt && pt.age < 18) return { t: `Vocês ainda são muito nov${B.gpar(pt, 'os', 'as')} para isso.`, icon: '✋' };
  if (B.age() < 18) return { t: `Calma, você ainda é muito ${B.g('novo', 'nova')} para isso.`, icon: '✋' };
  if (!B.limit('trybaby', 1)) return { t: 'Vocês já tentaram este ano.', icon: '⏳' };
  if (!bio) { const c = B.price(25000); if (!B.pay(c)) { const q = pt && pt.g === 'f' && B.me().g === 'f' ? 'inseminação' : 'barriga solidária'; return { t: B.freshPick('pp_clinica', [`A clínica mandou o orçamento da ${q}: ${B.fmt(c)}. Vocês leram, dobraram e guardaram com os documentos bons.`, `A ${q} saía por ${B.fmt(c)}. A moça da clínica disse que o café estava incluído. Vocês tomaram o café.`, `Faltou dinheiro para a ${q}: ${B.fmt(c)}. Na volta, vocês escolheram o nome assim mesmo.`, `${B.fmt(c)} pela ${q}. Vocês abriram um pote de moedas em cima da geladeira e puseram duas.`, `Vocês ligaram outra vez para a clínica. Este ano a ${q} está em ${B.fmt(c)}. A atendente já reconhece a voz e fala baixo.`]), icon: '💸', c: 'bad' }; } }
  if (pt.bond < 40 && B.chance(0.6)) return { t: `${B.first(pt)} não quer ter filhos agora.`, icon: '🙅', c: 'bad' };
  const age = Math.max(B.age(), pt.age);
  if (B.chance(age > 42 ? 0.25 : 0.65)) return P.baby(pt, true, false, !bio);
  return { t: B.freshPick('pp_naofoi', ['Vocês tentaram, mas não foi dessa vez.', 'O teste deu negativo. Vocês jantaram fora assim mesmo.', 'O bebê ainda não veio. No caminho de casa, ninguém ligou o rádio.', 'Não foi este ano. O nome já está escolhido e pode esperar.', 'Mais um teste, mais um risco só. A farmácia já dá desconto.']), icon: '🍼' };
};
P.adopt = () => {
  if (B.away && B.away()) return { t: 'De Marte não dá: isso fica para a volta.', icon: '🚀' };
  if (B.age() < 18) return { t: 'É preciso ter pelo menos 18 anos para adotar.', icon: '✋' };
  if (!B.limit('adopt', 1)) return { t: 'Um processo de adoção por ano.', icon: '📄' };
  const c = B.price(8000);
  if (!B.pay(c)) return { t: `O processo custa ${B.fmt(c)}.`, icon: '💸', c: 'bad' };
  if (B.G.record.length && B.chance(0.7)) return { t: 'Seu pedido foi negado por causa da sua ficha criminal.', icon: '🚫', c: 'bad' };
  B.stat('karma', 8);
  return P.baby(B.partner(), false, true);
};
const PETS = [
  { sp: 'Cachorro', from: 'Abrigo', cost: 0, icon: '🐶' }, { sp: 'Gato', from: 'Abrigo', cost: 0, icon: '🐱' },
  { sp: 'Cachorro', from: 'Pet shop (raça)', cost: 4000, icon: '🐕' }, { sp: 'Gato', from: 'Pet shop (raça)', cost: 3000, icon: '🐈' },
  { sp: 'Coelho', from: 'Pet shop', cost: 300, icon: '🐰' }, { sp: 'Hamster', from: 'Pet shop', cost: 80, icon: '🐹' }, { sp: 'Peixe', from: 'Pet shop', cost: 40, icon: '🐠' },
  { sp: 'Papagaio', from: 'Criador legalizado', cost: 6000, icon: '🦜' }, { sp: 'Tartaruga', from: 'Pet shop', cost: 500, icon: '🐢' }, { sp: 'Cavalo', from: 'Haras', cost: 25000, icon: '🐴' },
  { sp: 'Porco', from: 'Sítio', cost: 600, icon: '🐷' }, { sp: 'Cobra', from: 'Mercado ilegal', cost: 3000, icon: '🐍', illegal: true }, { sp: 'Macaco', from: 'Mercado ilegal', cost: 8000, icon: '🐒', illegal: true }, { sp: 'Jacaré', from: 'Mercado ilegal', cost: 12000, icon: '🐊', illegal: true }, { sp: 'Tigre', from: 'Mercado ilegal', cost: 90000, icon: '🐯', illegal: true }
];
P.viewPets = () => ({ title: 'Adotar pet', items: PETS.filter(x => B.age() >= 18 || !x.illegal && (x.cost < 9000 || /rica|milion/.test(B.G.cls || ''))).map(x => ({ icon: x.icon, t: x.sp, s: x.from + (x.illegal ? ' ⚠️' : ''), r: x.cost ? B.fmt(B.price(x.cost)) : 'Grátis', fn: () => UI().act(() => P.buyPet(x)) })) });
P.buyPet = x => {
  if (!B.limit('adoptpet', 1)) return { t: 'O abrigo pediu para você cuidar bem dos que já tem antes de adotar outro.', icon: '🐾' };
  if (B.age() < 16) return { t: 'Bicho novo em casa, só se a casa inteira topar. Peça primeiro.', icon: '🙅' };
  const c = B.price(x.cost);
  if (!B.sys.acts.paga(c)) return { t: B.age() < 18 ? 'Fizeram a conta em casa, e este bicho não cabe nela. O abrigo não cobra nada.' : 'Dinheiro insuficiente.', icon: '💸', c: 'bad' };
  const p = B.addPet({ species: x.sp, age: x.from === 'Abrigo' ? B.rand(0, 6) : 0 });
  p.icon = x.icon;
  if (x.from === 'Abrigo') B.stat('karma', 4);
  B.stat('hap', 8); B.incFlag('pets');
  if (x.illegal) { B.stat('karma', -5); if (B.chance(0.25)) { p.alive = false; p.rel = 'conhecido'; p.cause = 'apreendido pelo IBAMA'; B.stat('hap', -6); B.money(-B.price(15000)); return { t: `O IBAMA apreendeu ${x.sp === 'Cobra' ? 'sua cobra' : 'seu ' + x.sp.toLowerCase()} e você levou uma multa de ${B.fmt(B.price(15000))}.`, icon: '🚔', c: 'bad' }; } }
  const femea = p.g === 'f' && { Cachorro: 'cadela', Gato: 'gata', Coelho: 'coelha', Porco: 'porquinha', Cavalo: 'égua', Tigre: 'tigresa', Macaco: 'macaca' }[x.sp];
  return { t: `Você adotou ${femea || x.sp === 'Cobra' || x.sp === 'Tartaruga' ? 'uma ' : 'um '}${femea || x.sp.toLowerCase()} e deu o nome de ${p.first}! ${x.icon}`, icon: x.icon, c: 'good' };
};
P.petPlay = p => { if (!lim(p, 'pplay', 2)) return busy; B.bond(p, B.rand(5, 10)); B.stat('hap', B.rand(3, 6)); return { t: `Você brincou com ${p.first}. ${p.species === 'Gato' ? B.gp(p, 'Ele', 'Ela') + ' te ignorou e depois derrubou um copo.' : p.species === 'Peixe' ? B.gp(p, 'Ele', 'Ela') + ' nadou em círculos. Emocionante.' : 'Muita festa e rabo abanando!'}`, icon: p.icon, c: 'good' }; };
P.petWalk = p => { if (!lim(p, 'pwalk', 2)) return busy; B.bond(p, B.rand(4, 8)); B.stat('hea', 2); return { t: `Você levou ${p.first} para passear. ${B.pick([B.gp(p, 'Ele', 'Ela') + ' deu um susto num carteiro.', 'Fizeram amizade com outro pet.', B.gp(p, 'Ele', 'Ela') + ' tentou comer um chinelo.', 'Foi tranquilo.'])}`, icon: '🦮', c: 'good' }; };
P.vet = p => { if (!lim(p, 'pvet', 1)) return { t: `${p.first} já foi ao veterinário este ano.`, icon: '🩺' }; const c = B.price(300); if (!B.sys.acts.paga(c)) return { t: 'Sem dinheiro para o veterinário.', icon: '💸' }; if (!p.vetBonus || p.vetBonus < 3) { if (B.chance(0.4)) { p.maxAge = (p.maxAge || 14) + 1; p.vetBonus = (p.vetBonus || 0) + 1; } } B.bond(p, 4); return { t: `${p.first} foi ao veterinário e está saudável.`, icon: '🩺', c: 'good' }; };
P.rename = async p => { const n = await UI().ask('Renomear', 'Novo nome para ' + p.first, p.first, { icon: p.icon }); if (!n) return null; const old = B.renameNpc(p, n.replace(/[<>]/g, '').slice(0, 18)); return { t: `${old} agora se chama ${p.first}.`, icon: p.icon }; };
P.abandon = async p => { if (!await UI().confirm('Doar o pet?', `Tem certeza que quer se livrar de ${p.first}?`, 'Doar', 'Nunca!', '💔')) return null; p.alive = false; p.cause = 'doado'; p.rel = 'conhecido'; B.stat('karma', -10); B.stat('hap', -6); return { t: `Você doou ${p.first}. ${B.gp(p, 'Ele', 'Ela')} olhou pra trás quando foi embora.`, icon: '💔', c: 'bad' }; };
})();
