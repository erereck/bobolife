/* BoboLife — Ser a casa (kz_), 3 de 3: um jogo curto fora da vida. Cem anos, cinco famílias, um gesto por cena.
   Textos em sercasa_txt.js, desenho em sercasa_arte.js. CARREGAR DEPOIS de outra.js (a porta "Ser outra coisa"; sem ela, vira botão da tela inicial) e ANTES de ese.js.
   Uma partida = 5 chegadas + 3 fios (um de cada grupo de FIO) + avulsas + o rodapé + a proposta. O rodízio usa primeiro o que faz mais tempo que não aparece: as três primeiras partidas não repetem cena; da quarta em diante os fios se misturam, sem repetir os da partida anterior.
   Estado: B.meta.kz = { cur: a partida em andamento em TEXTO | '', n: partidas terminadas, vi: cenas vistas (da mais antiga à última), fi: finais vistos, ul: vidas que já nasceram aqui, al: os três últimos álbuns, um por linha }
   Tudo é texto porque a nuvem junta o meta campo a campo. Como em gato.js, nada aqui toca em B.G nem no save da vida: o modo NÃO usa B.save/B.log/UI.act. */
'use strict';
(function () {
const B = window.B, KZ = B && B.sys && B.sys.sercasa; if (!KZ || !KZ.X || !KZ.A) return;
const { X, A } = KZ, S = X.S, UI = () => B.ui, $ = id => document.getElementById(id), esc = s => B.esc(s);
const R = () => Math.random(), um = a => a[Math.floor(R() * a.length)], cap = s => s.charAt(0).toUpperCase() + s.slice(1), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const lista = s => String(s || '').split(',').filter(Boolean), junta = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || '');
const calmo = () => !!(B.conforto && B.conforto.calmo && B.conforto.calmo()), sfx = s => { try { B.sfx(s); } catch (e) { } }, treme = p => { try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
const EPOCA = [[1926, 1943], [1944, 1962], [1964, 1981], [1982, 2002], [2003, 2999]], FINS = Object.keys(X.FIM);
const FIO = [{ ct: 3, go: 3, mg: 4 }, { la: 3, fa: 3, an: 3 }, { bt: 3, po: 3, ho: 3 }], AVULSA = [['dente', 'receita', 'lampada', 'serenata'], ['guerra', 'foto', 'radio', 'geladeira', 'sofa'], ['lua', 'junina', 'boletim'], ['cometa', 'telefone', 'virada'], ['internet', 'quarentena', 'robo']];
const anoDe = id => (id === 'obra' ? X.OBRA[0] : id === 'prop' ? X.PROP[0] : id === 'nasce' && J && J.L ? J.L.o : S[id][0]);

// ===== ESTADO
const META = 'bobolife.meta.v1';
const st = KZ.st = () => { const m = B.meta && B.meta.kz; return m && typeof m === 'object' && !Array.isArray(m) ? m : null; };
const casa = () => { if (!st()) B.meta.kz = { cur: '', n: 0, vi: '', fi: '', ul: '', al: '' }; return B.meta.kz; };
const grava = ja => { B.store.set(META, B.meta); if (B.cloud && B.cloud.schedule) B.cloud.schedule(ja ? 1 : 8000); };
const lej = s => { try { const o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
/* J = { sd semente dos nomes e rostos, v [variante de cada família], T [fios], S [cenas em ordem], i a próxima, a o ano em que parou, p q s medidas, m marcas, h [coisas atrás do rodapé],
     e [ecos que faltam, 'cena.opção'], r [[de, até, frase]] o que voltou, w [[p, q, s, n]] como estava no fim de cada família, L a vida sua | null, f cena | fim, z final } */
let J = null, P = null;
const le = t => { const o = lej(t); if (!o || !Array.isArray(o.S) || !Array.isArray(o.v) || o.v.length !== 5 || !o.m || !Array.isArray(o.T)) return null; for (const k of ['h', 'e', 'r', 'w']) if (!Array.isArray(o[k])) o[k] = []; o.v = o.v.map(x => lim(x | 0, 0, 2)); o.S = o.S.filter(x => S[x] || x === 'obra' || x === 'prop'); for (const k of 'pqs') o[k] = lim(+o[k] || 0, 0, 10); o.i = lim(o.i | 0, 0, o.S.length); o.a = +o.a || 1926; if (o.S.includes('nasce') && !(o.L && o.L.av && o.L.n)) return null; if (o.f === 'fim' && !X.FIM[o.z]) o.f = 'cena'; return o.S.length > 9 ? o : null; };
const guarda = () => { casa().cur = J ? JSON.stringify(J) : ''; grava(true); };
KZ.cur = () => { const s = st(); return s && s.cur ? le(s.cur) : null; };

// ===== QUEM MORA AQUI, sempre os mesmos para a mesma semente
const dado = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const povo = o => {
  const q = dado(o.sd), F = {}, ja = new Set(o.L ? [o.L.n] : []), de = l => { let n = l[Math.floor(q() * l.length)]; for (let i = 0; i < l.length && ja.has(n); i++) n = l[(l.indexOf(n) + 1) % l.length]; ja.add(n); return n; };
  const gente = (k, g, n, nasc, pele) => { F[k] = { n, g, y: nasc, p: { id: 'kz' + k + n, first: n, g, alive: true, bond: 60, av: { skin: lim(pele + Math.floor(q() * 3) - 1, 0, 6), hair: Math.floor(q() * 4), style: Math.floor(q() * 6), eye: Math.floor(q() * 4), glasses: q() < 0.2, beard: g === 'm' && q() < 0.5, tx: Math.floor(q() * 4), cs: Math.floor(q() * 100) } } }; };
  const sob = []; for (let i = 1; i < 6; i++) {
    const f = X.FAM[i][o.v[i - 1]], N = X.NOME[i], pele = i === 5 && o.L ? o.L.av.skin | 0 : Math.floor(q() * 7), kg = q() < 0.5 ? 'm' : 'f'; gente('A' + i, f.A, de(N[f.A]), f.n[0], pele); if (f.B) gente('B' + i, f.B, de(N[f.B]), f.n[1], pele); gente('K' + i, kg, de(N['k' + kg]), f.n[2], pele); F['C' + i] = F[f.C + i];
    let s = X.NOME.S[Math.floor(q() * X.NOME.S.length)]; while (sob.includes(s)) s = X.NOME.S[(X.NOME.S.indexOf(s) + 1) % X.NOME.S.length]; sob.push(i === 5 && o.L && o.L.s ? o.L.s : s);
  }
  const zg = F.K2.g === 'm' ? 'f' : 'm', hg = q() < 0.5 ? 'm' : 'f'; gente('Z', zg, de(X.NOME.Z[zg]), 1941, Math.floor(q() * 7)); gente('H', hg, de(X.NOME.H[hg]), 1949, Math.floor(q() * 7));
  if (o.L) F.L = { n: o.L.n, g: o.L.g, y: o.L.o, p: { id: 'kzL', first: o.L.n, g: o.L.g, alive: true, bond: 80, av: o.L.av, L: 1 } };
  F.X = F[o.T.includes('bt') || o.v[3] === 1 ? 'K3' : 'K4']; F.sob = sob; return F;
};
const comIdade = (k, y) => { const q = P[k]; return q && y >= q.y && y - q.y < 96 ? Object.assign({}, q.p, { age: y - q.y }) : null; };
const familia = i => { const f = X.FAM[i + 1][J.v[i]]; return f.t ? fmt(f.t, 0) : 'Os ' + P.sob[i]; };

// {A3} [A3:o|a] {A3.i} {?marca:sim|não}, uma dentro da outra
const tem = k => { const [a, b] = k.split('='); return b ? J.m[a] === b : !!J.m[a] || J.S.includes(a); };
const escolha = s => { let i; while ((i = s.indexOf('{?')) >= 0) { let n = 0, j = i, b = -1; for (; j < s.length; j++) { const c = s[j]; if (c === '{' || c === '[') n++; else if (c === '}' || c === ']') { if (!--n) break; } else if (c === '|' && n === 1 && b < 0) b = j; } const d = s.indexOf(':', i); s = s.slice(0, i) + (tem(s.slice(i + 2, d)) ? s.slice(d + 1, b) : s.slice(b + 1, j)) + s.slice(j + 1); } return s; };
const fmt = (s, y, o = {}) => escolha(String(s)).replace(/\[(\w+):([^|\]]*)\|([^\]]*)\]/g, (_, k, m, f) => (P[k] && P[k].g === 'f' ? f : m)).replace(/\{(\w+)\.i\}/g, (_, k) => y - P[k].y).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : P[k] ? P[k].n : m));

