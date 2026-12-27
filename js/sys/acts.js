/* BoboLife — ações: mente e corpo, hobbies, diversão, viagens, apostas, licenças, loucuras */
'use strict';
(function () {
const B = window.B;
const X = B.sys.acts = {};
const UI = () => B.ui;
const act = fn => () => UI().act(fn);

X.view = () => {
  const G = B.G, a = G.me.age;
  if (G.prison) return B.sys.crime.prisonView();
  if (a < 3) return { title: 'Ações', items: [{ icon: '😭', t: 'Chorar', fn: act(() => { B.parents().forEach(p => B.bond(p, -1)); return { t: B.pick([`Você chorou às 3 da manhã. ${B.osPais()} choraram junto.`, 'BUÁÁÁÁ! Você ganhou colo.', 'Você chorou até ganhar mamadeira. Estratégia infalível.']), icon: '😭' }; }) }, { icon: '😴', t: 'Dormir', fn: act(() => { B.stat('hea', 1); return { t: 'Você dormiu 16 horas seguidas. Inveja de todos os adultos.', icon: '😴' }; }) }, { icon: '🧸', t: 'Brincar com chocalho', fn: act(() => { B.stat('hap', 3); return { t: 'Você balançou o chocalho e descobriu que o mundo é incrível.', icon: '🧸' }; }) }] };
  const items = [];
  items.push({ tiles: [
    { icon: '🧘', t: 'Mente & corpo', s: a < 14 ? 'Correr e ler' : 'Academia e leitura', fn: () => UI().push(X.viewMind) },
    { icon: '🎨', t: 'Hobbies', s: 'Habilidades', fn: () => UI().push(X.viewHobbies) },
    { icon: '❤️', t: 'Saúde', s: (n => (n ? (n === 1 ? '1 doença' : `${n} doenças`) : 'Médicos'))(G.dis.filter(d => (B.DISEASES[d.id] || {}).hit > 0).length), fn: () => UI().push(B.sys.health.view) },
    { icon: '🎉', t: 'Diversão', s: a < 12 ? 'Cinema e parque' : a < 16 ? 'Rolês e jogos' : 'Rolês e viagens', fn: () => UI().push(X.viewFun) }
  ] });
  items.push({ h: 'Mais' });
  if (a >= 13) items.push({ k: 'redes', icon: '📱', t: 'Redes sociais', s: G.social ? `${B.short(G.followers)} seguidor${G.followers === 1 ? '' : 'es'}` : 'Bobogram', go: true, fn: () => UI().push(B.sys.fame.view) });
  if (a >= 12) items.push({ k: 'crimes', icon: '🦹', t: 'Crimes', s: 'O lado sombrio', go: true, fn: () => UI().push(B.sys.crime.view) });
  if (a >= 18) items.push({ k: 'apostas', icon: '🎰', t: 'Apostas & cassino', s: 'Loteria, blackjack, caça-níquel', go: true, fn: () => UI().push(X.viewBets) });
  if (a >= 16) items.push({ k: 'licencas', icon: '🪪', t: 'Licenças', s: 'Habilitação e outras', go: true, fn: () => UI().push(X.viewLic) });
  if (a >= 18) items.push({ k: 'emigrar', icon: '🌎', t: 'Emigrar', s: 'Morar em outro país', go: true, fn: () => UI().push(X.viewEmigrate) });
  if (a >= 10) items.push({ k: 'loucuras', icon: '🤪', t: 'Loucuras', s: 'Coisas que você vai contar pros netos', go: true, fn: () => UI().push(X.viewCrazy) });
  if (a >= 18) items.push({ k: 'tattoo', icon: '💉', t: 'Tatuagem & piercing', go: true, fn: () => UI().push(X.viewTattoo) });
  if (a >= 18) items.push({ k: 'testamento', icon: '📝', t: 'Testamento', s: B.heirOf(G) ? 'Herdeiro definido' : G.flags.heir ? 'Seu herdeiro faleceu: vale a divisão legal' : 'Defina quem herda tudo', go: true, fn: () => UI().push(X.viewWill) });
  if (a >= 18) items.push({ k: 'nome', icon: '✏️', t: 'Mudar de nome', s: B.fmt(B.price(1500)) + ' no cartório', fn: act(X.rename) });
  if (a >= 18) items.push({ k: 'processar', icon: '⚖️', t: 'Processar alguém', s: 'Juizado de Pequenas Causas e além', go: true, fn: () => UI().push(X.viewSue) });
  if (a >= 14) items.push({ k: 'doar', icon: '💝', t: 'Doar para caridade', s: 'Karma e consciência tranquila', fn: act(X.donate) });
  if (a < 12) items.push({ k: 'desenho', icon: '📺', t: 'Assistir desenho', fn: act(() => { if (!B.limit('cartoon', 2)) return null; B.stat('hap', 3); return { t: `Você ficou 4 horas vendo ${B.pick(['Esponja Bobinha', 'Turma da Bobica', 'Castelo Rá-Tim-Bobo', 'Os Bobosauros', 'Galinha Bobinha Pintadinha'])}.`, icon: '📺' }; }) }, { k: 'birra', icon: '😫', t: 'Fazer birra por um brinquedo', fn: act(X.tantrum) });
  return { title: 'Ações', items };
};

// ---------- mente & corpo ----------
X.viewMind = () => {
  const a = B.age();
  return {
    title: 'Mente & corpo', items: [
      a >= 14 ? { icon: '🏋️', t: 'Academia', s: 'Saúde e aparência', fn: act(X.gym) } : null,
      { icon: '🏃', t: 'Correr no parque', s: 'Saúde', fn: act(X.run) },
      { icon: '📚', t: 'Ler um livro', s: 'Inteligência', fn: act(X.read) },
      { icon: '🏛️', t: 'Ir à biblioteca', s: 'Inteligência', fn: act(X.library) },
      a >= 10 ? { icon: '🧘', t: 'Meditar', s: 'Felicidade e calma', fn: act(X.meditate) } : null,
      a >= 18 ? { icon: '🧖', t: 'Dia de spa', s: B.fmt(B.price(600)) + ' · felicidade e aparência', fn: act(X.spa) } : null,
      a >= 14 ? { icon: '🥗', t: 'Dieta saudável', s: B.G.flags.junk ? 'Você come mal' : 'Mantenha-se saudável', fn: act(X.diet) } : null,
      a >= 10 ? { icon: '🍔', t: 'Comer besteira', s: a < 18 ? 'Felicidade agora, dor de barriga depois' : 'Felicidade agora, boleto depois', fn: act(X.junk) } : null,
      a >= 6 ? { icon: '⛪', t: 'Ir à igreja / templo', s: 'Karma e paz', fn: act(X.church) } : null,
      a >= 12 ? { icon: '🤲', t: 'Fazer trabalho voluntário', s: 'Karma', fn: act(X.volunteer) } : null
    ]
  };
};
X.gym = () => {
  if (!B.limit('gym', 2)) return { t: 'Você já malhou demais. Dia de descanso também é treino.', icon: '😮‍💨' };
  const ev = Math.random();
  B.stat('hea', B.rand(2, 6)); B.stat('look', B.rand(1, 4)); B.stat('hap', B.rand(0, 3));
  B.incFlag('gym'); B.G.fit = Math.min(14, (B.G.fit || 0) + 4);
  if (ev < 0.06) { B.stat('hea', -8); return { t: 'Você tentou pegar o peso do marombeiro e travou as costas.', icon: '🤕', c: 'bad' }; }
  return { t: B.pick(['Você foi à academia e postou foto no espelho. Obrigatório.', 'Treino de perna! Você não vai conseguir descer escadas amanhã.', 'Você fez esteira olhando o celular por 40 minutos.', 'Você ouviu um "monstro!" do personal. Sentiu-se poderos' + B.o() + '.']), icon: '🏋️', c: 'good' };
};
X.run = () => { if (!B.limit('run', 2)) return { t: 'Seus joelhos pediram arrego.', icon: '🦵' }; if ((B.G.me.hea || 0) < 35 || B.G.me.age >= 85) { B.G.fit = Math.min(14, (B.G.fit || 0) + 1); B.stat('hea', B.rand(0, 2)); B.stat('hap', B.rand(1, 2)); return { t: B.pick(['Correr não dava, então foi uma caminhada leve no parque, com pausa em todo banco.', 'Você deu duas voltas devagar no quarteirão. O médico aprovaria.']), icon: '🚶', c: 'good' }; } B.G.fit = Math.min(14, (B.G.fit || 0) + 3); B.stat('hea', B.rand(2, 5)); B.stat('hap', B.rand(1, 3)); if (B.chance(0.05)) { B.stat('hap', -3); return { t: 'Um cachorro te perseguiu por 3 quarteirões. Melhor treino da sua vida.', icon: '🐕', c: 'bad' }; } return { t: B.pick(['Você correu 5 km no parque e se sentiu atleta olímpic' + B.o() + '.', 'Corrida matinal! Até viu o nascer do sol.', 'Você correu 200 metros e sentou num banco. Conta, sim.']), icon: '🏃', c: 'good' }; };
X.read = () => { if (!B.limit('read', 3)) return { t: 'Sua vista está cansada.', icon: '👓' }; const g0 = B.rand(1, 4) + (B.trait('genio') ? 1 : 0), i0 = B.me().int; B.stat('int', g0); const g = B.me().int - i0; B.stat('hap', 1); B.incFlag('books'); return { t: `Você leu "${B.pick(['Dom Casmurro', 'O Alquimista Bobo', 'Capitães da Areia Movediça', 'Grande Sertão: Bobeiras', 'O Cortiço', 'Harry Bobo e a Pedra Filosofal', 'Pai Rico, Pai Bobo', 'Bobiens: Uma Breve História da Bobeira', 'O Pequeno Bobo', 'A Hora da Bobeira', 'Vidas Bobas', 'Mil Novecentos e Bobinha', 'O Auto da Bobecida'])}". ${g > 0 ? 'Inteligência +' + g + '.' : 'Você já sabia tudo, mas releu pelo prazer.'}`, icon: '📚', c: 'good' }; };
X.library = () => { if (!B.limit('library', 1)) return { t: 'A bibliotecária já te conhece pelo nome.', icon: '🤫' }; B.stat('int', B.rand(2, 5)); if (B.chance(0.1)) { const p = B.newNpc({ rel: 'amigo', age: Math.max(3, B.age() + B.rand(-3, 3)), bond: 55 }); return { t: `Você estudou na biblioteca e fez amizade com ${B.name(p)}, que estava com o mesmo livro.`, icon: '🏛️', c: 'good' }; } return { t: 'Você passou a tarde na biblioteca. Tapete e ar-condicionado. Paraíso.', icon: '🏛️', c: 'good' }; };
X.meditate = () => { if (!B.limit('meditate', 2)) return { t: 'Você já está zen demais.', icon: '🧘' }; B.stat('hap', B.rand(3, 7)); B.stat('hea', 1); const d = B.G.dis.find(x => x.id === 'ansiedade' || x.id === 'insonia'); if (d && B.chance(0.2)) { B.cure(d.id); return { t: `Com a meditação, você se curou de ${B.DISEASES[d.id].name}. Namastê.`, icon: '🧘', c: 'good' }; } return { t: B.pick([`Você meditou por 20 minutos. Pensou ${B.age() < 18 ? 'na prova' : 'no boleto'} em 19 deles.`, 'Ommmm. Você se sentiu em paz.', 'Você dormiu no meio da meditação. Conta como descanso.']), icon: '🧘', c: 'good' }; };
X.spa = () => { if (!B.limit('spa', 1)) return null; if (!B.pay(B.price(600))) return { t: 'Sem dinheiro para o spa.', icon: '💸' }; B.stat('hap', B.rand(5, 10)); B.stat('look', B.rand(1, 3)); return { t: 'Massagem, sauna e pepino nos olhos. Você renasceu.', icon: '🧖', c: 'good' }; };
X.diet = () => { if (!B.limit('diet', 1)) return null; B.G.flags.junk = false; B.stat('hea', B.rand(3, 7)); B.stat('look', B.rand(0, 3)); B.stat('hap', -B.rand(1, 4)); return { t: B.pick(['Você trocou o pão francês por tapioca. Sofrido.', B.age() < 18 ? 'Você comeu brócolis por vontade própria. Tiraram foto.' : 'Dieta low carb: você sonha com coxinha toda noite.', 'Você começou a comer salada. Seu intestino estranhou.']), icon: '🥗', c: 'good' }; };
X.junk = () => { if (!B.limit('junk', 2)) return null; B.G.flags.junk = true; B.stat('hap', B.rand(4, 8)); B.stat('hea', -B.rand(1, 4)); return { t: B.pick(['Você pediu um combo gigante no McBobo\'s. Sem arrependimentos (ainda).', 'Rodízio de pizza até passar mal. Valeu cada fatia.', 'Você comeu o pote de sorvete vendo série triste. O da casa toda.', 'Coxinha, pastel e caldo de cana na feira. Combo dos deuses.']), icon: '🍔' }; };
X.church = () => { if (!B.limit('church', 1)) return null; B.stat('karma', 3); B.stat('hap', B.rand(1, 5)); return { t: B.pick(['Você foi ao culto e cantou bem alto (e desafinado).', 'Você acendeu uma vela e fez um pedido.', 'O sermão foi longo, mas você saiu mais leve.', 'Você foi à missa e cochilou no meio. Deus entende.']), icon: '⛪', c: 'good' }; };
X.volunteer = () => { if (!B.limit('volunteer', 1)) return null; B.stat('karma', B.trait('bondoso') ? 10 : 6); B.stat('hap', B.rand(3, 6)); B.incFlag('volunteer'); return { t: B.pick(['Você serviu sopa num abrigo e ouviu histórias incríveis.', 'Você ajudou num abrigo de animais. Saiu com 37 pelos de cachorro na roupa.', 'Você deu aula de reforço de graça para crianças da comunidade.', 'Você ajudou a limpar a praia. Achou um chinelo, 4 tampinhas e uma sereia (era um saco plástico).']), icon: '🤲', c: 'good' }; };
X.tantrum = () => { if (!B.limit('tantrum', 1)) return null; if (B.chance(0.35)) { B.stat('hap', 8); return { t: 'Você se jogou no chão do mercado e berrou. Ganhou o brinquedo. Vitória!', icon: '🧸', c: 'good' }; } B.parents().forEach(p => B.bond(p, -5)); return { t: 'Você fez birra e levou um "quando chegar em casa a gente conversa".', icon: '😫', c: 'bad' }; };

// ---------- hobbies ----------
X.viewHobbies = () => ({
  title: 'Hobbies',
  items: [{ note: 'Pratique sozinh' + B.o() + ' (grátis) ou faça aulas (mais rápido). Até 4 práticas por ano.' },
  ...Object.entries(B.SKILLS).map(([k, s]) => ({ icon: s.icon, t: s.name, s: X.skillWord(B.skill(k)), meter: { v: B.skill(k), c: '#4d7cfe' }, r: B.skill(k) + '', fn: () => X.practice(k) }))]
});
X.skillWord = v => v >= 90 ? 'Lendári' + B.o() : v >= 70 ? 'Expert' : v >= 50 ? 'Avançad' + B.o() : v >= 25 ? 'Intermediári' + B.o() : v > 0 ? 'Iniciante' : 'Nunca tentou';
// menor de idade: os pais pagam (o dinheiro do NPC fica na base do cpiAt dele) ou, sem eles, a poupança da infância; senão, não cobra nada
const famPay = amt => {
  const G = B.G, ps = B.parents().filter(x => !x.away && x.alive !== false && (x.money || 0) > 0).sort((a, b) => b.money - a.money);
  const has = p => Math.round((p.money || 0) * (G.cpi || 1) / (p.cpiAt || 1));
  if (ps.reduce((t, p) => t + has(p), 0) + (G.kidSave || 0) < amt) return false;
  let left = amt;
  for (const p of ps) { const take = Math.min(has(p), left); B.npcCash(p, -take); left -= take; if (left <= 0) break; }
  if (left > 0) G.kidSave -= left;
  return true;
};
X.famPay = famPay;
X.paga = amt => (B.age() < 18 && famPay(amt)) || B.pay(amt); // conta de menor: primeiro a casa, depois o cofrinho
// quem cria (sempre plural, para o verbo não mudar): 'Seus pais', 'Sua mãe e sua avó', 'Seus avós'... com 1, em minúscula
B.osPais = m => { const ps = B.parents().filter(p => !p.away && p.alive !== false && !B.outraCasa(p)), av = B.npcs('avo').filter(p => !p.away), n = p => B.gp(p, 'seu ', 'sua ') + B.relName(p).toLowerCase(), t = ps.length > 1 ? (ps.every(p => p.rel === 'mae') ? 'suas mães' : 'seus pais') : ps.length && av.length ? `${n(ps[0])} e ${n(av[0])}` : av.length > 1 ? (av.every(p => p.g === 'f') ? 'suas avós' : 'seus avós') : 'os adultos da casa'; return m ? t : B.cap(t); };
X.practice = async k => {
  const s = B.SKILLS[k];
  const i = await UI().modal({ icon: s.icon, title: s.name, text: `Nível atual: ${B.skill(k)} (${X.skillWord(B.skill(k))})`, choices: [{ t: 'Praticar sozinh' + B.o() }, { t: (B.age() < 18 ? (B.parents().some(p => !p.away) ? 'Fazer aulas (a família paga) · ' : 'Fazer aulas (com a poupança) · ') : 'Fazer aulas · ') + B.fmt(B.price(1800)) }, { t: 'Cancelar' }] });
  if (i == null || i === 2) return;
  UI().act(() => {
    if (!B.limit('hobby', 4)) return { t: 'Você já praticou demais este ano.', icon: '😵' };
    if (i === 1 && !(B.age() < 18 ? famPay(B.price(1800)) : B.pay(B.price(1800)))) return { t: B.age() < 18 ? (B.parents().some(p => !p.away) ? 'Em casa, disseram que o dinheiro das aulas não cabe no orçamento deste ano.' : 'O dinheiro das aulas não cabe no orçamento deste ano.') : 'Sem dinheiro para as aulas.', icon: '💸' };
    const g = i === 1 ? B.rand(6, 12) : B.rand(2, 6);
    B.skill(k, g); B.stat('hap', 2);
    if (s.sport) B.stat('hea', 2);
    if (k === 'xadrez' || s.lang || k === 'programacao') B.stat('int', 1);
    const v = B.skill(k);
    if (v >= 100 && !B.flag('master_' + k)) { B.setFlag('master_' + k); B.memory('Dominou ' + s.name, s.icon); }
    const capped = v < 100 && v >= B.skillCap();
    const li = TREINO[k] && B.sys.longas && B.sys.longas.doAno('tr_' + k); // segundo treino do ano: a mesma cena, com o nível novo
    const t = `${li ? li.t.split(` ${s.name}: `)[0] : X.practiceLine(k)} ${s.name}: ${v}.${capped ? ' Pra melhorar mais, só crescendo um pouco.' : ''}`;
    return { t: B.lgt ? B.lgt(t, { ano: 'tr_' + k }) : t, icon: s.icon, c: 'good' };
  });
};
// as artes de quem vira estrela são treinadas todo ano: cada uma tem mais de uma cena
const TREINO = {
  canto: () => ['Você cantou no chuveiro até a água acabar.', 'Você treinou uma nota só, a tarde inteira. O cachorro da rua já sabe qual é.', 'Você gravou a sua voz e ouviu. Depois gravou de novo, sem ouvir.', 'Você cantou de frente para a parede, como mandam. A parede não comentou.', `Você aqueceu a voz no elevador. Subiu sozinh${B.o()}.`],
  atuacao: () => ['Você ensaiou cenas dramáticas na frente do espelho.', 'Você chorou de propósito em quatro minutos. O seu recorde era seis.', 'Você recitou um monólogo na fila do pão. Abriram caminho.', 'Você treinou cair sem se machucar. Caiu bem. Levantar ainda precisa de ensaio.', 'Você passou o dia fingindo que era outra pessoa. Um vizinho cumprimentou a outra pessoa.'],
  futebol: () => ['Você jogou pelada no campinho até escurecer.', 'Você chutou a mesma bola na mesma parede trezentas vezes. A parede ganhou.', 'Você treinou só com a perna ruim. Agora tem uma perna ruim e cansada.', `Você jogou descalç${B.o()} contra gente de chuteira. Voltou com as canelas roxas e um gol.`],
  danca: () => ['Você dançou na frente do espelho até suar.', 'Você decorou uma coreografia inteira ao contrário, porque aprendeu olhando de frente.']
};
X.practiceLine = k => TREINO[k] ? B.freshPick('pr_' + k, TREINO[k]()) : ({
  violao: 'Você tocou a mesma música de luau pela 300ª vez.', piano: 'Você praticou escalas. Os vizinhos reclamaram.', bateria: 'Você tocou bateria, e um quadro do vizinho caiu no tempo certo.',
  desenho: 'Você desenhou um retrato. Ficou parecendo uma batata, mas uma batata expressiva.', escrita: 'Você escreveu um capítulo do seu romance.',
  fotografia: 'Você fotografou o pôr do sol. Igual a todos, mas é o SEU pôr do sol.', programacao: 'Você programou por horas. 90% do tempo foi procurando um ponto e vírgula.',
  culinaria: 'Você cozinhou um prato novo. Ninguém passou mal!', xadrez: 'Você jogou xadrez online e perdeu para uma criança de 9 anos. Aprendeu muito.',
  luta: B.age() < 18 ? 'Você treinou socos no saco de areia imaginando a prova de matemática.' : 'Você treinou socos no saco de areia imaginando seu ex.', natacao: 'Você nadou várias piscinas sem se afogar.', ingles: 'Você assistiu série sem legenda e entendeu 40%.',
  espanhol: 'Você praticou espanhol cantando reggaeton.', japones: 'Você aprendeu kanjis e animes ficaram mais divertidos.', marcenaria: 'Você fez uma prateleira. Ela está torta, mas de pé.', jardinagem: 'Você plantou temperos na janela. O manjericão sobreviveu.'
})[k] || 'Você praticou.';

// ---------- diversão ----------
const TRIPS = [['🏖️', 'Praia no Nordeste', 4000], ['🏔️', 'Serra Gaúcha', 5000], ['🌴', 'Fernando de Noronha', 14000], ['🗽', 'Nova York', 28000], ['🗼', 'Paris', 32000], ['🏯', 'Japão', 38000], ['🦁', 'Safári na África', 45000], ['🏝️', 'Maldivas', 70000], ['🎢', 'Parques em Orlando', 30000], ['🧉', 'Buenos Aires', 9000], ['🏛️', 'Roma', 30000], ['🚀', 'Turismo espacial', 2500000]];
X.viewFun = () => {
  const a = B.age();
  return {
    title: 'Diversão', items: [
      a >= 18 ? { icon: '🪩', t: 'Ir para a balada', s: 'Conhecer gente, perder a voz', fn: act(X.club) } : null,
      { icon: '🎬', t: 'Ir ao cinema', s: a < 18 ? 'A família paga a pipoca' : B.fmt(B.price(60)), fn: act(X.movie) },
      { icon: '🏖️', t: 'Dia de praia', fn: act(X.beach) },
      a >= 12 && B.G.country === 'BR' ? { icon: '🎊', t: 'Pular Carnaval', s: 'Bloquinho e glitter', fn: act(X.carnival) } : null,
      { icon: '🎡', t: 'Ir ao parque de diversões', s: a < 18 ? 'A família paga e segura a bolsa' : B.fmt(B.price(200)), fn: act(X.park) },
      a >= 16 ? { icon: '🎤', t: 'Karaokê com amigos', fn: act(X.karaoke) } : null,
      { icon: '🍖', t: 'Churrasco de domingo', fn: act(X.bbq) },
      a >= 16 ? { h: 'Viagens', r: 'felicidade ↑' } : null,
      a >= 16 && a < 18 ? { note: 'Menor de idade: só viagens nacionais, com a família. O mundo espera seus 18.' } : null,
      ...(a >= 16 ? TRIPS.filter(t => a >= 18 || ['Praia no Nordeste', 'Serra Gaúcha', 'Fernando de Noronha'].includes(t[1])).map(([i, n, c]) => ({ icon: i, t: n, r: B.fmt(B.price(c)), fn: act(() => X.trip(n, c, i)) })) : [])
    ]
  };
};
X.club = () => {
  if (!B.limit('club', 2)) return { t: 'Seu corpo não aguenta mais uma balada este ano.', icon: '🥴' };
  if (!B.pay(B.price(B.rand(80, 300)))) return { t: 'Sem dinheiro nem pro ingresso. A balada fica pra próxima.', icon: '💸' }; B.stat('hap', B.rand(4, 9));
  const r = Math.random();
  if (r < 0.2) { const p = B.newNpc({ rel: 'amigo', age: B.age() + B.rand(-4, 4), bond: B.rand(45, 65) }); return { t: `Você conheceu ${B.name(p)} na balada e viraram amig${B.gpar(p, 'os', 'as')}.`, icon: '🪩', c: 'good' }; }
  if (r < 0.32 && !B.partner() && B.age() >= 16) { const p = B.newNpc({ rel: 'namorado', g: B.sys.people.prefG(), age: B.clamp(B.age() + B.rand(-4, 5), 16, 90), bond: B.rand(50, 70) }); p.together = 0; return { t: `Você ficou com ${B.name(p)} na balada... e vocês começaram a namorar! 💘`, icon: '💘', c: 'good' }; }
  if (r < 0.4) { B.stat('hea', -5); return { t: 'Você exagerou e acordou sem lembrar de nada. Seus amigos lembram de TUDO.', icon: '🥴', c: 'bad' }; }
  if (r < 0.45) { B.money(-B.price(800)); return { t: 'Roubaram seu celular na balada. Clássico.', icon: '📵', c: 'bad' }; }
  return { t: B.pick(['A balada foi épica! Você dançou funk até o DJ ir embora.', 'Você ficou na área VIP de penetra e ainda pediram para você ajudar com o gelo.', 'O DJ tocou sua música favorita e você surtou.']), icon: '🪩', c: 'good' };
};
X.movie = () => { if (!B.limit('movie', 2)) return null; if (B.age() >= 18 && !B.pay(B.price(60))) return { t: 'Sem dinheiro pro ingresso.', icon: '💸' }; B.stat('hap', B.rand(2, 5)); return { t: `Você assistiu "${B.pick(['Os Bobadores: o Penúltimo Ato', 'Tropa de Bobos 7', 'Se Eu Fosse Bobo', 'O Auto da Bobecida 3', 'Velozes e Bobos 15', 'Bobolândia: O Musical'])}" no cinema. ${B.pick(['Pipoca cara, mas valeu.', 'Alguém atendeu o celular no meio do filme.', 'Você chorou no final e fingiu que era cisco.'])}`, icon: '🎬', c: 'good' }; };
X.beach = () => { if (!B.limit('beach', 2)) return null; B.stat('hap', B.rand(3, 7)); if (B.chance(0.15)) { B.stat('hea', -3); return { t: 'Você esqueceu o protetor e ficou parecendo um camarão.', icon: '🦐', c: 'bad' }; } return { t: B.pick(['Dia perfeito: mar, sol, milho cozido e queijo coalho.', 'Você pegou onda e tomou um caldo daqueles.', 'Você ficou na sombra comendo biscoito de polvilho e tomando mate.']), icon: '🏖️', c: 'good' }; };
X.carnival = () => { if (!B.limit('carnival', 1)) return { t: 'Carnaval só uma vez por ano (infelizmente).', icon: '🎊' }; B.stat('hap', B.rand(8, 14)); if (B.age() >= 18 && !B.partner() && B.chance(0.25)) { return { t: 'Você beijou 7 pessoas no bloquinho e não sabe o nome de nenhuma. Carnaval!', icon: '🎊', c: 'good' }; } if (B.chance(0.15)) { B.stat('hea', -4); return { t: 'Você pulou 5 dias seguidos e passou a Quarta de Cinzas na cama.', icon: '🥴' }; } return { t: B.pick(['Você saiu fantasiad' + B.o() + ' de abacaxi no bloco e foi o maior sucesso.', B.age() < 18 ? 'Glitter no cabelo, na orelha e dentro da mochila. O da mochila saiu em abril.' : 'Glitter até em lugares que você nem sabia que existiam.', 'Você desfilou numa escola de samba! A avenida tremeu.']), icon: '🎊', c: 'good' }; };
X.park = () => { if (!B.limit('park', 1)) return null; if (B.age() >= 18 && !B.pay(B.price(200))) return { t: 'Sem dinheiro pro parque.', icon: '💸' }; B.stat('hap', B.rand(4, 8)); if (B.chance(0.1)) return { t: 'Você vomitou na montanha-russa. Em cima das pessoas do carrinho de trás.', icon: '🤢', c: 'bad' }; return { t: 'Você foi em todos os brinquedos radicais e gritou como nunca.', icon: '🎡', c: 'good' }; };
X.karaoke = () => { if (!B.limit('karaoke', 1)) return null; B.stat('hap', B.rand(4, 8)); B.skill('canto', 2); B.friends().forEach(f => B.bond(f, 3)); return { t: B.skill('canto') > 60 ? `Você cantou e ${B.age() < 18 ? 'a sala inteira aplaudiu' : 'o bar inteiro aplaudiu'} de pé!` : `Você cantou "${B.pick(['Saudade de Rodoviária', 'Garçom, Traz Mais Uma', 'Sozinho no Pagode', 'Meu Abrigo É Você', 'Fogo na Paixão'])}" e a voz falhou no refrão. Momento inesquecível.`, icon: '🎤', c: 'good' }; };
X.bbq = () => { if (!B.limit('bbq', 1)) return null; B.stat('hap', B.rand(3, 7)); B.npcs(['mae', 'pai', 'irmao', 'tio', 'primo', 'avo']).forEach(p => B.bond(p, 2)); return { t: B.pick(['Churrasco de domingo: picanha, farofa, pagode e o tio do pavê.', 'Seu tio queimou a carne e culpou o carvão.', 'Teve discussão de futebol e vinagrete. Família reunida.']), icon: '🍖', c: 'good' }; };
// destino com artigo ("para o Japão", "para uma praia do Nordeste"): diário, momento e Zap
const PARA = { 'Praia no Nordeste': 'para uma praia do Nordeste', 'Serra Gaúcha': 'para a Serra Gaúcha', 'Japão': 'para o Japão', 'Safári na África': 'para um safári na África', 'Maldivas': 'para as Maldivas', 'Parques em Orlando': 'para os parques de Orlando' };
X.para = n => PARA[n] || 'para ' + n;
X.trip = (n, c, i) => {
  if (!B.limit('trip', 2)) return { t: 'Você já viajou demais este ano.', icon: '🧳' };
  const cost = B.price(c); if (!B.pay(cost)) return { t: `A viagem custa ${B.fmt(cost)}.`, icon: '💸', c: 'bad' };
  const m = B.trait('aventureiro') ? 2 : 1;
  B.stat('hap', B.rand(8, 16) * m); B.stat('hea', 2); B.incFlag('trips');
  { const k = { 'Nova York': 'US', 'Parques em Orlando': 'US', Paris: 'FR', 'Japão': 'JP', Roma: 'IT', 'Buenos Aires': 'AR', 'Safári na África': 'ZZ', Maldivas: 'MV' }[n]; if (k && B.sys.travel && B.sys.travel.foi) B.sys.travel.foi(k); }
  if (n === 'Turismo espacial') { B.memory('Foi ao espaço!', '🚀'); B.setFlag('space'); return { t: 'VOCÊ FOI AO ESPAÇO! Viu a Terra lá de cima e chorou dentro do capacete.', icon: '🚀', c: 'good big', confetti: true }; }
  const r = Math.random();
  if (r < 0.1) return { t: `Você foi ${X.para(n)}, mas a companhia aérea perdeu sua mala. Passou a viagem de pijama.`, icon: '🧳' };
  if (r < 0.2 && !B.partner() && B.age() >= 18) { const p = B.newNpc({ rel: 'namorado', g: B.sys.people.prefG(), age: B.clamp(B.age() + B.rand(-5, 5), 18, 90), bond: 65, country: ['Nova York', 'Parques em Orlando'].includes(n) ? 'US' : n === 'Paris' ? 'FR' : n === 'Japão' ? 'JP' : n === 'Roma' ? 'IT' : n === 'Buenos Aires' ? 'AR' : B.G.country }); p.together = 0; return { t: `Você foi para ${n} e se apaixonou por ${B.name(p)}! Romance de viagem! 💘`, icon: i, c: 'good' }; }
  B.memory('Viajou ' + X.para(n), i);
  return { t: `Você viajou ${X.para(n)}! ${B.pick(['Fotos incríveis para o Bobogram.', 'Comeu tudo que viu pela frente.', 'Voltou com 3 ímãs de geladeira e saudade.', 'Melhor viagem da sua vida!'])}`, icon: i, c: 'good' };
};

// ---------- apostas ----------
X.viewBets = () => ({
  title: 'Apostas', items: [
    { note: '⚠️ Apostar pode viciar. A casa sempre ganha (quase sempre).' },
    { icon: '🍀', t: 'Mega-Bobo', s: B.fmt(B.price(5)) + ' · escolha 6 números (1 a 60)', fn: () => X.lottery() },
    { icon: '🎫', t: 'Raspadinha', s: B.fmt(B.price(10)), fn: act(X.scratch) },
    { icon: '🃏', t: 'Blackjack', s: 'Chegue a 21 sem estourar', fn: () => X.casino('bj') },
    { icon: '🎰', t: 'Caça-níquel', s: 'Três iguais = prêmio', fn: () => X.casino('slots') },
    { icon: '🎡', t: 'Roleta', s: 'Vermelho ou preto', fn: () => X.casino('roulette') },
    { icon: '🐆', t: 'Jogo do bicho', s: 'Tradição (ilegal) brasileira', fn: act(X.bicho) }
  ]
});
const betAsk = async (title, icon) => {
  const v = await UI().ask(title, `Quanto apostar? Saldo: ${B.fmt(B.G.money)}`, String(Math.min(B.G.money, B.price(100))), { icon, max: 12 });
  const n = Math.round(+String(v || '').replace(/\D/g, ''));
  if (!n) return 0;
  if (n > B.G.money) { await UI().info('Saldo insuficiente', 'Você não tem esse dinheiro.', '💸'); return 0; }
  const cap = B.price(200000); // limite da mesa
  if (n > cap) { await UI().info('Limite da mesa', `A aposta máxima do cassino é ${B.fmt(cap)}. O gerente sorriu e chamou o segurança.`, '🎰'); return cap; }
  return n;
};
X.addict = () => { B.incFlag('bets'); if ((B.G.flags.bets || 0) > 12 && B.chance(0.08)) B.disease('vicio_jogo'); };
X.casino = async kind => {
  if (!B.limit('casino', 5)) return UI().info('Cassino', 'O segurança do cassino pediu para você ir para casa.', '🕴️');
  const bet = await betAsk(kind === 'bj' ? 'Blackjack' : kind === 'slots' ? 'Caça-níquel' : 'Roleta', kind === 'bj' ? '🃏' : kind === 'slots' ? '🎰' : '🎡');
  if (!bet) return;
  B.money(-bet); X.addict();
  const mult = await B.mini[kind === 'bj' ? 'blackjack' : kind === 'slots' ? 'slots' : 'roulette']({ bet });
  UI().act(() => {
    const win = Math.round(bet * mult);
    if (win) B.money(win);
    if (win > B.price(100000)) B.setFlag('bigWin');
    const net = win - bet;
    if (net > 0) B.stat('hap', Math.min(10, 2 + Math.round(Math.log10(net)))); else B.stat('hap', -2);
    return { t: net > 0 ? `Você ganhou ${B.fmt(win)} no cassino! (lucro de ${B.fmt(net)})` : net === 0 ? 'Empate. Você recuperou sua aposta.' : `Você perdeu ${B.fmt(-net)} no cassino.`, icon: net > 0 ? '🤑' : '😩', c: net > 0 ? 'good' : net < 0 ? 'bad' : '' };
  });
};
X.scratch = () => {
  if (!B.limit('scratch', 3)) return { t: 'O dono da lotérica já te olha com pena.', icon: '🎫' };
  const c = B.price(10); if (!B.pay(c)) return { t: 'Sem dinheiro.', icon: '💸' };
  X.addict();
  // valor esperado ~0,7 da aposta (sortudo ~0,8): prêmio pequeno com frequência (1 em 5), o grande quase nunca (1 em 200 mil).
  // A sorte só ajuda nos prêmios pequenos
  const r = Math.random(), s = Math.random() - (B.trait('sortudo') ? 0.03 : 0);
  if (r < 0.000005) { const v = B.price(500000); B.money(v); B.memory('Ganhou na raspadinha', '🎫'); return { t: `RASPOU E GANHOU ${B.fmt(v)}!!! O dono da lotérica pediu pra tirar foto com você.`, icon: '🤑', c: 'good big', confetti: true }; }
  if (r < 0.001005) { const v = B.price(1000); B.money(v); return { t: `Três trevos iguais! Você ganhou ${B.fmt(v)} na raspadinha!`, icon: '🍀', c: 'good' }; }
  if (s < 0.02) { const v = B.price(50); B.money(v); return { t: `Você ganhou ${B.fmt(v)} na raspadinha!`, icon: '🎫', c: 'good' }; }
  if (s < 0.10) { const v = B.price(20); B.money(v); return { t: `Você ganhou ${B.fmt(v)} na raspadinha. Dá pra comprar mais duas (não compre).`, icon: '🎫', c: 'good' }; }
  if (s < 0.20) { B.money(c); return { t: 'Ganhou o valor da raspadinha de volta. Empate técnico com a sorte.', icon: '🎫' }; }
  return { t: B.pick(['Nada. Faltou UM símbolo.', 'Não foi dessa vez.', '"Tente outra vez." Você vai tentar.', 'Dois trevos e uma ferradura. Quase!']), icon: '🎫' };
};
X.bicho = () => {
  if (!B.limit('bicho', 2)) return null;
  const c = B.price(20); if (!B.pay(c)) return { t: 'Sem dinheiro.', icon: '💸' };
  X.addict(); B.stat('karma', -1);
  const bichos = ['avestruz', 'águia', 'burro', 'borboleta', 'cachorro', 'cabra', 'carneiro', 'camelo', 'cobra', 'coelho', 'cavalo', 'elefante', 'galo', 'gato', 'jacaré', 'leão', 'macaco', 'porco', 'pavão', 'peru', 'touro', 'tigre', 'urso', 'veado', 'vaca'];
  const mine = B.pick(bichos), res = B.chance(1 / 25 + (B.trait('sortudo') ? 0.03 : 0)) ? mine : B.pick(bichos);
  const no = b => (['águia', 'borboleta', 'cabra', 'cobra', 'vaca'].includes(b) ? 'na ' : 'no ') + b;
  if (mine === res) { const v = c * 18; B.money(v); return { t: `Você jogou ${no(mine)} e DEU ${mine.toUpperCase()}! Ganhou ${B.fmt(v)}.`, icon: '🐆', c: 'good' }; }
  return { t: `Você jogou ${no(mine)}, mas deu ${res}.`, icon: '🐆' };
};
X.lottery = async () => {
  if (!B.limit('lottery', 3)) return UI().info('Mega-Bobo', 'Você já jogou demais este ano.', '🍀');
  const v = await UI().ask('Mega-Bobo', 'Digite 6 números de 1 a 60 separados por espaço (ou deixe em branco para Surpresinha):', '', { icon: '🍀', max: 30, placeholder: 'ex.: 4 8 15 16 23 42' });
  if (v === null) return;
  let nums = (v || '').split(/[^0-9]+/).map(Number).filter(n => n >= 1 && n <= 60);
  nums = [...new Set(nums)].slice(0, 6);
  while (nums.length < 6) { const n = B.rand(1, 60); if (!nums.includes(n)) nums.push(n); }
  UI().act(() => {
    if (!B.pay(B.price(5))) return { t: 'Sem dinheiro para a aposta.', icon: '💸' };
    X.addict();
    const draw = [];
    // sorte: chance minúscula de acertar
    // chances perto das de verdade (sena 1 em 50 mi, quina 1 em 150 mil, quadra 1 em 2.300, terno 1 em 66): valor esperado ~0,4 da aposta
    const luck = B.trait('sortudo') ? 2 : B.trait('azarado') ? 0.5 : 1;
    const hit = Math.random() < 0.00000002 * luck ? 6 : Math.random() < 0.0000065 * luck ? 5 : Math.random() < 0.00043 * luck ? 4 : Math.random() < 0.015 * luck ? 3 : B.rand(0, 2);
    const pool = nums.slice(0, hit);
    while (draw.length < 6) { const n = pool.length ? pool.shift() : B.rand(1, 60); if (!draw.includes(n) && (draw.length < hit || !nums.includes(n))) draw.push(n); }
    draw.sort((a, b) => a - b);
    const prizes = { 3: 20, 4: 1500, 5: 60000, 6: 30000000 };
    const txt = `Seus números: ${nums.sort((a, b) => a - b).join(' · ')}\nSorteados: ${draw.join(' · ')}\nAcertos: ${hit}`;
    if (hit >= 3) {
      const pz = B.price(prizes[hit]); B.money(pz);
      if (hit === 6) { B.memory('GANHOU NA MEGA-BOBO', '🍀'); B.setFlag('lotteryWin'); B.fame(10); return { t: `${txt}\n\nVOCÊ GANHOU NA MEGA-BOBO!!! ${B.fmt(pz)}! 🍀🍀🍀`, icon: '🤑', c: 'good big', confetti: true }; }
      if (hit === 3) return { t: `${txt}\n\nTerno! Você ganhou ${B.fmt(pz)}. Dá pra pagar a próxima aposta e ainda sobra pro cafezinho.`, icon: '🍀', c: 'good' };
      return { t: `${txt}\n\n${hit === 5 ? 'QUINA! Faltou um número! Mesmo assim' : 'Quadra!'} Você ganhou ${B.fmt(pz)}!`, icon: '🍀', c: 'good', confetti: hit === 5 };
    }
    return { t: `${txt}\n\nNão foi dessa vez.`, icon: '🍀' };
  });
};

// ---------- licenças ----------
X.LIC = [
  { k: 'carro', icon: '🚗', t: 'Habilitação de carro (CNH B)', min: 18, cost: 3200 },
  { k: 'moto', icon: '🏍️', t: 'Habilitação de moto (CNH A)', min: 18, cost: 2200 },
  { k: 'barco', icon: '⛵', t: 'Arrais amador (barco)', min: 18, cost: 1800 },
  { k: 'piloto', icon: '✈️', t: 'Brevê de piloto privado', min: 18, cost: 90000 }
];
X.viewLic = () => ({ title: 'Licenças', items: X.LIC.map(l => ({ icon: l.icon, t: l.t, s: B.G.licenses[l.k] ? '✅ Você tem' : `Autoescola/curso: ${B.fmt(B.price(l.cost))}`, dis: B.age() < l.min, fn: B.G.licenses[l.k] ? null : act(() => X.license(l)) })) });
X.license = async l => {
  if (B.age() < l.min) return { t: `Idade mínima: ${l.min}.`, icon: '🙅' };
  if (!B.limit('lic_' + l.k, 1)) return { t: 'Você já tentou este ano. Tente de novo ano que vem.', icon: '⏳' };
  const c = B.price(l.cost); if (!B.pay(c)) return { t: `O curso custa ${B.fmt(c)}.`, icon: '💸', c: 'bad' };
  const r = await B.mini.quiz({ title: l.icon + ' Prova teórica', sub: 'Acerte 3 de 4', n: 4, pool: (B.PROVAS && (l.k === 'moto' ? B.PROVAS.moto.concat(B.DRIVING.slice(0, 10)) : B.PROVAS[l.k])) || (B.DRIVING.length ? B.DRIVING : null), time: 20 });
  if (r.correct < 3) return { t: `Você foi reprovad${B.o()} na prova teórica (${r.correct}/4). O dinheiro ${l.k === 'carro' || l.k === 'moto' ? 'da autoescola' : 'do curso'} foi pro ralo.`, icon: '📝', c: 'bad' };
  if (l.k === 'carro' || l.k === 'moto') {
    const p = await B.mini.timing(l.k === 'moto' ? { title: '🏍️ Prova prática', sub: 'O oito entre os cones: pare no verde!', speed: 1.1 } : { title: '🚦 Prova prática', sub: 'Baliza! Pare na vaga (zona verde).', speed: 1.1 });
    if (p === 0) return { t: B.pick(l.k === 'moto' ? ['Você pôs o pé no chão no meio do oito. Reprovad' + B.o() + '!', 'O cone caiu, e você foi junto fazer companhia. Reprovad' + B.o() + '.', 'A moto morreu na largada. O examinador anotou com prazer.'] : ['Você bateu no cone da baliza. Reprovad' + B.o() + '!', 'Você deixou o motor morrer 3 vezes na subida. Reprovad' + B.o() + '.', 'Você esqueceu a seta. O examinador anotou com prazer.']), icon: '🚧', c: 'bad' };
  }
  B.G.licenses[l.k] = B.G.year;
  B.memory('Tirou ' + l.t.charAt(0).toLowerCase() + l.t.slice(1), l.icon);
  return { t: `Aprovad${B.o()}! Você agora tem ${l.t.charAt(0).toLowerCase() + l.t.slice(1)}.${l.k === 'carro' ? ' Primeira coisa: buzinar sem motivo.' : ''}`, icon: l.icon, c: 'good', confetti: true };
};

// ---------- emigrar ----------
X.viewEmigrate = () => ({ title: 'Emigrar', items: [{ note: `Você mora em ${B.G.city}, ${B.COUNTRIES[B.G.country].name}. Mudar custa ${B.fmt(B.price(15000))}. Idiomas ajudam a se adaptar.` }, ...Object.entries(B.COUNTRIES).filter(([k]) => k !== B.G.country).map(([k, c]) => ({ icon: c.flag, t: c.name, fn: act(() => X.emigrate(k)) }))] });
X.emigrate = async k => {
  const c = B.COUNTRIES[k], G = B.G, praLa = B.sys.travel && B.sys.travel.praP ? B.sys.travel.praP(k) : 'para ' + c.name;
  const perde = (G.job ? ['o emprego atual'] : []).concat(G.career && G.career.pol && G.career.pol.office ? ['o mandato'] : [], G.career && G.career.fb && ['pro', 'base'].includes(G.career.fb.stage) ? ['o contrato com o ' + G.career.fb.club] : [], ['facul', 'tecnico', 'pos'].includes(G.edu.stage) ? ['a matrícula no curso'] : []);
  if (!await UI().confirm('Emigrar?', `Mudar ${praLa}? ${perde.length ? 'Você perde ' + (perde.length > 1 ? perde.slice(0, -1).join(', ') + ' e ' : '') + perde[perde.length - 1] + '.' : 'Daqui, só cabe o que couber na mala.'}`, 'Fazer as malas', 'Ficar', c.flag)) return null;
  const cost = B.price(15000); if (!B.pay(cost)) return { t: `Você precisa de ${B.fmt(cost)} para a mudança.`, icon: '💸', c: 'bad' };
  if (['US', 'GB', 'CA', 'JP', 'AU'].includes(k) && B.chance(0.3 - B.skill(c.lang === 'en' ? 'ingles' : c.lang === 'ja' ? 'japones' : 'ingles') / 400)) { B.money(cost / 2); return { t: `Seu visto ${praLa} foi negado no consulado. "Volte sempre (pra casa)."`, icon: '🛂', c: 'bad' }; }
  if (G.job) B.sys.career.quit(true);
  if (B.sys.special && B.sys.special.endFor) B.sys.special.endFor(G, ['pol', 'edu', 'fb']); // mandato, matrícula e clube não atravessam a fronteira
  // o par: cônjuge vai junto; namoro/noivado decide na hora
  const pt = B.partner(); let ptTxt = '';
  if (pt && pt.rel === 'conjuge') ptTxt = B.sys.travel && B.sys.travel.born && B.sys.travel.born(G) === k ? ` ${B.first(pt)} veio junto, com quatro malas e o travesseiro debaixo do braço.` : ` ${B.first(pt)} foi junto, com três malas e o travesseiro debaixo do braço.`;
  else if (pt) {
    const i = await UI().modal({ icon: '🧳', title: 'E o namoro?', text: `${B.first(pt)} ficou olhando suas malas, sem comentário. Vai junto ${praLa} ou o amor fica no portão de embarque?`, choices: [{ t: `Chamar ${B.first(pt)} pra ir junto`, cls: 'primary' }, { t: 'Terminar com carinho antes de ir' }] });
    if (i === 0 && B.chance(B.clamp((pt.bond || 50) / 100 + (pt.rel === 'noivo' ? 0.25 : 0.1), 0.1, 0.95))) { B.bond(pt, 6); pt.livesWith = true; ptTxt = ` ${B.first(pt)} topou e foi junto. Amor com passaporte carimbado!`; }
    else { pt.rel = 'ex'; pt.bond = Math.min(pt.bond || 0, 40); B.stat('hap', -6); ptTxt = i === 0 ? ` ${B.first(pt)} disse que não largava a vida aqui. Vocês se despediram no aeroporto, com direito a trilha sonora triste.` : ` Você e ${B.first(pt)} terminaram antes do embarque. Doeu, mas foi com carinho.`; }
  }
  // o cônjuge que trabalhava longe larga o emprego de lá, e filho crescido vai atrás
  const volta = !!(B.sys.travel && B.sys.travel.born && B.sys.travel.born(G) === k), KX = B.sys.casal, cs = pt && pt.rel === 'conjuge' && KX && KX.rd ? KX.rd(G) : null, lg = cs && cs.c && cs.c[pt.id] && cs.c[pt.id].e && cs.c[pt.id].e.longe;
  if (lg && lg[1] === 0 && !lg[2]) { lg[2] = 1; ptTxt = ` ${B.first(pt)} largou o emprego a nove horas de casa e ${volta ? 'veio' : 'foi'} junto. Do aeroporto em diante, vocês voltaram a brigar pelo mesmo cobertor.`; }
  const gr = B.kids().filter(p => p.age >= 18 && !p.away);
  if (gr.length) { const fem = gr.every(p => p.g === 'f'), nm = gr.map(p => B.first(p)), nms = nm.length > 1 ? nm.slice(0, -1).join(', ') + ' e ' + nm[nm.length - 1] : nm[0]; ptTxt += gr.length > 1 ? ` ${nms}, já ${fem ? 'adultas, ' : 'adultos, '}${volta ? 'vieram' : 'foram'} atrás no mesmo ano, cada ${fem ? 'uma' : 'um'} com a sua mala e a sua desculpa.` : ` ${nms}, já ${fem ? 'adulta, ' : 'adulto, '}${volta ? 'veio' : 'foi'} atrás no mesmo ano, com uma mala e a desculpa de que era só para ajudar na mudança.`; }
  // quem volta para o país onde nasceu volta para a sua cidade
  const nt = G.cd && G.cd.natal && (G.cd.nk || 'BR') === k ? G.cd.natal : null;
  G.country = k; G.city = nt || B.pick(c.cities); G.home = null; G.rent = null;
  B.stat('hap', B.rand(-5, 12));
  const langSkill = c.lang === 'en' ? 'ingles' : c.lang === 'es' ? 'espanhol' : c.lang === 'ja' ? 'japones' : null;
  if (langSkill && B.skill(langSkill) < 30) B.stat('hap', -6);
  B.incFlag('countries');
  B.memory((B.sys.travel && B.sys.travel.born && B.sys.travel.born(G) === k ? 'Voltou ' : 'Mudou-se ') + praLa, c.flag); // lido por filme.js, album.js, travel.js e senior.js
  const casa = B.sys.travel && B.sys.travel.chegou ? B.sys.travel.chegou(G) : '';
  if (casa) return { t: (ptTxt + ' ' + casa).trim(), icon: c.flag, c: 'good' };
  return { t: `Você se mudou ${B.praCid(G.city)}, ${c.name} ${c.flag}! ${langSkill && B.skill(langSkill) < 30 ? 'Você não entende nada do que falam, mas sorri e acena.' : 'Vida nova!'}${ptTxt}`, icon: c.flag, c: 'good' };
};

// ---------- loucuras ----------
X.viewCrazy = () => ({
  title: 'Loucuras', items: [
    { icon: '🪂', t: 'Pular de paraquedas', s: B.fmt(B.price(1200)), dis: B.age() < 18, fn: act(X.skydive) },
    { icon: '🏆', t: 'Tentar quebrar um recorde mundial', fn: act(X.record) },
    { icon: '📺', t: 'Participar de programa de auditório', fn: act(X.tvshow) },
    B.age() < 18 ? null : { icon: '🛸', t: 'Procurar ETs em Varginha', fn: act(X.ufo) },
    { icon: '🏔️', t: 'Escalar o Everest', s: B.age() > 75 || (B.G.me.hea || 0) < 60 ? 'Exige menos de 75 anos e saúde boa' : B.fmt(B.price(300000)), dis: B.age() < 18 || B.age() > 75 || (B.G.me.hea || 0) < 60, fn: act(X.everest) },
    B.age() < 12 ? null : { icon: '🧙', t: 'Consultar uma cartomante', s: B.fmt(B.price(100)), fn: act(X.tarot) },
    B.age() < 14 ? null : { icon: '🌶️', t: 'Desafio da pimenta mais forte do mundo', fn: act(X.pepper) },
    B.age() < 14 ? null : { icon: '🐂', t: 'Montar num touro mecânico', fn: act(X.bull) }
  ]
});
X.skydive = () => { if (B.age() < 18) return { t: 'Paraquedas só a partir dos 18 anos.', icon: '🪂' }; if (!B.limit('sky', 1)) return null; if (!B.pay(B.price(1200))) return { t: 'Sem dinheiro.', icon: '💸' }; if (B.chance(0.003)) { B.die('paraquedas não abriu'); return { t: 'O paraquedas não abriu.', icon: '🪂', c: 'bad big' }; } B.stat('hap', 15); B.setFlag('skydive'); B.memory('Pulou de paraquedas', '🪂'); return { t: 'Você pulou de 4 mil metros gritando "MÃEEEE". Inesquecível!', icon: '🪂', c: 'good' }; };
X.record = () => { if (!B.limit('record', 1)) return null; const r = B.pick(['mais tempo equilibrando uma colher no nariz', 'mais coxinhas comidas em 1 minuto', 'maior quantidade de camisetas vestidas ao mesmo tempo', 'mais tempo sem piscar', 'mais pulos de corda em 1 minuto']); if (B.chance(0.12)) { B.fame(6); B.memory('Quebrou um recorde mundial', '🏆'); B.setFlag('worldRecord'); return { t: `VOCÊ QUEBROU O RECORDE MUNDIAL de ${r}! Está no Livro dos Recordes Bobos!`, icon: '🏆', c: 'good big', confetti: true }; } return { t: `Você tentou o recorde de ${r}, mas ficou longe. Pelo menos se divertiu.`, icon: '🏆' }; };
X.tvshow = () => { if (!B.limit('tv', 1)) return null; const r = Math.random(); if (r < 0.15) { const v = B.price(B.rand(10000, 300000)); B.money(v); B.fame(4); return { t: `Você foi ao ${B.pick(['Domingão do Bobão', 'Programa do Tio Bobinho', 'Show do Milhão de Bobos'])} e ganhou ${B.fmt(v)} na roleta! O apresentador gritou até ficar rouco.`, icon: '📺', c: 'good big' }; } if (r < 0.5) { B.fame(1); return { t: 'Você ficou na plateia do programa e apareceu 2 segundos na TV acenando. Sua tia gravou.', icon: '📺' }; } return { t: 'Você tentou entrar no programa, mas a fila estava dando a volta no quarteirão.', icon: '📺' }; };
X.ufo = () => { if (!B.limit('ufo', 1)) return null; if (B.chance(0.03)) { B.setFlag('abducted'); B.memory('Foi abduzid' + B.o() + ' por ETs', '🛸'); B.stat('int', 5); return { t: 'Você FOI ABDUZID' + B.o().toUpperCase() + '! Os ETs te devolveram 3 dias depois com um corte de cabelo novo.', icon: '🛸', c: 'good big' }; } return { t: 'Você passou a noite em Varginha olhando pro céu. Viu um satélite e um drone de casamento.', icon: '🛸' }; };
X.everest = () => { if (B.age() < 18) return { t: 'Expedição ao Everest só a partir dos 18 anos.', icon: '🏔️' }; if (B.age() > 75 || (B.G.me.hea || 0) < 60) return { t: 'A agência de expedições pediu um atestado médico. O seu não passaria nem no acampamento base.', icon: '🏔️' }; if (!B.limit('everest', 1)) return null; if (!B.pay(B.price(300000))) return { t: 'Sem dinheiro para a expedição.', icon: '💸' }; if (B.G.me.hea < 50) { B.stat('hea', -15); return { t: 'Você desistiu no acampamento base com falta de ar.', icon: '🏔️', c: 'bad' }; } if (B.chance(0.04)) { B.die('avalanche no Everest'); return { t: 'Uma avalanche...', icon: '🏔️', c: 'bad big' }; } if (B.chance(0.6)) { B.memory('Chegou ao topo do Everest', '🏔️'); B.setFlag('everest'); B.stat('hap', 20); B.fame(3); return { t: 'Você chegou ao topo do mundo! Fincou uma bandeira do Brasil e chorou de emoção.', icon: '🏔️', c: 'good big', confetti: true }; } B.stat('hea', -10); return { t: 'O tempo fechou e você teve que voltar a 300 metros do topo.', icon: '🏔️', c: 'bad' }; };
X.tarot = () => { if (!B.limit('tarot', 1)) return null; if (!B.pay(B.price(100))) return null; return { t: `A cartomante disse: "${B.pick(['Vejo um grande amor... ou uma grande conta de luz.', 'Você vai viajar. Talvez para o mercado.', 'Cuidado com uma pessoa de nome começando com vogal.', 'Grandes riquezas te aguardam... no próximo ano. Ou no outro.', 'Vejo sucesso! Ou é mancha na carta, não sei.'])}"`, icon: '🔮' }; };
X.pepper = () => { if (!B.limit('pepper', 1)) return null; if (B.chance(0.5)) { B.fame(1); B.stat('hap', 5); return { t: 'Você comeu a pimenta sem piscar. Os presentes te aplaudiram de pé.', icon: '🌶️', c: 'good' }; } B.stat('hea', -4); return { t: 'Você chorou, suou, viu a sua vida passar diante dos olhos e bebeu 4 litros de leite.', icon: '🥵', c: 'bad' }; };
X.bull = () => { if (!B.limit('bull', 1)) return null; if (B.chance(0.35 + (B.trait('atleta') ? 0.2 : 0))) { B.stat('hap', 6); return { t: 'Você ficou 8 segundos no touro mecânico! Peão de rodeio raiz!', icon: '🐂', c: 'good' }; } B.stat('hea', -3); return { t: 'O touro te arremessou em 1,2 segundos. Plateia em êxtase.', icon: '🤕', c: 'bad' }; };

// ---------- tatuagem ----------
X.viewTattoo = () => (B.sys.espelho && B.sys.espelho.estudio) ? B.sys.espelho.estudio() : ({ title: 'Tatuagem & piercing', items: [['🌹', 'Tatuagem de rosa', 600], ['🐉', 'Dragão nas costas', 3500], ['💖', 'Nome do amor em um coração', 400], ['🔤', 'Frase em chinês (você não sabe o que significa)', 300], ['🦋', 'Borboleta delicada', 350], ['💀', 'Caveira no braço inteiro', 4000], ['💍', 'Piercing no nariz', 150], ['👂', 'Alargador', 100]].map(([i, n, c]) => ({ icon: i, t: n, r: B.fmt(B.price(c)), fn: act(() => X.tattoo(n, c, i)) })) });
X.tattoo = (n, c, i) => {
  if (B.sys.espelho && B.sys.espelho.tatuar) return B.sys.espelho.tatuar(n, c, i); // desenho, lugar e cobertura: js/sys/espelho.js
  if (!B.limit('tattoo', 2)) return { t: 'O tatuador mandou cicatrizar antes de fazer outra.', icon: '🩹' };
  if (!B.pay(B.price(c))) return { t: 'Sem dinheiro.', icon: '💸' };
  B.incFlag('tattoos');
  let extra = '';
  if (n.includes('amor')) { const p = B.partner(); extra = p ? ` Você tatuou "${B.first(p)}".` : ' Você tatuou o nome de um crush que nem sabe que você existe.'; }
  if (B.chance(0.15)) { B.stat('look', -3); return { t: `O resultado (${n.toLowerCase()}) ficou torto.${extra} O tatuador disse que "é estilo".`, icon: i, c: 'bad' }; }
  B.stat('look', B.rand(0, 3)); B.stat('hap', 4);
  return { t: `Você fez: ${n.toLowerCase()}.${extra} Ficou ótimo!`, icon: i, c: 'good' };
};

// ---------- testamento / nome ----------
X.viewWill = () => {
  const G = B.G;
  const opts = G.npcs.filter(p => p.alive && (['filho', 'conjuge', 'neto', 'irmao', 'melhoramigo', 'namorado', 'noivo', 'enteado', 'afilhado'].includes(p.rel) || (p.af && p.rel === 'sobrinho')));
  return { title: 'Testamento', items: [{ note: 'Escolha um herdeiro universal. Sem testamento, tudo é dividido entre cônjuge e filhos (com 8% de imposto).' }, { icon: '⚖️', t: 'Divisão legal (padrão)', hot: !G.flags.heir, fn: () => { G.flags.heir = null; UI().refresh(); UI().toast('Testamento: divisão legal', '⚖️'); } }, ...opts.map(p => ({ av: p, t: B.name(p), s: B.relName(p), hot: G.flags.heir === p.id, fn: () => { G.flags.heir = p.id; UI().refresh(); UI().toast('Herdeiro: ' + B.first(p), '📝'); } })), { icon: '🐈', t: 'Deixar tudo para um gato', s: 'Por que não?', hot: G.flags.heir === 'gato', fn: () => { G.flags.heir = 'gato'; UI().refresh(); UI().toast('Sua fortuna vai para um gato.', '🐈'); } }] };
};
X.rename = async () => {
  const G = B.G;
  const n = await UI().ask('Novo nome', 'Qual seu novo primeiro nome?', G.me.first, { icon: '✏️', max: 18 });
  if (!n || n === G.me.first) return null;
  if (!B.pay(B.price(1500))) return { t: 'Sem dinheiro para o cartório.', icon: '💸' };
  const old = G.me.first; G.me.first = n.replace(/[<>]/g, '').slice(0, 18);
  return { t: `Você mudou seu nome de ${old} para ${G.me.first}. Sua mãe continua te chamando do jeito antigo.`, icon: '✏️' };
};
})();

