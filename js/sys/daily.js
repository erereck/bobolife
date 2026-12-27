/* BoboLife — 📅 Vida do Dia: todo dia, todo mundo nasce como a MESMA pessoa e corre atrás da MESMA meta */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const DY = B.sys.daily = {};
const esc = B.esc;

B.css(`
.dy-card{white-space:normal;text-align:center}
.dy-nm{font:600 24px/1.1 var(--f-t);margin:0 0 4px}
.dy-sub{color:var(--tx2);font-weight:700;font-size:14px;margin:0 0 6px}
.dy-tr{margin:4px 0 8px}
.dy-tm{font-weight:700;font-size:15px;line-height:1.35;margin:6px 8px 8px}
.dy-goal{background:var(--sun);color:var(--ink);border-radius:16px;padding:10px 12px;margin:8px 2px 10px;box-shadow:0 0 0 3px var(--ink)}
.dy-goal small{display:block;font:800 11px var(--f-b);letter-spacing:.08em;opacity:.75}
.dy-goal b{display:block;font:600 19px/1.2 var(--f-t);margin:2px 0}
.dy-goal em{display:block;font-style:normal;font-size:12px;font-weight:700;opacity:.75}
.dy-st{font-size:14px;font-weight:700;color:var(--tx2);margin:3px 0}
.dy-ok{color:var(--good);font-weight:800;font-size:14px;margin:3px 0}
.dy-note{font-size:13px;color:var(--tx2);margin:8px 0 0;line-height:1.35}
.dx-daily{width:100%;max-width:420px}
.dy-death{background:rgba(255,255,255,.07);border:2px solid rgba(255,200,61,.35);border-radius:16px;padding:12px;margin:10px 0 4px;text-align:center}
.dy-dh{font:600 15px var(--f-t);color:var(--sun)}
.dy-dg{font:600 18px/1.25 var(--f-t);margin:4px 0}
.dy-dr{font-weight:800;margin:2px 0}
.dy-dr.ok{color:#45d6a2}
.dy-dr.no{color:#ff9a90}
.dy-ds{font-size:13px;opacity:.8;font-weight:700}
.dy-share{margin:10px 0 0;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.28);font-size:13px;text-align:left;user-select:all;-webkit-user-select:all;word-break:break-word}
.dy-week{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;padding:4px 2px 10px}
.dy-week div{background:var(--bg2);border-radius:12px;padding:6px 0;text-align:center;font-size:18px;line-height:1.2}
.dy-week small{display:block;font:700 11px var(--f-b);color:var(--tx2)}
.dy-week div.dy-today{box-shadow:0 0 0 2px var(--tom)}
`);

// ---------- PRNG com semente (xmur3 + mulberry32) ----------
const xmur3 = s => {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
};
const mulberry32 = a => () => {
  a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
DY.rng = seed => mulberry32(xmur3(String(seed))());
// roda fn com Math.random trocado pelo PRNG da semente (todas as funções B.rand/B.pick passam a ser determinísticas)
DY.withSeed = (seed, fn) => {
  const orig = Math.random;
  Math.random = DY.rng(seed);
  try { return fn(); } finally { Math.random = orig; }
};

// ---------- calendário: que dia é hoje, de verdade ----------
// CAL.relogio é a ÚNICA porta do relógio para as datas (js/sys/datas*.js também): para testar, troque-a. Nada daqui entra numa vida em andamento
const CAL = B.sys.calendario = { relogio: () => new Date() };
// relógio impossível, ou de antes de o jogo existir: null, e ninguém enfeita nada
CAL.agora = () => { try { const d = CAL.relogio(), y = d.getFullYear(); return y >= 2026 && y < 2200 ? d : null; } catch (e) { return null; } };
const nDia = CAL.num = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5);
CAL.semana = (y, m, d) => (nDia(y, m, d) + 4) % 7; // 0 = domingo
CAL.pascoa = y => {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - (c % 4)) % 7, z = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return [Math.floor(z / 31), (z % 31) + 1]; // [mês, dia]
};
// { k: a data, i: em que dia dela estamos (0 = o primeiro) } ou null. Quando duas caem juntas, ganha a mais rara
CAL.qual = (y, m, d) => {
  const s = CAL.semana(y, m, d), [pm, pd] = CAL.pascoa(y), p = nDia(y, m, d) - nDia(y, pm, pd), md = m * 100 + d, dom2 = !s && d > 7 && d < 15, carn = p >= -50 && p <= -46, e = (k, i = 0) => ({ k, i });
  if (md >= 1220 && md <= 1226) return e('natal', d - 20);
  if (md >= 1230) return e('virada', d - 30);
  if (md <= 102) return e('virada', d + 1);
  if (md > 1226) return e('reis', d - 27);
  if (md <= 106) return e('reis', d);
  if (md === 229) return Object.assign(e('bissexto'), { carn });
  if (carn) return e('carnaval', p + 50);
  if (md === 401) return e('abril');
  if (p >= -2 && p <= 0) return e('pascoa', p + 2);
  if (dom2 && m === 5) return e('maes');
  if (dom2 && m === 8) return e('pais');
  if (md === 612) return e('namorados');
  if (d === 13 && s === 5) return e('sexta13');
  if (md >= 613 && md <= 630) return e('junina', d - 13);
  const k = { 907: 'patria', 1012: 'criancas', 1031: 'saci', 1212: 'niver' }[md];
  return k ? e(k) : null;
};

// ---------- datas (locais) ----------
const pad = n => String(n).padStart(2, '0');
DY.key = (d = CAL.agora() || new Date(2026, 0, 1)) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
DY.today = () => DY.key();
const parse = k => { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const shift = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return DY.key(d); };
const dm = k => { const p = String(k).split('-'); return `${p[2]}/${p[1]}`; };
const dayIndex = k => Math.round((parse(k) - new Date(2026, 0, 1)) / 864e5);
const validKey = k => /^\d{4}-\d\d-\d\d$/.test(k);

