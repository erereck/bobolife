/* BoboLife — Viver fora (prefixo ex_), 3 de 3: a história de quem emigra e a mala da primeira viagem.
   Capítulos (X.CAP) têm prioridade na vaga aberta em exterior_paises.js: não somam popup.
   Estado: G.ex.m = a mala {y ano, de, pa, it item do canto, q quem ajudou {id,g,r}, s 1 bilhete lido · 2 guardado fechado, sy, b filho que levou}
           G.ex.h = o que o herdeiro ainda vai achar {g, t qual bilhete, y, f}; filho.exb = [bilhete (4: o original, ainda fechado), ano, achou] */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.exterior;
if (!X || !X.CAP) return;
const TR = () => B.sys.travel, st = X.st, imig = X.imig, P = x => B.price(x), R$ = x => B.fmt(x);
const aqui = G => (G.flags.tr_cur === G.country ? G.flags.tr_here || 0 : 0);
const lg = k => (B.COUNTRIES[k] || {}).lang;
const outraLingua = G => lg(X.nasceu(G)) !== lg(G.country);
const la = rel => B.npcs(rel).filter(p => !p.away && !(B.moraCom && B.moraCom(p)) && !p.livesWith);
const livre = G => !G.dead && !G.prison && !B.away() && !G.royal;
const FRIO = ['US', 'GB', 'CA', 'FR', 'DE', 'JP', 'KR', 'IT'], QUENTE = ['BR', 'AO', 'MX', 'AU', 'PT', 'ES', 'AR'];
const PRATO = { BR: 'feijão', PT: 'caldo-verde', US: 'torta de maçã', AR: 'empanada', JP: 'curry', IT: 'molho de domingo', FR: 'ensopado', DE: 'bolinho de batata', ES: 'cozido', MX: 'feijão de panela', GB: 'torta de carne', CA: 'ensopado', AO: 'moamba', KR: 'sopa de kimchi', AU: 'torta de carne' };

// ---------- um capítulo ----------
const cap = d => {
  const e = {
    id: d.id, cap: 1, w: d.w || 1, p: 0, min: d.min || 16, max: d.max || 110, icon: d.icon, title: d.title,
    cond: G => livre(G) && (d.luto || !X.luto(G)) && (d.volta || imig(G)) && d.cond(G),
    setup: G => {
      const c = d.setup ? d.setup(G) : {}; if (!c) return null;
      try { const b = X.nasceu(G), T = TR(); c.nola = T.noP(b); c.dola = T.doP(b); c.prala = T.praP(b); c.noaqui = T.noP(G.country); c.daqui = T.doP(G.country); c.prato = PRATO[b] || 'ensopado'; } catch (er) { }
      return c;
    },
    text: (G, c) => X.enche(typeof d.text === 'function' ? d.text(G, c) : d.text, G, c),
    choices: d.ops.map(([t, r, fx, faz, cond]) => ({
      t: (G, c) => X.enche(typeof t === 'function' ? t(G, c) : t, G, c), cond: cond || undefined,
      fx: (G, c) => { const tx = X.enche(typeof r === 'function' ? r(G, c) : r, G, c), b = X.efeito(fx, G, c); if (faz) faz(G, c); return b > 0 ? { t: tx, c: 'good' } : b < 0 ? { t: tx, c: 'bad' } : tx; }
    }))
  };
  X.CAP.push(e); B.ev(e); return e;
};
const feito = (G, id, anos) => G.evDone[id] != null && G.me.age - G.evDone[id] >= anos;

// ======================================================================
// OS CAPÍTULOS
// ======================================================================
cap({ id: 'ex_palavra', w: 6, icon: '🚿', title: 'A palavra que faltou', cond: G => aqui(G) <= 3 && outraLingua(G) && TR().flu(G) < 85,
  text: 'Na loja de ferragens, você precisa de um ralo de pia. Na língua daqui, você já sabe dizer “liberdade”, “nuvem” e “infelizmente”. Ralo, não.',
  ops: [
    ['Fazer a mímica', 'Você foi a água, depois a pia, depois o ralo. O vendedor aplaudiu e trouxe um funil. Era quase.', 'hap+4 fl+3'],
    ['Desenhar', 'Ele olhou o desenho, chamou o colega, e o colega chamou o dono. Puseram na parede. Você voltou com o ralo.', 'hap+4 fl+2'],
    ['Levar o que ele mostrar primeiro', 'Você tem agora uma excelente dobradiça.', 'hap+1 fl+1 $-30']
  ] });
cap({ id: 'ex_palavra2', w: 4, min: 28, icon: '📞', title: 'A outra palavra que faltou', cond: G => feito(G, 'ex_palavra', 11) && outraLingua(G) && aqui(G) >= 11,
  text: 'Numa ligação para casa, você travou no meio da frase. “Aquele negócio da pia. Por onde a água vai embora.” Do outro lado, esperaram. Você só lembrava na língua daqui.',
  ops: [
    ['Dizer na língua daqui', '“Isso é um palavrão?”, perguntaram. Desde então, ralo tem dois nomes na família.', 'hap+5 sd-4'],
    ['Fazer a mímica no vídeo', 'A mesma mímica da loja, tantos anos depois. Desta vez trouxeram o ralo certo e mostraram na câmera.', 'hap+6 sd-6'],
    ['Mudar de assunto', 'A palavra voltou de madrugada. Você repetiu até dormir, para ela não fugir de novo.', 'hap+2 sd+3']
  ] });