// ===== O ROTEIRO
const vistas = () => lista(casa().vi), recente = (vi, id) => vi.lastIndexOf(id), velha = (vi, l) => { const o = l.map(k => [k, recente(vi, k) + R() * 0.9]).sort((a, b) => a[1] - b[1]).map(x => x[0]); if (o[1] && casa().n > 2 && R() < 0.4) o.unshift(o.splice(1, 1)[0]); return o; };
// uma vida terminada, nascida no Brasil enquanto a quinta família mora aqui; primeiro as que ainda não nasceram nesta casa
const vidaSua = () => {
  const V = B.sys.vidas, ul = String(casa().ul || ''), L = (Array.isArray(B.meta.cemetery) ? B.meta.cemetery : []).filter(l => l && l.name && l.av && l.born >= 2004 && l.born <= 2026), reg = V && V.vidas ? V.vidas() : [];
  const br = L.filter(l => { try { const r = reg.find(q => q.h === V.marcaL(l)); return !r || !r.p.length || r.p[0] === 'BR'; } catch (e) { return true; } }), id = l => (l.name + l.died).replace(/[,|]/g, ''), l = br.find(q => !ul.includes(id(q))) || (br.length ? um(br) : null); if (!l) return null;
  casa().ul = lista(ul).filter(x => x !== id(l)).concat(id(l)).slice(-12).join(','); const q = String(l.name).trim().split(/\s+/), av = {}; for (const k of ['skin', 'hair', 'style', 'eye', 'glasses', 'beard', 'freckles', 'tx', 'cs']) if (l.av[k] != null) av[k] = l.av[k]; return { n: q[0], s: q.length > 1 ? q[q.length - 1] : '', g: l.g === 'f' ? 'f' : 'm', o: l.born, av };
};
const roteiro = L => {
  const vi = vistas(), T = FIO.map(g => velha(vi, Object.keys(g).map(k => k + '1'))[0].slice(0, 2)), v = [1, 2, 3, 4, 5].map(i => 'abc'.indexOf(velha(vi, (i === 4 ? (T[2] === 'po' ? ['a'] : ['b', 'c']) : ['a', 'b', 'c']).map(x => 'c' + i + x))[0][2]));
  const l = v.map((x, i) => 'c' + (i + 1) + 'abc'[x]); T.forEach((t, g) => { for (let i = 1; i <= FIO[g][t]; i++) l.push(t + i); });
  const n = T[0] === 'go' ? [2, 1, 1, 1, 1] : [1, 2, 1, 1, 1]; if (L) n[4] = 0; AVULSA.forEach((a, i) => l.push(...velha(vi, a).filter(x => x !== 'sofa' || T[0] !== 'ct').sort((x, y) => (T[0] === 'mg' && !vi.includes('sofa') ? (y === 'sofa') - (x === 'sofa') : 0)).slice(0, n[i]))); if (L) l.push('nasce'); l.push('obra', 'prop');
  const y = id => (id === 'nasce' ? L.o : anoDe(id)); return { T, v, S: l.map((id, i) => [id, y(id) + (id === 'prop' ? 0.5 : id[0] === 'c' && i < 5 ? -0.5 : 0)]).sort((a, b) => a[1] - b[1]).map(x => x[0]) };
};
const nova = () => { J = null; const L = vidaSua(), q = roteiro(L); J = { sd: 1 + Math.floor(R() * 1e9), v: q.v, T: q.T, S: q.S, i: 0, a: 1926, p: 8, q: 3, s: 0, m: {}, h: [], e: [], r: [], w: [], L, f: 'cena', z: '' }; P = povo(J); };

