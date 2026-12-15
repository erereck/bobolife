/* BoboLife — carreiras especiais: música, futebol, atuação, política, negócios e reality show */
'use strict';
(function () {
const B = window.B;
const SP = B.sys.special = {};
const UI = () => B.ui;
const CR = () => B.G.career;
// textos: plural, gênero dos cargos e artigo dos gêneros musicais
const pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);
const art = (id, m, f) => ['mpb', 'eletronica'].includes(id) ? f : m;
// militar da ativa (emprego ml_*): sem partido, reality nem empresa até pedir baixa
SP.mlAtivo = (G = B.G) => !!(G && G.job && /^ml_/.test(G.job.id || ''));
SP.offN = o => B.jt(String(o.n).replace(/\(a\)/g, ''));
const lowOff = o => SP.offN(o).toLowerCase().replace('república', 'República');
SP.actN = lvl => lvl === 1 ? B.g('Ator de comercial', 'Atriz de comercial') : SP.ACT[lvl].n;

// ---------- agenda: carreiras de tempo integral (no máximo 2 ao mesmo tempo) ----------
SP.FULL = [
  { k: 'fb', n: 'o futebol profissional', on: G => G.career.fb && G.career.fb.stage === 'pro' },
  { k: 'pol', n: 'o mandato', on: G => G.career.pol && G.career.pol.office },
  { k: 'act', n: 'a carreira de estrela', on: G => { const a = G.career.act; return !!a && a.lvl >= 3 && (a.lastLvl ?? a.lvl) >= 3 && G.year - (a.last || G.year) <= 5; } }, // parada há mais de 5 anos: ex-estrela, não ocupa agenda
  { k: 'music', n: 'a música', on: G => G.career.music && !G.career.music.kid && (G.career.music.label || G.career.music.fans >= 1e6) },
  { k: 'tube', n: 'o BoboTube', on: G => G.tube && G.tube.subs >= 1e6 },
  { k: 'royal', n: 'a coroa', on: G => G.royal && G.royal.st === 'monarch' },
  { k: 'space', n: 'a missão espacial', on: G => G.space && G.space.away },
  { k: 'job', n: 'o emprego', on: G => !!G.job && !G.job.custom && !(B.jobDef(G.job.id) || {}).pt }
];
SP.MAX_FULL = 2;
SP.REPLACES_JOB = ['fb', 'pol']; // virar profissional ou tomar posse já encerra o emprego
SP.busy = (G, except) => SP.FULL.filter(f => { if (f.k === except || (f.k === 'job' && SP.REPLACES_JOB.includes(except))) return false; try { return !!f.on(G); } catch (e) { return false; } });
// compromissos que não sobrevivem a prisão, emigração ou missão a Marte; devolve o que acabou (para o diário)
// what: 'pol' mandato · 'fb' contrato de jogador · 'label' gravadora · 'edu' matrícula em faculdade/técnico/pós
SP.endFor = (G, what = ['pol', 'fb', 'label', 'edu']) => {
  const out = [], c = G.career || {};
  if (what.includes('pol') && c.pol && c.pol.office) { const o = SP.office(c.pol.office); c.pol.office = null; c.pol.termLeft = 0; out.push(`você perdeu o mandato de ${o ? lowOff(o) : 'político'}`); if (c.special && o && [o.n, SP.offN(o)].includes(c.special)) c.special = null; }
  if (what.includes('fb') && c.fb && c.fb.stage === 'pro') { c.fb.stage = 'aposentado'; out.push(`o ${c.fb.club} rescindiu seu contrato`); if (c.special && /^Jogador/.test(c.special)) c.special = null; }
  if (what.includes('fb') && c.fb && c.fb.stage === 'base') { out.push(`a base do ${c.fb.club} te dispensou`); c.fb = null; }
  if (what.includes('label') && c.music && c.music.label) { out.push(`a ${c.music.label} rompeu seu contrato`); c.music.label = null; }
  if (what.includes('edu') && G.edu && ['facul', 'tecnico', 'pos'].includes(G.edu.stage)) { G.edu.stage = 'done'; G.edu.cost = 0; G.edu.year = 0; G.edu.payer = null; out.push('sua matrícula no curso foi trancada'); }
  if (out.length) B.log(B.cap(out.join(', ')) + '.', 'bad');
  return out;
};
SP.agendaFull = (G, k) => { const b = SP.busy(G, k); return b.length >= SP.MAX_FULL ? `Sua agenda já está lotada com ${b.map(x => x.n).join(' e ')}. Largue uma delas antes.` : null; };
SP.items = () => {
  const G = B.G, a = G.me.age, c = CR(), out = [{ h: 'Carreiras especiais' }];
  const busy = SP.busy(G); if (busy.length >= SP.MAX_FULL) out.push({ note: `🗓️ Agenda lotada: ${busy.map(x => x.n).join(' e ')}. Uma terceira carreira de tempo integral não cabe.` });
  out.push({ icon: '🎤', t: c.music ? `Música · ${B.short(c.music.fans)} fãs` : 'Carreira musical', s: c.music ? (c.music.kid ? 'Carreira mirim' : SP.genOf(c.music.genre)[1] + (c.music.label ? ' · ' + c.music.label : ' · independente')) : a < 14 ? 'Comece como cantor' + (B.G.me.g === 'f' ? 'a' : '') + ' mirim' : 'Do chuveiro para os palcos', go: true, dis: a < 5, fn: a >= 5 ? () => UI().push(SP.viewMusic) : null });
  if (c.fb || a <= 30) out.push({ icon: '⚽', t: c.fb ? `Futebol · ${c.fb.club}` : B.g('Jogador de futebol', 'Jogadora de futebol'), s: c.fb ? (c.fb.stage === 'base' ? 'Categoria de base' : c.fb.stage === 'aposentado' ? B.g('Aposentado', 'Aposentada') + ' dos gramados' : SP.TIERS[c.fb.tier].n + ` · ${pl(c.fb.goals, 'gol', 'gols')} na carreira`) : 'Peneiras de 10 a 17 anos', go: true, dis: a < 10, fn: a >= 10 ? () => UI().push(SP.viewFb) : null });
  out.push({ icon: '🎬', t: c.act ? `Atuação · ${SP.actN(c.act.lvl)}` : 'Atuação', s: c.act ? pl(c.act.roles, 'papel', 'papéis') : 'Novelas, filmes, Hollywood', go: true, dis: a < 6, fn: a >= 6 ? () => UI().push(SP.viewAct) : null });
  out.push({ icon: '🏛️', t: c.pol && c.pol.office ? SP.offN(SP.office(c.pol.office)) : 'Política', s: c.pol ? (c.pol.office ? `Aprovação ${c.pol.pop}% · ${B.anos(c.pol.termLeft)} de mandato` : c.pol.party) : 'Do vereador ao Planalto', go: true, dis: a < 16, fn: a >= 16 ? () => UI().push(SP.viewPol) : null });
  out.push({ icon: '🏪', t: 'Empreender', s: G.biz.length ? pl(G.biz.length, 'negócio', 'negócios') : 'Seja seu próprio chefe', go: true, dis: a < 18, fn: a >= 18 ? () => UI().push(SP.viewBiz) : null });
  out.push({ icon: '📺', t: 'Bobo Brother Brasil', s: G.flags.bbbWin ? B.g('Campeão!', 'Campeã!') + ' 🏆' : 'Inscrever-se no reality', go: true, dis: a < 18, fn: a >= 18 ? () => UI().push(SP.viewBBB) : null });
  return out;
};
const plusF = g => { g = Math.max(0, Math.round(g || 0)); return g >= 1 ? `+${B.short(g)} ${g === 1 ? 'fã' : 'fãs'}` : ''; };
// ganho irrisório (público no teto ou agenda lotada): o texto não pode anunciar sucesso que não aconteceu
const tinyGain = (g, base) => g < 1 || (base >= 1e5 && g < base * 0.005);
const tinyTxt = (m, g) => (SP.fanCeil(m) < SP.FAN_CAP ? 'a agenda lotada não deixou divulgar direito' : g >= 1 ? 'seu público já está perto do teto: quem tinha que virar fã já virou' : 'seu público já está no teto: quem tinha que virar fã já virou') + '.' + (g >= 1 ? ` Só ${plusF(g)}.` : '');
const fameOf = n => n < 500 ? 0 : B.clamp(Math.round(Math.log10(n) * 14 - 36));
const pushFame = n => { const t = fameOf(n); if (B.G.fame < t) B.fame(Math.min(8, t - B.G.fame)); };
// renda de estrela (música, atuação e futebol somados no ano) tem teto suave: o que passa de R$ 15 mi (de hoje) rende só 30%
// (empresário, equipe, agenda e o mercado que não absorve três carreiras de topo ao mesmo tempo). Devolve o que entrou de fato.
SP.STAR_CAP = 15e6;
SP.starEarn = v => {
  const G = B.G; v = Math.round(v || 0); if (!G || v <= 0) return 0;
  const free = Math.max(0, B.price(SP.STAR_CAP) - (G.yr.star || 0));
  const pay = Math.min(v, free) + Math.round(Math.max(0, v - free) * 0.3);
  G.yr.star = (G.yr.star || 0) + v;
  B.earn(pay); return pay;
};

// ================= MÚSICA =================
SP.GENRES = [['funk', 'Funk', '🔊'], ['sertanejo', 'Sertanejo', '🤠'], ['pagode', 'Pagode', '🥁'], ['rock', 'Rock', '🎸'], ['mpb', 'MPB', '🌺'], ['pop', 'Pop', '🎤'], ['trap', 'Rap/Trap', '🧢'], ['forro', 'Forró', '🪗'], ['gospel', 'Gospel', '🙏'], ['eletronica', 'Eletrônica', '🎧'], ['axe', 'Axé', '🎺'], ['brega', 'Brega/Tecnobrega', '💜']];
SP.KIDGEN = ['infantil', 'Música infantil', '🧸'];
// título inédito (sem repetir músicas já lançadas); se acabar a lista, vira remix
SP.songTitle = (m, pool) => {
  m.used = m.used || [];
  let fresh = pool.filter(t => !m.used.includes(t));
  if (!fresh.length) { const sfx = ['Remix', 'Ao Vivo', 'Acústico', 'Versão Piseiro', 'Feat. MC Bobolinha']; for (const p of pool) for (const x of sfx) { const t = `${p} (${x})`; if (!m.used.includes(t)) fresh.push(t); } }
  const t = fresh.length ? B.pick(fresh) : `${B.pick(pool)} (Remix ${B.rand(2, 9)})`;
  m.used.push(t); if (m.used.length > 150) m.used.shift(); return t;
};
// fãs têm teto (o planeta é finito): perto do topo, cada ganho rende menos
SP.FAN_CAP = 2e8;
SP.room = m => { const f = m.fans || 0; if (!m.kid && f < 1e6 && B.G && SP.agendaFull && SP.agendaFull(B.G, 'music')) return Math.max(0, 1 - f / 1e6); return Math.max(0, 1 - f / SP.FAN_CAP); };
SP.fanCeil = m => (!m.kid && (m.fans || 0) <= 990000 && B.G && SP.agendaFull && SP.agendaFull(B.G, 'music')) ? 990000 : SP.FAN_CAP;
SP.addFans = (m, g) => { const ceil = SP.fanCeil(m), f0 = m.fans || 0; g = Math.round(g > 0 ? g * SP.room(m) : g); m.fans = B.clamp(Math.round(f0 + g), 0, Math.max(ceil, Math.min(f0, SP.FAN_CAP))); return m.fans - f0; };
SP.musicIncome = f => Math.min(f, 1e6) * 0.25 + Math.max(0, Math.min(f, 2e7) - 1e6) * 0.06 + Math.max(0, f - 2e7) * 0.02;
SP.genOf = id => SP.GENRES.find(g => g[0] === id) || SP.KIDGEN;
const LABELS = ['Som Bobo Produções', 'Bobo Records', 'Bobiversal Music', 'Gravadora Tá Tocando', 'Bony Bobo Music'];
SP.talent = () => { const s = B.G.skills; return Math.max(s.canto || 0, s.violao || 0, s.piano || 0, s.bateria || 0, s.danca || 0) * 0.55 + B.me().int * 0.12 + B.me().look * 0.12 + (B.trait('artista') ? 10 : 0); };
SP.viewMusic = () => {
  const G = B.G, m = CR().music;
  if (!m && G.me.age < 14) return { title: 'Carreira mirim', items: [{ note: 'Antes dos 14 anos, só dá pra ser artista mirim: festinhas, concursos de calouros e musiquinhas infantis. Aos 14 você escolhe seu estilo de verdade.' }, { icon: '🧸', t: 'Começar a carreira mirim', s: 'Treine canto e dança em Ações → Hobbies', hot: true, fn: () => UI().act(() => { const f = B.me().first; CR().music = { genre: 'infantil', kid: true, fans: B.rand(5, 40), singles: 0, albums: 0, hits: 0, label: null, awards: 0, rel: 0, stage: B.pick([f + ' Mirim', B.g('Pequeno ', 'Pequena ') + f, B.g('Menino ', 'Menina ') + f + ' e a Turminha']) }; return { t: `Nasce ${B.g('um astro', 'uma estrela')} mirim: ${CR().music.stage}! Seus pais já mandaram o vídeo no grupo da família.`, icon: '🧸', c: 'good' }; }) }] };
  if (m && m.kid) return SP.viewKidMusic();
  if (!m) return { title: 'Carreira musical', items: [{ note: 'Escolha seu gênero. Treine canto e instrumentos em Ações → Hobbies para fazer mais sucesso.' }, ...SP.GENRES.map(g => ({ icon: g[2], t: g[1], fn: () => UI().act(() => { CR().music = { genre: g[0], fans: B.rand(10, 80), singles: 0, albums: 0, hits: 0, label: null, awards: 0, rel: 0 }; return { t: `Você começou sua carreira ${art(g[0], 'no', 'na')} ${g[1]}! Nome artístico: ${SP.stageName(g[0])}.`, icon: g[2], c: 'good' }; }) }))] };
  const gen = SP.genOf(m.genre);
  return {
    title: m.stage || 'Música',
    top: `<div class="prof"><div class="pa" style="font-size:50px">${gen[2]}</div><div><h4>${B.esc(m.stage || B.name(B.me()))}</h4><p>${gen[1]} · ${B.short(m.fans)} fãs · ${pl(m.hits, 'hit', 'hits')}</p><p>${pl(m.singles, 'single', 'singles')} · ${pl(m.albums, 'álbum', 'álbuns')} · ${m.label ? B.esc(m.label) : 'independente'}${m.awards ? ' · 🏆 ' + m.awards : ''}</p></div></div>`,
    items: [
      !m.kid && m.fans < 1e6 && SP.agendaFull(G, 'music') ? { note: '🗓️ Agenda lotada: sua música não passa de 1 milhão de fãs enquanto você tiver outras duas carreiras de tempo integral.' } : null,
      { icon: '🎵', t: 'Lançar um single', s: 'Até 2 por ano', fn: () => UI().act(() => SP.release(false)) },
      { icon: '💿', t: 'Gravar um álbum', s: m.label ? 'A gravadora paga o estúdio' : B.fmt(B.price(25000)) + ' de estúdio', fn: () => UI().act(() => SP.release(true)) },
      { icon: '🎤', t: m.fans > 20000 ? 'Fazer uma turnê' : 'Fazer um show', s: 'Minijogo de ritmo', fn: () => UI().act(SP.show) },
      { icon: '📹', t: 'Gravar videoclipe', s: B.fmt(B.price(40000)), fn: () => UI().act(SP.clip) },
      { icon: '🎚️', t: 'Ensaiar', s: 'Melhora suas habilidades', fn: () => UI().act(() => { if (!B.limit('rehearse', 2)) return null; const k = ['canto', 'violao', 'piano', 'bateria'].sort((a, b) => B.skill(b) - B.skill(a))[0]; B.skill(k, B.rand(3, 7)); return { t: `Você ensaiou horas. ${B.SKILLS[k].name}: ${B.skill(k)}.`, icon: '🎚️', c: 'good' }; }) },
      { icon: '✏️', t: 'Mudar nome artístico', fn: () => UI().act(async () => { const n = await UI().ask('Nome artístico', 'Como você quer ser chamad' + B.o() + '?', m.stage || ''); if (!n) return null; m.stage = n.replace(/[<>]/g, '').slice(0, 24); return { t: `Agora você é ${m.stage}!`, icon: '✨', keep: true }; }) },
      { icon: '🚪', t: 'Largar a música', fn: () => UI().act(async () => { if (!await UI().confirm('Largar a música?', 'Seus fãs vão sentir saudade.', 'Largar', 'Cancelar')) return null; CR().music = null; return { t: 'Você pendurou o microfone.', icon: '🎤' }; }) }
    ]
  };
};
SP.viewKidMusic = () => {
  const G = B.G, m = CR().music, a = G.me.age;
  const top = `<div class="prof"><div class="pa" style="font-size:50px">🧸</div><div><h4>${B.esc(m.stage || B.name(B.me()))}</h4><p>Artista mirim · ${B.short(m.fans)} fãs · ${pl(m.hits, 'hit infantil', 'hits infantis')}</p><p>${pl(m.singles, 'musiquinha gravada', 'musiquinhas gravadas')}${m.awards ? ' · 🏆 ' + m.awards : ''}</p></div></div>`;
  const quit = { icon: '🚪', t: 'Largar a música', fn: () => UI().act(async () => { if (!await UI().confirm('Largar a música?', 'Seus fãs mirins vão chorar (literalmente).', 'Largar', 'Cancelar')) return null; CR().music = null; return { t: 'Você pendurou o microfone de brinquedo.', icon: '🎤' }; }) };
  if (a >= 14) return { title: 'Hora de crescer', top, items: [{ note: 'Você cresceu! Escolha seu estilo para virar artista de verdade. Parte dos fãs mirins vai junto.' }, ...SP.GENRES.map(g => ({ icon: g[2], t: g[1], fn: () => UI().act(() => { m.genre = g[0]; m.kid = false; m.fans = Math.round(m.fans * 0.6); SP.stageName(g[0]); B.memory('Trocou a carreira mirim ' + art(g[0], 'pelo', 'pela') + ' ' + g[1], g[2]); return { t: `Adeus, música infantil! Agora você é ${m.stage}, ${art(g[0], 'do', 'da')} ${g[1]}. ${B.short(m.fans)} fãs cresceram com você.`, icon: g[2], c: 'good' }; }) })), quit] };
  return {
    title: 'Carreira mirim', top,
    items: [
      { icon: '🎂', t: 'Cantar em festa infantil', s: 'Até 2 por ano', fn: () => UI().act(SP.kidParty) },
      { icon: '📺', t: 'Concurso de calouros mirins', s: 'A Voz Bobinha Kids · minijogo', fn: () => UI().act(SP.kidContest) },
      { icon: '🎵', t: 'Gravar musiquinha infantil', s: '1 por ano', fn: () => UI().act(SP.kidSong) },
      { icon: '🎚️', t: 'Ensaiar', s: 'Melhora suas habilidades', fn: () => UI().act(() => { if (!B.limit('rehearse', 2)) return null; const k = ['canto', 'danca'].sort((x, y) => B.skill(y) - B.skill(x))[0]; B.skill(k, B.rand(2, 5)); return { t: `Você ensaiou com a escova de cabelo como microfone. ${B.SKILLS[k].name}: ${B.skill(k)}.`, icon: '🎚️', c: 'good' }; }) },
      { icon: '✏️', t: 'Mudar nome artístico', fn: () => UI().act(async () => { const n = await UI().ask('Nome artístico', 'Como você quer ser chamad' + B.o() + '?', m.stage || ''); if (!n) return null; m.stage = n.replace(/[<>]/g, '').slice(0, 24); return { t: `Agora você é ${m.stage}!`, icon: '✨', keep: true }; }) },
      quit
    ]
  };
};
SP.kidParty = () => {
  const m = CR().music;
  if (!B.limit('kidparty', 2)) return { t: 'Sua agenda de festinhas está lotada até o ano que vem.', icon: '📅' };
  const t = SP.talent(), pay = B.price(Math.round(B.rand(80, 400) * (0.6 + t / 80)));
  const g = SP.addFans(m, B.rand(5, 25) + t / 3); B.money(pay); B.stat('hap', 3);
  return { t: B.pick([`Você cantou "Parabéns" em ritmo de axé e a festa inteira dançou. Cachê: ${B.fmt(pay)} e um saquinho de doces.`, `Você animou o aniversário de 5 anos do Pedrinho. Ele chorou de emoção (ou porque o balão estourou). Cachê: ${B.fmt(pay)}.`, `Show na festa da escola! As tias tiraram 300 fotos. Cachê: ${B.fmt(pay)}.`]) + (g >= 1 ? ` ${plusF(g)}.` : ''), icon: '🎂', c: 'good' };
};
SP.kidContest = async () => {
  const m = CR().music;
  if (!B.limit('kidcontest', 1)) return { t: 'Um concurso por ano. Os jurados precisam se recuperar.', icon: '⏳' };
  const r = await B.mini.timing({ title: '🎤 A Voz Bobinha Kids', sub: 'Acerte o tempo da música três vezes!', rounds: 3, speed: 1.1 });
  const score = SP.talent() + r * 15 + B.rand(-15, 15);
  if (score >= 70) { const g = SP.addFans(m, B.rand(2000, 15000)), prize = B.price(10000); m.awards++; B.money(prize); B.fame(4); B.memory('Venceu o programa A Voz Bobinha Kids', '🏆'); return { t: `VOCÊ VENCEU O PROGRAMA "A VOZ BOBINHA KIDS"! O jurado chorou, a plateia chorou, sua avó desmaiou. ${g >= 1 ? plusF(g) + ' e ' : ''}${B.fmt(prize)} (que seus pais correram pra guardar).`, icon: '🏆', c: 'good big', confetti: true }; }
  if (score >= 45) { const g = SP.addFans(m, B.rand(300, 2000)); B.fame(1); return { t: `Você chegou à final e perdeu para uma criança que cantava ópera. ${g >= 1 ? 'Mesmo assim: ' + plusF(g) + '.' : 'Pelo menos a merenda do camarim era boa.'}`, icon: '📺', c: 'good' }; }
  return { t: 'Você foi eliminad' + B.o() + ' na primeira fase. O jurado disse que você tem futuro (no coral da escola).', icon: '📺', c: 'bad' };
};
SP.kidSong = () => {
  const G = B.G, m = CR().music;
  if (!B.limit('kidsong', 1)) return { t: 'Uma musiquinha por ano. Inspiração mirim tem limite.', icon: '⏳' };
  const q = B.clamp(SP.talent() + B.rand(-20, 25), 0, 100);
  const title = SP.songTitle(m, ['A Dança do Abacaxi', 'Escova os Dentinhos', 'Meu Cachorro Bob', 'Pula Pipoquinha', 'O Sapo Que Queria Voar', 'Lanchinho da Escola', 'Bom Dia, Solzinho', 'A Galinha Que Fazia Pix', 'O Dinossauro Banguela', 'Tchau, Chupeta', 'A Formiguinha Atrasada', 'Pirata da Banheira', 'Minha Mochila Mágica', 'O Gato Que Miava em Inglês']);
  let raw = (q * q / 25) * B.randf(1, 4); m.singles++; m.rel = G.year;
  const base0 = m.fans || 0, febre = q >= 75 && B.chance(0.4);
  if (febre) raw *= 4;
  const gain = SP.addFans(m, raw); // ganho real, já com o teto
  let txt = `Você gravou "${title}".${gain >= 1 ? ' ' + plusF(gain) + '.' : ''}`;
  if (febre && !tinyGain(gain, base0)) { m.hits++; B.fame(3); txt = `"${title}" virou febre nas escolinhas! Toda criança do país sabe a coreografia. ${plusF(gain)}!`; B.memory(`Lançou o hit infantil "${title}"`, '🧸'); }
  const pay = Math.round(B.price(gain * 0.15)); B.money(pay); pushFame(m.fans); B.stat('hap', 4);
  return { t: txt + (pay > 50 ? ` Rendeu ${B.fmt(pay)} (seus pais guardaram uma parte).` : ''), icon: '🎵', c: q >= 50 ? 'good' : '' };
};
SP.stageName = g => { const m = CR().music; const f = B.me().first; m.stage = ({ funk: 'MC ' + f, sertanejo: f + ' & ' + B.pick(['Bruno', 'Marquinhos', 'Luan', 'Rayane', 'Thiago', 'Leandro']), pagode: 'Grupo Bobo de Fé', rock: B.pick(['Os ', 'The ']) + B.pick(['Bobos Elétricos', 'Ratos de Bobão', 'Paralamas do Bobo', 'Bobo Lixo']), trap: 'Lil ' + f, eletronica: 'DJ ' + f.toUpperCase(), gospel: 'Ministério ' + f, axe: f + ' do Axé', brega: f + ' Paixão' })[g] || f + ' ' + B.me().last; return m.stage; };
SP.release = album => {
  const G = B.G, m = CR().music;
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit(album ? 'album' : 'single', album ? 1 : 2)) return { t: album ? 'Um álbum por ano já é muito trabalho.' : 'Seu público precisa respirar entre lançamentos.', icon: '⏳' };
  if (album && !m.label && !B.pay(B.price(25000))) return { t: 'Sem dinheiro para o estúdio.', icon: '💸', c: 'bad' };
  B.bigUse();
  const q = B.clamp(SP.talent() + B.rand(-20, 28) + (m.label ? 8 : 0) + (B.trait('sortudo') ? 5 : 0), 0, 100);
  const mult = (album ? 2.5 : 1) * (m.label ? 2.5 : 1);
  // rendimento decrescente: a base de fãs ajuda, mas pela raiz (antes era proporcional e fazia megaestrelas ganharem dezenas de milhões por lançamento)
  let raw = (q * q / 25) * B.randf(2, 10) * mult + Math.sqrt(m.fans || 0) * (q / 100) * B.randf(10, 60) * mult;
  const title = SP.songTitle(m, ['Saudade de Você', 'Bota Pra Tremer', 'Coração Bobo', 'Paredão', 'Sextou', 'Ex Mandou Mensagem', 'Chorando no Ubobo', 'Lua de Mel', 'Vai Malandra Boba', 'Liguei de Madrugada', 'Tô Nem Aí (Tô Sim)', 'Recaída', 'Batidão do Amor', 'Céu de Brigadeiro', 'Te Amo, Boleto', 'Áudio de 7 Minutos', 'Visualizou e Não Respondeu', 'Coração no Modo Avião', 'Fim de Semana em Bobópolis', 'Volta Pra Mim (Mas Traz o Carregador)', 'Lágrimas no Pagode', 'Bonde do Pix', 'Sofrência na Laje', 'Te Esqueci (Mentira)', 'Amor de Rodoviária', 'Saudade Tem Wi-Fi?', 'Meu Ex Virou Coach', 'Noite Sem Fim no Posto', 'Beijo de Novela', 'Bota a Cara no Sol', 'Quero Colo', 'Dançando na Chuva de Granizo', 'Último Ônibus', 'Rolê Aleatório', 'Fiz Tudo Por Você (E Nada Por Mim)', 'Batom Vermelho', 'Paixão de Carnaval', 'Hino do Churrasco', 'Sereno da Madrugada', 'Cobertor de Orelha']);
  m[album ? 'albums' : 'singles']++; m.rel = G.year;
  const base0 = m.fans || 0, hit = q >= 82 && B.chance(0.6), flop = q < 30;
  if (hit) raw = Math.max(raw * 3, 30000 * mult); else if (flop) raw *= 0.3;
  const gain = SP.addFans(m, raw); // ganho REAL, depois dos tetos (o texto mostra só o que aconteceu)
  const tiny = tinyGain(gain, base0), obra = album ? 'o álbum' : 'o single';
  let txt;
  if (flop) txt = `"${title}" foi um fracasso. Os críticos chamaram de "barulho com rima".`;
  else if (hit && !tiny) { m.hits++; m.hitYear = G.year; B.fame(6); txt = `"${title}" virou HIT! Tocando em todo lugar, do carro de som ao casamento. ${plusF(gain)}!`; if (m.hits <= 5 || gain >= base0 * 0.1) B.memory(`Lançou o hit "${title}"`, '🔥'); }
  else if (hit) txt = `${album ? 'O álbum' : 'A música'} "${title}" ficou ${album ? 'ótimo' : 'ótima'} e tocou bastante, mas ${tinyTxt(m, gain)}`;
  else if (tiny) txt = `Você lançou ${obra} "${title}". Tocou, mas ${tinyTxt(m, gain)}`;
  else txt = `Você lançou ${obra} "${title}". ${plusF(gain)}.`;
  // streams: pelos fãs novos e pela base (com teto: um single de estrela rende uns poucos milhões, não R$ 100 mi)
  const pay = Math.round(B.price(Math.min(gain * (m.label ? 1.2 : 0.6) + (flop ? 0 : SP.musicIncome(m.fans) * (album ? 0.25 : 0.1)), album ? 8e6 : 4e6)));
  const paid = SP.starEarn(pay); pushFame(m.fans); B.stat('hap', q > 60 ? 5 : -2);
  return { t: txt + (paid > 100 ? ` Ganhou ${B.fmt(paid)} em streams.` : ''), icon: album ? '💿' : '🎵', c: q >= 60 ? 'good' : q < 30 ? 'bad' : '' };
};
SP.show = async () => {
  const m = CR().music;
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('show', 2)) return { t: 'Sua voz precisa descansar.', icon: '🤐' };
  B.bigUse();
  const r = await B.mini.timing({ title: '🎤 Show!', sub: 'Acerte o tempo da música três vezes!', rounds: 3, speed: 1.3 });
  // o lugar depende do tamanho do público (lotação tem limite e varia: nada de 200 mil pessoas toda vez)
  const VEN = m.fans > 1e6 ? [['num ginásio', 15000], ['numa arena', 40000], ['num estádio', 70000], ['num festival', 120000], ['no maior festival do país', 200000]]
    : m.fans > 20000 ? [['num teatro', 1500], ['numa casa de shows', 6000], ['num ginásio', 12000], ['num festival', 30000]]
    : [['num barzinho', 150], ['numa casa de shows', 1500], ['numa festa de cidade', 5000]];
  const fit = VEN.filter(v => v[1] <= Math.max(VEN[0][1], m.fans * 0.2)), ven = B.pick(fit.length ? fit : VEN);
  const crowd = Math.max(30, Math.round(Math.min(ven[1], Math.max(ven[1] * B.randf(0.35, 0.7), m.fans * B.randf(0.02, 0.15)))));
  const ticket = m.fans > 200000 ? 250 : m.fans > 20000 ? 90 : 20;
  const share = B.clamp(0.6 - 0.32 * Math.log10(Math.max(1, crowd / 2000)), 0.1, 0.6); // cachê líquido: produção, equipe e casa ficam com o resto (no máximo 10% num estádio)
  const pay = SP.starEarn(Math.round(B.price(crowd * ticket * (0.4 + r * 0.3) * share))); SP.addFans(m, crowd * r * 0.3); pushFame(m.fans); B.stat('hap', 4 + r * 2);
  return { t: r >= 2 ? `Show impecável para ${B.num(crowd)} pessoas ${ven[0]}! A plateia cantou junto. Cachê: ${B.fmt(pay)}.` : r === 1 ? `Show ok para ${B.num(crowd)} pessoas ${ven[0]}. Desafinou no refrão, mas ninguém ligou. Cachê: ${B.fmt(pay)}.` : `Show desastroso ${ven[0]}: o som falhou e você esqueceu a letra. Cachê: ${B.fmt(pay)}.`, icon: '🎤', c: r >= 2 ? 'good' : r === 0 ? 'bad' : '' };
};
SP.clip = () => {
  const m = CR().music;
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('clip', 1)) return { t: 'Um clipe por ano.', icon: '📹' };
  if (!B.pay(B.price(40000))) return { t: 'Sem dinheiro para o clipe.', icon: '💸', c: 'bad' };
  B.bigUse();
  const base0 = m.fans || 0, g = SP.addFans(m, Math.sqrt(base0) * B.randf(15, 90) + B.rand(1000, 8000)); pushFame(m.fans);
  const onde = B.pick(['numa mansão alugada', 'com dançarinas e um carro emprestado', 'gravado na laje com drone', 'com a participação de um cachorro famoso']);
  if (tinyGain(g, base0)) return { t: `Seu clipe ${onde} ficou lindo, mas ${tinyTxt(m, g)}`, icon: '📹' };
  return { t: `Seu clipe ${onde} bombou: ${plusF(g)}.`, icon: '📹', c: 'good' };
};
B.on('year', G => {
  const m = G.career.music; if (!m) return;
  if (m.fans > SP.FAN_CAP) m.fans = SP.FAN_CAP;
  const parado = !!G.prison || !!(G.space && G.space.away); // preso ou em Marte: só os direitos das músicas antigas
  SP.starEarn(B.price((m.kid ? m.fans * 0.08 : SP.musicIncome(m.fans)) * (parado ? 0.5 : 1)));
  if (m.rel !== G.year - 1 && m.rel !== G.year) m.fans = Math.round(m.fans * 0.88);
  if (parado) return;
  if (m.kid && G.me.age >= 18) { B.log(`${m.stage || 'Sua carreira mirim'} se aposentou: a fase da música infantil acabou junto com a adolescência. Para voltar aos palcos, escolha um estilo em Carreira → Música.`); G.career.music = null; return; }
  if (m.kid && G.me.age === 16) B.log('Seus fãs mirins cresceram. Já passou da hora de escolher um estilo de verdade em Carreira → Música.');
  if (m.kid && G.me.age === 14) B.softPop({ icon: '🎤', title: 'Hora de crescer', text: 'Você fez 14 anos! Já dá pra deixar a música infantil e escolher seu estilo. Vá em Carreira → Música quando quiser.', choices: [{ t: 'Bora!' }] });
  if (!m.kid && !m.label && m.fans > 40000 && !SP.agendaFull(G, 'music') && B.chance(0.4)) {
    const lab = B.pick(LABELS), adv = B.price(Math.round(m.fans * 1.5));
    B.popup({ icon: '📝', title: 'Proposta de gravadora!', text: `A ${lab} quer te contratar! Adiantamento: ${B.fmt(adv)}.`, choices: [{ t: 'Assinar contrato', fx: () => { m.label = lab; B.money(adv); B.memory('Assinou com a ' + lab, '📝'); return { t: `Você assinou com a ${lab}!`, c: 'good' }; } }, { t: 'Continuar independente', fx: () => 'Você recusou. Arte livre!' }] });
  }
  if (m.hitYear === G.year - 1 && B.chance(0.35)) { m.awards++; B.fame(5); B.log('Você ganhou o Prêmio Bobo de Música! 🏆', 'good big'); B.memory('Ganhou o Prêmio Bobo de Música', '🏆'); }
}, 76);

