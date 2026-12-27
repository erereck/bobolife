/* BoboLife — Relíquias de família: objetos que atravessam gerações, cada um com a sua história */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const HL = B.sys.heirloom = {};
const esc = s => B.esc(s);
const UI = () => B.ui;

// ======================================================================
// estado: G.heir = [{ id, k, n, nl, a, icon, story:[linhas], gen, value, by, q, y0, giver? }]
//         G.heirTo = { idDaRelíquia: idDoFilho }   (testamento das relíquias)
//         G.heirOut = relíquias que estão com outros parentes (podem voltar)
//         G.heirGone = relíquias vendidas/perdidas (só lembrança)
// ======================================================================
const MAX = 6, MAXLINES = 16, VMIN = 30, VMAX = 80000;
const list = (G = B.G) => { if (!G) return []; if (!Array.isArray(G.heir)) G.heir = []; return G.heir; };
const outL = (G = B.G) => { if (!Array.isArray(G.heirOut)) G.heirOut = []; return G.heirOut; };
const gone = (G = B.G) => { if (!Array.isArray(G.heirGone)) G.heirGone = []; return G.heirGone; };
const will = (G = B.G) => { if (!G.heirTo || typeof G.heirTo !== 'object') G.heirTo = {}; return G.heirTo; };
const has = G => !!(G && Array.isArray(G.heir) && G.heir.length);
const free = G => !G.dead && !G.prison && !B.away();
HL.list = list; HL.has = has;

// ---------- gramática (a relíquia tem gênero: o relógio, a receita) ----------
// r.mb: relíquia criada pela própria vida atual ("o seu troféu"); no legado vira "o troféu de Adriana" (r.nl)
const ad = (r, m, f) => r.a === 'a' ? f : m;       // concordância com a relíquia
const the = r => r.mb ? `${r.a} ${ad(r, 'seu', 'sua')} ${r.mb}` : r.a + ' ' + r.nl; // o relógio de bolso do bisavô
const The = r => B.cap(the(r));
const de = r => 'd' + the(r);                      // do relógio
const em = r => 'n' + the(r);                      // no relógio
const pel = r => 'pel' + the(r);                   // pelo relógio
// para a história e os momentos (3ª pessoa): "Adriana decidiu que o troféu ia ficar na família"
const theS = r => r.a + ' ' + (r.mb || r.nl);
const emS = r => 'n' + theS(r);
const dele = r => ad(r, 'dele', 'dela');
// quando quem fez a relíquia é o dono que aparece no nome: "a vó Laura … na máquina de costura dela" (sem o "d" / "n" da frente)
const byOwn = r => {
  const by = String(r.by || ''), m = / d(?:o|a|e) (\S+)$/.exec(r.nl || ''); if (!m || r.mb) return null;
  const gB = /^(a|sua) /.test(by) ? 'f' : /^(o|seu) /.test(by) ? 'm' : null;
  if (!gB || !by.split(' ').includes(m[1])) return null;
  return `${r.a} ${r.nl.slice(0, m.index)} ${gB === 'f' ? 'dela' : 'dele'}`;
};
HL.the = the; HL.The = The;
const joinE = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const lcFirst = s => { s = String(s || ''); const w = s.split(' ')[0]; return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) && !/[A-ZÀ-Ý]/.test(w.slice(1)) ? s[0].toLowerCase() + s.slice(1) : s; };
const clampV = v => B.clamp(Math.round(v), VMIN, VMAX);
const pg = (p, m, f) => p && p.g === 'f' ? f : m;
const seuRel = p => `${pg(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${p.first}`; // "sua avó Maria"

// valor de venda: base (em reais de hoje) + 4% por linha de história (até 12)
const worth = r => Math.round(B.price((r.value || 0) * (1 + Math.min(12, Math.max(0, (r.story || []).length - 1)) * 0.04)));
HL.worth = worth;
const line = (r, txt, y) => {
  if (!r || !txt) return;
  if (!Array.isArray(r.story)) r.story = [];
  r.story.push(`${y ?? (B.G ? B.G.year : '')} · ${txt}`);
  while (r.story.length > MAXLINES) r.story.splice(1, 1); // guarda a origem e as mais recentes
};
HL.line = line;
// a mesma relíquia (ou a cópia dela, quando o popup volta de um save)
const relOf = (G, r) => r ? list(G).find(x => x === r || (r.id && x.id === r.id)) || null : null;
// a relíquia pode ter saído da família entre o popup aparecer e a escolha (outro evento do mesmo ano)
const live = fn => (G, c) => {
  if (c && c.r) { const cur = relOf(G, c.r); if (!cur) return { t: `${The(c.r)} já não estava mais com você. A vida seguiu.` }; c.r = cur; }
  return fn(G, c);
};
// o popup nem aparece se a relíquia saiu da família enquanto esperava na fila:
// a fila descarta popups cujo contexto tem alguém com alive === false (aqui, a própria relíquia)
const guardR = r => ({ id: 'hl_guard', get alive() { try { return !!relOf(B.G, r); } catch (e) { return false; } } });
const withGuard = setup => G => { const c = setup(G); if (c && c.r) c.hlg = guardR(c.r); return c; };
const pickR = (G, f) => { const L = list(G).filter(f || (() => true)); return L.length ? B.pickW(L, r => 1 / (1 + (r.story || []).length * 0.15)) : null; };
const famNpcs = () => B.npcs(['mae', 'pai', 'avo', 'irmao', 'filho', 'neto', 'tio', 'primo']).filter(p => !p.away);

