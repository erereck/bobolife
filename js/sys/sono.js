/* BoboLife — O que você sonha dormindo (prefixo so_): de tempos em tempos, uma linha do diário conta um sonho. Tocou, a cena abre
   (20 a 40 segundos, um ou dois toques). Não tocou, fica uma linha como outra qualquer, e nada se perde.
   CARREGAR DEPOIS de diario.js, conversa.js, filme_cena.js, sono_txt.js, sono_volta.js e sono_cena.js, ANTES de ese.js.

   Regras: nenhum popup · a linha ocupa a vaga de uma linha de rotina · nunca dois anos seguidos · nenhum sonho se repete na mesma vida
   · calado em ano cheio e fora da Terra · quem morreu só aparece um ano depois, e em ano de luto não sai sonho engraçado.

   G.so = { r: o sonho que volta, n: vezes, f: [fases], i: idade da primeira, u: da última, p: idade do próximo, ad: adiado, y: ano do último,
            l: [[sonho, ano, escolha, pessoa]], vi: [de quem já veio visitar], vk: [que dia era], a: { id, a, v, q, t } o que há atrás da porta, ab: abriu, m: alguém sonhou igual,
            h: de quem herdou o sonho, o: { i, f: fase, y, a: pessoa, v, w: semente, m, q: escolha, z: já viu, b: palpite } o que ainda abre } */