// ================= FUTEBOL =================
SP.TIERS = [
  { n: 'Série C', clubs: ['Bobo Futebol Clube', 'Esporte Clube Pé de Pano', 'Atlético Bobense', 'Ypiranguinha'], sal: 60000 },
  { n: 'Série B', clubs: ['Sport Club Bobolândia', 'Paysandobo', 'Vila Nova Boba', 'Grêmio Tapetão'], sal: 300000 },
  { n: 'Série A', clubs: ['Clube de Regatas Bobo', 'Sociedade Esportiva Bobense', 'Bobofogo', 'Internacional de Bobópolis', 'Cruzeiro do Sul Bobo'], sal: 800000 },
  { n: 'Europa', clubs: ['Sporting Bobo de Lisboa', 'Inter de Bobolândia', 'Olympique Bobonnais', 'Borussia Bobo', 'Atlético Bobrileño'], sal: 4000000 },
  { n: 'Elite mundial', clubs: ['Real Club Galáctico', 'Bobo City (petrodólares)', 'Paris Bobo-Germain'], sal: 12000000 }
];
SP.viewFb = () => {
  const G = B.G, f = CR().fb, a = G.me.age;
  if (!f) {
    return { title: 'Futebol', items: [{ note: `Habilidade no futebol: ${B.skill('futebol')}. Treine em Ações → Hobbies. Peneiras dos 10 aos 17 anos.` }, a >= 10 && a <= 17 ? { icon: '🥅', t: 'Fazer uma peneira', s: 'Cobre 5 pênaltis', hot: true, fn: () => UI().act(SP.peneira) } : { icon: '⏰', t: a > 17 ? 'Você passou da idade das peneiras' : B.g('Muito novo', 'Muito nova') + ' para peneiras', dis: true }, a > 17 && a < 30 && B.skill('futebol') >= 70 ? { icon: '🤝', t: 'Tentar time da Série C', s: 'Seu talento fala por você', fn: () => UI().act(() => { const full = SP.agendaFull(B.G, 'fb'); if (full) return { t: full, icon: '🗓️' }; if (!B.limit('lateFb', 1)) return null; if (B.chance(0.35)) { SP.signFb(0, 'pro'); return { t: `Você foi contratad${B.o()} pelo ${CR().fb.club}! Aos ${a}, quem diria.`, icon: '⚽', c: 'good' }; } return { t: 'O técnico disse que você é "velho demais para promessa".', icon: '⚽', c: 'bad' }; }) } : null] };
  }
  const t = SP.TIERS[f.tier];
  const items = [];
  if (f.stage !== 'aposentado') {
    items.push({ icon: '🏃', t: 'Treinar pesado', s: 'Habilidade e saúde', fn: () => UI().act(() => { if (!B.limit('fbtrain', 2)) return null; B.skill('futebol', B.rand(2, 5)); B.stat('hea', 2); return { t: 'Você treinou finalização até o roupeiro pedir pra ir embora.', icon: '🏃', c: 'good' }; }) });
    items.push({ icon: '🎙️', t: 'Dar entrevista', s: 'Fama', fn: () => UI().act(() => { if (!B.limit('fbint', 1)) return null; B.fame(f.tier + 1); return { t: B.pick(['"O grupo está de parabéns, o professor passou confiança."', '"Futebol é uma caixinha de surpresas."', '"Agora é levantar a cabeça e pensar no próximo jogo."', '"Primeiramente agradecer a Deus."']), icon: '🎙️' }; }) });
    if (f.stage === 'pro') items.push({ icon: '✈️', t: 'Pedir transferência', s: 'Se seu futebol permitir', fn: () => UI().act(SP.transfer) });
    if (f.stage === 'pro' && a >= 28) items.push({ icon: '👋', t: 'Pendurar as chuteiras', fn: () => UI().act(async () => { if (!await UI().confirm('Aposentar?', 'Encerrar a carreira de jogador?', 'Aposentar', 'Cancelar')) return null; return SP.fbRetire(); }) });
  }
  return {
    title: f.club,
    top: `<div class="prof"><div class="pa" style="font-size:50px">⚽</div><div><h4>${B.esc(f.club)}</h4><p>${f.stage === 'base' ? 'Categoria de base' : f.stage === 'aposentado' ? B.g('Aposentado', 'Aposentada') : t.n + ' · ' + B.fmt(B.price(t.sal)) + '/ano'}</p><p>${pl(f.goals, 'gol', 'gols')} · ${pl(f.seasons, 'temporada', 'temporadas')} · ${pl(f.caps, 'jogo', 'jogos')} pela Seleção${f.titles ? ' · 🏆 ' + f.titles : ''}${f.ballon ? ' · ⚽🥇 ' + f.ballon : ''}</p></div></div>`,
    items
  };
};
SP.signFb = (tier, stage) => {
  const f = CR().fb = CR().fb || { goals: 0, seasons: 0, caps: 0, titles: 0, ballon: 0 };
  f.tier = tier; f.stage = stage; f.club = B.pick(SP.TIERS[tier].clubs);
  CR().special = stage === 'pro' ? B.g('Jogador do ', 'Jogadora do ') + f.club : null;
  if (stage === 'pro' && B.G.job) B.sys.career.quit(true);
};
SP.peneira = async () => {
  if (!B.limit('peneira', 1)) return { t: 'Uma peneira por ano.', icon: '⏳' };
  const goals = await B.mini.penalty({ title: '🥅 Peneira', sub: 'Escolha o canto. 5 cobranças.', n: 5 });
  const sk = B.skill('futebol') + (B.trait('atleta') ? 15 : 0);
  if (goals >= 3 && (sk >= 20 || goals === 5)) { SP.signFb(0, 'base'); B.skill('futebol', 5); B.memory('Passou na peneira do ' + CR().fb.club, '⚽'); return { t: `Você fez ${goals} gols e passou na peneira! Agora é da base do ${CR().fb.club}! ⚽`, icon: '⚽', c: 'good big', confetti: true }; }
  B.skill('futebol', 2);
  return { t: `Você fez ${goals}/5 gols. O olheiro disse: "Volta ano que vem, ${B.g('garoto', 'garota')}".`, icon: '🥅', c: 'bad' };
};
SP.transfer = () => {
  const f = CR().fb;
  if (f.moved === B.G.year) return { t: 'Você acabou de trocar de clube este ano. Deixa a poeira baixar antes de arrumar as malas de novo.', icon: '✈️' };
  if (!B.limit('fbtransfer', 1)) return null;
  const sk = B.skill('futebol');
  if (f.tier < 4 && sk >= 45 + f.tier * 12 && B.chance(0.5)) { SP.signFb(f.tier + 1, 'pro'); f.moved = B.G.year; B.memory('Transferid' + B.o() + ' para o ' + f.club, '✈️'); return { t: `Transferência fechada! Você agora joga no ${f.club} (${SP.TIERS[f.tier].n})!`, icon: '✈️', c: 'good big', confetti: true }; }
  return { t: 'Nenhum clube maior se interessou. Seu empresário disse que "o mercado está difícil".', icon: '📵', c: 'bad' };
};
SP.fbRetire = () => { const f = CR().fb; f.stage = 'aposentado'; CR().special = null; B.memory('Pendurou as chuteiras', '👟'); return { t: `Você se aposentou do futebol com ${pl(f.goals, 'gol', 'gols')} na carreira.`, icon: '👟', c: 'good' }; };
B.on('year', G => {
  const f = G.career.fb; if (!f || f.stage === 'aposentado') return;
  if (G.prison || (G.space && G.space.away)) { SP.endFor(G, ['fb']); return; } // contrato não sobrevive à cadeia nem a 3 anos em Marte
  const a = G.me.age, sk = B.skill('futebol') + (B.trait('atleta') ? 8 : 0);
  if (f.stage === 'base') {
    B.skill('futebol', B.rand(2, 6));
    if (a >= 16 && sk >= 40 && SP.agendaFull(G, 'fb')) { if (B.chance(0.5)) B.log('O clube queria te profissionalizar, mas sua agenda não deixa.'); }
    else if (a >= 16 && sk >= 40) { f.stage = 'pro'; G.career.special = B.g('Jogador do ', 'Jogadora do ') + f.club; if (G.job) B.sys.career.quit(true); B.log(`Você subiu para o time profissional do ${f.club}! ⚽`, 'good big'); B.memory('Estreou como profissional', '⚽'); }
    else if (a >= 19) { G.career.fb = null; B.log('Você foi dispensad' + B.o() + ' da base. O sonho do futebol acabou.', 'bad'); }
    return;
  }
  f.seasons++;
  SP.starEarn(B.price(SP.TIERS[f.tier].sal));
  if (a >= 31) B.skill('futebol', -B.rand(2, 5)); else B.skill('futebol', B.rand(0, 3));
  if (B.chance(0.08)) { B.stat('hea', -B.rand(10, 25)); B.log('Você rompeu o ligamento do joelho e ficou meses parad' + B.o() + '.', 'bad'); return; }
  const goals = Math.max(0, Math.round(B.gauss(sk / 4 * (G.me.hea / 100), 5) - f.tier * 2));
  f.goals += goals;
  B.log(`Temporada pelo ${f.club}: ${pl(goals, 'gol', 'gols')}.`, goals > 15 ? 'good' : '');
  B.fame(Math.max(0, Math.round(goals / 10) + f.tier - 1));
  if (f.tier >= 2 && sk >= 72 && B.chance(0.45)) { f.caps += B.rand(3, 10); if (!G.flags.selecao) { const se = SP.selecao(G); G.flags.selecao = true; B.memory('Convocad' + B.o() + ' para a ' + se.n, '🟡'); B.log('Você foi convocad' + B.o() + ' para a ' + se.n.toUpperCase() + '! ' + se.flag, 'good big'); } f.called = G.year; }
  if (B.chance(goals / 60) && f.tier >= 1) { f.titles++; B.log(`O ${f.club} foi CAMPEÃO! 🏆`, 'good'); }
  if (f.tier >= 3 && goals >= 28 && B.chance(0.35)) { f.ballon++; B.fame(12); B.log('Você ganhou a BOLA DE OURO! Melhor do mundo! ⚽🥇', 'good big'); B.memory('Ganhou a Bola de Ouro', '🥇'); }
  if (f.called === G.year && G.year % 4 === 2 && SP.copaFinal(G)) {
    B.popup({ icon: '🏆', title: 'Final da Copa do Mundo!', text: 'Empate na final! A decisão vai para os pênaltis... e você vai bater o último!', choices: [{ t: 'Pegar a bola', fx: async () => { const g = await B.mini.penalty({ title: '🏆 Final da Copa', sub: 'Uma cobrança. O país inteiro assiste.', n: 1 }); if (g) { f.titles++; G.flags.worldCup = true; if (SP.selecao(G).br) G.flags.w_copa = G.year; else { G.flags.selCopa = G.year; if (G.flags.w_copa !== G.year) G.flags.quiz_copa_fora = G.year; } B.fame(20); B.stat('hap', 25); B.memory(B.g('CAMPEÃO DO MUNDO!', 'CAMPEÃ DO MUNDO!'), '🏆'); B.confetti(160); return { t: 'GOOOOOL! VOCÊ É CAMPEÃ' + (B.me().g === 'f' ? '' : 'O') + ' DO MUNDO! ' + (SP.selecao(G).br ? 'O Brasil' : 'Seu país') + ' para pra te ver erguer a taça!', c: 'good big' }; } if (SP.selecao(G).br) G.flags.quiz_copa_fora = G.year; else G.flags.selFora = G.year; B.stat('hap', -20); B.fame(-5); return { t: 'Você chutou pra fora... ' + (SP.selecao(G).br ? 'O Brasil' : 'Seu país') + ' chora. Você vira meme por 10 anos.', c: 'bad big' }; } }] });
  }
  if (goals > 20 && f.tier < 4 && f.moved !== G.year && B.chance(0.35)) {
    const nt = f.tier + 1, club = B.pick(SP.TIERS[nt].clubs);
    B.popup({ icon: '✈️', title: 'Proposta de transferência!', text: `O ${club} (${SP.TIERS[nt].n}) quer te contratar por ${B.fmt(B.price(SP.TIERS[nt].sal))}/ano!`, choices: [{ t: 'Aceitar!', fx: () => { f.tier = nt; f.club = club; f.moved = G.year; G.career.special = B.g('Jogador do ', 'Jogadora do ') + club; B.memory('Transferid' + B.o() + ' para o ' + club, '✈️'); return { t: `Você agora joga no ${club}!`, c: 'good big' }; } }, { t: 'Ficar no clube', fx: () => 'Você renovou com seu clube. A torcida aplaudiu.' }] });
  }
  if (a >= 38 || (a >= 33 && sk < 40)) { B.log(SP.fbRetire().t, 'good'); }
}, 77);