cap({ id: 'ex_inverno', w: 5, icon: '🌆', title: 'Quatro e meia da tarde', cond: G => aqui(G) <= 3 && FRIO.includes(G.country) && QUENTE.includes(X.nasceu(G)),
  text: 'Inverno. São quatro e meia da tarde, e é noite. Ninguém em volta parece surpreso. Você foi até a janela conferir se não era só ali.',
  ops: [
    ['Sair assim mesmo', 'Você deu a volta no quarteirão com todos os casacos que tem. Um cachorro de suéter te olhou como se olha um colega.', 'hap+3 hea+1'],
    ['Comprar uma lâmpada forte', 'A sala ficou com cara de meio-dia. {V} bateu na porta, sentou embaixo dela e não foi embora até março.', 'hap+5 $-160'],
    ['Ligar para onde ainda tem sol', 'Puseram o telefone na janela para você ver. Você assistiu a uma parede com sol por seis minutos.', 'hap+4 sd-5']
  ] });
cap({ id: 'ex_feijao', w: 4, icon: '🍲', title: 'O cheiro no corredor', cond: G => aqui(G) >= 1 && aqui(G) <= 7,
  text: 'O pacote custou o preço de um sapato, veio do outro lado da cidade, e você cozinhou desde cedo: {prato}, como em casa. O cheiro saiu por baixo da porta. Às seis, {V} tocou a campainha.',
  ops: [
    ['Pôr mais um prato', '{V} repetiu, raspou, perguntou o nome e escreveu na mão. No domingo seguinte, apareceu com o sapato: “Para o próximo pacote.”', 'hap+6 sd-8 $-140'],
    ['Mandar um pote', 'O pote voltou lavado, com uma coisa daqui dentro. Você não sabia comer aquilo. {V} veio mostrar.', 'hap+5 sd-5 $-140'],
    ['Pedir desculpas pelo cheiro', '“Que cheiro?”, disse {V}, já com o pescoço dentro da sua casa.', 'hap+4 sd-4 $-140']
  ] });

const doLado = G => { const p = la(['mae', 'pai']); return p.length ? { p: p.find(x => x.rel === 'mae') || p[0] } : null; };
cap({ id: 'ex_domingo', w: 5, icon: '📱', title: 'Domingo, onze horas', cond: G => aqui(G) >= 1 && aqui(G) <= 5 && !!doLado(G), setup: doLado,
  text: 'Todo domingo, às onze, {Q} liga por vídeo. Aparece o teto, depois uma orelha, depois o teto. “Está me vendo?” Está.',
  ops: [
    ['Mostrar a casa toda', '{N} quis ver a geladeira por dentro. Ficou em silêncio e perguntou se aquilo era tudo.', 'hap+4 N+4 sd-6'],
    ['Dizer que está tudo ótimo', '“Que bom”, disse {Ne}. “E o que mais?” Foram quarenta minutos até você contar.', 'hap+3 N+5 sd-5'],
    ['Almoçar juntos, cada um na sua mesa', 'Aqui era almoço, lá era outra coisa. {N} pôs um prato na frente do celular, para você.', 'hap+6 N+6 sd-8']
  ] });
cap({ id: 'ex_domingo2', w: 3, icon: '📱', title: 'Os assuntos acabaram', cond: G => feito(G, 'ex_domingo', 6) && !!doLado(G), setup: doLado,
  text: 'Domingo, onze horas. O tempo, a perna, o vizinho: em quatro minutos, vocês falaram de tudo. A chamada continua. {N} está descascando batata, e você está dobrando roupa.',
  ops: [
    ['Ficar assim', 'Uma hora e dez, quase sem palavra. “Foi boa a conversa”, disse {Ne} no fim. Foi.', 'hap+6 N+6 sd-8'],
    ['Perguntar uma coisa que você nunca perguntou', '{N} parou a faca. “Ninguém nunca quis saber disso.” As batatas ficaram para a noite.', 'hap+6 N+8 int+1 sd-5'],
    ['Dizer que precisa ir', '“Vai, vai.” Os dois ficaram procurando o botão, e nenhum achou.', 'hap+3 N+3']
  ] });
cap({ id: 'ex_domingo3', w: 6, icon: '🕚', title: 'Onze e um', cond: G => G.evDone.ex_domingo != null && !B.npcs(['mae', 'pai']).length && G.npcs.some(p => !p.alive && ['mae', 'pai'].includes(p.rel) && p.deathYear < G.year && G.year - p.deathYear <= 6),
  text: 'Domingo. Na hora da ligação, você já estava com o celular encostado no açucareiro, no ângulo certo. Aí passou um minuto.',
  ops: [
    ['Deixar o celular ali', 'Você almoçou com ele encostado no açucareiro. Ninguém na mesa mexeu nele.', 'hap+1 sd+4'],
    ['Ligar para outra pessoa de lá', 'Atendeu uma prima, assustada: “Quem morreu?” Ninguém. Você só queria ver um teto.', 'hap+5 sd-6'],
    ['Chamar {V} para o café', '{V} chegou às onze e dez. No outro domingo também. Vocês nunca combinaram.', 'hap+5 karma+1']
  ] });