'use strict';
(function () {
const B = window.B, SO = B && B.sys && B.sys.sono;
if (!B || !B.on || !SO || !SO.L || !SO.V || !SO.tx) return;
const DOM = typeof document !== 'undefined' && !!document.addEventListener, AR = SO.arte, tx = SO.tx, esc = s => B.esc(s), UI = () => B.ui;
const idade = G => G.me.age, val = (x, c) => typeof x === 'function' ? x(c) : x;
const st = SO.st = G => {
  const s = G.so && typeof G.so === 'object' ? G.so : (G.so = {});
  if (!Array.isArray(s.l)) s.l = []; if (!Array.isArray(s.f)) s.f = []; if (!SO.V[s.r]) s.r = B.fresco ? B.fresco('so_r', SO.TIPOS) : B.pick(SO.TIPOS);
  return s;
};

// ==== QUANDO
const FASES = [0, 12, 29, 49, 71, 999], fase = a => a <= 12 ? 1 : a <= 29 ? 2 : a <= 49 ? 3 : a <= 71 ? 4 : 5;
const pausa = a => a < 12 ? B.rand(4, 5) : a >= 63 ? B.rand(3, 5) : B.rand(5, 8);
const PERTO = ['mae', 'pai', 'avo', 'conjuge', 'irmao', 'melhoramigo', 'filho', 'neto', 'noivo', 'namorado'];
const foi = SO.foi;
const luto = G => G.npcs.some(p => foi(p, PERTO) && G.year - p.deathYear <= 1);
const bloco = G => G.log[G.log.length - 1], peso = G => { const b = bloco(G); return (b && b.age === idade(G) ? b.items.length : 0) + ((G.yr && G.yr.npop) || 0); };
const naoDa = G => !!(G.dead || (B.away && B.away()) || (G.rs && G.rs.in) || G._queue.length > 2);
// solta a linha de antes: ela fica no diário, mas não abre mais
const solta = G => { if (!G.so || !G.so.o) return; G.so.o = null; for (let i = G.log.length - 1; i >= 0 && i > G.log.length - 9; i--) for (const it of G.log[i].items) if (it.k === 's' || it.k === 'S') delete it.k; };
const linhaDe = G => { for (let i = G.log.length - 1; i >= 0 && i > G.log.length - 9; i--) { const it = G.log[i].items.find(x => x.k === 's' || x.k === 'S'); if (it) return it; } return null; };

let nova = null; // a linha deste ano, até o diário fechar
const poe = (G, o, t) => {
  if (!t) return false;
  const s = st(G); solta(G); B.log(t); const b = bloco(G), it = b && b.items[b.items.length - 1]; if (!it) return false;
  o.y = G.year; o.w = B.rand(1, 99999); s.o = o; s.y = G.year; s.ad = 0; s.p = idade(G) + pausa(idade(G)); s.l.push([o.i === 'volta' ? s.r + o.f : o.i, G.year, '', o.a || 0]);
  nova = { G, it, t: it.t }; return true;
};
const frase = (k, L, c) => tx(L.length > 1 && B.fresco ? L[B.fresco('so_' + k, L.map((x, i) => i))] : L[0], c);

// o sonho que volta
const NOME = { corredor: 'o corredor comprido', onibus: 'o ônibus que não para', quarto: 'o quarto a mais' };
SO.volta = (G, f = fase(idade(G))) => {
  const s = st(G), V = SO.V[s.r], d = V.f[f - 1], x = (d.s && d.s(G)) || {}, o = { i: 'volta', f }, c = { G, a: x.a || null, v: x.v || {} };
  if (x.a) o.a = x.a.id; if (x.v) o.v = x.v;
  if (f === 5) s.a = SO.atras(G);
  let t = !s.n && f > 1 ? tx(idade(G) < 18 ? V.k.replace('era criança', 'era menor') : V.k, c) : frase(s.r + f, V.l[f - 1], c);
  if (s.n && f < 5 && !s.m && !G.prison && B.chance(SO.JUNTOS == null ? 0.025 : SO.JUNTOS)) {
    const p = SO.q.vivo(G, ['irmao', 'mae', 'pai', 'filho', 'conjuge', 'neto', 'avo'], q => q.age >= 6 && (q.bond || 0) >= 50);
    if (p) { o.m = p.id; s.m = 1; t = tx('Você sonhou outra vez com ' + NOME[s.r] + '. Na mesma manhã, {a:seu} contou que ' + V.j, { G, a: p }); B.memory(`Teve o mesmo sonho que ${p.first}, na mesma noite`, '💭', p.id); }
  }
  if (!poe(G, o, t)) return false;
  s.n = (s.n || 0) + 1; s.f.push(f); if (s.i == null) s.i = idade(G); s.u = idade(G); return true;
};
// um sonho qualquer, do que a vida tem para oferecer
SO.candidatos = G => {
  const s = st(G), a = idade(G), ja = new Set(s.l.map(x => x[0])), out = [];
  for (const d of SO.L) {
    if (d.luto || ja.has(d.id) || a < d.f[0] || a > d.f[1] || (G.prison && !d.preso)) continue;
    try { const w = val(d.w, G), x = w > 0 ? (d.s ? d.s(G) : {}) : null; if (x) out.push({ d, x, w: w * (a < 12 && d.f[1] <= 15 ? 2 : 1) }); } catch (e) { console.error('sonho', d.id, e); }
  }
  return out;
};
SO.poe = (G, d, x) => {
  const o = { i: d.id }; if (x.a) o.a = x.a.id; if (x.v) o.v = x.v;
  return poe(G, o, frase(d.id, typeof d.l === 'function' ? d.l({ G, a: x.a, v: x.v || {} }) : d.l, { G, a: x.a || null, v: x.v || {} }));
};
const qualquer = G => {
  let P = SO.candidatos(G); if (!P.length) return false;
  const E = []; while (P.length && E.length < 6) { const x = B.pickW(P, y => y.w); E.push(x); P = P.filter(y => y !== x); }
  const id = B.fresco ? B.fresco('so', E.map(x => x.d.id)) : E[0].d.id, x = E.find(y => y.d.id === id) || E[0];
  return SO.poe(G, x.d, x.x);
};
// quem se foi vem uma vez, de um a quatro anos depois
const visita = G => {
  const d = SO.POR.visita, s = st(G); if (!d || idade(G) < d.f[0] || G.prison) return false;
  const p = G.npcs.filter(q => foi(q, d.quem) && (q.rel !== 'irmao' || q.age >= 6) && G.year - q.deathYear >= 1 && G.year - q.deathYear <= 4 && !(s.vi || []).includes(q.id) && d.v(q, s.vk || [], G)).sort((x, y) => (y.bond || 0) - (x.bond || 0))[0];
  if (!p) return false;
  const v = d.v(p, s.vk || [], G); s.vi = (s.vi || []).concat(p.id); s.vk = (s.vk || []).concat(v.k); return SO.poe(G, d, { a: p, v });
};
const noite = G => {
  if (!G || !G.me || G.dead) return;
  const a = idade(G); if (a < 5) return; const s = st(G); if (s.o && G.year - s.o.y >= 2) solta(G);
  if (s.p == null) s.p = a <= 6 ? B.rand(5, 6) : a + B.rand(0, 3);
  if (naoDa(G) || (s.y != null && G.year - s.y < 2)) return;
  const cheio = peso(G) >= (s.ad >= (a >= 70 ? 1 : 2) ? 9 : 6);
  if (peso(G) < 9 && visita(G)) return;
  if (a < s.p) return;
  if (cheio || luto(G)) { s.ad = (s.ad || 0) + 1; return; }
  let f = fase(a); if (f === 5 && !s.n) f = 4;
  if (!s.f.includes(f) && !s.ab && (f === 5 || a + (a < 12 ? 5 : 8) > FASES[f] || B.chance(0.5)) && SO.volta(G, f)) return;
  if (!qualquer(G) && !s.f.includes(f)) SO.volta(G, f);
};
SO.noite = noite;
B.on('afterYear', noite, 94); // antes de o diário encher o ano: o sonho ocupa a vaga de uma linha de rotina
// depois de o diário fechar, a linha vai para o fim do ano e fica de tocar
let calado = false;
B.on('afterYear', G => {
  const n = nova; nova = null; calado = false; if (!n || n.G !== G || !G.so || !G.so.o) return;
  const b = bloco(G); if (!b) return; let i = b.items.indexOf(n.it); if (i < 0) i = b.items.findIndex(x => x.t === n.t);
  const it = i < 0 ? { t: n.t, c: '' } : b.items.splice(i, 1)[0]; delete it.f; it.k = 's'; b.items.push(it); calado = true;
}, 1000.5);
B.on('afterYear', () => { calado = false; }, 1002);
// uma linha de tocar por ano: com sonho, o convite de descoberta.js espera
if (B.anoCheio) { const ac0 = B.anoCheio; B.anoCheio = function () { return calado || ac0.apply(this, arguments); }; }
B.on('death', G => { if (!G || !G.so) return; solta(G); const s = G.so; if (s.n && !s.a) { try { s.a = SO.atras(G); } catch (e) { console.error('sono porta', e); } } }, 88);
// o sonho que volta passa de pai para filho
B.on('newLife', (G, legado, old) => { if (legado && G && old && old.so && old.so.n && old.me && B.chance(0.7)) G.so = { r: old.so.r, h: old.me.first }; }, 60);

// ==== O QUE A CENA PRECISA SABER
SO.ctx = (G = B.G) => {
  const s = G.so, o = s && s.o; if (!o) return null;
  const v = o.i === 'volta', d = v ? SO.V[s.r].f[o.f - 1] : SO.POR[o.i], a = o.a ? B.npc(o.a) : null; if (!d || (o.a && !a)) return null;
  return { G, o, d, volta: v, V: v ? SO.V[s.r] : null, id: v ? s.r : o.i, n: v ? o.f : 0, a, v: o.v || {}, w: o.w, q: o.q, cor: v ? ['doce', 'noite', 'mar', 'luz', 'ouro'][o.f - 1] : d.c, lua: v ? [0.12, 0.34, 0.56, 0.8, 1][o.f - 1] : 0.7 };
};
const lugar = (G, c) => { const A = G.so.a || (G.so.a = SO.atras(G)); return Object.assign({}, c || {}, { G, volta: true, dentro: 1, lugar: A.id, a: A.a ? B.npc(A.a) : null, v: A.v || {}, cor: 'ouro', lua: 1, todos: SO.todos(G), w: (c && c.w) || 7, id: G.so.r, n: 5 }); };
const ABRIU = { corredor: 'Abriu, dormindo, a porta no fim do corredor', onibus: 'Desceu, dormindo, do ônibus que não parava', quarto: 'Entrou, dormindo, no quarto a mais' };
// acordou: a primeira vez é a que conta
SO.acorda = (G, c) => {
  const o = c.o, s = G.so; if (o.z) return 0; o.z = 1;
  const h0 = G.me.hap; B.stat('hap', c.volta ? [3, 2, 2, 3, 6][o.f - 1] : c.d.h || 2); delete G._deltas.hap;
  const e = s.l[s.l.length - 1]; if (e) e[2] = o.q || 'x';
  let fim = ''; if (c.volta && o.f === 5) { s.ab = 1; B.memory(ABRIU[s.r], '🚪'); fim = tx(c.V.sim, { G, v: { q: s.a.q } }); } else { const op = val(c.d.o, c).find(x => x[1] === o.q); fim = op ? tx(op[2], c) : ''; }
  const it = linhaDe(G); if (it) { if (fim && !o.m) it.t += ' ' + fim; it.k = 'S'; }
  return G.me.hap - h0;
};
SO.manha = (G, c) => { // o texto de quem abre os olhos
  const s = G.so, o = c.o, L = [c.volta && o.f === 5 ? SO.FIM : tx(c.d.m, c)];
  if (o.m) { const p = B.npc(o.m); if (p) L.push(tx(SO.JUNTO, { G, a: p })); } else if (c.volta && s.h && s.n === 1) L.push(`Quando você contou o sonho em casa, alguém largou a colher. “${s.h} sonhava com isso.”`);
  return L.filter(Boolean);
};

// ---------- contar para a pessoa: abre a conversa que já existe ----------
const Z = B.sys.conversa, jaFalou = (G, p) => { const r = G.zc && G.zc.p && G.zc.p[p.id]; return !!(r && r.y === G.year); };
const contar = (G, c) => !!(Z && Z.tela && c.d.t && c.a && c.a.alive && !c.a.away && !G.prison && !jaFalou(G, c.a));
if (Z && Z.T) {
  Z.T.so = { i: '💭', b: [3, 6], h: 2, d: ['$sonhei'],
    r: { _: ['E eu estava bem vestid{o|a}, pelo menos?', 'E eu nem fiquei sabendo. Obrigad{o|a} por avisar.', 'Que bom que você me chamou. Mesmo dormindo.'], D: ['Que bom que eu passei aí. Volto quando você quiser.'], S: ['Hm. Gostei.'], M: ['Arrepiei. Eu arrepiei inteir{o|a}.'], P: ['E o meu cachê?'], R: ['Isso é travesseiro baixo. Mas gostei.'], A: ['E eu caía? Alguém caía nesse sonho?'],
      mae: ['Eu acordei nessa noite, sabia? Do nada. Fui beber água e fiquei pensando em você.', 'Você dormiu descobert[o|a]. Eu sinto daqui.'], pai: ['Eu apareço no sonho dos outros e ninguém me paga a condução.', 'Sonho bom. Guarda esse.'], avo: ['Sonho se conta antes do café, senão estraga. Você já tomou café?'], irmao: ['Até dormindo você me dá trabalho.'], par: ['?cas Você riu dormindo. Então era isso.', 'Eu também sonhei com você. O meu não dá para contar inteiro.'],
      amigo: ['Faz tempo que a gente não se vê, hein? Até o seu travesseiro reparou.'], conh: ['A gente precisa se ver mais acordad[o|a]. Digo, acordados. Os dois.'], kid: ['Eu lembro! Eu estava lá!'], jov: ['Você sonhou comigo? Que mico. E eu estava legal?'] } };
  Z.comeca = c => { const G = c.G, o = G.so && G.so.o, d = o && SO.POR[o.i]; return !!(d && d.t && o.z && o.y === G.year && o.a === c.p.id); };
  Z.mais = (c, poeT) => { if (!Z.comeca(c)) return; const G = c.G, o = G.so.o, d = SO.POR[o.i]; c.v.sonhei = tx(d.t[2] && c.p.g !== 'f' ? d.t[2] : d.t[1], { G, a: c.p, v: o.v || {} }); poeT('so', 'eu', 90); };
}

// ---------- o palpite: 25 bichos que quase nunca dão ----------
const BICHO = SO.BICHO = ['pernilongo', 'capivara', 'caramelo', 'galinha', 'lagartixa', 'jacaré', 'pombo', 'tatu', 'gambá', 'siri', 'quero-quero', 'preguiça', 'ganso', 'tamanduá', 'sapo', 'mico', 'jumento', 'arara', 'peixe-boi', 'tartaruga', 'formiga', 'coruja', 'bode', 'pinguim', 'cupim'];
const bicho = (G, c) => { const n = c.d.n && val(c.d.n, c), i = BICHO.indexOf(n === 'gato' ? 'mico' : n); return i >= 0 && !c.o.b && c.o.w % 5 < 2 && idade(G) >= 18 && G.country === 'BR' && !G.prison && !G.royal && !(B.away && B.away()) && B.cash() >= B.price(5) ? i + 1 : 0; };
SO.aposta = (G, c, n) => {
  const b = BICHO[n - 1]; c.o.b = 1; B.money(-B.price(5));
  if (B.chance(0.04)) { const g = B.price(90); B.money(g); const it = linhaDe(G); if (it) it.t += ` Deu ${b} no Bobicho.`; return `Deu ${b}! ${B.fmt(g)}. O moço da banca pagou olhando para você com respeito.`; }
  const v = n > 1 ? n - 1 : n + 1, L = [`Deu ${v}, ${BICHO[v - 1]}. Passou raspando, e raspando não paga.`, `Deu ${b}, mas foi ontem.`, `O moço da banca contou que todo mundo tinha sonhado com ${b}. Deu ${b === 'bode' ? 'tatu' : 'bode'}.`];
  if (b !== 'pinguim') L.push('Deu pinguim. Nunca dá pinguim.');
  return L[B.fresco ? B.fresco('so_b', L.map((x, i) => i)) : 0];
};

// ==== A CENA
const calmo = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const som = (L, v = 0.05) => { try { L.forEach((f, i) => B.som.tone(f, 1.1, 'sine', v, i * 0.13)); } catch (e) { } };
const camadas = L => L.map(l => `<div class="so-cam${l[2] ? ' so-a-' + l[2] : ''}"><svg viewBox="0 0 320 400" aria-hidden="true" focusable="false">${l[1]}</svg></div>`).join('');
SO.camadas = camadas;
let aberto = null;
SO.fecha = () => { if (aberto) aberto(); };
SO.abre = () => {
  const G = B.G; if (!DOM || !AR || !G || G.dead || !G.so || !G.so.o) return false; if (aberto) aberto();
  const c = SO.ctx(G); if (!c) { solta(G); if (UI().toast) UI().toast('O sonho se desfez antes de você lembrar.', '🌫️'); return false; }
  const o = c.o, ja = o.z, antes = document.activeElement, tela = document.createElement('div'), outros = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)), quieto = calmo();
  const pinta = k => { const p = AR.COR[k] || AR.COR.noite; p.forEach((x, i) => tela.style.setProperty('--c' + i, x)); };
  tela.className = 'so-tela' + (quieto ? ' so-calmo' : ''); tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', 'Um sonho'); tela.tabIndex = -1; pinta(c.cor);
  tela.innerHTML = `<div class="so-quadro"></div><button type="button" class="so-x" aria-label="Acordar agora"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z"/></svg></button><div class="so-pe"><div class="so-leg" aria-live="polite"></div><div class="so-bt"></div></div>`;
  document.body.appendChild(tela); outros.forEach(e => { e.inert = true; });
  const $ = q => tela.querySelector(q), quadro = $('.so-quadro'), leg = $('.so-leg'), bt = $('.so-bt'); let morto = false, desde = 0, segue = null;
  // em tela baixa com letra grande, o desenho encolhe para a frase caber inteira
  const cabe = () => { const falta = leg.scrollHeight - leg.clientHeight; if (falta > 1) tela.style.setProperty('--m', Math.max(quadro.clientHeight - falta - 2, innerHeight * 0.26) + 'px'); };
  // um quadro: desenho, frase e um ou dois toques. bts = [[texto, ação, [x, y] que brilha na cena, classe]]
  const mostra = (L, T, bts, k = '') => {
    [...quadro.children].forEach(e => { e.className = 'so-palco so-vai'; setTimeout(() => e.remove(), quieto ? 0 : 620); });
    const d = document.createElement('div'); d.className = 'so-palco so-vem'; d.innerHTML = camadas(L); quadro.appendChild(d);
    leg.innerHTML = [].concat(T).map(t => `<p>${esc(t)}</p>`).join('') + k; leg.scrollTop = 0; bt.innerHTML = ''; desde = performance.now(); segue = bts.length === 1 ? bts[0][1] : null;
    const vai = f => () => { if (morto || performance.now() - desde < 280) return; f(); };
    bts.forEach(([t, f, p, cl]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'so-b' + (cl ? ' ' + cl : ''); b.textContent = t; b.onclick = vai(f); bt.appendChild(b);
      if (p) { const h = document.createElement('button'); h.type = 'button'; h.className = 'so-hs'; h.tabIndex = -1; h.setAttribute('aria-hidden', 'true'); h.style.left = p[0] / 3.2 + '%'; h.style.top = p[1] / 4 + '%'; h.onclick = vai(f); d.appendChild(h); }
    });
    tela.style.removeProperty('--m'); cabe(); tela.focus({ preventScroll: true });
  };
  const Q = (q, x = c) => AR.quadro(x, q), cont = (f, t = 'Continuar') => [[t, f, null, 'so-c']];
  const inicio = () => { const op = val(c.d.o, c); mostra(Q('a'), tx(c.d.a, c), op.map(([t, q, , p]) => [tx(t, c), () => escolhe(q), p])); };
  const escolhe = q => { B.sfx('pop'); if (q !== 'q') { if (!ja) o.q = q; c.q = q; } som([523, 659], 0.035); if (q === 'q') return porta(); mostra(Q(q), tx(c.d[q], c), cont(c.volta && o.f === 5 ? porta : c.d.z ? fim : manha, c.volta && o.f === 5 ? tx(val(c.d.o, c)[0][0], c) : undefined)); };
  const fim = () => { B.sfx('tap'); mostra(Q('z'), tx(c.d.z, c), cont(manha, 'Acordar')); };
  const porta = () => { som([392, 494, 587, 784], 0.05); if (!ja) o.q = 'q'; mostra(Q('q'), tx(c.V.e, c), cont(dentro)); };
  const dentro = () => { B.sfx('tap'); const x = lugar(G, c); som([523, 659, 784, 1047], 0.04); mostra(Q('q', x), G.so.a.t, cont(manha, 'Acordar')); };
  const manha = () => {
    B.sfx('tap'); const h = SO.acorda(G, c); tela.classList.add('so-dia'); som([587, 880], 0.03);
    const L = [], n = bicho(G, c), chip = h > 0 && !c.d.luto ? `<span class="so-chip">Felicidade +${h}</span>` : '';
    if (contar(G, c)) L.push(['Contar o sonho para ' + SO.seu(c.a, G), () => { const p = c.a.id; fecha(); UI().open(Z.tela(p)); }]);
    else if (n) L.push([`Fazer uma fezinha: ${n}, ${BICHO[n - 1]} (${B.fmt(B.price(5)).replace(' ', '\u00a0')})`, ev => { B.sfx('coin'); const t = SO.aposta(G, c, n); const p = document.createElement('p'); p.className = 'so-res'; p.textContent = t; leg.appendChild(p); bt.firstChild.remove(); cabe(); tela.focus({ preventScroll: true }); leg.scrollTop = leg.scrollHeight; }]);
    L.push(['Levantar', () => { B.sfx('tap'); fecha(); }, null, 'so-c']);
    mostra(AR.manha(c), SO.manha(G, c), L, chip); segue = null;
  };
  const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(); } else if (e.key === 'Tab') { const f = [...tela.querySelectorAll('.so-b,.so-x')], i = f.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } else e.stopPropagation(); };
  const fecha = () => {
    if (morto) return; morto = true; aberto = null; document.removeEventListener('keydown', tecla, true); outros.forEach(e => { e.inert = false; }); tela.classList.add('so-sai'); setTimeout(() => tela.remove(), quieto ? 0 : 300);
    if (G === B.G && o.z && !ja) { const l = document.getElementById('log'), y = l && l.scrollTop; if (l) l._len = -1; if (UI().render) UI().render(); if (l) { l.scrollTop = y; requestAnimationFrame(() => { l.scrollTop = y; }); } if (B.save) B.save(); }
    try { const v = document.querySelector('#log .so-l'); if (v) v.tabIndex = 0; (v || antes).focus({ preventScroll: true }); if (document.activeElement === document.body && UI().cur === 'game') document.getElementById('btnAge').focus({ preventScroll: true }); } catch (e) { }
  };
  quadro.onclick = e => { if (segue && !e.target.closest('button') && performance.now() - desde > 500) segue(); };
  $('.so-x').onclick = () => { B.sfx('tap'); fecha(); };
  document.addEventListener('keydown', tecla, true); aberto = fecha; som([392, 523, 659], 0.045); inicio();
  tela._so = { fecha }; return tela;
};

