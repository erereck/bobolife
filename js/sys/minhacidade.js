/* BoboLife — a cidade das suas vidas (prefixo bp_): cada vida terminada vira um lote numa rua que é só do jogador, e dá para nascer nela.
   CARREGAR DEPOIS de vidas_tela.js, datas_folhinha.js, minhacidade_txt.js, minhacidade_arte.js e bairro.js; ANTES de minhacidade_tela.js e de ese.js.

   Quase nada é guardado. A rua sai inteira dos registros de js/sys/vidas.js (B.meta.cl): qual prédio cada vida virou, a ordem e as frases são
   contas em cima do registro, e dão sempre o mesmo resultado. Entre vidas ficam só B.meta.cl.cn (o nome da cidade) e B.meta.cl.cu (a última
   vida já vista na rua, para inaugurar as novas). Registro que some leva o lote junto.
   Vida nascida na cidade, G.bp = { c: nome da cidade, N: vidas no dia do nascimento, v: [[nome, 'm'|'f', tipo, filhos]…] até 6 vidas passadas,
     a: [idade do eco da escola, da rua, da tarde], q: [qual frase de cada], e: quantos ecos já saíram, r: 1 se a rua da infância já tem nome }
   Tudo o que a vida precisa é sorteado no nascimento e mora em G.bp: o "E se?" repete igual sem ler B.meta. */
'use strict';
(function () {
const B = window.B, CL = B && B.sys && B.sys.vidas, X = B && B.sys && B.sys.minhaCidadeTxt, A = B && B.sys && B.sys.minhaCidadeArte;
if (!CL || !X || !A || !B.on) return;
const C = B.sys.minhaCidade = { X }, COD = CL.X.COD, LT = X.LOTE;
const mudo = () => !!(B.sys.ese && B.sys.ese.mudo), M = () => CL.M();
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ (h >>> 13)) >>> 0; };
C.hash = hash;

