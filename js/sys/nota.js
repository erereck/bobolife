/* BoboLife — Ser uma nota de vinte (vt_), 3 de 3: o motor e as telas. DEPOIS de outra.js (a porta "Ser outra coisa").
   B.meta.vt = { cur: a partida em andamento em TEXTO | '', n: notas vividas, f_<final>: 1, vs: últimas mãos vistas, vv: vidas suas já usadas, ul: 1 se já ouviu as doze } (chaves soltas: a nuvem junta dois aparelhos)
   Nada aqui toca em B.G nem no save da vida. Não há relógio: cada mão espera a pessoa. */
'use strict';
(function () {
const B = window.B, VT = B && B.sys && B.sys.nota; if (!VT || !VT.X || !VT.A) return;
const { X, A } = VT, { M, P, F } = X, $ = id => document.getElementById(id), esc = s => B.esc(String(s)), lista = s => String(s || '').split(',').filter(Boolean), up = s => s.charAt(0).toUpperCase() + s.slice(1);
const N = 12, PORTAS = ['cx', 'ru', 'ca', 'mao'], GE = { e: 'Escorregar', g: 'Grudar', f: 'Fazer-se de falsa' }, NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze'], anos = n => (n === 1 ? 'um ano' : `${NUM[n] || n} anos`);
const IDS = Object.keys(M), FI = Object.keys(F);

// ===== ESTADO
const st = () => { const m = B.meta && B.meta.vt; return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; };
const casa = () => (st() === B.meta.vt ? B.meta.vt : (B.meta.vt = { cur: '', n: 0 }));
const grava = ja => { B.store.set('bobolife.meta.v1', B.meta); if (B.cloud && B.cloud.schedule) B.cloud.schedule(ja ? 1 : 8000); };
/* J = { r semente, y anos da nota, h mão, v [[mão, gesto, anos, vida sua]], m { marca: nº da mão }, u { e, g, f } gestos que restam, s [cicatrizes], d porta, px mão forçada,
   K [vidas suas], es começos das frases de passagem já usadas, o ouviu agora, ov quantas ouviu, en frase de passagem, f cena | passou | fim, z final, g último gesto, fe final já contado } */
let J = null;
const le = s => { try { const o = JSON.parse(s); return o && M[o.h] && Array.isArray(o.v) && o.v.every(e => M[e[0]] && M[e[0]][e[1]]) && o.m && o.u && Array.isArray(o.s) && Array.isArray(o.K) && Array.isArray(o.es) && (o.f !== 'fim' || F[o.z]) ? o : null; } catch (e) { return null; } };
const guarda = () => { casa().cur = J ? JSON.stringify(J) : ''; grava(); };
VT.cur = () => { const s = st().cur; return s ? le(s) : null; };

// ===== O MOTOR (sem tela: o teste joga por aqui)
const rnd = q => { q.r = (q.r * 1664525 + 1013904223) >>> 0; return q.r / 4294967296; }, tira = (q, l) => l[Math.floor(rnd(q) * l.length)];
const vale = (c, m) => !c || c.split(';').some(g => g.split(',').every(k => (k[0] === '!' ? m[k.slice(1)] === undefined : m[k] !== undefined)));
// {?condição:sim|não}, um dentro do outro se precisar
const cond = (s, m) => { let i; while ((i = s.indexOf('{?')) >= 0) { let n = 0, j = i, b = -1; for (; j < s.length; j++) { const c = s[j]; if (c === '{') n++; else if (c === '}') { if (!--n) break; } else if (c === '|' && n === 1 && b < 0) b = j; } const d = s.indexOf(':', i); s = s.slice(0, i) + (vale(s.slice(i + 2, d), m) ? s.slice(d + 1, b < 0 ? j : b) : b < 0 ? '' : s.slice(b + 1, j)) + s.slice(j + 1); } return s.trim(); };
const junta = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || 'nenhuma marca, o que é suspeito');
const fmt = (q, s, k) => cond(s, q.m).replace(/\{(\w+)(?::(\w+))?\}/g, (x, a, b) => (a === 'anos' ? anos(Math.max(1, q.y - (q.v[q.m[b]] || [0, 0, 0])[2])) : a === 'sc' ? junta([...new Set(q.s)].filter(z => X.SC[z] && !(z === 'semi' && q.s.includes('recado'))).map(z => X.SC[z])) : k ? { n: k.n, o: k.g === 'f' ? 'a' : 'o', el: k.g === 'f' ? 'ela' : 'ele', mom: k.mom, momy: k.momy }[a] ?? x : x));
const quem = (q, h, y, i) => { const p = M[h].p; if (p === 'K') { const k = q.K[i] || q.K[0]; return { id: 'vtk' + k.k, first: k.n, g: k.g, age: k.a, av: k.av, alive: true, bond: 70 }; }
  const o = P[p]; let c = 7; for (const z of p) c = (c * 31 + z.charCodeAt(0)) >>> 0; const age = o.f || o.i + y; return { id: 'vt' + p, first: o.n, g: o.g, age, alive: true, bond: 70, av: { skin: o.s, hair: (c >> 3) % 4, style: (c >> 5) % (o.g === 'm' ? 3 : 6), eye: (c >> 8) % 4, beard: o.g === 'm' && age > 24 && !!(c & 4), glasses: !!(c & 32), cs: c % 97 } }; };
const figura = h => (P[M[h].p] || {}).r, vidaDe = (q, h) => q.K.findIndex(k => k.h === h && !k.u);
// a mão antiga que fez esta existir
const porque = (q, h) => { const g = String(M[h].se || '').split(';').find(x => x && vale(x, q.m)); return g ? g.split(',').filter(k => k[0] !== '!').map(k => q.m[k]).sort((a, b) => b - a)[0] : -1; };
const pesa = (q, l, f) => { const w = l.map(f), t = w.reduce((a, b) => a + b, 0); let r = rnd(q) * t; for (let i = 0; i < l.length; i++) if ((r -= w[i]) <= 0) return l[i]; return l[l.length - 1]; };
const folgada = (q, h, y) => { const i = porque(q, h); return !(i >= 0 && q.v[i]) || y - q.v[i][2] >= (M[h].gp ?? (M[h].fim ? 0 : 3)); };
const proxima = q => {
  const i = q.v.length, ja = q.v.map(e => e[0]), ant = i ? M[ja[i - 1]].p : '', vs = lista(st().vs), novo = k => (vs.includes(k) ? 1 : 2.6), y = q.y;
  if (i === N - 1) return q.px && M[q.px].fim ? q.px : pesa(q, IDS.filter(k => M[k].fim && vale(M[k].se, q.m) && folgada(q, k, y)), k => { const l = 'vegf'.split('').filter(g => M[k][g]).map(g => (/=(\w+)/.exec(M[k][g][1]) || [])[1]); return (M[k].se ? (k === 'balao' && q.m.vento === undefined ? 1.4 : 5) : 1) * (l.some(z => !st()['f_' + z]) ? 3 : 1) * (vs.includes(k) ? 0.5 : 1); });
  const pode = (k, folga) => { const h = M[k]; return !h.fim && (!h.pen || i === N - 2) && !ja.includes(k) && vale(h.se, q.m) && folgada(q, k, y) && y >= h.y[0] && y <= h.y[1] + folga && (h.p !== 'K' || vidaDe(q, k) >= 0); };
  if (q.px && !ja.includes(q.px) && vale(M[q.px].se, q.m)) return q.px;
  if (!i) return pesa(q, IDS.filter(k => /\bini\b/.test(M[k].de || '')), novo);
  const l = IDS.filter(k => pode(k, 0) && M[k].de !== '' && M[k].p !== ant), a = l.filter(k => M[k].se || (M[k].de || '').split(' ').includes(q.d));
  return pesa(q, a.length ? a : l.length ? l : IDS.filter(k => !M[k].fim && !ja.includes(k) && vale(M[k].se, q.m) && M[k].p !== 'K' && M[k].de !== ''), k => (M[k].se ? 13 : M[k].p === 'K' ? 6 : M[k].w || 1) * novo(k));
};
const entra = q => { const i = q.v.length; if (i) { const l = X.ENTRE[q.d] || X.ENTRE.cx, n = l.filter(s => !q.es.includes(s.slice(0, 9))); q.en = q.px ? '' : tira(q, n.length ? n : l); q.es.push(q.en.slice(0, 9)); } q.y = Math.max(q.y, i && !q.px ? Math.min(15, Math.round(i * 1.34 + rnd(q) * 0.8 - 0.4)) : 0); q.h = proxima(q); q.px = ''; q.o = 0; q.g = ''; q.f = 'cena'; if (M[q.h].p === 'K') { q.ki = vidaDe(q, q.h); q.K[q.ki].u = 1; } return q; };
const comeca = r => { const q = { r: (r == null ? Math.random() * 4294967296 : r) >>> 0, y: 0, h: '', v: [], m: {}, u: { e: 3, g: 3, f: 2 }, s: [], d: 'ini', px: '', K: [], es: [], ov: 0, z: '' }; q.K = suas(q); q.na = Math.floor(rnd(q) * X.NASCE.length); return entra(q); };
const kDe = q => (M[q.h].p === 'K' ? q.K[q.ki] : null), tem = (q, g) => !!M[q.h][g] && q.f === 'cena' && (g === 'v' || q.u[g] > 0);
const cena = q => { const h = M[q.h], k = kDe(q), i = porque(q, q.h); return { t: fmt(q, h.t, k), o: fmt(q, h.o, k), de: i >= 0 && q.v[i] ? { i, y: q.y - q.v[i][2], n: nomeDe(q, q.v[i]), z: fezDe(q, q.v[i]) } : null, k }; };
const nomeDe = (q, e) => (M[e[0]].p === 'K' ? q.K[e[3]].n : P[M[e[0]].p].n), fezDe = (q, e) => fmt(q, M[e[0]][e[1]][2], M[e[0]].p === 'K' ? q.K[e[3]] : null);
const faz = (q, g) => {
  const h = M[q.h], r = h[g], k = kDe(q), t = fmt(q, r[0], k), i = q.v.length, nov = []; if (g !== 'v') q.u[g]--;
  const de = porque(q, q.h), e = [q.h, g, q.y, k ? q.ki : -1, de]; q.g = g; q.v.push(e); if (q.o) q.ov++;
  for (const s of cond(r[1], q.m).split(/\s+/).filter(Boolean)) { if (s[0] === '*') { if (!q.s.includes(s.slice(1))) { q.s.push(s.slice(1)); nov.push(s.slice(1)); } } else if (s[0] === '+') q.y += +s.slice(1); else if (s[0] === '>') q.px = s.slice(1); else if (s[0] === '=') q.z = s.slice(1); else if (PORTAS.includes(s)) q.d = s; else if (q.m[s] === undefined) q.m[s] = i; }
  if (/^>/.test(r[1]) && !/\b(cx|ru|ca|mao)\b/.test(r[1])) q.d = 'mao'; q.f = 'passou'; return { t, nov };
};
const segue = q => { if (q.z) { q.f = 'fim'; return false; } entra(q); return true; };
const valor = y => X.VALE[Math.max(0, Math.min(15, y))];

// ===== GENTE QUE VOCÊ JÁ FOI: até duas, cada uma na idade de uma cena, com um momento que aconteceu mesmo
const RUIM = /faleceu|morr|enterr|vel[óo]rio|luto|despe[dç]|perdeu|pres[oa]\b|pris|divorc|separ|diagn|doen|cirurg|hospital|acidente|demiti|fal[iê]n|golpe|trai|roub|assalt|dívida|fugiu|cadeia|terminou|matou|crime/i, VERBO = /^(\S+(ou|eu|iu)|Foi|Fez|Teve|Pôs) /;
const suas = q => {
  const vv = lista(st().vv), L = (B.meta && Array.isArray(B.meta.cemetery) ? B.meta.cemetery : []).filter(c => c && c.name && c.av && c.age >= 14).slice(0, 24).map(c => ({ c, k: String(c.name + c.died).replace(/[,|]/g, '') })), nov = L.filter(x => !vv.includes(x.k)), l = nov.length ? nov : L, R = [], usa = new Set(), z0 = rnd(q), quer = z0 < 0.2 ? 0 : z0 < 0.75 ? 1 : 2, fr = lista(st().vs);
  while (l.length && R.length < quer) {
    const { c, k } = l.splice(Math.floor(rnd(q) * l.length), 1)[0]; let H = ['eu_a', 'eu_b', 'eu_v', 'eu_c'].filter(h => !usa.has(h) && c.age >= M[h].k[0]); if (!H.length) continue;
    const ms = (Array.isArray(c.moments) ? c.moments : []).filter(m => m && m.t && m.t.length < 70 && m.age > 4 && !RUIM.test(m.t)); H = H.filter(x => x !== 'eu_a' || ms.length); if (!H.length) continue; const nv = H.filter(x => !fr.includes(x)), h = tira(q, nv.length ? nv : H); usa.add(h);
    const [a, b] = M[h].k, m = ms.length ? tira(q, ms) : null, mv = ms.filter(x => VERBO.test(x.t)), w = mv.length ? tira(q, mv) : null, av = {}; for (const z of ['skin', 'hair', 'style', 'eye', 'glasses', 'beard', 'freckles', 'tx', 'cs']) if (c.av[z] != null) av[z] = c.av[z];
    const de = h === 'eu_a' && m ? Math.max(a, m.age + 3) : a, at = Math.max(de, Math.min(b, c.age)); R.push({ k, h, n: String(c.name).trim().split(/\s+/)[0], g: c.g === 'f' ? 'f' : 'm', a: Math.min(c.age, Math.round(de + rnd(q) * (at - de))), av, mom: m ? m.t.replace(/[“”]/g, '’') : '', momy: w ? w.t.charAt(0).toLowerCase() + w.t.slice(1).replace(/[“”]/g, '’') : 'choveu trinta dias' });
  }
  return R;
};
VT._ = { N, IDS, FI, comeca, cena, faz, segue, tem, quem, fmt, vale, cond, valor, nomeDe, fezDe, entra, le };

// ===== O SOM: papel
const sfx = s => { try { B.sfx(s); } catch (e) { } }, treme = p => { try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
let chiado = null;
const papel = (n = 1, f = 3200) => { try { const S = B.som, v = S.nivel ? [0, 0.5, 1, 1.7][S.nivel()] : 0; if (!v) return; const a = S.contexto(); if (!a) return; if (!chiado || chiado.sampleRate !== a.sampleRate) { chiado = a.createBuffer(1, a.sampleRate * 0.2, a.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.06 ? 1 : 0.22); }
  for (let i = 0; i < n; i++) { const t = a.currentTime + 0.01 + i * 0.085, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = chiado; b.type = 'bandpass'; b.frequency.value = f + i * 700; b.Q.value = 0.8; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11 * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13); s.connect(b); b.connect(g); g.connect(a.destination); s.start(t); s.stop(t + 0.16); s.onended = () => { try { g.disconnect(); } catch (e) { } }; } } catch (e) { } };

// ===== O PALCO
let viva = false, tecla = false, t0 = 0;
const poe = (id, s) => { $(id).innerHTML = s; }, clica = (id, fn) => { const e = $(id); if (e) e.onclick = () => { if (performance.now() - t0 < 220) return; fn(); }; };
const nota = (q, m, f) => A.nota({ y: q.y, s: q.s, m, f });
const folha = (h, cl = '') => { const e = $('vtFol'); e.innerHTML = h; e.hidden = !h; e.className = 'vt-fol ' + cl; e.scrollTop = 0; $('vtJogo').style.visibility = h ? 'hidden' : ''; };
const foco = () => { t0 = performance.now(); if (tecla) { const b = $('scr-vt').querySelector($('vtFol').hidden ? '.vt-pan .btn' : '.vt-fim h2,.vt-capa .btn'); if (b) b.focus({ preventScroll: true }); } };
const sobra = () => { const e = $('vtTxt'); e.classList.toggle('mais', e.scrollHeight - e.clientHeight - e.scrollTop > 9); e.classList.toggle('sub', e.scrollTop > 9); };
const topo = y => { poe('vtTop', `<b>${y ? 'Você tem ' + anos(y) : 'Você é nova'}</b><span>Vale ${esc(valor(y))}</span>`); };
const pinta = (m, g) => { const h = M[J.h], e = J.v[J.v.length - 1], y = J.f === 'cena' ? J.y : e[2], p = quem(J, J.h, y, J.ki); poe('vtS', A.cena(h, p, { m, r: figura(J.h) })); poe('vtQuem', `<b>${esc(p.first)}</b>, ${p.age} anos`); $('vtNota').className = 'vt-nota ' + (g || ''); poe('vtNota', nota(J, { e: 'cai', g: 'gruda', f: 'falsa' }[g] || (J.o ? 'pisca' : 'ok'), g === 'f')); };
const eti = de => (de ? `<p class="vt-de">Há ${anos(de.y)}, ${esc(de.n)} ${esc(de.z)}.</p>` : '');
const mostra = () => {
  if (J.f === 'fim') return fim(); if (J.f === 'passou') { if (!segue(J)) return fim(); }
  guarda(); folha(''); const c = cena(J), n = J.v.length, p = $('vtPalco'); topo(J.y); pinta('neutro'); p.classList.remove('vem'); void p.offsetWidth; p.classList.add('vem');
  poe('vtTxt', (c.k ? `<p class="vt-de eu">${esc(c.k.n)}: você já viveu esta vida.</p>` : c.de && c.de.y > 0 ? eti(c.de) : '') + (n ? (J.en && !c.k && !(c.de && c.de.y > 0) ? `<p class="vt-en">${esc(J.en)}</p>` : '') : `<p class="vt-en">${esc(X.NASCE[J.na || 0])}</p>`) + `<p>${esc(c.t)}</p><div id="vtOuv"></div>`); $('vtTxt').scrollTop = 0;
  poe('vtGes', Object.keys(GE).map(g => { const a = !!M[J.h][g], r = J.u[g]; return `<button data-g="${g}"${tem(J, g) ? '' : ' disabled'} aria-label="${GE[g]}, ${r ? (a ? (r === 1 ? 'resta 1 vez' : `restam ${r} vezes`) : 'aqui não dá') : 'acabou'}">${ICO[g]}<span>${g === 'f' ? 'Ser falsa' : GE[g]}</span><small>${!r ? 'acabou' : a ? '●'.repeat(r) : 'aqui não dá'}</small></button>`; }).join(''));
  $('vtGes').querySelectorAll('button').forEach(b => { b.onclick = () => { if (performance.now() - t0 > 220) gesto(b.dataset.g); }; });
  poe('vtBts', `<button class="btn" id="vtO">Ouvir</button><button class="btn primary" id="vtV">Deixar ir</button>`); clica('vtV', () => gesto('v')); clica('vtO', ouve); if (J.o) ouve(1); $('vtPan').classList.remove('foi'); foco(); setTimeout(sobra, 60); papel(1);
};
const ouve = ja => { const c = cena(J), b = $('vtO'); if (ja !== 1) { if (J.o) return; J.o = 1; guarda(); sfx('tap'); } poe('vtOuv', `<p class="vt-ouv">${esc(c.o)}</p>`); if (b) { b.disabled = true; b.textContent = 'Ouvido'; } const en = $('vtTxt').querySelector('.vt-en'); if (en) en.remove(); pinta('neutro'); const e = $('vtTxt'); e.scrollTop = e.scrollHeight; setTimeout(sobra, 60); if (tecla && $('vtV')) $('vtV').focus({ preventScroll: true }); };
const HUM = { v: 'feliz', e: 'triste', g: 'neutro', f: 'neutro' };
const gesto = g => {
  if (!J || !tem(J, g)) return; const r = faz(J, g); guarda(); pinta(HUM[g], g); papel(g === 'v' ? 2 : 3, { e: 4200, g: 1500, f: 5200, v: 3000 }[g]); treme(g === 'v' ? 8 : 16);
  poe('vtTxt', (g === 'v' ? '' : `<p class="vt-ge">${{ e: 'Você escorregou', g: 'Você grudou', f: 'Você se fez de falsa' }[g]}</p>`) + `<p>${esc(r.t)}</p>` + (r.nov.length ? `<p class="vt-sc">Ficou em você: ${esc(r.nov.map(x => X.SC[x]).join(', '))}.</p>` : '')); $('vtTxt').scrollTop = 0; poe('vtGes', ''); $('vtPan').classList.add('foi');
  poe('vtBts', `<button class="btn primary" id="vtS1">${J.z ? 'Ver onde você foi parar' : 'Próxima mão'}</button>`); clica('vtS1', () => { mostra(); }); foco(); setTimeout(sobra, 60);
};
const ICO = { e: '<svg viewBox="0 0 40 28" aria-hidden="true"><g transform="rotate(24 20 14)"><rect x="7" y="7" width="26" height="14" rx="2"/></g><path d="M6 4q3 5 0 9M34 25q-3 -4 -1 -8"/></svg>', g: '<svg viewBox="0 0 40 28" aria-hidden="true"><rect x="4" y="3" width="26" height="14" rx="2"/><rect x="10" y="10" width="26" height="14" rx="2"/></svg>', f: '<svg viewBox="0 0 40 28" aria-hidden="true"><rect x="7" y="11" width="26" height="14" rx="2" stroke-dasharray="4 3"/><path d="M20 1v5M10 2l3 5M30 2l-3 5"/></svg>' };

// ===== POR ONDE VOCÊ ANDOU: a linha das mãos, com um arco em cada reencontro
const paradas = q => q.v.map(e => ({ p: quem(q, e[0], e[2], e[3]), r: figura(e[0]), y: e[2], n: nomeDe(q, e), z: fezDe(q, e), g: e[1], de: e[4] >= 0 && e[4] != null ? e[4] : -1, k: M[e[0]].p === 'K' }));
const arcos = (l, h, x0) => l.map((s, i) => (s.de >= 0 ? `M${x0} ${(s.de + 0.5) * h}C${x0 - 14 - (i - s.de) * 4.4} ${(s.de + 0.5) * h} ${x0 - 14 - (i - s.de) * 4.4} ${(i + 0.5) * h} ${x0} ${(i + 0.5) * h}` : '')).join('');
const cruz = q => q.v.filter(e => e[4] >= 0).length;
const fim = () => {
  const m = casa(), f = F[J.z], l = paradas(J), novo = !m['f_' + J.z]; J.f = 'fim';
  if (!J.fe) { J.fe = 1; J.nv = novo ? 1 : 0; m.n = (m.n || 0) + 1; m['f_' + J.z] = 1; m.vs = J.v.map(e => e[0]).concat(lista(m.vs)).slice(0, 30).join(','); if (J.ov >= N) m.ul = 1; if (J.K.some(k => k.u)) m.vv = J.K.filter(k => k.u).map(k => k.k).concat(lista(m.vv)).slice(0, 12).join(','); }
  guarda(); sfx('ach'); papel(3); const c = cruz(J), h = +B.meta.settings.texto > 1 ? 92 : 68;
  folha(`<div class="vt-fim"><div class="vt-gr">${nota(J, 'pisca')}</div><p class="vt-tag${f.raro ? ' raro' : ''}">${f.raro ? 'Final raro' : J.nv ? 'Final novo' : 'Final'}</p><h2 tabindex="-1">${esc(f.n)}</h2><p>${esc(f.t)}</p>
    <div class="vt-val"><div><small>No começo você valia</small>${esc(up(valor(0)))}</div><div><small>No fim, com ${anos(J.v[N - 1][2])}</small>${esc(up(valor(J.v[N - 1][2])))}</div></div>
    <h3>Por onde você andou</h3><p class="vt-cz">${c ? `${up({ 1: 'uma', 2: 'duas' }[c] || NUM[c])} ${c === 1 ? 'pessoa voltou' : 'vezes alguém voltou'} por causa de uma mão antiga. ${c === 1 ? 'Ela não sabe' : 'Ninguém percebeu'}.` : 'Desta vez ninguém se cruzou. Acontece muito.'}</p>
    <div class="vt-mapa" role="list" style="--h:${h}px"><svg viewBox="0 0 58 ${h * N}" width="58" height="${h * N}" aria-hidden="true"><path d="M56 ${h / 2}V${h * (N - 0.5)}" stroke="#8a6fc4" stroke-width="5" fill="none"/><path d="${arcos(l, h, 56)}" stroke="#e0703a" stroke-width="3" fill="none"/></svg>${l.map((s, i) => `<div role="listitem"><i class="${s.de >= 0 ? 'de' : ''}">${A.rosto(s.p, { r: s.r })}</i><span><b>${esc(s.n)}, ${s.p.age}</b>${s.k ? '<em>vida sua</em>' : ''}<br>${esc(s.z)}</span></div>`).join('')}</div></div>
    <div class="vt-fb"><button class="btn primary" id="vtImg">Guardar esta nota</button><button class="btn" id="vtDe">Nascer de novo</button></div>`, 'fim');
  clica('vtDe', () => { casa().cur = ''; J = comeca(); mostra(); grava(true); }); clica('vtImg', () => imagem(l, f)); foco();
};
const pagina = async (l, f) => {
  const W = 1080, H = 112, top = 940, cv = document.createElement('canvas'), x = cv.getContext('2d'), NS = '<svg xmlns="http://www.w3.org/2000/svg" ', fo = (n, p = 600) => { x.font = `${p} ${n}px ${p > 600 ? '' : 'Fredoka, '}Nunito, sans-serif`; }, es = (t, a, b, c = '#2b2230') => { x.fillStyle = c; x.fillText(t, a, b); };
  const carrega = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }), quebra = (t, w) => t.split(' ').reduce((q, p) => { const a = q[q.length - 1]; if (a && x.measureText(a + ' ' + p).width > w) q.push(p); else q[q.length - 1] = a ? a + ' ' + p : p; return q; }, ['']);
  try { await Promise.all([document.fonts.load('600 40px Fredoka'), document.fonts.load('700 30px Nunito')]); } catch (e) { }
  fo(34, 700); const tx = quebra(f.t, W - 120), y0 = top + tx.length * 46 - 90; cv.width = W; cv.height = y0 + H * l.length + 90; x.fillStyle = '#f7f1df'; x.fillRect(0, 0, W, cv.height); x.fillStyle = '#4a3578'; x.fillRect(0, 0, W, 560);
  x.save(); x.translate(W / 2, 285); x.rotate(-0.045); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 30; x.shadowOffsetY = 14; x.drawImage(await carrega(A.nota({ y: J.y, s: J.s, m: 'pisca' }).replace('<svg ', NS + 'width="940" height="426" ')), -470, -213, 940, 426); x.restore();
  x.textAlign = 'center'; let z = 64; do fo(z -= 2); while (x.measureText(f.n).width > W - 100); es(f.n, W / 2, 646); fo(34, 700); tx.forEach((t, i) => es(t, W / 2, 704 + i * 46)); fo(30); es(`Começou valendo ${valor(0)}.`, W / 2, y0 - 88, '#6d4fb0'); es(`Acabou valendo ${valor(l[N - 1].y)}.`, W / 2, y0 - 48, '#6d4fb0');
  x.save(); x.translate(0, y0); x.lineWidth = 9; x.strokeStyle = '#8a6fc4'; x.stroke(new Path2D(`M190 ${H / 2}V${H * (N - 0.5)}`)); x.lineWidth = 5; x.strokeStyle = '#e0703a'; x.stroke(new Path2D(l.map((s, i) => { if (s.de < 0) return ''; const d = 190 - 46 - (i - s.de) * 13; return `M190 ${(s.de + 0.5) * H}C${d} ${(s.de + 0.5) * H} ${d} ${(i + 0.5) * H} 190 ${(i + 0.5) * H}`; }).join(''))); x.restore(); x.textAlign = 'left';
  for (let i = 0; i < l.length; i++) { const s = l[i], cy = y0 + (i + 0.5) * H, im = await carrega(A.rosto(s.p, { r: s.r }).replace('<svg ', NS + 'width="88" height="88" ')); x.save(); x.beginPath(); x.arc(190, cy, 44, 0, 7); x.clip(); x.drawImage(im, 146, cy - 44, 88, 88); x.restore(); x.beginPath(); x.arc(190, cy, 44, 0, 7); x.lineWidth = 5; x.strokeStyle = s.de >= 0 ? '#e0703a' : '#8a6fc4'; x.stroke(); fo(32); es(`${s.n}, ${s.p.age}`, 262, cy - 6); if (s.k) { const w = x.measureText(`${s.n}, ${s.p.age}`).width; fo(25); es('vida sua', 262 + w + 18, cy - 6, '#b0512a'); } let k = 31; do fo(k -= 1, 700); while (x.measureText(s.z).width > W - 300); es(s.z, 262, cy + 30, '#5a4e66'); }
  x.textAlign = 'right'; fo(30); es(B.MARCA, W - 50, cv.height - 32, '#6d5f50'); return cv;
};
const imagem = async (l, f) => { const b = $('vtImg'), a = b.textContent; b.disabled = true; try { const cv = await pagina(l, f), im = await new Promise(r => cv.toBlob(r, 'image/png')); b.textContent = await B.mandaImg(im, 'bobolife-nota-de-vinte.png', `Fui uma nota de vinte e passei por doze mãos. Acabei assim: ${f.n}.`) === 'baixou' ? 'Nota guardada' : 'Prontinho'; } catch (e) { console.error('vt imagem', e); b.textContent = 'Não deu para guardar'; } b.disabled = false; setTimeout(() => { b.textContent = a; }, 2600); };

