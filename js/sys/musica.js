/* BoboLife — A sua música (prefixo mu_, estado G.mu): compor sobre a própria vida, gravar, OUVIR, montar banda, disputar a parada e envelhecer com um hit.
   Estende a seção MÚSICA de js/sys/special.js: G.career.music continua com os mesmos campos (fans, hits, singles, albums, awards, label, stage, genre, kid...).
   Depende de js/sys/musica_som.js (o estúdio) e js/sys/musica_letras.js (o caderno). Carregar depois de special.js e mini3.js e antes de js/music.js.
   G.mu = { u: contador, s: músicas, d: discos, b: banda ou dupla, p: a música que persegue você, r: { artista: relação }, k: contrato,
            w: semente da parada, x: { coisas que só acontecem uma vez: ano }, q: o que ficou guardado ao largar a carreira, fam: músicas herdadas }
   música: { u, i: letra, k: semente, g: gênero, y: ano, q: qualidade, l: ano em que saiu, h: hit, p: pico na parada, f: força na parada, e: afinação de quem cantou,
             m: 1 voz de criança, v: gênero da segunda voz, o: 1 coro da banda, N/G: pessoa e gênero, C: cidade, t: título trocado, w: parceria, a: assunto } */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const MU = B.sys.musica = {};
const MS = B.sys.musicaSom, ML = B.sys.musicaLetras, SP = B.sys.special;
if (!MS || !ML || !SP) return;
const UI = () => B.ui, P$ = x => B.price(x), esc = s => B.esc(String(s == null ? '' : s));
const hash = MS.hash, rng = MS.rng;
const M = (G = B.G) => (G && G.career && G.career.music) || null;
const S0 = (G = B.G) => (G && G.mu && typeof G.mu === 'object' ? G.mu : null);
const S = (G = B.G) => { G.mu = G.mu && typeof G.mu === 'object' ? G.mu : {}; const s = G.mu; if (!Array.isArray(s.s)) s.s = []; if (!Array.isArray(s.d)) s.d = []; if (!s.x || typeof s.x !== 'object') s.x = {}; s.u = s.u || 0; if (!s.w) s.w = hash([G.birthYear, G.me.first, G.me.last, G.city].join('|')) % 1e6 + 1; return s; };
MU.S = S; MU.S0 = S0;
const pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const fp = (k, a) => B.freshPick('mu_' + k, a);
const pg = (p, m, f) => (p && p.g === 'f' ? f : m);
const eg = (m, f) => B.g(m, f);
const gNome = id => SP.genOf(id)[1];
const vivo = p => p && p.alive !== false;
const JOVEM = 14;

// =====================================================================
// 1) AS MÚSICAS
// =====================================================================
const MAX_S = 38, MAX_D = 12;
const letra = s => ML.monta(s.i, { s: s.k, N: s.N, g: s.G, C: s.C, eu: s.eu || (B.G ? B.G.me.g : 'm') }) || { t: 'Sem Título', v: ['Lá lá lá, lá lá lá', 'Lá lá lá, lá lá', 'Lá lá lá, lá lá lá', 'Lá lá lá, lá lá'], as: 'vida', c: 'J' };
const tit = s => (s ? s.t || letra(s).t : '');
MU.tit = tit;
const lancadas = (G = B.G) => { const s = S0(G); return s && Array.isArray(s.s) ? s.s.filter(x => x.l) : []; };
const gaveta = (G = B.G) => { const s = S0(G); return s && Array.isArray(s.s) ? s.s.filter(x => !x.l) : []; };
MU.lancadas = lancadas;
const acha = (u, G = B.G) => { const s = S0(G); return s ? s.s.find(x => x.u === u) : null; };
// a mais famosa: hit, depois pico na parada, depois qualidade
const peso = x => (x.h ? 1000 : 0) + (x.p ? 120 - x.p * 10 : 0) + (x.q || 0);
MU.famosa = (G = B.G) => lancadas(G).slice().sort((a, b) => peso(b) - peso(a) || a.l - b.l)[0] || null;
MU.nome = (G = B.G) => { const f = MU.famosa(G); return f ? tit(f) : ''; };
const guarda = (G, x) => {
  const s = S(G); x.u = ++s.u; s.s.push(x);
  while (s.s.length > MAX_S) { // sai a menos importante: gaveta velha primeiro, depois a que ninguém lembra
    const emDisco = new Set(s.d.flatMap(d => d.f || [])), alvo = s.s.filter(y => y !== x && !(s.p && s.p.u === y.u)).sort((a, b) => ((a.l ? 100 : 0) + (emDisco.has(a.u) ? 60 : 0) + peso(a)) - ((b.l ? 100 : 0) + (emDisco.has(b.u) ? 60 : 0) + peso(b)))[0];
    if (!alvo) break;
    s.s = s.s.filter(y => y !== alvo); s.d.forEach(d => { if (d.f) d.f = d.f.filter(u => u !== alvo.u); }); s.z = (s.z || []).concat(alvo.i).slice(-40);
  }
  return x;
};
// quem canta: a voz de quando a música foi gravada
const afina = () => B.clamp(Math.round((B.skill('canto') || 0) * 0.85 + (B.trait('artista') ? 14 : 6)), 4, 100);
const spec = (x, ver) => { const L = letra(x); return { seed: x.k, g: x.g, c: ML.MOOD[L.c], v: L.v, voz: { g: x.eu || (B.G ? B.G.me.g : 'm'), k: x.m ? 1 : 0, n: x.e == null ? 60 : x.e }, voz2: x.v ? { g: x.v, n: 78 } : undefined, coro: x.o ? 1 : 0, ver: ver || undefined }; };
MU.spec = spec;

// ---------- a letra certa para o assunto, sem repetir ----------
const usadas = G => { const s = S0(G), c = {}; if (s) { for (const x of s.s || []) c[x.i] = (c[x.i] || 0) + 1; for (const i of s.z || []) c[i] = (c[i] || 0) + 1; } return c; };
const cabe = (d, o) => { const q = d.o || {}; if (q.n && !o.N) return false; if (q.esp && q.esp !== o.esp) return false; if (q.morto ? !o.morto : (o.as === 'pet' && o.morto)) return false; if (q.pet && !o.pet) return false; return true; };
// o: { as, c (clima ou ''), g (gênero), N, G, esp, morto, pet } → identidade da letra
const escolheLetra = (G, o, fora = []) => {
  const us = usadas(G), cand = []; for (const i of (G.ofp && G.ofp.mu && G.ofp.mu.ls) || []) us[i] = (us[i] || 0) + 1; // o herdeiro não relança a música do pai ou da mãe
  const poe = (pre, k, arr, w) => (arr || []).forEach((_, i) => { const id = pre + k + i, d = ML.def(id); if (d && !fora.includes(id) && cabe(d, o) && (!o.c || d.c === o.c)) cand.push({ id, n: us[id] || 0, w }); });
  if (o.as === 'gen') { poe('g:', o.g, ML.TG[o.g], 0); if (!cand.length) poe('', 'festa', ML.T.festa, 1); if (!cand.length) poe('', 'vida', ML.T.vida, 1); } else poe('', o.as, ML.T[o.as], 0);
  if (!cand.length && o.c) return escolheLetra(G, Object.assign({}, o, { c: '' }), fora);
  if (!cand.length && fora.length) return escolheLetra(G, o, []);
  if (!cand.length) return 'vida' + B.rand(0, ML.T.vida.length - 1);
  const mn = Math.min(...cand.map(x => x.n)), ok = cand.filter(x => x.n === mn), ids = ok.map(x => x.id);
  return B.fresco ? B.fresco('mu_let', ids) : B.pick(ids);
};
// quantas letras inéditas ainda cabem nesse assunto
const resta = (G, o, fora = []) => { const us = usadas(G), P = o.as === 'gen' ? ['g:' + (o.g || (M(G) || {}).genre), ML.TG[o.g || (M(G) || {}).genre]] : [o.as, ML.T[o.as]]; return (P[1] || []).filter((_, i) => { const id = P[0] + i, d = ML.def(id); return d && !us[id] && !fora.includes(id) && cabe(d, o) && (!o.c || d.c === o.c); }).length; };
// assunto de uma música guardada (só ocupa o save quando a letra veio de outro caderno)
const assu = x => x.a || (x.i.startsWith('g:') ? 'gen' : x.i.replace(/\d+$/, ''));
// o que já saiu não precisa carregar tudo
const enxuga = G => { const s = S0(G); if (!s) return; for (const x of s.s || []) if (x.l && x.l < G.year) { delete x.y; delete x.id; if (G.year - x.l > 3) delete x.f; } if (s.r) for (const k in s.r) if (Math.abs(s.r[k]) < 10) delete s.r[k]; };
const semente = () => 1 + Math.floor(Math.random() * 999999);

// ---------- o que a sua vida tem para virar música ----------
const relTxt = p => B.relName(p).toLowerCase();
MU.assuntos = (G = B.G) => {
  const out = [], a = G.me.age, m = M(G), s = S0(G), np = G.npcs || [], cont = {};
  for (const x of (s && s.s) || []) cont[assu(x)] = (cont[assu(x)] || 0) + 1;
  const add = (as, sub, forca, p, x) => out.push(Object.assign({ as, sub, f: Math.max(0, forca - Math.max(0, (cont[as] || 0) - 1) * 3), N: p ? p.first : undefined, G: p ? p.g : undefined, id: p ? p.id : undefined }, x));
  if (m && m.kid && a < 18) { const pt = np.find(p => p.rel === 'pet' && vivo(p)); add('infantil', 'Sapo, nuvem, dente mole', 3, pt, { pet: !!pt }); return out; }
  const ex = np.filter(p => ['ex', 'excon'].includes(p.rel) && vivo(p)).sort((x, y) => np.indexOf(y) - np.indexOf(x))[0], par = B.partner();
  if (ex && a >= 13) add('ex', `${ex.first} ainda rende`, par ? 5 : 8, ex);
  if (par && a >= 13) add('amor', `Com ${par.first} do lado`, 4, par); else if (a >= 13 && a < 90) add('crush', 'Ninguém precisa saber quem é', 4);
  const mortos = np.filter(p => p.alive === false && p.rel !== 'pet' && ['mae', 'pai', 'avo', 'irmao', 'conjuge', 'amigo', 'melhoramigo', 'filho', 'neto'].includes(p.rel) && (p.bond || 0) >= 35).sort((x, y) => (y.deathYear || 0) - (x.deathYear || 0) || np.indexOf(y) - np.indexOf(x)), mt = mortos[0];
  if (mt) add('luto', `Para ${mt.first}, ${pg(mt, 'seu', 'sua')} ${relTxt(mt)}`, G.year - (mt.deathYear || 0) <= 2 ? 11 : 6, mt);
  const mae = np.find(p => p.rel === 'mae' && vivo(p) && !p.away), pai = np.find(p => p.rel === 'pai' && vivo(p) && !p.away), vo = np.find(p => p.rel === 'avo' && vivo(p));
  if (mae) add('mae', mae.first, 5, mae); if (pai) add('pai', pai.first, 5, pai); if (vo) add('avo', vo.first, 5, vo);
  const fi = np.filter(p => p.rel === 'filho' && vivo(p)).sort((x, y) => x.age - y.age)[0]; if (fi) add('filho', fi.first, 6, fi);
  const pet = np.filter(p => p.rel === 'pet').sort((x, y) => (y.alive !== false) - (x.alive !== false) || np.indexOf(y) - np.indexOf(x))[0]; if (pet) add('pet', vivo(pet) ? pet.first : `A falta que ${pet.first} faz`, vivo(pet) ? 4 : 8, pet, { esp: pet.species, morto: !vivo(pet) });
  let rv = null; try { const r = G.rv; rv = r && r.id && r.o ? np.find(p => p.id === r.id && vivo(p)) : null; } catch (e) { rv = null; } if (rv) add('rival', `${rv.first} vai entender o recado`, 7, rv);
  const am = np.filter(p => ['amigo', 'melhoramigo'].includes(p.rel) && vivo(p)).sort((x, y) => (y.bond || 0) - (x.bond || 0))[0]; if (am) add('amigo', am.first, 4, am);
  if (G.prison) add('prisao', 'Quatro paredes e um caderno', 10);
  if (G.space && G.space.away) add('marte', 'A Terra é um pontinho', 9);
  if (G.country && G.country !== 'BR' && !(G.space && G.space.away) && a >= 10) add('gringa', 'Longe do Brasil', 7);
  if (m && m.fans > 60000) add('fama', `${B.short(m.fans)} fãs e um quarto de hotel`, 5);
  if (!G.prison && G.job && a >= 16) add('trabalho', 'O crachá merece', 4); else if (!G.prison && a >= 18 && a < 65 && !G.job && !(m && m.fans > 5000)) add('desemprego', 'Currículo também rima', 5);
  if (a >= 18 && !G.prison) add('boleto', G.money < P$(1500) ? 'O mês está inspirador' : 'Vence todo dia', G.money < P$(1500) ? 8 : 3);
  if (a >= 55) add('tempo', 'O joelho conhece a melodia', 5); else if (a >= 14) add('infancia', 'O tempo da figurinha', 3);
  if (m && (m.genre === 'gospel' || G.faith || (G.cid && G.cid.fe))) add('fe', 'De joelho e de pé', m.genre === 'gospel' ? 7 : 4);
  if (m && ['sertanejo', 'forro'].includes(m.genre)) add('estrada', 'Poeira e saudade', 6);
  add('cidade', G.city, 3, null, { C: G.city }); if (!G.prison) { add('festa', 'A semana acabou', 3); add('comida', 'Tema sério', 3); } add('vida', 'Ônibus, vizinho, três da manhã', 3); if (m && ML.TG[m.genre]) add('gen', gNome(m.genre), 4);
  return out;
};
const CASA = { funk: 'DR', sertanejo: 'CJ', pagode: 'JC', rock: 'RJ', mpb: 'CJ', pop: 'DJ', trap: 'RJ', forro: 'DJ', gospel: 'JC', eletronica: 'D', axe: 'DJ', brega: 'CD', infantil: 'DJ' };
// cria a música (sem guardar). o: { as, c, N, G, C, id, f, esp, morto, pet, w (parceria), wb (bônus) }
const cria = (G, o, fora) => {
  const m = M(G), g = (m && m.genre) || 'mpb', i = escolheLetra(G, Object.assign({ g }, o), fora), d = ML.def(i), b = S0(G) && S0(G).b;
  const x = { i, k: semente(), g, y: G.year }; if (assu(x) !== o.as) x.a = o.as; if (d.o.n || d.t.some(t => /\{N\}/.test(t))) { if (o.N) { x.N = o.N; if (o.G === 'f') x.G = 'f'; } } if (o.id) x.id = o.id; if (/\{C\}/.test(d.t.join() + d.v.join())) x.C = G.city;
  x.q = B.clamp(Math.round(SP.talent() + B.rand(-15, 18) + (o.f || 0) * 0.7 + (o.wb || 0) + ((CASA[g] || '').includes(d.c) ? 3 : 0)), 0, 100);
  if (o.w) x.w = o.w;
  if (b && b.on && b.t === 'dupla') { const p = B.npc(b.m[0] && b.m[0].id); if (vivo(p)) x.v = p.g; } else if (b && b.on && b.t === 'banda') x.o = 1;
  return x;
};
// voz registrada na hora de gravar
const grava = (G, x) => { x.e = afina(); if (G.me.age < 13) x.m = 1; return x; };
const ESTRELA = q => (q < 25 ? 1 : q < 45 ? 2 : q < 62 ? 3 : q < 80 ? 4 : 5);
const estr = q => '★'.repeat(ESTRELA(q)) + '☆'.repeat(5 - ESTRELA(q));
const FORCA_TXT = [
  ['Seu violão fingiu que não ouviu.', 'Rima tem. O resto é com Deus.', 'Você leu em voz alta e baixou a voz na metade.', 'O caderno já viu melhores.'],
  ['Dá pra cantar no churrasco, depois da terceira.', 'Tem um verso bom. Os outros três moram com ele.', 'Precisa de mais uma noite. Ou de menos uma palavra.', 'Seu travesseiro achou sincera.'],
  ['O vizinho assobiou no dia seguinte.', 'Gruda um pouco. Igual fita usada.', 'Você cantou três vezes seguidas sem perceber.', 'Boa. Daquelas que parecem que já existiam.'],
  ['Você arrepiou o próprio braço.', 'Quem ouviu pediu de novo e fingiu que era pra anotar.', 'O verso do meio saiu sozinho. Os melhores saem assim.', 'O silêncio depois do último verso foi comprido.'],
  ['Você parou o lápis e ficou olhando para a parede.', 'Essa não parece sua. Parece de todo mundo.', 'Você sabe quando acerta. Acertou.', 'Ligou para alguém às duas da manhã só para cantar. Atenderam.']
];
const forcaTxt = q => fp('forca' + ESTRELA(q), FORCA_TXT[ESTRELA(q) - 1]);

// =====================================================================
// 2) O TOCADOR — qualquer tela pode mostrar: MU.toca({ key, spec, t, s, versos })
// =====================================================================
const REG = new Map();
const IC = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="5.5" width="13" height="13" rx="2.5" fill="currentColor"/></svg>',
  roda: '<svg viewBox="0 0 24 24" aria-hidden="true" class="mu-roda"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="32 20" stroke-linecap="round"/></svg>'
};
const botao = (key, t, cls = '') => `<button type="button" class="mu-bt ${cls}" data-mu-play="${esc(key)}" aria-label="Ouvir ${esc(t)}">${IC.play}</button>`;
// o: { key, spec, t: título, s: linha de baixo, versos: 1 mostra os quatro versos, capa: svg, ir: abre a música }
MU.toca = o => {
  REG.set(o.key, o.spec); if (REG.size > 120) REG.delete(REG.keys().next().value);
  const v = o.spec.v || [], mudo = o.mudo;
  return `<div class="mu-pl${o.versos ? ' cheio' : ''}${o.cls ? ' ' + o.cls : ''}"${o.sl ? ' data-sl="1"' : ''} data-mu-box="${esc(o.key)}">${o.capa ? `<span class="mu-cp">${o.capa}</span>` : ''}<div class="mu-in">${o.ir ? `<button type="button" class="mu-ir" data-mu-ir="${o.ir}"><b>${esc(o.t)}</b><small>${esc(o.s || '')}</small></button>` : `<b>${esc(o.t)}</b><small>${esc(o.s || '')}</small>`}<span class="mu-ln" aria-hidden="true"></span><span class="mu-bar"><i></i></span></div>${botao(o.key, o.t)}</div>${o.versos && !mudo ? `<div class="mu-vs" data-mu-vs="${esc(o.key)}">${v.map((l, i) => `<p data-l="${i}">${esc(l)}</p>`).join('')}</div>` : ''}`;
};
const TEM_DOM = typeof document !== 'undefined' && !!document && !!document.addEventListener && !!document.querySelectorAll;
const some = el => { // a caixa saiu da tela?
  if (!el) return true; const c = el.closest('#sheet,#modal,.scr'); return !!(c && !c.classList.contains('on'));
};
const q1 = (attr, key) => [...document.querySelectorAll(`[${attr}]`)].filter(e => e.getAttribute(attr) === key);
let rodando = false, sumiu = 0;
const limpa = () => { document.querySelectorAll('.mu-pl.on,.mu-pl.vai').forEach(e => { e.classList.remove('on', 'vai'); const b = e.querySelector('.mu-bt'); if (b) { b.innerHTML = IC.play; b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^Parar/, 'Ouvir')); } const i = e.querySelector('.mu-bar i'); if (i) i.style.width = '0'; const l = e.querySelector('.mu-ln'); if (l) l.innerHTML = ''; }); document.querySelectorAll('.mu-vs.on').forEach(e => { e.classList.remove('on'); e.querySelectorAll('p').forEach(p => { p.className = ''; p.textContent = p.textContent; }); }); };
const sil = (f, t) => f.s.map(x => `<span${t >= x.t - 0.03 ? ' class="on"' : ''}>${esc(x.s)}</span>`).join('');
const pinta = () => {
  MS.vigia(); const a = MS.agora(); if (!a) { rodando = false; limpa(); return; }
  const cx = q1('data-mu-box', a.id).filter(e => !some(e));
  if (!cx.length) { if (++sumiu > 6) { MS.parar(); } } else sumiu = 0;
  for (const e of cx) {
    const est = a.pronto ? 'on' : 'vai'; if (!e.classList.contains(est)) { e.classList.remove('on', 'vai'); e.classList.add(est); const b = e.querySelector('.mu-bt'); b.innerHTML = a.pronto ? IC.stop : IC.roda; b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^Ouvir/, 'Parar')); if (a.pronto && !a.som) e.querySelector('.mu-ln').textContent = ''; }
    if (!a.pronto) { const l = e.querySelector('.mu-ln'); if (l && !l.textContent) l.textContent = 'Afinando...'; continue; }
    const i = e.querySelector('.mu-bar i'); if (i) i.style.width = Math.min(100, a.t / a.dur * 100).toFixed(1) + '%';
    const f = a.falas.find(z => a.t >= z.a - 0.05 && a.t < z.z - 0.05), vs = q1('data-mu-vs', a.id)[0], ln = e.querySelector('.mu-ln');
    if (vs) { if (ln && ln.textContent) ln.textContent = ''; vs.classList.add('on'); vs.querySelectorAll('p').forEach(p => { const eu = f && +p.dataset.l === f.l; if (eu) { p.className = 'ag'; p.innerHTML = sil(f, a.t); } else if (p.className === 'ag') { p.className = 'ja'; p.textContent = p.textContent; } }); }
    else if (ln) { const h = e.dataset.sl ? '♪ '.repeat(1 + Math.floor(a.t * 2) % 5) : f ? sil(f, a.t) : a.t < (a.falas[0] || { a: 0 }).a ? '♪ ♪ ♪' : ''; if (ln._h !== h) { ln._h = h; ln.innerHTML = h; } }
  }
  (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : f => setTimeout(f, 60))(pinta);
};
MU.play = key => {
  const sp = REG.get(key); if (!sp) return; const a = MS.agora();
  if (a && a.id === key) { MS.parar(); limpa(); return; }
  if (a) { MS.parar(); limpa(); }
  sumiu = 0; MS.tocar(key, sp, () => limpa()); const b = B.G && S0(B.G); if (b) b.ou = (b.ou || 0) + 1;
  if (MS.mudo() && !MU._av && UI().toast) { MU._av = 1; UI().toast('O som está desligado nos Ajustes. Vai só a letra.', '🔇'); }
  if (!rodando) { rodando = true; pinta(); }
};
MU.para = () => { if (MS.agora()) { MS.parar(); if (TEM_DOM) limpa(); } };
if (TEM_DOM) document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  const tocando = MS.agora(); if (tocando) setTimeout(() => { const a = MS.agora(); if (a && a.id === tocando.id && !q1('data-mu-box', a.id).some(x => !some(x))) MU.para(); }, 200);
  const b = t.closest('[data-mu-play]'); if (b) { e.stopPropagation(); e.preventDefault(); MU.play(b.getAttribute('data-mu-play')); return; }
  const r = t.closest('[data-mu-ir]'); if (r) { e.stopPropagation(); B.sfx('tap'); const u = +r.getAttribute('data-mu-ir'); if (acha(u)) UI().push(() => MU.viewMusica(u)); }
}, true);