// a cena do momento, já com a variante certa: { id, y, h, q, t, o: [[gesto, botão, resultado, efeitos, eco | linha do álbum]] }
const cena = id => {
  if (id === 'prop') { const k = J.sd % 3; return { id, y: X.PROP[0], h: X.PROP[1], q: X.PROP[2], t: X.PROP[3][k], o: X.PROPO.map(o => [o[0], o[1], o[2][J.sd % o[2].length], '']) }; }
  if (id === 'obra') {
    const C = X.COISA, h = J.h.slice().sort((a, b) => C[a].y - C[b].y), k = h[J.sd % h.length], o = X.OBRAO, dois = h.slice().sort((a, b) => (a === k ? -1 : b === k ? 1 : 0)).slice(0, 2);
    const ops = h.length === 1 ? [['derrubar', 'Devolver', C[k].v, 'q+3 s-1 -' + k, C[k].v], ['quieta', 'Deixar só uma ponta de fora', C[k].v + ' Fingi surpresa.', 'q+2 s+1 -' + k, C[k].v]] : [['derrubar', 'Devolver tudo', dois.map(x => C[x].v).join(' ') + (h.length > 2 ? ' O resto encheu uma caixa.' : ''), o[0][3] + h.map(x => ' -' + x).join(''), C[k].v], ['esconder', `Devolver só ${oA(C[k].n)}`, C[k].v + ' ' + o[1][2], o[1][3] + ' -' + k, C[k].v]];
    return { id, y: X.OBRA[0], h: X.OBRA[1], q: X.OBRA[2], t: X.OBRA[3][J.sd % 3].replace('{lista}', junta(h.map(x => C[x].n))), o: ops.concat([o[2]]), de: C[k].y };
  }
  const c = S[id], v = Array.isArray(c[3]) ? c[3].find(x => !x[0] || tem(x[0])) : null; return { id, y: anoDe(id), h: c[1], q: (v && v[3]) || c[2], t: v ? v[1] : c[3], o: v ? v[2] : c[4], de: J.T.includes(id.slice(0, 2)) ? S[id.slice(0, 2) + 1][0] : 0 };
};
// quanto mais perto do topo, mais devagar: ninguém fica no máximo só de passagem
const PESO = { p: 0.9, q: 0.7, s: 0.6 }, sobe = (k, v) => v * PESO[k] * (v > 0 && k !== 'p' ? Math.min(1, (10 - J[k]) / 7) : 1), oA = n => n.replace(/^uma /, 'a ').replace(/^um /, 'o ').replace('cento e doze', 'os').replace('onze', 'as');
const aplica = (c, i) => {
  const o = c.o[i]; for (const x of lista(String(o[3]).replace(/ /g, ','))) { const n = /^([pqs])([+-]\d)$/.exec(x); if (n) J[n[1]] = lim(Math.round((J[n[1]] + sobe(n[1], +n[2])) * 100) / 100, 0, 10); else if (x[0] === '#') J.h.push(x.slice(1)); else if (x[0] === '-') J.h = J.h.filter(y => y !== x.slice(1)); else { const [k, v] = x.split('='); J.m[k] = v ? (/^\d+$/.test(v) ? +v : v) : c.y; } }
  if (Array.isArray(o[4])) J.e.push(c.id + '.' + i); else if (o[4]) J.r.push([c.de, c.y, fmt(o[4], c.y)]);
  J.i++; J.a = c.y; if (S[c.id]) { const m = casa(); m.vi = lista(m.vi).filter(x => x !== c.id).concat(c.id).join(','); }
};
const some = () => { while (J.S[J.i] === 'obra' && !J.h.length) J.i++; };
// o que acontece no caminho até a próxima cena: ecos e despedidas
const caminho = ate => { const l = J.e.map(k => { const [id, i] = k.split('.'), c = S[id], e = c[4][+i][4]; return { k, y: e[0], t: e[1], de: c[0] }; }); const f = EPOCA.findIndex(e => J.a <= e[1]), g = EPOCA.findIndex(e => ate <= e[1]); if (g > f) l.push({ sai: f, y: EPOCA[f][1], t: X.FAM[f + 1][J.v[f]].sai }); return l.filter(x => x.y <= ate).sort((a, b) => a.y - b.y || (a.sai != null ? 1 : -1)); };
const escond = () => J.h.length + (J.m.ct === 'esc' && !J.m.ctk ? 1 : 0) + (J.m.la && !J.m.laa && !J.m.lak ? 1 : 0);
const PL = { '2c': 'ALFAIATE', '3b': 'PENSÃO', '4b': 'VAI DAR CERTO' };
const dados = (w, y) => { const m = J.m, o = w || [J.p, J.q, J.s, escond()], at = k => (m[k] && (!y || y >= m[k]) ? m[k] : 0); return { p: o[0], q: o[1], s: o[2], n: o[3], f: EPOCA.map((e, i) => ({ y0: e[0], y1: e[1], cor: X.FAM[i + 1][J.v[i]].cor, placa: PL[i + 1 + 'abc'[J.v[i]]] })), arv: J.T.includes('mg') ? { y: 1928, m: 1, c: m.mgc, b: m.mgb, bal: 1 } : { y: 1931, bal: J.v[1] === 1 }, pux: at('pux'), and: at('an'), gato: at('gato'), cao: m.cao ? [1933, 1946] : 0, pn: at('pnova'), bt: m.bt }; };

// ===== O FINAL: a soma do que a casa virou com o último gesto. Final já visto pesa menos
const decide = g => {
  const m = J.m, { p, q, s } = J, fi = lista(casa().fi), r = g === 'ranger', l = g === 'luz', z = g === 'quieta', n = {
    demolida: (z ? 6 : 0) + (10 - p) * 0.35, batente: (z ? 5 : 0) + (m.bt ? 3 : 0) + (p < 4 ? 1 : 0), viagem: (z ? 4.5 : l ? 3 : 0) + p * 0.3, tombada: (r ? 4 : 0) + (m.tom ? 4 : 0) + (m.tom2 ? 3 : 0) + s * 0.12, teimosa: (r ? 5 : 0) + p * 0.3 + (q > 6 ? 0.6 : 0),
    pousada: (r ? 3.6 : l ? 3.4 : 0) + (m.fam ? 3 : m.osv ? 2 : 0) + s * 0.14, comprada: (l ? 4.5 : 0) + (m.volta ? 4 : 0) + q * 0.1, biblioteca: (l ? 4.6 : 0) + q * 0.22 };
  for (const k in n) n[k] -= fi[fi.length - 1] === k ? 6 : fi.includes(k) ? 3 : 0; return FINS.slice().sort((a, b) => n[b] - n[a])[0];
};
const textoFim = () => {
  const m = J.m, F = X.FIM[J.z], co = J.h.map(k => X.COISA[k].n); if (m.ct === 'esc' && !m.ctk) co.unshift('uma carta de 1961'); m.tem = co.length ? 1 : 0;
  const o = { coisas: junta(co), gente: J.T.map(k => fmt(X.VEIO[k], 2026)).join(' ') }; return { F, t: F.t.map(x => fmt(x, 2026, o)), f: fmt(F.f, 2026) };
};
const plateia = () => { const l = []; const poe = (k, o) => { const p = comIdade(k, 2026); if (p) l.push(Object.assign(p, o)); }; if (J.z === 'comprada') { poe('X'); poe('A5'); } else if (J.z === 'biblioteca') ['K5', 0, 1, 2, 3].forEach((k, i) => (k === 'K5' ? poe(k) : l.push({ id: 'kzc' + i, first: 'c' + i, g: i % 2 ? 'f' : 'm', age: 6 + i, alive: true, bond: 90, av: { skin: (J.sd + i * 2) % 7, hair: i % 4, style: (J.sd + i) % 6, eye: i % 3, cs: i * 13 } }))); else if (J.z === 'demolida') ['K2', 'K3', 'K4', 'A5', 'K5'].concat(J.T.includes('ho') ? ['H'] : J.T.includes('po') ? ['B4'] : J.T.includes('ct') ? ['Z'] : []).forEach(k => poe(k)); else ['A5', P.B5 ? 'B5' : '', 'K5'].forEach(k => k && poe(k)); if (J.L && J.L.o < 2023) poe('L'); return l; };
const neto = () => ({ p: { id: 'kzneto', first: 'neto', g: J.sd % 2 ? 'f' : 'm', age: 6, alive: true, bond: 90, av: Object.assign({}, P.X.p.av, { glasses: false, beard: false, style: J.sd % 6 }) } });
const quadroFim = () => A.final(dados(null, 2026), J.z, plateia(), neto());