// ======================================================================
// modelos de relíquia (primeira geração). {y} = ano relativo ao jogo
// q: frase que completa "…, que <q>"
// ======================================================================
const TPL = [
  { k: 'relogio', n: 'Relógio de bolso do bisavô', nl: 'relógio de bolso do bisavô', a: 'o', icon: '⌚', v: 2500,
    q: 'atrasa exatamente 7 minutos desde sempre', by: Y => `o bisavô ${Y.m}`,
    o: Y => `Comprado pelo bisavô ${Y.m} numa feira. Já veio atrasando 7 minutos.`,
    sec: [
      { t: 'dentro da tampa havia uma fotinho 3x4 de uma moça que, definitivamente, não era a bisavó.', s: 'Descoberta uma foto misteriosa dentro da tampa. A bisavó nunca soube.', v: 1.1 },
      { t: 'atrás do mostrador alguém gravou a frase "7 minutos foi o tempo que eu esperei por ela no baile". O atraso era de propósito.', s: 'Descoberta uma gravação atrás do mostrador: o atraso de 7 minutos era de propósito.', v: 1.3 }] },
  { k: 'anel', n: 'Anel da tataravó', nl: 'anel da tataravó', a: 'o', icon: '💍', v: 5000,
    q: 'tem uma pedrinha que a família prefere não mandar avaliar', by: Y => `a tataravó ${Y.f}`,
    o: Y => `Ganho pela tataravó ${Y.f} de um pretendente que ela recusou. O anel, ela aceitou.`,
    sec: [
      { t: 'por dentro do aro está gravado um nome que não é o do tataravô.', s: 'Descoberto um nome gravado por dentro do aro. Não era o do tataravô.', v: 1.1 },
      { t: 'um joalheiro olhou, olhou de novo e confirmou que a pedrinha é verdadeira. A família inteira passou a usar luva para segurar o anel.', s: 'Um joalheiro confirmou: a pedra é verdadeira.', v: 3 }] },
  { k: 'coxinha', n: 'Receita secreta da coxinha', nl: 'receita secreta da coxinha', a: 'a', icon: '📜', v: 1500,
    q: 'foi escrita a lápis num guardanapo e tem uma mancha de óleo bem em cima do ingrediente secreto', by: Y => `a bisavó ${Y.f}`,
    o: Y => `Inventada pela bisavó ${Y.f} numa festa de aniversário em que faltou empada.`,
    sec: [
      { t: 'contra a luz, dá para ler o ingrediente secreto debaixo da mancha de óleo. É "amor". E, logo abaixo, "e uma colher de requeijão".', s: 'Revelado o ingrediente secreto: amor (e uma colher de requeijão).', v: 1.4 },
      { t: 'no verso do guardanapo havia uma segunda receita, a do molho. A família passou décadas comendo coxinha sem o molho certo.', s: 'Descoberta, no verso, a receita do molho. Décadas de coxinha incompleta.', v: 1.5 }] },
  { k: 'caderno', n: 'Caderno de receitas da vó', nl: 'caderno de receitas da vó', a: 'o', icon: '📒', v: 600,
    q: 'é cheio de instruções como "sal: o suficiente" e "forno: até ficar bom"', by: Y => `a vó ${Y.f}`,
    o: Y => `Começado pela vó ${Y.f} com a receita do pudim, que ocupa três páginas e tem uma mancha de calda.`,
    sec: [
      { t: 'entre duas páginas grudadas estava a receita do bolo que ganhou o concurso da paróquia, com um "não mostrar pra Dona Cida" sublinhado.', s: 'Achada, entre páginas grudadas, a receita do bolo campeão da paróquia.', v: 1.3 },
      { t: 'a última página tem a lista de quem nunca devolveu as vasilhas emprestadas. Metade da família está nela.', s: 'Descoberta a lista de quem nunca devolveu vasilha. Metade da família estava nela.', v: 1.2 }] },
  { k: 'violao', n: 'Violão autografado por ninguém famoso', nl: 'violão autografado por ninguém famoso', a: 'o', icon: '🎸', v: 1200, useY: true,
    q: 'foi assinado por um tal de Zeca, que tocou num bar em {y} e nunca mais foi visto', by: Y => `o avô ${Y.m}`,
    o: Y => `Autografado num bar por um tal de Zeca. O avô ${Y.m} jurava que ele ia ficar famoso.`,
    sec: [
      { t: 'dentro do bojo havia uma letra de música inteira, escrita pelo tal Zeca. É boa. É muito boa.', s: 'Encontrada dentro do bojo uma música inédita do tal Zeca.', v: 1.6 },
      { t: 'uma pesquisa revelou que o tal Zeca virou dentista e nunca mais tocou. Mas lembra do autógrafo com carinho.', s: 'Descoberto o paradeiro do tal Zeca: virou dentista.', v: 1.1 }] },
  { k: 'radio', n: 'Rádio que só pega uma estação', nl: 'rádio que só pega uma estação', a: 'o', icon: '📻', v: 900,
    q: 'só sintoniza a Rádio Bobo AM, de modão e previsão do tempo', by: Y => `o bisavô ${Y.m}`,
    o: Y => `Comprado pelo bisavô ${Y.m} para ouvir a final do campeonato. Desde então, só pega a Rádio Bobo AM.`,
    sec: [
      { t: 'no compartimento das pilhas havia um maço de notas enroladas num elástico e um bilhete escrito "pra uma emergência".', s: 'Achado no compartimento das pilhas um dinheirinho "pra uma emergência".', v: 1, m: 1500 },
      { t: 'um técnico abriu o aparelho e descobriu por que só pega uma estação: alguém soldou o botão de propósito.', s: 'Um técnico descobriu que o botão foi soldado de propósito.', v: 1.2 }] },
  { k: 'terco', n: 'Terço da bisavó', nl: 'terço da bisavó', a: 'o', icon: '📿', v: 700,
    q: 'já rezou por cinco vestibulares, três casamentos e duas Copas', by: Y => `a bisavó ${Y.f}`,
    o: Y => `Trazido pela bisavó ${Y.f} de uma romaria, na carroceria de um caminhão.`,
    sec: [
      { t: 'uma das contas se abre e guarda um papelzinho com o pedido "que meus netos tenham juízo". O pedido segue em análise.', s: 'Achado, dentro de uma conta, o pedido da bisavó: "que meus netos tenham juízo".', v: 1.2 },
      { t: 'cada conta tem um risquinho feito a canivete. A família concluiu que são as promessas atendidas. São muitas.', s: 'Descobertos risquinhos em cada conta, um por promessa atendida.', v: 1.2 }] },
  { k: 'espada', n: 'Espada de plástico do Carnaval de {y}', nl: 'espada de plástico do Carnaval de {y}', a: 'a', icon: '⚔️', v: 150, useY: true,
    q: 'era do bloco "Piratas do Bobo" e tem um adesivo de caveira meio descolado', by: Y => `o avô ${Y.m}`,
    o: Y => `Usada pelo avô ${Y.m} no bloco "Piratas do Bobo". Ele ganhou o concurso de fantasia (era o único inscrito).`,
    sec: [
      { t: 'dentro do cabo oco havia um bilhete de amor assinado só com "a colombina do bloco".', s: 'Achado no cabo um bilhete de amor da "colombina do bloco".', v: 1.5 },
      { t: 'um colecionador de Carnaval identificou: é de um lote raríssimo, recolhido porque a lâmina "parecia afiada demais". Era de plástico mole.', s: 'Identificada como peça rara de um lote recolhido do Carnaval.', v: 4 }] },
  { k: 'costura', n: 'Máquina de costura da vó', nl: 'máquina de costura da vó', a: 'a', icon: '🧵', v: 2000,
    q: 'fez três vestidos de noiva e incontáveis barras de calça', by: Y => `a vó ${Y.f}`,
    o: Y => `Comprada pela vó ${Y.f} em 24 prestações, pagas com barra de calça da vizinhança.`,
    sec: [
      { t: 'na gavetinha de linhas, debaixo dos carretéis, estava o molde do primeiro vestido de noiva da família.', s: 'Achado na gavetinha o molde do primeiro vestido de noiva da família.', v: 1.2 },
      { t: 'um técnico disse que ela funciona melhor que as novas. A vizinhança voltou a trazer calça para fazer barra.', s: 'Voltou a funcionar, e a vizinhança voltou a trazer calça para fazer barra.', v: 1.3 }] },
  { k: 'panela', n: 'Panela de ferro da família', nl: 'panela de ferro da família', a: 'a', icon: '🍲', v: 500,
    q: 'já fez feijoada para 40 pessoas e nunca viu detergente', by: Y => `a bisavó ${Y.f}`,
    o: Y => `Fundida, segundo a lenda, a partir do portão velho da casa da bisavó ${Y.f}.`,
    sec: [
      { t: 'no fundo, debaixo de décadas de tempero, está gravado o nome da fundição e um ano bem mais antigo do que todos achavam.', s: 'Descoberto no fundo um ano de fabricação bem mais antigo do que se pensava.', v: 2 },
      { t: 'um teste às cegas no almoço de domingo confirmou que o feijão só fica bom nela. Ninguém quis repetir o teste.', s: 'Um teste às cegas confirmou: o feijão só fica bom nela.', v: 1.1 }] },
  { k: 'foto', n: 'Foto emoldurada da família em {y}', nl: 'foto emoldurada da família em {y}', a: 'a', icon: '🖼️', v: 200, useY: true,
    q: 'mostra a família inteira olhando para o lado errado e um tio de olho fechado', by: Y => `a bisavó ${Y.f}`,
    o: Y => `Tirada na frente da casa da bisavó ${Y.f} por um fotógrafo que espirrou na hora do clique.`,
    sec: [
      { t: 'atrás da foto, a bisavó escreveu o nome de cada pessoa. Inclusive o de uma que ninguém da família reconhece.', s: 'Descobertos, no verso, os nomes de todos. Um deles ninguém reconhece.', v: 1.3 },
      { t: 'ampliando a foto, dá para ver lá no fundo um carro idêntico ao que o tio jura que nunca teve.', s: 'Ampliada, revelou ao fundo o carro que o tio jura que nunca teve.', v: 1.1 }] },
  { k: 'chapeu', n: 'Chapéu de palha do avô', nl: 'chapéu de palha do avô', a: 'o', icon: '👒', v: 250,
    q: 'já viu mais Festa Junina do que qualquer quadrilha', by: Y => `o avô ${Y.m}`,
    o: Y => `Usado pelo avô ${Y.m} em todas as quadrilhas da cidade, sempre no papel de noivo.`,
    sec: [
      { t: 'na fita de dentro está anotado, a caneta, o placar de todas as quadrilhas que o avô venceu. E de uma que ele perdeu "roubado".', s: 'Achado na fita de dentro o placar das quadrilhas que o avô venceu.', v: 1.2 },
      { t: 'escondido na copa havia um bilhete pedindo para devolver o chapéu "ao noivo da quadrilha". Sem endereço.', s: 'Encontrado na copa um bilhete pedindo para devolver "ao noivo da quadrilha".', v: 1.1 }] },
  { k: 'moeda', n: 'Moeda antiga do avô', nl: 'moeda antiga do avô', a: 'a', icon: '💰', v: 3000,
    q: 'o avô jurava que valia uma fortuna (e guardava dentro de uma meia)', by: Y => `o avô ${Y.m}`,
    o: Y => `Achada pelo avô ${Y.m} num troco de padaria. Ele nunca mais a gastou.`,
    sec: [
      { t: 'um numismata examinou com lupa e disse "erro de cunhagem". Pela primeira vez, a família torceu por um erro.', s: 'Um numismata confirmou: erro de cunhagem. Valorizou.', v: 3 },
      { t: 'um numismata disse que ela vale exatamente o que está escrito nela. O avô, se estivesse aqui, discordaria.', s: 'Um numismata disse que vale o que está escrito nela. O avô discordaria.', v: 0.4 }] },
  { k: 'bule', n: 'Bule de porcelana da bisavó', nl: 'bule de porcelana da bisavó', a: 'o', icon: '☕', v: 1800,
    q: 'tem uma rachadura que "dá personalidade" e só sai do armário em dia de visita', by: Y => `a bisavó ${Y.f}`,
    o: Y => `Presente de casamento da bisavó ${Y.f}. Foi usado uma única vez, porque "é para visita".`,
    sec: [
      { t: 'embaixo, quase apagado, está o selo de uma fábrica de porcelana que fechou há mais de um século.', s: 'Identificado o selo de uma fábrica centenária.', v: 2.2 },
      { t: 'dentro da tampa havia uma folhinha seca de erva-cidreira guardada há décadas. Ainda tinha cheiro.', s: 'Achada dentro da tampa uma folhinha de erva-cidreira guardada há décadas.', v: 1.1 }] },
  { k: 'lps', n: 'Coleção de discos de vinil do avô', nl: 'coleção de discos de vinil do avô', a: 'a', icon: '💿', v: 2200,
    q: 'tem um disco riscado que pula sempre no refrão', by: Y => `o avô ${Y.m}`,
    o: Y => `Começada pelo avô ${Y.m} com um disco de bolero comprado para impressionar a vó.`,
    sec: [
      { t: 'dentro de uma capa de bolero havia outro disco, uma gravação caseira do avô cantando para a vó.', s: 'Achada dentro de uma capa a gravação caseira do avô cantando para a vó.', v: 1.4 },
      { t: 'um dos discos é uma prensagem raríssima. Justamente o riscado.', s: 'Descoberto que o disco riscado é uma prensagem rara.', v: 2.5 }] }
];
HL.TPL = TPL;
// segredos de relíquias criadas pelas próprias vidas
const OWN_SEC = [
  { t: 'havia anos, um bilhete dobrado escondido ali dizia "Se você está lendo isso, tira a poeira de vez em quando".', s: 'Achado um bilhete pedindo para tirarem a poeira de vez em quando.', v: 1.1 },
  { t: 'atrás, colada com durex, havia uma foto antiga da família inteira fazendo careta.', s: 'Achada uma foto antiga da família inteira fazendo careta.', v: 1.1 },
  { t: 'num cantinho, alguém riscou a data de um dia feliz que ninguém mais lembra qual foi. A família passou o almoço inteiro tentando adivinhar.', s: 'Descoberta uma data riscada num cantinho. Ninguém lembra o que aconteceu nesse dia.', v: 1.2 }
];