// =====================================================================
// 3) AS CAPAS (SVG desenhado na hora)
// =====================================================================
const PAL = {
  C: [['#1f2a56', '#5b7fd6', '#f2b5a7', '#fff4e8'], ['#3b1f4b', '#a368c9', '#ffd6a5', '#fff'], ['#0f3b46', '#4fa3a5', '#f6d186', '#fffbe9'], ['#4a2c2a', '#c98b6b', '#f7e1c5', '#fffaf2']],
  D: [['#ff5a4e', '#ffc83d', '#14a39a', '#1e1b2e'], ['#f72585', '#ffd60a', '#3a0ca3', '#1b0b3a'], ['#ff9f1c', '#e71d36', '#2ec4b6', '#011627'], ['#7b2cbf', '#ff9e00', '#ff6d9d', '#240046']],
  J: [['#ffc83d', '#ff5a4e', '#fff', '#1e1b2e'], ['#8ecae6', '#ffb703', '#fff', '#023047'], ['#b7e4c7', '#ff8fab', '#fff', '#1b4332'], ['#fde2b3', '#e76f51', '#2a9d8f', '#264653']],
  R: [['#161616', '#e63946', '#f1faee', '#fff'], ['#2b2d42', '#ef233c', '#edf2f4', '#fff'], ['#e9e4d4', '#d62828', '#1d1d1d', '#1d1d1d'], ['#10002b', '#ff4d6d', '#c77dff', '#fff']]
};
const cir = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`, ret = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`, pth = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`, lin = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// desenhos centrados em 0,0 cabendo em mais ou menos 100×100: (cor principal, cor de apoio)
const OBJ = {
  ex: (a, b) => pth('M-4 38C-40 12-48-8-40-24c8-16 28-16 36-2l-8 18 14 12-10 16z', a) + pth('M6 38C40 12 48-8 40-24 33-38 16-38 8-27L2-6l14 12-12 14z', b),
  amor: (a, b) => cir(-15, 0, 32, a) + cir(17, 0, 32, b, 'opacity=".82"'),
  crush: (a, b) => pth('M-42-30h84a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H-14l-20 20V22h-8a8 8 0 0 1-8-8v-36a8 8 0 0 1 8-8z', a) + cir(-22, -4, 6, b) + cir(0, -4, 6, b) + cir(22, -4, 6, b),
  mae: (a, b) => ret(-34, -2, 68, 40, a, 'rx="8"') + ret(-46, 6, 92, 9, a, 'rx="4"') + ret(-38, -12, 76, 9, b, 'rx="4"') + lin('M-16-22c-8-10 8-14 0-26M0-22c-8-10 8-14 0-26M16-22c-8-10 8-14 0-26', b, 4),
  pai: (a, b) => ret(-44, -20, 88, 54, a, 'rx="9"') + cir(-20, 7, 17, b) + cir(-20, 7, 7, a) + ret(6, -8, 30, 9, b, 'rx="3"') + cir(12, 20, 5, b) + cir(30, 20, 5, b) + lin('M20-20 38-46', a, 4),
  avo: (a, b) => cir(0, 0, 34, a) + lin('M-28-12c20-16 40-14 56 0M-32 4c22-14 44-12 64 2M-24 20c18-12 34-10 48 0', b, 4) + lin('M24 26c14 12 20 8 24 16', a, 4),
  filho: (a, b) => pth('M-42 28-48-22l24 20L0-36l24 34 24-20-6 50z', a) + ret(-42, 30, 84, 9, b, 'rx="3"') + cir(0, 10, 7, b),
  pet: (a, b) => pth('M0 2c18 0 32 14 32 26S16 42 0 42-32 40-32 28-18 2 0 2z', a) + cir(-34, -8, 11, a) + cir(-13, -24, 12, b) + cir(13, -24, 12, b) + cir(34, -8, 11, a),
  amigo: (a, b) => `<g transform="rotate(-14)">${pth('M-46-26h34l-4 52h-26z', a)}${ret(-43, -6, 28, 30, b, 'opacity=".75"')}</g><g transform="rotate(14)">${pth('M12-26h34l-4 52H16z', b)}${ret(15, -6, 28, 30, a, 'opacity=".75"')}</g>`,
  rival: (a, b) => ret(-46, 4, 30, 32, b) + ret(-15, -20, 30, 56, a) + ret(16, 16, 30, 20, b) + cir(0, -34, 9, a),
  luto: (a, b) => lin('M-22-44v84M22 0v40M-22 0h44', a, 7) + ret(-25, -6, 50, 10, a, 'rx="3"') + lin('M-22-36h0M-10-36v26M2-30v20', b, 5) + cir(34, -34, 8, b),
  cidade: (a, b) => ret(-46, -10, 22, 50, a) + ret(-20, -38, 24, 78, b) + ret(8, -20, 18, 60, a) + ret(30, 2, 18, 38, b) + [-32, -20, -8, 4, 16].map(y => ret(-14, y, 5, 6, a) + ret(-4, y, 5, 6, a)).join(''),
  trabalho: (a, b) => lin('M-18-46 0-18l18-28', b, 5) + ret(-28, -18, 56, 62, a, 'rx="7"') + cir(0, 4, 11, b) + ret(-16, 22, 32, 6, b, 'rx="3"') + ret(-10, 32, 20, 5, b, 'rx="2"'),
  boleto: a => [0, 7, 12, 16, 25, 30, 38, 42, 50, 54, 63, 70, 74, 82, 88].map((x, i) => ret(x - 46, -34, [4, 2, 2, 6, 3, 5, 2, 6, 2, 6, 4, 2, 5, 3, 4][i], 68, a)).join(''),
  infancia: (a, b) => pth('M0-44 30-6 0 32-30-6z', a) + pth('M0-44v76M-30-6h60', 'none', `stroke="${b}" stroke-width="3"`) + lin('M0 32c10 8-10 10 0 18s-8 6-4 12', b, 4),
  prisao: (a, b) => ret(-38, -38, 76, 76, b, 'rx="4"') + cir(10, -8, 16, a) + [-26, -9, 8, 25].map(x => ret(x - 3, -42, 7, 84, a)).join(''),
  fama: (a, b) => pth('M-48-14h40v10c0 16-8 24-20 24s-20-8-20-24zM8-14h40v10c0 16-8 24-20 24S8 12 8-4z', a) + lin('M-8-10h16', a, 6) + lin('M-38-6l10-4M18-6l10-4', b, 4),
  festa: (a, b) => lin('M0-50v14', b, 3) + cir(0, 2, 36, a) + lin('M-34-8h68M-36 6h72M-30 20h60M0-34v72M-16-30c-10 22-10 42 0 64M16-30c10 22 10 42 0 64', b, 2),
  comida: (a, b) => pth('M0-46c6 22 30 32 30 56 0 20-14 32-30 32s-30-12-30-32C-30-14-6-24 0-46z', a) + cir(-8, 14, 3, b) + cir(8, 6, 3, b) + cir(4, 24, 3, b) + cir(-14, 26, 3, b),
  tempo: (a, b) => cir(0, 0, 40, a) + cir(0, 0, 32, b) + lin('M0 0v-22M0 0l16 10', a, 6) + cir(0, 0, 4, a),
  fe: (a, b) => pth('M-20 42v-70a20 20 0 0 1 40 0v70z', b) + lin('M-34 42v-70a34 34 0 0 1 68 0v70', a, 6) + lin('M-46-30l-8-6M46-30l8-6M0-62v-8', a, 5),
  estrada: (a, b) => pth('M-8-36h16l36 78h-88z', a) + lin('M0-28v10M0-8v12M0 14v16', b, 5) + cir(28, -30, 11, b),
  gringa: (a, b) => ret(-30, -42, 60, 84, a, 'rx="28"') + ret(-22, -34, 44, 68, b, 'rx="20"') + pth('M-22 14c10-10 16-2 22-8s14-4 22 2v6c0 11-9 20-20 20h-4c-11 0-20-9-20-20z', '#fff', 'opacity=".85"'),
  marte: (a, b) => cir(0, 0, 28, a) + cir(-8, -8, 6, b, 'opacity=".5"') + cir(10, 8, 4, b, 'opacity=".5"') + `<ellipse cx="0" cy="0" rx="48" ry="12" fill="none" stroke="${b}" stroke-width="5" transform="rotate(-18)"/>`,
  vida: (a, b) => ret(-36, -36, 72, 66, a, 'rx="10"') + ret(-28, -26, 56, 26, b, 'rx="4"') + cir(-22, 15, 6, b) + cir(22, 15, 6, b) + ret(-30, 30, 12, 10, a) + ret(18, 30, 12, 10, a),
  infantil: (a, b) => cir(0, -14, 28, a) + pth('M-5 14h10l-5-8z', a) + lin('M0 16c12 10-12 16 0 30', b, 3) + cir(-9, -23, 6, b, 'opacity=".7"'),
  gen: (a, b) => ret(-46, -30, 92, 60, a, 'rx="7"') + ret(-36, -20, 72, 22, b, 'rx="3"') + cir(-18, -9, 7, a) + cir(18, -9, 7, a) + pth('M-26 30l6-16h40l6 16z', b)
};
OBJ.desemprego = OBJ.trabalho;
const quebra = (t, n) => { const w = String(t).split(/\s+/), l = ['']; for (const x of w) { if ((l[l.length - 1] + ' ' + x).trim().length > n && l[l.length - 1]) l.push(x); else l[l.length - 1] = (l[l.length - 1] + ' ' + x).trim(); } return l; };
const txt = (t, x, y, s, c, o = {}) => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-family="Fredoka,Nunito,sans-serif" font-weight="${o.w || 700}" text-anchor="${o.a || 'start'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.e || ''}>${esc(t)}</text>`;
const titulo = (t, x, y, w, c, o = {}) => { let n = o.n || 12, l = quebra(t, n); while (l.length > (o.max || 3) && n < 30) l = quebra(t, n += 2); const mx = Math.max(...l.map(q => q.length)), s = Math.min(o.s || 30, w / (mx * 0.56)); const y0 = o.sobe ? y - (l.length - 1) * s * 1.02 : y; return l.map((q, i) => txt(q, x, y0 + i * s * 1.02, s.toFixed(1), c, o)).join(''); };
MU.ESTILOS = ['Pôr do sol', 'Retrato', 'Letreiro', 'Desenho', 'Xilogravura', 'Neon', 'Cartaz de baile', 'Vinil', 'Azulejo', 'Foto da turma'];
// o: { t, a: artista, k: semente, st: estilo, c: clima, as: assunto, av: pessoas para o retrato, mini }
MU.capa = o => {
  const r = rng((o.k || 1) ^ 0x9e37), P = PAL[o.c] || PAL.J, [bg, A, C2, tx] = P[Math.floor(r() * P.length)], ob = OBJ[o.as] || OBJ.gen, id = 'mc' + (o.k || 0) + 's' + o.st + (o.mini ? 'm' : ''), T = o.t || '', ar = o.a || '', cl = [bg, A, C2];
  const D = (x, y, e, a, b, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${e})">${ob(a, b)}</g>`;
  let b = '';
  switch (o.st) {
    case 0: b = ret(0, 0, 200, 200, bg) + `<clipPath id="${id}"><circle cx="100" cy="88" r="58"/></clipPath><g clip-path="url(#${id})">${cir(100, 88, 58, A)}${[92, 104, 115, 125, 134, 142].map((y, i) => ret(30, y, 140, 3 + i, bg)).join('')}</g>` + pth(`M0 ${146 + r() * 8} C50 ${128 + r() * 14} 90 ${160 + r() * 6} 130 146 S180 134 200 ${148 + r() * 8} V200 H0Z`, C2) + titulo(T, 12, 188, 176, C2 === '#fff' || C2 === '#fff4e8' ? tx : bg, { s: 22, n: 18, max: 2, sobe: 1 }) + txt(ar, 12, 22, 11, C2, { w: 600, ls: 1 }); break;
    case 1: b = ret(0, 0, 200, 200, A) + pth(`M0 ${100 + r() * 30}L200 ${50 + r() * 30}V200H0Z`, bg) + cir(104, 104, 62, C2) + (o.av && o.av.length ? `<g transform="translate(48 44) scale(1.12)">${B.avatar(o.av[0], { plain: true }).replace('<svg', '<svg width="100" height="100"')}</g>` : D(104, 104, 1, bg, A)) + ret(0, 164, 200, 36, tx === '#fff' || tx.startsWith('#ff') ? '#16131f' : tx) + titulo(T, 100, 188, 184, '#fff', { a: 'middle', s: 20, n: 30, max: 1 }) + txt(ar, 100, 20, 11, '#fff', { a: 'middle', w: 600, ls: 1 }); break;
    case 2: { const l = quebra(T, 9).slice(0, 5), s = Math.min(46, 168 / l.length, 184 / (Math.max(...l.map(q => q.length)) * 0.6)); b = ret(0, 0, 200, 200, bg) + ret(0, 0, 200, 200, A, `transform="translate(${120 + r() * 30} 0) skewX(-12)" opacity=".9"`) + l.map((q, i) => txt(q.toUpperCase(), 12, 24 + s * (i + 0.78), s, [tx === bg ? '#fff' : tx, C2 === bg ? '#fff' : C2][i % 2 && C2 !== A ? 1 : 0], { ls: -1 })).join('') + txt(ar, 12, 190, 11, tx, { w: 600 }); break; }
    case 3: b = ret(0, 0, 200, 200, bg) + cir(100, 92, 66, C2, 'opacity=".28"') + D(100, 92, 1.12, A, C2 === bg ? '#fff' : C2, -8 + r() * 16) + titulo(T, 100, 180, 180, tx, { a: 'middle', s: 19, n: 24, max: 1 }) + txt(ar, 100, 20, 11, tx, { a: 'middle', w: 600, ls: 1 }); break;
    case 4: { const k = '#1c1712'; b = ret(0, 0, 200, 200, '#efe2c4') + ret(9, 9, 182, 182, 'none', `stroke="${k}" stroke-width="5"`) + ret(17, 17, 166, 166, 'none', `stroke="${k}" stroke-width="2"`) + Array.from({ length: 14 }, (_, i) => `<path d="M${22 + i * 11.6} 58l5-9 5 9z" fill="${k}"/>`).join('') + D(100, 104, 0.92, k, '#efe2c4') + Array.from({ length: 9 }, (_, i) => lin(`M${26 + r() * 30} ${72 + i * 9}h${6 + r() * 12}M${150 + r() * 14} ${72 + i * 9}h${5 + r() * 10}`, k, 1.6)).join('') + titulo(T.toUpperCase(), 100, 44, 156, k, { a: 'middle', s: 18, n: 30, max: 1 }) + ret(22, 156, 156, 20, k) + txt(ar, 100, 170, 11, '#efe2c4', { a: 'middle', ls: 1 }); break; }
    case 5: b = ret(0, 0, 200, 200, '#120d22') + Array.from({ length: 9 }, (_, i) => `<path d="M0 ${150 + i * i * 0.9}H200" stroke="${A}" stroke-width=".8" opacity=".5"/><path d="M100 146L${-60 + i * 40} 204" stroke="${A}" stroke-width=".8" opacity=".5"/>`).join('') + `<g opacity=".28">${D(100, 82, 1.22, A, C2)}</g>` + D(100, 82, 1.08, A === '#1e1b2e' ? '#ff4d6d' : A, '#120d22') + ret(18, 18, 164, 164, 'none', `rx="12" stroke="${C2 === '#fff' ? '#7df9ff' : C2}" stroke-width="2.4"`) + titulo(T, 100, 168, 156, '#fff', { a: 'middle', s: 20, n: 24, max: 1 }) + txt(ar, 100, 34, 10, '#fff', { a: 'middle', w: 600, ls: 2 }); break;
    case 6: b = ret(0, 0, 200, 200, A) + Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6 + 0.1; return pth(`M100 96L${100 + 200 * Math.cos(t)} ${96 + 200 * Math.sin(t)}L${100 + 200 * Math.cos(t + 0.26)} ${96 + 200 * Math.sin(t + 0.26)}Z`, bg); }).join('') + cir(100, 92, 50, '#fff') + D(100, 92, 0.72, A === '#fff' ? bg : A, bg) + pth('M10 150h180l-10 14 10 14H10l10-14z', '#16131f') + titulo(T, 100, 170, 148, '#fff', { a: 'middle', s: 17, n: 30, max: 1 }) + txt(ar.toUpperCase(), 100, 24, 12, '#16131f', { a: 'middle', ls: 1, e: ' stroke="#fff" stroke-width="3" paint-order="stroke"' }); break;
    case 7: { const cx = 60 + r() * 80, cy = 70 + r() * 30; b = ret(0, 0, 200, 200, bg) + [92, 78, 64, 50, 36, 22, 9].map((R, i) => cir(cx.toFixed(0), cy.toFixed(0), R, [A, C2, bg][i % 3], i === 0 ? 'opacity=".95"' : '')).join('') + ret(0, 158, 200, 42, bg) + titulo(T, 12, 180, 176, tx === bg ? '#fff' : tx, { s: 19, n: 30, max: 1 }) + txt(ar, 12, 193, 10, tx, { w: 600 }); break; }
    case 8: { const cs = [A, C2, bg, tx]; b = ret(0, 0, 200, 200, bg); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = i * 50, y = j * 50, f = cs[Math.floor(r() * 4)], h = cs[Math.floor(r() * 4)], q = Math.floor(r() * 5); b += ret(x, y, 50, 50, f) + (q === 0 ? cir(x + 25, y + 25, 19, h) : q === 1 ? pth(`M${x} ${y}h50a50 50 0 0 1-50 50z`, h) : q === 2 ? pth(`M${x} ${y + 50}L${x + 50} ${y}V${y + 50}z`, h) : q === 3 ? ret(x, y + 25, 50, 25, h) : pth(`M${x} ${y}a25 25 0 0 0 50 0zM${x} ${y + 25}a25 25 0 0 0 50 0z`, h)); } b += ret(0, 150, 200, 50, '#fffaf0') + titulo(T, 10, 174, 180, '#1e1b2e', { s: 20, n: 30, max: 1 }) + txt(ar, 10, 190, 11, '#1e1b2e', { w: 600 }); break; }
    default: { const g = (o.av || []).slice(0, 4), n = Math.max(1, g.length), w = Math.min(92, 176 / n); b = ret(0, 0, 200, 200, C2 === '#fff' ? '#f4ead5' : C2) + ret(0, 118, 200, 82, bg) + ret(0, 114, 200, 5, A) + g.map((p, i) => `<g transform="translate(${100 - n * w / 2 + i * w + (w - w * 1.12) / 2} ${128 - w * 1.12 + (i % 2) * 5})">${B.avatar(p, { plain: true }).replace('<svg', `<svg width="${w * 1.12}" height="${w * 1.12}"`)}</g>`).join('') + titulo(T, 100, 160, 180, tx === bg ? '#fff' : bg === '#ffc83d' || bg === '#8ecae6' || bg === '#b7e4c7' || bg === '#fde2b3' || bg === '#e9e4d4' ? '#1e1b2e' : '#fff', { a: 'middle', s: 21, n: 24, max: 2 }) + txt(ar, 100, 22, 11, '#1e1b2e', { a: 'middle', ls: 1 }); }
  }
  void cl;
  return `<svg class="mu-capa" viewBox="0 0 200 200" role="img" aria-label="Capa: ${esc(T)}, de ${esc(ar)}" preserveAspectRatio="xMidYMid slice"><clipPath id="${id}q"><rect width="200" height="200" rx="${o.mini ? 26 : 9}"/></clipPath><g clip-path="url(#${id}q)">${b}</g></svg>`;
};
const palco = (G = B.G) => { const m = M(G), s = S0(G); return (m && m.stage) || (s && s.q && s.q.stage) || (s && s.pn) || B.name(G.me); };
// o nome que estava no cartaz naquele ano (disco da banda continua sendo da banda)
const palcoEm = (G, y) => { const s = S0(G), b = s && s.b; return b && !b.on && b.n && y && y >= b.y && y <= b.fy ? b.n : palco(G); };
const eu0 = (G, y) => Object.assign({}, G.me, { age: Math.max(1, G.me.age - Math.max(0, G.year - (y || G.year))), alive: true });
const turma = (G, y) => { const s = S0(G), b = s && s.b, a = [eu0(G, y)]; if (b && b.m && (b.on || (y && y <= b.fy))) for (const q of b.m) { const p = (G.npcs || []).find(z => z.id === q.id); if (p) a.push(Object.assign({}, p, { alive: true, age: Math.max(1, (p.age || 20) - Math.max(0, G.year - (y || G.year))) })); } return a; };
const capaDe = (x, mini, G = B.G) => { const L = letra(x), n = 9; let st = hash('c' + x.k) % n; if (mini && st === 1) st = 3; return MU.capa({ t: tit(x), a: palcoEm(G, x.l || x.y) + (x.w ? ` com ${x.w}` : ''), k: x.k, st, c: L.c, as: L.as, av: st === 1 ? [eu0(G, x.l || x.y)] : null, mini }); };
const capaDisco = (d, mini, G = B.G) => MU.capa({ t: d.t, a: palcoEm(G, d.y), k: d.k, st: d.st, c: d.c || 'J', as: d.as || 'gen', av: d.st === 1 ? [eu0(G, d.y)] : d.st === 9 ? turma(G, d.y) : null, mini });
MU.capaDe = capaDe; MU.capaDisco = capaDisco;

// =====================================================================
// 4) AS 10 DA BOBA — artistas inventados, com carreira própria, calculados pela semente da vida (nada fica salvo além da relação com você)
// =====================================================================
// [nome, m/f/p (p = grupo)]
const ART = {
  funk: [['MC Pote', 'm'], ['MC Tainá do 12', 'f'], ['Bonde do Cadeado', 'p'], ['MC Quase', 'm'], ['DJ Rolimã', 'm']],
  sertanejo: [['Jatobá e Jaqueira', 'p'], ['Nandinho Poeira', 'm'], ['Berrante e Bezerro', 'p'], ['Dalva Estância', 'f'], ['Lua e Luneta', 'p'], ['Nico Porteira', 'm']],
  pagode: [['Grupo Só Mais Uma', 'p'], ['Turma do Isopor', 'p'], ['Neno Guardanapo', 'm'], ['Deise da Palma', 'f'], ['Quintal Cheio', 'p']],
  rock: [['Os Vizinhos de Cima', 'p'], ['Fiação Exposta', 'p'], ['Joana Trovão', 'f'], ['Goteira', 'p'], ['Os Sem Ensaio', 'p']],
  mpb: [['Olívia Moringa', 'f'], ['Téo Quintanilha', 'm'], ['Cândido Varanda', 'm'], ['Luzia Sereno', 'f'], ['Trio Rede de Dormir', 'p']],
  pop: [['Kíria', 'f'], ['Dália Neon', 'f'], ['Ravi Vitral', 'm'], ['Algodão-Doce', 'p'], ['Lola Prisma', 'f']],
  trap: [['Kid Marmita', 'm'], ['Lil Garoa', 'm'], ['Duda Capuz', 'f'], ['Vulto 77', 'm'], ['Baby Cifrão', 'f']],
  forro: [['Zefa do Triângulo', 'f'], ['Forró Chinelo Novo', 'p'], ['Mestre Belarmino', 'm'], ['Fole e Poeira', 'p'], ['Bia Zabumba', 'f']],
  gospel: [['Ministério Janela Aberta', 'p'], ['Coral Boa Nova', 'p'], ['Davi Alvorada', 'm'], ['Irmã Celeste', 'f']],
  eletronica: [['DJ Pane', 'm'], ['Duo Tomada', 'p'], ['DJ Madrugada', 'f'], ['DJ Caju', 'm']],
  axe: [['Banda Maré Cheia', 'p'], ['Rita Purpurina', 'f'], ['Trio Sol na Moleira', 'p'], ['Naí do Farol', 'm']],
  brega: [['Rosa Chiclete', 'f'], ['Príncipe do Abajur', 'm'], ['Carlão Perfume', 'm'], ['Banda Lilás Elétrico', 'p'], ['Jade Tecno', 'f']]
};
// quem chega na geração seguinte (parte é filho de alguém, parte é gente nova)
const ART2 = {
  funk: [['MC Troco', 'm'], ['MC Lua Cheia', 'f'], ['Bonde da Marmita', 'p'], ['DJ Panela', 'm'], ['MC Neblina', 'f']],
  sertanejo: [['Cedro e Cerejeira', 'p'], ['Rosa Curral', 'f'], ['Estribo e Esporão', 'p'], ['Zé da Cancela', 'm'], ['Trovão e Garoa', 'p'], ['Marina Seriema', 'f']],
  pagode: [['Última Saideira', 'p'], ['Mesa Treze', 'p'], ['Nina do Cavaco', 'f'], ['Juca Palito', 'm'], ['Roda Gigante', 'p']],
  rock: [['Disjuntor', 'p'], ['Os Primos do Baixista', 'p'], ['Vera Faísca', 'f'], ['Porão Alagado', 'p'], ['Reboco', 'p']],
  mpb: [['Iara Varanda', 'f'], ['Benjamim Cais', 'm'], ['Duo Café Coado', 'p'], ['Lívia Quintal', 'f'], ['Davi Moringa', 'm']],
  pop: [['Nina Holofote', 'f'], ['Ízis Cometa', 'f'], ['Théo Glitter', 'm'], ['Purpurinas', 'p'], ['Lia Satélite', 'f']],
  trap: [['Kid Troco', 'm'], ['Nanda 404', 'f'], ['Yuri Duas Linhas', 'm'], ['Lil Marquise', 'm'], ['Mina Boleto', 'f']],
  forro: [['Trio Pé de Meia', 'p'], ['Dina Sanfona', 'f'], ['Chico do Fole', 'm'], ['Candeeiro Aceso', 'p'], ['Forró Poeirão', 'p']],
  gospel: [['Coral Sala Cheia', 'p'], ['Ester Alvorada', 'f'], ['Irmão Josias', 'm'], ['Vozes do Terceiro Andar', 'p']],
  eletronica: [['DJ Fusível', 'm'], ['DJ Insônia', 'f'], ['Duo Extensão', 'p'], ['DJ Caçarola', 'm']],
  axe: [['Areia no Dente', 'p'], ['Nara Confete', 'f'], ['Bloco do Protetor', 'p'], ['Tuca Maresia', 'm']],
  brega: [['Paixão Digital', 'p'], ['Duque do Abajur', 'm'], ['Rosa Cetim', 'f'], ['Banda Batom Vencido', 'p'], ['Carol Perfume', 'f']]
};
const HERD = { m: ['', ' Júnior', ' Neto'], f: ['', ' Filha', ' Neta'], p: ['', ' 2', ': Nova Formação'] };
const BIO = [
  p => `Só dá entrevista de óculos escuros, inclusive por telefone.`, p => `Já ${p('foi expulso', 'foi expulsa', 'foram expulsos')} de um aquário.`, p => `${p('Toca', 'Toca', 'Tocam')} todo réveillon na mesma pizzaria. É contrato vitalício.`, p => `${p('Gravou', 'Gravou', 'Gravaram')} um disco inteiro dentro de um elevador parado.`,
  p => `${p('Diz', 'Diz', 'Dizem')} que a primeira música veio num sonho. O sonho cobra direitos.`, p => `${p('Tem', 'Tem', 'Têm')} medo de balão e ${p('faz', 'faz', 'fazem')} show infantil.`, p => `${p('Perdeu', 'Perdeu', 'Perderam')} um prêmio e ${p('ficou', 'ficou', 'ficaram')} com a cadeira.`, p => `${p('Emplacou', 'Emplacou', 'Emplacaram')} três músicas em comercial de colchão.`,
  p => `${p('Responde', 'Responde', 'Respondem')} todo comentário, inclusive os de propaganda.`, p => `O maior hit foi gravado com dor de garganta. Nunca mais ${p('acertou', 'acertou', 'acertaram')} o tom.`, p => `${p('Começou', 'Começou', 'Começaram')} cantando em velório. ${p('Animava', 'Animava', 'Animavam')} um pouco demais.`, p => `${p('Mudou', 'Mudou', 'Mudaram')} o nome artístico quatro vezes. A mãe usa o primeiro.`
];
const artDe = id => { const m = /^([a-z]+)(\d+)$/.exec(id || ''); return m && ART[m[1]] ? ART[m[1]][+m[2]] : null; };
// carreira do artista no ano y: nome da geração, ano de estreia, auge, fim e quanto o povo gosta
const carreira = (id, y, G = B.G) => {
  const a0 = artDe(id); if (!a0) return null; const s = S(G), h = hash(s.w + id), per = 34 + h % 15, off = 1970 + (h >>> 5) % 40, ger = Math.floor((y - off) / per), g0 = Math.floor((2026 - off) / per), n = Math.max(0, ger - g0), ini = off + ger * per, r = rng(h + ger * 7919), dur = 15 + Math.floor(r() * (per - 16)), forca = 0.55 + r() * 0.45, t = (y - ini) / dur;
  const m2 = /^([a-z]+)(\d+)$/.exec(id), t3 = (h >>> 9) % 3, novo = n === 1 ? t3 !== 0 : n === 2 ? t3 === 1 : n > 2, a = novo ? ART2[m2[1]][+m2[2]] : a0, sf = n === 0 || (n === 1 && novo) ? '' : n === 2 && t3 === 2 ? ' (Holograma)' : (a[0].includes(' e ') ? ['', ' Filho', ' Neto'] : HERD[a[1]])[novo ? Math.min(2, n - 1) : Math.min(2, n)];
  const ano = rng(h + y * 31)(), at = t >= 0 && t <= 1, pop = at ? forca * Math.sin(Math.PI * Math.pow(Math.min(1, t * 0.92 + 0.06), 0.75)) * (0.72 + ano * 0.4) : 0;
  return { id, g: id.replace(/\d+$/, ''), n: a[0] + sf, sx: a[1], ini, auge: ini + Math.round(dur * 0.38), fim: ini + dur, on: at, pop: Math.max(0, pop), bio: BIO[(h >>> 3) % BIO.length], ger };
};
// grupo: 'Os Vizinhos de Cima dizem', mas 'Goteira diz' e 'Trio Pé de Meia diz'
const nGr = c => (c.sx !== 'p' ? c.sx : /^(Os|As|Vozes|Purpurinas) ?| e /.test(c.n) ? 'p' : /^(Banda|Turma|Fiação|Goteira|Roda|Mesa|Última|Paixão|Areia)/.test(c.n) ? 'f' : 'm');
const pgA = c => { const k = nGr(c); return (m, f, p) => (k === 'f' ? f : k === 'p' ? p : m); };
MU.varios = c => nGr(c) === 'p';
// como o artista cabe num verso ('MC Quase' vira Quase, 'Nandinho Poeira' vira Nandinho). Nome no plural não cabe
const apelido = c => { if (nGr(c) === 'p') return undefined; const w = c.n.replace(/ \(Holograma\)|: Nova Formação| (Júnior|Filha|Filho|Neto|Neta|2)$/g, '').split(' '); return c.sx === 'p' ? (w.length < 3 ? w.join(' ') : undefined) : /^(MC|DJ|Lil|Kid|Baby|Mestre|Irmão|Irmã)$/.test(w[0]) && w[1] ? w[1] : w[0]; };
const todosArt = (y, G = B.G) => { const o = []; for (const g in ART) ART[g].forEach((_, i) => o.push(carreira(g + i, y, G))); return o; };
// o que os outros cantam: só o título aparece (a letra é deles, ninguém decorou)
const TART = {
  funk: ['Desce Sem Elevador', 'Grave na Laje', 'Baile do Estacionamento', 'Tamborzão de Panela', 'Passinho da Fila', 'Treme a Marmita', 'Joga a Mão e o Crachá', 'Som no Porta-Malas', 'Cadeira de Praia', 'Bota a Caixa na Calçada'],
  sertanejo: ['Bota no Tapete', 'Cerveja com Recibo', 'Boiada na Rotatória', 'Ela Levou a Viola', 'Chapéu Emprestado', 'Curral com Wi-Fi', 'Sofri de Caminhonete', 'Porteira com Senha', 'Berrante às Seis', 'Moda do Frigobar'],
  pagode: ['Cavaquinho no Penhor', 'Quintal da Sogra', 'Pandeiro Molhado', 'Só Mais Uma (A Nona)', 'Cadeira de Plástico', 'Samba do Guardanapo', 'Levou Até o Isopor', 'Roda Sem Troco', 'Banquinho Bambo', 'Palma na Hora Errada'],
  rock: ['Amplificador no Dez', 'Vizinho Surdo', 'Solo de Onze Minutos', 'Curto no Chuveiro', 'Jaqueta em Fevereiro', 'Parafuso Frouxo', 'Elevador Parado', 'Fumaça de Gelo', 'A Van Não Pega', 'Gritei no Interfone'],
  mpb: ['Samambaia no Banheiro', 'Café na Janela de Trás', 'Barco de Guardanapo', 'Três Acordes e um Jasmim', 'Maré na Escada', 'Domingo em Si Menor', 'Balanço Sem Cadeira', 'Azul de Azulejo', 'Pregador no Varal', 'Andorinha no Fio'],
  pop: ['Glitter na Pia', 'Coração em Modo Festa', 'Duas da Manhã na Piscina', 'Espelho do Elevador', 'Te Vi no Reflexo', 'Chiclete no Salto', 'Satélite na Varanda', 'Luz de Geladeira', 'Beijo com Atraso', 'Neblina Rosa'],
  trap: ['Marmita de Ouro', 'Corrente do Cachorro', 'Garoa no Capuz', 'Nota de Dois', 'Dirijo de Meia', 'Conta Conjunta', 'Flow de Padaria', 'Tênis na Caixa', 'Grana no Pote', 'Silêncio Caro'],
  forro: ['Chinelo Virado', 'Fogueira de Lâmpada', 'Sanfona na Chuva', 'Arrasta a Mesa', 'Candeeiro de Pilha', 'Bolo de Milho', 'Zabumba no Peito', 'Quadrilha Sem Par', 'Poeira Boa', 'Rede Para Dois e Meio'],
  gospel: ['Janela do Alto', 'Manhã de Domingo Inteiro', 'Barco Calmo', 'Casa Cheia de Luz', 'Terceiro Banco', 'Água de Moringa', 'O Sino Esperou', 'Degrau Por Degrau', 'Fiquei de Pé', 'Mesa Posta'],
  eletronica: ['Tomada 220', 'Grave Sem Fim', 'Sem Vocal', 'Loop do Micro-Ondas', 'Volta o Grave', 'Amanhecer (Onze Minutos)', 'Estrobo', 'Disjuntor do Amor', 'Bip', 'Compasso Quatro'],
  axe: ['Protetor Fator Sessenta', 'Abadá do Avesso', 'Ladeira de Chinelo', 'Trio Sem Freio', 'Pipoca de Corda', 'Moleira', 'Água de Coco e Tambor', 'Suingue da Barraca', 'Maré de Isopor', 'Joga o Chapéu'],
  brega: ['Abajur Cor de Vinho', 'Hotel Sem Vaga', 'Batom no Boleto', 'Perfume na Carta', 'Coração de Veludo Molhado', 'Traição de Novela', 'Valsa do Ventilador', 'Telefone de Enfeite', 'Rosas de Posto', 'Dançando Com a Toalha'],
  '*': ['Ninguém Atende', 'Saí Sem Casaco', 'Meia-Noite e Meia', 'A Fila Anda, Eu Não', 'Domingo Acaba', 'Foi Engano', 'Troco em Bala', 'Outra Vez Segunda', 'Quase Liguei', 'Volto Depois das Dez', 'Penúltima Dança', 'Sapato Apertado', 'Rua Sem Placa', 'Não Era Pra Mim', 'Bom Dia, Grupo', 'Prometo Que É a Última', 'Sua Caneca', 'Assento do Corredor', 'Guarda Meu Lugar', 'Errei a Porta', 'Saldo Insuficiente', 'Lá Vem Chuva', 'Sem Assunto', 'Fiquei Pro Café', 'Passaram a Minha Vez', 'Chave Reserva', 'Cobertor de Solteiro', 'Primeira Fila', 'Passei Só Pra Buscar', 'Recado na Secretária', 'Vaga de Idoso',
    'Elevador no Três', 'Sinal Amarelo', 'Meia Furada', 'Tapete na Porta', 'Boleto no Dia Dez', 'A Campainha Parou', 'Varal de Julho', 'Caixa Preferencial', 'Luz no Corredor', 'Toalha de Rosto', 'Esqueci o Nome', 'Vizinha do 302', 'Ventilador no Três', 'Senha Errada', 'Ponto Errado', 'Caneta Sem Tampa', 'Chuva de Lado', 'Garrafa Pela Metade', 'Ninguém Me Avisou', 'Gaveta Emperrada', 'Desculpa o Áudio', 'Rodoviária às Cinco', 'Tá Tudo Bem, Eu Acho', 'Escada Rolante Parada', 'Travesseiro Novo', 'Mudança no Sábado', 'Pilha Fraca', 'Retrato Torto', 'Bolso da Calça', 'Estacionei Longe', 'Almoço de Terça', 'Cadarço Solto', 'Modo Silencioso', 'Espera Musical', 'Lado Errado da Cama', 'Avisa Quando Chegar', 'Metade da Pizza', 'Duas Colheres', 'Visto por Último']
};
// a música que o artista lançou naquele ano (também dá para ouvir)
const obra = (c, y, k = 0) => {
  const h = hash(c.id + y + '|' + k), h0 = hash('o' + c.id + (B.G ? S(B.G).w : 1)), L = TART[c.g].concat(TART['*'].filter((_, i) => i % 5 === h0 % 5 || i % 5 === (h0 + 2) % 5)), T = ML.TG[c.g] && ML.TG[c.g].length ? ['g:' + c.g, ML.TG[c.g]] : ['vida', ML.T.vida], ok = T[1].map((d, i) => i).filter(i => !(T[1][i][3] || {}).n);
  return { i: T[0] + (ok.length ? ok[h % ok.length] : 0), k: h % 999983 + 1, g: c.g, y, l: y, t: L[(h0 + y * [7, 11, 13, 17][h0 % 4] + k * 5) % L.length], e: 86, eu: c.sx === 'f' ? 'f' : 'm', v: c.sx === 'p' && c.g !== 'rock' ? (h0 % 2 ? 'f' : 'm') : undefined, o: c.sx === 'p' ? 1 : undefined };
};
// a parada do ano: [{ n, t, f, c (artista) | x (sua música) }]
MU.parada = (y, G = B.G) => {
  const m = [], meus = new Set(); for (const x of lancadas(G)) { const d = y - x.l; if (d < 0 || d > 2 || !x.f) continue; const f = x.f - d * (x.h ? 13 : 22); if (f > 30) { m.push({ n: palco(G) + (x.w ? ' com ' + x.w : ''), t: tit(x), f, x }); meus.add(tit(x)); } }
  for (const c of todosArt(y, G)) { if (!c.on || c.pop < 0.12) continue; let w = obra(c, y); for (let k = 1; k < 6 && meus.has(tit(w)); k++) w = obra(c, y, k); const t = tit(w); meus.add(t); m.push({ n: c.n, t, f: Math.min(99, 46 + c.pop * 50), c, w }); }
  return m.sort((a, b) => b.f - a.f).slice(0, 10);
};
const pos = (x, y, G = B.G) => MU.parada(y, G).findIndex(p => p.x === x) + 1;
const rel = (id, d, G = B.G) => { const s = S(G); s.r = s.r || {}; if (d) s.r[id] = B.clamp((s.r[id] || 0) + d, -100, 100); return s.r[id] || 0; };
const REL = v => (v <= -40 ? 'Não te cita nem pelo nome' : v < -5 ? 'Clima estranho no camarim' : v < 15 ? 'Se conhecem de corredor' : v < 50 ? 'Manda áudio de vez em quando' : 'Parceria de verdade');

