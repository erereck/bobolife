/* BoboLife — A primeira infância de verdade (prefixo if_, estado G.inf):
   marcos com idade e memória (primeiro dente, primeira palavra, primeiros passos, primeiro corte, desfralde, dente de leite),
   personalidade de criancinha (bichinho de pelúcia com nome, desenho favorito, medo do escuro, amigo imaginário, fase do "por quê?"),
   festas de aniversário de 1 a 6 anos, creche (adaptação, primeiro amiguinho, bilhete na agenda), pais e avós vistos pela criança,
   os mesmos marcos nos filhos do jogador e o "Livro do bebê" na Ficha.
   Quase tudo é automático (diário). Popups: no máximo 1 a cada bloco de 3 anos (0–2, 3–5, 6–8), sempre escolha de criança.
   Este pacote assume os marcos que antes eram frases soltas em kids.js, phases.js, holidays.js e flavor.js: os eventos
   antigos equivalentes são vetados em tempo de execução (veja VETOS no fim) para nada sair repetido. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const IF = B.sys.infancia = {};

// ======================================================================
// ESTADO — G.inf (criado sob demanda; saves antigos não têm)
//   m   = { marco: idade }  pal palavra · pas passos · den 1º dente · cab corte · fra desfralde · cre adaptação · dl dente de leite
//   q   = { traço: idade }  des desenho · pel pelúcia · medo · ami amigo imaginário · pq "por quê" · noite · agenda · pav aventura da pelúcia
//   w   = primeira palavra · des / dd = desenho favorito e do que se trata · pel = { t, a, n, e, de? } bichinho
//   ami = { n, g, x? } amigo imaginário (x = já se despediu) · amg = { n, g } primeiro amiguinho · tc = tia da creche
//   fy  = ano da última festa · nf = festas · tia / tiaN = a tia da bochecha e quantas vezes apareceu
//   av  = [ids de avós que já ganharam cena] · ly / ln = idade e linhas do pacote no ano · pb = bloco (idade/3) do último popup
//   L   = [[ícone, título, idade, texto]] registros do Livro do bebê · esc = quem preenche o livro
//   pf / pv / dv = callbacks adultos (pelúcia para o filho, pelúcia na velhice, desenho que voltou)
// no filho do jogador: k.ifk = { s: idade em que o pacote o conheceu, pal: palavra, pas, dl }; k.ifPel = pelúcia herdada
// ======================================================================
const inf = (G = B.G) => {
  if (!G) return null;
  let s = G.inf;
  if (!s || typeof s !== 'object') s = G.inf = { v: 1 };
  if (!s.m || typeof s.m !== 'object') s.m = {};
  if (!s.q || typeof s.q !== 'object') s.q = {};
  if (!Array.isArray(s.L)) s.L = [];
  if (!Array.isArray(s.av)) s.av = [];
  return s;
};
IF.st = inf;

// ======================================================================
// UTILIDADES
// ======================================================================
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const S = (k, d) => B.stat(k, d);
const ok = t => ({ t, c: 'good' });
const one = a => (a && a.length ? B.pick(a) : null);
const F = p => B.first(p);
const g = (m, f) => B.g(m, f);
const o = () => B.o();
const gp = (p, m, f) => B.gp(p, m, f);
const ele = p => gp(p, 'ele', 'ela');
const Ele = p => gp(p, 'Ele', 'Ela');
const dele = p => gp(p, 'dele', 'dela');
const cap = s => B.cap(s);
const fresh = (k, arr) => B.freshPick('if_' + k, arr.filter(Boolean));
const tr = (G, k) => !!(G.me.traits && G.me.traits.includes(k));
const idade = G => G.me.age;
const anosTxt = a => (a === 1 ? '1 ano' : a + ' anos');

const vivo = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const br = G => G.country === 'BR';
const lang = G => (B.lang ? B.lang(G.country) : 'pt');
const ry = G => !!(G.royal && B.sys.royal && B.sys.royal.active && B.sys.royal.active(G));
const pobre = G => G.cls === 'pobre';
const rico = G => G.cls === 'rica' || G.cls === 'milionaria';
const IDI = { en: 'inglês', es: 'espanhol', fr: 'francês', de: 'alemão', it: 'italiano', ja: 'japonês', ko: 'coreano', bo: 'bobonês', pt: 'português' };
const idioma = G => IDI[lang(G)] || 'no idioma local';
// "à moda alemã": festa do jeito do país (sem artigo errado na frente do nome do país)
const MODA = { PT: 'portuguesa', US: 'americana', AR: 'argentina', JP: 'japonesa', IT: 'italiana', FR: 'francesa', DE: 'alemã', ES: 'espanhola', MX: 'mexicana', GB: 'britânica', CA: 'canadense', AO: 'angolana', KR: 'coreana', AU: 'australiana', BO: 'bobonesa' };
const moda = G => (MODA[G.country] ? `à moda ${MODA[G.country]}` : 'do jeito de lá');
const parabens = G => (lang(G) === 'pt' ? 'o parabéns cantado duas vezes, porque um tio chegou no fim da primeira' : `o parabéns em ${idioma(G)}`);
// nome de gente da terra que não repete ninguém da família (tia da creche, tia da bochecha lá fora)
const nomeLocal = (G, gn) => (B.freshName ? B.freshName(gn, G.country === 'BO' ? 'BR' : G.country) : B.firstName(gn, G.country === 'BO' ? 'BR' : G.country));

// ---------- pessoas (só quem existe, está vivo e presente) ----------
const cuid = G => G.npcs.filter(p => p && p.alive && !p.away && ['mae', 'pai', 'padrasto'].includes(p.rel));
const avos = G => G.npcs.filter(p => p && p.alive && p.rel === 'avo');
const outros = G => G.npcs.filter(p => p && p.alive && !p.away && ['tio', 'irmao'].includes(p.rel) && p.age >= 18);
const resp = G => { const c = cuid(G); if (c.length) return c; const a = avos(G); if (a.length) return a; return outros(G); };
const umResp = G => one(resp(G));
const seuRel = p => `${gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}`;
const quem = p => `${seuRel(p)} ${F(p)}`;
const Quem = p => cap(quem(p));
// quem cuida, mesmo sem ninguém da família: babá real no palácio, cuidadora do abrigo para quem ficou sem ninguém
const ninguem = G => (ry(G) ? 'a babá real' : 'a cuidadora do abrigo');
const quemOu = (G, p) => (p ? quem(p) : ninguem(G));
const QuemOu = (G, p) => cap(quemOu(G, p));
const eleOu = p => (p ? ele(p) : 'ela');
// sem ninguém da família por perto (herdeiro órfão): quem cuida é o abrigo
const abrigo = G => !ry(G) && !resp(G).length;
// com preposição: "da sua mãe Ana", "pro seu avô Zé", "da babá real"
const deOu = (G, p) => (p ? gp(p, 'do ', 'da ') + quem(p) : 'd' + ninguem(G));
const praOu = (G, p) => (p ? gp(p, 'pro ', 'pra ') + quem(p) : 'pr' + ninguem(G));
// "seus pais" do jeito certo: duas mães, mãe e padrasto, só a avó...
const pais = G => {
  const c = cuid(G);
  if (c.length >= 2) {
    const d = c.slice(0, 2);
    if (d.every(p => p.rel === 'mae')) return { t: 'suas mães', pl: 1, f: 1, ps: d };
    if (d.some(p => p.rel === 'padrasto')) return { t: `${quem(d[0])} e ${quem(d[1])}`, pl: 1, f: d.every(p => p.g === 'f') ? 1 : 0, ps: d };
    return { t: 'seus pais', pl: 1, f: 0, ps: d };
  }
  if (c.length === 1) return { t: quem(c[0]), pl: 0, f: c[0].g === 'f' ? 1 : 0, ps: c };
  const a = avos(G);
  if (a.length >= 2) return { t: a.every(p => p.g === 'f') ? 'suas avós' : 'seus avós', pl: 1, f: a.every(p => p.g === 'f') ? 1 : 0, ps: a.slice(0, 2) };
  if (a.length === 1) return { t: quem(a[0]), pl: 0, f: a[0].g === 'f' ? 1 : 0, ps: a };
  const t = outros(G);
  if (t.length) return { t: quem(t[0]), pl: 0, f: t[0].g === 'f' ? 1 : 0, ps: [t[0]] };
  return ry(G) ? { t: 'a babá real', pl: 0, f: 1, ps: [] } : { t: 'as cuidadoras do abrigo', pl: 1, f: 1, ps: [] };
};
const vb = (Pp, s, p) => (Pp.pl ? p : s);
const pet = (G, sp) => one(G.npcs.filter(p => p && p.alive && p.rel === 'pet' && (!sp || [].concat(sp).includes(p.species))));
// pai ou mãe que morreu durante a sua vida (herdeiro que perdeu o pai ou a mãe cedo)
const saudade = G => G.npcs.find(p => p && !p.alive && ['mae', 'pai'].includes(p.rel) && (p.deathYear != null ? p.deathYear >= (G.birthYear || 0) - 1 : (G.gen || 1) > 1));
// irmão pequeno vira apelido: "Luana" → "Lulu"
const apelido = nome => { const m = /^([b-df-hj-np-tv-z])([aeiou])/i.exec(String(nome || '')); return m ? cap((m[1] + m[2]).toLowerCase()) + (m[1] + m[2]).toLowerCase() : null; };

// ---------- bichinho de pelúcia ----------
const PEL = [
  { t: 'urso', a: 'o', e: '🧸' }, { t: 'coelho', a: 'o', e: '🐰' }, { t: 'girafa', a: 'a', e: '🦒' }, { t: 'dinossauro', a: 'o', e: '🦖' },
  { t: 'elefante', a: 'o', e: '🐘' }, { t: 'ovelhinha', a: 'a', e: '🐑' }, { t: 'cachorrinho', a: 'o', e: '🐶' }, { t: 'naninha', a: 'a', e: '🧣' },
  { t: 'tartaruga', a: 'a', e: '🐢' }, { t: 'macaco', a: 'o', e: '🐒' }
];
const PELN = ['Bilu', 'Fubá', 'Paçoca', 'Pipoca', 'Bolota', 'Tutu', 'Biscoito', 'Xodó', 'Pudim', 'Feijão'];
const PELN_M = ['Tonhão', 'Nhonhô', 'Chicó'], PELN_F = ['Lili', 'Dona Fofa', 'Mimosa'];
const pelNome = p => `${p.a} ${p.t} ${p.n}`;
const PelN = p => cap(pelNome(p));
const pelEle = p => (p.a === 'a' ? 'ela' : 'ele');
const pelDele = p => (p.a === 'a' ? 'dela' : 'dele');
const pelO = p => (p.a === 'a' ? 'a' : 'o');

// ---------- desenho favorito (paródias "Bobo") ----------
const DES = [
  { n: 'A Galinha Bobolina', d: 'uma galinha cantora que ensina as cores', k: ['artista'] },
  { n: 'Porquinha Popó', d: 'uma porquinha que pula em poça de lama', k: [] },
  { n: 'Patrulha Bobina', d: 'filhotes de cachorro que resgatam gatos de árvore', k: ['aventureiro', 'bondoso'] },
  { n: 'Dinobobo', d: 'um dinossauro roxo que ensina a escovar os dentes', k: ['genio', 'esforcado'] },
  { n: 'Os Bobonautas', d: 'três crianças numa nave feita de caixa de papelão', k: ['aventureiro', 'genio'] },
  { n: 'Mundo Bobita', d: 'um bigodudo que canta músicas sobre bichos', k: ['artista', 'otimista'] },
  { n: 'Trem Bobolino', d: 'um trenzinho com cara que vive se atrasando', k: ['preguicoso'] },
  { n: 'Princesa Bolota', d: 'uma princesa que luta caratê', k: ['atleta', 'encrenqueiro'] },
  { n: 'Capitão Cotonete', d: 'um super-herói que tem medo de água', k: ['malandro', 'carismatico'] }
];
const TEMAS = ['fazendinha', 'fundo do mar', 'dinossauros', 'circo', 'super-heróis', 'piratas', 'safári', 'espaço sideral', 'jardim encantado', 'futebol'];

// ---------- amigo imaginário ----------
const AMI = [
  { n: 'Zé Pipoca', g: 'm', d: 'mora dentro do lustre e só bebe suco de uva' },
  { n: 'Dona Nuvem', g: 'f', d: 'tem 900 anos e dirige um ônibus invisível' },
  { n: 'Tonico Trovão', g: 'm', d: 'é um leão vegetariano com medo de borboleta' },
  { n: 'Lulu Lagartixa', g: 'f', d: 'anda pelo teto e sabe a resposta de tudo' },
  { n: 'Doutor Bigorna', g: 'm', d: 'é médico de brinquedo e cobra a consulta em biscoito' },
  { n: 'Princesa Paçoca', g: 'f', d: 'mora no fundo do quintal e odeia banho' }
];
const amiTxt = a => (a.g === 'f' ? 'sua amiga imaginária' : 'seu amigo imaginário');

// ---------- orçamento: no máximo 2 linhas do pacote por ano e 1 popup por bloco de 3 anos ----------
const MAXL = 2;
const livre = G => { const s = inf(G); return s.ly !== idade(G) || (s.ln || 0) < MAXL; };
const gasta = G => { const s = inf(G); if (s.ly !== idade(G)) { s.ly = idade(G); s.ln = 0; } s.ln = (s.ln || 0) + 1; };
const bloco = G => Math.floor(idade(G) / 3);
const popLivre = G => inf(G).pb !== bloco(G);
// Livro do bebê: registros compactos (ícone, título, idade, texto curto)
const rec = (G, ic, t, txt) => { const s = inf(G); if (s.L.length >= 18) return; s.L.push([ic, t, idade(G), String(txt || '').slice(0, 90)]); };

// probabilidade que muda com a idade (o motor lê e.p a cada ano)
const pAge = (e, p) => {
  if (typeof p !== 'function') { e.p = p == null ? 0.1 : p; return e; }
  Object.defineProperty(e, 'p', { configurable: true, enumerable: true, get: () => { const G = B.G; try { return G && G.me ? +p(G) || 0 : 0; } catch (er) { return 0; } } });
  return e;
};
const IDS = [];
// evento automático do pacote: orçamento de linhas, estado especial e condição revalidada no disparo
// d.any: também preso ou fora da Terra (as notícias chegam por carta)
const auto = d => {
  const test = G => (d.any ? !!(G && G.me && !G.dead) : vivo(G)) && (d.free || livre(G)) && (!d.cond || !!d.cond(G));
  const e = B.ev({
    id: d.id, min: d.min, max: d.max, once: d.once !== false, prison: !!d.any, icon: d.icon || '🍼', title: d.title || '',
    cond: test,
    setup: G => { if (!test(G)) return null; const c = d.setup ? d.setup(G) : {}; return c || null; },
    fx: (G, c) => { if (!d.free) gasta(G); return d.fx(G, c); }
  });
  IDS.push(d.id);
  return pAge(e, d.p);
};
// popup do pacote: escolha de criança, 1 por bloco de 3 anos
const popup = d => {
  const test = G => vivo(G) && livre(G) && popLivre(G) && (!d.cond || !!d.cond(G));
  const e = B.ev({
    id: d.id, min: d.min, max: d.max, once: true, icon: d.icon, title: d.title, text: d.text, choices: d.choices,
    cond: test,
    setup: G => { if (!test(G)) return null; const c = d.setup ? d.setup(G) : {}; if (!c) return null; inf(G).pb = bloco(G); gasta(G); return c; }
  });
  IDS.push(d.id);
  return pAge(e, d.p);
};

// ======================================================================
// CICLO: estado, Livro do bebê, herança da vida anterior, sincronia com eventos antigos
// ======================================================================
const quemPreenche = G => { const c = cuid(G); const m = c.find(p => p.rel === 'mae') || c[0]; if (m) return quem(m); const a = avos(G)[0] || outros(G)[0]; return a ? quem(a) : (ry(G) ? 'a babá real' : 'alguém da família'); };
B.on('newLife', (G, legacy, old) => {
  try {
    const s = inf(G);
    s.esc = quemPreenche(G);
    if (!legacy) { rec(G, '👶', 'Nascimento', `${G.city}, ${G.me.birth ? G.me.birth.d + '/' + G.me.birth.m + '/' + G.year : G.year}`); return; }
    // herdeiro: o que a vida anterior já contou sobre esta criança continua valendo
    const a = idade(G);
    if (a > 8) { s.old = 1; return; }
    const k = old && Array.isArray(old.npcs) ? old.npcs.find(p => p && p.rel === 'filho' && p.first === G.me.first && p.age === a) : null;
    const d = k && k.ifk;
    if (d) {
      if (d.pal) { s.m.pal = 1; s.w = d.pal; rec(G, '🗣️', 'Primeira palavra', `“${d.pal}”`); }
      if (d.pas) s.m.pas = 1;
      if (d.dl) s.m.dl = 7;
    }
    if (k && k.ifPel && k.ifPel.n) s.pel = Object.assign({}, k.ifPel, { de: `${old.me.g === 'f' ? 'da sua mãe' : 'do seu pai'} ${old.me.first}` });
    // marcos que a idade já deixou para trás não são narrados de novo
    if (a >= 2) { s.m.den = s.m.den || 1; }
    if (a >= 3) { s.m.pal = s.m.pal || 2; s.m.pas = s.m.pas || 2; s.m.cab = s.m.cab || 2; }
    if (a >= 4) { s.m.fra = s.m.fra || 3; s.m.cre = s.m.cre || 3; }
  } catch (e) { console.error('infancia newLife', e); }
}, 70);
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const s = inf(G);
  // save antigo que chegou depois da infância: nada de marco atrasado
  if (s.esc == null) { s.esc = quemPreenche(G); if (idade(G) > 2) s.old = 1; }
  // amigo imaginário que apareceu nos eventos antigos (kids.js e phases.js) vira o oficial da vida
  if (!s.ami && G.flags.k_amigo_imaginario) s.ami = { n: 'Seu Bigode', g: 'm' };
  if (!s.ami && G.evDone && G.evDone.ph_fb17 != null) s.ami = { n: 'Glu-Glu', g: 'm' };
  // filhos do jogador: idade em que o pacote os conheceu (marcos de antes disso não são inventados)
  for (const k of B.kids()) if (!k.ifk || typeof k.ifk !== 'object') k.ifk = { s: k.age };
}, 5);

// marco garantido: no último ano da janela, o que ficou pendente dispara antes dos eventos do ano
// (no máximo 1 por ano; aos 2, palavra e passos podem sair juntos)
const GARANTE = [['if_festa', 1, 0.85], ['if_palavra', 2], ['if_passos', 2], ['if_pelucia', 2, 0.4], ['if_fralda', 3], ['if_pelucia', 3, 0.7], ['if_dente_leite_b', 8]];
B.on('year', G => {
  if (!vivo(G) || !G.inf || G.inf.old) return;
  const a = idade(G);
  let n = 0;
  for (const [id, age, pr] of GARANTE) {
    if (a !== age) continue;
    const e = B.EVENTS.find(x => x.id === id); if (!e) continue;
    if (e.once !== false && G.evDone[id] != null) continue;
    let ok2 = false; try { ok2 = !!e.cond(G); } catch (er) { ok2 = false; }
    if (!ok2 || (pr != null && !B.chance(pr))) continue;
    if (B.fireEvent(e) && ++n >= (a === 2 ? 2 : 1)) break;
  }
}, 89);

// ======================================================================
// 1. MARCOS DO BEBÊ
// ======================================================================

// ---------- primeiro dente (1) ----------
auto({ id: 'if_dente', min: 1, max: 1, p: 0.5, icon: '🦷',
  cond: G => !inf(G).m.den && !inf(G).old,
  setup: G => ({ r: umResp(G), v: one(avos(G)) }),
  fx: (G, c) => {
    inf(G).m.den = 1; rec(G, '🦷', 'Primeiro dente', 'Embaixo, bem na frente');
    const r = c.r;
    const L = [
      `Nasceu seu primeiro dente, lá embaixo, bem na frente. ${QuemOu(G, r)} descobriu do jeito clássico: levando uma mordida no dedo.`,
      `Você passou uma semana babando, mordendo o controle da TV e chorando de madrugada. O culpado apareceu: um dentinho do tamanho de um grão de arroz.`,
      c.v && `${Quem(c.v)} bateu de leve a colher no seu primeiro dentinho só pra ouvir o “tlim”. Repetiu a demonstração pra cada visita que chegou.`,
      ry(G) && 'O palácio divulgou um comunicado oficial: nasceu o primeiro dente real. Tinha dois milímetros e foi notícia no jornal da noite.',
      !ry(G) && `Seu primeiro dente nasceu numa madrugada de choro e mordedor gelado. ${r ? `${Quem(r)} dormiu sentad${gp(r, 'o', 'a')} no sofá, com você no colo, e acordou com o dente de presente.` : 'De manhã, todo mundo queria ver.'}`
    ];
    S('hap', 1);
    return fresh('dente', L);
  }
});

// ---------- primeira palavra (1–2) ----------
const PAL = {
  en: { mae: 'mama', pai: 'dada', nao: 'no', x: [['uh-oh', 'a palavra oficial de quem derrubou alguma coisa'], ['dog', '“cachorro”, em inglês']] },
  es: { mae: 'mamá', pai: 'papá', nao: 'no', x: [['agua', '“água”, em espanhol'], ['tete', '“mamadeira”, no idioma dos bebês de lá']] },
  fr: { mae: 'maman', pai: 'papa', nao: 'non', x: [['doudou', '“bichinho de pelúcia”, em francês'], ['gâteau', '“bolo”, em francês']] },
  de: { mae: 'mama', pai: 'papa', nao: 'nein', x: [['Ball', '“bola”, em alemão'], ['Auto', '“carro”, em alemão']] },
  it: { mae: 'mamma', pai: 'papà', nao: 'no', x: [['pappa', '“comida”, no idioma dos bebês italianos'], ['ciao', '“tchau”, em italiano']] },
  ja: { mae: 'mama', pai: 'papa', nao: 'iya', x: [['wanwan', '“au-au”, em japonês'], ['manma', '“papinha”, em japonês']] },
  ko: { mae: 'eomma', pai: 'appa', nao: 'ani', x: [['mammam', '“papinha”, em coreano'], ['meongmeong', '“au-au”, em coreano']] }
};
const LONGAS = ['helicóptero', 'paralelepípedo', 'liquidificador', 'ornitorrinco'];
const palavraOpcoes = G => {
  const c = cuid(G), maes = c.filter(p => p.rel === 'mae'), pai = c.find(p => p.rel === 'pai'), L = [];
  const loc = PAL[lang(G)];
  const W = (w, k, w8 = 1, extra = {}) => L.push(Object.assign({ w, k, w8 }, extra));
  if (maes.length) W(loc ? loc.mae : 'mamã', 'mae', 3);
  if (pai) W(loc ? loc.pai : 'papá', 'pai', 3);
  const av = one(avos(G));
  if (av) W(gp(av, 'vô', 'vó'), 'avo', 1.5, { p: av });
  const dog = pet(G, 'Cachorro');
  if (dog) W(loc ? (lang(G) === 'ja' ? 'wanwan' : lang(G) === 'ko' ? 'meongmeong' : 'au-au') : 'au-au', 'pet', 1.2, { p: dog });
  const sib = one(G.npcs.filter(p => p.alive && p.rel === 'irmao' && p.age >= 3 && p.age <= 16 && apelido(p.first)));
  if (sib) W(apelido(sib.first), 'irmao', 1.2, { p: sib });
  W(loc ? loc.nao : 'não', 'nao', 1 + (tr(G, 'encrenqueiro') || tr(G, 'malandro') ? 2 : 0));
  if (loc) { const x = B.pick(loc.x); W(x[0], 'x', 1.2, { tr: x[1] }); }
  else {
    W('aga', 'agua', 0.8);
    if (br(G)) W('gol', 'gol', 0.6 + (tr(G, 'atleta') ? 1.5 : 0));
    W('qué', 'que', 0.5 + (tr(G, 'gastador') ? 2 : 0));
    W('cocô', 'coco', 0.6);
    W('oi', 'oi', 0.4 + (tr(G, 'carismatico') ? 2 : 0));
    if (ry(G)) W('coroa', 'coroa', 1.5);
  }
  if (tr(G, 'genio')) W(B.pick(LONGAS), 'longa', 2.5);
  return L;
};
auto({ id: 'if_palavra', min: 1, max: 2, icon: '🗣️',
  p: G => (idade(G) === 1 ? 0.55 : 0.95),
  cond: G => !inf(G).m.pal && !inf(G).old && G.evDone.k_primeira_palavra == null,
  setup: G => { const L = palavraOpcoes(G); const x = B.pickW(L, z => z.w8); return x ? { x, r: umResp(G), sd: saudade(G) } : null; },
  fx: (G, c) => {
    const s = inf(G), x = c.x, w = x.w, c2 = cuid(G), maes = c2.filter(p => p.rel === 'mae'), pai = c2.find(p => p.rel === 'pai');
    s.m.pal = idade(G); s.w = w;
    B.memory(`Primeira palavra: “${w}”`, '🗣️');
    rec(G, '🗣️', 'Primeira palavra', `“${w}”${x.tr ? ' (' + x.tr.replace(/^“|”.*$/g, '') + ')' : ''}`);
    S('hap', 3);
    let t;
    if (x.k === 'mae') {
      if (maes.length >= 2) t = `Sua primeira palavra foi “${w}”, dita olhando pra ${F(maes[0])} e depois pra ${F(maes[1])}. As duas comemoraram ao mesmo tempo, e até hoje cada uma conta essa história com um final diferente.`;
      else t = `Sua primeira palavra foi “${w}”. ` + fresh('palM', [
        `${cap(quem(maes[0]))} estava trocando sua fralda e pediu bis durante três dias.${pai ? ` ${cap(quem(pai))} jura que, na véspera, ouviu um “${PAL[lang(G)] ? PAL[lang(G)].pai : 'papá'}”. Não há testemunhas.` : ''}`,
        `${cap(quem(maes[0]))} pediu silêncio na casa inteira para ouvir de novo. A segunda veio quarenta minutos depois, e foi para a geladeira.`,
        `${cap(quem(maes[0]))} derrubou a colher, pegou a colher e derrubou de novo.`,
        `${cap(quem(maes[0]))} anotou o dia, a hora e o que você estava mastigando: um controle remoto.`,
        `${cap(quem(maes[0]))} ligou para a família inteira pôr no viva-voz. Você, com plateia, só soprou bolha.`
      ]);
      for (const m of maes) B.bond(m, 3);
    } else if (x.k === 'pai') {
      t = `Sua primeira palavra foi “${w}”` + fresh('palP', [
        `, dita às três da manhã, na hora da mamadeira. ${cap(quem(pai))} considera aquela a madrugada mais bem paga da vida.${maes.length ? ` ${cap(quem(maes[0]))} aceitou a derrota com elegância. Em público.` : ''}`,
        `, no meio do supermercado. ${cap(quem(pai))} parou o carrinho no corredor do arroz e contou para quatro desconhecidos.`,
        `, apontando para o ventilador. ${cap(quem(pai))} considera o ventilador um detalhe.`,
        `. ${cap(quem(pai))} perguntou “eu?”, olhou para trás para conferir e sentou no chão.`,
        `. ${cap(quem(pai))} tentou gravar a segunda vez. O vídeo tem onze minutos e só mostra um joelho.`
      ]);
      B.bond(pai, 3);
    } else if (x.k === 'avo') {
      t = `Sua primeira palavra foi “${w}”. ${Quem(x.p)} ligou pra família inteira pra contar, inclusive pra quem estava de mal com ${ele(x.p)}.`;
      B.bond(x.p, 5);
    } else if (x.k === 'pet') {
      t = `Sua primeira palavra foi “${w}”, dita apontando pra ${F(x.p)}. ${Ele(x.p)} abanou o rabo como quem recebe um prêmio.`;
    } else if (x.k === 'irmao') {
      t = `Sua primeira palavra foi “${w}”: o jeito que você achou de chamar ${gp(x.p, 'o seu irmão', 'a sua irmã')} ${F(x.p)}. Em uma semana, a casa inteira já chamava ${ele(x.p)} assim.`;
      B.bond(x.p, 5);
    } else if (x.k === 'nao') {
      t = `Sua primeira palavra foi “${w}”, dita com firmeza para a papinha de ${br(G) ? 'chuchu' : 'legumes'}. ${cap(pais(G).t)} ${vb(pais(G), 'entendeu', 'entenderam')} o recado: vem aí uma longa negociação.`;
    } else if (x.k === 'longa') {
      t = `Você pulou a fase do “${PAL[lang(G)] ? PAL[lang(G)].mae : 'mamã'}” e estreou com “${w}”, inteirinha e sem errar sílaba. ${QuemOu(G, c.r)} foi pesquisar se isso é normal.`;
    } else if (x.k === 'gol') {
      t = 'Sua primeira palavra foi “gol”, gritada junto com a TV num domingo à tarde. A sala inteira gritou de volta. Você repetiu no intervalo, e ninguém gritou.';
    } else if (x.k === 'que') {
      t = 'Sua primeira palavra foi “qué”, apontando para tudo que viu no mercado. Ainda falta aprender o “não pode”.';
    } else if (x.k === 'coco') {
      t = `Sua primeira palavra foi “cocô”, anunciada no meio do almoço de domingo. ${QuemOu(G, c.r)} bateu palma antes de entender que era um aviso.`;
    } else if (x.k === 'oi') {
      t = 'Sua primeira palavra foi “oi”, distribuída para cada pessoa na fila da padaria. Saiu de lá com dois pães de queijo de presente.';
    } else if (x.k === 'coroa') {
      t = 'Sua primeira palavra foi “coroa”, dita apontando pro retrato oficial no corredor. O mordomo-mor anotou no livro de registros do palácio.';
    } else if (x.k === 'x') {
      t = `Sua primeira palavra foi “${w}” (${x.tr}). ${cap(pais(G).t)} ${vb(pais(G), 'anotou', 'anotaram')} no Livro do bebê com três pontos de exclamação.`;
    } else {
      t = `Sua primeira palavra foi “${w}”, dita com a convicção de quem pediu água a vida inteira sem saber falar. Ninguém discutiu.`;
    }
    if (c.sd && !s.sd) { s.sd = 1; t += ` ${gp(c.sd, 'Seu pai', 'Sua mãe')}, ${F(c.sd)}, teria adorado ouvir.`; }
    return { t, c: 'good' };
  }
});

// ---------- primeiros passos (1–2) ----------
auto({ id: 'if_passos', min: 1, max: 2, icon: '👣',
  p: G => (idade(G) === 1 ? 0.5 : 0.95),
  cond: G => !inf(G).m.pas && !inf(G).old && G.evDone.k_primeiro_passo == null,
  setup: G => ({ r: umResp(G), v: one(avos(G)), d: pet(G, ['Cachorro', 'Gato']), pel: inf(G).pel || null, sd: saudade(G) }),
  fx: (G, c) => {
    const s = inf(G); s.m.pas = idade(G);
    B.memory('Deu os primeiros passos', '👣');
    S('hea', 2); S('hap', 2);
    const r = c.r;
    let t;
    if (ry(G)) t = fresh('passos_ry', [
      `Você deu os primeiros passos no tapete do salão nobre, diante de três babás, dois guardas e um fotógrafo oficial. A foto saiu na primeira página do jornal do reino.`,
      `Seus primeiros passos foram em direção ao trono. O conselho real achou simbólico; você só queria a almofada de veludo.`,
      `Você deu os primeiros passos segurando a ponta de um manto que não era seu. Quem ia dentro do manto só percebeu no fim do corredor.`,
      `Seus primeiros passos duraram quatro metros e um candelabro. O candelabro era do século dezoito.`
    ]);
    else t = fresh('passos', [
      r && `Você soltou a mão do sofá e deu quatro passos até ${quem(r)}, que filmou tudo tremendo e mandou o vídeo pra todo mundo que tem no celular.`,
      c.v && `Seus primeiros passos foram na casa ${gp(c.v, 'do seu avô', 'da sua avó')} ${F(c.v)}, em direção à lata de biscoito. ${Ele(c.v)} diz que foi por ${ele(c.v)}. Foi pelo biscoito.`,
      c.d && `Você deu os primeiros passos correndo atrás de ${F(c.d)}, que fugiu apavorad${gp(c.d, 'o', 'a')} pra debaixo da mesa. Desde então, ${ele(c.d)} dorme com um olho aberto.`,
      c.pel && `Você deu os primeiros passos pra resgatar ${pelNome(c.pel)}, que tinha ficado em cima da poltrona. No meio do caminho, sentou para pensar, levantou e terminou o serviço.`,
      'Ninguém viu seus primeiros passos: te acharam de pé, sozinh' + o() + ', na frente da geladeira aberta, como quem sempre andou.',
      `Você deu seus primeiros passos ${r ? 'bem na hora em que ' + quem(r) + ' foi buscar o celular pra filmar' : 'quando ninguém estava olhando'}. Repetiu no dia seguinte, pra câmera, cobrando aplauso.`,
      `Você deu três passos, parou, olhou o chão como quem confere um serviço e deu mais dois.`,
      `Você andou pela primeira vez para alcançar o controle remoto. Chegou, sentou em cima dele e mudou de canal.`,
      `Seus primeiros passos foram de lado, segurando a parede, feito caranguejo. Na volta você já veio de frente.`
    ]);
    if (tr(G, 'atleta')) t += ' Uma semana depois, já estava correndo pela casa.';
    else if (tr(G, 'preguicoso')) t += ' Depois sentou e decidiu que engatinhar ainda era mais eficiente.';
    else if (tr(G, 'aventureiro')) t += ' Na mesma semana, já tinha alcançado o portão da rua.';
    if (c.sd && !s.sd) { s.sd = 1; t += ` Foi um dia de alegria com um pouquinho de saudade ${gp(c.sd, 'do seu pai', 'da sua mãe')}, ${F(c.sd)}.`; }
    const pd = ry(G) ? 'No salão nobre do palácio' : /passos até/.test(t) ? `Até ${quem(r)}` : /lata de biscoito/.test(t) ? `Na casa ${gp(c.v, 'do avô', 'da avó')} ${F(c.v)}, atrás do biscoito` : /correndo atrás de/.test(t) ? `Correndo atrás de ${F(c.d)}` : /resgatar/.test(t) ? `Pra resgatar ${pelNome(c.pel)}` : /geladeira/.test(t) ? 'Sem plateia, até a geladeira' : /confere um serviço/.test(t) ? 'Três, uma pausa e mais dois' : /controle remoto/.test(t) ? 'Atrás do controle remoto' : /caranguejo/.test(t) ? 'De lado, pela parede' : 'Bem na hora de filmar';
    rec(G, '👣', 'Primeiros passos', pd);
    return { t, c: 'good' };
  }
});

// ---------- primeiro corte de cabelo (1–3) ----------
const BARB = ['Seu Nonato', 'Seu Tião', 'Seu Abílio'], SALAO = ['Dona Zezé', 'Dona Neide', 'Dona Cleide'];
auto({ id: 'if_cabelo', min: 1, max: 3, icon: '💇',
  p: G => (idade(G) === 3 ? 0.6 : 0.35),
  cond: G => !inf(G).m.cab && !inf(G).old && G.evDone.k_primeiro_corte == null,
  setup: G => ({ r: umResp(G), v: one(avos(G)), b: G.me.g === 'f' ? B.pick(SALAO) : B.pick(BARB) }),
  fx: (G, c) => {
    inf(G).m.cab = idade(G);
    const r = c.r, Ln = [];
    if (ry(G)) Ln.push('Seu primeiro corte de cabelo foi feito pelo cabeleireiro da corte, que trouxe três assistentes, um pente de prata e um soro de calmante pra ele mesmo. Um cachinho foi guardado no cofre do palácio.');
    else {
      if (rico(G)) Ln.push(`Primeiro corte de cabelo num salão infantil com cadeira em forma de carro de corrida e desenho passando na TV. Você saiu de cabelo novo e com uma crise: queria levar a cadeira.`);
      if (pobre(G) || (c.v && !rico(G))) Ln.push(`Seu primeiro corte foi na varanda, com a tesoura da cozinha, ${c.v ? quem(c.v) : quemOu(G, r)} segurando seu queixo e um pirulito como anestesia. Ficou torto. Para acertar, cortaram do outro lado, e aí ficou torto para lá.`);
      if (br(G)) Ln.push(`Primeiro corte de cabelo ${g('na barbearia do', 'no salão da')} ${c.b}. Você chorou do começo ao fim, mas parou na hora do espelho: ${g('gostou do galã', 'gostou da moça')} que viu lá.`);
      Ln.push(`No seu primeiro corte de cabelo, você ficou tão quiet${o()} que ${quemOu(G, r)} desconfiou que tinha algo errado. Não tinha: você estava hipnotizad${o()} pelo barulho da máquina.`);
    }
    let t = fresh('cabelo', Ln);
    const guarda = (cuid(G).find(p => p.rel === 'mae') || r);
    if (guarda && !ry(G) && B.chance(0.6)) t += t.includes(quem(guarda)) ? ' Um cachinho foi parar num envelope escrito “primeiro corte”.' : ` ${cap(quem(guarda))} guardou um cachinho num envelope escrito “primeiro corte”.`;
    rec(G, '💇', 'Primeiro corte de cabelo', ry(G) ? 'Com o cabeleireiro da corte' : /varanda/.test(t) ? 'Em casa, com a tesoura da cozinha' : /barbearia|salão/.test(t) ? 'No salão, com choro' : 'Quietinh' + o() + ', hipnotizad' + o() + ' pela máquina');
    return t;
  }
});

// ---------- desfralde (2–3) ----------
auto({ id: 'if_fralda', min: 2, max: 3, icon: '🚽',
  p: G => (idade(G) === 2 ? 0.4 : 0.9),
  cond: G => !inf(G).m.fra && !inf(G).old && G.evDone.k_penico == null,
  setup: G => ({ r: umResp(G) }),
  fx: (G, c) => {
    inf(G).m.fra = idade(G);
    const r = c.r, creche = G.edu && G.edu.stage === 'creche';
    const L = [
      ry(G) ? 'Adeus, fralda: você ganhou um penico de porcelana com o brasão da família, que usava de capacete quando a babá real se distraía.' : null,
      `Adeus, fralda! ${QuemOu(G, r)} comprou um penico em forma de sapo e você passou a anunciar cada uso pra casa inteira, com aplauso obrigatório.`,
      `O desfralde levou um verão inteiro, três tapetes e toda a paciência ${deOu(G, r)}. No fim, você ganhou ${g('uma cueca', 'uma calcinha')} de super-herói e o título de gente grande.`,
      creche ? `${br(G) ? 'A tia' : 'A professora'} da creche e ${quemOu(G, r)} fizeram um pacto: fralda nunca mais. Você aceitou, desde que pudesse dar descarga sozinh${o()}. Umas quarenta vezes por dia.` : null,
      `De dia, adeus fralda. De noite, ainda teve uns “acidentes” que ${quemOu(G, r)} jura que foram o copo de água que virou.`,
      `Adeus, fralda! Por duas semanas você foi ao banheiro de dez em dez minutos, só para ver a água girar.`,
      `Você largou a fralda por conta própria, numa quinta-feira, e avisou depois. ${QuemOu(G, r)} ainda tinha dois pacotes fechados.`,
      `No desfralde, ${quemOu(G, r)} prometeu um adesivo por acerto. Você cobrou todos. A porta da geladeira sumiu embaixo dos adesivos.`,
      `A fralda foi embora, e o penico virou chapéu, tambor e garagem de carrinho. Às vezes, penico.`
    ];
    S('hap', 2);
    rec(G, '🚽', 'Adeus, fralda', r ? `Com ${quem(r)} de técnic${gp(r, 'o', 'a')}` : 'Com muita paciência');
    return fresh('fralda', L);
  }
});

// ======================================================================
// 2. PERSONALIDADE DE CRIANCINHA
// ======================================================================

// ---------- o bichinho de pelúcia (1–3) ----------
auto({ id: 'if_pelucia', min: 1, max: 3, icon: '🧸',
  p: G => (inf(G).pel && inf(G).pel.de ? 0.6 : idade(G) === 3 ? 0.65 : idade(G) === 2 ? 0.4 : 0.22),
  cond: G => !inf(G).q.pel && !inf(G).old,
  setup: G => {
    const s = inf(G);
    if (s.pel && s.pel.de) return { her: 1 };
    const taken = new Set(G.npcs.map(p => p.first).concat([G.me.first]));
    const tp = B.pick(PEL), nX = (B.sys.exterior || {}).nomeB || ((g, x) => x), n = nX(G, B.pick(PELN.concat(tp.a === 'a' ? PELN_F : PELN_M).filter(x => !taken.has(x))));
    return { tp, n, v: one(avos(G)), r: umResp(G) };
  },
  fx: (G, c) => {
    const s = inf(G); s.q.pel = idade(G);
    if (c.her) {
      return `Você ganhou ${pelNome(s.pel)}, que tinha sido ${s.pel.de} quando era pequen${s.pel.de.startsWith('da') ? 'a' : 'o'}. Chegou meio careca, com um olho de botão de outra cor, e em uma semana já era só seu.`;
    }
    const p = s.pel = { t: c.tp.t, a: c.tp.a, n: c.n, e: c.tp.e };
    const giver = c.v ? quem(c.v) : null;
    const L = [
      giver && `${cap(giver)} te deu ${p.a === 'a' ? 'uma' : 'um'} ${p.t} de pelúcia que você batizou de ${p.n}, sabe-se lá por quê. Desde então, ${p.n} vai a todo lugar: mercado, médico e banho (escondido).`,
      `Entre trinta brinquedos, você escolheu ${p.a === 'a' ? 'uma' : 'um'} ${p.t} de pelúcia que veio de brinde e batizou de ${p.n}. Sem ${p.n}, ninguém dorme na casa: nem você, nem quem precisa te pôr pra dormir.`,
      `${PelN(p)} virou ${p.a === 'a' ? 'sua melhor amiga' : 'seu melhor amigo'}: tem uma orelha mastigada, cheiro de leite morno e ninguém está autorizado a lavar.`,
      ry(G) && `Um embaixador de um país distante te deu ${p.a === 'a' ? 'uma' : 'um'} ${p.t} de pelúcia bordad${pelO(p)} a ouro. Você ignorou o ouro, batizou de ${p.n} e arrastou pelo palácio inteiro.`
    ];
    S('hap', 3);
    return fresh('pel', L);
  }
});

// ---------- a aventura da pelúcia (3–6) ----------
auto({ id: 'if_pel_aventura', min: 3, max: 6, p: 0.18, icon: '🧸',
  cond: G => !!inf(G).pel && inf(G).q.pel != null && !inf(G).q.pav,
  setup: G => ({ r: umResp(G), v: one(avos(G).filter(p => p.g === 'f')), d: pet(G, 'Cachorro') }),
  fx: (G, c) => {
    const s = inf(G), p = s.pel; s.q.pav = idade(G);
    const L = [
      `${PelN(p)} ficou esquecid${pelO(p)} no carrinho do supermercado. ${QuemOu(G, c.r)} refez o caminho inteiro e achou ${pelEle(p)} sentad${pelO(p)} no balcão da padaria, como quem espera o pão sair.`,
      `${PelN(p)} foi pra máquina de lavar escondido de você. Voltou mais branc${pelO(p)}, mais magr${pelO(p)} e com cheiro de amaciante. Você ficou de luto uma tarde inteira.`,
      `Você levou ${pelNome(p)} na consulta e exigiu que o pediatra auscultasse ${pelEle(p)} primeiro. O pediatra auscultou. Diagnóstico: fofura crônica.`,
      c.d && c.v && `${F(c.d)} arrancou um olho ${pelDele(p) === 'dela' ? 'da' : 'do'} ${p.n}. ${Quem(c.v)} costurou um botão no lugar. Agora ${pelEle(p)} tem um olho de cada cor e muito mais personalidade.`,
      ry(G) && `${PelN(p)} ganhou título de nobreza por decreto seu: agora é ${p.a === 'a' ? 'Lady' : 'Sir'} ${p.n}. A babá real é obrigada a fazer reverência.`
    ];
    return fresh('pav', L);
  }
});

// ---------- o desenho favorito (2–4) ----------
auto({ id: 'if_desenho', min: 2, max: 4, icon: '📺',
  p: G => (idade(G) === 4 ? 0.45 : 0.28),
  cond: G => !inf(G).q.des && !inf(G).old,
  setup: G => { const L = DES.filter(d => !d.k.length || d.k.some(k => tr(G, k))); const d = B.pick(L.length && B.chance(0.6) ? L : DES); return { d, r: umResp(G) }; },
  fx: (G, c) => {
    const s = inf(G); s.q.des = idade(G); s.des = c.d.n; s.dd = c.d.d;
    const r = c.r;
    const L = [
      `Seu desenho favorito virou “${c.d.n}”, sobre ${c.d.d}. Você exige o mesmo episódio todo dia, e ${quemOu(G, r)} já sabe as falas de cor, inclusive as do vilão.`,
      `“${c.d.n}” virou religião na casa: pijama do desenho, copo do desenho e a música de abertura cantada no carro, no banho e na fila do pão.`,
      `Você descobriu “${c.d.n}” (${c.d.d}) e passou a imitar o personagem principal em tudo. ${QuemOu(G, r)} tentou proibir o bordão em casa. O bordão venceu.`,
      ry(G) && `No palácio, “${c.d.n}” passa no telão do salão nobre. O conselho real inteiro já sabe a abertura de cor, e o primeiro-ministro tem um personagem favorito.`,
      `Você viu “${c.d.n}” tantas vezes que já corrige o narrador. A TV parou de responder.`,
      `Por causa de “${c.d.n}”, sobre ${c.d.d}, você passou a jantar de capa. A capa era uma toalha, e a toalha também jantava.`,
      `A casa aprendeu a contar o tempo em “${c.d.n}”: o banho dura um episódio, e o almoço, dois.`
    ];
    return fresh('des', L);
  }
});

// ---------- medo do escuro (3–5) ----------
auto({ id: 'if_medo', min: 3, max: 5, icon: '🌙',
  p: G => 0.16 + (tr(G, 'ansioso') || tr(G, 'timido') ? 0.15 : 0) - (tr(G, 'aventureiro') ? 0.08 : 0),
  cond: G => !inf(G).q.medo && !inf(G).old && G.evDone.k_monstro_cama == null,
  setup: G => ({ r: umResp(G), pel: inf(G).pel || null }),
  fx: (G, c) => {
    const s = inf(G); s.q.medo = idade(G);
    const r = c.r;
    const L = [
      ry(G) && 'Você entrou na fase do medo do escuro e exigiu um guarda real na porta do quarto. Ganhou dois, uma lanterna de prata e um relatório de ronda toda manhã.',
      `Chegou a fase do medo do escuro: a luz do corredor passou a ficar acesa a noite inteira e ${quemOu(G, r)} inventou o “spray antimonstro”, uma garrafinha de água com rótulo desenhado à mão. Quando acabou, a água da torneira não serviu: tinha que ser do frasco.`,
      `Toda noite, ${quemOu(G, r)} faz uma vistoria oficial no armário, atrás da cortina e embaixo da cama. Você assina o laudo com um rabisco e só então fecha o olho.`,
      `Você explicou que não tinha medo do escuro, só do que ficava nele. ${QuemOu(G, r)} trocou a lâmpada e não soube o que responder.`,
      `O monstro do seu quarto era um roupão pendurado atrás da porta. ${QuemOu(G, r)} levou o roupão embora, e você passou a noite querendo saber para onde ele tinha ido.`,
      'Na fase do medo do escuro, você dormia com o sapato do lado da cama, para o caso de precisar sair correndo. Os pés estavam sempre trocados.',
      c.pel && `Na fase do medo do escuro, você só dormia com o abajur de estrelinhas aceso e com ${pelNome(c.pel)} de sentinela, virad${pelO(c.pel)} pra porta.`
    ];
    return fresh('medo', L);
  }
});

// ---------- amigo imaginário (3–5) e a despedida (6–8) ----------
auto({ id: 'if_amigo', min: 3, max: 5, icon: '🎩',
  p: G => 0.14 + (tr(G, 'artista') || tr(G, 'timido') ? 0.12 : 0),
  cond: G => !inf(G).ami && !inf(G).old && G.evDone.k_amigo_imaginario == null && G.evDone.ph_fb17 == null,
  setup: G => ({ a: B.pick(AMI), r: umResp(G) }),
  fx: (G, c) => {
    const s = inf(G), a = c.a; s.ami = { n: a.n, g: a.g }; s.q.ami = idade(G);
    s.ami.d = a.d;
    const L = [
      `Você ganhou ${a.g === 'f' ? 'uma amiga imaginária' : 'um amigo imaginário'}: ${a.n}, que ${a.d}. A família agora deixa uma cadeira vaga no almoço e pede licença antes de sentar no sofá.`,
      `Apareceu na sua vida ${a.n}, ${amiTxt(a)}, que ${a.d}. ${QuemOu(G, c.r)} descobriu que funciona dizer “${a.n} já comeu a salada ${a.g === 'f' ? 'dela' : 'dele'}”. Às vezes.`,
      `${a.n}, ${amiTxt(a)} (que ${a.d}), passou a levar a culpa de tudo: o copo quebrado, o rabisco no sofá e o sumiço do controle remoto.`,
      `Você apresentou ${a.n}, ${amiTxt(a)}, que ${a.d}. ${QuemOu(G, c.r)} estendeu a mão para cumprimentar, e você avisou que era do outro lado.`,
      !rico(G) && !ry(G) && `No ônibus, você guardou lugar para ${a.n}, ${amiTxt(a)}, que ${a.d}. Um senhor perguntou se podia sentar, ouviu a explicação inteira e foi em pé.`
    ];
    S('hap', 2);
    return fresh('ami', L);
  }
});
auto({ id: 'if_amigo_tchau', min: 6, max: 8, p: 0.3, icon: '👋',
  cond: G => { const a = inf(G).ami; return !!a && !a.x && a.n !== 'Glu-Glu' && G.flags.s2_imaginario == null; },
  fx: G => {
    const a = inf(G).ami; a.x = idade(G);
    const ele2 = a.g === 'f' ? 'ela' : 'ele';
    const t = fresh('amitchau', [
      `${a.n}, ${amiTxt(a)}, avisou que ia se mudar pra Marte. Você ajudou a fazer a mala invisível e deu tchau no portão. Depois disso, ${ele2} nunca mais apareceu. Pelo menos, por enquanto.`,
      `Um dia, ${a.n} simplesmente não veio mais. Você disse pra família que ${ele2} foi fazer faculdade de dinossauro e que um dia volta. Ninguém teve coragem de duvidar.`,
      `${a.n} se despediu num domingo: disse que tinha outra criança precisando ${a.g === 'f' ? 'dela' : 'dele'}. Você emprestou a sua lanterna pra viagem.`,
      `${a.n}, ${amiTxt(a)}, passou a vir só aos domingos, depois só quando chovia. Na última vez, você estava ocupad${o()} e pediu para voltar mais tarde.`,
      `Mudaram o sofá de lugar, e ${a.n} não achou mais a cadeira. Você deixou um bilhete na parede, na altura dos olhos ${a.g === 'f' ? 'dela' : 'dele'}.`
    ]);
    if (/lanterna/.test(t)) G.flags.if_lant = a.n;
    return t;
  }
});

// ---------- a fase do "por quê?" (3–5) ----------
auto({ id: 'if_porque', min: 3, max: 5, icon: '❓',
  p: G => 0.2 + (tr(G, 'genio') ? 0.15 : 0),
  cond: G => !inf(G).q.pq && !inf(G).old,
  setup: G => ({ r: umResp(G) }),
  fx: (G, c) => {
    inf(G).q.pq = idade(G);
    const r = c.r, Q = QuemOu(G, r), e = eleOu(r);
    const L = [
      `Fase do “por quê?”: por que o céu é azul, por que o cachorro não fala, por que a lua segue o carro. ${Q} respondeu com paciência até a décima pergunta, com ciência até a vigésima e, na trigésima, com o clássico “porque sim”.`,
      `Você perguntou “por quê?” tantas vezes que ${quemOu(G, r)} começou a responder com outra pergunta. Você respondeu “por quê?”. O arroz queimou no meio da conversa, e você quis saber por quê.`,
      r && `Na fase do “por quê?”, você perguntou ${praOu(G, r)} por que as pessoas ficam velhinhas. ${cap(e)} ficou um tempão em silêncio e, no fim, te deu um abraço comprido. Você achou a resposta boa.`,
      r && `Você perguntou, bem alto, na fila do banco, por que a moça da frente tinha cabelo azul. A moça riu. ${Quem(r)} quis sumir.`,
      tr(G, 'genio') && `Você emendou um “por quê?” no outro até chegar à origem do universo. ${Q} desistiu e comprou uma enciclopédia infantil. Você ainda não sabe ler, mas decorou as figuras.`
    ];
    S('int', 2);
    return fresh('pq', L);
  }
});

// ---------- a hora de dormir (1–5): pais vistos pela criança ----------
auto({ id: 'if_noite', min: 2, max: 5, p: 0.15, icon: '🌛',
  cond: G => !inf(G).q.noite && !inf(G).old && resp(G).length > 0,
  setup: G => { const c = cuid(G); return { c, r: umResp(G) }; },
  fx: (G, c) => {
    inf(G).q.noite = idade(G);
    const r = c.r, cs = cuid(G);
    const L = [];
    if (ry(G)) {
      const m = cs[0];
      L.push(`Quem te põe pra dormir é a babá real, que lê poesia com um sotaque que ninguém consegue identificar.${m ? ` Aos domingos, a leitura é ${gp(m, 'do seu pai', 'da sua mãe')}, que lê como se fosse o discurso de Natal.` : ''}`);
    } else {
      if (cs.length >= 2) L.push(`Na hora de dormir, ${quem(cs[0])} conta a história e ${quem(cs[1])} faz as vozes dos bichos. É a dupla mais requisitada da casa, com fila de espera e pedido de bis.`);
      L.push(`Toda noite, ${quem(r)} inventa uma história com você de protagonista: “${G.me.first} e o Dragão do Banheiro”. Nunca chegou ao fim, porque quem dorme primeiro é ${ele(r)}.`);
      L.push(`Você só dorme se ${quem(r)} ler o mesmo livro de capa rasgada, sem pular página. Você ainda não sabe ler, mas sabe muito bem quando alguém pula.`);
      if (r.g === 'm') L.push(`${Quem(r)} canta pra você dormir com uma voz que ninguém sabia que ${ele(r)} tinha. Desafina no refrão, e mesmo assim você exige bis.`);
    }
    for (const p of cs) B.bond(p, 2);
    return fresh('noite', L);
  }
});

// ---------- avós vistos pela criança (2–6), até 2 avós diferentes ----------
auto({ id: 'if_avo', min: 2, max: 6, p: 0.2, once: false, icon: '🪄',
  cond: G => { const s = inf(G); return s.av.length < 2 && s.avy !== G.year - 1 && avos(G).some(p => !s.av.includes(p.id)); },
  setup: G => { const s = inf(G); const v = one(avos(G).filter(p => !s.av.includes(p.id))); return v ? { v } : null; },
  fx: (G, c) => {
    const s = inf(G), v = c.v; s.av.push(v.id); s.avy = G.year;
    B.bond(v, 4); S('hap', 2);
    const masc = v.g === 'm';
    const L = [
      masc && `${Quem(v)} tira uma moeda de trás da sua orelha toda vez que te vê. Você passou o ano conferindo as orelhas no espelho, atrás do resto do dinheiro.`,
      !masc && `${Quem(v)} faz a mágica da moeda que some na mão e reaparece no seu bolso. ${Ele(v)} jura que é bruxaria do bem e que só funciona com quem come a verdura.`,
      masc && `${Quem(v)} te ensinou a fazer barquinho de papel e a soltar na enxurrada. A frota já tem doze barcos, e nenhum voltou pra contar a história.`,
      masc && `${Quem(v)} te carrega no ombro pra ver a banda passar na praça. Lá de cima, você se sente ${g('o rei', 'a rainha')} do mundo e acena pra todo mundo.`,
      br(G) && !masc && `${Quem(v)} contou a história do Saci que mora no fundo do quintal. Desde então, você deixa uma meia velha na janela, de oferenda, pra ele não pegar a sua.`,
      `Na casa ${gp(v, 'do seu avô', 'da sua avó')} ${F(v)}, a lei é outra: pode pular no sofá, almoçar a sobremesa e dormir depois das nove. Em casa, você tentou citar essa jurisprudência. O recurso foi negado na porta do quarto, às oito e meia.`
    ];
    return { t: fresh('avo', L), c: 'good' };
  }
});

// ======================================================================
// 3. CRECHE E ESCOLINHA (3–5)
// ======================================================================
const tiaCreche = G => { const s = inf(G); if (!s.tc) s.tc = nomeLocal(G, 'f'); return s.tc; };
const escolaNa = G => { const e = G.edu, Sc = B.sys.school; return e && e.school && Sc && Sc.na ? Sc.na(e.school) : 'na creche'; };
auto({ id: 'if_creche', min: 3, max: 4, icon: '🎒',
  p: G => (idade(G) === 3 ? 0.55 : 0.4),
  cond: G => G.edu && G.edu.stage === 'creche' && inf(G).m.cre == null && !inf(G).old && G.evDone.k_creche == null,
  setup: G => { const r = umResp(G); const ag = B.pick(['m', 'f']); return { r, ag, an: nomeLocal(G, ag), pel: inf(G).pel || null }; },
  fx: (G, c) => {
    const s = inf(G); s.m.cre = idade(G);
    s.amg = { n: c.an, g: c.ag };
    const tia = br(G) ? `a tia ${tiaCreche(G)}` : `a professora ${tiaCreche(G)}`;
    const r = c.r, amg = `${c.ag === 'f' ? 'a' : 'o'} ${c.an}`, parc = c.ag === 'f' ? 'sua parceira' : 'seu parceiro';
    const L = [
      ry(G) && `Semana de adaptação ${escolaNa(G)}, com dois seguranças de terno na porta da sala, que também precisaram se adaptar. No terceiro dia você já dividia a massinha com ${amg}; os seguranças ainda não.`,
      `Semana de adaptação ${escolaNa(G)}: no primeiro dia, você chorou agarrad${o()} no portão; no terceiro, entrou correndo e nem deu tchau. Quem chorou na volta pra casa foi ${quemOu(G, r)}. No fim da semana, ${amg} já era ${parc} de balanço.`,
      `Na adaptação, ${tia} te pegou no colo e você ficou berrando “quero ir embora” até ver a caixa de massinha. Na sexta, quem chorou foi ${amg}, e você ofereceu a massinha.`,
      `Na adaptação ${escolaNa(G)}, cada criança tinha um gancho com um desenho. O seu era um guarda-chuva, e você defendeu o guarda-chuva a semana inteira. ${cap(amg)} era a nuvem do gancho ao lado.`,
      c.pel && `Você levou ${pelNome(c.pel)} pra adaptação ${escolaNa(G)}. ${PelN(c.pel)} se adaptou na hora; você levou três dias e meio. No quarto, ${amg} te chamou pra brincar de trem e pronto.`
    ];
    rec(G, '🎒', 'Adaptação na creche', `Com ${tia}; ${c.ag === 'f' ? 'primeira amiguinha' : 'primeiro amiguinho'}: ${c.an}`);
    return fresh('creche', L);
  }
});
// o bilhete na agenda da creche (3–5): recado de criança pequena, nada de disciplina de escola
auto({ id: 'if_agenda', min: 3, max: 5, p: 0.16, icon: '📒',
  cond: G => G.edu && G.edu.stage === 'creche' && !inf(G).q.agenda,
  setup: G => ({ r: umResp(G) }),
  fx: (G, c) => {
    const s = inf(G); s.q.agenda = idade(G);
    const nm = G.me.first, Pp = pais(G), tia = br(G) ? `Tia ${tiaCreche(G)}` : `Professora ${tiaCreche(G)}`;
    const bil = fresh('agenda', [
      `Hoje ${nm} comeu toda a beterraba e pediu mais. Favor confirmar se é a mesma criança que vocês mandaram.`,
      `Mandar duas mudas de roupa com urgência. O parquinho tinha uma poça e ${nm} tinha certeza de que era ${g('um sapo', 'uma rã')}.`,
      `Pedimos rolinhos de papel higiênico, potes de iogurte e tampinhas para o projeto de sucata. ${nm} se ofereceu para trazer ‘a casa inteira’.`,
      `Hoje ${nm} ensinou a turma inteira a imitar um galo. A soneca foi cancelada por motivo de força maior.`,
      `${nm} se recusa a tirar a fantasia de ${g('super-herói', 'super-heroína')} pela terceira semana seguida. Pedimos que, pelo menos, ela seja lavada.`,
      `Hoje ${nm} deu um aperto de mão em cada coleguinha na saída, como quem está em campanha. Ainda não sabemos para qual cargo.`
    ]);
    const reac = fresh('agenda_r', [
      `${cap(Pp.t)} ${vb(Pp, 'colou', 'colaram')} o bilhete na geladeira, ao lado dos seus desenhos.`,
      `${cap(Pp.t)} ${vb(Pp, 'assinou', 'assinaram')} e ${vb(Pp, 'respondeu', 'responderam')} com uma carinha feliz.`,
      Pp.pl && Pp.ps.length === 2 ? `${cap(Pp.t)} discutiram o jantar inteiro pra decidir de quem você puxou isso.` : `${cap(Pp.t)} ${vb(Pp, 'leu', 'leram')} em voz alta pra família inteira, com direito a bis.`
    ]);
    return `Bilhete na agenda da creche: “${bil}” (${tia}). ${reac}`;
  }
});

// ======================================================================
// 4. FESTAS DE ANIVERSÁRIO (1–6): no máximo 1 por ano e 4 na infância
// ======================================================================
const tiaBochecha = G => {
  const s = inf(G);
  const t = G.npcs.find(p => p && p.alive && p.rel === 'tio' && p.g === 'f' && p.age >= 25);
  if (t) return quem(t);
  if (!s.tia) s.tia = br(G) ? B.pick(['Tia Nena', 'Tia Zuleica', 'Tia Dulce', 'Tia Lurdinha', 'Tia Filó']) : 'tia ' + nomeLocal(G, 'f');
  return `a ${s.tia}`;
};
const caraDe = G => {
  const c = cuid(G), maes = c.filter(p => p.rel === 'mae');
  if (maes.length >= 2) return '“Tá a cara da mãe!” As duas perguntaram ao mesmo tempo: “Qual?”';
  const p = one(c.filter(x => x.rel !== 'padrasto'));
  if (p) return `“Tá a cara ${gp(p, 'do pai', 'da mãe')}!”`;
  return '“Tá a cara do bisavô!” Ninguém nunca viu o bisavô.';
};
auto({ id: 'if_festa', min: 1, max: 6, once: false, icon: '🎂',
  p: G => (idade(G) === 1 ? 0.4 : 0.32),
  cond: G => {
    const s = inf(G);
    if (s.fy === G.year || (s.nf || 0) >= 4 || s.old) return false;
    if (idade(G) === 1 && G.evDone.k_festa_1ano != null) return false;
    return G.evDone.k_aniversario !== idade(G) && G.evDone.hol_niver_parabens !== idade(G);
  },
  setup: G => ({ r: umResp(G), v: one(avos(G)) }),
  fx: (G, c) => {
    const s = inf(G), a = idade(G); s.fy = G.year; s.nf = (s.nf || 0) + 1;
    const anos = anosTxt(a), r = c.r, BRs = br(G), pd = B.sys.home && B.sys.home.paisPredio ? B.sys.home.paisPredio(G) : false;
    // tema: o desenho favorito, quando já existe, ganha a primeira chance
    let tema;
    if (s.des && (!s.fd || B.chance(0.35))) { tema = `“${s.des}”`; s.fd = 1; } else tema = fresh('tema', TEMAS);
    // lugar e jeito da festa
    let ab;
    if (ry(G)) ab = fresh('f_ry', [
      `Sua festa de ${anos} foi no salão de baile do palácio, com a banda da Guarda Real tocando o parabéns e um bolo de cinco andares com o brasão da família.`,
      `Festa de ${anos} no jardim do palácio: duzentos convidados, sessenta deles com título de nobreza, e você só queria brincar com a caixa do presente do embaixador.`,
      `Sua festa de ${anos} teve teatro de fantoches no salão dos espelhos. O fantoche do rei era a cara do seu avô, e ninguém teve coragem de comentar.`,
      `Festa de ${anos} no palácio, com pônei de verdade no jardim e lembrancinha com o brasão da família. O pônei comeu metade da decoração.`
    ]);
    else if (abrigo(G)) ab = fresh('f_abrigo', [
      `Sua festa de ${anos} foi a festa coletiva dos aniversariantes do mês, no abrigo: bolo de chocolate, um voluntário fantasiado de palhaço e vinte crianças cantando o parabéns ao mesmo tempo, cada uma num tom.`,
      `No abrigo, a festa de ${anos} foi dividida com mais três aniversariantes do mês. Teve bolo, bexiga e uma cuidadora que guardou o primeiro pedaço pra você, escondido.`,
      `Festa de ${anos} no refeitório do abrigo: as cuidadoras penduraram bandeirinhas de papel e cada criança fez um desenho de presente pra você.`,
      `No abrigo, um grupo de voluntários trouxe bolo de cenoura com cobertura e um mágico que errava todos os truques. Sua festa de ${anos} foi a mais animada do mês.`
    ]);
    else if (!BRs) ab = fresh('f_fora', [
      `Sua festa de ${anos} foi ${moda(G)}: ${parabens(G)}, docinhos da confeitaria da esquina e meia dúzia de crianças falando ao mesmo tempo.`,
      `Festa de ${anos} na sala de casa, com balões, chapéu de cone e ${lang(G) === 'pt' ? 'o parabéns cantado' : parabens(G).replace('o parabéns', 'o parabéns cantado')} por uma família que desafina em qualquer língua.`,
      `Sua festa de ${anos} foi num parquinho da cidade, com piquenique na grama, bolo de padaria e os vizinhos ${pd ? 'de prédio' : 'de rua'} como convidados.`,
      `Festa de ${anos} ${moda(G)}, no quintal de um vizinho: bexigas, suco de caixinha e crianças que você só conhecia de vista e que viraram amigas na mesma tarde.`
    ]);
    else if (pobre(G)) ab = fresh('f_pobre', [
      `Sua festa de ${anos} foi ${pd ? 'no corredor do andar' : 'no quintal'}, com mesa de plástico emprestada do bar da esquina e bexiga soprada até alguém ficar tonto.`,
      `Festa de ${anos} ${pd ? 'na sala' : 'no quintal'}: ${quemOu(G, r)} fez o bolo de madrugada, a vizinha emprestou as cadeiras e o varal virou decoração com bandeirinha.`,
      `Sua festa de ${anos} teve cachorro-quente, refrigerante de dois litros e um bolo que ${quemOu(G, r)} decorou com confeito colorido. O pacote acabou na metade, e a metade sem confeito ficou virada para a parede.`,
      `Festa de ${anos} ${pd ? 'na garagem do prédio' : 'na laje'}, com caixa de som emprestada, pipoca no saco de papel e a criançada da rua inteira, convidada ou não.`
    ]);
    else if (rico(G)) ab = fresh('f_rico', [
      `Sua festa de ${anos} foi num buffet infantil com cama elástica, piscina de bolinhas e monitores que sabiam o nome de todas as crianças.`,
      `Festa de ${anos} em buffet: mágico, pula-pula, lembrancinha personalizada com a sua cara e um bolo cenográfico que ninguém podia comer.`,
      `Sua festa de ${anos} foi num espaço de festas com tobogã inflável e uma tia da recreação que tinha mais energia que as quarenta crianças juntas.`,
      `Festa de ${anos} com decoradora, painel de balões e um personagem fantasiado que derreteu de calor na hora do parabéns. As fotos ficaram lindas; o personagem, nem tanto.`,
      `Sua festa de ${anos} foi num salão com oficina de cupcake: cada criança decorou o seu, e o seu ficou parecendo um vulcão de granulado.`
    ]);
    else ab = fresh('f_media', [
      `Sua festa de ${anos} foi no salão de festas alugado do bairro, com brigadeiro enrolado na véspera pela família inteira.`,
      c.v ? `Sua festa de ${anos} foi no quintal ${gp(c.v, 'do seu avô', 'da sua avó')} ${F(c.v)}, com bolo de brigadeiro, cachorro-quente e a vizinhança inteira pulando o muro.` : null,
      `Festa de ${anos} na sala de casa, com os móveis encostados na parede, docinhos em forminha e trinta pessoas onde cabem doze.`,
      `Sua festa de ${anos} foi ${pd ? 'no salão do prédio' : 'na garagem de casa, sem o carro'}, com bolo de padaria, refrigerante quente e uma piñata que resistiu a quinze crianças e um adulto.`
    ]);
    const tm = tema.startsWith('“') ? ` Tema: ${tema}, o seu desenho favorito, claro.` : ` O tema foi ${tema}.`;
    // o momento da festa, pela idade
    let mo;
    if (a === 1) mo = fresh('f_1', [
      BRs ? 'No “É pique, é pique”, você chorou com a barulheira e só parou quando ganhou a vela pra segurar.' : 'Na hora do parabéns, você chorou com a cantoria e só parou quando ganhou a vela pra segurar.',
      `Você enfiou as duas mãos no bolo antes do parabéns e virou a estrela das fotos, ${B.g('coberto', 'coberta')} de chantili.`,
      'Você passou a festa no colo de vinte pessoas diferentes e dormiu antes dos docinhos.',
      'Alguém assoprou a vela por você. Você olhou com uma indignação que a família lembra até hoje.'
    ]);
    else if (a <= 3) mo = fresh('f_23', [
      BRs ? 'No “É pique, é pique”, você assoprou com tanta vontade que cuspiu no bolo. Ninguém comentou; todo mundo comeu.' : 'Na hora de assoprar a vela, você assoprou com tanta vontade que cuspiu no bolo. Ninguém comentou; todo mundo comeu.',
      'Você abriu os presentes e brincou a tarde inteira com o papel de embrulho.',
      'Você se escondeu embaixo da mesa do bolo e só saiu de lá pra pegar docinho.',
      s.pel ? `${PelN(s.pel)} ganhou chapéu de festa e lugar na mesa do bolo, ao seu lado, como convidad${pelO(s.pel)} de honra.` : null
    ]);
    else mo = fresh('f_46', [
      'Você fez um pedido de olhos fechados e não contou pra ninguém, por mais que perguntassem. Era um dinossauro de verdade.',
      'Você contou os convidados nos dedos e reclamou que faltava gente.',
      s.amg && !s.amgF ? `${s.amg.g === 'f' ? 'A' : 'O'} ${s.amg.n}, da creche, chegou com o presente embrulhado em jornal e virou a alegria da festa.` : null,
      s.ami && !s.ami.x ? `${s.ami.n}, ${amiTxt(s.ami)}, ganhou cadeira e pratinho de docinhos, que você comeu, por educação.` : null,
      BRs ? 'No “É pique, é pique”, você puxou o “rá-tim-bum” antes da hora e todo mundo foi atrás.' : 'Você cantou o próprio parabéns mais alto que os convidados.'
    ]);
    if (s.amg && /da creche, chegou/.test(mo)) s.amgF = 1;
    // a tia da bochecha (às vezes)
    let ti = '';
    if (!ry(G) && !abrigo(G) && (s.tiaN || 0) < 2 && B.chance(0.45)) { // a mesma volta da tia, uma vez por vida
      const t = tiaBochecha(G);
      const real = /^sua tia/.test(t);
      ti = (s.tiaN || 0) >= 1
        ? ` ${cap(t)} ${real ? 'apareceu de novo' : 'voltou'}, apertou as mesmas bochechas e garantiu que no ano passado você era “deste tamanhinho”.`
        : real ? ` ${cap(t)} apertou suas bochechas e decretou: ${caraDe(G)}` : fresh('tiab', [
          ` ${cap(t)}, que ninguém sabe direito de que lado da família é, apertou suas bochechas e decretou: ${caraDe(G)}`,
          ` ${cap(t)}, prima de alguém da família (ninguém lembra de quem), chegou com um beijo de batom e decretou: ${caraDe(G)}`,
          ` ${cap(t)} apareceu sem ser convidada, levou dois pratinhos de salgado pra casa e, na saída, apertou suas bochechas: ${caraDe(G)}`,
          ` ${cap(t)} passou a festa inteira dizendo que te pegou no colo quando você era "deste tamanhinho". Antes de ir, decretou: ${caraDe(G)}`
        ]);
      s.tiaN = (s.tiaN || 0) + 1;
    }
    if (a === 1) B.memory(`Festa de 1 ano: tema ${tema.replace(/[“”]/g, '')}`, '🎂');
    rec(G, '🎂', `Festa de ${anos}`, `Tema: ${tema.replace(/[“”]/g, '')}`);
    S('hap', 4);
    for (const p of cuid(G)) B.bond(p, 1);
    return { t: `${ab}${ti && a > 1 ? '' : tm} ${mo}${ti}`, c: 'good' };
  }
});

// ======================================================================
// 5. POPUPS (escolha de criança): 2–3, 4–5 e 6–7
// ======================================================================

// ---------- dar o brinquedo ou esconder (2–3) ----------
popup({ id: 'if_dividir', min: 2, max: 3, p: 0.3, icon: '🧸', dx: '“É meu!”', title: 'É meu!',
  setup: G => {
    const s = inf(G);
    const k = one(G.npcs.filter(p => p.alive && p.rel === 'irmao' && p.age <= 1)) || one(G.npcs.filter(p => p.alive && p.rel === 'irmao' && p.age >= 3 && p.age <= 9)) || one(G.npcs.filter(p => p.alive && p.rel === 'primo' && p.age >= 2 && p.age <= 9));
    const obj = s.pel ? pelNome(s.pel) : B.pick(['o seu caminhão de bombeiro', 'o seu xilofone', 'o seu patinho de apito', 'o seu telefone de brinquedo']);
    return { k, obj, pel: !!s.pel, r: umResp(G) };
  },
  text: (G, c) => {
    const k = c.k;
    if (k && k.rel === 'irmao' && k.age <= 1) return `${gp(k, 'Seu irmãozinho', 'Sua irmãzinha')} ${F(k)}, que ainda nem anda, esticou os bracinhos na direção ${c.obj.startsWith('a ') ? 'da' : 'do'} ${c.obj.replace(/^(o|a) /, '')} e começou a resmungar. Todo mundo está olhando pra você.`;
    const quemK = k ? `${gp(k, k.rel === 'primo' ? 'Seu primo' : 'Seu irmão', k.rel === 'primo' ? 'Sua prima' : 'Sua irmã')} ${F(k)}` : ry(G) ? 'O filho de um duque, de visita ao palácio,' : 'O filho da vizinha, que veio de visita,';
    return `${quemK} quer brincar com ${c.obj}. Estendeu a mão e ficou esperando, com cara de quem não vai desistir.`;
  },
  choices: [
    { t: 'Dar o brinquedo', fx: (G, c) => { S('karma', 3); S('hap', 1); if (c.k) B.bond(c.k, 4); return ok(`Você deu. ${c.k ? F(c.k) : 'O menino'} brincou dois minutos e devolveu ${c.k && c.k.age <= 1 ? 'babado' : 'sem nem agradecer'}. Mesmo assim, ${quemOu(G, c.r)} contou para a família inteira, e a cada telefonema o brinquedo ficava mais caro.`); } },
    { t: 'Esconder atrás das costas', fx: (G, c) => { S('hap', 1); S('karma', -1); return c.pel ? `Você escondeu ${c.obj} atrás das costas e fez a cara mais inocente do mundo. Só esqueceu que a pontinha ficou aparecendo.` : `Você escondeu ${c.obj} atrás das costas e fez a cara mais inocente do mundo. O brinquedo fez barulho e te entregou.`; } },
    { t: 'Chorar até alguém resolver', fx: (G, c) => { S('hap', -1); return 'Você chorou tão alto que dois adultos vieram correndo. A negociação terminou com cada um ganhando um biscoito e ninguém com o brinquedo.'; } },
    { t: 'Oferecer outro brinquedo no lugar', cond: (G, c) => !!c.pel, fx: (G, c) => { S('karma', 1); S('int', 1); return ok(`Você ofereceu um pato de borracha no lugar. O pato foi aceito e não voltou. ${cap(c.obj)} continua intocável.`); } }
  ]
});

// ---------- dia de vacina (4–5) ----------
popup({ id: 'if_vacina', min: 4, max: 5, p: 0.28, icon: '💉', title: 'Dia de vacina',
  setup: G => ({ r: one(cuid(G)) || umResp(G) }),
  text: G => {
    const dq = idade(G) === 4 ? ' dos quatro anos' : ', que tinha ficado para depois do aniversário';
    if (ry(G)) return `O médico real veio ao palácio com a maleta e o reforço das vacinas${dq}. Até a babá real ficou nervosa.`;
    if (!br(G)) return 'Dia do reforço das vacinas no pediatra. Da sala de espera dá pra ouvir o choro de outra criança, e o seu coração dispara.';
    if (rico(G)) return `Dia do reforço das vacinas${dq}, na clínica. A sala tem aquário e parede colorida, mas você sabe muito bem o que te espera.`;
    return `Dia do reforço das vacinas${dq}, no posto de saúde. Da fila, dá pra ouvir o choro das crianças que entraram antes.`;
  },
  choices: [
    { t: () => `Ser ${g('corajoso', 'corajosa')} pelo adesivo`, fx: G => { S('hea', 2);
      if (B.chance(0.45 + (tr(G, 'atleta') || tr(G, 'aventureiro') ? 0.2 : 0) - (tr(G, 'ansioso') ? 0.15 : 0))) { S('hap', 3); return ok(`Você nem piscou. Saiu com o adesivo de “super ${g('corajoso', 'corajosa')}”, que ficou na camiseta até virar parte do tecido.`); }
      return `Você foi ${g('corajoso', 'corajosa')} até ver a agulha. Depois, nem tanto. Mas ganhou o adesivo mesmo assim.`; } },
    { t: 'Se esconder embaixo da maca', fx: () => { S('hea', 2); return 'A enfermeira já conhecia esse truque: sentou no chão, do lado da maca, e puxou conversa. Quando você viu, já tinha tomado a vacina e estava contando do seu primo.'; } },
    { t: (G, c) => `Segurar a mão ${c.r ? deOu(G, c.r) : 'de alguém'}`, cond: (G, c) => !!c.r, fx: (G, c) => { S('hea', 2); B.bond(c.r, 4); return ok(`Você apertou a mão ${deOu(G, c.r)} com tanta força que quem precisou de adesivo foi ${ele(c.r)}.`); } }
  ]
});

// ---------- o primeiro dente de leite (6–7, popup) e a versão automática (7–8) ----------
const ONDE = G => B.pick(['mordendo uma maçã', 'numa espiga de milho', 'no meio do almoço de domingo', 'escovando os dentes'].concat(G.edu && G.edu.stage === 'fund' && !ry(G) ? ['no meio do recreio', 'no meio do recreio'] : []));
const valorFada = G => P(G.cls === 'milionaria' ? 100 : G.cls === 'rica' ? 50 : G.cls === 'pobre' ? 2 : 10);
const fadaNome = G => { const l = lang(G); if (l === 'es') return 'o Ratoncito Pérez'; if (l === 'fr') return 'a petite souris'; return 'a fada do dente'; };
// sem artigo ("o papel de fada do dente") e com a preposição certa ("pro Ratoncito", "pra fada")
const fadaSem = G => fadaNome(G).replace(/^(o|a) /, '');
const fadaPra = G => (fadaNome(G).startsWith('o ') ? 'pro ' : 'pra ') + fadaSem(G);
const telhado = G => br(G) || ['ja', 'ko'].includes(lang(G));
popup({ id: 'if_dente_leite', min: 6, max: 7, icon: '🦷', title: 'Dente de leite',
  p: G => (idade(G) === 6 ? 0.25 : 0.45),
  cond: G => !inf(G).m.dl && G.evDone.k_dente_mole == null,
  setup: G => ({ onde: ONDE(G), r: one(cuid(G)) || umResp(G) }),
  text: (G, c) => `Seu primeiro dente de leite caiu ${c.onde}. Você passou meia hora olhando o buraquinho no espelho e testando como fica o seu sorriso agora.`,
  choices: [
    { t: G => `Deixar debaixo do travesseiro, ${fadaPra(G)}`, cond: G => !['ja', 'ko'].includes(lang(G)), fx: (G, c) => {
      inf(G).m.dl = idade(G); const v = valorFada(G); B.money(v); S('hap', 4);
      rec(G, '🦷', 'Primeiro dente de leite', `${cap(fadaNome(G))} deixou ${R$(v)}`);
      const f = fadaNome(G);
      if (c.r && B.chance(0.4)) return ok(`De madrugada, você acordou e pegou ${quem(c.r)} de pijama saindo do quarto com ${R$(v)} na mão. ${Ele(c.r)} explicou que ${f} pediu ajuda com as entregas. Você quis saber quanto pagavam por noite.`);
      if (ry(G)) return ok(`${cap(f)} real deixou ${R$(v)} e um bilhete com o selo do palácio. O dente foi para o museu da família.`);
      return ok(`${cap(f)} deixou ${R$(v)} debaixo do seu travesseiro${G.cls === 'pobre' ? ', em moedinhas' : ''}. Você contou os dentes que faltavam cair e fez um orçamento.`); } },
    { t: G => (br(G) ? 'Jogar no telhado (“Mourão, mourão!”)' : 'Jogar no telhado, como manda a tradição daqui'), cond: G => telhado(G), fx: G => {
      inf(G).m.dl = idade(G); S('hap', 3);
      rec(G, '🦷', 'Primeiro dente de leite', 'Jogado no telhado');
      if (br(G)) return ok('Você jogou o dente no telhado gritando “Mourão, mourão, toma teu dente podre e me dá um são!”. O dente novo veio meio torto, mas veio.');
      return ok('Você jogou o dente no telhado, como fazem as crianças daqui, pra que o novo nasça forte e reto. Os vizinhos aplaudiram da janela.'); } },
    { t: 'Guardar numa caixinha de tesouros', fx: G => {
      const s = inf(G); s.m.dl = idade(G); s.cx = 1; G.flags.if_cx = 1; S('hap', 2);
      rec(G, '🦷', 'Primeiro dente de leite', 'Guardado na caixinha de tesouros');
      return 'Você guardou o dente numa caixinha de fósforo, junto com uma pedra bonita, uma tampinha e uma bolinha de gude. É o seu cofre de tesouros.'; } }
  ]
});
auto({ id: 'if_dente_leite_b', min: 7, max: 8, icon: '🦷',
  p: G => (idade(G) === 7 ? 0.35 : 0.8),
  cond: G => !inf(G).m.dl && G.evDone.k_dente_mole == null && G.evDone.if_dente_leite == null,
  setup: G => ({ onde: ONDE(G), r: one(cuid(G)) || umResp(G) }),
  fx: (G, c) => {
    const s = inf(G); s.m.dl = idade(G);
    const v = valorFada(G); B.money(v); S('hap', 3);
    rec(G, '🦷', 'Primeiro dente de leite', `${cap(fadaNome(G))} deixou ${R$(v)}`);
    const f = fadaNome(G);
    return fresh('dlb', [
      `Seu primeiro dente de leite caiu ${c.onde}. ${QuemOu(G, c.r)} fez o papel de ${fadaSem(G)}: ${R$(v)} debaixo do travesseiro e um bilhetinho com a letra disfarçada.`,
      `Caiu o primeiro dente de leite, ${c.onde}. ${cap(f)} deixou ${R$(v)}, mas esqueceu de levar o dente. Você achou estranho e preferiu não perguntar.`,
      `Seu primeiro dente de leite caiu ${c.onde}. Você deixou debaixo do travesseiro e acordou com ${R$(v)} e o dente ainda lá, embrulhado num guardanapo. Pelo visto, ${f} anda muito ocupad${fadaNome(G).startsWith('o ') ? 'o' : 'a'}.`,
      `O primeiro dente de leite caiu ${c.onde}, e você passou o dia mostrando a janelinha pra todo mundo. À noite, ${f} deixou ${R$(v)} e um bilhete com a letra igualzinha à de casa.`,
      `O primeiro dente de leite caiu ${c.onde} e rolou para longe. Você organizou uma busca com lanterna, achou, e ${f} pagou ${R$(v)}.`,
      `Primeiro dente de leite, caído ${c.onde}! Você deixou um bilhete com o preço embaixo do travesseiro. ${cap(f)} deixou ${R$(v)} e uma contraproposta.`,
      `Seu primeiro dente de leite caiu ${c.onde}. Você já balançava aquele dente havia três semanas, em público. ${cap(f)} deixou ${R$(v)}, e a família, um suspiro.`
    ]);
  }
});

// ======================================================================
// 6. OS MESMOS MARCOS NOS FILHOS DO JOGADOR (1 linha por ano no máximo)
// ======================================================================
const kidPend = (G, k) => {
  const d = k.ifk || (k.ifk = { s: k.age });
  if (k.royal && ry(G)) return null;
  const pal = k.age >= 1 && k.age <= 2 && d.s <= 1 && !d.pal, pas = k.age >= 1 && k.age <= 2 && d.s <= 1 && !d.pas;
  if (pal && pas) return d.nx || (d.nx = B.pick(['pal', 'pas']));
  if (pal) return 'pal';
  if (pas) return 'pas';
  if (k.age >= 6 && k.age <= 7 && d.s <= 5 && !d.dl && vivo(G)) return 'dl';
  return null;
};
auto({ id: 'if_filho_marco', min: 14, max: 99, once: false, free: true, any: true, icon: '👶',
  p: G => (B.kids().some(k => k.age <= 7) ? 0.55 : 0),
  cond: G => inf(G).kfy !== G.year && B.kids().some(k => kidPend(G, k)),
  setup: G => { const L = B.kids().filter(k => kidPend(G, k)); const k = one(L); return k ? { k, m: kidPend(G, k) } : null; },
  fx: (G, c) => {
    const s = inf(G), k = c.k, d = k.ifk; s.kfy = G.year;
    const preso = !!G.prison || B.away();
    const via = G.prison ? 'Chegou uma carta: ' : B.away() ? 'Notícia da Terra: ' : '';
    const fil = gp(k, 'seu filho', 'sua filha'), Fil = cap(fil);
    const op = k.otherParent ? B.npc(k.otherParent) : null, opV = op && op.alive && !op.away ? op : null;
    if (c.m === 'pal') {
      const loc = PAL[lang(G)], wP = loc ? loc.pai : 'papá', wM = loc ? loc.mae : 'mamã';
      const meW = B.g(wP, wM), opW = opV ? gp(opV, wP, wM) : null;
      const sib = one(B.kids().filter(x => x !== k && x.age >= 3 && x.age <= 15 && apelido(x.first)));
      const dog = pet(G, 'Cachorro');
      const L = [{ w: meW, k: 'eu', w8: preso ? 0.3 : 3 }];
      if (opW && opW !== meW) L.push({ w: opW, k: 'op', w8: 3 });
      if (opW && opW === meW) L.push({ w: meW, k: 'ambos', w8: 3 });
      if (sib) L.push({ w: apelido(sib.first), k: 'sib', w8: 1 });
      if (dog) L.push({ w: lang(G) === 'ja' ? 'wanwan' : lang(G) === 'ko' ? 'meongmeong' : 'au-au', k: 'dog', w8: 1 });
      L.push({ w: loc ? loc.nao : 'não', k: 'nao', w8: 1 });
      if (!loc) L.push({ w: 'aga', k: 'agua', w8: 0.7 });
      const x = B.pickW(L, z => z.w8); d.pal = x.w;
      let t;
      if (x.k === 'eu') t = `${via}${Fil} ${k.first} disse a primeira palavra: “${x.w}”, olhando pra você. ${preso ? 'Você leu a carta umas vinte vezes.' : fresh('kpalE', [`Você chorou, gravou e mostrou pra todo mundo que cruzou seu caminho${opV ? `. ${F(opV)} pediu recontagem` : ''}.`, 'Você perguntou “o quê?”, de susto, e perdeu o bis.', `Você pediu para repetir, e ${k.first} repetiu para o abajur.`, 'Você respondeu “presente”.'])}`;
      else if (x.k === 'op') t = `${via}${Fil} ${k.first} disse a primeira palavra: “${x.w}”, pra ${F(opV)}. Você perdeu a aposta e está pagando em fraldas trocadas.`;
      else if (x.k === 'ambos') t = `${via}${Fil} ${k.first} disse a primeira palavra: “${x.w}”, e serviu pra vocês ${B.gpar(opV, 'dois', 'duas')}. Gravaram de novo para a câmera, e aí saiu “água”.`;
      else if (x.k === 'sib') t = `${via}${Fil} ${k.first} disse a primeira palavra: “${x.w}”, chamando ${gp(sib, 'o irmão', 'a irmã')} ${sib.first}. ${sib.first} ficou se achando por uma semana.`;
      else if (x.k === 'dog') t = `${via}${Fil} ${k.first} disse a primeira palavra: “${x.w}”, pra ${F(dog)}. Você e o resto da casa ficaram em segundo lugar.`;
      else if (x.k === 'nao') t = `${via}${Fil} ${k.first} disse a primeira palavra: “${x.w}”, recusando a papinha. Você reconheceu o tom: é o seu.`;
      else t = `${via}${Fil} ${k.first} disse a primeira palavra: “aga”, que significa água, suco, leite e, se insistir, refrigerante.`;
      if (s.w && !s.wcb) { s.wcb = 1; t += ` A sua, segundo a família, tinha sido “${s.w}”.`; }
      B.bond(k, 3);
      return { t, c: 'good' };
    }
    if (c.m === 'pas') {
      d.pas = 1; B.bond(k, 3);
      const dog = pet(G, ['Cachorro', 'Gato']);
      if (preso) return `${via}${k.first} já anda. Deu os primeiros passos ${opV ? 'segurando a mão de ' + F(opV) : 'na sala de casa'} e mandaram um desenho com dois pezinhos.`;
      return { t: fresh('kpas', [
        `${Fil} ${k.first} soltou a mão do sofá e deu os primeiros passos direto pros seus braços. Você quase deixou o celular cair tentando filmar.`,
        dog && `${Fil} ${k.first} deu os primeiros passos correndo atrás de ${F(dog)}. ${F(dog)} não sabia se fugia ou se comemorava.`,
        `${Fil} ${k.first} deu os primeiros passos bem na hora em que você foi buscar o celular. Repetiu no dia seguinte, pra câmera, com cara de profissional.`,
        opV && `${Fil} ${k.first} deu os primeiros passos no meio da sala, entre você e ${F(opV)}, e escolheu ir pr${gp(opV, 'o', 'a')} ${F(opV)}. Você está se recuperando.`,
        `${Fil} ${k.first} deu os primeiros passos até a lixeira da cozinha e jogou fora a sua chave. A festa durou até a hora de sair.`,
        `${Fil} ${k.first} andou pela primeira vez com um sapato seu em cada mão, para equilibrar.`
      ]), c: 'good' };
    }
    // dente de leite: você vira a fada do dente
    d.dl = 1;
    const v = valorFada(G);
    if (!B.pay(v)) return fresh('kdl0', [
      `${Fil} ${k.first} perdeu o primeiro dente de leite. A fada do dente, sem dinheiro, deixou um bilhete: “Volto semana que vem, com juros.” ${k.first} guardou o bilhete como prova.`,
      `${Fil} ${k.first} perdeu o primeiro dente de leite. Com o bolso vazio, a fada do dente deixou um desenho de uma moeda e um “vale um sorvete”. ${k.first} vai cobrar.`,
      `O primeiro dente de leite de ${k.first} caiu num mês apertado. A fada do dente deixou três balas e a explicação de que “a economia do mundo encantado também está difícil”.`
    ]);
    return { t: fresh('kdl', [
      `${Fil} ${k.first} perdeu o primeiro dente de leite e você virou fada do dente por uma noite: ${R$(v)} debaixo do travesseiro, troca silenciosa às duas da manhã.`,
      `Você esqueceu de ser a fada do dente de ${k.first}. Na manhã seguinte, inventou que a fada pegou engarrafamento e pagou dobrado na noite seguinte. Sem testemunhas.`,
      `${k.first} perdeu o primeiro dente e você foi ${g('pego', 'pega')} no flagra trocando o dente por ${R$(v)}. Disse que estava “ajudando a fada”. ${k.first} aceitou a explicação, desconfiad${gp(k, 'o', 'a')}.`,
      `${Fil} ${k.first} perdeu o primeiro dente de leite dentro de um pão. Vocês procuraram no miolo com lanterna, acharam, e a fada pagou ${R$(v)}, com farelo e tudo.`,
      `${k.first} pôs o primeiro dente de leite embaixo do travesseiro, com um bilhete pedindo recibo. Você, que é a fada, deixou ${R$(v)} e um recibo com a letra torta.`,
      `Primeiro dente de leite de ${k.first}: ${R$(v)} da fada. Você entrou no quarto no escuro, de meia, e achou todos os blocos de montar com o pé.`,
      `${k.first} engoliu o primeiro dente de leite no almoço. A fada aceitou um desenho do dente e pagou ${R$(v)} do mesmo jeito.`
    ]), c: 'good' };
  }
});

// ======================================================================
// 7. ECOS NA VIDA ADULTA: a pelúcia e o desenho voltam
// ======================================================================
auto({ id: 'if_pel_filho', min: 18, max: 55, p: 0.3, free: true, icon: '🧸',
  cond: G => { const s = inf(G); return !!s.pel && !s.pf && B.kids().some(k => k.age <= 1); },
  setup: G => { const k = one(B.kids().filter(x => x.age <= 1)); return k ? { k } : null; },
  fx: (G, c) => {
    const s = inf(G), p = s.pel, k = c.k; s.pf = G.year;
    k.ifPel = { t: p.t, a: p.a, n: p.n, e: p.e };
    B.bond(k, 3); S('hap', 4);
    B.memory(`${PelN(p)} passou para o berço de ${k.first}`, '🧸', k.id);
    return { t: fresh('pelfilho', [
      `Você tirou ${pelNome(p)} do fundo do armário (careca, desbotad${pelO(p)}, com um olho de botão) e colocou no berço de ${k.first}. ${k.first} babou ${pelDele(p) === 'dela' ? 'nela' : 'nele'} na mesma hora.`,
      `Você lavou ${pelNome(p)} duas vezes, costurou o olho e colocou no berço de ${k.first}. Na primeira noite, foi você que levantou para conferir se ${pelEle(p)} ainda estava lá.`,
      `Você pôs ${pelNome(p)}, da sua infância, ao lado de um boneco novo que canta em três línguas. ${k.first} empurrou o boneco.`
    ]), c: 'good' };
  }
});
auto({ id: 'if_pel_velho', min: 62, max: 99, p: 0.05, free: true, icon: '🧸',
  cond: G => { const s = inf(G); return !!s.pel && !s.pv; },
  setup: G => { const s = inf(G); const k = s.pf ? B.kids().find(x => x.ifPel && x.ifPel.n === s.pel.n) : null; const n = one(B.npcs('neto').filter(x => x.age >= 2 && x.age <= 8)); return { k, n }; },
  fx: (G, c) => {
    const s = inf(G), p = s.pel; s.pv = G.year;
    S('hap', 5);
    B.memory(`Reencontrou ${pelNome(p)}, da infância`, '🧸');
    if (c.k && c.k.alive) return { t: `${c.k.first} mandou uma foto: ${pelNome(p)}, que já foi seu, continua na estante ${gp(c.k, 'dele', 'dela')}, mais careca do que nunca. Você ficou olhando a foto um tempão.`, c: 'good' };
    if (c.n) { B.bond(c.n, 4); return { t: `${gp(c.n, 'Seu neto', 'Sua neta')} ${c.n.first} achou ${pelNome(p)} numa caixa do maleiro e perguntou quem era. Você contou a história inteira. ${c.n.first} levou ${pelEle(p)} pra casa “pra cuidar direitinho”.`, c: 'good' }; }
    return { t: fresh('pelvelho', [`Arrumando o maleiro, você achou ${pelNome(p)}, seu bichinho de infância: desbotad${pelO(p)}, com cheiro de casa antiga. Você ficou meia hora sentad${o()} no chão, abraçad${o()} com ${pelEle(p)}.`, `Caiu uma sacola do maleiro, e de dentro saiu ${pelNome(p)}, da sua infância, com um remendo na barriga. A linha do remendo não é da cor do pano. Você lembrou de quem costurou.`]), c: 'good' };
  }
});
auto({ id: 'if_des_volta', min: 22, max: 45, p: 0.03, free: true, icon: '🎬',
  cond: G => { const s = inf(G); return !!s.des && !s.dv; },
  setup: G => ({ k: one(B.kids().filter(x => x.age >= 3 && x.age <= 10)) }),
  fx: (G, c) => {
    const s = inf(G); s.dv = G.year; S('hap', 3);
    if (c.k) return fresh('desvoltak', [`Lançaram um filme de “${s.des}”, o desenho favorito da sua infância. Você levou ${c.k.first} ao cinema e chorou na música de abertura. ${c.k.first} pediu para trocar de poltrona.`, `Refizeram “${s.des}”, o desenho favorito da sua infância, com outras vozes. Você assistiu com ${c.k.first} e corrigiu as falas em voz alta. ${c.k.first} perguntou se dava para baixar só o seu som.`]);
    return fresh('desvolta', [`Lançaram um filme de “${s.des}”, o desenho favorito da sua infância. Você foi ao cinema numa sessão de domingo, ${g('o único adulto', 'a única adulta')} sem criança, e cantou a abertura inteira.`, `“${s.des}”, o desenho da sua infância, voltou a passar de madrugada. Você reviu tudo e concluiu que o vilão tinha razão em quase todos os episódios.`]);
  }
});

// ======================================================================
// 8. LIVRO DO BEBÊ (Ficha)
// ======================================================================
IF.view = () => {
  const G = B.G; if (!G || !G.me) return null;
  const s = inf(G), items = [];
  items.push({ note: B.esc(`Preenchido por ${s.esc || 'alguém da família'}, com letra caprichada até a página três.`) });
  if (s.L.length) {
    items.push({ h: 'Marcos' });
    for (const r of s.L) items.push({ icon: r[0], t: r[1], s: r[3], r: r[2] === 0 ? 'ao nascer' : anosTxt(r[2]) });
  }
  const x = [];
  if (s.pel && s.q.pel != null) x.push({ icon: s.pel.e || '🧸', t: PelN(s.pel), s: 'O bichinho de pelúcia' + (s.pel.de ? ` que era ${s.pel.de}` : '') + (s.pf ? ' (hoje mora no berço de um filho)' : ''), r: anosTxt(s.q.pel) });
  if (s.des) x.push({ icon: '📺', t: `“${s.des}”`, s: 'O desenho favorito' + (s.dd ? `: ${s.dd}` : ''), r: s.q.des != null ? anosTxt(s.q.des) : '' });
  if (s.ami) x.push({ icon: '🎩', t: s.ami.n, s: (s.ami.g === 'f' ? 'A amiga imaginária' : 'O amigo imaginário') + (s.ami.d ? `, que ${s.ami.d}` : '') + (s.ami.x ? ` (se mudou aos ${s.ami.x})` : '') });
  if (s.amg) x.push({ icon: '🤝', t: s.amg.n, s: s.amg.g === 'f' ? 'A primeira amiguinha da creche' : 'O primeiro amiguinho da creche' });
  if (x.length) items.push({ h: 'Xodós da infância' }, ...x);
  if (!s.L.length && !x.length) items.push({ empty: 'Nenhuma página preenchida ainda.' });
  return { title: 'Livro do bebê', items };
};
B.addMenu('me', {
  id: 'if_livro', order: 53, prison: true, space: true,
  cond: G => !!(G.inf && Array.isArray(G.inf.L) && (G.inf.L.length >= 2 || G.inf.pel || G.inf.w)),
  item: G => { const s = G.inf, n = s.L.length; return { icon: '📒', t: 'Livro do bebê', s: s.w ? `Primeira palavra: “${s.w}”` : `${n} ${n === 1 ? 'página' : 'páginas'} preenchidas`, go: true, fn: () => B.ui.push(IF.view) }; }
});

// ======================================================================
// VETOS: eventos antigos que este pacote substitui (sem repetir marco nem festa)
// veto(id, f): f(G, c) devolve true para impedir; c é o contexto do setup original (null na checagem prévia)
// ======================================================================
const veto = (id, f) => {
  const e = B.EVENTS.find(x => x.id === id); if (!e || e._ifVeto) return;
  const c0 = e.cond, s0 = e.setup;
  e._ifVeto = true;
  e.cond = G => { let no = false; try { no = !!f(G, null); } catch (er) { no = false; } return !no && (!c0 || c0(G)); };
  e.setup = G => {
    let no = false; try { no = !!f(G, null); } catch (er) { no = false; } if (no) return null;
    const c = s0 ? s0(G) : {};
    if (c) { let no2 = false; try { no2 = !!f(G, c); } catch (er) { no2 = false; } if (no2) return null; }
    return c;
  };
};
const on = G => !!(G && G.inf && !G.inf.old);
const VETOS = {
  k_primeira_palavra: G => on(G),
  k_primeiro_passo: G => on(G),
  k_penico: G => on(G),
  k_primeiro_corte: G => on(G),
  k_festa_1ano: G => on(G),
  k_dente_mole: G => on(G),
  ph_b_niver: G => on(G),
  ph_b_desenho_tv: G => on(G),
  hol_niver_parabens: G => on(G) && G.me.age <= 6,
  k_aniversario: G => on(G) && G.inf.fy === G.year,
  k_monstro_cama: G => on(G) && !!G.inf.q.medo,
  k_amigo_imaginario: G => on(G) && !!G.inf.ami,
  ph_fb17: G => on(G) && !!G.inf.ami,
  k_creche: G => on(G) && G.inf.m.cre != null,
  ph_b_escolinha: (G, c) => on(G) && !!c && !!G.inf.amg && /primeir[ao] melhor amig/.test(c.txt || '')
};
for (const id in VETOS) veto(id, VETOS[id]);
// o amigo imaginário que volta na vida adulta (stories2) é o mesmo da infância
(B.tarde || (f => f()))(() => {
  const e = B.EVENTS.find(x => x.id === 's2_imaginario_1');
  if (e && e.setup && !e._ifAmi) {
    const s0 = e.setup; e._ifAmi = true;
    e.setup = G => { const c = s0(G); const a = G && G.inf && G.inf.ami; if (c && a && a.n !== 'Glu-Glu') { c.n = a.n; c.g = a.g; } return c; };
  }
});
// frases soltas do flavor que este pacote já conta com detalhe (primeiro dente, "por quê?", primeira palavra dos filhos)
{
  const FL = B.sys.flavor && B.sys.flavor._groups;
  const DUP = [/^Seu primeiro dente nasceu/, /perguntou "por quê\?" umas/, /aprendeu a falar "boleto" antes de/];
  if (Array.isArray(FL)) for (const d of FL) {
    if (!d || !Array.isArray(d.lines) || !['bebe', 'crianca', 'filhos'].includes(d.id) || d._ifDup) continue;
    d._ifDup = true;
    d.lines = d.lines.map(f => (typeof f === 'function' ? c => { const t = f(c); return (t && typeof t === 'string' && on(B.G) && DUP.some(r => r.test(t))) ? null : t; } : f));
  }
}
IF.ids = IDS;

// ======================================================================
// HERANÇA DE PARENTE PARA MENOR DE IDADE (wrapper de B.onNpcDeath, de world.js e home.js)
// A conta é a mesma do world.js, mas o dinheiro vai inteiro para a poupança da infância (G.kidSave, entregue aos 18)
// e o diário não diz "Você herdou" para um bebê como se ele mexesse no dinheiro.
// ======================================================================
{
  const d0 = B.onNpcDeath;
  const HER = ['mae', 'pai', 'avo', 'conjuge', 'tio'];
  const guarda = (G, morto) => {
    const ps = G.npcs.filter(p => p && p.alive && p !== morto && !p.away && (p.rel === 'mae' || p.rel === 'pai'));
    if (ry(G)) return 'com a tesouraria do palácio';
    if (ps.length >= 2) return ps.every(p => p.rel === 'mae') ? 'com suas mães' : 'com seus pais';
    if (ps.length === 1) return ps[0].rel === 'mae' ? 'com sua mãe' : 'com seu pai';
    const av = G.npcs.filter(p => p && p.alive && p !== morto && p.rel === 'avo');
    if (av.length) return av.length > 1 ? (av.every(p => p.g === 'f') ? 'com suas avós' : 'com seus avós') : (av[0].g === 'f' ? 'com sua avó' : 'com seu avô');
    return 'com um tutor nomeado pelo juiz';
  };
  if (d0 && !d0._ifHer) {
    const w = function (p, cause) {
      const G = B.G;
      if (!G || !G.me || G.me.age >= 18 || !p || !HER.includes(p.rel) || !((p.money || 0) > 0)) return d0.apply(this, arguments);
      let share = p.rel === 'conjuge' ? 1 : p.rel === 'avo' ? 0.15 : p.rel === 'tio' ? (B.chance(0.2) ? 0.3 : 0) : 1 / Math.max(1, B.npcs('irmao').length + 1 + (p.rel === 'pai' || p.rel === 'mae' ? (B.parents().length ? 1 : 0) : 0));
      if (p.bond < 20 && p.rel !== 'conjuge') share *= 0.2;
      const v = Math.round(p.money * share * 0.92 * Math.max(1, (G.cpi || 1) / (p.cpiAt || 1)));
      // o resto do que acontece na morte (casa da família, viuvez) segue igual, sem o dinheiro
      const m0 = p.money; p.money = 0;
      try { d0.apply(this, arguments); } finally { p.money = m0; }
      if (v <= 0) return;
      G.kidSave = (G.kidSave || 0) + v; if (G.flags.kidSaveHer !== true) G.flags.kidSaveHer = (G.flags.kidSaveHer || 0) + v / (G.cpi || 1);
      G.lifeEarned = (G.lifeEarned || 0) + v;
      const a = G.me.age, quemM = `${seuRel(p)} ${F(p)}`, com = guarda(G, p), x = R$(v);
      const fase = a < 4 ? 'você ainda é bebê' : a < 12 ? 'você ainda é criança' : `você ainda é menor de idade`;
      const t = B.freshPick('if_her', [
        `${cap(quemM)} deixou ${x} de herança em seu nome. Como ${fase}, o dinheiro fica guardado ${com} até os seus 18 anos.`,
        `O inventário ${gp(p, 'do seu', 'da sua')} ${B.relName(p).toLowerCase()} ${F(p)} separou ${x} para você. ${a < 12 ? 'Você não entendeu nada da conversa dos adultos' : 'Você só vai poder mexer nisso aos 18'}: a herança fica ${com}, numa conta no seu nome.`,
        `Na partilha, ${quemM} deixou ${x} para você. ${cap(fase)}, então a herança fica guardada ${com} e só vira sua aos 18.`
      ]);
      B.log(t, 'good');
      if (v > B.price(1e6)) B.memory(`Ganhou uma herança de ${x}, guardada até os 18`, '💰');
    };
    w._ifHer = true; B.onNpcDeath = w;
  }
}
})();
