/* BoboLife — Meia-idade (35–60): crise dos 40, filhos adolescentes, pais idosos, cartão, reforma infinita, vizinhos, hobbies, nostalgia e tecnologia que ninguém entende */
'use strict';
(function () {
const B = window.B;

// ---------- utilidades do pacote ----------
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const S = (k, d) => B.stat(k, d);
const one = a => (a && a.length ? B.pick(a) : null);
const sorte = () => (B.trait('sortudo') ? 0.12 : 0) - (B.trait('azarado') ? 0.12 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const esperto = (b = 0.45) => L(b + ((B.me().int || 50) - 50) / 120 + (B.trait('genio') ? 0.15 : 0) + (B.trait('esforcado') ? 0.08 : 0));
const o = p => B.gp(p, 'o', 'a');
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const dele = p => B.gp(p, 'dele', 'dela');
const quem = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${B.first(p)}`;
const Quem = p => B.cap(quem(p));
const pai = () => B.g('pai', 'mãe');
const semLuto = G => !(B.sys.festas && B.sys.festas.luto && B.sys.festas.luto(G));
const filhoEntre = (a, b) => one(B.kids().filter(k => k.age >= a && k.age <= b));
const paiVelho = min => one(B.parents().filter(p => p.age >= min && !p.away));
const casa = () => { const G = B.G; return G.home ? (G.assets.find(a => a.uid === G.home && a.kind === 'casa') || null) : null; };
// carro "de quatro rodas" (sem bicicleta, patinete ou moto)
const carro = () => one(B.G.assets.filter(a => a && a.kind === 'carro' && a.cat !== 'bike' && !/^(moto|patinete|bicicleta)/i.test(a.name || '')));
const lic = k => !!(B.G.licenses && B.G.licenses[k]);
const fit = d => { B.G.fit = Math.min(14, (B.G.fit || 0) + d); };
const familia = () => B.npcs(['mae', 'pai', 'irmao', 'tio', 'primo', 'avo', 'sobrinho', 'cunhado']);
// flags com ano: sagas e cooldowns
const desde = (k, n) => { const y = B.flag(k); return typeof y === 'number' && !B.flag(k + '_x') && B.G.year - y >= n; }; // _x: o assunto já teve o fim contado (PAR, no pé do arquivo)
const livre = (k, n) => { const y = B.flag(k); return typeof y !== 'number' || B.G.year - y >= n; };
const marca = k => B.setFlag(k, B.G.year);
// kids2 (filhos que crescem) é a fonte da verdade sobre a vida do filho (formatura do médio, carteira, empréstimos)
const K2 = () => (B.sys && B.sys.kids2) || null;
const kdFez = (k, id) => !!(K2() && K2().did(k, id));
const kdCnh = k => !!(k && k.kd && k.kd.cnh);
// preparo pro vestibular conversado aqui vale como o "Ano de vestibular" do kids2 (bônus no ENEM dele)
const kdBonus = (k, b) => { const d = K2() && K2().info(k); if (d) d.bonus = Math.max(d.bonus || 0, b); };
const anoForm = () => B.G.year - B.age() + 18;
// vizinho fixo da vida (aparece em vários eventos)
const VIZ = { m: ['Valdemar', 'Arlindo', 'Josué', 'Edvaldo', 'Carlão'], f: ['Cleide', 'Rosângela', 'Sueli', 'Marlene', 'Vera'] };
const vizG = () => { if (!B.flag('md_viz')) { const g = B.chance(0.5) ? 'm' : 'f'; B.setFlag('md_viz', B.pick(VIZ[g])); B.setFlag('md_viz_g', g); } return B.flag('md_viz_g') === 'f' ? 'f' : 'm'; };
const vz = () => (vizG() === 'f' ? 'Dona ' : 'Seu ') + B.flag('md_viz');
const proViz = () => (vizG() === 'f' ? 'pra ' : 'pro ') + vz();
const vzEle = () => (vizG() === 'f' ? 'ela' : 'ele');
const vzDele = () => (vizG() === 'f' ? 'dela' : 'dele');
// pais que faleceram há pouco (marcados pelo hook abaixo)
const morto = (n = 4) => one(B.allNpcs(['mae', 'pai']).filter(p => !p.alive && !p.away && typeof p.mdDied === 'number' && p.mdDied > 0 && B.G.year - p.mdDied <= n));
const doPai = p => B.gp(p, 'do seu pai', 'da sua mãe');

// marca o ano em que pai/mãe faleceu (saves antigos: mortes anteriores ficam de fora)
B.on('year', G => {
  if (!G || !G.npcs) return;
  const first = !G.flags.md_init;
  for (const p of G.npcs) if (!p.alive && (p.rel === 'mae' || p.rel === 'pai') && p.mdDied == null) p.mdDied = first ? -1 : G.year;
  G.flags.md_init = 1;
}, 85);

// ======================================================================
// CRISE DOS 40
// ======================================================================

B.ev({
  id: 'md_moto_1', min: 40, max: 54, p: 0.03,
  cond: () => !lic('moto'),
  icon: '🏍️', dx: 'A moto da meia-idade', title: 'Duas rodas, zero juízo',
  text: 'Um grupo de motoqueiros grisalhos passou roncando de jaqueta de couro e você pensou: "por que não eu?". A autoescola tem até turma pra "alunos experientes".',
  choices: [
    { t: () => `Tirar a carteira de moto (${R$(P(2200))})`, cond: () => B.cash() >= P(2200), fx: () => {
      B.money(-P(2200));
      if (L(0.6 + (B.trait('atleta') ? 0.1 : 0))) { B.G.licenses = B.G.licenses || {}; B.G.licenses.moto = B.G.year; marca('md_moto'); S('hap', 8); return ok(`Você passou na baliza entre os cones na segunda tentativa. O instrutor, de 19 anos, te chamou de "${B.g('tio brabo', 'tia braba')}".`); }
      S('hap', -4); return ruim('Você derrubou a moto da autoescola parada no semáforo. Reprovação. O instrutor disse que "acontece nas melhores famílias".');
    } },
    { t: () => `Comprar um patinete elétrico (${R$(P(3500))})`, cond: () => B.cash() >= P(3500), fx: () => {
      const v = P(3500); B.money(-v); B.addItem({ kind: 'carro', cat: 'bike', name: 'Patinete elétrico da crise', icon: '🛴', value: v, price: v }); S('hap', 5);
      return `Você desliza pelo bairro a 20 km/h de capacete e óculos escuros. Os adolescentes riem. Você também, mas de felicidade.`;
    } },
    { t: 'Ficar só na jaqueta de couro', fx: () => { S('hap', 3); return 'Você comprou a jaqueta, as luvas e o capacete. Falta só a moto e a coragem.'; } },
    { t: 'Pedir uma volta na garupa do primo', fx: () => { if (B.chance(0.5)) { S('hap', 5); return ok('Você deu uma volta no quarteirão na garupa do primo, gritando como se fosse montanha-russa. Crise resolvida por hoje.'); } S('hap', -1); return 'Na primeira curva você abraçou o primo com tanta força que ele parou a moto pra respirar. Fim do passeio.'; } }
  ]
});

B.ev({
  id: 'md_moto_2', min: 41, max: 64, p: 0.4,
  cond: () => desde('md_moto', 1) && lic('moto'),
  icon: '🛣️', title: 'Bodes Velhos do Asfalto',
  text: 'O motoclube "Bodes Velhos do Asfalto" te convidou pra uma viagem até a serra. Média de idade do grupo: 54. Média de joelho bom: zero.',
  choices: [
    { t: () => `Alugar uma moto e ir (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => {
      B.money(-P(800));
      if (L(0.65)) { S('hap', 12); B.memory('Viajou com o motoclube Bodes Velhos', '🏍️'); const f = B.newNpc({ rel: 'amigo', g: B.pick(['m', 'f']), age: B.age() + B.rand(2, 12), bond: 65 }); return ok(`Estrada, pastel de rodoviária e pôr do sol na serra. Você voltou com a alma lavada e ${B.gp(f, 'um amigo novo', 'uma amiga nova')}: ${B.first(f)}, ${B.gp(f, 'o', 'a')} "${B.gp(f, 'Trovão', 'Trovoada')}".`); }
      S('hea', -5); S('hap', 2); return ruim('Você caiu na lama da estrada de terra. Parad' + B.o() + '. Os Bodes te deram o apelido de "Atoleiro" pra sempre.');
    } },
    { t: () => `Comprar uma moto de verdade (${R$(P(45000))})`, cond: () => B.cash() >= P(45000), fx: () => {
      const v = P(45000); B.money(-v); B.addItem({ kind: 'carro', name: 'Moto custom da crise', icon: '🏍️', value: v, price: v, p: 45000 }); S('hap', 10);
      return ok('Agora você tem uma moto que faz mais barulho que o tio no churrasco. Os Bodes te receberam com buzinaço.');
    } },
    { t: 'Ficar só no grupo de zap mandando joinha', fx: () => { S('hap', 2); return 'Você virou membro honorário digital do motoclube. Manda 👍 em toda foto de estrada e se sente na garupa.'; } },
    { t: 'Ir na garupa de quem tiver lugar', cond: () => B.cash() < P(800), fx: () => { S('hap', 6); B.memory('Foi à serra na garupa dos Bodes Velhos', '🏍️'); return 'Você foi na garupa de um contador aposentado que cantou a viagem inteira. Conhece a serra de lado e todos os sucessos de 1980.'; } }
  ]
});

B.ev({
  id: 'md_tinta_cabelo', min: 38, max: 56, p: 0.04,
  icon: '👩‍🦳', title: 'A invasão dos fios brancos',
  text: 'Os fios brancos deixaram de ser "uns fiozinhos" e viraram maioria absoluta. O espelho do banheiro exige uma decisão.',
  choices: [
    { t: () => `Tinta de farmácia no banheiro (${R$(P(40))})`, cond: () => B.cash() >= P(40), fx: () => {
      B.money(-P(40));
      if (L(0.45)) { S('look', 2); return 'Ficou ótimo! Ninguém percebeu. Ou fingiram muito bem.'; }
      S('look', -3); S('hap', -2); return ruim(`O cabelo saiu cor de ${B.pick(['berinjela', 'cenoura', 'acaju radioativo'])}. A toalha do banheiro também.`);
    } },
    { t: 'Assumir o grisalho', fx: () => {
      if (L(0.5 + (B.trait('fotogenico') ? 0.2 : 0))) { S('look', 4); S('hap', 4); return ok(`Grisalh${B.o()} assumid${B.o()}! Agora te chamam de "${B.g('raposa prateada', 'diva prateada')}" e você finge que não gosta.`); }
      S('hap', -2); return 'Você assumiu o grisalho e o rapaz do mercado te ofereceu a fila preferencial. Calma, ainda falta.';
    } },
    { t: () => `Salão caro com tonalizante (${R$(P(600))})`, cond: () => B.cash() >= P(600), fx: () => { B.money(-P(600)); S('look', 5); S('hap', 3); return ok('Você saiu do salão parecendo comercial de xampu. O cartão saiu parecendo comercial de lenço.'); } }
  ]
});

B.ev({
  id: 'md_tattoo_40', min: 40, max: 55, p: 0.03,
  setup: () => ({ ks: B.kids() }),
  icon: '🖋️', dx: 'A tatuagem da meia-idade', title: () => `Tinta na pele, versão ${Math.floor(B.age() / 10)}.0`,
  text: () => `Você decidiu: aos ${B.age()} anos, vai fazer aquela tatuagem. O tatuador perguntou se é "a primeira ou a da crise".`,
  choices: [
    { t: (G, c) => (c.ks.length > 1 ? 'O nome dos filhos' : `O nome de ${B.first(c.ks[0])}`), cond: (G, c) => c.ks.length > 0, fx: (G, c) => {
      B.incFlag('tattoos'); const nomes = c.ks.slice(0, 3).map(B.first).join(' e ');
      if (B.chance(0.2)) { S('look', -1); return ruim('O tatuador errou uma letra. Agora você chama de "apelido carinhoso" e ninguém tem coragem de corrigir.'); }
      S('hap', 6); c.ks.forEach(k => B.bond(k, 3)); return ok(`Agora ${nomes} ${c.ks.length > 1 ? 'estão' : 'está'} no seu braço pra sempre. Você mostra até pro frentista.`);
    } },
    { t: 'Uma frase em latim', fx: () => {
      B.incFlag('tattoos');
      if (B.chance(0.4)) { S('hap', -2); return ruim('Você pediu "Carpe Diem". Saiu "Carpe Diet". Agora é um lembrete diário pra comer salada.'); }
      S('hap', 5); return 'A frase em latim ficou linda. Você não lembra o que significa, mas parece muito sábia.';
    } },
    { t: 'O tribal que sua mãe proibiu aos 15', fx: () => { B.incFlag('tattoos'); S('hap', 5); S('look', B.rand(-2, 3)); return B.npcs('mae').some(p => !p.away) ? 'Você finalmente fez o tribal da adolescência. Ligou pra sua mãe só pra contar. Ela suspirou fundo.' : 'Você finalmente fez o tribal da adolescência. Olhou pro céu e quase ouviu sua mãe suspirando fundo, do jeitinho dela.'; } },
    { t: 'Desistir ao ouvir a maquininha', fx: () => { S('hap', -1); return 'Bastou ouvir o zumbido da agulha pra lembrar que você chora em vacina. Saiu com um adesivo de brinde.'; } }
  ]
});

B.ev({
  id: 'md_lista_50', min: 44, max: 49, p: 0.04,
  icon: '📝', dx: 'A lista antes dos 50', title: 'Lista antes dos 50',
  text: 'Você escreveu num guardanapo de bar: "coisas pra fazer antes dos 50". Bora riscar o primeiro item?',
  choices: [
    { t: 'Aprender a surfar', fx: () => {
      if (L(0.4 + (B.trait('atleta') ? 0.2 : 0))) { S('hap', 10); S('hea', 3); B.skill('natacao', 4); return ok('Você ficou em pé na prancha por quatro segundos inteiros. Alguém filmou. Virou sua foto de perfil.'); }
      S('hea', -3); S('hap', 3); return 'Você tomou tanto caldo que bebeu metade do Atlântico. Mas riscou da lista, e isso é o que importa.';
    } },
    { t: 'Aprender um idioma', fx: () => { B.skill(B.pick(['ingles', 'espanhol', 'japones']), 6); S('int', 2); return 'Você baixou o app do papagaio verde. Ele te cobra com ameaças diárias, mas funciona.'; } },
    { t: () => `Pular de bungee jump (${R$(P(400))})`, cond: () => B.cash() >= P(400), fx: () => { B.money(-P(400)); S('hap', 12); B.memory(`Pulou de bungee jump aos ${B.age()}`, '🪢'); return ok(B.chance(0.3) ? 'Você gritou tão alto que um grupo de turistas aplaudiu. Depois desmaiou um pouquinho. Valeu.' : 'Você pulou gritando o nome de todos os seus boletos. Saiu de lá se sentindo imortal.'); } },
    { t: 'Perder a lista na máquina de lavar', fx: () => { S('hap', 1); return 'A lista foi lavada junto com a calça. Você decidiu que foi um sinal do universo pra ficar no sofá.'; } }
  ]
});

B.ev({
  id: 'md_skate_volta', min: 38, max: 50, p: 0.025,
  setup: () => ({ k: filhoEntre(8, 19) }),
  icon: '🛹', dx: 'A volta do skate', title: 'Old school',
  text: 'Você achou seu skate da adolescência no fundo do armário. As rodinhas ainda giram. Seus joelhos, nem tanto.',
  choices: [
    { t: 'Dar um rolê na praça', fx: () => {
      if (L(0.35 + (B.trait('atleta') ? 0.2 : 0))) { S('hap', 8); return ok(`Você mandou um ollie! Baixinho e torto, mas mandou. Um adolescente gritou "aí, coroa!". Você nunca se sentiu tão jovem.`); }
      S('hea', -6); S('hap', -1); return ruim('Você caiu sentad' + B.o() + ' na frente de 30 crianças. Ganhou aplausos e uma pomada.');
    } },
    { t: 'Pendurar na parede', fx: () => { S('hap', 2); return 'Virou decoração "vintage". Você conta pra todo mundo que era o terror da pista. Ninguém pode provar o contrário.'; } },
    { t: (G, c) => `Dar de presente pra ${c.k ? B.first(c.k) : 'alguém'}`, cond: (G, c) => !!c.k, fx: (G, c) => { B.bond(c.k, 5); return ok(`${B.first(c.k)} achou "muito retrô" e amou. Já caiu duas vezes. Tradição de família.`); } }
  ]
});

B.ev({
  id: 'md_girias', min: 38, max: 56, p: 0.035,
  setup: () => { const k = filhoEntre(12, 19); return k ? { k } : null; },
  icon: '🗣️',
  fx: (G, c) => { B.bond(c.k, -1); return B.pick([
    `Você usou uma gíria nova na frente de ${B.first(c.k)} pra parecer jovem. ${Ele(c.k)} anunciou oficialmente a morte da gíria.`,
    `Você disse que uma coisa era "cringe". ${B.first(c.k)} explicou, com pena, que agora a palavra "cringe" é que é cringe.`,
    `Você mandou "kkkk" pra ${B.first(c.k)}. ${Ele(c.k)} respondeu que quatro "k" é sinal de raiva contida.`
  ]); }
});

B.ev({
  id: 'md_jaqueta', min: 40, max: 52, p: 0.03,
  icon: '🕶️',
  fx: () => { S('hap', 2); return B.pick([
    `Você comprou uma jaqueta de couro e uns óculos espelhados, e passou a cumprimentar todo mundo com "fala, campeão". A crise vai bem, obrigad${B.o()}.`,
    'Você criou um perfil no Bobogram só pra postar pôr do sol com frase motivacional. Já tem 31 seguidores, todos parentes.',
    'Você comprou um tênis de cano alto colorido igual ao do seu tempo. A loja chamou de "retrô". Doeu.'
  ]); }
});

// ======================================================================
// FILHOS ADOLESCENTES
// ======================================================================

B.ev({
  id: 'md_teen_boletim', min: 35, max: 60, p: 0.05, once: false,
  cond: () => livre('md_teen_boletim_y', 3),
  setup: () => { const k = filhoEntre(12, 17); if (!k) return null; marca('md_teen_boletim_y'); return { k, n: B.pick(['3,5', '4,0', '2,75']), m: B.pick(['matemática', 'química', 'física', 'geografia']) }; },
  icon: '📉', title: 'Boletim de respeito',
  text: (G, c) => `${B.first(c.k)} trouxe o boletim: nota ${c.n} em ${c.m} e um "conversa muito em sala" escrito à caneta pela professora.`,
  choices: [
    { t: 'Cortar o Wi-Fi até a recuperação', fx: (G, c) => {
      B.bond(c.k, -6);
      if (B.chance(0.5)) { c.k.int = B.clamp((c.k.int || 50) + 5); return ok(`Sem Wi-Fi, ${B.first(c.k)} redescobriu os livros (e a rede aberta do vizinho). Passou na recuperação.`); }
      return `${B.first(c.k)} descobriu a nova senha do Wi-Fi em 12 minutos. Pelo menos tem futuro em TI.`;
    } },
    { t: () => `Professor particular (${R$(P(1500))})`, cond: () => B.cash() >= P(1500), fx: (G, c) => { B.money(-P(1500)); c.k.int = B.clamp((c.k.int || 50) + 6); B.bond(c.k, 2); return ok(`O professor particular é um universitário que ${B.first(c.k)} acha "muito legal". As notas subiram por pura vaidade.`); } },
    { t: 'Confessar que você também ia mal', fx: (G, c) => { B.bond(c.k, 7); return `Vocês riram ${B.gpar(c.k, 'juntos', 'juntas')} do seu boletim de ${B.G.year - B.age() + 15}. Agora ${B.first(c.k)} usa isso como argumento em toda discussão.`; } }
  ]
});

