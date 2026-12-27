/* BoboLife — O carro da sua vida (telas). CARREGAR DEPOIS de carro.js (o motor) e ANTES de ese.js. */
'use strict';
(function () {
const B = window.B, KR = B && B.sys && B.sys.carro; if (!KR || !KR.fichas) return;
const { X, arte: AR, st, ve, tx, loc, cap, lista, pet, chama, hash, travado, real, gente, o_, fichas, familia, guarda, volta, LUG, guia } = KR, UI = () => B.ui, esc = B.esc, idade = G => G.me.age, salva = () => { if (B.save) B.save(); };
let U, Q = null, topo = 0; // o que está aberto na tela; nada disso é salvo
const abre = u => { U = { u: u || '', ab: 0, f: '', b: '', o: '', n: {} }; topo = 1; }; abre();
const fala = (t, b) => `<p class="kr-tx" aria-live="polite">${b ? `<b>${esc(b)}</b>` : ''}${esc(t)}</p>`, sobe = b => { if (topo) { topo = 0; b.scrollTop = 0; } }, liga = (b, f) => b.querySelectorAll('[data-kr]').forEach(e => { e.onclick = () => f(e.dataset.kr, e); });
const vai = v => { topo = 1; UI().push(v); }, bate = f => { topo = 1; f(); salva(); UI().refresh(); }, fecho = (t, x) => { UI().back(); return UI().act(() => Object.assign({ nolog: true, keep: true, c: 'good', t }, x)); };
const eu = G => Object.assign({}, G.me, { rel: 'eu' }), quadro = s => `<div class="kr-cx">${s}</div>`, linha = (icon, t, s, fn, x) => Object.assign({ icon, t, s, go: true, fn }, x);
// quem aparece nas janelas: na frente vai quem dirige e quem está do lado
const vista = (G, f, L, dirige, toque) => {
  const g = f.k !== 'bus' && !dirige && L.find(guia), R = L.filter(p => p !== g), P = !g ? [eu(G), ...L] : idade(G) < 16 ? [g, R[0], ...R.slice(1), eu(G)] : [g, eu(G), ...R]; return { k: f.k, c: f.c, gente: P, am: KR.batidas(f), ad: f.k === 'bus' ? [] : KR.adesivos(G, f), toque };
};
const meu = G => { const L = fichas(G), C = ve(G).c || {}; return L.find(f => f.u === U.u) || L.find(f => C[f.u] && C[f.u].n) || L[0] || familia(G); };
const nomeT = f => (f.k === 'moto' ? 'A moto da sua vida' : 'O carro da sua vida'), parado = c => `<div class="kr-cx kr-gar"><svg viewBox="0 -16 240 126" role="img" aria-label="${esc(c.alt)}"><path d="M-160 92H400V110H-160Z" class="kr-chao"/><g data-kr="buz" class="kr-tq">${AR.carro(c)}</g></svg></div>`;
const buzina = e => { const T = B.som && B.som.tone, c = e && e.closest('svg'); if (T) { T(392, 0.16, 'square', 0.05, 0); T(330, 0.26, 'square', 0.05, 0.02); } if (c) { c.classList.remove('kr-fom'); void c.getBoundingClientRect(); c.classList.add('kr-fom'); } };

// ==== O CARRO
const tela = KR.tela = () => {
  const G = B.G; if (travado(G)) return null; const f = meu(G), s = ve(G), cria = idade(G) < 16, it = [], M = KR.mestres(G), N = KR.alunos(G);
  if (volta(G)) it.push(linha('👋', 'Falar com quem está dirigindo', 'Você conhece aquele carro', () => vai(voltaV), { hot: true })); it.push(estradaItem(G, f));
  if (s.au) it.push(linha('🅿️', 'Voltar à aula', 'O motor ainda está quente', () => vai(aulaV))); else if (M.length) it.push(linha('🅿️', 'Aprender a dirigir com a família', f ? 'Domingo cedo, estacionamento vazio' : 'O vizinho empresta o carro', () => vai(() => escolheAula(0)))); else if (N.length) it.push(linha('🅿️', N.length > 1 ? 'Ensinar alguém a dirigir' : `Ensinar ${N[0].first} a dirigir`, 'Domingo cedo, estacionamento vazio', () => vai(() => escolheAula(1))));
  const cx = lista(s.l).length && linha('📦', 'Caixa de sapatos', 'O que saiu dos porta-luvas', () => vai(caixa));
  if (!f) return { title: 'Pegar a estrada', top: quadro(AR.estrada({ h: 1, x: 60, carro: vista(G, KR.BUS(G), gente(G).filter(p => !pet(p)).slice(0, 2)), alt: 'Um ônibus na estrada' })) + fala('O ônibus sai às sete. A janela é de quem chegar primeiro.'), items: it.concat(cx || []), mount: sobe };
  const mb = f.k === 'moto', P = !mb && (!!(G.cx && G.cx.v) || hash(f.u + 'p') % 3 === 0), O = U.ab ? (f.fam ? KR.objetosK(G) : KR.objetos(G, f)) : [], sel = O.find(o => o.k === U.o), v = vista(G, f, gente(G).filter(p => pet(p) || B.moraCom(p)).slice(0, LUG[f.k] || 3), !cria && KR.podeGuiar(G, f), 1);
  const diz = (t, b) => { U.f = loc(t); U.b = b || ''; U.o = ''; UI().refresh(); }, roda = (k, L) => L[(U.n[k] = (U.n[k] == null ? -1 : U.n[k]) + 1) % L.length];
  const mexe = (k, e) => {
    if (k === 'buz') return buzina(e); B.sfx(k === 'luva' ? 'pop' : 'tap'); if (k === 'luva') { U.ab = !U.ab; U.f = U.o = ''; if (f.fam) st(G); else guarda(G, f); return UI().refresh(); }
    if (k === 'def') { if (f.d === 'buzina') buzina(); return diz(roda('d', f.D[2]), f.D[1]); } if (k === 'pal') return diz(X.PALHACO); if (k[0] === 'a') return diz(X.BATIDA.replace('$y', v.am[k[2]])); U.o = O[k.slice(1)].k; U.f = ''; UI().refresh();
  };
  it.push(linha('🏷️', f.n ? `Mudar o nome (${f.n})` : 'Batizar', f.n ? '' : 'Já nasceu com cara de alguém', () => vai(() => nomes(f))), { hide: true, icon: '🧤', t: U.ab ? 'Fechar o porta-luvas' : 'Abrir o porta-luvas', fn: () => mexe('luva') }, { hide: true, icon: f.D[0], t: f.D[1], fn: () => mexe('def') }, ...O.map((o, i) => ({ hide: true, icon: o.ic, t: o.n, s: o.t, fn: () => mexe('o' + i) })));
  const outros = f.fam ? [] : fichas(G).filter(z => z.u !== f.u); if (outros.length) it.push({ h: 'Na garagem' }, ...outros.map(z => linha(z.a.icon, z.n || z.m, loc(z.D[1]), () => { abre(z.u); UI().refresh(); }))); if (cx) it.push(cx);
  const bt = (k, l, x, y, w, h) => `<button type="button" class="kr-b" data-kr="${k}" aria-label="${esc(l)}" style="left:${x / 3.6}%;top:${y / 1.7}%;width:${w / 3.6}%;height:${h / 1.7}%"></button>`;
  return { title: f.fam ? 'O carro da família' : nomeT(f), top: `${parado(Object.assign(v, { alt: f.n || f.m }))}<div class="kr-cx${U.ab || U.f ? '' : ' chama'}"><svg viewBox="0 0 360 170" aria-hidden="true">${AR.painel({ k: f.k, c: f.c, novo: f.novo, df: f.d, ab: U.ab, pal: P, vi: O.slice(0, 4).map(o => o.ic) })}</svg>${bt('luva', U.ab ? 'Fechar o porta-luvas' : 'Abrir o porta-luvas', 228, 80, 122, 86)}${bt('def', f.D[1], mb ? 88 : f.d === 'bule' ? 50 : 146, mb ? 60 : f.d === 'bule' ? 52 : 82, 76, 66)}${P ? bt('pal', 'Palhaço do painel', 170, 22, 52, 52) : ''}</div>
${U.ab ? `<div class="kr-cola" role="group" aria-label="O que tinha no porta-luvas">${O.map((o, i) => `<button type="button" class="kr-o" data-kr="o${i}" aria-pressed="${o.k === U.o}" aria-label="${esc(o.n)}">${o.ic}</button>`).join('')}</div>` : ''}${sel ? fala(sel.t, sel.n) : U.f ? fala(U.f, U.b) : U.ab ? fala('Caiu tudo no seu colo. Pegue uma coisa.') : fala(loc(f.D[1] + '.'), f.n || f.m)}`, items: it, mount: b => { sobe(b); liga(b, mexe); } };
};
const estradaItem = (G, f) => {
  if (ve(G).r) return linha('🛣️', 'Voltar para a estrada', 'O motor está ligado e tem gente esperando', () => vai(viagem), { hot: true });
  const j = KR.foi(G); return linha('🛣️', 'Pegar a estrada', j ? 'Você já viajou este ano' : !f ? 'De ônibus, com a janela aberta' : idade(G) < 16 ? 'Você vai no banco de trás' : 'Quem vai junto, para onde e quem escolhe a música', () => { Q = null; vai(quem); }, { hot: !j, go: !j, dis: j });
};
const caixa = () => ({ title: 'Caixa de sapatos', items: lista(ve(B.G).l).slice().reverse().map(o => ({ icon: o[0], t: o[1], s: o[2], r: String(o[4]) })) });
const nomes = f => {
  const G = B.G, usados = new Set(G.npcs.map(p => p.first).concat(G.me.first)), w = hash(f.u + G.birthYear + G.me.first), L = X.NOME.filter(n => !usados.has(n[0].replace(/^Seu /, ''))), N = [0, 1, 2, 3, 4, 5].map(i => L[(w + i) % L.length]);
  const poe = (n, g) => { const s = st(G); if (f.fam) s.f = Object.assign({}, s.f, { n, g }); else Object.assign(guarda(G, f), { n, g }); B.sfx('good'); salva(); U.f = ''; UI().back(); UI().toast(`${n} atende pelo nome. Do jeito ${g === 'f' ? 'dela' : 'dele'}.`, '🏷️'); };
  return { title: 'Que nome tem essa cara?', items: [{ tiles: N.map(n => ({ icon: n[1] === 'f' ? '👩' : '👨', t: n[0], fn: () => poe(...n) })) }, linha('✏️', 'Outro nome', '', async () => { const n = String(await UI().ask('Batizar', 'Que nome vai ser?', '', { max: 14, icon: '🏷️' }) || '').trim(); if (n) poe(n, /a$/i.test(n.split(' ')[0]) ? 'f' : 'm'); })] };
};

// ==== QUEM VAI
const quem = () => {
  const G = B.G; if (travado(G) || KR.foi(G) || ve(G).r) return null; const cria = idade(G) < 16, L = gente(G).slice(0, 12), D = KR.destinos(G), f0 = meu(G), C = f0 && f0.fam ? [f0] : cria ? [] : KR.naRua(G);
  if (!Q) { const p = L.filter(p => /^(mae|pai)$/.test(p.rel)), g = !cria ? L.slice(0, 1) : p.length ? p : L.filter(guia).slice(0, 1); Q = { u: (C.find(z => f0 && z.u === f0.u) || C[0] || { u: 'b' }).u, g: g.map(p => p.id), d: 0 }; }
  const S = Q.g.map(i => L.find(p => p.id === i)).filter(Boolean), f = KR.qualCarro(G, Q.u), max = LUG[f.k] || 4, ad = S.some(guia), dir = !cria && KR.podeGuiar(G, f), bus = f.k === 'bus' || (!dir && !ad), fr = bus ? KR.BUS(G) : f, d = D[Q.d] || D[0], fre = S.find(p => !pet(p) && p.age >= 10) || S[0], pr = cria ? 0 : KR.preco(G, d[0], fr, S.length), refaz = g => { B.sfx('tap'); Q.g = g; UI().refresh(); };
  const poe = p => (Q.g.includes(p.id) ? refaz(Q.g.filter(i => i !== p.id)) : Q.g.length >= max ? UI().toast(f.k === 'moto' ? 'Na garupa só cabe uma pessoa.' : 'Não cabe mais ninguém.', '🚗') : refaz([...Q.g, p.id]));
  const parte = () => {
    const cheio = !cria && B.bigFull(), N = cria ? S.slice().sort((a, b) => guia(b) - guia(a)) : [fre, ...S.filter(p => p !== fre)].filter(Boolean); if (cria && !ad) return UI().toast('Falta alguém que alcance os pedais.', '🚗'); if (cheio) return UI().toast(cheio.t, cheio.icon); if (pr > G.money) return UI().toast('Hoje não dá nem para a gasolina da ida.', '💸');
    if (!KR.comeca(G, fr.u, N.map(p => p.id), d[0], d[1])) return; if (fr.a) guarda(G, fr); B.sfx('good'); salva(); UI().back(); vai(viagem);
  };
  return { title: 'Quem vai?', top: quadro(AR.estrada({ h: 0, x: 50, carro: vista(G, fr, S, dir && !bus), alt: 'O carro na porta de casa, com quem vai' })), items: [
    { html: `<div class="kr-gente" role="group" aria-label="Quem vai">${L.map((p, i) => `<button type="button" class="kr-p" data-kr="${i}" aria-pressed="${Q.g.includes(p.id)}"><span class="kr-av" aria-hidden="true">${B.avatar(p)}</span><b>${esc(p.first)}</b><small>${esc(p === fre && !cria && !bus ? (f.k === 'moto' ? 'na garupa' : 'na frente') : pet(p) ? 'na janela' : B.relName(p))}</small></button>`).join('')}</div>` }, ...L.map(p => ({ hide: true, icon: '👤', t: `${Q.g.includes(p.id) ? 'Deixar' : 'Levar'} ${p.first}`, fn: () => poe(p) })),
    !L.length && { note: 'Desta vez, só você e a estrada.' }, bus && f.k !== 'bus' && { note: 'Ninguém aqui pode dirigir. Vai de ônibus.' }, f0 && !C.length && { note: `${cap(f0.C)} não pode sair hoje. Vai de ônibus.` },
    { h: 'Para onde?' }, ...D.map((x, i) => ({ icon: x[0][1], t: tx(x[0][2], { G, x: x[1] }), r: i === Q.d ? '✓' : '', cls: i === Q.d ? 'kr-sim' : '', fn: () => { Q.d = i; refaz(Q.g); } })), { hide: true, icon: '🔑', t: 'Partir', fn: parte }].filter(Boolean),
    bottom: `<div class="kr-pe"><button type="button" class="btn primary big kr-vai">${cria ? 'Entrar no banco de trás' : `Partir · ${B.fmt(pr)}`}</button></div>`, mount: b => { sobe(b); liga(b, k => { const g = b.querySelector('.kr-gente').scrollLeft; poe(L[k]); const n = b.querySelector('.kr-gente'); if (n) n.scrollLeft = g; }); b.querySelector('.kr-vai').onclick = parte; } };
};

// ==== A ESTRADA
const pinta = (G, R, e, o) => { const f = KR.qualCarro(G, R.u), pa = e && /^[PF]/.test(e.a); return AR.estrada(Object.assign({ h: Math.min(4, Math.floor(R.n * 5 / R.s.length)), anda: !pa && !(e && e.i === 'pneu'), placa: pa ? e.ic : '', carro: vista(G, f, R.g.map(i => B.npc(i)).filter(Boolean), R.eu), alt: 'O carro na estrada, com quem foi' }, o)); };
const viagem = KR.viagem = () => {
  const G = B.G, R = ve(G).r; if (!R || travado(G)) return null; let e = KR.cena(G, R); if (!e) { if (KR.segue(G)) return null; e = KR.cena(G, R); if (!e) return null; } const c = e.c, fim = R.n >= R.s.length - 1;
  const segue = () => { topo = 1; const z = KR.segue(G); salva(); if (!z) return UI().refresh(); return fecho(z.t, { html: `${quadro(pinta(G, R, null, { h: 4, x: 60 }))}<p>${esc(z.t)}</p>${z.ch.length ? `<small class="kr-ch2">${z.ch.map(esc).join(' · ')}</small>` : ''}` }); };
  if (e.boi && R.o == null) return { title: 'O jogo do boi', top: `<div class="kr-cx">${pinta(G, R, e, { carro: 0, anda: 1, placa: '', alt: 'A paisagem que passa pela janela' })}<div class="kr-pista" aria-hidden="true"></div><p class="kr-placar" aria-live="polite"></p></div>${fala(tx(e.t, c))}`, items: [{ icon: '🪟', t: 'Só olhar a paisagem', fn: () => bate(() => KR.escolhe(G, 0, resBoi(c, B.rand(1, 3), B.rand(1, 4)))) }], bottom: '<button type="button" class="btn primary big kr-bt">Começar</button>', mount: b => { sobe(b); boi(b, G, c); } };
  const abertura = R.n || R.k || real(G) || !B.astro(G) ? '' : X.CELEB, feito = R.o != null, df = !R.n && feito && !R.k && R.u !== 'b' && c.A && !pet(c.A) && c.f.D[3];
  return { title: 'Na estrada', top: quadro(pinta(G, R, e)) + (feito ? `<div class="kr-res">${e.boi ? fala(R.t) : fala(tx(e.o[R.o][1], c), tx(e.o[R.o][0], c))}${df ? fala(tx(df, c)) : ''}</div>` : (abertura ? fala(loc(abertura)) : '') + fala(tx(e.t, c))), items: feito || e.fim ? [{ icon: fim ? '🏠' : '➡️', t: fim ? 'Voltar para casa' : e.fim ? 'Pegar o caminho de volta' : 'Seguir viagem', hot: true, fn: segue }] : e.o.map((o, i) => KR.visivel(G, R, o) && { cls: 'kr-op', icon: '💬', t: tx(o[0], c), r: (o[4] || {}).$ ? B.fmt(B.price(o[4].$)) : '', fn: () => { B.sfx('tap'); bate(() => KR.escolhe(G, i)); } }).filter(Boolean), mount: sobe };
};
// o jogo do boi: passa coisa na beira da pista; boi é ponto de quem gritar primeiro
const resBoi = (c, a, b) => tx(X.BOI[a > b ? 'g' : a < b ? 'p' : 'e'], Object.assign(c, { x: `${Math.max(a, b)} a ${Math.min(a, b)}` }));
const BICHO = { boi: '🐂', vaca: '🐄', placa: '🪧', pedra: '🪨', cupim: '<svg viewBox="0 0 40 40" width="56" height="56"><path d="M4 38Q6 14 16 8Q26 2 30 16Q38 24 37 38Z" fill="#a5673f" stroke="#1e1b2e" stroke-width="2.5"/></svg>' };
const boi = (b, G, c) => {
  const bt = b.querySelector('.kr-bt'), P = b.querySelector('.kr-pista'), S = b.querySelector('.kr-placar'), nome = c.B.first, seq = B.shuffle(['boi', 'boi', 'boi', 'boi', 'vaca', 'placa', 'cupim', 'pedra']); let a = 0, z = 0, i = -1, W = null;
  const placar = t => { S.textContent = `Você ${a} · ${nome} ${z}${t ? ' · ' + t : ''}`; }, prox = () => {
    if (!bt.isConnected) return; if (++i >= seq.length) return bate(() => KR.escolhe(G, 0, resBoi(c, a, z))); const w = W = { k: seq[i], t: performance.now() }; P.innerHTML = `<span class="kr-vem">${BICHO[w.k]}</span>`;
    if (w.k === 'boi') setTimeout(() => { if (bt.isConnected && W === w && !w.ok) { w.ok = 1; z++; placar(`${nome} viu primeiro`); } }, (c.B.age < 8 ? 1250 : 1000) + Math.random() * 500); setTimeout(prox, 1900);
  };
  bt.onclick = () => { if (i < 0) { bt.textContent = 'BOI!'; placar(); return prox(); } if (W.ok || performance.now() - W.t < 120) return; W.ok = 1; const s = W.k === 'boi'; if (s) a++; else if (W.k !== 'vaca') z++; B.sfx(s ? 'coin' : 'bad'); placar(s ? 'Boi!' : X.BOI[W.k]); };
};

// ==== A AULA
const escolheAula = en => { const G = B.G, L = en ? KR.alunos(G) : KR.mestres(G); return ve(G).au || !L.length ? null : { title: en ? 'Quem vai aprender?' : 'Quem vai ensinar?', items: L.map(p => ({ av: p, t: cap(chama(p)), s: en ? `${B.anos(p.age)}. Já pegou a chave` : p.rel === 'irmao' ? 'Promete não rir' : 'Diz que tem paciência', go: true, fn: () => { st(G).au = { p: p.id, n: 0, y: G.year, r: '', e: en }; salva(); UI().back(); vai(aulaV); } })) }; };
const aulaV = () => {
  const G = B.G, W = ve(G).au; if (!W || travado(G)) return null; const a = KR.aula(G); if (!a) { G.kr.au = null; return null; } const f = a.c.f || { k: 'hatch', c: '#9a96a3' }, g = [eu(G), a.c.A], fim = W.n === 3;
  const segue = () => { topo = 1; const t = KR.aulaSegue(G); salva(); return t ? fecho(t, { icon: '🅿️' }) : UI().refresh(); };
  return { title: 'Estacionamento vazio', top: parado({ k: f.k === 'moto' ? 'hatch' : f.k, c: f.c, gente: W.e ? g.reverse() : g, alt: 'O carro no estacionamento' }) + (W.r ? `<div class="kr-res">${fala(W.r)}</div>` : fala(a.t)), items: W.r ? [{ icon: fim ? '🏠' : '➡️', t: fim ? 'Voltar para casa' : 'Continuar', hot: true, fn: segue }] : a.o.map((o, i) => ({ icon: '💬', cls: 'kr-op', t: o, fn: () => { B.sfx('tap'); bate(() => KR.aulaEscolhe(G, i)); } })), mount: b => { sobe(b); liga(b, (k, e) => buzina(e)); } };
};

// ==== O CARRO QUE VOLTA
const voltaV = () => {
  const G = B.G, v = volta(G); if (!v || travado(G)) return null; const w = hash(v.u + 'dono'), D = X.DONO[w % 2], nm = v.n ? o_(v.n, v.g) : 'o carro que vendeu em ' + v.y;
  return { title: 'Um carro conhecido', top: quadro(AR.estrada({ h: 3, x: 60, carro: { k: v.k, c: v.c, gente: [{ id: 'kr' + v.u, g: D[2], first: '', age: 34 + (w % 30), rel: 'amigo' }] }, alt: 'O carro que foi seu, parado no sinal' })) + fala(loc(X.DEF[v.d][4])) + fala(loc(`Era ${v.n ? o_(v.n, v.g) + ', que você vendeu em ' + v.y : 'ele mesmo, o que você vendeu em ' + v.y}. Agora é ${D[0]}. ${D[1]}`)) + (v.b ? fala(loc(X.TEM.replace('$l', v.b[1]))) : ''), items: [
    { icon: v.b ? v.b[0] : '👋', t: v.b ? 'Aceitar e se despedir' : 'Dar dois tapinhas no capô', fn: () => { v.z = 1; if (v.b) st(G).l.push([...v.b, v.n || v.m, G.year]); B.stat('hap', 5); return fecho(loc(`Você reencontrou ${nm}. ${X.TCHAU}`), { icon: v.ic, nolog: false }); } }], mount: sobe };
};

// ==== PORTAS DE ENTRADA
B.addMenu('acts', { id: 'kr_carro', order: 43, min: 5, grupo: 'passa', cond: G => !travado(G), item: G => { const f = meu(G), v = volta(G); return linha(v ? v.ic : f ? (f.a ? f.a.icon : '🚗') : '🚌', !f ? 'Pegar a estrada' : f.fam ? 'O carro da família' : nomeT(f), v ? 'Um conhecido parou no sinal' : ve(G).r ? 'Tem gente esperando na estrada' : !f ? 'De ônibus também se chega' : loc(f.D[1]), () => { abre(); UI().push(v ? voltaV : tela); }, { busca: 'carro estrada viagem viajar porta-luvas porta luvas dirigir passeio moto onibus boi defeito batizar aula' }); } });
const DE = B.sys.descoberta, C0 = { de: ['acts', 'kr_carro'], tela: /^((O carro|A moto) da (sua vida|família)|Pegar a estrada|Um carro conhecido)$/ };
if (DE && DE.add) {
  DE.add(Object.assign({ id: 'kr', ja: G => !!(G.kr && (Object.keys(ve(G).c || {}).length || lista(ve(G).t).length)), ok: G => { const f = !travado(G) && !real(G) && meu(G); return !f ? 0 : f.fam ? (idade(G) >= 7 && idade(G) < 14 ? 2 : 0) : G.year - f.y >= 2 ? 2 : 1; }, t: X.CONVITE.map(q => G => { const f = meu(G), p = gente(G).find(z => !pet(z)); return f ? loc(q(f.fam ? null : f.D, p && cap(chama(p)))) : ''; }) }, C0));
  DE.add(Object.assign({ id: 'krv', ja: () => false, ok: () => 0, t: [() => ''] }, C0)); // a linha do carro que volta: quem chama é js/sys/carro.js
}
if (B.css) B.css(`
.kr-gar{background:var(--cl,linear-gradient(#cfd6e4,#eef0f5)) var(--es,linear-gradient(#4a4668,#6b6689))}.kr-chao{fill:var(--cl,#8d889c) var(--es,#2a2640)}
.kr-tx{margin:0 2px 10px;font-weight:700;font-size:16px;line-height:1.42;text-wrap:pretty}.kr-tx b{display:block;font:600 17px/1.25 var(--f-t);margin-bottom:2px}.kr-res{padding:12px 14px 3px;margin-bottom:10px;border-radius:16px;background:var(--bg2)}.kr-res .kr-tx b{font:800 14px/1.3 var(--f-b);color:var(--tx2);margin-bottom:5px}
.kr-cola{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:0 0 10px}.kr-o{width:54px;height:54px;border-radius:15px;font-size:27px;background:var(--card);border:2px solid var(--line);display:grid;place-items:center;animation:kr-pula .34s cubic-bezier(.3,1.6,.5,1) backwards}.kr-o:nth-child(2n){animation-delay:.05s}.kr-o:nth-child(3n){animation-delay:.1s}.kr-o[aria-pressed=true]{border-color:var(--sun);background:var(--bg2)}
.kr-gente{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin:0 -2px 2px}.kr-p{flex:none;min-width:84px;max-width:132px;padding:8px 6px;border-radius:16px;background:var(--card);border:2px solid var(--line);text-align:center}.kr-p b,.kr-p small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kr-p b{font-size:14px}.kr-p small{font-size:12px;color:var(--tx2);font-weight:700}
.kr-p[aria-pressed=true]{border-color:var(--teal);background:var(--bg2)}.kr-av{display:grid;place-items:center;width:52px;height:52px;margin:0 auto 4px;border-radius:50%;overflow:hidden;background:var(--bg2);font-size:32px}.kr-av svg{width:100%;height:100%}
.row.kr-sim{border-color:var(--teal);border-width:2px}.row.kr-op .ri{display:none}.row.kr-op{padding:12px 16px}.kr-ch2{display:block;color:var(--tx2);font-weight:700}
.kr-pista{position:absolute;left:0;right:0;top:46%;height:62px;pointer-events:none}.kr-vai,.kr-bt{width:100%}.kr-pe{position:sticky;bottom:-28px;z-index:3;margin:0 -12px -28px;padding:18px 12px max(14px,env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--bg) 18px)}.kr-vem{position:absolute;left:100%;top:0;font-size:54px;line-height:1;animation:kr-passa 1.9s linear both}.kr-placar{position:absolute;left:8px;right:8px;top:6px;margin:0;text-align:center;font:700 15px var(--f-t);color:#1e1b2e;text-shadow:0 0 5px #fff,0 0 5px #fff}
@keyframes kr-passa{to{left:-70px}}@keyframes kr-pula{from{transform:translateY(-26px) scale(.5);opacity:0}}
@media(max-height:700px){.kr-gar svg{height:128px;overflow:visible}.kr-cola{gap:5px}.kr-o{width:48px;height:48px}}
@media(prefers-reduced-motion:reduce){.kr-vem{animation:none;left:62%}.kr-o{animation:none}}`);
})();