// cria uma relíquia a partir de um modelo (ainda não entra na lista)
const mk = (tpl, G) => {
  // anos relativos ao nascimento de quem recebe (juventude dos avós; origem bem mais antiga)
  const by = G.birthYear || G.year;
  const Y = { m: B.firstName('m', G.country), f: B.firstName('f', G.country), y: by - B.rand(22, 40), y0: by - B.rand(55, 90) };
  const sub = s => String(s).replace(/\{y\}/g, Y.y);
  const y0 = tpl.useY ? Y.y : Y.y0;
  const r = { id: 'hl' + B.uid(), k: tpl.k, n: sub(tpl.n), nl: sub(tpl.nl), a: tpl.a, icon: tpl.icon, value: clampV(tpl.v * B.randf(0.8, 1.25)), gen: G.gen || 1, by: sub(tpl.by(Y)), q: sub(tpl.q), y0, story: [] };
  line(r, sub(tpl.o(Y)), y0);
  return r;
};
// modelo de uma relíquia que saiu da família (saves antigos não guardavam o k: compara pelo nome)
const goneK = x => x.k || (TPL.find(t => x.n && x.n.startsWith(t.n.split(' {y}')[0])) || {}).k || null;
const pickTpl = G => {
  const own = new Set(list(G).map(r => r.k).concat(outL(G).map(r => r.k)));
  const ok = TPL.filter(t => !own.has(t.k)), fresh = ok.filter(t => !gone(G).some(x => goneK(x) === t.k)); // vendida não volta como "presente de gerações"
  return B.pick(fresh.length ? fresh : ok.length ? ok : TPL);
};
const give = (G, r, txt, giver) => { if (giver) r.giver = giver.id; line(r, txt, G.year); list(G).push(r); if (!G.flags.hl_got) G.flags.hl_got = 'sim'; return r; };
HL.mk = mk; HL.give = give;

// ======================================================================
// relíquias criadas pela vida (troféu, medalha, disco de ouro, carro antigo...)
// legacy=true: chamada no legado, com o estado da vida que terminou
// ======================================================================
HL.cands = (G, legacy) => {
  const me = G.me, F = me.first, gg = (m, f) => (me.g === 'f' ? f : m), c = G.career || {}, fl = G.flags || {}, out = [];
  // b: o nome sem o dono, para a vida atual ("seu troféu"); o nome com o dono (nl) fica para as próximas gerações
  const suf = ' de ' + F;
  const add = (score, o) => out.push(Object.assign({ score, y: G.year, b: o.nl && o.nl.endsWith(suf) ? o.nl.slice(0, -suf.length) : o.nl }, o));
  const ms = G.moments || [];
  const mFind = re => ms.slice().reverse().find(m => m && re.test(m.t || ''));
  const gold = mFind(/^Bodas de ouro/);
  // as alianças são do casal: em vida, só viram relíquia depois que o par partiu
  const goldW = gold && (/^Bodas de ouro com (.+)$/.exec(gold.t) || [])[1];
  const goldP = goldW ? (G.npcs || []).find(p => p.first === goldW && ['conjuge', 'ex', 'excon'].includes(p.rel)) || (G.npcs || []).find(p => p.first === goldW) : null;
  if (gold && (legacy || !(goldP && goldP.alive))) { const two = goldW ? `${F} e ${goldW}` : F; add(70, { n: `Par de alianças das bodas de ouro de ${two}`, nl: `par de alianças das bodas de ouro de ${two}`, b: 'par de alianças das bodas de ouro', a: 'o', icon: '💍', v: 3000, y: gold.year, q: 'gira no dedo de quem casa na família, para dar sorte', line: `${goldW ? two + ' comemoraram' : F + ' comemorou'} bodas de ouro. As alianças, gastas de tanto girar no dedo, viraram relíquia.` }); }
  const TRO = [['🏆', 60, 'Troféu', 'o', 1500], ['🥇', 65, 'Medalha', 'a', 2500], ['🏅', 50, 'Medalha', 'a', 800], ['🎖️', 55, 'Medalha', 'a', 1200]];
  for (const [ic, sc, nm, a, v] of TRO) {
    const m = ms.slice().reverse().find(x => x && x.icon === ic && x.t && !/^(Viu |Desfilou|Bodas|Concluiu o desafio)/.test(x.t));
    if (m) add(sc, { n: `${nm} de ${F}`, nl: `${nm.toLowerCase()} de ${F}`, a, icon: ic, v, y: m.year, q: 'fica no lugar mais visível da estante, onde ninguém pode deixar de ver', line: `${m.t}${/[.!?]$/.test(m.t) ? '' : '.'} ${a === 'a' ? 'A medalha' : 'O troféu'} foi direto para a estante.` });
  }
  if (c.music && c.music.hits >= 1) add(80, { n: `Disco de ouro de ${F}`, nl: `disco de ouro de ${F}`, a: 'o', icon: '📀', v: 15000, y: c.music.hitYear || G.year, q: 'brilha na parede da sala, ao lado do quadro da Santa Ceia', line: `${F} ganhou um disco de ouro e pendurou na sala, ao lado do quadro da Santa Ceia.` });
  if (c.fb && c.fb.ballon) { const m = mFind(/Bola de Ouro/); add(95, { n: `Bola de Ouro de ${F}`, nl: `Bola de Ouro de ${F}`, a: 'a', icon: '⚽', v: 40000, y: m ? m.year : G.year, q: 'já foi polida por gerações de mães orgulhosas', line: `${F} foi ${gg('eleito o melhor jogador', 'eleita a melhor jogadora')} do mundo. A mãe tirava o pó da Bola de Ouro todo santo dia.` }); }
  if (fl.worldCup) add(97, { n: `Medalha de ${gg('campeão', 'campeã')} do mundo de ${F}`, nl: `medalha de ${gg('campeão', 'campeã')} do mundo de ${F}`, a: 'a', icon: '🏅', v: 30000, q: 'ainda faz qualquer visita chorar ao som do hino', line: `${F} foi ${gg('campeão', 'campeã')} do mundo e dormiu com a medalha no pescoço por uma semana.` });
  if (G.tube && (G.tube.plaque || 0) >= 1) add(55, { n: `Placa do BoboTube de ${F}`, nl: `placa do BoboTube de ${F}`, a: 'a', icon: '▶️', v: 2500, q: 'ficou pendurada meio torta na parede por anos', line: `${F} recebeu a placa do BoboTube e pendurou meio torta na parede do quarto.` });
  if (fl.space) add(60, { n: `Emblema da viagem espacial de ${F}`, nl: `emblema da viagem espacial de ${F}`, a: 'o', icon: '🚀', v: 5000, q: 'ainda tem cheiro de nave (segundo a família)', line: `${F} foi ao espaço e voltou com este emblema costurado na roupa. E com saudade de feijão.` });
  if (G.royal && (G.royal.wasMon || G.royal.st === 'monarch')) add(75, { n: `Cetro de reserva de ${F}`, nl: `cetro de reserva de ${F}`, a: 'o', icon: '👑', v: 20000, q: 'ficava atrás da porta do palácio, para emergências', line: `${F} reinou na Bobônia e guardou de lembrança o cetro de reserva, aquele que ficava atrás da porta.` });
  if ((G.edu && G.edu.level || 0) >= 6) add(35, { n: `Diploma de doutorado de ${F}`, nl: `diploma de doutorado de ${F}`, a: 'o', icon: '📜', v: 150, q: 'tem uma moldura dourada comprada na feira', line: `${F} virou ${gg('doutor', 'doutora')} e emoldurou o diploma com uma moldura dourada da feira.` });
  if (legacy) {
    const car = (G.assets || []).find(a => a && a.kind === 'carro' && a.name && a.bought != null && me.age - a.bought >= 20);
    if (car) { const yrs = me.age - car.bought; add(48, { n: `${car.name} de ${F}`, nl: `${lcFirst(car.name)} de ${F}`, a: 'o', icon: '🚗', v: B.clamp(Math.round((car.value || 0) / (G.cpi || 1)), 3000, VMAX), y: G.year - yrs, q: `tem ${yrs} anos de estrada e nunca viu ninguém comer dentro dele`, line: `${F} comprou este carro e dirigiu por ${yrs} anos, sem nunca deixar ninguém comer dentro.` }); }
  } else if (me.age >= 50 && (G.npcs || []).some(p => p.rel === 'filho' || p.rel === 'neto')) {
    // relíquia modesta, só para quem tem para quem deixar
    add(10, { n: `Caneca favorita de ${F}`, nl: `caneca favorita de ${F}`, a: 'a', icon: '☕', v: 40, q: `diz "Melhor ${gg('pai', 'mãe')} do mundo", com as letras quase apagadas`, line: `A caneca favorita de ${F}, lascada na alça, serviu café por décadas sem reclamar.` });
  }
  return out.sort((a, b) => b.score - a.score);
};
const fromCand = (c, G) => {
  const r = { id: 'hl' + B.uid(), k: 'own', n: c.n, nl: c.nl, a: c.a, icon: c.icon, value: clampV(c.v), gen: G.gen || 1, by: B.name(G.me), q: c.q, y0: c.y, story: [] };
  line(r, c.line, c.y);
  return r;
};
HL.fromCand = fromCand;

// ======================================================================
// ações: vender, perder, contar a história, testamento
// ======================================================================
const famHit = (G, r, d) => { const fam = famNpcs(); fam.forEach(p => B.bond(p, -B.rand(d[0], d[1]))); const gv = r.giver ? B.npc(r.giver) : null; if (gv && gv.alive) B.bond(gv, -15); return gv && gv.alive ? gv : null; };
const removeR = (G, r) => { const L = list(G), i = L.indexOf(r); if (i < 0) return false; L.splice(i, 1); delete will(G)[r.id]; return true; };
HL.sell = (G, r, price, how) => {
  if (!removeR(G, r)) return null;
  B.money(price);
  gone(G).push({ n: r.n, icon: r.icon, how: how || 'Vendid' + r.a, y: G.year, k: r.k });
  const gv = famHit(G, r, [2, 6]);
  B.stat('karma', -1);
  B.memory(`Vendeu ${theS(r)}`, '💸');
  return gv;
};
const famReact = gv => gv
  ? `A notícia chegou ao grupo da família em 4 minutos. ${B.relName(gv)} ${gv.first} não respondeu seu "bom dia" por uma semana.`
  : B.pick(['A notícia chegou ao grupo da família em 4 minutos. Uma tia mandou um áudio de 9 minutos.', 'No Natal, alguém perguntou "cadê aquela relíquia?" e o pavê ficou com gosto de culpa.', 'A família não disse nada. No almoço de domingo, o seu prato veio sem farofa.']);