B.ev({
  id: 'md_teen_namoro', min: 38, max: 62, p: 0.04,
  setup: () => { const k = filhoEntre(14, 19); if (!k) return null; const g = B.chance(0.5) ? 'm' : 'f'; return { k, g, n: B.freshName(g, B.G.country) }; },
  icon: '💘', title: 'Almoço de apresentação',
  text: (G, c) => `${B.first(c.k)} vai trazer ${c.g === 'f' ? 'a namorada' : 'o namorado'}, ${c.n}, pro almoço de domingo. Pediu, pelo amor de Deus, pra você "agir normal".`,
  choices: [
    { t: 'Fazer um interrogatório completo', fx: (G, c) => { B.bond(c.k, -5); return `Você perguntou signo, profissão dos pais e "quais são suas intenções". ${c.n} respondeu tudo com educação. Você ficou sem argumento.`; } },
    { t: 'Caprichar na lasanha', fx: (G, c) => { B.bond(c.k, 5); S('hap', 3); return ok(`${c.n} repetiu a lasanha três vezes. Agora vem todo domingo. Às vezes ${B.first(c.k)} nem vem, mas ${c.g === 'f' ? 'ela' : 'ele'} vem.`); } },
    { t: 'Mostrar as fotos de infância', fx: (G, c) => { B.bond(c.k, -3); S('hap', 6); return `Você mostrou a foto de ${B.first(c.k)} vestid${o(c.k)} de abóbora na festinha da escola. Melhor almoço da sua vida. ${B.first(c.k)} discorda.`; } }
  ]
});

B.ev({
  id: 'md_teen_carro', min: 36, max: 62, p: 0.05,
  cond: () => !!carro(),
  setup: () => { const k = one(B.kids().filter(x => x.age >= 18 && x.age <= 19 && (!K2() || !kdFez(x, 'cnh') || kdCnh(x)))); if (!k) return null; if (K2() && !kdFez(k, 'cnh')) { K2().mark(k, 'cnh'); K2().info(k).cnh = true; } return { k }; },
  icon: '🚗', dx: 'O carro emprestado', title: 'Me empresta o carro?',
  text: (G, c) => `${B.first(c.k)} acabou de tirar a carteira e pediu o carro "só pra ir ali" no sábado à noite. "Ali" fica a 40 km.`,
  choices: [
    { t: 'Emprestar com mil recomendações', fx: (G, c) => {
      const r = Math.random();
      if (r < 0.45) { B.bond(c.k, 6); return ok('Voltou inteiro, às 23h59, com o tanque vazio e cheiro de batata frita. Vitória parcial.'); }
      if (r < 0.8) { B.money(-P(1800)); B.bond(c.k, 2); const car = carro(); if (car) car.cond = B.clamp((car.cond ?? 90) - 8); return ruim(`Voltou com um amassado "que já estava aí". Não estava. O funileiro cobrou ${R$(P(1800))}.`); }
      B.bond(c.k, 8); return `Voltou com tanque cheio e carro lavado. Você desconfiou na hora. Era pra pedir dinheiro na semana seguinte.`;
    } },
    { t: 'Emprestar, mas ir junto no banco do carona', fx: (G, c) => { B.bond(c.k, -4); S('hea', -1); return `Você pisou no freio imaginário 87 vezes. ${B.first(c.k)} jurou nunca mais pedir. Missão cumprida.`; } },
    { t: 'Pagar o Ubobo de ida e volta', fx: (G, c) => { B.money(-P(120)); B.bond(c.k, 2); return 'Você pagou as corridas. Saiu mais barato que passar a noite inteira com o coração na mão.'; } }
  ]
});

B.ev({
  id: 'md_vest_1', min: 35, max: 62, p: 0.06,
  setup: () => { const k = K2() ? one(B.kids().filter(x => x.age === 16 && !(x.kd && (x.kd.path || (x.kd.m && (x.kd.m.cursinho != null || x.kd.m.enem != null)))))) : filhoEntre(16, 18); if (!k) return null; if (K2()) K2().mark(k, 'cursinho'); return { k }; },
  icon: '📚', title: 'Ano de vestibular',
  text: (G, c) => `${B.first(c.k)} está no ${c.k.age >= 17 ? '3º ano e o ENEM vem aí' : '2º ano e o ENEM já virou assunto'}. A casa entrou em clima de vestibular: silêncio, café e choro no banho.`,
  choices: [
    { t: () => `Cursinho caro (${R$(P(9000))})`, cond: () => B.cash() >= P(9000), fx: (G, c) => { B.money(-P(9000)); marca('md_vest'); B.setFlag('md_vest_k', c.k.id); B.setFlag('md_vest_b', 0.2); kdBonus(c.k, 12); B.bond(c.k, 4); return `${B.first(c.k)} entrou no Bobo Vestibulares, aquele do professor que canta a tabela periódica em ritmo de pagode.`; } },
    { t: 'Apoio moral e vitamina na madrugada', fx: (G, c) => { marca('md_vest'); B.setFlag('md_vest_k', c.k.id); B.setFlag('md_vest_b', 0.1); kdBonus(c.k, 6); B.bond(c.k, 6); S('hea', -2); return ok(`Você virou ${B.g('o garçom', 'a garçonete')} oficial da madrugada: vitamina de banana às 2h e bilhete motivacional na geladeira.`); } },
    { t: 'Deixar que se vire', fx: (G, c) => { marca('md_vest'); B.setFlag('md_vest_k', c.k.id); B.setFlag('md_vest_b', -0.05); B.bond(c.k, -3); return `Você disse "no meu tempo ninguém fazia cursinho". ${B.first(c.k)} respondeu "no seu tempo tinha dinossauro". Justo.`; } }
  ]
});

B.ev({
  id: 'md_vest_2', min: 36, max: 64, p: 0.5,
  cond: () => !K2() && desde('md_vest', 1), // com o kids2 no jogo, o resultado do vestibular é contado lá (kdBonus)
  setup: () => {
    const k = B.npc(B.flag('md_vest_k')); if (!k || !k.alive) return null;
    const pass = L(0.35 + (+B.flag('md_vest_b') || 0) + ((k.int || 50) - 50) / 150);
    return { k, pass, curso: B.pick(['Medicina', 'Direito', 'Engenharia', 'Psicologia', 'Veterinária', 'Jornalismo', 'Computação', 'Arquitetura']) };
  },
  icon: '📜', dx: 'A lista do vestibular', title: 'Saiu a lista!',
  text: (G, c) => c.pass
    ? `Saiu a lista! ${B.first(c.k)} passou em ${c.curso}! A família está gritando tanto que o vizinho achou que foi gol.`
    : `Saiu a lista e o nome de ${B.first(c.k)} não está lá. ${Ele(c.k)} está no quarto, de porta fechada, ouvindo música triste.`,
  choices: [
    { t: 'Raspar a cabeça junto no trote', cond: (G, c) => c.pass, fx: (G, c) => { S('hap', 10); S('look', -2); B.bond(c.k, 10); B.memory(`${B.first(c.k)} passou no vestibular`, '🎓'); return ok(`Você raspou a cabeça junto. Na foto, ${B.gpar(c.k, 'os dois carecas e pintados', 'as duas carecas e pintadas')} de tinta. Já foi pra parede da sala.`); } },
    { t: () => `Churrasco pra família toda (${R$(P(1200))})`, cond: (G, c) => c.pass, fx: (G, c) => { B.money(-P(1200)); S('hap', 8); B.bond(c.k, 6); B.memory(`${B.first(c.k)} passou no vestibular`, '🎓'); return ok('Teve churrasco, faixa na porta e tia chorando. O tio perguntou duas vezes se o curso "dá dinheiro".'); } },
    { t: 'Abraço, pizza e sofá', cond: (G, c) => !c.pass, fx: (G, c) => { B.bond(c.k, 10); S('hap', -2); c.k.int = B.clamp((c.k.int || 50) + 2); return ok(`Vocês comeram pizza e você contou todas as vezes que se deu mal na vida. ${B.first(c.k)} riu pela primeira vez na semana.`); } },
    { t: () => `Mais um ano de cursinho (${R$(P(9000))})`, cond: (G, c) => !c.pass && B.cash() >= P(9000), fx: (G, c) => { B.money(-P(9000)); B.bond(c.k, 4); c.k.int = B.clamp((c.k.int || 50) + 6); return `${B.first(c.k)} colou na parede: "Desistir é para os fracos (e para quem tem plano B)". Ano que vem é o ano.`; } },
    { t: 'Sugerir um curso técnico', cond: (G, c) => !c.pass, fx: (G, c) => { if (B.chance(0.6)) { B.bond(c.k, 4); return ok(`${B.first(c.k)} topou o técnico e já arrumou estágio. Às vezes o plano B é o plano A disfarçado.`); } B.bond(c.k, -4); return `${B.first(c.k)} ouviu "técnico" e entendeu "você não acredita em mim". Vai tentar de novo, por conta própria.`; } }
  ]
});

B.ev({
  id: 'md_teen_porta', min: 38, max: 58, p: 0.04,
  setup: () => { const k = filhoEntre(12, 19); return k ? { k } : null; },
  icon: '🚪',
  fx: (G, c) => B.pick([
    `${B.first(c.k)} te bloqueou no Bobogram "pra sua própria proteção".`,
    `${B.first(c.k)} passou o ano de porta fechada. Você só sabe que está viv${o(c.k)} porque a comida da geladeira some.`,
    `Você entrou no quarto de ${B.first(c.k)} sem bater e foi tratad${B.o()} como invasor${B.g('', 'a')} de território inimigo.`,
    `${B.first(c.k)} disse que você "não entende nada". Você entende de pagar a internet, pelo menos.`
  ])
});

B.ev({
  id: 'md_teen_festa', min: 35, max: 60, p: 0.05, once: false,
  cond: () => livre('md_teen_festa_y', 3),
  setup: () => { const k = filhoEntre(14, 17); if (!k) return null; marca('md_teen_festa_y'); return { k }; },
  icon: '🎉', title: 'A festa até as 3h',
  text: (G, c) => `${B.first(c.k)} foi convidad${o(c.k)} pra uma festa na casa de "um amigo que você não conhece" e quer voltar "lá pelas 3h".`,
  choices: [
    { t: 'Deixar, mas você busca à meia-noite', fx: (G, c) => { B.bond(c.k, 2); S('hea', -1); return B.chance(0.5) ? ok(`Você chegou às 23h50, de pijama e chinelo. ${B.first(c.k)} entrou ${carro() ? 'no carro' : 'no Ubobo'} em silêncio absoluto. Vitória dos pais.`) : `Você esperou na porta 40 minutos porque ${B.first(c.k)} estava "se despedindo". De 60 pessoas.`; } },
    { t: 'Proibir', fx: (G, c) => { B.bond(c.k, -6); return B.chance(0.3) ? ruim(`${B.first(c.k)} tentou sair pela janela e ficou pres${o(c.k)} no arbusto. Você ouviu tudo da sala.`) : `Você proibiu e ganhou uma porta batida e um "te odeio" que durou até o jantar.`; } },
    { t: 'Ir junto "ajudar os pais do amigo"', fx: (G, c) => { B.bond(c.k, -8); S('hap', 5); return `Você virou ${B.g('o rei', 'a rainha')} da festa ensinando uma coreografia da sua adolescência pra 30 adolescentes. ${B.first(c.k)} vai precisar de terapia.`; } }
  ]
});

B.ev({
  id: 'md_teen_pix', min: 38, max: 60, p: 0.04, once: false,
  cond: () => livre('md_teen_pix_y', 3),
  setup: () => { const k = filhoEntre(13, 19); if (!k || B.cash() < P(400)) return null; marca('md_teen_pix_y'); return { k, v: P(B.rand(150, 400)) }; },
  icon: '💸',
  fx: (G, c) => { B.money(-c.v); return B.pick([
    `${B.first(c.k)} pediu ${R$(c.v)} no Pix pra um "trabalho em grupo". Foi o quarto trabalho em grupo do mês. Todos no shopping.`,
    `${B.first(c.k)} pediu ${R$(c.v)} pra "material escolar". O material escolar tinha nome de hamburgueria.`
  ]); }
});

B.ev({
  id: 'md_teen_dancinha', min: 36, max: 56, p: 0.04,
  setup: () => { const k = filhoEntre(12, 19); return k ? { k } : null; },
  icon: '💃', title: 'A dancinha do Bobotok',
  text: (G, c) => `${B.first(c.k)} precisa de alguém pra gravar uma dancinha viral. Você é a última opção. Perguntaram até pro cachorro do vizinho.`,
  choices: [
    { t: 'Dançar com tudo', fx: (G, c) => {
      B.bond(c.k, 5);
      if (L(0.25 + B.skill('danca') / 200)) { B.followers(B.rand(2000, 30000)); B.fame(1); S('hap', 8); return ok(`Viralizou! Mas por sua causa. Os comentários dizem "${B.g('o pai', 'a mãe')} é melhor". ${B.first(c.k)} está com sentimentos confusos.`); }
      S('hap', 3); return 'Você errou o passo, caiu no sofá e virou o vídeo mais engraçado da família. 47 visualizações, todas da tia.';
    } },
    { t: 'Recusar com dignidade', fx: (G, c) => { B.bond(c.k, -2); return `${B.first(c.k)} gravou com o cachorro do vizinho. Teve mais curtidas do que você gostaria de admitir.`; } },
    { t: 'Ensinar uma coreografia da sua época', fx: (G, c) => { B.bond(c.k, -2); S('hap', 5); return `Você ensinou a coreografia de uma festa de 15 anos de ${B.G.year - B.age() + 15}. ${B.first(c.k)} achou constrangedor, mas o vídeo bombou como "trend retrô".`; } }
  ]
});

B.ev({
  id: 'md_teen_direcao', min: 38, max: 62, p: 0.04,
  setup: () => { const k = one(B.kids().filter(x => x.age >= 18 && x.age <= 19 && !kdCnh(x))); return k && carro() ? { k, pt: B.partner() || null } : null; },
  icon: '🚦', title: 'Aula de direção',
  text: (G, c) => `${B.first(c.k)} quer aprender a dirigir e pediu pra você ensinar no estacionamento do mercado. Domingo, 7h da manhã.`,
  choices: [
    { t: () => `Ensinar você mesm${B.o()}`, fx: (G, c) => {
      if (B.chance(0.5)) { B.bond(c.k, 8); return ok(`${B.first(c.k)} aprendeu a baliza e você aprendeu a respirar fundo. Lindo momento familiar.`); }
      S('hea', -3); B.bond(c.k, -2); return ruim(`${B.first(c.k)} confundiu ré com primeira e vocês abraçaram um carrinho de compras. Ninguém se feriu, só o carrinho.`);
    } },
    { t: () => `Pagar a autoescola (${R$(P(3200))})`, cond: () => B.cash() >= P(3200), fx: (G, c) => { B.money(-P(3200)); B.bond(c.k, 4); return ok('Você pagou a autoescola e preservou sua saúde mental. Melhor investimento do ano.'); } },
    { t: 'Mandar ver tutorial primeiro', fx: (G, c) => { B.bond(c.k, -1); return `${B.first(c.k)} assistiu a 30 tutoriais e agora sabe tudo sobre direção. Menos dirigir.`; } },
    { t: (G, c) => `Mandar ${c.pt ? B.first(c.pt) : 'seu par'} ensinar`, cond: (G, c) => !!c.pt, fx: (G, c) => { B.bond(c.pt, -4); B.bond(c.k, 4); return `${B.first(c.pt)} voltou pálid${o(c.pt)}, sem voz e com um fio de cabelo branco novo. ${B.first(c.k)} adorou a aula.`; } }
  ]
});

B.ev({
  id: 'md_teen_gamer', min: 36, max: 58, p: 0.04,
  setup: () => { const k = filhoEntre(13, 19); return k ? { k, v: P(9000) } : null; },
  icon: '🎮', title: 'Carreira de pro player',
  text: (G, c) => `${B.first(c.k)} anunciou que vai ser jogador${B.gp(c.k, '', 'a')} profissional de BoboStrike. Só precisa de um computador de ${R$(c.v)}.`,
  choices: [
    { t: 'Comprar o computador', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => {
      B.money(-c.v); B.bond(c.k, 7);
      if (B.chance(0.12)) { B.money(Math.round(c.v / 2)); return ok(`${B.first(c.k)} ganhou um campeonato regional e um troféu de plástico gigante! O prêmio pagou metade do computador.`); }
      return `O computador é lindo, cheio de luzinhas coloridas. ${B.first(c.k)} usa principalmente pra assistir vídeo dos outros jogando.`;
    } },
    { t: 'Só se passar de ano', fx: (G, c) => { B.bond(c.k, -2); c.k.int = B.clamp((c.k.int || 50) + 3); return `Acordo fechado. Nunca se viu ${B.first(c.k)} estudar com tanta raiva.`; } },
    { t: 'Desafiar pra uma partida', fx: (G, c) => { B.bond(c.k, 6); S('hap', 4); return ok(`Você levou 47 tiros em dois minutos e chamou o controle de "bichinho". Foi a partida mais divertida da vida de ${B.first(c.k)}.`); } }
  ]
});

B.ev({
  id: 'md_teen_intercambio', min: 38, max: 60, p: 0.03,
  setup: () => { const k = one(B.kids().filter(x => x.age >= 15 && x.age <= 18 && !kdFez(x, 'intercambio') && !(x.kd && x.kd.inter))); if (!k) return null; if (K2()) K2().mark(k, 'intercambio'); return { k, v: P(45000) }; },
  icon: '✈️', title: 'Intercâmbio',
  text: (G, c) => `${B.first(c.k)} quer fazer seis meses de intercâmbio no Canadá. O orçamento da agência: ${R$(c.v)}. Você leu três vezes.`,
  choices: [
    { t: 'Pagar e chorar no aeroporto', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(c.k, 10); S('hap', -2); c.k.int = B.clamp((c.k.int || 50) + 5); { const d = K2() && K2().info(c.k); if (d) d.inter = 'Canadá'; } B.memory(`${B.first(c.k)} fez intercâmbio`, '✈️'); return ok(`${B.first(c.k)} voltou pedindo "sorry" pra porta e chamando 12 graus de "calorzinho". Valeu cada centavo.`); } },
    { t: 'Intercâmbio na casa da tia, no interior', fx: (G, c) => { B.bond(c.k, -2); S('hap', 3); return `${B.first(c.k)} voltou do interior falando ${G.country === 'BR' ? '"uai"' : 'devagar'} e sabendo tirar leite de vaca. Cultura é cultura.`; } },
    { t: 'Fazer uma vaquinha online', fx: (G, c) => {
      if (L(0.3)) { B.bond(c.k, 8); return ok(`A vaquinha bateu a meta! A internet pagou metade e a tia pagou o resto. ${B.first(c.k)} embarca em julho.`); }
      S('hap', -3); return `A vaquinha arrecadou ${R$(P(40))} e um "boa sorte" do primo. Fica pro ano que vem.`;
    } }
  ]
});

