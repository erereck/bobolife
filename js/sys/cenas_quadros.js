/* BoboLife — Momentos desenhados (prefixo ar_): os quadros. Cada um recebe o momento z (cenas.js) e devolve [desenho, descrição].
   Todo quadro guarda uma graça para quem olha com calma, marcada com “escondido”. */
'use strict';
(function () {
const B = window.B, AR = B.sys && B.sys.cenas;
if (!AR || !AR.kit) return;
const { P, S, C, E, Q, G, T, gira, vivo, gente, longe, bicho, gatinho, cachorrinho, pombo, luz, ceu, fora, chuva, folhas, janela, dentro, bant, confete, balao, coracao, mesa, quadro, planta, bolo, buque, caixa, mala, casinha, arvore, lousa, plateia, holofote, mic, vapor, canudo, presente, n, um, PELE } = AR.kit;
const X = AR.quadros = {}, $w = '#ffffff', $r = '#ff5a4e', $b = '#4d7cfe', $y = '#ffd23f', $o = '#ffc83d', $g = '#3fbf6f', $c = '#5bc0eb', $v = '#8e5cf0';
const F = p => (!p || (/^ar/.test(p.id) && !p.nome) ? '' : p.id === 'me' ? 'você' : String(p.first || '').split(' ')[0]); // figurante não tem nome
const e_ = L => { const a = L.filter(Boolean); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; };
const shade = (c, f) => B.av.shade(c, f);
// chapeuzinho de festa, por cima do cabelo
const festa = c => g => P(`M36 ${g.T + 1}L50 ${g.T - 26}L64 ${g.T + 1}Q50 ${g.T - 5} 36 ${g.T + 1}z`, c) + S(`M41 ${g.T - 7}l16 4M45 ${g.T - 16}l9 3`, $w, 2.4) + C(50, g.T - 27, 4, $y);
const mochila = (c = $r) => g => S(`M${50 - g.bw + 13} ${g.nk + 12}Q${50 - g.bw + 9} 100 ${50 - g.bw + 13} 124M${50 + g.bw - 13} ${g.nk + 12}Q${50 + g.bw - 9} 100 ${50 + g.bw - 13} 124`, c, 6);
const bebe = (p, x, y, k, o = {}) => G(x, y, gira(E(0, 12, 25, 31, o.c || '#fff1cf') + gente(Object.assign({}, p, { age: 0 }), 0, -4, 0.62, { so: 1, m: o.m || 45, dorme: o.dorme }) + P('M-24 6Q-28 44 0 45Q28 44 24 6Q14 20 0 20Q-14 20 -24 6z', o.c || '#fff1cf') + S('M-17 24Q0 36 18 22', '#e2c98f', 2), o.g || 0), k);

// ======================================================================
// INFÂNCIA
// ======================================================================
X.berco = z => { // colo da maternidade: bebê, quem segura e quem olha
  const b = z.o.bebe || z.me, L = z.o.colo || z.pais, A = L[0], D = L[1], av = z.avos[0] || (z.a > 39 && z.par) || z.fig('avo', 66, 'f');
  let s = dentro(z, { c: '#cfe6e2', pp: 0 }) + janela(z, 24, 14, 62, 48, { cort: $w });
  s += Q(262, 10, 56, 92, '#f4efe2', 2) + Q(268, 16, 44, 86, '#a9cfc8') + Q(277, 24, 26, 24, '#e6f4f4', 13); // porta com vidro
  s += `<svg x="277" y="24" width="26" height="24" viewBox="0 0 26 24">${gente(av, 13, 14, 0.42, { m: 92 })}</svg>`; // escondido: o nariz da vó no vidro da porta
  s += D ? gente(D, 214, 46, 0.78, { m: 92, b: 'abracaE', f: z.o.f2 }) : '';
  s += A ? gente(A, 146, 48, 0.86, { m: z.o.m ?? 78, f: 'tee', k: '#bfe0dc' }) : '';
  s += bebe(b, A ? 158 : 170, A ? 88 : 66, A ? 0.86 : 1.1, { g: -14, m: 45, dorme: 1 }) + (A ? S('M118 112Q138 118 160 112', PELE(A), 11) : '');
  s += balao(110, 30, b.g === 'f' ? '#ffb627' : $g, 0.9);
  return [s, `${F(b)} no ${A && A.id === 'me' ? 'seu colo' : 'colo' + (A ? ' de ' + F(A) : '')}${D ? ', com ' + (D.id === 'me' ? 'você' : F(D)) + ' do lado' : ''}, na maternidade`];
};
X.portao = z => { // primeiro dia de aula
  const f = z.o.filho, A = f ? z.me : z.pais[0], D = f ? z.par : z.pais[1], al = f || z.me;
  let s = fora(Object.assign(z, { h: z.h === 'n' || z.h === 'a' ? 'm' : z.h, noite: false }), { y: 74, k: 0.9, cx: 60, chao: 'patio' });
  s += Q(120, 14, 196, 66, '#ffd98a') + P('M110 16L218 -14L326 16z', '#c9694a') + Q(216, 18, 96, 15, '#fbf6ea', 3) + T((B.sys.paisagemArte.NOMEESC || {})[z.p] || 'ESCOLA', 264, 30, 12, '#3f6fd0', { w: 66 });
  s += Q(136, 40, 24, 20, '#bfe3ee', 1) + Q(276, 40, 24, 20, '#bfe3ee', 1) + S('M148 40v20M288 40v20', $w, 2) + Q(196, 40, 44, 40, '#7a5136', 2) + S('M218 40v40', '#5d3c27', 2);
  s += arvore(26, 98, 1.25, z);
  if (D) s += `<svg x="30" y="34" width="30" height="66" viewBox="30 34 30 66">${gente(D, 40, 56, 0.5, { m: 8, b: 'olho' })}</svg>`; else s += pombo(300, 14, 1); // escondido: alguém enxugando o olho atrás da árvore
  s += A ? gente(A, 94, 54, 0.7, { m: al.age > 9 ? 70 : 30, b: 'oi', pisca: f }) : '';
  s += longe(z.fig('c1', al.age), 266, 104, 1.35, 'oi') + longe(z.fig('c2', al.age), 300, 108, 1.3);
  s += gente(al, 178, 54, 0.8, { pisca: !f, f: 'school', m: z.o.m ?? 72, sobre: mochila(um(z.R, [$r, $v, '#ffb627', $g])) }) + folhas(z);
  return [s, `${f ? F(f) : 'Você'} de mochila no portão da escola${A ? ', e ' + F(A) + ' dando tchau' : ''}`];
};
X.sala = z => { // sala de aula
  const pf = z.o.prof || z.quem.find(p => p.age > z.a + 9) || z.fig('prof' + (z.a >> 1), 34 + z.vida % 24), a = z.quem.find(p => p !== pf && Math.abs(p.age - z.a) < 5) || z.turma(0), b = z.turma(1), v = z.R();
  const giz = v < 0.33 ? T('2 + 2 = 5?', 70, 30, 13, '#f4f1ea') : v < 0.66 ? T('PROVA HOJE', 70, 29, 12, '#f4f1ea') + S('M36 37h60', '#8fc0a8', 2) : P('M38 38l14 -20l14 20z', 'none', ' stroke="#f4f1ea" stroke-width="2"') + T('x = ?', 90, 32, 12, '#ffe08a');
  if (z.noite) { z.h = 'm'; z.noite = false; }
  let s = dentro(z, { c: '#f0e2bd', pp: 0, y: 92 }) + lousa(28, 12, 134, 46, giz) + janela(z, 262, 14, 50, 38);
  s += Q(202, 14, 34, 24, '#fbf6ea', 1) + P('M206 34l8 -10l6 6l5 -4l7 8z', '#7fd08a') + C(228, 20, 2.6, $o);
  s += gente(pf, 196, 44, 0.62, { m: z.o.m === 20 ? 40 : 66, b: 'apontaE' });
  s += gente(b, 292, 62, 0.62, { f: 'school', m: 60, dorme: 1, gira: 14 }) + Q(256, 84, 80, 7, '#c98a4b', 2); // escondido: o colega que dorme de caderno aberto
  s += gente(a, 54, 66, 0.68, { f: 'school', m: 76, vira: 1 }) + z.eu(136, 62, 0.8, { f: z.a < 18 ? 'school' : '', m: z.o.m ?? 62, b: z.o.mao ? 'oi' : 0 });
  s += Q(4, 100, 186, 20, '#c98a4b', 3) + Q(4, 100, 186, 4, '#e0a865', 2) + gira(Q(112, 94, 34, 5, $w, 1), -3, 128, 96) + S('M156 98l12 -8', '#ffb627', 3) + vivo(P('M232 60l20 -8l-10 12l-2 -5z', $w), 'f');
  return [s, `Você na sala de aula, com ${F(pf) || 'a turma toda'} na aula`];
};
X.dente = z => {
  const A = z.pais[0]; let s = dentro(z, { c: '#a9d8dc', pp: 0 }) + S('M0 30H340M0 60H340M0 90H340M42 0V120M84 0V120M126 0V120M168 0V120M210 0V120M252 0V120M294 0V120', '#c9e8ea', 1.4);
  s += Q(92, 4, 156, 98, '#fbf6ea', 12) + Q(98, 10, 144, 86, '#dff2f6', 8) + P('M110 20l20 -8h16l-36 34z', $w, ' opacity=".6"');
  s += (A ? gente(A, 214, 44, 0.6, { m: 88 }) : '') + z.eu(158, 56, 0.94, { m: 82, sobre: g => Q(47.4, g.cy + 11.4, 5, 5, '#7a2030'), b: [0, [98, 116, 82, 78]], pisca: 0 }) + G(188, 80, P('M-5 -6q5 -4 10 0q2 5 -1 9l-2 5l-2 -5l-2 5q-5 -5 -3 -14z', $w) + S('M8 -10l3 -3M10 -4h4', $y, 2), 1.1);
  s += Q(0, 104, 340, 16, '#f4f1ea') + Q(0, 104, 340, 4, $w) + G(34, 104, Q(-9, -20, 18, 20, $c, 2) + S('M-3 -20v-16M4 -20l5 -14', $r, 3) + S('M-3 -36v-5M9 -34l2 -5', $w, 4));
  s += G(306, 104, E(0, -7, 11, 7, '#9b9287') + C(-9, -12, 5.5, '#9b9287') + C(-13, -17, 3.4, '#c9b8b0') + C(-6, -18, 3.4, '#c9b8b0') + C(-12, -12, 0.9, '#2b2230') + S('M11 -5q9 0 8 -9', '#9b9287', 1.8) + C(4, -17, 4.4, $o) + S('M4 -19v4', '#b98a1f', 1.4)); // escondido: o ratinho já veio com a moeda
  return [s, 'Você no espelho do banheiro, com uma janelinha no sorriso e o dente na mão'];
};
X.bici = z => {
  const A = z.o.quem || z.pais[0]; if (z.noite) { z.h = 't'; z.noite = false; }
  let s = fora(z, { y: 72, chao: 'rua', cx: 250 }) + arvore(20, 82, 0.95, z) + arvore(322, 80, 0.8, z);
  s += A ? gente(A, 84, 40, 0.5, { pe: 1, anda: 1, ah: 2, m: 60, b: 'estende' }) : '';
  const bk = S('M-26 0a15 15 0 1 0 .01 0M26 0a15 15 0 1 0 .01 0', '#3a3440', 3.4) + S('M-26 15L-10 -8H15L26 15M-10 -8L2 15L15 -8M-26 15H2', um(z.R, [$r, $b, $g, $v]), 3.6) + S('M15 -8L12 -20H22M-16 -12h11', '#3a3440', 3.4);
  s += vivo(G(188, 96, bk) + S('M180 84L198 92L190 108', '#33405e', 9) + z.eu(184, 44, 0.6, { b: [[34, 122, 84, 107], [88, 114, 94, 101]], m: z.o.m ?? 90, so: 0, pisca: 0, t: 'bon', tk: 6, corta: 126 }), 'b');
  s += S('M138 66h-14M132 78h-18M140 90h-12', $w, 2.4) + G(52, 110, S('M-6 0a5 5 0 1 0 .01 0M9 1a5 5 0 1 0 .01 0', '#3a3440', 2.6)); // escondido: as rodinhas largadas no chão
  s += cachorrinho(262, 114, '#c98a4b', 1.05) + folhas(z);
  return [s, `Você na bicicleta sem rodinhas${A ? ', com ' + F(A) + ' correndo atrás' : ''}`];
};
X.niver = z => {
  const k = z.o.n || z.a, L = z.fam.filter(p => p.age > 1).slice(0, 3); while (L.length < 3) L.push(z.turma(L.length));
  const cs = [$r, $b, $g, $v], jan = z.R() < 0.5;
  let s = dentro(z) + (jan ? janela(z, 146, 22, 48, 34) : quadro(148, 24, 44, 28, S('M154 46l12 -12l8 7l7 -9l6 14', '#7fb0a0', 3))) + bant(-6, 6, 346, 6, 38) + balao(20, 42, $r, 1.1) + balao(322, 40, $b, 1.1) + balao(306, 56, $o, 0.9);
  s += gente(L[0], 62, 52, 0.66, { m: 92, sobre: festa(cs[1]), b: L[0].age > 11 ? 0 : 'alto' }) + gente(L[1], 276, 52, 0.66, { m: 84, sobre: festa(cs[2]) }) + gente(L[2], 116, 60, 0.6, { m: 78 });
  s += z.eu(190, 50, 0.84, { m: z.o.m ?? 88, sobre: festa(cs[(z.a + z.vida) % 4]), pisca: 0 });
  s += mesa(98, '', um(z.R, ['#ffb3a7', '#a9d8ef', '#ffe08a', '#c9e6b0'])) + bolo(238, 104, k, 0.88) + S('M34 104h.01M46 107h.01M58 103h.01M70 108h.01', '#8a4a2a', 8) + S('M34 101h.01M46 104h.01M58 100h.01', $w, 1.6);
  s += z.gato ? P('M296 100q0 -14 8 -14l2 -5l4 5h5l4 -5l2 5q7 1 7 14z', '#4a3b3a') + S('M307 93h.01M317 93h.01', '#ffe36b', 3) : S('M206 98q4 -5 8 -1', '#f7b5c4', 5) + S('M203 72q-3 2 -3 5', '#fffaf0', 4); // escondido: o gato de olho no bolo, ou o glacê na boca de quem já provou
  return [s, `Festa de ${k} ${k === 1 ? 'ano' : 'anos'}: ${e_(['você'].concat(L.map(F)))} em volta do bolo`];
};

X.vovo = z => { // cozinha de vó: café, bolo e a lata que nunca tem biscoito
  const v = z.quem.find(p => p.rel === 'avo') || z.avos[0] || z.q || z.fig('avo', 68, 'f'), v2 = z.avos.find(p => p !== v);
  let s = dentro(z, { c: '#f4dfae', pp: 0 }) + S('M0 74H340', $w, 2) + S(Array.from({ length: 12 }, (_, i) => `M${14 + i * 28} 88h.01`).join(''), '#7fb7c9', 11) + janela(z, 262, 14, 52, 40, { cort: $w });
  s += Q(24, 26, 62, 5, '#a9704a') + Q(30, 10, 14, 16, '#ff8a7a', 2) + Q(48, 13, 12, 13, '#fff6df', 2) + Q(64, 8, 16, 18, '#7fb7c9', 2);
  s += v2 ? gente(v2, 56, 62, 0.6, { m: 60, dorme: 1 }) : '';
  s += gente(v, 210, 48, 0.82, { m: 84, b: 'apontaE' }) + z.eu(126, 56, 0.8, { m: z.o.m ?? 76 });
  s += mesa(98, '', '#fbf6ea') + S('M0 104H340M0 114H340M20 98v22M60 98v22M100 98v22M140 98v22M180 98v22M220 98v22M260 98v22M300 98v22', '#ff8a7a', 3, ' opacity=".5"');
  s += G(168, 102, E(0, 0, 26, 4, $w) + P('M-19 -2Q-19 -17 0 -17Q19 -17 19 -2z', '#d9924a') + P('M-19 -9Q-10 -20 0 -19Q12 -19 19 -8Q10 -3 4 -9Q-4 -2 -10 -8Q-14 -4 -19 -9z', '#7a4326')) + Q(70, 90, 16, 13, $w, 3) + S('M87 94q5 0 4 4t-5 3', $w, 2.4) + vapor(76, 86);
  s += E(292, 103, 24, 4, '#2f5f9c') + Q(268, 88, 48, 15, '#3f6fb0', 2) + E(292, 88, 24, 4, '#8fb4dc') + S('M284 88q3 -9 8 -3M296 87l5 -11', $r, 2.4) + S('M301 76l1 -3', '#c9ced8', 1.4); // escondido: a lata de biscoito cheia de linha e agulha
  return [s, `Você na cozinha de ${F(v) || "casa de vó"}, com café e bolo na mesa`];
};
X.peca = z => { // teatro da escola: você é a árvore
  const pr = z.fig('princ' + z.a, z.a, z.f ? 'm' : 'f'), A = z.pais[0];
  let s = Q(0, 0, 340, 120, '#5d2f4a') + ceu(Object.assign({}, z, { h: 'd', t: '', noite: false }), 92) + P('M0 78Q60 58 130 74T340 66V96H0z', '#8cc98a') + Q(0, 92, 340, 28, '#b98a5a') + Q(0, 92, 340, 4, '#d9ab78');
  s += casinha(280, 92, 0.72, '#e6ebee', '#9db4c6') + P('M255 46h12v14h-12zM292 46h12v14h-12z', '#c9d3dd');
  s += gente(pr, 236, 52, 0.66, { m: 70, f: 'royal', h: 'crown', b: 'abraca' });
  s += z.eu(130, 50, 0.8, { m: z.o.m ?? 72, k: '#8a5a34', b: 'alto', sobre: g => ['M30 30h.01M50 14h.01M70 30h.01M24 46h.01M76 46h.01', 'M38 20h.01M62 20h.01'].map((d, i) => S(d, ['#3f9a5a', '#5bb86a'][i], 22)).join('') + C(28, 30, 4, $r) + C(71, 22, 4, $r) });
  s += P('M0 0H340V10Q323 20 306 10Q289 20 272 10Q255 20 238 10Q221 20 204 10Q187 20 170 10Q153 20 136 10Q119 20 102 10Q85 20 68 10Q51 20 34 10Q17 20 0 10z', '#d4362b') + P('M0 0H36Q30 60 14 96H0zM340 0H304Q310 60 326 96H340z', '#b82a22');
  s += gente(z.fig('ponto', 38, 'f'), 26, 70, 0.42, { m: 40, ah: 1 }) + Q(8, 88, 30, 8, '#8a6a4e', 1); // escondido: a professora soprando a fala na coxia
  s += plateia(z, 106, '#2b1a2c', 10) + (A ? Q(195, 89, 14, 9, '#1e1b2e', 1) + Q(196.5, 90.5, 11, 6, '#9fd4f5') : '');
  return [s, 'Você de árvore no teatro da escola, com a plateia inteira filmando'];
};

// ======================================================================
// ADOLESCÊNCIA E ESTUDO
// ======================================================================
X.formatura = z => {
  const cr = z.a <= 7, cor = z.o.cor || (cr ? $b : z.a < 17 ? '#2bb3a3' : z.a < 21 ? '#3a4a8a' : '#26222e'), q = { f: 'tee', k: cor, h: 'grad' }, A = z.turma(0), D = z.turma(1), pai = z.pais[1] || z.pais[0] || z.fam[0], ar = z.R() < 0.45 && !cr;
  let s;
  if (ar) { // capelos para o alto
    s = fora(z.noite ? Object.assign(z, { h: 't', noite: false }) : z, { y: 84, cx: 250 }) + gente(A, 86, 62, 0.72, Object.assign({}, q, { h: '', m: 92, b: 'alto' })) + gente(D, 252, 62, 0.72, Object.assign({}, q, { h: '', m: 90, b: 'alto' }));
    s += z.eu(170, 58, 0.86, Object.assign({}, q, { h: '', m: z.o.m ?? 92, b: [[8, 118, 40, 112], [98, 78, 92, 40]], mao: G(40, 108, gira(Q(-20, -5, 40, 10, '#fff6df', 4) + S('M0 -5V5', $r, 5), -24)) }));
    s += vivo([[60, 20, -14], [118, 12, 10], [206, 16, -8], [286, 22, 16]].map(c => G(c[0], c[1], gira(P('M-14 0L0 -6L14 0L0 6z', '#1e1b2e') + P('M-7 3v5q7 4 14 0v-5L0 6z', '#2f2b40') + S('M0 0l10 3v7', $o, 1.6), c[2]))).join(''), 'f');
    s += pombo(318, 40, 0.9) + P('M310 26l9 -4l9 4l-9 4z', '#1e1b2e') + S('M325 27v5', $o, 1.2); // escondido: o pombo formado
  } else {
    s = Q(0, 0, 340, 120, cr ? '#ffe3a8' : '#7a2f4a') + S('M12 0V92M36 0V92M60 0V92M84 0V92M108 0V92M132 0V92M156 0V92M180 0V92M204 0V92M228 0V92M252 0V92M276 0V92M300 0V92M324 0V92', cr ? '#ffd98a' : '#6a2740', 9) + Q(0, 88, 340, 32, '#b98a5a');
    s += Q(82, 6, 176, 20, '#fbf6ea', 3) + T((cr ? 'TURMA DO ' + um(z.R, ['GIRASSOL', 'JACARÉ', 'PIPOCA']) : 'FORMATURA ') + (cr ? '' : z.G.year), 170, 21, 13, cr ? $r : '#7a2f4a', { w: 150 });
    s += gente(A, 98, 62, 0.72, Object.assign({}, q, { m: 80 })) + gente(D, 244, 62, 0.72, Object.assign({}, q, { m: 74 }));
    s += z.eu(170, 60, 0.88, Object.assign({}, q, { m: z.o.m ?? 90, b: 'segura', mao: G(50, 112, gira(Q(-20, -5, 40, 10, '#fff6df', 4) + S('M0 -5V5', $r, 5), -14)) })) + (cr ? balao(28, 40, $r) + balao(312, 40, $b) : confete(z, 24));
    if (pai) s += gente(pai, 306, 88, 0.5, { m: 8, b: 'olho' }); // escondido: quem disse que não ia chorar
  }
  return [s, `Você de beca${pai && !ar ? ', e ' + F(pai) + ' chorando na plateia' : ', com os capelos no ar'}`];
};
const beijinho = (z, p, x, y, k) => z.eu(x - 21 * k, y, k, { m: 60, dorme: 1, gira: 13, pisca: 0 }) + gente(p, x + 21 * k, y, k, { m: 60, dorme: 1, gira: -13 });
X.beijo = z => {
  const p = z.o.p || z.q || z.alguem(), v = z.R();
  if (z.h === 'd' || z.h === 'm') z.h = v < 0.6 ? 't' : 'n'; z.noite = z.h === 'n';
  let s = fora(z, { y: 82, cx: 70, k: 1.3 }) + arvore(306, 98, 1.5, z);
  if (z.noite) s += S('M36 98V26q0 -8 10 -8', '#2f3542', 4) + C(48, 21, 5, '#fff0b0') + P('M46 22L4 118H96z', '#ffe9a0', ' opacity=".2"');
  s += Q(98, 78, 146, 7, '#a9704a', 2) + Q(98, 92, 146, 7, '#a9704a', 2);
  s += beijinho(z, p, 170, 56, 0.86) + vivo(coracao(170, 14, 1.1) + coracao(196, 26, 0.6, '#ff9db0') + coracao(146, 24, 0.5, '#ff9db0'), 'f');
  s += S('M250 40H340', '#5b6f80', 1.4) + pombo(262, 41, 0.8) + G(286, 41, '<g transform="scale(-1 1)">' + pombo(0, 0, 0.8, '#b9a5b0') + '</g>') + coracao(274, 22, 0.45); // escondido: os pombos no fio fazendo igual
  return [s, `Você e ${F(p) || 'o seu crush'} no banco da praça, de olhos fechados`];
};
X.bilhete = z => { // corredor da escola, crush, correio elegante
  const p = z.o.p || z.q || z.alguem(), am = z.amigos.find(q => q !== p && Math.abs(q.age - z.a) < 5) || z.turma(0), j = z.o.junina;
  let s = j ? fora(Object.assign(z, { h: 'n', noite: true, t: '' }), { y: 84 }) + bant(-6, 4, 346, 8, 40) : dentro(z, { c: '#d9ecf2', pp: 0, piso: '#c9d3dd' }) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => Q(8 + i * 37, 12, 33, 86, ['#6fb0d9', '#7fbce0'][i % 2], 2) + S(`M${18 + i * 37} 24h13M${18 + i * 37} 30h13M${34 + i * 37} 54v6`, '#4f8fb8', 2)).join('');
  const d = z.o.dele, A = d ? p : z.me, V = d ? z.me : p, r = { f: j ? 0 : z.a < 18 ? 'school' : 0, t: j ? 'pal' : 0 };
  s += gente(V, 254, 50, 0.82, Object.assign({ m: d ? z.o.m ?? 74 : z.o.m === 22 ? 45 : 74, pisca: d }, r)) + gente(A, 108, 52, 0.82, { ...r, m: d ? 66 : z.o.m ?? 66, pisca: !d, b: [0, [96, 112, 118, 92]], mao: G(128, 82, gira(Q(-13, -10, 26, 20, $w, 2) + coracao(0, 0, 0.9), 10)), sobre: g => E(36, g.cy + 8, 6.5, 4, '#ff5a6e', ' opacity=".5"') + E(64, g.cy + 8, 6.5, 4, '#ff5a6e', ' opacity=".5"') });
  s += vivo(coracao(182, 34, 0.7, '#ff9db0') + coracao(200, 24, 0.5, '#ffc0cc'), 'f');
  s += Q(0, 0, 22, 120, j ? '#8a6a4e' : '#eef3f6') + '<svg x="22" y="50" width="34" height="70" viewBox="22 50 34 70">' + gente(am, 24, 84, 0.5, { m: 92, b: [0, [96, 112, 88, 84]] }) + '</svg>'; // escondido: a torcida atrás da pilastra
  return [s, `${d ? (F(p) || 'O crush') + ' entregando um bilhete para você' : 'Você entregando um bilhete para ' + (F(p) || 'o crush')}, com torcida escondida atrás da pilastra`];
};
X.prova = z => {
  const m = z.o.m ?? 45; let s = dentro(z, { c: '#dfe8ec', pp: 0, y: 90, piso: '#b9c4cc' }) + janela(z, 20, 14, 56, 42) + C(170, 24, 15, $w, ' stroke="#33405e" stroke-width="3"') + S('M170 24V15M170 24l7 4', '#33405e', 2.6) + Q(216, 16, 74, 18, '#fbf6ea', 2) + T('SILÊNCIO', 253, 29, 11, '#d4362b');
  const c = (x, y, k, sd, o) => gente(z.fig('pv' + sd, z.a + (sd * 7) % 5), x, y, k, o) + Q(x - 26, y + 30 * k / 0.55, 52, 6, '#c98a4b', 1);
  s += c(62, 66, 0.54, 1, { m: 45 }) + c(284, 66, 0.54, 2, { m: 45, dorme: 1, gira: 12 }) + c(232, 60, 0.46, 3, { m: 20 });
  s += z.eu(156, 60, 0.86, { m, f: z.a < 18 ? 'school' : 0, b: [[6, 118, 34, 70], [94, 116, 74, 116]] }) + (m < 60 ? S('M188 30q-3 5 0 8q3 -3 0 -8z', $c, 3) : '');
  s += Q(84, 100, 146, 20, '#c98a4b', 3) + Q(84, 100, 146, 4, '#e0a865', 2) + gira(Q(132, 95, 44, 8, $w, 1) + S('M138 98h30M138 101h22', '#9db4c6', 1), -2, 150, 100) + S('M180 100l8 -12', '#ffb627', 3) + Q(202, 86, 9, 14, '#9fd4f5', 2) + Q(204, 82, 5, 5, $b, 1);
  s += G(100, 100, E(0, -5, 6, 5, $y) + C(0, -12, 4.6, $y) + P('M3 -12l5 1.5l-5 1.5z', '#ff8a3d') + C(1.4, -13, 0.9, '#2b2230')); // escondido: o patinho da sorte na carteira
  return [s, 'Você na carteira, no dia da prova, com o relógio correndo na parede'];
};
X.campus = z => { // trote e primeiro dia de faculdade
  const A = z.quem.find(p => Math.abs(p.age - z.a) < 9) || z.turma(0), D = z.turma(1), tinta = c => g => S(`M34 ${g.cy + 4}l9 3M35 ${g.cy + 10}l8 1M58 ${g.cy + 7}l9 -3M59 ${g.cy + 12}l8 -2M44 ${g.cy - 15}l12 -2`, c, 3.4);
  if (z.noite) { z.h = 'm'; z.noite = false; }
  let s = fora(z, { y: 78, k: 0.8, cx: 40, chao: 'grama' }) + Q(108, 22, 178, 58, '#f2e6cc') + P('M100 24L197 -6L294 24z', '#d9c6a0') + [122, 154, 186, 218, 250].map(x => Q(x, 26, 12, 54, $w, 1)).join('') + Q(104, 20, 186, 7, '#fbf6ea') + T((B.sys.paisagemArte.NOMEFAC || {})[z.p] || 'FACULDADE', 197, 17, 10, '#8a6a4e');
  s += gente(A, 84, 54, 0.74, { m: 92, b: 'oi', sobre: tinta($b) }) + gente(D, 262, 56, 0.72, { m: 84, sobre: tinta($g) }) + z.eu(172, 54, 0.86, { m: z.o.m ?? 80, sobre: tinta('#ff4fa3'), b: 'peito', mao: Q(24, 92, 30, 36, $r, 2) + Q(28, 96, 22, 6, $w, 1) });
  s += cachorrinho(316, 112, '#c98a4b', 1.05) + P('M318 88l11 -4l11 4l-11 4z', '#1e1b2e') + S('M337 89v6', $o, 1.4) + folhas(z); // escondido: o cachorro do campus já se formou
  return [s, 'Você na porta da faculdade, com a cara pintada e a turma nova'];
};
X.valsa = z => {
  const p = z.pais.find(q => q.g === 'm') || z.pais[0] || z.turma(0), amg = z.turma(0), v = z.f;
  let s = Q(0, 0, 340, 120, '#4a2f6a') + holofote(60, 30, 130) + holofote(280, 210, 310, '#ffc0dc') + S(Array.from({ length: 16 }, () => `M${n(z.R() * 340)} ${n(z.R() * 60)}h.01`).join(''), '#ffe9a0', 2.4) + E(170, 116, 180, 22, '#6a4a8a');
  s += S('M170 0v10', $w, 1.4) + C(170, 18, 10, '#dfe3f0') + S('M161 15h18M161 21h18M166 9v18M174 9v18', '#9aa4c4', 1);
  s += gente(amg, 48, 66, 0.56, { m: 90 }) + gente(z.turma(1), 296, 66, 0.56, { m: 86, f: 'suit' });
  s += gente(p, 206, 48, 0.8, { m: z.o.m === 22 ? 45 : 86, f: 'suit', b: 'abracaE' }) + z.eu(138, 52, 0.84, v ? { m: z.o.m ?? 88, r: 'omb', ck: um(z.R, [8, 7, 5, 4]), t: 'tia', tk: 2, b: 'abraca' } : { m: z.o.m ?? 88, f: 'suit', b: 'abraca' });
  s += Q(4, 98, 60, 22, '#fbf6ea') + S('M22 111q5 5 13 1l3 -5', '#f2709c', 4) + S('M21 110l-1 6', '#f2709c', 2); // escondido: o sapato que apertava, largado debaixo da mesa
  return [s, `Valsa: você e ${F(p) || 'o par da noite'} no meio do salão`];
};
X.turma = z => { // foto da turma: braço esticado e todo mundo espremido
  const P0 = z.quem.concat(z.amigos.filter(p => Math.abs(p.age - z.a) < 12 && !z.quem.includes(p))).slice(0, 3); while (P0.length < 3) P0.push(z.turma(P0.length)); const [a, b, c] = P0, sc = z.a < 18 && z.a > 5 && !z.o.solto ? 'school' : 0;
  let s = z.o.dentro ? dentro(z) + bant(-6, 6, 346, 8, 34) : fora(z, { y: 84, cx: 262, k: 1.25, chao: z.a < 18 ? 'patio' : 'grama' });
  s += gente(c, 262, 46, 0.7, { m: 92, f: sc, b: [0, [100, 84, 90, 46]] }) + gente(b, 96, 48, 0.72, { m: 70, f: sc, ah: z.R() < 0.4 ? 1 : 0 }) + gente(a, 210, 58, 0.8, { m: 88, f: sc, gira: -5 });
  s += z.eu(146, 62, 0.92, { m: z.o.m ?? 84, f: sc, gira: 4, b: [[-6, 112, -44, 118], 0] });
  s += G(38, 78, gatinho(0, 0, '#e0964a', 2)) + S('M8 8h18M8 8v18M332 8h-18M332 8v18M8 112h18M8 112v-18M332 112h-18M332 112v-18', $w, 3); // escondido: o gato que aparece em todas as fotos
  return [s, `Foto da turma: ${e_(['você'].concat(P0.map(F)))}`];
};

// ======================================================================
// VIDA ADULTA
// ======================================================================
const DIR = ['GB', 'JP', 'AU', 'ZA', 'IN'], outro = z => z.o.p || z.par || z.q || z.alguem();
const noivos = (p, o = {}) => (p.g === 'f' ? Object.assign({ r: 'omb', ck: 9, sobre: g => P(`M${49 - g.hr} ${g.cy - 12}Q50 ${g.T - 16} ${51 + g.hr} ${g.cy - 12}Q${58 + g.hr} ${g.cy + 30} ${66 + g.hr} 112L${50 + g.hr} 104Q${54 + g.hr} ${g.cy + 4} ${46 + g.hr} ${g.cy - 11}Q50 ${g.T - 4} ${54 - g.hr} ${g.cy - 11}Q${46 - g.hr} ${g.cy + 4} ${50 - g.hr} 104L${34 - g.hr} 112Q${42 - g.hr} ${g.cy + 30} ${49 - g.hr} ${g.cy - 12}z`, $w, ' opacity=".62"') + S(`M36 ${g.T + 3}h.01M43 ${g.T - 1}h.01M50 ${g.T - 3}h.01M57 ${g.T - 1}h.01M64 ${g.T + 3}h.01`, '#ffc0d0', 6) }, o) : Object.assign({ f: 'suit', sobre: () => S('M72 88h.01', '#ff8fa8', 7) + S('M72 92v5', '#4f9a5c', 2) }, o));
X.carro = z => { // carteira, primeiro carro: de frente para o para-brisa
  const D = z.o.quem || z.quem.find(p => p.age > 24) || z.fig('instr', 47, z.vida & 1 ? 'm' : 'f'), i = DIR.includes(z.p), c = um(z.R, [$r, $b, $o, $g, '#e6ebee', $v]), xe = i ? 128 : 212, xd = i ? 212 : 128;
  let s = fora(z, { y: 66, chao: 'rua', cx: 40, k: 1 }) + arvore(318, 78, 0.9, z);
  s += P('M84 78Q90 8 116 4H224Q250 8 256 78z', shade(c, 0.82)) + P('M92 76Q98 16 118 12H222Q242 16 248 76z', z.noite ? '#4a5580' : '#d3ecf5');
  s += `<svg x="88" y="0" width="164" height="82" viewBox="88 0 164 82">${gente(D, xd, 44, 0.6, { m: z.o.m === 92 ? 88 : 18, b: 'alto' }) + z.eu(xe, 44, 0.64, { m: z.o.m ?? 68, b: [[12, 112, 24, 100], [88, 112, 76, 100]] })}${E(xe, 88, 25, 24, 'none', ' stroke="#2b2535" stroke-width="5"')}</svg>` + P('M112 14l14 0l-22 50l-8 0z', $w, ' opacity=".28"');
  s += Q(66, 78, 208, 38, c, 14) + Q(66, 78, 208, 8, shade(c, 1.15), 5) + C(94, 96, 9, '#fff3c0') + C(246, 96, 9, '#fff3c0') + Q(142, 96, 56, 14, $w, 2) + T('BOBO ' + (10 + z.a), 170, 107, 10, '#33405e') + Q(116, 90, 108, 3, shade(c, 0.75), 1) + Q(76, 112, 26, 9, '#2b2535', 3) + Q(238, 112, 26, 9, '#2b2535', 3) + (i ? Q(250, 60, 14, 9, c, 3) : Q(76, 60, 14, 9, c, 3));
  s += G(52, 116, gira(P('M-9 0L-3 -24h6L9 0z', '#ff8a3d') + P('M-6 -11l1.5 -6h9l1.5 6z', $w) + Q(-13, -2, 26, 4, '#e06a1f', 1), -62)) + S('M66 100l8 -4M62 92l7 2', $w, 2); // escondido: o cone que não teve chance
  return [s, `Você no volante${F(D) ? ', com ' + F(D) + ' do lado' : ', com o carona se segurando no banco'}`];
};
X.mudanca = z => { // sair de casa, casa nova
  const p = z.o.p || z.par || z.quem[0], A = z.q && ['mae', 'pai'].includes(z.q.rel) ? z.q : z.pais[0];
  if (z.o.dentro || (z.a > 30 && z.R() < 0.5)) {
    let s = dentro(z, { c: '#efe6d6', pp: 0 }) + janela(z, 134, 12, 72, 52) + S('M52 0v18', '#8a8f9c', 1.6) + C(52, 22, 5, '#ffe08a');
    s += caixa(8, 62, 58, 44, 'COZINHA') + caixa(16, 36, 42, 26, 'LIVROS') + caixa(276, 70, 56, 40, 'FRÁGIL') + (p ? gente(p, 236, 58, 0.76, { m: z.o.m ?? 82 }) : planta(236, 104, 1.1)) + z.eu(116, 58, 0.8, { m: z.o.m ?? 80 });
    s += G(176, 106, Q(-28, -6, 56, 12, '#e8d3a8', 2) + E(0, -6, 24, 7, '#e8a04a') + E(0, -7, 20, 5, '#ffd76a') + S('M-10 -8h.01M4 -9h.01M10 -5h.01M-3 -5h.01', '#d4362b', 5));
    s += P('M286 71l3 -11l7 6h8l7 -6l3 11z', '#4a3b3a') + S('M296 68h.01M305 68h.01', '#ffe36b', 3.4); // escondido: tem gato dentro da caixa frágil
    return [s, `Você${p ? ' e ' + (F(p) || 'companhia') : ''} jantando pizza no meio das caixas da casa nova`];
  }
  let s = fora(z, { y: 78, chao: 'rua', cx: 30, k: 1 }) + casinha(64, 84, 1.25, '#ffe3a8', '#c9694a', { luz: z.noite });
  s += Q(212, 20, 122, 76, '#fbf6ea', 4) + Q(220, 28, 106, 68, '#3a3f55') + T('CARRETO', 273, 25.5, 7, $r) + caixa(228, 66, 34, 30) + caixa(262, 58, 44, 38, 'LOUÇA') + caixa(236, 44, 26, 22) + Q(208, 94, 128, 8, '#8a8f9c', 2) + C(236, 104, 9, '#2b2535') + C(316, 104, 9, '#2b2535');
  s += A ? gente(A, 94, 58, 0.72, { m: 30, b: 'estende' }) + G(134, 100, Q(-13, -8, 26, 14, '#7fd0ea', 3) + Q(-15, -11, 30, 5, '#4d9fd6', 2)) : '';
  s += z.eu(182, 54, 0.8, { m: z.o.m ?? 78, b: 'frente' }) + caixa(158, 88, 48, 36, um(z.R, ['MEIAS', 'CABOS', 'TRECOS', 'NÃO SEI']));
  s += P('M239 45l2 -9l6 5h6l6 -5l2 9z', '#4a3b3a') + S('M246 42h.01M254 42h.01', '#ffe36b', 3); // escondido: um clandestino na caixa do caminhão
  return [s, `Você de mudança, com uma caixa na mão${A ? ', e ' + F(A) + ' entregando um pote de comida' : ''}`];
};
X.chave = z => {
  const p = z.o.p || z.par || z.filhos[0] || z.pais[0], c = um(z.R, ['#ffe3a8', '#c9e6d4', '#f7c9c0', '#cfd9f2']), t = um(z.R, ['#c9694a', '#8a5a4a', '#5b7f9c']);
  let s = fora(z, { y: 82, cx: 262, k: 1 }) + casinha(86, 96, 1.6, c, t, { porta: '#3fa06a', luz: z.noite }) + P('M140 40v-26h12v34z', shade(t, 0.85)) + arvore(322, 96, 0.9, z);
  s += Q(30, 96, 114, 3, '#8cc468') + S('M20 104h.01M30 107h.01M42 104h.01M128 106h.01M140 103h.01', '#ff8fa8', 5);
  s += (p ? gente(p, 262, 56, 0.76, { m: z.o.m ?? 88, b: 'abracaE' }) : '') + z.eu(196, 54, 0.84, { m: z.o.m ?? 92, b: [[2, 82, 6, 44], 0], mao: G(4, 32, C(0, -10, 8, 'none', ' stroke="#ffc83d" stroke-width="5"') + S('M0 -2v20M0 17h7M0 10h6', $o, 5)) });
  s += `<svg x="108" y="58" width="22" height="20" viewBox="108 58 22 20">${gente(z.fig('viz', 70, 'f'), 121, 70, 0.34, { m: 40, ah: 1 })}</svg>`; // escondido: a vizinha já está na janela da sua sala
  return [s, `Você com a chave da casa na mão${p ? ', do lado de ' + (F(p) || 'quem você ama') : ''}`];
};
X.pedido = z => {
  const p = outro(z), eu = z.o.eu, L = { m: z.o.m ?? 74 }, am = z.amigos.find(q => q !== p) || z.fig('am', z.a, 'm'), res = z.R() < 0.45;
  const caixinha = G(40, 92, P('M-14 0h28v12h-28z', '#8a2036') + P('M-14 0l4 -13h20l4 13z', '#b8304a') + C(0, -1, 6, 'none', ' stroke="#ffc83d" stroke-width="3"') + P('M0 -14l5 5l-5 5l-5 -5z', '#bfeaff')), aj = { b: [[2, 112, 36, 104], [98, 112, 60, 108]], mao: caixinha }, em = { b: 'boca' };
  let s;
  if (res) s = dentro(z, { c: '#6a3a4a', pp: 1, piso: '#4a2f3a' }) + janela(Object.assign(z, { h: 'n', noite: true }), 134, 10, 74, 48) + S('M60 0v22M282 0v22', '#2b2535', 1.6) + P('M46 34q14 -22 28 0zM268 34q14 -22 28 0z', $o) + E(60, 60, 60, 44, '#ffd98a', ' opacity=".16"') + E(282, 60, 60, 44, '#ffd98a', ' opacity=".16"');
  else { if (z.h !== 'n') z.h = 't'; s = fora(z, { y: 80, chao: ['praia', 'ilha'].includes(z.ct.t) ? 'areia' : 'grama', cx: 180, k: 1.3 }) + arvore(20, 100, 1.2, z); }
  const mim = (x, y, k, o) => z.eu(x, y, k, Object.assign({}, L, o)), ele = (x, y, k, o) => gente(p, x, y, k, Object.assign({ m: z.o.m ?? 70 }, o));
  s += (eu ? ele(210, 42, 0.84, em) : mim(210, 42, 0.86, em)) + (eu ? mim(122, 70, 0.8, aj) : ele(122, 70, 0.8, aj)) + vivo(coracao(166, 22, 0.8, '#ff9db0') + coracao(178, 10, 0.5, '#ffc0cc'), 'f');
  s += res ? gente(z.fig('garcom', 40, 'm'), 312, 66, 0.56, { f: 'waiter', m: 45, b: 'peito', mao: E(34, 104, 24, 5, '#c9ced8') + bolo(34, 103, 1, 0.5) }) : `<svg x="262" y="52" width="60" height="48" viewBox="262 52 60 48">${gente(am, 294, 72, 0.46, { m: 92, b: 'boca', mao: Q(38, 58, 24, 40, '#2b2535', 4) + C(56, 64, 3, '#8fd0f0') })}</svg>` + P('M256 112Q252 92 268 92Q272 82 286 88Q300 80 310 90Q326 88 326 112z', luz(z).n ? '#2c4a5a' : '#5f9a58'); // escondido: o amigo filmando atrás da moita, ou o garçom que não sabe se serve
  return [s, eu ? `Você de joelhos, com a aliança, na frente de ${F(p) || 'quem você ama'}` : `${F(p) || 'Seu amor'} de joelhos, com a aliança, na sua frente`];
};
X.casamento = z => {
  const p = outro(z), v = z.R(), cel = z.fig('cel', 58, z.vida % 3 ? 'm' : 'f'), t = z.quem.find(q => q.rel === 'tio') || z.fig('tio', 61, 'm'), fl = um(z.R, [['#ff8fa8', $w], ['#ffd166', $w], ['#c59bf0', '#ffe0ee'], ['#ff8a5c', '#ffe9c0']]);
  let s = v < 0.55 ? fora(z, { y: 84, cx: 40, k: 1.1, chao: ['praia', 'ilha'].includes(z.ct.t) ? 'areia' : 'grama' }) : dentro(z, { c: '#f2e4d0', pp: 1, piso: '#c98a8a' }) + janela(z, 20, 12, 40, 54, { nu: 1 }) + janela(z, 280, 12, 40, 54, { nu: 1 });
  s += S('M96 120V44Q98 4 170 4Q242 4 244 44V120', '#c9a06a', 5) + S('M96 84h.01M97 60h.01M99 38h.01M112 18h.01M136 8h.01M204 8h.01M228 18h.01M241 38h.01M243 60h.01M244 84h.01', fl[0], 15) + S('M96 72h.01M98 49h.01M104 28h.01M123 12h.01M152 5h.01M188 5h.01M217 12h.01M236 28h.01M242 49h.01M244 72h.01', fl[1], 11) + S('M92 66l-6 -5M248 66l6 -5M120 22l-6 -7M220 22l6 -7', '#5f9a58', 4);
  s += gente(cel, 170, 40, 0.5, { f: 'suit', k: 0, m: 74 }) + gente(p, 208, 52, 0.8, noivos(p, { m: z.o.m ?? 88 })) + z.eu(132, 52, 0.84, noivos(z.me, { m: z.o.m ?? 90 })) + buque(z.f || p.g !== 'f' ? 154 : 186, 98, 1.05, z.vida % 3);
  s += gente(t, 312, 84, 0.62, { f: 'suit', m: 60, dorme: 1, gira: 18 }) + S('M326 50h6l-6 7h6M334 40h5l-5 6h5', z.noite ? $w : '#5b6070', 1.8) + (z.filhos[0] && z.filhos[0].age < 13 ? gente(z.filhos[0], 36, 82, 0.62, { m: 84, b: 'segura', mao: Q(32, 108, 36, 12, $w, 5) + S('M44 106h.01M56 106h.01', $o, 6) }) : z.pais[0] ? gente(z.pais[0], 32, 82, 0.62, { m: 8, b: 'olho' }) : ''); // escondido: o tio que dormiu na primeira fila
  s += vivo(S('M70 30l2 2M88 10l2 2M262 16l2 2M276 44l2 2M58 56l2 2M150 18l2 2', $w, 3.4), 'f');
  return [s, `Casamento: você e ${F(p) || 'seu amor'} debaixo do arco de flores`];
};
X.espera = z => { // chá de bebê
  const p = z.o.p || z.par || z.q || z.turma(0), t = z.amigos.find(q => q !== p) || z.fig('cha', 36);
  let s = dentro(z, { c: '#fbe6c4' }) + S('M-4 18Q170 48 344 18', '#8a6a4e', 1.4) + [['#8fd0f0', 40], ['#ffd166', 92], [$w, 150], ['#c9e6b0', 206], ['#ffb3a7', 262], ['#c59bf0', 306]].map(([c, x], i) => { const y = 18 + 15 * (1 - ((x - 170) / 174) ** 2); return i % 2 ? P(`M${x - 6} ${y}h12v14h-14q0 -6 2 -7z`, c) : P(`M${x - 9} ${y}h5q4 4 8 0h5l5 7l-4 3l-2 -2v13q-7 5 -14 0V${y + 8}l-2 2l-4 -3z`, c); }).join('');
  s += presente(18, 82, 34, 32, '#8fd0f0', $w) + presente(44, 92, 26, 24, '#ffd166', $r) + z.eu(136, 60, 0.82, { m: z.o.m ?? 86 }) + gente(p, 206, 60, 0.8, { m: 84 });
  s += S('M171 100q-10 -12 -12 -2q1 6 12 12q11 -6 12 -12q-2 -10 -12 2', '#ff8fa8', 3) + gente(t, 296, 68, 0.66, { m: 60, sobre: g => P(`M${48 - g.hr} ${g.cy - 9}Q50 ${g.T - 16} ${52 + g.hr} ${g.cy - 9}Q50 ${g.cy - 16} ${48 - g.hr} ${g.cy - 9}z`, $w) + S(`M${52 - g.hr} ${g.cy - 11}l5 2M${48 + g.hr} ${g.cy - 11}l-5 2`, '#8fd0f0', 3) }); // escondido: tem gente testando a fralda na cabeça
  return [s, 'Chá de bebê: roupinhas no varal, presentes e uma fralda no lugar errado'];
};

X.trabalho = z => { // primeiro emprego, promoção, reunião: a mesa de escritório ou o balcão, conforme o serviço
  const au = z.aut, ch = au ? z.fig('cliente', 44) : z.quem.find(p => p.age > 21) || (z.c.cg ? z.alguem(z.c.age) : z.chefe || z.fig('chefe', 48)), co = z.fig('colega', Math.max(20, z.a + 3)), bal = !au && (z.o.balcao || (z.a < 20 && !z.J) || /Com[ée]rcio|Gastronomia|Servi/.test(z.J.cat || '')), pr = z.o.promo, ru = au && !/Artes|Moda|Sa|Com[ue]n|Segur/.test(z.J.cat || '');
  let s;
  if (ru) s = fora(z, { y: 84, chao: 'rua', cx: 60, k: 1 }) + Q(262, 62, 78, 36, '#c9764f') + S('M262 74h78M262 86h78M280 62v12M308 62v12M294 74v12M322 74v12M280 86v12M308 86v12', '#a85c3b', 1.5) + Q(258, 58, 82, 5, '#e2c9a8', 1);
  else if (bal) {
    s = dentro(z, { c: '#d7ead9', pp: 0 }) + Q(0, 0, 340, 24, $r) + P(Array.from({ length: 9 }, (_, i) => `M${i * 40} 24h20q0 12 -10 12t-10 -12z`).join(''), $r) + P(Array.from({ length: 9 }, (_, i) => `M${20 + i * 40} 24h20q0 12 -10 12t-10 -12z`).join(''), $w) + T(um(z.R, ['MERCADINHO', 'LANCHES', 'PAPELARIA', 'PADARIA']), 54, 17, 12, $w);
    s += Q(16, 44, 76, 4, '#a9704a') + Q(16, 68, 76, 4, '#a9704a') + [$o, $b, $g, '#ff8a7a'].map((c, i) => Q(20 + i * 18, 32, 13, 12, c, 2) + Q(20 + i * 18, 56, 13, 12, [$v, $r, $o, $c][i], 2)).join('');
  } else s = dentro(z, { c: '#d5e2ee', pp: 0, piso: '#8d99ab' }) + janela(z, 16, 14, 84, 46, { m: '#8d99ab' }) + Q(248, 14, 60, 40, $w, 2) + S(pr ? 'M256 46l12 -8l10 4l22 -22M292 20h9v8' : 'M256 24h34M256 32h26M256 40h38', pr ? $g : '#9db4c6', 3);
  s += gente(ch, 222, 46, 0.76, { f: au ? '' : 'suit', m: z.o.m === 22 ? 18 : z.o.m === 20 ? 14 : 78, b: 'estendeE' });
  s += z.eu(136, 52, 0.86, { uni: au ? 0 : 1, m: z.o.m ?? 74, b: 'abraca', sobre: g => au ? '' : S(`M42 ${g.nk + 8}L50 ${g.nk + 22}L58 ${g.nk + 8}`, $b, 2) + Q(41, g.nk + 21, 18, 13, $w, 2) + Q(44, g.nk + 24, 5, 6, PELE(z.me), 1) + S(`M52 ${g.nk + 25}h4M52 ${g.nk + 29}h4`, '#9db4c6', 1.4) });
  s += bal ? Q(0, 100, 340, 20, '#c98a4b') + Q(0, 100, 340, 4, '#e0a865') + Q(282, 78, 40, 24, '#4a4f5c', 3) + Q(287, 82, 30, 10, '#bff0c8', 1) + gatinho(262, 101, '#e0964a', 1.5) // escondido: o gato que é o verdadeiro dono da loja
    : ru ? gatinho(302, 59, '#e0964a', 1.5) : Q(258, 74, 82, 46, '#aebccd', 2) + (au ? gatinho(296, 75, '#e0964a', 1.5) + planta(20, 118, 0.8) : `<svg x="270" y="40" width="60" height="35" viewBox="270 40 60 35">${gente(co, 300, 66, 0.52, pr ? { m: 12 } : { m: 60, dorme: 1 })}</svg>` + (pr ? '' : S('M322 46h5l-5 6h5M330 38h4l-4 5h4', '#5b6070', 1.6)) + planta(20, 118, 0.8)); // escondido: o colega dormindo (ou roendo de inveja) atrás da divisória; por conta própria, o gato é o sócio
  return [s, au ? 'Você trabalhando por conta própria, com um cliente do lado' : pr ? `Você e ${F(ch) || 'a chefia'} no aperto de mão da promoção` : `Você de crachá no trabalho, com ${F(ch) || 'a chefia'} do lado`];
};
X.demissao = z => {
  if (z.t === '' && z.R() < 0.5) z.t = 'chuva'; const co = (z.G.npcs || []).find(p => p.rel === 'colega' && p.alive) || z.fig('colega', 33);
  let s = fora(z, { y: 84, chao: 'rua', cx: 20, k: 1 }) + Q(178, -2, 140, 88, '#7f93ad') + [0, 1, 2].map(j => [0, 1, 2, 3].map(i => Q(188 + i * 32, 6 + j * 24, 24, 17, (i * 7 + j * 5 + z.vida) % 4 ? '#c3dbe8' : '#ffe08a', 1)).join('')).join('') + Q(290, 54, 24, 32, '#3f4f68', 1);
  s += `<svg x="252" y="30" width="24" height="17" viewBox="252 30 24 17">${gente(co, 262, 42, 0.32, { m: 30, b: 'oi' })}</svg>`; // escondido: o colega acenando da janela
  s += z.eu(118, 52, 0.86, { m: z.o.m ?? 24, b: 'frente' }) + G(146, 95, S('M-13 0v-14M-13 -8q-9 -1 -9 -9M-13 -9q8 -2 8 -10M-13 -6q-8 2 -11 -2', '#4f9a5c', 4) + Q(2, -13, 11, 15, $w, 1) + S('M14 2l5 -15', '#ffb627', 3)) + caixa(92, 90, 56, 34);
  return [s, `Você saindo da firma com as suas coisas numa caixa de papelão${z.t === 'chuva' ? ', na chuva' : ''}`];
};
X.aeroporto = z => {
  const L = [z.o.p, ...z.quem, z.par, ...(z.a < 18 ? z.fam : z.filhos), z.amigos[0]].filter((p, i, a) => p && a.indexOf(p) === i && p.age > 2).slice(0, 2), p = z.o.so ? 0 : L[0], q = z.o.so ? 0 : L[1];
  const K = luz(z); let s = Q(0, 0, 340, 120, '#c9d6e0') + `<svg x="10" y="8" width="320" height="76" viewBox="10 8 320 76">${ceu(z, 90, { sx: 40 })}</svg>` + Q(10, 72, 320, 12, '#8f9aa8');
  s += G(206, 52, vivo(P('M-70 6Q-74 -8 -52 -10H48Q66 -8 74 6Q60 14 40 14H-52Q-66 14 -70 6z', $w) + P('M-62 -9l-14 -26h16l18 26z', um(z.R, [$r, $b, $g, '#ffb627'])) + P('M4 6l-32 24h15l38 -22z', '#c3cedb') + S('M-36 -1h.01M-24 -1h.01M-12 -1h.01M0 -1h.01M12 -1h.01M24 -1h.01M36 -1h.01', '#5b8fb0', 5) + P('M56 -4h8l5 6h-13z', '#5b8fb0'), 'b'));
  s += S('M90 8V84M170 8V84M250 8V84', '#e9eff4', 4) + Q(0, 84, 340, 36, '#dfe5ec') + Q(0, 84, 340, 3, '#aab6c4');
  s += Q(16, 4, 70, 24, '#1e2434', 3) + T('PARTIDAS', 51, 14, 8, $o) + S('M22 20h26M54 20h12M72 20h8', '#8fe0a0', 2.4);
  s += (p ? gente(p, 176, 58, 0.74, { m: z.o.m ?? 86, t: p.age > 12 && z.vida & 1 ? 'vis' : 0 }) : '') + (q ? gente(q, 36, 66, 0.62, { m: 84 }) : '') + z.eu(108, 56, 0.84, { m: z.o.m ?? 90, b: 'oi' }) + mala(214, 116, 0.95, '#ff8a3d') + mala(66, 118, 0.8, $g);
  s += Q(238, 98, 110, 10, '#4a4f5c', 3) + Q(244, 108, 6, 12, '#4a4f5c') + mala(276, 98, 0.62, $v) + G(314, 98, E(0, -5, 9, 6, $y) + C(5, -13, 5, $y) + P('M9 -13l6 1.5l-6 2z', '#ff8a3d') + C(6.5, -14, 1, '#2b2230')); // escondido: o patinho passeando na esteira de bagagem
  return [s, `Você no aeroporto${p ? ' com ' + (F(p) || 'companhia') : ''}, de mala pronta e o avião esperando`];
};
X.praia = z => {
  const L = (z.o.p ? [z.o.p] : []).concat(z.quem, z.a < 18 ? z.fam : [z.par, ...z.filhos], z.amigos).filter((p, i, a) => p && a.indexOf(p) === i && p.age > 2), p = L[0] || z.turma(0), q = L[1]; if (z.noite) { z.h = 't'; z.noite = false; } if (z.t === 'neve') z.t = '';
  const c = um(z.R, [$r, $b, '#ffb627', $v]);
  let s = ceu(z, 58) + Q(0, 52, 340, 26, '#3fa9c9') + S('M20 58h30M90 62h40M180 57h34M260 62h44M40 68h26M150 68h36M236 70h30', '#8fdcec', 2) + P('M0 72Q40 66 90 72T190 71T340 70V120H0z', '#f7e2ae') + S('M0 72Q40 66 90 72T190 71T340 70', $w, 3) + P('M276 52l14 -22v22zM292 52v-26l12 26z', $w) + P('M272 53h38l-6 7h-26z', '#c9694a');
  s += S('M62 112L74 14', $w, 4) + P('M10 40Q28 4 76 8Q118 14 134 54z', c) + P('M43 44Q50 12 76 8Q88 18 98 50z', $w);
  s += (q ? gente(q, 56, 74, 0.6, { m: 90, t: 'pal', r: 'reg', ck: 9 }) : '') + gente(p, 214, 60, 0.76, { m: z.o.m ?? 88, r: p.g === 'f' ? 'alc' : 'reg', ck: 4 }) + z.eu(146, 58, 0.84, { m: z.o.m ?? 90, r: z.f ? 'alc' : 'reg', ck: um(z.R, [0, 2, 6, 8]), b: 'oiE' });
  s += G(292, 108, S('M-9 -5l-6 -5M9 -5l6 -5M-8 0l-7 3M8 0l7 3M-6 3l-4 5M6 3l4 5', '#e8503f', 2.4) + E(0, 0, 10, 7, '#ff6a55') + C(-3.5, -6, 2.4, $w) + C(3.5, -6, 2.4, $w) + S('M-3 -6h.01M4 -6h.01', '#2b2230', 2) + gira(E(0, -16, 12, 4.5, $c) + S('M-4 -18q6 -4 8 2', $w, 1.8), -8)); // escondido: o siri levando o chinelo
  return [s, `Você e ${F(p) || 'a turma'} na praia, debaixo do guarda-sol`];
};
X.bodas = z => {
  const p = outro(z), an = z.o.anos, cs = Math.max(20, z.a - (an || 25)), v1 = Object.assign({}, z.me, { age: cs }), v2 = Object.assign({}, p, { age: Math.max(20, p.age - (an || 25)) });
  let s = dentro(z, { c: '#e9cdb0' }) + quadro(134, 8, 72, 44, `<svg x="134" y="8" width="72" height="44" viewBox="134 8 72 44">${Q(134, 8, 72, 44, '#d6e6e0') + gente(v1, 157, 32, 0.42, noivos(v1, { m: 90 })) + gente(v2, 184, 32, 0.42, noivos(v2, { m: 90 }))}</svg>`, '#c99a3a'); // escondido: vocês dois no dia do casamento, no retrato da parede
  s += gente(p, 226, 58, 0.82, { m: z.o.m ?? 84 }) + z.eu(112, 58, 0.84, { m: z.o.m ?? 86 }) + mesa(98, '', '#fbf0e0');
  s += [156, 182].map((x, i) => gira(P(`M${x - 6} 76h12l-1.5 12h-9z`, '#fff3cf') + P(`M${x - 5} 80h10l-1 8h-8z`, '#ffd76a') + S(`M${x} 88v13M${x - 5} 102h10`, $w, 2), i ? -8 : 8, x, 96)).join('') + S('M56 102v-14M284 102v-14', $w, 5) + vivo(P('M56 76q5 7 0 11q-5 -4 0 -11zM284 76q5 7 0 11q-5 -4 0 -11z', '#ffb627'), 'p2');
  s += (an ? Q(18, 14, 60, 30, $w, 4) + T(an + ' anos', 48, 34, 14, '#ff5a6e') : coracao(48, 30, 1.2)) + vivo(coracao(169, 66, 0.6), 'f') + (z.gato ? bicho(z.gato, 312, 100, 1.4) : planta(312, 104, 0.9));
  return [s, `Você e ${F(p) || 'seu amor'} brindando${an ? ' ' + an + ' anos ' + B.gpar(p || {}, 'juntos', 'juntas') : ''}, com a foto do casamento na parede`];
};
X.netos = z => { // o sofá de casa cheio
  const N = (z.o.p ? [z.o.p] : z.quem.filter(p => p.age < 15)).concat(z.netos, z.filhos.filter(p => p.age < 15)).filter((p, i, a) => a.indexOf(p) === i), a = N[0] || z.fig('nt', 6), b = N[1], par = z.par;
  let s = dentro(z) + janela(z, 24, 12, 56, 42, { cort: '#fff1cf' }) + quadro(262, 16, 44, 30, coracao(284, 32, 0.8) + S('M268 40h32', '#9db4c6', 2)) + Q(46, 62, 250, 52, '#5f8fa8', 14) + Q(34, 82, 28, 36, '#4f7f98', 9) + Q(282, 82, 28, 36, '#4f7f98', 9);
  s += (par ? gente(par, 236, 54, 0.74, { m: 82 }) : '') + z.eu(146, 50, 0.82, { m: z.o.m ?? 90, b: z.a < 50 ? 0 : 'abraca', r: 0 }) + (a.age < 2 ? bebe(a, 160, 88, 0.8, { g: -12, dorme: 1 }) : gente(a, 194, 74, 0.64, { m: 90 })) + (b ? gente(b, 92, 74, 0.62, { m: 84, b: 'apontaE' }) : '');
  s += S('M14 60q10 -10 14 2t12 -2M16 72q8 6 18 -2', $r, 2.4) + S('M20 78l6 -4', $b, 2.4) + G(28, 112, S('M0 0l10 -4', $b, 4)) + (z.cao ? bicho(z.cao, 322, 116, 1.6) : ''); // escondido: a obra de arte na parede, e o giz no chão
  return [s, `Você no sofá com ${e_([F(a) || 'a criançada', b && F(b), par && F(par)])}, e um rabisco novo na parede`];
};

X.aposenta = z => {
  const p = z.par; if (z.noite) { z.h = 't'; z.noite = false; }
  let s = fora(z, { y: 76, cx: 150, k: 1 }) + arvore(26, 104, 1.7, z) + arvore(318, 104, 1.6, z);
  s += P('M34 52Q170 150 306 52L298 50Q170 118 42 50z', '#ff8a5c') + S('M30 46L46 56M310 46L294 56M52 62Q170 142 288 62M80 78L84 88M120 92L122 102M220 92L218 102M260 78L256 88', '#ffe08a', 3);
  s += z.eu(150, 58, 0.84, { m: z.o.m ?? 92, gira: -10, t: 'pal', corta: 112 }) + P('M42 52Q170 188 300 50Q170 150 42 52z', '#ff8a5c') + S('M52 58Q170 146 290 56', '#ffe08a', 3) + S('M212 90l30 -16M214 100l34 -12', PELE(z.me), 9) + S('M242 70l4 -8M250 84l7 -7', $c, 6);
  s += p ? gente(p, 292, 80, 0.62, { m: 84, b: 'peito', mao: Q(30, 90, 20, 24, $w, 3) }) : '';
  s += G(62, 38, S('M0 -12L-5 0M0 -12L5 0', $b, 2.4) + Q(-8, 0, 16, 20, $w, 2) + Q(-4, 4, 8, 7, PELE(z.me), 1) + S('M-4 15h8', '#9db4c6', 1.6)) + folhas(z); // escondido: o crachá pendurado no galho, de férias para sempre
  return [s, `Você na rede, de chapéu de palha, no primeiro dia de aposentadoria${p ? ', e ' + F(p) + ' trazendo um café' : ''}`];
};
X.velorio = z => { // despedida: flores, vela, um abraço e o retrato de quem foi, se a vida souber quem foi
  const m = z.o.morto || (z.c && Object.values(z.c).find(p => p && p.first && p.av && p.alive === false)) || null, p = z.par || z.pais[0] || z.amigos[0] || z.filhos[0] || z.fig('vel', 50);
  let s = dentro(z, { c: '#cfc6d6', pp: 0, piso: '#8d7f8f' }) + janela(z, 262, 12, 54, 46, { cort: '#efe9f2' });
  s += (m ? quadro(40, 10, 52, 54, `<svg x="40" y="10" width="52" height="54" viewBox="40 10 52 54">${Q(40, 10, 52, 54, '#dfe6ea') + gente(m, 66, 38, 0.6, { m: 80 })}</svg>`, '#6a4a3a') : '') + Q(20, 82, 96, 40, '#7a5a4a', 2) + Q(16, 78, 104, 6, '#8f6b58', 2);
  s += [$w, '#f7d9e6', '#fff3c4', $w, '#e4d6f5'].map((c, i) => S(`M${28 + i * 19} ${74 + (i % 2) * 3}h.01`, c, 14) + C(28 + i * 19, 74 + (i % 2) * 3, 2, '#f0c050')).join('') + S('M22 80q46 6 92 0', '#6f9a6a', 4) + Q(8, 60, 7, 24, '#fffaf0', 1) + vivo(P('M11.5 46q6 8 0 13q-6 -5 0 -13z', '#ffc04d'), 'p2');
  s += gente(p, 214, 50, 0.8, { m: 24, r: 'soc', ck: 11, gira: -8 }) + z.eu(166, 58, 0.84, { m: z.o.m ?? 10, r: 'soc', ck: 11, gira: 9 }) + S('M250 96Q226 112 190 104', '#1f2734', 11);
  s += vivo(P('M288 34q-9 -10 -10 -1q1 6 10 3q9 3 10 -3q-1 -9 -10 1z', '#ffb84d') + S('M288 33v5', '#5a4030', 1.8), 'f'); // escondido: a borboleta que entrou pela janela
  return [s, `Você e ${F(p) || 'quem ficou'} num abraço, ao lado das flores${m ? ' e do retrato de ' + F(m) : ''}`];
};
X.hospital = z => { // visita: quem está na cama e quem segura a mão; às vezes é você na cama
  const cama = z.o.eu ? z.me : z.q || z.avos[0] || z.pais[0] || z.fig('int', 60), v = z.o.eu ? z.par || z.pais[0] || z.filhos[0] || z.amigos[0] : z.me;
  let s = dentro(z, { c: '#d3e8ea', pp: 0, piso: '#a9bcc4' }) + janela(z, 18, 14, 60, 44) + Q(266, 14, 50, 34, '#2b3a4a', 3) + S('M270 32h10l4 -10l6 18l5 -12l3 4h14', '#7ff0a8', 2) + S('M244 14v50M236 14h16', '#9aa8b4', 2.4) + Q(230, 18, 12, 18, '#cfeaf5', 3);
  s += Q(84, 72, 214, 60, $w, 10) + Q(80, 40, 10, 80, '#8fa6b5', 4) + E(122, 62, 40, 24, '#f2f7f9') + (cama === z.me ? z.eu(126, 58, 0.78, { m: z.o.m ?? 40, k: '#bfe0dc', gira: -8 }) : gente(cama, 126, 58, 0.78, { m: z.o.m ?? 58, k: '#bfe0dc', gira: -8 })) + P('M88 92Q190 80 304 94V122H88z', '#8fc4cf') + P('M88 92Q190 80 304 94V101Q190 88 88 100z', $w);
  if (v) s += (v === z.me ? z.eu(214, 48, 0.8, { m: z.o.m ?? 50, b: [[-6, 108, -34, 112], 0] }) : gente(v, 214, 48, 0.8, { m: 50, b: [[-6, 108, -34, 112], 0] }));
  s += G(304, 100, Q(-8, -16, 16, 16, $c, 2) + S('M0 -16v-12M-4 -16l-5 -8M4 -16l5 -8', '#4f9a5c', 2.4) + S('M0 -30h.01M-10 -26h.01M10 -26h.01', '#ff8fa8', 8)) + G(280, 100, E(0, -4, 13, 4, $w) + P('M-8 -5q0 -8 8 -8t8 8z', $r, ' opacity=".75"') + S('M9 -7l8 -8', '#c9ced8', 2)); // escondido: a gelatina que ninguém comeu
  return [s, z.o.eu ? `Você na cama do hospital${v ? ', com ' + (F(v) || 'alguém') + ' segurando a sua mão' : ''}` : `Você no hospital, do lado da cama de ${F(cama) || 'quem precisa'}`];
};
X.natal = z => {
  const L = z.fam.concat(z.amigos).filter(p => p.age > 2), a = L[0], b = L[1], t = z.quem.find(p => p.rel === 'tio') || (z.G.npcs || []).find(p => p.rel === 'tio' && p.alive) || z.fig('tio', 60, 'm');
  let s = dentro(Object.assign(z, { h: 'n', noite: true }), { breu: 0.08 }) + janela(z, 122, 12, 50, 36) + Q(212, 56, 120, 60, '#b8504a', 12) + gente(t, 296, 62, 0.62, { m: 60, dorme: 1, gira: 15, h: '', t: 'gor', tk: 0 }) + Q(206, 78, 26, 40, '#a04440', 8); // escondido: o tio que apagou antes da meia-noite
  s += Q(36, 96, 12, 14, '#8a5a34') + P('M42 4L64 38H54L76 68H62L88 100H-4L22 68H8L30 38H20z', '#3f8f5a') + S('M24 50Q42 62 62 48M12 82Q42 98 72 78', '#ffd76a', 2.4) + S('M34 34h.01M58 66h.01M20 90h.01M48 86h.01', $r, 8) + S('M50 44h.01M28 66h.01M68 92h.01', $c, 8) + vivo(P('M42 -4l3 7l7 1l-5 5l1 7l-6 -4l-6 4l1 -7l-5 -5l7 -1z', $y), 'p2');
  s += (a ? gente(a, 218, 54, 0.74, { m: 88 }) : '') + (b ? gente(b, 98, 68, 0.62, { m: 84 }) : '') + z.eu(156, 58, 0.84, { m: z.o.m ?? 88, t: 'gor', tk: 0 }) + presente(6, 98, 26, 22, $b) + presente(52, 102, 30, 18, $r, $w);
  s += Q(120, 104, 150, 16, '#fbf6ea') + E(196, 104, 32, 5, $w) + P('M168 103Q170 82 194 84Q220 84 224 103z', '#c97a3a') + P('M222 98l12 -7a4 4 0 1 1 3 6l-13 6z', '#c97a3a') + vapor(192, 80);
  return [s, `Noite de Natal na sala: ${e_(['você', F(a), F(b)])} perto da árvore, e um tio dormindo no sofá`];
};
X.noel = z => { // criança acordada na hora errada; no shopping; ou você embaixo da barba
  const f = z.o.filho, l = z.o.loja, A = f ? z.me : l ? z.fig('noel', 52, 'm') : z.pais.find(p => p.g === 'm') || z.pais[0] || z.fig('noel', 45, 'm'), k = f || z.me; if (!l) Object.assign(z, { h: 'n', noite: true });
  let s = dentro(z, { c: l ? '#f3d9c4' : '#5b6a9a', breu: 0.1 }) + (l ? Q(118, 10, 92, 24, '#fff6df', 3) + T('FOTO COM O NOEL', 164, 26, 9, '#b82a22', { w: 80 }) + S('M0 6H340', '#3f8f5a', 9) + S('M20 10h.01M70 10h.01M240 10h.01M290 10h.01', '#d4362b', 8) : janela(z, 132, 12, 60, 46)) + P('M54 8L72 38H64L84 68H72L96 100H12L36 68H24L44 38H36z', '#3f8f5a') + S('M34 50Q54 62 72 48M24 82Q54 98 84 78', '#ffd76a', 2.4) + S('M46 34h.01M68 66h.01M32 90h.01', $r, 8);
  s += gente(A, 238, 50, 0.84, { r: 'tee', ck: 0, m: f ? z.o.m ?? 66 : l ? 40 : 45, t: 'gor', tk: 0, ah: l ? 0 : 1, b: 'peito', pisca: f, sobre: g => P(`M${51 - g.hr} ${g.cy + 7}Q50 ${g.cy + 14} ${49 + g.hr} ${g.cy + 7}Q${50 + g.hr} ${g.cy + 36} 50 ${g.cy + 42}Q${50 - g.hr} ${g.cy + 36} ${51 - g.hr} ${g.cy + 7}z`, $w) + E(50, g.cy + 15, 5, l ? 1.6 : 5, '#7a2030') }) + P('M262 118Q258 74 292 76Q332 78 330 122z', '#a9704a') + S('M276 80q14 6 30 0', '#ffd76a', 3);
  s += gente(k, l ? 160 : 128, 70, 0.76, Object.assign({ m: f ? 80 : z.o.m ?? 62, b: 'oi', pisca: !f }, l ? null : { ah: 2, r: 'pij', ck: 5 })) + presente(20, 98, 28, 22, $b) + presente(54, 102, 26, 18, '#ffd166', $r);
  s += S('M208 118h12M246 118h12', '#ff8fb0', 9) + C(212, 112, 2.4, $w) + C(252, 112, 2.4, $w); // escondido: o Papai Noel está de pantufa cor-de-rosa
  return [s, f ? `Você de Papai Noel, e ${F(k)} de pijama descobrindo tudo` : l ? 'Você na foto com o Papai Noel do shopping' : `Você de pijama dando de cara com um Papai Noel que tem a cara de ${F(A) || 'alguém da família'}`];
};
X.junina = z => {
  const c = z.ev === 'sc_quadrilha_par' && z.c, p = c && c.n ? z.fig('qd' + c.n, z.a, c.g, { first: c.n, nome: 1 }) : z.o.p || z.q || z.fam[0] || z.turma(0), q = z.turma(1); Object.assign(z, { h: 'n', noite: true, t: '' });
  let s = fora(z, { y: 86, cx: 20, k: 1 }) + bant(-6, 2, 346, 4, 34) + bant(-6, 16, 346, 14, 50, [$v, '#ff8a3d', $g, $r, $y], 1);
  s += E(292, 104, 60, 26, '#ff8a3d', ' opacity=".3"') + S('M268 112l48 -10M270 102l46 10M280 98l24 16', '#7a4a2e', 7) + vivo(P('M270 104Q258 78 282 60Q282 74 292 78Q290 58 304 46Q304 66 314 76Q324 92 314 104z', '#ff8a3d') + P('M280 104Q274 88 290 78Q292 88 300 84Q310 94 304 104z', $y), 'p2');
  const xd = g => S(`M${54 - g.bw} 94H${46 + g.bw}M${54 - g.bw} 106H${46 + g.bw}M34 ${g.nk + 14}V130M50 ${g.nk + 14}V130M66 ${g.nk + 14}V130`, $w, 2.4, ' opacity=".6"');
  s += gente(p, 206, 56, 0.8, { m: z.o.m ?? 86, r: 'tee', ck: 6, t: 'pal', b: 'abracaE', sobre: xd }) + z.eu(136, 58, 0.84, { m: z.o.m ?? 88, r: 'tee', ck: 0, t: 'pal', sobre: xd });
  s += gente(q, 44, 74, 0.62, { m: 84, r: 'tee', ck: 3, t: 'pal', b: 'peito', mao: P('M30 78h20l-3 22h-14z', $w) + S('M34 74h.01M41 71h.01M47 75h.01', '#fff3c4', 9), sobre: xd });
  s += vivo(P('M246 22q-9 0 -9 9l6 10h6l6 -10q0 -9 -9 -9z', $y) + Q(243, 41, 6, 3, '#ff8a3d'), 'f') + S('M322 120l-8 -26M304 118l8 -8', '#8a6a4e', 2) + G(318, 92, E(0, -5, 4, 7, '#ffd76a') + S('M-3 2q-3 -6 0 -9M3 2q3 -6 0 -9', '#8cc468', 2)); // escondido: a espiga assando no canto da fogueira
  return [s, `Festa junina: você e ${F(p) || 'a turma'} de chapéu de palha perto da fogueira`];
};

X.churrasco = z => {
  const L = (z.q ? [z.q] : []).concat(z.fam, z.amigos).filter((p, i, a) => a.indexOf(p) === i && p.age > 4), a = L[0] || z.turma(0), b = L[1] || z.turma(1);
  let s = fora(z, { y: 84, cx: 250, k: 1 }) + Q(0, 60, 340, 26, '#d9b48a') + S('M0 73H340M24 60v13M74 60v13M124 60v13M174 60v13M224 60v13M274 60v13M324 60v13M48 73v13M98 73v13M148 73v13M198 73v13M248 73v13M298 73v13', '#c29a6e', 1.6);
  s += gente(a, 226, 54, 0.76, { m: z.o.m ?? 86, b: 'peito', mao: Q(32, 84, 18, 26, '#ffd76a', 3) + Q(32, 80, 18, 8, $w, 3) }) + gente(b, 290, 64, 0.64, { m: 82, b: 'oi' });
  s += z.eu(136, 52, 0.84, { m: z.o.m ?? 88, b: [[2, 114, -28, 104], 0], mao: S('M-52 92L-24 108', '#9aa3b0', 4) + S('M-58 88l-6 -4M-55 84l-6 -4', '#9aa3b0', 3), sobre: g => P(`M34 ${g.nk + 16}h32l6 100H28z`, $w) + S(`M34 ${g.nk + 16}L40 ${g.nk + 2}M66 ${g.nk + 16}L60 ${g.nk + 2}`, $w, 3) + coracao(50, g.nk + 32, 1) });
  s += Q(20, 88, 84, 14, '#3a3f4a', 5) + S('M32 102l-5 18M92 102l5 18', '#3a3f4a', 4) + S('M24 87H100', '#8a8f9c', 2.4) + P('M34 86q2 -9 14 -8q12 1 10 8zM66 86q0 -8 10 -8q12 0 12 8z', '#a4553a') + S('M36 92h.01M52 94h.01M70 92h.01M86 94h.01', '#ff8a3d', 5) + vapor(44, 72) + vapor(78, 74);
  s += z.cao ? bicho(z.cao, 256, 118, 1.7) + S('M276 106q5 5 10 1t10 2', '#c2583a', 5) : cachorrinho(258, 118, '#c98a4b', 1.15) + S('M276 102q5 5 10 1t10 2', '#c2583a', 5); // escondido: a linguiça fugindo na boca do cachorro
  return [s, `Churrasco no quintal: você na grelha, ${F(a) || 'a turma'} com o copo cheio e um cachorro com a linguiça`];
};
X.palco = z => {
  const A = z.pais[0] || z.par || z.fig('fa', 55, 'f'), c = um(z.R, [['#2a1a4a', '#ff4fa3'], ['#14264a', $c], ['#3a1424', '#ffb627']]), I = z.o.instr || (z.vida % 3 === 0 ? 'v' : ''), jr = z.a < 18;
  let s = Q(0, 0, 340, 120, c[0]) + S('M0 6H340M0 14H340M20 6l8 8l8 -8M60 6l8 8l8 -8M100 6l8 8l8 -8M140 6l8 8l8 -8M180 6l8 8l8 -8M220 6l8 8l8 -8M260 6l8 8l8 -8M300 6l8 8l8 -8', '#6f7f9a', 1.6) + holofote(60, 96, 176, c[1], 0.3) + holofote(280, 164, 246, c[1], 0.3) + holofote(170, 110, 230) + Q(0, 88, 340, 32, shade(c[0], 0.7));
  s += Q(12, 40, 34, 50, '#191722', 3) + C(29, 54, 9, '#3a3f4a') + C(29, 76, 11, '#3a3f4a') + Q(294, 40, 34, 50, '#191722', 3) + C(311, 54, 9, '#3a3f4a') + C(311, 76, 11, '#3a3f4a');
  s += gente(z.turma(1), 250, 56, 0.54, { m: 86, b: [[4, 118, 40, 118], [98, 118, 64, 110]], mao: Q(30, 106, 44, 16, '#e0a030', 7) + S('M66 112L112 92', '#7a4a2e', 5) }) + gente(z.turma(0), 92, 58, 0.52, { m: 74, b: 'frente' }) + E(92, 88, 20, 7, $r) + Q(72, 88, 40, 20, '#d4362b', 4);
  s += z.eu(170, 46, 0.84, { m: z.o.m ?? 80, ah: 1, uni: 1, t: jr ? 0 : z.o.t, b: I ? [[4, 112, 38, 112], [98, 112, 60, 118]] : [[2, 78, 8, 40], [96, 116, 62, 74]], mao: (I ? G(50, 118, gira(E(-16, 4, 17, 14, '#c2583a') + E(4, 0, 12, 10, '#c2583a') + C(-12, 3, 5, '#3a1f16') + Q(10, -4, 58, 7, '#5a3422', 1), -18)) : G(58, 62, gira(S('M0 4V22', '#2b2535', 6) + C(0, 0, 7, '#9aa3b0'), 24))) }) + (I ? mic(170, 78, 0.8) : '');
  s += plateia(z, 104, '#120e1e', 13, 1) + `<svg x="268" y="80" width="68" height="40" viewBox="268 80 68 40">${gente(A, 314, 106, 0.5, { m: 92 })}</svg>` + Q(270, 84, 30, 16, $w, 1.5) + T(A.rel === 'mae' || A.rel === 'pai' ? (jr ? 'MEU BEBÊ' : 'EU QUE FIZ') : 'TE AMO', 285, 94.5, 6.5, '#d4362b', { w: 25 }) + S('M285 100v20', '#c9a06a', 2.4); // escondido: a plaquinha de quem veio torcer
  return [s, `Você no palco, com a banda atrás e a plateia de mão para cima`];
};
X.gol = z => {
  const cor = um(z.R, [$o, $r, $b, $g, $v]), n0 = 7 + z.vida % 5, nt = z.noite; if (nt) z.t = '';
  let s = ceu(z, 60) + Q(0, 22, 340, 44, nt ? '#3a4468' : '#8c9ab4') + S(Array.from({ length: 5 }, (_, j) => Array.from({ length: 28 }, (_, i) => ((i * 7 + j * 11 + z.vida) % 5 === 0 ? '' : `M${6 + i * 12.2 + (j % 2) * 6} ${27 + j * 8}h.01`)).join('')).join(''), nt ? '#c9b9d8' : '#f2e4d6', 5) + S('M12 30h.01M60 46h.01M108 30h.01M150 54h.01M222 38h.01M270 30h.01M318 54h.01M36 54h.01M196 28h.01', cor, 6);
  s += Q(0, 60, 340, 10, $w) + T(um(z.R, ['CHAVEIRO 24H', 'PASTEL DO ZÉ', 'CURA TUDO', 'PÃO QUENTE']), 291, 68, 8, '#d4362b') + Q(0, 70, 340, 50, '#6cc06a') + S('M0 96H340', '#7fd07a', 26, ' stroke-linecap="butt" stroke-dasharray="42 42"') + S('M-6 78H346', $w, 2);
  s += S('M250 100V34H330V100', $w, 4) + S('M258 36v62M270 36v62M282 36v62M294 36v62M306 36v62M318 36v62M252 46h76M252 58h76M252 70h76M252 82h76', $w, 0.8, ' opacity=".6"') + vivo(G(300, 49, C(0, 0, 8, $w) + P('M0 -4l4 3l-1.5 5h-5l-1.5 -5z', '#2b2535') + S('M0 -4v-3M4 -1l3 -1M-4 -1l-3 -1M2.5 4l2 2.5M-2.5 4l-2 2.5', '#2b2535', 1.2)), 'b');
  const cam = g => T(String(n0), 50, 124, 26, $w) + S(`M41 ${g.nk + 5}Q50 ${g.nk + 13} 59 ${g.nk + 5}`, $w, 3);
  s += gente(z.turma(1), 226, 62, 0.6, { m: 92, f: 'tee', k: cor, b: 'alto' }) + gente(z.turma(0), 46, 62, 0.6, { m: 92, k: cor, f: 'tee', ah: 2, b: 'alto' }) + z.eu(140, 50, 0.86, { m: z.o.m ?? 92, f: 'tee', k: cor, b: [[-2, 96, -18, 58], [102, 96, 118, 58]], sobre: cam });
  s += cachorrinho(30, 116, '#e8d3a8', 0.95) + S('M50 116h-3M56 114h-3', $w, 2) + C(48, 113, 3, $w); // escondido: o cachorro que invadiu o campo
  return [s, 'Você comemorando o gol de braços abertos, com o time correndo atrás'];
};
X.estreia = z => {
  const p = z.o.p || z.par || z.amigos[0] || z.fig('elenco', Math.max(18, z.a), z.f ? 'm' : 'f');
  let s = Q(0, 0, 340, 120, '#1c2142') + Q(40, 0, 260, 30, '#c9a13a', 4) + Q(46, -4, 248, 28, '#fff6df', 3) + T(z.o.titulo || 'HOJE: ESTREIA', 170, 17, 14, '#b82a22', { w: 170 }) + vivo(S(Array.from({ length: 16 }, (_, i) => `M${48 + i * 16.3} 27h.01`).join(''), '#ffe36b', 5), 'p2') + Q(0, 84, 340, 36, '#2b2f52') + P('M96 84H244L290 120H50z', '#d4362b') + P('M96 84H104L62 120H50zM244 84H236L278 120H290z', '#a8241d');
  s += S('M26 116V76M314 116V76', $o, 5) + S('M26 80Q58 104 88 78M314 80Q282 104 252 78', '#b82a22', 5) + C(26, 72, 4.5, $o) + C(314, 72, 4.5, $o);
  const foto = (x, y, sd) => gente(z.fig(sd, 34), x, y, 0.5, { m: 60, k: '#3a3f55', b: 'boca', mao: Q(28, 42, 44, 28, '#15131c', 4) + C(50, 56, 11, '#4a5068') + C(50, 56, 6, '#8fd0f0') + Q(40, 36, 14, 8, '#15131c', 1) });
  s += foto(32, 92, 'f1') + foto(312, 94, 'f2') + vivo(P('M32 52l4 10l10 -4l-5 10l10 4l-10 4l5 10l-10 -4l-4 10l-4 -10l-10 4l5 -10l-10 -4l10 -4l-5 -10l10 4z', $w, ' opacity=".9"'), 'p2');
  s += gente(p, 212, 52, 0.8, p.g === 'f' ? { m: 88, r: 'omb', ck: 7, b: 'abracaE' } : { m: 86, f: 'suit', b: 'abracaE' }) + z.eu(138, 52, 0.86, z.f ? { m: z.o.m ?? 90, r: 'omb', ck: um(z.R, [0, 2, 4, 8]), b: 'oiE' } : { m: z.o.m ?? 90, f: 'suit', b: 'oiE' });
  s += P('M256 112q2 -16 18 -14q14 2 14 14z', '#d4362b') + S('M288 110q8 0 8 -8', '#4a3b3a', 4) + P('M250 112l3 -8l4 4h4l4 -4l2 8q-8 6 -17 0z', '#4a3b3a') + S('M256 111h.01M262 111h.01', '#ffe36b', 2.6); // escondido: o gato embaixo do tapete vermelho
  return [s, `Você no tapete vermelho${F(p) ? ' com ' + F(p) : ''}, com os fotógrafos disparando`];
};
X.posse = z => {
  const as = z.fig('assessor', 29, 'm'), p = z.par || z.pais[0] || z.filhos[0];
  let s = fora(z, { y: 78, cx: 170, k: 1.35, chao: 'patio' }) + S('M20 90V10M320 90V10', '#c9ced8', 3) + vivo(P('M22 12Q36 6 48 13T72 12V34Q60 40 48 34T22 34z', $g) + P('M318 12Q304 6 292 13T268 12V34Q280 40 292 34T318 34z', $y), 'f');
  s += Q(0, 78, 340, 42, '#f4efe2') + Q(0, 78, 340, 5, $w) + bant(-4, 84, 344, 84, 104, [$g, $y, $b], 1);
  s += (p ? gente(p, 246, 58, 0.72, { m: 84 }) : '') + z.eu(150, 48, 0.86, { m: z.o.m ?? 82, f: 'suit', b: 'oiE', sobre: g => S(`M34 ${g.nk + 11}L76 112`, $g, 11) + S(`M34 ${g.nk + 11}L76 112`, $y, 4) });
  s += P('M112 92H196L188 122H120z', '#8a5a34') + P('M108 88H200V95H108z', '#a9704a') + C(154, 108, 7, $y) + mic(140, 78, 0.62, -12) + mic(158, 78, 0.62, 6) + mic(176, 78, 0.62, 16);
  s += `<svg x="54" y="56" width="50" height="64" viewBox="54 56 50 64">${gente(as, 82, 92, 0.5, { f: 'suit', m: 20, b: 'peito', mao: Q(14, 84, 40, 30, $w, 2) + S('M20 91h26M20 97h30M20 103h20', '#9db4c6', 2) })}</svg>` + S('M76 82l3 -2', $c, 3) + G(76, 118, Q(-8, -4, 14, 5, $w, 1)); // escondido: o assessor suando porque trocou o discurso
  return [s, 'Você de faixa no peito, no púlpito, no dia da posse'];
};
X.pet = z => {
  const b = z.o.novo ? 0 : Object.values(z.c).find(p => p && p.rel === 'pet') || z.pets[z.pets.length - 1]; if (z.noite) { z.h = 't'; z.noite = false; }
  if (b && !/Cach|Gat|Gal|Cava|Bode|Pat|Papag|Coel|Hams|Peix|Tart/.test(b.species)) return 0; // cobra, porco e pavão ficam com o emoji
  let s = fora(z, { y: 82, cx: 60, k: 1 }) + arvore(306, 100, 1.3, z) + P('M34 104V84L58 66L82 84V104z', '#d9704a') + P('M28 86L58 62L88 86', 'none', ' stroke="#8a3f2a" stroke-width="5"') + P('M48 104V94a10 10 0 0 1 20 0v10z', '#4a2f2a') + T(b ? F(b).toUpperCase().slice(0, 12) : 'LAR', 58, 82, 6, $w, b && F(b).length > 7 ? { w: 34 } : {});
  s += z.eu(150, 54, 0.86, { m: z.o.m ?? 90, b: [0, [100, 114, 124, 96]] }) + (b ? bicho(b, /Cav/.test(b.species) ? 258 : 226, 110, /Cav/.test(b.species) ? 1.9 : 3) : cachorrinho(226, 110, '#d9964f', 2.3)) + vivo(coracao(232, 40, 0.9) + coracao(248, 52, 0.5, '#ff9db0'), 'f');
  s += G(116, 112, P('M-13 0Q-16 -9 -4 -9Q8 -10 14 -4Q16 2 6 1z', '#5a4a8a') + S('M-13 0h26', $w, 2.4) + C(-9, -9, 3, '#d3dfe3')); // escondido: o seu tênis, já sem a ponta
  return [s, `Você fazendo carinho ${b ? 'em ' + F(b) : 'num cachorro caramelo'}`];
};
X.folia = z => { // carnaval
  const p = z.o.p || z.q || z.amigos[0] || z.turma(0), q = z.turma(1); if (z.t === 'neve') z.t = '';
  let s = fora(z, { y: 76, chao: 'rua', cx: 180, k: 1.3 }) + bant(-6, 4, 346, 4, 30, [$r, $y, $g, $v, $c], 1) + S('M10 0q12 14 0 26t4 26M330 0q-12 14 0 26t-4 26M96 0q8 10 0 18t4 18', $y, 3) + S('M24 0q-10 12 0 22M316 0q10 12 0 22', $c, 3);
  const pena = c => g => S(`M36 ${g.T + 4}L18 ${g.T - 18}M43 ${g.T}L36 ${g.T - 28}M50 ${g.T - 1}V${g.T - 32}M57 ${g.T}L64 ${g.T - 28}M64 ${g.T + 4}L82 ${g.T - 18}`, c, 9) + S(`M34 ${g.T + 7}Q50 ${g.T - 4} 66 ${g.T + 7}`, $y, 5) + S(`M37 ${g.cy + 9}h.01M41 ${g.cy + 11}h.01M59 ${g.cy + 11}h.01M63 ${g.cy + 9}h.01`, '#ffe36b', 3);
  s += gente(q, 60, 66, 0.66, { m: 92, k: '#ffb627', b: 'alto', t: 'flo', tk: 8 }) + gente(p, 226, 58, 0.78, { m: 90, k: $g, b: 'alto', sobre: pena($c) }) + z.eu(144, 58, 0.84, { m: z.o.m ?? 92, k: $v, b: 'oiE', sobre: pena('#ff4fa3') }) + confete(z, 30);
  s += G(306, 98, C(0, 0, 17, '#d4362b') + E(0, -2, 15, 13, $w) + S('M-15 6l-3 14M15 6l3 14', '#8a8f9c', 2)) + G(306, 84, P('M-7 0q0 -8 7 -8t7 8z', '#e0964a') + P('M-7 -4l1 -6l4 3M7 -4l-1 -6l-4 3', '#e0964a') + S('M-3 -3h.01M3 -3h.01', '#2b2230', 1.8)); // escondido: tem um gato cochilando dentro da caixa do bumbo
  return [s, `Você e ${F(p) || 'a turma'} de pena e purpurina no meio do bloco`];
};
})();