const filhoAqui = (a, b) => { const L = B.kids().filter(k => k.age >= a && k.age <= b && !k.away); return L.length ? { p: B.pick(L) } : null; };
cap({ id: 'ex_filhos', w: 5, min: 22, icon: '✋', title: 'Corrigid{o/a} em público', cond: G => outraLingua(G) && TR().flu(G) < 97 && aqui(G) >= 2 && !!filhoAqui(5, 15), setup: G => filhoAqui(5, 15),
  text: 'Na porta da escola, {Q} corrigiu a sua pronúncia. Na frente da professora. Com paciência. Estava {certo_}.',
  ops: [
    ['Repetir do jeito certo', 'Você repetiu. {N} fez que sim com a cabeça, como você fazia quando {Ne} aprendeu “colher”.', 'hap+4 N+4 fl+3'],
    ['Cobrar uma moeda por correção', 'Uma moeda por palavra corrigida. No fim do ano, {N} comprou uma bicicleta.', 'hap+5 N+5 fl+4 $-150'],
    ['Corrigir a língua de casa {Nd}', '{N} chamou a panela de “aquilo quente”. Vocês ficaram quites até o portão.', 'hap+5 N+3']
  ] });
cap({ id: 'ex_filhos2', w: 5, min: 34, icon: '🗣️', title: 'Como era aquela palavra?', cond: G => feito(G, 'ex_filhos', 8) && !!filhoAqui(18, 60), setup: G => filhoAqui(18, 60),
  text: '{QQ} ligou no meio do expediente. “Como era aquilo que você dizia quando eu não queria dormir? Eu só lembro a música da frase.”',
  ops: [
    ['Dizer bem devagar', '{N} repetiu, errado. Você ia corrigir e não corrigiu. Daqui a pouco é assim que se diz.', 'hap+7 N+7 sd-6'],
    ['Mandar um áudio', 'O áudio tem oito segundos. {N} disse que era para um trabalho. Ouviu quarenta vezes.', 'hap+7 N+6 sd-5'],
    ['Perguntar para que é', 'Silêncio. “É que hoje eu também não consegui dormir.” Você disse a frase inteira.', 'hap+7 N+9']
  ] });
cap({ id: 'ex_sotaque', w: 3, min: 24, icon: '🚕', title: 'De onde você é?', cond: G => aqui(G) >= 8 && outraLingua(G),
  text: 'O taxista daqui ouviu você dizer o endereço e perguntou de onde você é. No mês passado, {nola}, o taxista de lá ouviu você dizer o endereço e perguntou a mesma coisa.',
  ops: [
    ['Dizer o nome da sua rua', '“Isso eu sei”, disse ele. “Está no endereço.” Vocês foram calados e satisfeitos.', 'hap+4'],
    ['Pedir para ele adivinhar', 'Ele citou nove países. Um deles você teve que procurar no mapa.', 'hap+5 int+1'],
    ['Dizer que é do aeroporto', 'Ele riu, desligou o taxímetro no último quarteirão e disse que também era.', 'hap+6 sd-4']
  ] });
cap({ id: 'ex_visita', w: 3, min: 22, icon: '🛏️', title: 'O seu quarto', cond: G => aqui(G) >= 6 && B.cash() > P(12000) && !!doLado(G), setup: doLado,
  text: 'Férias {nola}, na casa {dQ}. O seu quarto agora tem uma bicicleta ergométrica, uma tábua de passar e a sua cama, com o seu lençol, esperando no meio.',
  ops: [
    ['Dormir ali', 'De madrugada, você foi ao banheiro no escuro sem bater em nada. O corpo não ficou sabendo da mudança.', 'hap+7 sd-15 N+6 $-6000'],
    ['Pedalar um pouco', 'O painel marcava zero quilômetro. {N} comprou para usar e usa para pendurar o casaco que você esqueceu.', 'hap+6 hea+1 sd-12 N+6 $-6000'],
    ['Perguntar pela sua estante', '“Está tudo guardado”, disse {Ne}, e abriu um armário. Estava tudo mesmo, até o que era para jogar fora.', 'hap+6 sd-12 N+7 $-6000']
  ] });
cap({ id: 'ex_saudade', w: 2, min: 28, icon: '📅', title: 'Desde março', cond: G => aqui(G) >= 10,
  text: 'Você achou no fundo da gaveta o calendário em que contava os dias longe de casa. Há um risquinho em cada quadrado, até uma quarta-feira de março. Depois, nada.',
  ops: [
    ['Tentar lembrar daquela quinta-feira', 'Choveu? Você foi ao mercado? Não ficou nada. Foi um dia comum, e era isso que faltava.', 'hap+7 sd-40'],
    ['Fazer mais um risquinho', 'Você fez um. O próximo ficou com preguiça de vir.', 'hap+4 sd-20'],
    ['Usar o verso como lista de compras', 'Leite, cebola, lâmpada. Você riscou tudo no mesmo dia.', 'hap+6 sd-35']
  ] });