B.ev({
  id: 'md_teen_vegano', min: 36, max: 58, p: 0.03,
  setup: () => { const k = filhoEntre(13, 19); return k ? { k } : null; },
  icon: '🥦', title: 'Revolução no churrasco',
  text: (G, c) => `No meio do churrasco de domingo, ${B.first(c.k)} anunciou que virou vegan${o(c.k)}. Os tios largaram a picanha em choque.`,
  choices: [
    { t: 'Grelhar espetinho de legumes', fx: (G, c) => { B.bond(c.k, 8); B.skill('culinaria', 2); return ok('Você grelhou abobrinha, cogumelo e pimentão. Os tios provaram escondido. Um pediu a receita.'); } },
    { t: 'Dizer que é fase', fx: (G, c) => { B.bond(c.k, -6); return `${B.first(c.k)} fez um textão no grupo da família. A "fase" já dura dois anos.`; } },
    { t: 'Aderir junto por um mês', fx: (G, c) => { B.bond(c.k, 6); if (B.chance(0.5)) { S('hea', 4); return ok('Você aguentou o mês inteiro e descobriu que gosta de grão-de-bico. Quem diria.'); } S('hap', -2); return `Você aguentou nove dias. No décimo, foi ${B.g('pego', 'pega')} comendo coxinha escondid${B.o()} no carro.`; } }
  ]
});

B.ev({
  id: 'md_teen_vergonha', min: 36, max: 58, p: 0.04,
  setup: () => { const k = filhoEntre(11, 17); return k ? { k } : null; },
  icon: '🙈',
  fx: (G, c) => B.pick([
    `Você buzinou e acenou na porta da escola de ${B.first(c.k)}. ${Ele(c.k)} fingiu não te conhecer e entrou no carro de outra família.`,
    `Você foi buscar ${B.first(c.k)} de pijama de bichinho. A turma inteira viu. ${B.first(c.k)} chamou de "o pior dia da minha vida".`,
    `Você comentou "lind${o(c.k)} ❤️" numa foto de ${B.first(c.k)} no Bobogram. O comentário foi apagado em quatro segundos.`
  ])
});

B.ev({
  id: 'md_teen_formatura', min: 36, max: 60, p: 0.04,
  setup: () => { const k = one(B.kids().filter(x => x.age >= 17 && x.age <= 18 && !kdFez(x, 'auto_medio'))); if (!k) return null; if (K2()) K2().mark(k, 'auto_medio'); return { k, v: P(4500) }; },
  icon: '🎓', title: 'Formatura do 3º ano',
  text: (G, c) => `A comissão de formatura do 3º ano de ${B.first(c.k)} mandou o carnê: baile, colação, camiseta, foto e "taxa de imprevistos". Total: ${R$(c.v)}.`,
  choices: [
    { t: 'Pagar o pacote completo', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(c.k, 6); S('hap', 6); return ok(`No baile, você dançou com ${B.first(c.k)} e pisou no pé ${dele(c.k)} só duas vezes. Chorou nas duas.`); } },
    { t: 'Só a colação e um almoço', fx: (G, c) => { B.money(-P(400)); B.bond(c.k, 2); return `Você gritou o nome de ${B.first(c.k)} na colação mais alto que torcida de final. Foi lindo e constrangedor.`; } },
    { t: 'Parcelar em 10x "sem juros"', fx: (G, c) => { B.money(-Math.round(c.v * 1.15)); B.bond(c.k, 5); return 'Você parcelou em 10x sem juros. Os juros estavam escondidos na tal "taxa de imprevistos".'; } }
  ]
});

// ======================================================================
// REUNIÃO DE 20 ANOS DE FORMATURA (mini-saga)
// ======================================================================

B.ev({
  id: 'md_turma_1', min: 38, max: 40, p: 0.06,
  cond: G => !['a_reencontro_turma', 'rl_reencontro_turma', 'w_reencontro_turma'].some(k => G.evDone[k] != null) && !B.flag('dropout') && B.eduLevel() >= 2,
  icon: '📲', title: 'Formandos ❤️ (412 mensagens)',
  text: () => `Alguém te adicionou no grupo "Formandos ${anoForm()} ❤️ ${B.age() - 18} ANOS!!!". Em uma hora: 412 mensagens, 30 fotos antigas e uma enquete sobre o local da festa.`,
  choices: [
    { t: 'Se oferecer pra organizar', fx: () => { marca('md_turma'); B.setFlag('md_turma_org', true); S('hap', 2); return `Você virou ${B.g('o organizador', 'a organizadora')} oficial. Agora tem uma planilha, uma vaquinha e 60 pessoas te cobrando.`; } },
    { t: 'Mandar "kkkkk" e silenciar', fx: () => { marca('md_turma'); return 'Você silenciou o grupo por 8 horas. Depois por uma semana. Depois "sempre".'; } },
    { t: 'Sair do grupo', fx: () => { S('hap', 1); return `Você saiu. Apareceu pra todo mundo "${B.me().first} saiu do grupo". Rendeu fofoca por uma semana inteira.`; } }
  ]
});

B.ev({
  id: 'md_turma_2', min: 38, max: 50, p: 0.5,
  cond: () => desde('md_turma', 1),
  setup: () => ({ org: !!B.flag('md_turma_org'), who: B.pick(['o valentão da turma virou coach de respiração', 'a menina mais quieta é dona de uma rede de sorveterias', 'o nerd da turma chegou de helicóptero', 'o "mais provável de ficar rico" vende brigadeiro e é o mais feliz da festa', 'a professora de química apareceu e ainda lembra da sua nota']) }),
  icon: '🪩', title: 'A festa dos 20 anos',
  text: (G, c) => `${c.org ? 'Depois de meses de planilha, chegou o grande dia' : 'Chegou a festa dos 20 anos de formatura'}: salão alugado, globo espelhado e DJ tocando os sucessos da época. Fofoca da noite: ${c.who}.`,
  choices: [
    { t: 'Dançar todos os hits da formatura', fx: () => { S('hap', 8); S('hea', -2); return ok('Você dançou todas, inclusive a da cordinha. Acordou com dor em músculos que nem sabia que tinha.'); } },
    { t: 'Fazer networking', fx: () => { if (L(0.4)) { const v = P(B.rand(2000, 8000)); B.money(v); return ok(`Você saiu com três cartões de visita e um negócio fechado: ${R$(v)} no bolso. A formatura finalmente deu lucro.`); } return 'Você distribuiu 40 cartões e recebeu três convites pra entrar numa pirâmide financeira.'; } },
    { t: () => `Procurar ${B.g('o melhor amigo', 'a melhor amiga')} da época`, fx: () => { const f = B.newNpc({ rel: 'amigo', g: B.me().g, age: B.age() + B.rand(-1, 1), bond: 70 }); S('hap', 6); return ok(`Você reencontrou ${B.name(f)}. Em cinco minutos parecia que nada tinha mudado. Já marcaram um churrasco.`); } },
    { t: 'Prestar contas da vaquinha', cond: (G, c) => c.org, fx: () => { if (B.chance(0.5)) { S('karma', 2); S('hap', 5); return ok('A conta fechou no centavo. Você ganhou aplausos e uma plaquinha de "Organização do Ano".'); } const v = P(1500); B.money(-v); return ruim(`Faltaram ${R$(v)} porque três pessoas "pagam semana que vem". Você cobriu a diferença com um sorriso amarelo.`); } }
  ]
});

// ======================================================================
// SAÚDE E CORPO
// ======================================================================

B.ev({
  id: 'md_oculos', min: 40, max: 50, p: 0.06,
  icon: '👓', dx: 'Óculos para ver de perto', title: 'Braço curto',
  text: 'Você precisa esticar o braço inteiro pra ler o cardápio. Ontem afastou tanto o celular que bateu na cabeça de alguém.',
  choices: [
    { t: () => `Consulta no oftalmologista (${R$(P(450))})`, cond: () => B.cash() >= P(450), fx: () => { B.money(-P(450)); B.setFlag('md_oculos', B.G.year); S('int', 1); return ok(`Diagnóstico: presbiopia, também conhecida como "bem-vind${B.o()} aos 40". Agora você enxerga até a poeira da casa.`); } },
    { t: () => `Óculos de farmácia, três por ${R$(P(50))}`, cond: () => B.cash() >= P(50), fx: () => { B.money(-P(50)); B.setFlag('md_oculos', B.G.year); return 'Você comprou três pares: um pro carro, um pra casa e um que vai perder ainda hoje.'; } },
    { t: 'Negar e aumentar a fonte do celular', fx: () => { B.setFlag('md_oculos', B.G.year); S('hap', 1); return 'Agora seu celular mostra quatro palavras por tela. Você jura que é "pra descansar a vista".'; } }
  ]
});

B.ev({
  id: 'md_oculos_auto', min: 41, max: 60, p: 0.04, once: false,
  cond: () => !!B.flag('md_oculos') && livre('md_oculos_y', 4),
  icon: '🔎',
  fx: () => { marca('md_oculos_y'); return B.pick([
    'Você procurou os óculos por 15 minutos. Estavam no seu rosto. Você usou os óculos pra procurar os óculos.',
    'Você tem óculos de leitura espalhados em cada cômodo. Sete pares. Nunca acha nenhum.',
    'Você sentou em cima dos óculos de leitura pela terceira vez no ano. A ótica já te chama pelo nome.'
  ]); }
});

B.ev({
  id: 'md_joelho', min: 38, max: 60, p: 0.05, once: false,
  cond: () => livre('md_joelho_y', 4),
  icon: '🦵',
  fx: () => { marca('md_joelho_y'); S('hea', -1); return B.pick([
    B.officeJob() ? 'Seu joelho estalou tão alto na reunião que alguém perguntou se foi tiro.' : 'Seu joelho estalou tão alto na fila do pão que alguém perguntou se foi tiro.',
    'Você se agachou pra pegar uma moeda e precisou de um plano estratégico pra levantar.',
    'Seu joelho agora faz barulho de plástico-bolha toda vez que você levanta do sofá.',
    'Você subiu dois lances de escada e precisou sentar pra "admirar a vista".'
  ]); }
});

B.ev({
  id: 'md_pelada', min: 38, max: 55, p: 0.04, once: false,
  cond: () => livre('md_pelada_y', 4),
  setup: () => { marca('md_pelada_y'); return {}; },
  icon: '⚽', title: 'Pelada dos veteranos',
  text: 'A turma te chamou pra pelada dos veteranos de sábado. Regra número um: ninguém corre. Regra número dois: ninguém respeita a regra número um.',
  choices: [
    { t: 'Jogar com raça', fx: () => {
      if (L(0.45 + B.skill('futebol') / 200 + (B.trait('atleta') ? 0.15 : 0))) { S('hap', 8); S('hea', 2); B.skill('futebol', 2); return ok('Você fez um gol de canela e comemorou como final de Copa. Tiraram até foto pro grupo.'); }
      S('hea', -7); S('hap', -2); return ruim('Você deu um pique, ouviu um "plec" na coxa e passou o segundo tempo no banco com gelo. A resenha continua sendo a melhor parte.');
    } },
    { t: 'Ficar no gol (menos corrida)', fx: () => { S('hap', 4); return 'Você tomou 11 gols e defendeu um. Os amigos só lembram da defesa. É pra isso que serve amigo.'; } },
    { t: 'Ir só pela resenha e pelo espetinho', fx: () => { S('hap', 5); S('hea', -1); return `Você não tocou na bola, mas foi ${B.g('o craque', 'a craque')} da resenha. Comeu sete espetinhos.`; } }
  ]
});

B.ev({
  id: 'md_colesterol', min: 38, max: 60, p: 0.04,
  icon: '🥓', title: 'Colesterol nível picanha',
  text: 'Seu exame voltou com o colesterol num número que parece placar de basquete. O médico perguntou, com calma, quantas vezes por semana você come torresmo.',
  choices: [
    { t: 'Dieta de verdade: aveia, salada e choro', fx: () => { S('hea', 7); S('hap', -4); B.cure('colesterol'); return ok('Você trocou o torresmo pela aveia. Três meses depois o exame melhorou. Você sonha com linguiça toda noite.'); } },
    { t: 'Tomar o remedinho e seguir a vida', fx: () => { B.disease('colesterol'); const d = B.G.dis.find(x => x.id === 'colesterol'); if (d) d.treated = true; S('hea', 3); return 'O remédio controla e o médico ficou satisfeito. O torresmo de domingo continua, só que com culpa.'; } },
    { t: 'Jurar que só come grelhado', fx: () => { if (B.chance(0.4)) { B.disease('colesterol'); return ruim('O médico não acreditou. O seu sangue também não.'); } S('hap', 2); return 'Você jurou que só come grelhado. O médico fingiu acreditar. Vocês dois sabem a verdade.'; } }
  ]
});

B.ev({
  id: 'md_smartwatch', min: 36, max: 60, p: 0.04,
  icon: '⌚', title: 'O relógio que te julga',
  text: 'Você ganhou um relógio inteligente. No primeiro dia ele vibrou: "Você deu 312 passos hoje. Está tudo bem?"',
  choices: [
    { t: 'Começar a caminhar todo dia', fx: () => { fit(3); S('hea', 5); S('hap', 3); return ok(B.chance(0.4) ? 'Você bateu 10 mil passos por 40 dias seguidos e ganhou uma medalha virtual. Mostrou pra todo mundo, inclusive pro porteiro.' : 'Você agora caminha toda manhã e cumprimenta os mesmos três cachorros. Já são amigos.'); } },
    { t: 'Balançar o braço no sofá pra enganar', fx: () => { S('hap', 3); return 'Você descobriu que balançar o braço vendo série conta como passo. Já "andou" 9 km sem sair do sofá.'; } },
    { t: 'Guardar na gaveta', fx: () => 'O relógio está na gaveta, vibrando de tristeza de vez em quando.' }
  ]
});

B.ev({
  id: 'md_dentista', min: 36, max: 60, p: 0.03,
  icon: '🦷', title: 'Tratamento de canal',
  text: 'A dor de dente virou um show de rock na sua cabeça. O dentista olhou o raio-X e disse a frase mais temida do idioma: "vamos ter que fazer canal".',
  choices: [
    { t: () => `Canal e coroa no particular (${R$(P(2500))})`, cond: () => B.cash() >= P(2500), fx: () => { B.money(-P(2500)); S('hea', 4); S('look', 1); return ok('Três sessões, muita anestesia e um dente novo de porcelana. Seu sorriso agora vale mais que a sua TV.'); } },
    { t: 'Tratar no posto de saúde', fx: () => { S('hea', 3); S('hap', -2); return 'A fila era longa, mas a dentista era ótima e ainda te deu uma bronca merecida sobre fio dental.'; } },
    { t: 'Cravo-da-índia e reza', fx: () => { if (B.chance(0.35)) { S('hap', 2); return 'Você mastigou cravo e fez promessa. A dor sumiu. Os dentistas odeiam esse truque.'; } S('hea', -4); return ruim('O cravo aliviou por três dias. No quarto, você estava na cadeira do dentista implorando.'); } }
  ]
});

B.ev({
  id: 'md_cochilo', min: 38, max: 60, p: 0.04, once: false,
  cond: () => livre('md_cochilo_y', 5),
  icon: '😴',
  fx: () => { marca('md_cochilo_y'); return B.pick([
    'Você dormiu no sofá às 20h30 vendo um filme. Jurou que estava "só descansando os olhos". Roncou o final inteiro.',
    'Você começou a tirar um cochilo de 15 minutos depois do almoço. Acorda sem saber o ano, mas renovad' + B.o() + '.',
    'Você saiu de uma festa às 22h dizendo "amanhã eu acordo cedo". Não tinha nada pra fazer cedo.'
  ]); }
});

B.ev({
  id: 'md_ronco', min: 36, max: 60, p: 0.03,
  setup: () => { const pt = B.partner(); return pt ? { pt } : null; },
  icon: '🚜',
  fx: (G, c) => `${B.first(c.pt)} gravou seu ronco e mostrou no café da manhã. Parecia um trator subindo ladeira. Você negou tudo até ouvir a própria voz dizendo "picanha" dormindo.`
});

B.ev({
  id: 'md_azia', min: 38, max: 60, p: 0.03,
  icon: '🔥',
  fx: () => { S('hea', -1); return B.pick([
    'Você comeu feijoada às 22h e passou a madrugada conversando com a azia. Ela tinha muito a dizer.',
    'Você descobriu que café depois das 16h virou esporte radical. Dormiu às 3h da manhã.',
    'Uma única taça de vinho te deu ressaca de dois dias. Que saudade de quando você era imortal.'
  ]); }
});

B.ev({
  id: 'md_insonia', min: 40, max: 60, p: 0.03,
  icon: '🌙',
  fx: () => 'Você acordou às 3h17 e ficou pensando em boletos, numa conversa constrangedora de 20 anos atrás e em se tinha desligado o ferro de passar. Você nem tinha ligado o ferro.'
});

// ======================================================================
// PAIS IDOSOS E HERANÇA (sem mexer no dinheiro da herança, que o jogo já faz)
// ======================================================================

B.ev({
  id: 'md_pais_dirigir', min: 35, max: 62, p: 0.04,
  setup: G => { const CU = B.sys.cuidar, p = paiVelho(75); return p && !(CU && CU.rec && CU.rec(G, p).m) ? { p } : null; }, // quem já precisa de ajuda não está ao volante
  icon: '🔑', title: 'A chave do carro',
  text: (G, c) => `${Quem(c.p)}, aos ${c.p.age} anos, insiste em dirigir. Semana passada entrou na contramão e buzinou pros outros "porque estavam errados".`,
  choices: [
    { t: 'Esconder a chave', fx: (G, c) => { B.bond(c.p, -6); if (B.chance(0.5)) return `${Ele(c.p)} achou a chave em duas horas e foi à padaria só de vingança. Você precisa de um esconderijo melhor.`; S('karma', 2); return ok(`${Ele(c.p)} reclamou uma semana e depois descobriu o Ubobo. Agora conhece todos os motoristas pelo nome.`); } },
    { t: 'Virar motorista nos fins de semana', fx: (G, c) => { B.bond(c.p, 8); S('hap', -1); return ok(`Agora você é ${B.g('o motorista', 'a motorista')} oficial: feira, farmácia, missa e visita à comadre. O pagamento é em histórias e pastel.`); } },
    { t: 'Inscrever num teste de direção', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.p, 2); return `${Ele(c.p)} passou com nota maior que a sua. Você ficou quiet${B.o()} o resto do dia.`; } B.bond(c.p, -2); return `${Ele(c.p)} reprovou na baliza e culpou o carro, o instrutor e o governo. Agora vai de ônibus, revoltad${o(c.p)}.`; } }
  ]
});

