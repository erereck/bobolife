/* BoboLife — A janela: céu, tempo, datas, futuro e a montagem da cena (prefixo vi_). Sem estado e sem DOM. */
'use strict';
(function () {
const B = window.B;
const VA = B.sys.paisagemArte, VC = B.sys.paisagemCidades;
const { G, S, P, C, Q, n, f, um, sorte, hash, mix, esc, cla, tinge, banho, vz, hot, GY, PY, L } = VA.int;
const { arv, cop, pinh } = VC.kit;

// ---------- estação ----------
const paleta = (ct, d) => {
  const k = ct.k, e = d.e, frio = k === 'f', quente = k === 'q' || k === 'u', seco = ct.t === 'sertao' || ct.t === 'cerrado';
  const T = { a: '#b7c9d6', b: '#9db4c6', c: '#6f8798', v: '#94c78b', V: '#5f9d6a', g: '#a9d489', m: '#6fb9d6', n: '#dff4fa' };
  if (quente) { T.v = '#86c98a'; T.V = '#3f9a63'; T.g = '#a5d67c'; T.m = '#4fb8cf'; }
  if (frio) T.m = '#7fb0c8';
  if (e === 'p') { T.v = '#a3d982'; T.V = '#5fae5f'; T.g = '#b4de86'; }
  if (e === 'o') { if (d.p === 'BR' || quente) { if (!quente) { T.v = '#c2bd68'; T.V = '#94984c'; T.g = '#c3cb82'; } } else { T.v = '#e3ac54'; T.V = '#cf7d40'; T.g = '#d1c27c'; } }
  if (e === 'i') { if (d.neve) { T.v = '#e3ecf1'; T.V = '#9cb8ab'; T.g = '#f2f6f9'; T.a = '#c9d6df'; T.m = '#a5c6d6'; } else if (!quente) { T.v = '#a9b890'; T.V = '#76906c'; T.g = '#c2c78e'; } }
  if (seco && e !== 'v') { T.g = ct.t === 'sertao' ? '#e3c68a' : '#d3c878'; T.v = '#c6bd74'; T.V = '#8f9c52'; } else if (ct.t === 'sertao') T.g = '#b9d07c';
  return T;
};
// ---------- céu ----------
const CEU = {
  d: { g: ['#86cdf0', '#e3f5fb'], hz: '#dff1f8', bg: null, casa: null, gen: null },
  m: { g: ['#a4d8f2', '#fff0d2'], hz: '#fbeedb', bg: ['#ffd9a0', 0.1], casa: null, gen: null },
  t: { g: ['#6f8fca', '#f4a98c', '#ffe0a0'], hz: '#ffcf9c', bg: ['#e9825a', 0.24], casa: ['#e9825a', 0.12], gen: ['#e9825a', 0.05], luz: 1 },
  a: { g: ['#7f9bd4', '#f3c3c4', '#ffe6c4'], hz: '#fbdcc8', bg: ['#c79ac0', 0.2], casa: ['#c79ac0', 0.1], gen: ['#c79ac0', 0.04], luz: 1 },
  n: { g: ['#111a40', '#2d3f7a'], hz: '#34497f', bg: ['#18214e', 0.55], casa: ['#1c2657', 0.42], gen: ['#2a3060', 0.14], luz: 1, noite: 1 }
};
const CHUVA = { g: ['#8fa6b5', '#d3dfe3'], hz: '#cfdbe0', bg: ['#8496a3', 0.3], casa: ['#8496a3', 0.16], gen: ['#8496a3', 0.05], luz: 1 };
const NEVEC = { g: ['#b3c8d8', '#eef4f7'], hz: '#e6eef2', bg: ['#b9cbd8', 0.2], casa: null, gen: null };
const nuvem = (x, y, k, c, o = 0.92) => P(`M${n(x)} ${n(y)}q${n(-3 * k)} ${n(-7 * k)} ${n(5 * k)} ${n(-7 * k)}q${n(3 * k)} ${n(-7 * k)} ${n(11 * k)} ${n(-3 * k)}q${n(8 * k)} ${n(-3 * k)} ${n(9 * k)} ${n(4 * k)}q${n(7 * k)} ${n(1 * k)} ${n(3 * k)} ${n(6 * k)}z`, c, ` opacity="${o}"`);

let UID = 0;
const ceuS = (d, K, R, id) => {
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${K.g.map((c, i) => `<stop offset="${n(i / (K.g.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect x="-90" y="-40" width="540" height="112" fill="url(#${id})"/>`;
  const sx = d.sx, ch = d.t === 'chuva', nv = d.t === 'neve';
  if (K.noite) {
    s += S(Array.from({ length: 26 }, () => `M${n(-40 + R() * 440)} ${n(-8 + R() * 46)}h.01`).join(''), '#ffffff', 1.1, ' stroke-linecap="round" opacity=".85"');
    if (!ch) { const cr = hash(d.y) % 3; s += (cr ? P(`M${n(sx - 0.8)} 6.600a7.400 7.400 0 1 1 -6.300 9.900a${cr === 1 ? '6 6' : '7.600 7.600'} 0 0 0 6.300 -9.900z`, '#fff3cf') : C(sx, 14, 7.4, '#fff3cf')) + f(!cr, C(sx - 2, 12.6, 1.4, '#e9dcb4') + C(sx + 2.4, 16, 1, '#e9dcb4')); }
  } else if (!ch && !nv) {
    if (d.h === 't') s += C(sx, 46, 20, '#ffe9b0').replace('/>', ' opacity=".4"/>') + C(sx, 46, 12, '#fff0c4');
    else if (d.h === 'a') s += C(sx, 50, 16, '#fff0d4').replace('/>', ' opacity=".45"/>') + C(sx, 51, 9, '#fff6e2');
    else s += C(sx, 15, 11.5, '#fff3b8').replace('/>', ' opacity=".5"/>') + C(sx, 15, 7.4, d.h === 'm' ? '#ffe08a' : '#ffe566');
  }
  const nc = ch ? '#e6edf0' : K.noite ? '#3f5290' : d.h === 't' ? '#ffe3cc' : '#ffffff', q = ch ? 5 : nv ? 3 : d.t === 'nublado' ? 4 : 1 + Math.floor(R() * 2);
  for (let i = 0; i < q; i++) { let x = 20 + ((i + R() * 0.7) * 330) / q; if (Math.abs(x + 14 - sx) < 22 && !ch) x += 36; s += nuvem(x, 12 + R() * 13, 0.7 + R() * 0.5, nc, ch ? 0.75 : K.noite ? 0.55 : 0.9); }
  if (!K.noite && !ch && R() < 0.5) { const x = 120 + R() * 160, y = 10 + R() * 14; s += S(`M${n(x)} ${n(y)}q2.500 -3 4.500 0q2.500 -3 4.500 0M${n(x + 13)} ${n(y + 5)}q2 -2.500 3.600 0q2 -2.500 3.600 0`, '#5c6670', 1, ' stroke-linecap="round"'); }
  return s;
};

// ---------- fundo que preenche de ponta a ponta ----------
const fundo = (d, ct, V) => {
  let s = '';
  if (ct.t === 'mar' && !ct.d) return P('M-90 64q30 -9 70 0zM330 64q50 -12 120 -3v3z', '$a');
  if (['morro', 'serra', 'lago'].includes(ct.t) || ct.d < 2) { const a = 5 + V() * 5, b = 6 + V() * 6; s += P(`M-90 64Q-40 ${n(64 - a - 4)} 20 ${n(64 - a * 0.6)}Q90 ${n(64 - b - 5)} 160 ${n(64 - b * 0.5)}Q240 ${n(64 - a - 6)} 310 ${n(64 - b * 0.7)}Q380 ${n(64 - a - 3)} 450 62V64z`, ct.t === 'mata' ? '$V' : ct.t === 'sertao' || ct.t === 'cerrado' ? '$v' : '$v', ' opacity=".6"'); }
  if (d.noite) s += '\u0001';
  if (ct.d >= 1) { let p = '', x = -90; const al = 5 + ct.d * 3.4; while (x < 450) { const w = 6 + V() * 8, h = 3 + V() * al; p += `M${n(x)} 64v${n(-h)}h${n(w)}v${n(h)}z`; x += w + (ct.d === 1 ? 5 + V() * 16 : V() * 4); } s += P(p, '$a'); }
  if (d.noite) s = s.replace('\u0001', '') + S(Array.from({ length: 34 }, () => `M${n(-60 + V() * 480)} ${n(62.500 - V() * (3 + ct.d * 2.4))}h.01`).join(''), '$j', 1.3, ' stroke-linecap="round"'); // luzinhas da cidade
  return s;
};
// o futuro chegando no horizonte, devagar
const amanha = (d, ct, V) => {
  let s = ''; const y = d.y, fu = d.fu || [], x0 = d.fx || 300;
  if (y >= 2050 && (ct.t !== 'mata')) { const a = [x0 + 22, x0 + 36, x0 + 48].slice(0, y >= 2060 ? 3 : 2); s += S(a.map((x, i) => { const h = 21 - i * 3; return `M${x} 64V${64 - h}M${x} ${64 - h}l0 -8M${x} ${64 - h}l7 4M${x} ${64 - h}l-7 4`; }).join(''), '#f1f5f7', 1.1, ' stroke-linecap="round"'); }
  if (y >= 2062 && ct.d >= 1) { const k = Math.min(1, (y - 2055) / 40), X = [x0 - 14, x0 + 6, 126]; s += X.slice(0, y >= 2080 ? 3 : 2).map((x, i) => { const h = (30 + i * 7) * (0.7 + 0.4 * k); return P(`M${x} 64V${n(64 - h)}q4 -11 8 0V64z`, '$b') + S(`M${x + 4} ${n(64 - h + 3)}V62`, '$j', 1, ' stroke-dasharray="1.400 2"'); }).join(''); }
  if (y >= 2100) s += S(`M${x0 - 34} 64L${x0 - 30} -40`, '#f1f5f7', 0.9, ' opacity=".8"');
  if (fu.includes('trem')) s += S('M-90 61.500H450', '#c3cdd2', 1.4) + G(188, 61, P('M-34 0q3 -5.500 11 -5.500h52l5 2.500v3z', '#ffffff') + S('M-22 -3h48', '#4d8fd0', 1.6, ' stroke-dasharray="4 2"'));
  return s;
};
const ceuFuturo = (d, V) => {
  const fu = d.fu || []; let s = ''; const y = d.y;
  if (fu.includes('dirig')) s += G(214, 17, P('M-20 0Q-14 -8 4 -8Q19 -7 22 0Q19 7 4 8Q-14 8 -20 0zM-16 -2l-9 -6v12l9 -4z', '#ff8a7a') + P('M-19 -1.500h41q-.4 2 -1 3h-39z', '#ffffff') + Q(-3, 8, 11, 4, '#5b6f80', 1.5));
  if (y >= 2078) s += [[150, 25], [262, 9]].slice(0, y >= 2090 ? 2 : 1).map(q => G(q[0], q[1], P('M-7 0q1 -4 6 -4q6 0 8 4q-1 2.500 -7 2.500q-6 0 -7 -2.500z', '#e6ebee') + P('M-3 -.6q1 -2.400 3 -2.400t4 2.400z', '#5bc0eb') + S('M-9 -3h5M5 -3h5', '#8b98a5', 1))).join('');
  if (fu.includes('chuva') && d.t === 'chuva') s += G(226, 16, C(0, 0, 6.6, '#ffffff') + S('M0 0v-4M0 0h3', '#33405e', 1.1, ' stroke-linecap="round"'));
  return s;
};

// ---------- datas ----------
const CORP = { BR: ['#2fa35a', '#ffd23f'], PT: ['#2f8f5a', '#d4453c'], US: ['#3f6fd0', '#e0525a'], AR: ['#8fcdf0', '#ffffff'], JP: ['#e0525a', '#ffffff'], IT: ['#3f7fd0', '#ffffff'], FR: ['#3f5fc0', '#e0525a'], DE: ['#3a3440', '#ffc83d'], ES: ['#d4453c', '#ffc83d'], MX: ['#2f8f5a', '#e0525a'], GB: ['#e0525a', '#ffffff'], CA: ['#e0525a', '#ffffff'], AO: ['#d4453c', '#3a3440'], KR: ['#e0525a', '#3f6fd0'], AU: ['#2f8f5a', '#ffc83d'], BO: ['#8a5ac0', '#ffc83d'] };
const fio = (x0, y0, x1, y1, b, cores, forma) => { // cordão com bandeirinhas (ou luzinhas)
  const m = Math.floor(Math.abs(x1 - x0) / 9), at = t => [x0 + (x1 - x0) * t, (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * b + t * t * y1]; const p = cores.map(() => '');
  for (let i = 1; i < m; i++) { const [x, y] = at(i / m); p[i % cores.length] += forma === 'luz' ? `M${n(x)} ${n(y + 1.5)}h.01` : forma === 'tri' ? `M${n(x - 3)} ${n(y)}h6l-3 6.500z` : `M${n(x - 2.6)} ${n(y)}h5.200v6.600l-2.600 -2l-2.600 2z`; }
  return S(`M${x0} ${y0}Q${n((x0 + x1) / 2)} ${b} ${x1} ${y1}`, forma === 'luz' ? '#5b6f80' : '#8a6a4e', 0.7) + cores.map((c, i) => forma === 'luz' ? S(p[i], c, 3, ' stroke-linecap="round"') : P(p[i], c)).join('');
};
const datas = (d, r, V, R) => {
  let tr = '', fr = '', ceu = ''; const H = []; const x1 = r.x1, dentro = r.tipo === 'dentro', x = d.x, xd = Math.min(334, x1 + 14);
  const alto = r.tipo === 'alto', ty = dentro ? -2 : 6;
  if (x === 'junina') {
    tr += fio(alto ? 70 : 96, alto ? 4 : 26, 362, 8, 34, ['#ff6f61', '#ffd23f', '#5bc0eb', '#7fd08a']) + f(!dentro, fio(-10, 8, alto ? 70 : 100, alto ? 4 : 26, alto ? 14 : 10, ['#ffd23f', '#ff6f61', '#7fd08a']));
    if (!dentro && !alto) { fr += vz(d, G(xd, PY, S('M-9 0l18 -5M-9 -5l18 5M-9 -2.500h18', '#8a5a34', 2.8, ' stroke-linecap="round"') + `<g class="vi_o">${P('M-7 -4q-3 -9 3 -14q0 4 3 5q0 -7 3 -9q-1 7 3 9q4 5 .5 9z', '#ff8a3d')}${P('M-3 -4q-2 -6 2 -9q4 4 3 9z', '#ffd23f')}</g>`), 'fogueira'); H.push(hot('fogueira', xd - 14, PY - 26, 30, 30)); }
    else { fr += vz(d, G(xd, r.py, Q(-10, -11, 20, 2, '#ffffff') + S('M-8 -9v9M8 -9v9', '#a9784d', 1.8) + P('M-7 -11h5v-5h-5z', '#ffd23f') + C(3, -13.500, 2.600, '#e8604f')), 'comida'); H.push(hot('comida', xd - 14, r.py - 20, 30, 24)); }
  } else if (x === 'copa') {
    const c = CORP[d.p] || CORP.BR;
    tr += fio(alto ? 70 : 90, alto ? 2 : 24, 364, 6, 32, c, 'tri') + fio(-14, 6, alto ? 70 : 96, alto ? 2 : 24, 12, c, 'tri');
    if (!dentro && !alto) tr += S(`M130 ${GY + 9}H350`, c[0], 4, ' stroke-dasharray="14 14"') + S(`M144 ${GY + 9}H350`, c[1], 4, ' stroke-dasharray="14 14"');
    fr += vz(d, G(xd, r.py || PY, `<g class="vi_x">${C(0, -4.500, 4.500, '#ffffff')}${P('M0 -6.800l2.200 1.600l-.8 2.600h-2.800l-.8 -2.600z', '#2b2f3f')}${S('M0 -6.800v-2M2.200 -5.200l2 -.8M1.400 -2.600l1.300 1.700M-1.400 -2.600l-1.300 1.700M-2.200 -5.200l-2 -.8', '#2b2f3f', 0.8)}</g>`), 'bola'); H.push(hot('bola', xd - 14, (r.py || PY) - 18, 30, 24));
  } else if (x === 'natal') {
    const lz = ['#ff6f61', '#ffd23f', '#6fdc8c', '#6fc3ff'];
    if (dentro) tr += fio(-20, 4, 360, 4, 14, lz, 'luz'); else if (alto) tr += fio(70, 57.5, 226, 57.5, 66, lz, 'luz') + fio(226, 57.5, 380, 57.5, 66, lz, 'luz'); else tr += fio(r.k ? r.k.x + r.k.x0 - 4 : 14, r.k ? GY - r.k.h : 48, r.k ? r.k.x - r.k.x0 + 4 : 108, r.k ? GY - r.k.h : 48, r.k ? GY - r.k.h + 5 : 53, lz, 'luz');
    fr += vz(d, G(xd, r.py || PY, Q(-2, -4, 4, 4, '#8a5a34') + P('M-11 -4L0 -17L11 -4zM-9 -11L0 -23L9 -11zM-6 -18L0 -28L6 -18z', '#2f8f5a') + S('M-6 -6h.01M2 -8h.01M-2 -14h.01M5 -13h.01M0 -20h.01M7 -5.500h.01', '#ffd23f', 2.6, ' stroke-linecap="round"') + S('M-1 -7h.01M-4 -11h.01M3 -17h.01', '#ff6f61', 2.6, ' stroke-linecap="round"') + `<g class="vi_e">${P('M0 -33l1.500 3.200l3.500 .4l-2.600 2.400l.7 3.500l-3.100 -1.800l-3.100 1.800l.7 -3.500l-2.600 -2.400l3.500 -.4z', '#ffd23f')}</g>`), 'arvnatal'); H.push(hot('arvnatal', xd - 14, (r.py || PY) - 34, 30, 38));
  } else if (x === 'reveillon') {
    const fog = (X, Y, q, c) => S(Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI * 2 / 9; return `M${n(X + Math.cos(a) * q * 0.36)} ${n(Y + Math.sin(a) * q * 0.36)}L${n(X + Math.cos(a) * q)} ${n(Y + Math.sin(a) * q)}`; }).join(''), c, 1.5, ' stroke-linecap="round"') + C(X, Y, 1.3, '#ffffff');
    const px = r.tipo === 'dentro' ? [r.cx - 24, r.cx + 6, r.cx + 30] : [150, 214, 286], qy = r.tipo === 'dentro' ? [22, 32, 20] : [16, 22, 12], q = r.tipo === 'dentro' ? 9 : 14;
    ceu += `<g class="vi_e">${fog(px[0], qy[0], q, '#ffd23f')}${fog(px[1], qy[1], q * 0.8, '#ff8ab0')}${fog(px[2], qy[2], q * 0.9, '#7fe0f0')}</g>`; H.push(hot('fogos', px[1] - 22, 2, 44, 36));
  } else if (x === 'carnaval') {
    const CO = ['#ff6f61', '#ffd23f', '#5bc0eb', '#8e5cf0', '#7fd08a']; tr += CO.map((c, j) => S(Array.from({ length: 11 }, (_, i) => `M${n(80 + ((i * 53 + j * 31) % 270) + R() * 8)} ${n(2 + ((i * 29 + j * 17) % 66))}h.01`).join(''), c, 2.4, ' stroke-linecap="round"')).join('');
    fr += vz(d, G(xd, r.py || PY, S('M0 0v-34', '#a9784d', 1.6) + `<g class="vi_c">${P('M-9 -34h18v16l-9 5l-9 -5z', '#8e5cf0')}${S('M-9 -34h18', '#ffd23f', 2)}${P('M0 -30l1.500 3l3.300 .4l-2.400 2.200l.6 3.200l-3 -1.600l-3 1.600l.6 -3.200l-2.400 -2.200l3.300 -.4z', '#ffd23f')}</g>`), 'estandarte'); H.push(hot('estandarte', xd - 14, (r.py || PY) - 36, 30, 40));
  } else if (x === 'niver') {
    const bal = (X, Y, c) => S(`M${X} ${Y + 6}q2 8 -1 16`, '#ffffff', 0.7) + P(`M${X} ${Y - 7}q6 0 5 6q-1 5 -5 7q-4 -2 -5 -7q-1 -6 5 -6z`, c);
    fr += vz(d, G(xd, r.py || PY, `<g class="vi_o">${bal(-8, -40, '#ff6f61')}${bal(9, -42, '#5bc0eb')}${bal(0, -47, '#ffd23f')}</g>` + Q(-11, -11, 22, 2, '#ffffff') + S('M-9 -9v9M9 -9v9', '#a9784d', 1.8) + Q(-7, -17, 14, 6, '#f7b5c4', 1) + S('M-7 -17q2 3 3.500 0q2 3 3.500 0q2 3 3.500 0q2 3 3.500 0', '#ffffff', 1.4) + S('M0 -17v-4', '#5bc0eb', 1.3) + C(0, -22, 1.1, '#ffb627')), 'bolo'); H.push(hot('bolo', xd - 14, (r.py || PY) - 40, 30, 44));
  } else if (x === 'cas') {
    tr += fio(alto ? 72 : 100, alto ? 6 : 26, 362, 8, 30, ['#ffffff', '#f7b5c4', '#ffffff'], 'tri');
    fr += S(Array.from({ length: 16 }, () => `M${n(r.x0 - 4 + R() * (r.x1 - r.x0 + 8))} ${n(24 + R() * 40)}l1.600 .8`).join(''), '#ffffff', 1.3, ' stroke-linecap="round"');
  } else if (x === 'form') {
    const cp = (X, Y, a) => `<g transform="translate(${X} ${Y}) rotate(${a})">${P('M-7 0l7 -3l7 3l-7 3z', '#2b2f3f')}${S('M5 .6v4', '#ffd23f', 1)}</g>`; fr += `<g class="vi_o">${cp(r.x0 + 26, 30, -14)}${cp(r.x0 + 74, 22, 10)}${cp(r.x0 + 118, 32, 20)}</g>`;
  } else if (x === 'bruxa') {
    const ab = (X, q) => G(X, r.py || PY, P(`M${-7 * q} ${-5 * q}q0 ${-5 * q} ${7 * q} ${-5 * q}t${7 * q} ${5 * q}q0 ${5 * q} ${-7 * q} ${5 * q}t${-7 * q} ${-5 * q}z`, '#f08a2e') + P(`M${-4 * q} ${-5.500 * q}l${1.500 * q} ${-2 * q}l${1.500 * q} ${2 * q}zM${1 * q} ${-5.500 * q}l${1.500 * q} ${-2 * q}l${1.500 * q} ${2 * q}zM${-4 * q} ${-3.600 * q}h${8 * q}l${-2 * q} ${2 * q}h${-4 * q}z`, '#4a2a18') + S(`M0 ${-10 * q}q0 ${-2 * q} ${2 * q} ${-2 * q}`, '#4f9a5c', 1.5)); fr += vz(d, `<g class="vi_x">${ab(xd, 1)}</g>` + ab(xd - 13, 0.62), 'abobora'); H.push(hot('abobora', xd - 20, (r.py || PY) - 18, 36, 24));
    ceu += S('M196 14q3 -4 5 0q1 -2 2 0q2 -4 5 0q-3 0 -6 4q-3 -4 -6 -4', '#2b2f3f', 1.6);
  }
  return { tr, fr, ceu, H };
};

// ---------- chão ----------
const chao = (d, ct, r, T) => {
  if (r.tipo !== 'fora') return ''; let s = '';
  const agua = ct.t === 'mar' || ct.t === 'rio' || ct.t === 'lago' || r.soMar;
  if (agua) s += Q(-90, 63.5, 540, r.soMar ? 20 : 11, '$m') + S(r.soMar ? 'M150 68h18M196 71h14M250 67h20M320 70h16M20 69h12M182 75h16M262 76h12' : 'M146 67h14M196 70h11M248 66.500h16M312 69h12M106 69h10', '$n', 1.2, ' stroke-linecap="round"');
  const g = r.areia ? '#f3dcae' : r.patio ? '#dcd6c8' : r.chao === 'terra' ? mix(T.g, '#d9a878', 0.3) : T.g;
  s += r.soMar ? P(`M-90 ${GY + 1}Q-20 ${GY - 6} 80 ${GY - 4}Q210 ${GY - 3} 292 ${GY + 6}Q330 ${GY + 11} 350 ${GY + 30}H-90z`, '#f3dcae') : P(`M-90 ${agua ? 73 : 63.5}H450V112H-90z`, g);
  if (!agua && !r.patio) s += P('M-90 68Q60 63 190 68T450 66V74H-90z', mix(g, '#ffffff', 0.18));
  if (r.areia || r.soMar) s += S('M150 84h.01M176 89h.01M214 83h.01M252 88h.01M284 84h.01M128 90h.01M60 88h.01M30 85h.01', '#d9b988', 1.6, ' stroke-linecap="round"');
  else if (r.campo) s += P(`M-90 ${GY + 8}Q90 ${GY + 3} 220 ${GY + 7}T450 ${GY + 5}V112H-90z`, mix(g, '#c99a6a', 0.35)) + S('M172 79q1 -3 0 -5M176 79q1 -2 3 -4M262 80q1 -3 0 -5M266 80q1 -2 3 -4M222 78q0 -3 -1 -5', d.neve ? '#ffffff' : T.V, 1.2, ' stroke-linecap="round"');
  else if (!r.patio) { const cal = d.neve ? '#e3e9ee' : r.grama ? '#e6d8bb' : ct.d >= 1 ? '#d8d2c4' : '#dcc39a'; s += P(`M-90 ${GY + 6.5}H450V112H-90z`, cal) + S(`M-90 ${GY + 6.5}H450`, cla(cal, 0.4), 1.4) + f(ct.d >= 1 && !r.grama, S(`M20 ${GY + 7}l-6 10M80 ${GY + 7}l-4 10M140 ${GY + 7}l-2 10M200 ${GY + 7}v10M260 ${GY + 7}l3 10M320 ${GY + 7}l5 10`, '#000000', 0.7, ' opacity=".08"')); }
  else s += S(`M-90 ${GY + 9}H450`, '#ffffff', 1.4, ' opacity=".6"');
  if (d.neve) s += P(`M-90 ${GY + 4}q40 -5 90 0t90 0t90 0t90 0t90 0t90 0v3H-90z`, '#ffffff');
  return s;
};

// ---------- gente na cena ----------
const gente = (d, r, R) => {
  let s = ''; const H = [], cj = (d.g || []).filter(q => !(r.semEu && q.eu)), py = r.py || PY; if (!cj.length && !d.cad) return { s, H };
  const pets = (d.b || []).slice(0, r.voa || r.tipo === 'marte' ? 0 : 2), maxP = Math.max(1, Math.floor((r.x1 - r.x0) / 21) - (d.cad ? 1 : 0) - (pets.length ? 1 : 0)); const lista = cj.slice(0, maxP);
  const lar = q => (q.k.a < 2 ? 17 : q.k.a < 12 ? 18 : 22); let tot = lista.reduce((t, q) => t + lar(q), 0); const vao = r.x1 - r.x0;
  // ordem na calçada: você perto do meio, gente grande e pequena se misturando
  const eu = lista.find(q => q.eu), outros = lista.filter(q => !q.eu), ordem = []; outros.forEach((q, i) => (i % 2 ? ordem.push(q) : ordem.unshift(q))); if (eu) ordem.splice(Math.ceil(ordem.length / 2), 0, eu);
  const rua = d.ex && PASSA[d.ex] && (r.tipo === 'fora' || PASSA[d.ex].alto) ? PASSA[d.ex].w + 8 : 0, extra = (d.cad ? 22 : 0) + pets.length * 20 + rua, folga = Math.min(9, Math.max(0, (vao - tot - extra) / (ordem.length + 1)));
  let x = r.x0 + Math.max(0, (vao - tot - extra - folga * (ordem.length - 1)) * (0.25 + R() * 0.45)) + rua; const chuva = d.t === 'chuva' && r.tipo === 'fora', frio = d.e === 'i' && (d.neve || d.ct.k === 'f') && r.tipo !== 'dentro' && r.tipo !== 'nave';
  let somb = ''; const it = []; r.iniX = x;
  if (d.cad) { it.push([x + 10, py, cadeira(d), 'cadeira', 0]); H.push(hot('cadeira', x - 3, py - 26, 26, 30)); x += 24; }
  ordem.forEach((q, i) => {
    const w = lar(q), k = q.k, X = x + w / 2, Y = py + (q.eu ? 1 : i % 2 ? -1.5 : 0) + (k.a < 12 ? 1.5 : 0); x += w + folga;
    const ex = { frio, cach: frio && (k.sd % 3) < 2 ? um(R, ['#d4453c', '#4d8fd0', '#ffb627', '#5fae7a']) : 0, short: d.ct.k === 'q' && d.e === 'v' && k.fit !== 'suit' && k.fit !== 'jail', barriga: q.gr, mao: q.eu ? d.mao : q.mao };
    if (d.x === 'natal' && (q.eu ? 1 : k.sd % 3 === 0)) ex.chapeu = 'noel'; else if (d.x === 'junina' && (q.eu ? 1 : k.sd % 3 < 2)) ex.chapeu = 'palha'; else if (d.x === 'niver' && (q.eu || k.a < 12)) ex.chapeu = 'festa'; else if (frio && k.sd % 4 === 0) ex.chapeu = 'gorro';
    let z = VA.pessoa(k, k.a >= 2 && (q.oi || (q.eu && d.x === 'reveillon')) ? 'oi' : '', ex);
    if (d.x === 'reveillon') z = z.split(k.cor).join('#ffffff');
    if (chuva && (q.eu || (i === 0 && !eu)) && k.a >= 5) { const al = VA._alt; z = S(`M6 ${n(-al * 0.42)}V${n(-al - 6)}`, '#5b4a4a', 1.2) + P(`M-9 ${n(-al - 3)}Q-5 ${n(-al - 13)} 6 ${n(-al - 13)}Q17 ${n(-al - 13)} 21 ${n(-al - 3)}q-3.500 -2 -7 0q-4 -2 -8 0q-4 -2 -8 0q-3.500 -2 -7 0z`, um(R, ['#ff6f61', '#4d7cfe', '#ffb627', '#8e5cf0'])) + z; }
    if (r.voa) { const ff = [[0, -12, -14], [2, -26, 12], [0, -6, 8]][i % 3]; it.push([X, Y + ff[1], `<g transform="rotate(${ff[2]})">${z}</g>`, q.eu ? 'eu' : 'p' + i, 0]); }
    else { it.push([X, Y, z, q.eu ? 'eu' : 'p' + i, q.eu ? 1 : 0]); if (r.tipo !== 'nave') somb += `M${n(X - w * 0.36)} ${n(Y)}a${n(w * 0.36)} 1.700 0 1 0 ${n(w * 0.72)} 0a${n(w * 0.36)} 1.700 0 1 0 ${n(-w * 0.72)} 0`; }
    H.push(Object.assign(hot(q.eu ? 'eu' : 'gente', X - 11, Y - VA._alt - 2, 22, VA._alt + 4), { el: q.eu ? 'eu' : 'p' + i, q }));
  });
  pets.forEach((b, i) => { const X = Math.min(x + 9, 352), Y = py + 1.5; x += 22; it.push([X, Y, VA.bicho(b), 'b' + i, 0]); somb += `M${n(X - 7)} ${n(Y)}a7 1.300 0 1 0 14 0a7 1.300 0 1 0 -14 0`; H.push(Object.assign(hot('bicho', X - 12, Y - 18, 26, 22), { el: 'b' + i, b })); });
  r.fimX = x;
  if (d.robo && x < 344 && !r.voa) { it.push([x + 8, py, robo(), 'robo', 0]); H.push(hot('robo', x - 4, py - 24, 26, 28)); r.fimX = x + 20; }
  it.sort((a, b) => a[1] - b[1]);
  s = f(somb, P(somb, '#000000', ' opacity=".13"')) + it.map(q => G(q[0], q[1], d.mudo ? q[2] : `<g class="vi_t" data-k="${q[3]}">${q[2]}</g>`)).join('');
  return { s, H };
};
// a cadeira de quem faz falta
const cadeira = d => S('M-6 0v-10M6 0v-9M-7 -10h13', '#8a5a34', 2, ' stroke-linecap="round"') + S('M-6 -10v-13M-6 -22h2', '#8a5a34', 2.2, ' stroke-linecap="round"') + P('M-6 -13h12v3h-12z', '#a9784d') + (d.cad.f ? P('M-8 -23q3 -2 5 0l1 11q-4 2 -7 0z', '#c98ab0') + S('M-8 -12v2M-5.500 -12v2M-3 -12v2', '#c98ab0', 0.8) : P('M-3 -13.500q0 -4 4 -4t4 4z', '#8b7a5e') + S('M-5 -13.500h12', '#8b7a5e', 1.6, ' stroke-linecap="round"'));
const robo = () => `<g class="vi_x">${Q(-5, -13, 10, 9, '#e6ebee', 2)}${Q(-4, -21, 8, 7, '#5b6f80', 2)}${S('M-1.800 -17.500h.01M1.800 -17.500h.01', '#6ef0c0', 1.7, ' stroke-linecap="round"')}${S('M0 -21v-3M-5 -11l-3 4M5 -11l4 -1', '#8b98a5', 1.3, ' stroke-linecap="round"')}${S('M-3 -2h.01M3 -2h.01', '#3a4148', 3.6, ' stroke-linecap="round"')}${S('M9 -20v18M6.500 -1.500h5', '#d9a94f', 1.4)}</g>`;

// ---------- o que está passando na rua naquele ano ----------
const PASSA = {
  mudanca: { x: 0, w: 46, h: 30, s: () => P('M-22 -4v-20h26v20z', '#f4f1ea') + S('M-22 -13h26', '#4d8fd0', 4) + P('M5 -4v-14h8l6 7v7z', '#4d8fd0') + P('M8 -15.500h4.500l4 4.500h-8.500z', '#dff1f8') + P('M-18 -3.500a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0M7 -3.500a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0', '#2b2f3f') + Q(-30, -8, 8, 8, '#d9a45f') + S('M-30 -4.500h8', '#b8803f', 1) },
  sorvete: { w: 26, h: 34, s: () => Q(-9, -13, 18, 10, '#ffffff', 1.5) + S('M-9 -8h18', '#f2709c', 2.4) + P('M-5 -1.800a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0 -3.600 0M3 -1.800a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0 -3.600 0', '#2b2f3f') + S('M0 -13v-13', '#8a6a4e', 1.2) + P('M-13 -23Q0 -37 13 -23q-4 -2 -6.500 0q-3 -2 -6.500 0q-3 -2 -6.500 0q-3 -2 -6.500 0z', '#f2709c') + P('M-4 -29Q0 -35 4 -29L4 -23.500q-4 -2 -8 0z', '#ffffff') },
  pombos: { w: 34, h: 14, s: () => [[-11, 0, 1], [0, 1, -1], [10, -1, 1]].map(q => G(q[0], q[1], S('M-1 0v-2M1 0v-2', '#d9734a', 0.8) + P('M-4 -4q3 -3 6 -1.500l1 -2q2 -.8 2.400 1l1 .6l-1.300 .5q-.5 3.500 -4 3.500q-3.500 0 -5.100 -2.100z', '#8b98a5'), 1, '').replace(')"', `) scale(${q[2]} 1)"`)).join('') },
  banco: { w: 30, h: 18, s: () => S('M-12 -6h24M-12 -10h24M-12 -14h24', '#a9784d', 2) + S('M-9 0v-14M9 0v-14', '#5b6066', 1.8) },
  bici: { alto: 1, w: 28, h: 18, s: () => S('M-8 -4.500a4.500 4.500 0 1 0 .1 0M8 -4.500a4.500 4.500 0 1 0 .1 0', '#33405e', 1.3) + S('M-8 0l5 -9l7 0l4 9M-3 -9l5 8.500l2 -8.500M3 -12h4', '#2bb3a3', 1.4, ' stroke-linecap="round"').replace('M-8 0', 'M-8 -.5') + S('M-5 -11.500h4', '#33405e', 1.8, ' stroke-linecap="round"') },
  pipoca: { w: 24, h: 30, s: () => Q(-8, -20, 16, 11, '#dff1f8', 1) + S('M-5 -11h.01M-2 -12h.01M1 -11h.01M4 -12h.01M-3 -14h.01M3 -14.500h.01M0 -15h.01', '#fff3cf', 3, ' stroke-linecap="round"') + P('M-10 -20h20l-2 -5h-16z', '#e8483a') + S('M-6 -20l1 -5M0 -20v-5M6 -20l-1 -5', '#ffffff', 1.8) + Q(-8, -9, 16, 5, '#e8483a') + S('M-5 -2a2 2 0 1 0 .1 0M5 -2a2 2 0 1 0 .1 0', '#2b2f3f', 1.4) },
  neveboneco: { w: 22, h: 28, s: () => C(0, -5.5, 6, '#ffffff') + C(0, -14, 4.6, '#ffffff') + C(0, -20.5, 3.6, '#ffffff') + S('M-1.200 -21h.01M1.200 -21h.01M0 -15h.01M0 -12h.01', '#2b2f3f', 1.2, ' stroke-linecap="round"') + P('M0 -20.300l4 .8l-4 .6z', '#ff8a3d') + S('M-3.500 -17.600h7M2 -17.600v5', '#d4453c', 1.6, ' stroke-linecap="round"') + S('M-4 -14l-6 -4M4 -14l6 -4', '#8a6a4e', 1) },
  caixas: { alto: 1, w: 30, h: 26, s: () => Q(-14, -11, 15, 11, '#d9a45f') + Q(1, -9, 12, 9, '#c98f4a') + Q(-10, -20, 13, 9, '#e3b574') + S('M-14 -6.500h15M1 -5h12M-10 -16h13', '#b8803f', 1) + S('M-4 -20q2 -5 6 -3', '#4f9a5c', 1.6, ' stroke-linecap="round"') },
  churrasco: { alto: 1, w: 24, h: 26, s: () => S('M-6 0l3 -10M6 0l-3 -10', '#5b6066', 1.4) + P('M-9 -13h18q-1 6 -9 6t-9 -6z', '#3a4148') + S('M-9 -13.500h18', '#8b98a5', 1.2) + S('M-6 -15h4M0 -15h5', '#b8503a', 2.4, ' stroke-linecap="round"') + `<g class="vi_f">${S('M-4 -18q-2 -3 0 -6M2 -18q-2 -3 0 -6', '#ffffff', 1.2, ' stroke-linecap="round" opacity=".8"')}</g>` },
  telescopio: { alto: 1, w: 24, h: 26, s: () => S('M0 -12L-7 0M0 -12L7 0M0 -12V0', '#8a6a4e', 1.4) + `<g transform="translate(0 -14) rotate(-32)">${Q(-9, -2.500, 18, 5, '#e6ebee', 1)}${Q(8, -3.2, 3.5, 6.4, '#5b6f80', 1)}</g>` },
  gari: { w: 22, h: 20, s: () => Q(-6, -13, 12, 11, '#5fae7a', 1.5) + Q(-7, -15, 14, 2.6, '#3f8a5c', 1) + S('M-3 -10v5M0 -10v5M3 -10v5', '#ffffff', 0.9, ' opacity=".6"') + C(4, -1.6, 1.6, '#2b2f3f') }
};
VA.PASSA = PASSA;
const noAr = (d, r) => { // coisas pequenas no céu ou no parapeito
  const x = r.tipo === 'alto' ? 262 : 206; if (d.ex === 'pipas') return vz(d, `<g class="vi_c">${P(`M${x} 14l5 6l-5 7l-5 -7z`, '#5bc0eb')}${S(`M${x} 27q3 3 0 6t1 6`, '#5bc0eb', 1)}${P(`M${x + 34} 7l4 5l-4 6l-4 -6z`, '#ffb627')}${S(`M${x + 34} 18q-3 3 0 5t-1 5`, '#ffb627', 1)}</g>`, 'pipas');
  if (d.ex === 'balao') return vz(d, `<g class="vi_o">${P(`M${x + 14} 6q11 0 11 11q0 6 -8 13h-6q-8 -7 -8 -13q0 -11 11 -11z`, '#ff8a7a')}${P(`M${x + 14} 6q5 0 5 11q0 6 -3 13h-4q-3 -7 -3 -13q0 -11 5 -11z`, '#ffd166')}${S(`M${x + 11.5} 30l1 5M${x + 16.5} 30l-1 5`, '#8a6a4e', 0.7)}${Q(x + 11.5, 34.5, 5, 4, '#a9784d', 0.8)}</g>`, 'balao'); return ''; };

// ---------- montagem ----------
VA.nSVG = 0;
VA.cena = (d, o = {}) => {
  VA.nSVG++;
  const ct = d.ct = VC.de(d.c, d.p), V = sorte((d.v ^ hash(d.l + d.c)) >>> 0), R = sorte((d.v + d.y * 7919) >>> 0);
  const mundo = d.l !== 'marte' && d.l !== 'nave';
  d.neve = d.e === 'i' && mundo && ct.k === 'f' && ['US', 'CA', 'DE', 'JP', 'KR', 'BO'].includes(d.p) || (d.e === 'i' && ['Bariloche', 'Mendoza'].includes(d.c)) || d.t === 'neve';
  d.sx = d.h === 'd' ? 300 - (d.v % 40) : d.h === 'm' ? 132 : d.h === 't' ? 150 : 306;
  const T = d.pal = paleta(ct, d), K = !mundo ? { g: ['#d98a62', '#f6d9b4'], hz: '#f0c49a', bg: null, casa: d.h === 'n' ? ['#2a1a3a', 0.4] : null, gen: null, noite: d.h === 'n', luz: 1 } : d.t === 'chuva' && d.h !== 'n' ? CHUVA : d.t === 'neve' && d.h !== 'n' ? NEVEC : CEU[d.h] || CEU.d;
  if (!mundo && d.h === 'n') { K.g = ['#1a1230', '#5a3050']; K.hz = '#5a3050'; }
  d.noite = !!K.noite;
  for (const q of d.g || []) if (!q.k) q.k = VA.cara(q.p, q.a, { agora: q.agora, astro: d.l === 'marte' });
  const r = (L[d.l] || L.casa)(d, V, R), id = 'vic' + (++UID); d.fx = r.tipo === 'alto' ? 300 : r.cx > 200 ? 326 : 250;
  const luz = K.luz ? '#ffd87a' : '#c3e4ee', fim = Object.assign({}, T, { w: luz, j: K.noite ? '#ffdf8a' : K.luz ? '#ffe9b8' : '#ffffff' });
  const dt = datas(d, r, V, R), gt = gente(d, r, R); let passa = '';
  if (d.ex && PASSA[d.ex] && (r.tipo === 'fora' || (PASSA[d.ex].alto && !r.semEu && ['alto', 'dentro'].includes(r.tipo)))) { const o1 = PASSA[d.ex], xe = Math.max(r.x0 - 2, (r.iniX || r.x0) - o1.w / 2 - 6); if ((r.iniX || r.x0) - o1.w > r.x0 - 26) { passa = G(xe, (r.py || PY) - 1, vz(d, o1.s(), d.ex)); r.hot = r.hot.concat(Object.assign(hot(d.ex, xe - o1.w / 2, PY - o1.h, o1.w, o1.h), { ext: 1 })); } }
  else if (d.ex === 'pipas' || d.ex === 'balao') { if (r.tipo === 'fora' || r.tipo === 'alto') { passa = noAr(d, r); r.hot = r.hot.concat(Object.assign(hot(d.ex, (r.tipo === 'alto' ? 262 : 206) - 6, 4, 44, 34), { ext: 1 })); } }
  let s = '';
  if (r.tipo !== 'nave') s += mundo ? ceuS(d, K, R, id) + dt.ceu + ceuFuturo(d, V) : `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K.g[0]}"/><stop offset="1" stop-color="${K.g[1]}"/></linearGradient></defs><rect x="-90" y="-40" width="540" height="120" fill="url(#${id})"/>` + f(K.noite, S(Array.from({ length: 24 }, () => `M${n(R() * 360)} ${n(-6 + R() * 40)}h.01`).join(''), '#ffffff', 1.1, ' stroke-linecap="round"'));
  // cidade, com um véu de distância e a luz da hora
  if (mundo) {
    const cy = r.cy || 64, base = r.tipo === 'dentro' || r.tipo === 'alto';
    let c = f(r.cs > 0.7 || !base, fundo(d, ct, V)) + amanha(d, ct, V);
    c = (base && cy !== 64 ? G(0, cy - 64, c) : c) + (r.cs >= 0.45 || base ? G(r.cx, cy, ct.a(), r.cs) : '');
    if (base) c += P(`M-90 ${cy - 0.4}H450V112H-90z`, ['mar', 'rio', 'lago'].includes(ct.t) ? '$m' : '$g') + f(['mar', 'rio', 'lago'].includes(ct.t), S(`M${n(r.cx - 60)} ${cy + 5}h14M${n(r.cx - 10)} ${cy + 8}h16M${n(r.cx + 40)} ${cy + 4}h12`, '$n', 1.2, ' stroke-linecap="round"')) + f(r.tipo === 'alto' && ct.d, fundo(d, Object.assign({}, ct, { d: Math.min(2, ct.d) }), V).replace(/^/, '<g transform="translate(0 14)">').replace(/\$a/g, '$b') + '</g>');
    s += banho(c, fim, [[K.hz, K.noite ? 0.06 : r.tipo === 'dentro' ? 0.12 : 0.2], K.bg]);
    s += banho(chao(d, ct, r, T), fim, [K.casa && [K.casa[0], K.casa[1] * 1.1]]);
  }
  const de = r.tipo === 'dentro' || r.tipo === 'nave', kc = de && K.casa ? [K.noite ? '#3a2f52' : K.casa[0], K.casa[1] * (K.noite ? 0.62 : 0.4)] : K.casa;
  s += banho(r.s, fim, [kc]);
  if (de && K.noite && mundo && d.l !== 'cela') s += `<ellipse cx="${n((r.x0 + r.x1) / 2)}" cy="74" rx="96" ry="26" fill="#ffd98a" opacity=".16"/>`;
  s += tinge(dt.tr, K.casa && [K.casa[0], K.casa[1] * 0.35]);
  if (d.t === 'chuva' && mundo && r.tipo === 'fora') s += S(Array.from({ length: 30 }, (_, i) => `M${n(-30 + ((i * 47) % 420) + R() * 9)} ${n(-4 + ((i * 29) % 82))}l-2.400 7`).join(''), '#eef6fa', 0.9, ' stroke-linecap="round" opacity=".7"');
  s += tinge(passa, K.casa && [K.casa[0], K.casa[1] * 0.5]) + tinge(gt.s, K.gen) + tinge(dt.fr, K.gen);
  if (d.t === 'neve' && r.tipo === 'fora') s += S(Array.from({ length: 34 }, (_, i) => `M${n(-30 + ((i * 53) % 420) + R() * 9)} ${n(-4 + ((i * 31) % 90))}h.01`).join(''), '#ffffff', 2, ' stroke-linecap="round"');
  if (r.tipo === 'fora' && d.e === 'p' && (d.p === 'JP' || d.p === 'KR')) s += S(Array.from({ length: 14 }, (_, i) => `M${n(10 + ((i * 61) % 340))} ${n(8 + ((i * 37) % 70))}l1.600 1`).join(''), '#f9b9cf', 1.8, ' stroke-linecap="round"');
  const vb = o.vb || '0 0 360 92';
  return { svg: `<svg class="vi_svg" viewBox="${vb}" preserveAspectRatio="${o.par || 'xMidYMax meet'}" aria-hidden="true" focusable="false">${s}</svg>`, hot: r.hot.concat(dt.H, gt.H), r, noite: d.noite, ceu: K.g[0], base: r.tipo };
};
})();