// ---------- o velório de longe ----------
const paisDe = c => Object.keys(B.COUNTRIES).find(k => B.COUNTRIES[k].cities.includes(c));
const cidIrm = (G, p) => (p.rel === 'irmao' && G.cu && G.cu.irc && G.cu.irc[p.id]) || ''; // o irmão que mora longe tem cidade própria (cuidar.js)
const partiu = G => G.npcs.find(p => p && !p.alive && ['mae', 'pai', 'irmao', 'avo'].includes(p.rel) && p.deathYear === G.year && !p.away && !p.livesWith && !(G.cu && G.cu.p && G.cu.p[p.id] && G.cu.p[p.id].pl === 'casa') && !(p.tr_from && p.tr_from === G.country) && paisDe(cidIrm(G, p)) !== G.country);
const voo = () => P(7000);
cap({ id: 'ex_velorio', w: 20, luto: 1, icon: '🕯️', title: 'Três da tarde, lá', cond: G => aqui(G) >= 1 && !!partiu(G), setup: G => { const p = partiu(G); if (!p) return null; const c = cidIrm(G, p), D = B.sys.cidades, k = p.tr_from || X.nasceu(G); return { p, la_: c ? (D && D.em ? D.em(c) : 'em ' + c) : TR().noP(k) }; },
  text: 'O velório {dQ} é amanhã às três, {la_}. O próximo voo chega às nove da noite. Um primo se ofereceu para apoiar o celular numa coroa de flores.',
  ops: [
    ['Assistir por vídeo', 'Você pôs a roupa de sair e ficou em pé na sala. Durante uma hora, viu flores, um pedaço de parede e as mãos de todo mundo. No fim, alguém virou a tela, e a família acenou.', 'hap-3 karma+2'],
    [() => `Ir assim mesmo (${R$(voo())})`, 'Você chegou depois. A casa estava com a luz acesa e um prato coberto, no seu lugar. Ficou uma semana e lavou toda a louça que apareceu.', 'karma+3 sd-15', () => B.money(-voo()), () => B.cash() >= voo()],
    ['Pedir para lerem uma coisa sua', 'O primo leu devagar e se perdeu na sua letra. Trocou uma palavra por outra melhor. {QQ} teria achado graça.', 'hap+1 karma+2'],
    ['Não conseguir', 'Você saiu para andar às três, no horário de lá. Andou até o relógio dar cinco. Também foi um velório.', 'hap-4 hea+1']
  ] });

// ---------- a volta ----------
cap({ id: 'ex_volta', w: 6, volta: 1, min: 20, icon: '🏘️', title: 'A sua esquina', cond: G => !imig(G) && !!G.flags.tr_back && G.year - G.flags.tr_back <= 3 && (G.flags.tr_fora || 0) >= 5,
  text: 'De volta, você levou alguém para conhecer a sua rua. A padaria virou farmácia, a banca virou farmácia, e a farmácia fechou. Você explicou tudo apontando para coisas que não estão lá.',
  ops: [
    ['Entrar na farmácia da padaria', 'O balcão é o mesmo. Você pediu um analgésico e quase disse “bem clarinho”.', 'hap+5'],
    ['Procurar alguém que se lembre', 'Um senhor na janela te olhou por muito tempo e disse o seu apelido. Você não ouvia aquilo fazia {fora_}.', 'hap+7'],
    ['Aprender a rua de novo', 'Em seis meses, você já reclamava da farmácia como todo mundo. Aí, sim, tinha voltado.', 'hap+5 int+1']
  ] });
{ const e = X.CAP[X.CAP.length - 1], s0 = e.setup; e.setup = G => { const c = s0(G); if (c) c.fora_ = B.anos(G.flags.tr_fora || 5); return c; }; }
{ const e = X.CAP.find(x => x.id === 'ex_filhos'), s0 = e.setup; e.setup = G => { const c = s0(G); if (c) c.certo_ = B.gp(c.p, 'certo', 'certa'); return c; }; e.title = G => X.enche('Corrigid{o/a} em público', G); }

