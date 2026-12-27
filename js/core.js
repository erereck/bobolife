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
// ponto de milhar feito à mão: a primeira chamada de toLocaleString segurava o Nascer por até 0,2 s em celular fraco
const mil = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
B.fmt = n => {
  n = Math.round(n || 0);
  const neg = n < 0; let a = Math.abs(n), s;
  const big = (v, u) => (v >= 100 ? Math.round(v).toLocaleString('pt-BR') : v.toFixed(1).replace('.', ',').replace(',0', '')) + ' ' + u;
  if (a >= 1e12) s = big(a / 1e12, 'tri');
  else if (a >= 1e9) s = big(a / 1e9, 'bi');
  else if (a >= 1e7) s = (a / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + ' mi';
  else s = mil(a);
  return (neg ? '-' : '') + 'R$ ' + s;
};
// valor em reais de hoje (o ano em que a família começou: nominal ÷ inflação acumulada)
B.real = (v, G = B.G) => (v || 0) / ((G && G.cpi) || 1);
B.fmtReal = (v, G) => B.fmt(B.real(v, G));
// "≈ R$ X em valores de hoje", só quando a inflação acumulada já distorce o número (senão, string vazia)
B.hoje = (v, G = B.G) => ((G && G.cpi) || 1) >= 1.1 ? `≈ ${B.fmtReal(v, G)} em valores de hoje` : '';
B.num = n => { n = Math.round(n); return Math.abs(n) < 1e15 ? mil(n) : n.toLocaleString('pt-BR'); };
B.short = n => { n = Math.round(n); const a = Math.abs(n); if (a >= 1e12) return Math.round(n / 1e12).toLocaleString('pt-BR') + 'tri'; if (a >= 1e9) return (n / 1e9).toFixed(1).replace('.', ',').replace(/,0$/, '') + 'bi'; if (a >= 999500) return (n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + 'mi'; if (a >= 1e4) return (n / 1e3).toFixed(0) + 'mil'; return B.num(n); };
const colaReal = B.cola = s => (typeof s !== 'string' || s.indexOf('R$ ') < 0 ? s : s.replace(/R\$ (?=[\d-])(\S+)(?: (mil|mi|bi|tri|milhão|milhões|bilhão|bilhões)(?![A-Za-zÀ-ÿ]))?/g, (m, n, u) => 'R$\u00a0' + n + (u ? '\u00a0' + u : ''))); // o valor não quebra no meio da linha
B.esc = s => colaReal(String(s ?? '')).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
B.cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
B.anos = n => n === 1 ? '1 ano' : n + ' anos';
// o que alguém digitou ou colou num campo, até n letras: sem < > { } |, sem letra invisível nem marca que vira o texto do avesso, sem torre de acentos nem emoji pela metade. Sobrou só isso: vazio
B.digitado = (s, n = 24) => { s = String(s ?? '').slice(0, n * 4 + 200); try { s = s.normalize('NFC'); } catch (e) { } s = s.replace(/<3/g, '❤️').replace(/\s+/g, ' ').replace(/[<>{}|\u115f\u1160\u2800\u3164\uffa0\p{Cs}]|(?!\u200d)[\p{Cc}\p{Cf}]/gu, '').replace(/(\p{M}{3})\p{M}+/gu, '$1').trim(); let r = ''; for (const c of s) { if (r.length + c.length > n) break; r += c; } r = r.replace(/\u200d+$/, '').trim(); return /[^\s\u200d\ufe0f\p{M}]/u.test(r) ? r : ''; };

// ---------- registros de conteúdo ----------
B.EVENTS = []; B.ev = d => { B.EVENTS.push(d); return d; };
B.ACHS = []; B.ach = d => { B.ACHS.push(d); return d; };
B.JOBS = []; B.job = d => { B.JOBS.push(d); return d; };
B.QUIZ = []; B.INTERVIEW = []; B.DRIVING = []; B.NEWS = [];
B.hooks = { year: [], newLife: [], death: [], afterYear: [] };
let numArq = () => 1e9, ehTarde = () => false; // lugar do arquivo que está rodando na lista do index.html (a abertura, no fim deste arquivo, preenche)
B.on = (k, fn, order = 50) => { B.hooks[k].push({ fn, order, q: numArq(), t: ehTarde() }); B.hooks[k].sort((a, b) => a.order - b.order || a.q - b.q); };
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
  if (d > 0 && G.me && G.me.age < 18 && !B._kidRelease) { const th = B.price(G.me.age < 16 ? 500 : 5000); if (d > th) { const keep = Math.round(th + Math.min((d - th) * (G.me.age < 16 ? 0.25 : 0.5), B.price(G.me.age < 16 ? 2000 : 6000))); G.kidSave = (G.kidSave || 0) + (d - keep); G.kidSaveY = (G.kidSaveY || 0) + (d - keep); G.lifeEarned = (G.lifeEarned || 0) + (d - keep); d = keep; } } G.money += d; G._deltas.money = (G._deltas.money || 0) + d; if (d > 0) G.lifeEarned = (G.lifeEarned || 0) + d; return G.money; };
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
    for (const q of (G.ap && Array.isArray(G.ap.p) && G.ap.p) || []) for (const m of (q.m || []).concat(q.po || [])) if (m && m.p) s.add(m.p[0]);
    for (const p of (G.oc && Array.isArray(G.oc.p) && G.oc.p) || []) if (p && p.n) s.add(p.n);
    for (const r of (G.bz && Array.isArray(G.bz.r) && G.bz.r) || []) for (const h of r.h || []) if (h && h.p) { s.add(h.p[0]); if (h.q) s.add(h.q[0]); }
  }
  return s;
};
// us: quem sorteia muitos nomes de uma vez passa o mesmo objeto e a lista de usados é montada uma vez só
const famoso = (us, n) => { const h = us.h || (us.h = new Map()); let r = h.get(n); if (r === undefined) h.set(n, r = !!(B.G && B.G.me && B.homonimo(n, B.G.me.last))); return r; };
const parDe = n => (/[oa]$/.test(n) ? n.slice(0, -1) + (n.endsWith('o') ? 'a' : 'o') : n); // Antônio e Antônia na mesma vida confundem
B.freshName = (g, c, us = {}) => { const t = us.t || (us.t = B.takenNames(1)); let n; for (let i = 0; i < 26; i++) { n = B.firstName(g, c); if (!(i < 16 ? t.has(n) || t.has(parDe(n)) : (us.t2 || (us.t2 = B.takenNames())).has(n)) && !famoso(us, n)) break; } return n; };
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
B.dosPais = casa => { const s = B.quemCria('', '', casa).trim(); return (/^seus/.test(s) ? 'dos ' : /^seu/.test(s) ? 'do ' : /^sua/.test(s) ? 'da ' : 'de ') + s; }; // "dos seus pais", ou "da sua mãe" quando só ficou ela
B.maeOu = alt => (B.npcs('mae').length ? 'sua mãe' : B.npcs('pai').length ? 'seu pai' : alt); // quem dá palpite de mãe quando a mãe já morreu
// pais que se separaram moram em casas diferentes: você ficou com a mãe (ou com quem sobrou). casa = 1: só quem mora com você
B.outraCasa = p => { const G = B.G; if (!G || !p || !(G.flags && G.flags.parentsDivorced)) return false; const L = G.npcs.filter(x => (x.rel === 'mae' || x.rel === 'pai') && !x.away && (x.alive || x.deathYear === G.year)); return L.length > 1 && L.includes(p) && p !== (L.find(x => x.rel === 'mae') || L[0]); };
// tio e tia de quem já passou dos 70 viram sobrinho e sobrinha
B.tia = () => (B.age() < 70 ? 'sua tia' : 'uma sobrinha sua'); B.tio = () => (B.age() < 70 ? 'seu tio' : 'um sobrinho seu');
// mora em prédio? Menor e quem mora com os pais respondem pela casa deles; na dúvida, não
B.emPredio = (G = B.G) => { const H = B.sys.home; try { if (!H || !H.predio) return false; const p = G.me.age < 18 || (H.where && H.where(G) === 'pais'); return !!(p && H.paisPredio ? H.paisPredio(G) : H.predio(G)); } catch (e) { return false; } };
B.seusPais = () => { const L = B.parents().filter(p => !p.away); return L.length > 1 && L.every(p => p.rel === 'mae') ? 'suas mães' : 'seus pais'; };
B.quemCria = (um, varios, casa) => { const L = B.parents().filter(p => !p.away && !(casa && B.outraCasa(p))); return L.length > 1 ? B.seusPais() + ' ' + varios : (L.length ? (L[0].g === 'f' ? 'sua mãe ' : 'seu pai ') : 'quem cuida de você ') + um; };
// mora na mesma casa que esse pai ou essa mãe (com eles, ou eles com você): nada de ligar, mandar foto "do que você perde" ou se mudar
B.moraCom = p => {
  const G = B.G; if (!G || !p || G.prison) return false;
  try {
    const H = B.sys && B.sys.home, r = G.cu && G.cu.p && G.cu.p[p.id];
    return !!((r && r.pl === 'casa') || (H && H.where && H.where(G) === 'pais' && p.rel !== 'padrasto' && !B.outraCasa(p)));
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
  let nm = o.name && B.G && B.G.npcs.some(x => x.rel === 'pet' && x.first === o.name) ? o.name + ' II' : o.name; // dois Caramelos na mesma vida: o segundo é o II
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
const CID_O = { 'Rio de Janeiro': 1, Recife: 1, Porto: 1, Cairo: 1, 'Cidade do México': 2 };
B.emCid = c => ['em ', 'no ', 'na '][CID_O[c] || 0] + c;
B.deCid = c => ['de ', 'do ', 'da '][CID_O[c] || 0] + c;
B.praCid = c => ['para ', 'para o ', 'para a '][CID_O[c] || 0] + c;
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
// organização (js/sys/menus.js): grupo?: 'gente' | 'passa' | 'papel' | 'ladob' escolhe a seção em Ações; o item (ou o registro) pode levar busca: 'palavras extras' para a lupa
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
      if (r) for (const it of [].concat(r)) if (it) { it._m = d.id; it._g = d.grupo; if (d.busca && !it.busca) it.busca = d.busca; out.push(it); }
    } catch (e) { console.error('menu', where, d.id, e); }
  }
  return out;
};
// aparelho que não conhece light-dark() ou color-mix() joga a declaração inteira fora, e uma cor simples escrita antes não salva: com var() dentro ele só descobre na hora de pintar.
// Por isso a troca é no texto. light-dark(a,b) vira o par de css/app.css; color-mix(in srgb,X 20%,Y) vira o X com 20% de tinta, ou o X inteiro se ele não for uma cor do :root
const sabeCor = c => typeof CSS === 'undefined' || !CSS.supports || CSS.supports('color', c), semLD = !sabeCor('light-dark(#000,#fff)'), semCM = !sabeCor('color-mix(in srgb,#000 50%,#fff)');
const cssVelho = s => {
  if (semLD) for (let i; (i = s.lastIndexOf('light-dark(')) >= 0;) { let n = 0, v = 0, j = i + 10; for (; j < s.length; j++) { const c = s[j]; if (c === '(') n++; else if (c === ')' && !--n) break; else if (c === ',' && n === 1 && !v) v = j; } s = s.slice(0, i) + `var(--cl,${s.slice(i + 11, v)}) var(--es,${s.slice(v + 1, j)})` + s.slice(j + 1); }
  if (semCM) s = s.replace(/color-mix\(in srgb,\s*(#\w{6}|var\((--[\w-]+)\)) ([\d.]+)%,(?:[^()]|\([^()]*\))*\)/g, (m, x, v, p) => { const h = v ? getComputedStyle(document.documentElement).getPropertyValue(v).trim() : x; return /^#\w{6}$/.test(h) ? h + Math.round(p * 2.55).toString(16).padStart(2, '0') : x; });
  return s;
};
B.css = s => { if (typeof document === 'undefined' || !document.head) return; const st = document.createElement('style'), p = B.css.em; st.textContent = semLD || semCM ? cssVelho(s) : s; if (p) { p.after(st); B.css.em = st; } else document.head.appendChild(st); };
B.MODES = [];  // modos de vida na criação: { id, icon, n, d }  → G.mode = id (veja hook newLife)
B.DEATH = [];  // extras na tela de morte: { id, order?, html(G) => string, mount?(root, G) }
B.PORTAS = []; // portas da tela de morte: { id, order, icon, t, s?, cond?(G), fn?(G) }. O resto está em js/ext.js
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
// o iPhone só ganhou gzip próprio no iOS 16.4: até lá ele é feito aqui, no mesmo formato, e a vida vai e volta entre aparelho velho e novo (teste: node, zlib dos dois lados)
let TC = null;
const crc = u => { if (!TC) TC = Int32Array.from({ length: 256 }, (_, i) => { for (let k = 0; k < 8; k++) i = (i >>> 1) ^ (i & 1 ? 0xEDB88320 : 0); return i; }); let c = -1; for (let i = 0; i < u.length; i++) c = (c >>> 8) ^ TC[(c ^ u[i]) & 255]; return ~c; };
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const LX = i => (i < 8 || i > 27 ? 0 : (i >> 2) - 1), DX = i => (i < 4 ? 0 : (i >> 1) - 1);
const abreGz = (u, lim) => { // o gzip inteiro -> bytes
  let i = 10, bit = 0, n = 0, out = new Uint8Array(Math.max(1024, u.length * 6)); const f = u[3];
  if (u[0] !== 31 || u[1] !== 139) throw new Error('gzip');
  if (f & 4) i += 2 + u[i] + u[i + 1] * 256; if (f & 8) while (u[i++]); if (f & 16) while (u[i++]); if (f & 2) i += 2;
  const b = k => { let r = 0; for (let q = 0; q < k; q++) { if (i >= u.length) throw new Error('curto'); r |= ((u[i] >> bit) & 1) << q; if (++bit > 7) { bit = 0; i++; } } return r; };
  const arv = L => { const c = new Uint16Array(16), o = new Uint16Array(16), s = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let k = 1; k < 16; k++) o[k] = o[k - 1] + c[k - 1]; L.forEach((l, k) => { if (l) s[o[l]++] = k; }); return { c, s }; };
  const le = t => { let c = 0, p = 0, x = 0; for (let k = 1; k < 16; k++) { c |= b(1); const q = t.c[k]; if (c - q < p) return t.s[x + c - p]; x += q; p = (p + q) << 1; c <<= 1; } throw new Error('codigo'); };
  const cabe = k => { if (n + k > (lim || 1e9)) throw new Error('grande'); if (n + k > out.length) { const o = new Uint8Array(Math.max(n + k, out.length * 2)); o.set(out); out = o; } };
  for (let fim = 0; !fim;) {
    fim = b(1); const t = b(2); let A, D;
    if (!t) { if (bit) { bit = 0; i++; } const k = u[i] + u[i + 1] * 256; i += 4; if (i + k > u.length) throw new Error('curto'); cabe(k); out.set(u.subarray(i, i + k), n); n += k; i += k; continue; }
    if (t === 1) { A = arv(Array.from({ length: 288 }, (_, k) => (k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8))); D = arv(Array(30).fill(5)); }
    else if (t === 2) {
      const a = b(5) + 257, d = b(5) + 1, h = b(4) + 4, O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], C = Array(19).fill(0), L = []; for (let k = 0; k < h; k++) C[O[k]] = b(3); const T = arv(C);
      while (L.length < a + d) { const s = le(T); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; for (let k = s === 16 ? 3 + b(2) : s === 17 ? 3 + b(3) : 11 + b(7); k--;) L.push(v); } }
      A = arv(L.slice(0, a)); D = arv(L.slice(a));
    } else throw new Error('bloco');
    for (;;) { const s = le(A); if (s < 256) { cabe(1); out[n++] = s; } else if (s === 256) break; else { const k = LB[s - 257] + b(LX(s - 257)), q = le(D), d = DB[q] + b(DX(q)); if (d > n) throw new Error('longe'); cabe(k); for (let z = 0; z < k; z++, n++) out[n] = out[n - d]; } }
  }
  if (bit) i++; out = out.subarray(0, n); if ((u[i] | u[i + 1] << 8 | u[i + 2] << 16 | u[i + 3] << 24) !== crc(out)) throw new Error('soma'); return out;
};
const fazGz = (u, X = 24) => { // bytes -> gzip, com a tabela fixa: sai uns 25% maior que o do navegador
  const N = u.length, o = [31, 139, 8, 0, 0, 0, 0, 0, 0, 3]; let ac = 0, nb = 0; const T = new Int32Array(32768).fill(-1), P = new Int32Array(N);
  const p = (v, k) => { ac |= v << nb; nb += k; while (nb > 7) { o.push(ac & 255); ac >>>= 8; nb -= 8; } }, h = (v, k) => { let r = 0; for (let q = 0; q < k; q++) r |= ((v >> q) & 1) << (k - 1 - q); p(r, k); };
  const S = s => (s < 144 ? h(48 + s, 8) : s < 256 ? h(256 + s, 9) : s < 280 ? h(s - 256, 7) : h(s - 88, 8)), H = i => ((u[i] << 10) ^ (u[i + 1] << 5) ^ u[i + 2]) & 32767;
  p(1, 1); p(1, 2);
  for (let i = 0; i < N;) {
    let m = 0, d = 0; if (i + 2 < N) for (let j = T[H(i)], q = 0; j >= 0 && i - j < 32768 && q < X; j = P[j], q++) { let k = 0; while (k < 258 && i + k < N && u[j + k] === u[i + k]) k++; if (k > m) { m = k; d = i - j; } }
    const pula = m > 3 ? m : 1; if (m > 3) { let a = 28; while (LB[a] > m) a--; S(257 + a); p(m - LB[a], LX(a)); let c = 29; while (DB[c] > d) c--; h(c, 5); p(d - DB[c], DX(c)); } else S(u[i]);
    for (let k = 0; k < pula; k++, i++) if (i + 2 < N) { const x = H(i); P[i] = T[x]; T[x] = i; }
  }
  S(256); p(0, 7); for (const v of [crc(u), N]) for (let k = 0; k < 32; k += 8) o.push((v >>> k) & 255);
  return new Uint8Array(o);
};
B.gz = { faz: fazGz, abre: abreGz };
// APERTADO. O que não coube no navegador é guardado inteiro em gzip, 15 bits por letra: a vida de 300 mil letras passa a ocupar umas 75 mil.
// Começa por \u0001, que não é JSON: quem lê o armário sem B.store passa o texto por B.store.abre
const aperta = s => { const u = fazGz(new TextEncoder().encode(s), 6); let r = '\u0001', L = [], a = 0, n = 0; for (let i = 0; i < u.length; i++) { a = (a << 8) | u[i]; n += 8; if (n > 14) { n -= 15; L.push(((a >>> n) & 32767) + 32); a &= (1 << n) - 1; if (L.length > 8000) { r += String.fromCharCode.apply(null, L); L = []; } } } if (n) L.push(((a << (15 - n)) & 32767) + 32); return r + String.fromCharCode.apply(null, L); };
const solta = s => { const u = new Uint8Array(Math.floor((s.length - 1) * 15 / 8)); let a = 0, n = 0, k = 0; for (let i = 1; i < s.length; i++) { a = (a << 15) | (s.charCodeAt(i) - 32); n += 15; while (n > 7) { n -= 8; u[k++] = (a >>> n) & 255; a &= (1 << n) - 1; } } return new TextDecoder().decode(abreGz(u)); };
B.store = {
  aperta, abre: s => (s && s[0] === '\u0001' ? solta(s) : s),
  get(k, def) { try { const v = naMemoria[k] || B.store.abre(localStorage.getItem(k)); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(k, v) {
    let s; const poe = t => { localStorage.setItem(k, t); delete naMemoria[k]; return true; };
    try { s = JSON.stringify(v); return poe(s); } catch (e) { if (/Security|Type/.test(e.name)) s = s && [s]; } // aba que bloqueia o armazenamento: nem tenta apertar
    try { if (s && !s.pop && s.length > 2000) return poe(aperta(s)); } catch (e) { /* nem apertado */ }
    if (s) naMemoria[k] = s.pop ? s[0] : s; return false;
  },
  del(k) { delete naMemoria[k]; try { localStorage.removeItem(k); } catch (e) { } }
};
B.meta = B.store.get(META, null) || { ach: {}, cemetery: [], settings: { sound: true, ai: false, fast: false }, lives: 0, dynasty: null };
B.meta.settings = Object.assign({ sound: true, ai: false, fast: false, vibrate: true }, B.meta.settings);
B.saveMeta = () => { const ok = B.store.set(META, B.meta); if (!ok && !B.semEspaco && B.ui && B.ui.avisaEspaco) B.ui.avisaEspaco('cheio'); return ok; };
// a fila de popups vai como dados (id do evento + NPCs por id) e é reconstruída ao carregar (B.restoreQueue)
B.save = () => {
  if (!B.G) return; const s = Object.assign({}, B.G); s._queue = []; s._pending = B.packQueue && !B.G.dead ? B.packQueue(B.G) : [];
  let como = B.store.set(SAVE, s) ? '' : 'cheio';
  // não coube nem apertada: guarda a mesma vida com o diário resumido; nem assim? fica na memória e a tela avisa (js/ui.js)
  if (como && s.log) {
    const curto = n => s.log.length > n + 1 && B.store.set(SAVE, Object.assign({}, s, { log: s.log.slice(0, 1).concat(s.log.slice(-n)) }));
    if (curto(45) || curto(12)) como = 'resumo'; else B.store.set(SAVE, s);
  }
  if (como !== B.semEspaco) { const antes = B.semEspaco; B.semEspaco = como; if (B.ui && B.ui.avisaEspaco) B.ui.avisaEspaco(como, antes); } else if (como && B.ui && B.ui.tarja) B.ui.tarja(); // a conta pode ter caído nesse meio-tempo
};
B.semEspaco = ''; // '' tudo certo · 'resumo' diário encurtado no aparelho · 'cheio' só na memória
B.loadSave = () => B.store.get(SAVE, null);
B.clearSave = () => B.store.del(SAVE);

// ---------- abertura ----------
// O jogo tem perto de duzentos arquivos e chega em três ondas:
//   1. título: os <script> comuns do index.html (tela inicial e criar personagem);
//   2. berço: o que um bebê brasileiro precisa para nascer e viver até os 4 anos;
//   3. o resto: o que não mexe com ele nessa idade. Chega e entra em cena com o bebê já vivo.
// As ondas 2 e 3 estão juntas no <template id="resto">, na ordem de sempre, porque pacote embrulha função de pacote. Quem diz qual arquivo é de
// qual onda é o bloco <script id="ondas"> do index.html, que uma ferramenta escreve depois de provar que o arquivo pode esperar.
// PACOTE NOVO: é só pôr o <script src> no template. Arquivo que não está no bloco (ou o bloco que cita arquivo que sumiu) desliga o berço: tudo
// baixa e roda em fila, na ordem da lista, e nenhuma vida nasce antes do último arquivo. É mais lento para nascer e sempre certo.
// Até chegar o que falta, o toque que precisa do jogo inteiro fica guardado e é atendido no fim: nada nasce, continua nem envelhece pela metade.
let inteiro = true, falta = () => false; const depois = [], pend = [];
// B.quando(fn): roda com o jogo inteiro carregado (na hora, se já estiver). noBerco: basta o que o bebê precisa
B.quando = (fn, noBerco) => { if (inteiro) fn(); else depois.push({ fn, q: numArq(), b: noBerco }); };
// B.tarde(fn): para o arquivo que remenda coisa de OUTRO arquivo que vem antes dele na lista. Roda na hora se todos os de antes já rodaram; se
// algum ficou para a terceira onda, roda no lugar certo da ordem, quando ele chegar. Use com guarda: (B.tarde || (f => f()))(() => { … })
B.tarde = fn => { const q = numArq(); if (falta(q)) pend.push({ fn, q }); else fn(); };
B.falta = () => falta(numArq());
// vida que nasceu no berço (G.ly): os pacotes que chegaram depois vivem agora, calados, o nascimento e os anos que perderam, cada um com a idade
// e o ano certos (contadores, sementes e datas ficam como se eles estivessem aqui desde o parto). A ferramenta das ondas prova que não havia o que dizer
B.completa = G => {
  if (!G || !G.ly) return;
  const teve = G.ly, dis = G.dis; delete G.ly; // teve: as doenças que estavam com ele em cada ano
  const n = G.me.age, y = G.year, log = B.log, fila = G._queue, roda = k => { for (const h of B.hooks[k]) if (h.t) try { h.fn(G); } catch (e) { console.error('completa', k, e); } };
  B.log = () => { };
  try { for (let a = 0; a <= n; a++) { G.me.age = a; G.year = y - n + a; G._queue = []; G.dis = (a < n && teve[a]) || dis; if (!a) roda('newLife'); else { roda('year'); roda('afterYear'); } } }
  finally { B.log = log; G._queue = fila; G.dis = dis; G.me.age = n; G.year = y; }
};
// no site comum dá para guardar o jogo no aparelho (sw.js e js/sys/bolso.js). No artefato do claude.ai, em página dentro de outra ou na dúvida: não.
// Em localhost só com localStorage['bobolife.bolso'] = '1', para ninguém testar arquivo guardado achando que é o que acabou de editar
B.site = () => { try { const l = location; return !window.claude && window.top === window && window.origin !== 'null' && !/claude|anthropic/i.test(l.hostname) && (l.protocol === 'https:' || (/^(localhost|127\.0\.0\.1)$/.test(l.hostname) && localStorage.getItem('bobolife.bolso') === '1')); } catch (e) { return false; } };
// o endereço público, para tudo que sai daqui para um amigo (js/sys/convite.js). Nunca o da página em que o jogo está: dentro do claude.ai ele não abre para mais ninguém
B.URL = 'https://erereck.github.io/bobolife/'; B.ONDE = B.URL.slice(8, -1); B.MARCA = 'BoboLife · ' + B.ONDE;
if (typeof document !== 'undefined' && document.documentElement) {
  // página guardada no aparelho (sw.js): cada endereço vem como _/<versão>/js/…, e quem abre o resto é doAparelho
  const guardada = /\/_\/\w+\/js\//.test((document.currentScript || {}).src || '');
  B.guardada = guardada;
  // as fontes chegam por fora da fila: com o link comum no index.html, a tela ficava em branco esperando o Google
  const pre = document.querySelector('link[rel=preload][as=style]');
  if (pre) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = pre.href; document.head.appendChild(l); }
  B.css(`.abrindo #titleStats{font-size:0%;margin-bottom:13px}.abrindo #titleStats::before{content:attr(data-a);font-size:13px}
.abrindo .vez{animation:abre .5s ease-in-out infinite alternate}`);
  const raiz = document.documentElement, el = id => document.getElementById(id), ct = el('btnContinue'), sv = B.loadSave(), viva = s => !!s && !s.dead;
  if (ct && viva(sv)) ct.hidden = false;
  raiz.classList.add('abrindo'); inteiro = false;

  // que arquivo está rodando: -1 na primeira onda, o lugar na lista do template depois; o que se registra com o jogo andando vai para o fim
  let solto = -1;
  numArq = () => { const s = document.currentScript; return s && s._q != null ? s._q : solto; };
  ehTarde = () => { const s = document.currentScript; return !!(s && s._m); };

  // o toque de quem foi rápido: { el: botão, fn: o que fazer no fim (sem fn, clica nele de novo) }
  // berco: o bebê já pode nascer · ligando: a terceira onda está entrando em cena (um ou dois segundos sem mexer em nada)
  let quer = null, boto = false, berco = false, ligando = false, ate = 0, frase = '', aviso = null, mata = null, mexeu = 0;
  const jogando = () => !!(B.ui && B.ui.cur === 'game');
  // no artefato, a vida guardada na conta pode chegar depois do berço: ninguém nasce por cima dela sem perguntar (js/cloud.js avisa quando já olhou; sem resposta, 12 s)
  const sabe = () => !(window.claude && typeof window.claude.use === 'function') || !!(B.cloud && B.cloud.viu) || (boto && Date.now() - boto > 12000);
  const ja = b => !!boto && (b.id === 'btnNew' ? !viva(B.loadSave()) : berco && !ligando && (b.id === 'btnQuick' ? sabe() && !viva(B.loadSave()) : b.id === 'crGo' ? sabe() : b.id === 'crFace'));
  const larga = () => { if (quer && quer.el) quer.el.classList.remove('vez'); quer = null; }, solta = () => { larga(); mostra(); };
  const guarda = (b, fn) => { larga(); quer = { el: b, fn }; if (b) b.classList.add('vez'); mostra(); if (jogando()) setTimeout(mostra, 260); };
  let conta = () => 0;
  const mostra = () => {
    const p = el('titleStats'), f = frase || `Abrindo o jogo… ${conta()}%`; if (p) p.dataset.a = f;
    if (!quer) { if (aviso) aviso.remove(); aviso = null; return; }
    if (quer.el && quer.el.id === 'crGo') quer.el.textContent = frase ? 'Esperando a internet…' : f.replace('Abrindo o jogo', 'Arrumando o berço');
    if (!jogando() || (!aviso && Date.now() - mexeu < 250)) return;
    if (!aviso || !aviso.isConnected) { aviso = document.createElement('div'); aviso.className = 'toast'; const c = el('toasts'); if (c) c.appendChild(aviso); }
    aviso.textContent = f.replace('Abrindo o jogo', 'Abrindo o resto da vida');
  };
  const pega = e => {
    const t = e.target; if (!t || !t.closest) return; mexeu = Date.now();
    let b;
    if (!jogando()) { b = t.closest('.title-btns button,#crGo,#crFace'); if (!b) return; if (ja(b)) return solta(); }
    else { if (!ligando && t.closest('#btnAge,#modal')) return solta(); b = t.closest('button,a,[role=button],[tabindex],.top-id') || t; } // no berço, só o +1 ano e as respostas
    e.stopImmediatePropagation(); e.preventDefault(); guarda(b);
  };
  const tecla = e => { mexeu = Date.now(); if (jogando() && (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#scr-game [tabindex]:not(button),#scr-game [role=button]:not(button)')) pega(e); };
  document.addEventListener('click', pega, true); document.addEventListener('keydown', tecla, true);
  B.abriu = () => { boto = Date.now(); mostra(); atende(); }; // js/main.js chama quando a tela inicial responde
  const naTela = q => { const b = q.el && (q.el.isConnected ? q.el : q.el.id && el(q.el.id)); return b && !b.hidden && b.getClientRects().length ? b : null; }; // quem saiu da tela desistiu do toque
  const atende = () => { const q = quer; if (q && !q.fn && q.el && ja(q.el)) { solta(); const b = naTela(q); if (b) b.click(); } };

  // B.espera(fn, d): true = ainda não dá, e fn roda quando der. d: quem vai nascer. Sem d, é o +1 ano
  B.espera = (fn, d) => {
    if (inteiro || (berco && !ligando && (d ? sabe() && d.country === 'BR' && !d.mode : B.G.me.age < ate))) return false;
    mexeu = Date.now(); guarda(d ? el(B.ui.cur === 'create' ? 'crGo' : 'btnQuick') : el('btnAge'), fn); return true;
  };
  // um ano no berço. Quem morreria aqui (é raro) espera o jogo inteiro, que é quem sabe fazer o velório: o ano volta atrás e é vivido no fim, com a mesma morte
  B.umAno = fn => {
    const s = inteiro ? null : JSON.stringify(Object.assign({}, B.G, { _queue: [] })), m = mata; mata = null;
    B.ageUp(); if (m && !B.G.dead) B.die(m);
    if (s && Array.isArray(B.G.ly)) B.G.ly[B.G.me.age] = JSON.parse(JSON.stringify(B.G.dis || []));
    if (!s || !B.G.dead) return true;
    mata = B.G.dead.cause; B.G = JSON.parse(s); B.save(); guarda(el('btnAge'), fn); return false;
  };
  B.noBerco = () => !inteiro;

  // para quem roda depois da primeira onda a página "ainda está carregando": o que espera DOMContentLoaded espera o último arquivo, como nos <script> comuns
  const fila = [], ouve = document.addEventListener;
  const roda = x => { if (x.ok) return; x.ok = true; try { x.fn.call(document, new Event('DOMContentLoaded')); } catch (e) { console.error('abertura', e); } };
  const semVida = f => { const G = B.G; B.G = null; try { f(); } finally { B.G = G; } }; // os arquivos foram escritos para carregar antes de existir uma vida
  const naOrdem = L => L.map((x, i) => [x, i]).sort((a, b) => a[0].q - b[0].q || a[1] - b[1]).map(x => x[0]);
  const fim = () => {
    solto = 1e9; inteiro = true; ligando = false; falta = () => false; delete document.readyState; delete document.addEventListener;
    semVida(() => naOrdem(fila).concat(naOrdem(depois)).forEach(roda));
    raiz.classList.remove('abrindo'); document.removeEventListener('click', pega, true); document.removeEventListener('keydown', tecla, true);
    B.completa(B.G);
    const q = quer; if (jogando()) B.ui.render(); else refaz(q);
    solta(); const b = q && naTela(q); if (b) { if (q.fn) q.fn(); else b.click(); }
    setTimeout(() => folga(esquenta), 1500);
  };
  // O navegador só monta uma função quando ela roda pela primeira vez, e o primeiro +1 da sessão pagava de uma vez os ganchos do ano e as contas das conquistas
  // (num celular simples, mais de um segundo parado). Aqui, na folga depois de abrir, elas são chamadas com vida nula, em pedacinhos de 10 ms. As condições dos eventos ficam de fora: medido, não ajuda. Só entra a
  // função em que se lê que nada acontece: a primeira coisa que ela faz é G.algo (e para ali) ou if (!G …) return. As outras montam na vez delas, como sempre
  const VAZIA = /^(?:\(\s*G\s*(?:,[^)=]*)?\)|G)\s*=>\s*(?:\{\s*(?:\/\/[^\n]*\n\s*)*(?:if \(!G(?: \|\| [^;{}]*)?\) return;|(?:if\s*\(|const [\w$]+ = |const \{[^}=]*\} = |let [\w$]+ = |return )?[!(\s]*G\.[a-zA-Z])|[!(\s]*G\.[a-zA-Z])/;
  const folga = f => (window.requestIdleCallback ? window.requestIdleCallback(f) : setTimeout(f, 40)); // o iPhone não tem a de verdade: um respiro entre um pedacinho e outro
  let fria = null, quente = 0; const esquenta = () => {
    const t = performance.now(), L = fria || (fria = B.hooks.year.concat(B.hooks.afterYear).map(h => h.fn).concat(((B.sys.ach && B.sys.ach.ALL) || []).map(a => a.chk)));
    while (quente < L.length && performance.now() - t < 10) { const f = L[quente++]; if (typeof f === 'function' && !Object.prototype.hasOwnProperty.call(f, 'toString') && VAZIA.test(String(f))) try { f(null); } catch (e) { /* é o esperado */ } }
    if (quente < L.length) folga(esquenta); else fria = [];
  };
  // a tela que estava aberta ganha o que os pacotes trouxeram, sem trocar a cara sorteada nem fechar o teclado de quem está digitando o nome
  const refaz = q => {
    const S = B.screens, cur = B.ui && B.ui.cur; if (!S) return;
    if (cur === 'title') {
      const av = el('titleAv'), tg = document.querySelector('#scr-title .tag'), a = av.innerHTML, t = tg.textContent; S.title(); tg.textContent = t; if (!B.loadSave()) av.innerHTML = a;
    } else if (cur === 'create') {
      if (B.ui.sheetOpen && B.ui.sheetOpen()) return void setTimeout(refaz, 500); // escolhendo a cara
      const f = document.activeElement, cb = el('createBody');
      if (f && cb.contains(f) && /^(INPUT|SELECT)$/.test(f.tagName) && !(q && q.el && q.el.id === 'crGo')) return void cb.addEventListener('focusout', () => setTimeout(refaz, 300), { once: true });
      const y = cb.scrollTop; S.create(); cb.scrollTop = y;
    }
  };

  // ---- a terceira onda entra em cena no lugar que é dela ----
  // Cada trecho da lista que ficou para depois é uma vaga. Ao passar por ela, o carregador anota o tamanho de todas as listas do jogo (eventos, menus,
  // tela de morte…), o último estilo da página, e põe um trampolim nas funções que alguém da vaga embrulha e alguém do berço embrulha em cima.
  // Quando o arquivo chega, ele encontra tudo como estaria se tivesse rodado na vez dele. Os ganchos (B.on) se ordenam pelo lugar na lista.
  const listas = f => { // toda lista em B.x, B.MENU.x, B.x.y e B.sys.x.y, uma vez só cada
    const ja = new Set(), ve = o => { for (const k in o) { const a = o[k]; if (Array.isArray(a) && !ja.has(a)) { ja.add(a); f(a); } } };
    ve(B); for (const k in B) { const o = B[k]; if (o && typeof o === 'object' && !Array.isArray(o) && !/^(G|meta|hooks|sys|cloud)$/.test(k)) ve(o); }
    for (const k in B.sys) { const o = B.sys[k]; if (o && typeof o === 'object') ve(o); }
  };
  const casa = p => { const z = p.split('.'), k = z.pop(); let o = B; for (const x of z) o = o && o[x]; return o && typeof o[k] === 'function' ? { o, k } : null; };
  const estilo = () => [...document.head.getElementsByTagName('style')].pop();
  const vaga = v => {
    v.tam = new Map(); listas(a => v.tam.set(a, a.length)); v.css = estilo();
    v.fn = v.troca.map(casa).filter(Boolean).map(x => { let f = x.o[x.k]; const T = function () { return f.apply(this, arguments); }; x.o[x.k] = Object.assign(T, f); return { o: x.o, k: x.k, le: () => f, poe: g => { f = g; Object.assign(T, g); } }; });
  };
  const mais = new Map(); // quanto os arquivos tardios já acrescentaram no meio de cada lista
  let dentro = null;
  const entra = (s, v) => {
    sai(); while (pend.length && pend[0].q < s._q) { const p = pend.shift(); semVida(() => roda(p)); }
    const d = dentro = { s, v, G: B.G, cauda: [] }; B.G = null;
    listas(a => { const p = (v.tam.get(a) || 0) + (mais.get(a) || 0); d.cauda.push([a, Math.min(p, a.length), a.length > p ? a.splice(p) : null]); });
    for (const x of v.fn) { x.topo = x.o[x.k]; x.o[x.k] = x.le(); }
    B.css.em = v.css;
    Promise.resolve().then(sai); // logo que o arquivo termina, antes de qualquer toque ou relógio
  };
  const sai = () => {
    const d = dentro; if (!d) return; dentro = null;
    const vi = new Set();
    for (const [a, p, c] of d.cauda) { vi.add(a); if (a.length !== p) mais.set(a, (mais.get(a) || 0) + a.length - p); if (c) for (const x of c) a.push(x); }
    listas(a => { if (!vi.has(a)) mais.set(a, a.length); });
    for (const x of d.v.fn) { x.poe(x.o[x.k]); x.o[x.k] = x.topo; }
    const e = d.v.css; for (const w of d.v.todas) if (w.css === e) w.css = B.css.em; // vagas seguidas, sem estilo do berço entre elas, dividem a mesma âncora
    B.css.em = null; B.G = d.G;
  };

  // Página guardada no aparelho (sw.js): está tudo aqui, então entram todos de uma vez. O navegador lê vários ao mesmo tempo e roda na ordem da lista
  // (num celular simples, 2,4 s; um depois do outro, 3,9). Se um não vier ou não se ler, a ordem se perdeu: sw.js confere a caixa e a página abre de novo.
  // Nada nasceu nem foi salvo até aqui, porque tudo espera o último arquivo
  const doAparelho = L => {
    const K = 'bobolife.estragou', n = L.length; let foi = 0, mal = false, vezes = 0; try { vezes = +sessionStorage.getItem(K) || 0; } catch (e) { vezes = 9; }
    const estragou = () => {
      if (mal) return; mal = true; clearInterval(vigia); const abre = () => { if (vezes < 3) location.reload(); else if (window.larga && window.larga()) return; else if (window.faltou) window.faltou('Um pedaço do jogo não abriu. O que está salvo continua salvo.'); };
      try { sessionStorage.setItem(K, vezes + 1); const c = new MessageChannel(); c.port1.onmessage = abre; navigator.serviceWorker.controller.postMessage({ confere: 1 }, [c.port2]); setTimeout(abre, 15000); } catch (e) { abre(); }
    };
    conta = () => Math.floor(99 * foi / n); const vigia = setInterval(mostra, 400);
    window.addEventListener('error', e => { if (!inteiro && /SyntaxError/.test(e.message || '')) estragou(); });
    L.forEach((u, k) => {
      const s = document.createElement('script'); s.src = u; s.async = false; s._q = k; s.onerror = estragou;
      s.onload = () => { if (mal || ++foi < n) return; clearInterval(vigia); try { sessionStorage.removeItem(K); } catch (e) { /* nada */ } fim(); };
      document.body.appendChild(s);
    });
  };

  const carrega = () => {
    const t = el('resto'), L = t ? [...t.content.querySelectorAll('script[src]')].map(s => s.getAttribute('src')) : [], n = L.length;
    if (!n) return void setTimeout(fim);
    Object.defineProperty(document, 'readyState', { configurable: true, get: () => 'loading' });
    document.addEventListener = function (q, f) { if (q === 'DOMContentLoaded') fila.push({ fn: f, q: numArq() }); else ouve.apply(document, arguments); };
    if (guardada) return doAparelho(L);
    const rl = document.createElement('link').relList, sabe = rl && rl.supports && rl.supports('preload');

    // quem é de qual onda. Na dúvida, uma onda só. Com uma vida guardada também: ela precisa de tudo, e quanto antes
    const nome = s => s.replace(/^js\/|\.js$/g, ''), marca = L.map(() => 0), vagas = []; let M = null;
    try {
      M = JSON.parse(el('ondas').textContent); const O = new Map(); for (const s of M.cedo.split(' ')) O.set(s, 1); for (const s of M.tarde.split(' ')) O.set(s, 2);
      const novo = L.filter(s => !O.has(nome(s))); L.forEach((s, k) => { marca[k] = O.get(nome(s)) || 0; });
      if (novo.length || O.size !== n) { M = null; console.info('Berço desligado: o bloco "ondas" do index.html não bate com a lista de arquivos.', novo.join(' ')); }
    } catch (e) { M = null; }
    const ondas = !!M && sabe && !viva(sv), onde = L.map(() => null);
    if (ondas) {
      for (let k = 0, v = null; k < n; k++) if (marca[k] === 2) { if (!v) vagas.push(v = { q: k, arq: [], troca: [], todas: vagas }); v.arq.push(nome(L[k])); onde[k] = v; } else { if (v) onde[k] = v; v = null; }
      for (const v of vagas) v.troca = Object.keys(M.troca).filter(p => M.troca[p].split(' ').some(a => v.arq.includes(a)));
      ate = M.ate; falta = q => !inteiro && q > vagas[0].q && !(ligando && q < 1e9);
    }
    const ordem = L.map((_, k) => k); if (ondas) ordem.sort((a, b) => marca[a] - marca[b] || a - b);
    const nc = ondas ? marca.filter(m => m === 1).length : n;
    if (ondas) Object.defineProperty(window, 'B', {
      configurable: true, set() { }, get() { // o primeiro window.B de cada arquivo é a hora de arrumar a casa para ele
        const s = document.currentScript; if (s && s._v) { const v = s._v; s._v = null; if (s._m) entra(s, v); else vaga(v); } return B;
      }
    });

    const veio = sabe ? [] : L.slice(), vez = []; // de cada arquivo: o endereço que chegou e quantas vezes foi pedido. Navegador velho, sem preload, roda direto, sem segunda chance
    let i = 0, j = 0, vieram = 0, falhas = 0, sonda = -1, travou = 0, chegou = Date.now(), pediu = chegou; // i: próximo a rodar, j: próximo a pedir (lugares em ordem)
    const tudo = () => quer && !(quer.el && !quer.fn && /^(btnQuick|crGo|crFace)$/.test(quer.el.id)); // o toque guardado precisa do jogo inteiro
    conta = () => { const q = berco || tudo() ? n : nc; return Math.floor(99 * Math.min(vieram, q) / q); };
    const diz = () => {
      const k = ordem.find((k, p) => p >= i && !veio[k]) ?? ordem[n - 1]; // o primeiro que ainda não chegou
      const nunca = travou > 5 || (vez[k] > 5 && !veio[k]), sem = navigator.onLine === false && vieram < n; if (window.faltou) window.faltou(nunca && !sem ? 'Um pedaço do jogo não chegou. Continuo tentando.' : ''); // com botão de recarregar
      frase = navigator.onLine === false && vieram < n ? 'A internet sumiu. Quando ela voltar, eu continuo.'
        : nunca ? 'Falta um pedaço do jogo.' : falhas > 1 || (vieram < n && Date.now() - chegou > 12000) ? 'A internet está devagar. Continuo tentando.' : ''; mostra();
    };
    // baixa sem rodar; o que falha é pedido de novo, cada vez com mais calma (com ?r= porque o navegador não pede duas vezes o endereço que já falhou)
    const pede = k => {
      const v = vez[k] = (vez[k] || 0) + 1, g = leva, l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = L[k] + (v > 1 ? '?r=' + v : '');
      l.onload = () => { if (veio[k] || g !== leva) return; veio[k] = l.href; vieram++; chegou = pediu = Date.now(); falhas = 0; if (k === sonda) { sonda = -1; faltam(); } anda(); };
      l.onerror = () => { l.remove(); if (veio[k] || g !== leva) return; falhas++; setTimeout(() => { if (!veio[k] && vez[k] === v) pede(k); }, Math.min(8000, 500 * 2 ** v)); };
      document.head.appendChild(l);
    };
    const faltam = () => { for (let p = i; p < j; p++) if (!veio[ordem[p]]) pede(ordem[p]); };
    // a página de entrar no Wi-Fi responde "deu certo" e manda HTML no lugar do arquivo: o navegador aceita, engasga no primeiro < e não roda nada.
    // Os que ainda não rodaram podem ter vindo iguais: pede todos de novo. Outro erro de escrita ganha duas chances e depois segue sem o arquivo, como sempre foi
    let torto = 0, prova = false, leva = 0; window.addEventListener('error', e => { if (rodando && e.message && /SyntaxError/.test(e.message)) torto = /</.test(e.message) ? 2 : 1; });
    // leva: o que foi pedido antes do refugo e chega depois também não vale. prova: só este é pedido até ele vir de verdade
    const refugo = () => { for (let p = i + 1; p < n; p++) { const k = ordem[p]; veio[k] = 0; if (vez[k]) vez[k]++; } vieram = j = i + 1; sonda = -1; leva++; prova = true; };
    const poe = (k, ok) => {
      const s = document.createElement('script'); s.src = veio[k]; torto = 0; s.async = false; s._q = k; s._m = marca[k] === 2; s._v = onde[k];
      s.onload = () => { sai(); if (torto && sabe && (torto > 1 || travou < 2)) { if (torto > 1) refugo(); return s.onerror(); } travou = 0; prova = false; ok(); };
      // o navegador jogou fora o que já tinha baixado e o segundo pedido falhou: tenta este mesmo até vir. Os outros esperam a vez, e nenhuma vida se perde
      s.onerror = () => { s.remove(); travou++; const v = vez[k] = (vez[k] || 0) + 1; veio[k] = L[k] + '?r=' + v; setTimeout(() => poe(k, ok), Math.min(8000, 400 * v)); };
      document.body.appendChild(s);
    };
    // a terceira onda só entra depois de chegar inteira, um arquivo atrás do outro, e quando a pessoa não está no meio de um toque. Se ninguém nasceu e o que
    // ela pediu precisa de tudo, não há o que esperar: roda conforme chega
    const liga = () => {
      if (!ligando) { if (B.G ? vieram < n || (!tudo() && Date.now() - mexeu < 700) : vieram < n && !tudo()) return; ligando = true; }
      if (i >= n) { clearInterval(vigia); sai(); while (pend.length) { const p = pend.shift(); semVida(() => roda(p)); } Object.defineProperty(window, 'B', { value: B, writable: true, configurable: true, enumerable: true }); return void fim(); }
      const k = ordem[i]; if (!veio[k] || rodando) return; rodando = true;
      poe(k, () => { rodando = false; i++; liga(); });
    };
    let rodando = false;
    const nasce = () => { // o último arquivo do berço rodou
      for (const v of vagas) if (!v.tam) vaga(v);
      solto = 1e9;
      semVida(() => depois.filter(x => x.b).forEach(roda)); berco = true; mostra(); atende(); liga();
    };
    // um de cada vez: só entra na página quem já chegou, e depois que o de antes rodou (o seguinte não pode passar na frente de um que falhou)
    const anda = () => {
      if (i < nc && veio[ordem[i]] && !rodando) { rodando = true; poe(ordem[i], () => { rodando = false; if (++i < nc) return anda(); if (ondas) nasce(); else { clearInterval(vigia); fim(); } }); }
      if (berco) liga();
      if (j < i) j = i;
      const teto = vieram < nc ? nc : n; // o resto só começa a baixar depois do berço
      while (!prova && j < teto && j - vieram < Math.min(8 + vieram, 40)) pede(ordem[j++]); // começa com poucos por vez (o primeiro chega logo) e vai abrindo a mão
    };
    // por relógio, porque redesenhar a cada arquivo custava 1 s num celular simples. Vinte segundos sem chegar nada: pede de novo só o que trava a fila; se ele vier, os outros também tinham morrido
    const vigia = setInterval(() => {
      diz(); atende(); anda();
      if (vieram < n && Date.now() - pediu > 20000) { let p = i; while (p < j && veio[ordem[p]]) p++; if (p < j) { pediu = Date.now(); pede(sonda = ordem[p]); } }
    }, 400);
    window.addEventListener('online', () => { if (!inteiro) faltam(); });
    anda();
  };
  // Logo depois de uma publicação o navegador ainda tem arquivos da versão de antes (o site manda guardar por dez minutos) e pode juntar com a lista nova.
  // Versão que este aparelho nunca abriu e arquivo que saiu do guardado sem perguntar ao site: confirma todos com o site e abre de novo, antes de rodar o resto.
  // A anotação precisa pegar antes de recarregar, senão isto daria voltas
  const VS = raiz.dataset.v, NOTA = 'bobolife.versao', anota = () => { try { localStorage.setItem(NOTA, VS); return localStorage.getItem(NOTA) === VS; } catch (e) { return false; } };
  const mista = () => { try { return !!VS && !guardada && B.site() && localStorage.getItem(NOTA) !== VS && performance.getEntriesByType('resource').some(r => /\/(js|css)\/[^?]+$/.test(r.name) && r.transferSize === 0 && r.decodedBodySize > 0); } catch (e) { return false; } };
  const confirma = async () => {
    const F = [...document.querySelectorAll('script[src^="js/"],link[href^="css/"]'), ...el('resto').content.querySelectorAll('script[src]')].map(x => x.getAttribute('src') || x.getAttribute('href')); let i = 0;
    const leva = async () => { while (i < F.length) if (!(await fetch(F[i++], { cache: 'no-cache' })).ok) throw 0; };
    frase = 'Chegou versão nova. Arrumando a casa…'; mostra(); await Promise.all(Array.from({ length: 10 }, leva)); if (!anota()) throw 0; location.reload();
  };
  mostra(); document.addEventListener('DOMContentLoaded', () => { if (mista()) confirma().catch(() => { frase = ''; carrega(); }); else { carrega(); if (VS && !guardada && B.site()) B.quando(anota); } });
}

})();