// ==== A LINHA QUE SE TOCA
const DI = B.diario;
if (DI && DI.cls) { const cls0 = DI.cls; DI.cls = (its, i) => (its[i].k === 's' ? ' so-l' : its[i].k === 'S' ? ' so-l so-v' : cls0(its, i)); }
if (DOM && document.getElementById) {
  const liga = () => {
    const log = document.getElementById('log'); if (!log || !log.addEventListener || log._so) return; log._so = 1;
    const toca = ev => { const b = ev.target && ev.target.closest && ev.target.closest('.so-l'); if (!b || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); if (B.sfx) B.sfx('tap'); if (!SO.abre()) { b.classList.remove('so-l'); b.removeAttribute('role'); b.removeAttribute('tabindex'); } };
    log.addEventListener('click', toca); log.addEventListener('keydown', toca);
    const veste = () => log.querySelectorAll('.so-l:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', b.textContent + ' Toque para ver o sonho.'); });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(veste).observe(log, { childList: true, subtree: true });
    veste();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
}

// ==== NO FIM: o que havia atrás da porta (js/ext.js põe em “Os fios da vida”)
const SUB = { corredor: 'a porta do corredor', onibus: 'para onde ia o ônibus', quarto: 'o quarto a mais' };
SO.morte = G => { const s = G && G.so; if (!s || !s.n || !s.a || !SO.V[s.r]) return null; return { t: tx(SO.V[s.r][s.ab ? 'sim' : 'nao'], { G, v: { q: s.a.q } }), n: s.n === 1 ? `Você sonhou com isso uma vez, aos ${B.anos(s.i)}.` : `Você sonhou com isso ${s.n} vezes, dos ${s.i} aos ${B.anos(s.u)}.` }; };
if (B.DEATH) B.DEATH.push({ id: 'so', order: 25, sub: G => SUB[(G.so || {}).r] || 'um sonho', html: G => {
  const m = SO.morte(G); if (!m) return ''; let q = '';
  try { if (AR) q = `<div class="so-mq">${camadas(AR.quadro(lugar(G), 'q').map(l => [l[0], l[1], '']))}</div>`; } catch (e) { console.error('sono morte', e); }
  return `<div class="so-m">${q}<div><p>${esc(m.t)}</p><small>${esc(m.n)}</small></div></div>`;
} });