// ---------- o nome ----------
C.limpa = s => B.digitado(s, 40).replace(/[<>"&`|\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 22).trim();
C.nome = () => (typeof M().cn === 'string' ? C.limpa(M().cn) : '');
C.batiza = s => { const n = C.limpa(s); if (!n || mudo()) return false; M().cn = n; if (B.saveMeta) B.saveMeta(); return true; };
// três sugestões: duas com nome de quem já morou, uma avulsa
C.sugere = v => {
  const L = CL.vidas().filter(r => r.n.length <= 11), o = [], h = hash('nome' + v + CL.total());
  for (let i = 0; i < 2 && L.length; i++) { const r = L[(h + i * 7) % L.length], t = X.SUGERE[(h + i * 3 + v) % X.SUGERE.length](r.n, r.g); if (C.limpa(t) === t && !o.includes(t)) o.push(t); }
  for (let i = 0; o.length < 3 && i < 20; i++) { const t = X.SUGERE2[(h + v + i) % X.SUGERE2.length]; if (!o.includes(t)) o.push(t); } return o;
};

// ---------- uma vida, um lote ----------
// tudo o que esta vida poderia virar, do mais raro para o mais comum
const FIM = { azeitona: 'empada', raio: 'pararaio', casa: 'tapete', aventura: 'paraquedas' };
const DOX = { espaco: 'foguete', et: 'disco', realeza: 'castelo', presidente: 'planalto', everest: 'pico', recorde: 'coxinha', loteria: 'loterica', espiao: 'sombrinha', fuga: 'tunel', craque: 'estadio', novela: 'cine', reality: 'vidro', mafia: 'lavanderia', hit: 'casashow', canal: 'ringlight', eleito: 'viaduto', santo: 'fonte', vilao: 'casarao', fortuna: 'torre', fama: 'estatua', preso: 'cadeia', falencia: 'passaponto', tatuagem: 'mural', viagens: 'pousada', tres: 'cartorio', gemeos: 'geminadas', ouro: 'duascadeiras', estranho: 'laguinho', adotivo: 'parquinho', solteiro: 'controle', gato: 'gatos', cao: 'casinhacao' };
const pode = C.pode = (r, viva) => {
  const h = parseInt(r.h, 36) || 0, o = [], poe = t => { if (t && LT[t] && !o.includes(t)) o.push(t); };
  if (r.mk === 'g') return ['nuvem'];
  if (r.a < 13 && !viva) return ['balanco'];
  for (const k in DOX) if (r.tem[k]) poe(DOX[k]);
  if (r.a >= 100) poe('jequitiba'); if (r.p.length >= 2 || (r.p[0] && r.p[0] !== 'BR')) poe('farol'); if (r.kids >= 5) poe('puxadinhos'); if (r.w >= 5e6) poe('mansao');
  // quem foi cedo: só o feito muito raro fala mais alto que o ipê
  if (r.a < 25 && !viva) { const g = o.filter(t => LT[t][0] >= 8); return g.length ? g.sort((a, b) => LT[b][0] - LT[a][0]) : ['ipe']; }
  if (r.a >= 25) poe(FIM[r.m]);
  // empates entre feitos: cada vida desempata do seu jeito
  const gira = o.length ? h % o.length : 0, f = o.slice(gira).concat(o.slice(0, gira));
  const jobs = []; for (let i = r.j.length - 1; i >= 0; i--) jobs.push(X.OF[r.j[i]] || ''); for (let i = r.rm.length - 1; i >= 0; i--) if (r.rm[i] >= 0) { const j = r.j[i]; if (!j || !X.OF[j]) jobs.push(X.RAMO[r.rm[i]]); }
  const t = f.concat(jobs, r.s.slice().reverse().map(s => X.MAO[s])).filter((x, i, L) => x && LT[x] && L.indexOf(x) === i).map((x, i) => [x, i]);
  t.sort((a, b) => LT[b[0]][0] - LT[a[0]][0] || a[1] - b[1]);
  const z = t.map(x => x[0]);
  if (r.a >= 25 && !r.jobs.length && r.c.length <= 5) z.push('banco');
  z.push(r.w >= 3e5 || h % 3 === 0 ? 'sobrado' : 'casa'); return z;
};
// no mesmo quarteirão um prédio só repete quando a vida não tem outra coisa para mostrar (os raríssimos repetem sempre).
// Uma vida em cada dezesseis abre quarteirão novo, e quem decide é a marca dela, que nunca muda: apagar uma vida ou dobrar as mais
// velhas mexe no máximo com os vizinhos delas, nunca com a rua inteira
const tipos = (L, viva) => {
  const T = []; let uso = {};
  L.forEach((r, i) => {
    const P = pode(r, viva && i === L.length - 1), ant = T[i - 1]; if (hash(r.k) % 16 === 0) uso = {};
    const n = x => uso[x] || 0; let t = P[0];
    if (LT[t][0] < 9) t = P.find(x => !n(x) && x !== ant) || P.slice().sort((x, y) => (x === ant) - (y === ant) || n(x) - n(y))[0];
    uso[t] = n(t) + 1; T.push(t);
  });
  return T;
};

const LARG = {}, larg = (t, m) => LARG[t] || (LARG[t] = (m ? A.marco(t, { cid: 'Cidade', pop: 1, obra: 2030 }) : A.lote(t, { n: 'Ana', g: 'f', sd: 1, kids: 5 })).w);
C.artePara = r => ({ n: r.n, g: r.g, sd: (parseInt(r.h, 36) || 7) % 997 + 1, kids: r.kids });
let memo = null;
// a rua inteira, do começo da cidade para cá. Peça: { k: 'c' campo · 'a' casa antiga · 'l' vida · 'm' melhoria · 'o' obra · 't' terreno, x, w, … }
C.rua = () => {
  const L0 = CL.vidas(), fn = M().fn || 0, G = B.G, viva = G && G.me && !G.dead && !(G.cl && G.cl.ok) && !G.god ? G : null, cid = C.nome();
  const sel = [L0.length, L0[0] ? L0[0].k : '', fn, viva ? [viva.me.first, viva.me.age, viva.birthYear].join() : '', cid].join('|'); if (memo && memo.L0 === L0 && memo.sel === sel) return memo;
  const L = L0.slice().reverse(), T = tipos(L), N = fn + L.length, P = [], nt = {}, tem = {};
  P.push({ k: 'c', w: 118, e: 1 });
  const marco = i => { for (const m of X.MARCO) if (m[0] === i && (i > 1 || !P.some(p => p.k === 'm'))) P.push({ k: 'm', t: m[1], m, w: m[1] === 'letreiro' ? A.letreiroW(cid || 'Cidade') + 20 : larg(m[1], 1) }); };
  if (N) marco(1); // a placa de entrada vem antes de todo mundo
  for (let i = 1; i <= fn; i++) { const sd = hash('a' + i) % 997; P.push({ k: 'a', i, sd, w: A.antiga({ sd }).w }); marco(i); }
  L.forEach((r, j) => { const t = T[j]; nt[t] = (nt[t] || 0) + 1; tem[t] = 1; P.push({ k: 'l', r, t, i: fn + j + 1, v: nt[t] - 1, w: larg(t) }); marco(fn + j + 1); });
  if (viva) { const r = agora(viva), t = r && r.a >= 16 ? tipos(L.concat(r), 1).pop() : ''; P.push({ k: 'o', r, t, w: A.obra(obraD(viva, r, t)).w }); } else P.push({ k: 't', w: 128 });
  P.push({ k: 'c', w: 118 });
  let x = 0; P.forEach((p, i) => { p.x = x; p.n = i; x += p.w; });
  const piso = X.PISO.reduce((a, q, i) => (N >= q[0] ? i : a), 0);
  return (memo = { L0, sel, P, W: x, N, piso, tem, cid });
};
const agora = G => { try { return CL.agora(G); } catch (e) { console.error('bp obra', e); return null; } };
const obraD = (G, r, t) => ({ n: G.me.first, g: G.me.g, sd: 5, t, kids: r ? r.kids : 0, leg: `${G.me.first}, ${B.anos(G.me.age)}` });
C.obraD = p => obraD(B.G, p.r, p.t);
C.prefeito = () => CL.vidas().find(r => r.tem.presidente || r.tem.eleito) || null;

// ---------- as palavras ----------
const conc = C.conc = (r, s) => s.replace(/\{(n|N|do|o|ele|k|i)\}/g, (_, k) => (k === 'n' ? r.n : k === 'N' ? aum(r.n) : k === 'do' ? (r.g === 'f' ? 'da' : 'do') : k === 'o' ? (r.g === 'f' ? 'a' : 'o') : k === 'ele' ? (r.g === 'f' ? 'ela' : 'ele') : k === 'k' ? r.kids : B.anos(r.a)));
const aum = n => { const a = A.aumentativo(n); return a[0] + a.slice(1).toLowerCase(); };
C.titulo = p => conc(p.r, LT[p.t][1]);
C.frase = p => { const F = LT[p.t][2]; return conc(p.r, F[p.v % F.length]); };
const lugar = C.lugar = (r, t) => conc(r, X.LUGAR[t] || `${X.FEM.includes(t) ? 'a' : 'o'} ${LT[t][1].replace(/^(Casa|Banco|Estátua|Praça|Jardim|Terreno|Árvore|Mansão|Fonte|Mural|Cadeia|Sobrado|Laguinho|Parquinho) /, m => m.toLowerCase())}`);
C.uma = t => LT[t][3] || (t === 'banco' ? 'um banco de praça' : 'uma casa com café passado');
C.proximo = N => X.MARCO.find(m => m[0] > N) || null;
// três coisas que a cidade pede: ficam as mesmas até a próxima vida terminar
C.falta = () => { const R = C.rua(), o = Object.keys(LT).filter(t => LT[t][3] && LT[t][4] && !R.tem[t]).map(t => [t, hash(t + R.N) % 1000 - LT[t][0] * 40]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]); return o; };
const lista = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]); C.lista = lista;