const lose = (G, r, how) => { if (!removeR(G, r)) return; gone(G).push({ n: r.n, icon: r.icon, how, y: G.year, k: r.k }); famHit(G, r, [1, 4]); B.stat('hap', -6); };

HL.sellAsk = async id => {
  const G = B.G, r = list(G).find(x => x.id === id);
  if (!r) return null;
  if (G.me.age < 18) return { t: 'Menor de idade não vende herança de família. Nem a pau.', icon: '🙅' };
  if (!free(G)) return { t: 'Daqui não dá para negociar relíquia nenhuma.', icon: '🚫' };
  const v = worth(r);
  if (!(await UI().confirm('Vender a relíquia?', `${The(r)} sai da família para sempre por ${B.fmt(v)}. A família vai lembrar disso em todo Natal.`, 'Vender', 'Cancelar', r.icon))) return null;
  const gv = HL.sell(G, r, v, `Vendid${r.a} por ${B.fmt(v)}`);
  try { UI().back(); } catch (e) { }
  return { t: `Você vendeu ${the(r)} por ${B.fmt(v)}. ${famReact(gv)}`, icon: '💸' };
};

const LISTEN_R = ['prestou atenção até o cafezinho', 'pediu para ouvir de novo', 'perguntou se dava para vender', 'dormiu na metade, mas jura que ouviu tudo', 'contou no recreio, com muito exagero', 'corrigiu a história no meio, com o dedo levantado'];
HL.tell = id => {
  const G = B.G, r = list(G).find(x => x.id === id);
  if (!r) return null;
  if (!B.limit('hl_tell', 1)) return { t: 'Você já contou essa história este ano. Até o papagaio do vizinho já sabe de cor.', icon: '📖' };
  const pool = B.npcs(['filho', 'neto', 'conjuge', 'namorado', 'noivo', 'irmao', 'melhoramigo', 'amigo', 'sobrinho']).filter(p => p.age >= 4 && !p.away);
  const p = B.pick(pool);
  B.stat('hap', 2);
  if (!p) return { t: `Você contou a história ${de(r)} para o espelho. O espelho adorou.`, icon: r.icon };
  B.bond(p, 3);
  const rx = B.pick(LISTEN_R);
  if (B.chance(0.35)) line(r, `${G.me.first} contou a história para ${p.first}, que ${rx}.`);
  return { t: `Você contou a história ${de(r)} para ${p.first}, que ${rx}.`, icon: r.icon };
};

// ======================================================================
// telas
// ======================================================================
const subOf = (G, r) => {
  const n = (r.story || []).length, h = will(G)[r.id] ? B.npc(will(G)[r.id]) : null;
  return `Desde ${r.y0 || '?'} · ${n === 1 ? '1 história' : n + ' histórias'}${h && h.alive ? ' · fica para ' + h.first : ''}`;
};
HL.view = () => {
  const G = B.G, L = list(G);
  const items = [{ note: esc('Objetos que passam de mão em mão, de geração em geração. Cada um carrega uma história, e às vezes um defeito de fábrica.') }];
  if (!L.length) items.push({ empty: 'Nenhuma relíquia com você agora.' });
  for (const r of L) items.push({ icon: r.icon, t: r.n, s: subOf(G, r), r: B.fmt(worth(r)), go: true, fn: () => UI().push(() => HL.viewOne(r.id)) });
  const out = (G.heirOut || []).map(r => ({ r, p: B.npc(r.holder) })).filter(x => x.p && x.p.alive);
  if (out.length) items.push({ h: 'Com outros parentes' }, ...out.map(x => ({ icon: x.r.icon, t: x.r.n, s: `Está com ${seuRel(x.p)}`, dis: true })));
  const gn = G.heirGone || [];
  if (gn.length) items.push({ h: 'Saíram da família' }, ...gn.slice(-6).reverse().map(x => ({ icon: x.icon, t: x.n, s: `${x.how} · ${x.y}`, dis: true })));
  return { title: 'Relíquias de família', items };
};
HL.viewOne = id => {
  const G = B.G, r = list(G).find(x => x.id === id);
  if (!r) return { title: 'Relíquia', items: [{ empty: 'Essa relíquia não está mais com você.' }] };
  const h = will(G)[r.id] ? B.npc(will(G)[r.id]) : null;
  const story = (r.story || []).map(l => { const i = l.indexOf(' · '); return `<li>${i > 0 ? `<b>${esc(l.slice(0, i))}</b><span>${esc(l.slice(i + 3))}</span>` : `<span>${esc(l)}</span>`}</li>`; }).join('');
  const top = `<div class="hl-card"><div class="hl-ic">${esc(r.icon)}</div><div><h4>${esc(r.n)}</h4><p>${esc(r.q ? B.cap(r.q) + '.' : '')}</p><p class="hl-meta">Valor estimado: <b>${esc(B.fmt(worth(r)))}</b>${h && h.alive ? ` · Fica para ${esc(h.first)}` : ''}</p></div></div><h5 class="hl-h">A história ${esc(de(r))}</h5><ol class="hl-story">${story}</ol>`;
  const items = [];
  const a = G.me.age;
  if (a >= 6) items.push({ icon: '📖', t: 'Contar a história', s: 'Para quem quiser ouvir (e para quem não quiser)', fn: () => UI().act(() => HL.tell(r.id)) });
  if (a >= 18 && B.kids().length) items.push({ icon: '📝', t: 'Deixar para…', s: h && h.alive ? 'Hoje: ' + h.first : 'Escolha qual filho herda esta relíquia', go: true, fn: () => UI().push(() => HL.viewWill(r.id)) });
  if (a >= 18 && free(G)) items.push({ icon: '💰', t: 'Vender', s: 'Encerra a história dela na família', r: B.fmt(worth(r)), fn: () => UI().act(() => HL.sellAsk(r.id)) });
  return { title: r.n, top, items };
};
HL.viewWill = id => {
  const G = B.G, r = list(G).find(x => x.id === id);
  if (!r) return { title: 'Testamento', items: [{ empty: 'Essa relíquia não está mais com você.' }] };
  const W = will(G), cur = W[r.id];
  const set = (v, msg) => { if (v) W[r.id] = v; else delete W[r.id]; UI().refresh(); UI().toast(msg, '📝'); };
  return {
    title: 'Quem fica com ' + (r.a === 'a' ? 'ela' : 'ele'),
    items: [
      { note: esc(`Escolha qual filho vai herdar ${the(r)}. Sem escolha, a relíquia fica com quem continuar a família. O testamento do dinheiro não muda.`) },
      { icon: '🌳', t: 'Quem continuar a família', s: 'Padrão', hot: !cur || !B.npc(cur) || !B.npc(cur).alive, fn: () => set(null, 'A relíquia fica com quem continuar a família') },
      ...B.kids().map(k => ({ av: k, t: B.name(k), s: `${B.relName(k)} · ${B.anos(k.age)}`, hot: cur === k.id, fn: () => set(k.id, `${The(r)} fica para ${k.first}`) }))
    ]
  };
};

// menus: na ficha e nos bens (só aparece se houver relíquias)
const menuSub = G => { const L = list(G); return L.length === 1 ? L[0].n : `${L.length} relíquias`; };
B.addMenu('me', { id: 'hl_me', order: 56, prison: true, cond: G => has(G), item: G => ({ icon: '🏺', t: 'Relíquias de família', s: menuSub(G), go: true, fn: () => UI().push(HL.view) }) });
B.addMenu('assets', { id: 'hl_assets', order: 85, cond: G => has(G), item: G => ({ icon: '🏺', t: 'Relíquias de família', s: menuSub(G), go: true, fn: () => UI().push(HL.view) }) });

// ======================================================================
// ciclo de vida: presente de nascimento e LEGADO
// ======================================================================
B.on('newLife', (G, legacy, old) => {
  if (!legacy) {
    if (B.chance(0.1)) {
      const r = mk(pickTpl(G), G);
      give(G, r, `Dad${r.a} de presente de nascimento a ${G.me.first}. Por enquanto, mora na gaveta da mãe.`);
      B.log(`🏺 Sua família te deu de presente de nascimento ${the(r)}, que passa de geração em geração. Por enquanto, ${ad(r, 'ele', 'ela')} mora na gaveta da sua mãe.`);
    }
    return;
  }
  if (!old || !old.me) return;
  try {
    const src = Array.isArray(old.heir) ? old.heir : [];
    const oldName = B.name(old.me);
    const kidOld = (old.npcs || []).find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
    const W = (old.heirTo && typeof old.heirTo === 'object') ? old.heirTo : {};
    const mine = [], sent = [];
    // quem fez a relíquia, visto por quem herda: "Giovanna Farias" → "sua mãe Giovanna" → "sua avó Giovanna" → "a saudosa Giovanna"
    const pais = `${pg(old.me, 'seu pai', 'sua mãe')} ${old.me.first}`;
    const reBy = by => typeof by !== 'string' ? by : by === oldName ? pais
      : by.replace(/^(o|a) (tataravô|tataravó|bisavô|bisavó|avô|avó|vô|vó) /, (m, a) => a === 'o' ? 'o saudoso ' : 'a saudosa ')
        .replace(/^(seu|sua) (avô|avó) /, (m, a) => a === 'seu' ? 'o saudoso ' : 'a saudosa ')
        .replace(/^(seu|sua) (pai|mãe) /, (m, a) => a === 'seu' ? 'seu avô ' : 'sua avó ');
    for (const r0 of src) {
      const r = JSON.parse(JSON.stringify(r0));
      delete r.giver; delete r.gd; delete r.mb;
      // "o avô Eduardo" não é avô de quem herda: vira "o saudoso Eduardo"
      r.by = reBy(r.by);
      const dest = W[r.id];
      const sib = dest && (!kidOld || dest !== kidOld.id) ? G.npcs.find(p => p.id === dest && p.alive && p.rel === 'irmao') : null;
      if (sib) { line(r, `Deixad${r.a} em testamento por ${oldName} para ${sib.first}.`, G.year); r.holder = sib.id; outL(G).push(r); sent.push([r, sib]); continue; }
      line(r, dest && kidOld && dest === kidOld.id ? `Deixad${r.a} em testamento por ${oldName} para ${G.me.first}, na geração ${G.gen}.` : `Herdad${r.a} de ${oldName} na geração ${G.gen}.`, G.year);
      mine.push(r);
    }
    // a vida que terminou pode deixar uma relíquia nova
    let made = null;
    if (!(old.flags && old.flags.hl_own) && mine.length < MAX && B.chance(0.55)) {
      const L = HL.cands(old, true).filter(x => x.score >= 45), c = L.find(x => !mine.some(r => String(r.nl || '').startsWith((x.b || x.nl) + ' de '))) || L.find(x => !/alianças/.test(x.nl));
      if (c) { made = fromCand(c, old); made.by = pais; line(made, `Guardad${made.a} pela família como lembrança de ${oldName}. Passou para ${G.me.first} na geração ${G.gen}.`, G.year); mine.push(made); }
    }
    G.heir = mine.slice(0, MAX + 2);
    G.heirTo = {};
    // o que saiu da família continua fora (não volta como "presente de gerações")
    if (Array.isArray(old.heirGone) && old.heirGone.length) G.heirGone = old.heirGone.slice(-12).map(x => Object.assign({}, x, { k: goneK(x) || undefined }));
    if (mine.length) G.flags.hl_got = 'heranca';
    const vel = mine.filter(r => r !== made); // a relíquia nova tem a linha dela
    if (vel.length) B.log(`🏺 Você herdou ${vel.length === 1 ? the(vel[0]) : vel.length + ' relíquias de família: ' + joinE(vel.map(the))}.`, 'good');
    if (made) B.log(`${vel.length ? '' : '🏺 '}A família decidiu guardar ${the(made)} como relíquia. Agora ${ad(made, 'ele', 'ela')} também faz parte da história.`);
    for (const [r, sib] of sent) B.log(`🏺 Pelo testamento, ${the(r)} ficou com ${pg(sib, 'seu irmão', 'sua irmã')} ${sib.first}.`);
  } catch (e) { console.error('heirloom legado', e); }
}, 60);

