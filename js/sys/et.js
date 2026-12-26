/* BoboLife — Ser ET (3 de 3): um jogo curto fora da vida. Sete dias, três situações por dia, um relatório por noite.
   Textos em et_txt.js, desenhos em et_arte.js. Ordem de carga: et_txt.js → et_arte.js → et.js, depois de caramelo.js, gato.js e vidas_tela.js. Quem põe isto na tela inicial é outra.js.
   A suspeita não tem barra: são as seis peças do disfarce (J.L). Errou, solta uma. Toda noite a cola dá para uma. Errou com as seis soltas, caiu.
   Estado: B.meta.et = { cur: a partida em andamento em TEXTO | '', fam: a família da próxima visita em texto | '', n: visitas feitas, vi: situações já vistas (da mais antiga à última),
     fi: finais já vistos, r: os três últimos relatórios, um por linha, q: frases que já saíram, em texto }
   Tudo é texto porque a nuvem junta o meta campo a campo. Igual ao caramelo e ao gato, nada aqui toca em B.G nem no save da vida: o modo NÃO usa B.save/B.log/UI.act. */
'use strict';
(function () {
const B = window.B, ET = B.sys.et, A = ET.A, L = ET.L, IDS = ET.IDS;
const UI = () => B.ui, $ = id => document.getElementById(id), esc = s => B.esc(s);
const R = () => Math.random(), um = a => a[Math.floor(R() * a.length)], cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const mistura = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PECAS = Object.keys(ET.PECA), FINS = Object.keys(ET.FIM), PUB = ['rua', 'fila', 'elevador', 'onibus', 'balcao', 'praia'];
const sfx = s => { try { B.sfx(s); } catch (e) { } };
const treme = p => { try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
const lista = s => String(s || '').split(',').filter(Boolean);

// ===== ESTADO
const META = 'bobolife.meta.v1';
const st = () => { const m = B.meta && B.meta.et; return m && typeof m === 'object' && !Array.isArray(m) ? m : null; };
const casa = () => { if (!st()) B.meta.et = { cur: '', fam: '', n: 0, vi: '', fi: '', r: '' }; return B.meta.et; };
const grava = ja => { B.store.set(META, B.meta); if (B.cloud && B.cloud.schedule) B.cloud.schedule(ja ? 1 : 8000); };
const lej = s => { try { const o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
/* J = { v visita 0 a 2, fs semente da família, n nome, p placa, g modelo, k aparência, d dia 0 a 6, f fase: dia | noite | rel | bat | adeus | fim | geral, i situação do dia,
     S [as do dia], L [peças soltas], u [já usadas nesta visita], C [conclusões 'id.0'], e envelope 0 a 3, sb a avó já contou, x como acabou a visita anterior, z final, gz conclusão geral } */
let J = null;
const le = t => {
  const o = lej(t); if (!o || !Array.isArray(o.S) || !Array.isArray(o.L) || !Array.isArray(o.u) || !Array.isArray(o.C) || !ET.NOME[o.g]) return null;
  o.S = o.S.filter(x => L[x]); o.C = o.C.filter(x => conc(x)); o.L = o.L.filter(x => ET.PECA[x]); o.d = Math.max(0, Math.min(6, o.d | 0)); o.fs = o.fs | 0; o.k = Math.abs(o.k | 0); o.p = Math.max(0, o.p | 0); o.i = Math.max(0, o.i | 0); o.v = Math.max(0, Math.min(2, o.v | 0)); if (o.z && !ET.FIM[o.z]) o.z = ''; if (/^(fim|geral)$/.test(o.f) && !o.z) o.f = 'adeus'; return o;
};
const conc = x => { const [a, b] = String(x).split('.'); return L[a] && L[a].c[+b] ? L[a].c[+b] : ''; };
const guarda = () => { casa().cur = J ? JSON.stringify(J) : ''; grava(true); };
// a frase que ainda não saiu; quando acabam, começa de novo
const nova = (k, n) => { const s = casa(), q = lej(s.q) || {}; let v = Array.isArray(q[k]) ? q[k].filter(x => x < n) : []; let l = Array.from({ length: n }, (_, i) => i).filter(i => !v.includes(i)); if (!l.length) { const u = v[v.length - 1]; v = []; l = Array.from({ length: n }, (_, i) => i).filter(i => n < 2 || i !== u); } const i = um(l); v.push(i); q[k] = v; s.q = JSON.stringify(q); return i; };
const umaDe = (k, l) => l[nova(k, l.length)];

// ===== A FAMÍLIA, sempre a mesma para a mesma semente. Ela envelhece entre uma visita e outra
const dado = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MAIS = [0, 9, 21];
const familia = (fs, v) => {
  A.tom(fs + v); const q = dado(fs), F = {}, base = Math.floor(q() * 7), txb = Math.floor(q() * 4);
  for (const k of ['V', 'M', 'P', 'T', 'J', 'C', 'Z', 'D']) {
    const nm = ET.GENTE[k][Math.floor(q() * ET.GENTE[k].length)]; if (k === 'D') { F.D = { n: nm }; continue; }
    const sk = k === 'Z' ? Math.floor(q() * 7) : Math.max(0, Math.min(6, base + Math.floor(q() * 3) - 1)), g = 'PCZ'.includes(k) ? 'm' : 'f', id = ET.IDADE[k] + MAIS[v];
    F[k] = { n: nm, p: { id: 'et' + k + nm, g, first: nm, age: id, alive: true, bond: 55, av: { skin: sk, hair: Math.floor(q() * 4), style: Math.floor(q() * 6), eye: Math.floor(q() * 4), glasses: k === 'V' || q() < 0.2, beard: g === 'm' && k !== 'C' && q() < 0.6, tx: Math.max(0, Math.min(3, txb + Math.floor(q() * 2))), cs: Math.floor(q() * 100) } } };
    if (k === 'C' && v > 0) F.C.p.av.beard = true;
  }
  return F;
};
let F = null;
const nomeCompleto = o => `${o.n} ${ET.PLACA[o.p] ? ET.PLACA[o.p][0] : ET.PLACA[0][0]}`;
const fmt = s => String(s).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, m, f) => (J && J.g === 'f' ? f : m)).replace(/\{([A-Z]+)\}/g, (m, k) => (F && F[k] ? F[k].n : k === 'N' && J ? nomeCompleto(J) : k === 'SOB' && J ? (ET.PLACA[J.p] || ET.PLACA[0])[1] : k === 'K' && J ? (J.v > 1 ? 'doze' : 'nove') : m));

// ===== O SORTEIO DO DIA: primeiro o que nunca apareceu; depois, o mais antigo
const tipo = d => (d === 0 ? '1' : d < 5 ? 'u' : d === 5 ? 's' : 'd');
const sorteia = (d, v, usadas, vistas) => {
  const t = tipo(d), n = d === 6 ? 2 : 3, vn = String(v + 1), serve = id => { const s = L[id]; return (s.d.includes(t) || (d === 1 && s.d.includes('2'))) && (!s.v || s.v.includes(vn)) && !usadas.includes(id); };
  const pos = id => { const i = vistas.indexOf(id); return i < 0 ? -40 : i; }, nota = id => pos(id) + R() * 12;
  const l = IDS.filter(serve).map(id => [id, nota(id)]), S = [];
  const pega = f => { const c = l.filter(x => !S.includes(x[0]) && (!f || f(L[x[0]]))).map(x => [x[0], x[1] + (S.some(y => L[y].lu === L[x[0]].lu) ? 9 : 0)]).sort((a, b) => a[1] - b[1])[0]; if (c) S.push(c[0]); };
  if (d === 0) { if (v === 0) S.push('palma', 'origem'); else { pega(s => s.v === vn && s.lu === 'portao'); pega(s => s.v === vn); } }
  else if (d < 5) { const so = l.filter(x => L[x[0]].v && L[x[0]].v.includes(vn) && pos(x[0]) < 0); if (so.length && (d > 1 || so.length > 3)) pega(s => !!s.v); }
  while (S.length < n) { const a = S.length; pega(); if (S.length === a) break; }
  return S.sort((a, b) => (L[a].or || L[a].h) - (L[b].or || L[b].h) || (a === 'palma' ? -1 : b === 'palma' ? 1 : (L[b].d === '1') - (L[a].d === '1')));
};

// ===== O PALCO
let tok = 0, viva = false, tela = '', tocou = null, cenaAt = null;
const poe = (id, s) => { const e = $(id); if (e) e.innerHTML = s; };
const gente1 = (k, x, y, w, bond) => { const q = F[k]; if (!q) return ''; if (k === 'D') return cao(x, y, w); return B.avatar(Object.assign({}, q.p, { bond }), { plain: true }).replace(/^<svg[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet">`); };
const cao = (x, y, w) => { const D = B.sys.caramelo; let s = ''; try { if (D && D.dogG) s = D.dogG({ lk: { t: J.fs % 3, e: J.fs % 4, m: 0 }, v: J && J.v > 1 ? 1 : 0, f: 0, g: 0, rabo: 1 }); } catch (e) { } return s ? `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 -4 120 120">${s}</svg>` : ''; };
// quem está em cena, da esquerda para a direita, à direita do disfarce
const elenco = (q, bond) => {
  const l = q.split('').filter(k => k !== 'D'), k = l.length, w = k > 2 ? 104 : k > 1 ? 118 : 134, xs = k > 2 ? [146, 206, 266] : k > 1 ? [164, 246] : [196];
  return l.map((c, i) => [c, i]).sort((a, b) => (a[1] === 1 ? -1 : b[1] === 1 ? 1 : 0)).map(([c, i]) => gente1(c, xs[i], 272 - w, w, bond)).join('') + (q.includes('D') ? gente1('D', k ? 292 : 208, k ? 190 : 156, k ? 82 : 116) : '');
};
const disf = (e, x = -6, y = 132, k = 1.38) => `<g class="et-sac"><g id="etEu" transform="translate(${x} ${y}) scale(${k})">${A.disfarce({ g: J.g, k: J.k, L: J.L, e })}</g></g>`;
const quadro = (c, o = {}) => `${A.lugar(c.lu, c.h)}<g id="etGente">${elenco(c.q || '', o.b == null ? 58 : o.b)}</g>${disf(o.e || '')}${A.balao(c.id)}${A.frente(c.lu)}`, desenha = (c, o) => { cenaAt = c; poe('etS', quadro(c, o)); };
const reage = certo => { if (!cenaAt) return; poe('etGente', elenco(cenaAt.q || '', certo ? 92 : 24)); const e = $('etEu'); if (e) { e.innerHTML = A.disfarce({ g: J.g, k: J.k, L: J.L, e: certo ? 'ok' : 'sus' }); if (!certo) { const p = $('etPalco'); p.classList.remove('sacode'); void p.offsetWidth; p.classList.add('sacode'); } } };

// ===== O TEXTO E OS BOTÕES
let tecla = false;
const diz = l => { const e = $('etTxt'); if (!e) return; e.innerHTML = [].concat(l).filter(Boolean).map(x => (typeof x === 'string' ? `<p>${esc(fmt(x))}</p>` : `<p class="${x.c}">${esc(fmt(x.t))}</p>`)).join(''); e.scrollTop = 0; e.classList.remove('mais'); setTimeout(sobra, 60); };
const sobra = () => { const e = $('etTxt'); if (!e) return false; const n = e.scrollHeight - e.clientHeight - e.scrollTop > 9; e.classList.toggle('mais', n); return n; };
const botoes = (l, cls = '') => {
  const e = $('etBts'); if (!e) return; tocou = null; e.className = 'et-bts ' + cls;
  e.innerHTML = l.map((b, i) => `<button class="btn ${b.c || ''}" data-i="${i}">${esc(fmt(b.t))}</button>`).join('');
  e.querySelectorAll('button').forEach(x => { x.onclick = () => { sfx('tap'); l[+x.dataset.i].fn(); }; });
  if (tecla && l.length) e.querySelector('button').focus({ preventScroll: true });
};
const cont = (fn, t = 'Continuar') => { const k = tok; let ok = false; const f = () => { if (ok || k !== tok) return; if (sobra()) { const e = $('etTxt'); e.scrollTop += e.clientHeight - 34; sobra(); return; } ok = true; fn(); }; botoes([{ t, c: 'primary', fn: f }]); setTimeout(() => { if (!ok && k === tok) tocou = f; }, 400); };
const clica = (id, fn) => { const e = $(id); if (e) e.onclick = () => { sfx('tap'); fn(); }; };
const folha = (html, cls = '') => { const e = $('etEsc'); if (!e) return; e.innerHTML = html; e.hidden = !html; e.className = 'et-esc ' + cls; e.scrollTop = 0; const pn = document.querySelector('#scr-et .et-pan'); if (pn) pn.style.visibility = html ? 'hidden' : ''; tocou = null; if (html && tecla) { const b = e.querySelector('button'); if (b) b.focus({ preventScroll: true }); } };
const topo = t => { const e = $('etTit'); if (e) e.textContent = t || (J ? `${ET.DIAS[J.d]}${tela === 'dia' && cenaAt ? ', ' + (cenaAt.h === 2 && cenaAt.or < 2 ? 'fim da tarde' : ET.HORA[cenaAt.h]) : tela === 'noite' ? ', à noite' : ''}` : 'Ser ET'); const d = $('etDias'); if (d) { d.innerHTML = J && tela !== 'inicio' ? ET.DIAS.map((_, i) => `<i class="${i < J.d ? 'foi' : i === J.d ? 'ja' : ''}"></i>`).join('') : ''; d.setAttribute('aria-label', J ? `Dia ${J.d + 1} de 7` : ''); } };

// ===== UM DIA
const segue = () => { // retoma de onde parou
  ++tok; folha(''); if (J.f === 'dia') return cena(); if (J.f === 'noite') return noite(); if (J.f === 'rel') return relato(); if (J.f === 'bat') return batida(); if (J.f === 'adeus') return adeus(); if (J.f === 'fim') return fim(); return geral();
};
const fase = f => { J.f = f; guarda(); segue(); };
const cena = () => {
  if (!J.S.length) { J.S = sorteia(J.d, J.v, J.u, lista(casa().vi)); J.i = 0; guarda(); }
  if (J.i >= J.S.length) return fase(J.d < 6 ? 'noite' : 'rel');
  const c = L[J.S[J.i]]; tela = 'dia'; desenha(c); topo(); diz(c.t); botoes(mistura([0, 1, 2]).map(i => ({ t: c.o[i][0], c: 'op', fn: () => responde(c, i) })));
};
const solta = n => { const l = []; for (let k = 0; k < n; k++) { const q = PECAS.filter(x => !J.L.includes(x)); if (!q.length) break; const x = um(q); J.L.push(x); l.push(x); } return l; };
const responde = (c, i) => {
  ++tok; const [op, r, s] = c.o[i], cai = s > 0 && J.L.length >= PECAS.length, rua = PUB.includes(c.lu), t = [{ c: 'et-op', t: op }, r]; J.u.push(c.id); J.i++;
  const m = casa(); m.vi = lista(m.vi).filter(x => x !== c.id && L[x]).concat(c.id).join(',');
  if (cai) { J.z = rua ? 'figura' : 'casa'; J.f = 'fim'; guarda(); reage(false); sfx('bad'); treme([30, 50, 60]); t.push({ c: 'et-sol', t: umaDe('caiu' + J.z, ET.CAIU[J.z]) }); diz(t); return cont(segue, 'E agora?'); }
  if (s > 0) for (const x of solta(s)) { const l = ET.PECA[x][1][rua ? 'r' : 'c']; t.push({ c: 'et-sol', t: umaDe(x + (rua ? 'r' : 'c'), l) }); }
  guarda(); reage(!s); sfx(s ? 'bad' : 'good'); if (s) treme(18); diz(t); cont(cena);
};

// ===== A NOITE: a cola e a avó
const noite = () => {
  tela = 'noite'; const V = ET.AVO[J.v][J.d], tubo = J.d === 2; let vezes = tubo ? 2 : 1; cenaAt = { lu: 'quarto', h: 2 }; topo();
  const mostra = e => poe('etS', `${A.lugar('quarto', 2)}${disf(e, 92, 104, 1.62)}`), depois = l => { diz(l.concat(V ? { c: 'et-avo', t: V } : [])); cont(() => { J.co = 0; fase('rel'); }, 'Escrever o relatório'); };
  if (!J.L.length || J.co >= vezes) { mostra('ok'); return depois(J.L.length ? [] : [umaDe('int', ET.INTEIRO)]); }
  const pede = pre => {
    mostra(''); diz([pre, tubo && !J.co ? 'No espelho, você confere o disfarce. Hoje a cola dá para duas peças. Por onde começa?' : tubo ? 'Ainda dá para mais uma.' : 'No espelho, você confere o disfarce. A cola dá para uma peça só. Qual?']);
    botoes(J.L.map(x => ({ t: cap(ET.PECA[x][0]), c: 'peca', fn: () => { ++tok; J.L = J.L.filter(y => y !== x); J.co = (J.co || 0) + 1; guarda(); sfx('pop'); treme(12); mostra('ok'); const f = umaDe('cola', ET.COLA); if (J.co < vezes && J.L.length) pede(f); else depois([f]); } })), 'dupla');
  };
  pede();
};

// ===== O RELATÓRIO DA NOITE
const papel = (cab, sub, corpo, pe = '') => `<div class="et-folha"><header><b>${esc(cab)}</b><span>${esc(sub)}</span></header>${corpo}</div>${pe}`;
const opcoesDoDia = () => {
  const ja = J.C, l = J.S.map(id => id + '.' + (R() < 0.5 ? 0 : 1)); if (l.length < 3 && J.S.length) { const id = um(J.S), a = l.find(x => x.startsWith(id + '.')); l.push(id + '.' + (a.endsWith('.0') ? 1 : 0)); }
  return l.filter(x => conc(x) && !ja.includes(x));
};
const tiras = l => `<div class="et-tiras">${l.map((x, i) => `<button type="button" class="et-tira" data-i="${i}">${esc(x)}</button>`).join('')}</div>`;
// a Central, à espera, embaixo do papel
const NAVE = `<svg class="et-nv" viewBox="0 0 360 120" aria-hidden="true">${A.f.rep(15, i => A.f.c((i * 83 + 20) % 352, (i * 47 + 9) % 112, i % 4 ? 1 : 1.8, '#fff', ' opacity=".7"'))}<g class="et-boia">${A.nave(180, 52, 1.1, 0)}</g></svg>`;
const relato = () => {
  tela = 'rel'; topo(`${ET.DIAS[J.d]}, relatório`); if (!J.R || !J.R.length) { J.R = opcoesDoDia(); guarda(); } const l = J.R; if (!l.length) return passaDia();
  folha(papel(`Relatório ${J.d + 1} de 7`, `De: ${nomeCompleto(J)}. Para: a Central.`, `<h2>O que você descobriu hoje?</h2>${tiras(l.map(conc))}`, NAVE), 'papel');
  document.querySelectorAll('#etEsc .et-tira').forEach(b => { b.onclick = () => {
    if (document.querySelector('.et-tira.foi')) return; const k = tok; sfx('good'); treme(10); J.C.push(l[+b.dataset.i]); J.R = null; const resp = umaDe('cen', ET.CENTRAL); if (J.d === 5) J.f = 'bat'; else if (J.d === 6) J.f = 'adeus'; else { J.d++; J.S = []; J.i = 0; J.f = 'dia'; } guarda();
    b.classList.add('foi'); b.setAttribute('aria-pressed', 'true'); b.insertAdjacentHTML('beforeend', '<i class="et-car">Enviado</i>'); document.querySelectorAll('#etEsc .et-tira:not(.foi)').forEach(x => { x.disabled = true; x.classList.add('some'); });
    setTimeout(() => { if (k !== tok) return; const e = $('etEsc'), nv = e.querySelector('.et-nv'); if (nv) nv.remove(); if (e.scrollHeight > e.clientHeight - 150) e.querySelectorAll('.et-tira.some').forEach(x => x.remove()); e.insertAdjacentHTML('beforeend', `<p class="et-resp"><b>Central:</b> ${esc(resp)}</p><div class="et-fb"><button class="btn primary" id="etAm">${J.f === 'dia' ? ET.DIAS[J.d] : J.f === 'bat' ? 'Dormir' : 'Fazer a mala'}</button>${J.f === 'dia' ? '<button class="btn ghost" id="etPara">Parar por aqui e voltar depois</button>' : ''}</div>`); clica('etAm', segue); clica('etPara', ET.sai); if (tecla) $('etAm').focus(); else e.scrollTo({ top: e.scrollHeight, behavior: 'smooth' }); }, 650);
  }; });
};
const passaDia = () => { if (J.d >= 6) return fase('adeus'); if (J.d === 5) return fase('bat'); J.d++; J.S = []; J.i = 0; fase('dia'); };

// ===== TRÊS DA MANHÃ
const batida = () => {
  tela = 'noite'; topo('Sábado, 3h'); cenaAt = { lu: 'quarto', h: 2 }; const T = ET.BATIDA, so = () => poe('etS', `<g>${A.lugar('quarto', 2)}<rect width="360" height="270" fill="#0c0a1c" opacity=".38"/></g>${disf('', 20, 118, 1.5)}`), com = b => poe('etS', `${A.lugar('quarto', 2)}${gente1('V', 190, 132, 140, b)}${disf('ok')}`);
  const passa = () => { J.d = 6; J.S = []; J.i = 0; fase('dia'); }; so(); if (J.v === 2) com(60); diz(T.t[J.v]);
  const abre = () => { ++tok; const k = J.v === 2 ? 'tres' : J.sb === 2 ? 'dois' : J.sb === 1 ? 'esq' : 'novo', l = T[k]; let i = 0; const anda = () => { com(95); if (i === 0) sfx('ach'); diz(l[i++]); if (i < l.length) return cont(anda); J.e = k === 'tres' ? 3 : k === 'dois' ? 2 : 1; J.sb = Math.max(1, J.sb || 0); guarda(); cont(passa, 'Guardar o envelope'); }; anda(); };
  botoes([{ t: J.v === 2 ? 'Sentar também' : 'Abrir a porta', c: 'op', fn: abre }, { t: 'Fingir que dorme', c: 'op', fn: () => { ++tok; so(); diz(T.nao[J.v]); cont(passa, 'Domingo'); } }]);
};

// ===== O PORTÃO
const adeus = () => {
  tela = 'dia'; const c = { lu: 'portao', h: 2, q: 'MPC' }; desenha(c, { b: 70 }); $('etS').insertAdjacentHTML('afterbegin', ''); poe('etGente', A.nave(70, 58, 0.8) + elenco('MPC', 70)); topo('Domingo, 21h'); diz(ET.PORTAO[0][J.v]);
  botoes(ET.PORTAO[1].filter(x => x[0] !== 'avo' || J.e).map(([k, t]) => ({ t, c: 'op', fn: () => { J.z = k; sfx('ach'); fase('fim'); } })));
};

// ===== O FINAL
const doFim = () => { const X = ET.FIM[J.z], i = J.z === 'avo' ? Math.max(1, J.e || 1) - 1 : J.v; return { X, t: X.t[Math.min(i, X.t.length - 1)], s: fmt(Array.isArray(X.s) ? X.s[J.z === 'avo' && i === 0 ? [0, 3, 4][J.v] : Math.min(i, X.s.length - 1)] : X.s) }; };
const real = (x, y, k, e) => `<g transform="translate(${x} ${y}) scale(${k})">${A.real({ k: J.k, e })}</g>`;
const quadroFim = () => {
  const z = J.z, G = (q, b = 90) => elenco(q, b), f = A.f;
  const s = z === 'tchau' ? A.lugar('portao', 2) + A.nave(82, 66, 1.15) + G('MPC') + gente1('D', 62, 184, 88) : z === 'visita' ? A.lugar('planeta') + G('TPM') + real(-6, 132, 1.38, 'ok') : z === 'fica' ? A.lugar('noite', 2) + A.nave(110, 52, 0.7, 0) + G('VZ') + disf('ok') : z === 'casa' ? A.lugar('mesa', 2) + G('PMT') + real(-6, 132, 1.38, '') + A.frente('mesa')
    : z === 'figura' ? f.r(0, 0, 360, 270, '#d9f2e4') + f.rep(7, i => f.rep(5, j => f.c(i * 60 + (j % 2) * 30, j * 62 + 12, 3, '#b4dfc8'))) + `<g transform="translate(76 34) rotate(-5) scale(2)"><g stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${A.real({ k: J.k, e: 'ok' })}</g>${A.real({ k: J.k, e: 'ok' })}</g>` + f.tx(262, 250, 'BOM DIA', 36, '#fff', ' stroke="#2b2230" stroke-width="9" paint-order="stroke" transform="rotate(-5 262 250)"')
      : (J.e === 3 ? f.r(0, 0, 360, 270, '#2f3550') + `<g transform="rotate(-3 180 135)">${f.r(34, 30, 292, 208, '#fff', 3) + f.r(46, 42, 268, 164, '#e2c39a')}<svg x="46" y="42" width="268" height="164" viewBox="0 0 268 164">${f.r(6, 92, 256, 90, '#5c8f7e', 16) + ['P', 'T', 'Z', 'M', 'J', 'C'].map((k, i) => gente1(k, -8 + i * 46, i % 2 ? 34 : 58, 78, 95)).join('') + gente1('V', 94, 78, 92, 95)}</svg></g>` : J.e === 2 ? A.lugar('cozinha', 2) + G('V') + f.r(-5, 226, 200, 50, '#c9cdd3', 3) + f.g('translate(92 214)', f.el(0, 10, 66, 9, '#fff') + f.p('M-46 8V-22Q-46 -36 0 -36T46 -22V8Q46 16 0 16T-46 8Z', '#c9813f') + f.p('M-46 -20Q-46 -36 0 -36T46 -20Q36 -8 24 -18T0 -12T-24 -18T-46 -20Z', '#6b3a1e'))
        : f.r(0, 0, 360, 270, '#2f3550') + f.rep(14, i => f.c((i * 83 + 20) % 350, (i * 47 + 14) % 250, 1.2, '#fff')) + `<g transform="rotate(-6 180 135)">${f.r(62, 58, 236, 154, '#e9b94a', 5) + f.p('M62 62L180 152L298 62', '#f2cd70') + f.st('M62 62L180 152L298 62', '#b98a24', 2.4) + f.c(180, 148, 15, '#c0392b') + f.tx(180, 153, '61', 13, '#fff') + f.r(88, 176, 84, 5, '#b98a24', 2) + f.r(88, 188, 58, 5, '#b98a24', 2)}</g>`);
  return `<svg viewBox="0 0 360 270" class="et-qf" aria-hidden="true">${s}</svg>`;
};
const fim = () => {
  tela = 'fim'; const { X, t, s } = doFim(); topo('O final'); const m = casa(), ja = lista(m.fi); if (!ja.includes(J.z)) { m.fi = ja.concat(J.z).join(','); grava(); }
  folha(`<div class="et-fim">${quadroFim()}<h2>${esc(X.n)}</h2>${t.map(x => `<p>${esc(fmt(x))}</p>`).join('')}<i class="et-car g">${esc(s)}</i><div class="et-fb"><button class="btn primary" id="etUlt">Escrever a última página</button></div></div>`, 'noite'); clica('etUlt', () => fase('geral')); sfx('ach');
};
const geral = () => {
  tela = 'rel'; topo('Última página'); if (!Array.isArray(J.G) || J.G.length < 3) { J.G = [0, 1, 2].map(() => nova('ger', ET.GERAL.length)).filter((x, i, a) => a.indexOf(x) === i); guarda(); }
  folha(papel('Relatório final', `De: ${nomeCompleto(J)}. Para: a Central.`, `<h2>E a conclusão geral?</h2>${tiras(J.G.map(i => ET.GERAL[i]))}`, NAVE), 'papel');
  document.querySelectorAll('#etEsc .et-tira').forEach(b => { b.onclick = () => { sfx('good'); J.gz = J.G[+b.dataset.i]; termina(); }; });
};

// ===== O RELATÓRIO INTEIRO
const resumo = o => ({ v: o.v, n: o.n, p: o.p, g: o.g, k: o.k, L: o.L, C: o.C, z: o.z, s: doFim().s, w: o.gz, d: o.d });
const termina = () => {
  const m = casa(), q = resumo(J); m.n = (m.n || 0) + 1; m.r = [JSON.stringify(q)].concat(String(m.r || '').split('\n').filter(Boolean)).slice(0, 3).join('\n');
  m.fam = J.v < 2 ? JSON.stringify({ v: J.v + 1, fs: J.fs, n: J.n, p: J.p, g: J.g, k: J.k, x: J.z, sb: J.z === 'avo' ? 2 : J.sb || 0 }) : ''; m.cur = ''; J = null; grava(true); pagina(q, true);
};
ET.relatorios = () => String((st() || {}).r || '').split('\n').map(lej).filter(q => q && Array.isArray(q.C) && ET.FIM[q.z]);
const linhasDe = q => q.C.map((x, i) => [ET.DIAS[i], conc(x)]).filter(x => x[1]);
const ANO = ['Primeira visita', 'Segunda visita', 'Terceira visita'];
const textoDe = q => ['👽 Relatório de campo: os humanos', `Pesquisador${q.g === 'f' ? 'a' : ''}: ${nomeCompleto(q)} (nome de campo)`, ''].concat(linhasDe(q).map(([d, t]) => `${d}: ${t}`), q.C.length < 7 ? [ET.RESTO] : [], ['', `Conclusão geral: ${ET.GERAL[q.w] || ET.GERAL[0]}`, `Situação: ${q.s}`]).join('\n');
const pagina = (q, novo) => {
  ++tok; tela = 'fim'; topo('Relatório completo'); const l = linhasDe(q), f = lej((st() || {}).fam);
  folha(`<div class="et-folha final"><header><b>Relatório de campo</b><span>Objeto: humanos. Local: uma casa no Brasil.</span></header><div class="et-id"><div class="et-34">${A.svg(q.z === 'casa' || q.z === 'figura' ? A.real({ k: q.k, e: '' }) : A.disfarce({ g: q.g, k: q.k, L: q.L }), '8 -8 84 104')}</div><p><b>${esc(nomeCompleto(q))}</b><small>nome de campo</small><small>${ANO[q.v] || ANO[0]}, ${l.length === 7 ? 'sete dias' : l.length === 1 ? 'um dia' : l.length ? l.length + ' dias' : 'poucas horas'}</small></p></div><ol>${l.map(([d, t]) => `<li><b>${d}</b>${esc(t)}</li>`).join('')}${l.length < 7 ? `<li class="res">${esc(ET.RESTO)}</li>` : ''}</ol><div class="et-ger"><b>Conclusão geral</b>${esc(ET.GERAL[q.w] || ET.GERAL[0])}</div><i class="et-car g">${esc(q.s)}</i><em>BoboLife</em></div>
  <div class="et-fb"><button class="btn primary" id="etImg">Guardar a página</button><button class="btn" id="etCop">Copiar o texto</button>${novo ? `<button class="btn" id="etMais">${f ? (f.v > 1 ? 'Voltar lá, doze anos depois' : 'Voltar lá, nove anos depois') : 'Visitar outra família'}</button>` : ''}<button class="btn ghost" id="etTi">Tela inicial</button></div>`, 'papel');
  clica('etImg', () => imagem(q, $('etImg'))); clica('etCop', async () => { const b = $('etCop'); if (await B.copia(B.convida(textoDe(q))) && b.isConnected) b.textContent = 'Copiado'; }); clica('etMais', inicio); clica('etTi', ET.sai); if (novo) sfx('ach');
};
const carrega = s => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = s; });
const pinta = async q => {
  const W = 1080, M = 84, cv = document.createElement('canvas'), x = cv.getContext('2d'), T = 'Fredoka, Nunito, sans-serif', N = 'Nunito, system-ui, sans-serif', l = linhasDe(q).concat(q.C.length < 7 ? [['', ET.RESTO]] : []);
  const quebra = (t, f, w) => { x.font = f; const o = []; let a = ''; for (const p of String(t).split(' ')) { const b = a ? a + ' ' + p : p; if (x.measureText(b).width > w && a) { o.push(a); a = p; } else a = b; } o.push(a); return o; };
  const fL = `600 35px ${N}`, fG = `600 44px ${T}`, bl = l.map(([d, t]) => [d, quebra(t, fL, W - 2 * M - 60)]), ge = quebra(ET.GERAL[q.w] || ET.GERAL[0], fG, W - 2 * M - 140), nm = quebra(nomeCompleto(q), `600 50px ${T}`, W - 2 * M - 330);
  let H = 560; for (const [d, b] of bl) H += (d ? 40 : 0) + b.length * 46 + 26; H += 110 + ge.length * 56 + 200; cv.width = W; cv.height = H;
  x.fillStyle = '#1b2440'; x.fillRect(0, 0, W, H); x.fillStyle = '#fbf6e6'; x.fillRect(36, 36, W - 72, H - 72); x.textBaseline = 'alphabetic'; x.fillStyle = '#2b2230'; x.font = `700 68px ${T}`; x.fillText('Relatório de campo', M, 142); x.fillStyle = '#6d6274'; x.font = `600 31px ${N}`; x.fillText('Objeto: humanos. Local: uma casa no Brasil.', M, 190); x.fillStyle = '#2b2230'; x.fillRect(M, 216, W - 2 * M, 4);
  const sv = (q.z === 'casa' || q.z === 'figura' ? A.real({ k: q.k, e: '' }) : A.disfarce({ g: q.g, k: q.k, L: q.L })), im = await carrega('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="520" viewBox="8 -8 84 104">${sv}</svg>`));
  x.fillStyle = '#bfe3d2'; x.fillRect(M, 252, 194, 240); x.drawImage(im, M, 252, 194, 240); x.strokeStyle = '#fff'; x.lineWidth = 12; x.strokeRect(M, 252, 194, 240); x.strokeStyle = '#cfc4ae'; x.lineWidth = 2; x.strokeRect(M - 7, 245, 208, 254);
  x.fillStyle = '#2b2230'; x.font = `600 50px ${T}`; nm.forEach((t, i) => x.fillText(t, M + 236, 326 + i * 56)); x.fillStyle = '#6d6274'; x.font = `600 31px ${N}`; x.fillText('nome de campo', M + 236, 326 + nm.length * 56 - 12); x.fillText(ANO[q.v] || ANO[0], M + 236, 326 + nm.length * 56 + 30);
  let y = 560; for (const [d, b] of bl) { if (d) { x.fillStyle = '#3f8f3a'; x.font = `600 28px ${T}`; x.fillText(d, M, y); y += 40; } x.fillStyle = '#2b2230'; x.font = fL; for (const t of b) { x.fillText(t, M, y); y += 46; } y += 26; }
  const h = ge.length * 56 + 96; x.fillStyle = '#dff0d2'; x.fillRect(M, y - 26, W - 2 * M, h); x.fillStyle = '#3f8f3a'; x.font = `600 28px ${T}`; x.fillText('Conclusão geral', M + 34, y + 20); x.fillStyle = '#2b2230'; x.font = fG; ge.forEach((t, i) => x.fillText(t, M + 34, y + 76 + i * 56)); y += h + 50;
  x.save(); x.translate(M + 20, y + 26); x.rotate(-0.035); let z = 34; x.font = `600 ${z}px ${T}`; while (x.measureText(q.s).width > 640 && z > 20) x.font = `600 ${--z}px ${T}`; const w = x.measureText(q.s).width; x.strokeStyle = x.fillStyle = '#c0392b'; x.lineWidth = 5; x.strokeRect(-18, -44, w + 36, 64); x.fillText(q.s, 0, 0); x.restore(); x.textAlign = 'right'; x.fillStyle = '#6d6274'; x.font = `600 34px ${T}`; x.fillText(B.MARCA, W - M, H - 74); return cv;
};
const imagem = async (q, bt) => {
  const txt = bt.textContent; bt.disabled = true;
  try {
    const cv = await pinta(q), blob = await new Promise(r => cv.toBlob(r, 'image/png')), nome = 'bobolife-relatorio-et.png'; let arq = null; try { arq = new File([blob], nome, { type: 'image/png' }); } catch (e) { }
    bt.textContent = await B.mandaImg(blob, nome, '👽 Um ET passou sete dias entre nós e escreveu isto.') === 'baixou' ? 'Página guardada' : 'Prontinho';
  } catch (e) { console.error('et imagem', e); bt.textContent = 'Não deu para guardar'; }
  bt.disabled = false; setTimeout(() => { if (bt.isConnected) bt.textContent = txt; }, 2600);
};

// ===== ENTRAR E SAIR
const novoNome = o => { let a = o.n, b = o.p; while (a === o.n) a = um(ET.NOME[o.g]); while (b === o.p) b = Math.floor(R() * ET.PLACA.length); o.n = a; o.p = b; return o; };
const zera = o => Object.assign({ v: 0, d: 0, f: 'dia', i: 0, S: [], L: [], u: [], C: [], e: 0, sb: 0, x: '', z: '', co: 0 }, o);
const foto = o => `<div class="et-ret">${A.svg(A.disfarce({ g: o.g, k: o.k, L: [], e: o.e }), '-2 -8 122 106')}</div>`;
let rasc = null;
const inicio = outra => {
  ++tok; tela = 'inicio'; const f = outra ? null : lej(casa().fam); J = null; F = null; topo('Ser ET');
  if (f && ET.NOME[f.g] && ET.FIM[f.x]) {
    J = zera({ v: f.v > 1 ? 2 : 1, fs: f.fs, n: f.n, p: f.p, g: f.g, k: f.k, x: f.x, sb: f.sb || 0 }); F = familia(J.fs, J.v); topo('Ser ET');
    folha(`<div class="et-cx"><h2>${ET.ABRE[J.v].split(',')[0]}</h2>${foto(J)}<p>${esc(fmt(ET.FIM[f.x].p))}</p><button class="btn primary big" id="etVai">Descer</button><button class="btn ghost" id="etOut">Visitar outra família</button></div>`, 'noite'); clica('etVai', comeca); clica('etOut', () => inicio(true)); return;
  }
  const o = rasc = rasc || novoNome({ g: R() < 0.5 ? 'm' : 'f', k: Math.floor(R() * 6144), n: '', p: -1 });
  const des = () => {
    folha(`<div class="et-cx"><h2>Ser ET</h2>${foto(o)}<p class="et-nm"><b>${esc(nomeCompleto(o))}</b><small>${esc(ET.ABRE[3])}</small></p><div class="et-gen"><button type="button" id="etCara">Outra cara</button><button type="button" id="etNom">Outro nome</button></div><p>${esc(ET.ABRE[0])}</p><button class="btn primary big" id="etVai">Descer</button></div>`, 'noite');
    clica('etCara', () => { const g = o.g; o.g = g === 'm' ? 'f' : 'm'; o.k = Math.floor(R() * 6144); novoNome(o); des(); }); clica('etNom', () => { novoNome(o); des(); });
    clica('etVai', () => { J = zera({ fs: outraGente(), n: o.n, p: o.p, g: o.g, k: o.k }); rasc = null; F = familia(J.fs, 0); comeca(); });
  }; des();
};
// a família nova não repete os nomes da última
const outraGente = () => { const m = casa(), a = m.uf ? familia(m.uf, 0) : null; let s = 1; for (let i = 0; i < 60; i++) { s = 1 + Math.floor(R() * 1e9); if (!a) break; const b = familia(s, 0); if (Object.keys(b).every(k => b[k].n !== a[k].n)) break; } m.uf = s; return s; };
const comeca = () => { guarda(); segue(); };
const retoma = () => {
  tela = 'entre'; topo(); const c = J.C.length ? conc(J.C[J.C.length - 1]) : ''; let q = 0;
  folha(`<div class="et-cx"><h2>${esc(ET.DIAS[J.d])}</h2>${foto(J)}${c ? `<p>Do seu último relatório:</p><p class="et-cit">${esc(c)}</p>` : `<p>${esc(nomeCompleto(J))} chegou agora há pouco.</p>`}<button class="btn primary big" id="etVai">Continuar</button><button class="btn ghost" id="etOut">Começar de novo</button></div>`, 'noite');
  clica('etVai', segue); clica('etOut', () => { if (!q++) { $('etOut').textContent = 'Perder esta visita? Toque de novo'; return; } casa().cur = ''; J = null; grava(true); inicio(); });
};
const MEXE = ['Não mexe. Solta.', 'Você confere se está tudo no lugar.', 'Coçou. Coça sempre onde é costura.', 'Você pisca de lado. Ninguém viu.', 'O manual proíbe tocar no próprio rosto.'];
let notaT = 0;
const nota = s => { const e = $('etNota'); if (!e) return; e.textContent = s; e.classList.add('on'); clearTimeout(notaT); notaT = setTimeout(() => e.classList.remove('on'), 1900); };
const secao = () => {
  if ($('scr-et')) return; const s = document.createElement('section'); s.id = 'scr-et'; s.className = 'scr';
  s.innerHTML = '<header class="et-top"><button id="etSai" aria-label="Voltar para a tela inicial">‹</button><b id="etTit">Ser ET</b><span id="etDias" role="img"></span></header><div class="et-meio"><div class="et-palco" id="etPalco"><svg id="etS" viewBox="0 0 360 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><p id="etNota" role="status"></p></div><div class="et-pan"><div id="etTxt" aria-live="polite"></div><div class="et-bts" id="etBts"></div></div><div class="et-esc" id="etEsc" hidden></div></div>';
  $('app').insertBefore(s, $('sheet') || null); clica('etSai', () => ET.sai()); $('etTxt').onscroll = sobra;
  $('etPalco').onclick = e => { tecla = false; if (tocou) { sfx('tap'); return tocou(); } if (tela === 'dia' && e.target.closest && e.target.closest('#etEu')) { sfx('pop'); nota(um(MEXE)); } };
  s.addEventListener('pointerdown', () => { tecla = false; });
  document.addEventListener('keydown', e => { if (!viva) return; tecla = true; if (e.key === 'Escape') { e.stopPropagation(); ET.sai(); } });
};
ET.cur = () => { const s = st(); return s && s.cur ? le(s.cur) : null; };
const musica = () => { try { const T = B.music && B.music.T; if (T && T.moodFor && !T.moodFor._et) { const m0 = T.moodFor; T.moodFor = function (s) { return s && s.screen === 'et' ? (tela === 'noite' || tela === 'fim' ? 'elder' : 'kid') : m0.apply(this, arguments); }; T.moodFor._et = true; } } catch (e) { } };
const entra = () => { secao(); musica(); if (UI().close) UI().close(); UI().show('et'); viva = true; ++tok; folha(''); diz(''); botoes([]); poe('etS', ''); };
ET.abre = () => { entra(); J = ET.cur(); if (J) { F = familia(J.fs, J.v); retoma(); } else inicio(); };
ET.mostra = i => { const q = ET.relatorios()[i || 0]; if (!q) return ET.abre(); entra(); J = null; pagina(q, false); };
ET.sai = () => { ++tok; viva = false; tocou = null; J = null; F = null; folha(''); B.screens.title(); };
ET.st = st; ET.FINS = FINS; ET.ET_nome = nomeCompleto;
ET._ = { quadro, poe: (j, v) => { J = zera(j); F = familia(J.fs, J.v); return J; }, quadroFim: () => quadroFim(), le, sorteia, familia, conc, pinta, linhasDe, textoDe, get J() { return J; }, get tela() { return tela; } };

// ===== NA VIDA COMUM: alguém pergunta das palmas. Uma linha, no lugar de uma de rotina, no máximo uma vez
// Só para quem já mandou um relatório. Quem decide é a marca G.et, posta na infância: depois disso a vida não olha mais para o meta, e o "E se?" conta a mesma
B.on('year', g => { if (g.et == null && g.me.age < 9 && ET.relatorios().length) g.et = 1; });
B.ev({
  id: 'et_palma', min: 9, max: 92, p: 0.02, once: true, cor: 2, dx: 'O vizinho novo', icon: '👏', cond: g => !!g.et && !g.prison && !g.royal && g.country === 'BR' && !(B.away && B.away()) && !!B.sys.home && B.sys.home.where(g) !== 'sem',
  fx: () => { const i = B.rand(0, 3), j = B.rand(0, ET.PLACA.length - 1); return ET.VIDA[i >> 1][i & 1].replace('{N}', `${ET.NOME.m[j % 6]} ${ET.PLACA[j][0]}`); }
});

// ===== ESTILO
B.css(`
#scr-et{overflow:hidden;user-select:none;-webkit-user-select:none}
.et-top{flex:none;display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top)) 14px 6px 4px;min-height:46px}
.et-top button{flex:none;width:44px;height:44px;font:600 30px/1 var(--f-t);color:var(--tx);border-radius:12px;padding:0 0 4px}
.et-top b{flex:1;min-width:0;font:600 16px/1.15 var(--f-t)}
#etDias{flex:none;display:flex;gap:4px}
#etDias i{width:9px;height:9px;border-radius:50%;border:2px solid var(--tx2);box-sizing:border-box}
#etDias .foi{background:var(--tx2)}#etDias .ja{background:#7ccf63;border-color:var(--tx)}
.et-meio{position:relative;flex:1;min-height:0;display:flex;flex-direction:column}
.et-palco{position:relative;flex:0 1 auto;width:100%;aspect-ratio:360/270;min-height:150px;overflow:hidden;background:#17121f}
#etS{position:absolute;inset:0;width:100%;height:100%;display:block}
#scr-et svg,.et-34 svg{--tg:0}
.et-pan{flex:1 0 auto;max-height:100%;min-height:0;display:flex;flex-direction:column;padding:13px 16px calc(14px + env(safe-area-inset-bottom));gap:11px;overflow:hidden}
#etTxt{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;max-width:460px;width:100%;margin:0 auto}
#etTxt p{margin:0 0 8px;font:600 17px/1.42 var(--f-b);animation:etapa .3s ease-out both}
#etTxt.mais{-webkit-mask:linear-gradient(#000 calc(100% - 34px),#0000)}
#etTxt .et-op{font:600 14.5px/1.3 var(--f-t);color:var(--tx2);margin-bottom:5px}
#etTxt .et-op::before{content:'▸ '}
#etTxt .et-sol{border-left:4px solid #7ccf63;padding:1px 0 1px 11px;animation-delay:.25s}
#etTxt .et-avo{border-left:4px solid #e0a63a;padding:1px 0 1px 11px;animation-delay:.25s}
@keyframes etapa{from{opacity:0;transform:translateY(5px)}}
.et-bts{flex:none;display:flex;flex-direction:column;gap:8px;max-width:460px;width:100%;margin:0 auto}
.et-bts:empty{display:none}
#scr-et .btn{width:100%;white-space:normal;line-height:1.22}
.et-bts .btn.op{justify-content:flex-start;text-align:left;font-size:16px;padding:10px 14px;border:2px solid var(--line)}
.et-bts.dupla{display:grid;grid-template-columns:1fr 1fr}
.et-bts .btn.peca{font-size:15.5px;padding:8px;border:2px solid #7ccf63}
.et-bts.dupla .btn:last-child:nth-child(odd){grid-column:1/-1}
#etNota{position:absolute;left:50%;top:10px;transform:translate(-50%,-8px);margin:0;background:#140e1ce6;color:#fff;font:600 14.5px/1.3 var(--f-b);border-radius:14px;padding:7px 13px;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;width:max-content;max-width:86%;box-sizing:border-box;text-align:center}
#etNota.on{opacity:1;transform:translate(-50%,0)}
.et-mao{animation:etmao 2.4s ease-in-out infinite}
@keyframes etmao{0%,60%,100%{transform:none}70%,90%{transform:rotate(7deg)}80%{transform:rotate(-5deg)}}
.et-ant{animation:etant 1.5s ease-in-out infinite}
@keyframes etant{50%{transform:rotate(9deg)}}
.et-pisca{transform-box:fill-box;transform-origin:50% 50%;animation:etpis 5.2s infinite}
@keyframes etpis{0%,95%,100%{transform:none}97%{transform:scaleX(.08)}}
.sacode .et-sac{animation:etsac .42s linear}
@keyframes etsac{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}
.et-esc{position:absolute;inset:0;z-index:8;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;padding:14px 16px calc(18px + env(safe-area-inset-bottom))}
.et-esc[hidden]{display:none}
.et-esc.noite{background:#141b33;color:#f3f1ea}
.et-esc.noite::before,.et-esc.noite::after{content:'';flex:1 1 0;min-height:0;margin:0 -16px;background-image:radial-gradient(circle,#ffffffaa 1px,#0000 1.7px),radial-gradient(circle,#ffffff66 1px,#0000 1.5px),radial-gradient(circle,#ffffff44 1.6px,#0000 2.2px);background-size:97px 113px,61px 79px,151px 131px;background-position:12px 30px,40px 8px,70px 60px}
.et-esc.papel{background:#1b2440;color:#2b2230}
.et-esc h2{font:600 30px/1.12 var(--f-t);margin:0;text-wrap:balance}
.et-esc>*{flex:none}
.et-cx{margin:auto;width:100%;max-width:380px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.et-cx p{margin:0;font:600 17px/1.42 var(--f-b);color:#dcdbe6;text-wrap:pretty}
.et-ret{width:190px;height:170px;border-radius:22px;background:#5fa58d;overflow:hidden;border:4px solid #f3f1ea;padding:6px 6px 0;box-sizing:border-box;flex:none}
.et-ret svg{width:100%;height:100%;display:block}
.et-nm b{display:block;font:600 24px/1.15 var(--f-t);color:#fff}.et-nm small{display:block;margin-top:4px;font:600 14.5px/1.35 var(--f-b);color:#aeb3cc}
.et-gen{display:flex;gap:8px;width:100%}.et-gen button{flex:1;min-height:44px;border-radius:12px;border:2px solid #56608a;color:#f3f1ea;font:600 15.5px var(--f-t)}
.et-esc .btn:not(.primary){background:#2a3559;color:#f3f1ea}
.et-esc .btn.ghost{background:none;color:#c3c8e0;font-size:15.5px}
.et-cx .et-cit{color:#fff;border-left:4px solid #7ccf63;padding-left:12px;text-align:left}
.et-nv{width:100%;max-width:430px;height:auto;margin:auto}.et-boia{animation:etboia 4s ease-in-out infinite}
@keyframes etboia{50%{transform:translateY(-9px)}}
.et-folha{position:relative;background:#fbf6e6;color:#2b2230;border-radius:6px;padding:16px 16px 18px;width:100%;max-width:430px;margin:0 auto;box-sizing:border-box;box-shadow:0 6px 0 #0d1328}
.et-folha header{border-bottom:3px solid #2b2230;padding-bottom:8px;margin-bottom:12px}
.et-folha header b{display:block;font:600 22px/1.15 var(--f-t)}
.et-folha header span{display:block;font:600 14px/1.35 var(--f-b);color:#6d6274;margin-top:2px}
.et-folha h2{font-size:21px;margin-bottom:10px}
.et-tiras{display:flex;flex-direction:column;gap:10px}
.et-tira{position:relative;text-align:left;background:#fff;color:#2b2230;border:2px solid #d8ccb0;border-radius:10px;padding:12px 14px;font:600 17px/1.4 var(--f-b);min-height:52px;transition:opacity .3s}
.et-tira:active{background:#f1f8ea}.et-tira.foi{border-color:#4f9a42;background:#f1f8ea;padding-bottom:34px}.et-tira.some{opacity:.28}
.et-car{position:absolute;right:10px;bottom:7px;font:600 14px/1 var(--f-t);font-style:normal;color:#b3301f;border:2px solid #b3301f;border-radius:5px;padding:4px 8px;transform:rotate(-4deg);animation:etcar .25s ease-in both}
@keyframes etcar{from{opacity:0;transform:rotate(-4deg) scale(1.9)}}
.et-car.g{position:static;display:inline-block;align-self:center;font-size:16px;line-height:1.2;padding:7px 12px;border-width:3px}
.et-resp{align-self:center;width:100%;max-width:430px;box-sizing:border-box;margin:14px auto 0;background:#26325a;color:#eef0fb;border-radius:14px;padding:11px 14px;font:600 16.5px/1.4 var(--f-b);animation:etapa .3s ease-out both}
.et-resp b{color:#a4e28c}
.et-fb{display:flex;flex-direction:column;gap:8px;width:100%;max-width:430px;margin:14px auto auto}
.et-fim{margin:auto;width:100%;max-width:430px;display:flex;flex-direction:column;gap:11px}
.et-fim h2{text-align:center}.et-fim p{margin:0;font:600 17px/1.46 var(--f-b);color:#e6e5ee}
.et-qf{width:100%;height:auto;aspect-ratio:360/270;border-radius:16px;display:block;flex:none}
.et-fim .et-car{color:#ff9a8a;border-color:#ff9a8a;margin-top:2px;text-align:center}
.et-id{display:flex;gap:14px;align-items:center;margin-bottom:12px}.et-34{flex:none;width:76px;height:94px;background:#bfe3d2;border:4px solid #fff;box-shadow:0 0 0 1px #cfc4ae;transform:rotate(-2deg)}.et-34 svg{width:100%;height:100%;display:block}
.et-id p{margin:0;min-width:0}.et-id b{display:block;font:600 20px/1.15 var(--f-t)}.et-id small{display:block;font:600 14px/1.4 var(--f-b);color:#6d6274}
.et-folha ol{list-style:none;margin:0;padding:0}.et-folha li{font:600 16px/1.42 var(--f-b);padding:8px 0;border-top:1px solid #e2d8c0}.et-folha li b{display:block;font:600 13.5px/1.25 var(--f-t);color:#3b7f35}.et-folha li.res{color:#6d6274}
.et-ger{background:#dff0d2;border-radius:8px;padding:11px 13px;margin:8px 0 14px;font:600 19px/1.32 var(--f-t)}.et-ger b{display:block;font:600 13.5px/1.3 var(--f-t);color:#2f6b2a;margin-bottom:3px}
.et-folha.final em{position:absolute;right:16px;bottom:10px;font:600 13px var(--f-t);font-style:normal;color:#8b8193}.et-folha.final{padding-bottom:38px}
@media(min-height:760px){#etTxt p{font-size:19.5px}#etTxt .et-op{font-size:15px}.et-pan{padding-top:16px}}
@media(max-height:700px){.et-palco{max-height:36vh}.et-ret{width:146px;height:130px}.et-cx{gap:9px}.et-bts{gap:7px}}
[data-texto] .et-palco{max-height:31vh}
@media(orientation:landscape) and (max-height:500px){.et-meio{flex-direction:row}#scr-et .et-palco{flex:0 0 44%;height:100%;max-height:none;min-height:0;aspect-ratio:auto}.et-pan{flex:1 1 0;min-width:0;padding-top:9px;padding-right:calc(16px + env(safe-area-inset-right))}#etTxt p{font-size:16px}.et-bts .btn.op{padding:7px 14px}}
`);
})();