// a notícia do dia: a mesma o dia inteiro, em qualquer visita
C.noticia = () => {
  const R = C.rua(), V = R.P.filter(p => p.k === 'l' && p.r.a >= 18), h = B.sys.datas && B.sys.datas.hoje ? B.sys.datas.hoje() : (d => ({ y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }))(new Date()), dia = `${h.y}-${h.m}-${h.d}`, s = hash(dia + '|' + R.N), cid = R.cid || 'a cidade';
  const e0 = X.DATA && X.DATA[h.k], esp = Array.isArray(e0) ? e0[h.i] : e0; if (!V.length) return esp ? esp : X.CARDAPIO[s % X.CARDAPIO.length];
  const rnd = q => hash(dia + q + R.N), quem = (t, fora) => { const L = V.filter(p => (!t || p.t === t) && (!fora || (p.r.k !== fora.k && p.r.n !== fora.n))); return L.length ? L[rnd('q' + t + (fora ? fora.k : '')) % L.length].r : null; };
  if (esp && rnd('esp') % 10 < 7) return esp;
  const op = []; X.NOTICIA.forEach((n, i) => { const a = quem(n[0] === 'x' ? '' : n[0]); if (!a) return; const b = n[1] ? quem(n[1] === 'x' ? '' : n[1], a) : null; if (n[1] && !b) return; op.push([() => n[2](a, b), i]); });
  const ms = new Set(R.P.filter(p => p.k === 'm').map(p => p.t)); X.NOTM.forEach((n, i) => { if (ms.has(n[0])) op.push([() => n[1](quem(''), cid, R.N, { pct: 86 + rnd('pc') % 9, antes: 97 + rnd('an') % 3 }), 100 + i]); });
  // fila embaralhada: um assunto só volta depois de todos os outros
  if (!op.length) return X.CARDAPIO[s % X.CARDAPIO.length]; op.sort((a, b) => hash(b[1] + '.' + R.N) - hash(a[1] + '.' + R.N)); return op[Math.floor(Date.UTC(h.y, h.m - 1, h.d) / 864e5) % op.length][0]();
};
// o que o relógio de verdade faz com a rua (só aqui, na tela: nenhuma vida lê isto)
C.hora = () => {
  const D = B.sys.datas, h = D && D.hoje ? D.hoje() : null, d = new Date(), hr = d.getHours() + d.getMinutes() / 60, sd = hash(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`), dias = Math.floor(d.getTime() / 864e5 - 10962.76), lua = Math.floor(((dias % 29.53) + 29.53) % 29.53 / 29.53 * 8 + 0.5) % 8;
  return { h: hr, f: A.fase(hr), tp: sd % 100 < 15 ? 'chuva' : sd % 100 < 50 ? 'nuvem' : 'sol', sd: sd % 997, lua, pico: d.getDay() % 6 !== 0 && ((hr >= 7 && hr < 9) || (hr >= 17 && hr < 19)), k: h ? h.k : '', junho: d.getMonth() === 5, dez: (d.getMonth() === 11 && d.getDate() >= 8) || (d.getMonth() === 0 && d.getDate() < 7), fogos: (d.getMonth() === 11 && d.getDate() === 31 && hr >= 18.5) || (d.getMonth() === 0 && d.getDate() === 1 && hr < 5), y: d.getFullYear() };
};

// ======================================================================
// NASCER NA SUA CIDADE
// ======================================================================
C.podeNascer = () => !!C.nome() && CL.total() >= 3 && CL.vidas().some(r => r.a >= 18);
const daqui = G => !!(G && G.bp && G.bp.c && G.country === 'BR' && G.city === G.bp.c);
C.daqui = daqui;
const pes = v => ({ n: v[0], g: v[1], kids: v[3] | 0, a: 60, l: lugar({ n: v[0], g: v[1], kids: v[3] | 0, a: 60 }, LT[v[2]] ? v[2] : 'casa') });
B.on('newLife', (G, leg, o) => {
  C.quero = false; // a escolha da tela de criação vale para uma vida só
  if (!G || !G.me || mudo() || !B.meta || G.country !== 'BR' || !C.podeNascer() || G.city !== C.nome()) return;
  const R = C.rua(), V = R.P.filter(p => p.k === 'l' && p.r.a >= 18 && p.r.mk !== 'g'), L = B.shuffle(V.slice()).slice(0, 6), usado = new Set();
  G.bp = { c: C.nome(), N: R.N, v: L.filter(p => !usado.has(p.r.n) && usado.add(p.r.n)).map(p => [p.r.n, p.r.g, p.t, p.r.kids]), a: [B.rand(8, 12), B.rand(18, 29), B.rand(46, 66)], q: [R.N % 6, (R.N * 5 + 2) % 12, (R.N + 3) % 6], e: 0 };
  B.log(B.freshPick('bp_nasce', X.NASCE)(G.bp.c, R.N), 'good');
}, 40);
// escola pública com nome de quem você já foi
const E = B.sys.school;
if (E && E.schoolName) {
  const n0 = E.schoolName;
  E.schoolName = function (stage, priv) {
    const nome = n0.apply(this, arguments), G = B.G; if (priv || (stage !== 'fund' && stage !== 'medio') || !daqui(G)) return nome;
    const v = G.bp.v[0]; return v ? `Escola Municipal ${v[1] === 'f' ? 'Profa.' : 'Prof.'} ${v[0]}` : nome;
  };
}
// a rua da infância também. A troca de placa do bairro continua valendo: de um nome seu para outro nome seu
const RUA = B.sys.bairroTxt && B.sys.bairroTxt.RUA;
if (RUA && !Object.getOwnPropertyDescriptor(RUA, 'bp')) Object.defineProperty(RUA, 'bp', { enumerable: false, configurable: true, get: () => { const v = (B.G && B.G.bp && B.G.bp.v) || [], a = v[1] || v[0], b = v[2] || v[0]; return [`Rua ${a ? a[0] : 'da Praça'}`, `Rua ${b ? b[0] : 'da Praça'}`]; } });
const rua = G => { const L = G.bz && Array.isArray(G.bz.r) ? G.bz.r : [], r = L[0]; if (G.bp.r || !r || r.co !== 'BR' || typeof r.n !== 'number' || !daqui(G) || G.bp.v.length < 2) return; r.n = 'bp'; G.bp.r = 1; };
// três ecos na vida toda, em linha de diário
B.on('afterYear', G => {
  const b = G && G.bp; if (!b || !G.me || G.dead) return;
  try {
    rua(G); if (b.e >= 3 || !b.v.length || !daqui(G) || G.prison) return;
    const i = b.e, id = G.me.age; if (id < b.a[i]) return;
    if (id > b.a[i] + [4, 9, 14][i]) { b.e++; return; } // passou da hora (mudou-se, estava preso): fica para a próxima vida
    const esc = String((G.edu && G.edu.school) || ''), x = pes(b.v[i % b.v.length]), y = pes(b.v[(i + 1) % b.v.length]);
    if (i === 0 && !esc.endsWith(' ' + b.v[0][0])) return;
    const pr = i === 1 && X.ECO.lote[b.v[1 % b.v.length][2]], E3 = X.ECO[['escola', 'rua', 'tarde'][i]];
    b.e++; B.log((pr && b.q[1] % 3 ? pr : E3[b.q[i] % E3.length])(x, y), '');
  } catch (e) { console.error('bp eco', e); }
}, 90);
// a sua cidade não tem mar: tem farol, que é mais fácil de manter
const CD = B.sys.cidades; if (CD && CD.temMar) { const t0 = CD.temMar; CD.temMar = c => (c && B.G && B.G.bp && c === B.G.bp.c ? false : t0(c)); }
// "Nascer!": a cidade entra na lista do Brasil, e um botão discreto embaixo dela faz a escolha por quem não abre a lista
const encaixa = () => {
  const cb = document.getElementById('createBody'), sel = cb && cb.querySelector('#crCity'), pais = cb && cb.querySelector('#crCountry'); if (!sel || !pais || cb.querySelector('.bp-cr') || !C.podeNascer()) return;
  const n = C.nome(), poe = () => { if (![...sel.options].some(o => o.value === n)) { const o = document.createElement('option'); o.value = n; o.textContent = `${n} (a sua)`; sel.insertBefore(o, sel.firstChild); } };
  const escolhe = () => { poe(); sel.value = n; if (sel.onchange) sel.onchange({ target: sel }); };
  if (pais.value !== 'BR') C.quero = false; else { const a = sel.value; poe(); if (C.quero) escolhe(); else sel.value = a; }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'bp-cr'; b.setAttribute('aria-pressed', String(!!C.quero)); b.innerHTML = `<i aria-hidden="true">🏘️</i><span>${C.quero ? `Vai nascer em <b>${B.esc(n)}</b>, onde todo mundo já foi você` : `Nascer em <b>${B.esc(n)}</b>, a cidade das suas vidas`}</span>`;
  const linha = sel.closest('.two'); linha.parentNode.insertBefore(b, linha.nextSibling);
  const pinta = () => { const v = !!C.quero; b.setAttribute('aria-pressed', String(v)); b.querySelector('span').innerHTML = v ? `Vai nascer em <b>${B.esc(n)}</b>, onde todo mundo já foi você` : `Nascer em <b>${B.esc(n)}</b>, a cidade das suas vidas`; };
  b.onclick = () => {
    if (B.sfx) B.sfx('tap'); C.quero = !C.quero;
    if (C.quero && pais.value !== 'BR') { pais.value = 'BR'; pais.onchange({ target: pais }); const nb = document.querySelector('.bp-cr'); if (!nb) encaixa(); return; }
    if (C.quero) escolhe(); else { const o = [...sel.options].filter(x => x.value !== n), x = o[Math.floor(Math.random() * o.length)]; if (x) { sel.value = x.value; sel.onchange({ target: sel }); } } pinta();
  };
  const c0 = sel.onchange; sel.onchange = e => { C.quero = e.target.value === n; c0.call(sel, e); if (b.isConnected) pinta(); };
  const rl = cb.querySelector('#crRoll'), r0 = rl && rl.onclick; if (r0) rl.onclick = function (e) { C.quero = false; return r0.call(this, e); };
};
if (typeof document !== 'undefined' && document.getElementById && typeof MutationObserver !== 'undefined') {
  const liga = () => { const cb = document.getElementById('createBody'); if (!cb || cb._bp) return; cb._bp = 1; const f = () => { try { encaixa(); } catch (e) { console.error('bp criação', e); } }; new MutationObserver(f).observe(cb, { childList: true }); if (cb.firstChild) f(); };
  if (B.quando) B.quando(liga); else liga();
}

// ---------- um item no menu, um convite ----------
if (B.addMenu) B.addMenu('me', { id: 'bp_cidade', order: 41, prison: true, busca: 'cidade vidas rua lote mapa passado', cond: () => CL.total() >= 1 && !!C.abre, item: () => { const R = C.rua(); return { icon: '🏘️', t: R.cid || 'A cidade das suas vidas', s: R.cid ? `${R.N === 1 ? 'Uma vida, um lote' : `${R.N} vidas, uma rua`}. A sua está em obras` : 'Cada vida que termina vira um lote', go: true, fn: () => C.abre() }; } });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'bp', de: ['me', 'bp_cidade'], tela: /^(As suas vidas|A cidade)/, ja: () => (M().cu || 0) > 0, ok: G => (CL.total() >= 1 && !(B.sys.modos && B.sys.modos.vivendo) && G.me.age >= 8 ? 1 : 0), t: X.CONVITE });
})();
