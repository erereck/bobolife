/* BoboLife — telas do sítio: a paisagem viva, canteiros, pomar, bichos, vizinhança, obras, caderno, compra, venda e mudança para a roça.
   Regra em sitio.js, desenho em sitiocena.js, frases em sitiotxt.js. */
'use strict';
(function () {
const B = window.B, C = B.sys.sitioCena, T = B.sys.sitioTxt, X = B.sys.sitio;
const UI = () => (B.uiDe ? B.uiDe('si') : B.ui);
const S = (k, d) => B.stat(k, d);
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const esc = s => B.esc(s), cap = s => B.cap(s), art = T.art;
const st = X.st, idade = X.idade;
const menor = G => G.me.age < 18;
const act = fn => () => UI().act(fn);
const mini = (t, icon, extra) => Object.assign({ t, icon, nolog: true, keep: true }, extra || {}); // resultado que não vai para o diário
const aviso = (t, icon) => ({ t, icon, toast: true, nolog: true });
// criança não paga; adulto paga em dinheiro de verdade, e o caderno do sítio anota
const paga = (G, s, v) => { if (menor(G)) return true; if (!B.pay(Pr(v))) return false; if (s && s.din) s.din.g += v; return true; };
// preço redondo, como na placa
const Pr = v => { const x = P(v); return x < 1000 ? Math.round(x / 5) * 5 : x < 20000 ? Math.round(x / 50) * 50 : Math.round(x / 1000) * 1000; };
const semGrana = v => ({ t: `Custa ${R$(Pr(v))}. O seu bolso pediu para voltar outro dia.`, icon: '💸' });
const estrelas = q => '★★★'.slice(0, q) + '☆☆☆'.slice(0, 3 - q);

// ======================================================================
// A PAISAGEM
// ======================================================================
const tela = { y: 0, sd: 0, e: 0 };
const estPadrao = (G, s) => {
  const k = s.cz && T.CAUSOS.find(x => x.id === s.cz.id); if (k) return k.e;
  if (s.fj === G.year) return 2;
  if (s.lg && (s.lg.ok === G.year || s.lg.y === G.year)) return 3;
  const j = s.t.find(t => t.k === 'jab' && X.nivel(G, t, s) >= 2);
  return j && (G.year + s.sd) % 2 ? 3 : (G.year + s.sd) % 4;
};
const pele = p => (B.SKINS[(p.av && p.av.skin) || 0] || '#c98a5a');
const cab = p => ((p.age || 0) >= 66 ? '#d8d6d8' : B.HAIR_COLORS[(p.av && p.av.hair) || 0] || '#3b2314');
const PETK = { Cavalo: 'cav', Cachorro: 'cao', Gato: 'gat', Porco: 'por', Galinha: 'gal', Bode: 'bod', Carneiro: 'ove' };
const crianca = G => B.npcs(['filho', 'neto', 'sobrinho', 'enteado']).find(p => p.age >= 3 && p.age <= 11 && (!B.sys.home || !B.sys.home.perto || B.sys.home.perto(G, p)));
const dados = (G, s, e) => {
  const pr = X.presenca(G, s), c = T.cas(G, s), me = G.me, kid = me.age >= 3 && me.age <= 11 ? me : crianca(G), arr = s.tp === 'arr';
  const euBal = kid === me && s.t.some(t => t.bal);
  return {
    nome: s.nm, e, w: s.lw, sd: s.sd, casa: arr ? null : s.casa ? 1 : 0, up: s.up || {}, arr, asfalto: s.pf === 'asfalto', joao: s.lw === 'chuva',
    ct: s.ct.slice(0, arr ? 3 : 4).map(x => ({ s: x.s, k: x.k, i: Math.max(0, G.year - x.y) })), mato: X.mato(G, s),
    t: s.t.map(t => ({ k: t.k, v: t.v, i: idade(G, t), f: X.frutaNa(G, t, e, s), fl: X.florNa(G, t, e, s), sd: t.y + (t.v || 0) * 31, placa: 1, bal: t.bal, kid: t.bal && kid && pr !== 'longe' ? { p: pele(kid), h: cab(kid), c: kid.g === 'f' ? '#f2709c' : '#ffc83d' } : null })),
    b: s.b.map((b, i) => ({ k: b.k, cor: (C.CORES[b.k] || [])[b.c], id: i })),
    pets: pr === 'longe' ? [] : B.npcs('pet').map(p => ({ k: PETK[p.species] })).filter(p => p.k).slice(0, 3),
    cer: s.cer || 0, lapides: s.lap || 0, mora: pr === 'mora' || s.tp === 'avo' || (s.casa && pr === 'fds'), causo: s.cz ? (T.CAUSOS.find(k => k.id === s.cz.id && k.e === e) || {}).m : '',
    noite: e === 2 && s.fj === G.year, festa: e === 2 && s.fj === G.year,
    eu: pr === 'longe' || pr === 'raro' || me.age < 3 || euBal ? null : { p: pele(me), h: cab(me), c: me.g === 'f' ? '#e8486b' : '#ff7a3d', q: me.age < 12 ? 0.66 : 0 },
    cas: c ? { p: pele(c), h: cab(c), c: '#4d7cfe' } : s.tp === 'avo' && X.donoNpc(G, s) ? { p: pele(X.donoNpc(G, s)), h: cab(X.donoNpc(G, s)), c: '#7d8b6a' } : null
  };
};
X.dados = dados;
// a frase embaixo do desenho: o que há para ver nesta estação
const legenda = (G, s, e) => {
  const k = s.cz && T.CAUSOS.find(x => x.id === s.cz.id && x.e === e); if (k) return `${k.ic} ${k.t.replace(/[?.]$/, m => m)}`;
  if (e === 2 && s.fj === G.year) return 'Noite de festa junina. Tem gente até do outro lado da cerca, que também é seu.';
  const L = [], ar = s.t.map(t => ({ t, D: T.AR[t.k], f: X.frutaNa(G, t, e, s), i: idade(G, t) }));
  const j3 = ar.find(a => a.t.k === 'jab' && a.f === 3), j1 = ar.find(a => a.t.k === 'jab' && a.f && a.f < 3), jl = s.lg && G.year === s.lg.y && ar.find(a => a.t.r < (G.gen || 1) && a.i >= X.prim(a.t) && a.t.k === 'jab');
  if (jl && e === 3) return 'A jabuticabeira não deu nada este ano. Dizem que árvore sente.';
  if (j3) L.push('A jabuticabeira está preta de fruta, do chão à forquilha.');
  if (j1) L.push(j1.f === 1 ? 'A jabuticabeira deu, mas dá para contar nos dedos.' : 'A jabuticabeira está dando bem. Os passarinhos já marcaram hora.');
  if (ar.some(a => a.t.k === 'jab' && X.florNa(G, a.t, e, s))) L.push('A jabuticabeira floriu no tronco. Parece neve presa.');
  if (e === 2 && ar.some(a => a.t.k === 'ipe' && a.i >= 6)) L.push('O ipê abriu. Dura uma semana e vale o ano.');
  const nv = ar.filter(a => a.i === 0)[0]; if (nv) L.push(`${cap(art(nv.D, 'o', 'a'))} ${nv.D.n} nova já tem quatro folhas. Uma delas está mordida.`.replace('nova', art(nv.D, 'novo', 'nova')));
  if (X.mato(G, s)) return 'O mato cresceu, cobriu o caminho e agora recebe as visitas.';
  if (s.lw === 'frio' && e === 2) L.push('Geou. O pasto amanheceu branco e a bota range.');
  if (s.lw === 'seca' && (e === 0 || e === 1)) L.push('Ano seco. O açude encolheu e o céu não dá satisfação.');
  if (s.lw === 'chuva' && (e === 0 || e === 3)) L.push('Choveu tanto que o sapo pediu abrigo.');
  const fr = ar.find(a => a.f >= 2 && a.t.k !== 'jab' && a.t.k !== 'ban'); if (fr) L.push([`Tem ${fr.D.fru} para comer, dar e varrer.`, `${cap(art(fr.D, 'o', 'a'))} ${fr.D.n} está no ponto, e o sabiá já sabe.`, `Quem passa na estrada olha ${art(fr.D, 'o', 'a')} ${fr.D.n} e diminui a marcha.`, `Cheiro de ${fr.D.fru} até na cozinha.`][(G.year + s.sd + e) % 4]);
  const cr = s.ct.find(c => c.k), fase = cr ? C.fase(cr.k, G.year - cr.y, e) : 0;
  if (cr && fase === 3) L.push(`${cap(art(T.CR[cr.k], 'o', 'a'))} ${T.CR[cr.k].n} está no ponto.`); else if (cr && fase === 1) L.push('Tudo recém-plantado. Agora é regar e não mexer.'); else if (cr && fase === 2) L.push('A roça cresce sozinha enquanto ninguém olha.');
  if (!cr && !s.t.length) L.push(s.casa ? 'Muito capim, muito céu e nenhum compromisso.' : 'Por enquanto é mato, uma casa torta e muito futuro.');
  L.push(['Cigarra, calor e chinelo na sombra.', 'Tarde comprida, luz de ouro velho.', 'Fumaça na chaminé e café demais.', 'O sítio inteiro está florindo sem pedir licença.'][e]);
  return L[0] === L[L.length - 1] || L.length === 1 ? L[0] : L[(G.year + e + s.sd) % 3 ? 0 : Math.min(1, L.length - 2)];
};
const cenaHtml = (G, s, e) => C.svg(dados(G, s, e), { hit: true, id: 'siC' + e, alt: `Desenho d${T.o(s.nm)} ${s.nm} no ${C.EST[e].toLowerCase()}: ${legenda(G, s, e)}`.replace('no primavera', 'na primavera') });
const topo = (G, s) => `<div class="si-cena">${cenaHtml(G, s, tela.e)}</div><p class="si-leg" aria-live="polite">${esc(legenda(G, s, tela.e))}</p><div class="seg si-seg" role="group" aria-label="Estação do ano">${C.EST.map((n, i) => `<button type="button" data-si-e="${i}" class="${i === tela.e ? 'on' : ''}" aria-pressed="${i === tela.e}">${n}</button>`).join('')}</div>`;
const liga = el => {
  if (!el || !el.querySelector) return;
  const cx = el.querySelector('.si-cena'), lg = el.querySelector('.si-leg'); if (!cx) return;
  el.querySelectorAll('[data-si-e]').forEach(b => b.addEventListener('click', () => {
    const G = B.G, s = st(G); if (!G || !s) return; B.sfx('tap'); tela.e = +b.dataset.siE;
    cx.innerHTML = cenaHtml(G, s, tela.e); lg.textContent = legenda(G, s, tela.e);
    el.querySelectorAll('[data-si-e]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  }));
  const abre = d => { const G = B.G, s = st(G); if (!s || !d) return; B.sfx('tap'); const i = +d.slice(1); if (d[0] === 'c' && d !== 'casa') return podeRoca(G, s) ? UI().push(() => vCt(i)) : UI().toast('A roça é de quem está lá.', '🌾'); if (d[0] === 't') return UI().push(() => vArv(i)); if (d[0] === 'b') return UI().push(() => vBicho(i)); if (d === 'casa') UI().push(s.tp === 'dono' ? vObras : vVz); };
  cx.addEventListener('click', e => { const g = e.target.closest ? e.target.closest('[data-si]') : null; if (g) abre(g.getAttribute('data-si')); });
  el.querySelectorAll('.si-ct').forEach(b => b.addEventListener('click', () => abre(b.dataset.si)));
};

// ======================================================================
// TELA PRINCIPAL
// ======================================================================
const podeRoca = (G, s) => X.aqui(G) || !!T.cas(G, s);
const ctHtml = (G, s) => `<div class="si-cts">${s.ct.slice(0, s.tp === 'arr' ? 3 : 4).map((c, i) => { const D = T.CR[c.k], q = (s.ul || [])[i], uk = (s.ulk || [])[i], f = D ? Math.max(2, C.fase(c.k, G.year - c.y, tela.e)) : 0; return `<button type="button" class="si-ct" data-si="c${i}"><span class="si-ci">${C.miniCt({ s: c.s, k: c.k, i: G.year - c.y, e: 1, f: D ? (D.per && G.year - c.y < D.per ? 2 : 3) : 0, sd: i + 3 })}</span><span class="si-cx"><b>${D ? cap(D.n) : c.p ? 'Descansando' : 'Vazio'}</b><small>${T.SOLO[c.s][1]}${D && D.per && G.year - c.y < D.per ? ` · dá em ${B.anos(D.per - (G.year - c.y))}` : ''}</small>${q >= 0 && uk && T.CR[uk] ? `<small><em role="img" aria-label="${q} de 3 estrelas">${estrelas(q)}</em> ${uk === c.k ? 'na última' : T.CR[uk].n}</small>` : ''}</span></button>`; }).join('')}</div>`;
X.view = () => {
  const G = B.G, s = X.sync(G);
  if (!s || !(s.tp === 'dono' || s.tp === 'arr' || s.tp === 'avo')) return vComprar();
  s.vis = G.year;
  if (tela.y !== G.year || tela.sd !== s.sd) { tela.y = G.year; tela.sd = s.sd; tela.e = estPadrao(G, s); }
  const it = [], pr = X.presenca(G, s), avo = s.tp === 'avo', arr = s.tp === 'arr', dono = s.tp === 'dono', cz = s.cz && T.CAUSOS.find(k => k.id === s.cz.id), c = T.cas(G, s);
  if (cz && (podeRoca(G, s))) it.push({ icon: cz.ic, t: cz.t, s: 'Aconteceu por lá. Toque para resolver, ou deixe que passa', hot: true, go: true, fn: act(() => causoJoga(G, s, cz)) });
  if (pr === 'longe') it.push({ note: G.prison ? 'Daqui você só vê o sítio nesta foto, colada na parede com pasta de dente.' : B.away() ? 'Lá de cima, o sítio é um pontinho verde. Você sabe qual.' : `Você vê o sítio por vídeo. ${esc(T.trato(s.vz))} segura o telefone de lado.` });
  if (avo) it.push({ note: `O sítio é de ${esc(X.donoTxt(G, s))}. Você entra sem bater.` });
  if (s.ct.length && !(avo && G.me.age < 6)) {
    it.push({ h: avo ? 'A roça' : 'Canteiros', r: 'toque para plantar' });
    it.push({ html: ctHtml(G, s) });
    if (s.sg && podeRoca(G, s)) it.push({ html: `<p class="si-sg"><b>Sinais do ano.</b> ${s.sg.map(x => esc(T.SINAIS[x[0]][x[1]])).join(' ')}</p>` });
    if (podeRoca(G, s)) it.push({ icon: '👒', t: `Seguir o palpite de ${T.trato(s.vz)}`, s: 'Planta os canteiros todos de uma vez', fn: act(() => palpite(G, s)) });
  }
  if (!avo && !menor(G)) it.push({ icon: X.DST[s.dst].ic, t: 'Destino da colheita', s: X.DST[s.dst].n, go: true, fn: act(() => destino(G, s)) });
  it.push({ h: 'Pelo sítio' });
  if (X.aqui(G)) it.push({ icon: '🌾', t: avo ? 'Passar o domingo lá' : 'Passar o dia sem fazer nada', s: B.used('si_dia') ? 'Já teve um dia desses este ano' : 'Uma vez por ano, sem culpa', dis: !!B.used('si_dia'), fn: act(() => dia(G, s)) });
  const car = s.t.filter(t => X.nivel(G, t, s) >= 1).length;
  it.push({ icon: s.t.length ? C.mini(mt(G, s, s.t.find(t => t.k === 'jab') || s.t[0])) : '🌱', t: 'Pomar', s: s.t.length ? `${s.t.length === 1 ? '1 árvore' : s.t.length + ' árvores'}, cada uma com a sua plaquinha${car ? '' : '. Nenhuma dá fruta ainda'}` : 'Nada plantado. A jabuticabeira leva quinze anos, então é bom começar', go: true, fn: () => UI().push(vPomar) });
  if (!arr) it.push({ icon: s.b.length ? C.miniB(s.b[0].k, (C.CORES[s.b[0].k] || [])[s.b[0].c]) : '🐔', t: 'Bichos', s: s.b.length ? s.b.map(b => b.n).slice(0, 4).join(', ') + (s.b.length > 4 ? ' e mais ' + (s.b.length - 4) : '') : 'Nenhum, por enquanto', go: true, fn: () => UI().push(vBichos) });
  it.push({ icon: '🤝', t: 'Vizinhança', s: `${T.trato(s.vz)}, a festa junina e a feira de sábado`, go: true, fn: () => UI().push(vVz) });
  if (dono) {
    it.push({ icon: '🔨', t: 'Casa e obras', s: s.casa ? 'Forno, varanda, açude e outras despesas' : 'A casa está de pé por hábito', go: true, fn: () => UI().push(vObras) });
    it.push({ icon: '🔑', t: 'Morar, cuidar, vender', s: `${pr === 'mora' ? 'Você mora aqui' : pr === 'longe' ? 'Você está longe' : X.distante(G, s) ? 'Você vem nos feriados grandes' : s.md === 'raro' ? 'Você vem de vez em quando' : 'Você vem nos fins de semana'}${c ? ` · ${B.first(c)} no dia a dia` : ''}`, go: true, fn: () => UI().push(vQuem) });
  }
  if (!avo) it.push({ icon: '📒', t: 'Caderno do sítio', s: 'As contas, os antigos donos e o preço do ovo', go: true, fn: () => UI().push(vCad) });
  if (arr) it.push({ icon: '👋', t: 'Devolver a terra', s: `O arrendamento custa ${R$(Pr(3000))} por ano`, fn: act(() => devolve(G, s)) });
  if (c && pr !== 'mora') it.push({ html: `<p class="si-sg"><b>Recado de ${esc(B.first(c))}.</b> “${esc(recado(G, s))}”</p>` });
  return { title: s.nm, top: topo(G, s), items: it, mount: liga };
};
const mt = (G, s, t) => ({ k: t.k, i: idade(G, t), e: (T.AR[t.k].es[0] ?? 2), f: X.nivel(G, t, s), sd: t.y + (t.v || 0) * 31 });
const recado = (G, s) => T.RECADO[(G.year * 5 + s.sd) % T.RECADO.length].replace(/o senhor/g, B.g('o senhor', 'a senhora')).replace(/O senhor/g, B.g('O senhor', 'A senhora')).replace('o dono é bravo', B.g('o dono é bravo', 'a dona é brava'));

// ---------- causo da vez ----------
const causoJoga = async (G, s, k) => {
  const v = (f, ...a) => (typeof f === 'function' ? f(...a) : f), op = k.op.map(o => ({ o, t: v(o.t, G, s), sub: [o.s, o.c && !menor(G) ? R$(Pr(o.c)) : ''].filter(Boolean).join(' · ') }));
  const i = await UI().modal({ icon: k.ic, title: k.t, text: k.x(G, s), choices: op.map(o => ({ t: o.t, sub: o.sub })).concat([{ t: 'Pensar mais um pouco' }]) });
  const o = op[i] && op[i].o; if (!o || st(G) !== s || !s.cz) return null;
  if (o.vende) return vende(G, s, o.vende, 'lote');
  if (o.compra) return compraArr(G, s);
  if (o.c && !paga(G, s, o.c)) return semGrana(o.c);
  s.cz = null; const r = o.f(G, s);
  return Object.assign({ icon: k.ic, keep: true, hd: k.t.length <= 34 ? k.t : '' }, typeof r === 'string' ? { t: r } : r);
};

// ---------- roça ----------
const nota = (s, c, k) => { const D = T.CR[k]; let q = c.s === D.so ? 2 : 0; (s.sg || []).forEach(x => { q += (D.w[x[0]] || 0) * 0.8; }); if (c.k === k && !D.per && (c.r || 0) >= 2) q -= 1.6; if (c.p === 'fei' && k !== 'fei') q += 0.2; return q + D.v / 2600; };
const troca = (G, c, k) => { if (c.k === k) return; if (c.k && T.CR[c.k] && !T.CR[c.k].per) c.p = c.p || c.k; c.k = k; c.y = G.year; c.r = 0; };
const palpite = (G, s) => {
  const n = s.tp === 'arr' ? 3 : 4, usados = s.ct.slice(0, n).filter(c => c.k && T.CR[c.k].per).map(c => c.k);
  s.ct.slice(0, n).forEach(c => { if (c.k && T.CR[c.k].per) return; const k = Object.keys(T.CR).filter(x => !usados.includes(x) && !(T.CR[x].per > 1)).sort((a, b) => nota(s, c, b) - nota(s, c, a))[0]; usados.push(k); troca(G, c, k); });
  return aviso(`${cap(s.ct.slice(0, n).map(c => T.CR[c.k].n).join(', '))}. ${T.trato(s.vz)} garante.`, '👒');
};
const vCt = i => {
  const G = B.G, s = st(G), c = s && s.ct[i]; if (!c) return null;
  const so = T.SOLO[c.s][0], it = [];
  const L = Object.keys(T.CR).sort((a, b) => (T.CR[b].so === c.s) - (T.CR[a].so === c.s));
  L.forEach(k => { const D = T.CR[k], on = c.k === k; it.push({ icon: C.miniCt({ s: c.s, k, i: 5, e: 1, f: 3 }), t: cap(D.n), s: `${D.d}${D.so === c.s ? ' Esta é a terra certa.' : ''}${on && !D.per && c.r >= 3 ? ' A terra já cansou dele aqui.'.replace('dele', art(D, 'dele', 'dela')) : ''}`, r: on ? 'plantado' : '', dis: false, fn: act(() => { troca(G, c, k); UI().back(); return aviso(`${cap(D.n)} no canteiro de ${so}.`, D.ic); }) }); });
  it.push({ icon: '🟫', t: 'Deixar a terra descansar', s: 'Um ano sem plantar. O próximo agradece', r: c.k ? '' : 'agora', fn: act(() => { troca(G, c, ''); UI().back(); return aviso('A terra vai descansar este ano. Alguém tinha que.', '🟫'); }) });
  return { title: `Canteiro de ${so}`, items: [{ html: `<p class="si-sg"><b>Sinais do ano.</b> ${(s.sg || []).map(x => esc(T.SINAIS[x[0]][x[1]])).join(' ')}</p>` }].concat(it) };
};
const destino = async (G, s) => {
  const ks = Object.keys(X.DST), tr = ks.map(k => X.dstOk(G, s, k));
  const i = await UI().modal({ icon: '🧺', title: 'Destino da colheita', text: 'Vale para os próximos anos, até você mudar de ideia.', choices: ks.map((k, j) => ({ t: `${X.DST[k].ic} ${X.DST[k].n}`, sub: tr[j] || X.DST[k].d, cls: k === s.dst ? 'primary' : '' })).concat([{ t: 'Deixar como está' }]) });
  const k = ks[i]; if (!k) return null; if (tr[i]) return aviso(tr[i] + '.', '🔒');
  s.dst = k; return aviso(X.DST[k].n + '.', X.DST[k].ic);
};
const dia = (G, s) => {
  if (!B.limit('si_dia', 1)) return null;
  S('hap', 5); S('hea', 1);
  const gente = X.familia(G).filter(p => p.age >= 4), p = gente.length && B.chance(0.6) ? B.pick(gente) : null; if (p) B.bond(p, 4);
  if (s.tp === 'avo') { const d = X.donoNpc(G, s); if (d) B.bond(d, 5); }
  const nm = !p ? '' : p.rel === 'mae' ? 'sua mãe' : p.rel === 'pai' ? 'seu pai' : p.rel === 'avo' ? B.gp(p, 'seu avô', 'sua avó') : B.first(p), Nm = nm.charAt(0).toUpperCase() + nm.slice(1);
  return mini(B.freshPick('si_dia', T.DIA) + (p ? ' ' + B.freshPick('si_junto', ['{p} estava junto e também não fez nada.', '{p} disse que era a melhor parte da semana e dormiu no meio da frase.', '{p} trouxe bolo e levou picada.', 'Você e {p} quase conversaram. Foi ótimo.', '{p} perguntou a hora uma vez só.']).replace(/^\{p\}/, Nm).replace('{p}', nm) : ''), '🌾', { c: 'good' });
};

// ======================================================================
// POMAR
// ======================================================================
const estado = (G, s, t) => { const n = X.nivel(G, t, s), D = T.AR[t.k], i = idade(G, t); if (t.k === 'ipe') return i >= 6 ? 'floresce em agosto' : 'crescendo'; if (s.lg && G.year === s.lg.y && t.r < (G.gen || 1) && i >= X.prim(t)) return 'não deu este ano'; return n === 3 ? art(D, 'carregado', 'carregada') : n === 2 ? 'dando bem' : n === 1 ? 'primeiras frutas' : `fruta em ${B.anos(Math.max(1, X.prim(t) - i))}`; };
const vPomar = () => {
  const G = B.G, s = st(G); if (!s || !s.t) return null;
  const it = [], pode = X.aqui(G) && (s.tp !== 'avo' || G.me.age >= 5);
  if (pode && s.t.length < X.maxT(s)) it.push({ icon: '🌱', t: 'Plantar uma árvore', s: B.used('si_arv') >= 2 ? 'Duas por ano já dá um pomar' : s.tp === 'arr' ? 'A terra é dos outros. A árvore fica' : 'Com plaquinha, nome e ano', go: true, hot: !s.t.length, dis: B.used('si_arv') >= 2, fn: () => UI().push(vPlantar) });
  if (s.t.length) it.push({ h: 'De pé', r: String(s.t.length) });
  s.t.map((t, i) => ({ t, i })).sort((a, b) => a.t.y - b.t.y).forEach(({ t, i }) => it.push({ icon: C.mini(mt(G, s, t)), t: T.AR[t.k].N, s: `${X.grau(G, t) ? `${cap(X.quem(G, t))} plantou` : 'Você plantou'} em ${t.y} · ${idade(G, t) ? B.anos(idade(G, t)) : 'este ano'}`, r: estado(G, s, t), go: true, fn: () => UI().push(() => vArv(i)) }));
  if (!s.t.length) it.push({ empty: 'Nenhuma árvore ainda. Quem planta hoje reclama da demora; quem não planta também.' });
  return { title: 'Pomar', items: it };
};
const vPlantar = () => {
  const G = B.G, s = st(G); if (!s || !s.t) return null;
  if (B.used('si_arv') >= 2 || s.t.length >= X.maxT(s)) return vPomar();
  return { title: 'Plantar uma árvore', items: [{ note: 'Cada árvore ganha uma plaquinha com quem plantou e quando. A plaquinha fica, mesmo quando a gente não.' }].concat(Object.keys(T.AR).map(k => { const D = T.AR[k]; return { icon: C.mini({ k, i: 40, e: D.es[0] ?? 2, f: 3, sd: 9 }), t: D.N, s: D.d, r: menor(G) ? '' : R$(Pr(D.c)), fn: act(() => plantar(G, s, k)) }; })) };
};
const plantar = async (G, s, k) => {
  const D = T.AR[k];
  if (!menor(G) && G.money < Pr(D.c)) return semGrana(D.c);
  const L = [T.PLACAS[(G.year + s.t.length) % T.PLACAS.length], T.PLACAS[(G.year + s.t.length + 3) % T.PLACAS.length]];
  const i = await UI().modal({ icon: D.ic, title: `${D.N}: a plaquinha`, text: `${G.me.first} plantou em ${G.year}. Quer deixar alguma coisa escrita embaixo?`, choices: [{ t: `“${L[0]}”` }, { t: `“${L[1]}”` }, { t: 'Escrever do seu jeito' }, { t: 'Só o nome e o ano' }, { t: 'Desistir' }] });
  if (i == null || i > 3) return null;
  let nt = L[i] || ''; if (i === 2) { const x = await UI().ask('Na plaquinha', 'Uma frase curta para quem vier depois.', '', { max: 48, icon: '🪧' }); nt = String(x || '').replace(/["“”<>]/g, '').trim().slice(0, 48); }
  if (st(G) !== s || s.t.length >= X.maxT(s) || B.used('si_arv') >= 2) return null;
  if (!paga(G, s, D.c)) return semGrana(D.c);
  B.limit('si_arv', 2);
  const co = s.tp === 'avo' && X.donoNpc(G, s) ? `com ${X.donoTxt(G, s).replace(/^sua /, 'a ').replace(/^seu /, 'o ')}` : '';
  const t = X.planta(G, s, k, Object.assign({}, nt ? { nt } : {}, co ? { co } : {})); if (!t) return null;
  S('hap', 4); B.skill('jardinagem', 2);
  if (!B.flag('si_mem_arv')) { B.setFlag('si_mem_arv'); B.memory(`Plantou ${art(D, 'um', 'uma')} ${D.n} n${T.o(s.nm)} ${s.nm}`, '🌱'); }
  const quando = k === 'ipe' ? '' : ` Primeira fruta: lá por ${G.year + X.prim(t)}.${G.me.age + X.prim(t) > 85 ? ' Você fez a conta e plantou assim mesmo.' : ''}`;
  const tx = B.freshPick('si_plantar', T.PLANTAR) + quando;
  UI().back();
  return { t: tx, icon: '🌱', c: 'good', keep: true, nolog: true, html: `<div class="si-mom">${X.retrato(G, t, { id: 'siN' })}${X.placa(t)}</div><p>${esc(tx)}</p>` };
};
const vArv = i => {
  const G = B.G, s = st(G), t = s && s.t && s.t[i]; if (!t) return null;
  const D = T.AR[t.k], n = X.nivel(G, t, s), it = [], e = n ? D.es[0] : t.k === 'ipe' ? 2 : 3, id = idade(G, t), tm = C.tam(t.k, id), pode = X.aqui(G);
  if (pode && n) it.push({ icon: D.ic, t: `Comer ${D.fru} no pé`, s: B.used('si_comer') ? 'Por este ano, já chega' : n === 3 ? 'Dá para todo mundo e para o chão' : 'Escolhendo bem, dá', dis: !!B.used('si_comer'), fn: act(() => comer(G, s, t)) });
  if (pode && tm >= 0.6 && ['jab', 'man', 'jac', 'aba', 'goi'].includes(t.k)) it.push(t.bal ? { icon: '🪢', t: 'Balançar', s: 'A corda range na mesma nota', dis: !!B.used('si_bal'), fn: act(() => { if (!B.limit('si_bal', 1)) return null; S('hap', 3); const k = crianca(G); if (k) { B.bond(k, 5); return mini(B.freshPick('si_balk', ['Você empurrou {k} até o braço pedir trégua. "Mais alto" foi dito quarenta e uma vezes.', '{k} soltou uma das mãos para acenar. Você envelheceu um pouco ali mesmo.', 'Era para ser cinco minutos. {k} desceu quando ficou escuro, e só porque tinha bolo.', '{k} perguntou quem pendurou o balanço, depois quem plantou a árvore, depois quem inventou a corda. Você respondeu duas.']).replace('{k}', B.first(k)), '🪢'); } return mini(G.me.age < 14 ? B.freshPick('si_balc', ['Você foi tão alto que viu o telhado do vizinho e uma galinha que não devia estar lá.', 'Você pulou no ponto mais alto e caiu de pé, sem ninguém olhando. Ninguém acreditou.', 'Você balançou até o mundo ficar mole. O almoço quase não gostou.']) : B.freshPick('si_bala', ['Você olhou para os dois lados, sentou e balançou. O galho reclamou. Você também, na descida.', 'Só um pouquinho, para testar a corda. A corda foi testada por meia hora.', `O balanço range na mesma nota de quando você ${t.bal < (G.gen || 1) ? 'era criança' : 'pendurou'}. Você ficou até ele parar sozinho.`]), '🪢'); }) } : { icon: '🪢', t: 'Pendurar um balanço', s: menor(G) ? 'Corda, tábua e coragem' : `Corda, tábua e coragem · ${R$(Pr(90))}`, fn: act(() => { if (!paga(G, s, 90)) return semGrana(90); t.bal = G.gen || 1; S('hap', 4); return mini('Você testou o nó três vezes e mandou outra pessoa sentar primeiro. Aguentou. O balanço agora faz parte da árvore.', '🪢', { c: 'good' }); }) });
  if (X.grau(G, t) && t.nt) it.push({ note: `“${esc(t.nt)}” A letra é de ${esc(t.n)}.` });
  if (!X.grau(G, t)) it.push({ icon: '🪧', t: 'Mudar a frase da plaquinha', s: t.nt ? `“${t.nt}”` : 'Só tem o seu nome e o ano', fn: act(async () => { const x = await UI().ask('Na plaquinha', 'Uma frase curta para quem vier depois.', t.nt || '', { max: 48, icon: '🪧' }); if (x == null) return null; t.nt = String(x).replace(/["“”<>]/g, '').trim().slice(0, 48); return aviso('Plaquinha trocada.', '🪧'); }) });
  const top = `<div class="si-mom">${X.retrato(G, t, { e, f: n, id: 'siV' })}${X.placa(t)}</div>`;
  it.unshift({ note: `${id ? `${B.anos(id)[0] === '1' && id === 1 ? 'Um ano' : B.anos(id)} de idade` : 'Plantada este ano'.replace('Plantada', art(D, 'Plantado', 'Plantada'))}, ${estado(G, s, t)}. ${esc(n && t.k !== 'ipe' ? ['', 'As primeiras saem poucas e disputadas.', 'Tem ano bom e ano preguiçoso, como todo mundo.', 'Dá mais do que a família consegue comer, e a família já tentou.'][n] : D.d)}` });
  return { title: D.N, top, items: it };
};
const comer = (G, s, t) => {
  if (!B.limit('si_comer', 1)) return null;
  const D = T.AR[t.k], gr = X.grau(G, t); S('hap', X.nivel(G, t, s) === 3 ? 5 : 3); S('hea', 1);
  const L = [`Você comeu ${D.fru} direto do pé, com caldo no queixo e nenhuma pressa.`, `Três ${D.frus} para você, uma para o sabiá, duas para o chão. O sabiá achou pouco.`.replace(/uma para|duas para/g, m => (D.fg === 'm' ? m.replace('uma', 'um').replace('duas', 'dois') : m)), `Você jurou que era só ${D.fg === 'm' ? 'um' : 'uma'}. A árvore já ouviu essa.`];
  if (t.k === 'jab') L.push('Existe uma técnica: morde, chupa, cospe, repete. Você entrou em transe e saiu quarenta minutos depois, com a camisa manchada.');
  if (gr) L.push(`Você comeu sentado no mesmo lugar em que ${X.quem(G, t)} sentava. O tronco está gasto bem ali.`.replace('sentado', B.g('sentado', 'sentada')));
  return mini(B.freshPick('si_comer_' + t.k, L), D.ic, { c: 'good' });
};

// ======================================================================
// BICHOS
// ======================================================================
const CHEGA = ['{n} desceu da caminhonete, olhou o sítio inteiro e ficou. Em dois dias você descobriu: {g}.', '{n} passou a primeira noite debaixo do tanque. Na segunda já tinha lugar certo e opinião formada. Quem conhece avisa: {g}.', 'O antigo dono entregou {n} depressa demais e acenou até sumir na curva. No dia seguinte você entendeu: {g}.', '{n} cheirou você, cheirou a cerca e preferiu a cerca. Isso melhora com o tempo. O resto, não: {g}.', '{n} chegou num domingo de sol e em meia hora andava como quem paga o imposto da terra. O gênio veio junto: {g}.'];
const PRE = { gal: ['gal', 'galinheiro'], vac: ['cur', 'curral'], bur: ['cur', 'curral'], ove: ['cur', 'curral'] };
const vBichos = () => {
  const G = B.G, s = st(G); if (!s || !s.b) return null;
  const it = s.b.map((b, i) => ({ icon: C.miniB(b.k, (C.CORES[b.k] || [])[b.c]), t: b.n, s: `${T.BI[b.k].N}, ${G.year - b.y ? B.anos(G.year - b.y) : 'recém-chegad' + art(T.BI[b.k], 'o', 'a')} · ${T.BI[b.k].ge[b.m % T.BI[b.k].ge.length][0]}`, go: true, fn: () => UI().push(() => vBicho(i)) }));
  if (!it.length) it.push({ empty: 'Nenhum bicho. O silêncio é bonito, mas ninguém recebe você na porteira.' });
  if (s.lap) it.push({ note: `Tem ${s.lap === 1 ? 'uma cruzinha' : s.lap + ' cruzinhas'} com flor perto do pomar. Todo bicho daqui morre de velho.` });
  if (s.tp === 'dono' && X.aqui(G) && !menor(G) && s.b.length < X.MAXB) {
    it.push({ h: 'Trazer um bicho', r: 'custo por ano' });
    Object.keys(T.BI).forEach(k => { const D = T.BI[k], f = PRE[k] && !s.up[PRE[k][0]]; it.push({ icon: C.miniB(k), t: `${D.N} · ${R$(Pr(D.pr))}`, s: f ? `Precisa de ${PRE[k][1]}` : ({ gal: 'Ovo, opinião e adubo', gan: 'Alarme com penas', bod: 'Aparador de grama e de documentos', vac: 'Leite, se ela quiser', bur: 'Puxa carroça e pensa muito', por: 'Fica de estimação. Ponto final', ove: 'Lã e companhia' })[k], r: R$(Pr(D.mt)), dis: !!f, fn: act(() => { if (s.b.length >= X.MAXB) return null; if (!paga(G, s, D.pr)) return semGrana(D.pr); const b = X.novoBicho(G, s, k); S('hap', 4); return mini(B.freshPick('si_chega', CHEGA).replace(/\{n\}/g, b.n).replace('{g}', D.ge[b.m][0]), D.ic, { c: 'good' }); }) }); });
  }
  return { title: 'Bichos', items: it };
};
const vBicho = i => {
  const G = B.G, s = st(G), b = s && s.b && s.b[i]; if (!b) return null;
  const D = T.BI[b.k], g = D.ge[b.m % D.ge.length], id = G.year - b.y, velho = b.v - id <= 2, it = [], pode = X.aqui(G), viola = b.k === 'vac' && !g[1].length;
  const cor = (C.CORES[b.k] || [])[b.c], q = { gal: 5.4, gan: 4, bod: 3.2, vac: 2.7, bur: 2.4, por: 3.8, ove: 4 }[b.k] || 3;
  const top = `<svg class="si-ret" viewBox="0 0 320 130" role="img" aria-label="${esc(b.n)}, ${esc(D.n)}"><rect width="320" height="130" fill="#cfeef7"/><path d="M0 88 Q90 70 180 84 T320 80 V130 H0Z" fill="#8ccf63"/><ellipse cx="162" cy="114" rx="62" ry="6" fill="#1f3a1a" opacity=".16"/>${C.bicho(b.k, 158, 114, q, cor, 0, '')}</svg>`;
  it.push({ note: `<b>${esc(b.n)}</b>, ${D.n}${id ? ' de ' + B.anos(id) : ' recém-chegad' + art(D, 'o', 'a')}. Gênio: ${g[0]}.${velho ? ` Anda mais devagar e dorme mais. Merece o sol da manhã.` : ''}` });
  if (pode && viola) it.push({ icon: '🪕', t: 'Tocar uma moda de viola', s: B.used('si_ag' + i) ? 'O show deste ano já foi' : 'Sem moda, sem leite', dis: !!B.used('si_ag' + i), fn: act(async () => {
    if (!B.limit('si_ag' + i, 1)) return null; let q1 = 1; try { q1 = B.m3 && B.m3.play ? (await B.m3.play('rhythm', { title: '🪕 Moda de viola', sub: `${b.n} só solta o leite se você acertar o compasso.`, dur: 14000, diff: 0.8 })).q : 1; } catch (e) { q1 = 1; }
    if (q1 === 2) { S('hap', 6); B.skill('violao', 3); if (!menor(G)) { B.money(P(180)); s.din.r += 180; } return mini(`${b.n} fechou os olhos na segunda estrofe. Foram onze litros e um suspiro. O vizinho aplaudiu da cerca.`, '🥛', { c: 'good' }); }
    if (q1 === 1) { S('hap', 3); B.skill('violao', 1); return mini(`Seis litros. ${b.n} achou a introdução comprida, mas respeitou o refrão.`, '🥛'); }
    S('hap', 1); return mini(`${b.n} ouviu até o fim, virou o rosto e não deu uma gota. Você prometeu ensaiar.`, '🥛'); }) });
  else if (pode) it.push({ icon: '🫳', t: 'Fazer um agrado', s: B.used('si_ag' + i) ? 'Já teve agrado este ano' : 'Por sua conta e risco', dis: !!B.used('si_ag' + i), fn: act(() => { if (!B.limit('si_ag' + i, 1)) return null; S('hap', 3); return mini(cap(B.freshPick('si_g_' + b.k + b.m, g[1].length ? g[1] : ['{n} aceitou o agrado e pediu bis.']).replace(/\{n\}/g, b.n)), D.ic); }) });
  if (s.tp === 'dono' && !menor(G)) {
    it.push({ icon: '✏️', t: 'Trocar o nome', s: 'Ele não vai atender de qualquer jeito'.replace('Ele', art(D, 'Ele', 'Ela')), fn: act(async () => { const x = await UI().ask('Nome do bicho', `Como ${b.n} vai se chamar?`, b.n, { max: 16 }); const v = String(x || '').trim().slice(0, 16); if (!v) return null; b.n = v; return aviso(`Agora é ${v}.`, D.ic); }) });
    it.push({ icon: '🏡', t: `Dar para ${T.trato(s.vz)} cuidar`, s: 'Vai morar do outro lado da cerca', fn: act(async () => { if (!await UI().confirm('Mudar de casa?', `${b.n} vai morar com ${T.trato(s.vz)}. Dá para ver da sua varanda.`, 'Levar', 'Ficar', D.ic)) return null; s.b.splice(s.b.indexOf(b), 1); s.vz.b = B.clamp(s.vz.b + 6); UI().back(); return mini(`${b.n} atravessou a cerca, conferiu o cocho novo e no dia seguinte veio tomar café na sua casa.`, D.ic); }) });
  }
  return { title: b.n, top, items: it };
};

// ======================================================================
// VIZINHANÇA
// ======================================================================
const vVz = () => {
  const G = B.G, s = st(G); if (!s || !s.vz) return null;
  const v = s.vz, it = [], pode = X.aqui(G), dono = s.tp === 'dono', T0 = T.trato(v), ad = !menor(G);
  it.push({ icon: v.g === 'f' ? '👩‍🌾' : '👨‍🌾', t: T0, s: `${v.a} anos, ${T.VZ[v.k % T.VZ.length]}${v.cp ? ` · ${art(v, 'seu compadre', 'sua comadre')}` : ''}`, meter: { v: v.b } });
  if (pode) it.push({ icon: '☕', t: 'Prosa na cerca', s: B.used('si_prosa') ? 'A prosa deste ano já rendeu' : 'Leva a tarde inteira', dis: !!B.used('si_prosa'), fn: act(() => { if (!B.limit('si_prosa', 1)) return null; v.b = B.clamp(v.b + 6); S('hap', 3); return mini(B.freshPick('si_prosa', T.PROSA).replace(/\{v\}/g, T0), '☕'); }) });
  if (dono) it.push({ icon: '📏', t: s.cer > 0 ? `A cerca entrou ${s.cer} palmos` : s.cer < 0 ? 'A cerca está a seu favor' : 'A cerca está no lugar', s: s.cer > 0 ? 'Dá para ver no desenho. Ninguém comenta' : s.cer < 0 ? 'Dois palmos. Ninguém comenta' : 'Por enquanto', dis: !pode || !ad || s.cer <= 0 || !!B.used('si_cerca'), fn: act(() => cerca(G, s)) });
  if (pode && dono && ad) {
    const kid = B.kids().find(k => k.age <= 9 && !(s.bat || []).includes(k.id));
    if (!v.cp && kid && v.b >= 50) it.push({ icon: '🕊️', t: `Chamar para ${art(v, 'padrinho', 'madrinha')} de ${B.first(kid)}`, s: 'Compadre mede a cerca de outro jeito'.replace('Compadre', art(v, 'Compadre', 'Comadre')), fn: act(() => { v.cp = 1; v.b = B.clamp(v.b + 25); s.bat = (s.bat || []).concat([kid.id]).slice(-4); S('hap', 6); B.memory(`${T0} batizou ${B.first(kid)} no sítio`, '🕊️', kid.id); return { t: `${T0} aceitou antes de você terminar a frase e foi comprar sapato. Na festa, chorou, dançou e disse que cerca entre compadres é só enfeite. No ano seguinte a cerca andou um palmo em vez de dois.`, icon: '🕊️', c: 'good' }; }) });
    it.push({ icon: '🙌', t: 'Mutirão', s: s.mut && G.year - s.mut < 3 ? 'A vizinhança ainda está com dor nas costas' : v.b < 45 ? 'Falta um pouco de prosa antes de pedir' : 'A próxima obra sai pela metade', dis: !!(s.mut && G.year - s.mut < 3) || v.b < 45, fn: act(() => { if (!paga(G, s, 260)) return semGrana(260); s.mut = G.year; v.b = B.clamp(v.b + 5); S('hap', 5); return mini(B.freshPick('si_mut', ['Vieram dezoito pessoas, seis enxadas e uma sanfona. Você serviu comida para trinta e não sobrou.', 'Às dez da manhã estava tudo capinado. Às onze começou a discussão sobre o ponto do arroz, que durou mais que o serviço.', `${T0} trouxe a família inteira e um primo que só dá ordem. O primo foi quem mais suou.`]) + ' A próxima obra deste ano sai pela metade.', '🙌', { c: 'good' }); }) });
  }
  if (pode) {
    it.push({ h: 'O ano na roça' });
    if (ad) it.push({ icon: '🔥', t: 'Dar uma festa junina', s: s.fj === G.year ? 'Já teve. Veja o sítio no inverno' : `Fogueira, sanfona e milho · ${R$(Pr(900))}`, dis: s.fj === G.year, hot: false, fn: act(() => festa(G, s)) });
    if (ad && s.tp !== 'avo') it.push({ icon: '🧺', t: 'Feira de sábado', s: B.used('si_feira') ? 'A banca deste ano já foi montada' : (s.ul || []).some(q => q >= 1) ? 'Você monta a banca e escolhe o preço' : 'Falta colher alguma coisa primeiro', dis: !!B.used('si_feira') || !(s.ul || []).some(q => q >= 1), fn: act(() => feira(G, s)) });
    if (s.up && s.up.acu || s.tp === 'avo') it.push({ icon: '🎣', t: 'Pescar no açude', s: B.used('si_pesca') ? 'Os peixes pediram um tempo' : 'Isca, banquinho e silêncio', dis: !!B.used('si_pesca'), fn: act(() => pesca(G, s)) });
  }
  return { title: 'Vizinhança', items: it };
};
const cerca = async (G, s) => {
  const v = s.vz, T0 = T.trato(v), k = T.CAUSOS.find(x => x.id === 'cerca');
  const i = await UI().modal({ icon: '📏', title: 'A cerca', text: `São ${s.cer} palmos para dentro da sua terra. ${T0} está na varanda, olhando para o outro lado com muita dedicação.`, choices: k.op.map(o => ({ t: o.t })) });
  const o = k.op[i]; if (!o || !B.limit('si_cerca', 1)) return null;
  const r = o.f(G, s); return Object.assign({ icon: '📏', nolog: true, keep: true }, typeof r === 'string' ? { t: r } : r);
};
const festa = async (G, s) => {
  if (G.money < Pr(900)) return semGrana(900);
  const i = await UI().modal({ icon: '🔥', title: 'Festa junina do sítio', text: 'O que não pode faltar?', choices: [{ t: 'Quadrilha com casamento matuto', sub: 'Alguém vai ser a noiva' }, { t: 'Fogueira, sanfona e milho cozido', sub: 'O básico bem-feito' }, { t: 'Leilão de prendas', sub: 'A renda vai para a escola rural' }, { t: 'Deixar para outro ano' }] });
  if (i == null || i > 2) return null; if (!paga(G, s, 900)) return semGrana(900);
  s.fj = G.year; tela.e = 2; s.vz.b = B.clamp(s.vz.b + 10); const f = X.familia(G); f.forEach(p => B.bond(p, 4)); B.friends().forEach(p => B.bond(p, 3)); S('hap', 9);
  if (!B.flag('si_fj1')) { B.setFlag('si_fj1'); B.memory(`Primeira festa junina n${T.o(s.nm)} ${s.nm}`, '🔥'); }
  const v = T.trato(s.vz), am = B.friends()[0], n = am ? B.first(am) : v;
  const L = [
    [`${v} fez o papel de noiva com véu de cortina e fugiu na hora do sim, como manda a tradição. Correram atrás até a porteira, que alguém tinha deixado aberta.`, `O padre era ${n}, com um lençol e um cardápio na mão. Casou quatro casais e uma pessoa que só estava passando.`],
    ['Alguém gritou "olha a cobra" e uma visita da cidade subiu na mesa. Ficou lá até a canjica. Às três da manhã ainda tinha sanfona, brasa e um dormindo de chapéu.', `${v} pulou a fogueira por promessa, com sucesso parcial. O chapéu segue desaparecido e o joelho entrou na história da família.`],
    ['Um frango assado foi arrematado por três vezes o preço, devolvido para a mesa e arrematado de novo. A escola ganhou um telhado. O frango não chegou a ser comido.', `${n} deu o maior lance da noite numa toalha de crochê que a própria mãe tinha doado. A escola rural agradece.`]
  ][i];
  if (i === 2) S('karma', 4);
  return { t: B.freshPick('si_festa' + i, L), icon: '🔥', c: 'good', keep: true };
};
const feira = async (G, s) => {
  const q = Math.max(0, ...(s.ul || [0])), j = (s.ul || []).indexOf(q), D = T.CR[(s.ulk || [])[j]] || T.CR.mil, n = D.n;
  const i = await UI().modal({ icon: '🧺', title: 'Feira de sábado', text: `Quatro e meia da manhã, lona esticada, ${art(D, 'o seu', 'a sua')} ${n} na frente. Uma senhora já pegou, apertou, cheirou e perguntou: "Quanto?"`, choices: [{ t: 'O preço justo', sub: 'Vende quase tudo' }, { t: 'O preço de quem viu você chegar de carro', sub: 'Vende menos, ganha mais, talvez' }, { t: 'Leva, depois a gente acerta', sub: 'Fiado, com caderneta' }] });
  if (i == null || i > 2 || !B.limit('si_feira', 1)) return null;
  const base = 260 + 150 * q; let v = base, t;
  if (i === 0) { S('hap', 4); t = B.freshPick('si_feira0', [`Às onze não tinha mais nada na lona. A senhora voltou para dizer que ${art(D, 'o', 'a')} ${n} da semana passada estava melhor. Na semana passada você não veio.`, `Vendeu tudo, menos uma abóbora feia, que levou para casa e batizou.`]); }
  else if (i === 1) { v = B.chance(0.5) ? base * 1.7 : base * 0.45; S('hap', v > base ? 5 : 0); t = v > base ? `Um casal de turistas pagou sem pechinchar e pediu para tirar foto com ${art(D, 'o', 'a')} ${n}. ${art(D, 'Ele', 'Ela')} saiu melhor que você.` : 'A senhora riu, chamou a vizinha e as duas riram juntas. No fim do dia você vendeu pela metade e aprendeu o que é um olhar de feirante.'; }
  else { v = B.chance(0.7) ? base * 1.15 : base * 0.3; S('hap', 4); S('karma', 3); s.vz.b = B.clamp(s.vz.b + 5); t = v > base ? 'Todo mundo pagou no sábado seguinte, inclusive um senhor que não tinha comprado nada e insistiu.' : 'Metade pagou. A outra metade agora atravessa a rua quando vê você, com muita simpatia.'; }
  B.money(P(v)); s.din.r += Math.round(v);
  return mini(`${t} Rendeu ${R$(Pr(v))}.`, '🧺', { c: v >= base ? 'good' : '' });
};
const pesca = async (G, s) => {
  if (!B.limit('si_pesca', 1)) return null; let q = 1; try { q = B.m3 && B.m3.play ? (await B.m3.play('fishing', { title: '🎣 O açude', sub: 'Lance a linha e toque quando morder.', tries: 3 })).q : 1; } catch (e) { q = 1; }
  S('hap', [2, 4, 7][q]); return mini(B.freshPick('si_pe' + q, [['Nada. Um peixe subiu, olhou a isca, olhou você e desceu. Ficou a tarde.', 'Você pescou uma bota. Não é a sua, mas serve.', 'O pato comeu a isca três vezes. O pato está ótimo.'], ['Uma tilápia do tamanho de um chinelo. Na venda ela já estava do tamanho de um remo.', 'Dois lambaris. Fritos, viraram quatro mordidas e uma opinião sobre sal.', 'Um peixe médio, que você descreveu com as mãos. As mãos foram se afastando durante a semana.'], ['Três peixes bons e um que você soltou por respeito. Jantar garantido e história para o ano inteiro.', 'O maior do açude veio na última isca. Tirou foto com você, ganhou nome e voltou para a água.', 'Peixe para a casa, para a vizinhança e para o gato, que esperou sentado desde cedo.']][q]), '🎣', { c: q === 2 ? 'good' : '' });
};

// ======================================================================
// OBRAS
// ======================================================================
const OB = [
  ['casa', 'Reformar a casa', 32000, '🏚️', 'Telhado, parede azul e chuveiro que não dá choque', 'A casa ficou de pé por vontade própria, pela primeira vez em anos. O pedreiro achou um ninho no forro e fez a obra em volta.'],
  ['gal', 'Galinheiro', 2200, '🐔', 'Para ter galinha', 'O galinheiro ficou pronto e a primeira a entrar foi uma galinha que não é sua. Escolheu o melhor poleiro.'],
  ['cur', 'Curral', 6500, '🐄', 'Para ter vaca, burro e ovelha', 'Cinco mourões, dez tábuas e um portão que fecha. Você fechou e abriu várias vezes, só pelo som.'],
  ['for', 'Forno de barro', 2400, '🫙', 'Libera queijo, geleia e pão no fim de semana', 'O primeiro pão saiu preto por fora e cru por dentro. O segundo fez a vizinhança aparecer com manteiga.'],
  ['var', 'Varanda com rede', 8500, '🌅', 'Precisa da casa reformada. Libera hóspedes', 'A rede ficou na altura certa e a conversa também. Desde então, ninguém usa a sala.'],
  ['acu', 'Açude', 11000, '🎣', 'Peixe, pato e um lugar para olhar', 'A máquina cavou em dois dias. A chuva levou um mês para encher e o pato, dez minutos para tomar posse.'],
  ['ant', 'Antena de internet', 3200, '📡', 'Para trabalhar da roça e mandar cestas', 'O sinal chegou. A primeira mensagem que entrou foi do grupo da família, com 1.904 não lidas.']
];
const vObras = () => {
  const G = B.G, s = st(G); if (!s || s.tp !== 'dono') return null;
  const mut = s.mut === G.year && !B.used('si_mutob'), it = [], pode = X.aqui(G) && !menor(G), a = X.bem(G, s);
  if (mut) it.push({ note: '🙌 Mutirão: a próxima obra sai pela metade.' });
  OB.forEach(([k, n, c, ic, d, r]) => {
    const tem = k === 'casa' ? s.casa : s.up[k]; if (tem || (k === 'ant' && T.PF[s.pf].net > 0)) return;
    const v = mut ? c / 2 : c, tr = k === 'var' && !s.casa;
    it.push({ icon: ic, t: n, s: d, r: R$(Pr(v)), dis: !pode || tr, fn: act(() => { if (!paga(G, s, v)) return semGrana(v); if (mut) B.limit('si_mutob', 1); if (k === 'casa') { s.casa = 1; if (a) a.cond = 95; } else s.up[k] = 1; if (a) a.value = Math.round(a.value + P(c * 0.55)); S('hap', k === 'casa' ? 8 : 5); return mini(r, ic, { c: 'good' }); }) });
  });
  const fei = OB.filter(o => (o[0] === 'casa' ? s.casa : s.up[o[0]])).map(o => o[1].toLowerCase().replace('reformar a casa', 'casa reformada'));
  if (!it.length) it.push({ empty: 'Está tudo pronto. Agora é só consertar para sempre.' });
  if (s.casa && s.up.var && pode) { it.push({ h: 'Hóspedes' }); it.push({ icon: '🧳', t: s.hs ? 'Parar de receber hóspedes' : 'Abrir a porteira para hóspedes', s: s.hs ? 'Estão vindo nos feriados. Um deles ainda não achou a saída' : 'Turismo rural: café, silêncio e gente perguntando a senha', fn: act(() => { s.hs = s.hs ? 0 : 1; return mini(s.hs ? B.freshPick('si_hs1', ['Você pôs uma placa e um anúncio. O primeiro hóspede chegou às onze da noite, sem bateria, e chamou o sapo de "som ambiente".', 'A primeira família perguntou a que horas liga a cachoeira. Reservaram o ano que vem antes de achar a saída.', 'Um casal veio desligar do mundo e passou dois dias com o celular para cima, procurando o mundo.']) : B.freshPick('si_hs0', ['Você recolheu a placa. O último hóspede chorou na despedida e levou uma muda, um ovo e o tapete.', 'Placa guardada. O silêncio voltou aos poucos, desconfiado, olhando se não tinha mala.']), '🧳'); }) }); }
  if (fei.length) it.push({ note: `Já tem: ${esc(fei.join(', '))}.` });
  return { title: 'Casa e obras', items: it };
};

// ======================================================================
// CADERNO DO SÍTIO
// ======================================================================
const NC = { m: 'Manutenção, luz e o que quebrou', c: 'Gasolina e pneu', b: 'Ração, vacina e sal', k: 'Salário de quem cuida', a: 'Arrendamento', e: 'Estrada até o trabalho', r: 'Colheita', o: 'Ovos', l: 'Leite e queijo', h: 'Hóspedes' };
const vCad = () => {
  const G = B.G, s = st(G); if (!s || !s.din) return null;
  const it = [], L = s.cd || [], tot = L.reduce((x, y) => x + y[1], 0), d = s.din, sal = d.r - d.g;
  if (menor(G)) it.push({ note: 'As contas são assunto dos adultos. Você só sabe que falam baixo quando abrem este caderno.' });
  else if (L.length) {
    it.push({ h: 'Último ano', r: (tot >= 0 ? 'sobrou ' : 'faltou ') + R$(P(Math.abs(tot))) });
    it.push({ html: `<div class="si-cad">${L.map(x => `<div><span>${NC[x[0]] || ''}</span><b class="${x[1] < 0 ? 'neg' : 'pos'}">${x[1] < 0 ? '−' : '+'}${esc(R$(P(Math.abs(x[1]))))}</b></div>`).join('')}</div>` });
  } else it.push({ note: 'Ainda não fechou nenhum ano. A primeira página está limpa e otimista.' });
  if (!menor(G) && (d.g || d.r)) {
    const ovo = d.ov ? Math.max(0, (d.g - d.r) / d.ov) : 0;
    const f = sal >= 0 ? 'O sítio está no lucro. Não conte para ninguém, porque ninguém vai acreditar.' : d.ov ? `Dividindo o prejuízo pelos ${B.num(d.ov)} ovos, cada um custou ${ovoR(ovo)}. Eram ótimos.` : s.tp === 'arr' ? 'A terra é dos outros. O prejuízo já é todo seu.' : ['Sítio dá duas alegrias. A segunda depende de comprador.', 'Cada couve deste sítio podia ter vindo de táxi.', 'Se perguntarem, foi um ótimo investimento em ar puro.', 'A conta não fecha. A porteira também não, então está tudo combinando.'][(G.year + s.sd) % 4];
    it.push({ h: 'Desde o começo' }); it.push({ html: `<div class="si-cad"><div><span>Entrou</span><b class="pos">${esc(R$(P(d.r)))}</b></div><div><span>Saiu</span><b class="neg">${esc(R$(P(d.g)))}</b></div></div>` }); it.push({ note: esc(f) });
  }
  const g = s.ger || []; if (g.length) { it.push({ h: 'Quem abriu esta porteira' }); it.push({ html: `<div class="si-cad">${g.map(x => `<div><span>${esc(x[0])}</span><b>desde ${x[1]}</b></div>`).join('')}</div>` }); }
  return { title: 'Caderno do sítio', items: it };
};
const ovoR = v => 'R$ ' + (P(v * 100) / 100).toFixed(2).replace('.', ',');

// ======================================================================
// QUEM CUIDA, MORAR, VENDER
// ======================================================================
const trabalho = (G, s) => (!G.job ? 'sem' : B.officeJob(G) && X.net(s, G) >= 1 ? 'casa' : X.distante(G, s) ? 'longe' : T.PF[s.pf].h <= 90 ? 'estrada' : 'longe');
const vQuem = () => {
  const G = B.G, s = st(G); if (!s || s.tp !== 'dono') return null;
  const it = [], c = T.cas(G, s), mora = X.mora(G), pode = X.aqui(G), ad = !menor(G), a = X.bem(G, s);
  if (!ad) { it.push({ note: 'Até você fazer 18 anos, a família resolve essa parte. A sua é não deixar a porteira aberta.' }); return { title: 'Morar, cuidar, vender', items: it }; }
  if (!mora) {
    it.push({ h: 'A sua presença' });
    if (X.distante(G, s)) it.push({ note: `Você mora ${B.sys.cidades.em(G.city)}, e o sítio fica perto ${B.sys.cidades.de(s.c)}. Não dá para ir e voltar num fim de semana: você vem nos feriados grandes.${c ? '' : ' Sem caseiro, o mato assume.'}` });
    else [['fds', '🚗', 'Todo fim de semana', `Gasolina: ${R$(Pr(T.PF[s.pf].comb))} por ano`], ['raro', '🗓️', 'De vez em quando', 'Sem caseiro, o mato assume']].forEach(([k, ic, n, d]) => it.push({ icon: ic, t: n, s: d, r: s.md === k ? 'agora' : '', fn: act(() => { s.md = k; return aviso(n + '.', ic); }) }));
    if (pode && !G.royal) it.push({ icon: '🧳', t: 'Trocar a cidade pela roça', s: 'Morar aqui de vez. Dá para voltar', go: true, fn: act(() => mudar(G, s)) });
  } else { it.push({ note: `Você mora aqui${s.mv ? ' desde ' + s.mv : ''}.${s.est && G.job ? ` São ${T.PF[s.pf].h} minutos de estrada para trabalhar, e mais ${T.PF[s.pf].h} para voltar.` : ''}` }); it.push({ icon: '🏙️', t: 'Voltar para a cidade', s: 'O sítio continua seu', go: true, fn: act(() => voltar(G, s)) }); }
  it.push({ h: 'Caseiro' });
  if (c) { it.push({ av: c, t: B.name(c), s: `${c.age} anos, ${T.CQ[s.cq % T.CQ.length]}`, r: R$(Pr(20500)) + '/ano', go: true, fn: () => B.sys.people && B.sys.people.viewPerson ? UI().push(() => B.sys.people.viewPerson(c.id)) : null }); it.push({ icon: '👋', t: 'Dispensar', s: 'Com carta, abraço e acerto', fn: act(async () => { if (!await UI().confirm('Dispensar?', `${B.first(c)} cuida do sítio como se fosse ${art(c, 'dele', 'dela')}. O acerto custa ${R$(Pr(2600))}.`, 'Dispensar', 'Ficar', '👋')) return null; if (!paga(G, s, 2600)) return semGrana(2600); s.cas = null; B.bond(c, -15); return mini(`${B.first(c)} devolveu a chave, explicou o segredo da bomba e avisou que o segredo da bomba não funciona.`, '👋'); }) }); }
  else it.push({ icon: '👨‍🌾', t: 'Contratar alguém para cuidar', s: `${R$(Pr(20500))} por ano, com carteira assinada`, dis: !pode, fn: act(() => contrata(G, s)) });
  it.push({ h: 'Papelada' });
  it.push({ icon: '🪧', t: 'Mudar o nome do sítio', s: 'Está pintado na porteira', fn: act(async () => { const x = await UI().ask('Nome na porteira', 'Como o sítio vai se chamar?', s.nm, { max: 26, icon: '🪧' }); const v = String(x || '').replace(/[<>]/g, '').trim().slice(0, 26); if (!v) return null; s.nm = v; if (a) a.name = v; return aviso('A tinta ainda está fresca.', '🪧'); }) });
  const soc = (s.soc || []).map(id => B.npc(id)).filter(p => p && p.alive);
  if (s.pt && s.pt < 0.99 && a) { const falta = Math.round(a.value * (1 / s.pt - 1)); it.push({ icon: '🤝', t: soc.length ? `Comprar a parte de ${soc.map(p => B.first(p)).join(' e ')}` : 'Comprar as outras partes', s: `Você tem ${Math.round(s.pt * 100)}% da terra e 100% da porteira`, r: R$(falta), fn: act(async () => { if (!await UI().confirm('Ficar com tudo?', `As outras partes valem ${R$(falta)}.`, 'Comprar', 'Agora não', '🤝')) return null; if (!B.pay(falta)) return { t: 'Falta dinheiro, e irmão não parcela.', icon: '💸' }; a.value += falta; s.pt = 1; s.soc = []; soc.forEach(p => B.bond(p, 5)); return { t: `Assinaram na mesa da cozinha, com o café esfriando em volta do papel. Agora ${T.o(s.nm)} ${s.nm} é por sua conta, inclusive a goteira que ninguém assumia.`, icon: '🤝', c: 'good' }; }) }); }
  if (a) it.push({ icon: '💰', t: 'Vender o sítio', s: s.t.length ? 'As árvores vão junto' : 'Com a porteira e tudo', r: R$(Math.max(0, valorV(a, 1))), fn: act(() => vende(G, s, 1, 'venda')) });
  return { title: 'Morar, cuidar, vender', items: it };
};
const contrata = async (G, s) => {
  const g = [B.chance(0.5) ? 'm' : 'f', B.chance(0.5) ? 'm' : 'f'], q = B.shuffle([0, 1, 2, 3, 4]).slice(0, 2);
  const L = g.map((x, i) => ({ g: x, first: B.freshName(x, 'BR'), age: B.rand(32, 57), q: q[i] }));
  const i = await UI().modal({ icon: '👨‍🌾', title: 'Quem vai cuidar?', text: `Duas pessoas responderam ao aviso na venda. ${T.trato(s.vz)} conhece as duas e não quis comentar.`, choices: L.map(x => ({ t: `${x.first}, ${x.age} anos`, sub: cap(T.CQ[x.q]) })).concat([{ t: 'Ninguém, por enquanto' }]) });
  const x = L[i]; if (!x || st(G) !== s) return null;
  const p = B.newNpc({ rel: 'conhecido', g: x.g, first: x.first, age: x.age, bond: 55 }); p.job = art(x, 'Caseiro', 'Caseira'); p.met = G.me.age;
  s.cas = p.id; s.cq = x.q;
  return mini(`${x.first} chegou com uma mala, um rádio e um cachorro que não estava no combinado. No fim da primeira semana, o sítio parecia outro. Você pagou a ração do cachorro.`, '👨‍🌾', { c: 'good' });
};
const mudar = async (G, s) => {
  if (!s.casa) return { t: 'A casa pinga em cima da cama, da mesa e do fogão. Dá para visitar, mas para morar falta uma reforma.', icon: '🏚️', toast: true, nolog: true };
  const w = trabalho(G, s), par = B.partner(), D = T.PF[s.pf], teen = B.kids().filter(k => k.age >= 11 && k.age <= 17)[0], n = X.net(s, G);
  const op = par ? (par.id.charCodeAt(0) + par.id.charCodeAt(1)) % 3 : -1, fala = op === 0 ? 'já escolheu o lugar da rede' : op === 1 ? 'topa, desde que tenha farmácia a menos de uma hora' : 'pergunta três vezes se é por pouco tempo';
  const pro = ['Silêncio de verdade', 'Café com horizonte', s.t.length ? 'Fruta no pé' : 'Terra para plantar', 'Aluguel nenhum'], con = [n >= 1 ? 'Internet que cai com a chuva' : 'Internet só em cima da pedra', `Mercado a ${D.h >= 60 ? Math.round(D.h / 60) + 'h' : D.h + ' min'}`, 'Saudade de gente e de pastel', G.job ? { casa: 'Reunião com galo ao fundo', estrada: `${D.h} minutos de estrada para trabalhar`, longe: 'O seu emprego fica longe demais' }[w] : 'Domingo todo dia'];
  const html = `<div class="si-pc"><div><b>O que você ganha</b>${pro.map(x => `<span>${esc(x)}</span>`).join('')}</div><div><b>O que você perde</b>${con.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>${par ? `<p>${esc(`${B.first(par)} ${fala}.`)}</p>` : ''}${teen ? `<p>${esc(`${B.first(teen)}, com ${teen.age} anos, perguntou se dá para ficar na cidade com a internet.`)}</p>` : ''}`;
  const ops = []; if (w === 'sem') ops.push(['Fazer as malas', 'vai']); else { if (w !== 'longe') ops.push([w === 'casa' ? 'Ir e trabalhar da varanda' : 'Ir e encarar a estrada', 'vai']); ops.push(['Largar o emprego e ir', 'larga']); } ops.push(['Ficar na cidade', '']);
  const i = await UI().modal({ icon: '🧳', title: 'Trocar a cidade pela roça?', html, choices: ops.map(x => ({ t: x[0], cls: x[1] === 'vai' ? 'primary' : '' })) });
  const r = ops[i] && ops[i][1]; if (!r || st(G) !== s || !X.bem(G, s)) return null;
  if (r === 'larga' && B.sys.career && B.sys.career.quit) B.sys.career.quit(true);
  if (X.distante(G, s)) { G.city = s.c; if (B.sys.cidades.track) B.sys.cidades.track(G); }
  s.est = r === 'vai' && w === 'estrada' ? 1 : 0; s.mv = G.year; G.home = s.uid; G.rent = null; B.setFlag('movedOut'); if (G.flags.comFilho) delete G.flags.comFilho;
  if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G); X.casaVz(G); if (G.hm) G.hm.intro = null;
  S('hap', 9); if (par) B.bond(par, [8, 2, -5][op]); if (teen) B.bond(teen, -4);
  B.memory('Trocou a cidade pela roça', '🌾');
  return { t: `${r === 'larga' ? 'Você entregou o crachá, devolveu o cacto da mesa e pegou a estrada. ' : ''}Na primeira noite, o silêncio era tanto que você não dormiu. Na segunda, ${T.trato(s.vz)} apareceu às cinco e meia com um bolo e a informação de que o dia já estava na metade.`, icon: '🌾', c: 'good', keep: true };
};
const voltar = async (G, s) => {
  const o = G.assets.find(x => x.kind === 'casa' && x.uid !== s.uid && !x.tenant);
  if (o) { if (!await UI().confirm('Voltar para a cidade?', `Você volta a morar em: ${o.name}. O sítio fica para os fins de semana.`, 'Voltar', 'Ficar', '🏙️')) return null; G.home = o.uid; }
  else { G.home = null; const r = B.sys.home && B.sys.home.moveOut ? await B.sys.home.moveOut() : null; if (!G.home && !G.rent || G.home === s.uid) { G.home = s.uid; return r && r.t && !G.rent ? Object.assign({ nolog: true, toast: true }, { t: r.t, icon: r.icon }) : null; } }
  if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G); s.md = 'fds'; s.est = 0; s.mv = null; S('hap', 1);
  return { t: 'De volta à cidade. No primeiro dia, você deu bom-dia para o prédio inteiro. No terceiro, para o porteiro. Na sexta à tarde, o carro já estava virado para a estrada.', icon: '🏙️', keep: true };
};
const valorV = (a, m) => Math.round(a.value * 0.95 * m) - (B.sys.assets && B.sys.assets.payoff ? B.sys.assets.payoff(a) : a.loan || 0);
const vende = async (G, s, m, why) => {
  const a = X.bem(G, s); if (!a) return null; const v = valorV(a, m === 1 ? 1 : m / 0.95), j = s.t.find(t => t.k === 'jab'), herd = s.t.find(t => X.grau(G, t) > 0);
  if (!await UI().confirm('Vender o sítio?', `Você recebe ${R$(v)}.${herd ? ` ${cap(X.quem(G, herd))} plantou ${art(T.AR[herd.k], 'o', 'a')} ${T.AR[herd.k].n} do quintal em ${herd.y}. Árvore não vai na mudança.` : j ? ' A jabuticabeira fica. Árvore não vai na mudança.' : ''}`, 'Vender', 'Ficar com ele', '💰')) return null;
  if (X.mora(G) || G.home === s.uid) G.home = null;
  G.assets = G.assets.filter(x => x !== a); X.perde(G, s, why); B.money(v); S('hap', -3); if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G);
  const n = st(G).ex.nw; B.memory(`Vendeu ${T.o(s.nm)} ${s.nm}`, '🔑');
  UI().back();
  return { t: why === 'lote' ? `Você assinou por ${R$(v)}. Na saída, fechou a porteira por costume. Na semana seguinte, ela já não estava lá.` : `${n.n} comprou ${T.o(s.nm)} ${s.nm} por ${R$(v)}, mediu a cerca no passo e ficou olhando para o vizinho. Você entregou a chave e explicou o tranco para a esquerda.`, icon: '🔑', keep: true };
};
const devolve = async (G, s) => {
  if (!await UI().confirm('Devolver a terra?', `${T.trato(s.dono)} pega a chave de volta.${s.t.length ? ' O que você plantou fica no chão.' : ''}`, 'Devolver', 'Continuar', '👋')) return null;
  X.perde(G, s, 'arr', { n: s.dono.n, g: s.dono.g, a: s.dono.a }); UI().back();
  return mini(`${T.trato(s.dono)} apertou a sua mão e disse que a porteira continua sem cadeado.`, '👋');
};

// ======================================================================
// COMPRAR, ARRENDAR, RECOMPRAR
// ======================================================================
const ofertas = G => { const y = G.yr; if (!y.siL) y.siL = ['brejo', 'asfalto', 'grota'].map(k => ({ k, p: Math.round(B.rand(T.PF[k].p[0], T.PF[k].p[1]) / 1000) * 1000, nm: '' })); const L = y.siL; if (!L[0].nm) { const n = B.shuffle(T.NOMES).slice(0, 3); L.forEach((o, i) => { o.nm = n[i]; }); } return L; };
const vComprar = () => {
  const G = B.G, s = X.sync(G); if (s && s.tp === 'dono') return X.view();
  const it = [], ex = s && s.ex; if (!X.aqui(G)) return { title: 'Um sítio', items: [{ empty: 'Sítio se compra pisando na terra, e a terra fica no Brasil.' }] };
  if (ex && ex.why !== 'lote') { const v = Math.round((ex.p || 90000) * 1.12); it.push({ h: 'O sítio que foi da família' }); it.push({ icon: '🌳', t: ex.nm, s: `Hoje é de ${ex.nw.n}. ${ex.t && ex.t.length ? `${ex.t.length === 1 ? 'A árvore continua' : 'As árvores continuam'} de pé` : 'A porteira é a mesma'}`, r: R$(Pr(v)), go: true, hot: true, fn: act(() => recompra(G, s, ex, v)) }); }
  else if (ex) it.push({ note: `Onde era ${T.o(ex.nm)} ${esc(ex.nm)} agora tem um condomínio.${ex.t && ex.t.length ? ' Pouparam uma árvore, na rotatória.' : ''}` });
  it.push({ h: 'À venda este ano', r: 'o preço de pedida' });
  ofertas(G).forEach((o, i) => { const D = T.PF[o.k]; it.push({ icon: D.ic, t: D.n, s: D.d, r: R$(Pr(o.p)), go: true, fn: () => UI().push(() => vTerra(i)) }); });
  it.push({ h: 'Sem comprar' });
  it.push({ icon: '🤝', t: 'Arrendar um pedaço', s: s && s.tp === 'arr' ? 'Você já arrenda uma terra' : `Três canteiros e um dono que passa para ver · ${R$(Pr(3000))} por ano`, dis: !!(s && s.tp === 'arr'), fn: act(() => arrenda(G)) });
  it.push({ note: 'Um sítio costuma dar despesa. Quem tem um vai confirmar isso com brilho nos olhos.' });
  return { title: 'Um sítio para chamar de seu', items: it };
};
X.viewComprar = vComprar;
const vTerra = i => {
  const G = B.G, s0 = st(G); if (s0 && s0.tp === 'dono') return X.view();
  const o = ofertas(G)[i]; if (!o) return null; const D = T.PF[o.k], v = Pr(o.p), mt0 = Math.round(v / 2);
  const cena = C.svg({ nome: o.nm, e: G.year % 4, w: 'bom', casa: 0, up: o.k === 'brejo' ? { acu: 1 } : {}, ct: [], t: [], b: [], pets: [], cer: 0, sd: o.p % 997, asfalto: o.k === 'asfalto', mato: 1 }, { id: 'siT', alt: `Desenho do terreno: ${D.n}` });
  const it = [{ html: `<div class="si-pc"><div><b>A favor</b><span>${esc(D.pr)}</span><span>${esc('Terra: ' + [...new Set(D.so)].map(x => T.SOLO[x][1].toLowerCase()).join(', '))}</span></div><div><b>Contra</b><span>${esc(D.co)}</span><span>A casa pede reforma</span></div></div>` }];
  it.push({ icon: '💵', t: 'Comprar à vista', s: 'Com aperto de mão e recibo', r: R$(v), dis: G.money < v, fn: act(() => compra(G, o, v, 0)) });
  it.push({ icon: '🧔', t: 'No fio do bigode', s: 'Metade agora, o resto em cinco anos com o antigo dono', r: R$(mt0), dis: G.money < mt0, fn: act(() => compra(G, o, v, v - mt0)) });
  if (G.money < mt0) it.push({ note: 'Falta um pouco de saldo. O corretor já guardou o seu telefone e vai ligar no domingo.' });
  return { title: D.n, top: `<div class="si-cena">${cena}</div><p class="si-leg">${esc(D.d)}</p>`, items: it };
};
const guardaEx = s => (s ? { vaso: s.vaso || null, lg: s.lg || null, ex: s.tp ? (s.t && s.t.length && s.tp !== 'avo' ? { nm: s.nm, pf: s.pf, c: s.c, casa: s.casa, up: s.up, t: s.t, sd: s.sd, y: B.G.year, why: s.tp === 'arr' ? 'arr' : 'familia', nw: s.dono || { n: 'Lourdes', g: 'f', a: 50 }, vz: s.vz, p: 90000, ger: s.ger } : null) : s.ex || null } : {});
const compra = async (G, o, v, resto) => {
  const x = await UI().ask('O nome na porteira', 'Todo sítio tem nome. O antigo dono sugere este.', o.nm, { max: 26, icon: '🪧', ok: 'Pintar a placa' });
  if (x === null) return null; const nm = (String(x || '').replace(/[<>]/g, '').trim() || o.nm).slice(0, 26), s0 = st(G); if (s0 && s0.tp === 'dono') return null;
  if (!B.pay(v - resto)) return { t: 'O dinheiro não deu, e o corretor continua sorrindo.', icon: '💸' };
  const k = guardaEx(s0), s = X.cria(G, { pf: o.k, nm, up: o.k === 'brejo' ? { acu: 1 } : {}, lg: k.lg, ex: k.ex, vaso: k.vaso }); G.si = s; X.vira(G, s, v, { resto });
  S('hap', 10); B.incFlag('sitiosBought'); B.memory(`Comprou ${T.o(nm)} ${nm}`, '🌳'); tela.y = 0;
  return { t: `${T.o(nm, 1)} ${nm} já tem o seu nome no papel. Vieram junto uma casa torta, uma enxada sem cabo e ${T.trato(s.vz)}, na cerca, à sua espera. ${resto ? 'O antigo dono apertou a sua mão, e na região isso vale mais do que cartório. ' : ''}A porteira abre com um tranco para a esquerda.`, icon: '🌳', c: 'good', confetti: true };
};
const arrenda = async G => {
  const g = B.chance(0.6) ? 'm' : 'f', d = { n: B.freshName(g, 'BR'), g, a: B.rand(61, 76), p: Math.round(B.rand(78000, 118000) / 1000) * 1000 };
  if (!await UI().confirm('Arrendar um pedaço?', `${T.trato(d)} cede três canteiros e a sombra por ${R$(Pr(3000))} por ano. Você planta, colhe e ouve conselho. O que tiver raiz fica com a terra.`, 'Arrendar', 'Pensar mais', '🤝')) return null;
  if (!B.pay(Pr(3000))) return semGrana(3000);
  const s0 = st(G), k = guardaEx(s0), pf = B.pick(['brejo', 'asfalto', 'grota']); G.si = X.cria(G, { tp: 'arr', pf, nm: `Terra de ${T.trato(d)}`.slice(0, 30), dono: d, lg: k.lg, ex: k.ex, vaso: k.vaso, up: {} }); G.si.din.g += 3000; S('hap', 5); tela.y = 0;
  return { t: `${T.trato(d)} mostrou onde bate sol, onde junta água e onde ${art(d, 'ele', 'ela')} cochila depois do almoço. Você tem uns canteiros e muitas ideias.`, icon: '🤝', c: 'good', keep: true };
};
const compraArr = async (G, s) => {
  const v = Pr(s.dono.p), m = Math.round(v / 2), ops = []; if (G.money >= v) ops.push([`À vista · ${R$(v)}`, 0]); if (G.money >= m) ops.push([`No fio do bigode · ${R$(m)} agora e o resto em cinco anos`, v - m]);
  if (!ops.length) return { t: `Nem metade você tem agora. ${T.trato(s.dono)} disse que espera, sentado.`.replace('sentado', art(s.dono, 'sentado', 'sentada')), icon: '💸', nolog: true, toast: true };
  const i = await UI().modal({ icon: '🤝', title: 'Fechar negócio', text: `Você já conhece cada pedra. ${T.trato(s.dono)} só pede para continuar cochilando debaixo da árvore.`, choices: ops.map(o => ({ t: o[0] })).concat([{ t: 'Ainda não' }]) });
  if (!ops[i]) return null; const r = ops[i][1]; if (!B.pay(v - r)) return null;
  s.cz = null; s.nm = X.nomeLivre(); s.y0 = G.year; while (s.ct.length < 4) s.ct.push({ s: 'r', k: '', y: G.year }); X.vira(G, s, v, { resto: r }); S('hap', 10); B.incFlag('sitiosBought'); B.memory(`Comprou a terra que arrendava: ${s.nm}`, '🌳');
  return { t: `Agora é seu, com casa torta, vizinho e as árvores que você mesm${B.o()} plantou. Na porteira você escreveu ${s.nm}. ${T.trato(s.dono)} aparece toda quarta para cochilar.`, icon: '🌳', c: 'good', confetti: true };
};
const recompra = async (G, s, ex, v0) => {
  const v = Pr(v0); const tr = (ex.t || []).slice().sort((a, b) => a.y - b.y)[0];
  if (!await UI().confirm(ex.nm, `${ex.nw.n} topa vender por ${R$(v)}.${tr ? ` ${cap(X.quem(G, tr))} plantou ${art(T.AR[tr.k], 'o', 'a')} ${T.AR[tr.k].n} em ${tr.y}. Continua lá.` : ''}`, 'Comprar de volta', 'Hoje não', '🌳')) return null;
  if (!B.pay(v)) return { t: `São ${R$(v)}. ${ex.nw.n} disse que segura para você até onde der.`, icon: '💸' };
  const lg = s.lg, n = X.cria(G, { pf: ex.pf, nm: ex.nm, c: ex.c, casa: ex.casa, up: ex.up || {}, t: ex.t || [], sd: ex.sd, vz: ex.vz, cer: 6, lg, ger: (ex.ger || []).concat([[G.me.first, G.year]]).slice(-8) }); n.vaso = s.vaso; G.si = n; X.vira(G, n, v);
  S('hap', 14); B.memory(`Comprou de volta ${T.o(ex.nm)} ${ex.nm}`, '🌳'); tela.y = 0;
  return { t: `Você abriu a porteira com o mesmo tranco para a esquerda. ${T.trato(n.vz)} levantou a mão da cerca, que tinha entrado seis palmos nesse tempo. ${tr ? `${cap(art(T.AR[tr.k], 'o', 'a'))} ${T.AR[tr.k].n} cresceu sem você, e não reclamou.` : 'A casa tinha outra cor e o mesmo cheiro.'}`, icon: '🌳', c: 'good', confetti: true };
};

// ======================================================================
// ENTRADAS: Ações, Bens e a tela do próprio imóvel
// ======================================================================
const BUSCA = 'sitio roca fazenda chacara horta plantar arvore jabuticabeira galinha vaca caseiro campo interior pomar festa junina';
B.addMenu('acts', { id: 'si_menu', order: 33, min: 4, grupo: 'passa', prison: true, space: true, cond: G => { const s = X.sync(G); return !!s && ['dono', 'arr', 'avo'].includes(s.tp); }, item: G => {
  const s = st(G), cz = s.cz && podeRoca(G, s) && T.CAUSOS.find(k => k.id === s.cz.id);
  return { icon: '🌳', t: s.nm, s: cz ? cz.t : s.tp === 'avo' ? `O sítio de ${X.donoTxt(G, s)}` : X.presenca(G, s) === 'longe' ? 'De longe, por foto' : X.mora(G) ? 'A sua casa' : s.tp === 'arr' ? 'A sua roça arrendada' : 'A sua terra', go: true, busca: BUSCA, fn: () => UI().push(X.view) };
} });
B.addMenu('assets', { id: 'si_bens', order: 12, min: 18, cond: G => { const s = X.sync(G); return X.aqui(G) && !G.royal && !(s && s.tp === 'dono'); }, item: () => ({ icon: '🌳', t: 'Um sítio para chamar de seu', s: 'Comprar, arrendar ou só sonhar com a porteira', go: true, busca: BUSCA + ' comprar terra terreno', fn: () => UI().push(vComprar) }) });
// em Bens, tocar no sítio abre o sítio (alugar para inquilino e vender por ali não combinam com uma jabuticabeira)
const A = B.sys.assets;
if (A && A.viewOwned) { const v0 = A.viewOwned; A.viewOwned = function (uid) { const G = B.G, s = G && X.sync(G); return s && s.tp === 'dono' && s.uid === uid ? X.view() : v0.apply(this, arguments); }; }

B.css(`
.si-leg{margin:9px 4px 8px;font:600 15.5px/1.35 var(--f-t);color:var(--tx);text-align:center}
.si-seg{flex-wrap:nowrap;gap:5px;margin:0 0 10px}.si-seg button{min-width:0;padding:6px 2px;font-size:13.5px;color:var(--tx)}.si-seg button.on{color:light-dark(var(--sun),var(--ink))}
.si-cts{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:7px}
.si-ct{display:flex;align-items:center;gap:8px;min-height:58px;padding:7px 8px;border-radius:14px;background:var(--card);border:1px solid var(--line);text-align:left;color:var(--tx);min-width:0}
.si-ct:active{transform:scale(.98)}.si-ci{flex:none;width:42px;height:42px;border-radius:10px;overflow:hidden;background:#cfe9f0}
.si-cx{min-width:0;line-height:1.2}.si-cx b{display:block;font-weight:800;font-size:15px}.si-cx small{display:block;color:var(--tx2);font-weight:600;font-size:12px}.si-cx em{font-style:normal;color:#d99100;white-space:nowrap}
.si-sg{margin:4px 4px 10px;padding:9px 12px;border-radius:12px;background:var(--bg2);font-size:14px;line-height:1.4;color:var(--tx)}.si-sg b{font:600 13px var(--f-t)}
.si-cad{border-radius:14px;background:var(--card);border:1px solid var(--line);padding:4px 12px;margin-bottom:8px}.si-cad div{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px dashed var(--line);font-size:14.5px}.si-cad div:last-child{border:0}.si-cad b{white-space:nowrap}.si-cad .neg{color:var(--bad)}.si-cad .pos{color:var(--good)}
.si-pc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px;text-align:left;white-space:normal}.si-pc>div{border-radius:12px;background:var(--bg2);padding:9px 10px}.si-pc b{display:block;font:600 14px var(--f-t);margin-bottom:4px}.si-pc span{display:block;font-size:13.5px;font-weight:600;line-height:1.3;padding:3px 0}
.row .ri svg,.si-ci svg{display:block}
`);
})();