// =====================================================================
// 5) BANDA E DUPLA
// =====================================================================
const JEITO = [
  p => `chega ${pg(p, 'atrasado', 'atrasada')} até em foto`, () => 'quer solo até em parabéns', () => 'divide a pizza com calculadora', () => 'dorme no camarim e acorda no refrão', () => 'afina o instrumento dos outros sem pedir',
  p => `volta ${pg(p, 'apaixonado', 'apaixonada')} de toda cidade`, () => 'quer mudar o nome da banda toda semana', () => 'esvazia o camarim antes do show', () => 'lê comentário em voz alta', () => 'conta a mesma história em toda estrada'
];
const FUNC = { dupla: ['segunda voz'], banda: ['bateria', 'baixo', 'guitarra'] };
const FUNG = { pagode: ['pandeiro', 'cavaquinho', 'surdo'], sertanejo: ['bateria', 'sanfona', 'violão'], forro: ['zabumba', 'sanfona', 'triângulo'], axe: ['percussão', 'baixo', 'guitarra'], eletronica: ['bateria eletrônica', 'teclado', 'luzes'], funk: ['beat', 'coro', 'dança'], trap: ['beat', 'baixo', 'coro'], gospel: ['bateria', 'teclado', 'coro'], mpb: ['percussão', 'baixo', 'violão'], brega: ['bateria', 'teclado', 'guitarra'] };
const EGO = ['', 'ego de bolso', 'ego pequeno', 'ego médio', 'ego grande', 'ego de estádio'];
const forma = (G = B.G) => { const s = S0(G), b = s && s.b; return b && b.on ? b : null; };
const gente = (G = B.G, b = forma(G)) => (b ? b.m.map(q => ({ q, p: (G.npcs || []).find(z => z.id === q.id) })).filter(z => vivo(z.p)) : []);
const nomeB = b => (b.t === 'dupla' ? 'a dupla' : 'a banda');
const novoInt = (G, f, livres, ja = []) => {
  const a = G.me.age, am = (livres || []).shift(); let p = am;
  if (!p) { p = B.newNpc({ rel: 'amigo', age: Math.max(Math.min(a, 14), a + B.rand(-4, 7)), bond: B.rand(48, 70) }); }
  return { id: p.id, f, e: B.pickW([{ k: 1, w: 12 }, { k: 2, w: 26 }, { k: 3, w: 30 }, { k: 4, w: 22 }, { k: 5, w: 10 }]).k, j: B.pick(JEITO.map((_, i) => i).filter(i => !ja.includes(i))) };
};
const NOMEB = ['Os Bobos Elétricos', 'Caixa de Fusível', 'Sofá na Calçada', 'Sem Previsão', 'Quinta Marcha', 'Os Que Sobraram', 'Pé de Meia', 'Primo Distante', 'Café Requentado', 'Volume Onze', 'Os Parentes', 'Saída de Emergência'];
const NOMEP = ['Grupo Bobo de Fé', 'Só no Miudinho', 'Turma do Fundo', 'Grupo Hora do Lanche', 'Samba na Varanda'];
SP.stageName = g => {
  const m = M(), f = B.me().first, b = forma(), par = b && b.t === 'dupla' && gente()[0];
  if (par) m.stage = `${f} & ${par.p.first}`; else if (b && b.t === 'banda') m.stage = B.pick(g === 'pagode' ? NOMEP : NOMEB);
  else m.stage = ({ funk: 'MC ' + f, trap: 'Lil ' + f, eletronica: 'DJ ' + f.toUpperCase(), axe: f + ' do Axé', brega: f + ' Paixão', forro: f + ' do Forró', pagode: f + ' do Pagode' })[g] || f + ' ' + B.me().last;
  return m.stage;
};
const formar = (G, t) => {
  const s = S(G), m = M(G); if (t === 'solo') { SP.stageName(m.genre); return `Sozinh${B.o()} no palco: todo o cachê, todo o medo. Nome artístico: ${m.stage}.`; }
  const am = B.shuffle(B.npcs(['amigo', 'melhoramigo']).filter(p => !p.away && Math.abs(p.age - G.me.age) <= 10 && p.age >= 12 && (p.bond || 0) >= 50)).slice(0, t === 'dupla' ? 1 : 1), fs = t === 'dupla' ? FUNC.dupla : FUNG[m.genre] || FUNC.banda;
  s.b = { t, on: 1, y: G.year, tn: 10, m: fs.reduce((l, f) => l.concat(novoInt(G, f, am, l.map(q => q.j))), []) }; SP.stageName(m.genre);
  const gs = gente(G); B.memory(t === 'dupla' ? `Formou a dupla ${m.stage}` : `Formou a banda ${m.stage}`, t === 'dupla' ? '👯' : '🎸', gs[0] && gs[0].p.id);
  return `Nasce ${m.stage}. ${t === 'dupla' ? `${gs[0].p.first} ${JEITO[gs[0].q.j](gs[0].p)}` : gs.map(z => `${z.p.first} (${z.q.f}) ${JEITO[z.q.j](z.p)}`).join('; ')}.`;
};
const tensa = (d, G = B.G) => { const b = forma(G); if (b) b.tn = B.clamp((b.tn || 0) + d); };
const PARTE = b => (b ? (b.t === 'dupla' ? 0.75 : 0.62) : 1); // cachê dividido

// =====================================================================
// 6) COMPOR E GRAVAR
// =====================================================================
const REAGE = {
  ex: p => [`${p.first} ouviu no rádio e trocou de estação. Depois voltou.`, `${p.first} mandou um "essa é pra mim?" e apagou em nove segundos.`, `Uma tia de ${p.first} compartilhou com a legenda "forte".`, `${p.first} disse que não ouviu. Citou o segundo verso sem querer.`],
  amor: p => [`${p.first} ouviu de costas, lavando a louça. Lavou o mesmo copo três vezes.`, `${p.first} contou para todo mundo no trabalho e fingiu vergonha.`, `${p.first} reclamou de um verso e decorou os outros três.`, `${p.first} pôs como despertador. Você já se arrependeu.`],
  mae: p => [`${p.first} chorou no primeiro verso e ligou para a vizinha no segundo.`, `${p.first} pediu para você cantar de casaco da próxima vez.`, `${p.first} mostrou para a farmácia inteira.`, `${p.first} perguntou se deu para almoçar no dia da gravação.`],
  pai: p => [`${p.first} disse "ficou bom" e foi conferir o óleo do carro.`, `${p.first} ouviu no carro, com o motor desligado, até o fim.`, `${p.first} perguntou quanto custou o microfone.`, `${p.first} aprendeu a mandar link só para mandar esse.`],
  avo: p => [`${p.first} quer a letra impressa, em letra grande.`, `${p.first} dançou sentad${pg(p, 'o', 'a')}.`, `${p.first} pôs para tocar no bingo.`],
  filho: p => [`${p.first} tem vergonha, mas ouviu inteira.`, `${p.first} canta no banho quando acha que ninguém escuta.`, `${p.first} corrigiu um verso. Tinha razão.`],
  pet: p => [`${p.first} virou a cabeça no refrão. Crítica positiva.`, `${p.first} saiu da sala. Volta quando tiver comida.`, `${p.first} dormiu em cima do violão, que é o jeito dele de aprovar.`.replace('dele', pg(p, 'dele', 'dela'))],
  amigo: p => [`${p.first} quer porcentagem.`, `${p.first} mostrou para o grupo e o grupo voltou a falar.`, `${p.first} disse que a história não foi bem assim. Foi.`],
  rival: p => [`${p.first} ouviu quatro vezes para ter certeza de que não gostou.`, `${p.first} respondeu com um joinha. Doeu mais nele do que em você.`.replace('nele', pg(p, 'nele', 'nela')), `${p.first} disse que nem conhece você. Conhece o refrão.`],
  luto: p => [`Você cantou olhando para cima. Ninguém perguntou.`, `A família ouviu junta, na sala, sem acender a luz.`, `Teve gente que nunca viu ${p.first} e chorou mesmo assim.`]
};
const REAGE0 = {
  trabalho: ['Seu chefe ouviu e perguntou se era sobre outra empresa.', 'O pessoal do almoço canta quando ele sai da sala.'], boleto: ['O banco mandou parabéns e um boleto.', 'Tocou na fila do caixa. A fila cantou.'], cidade: ['A prefeitura quer usar. O buraco também se manifestou.', 'O motorista do ônibus aumentou no refrão.'], prisao: ['A ala inteira bateu na grade no tempo certo.', 'O agente pediu a letra. "É pra um primo."'], fama: ['O sabonete do hotel ganhou perfil próprio.', 'Um perfil sem foto disse que não era sobre ele.'],
  infantil: ['Vinte crianças cantam. Quarenta pais não dormem.', 'A professora pediu para você parar. As crianças pediram mais.'], comida: ['A lanchonete pôs na parede. Você ainda paga a coxinha.', 'Deu fome em três estados.'], festa: ['O vizinho bateu no teto, no ritmo.', 'Virou a música que toca quando acaba o gelo.'], tempo: ['No baile das quatro, pediram bis às cinco.', 'Seu joelho estalou no contratempo. Ficou na gravação.'], fe: ['Cantaram na missa e no churrasco depois da missa.', 'Uma senhora disse que era para ela. Você deixou.']
};
const reacao = (G, x) => {
  const p = x.id ? (G.npcs || []).find(z => z.id === x.id) : null;
  const as = assu(x); if (REAGE[as] && p && (vivo(p) ? as !== 'luto' : as === 'luto')) { if (vivo(p) && p.rel !== 'pet') B.bond(p, as === 'rival' ? -4 : as === 'ex' ? B.rand(-5, 8) : B.rand(4, 9)); const L = REAGE[as](p); let t = L[B.fresco ? B.fresco('mu_rg_' + as, L.map((_, i) => i)) : B.rand(0, L.length - 1)]; if (as === 'ex' && B.partner() && B.chance(0.5)) { const c = B.partner(); B.bond(c, -5); t += ` ${c.first} perguntou, muito calmamente, de quem é a música.`; } return t; }
  return REAGE0[as] ? fp('r0' + as, REAGE0[as]) : '';
};
const linhaM = x => { const L = letra(x); return `${ML.CLIMA[L.c][1]} · ${gNome(x.g)}`; };
const sobre = (x, o = {}) => MU.toca({ key: 's' + (x.u || 'r' + x.k), spec: spec(x), t: tit(x), s: o.s || linhaM(x), versos: 1, capa: o.semCapa ? '' : capaDe(x, true) });
// ganho de uma gravação: mesma conta de sempre da carreira (qualidade, base de fãs e gravadora), agora com a música de verdade
const plusF = g => { g = Math.max(0, Math.round(g || 0)); return g >= 1 ? `+${B.short(g)} ${g === 1 ? 'fã' : 'fãs'}` : ''; };
const pouco = (g, base) => g < 1 || (base >= 1e5 && g < base * 0.005);
const poucoTxt = (m, g) => (SP.fanCeil(m) < SP.FAN_CAP ? 'a agenda lotada não deixou divulgar direito' : 'quem tinha que virar fã já virou') + '.' + (g >= 1 ? ` Só ${plusF(g)}.` : '');
const fameOf = n => (n < 500 ? 0 : B.clamp(Math.round(Math.log10(n) * 14 - 36)));
const empurra = n => { const t = fameOf(n); if (B.G.fame < t) B.fame(Math.min(8, t - B.G.fame)); };
const HIT = [t => `“${t}” virou HIT! Toca no carro de som, na academia e na sala de espera do dentista.`, t => `“${t}” estourou! Três desconhecidos cantaram para você antes do almoço.`, t => `“${t}” virou HIT! O entregador deixou o pacote e o refrão.`, t => `“${t}” pegou o país. Já tem versão em ritmo de alarme de carro.`, t => `“${t}” virou HIT! Seu número mudou de dono e de tamanho.`, t => `“${t}” estourou! Um time inteiro cantou no vestiário, inclusive o que perdeu.`, t => `“${t}” virou HIT! A moça do metrô cantarolou o refrão no lugar da próxima estação.`, t => `“${t}” pegou o país. Numa missa, o coral escorregou e emendou o refrão.`, t => `“${t}” virou HIT! Um papagaio em Minas já sabe a segunda parte.`, t => `“${t}” estourou! Proibiram a música num elevador, por causa do pulo.`];
const nota = (t, d) => (B.lgt ? B.lgt(t, d) : t), LGm = () => B.sys.longas || {}; // js/sys/longas.js junta as linhas do ano
const FLOP = [t => `“${t}” foi um fracasso. Um crítico chamou de "barulho com rima".`, t => `“${t}” não pegou. ${B.cap(B.maeOu('sua vizinha'))} ouviu duas vezes, uma sem querer.`, t => `“${t}” sumiu no mesmo dia. Teve mais gente perguntando a senha do Wi-Fi.`, t => `“${t}” tocou uma vez no rádio, durante o jogo.`];
const OK = [t => `Você lançou “${t}”.`, t => `“${t}” saiu numa sexta, junto com outras quarenta mil.`, t => `“${t}” está no ar.`, t => `Você lançou “${t}” e atualizou a página até as três da manhã.`, t => `Saiu “${t}”. A primeira pessoa a ouvir foi um robô. A segunda gostou.`, t => `“${t}” entrou no rádio entre a previsão do tempo e uma promoção de pneu.`, t => `Saiu “${t}”. Um posto de gasolina já está tocando.`, t => `“${t}” saiu com erro no título em dois lugares. Nos outros, foi bem.`, t => `Saiu “${t}”. O primeiro comentário perguntou onde comprava a jaqueta da capa.`, t => `“${t}” está na rua. Um taxista já corrigiu a sua letra, e ficou melhor.`, t => `Você lançou “${t}”. Sua família ouviu em silêncio e depois elogiou a duração.`, t => `Saiu “${t}”. Caiu na lista “Para Lavar o Banheiro” e subiu de lá.`, t => `“${t}” chegou às rádios. Uma delas toca só a introdução, para dar as horas.`, t => `Saiu “${t}”. Uma professora de ginástica acelerou e adotou.`];
const lancaCalc = (G, m, q, album) => {
  const mult = (album ? 2.5 : 1) * (m.label ? 2.5 : 1); let raw = (q * q / 25) * B.randf(2, 10) * mult + Math.sqrt(m.fans || 0) * (q / 100) * B.randf(10, 60) * mult; const base0 = m.fans || 0, hit = q >= 82 && B.chance(LGm().emBaixa && LGm().emBaixa(G) ? 0.12 : 0.6), flop = q < 30;
  if (hit) raw = Math.max(raw * 3, 30000 * mult); else if (flop) raw *= 0.3; const gain = SP.addFans(m, raw); return { base0, hit, flop, gain, tiny: pouco(gain, base0) };
};
const paga = (G, m, r, album) => { const pay = Math.round(B.price(Math.min(r.gain * (m.label ? 1.2 : 0.6) + (r.flop ? 0 : SP.musicIncome(m.fans) * (album ? 0.25 : 0.1)), album ? 8e6 : 4e6)) * PARTE(forma(G))), paid = SP.starEarn(pay); empurra(m.fans); return paid; };
const qFinal = (m, q) => B.clamp(Math.round(q + B.rand(-6, 9) + (m.label ? 8 : 0) + (B.trait('sortudo') ? 5 : 0)), 0, 100);
const inspira = G => { const L0 = MU.assuntos(G).filter(o => o.as !== 'crush' || !B.partner()), L1 = L0.filter(o => resta(G, o) > 0), L = L1.length ? L1 : L0, w = L.map(o => ({ k: o, w: 2 + o.f })); return B.pickW(w).k; };
const naParada = (G, x, m, hit, gain) => { x.f = hit ? B.rand(90, 99) : Math.round(B.clamp(x.q * 0.5 + Math.min(46, Math.log10(1 + gain + (m.fans || 0) * 0.3) * 7.4), 0, 93)); const p = pos(x, G.year, G); if (p) x.p = p; return p; };
const paradaTxt = (G, p) => { if (!p) return ''; if (p === 1 && !S(G).x.um) { S(G).x.um = G.year; B.memory('Chegou ao primeiro lugar d\'As 10 da Boba', '🥇'); } return p === 1 ? ' Primeiro lugar n\'As 10 da Boba.' : ` Entrou em ${p}º n'As 10 da Boba.`; };