// ===== A CAPA
const vistos = () => FI.filter(k => st()['f_' + k]), capa = () => {
  const m = st(), v = vistos(), q = J, pi = FI.filter(k => !m['f_' + k]), dica = v.length && pi.length ? F[pi[(m.n || 0) % pi.length]].p : '';
  folha(`<div class="vt-capa"><div class="vt-gr">${A.nota({ y: q ? q.y : 0, s: q ? q.s : [], m: 'ok' })}</div><h2>${q ? 'Você ainda está em circulação' : 'Vinte bobos'}</h2><p>${q ? `${q.v.length ? `Já passou por ${q.v.length === 1 ? 'uma mão' : ({ 2: 'duas' }[q.v.length] || NUM[q.v.length]) + ' mãos'} e tem ${q.y ? anos(q.y) : 'poucos dias'}.` : 'Nasceu hoje.'} Está com ${esc(M[q.h].p === 'K' ? q.K[q.ki].n : P[M[q.h].p].n)}.` : esc(X.REGRA)}</p>
    ${q ? '' : `<ul><li>${ICO.e}<span><b>Escorregar</b> do bolso, da mão, da conversa</span></li><li>${ICO.g}<span><b>Grudar</b> em outra nota, ou onde der</span></li><li>${ICO.f}<span><b>Fazer-se de falsa</b> quando põem você na luz</span></li></ul>`}
    <div class="vt-fb"><button class="btn primary" id="vtIr">${q ? 'Continuar' : m.n ? 'Nascer de novo' : 'Nascer'}</button>${q ? '<button class="btn" id="vtOut">Ser outra nota</button>' : ''}</div>
    ${m.n ? `<h3>${v.length} de ${FI.length} finais</h3>${dica ? `<p class="vt-pi">Pista: ${esc(dica)}</p>` : ''}<div class="vt-col">${FI.map(k => (m['f_' + k] ? `<div class="on"><i>${F[k].i}</i>${esc(F[k].n)}</div>` : '<div><i>?</i></div>')).join('')}</div>` : ''}</div>`);
  clica('vtIr', () => { if (!J) J = comeca(); mostra(); }); clica('vtOut', () => { casa().cur = ''; J = comeca(); mostra(); }); foco();
};
const secao = () => {
  if ($('scr-vt')) return; const s = document.createElement('section'); s.id = 'scr-vt'; s.className = 'scr';
  s.innerHTML = '<div class="vt-jogo" id="vtJogo"><div class="vt-palco" id="vtPalco"><svg viewBox="0 0 320 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g id="vtS"></g></svg><div class="vt-top" id="vtTop"></div><div class="vt-quem" id="vtQuem"></div></div><div class="vt-nota" id="vtNota"></div><div class="vt-pan" id="vtPan"><div id="vtTxt" aria-live="polite"></div><div class="vt-ges" id="vtGes"></div><div class="vt-bts" id="vtBts"></div></div></div><div class="vt-fol" id="vtFol" hidden></div><button class="vt-sai" id="vtSai" aria-label="Voltar">‹</button>';
  $('app').insertBefore(s, $('sheet') || null); $('vtSai').onclick = () => { sfx('tap'); VT.sai(); }; $('vtTxt').onscroll = sobra; s.addEventListener('pointerdown', () => { tecla = false; });
  document.addEventListener('keydown', e => { if (!viva) return; if (e.key === 'Escape') { e.stopPropagation(); tecla = true; VT.sai(); } else if (/^(Tab|Enter| |Arrow)/.test(e.key)) tecla = true; }); window.addEventListener('resize', () => { if (viva) sobra(); });
};
VT.abre = () => { secao(); try { tecla = document.activeElement.matches('button:focus-visible'); } catch (e) { } if (B.ui.close) B.ui.close(); B.ui.show('vt'); viva = true; J = VT.cur(); if (J && J.f === 'fim') fim(); else capa(); };
VT.sai = () => { viva = false; J = null; folha(''); B.screens.title(); const b = tecla && $('tx_outra'); if (b) b.focus({ preventScroll: true }); }; // quem joga no teclado volta para o botão de onde saiu