// quem deu a relíquia faleceu: a história ganha uma linha
B.on('afterYear', G => {
  if (!G || G.dead || !Array.isArray(G.heir)) return;
  for (const r of G.heir) {
    if (!r.giver || r.gd) continue;
    const p = G.npcs.find(x => x.id === r.giver);
    if (p && !p.alive) { r.gd = true; line(r, `${B.relName(p)} ${p.first}, que ${ad(r, 'o', 'a')} entregou, partiu. ${B.cap(theS(r))} ficou ainda mais precios${r.a}.`); }
  }
}, 70);

// ======================================================================
// eventos
// ======================================================================
const ev = d => B.ev(d);
const primoOf = G => B.shuffle(B.npcs('primo').filter(p => p.age >= 12 && !p.away))[0] || null;
// primo de sangue tem nome da terra da família, não do país onde você mora
const terraP = G => (G.flags && G.flags.tr_born) || G.country;
const realPrimo = (G, c) => c.p && !c.p.fake ? c.p : B.newNpc({ rel: 'primo', country: terraP(G), g: c.p.g, first: c.p.first, age: c.p.age, bond: B.rand(35, 65) });
const fakePrimo = G => { const g = B.chance(0.5) ? 'm' : 'f'; return { fake: true, g, first: B.freshName(g, terraP(G)), age: B.clamp(G.me.age + B.rand(-5, 6), 12, 95) }; };

// ---------- 1) ganhar a relíquia ----------
ev({
  id: 'hl_presente_avo', min: 6, max: 30, p: 0.04,
  cond: G => !has(G) && !G.flags.hl_got && free(G) && B.npcs('avo').some(p => p.bond >= 30),
  setup: G => { const a = B.shuffle(B.npcs('avo').filter(p => p.bond >= 30))[0]; return a ? { a, r: mk(pickTpl(G), G) } : null; },
  icon: '🏺', title: (G, c) => `O presente ${pg(c.a, 'do vô', 'da vó')}`,
  text: (G, c) => `${pg(c.a, 'Seu avô', 'Sua avó')} ${c.a.first} te chamou no quarto, abriu uma caixa de sapato forrada de jornal e tirou lá de dentro ${the(c.r)}, que ${c.r.q}. "Isso está na família há gerações. Agora é ${ad(c.r, 'seu', 'sua')}. Cuida bem."`,
  choices: [
    { t: 'Aceitar com as duas mãos', fx: (G, c) => { give(G, c.r, `Entregue ${pg(c.a, 'pelo avô', 'pela avó')} ${c.a.first} a ${G.me.first}, que tinha ${B.anos(G.me.age)}.`, c.a); B.bond(c.a, 8); B.stat('hap', 6); B.memory(`Recebeu ${pg(c.a, 'do avô', 'da avó')} ${c.a.first} ${the(c.r)}`, '🏺', c.a.id); return { t: `Você guardou ${the(c.r)} na gaveta como quem guarda um tesouro. Porque é. ${pg(c.a, 'Seu avô', 'Sua avó')} sorriu de um jeito que você nunca vai esquecer.`, c: 'good' }; } },
    { t: 'Perguntar quanto vale', fx: (G, c) => { give(G, c.r, `Entregue ${pg(c.a, 'pelo avô', 'pela avó')} ${c.a.first} a ${G.me.first}, que perguntou na hora quanto valia.`, c.a); B.bond(c.a, -4); B.stat('hap', 2); return `${c.a.first} respirou fundo: "Vale mais que dinheiro." Depois cochichou um valor. Era bem menos do que você imaginava.`; } },
    { t: 'Dizer que o primo merece mais', cond: G => G.me.age >= 10, fx: (G, c) => { const p = primoOf(G) || realPrimo(G, { p: fakePrimo(G) }); line(c.r, `Recusad${c.r.a} por ${G.me.first}, que achou que ${pg(p, 'o primo', 'a prima')} ${p.first} merecia mais.`); c.r.holder = p.id; outL(G).push(c.r); G.flags.hl_got = 'primo'; B.bond(c.a, -2); B.bond(p, 8); B.stat('karma', 2); return `Você disse que ${pg(p, 'o primo', 'a prima')} ${p.first} merecia mais. ${pg(c.a, 'Seu avô', 'Sua avó')} concordou rápido demais. ${The(c.r)} foi morar na casa ${pg(p, 'dele', 'dela')}.`; } }
  ]
});
ev({
  id: 'hl_presente_pais', min: 15, max: 45, p: 0.03,
  cond: G => !has(G) && !G.flags.hl_got && free(G) && !B.npcs('avo').length && B.parents().some(p => !p.away && p.bond >= 30),
  setup: G => { const p = B.shuffle(B.parents().filter(x => !x.away && x.bond >= 30))[0]; return p ? { p, r: mk(pickTpl(G), G) } : null; },
  icon: '🎁', dx: 'A relíquia agora é sua', title: 'Chegou a sua vez',
  text: (G, c) => `${pg(c.p, 'Seu pai', 'Sua mãe')} apareceu com uma caixinha embrulhada num pano de prato. "Isso foi da avó da minha avó antes de chegar em mim. Chegou a sua vez." Lá dentro estava ${the(c.r)}, que ${c.r.q}.`,
  choices: [
    { t: 'Prometer cuidar como se fosse ouro', fx: (G, c) => { give(G, c.r, `Entregue ${pg(c.p, 'pelo pai', 'pela mãe')}, ${c.p.first}, a ${G.me.first}, que prometeu cuidar como se fosse ouro.`, c.p); B.bond(c.p, 6); B.stat('hap', 5); B.memory(`Recebeu ${pg(c.p, 'do pai', 'da mãe')} ${the(c.r)}`, '🏺', c.p.id); return { t: `${c.p.first} te deu um abraço demorado. ${The(c.r)} ganhou lugar de honra no seu quarto.`, c: 'good' }; } },
    { t: 'Perguntar se não tinha um Pix no lugar', fx: (G, c) => { give(G, c.r, `Entregue ${pg(c.p, 'pelo pai', 'pela mãe')}, ${c.p.first}, a ${G.me.first}, que perguntou se não tinha um Pix no lugar.`, c.p); B.bond(c.p, -5); B.stat('hap', 1); return `${c.p.first} aumentou o rádio. Você ficou com ${the(c.r)} e com a fama de interesseir${B.o()}.`; } }
  ]
});
ev({
  id: 'hl_achado', min: 10, max: 50, p: 0.015,
  cond: G => !has(G) && !G.flags.hl_got && free(G) && B.allNpcs('avo').some(p => !p.alive),
  setup: G => { const a = B.pick(B.allNpcs('avo').filter(p => !p.alive)); return a ? { a, r: mk(pickTpl(G), G) } : null; },
  icon: '📦', title: 'Caixa no armário',
  fx: (G, c) => { give(G, c.r, `Encontrad${c.r.a} por ${G.me.first} numa caixa escrita "NÃO JOGAR FORA", na casa ${pg(c.a, 'do avô', 'da avó')} ${c.a.first}.`); B.stat('hap', 3); return `🏺 Numa caixa que veio da casa ${pg(c.a, 'do seu avô', 'da sua avó')} ${c.a.first}, escrita "NÃO JOGAR FORA", você achou ${the(c.r)}. Agora é relíquia da família, e é sua.`; }
});