// lançar um single. x: música já escrita (ou nada: a inspiração vem sozinha)
SP.release = (album, x) => {
  const G = B.G, m = M(G); if (!m) return null; if (album) return gravaDisco(x && x.st != null ? x : null);
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('single', 2)) return { t: 'Seu público precisa respirar entre lançamentos.', icon: '⏳' };
  B.bigUse(); const s = S(G);
  if (!x) x = gaveta(G).sort((a, b) => b.q - a.q)[0] || cria(G, inspira(G));
  if (!x.u) guarda(G, x); grava(G, x); x.l = G.year; const q = qFinal(m, x.q); m.singles++; m.rel = G.year;
  const r = lancaCalc(G, m, q, false), t = tit(x); let out;
  if (r.flop) out = fp('flop', FLOP)(t); else if (r.hit && !r.tiny) { x.h = 1; m.hits++; m.hitYear = G.year; B.fame(6); out = `${fp('hit', HIT)(t)} ${plusF(r.gain)}!`; if (m.hits <= 5 || r.gain >= r.base0 * 0.1) B.memory(`Lançou o hit “${t}”`, '🔥'); if (!s.p) s.p = { u: x.u, v: [] }; } else if (r.tiny) out = `Você lançou “${t}”. Tocou, mas ${poucoTxt(m, r.gain)}`; else out = `${fp('ok', OK)(t)} ${plusF(r.gain)}.`;
  const p = r.flop ? 0 : naParada(G, x, m, x.h, r.gain); out += paradaTxt(G, p);
  const paid = paga(G, m, r, false); if (paid > 100) out += ` Rendeu ${B.fmt(paid)}.`; B.stat('hap', q > 60 ? 5 : -2); tensa(x.h ? 6 : 1, G);
  const rg = r.flop ? '' : reacao(G, x); nota(out, { k: 'sin', n: t, h: x.h ? 1 : 0, z: r.flop ? 1 : 0, v: paid > 100 ? paid : 0, ab: m.hits > 3 ? 1 : 0 });
  return { t: out, html: `<p>${esc(out)}</p>${sobre(x)}${rg ? `<p class="mu-rg">${esc(rg)}</p>` : ''}`, icon: x.h ? '🔥' : '🎵', c: x.h ? 'good big' : q >= 60 ? 'good' : r.flop ? 'bad' : '', confetti: !!x.h, keep: true };
};
// ---------- disco ----------
const TD = [G => `${G.city} de Madrugada`, () => 'Volume Um e Meio', () => 'Ao Vivo no Quintal', () => 'O Que Sobrou do Almoço', () => 'Segunda Via', () => 'Janela Aberta', () => 'Cinco Minutos, Mãe', () => 'Antes Que Eu Esqueça', () => 'Letra Miúda', () => 'Fundo de Gaveta', () => 'Garoa', () => 'Ninguém Me Avisou', () => 'Manual de Instruções', () => 'Volto Já', () => 'Sala de Espera', () => 'Pé na Areia, Boleto na Mão'];
const nomeDisco = (G, f) => { const s = S(G), us = new Set(s.d.map(d => d.t)), c = f.map(x => tit(x)).filter(t => !us.has(t)); if (!us.has(palco(G)) && !s.d.length && B.chance(0.35)) return palco(G); if (c.length && B.chance(0.45)) return B.pick(c); const L = TD.map(q => q(G)).filter(t => !us.has(t)); return L.length ? B.pick(L) : `${B.pick(TD)(G)} ${s.d.length + 1}`; };
const faixasNovas = G => { const s = S(G), ja = new Set(s.d.flatMap(d => d.f || [])); return s.s.filter(x => !ja.has(x.u) && (!x.l || G.year - x.l <= 4)).sort((a, b) => peso(b) - peso(a)).slice(0, 7); };
// faixas que completam o disco: saem da semente do disco, sem ocupar o save
const recheio = (d, G = B.G) => { const n = 8 - (d.f || []).length, r = rng(d.k ^ 0x77), out = [], g = d.g || 'mpb', pool = []; for (const k of ['vida', 'festa', 'comida', 'cidade', 'infancia', 'boleto', 'tempo']) (k === 'tempo' && d.j ? [] : ML.T[k]).forEach((q, i) => { if (!(q[3] || {}).n) pool.push(k + i); }); (ML.TG[g] || []).forEach((_, i) => pool.push('g:' + g + i)); if (g === 'infantil') { pool.length = 0; ML.T.infantil.forEach((q, i) => { if (!(q[3] || {}).n) pool.push('infantil' + i); }); } const ja = new Set((d.f || []).map(u => (acha(u, G) || {}).i)); for (let i = 0; i < n && pool.length; i++) { const id = pool.splice(Math.floor(r() * pool.length), 1)[0]; if (ja.has(id)) { i--; continue; } out.push({ i: id, k: (d.k + i * 7717) >>> 0, g, y: d.y, l: d.y, e: d.e, o: d.o, v: d.v, C: d.C, eu: d.eu, r: 1 }); } return out; };
const faixas = (d, G = B.G) => (d.f || []).map(u => acha(u, G)).filter(Boolean).concat(recheio(d, G));
MU.faixas = faixas;
const rascunhoDisco = G => { const m = M(G), f = faixasNovas(G), b = forma(G), nd = nomeDisco(G, f), x = f.find(q => tit(q) === nd) || f[0], par = b && b.t === 'dupla' && gente(G)[0]; return { t: nd, y: G.year, g: m.genre, f: f.map(q => q.u), c: x ? letra(x).c : B.pick(['C', 'D', 'J', 'R']), as: x ? letra(x).as : 'gen', e: afina(), o: b && b.t === 'banda' ? 1 : undefined, v: par ? par.p.g : undefined, C: G.city, j: G.me.age < 40 ? 1 : undefined }; };
const PRONTO = d => ({ k: semente(), st: hash(d.t + d.y) % 9 });
// disco que nasce fora do estúdio de sempre (js/sys/longas_fases.js): só com as faixas que ninguém conhece
MU.discoLonge = (t, q) => { const G = B.G, m = M(G); if (!m) return null; const s = S(G), d = rascunhoDisco(G); Object.assign(d, PRONTO(d), { t, f: [], q }); for (const k in d) if (d[k] === undefined) delete d[k]; m.albums++; s.d.push(d); if (s.d.length > MAX_D) s.d.splice(0, 1); return d; };
const gravaDisco = o => {
  const G = B.G, m = M(G); const cheio = B.bigFull(); if (cheio) return cheio;
  if (B.used('album') >= 1) return { t: 'Um álbum por ano já é muito trabalho.', icon: '⏳' };
  if (!m.label && !B.pay(B.price(25000))) return { t: 'Sem dinheiro para o estúdio.', icon: '💸', c: 'bad' };
  B.limit('album', 1); B.bigUse(); const s = S(G); let d = o; if (!d) { d = rascunhoDisco(G); Object.assign(d, PRONTO(d)); }
  const f = (d.f || []).map(u => acha(u, G)).filter(Boolean); for (const x of f) if (!x.l) { grava(G, x); x.l = G.year; x.q = qFinal(m, x.q); }
  const media = f.length ? f.reduce((a, x) => a + x.q, 0) / f.length : SP.talent() + 3, q = qFinal(m, media * 0.6 + SP.talent() * 0.4 + B.rand(-8, 10)); m.albums++; m.rel = G.year;
  const r = lancaCalc(G, m, q, true); d.q = q; for (const k in d) if (d[k] === undefined) delete d[k]; s.d.push(d); if (s.d.length > MAX_D) s.d.splice(s.d.slice(0, -1).reduce((z, y, i, a) => ((y.h ? 100 : 0) + (y.q || 0) < (a[z].h ? 100 : 0) + (a[z].q || 0) ? i : z), 0), 1);
  let out; const puxa = f.slice().sort((a, b) => b.q - a.q)[0];
  if (r.flop) out = fp('flopd', [`O álbum “${d.t}” foi um fracasso. Sobrou caixa. Sua sala tem uma mesa nova, feita delas.`, `“${d.t}” foi um fracasso. Um crítico deu uma estrela, e a estrela era para a capa.`, `“${d.t}” foi um fracasso. Vendeu bem numa cidade só, por engano.`]);
  else if (r.hit && !r.tiny) { m.hits++; m.hitYear = G.year; d.h = 1; if (puxa) { puxa.h = 1; naParada(G, puxa, m, 1, r.gain); if (!s.p) s.p = { u: puxa.u, v: [] }; } B.fame(6); out = `O álbum “${d.t}” estourou${puxa ? `, puxado por “${tit(puxa)}”` : ''}! ${plusF(r.gain)}!`; if (m.hits <= 5 || r.gain >= r.base0 * 0.1) B.memory(`Lançou o álbum “${d.t}”`, '💿'); }
  else { out = r.tiny ? `Você lançou o álbum “${d.t}”. Tocou, mas ${poucoTxt(m, r.gain)}` : `${fp('okd', [`Você lançou o álbum “${d.t}”.`, `Saiu o álbum “${d.t}”. Oito faixas e um agradecimento ao padeiro.`, `Saiu o álbum “${d.t}”. Teve gente que ouviu na ordem.`, `Saiu o álbum “${d.t}”. Um vizinho comprou seis para dar de Natal.`, `“${d.t}” está na rua. A faixa cinco é a que ninguém entende e todo mundo defende.`, `Saiu o álbum “${d.t}”. A capa é uma foto sua de costas, e a sua família reclamou.`, `Saiu o álbum “${d.t}”. Na última faixa dá para ouvir alguém perguntar se já pode ir embora.`, `Saiu o álbum “${d.t}”. Um casal brigou por causa da ordem das músicas e te escreveu, cada um do seu lado.`, `“${d.t}” chegou às lojas numa terça. Na quarta, um motorista já cantava a segunda faixa com a letra da terceira.`, `Saiu o álbum “${d.t}”. A crítica usou a palavra “maduro” duas vezes, e você foi olhar no espelho.`, `Saiu o álbum “${d.t}”, com quarenta e um segundos de silêncio no meio. Foi o trecho mais comentado.`])} ${plusF(r.gain)}.`; if (puxa && !puxa.f) naParada(G, puxa, m, 0, r.gain); if (m.albums === 1) B.memory(`Lançou o primeiro álbum, “${d.t}”`, '💿'); }
  const paid = paga(G, m, r, true); if (paid > 100) out += ` Rendeu ${B.fmt(paid)}.`; B.stat('hap', q > 60 ? 6 : 0); tensa(4, G);
  const fx = faixas(d, G), x0 = fx[0]; nota(out, { k: 'alb', n: d.t, h: d.h ? 1 : 0, v: paid > 100 ? paid : 0, ab: m.hits > 3 ? 1 : 0 });
  return { t: out, html: `<div class="mu-gr">${capaDisco(d)}</div><p>${esc(out)}</p>${x0 ? MU.toca({ key: 'd' + d.k + '_0', spec: spec(x0), t: tit(x0), s: `Faixa 1 de ${fx.length}` }) : ''}`, icon: '💿', c: r.hit ? 'good big' : q >= 60 ? 'good' : r.flop ? 'bad' : '', confetti: !!d.h, keep: true };
};

// =====================================================================
// 7) PALCO
// =====================================================================
const LUG = [
  { f: 0, c: [25, 90], n: ['no Bar do Seu Nestor', 'na pizzaria da esquina', 'no fundo de uma lanchonete', 'no aniversário de um cunhado que não é seu', 'numa praça, ao lado do carrinho de pipoca', 'na inauguração de uma ótica'] },
  { f: 600, c: [120, 900], n: ['numa casa de shows com um banheiro só', 'na festa da cidade, antes do sorteio da moto', 'num clube, entre o bingo e o baile', 'na calourada da faculdade', 'numa feira de tratores', 'num casamento em que os noivos não se falavam', 'na quermesse, entre a pescaria e o bingo', 'numa festa de firma, antes do sorteio da TV'] },
  { f: 20000, c: [1200, 9000], n: ['num teatro com cadeira que range', 'numa casa de shows com camarim e fruta', 'num ginásio que ainda cheirava a vôlei', 'num rodeio, depois do touro mais famoso', 'num festival, às três da tarde, no sol', 'num clube com lustre e regulamento', 'num navio que não saiu do porto', 'numa expofeira, ao lado do trator campeão', 'no estacionamento de um shopping', 'num ginásio de escola com o placar ligado', 'na festa do milho, depois do discurso', 'num cinema antigo que ainda vende drops', 'numa concha acústica com eco de sobra', 'num pátio de fábrica, na troca de turno', 'na beira de uma represa, com o som virado para os peixes', 'num mercado municipal, depois que a peixaria fechou', 'no aniversário de trezentos anos de uma cidade', 'num circo de lona nova', 'numa vinícola, com a plateia sentada em barril'] },
  { f: 1e6, c: [15000, 80000], n: ['numa arena com o seu nome no telão', 'num estádio, do lado de dentro da grade desta vez', 'no palco principal do maior festival do país', 'numa praia que sumiu debaixo de gente', 'num estádio com o gramado coberto de plástico', 'na virada do ano, às onze e cinquenta', 'num sambódromo emprestado', 'numa arena com elevador só para você', 'num hipódromo, com os cavalos de folga', 'num aeroporto desativado, na pista dois', 'num parque que precisou fechar as ruas em volta', 'num estádio que esgotou em nove minutos', 'num autódromo, entre uma corrida e outra', 'numa ilha que precisou de mais balsas'] }
];
// rodeio e sambódromo ficam no Brasil
const SOBR = /sambódromo|rodeio|expofeira|milho|quermesse|bingo/, lugar = (G, L) => { const ix = L.n.map((_, i) => i).filter(i => (G.country || 'BR') === 'BR' || !SOBR.test(L.n[i])); return L.n[B.fresco ? B.fresco('mu_lug' + L.f, ix) : B.pick(ix)]; };
const verso = (G, x) => { const v = letra(x).v; return `${v[2]}, ${v[3].charAt(0).toLowerCase() + v[3].slice(1)}`; };
const jogaShow = async (o = {}) => { const M3 = B.m3; const op = Object.assign({ title: '🎤 Show!', sub: 'Toque no tempo da música.' }, o); if (M3 && M3.play) return M3.play(B.used('mu_jg') % 2 ? 'timing' : 'rhythm', Object.assign({ rounds: 3, speed: 1.3, diff: 1, dur: 15000 }, op)); return { q: await B.mini.timing(Object.assign({ rounds: 3, speed: 1.3 }, op)) }; };
// quanto custa ver você: sobe com a fama, sem degrau
const ingresso = f => Math.round(B.clamp(20 * Math.pow(Math.max(1, (f || 0) / 5000), 0.6), 20, 250));
SP.show = async () => {
  const G = B.G, m = M(G); if (!m) return null; const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('show', 2)) return { t: 'Sua voz precisa descansar.', icon: '🤐' };
  B.bigUse(); const s = S(G), b = forma(G), song = MU.famosa(G);
  // o dia em que ninguém foi (uma vez na vida, no começo)
  if ((m.fans || 0) < 700 && !s.x.nin && B.chance(0.45)) {
    s.x.nin = G.year; B.skill('canto', 4); B.stat('hap', -2); B.memory('Fez um show para ninguém. Fez inteiro.', '🪑');
    const t = `A casa ficou vazia. Você cantou as nove músicas mesmo assim, para o dono do bar e o cunhado dele. No fim, o dono bateu palma e disse: "volta terça". Cachê: meia calabresa, meia mussarela.`; return { t, icon: '🪑', keep: true };
  }
  const jg = await jogaShow(song ? { sub: `Abre com “${tit(song)}”. Toque no tempo da música.` } : {}); B.limit('mu_jg', 99); const r = jg.q, L = LUG.filter(l => m.fans >= l.f).slice(-1)[0], onde = lugar(G, L);
  const crowd = Math.round(B.clamp(Math.max(L.c[0] * B.randf(0.8, 1.6), m.fans * B.randf(0.02, 0.13)), L.c[0], L.c[1] * B.randf(0.72, 1))), ticket = ingresso(m.fans), share = B.clamp(0.6 - 0.32 * Math.log10(Math.max(1, crowd / 2000)), 0.1, 0.6);
  const pizza = m.fans < 600 && B.chance(0.5), pay = pizza ? 0 : SP.starEarn(Math.round(B.price(crowd * ticket * (0.4 + r * 0.3) * share) * PARTE(b))); SP.addFans(m, crowd * r * 0.3 + (m.fans < 600 ? 6 + r * 12 : 0)); empurra(m.fans); B.stat('hap', 4 + r * 2); tensa(r === 0 ? 5 : -1, G);
  const cache = pizza ? ` Cachê: ${fp('pizza', ['uma pizza grande e o direito de voltar', 'duas pizzas, uma delas de borda', 'pizza, refrigerante e um cupom', 'a conta do seu próprio jantar'])}.` : ` Cachê: ${B.fmt(pay)}.`;
  // o dia em que cantaram junto
  if (r >= 1 && song && m.fans >= 3000 && !s.x.coro) {
    s.x.coro = G.year; B.stat('hap', 10); B.memory(`O público cantou “${tit(song)}” sem você`, '🙌'); const t = `Você parou de cantar “${tit(song)}” no terceiro verso, por falta de ar. ${B.cap(B.num(crowd))} pessoas continuaram: “${verso(G, song)}”. Você só segurou o microfone.${cache}`;
    return { t, html: `<p>${esc(t)}</p>${sobre(song)}`, icon: '🙌', c: 'good big', keep: true };
  }
  if (m.fans > 1e6 && s.x.nin && !s.x.dono) { s.x.dono = G.year; B.stat('hap', 8); B.memory('O dono do bar vazio foi ver o show no estádio', '🍕'); return { t: `Show para ${B.num(crowd)} pessoas ${onde}. Na primeira fila, o dono daquele bar em que ninguém foi. Levou uma pizza. Meia calabresa, meia mussarela.${cache}`, icon: '🍕', c: 'good big', keep: true }; }
  const np = `${B.num(crowd)} pessoas ${onde}`, tx = (LGm().palco && LGm().palco(G, np, r, crowd)) || (r >= 2 ? fp('sh2', [`Show impecável para ${np}. Pediram bis, e depois pediram o bis de novo.`, `${np}. Ninguém filmou. É o maior elogio que existe.`, `Show para ${np}. O vendedor de água esqueceu de vender.`, `Show para ${np}. Um casal reatou na quarta música e brigou no bis.`, `${np}, e as da última fila cantaram mais alto.`, `Show para ${np}. No silêncio antes da última, alguém gritou "eu te amo". Era para você. Você conferiu.`, `Show para ${np}. Acabou a água, acabou a cerveja, e ninguém foi embora.`, `Show para ${np}. O segurança chorou olhando para o outro lado.`, `Show para ${np}. A última música durou onze minutos porque ninguém deixou acabar.`, `Show para ${np}. Um menino dormiu no colo do pai e acordou no refrão, cantando.`, `Show para ${np}. Um vizinho ligou para reclamar e pediu para deixar a ligação aberta.`, `Show para ${np}. Você esqueceu a letra e nem deu tempo de perceber: já tinham cantado.`])
    : r === 1 ? fp('sh1', [`Show para ${np}. Você entrou um compasso antes e fingiu que era arranjo.`, `Show para ${np}. Você desafinou no refrão, e o refrão perdoou.`, `Show morno para ${np}. Aplaudiram com uma mão. A outra segurava o copo.`, `Show para ${np}. A corda arrebentou e você contou uma piada. A piada foi melhor que o solo.`, `Show para ${np}. Choveu de lado. Metade dançou, metade procurou marquise.`, `Show para ${np}. Você errou o nome da cidade no "boa noite". Perdoaram na quinta música.`, `Show para ${np}. A festa ao lado estava mais alta. Você entrou no ritmo dela.`, `Show para ${np}. Pediram uma música que não é sua. Três vezes. Na terceira, você cantou.`, `Show para ${np}. Uma mariposa entrou no holofote e dividiu a atenção.`, `Show para ${np}. O telão travou na sua careta por duas músicas.`, `Show para ${np}. Alguém gritou "toca a outra". Não disse qual.`, `Show para ${np}. A passagem de som tinha sido melhor. Quem viu, viu.`])
      : fp('sh0', [`Show desastroso ${onde}. O som falhou e você esqueceu a segunda estrofe. Cantou a primeira de novo, com convicção.`, `Show ${onde}. O microfone deu choque e você mudou de estilo sem querer.`, `Show ${onde}. Você caiu do palco no refrão, e o vídeo tem mais acesso que a música.`, `Show ${onde}. Metade do público achou que era a passagem de som.`, `Show ${onde}. Sua calça rasgou na segunda música. Você cantou as outras quinze de frente.`, `Show ${onde}. Você cumprimentou a cidade errada, a padroeira errada e um prefeito que já tinha saído.`, `Show ${onde}. A voz foi embora na terceira música. Você ficou, por educação.`, `Show ${onde}. A fumaça de palco saiu toda de uma vez. Você cantou para uma nuvem.`, `Show ${onde}. O telão mostrou a letra de outra música. Você acompanhou o telão.`, `Show ${onde}. Alguém jogou um buquê no palco. Acertou.`, `Show ${onde}. O gerador morreu no refrão. Você terminou à luz de isqueiro, e o isqueiro era seu.`, `Show ${onde}. A banda de abertura demorou tanto que o público foi embora achando que era você.`, `Show ${onde}. Um cachorro subiu no palco e recebeu mais palmas. Fez por merecer.`, `Show ${onde}. O afinador estava errado, e a banda inteira afinou por ele.`, `Show ${onde}. Você contou “um, dois, três”, e cada músico entendeu uma música.`, `Show ${onde}. Pediram bis de uma pausa sua para beber água.`, `Show ${onde}. O cenário caiu em câmera lenta. Você segurou uma ponta e cantou com a outra mão.`, `Show ${onde}. O microfone captou uma corrida de táxi. O público quis saber se a passageira chegou.`]));
  nota(tx + cache, { k: 'sho', p: r ? crowd : 0, l: onde, v: pay });
  return { t: tx + cache, icon: '🎤', c: r >= 2 ? 'good' : r === 0 ? 'bad' : '', keep: true };
};
SP.clip = () => {
  const G = B.G, m = M(G); if (!m) return null; const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('clip', 1)) return { t: 'Um clipe por ano.', icon: '📹' }; if (!B.pay(B.price(40000))) return { t: 'Sem dinheiro para o clipe.', icon: '💸', c: 'bad' };
  B.bigUse(); const x = lancadas(G).sort((a, b) => b.l - a.l || peso(b) - peso(a))[0], T = x ? `de “${tit(x)}”` : '', base0 = m.fans || 0, g = SP.addFans(m, Math.sqrt(base0) * B.randf(15, 90) + B.rand(1000, 8000)); empurra(m.fans); tensa(2, G);
  const onde = fp('clip', ['foi gravado numa mansão alugada por quatro horas', 'tem um carro emprestado, um drone e uma tia no fundo', 'foi gravado na laje, com vento de ventilador', 'tem a participação de um cachorro que não estava no roteiro', 'tem uma cena na chuva. Era o vizinho com a mangueira', 'foi filmado de trás para frente. Ninguém sabe por quê', 'custou o dobro por causa de um cavalo que não apareceu', 'foi gravado numa rodoviária de verdade. Três ônibus partiram com figurante dentro', 'tem quarenta bailarinos e um eletricista que entrou na coreografia', 'tem uma cena de bolo. O bolo foi trocado seis vezes, por fome', 'se passa em 1970, com um relógio digital na parede', 'foi gravado num plano só, até alguém espirrar']);
  const cl = t => nota(t.replace('  ', ' '), { k: 'cli', n: x ? tit(x) : '' });
  return pouco(g, base0) ? { t: cl(`O clipe ${T} ${onde}. Ficou lindo, mas ${poucoTxt(m, g)}`), icon: '📹' } : { t: cl(`O clipe ${T} ${onde}. ${plusF(g)}.`), icon: '📹', c: 'good' };
};
// ---------- turnê: três decisões e a conta no fim ----------
const cap = B.cap;
MU.turne = () => {
  const G = B.G, m = M(G); if (!m) return null; if (B.sys.futebol && B.sys.futebol.machucado && B.sys.futebol.machucado(G)) return { t: 'A lesão do futebol ainda não deixou. O médico olhou o mapa da turnê, contou as cidades e guardou a caneta.', icon: '🩼' }; const cheio = B.bigFull(); if (cheio) return cheio; if (!B.limit('mu_tour', 1)) return { t: 'Uma turnê por ano. O ônibus também precisa de férias.', icon: '🚐' };
  B.bigUse(); const b = forma(G), song = MU.famosa(G), T = { pay: 1, fans: 1, hea: 0, tn: 0, hap: 4, tx: [] }, gs = gente(G), um = gs.length ? B.pick(gs).p.first : 'o técnico de som';
  const fim = () => {
    const n = B.rand(6, 11) + (m.fans > 1e6 ? 6 : 0), cr = Math.round(B.clamp(m.fans * B.randf(0.03, 0.08), 900, 45000)), tk = ingresso(m.fans), sh = B.clamp(0.55 - 0.32 * Math.log10(Math.max(1, cr / 2000)), 0.1, 0.55), pay = SP.starEarn(Math.round(B.price(cr * tk * sh * 1.45 * T.pay) * PARTE(b))), g = SP.addFans(m, cr * n * 0.12 * T.fans); empurra(m.fans); B.stat('hap', T.hap); if (T.hea) B.stat('hea', T.hea); tensa(T.tn, G); const s = S(G); s.x.tour = (s.x.tour || 0) + 1; if (s.x.tour === 1) B.memory(`Primeira turnê: ${n} cidades`, '🚐');
    const ul = LGm().ultima && LGm().ultima(G), tt = nota(`${ul ? ul.t(n) : `Turnê de ${n} cidades.`} ${T.tx.slice(0, ul ? 1 : 3).join(' ')} ${plusF(g) ? plusF(g) + ' e ' : ''}${B.fmt(pay)} no bolso.`, { k: 'tur', n, v: pay });
    return { t: tt, icon: '🚐', c: 'good', title: ul ? ul.n : 'Fim da estrada' };
  };
  const IMP = [
    { x: `Meia-noite, e o ônibus parou no meio do nada. A próxima cidade já está na fila.`, a: ['Tocar no acostamento', () => { T.fans += 0.5; T.hap += 4; T.tx.push('O show que ficou na história foi no acostamento, com farol de caminhão.'); }], b: ['Alugar um carro', () => { T.pay -= 0.12; T.tx.push(`${b ? 'Vocês chegaram' : 'Você chegou'} num carro de pamonha, a tempo.`); }] },
    { x: `Sua voz sumiu na véspera. Restou um fio, e o fio é grave.`, a: ['Cantar assim mesmo', () => { T.hea -= 4; T.fans += 0.35; T.tx.push('A voz rouca virou charme. A garganta não achou graça.'); }], b: ['Pedir para a plateia cantar', () => { T.fans += 0.2; T.hap += 3; T.tx.push('Numa cidade, a plateia fez o show inteiro e você regeu.'); }] },
    { x: `Numa cidade pequena, o prefeito quer subir no palco e cantar com você. Ele trouxe o próprio microfone.`, a: ['Deixar', () => { T.fans += 0.15; T.hap += 2; T.tx.push('O prefeito cantou melhor do que devia. Quase não desceu.'); }], b: ['Desligar o microfone dele', () => { T.fans += 0.35; T.tx.push('O prefeito cantou três minutos sem som e saiu ovacionado.'); }] },
    { x: `O hotel perdeu a reserva. Sobrou a casa da presidente do seu fã-clube.`, a: ['Dormir lá', () => { T.hap += 4; T.fans += 0.25; T.tx.push('Na casa do fã-clube tinha bolo, altar e uma foto sua que você não lembra de ter tirado.'); }], b: ['Dormir no ônibus', () => { T.hea -= 3; T.tn += 5; T.tx.push('Três noites no ônibus. O pescoço de todos aponta para a esquerda.'); }] },
    { x: `Alguém trocou as malas no aeroporto. A sua tem doze fantasias de abacaxi.`, a: ['Usar', () => { T.fans += 0.6; T.hap += 3; T.tx.push('O show do abacaxi passou de cidade em cidade antes de você.'); }], b: ['Tocar de pijama', () => { T.fans += 0.3; T.tx.push(b ? 'Vocês tocaram de pijama e venderam pijama na saída.' : 'Você tocou de pijama e vendeu pijama na saída.'); }] },
    { x: `Choveu tanto que tem sapo no palco. O público não saiu do lugar.`, a: ['Tocar com os sapos', () => { T.fans += 0.5; T.hap += 4; T.tx.push('Um sapo ficou no tom. O vídeo dele passou do seu.'); }], b: ['Levar o show para um lugar coberto', () => { T.pay -= 0.05; T.fans += 0.15; T.tx.push('Um dos shows foi dentro de um supermercado. Corredor sete, acústica boa.'); }] },
    { x: `Dois fãs querem se casar no meio do show. O padre já está no camarim, comendo a sua fruta.`, a: ['Casar os dois no palco', () => { T.hap += 4; T.fans += 0.35; T.tx.push('Você casou dois fãs entre a sexta e a sétima música.'); }], b: ['Dedicar uma música e seguir', () => { T.fans += 0.15; T.tx.push('Dois fãs se casaram no estacionamento, com o seu show de fundo.'); }] },
    { x: `Um menino de oito anos pediu para tocar com você. Trouxe uma lata e duas colheres.`, a: ['Chamar para o palco', () => { T.hap += 3; T.fans += 0.4; T.tx.push('Um menino com uma lata roubou o show e devolveu no final.'); }], b: ['Dar a primeira fila', () => { T.hap += 2; T.fans += 0.15; T.tx.push('O menino da lata tocou da primeira fila. Dava para ouvir.'); }] },
    { x: `Faltou luz na cidade inteira, cinco minutos antes de começar.`, a: ['Cantar no escuro', () => { T.hap += 5; T.fans += 0.35; T.tx.push('Numa noite sem luz, você cantou no escuro e ninguém soube onde acabava o palco.'); }], b: ['Esperar a luz', () => { T.pay -= 0.04; T.fans += 0.1; T.tx.push('Numa cidade a luz só voltou às duas da manhã. O público também.'); }] },
    { x: `A rádio da cidade anunciou outro artista. Tem muita gente com a camiseta errada.`, a: ['Cantar uma do outro', () => { T.fans += 0.45; T.tx.push('Você cantou uma música do outro para a plateia errada. Saíram com a camiseta certa.'); }], b: ['Fingir costume', () => { T.fans += 0.15; T.hap -= 1; T.tx.push('Numa cidade esperavam outra pessoa. Foram embora com você na cabeça.'); }] }
  ], curta = LGm().turneCurta && LGm().turneCurta(G), vez = (S(G).x.tour || 0) % 3;
  // imprevisto não acontece duas vezes na mesma vida: quando acabam, a estrada vai direto para a conta
  const imp = (curta && vez === 0) || ((G.wtx && G.wtx.mu_imp) || []).length >= IMP.length ? null : IMP[B.freshPick('mu_imp', IMP.map((_, i) => i))];
  const p3 = imp && { icon: '🚐', title: 'Turnê: no meio da estrada', text: imp.x, choices: [imp.a, imp.b].map(([t, f]) => ({ t, fx: () => { f(); return fim(); } })) };
  const p2 = { icon: '📋', title: 'Turnê: o repertório', text: song ? (G.year - song.l < 3 ? fp('tu2n', [`${cap(um)} quer “${tit(song)}” só no fim. O público vai pedir na segunda.`, `“${tit(song)}” ainda não cansou ninguém. ${cap(um)} quer aproveitar.`, `No ensaio, “${tit(song)}” saiu diferente do disco. Ninguém sabe qual das duas está certa.`, `${cap(um)} acha que “${tit(song)}” pede um coro de crianças. Só há orçamento para uma.`, `“${tit(song)}” é nova e já tem gente cantando errado. ${cap(um)} acha que errado ficou melhor.`, `${cap(um)} escreveu a lista num guardanapo. “${tit(song)}” aparece no começo, no fim e numa mancha.`, `Fizeram uma enquete. 91% querem “${tit(song)}”. Os outros 9% querem duas vezes.`]) : fp('tu2', [`${cap(um)} quer fechar a lista. O público quer “${tit(song)}”. Você já cantou essa umas quatrocentas vezes.`, `${cap(um)} propôs tocar “${tit(song)}” mais devagar. Você também não aguenta mais a versão rápida.`, `“${tit(song)}” não estava na lista. Descobriram porque o iluminador começou a chorar.`, `Você tentou lembrar como era a vida antes de “${tit(song)}”. ${cap(um)} perguntou se ela entra antes ou depois do intervalo.`, `Um fã mandou a lista pronta, com horário. “${tit(song)}” está em terceiro, às 21h14.`, `Ensaio geral. “${tit(song)}” saiu no automático: você cantou pensando no almoço.`, `Fizeram uma enquete. 91% querem “${tit(song)}”. Os outros 9% querem duas vezes.`, `${cap(um)} escreveu a lista num guardanapo. “${tit(song)}” aparece no começo, no fim e numa mancha.`])) : `${cap(um)} quer fechar a lista. O público ainda não sabe o que quer.`, choices: [
    { t: song ? `Abrir e fechar com “${tit(song)}”` : 'Só as mais animadas', fx: () => { T.pay += 0.12; T.hap -= 1; T.tx.push(song ? fp('tr1', ['Você cantou a mesma duas vezes por noite. Na segunda, sorriu de verdade.', 'Abriu e fechou com a mesma. Ninguém reclamou, e o porteiro decorou.', 'A de sempre abriu, a de sempre fechou. No meio, você foi feliz.']) : 'As cadeiras sobraram.'); return { nolog: true, t: 'Fechado.', next: p3 }; } },
    { t: 'Só música nova', fx: () => { T.pay -= 0.12; T.hap += 3; T.fans += 0.2; T.tx.push(fp('tr2', ['Metade do público foi comprar pastel nas novas. A outra metade é sua para sempre.', 'Ouviram as novas de braço cruzado. Na última cidade, descruzaram.', 'Nas novas, dava para ouvir o gelo no copo.'])); return { nolog: true, t: 'Coragem.', next: p3 }; } },
    { t: 'Deixar a plateia escolher na hora', fx: () => { T.fans += 0.3; T.tx.push(fp('tr3', ['Pediram três músicas que não são suas. Uma você sabia.', 'Numa cidade, a plateia escolheu o hino do município. Você cantou olhando para a letra no telão do prefeito.', 'A plateia escolheu tudo ao contrário. Funcionou melhor.'])); return { nolog: true, t: 'Seja o que Deus quiser.', next: p3 }; } }] };
  // quem já rodou muito responde uma pergunta só: cada ano, uma das três
  if (curta && !p3 && vez) { T.tx.push(fp('tu_s', ['Num dos hotéis, o seu travesseiro já estava separado.', 'Em duas cidades, você cantou com o casaco do segurança.', 'Na última, ninguém queria desmontar o palco.', 'O motorista fez o caminho sem olhar placa.', 'Um dos camarins era uma sala de aula, com a lição ainda no quadro.'])); return fim(); }
  if (curta) { const so = vez ? p3 : p2; if (!vez) so.choices.forEach(c => { const f0 = c.fx; c.fx = () => { f0(); return fim(); }; }); B.popup(so); return null; }
  B.popup({ icon: '🚐', title: 'Turnê: como ir', text: fp('tu1', [`${cap(um)} abriu o mapa na mesa. São muitas cidades e uma coluna só.`, `${cap(um)} marcou as cidades com grãos de feijão. Um caiu no mar. Vai ter show na ilha.`, `A rota saiu: sobe, desce, sobe de novo. ${cap(um)} perguntou se alguém olhou o mapa antes de vender ingresso.`, `Muitas cidades querem você. Uma é engano, mas já pagou.`, `${cap(um)} fez uma planilha com horário para dormir. Todo mundo riu, inclusive ${um}.`]), choices: [
    { t: 'De ônibus, todo mundo junto', fx: () => { T.tn += b ? B.pick([-6, 8]) : 0; T.tx.push(b ? fp('tb1', ['No ônibus, cabia todo mundo e nenhuma opinião.', 'O ônibus tinha uma tomada só. Houve conversas difíceis.', 'Alguém aprendeu gaita no ônibus.']) : fp('tb2', ['No ônibus, você virou parente do motorista.', 'No ônibus, você decorou a nuca do motorista.', 'No ônibus, você ganhou no dominó de todo mundo, menos do motorista.'])); return { nolog: true, t: 'Ônibus, então.', next: p2 }; } },
    { t: 'De avião, com fruta no camarim', fx: () => { T.pay -= 0.18; T.hea += 2; T.hap += 2; T.tx.push(fp('tb3', ['Teve avião e fruta cortada em cubo.', 'Teve avião. Você dormiu em cima de três estados.', 'Teve avião, e uma mala sua conheceu cidades que você não conheceu.'])); return { nolog: true, t: 'Fruta em cubo, então.', next: p2 }; } },
    { t: 'Na van de um primo', fx: () => { T.pay += 0.1; T.hea -= 3; T.fans += 0.15; T.tx.push(fp('tb4', ['A van do primo morreu duas vezes. O primo, quase.', 'A van do primo perdeu uma porta em movimento. Ninguém sentiu falta.', 'O primo só ouve uma música na van. Não é sua.'])); return { nolog: true, t: 'O primo já ligou o motor.', next: p2 }; } }] });
  return null;
};

