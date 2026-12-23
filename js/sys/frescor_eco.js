/* BoboLife — frescor, o eco: raramente, e no máximo uma vez por vida, esta vida encosta em outra que você já jogou.
   Um nome chamado na sala de espera, uma foto num sebo, a plaquinha de um banco. Quem lembra é você; o jogo não explica.

   De onde vem: B.meta.cemetery (as suas vidas passadas). As vidas correm no mesmo calendário, então quem você já foi pode estar vivo
   agora, com a idade certa (viva), ou já ter morrido (morta). Sem cemitério, nada acontece.
   Vida: G.cf.ec = [ano, cena, nome]. Entre vidas: a cena e o nome menos usados vêm primeiro (memória de frescor.js).
   CARREGAR DEPOIS de frescor.js e ANTES de js/music.js. */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor;
if (!CF || !CF.menos || !B.ev) return;
const V = CF.v, F = V.F, NN = V.Nome, S = (k, d) => B.stat(k, d);
const ok = t => ({ t, c: 'good' });
const POR_ANO = 0.009; // perto de duas em cada cinco vidas compridas

// ---------- quem você já foi ----------
const eu = l => { // o que as cenas precisam saber de uma vida passada, em campos simples (vai para o save com o popup)
  const G = B.G, n = String(l.name || '').trim(), f = n.split(' ')[0], a = G.year - l.born;
  const d = String(l.dream || '').replace(/\s*[✅💭]\s*$/u, '');
  return { n, f, g: l.g === 'f' ? 'f' : 'm', a, b: l.born, d: l.died, ai: l.age, sonho: d ? V.low(d) : '', fama: l.fame || 0, filhos: l.kids || 0, rico: (l.real || 0) > 1.5e6 ? 1 : 0, av: l.av, viva: G.year >= l.born && G.year < l.died };
};
const vidas = () => {
  const G = B.G, L = (B.meta && B.meta.cemetery) || [], meu = B.name(G.me), ja = new Set([meu]);
  for (const p of G.npcs) if (p) ja.add(B.name(p));
  // quem é da sua família nesta dinastia já tem as histórias dele no jogo: não vira desconhecido
  return L.filter(l => l && l.name && l.born && l.died && l.age >= 12 && !ja.has(l.name) && l.name.split(' ')[0] !== G.me.first && !(G.gen > 1 && G.dynasty && l.fam === G.dynasty.name)).slice(0, 15);
};
const VIDA = { viva: x => x.viva && x.a >= 14 && x.a <= 95, morta: x => !x.viva && B.G.year > x.d && x.ai >= 14, nova: x => x.viva && x.a >= 6 && x.a <= 12, tanto: () => true };
const escolhe = (tipo, f) => {
  const L = vidas().map(eu).filter(x => VIDA[tipo](x) && (!f || f(x))); if (!L.length) return null;
  const n = CF.menos('ecn', L.map(x => x.n)); return L.find(x => x.n === n);
};
const ha = (tipo, f) => vidas().some(l => { const x = eu(l); return VIDA[tipo](x) && (!f || f(x)); });
// o rosto de quem você foi, na idade da cena
const rosto = (x, a) => ({ id: 'c' + x.n, age: B.clamp(Math.round(a), 6, 95), g: x.g, av: x.av, alive: true, first: x.f, bond: 60 });
const gg = (x, m, f) => (x.g === 'f' ? f : m);
const gente = (x, a = x.a) => (a < 13 ? gg(x, 'um menino', 'uma menina') : a < 20 ? gg(x, 'um garoto', 'uma garota') : a < 62 ? gg(x, 'um homem', 'uma mulher') : gg(x, 'um senhor', 'uma senhora'));