// ======================================================================
// A MALA
// ======================================================================
const IT = {
  foto: ['A foto do portão de casa', 'A foto foi entre duas camisas, para não amassar. Amassou um canto.', 'A foto do portão de casa está na geladeira, presa por um ímã de pizza. Quem vem aqui pergunta quem mora lá.', 'A foto do portão'],
  colher: ['A colher de pau da cozinha', 'No aeroporto, abriram a mala, acharam a colher, fizeram uma reunião e fecharam a mala.', 'A colher de pau da mudança rachou. Você amarrou o cabo com barbante. As outras mexem, mas não ajudam.', 'A colher de pau'],
  pano: ['O pano de prato da galinha', 'A galinha bordada foi por cima de tudo, tomando conta das camisas.', 'Você tem nove panos de prato. O da galinha bordada só sai em dia de visita.', 'O pano de prato da galinha'],
  meia: ['Mais dois pares de meia', 'As meias foram a decisão mais sensata da viagem.', 'Furou a última meia da mudança. Vende-se meia em qualquer esquina, e você passou a tarde costurando.', 'O último par de meias'],
  radio: ['O radinho de pilha', 'O radinho se ligou sozinho dentro da mala e atravessou a fronteira falando. Abriram para ver quem era.', 'O radinho da mudança só pega uma estação aqui: uma senhora lendo o preço do peixe. Você não perde um dia.', 'O radinho de pilha'],
  chave: ['A chave de casa', '“Lá não vai servir”, disseram. A chave foi no bolso de dentro, para o caso de servir.', 'Você se enganou de chave e tentou abrir a porta com a da casa antiga. Ela entrou. Não girou, mas entrou.', 'A chave da casa antiga']
};
const REL = { mae: ['sua mãe', 'da sua mãe', 'da sua avó'], pai: ['seu pai', 'do seu pai', 'do seu avô'], avo: [], irmao: [], melhoramigo: [], amigo: [] };
const ajudou = G => {
  for (const r of ['mae', 'pai', 'avo', 'irmao', 'melhoramigo', 'amigo']) {
    const p = B.npcs(r).find(x => !x.away && (x.bond == null || x.bond >= 30) && x.age >= 12); if (!p) continue;
    return { id: p.id, r, g: p.g };
  }
  return { id: 0, r: 'viz', g: 'f' };
};
const nomeQ = q => { const f = q.g === 'f', n = q.r === 'viz' ? 'vizinha de porta' : q.r === 'mae' ? 'mãe' : q.r === 'pai' ? 'pai' : q.r === 'avo' ? (f ? 'avó' : 'avô') : q.r === 'irmao' ? (f ? 'irmã' : 'irmão') : f ? 'amiga' : 'amigo';
  return q.r === 'viz' ? { q: 'a ' + n, d: 'da ' + n } : { q: (f ? 'sua ' : 'seu ') + n, d: (f ? 'da sua ' : 'do seu ') + n }; };
const novaMala = (G, de, it) => { st(G).m = { y: G.year, a: G.me.age, de, pa: G.country, it, q: ajudou(G) }; };
X.itens = IT;

const REAIS = ' Os preços continuam aparecendo em reais: é você, convertendo de cabeça.';
const A = B.sys.acts;
if (A && typeof A.emigrate === 'function' && !A.emigrate._ex) {
  const e0 = A.emigrate;
  const w = async function () {
    const G = B.G, de = G && G.country, r = await e0.apply(this, arguments);
    try {
      if (G && B.G === G && !G.dead && G.country !== de && r && typeof r.t === 'string' && G.me.age >= 16 && !st(G).m && !G.royal) {
        const ks = B.shuffle(Object.keys(IT).filter(k => k !== 'meia')).slice(0, 3).concat('meia'), q = nomeQ(ajudou(G));
        const i = await B.ui.modal({ icon: '🧳', title: 'Sobrou um canto', text: `${B.cap(q.q)} sentou em cima da mala para o zíper fechar. A balança diz que ainda cabem quatrocentos gramas. O que vai no canto?`, choices: ks.map(k => ({ t: IT[k][0] })) });
        const k = ks[i] || 'meia'; novaMala(G, de, k);
        r.t += ' ' + IT[k][1] + (de === 'BR' ? REAIS : '');
      }
    } catch (er) { console.error('ex mala', er); }
    return r;
  };
  for (const k in e0) w[k] = e0[k];
  w._ex = true; A.emigrate = w;
}

// ---------- o convite: uma em cada cinco vidas no Brasil recebe um, uma vez só ----------
X.convida = G => G.country === 'BR' && G.me.age >= 21 && G.me.age <= 44 && G.evDone.ex_convite == null && X.hash(G.me.first + G.birthYear + (G.gen || 1)) % 5 === 0 && B.cash() >= P(19000) && !(G.flags && G.flags.countries) && X.nasceu(G) === 'BR' && B.comum(G);
const vai = async k => await B.sys.acts.emigrate(k) || { t: 'Você tirou a mala de cima do armário, olhou o tamanho dela e devolveu.' };
cap({ id: 'ex_convite', w: 9, volta: 1, min: 21, max: 44, icon: '🛫', title: 'Um áudio de quatro minutos', cond: X.convida,
  setup: G => { const k = B.pick(['PT', 'PT', 'US', 'JP', 'IT', 'DE', 'ES', 'GB', 'CA', 'AU', 'FR', 'AR']), T = TR(); return { k, la_: T.noP(k) }; },
  text: 'Uma prima que mora {la_} mandou um áudio de quatro minutos. Tem um quarto sobrando até dezembro, um casaco para emprestar e uma cama que range. “Vem ver”, disse no fim. “O pior que acontece é você voltar.”',
  ops: [
    [() => `Fazer as malas (${R$(P(15000))})`, '', 'hap+0'],
    ['Perguntar da cama', '“Range dos dois lados.” Você agradeceu a sinceridade e ficou. O quarto foi para outra pessoa, que não perguntou. (Quando quiser: Ações → Emigrar)', 'hap+2'],
    ['Ficar', 'Você ouviu o áudio de novo, na sua cozinha, com a sua caneca. Depois lavou a caneca. (Quando quiser: Ações → Emigrar)', 'hap+2']
  ] });
{ const e = X.CAP[X.CAP.length - 1]; e.choices[0].fx = (G, c) => vai(c.k); }

