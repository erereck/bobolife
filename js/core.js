/* BoboLife — núcleo: utilidades, registros e API de estado */
'use strict';
(function () {
const B = window.B = window.B || {};

// ---------- aleatoriedade ----------
B.rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
B.randf = (a, b) => Math.random() * (b - a) + a;
B.chance = p => Math.random() < p;
B.pick = a => a[Math.floor(Math.random() * a.length)];
B.pickW = (arr, w) => {
  const ws = arr.map(x => Math.max(0, typeof w === 'function' ? w(x) : (x.w ?? 1)));
  const t = ws.reduce((s, x) => s + x, 0);
  if (t <= 0) return B.pick(arr);
  let r = Math.random() * t;
  for (let i = 0; i < arr.length; i++) { r -= ws[i]; if (r <= 0) return arr[i]; }
  return arr[arr.length - 1];
};
B.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
B.clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
B.uid = () => Math.random().toString(36).slice(2, 10);
B.gauss = (m = 0, sd = 1) => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return m + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

// ---------- formatação ----------
B.fmt = n => {
  n = Math.round(n || 0);
  const neg = n < 0; let a = Math.abs(n), s;
  const big = (v, u) => (v >= 100 ? Math.round(v).toLocaleString('pt-BR') : v.toFixed(1).replace('.', ',').replace(',0', '')) + ' ' + u;
  if (a >= 1e12) s = big(a / 1e12, 'tri');
  else if (a >= 1e9) s = big(a / 1e9, 'bi');
  else if (a >= 1e7) s = (a / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + ' mi';
  else s = a.toLocaleString('pt-BR');
  return (neg ? '-' : '') + 'R$ ' + s;
};
// valor em reais de hoje (o ano em que a família começou: nominal ÷ inflação acumulada)
B.real = (v, G = B.G) => (v || 0) / ((G && G.cpi) || 1);
B.fmtReal = (v, G) => B.fmt(B.real(v, G));
// "≈ R$ X em valores de hoje", só quando a inflação acumulada já distorce o número (senão, string vazia)
B.hoje = (v, G = B.G) => ((G && G.cpi) || 1) >= 1.1 ? `≈ ${B.fmtReal(v, G)} em valores de hoje` : '';
B.num = n => Math.round(n).toLocaleString('pt-BR');
B.short = n => { n = Math.round(n); const a = Math.abs(n); if (a >= 1e12) return Math.round(n / 1e12).toLocaleString('pt-BR') + 'tri'; if (a >= 1e9) return (n / 1e9).toFixed(1).replace('.', ',').replace(/,0$/, '') + 'bi'; if (a >= 999500) return (n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + 'mi'; if (a >= 1e4) return (n / 1e3).toFixed(0) + 'mil'; return B.num(n); };
const colaReal = s => (s.indexOf('R$ ') < 0 ? s : s.replace(/R\$ (?=[\d-])(\S+)(?: (mi|bi|tri)\b)?/g, (m, n, u) => 'R$\u00a0' + n + (u ? '\u00a0' + u : ''))); // o valor não quebra no meio da linha
B.esc = s => colaReal(String(s ?? '')).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
B.cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
B.anos = n => n === 1 ? '1 ano' : n + ' anos';

// ---------- registros de conteúdo ----------
B.EVENTS = []; B.ev = d => { B.EVENTS.push(d); return d; };
B.ACHS = []; B.ach = d => { B.ACHS.push(d); return d; };
B.JOBS = []; B.job = d => { B.JOBS.push(d); return d; };
B.QUIZ = []; B.INTERVIEW = []; B.DRIVING = []; B.NEWS = [];
B.hooks = { year: [], newLife: [], death: [], afterYear: [] };
B.on = (k, fn, order = 50) => { B.hooks[k].push({ fn, order }); B.hooks[k].sort((a, b) => a.order - b.order); };
B.run = (k, ...a) => { for (const h of B.hooks[k]) { if (B.G && B.G.dead && (k === 'year' || k === 'afterYear') && !h.fn.afterDeath) break; try { h.fn(B.G, ...a); } catch (e) { console.error('hook', k, e); } } };

// ---------- estado ----------
B.G = null;
B.me = () => B.G.me;
B.age = () => B.G.me.age;
B.cash = () => B.G.money;
B.price = x => Math.round(x * (B.G ? B.G.cpi : 1));

B.STATS = { hap: 'Felicidade', hea: 'Saúde', int: 'Inteligência', look: 'Aparência' };
B.stat = (k, d) => {
  const G = B.G; if (!G || !d) return G ? (k === 'karma' ? G.karma : G.me[k]) : 0;
  if (k === 'karma') { G.karma = B.clamp(G.karma + d); return G.karma; }
  if (k === 'fame') return B.fame(d);
  const me = G.me;
  if (me[k] === undefined) return 0;
  // traços amortecem/amplificam
  if (k === 'hap' && d < 0 && B.trait('otimista')) d = Math.round(d * 0.7);
  if (k === 'hap' && d < 0 && B.trait('ansioso')) d = Math.round(d * 1.3);
  if (k === 'hea' && d < 0 && B.trait('atleta')) d = Math.round(d * 0.8);
  const old = me[k];
  me[k] = B.clamp(old + d);
  const real = me[k] - old;
  if (real) { G._deltas[k] = (G._deltas[k] || 0) + real; }
  return me[k];
};
B.setStat = (k, v) => { B.G.me[k] = B.clamp(v); };
// menor de idade não recebe bolada: a maior parte vai pra poupança da infância (entregue aos 18)
// o que fica na mão tem teto (antes, 25% de qualquer valor: herança de milhões deixava R$ 2,7 mi no bolso de um bebê)
B.money = d => { const G = B.G; d = Math.round(d);
  if (d > 0 && G.me && G.me.age < 18 && !B._kidRelease) { const th = B.price(G.me.age < 16 ? 500 : 5000); if (d > th) { const keep = Math.round(th + Math.min((d - th) * (G.me.age < 16 ? 0.25 : 0.5), B.price(G.me.age < 16 ? 2000 : 20000))); G.kidSave = (G.kidSave || 0) + (d - keep); G.kidSaveY = (G.kidSaveY || 0) + (d - keep); G.lifeEarned = (G.lifeEarned || 0) + (d - keep); d = keep; } } G.money += d; G._deltas.money = (G._deltas.money || 0) + d; if (d > 0) G.lifeEarned = (G.lifeEarned || 0) + d; return G.money; };
B.canPay = x => B.G.money >= x;
B.pay = x => { if (B.G.money < x) return false; B.money(-x); return true; };
B.karma = d => B.stat('karma', d);
B.fame = d => { const G = B.G; const f0 = Math.round(G.fame || 0); G.fame = B.clamp(Math.round(f0 + (d || 0))); const real = G.fame - f0; if (real) G._deltas.fame = (G._deltas.fame || 0) + real; return G.fame; }; // sempre inteira (antes: 'fama 23.1666…')
// público potencial de quem tem fama (fama 30 ≈ 16 mil · 50 ≈ 100 mil · 75 ≈ 1 mi · 97 ≈ 7,6 mi)
B.fameAudience = f => Math.round(1000 * Math.pow(10, (f || 0) / 25));
B.famousElsewhere = G => !!((G.career && (G.career.music || G.career.act || (G.career.fb && G.career.fb.stage === 'pro') || (G.career.pol && G.career.pol.office))) || (G.tube && G.tube.subs >= 1e5) || G.royal || (G.flags && G.flags.bbbWin));
// rico (patrimônio acima de ~R$ 2 mi de hoje) e astro (famoso de verdade): perrengue de quitinete e currículo não combina com eles
B.rico = (G = B.G) => !!G && (B.netWorth ? B.netWorth(G) : G.money) / (G.cpi || 1) > 2e6;
B.astro = (G = B.G) => { if (!G) return false; const c = G.career || {}; return (G.fame || 0) >= 60 || !!G.royal || !!(c.fb && c.fb.stage === 'pro' && c.fb.tier >= 2) || !!(c.act && c.act.lvl >= 3) || !!(c.music && !c.music.kid && c.music.fans >= 1e6) || !!(G.tube && G.tube.subs >= 1e6) || !!(c.pol && ['governador', 'senador', 'presidente'].includes(c.pol.office)); };
B.comum = (G = B.G) => !B.rico(G) && !B.astro(G); // use na cond de eventos de perrengue
// emprego de escritório (para piadas de reunião, home office, impressora...)
B.officeJob = (G = B.G) => { const j = G && G.job; if (!j || j.custom) return false; const d = B.jobDef(j.id); return !!d && /Escritório|Finanças|Tecnologia|Jurídico|Comunicação|Educação|Serviço público|Ciência|Engenharia/.test(d.cat || ''); };
B.FOLLOW_CAP = 5e8;
B.followers = d => { const G = B.G; const f0 = Math.min(G.followers || 0, B.FOLLOW_CAP); if (d > 0) d *= Math.max(0, 1 - f0 / B.FOLLOW_CAP); G.followers = B.clamp(Math.round(f0 + d), 0, B.FOLLOW_CAP); return G.followers; };

B.flag = k => B.G.flags[k];
B.setFlag = (k, v = true) => { B.G.flags[k] = v; return v; };
B.incFlag = (k, d = 1) => { B.G.flags[k] = (B.G.flags[k] || 0) + d; return B.G.flags[k]; };
B.trait = id => B.G && B.G.me.traits && B.G.me.traits.includes(id);

// ações limitadas por ano
B.limit = (id, n = 1) => { const y = B.G.yr; y.acts[id] = (y.acts[id] || 0); if (y.acts[id] >= n) return false; y.acts[id]++; return true; };
B.used = id => B.G.yr.acts[id] || 0;
// fôlego do ano: ações GRANDES de carreira (show, lançamento, teste de elenco, missão, vídeo, campanha, abrir negócio...)
// dividem um orçamento anual. Uso: const cheio = B.bigFull(); if (cheio) return cheio; ...(limite do sistema)...; B.bigUse();
B.BIG_MAX = 8;
B.bigFull = () => B.used('grande') >= B.BIG_MAX ? { t: `Seu ano já está lotado: foram ${B.BIG_MAX} compromissos grandes e até sua agenda pediu férias. Ano que vem tem mais!`, icon: '🗓️' } : null;
B.bigUse = () => { const y = B.G.yr; y.acts.grande = (y.acts.grande || 0) + 1; };

// ---------- registro de vida (log) ----------
B.log = (t, c = '') => {
  const G = B.G; if (!G) return;
  let blk = G.log[G.log.length - 1];
  if (!blk || blk.age !== G.me.age) { blk = { age: G.me.age, year: G.year, items: [] }; G.log.push(blk); }
  // o relato de uma escolha fatal chega depois do óbito: entra antes dele, para a morte fechar o ano
  const fim = blk.items[blk.items.length - 1];
  if (G.dead && fim && /^Você morreu aos /.test(fim.t)) blk.items.splice(-1, 0, { t, c }); else blk.items.push({ t, c });
  if (B.ui && B.ui.onLog) B.ui.onLog(t, c);
};
// linha de cor (enchimento): B.cor({ k: assunto, p: peso 1 a 3, fn: G => texto | { t, c } | nada }). Aqui ela sai na hora;
// no diário enxuto (js/sys/diario.js) espera o fim do ano e só sai se sobrar espaço. O efeito, se houver, vai dentro de fn.
B.cor = d => { const r = d.fn(B.G); if (r) { if (typeof r === 'string') B.log(r); else B.log(r.t, r.c || ''); } return true; };
B.enxuto = () => !!(B.diario && B.diario.enxuto());
// momento marcante; pid liga o momento a uma pessoa (para atualizar se ela for renomeada)
B.memory = (t, icon = '⭐', pid) => {
  const G = B.G; if (!G || !G.moments) return;
  if (G.moments.slice(-8).some(m => m.t === t)) return; // nada de momento repetido em sequência
  const m = { age: G.me.age, year: G.year, t, icon }; if (pid) m.pid = pid;
  G.moments.push(m);
};
// renomeia uma pessoa e atualiza os momentos ligados a ela
B.renameNpc = (p, name) => {
  const old = p.first; p.first = name;
  if (old && old !== name && B.G) for (const m of B.G.moments) if (m.pid === p.id) m.t = m.t.split(old).join(name);
  return old;
};

// ---------- gênero e nomes ----------
B.g = (m, f) => B.G.me.g === 'f' ? f : m;
B.gp = (p, m, f) => p && p.g === 'f' ? f : m;
B.o = p => (p || B.G.me).g === 'f' ? 'a' : 'o';
// plural de 'você + p': feminino só quando as duas são mulheres ("vocês estão noivas", "as duas", "juntas")
B.gpar = (p, m, f) => (B.G && B.G.me && B.G.me.g === 'f' && p && p.g === 'f') ? f : m;
// nomes com '(a)', 'ão(ã)', 'ês(a)' e 'Papai/Mamãe' resolvidos pelo gênero do jogador (conquistas na vida atual)
B.gx = s => String(s || '').replace(/(\p{L}+)ão\(ã\)/gu, (m, a) => a + B.g('ão', 'ã')).replace(/(\p{L}+)ês\(a\)/gu, (m, a) => a + B.g('ês', 'esa')).replace(/(\p{L}+)o\(a\)/gu, (m, a) => a + B.g('o', 'a')).replace(/(\p{L}+)r\(a\)/gu, (m, a) => a + B.g('r', 'ra')).replace(/(\p{L}+)\(a\)/gu, (m, a) => a + B.g('', 'a')).replace(/(\p{L}+)\/(\p{L}+)/gu, (m, a, b) => B.g(a, b));
B.name = p => p.first + (p.last ? ' ' + p.last : '');
B.first = p => p.first;

// ---------- NPCs ----------
B.REL = {
  mae: 'Mãe', pai: 'Pai', irmao: 'Irmã(o)', avo: 'Avó(ô)', tio: 'Tia(o)', primo: 'Prima(o)',
  amigo: 'Amiga(o)', melhoramigo: 'Melhor amiga(o)', namorado: 'Namorada(o)', noivo: 'Noiva(o)', conjuge: 'Esposa(o)',
  ex: 'Ex', filho: 'Filha(o)', neto: 'Neta(o)', colega: 'Colega', chefe: 'Chefe', inimigo: 'Inimiga(o)', amante: 'Amante',
  pet: 'Pet', padrasto: 'Padrasto/Madrasta', enteado: 'Enteada(o)', conhecido: 'Conhecida(o)', sogro: 'Sogra(o)'
};
B.relName = p => {
  const g = p.g === 'f';
  const m = {
    mae: 'Mãe', pai: 'Pai', irmao: g ? 'Irmã' : 'Irmão', avo: g ? 'Avó' : 'Avô', tio: g ? 'Tia' : 'Tio', primo: g ? 'Prima' : 'Primo',
    amigo: g ? 'Amiga' : 'Amigo', melhoramigo: g ? 'Melhor amiga' : 'Melhor amigo', namorado: g ? 'Namorada' : 'Namorado',
    noivo: g ? 'Noiva' : 'Noivo', conjuge: g ? 'Esposa' : 'Marido', ex: g ? 'Ex-namorada' : 'Ex-namorado', filho: g ? 'Filha' : 'Filho',
    neto: g ? 'Neta' : 'Neto', colega: 'Colega', chefe: g ? 'Chefe' : 'Chefe', inimigo: g ? 'Inimiga' : 'Inimigo', amante: 'Amante',
    pet: g ? ({ Gato: 'Gata', Cachorro: 'Cachorra', Coelho: 'Coelha', Porco: 'Porca', Macaco: 'Macaca', Pato: 'Pata', Galo: 'Galinha', Bode: 'Cabra', Cavalo: 'Égua', Hamster: 'Hamster', Papagaio: 'Papagaia', Tigre: 'Tigresa', Carneiro: 'Ovelha' }[p.species] || p.species || 'Pet') : (p.species || 'Pet'), padrasto: g ? 'Madrasta' : 'Padrasto', enteado: g ? 'Enteada' : 'Enteado', conhecido: g ? 'Conhecida' : 'Conhecido',
    sogro: g ? 'Sogra' : 'Sogro', excon: g ? 'Ex-esposa' : 'Ex-marido', sobrinho: g ? 'Sobrinha' : 'Sobrinho', cunhado: g ? 'Cunhada' : 'Cunhado'
  };
  return m[p.rel] || p.rel;
};
// pares românticos sempre com idade compatível: dois adultos, ou dois adolescentes com idade próxima
const ROMANCE = ['namorado', 'noivo', 'conjuge', 'amante'];
B.romanceAge = (want) => { const a = B.G && B.G.me ? B.G.me.age : 18; const v = want == null ? a : want; return a >= 18 ? Math.max(18, v) : B.clamp(v, Math.max(13, a - 2), Math.min(17, a + 2)); };
B.away = () => !!(B.G && B.G.space && B.G.space.away);
// nomes já usados na família (vivos e falecidos), o seu, os amigos e colegas vivos e a turma de amigos (G.am): gente nova não repete
const FAM_RELS = new Set(['mae', 'pai', 'irmao', 'avo', 'tio', 'primo', 'filho', 'neto', 'sobrinho', 'conjuge', 'noivo', 'namorado', 'padrasto', 'enteado', 'sogro', 'cunhado', 'genro', 'excon']);
B.takenNames = todos => {
  const G = B.G, s = new Set(); if (!G) return s;
  if (G.me) s.add(G.me.first);
  const turma = new Set(G.am && Array.isArray(G.am.ids) ? G.am.ids : []);
  for (const p of G.npcs || []) if (p && p.rel !== 'pet' && (todos || FAM_RELS.has(p.rel) || p.alive || turma.has(p.id))) s.add(p.first);
  // quem mora ao lado, na cidade ou no sítio, também já tem dono de nome
  const hm = G.hm, si = G.si;
  if (hm && hm.nb && hm.nb.first) s.add(hm.nb.first);
  if (si) { for (const v of [si.vz, si.ex && si.ex.vz, si.ex && si.ex.nw]) if (v && v.n) s.add(v.n); }
  // todos: também quem já morreu, os vizinhos de antes e a gente da rua (js/sys/bairro.js)
  if (todos) {
    for (const n of (hm && hm.nms) || []) s.add(n);
    for (const p of (G.oc && Array.isArray(G.oc.p) && G.oc.p) || []) if (p && p.n) s.add(p.n);
    for (const r of (G.bz && Array.isArray(G.bz.r) && G.bz.r) || []) for (const h of r.h || []) if (h && h.p) { s.add(h.p[0]); if (h.q) s.add(h.q[0]); }
  }
  return s;
};
B.freshName = (g, c) => { const t = B.takenNames(1), t2 = B.takenNames(); let n; for (let i = 0; i < 26; i++) { n = B.firstName(g, c); if (!(i < 16 ? t : t2).has(n) && !(B.G && B.G.me && B.homonimo(n, B.G.me.last))) break; } return n; };
B.newNpc = (o = {}) => {
  if (ROMANCE.includes(o.rel)) o = Object.assign({}, o, { age: B.romanceAge(o.age) });
  if (!o.first && o.rel !== 'pet' && B.firstName && B.G) { const g = o.g || (B.chance(0.5) ? 'm' : 'f'); o = Object.assign({}, o, { g, first: B.freshName(g, o.country || B.G.country || 'BR') }); }
  const p = B.person(o);
  if (ROMANCE.includes(o.rel) && !o.last && B.lastName && B.G.me) for (let i = 0; i < 4 && p.last === B.G.me.last; i++) p.last = B.lastName(o.country || B.G.country || 'BR'); // par com o seu sobrenome parece parente
  if (p.cpiAt == null) p.cpiAt = B.G.cpi || 1;
  B.G.npcs.push(p);
  return p;
};
// dinheiro de NPC fica na base do cpiAt dele (B.onNpcDeath corrige pela inflação): valor corrente entra convertido
B.npcCash = (p, v, cpi) => { if (p) p.money = Math.round((p.money || 0) + v * (p.cpiAt || 1) / (cpi || (B.G && B.G.cpi) || 1)); return p; };
B.npcs = kinds => {
  const ks = kinds == null ? null : [].concat(kinds);
  return B.G.npcs.filter(p => p.alive && (!ks || ks.includes(p.rel)));
};
B.allNpcs = kinds => { const ks = [].concat(kinds); return B.G.npcs.filter(p => ks.includes(p.rel)); };
B.npc = id => B.G.npcs.find(p => p.id === id);
B.partner = () => B.G.npcs.find(p => p.alive && ['namorado', 'noivo', 'conjuge'].includes(p.rel));
B.spouse = () => B.G.npcs.find(p => p.alive && p.rel === 'conjuge');
B.parents = () => B.npcs(['mae', 'pai']);
// quem cuida e paga as contas de quem é menor, com o verbo certo: B.quemCria('paga', 'pagam') → "sua mãe paga", "seus pais pagam"
B.quemCria = (um, varios) => { const L = B.parents().filter(p => !p.away); return L.length > 1 ? 'seus pais ' + varios : (L.length ? (L[0].g === 'f' ? 'sua mãe ' : 'seu pai ') : 'quem cuida de você ') + um; };
// mora na mesma casa que esse pai ou essa mãe (com eles, ou eles com você): nada de ligar, mandar foto "do que você perde" ou se mudar
B.moraCom = p => {
  const G = B.G; if (!G || !p || G.prison) return false;
  try {
    const H = B.sys && B.sys.home, r = G.cu && G.cu.p && G.cu.p[p.id];
    return !!((r && r.pl === 'casa') || (H && H.where && H.where(G) === 'pais' && p.rel !== 'padrasto'));
  } catch (e) { return false; }
};
B.kids = () => B.npcs('filho');
B.friends = () => B.npcs(['amigo', 'melhoramigo']);
// mora perto? (a turma que ficou na cidade antiga e o amigo que se mudou aparecem por telefone, não na mesa do bar)
B.perto = p => { const s = B.G.am; return !p.away && !(p.cdOnde && p.cdOnde !== B.G.city) && !(s && s.ids && ((s.lg && s.lg[p.id]) || (s.cid && (s.cid !== B.G.city || (s.ct && s.ct !== B.G.country)) && s.ids.includes(p.id)))); };
B.bond = (p, d) => { if (!p) return 0; p.bond = B.clamp((p.bond ?? 50) + d); return p.bond; };
B.killNpc = (p, cause = 'causas naturais') => {
  if (!p || !p.alive) return;
  p.alive = false; p.deathAge = p.age; p.deathYear = B.G && B.G.year; p.cause = cause;
  const close = ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'melhoramigo', 'namorado', 'noivo', 'pet', 'avo'].includes(p.rel);
  if (close) { B.stat('hap', -B.rand(10, 25)); B.memory(`${B.relName(p)} ${B.first(p)} faleceu`, '🕯️'); }
  B.log(`${B.relName(p)} ${B.name(p)} faleceu aos ${B.anos(p.age)} (${cause}).`, 'bad');
  if (B.onNpcDeath) B.onNpcDeath(p, cause);
};

// ---------- doenças ----------
B.DISEASES = {};
B.disease = id => {
  const G = B.G, d = B.DISEASES[id];
  if (!d || G.dis.find(x => x.id === id)) return false;
  G.dis.push({ id, yrs: 0 });
  B.log(`Você foi diagnosticad${B.o()} com ${d.name}.`, 'bad');
  B.stat('hap', -B.rand(3, 8));
  return true;
};
B.hasDisease = id => B.G.dis.some(x => x.id === id);
B.cure = id => { const G = B.G; const i = G.dis.findIndex(x => x.id === id); if (i < 0) return false; G.dis.splice(i, 1); (G.dh = G.dh || {})[id] = G.year; return true; };

// ---------- itens / pets ----------
B.addItem = o => {
  const it = Object.assign({ uid: B.uid(), kind: 'item', name: 'Item', icon: '📦', value: 0, cond: 100, bought: B.G.me.age, price: o.value || 0 }, o);
  B.G.assets.push(it);
  return it;
};
B.addPet = (o = {}) => {
  const sp = o.species || 'Cachorro';
  const g = o.g || (B.chance(0.5) ? 'm' : 'f');
  let nm = o.name;
  if (!nm) { const fem = new Set(B.PETNAMES_F || []), msc = new Set(B.PETNAMES_M || []); const used = new Set((B.G ? B.G.npcs : []).filter(x => x.rel === 'pet' || x.species).map(x => x.first)); const pool0 = B.PETNAMES.filter(n => g === 'f' ? !msc.has(n) : !fem.has(n)), pool = pool0.filter(n => !used.has(n)); nm = B.pick(pool.length ? pool : pool0.length ? pool0 : B.PETNAMES); }
  const p = B.newNpc({ rel: 'pet', age: o.age ?? B.rand(0, 4), g, first: nm, last: '', bond: o.bond ?? 70 });
  p.species = sp; p.icon = o.icon || ({ Cachorro: '🐶', Gato: '🐱', Coelho: '🐰', Papagaio: '🦜', Hamster: '🐹', Peixe: '🐠', Tartaruga: '🐢', Cobra: '🐍', Cavalo: '🐴', Porco: '🐷', Tigre: '🐯', Jacaré: '🐊', Macaco: '🐒', Galinha: '🐔', Bode: '🐐', Pavão: '🦚', Pato: '🦆', Carneiro: '🐑', Capivara: '🦫' }[sp] || '🐾');
  p.maxAge = o.maxAge || ({ Hamster: 3, Peixe: 5, Coelho: 10, Cachorro: 14, Gato: 16, Papagaio: 50, Tartaruga: 80, Cobra: 20, Cavalo: 28, Porco: 15, Tigre: 20, Jacaré: 60, Macaco: 30, Galinha: 8, Bode: 15, Pavão: 20, Pato: 10, Carneiro: 12, Capivara: 10 }[sp] || 15);
  return p;
};

// ---------- trabalho / escola (consultas) ----------
B.jobDef = id => B.JOBS.find(j => j.id === id);
const FEM_EX = new Set('ceo cfo cto cabo modelo sargento ubobo piloto copiloto júnior sênior junior senior maior menor superior todo membro major salva-vidas construção exército'.split(' '));
const FEM_SP = { ator: 'atriz', juiz: 'juíza', 'garçom': 'garçonete', imperador: 'imperatriz', rapaz: 'moça', peão: 'peoa', mordomo: 'governanta', patriarca: 'matriarca', rei: 'rainha', mestre: 'mestra' };
B.femWord = w => { const lw = w.toLowerCase(); if (FEM_EX.has(lw) || w.length < 3) return w; let r = FEM_SP[lw]; if (!r) { if (/ão$/.test(lw)) r = lw.replace(/ão$/, 'ã'); else if (/or$/.test(lw)) r = lw + 'a'; else if (/o$/.test(lw)) r = lw.slice(0, -1) + 'a'; else if (/ês$/.test(lw)) r = lw.replace(/ês$/, 'esa'); else return w; } return w[0] !== w[0].toLowerCase() ? r[0].toUpperCase() + r.slice(1) : r; };
B.fem = t => { let stop = false; return String(t).split(' ').map(p => { if (stop) return p; if (/^(de|da|do|das|dos|em|no|na|com|e|para|pra|a|ao|que|quem|como|mais)$/i.test(p) || /^[("“]/.test(p)) { stop = true; return p; } return p.split('-').map(B.femWord).join('-'); }).join(' '); };
B.jt = t => B.G && B.G.me && B.G.me.g === 'f' ? B.fem(t) : t;
B.hasJob = () => !!B.G.job;
// "no Rio de Janeiro", "do Recife", "para o Porto"; o resto é "em/de/para"
const CID_O = { 'Rio de Janeiro': 1, Recife: 1, Porto: 1, Cairo: 1 };
B.emCid = c => (CID_O[c] ? 'no ' : 'em ') + c;
B.deCid = c => (CID_O[c] ? 'do ' : 'de ') + c;
B.praCid = c => (CID_O[c] ? 'para o ' : 'para ') + c;
// emprego com chefe, colega e RH: quem trabalha por conta própria não tem
B.temFirma = (G = B.G) => !!(G && G.job) && !(B.sys.emprego && B.sys.emprego.aut && B.sys.emprego.aut(G));
B.jobTitle = () => { const j = B.G.job; if (!j) return null; if (j.custom) return j.custom; const d = B.jobDef(j.id); return d ? B.jt(d.ladder[Math.min(j.lvl, d.ladder.length - 1)][0]) : '—'; };
B.inSchool = () => ['creche', 'fund', 'medio', 'facul', 'pos', 'tecnico'].includes(B.G.edu.stage);
B.eduLevel = () => B.G.edu.level || 0; // 0 nada,1 fund,2 medio,3 tecnico,4 facul,5 mestrado,6 doutorado
B.inPrison = () => !!B.G.prison;

// ---------- popups ----------
// def: {icon,title,text,choices:[{t,fx,cls,sub,cond}],fx}
B.popup = def => { if (B.G.dead && !def.afterDeath) return; B.G._queue.push(def); if (B.ui && B.ui.pump) B.ui.pump(); };
B.notify = (title, text, icon = '📣') => B.popup({ icon, title, text, choices: [{ t: 'OK' }] });
// popup opcional de sistemas: respeita um limite por ano para não inundar o jogador
B.softPop = def => { const G = B.G; if (!G || G.dead || G._queue.length >= 3) return false; G.yr.pops = (G.yr.pops || 0) + 1; if (G.yr.pops > 4) return false; B.popup(def); return true; };

// ---------- extensões (pacotes) ----------
// B.addMenu(onde, { id, order?, min?, max?, prison?, top?, cond?(G, arg), item(G, arg) => item | [items] | null })
// top: true insere antes do primeiro cabeçalho de seção da tela (em vez de no fim)
// onde: acts, fun, crazy, mind, bets, career, assets, people, person (arg = NPC), menu, me, cfg, health, crime, social, bank
// organização (js/sys/menus.js): grupo?: 'gente' | 'passa' | 'papel' | 'ladob' escolhe a seção em Ações; um item pode levar busca: 'palavras extras' para a lupa
B.MENU = {};
B.addMenu = (where, def) => { (B.MENU[where] = B.MENU[where] || []).push(def); return def; };
const AWAY_W = ['acts', 'fun', 'crazy', 'mind', 'bets', 'assets', 'crime', 'career', 'people', 'person'];
const SPACE_OK = new Set(['as_peb', 'zap', 'daily', 'px_stats', 'px_clips']);
B.menuItems = (where, arg, pos) => {
  const G = B.G, out = [];
  if (!G || !G.me) return out;
  const list = (B.MENU[where] || []).slice().sort((a, b) => (a.order ?? 50) - (b.order ?? 50));
  for (const d of list) {
    try {
      if ((d.top ? 'top' : 'end') !== (pos || 'end')) continue;
      if (G.prison && !d.prison) continue;
      if (G.space && G.space.away && AWAY_W.includes(where) && !d.space && !SPACE_OK.has(d.id)) continue; // longe da Terra
      if (!G.prison && d.prison === 'only') continue;
      const a = G.me.age;
      if (d.min != null && a < d.min) continue;
      if (where === 'person' && (a < 3 || (a < 6 && d.min == null))) continue; // bebês e crianças pequenas: só o básico
      if (d.max != null && a > d.max) continue;
      if (d.cond && !d.cond(G, arg)) continue;
      const r = d.item(G, arg);
      if (r) for (const it of [].concat(r)) if (it) { it._m = d.id; it._g = d.grupo; out.push(it); }
    } catch (e) { console.error('menu', where, d.id, e); }
  }
  return out;
};
B.css = s => { if (typeof document === 'undefined' || !document.head) return; const st = document.createElement('style'); st.textContent = s; document.head.appendChild(st); };
B.MODES = [];  // modos de vida na criação: { id, icon, n, d }  → G.mode = id (veja hook newLife)
B.DEATH = [];  // extras na tela de morte: { id, order?, html(G) => string, mount?(root, G) }
B.TITLE = [];  // botões extras na tela inicial: { id, icon, t, fn }

// ---------- morte / prisão ----------
B.die = (cause = 'causas naturais') => {
  const G = B.G; if (G.dead) return;
  G.dead = { cause, age: G.me.age, year: G.year };
  G._queue = []; // nada de popup depois da morte
  B.log(`Você morreu aos ${B.anos(G.me.age)}. Causa: ${cause === 'causas naturais' ? 'morte natural' : cause}.`, 'bad big');
};
B.jail = (years, crime) => { if (B.sys && B.sys.crime) return B.sys.crime.imprison(years, crime); };

// ---------- conquistas ----------
B.achieve = id => { if (B.sys && B.sys.ach) B.sys.ach.unlock(id); };

// assinatura barata do estado: detecta se uma ação mudou algo
B.sig = () => {
  const G = B.G; if (!G) return '';
  const m = G.me; let b = 0, s = 0;
  for (const p of G.npcs) b += (p.bond || 0) + (p.alive ? 1 : 0) + p.rel.length + (p.first || '').length;
  for (const k in G.skills) s += G.skills[k];
  return [Math.round(G.money), m.hap, m.hea, m.int, m.look, m.first, G.karma, G.fame, G.followers, G.npcs.length, b, G.assets.length, G.job ? G.job.id + G.job.lvl + G.job.perf + '/' + (G.job.raise || 0) : '', JSON.stringify(G.career || {}).length, G.edu.stage, G.edu.grade, G.dis.length, !!G.prison, Object.keys(G.flags).length, s, G.dead ? 1 : 0, (G.biz || []).length, G.home, G.rent ? 1 : 0, G.country].join('|');
};

// ---------- som / vibração (preenchido em ui) ----------
B.sfx = () => {};
B.confetti = () => {};

// ---------- persistência ----------
const SAVE = 'bobolife.save.v1', META = 'bobolife.meta.v1';
// navegador sem espaço (ou que bloqueia o armazenamento): o que não coube fica aqui, e a vida segue inteira enquanto a página estiver aberta
const naMemoria = {};
B.store = {
  get(k, def) { try { const v = naMemoria[k] || localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(k, v) { let s; try { s = JSON.stringify(v); localStorage.setItem(k, s); delete naMemoria[k]; return true; } catch (e) { if (s) naMemoria[k] = s; return false; } },
  del(k) { delete naMemoria[k]; try { localStorage.removeItem(k); } catch (e) { } }
};
B.meta = B.store.get(META, null) || { ach: {}, cemetery: [], settings: { sound: true, ai: false, fast: false }, lives: 0, dynasty: null };
B.meta.settings = Object.assign({ sound: true, ai: false, fast: false, vibrate: true }, B.meta.settings);
B.saveMeta = () => { const ok = B.store.set(META, B.meta); if (!ok && !B.semEspaco && B.ui && B.ui.avisaEspaco) B.ui.avisaEspaco('cheio'); return ok; };
// a fila de popups vai como dados (id do evento + NPCs por id) e é reconstruída ao carregar (B.restoreQueue)
B.save = () => {
  if (!B.G) return; const s = Object.assign({}, B.G); s._queue = []; s._pending = B.packQueue && !B.G.dead ? B.packQueue(B.G) : [];
  let como = B.store.set(SAVE, s) ? '' : 'cheio';
  // não coube: guarda a mesma vida com o diário resumido; nem assim? fica na memória e a tela avisa (js/ui.js)
  if (como && s.log) {
    const curto = n => s.log.length > n + 1 && B.store.set(SAVE, Object.assign({}, s, { log: s.log.slice(0, 1).concat(s.log.slice(-n)) }));
    if (curto(45) || curto(12)) como = 'resumo'; else B.store.set(SAVE, s);
  }
  if (como !== B.semEspaco) { const antes = B.semEspaco; B.semEspaco = como; if (B.ui && B.ui.avisaEspaco) B.ui.avisaEspaco(como, antes); }
};
B.semEspaco = ''; // '' tudo certo · 'resumo' diário encurtado no aparelho · 'cheio' só na memória
B.loadSave = () => B.store.get(SAVE, null);
B.clearSave = () => B.store.del(SAVE);

// ---------- abertura ----------
// O jogo tem perto de duzentos arquivos. O index.html roda na hora só a primeira onda (tela inicial e criar personagem). O resto fica no
// <template id="resto"> e chega por aqui: baixa em segundo plano e roda na ordem da lista, porque pacote embrulha função de pacote.
// Até o último arquivo rodar, o toque num botão que precisa do jogo inteiro fica guardado e é atendido no fim: nenhuma vida nasce nem continua pela metade.
let inteiro = true; const depois = [];
B.quando = fn => { if (inteiro) fn(); else depois.push(fn); }; // roda fn com o jogo inteiro carregado (na hora, se já estiver)
if (typeof document !== 'undefined' && document.documentElement) {
  // as fontes chegam por fora da fila: com o link comum no index.html, a tela ficava em branco esperando o Google
  const pre = document.querySelector('link[rel=preload][as=style]');
  if (pre) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = pre.href; document.head.appendChild(l); }
  B.css(`.abrindo #titleStats{font-size:0%;margin-bottom:13px}.abrindo #titleStats::before{content:attr(data-a);font-size:13px}
.abrindo .btn.vez{animation:abre .5s ease-in-out infinite alternate}`);
  const raiz = document.documentElement, el = id => document.getElementById(id), ct = el('btnContinue'), sv = B.loadSave();
  if (ct && sv && !sv.dead) ct.hidden = false;
  raiz.classList.add('abrindo'); inteiro = false;

  // o toque de quem foi rápido. "Nova vida" abre já, menos quando há uma vida em andamento para perder
  let quer = null, boto = false, frase = 'Abrindo o jogo…';
  const ja = b => { if (!boto || b.id !== 'btnNew') return false; const s = B.loadSave(); return !s || !!s.dead; };
  const solta = () => { if (quer) quer.classList.remove('vez'); quer = null; };
  const mostra = () => { const p = el('titleStats'); if (p) p.dataset.a = frase; if (quer && quer.id === 'crGo') quer.textContent = /^Abrindo/.test(frase) ? frase.replace('Abrindo o jogo', 'Arrumando o berço') : 'Esperando a internet…'; };
  const pega = e => {
    const b = e.target.closest && e.target.closest('.title-btns button,#crGo,#crFace'); if (!b) return;
    solta(); if (ja(b)) return;
    e.stopImmediatePropagation(); e.preventDefault(); quer = b; b.classList.add('vez'); mostra();
  };
  document.addEventListener('click', pega, true); mostra();
  B.abriu = () => { boto = true; const b = quer; if (b && ja(b)) { solta(); b.click(); } }; // js/main.js chama quando a tela inicial responde

  // para quem roda na segunda onda a página "ainda está carregando": o que espera DOMContentLoaded espera o último arquivo, como nos <script> comuns
  const fila = [], ouve = document.addEventListener;
  const fim = () => {
    inteiro = true; delete document.readyState; delete document.addEventListener;
    for (const f of fila.concat(depois)) try { f.call(document, new Event('DOMContentLoaded')); } catch (e) { console.error('abertura', e); }
    raiz.classList.remove('abrindo'); document.removeEventListener('click', pega, true);
    refaz();
    const b = quer && el(quer.id); solta(); if (b && !b.hidden && b.offsetParent) { b.classList.remove('vez'); b.click(); }
  };
  // a tela que estava aberta ganha o que os pacotes trouxeram, sem trocar a cara sorteada nem fechar o teclado de quem está digitando o nome
  const refaz = () => {
    const S = B.screens, cur = B.ui && B.ui.cur; if (!S) return;
    if (cur === 'title') {
      const av = el('titleAv'), tg = document.querySelector('#scr-title .tag'), a = av.innerHTML, t = tg.textContent; S.title(); tg.textContent = t; if (!B.loadSave()) av.innerHTML = a;
    } else if (cur === 'create') {
      const f = document.activeElement, cb = el('createBody');
      if (f && cb.contains(f) && /^(INPUT|SELECT)$/.test(f.tagName) && !(quer && quer.id === 'crGo')) return void cb.addEventListener('focusout', () => setTimeout(refaz, 300), { once: true });
      const y = cb.scrollTop; S.create(); cb.scrollTop = y;
    }
  };
  const carrega = () => {
    const t = el('resto'), L = t ? [...t.content.querySelectorAll('script[src]')].map(s => s.getAttribute('src')) : [], n = L.length;
    if (!n) return void setTimeout(fim);
    Object.defineProperty(document, 'readyState', { configurable: true, get: () => 'loading' });
    document.addEventListener = function (q, f) { if (q === 'DOMContentLoaded') fila.push(f); else ouve.apply(document, arguments); };
    const rl = document.createElement('link').relList, sabe = rl && rl.supports && rl.supports('preload');
    const veio = sabe ? [] : L.slice(), vez = []; // de cada arquivo: o endereço que chegou e quantas vezes foi pedido. Navegador velho, sem preload, roda direto, sem segunda chance
    let i = 0, j = 0, vieram = 0, falhas = 0, sonda = -1, racha = false, chegou = Date.now(), pediu = chegou;
    const diz = () => {
      frase = racha ? 'Um pedaço do jogo se perdeu no caminho. Recarregue a página.' : navigator.onLine === false ? 'A internet sumiu. Quando ela voltar, eu continuo.'
        : vez[i] > 5 ? 'Falta um pedaço do jogo. Continuo tentando; se a internet estiver boa, recarregue a página.' : falhas > 1 || Date.now() - chegou > 12000 ? 'A internet está devagar. Continuo tentando.'
          : `Abrindo o jogo… ${Math.floor(99 * vieram / n)}%`; mostra();
    };
    // baixa sem rodar; o que falha é pedido de novo, cada vez com mais calma (com ?r= porque o navegador não pede duas vezes o endereço que já falhou)
    const pede = k => {
      const v = vez[k] = (vez[k] || 0) + 1, l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = L[k] + (v > 1 ? '?r=' + v : '');
      l.onload = () => { if (veio[k]) return; veio[k] = l.href; vieram++; chegou = pediu = Date.now(); falhas = 0; if (k === sonda) { sonda = -1; faltam(); } anda(); };
      l.onerror = () => { l.remove(); if (veio[k]) return; falhas++; setTimeout(() => { if (!veio[k] && vez[k] === v) pede(k); }, Math.min(8000, 500 * 2 ** v)); };
      document.head.appendChild(l);
    };
    const faltam = () => { for (let k = i; k < j; k++) if (!veio[k]) pede(k); };
    // só entra na fila de rodar quem já chegou e não tem buraco na frente (async = false: rodam na ordem)
    const anda = () => {
      while (veio[i]) {
        const s = document.createElement('script'), k = i++; s.src = veio[k]; s.async = false;
        s.onload = () => { if (k === n - 1 && !racha) { clearInterval(vigia); fim(); } };
        s.onerror = () => { racha = true; };
        document.body.appendChild(s);
      }
      if (j < i) j = i;
      while (j < n && j < i + Math.min(8 + vieram, 40)) pede(j++); // começa com poucos por vez (o primeiro chega logo) e vai abrindo a mão
    };
    // por relógio, porque redesenhar a cada arquivo custava 1 s num celular simples. Vinte segundos sem chegar nada: pede de novo só o que trava a fila; se ele vier, os outros também tinham morrido
    const vigia = setInterval(() => { diz(); if (i < n && Date.now() - pediu > 20000) { pediu = Date.now(); pede(sonda = i); } }, 400);
    window.addEventListener('online', () => { if (!inteiro) faltam(); });
    anda();
  };
  document.addEventListener('DOMContentLoaded', carrega);
}

})();