// seleção do país de nascimento (não é sempre a brasileira)
const SEL = { BR: 'Seleção Brasileira', PT: 'seleção portuguesa', US: 'seleção dos Estados Unidos', AR: 'seleção argentina', JP: 'seleção japonesa', IT: 'seleção italiana', FR: 'seleção francesa', DE: 'seleção alemã', ES: 'seleção espanhola', MX: 'seleção mexicana', GB: 'seleção inglesa', CA: 'seleção canadense', AO: 'seleção angolana', KR: 'seleção sul-coreana', AU: 'seleção australiana', BO: 'seleção da Bobônia' };
SP.selecao = G => { const k = (G.flags && G.flags.tr_born) || G.country || 'BR'; return { k, br: k === 'BR', n: SEL[k] || 'seleção nacional', flag: (B.COUNTRIES[k] || {}).flag || '🏳️' }; };
// a final da Copa do jogador tem que bater com o resultado já anunciado no ano (manchete/calendário)
// resultado da seleção do jogador já decidido no ano: Brasil em w_copa/quiz_copa_fora; outras seleções em selCopa/selFora (world.js)
SP.copaRes = G => {
  const y = G.year, fl = G.flags || {};
  if (SP.selecao(G).br) return fl.w_copa === y ? 'campeao' : fl.quiz_copa_fora === y ? 'fora' : null;
  if (fl.selCopa === y) return 'campeao';
  if (fl.selFora === y || fl.w_copa === y) return 'fora'; // o Brasil campeão = sua seleção não foi
  return null;
};
SP.copaFinal = G => {
  const se = SP.selecao(G), r = SP.copaRes(G);
  if (r === 'fora') { B.log(`Você estava na Copa, mas a ${se.n} caiu antes da final. Choro no vestiário e volta pro clube.`, 'bad'); return false; }
  if (r === 'campeao') { const f = G.career.fb; f.titles++; G.flags.worldCup = true; B.fame(15); B.stat('hap', 20); B.memory(B.g('CAMPEÃO DO MUNDO!', 'CAMPEÃ DO MUNDO!'), '🏆'); B.log(`Você estava em campo na final: a ${se.n} é campeã do mundo! 🏆`, 'good big'); return false; }
  return true;
};

