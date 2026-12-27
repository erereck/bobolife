/* BoboLife — Escrever um livro (e outras obras): o manuscrito do começo ao fim (gênero, título, capítulos, bloqueio
   criativo e gaveta), editoras com recusas, e-book, gráfica do bairro, noite de autógrafos, crítica, Prêmio Bobuti,
   best-seller raríssimo e filme, a estante "Meus livros", o manuscrito que o herdeiro termina, escrever na cela,
   diário, poema para o par, carta para o neto, concurso de redação e fanfic.
   Prefixo lv_, estado em G.lv. Carregar depois de casapropria.js (usa special, cozinha, vidaados, heist, press, funeral,
   tube, travel e royal quando existem; funciona sem eles). Nada no núcleo muda: os livros que já existiam em outros
   arquivos (memórias da velhice, livro da cela, memórias reais, livro da volta de bike, livro do BoboTube) entram na
   estante por wrappers em tempo de execução; o obituário, o velório, os títulos da vida e a prática de escrita em
   Hobbies ganham a parte do autor do mesmo jeito. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const LV = B.sys.livro = {};
const UI = () => B.ui;

B.css(`.lv-est{display:flex;align-items:flex-end;gap:3px;padding:10px 12px 0;min-height:58px;border-bottom:6px solid var(--ink);border-radius:4px;margin:2px 0 8px;overflow:hidden}
.lv-l{display:block;flex:0 0 13px;border:2px solid var(--ink);border-bottom:0;border-radius:3px 3px 0 0;background:var(--c)}
.lv-l.bs{box-shadow:inset 0 4px 0 var(--sun)}
.lv-l.ms{background:repeating-linear-gradient(0deg,var(--card),var(--card) 3px,var(--line) 3px,var(--line) 4px)}
.lv-cap{font-size:12px;color:var(--tx2);margin:0 2px 6px}`);

// ======================================================================
// utilidades
// ======================================================================
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const esc = s => B.esc(String(s ?? ''));
const cap = s => { s = String(s || ''); return s ? s[0].toUpperCase() + s.slice(1) : s; };
const joinE = a => (a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const fresh = (k, arr) => { const a = arr.filter(Boolean); return a.length ? (B.freshPick ? B.freshPick('lv_' + k, a) : B.pick(a)) : ''; };
const o = () => B.o();
const g = (m, f) => B.g(m, f);
const gp = (p, m, f) => (p && p.g === 'f' ? f : m);
const F = p => B.first(p);
const num = n => B.num(n);
const exs = n => (n === 1 ? '1 exemplar' : num(n) + ' exemplares');
const pl = (n, s, p) => `${num(n)} ${n === 1 ? s : p}`;
const livre = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const juv = G => !!(G && G.prison && G.me.age < 18);
const sk = () => B.skill('escrita') || 0;
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const pickH = (h, a) => a[h % a.length];
const royal = G => !!(G && G.royal);
const royalOn = G => { try { return !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)); } catch (e) { return false; } };
const evById = id => (B.EVENTS || []).find(e => e && e.id === id) || null;
const aqui = (G, p) => B.sys.home.perto(G, p); // está no mesmo país que você (home.js)
// onde a tiragem encalhada mora: garagem é para quem tem uma
const naGar = G => { try { const H = B.sys.home; return H && H.predio && H.predio(G) ? 'na sala' : 'na garagem'; } catch (e) { return 'na garagem'; } };
const doFd = s => s.replace(/^o /, 'do ').replace(/^a /, 'da ');
// dinheiro de livro: passa pelo teto de renda de estrela (special.js); sem ele, vira renda tributável comum
// G.lv.rs guarda o total que os livros renderam, em reais de hoje (a estante mostra)
const pagar = v => {
  v = Math.round(v || 0); if (v <= 0) return 0;
  const S = B.sys.special, G = B.G;
  let pay = v;
  if (S && typeof S.starEarn === 'function') pay = S.starEarn(v); else B.earn(v);
  if (G && G.lv) G.lv.rs = Math.round((G.lv.rs || 0) + pay / (G.cpi || 1));
  return pay;
};

// ======================================================================
// estado
// G.lv = { v, w: manuscrito em andamento | null, b: [obras], o: { d diários, p poemas, c cartas, f fanfics, r redações },
//          pp: ano do último popup do pacote, fam: [[título, autor, gênero, ano, gênero do autor, best-seller]] (estante da família),
//          h: manuscrito herdado { t, g, p, q, au, ag }, rem: ano da última remição pela escrita, fin: já terminou um livro,
//          pub: obras publicadas, gv: livros que foram sozinhos para a gaveta }
// manuscrito = { t, g, p (0-100), q (qualidade), n (sessões), y0, ly (último ano em que escreveu), blk (anos de bloqueio),
//                cela, co (coautor que começou), cg (gênero dele) }
// obra = { t, g, y (ano em que ficou pronta), q, st: 'ms' pronto | 'gav' gaveta | 'pub' editora | 'ebook' | 'graf' gráfica |
//          'fam' edição da família | 'net' Bobopad, p (só na gaveta), ed, py (ano de publicação), n (exemplares ou leituras),
//          ly (vendas do último ano), enc (encalhe da gráfica), rj (recusas), bs (best-seller), pr (1 prêmio, 2 livro do ano),
//          prT (prêmio já sorteado), fm (1 vendido pro cinema, 2 estreou, 3 recusou), fy (ano da estreia), boost, tr (título lá fora),
//          cela, hz (o livro da cela do heist.js ainda pode "virar sucesso"), co, cg, gh (ghostwriter), lump (já pago de uma vez),
//          src ('ol' memórias da velhice, 'ry' memórias reais, 'hz' cela, 'bike', 'tube'), doa (direitos doados) }
// ======================================================================
const st = (G = B.G) => {
  if (!G.lv || typeof G.lv !== 'object') G.lv = { v: 1 };
  const s = G.lv;
  if (!Array.isArray(s.b)) s.b = [];
  if (!s.o || typeof s.o !== 'object') s.o = {};
  if (!Array.isArray(s.fam)) s.fam = [];
  if (s.w && (typeof s.w !== 'object' || !s.w.t)) s.w = null;
  return s;
};
LV.st = st;
const popOk = G => { const s = G.lv; return (!s || s.pp == null || G.year - s.pp >= 5) && !(B.anoCheio && B.anoCheio(G)); };
const PUBS = ['pub', 'ebook', 'graf', 'fam'];
const pubsOf = s => (s && Array.isArray(s.b) ? s.b.filter(b => PUBS.includes(b.st)) : []);

// ======================================================================
// gêneros
// len: quanto rende cada capítulo (poesia e infantil são curtos); v: peso nas vendas
// ======================================================================
const GEN = {
  romance: { n: 'Romance', i: '💘', len: 1.0, v: 1.0, sub: 'Beijos, chuva e mal-entendidos' },
  policial: { n: 'Policial', i: '🔎', len: 0.95, v: 1.1, sub: 'Alguém morre, alguém investiga' },
  fantasia: { n: 'Fantasia', i: '🐉', len: 0.8, v: 1.0, sub: 'Dragões, mapas e três luas' },
  poesia: { n: 'Poesia', i: '🪶', len: 1.7, v: 0.4, sub: 'Rápido de escrever, difícil de vender' },
  fanfic: { n: 'Fanfic', i: '📱', len: 1.8, v: 0, sub: 'Seu fandom merece' },
  infantil: { n: 'Livro infantil', i: '🧸', len: 2.0, v: 0.9, sub: 'Poucas páginas, muito desenho' },
  receitas: { n: 'Livro de receitas', i: '🍲', len: 1.5, v: 1.1, sub: 'Sal a gosto' },
  autoajuda: { n: 'Autoajuda', i: '🌈', len: 1.4, v: 1.35, sub: 'Conselhos que nem você segue' },
  biografia: { n: 'Biografia', i: '📜', len: 1.0, v: 0.8, sub: 'A sua própria história' },
  relato: { n: 'Relato de viagem', i: '🚲', len: 1.0, v: 1.0, sub: '' }
};
const gdef = k => GEN[k] || GEN.romance;
const genN = (k, G = B.G) => (k === 'biografia' && royal(G) ? 'Memórias reais' : gdef(k).n);
const genI = k => gdef(k).i;
const CAT = { infantil: 'Infantil', receitas: 'Gastronomia', relato: 'Viagem', biografia: 'Biografia' };
const catN = k => CAT[k] || gdef(k).n;
// "um romance", "as memórias" (para o obituário e o velório)
const UM = { romance: 'um romance', policial: 'um romance policial', fantasia: 'uma saga de fantasia', poesia: 'um livro de poemas', fanfic: 'uma fanfic', infantil: 'um livro infantil', receitas: 'um livro de receitas', autoajuda: 'um livro de autoajuda', biografia: 'as próprias memórias', relato: 'um relato de viagem' };
const COR = { romance: '#ff7aa8', policial: '#6c7a89', fantasia: '#8e6cf0', poesia: '#ffc83d', fanfic: '#3ad0c4', infantil: '#7fd36b', receitas: '#ff9a4d', autoajuda: '#4d7cfe', biografia: '#b9875a', relato: '#2fb38a' };

// biografia: a do jogo da velhice (old.js), as memórias reais (royal.js) e o livro do BoboTube contam
const bioLv = G => { const s = G && G.lv; return !!(s && ((s.w && s.w.g === 'biografia') || (Array.isArray(s.b) && s.b.some(b => b && b.g === 'biografia')))); };
const bioAny = G => bioLv(G) || (G.flags && G.flags.ol_livro != null) || !!(G.tube && G.tube.prod && G.tube.prod.livro);
const famosa = G => (G.fame || 0) >= 50;
const genOk = (G, k) => {
  const a = G.me.age;
  if (k === 'relato') return false;
  if (k === 'fanfic') return a >= 12 && a <= 17;
  if (k === 'infantil' || k === 'receitas') return a >= 16;
  if (k === 'autoajuda') return a >= 18;
  if (k === 'biografia') return !bioAny(G) && (a >= 50 || (a >= 20 && famosa(G)) || (royal(G) && a >= 40));
  return a >= 12;
};

// ======================================================================
// títulos
// ======================================================================
const recDaFamilia = G => {
  try { const CZ = B.sys.cozinha; if (!CZ || !CZ.st) return []; return (CZ.st(G).rec || []).filter(r => r && r.d); } catch (e) { return []; }
};
// "da Vó Nair", "do Vô Tião", "da Mãe": dono da receita da família (cozinha.js)
const caderno = (G, r) => {
  try {
    const O = B.sys.cozinha.own(r), f = O.g === 'f';
    const W = { vo: f ? 'da Vó' : 'do Vô', bisa: f ? 'da Bisa' : 'do Biso', tata: f ? 'da Tataravó' : 'do Tataravô', mae: f ? 'da Mãe' : 'do Pai', pai: f ? 'da Mãe' : 'do Pai', tio: f ? 'da Tia' : 'do Tio', irmao: f ? 'da Mana' : 'do Mano' }[O.k];
    if (!W) return `da Família ${G.me.last}`;
    return O.f && !['mae', 'pai'].includes(O.k) ? `${W} ${O.f}` : W;
  } catch (e) { return `da Família ${G.me.last}`; }
};
const TIT = {
  romance: () => ['Amor em Tempos de Wi-Fi Fraco', 'O Crush da Padaria', 'Beijos e Boletos', 'Paixão no Ponto de Ônibus', 'Te Amo, Mas Devolve Meu Pote', 'A Noiva Que Fugiu de Ubobo', 'Corações no Bloquinho', 'Cinquenta Tons de Bege'],
  policial: () => ['O Mistério do Botijão Sumido', 'Morte na Feira de Domingo', 'O Caso da Coxinha Envenenada', 'Quem Matou o Síndico?', 'Assassinato no Grupo da Família', 'O Crime da Rua Sem Saída', 'A Última Fatia do Pudim'],
  fantasia: () => ['O Dragão de Itaquera', 'A Espada de Polvilho', 'O Último Mago do Interior', 'A Profecia do Ventilador', 'Os Sete Reinos de Bobolândia', 'O Portal da Lavanderia', 'A Feiticeira do Condomínio'],
  poesia: () => ['Versos de Ônibus Lotado', 'Sonetos Para o Wi-Fi', 'Poemas Escritos no Guardanapo', 'Saudade em Caixa Alta', 'Haicais da Fila do Banco', 'Rimas Pobres (Igual a Mim)', 'Sol de Segunda-Feira'],
  fanfic: () => ['Meu Ídolo do K-pop e Eu (Capítulo 47)', 'O Vampiro Que Brilhava em Cuiabá', 'Bobo Ninja: O Amor Proibido', 'Shippando Até o Fim', 'E Se o Vilão Fosse Fofo?', 'A Herdeira do Reino de Gelo (Versão Melhorada)'],
  infantil: () => ['A Capivara Que Queria Voar', 'O Jacaré Banguela', 'Dona Formiga Vai ao Dentista', 'O Pinguim Que Morava na Geladeira', 'Lulu, a Lagartixa Corajosa', 'O Dia em Que o Sol Dormiu Demais', 'O Tatu Que Tinha Medo do Escuro'],
  receitas: G => { const r = recDaFamilia(G), c = r.length ? caderno(G, B.pick(r)) : ''; return c ? [`O Caderno ${c}`, `Segredos da Cozinha ${c}`, `No Fogão ${c}`, `À Mesa: Receitas ${c}`] : ['Panela Velha Faz Comida Boa', 'Do Fogão a Lenha à Air Fryer', 'Receitas Que Ninguém Me Passou', 'Comida de Vó Sem Vó', 'Arroz, Feijão e Outras Paixões', 'Sal a Gosto: Receitas Sem Medida']; },
  autoajuda: () => ['O Poder do Agora Vai', 'Acorde às 5h (ou Não)', 'Desapega, Bobo', 'Como Fazer Amigos no Grupo do Condomínio', 'A Sutil Arte de Ligar o Ventilador', 'Pare de Procrastinar (Amanhã)', 'Seja Feliz, Mas Pague o Boleto'],
  biografia: G => royal(G) ? ['Coroa, Cetro e Chinelo', 'Memórias da Bobônia', 'A Coroa Pesa (e Coça)']
    : famosa(G) && G.me.age < 50 ? [`${G.me.first}: A História Que Ninguém Pediu`, 'Por Trás dos Holofotes (e da Maquiagem)', 'Fama, Boletos e Outras Histórias']
      : ['Minha Vida, Meu Boleto', 'Tudo Que Eu Nunca Contei no Almoço de Domingo', `Eu, ${g('Eu Mesmo', 'Eu Mesma')} e o Pão de Queijo`, `Memórias de ${g('um Bobo', 'uma Boba')}`, 'Do Berço ao Grupo da Família', `Assim Falou ${G.me.first}`]
};
// quem já gastou todos os títulos da lista escreve a continuação ("..., Volume 2"), nunca dois livros com o mesmo nome
const usados = G => { const s = G.lv || {}; return new Set((s.b || []).map(b => b.t).concat(s.w ? [s.w.t] : [])); };
const semRepetir = (G, a, pick) => {
  const used = usados(G), ok = a.filter(t => !used.has(t));
  if (ok.length) return pick(ok);
  const t = pick(a);
  for (let n = 2; ; n++) if (!used.has(`${t}, Volume ${n}`)) return `${t}, Volume ${n}`;
};
const rollTitle = (G, k) => semRepetir(G, (TIT[k] || TIT.romance)(G), B.pick);
const cleanT = v => { if (typeof v !== 'string') return null; const t = v.replace(/[<>"“”]/g, '').replace(/\s+/g, ' ').trim().slice(0, 48); return t.length >= 2 ? cap(t) : null; };

// ======================================================================
// editoras (paródias) e o título lá fora
// ======================================================================
const ED_BR = ['Editora Bobo & Cia', 'Companhia das Bobinhas', 'Editora Orelha Dobrada', 'Editora Página Virada', 'Editora Boboteca', 'Editora Sebo Novo'];
const ED_X = {
  en: ['Bobo House Publishing', 'HarperBobo', 'Little, Bobo & Co.'], es: ['Editorial Bobo y Asociados', 'Editorial El Bobo Ilustrado'],
  fr: ['Maison Bobò', 'Gallimbobo'], it: ['Casa Editrice Bobini'], de: ['Bobo Verlag'], ja: ['Bobokawa Shoten'], ko: ['Bobo Munhak'], pt: ['Editora Bobo Lusitana', 'Editora Além-Mar']
};
const langOf = G => (G.country === 'BO' ? 'bo' : B.lang && B.COUNTRIES && B.COUNTRIES[G.country] ? B.lang(G.country) : 'pt');
const bornOf = G => { try { return B.sys.travel && B.sys.travel.born ? B.sys.travel.born(G) : 'BR'; } catch (e) { return 'BR'; } };
const edList = G => {
  const L = langOf(G);
  if (L === 'bo') return royal(G) ? ['Imprensa Real da Bobônia'] : ['Editora Bobônia & Filhos', 'Imprensa Real da Bobônia'];
  if (L === 'pt') return G.country === 'BR' ? ED_BR : ED_X.pt;
  return ED_X[L] || ED_X.en;
};
const edPick = G => B.pick(edList(G));
// título traduzido (só para quem nasceu no Brasil e mora num país de outra língua)
const TRL = {
  en: { romance: ['Love and Feijoada', 'The Bakery Crush'], policial: ['Murder at the Padaria', 'The Missing Gas Can'], fantasia: ['The Dragon of the Interior', 'The Cheese Bread Sword'], poesia: ['Saudade: Poems', 'Bus Stop Sonnets'], infantil: ['The Capybara Who Wanted to Fly'], receitas: ["Grandma's Brazilian Kitchen"], autoajuda: ['Relax, Bobo'], biografia: ['A Brazilian Life'], relato: ['Brazil by Bike'] },
  es: { romance: ['Amor y Feijoada'], policial: ['Asesinato en la Padaría'], fantasia: ['El Dragón del Interior'], poesia: ['Saudade: Poemas'], infantil: ['La Capibara Que Quería Volar'], receitas: ['La Cocina de la Abuela Brasileña'], autoajuda: ['Tranquilo, Bobo'], biografia: ['Una Vida Brasileña'], relato: ['Brasil en Bicicleta'] },
  fr: { _: ["L'Amour et la Feijoada", 'Les Mystères de la Padaria'] }, it: { _: ["L'Amore ai Tempi del Pão de Queijo", 'Il Mistero della Padaria'] },
  de: { _: ['Liebe und Feijoada', 'Die Bobo-Chroniken'] }, ja: { _: ['Bobo Monogatari'] }, ko: { _: ['Bobo Iyagi'] }
};
const trTitle = (G, b) => {
  const L = langOf(G); if (L === 'pt' || L === 'bo' || bornOf(G) !== 'BR') return null;
  const T = TRL[L]; if (!T) return null;
  if (T[b.g]) return pickH(hash(b.t), T[b.g]);
  return T._ ? T._[['romance', 'poesia'].includes(b.g) || T._.length < 2 ? 0 : 1] : null;
};
const trLine = (G, b) => {
  if (b.tr) {
    const L = langOf(G), nota = L === 'ja' || L === 'ko' ? ', que quer dizer mais ou menos "A História do Bobo"' : fresh('trn', [', que não tem nada a ver com o original, mas a capa ficou linda', '. Você não aprovou a tradução, mas aprovou o cheque', ', escolhido pelo departamento de marketing depois de uma reunião de quatro horas']);
    return `Por lá, o livro saiu com o título "${b.tr}"${nota}.`;
  }
  if (G.country === 'PT' && bornOf(G) === 'BR') return 'Na edição portuguesa, a revisão trocou "ônibus" por "autocarro" e "trem" por "comboio". O resto ficou igualzinho.';
  if (G.country === 'AO' && bornOf(G) === 'BR') return 'A edição de Luanda saiu com um glossário de gírias brasileiras no fim, que fez mais sucesso que o próprio livro.';
  return '';
};

// ======================================================================
// qualidade e vendas
// ======================================================================
const qSample = (G, k) => {
  const me = G.me; let q = sk() * 0.7 + (me.int || 50) * 0.2 + B.rand(-6, 16);
  if (B.trait('artista')) q += 6;
  if (B.trait('genio')) q += 4;
  if (B.trait('preguicoso')) q -= 3;
  if (k === 'receitas') q += (B.skill('culinaria') || 0) * 0.2 - 4;
  if (k === 'infantil') q += (B.skill('desenho') || 0) * 0.12;
  if (k === 'biografia') q += Math.min(12, (G.moments || []).length / 3);
  if (k === 'poesia' && B.trait('romantico')) q += 5;
  if (k === 'autoajuda' && B.trait('carismatico')) q += 6;
  if (k === 'policial') q += ((me.int || 50) - 50) * 0.1;
  return B.clamp(Math.round(q), 0, 100);
};
const qWord = (q, n) => (!n ? 'só o título, por enquanto' : q < 35 ? 'texto ainda cru' : q < 55 ? 'texto honesto' : q < 75 ? 'texto bom' : 'texto muito bom');
const QFIM = q => q < 35 ? 'Ficou... digamos, honesto. Tem frase que nem você entende.' : q < 55 ? 'Ficou bom. Com umas vírgulas fora do lugar, mas bom.' : q < 75 ? fresh('qf2', ['Ficou muito bom: você releu e se emocionou em duas partes.', 'Ficou muito bom. O capítulo do meio cochila um pouco, mas acorda.', 'Ficou muito bom. Você só pularia a página 80, e por isso avisou todo mundo da página 80.']) : fresh('qf3', ['Ficou excelente. Você releu e não mudaria uma vírgula (mudou três).', 'Ficou excelente. Você procurou defeito por uma semana e achou um, na dedicatória.', 'Ficou excelente. Você fechou o arquivo devagar, para não acordar ninguém lá dentro.', 'Ficou excelente. O último parágrafo você leu em pé.', 'Ficou excelente. Você imprimiu, cheirou e guardou a primeira cópia longe do café.', 'Ficou excelente, e agora você não sabe o que fazer com as terças-feiras.']);
// fama vende livro: público potencial de quem tem fama (fama 30 ≈ ×1,4 · 50 ≈ ×3,5 · 70 ≈ ×17; teto ×41).
// O empurrão da fama cai a cada livro já lançado: o público compra a primeira biografia, não a décima.
const fameMult = (G, k = 0) => 1 + Math.min(40, Math.max(0, (B.fameAudience ? B.fameAudience(G.fame || 0) : 1000) - 1000) / 40000) / (1 + 0.6 * k);
const jaLancou = G => (G.lv && Array.isArray(G.lv.b) ? G.lv.b.filter(x => (x.st === 'pub' || x.st === 'ebook') && !x.lump).length : 0);
const baseCopies = (G, b) => {
  let c = (150 + (b.q || 40) * (b.q || 40) * 0.25) * gdef(b.g).v * fameMult(G, jaLancou(G));
  if (b.cela) c *= 1.5;
  if (b.co) c *= 1.2;
  if (b.gh) c *= 0.8;
  if (b.g === 'biografia' && royal(G)) c *= 40;
  if (b.tr) c *= 0.7;
  return c;
};
const ROY = { pub: 5.5, ebook: 3.5, graf: 40 };
// best-seller raríssimo: texto muito bom ajuda pouco, fama ajuda mais; quem já teve um raramente repete
const bsChance = (G, b) => {
  const f = G.fame || 0, ja = G.lv && Array.isArray(G.lv.b) && G.lv.b.some(x => x.bs && x.src !== 'ry') ? 0.4 : 1;
  if ((b.q || 0) < 75) return (f >= 60 ? 0.03 : 0.001) * ja;
  return (0.003 + ((b.q || 0) - 75) * 0.0004 + (f >= 50 ? 0.02 : 0) + (b.cela ? 0.01 : 0) + (b.co ? 0.005 : 0)) * ja;
};

// ======================================================================
// textos
// ======================================================================
const ESC_T = w => {
  const t = w.t, k = w.g, c = (w.n || 0) + 1;
  const G = B.G, kid = B.kids().find(x => x.age >= 3 && x.age <= 9) || B.npcs('neto').find(x => x.age >= 3 && x.age <= 9);
  const mom = (G.moments || []).filter(m => m && m.t && !/^(Nasceu|Fez 18)/.test(m.t) && !/\b(te|você|seu|sua)\b/.test(m.t));
  const M = mom.length ? B.pick(mom) : null;
  const fm = B.npcs(['mae', 'pai', 'irmao', 'avo', 'tio', 'primo', 'filho', 'neto', 'conjuge']).some(p => !p.away);
  const dono = w.co ? (w.cg === 'f' ? 'da sua mãe' : 'do seu pai') : '';
  const esp = {
    romance: [`O casal principal de "${t}" finalmente se beijou no capítulo ${c}. Você chorou escrevendo e riu relendo.`, 'Você escreveu uma cena de chuva tão romântica que a janela do quarto embaçou.'],
    policial: [`Você descobriu quem é o assassino de "${t}". Era o personagem de que você mais gostava.`, 'Você pesquisou venenos no Bobogle por duas horas. Seu histórico de busca agora preocupa até você.'],
    fantasia: ['Você desenhou o mapa do reino num guardanapo: um vulcão, três luas e um rio que corre pra cima.', 'Seu dragão ganhou nome, sobrenome e uma alergia a glúten.'],
    poesia: ['Você rimou "amor" com "ventilador". É ousado. É você.', 'Um poema saiu inteiro no chuveiro e você correu pingando pra anotar antes de esquecer.'],
    fanfic: ['Capítulo novo da fanfic! Os seus leitores fiéis comentaram "POSTA MAIS" em caixa alta às 3h da manhã.', 'Você escreveu o reencontro do casal que a história original nunca deixou acontecer. Justiça foi feita (kkkkk).'],
    infantil: [kid ? `Você leu a história em voz alta pra ${F(kid)}, que dormiu na página 3. Você considerou um sucesso.` : 'Você leu a história em voz alta pro espelho, fazendo todas as vozes. A do jacaré ficou ótima.', 'Sua capivara ganhou um amigo: um tatu que tem medo do escuro e dorme de lanterna.'],
    receitas: ['Você testou a mesma receita três vezes pra acertar a medida. ' + (fm ? 'A família' : 'A vizinhança') + ' engordou dois quilos em nome da literatura.', 'Você escreveu "sal a gosto" e sentiu que traiu a precisão científica.'],
    autoajuda: ['Você escreveu o capítulo "Acorde às 5h" às 11h da manhã. Ninguém precisa saber.', 'Você inventou uma sigla motivacional de sete letras. Já esqueceu o que era o "R".'],
    biografia: dono ? [`Você escreveu o capítulo sobre a juventude ${dono} e descobriu, numa foto, que o penteado era de propósito.`, `Você tentou contar uma história ${dono} com as palavras ${w.cg === 'f' ? 'dela' : 'dele'}. Na terceira tentativa, ouviu a voz.`]
      : [`Você escreveu ${M ? `o capítulo de quando tinha ${M.age} anos` : 'sobre a infância'} e ${fm ? 'ligou pra família pra confirmar a data. Cada um lembrava de um jeito.' : 'foi conferir a data nas fotos antigas. Cada foto lembrava de um jeito.'}`, `Você chegou no capítulo da adolescência e decidiu pular uns detalhes. Pelo bem ${fm ? 'da família' : 'de todos os envolvidos'}.`]
  }[k] || [];
  const narr = !['poesia', 'receitas', 'autoajuda', 'biografia'].includes(k), teen = G.me.age < 18, pal = royalOn(G), LG = B.sys.longas || {};
  const cp = LG.capitulo && LG.capitulo(G, w); if (cp) return cp; // o primo, a mesa e a idade (longas_fases.js)
  const n = (s => (s && s.b || []).length)(G.lv);
  const PRI = 'Você passou a tarde escolhendo o nome de um personagem. Escolheu o do seu primo. Ele vai descobrir.';
  const r = fresh('esc', esp.concat([
    'Você escreveu doze páginas, apagou dez e ficou com a melhor frase da semana.',
    teen ? 'Você escreveu no fundo do caderno, durante a aula. A professora confiscou, leu e devolveu no fim da aula pedindo a continuação.' : 'Escrito de madrugada, com café frio e a certeza de que você é gênio. De manhã, achou só bom.',
    narr && (!LG.primoSolto || LG.primoSolto(G)) ? PRI : null,
    narr ? 'Um personagem que só ia abrir a porta ficou para o jantar. Agora ele tem opinião.' : 'Você cortou a parte de que mais gostava. O texto melhorou e você ficou de mal com ele.',
    narr ? `O capítulo ${c} acabou dois parágrafos antes do que você queria. Você insistiu. Ele estava certo.` : 'Você leu em voz alta para o espelho do banheiro. O espelho embaçou, e você aceitou como elogio.',
    !teen ? 'O vizinho furou a parede o dia inteiro. Tem uma obra no seu capítulo, e ficou ótima.' : null,
    !teen ? 'Você saiu para comprar pão, voltou com um diálogo inteiro e sem pão.' : null,
    n >= 2 ? 'Você achou uma palavra repetida onze vezes. Trocou dez. A décima primeira era a certa.' : null,
    n >= 2 ? 'Você jurou que este seria mais curto que o anterior. O capítulo de hoje não foi avisado.' : null,
    n >= 3 ? 'Perguntaram em que parte você está. Você respondeu “no meio”, como responde desde o primeiro livro.' : null,
    n >= 4 ? 'A cadeira de escrever já tem a sua forma. Quem senta nela por engano levanta com uma ideia.' : null,
    teen ? 'Você escreveu no recreio, no ônibus da escola e debaixo do cobertor com a lanterna do celular.' : pal ? 'Você escreveu na biblioteca do palácio, entre um retrato a óleo do tataravô e um mordomo que tossia de cinco em cinco minutos.' : 'Você escreveu no ônibus, no intervalo e na fila do banco. O livro andou; a fila, não.',
    k === 'poesia' ? 'Rendeu: oito poemas numa tarde, sem olhar o celular. Bom, olhou duas vezes.' : 'Rendeu: um capítulo inteiro sem olhar o celular. Bom, olhou duas vezes.'
  ]));
  if (r === PRI && LG.primo) LG.primo(G);
  return r;
};
const BLK_ON = t => fresh('blk', [
  `🧱 Bloqueio criativo: você olhou para a página em branco de "${t}" e a página olhou de volta. Ganhou ela.`,
  `🧱 Bloqueio criativo. Você reorganizou a estante por cor, lavou a louça, trocou a lâmpada... tudo, menos escrever "${t}".`,
  `🧱 Bloqueio criativo: a primeira frase do próximo capítulo de "${t}" já foi escrita e apagada 47 vezes.`,
  `🧱 Bloqueio criativo: você decidiu que "${t}" precisava de "pesquisa". A pesquisa envolveu muita série e cochilo.`
]);
const BLK_OFF = t => fresh('blkoff', [
  `💡 O bloqueio passou do nada, no meio do banho. Você saiu pingando pra anotar a ideia de "${t}".`,
  `💡 O bloqueio acabou numa fila de banco: uma senhora contou uma história e você soube na hora como continuar "${t}".`,
  `💡 Você sonhou com o final de "${t}" e acordou às 4h pra escrever. O bloqueio foi embora sem se despedir.`
]);
const BLK_SES = () => fresh('blkses', [
  'Ainda no bloqueio: você escreveu uma frase, achou ótima, achou péssima e apagou. Saldo do dia: um título de capítulo.',
  'Ainda no bloqueio: você trocou a fonte do arquivo três vezes. Não ajudou, mas ficou bonito.',
  'Ainda no bloqueio: você escreveu um parágrafo inteiro só pra provar que consegue. Consegue. Só não serve.'
]);
const GAV_T = t => fresh('gav', [
  `🗄️ "${t}" foi parar na gaveta: faz tempo que não ganha um capítulo novo. Mora lá agora, entre os manuais de eletrodoméstico e uma pilha sem carga.`,
  `🗄️ Você abriu o arquivo de "${t}" pra continuar, leu o primeiro parágrafo e fechou. O livro mudou de endereço: agora mora na gaveta.`,
  `🗄️ O manuscrito de "${t}" está na gaveta, pegando poeira. Em festa, você ainda diz que está "quase pronto".`
]);
const NV = { romance: 'romance', policial: 'livro policial', fantasia: 'fantasia', poesia: 'poesia', infantil: 'livro infantil', receitas: 'livro de receitas', autoajuda: 'autoajuda', biografia: 'biografia', relato: 'relato de viagem' };
const REJ = (ed, b) => fresh('rej', [
  `A ${ed} respondeu com toda a educação do mundo: "Seu livro não se encaixa na nossa linha editorial." Você foi conferir: a linha editorial deles é livro de colorir.`,
  `A ${ed} devolveu "${b.t}" com uma mancha de café na página 3 e um bilhete: "Não é você, somos nós." Foi você.`,
  `Resposta automática da ${ed}: "Responderemos em até 18 meses." O "não" chegou em dez minutos, assinado pelo mesmo robô.`,
  `A ${ed} elogiou "a coragem de usar ponto e vírgula" e recusou mesmo assim.`,
  `A estagiária da ${ed} leu até o capítulo 2 e mandou: "Amei!!! Mas a chefe disse que não. Bjs."`,
  `A ${ed} pediu que você cortasse 300 páginas. Seu livro tem 280.`,
  `A ${ed} disse que ${NV[b.g] || 'livro assim'} "não vende". No mês seguinte, lançou um igualzinho ao seu.`
]);
const ACEITE = (ed, b) => fresh('ok', [
  `A ${ed} ligou: QUER PUBLICAR "${b.t}"! Você deixou o celular cair dentro do café e atendeu mesmo assim.`,
  b.rj ? `Depois de ${b.rj === 1 ? 'uma recusa' : num(b.rj) + ' recusas'}, veio o sim: a ${ed} vai publicar "${b.t}". Você imprimiu o e-mail e colou na geladeira.` : `A ${ed} respondeu em duas semanas, o que já é um milagre, e com um sim, o que é outro: "${b.t}" vai virar livro de verdade.`,
  `Contrato assinado com a ${ed}! Você leu as 14 páginas de letras miúdas, entendeu metade e assinou com a caneta guardada pra ocasião.`
]);
const quemFoi = G => {
  const fam = (G.npcs || []).filter(p => p.alive && !p.away && p.age >= 5 && aqui(G, p) && ['mae', 'pai', 'conjuge', 'noivo', 'namorado', 'filho', 'irmao', 'avo', 'melhoramigo', 'amigo', 'neto'].includes(p.rel) && (p.rel !== 'amigo' || (p.bond || 0) >= 50));
  const ns = B.shuffle(fam).sort((a, b) => (a.rel === 'amigo' ? 1 : 0) - (b.rel === 'amigo' ? 1 : 0)).slice(0, 3), resto = fam.filter(p => !ns.includes(p) && !/amigo$/.test(p.rel)).length;
  if (!ns.length) return fresh('quem', ['dois vizinhos, o carteiro e um senhor que vai a todo lançamento', 'a moça da padaria, um casal de vizinhos e três leitores do Bobogram', 'meia dúzia de conhecidos e um vizinho que nunca tinha dito nem bom dia']);
  return joinE(ns.map(F).concat(resto >= 2 ? ['o resto da família'] : [fresh('quem2', ['uma dupla de vizinhos', 'três colegas', 'meia dúzia de conhecidos'])]));
};
const LANCA = (G, b) => {
  if (royalOn(G)) return 'O lançamento foi no salão nobre do palácio, com a Guarda Real organizando a fila e um mordomo carimbando "Exemplar Real" em cada livro.';
  const onde = langOf(G) === 'pt' && G.country === 'BR' ? B.pick(['na livraria do centro', 'na biblioteca do bairro', 'no café da esquina que também vende livro']) : `numa livraria de ${G.city || 'lá'}`;
  if ((G.fame || 0) >= 50) return `A noite de autógrafos ${onde} teve fila dobrando o quarteirão. Você assinou até a mão travar, e a mão travou antes do quarteirão acabar.`;
  const LG = B.sys.longas || {}, gs = LG.gesso && LG.gesso(G, onde); if (gs) return gs;
  const q = quemFoi(G), r = fresh('lanca', [
    `Noite de autógrafos ${onde}: ${q} na fila, mais duas pessoas que entraram por engano procurando o banheiro. Uma delas comprou o livro.`,
    `Na noite de autógrafos ${onde}, a fila era ${q}. Você autografou 30 livros, 4 guardanapos e o gesso do braço de um menino que só estava passando.`,
    `O lançamento ${onde} teve vinho de caixinha, ${G.country === 'BR' || bornOf(G) === 'BR' ? 'pão de queijo' : 'biscoito de padaria'} e ${q}. Quem cuida do lugar chamou de "sucesso de público", olhando pras cadeiras vazias.`,
    `O lançamento ${onde} reuniu ${q}. Cada um comprou três livros "pra dar de presente". Você sabe em que estante eles vão morar pra sempre.`
  ]);
  if (LG.gessou && r.includes('gesso do braço')) LG.gessou(G);
  return r;
};
// a crítica: jornais e revistas daqui; lá fora, o jornal da cidade (o mesmo nome que o obituário usa)
const CRIT = (q, G) => {
  let jn = null;
  try { if (!['BR', 'BO'].includes(G.country) && B.sys.press && B.sys.press.paper) jn = B.sys.press.paper(G).n; } catch (e) { jn = null; }
  const cad = jn ? `O caderno de cultura do ${jn}` : 'O Caderno Bobo de Cultura', rev = jn ? 'A principal revista literária de lá' : 'A Revista Leia Bobo', jor = jn ? `do ${jn}` : 'do Jornal da Bobolândia';
  return q < 40 ? fresh('crit0', [
    `${cad} chamou o livro de "corajoso", que é o adjetivo que crítico usa quando não tem coragem de dizer o resto.`,
    'Uma resenha no Bobogram disse: "li numa tarde só, infelizmente".',
    `A crítica ${jn ? 'da principal revista literária de lá' : 'da Revista Leia Bobo'} foi curta: "Tem capa."`
  ]) : q < 70 ? fresh('crit1', [
    `${rev} deu três estrelas e meia: "promissor, apesar das vírgulas".`,
    `O crítico ${jor} elogiou o capítulo 4 e fingiu que o resto não existia.`,
    'Um clube do livro do bairro escolheu o seu livro do mês. Discutiram mais o bolo do que o livro, mas escolheram.'
  ]) : fresh('crit2', [
    `${cad} chamou de "a revelação do ano". Você imprimiu e colou na geladeira, do lado do boletim antigo.`,
    `${rev} deu cinco estrelas e uma frase pra capa da segunda edição: "Impossível largar (tentei)."`,
    `O crítico mais rabugento ${jor} escreveu: "Gostei." Os colegas dele acharam que era piada.`
  ]);
};

// ======================================================================
// ações: começar, escrever, engavetar, retomar
// ======================================================================
const novoW = (G, k, t, extra) => Object.assign({ t, g: k, p: 0, q: 0, n: 0, y0: G.year, ly: G.year }, extra || {});
const startBook = async () => {
  const G = B.G, s = st(G);
  if (s.w) return { t: `Um livro de cada vez: "${s.w.t}" ainda está esperando o ponto final.`, icon: '📝' };
  const ks = Object.keys(GEN).filter(k => genOk(G, k));
  if (!ks.length) return null;
  const rec = recDaFamilia(G).length;
  const i = await UI().modal({ icon: '📝', title: 'Que livro vai ser?', text: 'Escolha o gênero. Você pode mudar de ideia no meio, como todo escritor, mas não pode mudar de gênero.', choices: ks.map(k => ({ t: `${genI(k)} ${genN(k, G)}`, sub: k === 'receitas' && rec ? 'O caderno de receitas da família vira livro' : gdef(k).sub })).concat([{ t: 'Deixar pra depois' }]) });
  if (typeof i !== 'number' || i < 0 || i >= ks.length || !B.G || B.G !== G || G.dead) return null;
  const k = ks[i];
  const j = await UI().modal({ icon: genI(k), title: 'E o título?', text: 'Todo livro começa pelo título. Alguns ficam só no título.', choices: [{ t: '✏️ Escrever o meu título' }, { t: '🎲 Sortear um título' }] });
  let t = null;
  if (j === 0) t = cleanT(await UI().ask('Título do livro', 'Como o livro vai se chamar?', '', { icon: '✏️', max: 48 }));
  if (!t) t = rollTitle(G, k);
  if (st(G).w) return null;
  st(G).w = novoW(G, k, t);
  const abre = {
    fanfic: `Você abriu o Bobopad e criou "${t}". Capítulo 1 postado de madrugada, com ${g('nota do autor', 'nota da autora')} implorando por comentários.`,
    receitas: rec ? `Você abriu o caderno de receitas da família e decidiu: vai virar livro. Título: "${t}". Primeira tarefa: decifrar a letra de quem escreveu.` : `Você começou "${t}": um livro de receitas sem medida certa, do jeito que a família sempre cozinhou.`,
    biografia: royal(G) ? `Você começou a escrever as suas memórias reais: "${t}". O secretário da Casa Real já pediu pra ler antes.` : `Você começou a escrever a sua própria história: "${t}". O capítulo 1 começa no dia em que você nasceu, e você já discorda da versão da sua mãe.`
  }[k];
  const nb = pubsOf(st(G)).length, um = UM[k] || 'um livro', outra = nb >= 2 ? fresh('abre', [
    `“${t}”: ${um}. Você comprou o mesmo caderno de sempre, na mesma papelaria, e a moça já nem perguntou.`,
    `Você começou “${t}”, ${um}. Tinha prometido descansar um ano. Descansou uma quinta-feira.`,
    `Mais um: “${t}”, ${um}. A primeira página ficou pronta. Ela sempre fica pronta.`,
    `Você escreveu “${t}” no alto da folha, sublinhou e foi fazer café. É ${um}, e o café ajudou.`,
    `“${t}” começou numa nota fiscal, no balcão da farmácia. Vai ser ${um}, se você achar a nota.`
  ]) : '';
  return { t: abre || outra || `Você abriu um caderno novo e escreveu na primeira página: "${t}", ${UM[k] || 'um livro'} de ${G.me.first} ${G.me.last}. Agora só falta o resto.`, icon: genI(k), c: 'good', keep: true };
};
const fimW = (G, s) => {
  const w = s.w; if (!w) return '';
  s.w = null;
  const b = { t: w.t, g: w.g, y: G.year, q: Math.round(w.q || 30), st: 'ms' };
  if (w.cela || G.prison) b.cela = 1;
  if (w.co) { b.co = w.co; b.cg = w.cg; }
  s.b.push(b);
  if (!s.fin) { s.fin = 1; B.memory(`Terminou de escrever o primeiro livro, "${w.t}"`, '✍️'); }
  if (w.co) B.memory(`Terminou o livro "${w.t}", que ${w.co} deixou na gaveta`, '📜');
  let t = `✍️ Ponto final! Você terminou "${w.t}". ${QFIM(b.q)}`;
  if (G.prison) {
    const P0 = G.prison;
    if (P0.left > 1 && (s.rem == null || G.year - s.rem >= 3)) { P0.left--; s.rem = G.year; t += ` O juiz aceitou o manuscrito pela remição de pena pelo estudo e pela escrita: 1 ano a menos ${juv(G) ? 'de internação' : 'atrás das grades'}.`; }
    try { const H = B.sys.heist; if (H && H.st && !H.st().book && w.g !== 'fanfic') { H.st().book = w.g === 'policial' ? 'romance' : w.g === 'poesia' ? 'poesia' : 'memorias'; b.hz = 1; } } catch (e) { }
  }
  return t;
};
const session = () => {
  const G = B.G, s = st(G), w = s.w;
  if (!w) return null;
  if (G.prison) return celaSession();
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('lv_esc', 2)) return { t: 'Dois capítulos por ano é o seu ritmo. O resto do tempo é pra viver as coisas que vão virar capítulo.', icon: '😮‍💨' };
  B.bigUse();
  w.ly = G.year; w.n = (w.n || 0) + 1;
  B.skill('escrita', B.rand(1, 3));
  let txt;
  if (w.blk > 0) {
    if (B.chance(0.35)) { w.blk = 0; w.p = Math.min(100, w.p + B.rand(6, 12)); txt = `Você forçou, forçou e saiu! O bloqueio quebrou no meio de uma frase sobre ${B.pick(['pastel de feira', 'o vizinho do 302', 'um guarda-chuva perdido'])}, e o resto veio junto.`; }
    else { w.p = Math.min(99, w.p + B.rand(1, 3)); txt = BLK_SES(); }
  } else {
    const gain = Math.round((5 + sk() * 0.08 + B.rand(0, 6) + (B.trait('esforcado') ? 3 : 0) - (B.trait('preguicoso') ? 2 : 0)) * gdef(w.g).len);
    const qs = qSample(G, w.g);
    w.q = Math.round(((w.q || 0) * (w.n - 1) + qs) / w.n);
    w.p = Math.min(100, w.p + Math.max(3, gain));
    txt = ESC_T(w);
  }
  if (w.p >= 100) return { t: `${txt} ${fimW(G, s)}`, icon: '✍️', c: 'good', keep: true };
  // o segundo capítulo do ano só acerta a conta da linha do primeiro
  const fim = `("${w.t}" está em `, blk = (G.log[G.log.length - 1] || {}).items || [], ant = blk.find(x => x && typeof x.t === 'string' && x.t.includes(fim) && /%\.\)$/.test(x.t));
  if (ant) ant.t = ant.t.slice(0, ant.t.lastIndexOf(fim)) + `${fim}${w.p}%.)`;
  return { t: `${txt} ("${w.t}" está em ${w.p}%.)`, icon: genI(w.g), c: 'good', keep: true, nolog: !!ant };
};
const drawer = async () => {
  const G = B.G, s = st(G), w = s.w; if (!w) return null;
  const ok = await UI().confirm('Engavetar?', `"${w.t}" está em ${w.p}%. Na gaveta ele fica guardado, e dá pra tirar de lá quando quiser. (Quase ninguém tira.)`, 'Engavetar', 'Continuar escrevendo', '🗄️');
  if (!ok || st(G).w !== w) return null;
  s.w = null;
  s.b.push({ t: w.t, g: w.g, y: G.year, q: Math.round(w.q || 30), st: 'gav', p: Math.round(w.p), n: w.n || 0, co: w.co, cg: w.cg, cela: w.cela });
  return { t: `Você guardou "${w.t}" na gaveta, embaixo dos ${B.age() < 18 ? 'boletins' : 'boletos'} e de um carregador que não é de nada. Um dia você volta. (Será?)`, icon: '🗄️', keep: true };
};
const retake = async b => {
  const G = B.G, s = st(G);
  if (!s.b.includes(b) || b.st !== 'gav') return null;
  if (b.p >= 100) {
    const ok = await UI().confirm('Tirar da gaveta?', `"${b.t}" está pronto. Tirar da gaveta e pensar em publicar?`, 'Tirar da gaveta', 'Deixar lá', '🗄️');
    if (!ok) return null;
    b.st = 'ms'; delete b.p;
    return { t: `Você tirou "${b.t}" da gaveta, soprou a poeira e releu a primeira página. Continua bom. Talvez esteja na hora.`, icon: '📖', keep: true };
  }
  if (s.w) return { t: `Você já está escrevendo "${s.w.t}". Um livro de cada vez.`, icon: '📝' };
  const ok = await UI().confirm('Tirar da gaveta?', `"${b.t}" parou em ${b.p}%. Voltar a escrever?`, 'Voltar a escrever', 'Deixar lá', '🗄️');
  if (!ok || st(G).w) return null;
  s.b.splice(s.b.indexOf(b), 1);
  s.w = novoW(G, b.g, b.t, { p: b.p || 0, q: b.q || 30, n: b.n || 1, co: b.co, cg: b.cg, cela: b.cela });
  return { t: fresh('ret', [`Você tirou "${b.t}" da gaveta, releu tudo e ficou com vergonha de metade. A outra metade é a razão de continuar.`, `De volta a "${b.t}"! Você nem lembrava do nome do protagonista, mas lembrou do porquê de ter começado.`, `"${b.t}" saiu da gaveta com cheiro de papel velho e uma barata morta no capítulo 3. Bora.`]), icon: '📖', c: 'good', keep: true };
};

// ======================================================================
// na cela (remição pela escrita) — o livro da cela do heist.js continua valendo; aqui é o caminho pelo menu
// ======================================================================
const CELA_G = ['biografia', 'policial', 'poesia', 'romance'];
const celaTitle = (G, k) => {
  const a = ({
    biografia: [juv(G) ? `Memórias de ${g('um Bobo', 'uma Boba')} na Unidade` : `Memórias de ${g('um Bobo', 'uma Boba')} Atrás das Grades`, 'Liberdade, Ainda Que Tardia (Bem Tardia)'],
    policial: ['O Delegado Bigodudo', 'O Caso da Colher Sumida', 'Crime no Pavilhão B'],
    poesia: ['Sol Quadrado', 'Versos de Grade em Grade', 'Poemas do Banho de Sol'],
    romance: ['Cartas Para Quem Ficou Lá Fora', 'Amor em Dia de Visita', 'Te Espero no Portão']
  })[k] || ['O Livro da Cela'];
  return semRepetir(G, a, x => x[0]);
};
const celaStart = async () => {
  const G = B.G, s = st(G);
  if (s.w) return null;
  const ks = CELA_G.filter(k => k !== 'biografia' || (!bioAny(G) && G.me.age >= 16));
  const nm = { biografia: '📜 Memórias', policial: '🔎 Romance policial', poesia: '🪶 Poesia', romance: '💘 Romance' };
  const i = await UI().modal({ icon: '✍️', title: juv(G) ? 'Um livro no alojamento' : 'Um livro na cela', text: 'Um caderno de brochura, um toquinho de lápis e tempo de sobra. O que vai ser?', choices: ks.map(k => ({ t: nm[k], sub: `"${celaTitle(G, k)}"` })).concat([{ t: 'Deixar pra depois' }]) });
  if (typeof i !== 'number' || i < 0 || i >= ks.length || st(G).w || !G.prison) return null;
  const k = ks[i];
  s.w = novoW(G, k, celaTitle(G, k), { cela: 1 });
  return { t: `Você escreveu na capa do caderno: "${s.w.t}". ${juv(G) ? 'Os colegas da ala' : g('Os colegas de cela', 'As colegas de cela')} já querem saber se vão aparecer na história.`, icon: '✍️', c: 'good', keep: true };
};
const celaSession = () => {
  const G = B.G, s = st(G), w = s.w; if (!w || !G.prison) return null;
  if (!B.limit('lv_cela', 1)) return { t: 'Por hoje chega: o toquinho de lápis precisa descansar (e você também).', icon: '✏️' };
  w.ly = G.year; w.n = (w.n || 0) + 1;
  B.skill('escrita', B.rand(2, 4));
  const qs = qSample(G, w.g);
  w.q = Math.round(((w.q || 0) * (w.n - 1) + qs) / w.n);
  w.p = Math.min(100, w.p + Math.round((10 + sk() * 0.1 + B.rand(0, 6)) * gdef(w.g).len * 1.3));
  const J = juv(G);
  const txt = fresh('cela', [
    `Você escreveu um capítulo com um toquinho de lápis, no caderno de brochura. ${J ? 'O colega de quarto' : g('O colega de cela', 'A colega de cela')} leu por cima do seu ombro e pediu pra virar personagem.`,
    `Você escreveu na hora do banho de sol, encostad${o()} na parede. Saiu um capítulo inteiro e um bronzeado só de um lado.`,
    `Você leu o capítulo novo em voz alta no pátio. ${J ? 'A ala inteira' : 'O pavilhão inteiro'} ficou em silêncio, o que aqui dentro é quase um prêmio.`,
    'O lápis acabou no meio da frase. Você trocou dois pudins por uma caneta e terminou o capítulo.'
  ]);
  if (w.p >= 100) return { t: `${txt} ${fimW(G, s)}`, icon: '✍️', c: 'good', keep: true };
  return { t: `${txt} ("${w.t}" está em ${w.p}%.)`, icon: '✍️', c: 'good', keep: true };
};

// ======================================================================
// publicação
// ======================================================================
const publish = (G, b, k, ed, opt = {}) => {
  const s = st(G), L = [];
  b.st = k; b.py = G.year; b.ed = ed; b.lump = 0;
  if (b.hz) { try { const H = B.sys.heist; if (H && H.st) H.st().book = null; } catch (e) { } b.hz = 0; }
  if (k === 'pub' || k === 'ebook') {
    const tr = trTitle(G, b);
    if (tr) { const rep = s.b.filter(x => x !== b && x.tr && x.tr.indexOf(tr) === 0).length; b.tr = rep ? `${tr} ${rep + 1}` : tr; }
  }
  if (k === 'pub') {
    let n = Math.max(20, Math.round(baseCopies(G, b) * B.randf(0.5, 1.6)));
    if (n >= 60000) b.bs = 1;
    else if (B.chance(bsChance(G, b))) { b.bs = 1; n = Math.max(n, B.rand(60, 200) * 1000); }
    b.n = n; b.ly = n;
    const v = pagar(n * P(ROY.pub));
    if (!opt.noAccept) L.push(ACEITE(ed, b));
    L.push(LANCA(G, b), CRIT(b.q || 0, G));
    const tl = trLine(G, b); if (tl) L.push(tl);
    if (b.bs) {
      B.fame((G.fame || 0) < 30 ? 15 : 8); B.followers(Math.round(n * 0.3)); B.stat('hap', 15);
      L.push(`🌟 VIROU BEST-SELLER! "${b.t}" chegou ao primeiro lugar da lista dos mais vendidos, à frente de um livro de colorir para adultos e de uma dieta da lua. ${exs(n)} no primeiro ano e ${R$(v)} em direitos autorais.`);
      B.memory(`Virou best-seller com "${b.t}"`, '🌟');
    } else {
      B.fame(n > 5000 ? 2 : 1); B.stat('hap', 8);
      L.push(`No primeiro ano: ${exs(n)} vendidos e ${R$(v)} de direitos autorais${n < 1500 ? ' (dez por cento do preço de capa: é o que cabe a quem escreve)' : ''}.`);
      B.memory(`Lançou o livro "${b.t}"`, '📚');
    }
  } else if (k === 'ebook') {
    const n = Math.max(3, Math.round(baseCopies(G, b) * 0.3 * B.randf(0.4, 1.4)));
    b.n = n; b.ly = n;
    const v = pagar(n * P(ROY.ebook));
    B.stat('hap', 5);
    L.push(`"${b.t}" entrou na loja de e-books do Bobogle Livros. No primeiro ano: ${exs(n)} vendidos e ${R$(v)}. ${fresh('ebook', [B.parents().some(p => p.g === 'f' && !p.away) ? 'Sua mãe comprou três vezes porque não achava onde tinha baixado.' : 'Um primo comprou três vezes porque não achava onde tinha baixado.', 'Uma resenha de uma estrela reclamou que "o livro é muito comprido". Era um livro.', 'A capa que você fez no celular foi elogiada por três pessoas, todas parentes.'])}`);
    const tl = trLine(G, b); if (tl) L.push(tl);
    B.memory(`Lançou o e-book "${b.t}"`, '📚');
  } else if (k === 'graf') {
    const sold = Math.min(300, Math.round(B.rand(15, 45) + baseCopies(G, b) * 0.06 * B.randf(0.5, 1.5)));
    b.n = sold; b.enc = 300 - sold; b.ly = 0;
    const v = pagar(sold * P(ROY.graf));
    B.stat('hap', 6);
    L.push(`A ${ed} entregou 300 exemplares de "${b.t}" em caixas de papelão. ${LANCA(G, b)}`);
    L.push(b.enc > 0 ? `Você vendeu ${exs(sold)} de mão em mão (${R$(v)}). Os outros ${b.enc} estão ${naGar(G)}, servindo de banquinho.` : `Esgotou! Você vendeu os 300 de mão em mão (${R$(v)}) e ainda tem gente pedindo.`);
    B.memory(`Lançou o livro "${b.t}" pela gráfica do bairro`, '📚');
  }
  s.pub = (s.pub || 0) + 1;
  return L.filter(Boolean).join(' ');
};
const submit = b => {
  const G = B.G;
  if (G.me.age < 18) return { t: 'As editoras pedem contrato assinado por adulto. Por enquanto, o livro espera (ou vai pro Bobopad).', icon: '📮' };
  if (!B.limit('lv_ed', 2)) return { t: 'Você já mandou o manuscrito duas vezes este ano. Editora tem fila; a sua paciência, também.', icon: '📮' };
  const ed = edPick(G);
  const ch = B.clamp(0.08 + ((b.q || 30) - 40) * 0.008 + Math.min(0.35, (G.fame || 0) / 200) + (b.rj || 0) * 0.05 + (b.cela ? 0.08 : 0) + (b.co ? 0.06 : 0) + (royal(G) ? 0.4 : 0), 0.03, 0.92);
  if (B.chance(ch)) return { t: publish(G, b, 'pub', ed), icon: b.bs ? '🌟' : '📚', c: b.bs ? 'good big' : 'good', confetti: !!b.bs, keep: true };
  b.rj = (b.rj || 0) + 1;
  B.stat('hap', -2);
  const extra = { 3: ' (Terceira recusa. Dizem que o primeiro livro de muita gente famosa ouviu mais "não" que isso.)', 5: ' (Quinta recusa. As cartas agora moram numa pasta, e a pasta já tem nome.)', 8: ' (Oitava recusa. O carteiro já entrega com cara de pena.)' }[b.rj] || '';
  return { t: REJ(ed, b) + extra, icon: '📭', c: 'bad', keep: true };
};
const pubOpts = (G, b) => {
  const a = G.me.age, out = [];
  if (b.g === 'fanfic' || a < 18) out.push({ k: 'net', t: '📱 Postar no Bobopad', sub: 'De graça, capítulo por capítulo' });
  if (a >= 18 && b.g !== 'fanfic') {
    out.push({ k: 'ed', t: '📮 Mandar para editoras', sub: b.rj ? `${pl(b.rj, 'recusa', 'recusas')} até agora` : 'Até 2 envios por ano' });
    out.push({ k: 'ebook', t: '💻 Publicar e-book por conta própria', sub: `Capa ${R$(P(400))}` });
    if (!royalOn(G)) out.push({ k: 'graf', t: '🖨️ Gráfica do bairro: 300 exemplares', sub: R$(P(2400)) });
  }
  if (b.g !== 'fanfic') out.push({ k: 'fam', t: '🎁 Imprimir só para a família', sub: a < 18 ? 'A gráfica é por conta de quem cuida de você' : `${R$(P(300))} · 20 exemplares` });
  out.push({ k: 'gav', t: '🗄️ Guardar na gaveta' });
  return out;
};
const pubMenu = async b => {
  const G = B.G, s = st(G);
  if (!s.b.includes(b) || b.st !== 'ms') return null;
  if (G.prison) return { t: `"${b.t}" está pronto, mas publicar daqui de dentro não dá. Fica guardado até a liberdade.`, icon: '📦' };
  const ops = pubOpts(G, b);
  const i = await UI().modal({ icon: genI(b.g), title: `“${b.t}”`, text: `${genN(b.g, G)} · ${qWord(b.q || 30, 1)}. E agora?`, choices: ops.map(x => ({ t: x.t, sub: x.sub })).concat([{ t: 'Pensar mais um pouco' }]) });
  if (typeof i !== 'number' || i < 0 || i >= ops.length || b.st !== 'ms' || B.G !== G || G.dead) return null;
  const k = ops[i].k;
  if (k === 'ed') return submit(b);
  if (k === 'ebook') {
    if (!B.pay(P(400))) return { t: `A capa custa ${R$(P(400))}, e a conta não deixa. O livro espera.`, icon: '💸' };
    return { t: publish(G, b, 'ebook', 'Bobogle Livros'), icon: '💻', c: 'good', keep: true };
  }
  if (k === 'graf') {
    if (!B.pay(P(2400))) return { t: `A gráfica cobra ${R$(P(2400))} pelos 300 exemplares, adiantado. Fica pra quando sobrar.`, icon: '💸' };
    return { t: publish(G, b, 'graf', B.pick([G.country === 'BR' ? 'Gráfica Rápida do Seu Zé' : 'Gráfica Papel & Pressa', 'Gráfica Expressa da Esquina', 'Tipografia Boa Vista'])), icon: '🖨️', c: 'good', keep: true };
  }
  if (k === 'fam') {
    if (G.me.age < 18) { const fp = B.sys.acts && B.sys.acts.famPay; if (fp && !fp(P(150))) return { t: 'Disseram que a gráfica fica pra depois: o orçamento de casa este ano não deixa.', icon: '💸' }; }
    else if (!B.pay(P(300))) return { t: `A gráfica cobra ${R$(P(300))} por 20 exemplares. Fica pra quando sobrar.`, icon: '💸' };
    b.st = 'fam'; b.py = G.year; b.n = 20;
    const fam = (G.npcs || []).filter(p => p.alive && !p.away && p.age >= 6 && ['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo', 'neto', 'tio', 'primo'].includes(p.rel));
    fam.forEach(p => B.bond(p, B.rand(3, 6)));
    B.stat('hap', 6);
    B.memory(`Deu à família o livro "${b.t}"`, '🎁');
    // morando fora, o livro vai pelo correio; sem parentes, fica com quem está por perto
    const longe = fam.filter(p => !aqui(G, p)), alvo = B.shuffle(longe.length ? longe : fam).slice(0, 3), nl = alvo.length, sob = 20 - fam.length;
    const deu = !fam.length ? 'distribuiu entre os amigos, os vizinhos e a moça da padaria, todos com dedicatória' : longe.length ? `${fam.length === 1 ? 'mandou o primeiro pelo correio, com dedicatória e um selo bonito' : 'mandou pelo correio um pra cada pessoa da família, com dedicatória e um selo bonito'}` : fam.length === 1 ? 'entregou o primeiro em mãos, com dedicatória' : 'deu um pra cada pessoa da família, com dedicatória';
    const leu = !nl ? 'A moça da padaria leu entre uma fornada e outra e já perguntou do próximo' : `${joinE(alvo.map(F))} ${nl === 1 ? 'leu' : 'leram'} ${longe.length ? 'no dia em que a caixa chegou' : 'na mesma semana'}${b.g === 'biografia' ? ` e ${nl === 1 ? 'descobriu' : 'descobriram'} muita coisa` : ''}`;
    const crit = alvo.find(p => p.age >= 14);
    const fim = fresh('famfim', [
      'Um exemplar já virou apoio de vaso.',
      'Alguém leu a dedicatória em voz alta e precisou parar no meio.',
      crit ? `${F(crit)} marcou a lápis os erros de digitação, contou onze e devolveu a lista com um coração no fim.` : null,
      sob >= 3 ? `Os ${sob} que sobraram moram numa caixa com a etiqueta "NETOS, UM DIA".` : null,
      'Um deles ficou na mesa de centro, com a capa pra cima, esperando visita.',
      'O seu ficou na cabeceira. Você relê a página 12 quando o dia é ruim.'
    ]);
    return { t: `Você imprimiu 20 exemplares de "${b.t}" e ${deu}. ${leu}. ${fim}`, icon: '🎁', c: 'good' };
  }
  if (k === 'net') {
    let n = Math.round((20 + (b.q || 30) * (b.q || 30) * 0.4) * B.randf(0.3, 3) * (b.g === 'fanfic' ? 2 : 1));
    const viral = B.chance(0.03);
    if (viral) n *= 50;
    b.st = 'net'; b.py = G.year; b.n = n;
    if (b.g === 'fanfic') s.o.f = (s.o.f || 0) + 1;
    B.followers(Math.round(n * 0.01)); B.stat('hap', viral ? 10 : 4);
    if (viral) B.memory(`Viralizou no Bobopad com "${b.t}"`, '📱');
    return { t: viral ? `"${b.t}" VIRALIZOU no Bobopad: ${num(n)} leituras, fanarts e um debate de três dias sobre o capítulo 9. Você ainda nem sabe responder tanto comentário.` : `Você postou "${b.t}" no Bobopad. ${num(n)} leituras, ${B.rand(3, 90)} comentários e um "cadê o próximo??" de alguém do outro lado do mundo.`, icon: '📱', c: 'good', keep: true };
  }
  if (k === 'gav') { b.st = 'gav'; b.p = 100; return { t: `"${b.t}" foi pra gaveta, pronto e guardado. "Ainda falta revisar", você diz pra si mesm${o()}.`, icon: '🗄️', keep: true }; }
  return null;
};

// ======================================================================
// telas
// ======================================================================
const skWord = v => (B.sys.acts && B.sys.acts.skillWord ? B.sys.acts.skillWord(v) : String(v));
const view = () => {
  const G = B.G, s = st(G), w = s.w, items = [];
  if (G.prison) return viewCela();
  items.push({ note: `✍️ Escrita: ${sk()} (${skWord(sk())})${s.pub ? ` · ${pl(s.pub, 'livro publicado', 'livros publicados')}` : ''}. Cada capítulo é um compromisso grande do ano; o resto o livro anda sozinho, se você não largar.` });
  items.push({ h: 'Em andamento' });
  if (w) {
    items.push({ icon: genI(w.g), t: `“${w.t}”`, s: `${genN(w.g, G)} · ${w.blk ? 'bloqueio criativo' : qWord(w.q, w.n)}${w.co ? ' · começado por ' + w.co : ''}`, r: Math.round(w.p) + '%', meter: { v: Math.round(w.p), c: '#4d7cfe' } });
    const used = B.used('lv_esc'), cheio = B.used('grande') >= B.BIG_MAX;
    items.push({ icon: '✍️', t: w.g === 'poesia' ? 'Escrever uns poemas' : 'Escrever um capítulo', s: used >= 2 ? 'Já escreveu dois capítulos este ano' : cheio ? 'Agenda do ano lotada' : 'Compromisso grande · até 2 por ano', dis: used >= 2, fn: () => UI().act(session) });
    items.push({ icon: '🗄️', t: 'Engavetar', s: 'Parar por um tempo (ou pra sempre)', fn: () => UI().act(drawer) });
  } else items.push({ icon: '📝', t: 'Começar um livro', s: 'Escolha o gênero e o título', fn: () => UI().act(startBook) });
  const ms = s.b.filter(b => b.st === 'ms');
  if (ms.length) {
    items.push({ h: 'Prontos pra publicar' });
    ms.forEach(b => items.push({ icon: genI(b.g), t: `“${b.t}”`, s: `${genN(b.g, G)} · pronto em ${b.y}${b.rj ? ` · ${pl(b.rj, 'recusa', 'recusas')}` : ''}${b.co ? ' · com ' + b.co : ''}`, go: true, hot: true, fn: () => UI().act(() => pubMenu(b)) }));
  }
  const gv = s.b.filter(b => b.st === 'gav');
  if (gv.length) {
    items.push({ h: 'Na gaveta' });
    gv.forEach(b => items.push({ icon: '🗄️', t: `“${b.t}”`, s: `${genN(b.g, G)} · ${b.p >= 100 ? 'pronto, guardado' : 'parado em ' + b.p + '%'}${b.co ? ' · de ' + b.co : ''}`, fn: () => UI().act(() => retake(b)) }));
  }
  items.push({ h: 'Estante' });
  const n = pubsOf(s).length;
  items.push({ icon: '📚', t: 'Meus livros', s: n ? `${pl(n, 'livro', 'livros')} na estante` : 'Publicados, vendas, prêmios e outras escritas', go: true, fn: () => UI().push(viewShelf) });
  return { title: 'Escrever', items };
};
const viewCela = () => {
  const G = B.G, s = st(G), w = s.w, J = juv(G), items = [];
  items.push({ note: `Tempo é o que não falta ${J ? 'na unidade' : 'na cela'}. Livro terminado aqui dentro pode valer remição: até 1 ano a menos, no máximo uma vez a cada 3 anos.` });
  if (w) {
    items.push({ icon: genI(w.g), t: `“${w.t}”`, s: `${genN(w.g, G)} · ${qWord(w.q, w.n)}`, r: Math.round(w.p) + '%', meter: { v: Math.round(w.p), c: '#4d7cfe' } });
    items.push({ icon: '✏️', t: 'Escrever à mão', s: B.used('lv_cela') ? 'Já escreveu este ano' : 'Caderno de brochura e toquinho de lápis', dis: !!B.used('lv_cela'), fn: () => UI().act(celaSession) });
  } else items.push({ icon: '📝', t: J ? 'Começar um livro no alojamento' : 'Começar um livro na cela', s: 'Memórias, policial, poesia ou romance', fn: () => UI().act(celaStart) });
  s.b.filter(b => b.st === 'ms').forEach(b => items.push({ icon: '📦', t: `“${b.t}”`, s: 'Pronto. Publicar, só depois de sair.' }));
  items.push({ icon: '📚', t: 'Meus livros', go: true, fn: () => UI().push(viewShelf) });
  return { title: J ? 'Escrever na unidade' : 'Escrever na cela', items };
};
const howTxt = (G, b) => {
  const lf = b.tr ? ` · lá fora: “${b.tr}”` : '';
  if (b.st === 'pub') return `${b.doa ? 'direitos doados à biblioteca do presídio' : b.gh ? `com ghostwriter · ${b.ed || 'editora'}` : b.ed || 'editora'}${b.n ? ' · ' + exs(b.n) : ''}${lf}`;
  if (b.st === 'ebook') return `e-book · ${exs(b.n || 0)}${lf}`;
  if (b.st === 'graf') return `gráfica do bairro · ${exs(b.n || 0)}${b.enc ? ` (${b.enc} ${naGar(G)})` : ''}`;
  if (b.st === 'fam') return 'edição da família';
  if (b.st === 'net') return `Bobopad · ${num(b.n || 0)} leituras`;
  return '';
};
const shelfHtml = s => {
  const bk = s.b.filter(b => b.st !== 'net').slice(-24);
  if (!bk.length && !s.w) return '';
  const sp = bk.map(b => `<i class="lv-l${b.bs ? ' bs' : ''}${b.st === 'ms' || b.st === 'gav' ? ' ms' : ''}" style="--c:${COR[b.g] || '#999'};height:${34 + (hash(b.t) % 18)}px" title="${esc(b.t)}"></i>`).join('') + (s.w ? `<i class="lv-l ms" style="--c:#999;height:${Math.max(10, Math.round(s.w.p * 0.4))}px" title="${esc(s.w.t)}"></i>` : '');
  return `<div class="lv-est">${sp}</div><p class="lv-cap">Lombadas coloridas: publicados. Riscadas: manuscritos e o que está na gaveta.</p>`;
};
const viewShelf = () => {
  const G = B.G, s = st(G), items = [];
  const pubs = s.b.filter(b => PUBS.includes(b.st) || b.st === 'net');
  const vend = s.b.filter(b => ['pub', 'ebook', 'graf'].includes(b.st)).reduce((t, b) => t + (b.n || 0), 0);
  const prem = s.b.filter(b => b.pr).length;
  const top = shelfHtml(s);
  if (pubs.length) {
    items.push({ h: 'Publicados', r: vend ? exs(vend) : '' });
    pubs.slice().sort((a, b) => (a.py || 0) - (b.py || 0)).forEach(b => items.push({ icon: genI(b.g), t: `“${b.t}”`, s: `${genN(b.g, G)} · ${b.py || b.y}${b.co ? ' · com ' + b.co : ''} · ${howTxt(G, b)}${b.pr === 2 ? ' · Livro do Ano no Prêmio Bobuti' : b.pr ? ' · Prêmio Bobuti' : ''}${b.fm === 2 ? ' · virou filme' : ''}`, r: b.bs ? '🌟' : b.pr ? '🏆' : '' }));
  }
  const fila = s.b.filter(b => b.st === 'ms' || b.st === 'gav');
  if (fila.length || s.w) {
    items.push({ h: 'Em andamento e na gaveta' });
    if (s.w) items.push({ icon: genI(s.w.g), t: `“${s.w.t}”`, s: `escrevendo · ${Math.round(s.w.p)}%` });
    fila.forEach(b => items.push({ icon: b.st === 'gav' ? '🗄️' : genI(b.g), t: `“${b.t}”`, s: b.st === 'ms' ? 'pronto, esperando publicação' : b.p >= 100 ? 'pronto, na gaveta' : `na gaveta, em ${b.p}%` }));
  }
  if (!pubs.length && !fila.length && !s.w) items.push({ empty: 'Nenhum livro ainda. Toda estante começa vazia.' });
  const O = s.o, out = [];
  if (O.r) out.push({ icon: '🏅', t: 'Concursos de redação', r: num(O.r) });
  if (O.f) out.push({ icon: '📱', t: 'Fanfics', r: num(O.f) });
  if (O.d) out.push({ icon: '📓', t: 'Diários', r: num(O.d) });
  if (O.p) out.push({ icon: '💌', t: 'Poemas para o amor', r: num(O.p) });
  if (O.c) out.push({ icon: '✉️', t: 'Cartas para os netos', r: num(O.c) });
  if (out.length) items.push({ h: 'Outras escritas' }, ...out);
  if (s.fam.length) {
    items.push({ h: 'Estante da família' });
    s.fam.slice().reverse().forEach(x => items.push({ icon: genI(x[2]), t: `“${x[0]}”`, s: `de ${x[1]}${x[3] ? ' · ' + x[3] : ''}${x[5] ? ' · best-seller' : ''}` }));
  }
  items.unshift({ note: `${pl(pubsOf(s).length, 'livro publicado', 'livros publicados')}${vend ? ` · ${exs(vend)} vendidos` : ''}${prem ? ` · ${pl(prem, 'prêmio', 'prêmios')}` : ''}${s.rs ? ` · ${R$(s.rs)} em direitos e prêmios, em valores de hoje` : ''}` });
  return { title: 'Meus livros', top, items };
};
LV.view = view; LV.viewShelf = viewShelf;

B.addMenu('acts', {
  id: 'lv_menu', order: 39, min: 12, top: true, prison: true,
  item: G => {
    const s = G.lv, w = s && s.w;
    if (G.prison) return { icon: '✍️', t: juv(G) ? 'Escrever na unidade' : 'Escrever na cela', s: w ? `“${w.t}” · ${Math.round(w.p)}%` : 'Remição pela escrita', go: true, fn: () => UI().push(view) };
    const ms = s && Array.isArray(s.b) ? s.b.filter(b => b.st === 'ms').length : 0;
    return { icon: '✍️', t: 'Escrever', s: w ? `“${w.t}” · ${Math.round(w.p)}%${w.blk ? ' · bloqueio criativo' : ''}` : ms ? (ms === 1 ? '1 livro pronto pra publicar' : `${ms} livros prontos pra publicar`) : 'Romance, poesia, receitas...', go: true, fn: () => UI().push(view) };
  }
});
B.addMenu('me', {
  id: 'lv_me', order: 64, prison: true,
  cond: G => { const s = G.lv; return !!s && ((Array.isArray(s.b) && s.b.length > 0) || !!s.w || (Array.isArray(s.fam) && s.fam.length > 0)); },
  item: G => { const n = pubsOf(G.lv).length; return { icon: '📚', t: 'Meus livros', s: n ? pl(n, 'livro publicado', 'livros publicados') : 'Manuscritos e a estante da família', go: true, fn: () => UI().push(viewShelf) }; }
});

// ======================================================================
// ciclo do ano: o livro anda sozinho (ou para), bloqueio, gaveta, direitos autorais, prêmio, estreia do filme
// ======================================================================
const tempoLivre = G => {
  const a = G.me.age;
  let t = a < 18 ? 3 : G.job ? ((B.jobDef(G.job.id) || {}).pt ? 4 : 2) : B.inSchool() ? 3 : 6;
  try { const S = B.sys.special; if (S && S.busy) t -= S.busy(G).filter(x => x.k !== 'job').length; } catch (e) { }
  if (B.trait('esforcado')) t += 1.5;
  if (B.trait('preguicoso')) t -= 1.5;
  return Math.max(0.5, t);
};
const vendasDoAno = (G, s) => {
  let tot = 0, best = null;
  for (const b of s.b) {
    if (b.lump || !b.py || b.py >= G.year) continue;
    let n = 0;
    if ((b.st === 'pub' || b.st === 'ebook') && b.ly > 0) {
      const dec = b.bs ? B.randf(0.45, 0.6) : b.st === 'ebook' ? B.randf(0.3, 0.5) : B.randf(0.25, 0.45);
      n = Math.round(b.ly * dec * (b.boost || 1));
      b.boost = 0;
      if (n < (b.st === 'ebook' ? 8 : 25)) { b.ly = 0; continue; }
      b.ly = n;
    } else if (b.st === 'graf' && b.enc > 0 && G.year - b.py <= 12 && B.chance(0.35)) {
      n = Math.min(b.enc, B.rand(2, 12)); b.enc -= n;
    } else continue;
    b.n = (b.n || 0) + n;
    const v = pagar(n * P(ROY[b.st] || 5.5));
    tot += v;
    if (!best || v > best.v) best = { b, n, v };
  }
  if (!best || tot < P(300)) return;
  const b = best.b, mais = s.b.filter(x => x !== b && x.ly > 0).length;
  if (b.st === 'graf') {
    const sobra = b.enc > 0 ? `${cap(naGar(G))}, ${b.enc === 1 ? 'sobrou 1' : 'sobraram ' + b.enc}.` : 'A pilha acabou, e o banquinho também.';
    B.log(G.prison ? `📦 Você não pôde ir, mas alguém levou a caixa de "${b.t}" pra feira do livro e vendeu ${exs(best.n)} (${R$(tot)}). ${sobra}`
      : B.away() ? `📦 Lá na Terra, ${exs(best.n)} de "${b.t}" foram vendidos na feira do livro do bairro (${R$(tot)}). A plaquinha dizia "escrito por quem está em Marte". ${sobra}`
        : `📦 Você vendeu mais ${exs(best.n)} de "${b.t}" na feira do livro do bairro (${R$(tot)}). ${sobra}`);
    return;
  }
  // e-book não tem editora: quem manda o extrato é a loja
  const ct = B.sys.longas && B.sys.longas.carta && B.sys.longas.carta(G, b);
  if (ct) { B.log(`💌 ${ct} Os direitos do ano deram ${R$(tot)}.`); return; }
  // extrato pequeno não é notícia todo ano: o dinheiro entra calado
  if (tot < P(8000) && s.ry && G.year - s.ry < 4) return;
  s.ry = G.year;
  const ed = b.st === 'ebook' ? 'A loja de e-books' : 'A editora', edd = b.st === 'ebook' ? 'da loja de e-books' : 'da editora';
  B.log(tot >= P(8000) ? fresh('royb', [
    `💸 "${b.t}" continua vendendo: ${exs(best.n)} este ano e ${R$(tot)} em direitos autorais.`,
    `💸 ${ed} mandou o extrato: ${exs(best.n)} de "${b.t}" e ${R$(tot)}. Você leu três vezes pra ter certeza de que não tinha um zero a mais. Não tinha.`,
    `💸 Ano bom de estante: "${b.t}" vendeu ${exs(best.n)}${mais ? ', os outros livros pegaram carona' : ''} e os direitos autorais deram ${R$(tot)}. O gerente do banco passou a te chamar de "${g('escritor', 'escritora')}".`,
    `💸 ${R$(tot)} de direitos autorais, e o extrato ${edd} veio com um bilhete: "Cadê o próximo?".`
  ]) : fresh('roy', [
    `💸 Direitos autorais do ano: ${R$(tot)}. "${b.t}" vendeu ${exs(best.n)}${mais ? ', e os outros livros pingaram um pouquinho' : ''}.`,
    `💸 ${ed} mandou o extrato: "${b.t}" vendeu ${exs(best.n)}${mais ? ' (somando os outros, ' + R$(tot) + ')' : ' e rendeu ' + R$(tot)}. Dá pra pagar o café da revisão.`,
    `💸 ${R$(tot)} de direitos autorais. Pouco, mas é o único dinheiro do ano que veio sem bater ponto.`,
    `💸 Extrato ${edd}: ${exs(best.n)} de "${b.t}", ${R$(tot)}. Você leu três vezes pra ter certeza de que não faltava um zero. Não faltava.`
  ]));
};
const premios = (G, s) => {
  for (const b of s.b) {
    if (b.st !== 'pub' || b.pr || b.prT || b.lump || !b.py) continue;
    const d = G.year - b.py;
    if (d < 1) continue;
    b.prT = 1;
    const jaPr = s.b.some(x => x.pr) ? 0.3 : 1;
    if ((b.q || 0) < 82 || !B.chance((0.015 + ((b.q || 0) - 82) * 0.004) * jaPr)) continue;
    const ano = (b.q || 0) >= 90 && B.chance(0.35);
    b.pr = ano ? 2 : 1; b.boost = 1.8;
    const v = pagar(P(ano ? 70000 : 8000));
    B.fame(ano ? 6 : 3); B.stat('hap', 12);
    B.memory(ano ? `Ganhou o Prêmio Bobuti de Livro do Ano com "${b.t}"` : `Ganhou o Prêmio Bobuti com "${b.t}"`, '🏆');
    const cat = ano ? 'foi eleito o Livro do Ano no Prêmio Bobuti' : `ganhou o Prêmio Bobuti de ${catN(b.g)}`;
    if (G.prison || B.away()) {
      B.log(G.prison ? fresh('prp', [
        `🏆 "${b.t}" ${cat}! Na cerimônia, a sua cadeira ficou vazia, com o nome na plaquinha. A editora leu o seu discurso, escrito a lápis numa folha de caderno, e ninguém aplaudiu sentado. Prêmio: ${R$(v)}.`,
        `🏆 "${b.t}" ${cat}, e você soube pelo rádio de pilha${juv(G) ? ' do monitor' : ' do corredor'}. Quem estava por perto bateu palma nas grades até alguém mandar parar. Mandaram devagar. Prêmio: ${R$(v)}.`
      ]) : `🏆 "${b.t}" ${cat}! O seu discurso veio de Marte, com vinte minutos de atraso, e o apresentador passou esse tempo contando piada. Prêmio: ${R$(v)}.`, 'good');
      return;
    }
    B.log(ano ? `🏆 "${b.t}" foi eleito o Livro do Ano no Prêmio Bobuti! Você subiu ao palco, esqueceu o discurso e agradeceu à professora de português da quinta série, pelo nome. Prêmio: ${R$(v)}.`
      : fresh('pr', [
        `🏆 "${b.t}" ganhou o Prêmio Bobuti na categoria ${catN(b.g)}! No discurso, você agradeceu até ao cachorro do vizinho, que late toda vez que você senta pra escrever. Prêmio: ${R$(v)}.`,
        `🏆 Prêmio Bobuti de ${catN(b.g)} para "${b.t}"! O discurso estava no celular, a bateria acabou no meio e você improvisou. Foi a melhor parte. Prêmio: ${R$(v)}.`
      ]), 'good');
    return;
  }
};
const filmes = (G, s) => {
  for (const b of s.b) {
    if (b.fm !== 1 || b.fy !== G.year) continue;
    b.fm = 2; b.boost = 2.2;
    if (b.st === 'pub' && !b.ly) b.ly = Math.round((b.n || 1000) * 0.05);
    B.fame((G.fame || 0) < 30 ? 12 : 5); B.stat('hap', 10);
    B.memory(`Viu o livro "${b.t}" virar filme`, '🎬');
    B.log(`🎬 Estreou o filme de "${b.t}"! ${fresh('filme', ['O galã errou o nome do personagem principal na entrevista de lançamento, mas a bilheteria nem ligou.', 'Mudaram o final, cortaram o seu personagem favorito e puseram uma explosão. Você chorou mesmo assim.', G.prison ? `Você não foi à estreia: viu o tapete vermelho na TV ${juv(G) ? 'da unidade' : 'do pavilhão'}, e todo mundo se calou na hora em que o seu nome apareceu.` : B.away() ? 'A cópia do filme chegou a Marte três dias depois. A colônia inteira assistiu junto e aplaudiu os créditos.' : 'Você viu a estreia na primeira fila. Na cena do capítulo 7, metade do cinema chorou e a outra metade comeu pipoca alto.'])} As vendas do livro voltaram a subir.`, 'good');
  }
};
B.on('year', G => {
  if (!G || !G.me || G.dead || !G.lv) return;
  const s = st(G), w = s.w;
  try {
    if (w && !G.prison && !B.away()) {
      const ativo = G.year - (w.ly || w.y0 || G.year) <= 2;
      if (w.blk > 0) {
        w.blk--;
        if (w.blk === 0) B.log(BLK_OFF(w.t));
      } else if (ativo && w.n > 0 && w.p < 95 && B.chance(0.1 + (B.trait('ansioso') ? 0.06 : 0) - (B.trait('otimista') ? 0.04 : 0))) {
        w.blk = B.rand(1, 2); B.log(BLK_ON(w.t), 'bad');
      } else if (ativo) {
        w.p = Math.min(100, w.p + Math.round(tempoLivre(G) * (0.6 + sk() / 100) * gdef(w.g).len));
        if (w.p >= 100) B.log(fimW(G, s), 'good');
      } else if (G.year - (w.ly || w.y0) >= 3 && B.chance(0.5)) {
        s.w = null; s.gv = (s.gv || 0) + 1;
        s.b.push({ t: w.t, g: w.g, y: G.year, q: Math.round(w.q || 30), st: 'gav', p: Math.round(w.p), n: w.n || 0, co: w.co, cg: w.cg, cela: w.cela });
        B.log(GAV_T(w.t));
      }
    }
    vendasDoAno(G, s);
    premios(G, s);
    filmes(G, s);
  } catch (e) { console.error('livro ano', e); }
}, 55);
// o livro "Como Cheguei Aqui" do BoboTube (tube.js) entra na estante
B.on('afterYear', G => {
  try {
    if (!G || G.dead || !G.tube || !G.tube.prod) return;
    const y = G.tube.prod.livro;
    if (typeof y !== 'number' || G.year - y > 1) return;
    const s = st(G);
    if (s.b.some(b => b.src === 'tube' && b.py === y)) return;
    const n = s.b.filter(b => b.src === 'tube').length;
    s.b.push({ t: n ? `Como Cheguei Aqui: Parte ${n + 1}` : 'Como Cheguei Aqui', g: 'biografia', y, py: y, q: 40, st: 'pub', ed: 'lançamento do BoboTube', gh: 1, lump: 1, n: 0, src: 'tube' });
  } catch (e) { console.error('livro tube', e); }
});

// ======================================================================
// popups do pacote (no máximo um a cada 5 anos): o manuscrito herdado, a proposta da editora, o cinema
// ======================================================================
const parOf = (G, h) => (G.npcs || []).find(p => !p.alive && (p.rel === 'mae' || p.rel === 'pai') && p.first === h.au) || null;
const deQuem = (c) => (c.h.ag === 'f' ? 'da sua mãe' : 'do seu pai') + ' ' + c.h.au;
B.ev({
  id: 'lv_heranca', min: 15, max: 100, p: 0.5, icon: '📜', title: 'O manuscrito na gaveta',
  cond: G => livre(G) && !!(G.lv && G.lv.h && G.lv.h.t) && popOk(G),
  setup: G => { const s = st(G), h = s.h; if (!h || !h.t) return null; s.pp = G.year; return { h, par: parOf(G, h) }; },
  text: (G, c) => `Arrumando as coisas ${deQuem(c)}, você achou uma pasta escrita "NÃO MEXER". Dentro: o manuscrito de "${c.h.t}", ${c.h.p >= 100 ? 'completo, revisado à mão e nunca publicado' : `parado em ${c.h.p}%, com anotações nas margens e um "continuar daqui" sublinhado duas vezes`}.`,
  choices: [
    { t: (G, c) => `Terminar o livro ${c.h.ag === 'f' ? 'dela' : 'dele'}`, cond: (G, c) => c.h.p < 100 && !st(G).w, fx: (G, c) => {
      const s = st(G); s.h = null;
      s.w = novoW(G, c.h.g, c.h.t, { p: c.h.p, q: Math.round((c.h.q || 40) * 0.8 + qSample(G, c.h.g) * 0.2), n: 1, co: c.h.au, cg: c.h.ag });
      B.skill('escrita', 3); B.stat('hap', 5);
      if (c.par) B.bond(c.par, 5);
      return { t: `Você sentou na cadeira ${c.h.ag === 'f' ? 'dela' : 'dele'}, abriu na página marcada e continuou de onde ${c.h.ag === 'f' ? 'ela' : 'ele'} parou. A letra muda no meio do capítulo, mas a história não. (Ações → Escrever)`, c: 'good' };
    } },
    { t: 'Mandar para uma editora', cond: (G, c) => c.h.p >= 100 && G.me.age >= 18, fx: (G, c) => {
      const s = st(G); s.h = null;
      const b = { t: c.h.t, g: c.h.g, y: G.year, q: c.h.q || 40, st: 'ms', co: c.h.au, cg: c.h.ag };
      s.b.push(b);
      const ed = edPick(G);
      return { t: `A ${ed} leu numa noite só e ligou de manhã: "Isso precisa sair." Edição póstuma, com prefácio seu. ${publish(G, b, 'pub', ed, { noAccept: true })}`, c: 'good' };
    } },
    { t: (G, c) => (c.h.p >= 100 ? 'Imprimir para a família' : 'Imprimir como está, inacabado, para a família'), fx: (G, c) => {
      const s = st(G); s.h = null;
      s.b.push({ t: c.h.t, g: c.h.g, y: G.year, py: G.year, q: c.h.q || 40, st: 'fam', n: 20, co: c.h.au, cg: c.h.ag });
      const fam = (G.npcs || []).filter(p => p.alive && !p.away && ['mae', 'pai', 'irmao', 'avo', 'tio', 'primo', 'conjuge', 'filho', 'neto'].includes(p.rel));
      fam.forEach(p => B.bond(p, 4));
      B.stat('hap', 6);
      const seu = c.h.ag === 'f' ? 'dela' : 'dele', onde = fam.length < 2 ? '' : fam.filter(p => aqui(G, p)).length >= 2 ? 'No almoço de domingo' : 'Na chamada de vídeo de domingo';
      if (!onde) return { t: `Você mandou imprimir 20 exemplares de "${c.h.t}"${c.h.p >= 100 ? '' : ', com a última página parando no meio de uma frase,'} e distribuiu entre os amigos ${seu}. Cada um devolveu com uma história que você nunca tinha ouvido.`, c: 'good' };
      return { t: c.h.p >= 100 ? `Você mandou imprimir 20 exemplares de "${c.h.t}", um pra cada parente. ${onde}, cada um leu o seu trecho favorito em voz alta.` : `Você mandou imprimir "${c.h.t}" do jeito que estava. A última página termina no meio de uma frase. ${onde}, a família ficou inventando o final.`, c: 'good' };
    } },
    { t: 'Guardar com carinho', fx: (G, c) => {
      const s = st(G); s.h = null;
      s.b.push({ t: c.h.t, g: c.h.g, y: G.year, q: c.h.q || 40, st: 'gav', p: c.h.p, n: 1, co: c.h.au, cg: c.h.ag });
      B.stat('hap', 3);
      return `Você guardou o manuscrito na sua gaveta, do lado das suas coisas. Ainda não é a hora. Um dia, quem sabe. (Fica em Ações → Escrever.)`;
    } }
  ]
});
B.ev({
  id: 'lv_proposta', min: 22, max: 90, p: 0.04, icon: '📚', title: 'Uma editora quer a sua história',
  cond: G => livre(G) && popOk(G) && (G.fame || 0) >= 55 && !royal(G) && !bioAny(G) && !(G.lv && G.lv.w),
  setup: G => { st(G).pp = G.year; return { ed: edPick(G) }; },
  text: (G, c) => `A ${c.ed} quer lançar a sua biografia. "O público quer saber tudo: a infância, os amores e o que você come no café da manhã", disse a editora, já com o contrato na mão.`,
  choices: [
    { t: () => `Escrever eu mesm${B.o()}`, cond: G => !st(G).w, fx: G => {
      const s = st(G), t = rollTitle(G, 'biografia');
      s.w = novoW(G, 'biografia', t, { p: 8, q: qSample(G, 'biografia'), n: 1 });
      B.skill('escrita', 2);
      return { t: `Você topou, com uma condição: escrever cada palavra. Título provisório: "${t}". A editora mandou um caderno de couro e um prazo que você já sabe que não vai cumprir. (Ações → Escrever)`, c: 'good' };
    } },
    { t: 'Contratar um ghostwriter', fx: (G, c) => {
      const s = st(G), t = rollTitle(G, 'biografia');
      const b = { t, g: 'biografia', y: G.year, q: B.rand(35, 60), st: 'ms', gh: 1 };
      s.b.push(b);
      const txt = publish(G, b, 'pub', c.ed, { noAccept: true });
      return { t: `Um ghostwriter passou três meses te entrevistando e descobriu coisas da sua infância que nem você sabia. "${t}" saiu pela ${c.ed}. ${txt}`, c: 'good' };
    } },
    { t: 'Recusar', fx: () => 'Você recusou. Sua vida não cabe num livro (cabe, no máximo, num story de quinze segundos).' }
  ]
});
const filmBook = G => { const s = G.lv; return s && Array.isArray(s.b) ? s.b.find(b => b.bs && !b.fm && b.st === 'pub' && !b.lump && b.py && b.py <= G.year - 1) || null : null; };
B.ev({
  id: 'lv_cinema', min: 18, max: 100, p: 0.3, icon: '🎬', title: 'O seu livro vai virar filme?',
  cond: G => livre(G) && popOk(G) && !!filmBook(G),
  setup: G => { const b = filmBook(G); if (!b) return null; st(G).pp = G.year; return { b, v: P(B.rand(30, 120) * 10000) }; },
  text: (G, c) => `Um estúdio de cinema quer adaptar "${c.b.t}". O produtor já fala em "trilogia", "efeitos especiais" e "um galã de novela no papel principal". A proposta: ${R$(c.v)} pelos direitos.`,
  choices: [
    { t: 'Vender os direitos', fx: (G, c) => { const v = pagar(c.v); c.b.fm = 1; c.b.fy = G.year + 1; B.fame(4); B.stat('hap', 8); return { t: `Contrato assinado: ${R$(v)}. O produtor te chamou de "gênio" onze vezes na reunião e errou o título do livro em todas.`, c: 'good' }; } },
    { t: 'Vender, mas só se eu escrever o roteiro', cond: () => sk() >= 50, fx: (G, c) => { const v = pagar(Math.round(c.v * 1.3)); c.b.fm = 1; c.b.fy = G.year + 2; B.skill('escrita', 3); B.fame(5); B.stat('hap', 6); return { t: `Fechado: ${R$(v)}, e o roteiro é seu. Você descobriu que roteiro é livro com menos adjetivo e mais "CORTA PARA". Estreia em dois anos.`, c: 'good' }; } },
    { t: 'Vender e fazer uma ponta no filme', cond: G => !!(G.career && G.career.act), fx: (G, c) => { const v = pagar(c.v); c.b.fm = 1; c.b.fy = G.year + 1; B.fame(7); B.stat('hap', 9); return { t: `Contrato assinado (${R$(v)}) e uma ponta garantida: você vai ser "cliente da padaria nº 2", com uma fala. Já está ensaiando.`, c: 'good' }; } },
    { t: 'Recusar: o livro é melhor que qualquer filme', fx: (G, c) => { c.b.fm = 3; B.stat('hap', 4); B.stat('karma', 1); return 'Você recusou. Os leitores fizeram um abaixo-assinado agradecendo. O produtor foi adaptar um livro de colorir.'; } }
  ]
});

// ======================================================================
// outras escritas (automáticas, só no diário)
// ======================================================================
const paisTxt = G => {
  if (royal(G)) return 'Até o mordomo foi';
  const ps = B.parents().filter(p => !p.away);
  if (ps.length >= 2) return ps.every(p => p.g === 'f') ? 'Suas mães foram' : ps.every(p => p.g === 'm') ? 'Seus pais foram' : 'Seus pais foram';
  if (ps.length === 1) return gp(ps[0], 'Seu pai foi', 'Sua mãe foi');
  return 'A família foi';
};
B.ev({
  id: 'lv_redacao', min: 9, max: 17, p: 0.05, icon: '🏅', title: 'Concurso de redação',
  cond: G => livre(G) && B.inSchool(),
  fx: G => {
    const s = st(G); s.o.r = (s.o.r || 0) + 1;
    const tema = B.pick(['"O que eu quero ser quando crescer"', '"Um dia sem internet"', '"A importância da água"', '"Minha cidade daqui a 50 anos"', '"O herói da minha família"']);
    const onde = royal(G) ? 'do colégio real' : 'da escola';
    const sc = sk() * 0.7 + (G.me.int || 50) * 0.4 + B.rand(-15, 25);
    B.skill('escrita', B.rand(1, 3));
    if (sc >= 70) { B.stat('hap', 6); B.memory(`Venceu o concurso de redação ${onde}`, '🏅'); return { t: `Concurso de redação ${onde}, tema ${tema}: você VENCEU! Ganhou um troféu de acrílico, um livro autografado por um escritor da cidade e foto no mural. ${paisTxt(G)} buscar o troféu com roupa de festa.`, c: 'good' }; }
    if (sc >= 50) { B.stat('hap', 3); return { t: `Concurso de redação ${onde}, tema ${tema}: segundo lugar! A vencedora citou um filósofo; você citou a sua avó. O júri disse que foi por pouco.`, c: 'good' }; }
    if (sc >= 30) return `Concurso de redação ${onde}, tema ${tema}: menção honrosa, que é o jeito educado de dizer "quase". A professora guardou uma cópia mesmo assim.`;
    return `Concurso de redação ${onde}, tema ${tema}: você escreveu trinta linhas com muita convicção e só na última percebeu que tinha fugido do tema. A professora escreveu "criativ${o()}" na margem, com um ponto de interrogação.`;
  }
});
const FANDOM = ['a saga dos vampiros que brilham no sol', 'o anime "Bobo Ninja"', 'o grupo de k-pop BTB', 'a novela das nove', 'o desenho "Os Bobosauros"', 'a série de magia "Escola Bobowarts"'];
B.ev({
  id: 'lv_fanfic', min: 12, max: 17, p: 0.035, icon: '📱', title: 'Fanfic',
  cond: G => livre(G) && !(G.lv && G.lv.w && G.lv.w.g === 'fanfic'),
  fx: G => {
    const s = st(G); s.o.f = (s.o.f || 0) + 1;
    const fd = B.pick(FANDOM), n = B.rand(6, 60), r = Math.round((40 + sk() * sk() * 0.5) * B.randf(0.3, 3));
    B.skill('escrita', 2); B.stat('hap', 3);
    const ps = B.parents().filter(p => !p.away), acham = ps.length >= 2 ? 'Seus pais acham' : ps.length ? gp(ps[0], 'Seu pai acha', 'Sua mãe acha') : 'Lá em casa acham';
    return fresh('fan', [
      `Você escreveu uma fanfic de ${n} capítulos sobre ${fd}. No Bobopad: ${num(r)} leituras e um comentário em caixa alta, às 3h da manhã: "POSTA O PRÓXIMO!!!"`,
      `Sua fanfic sobre ${fd} juntou o casal que a história original nunca deixou ficar junto. ${num(r)} leituras e catorze pessoas chorando nos comentários. Justiça poética, kkkk.`,
      `Você passou o ano escrevendo fanfic ${doFd(fd)} no celular, debaixo do cobertor. ${num(r)} leituras. ${acham} que você estava estudando.`,
      `Sua fanfic ${doFd(fd)} ganhou capa feita por uma leitora da Indonésia e ${num(r)} leituras. Você ainda não terminou o capítulo 12 e já prometeu o 13.`
    ]);
  }
});
B.evCap(B.ev({
  id: 'lv_diario', min: 20, max: 95, p: 0.025, icon: '📓', title: 'Querido diário',
  cond: G => livre(G),
  fx: G => {
    const s = st(G); s.o.d = (s.o.d || 0) + 1;
    B.skill('escrita', 1); B.stat('hap', 2);
    const teen = G.evDone && typeof G.evDone.tn_diario === 'number', a = G.me.age;
    if (teen && !s.o.td) { s.o.td = 1; return `Você achou o diário secreto dos ${G.evDone.tn_diario} anos, aquele que parou na segunda página. Leu a lista de crushes em voz alta e passou mal de rir (e de vergonha). Depois, escreveu a terceira página.`; }
    return fresh('dia', [
      `Você começou um diário de gratidão. Dia 1: "grat${o()} pelo café". Dia 2: "grat${o()} pelo café". Dia 3: esqueceu. Mas o café continua bom.`,
      'Você escreveu no diário sobre o ano que passou: três páginas de desabafo e, no fim, uma lista de coisas boas que ficou maior que o desabafo.',
      `Você voltou a escrever num caderno, à mão, toda noite antes de dormir. A letra piorou, a cabeça melhorou.`,
      a >= 60 ? 'Você começou um caderno de lembranças pros mais novos: o que comia, o que ouvia, quanto custava o pão. Ninguém vai acreditar no preço do pão.' : null
    ]);
  }
}), { cd: 8, max: 3 });
const vdRec = (G, p) => { try { const VD = B.sys.vidaados; return VD && VD.rec ? VD.rec(p, G) : null; } catch (e) { return null; } };
B.evCap(B.ev({
  id: 'lv_poema', min: 18, max: 95, p: 0.06, icon: '💌', title: 'Um poema',
  cond: G => livre(G) && !!B.partner() && B.partner().age >= 18,
  setup: G => { const p = B.partner(); return p && p.age >= 18 ? { p } : null; },
  fx: (G, c) => {
    const p = c.p, s = st(G); s.o.p = (s.o.p || 0) + 1;
    const r = vdRec(G, p), data = r && r.ay === G.year && r.esY !== G.year && r.peY !== G.year;
    const nA = data ? (typeof r.k === 'number' ? G.year - r.k : typeof r.n === 'number' ? G.year - r.n : 0) : 0;
    const ocas = data && nA > 0 ? `No aniversário de ${B.anos(nA)} de ${typeof r.k === 'number' ? 'casamento' : 'namoro'}, além do bolo, você escreveu um poema pra ${F(p)}.` : `${fresh('poeO', ['Sem data especial, num domingo qualquer,', 'Numa terça, enquanto o arroz não ficava pronto,', 'Sem avisar, no verso de uma conta de luz,'])} você escreveu um poema pra ${F(p)}.`;
    B.skill('escrita', 1);
    if (sk() >= 50 || B.chance(0.25)) { B.bond(p, 6); B.stat('hap', 4); return { t: `${ocas} ${fresh('poeB', [`${gp(p, 'Ele', 'Ela')} leu, pediu um minuto e guardou na carteira, dobrado em quatro, atrás da foto dos filhos dos outros.`, `${F(p)} leu, releu em voz baixa, e perguntou se podia ficar com o rascunho também.`, `${F(p)} colou o poema do lado de dentro da porta do armário. Todo dia de manhã, abre e demora um pouco.`])}`, c: 'good' }; }
    if (B.chance(0.6)) { B.bond(p, 3); B.stat('hap', 3); return `${ocas} ${fresh('poeM', [`Você rimou "paixão" com "feijão". ${F(p)} riu tanto que considerou um sucesso. Você também.`, `A segunda estrofe era sobre a fila do banco. ${F(p)} disse que era a melhor parte.`, `${F(p)} corrigiu uma vírgula, a lápis, e devolveu com um beijo na testa.`])}`; }
    B.bond(p, 1); return `${ocas} ${fresh('poeR', [`Você leu para a mesa, no jantar. ${F(p)} aplaudiu por educação; o cachorro do vizinho uivou no refrão.`, `${F(p)} perguntou se era a lista do mercado. Era o verso da lista do mercado.`, `Eram quatro folhas. Na terceira, ${F(p)} dormiu. Você leu a quarta assim mesmo.`])}`;
  }
}), { cd: 5, max: 4 });
B.evCap(B.ev({
  id: 'lv_carta_neto', min: 58, max: 100, p: 0.04, icon: '✉️', title: 'Carta para o neto',
  cond: G => livre(G) && B.npcs('neto').some(n => !n.away && n.age >= 6 && n.age <= 30),
  setup: G => { const ns = B.npcs('neto').filter(n => !n.away && n.age >= 6 && n.age <= 30); return ns.length ? { n: B.pick(ns) } : null; },
  fx: (G, c) => {
    const n = c.n, s = st(G); s.o.c = (s.o.c || 0) + 1;
    const v = P(50), nota = B.pay(v) ? `e uma nota de ${R$(v)} dobrada dentro` : 'e um coração desenhado no lugar da nota, que o mês estava apertado';
    B.bond(n, 6); B.skill('escrita', 1); B.stat('hap', 4);
    const reac = n.age < 12 ? `${F(n)} pediu pra ler de novo antes de dormir, três noites seguidas.` : n.age < 18 ? `${F(n)} respondeu com um áudio de quatro minutos. Você ouviu cinco vezes.` : `${F(n)} emoldurou a carta e pendurou do lado da porta.`;
    return { t: `Você escreveu uma carta à mão pra ${F(n)}, ${gp(n, 'seu neto', 'sua neta')}, com conselhos de vida ("nunca empreste o carregador") ${nota}. ${reac}`, c: 'good' };
  }
}), { cd: 6, max: 2 });

// ======================================================================
// integrações com livros que já existiam (wrappers em tempo de execução)
// ======================================================================
const wrapCond = (id, f) => { const e = evById(id); if (!e || e._lvc) return; const c0 = e.cond; e.cond = G => { let ok = true; try { ok = f(G); } catch (er) { ok = true; } return ok && (!c0 || c0(G)); }; e._lvc = true; };
const wrapChoice = (id, i, f) => {
  const e = evById(id), ch = e && Array.isArray(e.choices) ? e.choices[i] : null;
  if (!ch || typeof ch.fx !== 'function' || ch._lv) return;
  const f0 = ch.fx;
  ch.fx = function (G, c) {
    const m0 = B.G ? B.G.money : 0;
    const r = f0.apply(this, arguments);
    try { if (B.G && !B.G.dead) f(B.G, c, B.G.money - m0); } catch (er) { console.error('livro wrap', id, er); }
    return r;
  };
  ch._lv = true;
};
const reg = (G, b) => { const s = st(G); s.b.push(Object.assign({ y: G.year, q: B.clamp(Math.round(sk() * 0.7 + (G.me.int || 50) * 0.2 + B.rand(-5, 12)), 0, 100) }, b)); s.pub = (s.pub || 0) + (PUBS.includes(b.st) ? 1 : 0); };
const cps = dM => Math.max(0, Math.round(dM / P(ROY.pub)));
const somaRs = (G, dM) => { if (dM > 0 && G.lv) G.lv.rs = Math.round((G.lv.rs || 0) + dM / (G.cpi || 1)); };
// memórias da velhice (old.js): não começam se o jogador já escreve a biografia aqui; o resultado entra na estante
const OL_T = { verdade: 'Tudo Que Eu Nunca Contei', florear: 'A Onça e Outras Verdades', familia: 'Receitas, Histórias e Fotos Coladas com Fita' };
wrapCond('ol_memorias_1', G => !bioLv(G));
wrapChoice('ol_memorias_2', 0, (G, c, dM) => reg(G, { t: OL_T[c && c.v] || OL_T.verdade, g: 'biografia', st: 'graf', py: G.year, ed: 'gráfica do bairro', n: 200, enc: 0, lump: 1, src: 'ol' }) || somaRs(G, dM));
wrapChoice('ol_memorias_2', 1, (G, c) => reg(G, { t: OL_T[c && c.v] || OL_T.familia, g: 'biografia', st: 'fam', py: G.year, n: 20, lump: 1, src: 'ol' }));
wrapChoice('ol_memorias_2', 2, (G, c) => reg(G, { t: OL_T[c && c.v] || OL_T.verdade, g: 'biografia', st: 'gav', p: 100, lump: 1, src: 'ol' }));
// memórias reais (royal.js)
wrapCond('ry_memorias', G => !bioLv(G));
wrapChoice('ry_memorias', 0, (G, c, dM) => { reg(G, { t: 'Coroa, Cetro e Chinelo', g: 'biografia', st: 'pub', py: G.year, ed: 'Imprensa Real da Bobônia', n: cps(dM), bs: 1, lump: 1, q: 70, src: 'ry' }); somaRs(G, dM); B.memory('Lançou as memórias reais "Coroa, Cetro e Chinelo"', '👑'); });
wrapChoice('ry_memorias', 1, (G, c, dM) => reg(G, { t: 'Coroa, Cetro e Chinelo: a Versão Oficial', g: 'biografia', st: 'pub', py: G.year, ed: 'Imprensa Real da Bobônia', n: cps(dM), lump: 1, q: 30, src: 'ry' }) || somaRs(G, dM));
// livro da cela (heist.js): o evento não começa outro livro se já há um em andamento aqui; o resultado entra na estante
const HZ_T = (G, k) => (k === 'romance' ? 'O Delegado Bigodudo' : k === 'poesia' ? 'Sol Quadrado' : `Memórias de ${g('um Bobo', 'uma Boba')} ${juv(G) ? 'na Unidade' : 'Atrás das Grades'}`);
const HZ_G = { memorias: 'biografia', romance: 'policial', poesia: 'poesia' };
wrapCond('cr_p_livro', G => { const s = G.lv; return !(s && (s.w || (Array.isArray(s.b) && s.b.some(b => b.hz && b.st === 'ms')))); });
['memorias', 'romance', 'poesia'].forEach((k, i) => wrapChoice('cr_p_livro', i, G => { if (!st(G).b.some(b => b.hz && b.st === 'ms')) reg(G, { t: HZ_T(G, k), g: HZ_G[k], st: 'ms', cela: 1, hz: 1, src: 'hz' }); }));
const hzBook = G => st(G).b.find(b => b.hz && b.st === 'ms');
wrapChoice('cr_livro_sucesso', 0, (G, c, dM) => { const b = hzBook(G); const ed = edPick(G); if (b) Object.assign(b, { st: 'pub', py: G.year, ed, n: cps(dM), lump: 1, hz: 0 }); else reg(G, { t: 'O Livro da Cela', g: 'biografia', st: 'pub', py: G.year, ed, n: cps(dM), lump: 1, cela: 1, src: 'hz' }); st(G).pub = (st(G).pub || 0) + (b ? 1 : 0); somaRs(G, dM); });
wrapChoice('cr_livro_sucesso', 1, G => { const b = hzBook(G); if (b) { Object.assign(b, { st: 'pub', py: G.year, ed: 'biblioteca do presídio', n: 500, lump: 1, hz: 0, doa: 1 }); st(G).pub = (st(G).pub || 0) + 1; } });
// volta ao Brasil de bike (stories.js)
wrapChoice('s_bike_5', 0, (G, c, dM) => reg(G, { t: '15 Mil Quilômetros e Um Pneu Furado', g: 'relato', st: 'pub', py: G.year, ed: 'Editora Pé na Estrada', n: cps(dM), lump: 1, src: 'bike' }) || somaRs(G, dM));

// a prática de escrita em Hobbies conversa com o livro em andamento (antes dizia "seu romance" para quem nem tinha começado um)
(() => {
  const X = B.sys.acts;
  if (!X || typeof X.practiceLine !== 'function' || X.practiceLine._lv) return;
  const f0 = X.practiceLine;
  const w2 = function (k) {
    if (k === 'escrita') {
      try {
        const G = B.G, w = G && G.lv && G.lv.w;
        if (w && !G.prison) { w.p = Math.min(99, w.p + Math.round(3 * gdef(w.g).len)); w.ly = G.year; return `Você escreveu mais umas páginas de "${w.t}" (agora em ${w.p}%).`; }
        return fresh('prat', ['Você escreveu um conto curto e leu pro espelho. O espelho gostou.', 'Você encheu três páginas do caderno com ideias de livro. Uma delas é boa.', 'Você reescreveu o mesmo parágrafo até ele ficar bonito. Ficou.', G && G.me.age < 12 ? 'Você escreveu uma história de monstro com final feliz e leu em voz alta no jantar, com direito a rugido.' : 'Você escreveu um poema no bloco de notas do celular e quase mandou no grupo errado.']);
      } catch (e) { }
    }
    return f0.apply(this, arguments);
  };
  w2._lv = true; X.practiceLine = w2;
})();

// ======================================================================
// obituário, velório e títulos da vida
// ======================================================================
// o livro herdado do pai ou da mãe não são "as próprias memórias"
const umLivro = x => (x.co && x.g === 'biografia' ? `as memórias ${x.cg === 'f' ? 'da mãe' : 'do pai'}` : UM[x.g] || 'um livro');
const obraTop = s => pubsOf(s).slice().sort((a, b) => ((b.bs ? 1e9 : 0) + (b.pr ? 1e8 : 0) + (b.n || 0)) - ((a.bs ? 1e9 : 0) + (a.pr ? 1e8 : 0) + (a.n || 0)))[0] || null;
LV.obitLine = G => {
  const s = G && G.lv; if (!s) return '';
  const fem = G.me.g === 'f', Aut = fem ? 'Autora' : 'Autor', ps = pubsOf(s), h = hash(G.me.first + (G.birthYear || 0) + 'lv');
  if (ps.length) {
    const b = obraTop(s), n = ps.length, vend = ps.filter(x => ['pub', 'ebook', 'graf'].includes(x.st)).reduce((t, x) => t + (x.n || 0), 0);
    const enc = ps.find(x => x.st === 'graf' && x.enc > 0);
    if (b.bs) return `${Aut} do best-seller "${b.t}"${n > 1 ? `, entre ${n} livros` : ''}${b.fm === 2 ? ', que virou filme' : ''}. ${pickH(h, ['Autografava até nota fiscal.', 'Nunca recusou selfie com leitor, nem em velório dos outros.', `Dizia que a fama não ${fem ? 'a' : 'o'} tinha mudado; mudou só o tamanho da fila da padaria.`])}`;
    if (b.pr) return `${Aut} de ${n === 1 ? `"${b.t}"` : `${n} livros, entre eles "${b.t}"`}, ${fem ? 'vencedora' : 'vencedor'} do Prêmio Bobuti${b.pr === 2 ? ' de Livro do Ano' : ''}. Guardava o troféu do lado do filtro de barro.`;
    if (n === 1 && b.co) return `${Aut} de "${b.t}", o livro que ${b.cg === 'f' ? 'a mãe' : 'o pai'}, ${b.co}, deixou pela metade na gaveta e ${fem ? 'ela' : 'ele'} terminou.`;
    const piada = enc ?`Metade da tiragem de "${enc.t}" ainda está ${naGar(G)}, servindo de banquinho.` : pickH(h, ['Dava o próprio livro de presente em todo amigo secreto.', 'Corrigia a crase até em cardápio de restaurante.', `Tinha certeza de que ainda ia ser descobert${fem ? 'a' : 'o'} pela crítica.`]);
    return `${Aut} de ${n === 1 ? `"${b.t}"` : `${n} livros, entre eles "${b.t}"`}${vend >= 100 ? ` (${exs(vend)} vendidos, somando tudo)` : ''}. ${piada}`;
  }
  if (s.w && s.w.g !== 'fanfic') return `Deixou ${umLivro(s.w)} pela metade, "${s.w.t}", que ${B.npcs(['mae', 'pai', 'irmao', 'conjuge', 'filho', 'neto', 'sobrinho', 'primo', 'tio']).some(p => !p.away) ? 'a família promete' : 'os amigos prometem'} terminar "um dia".`;
  const ms = s.b.find(b => (b.st === 'ms' || b.st === 'gav') && b.g !== 'fanfic');
  if (ms) return ms.st === 'ms' || ms.p >= 100 ? `Deixou pronto o manuscrito de "${ms.t}". Nunca mandou pra editora nenhuma: "ainda falta revisar", dizia.` : `Deixou na gaveta, parado em ${ms.p}%, o manuscrito de "${ms.t}", ${umLivro(ms)}. Quem leu jura que o final ia ser ótimo.`;
  return '';
};
LV.funeralNote = (G, d) => {
  const s = G && G.lv; if (!s) return '';
  const ps = pubsOf(s), F0 = G.me.first, h = hash(F0 + (G.year || 0) + 'velorio');
  const who = d && Array.isArray(d.people) ? (d.people.find(x => x.p && x.p.rel !== 'pet' && (x.p.age || 0) >= 12) || {}).p : null;
  if (ps.length) {
    const b = obraTop(s);
    if (b.bs) return `📚 Na entrada, uma pilha de "${b.t}" com uma plaquinha: "Leve um, ${F0} ia gostar". Leitores que ninguém da família conhecia fizeram fila pra assinar o livro de presença.`;
    return `📚 Na mesinha da entrada, ${ps.length === 1 ? `um exemplar de "${b.t}", aberto na dedicatória` : `os ${ps.length} livros de ${F0}, abertos na dedicatória`}. ${who ? `${who.first} leu um trecho em voz alta e teve que parar no meio.` : pickH(h, ['Alguém leu um trecho em voz alta e teve que parar no meio.', 'Quem passava folheava um pouco e saía sorrindo.'])}`;
  }
  if (s.w && s.w.g !== 'fanfic' && s.w.p >= 10) return `📝 Ficou na escrivaninha o manuscrito de "${s.w.t}", parado em ${Math.round(s.w.p)}%, com a caneta marcando a página.`;
  return '';
};
(() => {
  const PR = B.sys.press;
  if (!PR || typeof PR.obit !== 'function' || PR.obit._lv) return;
  const o0 = PR.obit;
  const w2 = function (G) {
    const ob = o0.apply(this, arguments);
    try {
      const GG = G || B.G, line = LV.obitLine(GG), s = GG.lv;
      if (line && ob && Array.isArray(ob.paras) && GG.me.age >= 12) ob.paras.splice(Math.max(1, ob.paras.length - 1), 0, line);
      const enc = s && pubsOf(s).find(x => x.st === 'graf' && x.enc > 0), n = s ? pubsOf(s).length : 0;
      if (ob && Array.isArray(ob.ads) && ob.ads.length && (enc || n >= 2)) ob.ads[ob.ads.length - 1] = enc ? `Vende-se: ${enc.enc} exemplares de "${enc.t}", de ${GG.me.first}. Todos autografados (sobrou tempo).` : `Doa-se: a coleção completa de ${GG.me.first}, ${n} livros, com dedicatória para pessoas que nunca vieram buscar.`;
    } catch (e) { console.error('livro obit', e); }
    return ob;
  };
  w2._lv = true; Object.keys(o0).forEach(k => { w2[k] = o0[k]; }); PR.obit = w2;
})();
(() => {
  const FN = B.sys.funeral;
  if (!FN || typeof FN.build !== 'function' || FN.build._lv) return;
  const b0 = FN.build;
  const w2 = function (G) {
    const d = b0.apply(this, arguments);
    try { const t = LV.funeralNote(G || B.G, d); if (t && d && Array.isArray(d.notes)) d.notes.push(t); } catch (e) { console.error('livro velório', e); }
    return d;
  };
  Object.keys(b0).forEach(k => { w2[k] = b0[k]; }); w2._lv = true; FN.build = w2;
})();
(() => {
  const AC = B.sys.ach;
  if (!AC || typeof AC.titles !== 'function' || AC.titles._lv) return;
  const t0 = AC.titles;
  const w2 = function (G) {
    let T = t0.apply(this, arguments);
    try {
      const s = G && G.lv, f = G && G.me && G.me.g === 'f';
      if (s && Array.isArray(T)) {
        const ps = pubsOf(s);
        let add = null;
        if (ps.some(b => b.bs && b.src !== 'ry')) add = { score: 74, icon: '🌟', n: f ? 'Autora best-seller' : 'Autor best-seller' };
        else if (ps.some(b => b.pr)) add = { score: 62, icon: '🏆', n: f ? 'Escritora premiada' : 'Escritor premiado' };
        else if (ps.filter(b => b.st !== 'fam').length >= 3) add = { score: 45, icon: '📚', n: f ? 'Escritora' : 'Escritor' };
        if (add) { T = T.filter(x => x.n !== 'Vida simples'); T.push(add); T.sort((a, b) => b.score - a.score); }
      }
    } catch (e) { console.error('livro títulos', e); }
    return T;
  };
  Object.keys(t0).forEach(k => { w2[k] = t0[k]; }); w2._lv = true; AC.titles = w2;
})();

// ======================================================================
// legado: a estante da família e o manuscrito que ficou na gaveta
// ======================================================================
B.on('newLife', (G, legacy, old) => {
  try {
    if (!legacy || !old || !old.lv || typeof old.lv !== 'object') return;
    const O = old.lv, fam = Array.isArray(O.fam) ? O.fam.slice() : [];
    for (const b of (Array.isArray(O.b) ? O.b : [])) if (b && PUBS.includes(b.st)) fam.push([b.t, old.me.first, b.g, b.py || b.y || old.year, old.me.g, b.bs ? 1 : 0]);
    let h = null;
    if (O.w && O.w.t && O.w.g !== 'fanfic' && (O.w.p || 0) >= 10) h = { t: O.w.t, g: O.w.g, p: Math.round(O.w.p || 0), q: Math.round(O.w.q || 40) };
    else {
      const ms = (Array.isArray(O.b) ? O.b : []).filter(b => b && (b.st === 'ms' || b.st === 'gav') && b.g !== 'fanfic' && !b.co && (b.p == null || b.p >= 10)).sort((a, b) => (b.p ?? 100) - (a.p ?? 100))[0];
      if (ms) h = { t: ms.t, g: ms.g, p: Math.round(ms.p ?? 100), q: Math.round(ms.q || 40) };
    }
    if (!fam.length && !h) return;
    const s = st(G);
    s.fam = fam.slice(-10);
    if (h) { h.au = old.me.first; h.ag = old.me.g; s.h = h; }
  } catch (e) { console.error('livro newLife', e); }
});
})();