// ===== O PALCO
let tok = 0, viva = false, tela = '', tocou = null, tecla = false;
const poe = (id, s) => { const e = $(id); if (e) e.innerHTML = s; };
const pinta = (y, o = {}) => { poe('kzS', A.fachada(dados(null, y), y, Object.assign({ h: 'd' }, o))); };
const marca = (y, sub) => { poe('kzAno', `<b>${Math.floor(y)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}`); };
const espera = ms => { const k = tok; return new Promise(r => setTimeout(() => { if (k === tok) r(); }, ms)); };
// os anos correm: a rua cresce em volta
const corre = async (de, ate, o) => { const n = calmo() ? 0 : Math.min(6, Math.floor(ate - de)); for (let i = 1; i < n; i++) { const y = Math.floor(de + (ate - de) * i / n); pinta(y, { h: 'd' }); marca(y); if (i % 2) try { B.som.tone(300 + i * 24, 0.05, 'sine', 0.02); } catch (e) { } await espera(150); } pinta(ate, o); };
const elenco = (q, y, o = {}) => [...new Set(q.match(/[A-Z]\d?/g) || [])].map(k => comIdade(k, y)).filter(Boolean).slice(0, 3).map(p => Object.assign(p, p.av && p.id === 'kzL' ? { L: 1 } : {}, o));
const FX = {
  luz: () => `<g class="kz-raio"><path d="M300 -20L112 250H252Z" fill="#ffe9a0" opacity=".38"/><path d="M300 -20L150 250H214Z" fill="#fff6cc" opacity=".4"/></g>`,
  vento: () => [0, 1, 2].map(i => `<path class="kz-sopro" style="animation-delay:${i * 0.15}s" pathLength="100" d="M20 ${196 + i * 16}Q130 ${160 + i * 18} 236 ${204 + i * 12}q24 6 18 -10q-8 -10 -16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join(''),
  agua: () => [0, 1, 2, 3, 4].map(i => `<path class="kz-gota" style="animation-delay:${i * 0.24}s" d="M${108 + i * 36} 168q5 8 0 11q-5 -3 0 -11z" fill="#7cc4ec" stroke="#fff" stroke-width=".8"/>`).join(''),
  derrubar: () => `<g class="kz-cai"><path d="M-9 -4L0 -8L9 -4L0 2Z" fill="#c8643c" stroke="#5a2a1a" stroke-width="1"/></g><g class="kz-po">${[-14, -4, 7, 16].map((x, i) => `<circle cx="${230 + x}" cy="${244 - (i % 2) * 4}" r="${5 + i % 3}" fill="#e9dcc4" opacity=".8"/>`).join('')}</g>`,
  esconder: () => '<circle class="kz-pisca" cx="226" cy="232" r="13" fill="#ffd34a" opacity=".6"/>'
};
const SOM = { ranger: [[150, 0.16, 'sawtooth'], [136, 0.2, 'sawtooth'], [165, 0.14, 'sawtooth'], [122, 0.26, 'sawtooth']], emperrar: [[110, 0.09, 'square'], [92, 0.14, 'square']], luz: [[523, 0.5, 'sine'], [659, 0.5, 'sine'], [784, 0.7, 'sine']], apagar: [[220, 0.12, 'triangle'], [110, 0.3, 'triangle']], agua: [[1180, 0.07, 'sine'], [990, 0.07, 'sine'], [1320, 0.08, 'sine']], derrubar: [[700, 0.05, 'square'], [240, 0.12, 'triangle'], [120, 0.2, 'triangle']], esconder: [[420, 0.09, 'triangle'], [330, 0.14, 'triangle']], segurar: [[98, 0.5, 'triangle'], [104, 0.6, 'triangle']], vento: [[260, 0.4, 'sine'], [310, 0.5, 'sine'], [250, 0.6, 'sine']], quieta: [[196, 0.6, 'sine']] };
const toca = g => { (SOM[g] || []).forEach(([f, d, t], i) => { try { B.som.tone(f, d, t, t === 'sine' || t === 'triangle' ? 0.05 : 0.018, i * 0.13); } catch (e) { } }); treme(g === 'ranger' || g === 'emperrar' ? [14, 40, 14] : 12); };
const gesto = (g, c, o = {}) => { const p = $('kzPalco'); if (!p) return; p.dataset.g = ''; pinta(c.y, Object.assign({ h: c.h, gente: elenco(c.q, c.y, { m: g === 'apagar' ? 'neutro' : 'riso' }), apaga: g === 'apagar', luz: g === 'luz', olho: g === 'esconder' ? 'p' : '', porta: g === 'vento' }, o)); poe('kzF', FX[g] ? FX[g]() : ''); void p.offsetWidth; p.dataset.g = g; toca(g); };

// ===== O TEXTO E OS BOTÕES
const IC = { ranger: '🪵', emperrar: '🚪', luz: '☀️', apagar: '🌙', agua: '💧', derrubar: '💥', esconder: '🤫', segurar: '💪', vento: '🍃', quieta: '😶' };
const diz = l => { const e = $('kzTxt'); if (!e) return; e.innerHTML = [].concat(l).filter(Boolean).map(x => (typeof x === 'string' ? `<p>${esc(x)}</p>` : `<p class="${x.c}">${esc(x.t)}</p>`)).join(''); e.scrollTop = 0; e.classList.remove('mais'); setTimeout(sobra, 60); };
const sobra = () => { const e = $('kzTxt'); if (!e) return false; const n = e.scrollHeight - e.clientHeight - e.scrollTop > 9; e.classList.toggle('mais', n); return n; };
// o botão novo nasce onde estava o antigo: o segundo toque de um toque duplo não vale
const botoes = l => { const e = $('kzBts'); if (!e) return; const t0 = performance.now(); tocou = null; e.innerHTML = l.map((b, i) => `<button class="btn ${b.c || ''}" data-i="${i}">${b.g ? `<i aria-hidden="true">${IC[b.g]}</i>` : ''}<span>${esc(b.t)}</span></button>`).join(''); e.querySelectorAll('button').forEach(x => { x.onclick = () => { if (performance.now() - t0 < 260) return; if (!l[+x.dataset.i].g) sfx('tap'); l[+x.dataset.i].fn(); }; }); if (tecla && l.length) e.querySelector('button').focus({ preventScroll: true }); };
const cont = (t = 'Continuar') => new Promise(res => { const k = tok; let ok = false; const f = () => { if (ok || k !== tok) return; if (sobra()) { const e = $('kzTxt'); e.scrollTop += e.clientHeight - 34; sobra(); return; } ok = true; botoes([]); res(); }; botoes([{ t, c: 'primary', fn: f }]); setTimeout(() => { if (!ok && k === tok) tocou = f; }, 400); });
const clica = (id, fn) => { const e = $(id); if (e) e.onclick = () => { sfx('tap'); fn(); }; };
const folha = (html, cls = '') => { const e = $('kzEsc'); if (!e) return; e.innerHTML = html; e.hidden = !html; e.className = 'kz-esc ' + cls; e.scrollTop = 0; const m = document.querySelector('#scr-kz .kz-meio2'); if (m) m.style.visibility = html ? 'hidden' : ''; tocou = null; if (html && tecla) { const b = e.querySelector('button'); if (b) b.focus({ preventScroll: true }); } };

// ===== UMA CENA
const mostra = () => {
  ++tok; tela = 'cena'; const id = J.S[J.i], c = cena(id), k = EPOCA.findIndex(e => c.y <= e[1]); pinta(c.y, { h: c.h, gente: elenco(c.q, c.y) }); poe('kzF', ''); $('kzPalco').dataset.g = ''; marca(c.y, familia(k)); diz(fmt(c.t, c.y));
  botoes(c.o.map((o, i) => ({ t: fmt(o[1], c.y), g: o[0], c: 'op', fn: () => faz(c, i) })));
};
const faz = async (c, i) => {
  ++tok; const o = c.o[i], t = fmt(o[2], c.y); aplica(c, i); if (c.id === 'prop') { J.z = decide(o[0]); J.f = 'fim'; } let ref = ''; if (/^c[2-5][abc]$/.test(c.id)) { J.p = lim(J.p + 1.6, 0, 9); const k = +c.id[1]; ref = fmt(X.REFORMA[k - 2][J.v[k - 1]], c.y); }
  guarda(); gesto(o[0], c); diz([{ c: 'kz-op', t: fmt(o[1], c.y) }, t, ref && { c: 'kz-ref', t: ref }]); await cont(c.id === 'prop' ? 'E então?' : 'Continuar'); avanca();
};
const avanca = async () => {
  ++tok; if (J.f === 'fim') return fim(); some(); const c = cena(J.S[J.i]); poe('kzF', ''); $('kzPalco').dataset.g = ''; diz(''); botoes([]);
  for (const x of caminho(c.y)) {
    const y = x.sai != null ? x.y + 0.5 : x.y; tela = 'eco'; const q = (x.t.match(/\{[A-Z]\d?\}/g) || []).join('') + (x.sai != null ? 'A' + (x.sai + 1) : ''); await corre(J.a, y, { h: x.sai != null || x.y % 3 === 0 ? 't' : 'd', gente: elenco(q, x.y, x.sai != null ? { m: 'neutro' } : {}) }); marca(x.y, x.sai != null ? 'Despedida' : ''); const t = fmt(x.t, x.y); J.a = x.y;
    if (x.sai != null) { J.w[x.sai] = [J.p, J.q, J.s, escond()]; J.q = Math.round(J.q * 55) / 100; J.p = lim(J.p - 1.5, 0, 10); J.a = x.y + 0.5; } else { J.e = J.e.filter(k => k !== x.k); J.r.push([x.de, x.y, t]); J.q = lim(J.q + 0.5, 0, 10); sfx('ach'); }
    guarda(); diz([x.sai == null && { c: 'kz-lem', t: `Isso começou em ${x.de}` }, t]); await cont();
  }
  diz(''); await corre(J.a, c.y, { h: c.h }); mostra();
};

// ===== O FIM
const svgFim = c => A.svg(quadroFim(), '0 0 360 300', c);
const fim = () => {
  ++tok; tela = 'fim'; const m = casa(), { F, t, f } = textoFim(); m.fi = lista(m.fi).filter(x => x !== J.z).concat(J.z).join(','); guarda(); sfx('ach');
  folha(`<div class="kz-fim">${svgFim('kz-qf')}<h2>${esc(F.n)}</h2>${t.map(x => `<p>${esc(x)}</p>`).join('')}<p class="kz-pens">${esc(f)}</p><div class="kz-fb"><button class="btn primary" id="kzUlt">Ver os cem anos</button></div></div>`); clica('kzUlt', termina);
};
// o álbum guarda só o que precisa para se desenhar de novo
const termina = () => { const m = casa(), { f } = textoFim(); J.w[4] = [J.p, J.q, J.s, escond()]; const r = J.r.slice().sort((a, b) => b[1] - b[0] - (a[1] - a[0])).slice(0, 5).sort((a, b) => a[1] - b[1]), q = { sd: J.sd, v: J.v, T: J.T, S: J.S, i: J.S.length, a: 2026, p: J.p, q: J.q, s: J.s, m: J.m, h: J.h, r, w: J.w, L: J.L, f: 'fim', z: J.z, u: f }; m.n = (m.n || 0) + 1; m.al = [JSON.stringify(q)].concat(String(m.al || '').split('\n').filter(Boolean)).slice(0, 3).join('\n'); m.cur = ''; grava(true); album(0); };
KZ.albuns = () => String((st() || {}).al || '').split('\n').map(le).filter(q => q && X.FIM[q.z]);
const FOTOS = [1926, 1943, 1962, 1981, 2002], mini = i => (i > 4 ? quadroFim() : A.fachada(dados(i ? J.w[i - 1] || [6, 5, 3, 0] : [8, 3, 0, 0], FOTOS[i]), FOTOS[i], { h: ['m', 'd', 't', 'd', 't'][i], mini: 1 }));
const frases = () => [J.m.cmt && !/demolida|batente/.test(J.z) ? X.COMETA : '', J.L ? fmt(X.NASCEU, 2026) : ''].filter(Boolean);
const album = i => {
  ++tok; J = KZ.albuns()[i]; if (!J) return inicio(); P = povo(J); tela = 'fim'; const F = X.FIM[J.z];
  folha(`<div class="kz-alb"><h2>Cem anos de uma casa</h2><p class="kz-sub">1926 a 2026. ${esc(F.n)}.</p><div class="kz-seis">${[0, 1, 2, 3, 4, 5].map(k => `<figure>${A.svg(mini(k), k > 4 ? '0 0 360 300' : '40 66 280 226')}<figcaption>${k > 4 ? 2026 : FOTOS[k]}</figcaption></figure>`).join('')}</div>${J.r.length ? `<h3>O que voltou</h3><ul>${J.r.map(x => `<li><b>${x[0]} → ${x[1]}</b>${esc(x[2])}</li>`).join('')}</ul>` : ''}${frases().map(x => `<p class="kz-nas">${esc(x)}</p>`).join('')}<p class="kz-pens">${esc(J.u || '')}</p></div>
  <div class="kz-fb"><button class="btn primary" id="kzImg">Guardar a página</button><button class="btn" id="kzMais">Ser outra casa</button><button class="btn ghost" id="kzTit">Voltar</button></div>`, 'papel');
  clica('kzImg', () => imagem($('kzImg'))); clica('kzMais', () => { nova(); guarda(); folha(''); mostra(); }); clica('kzTit', KZ.sai);
};
const quebra = (x, t, w) => { const l = []; let a = ''; for (const p of t.split(' ')) { if (a && x.measureText(a + ' ' + p).width > w) { l.push(a); a = p; } else a = a ? a + ' ' + p : p; } return l.concat(a); };
const carrega = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
const pagina = async () => {
  const W = 1080, M = 56, cv = document.createElement('canvas'), x = cv.getContext('2d'), Tt = "Fredoka, Nunito, sans-serif", Tb = 'Nunito, sans-serif', cor = ['#fbf6ea', '#2b2430', '#7a6a58']; try { await Promise.all([document.fonts.load('600 40px Fredoka'), document.fonts.load('700 30px Nunito')]); } catch (e) { }
  const L = []; x.font = `700 31px ${Tb}`; for (const r of J.r.slice(-4)) L.push([`${r[0]} → ${r[1]}`, quebra(x, r[2], W - M * 2)]); x.font = `italic 700 32px ${Tb}`; const pe = [J.u].concat(J.L ? fmt(X.NASCEU, 2026) : []).flatMap(t => quebra(x, t, W - M * 2)), lw = (W - M * 2 - 24) / 2, lh = lw * 226 / 280, top = 214, H = Math.round(top + (lh + 62) * 3 + L.reduce((s, l) => s + 50 + l[1].length * 40 + 12, 0) + pe.length * 42 + 150);
  cv.width = W; cv.height = H; x.fillStyle = cor[0]; x.fillRect(0, 0, W, H); x.fillStyle = cor[1]; x.font = `600 68px ${Tt}`; x.fillText('Cem anos de uma casa', M, 104); x.fillStyle = cor[2]; x.font = `600 36px ${Tt}`; x.fillText(`1926 a 2026. ${X.FIM[J.z].n}.`, M, 162);
  for (let k = 0; k < 6; k++) { const a = M + (k % 2) * (lw + 24), b = top + Math.floor(k / 2) * (lh + 62), im = await carrega(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(lw)}" height="${Math.round(lh)}" viewBox="${k > 4 ? '0 9 360 291' : '40 66 280 226'}" preserveAspectRatio="xMidYMax slice">${mini(k)}</svg>`); x.save(); x.beginPath(); x.rect(a, b, lw, lh); x.clip(); x.drawImage(im, a, b, lw, lh); x.restore(); x.fillStyle = cor[1]; x.font = `600 32px ${Tt}`; x.fillText(String(k > 4 ? 2026 : FOTOS[k]), a, b + lh + 38); }
  let y = top + (lh + 62) * 3 + 32; for (const [a, l] of L) { x.fillStyle = '#b5482c'; x.font = `600 30px ${Tt}`; x.fillText(a, M, y); x.fillStyle = cor[1]; x.font = `700 31px ${Tb}`; l.forEach((t, i) => x.fillText(t, M, y + 40 + i * 40)); y += 62 + l.length * 40; }
  x.fillStyle = cor[1]; x.font = `italic 700 32px ${Tb}`; pe.forEach((t, i) => x.fillText(t, M, y + 14 + i * 42)); x.fillStyle = cor[2]; x.font = `600 32px ${Tt}`; x.textAlign = 'right'; x.fillText(B.MARCA, W - M, H - 44); return cv;
};
const imagem = async bt => {
  const txt = bt.textContent; bt.disabled = true;
  try {
    const cv = await pagina(), blob = await new Promise(r => cv.toBlob(r, 'image/png')), nome = 'bobolife-cem-anos-de-uma-casa.png'; let arq = null; try { arq = new File([blob], nome, { type: 'image/png' }); } catch (e) { }
    bt.textContent = await B.mandaImg(blob, nome, 'Fui uma casa por cem anos. Vi cinco famílias e nenhuma limpou a calha.') === 'baixou' ? 'Página guardada' : 'Prontinho';
  } catch (e) { console.error('kz imagem', e); bt.textContent = 'Não deu para guardar'; }
  bt.disabled = false; setTimeout(() => { if (bt.isConnected) bt.textContent = txt; }, 2600);
};