// ================= ATUAÇÃO =================
SP.ACT = [{ n: 'Figurante', pay: 3000 }, { n: 'Ator/atriz de comercial', pay: 20000 }, { n: 'Coadjuvante de novela', pay: 150000 }, { n: 'Protagonista da novela das nove', pay: 800000 }, { n: 'Estrela de cinema', pay: 1000000 }, { n: 'Estrela de Hollywood', pay: 4000000 }];
SP.viewAct = () => {
  const a = CR().act;
  return {
    title: 'Atuação',
    top: a ? `<div class="prof"><div class="pa" style="font-size:50px">🎬</div><div><h4>${SP.actN(a.lvl)}</h4><p>${pl(a.roles, 'papel', 'papéis')} · ${a.awards ? '🏆 ' + pl(a.awards, 'prêmio', 'prêmios') : 'sem prêmios ainda'}</p><p>Atuação: ${B.skill('atuacao')} · Aparência: ${B.me().look}%</p></div></div>` : '<p class="note">Treine Atuação em Ações → Hobbies. Aparência e fama ajudam muito nos testes.</p>',
    items: [
      { icon: '🎭', t: 'Fazer teste de elenco', s: B.age() < 12 ? 'Papéis infantis e comerciais' : B.age() < 16 ? 'Até coadjuvante (protagonista só aos 16)' : a ? `Próximo nível: ${SP.actN(Math.min(5, a.lvl + 1))}` : 'Comece como figurante', fn: () => UI().act(SP.audition) },
      a ? { icon: '📸', t: 'Ir a um evento de gala', s: 'Fama e networking', fn: () => UI().act(() => { if (!B.limit('gala', 1)) return null; B.fame(2); B.stat('hap', 4); return { t: SP.galaLine(a), icon: '📸', c: 'good' }; }) } : null,
      a ? { icon: '🚪', t: 'Abandonar a atuação', fn: () => UI().act(() => { CR().act = null; return { t: 'Você deixou os palcos.', icon: '🎭' }; }) } : null
    ]
  };
};
SP.galaLine = a => {
  const G = B.G, o = B.o();
  const L = ['Você posou no tapete vermelho e tropeçou. Virou meme e ficou mais famos' + o + '.', 'Você jantou ao lado de um diretor famoso e ele lembrou seu nome (errado).', 'Seu look no evento foi o mais comentado da noite.',
    'Você deu entrevista no tapete vermelho e respondeu "igualmente" para um "parabéns pelo trabalho".', 'Um estilista famoso te emprestou o look. Você devolveu com molho de camarão na manga.',
    'Você tirou selfie com uma lenda do cinema, que achou que você era do bufê.', 'Você ficou pres' + o + ' no elevador do hotel com dois diretores e saiu de lá com um convite para teste.',
    'O fotógrafo gritou seu nome certinho pela primeira vez. Você quase chorou no flash.', 'Você passou a festa inteira tentando abrir um mini-hambúrguer gourmet sem sujar a roupa. Não conseguiu.'];
  a.gala = (a.gala || []).filter(x => G.year - x.y < 3);
  const free = L.map((t, i) => i).filter(i => !a.gala.some(x => x.i === i)), i = B.pick(free.length ? free : L.map((t, k) => k));
  a.gala.push({ i, y: G.year });
  return L[i];
};
SP.audition = () => {
  const G = B.G;
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('audition', 2)) return { t: 'Seu agente disse para segurar a onda até o ano que vem.', icon: '⏳' };
  B.bigUse();
  const a = CR().act || { lvl: -1, roles: 0, awards: 0 };
  const target = Math.min(5, a.lvl + 1 + (a.roles >= 2 && a.lvl >= 0 ? 0 : 0));
  const age = G.me.age, full = SP.agendaFull(G, 'act'), office = G.career.pol && G.career.pol.office;
  const maxL = age < 12 ? 1 : age < 16 ? 2 : (full || office) ? 2 : 5; // criança: comercial; adolescente: coadjuvante; agenda lotada: só participações
  // quem ficou anos parado volta mais embaixo: perde um degrau a cada 5 anos sem papel (o recorde da carreira fica guardado em a.lvl)
  const idle = a.lvl >= 0 && a.last ? G.year - a.last : 0, cur = idle > 5 ? Math.max(Math.min(a.lvl, 2), a.lvl - Math.floor(idle / 5)) : a.lvl;
  let lvl = Math.min(maxL, a.lvl < 0 ? 0 : (B.chance(0.5) ? cur : Math.min(5, cur + 1)));
  if (lvl >= 4 && B.used('bigrole') >= 1) lvl = 3; // filme grande é um por ano: o segundo teste vira novela
  const score = B.skill('atuacao') * 0.45 + G.me.look * 0.35 + G.fame * 0.35 + (B.trait('fotogenico') ? 10 : 0) + B.rand(-15, 15);
  const need = [10, 28, 45, 62, 75, 88][lvl];
  B.skill('atuacao', 2);
  if (score < need) return { t: B.pick(['O diretor disse "próximo!" antes de você terminar a primeira fala.', 'Você não passou no teste. "Faltou verdade", disseram.', 'Deram o papel para o sobrinho do produtor.']), icon: '🎭', c: 'bad' };
  if (!CR().act) CR().act = a;
  const prevLvl = a.lvl;
  a.lvl = Math.max(a.lvl, lvl); a.roles++; a.last = G.year; a.lastLvl = lvl; a.exLog = false;
  if (lvl >= 4) B.limit('bigrole', 1); // um papel de cinema por ano
  const pay = SP.starEarn(B.price(SP.ACT[lvl].pay * B.randf(0.6, 1.3))); B.fame(lvl * 2 + 1); B.stat('hap', 6);
  const role = B.pick([B.g('vilão que joga café na cara da mocinha', 'vilã que joga café na cara da mocinha'), B.g('mocinho sofredor', 'mocinha sofredora'), 'personagem que volta dos mortos', B.g('gêmeo mau', 'gêmea má'), B.g('policial durão', 'policial durona'), B.g('médico galã', 'médica charmosa'), B.g('bicheiro carismático', 'bicheira carismática'), B.g('herói de ação', 'heroína de ação')]);
  // adolescente não faz bicheira nem médica: papéis de série teen
  const teenRole = B.pick([B.g('aluno rebelde da série teen', 'aluna rebelde da série teen'), B.g('filho do vilão', 'filha do vilão'), B.g('melhor amigo do protagonista', 'melhor amiga da protagonista'), B.g('irmão caçula da mocinha', 'irmã caçula da mocinha'), B.g('novato do colégio misterioso', 'novata do colégio misterioso'), B.g('capitão do time de vôlei da novela teen', 'capitã do time de vôlei da novela teen'), 'jovem que descobre ter superpoderes']);
  // criança: comercial é comercial, TV é TV, figuração é figuração
  const kidAd = [['de comercial', 'criança do comercial de margarina'], ['de comercial', 'criança que pede brinquedo no shopping'], ['de comercial', B.g('aluno', 'aluna') + ' da escolinha do comercial de achocolatado'], ['de comercial', B.g('menino', 'menina') + ' que derruba o suco no comercial de sabão em pó'], ['de TV', 'filh' + B.o() + ' da protagonista'], ['de TV', 'mascote do programa infantil']];
  const kidExtra = ['criança correndo no fundo da cena da novela', B.g('aluno', 'aluna') + ' da sala de aula da novela', 'criança na plateia do programa infantil', 'criança da quadrilha na festa junina da novela'];
  const kr = B.pick(kidAd), guard = age < 16 ? 'quase tudo' : 'metade';
  let t = age < 12 ? (lvl ? `Você conseguiu um papel de ${B.g('ator mirim', 'atriz mirim')} ${kr[0]} — ${kr[1]}! Cachê: ${B.fmt(pay)} (seus pais guardaram ${guard} na poupança).` : `Você conseguiu um papel de figurante mirim — ${B.pick(kidExtra)}! Cachê: ${B.fmt(pay)} (seus pais guardaram ${guard} na poupança).`) : `Você conseguiu um papel como ${low1(SP.actN(lvl))} — interpretando ${age < 18 ? teenRole : role}! Cachê: ${B.fmt(pay)}.`;
  if (lvl >= maxL && maxL < 5) t += age < 12 ? ' Papéis maiores só quando você crescer.' : age < 16 ? ' Protagonista, só depois dos 16.' : office ? ' Durante o mandato, só dá pra fazer participações.' : ' Papel principal exige dedicação total, e sua agenda está lotada.';
  if (lvl >= 3 && lvl > prevLvl) B.memory(['', '', '', 'Protagonizou a novela das nove', 'Virou estrela de cinema', 'Virou estrela de Hollywood'][lvl], '🎬');
  if (lvl >= 2 && a.awardY !== G.year && B.chance(0.03 + lvl * 0.015)) { a.awardY = G.year; a.awards++; /* no máximo 1 troféu por ano */ B.fame(6); t += ' E ainda ganhou o Troféu Bobo de Ouro! 🏆'; B.memory('Ganhou o Troféu Bobo de Ouro', '🏆'); }
  return { t, icon: '🎬', c: 'good', confetti: lvl >= 3 };
};