// ---------- 2) a vida da relíquia ----------
ev({
  id: 'hl_avaliacao', min: 18, max: 95, p: 0.035,
  cond: G => has(G) && free(G) && list(G).some(r => !r.ap),
  setup: withGuard(G => { const r = pickR(G, x => !x.ap); return r ? { r } : null; }),
  icon: '🔍', dx: 'A avaliação da relíquia', title: 'Antiguidades & Bobagens',
  text: (G, c) => `O programa de TV "Antiguidades & Bobagens" montou uma tenda na praça ${B.deCid(G.city)}, e a fila dava a volta no quarteirão, todo mundo com uma relíquia debaixo do braço. Você vai levar ${the(c.r)}?`,
  choices: [
    { t: 'Levar e encarar a fila', fx: live((G, c) => {
      const r = c.r; r.ap = true;
      const m = B.pickW([{ m: 0.3, w: 2 }, { m: 1, w: 3 }, { m: 1.8, w: 2.5 }, { m: 3.5, w: B.trait('sortudo') ? 2 : 1 }]).m;
      r.value = clampV(r.value * m);
      const v = worth(r);
      if (m >= 3) { line(r, `Avaliad${r.a} no Antiguidades & Bobagens em ${B.fmt(v)}. O especialista tirou os óculos e disse "uau".`); B.stat('hap', 8); if (B.chance(0.5)) B.fame(1); return { t: `O especialista examinou ${the(r)}, tirou os óculos e disse "uau" em rede nacional. Avaliação: ${B.fmt(v)}. Sua família assistiu à reprise onze vezes.`, c: 'good' }; }
      if (m > 1) { line(r, `Avaliad${r.a} no Antiguidades & Bobagens em ${B.fmt(v)}.`); B.stat('hap', 4); return { t: `Avaliação: ${B.fmt(v)}! Nada de ficar ric${B.o()}, mas você saiu de lá andando mais devagar, que nem gente importante.`, c: 'good' }; }
      if (m === 1) { line(r, `Avaliad${r.a} no Antiguidades & Bobagens: "vale o que vale", disse o especialista.`); return `O especialista disse que ${the(r)} "vale o que vale" (${B.fmt(v)}) e chamou o próximo. Três horas de fila por uma frase de biscoito da sorte.`; }
      line(r, `Avaliad${r.a} no Antiguidades & Bobagens como "réplica de fábrica". A família finge que não ouviu.`); B.stat('hap', -4);
      return { t: `"Réplica de fábrica", disse o especialista, ao vivo. Valor: ${B.fmt(v)}. ${B.cap(B.tia())} mandou no grupo que o programa "é comprado".`, c: 'bad' };
    }) },
    { t: 'Mandar só uma foto pelo zap do programa', fx: live((G, c) => { c.r.ap = true; line(c.r, 'Uma foto foi mandada ao Antiguidades & Bobagens. Responderam com um emoji de joinha.'); return 'A produção respondeu com um emoji de joinha. Até hoje a família debate o que isso significa.'; }) },
    { t: 'Não: o valor é sentimental', fx: live((G, c) => { B.stat('hap', 2); line(c.r, `${G.me.first} se recusou a levar ao Antiguidades & Bobagens: "o valor é sentimental".`); return `Você ficou em casa. ${The(c.r)} continua valendo exatamente o mesmo: tudo.`; }) }
  ]
});
ev({
  id: 'hl_mudanca', min: 18, max: 85, p: 0.08,
  cond: G => has(G) && free(G) && !!(G.hm && G.hm.movedY != null && G.hm.movedY >= G.year - 1), // só logo depois de uma mudança de verdade
  setup: withGuard(G => { const r = pickR(G); return r ? { r } : null; }),
  icon: '📦', dx: 'A relíquia perdida na mudança', title: 'A caixa sumiu',
  text: (G, c) => `Dia de mudança. Entre 47 caixas escritas "DIVERSOS", você percebeu que a caixa com ${the(c.r)} não chegou à casa nova.`,
  choices: [
    { t: 'Correr atrás do caminhão', fx: live((G, c) => { B.stat('hea', -2); line(c.r, `Quase perdid${c.r.a} numa mudança. ${G.me.first} correu três quarteirões atrás do caminhão para resgatá-l${c.r.a}.`); return `Você correu três quarteirões atrás do caminhão, gritando. O motorista parou, achou a caixa e ainda pediu uma assinatura. ${The(c.r)} está salv${c.r.a}. Seus joelhos, nem tanto.`; }) },
    { t: 'Revirar todas as caixas', fx: live((G, c) => {
      if (B.chance(0.85)) { line(c.r, 'Sumiu numa mudança e reapareceu dentro de uma panela, na caixa da cozinha.'); return `Duas horas depois, ${the(c.r)} apareceu dentro de uma panela, na caixa da cozinha. Ninguém sabe como foi parar lá.`; }
      line(c.r, 'Sumiu numa mudança e só reapareceu meses depois, dentro de uma bota que ninguém usa.'); B.stat('hap', -2); return `Você revirou tudo e nada. Meses depois, ${the(c.r)} apareceu dentro de uma bota que ninguém usa. Que susto.`;
    }) },
    { t: 'Deixar pra lá: uma hora aparece', sub: 'arriscado', fx: live((G, c) => {
      if (B.chance(0.55)) { line(c.r, `Sumiu numa mudança e apareceu sozinh${c.r.a} um ano depois, atrás da geladeira.`); return `Um ano depois, ${the(c.r)} apareceu atrás da geladeira, como se nada tivesse acontecido. Relíquia tem dessas.`; }
      lose(G, c.r, `Perdid${c.r.a} numa mudança`); B.memory(`Perdeu ${theS(c.r)} numa mudança`, '💔');
      return { t: `${The(c.r)} nunca mais apareceu. A transportadora mandou um e-mail de desculpas com um cupom de 10%. A família ainda fala disso no Natal.`, c: 'bad' };
    }) }
  ]
});
ev({
  id: 'hl_comprador', min: 18, max: 95, p: 0.03,
  cond: G => has(G) && free(G),
  setup: withGuard(G => { const r = pickR(G); return r ? { r, v: Math.round(worth(r) * B.randf(1.3, 2)) } : null; }),
  icon: '🧐', title: 'Proposta de colecionador',
  text: (G, c) => `Um colecionador de bigode encerado bateu na sua porta. Ouviu falar ${de(c.r)} e ofereceu ${B.fmt(c.v)} à vista. "É pegar ou largar", disse, já deixando um cartão de visita.`,
  choices: [
    { t: (G, c) => `Vender por ${B.fmt(c.v)}`, fx: live((G, c) => { const gv = HL.sell(G, c.r, c.v, `Vendid${c.r.a} a um colecionador por ${B.fmt(c.v)}`); return `Negócio fechado: ${B.fmt(c.v)} na conta e ${the(c.r)} no banco de trás do carro do colecionador. ${famReact(gv)}`; }) },
    { t: 'Chorar no preço', fx: live((G, c) => {
      if (B.chance(B.trait('carismatico') ? 0.5 : 0.35)) { const v2 = Math.round(c.v * 1.4); const gv = HL.sell(G, c.r, v2, `Vendid${c.r.a} a um colecionador por ${B.fmt(v2)}`); return { t: `Ele alisou o bigode, pensou… e aceitou! ${B.fmt(v2)} ${pel(c.r)}. ${famReact(gv)}`, c: 'good' }; }
      line(c.r, `Um colecionador ofereceu ${B.fmt(c.v)}. ${G.me.first} chorou no preço, e ele foi embora resmungando.`);
      return `Ele alisou o bigode, disse "${B.g('o senhor', 'a senhora')} está delirando" e foi embora. ${The(c.r)} ficou, meio ofendid${c.r.a}.`;
    }) },
    { t: 'Não está à venda', fx: live((G, c) => { B.stat('hap', 3); famNpcs().forEach(p => B.bond(p, 1)); line(c.r, `${G.me.first} recusou ${B.fmt(c.v)} de um colecionador de bigode encerado.`); return 'Você fechou a porta com elegância. A família, quando soube, ficou orgulhosa (e um pouquinho triste pelo dinheiro).'; }) }
  ]
});
ev({
  id: 'hl_primo', min: 16, max: 90, p: 0.03,
  cond: G => has(G) && free(G),
  setup: withGuard(G => { const r = pickR(G, x => !x.mb); return r ? { r, p: primoOf(G) || fakePrimo(G) } : null; }),
  icon: '🤨', title: (G, c) => `${pg(c.p, 'O primo', 'A prima')} quer a relíquia`,
  text: (G, c) => `No almoço de família, ${pg(c.p, 'seu primo', 'sua prima')} ${c.p.first} jurou que a vó tinha prometido ${the(c.r)} para ${pg(c.p, 'ele', 'ela')}. "Tá até num áudio", disse, sem mostrar áudio nenhum.`,
  choices: [
    { t: 'Entregar e manter a paz', fx: live((G, c) => { const p = realPrimo(G, c); removeR(G, c.r); line(c.r, `Entregue ${pg(p, 'ao primo', 'à prima')} ${p.first}, que jurava ter um áudio da vó.`); c.r.holder = p.id; outL(G).push(c.r); B.stat('karma', 3); B.bond(p, 15); B.stat('hap', -4); return `Você entregou ${the(c.r)}. ${p.first} chorou, abraçou todo mundo e foi embora antes da sobremesa. A paz reinou por quase uma semana.`; }) },
    { t: 'Pedir para ouvir o áudio', fx: live((G, c) => {
      const p = realPrimo(G, c);
      if (B.chance(0.7)) { B.bond(p, -8); line(c.r, `${pg(p, 'O primo', 'A prima')} ${p.first} tentou reivindicar; o tal áudio nunca apareceu.`); return `${p.first} procurou o áudio no celular por 20 minutos, culpou a memória cheia e mudou de assunto. ${The(c.r)} continua com você.`; }
      B.bond(p, 3); B.stat('hap', 4); line(c.r, 'O tal áudio da vó existia, mas era a receita do pudim.');
      return { t: 'O áudio existia! Era a vó ditando a receita do pudim por 6 minutos. A família inteira ouviu em silêncio, chorou, e ninguém mais falou de relíquia.', c: 'good' };
    }) },
    { t: 'Propor guarda compartilhada', fx: live((G, c) => { const p = realPrimo(G, c); B.bond(p, 3); line(c.r, `Passou a ter guarda compartilhada: seis meses com ${G.me.first}, seis meses com ${p.first}. Na prática, ficou com ${G.me.first}.`); return `Ficou combinado: seis meses com cada um. ${p.first} nunca veio buscar. Você sabia que não viria.`; }) }
  ]
});
ev({
  id: 'hl_segredo', min: 10, max: 95, p: 0.035,
  cond: G => has(G) && free(G) && list(G).some(r => !r.sec),
  setup: withGuard(G => { const r = pickR(G, x => !x.sec); if (!r) return null; const t = TPL.find(x => x.k === r.k); return { r, s: B.pick(t ? t.sec : OWN_SEC) }; }),
  icon: '🔎', dx: 'O segredo da relíquia', title: 'Um segredo guardado',
  text: (G, c) => `Mexendo ${em(c.r)} com calma, pela primeira vez em anos, você descobriu um segredo: ${c.s.t}`,
  choices: [
    { t: 'Contar para a família toda', fx: live((G, c) => { c.r.sec = true; c.r.value = clampV(c.r.value * c.s.v); line(c.r, c.s.s); const m = c.s.m ? B.price(c.s.m) : 0; if (m) B.money(m); famNpcs().forEach(p => B.bond(p, 2)); B.stat('hap', 4); return { t: `O grupo da família explodiu: 214 mensagens em uma hora.${m ? ` E ainda sobraram ${B.fmt(m)} para você.` : ''} ${The(c.r)} ficou ainda mais especial.`, c: 'good' }; }) },
    { t: 'Guardar o segredo só para você', fx: live((G, c) => { c.r.sec = true; c.r.value = clampV(c.r.value * c.s.v); line(c.r, `${G.me.first} descobriu um segredo escondido ${emS(c.r)} e nunca contou a ninguém.`); const m = c.s.m ? B.price(c.s.m) : 0; if (m) B.money(m); B.stat('hap', 3); return `Você guardou o segredo. Às vezes, no almoço de domingo, você sorri sozinh${B.o()} e põe a culpa no pudim.`; }) }
  ]
});
// defeito que combina com o objeto (moeda não faz barulhinho)
const DMG = ['uma mancha nova', 'cara de quem não aguenta mais um ano'];
const MEC = ['um barulhinho estranho', 'uma peça solta que ninguém sabe de onde veio'];
const DMG_K = { relogio: MEC, radio: MEC, costura: MEC, violao: ['um barulhinho estranho', 'uma corda frouxa que ninguém consegue afinar'], espada: ['uma rachadura nova', 'uma peça solta que ninguém sabe de onde veio'],
  bule: ['uma rachadura nova', 'a tampa meio bamba'], panela: ['uma rachadura nova', 'uma ferrugem suspeita'], foto: ['uma rachadura no vidro da moldura', 'a moldura meio torta'], lps: ['um risco novo (além do de sempre)', 'uma capa descolando'],
  anel: ['uma pedrinha frouxa', 'um arranhão novo'], terco: ['uma conta solta', 'o fio meio frouxo'], chapeu: ['um furo novo na aba', 'a fita descosturada'], moeda: ['um tom esverdeado suspeito', 'um arranhão novo'],
  coxinha: ['um rasgadinho novo', 'uma orelha nova na dobra'], caderno: ['uma página solta', 'uma orelha nova na capa'] };