// ---------- as cenas ----------
const nada = G => !(G.cf && G.cf.ec);
const aqui = G => G.country === 'BR' && V.livre();
const CENAS = [], LINHAS = [];
const cena = (id, tipo, d) => {
  CENAS.push('cf_eco_' + id);
  B.ev({
    id: 'cf_eco_' + id, min: d.min || 10, max: 110, p: 0, icon: d.i, dx: d.dx, title: d.t,
    cond: G => nada(G) && aqui(G) && (!d.q || !!d.q(G)) && ha(tipo, d.f),
    setup: G => { if (!nada(G)) return null; const x = escolhe(tipo, d.f); if (!x) return null; const e = d.q ? d.q(G) : {}; if (!e) return null; const c = Object.assign({ x }, e === true ? {} : e); if (d.rosto) c.cfav = rosto(x, d.rosto(x, G)); CF.st(G).ec = [G.year, id, x.n]; return c; },
    text: d.x, choices: d.o
  });
};
cena('caderno', 'viva', { min: 11, i: '📓', dx: 'O caderno esquecido no ônibus', t: 'O caderno no banco', rosto: x => x.a,
  x: (G, c) => `No ônibus, ${gente(c.x)} de uns ${c.x.a} anos sentou do seu lado, desceu três pontos antes e esqueceu um caderno no banco. Na capa: “${c.x.n}”. O nome, você nunca viu. A letra, já.`,
  o: [
    { t: 'Descer e correr atrás', fx: (G, c) => { S('hap', 4); S('karma', 3); return ok(`Você alcançou ${c.x.f} na esquina. ${gg(c.x, 'Ele', 'Ela')} agradeceu, olhou para você um segundo a mais e perguntou: “a gente se conhece?”. O ônibus já tinha ido embora, e ninguém soube responder.`); } },
    { t: 'Abrir na última página', fx: (G, c) => { S('hap', 2); return `Na última página tinha uma lista de um item só: “${c.x.sonho || 'pão, pilha, coragem'}”. Você deixou o caderno com o motorista. No ponto final, ${gente(c.x)} já estava esperando.`; } }
  ] });
cena('senha', 'viva', { min: 12, i: '🔔', dx: 'O nome errado na sala de espera', t: 'Chamaram, e você foi', rosto: x => x.a,
  x: (G, c) => `Na sala de espera, chamaram “${c.x.n}”. Você se levantou. Do outro lado, ${gente(c.x)} de ${c.x.a} anos se levantou também. Você não se chama ${c.x.f}, e levou um tempo para lembrar disso.`,
  o: [
    { t: 'Sentar de novo', fx: (G, c) => `Você sentou. ${c.x.f} foi até a porta e, antes de entrar, olhou para trás, como quem esqueceu alguma coisa na cadeira.` },
    { t: 'Puxar conversa na saída', fx: (G, c) => { S('hap', 5); return ok(`Vocês conversaram dez minutos sobre o tempo e concordaram em tudo. Na despedida, ${c.x.f} disse “se cuida” exatamente do jeito que você diria.`); } }
  ] });
const VERBO = /^(Venceu|Ganhou|Vendeu|Patenteou|Devolveu|Adotou|Viajou|Reencontrou|Escreveu|Publicou|Lançou|Salvou|Achou|Corrigiu|Plantou|Descobriu|Formou-se|Se formou|Campe[ãa]o? |Inventou|Abriu |Correu|Gravou|Conversou|Conheceu|Ajudou|Montou|Construiu|Bateu)/;
const feito = l => (l.moments || []).filter(m => m && VERBO.test(m.t || '') && !/faleceu|partiu|cápsula|sebo|\bsu[ao]\b.*rival/i.test(m.t));
const noticia = G => { for (const l of vidas()) { const m = feito(l).find(q => q.year === G.year || q.year === G.year - 1); if (m) return { l: l.name, m: m.t, ma: m.age }; } return null; };
cena('jornal', 'viva', { min: 14, i: '🗞️', dx: 'A notinha no jornal velho', t: 'Rodapé de jornal', q: G => { const n = noticia(G); return n ? { nt: n } : null; }, f: x => { const n = noticia(B.G); return !!n && n.l === x.n; }, rosto: (x, G) => x.a,
  x: (G, c) => `Embrulhando um copo em jornal, você parou numa notinha de rodapé, com foto: “${c.x.n}, ${c.nt.ma} anos. ${c.nt.m}.” Você leu duas vezes e sentiu um orgulho que não era da sua conta.`,
  o: [
    { t: 'Recortar e guardar', fx: () => { S('hap', 4); return ok('Você recortou a notinha e pôs na carteira. Quando alguém perguntava se era da família, você dizia “quase”.'); } },
    { t: 'Embrulhar o copo', fx: () => { S('hap', 1); return 'Você embrulhou o copo com todo o cuidado. Foi o único que não quebrou.'; } }
  ] });