// ===== ENTRAR E SAIR
const inicio = () => {
  ++tok; tela = 'inicio'; folha(''); nova(); pinta(1926, { h: 'm' }); marca(1926); const n = KZ.albuns().length; diz(['Cem anos, cinco famílias e um gesto por vez.', 'Ninguém sabe que você está prestando atenção.']);
  botoes([{ t: 'Ser a casa', c: 'primary', fn: () => { guarda(); mostra(); } }].concat(n ? [{ t: 'Ver a última casa que você foi', c: 'ghost', fn: () => album(0) }] : []));
};
const retoma = () => {
  tela = 'entre'; const y = J.a, k = EPOCA.findIndex(e => y <= e[1]); pinta(y, { h: 't' }); marca(y, familia(k)); diz(J.f === 'fim' ? 'Faltou só o final.' : J.i ? 'Você parou aqui. A casa ficou esperando. Ela é boa nisso.' : 'A tinta ainda está fresca.'); let q = 0;
  const l = () => botoes([{ t: 'Continuar', c: 'primary', fn: avanca }, { t: q ? 'Derrubar esta? Toque de novo' : 'Começar outra casa', c: 'ghost', fn: () => { if (!q++) return l(); casa().cur = ''; J = null; grava(true); inicio(); } }]); l();
};
let notaT = 0; const nota = s => { const e = $('kzNota'); if (!e) return; e.textContent = s; e.classList.add('on'); clearTimeout(notaT); notaT = setTimeout(() => e.classList.remove('on'), 1900); };
const secao = () => {
  if ($('scr-kz')) return; const s = document.createElement('section'); s.id = 'scr-kz'; s.className = 'scr';
  s.innerHTML = '<div class="kz-meio"><div class="kz-meio2"><div class="kz-palco" id="kzPalco"><svg viewBox="0 -60 360 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g id="kzS"></g><g id="kzF"></g></svg><div id="kzAno" class="kz-ano" role="status"></div><p id="kzNota" role="status"></p></div><div class="kz-pan"><div id="kzTxt" aria-live="polite"></div><div class="kz-bts" id="kzBts"></div></div></div><div class="kz-esc" id="kzEsc" hidden></div></div><button class="kz-sai" id="kzSai" aria-label="Voltar para a tela inicial">‹</button>';
  $('app').insertBefore(s, $('sheet') || null); clica('kzSai', () => KZ.sai()); $('kzTxt').onscroll = sobra;
  $('kzPalco').onclick = () => { tecla = false; if (tocou) { sfx('tap'); return tocou(); } if (tela === 'cena') { const p = $('kzPalco'); p.dataset.g = ''; void p.offsetWidth; p.dataset.g = 'ranger'; toca('ranger'); nota(um(X.TOQUE)); } };
  s.addEventListener('pointerdown', () => { tecla = false; }); document.addEventListener('keydown', e => { if (!viva) return; tecla = true; if (e.key === 'Escape') { e.stopPropagation(); KZ.sai(); } });
};
const musica = () => { try { const T = B.music && B.music.T; if (T && T.moodFor && !T.moodFor._kz) { const m0 = T.moodFor; T.moodFor = function (s) { return s && s.screen === 'kz' ? (tela === 'fim' || tela === 'eco' ? 'elder' : 'kid') : m0.apply(this, arguments); }; Object.assign(T.moodFor, m0, { _kz: true }); } } catch (e) { } };
const entra = () => { secao(); musica(); if (UI().close) UI().close(); UI().show('kz'); viva = true; ++tok; folha(''); diz(''); botoes([]); poe('kzF', ''); };
KZ.abre = () => { entra(); J = KZ.cur(); if (J) { P = povo(J); retoma(); } else inicio(); };
KZ.sai = () => { ++tok; viva = false; tocou = null; J = P = null; folha(''); B.screens.title(); };
KZ._ = { FIO, AVULSA, nova, cena, aplica, some, caminho, decide, fmt, textoFim, dados, elenco, comIdade, familia, povo, le, escond, quadroFim, pagina, mini, get J() { return J; }, set J(v) { J = v; P = v ? povo(v) : null; }, get P() { return P; }, get tela() { return tela; } };