B.ev({
  id: 'md_pais_colchao', min: 35, max: 62, p: 0.04,
  setup: () => { const p = paiVelho(68); return p ? { p, v: P(B.rand(15, 35) * 100), it: B.pick(['um colchão magnético que "cura até tristeza"', 'uma panela que "cozinha sozinha"', 'um purificador de água "com energia quântica"']) } : null; },
  icon: '🛏️', title: 'A compra milagrosa',
  text: (G, c) => `${Quem(c.p)} comprou ${c.it} de um vendedor que bateu na porta. Preço: ${R$(c.v)}, em 24 vezes.`,
  choices: [
    { t: 'Tentar cancelar a compra', fx: (G, c) => { if (L(0.5)) { B.bond(c.p, 4); return ok('Depois de três horas no telefone com a central, você conseguiu cancelar. Merece uma medalha e um calmante.'); } return ruim('A empresa sumiu. O telefone agora é de uma pizzaria. Pelo menos a pizza é boa.'); } },
    { t: 'Deixar quieto, é a felicidade da pessoa', fx: (G, c) => { B.bond(c.p, 6); return `Segundo ${ele(c.p)}, foi a melhor compra da década. Ninguém consegue explicar, mas ${ele(c.p)} está feliz.`; } },
    { t: 'Quitar o carnê de uma vez', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(c.p, 10); S('karma', 3); return ok(`Você quitou o carnê. Em agradecimento, ganhou um igualzinho de presente. "Estava na promoção", disse ${ele(c.p)}.`); } }
  ]
});

B.ev({
  id: 'md_pais_casa', min: 38, max: 62, p: 0.03,
  setup: G => { const p = paiVelho(70), r = p && G.cu && G.cu.p && G.cu.p[p.id]; return p && !B.moraCom(p) && !(r && r.pl && r.pl !== 'vis') ? { p, v: P(300000) } : null; },
  icon: '🏚️', title: 'A casa da infância',
  text: (G, c) => `${Quem(c.p)} quer vender a casa onde você cresceu e mudar pra um apartamento "sem escada e sem goteira".`,
  choices: [
    { t: 'Apoiar a mudança', fx: (G, c) => { B.bond(c.p, 6); S('hap', -2); return 'Na última visita você achou sua altura marcada no batente da porta. Tirou foto, chorou um pouquinho e ajudou a encaixotar.'; } },
    { t: 'Tentar convencer a ficar', fx: (G, c) => { B.bond(c.p, -4); return `Você listou 37 motivos pra ficar. ${Ele(c.p)} respondeu com um só: "joelho". Imbatível.`; } },
    { t: (G, c) => `Comprar a casa (${R$(c.v)})`, cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.addItem({ kind: 'casa', name: 'Casa da infância', icon: '🏡', value: c.v, price: c.v, cond: 60 }); B.bond(c.p, 12); S('hap', 8); B.memory('Comprou a casa da infância', '🏡'); return ok('A casa da infância agora é sua. O batente com as marcas de altura fica. Pra sempre.'); } }
  ]
});