/* processos e caridade */
(function () {
const B = window.B, X = B.sys.acts, UI = () => B.ui;
const SUITS = [
  { icon: '✈️', t: 'Companhia aérea', d: 'a companhia aérea', s: 'Perderam sua mala (de novo)', win: 0.7, pay: [3000, 15000] },
  { icon: '🍔', t: 'Lanchonete', d: 'a lanchonete', s: 'Tinha um fio de cabelo no lanche', win: 0.45, pay: [1000, 8000] },
  { icon: '🏢', t: 'Ex-patrão', d: 'o ex-patrão', s: 'Horas extras nunca pagas', win: 0.6, pay: [8000, 80000], need: () => (B.G.jobsHad || []).length > 0 },
  { icon: '🏚️', t: 'Vizinho', d: 'o vizinho', s: 'A infiltração dele estragou seu teto', win: 0.55, pay: [2000, 20000] },
  { icon: '📱', t: 'Operadora de celular', d: 'a operadora de celular', s: 'Cobraram um plano que você nunca pediu', win: 0.75, pay: [2000, 10000] },
  { icon: '🏦', t: 'Banco', d: 'o banco', s: 'Juros abusivos', win: 0.35, pay: [5000, 60000] },
  { icon: '⭐', t: 'Uma celebridade', d: 'uma celebridade', s: 'Ela pisou no seu pé num show', win: 0.15, pay: [20000, 500000] },
  { icon: '🐦', t: 'O papagaio do vizinho', d: 'o papagaio do vizinho', s: 'Danos morais por xingamentos diários', win: 0.1, pay: [500, 3000] }
];
X.viewSue = () => ({ title: 'Processar alguém', items: [{ note: 'Advogado custa ' + B.fmt(B.price(2500)) + '. Um processo por ano. A Justiça pode demorar (e falhar).' }, ...SUITS.filter(s => !s.need || s.need()).map(s => ({ icon: s.icon, t: s.t, s: s.s, r: `${Math.round(s.win * 100)}%`, fn: () => UI().act(() => X.sue(s)) }))] });
X.sue = s => {
  if (!B.limit('sue', 1)) return { t: 'Seu advogado disse para esperar o processo atual andar. (Ele não anda.)', icon: '⚖️' };
  const c = B.price(2500);
  if (!B.pay(c)) return { t: `Você precisa de ${B.fmt(c)} para o advogado.`, icon: '💸', c: 'bad' };
  let p = s.win + (B.trait('malandro') ? 0.08 : 0) + (B.trait('sortudo') ? 0.05 : 0) + (B.G.flags.oab ? 0.1 : 0);
  if (B.chance(p)) {
    const v = B.price(B.rand(s.pay[0], s.pay[1]));
    B.money(v); B.stat('hap', 6); B.incFlag('suitsWon');
    if (v > B.price(100000)) B.memory(`Ganhou um processo contra ${s.d}`, '⚖️');
    return { t: `Você ganhou o processo contra ${s.d}! Indenização de ${B.fmt(v)}. O juiz até piscou pra você.`, icon: '⚖️', c: 'good' };
  }
  B.stat('hap', -4);
  return { t: B.pick([`Você perdeu o processo contra ${s.d}. O juiz disse que foi "mero aborrecimento".`, 'Processo arquivado por falta de provas. Seu advogado já mandou a conta.', 'A outra parte tinha um advogado de terno mais caro. Você perdeu.']), icon: '⚖️', c: 'bad' };
};
X.donate = async () => {
  const G = B.G;
  if (G.money <= 0) return { t: 'Você não tem dinheiro para doar agora. Mas pode fazer trabalho voluntário!', icon: '💝' };
  if (!B.limit('donate', 2)) return { t: 'Você já doou este ano. A ONG agradece (e manda boleto ano que vem).', icon: '💝' };
  const opts = [10, 100, 1000, 10000, 100000, 1000000].map(v => B.price(v)).filter(v => v <= G.money);
  const causes = ['um abrigo de animais', 'um hospital infantil', 'um banco de alimentos', 'a escola pública do bairro', 'uma ONG ambiental'];
  const cause = B.pick(causes);
  const i = await UI().modal({ icon: '💝', title: 'Doar para ' + cause, text: 'Quanto você quer doar?', choices: opts.map(v => ({ t: B.fmt(v) })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  const v = opts[i];
  B.money(-v);
  const k = Math.min(20, Math.round(2 + Math.log10(v / G.cpi) * 2.5)) * (B.trait('bondoso') ? 1.5 : 1);
  B.stat('karma', Math.round(k)); B.stat('hap', Math.min(12, Math.round(k / 1.5)));
  G.flags.donated = (G.flags.donated || 0) + v / G.cpi;
  if (v / G.cpi >= 1e6) { B.fame(4); B.memory('Doou R$ 1 milhão para caridade', '💝'); }
  return { t: `Você doou ${B.fmt(v)} para ${cause}. ${v / G.cpi >= 100000 ? 'Saiu até no jornal!' : B.freshPick('ac_doou', ['Seu coração ficou quentinho.', 'Mandaram um recibo e um desenho. Você guardou o desenho.', 'Segredo total. Você contou só para três pessoas.', 'A moça agradeceu e perguntou se você tinha certeza do valor.', 'Botaram o seu primeiro nome num azulejo, com um erro de digitação.', 'Você saiu de lá andando devagar.'])}`, icon: '💝', c: 'good' };
};
})();