const dmgOf = r => B.pick((DMG_K[r.k] || (r.icon === '📜' ? ['uma orelha nova no canto'] : ['uma rachadura nova', 'um arranhão novo'])).concat(DMG));
ev({
  id: 'hl_conserto', min: 14, max: 95, p: 0.03,
  cond: G => has(G) && free(G),
  setup: withGuard(G => { const r = pickR(G); return r ? { r, d: dmgOf(r), cost: B.price(B.rand(3, 15) * 100) } : null; }),
  icon: '🔧', dx: 'O conserto da relíquia', title: 'Deu defeito',
  text: (G, c) => `${The(c.r)} amanheceu com ${c.d}. Quando a relíquia adoece, a família dorme mal.`,
  choices: [
    { t: (G, c) => `Levar ao Seu Bené, o restaurador (${B.fmt(c.cost)})`, fx: live((G, c) => {
      if (!B.pay(c.cost)) return { t: `O Seu Bené cobra ${B.fmt(c.cost)} e você não tinha. Fica para o ano que vem, e ${the(c.r)} segue com ${c.d}.`, c: 'bad' };
      c.r.value = clampV(c.r.value * 1.15); line(c.r, `Restaurad${c.r.a} pelo Seu Bené, que cobrou caro e devolveu brilhando.`); B.stat('hap', 3);
      return { t: `O Seu Bené passou uma semana debruçado ${em(c.r)}, devolveu brilhando e ainda contou a história de cada arranhão. Valeu cada centavo (quase).`, c: 'good' };
    }) },
    { t: 'Consertar com fita prata', fx: live((G, c) => { c.r.value = clampV(c.r.value * 0.85); line(c.r, `Consertad${c.r.a} por ${G.me.first} com fita prata. Ficou fei${c.r.a}, mas firme.`); return `Fita prata, cola de sapateiro e fé. ${The(c.r)} ficou fei${c.r.a} que só, mas firme. A fita prata agora também faz parte da história.`; }) },
    { t: 'Deixar assim: é charme', fx: live((G, c) => { line(c.r, `Ganhou ${c.d}, que a família passou a chamar de charme.`); return 'Você decidiu que o defeito é charme. A família concordou, assim que viu o preço do conserto.'; }) }
  ]
});
const PLAY = ['já era peça de um castelo de almofadas', 'estava no meio de uma batalha de dinossauros', 'servia de microfone num show para os vizinhos', 'era o tesouro de uma caça ao tesouro inventada na hora'];
ev({
  id: 'hl_crianca', min: 25, max: 95, p: 0.03,
  cond: G => has(G) && free(G) && B.npcs(['filho', 'neto']).some(k => k.age >= 4 && k.age <= 12 && !k.away),
  setup: withGuard(G => { const r = pickR(G), k = B.pick(B.npcs(['filho', 'neto']).filter(x => x.age >= 4 && x.age <= 12 && !x.away)); return r && k ? { r, k, pl: B.pick(PLAY) } : null; }),
  icon: '🧸', title: (G, c) => `${c.k.first} achou a relíquia`,
  text: (G, c) => `${c.k.first} achou ${the(c.r)} na gaveta. Dois minutos depois, ${ad(c.r, 'ele', 'ela')} ${c.pl}.`,
  choices: [
    { t: 'Deixar brincar: relíquia também é para usar', fx: live((G, c) => { B.bond(c.k, 6); B.stat('hap', 3); c.r.value = clampV(c.r.value * 0.95); line(c.r, `Virou brinquedo de ${c.k.first} por uma tarde inteira e voltou com um arranhão novo.`); return { t: `Vocês brincaram ${B.gpar(c.k, 'juntos', 'juntas')} a tarde toda. ${The(c.r)} voltou com um arranhão novo, e ${c.k.first}, com uma história para contar aos netos.`, c: 'good' }; }) },
    { t: (G, c) => `Contar a história ${dele(c.r)}`, fx: live((G, c) => { B.bond(c.k, 4); line(c.r, `${G.me.first} contou a história para ${c.k.first}, que perguntou se dava para jogar no celular.`); return `${c.k.first} ouviu tudo de olhos arregalados e, no final, perguntou: "E dá para jogar no celular?" Quase.`; }) },
    { t: 'Guardar no alto do armário', fx: live((G, c) => { B.bond(c.k, -2); line(c.r, `Foi parar no alto do armário, longe das mãos de ${c.k.first}.`); return `Lá no alto do armário, ${the(c.r)} está a salvo. ${c.k.first} já está planejando como subir.`; }) }
  ]
});
ev({
  id: 'hl_museu', min: 30, max: 95, p: 0.025,
  cond: G => has(G) && free(G) && list(G).some(r => (r.story || []).length >= 4 || worth(r) >= B.price(15000)),
  setup: withGuard(G => { const r = pickR(G, x => (x.story || []).length >= 4 || worth(x) >= B.price(15000)); return r ? { r } : null; }),
  icon: '🏛️', title: 'Convite do museu',
  text: (G, c) => `O Museu Municipal ${B.deCid(G.city)} vai montar a exposição "Coisas que as Famílias Guardam" e quer exibir ${the(c.r)} por um ano.`,
  choices: [
    { t: 'Emprestar: a cidade merece ver', fx: live((G, c) => { B.fame(1); B.stat('karma', 2); B.stat('hap', 6); c.r.value = clampV(c.r.value * 1.2); line(c.r, `Expost${c.r.a} por um ano no Museu Municipal ${B.deCid(G.city)}, ao lado de um ferro de passar a carvão.`); return { t: `${The(c.r)} passou um ano numa vitrine, com plaquinha e tudo: "Acervo da família ${G.me.last}". Você visitou nove vezes. Em quatro, levou visita.`, c: 'good' }; }) },
    { t: 'Recusar: daqui não sai', fx: live((G, c) => { B.stat('hap', 1); line(c.r, `${G.me.first} recusou um convite do Museu Municipal: "daqui não sai".`); return 'Você agradeceu e recusou. O museu expôs um ferro de passar a carvão no lugar. Dizem que fez sucesso.'; }) }
  ]
});
ev({
  id: 'hl_sonho', min: 8, max: 100, p: 0.025,
  cond: G => has(G),
  // ninguém sonha consigo mesmo reclamando da poeira
  setup: G => { const me = B.name(G.me); const r = pickR(G, x => x.by && x.by !== me); return r ? { r } : null; },
  icon: '💤', title: 'Sonho de família',
  fx: (G, c) => { B.stat('hap', 1); const r = c.r, p = byOwn(r); line(r, `${G.me.first} sonhou com ${r.by}, que pediu para tirarem a poeira ${p ? 'd' + p : de(r)}.`); return `Você sonhou com ${r.by} reclamando da poeira ${p ? 'n' + p : em(r)}. Acordou e foi passar um paninho, só por garantia.`; }
});
const DET = ['um cavalo que falava espanhol', 'uma enchente em que tudo boiou até a porta da igreja', 'um padre que tentou comprar e foi expulso a vassouradas', 'um eclipse total', 'uma fuga de madrugada pela janela', 'um ladrão arrependido que devolveu tudo com bilhete'];
ev({
  id: 'hl_almoco', min: 5, max: 100, p: 0.03,
  cond: G => has(G) && free(G) && B.npcs(['mae', 'pai', 'avo', 'tio']).some(p => p.age >= 50 && !p.away),
  setup: G => { const r = pickR(G), e = B.pick(B.npcs(['mae', 'pai', 'avo', 'tio']).filter(p => p.age >= 50 && !p.away)); return r && e ? { r, e, d: B.pick(DET) } : null; },
  icon: '🍗', title: 'A história de sempre',
  fx: (G, c) => { line(c.r, `${c.e.first} acrescentou à história um detalhe sobre ${c.d}. Ninguém confirma.`); B.bond(c.e, 2); return `No almoço de domingo, ${seuRel(c.e)} contou de novo a história ${de(c.r)}, desta vez com ${c.d}. A cada ano a história fica maior. E melhor.`; }
});
ev({
  id: 'hl_ladrao', min: 18, max: 95, p: 0.015,
  cond: G => has(G) && free(G),
  setup: G => { const r = pickR(G); return r ? { r } : null; },
  icon: '🦹', title: 'Até ladrão tem critério',
  fx: (G, c) => { B.stat('hap', -2); line(c.r, 'Sobreviveu a um furto: o ladrão preferiu levar o controle remoto da TV.'); return `Entraram na sua casa e levaram… o controle remoto. ${The(c.r)} estava em cima da mesa, à vista, e ficou. Você não sabe se fica ${B.g('aliviado', 'aliviada')} ou ${B.g('ofendido', 'ofendida')}.`; }
});
ev({
  id: 'hl_passar', min: 55, max: 100, p: 0.05,
  cond: G => has(G) && free(G) && B.kids().some(k => k.age >= 8) && list(G).some(r => { const k = will(G)[r.id] && B.npc(will(G)[r.id]); return !k || !k.alive; }),
  setup: withGuard(G => { const r = pickR(G, x => { const k = will(G)[x.id] && B.npc(will(G)[x.id]); return !k || !k.alive; }); const ks = B.shuffle(B.kids().filter(k => k.age >= 8)); return r && ks.length ? { r, k1: ks[0], k2: ks[1] || null } : null; }),
  icon: '📝', dx: 'Quem herda a relíquia', title: 'Quem vai cuidar?',
  text: (G, c) => `Olhando para ${the(c.r)}, você pensou: quem vai cuidar ${dele(c.r)} quando você não estiver mais aqui?`,
  choices: [
    { t: (G, c) => `Prometer para ${c.k1.first}`, fx: live((G, c) => { will(G)[c.r.id] = c.k1.id; B.bond(c.k1, 6); if (c.k2) B.bond(c.k2, -2); line(c.r, `${G.me.first} prometeu deixá-l${c.r.a} para ${c.k1.first}.`); return { t: `Você chamou ${c.k1.first} e contou a história ${de(c.r)}. No fim, disse: "Vai ser ${ad(c.r, 'seu', 'sua')}." ${c.k1.first} ficou em silêncio, do jeito bom. (Testamento das relíquias atualizado.)`, c: 'good' }; }) },
    { t: (G, c) => `Prometer para ${c.k2 ? c.k2.first : ''}`, cond: (G, c) => !!c.k2, fx: live((G, c) => { will(G)[c.r.id] = c.k2.id; B.bond(c.k2, 6); B.bond(c.k1, -2); line(c.r, `${G.me.first} prometeu deixá-l${c.r.a} para ${c.k2.first}.`); return { t: `Você chamou ${c.k2.first} e contou a história ${de(c.r)}. No fim, disse: "Vai ser ${ad(c.r, 'seu', 'sua')}." ${c.k1.first} fingiu que não ligou. (Testamento das relíquias atualizado.)`, c: 'good' }; }) },
    { t: 'Deixar o destino decidir', fx: () => { B.stat('hap', 1); return 'Você decidiu que o destino resolve. O destino, como sempre, não se manifestou.'; } }
  ]
});
ev({
  id: 'hl_nova', min: 45, max: 100, p: 0.03,
  cond: G => free(G) && list(G).length < MAX && !G.flags.hl_own && !G.flags.hl_ownNo,
  setup: G => { const c = HL.cands(G, false)[0]; if (!c) return null; const w = B.pick(B.npcs(['filho', 'neto', 'conjuge', 'irmao']).filter(p => p.age >= 8 && !p.away)); return { c, w }; },
  icon: '🏺', dx: 'Uma relíquia nova na família', title: 'Isso tem que ficar na família',
  text: (G, c) => `Arrumando o armário, você reencontrou ${c.c.a} ${ad(c.c, 'seu', 'sua')} ${c.c.b || c.c.nl}. ${c.w ? `${B.cap(seuRel(c.w))} olhou e decretou` : 'Você olhou e pensou'}: "Isso aí tem que ficar na família."`,
  choices: [
    { t: 'Vai ser relíquia da família', fx: (G, c) => { const r = fromCand(c.c, G); if (c.c.b) r.mb = c.c.b; line(r, `${G.me.first} decidiu que ${theS(r)} ia ficar na família para sempre.`); list(G).push(r); G.flags.hl_own = true; if (!G.flags.hl_got) G.flags.hl_got = 'sim'; B.stat('hap', 5); B.memory(`Transformou ${theS(r)} em relíquia da família`, '🏺'); return { t: `Pronto: ${the(r)} agora é relíquia oficial da família. Ganhou lugar de honra na estante e uma regra nova: só se encosta de mão lavada.`, c: 'good' }; } },
    { t: 'É só um objeto', fx: G => { G.flags.hl_ownNo = true; return 'Você guardou de volta no armário. Objeto é objeto. (Mas você olhou para trás duas vezes.)'; } }
  ]
});
ev({
  id: 'hl_devolvida', min: 18, max: 100, p: 0.04,
  cond: G => free(G) && Array.isArray(G.heirOut) && G.heirOut.some(r => { const p = B.npc(r.holder); return p && p.alive && !p.away; }),
  setup: G => { const x = B.pick(G.heirOut.filter(r => { const p = B.npc(r.holder); return p && p.alive && !p.away; })); return x ? { x, h: B.npc(x.holder), hlg: { id: 'hl_guard', get alive() { return !!(B.G && outL(B.G).some(r => r === x || r.id === x.id)); } } } : null; },
  icon: '🎁', title: (G, c) => `${c.h.first} bateu na porta`,
  text: (G, c) => `${B.cap(seuRel(c.h))} apareceu com ${the(c.x)} embrulhad${c.x.a} num pano de prato: "Acho que tem que ficar com você."`,
  choices: [
    { t: 'Aceitar de volta', fx: (G, c) => { const i = outL(G).indexOf(c.x); if (i < 0) return 'A relíquia já tinha tomado outro rumo.'; outL(G).splice(i, 1); delete c.x.holder; line(c.x, `Devolvid${c.x.a} por ${c.h.first}, que disse que "dava azar ficar com ${ad(c.x, 'ele', 'ela')}".`); list(G).push(c.x); B.bond(c.h, 5); B.stat('hap', 6); return { t: `${The(c.x)} voltou para casa. ${c.h.first} jurou que não foi por causa do azar. Foi, sim.`, c: 'good' }; } },
    { t: 'Dizer que pode ficar', fx: (G, c) => { const i = outL(G).indexOf(c.x); if (i >= 0) outL(G).splice(i, 1); gone(G).push({ n: c.x.n, icon: c.x.icon, how: `Ficou com ${c.h.first}`, y: G.year }); B.stat('karma', 3); B.bond(c.h, 10); return `Você disse que ${the(c.x)} estava em boas mãos. ${c.h.first} chorou no seu ombro e levou de volta, agora sem culpa nenhuma.`; } }
  ]
});
ev({
  id: 'hl_bobogram', min: 13, max: 75, p: 0.025,
  cond: G => has(G) && free(G),
  setup: withGuard(G => { const r = pickR(G); return r ? { r } : null; }),
  icon: '📸', title: 'Foto para o Bobogram',
  text: (G, c) => `Você tirou uma foto caprichada ${de(c.r)}, com luz de fim de tarde. A legenda está quase pronta.`,
  choices: [
    { t: 'Postar com a história completa', fx: live((G, c) => { const n = B.rand(40, 400); B.followers(B.rand(20, 200)); B.stat('hap', 3); line(c.r, `Postad${c.r.a} no Bobogram com a história completa. Um comentário perguntou se aceitava Pix.`); return `A foto rendeu ${B.num(n)} curtidas e um comentário: "aceita Pix?". Você não respondeu. Por enquanto.`; }) },
    { t: 'Postar como meme', fx: live((G, c) => { B.followers(B.rand(100, 1500)); B.stat('hap', 2); famNpcs().filter(p => p.age >= 50).forEach(p => B.bond(p, -2)); line(c.r, 'Virou meme no Bobogram. Os mais velhos da família não acharam graça; os primos acharam.'); return `${The(c.r)} virou meme e rodou o país. Os mais velhos da família não acharam graça. Os primos acharam.`; }) },
    { t: 'Não postar: tem coisa que é só da família', fx: () => { B.stat('hap', 2); return 'Você guardou a foto só para você. Algumas coisas não precisam de curtida.'; } }
  ]
});

