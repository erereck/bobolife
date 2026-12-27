/* BoboLife — telas: título, criação, morte, ficha, menu, conquistas, cemitério, árvore, ajustes */
'use strict';
(function () {
const B = window.B;
const S = B.screens = {};
const UI = B.ui;
const $ = id => document.getElementById(id);
const esc = B.esc;

// ---------- título ----------
const TAGS = ['Uma vida inteira em poucos toques.', 'Em dois, no mesmo celular? Vidas prontas.', 'Nasça. Erre. Ame. Repita.', 'Sua vida, suas escolhas, suas besteiras.', 'Do berço ao túmulo em 5 minutos.', 'Toda vida merece uma segunda chance (e uma terceira geração).', 'Vai ser rico, famoso ou preso? Só jogando.', 'O simulador de vida mais bobo do Brasil.', 'Agora com grupo da família no ZapZap. Boa sorte.', 'Príncipe, espiã, astronauta ou BoboTuber?', 'Mais de 1.700 jeitos de a vida dar errado (e certo).'];
S.estreante = () => !B.meta.lives && !B.loadSave(); // nunca viveu nada: a capa diz o que é o jogo
S.title = () => {
  UI.show('title');
  const tg = document.querySelector('#scr-title .tag'); if (tg) tg.textContent = S.estreante() ? TAGS[0] : B.pick(TAGS);
  const save = B.loadSave();
  const fim = save && save.dead && save.me, prole = fim && (save.npcs || []).some(x => x && x.alive && x.rel === 'filho');
  $('btnContinue').hidden = !(save && (!save.dead || fim)); // quem fechou o jogo na despedida ainda pode seguir como o filho
  $('btnContinue').textContent = prole ? `Continuar a família ${save.me.last}` : fim ? `A despedida de ${save.me.first}` : 'Continuar vida';
  $('btnContinue').classList.toggle('primary', !fim || !!prole); $('btnNew').classList.toggle('primary', !!fim && !prole);
  const demo = save && !save.dead && save.me ? Object.assign({}, save.me) : B.person({ age: B.rand(5, 70), g: B.chance(0.5) ? 'm' : 'f' }); demo.id = 'demo'; demo.bond = 95;
  $('titleAv').innerHTML = B.avatar(demo);
  const nAch = Object.keys(B.meta.ach).length;
  const nv = Math.max(B.meta.lives || 0, B.sys.vidas ? B.sys.vidas.total() : 0); // herdeiro também é vida vivida
  $('titleStats').textContent = `${nv === 1 ? '1 vida vivida' : nv + ' vidas vividas'}\u00a0· ${nAch}/${B.sys.ach.ALL.length} conquistas\u00a0· ${B.EVENTS.length} eventos\u00a0· ${B.JOBS.length} profissões`;
};

// ---------- criação ----------
let draft = null;
const rollDraft = () => {
  const country = B.chance(0.85) || S.estreante() ? 'BR' : B.pick(Object.keys(B.COUNTRIES));
  const g = B.chance(0.5) ? 'm' : 'f';
  draft = { g, gMode: 'r', country, city: B.pick(B.COUNTRIES[country].cities), first: B.firstName(g, country), last: B.lastName(country), cls: '', traits: [], challenge: '' };
};
S.create = () => {
  if (!draft) rollDraft();
  UI.show('create');
  drawCreate();
};
// nome do traço pelo gênero escolhido no rascunho (ainda não existe a vida: usa a tabela do growth com um estado provisório)
const TR_F = { genio: 'Gênio', economico: 'Pão-dura', saudavel: 'Metabolismo de ouro' }; // só enquanto js/sys/growth.js não chegou (B.fem erra nestes)
const trNameG = (k, g) => { const G0 = B.G; try { B.G = { me: { g } }; const n = B.traitName(k); return g === 'f' && !B.sys.growth ? TR_F[k] || B.fem(n) : n; } catch (e) { return (B.TRAITS[k] || {}).name || k; } finally { B.G = G0; } };
const drawCreate = () => {
  const cb = $('createBody'), campos = () => [...cb.querySelectorAll('button,input,select')], foco = campos().indexOf(document.activeElement);
  const d = draft, C = B.COUNTRIES;
  if (!d.fU && !d.lU && B.homonimo(d.first, d.last)) d.last = B.lastName(d.country);
  const prev = B.person({ age: 25, g: d.g, first: d.first, last: d.last }); prev.id = 'prev'; prev.bond = 90; prev.av = d.av || (d.av = B.avGen());
  $('createBody').innerHTML = `
  <div class="cr-av"><div class="pa">${B.avatar(prev)}</div><div class="cr-face"><button class="btn sm" id="crFace">🪞 Mudar a cara</button><button class="btn sm" id="crRoll">🎲 Tudo aleatório</button></div></div>
  <div class="two"><div class="fld"><label for="crFirst">Nome</label><input id="crFirst" maxlength="18" value="${esc(d.first)}"></div><div class="fld"><label for="crLast">Sobrenome</label><input id="crLast" maxlength="18" value="${esc(d.last)}"></div></div>
  <div class="fld"><label>Gênero</label><div class="seg" id="crG"><button data-v="m" aria-pressed="${d.gMode === 'm'}" class="${d.gMode === 'm' ? 'on' : ''}">Menino</button><button data-v="f" aria-pressed="${d.gMode === 'f'}" class="${d.gMode === 'f' ? 'on' : ''}">Menina</button><button data-v="r" aria-pressed="${d.gMode === 'r'}" class="${d.gMode === 'r' ? 'on' : ''}">🎲 Sortear</button></div></div>
  <div class="two"><div class="fld"><label for="crCountry">País</label><select id="crCountry">${Object.entries(C).map(([k, c]) => `<option value="${k}" ${k === d.country ? 'selected' : ''}>${c.flag} ${c.name}</option>`).join('')}</select></div>
  <div class="fld"><label for="crCity">Cidade</label><select id="crCity">${C[d.country].cities.map(c => `<option ${c === d.city ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div></div>
  <div class="fld"><label>Família</label><div class="seg" id="crCls">${[['', '🎲 Sorte'], ['pobre', 'Humilde'], ['media', 'Média'], ['rica', 'Rica'], ['milionaria', 'Milionária']].map(([k, n]) => `<button data-v="${k}" aria-pressed="${d.cls === k}" class="${d.cls === k ? 'on' : ''}" style="flex:1 1 auto;padding-left:3px;padding-right:3px">${n}</button>`).join('')}</div></div>
  <div class="fld"><label>Personalidade (até 2, ou deixe vazio para sortear)</label><div class="traitpick" id="crTr">${Object.entries(B.TRAITS).map(([k, t]) => `<button data-v="${k}" aria-pressed="${d.traits.includes(k)}" class="${d.traits.includes(k) ? 'on' : ''}" title="${esc(t.d)}">${t.icon} ${esc(trNameG(k, d.g))}</button>`).join('')}</div></div>
  <div class="fld"><label for="crCh">Desafio (opcional)</label><select id="crCh"><option value="">Sem desafio — só viver</option>${B.sys.ach.CHALLENGES.map(c => `<option value="${c.id}" ${d.challenge === c.id ? 'selected' : ''}>${c.icon} ${esc(c.n)}${B.meta.challenges && B.meta.challenges[c.id] ? ' ✓' : ''}</option>`).join('')}</select></div>
  ${B.MODES.length ? `<div class="fld"><label for="crMode">Modo de vida</label><select id="crMode"><option value="">🙂 Vida normal</option>${B.MODES.map(m => `<option value="${m.id}" ${d.mode === m.id ? 'selected' : ''}>${m.icon} ${esc(m.n)}</option>`).join('')}</select>${d.mode ? `<p class="tiny" style="margin:4px 2px 0;opacity:.75">${esc((B.MODES.find(m => m.id === d.mode) || {}).d || '')}</p>` : ''}</div>` : ''}
  ${B.sys.narrador && B.sys.narrador.campo ? B.sys.narrador.campo() : ''}
  ${B.sys.roda && B.sys.roda.campo ? B.sys.roda.campo() : ''}
  <button class="btn primary big" id="crGo" style="width:100%;margin-top:8px">Nascer! 👶</button>`;
  $('crRoll').onclick = () => { B.sfx('pop'); rollDraft(); drawCreate(); };
  $('crFace').onclick = () => { if (B.sys.espelho && B.sys.espelho.criar) B.sys.espelho.criar(d, drawCreate); };
  // nome digitado à mão fica: trocar gênero ou país só sorteia de novo o que a pessoa não escreveu
  $('crFirst').oninput = e => { d.first = e.target.value; d.fU = !!d.first.trim(); }; $('crLast').oninput = e => { d.last = e.target.value; d.lU = !!d.last.trim(); };
  $('crG').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; d.gMode = b.dataset.v; d.g = d.gMode === 'r' ? (B.chance(0.5) ? 'm' : 'f') : d.gMode; if (!d.fU) d.first = B.firstName(d.g, d.country); if (d.avU && d.av) { delete d.av.ct; if (d.g === 'f') d.av.beard = false; } else d.av = null; drawCreate(); };
  $('crCountry').onchange = e => { d.country = e.target.value; d.city = B.pick(C[d.country].cities); if (!d.fU) d.first = B.firstName(d.g, d.country); if (!d.lU) d.last = B.lastName(d.country); drawCreate(); };
  $('crCity').onchange = e => d.city = e.target.value;
  $('crCls').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; d.cls = b.dataset.v; drawCreate(); };
  $('crTr').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const k = b.dataset.v; if (d.traits.includes(k)) d.traits = d.traits.filter(x => x !== k); else { d.traits.push(k); if (d.traits.length > 2) d.traits.shift(); } drawCreate(); };
  $('crCh').onchange = e => d.challenge = e.target.value;
  if ($('crMode')) $('crMode').onchange = e => { d.mode = e.target.value; drawCreate(); };
  if ($('crNr')) $('crNr').onchange = e => { B.sys.narrador.escolhe(e.target.value, true); drawCreate(); }; // quem conta a vida (js/sys/narrador.js)
  $('crGo').onclick = () => S.startLife();
  if (foco >= 0 && !cb.contains(document.activeElement)) { const x = campos()[foco]; if (x) x.focus({ preventScroll: true }); } // a tela foi refeita: o teclado continua onde estava
};
const nasce = opts => {
  const d = opts || draft || (rollDraft(), draft);
  if (B.espera && B.espera(() => nasce(opts), d)) return; // o jogo ainda está chegando, e esta vida precisa do que falta (js/core.js)
  const g = d.g || (B.chance(0.5) ? 'm' : 'f');
  const first = B.digitado(d.first, 40) || B.firstName(g, d.country);
  let traits = d.traits && d.traits.length ? d.traits.slice() : null;
  if (traits && traits.length === 1) { const more = B.rollTraits(3).filter(t => t !== traits[0]); traits.push(more[0]); }
  B.newLife({ g, first, last: (opts && B.homonimo(first, d.last) ? '' : B.digitado(d.last, 40)) || undefined, country: d.country, city: d.city, cls: d.cls || undefined, traits, challenge: d.challenge || null, mode: d.mode || null });
  if (d.av) { B.G.me.av = Object.assign({}, d.av); if (B.sys.espelho && B.sys.espelho.nascer) B.sys.espelho.nascer(B.G); } // a família nasce parecida com a cara escolhida
  draft = null;
  S.game();
  B.sfx('good');
  if (B.G.challenge) { const c = B.sys.ach.CHALLENGES.find(x => x.id === B.G.challenge); if (c) UI.toast('Desafio: ' + c.n, c.icon); }
};
S.startLife = nasce;
S.quick = () => { const country = B.chance(0.88) || S.estreante() ? 'BR' : B.pick(Object.keys(B.COUNTRIES)); const g = B.chance(0.5) ? 'm' : 'f'; S.startLife({ g, country, city: B.pick(B.COUNTRIES[country].cities), first: B.firstName(g, country), last: B.lastName(country), traits: [], cls: '' }); };
S.game = () => {
  UI.resetLog();
  UI.show('game');
  UI.render();
  setTimeout(() => { if (B.G && B.G.me.age === 0 && B.G.log.length <= 2) $('btnAge').classList.add('pulse'); }, 600);
  UI.pump();
};

// ---------- morte ----------
// o epitáfio escolhido em vida vale na lápide; o sorteado fica guardado, para não mudar a cada volta a esta tela
const epitaph = (G, t) => (typeof G.epitaph === 'string' && G.epitaph.trim() ? G.epitaph.trim().slice(0, 120) : G.dead.epi || (G.dead.epi = sorteado(G, t)));
const sorteado = (G, t) => {
  const n = G.me.first, o = G.me.g === 'f' ? 'a' : 'o';
  let nw = G.money || 0; try { nw = B.netWorth(G); } catch (e) { }
  const list = {
    'Bilionário': 'Levou tudo, menos o dinheiro.', 'Presidente': 'Prometeu muito. Cumpriu o que deu.', 'Sant': nw < 0 || G.money < 0 ? 'O céu ganhou mais um anjo (que deixou umas continhas por aqui).' : ['O céu ganhou mais um anjo (que pagava as contas em dia).', 'Pode bater. Se der, eu ajudo.', 'Emprestava, ajudava e ainda lavava a louça.', 'Vai, passa na minha frente.'],
    'Vilã': 'Ninguém foi ao velório. Só por garantia.', 'Celebridade': 'Saiu de cena, mas não dos stories.', 'Partiu cedo demais': 'Uma vela que queimou rápido e brilhou forte.'
  };
  for (const k in list) if (t.n.startsWith(k.slice(0, 6))) return Array.isArray(list[k]) ? B.pick(list[k]) : list[k];
  const sua = B.frase && B.chance(0.75) ? B.frase(G) : ''; if (sua) return sua; // da vida que foi (js/ext.js)
  return B.pick([`Aqui jaz ${n}. Viveu, amou e esqueceu a senha do Wi-Fi.`, `${n} foi embora, mas o boleto ficou.`, `Fez o que pôde. Às vezes até mais.`, `Descanse em paz, ${n}. Agora sim sem despertador.`, 'Eu avisei que não estava me sentindo bem.', 'Se tocarem a campainha, eu não estou.', 'Já vou. Só mais um minutinho.', `${n} esteve aqui. Gostou.`, 'Qualquer coisa, estou aqui.', 'Quem ficar por último apaga a luz.', `${n} viveu do seu jeito. Meio bob${o}, mas do seu jeito.`]);
};
// profissão mais marcante no fim da vida (emprego atual, carreira especial ativa, ou o que fez por último)
S.lastProfession = G => {
  const c = G.career || {}, g = (m, f) => G.me.g === 'f' ? f : m;
  if (G.job) return B.jobTitle();
  if (c.pol && c.pol.office && B.sys.special) return B.jt(String(B.sys.special.office(c.pol.office).n).replace(/\(a\)/g, ''));
  if (G.royal && G.royal.st === 'monarch') return g('Rei', 'Rainha');
  const exAct = c.act && c.act.lvl >= 3 && c.act.last && G.year - c.act.last > 5; // sem papel há mais de 5 anos: ex-estrela
  if (c.act && c.act.lvl >= 3 && !exAct) return c.act.lvl >= 5 ? g('Astro de Boboywood', 'Estrela de Boboywood') : g('Ator', 'Atriz');
  if (c.music && c.music.fans >= 1e5) return g('Cantor', 'Cantora');
  if (c.fb && c.fb.stage === 'pro') return g('Jogador de futebol', 'Jogadora de futebol');
  if (G.tube && G.tube.subs >= 1000) return 'BoboTuber';
  if (exAct) return c.act.lvl >= 5 ? g('Ex-astro de Boboywood', 'Ex-estrela de Boboywood') : g('Ator aposentado', 'Atriz aposentada');
  if (c.pol && c.pol.endOff && B.sys.special && B.sys.special.office(c.pol.endOff)) return 'Ex-' + B.sys.special.offN(B.sys.special.office(c.pol.endOff)).toLowerCase().replace('república', 'República');
  if (G.cx && (G.cx.df || G.cx.dn)) return g('Dono de circo', 'Dona de circo');
  if (G.flags && G.flags.retired) return g('Aposentado', 'Aposentada');
  if (c.fb && c.fb.stage === 'aposentado') return g('Ex-jogador de futebol', 'Ex-jogadora de futebol');
  if ((G.biz || []).length && (B.rico(G) || !G.jobsHad.length)) return g('Empresário', 'Empresária');
  if (G.jobsHad.length) return B.jt((B.jobDef(G.jobsHad[G.jobsHad.length - 1]) || {}).name || '—');
  return c.special || (G.hu && G.hu.lv >= 2 ? 'Comediante' : '—');
};
// herança estimada na tela de morte: o testamento só vale para a metade disponível (a outra metade segue a lei)
const heirLine = (G, inh, kids) => {
  const heir = B.heirOf(G), sh = id => B.inheritShare ? B.inheritShare(G, id, inh, heir) : inh.perKid;
  if (!heir) return `Herança estimada: ${B.fmt(inh.perKid)} por herdeiro${B.hoje(inh.perKid) ? ' (' + esc(B.hoje(inh.perKid)) + ')' : ''}`;
  const legal = kids.length ? sh(kids.find(k => k.id !== heir) ? kids.find(k => k.id !== heir).id : kids[0].id) : 0;
  if (heir === 'gato') return `Testamento: metade (${B.fmt(inh.total * 0.5)}) vai para o gato; pela lei, ${B.fmt(legal)} para cada herdeiro`;
  const hk = kids.find(k => k.id === heir);
  return `Testamento: ${hk ? esc(hk.first) + ' fica com ' + B.fmt(sh(heir)) : 'a parte disponível (metade) vai para quem foi escolhido'}${kids.some(k => k.id !== heir) ? `; ${B.fmt(legal)} para cada um dos outros herdeiros` : ''}`;
};
// tudo o que é número, título e data: abre pela porta "Números e momentos"
S.numerosDaVida = G => {
  const titles = B.sys.ach.titles(G), kidsAll = G.npcs.filter(p => p.rel === 'filho'), nw = B.netWorth(), lifeAch = (G.achLife || []).length;
  const deg = G.edu.degrees.length ? G.edu.degrees[G.edu.degrees.length - 1] : 'Sem estudo';
  const prof0 = S.lastProfession(G), ult = !G.job && /^Aposentad/.test(prof0 || '') && (G.jobsHad || []).length ? B.jobDef(G.jobsHad[G.jobsHad.length - 1]) : null;
  const prof = ult ? B.jt((ult.ladder[Math.min((G.flags.bestLvl || {})[ult.id] || 0, ult.ladder.length - 1)] || [ult.name])[0]) : prof0;
  const karmaW = G.karma >= 80 ? 'Iluminado' : G.karma >= 60 ? 'Do bem' : G.karma >= 40 ? 'Neutro' : G.karma >= 20 ? 'Duvidoso' : 'Péssimo';
  return `
    ${G.dream ? `<p class="dcause">🌠 Sonho: ${esc(B.sys.dreams.def(G.dream).n)} — ${G.dreamDone ? 'realizado aos ' + G.dreamDone + ' anos ✅' : 'não realizado 💭'}</p>` : ''}
    <div class="ribbons">${titles.slice(0, 4).map((t, i) => `<span class="ribbon${i === 0 ? ' main' : ''}">${t.icon} ${esc(t.n)}</span>`).join('')}</div>
    <div class="dstats">
      <div><b>${B.fmt(nw)}</b><small>Patrimônio final${B.hoje(nw) ? '<br>' + esc(B.hoje(nw)) : ''}</small></div>
      <div><b>${B.fmt(G.lifeEarned || 0)}</b><small>Ganhou na vida</small></div>
      <div><b>${esc(prof || '—')}</b><small>Última profissão</small></div>
      <div><b>${esc(deg.split(' (')[0])}</b><small>Escolaridade</small></div>
      <div><b>${G.flags.kids || 0}</b><small>${(G.flags.kids || 0) === 1 ? (kidsAll.length === 1 && kidsAll[0].g === 'f' ? 'Filha' : 'Filho') : (kidsAll.length && kidsAll.every(k => k.g === 'f') ? 'Filhas' : 'Filhos')}</small></div>
      <div><b>${G.flags.marriages || 0}</b><small>${(G.flags.marriages || 0) === 1 ? 'Casamento' : 'Casamentos'}</small></div>
      <div><b>${G.fame}%</b><small>Fama</small></div>
      <div><b>${karmaW}</b><small>Karma</small></div>
      <div><b>${lifeAch}</b><small>Conquistas nesta vida</small></div>
      <div><b>${G.record.length}</b><small>Condenações</small></div>
    </div>
    <div class="chart">${UI.chart(G.hist, [{ name: 'Felicidade', c: '#ffc83d', get: h => h.hap, min: 0, max: 100 }, { name: 'Saúde', c: '#ff5a4e', get: h => h.hea, min: 0, max: 100 }])}</div>
    <div class="chart">${UI.chart(G.hist, [{ name: 'Patrimônio ao longo da vida', c: '#45d6a2', get: h => h.nw / 1, fill: 1 }])}</div>
    <div class="tl">${(B.sys.press && B.sys.press.momentosDe ? B.sys.press.momentosDe(G.moments, 18) : G.moments.slice(-18)).map(m => `<div><b>${m.age}a</b><span>${m.icon} ${esc(m.t)}</span></div>`).join('') || '<div>Uma vida discreta.</div>'}</div>`;
};
S.death = () => {
  const G = B.G; if (!G || !G.dead) return;
  B.sys.ach.check(true);
  const titles = B.sys.ach.titles(G);
  const main = titles[0];
  G._title = main.n; G._titleIcon = main.icon;
  const agora = !G._buried; // acabou de acontecer: a tela chega devagar (css: .chega)
  if (!G._buried) {
    G._buried = true; epitaph(G, main);
    try { B.run('death'); } catch (e) { console.error(e); }
    B.meta.cemetery = B.meta.cemetery || [];
    B.meta.cemetery.unshift({ name: B.name(G.me), g: G.me.g, born: G.birthYear, died: G.year, age: G.me.age, cause: G.dead.cause, title: main.n, icon: main.icon, nw: B.netWorth(), cpi: G.cpi, gen: G.gen, av: G.me.av, fam: (G.dynasty && G.dynasty.name) || G.me.last, dream: G.dream ? B.sys.dreams.def(G.dream).n + (G.dreamDone ? ' ✅' : ' 💭') : '', moments: G.moments.slice(-8), fame: G.fame, kids: G.flags.kids || 0, real: B.netWorth() / (G.cpi || 1) });
    B.meta.cemetery = B.meta.cemetery.slice(0, 60);
    try { const f = B.sys && B.sys.filme; if (f && f.doMorto) f.doMorto(G); } catch (e) { console.error('filme', e); } // antes de gravar: o filme da vida é um só
    B.saveMeta(); B.save();
    B.sfx('death'); if ($('toasts')) $('toasts').innerHTML = ''; // o aviso que sobrou do ano não cobre o rosto
  }
  const kids = G.npcs.filter(p => p.alive && p.rel === 'filho');
  const inh = B.inheritance(G);
  const nw = B.netWorth();
  // o retrato oval da lápide: o rosto de quem viveu, não o de quem morreu
  const me = Object.assign({}, G.me, { alive: true, hap: Math.max(70, G.me.hap || 0) }), um = kids.length === 1;
  // quem herda: com um só, o botão do pé já vai; com mais de um, abre a lista ali mesmo, por cima do pé
  const gaveta = !kids.length ? '' : `<div class="dfam${um ? '' : ' alta'}" id="dGaveta"${um ? '' : ' hidden'}><h3 class="epi" id="dFam">Continuar a família ${esc(G.me.last)}</h3><p class="dcause">${heirLine(G, inh, kids).replace(/(≈|R\$) /g, '$1\u00a0')}</p>${kids.map(k => `<button class="btn" data-kid="${k.id}"><span class="dk" aria-hidden="true">${B.avatar(k)}</span> Continuar como ${esc(k.first)} (${B.anos(k.age).replace(' ', '\u00a0')})</button>`).join('')}</div>`;
  // a tela, de cima para baixo: quem a pessoa foi · uma coisa para olhar (#dTop) · as portas (#dPortas, ver B.PORTAS em ext.js) · o pé, sempre à mão
  $('scr-death').innerHTML = `<div class="dz${agora ? ' chega' : ''}">
    <div class="tomb"><div class="dret">${B.avatar(me)}</div><h2>${esc(B.name(G.me))}</h2><p>${G.birthYear} – ${G.year}</p><p>${main.icon} ${esc(main.n)}</p></div>
    <p class="epi">“${esc(epitaph(G, main))}”</p>
    <p class="dcause">Morreu aos ${B.anos(G.me.age)}\u00a0· ${esc(G.dead.cause)}</p>
    <p class="dcause" id="dDeixa" hidden></p>
    <div id="dTop"></div>
    <div id="dPortas"></div>
    <div class="bio" id="bio" hidden></div>
    ${um ? gaveta : ''}
    <div class="dfim"><button id="dCopy">Copiar obituário</button><button id="dBio" hidden>✨ Biografia escrita por IA</button><button id="dMenu">Menu principal</button></div>
    <div class="dpe">${um ? '' : gaveta}
    <div class="dbar">${kids.length ? `<button class="btn primary" id="dSeg" aria-expanded="false" aria-controls="dGaveta"><span class="dcaras" aria-hidden="true">${kids.slice(0, 3).map(k => `<i>${B.avatar(k)}</i>`).join('')}</span><span>Continuar como${um ? ' ' + esc(kids[0].first) : '…'}</span></button>` : ''}<button class="btn${kids.length ? '' : ' primary'}" id="dNew">Nova vida</button></div></div>
  </div>`;
  UI.show('death');
  $('scr-death').scrollTop = 0;
  $('scr-death').querySelectorAll('[data-kid]').forEach(b => b.onclick = () => { B.sfx('good'); B.continueAs(b.dataset.kid); S.game(); });
  if ($('dSeg')) $('dSeg').onclick = () => { if (um) return $('scr-death').querySelector('[data-kid]').click(); B.sfx('tap'); const g = $('dGaveta'); g.hidden = !g.hidden; $('dSeg').setAttribute('aria-expanded', !g.hidden); };
  $('scr-death').onclick = e => { const g = $('dGaveta'); if (kids.length > 1 && g && !g.hidden && !e.target.closest('.dpe')) { g.hidden = true; $('dSeg').setAttribute('aria-expanded', false); } }; // tocar fora fecha a lista
  $('dNew').onclick = () => { B.sfx('tap'); B.clearSave(); B.G = null; S.create(); };
  $('dMenu').onclick = () => { B.sfx('tap'); S.title(); };
  $('dCopy').onclick = async () => {
    const txt = `🪦 ${B.name(G.me)} (${G.birthYear}–${G.year})\n${main.icon} ${main.n}\nMorreu aos ${B.anos(G.me.age)}: ${G.dead.cause}.\n“${epitaph(G, main)}”\nPatrimônio: ${B.hoje(nw) || B.fmt(nw)}\n\n${B.sys.press.momentosDe(G.moments.filter(m => m.icon !== '🕯️'), 7).map(m => `${B.anos(m.age)}: ${m.icon} ${m.t}`).join('\n')}`;
    B.copia(B.convida(txt), 'Obituário copiado!');
  };
  if (B.ai && B.ai.ready) { $('dBio').hidden = false; $('dBio').onclick = () => B.ai.biography(G, $('bio'), $('dBio')); }
};

// ---------- ficha ----------
S.sheetMe = () => {
  const G = B.G, me = G.me;
  const o = B.o();
  const skills = Object.entries(G.skills).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const kv = (k, v) => `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>`, cx = (v, k) => `<div><b>${esc(v)}</b><small>${esc(k)}</small></div>`, nw = B.netWorth();
  return {
    title: 'Sua ficha',
    top: `<div class="prof"><div class="pa">${B.avatar(me)}</div><div><h4>${esc(B.name(me))}</h4><p>${B.anos(me.age)} · ${me.sign[1]} ${me.sign[0]} · ${B.COUNTRIES[G.country].flag} ${esc(G.city)}</p><p>${esc(UI.status())}</p></div></div>
    <div style="margin:2px 4px 10px">${me.traits.map(t => `<span class="trait" title="${esc(B.TRAITS[t].d)}">${B.TRAITS[t].icon} ${esc(B.traitName(t))}</span>`).join('')}</div>
    <div class="fic">${cx(B.fmt(G.money), 'Dinheiro')}${cx(B.fmt(nw), 'Patrimônio')}${cx(G.karma >= 80 ? 'Iluminado 😇' : G.karma >= 60 ? 'Do bem 🙂' : G.karma >= 40 ? 'Neutro 😐' : G.karma >= 20 ? 'Duvidoso 😏' : 'Péssimo 😈', 'Karma')}${cx(G.fame + '%', 'Fama' + (G.followers ? ` · ${B.short(G.followers)} seguidor${G.followers === 1 ? '' : 'es'}` : ''))}</div>`,
    items: [
      { k: 'dados', html: `<div class="fic-m">${B.hoje(nw) ? kv('Patrimônio em valores de hoje', B.fmtReal(nw)) : ''}${kv('Escolaridade', B.eduLabel(G))}${G.edu.degrees.length ? kv('Diplomas', G.edu.degrees.length + '') : ''}${me.age >= 13 ? kv('Orientação', { h: 'Hétero', g: me.g === 'f' ? 'Lésbica' : 'Gay', b: 'Bissexual' }[me.orient]) : ''}${kv('Geração', G.gen + 'ª' + (G.dynasty ? ' · família ' + G.dynasty.name : ''))}${G.record.length ? kv('Ficha criminal', G.record.map(r => r.crime).join(', ')) : kv('Ficha criminal', 'Limpa')}${Object.keys(G.licenses).length ? kv('Licenças', Object.keys(G.licenses).map(k => ({ carro: 'Carro', moto: 'Moto', barco: 'Barco', piloto: 'Piloto' })[k]).join(', ')) : ''}${G.challenge ? kv('Desafio', (B.sys.ach.CHALLENGES.find(c => c.id === G.challenge) || {}).n + (G.flags.challengeDone ? ' ✅' : '')) : ''}</div><div class="chart" style="margin:10px 0">${UI.chart(G.hist, [{ name: 'Felicidade', c: '#ffc83d', get: h => h.hap, min: 0, max: 100 }, { name: 'Saúde', c: '#ff5a4e', get: h => h.hea, min: 0, max: 100 }, { name: 'Inteligência', c: '#4d7cfe', get: h => h.int, min: 0, max: 100 }])}</div>` }, // js/sys/menus.js guarda numa dobra
      skills.length ? { h: 'Habilidades' } : null,
      ...skills.slice(0, 8).map(([k, v]) => ({ icon: B.SKILLS[k].icon, t: B.SKILLS[k].name, meter: { v, c: '#4d7cfe' }, r: v + '' })),
      ...B.sys.dreams.items(),
      { h: 'Vida' },
      { k: 'momentos', icon: '⭐', t: 'Momentos marcantes', s: G.moments.length === 1 ? '1 momento' : `${G.moments.length} momentos`, go: true, fn: () => UI.push(S.viewMoments) },
      { k: 'arvore', icon: '🌳', t: 'Árvore da família', go: true, fn: () => UI.push(S.viewTree) },
      G.god ? { h: 'Modo Deus' } : null,
      ...(G.god ? Object.keys(B.STATS).map(k => ({ icon: '⚡', t: B.STATS[k] + ' → 100%', fn: () => { me[k] = 100; UI.render(); UI.refresh(); } })).concat([{ icon: '💸', t: '+ R$ 1 milhão', fn: () => { G.money += B.price(1e6); UI.render(); UI.refresh(); } }, { icon: '🩹', t: 'Curar todas as doenças', fn: () => { G.dis = []; UI.refresh(); } }]) : [])
    ]
  };
};
S.viewMoments = () => ({ title: 'Momentos', items: B.G.moments.length ? B.G.moments.slice().reverse().map(m => ({ icon: m.icon, t: m.t, s: `${B.anos(m.age)} · ${m.year}` })) : [{ empty: 'Ainda nada marcante. Vá viver!' }] });
S.viewTree = () => {
  const G = B.G;
  const lives = (G.dynasty && G.dynasty.lives) || [];
  const gp = G.npcs.filter(p => p.rel === 'avo'), par = G.npcs.filter(p => ['mae', 'pai'].includes(p.rel)), sib = G.npcs.filter(p => p.rel === 'irmao'), sp = G.npcs.filter(p => p.rel === 'conjuge'), kids = G.npcs.filter(p => p.rel === 'filho'), gk = G.npcs.filter(p => p.rel === 'neto');
  // genro/nora e cunhado(a) aparecem logo abaixo de quem são casados; neto diz de quem é filho
  const byId = id => G.npcs.find(p => p.id === id);
  const row = (p, de) => ({ av: p, t: B.name(p), s: `${B.relName(p)}${de ? ' · ' + de : ''} · ${p.alive ? B.anos(p.age) : '✝ ' + (p.deathAge ?? p.age)}` });
  const par2 = (x, p) => `${B.gp(x, 'marido', 'esposa')} de ${p.first}`;
  const kidRows = k => [row(k), ...G.npcs.filter(x => x.rel === 'genro' && x.kdOf === k.id).map(x => row(x, par2(x, k)))];
  const sibRows = p => [row(p), ...G.npcs.filter(x => x.rel === 'cunhado' && x.cunhadoOf === p.id).map(x => row(x, par2(x, p)))];
  const gkRow = n => { const k = n.parentId && byId(n.parentId); return row(n, k ? `${B.gp(n, 'filho', 'filha')} de ${k.first}` : ''); };
  return {
    title: 'Árvore da família',
    items: [
      lives.length ? { h: `Dinastia ${G.dynasty.name}` } : null,
      ...lives.map((l, i) => ({ icon: l.icon || '🪦', t: `${i + 1}ª geração · ${l.name}`, s: `${l.born}–${l.died} · ${l.title || ''} · ${B.fmt(l.nw)}${l.cpi >= 1.1 ? ` (≈ ${B.fmt(l.nw / l.cpi)} em valores de hoje)` : ''}` })),
      lives.length ? { icon: '👉', t: `${G.gen}ª geração · ${B.name(G.me)} (você)`, hot: true } : null,
      gp.length ? { h: 'Avós' } : null, ...gp.map(p => row(p)),
      par.length ? { h: 'Pais' } : null, ...par.map(p => row(p)),
      sib.length ? { h: 'Irmãos' } : null, ...sib.flatMap(sibRows),
      sp.length ? { h: 'Cônjuge' } : null, ...sp.map(p => row(p)),
      kids.length ? { h: 'Filhos' } : null, ...kids.flatMap(kidRows),
      gk.length ? { h: 'Netos' } : null, ...gk.map(gkRow)
    ]
  };
};

// ---------- menu ----------
S.menu = () => ({
  title: 'Menu',
  items: [
    { icon: '🪪', t: 'Sua ficha', go: true, fn: () => UI.push(S.sheetMe) },
    { icon: '🏆', t: 'Conquistas', s: `${Object.keys(B.meta.ach).length}/${B.sys.ach.ALL.length}`, go: true, fn: () => UI.push(S.viewAch) },
    { icon: '📚', t: 'As suas vidas', s: (n => (n === 1 ? '1 vida' : `${n} vidas`))(Math.max((B.meta.cemetery || []).length, B.sys.vidas ? B.sys.vidas.total() : 0)), go: true, fn: () => UI.push(S.viewCem) },
    { icon: '⚙️', t: 'Ajustes', go: true, fn: () => UI.push(S.viewCfg) },
    { icon: '❔', t: 'Como jogar', go: true, fn: () => UI.push(S.viewHelp) },
    { h: 'Jogo' },
    { icon: '🏠', t: 'Salvar e voltar ao início', fn: () => { B.save(); UI.close(); S.title(); } },
    { icon: '🔄', t: 'Recomeçar com uma nova vida', fn: async () => { if (await UI.confirm('Nova vida?', B.adeus(), 'Recomeçar', 'Cancelar', '🔄')) { B.clearSave(); B.G = null; UI.close(); S.create(); } } }
  ]
});
S.viewAch = () => {
  const all = B.sys.ach.ALL, got = B.meta.ach;
  const n = Object.keys(got).length;
  return {
    title: 'Conquistas',
    top: `<div style="padding:6px 4px"><b>${n} de ${all.length}</b> desbloqueadas<div class="achbar"><i style="width:${n / all.length * 100}%"></i></div></div>`,
    items: [...all.filter(a => got[a.id]).map(a => ({ icon: a.icon, t: a.n, s: a.d + (got[a.id].who ? ' · por ' + got[a.id].who : '') })), { h: 'Bloqueadas' }, ...all.filter(a => !got[a.id]).map(a => ({ icon: '🔒', t: a.n, s: a.d, dis: true }))]
  };
};
S.viewCem = () => {
  const c = B.meta.cemetery || [];
  const rec = (lab, icon, sel, fmt) => { if (!c.length) return ''; const l = c.reduce((a, b) => (sel(b) > sel(a) ? b : a)); return `<div class="kv"><span>${icon} ${lab}</span><b>${esc(l.name)} · ${fmt(l)}</b></div>`; };
  const top = c.length ? `<div class="panel" style="box-shadow:none;border:1px solid var(--line);margin:6px 0 4px"><h4>Recordes da família <small>${c.length === 1 ? '1 vida' : c.length + ' vidas'} · ${c.reduce((s, l) => s + l.age, 0)} anos vividos</small></h4>${rec('Vida mais longa', '🐢', l => l.age, l => B.anos(l.age))}${rec('Mais rica', '💰', l => l.real ?? l.nw / (l.cpi || 1), l => B.fmt(l.real ?? l.nw / (l.cpi || 1)) + ' em valores de hoje')}${rec('Mais famosa', '🌟', l => l.fame || 0, l => (l.fame || 0) + '% de fama')}${rec('Mais filhos', '👶', l => l.kids || 0, l => (l.kids || 0) === 1 ? '1 filho' : (l.kids || 0) + ' filhos')}</div>` : '';
  return { title: 'Cemitério', top, items: c.length ? c.map(l => ({ av: { id: 'c' + l.name, age: l.age, g: l.g, av: l.av, alive: false, first: l.name }, t: l.name, s: `${l.born}–${l.died} · ${l.icon} ${l.title}`, r: B.fmt(l.nw), go: true, fn: () => UI.push(() => S.viewGrave(l)) })) : [{ empty: 'Ninguém enterrado ainda. Que bom!' }] };
};
S.viewGrave = l => {
  const p = { id: 'c' + l.name, age: l.age, g: l.g, av: l.av, alive: false, first: l.name };
  return { title: l.name, top: `<div class="prof"><div class="pa">${B.avatar(p, { dead: true })}</div><div><h4>${esc(l.name)}</h4><p>${l.born}–${l.died} · ${B.anos(l.age)}</p><p>${l.icon} ${esc(l.title)}</p></div></div>`, items: [{ icon: '🕯️', t: 'Causa da morte', s: l.cause }, { icon: '💰', t: 'Patrimônio final', s: B.fmt(l.nw) + ((l.cpi || 1) >= 1.1 ? ` · ≈ ${B.fmt(l.real ?? l.nw / l.cpi)} em valores de hoje` : '') }, { icon: '🌳', t: 'Família', s: (l.fam || '') + (l.gen ? ' · ' + l.gen + 'ª geração' : '') }, l.dream ? { icon: '🌠', t: 'Sonho', s: l.dream } : null, l.moments && l.moments.length ? { h: 'Momentos' } : null, ...(l.moments || []).map(m => ({ icon: m.icon, t: m.t, s: B.anos(m.age) }))] };
};
S.viewCfg = () => {
  const s = B.meta.settings;
  const tg = (k, icon, t, sub, after) => ({ icon, t: t + (s[k] ? ' · Ligado' : ' · Desligado'), s: sub, hot: s[k], fn: () => { s[k] = !s[k]; B.saveMeta(); if (after) after(s[k]); UI.refresh(); } });
  return {
    title: 'Ajustes',
    items: [
      // tamanho do texto, contraste, movimento, efeitos e vibração entram por js/sys/conforto.js, que também põe tudo em grupos
      tg('fast', '⏩', 'Modo rápido', 'Menos popups por ano'),
      B.ai && B.ai.available ? tg('ai', '✨', 'Eventos criados por IA', 'Claude escreve eventos únicos para sua vida (beta)', on => { if (on) B.ai.warm(); }) : { icon: '✨', t: 'Eventos criados por IA', s: 'Indisponível nesta visualização', dis: true },
      B.G ? { icon: '⚡', t: 'Modo Deus' + (B.G.god ? ' · Ligado' : ''), s: 'Edite atributos na ficha (desativa conquistas nesta vida)', hot: B.G.god, fn: async () => { if (B.G.god) return; if (await UI.confirm('Modo Deus?', 'Você poderá trapacear, mas esta vida não ganhará conquistas.', 'Ativar', 'Cancelar', '⚡')) { B.G.god = true; B.save(); UI.refresh(); } } } : null,
      { h: 'Dados' },
      B.cloud && B.cloud.ready ? { aj: 'dados', icon: '☁️', t: 'Sincronizar agora', s: B.cloud.label(), fn: async () => { B.save(); B.saveMeta(); await B.cloud.push(); UI.toast(B.cloud.state === 'on' ? 'Vida salva na sua conta!' : 'Não consegui falar com a nuvem.', '☁️'); UI.refresh(); } } : null,
      // guardar uma cópia, abrir uma cópia e voltar para a vida de antes entram por js/sys/seguro.js
      { aj: 'fim', icon: '🗑️', t: 'Apagar todos os dados', s: 'Conquistas, suas vidas, vida atual e reserva', fn: async () => { if (await UI.confirm('Apagar tudo?', 'Some daqui e da sua conta, e não dá para desfazer. Uma cópia guardada em arquivo continua valendo.', 'Apagar', 'Cancelar', '🗑️')) { B.store.del('bobolife.meta.v1'); B.clearSave(); location.reload(); } } },
      { aj: 'dados', ord: 9, note: `${B.cloud ? B.cloud.label() : ''} · BoboLife · ${B.EVENTS.length} eventos · ${B.JOBS.length} profissões · ${B.QUIZ.length} perguntas · ${B.sys.ach.ALL.length} conquistas.` }
    ]
  };
};
S.viewHelp = () => ({
  title: 'Como jogar',
  items: [
    { icon: '➕', t: 'Aperte +1 ANO', s: 'Cada toque é um ano da sua vida. Eventos aparecem e você decide.' },
    { icon: '💼', t: 'Carreira', s: 'Escola, faculdade, empregos, concursos, bicos e carreiras especiais (música, futebol, política...).' },
    { icon: '🏠', t: 'Bens', s: 'Imóveis, carros, luxo, banco, ações, cripto e negócios próprios.' },
    { icon: '👥', t: 'Pessoas', s: 'Família, amigos, amor (inclusive o app Bobinder), filhos e pets.' },
    { icon: '⚡', t: 'Ações', s: 'Academia, hobbies, saúde, viagens, cassino, crimes, redes sociais e loucuras.' },
    { icon: '🪦', t: 'Morte e legado', s: 'Quando morrer, veja seu túmulo e continue jogando como um dos seus filhos.' },
    { icon: '⌨️', t: 'Atalhos', s: 'No computador: espaço passa o ano, 1 a 9 escolhem no popup, Tab anda pelos botões e Esc volta.' },
    { h: 'Novidades das versões 17 e 16' },
    B.sys.novidades ? { icon: '🎈', t: 'Ver e experimentar', s: 'Cada novidade com um botão que leva até ela.', hot: true, go: true, fn: () => UI.push(B.sys.novidades.tela) } : null,
    ...(B.sys.novidades ? B.sys.novidades.ajuda() : []), // uma linha por novidade: moram em js/sys/novidades.js
    { h: 'Da versão 14' },
    { icon: '👻', t: 'Ficar mais um pouco', s: 'Na tela de despedida. São dois gestos por visita, e o que você faz volta anos depois. Não muda nada da vida que você viveu.' },
    { icon: '🐱', t: 'Ser gato', s: 'Na tela inicial, em Ser outra coisa. Arraste, esfregue, segure ou não faça nada. Se travar, espere: aparece um botão para o gato fazer sozinho. A partida fica guardada entre uma vida e outra.' },
    { icon: '🎁', t: 'Datas especiais', s: 'Em dias de festa, a tela inicial ganha uma plaquinha embaixo do retrato. A folhinha das suas vidas fica o ano todo em Suas vidas, e o seu aniversário se marca em Ajustes.' },
    { icon: '🎲', t: 'Cadê a minha turma?', s: 'A turma, a rua e o rival não aparecem em toda vida. Se não vieram nesta, podem vir na próxima.' },
    { icon: '📱', t: 'Celular antigo', s: 'Se as cores sumirem ou a vida não abrir, atualize o navegador: o jogo pede iOS 15.4, Chrome 100 ou Firefox 115.' },
    { h: 'Da versão 13' },
    { icon: '📚', t: 'As suas vidas', s: 'Na tela inicial e no menu. Cada vida vira um livro na estante, e o que ela fez vira figurinha no álbum. As que faltam dão só uma pista.' },
    { icon: '💭', t: 'Sonhos', s: 'Linha com uma lua no diário é um sonho: toque para ver. Se não tocar, nada se perde, só o sonho.' },
    { icon: '📱', t: 'O feed do Bobogram', s: 'Em Ações → Redes sociais, veja o que a sua gente postou no ano, curta ou comente. Publique em Seu perfil. Antes dos 13, quem posta é a sua família.' },
    { icon: '🌟', t: 'A sua fama', s: 'Ficou famoso? Veja a sua curva, a sua gente e os boatos em Carreira → A sua fama.' },
    { icon: '🏢', t: 'O prédio', s: 'Mora em apartamento? Em Bens → O prédio, toque nas janelas para saber quem mora lá. Dá até para virar síndico.' },
    { icon: '💾', t: 'Guardar uma cópia', s: 'Trocou de celular ou quer dormir em paz? Ajustes → Guardar uma cópia. Para voltar, Ajustes → Abrir uma cópia.' },
    { icon: '⏳', t: 'Abrindo o resto da vida…', s: 'É a internet trazendo o que falta do jogo. O seu toque fica guardado e o ano acontece sozinho.' },
    { h: 'Da versão 12' },
    { icon: '🚪', t: 'E se?', s: 'Na tela de morte, abra “E se?” para ver ou viver o outro caminho. A primeira vida fica guardada neste aparelho, e dá para voltar a ela pela Ficha.' },
    { icon: '📖', t: 'O livro da família', s: 'Em Pessoas → Árvore. Para a história crescer, continue como herdeiro quando a vida acabar.' },
    { icon: '🏘️', t: 'A rua', s: 'Em Bens → A rua, toque numa casa para saber a história dela e bater na porta. Quem se mudou pode passar na rua antiga uma vez por ano.' },
    { icon: '💍', t: 'O jeito de vocês', s: 'Em Pessoas, toque no seu par e abra Nossa história: a briga eterna, as manias e o botão de voltar ao assunto.' },
    { icon: '🧳', t: 'Morar fora', s: 'Ações → Emigrar, a partir dos 18. Custa a mudança e o emprego, e alguns países podem negar o visto. Saber o idioma ajuda.' },
    { icon: '📔', t: 'Dobrar um ano', s: 'No diário, toque na idade para deixar só a melhor linha daquele ano. Outro toque abre tudo de novo.' },
    { h: 'Da versão 11' },
    { icon: '💬', t: 'Conversar', s: 'Toque em alguém e em Conversar. Uma conversa por ano com cada pessoa muda a relação; o resto é prosa. Promessas, mentiras e segredos voltam.' },
    { icon: '🪁', t: 'Quintal', s: 'Dos 3 aos 11 anos, abra Ações → Quintal para brincar na rua. É opcional, e gude e esconde-esconde têm “Resolver no automático”.' },
    { icon: '🍪', t: 'A turma e a lata', s: 'Em Pessoas, “Minha turma de amigos” mostra o lugar, o código, o que vocês viveram e a lata.' },
    { icon: '🗄️', t: 'A gaveta do trabalho', s: 'Carreira → Mais na firma → a sua gaveta: toque em cada objeto para lembrar de onde ele veio. Em Ficha → Metas do ano, se esforçar aumenta a chance de dar certo.' },
    { icon: '👵', t: 'Depois dos 65', s: 'Ações → Melhor idade tem ideias para começar, os netos e uma lista do que ficou para depois. Para ensinar uma coisa a um neto, abra Pessoas e toque nele.' },
    { icon: '📮', t: 'Viajar e cartões-postais', s: 'Em Ações › Diversão › Viajar, escolha o lugar e quem vai. Toque no cartão para virar, mande para alguém e veja todos no mural.' },
    { icon: '🕹️', t: 'Fliperama do Bairro', s: 'Em Ações → Diversão, a partir dos 6 anos: seis jogos de um dedo só, com recordes que passam de geração em geração.' },
    { icon: '📱', t: 'Passa o celular', s: 'Para jogar em dupla: Vidas prontas, Passa o celular. Dura uns 30 minutos, dá para parar e continuar, e não mexe na sua vida salva.' },
    { icon: '🏗️', t: 'Dinheiro que vira lugar', s: 'Com dinheiro de sobra, em Bens: escolha uma obra por ano e o nome da placa. O herdeiro herda.' },
    { icon: '🔁', t: 'Cada vida é nova', s: 'O que você viu nas últimas vidas aparece menos na próxima. Os grandes momentos voltam, quase sempre com outra cena.' },
    { h: 'Da versão 10' },
    { icon: '⚽', t: 'Futebol', s: 'Faça a peneira entre 10 e 17 anos, em Carreira. Depois jogue a temporada por lá ou só passe o ano, que ela se resolve sozinha.' },
    { icon: '🏅', t: 'Atleta', s: 'Carreira → Atleta: escolha um esporte, treine todo ano e chegue forte ao ano da seletiva, que vem de quatro em quatro.' },
    { icon: '🪟', t: 'A janela da vida', s: 'A faixa no topo mostra onde você mora neste ano. Toque nas coisas e nas pessoas; para esconder, use a setinha ou Ajustes.' },
    { icon: '🎤', t: 'Música', s: 'Carreira → Música: componha, lance e ouça. Treine Canto em Ações → Hobbies para gravar mais afinado.' },
    { icon: '🎬', t: 'Atuação', s: 'Escolha um roteiro e faça o teste. Cada direção gosta de um jeito, e o caderninho lembra qual. Todo trabalho vira cartaz na sua parede.' },
    { icon: '🗳️', t: 'Política', s: 'Carreira → Política: entre num partido e, em ano de eleição, lance a candidatura. Eleito, abra Ações → Gabinete: o que você não decidir, a equipe decide.' },
    { icon: '🏪', t: 'Meu negócio', s: 'Carreira → Começar algo novo → Empreender: desenhe a loja, resolva 2 ou 3 casos por ano e combine quem fica com a chave.' },
    { icon: '🧰', t: 'Um dia de serviço', s: 'Em Carreira: um caso por ano, com decisões da sua profissão. Quem passar por você fica em Gente do serviço e pode reaparecer anos depois, até na sua aposentadoria.' },
    { icon: '🎭', t: 'Escola de samba', s: 'Ações → Experimentar algo novo: entre em uma das seis, escolha o enredo, resolva dois problemas do barracão e desfile. Se você não abrir a tela, a escola desfila do mesmo jeito.' },
    { icon: '🪞', t: 'Espelho', s: 'Toque no seu avatar na Ficha. Prender o cabelo e trocar de roupa é de graça; corte e tinta são no salão, e corte errado só sai no ano que vem.' },
    { icon: '🌳', t: 'Árvore da família', s: 'Em Pessoas: toque em alguém para ver a história, abra a caixa de fotos uma vez por ano e marque um encontrão a cada quatro.' },
    { icon: '🔎', t: 'O mistério da sua vida', s: 'Quando algo estranho acontecer na rua, abra Ações e toque no mistério. Toque num bilhete e depois nas fotos de quem combina. Se ninguém combinar, desconfie de você.' },
    { icon: '🌙', t: 'Encontros', s: 'Em Pessoas: conheça alguém e jogue o encontro em um minuto. As pistas estão no que a pessoa faz, e "Resolver no automático" joga por você.' },
    { icon: '🐔', t: 'Sítio', s: 'Em Bens: toque num canteiro para plantar ou siga o palpite do vizinho. Árvores demoram anos e ficam para os herdeiros.' },
    { icon: '🛋️', t: 'Sua casa por dentro', s: 'Em Bens → Minha casa (ou Seu quarto): toque nos objetos para ouvir a história, troque as peças em Decorar e abra Década a década para ver a vida inteira.' },
    { icon: '⚖️', t: 'Tribunal e recomeço', s: 'Preso? Ações → A cela: escolha uma rotina para sair antes, ouça os colegas e escreva a sua lista. Depois de solto, Ações → Recomeço.' },
    { icon: '🚀', t: 'O mundo de hoje', s: 'Em Ações, ou tocando na faixa de notícias: leia o jornal, veja o que mudou desde que você nasceu e decida se adota ou resiste a cada novidade.' },
    { icon: '🧪', t: 'Laboratório', s: 'Em Ações, a partir dos 12 anos (até os 17, chama Mesa de invenções): gire os três rolos, escolha onde trabalhar e acompanhe por alguns anos. As folhas ficam em Patentes, no seu perfil.' },
    { icon: '✨', t: 'Álbum de lendas', s: 'Momentos raros, no menu inicial ou em Ficha → Lembranças. Toque numa figurinha que falta para ler a pista; ela clareia a cada vida.' },
    { icon: '🎬', t: 'Vidas prontas', s: 'Na tela inicial: escolha um começo já montado. Na vida, toque na etiqueta amarela para ver as ações e as três estrelas dele.' },
    { icon: '🎞️', t: 'O filme da sua vida', s: 'Aparece quando a vida acaba, na sua Ficha a partir dos 80 e em Suas vidas. Toque à direita para avançar, à esquerda para voltar.' },
    { icon: '📓', t: 'Várias carreiras e o caderno', s: 'Com três compromissos de carreira no mesmo ano, você ganha quem cuide da agenda. Em Carreira, no caderno dessa pessoa, dá para refazer uma falta por ano, gastar com o que importa ou tirar um ano sem nada.' },
    { icon: '🧭', t: 'Menus mais curtos', s: 'A linha do diário com borda tracejada é um convite: toque para abrir uma coisa que você ainda não conhece. Se não quiser, é só seguir a vida.' },
    { icon: '🐕', t: 'Ser caramelo', s: 'Na tela inicial, em Ser outra coisa: o botão vermelho passa uma estação; em Faro dá para fazer até duas coisas antes de ela virar. As suas vidas de gente não mudam.' },
    { h: 'Das versões anteriores' },
    { icon: '🔎', t: 'Buscar', s: 'Em Ações, no menu ☰ ou na lupa do alto: escreva o que quer fazer ou o nome de alguém. Se ainda não der, ela diz por quê.' },
    { icon: '📌', t: 'Pra resolver', s: 'No topo de Ações: o que está pendente neste ano.' },
    { icon: '📖', t: 'Diário', s: 'O mais importante do ano vem primeiro. Em Ajustes você escolhe Enxuto ou Completo.' },
    { icon: '🥊', t: 'O rival da sua vida', s: 'Em muitas vidas, alguém cruza o seu caminho por um motivo bobo. Veja o Placar da vida no perfil, em Pessoas.' },
    { icon: '📺', t: 'Bobo Brother Brasil', s: 'Em Carreira, dos 18 aos 55 anos. A ficha de cada participante diz como a pessoa vota. O ano só vira quando a temporada acaba.' },
    { icon: '🎮', t: 'Minijogos na vida', s: 'Baliza, bolo, pipa, mudança e golpes. Dá pra pular um a um ou desligar em Ajustes.' },
    { icon: '👵', t: 'Meus pais', s: 'Em Pessoas: cuidar dos pais quando envelhecem, com os irmãos.' },
    { icon: '🎉', t: 'Minha festa', s: 'Em Ações, nos aniversários redondos: escolha a festa e veja quem vem.' },
    { icon: '📖', t: 'Escrever', s: 'Em Ações: comece um livro, publique e acompanhe a estante.' },
    { icon: '🤝', t: 'Voluntariado', s: 'Em Ações: escolha uma causa, doe sangue e cadastre-se como doador de medula.' },
    { icon: '⚽', t: 'Meu time', s: 'Em Ações: seu time do coração, estádio, camisa, sócio-torcedor e o clássico.' },
    { icon: '👯', t: 'Minha turma de amigos', s: 'Em Pessoas: a turma, o grupo no zap, churrasco, padrinhos e reencontros.' },
    { icon: '🧁', t: 'Meu MEI', s: 'Em Carreira, a partir dos 18: toque em Abrir MEI, pague o DAS e cuide do teto.' },
    { icon: '🏠', t: 'Casa própria', s: 'Em Bens: visite imóveis, financie com FGTS e acompanhe o saldo devedor.' },
    { icon: '🤰', t: 'Bebê a caminho', s: 'Em Pessoas, durante a gravidez: pré-natal, ultrassom, chá revelação, enxoval e nome. A adoção tem fila.' },
    { icon: '💑', t: 'Nossa história', s: 'No perfil do par: datas do casal, bodas, apelidos e as ações da vida a dois.' },
    { icon: '🗳️', t: 'Cidadania', s: 'Em Ações: título de eleitor, votar, justificar, mesário e júri.' },
    { icon: '🍲', t: 'Cozinha', s: 'Em Ações: receitas de família, marmita, bolo pra vender e o prato assinatura.' },
    { icon: '🍼', t: 'Livro do bebê', s: 'Na Ficha: primeira palavra, primeiros passos, o bichinho de pelúcia e o amigo imaginário.' },
    { icon: '🦷', t: 'Minha saúde', s: 'Em Ações → Saúde: plano ou SUS, dentista, oculista, check-up e remédios.' },
    { icon: '📄', t: 'Meu emprego', s: 'Na Carreira: processo seletivo, férias, FGTS, seguro-desemprego, CLT ou PJ.' },
    { icon: '💳', t: 'Minhas finanças', s: 'No Banco: cartão de crédito, Imposto de Renda, previdência e golpes.' },
    { icon: '📋', t: 'Boletim e Minha turma', s: 'Na Carreira, durante a escola: notas por matéria, recuperação, professores marcantes, colegas e grêmio.' },
    { icon: '🎓', t: 'Minha faculdade', s: 'Na Carreira, durante a faculdade ou a pós: CR, estágio, iniciação científica, TCC e defesa.' },
    { icon: '🗣️', t: 'Cursos', s: 'Em Ações: idiomas, profissionalizantes, cursinho pra concurso e cursos da terceira idade.' },
    { icon: '🚗', t: 'Minha carteira', s: 'Em Bens: autoescola, pontos, multas e renovação.' },
    { icon: '🏙️', t: 'Cidades', s: 'Em Minha casa: mude de cidade. Na Ficha: a sua cidade, a natal e onde já morou.' },
    { icon: '📸', t: 'Álbum de fotos', s: 'Na sua Ficha: fotos tiradas sozinhas nos grandes momentos da vida. Os herdeiros recebem o álbum da família.' },
    { icon: '🔮', t: 'Destino', s: 'A vidente da quermesse, a cápsula do tempo da escola e o apelido. O placar da vidente sai no fim da vida.' },
    { icon: '👨‍👧', t: 'Filhos que crescem', s: 'Seus filhos fazem ENEM, se formam, arrumam emprego, casam e te dão netos. Você decide se paga cursinho e faculdade.' },
    { icon: '👵', t: 'Melhor idade', s: 'Em Ações (60+): hidroginástica, dominó, coral, baile, excursão e a turma da praça.' },
    { icon: '🎖️', t: 'Carreira militar', s: 'Em Carreira → Forças Armadas (17+): concurso para sargento ou oficial, postos com os nomes de cada força e reserva remunerada.' },
    { icon: '🏡', t: 'Minha casa', s: 'Em Bens (18+): onde você mora, astral da casa, reformas, festas e o vizinho.' },
    { icon: '🏺', t: 'Relíquias de família', s: 'Objetos que passam de geração em geração e ganham história. Veja em Ficha → Lembranças e escolha para quem deixar.' },
    { icon: '⚱️', t: 'O velório', s: 'Na tela de morte: quem foi se despedir, o discurso, o testamento e o epitáfio que você escolheu (ficha, a partir dos 60).' },
    { icon: '🏅', t: 'Competições', s: 'Em Ações → Hobbies: torneios do bairro ao Mundial, por categoria de idade. Os troféus vão para a estante.' },
    { icon: '🧬', t: 'Personalidade que muda', s: 'Seus traços mudam com o que você faz: quem estuda ganha disciplina, quem viaja pega gosto pela aventura. Veja a jornada em Ficha → Sua personalidade.' },
    { icon: '🎆', t: 'Metas de Ano-Novo', s: 'De vez em quando, escolha uma meta para o ano. Cumprir dá bônus; falhar dá piada.' },
    { icon: '👑', t: 'Nascer na realeza', s: 'Na criação, escolha o modo de vida da realeza no Reino da Bobônia: coroação, decretos e revoluções.' },
    { icon: '💬', t: 'ZapZap', s: 'Em Ações: os grupos da família, amigos e trabalho reagem a tudo que acontece na sua vida.' },
    { icon: '📹', t: 'BoboTube, espião e astronauta', s: 'Novas carreiras especiais na aba Carreira. Para virar agente secreto, espere o convite certo…' },
    { icon: '💼', t: 'O Grande Golpe', s: 'Em Ações → Crimes: monte a equipe, escolha o plano e tente o golpe do século.' },
    { icon: '🕹️', t: 'Fliperama e minijogos', s: 'Em Ações → Diversão: fliperama, pescaria, kart, dardos e recordes.' },
    { icon: '📅', t: 'Vida do dia', s: 'Na tela inicial: todo mundo nasce com o mesmo personagem e a mesma meta no dia.' },
    { icon: '📰', t: 'Jornal e cartão da vida', s: 'Na morte, sua vida vira manchete e dá para baixar um cartão para compartilhar.' },
    { h: 'Dicas' },
    { icon: '🌠', t: 'Sonho de vida', s: 'Aos 14 você escolhe um sonho. Realizá-lo dá um baita bônus e aparece no seu túmulo.' },
    { icon: '📝', t: 'ENEM e concursos', s: 'Provas são quizzes de verdade. Acertar garante faculdade federal e cargos públicos estáveis.' },
    { icon: '🎯', t: 'Desafios', s: 'Na criação da vida, escolha um desafio (ex.: presidente antes dos 50) para uma meta extra.' },
    { icon: '🧬', t: 'Traços', s: 'Cada pessoa nasce com 2 traços (sortudo, gênio, preguiçoso...) que mudam bastante o jogo.' },
    { icon: '✨', t: 'IA', s: 'Em Ajustes, ligue os eventos criados por IA para situações únicas na sua vida. No túmulo, peça uma biografia.' },
    { icon: '🤡', t: 'Segredo', s: 'Experimente batizar alguém com o nome do jogo...' }
  ]
});

// ---------- painéis laterais (telas largas) ----------
const larga = typeof window.matchMedia === 'function' ? window.matchMedia('(min-width:1180px)') : null; // perguntar a largura da janela refazia a página no meio do ano
UI.renderSides = () => {
  if (larga ? !larga.matches : window.innerWidth < 1180) return;
  const G = B.G; if (!G) return;
  const me = G.me;
  $('sideL').innerHTML = `<div class="brand">Bobo<span>Life</span></div>
  <div class="panel"><h4>${esc(B.name(me))} <small>${B.anos(me.age)}</small></h4>
  ${me.traits.map(t => `<span class="trait">${B.TRAITS[t].icon} ${esc(B.traitName(t))}</span>`).join('')}
  <div class="kv"><span>Patrimônio</span><b>${B.fmt(B.netWorth())}</b></div><div class="kv"><span>Signo</span><b>${me.sign[1]} ${me.sign[0]}</b></div><div class="kv"><span>Onde</span><b>${B.COUNTRIES[G.country].flag} ${esc(G.city)}</b></div><div class="kv"><span>Ano</span><b>${G.year}</b></div><div class="kv"><span>Escolaridade</span><b>${B.eduLabel(G)}</b></div>${G.fame ? `<div class="kv"><span>Fama</span><b>${G.fame}%</b></div>` : ''}</div>
  <div class="panel"><h4>Sua vida em gráfico</h4><div class="chart">${UI.chart(G.hist, [{ name: 'Felicidade', c: '#ffc83d', get: h => h.hap, min: 0, max: 100 }, { name: 'Saúde', c: '#ff5a4e', get: h => h.hea, min: 0, max: 100 }])}</div><div class="chart">${UI.chart(G.hist, [{ name: 'Patrimônio', c: '#14a39a', get: h => h.nw, fill: 1 }])}</div></div>`;
  const n = Object.keys(B.meta.ach).length, tot = B.sys.ach.ALL.length;
  const ch = G.challenge ? B.sys.ach.CHALLENGES.find(c => c.id === G.challenge) : null;
  $('sideR').innerHTML = `<div class="panel"><h4>Momentos <small>${G.moments.length}</small></h4><div class="moments">${G.moments.slice(-10).reverse().map(m => `<div><b>${m.age}a</b><span>${m.icon} ${esc(m.t)}</span></div>`).join('')}</div></div>
  <div class="panel"><h4>Conquistas <small>${n}/${tot}</small></h4><div class="achbar"><i style="width:${n / tot * 100}%"></i></div>${(G.achLife || []).slice(-4).map(id => { const a = B.sys.ach.ALL.find(x => x.id === id); return a ? `<div class="kv"><span>${a.icon} ${esc(B.gx ? B.gx(a.n) : a.n)}</span><b>nova</b></div>` : ''; }).join('')}</div>
  ${ch ? `<div class="panel"><h4>Desafio</h4><p style="margin:0;font-weight:800">${ch.icon} ${esc(ch.n)} ${G.flags.challengeDone ? '✅' : ''}</p></div>` : ''}
  ${G.news ? `<div class="panel"><h4>Jornal de ${G.news.year}</h4><p style="margin:0">📰 ${esc(G.news.t)}</p></div>` : ''}`;
};
})();