// =====================================================================
// 8) AS TELAS
// =====================================================================
const volta = n => { for (let i = 0; i < n; i++) if (UI().back) UI().back(); };
const nota1 = t => ({ note: t });
const deCasaM = g => { // pai, mãe ou avós já viveram de música
  const h = B.deCasa ? B.deCasa('mu') : null; if (!h) return ''; const st = h.st ? `“${h.st}”` : `“${h.n}”`, G1 = SP.GENRES.find(x => x[0] === h.gr), L = [
    `O nome ${st} ainda está riscado na parede do camarim, com a letra ${h.da}.`,
    `Você levou a palheta ${h.da}. Ela tem a marca de um dente que você conhece.`,
    `No primeiro cartaz escreveram “${h.fi} de ${h.n}” maior que o seu nome.`,
    `O técnico de som trabalhou com ${h.q}. Passou o ensaio inteiro contando histórias e não ligou o seu microfone.`
  ]; if (h.gr !== g && G1) L.push(`${h.Q} cantava ${G1[1]}. A família chamou a sua escolha de fase.`);
  return ' ' + B.freshPick('mu_decasa', L);
};
const recomeca = (G, g) => { // quem largou e voltou não começa do zero: o público lembra (um pouco)
  const s = S0(G), q = s && s.q; const m = G.career.music = { genre: g, fans: B.rand(10, 80), singles: 0, albums: 0, hits: 0, label: null, awards: 0, rel: 0 };
  if (q) { Object.assign(m, { singles: q.singles || 0, albums: q.albums || 0, hits: q.hits || 0, awards: q.awards || 0, fans: Math.max(m.fans, Math.round((q.fans || 0) * Math.max(0.08, Math.pow(0.9, G.year - q.y)) * 0.6)) }); delete s.q; }
  return !!q;
};
const largar = G => { const m = M(G); if (!m) return; const s = S(G); s.q = { y: G.year, fans: m.fans, hits: m.hits, singles: m.singles, albums: m.albums, awards: m.awards, stage: m.stage, genre: m.genre }; if (s.b && s.b.on) { s.b.on = 0; s.b.fy = G.year; s.b.n = m.stage; } G.career.music = null; MU.para(); };
MU.largar = largar;
const topoM = (G, m) => { const g = SP.genOf(m.genre), b = forma(G), gs = turma(G, G.year).slice(0, 4), n = lancadas(G).length; return `<div class="mu-top"><div class="mu-tav n${gs.length}">${gs.map(p => `<span>${B.avatar(p)}</span>`).join('')}</div><h4>${esc(palco(G))}</h4><p>${g[2]} ${esc(g[1])} · ${B.short(m.fans)} fãs${m.hits ? ` · 🔥 ${pl(m.hits, 'hit', 'hits')}` : ''}${m.awards ? ' · 🏆 ' + m.awards : ''}</p><p class="mu-t2">${m.label ? esc(m.label) : 'independente'} · ${pl(m.singles, 'single', 'singles')}, ${pl(m.albums, 'álbum', 'álbuns')}${b && b.tn >= 55 ? ' · clima tenso nos bastidores' : ''}</p></div>${n ? (x => MU.toca({ key: 's' + x.u, spec: spec(x), t: tit(x), s: x.l === G.year ? 'Acabou de sair' : 'Sua última música', capa: capaDe(x, true), ir: x.u }))(lancadas(G).sort((a, b) => b.l - a.l || b.u - a.u)[0]) : ''}`; };
const escolherForma = (G, m) => {
  const D = { t: 'Uma dupla', sub: 'Dois nomes, um cachê, meia razão', fx: () => ({ t: formar(G, 'dupla'), c: 'good' }) }, Bn = { t: 'Uma banda', sub: 'Quatro pessoas, uma van', fx: () => ({ t: formar(G, 'banda'), c: 'good' }) }, So = { t: 'Só eu', sub: 'E o ventilador do ensaio', fx: () => ({ t: formar(G, 'solo') }) };
  return { icon: '🎤', title: 'Quem sobe no palco?', text: 'Dá para mudar de ideia depois. A banda também.', choices: m.genre === 'sertanejo' ? [D, So, Bn] : ['rock', 'pagode', 'axe', 'forro'].includes(m.genre) ? [Bn, So, D] : [So, D, Bn], valid: () => !!M() };
};
const view0 = SP.viewMusic;
SP.viewMusic = () => {
  const G = B.G, m = M(G), a = G.me.age;
  if (!m && a < JOVEM) { const v = view0(); if (v && v.items && temAcervo(G)) v.items.push(itemOuvir(G)); return v; }
  if (m && m.kid) return SP.viewKidMusic();
  if (!m) { const s = S0(G), q = s && s.q; return { title: 'Carreira musical', items: [nota1(q ? `O público ainda pergunta por ${esc(q.stage || 'você')}. Escolha o estilo da volta.` : 'Escolha seu estilo. Você vai compor sobre a própria vida, gravar e ouvir o resultado. Canto e instrumento se treinam em Ações → Hobbies.'), temAcervo(G) ? itemOuvir(G) : null, ...SP.GENRES.map(g => ({ icon: g[2], t: g[1], hot: !!q && q.genre === g[0], s: q && q.genre === g[0] ? 'O seu estilo de sempre' : undefined, fn: () => UI().act(() => { if (M()) return null; const v = recomeca(G, g[0]), mm = M(); if (v && q.stage) { mm.stage = q.stage; return { t: `${mm.stage} está de volta. ${B.short(mm.fans)} fãs ainda tinham a camiseta.`, icon: g[2], c: 'good' }; } SP.stageName(g[0]); B.popup(escolherForma(G, mm)); return { t: `Você começou sua carreira ${['mpb', 'eletronica'].includes(g[0]) ? 'na' : 'no'} ${g[1]}. Falta só o público.${deCasaM(g[0])}`, icon: g[2], c: 'good' }; }) }))] }; }
  MU.legado(G); const b = forma(G), s = S(G), gv = gaveta(G), lot = !m.kid && m.fans < 1e6 && SP.agendaFull(G, 'music');
  return {
    title: 'Sua música', top: topoM(G, m),
    items: [
      lot ? nota1('🗓️ Agenda lotada: sua música não passa de 1 milhão de fãs enquanto você tiver outras duas carreiras de tempo integral.') : null,
      { icon: '✍️', t: 'Compor uma música', s: s.s.length ? 'Sobre a sua vida, do jeito que ela anda' : 'Sua vida vira letra, e a letra toca', hot: B.used('mu_comp') < 1, go: true, fn: () => UI().push(MU.viewCaderno) },
      { icon: '🎵', t: 'Lançar um single', s: gv.length ? `${pl(gv.length, 'música pronta', 'músicas prontas')} na gaveta` : 'Até 2 por ano. Sem nada na gaveta, sai na inspiração', go: gv.length > 0, fn: gv.length ? () => UI().push(MU.viewGaveta) : () => UI().act(() => SP.release(false)) },
      { icon: '💿', t: 'Gravar um álbum', s: m.label ? 'A gravadora paga o estúdio' : B.fmt(B.price(25000)) + ' de estúdio', go: true, fn: () => (B.used('album') >= 1 || B.bigFull() || (!m.label && G.money < B.price(25000)) ? UI().act(() => SP.release(true)) : UI().push(MU.viewCapa(rascunhoDisco(G)))) },
      { icon: '🎤', t: 'Fazer um show', s: m.fans < 600 ? 'Pagamento em pizza é pagamento' : 'Até 2 por ano · minijogo', fn: () => UI().act(SP.show) },
      m.fans > 20000 ? { icon: '🚐', t: (z => (z ? (z.k ? `Sair com “${z.n}”` : 'Anunciar a última turnê') : 'Sair em turnê'))(LGm().ultima && LGm().ultima(G)), s: LGm().ultima && LGm().ultima(G) ? (LGm().ultima(G).k ? 'Desta vez é, com certeza' : 'Com lágrima e camiseta') : LGm().turneCurta && LGm().turneCurta(G) ? 'Uma decisão e uma coluna' : 'Três decisões e uma coluna', fn: () => UI().act(MU.turne) } : null,
      { icon: '📹', t: 'Gravar videoclipe', s: B.fmt(B.price(40000)), fn: () => UI().act(SP.clip) },
      { tiles: [
        { icon: '🎧', t: 'Minhas músicas', s: s.s.length ? pl(s.s.length, 'música', 'músicas') : 'Nenhuma ainda', fn: () => UI().push(MU.viewAcervo) },
        { icon: '🏆', t: 'As 10 da Boba', s: (p => (p ? `Você está em ${p}º` : 'A parada do ano'))(MU.parada(G.year).findIndex(z => z.x) + 1), fn: () => UI().push(MU.viewParada) },
        { icon: b && b.t === 'dupla' ? '👯' : '🎸', t: b ? (b.t === 'dupla' ? 'A dupla' : 'A banda') : 'Dupla ou banda', s: b ? (b.tn >= 70 ? 'Ninguém se olha' : b.tn >= 40 ? 'Clima morno' : 'Em paz, por enquanto') : 'Dividir o palco', fn: () => UI().push(MU.viewBanda) },
        { icon: '🗝️', t: 'Bastidores', s: 'Ensaio, contrato e nome', fn: () => UI().push(MU.viewBastidor) }] }
    ]
  };
};
const kid0 = SP.viewKidMusic;
SP.viewKidMusic = () => { const G = B.G, v = kid0(); MU.legado(G); if (v && v.items) { v.items.forEach(it => { if (it && it.t === 'Largar a música') it.fn = () => UI().act(sairMusica); }); if (temAcervo(G)) v.items.splice(-1, 0, itemOuvir(G)); if (G.me.age >= JOVEM) SP.GENRES.forEach(g => { const it = v.items.find(z => z && z.t === g[1]); if (it && !it._mu) { const f0 = it.fn; it._mu = 1; it.fn = async () => { await f0(); const m = M(); if (m && !m.kid && !forma() && !(S(G).b)) { B.popup(escolherForma(G, m)); } }; } }); } return v; };
const temAcervo = G => { const s = S0(G); return !!(s && ((s.s && s.s.length) || (s.d && s.d.length) || s.fam)); };
const itemOuvir = G => { const s = S0(G), n = (s.s || []).length, d = (s.d || []).length; return { icon: '🎧', t: n || d ? 'Minhas músicas' : 'O disco da família', s: n ? `${pl(n, 'música guardada', 'músicas guardadas')}, com ▶` : d ? pl(d, 'disco', 'discos') : `${s.fam.n}, ${s.fam.y0 || 'há muito tempo'}`, go: true, fn: () => UI().push(n || d ? MU.viewAcervo : MU.viewFam) }; };
// ---------- o caderno ----------
const COMP_MAX = 6;
let com = null; // parceria escolhida na tela
const parceiros = G => { const o = [{ n: '', t: 'Sozinh' + B.o() }]; for (const z of gente(G)) o.push({ n: '', t: z.p.first, s: `${z.q.f}, ${EGO[z.q.e]}`, p: z.p, wb: Math.round((z.p.bond || 50) / 22) - (z.q.e >= 4 ? 1 : 0), eu: 1 }); const am = B.npcs(['melhoramigo', 'amigo']).filter(p => !o.some(q => q.p === p) && !p.away && p.age >= 12).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0]; if (am && o.length < 3) o.push({ t: am.first, s: 'Não toca nada, mas tem opinião', p: am, wb: B.rand(-2, 4) }); const s = S0(G); for (const id in (s && s.r) || {}) if (s.r[id] >= 40 && o.length < 5) { const c = carreira(id, G.year, G); if (c && c.on) o.push({ t: c.n, s: 'Parceria das boas', art: id, wb: 8, nome: c.n }); } return o; };
const nova = (G, o, c, fora) => { const w = com || {}; return cria(G, Object.assign({}, o, { c, wb: w.wb || 0, w: w.art ? w.nome : '' }), fora); };
const escreve = (o, c) => { const G = B.G; if (!B.limit('mu_comp', COMP_MAX)) { UI().act(() => ({ t: 'O caderno deste ano acabou. A gráfica da inspiração reabre em janeiro.', icon: '📓' })); return; } const x = nova(G, o, c, []); if (com && com.p) { B.bond(com.p, 3); if (com.eu) tensa(-3, G); } B.stat('hap', 1); UI().push(MU.viewLetra(x, o, c)); };
MU.viewCaderno = () => {
  const G = B.G, L = MU.assuntos(G).sort((a, b) => b.f - a.f), n = B.used('mu_comp'); com = null;
  if (n >= COMP_MAX) return { title: 'O caderno', items: [nota1('Seis letras num ano. O caderno pediu descanso e o lápis pediu demissão. Ano que vem tem mais.')] };
  const it = o => { const q = ML.AS[o.as], tem = resta(G, o) > 0; return { icon: q[0], t: q[1], s: tem ? o.sub : 'Você já disse tudo. Por enquanto', go: tem, dis: !tem, fn: () => UI().push(MU.viewClima(o)) }; }, a = L.filter(o => o.id || o.f >= 5).slice(0, 8), b = L.filter(o => !a.includes(o));
  return { title: 'Sobre o quê?', items: [{ icon: '✨', t: 'Deixar a inspiração vir', s: 'Você senta e vê o que sai', hot: true, fn: () => { const o = inspira(G); escreve(o, ''); } }, a.length ? { h: 'O que anda na sua cabeça' } : null, ...a.map(it), b.length ? { h: 'O que sempre rende' } : null, ...b.map(it)] };
};
MU.viewClima = o => () => {
  const G = B.G, q = ML.AS[o.as], P = parceiros(G), eh = p => (com ? com.t === p.t : !p.p && !p.art);
  return { title: q[1], items: [...(P.length > 1 ? [{ h: 'Com quem?' }].concat(P.map(p => ({ icon: p.p ? undefined : p.art ? '🎙️' : '🙋', av: p.p, t: p.t, s: p.s, r: eh(p) ? '✓' : '', cls: 'slim', fn: () => { com = p.p || p.art ? p : null; UI().refresh(); } }))) : []), { h: 'Que tipo de música?' }, { tiles: Object.keys(ML.CLIMA).filter(c => resta(G, Object.assign({}, o, { c })) > 0).map(c => ({ icon: ML.CLIMA[c][0], t: ML.CLIMA[c][1], fn: () => escreve(o, c) })) }] };
};
MU.viewLetra = (x0, o, c) => {
  let x = x0, v = 0; const fora = [x0.i]; let ft = forcaTxt(x0.q), foi = false;
  return () => {
    const G = B.G, m = M(G); if (foi) return null;
    const sair = () => { foi = true; volta(c ? 3 : 2); };
    return { title: 'Saiu isto', top: `${sobre(Object.assign({}, x, { e: afina(), u: 0, m: G.me.age < 13 ? 1 : 0 }), { s: linhaM(x), semCapa: 1 })}<p class="mu-fz"><span aria-label="${ESTRELA(x.q)} de 5 estrelas">${estr(x.q)}</span> ${esc(ft)}</p>`, items: [
      m && !m.kid && !G.prison && !(G.space && G.space.away) ? { icon: '🎵', t: 'Lançar como single', s: B.used('single') >= 2 ? 'Já foram dois este ano' : 'Vai para a rua como está', dis: B.used('single') >= 2, hot: true, fn: () => { sair(); UI().act(() => SP.release(false, x)); } } : null,
      { icon: '🗄️', t: 'Guardar na gaveta', s: 'Para um single ou um disco depois', fn: () => { if (!x.u) guarda(G, x); sair(); UI().act(() => ({ t: `“${tit(x)}” foi para a gaveta.`, icon: '🗄️', toast: true, nolog: true, keep: true })); } },
      v < 4 && resta(G, o, fora) > 0 ? { icon: '📄', t: 'Virar a página', s: 'Outra letra, mesmo assunto', fn: () => { v++; const q0 = x.q; x = nova(G, o, c, fora); x.q = B.clamp(Math.round((x.q + q0) / 2 + B.rand(-6, 5))); fora.push(x.i); ft = forcaTxt(x.q); UI().refresh(); } } : null,
      { icon: '✏️', t: 'Trocar o título', s: tit(x), fn: async () => { const n = await UI().ask('O título', 'Como a música se chama?', tit(x), { max: 34 }); if (n) { x.t = String(n).replace(/[<>]/g, '').slice(0, 34); UI().refresh(); } } }
    ] };
  };
};
MU.viewGaveta = () => {
  const G = B.G, gv = gaveta(G).sort((a, b) => b.q - a.q); if (!gv.length) return null;
  return { title: 'Qual vai para a rua?', items: [nota1('Ouça antes de escolher. Depois que sai, não volta.'), ...gv.flatMap(x => [{ html: MU.toca({ key: 's' + x.u, spec: spec(Object.assign({}, x, { e: afina() })), t: tit(x), s: `${estr(x.q)} · ${linhaM(x)}`, ir: x.u }) }, { icon: '🎵', t: `Lançar “${tit(x)}”`, cls: 'slim', fn: () => { volta(1); UI().act(() => SP.release(false, x)); } }])] };
};
MU.viewCapa = d0 => {
  const G = B.G, k0 = semente(), b = forma(G), pool = B.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].concat(b ? [9, 9, 9] : [])), st = [...new Set(pool)].slice(0, 3); let foi = false;
  return () => {
    if (foi) return null; const f = faixas(Object.assign({}, d0, { k: k0 }), G), op = st.map(q => Object.assign({}, d0, { k: k0, st: q }));
    return { title: 'Escolha a capa', top: `<p class="note">Três fotógrafos, três ideias. Toque na capa que vai para a loja e o disco sai.</p><div class="mu-cps">${op.map((d, i) => `<button type="button" data-mu-c="${i}" aria-label="Capa ${i + 1}: ${MU.ESTILOS[d.st]}">${capaDisco(d)}<small>${MU.ESTILOS[d.st]}</small></button>`).join('')}</div>`, items: [
      { icon: '✏️', t: d0.t, s: 'Trocar o nome do disco', fn: async () => { const n = await UI().ask('O nome do disco', 'O que vai escrito na capa?', d0.t, { max: 30 }); if (n) { d0.t = String(n).replace(/[<>]/g, '').slice(0, 30); UI().refresh(); } } },
      { h: 'As faixas' }, { html: `<ol class="mu-fx">${f.map(x => `<li>${esc(tit(x))}</li>`).join('')}</ol>` }], mount: el => { el.querySelectorAll('[data-mu-c]').forEach(q => q.addEventListener('click', () => { if (foi) return; B.sfx('tap'); foi = true; const d = op[+q.dataset.muC]; volta(1); UI().act(() => SP.release(true, d)); })); } };
  };
};
MU.viewAcervo = () => {
  const G = B.G, s = S(G), ln = lancadas(G).sort((a, b) => b.l - a.l || b.u - a.u), gv = gaveta(G).sort((a, b) => b.u - a.u), row = x => ({ html: MU.toca({ key: 's' + x.u, spec: spec(x), t: tit(x), s: `${x.l || 'Na gaveta'}${x.h ? ' · 🔥 hit' : ''}${x.p ? ` · ${x.p}º lugar` : ''}${x.h && x.p ? '' : ' · ' + ML.CLIMA[letra(x).c][1].toLowerCase()}`, capa: capaDe(x, true), ir: x.u }) });
  return { title: 'Minhas músicas', items: [
    s.d.length ? { h: 'Discos', r: String(s.d.length) } : null, s.d.length ? { html: `<div class="mu-ds">${s.d.slice().reverse().map((d, i) => `<button type="button" data-mu-d="${s.d.length - 1 - i}" aria-label="Disco ${esc(d.t)}, ${d.y}">${capaDisco(d)}<small>${d.y}</small></button>`).join('')}</div>` } : null,
    ln.length ? { h: 'Na rua', r: String(ln.length) } : null, ...ln.map(row), gv.length ? { h: 'Na gaveta', r: String(gv.length) } : null, ...gv.map(row), s.fam ? { icon: '📦', t: 'O disco da família', s: s.fam.n, go: true, fn: () => UI().push(MU.viewFam) } : null, !s.s.length && !s.d.length && !s.fam ? { empty: 'O caderno está em branco. O mundo ainda não sabe o que está perdendo.' } : null],
  mount: el => el.querySelectorAll('[data-mu-d]').forEach(q => q.addEventListener('click', () => { B.sfx('tap'); const d = s.d[+q.dataset.muD]; if (d) UI().push(MU.viewDisco(d)); })) };
};
MU.viewDisco = d => () => { const G = B.G, f = faixas(d, G); return { title: d.t, top: `<div class="mu-gr">${capaDisco(d)}</div><p class="note" style="text-align:center">${d.y}${d.h ? ' · 🔥 estourou' : ''} · ${esc(palco(G))}</p>`, items: f.map((x, i) => ({ html: MU.toca({ key: 'd' + d.k + '_' + i, spec: spec(x), t: `${i + 1}. ${tit(x)}`, s: x.h ? 'O hit' : ML.CLIMA[letra(x).c][1], ir: x.r ? 0 : x.u }) })) }; };
// ---------- uma música ----------
const VERS = {
  elev: ['🛗', 'No elevador', 'Vibrafone, bossa e um quarto andar que não chega'], casa: ['💒', 'No casamento', 'Harpa e violino. Alguém chorou no buffet'], toque: ['📱', 'Toque de celular', 'Toca no ônibus, e quatro pessoas olham para o bolso'], gas: ['🚚', 'No caminhão do gás', 'Seis e quarenta da manhã, todo sábado'], karao: ['🎙️', 'No karaokê', 'Teclado de churrascaria, nota 68'], velo: ['⛪', 'No velório', 'Órgão, bem devagar. Ninguém reconheceu até o refrão'], jingle: ['🥪', 'No comercial de presunto', 'Fatia fininha, letra grossa'], regrav: ['🎚️', 'A regravação', 'Outro sotaque, a mesma dor'], sample: ['🛸', 'O sample', 'Picotaram você. Ficou bom']
};
const JING = [['Presunto que derrete na boca', 'Fininho que nem papel', 'Sua fome acordou louca?', 'Tem fatia na Boa Mel'], ['Abre o pão, chama a galera', 'Boa Mel chegou na mesa', 'Quem espera, desespera', 'Presunto é que é beleza'], ['Tem dois lados o seu pão', 'E um presunto no meio', 'Boa Mel, a tradição', 'De lanche que veio e veio']];
const specV = (x, ver) => { const sp = spec(x, ver === 'regrav' ? '' : ver); if (ver === 'jingle') sp.v = JING[x.k % JING.length]; if (ver === 'regrav') { const o = ['pop', 'forro', 'rock', 'mpb', 'brega', 'pagode', 'eletronica', 'funk'].filter(g => g !== x.g); sp.g = o[x.k % o.length]; sp.voz = { g: x.k % 2 ? 'f' : 'm', n: 88 }; sp.voz2 = undefined; } return sp; };
const vozTxt = x => (x.m ? 'Gravada com a sua voz de criança.' : x.e < 22 ? 'Gravada sem correção de afinação. Dá para notar.' : x.e < 45 ? 'Sua voz passeia perto da nota e às vezes cumprimenta.' : x.e < 70 ? 'Voz firme, com um tropeço que os fãs defendem.' : 'Gravada de primeira. O técnico guardou a fita.');
MU.viewMusica = u => {
  const G = B.G, x = acha(u, G); if (!x) return null; const s = S(G), L = letra(x), ps = s.p && s.p.u === u ? s.p.v || [] : (x.vs || []), dc = s.d.find(d => (d.f || []).includes(u)), fatos = [x.l ? `Saiu em ${x.l}` : 'Ainda na gaveta', x.p ? `${x.p}º lugar n'As 10 da Boba` : '', dc ? `faixa do disco “${dc.t}”` : '', x.w ? `com ${x.w}` : ''].filter(Boolean).join(' · ');
  return { title: tit(x), top: `<div class="mu-gr">${capaDe(x)}</div>${sobre(x, { semCapa: 1 })}<p class="mu-fz"><span aria-label="${ESTRELA(x.q)} de 5 estrelas">${estr(x.q)}</span> ${esc(fatos)}. ${x.l ? esc(vozTxt(x)) : ''}</p>`, items: [
    !x.l && M(G) && !M(G).kid && !G.prison && !(G.space && G.space.away) ? { icon: '🎵', t: 'Lançar como single', dis: B.used('single') >= 2, fn: () => UI().act(() => SP.release(false, x)) } : null,
    !x.l ? { icon: '🗑️', t: 'Jogar fora', s: 'A gaveta agradece', fn: () => { s.s = s.s.filter(y => y !== x); s.z = (s.z || []).concat(x.i).slice(-40); volta(1); UI().act(() => ({ t: `“${tit(x)}” virou bolinha de papel.`, icon: '🗑️', toast: true, nolog: true, keep: true })); } } : null,
    ps.length ? { h: s.p && s.p.u === u ? 'Ela persegue você' : 'Por aí', r: s.p && s.p.u === u ? `${ps.filter(z => VERS[z]).length} de 7` : '' } : null, ...ps.filter(z => VERS[z]).map(v => ({ html: MU.toca({ key: 'v' + u + v, spec: specV(x, v), t: `${VERS[v][0]} ${VERS[v][1]}`, s: VERS[v][2] }) })),
    x.l && G.me.age >= 60 && G.year - x.l >= 15 ? { h: 'Voz e violão, hoje' } : null, x.l && G.me.age >= 60 && G.year - x.l >= 15 ? { html: MU.toca({ key: 'a' + u, spec: Object.assign(spec(x, 'acus'), { voz: { g: G.me.g, n: Math.min(90, afina() + 8) }, voz2: undefined }), t: tit(x), s: `Do jeito que você canta aos ${G.me.age}` }) } : null] };
};
// ---------- a parada ----------
MU.viewParada = () => {
  const G = B.G, L = MU.parada(G.year, G), eu = L.some(z => z.x);
  return { title: 'As 10 da Boba', top: `<p class="note">${eu ? 'O país inteiro está ouvindo isto. Você está no meio.' : 'O que toca no país em ' + G.year + '. Falta uma sua.'}</p>`, items: L.map((z, i) => ({ html: `<div class="mu-pr${z.x ? ' eu' : ''}"><i>${i + 1}</i>${z.x ? MU.toca({ key: 's' + z.x.u, spec: spec(z.x), t: z.t, s: z.n, ir: z.x.u }) : `<div class="mu-ar">${MU.toca({ key: 'p' + G.year + z.c.id, spec: spec(z.w), t: z.t, s: z.n, sl: 1 })}<button type="button" class="mu-vq" data-mu-a="${z.c.id}" aria-label="Ver ${esc(z.n)}">›</button></div>`}</div>` })), mount: el => el.querySelectorAll('[data-mu-a]').forEach(q => q.addEventListener('click', () => { B.sfx('tap'); UI().push(MU.viewArtista(q.dataset.muA)); })) };
};
MU.viewArtista = id => () => {
  const G = B.G, c = carreira(id, G.year, G); if (!c) return null; const p = pgA(c), m = M(G), v = rel(id, 0, G), w = obra(c, G.year), g = SP.genOf(c.g), pode = m && !m.kid && G.me.age >= 14;
  return { title: c.n, top: `<div class="prof"><div class="pa" style="font-size:46px">${g[2]}</div><div><h4>${esc(c.n)}</h4><p>${esc(g[1])} · na estrada desde ${c.ini}</p><p>${REL(v)}</p></div></div><p class="note">${esc(c.bio(p))}${G.year > c.auge + 4 ? ` ${p('Viveu', 'Viveu', 'Viveram')} o auge em ${c.auge} e não ${p('superou', 'superou', 'superaram')}.` : ''}</p>${MU.toca({ key: 'p' + G.year + id, spec: spec(w), t: tit(w), s: `A de ${G.year}`, sl: 1 })}`, items: pode ? [
    { icon: '🎙️', t: 'Chamar para um feat', s: m.fans < 2000 ? 'Ainda não sabem quem você é' : 'Uma por ano', dis: m.fans < 2000, fn: () => UI().act(() => feat(G, m, c, p)) },
    { icon: '💐', t: 'Mandar flores no camarim', s: B.fmt(P$(180)), fn: () => UI().act(() => { if (!B.limit('mu_flor', 1)) return { t: 'Uma flor por ano. Senão vira cobrança.', icon: '💐' }; if (!B.pay(P$(180))) return { t: 'Faltou dinheiro até para a flor.', icon: '💸' }; rel(id, B.rand(10, 20)); return { t: fp('flor', [`${c.n} ${p('agradeceu', 'agradeceu', 'agradeceram')} e ${p('perguntou', 'perguntou', 'perguntaram')} quem você era. Com carinho.`, `${c.n} ${p('postou', 'postou', 'postaram')} a flor sem marcar você. Já é um começo.`, `A flor chegou antes do show e saiu no palco. Alguém achou que era cenário.`]), icon: '💐', keep: true }; }) },
    { icon: '📌', t: 'Alfinetar numa entrevista', s: 'O país adora', fn: () => UI().act(() => { if (!B.limit('mu_alf', 1)) return { t: 'Uma alfinetada por ano. Duas é campanha.', icon: '📌' }; rel(id, -B.rand(20, 35)); const g0 = SP.addFans(m, Math.sqrt(m.fans || 0) * B.randf(4, 18)); B.stat('karma', -2); return { t: fp('alf', [`Perguntaram de ${c.n}. Você disse: "gosto muito dos primeiros dez segundos".`, `Você disse que ${c.n} ${p('canta', 'canta', 'cantam')} "com muita coragem". Coragem virou assunto do ano.`, `Você elogiou a roupa de ${c.n}. Só a roupa. Três vezes.`]) + (g0 >= 1 ? ` ${plusF(g0)}.` : ''), icon: '📌', keep: true }; }) }] : [] };
};
const feat = (G, m, c, p) => {
  if (!B.limit('mu_feat', 1)) return { t: 'Um feat por ano. O segundo já é condomínio.', icon: '🎙️' };
  const v = rel(c.id, 0, G), ch = B.clamp(0.25 + v / 120 + Math.log10(Math.max(10, m.fans)) * 0.07 - c.pop * 0.25, 0.08, 0.92);
  if (!B.chance(ch)) { rel(c.id, 2); return { t: fp('nfeat', [`O empresário de ${c.n} respondeu com um "vamos marcar". Você conhece esse "vamos marcar".`, `${c.n} ${p('leu', 'leu', 'leram')}, ${p('reagiu', 'reagiu', 'reagiram')} com um coração e ${p('sumiu', 'sumiu', 'sumiram')}.`, `${c.n} só ${p('grava', 'grava', 'gravam')} em ano par.`]), icon: '🎙️', keep: true }; }
  rel(c.id, 25); const x = cria(G, inspira(G)); x.w = c.n; x.v = c.sx === 'f' ? 'f' : 'm'; x.q = B.clamp(x.q + 8); guarda(G, x); B.fame(1); return { t: `${c.n} topou. Vocês escreveram “${tit(x)}” numa cozinha, às três da tarde. Está na gaveta, pronta para sair.`, html: `<p>${esc(`${c.n} topou. Vocês escreveram “${tit(x)}” numa cozinha, às três da tarde. Está na gaveta, pronta para sair.`)}</p>${sobre(Object.assign({}, x, { e: afina() }))}`, icon: '🎙️', c: 'good', keep: true };
};
// convite que chega sozinho (o evento 'Feat!' de js/events/extra.js usa estas duas)
MU.convite = (G = B.G) => { const m = M(G), L = todosArt(G.year, G).filter(c => c.on && c.pop > 0.3 && c.n !== palco(G)), r = (S0(G) || {}).r || {}; if (!m || m.kid || !L.length) return null; const am = L.filter(c => r[c.id] > 10), pr = L.filter(c => c.g === m.genre); return B.pick(am.length ? am : pr.length && B.chance(0.5) ? pr : L); };
MU.gravaFeat = (c, G = B.G) => { const x = cria(G, inspira(G)); x.w = c.n; x.v = c.sx === 'f' ? 'f' : 'm'; x.q = B.clamp(x.q + 12); guarda(G, x); grava(G, x); x.l = G.year; rel(c.id, 30); naParada(G, x, M(G), 0, 60000); return tit(x); };
// ---------- a banda ----------
MU.viewBanda = () => {
  const G = B.G, m = M(G), s = S(G), b = forma(G); if (!m) return null;
  if (!b) { const v = s.b && s.b.m && G.year - (s.b.fy || 0) >= 8 ? s.b.m.map(q => B.npc(q.id)).filter(vivo) : []; return { title: 'Dupla ou banda', items: [nota1('Quem sobe junto divide o cachê, a van e a culpa. Em troca, o público cresce um pouco mais rápido e você tem com quem brigar.'), v.length ? { icon: '📞', t: `Ligar para ${v.map(p => p.first).join(', ')}`, s: `${s.b.n || 'A formação antiga'}, ${G.year - s.b.fy} anos depois`, hot: true, fn: () => UI().act(() => reunir(G)) } : null, { icon: '👯', t: 'Formar uma dupla', s: 'Dois nomes, um cachê', fn: () => UI().act(() => ({ t: formar(G, 'dupla'), icon: '👯', c: 'good' })) }, { icon: '🎸', t: 'Montar uma banda', s: 'Quatro pessoas, uma van', fn: () => UI().act(() => ({ t: formar(G, 'banda'), icon: '🎸', c: 'good' })) }] }; }
  return { title: b.t === 'dupla' ? 'A dupla' : 'A banda', items: [nota1(`${esc(m.stage || '')}, desde ${b.y}. ${b.tn >= 70 ? 'O ensaio é em silêncio.' : b.tn >= 40 ? 'Tem gente contando quantas vezes aparece na foto.' : 'Ninguém brigou hoje.'}`), ...gente(G, b).map(z => ({ av: z.p, t: `${z.p.first} · ${z.q.f}`, s: `${EGO[z.q.e]}; ${JEITO[z.q.j](z.p)}`, meter: { v: z.p.bond || 0 }, go: true, fn: () => UI().push(B.sys.people && B.sys.people.viewPerson ? () => B.sys.people.viewPerson(z.p.id) : MU.viewBanda) })),
    { icon: '🍖', t: 'Pagar um churrasco', s: `${B.fmt(P$(350))} · acalma os ânimos`, fn: () => UI().act(() => { if (!B.limit('mu_chur', 1)) return { t: 'Um churrasco por ano. O segundo vira reunião.', icon: '🍖' }; if (!B.pay(P$(350))) return { t: 'Sem dinheiro nem para o carvão.', icon: '💸' }; tensa(-22, G); gente(G, b).forEach(z => B.bond(z.p, B.rand(3, 7))); const z = B.pick(gente(G, b)); return { t: fp('chur', [`Churrasco ${b.t === 'dupla' ? 'da dupla' : 'da banda'}. Ninguém falou de música até a sobremesa. Aí falaram, e foi bom.`, `${z.p.first} queimou a linguiça e pediu desculpa por uma coisa de dois anos atrás.`, `Vocês cantaram uma música que não é de vocês, em volta do carvão. Foi o melhor ensaio do ano.`]), icon: '🍖', c: 'good', keep: true }; }) },
    b.t === 'banda' ? { icon: '🔁', t: 'Trocar alguém', s: 'Alguém sempre acha que é outra pessoa', go: true, fn: () => UI().push(() => ({ title: 'Quem sai?', items: gente(G, b).map(z => ({ av: z.p, t: z.p.first, s: z.q.f, fn: async () => { volta(1); await UI().act(() => { const nv = troca(G, z.q); return { t: `${z.p.first} saiu e levou o amplificador, que era de todo mundo. Entrou ${nv.p.first}, que ${JEITO[nv.q.j](nv.p)}.`, icon: '🔁' }; }); } })) })) } : null,
    { icon: '🚶', t: 'Seguir carreira solo', s: 'O nome fica, as pessoas não', fn: () => UI().act(async () => { if (!await UI().confirm(b.t === 'dupla' ? 'Desfazer a dupla?' : 'Acabar com a banda?', 'O público escolhe um lado. Às vezes, nenhum.', 'Acabar', 'Cancelar')) return null; return { t: acaba(G), icon: '🚶' }; }) }] };
};
const troca = (G, q) => { const b = forma(G), i = b.m.indexOf(q), old = B.npc(q.id); if (old) B.bond(old, -B.rand(12, 25)); const nv = novoInt(G, q.f, [], b.m.map(z => z.j)); b.m[i] = nv; b.tn = Math.max(0, (b.tn || 0) - 25); return { q: nv, p: B.npc(nv.id) }; };
const acaba = G => { const s = S(G), b = s.b, m = M(G), gs = gente(G, b), n = m ? m.stage : ''; b.on = 0; b.fy = G.year; b.n = n; gs.forEach(z => B.bond(z.p, -B.rand(5, 18))); if (m) { m.fans = Math.round(m.fans * 0.8); const ex = `${B.me().first}, ex-${n}`; m.stage = b.t === 'dupla' || !n || ex.length > 26 ? `${B.me().first} ${B.me().last}` : ex; } B.memory(`Fim ${b.t === 'dupla' ? 'da dupla' : 'da banda'} ${n}`, '🥀'); return `${n || 'O grupo'} acabou. ${fp('acaba', ['A nota oficial falou em "novos caminhos". O caminho de todos foi para casa.', 'Dividiram os instrumentos, os cabos e um ventilador. Ninguém quis os cabos.', 'O último ensaio durou onze minutos.', 'Um fã acendeu uma vela na porta do estúdio. Era aniversário dele.'])}`; };
const reunir = (G, soUm) => {
  const s = S(G), b = s.b, m = M(G), gs = (b.m || []).map(q => ({ q, p: B.npc(q.id) })).filter(z => vivo(z.p) && !z.p.away), an = G.year - b.fy; if (!gs.length) return { t: 'O telefone tocou até cair.', icon: '📞' };
  if (!soUm && B.used('mu_reu')) return { t: 'Eles pediram um tempo para pensar. Um ano, no caso.', icon: '📞' }; if (!soUm) B.limit('mu_reu', 1);
  if (!soUm && !B.chance(0.35 + gs.reduce((a, z) => a + (z.p.bond || 0), 0) / gs.length / 130)) return { t: `${gs[0].p.first} atendeu, ouviu até o fim e disse que está fazendo cerâmica.`, icon: '📞', keep: true };
  b.on = 1; b.tn = 15; b.m = gs.map(z => z.q); b.vz = (b.vz || 0) + 1; if (m) { if (b.n) m.stage = b.n; SP.addFans(m, Math.sqrt(Math.max(100, m.fans)) * 60 + 3000); m.rel = G.year; } gs.forEach(z => B.bond(z.p, B.rand(8, 16))); B.memory(`${b.n || 'O grupo'} voltou depois de ${an} anos`, '🎸'); return { t: `${b.n || 'O grupo'} voltou depois de ${an} anos. ${gs[0].p.first} ainda ${JEITO[gs[0].q.j](gs[0].p)}.`, icon: '🎸', c: 'good big', keep: true };
};
// ---------- bastidores ----------
const CLAU = {
  nome: ['O nome artístico pertence à gravadora', 'Se você sair, seu nome fica.'], natal: ['Um disco de Natal obrigatório', 'Com sininho. O sininho está no contrato.'], presunto: ['Uso livre em campanhas de frios e embutidos', 'Ninguém sabe por que tão específico.'], metade: ['Metade dos direitos autorais, para sempre', '"Para sempre" está em negrito.'], cabelo: ['Seu cabelo não pode mudar por cinco anos', 'Há um desenho em anexo.']
};
const sairMusica = async () => { const m = M(); if (!m || !await UI().confirm('Largar a música?', m.kid ? 'Seus fãs mirins vão chorar (literalmente).' : 'As músicas continuam suas, e os direitos continuam pingando.', 'Largar', 'Cancelar')) return null; const kid = m.kid; largar(B.G); volta(1); return { t: kid ? 'Você pendurou o microfone de brinquedo.' : fp('largar', ['Você pendurou o microfone. No gancho do guarda-chuva.', 'Você largou a música. Ela disse que tudo bem.', 'Último show, sem avisar que era o último. Só você soube.']), icon: '🎤' }; };
MU.viewBastidor = () => {
  const G = B.G, m = M(G), s = S(G), k = s.k; if (!m) return null; const ex = B.trait ? 1 : 0; void ex;
  return { title: 'Bastidores', items: [
    { icon: '🎚️', t: 'Ensaiar', s: `Canto ${B.skill('canto')}. Sua voz nas gravações sai daqui`, fn: () => UI().act(() => { if (!B.limit('rehearse', 2)) return null; const q = B.skill('canto') < 60 || B.chance(0.5) ? 'canto' : ['violao', 'piano', 'bateria'].sort((a, b) => B.skill(b) - B.skill(a))[0]; B.skill(q, B.rand(3, 7)); return { t: `Você ensaiou até o vizinho decorar. ${B.SKILLS[q].name}: ${B.skill(q)}.`, icon: '🎚️', c: 'good' }; }) },
    { icon: '✏️', t: 'Mudar nome artístico', s: m.stage || '', fn: () => UI().act(async () => { const n = await UI().ask('Nome artístico', 'Como você quer ser chamad' + B.o() + '?', m.stage || ''); if (!n) return null; m.stage = n.replace(/[<>]/g, '').slice(0, 24); return { t: `Agora você é ${m.stage}!`, icon: '✨', keep: true }; }) },
    s.ro ? { icon: '🪙', t: 'Direitos autorais', s: `Pingaram ${B.fmt(s.ro)} no ano passado. Seguem pingando mesmo se você parar`, r: '' } : null,
    m.label ? { h: m.label } : null, m.label && k ? nota1(k.v ? `<b>${esc(CLAU[k.c][0])}.</b> ${esc(CLAU[k.c][1])}` : 'O contrato tem 37 páginas. Você leu a primeira e a última.') : null,
    m.label ? { icon: '📄', t: 'Sair da gravadora', s: 'Multa e um cafezinho', fn: () => UI().act(async () => { const mu = B.price(Math.round(Math.min(4e5, 8000 + m.fans * 0.25))); if (!await UI().confirm(`Sair da ${m.label}?`, `Multa de ${B.fmt(mu)}.`, 'Sair', 'Ficar', '📄')) return null; if (!B.pay(mu)) return { t: `A multa é ${B.fmt(mu)}. Seu saldo riu.`, icon: '💸' }; const l = m.label, n = m.stage; m.label = null; let t = `Você saiu da ${l}. O cafezinho estava frio.`; if (k && k.c === 'nome' && n) { m.stage = `${B.me().first} ${B.me().last}`; t = `Você saiu da ${l}. O nome “${n}” ficou, pela página 31. Agora você é ${m.stage}, como no RG.`; } delete s.k; return { t, icon: '📄' }; }) } : null,
    { icon: '🚪', t: 'Largar a música', fn: () => UI().act(sairMusica) }] };
};