cena('sebo', 'morta', { min: 11, i: '📚', dx: 'A foto no livro de receitas', t: 'Dentro do livro de receitas', rosto: x => Math.max(12, x.ai - 4),
  x: (G, c) => `Num sebo, entre o pudim e a rabanada de um livro de receitas, tinha uma foto. No verso, a lápis: “${c.x.n}, ${Math.max(c.x.b + 10, c.x.d - 4)}”. Você não conhece ninguém com esse nome. Mesmo assim, ficou um bom tempo tentando lembrar.`,
  o: [
    { t: 'Levar o livro', sub: 'Pela foto', cond: () => B.cash() >= B.price(20), fx: (G, c) => { B.money(-B.price(20)); S('hap', 4); B.memory(`Achou num sebo a foto de ${c.x.n}`, '🖼️'); return ok(`A foto ficou em pé na sua estante. Toda visita pergunta se é da família. Você sempre demora um pouco para dizer que não.`); } },
    { t: 'Devolver a foto à página do pudim', fx: () => { S('karma', 2); return 'Você pôs a foto de volta na página do pudim. Pareceu um bom lugar para ficar.'; } }
  ] });
cena('banco', 'morta', { min: 10, i: '🪑', dx: 'A plaquinha do banco da praça', t: 'Deste lado', x: (G, c) => `Na praça, você sentou num banco e só depois viu a plaquinha: “${c.x.n}, ${c.x.b}–${c.x.d}. Gostava deste lado.” Era o lado em que você tinha sentado.`,
  o: [
    { t: 'Ficar mais um pouco', fx: () => { S('hap', 5); return ok('Você ficou até acenderem os postes. Dali se vê a padaria, a banca e a rua inteira. É mesmo o melhor lado.'); } },
    { t: 'Polir a plaquinha com a manga', fx: () => { S('karma', 3); return 'O nome ficou brilhando. Um pombo pousou, leu e foi procurar outro banco.'; } }
  ] });
const COMO = x => (x.fama >= 40 ? `“Todo mundo conhecia, e ${gg(x, 'ele', 'ela')} chegava sempre atrasad${gg(x, 'o', 'a')}, igual a gente comum.”` : x.filhos >= 3 ? '“Dizia que não cabia mais ninguém naquela casa. Sempre cabia.”' : x.rico ? '“Ficou com dinheiro e continuou guardando sacola de mercado.”' : x.ai < 35 ? '“Foi cedo. Tinha pressa de tudo, uma pressa bonita.”' : '“Nada de mais. Mas a sala ficava maior quando saía.”');
cena('riso', 'morta', { min: 14, i: '👵', dx: 'Alguém que ria igual a você', t: 'O jeito de rir', f: x => x.ai >= 18 && B.G.year - x.d <= 55, x: (G, c) => `No ponto de ônibus, uma senhora segurou o seu braço e se assustou. “Desculpa. É que você ri igualzinho a ${c.x.n}.” Era uma amizade antiga dela, de antes de ${c.x.d}. O ônibus dela chegou, e ela deixou passar.`,
  o: [
    { t: 'Perguntar como era', fx: (G, c) => { S('hap', 3); return ok(`${COMO(c.x)} Ela ajeitou a bolsa e olhou para você de novo, procurando. O segundo ônibus ela pegou.`); } },
    { t: 'Rir de novo', fx: () => { S('hap', 5); S('karma', 2); return ok('Você riu sem querer, de nervoso. Ela fechou os olhos para ouvir melhor.'); } }
  ] });