// estrela sem papel há mais de 5 anos vira ex-estrela (não ocupa mais a agenda; o próximo teste começa mais embaixo)
B.on('year', G => {
  const a = G.career && G.career.act; if (!a || a.lvl < 3) return;
  if (a.last == null) { a.last = G.year; return; } // saves antigos
  if (!a.exLog && G.year - a.last > 5) { a.exLog = true; B.log('Faz tempo que você não pega um papel: agora é ex-estrela. Os paparazzi foram atrás de gente mais nova.'); }
}, 79);

// ================= POLÍTICA =================
SP.OFFICES = [
  { k: 'vereador', n: 'Vereador(a)', min: 18, cyc: 0, sal: 180000, diff: 25, prop: 1 },
  { k: 'prefeito', n: 'Prefeito(a)', min: 21, cyc: 0, sal: 300000, diff: 50 },
  { k: 'depest', n: 'Deputado(a) Estadual', min: 21, cyc: 2, sal: 380000, diff: 40, prop: 1 },
  { k: 'depfed', n: 'Deputado(a) Federal', min: 21, cyc: 2, sal: 520000, diff: 52, prop: 1 },
  { k: 'governador', n: 'Governador(a)', min: 30, cyc: 2, sal: 420000, diff: 68 },
  { k: 'senador', n: 'Senador(a)', min: 35, cyc: 2, sal: 560000, diff: 64, term: 8 },
  { k: 'presidente', n: 'Presidente da República', min: 35, cyc: 2, sal: 560000, diff: 82 }
];
SP.office = k => SP.OFFICES.find(o => o.k === k);
// Executivo: no máximo 2 mandatos seguidos no mesmo cargo (o 3º só depois de uma pausa)
SP.TERM_LIMIT = ['prefeito', 'governador', 'presidente'];
SP.termLimited = (p, o, G = B.G) => !!(p && SP.TERM_LIMIT.includes(o.k) && p.consec && p.consec.office === o.k && p.consec.n >= 2 && p.endY === G.year && p.endOff === o.k);
SP.nextElection = c => { let y = B.G.year + 1; while (y % 4 !== c) y++; return y; };
const PARTIES = ['PBB — Partido dos Bobos Brasileiros', 'PTF — Partido do Tanto Faz', 'PNEND — Partido Nem Esquerda Nem Direita', 'PDQ — Partido Depende de Quem', 'PSN — Partido Sei Não', 'PVB — Partido Verde-Bobo', 'PCM — Partido de Cima do Muro'];
SP.viewPol = () => {
  const G = B.G, p = CR().pol;
  if (G.prison) return { title: 'Política', items: [{ empty: 'Atrás das grades não tem santinho, comício nem urna. A política fica para depois.' }] }; // a tela pode ter ficado aberta na hora da prisão
  if (!p) return { title: 'Política', items: [{ note: 'Primeiro, filie-se a um partido. Eleições municipais nos anos múltiplos de 4; gerais 2 anos depois.' }, ...PARTIES.map(n => ({ icon: '🗳️', t: n, fn: () => UI().act(() => { if (SP.mlAtivo(G)) return { t: 'Militar da ativa não pode se filiar a partido. Peça baixa antes.', icon: '🪖' }; CR().pol = { party: n, office: null, termLeft: 0, pop: 50, terms: 0, corrupt: 0 }; return { t: `Você se filiou ao ${n}.`, icon: '🗳️', c: 'good' }; }) }))] };
  const items = [];
  if (p.office) {
    const o = SP.office(p.office);
    items.push({ icon: '🏛️', t: SP.offN(o), s: `${B.fmt(B.price(o.sal))}/ano · ${B.anos(p.termLeft)} restantes`, meter: { v: p.pop }, r: p.pop + '%' });
    items.push({ icon: '📜', t: 'Propor projeto de lei', fn: () => UI().act(SP.law) });
    items.push({ icon: '🎤', t: 'Fazer discurso inflamado', fn: () => UI().act(() => { if (!B.limit('speech', 2)) return null; const d = B.rand(-6, 9) + (B.trait('carismatico') ? 4 : 0); p.pop = B.clamp(p.pop + d); B.fame(1); return { t: d >= 0 ? 'Seu discurso viralizou no zap. Aprovação +' + d + '%.' : 'Você trocou o nome da cidade no discurso. Aprovação ' + d + '%.', icon: '🎤', c: d >= 0 ? 'good' : 'bad', keep: true }; }) });
    items.push({ icon: '🏗️', t: 'Inaugurar uma obra', s: 'Mesmo que inacabada', fn: () => UI().act(() => { if (!B.limit('obra', 1)) return null; p.pop = B.clamp(p.pop + B.rand(2, 8)); return { t: `Você inaugurou ${B.pick(['um viaduto que liga nada a lugar nenhum', 'uma praça com 3 bancos', 'um posto de saúde (sem médico)', 'uma ciclovia de 200 metros'])}. Aprovação subiu.`, icon: '🏗️', c: 'good', keep: true }; }) });
    items.push({ icon: '💼', t: 'Desviar verba', s: '⚠️ Muito arriscado', fn: () => UI().act(SP.corrupt) });
    items.push({ icon: '🏳️', t: 'Renunciar ao cargo', fn: () => UI().act(async () => { if (!await UI().confirm('Renunciar?', 'Abrir mão do mandato?', 'Renunciar', 'Cancelar')) return null; p.office = null; p.termLeft = 0; CR().special = null; return { t: 'Você renunciou ao cargo em uma coletiva emocionada.', icon: '🏳️' }; }) });
  } else {
    const elect = SP.OFFICES.filter(o => G.year % 4 === o.cyc);
    items.push({ note: elect.length ? `🗳️ Ano de eleições ${elect[0].cyc === 0 ? 'municipais' : 'gerais'}!` : `Sem eleições este ano. Próximas: municipais em ${SP.nextElection(0)}, gerais em ${SP.nextElection(2)}.` });
    SP.OFFICES.forEach(o => {
      const lim = SP.termLimited(p, o, G);
      const ok = G.year % 4 === o.cyc && G.me.age >= o.min && !G.record.length && !lim;
      const why = G.record.length ? 'Lei da Ficha Limpa: você tem antecedentes' : G.me.age < o.min ? `Idade mínima ${o.min}` : G.year % 4 !== o.cyc ? (o.cyc === 0 ? 'Só em eleições municipais' : 'Só em eleições gerais') : lim ? 'Já foram dois mandatos seguidos: a Constituição pede uma pausa' : `Dificuldade ${o.diff}`;
      items.push({ icon: '🗳️', t: 'Candidatar-se a ' + SP.offN(o), s: why, dis: !ok, fn: ok ? () => UI().act(() => SP.run(o)) : null });
    });
  }
  items.push({ icon: '📣', t: 'Militar pelo partido', s: 'Ganha experiência política', fn: () => UI().act(() => { if (!B.limit('militar', 1)) return null; G.flags.politicalXP = (G.flags.politicalXP || 0) + B.rand(4, 9); p.pop = B.clamp(p.pop + 2); return { t: 'Você distribuiu santinhos e balançou bandeira no semáforo.', icon: '📣', keep: true }; }) });
  return { title: 'Política · ' + p.party.split(' — ')[0], items };
};
SP.run = async o => {
  const G = B.G, p = CR().pol;
  if (G.career.fb && G.career.fb.stage === 'pro') return { t: B.g('Jogador', 'Jogadora') + ' em atividade não se candidata. Pendure as chuteiras primeiro (muito craque fez assim).', icon: '⚽' };
  if (G.royal && G.royal.st === 'monarch') return { t: 'Monarca não se candidata: você já manda no reino inteiro.', icon: '👑' };
  if (SP.mlAtivo(G)) return { t: 'Militar da ativa não se candidata. Peça baixa (ou passe para a reserva) antes.', icon: '🪖' };
  if (SP.termLimited(p, o, G)) return { t: 'Já foram dois mandatos seguidos: a Constituição pede uma pausa. Volte na próxima!', icon: '📜' };
  const fullP = SP.agendaFull(G, 'pol'); if (fullP) return { t: fullP, icon: '🗓️' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('election', 1)) return { t: 'Você já é candidat' + B.o() + ' este ano.', icon: '🗳️' };
  const sp = [['Só com voluntários', 0], ['Campanha modesta', o.diff * 2000], ['Campanha forte', o.diff * 20000], ['Campanha milionária', o.diff * 150000]];
  const i = await UI().modal({ icon: '🗳️', title: 'Campanha para ' + SP.offN(o), text: 'Quanto investir na campanha?', choices: sp.map(s => ({ t: s[0] + (s[1] ? ' · ' + B.fmt(B.price(s[1])) : '') })).concat([{ t: 'Desistir' }]) });
  if (i == null || i >= sp.length) return null;
  const cost = B.price(sp[i][1]);
  if (!B.pay(cost)) return { t: 'Você não tem dinheiro para essa campanha.', icon: '💸', c: 'bad' };
  B.bigUse(); p.ran = G.year; // candidato de verdade (o debate na TV só chama quem já concorreu)
  const me = G.me;
  let score = me.int * 0.18 + me.look * 0.12 + G.fame * 0.35 + G.karma * 0.12 + (G.flags.politicalXP || 0) * 0.5 + Math.min(p.terms, 3) * 6 + i * 9 + (B.trait('carismatico') ? 10 : 0) + (B.trait('malandro') ? 5 : 0) + B.rand(-15, 15);
  if (p.office) score += 5;
  const won = score >= o.diff;
  const pct = o.prop ? (won ? B.randf(1.2, 6) : B.randf(0.1, 1.1)).toFixed(1).replace('.', ',') : (won ? B.rand(51, 78) : B.rand(4, 49));
  if (!won) { B.stat('hap', -10); return { t: `Você perdeu a eleição para ${lowOff(o)} com ${pct}% dos votos. "O povo não estava preparado."`, icon: '🗳️', c: 'bad' }; }
  p.office = o.k; p.termLeft = o.term || 4; p.pop = B.rand(45, 70); p.terms++;
  p.consec = (p.consec && p.consec.office === o.k && p.endY === G.year && p.endOff === o.k) ? { office: o.k, n: p.consec.n + 1 } : { office: o.k, n: 1 };
  CR().special = SP.offN(o);
  if (G.job) B.sys.career.quit(true);
  B.stat('hap', 20); B.fame(o.diff / 6);
  B.memory('Eleit' + B.o() + ' ' + lowOff(o), '🏛️');
  if (o.k === 'presidente') B.setFlag('president');
  return { t: `VITÓRIA! Você foi eleit${B.o()} ${lowOff(o)} com ${pct}% dos votos! 🎉`, icon: '🏛️', c: 'good big', confetti: true };
};
SP.law = () => {
  const p = CR().pol;
  if (!B.limit('law', 2)) return null;
  const law = B.pick(['feriado do Dia do Pão de Queijo', 'proibição de áudio de mais de 2 minutos no zap', 'obrigatoriedade de coxinha nos velórios', 'redução do preço da passagem', 'ciclovias em todas as ruas', 'aumento do próprio salário', 'tombamento do orelhão como patrimônio', 'semana de 4 dias de trabalho']);
  const d = law.includes('próprio salário') ? -12 : B.rand(-5, 10);
  p.pop = B.clamp(p.pop + d);
  return { t: `Você propôs um projeto de lei: ${law}. ${d >= 0 ? 'O povo aplaudiu!' : 'O povo vaiou.'} (${d >= 0 ? '+' : ''}${d}%)`, icon: '📜', c: d >= 0 ? 'good' : 'bad', keep: true };
};
SP.corrupt = () => {
  const G = B.G, p = CR().pol, o = SP.office(p.office);
  if (!B.limit('corrupt', 1)) return { t: 'Calma, a Polícia Federal está de olho.', icon: '👀' };
  const v = B.price(o.sal * B.randf(1, 8));
  p.corrupt++; B.stat('karma', -15);
  if (B.chance(0.18 + p.corrupt * 0.08)) {
    p.office = null; p.termLeft = 0; CR().special = null;
    B.money(-Math.min(Math.max(0, G.money), v * 2));
    K().imprison(B.rand(4, 12), 'corrupção passiva (Operação Lava-Bobo)');
    return { t: 'A Polícia Federal bateu na sua porta às 6 da manhã. Operação Lava-Bobo! Você perdeu o mandato e foi pres' + B.o() + '.', icon: '🚔', c: 'bad big' };
  }
  B.money(v);
  return { t: `Você desviou ${B.fmt(v)} pra uma conta nas Ilhas Cayman. Ninguém percebeu... ainda.`, icon: '💼' };
};
const K = () => B.sys.crime;
B.on('year', G => {
  const p = G.career.pol; if (!p || !p.office) return;
  if (G.prison || (G.space && G.space.away)) { SP.endFor(G, ['pol']); return; } // não se governa de dentro da cela nem de Marte
  const o = SP.office(p.office);
  B.earn(B.price(o.sal));
  p.pop = B.clamp(p.pop + B.rand(-8, 4));
  p.termLeft--;
  if (p.office === 'presidente' && p.pop < 15 && B.chance(0.35)) { p.office = null; CR().special = null; B.log('Você sofreu IMPEACHMENT! O Congresso votou pela sua saída.', 'bad big'); B.memory('Sofreu impeachment', '📉'); B.setFlag('impeached'); return; }
  if (p.termLeft <= 0) { B.log(`Seu mandato de ${lowOff(o)} terminou.`, ''); p.endY = G.year; p.endOff = p.office; p.office = null; CR().special = null; }
}, 78);