// ===== A PORTA
const pl = n => (n === 1 ? '1 casa' : n + ' casas');
const item = { id: 'kz', n: 'Ser a casa', d: 'Cem anos, cinco famílias, e ninguém sabe que você está prestando atenção.', c: '#ffd9c2', abre: () => KZ.abre(),
  arte: () => { const j0 = J, p0 = P; try { J = KZ.cur() || KZ.albuns()[0] || le(JSON.stringify({ sd: 7, v: [0, 0, 0, 0, 0], T: ['ct', 'la', 'bt'], S: Array(10).fill('prop'), m: {}, p: 8, q: 7, s: 0, a: 1944 })); P = povo(J); return A.svg(A.fachada(dados(null, J.a), J.a, { h: 'd', mini: 1 }), '88 92 184 168'); } finally { J = j0; P = p0; } },
  cur: () => { const c = KZ.cur(); return c ? { t: String(Math.floor(c.a)) } : null; },
  tem: () => { const s = st() || {}, v = lista(s.fi), n = s.n || 0; return { t: n ? pl(n) : '', o: 'finais', l: FINS.map(k => [v.includes(k), X.FIM[k].ic, X.FIM[k].n, X.FIM[k].p]) }; } };
if (B.sys.outra && B.sys.outra.L) B.sys.outra.L.push(item); else B.TITLE.push({ id: 'kz', icon: '🏠', get t() { const c = item.cur(); return c ? `A casa em ${c.t}` : 'Ser a casa'; }, fn: () => KZ.abre() });

