/* BoboLife — televisão (tw_): os desenhos. O guichê de "O Último Centavo", o cenário do seu programa, os anúncios e o aparelho.
   CARREGAR DEPOIS de televisao.js e de filme_cena.js; ANTES de televisao_tela.js. Só desenha: nada de estado.
   Palco de 360 x 200. As pessoas são as do jogo (AT.ator); o resto é daqui. */
'use strict';
(function () {
const B = window.B, TW = B.sys && B.sys.televisao, AT = B.sys && B.sys.filme && B.sys.filme.arte; if (!TW || !AT || !AT.C) return;
const { ator, C, R, E, P, L, T, G, ob, mix } = AT.C, A = TW.arte = {}, W = 360, H = 200;
const VERDE = '#0f3b2e', COBRE = '#c9773f', CREME = '#f6ecd4', LED = '#ff5a3c';
const n1 = v => Math.round(v * 10) / 10;
const hash = s => { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; };
const svg = (s, nome, topo) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidY${topo ? 'Min' : 'Mid'} slice" class="tw-svg${topo ? ' tw-est' : ''}" role="img" aria-label="${B.esc(nome)}" focusable="false">${s}</svg>`;

// ---------- a moeda: um centavo, polida ----------
A.moeda = (x, y, r, brilha) => G(C(0, 0, 20, '#8a4a22') + C(0, -1, 19, '#d98a4e') + C(0, -1, 15.5, '#c9773f') + L('M-12 -9 A15 15 0 0 1 4 -15.6', '#ffd9b0', 2.4) + T('1', -1, 7, 21, { c: '#7a3d18', f: 'serif' }) + T('centavo', 0, 13, 5.6, { c: '#7a3d18' }) + (brilha ? `<g class="tw-brilho">${P('M13 -18 l1.8 5 5 1.8 -5 1.8 -1.8 5 -1.8 -5 -5 -1.8 5 -1.8Z', '#fff6dc')}</g>` : ''), `translate(${n1(x)} ${n1(y)}) scale(${n1(r) / 20})`);
// a gaveta de dinheiro enche a cada senha
const maco = (x, y, c = '#8fc08a') => R(x, y, 25, 8, mix(c, '#000000', 0.22), 1.5) + R(x, y - 1.6, 25, 7, c, 1.5) + R(x + 9.5, y - 1.6, 6, 7, CREME) + C(x + 4.6, y + 1.9, 1.5, mix(c, '#000000', 0.25));
const pilha = n => { const q = [0, 1, 2, 3, 5, 7, 10, 14, 18][Math.max(0, Math.min(8, n))]; let s = ''; for (let i = 0; i < q; i++) { const col = i % 3, lin = Math.floor(i / 3); s += maco(276 + col * 26 + (lin % 2 ? 2 : 0), 147 - lin * 7.6, ['#8fc08a', '#a8c98e', '#7fb39a'][(i * 7) % 3]); } return s; };
const pessoas = (y, k, c) => { let s = ''; for (let i = 0; i < 10; i++) { const h = hash(k + i), x = 8 + i * 38 + (h % 9), d = h % 8, z = 11 + (h >> 3) % 4; s += C(x, y + d, z, c) + E(x, y + d + z + 14, z + 8, 16, c); if (h % 5 === 0) s += E(x, y + d - z + 2, z * 0.8, 5, c); if (h % 7 === 1) s += C(x + 2, y + d - z - 3, 5, c); } return s; };

// o visor verde do caixa e a caneta atrás da orelha
const viseira = (x, y, t) => { const k = t / 50; return G(P('M22 27 Q50 12 78 27 L80 34 Q50 22 20 34Z', '#1f8a5f', ' opacity=".92"') + P('M20 33 Q50 20 80 33 Q90 42 74 43 Q50 34 26 43 Q10 42 20 33Z', '#37c98c', ' opacity=".62"') + L('M22 27 Q50 12 78 27', '#0c4a33', 2.4), `translate(${n1(x)} ${n1(y)}) scale(${k.toFixed(3)}) translate(-50 -46)`); };

// o guichê. o = { n senhas certas, host, me, hm, mm, led texto do painel, fim, carimbo }
A.guiche = o => {
  let s = R(0, 0, W, H, VERDE);
  for (let i = 0; i < 13; i++) s += R(i * 30 - 6, 0, 14, 130, mix(VERDE, '#ffffff', 0.035));
  s += R(0, 0, W, 7, COBRE) + R(0, 7, W, 2, mix(COBRE, '#000000', 0.35));
  // o cofre, ao fundo
  s += C(38, 62, 33, '#24584a') + C(38, 62, 28, '#8f9a93') + C(38, 62, 23, '#a9b3ab') + [0, 60, 120].map(a => `<g transform="rotate(${a} 38 62)">${R(20, 60.5, 36, 3, '#5d6a63')}</g>`).join('') + C(38, 62, 6, '#5d6a63') + C(38, 62, 2.6, '#c9d2cb');
  // painel de senha
  s += R(100, 16, 104, 34, '#151210', 4) + R(102, 18, 100, 30, '#241613', 3) + T(o.led || 'SENHA', 152, 38, String(o.led || '').length > 9 ? 13 : 17, { c: LED, f: 'mono', ls: 1 }) + R(112, 9, 2, 8, '#0a231b') + R(190, 9, 2, 8, '#0a231b');
  // a janela do guichê, em arco
  s += P('M206 142 V62 Q206 18 262 18 Q318 18 318 62 V142Z', COBRE) + P('M213 142 V64 Q213 25 262 25 Q311 25 311 64 V142Z', '#e9d9b0') + P('M213 142 V64 Q213 25 262 25 Q311 25 311 64 V142Z', '#1d5a47', ' opacity=".34"');
  s += T('GUICHÊ ÚNICO', 262, 15.5, 7.4, { c: CREME, ls: 1.4 });
  s += `<g class="tw-host">${ator({ p: o.host }, 262, 78, 44, { c: 'terno', m: o.hm || 'serio', b: o.hb })}${viseira(262, 78, 44)}</g>`;
  s += P('M222 142 V66 Q223 44 240 34 L232 142Z', '#ffffff', ' opacity=".10"') + P('M300 142 V60 L306 66 V142Z', '#ffffff', ' opacity=".10"');
  // furinhos de falar, no vidro
  for (let i = 0; i < 7; i++) s += C(262 + Math.cos(i * 1.047) * (i === 6 ? 0 : 6), 128 + Math.sin(i * 1.047) * (i === 6 ? 0 : 6), 1.3, '#7a5a3a', ' opacity=".5"');
  // balcão
  s += R(150, 140, 210, 9, '#e0a06a', 2) + R(150, 148, 210, 40, '#8a4a26') + R(150, 148, 210, 3, '#6b3617'); for (let i = 0; i < 5; i++) s += R(158 + i * 41, 156, 32, 40, '#7a3f1f', 2);
  s += `<g class="tw-pilha">${pilha(o.n || 0)}</g>`;
  if (o.moeda) s += A.moeda(222, 132, 8.5, 1);
  // caneta presa por uma corrente
  s += L('M176 140 q4 9 10 2 q5 -8 10 -1', '#d8d2c0', 1.2) + `<g transform="rotate(-24 197 138)">${R(192, 136.4, 17, 2.8, '#1c3d7a', 1.4)}</g>`;
  // você, na banqueta de ferro
  s += R(102, 172, 5, 30, '#3a3f3d') + R(128, 172, 5, 30, '#3a3f3d') + E(117, 172, 26, 5, '#59615d') + `<g class="tw-eu">${ator({ p: o.me }, 117, 92, 48, { c: 'proprio', m: o.mm || 'neutro', b: o.mb })}</g>`;
  s += pessoas(180, 'fila' + (o.k || ''), '#071d17');
  if (o.fim === 'g') s += papel(o.k || 'x');
  return svg(s, `Palco de O Último Centavo: ${o.host.first} atrás do vidro do guichê, você na banqueta. ${o.led || ''}`, 1);
};
const papel = k => { let s = ''; for (let i = 0; i < 34; i++) { const h = hash(k + 'p' + i); s += `<g class="tw-papel" style="--d:${(h % 24) / 10}s;--x:${(h >> 4) % 30 - 15}px">${R((h >> 3) % 350, (h >> 7) % 120 - 20, 5, 8, ['#ffd25e', '#8fc08a', LED, CREME, '#6fb7d8'][h % 5], 1, ` transform="rotate(${h % 90} ${(h >> 3) % 350} ${(h >> 7) % 120 - 20})"`)}</g>`; } return `<g class="tw-chuva">${s}</g>`; };

// a vinheta
A.vinheta = () => {
  let s = R(0, 0, W, H, VERDE); for (let i = 0; i < 24; i++) s += `<g transform="rotate(${i * 15} 180 96)">${P('M180 96 L172 -160 H188Z', mix(VERDE, '#ffffff', 0.06))}</g>`;
  s += `<g class="tw-gira">${A.moeda(180, 66, 44, 1)}</g>` + T('O ÚLTIMO', 180, 137, 25, { c: CREME, f: 'serif', ls: 3 }) + T('CENTAVO', 180, 168, 36, { c: '#ffb67a', f: 'serif', ls: 2 }) + R(112, 178, 136, 1.6, COBRE);
  return svg(s, 'Vinheta de O Último Centavo, com uma moeda de um centavo');
};

// ---------- o anúncio ----------
A.anuncio = ad => {
  const [ic, n, f, , c1, c2] = ad; let s = R(0, 0, W, H, c1); for (let i = 0; i < 18; i++) s += `<g transform="rotate(${i * 20} 92 100)">${P('M92 100 L78 -200 H106Z', mix(c1, c2, 0.1))}</g>`;
  s += C(92, 100, 62, mix(c1, '#ffffff', 0.55)) + `<text x="92" y="126" font-size="74" text-anchor="middle" class="tw-pula">${ic}</text>`;
  const q = n.split(' '), l = ['']; q.forEach(w => { if ((l[l.length - 1] + ' ' + w).trim().length > 13 && l[l.length - 1]) l.push(w); else l[l.length - 1] = (l[l.length - 1] + ' ' + w).trim(); });
  l.slice(0, 4).forEach((t, i) => { s += T(t, 258, 100 - (l.length - 1) * 15 + i * 31, t.length > 11 ? 23 : 28, { c: c2, f: 'cond', b: 900 }); });
  return svg(s, `Anúncio: ${n}. ${f}`);
};

// ---------- o seu programa ----------
const planta = (x, y, k = 1, c = '#3f8f5a') => G(P('M-13 0 H13 L9 24 H-9Z', '#c8743f') + R(-15, -4, 30, 6, '#d98a55', 2) + [[-26, -30, -14], [24, -34, 12], [-12, -50, -5], [12, -54, 6], [0, -62, 0], [-30, -12, -16], [30, -14, 16]].map(q => P(`M0 -2 Q${q[2]} ${q[1] * 0.6} ${q[0]} ${q[1]} Q${q[0] * 0.2} ${q[1] * 0.7} 0 -2Z`, c) + L(`M0 -2 Q${q[2]} ${q[1] * 0.6} ${q[0]} ${q[1]}`, mix(c, '#000000', 0.2), 1)).join(''), `translate(${x} ${y}) scale(${k})`);
const SOFA = [
  () => P('M158 118 Q158 92 186 92 H322 Q348 92 348 118 V168 H158Z', '#c8912a') + P('M168 116 Q168 100 186 100 H250 V146 H168Z M256 100 H322 Q338 100 338 116 V146 H256Z', '#dba63a') + [[190, 118], [226, 118], [280, 118], [316, 118]].map(q => C(q[0], q[1], 1.8, '#9c6c18')).join(''),
  () => P('M160 122 Q160 98 184 98 H324 Q346 98 346 122 V168 H160Z', '#8a5a6a') + [172, 200, 228, 256, 284, 312].map(x => R(x, 104, 5, 42, '#a87484', 0, ' opacity=".6"')).join('') + P('M176 95 L236 95 L230 132 L206 124 L182 132Z', '#e8d8b8') + [[190, 104], [206, 112], [222, 104], [198, 122], [214, 122]].map(q => C(q[0], q[1], 3.2, '#c86a5a') + C(q[0], q[1], 1.3, '#ffe39a')).join(''),
  () => [176, 236, 296].map(x => P(`M${x - 22} 100 Q${x} 92 ${x + 22} 100 L${x + 25} 148 H${x - 25}Z`, '#eef0ee') + [-11, 0, 11].map(d => R(x + d - 2, 106, 4, 34, '#cfd5d2', 2)).join('') + R(x - 27, 146, 54, 8, '#dfe4e1', 3) + R(x - 23, 152, 5, 26, '#cfd5d2') + R(x + 18, 152, 5, 26, '#cfd5d2')).join('')
];
const FRENTE = [() => P('M150 120 Q150 112 160 112 Q172 112 172 124 V176 H150Z M334 124 Q334 112 346 112 Q356 112 356 120 V176 H334Z', '#b57f1e') + R(166, 146, 174, 28, '#d09a30', 6) + R(166, 168, 174, 8, '#a87418'), () => P('M152 126 Q152 116 162 116 Q174 116 174 128 V176 H152Z M332 128 Q332 116 344 116 Q354 116 354 126 V176 H332Z', '#764858') + R(168, 148, 170, 26, '#97677a', 6) + R(168, 168, 170, 8, '#643a48'), () => ''];
const HORA = [
  () => R(0, 0, W, H, '#fbe3b0') + R(0, 0, W, 150, '#fde9bf') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => R(i * 42, 0, 20, 150, '#fbdf9f')).join('') + R(24, 22, 74, 62, '#ffffff', 4) + R(29, 27, 64, 52, '#a9dcf2', 2) + C(72, 46, 11, '#ffd25e') + P('M29 79 V66 Q44 54 60 66 Q76 56 93 66 V79Z', '#8cc77e') + R(59, 27, 3, 52, '#ffffff'),
  () => R(0, 0, W, H, '#3a2748') + R(0, 0, W, 150, '#46305a') + R(18, 16, 96, 72, '#1c1430', 4) + R(22, 20, 88, 64, '#24305c', 2) + [28, 41, 55, 70, 84, 97].map((x, i) => { const h = [30, 44, 24, 50, 34, 26][i]; return R(x, 84 - h, 11, h, '#141a38') + [0, 1, 2, 3].map(j => (hash('j' + i + j) % 3 ? R(x + 2 + (j % 2) * 5, 84 - h + 5 + Math.floor(j / 2) * 9, 2.6, 4, '#ffd98a') : '')).join(''); }).join('') + C(98, 30, 5, '#fff3cf'),
  () => R(0, 0, W, H, '#141a2e') + R(0, 0, W, 150, '#1a2138') + P('M54 40 L84 40 L98 74 H40Z', '#e8b25a') + P('M40 74 H98 L132 160 H6Z', '#e8b25a', ' opacity=".13"') + R(67, 74, 4, 86, '#4a3a2a') + E(69, 160, 18, 4, '#4a3a2a')
];
// sentar: o corpo acaba no assento e as pernas passam por cima dele
const pernas = (x, y, c, k = 1) => [-12, 12].map(d => L(`M${x + d * k} ${y} Q${x + d * 1.3 * k} ${y + 4} ${x + d * 1.25 * k} ${y + 36 * k}`, c, 15 * k)).join('');
const CALCA = ['#39425e', '#4a3b32', '#2f4a4a', '#5a4a6a', '#3d5a94'];
const calca = p => CALCA[hash(p.first) % CALCA.length];
// o = { s: { n, so, h }, me, mm, mb, g: { tipo, p }, gm, gb, vazio, pts }
A.estudio = o => {
  const s0 = o.s, g = o.g, noite = s0.h > 0; let s = HORA[s0.h | 0]();
  s += R(0, 150, W, 50, ['#d9a866', '#5a3a4a', '#262c44'][s0.h | 0]) + E(180, 178, 168, 15, ['#c2744a', '#8a4a5a', '#343c5c'][s0.h | 0]);
  // o letreiro com o nome do programa: cabe em uma ou duas linhas
  const nm = String(s0.n), ls = nm.length > 15 ? parte(nm) : [nm], cx = 250, z = Math.min(23, 235 / Math.max(...ls.map(t => t.length)) * 0.92 / 0.62); const lc = noite ? '#ffe2a0' : '#b5452f';
  s += `<g class="${noite ? 'tw-neon' : ''}">` + ls.map((t, i) => T(t, cx, (ls.length > 1 ? 37 : 42) + i * (z + 1), n1(z), { c: lc, f: 'cond', b: 800, w: t.length * z * 0.5 > 196 ? 196 : 0 })).join('') + '</g>';
  if (!(g && g.tipo === 'planta')) s += planta(133, 142, 0.86);
  s += SOFA[s0.so | 0]();
  if (g && !o.vazio) {
    const p = g.p; let q = '';
    if (g.tipo === 'pet') q = ator({ pet: p.species, p }, 252, 112, 74, { m: o.gm });
    else if (g.tipo === 'planta') q = planta(252, 130, 1.15, '#4aa368');
    else if (g.tipo !== 'melhores') { const kid = p.age < 12; q = ator({ p }, 252, kid ? 100 : 88, kid ? 42 : 47, { c: g.tipo === 'caixa' ? 'terno' : 'proprio', m: o.gm || 'neutro', b: o.gb, ate: kid ? 114 : 118 }); if (g.tipo === 'caixa') q += viseira(252, 88, 47); }
    s += `<g class="tw-conv${g.tipo === 'vida' ? ' tw-turvo' : ''}">${q}</g>`;
  }
  const cv = g && !o.vazio && !/^(pet|planta|melhores)$/.test(g.tipo) ? `<g class="${g.tipo === 'vida' ? 'tw-turvo' : ''}">${pernas(252, 153, g.tipo === 'caixa' ? '#27334a' : calca(g.p), g.p.age < 12 ? 0.7 : 1)}</g>` : '';
  if (g && g.tipo === 'melhores') s += R(206, 96, 92, 46, '#17131f', 4) + R(210, 100, 84, 38, '#8fc7d8', 2) + T('MELHORES', 252, 117, 12, { c: '#17131f', f: 'cond' }) + T('MOMENTOS', 252, 131, 12, { c: '#17131f', f: 'cond' });
  s += FRENTE[s0.so | 0]() + cv;
  // a sua poltrona
  s += P('M22 118 Q22 98 44 98 H90 Q112 98 112 118 V176 H22Z', '#2f7f78') + `<g class="tw-eu">${ator({ p: o.me }, 67, 88, 47, { c: 'proprio', m: o.mm || 'feliz', b: o.mb, ate: 118 })}</g>` + P('M14 128 Q14 118 24 118 Q34 118 34 130 V180 H14Z M100 130 Q100 118 110 118 Q120 118 120 128 V180 H100Z', '#256a64') + R(30, 150, 74, 26, '#3a948c', 5) + R(30, 170, 74, 9, '#1f5a55') + pernas(67, 156, calca(o.me));
  // mesinha e canecas
  s += E(142, 170, 22, 5, '#e9e0cc') + R(140, 172, 4, 20, '#b9ae95') + P('M130 158 h9 v10 q-4.5 2 -9 0Z', '#e8623f') + L('M139 160 q5 0 4 4 q-1 3 -4 2', '#e8623f', 1.6) + P('M146 160 h8 v9 q-4 2 -8 0Z', '#3f9a8a');
  s += pessoas(190, 'pl' + s0.n, noite ? '#0c0a18' : '#5a3a2a');
  return svg(s, `Cenário do programa ${s0.n}` + (g && !o.vazio ? `, com ${g.p.first} no sofá` : ''), 1);
};
const parte = t => { const w = t.split(' '); if (w.length < 2) return [t]; let b = 1, m = 99; for (let i = 1; i < w.length; i++) { const d = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (d < m) { m = d; b = i; } } return [w.slice(0, b).join(' '), w.slice(b).join(' ')]; };

// o medidor de audiência: as últimas edições em barrinhas, a de hoje acesa
A.medidor = (l, txt) => {
  const mx = Math.max(12, ...l.map(q => q[2])), n = Math.min(8, l.length), v = l.slice(-n); let s = R(0, 0, W, H, '#11141c'); for (let i = 0; i < 6; i++) s += R(0, 26 + i * 27, W, 1, '#222838');
  const lw = 26, x0 = 200 - (n * (lw + 8)) / 2 + 60; v.forEach((q, i) => { const h = Math.max(3, q[2] / mx * 108), hj = i === n - 1; s += `<g class="${hj ? 'tw-sobe' : ''}">${R(Math.max(150, x0) + i * (v.length > 6 ? 25 : lw + 8), 152 - h, v.length > 6 ? 18 : lw, h, hj ? '#ffd25e' : '#4a5672', 3)}</g>`; });
  s += T(txt, 78, 104, txt.length > 3 ? 50 : 60, { c: '#ffd25e', f: 'mono' }) + T(parseFloat(txt.replace(',', '.')) < 2 ? 'PONTO' : 'PONTOS', 78, 128, 13, { c: '#aeb8d0', ls: 3 }) + T('AUDIÊNCIA', 78, 46, 10, { c: '#7a86a4', ls: 3 });
  return svg(s, `Audiência: ${txt} pontos`);
};
})();
