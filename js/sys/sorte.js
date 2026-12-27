/* BoboLife — Ser a sorte (lk_), 4 de 4: o motor e as telas. DEPOIS de outra.js (a porta "Ser outra coisa").
   B.meta.lk = { cur: a partida em andamento em TEXTO | '', n: fichas fechadas, fi: finais vistos ('dirce.m,nelson.t'), cv: conversas com o Azar, s7: a sétima ficha já caiu, fe: o expediente já fechou, ul: vidas suas já usadas }
   Nada aqui toca em B.G nem no save da vida. Com "menos movimento" ou teclado, a cena só passa no botão. */
'use strict';
(function () {
const B = window.B, LK = B && B.sys && B.sys.sorte; if (!LK || !LK.X || !LK.A || !LK.X.CONV) return;
const { X, A } = LK, $ = id => document.getElementById(id), esc = s => B.esc(String(s)), lista = s => String(s || '').split(',').filter(Boolean), junta = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || '');
const calmo = () => !!(B.conforto && B.conforto.calmo && B.conforto.calmo()), sfx = s => { try { B.sfx(s); } catch (e) { } }, treme = p => { try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }, nota = (l, v = 0.05) => l.forEach(([f, d, t = 'sine'], i) => { try { B.som.tone(f, d, t, v, i * 0.09); } catch (e) { } });
const SETE = 7, IDS = Object.keys(X.P), CH = { m: 'Melhor que o desejo', d: 'Como queria', t: 'Por outro caminho', x: 'Relatório' };

// ===== ESTADO
const st = () => { const m = B.meta && B.meta.lk; return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; };
const casa = () => (st() === B.meta.lk ? B.meta.lk : (B.meta.lk = { cur: '', n: 0, fi: '', cv: 0, ul: '' }));
const grava = ja => { B.store.set('bobolife.meta.v1', B.meta); if (B.cloud && B.cloud.schedule) B.cloud.schedule(ja ? 1 : 8000); };
// J = { p ficha, i parada, c cena, m { marca: nº do elo }, v [[elo, ano, e empurrão | a Azar | c a vida | m mérito, desenho, objeto]], e empurrões, t tocados na cena, f cena | passou | fim, z final, L a vida sua }
let J = null;
const le = s => { try { const o = JSON.parse(s); return o.m && Array.isArray(o.v) && Array.isArray(o.t) && (X.P[o.p] || (o.p === 'eu' && Array.isArray(o.L.M))) && (o.f === 'fim' ? ficha(o).f[o.z] : cenaDe(o)) ? o : null; } catch (e) { return null; } };
const guarda = () => { casa().cur = J ? JSON.stringify(J) : ''; grava(); };
LK.cur = () => { const s = st().cur; return s ? le(s) : null; };

// ===== O MOTOR (sem tela: o teste joga por aqui)
const vale = (c, m) => !c || c.split(';').some(g => g.split(',').every(k => (k[0] === '!' ? m[k.slice(1)] === undefined : m[k] !== undefined)));
// {?condição:sim|não}, um dentro do outro se precisar
const fmt = (s, m) => { let i; while ((i = s.indexOf('{?')) >= 0) { let n = 0, j = i, b = -1; for (; j < s.length; j++) { const c = s[j]; if (c === '{') n++; else if (c === '}') { if (!--n) break; } else if (c === '|' && n === 1 && b < 0) b = j; } const d = s.indexOf(':', i); s = s.slice(0, i) + (vale(s.slice(i + 2, d), m) ? s.slice(d + 1, b) : s.slice(b + 1, j)) + s.slice(j + 1); } return s.trim(); };
const MD = {}, ficha = q => (q.p === 'eu' ? MD[q.L.k] || (MD[q.L.k] = daVida(q.L)) : X.P[q.p]);
const parada = (q, i = q.i) => [].concat(ficha(q).c[i] || []), cenaDe = q => parada(q)[q.c], anoDe = (q, s) => ficha(q).y + s.a, idade = s => (s.id != null ? s.id : s.a);
const entra = q => { for (; q.i < ficha(q).c.length; q.i++) { const k = parada(q).findIndex(s => vale(s.se, q.m)); if (k >= 0) { q.c = k; q.t = []; q.f = 'cena'; return true; } } return false; };
const comeca = (p, L) => { const q = { p, i: 0, c: 0, m: {}, v: [], e: L ? 3 : SETE, t: [], f: 'cena', z: 0 }; if (L) q.L = L; entra(q); return q; };
const temMais = q => ficha(q).c.some((l, i) => i > q.i && parada(q, i).some(s => vale(s.se, q.m)));
// o elo antigo que fez esta condição passar
const porque = (q, c, s) => { const g = String(c || '').split(';').find(x => vale(x, q.m)) || ''; return g.split(',').map(x => q.v[q.m[x]]).filter(e => e && e[1] < anoDe(q, s)).pop(); };
const poe = (q, r, y, quem, ic, nome) => { q.v.push([r[3] || '', y, quem, ic, nome]); for (const k of (r[2] || '').split(' ')) if (k && q.m[k] === undefined) q.m[k] = q.v.length - 1; };
const texto = (q, s) => { const v = Array.isArray(s.t) ? s.t.find(x => vale(x[0], q.m)) : ['', s.t]; return { t: fmt(v[1], q.m), de: porque(q, v[0] || s.se, s) }; };
const livre = q => q.e > 0 && !(q.L && q.t.length);
const objetos = (q, s) => s.o.map((o, i) => ({ i, ic: o[0], x: o[1], y: o[2], n: o[3], az: o[6], ja: q.t.includes(i), ok: vale(o[5], q.m) })).filter(o => o.ok);
const toca = (q, s, i) => { const o = s.o[i], r = o[4].find(x => vale(x[0], q.m)), de = porque(q, r[0], s), t = fmt(r[1], q.m); q.e--; q.t.push(i); poe(q, r, anoDe(q, s), 'e', o[0], o[3]); return { t, de }; };
const passa = (q, s) => { const r = (s.z || []).find(x => vale(x[0], q.m)); q.f = 'passou'; if (!r) return null; const de = porque(q, r[0], s), t = fmt(r[1], q.m), az = s.az && r[0].startsWith('!seg'); poe(q, r, anoDe(q, s), az ? 'a' : r[5] || 'c', az ? s.o.find(o => o[6])[0] : r[4] != null ? r[4] : s.o[0][0], ''); return { t, de, az }; };
const segue = q => { q.i++; if (entra(q)) return true; q.i--; q.f = 'fim'; q.z = ficha(q).f.findIndex(f => vale(f.se, q.m)); return false; };
const visto = (p, k) => lista(st().fi).includes(p + '.' + k), quantos = p => ['m', 'd', 't'].filter(k => visto(p, k)).length, feitas = () => IDS.filter(quantos).length, total = () => IDS.reduce((s, p) => s + quantos(p), 0);
const fimDe = q => {
  const f = ficha(q).f[q.z], us = Object.values(q.m), l = [...new Set(f.v ? f.v.split(' ').map(k => q.m[k]) : f.k === 'x' ? q.v.keys() : us)].filter(i => i >= 0 && q.v[i][0]).sort((a, b) => a - b).map(i => q.v[i]), fora = q.v.map((e, i) => [e, us.includes(i)]).filter(([e]) => e[2] === 'e' && !l.includes(e));
  return { k: f.k, ic: f.ic, n: fmt(f.n, q.m), t: f.t.call ? f.t(q) : fmt(f.t, q.m), u: fmt(f.u, q.m), l, nada: fora.filter(x => !x[1]).map(x => x[0][4]), outra: fora.filter(x => x[1]).map(x => x[0][4]) };
};

// ===== A SÉTIMA: uma lápide do jogo vira ficha. Só entram momentos bons, e todos aconteceram mesmo
const RUIM = /faleceu|morr|enterr|vel[óo]rio|luto|despe[dç]|últim[oa] d|perdeu|pres[oa]\b|pris|divorc|separ|diagn|doen|cirurg|hospital|acidente|demiti|fal[iê]n|golpe|trai|joelho|roub|assalt|dívida|fugiu|cadeia|terminou|falou|botão/i, SUA = /loteria|ganhou|achou|encontr|conheceu|namor|casou|casamento|noiv|nasc|adot|salv|sorte|herdou|descobriu|vidente|caramelo|surpresa|milion/i;
const LUG = [[/viaj|viagem|cruzeiro|mundo|avião/i, 'rodoviaria'], [/casou|casamento|bodas|festa|baile|turma|formatura|show|prêmio|troféu|medalha|concurso/i, 'salao'], [/promov|aposent|emprego|empresa|cargo|chefe|livro|eleit|diploma/i, 'escritorio'], [/nasc|adot|família|casa\b|neto|filh|gato|cachorro/i, 'sala']], SOLTO = ['praca', 'ponto', 'capital', 'estrada', 'ponto'];
const vidaSua = () => {
  const ul = lista(st().ul), V = B.sys.vidas, l = (Array.isArray(B.meta.cemetery) ? B.meta.cemetery : []).filter(c => c && c.name && c.av && c.age >= 16 && Array.isArray(c.moments)).map(c => ({ c, k: V && V.marcaL ? V.marcaL(c) : String(c.name + c.died).replace(/[,|]/g, ''), M: c.moments.filter(m => m && m.t && m.age >= 6 && m.t.length < 76 && !RUIM.test(m.t)) })).filter(x => x.M.length > 2);
  const x = l.find(q => !ul.includes(q.k)) || l.sort((a, b) => ul.indexOf(a.k) - ul.indexOf(b.k))[0]; if (!x) return null;
  const c = x.c, r = V && V.vidas ? V.vidas().find(q => q.h === x.k) : null, s = x.M.find(m => SUA.test(m.t)) || x.M[0], av = {}; for (const k of ['skin', 'hair', 'style', 'eye', 'glasses', 'beard', 'freckles', 'tx', 'cs']) if (c.av[k] != null) av[k] = c.av[k];
  return { k: x.k, n: String(c.name).trim().split(/\s+/)[0], g: c.g === 'f' ? 'f' : 'm', y: c.born, m: c.died, i: c.age, av, cid: r && r.cid && r.cid.length && (!r.p || !r.p.length || r.p[0] === 'BR') ? r.cid[0] : '',
    M: x.M.filter(m => m !== s).slice(-4).concat(s).sort((a, b) => a.year - b.year || a.age - b.age).map(m => ({ i: m.age, y: m.year, t: m.t.replace(/“/g, '‘').replace(/”/g, '’'), s: m === s ? 1 : 0 })) };
};
const daVida = L => {
  const Z = X.S7, sd = parseInt(L.k, 36) || L.y, f = L.g === 'f', ks = Object.keys(Z.o), T = (s, m = {}) => s.replace(/\{(\w+)\}/g, (x, k) => ({ n: L.n, o: f ? 'a' : 'o', el: f ? 'ela' : 'ele', i: m.i, y: m.y, m: m.t, cid: L.cid ? ', em ' + L.cid : '' })[k] ?? x);
  const c = L.M.map((m, i) => ({ a: m.y - L.y, id: m.i, l: (LUG.find(q => q[0].test(m.t)) || [0, SOLTO[(sd + i) % 5]])[1], h: 'dtmcn'[(sd + i * 2) % 5], t: (i ? '' : T(Z.nasce, L) + ' ') + T(m.s ? Z.sua : Z.antes[(sd + i) % 3], m),
    o: (m.s ? [1] : [0, 1]).map(j => { const k = ks[(sd + i * 2 + j) % ks.length], b = Z.o[k]; return [k, [80, 236][j], [300, 190][j], b[0], [['', T(b[1], m) + ' E aí está, na ficha: ' + m.t + '.', 's' + i, m.t]]]; }), z: [['!s' + i, m.s ? Z.jaera : T(Z.merito[(sd + i) % 3], m), 'k' + i, m.t, '', m.s ? 'e' : 'm']] }));
  return { n: L.n, g: L.g, y: L.y, av: L.av, sua: 1, c, f: [{ k: 'x', ic: '🖋️', n: Z.n, u: Z.u[sd % 3], t: q => { const s = q.v.filter(x => x[2] === 'e').length, k = q.v.length - s, N = n => ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco'][n] + (n < 2 ? ' foi ' : ' foram '); return T(Z.fim, { y: L.m, i: L.i }) + ' ' + T(Z.p.replace('{a}', N(s)).replace('{b}', N(k))); } }] };
};
LK._ = { IDS, comeca, cenaDe, texto, objetos, livre, toca, passa, segue, fimDe, vidaSua, ficha, vale, fmt };

// ===== O PALCO
let tok = 0, viva = false, tela = '', tecla = false, RL = null;
const poeH = (id, s) => { $(id).innerHTML = s; }, clica = (id, fn) => { $(id).onclick = () => { sfx('tap'); fn(); }; };
const pessoa = (F, i) => ({ id: 'lk' + F.n, first: F.n, g: F.g, age: i, av: F.av, alive: true, bond: 80 });
const PAR = /^(Mãe|Avó|Irmã|Clara)$/, outro = (F, [n, g, i, x, c]) => { let h = 0; for (const q of n) h = (h * 31 + q.charCodeAt(0)) >>> 0; const p = PAR.test(n); return [{ id: 'lkw' + n, first: n, g, age: i, alive: true, bond: 80, av: { skin: p ? F.av.skin : h % 6, hair: p ? F.av.hair : (h >> 3) % 4, style: (h >> 5) % (g === 'm' ? 3 : 6), eye: (h >> 8) % 4, beard: g === 'm' && i > 25 && !!(h & 4), glasses: !!(h & 32), cs: h % 97 } }, x, c ? { c } : {}]; };
const quadro = (q, s, o = {}) => { const F = ficha(q), w = (s.w || []).filter(x => vale(x[5], q.m)), m = {}; for (const k in q.m) m[k] = 1; return A.cena({ l: s.l, k: s.h, y: anoDe(q, s), o: s.o[0][0], m, sd: q.p, chove: o.chove, az: s.az, g: [[pessoa(F, idade(s)), w.length || s.az ? 140 : 156, { m: o.m || 'feliz' }]].concat(w.map(x => outro(F, x))) }); };
const topo = (y, i) => { const F = ficha(J), e = $('lkEmp'); poeH('lkAno', `<b>${y}</b>${esc(F.n)}, ${i} ${i === 1 ? 'ano' : 'anos'}`); e.setAttribute('aria-label', J.e === 1 ? 'Resta 1 empurrão' : `Restam ${J.e} empurrões`); e.innerHTML = Array.from({ length: F.sua ? 3 : SETE }, (_, k) => `<i class="${k < J.e ? '' : 'foi'}">🍀</i>`).join(''); poeH('lkQuer', F.sua ? 'uma vida que foi sua' : 'quer ' + esc(F.q)); };
// o desenho cobre o palco encostado embaixo (slice): os botões seguem a mesma conta
const mede = () => { const p = $('lkPalco'), w = p.clientWidth, h = p.clientHeight, k = Math.max(w / 320, h / 400); p.querySelectorAll('.lk-o').forEach(b => { b.style.left = Math.max(50, Math.min(w - 50, w / 2 + (b.dataset.x - 160) * k)) + 'px'; b.style.top = Math.max(96, Math.min(h - 84, h + (b.dataset.y - 400) * k)) + 'px'; }); };
const sobra = () => { const e = $('lkTxt'); e.classList.toggle('mais', e.scrollHeight - e.clientHeight - e.scrollTop > 9); };
const eti = de => (de ? `<p class="lk-de">Desde ${de[1]}: ${esc(de[0])}</p>` : '');
const diz = (h, junto) => { const e = $('lkTxt'); if (junto) { e.insertAdjacentHTML('beforeend', h); e.scrollTop = e.lastElementChild.offsetTop - 4; } else { e.innerHTML = h; e.scrollTop = 0; } setTimeout(sobra, 60); };
const botoes = l => { const e = $('lkBts'), t0 = performance.now(); e.innerHTML = l.map(b => `<button class="btn ${b[2] || ''}">${b[0]}</button>`).join(''); e.querySelectorAll('button').forEach((x, i) => { x.onclick = () => { if (performance.now() - t0 < 240) return; sfx('tap'); l[i][1](); }; if (tecla && !i) x.focus({ preventScroll: true }); }); };
const folhaH = (h, cl = '') => { const e = $('lkEsc'); e.innerHTML = h; e.hidden = !h; e.className = 'lk-esc ' + cl; e.scrollTop = 0; $('lkJogo').style.visibility = h ? 'hidden' : ''; };

// ===== O TEMPO: um sol que atravessa a beira do palco. Encostar no texto segura
const letra = () => (+B.meta.settings.texto > 1 ? 1.35 : 1), ler = t => 2600 + t.length * 58;
const para = () => { if (RL) clearInterval(RL.id); RL = null; }, mais = ms => { if (RL) { RL.r = Math.max(RL.r, ms * letra()); RL.t = Math.max(RL.t, RL.r); } }, segura = () => { if (RL) { RL.on = false; $('lkSol').classList.add('pausa'); } };
const relogio = (ms, fim) => { para(); const e = $('lkSol'); e.hidden = calmo() || tecla; e.classList.remove('pausa'); if (e.hidden) return; ms *= letra(); RL = { r: ms, t: ms, on: true, id: setInterval(() => { if (!RL.on || document.hidden || !viva) return; RL.r -= 100; e.firstChild.style.left = Math.min(100, (1 - RL.r / RL.t) * 100) + '%'; if (RL.r <= 0) { para(); fim(); } }, 100) }; };

// ===== UMA CENA
const mostra = () => {
  ++tok; tela = 'cena'; const s = cenaDe(J), x = texto(J, s), p = $('lkPalco'), l = objetos(J, s); guarda(); folhaH(''); poeH('lkS', quadro(J, s)); p.dataset.fx = ''; p.classList.remove('vem'); void p.offsetWidth; p.classList.add('vem'); topo(anoDe(J, s), idade(s));
  poeH('lkO', l.map(o => `<button class="lk-o${o.az ? ' az' : ''}${o.ja ? ' ja' : ''}" data-i="${o.i}" data-x="${o.x}" data-y="${o.y}"${o.ja || !livre(J) ? ' disabled' : ''}>${A.ico(o.ic)}<span>${esc(o.n)}</span></button>`).join('')); $('lkO').className = livre(J) ? '' : 'sem'; $('lkO').querySelectorAll('button').forEach(b => { b.onclick = () => empurra(s, +b.dataset.i, b); }); mede(); diz(eti(x.de) + `<p>${esc(x.t)}</p>`);
  botoes([[J.t.length ? 'Seguir' : 'Deixar passar', () => fecha(s)]]); relogio(ler(x.t) + 3800 + l.length * 1700, () => fecha(s)); if (!J.t.length) nota([[392, 0.12], [494, 0.14]], 0.025);
};
const FX = { lampada: 'escuro', vento: 'vento', janela: 'vento', jornal: 'vento', papel: 'vento' };
const empurra = (s, i, b) => {
  if (tela !== 'cena' || !livre(J) || J.t.includes(i)) return; const o = s.o[i], r = toca(J, s, i), p = $('lkPalco'); guarda(); nota(o[6] ? [[330, 0.12], [247, 0.2]] : [[659, 0.08], [880, 0.1], [1175, 0.18]]); treme(14);
  poeH('lkS', quadro(J, s, { m: 'riso' })); p.dataset.fx = ''; void p.offsetWidth; p.dataset.fx = FX[o[0]] || ''; b.classList.add('ja', 'pula'); b.disabled = true; topo(anoDe(J, s), idade(s));
  if (!livre(J)) { $('lkO').className = 'sem'; p.querySelectorAll('.lk-o').forEach(q => { q.disabled = true; }); }
  diz(`<div class="lk-r">${eti(r.de)}<p>${esc(r.t)}</p>${J.e < 1 && temMais(J) ? `<p class="lk-fimE">Acabaram os empurrões. Daqui em diante é com ${esc(ficha(J).n)}.</p>` : ''}</div>`, true);
  $('lkBts').firstChild.textContent = 'Seguir'; if (tecla) $('lkBts').firstChild.focus({ preventScroll: true }); mais(ler(r.t) + (livre(J) && objetos(J, s).some(q => !q.ja) ? 2600 : 0));
};
const fecha = s => {
  if (tela !== 'cena') return; ++tok; tela = 'passou'; para(); const r = passa(J, s); if (!r) return anda(); guarda(); poeH('lkO', ''); poeH('lkS', quadro(J, s, { chove: r.az && s.o.some(o => o[6] && o[0] === 'nuvem'), m: r.az ? 'neutro' : 'feliz' })); if (r.az) { nota([[220, 0.16, 'triangle'], [165, 0.3, 'triangle']]); treme([10, 40, 10]); }
  diz((r.az ? '<p class="lk-de az">Serviço do Azar</p>' : eti(r.de)) + `<p>${esc(r.t)}</p>`); botoes([['Seguir', anda]]); relogio(ler(r.t) + 1500, anda);
};
// os anos correm até a próxima cena
const anda = async () => {
  if (tela === 'anda') return; const k = ++tok; tela = 'anda'; para(); const s0 = cenaDe(J), de = anoDe(J, s0); $('lkSol').hidden = true; botoes([]); poeH('lkO', ''); if (!segue(J)) return fim(); guarda();
  const ate = anoDe(J, cenaDe(J)), n = calmo() ? 0 : Math.min(9, ate - de), p = $('lkPalco'); p.classList.add('corre'); for (let j = 1; j < n; j++) { const y = Math.round(de + (ate - de) * j / n); topo(y, idade(s0) + y - de); nota([[300 + j * 26, 0.05]], 0.018); await new Promise(r => setTimeout(r, 90)); if (k !== tok || !viva) return; } p.classList.remove('corre'); mostra();
};

// ===== O RELATÓRIO: a corrente é uma linha só, com um elo de cada lado
const trilha = (n, x1, x2, y0, ps) => { let d = `M${x1} ${y0}`; for (let i = 1; i < n; i++) { const a = i % 2 ? x1 : x2, b = i % 2 ? x2 : x1, y = y0 + i * ps; d += `C${a} ${y - ps * 0.42} ${b} ${y - ps * 0.58} ${b} ${y}`; } return d; };
const elos = (q, f) => f.l.map(e => ({ t: e[0][0].toUpperCase() + e[0].slice(1), y: e[1], k: e[2], ic: e[3], s: e[2] === 'a' ? 'serviço do Azar' : e[2] === 'm' ? 'mérito' : e[2] === 'e' && q.L ? e[4] || 'já estava dado' : '' })).concat({ t: f.n, y: q.L ? q.L.m : anoDe(q, cenaDe(q)), k: 'z', em: f.ic });
const quadroFim = () => quadro(J, Object.assign({}, cenaDe(J), { az: 0 }), { m: 'riso' });
const fim = () => {
  ++tok; tela = 'fim'; const m = casa(), f = fimDe(J), F = ficha(J); if (!J.fe) { J.fe = 1; m.n = (m.n || 0) + 1; if (!visto(J.p, f.k)) m.fi = lista(m.fi).concat(J.p + '.' + f.k).join(','); if (J.L) m.ul = lista(m.ul).filter(x => x !== J.L.k).concat(J.L.k).slice(-8).join(','); } guarda(); sfx('ach'); diz('');
  const l = elos(J, f), n = l.length, ps = Math.round(Math.max(66, Math.min(88, 520 / n)) * (letra() > 1 ? 1.3 : 1)), h = ps * (n - 1) + 72;
  folhaH(`<svg viewBox="0 120 320 262" class="lk-qf" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${quadroFim()}</svg><div class="lk-pap"><p class="lk-tag ${f.k}">${CH[f.k]}</p><h2>${esc(f.n)}</h2><p>${esc(f.t)}</p>
    <div class="lk-cor" style="height:${h}px" role="list" aria-label="A corrente"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${trilha(n, 11, 89, 36, ps)}" fill="none" stroke="#e0a92e" stroke-width="4"/></svg>${l.map((e, i) => `<div role="listitem" class="lk-elo ${e.k}${i % 2 ? ' r' : ''}" style="top:${36 + i * ps}px"><i>${e.em || (e.ic ? A.ico(e.ic) : '✋')}</i><span><small>${e.y}${e.s ? ' · ' + esc(e.s) : ''}</small>${esc(e.t)}</span></div>`).join('')}</div>
    ${[f.nada[0] && `Não deu em nada: ${junta(f.nada)}.`, f.outra[0] && `Deu em outra coisa: ${junta(f.outra)}.`, J.e === SETE && 'Você não encostou em nada. A vida passou assim mesmo.'].filter(Boolean).map(x => `<p class="lk-nada">${esc(x)}</p>`).join('')}<div class="lk-azn"><svg viewBox="-24 -156 48 62" aria-hidden="true">${A.azar(0, 0, 1, { s: 1 })}</svg><p>${esc(f.u)}</p></div></div>
    <div class="lk-fb"><button class="btn primary" id="lkMesa">Fechar a ficha</button><button class="btn" id="lkImg">Guardar a corrente</button></div>`, 'papel');
  clica('lkMesa', () => { m.cur = ''; J = null; grava(true); mesa(); }); clica('lkImg', () => imagem(l, f, F));
};
const pagina = async (l, f, F) => {
  const W = 1080, M = 60, cv = document.createElement('canvas'), x = cv.getContext('2d'), NS = '<svg xmlns="http://www.w3.org/2000/svg" ', fo = (n, p = 600) => { x.font = `${p} ${n}px ${p > 600 ? '' : 'Fredoka, '}Nunito, sans-serif`; }, esc1 = (t, a, b, c = '#2b2230') => { x.fillStyle = c; x.fillText(t, a, b); }, cabe = (t, z, y, c) => { do fo(z -= 2); while (x.measureText(t).width > W - M * 2); esc1(t, M, y, c); };
  const carrega = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }), quebra = (t, w) => t.split(' ').reduce((q, p) => { const a = q[q.length - 1]; if (a && x.measureText(a + ' ' + p).width > w) q.push(p); else q[q.length - 1] = a ? a + ' ' + p : p; return q; }, ['']);
  try { await Promise.all([document.fonts.load('600 40px Fredoka'), document.fonts.load('700 30px Nunito')]); } catch (e) { }
  fo(36, 700); const tx = quebra(f.t, W - M * 2), n = l.length, ps = 176, y0 = 930 + tx.length * 50; cv.width = W; cv.height = y0 + (n - 1) * ps + 150; x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, W, cv.height);
  x.drawImage(await carrega(`${NS}width="1080" height="640" viewBox="0 184 320 190" preserveAspectRatio="xMidYMax slice">${quadroFim()}</svg>`), 0, 0, W, 640); cabe(F.sua ? `${F.n}, ${J.L.y} a ${J.L.m}` : `${F.n}, ${F.y}. Queria ${F.q}.`, 36, 706, '#6d5f50'); cabe(f.n, 66, 780); fo(36, 700); tx.forEach((t, i) => esc1(t, M, 844 + i * 50));
  x.strokeStyle = '#e0a92e'; x.lineWidth = 9; x.stroke(new Path2D(trilha(n, 130, W - 130, y0, ps)));
  for (let i = 0; i < n; i++) { const e = l[i], d = i % 2, cx = d ? W - 130 : 130, cy = y0 + i * ps, a = d ? cx - 88 : cx + 88; x.beginPath(); x.arc(cx, cy, 62, 0, 7); x.fillStyle = e.k === 'a' ? '#dfe2e8' : e.k === 'z' ? '#ffd34a' : '#fff'; x.fill(); x.lineWidth = 7; x.strokeStyle = e.k === 'a' ? '#6c7382' : '#e0a92e'; x.stroke();
    if (e.ic) x.drawImage(await carrega(A.ico(e.ic).replace('<svg ', NS + 'width="88" height="88" ')), cx - 44, cy - 44, 88, 88); else { fo(54, 700); x.textAlign = 'center'; esc1(e.em || '✋', cx, cy + 19); }
    x.textAlign = d ? 'right' : 'left'; fo(28); esc1(e.y + (e.s ? ' · ' + e.s : ''), a, cy - 24, '#6d5f50'); fo(38); quebra(e.t, W - 420).forEach((t, j) => esc1(t, a, cy + 18 + j * 42)); }
  x.textAlign = 'right'; fo(32); esc1(B.MARCA, W - M, cv.height - 34, '#6d5f50'); return cv;
};
const imagem = async (l, f, F) => { const bt = $('lkImg'), t0 = bt.textContent; bt.disabled = true; try { const cv = await pagina(l, f, F), b = await new Promise(r => cv.toBlob(r, 'image/png')); bt.textContent = await B.mandaImg(b, 'bobolife-a-corrente.png', `Fui a sorte de ${F.n}. ${F.g === 'f' ? 'Ela' : 'Ele'} nunca ficou sabendo.`) === 'baixou' ? 'Corrente guardada' : 'Prontinho'; } catch (e) { console.error('lk imagem', e); bt.textContent = 'Não deu para guardar'; } bt.disabled = false; setTimeout(() => { bt.textContent = t0; }, 2600); };

// ===== A REPARTIÇÃO
const conversa = () => { const m = casa(), n = m.cv || 0, k = X.CONV.length; return !m.s7 && feitas() > 1 && vidaSua() ? ['s7', X.CONV7] : !m.fe && feitas() === IDS.length ? ['fe', X.CONVF] : ['cv', X.CONV[n < k ? n : 1 + (n - 1) % (k - 1)]]; };
const mesa = () => {
  ++tok; tela = 'mesa'; para(); J = null; const m = casa(), [qc, C] = conversa(), V = m.s7 || qc === 's7' ? vidaSua() : null;
  const linha = (id, F, i, q, se = '', p = '') => `<button class="lk-f" data-f="${id}"><span class="lk-ro"><svg viewBox="104 194 72 72" aria-hidden="true">${A.gente(pessoa(F, i), 140)}</svg></span><span class="lk-ft"><b>${esc(F.n)}, ${F.y}</b><span>${esc(q)}</span>${p && `<em>Pista: ${esc(p[0].toLowerCase() + p.slice(1))}</em>`}</span><span class="lk-se">${se}</span></button>`;
  const L = IDS.map(p => { const F = X.P[p], f = F.f.find(q => q.p && !visto(p, q.k)); return linha(p, F, 34, 'Quer ' + F.q, ['m', 'd', 't'].map(k => (visto(p, k) ? `<i class="on">${F.f.find(q => q.k === k).ic}</i>` : '<i></i>')).join(''), quantos(p) && f ? f.p : ''); }).join('');
  folhaH(`<svg viewBox="0 52 320 250" class="lk-qf" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${A.mesa({ m: 'fala' })}</svg><div class="lk-mesa"><div class="lk-fala" id="lkFala"><p>${C[0]}</p><div><button data-r="1">${C[1][0]}</button><button data-r="2">${C[2][0]}</button></div></div>${m.n ? '<h3>As fichas de hoje</h3>' : '<p class="lk-reg">Você é a sorte. Cada pessoa tem sete empurrões seus para a vida inteira, e nunca pode ficar sabendo.</p><h3>Escolha uma ficha</h3>'}${V ? linha('eu', V, Math.min(V.i, 40), 'Ficha encerrada. A letra é sua') : ''}${L}${feitas() === IDS.length ? expediente() : ''}</div>`);
  const e = $('lkEsc'); e.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { sfx('tap'); const r = C[b.dataset.r]; if (qc === 'cv') m.cv = (m.cv || 0) + 1; else m[qc] = 1; grava(); poeH('lkFala', `<p class="eu">${r[0]}</p><p>${r[1]}</p>`); }; });
  e.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { sfx('tap'); const p = b.dataset.f; if (qc === 'cv' && $('lkFala').querySelector('button')) m.cv = (m.cv || 0) + 1; if (p === 'eu') m.s7 = 1; J = comeca(p, p === 'eu' ? V : null); mostra(); }; });
};
const expediente = () => { const u = {}; for (const x of lista(casa().fi)) { const [p, k] = x.split('.'); if (X.P[p]) u[p] = X.P[p].f.find(f => f.k === k); } return `<div class="lk-exp"><h3>Relatório do expediente</h3>${IDS.map(p => `<div><b>${X.P[p].n}</b> ${esc(fmt(u[p].n, {}))}</div>`).join('')}<p>${total()} de ${IDS.length * 3} finais. Reclamações recebidas: nenhuma. Agradecimentos: também nenhum, que é sinal de serviço bem feito.</p></div>`; };