const LEMA = '“Se não der certo, volta. Se der certo, liga.”';
// duas a três décadas depois (para quem viajou tarde, uma e meia)
const malaOk = G => { const m = st(G).m; return m && !m.s && G.year - m.y >= ((m.a || 0) >= 50 ? 14 : 20 + (m.y * 7) % 9); };
const autor = G => { const m = st(G).m, p = m && m.q.id ? B.npc(m.q.id) : null; return p && p.alive ? p : null; };
const leu = (G, s) => { const m = st(G).m; m.s = s; m.sy = G.year; if (s === 1) B.memory('Achou o bilhete no forro da mala', '🧳'); };
cap({ id: 'ex_mala', w: 15, volta: 1, min: 36, icon: '🧳', title: 'Tem coisa aqui', cond: malaOk,
  setup: G => { const m = st(G).m, n = nomeQ(m.q); return { q_: n.q, d_: n.d, n_: G.year - m.y, y_: m.y, i_: IT[m.it] ? IT[m.it][3] : 'A mala' }; },
  text: 'Você levou para doar a mala da primeira viagem, parada há {n_} anos em cima do armário. A moça passou a mão no forro e parou. “Tem coisa aqui.” Era um envelope com o seu nome, na letra {d_}.',
  ops: [
    ['Abrir ali mesmo', LEMA + ' Dentro do bilhete, uma nota que já nem circula. Em {y_}, pagava a passagem de volta. Você levou a mala para casa.', 'hap+10 sd-20', G => leu(G, 1)],
    ['Ligar para {q_}', (G, c) => { c.p = autor(G); return '“Achou só agora?” Um silêncio comprido na linha. “Então não precisou.” Era o dinheiro da geladeira nova. Ficaram mais seis anos com a velha.'; }, 'hap+12 N+12 sd-20', G => leu(G, 1), G => !!autor(G)],
    ['Não abrir', 'Você levou a mala para casa com o envelope no mesmo lugar. {i_} ficou por cima, tomando conta.', 'hap+5', G => leu(G, 2)]
  ] });
const saindo = G => { const L = B.kids().filter(k => k.age >= 18 && k.age <= 34 && !k.away && !k.exb); return L.length ? { p: B.pick(L) } : null; };
const poe = i => (G, c) => { c.p.exb = [i, G.year]; const m = st(G).m; m.b = c.p.id; if (i === 2) B.money(-P(3000)); };
cap({ id: 'ex_mala2', w: 12, volta: 1, min: 38, icon: '🪡', title: 'A mala emprestada', cond: G => { const m = st(G).m; return !!m && m.s >= 1 && !m.b && G.year > m.sy && !!saindo(G); }, setup: saindo,
  text: '{QQ} vai passar um tempo em outra cidade e pediu uma mala emprestada. A sua ainda fecha, se alguém sentar em cima. Você sentou. O forro do canto continua solto.',
  ops: [
    ['Copiar o bilhete que você recebeu', 'Você escreveu, dobrou e costurou o forro. {N} perguntou por que a linha era de outra cor. “Era a que tinha”, você disse.', 'hap+7', poe(0), G => st(G).m.s === 1],
    ['Escrever: “Se der certo, volta também.”', 'Você costurou o forro com linha de outra cor. {N} não reparou. Ninguém repara.', 'hap+7', poe(1)],
    [() => `Pôr só o dinheiro da passagem (${R$(P(3000))})`, '“Está pesada”, disse {N} no portão. “É a mala”, você disse.', 'hap+6', poe(2), () => B.cash() >= P(3000)],
    ['Emprestar com o envelope, do jeito que está', 'Você apalpou o forro, sentiu a pontinha do papel e fechou o zíper. {N} perguntou se não tinha esquecido nada dentro. “Eu, não.”', 'hap+6', (G, c) => { const m = st(G).m; m.b = c.p.id; c.p.exb = [4, G.year]; }, G => st(G).m.s === 2]
  ] });