// ===== A PORTA
if (B.sys.outra && B.sys.outra.L) B.sys.outra.L.push({ id: 'vt', n: 'Ser uma nota de vinte', d: 'Doze mãos, quinze anos e três gestos. O resto é com as pessoas.', c: '#ded0f7', abre: () => VT.abre(), arte: () => { const c = VT.cur(); return `<svg viewBox="-6 -88 312 312"><g transform="rotate(-9 150 68)">${A.dentro({ y: c ? c.y : 0, s: c ? c.s : [], m: 'pisca' })}</g></svg>`; },
  cur: () => { const c = VT.cur(); return c ? { t: c.f === 'fim' ? 'o fim de uma nota' : `${c.v.length + 1}ª mão de ${N}` } : null; }, tem: () => { const n = st().n || 0; return { t: n ? (n === 1 ? '1 nota vivida' : `${n} notas vividas`) : '', o: 'finais', l: FI.map(k => [!!st()['f_' + k], F[k].i, F[k].n, F[k].p]) }; } });

// ===== CONQUISTAS
const AC = B.sys.ach; if (AC && Array.isArray(AC.ALL)) for (const [id, icon, n, d, chk] of [['vt_1', '💵', 'Em circulação', 'Passe por doze mãos sendo uma nota de vinte', () => st().n >= 1], ['vt_6', '🧾', 'Troco para tudo', 'Veja seis finais diferentes da nota de vinte', () => vistos().length >= 6], ['vt_o', '👂', 'Dinheiro também escuta', 'Ouça as doze pessoas de uma mesma nota', () => !!st().ul], ['vt_c', '🎈', 'Alta do bobo', 'Leve a nota de vinte até onde o céu é preto', () => !!st().f_ceu]]) if (!AC.ALL.some(a => a.id === id)) AC.ALL.push({ id, icon, n, d, chk });