// ======================================================================
// estilo (tela das relíquias, folha normal: segue o tema)
// ======================================================================
B.css(`
.hl-card{display:flex;gap:12px;align-items:flex-start;background:var(--bg2);border:1px solid var(--line);border-radius:var(--r);padding:12px;margin:2px 0 10px}
.hl-ic{font-size:38px;line-height:1;width:54px;height:54px;flex:none;display:grid;place-items:center;background:var(--card);border-radius:14px;border:2px solid var(--ink)}
.hl-card h4{margin:0 0 3px;font:600 18px/1.15 var(--f-t);color:var(--tx)}
.hl-card p{margin:0 0 4px;font-size:13.5px;line-height:1.35;color:var(--tx2)}
.hl-card .hl-meta{color:var(--tx);font-weight:700}
.hl-h{font:800 12px/1.2 var(--f-b);letter-spacing:.08em;text-transform:uppercase;color:var(--tx2);margin:4px 4px 6px}
.hl-story{list-style:none;margin:0 0 12px;padding:0 0 0 14px;border-left:3px solid var(--sun)}
.hl-story li{position:relative;padding:2px 4px 8px 6px;font-size:14px;line-height:1.35;color:var(--tx)}
.hl-story li::before{content:'';position:absolute;left:-21px;top:6px;width:11px;height:11px;border-radius:50%;background:var(--sun);border:2px solid var(--ink)}
.hl-story b{display:block;font:600 13px/1.2 var(--f-t);color:var(--tx2)}
`);
})();