// ---------- helpers de estado ----------
const fl = (G, k) => +((G.flags || {})[k]) || 0;
const nwReal = G => B.netWorth(G) / (G.cpi || 1);
const CR = G => G.career || {};
const kidsN = G => fl(G, 'kids');
const hasSpouse = G => (G.npcs || []).some(p => p.alive && p.rel === 'conjuge');
const ownPets = G => (G.npcs || []).filter(p => p.rel === 'pet' && !p.family).length;
const hasMajor = (G, id) => ((G.edu && G.edu.majors) || []).includes(id) || ((G.edu && G.edu.degrees) || []).some(d => id === 'medicina' && /^Medicina \(/.test(d));
const countries = G => {
  const cs = new Set((G.daily && G.daily.cs) || []); cs.add(G.country);
  return G.daily ? cs.size : Math.max(cs.size, 1 + fl(G, 'countries'));
};
const TRAIT_F = { ansioso: 'Ansiosa', atleta: 'Atleta nata', preguicoso: 'Preguiçosa', esforcado: 'Esforçada', carismatico: 'Carismática', timido: 'Tímida', sortudo: 'Sortuda', azarado: 'Azarada', romantico: 'Romântica', encrenqueiro: 'Encrenqueira', aventureiro: 'Aventureira', economico: 'Pão-dura', gastador: 'Gastadora', fotogenico: 'Fotogênica', bondoso: 'Bondosa', malandro: 'Malandra' };
const traitName = (t, g) => (g === 'f' && TRAIT_F[t]) || (B.TRAITS[t] ? B.TRAITS[t].name : t);
const karmaW = k => k >= 80 ? 'iluminado' : k >= 60 ? 'do bem' : k >= 40 ? 'neutro' : k >= 20 ? 'duvidoso' : 'péssimo';
const mi = v => B.fmt(Math.round(v));
const of = (a, b, unit) => `${Math.min(a, b)} de ${b}${unit ? ' ' + unit : ''}`;
const maxSkill = G => Math.max(0, ...Object.values(G.skills || {}).map(v => +v || 0));

// texto com gênero: "@" vira o/a; "{masc|fem}" escolhe a forma
const gx = (s, g) => String(s || '').replace(/\{([^|{}]*)\|([^{}]*)\}/g, (_, m, f) => g === 'f' ? f : m).replace(/@/g, g === 'f' ? 'a' : 'o');
DY.gx = gx;

// ---------- banco de metas ----------
// { id, icon, n (nome, com @ e {m|f}), win (frase de compartilhar; # = idade), when: 'any'|'death',
//   check(G) → bool, prog?(G) → [0..1, texto], fail?(G) → bool (não dá mais), ok?(spec) → bool (combina com o personagem) }
const notMillionaire = s => s.cls !== 'milionaria';
const GOALS = DY.GOALS = [
  { id: 'milion40', icon: '💰', n: 'Fique milionári@ até os 40', win: 'Fiquei milionári@ aos #', when: 'any', ok: notMillionaire,
    check: G => G.me.age <= 40 && nwReal(G) >= 1e6, fail: G => G.me.age > 40,
    prog: G => [nwReal(G) / 1e6, `Patrimônio: ${mi(nwReal(G))} de R$ 1 milhão (valores de hoje)`] },
  { id: 'noprison85', icon: '👵', n: 'Chegue aos 85 sem nunca ser pres@', win: 'Cheguei aos 85 sem nunca ver o sol nascer quadrado', when: 'any',
    check: G => G.me.age >= 85 && !fl(G, 'prisonTimes') && !G.prison, fail: G => fl(G, 'prisonTimes') > 0 || !!G.prison,
    prog: G => [G.me.age / 85, `${of(G.me.age, 85, 'anos')} · ficha limpa até agora`] },
  { id: 'kids4', icon: '👨‍👩‍👧‍👦', n: 'Tenha 4 filhos', win: 'Tive o 4º filho aos #', when: 'any',
    check: G => kidsN(G) >= 4, prog: G => [kidsN(G) / 4, of(kidsN(G), 4, 'filhos')] },
  { id: 'famakarma', icon: '🌟', n: 'Seja famos@ (fama 60+) e gente boa (karma alto)', win: 'Virei celebridade gente boa aos #', when: 'any',
    check: G => (G.fame || 0) >= 60 && G.karma >= 70,
    prog: G => [Math.min((G.fame || 0) / 60, G.karma / 70), `Fama ${G.fame || 0}% de 60% · karma ${karmaW(G.karma)}`] },
  { id: 'medicina', icon: '🩺', n: 'Forme-se em Medicina', win: 'Me formei em Medicina aos #', when: 'any',
    check: G => hasMajor(G, 'medicina'),
    prog: G => G.edu.stage === 'facul' && G.edu.major === 'medicina' ? [0.3 + 0.1 * (G.edu.year || 0), `Cursando Medicina: ${(G.edu.year || 0) + 1}º de 6 anos`] : [0, G.me.age < 17 ? 'Estude bastante: o vestibular de Medicina é o mais concorrido' : 'Passe no vestibular de Medicina (Carreira → Faculdade)'] },
  { id: 'topo', icon: '🏆', n: 'Chegue ao topo de uma carreira', win: 'Cheguei ao topo da carreira aos #', when: 'any',
    check: G => !!(G.flags && G.flags.topCareer),
    prog: G => { const j = G.job, d = j && !j.custom && B.jobDef(j.id); if (!d) return [0, G.job ? 'Este trabalho não tem plano de carreira' : 'Sem emprego no momento']; const l = Math.min(j.lvl || 0, d.ladder.length - 1); return [(l + 1) / d.ladder.length, `${B.jt(d.name)}: degrau ${l + 1} de ${d.ladder.length}`]; } },
  { id: 'cas3', icon: '💍', n: 'Case 3 vezes', win: 'Casei pela 3ª vez aos #', when: 'any',
    check: G => fl(G, 'marriages') >= 3, prog: G => [fl(G, 'marriages') / 3, of(fl(G, 'marriages'), 3, 'casamentos')] },
  { id: 'paises', icon: '🌎', n: 'More em 3 países diferentes', win: 'Já morava no 3º país aos #', when: 'any',
    check: G => countries(G) >= 3, prog: G => [countries(G) / 3, of(countries(G), 3, 'países') + ' (Ações → Emigrar)'] },
  { id: 'negativo', icon: '📉', n: 'Morra com patrimônio negativo (sim, é um desafio)', win: 'Morri devendo até as calças aos #', when: 'death', ok: notMillionaire,
    check: G => B.netWorth(G) < 0, prog: G => [B.netWorth(G) < 0 ? 1 : 0, `Patrimônio agora: ${B.fmt(B.netWorth(G))} (precisa estar no vermelho)`] },
  { id: 'doutor', icon: '📜', n: 'Conclua um doutorado', win: 'Virei {doutor|doutora} aos #', when: 'any',
    check: G => (G.edu.level || 0) >= 6,
    prog: G => [Math.min(G.edu.level || 0, 6) / 6, `Escolaridade: ${(B.EDU_NAMES || [])[G.edu.level || 0] || 'nenhuma'}`] },
  { id: 'solteiro', icon: '🧍', n: 'Chegue aos 80 sem nunca casar', win: 'Cheguei aos 80 {solteirão|solteirona} e feliz', when: 'any',
    check: G => G.me.age >= 80 && !fl(G, 'marriages'), fail: G => fl(G, 'marriages') > 0,
    prog: G => [G.me.age / 80, `${of(G.me.age, 80, 'anos')} · nenhum casamento até agora`] },
  { id: 'casa30', icon: '🔑', n: 'Compre um imóvel até os 30', win: 'Comprei meu primeiro imóvel aos #', when: 'any',
    check: G => G.me.age <= 30 && fl(G, 'housesBought') >= 1, fail: G => G.me.age > 30,
    prog: G => [0, `Você tem ${B.anos(G.me.age)}; prazo até os 30 (Bens → Imóveis)`] },
  { id: 'pets3', icon: '🐾', n: 'Tenha 3 pets ao longo da vida', win: 'Montei meu zoológico particular aos #', when: 'any',
    check: G => ownPets(G) >= 3, prog: G => [ownPets(G) / 3, of(ownPets(G), 3, 'pets seus')] },
  { id: 'viagens', icon: '🧳', n: 'Faça 8 viagens', win: 'Carimbei o passaporte pela 8ª vez aos #', when: 'any',
    check: G => fl(G, 'trips') >= 8, prog: G => [fl(G, 'trips') / 8, of(fl(G, 'trips'), 8, 'viagens')] },
  { id: 'bizmilion', icon: '🏪', n: 'Abra um negócio e fique milionári@', win: 'Virei {empresário|empresária} milionári@ aos #', when: 'any', ok: notMillionaire,
    check: G => fl(G, 'bizOpened') >= 1 && nwReal(G) >= 1e6,
    prog: G => [(fl(G, 'bizOpened') ? 0.3 : 0) + 0.7 * Math.min(1, nwReal(G) / 1e6), `${fl(G, 'bizOpened') ? 'Negócio aberto ✔' : 'Nenhum negócio ainda'} · ${mi(nwReal(G))} de R$ 1 milhão`] },
  { id: 'vilao', icon: '😈', n: 'Vire {vilão|vilã} de novela (karma lá no chão)', win: 'Virei {vilão|vilã} de novela aos #', when: 'any',
    check: G => G.karma <= 10, prog: G => [Math.min(1, (100 - G.karma) / 90), `Karma: ${karmaW(G.karma)}`] },
  { id: 'genio', icon: '🧠', n: 'Chegue a 100% de inteligência até os 12 (prodígio!)', win: 'Bati 100% de inteligência aos #', when: 'any',
    check: G => G.me.int >= 100 && G.me.age <= 12, fail: G => G.me.age > 12, prog: G => [G.me.int / 100, `Inteligência: ${G.me.int}% · ler e estudar ajuda`] },
  { id: 'beleza', icon: '✨', n: 'Chegue a 100% de aparência', win: 'Virei {um galã|uma musa} nota 100 aos #', when: 'any',
    check: G => G.me.look >= 100, prog: G => [G.me.look / 100, `Aparência: ${G.me.look}%`] },
  { id: 'concurso', icon: '🏛️', n: 'Passe em um concurso público', win: 'Passei no concurso aos # (estabilidade!)', when: 'any',
    check: G => !!(G.flags && G.flags.passouConcurso), prog: G => [0, 'Procure um cargo com concurso em Carreira → Procurar emprego'] },
  { id: 'tattoo', icon: '🐉', n: 'Faça 3 tatuagens', win: 'Fiz a 3ª tatuagem aos #', when: 'any',
    check: G => fl(G, 'tattoos') >= 3, prog: G => [fl(G, 'tattoos') / 3, of(fl(G, 'tattoos'), 3, 'tatuagens')] },
  { id: 'seguidores', icon: '📱', n: 'Chegue a 1 milhão de seguidores', win: 'Bati 1 milhão de seguidores aos #', when: 'any',
    check: G => (G.followers || 0) >= 1e6, prog: G => [(G.followers || 0) / 1e6, `${B.short(G.followers || 0)} de 1 milhão de seguidores`] },
  { id: 'neto', icon: '👴', n: '{Vire vovô|Vire vovó}: conheça um neto', win: 'Virei {vovô|vovó} aos #', when: 'any',
    check: G => (G.npcs || []).some(p => p.rel === 'neto'),
    prog: G => [kidsN(G) ? 0.5 : 0, kidsN(G) ? 'Seus filhos ainda não te deram netos' : 'Primeiro, tenha filhos'] },
  { id: 'aposenta', icon: '🏖️', n: 'Aposente-se até os 60', win: 'Me aposentei aos # (chinelo e novela)', when: 'any',
    check: G => !!(G.flags && G.flags.retired) && G.me.age <= 60, fail: G => G.me.age > 60,
    // regra do INSS (career.js C.retireRule): antes dos 62/65, só a antecipada, com 35 anos de contribuição e 55+ de idade
    prog: G => [Math.min(1, fl(G, 'inssYears') / 35), `${B.anos(Math.round(fl(G, 'inssYears')))} de contribuição de 35 (antes dos 60, só a aposentadoria antecipada: 35 anos de INSS e 55+ de idade)`] },
  { id: 'sonho', icon: '🌠', n: 'Realize seu sonho de vida', win: 'Realizei meu sonho aos #', when: 'any',
    check: G => !!G.dreamDone, prog: G => [0, G.dream ? 'Seu sonho já está escolhido: vá atrás!' : 'Aos 14 você escolhe um sonho'] },
  { id: 'mestre', icon: '🥋', n: 'Leve uma habilidade a 90+', win: 'Virei {mestre|mestra} numa habilidade aos #', when: 'any',
    check: G => maxSkill(G) >= 90, prog: G => [maxSkill(G) / 90, `Melhor habilidade: ${maxSkill(G)} de 90 (Ações → Hobbies)`] },
  { id: 'semfac', icon: '🧢', n: 'Fique milionári@ sem diploma de faculdade', win: 'Fiquei milionári@ sem faculdade aos #', when: 'any', ok: notMillionaire,
    check: G => (G.edu.level || 0) <= 3 && nwReal(G) >= 1e6, fail: G => (G.edu.level || 0) >= 4,
    prog: G => [nwReal(G) / 1e6, `Patrimônio: ${mi(nwReal(G))} de R$ 1 milhão · sem faculdade`] },
  { id: 'eleito', icon: '🗳️', n: 'Seja eleit@ para um cargo político', win: 'Fui eleit@ aos #', when: 'any',
    check: G => !!(CR(G).pol && CR(G).pol.terms >= 1), prog: G => [0, 'Filie-se a um partido em Carreira → Política'] },
  { id: 'presomilion', icon: '⛓️', n: 'Seja pres@ e, mesmo assim, fique milionári@', win: 'Saí da cadeia e fiquei milionári@ aos #', when: 'any', ok: notMillionaire,
    check: G => fl(G, 'prisonTimes') >= 1 && !G.prison && nwReal(G) >= 1e6,
    prog: G => [(fl(G, 'prisonTimes') ? 0.3 : 0) + 0.7 * Math.min(1, nwReal(G) / 1e6), `${fl(G, 'prisonTimes') ? 'Já foi pres' + (G.me.g === 'f' ? 'a' : 'o') + ' ✔' : 'Ficha limpa (por enquanto)'} · ${mi(nwReal(G))} de R$ 1 milhão`] },
  { id: 'emprego18', icon: '🧒', n: 'Arrume um emprego até os 18', win: 'Arrumei meu primeiro emprego aos #', when: 'any',
    check: G => !!G.job && G.me.age <= 18, fail: G => G.me.age > 18,
    prog: G => [0, G.me.age < 14 ? 'Meio período libera aos 14 (Carreira → Procurar emprego)' : 'Procure um meio período em Carreira → Procurar emprego'] },
  { id: 'recasou', icon: '📄', n: 'Case, divorcie-se e case de novo', win: 'Casei de novo depois do divórcio aos #', when: 'any',
    check: G => fl(G, 'marriages') >= 2 && fl(G, 'divorces') >= 1,
    prog: G => [Math.min(1, (Math.min(fl(G, 'marriages'), 2) + Math.min(fl(G, 'divorces'), 1)) / 3), `${fl(G, 'marriages')} casamento(s) · ${fl(G, 'divorces')} divórcio(s)`] },
  { id: 'idoso90', icon: '💯', n: 'Chegue aos 90 anos', win: 'Cheguei aos 90 inteir@', when: 'any',
    check: G => G.me.age >= 90, prog: G => [G.me.age / 90, of(G.me.age, 90, 'anos') + ' · academia, dieta e médico ajudam!'] },
  { id: 'estrela', icon: '🎤', n: 'Faça sucesso na música ou na TV', win: 'Virei {astro|estrela} aos #', when: 'any',
    check: G => !!((CR(G).music && CR(G).music.hits >= 1) || (CR(G).act && CR(G).act.lvl >= 3)),
    prog: G => [0, CR(G).music || CR(G).act ? 'Carreira artística em andamento: falta estourar!' : 'Comece uma carreira artística em Carreira'] },
  { id: 'futebol', icon: '⚽', n: 'Vire {jogador|jogadora} de futebol profissional', win: 'Virei {jogador|jogadora} profissional aos #', when: 'any',
    check: G => !!(CR(G).fb && ['pro', 'aposentado'].includes(CR(G).fb.stage)),
    prog: G => [B.clamp(+((G.skills || {}).futebol) || 0) / 100, `Futebol: ${+((G.skills || {}).futebol) || 0} · peneiras dos 10 aos 17`] },
  { id: 'poliglota', icon: '🗣️', n: 'Fale inglês e espanhol (60+ nos dois)', win: 'Virei poliglota aos #', when: 'any',
    check: G => (+(G.skills || {}).ingles || 0) >= 60 && (+(G.skills || {}).espanhol || 0) >= 60,
    prog: G => { const i = +(G.skills || {}).ingles || 0, e = +(G.skills || {}).espanhol || 0; return [(Math.min(i, 60) + Math.min(e, 60)) / 120, `Inglês ${i} · espanhol ${e} (meta: 60 · Ações → Hobbies)`]; } },
  { id: 'semtrabalho', icon: '🛋️', n: 'Chegue aos 75 sem nunca ter um emprego', win: 'Cheguei aos 75 sem nunca bater ponto', when: 'any',
    check: G => G.me.age >= 75 && !(G.jobsHad || []).length && !G.job, fail: G => (G.jobsHad || []).length > 0 || !!G.job,
    prog: G => [G.me.age / 75, `${of(G.me.age, 75, 'anos')} · carteira de trabalho intacta`] },
  { id: 'feliz', icon: '😁', n: 'Morra feliz da vida (felicidade 80%+ no fim)', win: 'Parti sorrindo aos #', when: 'death',
    check: G => G.me.hap >= 80, prog: G => [G.me.hap / 80, `Felicidade agora: ${G.me.hap}%`] },
  { id: 'familia', icon: '🏡', n: 'Morra casad@ e com 3 filhos vivos', win: 'Parti aos # com a família toda em volta', when: 'death',
    check: G => hasSpouse(G) && (G.npcs || []).filter(p => p.alive && p.rel === 'filho').length >= 3,
    prog: G => { const k = (G.npcs || []).filter(p => p.alive && p.rel === 'filho').length; return [(Math.min(k, 3) + (hasSpouse(G) ? 1 : 0)) / 4, `${hasSpouse(G) ? 'Casad' + (G.me.g === 'f' ? 'a' : 'o') + ' ✔' : 'Sem cônjuge'} · ${of(k, 3, 'filhos vivos')}`]; } },
  { id: 'santo', icon: '😇', n: 'Termine a vida com karma de sant@', win: 'Subi direto pro céu aos #', when: 'death',
    check: G => G.karma >= 90, prog: G => [G.karma / 90, `Karma agora: ${karmaW(G.karma)} (precisa chegar ao topo do "iluminado")`] },
  { id: 'zerado', icon: '🪙', n: 'Gaste tudo: morra com menos de R$ 10 mil e sem dívidas', win: 'Gastei tudo e parti zerad@ aos #', when: 'death', ok: notMillionaire,
    check: G => { const v = nwReal(G); return v >= 0 && v < 10000; },
    prog: G => { const v = nwReal(G); return [v >= 0 && v < 10000 ? 1 : 0, `Patrimônio agora: ${mi(v)} (valores de hoje)`]; } }
];
const goal = DY.goal = id => GOALS.find(g => g.id === id);
DY.gname = (g, sex) => g ? gx(g.n, sex) : '';
const safe = (fn, def) => { try { return fn(); } catch (e) { return def; } };

// ---------- personagem e meta do dia ----------
// meta: ordem embaralhada por "ciclo" (sem repetir dentro do ciclo), pulando metas que não combinam com o personagem
DY.pickGoal = (key, sp) => {
  const n = GOALS.length, idx = dayIndex(key);
  const cycle = Math.floor(idx / n), pos = ((idx % n) + n) % n;
  const order = DY.withSeed('bobolife-daily-cycle|' + cycle, () => B.shuffle(GOALS.map(g => g.id)));
  for (let i = 0; i < n; i++) { const g = goal(order[(pos + i) % n]); if (!g.ok || safe(() => g.ok(sp), true)) return g.id; }
  return order[pos];
};
// nas datas grandes o bebê do dia nasce na data: t frase, m metas que combinam, n nome [dele, dela], c cidades. Sai da chave do dia, igual para todo mundo
const TEMA = {
  vespera: { t: 'Parto às 23h58 do dia 24. A ceia esfriou, e a família nunca deixou isso passar.', m: ['familia', 'kids4', 'feliz'] },
  natal: { t: 'Natal, em Natal, e o nome é {Natalino|Natália}. Um presente por ano, valendo pelos dois.', m: ['familia', 'santo', 'neto'], n: ['Natalino', 'Natália'], c: ['Natal'] },
  fim: { t: 'Parto às 23h59 de 31 de dezembro. No segundo minuto de vida, já era outro ano.', m: ['viagens', 'zerado', 'feliz'] },
  ano: { t: 'Primeiro bebê do ano na cidade. Saiu no jornal com a touca torta.', m: ['idoso90', 'sonho', 'seguidores'] },
  reis: { t: 'Dia de Reis. Três visitas chegaram sem avisar, e nenhuma trouxe fralda.', m: ['sonho', 'familia', 'viagens'], n: ['Gaspar', 'Estela'] },
  carnaval: { t: 'Parto em pleno carnaval. Quem atendeu estava de pirata.', m: ['cas3', 'feliz', 'estrela', 'solteiro'], c: ['Salvador', 'Recife', 'Rio de Janeiro'] },
  bissexto: { t: '29 de fevereiro. Aos oitenta, vão ter sido vinte bolos.', m: ['idoso90', 'neto'] },
  abril: { t: 'Primeiro de abril. Metade da família só acreditou no dia 2.', m: ['santo', 'vilao', 'estrela'] },
  maes: { t: 'Dia das Mães. O presente chegou às quatro da manhã, gritando.', m: ['kids4', 'neto', 'familia'] },
  namorados: { t: 'Doze de junho. Nunca vai achar mesa em restaurante no próprio aniversário.', m: ['solteiro', 'cas3', 'recasou'], n: ['Valentim', 'Valentina'] },
  joao: { t: 'Noite de São João. Veio ao mundo com uma sanfona na sala ao lado.', m: ['kids4', 'familia', 'mestre'], n: ['João', 'Joana'], c: ['Caruaru'] },
  sexta13: { t: 'Sexta-feira 13, quarto 13. Contaram os dedinhos duas vezes.', m: ['idoso90', 'noprison85'] },
  patria: { t: 'Sete de setembro, com fanfarra na porta da maternidade. Dormiu até o bumbo.', m: ['eleito', 'concurso'] },
  criancas: { t: 'Dia das Crianças. Levou a data a sério, como se vê pela meta.', m: ['semtrabalho'] },
  saci: { t: 'Dia do Saci. No mesmo minuto, sumiu um sapato da maternidade.', m: ['vilao', 'negativo', 'solteiro'] },
  niver: { t: 'Doze de dezembro, aniversário do BoboLife. Coincidência, segundo o BoboLife.', m: ['zerado', 'sonho'] }
};
const temaDe = key => {
  const [y, m, d] = key.split('-').map(Number), f = CAL.qual(y, m, d); if (!f) return null;
  const k = f.k === 'natal' ? (d === 24 ? 'vespera' : d === 25 ? 'natal' : '') : f.k === 'virada' ? (d === 31 ? 'fim' : d === 1 ? 'ano' : '') : f.k === 'junina' ? (d === 24 ? 'joao' : '') : (f.k === 'carnaval' && f.i > 3) || (f.k === 'reis' && f.i < 6) ? '' : f.k;
  return TEMA[k] ? Object.assign({ y, d, mes: m }, TEMA[k]) : null;
};
const cache = {};
DY.spec = key => {
  key = validKey(key) ? key : DY.today();
  if (!cache[key]) {
    const cria = k => DY.withSeed('bobolife-daily-char|' + k, () => {
      const others = Object.keys(B.COUNTRIES).filter(k => k !== 'BR');
      const country = Math.random() < 0.8 || !others.length ? 'BR' : B.pick(others);
      const g = Math.random() < 0.5 ? 'm' : 'f';
      const city = B.pick(B.COUNTRIES[country].cities);
      const first = B.firstName(g, country), last = B.lastName(country);
      const cls = B.pickW(B.CLASSES).k;
      const traits = B.rollTraits(2);
      const av = B.avGen();
      return { date: key, g, country, city, first, last, cls, traits, av };
    });
    const sp = cria(key), T = temaDe(key);
    if (T) {
      if (T.c) { if (sp.country !== 'BR') [sp.first, sp.last] = DY.withSeed('dt|' + key, () => [B.firstName(sp.g, 'BR'), B.lastName('BR')]); sp.country = 'BR'; sp.city = T.c[(T.y + T.d) % T.c.length]; }
      if (T.n) sp.first = T.n[sp.g === 'f' ? 1 : 0];
      sp.birth = { d: T.d, m: T.mes }; sp.tema = gx(T.t, sp.g);
    }
    // dois dias seguidos com o mesmo nome pareciam a mesma vida
    if (key > '2026-12-26' && !(T && T.n) && [1, 2, 3].some(n => cria(shift(key, -n)).first === sp.first)) sp.first = DY.withSeed('nome|' + key, () => B.firstName(sp.g, sp.country));
    const mt = T && T.m.map((_, i) => goal(T.m[(T.y + T.d + i) % T.m.length])).find(g => g && (!g.ok || safe(() => g.ok(sp), true)));
    sp.goal = mt ? mt.id : DY.pickGoal(key, sp);
    cache[key] = sp;
  }
  return JSON.parse(JSON.stringify(cache[key]));
};

// quem sai para a capa no meio de uma vida de “todo mundo é Dani” via outra pessoa aqui: a do dia não olha a vida aberta
const spec0 = DY.spec; DY.spec = key => { const g0 = B.G; B.G = null; try { return spec0(key); } finally { B.G = g0; } };

// ---------- histórico (B.meta.daily[data]) ----------
const M = () => { const m = B.meta; if (!m.daily || typeof m.daily !== 'object' || Array.isArray(m.daily)) m.daily = {}; return m.daily; };
const entry = DY.entry = k => M()[k] || null;
const prune = () => {
  const d = M(), ks = Object.keys(d).sort();
  if (ks.length <= 400) return;
  for (const k of ks.slice(0, ks.length - 400)) { if (d[k] && d[k].done) B.meta.dailyOld = (B.meta.dailyOld || 0) + 1; delete d[k]; }
};
DY.doneToday = () => !!(entry(DY.today()) || {}).done;
DY.streak = () => {
  const d = M(); let k = DY.today(), n = 0;
  if (!(d[k] && d[k].done)) k = shift(k, -1);
  while (d[k] && d[k].done && n < 5000) { n++; k = shift(k, -1); }
  return n;
};
DY.total = () => Object.values(M()).filter(e => e && e.done).length + (B.meta.dailyOld || 0);
DY.best = () => {
  const d = M(), ks = Object.keys(d).filter(k => validKey(k) && d[k] && d[k].done).sort();
  let best = 0, run = 0, prev = null;
  for (const k of ks) { run = prev && shift(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  return Math.max(best, B.meta.dailyBest || 0);
};
const lifeTitle = G => safe(() => G._title || (B.sys.ach ? B.sys.ach.titles(G)[0].n : ''), '') || '';
const record = (G, final) => {
  const dl = G.daily; if (!dl || !validKey(dl.date)) return;
  const d = M();
  const e = d[dl.date] || (d[dl.date] = { done: false, goal: dl.goal, tries: dl.try || 1 });
  if (e.done && e.by !== dl.try) return; // outra tentativa de hoje já cumpriu: guarda a primeira vitória
  if (dl.done && !e.done) { e.done = true; e.at = dl.at; e.by = dl.try; }
  e.goal = dl.goal;
  if (final || dl.done) { e.age = G.me.age; e.nw = Math.round(nwReal(G)); }
  if (final) { e.title = lifeTitle(G); e.fin = true; }
  B.meta.dailyBest = Math.max(B.meta.dailyBest || 0, DY.best());
  prune();
  B.saveMeta();
};

// ---------- começar a vida do dia ----------
const mark = (G, sp) => {
  const d = M();
  const e = d[sp.date] || (d[sp.date] = { done: false, goal: sp.goal, tries: 0 });
  e.tries = (e.tries || 0) + 1;
  G.daily = { date: sp.date, goal: sp.goal, done: false, at: null, try: e.tries, cs: [G.country] };
  G.me.av = Object.assign({}, sp.av);
  const g = goal(sp.goal);
  if (sp.tema) B.log(sp.tema);
  B.log(`📅 Vida do dia ${dm(sp.date)}: hoje todo mundo nasceu exatamente como você. Meta: ${g.icon} ${DY.gname(g, G.me.g)}.`, 'big');
  prune();
  B.saveMeta();
  B.save();
};
DY.start = key => {
  const sp = DY.spec(key);
  const opts = { g: sp.g, first: sp.first, last: sp.last, country: sp.country, city: sp.city, cls: sp.cls, traits: sp.traits.slice(), av: Object.assign({}, sp.av), challenge: '', mode: '' };
  const orig = B.newLife;
  let G = null;
  // a família inteira (pais, irmãos, atributos, aniversário) também sai igual para todo mundo: o nascimento roda com a semente do dia
  B.newLife = function (o) {
    B.newLife = orig;
    G = DY.withSeed('bobolife-daily-life|' + sp.date, () => orig.call(this, sp.birth ? Object.assign({}, o, { birth: sp.birth }, /-02-29$/.test(sp.date) ? { year: +sp.date.slice(0, 4) } : {}) : o));
    try { mark(G, sp); } catch (e) { console.error('daily mark', e); }
    return G;
  };
  try {
    const S = B.screens;
    if (S && typeof S.startLife === 'function' && B.ui && typeof B.ui.show === 'function') S.startLife(opts);
    else B.newLife(Object.assign({}, opts, { challenge: null, mode: null }));
  } finally { B.newLife = orig; }
  if (G && B.ui && B.ui.toast) B.ui.toast('Meta do dia: ' + DY.gname(goal(sp.goal), sp.g), goal(sp.goal).icon);
  return G;
};

// ---------- durante a vida ----------
const godMode = G => !!(G.god); // modo Deus: a meta do dia não vale
const complete = (G, g) => {
  const dl = G.daily;
  dl.done = true; dl.at = G.me.age;
  record(G, false);
  const nm = DY.gname(g, G.me.g);
  B.log(`📅 META DO DIA CUMPRIDA: ${nm}!`, 'good big');
  B.memory('Cumpriu a meta do dia: ' + nm, '📅');
  if (!G.dead) {
    const st = DY.streak();
    const pop = {
      icon: '📅', title: 'Meta do dia cumprida!',
      text: `${g.icon} ${nm}\n\nVocê conseguiu aos ${G.me.age} anos! Hoje todo mundo nasceu como ${G.me.first}, e você foi longe. ${st > 1 ? `🔥 Sequência de ${st} dias!` : '🔥 Sequência iniciada!'}\n\nO resto da vida é bônus: viva sem pressão.`,
      choices: [{ t: 'Uhul! 🎉' }]
    };
    if (!B.softPop(pop)) B.popup(pop);
    B.confetti(140);
  }
};
const evalAny = G => {
  const dl = G.daily; if (!dl || dl.done || godMode(G)) return;
  const g = goal(dl.goal); if (!g || g.when === 'death') return;
  if (safe(() => !!g.check(G), false)) complete(G, g);
};
const finalize = DY.finalize = G => {
  const dl = G && G.daily; if (!dl || dl.fin || !G.dead) return;
  const g = goal(dl.goal);
  if (g && !dl.done && !godMode(G) && safe(() => !!g.check(G), false)) { dl.done = true; dl.at = G.me.age; B.memory('Cumpriu a meta do dia: ' + DY.gname(g, G.me.g), '📅'); }
  dl.fin = true;
  if (!godMode(G)) record(G, true);
};
B.on('afterYear', G => {
  if (!G || !G.daily) return;
  const dl = G.daily;
  if (Array.isArray(dl.cs) && G.country && !dl.cs.includes(G.country)) dl.cs.push(G.country);
  evalAny(G);
  if (G.dead) finalize(G);
}, 97);
B.on('death', G => { if (G && G.daily) { evalAny(G); finalize(G); } });

// ---------- progresso (ficha) ----------
DY.progress = G => {
  const dl = G.daily, g = goal(dl.goal);
  if (!g) return { v: 0, s: '', failed: false };
  if (godMode(G)) return { v: 0, s: 'Modo Deus ligado: a meta do dia não vale nesta vida.', failed: true };
  if (dl.done) return { v: 100, s: `Cumprida aos ${dl.at} anos! O resto da vida é bônus.`, failed: false };
  const r = safe(() => g.prog ? g.prog(G) : null, null) || [0, ''];
  const v = Math.round(B.clamp((+r[0] || 0) * 100));
  const failed = !!(g.fail && safe(() => g.fail(G), false));
  if (failed) return { v, s: 'Não dá mais nesta vida. Amanhã tem outra! 🙃', failed: true };
  return { v, s: (r[1] || '') + (g.when === 'death' ? ' · avaliada na hora da morte' : ''), failed: false };
};
const goalRow = G => {
  const dl = G.daily, g = goal(dl.goal), p = DY.progress(G);
  return { icon: g.icon, t: DY.gname(g, G.me.g), s: p.s, meter: { v: p.v, c: dl.done ? '#2ec27e' : p.failed ? '#ff5a4e' : '#f5c400' }, r: dl.done ? '✅' : p.failed ? '❌' : '' };
};
const weekHtml = () => {
  const d = M(), t = DY.today();
  let h = '';
  for (let i = 6; i >= 0; i--) { const k = shift(t, -i), e = d[k]; h += `<div class="${i ? '' : 'dy-today'}"><small>${esc(dm(k))}</small>${e ? (e.done ? '✅' : '❌') : '·'}</div>`; }
  return `<div class="dy-week">${h}</div>`;
};
const viewDaily = () => {
  const G = B.G; if (!G || !G.daily || !goal(G.daily.goal)) return null;
  const dl = G.daily, g = goal(dl.goal), st = DY.streak(), tot = DY.total(), best = DY.best();
  return {
    title: 'Vida do dia',
    items: [
      { h: 'Meta de ' + dm(dl.date) },
      goalRow(G),
      { icon: g.when === 'death' ? '🪦' : '⏱️', t: g.when === 'death' ? 'Avaliada na hora da morte' : 'Vale a qualquer momento da vida', s: 'Hoje todo mundo nasceu como ' + G.me.first + '; depois do parto, cada vida segue seu rumo.' },
      { h: 'Sua sequência' },
      { icon: '🔥', t: st ? `${st} dia${st > 1 ? 's' : ''} seguido${st > 1 ? 's' : ''}` : 'Nenhuma sequência ativa', s: `Melhor sequência: ${best} dia${best === 1 ? '' : 's'}` },
      { icon: '🏅', t: `${tot} meta${tot === 1 ? '' : 's'} do dia cumprida${tot === 1 ? '' : 's'}`, s: 'Uma vida do dia nova a cada meia-noite' },
      { h: 'Últimos 7 dias' },
      { html: weekHtml() }
    ]
  };
};
B.addMenu('me', {
  id: 'daily', order: 5, prison: true,
  cond: G => !!(G.daily && goal(G.daily.goal)),
  item: G => [{ h: 'Vida do dia', r: dm(G.daily.date) }, Object.assign(goalRow(G), { go: true, fn: () => B.ui.push(viewDaily) })]
});

// ---------- compartilhar ----------
DY.shareText = key => {
  key = validKey(key) ? key : DY.today();
  const sp = DY.spec(key), e = entry(key), g = goal((e && e.goal) || sp.goal) || goal(sp.goal);
  const st = DY.streak();
  let mid;
  if (e && e.done) mid = '✅ ' + gx(g.win, sp.g).replace('#', e.at != null ? e.at : e.age);
  else mid = `❌ Não deu: ${DY.gname(g, sp.g).replace(/^./, c => c.toLowerCase())}` + (e && e.fin ? ` (parti aos ${e.age})` : '');
  return `📅 Vida do dia ${dm(key)}, no BoboLife\n${[mid, st ? `🔥 ${st} dia${st > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')}\n\nNo mesmo dia, todo mundo nasce como a mesma pessoa. Só falta você:\n${B.URL}`;
};
const copy = txt => B.copia(txt, 'Resultado copiado! Agora é só colar no zap.');

// ---------- tela de morte ----------
B.DEATH.push({
  id: 'daily', order: 20,
  html: G => {
    if (!G || !G.daily) return '';
    finalize(G);
    const dl = G.daily, g = goal(dl.goal); if (!g) return '';
    const nm = DY.gname(g, G.me.g), st = DY.streak(), tot = DY.total();
    const prevWin = !dl.done && (entry(dl.date) || {}).done;
    const res = godMode(G) ? 'Modo Deus ligado: não valeu 😅' : dl.done ? `Cumprida ✅ aos ${dl.at} anos` : prevWin ? 'Não cumprida nesta vida ❌ (mas a de hoje já estava garantida ✅)' : 'Não cumprida ❌';
    return `<div class="dy-death"><div class="dy-dh">📅 Vida do dia · ${esc(dm(dl.date))}</div><div class="dy-dg">${g.icon} ${esc(nm)}</div><div class="dy-dr ${dl.done && !godMode(G) ? 'ok' : 'no'}">${esc(res)}</div><div class="dy-ds">${st ? `🔥 ${st} dia${st > 1 ? 's' : ''} seguido${st > 1 ? 's' : ''}` : 'Sem sequência ativa'} · ${tot} meta${tot === 1 ? '' : 's'} cumprida${tot === 1 ? '' : 's'}</div><div class="dy-share">${esc(DY.shareText(dl.date))}</div><button class="btn dy-copy" type="button">📋 Copiar resultado</button></div>`;
  },
  mount: (el, G) => { const b = el.querySelector('.dy-copy'); if (b && G && G.daily) b.onclick = () => { B.sfx('tap'); copy(DY.shareText(G.daily.date)); }; }
});

// ---------- tela inicial ----------
const untilMidnight = () => {
  const n = CAL.agora() || new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  const min = Math.max(1, Math.round((m - n) / 60000)), h = Math.floor(min / 60);
  return h ? `${h}h${pad(min % 60)}` : `${min} min`;
};
DY.open = async () => {
  const UI = B.ui; if (!UI || !UI.modal) return;
  const key = DY.today(), sp = DY.spec(key), g = goal(sp.goal), e = entry(key);
  const C = B.COUNTRIES[sp.country] || { name: sp.country, flag: '' };
  const cls = (B.CLASSES.find(c => c.k === sp.cls) || {}).name || '';
  const st = DY.streak(), tot = DY.total();
  const save = B.loadSave();
  const alive = !!(save && !save.dead && save.me);
  const same = alive && save.daily && save.daily.date === key;
  const tr = sp.traits.map(t => B.TRAITS[t] ? `<span class="trait" title="${esc(B.TRAITS[t].d)}">${B.TRAITS[t].icon} ${esc(traitName(t, sp.g))}</span>` : '').join('');
  const html = `<div class="dy-card"><div class="dy-nm">${esc(sp.first + ' ' + sp.last)}</div>`
    + `<div class="dy-sub">${sp.g === 'f' ? 'Menina' : 'Menino'} · ${C.flag} ${esc(sp.city)}, ${esc(C.name)} · família ${esc(cls)}</div>`
    + (sp.tema ? `<div class="dy-tm">${esc(sp.tema)}</div>` : '') + `<div class="dy-tr">${tr}</div>`
    + `<div class="dy-goal"><small>META DO DIA</small><b>${g.icon} ${esc(DY.gname(g, sp.g))}</b><em>${g.when === 'death' ? 'Avaliada na hora da morte' : 'Vale a qualquer momento da vida'}</em></div>`
    + (e && e.done ? `<div class="dy-ok">✅ Você já cumpriu a meta de hoje (aos ${esc(e.at != null ? e.at : e.age)} anos). Jogar de novo é só pela glória.</div>` : e && e.tries ? `<div class="dy-st">Tentativas hoje: ${esc(e.tries)}</div>` : '')
    + `<div class="dy-st">🔥 Sequência: ${st} dia${st === 1 ? '' : 's'} · 🏅 ${tot} meta${tot === 1 ? '' : 's'} cumprida${tot === 1 ? '' : 's'}</div>`
    + `<div class="dy-note">Todo mundo que jogar hoje nasce assim: mesma família, mesmos traços, mesma meta. O resto é com você. Nova vida do dia em ${untilMidnight()}.</div></div>`;
  const prev = { id: 'dy-prev', age: 25, g: sp.g, av: sp.av, alive: true, bond: 95, first: sp.first };
  const choices = same ? [{ t: 'Continuar a vida do dia', cls: 'primary' }, { t: 'Recomeçar do zero' }, { t: 'Agora não' }] : [{ t: 'Nascer 👶', cls: 'primary' }, { t: 'Agora não' }];
  const i = await UI.modal({ av: prev, title: 'Vida do dia · ' + dm(key), html, choices });
  if (same && i === 0) { const b = document.getElementById('btnContinue'); if (b) b.click(); return; }
  const go = same ? i === 1 : i === 0;
  if (!go) return;
  if (alive && !await UI.confirm(same ? 'Recomeçar a vida do dia?' : 'Começar a vida do dia?', B.adeus(), same ? 'Recomeçar' : 'Nascer', 'Cancelar', '📅')) return;
  B.clearSave(); B.G = null;
  DY.start(key);
};
B.TITLE.push({ id: 'daily', icon: '📅', get t() { return DY.doneToday() ? 'Vida do dia ✓' : 'Vida do dia'; }, fn: () => { DY.open(); } });

// ---------- nuvem: o cloud.js só mescla conquistas/cemitério; aqui mesclamos o histórico diário ----------
DY.cloudMerge = async () => {
  const CL = B.cloud;
  if (!CL || !CL.ready || !CL.db || !CL.base) return false;
  try {
    const mt = await CL.db.doc(CL.base + 'bobometa').get();
    if (!mt || !mt.exists) return true;
    const cm = JSON.parse(mt.data().m || 'null');
    const rd = cm && cm.daily;
    if (!rd || typeof rd !== 'object') return true;
    const ld = M(); let ch = false;
    for (const k of Object.keys(rd)) {
      const r = rd[k], l = ld[k];
      if (!validKey(k) || !r || typeof r !== 'object') continue;
      if (!l || (r.done && !l.done) || (!!r.done === !!l.done && (r.tries || 0) > (l.tries || 0))) { ld[k] = Object.assign({}, r); ch = true; }
    }
    if ((cm.dailyBest || 0) > (B.meta.dailyBest || 0)) { B.meta.dailyBest = cm.dailyBest; ch = true; }
    if ((cm.dailyOld || 0) > (B.meta.dailyOld || 0)) { B.meta.dailyOld = cm.dailyOld; ch = true; }
    if (ch) { prune(); B.saveMeta(); if (B.ui && B.ui.cur === 'title' && B.screens && B.screens.title) B.screens.title(); }
  } catch (e) { }
  return true;
};
let cloudTries = 0;
const cloudWait = () => {
  if (!B.cloud || cloudTries > 40) return;
  if (B.cloud.ready) { setTimeout(DY.cloudMerge, 2000); return; }
  cloudTries++; setTimeout(cloudWait, 1000);
};
if (typeof document !== 'undefined') setTimeout(cloudWait, 1000);
})();