// ===== NA VIDA COMUM: uma casa cumprimenta. Uma linha, no lugar de uma de rotina, no máximo uma vez, só para quem já terminou uma casa.
// Quem decide é a marca G.kz, posta na infância: depois disso a vida não olha mais para o meta, e o "E se?" conta a mesma
B.on('year', g => { if (g.kz == null && g.me.age < 9 && (st() || {}).n) g.kz = 1; });
B.ev({ id: 'kz_rua', min: 10, max: 95, p: 0.02, once: true, cor: 2, dx: 'Uma casa antiga', icon: '🏠', cond: g => !!g.kz && !g.prison && !(B.away && B.away()), fx: () => B.pick(X.VIDA) });

// ===== ESTILO
B.css(`
#scr-kz{overflow:hidden;user-select:none;-webkit-user-select:none}
#scr-kz svg{--tg:0}
.kz-sai{position:absolute;left:8px;top:calc(8px + env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;background:#1e1b2eb8;color:#fff;font:600 28px/1 var(--f-t);padding:0 3px 4px 0;z-index:9}
.kz-meio,.kz-meio2{position:relative;flex:1;min-height:0;display:flex;flex-direction:column}
.kz-palco{position:relative;flex:0 1 auto;width:100%;aspect-ratio:1;min-height:158px;overflow:hidden;background:#6fbfe4}
.kz-palco>svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.kz-ano{position:absolute;right:12px;top:calc(8px + env(safe-area-inset-top));text-align:right;color:#fff;pointer-events:none;text-shadow:0 2px 0 #1e1b2e,0 0 10px #1e1b2eb0;max-width:70%}
.kz-ano b{display:block;font:700 42px/1 var(--f-t);letter-spacing:.5px;font-variant-numeric:tabular-nums}
.kz-ano span{display:inline-block;font:600 15px/1.2 var(--f-t);background:#1e1b2eb8;border-radius:9px;padding:3px 9px;margin-top:5px;text-shadow:none}
#kzNota{position:absolute;left:50%;bottom:10px;margin:0;width:max-content;max-width:86%;background:#fff;color:#1e1b2e;font:700 15px/1.3 var(--f-b);border-radius:14px;padding:7px 13px;opacity:0;transform:translate(-50%,8px);transition:opacity .2s,transform .2s;pointer-events:none}
#kzNota.on{opacity:1;transform:translate(-50%,0)}
.kz-pan{flex:1 0 auto;max-height:100%;min-height:0;display:flex;flex-direction:column;padding:14px 16px calc(14px + env(safe-area-inset-bottom));gap:11px;overflow:hidden}
#kzTxt{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;max-width:460px;width:100%;margin:0 auto}
#kzTxt p{margin:0 0 8px;font:600 17px/1.44 var(--f-b);text-wrap:pretty;animation:kzapa .35s ease-out both}
#kzTxt.mais{-webkit-mask:linear-gradient(#000 calc(100% - 34px),#0000)}
#kzTxt .kz-op{font:600 15px/1.3 var(--f-t);color:var(--tx2)}
#kzTxt .kz-lem{display:inline-block;font:600 14px/1.3 var(--f-t);background:var(--sun);color:#1e1b2e;border-radius:9px;padding:3px 10px}
#kzTxt .kz-ref{color:var(--tx2);font-style:italic}
@keyframes kzapa{from{opacity:0;transform:translateY(5px)}}
.kz-bts{flex:none;display:flex;flex-direction:column;gap:8px;max-width:460px;width:100%;margin:0 auto}
.kz-bts:empty{display:none}
#scr-kz .btn{white-space:normal;line-height:1.2}
.kz-bts .op{justify-content:flex-start;text-align:left;gap:11px;padding:9px 14px;font-size:16.5px;min-height:50px}
.kz-bts .op i{font-style:normal;font-size:20px;flex:none;width:1.35em;text-align:center}
.kz-esc{position:absolute;inset:0;overflow-y:auto;background:var(--bg);z-index:5;padding:0 0 calc(18px + env(safe-area-inset-bottom))}
.kz-esc[hidden]{display:none}
.kz-fim{max-width:520px;margin:0 auto}
.kz-qf{display:block;width:100%;aspect-ratio:360/300;max-height:46vh}
.kz-fim h2{font:600 29px/1.1 var(--f-t);margin:16px 18px 8px}
.kz-fim p{margin:0 18px 10px;font:600 17px/1.45 var(--f-b);text-wrap:pretty}
.kz-fim .kz-pens,.kz-alb .kz-pens{font:600 19px/1.35 var(--f-t);border-left:4px solid var(--sun);padding-left:12px}
.kz-fb{display:flex;flex-direction:column;gap:8px;max-width:460px;margin:16px auto 0;padding:0 18px}
.kz-esc.papel{background:#e6d9c0;padding-top:calc(60px + env(safe-area-inset-top))}
.kz-alb{background:#fbf6ea;color:#2b2430;margin:0 12px;border-radius:6px;padding:18px 15px 16px;box-shadow:0 3px 0 #b9a98a}
.kz-alb h2{font:600 26px/1.1 var(--f-t);margin:0}.kz-alb h3{font:600 18px var(--f-t);margin:16px 0 4px}
.kz-sub{margin:4px 0 12px;font:700 15px/1.3 var(--f-b);color:#6d5f50}
.kz-seis{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.kz-seis figure{margin:0;background:#fff;padding:5px 5px 3px;box-shadow:0 1px 4px #5a46305c}
.kz-seis svg{width:100%;aspect-ratio:280/226;display:block}
.kz-seis figcaption{font:600 15px/1.5 var(--f-t);text-align:center}
.kz-alb ul{list-style:none;margin:0;padding:0}
.kz-alb li{padding:8px 0;border-top:1px solid #e2d6bf;font:600 15.5px/1.38 var(--f-b)}
.kz-alb li b{display:block;font:600 14.5px/1.3 var(--f-t);color:#a63c22}
.kz-alb .kz-nas{font:600 16px/1.4 var(--f-b);background:#fff0c4;border-radius:10px;padding:9px 12px;margin:10px 0 0}
.kz-alb .kz-pens{margin:14px 0 0}
.papel .btn.ghost{background:none;box-shadow:none;color:#4a3d30}
.kz-eu{transform-origin:180px 238px}
[data-g=ranger] .kz-eu{animation:kzran .16s ease-in-out 5 alternate}
[data-g=emperrar] .kz-eu{animation:kzemp .3s ease-out 2}
[data-g=segurar] .kz-eu{animation:kzseg 1.5s ease-in-out}
[data-g=derrubar] .kz-eu{animation:kzemp .22s ease-out .1s}
[data-g=quieta] .kz-eu{animation:kzsol 1.6s ease-in-out}
@keyframes kzran{from{transform:skewX(-1.3deg)}to{transform:skewX(1.3deg)}}
@keyframes kzemp{30%{transform:translateX(-3.4px)}70%{transform:translateX(2.6px)}}
@keyframes kzseg{25%,70%{transform:scale(1.02,.968)}80%{transform:scale(.995,1.012)}}
@keyframes kzsol{50%{transform:scale(1.006,.988)}}
.kz-raio{animation:kzrai 2.2s ease-out both}@keyframes kzrai{0%{opacity:0}35%{opacity:1}100%{opacity:.55}}
.kz-sopro{stroke-dasharray:100;animation:kzsop 1.5s ease-in-out both}@keyframes kzsop{0%{stroke-dashoffset:100;opacity:0}25%{opacity:.9}70%{stroke-dashoffset:0;opacity:.8}100%{stroke-dashoffset:-70;opacity:0}}
.kz-gota{animation:kzgot 1s ease-in 2 both}@keyframes kzgot{0%{transform:translateY(-6px);opacity:0}15%{opacity:1}100%{transform:translateY(74px);opacity:0}}
.kz-cai{transform:translate(232px,246px) rotate(210deg);animation:kzcai .75s ease-in both}@keyframes kzcai{0%{transform:translate(214px,130px)}100%{transform:translate(232px,246px) rotate(210deg)}}
.kz-po{transform-origin:232px 246px;animation:kzpo 1s ease-out .7s both}@keyframes kzpo{0%{opacity:0;transform:scale(.3)}30%{opacity:1}100%{opacity:0;transform:scale(1.7)}}
.kz-pisca{animation:kzpis 1.3s ease-out both;transform-origin:226px 232px}@keyframes kzpis{0%{transform:scale(0)}40%{transform:scale(1.2)}100%{transform:scale(.2);opacity:0}}
.kz-bri{animation:kzbri 2.4s ease-in-out infinite}@keyframes kzbri{50%{opacity:.25}}
.kz-olho{transform-origin:180px 140px;animation:kzolh 5s linear infinite}@keyframes kzolh{0%,93%,100%{transform:none}96%{transform:scaleY(.1)}}
.kz-fum{animation:kzfum 5s ease-in-out infinite alternate}@keyframes kzfum{to{transform:translate(4px,-5px)}}
.kz-nuv{animation:kznuv 40s ease-in-out infinite alternate}@keyframes kznuv{to{transform:translateX(34px)}}
.kz-and{animation:kzand 6s ease-in-out infinite alternate}@keyframes kzand{to{transform:translate(20px,-9px)}}
.kz-copa{transform-origin:0 -40px;animation:kzcop 5s ease-in-out infinite alternate}@keyframes kzcop{to{transform:rotate(1.6deg)}}
.kz-chu path{animation:kzchu .8s linear infinite}@keyframes kzchu{to{transform:translate(-40px,364px)}}
@media(min-height:760px){#kzTxt p{font-size:18.5px}}
@media(max-height:700px){.kz-pan{padding-top:10px;gap:8px}.kz-bts{gap:6px}.kz-bts .op{min-height:46px;padding:7px 12px}.kz-ano b{font-size:34px}}
@media(orientation:landscape) and (max-height:500px){.kz-meio2{flex-direction:row}.kz-palco{flex:0 0 44%;height:100%;min-height:0;aspect-ratio:auto}.kz-pan{flex:1 1 0;min-width:0;padding-right:calc(16px + env(safe-area-inset-right))}}
`);
})();