// ===== ENTRAR E SAIR
const retoma = () => { if (J.f === 'fim' || (J.f === 'passou' && !segue(J))) return fim(); tela = 'entre'; const z = cenaDe(J); poeH('lkS', quadro(J, z)); poeH('lkO', ''); topo(anoDe(J, z), idade(z)); $('lkSol').hidden = true; diz(`<p>Você parou aqui. ${esc(ficha(J).n)} não percebeu nada.</p>`); botoes([['Continuar', mostra, 'primary'], ['Devolver esta ficha', () => { casa().cur = ''; grava(true); mesa(); }, 'ghost']]); };
const secao = () => {
  if ($('scr-lk')) return; const s = document.createElement('section'); s.id = 'scr-lk'; s.className = 'scr';
  s.innerHTML = '<div class="lk-jogo" id="lkJogo"><div class="lk-palco" id="lkPalco"><svg viewBox="0 0 320 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g id="lkS"></g></svg><div class="lk-veu"></div><div id="lkO"></div><div class="lk-topo"><div id="lkAno"></div><p id="lkQuer"></p><div id="lkEmp" role="img"></div></div></div><div class="lk-sol" id="lkSol"><i></i></div><div class="lk-pan"><div id="lkTxt" aria-live="polite"></div><div class="lk-bts" id="lkBts"></div></div></div><div class="lk-esc" id="lkEsc" hidden></div><button class="lk-sai" id="lkSai" aria-label="Voltar para a tela inicial">‹</button>';
  $('app').insertBefore(s, $('sheet') || null); clica('lkSai', LK.sai); $('lkTxt').onscroll = sobra; $('lkTxt').addEventListener('pointerdown', segura); s.addEventListener('pointerdown', () => { tecla = false; });
  document.addEventListener('keydown', e => { if (!viva) return; if (e.key === 'Escape') { e.stopPropagation(); LK.sai(); } else if (!tecla && /^(Tab|Enter| |Arrow)/.test(e.key)) { tecla = true; para(); $('lkSol').hidden = true; } }); window.addEventListener('resize', () => { if (viva) { mede(); sobra(); } });
};
LK.abre = () => { secao(); if (B.ui.close) B.ui.close(); B.ui.show('lk'); viva = true; ++tok; folhaH(''); diz(''); botoes([]); J = LK.cur(); if (J) retoma(); else mesa(); };
LK.sai = () => { ++tok; para(); viva = false; tela = ''; J = null; folhaH(''); B.screens.title(); };