// =====================================================================
// 9) O ANO DA MÚSICA
// =====================================================================
const LAB = ['Som Bobo Produções', 'Boba Records', 'Gravadora Tá Tocando', 'Selo Meia-Noite e Dez', 'Disco Voador Produções', 'Chiado Discos'];
const assina = (G, m, lab, adv, c, v) => { m.label = lab; if (adv) B.money(adv); const s = S(G); s.k = { c, y: G.year }; if (v) s.k.v = 1; B.memory('Assinou com a ' + lab, '📝'); return { t: `Você assinou com a ${lab}. ${adv ? `${B.fmt(adv)} na conta e` : 'Sem adiantamento, mas com'} uma caneta de brinde.`, c: 'good' }; };
const recusa = G => { S(G).x.rec = G.year; };
const proposta = (G, m) => {
  const lab = B.pick(LAB), adv = B.price(Math.round(m.fans * 1.5)), c = B.pickW([{ k: 'nome', w: 3 }, { k: 'natal', w: 3 }, { k: 'presunto', w: 4 }, { k: 'metade', w: 3 }, { k: 'cabelo', w: 2 }]).k, val = () => !!M() && !M().label;
  const p2 = { icon: '🔎', title: 'Página 31', text: `Cláusula em letra miúda: “${CLAU[c][0]}.” ${CLAU[c][1]}`, choices: [
    { t: 'Assinar assim mesmo', fx: () => assina(G, m, lab, adv, c, 1) },
    { t: 'Pedir para tirar', sub: 'Pode dar certo ou acabar a conversa', fx: () => { if (B.chance(0.55)) { const r = assina(G, m, lab, Math.round(adv * 0.6), 'cabelo', 0); delete S(G).k; r.t = `Riscaram a cláusula com régua e cortaram o adiantamento. Você assinou com a ${lab} por ${B.fmt(Math.round(adv * 0.6))}.`; return r; } recusa(G); return { t: `A ${lab} guardou o contrato, a caneta e o cafezinho.` }; } },
    { t: 'Ir embora', fx: () => { recusa(G); return { t: `Você deixou a ${lab} falando sozinha. Ela está acostumada.` }; } }] };
  B.popup({ icon: '📝', title: 'Proposta de gravadora', valid: val, text: B.freshPick('mu_prop', [`A ${lab} quer você. Adiantamento de ${B.fmt(adv)}, um abraço demorado e um contrato de 37 páginas. Estão sendo muito gentis.`, `Quem ligou da ${lab} sabia cantar a sua música menos conhecida. São ${B.fmt(adv)} de adiantamento e um contrato de 37 páginas, com uma lupa de brinde.`, `Na ${lab} tinha café bom, sofá baixo e ${B.fmt(adv)} de adiantamento em cima da mesa. “Leva o contrato para ler com calma”, disseram, já com a caneta na sua mão. São 37 páginas.`]), choices: [{ t: 'Assinar', sub: 'Sem ler, como todo mundo', fx: () => assina(G, m, lab, adv, c, 0) }, { t: 'Ler o contrato inteiro', fx: () => ({ nolog: true, t: 'Na página 31, você parou.', next: p2 }) }, { t: 'Continuar independente', fx: () => { recusa(G); return { t: B.freshPick('mu_rec', ['Você recusou. Arte livre, estúdio alugado.', 'Você recusou. Levaram de volta a caneta. O café, você já tinha tomado.', 'Você disse que ia pensar. Pensou no elevador, e era não.']) }; } }] });
};
const kidAno = SP.musicYear;
SP.musicYear = G => {
  const m = M(G); if (!m) return; const s = S0(G), b = forma(G);
  if (m.fans > SP.FAN_CAP) m.fans = SP.FAN_CAP;
  const parado = !!G.prison || !!(G.space && G.space.away);
  SP.starEarn(B.price((m.kid ? m.fans * 0.08 : SP.musicIncome(m.fans) * PARTE(b)) * (parado ? 0.5 : 1)));
  if (m.rel !== G.year - 1 && m.rel !== G.year) m.fans = Math.round(m.fans * (s && s.p ? 0.9 : 0.88));
  if (parado) return;
  if (m.kid && G.me.age >= 18) { B.log(`${m.stage || 'Sua carreira mirim'} se aposentou: a fase da música infantil acabou junto com a adolescência. Para voltar aos palcos, escolha um estilo em Carreira → Música.`); largar(G); return; }
  if (m.kid && G.me.age === 16) B.log(B.freshPick('mu_mirim', ['Seus fãs mirins cresceram. Já passou da hora de escolher um estilo de verdade em Carreira → Música.', 'O seu público, que dançava de fralda, agora tem espinha e opinião. Está na hora de escolher um estilo em Carreira → Música.', 'Uma fã de sempre foi ao show de braços cruzados: fez 15 anos. Escolha um estilo de verdade em Carreira → Música.', 'A música dos bichinhos já não cabe em você, nem a roupa. Escolha um estilo de verdade em Carreira → Música.']));
  if (m.kid && G.me.age === 14) B.softPop({ icon: '🎤', title: 'Hora de crescer', text: 'Você fez 14 anos! Já dá pra deixar a música infantil e escolher seu estilo. Vá em Carreira → Música quando quiser.', choices: [{ t: 'Bora!' }] });
  if (!m.kid && !m.label && m.fans > 40000 && !SP.agendaFull(G, 'music') && !(s && s.x && s.x.rec && G.year - s.x.rec < 5) && B.chance(0.4)) proposta(G, m);
  if (m.hitYear === G.year - 1 && B.chance(0.35)) { m.awards++; B.fame(5); const h = lancadas(G).find(x => x.h && x.l === G.year - 1); B.log(h ? `“${tit(h)}” ganhou o Prêmio Bobo de Música! 🏆` : 'Você ganhou o Prêmio Bobo de Música! 🏆', 'good big'); B.memory('Ganhou o Prêmio Bobo de Música', '🏆'); }
};
// direitos autorais: pouco, certo e para sempre (menos quando a gravadora ficou com a metade)
const direitos = G => { let v = 0; for (const x of lancadas(G)) { const an = G.year - x.l; if (an < 1) continue; v += (x.h ? 1500 : x.p ? 320 : x.q >= 60 ? 70 : 16) * Math.max(0.12, Math.pow(0.9, an)); } const s = S0(G), v2 = Math.min(9000, v) * (s && s.k && s.k.c === 'metade' ? 0.5 : 1); return v2 < 3 ? 0 : v2; };
const LDIR = [(v, t, c) => `Caíram ${v} de direitos autorais. “${t}” tocou numa sala de espera em ${c}.`, (v, t) => `${v} de direitos autorais. Alguém, em algum lugar, ouviu “${t}” até o fim.`, (v, t) => `“${t}” rendeu ${v} este ano. Um pouco virou café. O resto da tarde você passou lembrando.`, (v, t) => `Chegou o extrato: ${v}. “${t}” ainda trabalha mais do que muita gente.`, (v, t) => `${v} por “${t}”. Tocou numa novela, atrás de uma porta que bateu.`];
// ---------- o hit que persegue ----------
const LPER = {
  elev: [t => `Elevador do shopping, onze andares. Tocou “${t}” em versão instrumental. Uma senhora assobiou junto.`, t => `“${t}” virou música de elevador. Você desceu de escada.`],
  casa: [t => `Num casamento, a noiva entrou com “${t}” na harpa. Olharam para você. Você chorou para disfarçar.`, t => `Tocaram “${t}” num casamento em que você nem conhecia os noivos. Agora conhece.`],
  toque: [t => `“${t}” é o toque de celular do seu dentista. Tocou com a sua boca aberta.`, t => `Na sala de espera, três celulares tocaram “${t}” ao mesmo tempo. Nenhum era o seu.`],
  gas: [t => `O caminhão do gás agora passa tocando “${t}”. Sábado, 6h40.`, t => `“${t}” virou a música do caminhão do gás. O bairro inteiro sabe a hora pelo seu refrão.`],
  karao: [t => `Num karaokê, um desconhecido cantou “${t}” e tirou 97. Você, na sua vez, tirou 68.`, t => (B.astro && B.astro(B.G) ? `Alguém dedicou “${t}” para a sua mesa num karaokê e só no refrão viu quem estava sentado nela.` : `Alguém dedicou “${t}” para você num karaokê, sem saber quem você era.`)],
  velo: [t => `No velório de um conhecido, o órgão puxou “${t}”, bem devagar. Demorou até alguém reconhecer. Foi você.`, t => `“${t}” tocou num velório, a pedido do falecido. Você não sabia se agradecia.`]
};
const persegue = G => {
  const s = S0(G), p = s && s.p, x = p && acha(p.u, G); if (!x || G.year - x.l < 3 || G.prison || (G.space && G.space.away)) return; const v = p.v = p.v || [], gap = 3 + (hash(p.u + '|' + v.length + s.w) % 4); if (G.year - Math.max(x.l, p.y || 0) < gap) return;
  const fal = ['elev', 'toque', 'karao', 'gas', 'casa', 'velo'].filter(q => !v.includes(q)); if (!fal.length) return; const q = fal[0] === 'velo' || v.length > 3 ? fal[0] : B.pick(fal.filter(z => z !== 'velo'));
  p.y = G.year; v.push(q); B.log(fp('per' + q, LPER[q])(tit(x)));
};
B.on('year', G => {
  const s = S0(G); if (!s || !G.me || G.dead) return;
  enxuga(G); const v = Math.round(direitos(G) ? P$(direitos(G)) : 0); s.ro = v || undefined; if (!v) delete s.ro; else {
    if (G.me.age >= 18) SP.starEarn(v); else B.money(v);
    const m = M(G), gap = m ? 14 : 7; if (G.year - (s.lr || (lancadas(G)[0] || {}).l || G.year) >= gap && !(G.space && G.space.away)) { const f = MU.famosa(G); if (f && G.year - f.l >= 3) { s.lr = G.year; B.log(fp('dir', LDIR)(B.fmt(v), tit(f), G.city), 'good'); } }
  }
  // quem foi embora da banda (ou da vida)
  const b = s.b && s.b.on ? s.b : null;
  if (b) { for (const q of b.m.slice()) { const p = B.npc(q.id); if (vivo(p) && !(p && p.away)) continue; const nm = p ? p.first : 'Alguém'; if (b.t === 'dupla' || b.m.length === 1) { b.on = 0; b.fy = G.year; const m = M(G); b.n = m && m.stage; if (m) m.stage = `${B.me().first} ${B.me().last}`; if (m) B.log(`Sem ${nm}, você passou a cantar as duas vozes. O nome agora é só o seu.`); break; } b.m = b.m.filter(z => z !== q); if (M(G)) B.log(`${b.m.length ? 'A banda' : 'O grupo'} deixou o lugar de ${nm} vazio no palco por um ano. Depois virou regra da casa.`); } }
  if (b && b.on) { if (!M(G)) { b.on = 0; b.fy = G.year; } else if (!G.prison) { const e = b.m.reduce((a, q) => a + (q.e - 2.6), 0), am = gente(G, b).reduce((a, z) => a + ((z.p.bond || 50) - 55), 0) / Math.max(1, b.m.length); b.tn = B.clamp(Math.round((b.tn || 0) + 3 + e * 2.2 - am / 9 + B.rand(-3, 4))); } }
  persegue(G);
}, 77);