if (B.css) B.css(`
.li.so-l{margin:8px 0 6px;padding:10px 34px 10px 40px;min-height:48px;border:1.5px dashed light-dark(#8f83d4,#7a70c4);border-radius:14px;background:light-dark(#eeeafd,#2a2650);cursor:pointer;-webkit-tap-highlight-color:transparent}
.li.so-l::before{display:block;content:'';position:absolute;left:14px;top:50%;width:15px;height:15px;margin:0;border-radius:50%;background:none;box-shadow:inset -5px -1.5px 0 0 light-dark(#6a5cc0,#ffe9a8);transform:translateY(-50%) rotate(180deg)}
.li.so-l::after{content:'';position:absolute;right:15px;top:50%;width:8px;height:8px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:translateY(-50%) rotate(45deg)}
.li.so-l.so-v{border-style:solid;border-color:light-dark(#d5cff2,#3d3870)}
.li.so-l:active{transform:scale(.985)}
.li.so-l:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
.so-tela{outline:none;--q:min(125vw,58vh,640px,var(--m,640px));--f:clamp(0px,(100vw - var(--q))*9,24px);position:fixed;inset:0;z-index:400;display:flex;flex-direction:column;align-items:center;overflow:hidden;color:var(--c4);background:var(--c0);user-select:none;-webkit-user-select:none;animation:so-abre .6s ease-out;touch-action:manipulation;transition:background-color .8s,color .8s}
@supports(height:1dvh){.so-tela{--q:min(125vw,58dvh,640px,var(--m,640px))}}
@keyframes so-abre{from{opacity:0}}
.so-tela.so-sai{opacity:0;transition:opacity .28s;pointer-events:none}
.so-quadro{position:relative;flex:none;width:100%;max-width:var(--q);height:var(--q);overflow:hidden;contain:strict;-webkit-mask-image:linear-gradient(#000 86%,transparent),linear-gradient(90deg,transparent,#000 var(--f),#000 calc(100% - var(--f)),transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(#000 86%,transparent),linear-gradient(90deg,transparent,#000 var(--f),#000 calc(100% - var(--f)),transparent);mask-composite:intersect}
.so-palco{position:absolute;top:0;left:50%;height:100%;width:calc(var(--q)*.8);margin-left:calc(var(--q)*-.4)}
.so-vem{animation:so-vem .7s cubic-bezier(.2,.7,.2,1)}
.so-vai{animation:so-vai .6s ease-in forwards;pointer-events:none}
@keyframes so-vem{from{opacity:0;transform:scale(.84) rotate(-2.5deg)}}
@keyframes so-vai{to{opacity:0;transform:scale(1.3) rotate(3deg)}}
.so-cam{position:absolute;inset:0;transform-origin:50% 60%}
.so-cam svg{display:block;width:100%;height:100%;overflow:visible}
.so-a-boia{animation:so-boia 4.6s ease-in-out infinite alternate}
.so-a-boia2{animation:so-boia 3.7s ease-in-out -1.6s infinite alternate-reverse}
.so-a-resp{animation:so-resp 3.4s ease-in-out infinite alternate}
.so-a-treme{animation:so-treme .5s ease-in-out infinite alternate}
.so-a-pisca{animation:so-pisca 2.4s ease-in-out infinite alternate}
.so-a-pisca2{animation:so-olho 3.2s linear infinite}
.so-a-cai{animation:so-cai 5s ease-in infinite}
.so-a-chove{animation:so-cai 1.6s linear infinite}
.so-a-foge{animation:so-foge 5s ease-in-out forwards}
.so-a-some{animation:so-some 7s ease-in forwards}
.so-a-gira{animation:so-gira 14s linear infinite}
.so-a-anda{animation:so-anda 9s ease-in-out infinite alternate}
.so-a-andinha{animation:so-andinha 6s linear infinite alternate}
.so-a-passa{animation:so-passa 5s linear infinite}
.so-a-sacode{animation:so-sacode .42s ease-in-out infinite alternate}
@keyframes so-boia{from{transform:translateY(-1.6%) rotate(-.8deg)}to{transform:translateY(1.8%) rotate(1deg)}}
@keyframes so-resp{from{transform:scale(1)}to{transform:scale(1.025)}}
@keyframes so-treme{from{transform:translateX(-.35%) rotate(-.4deg)}to{transform:translateX(.35%) rotate(.4deg)}}
@keyframes so-pisca{from{opacity:.62}to{opacity:1}}
@keyframes so-olho{0%,88%,100%{transform:scaleY(1)}93%{transform:scaleY(.08)}}
@keyframes so-cai{from{transform:translateY(-7%);opacity:0}25%{opacity:1}80%{opacity:1}to{transform:translateY(9%);opacity:0}}
@keyframes so-foge{to{transform:scale(.62) translateY(-6%)}}
@keyframes so-some{to{transform:scale(.55) translate(18%,-10%);opacity:.35}}
@keyframes so-gira{to{transform:rotate(360deg)}}
@keyframes so-anda{from{transform:translateX(5%)}to{transform:translateX(-7%)}}
@keyframes so-andinha{from{transform:translateX(-14%)}to{transform:translateX(8%)}}
@keyframes so-passa{to{transform:translateX(-125%)}}
@keyframes so-sacode{from{transform:translateY(-.3%)}to{transform:translateY(.4%)}}
.so-hs{position:absolute;width:64px;height:64px;margin:-32px;border:0;padding:0;border-radius:50%;background:radial-gradient(circle,#fff9 0,#fff3 38%,transparent 66%);cursor:pointer;animation:so-hs 1.7s ease-in-out infinite alternate;-webkit-tap-highlight-color:transparent}
@keyframes so-hs{from{transform:scale(.7);opacity:.45}to{transform:scale(1.12);opacity:.95}}
.so-x{position:absolute;z-index:5;top:calc(6px + env(safe-area-inset-top));right:8px;width:48px;height:48px;border:0;border-radius:50%;background:color-mix(in srgb,var(--c0) 55%,transparent);color:var(--c4);display:grid;place-items:center;cursor:pointer}
.so-pe{flex:1;min-height:0;width:100%;max-width:560px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;padding:6px 20px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box}
.so-leg{flex:0 1 auto;min-height:0;overflow-y:auto;margin:auto 0}
.so-leg p{margin:0;font:500 20px/1.38 var(--f-t);text-wrap:pretty;animation:so-le .7s .12s ease-out backwards}
.so-leg p+p{margin-top:10px;font-size:17px}
@keyframes so-le{from{opacity:0;transform:translateY(-7px)}}
.so-leg p.so-res{margin-top:12px;font-size:18px}
.so-chip{display:inline-block;margin-top:12px;padding:4px 12px;border-radius:99px;background:#fff;color:#2f7a4a;font:700 14px var(--f-b)}
.so-bt{flex:none;display:flex;flex-direction:column;gap:9px}
.so-b{min-height:52px;padding:10px 18px;border:2px solid var(--c2);border-radius:18px;background:color-mix(in srgb,var(--c1) 60%,transparent);color:var(--c4);font:600 17px/1.2 var(--f-t);cursor:pointer;-webkit-tap-highlight-color:transparent}
.so-b:active{transform:scale(.98)}
.so-b.so-c{background:var(--c3);border-color:var(--c3);color:var(--c0)}
.so-tela button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.so-dia{background:#fff3d8;color:#3a2a4a}
.so-dia .so-x{background:#ffffffb0;color:#3a2a4a}
.so-dia .so-b{background:#fff;border-color:#e3c9a0;color:#3a2a4a}
.so-dia .so-b.so-c{background:#ff8f5a;border-color:#ff8f5a;color:#2c1430}
.so-dia button:focus-visible{outline-color:#3a2a4a}
.so-calmo *{animation:none!important;transition:none!important}
.so-calmo .so-vai{display:none}
@media (orientation:landscape) and (max-height:520px){.so-tela{--q:100vh;flex-direction:row}.so-quadro{width:46vw;max-width:46vw}.so-pe{height:100%;padding-top:54px}.so-leg p{font-size:18px}}
.so-m{margin-bottom:14px;display:flex;gap:14px;align-items:center;text-align:left}
.so-m p{margin:0 0 6px;font:500 17px/1.35 var(--f-t)}
.so-m small{opacity:.8;font-size:13.5px}
.so-mq{position:relative;flex:none;width:96px;height:120px;border-radius:12px;overflow:hidden;background:#2c1a48}
`);
})();