// ===== A PORTA
const item = { id: 'lk', n: 'Ser a sorte', d: 'Sete empurrões para a vida inteira de uma pessoa que nunca vai saber.', c: '#d6efb8', abre: () => LK.abre(), arte: () => `<svg viewBox="-10 -14 120 120">${A.obj('moeda')}<g transform="translate(62 -10) scale(.5)">${A.obj('vento')}</g></svg>`,
  cur: () => { const c = LK.cur(); return c ? { t: c.f === 'fim' ? 'o relatório de ' + ficha(c).n : `${ficha(c).n}, ${idade(cenaDe(c))} anos` } : null; },
  tem: () => ({ t: total() ? `${total()} de ${IDS.length * 3} finais` : '', o: 'fichas', l: IDS.map(p => { const f = X.P[p].f.find(q => visto(p, q.k)); return [!!f, f ? f.ic : '', X.P[p].n]; }).concat([[visto('eu', 'x'), '🖋️', 'Uma vida sua']]) }) };
if (B.sys.outra && B.sys.outra.L) B.sys.outra.L.push(item);

// ===== NA VIDA COMUM: uma linha, no máximo uma vez, só para quem já fechou uma ficha. A marca é posta na infância; depois a vida não olha mais para o meta
B.on('year', g => { if (g.lk == null && g.me.age < 9 && g.me.age > 4 && st().n) g.lk = 1; });
B.ev({ id: 'lk_linha', min: 12, max: 95, p: 0.02, once: true, cor: 2, dx: 'Uma coincidência', icon: '🍀', cond: g => !!g.lk && !g.prison && !(B.away && B.away()), fx: () => B.pick(X.VIDA) });