// quem herda a vida herda também o forro
const PAI = h => (h.g === 'f' ? 'da sua mãe' : 'do seu pai');
cap({ id: 'ex_mala3', w: 14, volta: 1, min: 20, icon: '🧵', title: 'Linha de outra cor', cond: G => { const h = st(G).h; return !!h && h.t < 3 && G.year - h.y >= 6; }, setup: G => ({ d_: PAI(st(G).h) }),
  text: 'A alça da mala que era {d_} arrebentou no meio da rua. No conserto, o homem apalpou o forro, descosturou um canto e te estendeu um envelope. A linha era de outra cor. A letra era {d_}.',
  ops: [
    ['Abrir', G => [LEMA + ' Você já estava com o telefone na mão quando lembrou.', '“Se der certo, volta também.” O homem do conserto foi buscar uma coisa lá atrás e demorou bastante.', 'Nenhuma palavra. Umas notas dobradas, que já nem circulam, e a lápis, na borda de uma: “passagem”.'][st(G).h.t] || LEMA, 'hap+8', G => { B.memory('Achou o bilhete no forro da mala da família', '🧳'); delete st(G).h; }],
    ['Pedir para costurar de volta', 'Ele usou a mesma linha errada. O envelope vai com a mala, para quem precisar primeiro.', 'hap+6 karma+2', G => { delete st(G).h; }]
  ] });
cap({ id: 'ex_mala4', w: 14, volta: 1, min: 20, icon: '✉️', title: 'O envelope fechado', cond: G => { const h = st(G).h; return !!h && h.t === 3; }, setup: G => { const h = st(G).h; return { d_: PAI(h), a_: h.a, e_: h.g === 'f' ? 'ela' : 'ele', f_: h.f ? 'O papel está gasto de tanto ser pego. Nunca foi aberto.' : 'Pelo pó, ninguém nunca soube que estava ali.' }; },
  text: 'Você esvaziou o armário {d_}. No forro da mala mais velha há um envelope com o nome de quem viajou com ela, na letra {a_}. {f_}',
  ops: [
    ['Abrir', LEMA + ' E uma nota que já nem circula. Você leu duas vezes: uma por você, outra por quem não leu.', 'hap+7', G => { B.memory('Abriu o envelope da mala da família', '🧳'); delete st(G).h; }],
    ['Deixar fechado', 'Você guardou a mala no seu armário. Agora são duas gerações sem saber, e dormindo bem.', 'hap+5', G => { delete st(G).h; }]
  ] });
B.on('newLife', (G, legado, old) => {
  try {
    if (!legado || !old || old === G) { if (G && X.fora(G) && !G.royal) B.log(X.livre(`Os valores aparecem em reais. Em ${G.city}, essa conta já saiu de moda.`)); return; }
    const k = (old.npcs || []).find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age), m = old.ex && old.ex.m, h = old.ex && old.ex.h;
    const fechado = m && { g: old.me.g, t: 3, y: m.y, f: m.s === 2 ? 1 : 0, a: m.q.r === 'mae' ? 'da sua avó' : m.q.r === 'pai' ? 'do seu avô' : 'de alguém que você não conheceu' };
    if (k && k.exb && k.exb[0] === 4 && !k.exb[2] && m) st(G).h = fechado;
    else if (k && k.exb && k.exb[0] < 4 && !k.exb[2]) st(G).h = { g: old.me.g, t: k.exb[0], y: k.exb[1] };
    else if (m && m.s !== 1 && !m.b) st(G).h = fechado;
    else if (h && h.t < 3) st(G).h = h;
  } catch (e) { console.error('ex herança', e); }
}, 62);

// ======================================================================
// CENAS DE FORA QUE CONTAVAM COM A FAMÍLIA NA SALA
// ======================================================================
const COPA = {
  copa_win: ['🏆 O Brasil é campeão da Copa! Às três da manhã, só uma janela da rua gritou. Era a sua.', '🏆 O BRASIL É CAMPEÃO DO MUNDO! Você saiu para comemorar na rua e abraçou um poste, um entregador e uma senhora com sacola, que retribuiu.', '🏆 O Brasil levantou a taça! Você saiu de camisa amarela. Deram os parabéns como se você tivesse batido o pênalti.', '🏆 O Brasil é campeão da Copa! Na chamada de vídeo, a família inteira gritou com quatro segundos de atraso. Você comemorou duas vezes.'],
  copa_out: ['A Seleção caiu nas quartas de final da Copa. Na rua, ninguém notou nada. Você fez o luto sem ajuda.', 'O Brasil perdeu nos pênaltis na Copa. O moço da padaria pôs um doce a mais no saco e não falou do assunto.', 'O Brasil caiu na semifinal. A sua bandeira ficou na janela até alguém perguntar se era uma loja.', 'Eliminação na Copa, gol no último minuto, quatro da manhã. Você apagou a TV e foi comprar pão com a cara de sempre, só que de verdade.']
};
if (B.freshPick) { const f0 = B.freshPick; B.freshPick = function (k, L) { if (k && COPA[k] && B.G && imig(B.G)) return f0.call(this, k + '_ex', COPA[k]); return f0.apply(this, arguments); }; }
const deLonge = (G, p) => !!p && imig(G) && ['mae', 'pai', 'irmao', 'avo'].includes(p.rel) && !p.livesWith && !(B.moraCom && B.moraCom(p));
B.quando(() => {
  const d = X.EV('eq_divida'), a = X.EV('cu_adulto');
  if (d && d.setup) { const s0 = d.setup; d.setup = function (G) { const c = s0.apply(this, arguments); if (c && c.h && c.h.id && deLonge(G, B.npc(c.h.id))) { const v = X.viz(G), n = X.trata(v); c.h = { n, q: (v.g === 'f' ? 'sua vizinha ' : 'seu vizinho ') + n, id: null, f: v.g === 'f' }; } return c; }; }
  if (a && typeof a.text === 'function') {
    const t0 = a.text; a.text = function (G, c) { return deLonge(G, c && c.p) ? X.enche('{QQ} já não se vira tão bem com as contas, os remédios e a escada. Hoje o médico {dola} ligou para você. Explicou tudo duas vezes, por causa da ligação, e você anotou no verso de uma conta daqui. E agora?', G, { p: c.p, dola: TR().doP(X.nasceu(G)) }) : t0.apply(this, arguments); };
    const o = a.choices && a.choices[0]; if (o) { const o0 = o.t; o.t = (G, c) => { const r = typeof o0 === 'function' ? o0(G, c) : o0; return deLonge(G, c && c.p) ? 'Ligar todo dia e organizar os remédios' : r; }; }
  }
});

