/* BoboLife — a cidade das suas vidas: a tela (prefixo bp_). CARREGAR DEPOIS de minhacidade.js e ANTES de ese.js.
   Mora na aba "Cidade" de "As suas vidas" (js/sys/vidas_tela.js chama C.itens e C.liga). Só desenha os lotes que estão à vista: com 200 vidas,
   continuam uns dez desenhos na tela. A luz, a lua e a hora do rush seguem o relógio de verdade e não saem daqui. */
'use strict';
(function () {
const B = window.B, C = B && B.sys && B.sys.minhaCidade, A = B && B.sys && B.sys.minhaCidadeArte, CL = B && B.sys && B.sys.vidas;
if (!C || !A || !CL) return;
const X = C.X, UI = () => B.ui, esc = s => B.esc(String(s)), som = k => { if (B.sfx) B.sfx(k); }, calmo = () => !!(B.sys.datas && B.sys.datas.calmo && B.sys.datas.calmo());
const VA = B.sys.paisagemArte, { S, P, Q, G, C: O, sorte } = VA.int, vidasN = n => (n === 1 ? '1 vida' : `${n} vidas`);
let sel = null, pos = null, sug = 0, editando = false;

// ---------- uma peça da rua ----------
const pessoa = r => { const l = CL.lapide(r); return l && l.av ? { id: 'c' + l.name, first: r.n, g: r.g, av: l.av, alive: true } : null; };
const campo = (p, w) => {
  const R = sorte(p.n * 31 + 7); let s = ''; for (let x = 14, i = 0; x < w - 10 && i < 60; x += 30 + R() * 46, i++) { const k = R(); s += k < 0.42 ? A.arv(x, 0, 0.9 + R() * 0.5) : k < 0.8 ? P(`M${x - 12} 0q-1 -8 8 -8q6 -8 13 0q10 0 8 8z`, k < 0.6 ? '#6fae66' : '#5da35f') : S(`M${x} 0q1 -9 -2 -13M${x + 4} 0q0 -8 4 -12M${x + 9} 0q-1 -7 1 -10`, '#8fae5f', 1.8, ' stroke-linecap="round"'); }
  return s;
};
const FITA = S('M-54 -22Q0 -8 54 -22', '#e4574a', 5) + P('M-9 -19q-9 -9 -12 1q3 9 12 4zM9 -19q9 -9 12 1q-3 9 -12 4z', '#e4574a') + O(0, -15.5, 4.6, '#c4344a') + [['#ffc72e', -46], ['#5bc0eb', -36], ['#f2709c', 44]].map(b => S(`M${b[1]} -22q3 -20 0 -38`, '#ffffff', 1) + `<ellipse cx="${b[1]}" cy="-70" rx="8" ry="10" fill="${b[0]}"/>`).join('');
const desenho = (p, H, R, w) => {
  const t = p.k; let s = '', px = null, py = 0, pose = '';
  if (t === 'c') s = campo(p, w).replace(/^/, '');
  else if (t === 'a') s = A.antiga({ sd: p.sd }).s;
  else if (t === 'm') s = A.marco(p.t, { cid: R.cid || '?', pop: String(R.N + (B.G && !B.G.dead && B.G.me ? 1 : 0)), obra: H.y + 2 }).s;
  else if (t === 'o') s = A.obra(C.obraD(p)).s;
  else if (t === 't') s = A.terreno().s;
  else {
    const o = A.lote(p.t, C.artePara(p.r)), g = pessoa(p.r); px = o.px; py = o.py || 0; s = o.s;
    if (p.t === 'banco') { px = -6; py = -9; pose = 'senta'; } else if (p.t === 'duascadeiras') { px = -1; py = -9; pose = 'senta'; }
    if (p.r.mk === 'e') s = `<g opacity=".62">${s}</g>` + S('M-50 0V-30', '#8a6a4a', 2.4) + Q(-66, -44, 34, 15, '#e9e2ff', 2) + VA.int.G(-49, -36.5, '<text text-anchor="middle" dy=".36em" font-family="Fredoka,sans-serif" font-weight="600" font-size="10" fill="#5a3f9a">E SE?</text>');
    if (g && px != null) s += A.gente(g, Math.max(14, Math.min(95, p.r.a)), px, py + (pose ? 0 : 8), pose);
    if (p.novo) s += FITA;
  }
  const enf = H.dez ? 'natal' : H.junho ? 'junina' : H.k === 'carnaval' ? 'carnaval' : '';
  return A.banha(A.chao(w, R.piso, 1, p.x) + (t === 'c' ? `<g transform="translate(0 232)">${s}</g>` : `<g transform="translate(${w / 2} 232)">${s}</g>`) + (enf && t !== 'c' ? A.enfeite(enf, w) : ''), H.f);
};
C.desenho = desenho;
const nomeDe = p => (p.k === 'l' ? `${C.titulo(p)}. ${p.r.n}, ${B.anos(p.r.a)}` : p.k === 'm' ? p.m[2] : p.k === 'a' ? 'Casa do centro velho' : p.k === 'o' ? `Obra ${B.G.me.g === 'f' ? 'da' : 'do'} ${B.G.me.first}` : p.k === 't' ? 'Terreno da próxima vida' : '');

// ---------- a placa ----------
const falta = R => {
  const L = C.falta(), n = C.proximo(R.N), o = [];
  if (n) o.push(`Com ${vidasN(n[0])}, chega ${n[4]}${n[0] - R.N === 1 ? '. Falta uma' : ''}.`);
  if (L.length) o.push(`A cidade sente falta de ${C.lista(L.map(t => `<b>${X.LOTE[t][3]}</b> (${X.LOTE[t][4]})`))}.`);
  return o.length ? `<p class="bp-fa">${o.join(' ')}</p>` : '';
};
const placa = (p, R) => {
  let i = '', t = '', d = '', s = '', b = '';
  if (p.k === 'l') {
    const r = p.r, l = CL.lapide(r), g = X.MARCO.find(m => m[0] === p.i); t = C.titulo(p); d = `${l ? esc(l.name) : esc(r.n)}</small><small>${l ? `${l.born} a ${l.died}, ` : ''}${B.anos(r.a)}`; s = esc(C.frase(p)) + (r.mk === 'e' ? ' Este lote é do outro lado da porta.' : '');
    if (g) s += ` <small>Com esta vida, a cidade ganhou ${g[4]}.</small>`; b = '<button type="button" class="btn sm primary" data-bpvida>Ver a vida</button>';
  } else if (p.k === 'm') {
    t = p.m[2]; d = p.t === 'entrada' ? `${esc(R.cid || 'Cidade sem nome')} · ${vidasN(R.N)}` : `Chegou com ${vidasN(p.m[0])}`; let F = p.m[3];
    if (p.t === 'prefeitura') { const a = C.prefeito(); F = (a ? X.PREFEITO.vida : X.PREFEITO.bicho).map(f => (a ? C.conc(a, f) : f)); if (a) d = `Prefeit${a.g === 'f' ? 'a' : 'o'}: ${esc(a.n)}`; } s = esc(F[(R.N + p.m[0]) % F.length]);
    if (p.t === 'letreiro') s = s.replace(/“O”/g, `“${/[oóôõ]/i.test(R.cid || 'o') ? 'O' : esc(R.cid.slice(-1).toUpperCase())}”`);
  } else if (p.k === 'a') { t = 'Centro velho'; d = `Vida ${p.i} de ${R.N}`; s = esc(X.ANTIGA[p.i % X.ANTIGA.length]); }
  else if (p.k === 'o') {
    const G0 = B.G, a = { n: G0.me.first, g: G0.me.g, a: G0.me.age, kids: 0 }; t = `Obra ${a.g === 'f' ? 'da' : 'do'} ${esc(a.n)}`; d = 'A vida que você está vivendo';
    s = p.t ? esc(C.conc(a, X.OBRA[(G0.me.age >> 2) % X.OBRA.length]).replace('{l}', C.uma(p.t))) : `${esc(a.n)} tem ${B.anos(a.a)}. O pedreiro mediu o terreno e foi almoçar.`; s += falta(R);
  } else { t = 'Terreno da próxima vida'; d = R.N ? 'Fim da rua, por enquanto' : 'Onde tudo começa'; s = (R.N ? X.VAZIO[R.N % X.VAZIO.length] : 'Quando a sua primeira vida terminar, o primeiro prédio sobe aqui.') + falta(R); if (R.N && C.podeNascer() && UI().cur === 'title') b = `<button type="button" class="btn sm primary" data-bpnasce>Nascer em ${esc(R.cid)}</button>`; }
  const V = R.P.filter(q => q.k !== 'c'), n = V.indexOf(p);
  return `<div class="bp-pt"><button type="button" class="bp-se" data-bppasso="-1" aria-label="Lote anterior"${n <= 0 ? ' disabled' : ''}>‹</button><div><h4>${t}</h4><small>${d}</small></div><button type="button" class="bp-se" data-bppasso="1" aria-label="Próximo lote"${n >= V.length - 1 ? ' disabled' : ''}>›</button></div><p class="bp-fr">${s}</p>${b ? `<div class="bp-bt">${b}</div>` : ''}`;
};
const batismo = R => `<h4>${editando ? 'Trocar o nome da cidade' : 'Esta cidade ainda não tem nome'}</h4><p class="bp-fr">${editando ? 'O letreiro reclama, mas troca.' : `Ela é feita das suas vidas${R.N > 1 ? `: já são ${R.N}` : ''}. O pintor da placa está esperando.`}</p><div class="bp-su">${C.sugere(sug).map(n => `<button type="button" data-bpnome="${esc(n)}">${esc(n)}</button>`).join('')}<button type="button" data-bpmais aria-label="Outras sugestões">🎲</button></div><form class="bp-fo"><input type="text" maxlength="22" placeholder="Ou escreva o seu" aria-label="Nome da cidade" value="${editando ? esc(C.nome()) : ''}" autocomplete="off"><button class="btn sm primary">Batizar</button></form>${editando ? '<button type="button" class="bp-li" data-bpdeixa>Deixar como está</button>' : ''}`;

// ---------- a aba ----------
const altura = () => Math.round(Math.max(232, Math.min(372, (window.innerHeight || 700) * 0.42)));
C.itens = () => {
  const R = C.rua(), h = altura(), nm = !R.cid && R.N > 0;
  return [{ html: `<div class="bp-cena" style="height:${h}px" data-bpcena><div class="bp-ceu" aria-hidden="true"></div><div class="bp-lon" aria-hidden="true"></div><div class="bp-rua" role="group" aria-label="${esc(R.cid ? `Rua de ${R.cid}` : 'A rua das suas vidas')}, ${R.N === 1 ? 'um lote' : `${R.N} lotes`}. Do mais antigo ao mais novo."><div class="bp-fita"></div></div><div class="bp-mov" aria-hidden="true"></div>${R.N > 3 ? '<button type="button" class="bp-ir e" data-bpir="0">‹ o começo</button><button type="button" class="bp-ir d" data-bpir="1">o fim ›</button>' : ''}</div><div class="bp-pl${nm || editando ? ' nm' : ''}" aria-live="polite"></div>${R.N ? `<p class="bp-no"><b>${esc(R.cid ? `Diário de ${R.cid}` : 'Jornal da rua')}</b> ${esc(C.noticia())}</p>` : ''}${R.N && R.cid ? '<div class="bp-ro"><button type="button" class="btn sm" data-bpfoto>🖼️ Cartão-postal</button><button type="button" class="btn sm" data-bpedita>✏️ Mudar o nome</button></div>' : ''}` }];
};
const FASES = { noite: 1, poente: 1 };
C.liga = el => {
  const ce = el.querySelector('[data-bpcena]'); if (!ce) return;
  const R = C.rua(), H = C.hora(), cu = CL.M().cu || 0, h = altura(), k = h / 300, vw = Math.max(280, ce.clientWidth || 340), rua = ce.querySelector('.bp-rua'), fita = ce.querySelector('.bp-fita'), pl = el.querySelector('.bp-pl'), lon = ce.querySelector('.bp-lon');
  const L = R.P.filter(p => p.k === 'l'), novos = cu ? L.filter(p => p.r.o > cu) : L.slice(-1); L.forEach(p => { p.novo = novos.includes(p); });
  const sobra = Math.max(0, vw / k - R.W), larg = p => (p === R.P[R.P.length - 1] ? p.w + sobra : p.w), total = Math.ceil((R.W + sobra) * k);
  ce.querySelector('.bp-ceu').innerHTML = A.svg(vw / k, 300, A.ceu({ f: H.f, h: H.h, lua: H.lua, tp: H.tp, w: vw / k, sd: H.sd, id: 'a' }) + (H.fogos ? A.fogos(vw / k, H.sd) : ''), '', ' preserveAspectRatio="none"');
  const lw = vw * 1.3; lon.style.width = lw + 'px'; lon.innerHTML = A.svg(lw / k, 300, A.longe(lw / k, R.N, H.f));
  fita.style.width = total + 'px'; ce.classList.toggle('noite', !!FASES[H.f]); ce.classList.toggle('chove', H.tp === 'chuva');
  const mov = ce.querySelector('.bp-mov'), veic = (s, w, y, dur, volta, atras) => `<svg viewBox="${-w / 2} -44 ${w} 48" style="width:${(w * k).toFixed(0)}px;top:${((y - 44) * k).toFixed(0)}px;--v:${vw}px;animation-duration:${dur}s;animation-delay:${atras}s"${volta ? ' class="v"' : ''}>${A.banha(s, H.f)}</svg>`;
  let mv = ''; const pico = R.N >= 8 && H.pico, cor = i => ['#e4574a', '#3f7fe0', '#ffc72e', '#2f9e8a', '#f5f1e6'][(H.sd + i) % 5];
  // no engarrafamento o cachorro vai pela calçada, e chega antes
  const cao = R.N >= 2 ? veic(VA.bicho({ id: 'bpcar', first: 'Caramelo', species: 'Cachorro' }), 40, pico ? 243 : 292, pico ? 16 : 34, R.N % 2, -9) : '';
  if (pico) mv = cao + [0, 1, 2, 3, 4].map(i => `<svg class="p" viewBox="-34 -44 68 48" style="width:${(68 * k).toFixed(0)}px;top:${(241 * k).toFixed(0)}px;left:${(i * 74 * k - 14).toFixed(0)}px">${A.banha(i === 2 ? VA.int.G(0, 0, A.onibus('CENTRO'), 0.72) : A.carro(cor(i)), H.f)}</svg>`).join('');
  else { if (R.N >= 5) mv += veic(A.onibus('CENTRO'), 100, 283, 15, 0, -4); if (R.N >= 10) mv += veic(A.carro(cor(1)), 68, 264, 9, 1, -2); mv += cao; }
  mov.innerHTML = mv;
  // só o que está à vista vira desenho
  const vivos = new Map();
  const pinta = () => {
    const a = rua.scrollLeft / k - 160, b = (rua.scrollLeft + vw) / k + 160;
    for (const p of R.P) {
      const w = larg(p), dentro = p.x + w > a && p.x < b, e = vivos.get(p.n);
      if (!dentro) { if (e && !e.contains(document.activeElement)) { e.remove(); vivos.delete(p.n); } continue; } if (e) continue;
      const q = document.createElement(p.k === 'c' ? 'div' : 'button'); q.className = 'bp-l' + (p.novo ? ' novo' : '') + (sel === chave(p) ? ' on' : ''); q.style.cssText = `left:${(p.x * k).toFixed(1)}px;width:${(w * k + 0.6).toFixed(1)}px`;
      if (p.k === 'c') q.setAttribute('aria-hidden', 'true'); else { q.type = 'button'; q.setAttribute('aria-label', nomeDe(p)); q.dataset.n = p.n; } q.innerHTML = A.svg(w, 300, desenho(p, H, R, w), '', ' preserveAspectRatio="none"');
      const d = [...fita.children].find(o => parseFloat(o.style.left) > p.x * k); fita.insertBefore(q, d || null); vivos.set(p.n, q);
    }
    lon.style.transform = `translate3d(${(-(lw - vw) * Math.min(1, rua.scrollLeft / Math.max(1, total - vw))).toFixed(1)}px,0,0)`; pos = rua.scrollLeft;
  };
  let q0 = 0; rua.addEventListener('scroll', () => { if (!q0) q0 = requestAnimationFrame(() => { q0 = 0; if (ce.isConnected) pinta(); }); }, { passive: true });
  const vai = (p, suave) => { const x = Math.max(0, Math.min(total - vw, (p.x + larg(p) / 2) * k - vw / 2)); if (suave && !calmo() && rua.scrollTo) rua.scrollTo({ left: x, behavior: 'smooth' }); else rua.scrollLeft = x; };
  const mostra = (p, anda) => { sel = chave(p); fita.querySelectorAll('.on').forEach(e => e.classList.remove('on')); if (anda) vai(p, anda > 1); if (!q0) pinta(); const e = vivos.get(p.n); if (e) e.classList.add('on'); if (R.cid || !R.N) pinta2(p); };
  const em = (s, f) => pl.querySelectorAll(s).forEach(b => { b.onclick = e => { som('tap'); f(b, e); }; }), V = R.P.filter(p => p.k !== 'c');
  const pinta2 = p => {
    if (editando) return; pl.classList.remove('nm'); pl.innerHTML = placa(p, R);
    em('[data-bppasso]', b => { const z = V[V.indexOf(p) + +b.dataset.bppasso]; if (z) { mostra(z, 2); const n = pl.querySelector(`[data-bppasso="${b.dataset.bppasso}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); } });
    em('[data-bpvida]', () => UI().push(() => CL.abreVida(p.r))); em('[data-bpnasce]', () => { C.quero = true; UI().close(); B.screens.create(); });
  };
  const nomeia = () => {
    pl.classList.add('nm'); pl.innerHTML = batismo(R); const ok = n => { const novo = !C.nome(); if (!C.batiza(n)) { som('bad'); return; } editando = false; som('good'); if (UI().toast) UI().toast(novo ? `${C.nome()} está no mapa. O mapa é seu` : `Agora é ${C.nome()}`, '🏘️'); UI().refresh(); };
    em('[data-bpnome]', b => ok(b.dataset.bpnome)); em('[data-bpmais]', () => { sug++; nomeia(); const b = pl.querySelector('[data-bpmais]'); if (b) b.focus({ preventScroll: true }); }); em('[data-bpdeixa]', () => { editando = false; UI().refresh(); }); pl.querySelector('form').onsubmit = e => { e.preventDefault(); ok(pl.querySelector('input').value); };
  };
  fita.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-n]'); if (!b) return; som('tap'); mostra(R.P[+b.dataset.n], 0); });
  ce.querySelectorAll('[data-bpir]').forEach(b => { b.onclick = () => { som('tap'); mostra(+b.dataset.bpir ? V[V.length - 1] : V[0], 1); }; });
  const de = (s, f) => { const b = el.querySelector(s); if (b) b.onclick = () => { som('tap'); f(b); }; }; de('[data-bpfoto]', foto); de('[data-bpedita]', () => { editando = true; nomeia(); pl.scrollIntoView && pl.scrollIntoView({ block: 'nearest' }); });
  const volta = sel && V.find(p => chave(p) === sel), ini = volta || novos[novos.length - 1] || V[V.length - 1];
  if (volta && pos != null) rua.scrollLeft = pos; mostra(ini, volta && pos != null ? 0 : 1); if ((!R.cid && R.N) || editando) nomeia();
  // visto: a próxima inauguração é só do que vier depois
  const m = CL.M(), ult = L.reduce((a, p) => Math.max(a, p.r.o), 0); if (ult > (m.cu || 0) && !(B.sys.ese && B.sys.ese.mudo)) { m.cu = ult; if (B.saveMeta) B.saveMeta(); if (R.cid && cu) som('good'); }
};
const chave = p => (p.k === 'l' ? p.r.k : p.k + (p.i || p.t || ''));
C.solta = () => { sel = null; pos = null; editando = false; };
C.abre = () => CL.abre('cidade');

// ---------- o cartão-postal ----------
const LG = 1080, AL = 1350, FT = "Fredoka,'Trebuchet MS',sans-serif", FB = "Nunito,'Segoe UI',sans-serif", I = '#1e1b2e';
const deSvg = (s, w, h) => new Promise(ok => {
  try { const u = URL.createObjectURL(new Blob([s.replace('<svg ', `<svg width="${w}" height="${h}" `)], { type: 'image/svg+xml;charset=utf-8' })), im = new Image(), f = r => { setTimeout(() => URL.revokeObjectURL(u), 3000); ok(r); }; im.onload = () => f(im); im.onerror = () => f(null); setTimeout(() => ok(null), 4000); im.src = u; } catch (e) { ok(null); }
});
// as vidas mais raras entram primeiro; na rua do cartão, voltam para a ordem em que aconteceram
const escolhidas = R => { const M = R.P.filter(p => p.k === 'l' || (p.k === 'm' && ['coreto', 'prefeitura', 'aeroporto', 'roda'].includes(p.t))), v = p => (p.k === 'm' ? 4 : X.LOTE[p.t][0] + p.n / 1e4); const visto = new Set(), O2 = M.slice().sort((a, b) => v(b) - v(a)), uns = O2.filter(p => !visto.has(p.t) && visto.add(p.t)); return uns.concat(O2.filter(p => !uns.includes(p))).slice(0, R.N > 9 ? 14 : R.N > 4 ? 9 : 5).sort((a, b) => a.n - b.n); };
C.postal = async () => {
  try { await Promise.race([Promise.all(['700 80px Fredoka', '700 40px Nunito'].map(s => document.fonts.load(s))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
  const R = C.rua(), H = Object.assign(C.hora(), { dez: false, junho: false, k: '' }); H.f = H.f === 'ouro' ? 'dia' : H.f; const E = escolhidas(R), nf = E.length > 8 ? 3 : E.length > 3 ? 2 : 1, TETO = nf > 2 ? 142 : nf > 1 ? 190 : 214, pc = p => Math.min(1, TETO / ((A.ALTO[p.t] || 100) + 6)), alvo = E.reduce((a, p) => a + p.w * pc(p), 0) / nf, faixas = Array.from({ length: nf }, () => []);
  E.reduce((u, p) => { const w = p.w * pc(p); faixas[Math.min(nf - 1, Math.floor((u + w / 2) / alvo))].push(p); return u + w; }, 0); const fila = faixas.filter(f => f.length);
  const cv = document.createElement('canvas'); cv.width = LG; cv.height = AL; const x = cv.getContext('2d'), ret = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const texto = (s, cx, y, tam, max, c = I, fo = FT) => { do { x.font = `700 ${tam}px ${fo}`; tam -= 2; } while (x.measureText(s).width > max && tam > 18); x.fillStyle = c; x.fillText(s, cx, y); };
  ret(0, 0, LG, AL, '#fffaf0'); const y0 = 300, hf = 760 / fila.length; let y = y0;
  for (let q = 0; q < fila.length; q++) {
    const F = fila[q], w = F.reduce((a, p) => a + p.w * pc(p), 0), larg = Math.max(w + 24, (TETO + 40) * 1000 / hf), alt = larg * hf / 1000, vao = (larg - w) / (F.length + 1), base = 268; let u = vao, s = A.ceu({ f: H.f, h: H.h, lua: H.lua, tp: 'sol', w: larg, sd: 5 + q, id: 'p' + q }, 300).replace(/<rect width/, `<rect y="${(base - alt).toFixed(0)}" width`); s += A.longe(larg, R.N, H.f, 3 + q);
    s += A.banha(A.chao(larg, R.piso, 1, 0), H.f); for (const p of F) { const L = desenho(Object.assign({}, p, { novo: false }), H, R, p.w), corta = L.indexOf('<g transform="translate(' + p.w / 2 + ' 232)">'); s += `<g transform="translate(${u.toFixed(1)} ${(232 - 232 * pc(p)).toFixed(1)}) scale(${pc(p).toFixed(3)})">${L.slice(corta)}</g>`; u += p.w * pc(p) + vao; }
    const im = await deSvg(`<svg viewBox="0 ${(base - alt).toFixed(1)} ${larg.toFixed(1)} ${alt.toFixed(1)}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">${s}</svg>`, 1000, Math.round(hf)); if (im) x.drawImage(im, 40, y, 1000, hf); else ret(40, y, 1000, hf, '#bfe3ee'); y += hf;
  }
  x.lineWidth = 10; x.strokeStyle = I; x.strokeRect(40, y0, 1000, 760); x.textAlign = 'center';
  texto('Lembrança de', 540, 118, 54, 900, '#c4473e'); texto(R.cid || 'uma cidade sem nome', 540, 236, 124, 980);
  const anos = CL.contas().anos, pr = C.prefeito(); texto(`${vidasN(R.N)}, ${anos.toLocaleString('pt-BR')} anos e uma rua só`, 540, 1138, 50, 960); const dest = E.filter(p => p.k === 'l' && X.LOTE[p.t][3]).sort((a, b) => X.LOTE[b.t][0] - X.LOTE[a.t][0]).map(p => X.LOTE[p.t][3]).filter((t, i, L) => L.indexOf(t) === i).slice(0, 3); if (C.lista(dest).length > 58) dest.pop(); texto(dest.length > 1 ? `Tem ${C.lista(dest)}.` : pr ? `Prefeit${pr.g === 'f' ? 'a' : 'o'}: ${pr.n}.` : dest.length ? `Tem ${dest[0]}. Cabe mais gente.` : 'Cabe mais gente.', 540, 1200, 36, 960, '#5a5470', FB);
  x.font = `700 50px ${FT}`; const b = x.measureText('Bobo').width, l = x.measureText('Life').width; x.textAlign = 'left'; x.fillStyle = I; x.fillText('Bobo', 540 - (b + l) / 2, 1278); x.fillStyle = '#ff5a4e'; x.fillText('Life', 540 - (b + l) / 2 + b, 1278); x.textAlign = 'center'; texto(B.ONDE, 540, 1324, 34, 960, I, FB);
  return cv;
};
let DL;
const foto = async bt => {
  if (bt.disabled) return; const T0 = bt.textContent; bt.disabled = true; bt.textContent = 'Revelando…'; const fim = () => { bt.disabled = false; bt.textContent = T0; };
  try {
    if (DL === undefined) { DL = null; try { if (window.claude && window.claude.use) DL = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 4000, null))]); } catch (e) { DL = null; } }
    const cv = await C.postal(), bl = await new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('vazia'))), 'image/png')); if (!bt.isConnected) return; fim();
    const nome = 'bobolife-cidade.png', u = URL.createObjectURL(bl), cid = C.nome(), frase = `${cid}: ${vidasN(C.rua().N)}, e todas já fui eu.`; let arq = null, pode = false;
    try { arq = new File([bl], nome, { type: 'image/png' }); pode = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [arq] })); } catch (e) { pode = false; }
    const link = !(window.claude && window.claude.use), ok = t => UI().toast && UI().toast(t, '🖼️');
    UI().push(() => ({ title: 'Cartão-postal', items: [{ html: `<img class="bp-im" src="${u}" alt="${esc(`Cartão-postal de ${cid}`)}"><p class="bp-di">Segurar o dedo na imagem também salva.</p><div class="bp-ro">${DL || link ? '<button type="button" class="btn sm primary" data-s>Salvar</button>' : ''}${pode ? '<button type="button" class="btn sm" data-m>Mandar para alguém</button>' : ''}</div>` }], mount: e2 => {
      const em = (q, f) => { const b = e2.querySelector(q); if (b) b.onclick = () => { som('tap'); f(); }; };
      em('[data-m]', async () => { try { await navigator.share({ files: [arq], text: B.convida(frase) }); } catch (e) { } });
      em('[data-s]', async () => { if (DL) { try { await DL.save({ filename: nome, data: bl }); ok('Imagem salva'); } catch (e) { if (!e || e.code !== 'declined') ok('Não deu. Segure o dedo na imagem.'); } return; } const a = document.createElement('a'); a.href = u; a.download = nome; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); ok('Imagem salva nos downloads'); });
    } }));
  } catch (e) { console.error('bp imagem', e); if (bt.isConnected) fim(); if (UI().toast) UI().toast('A imagem não saiu. Tente de novo.', '⚠️'); }
};

// ---------- a silhueta no pé da capa ----------
// C.silhueta(): um SVG de um traço só, na cor do texto de quem chama ('' sem vidas). A tela inicial só precisa de uma caixa .bp-sil
C.silhueta = () => { try { if (!CL.total()) return ''; const R = C.rua(); return A.silhueta(R.P.filter(p => p.k === 'l' || p.k === 'm').map(p => p.t), R.N); } catch (e) { return ''; } };
// em tela baixa, com os botões até o pé, ela sai: silhueta atrás de botão vira sujeira
let olho = null; const cabe = () => { const s = document.querySelector('#scr-title .bp-sil'), w = document.querySelector('#scr-title .title-btns'); if (s && w && w.offsetHeight) s.style.visibility = w.getBoundingClientRect().bottom > s.getBoundingClientRect().top + 14 ? 'hidden' : ''; };
const capa = () => { const c = document.getElementById('scr-title'); if (!c) return; let s = c.querySelector('.bp-sil'); const v = C.silhueta(); if (!v) { if (s) s.remove(); return; } if (!s) { s = document.createElement('div'); s.className = 'bp-sil'; s.setAttribute('aria-hidden', 'true'); c.insertBefore(s, c.firstChild); } s.innerHTML = v; cabe(); if (!olho && typeof ResizeObserver !== 'undefined') { const w = c.querySelector('.title-btns'); if (w) { olho = new ResizeObserver(cabe); olho.observe(c); olho.observe(w); } } };
const SC = B.screens; if (SC && SC.title && typeof document !== 'undefined' && document.getElementById) { const t0 = SC.title; SC.title = function () { const r = t0.apply(this, arguments); try { capa(); } catch (e) { console.error('bp capa', e); } return r; }; if (B.quando) B.quando(() => { try { if (B.ui && B.ui.cur === 'title') capa(); } catch (e) { } }); }

B.css(`
.bp-cena{position:relative;overflow:hidden;border-radius:18px;border:3px solid var(--ink,#1e1b2e);background:#bfe3ee;isolation:isolate}
.bp-ceu,.bp-ceu svg{position:absolute;inset:0;width:100%;height:100%}.bp-lon{position:absolute;left:0;top:0;height:100%;will-change:transform}.bp-lon svg{display:block;width:100%;height:100%}
.bp-rua{position:absolute;inset:0;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;overscroll-behavior-x:contain}.bp-rua::-webkit-scrollbar{display:none}
.bp-fita{position:relative;height:100%}
.bp-l{position:absolute;top:0;height:100%;padding:0;margin:0;border:0;background:none;display:block;border-radius:0;color:inherit}.bp-l svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}
.bp-l:focus-visible{outline:3px solid var(--ink,#1e1b2e);outline-offset:-6px;border-radius:12px}
.bp-l.on::after{content:'';position:absolute;left:50%;bottom:5%;width:0;height:0;margin-left:-9px;border:9px solid transparent;border-top:0;border-bottom:13px solid #ffc83d;filter:drop-shadow(0 0 2px #1e1b2e) drop-shadow(0 0 1px #1e1b2e);animation:bp-pula .7s ease-in-out infinite alternate}
.bp-l.novo svg{transform-origin:50% 77%;animation:bp-sobe .9s cubic-bezier(.3,1.5,.5,1) both}
.bp-mov{position:absolute;inset:0;overflow:hidden;pointer-events:none}.bp-mov svg{position:absolute;left:0;display:block;overflow:visible;animation:bp-vai 15s linear infinite}.bp-mov svg.v{animation-name:bp-vem}.bp-mov svg.p{animation:bp-anda 22s ease-in-out infinite alternate}
.bp-cena.chove::after{content:'';position:absolute;inset:-60px 0 0;pointer-events:none;opacity:.5;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='68' fill='none' stroke='%23fff' stroke-width='1.4' stroke-linecap='round'%3E%3Cpath d='M10 4l-3 14M34 14l-3 14M50 40l-3 14M20 46l-3 14'/%3E%3C/svg%3E");animation:bp-chuva .5s linear infinite}
.bp-ir{position:absolute;top:8px;min-height:36px;padding:0 12px;border-radius:12px;background:rgba(255,255,255,.86);color:#1e1b2e;font:600 13px var(--f-t)}.bp-ir.e{left:8px}.bp-ir.d{right:8px}.bp-ir::before{content:'';position:absolute;inset:-5px}
.bp-pl{margin-top:10px;padding:12px 12px 14px;border-radius:18px;background:var(--card);border:1px solid var(--line);min-height:148px}
.bp-pt{display:flex;align-items:center;gap:6px}.bp-pt>div{flex:1;min-width:0;text-align:center}.bp-pl h4{margin:0;font:600 19px/1.2 var(--f-t);overflow-wrap:anywhere}.bp-pt small{display:block;margin-top:2px;color:var(--tx2);font-weight:700;font-size:13px;line-height:1.3}
.bp-se{flex:none;width:44px;height:44px;border-radius:14px;background:var(--bg2);color:var(--tx);font:600 26px/1 var(--f-t)}.bp-se[disabled]{opacity:.35}
.bp-fr{margin:8px 4px 0;font-size:16px;line-height:1.45;text-align:center}.bp-fr small{display:block;margin-top:6px;color:var(--tx2);font-weight:700;font-size:13.5px}.bp-fa{margin:8px 0 0;font-size:14px;line-height:1.45;color:var(--tx2)}.bp-fa b{color:var(--tx)}
.bp-bt{display:flex;justify-content:center;margin-top:10px}.bp-pl.nm{text-align:center;border:2px dashed var(--ink,#1e1b2e)}:root[data-theme=dark] .bp-pl.nm{border-color:#ffc83d}
.bp-su{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:12px 0 10px}.bp-su button{min-height:44px;padding:6px 14px;border-radius:14px;background:var(--bg2);border:1px solid var(--line);color:var(--tx);font:600 16px var(--f-t)}.bp-su button:active{transform:scale(.97)}
.bp-fo{display:flex;gap:8px;margin:0}.bp-fo input{flex:1;min-width:0;min-height:46px;padding:0 12px;border-radius:14px;border:2px solid var(--line);background:var(--bg);color:var(--tx);font:600 16px var(--f-t)}.bp-li{min-height:44px;margin-top:4px;color:var(--tx2);font:600 14px var(--f-t);text-decoration:underline}
.bp-no{margin:10px 2px 12px;padding:10px 12px;border-radius:14px;background:light-dark(#f7efdc,#2f2a3c);font-size:15px;line-height:1.45}.bp-no b{display:block;font:600 13px var(--f-t);color:var(--tx2)}
.bp-ro{display:flex;flex-wrap:wrap;gap:8px}.bp-ro .btn{flex:1 1 140px}
.bp-im{display:block;width:100%;max-width:330px;margin:4px auto 0;border-radius:12px;border:3px solid var(--ink,#1e1b2e);-webkit-user-select:auto;user-select:auto}.bp-di{text-align:center;color:var(--tx2);font-size:14px;margin:8px 0 12px}
.bp-cr{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:-2px 0 12px;padding:8px 12px;border-radius:14px;border:1.5px dashed var(--line);background:none;color:var(--tx2);font-size:14px;line-height:1.3;text-align:left;font-weight:700}.bp-cr i{font-style:normal;font-size:18px;flex:none;width:26px}.bp-cr b{color:var(--tx)}.bp-cr[aria-pressed=true]{border-style:solid;border-color:var(--good);background:var(--card);color:var(--tx)}
.bp-fg{transform-box:fill-box;transform-origin:center;animation:bp-fogo 4.2s ease-out infinite;animation-delay:calc(var(--i)*-1.3s)}
.bp-sil{position:absolute;left:0;right:0;bottom:0;height:min(9vh,66px);color:var(--ink,#1e1b2e);opacity:.13;pointer-events:none;overflow:hidden;z-index:0}.bp-sil svg{display:block;width:100%;height:100%}
@keyframes bp-pula{to{transform:translateY(-5px)}}@keyframes bp-sobe{0%{transform:scaleY(.05)}100%{transform:none}}@keyframes bp-vai{from{transform:translateX(-130px)}to{transform:translateX(calc(var(--v,360px) + 60px))}}@keyframes bp-vem{from{transform:translateX(calc(var(--v,360px) + 60px)) scaleX(-1)}to{transform:translateX(-130px) scaleX(-1)}}@keyframes bp-anda{from{transform:translateX(-26px)}to{transform:translateX(30px)}}@keyframes bp-fogo{0%,8%{transform:scale(.05);opacity:0}16%{opacity:1}34%{transform:scale(1);opacity:1}60%,100%{transform:scale(1.12) translateY(5px);opacity:0}}@keyframes bp-chuva{to{background-position:-14px 68px}}
@media(prefers-reduced-motion:reduce){:root:not([data-mov=tudo]) .bp-mov svg{transform:translateX(38vw)}:root:not([data-mov=tudo]) .bp-mov svg.v{transform:translateX(62vw) scaleX(-1)}:root:not([data-mov=tudo]) .bp-mov svg.p{transform:none}}
:root[data-mov=menos] .bp-mov svg{transform:translateX(38vw)}:root[data-mov=menos] .bp-mov svg.v{transform:translateX(62vw) scaleX(-1)}:root[data-mov=menos] .bp-mov svg.p{transform:none}
`);
})();