cena('imaginario', 'tanto', { min: 20, i: '🫥', dx: 'Amigo invisível na família', t: 'Mais um prato na mesa', q: () => { const z = V.filho(3, 6) || V.neto(3, 6); return z ? { z } : null; },
  x: (G, c) => `${NN(c.z)}, ${B.anos(c.z.age)}, agora tem ${gg(c.x, 'um amigo invisível', 'uma amiga invisível')}. Chama ${c.x.n}, com sobrenome e tudo. Você perguntou como ${gg(c.x, 'ele', 'ela')} é. “Igual a você”, respondeu ${F(c.z)}. “Só que antes.”`,
  o: [
    { t: 'Pôr mais um prato na mesa', fx: (G, c) => { B.bond(c.z, 6); S('hap', 4); return ok(`O prato ficou lá por um mês. ${F(c.z)} jura que ${c.x.f} não come cebola. Você tirou a cebola sem ninguém pedir.`); } },
    { t: 'Perguntar quem ensinou esse nome', fx: (G, c) => { B.bond(c.z, 2); return `“Ninguém, ué.” ${F(c.z)} voltou a desenhar. No desenho tinha três pessoas: uma criança, você e você.`; } }
  ] });

// linhas de diário: mais discretas ainda
const linha = (id, tipo, q, t, f) => LINHAS.push({ id, tipo, q, t, f });
linha('caneta', 'tanto', G => G.me.age >= 10 && V.livre(), (x, G) => `Testando uma caneta na papelaria, você assinou “${x.n}”. Levou um tempo para notar que não era o seu nome. A letra saiu ótima.`);
linha('sonho', 'tanto', () => true, x => `Você sonhou que se chamava ${x.n}. No sonho, sabia o endereço, o nome da rua de trás e onde a torneira pingava. Acordou, e só tinha sobrado o nome.`);
linha('cachorro', 'viva', G => aqui(G) && G.me.age >= 8, x => `Um cachorro velho atravessou a rua, cheirou a sua mão e fez festa por dez minutos. A dona pediu desculpa: “ele só faz isso com ${x.f}”. Você perguntou quem era. “${x.n}, lá da minha rua.”`);
linha('finados', 'morta', G => aqui(G) && G.me.age >= 14, x => `No Dia de Finados, sobrou uma flor. Você deixou no túmulo do lado: “${x.n}, ${x.b}–${x.d}”. No caminho para o portão, voltou e ajeitou a flor.`);
linha('engano', 'viva', G => aqui(G) && G.me.age >= 12, (x, G) => `Ligaram procurando ${x.n}. Você disse que era engano, desligou e ficou parad${B.o()} no meio da sala, com a impressão de que devia ter anotado o recado.`);
linha('dedicatoria', 'tanto', G => aqui(G) && G.me.age >= 12, x => `Num livro usado, na primeira página, tinha uma dedicatória: “Para ${x.n}, que vai entender”. Você leu até o fim e entendeu.`);
linha('foto_turma', 'nova', G => aqui(G) && G.me.age >= 6, x => `Na foto do passeio da escola apareceu ${gente(x)} de outra turma, bem do seu lado, com o braço no seu ombro. Atrás, alguém escreveu os nomes. ${gg(x, 'O dele', 'O dela')} era ${x.n}. Você não lembra de ninguém ali.`);

CF.eco = { CENAS, LINHAS, vidas, escolhe };
CF.eco.tenta = (G, dir) => {
  if (!nada(G) || !vidas().length) return false;
  const luto = G.npcs.some(p => p && !p.alive && p.deathYear === G.year && ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'melhoramigo'].includes(p.rel)); if (luto && !dir) return false;
  const cabe = !((G.yr && G.yr.pops) || 0) && G._queue.length < 2;
  const pops = cabe ? B.EVENTS.filter(e => CENAS.includes(e.id) && G.me.age >= e.min && e.cond(G)).map(e => e.id) : [];
  const lin = LINHAS.filter(l => { try { return l.q(G) && ha(l.tipo, l.f); } catch (e) { return false; } }).map(l => l.id);
  if (!pops.length && !lin.length) return false;
  const L = pops.length && (!lin.length || B.chance(0.65)) ? pops : lin, id = CF.menos('ec', L);
  if (L === pops) return B.fireEvent(B.EVENTS.find(e => e.id === id));
  const l = LINHAS.find(x => x.id === id), x = escolhe(l.tipo, l.f); if (!x) return false;
  CF.st(G).ec = [G.year, id, x.n]; B.log(l.t(x, G)); return true;
};
B.on('afterYear', G => { try { if (G && G.me && !G.dead && G.me.age >= 7 && nada(G) && B.chance(POR_ANO)) CF.eco.tenta(G); } catch (e) { console.error('frescor eco', e); } }, 95);
})();