// ===== NA VIDA COMUM: uma linha, no máximo uma vez, só para quem já foi nota. A marca é posta na infância; depois a vida não olha mais para o meta
B.on('year', g => { if (g.vt == null && g.me.age < 9 && g.me.age > 4 && st().n) g.vt = 1; });
B.ev({ id: 'vt_linha', min: 16, max: 90, p: 0.02, once: true, cor: 2, dx: 'Uma nota de vinte', icon: '💵', cond: g => !!g.vt && (g.country || 'BR') === 'BR' && !g.prison && !g.royal && !(B.away && B.away()), fx: () => B.pick(X.VIDA) });

B.css(`
#scr-vt{overflow:hidden}
#scr-vt p{text-wrap:pretty}
.vt-sai{position:absolute;left:8px;top:calc(8px + env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;background:#1e1b2ee6;box-shadow:0 0 0 1.5px #ffffff40;color:#fff;font:600 28px/1 var(--f-t);padding:0 3px 4px 0;z-index:9}
.vt-jogo{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}
.vt-palco{position:relative;flex:1 1 0;min-height:120px;overflow:hidden;background:#3a2d5c}
.vt-palco>svg{position:absolute;inset:0;width:100%;height:100%}
.vt-palco.vem>svg{animation:vtvem .5s ease-out}@keyframes vtvem{from{opacity:0;transform:scale(1.12)}}
.vt-top{position:absolute;right:10px;top:calc(8px + env(safe-area-inset-top));max-width:calc(100% - 76px);text-align:right;background:#1e1b2ed0;color:#fff;border-radius:14px;padding:6px 12px 7px}
.vt-top b{display:block;font:600 16px/1.2 var(--f-t)}.vt-top span{display:block;font:600 13.5px/1.3 var(--f-b);color:#ffe08a}
[data-texto="2"] .vt-top{font:600 13.5px/1.2 var(--f-b);padding:4px 12px 5px}[data-texto="2"] .vt-top :is(b,span){display:inline}[data-texto="2"] .vt-top b::after{content:'. '}
.vt-quem{position:absolute;left:10px;bottom:12px;background:#fbf6e6;color:#2b2230;border-radius:9px;padding:3px 10px;font:600 15px/1.35 var(--f-t)}.vt-quem b{font-size:17px}
.vt-nota{position:absolute;right:12px;width:142px;height:65px;transform:rotate(-5deg);z-index:3;filter:drop-shadow(0 4px 5px #0007)}
.vt-nota svg{width:100%;display:block}
.vt-jogo{--p:clamp(292px,49vh,400px)}[data-texto="2"] .vt-jogo{--p:clamp(340px,56vh,460px)}
.vt-nota{bottom:calc(var(--p) - 13px)}
.vt-nota.e svg{animation:vte 1s ease-in}@keyframes vte{40%{transform:translateY(-14px) rotate(16deg)}100%{transform:translateY(60px) rotate(-30deg);opacity:0}}
.vt-nota.g svg{animation:vtg .5s ease-out}@keyframes vtg{30%{transform:scale(1.12,.84)}60%{transform:scale(.95,1.08)}}
.vt-nota.f{filter:drop-shadow(0 0 13px #fff3a8)}.vt-nota.f svg{animation:vtf .9s ease-in-out}@keyframes vtf{50%{opacity:.35}}
.vt-pan{flex:none;height:var(--p);display:flex;flex-direction:column;gap:9px;padding:22px 14px calc(12px + env(safe-area-inset-bottom));background:var(--bg)}
#vtTxt{flex:1 1 0;min-height:0;overflow-y:auto;width:100%;max-width:500px;margin:0 auto;font:600 17px/1.4 var(--f-b);position:relative}
#vtTxt p{margin:0 0 8px}#vtTxt.mais{-webkit-mask:linear-gradient(#000 calc(100% - 30px),#0000)}#vtTxt.sub{-webkit-mask:linear-gradient(#0000,#000 26px)}#vtTxt.sub.mais{-webkit-mask:linear-gradient(#0000,#000 26px,#000 calc(100% - 30px),#0000)}
#vtTxt .vt-en{font-size:15px;color:var(--tx2);margin-bottom:5px}
#vtTxt .vt-de{display:table;font:600 14.5px/1.3 var(--f-t);background:#e0703a;color:#1e1b2e;border-radius:9px;padding:4px 10px;margin-bottom:7px}#vtTxt .vt-de.eu{background:#ffd34a}
#vtTxt .vt-ge{font:600 14.5px/1.3 var(--f-t);color:var(--tx2);margin-bottom:3px}
#vtTxt .vt-sc{font-size:15px;color:var(--tx2)}
.vt-ouv{background:var(--bg2);border-radius:4px 14px 14px 14px;padding:9px 12px}
.vt-ges{flex:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;width:100%;max-width:500px;margin:0 auto}.vt-ges:empty{display:none}
.vt-ges button{min-height:66px;border-radius:13px;background:#e4d9fa;color:#33225c;padding:6px 3px 7px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font:600 14px/1.1 var(--f-t)}
.vt-ges svg,.vt-capa li svg{width:36px;height:25px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.vt-ges small{font:700 12.5px/1.1 var(--f-b);letter-spacing:1px}.vt-ges button:disabled{opacity:1;background:var(--bg2);color:var(--tx2)}.vt-ges button:disabled small{letter-spacing:0}.vt-ges button:active{transform:scale(.97)}
.vt-bts{flex:none;display:flex;gap:8px;width:100%;max-width:500px;margin:0 auto}.vt-bts .btn{flex:1;margin:0;min-height:50px}.vt-bts #vtO{flex:0 0 36%}
.vt-fol{position:absolute;inset:0;overflow-y:auto;background:var(--bg);z-index:5;padding-bottom:calc(20px + env(safe-area-inset-bottom));font:600 17px/1.42 var(--f-b)}.vt-fol[hidden]{display:none}
.vt-gr{background:#4a3578;padding:calc(62px + env(safe-area-inset-top)) 0 30px;margin:0 -16px 16px}.vt-gr svg{display:block;width:min(82%,340px);margin:0 auto;transform:rotate(-3deg);filter:drop-shadow(0 7px 9px #0006)}
.vt-capa,.vt-fim{max-width:520px;margin:0 auto;padding:0 16px}
.vt-fim h2{outline:0}.vt-fol h2{font:600 28px/1.1 var(--f-t);margin:4px 0 8px;text-wrap:balance}.vt-fol h3{font:600 19px var(--f-t);margin:20px 0 6px}.vt-fol p{margin:0 0 10px}
.vt-capa ul{list-style:none;margin:12px 0 4px;padding:0}.vt-capa li{display:flex;gap:12px;align-items:center;padding:7px 0}.vt-capa li svg{flex:none;color:#8a6fc4;width:44px;height:31px}.vt-capa li b{font:600 17.5px/1.2 var(--f-t)}
.vt-fb{display:flex;flex-direction:column;gap:9px;max-width:488px;margin:16px auto 0}.vt-fim+.vt-fb{padding:0 16px}
.vt-col{display:grid;grid-template-columns:repeat(auto-fill,minmax(94px,1fr));gap:8px}.vt-col div{border:2px dashed var(--line);border-radius:11px;padding:8px 5px;text-align:center;font:600 13.5px/1.2 var(--f-t);color:var(--tx2);min-height:60px;box-sizing:border-box}.vt-col .on{border-color:#0000;background:var(--bg2);color:var(--tx)}.vt-col i{display:block;font:24px/1.25 var(--f-b)}
.vt-pi{color:var(--tx2);font-size:15.5px}
.vt-tag{display:inline-block;font:600 14.5px/1.25 var(--f-t);border-radius:9px;padding:4px 11px;background:#e4d9fa;color:#33225c}.vt-tag.raro{background:#ffd34a}
.vt-val{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:14px 0 4px}.vt-val div{background:var(--bg2);border-radius:13px;padding:9px 12px;font:600 16.5px/1.25 var(--f-t)}.vt-val small{display:block;font:700 13px/1.3 var(--f-b);color:var(--tx2);margin-bottom:3px}
.vt-cz{color:var(--tx2);font-size:15.5px}
.vt-mapa{position:relative;padding-left:32px}.vt-mapa>svg{position:absolute;left:0;top:0}.vt-mapa>div{position:relative;height:var(--h);display:flex;gap:12px;align-items:center}
.vt-mapa i{flex:none;width:48px;height:48px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 3px #8a6fc4;background:#e9dff8}.vt-mapa i.de{box-shadow:0 0 0 3px #e0703a}.vt-mapa i svg{display:block;width:48px;height:48px}
.vt-mapa span{font:600 15.5px/1.25 var(--f-b);min-width:0}.vt-mapa b{font:600 16.5px/1.2 var(--f-t)}.vt-mapa em{font:600 12.5px/1 var(--f-t);background:#ffd34a;color:#1e1b2e;border-radius:6px;padding:2px 7px;margin-left:7px}
@media(min-height:760px){#vtTxt{font-size:17.5px}}
@media(max-width:340px){.vt-nota{width:118px;height:54px}.vt-ges button{font-size:12.5px}}
@media(max-height:700px) and (orientation:portrait){.vt-gr{padding:calc(20px + env(safe-area-inset-top)) 0 22px}.vt-gr svg{width:62%}.vt-capa li{padding:4px 0}.vt-capa ul{margin:6px 0 0}[data-texto="2"] .vt-gr{padding:calc(12px + env(safe-area-inset-top)) 0 14px}[data-texto="2"] .vt-gr svg{width:54%}}
@media(orientation:landscape) and (max-height:500px){.vt-jogo{flex-direction:row;--p:100%}.vt-pan{height:auto;flex:0 0 54%}.vt-nota{right:auto;left:16px;bottom:44px;width:120px}.vt-gr{padding-top:20px}}
`);
})();
