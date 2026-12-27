/* BoboLife — feira de domingo (bc_), 2 de 4: desenhos que faltavam no armário (B.sys.comodoDes.OB, prefixo bc), as caras e a barraca.
   CARREGAR DEPOIS de comodo_obj.js e avatar.js. */
'use strict';
(function () {
const B = window.B, FE = B && B.sys && B.sys.feira, D = B && B.sys && B.sys.comodoDes; if (!FE || !D || !D.f || !D.OB) return;
const { r, c, el, p, st, g, op, tx, cla, esc, clip } = D.f, OB = D.OB, A = FE.A = {};
const OU = '#e0a92e', MA = '#8a5a34', ES = '#26232f', PA = '#fbf5e6', CI = '#9aa3b0';
const mo = (w, h, cor, d, fu = PA) => g(0, -h / 2, 1, D.mold(w, h, cor, d, fu));
const nov = (k, w, h, f, z = 'e') => { OB['bc' + k] = { z, w, h, f }; };
const cabe = (t, w, m) => Math.min(m, w / Math.max(1, String(t).length) / 0.62);

nov('tel',17,13,() => p('M-7 0Q-7 -6 -3.6 -8H3.6Q7 -6 7 0Z','#c9303c')+c(0,-4,3,PA)+c(0,-4,1.2,'#c9303c')+[0,60,120,180,240].map(a => c(Math.cos(a / 57.3) * 2.1,-4 - Math.sin(a / 57.3) * 2.1,0.45,ES)).join('')+p('M-8 -8.6Q-8 -12 -4 -12H4Q8 -12 8 -8.6L5 -8.4Q5 -10 3 -10H-3Q-5 -10 -5 -8.4Z','#a8202c')+st('M7 -1q3 -1 2 2','#a8202c',0.7));
nov('cuco',18,25,() => st('M-3 -8V-1M3 -8V-3',OU,0.6)+el(-3,-1,1.1,1.8,'#7a5233')+el(3,-3,1.1,1.8,'#7a5233')+r(-6,-18,12,11,MA,0.8)+p('M-9 -17L0 -25L9 -17Z','#5b3b22')+r(-2,-21,4,3.6,ES,0.4)+c(0.4,-19.4,1.2,'#ffc83d')+p('M1.4 -19.6l1.8 .4l-1.8 .5Z','#ff8a3d')+c(0,-12,3.6,PA)+st('M0 -12V-14.4M0 -12L-1.8 -11',ES,0.6)+p('M-8 -8Q-6 -11 -5 -7ZM8 -8Q6 -11 5 -7Z','#5f8f4a'));
// o que vai na parede
const QU = {
  cavalo: () => mo(27,21,'#c9a26a',r(-14,-11,28,14,'#bfe0ea')+r(-14,2,28,9,'#8fb56a')+p('M-8 0Q-8 -5 -2 -5H4L7 -9L9 -8L8 -4Q7 -1 5 0Z','#8a5a34')+st('M-7 -1V6M-4 0V6M-1 0V6.4M2 0V6M5 -1V6','#6f4526',1.3)+st('M-8 -3Q-11 -2 -10 2','#3f2a1a',1)+c(7.6,-7,0.4,ES)),
  mapa: () => mo(29,21,'#5b3b22',p('M-10 -5Q-4 -10 2 -6Q9 -8 10 -1Q11 6 4 6Q0 9 -5 5Q-12 3 -10 -5Z','#cfa86a')+st('M-6 -6Q-2 -1 -5 4M3 -6Q2 0 6 5','#5f97b0',0.8)+p('M1 -1l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2Z','#c9303c')+st('M-8 7H-3','#8a7a5a',0.6),'#e9d9b0'),
  lar: () => mo(23,22,'#c79564',tx(0,-1.6,'LAR',6,'#b5453a')+tx(0,4.4,'DOCE',4.4,'#b5453a')+D.flor(-7,7.6,2.4,'#e79a92','#f2c14e')+D.flor(7,7.6,2.4,'#e79a92','#f2c14e'),'#f4ecd9'),
  prato: () => p('M-6 0L-3 -4H3L6 0Z',MA)+c(0,-12,11,'#f7f3ea')+c(0,-12,10,'none',' stroke="#3f79b8" stroke-width="1.2"')+st('M-7 -10Q0 -17 7 -10M-7 -10H7M-4 -10V-12.6M0 -10V-13.6M4 -10V-12.6','#3f79b8',0.9)+tx(0,-5.4,'1971',3,'#3f79b8'),
  azul: () => r(-9,-18,18,18,'#f4f7fa',0.6)+st('M-7 -9Q-7 -16 0 -16Q7 -16 7 -9Q7 -2 0 -2Q-7 -2 -7 -9M0 -16V-2M-7 -9H7','#2f5fa8',1.1)+c(0,-9,2.4,'#f0b429')+p('M9 -18L4 -18L9 -13Z','#c9b9a0')
};
for (const k in QU) nov(k, 29, 23, QU[k]);
nov('maq',20,15,() => r(-4,-15,8,7,'#fff')+st('M-2.6 -13H2.6M-2.6 -11.4H1','#8a8f99',0.5)+r(-8,-10,16,2.6,ES,1.2)+p('M-7 -8H7L9 0H-9Z','#2f6f6a')+[-5,-2.5,0,2.5,5].map((x,i) => c(x,-5.4,0.9,i ? PA : '#c9303c')+c(x * 1.14,-2.8,0.9,PA)).join('')+r(-4,-1.4,8,1,'#1d4a46'));
nov('cam',17,13,() => r(-3,-12.4,6,3,'#3a3643',0.6)+r(-8,-10,16,10,'#3a3643',1.4)+r(-8,-8,16,5,'#8a5a34')+c(0,-5,4,'#c9ced8')+c(0,-5,2.9,ES)+c(-0.8,-5.8,0.8,'#9fc3ff')+c(5.8,-8.8,0.7,'#ff5a4e')+st('M-8 -8Q-11 -3 -8 -1',MA,0.8));
nov('porco',18,14,() => r(-5,-3,2.6,3,'#e27f9a',0.6)+r(2.6,-3,2.6,3,'#e27f9a',0.6)+el(0,-6.6,7.6,5.4,'#ffa6bd')+p('M3 -11L6 -14L7 -9.6Z','#e27f9a')+el(7.6,-6,1.8,2.2,'#e27f9a')+c(7.8,-6.6,0.35,ES)+c(7.8,-5.4,0.35,ES)+c(4.2,-8,0.7,ES)+r(-2.4,-12,4,0.9,ES,0.4)+st('M-7.6 -7q-2 -1 -1 -2.6','#e27f9a',0.8));
nov('cx',19,13,o => r(-9,-10,18,10,o.c || '#c9a26a',0.6)+p('M-9 -10L-7 -13H7L9 -10Z',cla(o.c || '#c9a26a',0.25))+r(-9,-7.6,18,5,PA)+tx(0,-3.9,o.t || '',cabe(o.t,17,3.6),ES));
nov('guar',13,25,() => g(0,0,1,p('M-3 -4L0 -1L3 -4L2.4 -17H-2.4Z','#2f5d8f')+st('M-0.8 -4V-17M1 -4V-17','#23476e',0.5)+st('M0 -17V-20',MA,1.2)+p('M-1 -19Q-2 -24 2 -24Q4 -24 4 -22L7 -21.4L4 -20.4Q3 -18.6 1 -19Z','#3f8f5f')+c(2.4,-22.4,0.5,ES)+p('M4 -22L7 -21.4L4 -20.4Z','#ffb627')+r(-2.8,-9,5.6,1,'#23476e'),8));
nov('chav',19,9,() => g(0,-3,1,c(-6,0,3.4,'none',' stroke="#b98a3a" stroke-width="1.8"')+r(-3,-0.9,12,1.8,'#b98a3a',0.5)+r(5,0.4,1.4,3,'#b98a3a')+r(7.4,0.4,1.4,3.8,'#b98a3a')+st('M-9 3q-2 3 1 3','#c9303c',0.7),-8));
nov('abac',14,20,() => st('M5 -9Q9 -8 5 -3','#c98a1e',1.4)+el(0,-6.4,5.6,6.4,'#f0b429')+st('M-4 -10L3 -2M-1 -12L5 -6M4 -10L-3 -2M1 -12L-5 -6','#c98a1e',0.6)+g(1.4,-12.6,1,p('M-3 0L-5 -5L-2 -3L0 -7L2 -3L5 -5L3 0Z','#3f9a5a'),12));
nov('placa',22,16,o => st('M-7 -10L0 -16L7 -10','#8a8f99',0.7)+c(0,-16,0.8,'#8a8f99')+g(0,0,1,r(-10.6,-10,21.2,8,'#fff4dc',1)+r(-10.6,-10,21.2,8,'none',1,' stroke="#c9303c" stroke-width=".9"')+tx(0,-4.4,o.t || '',cabe(o.t,18,4.4),'#c9303c'),-4));
nov('can',15,12,o => st('M5 -8.6Q10 -8.6 8.6 -4.4T5 -2','#e9e2d6',1.6)+r(-6,-11,12,11,'#fbf7ee',1.4)+r(-6,-7.6,12,4.6,'#c9674a')+tx(0,-4.2,o.t || '',cabe(o.t,11,3),'#fff')+el(0,-10.8,5.6,0.9,'#d9cdb8'));
nov('car',18,9,o => p('M-8.4 -2Q-9 -5 -5 -5L-2 -8.4H3L6 -5Q9 -5 8.4 -2Z','#d0312d')+p('M-3.6 -5L-1.4 -7.4H0V-5ZM1 -7.4H2.6L4.4 -5H1Z','#bfe6f2')+c(0.6,-3.6,1.9,'#fff')+tx(0.6,-2.5,o.t || '8',3,ES)+c(-5,-1.8,1.9,ES)+c(5,-1.8,1.9,ES)+c(-5,-1.8,0.8,CI)+c(5,-1.8,0.8,CI));
nov('vaso',14,20,() => p('M-3 0H3Q8 -7 4 -13Q2 -15 3 -18H-3Q-2 -15 -4 -13Q-8 -7 -3 0Z','#eef3f7')+el(0,-18.4,3.4,1,'#2f5fa8')+st('M-5.4 -7Q-3 -11 0 -8T5.4 -9M-4.6 -4Q0 -1.6 4.8 -4M-4 -13H4','#2f5fa8',1)+c(-1.6,-9.6,1.1,'#2f5fa8')+st('M3.4 -12Q5 -9 4.4 -6','#fff',0.8));
nov('diario',13,14,() => r(-5.6,-13,11.2,13,'#d65f8a',1)+r(-5.6,-13,1.8,13,'#a83f66')+p('M0.6 -9.6q1.4 -2 2.8 0q.6 1.6 -2.8 3.6q-3.4 -2 -2.8 -3.6q1.4 -2 2.8 0','#fff')+r(3.4,-5,3.4,3,OU,0.5)+st('M4 -5Q4 -8 6.4 -7',OU,0.8));
nov('anao',13,21,() => r(-4,-2,3.4,2,'#5b3b22',0.8)+r(0.6,-2,3.4,2,'#5b3b22',0.8)+p('M-5 -1.6L-4 -9H4L5 -1.6Z','#3f79b8')+r(-4.6,-5,9.2,1.4,ES)+c(0,-10.6,3.4,'#f2c6a0')+p('M-3.6 -10.4Q-3.6 -4.4 0 -4T3.6 -10.4Q0 -8.4 -3.6 -10.4Z','#fff')+p('M-4 -11.6Q-2 -19 1.6 -21Q3 -16 4 -11.6Q0 -13 -4 -11.6Z','#d0312d')+st('M-2.4 -11.4l1.6 .5M2.4 -11.4l-1.6 .5',ES,0.5)+c(-1.3,-10.3,0.45,ES)+c(1.3,-10.3,0.45,ES)+c(0,-9.4,0.8,'#e09a78')+st('M4 -8L6 -6','#3f79b8',1.6));
nov('fla',14,25,() => p('M-4 0H4L3 -1.6H-3Z',OU)+st('M0 -1.6V-9M0 -5.6L2.4 -4','#e0708f',0.9)+el(0,-10,4.4,2.8,'#ff8fae')+st('M-3.4 -11Q-6 -14 -3 -15.4T-2 -18','#ff8fae',1.5)+p('M-2.8 -18.4L-5.4 -17.4L-3 -16.8Z',ES)+p('M-7 -17.6H6L3.6 -25H-4.4Z','#fff0c4')+st('M-7 -17.6H6','#e0a92e',0.9)+c(-2.4,-17.8,0.35,ES));
nov('pe',17,9,() => p('M-8 -1Q-9 -5 -4 -5.4Q2 -6 6 -5Q8.4 -4 7 -1Q0 1 -8 -1Z','#e9b48f')+[-0.6,0.9,2.3,3.6,4.8,5.9].map((x,i) => c(x + 1,-5.6 + i * 0.32,1.15 - i * 0.1,'#e9b48f')+c(x + 1.2,-6 + i * 0.32,0.5,'#fff',op(0.8))).join('')+el(-1,-3.2,4.6,1.3,'#8a5a44'));
nov('vul',15,13,() => p('M-7 0L-2.6 -8.6H2.6L7 0Z','#8a5a44')+p('M-2.6 -8.6H2.6L3.6 -6.4L1.6 -5L0.4 -6.6L-1.4 -3.8L-3.4 -7Z','#ff6a3d')+c(0,-10.4,0.8,'#fff')+c(-1.6,-11.6,0.7,'#fff')+c(1.6,-12,0.7,'#fff')+el(0,-8.6,2.6,0.7,'#5b3526'));
nov('daru',14,14,() => el(0,-6.6,6.6,6.6,'#d0312d')+el(0,-7.6,4.6,3.8,'#f7e6cf')+c(-1.9,-7.6,1.2,ES)+c(1.9,-7.6,1.2,ES)+st('M-3.6 -10.2q1.6 -1 2.8 .4M3.6 -10.2q-1.6 -1 -2.8 .4M-1.2 -5.2h2.4',ES,0.9)+st('M-3.4 -2.4Q0 -0.6 3.4 -2.4',OU,0.9));
nov('dis',21,20,() => r(-10,-19,17,18,'#e0a92e',0.6)+c(-1.6,-10,4.6,'#c9303c')+c(2.4,-9.6,7.8,ES)+[6.4,5.2,4].map(q => c(2.4,-9.6,q,'none',' stroke="#4a4658" stroke-width=".5"')).join('')+c(2.4,-9.6,2.5,'#c9303c')+c(2.4,-9.6,0.6,PA)+st('M3.6 -16.8L8.4 -5.4','#f4f0e4',0.9));
nov('col',18,15,o => el(0,-10,8,4,'none',' stroke="#c9303c" stroke-width="2.4"')+r(-9.4,-11.4,2.6,3,OU,0.5)+c(0,-5.6,0.9,'none',' stroke="#9aa3b0" stroke-width=".7"')+r(-7,-5,14,5,OU,2.4)+tx(0,-1.5,o.t || '',2.8,ES));

// ---------- 'chave:opção' vira desenho ----------
const PR = { foto: () => ({ p: [[1, 3, 'f', 58, 2, 0, 0, 1], [1, 0, 'm', 62, 1, 1, 0, 2]], fu: '#e6dcc6', mo: '#8a5a34' }), livro: v => ({ s: +v }), taca: v => ({ p: +v }), busto: () => ({ b: [3, 5, 'm', 60, 1, 1, 0, 7], nz: 0 }), garrafa: () => ({ n: '1962' }), viagem: () => ({ l: 'praia' }), violao: () => ({ c: '#b5713a' }), pote: () => ({ c: '#8a5a44' }) };
const abre = A.abre = (s, ex) => { const [k, v] = String(s).split(':'); return [k, Object.assign({}, k.startsWith('bc') ? { t: v } : PR[k] ? PR[k](v) : {}, ex || {})]; };
// desenha com a base em (0,0), do tamanho natural; devolve [svg, largura, altura]
A.peca = (s, ex) => {
  const [k, o] = abre(s, ex), m = k[0] === '+' ? D.ENF[k.slice(1)] : k[0] === '~' ? D.QUA[k.slice(1)] : OB[k], f = m || OB.bccx;
  let x = ''; try { x = f.f(o, D.rng(7), B.G); } catch (e) { x = OB.bccx.f({ t: '?' }); }
  return [f.z === 'p' || k[0] === '~' ? g(0, -f.h / 2, 1, x) : x, f.w, f.h];
};
A.solto = (s, ex, cl = '') => { D.inicio(); const [x, w, h] = A.peca(s, ex), q = Math.max(w, h) + 3; return A.unico(`<svg viewBox="${-q / 2} ${-q + 1.5 + (q - h - 3) / 2} ${q} ${q}" class="${cl}" aria-hidden="true">${x}${D.defs()}</svg>`); };
// a chave que o cômodo entende: todo desenho vira um objeto do armário
A.chave = (s, ex) => { const [k, o] = abre(s, ex); if (OB[k]) return [k, o]; const z = k[0] === '+' ? D.ENF[k.slice(1)] : k[0] === '~' ? D.QUA[k.slice(1)] : null, n = 'bc_' + k.slice(1); if (z && !OB[n]) OB[n] = { z: k[0] === '~' ? 'p' : z.z || 'e', w: z.w, h: z.h, f: z.f }; return z ? [n, o] : ['bccx', { t: '?' }]; };
(FE.X.OBJ || []).forEach(o => A.chave(o[3]));
let U = 0; A.unico = s => { const u = 'bc' + (++U) + '_'; return s.replace(/(id="|url\(#)(d\d+)/g, `$1${u}$2`); };

// ---------- a cara: o avatar do jogo com olho, sobrancelha e boca de quem negocia ----------
const LACO = { ri: 92, sorri: 83, contente: 65, triste: 20 };
A.cara = (P, k) => {
  let s = B.avatar(Object.assign({}, P, { bond: LACO[k] || 45, alive: true })); if (LACO[k] || k === 'neutro' || k === 'firme') return s;
  const m = /<path d="M44 (\d+(?:\.\d+)?) q6 1\.5 12 0" stroke="([^"]+)"[^>]*\/>/.exec(s); if (!m) return s; const my = +m[1], ey = my - 12, bc = m[2];
  const olho = (dx, dy) => { s = s.replace(/<circle cx="41\.4" cy="[\d.]+"([^>]*)\/><circle cx="59\.4" cy="[\d.]+"([^>]*)\/>/, (z, a, b) => `<circle cx="${41 + dx}" cy="${ey + dy}"${a}/><circle cx="${59 + dx}" cy="${ey + dy}"${b}/>`).replace(/<circle cx="42\.3" cy="[\d.]+" r="0\.9" fill="#fff"\/><circle cx="60\.3" cy="[\d.]+" r="0\.9" fill="#fff"\/>/, ''); };
  const sob = (a, b, y1 = 0, y2 = 0) => { s = s.replace(/<path d="M36 [\d.]+ q[^"]*"\/><path d="M55 [\d.]+ q[^"]*"\/>/, z => { const q = z.split('/>'); return `<g transform="translate(0 ${y1}) rotate(${a} 40 ${ey - 7})">${q[0]}/></g><g transform="translate(0 ${y2}) rotate(${b} 60 ${ey - 7})">${q[1]}/></g>`; }); };
  const boca = d => { s = s.replace(m[0], `<path d="${d}" stroke="${bc}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`); };
  if (k === 'pensa') { olho(1.3, -1.3); sob(-4, 0, 1, -2.6); boca(`M46 ${my + 1} q5 -2.4 10 -1`); }
  else if (k === 'bravo') { olho(0.3, 0.6); sob(16, -16, 2.2, 2.2); boca(`M44 ${my + 1.6} q6 -4 12 0`); }
  else if (k === 'sua') { olho(-1.4, 0.2); sob(-14, 14, -1, -1); boca(`M44 ${my} q2 -2 4 0 t4 0 t4 0`); s = s.replace('</svg>', `<path d="M${72} ${ey - 13} q-4.4 6 0 7.4 q4.4 -1.4 0 -7.4Z" fill="#6cc5ee"/><path d="M30.6 ${ey - 10} q-3 4 0 5 q3 -1 0 -5Z" fill="#6cc5ee"/></svg>`); }
  else { sob(0, 0, -3, -3); s = s.replace(m[0], `<ellipse cx="50" cy="${my + 1}" rx="2.8" ry="3.6" fill="#7a2030"/>`); }
  return s;
};
// ---------- a barraca. o: { cor, P (quem atende), par, cara, cara2, ob: [desenho, opções], pr, vel, some } ----------
const den = (svg, x, y, w) => svg.replace(/^<svg /, `<svg x="${x}" y="${y}" width="${w}" height="${w}" `);
A.barraca = o => {
  D.inicio(); const [c1, c2] = o.cor, n = 9, L = 360 / n; let s = r(0, 0, 360, 214, '#cfe6ee') + '<g class="bc-ao">' + el(60, 176, 120, 30, '#b9d3a5') + el(290, 178, 130, 34, '#a9c795') + [[22, 128, '#e79a5f'], [338, 124, '#7fa8c9']].map(q => g(q[0], q[1], 1, p('M-34 0L-24 -20H24L34 0Z', q[2]) + r(-30, 0, 60, 30, cla(q[2], 0.55)) + r(-34, 0, 68, 4, esc(q[2], 0.1)))).join('') + '</g>' + r(0, 176, 360, 40, '#d9c7a4');
  s += r(26, 26, 5, 160, '#8a6238') + r(329, 26, 5, 160, '#8a6238');
  // quem atende
  if (o.par && o.par.bicho) { const b = D.BI && D.BI.cao; s += den(A.cara(o.P, 'neutro'), 58, 58, 92) + p('M66 118L104 110L144 118V152H66Z', '#f7f3ea') + st('M104 110V150M74 124L98 119M74 131L98 126M74 138L98 133M110 119L136 124M110 126L136 131', '#8a8f99', 1.4) + g(176, 156, 2.1, A.cao(o.cara)); }
  else { if (o.par) s += o.par.fundo ? den(A.cara(o.par.P, o.cara2 || 'contente'), 146, 66, 60) + st('M196 112Q208 104 205 92', B.SKINS[(o.par.P.av || {}).skin | 0] || '#e3a878', 6) + c(205, 89, 4.6, B.SKINS[(o.par.P.av || {}).skin | 0] || '#e3a878') : den(A.cara(o.par.P, o.cara2 || 'neutro'), 124, 54, 104); s += den(A.cara(o.P, o.cara), o.par && !o.par.fundo ? 36 : 48, 48, 112); }
  // a mesa, a peça e o preço
  s += p('M14 152H346L356 214H4Z', c1) + Array.from({ length: 6 }, (_, i) => p(`M${26 + i * 56} 152H${54 + i * 56}L${52 + i * 60} 214H${20 + i * 60}Z`, c2, op(0.9))).join('') + r(10, 148, 340, 8, '#a9764a', 2) + r(10, 148, 340, 2.4, '#c99763', 1);
  if (o.ob && !o.some) { const [x, w, h] = A.peca(o.ob[0], o.ob[1]), k = Math.min(92 / h, 104 / w, 6.4); s += el(268, 151, w * k * 0.5, 5, '#23122e', op(0.24)) + g(268, 151, k, x, 0, ' class="bc-ob"'); }
  if (o.pr != null) { const t = String(o.pr), w = Math.max(62, t.length * 11.4 + 24); const v = o.vel ? 9 : 0; s += g(250, 190, 1, p(`M${-w / 2} 0L${-w / 2 + 11} ${-14 - v}H${w / 2}V14H${-w / 2 + 11}Z`, '#23122e', op(0.2) + ' transform="translate(1.5 3)"') + p(`M${-w / 2} 0L${-w / 2 + 11} ${-14 - v}H${w / 2}V14H${-w / 2 + 11}Z`, '#fff8e4') + c(-w / 2 + 11, 0, 2.6, '#a9764a') + (v ? tx(6, -10, o.vel, 11, '#8a7a5a') + st(`M${6 - o.vel.length * 3.6} -13.6H${6 + o.vel.length * 3.6}`, '#c9303c', 1.6) : '') + tx(6, v ? 8.4 : 6.6, t, 19, '#c0281f'), -3, ' class="bc-pr"'); }
  // o toldo por cima de tudo
  s += Array.from({ length: n }, (_, i) => p(`M${i * L} 0H${(i + 1) * L}V32a${L / 2} 11 0 0 1 ${-L} 0Z`, i % 2 ? c2 : c1)).join('') + r(0, 30, 360, 2.5, '#23122e', 0, op(0.12));
  return A.unico(`<svg viewBox="0 0 360 214" class="bc-svg" role="img" aria-label="${B.esc(o.alt || '')}">${s}${D.defs()}</svg>`);
};
A.cao = k => { const f = '#c98a4a', e = '#8f5a2a', dorme = k === 'neutro' || k === 'firme', bra = k === 'bravo', fe = k === 'sua' || k === 'sorri' || k === 'contente' || k === 'ri'; return st(fe ? 'M12 -10Q20 -16 17 -24' : 'M12 -8Q19 -6 20 -1', f, 3.4) + el(3, -9, 11, 10, f) + el(-7, -2, 4, 2.6, cla(f, 0.3)) + el(-1, -2, 4, 2.6, cla(f, 0.3)) + g(-7, -21, 1, el(0, 0, 9, 8, f) + p(k === 'pensa' ? 'M-8 -3L-11 -15L-3 -7Z' : 'M-8 -5Q-14 -3 -11 6Q-7 5 -6 -1Z', e) + p('M7 -5Q13 -3 10 6Q6 5 5 -1Z', e) + el(-1, 3.4, 5, 3.8, cla(f, 0.45)) + el(-1.4, 1.2, 1.8, 1.3, ES) + (dorme || fe ? st('M-5 -1.6q1.6 1.4 3 0M1.6 -1.6q1.6 1.4 3 0', ES, 1) : c(-3.6, -1.8, 1.2, ES) + c(3, -1.8, 1.2, ES)) + (bra ? st('M-6 -5L-2 -3.4M5.4 -5L1.4 -3.4', ES, 1.3) + p('M-4 5l1 1.6l1 -1.6l1 1.6l1 -1.6l1 1.6l1 -1.6Z', '#fff') : fe ? p('M-2.6 5Q-1 10 1 5Z', '#e8506a') : '')); };
})();