// ======================================================================
// LINHAS DE QUEM MORA LONGE (anos aqui: de, até)
// ======================================================================
const O = 1, MAE = 2, MAIS = 3;
const IM = [
  [0, 3, 'Você converteu o preço do café de cabeça e quase devolveu o café.'],
  [0, 3, 'Você ensaiou uma frase até a farmácia. A farmacêutica respondeu outra coisa.', O],
  [0, 4, 'Você riu junto com todo mundo. No ônibus, entendeu a piada e riu de novo.', O],
  [1, 6, 'Você bateu o dedo na quina e xingou na língua daqui, sem pensar. Doeu, mas foi um marco.', O],
  [1, 9, 'A sua mãe te mandou a previsão do tempo da cidade errada. Você levou o guarda-chuva mesmo assim.', MAE],
  [2, 9, 'Perguntaram se {nola} “é tudo assim”. Você não sabia o que era “assim” e disse que era.'],
  [3, 14, 'Você sonhou na língua daqui pela primeira vez. No sonho, o seu avô também falava, e com sotaque.', O],
  [4, 30, 'Você faz conta na língua de lá e xinga na daqui.', O],
  [4, 40, 'Errou o fuso e deu parabéns com um dia de antecedência. Agradeceram, e agradeceram de novo no dia certo.'],
  [6, 60, 'Um turista perdido falava a sua língua. Você explicou o caminho, a história do bairro e onde almoçar. Ele procurava um banheiro.', O],
  [7, 60, 'Uma música de lá tocou no supermercado. Você ficou na seção de enlatados até o fim.'],
  [10, 60, 'Perguntaram há quanto tempo você mora aqui. Você fez a conta duas vezes e arredondou para menos.'],
  [12, 70, 'Falaram mal da cidade daqui, e você defendeu. Falaram mal da de lá, e você defendeu também. Foi uma noite cansativa.'],
  [14, 70, 'O seu passaporte venceu. Você só reparou sete meses depois.'],
  [16, 90, 'Você já tem mais anos aqui do que lá. Comemorou com {prato}, feito com o que tinha no mercado daqui.', MAIS]
];
B.on('year', G => {
  const s = G.ex; if (s && s.m == null && G.me.age >= 16 && !G.royal && G.flags.tr_cur === G.country && aqui(G) === 1 && imig(G)) novaMala(G, G.flags.tr_prev || X.nasceu(G), B.pick(Object.keys(IT)));
  if (!s || !livre(G) || X.luto(G)) return;
  const m = s.m;
  // o filho achou o forro
  if (m && m.b) { const k = B.npc(m.b); if (k && k.alive && k.exb && !k.exb[2] && G.year - k.exb[1] >= 7 && B.chance(0.07)) { k.exb[2] = 1; B.bond(k, 10); B.stat('hap', 6); B.log(X.livre(X.enche('{QQ} ligou sem motivo. Falou do tempo, do trabalho e, antes de desligar, disse: “Achei o forro.”', G, { p: k })), 'good'); return; } }
  if (m && !m.e && G.year - m.y >= 3 && G.year - m.y <= 18 && imig(G) && IT[m.it] && B.chance(0.2)) { B.cor({ k: 'ex_canto', p: 4, fn: () => { m.e = 1; return X.livre(IT[m.it][2]); } }); return; }
  if (!X.fora(G) && !imig(G)) return;
  if (!imig(G) || G.me.age < 14 || !B.chance(0.6)) return;
  const a = aqui(G), L = s.i || (s.i = []);
  const I = IM.map((x, i) => i).filter(i => { const x = IM[i]; return a >= x[0] && a <= x[1] && !L.includes(i) && (x[3] !== O || outraLingua(G)) && (x[3] !== MAE || la('mae').length) && (x[3] !== MAIS || a > G.me.age - a); });
  if (!I.length) return; const i = B.pick(I), b = X.nasceu(G);
  B.cor({ k: 'ex_im' + i, p: 4, fn: () => { L.push(i); return X.livre(X.enche(IM[i][2], G, { nola: TR().noP(b), prato: PRATO[b] || 'ensopado' })); } });
}, 61);
})();