// ---------- o que acontece ----------
// texto do popup com o ▶ dentro: o setup devolve { mu: html } e o texto normal continua servindo para quem lê
const pop1 = B.popup;
B.popup = function (def) { if (def && def.ctx && typeof def.ctx.mu === 'string' && !def.html) def.html = `<p>${esc(def.text || '')}</p>${def.ctx.mu}`; return pop1.apply(this, arguments); };
const livre = G => !G.prison && !(G.space && G.space.away);
const tocaV = (x, ver, t, sx) => MU.toca({ key: 'e' + (x.u || x.k) + ver, spec: specV(x, ver), t, s: sx || VERS[ver][2], versos: ver === 'jingle' ? 1 : 0 });
const EV = (d, o) => B.ev(B.evCap(d, Object.assign({ tema: 'musica', tcd: 2 }, o)));
EV({ id: 'mu_briga', min: 14, max: 90, p: 0.3, icon: '🎸', cond: G => { const b = forma(G); return !!M(G) && livre(G) && !!b && b.t === 'banda' && (b.tn || 0) >= 28 && gente(G, b).length >= 2; },
  setup: G => { const g = B.shuffle(gente(G)), a = g[0], z = g[1], x = MU.famosa(G); return { a: a.p, z: z.p, i: fp('briga', [0, 1, 2, 3, 4, 5]), x: x ? tit(x) : '' }; }, title: 'Briga no ensaio',
  text: (G, c) => [`${c.a.first} e ${c.z.first} pararam de se falar por causa do volume. ${c.a.g === 'f' && c.z.g === 'f' ? 'Uma toca mais alto para a outra ouvir melhor que está errada' : 'Um toca mais alto para o outro ouvir melhor que está errado'}.`, `${c.a.first} descobriu que ${c.z.first} assina as entrevistas como "${pg(c.z, 'o rosto', 'a cara')} da banda".`, `${c.z.first} fez um solo de sete minutos numa música de três. ${c.a.first} foi jantar e voltou no meio.`, `A foto de divulgação saiu com ${c.a.first} cortad${pg(c.a, 'o', 'a')}. Só o cotovelo aparece. ${c.z.first} achou artístico.`, `${c.a.first} e ${c.z.first} querem decidir a ordem dos nomes no cartaz. São quatro nomes e doze páginas de argumento.`, `${c.z.first} comeu o sanduíche de ${c.a.first}. Tinha nome. Tinha data. Tinha recado.`][c.i],
  choices: [{ t: (G, c) => `Dar razão a ${c.a.first}`, fx: (G, c) => { B.bond(c.a, 8); B.bond(c.z, -10); tensa(6, G); return `${c.a.first} sorriu sem mostrar os dentes. ${c.z.first} desligou o cabo, enrolou e guardou. Devagar.`; } }, { t: (G, c) => `Dar razão a ${c.z.first}`, fx: (G, c) => { B.bond(c.z, 8); B.bond(c.a, -10); tensa(6, G); return `${c.z.first} agradeceu no microfone. O microfone estava ligado para a rua.`; } }, { t: 'Contar até quatro e tocar', fx: (G, c) => { const ok = B.chance(0.6); tensa(ok ? -14 : 4, G); return ok ? { t: `No refrão, ${c.a.g === 'f' && c.z.g === 'f' ? 'as duas' : 'os dois'} erraram a mesma nota e riram. A briga acabou no compasso seguinte.`, c: 'good' } : 'Vocês tocaram a mais triste do repertório, com raiva. Ficou excelente. Ninguém comentou.'; } }] }, { cd: 5, max: 5 });
EV({ id: 'mu_troca', min: 14, max: 80, p: 0.22, icon: '🥁', cond: G => { const b = forma(G); return !!M(G) && livre(G) && !!b && b.t === 'banda' && (b.tn || 0) >= 35 && G.year - b.y >= 2 && gente(G, b).length >= 2; },
  setup: G => { const z = gente(G).slice().sort((a, b) => (a.p.bond || 0) - b.p.bond + (b.q.e - a.q.e) * 6)[0]; return { p: z.p, q: z.q, m: fp('sai', [0, 1, 2, 3, 4]) }; }, title: (G, c) => `${c.p.first} quer sair`,
  text: (G, c) => [`${c.p.first} vai abrir uma loja de aquário. Já escolheu o nome e os peixes.`, `${c.p.first} entrou numa banda cover da sua banda. Diz que lá o clima é melhor.`, `${c.p.first} quer "respirar". Vocês sempre deixaram respirar.`, `${c.p.first} passou num concurso. Tem plano de saúde e horário de almoço.`, `${c.p.first} deixou um bilhete na estante de partitura. Está em dó menor.`][c.m],
  choices: [{ t: 'Abraçar e abrir teste', fx: (G, c) => { B.bond(c.p, 10); const b = forma(G); if (!b || !b.m.includes(c.q)) return 'A vaga se resolveu sozinha.'; const n = novoInt(G, c.q.f, [], b.m.map(z => z.j)), i = b.m.indexOf(c.q); b.m[i] = n; b.tn = Math.max(0, b.tn - 20); const p = B.npc(n.id); return { t: `Dezenove pessoas no teste, cinco com o próprio instrumento. Entrou ${p.first}, que ${JEITO[n.j](p)}.`, c: 'good' }; } }, { t: 'Pedir para ficar', fx: (G, c) => { const b = forma(G); if (B.chance(0.35 + (c.p.bond || 0) / 200)) { tensa(-12, G); B.bond(c.p, 6); return { t: `${c.p.first} ficou. Ninguém tocou no assunto e todo mundo tocou melhor.`, c: 'good' }; } if (b && b.m.includes(c.q)) { const r = troca(G, c.q); return `${c.p.first} foi assim mesmo. Entrou ${r.p.first}, que ${JEITO[r.q.j](r.p)}.`; } return `${c.p.first} foi assim mesmo.`; } }] }, { cd: 8, max: 3 });
EV({ id: 'mu_fim', min: 15, max: 90, p: 0.45, icon: '🥀', cond: G => { const b = forma(G); return !!M(G) && livre(G) && !!b && (b.tn || 0) >= 78 && G.year - b.y >= 3 && gente(G, b).length >= 1; },
  setup: G => { const b = forma(G), z = gente(G).slice().sort((a, c) => c.q.e - a.q.e)[0], x = MU.famosa(G); return { p: z.p, d: b.t === 'dupla', n: M(G).stage || 'o grupo', x: x ? tit(x) : '' }; }, dx: 'O fim da banda', title: 'Dois camarins',
  text: (G, c) => c.d ? `${c.p.first} pediu um camarim separado. Depois um hotel separado. Hoje pediu um show separado.` : `A banda pediu quatro camarins. O lugar só tem um banheiro. ${c.p.first} já deu entrevista usando o verbo no passado.`,
  choices: [{ t: 'Acabar em paz', fx: G => ({ t: acaba(G) }) }, { t: (G, c) => (c.x ? `Tocar “${c.x}” uma última vez` : 'Um último show'), fx: G => { gente(G).forEach(z => B.bond(z.p, 12)); const v = SP.starEarn(P$(Math.min(4e5, 3000 + (M(G).fans || 0) * 0.3))); B.stat('hap', 3); return { t: `O último show rendeu ${B.fmt(v)} e um abraço coletivo que durou mais que o bis. ${acaba(G)}`, c: 'good' }; } }, { t: 'Segurar mais um ano', fx: G => { if (B.chance(0.55)) { tensa(-30, G); return { t: 'Vocês combinaram de não falar de dinheiro, de volume nem do primo de ninguém. Funcionou.', c: 'good' }; } return { t: `Durou até a passagem de som. ${acaba(G)}`, c: 'bad' }; } }] }, { cd: 4, max: 3 });
EV({ id: 'mu_volta', min: 30, max: 92, p: 0.3, icon: '📞', cond: G => { const s = S0(G), b = s && s.b; return !!b && !b.on && !b.rv && b.fy && G.year - b.fy >= 14 && livre(G) && G.country === (b.ct || G.country) && b.m.some(q => { const p = B.npc(q.id); return vivo(p) && !p.away; }) && lancadas(G).length > 0; },
  setup: G => { const s = S0(G), b = s.b, v = b.m.map(q => B.npc(q.id)).filter(p => vivo(p) && !p.away), x = MU.famosa(G); return { v, n: b.n || 'o grupo', an: G.year - b.fy, x: tit(x), mu: MU.toca({ key: 'vo' + x.u, spec: Object.assign(spec(x, 'acus'), { voz2: { g: v[0].g, n: 60 } }), t: tit(x), s: 'Ensaio na garagem, devagar' }) }; }, title: (G, c) => `${c.an} anos depois`,
  text: (G, c) => `${c.v[0].first} ligou. ${c.an} anos sem ${c.n}, e a voz é a mesma, com mais pausa. ${c.v.length > 1 ? `Marcaram na garagem de sempre. ${c.v[1].first} levou o próprio travesseiro para as costas.` : 'Marcaram na garagem de sempre, que hoje é um pet shop.'} “${c.x}” saiu na primeira tentativa.`,
  choices: [{ t: 'Um show só, para matar a saudade', fx: (G, c) => { const b = S(G).b; b.rv = 1; const v = SP.starEarn(P$(4000 + Math.min(5e5, ((M(G) || {}).fans || (S(G).q || {}).fans || 500) * 0.8))); c.v.forEach(p => B.bond(p, 18)); B.stat('hap', 12); B.memory(`${c.n} tocou de novo, ${c.an} anos depois`, '🎸'); return { t: `Lotou. Metade da plateia sentou no bis, e a banda também. ${B.fmt(v)}, um remédio para as costas dividido e nenhuma briga.`, c: 'good big' }; } }, { t: 'Voltar de vez', cond: G => !!M(G) && !M(G).kid && !forma(G), fx: G => { S(G).b.rv = 1; const r = reunir(G, 1); return { t: r.t, c: r.c }; } }, { t: 'Deixar a lembrança quieta', fx: (G, c) => { S(G).b.rv = 1; B.bond(c.v[0], 4); return `Vocês guardaram os instrumentos e pediram pizza. ${c.v[0].first} disse que foi o melhor show da turnê.`; } }] }, { max: 1 });
EV({ id: 'mu_presunto', min: 18, max: 85, p: 0.16, icon: '🥪', cond: G => { const m = M(G), x = MU.famosa(G); return livre(G) && !!x && (x.h || (x.p && x.p <= 6) || (m && m.fans > 30000 && x.q >= 55)) && G.year - x.l >= 1; },
  setup: G => { const L = lancadas(G).filter(x => x.h || x.p || x.q >= 50), x = L.find(q => letra(q).c === 'C') || MU.famosa(G), s = S(G), k = s.k && s.k.c === 'presunto' && M(G) && M(G).label; return { x, t: tit(x), tri: letra(x).c === 'C', k: !!k, v: P$(Math.round(Math.min(9e5, 25000 + ((M(G) || {}).fans || 5000) * 0.5) * (k ? 0.25 : 1))), mu: tocaV(x, 'jingle', 'Presunto Boa Mel', 'Proposta de comercial, 20 segundos') }; }, dx: 'A música no comercial de presunto', title: 'Presunto',
  text: (G, c) => (c.k ? `Página 31. A gravadora já vendeu “${c.t}” para o Presunto Boa Mel e está avisando por educação.` : `O Presunto Boa Mel quer “${c.t}” num comercial. ${c.tri ? 'É a sua música mais triste. Eles acharam “apetitosa”.' : 'Só mudaram a letra. Toda.'}`),
  choices: [{ t: (G, c) => `Aceitar ${B.fmt(c.v)}`, fx: (G, c) => { const v = SP.starEarn(c.v); B.fame(3); B.stat('hap', -3); poeVs(G, c.x, 'jingle'); B.memory(`“${c.t}” virou comercial de presunto`, '🥪'); return { t: `${B.fmt(v)} na conta. Uma criança parou você na rua: "é a moça do presunto!"`.replace('a moça', eg('o moço', 'a moça')), c: 'good' }; } }, { t: 'Aceitar, se eu cantar fatiando', fx: (G, c) => { const v = SP.starEarn(Math.round(c.v * 1.25)); B.fame(4); B.stat('hap', 3); poeVs(G, c.x, 'jingle'); B.memory(`“${c.t}” virou comercial de presunto`, '🥪'); return { t: `Você gravou de avental, olhando para a fatia com ternura. ${B.fmt(v)} e um ano de presunto. Você enjoou em março.`, c: 'good' }; } }, { t: (G, c) => (c.k ? 'Brigar com a gravadora' : 'Recusar'), fx: (G, c) => { const m = M(G); if (c.k && B.chance(0.6)) { poeVs(G, c.x, 'jingle'); return { t: 'A página 31 ganhou. O comercial passa no intervalo do jornal, duas vezes.', c: 'bad' }; } if (m) SP.addFans(m, Math.sqrt(m.fans) * 25); B.stat('karma', 2); return `Você disse que “${c.t}” não combina com frios. Os fãs aplaudiram. O presunto contratou uma dupla.`; } }] }, { max: 1 });
const poeVs = (G, x, v) => { const p = S(G).p; if (p && p.u === x.u) { p.v = p.v || []; if (!p.v.includes(v)) p.v.push(v); } else { x.vs = x.vs || []; if (!x.vs.includes(v)) x.vs.push(v); } };
EV({ id: 'mu_plagio', min: 16, max: 88, p: 0.13, icon: '⚖️', cond: G => { const x = MU.famosa(G); return !!M(G) && !M(G).kid && livre(G) && !!x && (x.h || x.p) && G.year - x.l <= 6; },
  setup: G => { const x = MU.famosa(G), a = B.pick(todosArt(G.year, G).filter(c => c.on && c.g !== x.g)) || carreira('rock0', G.year, G), o3 = obra(a, G.year - 3), y = Object.assign({}, x, { g: a.g, k: x.k, i: o3.i, t: o3.t, N: undefined, e: 84, eu: a.sx === 'f' ? 'f' : 'm', o: a.sx === 'p' ? 1 : undefined, v: undefined, m: undefined, h: 0, u: 0 }); return { x, a, t: tit(x), t2: tit(y), mu: MU.toca({ key: 'pl1' + x.u, spec: spec(x), t: tit(x), s: 'A sua' }) + MU.toca({ key: 'pl2' + x.u, spec: spec(y), t: tit(y), s: `A de ${a.n}, de ${G.year - 3}`, sl: 1 }) }; }, dx: 'A acusação de plágio', title: 'Parecidas demais',
  text: (G, c) => `${c.a.n} ${pgA(c.a)('diz', 'diz', 'dizem')} que “${c.t}” é igual a “${c.t2}”. Um perito vai ouvir as duas com um lápis na orelha. Ouça também.`,
  choices: [{ t: 'Fazer acordo', fx: (G, c) => { const v = P$(Math.min(2e5, 4000 + M(G).fans * 0.08)); B.money(-Math.min(v, Math.max(0, G.money))); rel(c.a.id, 12); return `Vocês assinaram num cartório com ar-condicionado fraco. Custou ${B.fmt(v)}. Ninguém admitiu nada, inclusive o ar-condicionado.`; } }, { t: 'Ir para a Justiça', fx: (G, c) => { const ok = B.chance(0.6); rel(c.a.id, -30); if (ok) { const v = P$(Math.min(1.5e5, 6000 + M(G).fans * 0.05)); B.money(v); B.fame(2); return { t: `O juiz pediu para ouvir as duas de novo. E de novo. Decidiu a seu favor batendo o pé. ${B.fmt(v)} de indenização.`, c: 'good' }; } const v = P$(Math.min(3e5, 9000 + M(G).fans * 0.12)); B.money(-Math.min(v, Math.max(0, G.money))); return { t: `O perito cantou as duas juntas no tribunal e encaixou. ${B.fmt(v)}. A plateia pediu bis.`, c: 'bad' }; } }, { t: 'Convidar para cantar as duas juntas', fx: (G, c) => { if (B.chance(0.65)) { rel(c.a.id, 40); const g = SP.addFans(M(G), Math.sqrt(M(G).fans) * 90 + 2000); return { t: `Virou um dueto no meio do processo. O advogado fez a percussão. ${plusF(g)}.`, c: 'good' }; } rel(c.a.id, -10); return `${c.a.n} ${pgA(c.a)('respondeu', 'respondeu', 'responderam')} por escrito, em três vias: "não".`; } }] }, { cd: 12, max: 2 });
EV({ id: 'mu_festival', min: 15, max: 85, p: 0.12, icon: '🎪', cond: G => !!M(G) && !M(G).kid && M(G).fans > 3000 && livre(G),
  setup: G => { const a = B.pick(todosArt(G.year, G).filter(c => c.on && c.pop > 0.35)) || carreira('pop0', G.year, G); return { a }; }, dx: 'O festival fora de hora', title: 'Festival',
  text: (G, c) => `Você ia tocar às três da tarde, para quem chegou cedo por engano. Mas ${c.a.n} ${pgA(c.a)('ficou preso', 'ficou presa', 'ficaram presos')} num elevador, e a produção perguntou se você segura o horário nobre. Setenta minutos. Você tem quarenta de música.`,
  choices: [{ t: 'Segurar com música e piada', fx: (G, c) => { const ok = B.chance(0.45 + SP.talent() / 200), m = M(G); if (ok) { const g = SP.addFans(m, 4000 + Math.sqrt(m.fans) * 60); B.fame(3); B.stat('hap', 8); if (!S(G).x.fst) { S(G).x.fst = G.year; B.memory('Segurou o horário nobre de um festival', '🎪'); } return { t: `Você ensinou a plateia a cantar a segunda voz e parou para beber água nove vezes. Saiu sem voz e com ${plusF(g)}.`, c: 'good big' }; } B.stat('hap', -3); return { t: `Aos cinquenta minutos, você contou a história do seu joelho. Aos sessenta, a do outro joelho.`, c: 'bad' }; } }, { t: 'Tocar tudo duas vezes', fx: G => { const g = SP.addFans(M(G), 1500 + Math.sqrt(M(G).fans) * 25); return { t: `Na segunda vez o público já sabia a letra. ${plusF(g)}.`, c: 'good' }; } }, { t: 'Ficar com as três da tarde', fx: G => { B.stat('hea', 1); SP.addFans(M(G), 500); return 'Você tocou no sol para duzentas pessoas e um cachorro. O cachorro ficou até o fim.'; } }] }, { cd: 9, max: 3 });
EV({ id: 'mu_treta', min: 15, max: 85, p: 0.1, icon: '📰', cond: G => { const s = S0(G); return !!M(G) && !M(G).kid && M(G).fans > 8000 && livre(G) && !!s && !!s.r && Object.keys(s.r).some(k => s.r[k] <= -20 && (carreira(k, G.year, G) || {}).on); },
  setup: G => { const s = S0(G), k = Object.keys(s.r).filter(q => s.r[q] <= -20 && (carreira(q, G.year, G) || {}).on).sort((a, b) => s.r[a] - s.r[b])[0], a = carreira(k, G.year, G), w = obra(a, G.year, 9), us = new Set(s.s.map(x => x.i).concat(s.z || [])), ri = ML.T.rival.map((_, i) => 'rival' + i).filter(i => /\{N\}/.test(ML.def(i).v.join())), i2 = ri.find(i => !us.has(i)) || ri[0]; w.i = i2; delete w.t; w.N = B.me().first; if (B.me().g === 'f') w.G = 'f'; s.z = (s.z || []).concat(i2).slice(-40); return { a, mu: MU.toca({ key: 'tr' + w.k, spec: spec(w), t: tit(w), s: a.n, versos: 1 }) }; }, dx: 'A música de indireta para você', title: 'Indireta',
  text: (G, c) => `${c.a.n} ${pgA(c.a)('lançou', 'lançou', 'lançaram')} uma música nova. Tem o seu nome. ${pgA(c.a)('Ele diz', 'Ela diz', 'Eles dizem')} que é outra pessoa.`,
  choices: [{ t: 'Responder com outra música', fx: (G, c) => { const x = cria(G, { as: 'rival', N: apelido(c.a), G: nGr(c.a) === 'f' ? 'f' : 'm', f: 9 }, []); x.q = B.clamp(x.q + 5); guarda(G, x); rel(c.a.id, -8); return { t: `Você escreveu “${tit(x)}” em onze minutos. Está na gaveta, quente.`, c: 'good' }; } }, { t: 'Mandar flores', fx: (G, c) => { B.pay(Math.min(G.money, P$(180))); rel(c.a.id, 45); B.stat('karma', 2); return `Um arranjo grande, com o cartão: "gostei do segundo verso". ${c.a.n} ${pgA(c.a)('ficou', 'ficou', 'ficaram')} sem resposta pela primeira vez.`; } }, { t: 'Cantar a música no seu show', fx: (G, c) => { const g = SP.addFans(M(G), Math.sqrt(M(G).fans) * 40); rel(c.a.id, 10); return { t: `Você cantou inteira, com o seu nome e tudo. Melhor que ${pgA(c.a)('ele', 'ela', 'eles')}. ${plusF(g)}.`, c: 'good' }; } }] }, { cd: 7, max: 3 });