B.ev({
  id: 'md_hosp_1', min: 38, max: 62, p: 0.04,
  setup: () => { const p = paiVelho(72); return p ? { p, irm: B.npcs('irmao').length > 0 } : null; },
  icon: '🏥', title: 'Plantão no hospital',
  text: (G, c) => `${Quem(c.p)} foi internad${o(c.p)} por uns dias "só pra observação". Já fez amizade com a enfermagem toda e reclama da gelatina.`,
  choices: [
    { t: 'Visitar todo dia no almoço', fx: (G, c) => { marca('md_hosp'); B.setFlag('md_hosp_p', c.p.id); B.bond(c.p, 6); S('hap', -1); return `Você levou revista de palavra cruzada e contrabandeou um pão de queijo por dia. ${Ele(c.p)} disse que foi o melhor tratamento.`; } },
    { t: 'Dormir no hospital de acompanhante', fx: (G, c) => { marca('md_hosp'); B.setFlag('md_hosp_p', c.p.id); S('hea', -3); B.bond(c.p, 10); S('karma', 2); return ok('Você dormiu numa poltrona que reclina quatro graus e ouviu histórias de juventude que nunca tinha ouvido. Noite mal dormida, coração cheio.'); } },
    { t: 'Revezar com os irmãos', cond: (G, c) => c.irm, fx: (G, c) => { marca('md_hosp'); B.setFlag('md_hosp_p', c.p.id); B.bond(c.p, 4); if (B.chance(0.5)) return ok('O revezamento virou uma planilha colorida e funcionou. Primeiro milagre do ano.'); S('hap', -4); return ruim('O grupo dos irmãos virou um tribunal: quem foi mais, quem levou fruta, quem "só aparece na foto".'); } },
    { t: () => `Contratar acompanhante (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: (G, c) => { marca('md_hosp'); B.setFlag('md_hosp_p', c.p.id); B.money(-P(3000)); B.bond(c.p, 3); return `A acompanhante, Dona Cida, é um anjo. ${Quem(c.p)} já diz que ela é "a filha do coração". Você está bem ali, sabia?`; } }
  ]
});

B.ev({
  id: 'md_hosp_2', min: 39, max: 64, p: 0.5,
  cond: () => desde('md_hosp', 1),
  setup: () => { const p = B.npc(B.flag('md_hosp_p')); return p && p.alive ? { p } : null; },
  icon: '🍦', dx: 'A alta do hospital', title: 'Alta!',
  text: (G, c) => `${Quem(c.p)} recebeu alta e, de agradecimento, quer te contar "uma coisa que nunca contou pra ninguém".`,
  choices: [
    { t: 'Ouvir com atenção', fx: (G, c) => { c.p.hea = B.clamp((c.p.hea || 60) + 8); B.bond(c.p, 8); S('hap', 4); const seg = B.pick([`que foi campe${B.gp(c.p, 'ão', 'ã')} de dança de salão na juventude`, 'que a receita "secreta" do pudim é a do rótulo da lata de leite condensado', `que você quase se chamou "${B.g('Clodoaldo', 'Clotilde')}"`]); return ok(`${Ele(c.p)} confessou ${seg}. Você nunca mais vai ver a família do mesmo jeito.`); } },
    { t: 'Gravar tudo no celular', fx: (G, c) => { c.p.hea = B.clamp((c.p.hea || 60) + 8); B.bond(c.p, 6); B.memory(`Gravou as histórias de ${B.first(c.p)}`, '🎙️'); return ok('Você gravou duas horas de histórias. Metade é sobre o preço do pão antigamente. A outra metade é ouro puro.'); } },
    { t: 'Levar pra tomar sorvete', fx: (G, c) => { c.p.hea = B.clamp((c.p.hea || 60) + 8); B.bond(c.p, 5); S('hap', 3); return `Vocês foram tomar sorvete. ${Ele(c.p)} pediu de flocos, como sempre, e disse que estava ótim${o(c.p)}. Estava mesmo.`; } }
  ]
});

B.ev({
  id: 'md_pais_rotina', min: 38, max: 62, p: 0.04, once: false,
  cond: () => livre('md_pais_rotina_y', 4),
  setup: () => { const p = paiVelho(70); if (!p) return null; marca('md_pais_rotina_y'); return { p }; },
  icon: '💊',
  fx: (G, c) => { B.bond(c.p, 1); return B.pick([
    `Você levou ${quem(c.p)} a quatro especialistas este ano. ${Ele(c.p)} só elogiou o motorista do Ubobo.`,
    `${Quem(c.p)} ganhou uma caixinha de remédios com divisória de manhã, tarde e noite. Você tem uma igualzinha. Ninguém comenta.`,
    `${Quem(c.p)} te mandou um áudio de 11 minutos. Nove eram sobre a vizinha. Dois, sobre o seu cabelo.`
  ]); }
});

B.ev({
  id: 'md_partilha', min: 35, max: 64, p: 0.25,
  setup: () => { const p = morto(3); return p ? { p, sib: one(B.npcs('irmao')) } : null; },
  icon: '📦', dx: (G, c) => `As coisas ${doPai(c.p)}`, title: 'Dividir as coisas',
  text: (G, c) => `Chegou a hora de dividir as coisas ${doPai(c.p)}: a panela de pressão mais antiga do bairro, a coleção de discos, o relógio da parede e o famoso pote de sorvete que nunca teve sorvete.`,
  choices: [
    { t: 'Ficar só com a panela de pressão', fx: (G, c) => { B.addItem({ kind: 'item', name: `Panela de pressão ${B.gp(c.p, 'do pai', 'da mãe')}`, icon: '🍲', value: P(150) }); S('hap', 4); S('karma', 2); B.npcs('irmao').forEach(s => B.bond(s, 3)); return ok('Você ficou com a panela. Ela chia igualzinho a quando você era criança. O feijão nunca mais foi o mesmo. Foi melhor.'); } },
    { t: 'Disputar a coleção de discos', cond: (G, c) => !!c.sib, fx: (G, c) => {
      if (B.chance(0.5)) { B.addItem({ kind: 'item', name: 'Coleção de discos de vinil', icon: '💿', value: P(B.rand(800, 5000)) }); B.bond(c.sib, -6); S('hap', 3); return `Depois de três horas de discussão com ${B.first(c.sib)}, os discos são seus. O Natal deste ano vai ser animado.`; }
      B.bond(c.sib, -10); return ruim(`Você e ${B.first(c.sib)} brigaram tanto que os discos foram doados pro sebo. ${B.gp(c.p, 'Seu pai', 'Sua mãe')} teria achado graça.`);
    } },
    { t: (G, c) => (B.npcs('irmao').length > 1 ? 'Deixar tudo pros irmãos' : `Deixar tudo pra ${B.first(c.sib)}`), cond: (G, c) => !!c.sib, fx: (G, c) => { S('karma', 5); S('hap', -1); B.npcs('irmao').forEach(s => B.bond(s, 8)); return ok(B.npcs('irmao').length > 1 ? 'Você ficou só com uma foto antiga. Seus irmãos choraram. Depois brigaram entre eles, mas aí já não é com você.' : `Você ficou só com uma foto antiga. ${B.first(c.sib)} chorou, agradeceu e perguntou se você podia ajudar a carregar.`); } },
    { t: 'Levar tudo pra casa "pra organizar depois"', cond: (G, c) => !c.sib, fx: (G, c) => { S('hap', 2); return `O quartinho dos fundos virou um museu ${doPai(c.p)}. Às vezes você entra só pra sentir o cheiro.`; } }
  ]
});

B.ev({
  id: 'md_caixa_fotos', min: 35, max: 64, p: 0.2,
  setup: () => { const p = morto(6); return p ? { p } : null; },
  icon: '🗃️', dx: 'A caixa de fotos', title: 'A caixa no maleiro',
  text: (G, c) => `Arrumando as coisas ${doPai(c.p)}, você achou uma caixa de sapato com "NÃO JOGAR FORA" escrito na tampa. Dentro: fotos, cartas e um envelope pardo.`,
  choices: [
    { t: 'Abrir o envelope', fx: (G, c) => {
      const r = Math.random();
      if (r < 0.35) { const v = P(B.rand(2000, 15000)); B.money(v); return ok(`No envelope: ${R$(v)} e um bilhete: "pra uma emergência ou pra uma viagem". Você escolheu a viagem, em homenagem.`); }
      if (r < 0.7) { S('hap', 6); return `Era o seu boletim da 4ª série, guardado com carinho. Nota vermelha em comportamento. ${B.gp(c.p, 'Ele', 'Ela')} guardou mesmo assim.`; }
      S('hap', 5); return `Eram cartas de amor de quando ${ele(c.p)} tinha 20 anos, ainda com perfume. ${B.gp(c.p, 'Ele', 'Ela')} escrevia poesia. Ruim, mas com muito sentimento.`;
    } },
    { t: 'Fazer um álbum pra família', fx: () => { S('hap', 6); S('karma', 2); familia().forEach(p => B.bond(p, 3)); return ok('Você digitalizou tudo e mandou no grupo da família. Choradeira geral. Até o primo durão mandou coração.'); } },
    { t: 'Guardar sem abrir, por enquanto', fx: () => { S('hap', 1); return `Você guardou a caixa no maleiro de novo. Tem coisa que a gente só abre quando está pront${B.o()}.`; } }
  ]
});

// ======================================================================
// CARTÃO DE CRÉDITO (mini-saga; também continua o rotativo do pacote adulto)
// ======================================================================

B.ev({
  id: 'md_cartao_1', min: 35, max: 60, p: 0.04,
  setup: () => ({ n: B.rand(11, 23), v: P(B.trait('gastador') ? 9000 : 5000) }),
  icon: '💳', title: 'As parcelas invisíveis',
  text: (G, c) => `Você abriu o app do BoboBank e descobriu ${c.n} compras parceladas ao mesmo tempo. Uma delas é de uma churrasqueira que você não lembra de ter comprado.`,
  choices: [
    { t: (G, c) => `Quitar tudo de uma vez (${R$(c.v)})`, cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); S('hap', 3); return ok('Quitado! O app soltou confete digital. Confete não paga boleto, mas ajuda.'); } },
    { t: 'Pagar o mínimo e rezar', fx: (G, c) => { B.money(-Math.round(c.v * 0.2)); marca('md_rotativo'); S('hap', -2); return ruim('O rotativo te recebeu de braços abertos e com juros de vilão de novela.'); } },
    { t: 'Cortar o cartão com a tesoura', fx: (G, c) => { B.money(-Math.round(c.v * 0.5)); S('hap', -2); return B.chance(0.4) ? 'Você cortou o cartão numa cerimônia solene. Dois dias depois, pediu a segunda via "só pra emergência".' : ok('Você cortou o cartão e passou a andar com dinheiro vivo. Agora sabe exatamente quanto gasta em pastel. É assustador.'); } }
  ]
});

B.ev({
  id: 'md_cartao_2', min: 36, max: 64, p: 0.35,
  cond: () => desde('md_rotativo', 1) || desde('a_rotativo', 1),
  setup: () => ({ v: P(B.rand(8, 20) * 1000) }),
  icon: '🧾', title: 'Feirão Limpa Nome',
  text: (G, c) => `A dívida do cartão fez academia e cresceu: agora são ${R$(c.v)}. O BoboBank te convidou pro "Feirão Limpa Nome", com até 80% de desconto e café de garrafa térmica.`,
  choices: [
    { t: 'Ir e negociar com lábia', fx: (G, c) => { const pay = Math.round(c.v * (B.trait('malandro') || B.trait('carismatico') ? 0.25 : 0.4)); B.money(-pay); S('hap', 4); return ok(`Depois de duas horas de fila, você pagou ${R$(pay)} e saiu com o nome limpo e um chaveiro de brinde.`); } },
    { t: 'Parcelar em 48 vezes', fx: (G, c) => { B.money(-Math.round(c.v * 0.15)); return 'Você parcelou em 48 vezes. Termina de pagar daqui a duas Copas do Mundo, se tudo der certo.'; } },
    { t: 'Ignorar o convite', fx: (G, c) => { B.money(-Math.round(c.v * 0.3)); S('hap', -4); return ruim(`O banco te liga nove vezes por dia. Você já sabe o nome da robô da cobrança: Kátia. Vocês são quase ${B.g('amigos', 'amigas')}.`); } }
  ]
});

B.ev({
  id: 'md_parcelas', min: 35, max: 60, p: 0.03,
  icon: '🛒',
  fx: () => {
    if (B.cash() >= P(800) && B.chance(0.4)) { const v = P(310); B.money(-v); return `Você foi ao mercado comprar só pão e voltou com ${R$(v)} em compras, incluindo um abacaxi e uma mangueira de jardim.`; }
    return B.cash() < P(800) || B.chance(0.5) ? 'Você descobriu que ainda está pagando a parcela 11 de 12 de uma TV que já quebrou.' : `Você gastou ${R$(P(800))} pra ganhar ${R$(P(4))} de cashback. Mente de investidor.`;
  }
});

// ======================================================================
// A REFORMA QUE NUNCA ACABA (mini-saga)
// ======================================================================

B.ev({
  id: 'md_reforma_1', min: 35, max: 60, p: 0.04,
  cond: () => { const o = B.flag('s2_obra'); return !!casa() && !(o >= 1 && o < 99); }, // uma obra por vez
  icon: '🧱', title: 'Só uma reforminha',
  text: 'Você decidiu reformar o banheiro. O pedreiro, Seu Zé, olhou, coçou a cabeça e garantiu: "Quinze dias, no máximo."',
  choices: [
    { t: () => `Contratar o Seu Zé (${R$(P(8000))})`, cond: () => B.cash() >= P(8000), fx: () => { B.money(-P(8000)); marca('md_reforma'); B.setFlag('md_ref_k', 'ze'); return 'Seu Zé começou na segunda. Na terça, foi buscar uma peça. Na quinta, mandou foto do batizado do sobrinho.'; } },
    { t: () => `Empreiteira com contrato (${R$(P(20000))})`, cond: () => B.cash() >= P(20000), fx: () => { B.money(-P(20000)); marca('md_reforma'); B.setFlag('md_ref_k', 'emp'); return 'A empreiteira chegou de uniforme, cronograma e capacete. Você se sentiu numa obra de novela.'; } },
    { t: () => `Fazer você mesm${B.o()} vendo tutorial (${R$(P(2500))} em ferramentas)`, cond: () => B.cash() >= P(2500), fx: () => { B.money(-P(2500)); B.skill('marcenaria', 4); marca('md_reforma'); B.setFlag('md_ref_k', 'diy'); return 'Você comprou ferramentas, assistiu a 14 tutoriais e quebrou o primeiro azulejo. Faltam 399.'; } },
    { t: 'Trocar só o tapetinho', fx: () => { S('hap', 2); return 'O tapetinho novo ficou ótimo. Agora o resto do banheiro parece dez anos mais velho.'; } }
  ]
});

B.ev({
  id: 'md_reforma_2', min: 36, max: 64, p: 0.45,
  cond: () => desde('md_reforma', 1) && !!casa(),
  setup: () => ({ k: B.flag('md_ref_k') || 'ze', h: casa() }),
  icon: '🚧', dx: 'A reforma que nunca acaba', title: 'A obra que nunca acaba',
  text: (G, c) => ({
    ze: 'A obra do banheiro continua. Seu Zé aparece às vezes, toma um café, olha a parede e vai embora. Você toma banho na casa da vizinha.',
    emp: 'A empreiteira terminou o banheiro. Aí você reparou que a cozinha ficou feia perto dele. E a sala. E a fachada. A reforma agora é da casa inteira.',
    diy: 'Sua reforma "faça você mesmo" continua. O banheiro tem metade de azulejo azul e metade bege, porque o azul acabou.'
  })[c.k] || 'A reforma continua. Ninguém sabe quando acaba. Nem a reforma.',
  choices: [
    { t: () => `Pagar mais pra terminar logo (${R$(P(6000))})`, cond: () => B.cash() >= P(6000), fx: (G, c) => { B.money(-P(6000)); if (c.h) { c.h.cond = 100; c.h.value = Math.round(c.h.value * 1.03); } S('hap', 8); return ok('A obra acabou! Você chamou a família toda só pra mostrar a torneira nova.'); } },
    { t: 'Terminar no fim de semana, na raça', fx: (G, c) => {
      if (L(0.35 + B.skill('marcenaria') / 150)) { if (c.h) c.h.cond = B.clamp((c.h.cond ?? 70) + 20); B.skill('marcenaria', 5); S('hap', 6); return ok('Ficou meio torto, mas é seu. Você chama de "rústico planejado".'); }
      S('hea', -3); S('hap', -3); B.money(-P(900)); return ruim(`Você furou um cano e inventou uma fonte na parede. O encanador cobrou ${R$(P(900))} e uma risada.`);
    } },
    { t: 'Desistir e chamar de "conceito aberto"', fx: (G, c) => { if (c.h) c.h.cond = B.clamp((c.h.cond ?? 70) - 5); S('hap', -2); return 'O banheiro ficou sem porta e sem azulejo. Agora você diz que é "conceito aberto, estilo loft". As visitas seguram até chegar em casa.'; } }
  ]
});

B.ev({
  id: 'md_conserto', min: 35, max: 60, p: 0.03,
  cond: () => !!casa(),
  icon: '🔧',
  fx: () => {
    if (B.chance(0.5)) { const v = P(600); B.money(-v); return { t: `Você tentou trocar o sifão da pia sozinh${B.o()}. A cozinha virou piscina e o encanador cobrou ${R$(v)}.`, c: 'bad' }; }
    return `Você trocou uma lâmpada "rapidinho" e levou um choque que te fez rever a infância. A casa ficou no escuro, você ficou iluminad${B.o()}.`;
  }
});

B.ev({
  id: 'md_cor_parede', min: 36, max: 60, p: 0.03,
  cond: () => !!casa(),
  setup: () => { const pt = B.partner(); return pt ? { pt } : null; },
  icon: '🎨',
  fx: (G, c) => `Você e ${B.first(c.pt)} passaram três semanas discutindo entre "branco gelo" e "branco neve". Escolheram "branco algodão". Ninguém vê diferença.`
});

// ======================================================================
// VIZINHOS E CHURRASCO
// ======================================================================

B.ev({
  id: 'md_churras_vizinho', min: 35, max: 60, p: 0.04, once: false,
  cond: () => livre('md_churras_y', 4),
  setup: () => { marca('md_churras_y'); return {}; },
  icon: '🍖', title: 'Churrasco na laje',
  text: () => `${vz()} chamou a rua toda pro churrasco na laje. Regras: cada um leva alguma coisa e ninguém mexe na caixa de som ${vzDele()}.`,
  choices: [
    { t: () => `Levar picanha (${R$(P(220))})`, cond: () => B.cash() >= P(220), fx: () => {
      B.money(-P(220)); S('hap', 6);
      if (B.chance(0.4) && !B.flag('md_viz_amigo')) { B.setFlag('md_viz_amigo', true); B.newNpc({ rel: 'amigo', g: vizG(), first: B.flag('md_viz'), age: B.age() + B.rand(3, 15), bond: 65 }); return ok(`Sua picanha foi aplaudida. ${vz()} te nomeou "${B.g('vizinho', 'vizinha')} de ouro" e agora vocês são ${vizG() === 'f' && B.me().g === 'f' ? 'amigas' : 'amigos'}.`); }
      return ok('Sua picanha foi aplaudida de pé. A caixa de som tocou pagode até as 22h, horário oficial da lei do silêncio.');
    } },
    { t: 'Levar só o gelo', fx: () => { S('hap', 3); return 'Você levou dois sacos de gelo e comeu por três. O clássico "convidado gelo".'; } },
    { t: 'Levar maionese caseira', fx: () => { if (B.chance(0.55)) { S('hap', 5); return ok('Sua maionese acabou em 10 minutos. Quatro vizinhas pediram a receita.'); } S('hea', -4); return ruim('A maionese ficou três horas no sol. A rua inteira passou o domingo em fila no banheiro. Você mudou de assunto pra sempre.'); } },
    { t: 'Inventar um compromisso', fx: () => { S('karma', -1); S('hap', -1); return 'Você ficou em casa sentindo o cheiro da fumaça e ouvindo o pagode pela janela. O pior dos mundos.'; } }
  ]
});

B.ev({
  id: 'md_furadeira', min: 35, max: 60, p: 0.03,
  icon: '🪛',
  fx: G => `Você emprestou a furadeira ${proViz()} em ${G.year - B.rand(2, 6)}. Ela nunca voltou. Agora ${vzEle()} empresta pros outros como se fosse ${vzDele()}.`
});

B.ev({
  id: 'md_jardim', min: 38, max: 60, p: 0.03,
  cond: () => !!casa(),
  icon: '🦩', title: 'Guerra dos jardins',
  text: () => `${vz()} montou um jardim com anões de gesso, laguinho e um flamingo de plástico. Agora olha pro seu canteiro com pena.`,
  choices: [
    { t: () => `Contra-atacar com orquídeas (${R$(P(500))})`, cond: () => B.cash() >= P(500), fx: () => {
      B.money(-P(500)); B.skill('jardinagem', 6);
      if (L(0.4 + B.skill('jardinagem') / 150)) { S('hap', 8); return ok(`Suas orquídeas floriram todas de uma vez. ${vz()} veio pedir dica. Vitória sem guerra.`); }
      S('hap', -3); return ruim('Suas orquídeas morreram de nervoso. O flamingo de plástico parece rir de você.');
    } },
    { t: () => `Comprar um flamingo maior (${R$(P(150))})`, cond: () => B.cash() >= P(150), fx: () => { B.money(-P(150)); S('hap', 4); return 'Seu flamingo tem 1,80 m. Agora a rua toda tem flamingo. Você lançou uma tendência.'; } },
    { t: 'Elogiar e pedir umas mudas', fx: () => { S('karma', 2); S('hap', 3); B.skill('jardinagem', 3); return ok('Você elogiou e ganhou mudas, uma aula de adubo e uma amizade de portão. Às vezes perder é ganhar.'); } }
  ]
});

B.ev({
  id: 'md_festa_rua', min: 35, max: 60, p: 0.03, once: false,
  cond: () => livre('md_festa_rua_y', 5),
  icon: '🎪',
  fx: () => { marca('md_festa_rua_y'); S('hap', 3); return B.pick([
    `A festa junina da rua te escalou pra barraca do quentão. Você provou tanto "pra ver se estava bom" que terminou a noite dançando quadrilha sozinh${B.o()}.`,
    `A vaquinha do churrasco da rua foi ${R$(P(80))} por cabeça. Quando você chegou, só tinha asinha queimada e farofa.`,
    'O bingo beneficente da rua te deu de prêmio um liquidificador e uma galinha de louça. Você não sabe qual dos dois é mais útil.'
  ]); }
});

// ======================================================================
// GRUPO DE CORRIDA (mini-saga)
// ======================================================================

B.ev({
  id: 'md_corrida_1', min: 36, max: 58, p: 0.04,
  icon: '👟', title: 'Bobo Runners',
  text: 'Um colega te chamou pro grupo de corrida "Bobo Runners". Eles se encontram domingo às 5h30, de roupa fluorescente, e postam foto com o nascer do sol.',
  choices: [
    { t: 'Entrar no grupo', fx: () => { marca('md_corrida'); fit(4); S('hea', 4); S('hap', 3); return ok(`Primeiro treino: 3 km e quase a alma saindo no km 2. Mas na foto você ficou ótim${B.o()}.`); } },
    { t: 'Ir só pro café da manhã depois', fx: () => { S('hap', 4); S('hea', -1); return 'Você chega às 7h, quando todos já correram, e ataca o pão de queijo. Os Bobo Runners te chamam de "mascote".'; } },
    { t: () => `Dizer que prefere correr sozinh${B.o()}`, fx: () => `Você disse que corre sozinh${B.o()} "pra meditar". Ninguém nunca te viu correndo. Seu tênis está branquinho até hoje.` }
  ]
});

B.ev({
  id: 'md_corrida_2', min: 37, max: 64, p: 0.45,
  cond: () => desde('md_corrida', 1),
  icon: '🏅', title: 'A meia maratona',
  text: 'Os Bobo Runners se inscreveram na meia maratona: 21 km. O grupo da corrida só fala de "carboidrato", "pace" e "unha preta". Você está dentro?',
  choices: [
    { t: 'Treinar sério e correr', fx: () => {
      if (L(0.55 + (B.trait('atleta') ? 0.2 : 0) + ((B.me().hea || 50) - 60) / 200)) { S('hea', 6); S('hap', 12); fit(4); B.memory(`Completou uma meia maratona aos ${B.age()}`, '🏅'); return ok('Você cruzou a linha de chegada chorando, mancando e sorrindo. A medalha virou enfeite da sala.'); }
      S('hea', -5); S('hap', 2); return ruim('No km 14, uma câimbra te mandou de maca pra tenda médica. Os Bobo Runners te esperaram na chegada mesmo assim.');
    } },
    { t: 'Fazer só a prova de 5 km', fx: () => { S('hea', 3); S('hap', 5); fit(2); return 'Você fez 5 km sem pressa, cruzou a chegada de braços abertos e foi tomar caldo de cana. Sabedoria.'; } },
    { t: 'Ser do apoio, com placa engraçada', fx: () => { S('hap', 5); S('karma', 1); return ok('Você ficou no km 18 com a placa "TOCA AQUI PRA GANHAR ENERGIA". Foi a pessoa mais querida da prova.'); } }
  ]
});

B.ev({
  id: 'md_tenis_carbono', min: 36, max: 58, p: 0.025,
  cond: () => B.cash() >= P(3000),
  icon: '👟',
  fx: () => { const v = P(1200); B.money(-v); return `Você comprou um tênis de corrida com placa de carbono por ${R$(v)}. Correu duas vezes. Hoje ele vai ao mercado, com muito estilo.`; }
});

// ======================================================================
// HOBBIES
// ======================================================================

B.ev({
  id: 'md_cerveja_1', min: 35, max: 58, p: 0.035,
  icon: '🍺', title: 'Mestre cervejeiro',
  text: () => `Você assistiu a um vídeo de cerveja artesanal e se convenceu de que tem talento. O kit completo custa ${R$(P(1500))} e a cozinha nunca mais será a mesma.`,
  choices: [
    { t: 'Comprar o kit e fazer a primeira leva', cond: () => B.cash() >= P(1500), fx: () => { B.money(-P(1500)); marca('md_cerveja'); B.skill('culinaria', 4); return `A primeira leva fermentou na área de serviço. A casa inteira cheira a pão molhado. Você está orgulhos${B.o()}.`; } },
    { t: () => `Fazer um curso de degustação (${R$(P(300))})`, cond: () => B.cash() >= P(300), fx: () => { B.money(-P(300)); S('hap', 4); return 'Agora você cheira o copo antes de beber e fala em "notas de caramelo". Seus amigos querem te expulsar do bar.'; } },
    { t: 'Continuar com a do mercado', fx: () => { S('hap', 1); return 'Você concluiu que a melhor cerveja é a que está gelada. Filosofia de boteco, mas irrefutável.'; } }
  ]
});

B.ev({
  id: 'md_cerveja_2', min: 36, max: 64, p: 0.45,
  cond: () => desde('md_cerveja', 1),
  setup: () => ({ n: B.pick(['Bobo Hop', 'Breja do Quintal', 'IPA da Crise', 'Puro Malte do Bairro']), s: B.pick(['jabuticaba', 'rapadura', 'pequi', 'goiabada']) }),
  icon: '🍻', title: 'A cerveja da casa',
  text: (G, c) => `Sua cerveja "${c.n}", sabor ${c.s}, está pronta. Os amigos provaram e fizeram uma cara difícil de interpretar.`,
  choices: [
    { t: 'Inscrever num festival', fx: (G, c) => {
      if (L(0.3 + B.skill('culinaria') / 200)) { const v = P(3000); B.money(v); S('hap', 12); B.memory(`Ganhou medalha com a cerveja ${c.n}`, '🍺'); return ok(`Medalha de bronze e ${R$(v)} de prêmio! O jurado escreveu "ousada e corajosa". Você mandou emoldurar.`); }
      S('hap', -3); return ruim('Um jurado provou e pediu um copo d\'água. O outro pediu dois.');
    } },
    { t: 'Vender pros vizinhos', fx: () => { const v = P(B.rand(800, 2500)); B.money(v); S('hap', 5); return ok(`Você vendeu 60 garrafas pra rua e faturou ${R$(v)}. ${vz()} comprou 12 e pediu fiado em seis.`); } },
    { t: 'Beber tudo com os amigos', fx: () => { S('hap', 6); S('hea', -3); return 'Vocês beberam a produção inteira num sábado. O sabor melhorou muito depois da terceira garrafa.'; } },
    { t: () => `Abrir uma microcervejaria (${R$(P(60000))})`, cond: () => B.cash() >= P(60000), fx: (G, c) => {
      B.money(-P(60000));
      if (L(0.35)) { const v = P(B.rand(120000, 250000)); B.money(v); S('hap', 15); B.memory(`Fundou a cervejaria ${c.n}`, '🏭'); return ok(`A cerveja "${c.n}" virou febre na cidade. Um grupo grande comprou metade da marca por ${R$(v)}. Saúde!`); }
      B.money(P(15000)); S('hap', -8); return ruim('A cervejaria durou oito meses. Você vendeu os tanques pra um restaurante e ficou com 200 bonés da marca.');
    } }
  ]
});

B.ev({
  id: 'md_bonsai', min: 38, max: 60, p: 0.03,
  setup: () => { const p = paiVelho(55); return { p: p && p.age < 76 ? p : null }; },
  icon: '🌳', title: 'A arte do bonsai',
  text: 'Você comprou um bonsai pra "trabalhar a paciência". O vendedor disse que, bem cuidado, ele vive 100 anos. Mal cuidado, uma semana.',
  choices: [
    { t: 'Estudar tudo sobre bonsai', fx: () => {
      B.skill('jardinagem', 6); S('int', 1);
      if (L(0.5 + B.skill('jardinagem') / 200)) { S('hap', 8); B.addItem({ kind: 'item', name: 'Bonsai muito bem cuidado', icon: '🌳', value: P(800) }); return ok('Seu bonsai está lindo. Você conversa com ele toda manhã e ele é o único que não te interrompe.'); }
      S('hap', -3); return ruim('Você regou tanto que o bonsai se afogou. Virou um galhinho seco que você chama de "arte conceitual".');
    } },
    { t: 'Deixar na janela e torcer', fx: () => { if (B.chance(0.4)) { S('hap', 3); return 'O bonsai sobreviveu na base do descaso. Ele é mais forte do que você imaginava.'; } S('hap', -2); return 'O bonsai durou três semanas. A paciência, três dias.'; } },
    { t: (G, c) => `Dar pra ${c.p ? (c.p.rel === 'mae' ? 'sua mãe' : 'seu pai') : 'alguém'} cuidar`, cond: (G, c) => !!c.p, fx: (G, c) => { B.bond(c.p, 4); return `Em um mês, ${quem(c.p)} transformou o bonsai num arbusto de um metro. Não entendeu a parte do "mini".`; } }
  ]
});

B.ev({
  id: 'md_pescaria', min: 36, max: 60, p: 0.035, once: false,
  cond: () => livre('md_pescaria_y', 4),
  setup: () => { marca('md_pescaria_y'); return { f: one(B.friends().filter(B.perto)) }; },
  icon: '🎣', title: 'Pescaria',
  text: (G, c) => `${c.f ? `${Quem(c.f)} te chamou` : 'A turma te chamou'} pra uma pescaria no fim de semana: barco alugado, isopor cheio e protetor solar fator 70.`,
  choices: [
    { t: 'Pescar de verdade', fx: (G, c) => {
      if (c.f) B.bond(c.f, 4);
      if (L(0.35)) { S('hap', 8); return ok('Você fisgou um peixe enorme! Tirou 200 fotos com ele e soltou de volta. O peixe tem mais curtidas que você.'); }
      S('hap', 4); return 'Você pescou um chinelo, uma garrafa e um galho. Peixe mesmo, só o da peixaria na volta.';
    } },
    { t: 'Comprar peixe na peixaria e contar vantagem', fx: () => { S('hap', 4); if (B.chance(0.4)) { S('karma', -2); return ruim('O peixe ainda estava com a etiqueta de preço no rabo. Você vai ouvir essa até o fim dos tempos.'); } return 'Ninguém desconfiou. O peixe "pescado" cresce 10 cm cada vez que você conta a história.'; } },
    { t: 'Dormir na rede do barco', fx: () => { S('hap', 6); S('hea', 2); return ok('Você dormiu três horas embalad' + B.o() + ' pelo barco. Não pescou nada, mas foi o melhor descanso do ano.'); } }
  ]
});

B.ev({
  id: 'md_pescaria_auto', min: 38, max: 60, p: 0.025,
  icon: '🦟',
  fx: () => { S('hap', 3); return 'Você foi pescar e voltou com zero peixes, 14 picadas de mosquito e a pele cor de camarão. Melhor fim de semana do ano.'; }
});

B.ev({
  id: 'md_beach_tennis', min: 36, max: 58, p: 0.035,
  icon: '🎾', title: 'A febre da raquete na areia',
  text: 'Todo mundo que você conhece agora joga beach tennis. Sua timeline só fala disso. Até a sua dentista te convidou.',
  choices: [
    { t: () => `Comprar raquete e entrar na turma (${R$(P(900))})`, cond: () => B.cash() >= P(900), fx: () => {
      B.money(-P(900));
      if (B.chance(0.2)) { S('hea', -7); return ruim('No segundo jogo você mergulhou numa bola impossível e ganhou uma lesão no ombro e areia em lugares inexplicáveis.'); }
      S('hea', 5); S('hap', 6); fit(2); return ok(`Você é péssim${B.o()}, mas a turma é ótima e tem água de coco depois. Isso é esporte.`);
    } },
    { t: 'Zoar com uma figurinha no grupo', fx: () => { S('hap', -1); return `Você mandou uma figurinha zoando e foi removid${B.o()} do grupo em 30 segundos. Nunca subestime o beach tennis.`; } },
    { t: 'Ir só pra torcer na areia', fx: () => { S('hap', 3); return 'Você leva cadeira de praia e torce como se fosse decisão por pênaltis. Virou a torcida oficial.'; } }
  ]
});

B.ev({
  id: 'md_marcenaria', min: 36, max: 60, p: 0.03,
  icon: '🪚', title: 'Marcenaria de garagem',
  text: 'Depois de 40 vídeos de marcenaria, você decidiu fazer uma estante com as próprias mãos. Comprou serra, lixa e uma confiança perigosa.',
  choices: [
    { t: 'Fazer a estante', fx: () => {
      B.skill('marcenaria', 6);
      if (L(0.4 + B.skill('marcenaria') / 150)) { B.addItem({ kind: 'item', name: 'Estante feita à mão', icon: '🪵', value: P(600) }); S('hap', 8); return ok('A estante ficou firme e bonita! Você mostra pra toda visita e conta a história em detalhes.'); }
      S('hap', -2); return 'A estante ficou torta 15 graus. Você chama de "design orgânico". Os livros escorregam pra esquerda.';
    } },
    { t: 'Começar por um banquinho', fx: () => { B.skill('marcenaria', 3); S('hap', 4); return 'O banquinho ficou ótimo. Bom, ficou em pé. Você senta nele com muito orgulho.'; } },
    { t: 'Vender a serra no desapego', fx: () => { B.money(P(250)); return 'Você aceitou que é melhor comprar pronta e vendeu a serra no grupo de desapego. Pelo menos vendeu bem.'; } }
  ]
});

B.ev({
  id: 'md_violao', min: 38, max: 60, p: 0.03,
  icon: '🎸',
  fx: () => { B.skill('violao', 3); S('hap', 2); return 'Você tirou o violão da adolescência do armário, trocou as cordas e tocou a única música que sabe em todo churrasco do ano. A plateia já canta junto. Por educação.'; }
});

B.ev({
  id: 'md_colecao', min: 38, max: 60, p: 0.03,
  setup: () => ({ t: B.pick([{ n: 'discos de vinil', i: '💿' }, { n: 'miniaturas de carro', i: '🚗' }, { n: 'canecas de cidades', i: '☕' }, { n: 'álbuns de figurinha antigos', i: '🃏' }]) }),
  icon: '🗄️', title: 'Coleção nova',
  text: (G, c) => `Você começou a colecionar ${c.t.n}. Já tem uma estante cheia, um grupo de colecionadores e um vocabulário que ninguém mais entende.`,
  choices: [
    { t: () => `Investir na peça rara (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: (G, c) => {
      B.money(-P(3000));
      if (L(0.3)) { B.addItem({ kind: 'item', name: `Coleção de ${c.t.n} (com peça rara)`, icon: c.t.i, value: P(9000) }); S('hap', 8); return ok('A peça rara valorizou! Um colecionador do Japão ofereceu o triplo. Você recusou, claro.'); }
      B.addItem({ kind: 'item', name: `Coleção de ${c.t.n}`, icon: c.t.i, value: P(1200) }); S('hap', -3); return ruim(`A "peça rara" era réplica. Você viu uma igualzinha na feira por ${R$(P(20))}.`);
    } },
    { t: 'Catalogar tudo numa planilha', fx: () => { S('int', 2); S('hap', 4); return 'Você fotografou e catalogou cada peça com ano e estado. Foi o momento mais feliz do seu ano. Sério.'; } },
    { t: 'Vender tudo num desapego', fx: () => { const v = P(B.rand(800, 3000)); B.money(v); S('hap', -2); return `Você vendeu a coleção inteira por ${R$(v)}. Uma semana depois, começou outra.`; } }
  ]
});

B.ev({
  id: 'md_drone', min: 36, max: 58, p: 0.025,
  cond: () => B.cash() >= P(4000),
  icon: '🚁',
  fx: () => { B.money(-P(1800)); return 'Você comprou um drone pra "filmar a cidade do alto". Ele está há quatro meses preso na árvore da praça. Os passarinhos fizeram ninho nele.'; }
});

B.ev({
  id: 'md_cafe', min: 36, max: 60, p: 0.03,
  icon: '☕',
  fx: () => { S('hap', 2); return 'Você virou especialista em café: moedor manual, balança de precisão e frases como "esse tem notas de rapadura". O café ficou ótimo. Você ficou insuportável.'; }
});

B.ev({
  id: 'md_vinho', min: 38, max: 60, p: 0.03,
  icon: '🍷', title: 'Curso de vinhos',
  text: 'Você se inscreveu num curso de vinhos. Na primeira aula aprendeu a girar a taça. Na segunda, a dizer "taninos" com a cara séria.',
  choices: [
    { t: () => `Levar a sério (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); S('int', 2); S('hap', 4); return 'Agora você olha a taça contra a luz e diz "frutas vermelhas e um toque de couro". Ninguém sabe o que é couro no vinho. Nem você.'; } },
    { t: 'Ir só nas degustações grátis', fx: () => { S('hap', 6); S('hea', -2); return 'Você foi a todas as degustações e a nenhuma aula teórica. Aprendeu muito na prática.'; } },
    { t: 'Confessar que ama vinho de garrafão', fx: () => { S('hap', 3); S('karma', 1); return ok('Você levou um vinho suave de garrafão pra aula. O professor ficou chocado. A turma toda pediu um gole.'); } }
  ]
});

// ======================================================================
// MUDAR DE CARREIRA AOS 45 (mini-saga)
// ======================================================================

const VIRADAS = [
  ['virar confeiteiro', 'virar confeiteira', 'confeiteiro'], ['virar marceneiro', 'virar marceneira', 'marceneiro'],
  ['ser fotógrafo', 'ser fotógrafa', 'fotografo'], ['trabalhar com plantas', 'trabalhar com plantas', 'jardineiro'],
  ['virar cozinheiro', 'virar cozinheira', 'cozinheiro'], ['vender pastel na feira', 'vender pastel na feira', 'feirante'],
  ['ser personal trainer', 'ser personal trainer', 'personal_trainer'], ['viver da pesca', 'viver da pesca', 'pescador']
];
const PLANO_B = ['confeiteiro', 'marceneiro', 'jardineiro', 'feirante', 'cozinheiro', 'fotografo', 'pescador', 'motorista_app'];
const virada = id => {
  const C = B.sys.career; if (!C || !C.hire || !C.check) return null;
  for (const j of [id].concat(B.shuffle(PLANO_B.filter(x => x !== id)))) {
    const d = B.jobDef(j);
    if (d && !d.pt && !(B.G.job && B.G.job.id === j) && C.check(d).length === 0) return { r: C.hire(d, `numa virada de vida aos ${B.age()}`), same: j === id };
  }
  return null;
};

B.ev({
  id: 'md_carreira_1', min: 42, max: 50, p: 0.04,
  cond: () => B.hasJob(),
  setup: () => ({ v: B.pick(VIRADAS) }),
  icon: '🔀', dx: 'Largar tudo?', title: 'E se eu largasse tudo?',
  text: (G, c) => `No meio de mais ${B.officeJob(G) ? 'uma reunião' : 'um dia de trabalho'}, você se pegou pensando: "E se, aos ${B.age()}, eu largasse tudo pra ${B.g(c.v[0], c.v[1])}?" A ideia não saiu mais da cabeça.`,
  choices: [
    { t: 'Largar tudo e recomeçar', fx: (G, c) => {
      const x = virada(c.v[2]);
      if (!x) { marca('md_carreira'); B.setFlag('md_carreira_k', 'noite'); B.money(-P(3000)); return 'Você foi pesquisar e descobriu que precisa de um curso antes. Matriculou-se num curso noturno, sem largar o emprego. Por enquanto.'; }
      marca('md_carreira'); B.setFlag('md_carreira_k', 'virou'); S('hap', 10);
      return ok((x.same ? '' : 'O sonho original pedia diploma, então você foi de plano B. ') + (x.r && x.r.t ? x.r.t : 'Você recomeçou do zero.'));
    } },
    { t: () => `Fazer um curso à noite (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: () => { B.money(-P(3000)); marca('md_carreira'); B.setFlag('md_carreira_k', 'noite'); S('int', 2); S('hea', -2); return 'Você trabalha de dia e estuda à noite. Dorme no ônibus, mas sonha com o futuro.'; } },
    { t: 'Comprar um livro de autoajuda e seguir', fx: () => { B.money(-P(60)); S('hap', -1); return 'Você leu "O Monge que Vendeu a Planilha" e decidiu que está tudo bem. Por enquanto.'; } }
  ]
});

B.ev({
  id: 'md_carreira_2', min: 43, max: 60, p: 0.45,
  cond: () => desde('md_carreira', 1),
  setup: () => ({ k: B.flag('md_carreira_k') === 'virou' ? 'virou' : 'noite' }),
  icon: '🧭', title: 'Virada de vida: o balanço',
  text: (G, c) => c.k === 'virou'
    ? 'Faz um tempo que você largou a vida antiga. O salário encolheu, mas aquele aperto no peito de domingo à noite sumiu.'
    : 'O curso noturno acabou. Você tem um certificado novinho na mão e uma pergunta na cabeça: e agora?',
  choices: [
    { t: 'Ter certeza de que valeu a pena', cond: (G, c) => c.k === 'virou', fx: () => { S('hap', 10); S('hea', 4); B.memory(`Mudou de carreira aos ${B.age() - 1}`, '🔀'); return ok('Você acorda sem raiva do despertador. Os ex-colegas perguntam "como você teve coragem?". Você responde com um emoji de sol.'); } },
    { t: 'Sentir saudade do salário antigo', cond: (G, c) => c.k === 'virou', fx: () => { S('hap', -2); return 'Você passou na frente do antigo trabalho e sentiu saudade... do vale-refeição. Só dele.'; } },
    { t: 'Pular de vez pra nova área', cond: (G, c) => c.k === 'noite', fx: () => {
      const x = virada(B.pick(PLANO_B));
      if (!x) { S('hap', -3); return 'Você mandou 30 currículos. Recebeu duas respostas automáticas e um convite pra vender seguro. Fica pra próxima.'; }
      S('hap', 8); return ok(x.r && x.r.t ? x.r.t : 'Você mudou de área!');
    } },
    { t: 'Usar como renda extra no fim de semana', cond: (G, c) => c.k === 'noite', fx: () => { const v = P(B.rand(4000, 10000)); B.money(v); S('hap', 6); return ok(`Você virou profissional de fim de semana. A renda extra de ${R$(v)} pagou as férias.`); } },
    { t: 'Pendurar o certificado no corredor', cond: (G, c) => c.k === 'noite', fx: () => { S('hap', -1); return 'O certificado ficou lindo na moldura. Ele te olha toda manhã, cheio de expectativa.'; } }
  ]
});

// ======================================================================
// MESTRADO TARDIO (mini-saga)
// ======================================================================

const ganhaMestrado = () => { const e = B.G.edu; e.level = Math.max(e.level || 0, 5); (e.degrees = e.degrees || []).push('Mestrado profissional'); B.memory(`Concluiu o mestrado aos ${B.age()}`, '🎓'); };

B.ev({
  id: 'md_mestrado_1', min: 38, max: 56, p: 0.03,
  cond: () => B.eduLevel() === 4 && !B.inSchool(),
  icon: '🎒', dx: 'Voltar a estudar', title: 'De volta à sala de aula',
  text: () => `Você viu um edital de mestrado profissional com aulas aos sábados. Os colegas teriam 24 anos e te chamariam de "${B.g('senhor', 'senhora')}". Bora?`,
  choices: [
    { t: () => `Fazer o mestrado (${R$(P(18000))})`, cond: () => B.cash() >= P(18000), fx: () => { B.money(-P(18000)); marca('md_mestrado'); S('int', 3); return 'Você comprou caderno, mochila e até uma lancheira, que esconde dentro da mochila. No primeiro dia, foi a única pessoa que fez a leitura.'; } },
    { t: () => `Pós EAD de fim de semana (${R$(P(4000))})`, cond: () => B.cash() >= P(4000), fx: () => { B.money(-P(4000)); S('int', 3); S('hap', 2); return 'Você assistiu às aulas em velocidade 2x enquanto lavava louça. Certificado na mão, louça limpa.'; } },
    { t: 'Deixar pra próxima vida', fx: () => 'Você fechou o edital e abriu um vídeo de receita de pão. Também é aprendizado.' }
  ]
});

B.ev({
  id: 'md_mestrado_2', min: 40, max: 62, p: 0.5,
  cond: () => desde('md_mestrado', 2) && B.eduLevel() === 4,
  setup: () => ({ tema: B.pick(['"O cafezinho e a produtividade na repartição pública"', '"Fila de banco: um estudo antropológico"', '"O pão de queijo como patrimônio imaterial"', '"Grupos de zap familiares e a teoria do caos"']) }),
  icon: '🧑‍🏫', dx: 'A defesa do mestrado', title: 'A defesa',
  text: (G, c) => `Chegou o dia da defesa. Sua dissertação: ${c.tema}. A banca tem três doutores de óculos na ponta do nariz e cara de poucos amigos.`,
  choices: [
    { t: 'Apresentar com 80 slides', fx: () => {
      ganhaMestrado(); S('int', 4);
      if (esperto(0.5)) { S('hap', 10); return ok(`Aprovad${B.o()} com louvor! Um membro da banca pediu pra citar seu trabalho. Você chorou no corredor.`); }
      S('hap', 3); return `Aprovad${B.o()} com ressalvas: a banca pediu 47 correções. Você entregou no prazo, de olheira. ${B.g('Mestre é mestre', 'Mestra é mestra')}.`;
    } },
    { t: 'Improvisar no carisma', fx: () => {
      if (L(0.4 + (B.trait('carismatico') ? 0.25 : 0) - (B.trait('timido') ? 0.15 : 0))) { ganhaMestrado(); S('hap', 12); return ok(`Você citou novela, contou piada e conquistou a banca. Aprovad${B.o()}! O orientador ainda não sabe como.`); }
      S('hap', -6); return ruim('A banca não riu da piada. Reprovação. Você jurou tentar de novo... numa próxima encarnação acadêmica.');
    } },
    { t: 'Levar pão de queijo pra banca', fx: () => { ganhaMestrado(); S('hap', 8); return ok(`A banca comeu, sorriu e aprovou. Coincidência? A ciência diz que sim. Você diz que não. ${B.g('Mestre', 'Mestra')} ${B.first(B.me())}!`); } }
  ]
});

// ======================================================================
// VIAGEM DE BODAS, NINHO VAZIO E FILHOS ADULTOS
// ======================================================================

B.ev({
  id: 'md_bodas_viagem', min: 45, max: 60, p: 0.04,
  setup: () => { const s = B.spouse(); return s && (s.bond ?? 50) > 35 ? { s } : null; },
  icon: '🧳', title: 'Viagem de bodas',
  text: (G, c) => `Você e ${B.first(c.s)} decidiram comemorar as bodas com uma viagem. Só falta escolher o destino, o que já rendeu três discussões.`,
  choices: [
    { t: () => `Cruzeiro de 5 dias (${R$(P(12000))})`, cond: () => B.cash() >= P(12000), fx: (G, c) => { B.money(-P(12000)); B.bond(c.s, 8); S('hap', 8); return B.chance(0.3) ? 'Vocês comeram 11 vezes por dia, viram o show do mágico duas vezes e alguém enjoou a viagem inteira. Romântico do jeito de vocês.' : ok('Buffet infinito, pôr do sol no convés e uma noite de karaokê que vai entrar pra história do casal.'); } },
    { t: () => `Pousada na serra com fondue (${R$(P(4000))})`, cond: () => B.cash() >= P(4000), fx: (G, c) => { B.money(-P(4000)); B.bond(c.s, 7); S('hap', 6); return ok('Lareira, fondue e 8 graus lá fora. Vocês dormiram às 21h, abraçados no cobertor. Perfeito.'); } },
    { t: 'Paris no cartão (a fatura que lute)', sub: 'Pode deixar você no vermelho', cond: () => B.cash() >= P(5000), fx: (G, c) => { B.money(-P(25000)); B.bond(c.s, 10); S('hap', 12); B.memory('Viagem de bodas para Paris', '🗼'); return ok(`Paris! 400 fotos da torre e um croissant de ${R$(P(40))}. O cartão vai lembrar dessa viagem até as próximas bodas.`); } },
    { t: 'Fim de semana em casa, celular desligado', fx: (G, c) => { B.bond(c.s, 5); S('hap', 4); return 'Celular desligado, comida pedida e maratona de filmes antigos. Barato, simples e surpreendentemente romântico.'; } },
    { t: () => `Acampar na praia (${R$(P(600))})`, cond: () => B.cash() < P(4000) && B.cash() >= P(600), fx: (G, c) => { B.money(-P(600)); B.bond(c.s, 6); S('hap', 5); return B.chance(0.4) ? 'A barraca alagou na primeira noite e vocês dormiram no carro. Às três da manhã, alguém encostou na buzina com o joelho e o acampamento inteiro acordou.' : ok('Fogueira, céu estrelado e miojo na panelinha. Simples e perfeito.'); } }
  ]
});

B.ev({
  id: 'md_ninho', min: 42, max: 62, p: 0.06,
  cond: () => { const ks = B.kids(); return ks.length > 0 && ks.every(k => k.age >= 18 && k.rlMoved) && ks.some(k => k.age <= 25); },
  setup: () => { const ks = B.kids().slice().sort((a, b) => a.age - b.age); return { k: ks[0], n: ks.length, pt: B.partner() || null }; },
  icon: '🪺', title: 'Ninho vazio',
  text: (G, c) => `${B.first(c.k)} ${c.n > 1 ? `foi ${B.gp(c.k, 'o último', 'a última')} a sair de casa` : 'saiu de casa'}. A casa ficou silenciosa. Silenciosa demais. Até a geladeira parece triste.`,
  choices: [
    { t: 'Transformar o quarto em ateliê', fx: () => { S('hap', 5); return 'O quarto virou ateliê. Em um mês, o cavalete já servia de cabide. Mas é o SEU cabide artístico.'; } },
    { t: () => `Chorar abraçad${B.o()} no ursinho velho`, fx: (G, c) => { S('hap', -2); B.bond(c.k, 6); return `Você chorou abraçad${B.o()} no ursinho de ${B.first(c.k)} e mandou foto. ${Ele(c.k)} respondeu "para com isso" e um coração.`; } },
    { t: () => `Viajar sem levar ninguém (${R$(P(5000))})`, cond: () => B.cash() >= P(5000), fx: () => { B.money(-P(5000)); S('hap', 10); return ok('Primeira viagem sem ninguém pedindo pra parar no posto. Você dormiu no avião e acordou em paz.'); } },
    { t: 'Redescobrir a vida a dois', cond: (G, c) => !!c.pt, fx: (G, c) => { B.bond(c.pt, 8); S('hap', 6); return ok(`Você e ${B.first(c.pt)} jantaram fora numa terça-feira à noite, só porque podiam. Loucura total.`); } }
  ]
});

B.ev({
  id: 'md_filho_visita', min: 45, max: 62, p: 0.04, once: false,
  cond: () => livre('md_filho_visita_y', 3),
  setup: () => { const k = filhoEntre(19, 40); if (!k) return null; marca('md_filho_visita_y'); return { k }; },
  icon: '🍲',
  fx: (G, c) => { B.bond(c.k, 2); return B.pick([
    `${B.first(c.k)} veio almoçar no domingo, dormiu no sofá e foi embora com três potes de comida e a sua toalha boa.`,
    `${B.first(c.k)} só liga quando a máquina de lavar ${dele(c.k)} quebra ou quando esquece a senha do Bobflix.`,
    `${B.first(c.k)} trouxe a roupa suja "só pra usar a sua máquina". Coincidentemente, na hora do almoço.`
  ]); }
});

B.ev({
  id: 'md_fiador_1', min: 40, max: 62, p: 0.04,
  setup: () => { const k = filhoEntre(20, 35); return k ? { k } : null; },
  icon: '🖊️', title: 'Fiador, por favor',
  text: (G, c) => `${B.first(c.k)} achou o apartamento perfeito, mas a imobiliária exige fiador. ${Ele(c.k)} te olhou com a mesma cara de quando tinha 6 anos e queria sorvete.`,
  choices: [
    { t: () => `Ser fiad${B.g('or', 'ora')}`, fx: (G, c) => { c.k.rlMoved = true; marca('md_fiador'); B.setFlag('md_fiador_k', c.k.id); B.bond(c.k, 8); return `Você assinou 14 páginas e reconheceu firma. ${B.first(c.k)} te abraçou e prometeu "nunca atrasar". Anotado.`; } },
    { t: () => `Pagar o seguro-fiança (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: (G, c) => { c.k.rlMoved = true; B.money(-P(3000)); B.bond(c.k, 5); return ok(`Você pagou o seguro-fiança e dormiu tranquil${B.o()}. Às vezes o melhor investimento é a paz.`); } },
    { t: 'Oferecer o quarto antigo de volta', fx: (G, c) => { c.k.rlMoved = true; B.bond(c.k, -4); return `Você ofereceu o quarto antigo, com pôster e tudo. ${B.first(c.k)} saiu correndo e achou outro fiador em dois dias.`; } }
  ]
});

B.ev({
  id: 'md_fiador_ok', min: 41, max: 64, p: 0.3,
  cond: () => desde('md_fiador', 1) && !B.flag('md_fiador_fim'),
  setup: () => { const k = B.npc(B.flag('md_fiador_k')); if (B.flag('md_fiador_fim') || !k || !k.alive) return null; B.setFlag('md_fiador_fim', true); return { k }; },
  icon: '🏠',
  fx: (G, c) => { B.bond(c.k, 5); S('hap', 3); return { t: `${B.first(c.k)} pagou todos os aluguéis em dia. A imobiliária até te ligou pra oferecer um cartão de crédito, como prêmio por ser fiador${B.g('', 'a')} de gente responsável.`, c: 'good' }; }
});

B.ev({
  id: 'md_fiador_2', min: 41, max: 64, p: 0.3,
  cond: () => desde('md_fiador', 1) && !B.flag('md_fiador_fim'),
  setup: () => { const k = B.npc(B.flag('md_fiador_k')); if (B.flag('md_fiador_fim') || !k || !k.alive) return null; B.setFlag('md_fiador_fim', true); return { k, v: P(B.rand(6, 15) * 1000) }; },
  icon: '📞', dx: 'O calote do fiador', title: 'A imobiliária ligou',
  text: (G, c) => `A imobiliária ligou: ${B.first(c.k)} atrasou três aluguéis e "não atende o telefone". Como fiador${B.g('', 'a')}, a conta de ${R$(c.v)} agora é sua.`,
  choices: [
    { t: 'Pagar e não tocar no assunto', fx: (G, c) => { B.money(-c.v); B.bond(c.k, 4); S('karma', 2); return `Você pagou calad${B.o()}. No Natal, ${B.first(c.k)} te deu um cartão com "obrigad${o(c.k)} por tudo" escrito à mão. Você chorou e guardou.`; } },
    { t: 'Pagar e cobrar em prestações', fx: (G, c) => { B.money(-c.v); if (B.chance(0.6)) { B.money(Math.round(c.v * 0.8)); B.bond(c.k, -2); return ok(`${B.first(c.k)} te pagou em 20 vezes no Pix, com emoji de dinheiro voando em cada uma. Quase tudo voltou.`); } B.bond(c.k, -6); return ruim(`As prestações pararam na terceira. Agora todo almoço de família tem um silêncio de ${R$(c.v)}.`); } },
    { t: 'Ligar e dar um sermão histórico', fx: (G, c) => { B.bond(c.k, -10); if (B.chance(0.7)) { B.money(-Math.round(c.v * 0.3)); return `Depois do sermão, ${B.first(c.k)} arrumou um bico e pagou quase tudo. Funcionou, mas o clima ficou gelado.`; } B.money(-c.v); return ruim(`${B.first(c.k)} chorou, você chorou, e no fim você pagou tudo do mesmo jeito. Coração de ${pai()} não tem jeito.`); } }
  ]
});

B.ev({
  id: 'md_filho_emprestimo', min: 42, max: 62, p: 0.04, once: false,
  cond: () => livre('md_filho_emp_y', 3),
  setup: () => { const k = one(B.kids().filter(x => x.age >= 19 && x.age <= 32 && !(K2() && K2().owes(x)))); if (!k || B.cash() < P(2000)) return null; marca('md_filho_emp_y'); return { k, v: P(B.rand(200, 600)) }; },
  icon: '🤲',
  fx: (G, c) => { B.money(-c.v); return `${B.first(c.k)} pediu ${R$(c.v)} "emprestado até sexta". Não especificou de qual ano.`; }
});

// ======================================================================
// CACHORRO VELHO
// ======================================================================

const caoVelho = (folga = 4) => one(B.npcs('pet').filter(p => p.species === 'Cachorro' && p.age >= (p.maxAge || 14) - folga));

B.ev({
  id: 'md_cao_velho', min: 35, max: 62, p: 0.06, once: false,
  cond: () => livre('md_cao_velho_y', 5),
  setup: () => { const d = caoVelho(4); if (!d) return null; marca('md_cao_velho_y'); return { d }; },
  icon: '🐕', title: 'Cachorro velhinho',
  text: (G, c) => `${B.first(c.d)}, ${B.gp(c.d, 'seu cachorro', 'sua cachorra')}, está ficando velhinh${o(c.d)}: dorme 20 horas por dia, não sobe mais no sofá e late pro nada. Mas abana o rabo quando você chega. Sempre.`,
  choices: [
    { t: () => `Veterinário geriátrico (${R$(P(1500))})`, cond: () => B.cash() >= P(1500), fx: (G, c) => { B.money(-P(1500)); c.d.maxAge = (c.d.maxAge || 14) + 2; B.bond(c.d, 6); return ok(`Vitaminas, ração especial e muito carinho. ${B.first(c.d)} ganhou um gás novo e voltou a roubar meia.`); } },
    { t: 'Fazer uma rampinha pro sofá', fx: (G, c) => { B.skill('marcenaria', 2); B.bond(c.d, 8); S('hap', 4); return ok(`Você construiu uma rampinha. ${B.first(c.d)} subiu na primeira tentativa e te olhou como se você fosse um gênio.`); } },
    { t: 'Passeios curtinhos e sem pressa', fx: (G, c) => { c.d.maxAge = (c.d.maxAge || 14) + 1; B.bond(c.d, 5); S('hap', 3); S('hea', 2); return 'Os passeios agora são de um quarteirão, com 14 paradas pra cheirar o mesmo poste. Você aprendeu a ir devagar também.'; } }
  ]
});

B.ev({
  id: 'md_cao_auto', min: 35, max: 62, p: 0.04, once: false,
  cond: () => livre('md_cao_auto_y', 4),
  setup: () => { const d = caoVelho(5); if (!d) return null; marca('md_cao_auto_y'); return { d }; },
  icon: '🦴',
  fx: (G, c) => B.pick([
    `${B.first(c.d)} latiu pro próprio reflexo, ganhou a discussão e foi dormir. Rotina de idoso.`,
    `${B.first(c.d)} agora tem uma cama ortopédica mais cara que o seu colchão.`,
    `${B.first(c.d)} ficou meio surd${o(c.d)}, mas escuta perfeitamente o pacote de biscoito sendo aberto a três cômodos de distância.`
  ])
});

// ======================================================================
// GRUPO DA FAMÍLIA, NATAL E NOSTALGIA
// ======================================================================

B.ev({
  id: 'md_grupo_familia', min: 35, max: 60, p: 0.05, once: false,
  cond: () => livre('md_grupo_familia_y', 3),
  setup: () => { marca('md_grupo_familia_y'); const t = one(B.npcs('tio')); return { t, n: t ? `${B.gp(t, 'Tio', 'Tia')} ${B.first(t)}` : 'Tio Rui', tema: B.pick(['política', 'uva-passa no arroz', 'um áudio sobre a vacina do papagaio', 'quem vai levar o arroz no Natal']) }; },
  icon: '💬', title: 'Treta no grupo da família',
  text: (G, c) => `O grupo "Família Unida ❤️" está em chamas por causa de ${c.tema}. ${c.n} mandou 14 áudios seguidos e uma figurinha de dedo em riste.`,
  choices: [
    { t: 'Mandar um textão com argumentos', fx: (G, c) => { if (B.chance(0.3)) { S('hap', 5); return ok('Seu textão foi tão bom que todo mundo ficou quieto. Paz no grupo pela primeira vez em nove anos. Durou quatro horas.'); } S('hap', -4); if (c.t) B.bond(c.t, -6); return ruim('Seu textão gerou outro textão, que gerou um áudio de 9 minutos. Alguém mandou "família é tudo" e saiu do grupo.'); } },
    { t: 'Mandar figurinha de bom dia pra mudar de assunto', fx: () => { S('hap', 2); return 'Você mandou um gatinho tomando café. Funcionou: agora estão brigando por causa do gatinho.'; } },
    { t: 'Silenciar por um ano', fx: () => { S('hap', 4); familia().forEach(p => B.bond(p, -1)); return 'Você perdeu três aniversários, um chá de bebê e 4 mil bons-dias. Saúde mental: excelente.'; } },
    { t: 'Criar um grupo paralelo sem a pessoa', fx: (G, c) => { if (B.chance(0.6)) { S('hap', 6); return ok('O grupo paralelo é um sucesso: só meme e foto de comida. Ninguém sabe se a pessoa sabe. Talvez ela tenha o dela.'); } S('hap', -5); if (c.t) B.bond(c.t, -10); return ruim(`Você mandou mensagem no grupo errado e ${c.n} viu o nome do grupo paralelo. O Natal vai ser interessante.`); } }
  ]
});

B.ev({
  id: 'md_grupo_auto', min: 35, max: 60, p: 0.04, once: false,
  cond: () => livre('md_grupo_auto_y', 3),
  icon: '📱',
  fx: () => { marca('md_grupo_auto_y'); return B.pick([
    'O grupo da família teve 1.400 mensagens este ano. Umas 1.390 eram "bom dia" com flores e cachorrinhos.',
    `Alguém mandou no grupo da família uma foto sua de franja e aparelho. Você saiu do grupo e foi readicionad${B.o()} em dois minutos.`,
    'Sua tia mandou uma corrente: "repasse para 10 pessoas ou terá 7 anos de azar". Você não repassou. Tropeçou no dia seguinte. Coincidência.'
  ]); }
});

B.ev({
  id: 'md_natal', min: 35, max: 60, p: 0.04, once: false,
  cond: () => livre('md_natal_y', 4),
  setup: () => { marca('md_natal_y'); return {}; },
  icon: '🎄', title: 'Quem faz o Natal?',
  text: 'Chegou dezembro e a pergunta que divide famílias: na casa de quem vai ser o Natal? Todo mundo olhou pra você. Ninguém piscou.',
  choices: [
    { t: () => `Fazer na sua casa (${R$(P(1500))})`, cond: () => B.cash() >= P(1500), fx: () => { B.money(-P(1500)); S('hap', 4); familia().forEach(p => B.bond(p, 4)); return ok('Natal pra 23 pessoas. O amigo secreto deu briga, alguém dormiu no sofá às 22h e sobrou peru pra três semanas. Sucesso absoluto.'); } },
    { t: 'Propor que cada um leve um prato', fx: () => { S('hap', 3); return 'O "cada um leva um prato" resultou em quatro maioneses, três farofas e nenhum prato principal. Foi ótimo mesmo assim.'; } },
    { t: () => `Viajar "por coincidência" (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: () => { B.money(-P(3000)); S('hap', 6); familia().forEach(p => B.bond(p, -4)); return 'Você viajou "por coincidência" no Natal e mandou foto de praia no grupo. Silêncio ensurdecedor.'; } }
  ]
});

B.ev({
  id: 'md_pave', min: 35, max: 60, p: 0.03, once: false,
  cond: () => livre('md_pave_y', 6),
  icon: '🍮',
  fx: () => { marca('md_pave_y'); return B.chance(0.5)
    ? 'No almoço de família, o tio fez a piada do "é pavê ou pra comer?" pela 31ª vez. Você riu. É tradição.'
    : `Você fez a piada do pavê pela primeira vez na vida. Sentiu um arrepio: virou ${B.g('o tio', 'a tia')}.`; }
});

B.ev({
  id: 'md_pagode', min: 36, max: 58, p: 0.04,
  setup: () => ({ b: B.pick(['Bobinhos do Samba', 'Saudade Bob', 'Pé de Bobó', 'Swing do Bobozão', 'Forrozão Bobolândia']), v: P(250) }),
  icon: '🥁', dx: 'O show do reencontro', title: 'Turnê de reencontro',
  text: (G, c) => `A banda ${c.b}, que embalava os seus 18 anos, anunciou turnê de reencontro. Ingresso: ${R$(c.v)}, com "camiseta comemorativa".`,
  choices: [
    { t: 'Ir com a camiseta da época', fx: (G, c) => { B.money(-c.v); S('hap', 12); S('hea', -2); return ok('Você cantou todas de olho fechado, braço pra cima e lágrima no olho. O vocalista está grisalho. Você também. Ninguém liga.'); } },
    { t: 'Assistir à live no sofá', fx: () => { S('hap', 5); return 'Você assistiu à live de pijama, cantando alto. O vizinho bateu na parede. No ritmo.'; } },
    { t: 'Ir e tentar subir no palco', fx: (G, c) => { B.money(-c.v); if (L(0.2)) { B.fame(1); B.followers(B.rand(500, 5000)); S('hap', 14); return ok('O vocalista te chamou pro palco! Você cantou o refrão errado, mas com muita emoção. O vídeo rodou o Bobogram.'); } S('hap', 4); return B.astro(G) ? 'O segurança te reconheceu, pediu uma foto e te devolveu gentilmente pra plateia. Regra é regra.' : 'O segurança te devolveu gentilmente pra plateia. Duas vezes. Na terceira, já te chamava pelo nome.'; } }
  ]
});

B.ev({
  id: 'md_forro', min: 38, max: 60, p: 0.03,
  icon: '🪗',
  fx: () => { S('hap', 4); S('hea', -1); return B.pick([
    'Você foi a um forró e o joelho aguentou duas músicas. Foram as duas melhores músicas do ano.',
    'Você achou sua playlist "Hinos da Formatura" e ouviu chorando no trânsito. O motorista do lado entendeu e buzinou em solidariedade.',
    'Você cantou um pagode romântico no karaokê com tanta emoção que o garçom pediu bis.'
  ]); }
});

B.ev({
  id: 'md_meu_tempo', min: 40, max: 60, p: 0.04,
  setup: () => { const k = filhoEntre(10, 25); return { k, w: k ? B.first(k) : B.pick([B.temFirma() ? 'o estagiário' : 'o menino do elevador', 'o sobrinho', 'a moça do caixa']) }; },
  icon: '📼', title: 'No meu tempo...',
  text: (G, c) => `Você se pegou dizendo "no meu tempo era melhor" para ${c.w}. A frase saiu sozinha, com a voz de quem mandava você levar um casaco.`,
  choices: [
    { t: 'Contar como se escolhia filme', fx: (G, c) => { S('hap', 4); if (c.k) B.bond(c.k, 2); return `Você explicou que antigamente a família passava quarenta minutos escolhendo um filme e dormia nos primeiros dez. ${B.cap(c.w)} achou que era lenda urbana.`; } },
    { t: 'Aceitar que chegou a sua vez', fx: () => { S('hap', 2); S('int', 1); return 'Você aceitou. Comprou até um chinelo só de ficar em casa e uma garrafa térmica de estimação.'; } },
    { t: 'Admitir que hoje é melhor', fx: () => { S('int', 2); S('hap', 1); return 'Você pensou bem: antigamente não tinha delivery, ar-condicionado nem Bobflix. No seu tempo era pior. Você é que era mais jovem.'; } }
  ]
});

B.ev({
  id: 'md_meu_tempo_auto', min: 38, max: 60, p: 0.04, once: false,
  cond: () => livre('md_meu_tempo_y', 4),
  icon: '💾',
  fx: () => { marca('md_meu_tempo_y'); return B.pick([
    'Você explicou pro sobrinho o que era disquete. Ele achou que era o ícone de salvar impresso em 3D.',
    'Você reclamou do preço do pão e lembrou, em voz alta, de quando custava centavos. Ninguém pediu.',
    `Você chamou um aplicativo de "programinha" e o streaming de "a TV do computador". Foi corrigid${B.o()} duas vezes.`,
    'Você soprou o conector do carregador "por hábito". Funcionou. Os engenheiros choram.'
  ]); }
});

// ======================================================================
// TECNOLOGIA QUE VOCÊ NÃO ENTENDE
// ======================================================================

B.ev({
  id: 'md_tech', min: 38, max: 60, p: 0.05,
  setup: () => ({ x: B.pick(['o assistente de IA da moda', 'a nova carteira digital do BoboBank', 'o novo par de óculos de realidade aumentada', 'o novo login por reconhecimento facial']), k: filhoEntre(10, 30) }),
  icon: '🤖', title: 'Tecnologia nova',
  text: (G, c) => `Chegou ${c.x} e todo mundo diz que é "superintuitivo". Você está há 40 minutos tentando descobrir onde liga.`,
  choices: [
    { t: (G, c) => `Pedir ajuda pra ${c.k ? B.first(c.k) : 'alguém'}`, cond: (G, c) => !!c.k, fx: (G, c) => { B.bond(c.k, 2); S('hap', 2); return `${B.first(c.k)} resolveu em quatro segundos, suspirou fundo e disse "é só clicar aqui". Você esqueceu onde é "aqui" na mesma hora.`; } },
    { t: 'Fingir que entende', fx: () => { if (B.chance(0.5)) { S('int', 1); return 'Você balançou a cabeça e disse "interessante, muito disruptivo". Ninguém percebeu. Talvez ninguém entenda.'; } S('hap', -3); return ruim('Pediram pra você compartilhar a tela. Você compartilhou o grupo da família.'); } },
    { t: 'Ler o manual inteiro', fx: () => { S('int', 3); S('hap', -1); return 'Você leu as 80 páginas do manual. Agora é a única pessoa do mundo que sabe o que faz o botão do meio.'; } },
    { t: 'Voltar pro jeito antigo', fx: () => { S('hap', 2); return 'Você anotou tudo na agenda de papel e guardou na pasta. Funciona há 20 anos e nunca pediu atualização.'; } }
  ]
});

B.ev({
  id: 'md_tech_auto', min: 38, max: 60, p: 0.04, once: false,
  cond: () => livre('md_tech_auto_y', 3),
  icon: '📵',
  fx: () => { marca('md_tech_auto_y'); return B.pick([
    'Você tentou pagar com QR code e acabou seguindo um restaurante no Bobogram. Pagou em dinheiro.',
    'Você esqueceu a senha, redefiniu, e a nova "não pode ser igual às anteriores". Você não lembra de nenhuma das anteriores.',
    'Você atendeu uma chamada de vídeo com a câmera apontada pro teto. Conversou 20 minutos assim.',
    ...(B.partner() ? [`Você mandou um áudio pro grupo ${B.emPredio() ? 'do condomínio' : 'da família'} que era pra ser pro seu par. ${B.emPredio() ? 'O prédio inteiro' : 'A família inteira'} agora sabe o que tem pro jantar.`] : [])
  ]); }
});

B.ev({
  id: 'md_bobolexa', min: 38, max: 60, p: 0.03,
  icon: '🔊', title: 'A assistente da sala',
  text: 'Você comprou uma assistente de voz, a Bobolexa. Pediu uma música romântica e ela respondeu: "Encomendando 40 kg de ração para gato".',
  choices: [
    { t: 'Cancelar a ração', fx: () => { S('hap', 1); return 'Você cancelou a ração. Ela pediu desculpas e tocou o hino do time rival. Foi de propósito, com certeza.'; } },
    { t: 'Adotar um gato, já que a ração vem', fx: () => { const g = B.addPet({ species: 'Gato' }); S('hap', 8); return ok(`Você adotou ${B.first(g)}. ${B.gp(g, 'Ele', 'Ela')} ignora você e a Bobolexa igualmente. Encaixou perfeitamente.`); } },
    { t: 'Gritar com a Bobolexa', fx: () => { S('hap', -1); return 'Você gritou "PARA!" e ela começou a contar piadas. Ruins. Você riu de uma e perdeu a dignidade.'; } }
  ]
});

// ======================================================================
// MARCOS, DINHEIRO E ROTINA DA MEIA-IDADE
// ======================================================================

B.ev({
  id: 'md_niver_40', min: 40, max: 40, p: 0.25, cond: semLuto,
  setup: () => ({ pt: B.partner() || null }),
  icon: '🎂', title: 'Festa surpresa de 40',
  text: (G, c) => `Você chegou em casa e ${c.pt ? `${B.first(c.pt)} e mais 20 pessoas` : 'seus amigos e uns 20 parentes'} gritaram "SURPRESA!". Quarenta velinhas, balões dourados e uma faixa dizendo "BEM-VIND${B.o().toUpperCase()} AOS ENTA". Você fingiu surpresa. Mal.`,
  choices: [
    { t: 'Discurso emocionado', fx: () => { S('hap', 8); B.friends().forEach(f => B.bond(f, 3)); return ok('Você agradeceu, chorou, falou da vida e esqueceu o nome de um primo no meio. Foi lindo.'); } },
    { t: 'Soprar as 40 velinhas de uma vez', fx: () => { if (L(0.5 + (B.trait('atleta') ? 0.2 : 0))) { S('hap', 8); return ok('Apagou todas de uma vez! Ainda tem fôlego. Os 40 começaram bem.'); } S('hap', 4); return 'Precisou de três sopros e um ventilador. As velinhas eram daquelas que reacendem sozinhas. Piada da noite.'; } },
    { t: 'Pedir pra nunca mais fazerem isso', fx: () => { S('hap', 2); return 'Você pediu, com educação, pra nunca mais fazerem festa surpresa. Já estão planejando a dos 50.'; } }
  ]
});

B.ev({
  id: 'md_niver_50', min: 50, max: 50, p: 0.25, cond: semLuto,
  icon: '🎉', title: 'Meio século!',
  text: () => `Você fez 50 anos! O bolo tinha formato de "5" e de "0", e alguém escreveu "cinquent${B.g('ão', 'ona')} ${B.g('enxuto', 'enxuta')}" com chantilly.`,
  choices: [
    { t: () => `Festão com pagode ao vivo (${R$(P(5000))})`, cond: () => B.cash() >= P(5000), fx: () => { B.money(-P(5000)); S('hap', 12); B.memory('Festão de 50 anos', '🎉'); return ok('Pagode ao vivo, churrasco e você dançando até as 2h. O joelho reclamou uma semana. Valeu.'); } },
    { t: 'Jantar só com os mais chegados', fx: () => { S('hap', 8); return ok('Jantar tranquilo com quem importa. Alguém fez um vídeo com fotos da sua vida inteira. Até o garçom chorou.'); } },
    { t: 'Colocar "49" no bolo de novo', fx: () => { S('hap', 3); return 'Você colocou "49" no bolo pela segunda vez. Ninguém comentou, por respeito.'; } }
  ]
});

B.ev({
  id: 'md_gerente', min: 36, max: 56, p: 0.03,
  icon: '🏦', title: 'O gerente do BoboBank',
  text: 'O gerente do BoboBank te chamou pra "uma conversa sobre o seu futuro". Era pra vender previdência, título de capitalização e seguro de celular.',
  choices: [
    { t: () => `Fazer a previdência (${R$(P(5000))})`, cond: () => B.cash() >= P(5000), fx: () => { const v = P(5000); B.money(-v); const inv = B.G.invest || (B.G.invest = { stocks: {}, crypto: {} }); inv.tes = (inv.tes || 0) + v; return ok('Você assinou a previdência. Daqui a 20 anos o seu eu do futuro vai agradecer. Ou reclamar da taxa.'); } },
    { t: () => `Só o título de capitalização (${R$(P(500))})`, cond: () => B.cash() >= P(500), fx: () => { B.money(-P(500)); if (L(0.05)) { const v = P(20000); B.money(v); S('hap', 10); return ok(`Você foi sortead${B.o()} no título de capitalização: ${R$(v)}! O gerente ficou mais surpreso que você.`); } return 'O título rendeu exatamente um chaveiro e a promessa de um sorteio "a qualquer momento".'; } },
    { t: 'Fugir pela porta lateral', fx: () => { S('hap', 2); return 'Você disse que ia "pensar com carinho" e saiu pela porta lateral. O gerente ainda te manda mensagem toda semana.'; } }
  ]
});

B.ev({
  id: 'md_sitio', min: 40, max: 60, p: 0.03,
  setup: () => ({ f: one(B.friends()), v: P(80000) }),
  icon: '🏕️', title: 'O sítio dos amigos',
  text: (G, c) => `Num churrasco, ${c.f ? quem(c.f) : 'um amigo'} teve a ideia: "Vamos comprar um sítio juntos? Cada um põe ${R$(c.v)}, é só alegria!" Todo mundo topou depois da quarta cerveja.`,
  choices: [
    { t: 'Entrar na sociedade', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => {
      B.money(-c.v); B.addItem({ kind: 'item', name: 'Cota do sítio dos amigos', icon: '🏕️', value: Math.round(c.v * 0.9) });
      if (B.chance(0.5)) { S('hap', 10); if (c.f) B.bond(c.f, 6); return ok('O sítio tem piscina, rede e churrasqueira. Todo feriado é festa. Ninguém brigou pela conta de luz. Ainda.'); }
      S('hap', -4); if (c.f) B.bond(c.f, -8); return ruim('Em seis meses a sociedade virou guerra: quem limpa a piscina, quem paga o caseiro, quem comeu a última linguiça.');
    } },
    { t: 'Dizer que vai pensar (e esquecer)', fx: () => 'No dia seguinte ninguém lembrava da ideia. O sítio virou lenda de churrasco.' },
    { t: () => `Ser só ${B.g('convidado', 'convidada')} VIP`, fx: () => { S('hap', 3); return 'Você não entrou na sociedade, mas é sempre convidad' + B.o() + '. Melhor negócio: diversão sem boleto de caseiro.'; } }
  ]
});

B.ev({
  id: 'md_carro_familia', min: 38, max: 58, p: 0.03,
  cond: () => !!carro() && B.kids().length > 0,
  setup: () => { const car = carro(); return car ? { car } : null; },
  icon: '🚙', title: 'O carro da família',
  text: 'O carro da família está com 230 mil km, uma porta que só abre por dentro e um barulho que você chama carinhosamente de "o ronco dele". Hora de trocar?',
  choices: [
    { t: () => `Trocar por um SUV seminovo (${R$(P(45000))} + o velho)`, cond: () => B.cash() >= P(45000), fx: (G, c) => {
      B.money(-P(45000)); const old = c.car; B.G.assets = B.G.assets.filter(a => a !== old);
      const v = P(60000); B.addItem({ kind: 'carro', name: 'SUV seminovo', icon: '🚙', value: v, price: v, cond: 85, p: 60000 }); S('hap', 6);
      return ok(B.kids().filter(k => k.age >= 4 && k.age <= 17).length >= 2 ? 'Os filhos ainda brigam pela janela, mas agora com ar-condicionado. Progresso.' : 'Ainda tem briga pra escolher a música, mas agora com ar-condicionado. Progresso.');
    } },
    { t: 'Manter o velho guerreiro', fx: (G, c) => { S('hap', 2); c.car.cond = B.clamp((c.car.cond ?? 60) + 5); return 'Você decidiu que ele só sai da família quando parar de vez. No dia seguinte, ligou de primeira. Gratidão.'; } },
    { t: 'Pendurar um terço no retrovisor', fx: (G, c) => { if (B.chance(0.3)) { const v = P(2500); B.money(-v); return ruim(`O terço não deu conta: a embreagem morreu na serra. Guincho e oficina: ${R$(v)}.`); } S('hap', 1); return 'O terço está funcionando. O carro anda movido a fé e gasolina aditivada.'; } }
  ]
});

B.ev({
  id: 'md_viagem_carro', min: 35, max: 55, p: 0.04,
  cond: () => !!carro(),
  setup: () => { const ks = B.kids().filter(k => k.age >= 4 && k.age <= 17); return ks.length ? { ks, k: B.pick(ks), h: B.rand(6, 11) } : null; },
  icon: '🏖️', dx: 'Viagem de carro em família', title: 'Já chegamos?',
  text: (G, c) => `Viagem de família: ${c.h} horas de estrada até a praia. Antes de sair da cidade, ${B.first(c.k)} já perguntou "falta muito?".`,
  choices: [
    { t: 'Playlist, jogos e pastel de estrada', fx: (G, c) => { S('hap', 6); c.ks.forEach(k => B.bond(k, 4)); return ok('Vocês cantaram, jogaram "adivinha a placa" e pararam pra comer pastel de beira de estrada. Viagem perfeita, apesar do enjoo na serra.'); } },
    { t: 'Sair às 4h pra pegar estrada vazia', fx: (G, c) => { if (B.chance(0.5)) { S('hap', 5); return ok('Todo mundo dormiu e vocês chegaram às 9h. Estratégia de mestre.'); } S('hea', -2); S('hap', -2); return ruim('A estrada estava vazia até a serra, onde 40 mil pessoas tiveram a mesma ideia. Nove horas de trânsito.'); } },
    { t: () => `Ir de avião e pronto (${R$(P(4000))})`, cond: () => B.cash() >= P(4000), fx: () => { B.money(-P(4000)); S('hap', 5); return 'Você pagou as passagens e chegou em uma hora. O carro ficou em casa, descansando também.'; } }
  ]
});

B.ev({
  id: 'md_consorcio', min: 36, max: 58, p: 0.025,
  icon: '☎️', dx: 'A carta do consórcio', title: 'Carta contemplada!',
  text: 'Um vendedor de consórcio te ligou na hora do almoço com energia de quem tomou cinco cafés: "carta contemplada, sem juros, só hoje!".',
  choices: [
    { t: () => `Entrar no consórcio (${R$(P(4000))})`, cond: () => B.cash() >= P(4000), fx: () => { B.money(-P(4000)); if (L(0.15)) { const v = P(45000); B.addItem({ kind: 'carro', name: 'Carro do consórcio', icon: '🚗', value: v, price: v, p: 45000 }); S('hap', 10); return ok(`Contemplad${B.o()} no segundo mês! Você saiu de carro novo e ninguém acredita.`); } return 'Você paga o consórcio há meses e não foi contemplad' + B.o() + ' com nada. Mas a assembleia mensal virou seu reality favorito.'; } },
    { t: 'Desligar com educação', fx: () => `Você disse "não, obrigad${B.o()}" e desligou. Ele ligou de outro número. Você atendeu. Ele é bom no que faz.` },
    { t: 'Trocar receitas com o vendedor', fx: () => { S('hap', 3); S('karma', 1); return ok('Vocês conversaram 40 minutos sobre feijoada. Ele não vendeu nada, mas ganhou um amigo.'); } }
  ]
});

B.ev({
  id: 'md_rotina', min: 35, max: 60, p: 0.03, once: false,
  cond: () => livre('md_rotina_y', 5),
  icon: '🥟',
  fx: () => { marca('md_rotina_y'); return B.pick([
    'Você criou o ritual sagrado do pastel de feira com caldo de cana no domingo. O pasteleiro já sabe o seu pedido.',
    'Você começou a assistir ao jornal local do almoço e agora tem opinião forte sobre o buraco da Rua 7.',
    'Você virou a pessoa que chega na festa e pergunta logo "que horas acaba?".'
  ]); }
});

B.ev({
  id: 'md_roupa', min: 38, max: 60, p: 0.03,
  icon: '👕',
  fx: () => { S('hap', -1); return B.pick([
    'Você vestiu a camisa do time de 20 anos atrás pro jogo de domingo. Ela não fechou. Agora é "camisa aberta, estilo descontraído".',
    'Você descobriu que a calça jeans "encolheu na máquina". Todas as quatro. Ao mesmo tempo.'
  ]); }
});

B.ev({
  id: 'md_halteres', min: 38, max: 60, p: 0.025,
  cond: () => B.cash() >= P(1000),
  icon: '🏋️',
  fx: () => { B.money(-P(400)); return 'Você comprou um par de halteres pra "malhar em casa". Hoje eles seguram a porta da cozinha com muita eficiência.'; }
});

// ======================================================================
// ASSUNTOS QUE ABRIRAM E NÃO TIVERAM SEGUNDO CAPÍTULO: seis anos depois, uma linha no diário conta no que deu
// ======================================================================
// chave: a marca do primeiro capítulo. Função, ou { n: anos até o desfecho, q: evento que vale como segundo capítulo, de: idade mínima, t: função }.
// Todo assunto daqui tem de acabar: ou o segundo capítulo saiu, ou sai a linha. Devolver null só quando não sobrou nada a contar (a pessoa morreu, a promessa já se cumpriu)
const faz = k => B.anos(B.G.year - B.flag(k));
const PAR = {
  md_moto: G => (!lic('moto') ? null : !(G.assets || []).some(a => /moto|scooter/i.test((a.cat || '') + ' ' + (a.name || ''))) ? 'Você renovou a carteira de moto sem nunca ter tido uma moto. No exame, perguntaram quanto você rodava. “Pouco”, você disse.' : 'O motoclube “Bodes Velhos do Asfalto” te chamou para subir a serra de moto. Você foi até o pedágio. Os joelhos votaram pela volta.'),
  md_turma: () => 'A festa dos 20 anos de formatura não saiu. A enquete do local terminou empatada entre o clube e “tanto faz”.',
  md_corrida: () => 'Os Bobo Runners trocaram o domingo às cinco e meia por um café às nove. O grupo dobrou de tamanho. Ninguém corre.',
  md_cerveja: () => 'Uma garrafa da sua primeira leva de cerveja ficou esquecida na área de serviço e, numa tarde de calor, estourou sozinha. O teto pegou um tom de trigo. Já elogiaram a tinta.',
  md_carreira: G => (B.flag('md_carreira_k') !== 'noite' ? `Faz ${faz('md_carreira')} que você largou tudo para recomeçar. Numa segunda-feira o despertador tocou e você xingou. Pronto: virou emprego.` : G.job ? 'Você terminou aquele curso da noite e continuou no mesmo trabalho. O diploma mora na sua gaveta de lá. Nos dias ruins, você abre a gaveta um dedo.' : 'O diploma daquele curso da noite chegou pelo correio com uma letra do seu nome trocada. Você achou que combinava mais.'),
  md_hosp: { n: 3, t: () => { const p = B.npc(B.flag('md_hosp_p')); return p && p.alive && !p.away ? `A enfermagem daquele hospital ainda manda mensagem para ${quem(p)} no aniversário. ${Ele(p)} responde a todas, e em todas reclama da gelatina.` : null; } },
  md_rotativo: { q: 'md_cartao_2', t: G => caducou(G) },
  a_rotativo: { q: 'md_cartao_2', t: G => caducou(G) },
  md_mestrado: () => 'A sua dissertação está “quase” há anos. O orientador se aposentou. O novo foi seu colega de turma, aquele de 24 anos, e pediu para você chamar de professor.',
  md_fiador: () => { const k = B.npc(B.flag('md_fiador_k')); return k && k.alive && !B.flag('md_fiador_fim') ? `O contrato de aluguel de ${B.first(k)} acabou sem um dia de atraso. A imobiliária te devolveu as 14 páginas, e você leu pela primeira vez.` : null; },
  md_reforma: () => 'A reforma do banheiro acabou numa terça-feira, sem festa. Sobraram doze azulejos e meio, que ninguém tem coragem de jogar fora.',
  ya_planta: () => ({ suculenta: 'Sueli, a suculenta, está do mesmo tamanho desde que chegou. Você começou a desconfiar que ela é de plástico e achou melhor não perguntar.', samambaia: 'A samambaia gigante ficou com a sala. Na última poda apareceu, lá dentro, o controle de uma TV que você nem tem mais.', cacto: 'O cacto impossível de matar deu uma flor, de madrugada, e fechou antes do café. Você só soube porque alguém fotografou da rua.' })[B.flag('ya_planta_tipo')] || null,
  ya_coach: () => 'O coach do “Do Zero ao Milhão em 30 Dias” reapareceu com um curso novo, chamado “Recomeçar”. Continua sem meia.',
  ya_camping: () => 'O acampamento com os amigos nunca saiu do grupo. A barraca foi armada uma vez só, na sala, para conferir se faltava uma vareta. Faltava.',
  ya_bolo: () => 'A sua fase de bolo de pote acabou quando os clientes devolveram os potes, todos na mesma semana. Você tem 140 potes e nenhuma tampa que sirva.',
  ya_terapia: () => 'Você teve alta da terapia. Passou a última sessão inteira falando sobre a alta.',
  ya_cartao: () => 'O BoboBank aumentou de novo o limite do seu primeiro cartão. A voz que ligou estava mais emocionada do que muito padrinho de casamento.',
  ya_carro: G => ((G.assets || []).some(a => a && a.kind === 'carro' && a.cat === 'velho') ? `O barulhinho do seu carro velho parou sozinho. Desde então você não dirige tranquil${B.o()}.` : 'Você reconheceu na rua o seu primeiro carro, o de “único dono”. Reconheceu pelo barulhinho, antes de ver.'),
  ya_colega_ano: { q: 'ya_colega_2', t: G => { const p = B.npc(B.flag('ya_colega')); if (!p || !p.alive) return null; B.setFlag('ya_colega', false); return `${B.first(p)}, que dividia o apê com você, se casou com a pessoa que consertava a geladeira. Na mudança, levou a geladeira.`; } },
  // quem foi trabalhar a 900 km e nunca voltou da chamada de vídeo
  ya_distancia: { de: 37, n: 3, t: () => { const p = B.partner(), id = B.flag('ya_distancia_p'); if (!p || p.livesWith || (id && id !== p.id)) return null; p.livesWith = true; B.bond(p, 8); return `Depois de ${faz('ya_distancia')} de chamada de vídeo, ${B.first(p)} pediu transferência e chegou de mala. Na primeira noite, por costume, vocês deram boa-noite pelo celular.`; } }
};
const caducou = G => (G.country === 'BR' ? 'A dívida do cartão completou cinco anos e caducou. A robô da cobrança ligou uma última vez, não pediu nada e demorou para desligar.' : 'O banco desistiu da dívida do cartão. Mandou uma carta de duas linhas, e a segunda oferecia um cartão.');
B.on('year', G => {
  if (G.dead || G.prison || B.away()) return;
  for (const k in PAR) {
    const d = PAR[k], y = B.flag(k); if (typeof y !== 'number' || B.flag(k + '_x') || G.year - y < (d.n || 6) || (G.evDone && G.evDone[d.q || k + '_2'] != null)) continue;
    if (k.startsWith('ya_') && B.age() < (d.de || 41)) continue; // o segundo capítulo (young.js) ainda pode chegar
    B.setFlag(k + '_x', 1);
    const t = (d.t || d)(G); if (t) { B.log(t, '', { e: 1 }); break; }
  }
}, 88);

})();