B.css(`
/* tamanho de letra sempre em px escrito: o ajuste "Tamanho do texto" não enxerga var() */
#scr-lk{overflow:hidden}
#scr-lk p{text-wrap:pretty}
.lk-sai{position:absolute;left:8px;top:calc(8px + env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;background:#1e1b2ec4;color:#fff;font:600 28px/1 var(--f-t);padding:0 3px 4px 0;z-index:9}
.lk-jogo{flex:1;min-height:0;display:flex;flex-direction:column}
.lk-palco{position:relative;flex:1 1 0;min-height:0;overflow:hidden;background:#6fbfe4}
.lk-palco>svg{position:absolute;inset:0;width:100%;height:100%}
.lk-palco.vem>svg{animation:lkvem .45s ease-out}@keyframes lkvem{from{opacity:.2;transform:scale(1.04)}}
.lk-palco.corre>svg{filter:saturate(.5) brightness(1.12)}
.lk-topo{position:absolute;right:10px;top:calc(8px + env(safe-area-inset-top));max-width:calc(100% - 72px);text-align:right;pointer-events:none;background:#1e1b2ec4;color:#fff;border-radius:14px;padding:5px 11px 6px}
#lkAno{font:600 16px/1.25 var(--f-t)}#lkAno b{font-size:21px;font-variant-numeric:tabular-nums;margin-right:7px}
#lkQuer{margin:1px 0 0;font:600 13.5px/1.25 var(--f-b)}
#lkEmp{display:flex;gap:2px;justify-content:flex-end;margin-top:3px}#lkEmp i{font:14px/18px var(--f-b);transition:opacity .4s}#lkEmp i.foi{opacity:.2}
.lk-o{position:absolute;width:98px;margin:-33px 0 0 -49px;background:none;padding:0;display:flex;flex-direction:column;align-items:center;z-index:2;color:#fff;font:600 13.5px/1.15 var(--f-t)}
.lk-o svg{width:64px;height:64px;padding:7px;box-sizing:border-box;border-radius:50%;background:#fffdf4e8;box-shadow:0 0 0 3px #ffd34a,0 3px 10px #0005;animation:lkbo 2.4s ease-in-out infinite}
@keyframes lkbo{50%{transform:translateY(-4px)}}
.lk-o span{margin-top:3px;background:#1e1b2ed0;border-radius:9px;padding:3px 8px;text-wrap:balance}
.lk-o.az svg{background:#dfe2e8f2;box-shadow:0 0 0 3px #6c7382,0 3px 10px #0005}.lk-o.az span{background:#4a5060ee}
.lk-o.ja{opacity:.82}.lk-o.ja svg{animation:none;box-shadow:0 0 0 3px #ffffffb0}.lk-o.pula svg{animation:lkpu .7s ease-out}@keyframes lkpu{20%{transform:scale(1.35) rotate(-14deg)}50%{transform:scale(.9) rotate(10deg)}}
.sem .lk-o:not(.ja){opacity:.55}.sem .lk-o svg{animation:none}
.lk-veu{position:absolute;inset:0;pointer-events:none;opacity:0;background:#0c1030}[data-fx=escuro] .lk-veu{animation:lkes 1.5s ease-out}@keyframes lkes{8%,60%{opacity:.72}20%{opacity:.1}30%{opacity:.74}}
[data-fx=vento] .lk-veu{background:repeating-linear-gradient(176deg,#0000 0 34px,#fff 35px 38px,#0000 40px 71px);animation:lkve 1.1s ease-in-out}@keyframes lkve{0%{transform:translateX(-30%)}50%{opacity:.6}100%{transform:translateX(30%)}}
.lk-chu{animation:lkch 1s linear infinite}@keyframes lkch{from{transform:translateY(-400px)}}
.lk-sol{height:4px;background:linear-gradient(90deg,#ffd98a,#e8894e 70%,#3a4578);position:relative;flex:none;margin:0 9px;border-radius:2px}.lk-sol i{position:absolute;top:-6px;left:0;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#ffd34a;box-shadow:0 0 0 3px #fff6cc;transition:left .1s linear}.lk-sol.pausa i{background:#fff;box-shadow:0 0 0 3px #8a94a8}
.lk-pan{flex:none;height:clamp(218px,37vh,310px);display:flex;flex-direction:column;gap:9px;padding:14px 16px calc(12px + env(safe-area-inset-bottom))}[data-texto="2"] .lk-pan{height:clamp(256px,40vh,340px)}
#lkTxt{flex:1 1 0;min-height:0;overflow-y:auto;width:100%;max-width:480px;margin:0 auto;position:relative;font:600 17px/1.42 var(--f-b)}
#lkTxt p{margin:0 0 8px}.lk-r{border-top:2px dashed var(--line);padding-top:8px}
#lkTxt.mais{-webkit-mask:linear-gradient(#000 calc(100% - 30px),#0000)}
#lkTxt .lk-de{display:table;font:600 14px/1.3 var(--f-t);background:var(--sun);color:#1e1b2e;border-radius:9px;padding:3px 10px;margin-bottom:6px}#lkTxt .lk-de.az{background:#5a6070;color:#fff}.lk-fimE{color:var(--tx2);font-size:15.5px}
.lk-bts{flex:none;display:flex;flex-direction:column;gap:7px;width:100%;max-width:480px;margin:0 auto;min-height:50px}
.lk-esc{position:absolute;inset:0;overflow-y:auto;background:var(--bg);z-index:5;padding-bottom:calc(20px + env(safe-area-inset-bottom));font:600 17px/1.42 var(--f-b)}.lk-esc[hidden],.lk-sol[hidden]{display:none}
.lk-qf{display:block;width:100%;height:min(34vh,290px)}
.lk-mesa,.lk-pap{max-width:520px;margin:0 auto;padding:0 14px}
.lk-fala{position:relative;background:var(--bg2);border-radius:16px;padding:12px 14px;margin:-22px 0 12px;box-shadow:0 2px 10px #0002}.lk-fala:before{content:"";position:absolute;right:22%;top:-11px;border:7px solid #0000;border-top:0;border-bottom:12px solid var(--bg2)}
.lk-fala p{margin:0 0 9px}.lk-fala .eu{text-align:right;color:var(--tx2)}.lk-fala div{display:flex;flex-wrap:wrap;gap:8px}.lk-fala button{min-height:44px;padding:8px 14px;border-radius:12px;background:var(--bg);color:var(--tx);font:600 16px/1.25 var(--f-t)}
.lk-reg{margin:0 4px 6px}.lk-mesa h3{font:600 18px var(--f-t);margin:14px 4px 8px}
.lk-f{display:grid;grid-template-columns:54px minmax(0,1fr) auto;gap:11px;align-items:center;width:100%;text-align:left;background:#f6e3b4;color:#2b2230;border-radius:4px 14px 10px 10px;padding:9px 11px;margin-bottom:9px;box-shadow:inset 0 3px 0 #e6c986;font:600 15px/1.3 var(--f-b)}.lk-f[data-f=eu]{background:#e4dcf3;box-shadow:inset 0 3px 0 #b9a6dd}
.lk-ro{height:54px;border-radius:50%;background:#fff7df;overflow:hidden}
.lk-ft>*{display:block}.lk-ft b{font:600 18px/1.2 var(--f-t)}.lk-ft em{font-size:13.5px;color:#7a4a1c;margin-top:3px}
.lk-se i{width:22px;height:22px;border-radius:6px;border:2px dashed #c9a860;box-sizing:border-box;display:grid;place-items:center;font:14px/1 var(--f-b);margin:3px 0}.lk-se i.on{border:0;background:#fff7df}
.lk-exp{background:#fbf6e6;color:#2b2230;border-radius:6px;padding:4px 14px 12px;margin-top:16px;font-size:15.5px}.lk-exp div{padding:6px 0;border-top:1px solid #e2d6bf}.lk-exp p{margin:10px 0 0}
.lk-esc.papel{background:#fbf6e6;color:#2b2230}.lk-pap p{margin:0 4px 10px}.lk-pap h2{font:600 28px/1.1 var(--f-t);margin:4px 4px 9px;text-wrap:balance}
.lk-pap .lk-tag{display:inline-block;font:600 14.5px/1.25 var(--f-t);border-radius:9px;padding:4px 11px;margin:14px 4px 2px;background:#dfe2e8}.lk-pap .lk-tag.m{background:#ffd34a}.lk-pap .lk-tag.d{background:#bfe8c4}.lk-pap .lk-tag.x{background:#ddd0f2}
.lk-cor{position:relative;margin:12px 0 10px}.lk-cor>svg{position:absolute;inset:0;width:100%;height:100%}.lk-cor path{vector-effect:non-scaling-stroke}
.lk-elo{position:absolute;left:0;right:0;display:flex;align-items:center;gap:11px;transform:translateY(-50%)}.lk-elo.r{flex-direction:row-reverse;text-align:right}
.lk-elo i{flex:none;width:52px;height:52px;margin:0 calc(11% - 26px);border-radius:50%;background:#fff;box-shadow:0 0 0 3px #e0a92e;display:grid;place-items:center;font:25px/1 var(--f-b)}.lk-elo i svg{width:38px;height:38px}.lk-elo.a i{background:#dfe2e8;box-shadow:0 0 0 3px #6c7382}.lk-elo.z i{background:#ffd34a}
.lk-elo span{font:600 16.5px/1.2 var(--f-t);max-width:62%;text-wrap:balance;background:#fbf6e6;border-radius:9px;padding:1px 4px;margin:0 -4px}.lk-elo small{display:block;font:700 13px/1.25 var(--f-b);color:#6d5f50}
.lk-nada{font-size:15.5px;color:#6d5f50}.lk-azn{display:flex;gap:10px;align-items:center;background:#e8e9ee;border-radius:14px;padding:9px 12px}.lk-azn svg{flex:none;width:44px;height:56px}.lk-azn p{margin:0;font-size:16px}
.lk-fb{display:flex;flex-direction:column;gap:9px;max-width:480px;margin:16px auto 0;padding:0 16px}.lk-fb .btn:not(.primary){background:#efe4c8;color:#2b2230}
@media(min-height:760px){#lkTxt{font-size:18.5px}.lk-o{width:108px;margin-left:-54px;font-size:14.5px}}[data-texto] .lk-o{width:124px;margin-left:-62px}
@media(orientation:landscape) and (max-height:500px){.lk-jogo{flex-direction:row}.lk-sol{display:none}.lk-pan{height:auto;flex:0 0 46%}}
`);
})();