EV({ id: 'mu_natal', min: 16, max: 90, p: 0.5, icon: '🎅', cond: G => { const s = S0(G), m = M(G); return !!m && !!m.label && !!s && !!s.k && s.k.c === 'natal' && G.year - s.k.y >= 1 && livre(G); },
  setup: G => ({ l: M(G).label }), title: 'O disco de Natal', text: (G, c) => `A ${c.l} lembrou da cláusula. Doze faixas, sininho em todas, estúdio marcado para fevereiro, com 38 graus e um gorro.`,
  choices: [{ t: 'Gravar de gorro', fx: G => { const s = S(G), m = M(G), d = { t: `${palco(G)} no Natal`.slice(0, 30), y: G.year, g: m.genre, f: [], k: semente(), st: 6, c: 'J', as: 'fe', e: afina(), C: G.city, q: 45 }; s.d.push(d); if (s.d.length > MAX_D) s.d.shift(); m.albums++; delete s.k; const g = SP.addFans(m, 1500 + Math.sqrt(m.fans) * 25), v = SP.starEarn(P$(Math.min(3e5, 5000 + m.fans * 0.1))); return { t: `O disco vende todo dezembro, e só em dezembro. ${plusF(g)} e ${B.fmt(v)}. Você não pode mais ouvir um sino.`, c: 'good' }; } }, { t: 'Gravar tudo em um dia, sem ensaio', fx: G => { const m = M(G); delete S(G).k; m.fans = Math.round(m.fans * 0.97); B.stat('hap', 2); return `Na faixa nove dá para ouvir você pedindo uma pizza. É a preferida dos fãs.`; } }] }, { max: 1 });
EV({ id: 'mu_persegue', min: 25, max: 95, p: 0.2, icon: '💒', cond: G => { const s = S0(G), p = s && s.p, x = p && acha(p.u, G); return !!x && G.year - x.l >= 8 && livre(G) && G.me.age >= 25; },
  setup: G => { const x = acha(S0(G).p.u, G), q = B.shuffle(B.npcs(['irmao', 'filho', 'neto', 'primo', 'amigo', 'melhoramigo', 'sobrinho']).filter(p => p.age >= 21 && p.age <= 60))[0]; return { x, t: tit(x), an: G.year - x.l, q: q ? q.first : '', i: fp('casam', [0, 1, 2]), mu: tocaV(x, 'casa', tit(x), 'A introdução já começou') }; }, dx: 'O sucesso que persegue você', title: 'De novo, não',
  text: (G, c) => [`Festa de casamento${c.q ? `, na mesa com ${c.q}` : ''}. Faz ${c.an} anos que você jurou nunca mais cantar “${c.t}”. O violino puxou a introdução e trezentas pessoas viraram a cadeira.`, `O convite dizia “traje esporte fino”. Não dizia que a harpa ia tocar “${c.t}”, de ${c.x.l}, nem que o microfone já vinha com o seu nome.`, `Casamento${c.q ? ` de uma colega de ${c.q}` : ' de gente que você mal conhece'}. A noiva parou no meio do corredor para ver a sua cara quando “${c.t}” começasse. Começou.`][c.i],
  choices: [{ t: 'Cantar, sorrindo', fx: (G, c) => { B.stat('hap', 5); poeVs(G, c.x, 'casa'); return { t: 'No segundo verso você percebeu que ainda gosta. Não conte para ninguém.', c: 'good' }; } }, { t: 'Cantar em versão velório', fx: (G, c) => { B.stat('hap', 3); poeVs(G, c.x, 'velo'); return 'Você cantou bem devagar, olhando para baixo. A noiva chorou, o padre também. Foi o maior sucesso da noite.'; } }, { t: 'Fugir pela cozinha', fx: () => { B.stat('hea', 1); return 'O cozinheiro reconheceu você e cantou o refrão batendo na panela.'; } }] }, { cd: 15, max: 2 });
EV({ id: 'mu_neto', min: 48, max: 105, p: 0.3, icon: '👂', cond: G => livre(G) && lancadas(G).some(x => G.year - x.l >= 15) && B.npcs('neto').some(p => p.age >= 7 && p.age <= 22),
  setup: G => { const p = B.pick(B.npcs('neto').filter(q => q.age >= 7 && q.age <= 22)), x = lancadas(G).filter(q => G.year - q.l >= 15).sort((a, b) => peso(b) - peso(a))[0]; return { p, x, t: tit(x), mu: MU.toca({ key: 's' + x.u, spec: spec(x), t: tit(x), s: `Gravada em ${x.l}`, capa: capaDe(x, true) }) }; }, title: (G, c) => `${c.p.first} achou o disco`,
  text: (G, c) => `${c.p.first}, ${B.anos(c.p.age)}, apareceu com a sua capa na mão. "Quem é ${B.g('esse moço', 'essa moça')}?" Aí apertou o play.`,
  choices: [{ t: 'Cantar junto', fx: (G, c) => { B.bond(c.p, 14); B.stat('hap', 9); return { t: `Você errou a entrada. ${c.p.first} acertou. ${pg(c.p, 'Ele', 'Ela')} já tinha ouvido sete vezes escondid${pg(c.p, 'o', 'a')}.`, c: 'good' }; } }, { t: 'Contar de quem é a música', fx: (G, c) => { B.bond(c.p, 10); B.stat('hap', 6); return { t: `${c.p.first} ouviu a história inteira e fez uma pergunta só. Era a pergunta certa.`, c: 'good' }; } }, { t: 'Dizer quanto rendeu', fx: (G, c) => { B.bond(c.p, 4); return `${c.p.first} fez a conta na calculadora e perguntou se você já pensou em medicina.`; } }] }, { max: 1 });

// =====================================================================
// 10) QUEM VEM DEPOIS
// =====================================================================
B.on('newLife', (G, legado, old) => {
  com = null; MU.para(); if (!legado || !old || !old.mu) return; const o = old.mu, L = (o.s || []).filter(x => x.l).sort((a, b) => peso(b) - peso(a)).slice(0, 3);
  if (!L.length) { if (o.fam && (o.fam.g || 1) < 4) { G.mu = { u: 0, s: [], d: [], x: {}, fam: Object.assign({}, o.fam, { g: (o.fam.g || 1) + 1, a: 0 }) }; S(G); } return; }
  const q = o.q || {}, m = (old.career && old.career.music) || {}, d = (o.d || []).slice().sort((a, b) => (b.h ? 100 : 0) + (b.q || 0) - (a.h ? 100 : 0) - (a.q || 0))[0];
  const lim = x => { const y = Object.assign({}, x, { eu: old.me.g }); for (const k of ['id', 'a', 'q', 'f', 'vs', 'y']) delete y[k]; return y; };
  G.mu = { u: 0, s: [], d: [], x: {}, fam: { g: 1, n: palcoEm(old, L[0].l), sx: old.me.g, y: old.year, y0: L[0].l, s: L.map(lim), d: d ? { t: d.t, y: d.y, k: d.k, st: d.st === 9 || d.st === 1 ? 0 : d.st, c: d.c, as: d.as } : undefined } }; if (!d) delete G.mu.fam.d; S(G);
}, 60);
const fam = (G = B.G) => { const s = S0(G); return s && s.fam && s.fam.s && s.fam.s.length ? s.fam : null; };
const GER = f => ['', f.sx === 'f' ? 'sua mãe' : 'seu pai', f.sx === 'f' ? 'sua avó' : 'seu avô', f.sx === 'f' ? 'sua bisavó' : 'seu bisavô', f.sx === 'f' ? 'sua trisavó' : 'seu trisavô'][Math.min(4, f.g || 1)];
const capaFam = f => (f.d ? MU.capa({ t: f.d.t, a: f.n, k: f.d.k, st: f.d.st, c: f.d.c || 'J', as: f.d.as || 'gen' }) : (x => MU.capa({ t: tit(x), a: f.n, k: x.k, st: [0, 2, 3, 4, 6, 7, 8][x.k % 7], c: letra(x).c, as: letra(x).as }))(f.s[0]));
const tocaF = (f, i = 0, ver = '', s) => { const x = f.s[i]; return MU.toca({ key: 'f' + x.k + ver, spec: ver ? specV(x, ver) : spec(x), t: tit(x), s: s || `${f.n}, ${x.l}`, versos: !ver ? 1 : 0 }); };
MU.viewFam = () => { const G = B.G, f = fam(G); if (!f) return null; return { title: 'O disco da família', top: `<div class="mu-gr">${capaFam(f)}</div><p class="note" style="text-align:center">${esc(f.n)} era ${GER(f)}.</p>`, items: f.s.flatMap((x, i) => [{ html: tocaF(f, i) }]).concat(f.vs && f.vs.length ? [{ h: 'O que fizeram com ela' }, ...f.vs.map(v => ({ html: tocaF(f, 0, v, VERS[v][2]) }))] : []) }; };
const epoca = (G, c) => { const y = c.f.s[0].l, k = y - (G.year - G.me.age); return k < 0 ? `${c.q}, muitos anos antes de ser ${c.q}.` : k < 2 ? `${c.q} em ${y}. Você tinha acabado de nascer e chorava fora do tom.` : k < 13 ? `${c.q} em ${y}. Você tinha ${k} anos e dormia na coxia, em cima dos casacos.` : `${c.q} em ${y}. Você já era grande e, na época, achou um pouco constrangedor.`; };
EV({ id: 'mu_her_disco', min: 9, max: 90, p: 0.6, icon: '📦', cond: G => { const f = fam(G); return !!f && !f.a && livre(G) && G.year - f.y >= 1; }, setup: G => { const f = fam(G); return { f, q: GER(f), mu: `<div class="mu-gr p">${capaFam(f)}</div>${tocaF(f)}` }; }, dx: 'O disco da família no armário', title: 'A caixa no armário',
  text: (G, c) => `Procurando uma extensão, você achou uma caixa com o nome “${c.f.n}”. Lá dentro, ${epoca(G, c)} ${c.f.s[0].N && c.f.s[0].N === G.me.first ? 'A primeira faixa tem o seu nome. ' : ''}Ainda toca.`,
  choices: [{ t: 'Ouvir até o fim', fx: (G, c) => { c.f.a = G.year; B.stat('hap', 6); B.memory(`Ouviu ${c.q} cantar “${tit(c.f.s[0])}”`, '📦'); return { t: `Você nunca tinha ouvido aquela voz sem que ela estivesse mandando você tomar banho.`, c: 'good' }; } }, { t: 'Aprender no violão', fx: (G, c) => { c.f.a = G.year; B.skill('violao', 10); B.skill('canto', 4); return { t: `Você tirou “${tit(c.f.s[0])}” de ouvido. O terceiro acorde estava anotado na capa, com um pedido de desculpa.`, c: 'good' }; } }, { t: 'Vender numa feira', fx: (G, c) => { c.f.a = G.year; const v = P$(B.rand(40, 260)); B.money(v); B.stat('karma', -2); return `Um colecionador pagou ${B.fmt(v)} e tremia um pouco. Você ficou com a extensão.`; } }] }, { max: 2 });
EV({ id: 'mu_her_regrava', min: 16, max: 95, p: 0.22, icon: '🎚️', cond: G => { const f = fam(G); return !!f && !f.b && !!f.a && G.year - f.a >= 3 && livre(G) && (f.s[0].h || f.s[0].p || (f.s[0].q == null)); }, setup: G => { const f = fam(G), a = B.pick(todosArt(G.year, G).filter(c => c.on && c.pop > 0.25)) || carreira('pop1', G.year, G); return { f, a, q: GER(f), v: P$(f.s[0].h ? 22000 : 5000), mu: tocaF(f, 0, 'regrav', `A versão de ${a.n}`) }; }, dx: 'A regravação da música da família', title: 'Querem regravar',
  text: (G, c) => `${c.a.n} ${pgA(c.a)('quer', 'quer', 'querem')} regravar “${tit(c.f.s[0])}”, de ${c.q}. ${pgA(c.a)('Mandou', 'Mandou', 'Mandaram')} uma prova e ${pgA(c.a)('pediu', 'pediu', 'pediram')} sua bênção, por escrito, com firma reconhecida.`,
  choices: [{ t: (G, c) => `Autorizar por ${B.fmt(c.v)}`, fx: (G, c) => { c.f.b = G.year; c.f.vs = (c.f.vs || []).concat('regrav'); B.earn(c.v); B.stat('hap', 4); return { t: `Tocou no rádio e você aumentou. O verso que ${c.q} sempre errava saiu certo. Você preferia errado.`, c: 'good' }; } }, { t: 'Só se eu cantar junto', fx: (G, c) => { c.f.b = G.year; c.f.vs = (c.f.vs || []).concat('regrav'); B.earn(Math.round(c.v * 0.6)); B.skill('canto', 4); B.stat('hap', 7); B.memory(`Cantou “${tit(c.f.s[0])}” numa regravação`, '🎚️'); return { t: `Sua voz entra no segundo verso. Quem conheceu ${c.q} telefonou perguntando.`, c: 'good' }; } }, { t: 'Não. Ela é nossa', fx: (G, c) => { c.f.b = G.year; return `${c.a.n} ${pgA(c.a)('entendeu', 'entendeu', 'entenderam')}. À noite, você ouviu a original com a porta fechada.`; } }] }, { max: 2 });
EV({ id: 'mu_her_sample', min: 16, max: 100, p: 0.25, icon: '🛸', cond: G => { const f = fam(G); return !!f && !f.c && !!f.a && G.year >= 2072 && G.year - f.s[0].l >= 35 && livre(G); }, setup: G => { const f = fam(G); return { f, q: GER(f), v: P$(9000), mu: tocaF(f, 0, 'sample', `Pista de dança, ${G.year}`) }; }, dx: 'A voz da família numa pista', title: 'Um pedaço da voz',
  text: (G, c) => `Uma pista de dança em órbita está tocando três segundos de “${tit(c.f.s[0])}” sem parar. A voz é de ${c.q}. O DJ tem dezessete anos e achou “${c.f.sx === 'f' ? 'uma artista antiga sem dona' : 'um artista antigo sem dono'}”.`,
  choices: [{ t: 'Cobrar os direitos', fx: (G, c) => { c.f.c = G.year; c.f.vs = (c.f.vs || []).concat('sample'); B.earn(c.v); return { t: `${B.fmt(c.v)}, com um bilhete: "desculpa, achei que era de graça porque era bonito".`, c: 'good' }; } }, { t: 'Ir dançar', fx: (G, c) => { c.f.c = G.year; c.f.vs = (c.f.vs || []).concat('sample'); B.stat('hap', 10); B.memory(`Dançou com a voz de ${c.q}`, '🛸'); return { t: `Você dançou a noite inteira com ${c.q}. Três segundos de cada vez.`, c: 'good big' }; } }] }, { max: 1 });

// ---------- na despedida ----------
B.DEATH.push({ id: 'mu', order: 44, html: G => {
  try {
    const x = MU.famosa(G); if (!x) return ''; const s = S0(G), cr = M(G) || s.q || {}, n = Math.max(lancadas(G).length, cr.singles || 0), h = Math.max(lancadas(G).filter(q => q.h).length, cr.hits || 0), nd = Math.max(s.d.length, cr.albums || 0), vs = ((s.p && s.p.v) || []).length;
    return `<div class="mu-dz"><h3 class="epi" style="font-size:18px">🎧 O que ficou tocando</h3><div class="mu-dl">${s.d.length ? capaDisco(s.d.slice().sort((a, b) => (b.h ? 100 : 0) + b.q - (a.h ? 100 : 0) - a.q)[0], false, G) : capaDe(x, false, G)}<p>${pl(n, 'música gravada', 'músicas gravadas')}${h ? `, ${pl(h, 'hit', 'hits')}` : ''}${nd ? ` e ${pl(nd, 'disco', 'discos')}` : ''}.${vs > 2 && acha(s.p.u, G) ? ` “${esc(tit(acha(s.p.u, G)))}” ainda toca no elevador.` : ''}</p></div>${MU.toca({ key: 's' + x.u, spec: spec(x), t: tit(x), s: `Como em ${x.l}`, versos: 1 })}${MU.toca({ key: 'v' + x.u + 'velo', spec: specV(x, 'velo'), t: '⛪ No velório', s: 'Alguém pediu no órgão. Ninguém soube quem' })}</div>`;
  } catch (e) { console.error('mu death', e); return ''; }
} });

// ---------- quem já tinha carreira antes desta versão: os títulos lançados ganham letra, som e capa ----------
const PIST = [[/boleto|pix/i, 'boleto'], [/saudade|volta pra|esqueci|reca[ií]da|\bex\b|l[áa]grima|chorando|visualizou|[áa]udio|liguei|avi[ãa]o|sofr[êe]ncia/i, 'ex'], [/lua de mel|cobertor|beijo|colo|paix[ãa]o|amor|cora[çc][ãa]o|batom/i, 'crush'], [/pared[ãa]o|tremer|batid[ãa]o|sextou|rol[êe]|churrasco|posto|fim de semana|dan[çc]ando/i, 'festa'], [/bob[óo]polis|laje/i, 'cidade'], [/[ôo]nibus|rodovi[áa]ria|sereno|madrugada/i, 'vida']];
MU.legado = G => {
  const m = M(G); if (!m || !Array.isArray(m.used) || !m.used.length || (S0(G) && S0(G).leg)) return; const s = S(G); s.leg = 1; if (s.s.length) return;
  const L = m.used.slice(-6), n = L.length; L.forEach((t0, i) => { const t = String(t0), kid = m.kid, as = kid ? 'infantil' : (PIST.find(p => p[0].test(t)) || [0, 'gen'])[1], id = escolheLetra(G, { as, g: m.genre, c: '' }), y = Math.max(G.birthYear + 5, (m.rel || G.year) - Math.floor((n - 1 - i) / 2)); guarda(G, { i: id, k: hash(t + s.w) % 999983 + 1, g: m.genre, y, l: y, t: /Malandra|T[ôo] Nem/i.test(t) ? undefined : t.slice(0, 40), q: 55 + (hash(t) % 25), e: afina() }); });
  const hs = Math.min(m.hits || 0, 2); s.s.slice().sort((a, b) => b.q - a.q).slice(0, hs).forEach(x => { x.h = 1; }); const f = MU.famosa(G); if (f && f.h) s.p = { u: f.u, v: [] };
};
SP.kidSong = () => {
  const G = B.G, m = M(G); if (!B.limit('kidsong', 1)) return { t: 'Uma musiquinha por ano. Inspiração mirim tem limite.', icon: '⏳' };
  MU.legado(G); const x = cria(G, MU.assuntos(G)[0]); x.q = B.clamp(Math.round(SP.talent() + B.rand(-20, 25)), 0, 100); const q = x.q; guarda(G, x); grava(G, x); x.l = G.year;
  let raw = (q * q / 25) * B.randf(1, 4); m.singles++; m.rel = G.year; const base0 = m.fans || 0, febre = q >= 75 && B.chance(0.4); if (febre) raw *= 4; const gain = SP.addFans(m, raw), t = tit(x);
  let out = `Você gravou “${t}”.${gain >= 1 ? ' ' + plusF(gain) + '.' : ''}`; if (febre && !pouco(gain, base0)) { m.hits++; x.h = 1; B.fame(3); out = `“${t}” virou febre nas escolinhas! Toda criança do país sabe a coreografia. ${plusF(gain)}!`; B.memory(`Lançou o hit infantil “${t}”`, '🧸'); if (!S(G).p) S(G).p = { u: x.u, v: [] }; }
  const pay = Math.round(B.price(gain * 0.15)); B.money(pay); empurra(m.fans); B.stat('hap', 4); if (pay > 50) out += ` Rendeu ${B.fmt(pay)} (${B.osPais(1)} guardaram uma parte).`; const rg = reacao(G, x);
  const cab = `Você gravou “${t}”.`, lin = SP.mirim && out.startsWith(cab) ? SP.mirim(cab, out.slice(cab.length), 'so', `gravou “${t}”`, pay, gain) : out; // a febre tem linha própria no diário
  return { t: lin, html: `<p>${esc(out)}</p>${sobre(x)}${rg ? `<p class="mu-rg">${esc(rg)}</p>` : ''}`, icon: '🎵', c: q >= 50 ? 'good' : '', keep: true };
};

// ---------- atalhos ----------
if (B.ui && B.ui.status) { const st0 = B.ui.status; B.ui.status = function () { const t = st0.apply(this, arguments), m = M(); return m && !m.kid && m.fans >= 1500 && /^Desempregad/.test(t || '') ? eg('Cantor', 'Cantora') : t; }; }
// mini2.js já punha um segundo show na tela Carreira, com outra conta de cachê: o atalho agora leva ao mesmo show da tela Música
const m2 = (B.MENU.career || []).find(d => d.id === 'm2_career');
if (m2) {
  const it0 = m2.item;
  m2.item = G => {
    const o = it0(G), k = M(G); if (!Array.isArray(o)) return o;
    const r = o.map(i => (!i || !/show ao vivo/i.test(i.t || '') ? i : k && !k.kid ? { icon: '🎸', t: 'Fazer um show', s: k.fans < 600 ? 'Pagamento em pizza é pagamento' : 'Até 2 por ano · minijogo', fn: () => UI().act(SP.show) } : null)).filter(Boolean);
    return r.length > 1 ? r : null;
  };
}
B.addMenu('me', { id: 'mu_ouvir', order: 62, prison: true, space: true, cond: G => temAcervo(G), item: G => itemOuvir(G) });
B.addMenu('acts', { id: 'mu_cad', order: 30, min: 14, prison: true, space: true, cond: G => !!G.prison || !!(G.space && G.space.away && M(G)), item: G => ({ icon: '✍️', t: 'Escrever uma música', s: G.prison ? 'O caderno passou na revista' : 'A Terra cabe num verso', go: true, fn: () => UI().push(MU.viewCaderno) }) });

B.css(`
.mu-pl{display:flex;align-items:center;gap:10px;padding:8px 10px;margin:8px 0;border:2px solid var(--line);border-radius:16px;background:var(--card);text-align:left}
.mu-pl.on{border-color:var(--tom)}
.mu-cp{width:46px;height:46px;flex:none}.mu-capa{display:block;width:100%;height:100%}
.mu-in{flex:1;min-width:0;display:flex;flex-direction:column}
.mu-in b{word-spacing:.09em;font:600 15px/1.25 var(--f-t);color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
.mu-in small{font-size:12.5px;line-height:1.35;color:var(--tx2);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.mu-ir{all:unset;position:relative;cursor:pointer;display:block;min-width:0}.mu-ir::after{content:'';position:absolute;inset:-4px 0}.mu-ir:focus-visible{outline:3px solid var(--tom);outline-offset:2px;border-radius:6px}
.mu-bt{all:unset;box-sizing:border-box;cursor:pointer;flex:none;width:44px;height:44px;border-radius:50%;background:var(--tom);color:#fff;display:grid;place-items:center;-webkit-tap-highlight-color:transparent}
.mu-bt svg{width:22px;height:22px}.mu-bt:active{transform:scale(.94)}.mu-bt:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.mu-roda{animation:muroda 1s linear infinite}@keyframes muroda{to{transform:rotate(360deg)}}
.mu-bar{display:none;height:4px;border-radius:4px;background:var(--line);margin-top:6px;overflow:hidden}.mu-bar i{display:block;height:100%;width:0;background:var(--tom)}
.mu-pl.on .mu-bar{display:block}
.mu-ln{font:600 13.5px/1.35 var(--f-b);color:var(--tx2);min-height:0}.mu-ln:empty{display:none}.mu-pl.on .mu-ln:not(:empty)~.mu-bar{margin-top:4px}
.mu-pl.on:not(.cheio) small,.mu-pl.vai:not(.cheio) small{display:none}
.mu-ln span.on{color:var(--tom)}
.mu-vs{margin:4px 0 10px;padding:12px 14px;border-radius:16px;background:var(--bg2);text-align:center}
.mu-vs p{margin:0;padding:3px 0;font:600 17px/1.35 var(--f-t);color:var(--tx);transition:opacity .25s}
.mu-vs.on p{opacity:.38}.mu-vs.on p.ag{opacity:1}.mu-vs.on p.ja{opacity:.7}.mu-vs p span{transition:color .08s}.mu-vs p span.on{color:var(--tom)}
.mu-fz{margin:2px 4px 12px;font-size:14px;line-height:1.45;color:var(--tx2);text-align:center}.mu-fz span{color:#e09600;letter-spacing:1px}
.mu-rg{margin:10px 2px 2px;font-size:14.5px;color:var(--tx2)}
.mu-gr{width:min(230px,66%);margin:6px auto 10px;filter:drop-shadow(0 8px 14px rgba(30,27,46,.25))}.mu-gr.p{width:130px}
.mu-top{text-align:center;padding:4px 0 6px}.mu-top h4{font:700 21px/1.2 var(--f-t);margin:4px 0 0}.mu-top p{margin:2px 0;font-size:14px;color:var(--tx)}.mu-top .mu-t2{color:var(--tx2);font-size:13px}
.mu-tav{display:flex;justify-content:center}.mu-tav span{width:64px;height:64px;margin:0 -7px}.mu-tav.n1 span{width:78px;height:78px}
.mu-cps{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin:4px 0 18px}.mu-cps button,.mu-ds button{all:unset;cursor:pointer;display:block;text-align:center}.mu-cps button:focus-visible,.mu-ds button:focus-visible{outline:3px solid var(--tom);outline-offset:3px;border-radius:8px}.mu-cps .mu-capa,.mu-ds .mu-capa{height:auto;aspect-ratio:1/1}.mu-cps small,.mu-ds small{display:block;font-size:12px;color:var(--tx2);margin-top:4px;line-height:1.2}
.mu-ds{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:4px 0 16px}
.mu-fx{margin:0 0 8px;padding-left:26px;font-size:14.5px;line-height:1.7;color:var(--tx)}
.mu-pr{display:flex;align-items:center;gap:8px}.mu-pr>i{font:700 19px/1 var(--f-t);font-style:normal;width:24px;text-align:center;color:var(--tx2);flex:none}.mu-pr>.mu-pl,.mu-ar{flex:1;min-width:0}.mu-pr.eu>i{color:var(--tom)}.mu-pr.eu .mu-pl{border-color:var(--sun-d);background:color-mix(in srgb,var(--sun) 14%,var(--card))}
.mu-ar{display:flex;align-items:center}.mu-ar .mu-pl{flex:1;min-width:0}.mu-vq::after{content:'';position:absolute;inset:0 -7px}.mu-vq{all:unset;position:relative;cursor:pointer;width:30px;height:44px;text-align:center;font:600 24px/44px var(--f-t);color:var(--tx2)}.mu-vq:focus-visible{outline:3px solid var(--tom);border-radius:8px}
#modalCard .mu-vs p{font-size:16px}#modalCard .m-x>p{margin:0 0 8px}
#dExtra{width:100%;max-width:100%}.mu-dz{margin:14px 0;text-align:left}.mu-dl{display:flex;align-items:center;gap:14px;margin:8px 0}.mu-dl .mu-capa{width:104px;height:104px;flex:none}.mu-dl p{margin:0;font-size:15px}
@media (prefers-reduced-motion:reduce){.mu-roda{animation-duration:3s}}
`);
MU._t = { cria, letra, spec, specV, carreira, todosArt, obra, forma, gente, direitos, ART, capaDe, capaDisco, recheio, PRONTO, rascunhoDisco, formar, acaba, inspira, forcaTxt, OBJ, PAL };
})();