// ================= NEGÓCIOS =================
SP.BIZ = [
  { k: 'pastel', n: 'Barraca de pastel', icon: '🥟', cost: 8000, m: [-0.1, 0.5], cap: 40, base: 20 },
  { k: 'foodtruck', n: 'Food truck', icon: '🚚', cost: 70000, m: [-0.15, 0.42], cap: 40, base: 8 },
  { k: 'lanch', n: 'Lanchonete', icon: '🍔', cost: 150000, m: [-0.15, 0.36], cap: 40, base: 8 },
  { k: 'loja', n: 'Loja de roupas', icon: '👕', cost: 220000, m: [-0.2, 0.36], cap: 40, base: 6 },
  { k: 'acad', n: 'Academia', icon: '🏋️', cost: 450000, m: [-0.15, 0.32], cap: 35, base: 6 },
  { k: 'rest', n: 'Restaurante', icon: '🍽️', cost: 650000, m: [-0.25, 0.36], cap: 35, base: 5 },
  { k: 'startup', n: 'Startup de tecnologia', icon: '🚀', cost: 350000, m: [-0.6, 1.3], unicorn: 1, cap: 100, base: 10, uniCap: 1500 },
  { k: 'pousada', n: 'Pousada na praia', icon: '🏖️', cost: 950000, m: [-0.1, 0.26], cap: 30, base: 5 },
  { k: 'fabrica', n: 'Fábrica de chinelos', icon: '🩴', cost: 6000000, m: [-0.15, 0.26], cap: 20, base: 4 },
  { k: 'mercado', n: 'Rede de supermercados', icon: '🛒', cost: 25000000, m: [-0.08, 0.2], cap: 15, base: 3 },
  { k: 'banco', n: 'Banco digital', icon: '💳', cost: 80000000, m: [-0.35, 0.6], unicorn: 1, cap: 12, base: 2 }
];
// teto de escala por tipo (em múltiplos do custo de abertura, em reais de hoje): cap = valor máximo; base = sobre quanto
// do valor o lucro é calculado; uniCap = teto de quem vira unicórnio. Um banco digital chega a ~R$ 1 bi; uma pastelaria, a ~R$ 300 mil
SP.typeOf = b => SP.BIZ.find(x => x.k === b.k) || SP.BIZ[0];
SP.capMult = (t, b) => (b && b.uni && t.uniCap) ? t.uniCap : (t.cap || SP.BIZ_CAP);
SP.capV = b => { const t = SP.typeOf(b); return B.price(t.cost) * SP.capMult(t, b); };
SP.baseMult = t => t.base || SP.BIZ_BASE;
SP.MAX_BIZ = 3; // negócios ao mesmo tempo
// venda (ou IPO) de uma fração: 15% de IR sobre o ganho de capital (o que passa do que você investiu: abertura + filiais)
SP.saleNet = (b, frac = 1, rate = 0.9) => {
  const gross = Math.round((b.value || 0) * frac * rate), basis = (b.inv || b.cost || 0) * frac;
  const ir = Math.round(Math.max(0, gross - basis) * 0.15);
  return { gross, ir, net: gross - ir };
};
// gerente: salário proporcional ao porte do negócio (antes era fixo e drenava barraca de pastel em silêncio)
SP.mgrCost = b => { const t = SP.BIZ.find(x => x.k === b.k) || SP.BIZ[0]; return Math.min(B.price(60000), Math.round(B.price(t.cost) * 0.3)); };
const ROMAN = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];
const bizName = (G, n) => { const used = new Set((G.biz || []).map(b => b.name).concat(G.flags.bizNames || [])); if (!used.has(n)) return n; for (let i = 1; i < ROMAN.length; i++) { const t = (n.slice(0, 28 - ROMAN[i].length) + ROMAN[i]); if (!used.has(t)) return t; } return n; };
SP.viewBiz = () => {
  const G = B.G;
  if (G.me.age < 16) return { title: 'Negócios', items: [{ empty: 'Volte quando tiver 16 anos. Por enquanto, venda limonada.' }] };
  return {
    title: 'Negócios',
    items: [
      ...(G.biz.length ? [{ h: 'Suas empresas' }, ...G.biz.map(b => ({ icon: b.icon, t: b.name, s: `${b.type} · lucro ${B.fmt(b.profit || 0)} no último ano`, r: B.fmt(b.value), fn: () => UI().push(() => SP.viewOne(b.uid)) }))] : []),
      { h: 'Abrir um negócio', r: 'investimento' },
      G.biz.length >= SP.MAX_BIZ ? { note: `Você já toca ${G.biz.length} negócios: é o máximo que dá para administrar. Venda um antes de abrir outro.` } : null,
      ...SP.BIZ.map(t => ({ icon: t.icon, t: t.n, s: t.unicorn ? 'Alto risco, alto retorno' : '', r: B.fmt(B.price(t.cost)), fn: () => UI().act(() => SP.open(t)) }))
    ]
  };
};
SP.open = async t => {
  const G = B.G, cost = B.price(t.cost);
  if ((G.biz || []).length >= SP.MAX_BIZ) return { t: 'Você já tem negócios demais para administrar. Venda um antes de abrir outro.', icon: '🗂️' };
  if (SP.mlAtivo(G)) return { t: 'Militar da ativa não pode gerir empresa. Peça baixa antes de virar empresári' + B.o() + '.', icon: '🪖' };
  if (G.money < cost) return { t: `Você precisa de ${B.fmt(cost)} para abrir isso.`, icon: '💸', c: 'bad' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  const n0 = await UI().ask('Nome do negócio', 'Como vai se chamar?', bizName(G, `${t.n.split(' ')[0]} d${B.o()} ${B.me().first}`), { icon: t.icon, max: 28 });
  if (!n0) return null;
  if (!B.pay(cost)) return { t: `Você precisa de ${B.fmt(cost)} para abrir isso.`, icon: '💸', c: 'bad' };
  B.bigUse();
  const n = bizName(G, n0.replace(/[<>]/g, '').slice(0, 28) || n0); // nome repetido vira "II", "III"...
  G.flags.bizNames = (G.flags.bizNames || []).concat([n]).slice(-30);
  G.biz.push({ uid: B.uid(), k: t.k, type: t.n, name: n, icon: t.icon, value: cost, cost, inv: cost, profit: 0, yrs: 0, mkt: 0, mgr: false });
  B.incFlag('bizOpened');
  B.memory('Abriu ' + n, t.icon);
  return { t: `Você abriu "${n}"! Agora é empreendedor${B.me().g === 'f' ? 'a' : ''}. Boa sorte (vai precisar).`, icon: t.icon, c: 'good big', confetti: true };
};
// marketing custa 8% da operação (o lucro é calculado sobre no máximo "base" x o custo de abertura do tipo)
SP.mktCost = b => { const t = SP.typeOf(b); return Math.round(Math.min(b.value, B.price(t.cost) * SP.baseMult(t)) * 0.08); };
SP.viewOne = uid => {
  const G = B.G, b = G.biz.find(x => x.uid === uid); if (!b) return null;
  const capV = SP.capV(b), satur = b.value >= capV * 0.8, expC = Math.round(Math.min(b.value * 0.7, Math.max(0, capV - b.value)));
  const sale = SP.saleNet(b);
  return {
    title: b.name,
    top: `<div class="prof"><div class="pa" style="font-size:50px">${b.icon}</div><div><h4>${B.esc(b.name)}</h4><p>${B.esc(b.type)} · ${B.anos(b.yrs)}</p><p>Valor: ${B.fmt(b.value)} · lucro: ${B.fmt(b.profit || 0)}${b.mgr ? ' · com gerente' : ''}</p></div></div>`,
    items: [
      { icon: '📣', t: 'Investir em marketing', s: B.fmt(SP.mktCost(b)) + ' · melhora o próximo ano', fn: () => UI().act(() => { if (!B.limit('mkt_' + uid, 1)) return null; const c = SP.mktCost(b); if (!B.pay(c)) return { t: 'Sem caixa para marketing.', icon: '💸' }; b.mkt = 0.12; return { t: 'Você contratou um influenciador e fez panfletagem. Vamos ver no balanço.', icon: '📣' }; }) },
      { icon: '🧑‍💼', t: b.mgr ? 'Demitir gerente' : 'Contratar gerente', s: 'Reduz o risco, custa ' + B.fmt(SP.mgrCost(b)) + '/ano (sai do lucro)', fn: () => UI().act(() => { b.mgr = !b.mgr; b.mgrLoss = 0; return { t: b.mgr ? `Você contratou um gerente experiente por ${B.fmt(SP.mgrCost(b))}/ano. O salário dele sai do lucro.` : 'Você demitiu o gerente.', icon: '🧑‍💼', keep: true }; }) },
      // expandir respeita o teto do tipo: perto dele, o mercado da região já está saturado
      satur ? { icon: '📈', t: 'Expandir (nova filial)', s: 'O mercado da região está saturado', dis: true } : { icon: '📈', t: 'Expandir (nova filial)', s: 'Custa ' + B.fmt(expC) + ' · aumenta o valor', fn: () => UI().act(() => { if (!B.limit('exp_' + uid, 1)) return null; const cv = SP.capV(b), c = Math.round(Math.min(b.value * 0.7, Math.max(0, cv - b.value))); if (c <= 0 || b.value >= cv * 0.8) return { t: 'O mercado da região está saturado: outra filial só ia brigar com as suas.', icon: '📈' }; if (!B.pay(c)) return { t: 'Sem dinheiro para expandir.', icon: '💸' }; b.inv = (b.inv || b.cost || 0) + c; b.value = Math.min(cv, Math.round(b.value + c * B.randf(0.8, 1.2))); return { t: 'Nova filial inaugurada! Faixa na porta e tudo.', icon: '📈', c: 'good' }; }) },
      b.value > B.price(3e8) ? { icon: '🔔', t: 'Abrir capital (IPO)', s: 'Vender 30% na bolsa', fn: () => UI().act(() => { if (b.ipo) return { t: 'Já é uma empresa de capital aberto.', icon: '🔔' }; b.ipo = true; const s = SP.saleNet(b, 0.3, 1); b.value -= Math.round(b.value * 0.3); b.inv = (b.inv || b.cost || 0) * 0.7; B.money(s.net); B.fame(8); B.memory('Levou ' + b.name + ' para a bolsa', '🔔'); return { t: `IPO de sucesso! Você tocou o sino da bolsa e vendeu 30% da empresa por ${B.fmt(s.gross)}${s.ir ? `; ${B.fmt(s.ir)} foram de IR sobre o ganho de capital` : ''}. Embolsou ${B.fmt(s.net)}.`, icon: '🔔', c: 'good big', confetti: true }; }) } : null,
      { icon: '💰', t: 'Vender o negócio', s: sale.ir ? `${B.fmt(sale.gross)} − ${B.fmt(sale.ir)} de IR sobre o ganho` : '', r: B.fmt(sale.net), fn: () => UI().act(async () => { const s = SP.saleNet(b); if (!await UI().confirm('Vender?', `Vender ${b.name} por ${B.fmt(s.gross)}?${s.ir ? ` O Leão fica com ${B.fmt(s.ir)} (15% do ganho de capital).` : ''}`, 'Vender', 'Cancelar')) return null; G.biz = G.biz.filter(x => x !== b); B.money(s.net); UI().back(); return { t: `Você vendeu ${b.name} por ${B.fmt(s.gross)}${s.ir ? ` e pagou ${B.fmt(s.ir)} de IR sobre o ganho de capital` : ''}.`, icon: '💰', c: 'good' }; }) }
    ]
  };
};
// teto de escala padrão (só para tipos sem cap/base próprios; os de SP.BIZ têm teto por tipo, veja SP.capMult)
SP.BIZ_CAP = 40; SP.BIZ_BASE = 5;
B.on('year', G => {
  const spread = Math.max(0, G.biz.length - 3) * 0.02; // muitos negócios ao mesmo tempo: atenção dividida, margem menor em todos
  for (const b of G.biz.slice()) {
    const t = SP.BIZ.find(x => x.k === b.k) || SP.BIZ[0];
    b.yrs++;
    let lo = t.m[0], hi = t.m[1];
    const mgrCost = b.mgr ? SP.mgrCost(b) : 0;
    if (b.mgr) lo *= 0.5;
    let mg = B.randf(lo, hi) + (G.me.int - 50) / 400 + (b.mkt || 0) + (B.trait('malandro') ? 0.03 : 0) - spread;
    if (G.flags.w_crise === G.year) mg -= 0.15; if (G.flags.w_boom === G.year) mg += 0.08;
    b.mkt = 0;
    const base = B.price(t.cost);
    // unicórnio: startup com tração (vale 3x o que custou) tem 0,25%/ano (~1 em 12 numa vida); banco digital, 1,5%. O valuation para no teto do tipo
    if (t.unicorn && !b.uni && B.chance(t.uniCap ? (b.value >= base * 3 ? 0.0025 : 0) : 0.015)) { b.uni = true; b.value = Math.round(Math.min(b.value * B.rand(4, 10), base * SP.capMult(t, b))); B.log(`${b.name} virou um UNICÓRNIO! 🦄 Valuation de ${B.fmt(b.value)}!`, 'good big'); B.memory(b.name + ' virou unicórnio', '🦄'); B.setFlag('unicorn'); }
    const capV = base * SP.capMult(t, b), sat = Math.max(0, 1 - b.value / capV);
    if (b.value > capV) b.value = Math.round(Math.max(capV, b.value * 0.92)); // saves antigos acima do teto: o mercado satura e o valor volta aos poucos
    b.profit = Math.max(Math.round(Math.min(b.value, base * SP.baseMult(t)) * mg * 0.45), -Math.round(b.value * 0.1)) - mgrCost; // salário do gerente já sai do lucro
    if (b.mgr) {
      B.log(`${b.name}: ${b.profit >= 0 ? 'lucro de ' + B.fmt(b.profit) : 'prejuízo de ' + B.fmt(-b.profit)} no ano, já descontado o gerente.`, b.profit >= 0 ? '' : 'bad');
      b.mgrLoss = b.profit < 0 ? (b.mgrLoss || 0) + 1 : 0;
      if (b.mgrLoss === 3) B.log(`${b.name}: três anos seguidos no vermelho. O gerente está custando mais do que o negócio rende. Talvez seja hora de repensar.`, 'bad');
    }
    if (b.profit > 0) B.earn(b.profit); else B.money(b.profit);
    b.value = Math.max(0, Math.round(b.value * (1 + mg * 0.4 * (mg > 0 ? sat : 1))));
    if (b.value < b.cost * 0.12 || (b.profit < 0 && G.money < 0 && B.chance(0.3))) {
      G.biz = G.biz.filter(x => x !== b);
      B.log(`${b.name} faliu. Fechou as portas com uma placa de "passa-se o ponto".`, 'bad big');
      B.incFlag('bankrupt'); B.stat('hap', -12);
    }
  }
}, 72);

// ================= BOBO BROTHER BRASIL =================
SP.viewBBB = () => ({
  title: 'Bobo Brother Brasil',
  top: `<div class="prof"><div class="pa" style="font-size:50px">📺</div><div><h4>Bobo Brother Brasil</h4><p>O reality mais assistido do país. Prêmio: ${B.fmt(B.price(3000000))}.</p><p>Aparência, fama e carisma ajudam na seleção.</p></div></div>`,
  items: [{ icon: '📝', t: 'Mandar vídeo de inscrição', s: 'Uma vez por ano', hot: true, fn: () => UI().act(SP.bbb) }]
});
SP.bbb = async () => {
  const G = B.G, me = G.me;
  if (G.career.fb && G.career.fb.stage === 'pro') return { t: 'Seu clube não libera você por três meses de confinamento.', icon: '⚽' };
  if (G.career.pol && G.career.pol.office) return { t: 'Com mandato não dá: o povo não votou em você pra ver você na piscina do reality.', icon: '🏛️' };
  if (B.sys.royal && B.sys.royal.active ? B.sys.royal.active(G) : (G.royal && G.royal.st === 'monarch')) return { t: 'O protocolo real proíbe confinamento com câmeras 24 horas.', icon: '👑' };
  if (SP.mlAtivo(G)) return { t: 'Militar da ativa não participa de reality. O comandante nem leu o e-mail até o fim.', icon: '🪖' };
  if (G.flags.bbbWin) return { t: B.g('Campeão', 'Campeã') + ' de reality não volta pra casa: a produção quer caras novas.', icon: '📺' };
  if (G.flags.bbbYear === G.year) return { t: 'Você já se inscreveu este ano.', icon: '📺' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('bbb', 1)) return { t: 'Você já se inscreveu este ano.', icon: '📺' };
  B.bigUse();
  G.flags.bbbYear = G.year;
  if (G.me.age > 55) return { t: 'A produção agradeceu, mas está buscando "outro perfil".', icon: '📺' };
  const sel = 0.05 + me.look / 500 + G.fame / 250 + (B.trait('carismatico') ? 0.06 : 0) + (B.trait('encrenqueiro') ? 0.06 : 0) + Math.min(0.15, G.followers / 3e6);
  if (!B.chance(sel)) return { t: 'Você mandou um vídeo dançando com um abacaxi na cabeça. Não foi selecionad' + B.o() + '.', icon: '📺', c: 'bad' };
  if (G.job) B.sys.career.quit(true);
  await UI().modal({ icon: '📺', title: 'VOCÊ ESTÁ NO BBB!', text: 'Você foi confinad' + B.o() + ' na casa mais vigiada do Brasil. Prepare-se: são 6 semanas até a final!', choices: [{ t: 'Entrar na casa!', cls: 'primary' }] });
  let pop = 40 + B.rand(-10, 10) + (B.trait('carismatico') ? 8 : 0), allies = 0;
  for (let w = 1; w <= 6; w++) {
    const i = await UI().modal({ icon: '🏠', title: `Semana ${w}`, text: `Torcida a seu favor: ${pop}%. O que você vai fazer esta semana?`, choices: [
      { t: '🏆 Disputar a Prova do Líder' }, { t: '🤝 Formar aliança' }, { t: '🔥 Causar uma treta' }, { t: '💘 Viver um romance na casa' }, { t: '🌵 Ficar na sua (plantar)' }] });
    let leader = false, msg = '';
    if (i === 0) { const r = await B.mini.timing({ title: '🏆 Prova do Líder', sub: 'Resistência e reflexo!', speed: 1.4 + w * 0.08 }); if (r >= 2) { leader = true; pop += 6; msg = 'Você venceu a Prova do Líder! Imunidade e festa do líder!'; } else { msg = 'Você foi eliminad' + B.o() + ' da prova logo cedo.'; pop -= 1; } }
    else if (i === 1) { allies++; pop += B.rand(-2, 5); msg = `Você fechou aliança com ${B.firstName(B.chance(.5) ? 'm' : 'f', 'BR')}. "Vamos juntos até a final!"`; }
    else if (i === 2) { const d = B.rand(-14, 16); pop += d; msg = d >= 0 ? 'Sua treta virou o assunto do país e o público amou!' : 'Sua treta pegou mal. Você virou ' + B.g('o vilão', 'a vilã') + ' da edição.'; }
    else if (i === 3) { const d = B.rand(-6, 12); pop += d; msg = d >= 0 ? 'O ship de vocês bombou nas redes!' : 'O público achou o romance forçado.'; }
    else { pop -= B.rand(3, 9); msg = 'Você passou a semana deitad' + B.o() + ' no edredom. O público te chamou de planta.'; }
    pop = B.clamp(pop, 1, 99);
    const wall = !leader && B.chance(0.35 + (w > 3 ? 0.1 : 0) - allies * 0.04);
    if (wall) {
      const survive = B.chance(pop / 100 + 0.12);
      if (!survive) {
        const f = Math.round(pop * w * B.rand(15000, 40000)); G.social = G.social || { posts: 0, verified: false }; B.followers(f); B.fame(8 + w * 2);
        await UI().modal({ icon: '🚪', title: 'Eliminad' + B.o() + '!', text: `${msg}\n\nVocê foi para o paredão e foi eliminad${B.o()} com ${B.rand(55, 90)}% dos votos. Ganhou ${B.short(f)} seguidores.`, choices: [{ t: 'Sair da casa' }] });
        B.memory(`Participou do BBB (eliminad${B.o()} na semana ${w})`, '📺');
        return { t: `Sua jornada no Bobo Brother Brasil terminou na semana ${w}. Mas a fama ficou!`, icon: '📺', c: 'good' };
      }
      msg += ' Você foi pro paredão... e o público te salvou!';
      pop += 4;
    }
    await UI().modal({ icon: leader ? '👑' : '📺', title: `Semana ${w}`, text: msg, choices: [{ t: 'Continuar' }] });
  }
  const win = B.chance(pop / 100 + 0.08);
  const f = Math.round(pop * B.rand(80000, 200000)); G.social = G.social || { posts: 0, verified: false }; B.followers(f);
  if (win) { const prize = B.price(3000000); B.money(prize); B.fame(30); G.flags.bbbWin = true; B.memory('Venceu o Bobo Brother Brasil', '🏆'); B.confetti(150); return { t: `VOCÊ VENCEU O BOBO BROTHER BRASIL! 🏆 Levou ${B.fmt(prize)} e ${B.short(f)} seguidores!`, icon: '🏆', c: 'good big' }; }
  B.fame(18); B.memory('Finalista do Bobo Brother Brasil', '🥈');
  return { t: `Você chegou à final do Bobo Brother Brasil, mas ficou em segundo lugar. Mesmo assim, ganhou ${B.short(f)} seguidores!`, icon: '🥈', c: 'good' };
};
})();
