/* BoboLife — O gibi da sua vida (prefixo gb_): os quadros que faltavam em cenas_quadros.js. Mesmo pincel, mesma tela de 340x120.
   Cada um recebe o momento z e devolve [desenho, descrição], como os outros. z.o.p e z.o.q: quem contracena; z.o.v: a variante do cenário. */
'use strict';
(function () {
const B = window.B, AR = B.sys && B.sys.cenas;
if (!AR || !AR.kit || !AR.quadros) return;
const { P, S, C, E, Q, G, T, gira, gente, longe, bicho, fig, gatinho, cachorrinho, pombo, ceu, fora, janela, dentro, planta, quadro, mic, n, um, hash } = AR.kit;
const X = AR.quadros, $w = '#ffffff', $r = '#ff5a4e', $b = '#4d7cfe', $y = '#ffd23f', $g = '#3fbf6f', $c = '#5bc0eb', $v = '#8e5cf0', INK = '#1e1b2e';
const dia = z => { z.h = 'd'; z.noite = false; return z; };
const bicho2 = (p, x, y, k) => (p ? (/^Cach/.test(p.species) && !p.av ? cachorrinho(x, y, '#c98a4b', k * 0.62) : bicho(p, x, y, k)) : '');

// a sala de casa: sofá, janela, tapete. Bebê fica no tapete; bicho, no braço do sofá
X.gb_sala = z => {
  const p = z.o.p, q = z.o.q, b = z.o.b, bb = z.a < 3;
  let s = dentro(z) + janela(z, 22, 12, 58, 42, { cort: um(z.R, ['#fff1cf', '#ffd9d0', '#d8ecd2']) });
  if (z.o.v === 'tv') s += Q(262, 34, 66, 44, INK, 4) + Q(267, 38, 56, 34, '#7fd08a', 2) + S('M295 38v34M267 55h10M313 55h10', $w, 1.4) + C(290, 60, 3, $w) + Q(286, 78, 18, 26, '#7a5136');
  else if (z.o.v === 'cel') s += S('M288 104V44M288 104l-12 14M288 104l12 14', INK, 3) + C(288, 38, 17, 'none', ` stroke="${$w}" stroke-width="6"`) + Q(281, 26, 14, 24, INK, 3) + Q(283, 29, 10, 17, '#9fd4f5', 1);
  else s += quadro(258, 16, 46, 30, S('M264 42l10 -14l8 8l7 -9l9 15', '#7fb0a0', 3)) + planta(318, 106, 1);
  const sf = um(z.R, ['#5f8fa8', '#c9764f', '#8a78b8', '#7a9a62']);
  s += Q(66, 64, 178, 52, sf, 14) + Q(56, 82, 26, 36, B.av.shade(sf, 0.84), 9) + Q(228, 82, 26, 36, B.av.shade(sf, 0.84), 9);
  if (bb) {
    s += (p ? gente(p, 206, 50, 0.76, { m: 88 }) : '') + (q ? gente(q, 262, 58, 0.68, { m: 84 }) : '') + E(130, 114, 74, 10, '#ffe08a') + z.eu(126, 74, 0.82, { m: z.o.m ?? 76, corta: 112 });
    s += Q(166, 100, 13, 13, $r, 2) + T('A', 172.5, 110.5, 10) + Q(181, 102, 13, 13, $b, 2) + T('B', 187.5, 112.5, 10) + Q(74, 101, 13, 13, $g, 2) + T('?', 80.5, 111.5, 10);
  } else {
    s += (p ? gente(p, 206, p.age < 12 ? 62 : 52, 0.8, { m: z.o.mp ?? 74 }) : '') + (q ? gente(q, 270, 62, 0.68, { m: 78 }) : '') + z.eu(126, z.a < 12 ? 62 : 52, 0.84, { m: z.o.m ?? 70 }) + (b ? bicho2(b, p ? 256 : 204, p ? 84 : 98, 2.6) : '');
  }
  return [s, 'A sala de casa'];
};
// cadeia: a cela, o portão por onde se sai
X.gb_cela = z => {
  const p = z.o.p || z.fig('cela', 46);
  if (z.o.v === 'sai') {
    let s = fora(dia(z), { y: 84, chao: 'rua', cx: 270, k: 1 }) + Q(-4, 4, 148, 84, '#a9a7b0') + S('M-4 24H144M-4 44H144M-4 64H144M30 4v20M90 4v20M60 24v20M120 24v20M30 44v20M90 64v20', '#918f9a', 1.6) + S('M-4 4H144', '#7d7b88', 6) + S('M0 0q6 -8 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0', '#5b5966', 1.6);
    s += Q(58, 30, 52, 58, '#3a3846') + S('M66 30V88M76 30V88', '#6d6b7a', 3) + (z.o.p ? gente(z.o.p, 246, 52, 0.8, { m: 92, b: 'abracaE' }) : pombo(236, 96, 1.6)) + z.eu(166, 52, 0.84, { m: z.o.m ?? 88, b: z.o.p ? 'abraca' : 'alto' });
    return [s, 'Você do lado de fora do portão'];
  }
  let s = Q(0, 0, 340, 120, '#b9b6c4') + S('M0 22H340M0 48H340M0 74H340M40 0v22M120 0v22M200 0v22M280 0v22M80 22v26M160 22v26M240 22v26M40 48v26M280 48v26', '#a5a2b2', 1.6) + Q(256, 12, 44, 28, '#9fd4f5', 2) + S('M267 12v28M278 12v28M289 12v28', '#6d6b7a', 3);
  s += Q(-4, 74, 110, 8, '#6d6b7a', 2) + Q(-4, 62, 104, 13, $w, 4) + Q(-4, 40, 110, 6, '#6d6b7a', 2) + S('M104 30V120', '#6d6b7a', 5) + S('M306 58v9M311 58v9M316 58v9M321 58v9M303 66l22 -7M306 74v9M311 74v9', '#7a7788', 1.8);
  s += gente(p, 216, 54, 0.8, { f: 'jail', m: 64 }) + z.eu(146, 54, 0.84, { f: 'jail', m: z.o.m ?? 34 }) + E(276, 112, 20, 5, '#8f8c9c') + S('M266 108q4 -8 14 -4', '#ffd76a', 3);
  s += S('M12 -4V124M56 -4V124M100 -4V124M184 -4V124M262 -4V124M306 -4V124', '#4a4858', 5) + S('M-4 116H344', '#4a4858', 6);
  return [s, 'Você na cela, com quem já estava lá'];
};
// o guichê: banco, contas, prêmio; e a fila que tem até depois do fim
X.gb_guiche = z => {
  const v = z.o.v || 'banco', x = z.o.x || z.fig('guiche', 47), fim = v === 'fim';
  let s;
  if (fim) {
    s = Q(0, 0, 340, 120, '#cfe4f7') + Q(0, 60, 340, 60, '#e6f0fa') + [[20, 34, 1.3], [140, 18, 1], [250, 30, 1.2]].map(([a, b, k]) => P(`M${a} ${b}q-5 -10 8 -10q4 -10 16 -4q12 -4 13 6q10 2 4 9z`, $w)).join('') + P('M-6 100q16 -14 34 -4q14 -14 34 -2q18 -12 36 0q18 -14 38 0q16 -12 36 0q18 -14 36 0q18 -12 36 0q18 -12 34 0q18 -10 40 6V124H-6z', $w);
  } else s = dentro(z, { c: v === 'premio' ? '#ffe3a8' : '#d5e2ee', pp: 0, piso: '#8d99ab' }) + (v === 'premio' ? S(Array.from({ length: 16 }, () => `M${n(z.R() * 340)} ${n(z.R() * 80)}l3 2`).join(''), $g, 4) + S(Array.from({ length: 14 }, () => `M${n(z.R() * 340)} ${n(z.R() * 80)}l-3 2`).join(''), $r, 4) : '');
  s += gente(x, 266, 58, 0.76, { m: z.o.mx ?? 45, f: fim ? 'polo' : 'suit', k: fim ? '#7fb7e0' : undefined });
  if (z.o.p) s += gente(z.o.p, 74, 56, 0.8, { m: 88 });
  if (z.o.b) s += bicho2(z.o.b, 76, 108, 2.8); if (z.o.pom) s += Q(50, 98, 60, 26, '#c98a5a', 3) + pombo(76, 97, 2.6);
  s += z.eu(158, 54, 0.84, { m: z.o.m ?? 60, b: v === 'banco' && z.o.maos ? 'alto' : 0 });
  s += Q(216, 92, 124, 32, '#a9704a') + Q(212, 88, 132, 7, '#c98a5a', 2) + Q(224, 93, 88, 16, INK, 3) + T(z.o.placa || 'SENHA ' + Math.max(1, z.a), 268, 105.4, 12, '#ffd23f', String(z.o.placa || '').length > 9 ? { w: 80 } : {}) + (v === 'contas' ? [0, 1, 2, 3, 4, 5].map(i => gira(Q(224, 82 - i * 6, 26, 6, i % 2 ? '#fff6df' : $w, 1, ' stroke="#9db4c6" stroke-width=".8"'), (i * 7) % 9 - 4, 237, 84 - i * 6)).join('') : v === 'premio' ? Q(226, 72, 30, 16, $g, 2) + C(241, 80, 5, '#d8f5df') + Q(230, 62, 30, 12, '#54cf80', 2) : Q(226, 74, 22, 15, $w, 2) + S('M230 79h14M230 83h9', '#9db4c6', 1.6));
  return [s, fim ? 'Um guichê nas nuvens, com fila e senha' : 'Você no guichê'];
};
// Lua, Marte ou só a janela da nave
X.gb_lua = z => {
  const v = z.o.v || 'lua', m = v === 'marte'; const est = S(Array.from({ length: 34 }, () => `M${n(z.R() * 340)} ${n(z.R() * 84)}h.01`).join(''), $w, 1.8);
  let s = Q(0, 0, 340, 120, m ? '#5a2a3a' : '#141838') + est;
  if (v === 'orbita') s += C(270, 150, 96, '#3f8fd9') + P('M204 104q20 -22 46 -12q6 12 -10 20q-16 2 -36 -8zM270 82q20 -8 34 4q-8 14 -26 10z', '#7fd08a') + Q(18, 38, 70, 26, '#c9d3dd', 4) + S('M4 51H18M88 51h16', '#8a93a5', 4) + Q(-14, 36, 18, 30, $b, 1) + Q(104, 36, 18, 30, $b, 1);
  else s += (m ? C(278, 26, 7, '#ffd9b0') : C(276, 28, 17, '#4d9fe0') + P('M266 24q8 -8 14 -2q0 8 -8 8zM280 34q8 -2 8 4l-6 2z', '#7fd08a')) + P(`M0 92Q70 76 150 88T340 84V120H0z`, m ? '#d9764a' : '#c9ccd6') + E(60, 106, 22, 5, m ? '#b85c36' : '#a9adba') + E(290, 104, 26, 5, m ? '#b85c36' : '#a9adba');
  s += z.eu(150, 52, 0.86, { f: 'astro', h: 'astro', m: z.o.m ?? 88, b: v === 'orbita' ? 'alto' : 'oi' });
  if (v === 'lua') s += S('M228 104V40', '#e6e9f0', 3) + P('M229 41h34v20h-34z', $y) + C(246, 51, 5, $r);
  if (m) s += P('M224 106Q226 72 254 72Q284 74 286 106z', '#a84e2e') + S('M246 74l-4 -12M262 74l5 -12', '#7fd08a', 2.6) + C(242, 60, 3, '#7fd08a') + C(267, 60, 3, '#7fd08a') + C(248, 80, 6, $w) + C(262, 80, 6, $w) + C(247, 80, 2.6, INK) + C(261, 80, 2.6, INK);
  return [s, m ? 'Você em Marte, e dois olhos atrás de uma pedra' : v === 'lua' ? 'Você na Lua' : 'Você em órbita da Terra'];
};
// o picadeiro
X.gb_lona = z => {
  const p = z.o.p || z.fig('palhaco', 41); let s = Q(0, 0, 340, 120, '#8a2036');
  for (let i = 0; i < 9; i += 2) s += P(`M170 -30L${i * 42 - 20} 84H${i * 42 + 22}z`, '#e8c25a', ' opacity=".85"');
  s += Q(0, 80, 340, 8, '#5d1524') + S(Array.from({ length: 24 }, (_, i) => `M${8 + i * 14} 76h.01`).join(''), '#c98a8a', 10) + E(170, 122, 196, 26, '#e9c98a') + S('M-10 108Q170 74 350 108', $r, 9) + S('M-10 108Q170 74 350 108', $w, 9, ' stroke-dasharray="14 18" stroke-linecap="butt"');
  s += gente(p, 228, 56, 0.78, { m: 80, k: $y, sobre: g => C(50, g.cy + 7, 5, $r) + C(34, g.T + 8, 8, $g) + C(66, g.T + 8, 8, $g) });
  s += z.eu(138, 54, 0.86, { m: z.o.m ?? 84, k: '#c4263a', longa: 1, b: 'oiE', sobre: g => z.o.dono ? P(`M30 ${g.T + 5}h40l-4 -5v-22h-32v22z`, INK) + S(`M35 ${g.T - 3}h30`, $r, 5) : '' });
  return [s, 'Você no picadeiro'];
};
// um palquinho: microfone, cortina e uma pessoa só na frente
X.gb_palquinho = z => {
  const x = z.o.x || z.fig('luz', 52); let s = Q(0, 0, 340, 120, '#5a2440') + S('M10 0V96M34 0V96M58 0V96M82 0V96M106 0V96M130 0V96M154 0V96M178 0V96M202 0V96M226 0V96M250 0V96M274 0V96M298 0V96M322 0V96', '#6c2f4e', 11) + P('M120 -4L74 122H214L168 -4z', '#ffe9a8', ' opacity=".26"') + Q(0, 96, 340, 28, '#a9704a') + Q(0, 96, 340, 4, '#c98a5a');
  s += z.eu(142, 52, 0.86, { m: z.o.m ?? 76, b: 'oiE' }) + G(170, 74, S('M0 0V44', INK, 3.4) + C(0, -4, 6, '#8b93a3')) + gente(x, 262, 64, 0.72, { m: 45, b: 'peito', mao: S('M20 60V140', '#c9a06a', 5) });
  return [s, 'Você num palco pequeno, com uma pessoa na frente'];
};
// a primeira página
X.gb_jornal = z => {
  const L = z.o.linhas || ['NOTÍCIA']; let s = dentro(z, { pp: 0 }) + P('M96 6L322 0L330 130H100z', '#d8d2c0') + P('M92 4L318 2L324 130H94z', '#fbf7ea') + T('A FOLHA DA ESQUINA', 206, 17, 11, INK, { w: 190, f: "Georgia,'Times New Roman',serif" }) + S('M104 22H310', INK, 1.4);
  const z1 = Math.min(L.length > 2 ? 14 : 17, 280 / Math.max(...L.map(t => t.length))); L.forEach((t, i) => { s += T(t, 206, 38 + i * (z1 + 2.5), z1, INK, { f: "Georgia,'Times New Roman',serif", b: 900 }); });
  const y = 44 + L.length * (L.length > 2 ? 16 : 19) - 14; s += Q(238, y, 72, 120 - y, '#cfd6da') + `<svg x="238" y="${n(y)}" width="72" height="${n(120 - y)}" viewBox="0 0 72 ${n(120 - y)}">${gente(z.me, 36, 32, 0.66, { m: 22 })}</svg>`; if (AR.vendo) AR.vendo.pop();
  s += S(`M106 ${y + 6}H228M106 ${y + 13}H228M106 ${y + 20}H228M106 ${y + 27}H200M106 ${y + 34}H228M106 ${y + 41}H228`, '#b9b3a2', 2.4);
  s += z.eu(48, 60, 0.86, { m: z.o.m ?? 58, b: [0, [96, 124, 66, 112]] });
  return [s, 'Você ao lado da primeira página'];
};
// o desenho da criança: a família de giz de cera, com o nome de cada um
X.gb_papel = z => {
  const cz = ['#e0453a', '#3a62d8', '#2f9a55', '#e08a1e', '#8a4fc0', '#c2387a'], w = (x, y, d) => n(x + ((hash('gz' + z.sem + d) % 5) - 2) * 0.5) + ' ' + n(y + ((hash('gy' + z.sem + d) % 5) - 2) * 0.5);
  let s = Q(0, 0, 340, 120, '#fffaea');
  s += S('M282 18h.01', '#ffc62e', 20) + S('M282 0v-1M264 18h-7M269 31l-5 5M282 36v7M296 31l5 5M300 18h6M269 5l-4 -4', '#ffc62e', 2.6) + S(Array.from({ length: 26 }, (_, i) => `M${34 + i * 10.6} 116l${i % 3 - 1} -7`).join(''), '#4fae54', 2.6);
  s += S('M44 108V74L64 54L86 74V108M58 108V90h13v18M40 76L64 50L90 76', '#b0522e', 2.8);
  const L = (z.o.fam || []).slice(0, 5), m = L.length, x0 = m > 3 ? 118 : 134, dx = Math.min(46, 172 / Math.max(1, m));
  L.forEach(([nm, k, id], i) => { const x = x0 + i * dx, c = cz[(i + z.vida) % 6], h = k === 'b' ? 0 : k === 'eu' ? 34 : 42, y = 106;
    if (k === 'b') s += S(`M${x - 9} ${y}v-10h18v10M${x - 4} ${y - 1}v-8M${x + 4} ${y - 1}v-8M${x - 9} ${y - 10}l-6 -5`, c, 2.4) + C(x + 11, y - 15, 5, 'none', ` stroke="${c}" stroke-width="2.4"`) + S(`M${x + 9} ${y - 20}l-2 -5M${x + 13} ${y - 20}l2 -5M${x + 12} ${y - 15}h.01`, c, 2.2);
    else s += C(x, y - h - 8, 8, 'none', ` stroke="${c}" stroke-width="2.4"`) + S(`M${w(x, y - h, i)}L${w(x, y - 15, i + 9)}M${x} ${y - 15}l-7 14M${x} ${y - 15}l7 14${k === 'tres' ? `M${x} ${y - 15}v15` : ''}M${x - 13} ${y - h + 4}L${x} ${y - h + 10}L${x + 13} ${y - h + 2}`, c, 2.4) + S(`M${x - 3} ${y - h - 10}h.01M${x + 3} ${y - h - 10}h.01`, c, 2) + S(`M${x - 4} ${y - h - 6}q4 4 8 0`, c, 1.6);
    s += T(nm, x, y - (k === 'b' ? 28 : h + 20), 7.6, c, { f: "'Comic Neue','Comic Sans MS',Fredoka,cursive", b: 700 }); if (AR.vendo) AR.vendo.push([{ id: id || (k === 'eu' ? z.me.id : '') }, x, y - h - 8, 0.3]); });
  return [s, 'Um desenho de giz de cera, com a família inteira'];
};
// noite, luz esquisita e alguém que não devia estar ali
X.gb_estranho = z => {
  Object.assign(z, { h: 'n', noite: true, t: '' }); let s = fora(z, { y: 84, cx: 60, k: 1.1 }) + P('M236 -4L196 110H316L276 -4z', '#c8ffb0', ' opacity=".34"');
  s += z.o.v === 'lupa' ? G(252, 74, C(0, -12, 20, '#dff4fa', ` stroke="${INK}" stroke-width="5"`) + S('M14 4l18 20', '#7a4a2e', 8) + T('?', 0, -4, 24, $r)) : E(256, 14, 44, 10, '#8fa0b8') + E(256, 8, 20, 10, '#c8ffb0') + S('M224 16h.01M240 20h.01M256 21h.01M272 20h.01M288 16h.01', $y, 5) + S('M246 104v-12M266 104v-12', '#5a6a5a', 4) + E(256, 82, 14, 16, '#7fae86') + C(256, 62, 13, '#8fc096') + E(251, 61, 3.4, 5, INK) + E(261, 61, 3.4, 5, INK) + S('M252 70q4 2 8 0', INK, 1.6);
  s += (z.o.p ? gente(z.o.p, 74, 58, 0.76, { m: 45 }) : '') + z.eu(146, 54, 0.86, { m: z.o.m ?? 40, ah: 1 });
  return [s, 'Uma noite estranha'];
};
// quem vê o futuro
X.gb_vidente = z => {
  const x = z.o.x || z.fig('vid', 58, 'f'); let s = Q(0, 0, 340, 120, '#4a3478') + S(Array.from({ length: 18 }, () => `M${n(z.R() * 340)} ${n(z.R() * 70)}h.01`).join(''), $y, 2.6) + P('M0 0Q46 40 20 120H-2zM340 0Q294 40 320 120H342z', '#6a4aa0');
  s += gente(x, 216, 52, 0.82, { m: 60, k: '#c2387a', t: 'tur', sobre: g => S(`M${50 - g.hr} ${g.T + 9}Q50 ${g.T - 2} ${50 + g.hr} ${g.T + 9}`, $y, 7) + C(50, g.T + 3, 4, $r) }) + z.eu(120, 54, 0.84, { m: z.o.m ?? 55 });
  s += Q(0, 100, 340, 24, '#8a2f5a') + S('M0 101H340', $y, 2.4) + C(170, 86, 17, '#bfeaff', ' opacity=".92"') + C(165, 80, 5, $w) + P('M156 102h28l-5 -6h-18z', '#c9973a');
  return [s, 'Você na frente de quem vê o futuro'];
};
// quintal: um buraco no chão (cápsula do tempo, ou a muda de uma árvore)
X.gb_buraco = z => {
  const p = z.o.p, v = z.o.v; let s = fora(dia(z), { y: 80, cx: 270, k: 1 }) + Q(0, 58, 340, 24, '#d9b48a') + S('M0 70H340M40 58v24M100 58v24M160 58v24M220 58v24M280 58v24', '#c29a6e', 1.6);
  s += (p ? gente(p, 232, 54, 0.78, { m: 80 }) : '') + z.eu(112, p && z.a < 12 ? 62 : 54, 0.82, { m: z.o.m ?? 80 }) + E(172, 112, 46, 9, '#6b4426') + E(172, 110, 36, 6, '#4a2d18');
  s += v === 'muda' ? S('M172 110V84', '#6f9a4a', 4) + P('M172 92q-16 -2 -16 -14q14 0 16 14zM172 88q14 -2 15 -14q-14 0 -15 14z', $g) : v === 'arvore' ? S('M172 112V52', '#8a6a4e', 9) + C(172, 34, 26, '#4f9566') + C(150, 46, 16, '#4f9566') + C(194, 46, 16, '#4f9566') + S('M168 62h.01M176 70h.01M167 80h.01M177 88h.01M168 96h.01M160 34h.01M182 28h.01M176 46h.01', '#3a1f4a', 6)
    : Q(152, 88, 40, 24, '#9aa8b4', 3) + Q(150, 84, 44, 7, '#7d8b98', 2) + T(v === 'abre' ? '!' : 'NÃO MEXA', 172, 104, v === 'abre' ? 16 : 7, v === 'abre' ? $r : INK);
  return [s, v === 'muda' || v === 'arvore' ? 'Você e a jabuticabeira' : 'Você e a cápsula do tempo, no quintal'];
};
// a invenção, soltando fumaça
X.gb_invento = z => {
  const x = z.o.p || z.fig('cob', 39); let s = dentro(z, { c: '#d9d2c0', pp: 0 }) + Q(14, 14, 70, 44, '#7a5136', 2) + S('M24 22v22M24 22h8M44 22l10 24M54 22l-10 24M68 24v20', '#c9ced8', 4);
  s += gente(x, 74, 58, 0.72, { m: 50 }) + z.eu(152, 54, 0.84, { m: z.o.m ?? 88, sobre: g => S(`M${50 - g.hr} ${g.cy - 7}H${50 + g.hr}`, '#4a4f5c', 4) + C(41, g.cy - 7, 7, '#bfeaff', ' stroke="#4a4f5c" stroke-width="3"') + C(59, g.cy - 7, 7, '#bfeaff', ' stroke="#4a4f5c" stroke-width="3"') });
  s += Q(0, 100, 340, 22, '#a9704a') + Q(206, 62, 62, 38, '#8fb4c9', 6) + C(224, 80, 10, $w, ` stroke="${INK}" stroke-width="2"`) + S('M224 80l6 -5', $r, 2.4) + S('M244 72h16M244 80h16M244 88h10', INK, 2.4) + S('M236 62V40q0 -8 10 -8h14', '#6d7b88', 5) + P('M260 24l18 -6v24l-18 -6z', $y) + S('M268 76q18 0 18 -18M286 58v-10', $r, 4) + C(286, 44, 6, $r) + C(300, 26, 9, $w, ' opacity=".8"') + C(312, 14, 12, $w, ' opacity=".7"');
  return [s, 'Você e uma máquina que faz fumaça'];
};
// lendo esta mesma página
X.gb_lendo = z => {
  const p = z.o.p, b = z.o.b; let s = dentro(z) + janela(z, 24, 12, 60, 44, { cort: '#fff1cf' }) + S('M290 118V40', '#7a5136', 4) + P('M270 42h40l-9 -24h-22z', $y) + Q(92, 46, 116, 74, '#c9764f', 18);
  s += (p ? gente(p, 246, p.age < 12 ? 66 : 56, 0.78, { m: 70 }) : b ? bicho2(b, 240, 112, 2.8) : z.o.pom ? Q(214, 98, 66, 26, '#a9704a', 3) + pombo(242, 97, 2.4) : '') + z.eu(150, 50, 0.86, { m: z.o.m ?? 66, b: [[6, 118, 22, 108], [94, 118, 78, 108]] });
  s += P('M112 88L150 94L188 88V124H112z', $w) + S('M150 94V124', '#b9b3a2', 1.6) + Q(117, 94, 14, 11, $y, 1) + Q(133, 96, 12, 11, $c, 1) + Q(117, 108, 28, 10, $r, 1) + Q(156, 96, 27, 10, $g, 1) + Q(156, 109, 12, 10, $v, 1) + Q(171, 108, 12, 10, $y, 1);
  return [s, 'Você lendo o próprio gibi'];
};
})();
