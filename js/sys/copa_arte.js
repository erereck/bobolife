/* BoboLife — ano de Copa (2 de 3): o desenho. Figurinha, página, capa e pacotinho, tudo em SVG feito na hora (nenhuma imagem de fora).
   Cada edição tem papel, cor e estampa próprios, tirados da semente da vida e do ano. Veja copa.js. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys || !B.sys.copa) return;
const KP = B.sys.copa, A = KP.A = {};
const esc = s => B.esc(s);
let uid = 0;
const INK = '#1e1b2e', FT = 'Fredoka,Nunito,sans-serif', FN = 'Nunito,sans-serif';
const claro = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) > 165; };

// [papel, faixa, detalhe, traço]
A.TEMA = [
  ['#fdf3d7', '#1f8a4c', '#ffc83d', '#c9b98d'], ['#e7f3fb', '#2455b5', '#ff8a3d', '#a9c4d8'], ['#fbe9e4', '#c8342b', '#ffd23d', '#dcb5ab'], ['#eee8fb', '#5b3a9e', '#6fd3c0', '#bfb0dd'],
  ['#e6f5ec', '#0f6e6a', '#ff9f6e', '#a8cdb8'], ['#fff1dc', '#b4531a', '#2f9fb8', '#dcc09a'], ['#f3efe6', '#2b2540', '#ff5a4e', '#c3bba9'], ['#fdeaf3', '#a02667', '#ffd23d', '#e0b3c9']
];
const COR = { BR: ['#ffd23d', '#1f8a4c'], AR: ['#7fc4ea', '#ffffff'], PT: ['#b8242e', '#1f8a4c'], US: ['#ffffff', '#17304f'], JP: ['#1d3f91', '#ffffff'], IT: ['#2455b5', '#ffffff'], FR: ['#1d2f63', '#ffffff'], DE: ['#ffffff', '#1d1d1d'], ES: ['#c8283c', '#ffd23d'], MX: ['#1f7a4c', '#ffffff'], GB: ['#ffffff', '#17304f'], CA: ['#d0312d', '#ffffff'], AO: ['#c0282d', '#1d1d1d'], KR: ['#d0312d', '#ffffff'], AU: ['#ffc83d', '#1f6f3c'], BO: ['#6a3fa0', '#d4a72c'], UY: ['#6fb7e8', '#1d1d1d'], BE: ['#c8283c', '#1d1d1d'], SN: ['#ffffff', '#1f8a4c'], MA: ['#b8242e', '#1f6f3c'], NO: ['#c8283c', '#17304f'], CO: ['#ffd23d', '#17304f'], NL: ['#f07f2c', '#ffffff'], HR: ['#ffffff', '#c8283c'] };
A.cor = k => COR[k] || COR.BR;

// fundo atrás da foto: seis desenhos
const estampa = (pt, c, o = 0.3) => {
  const w = `fill="${c}" opacity="${o}"`;
  switch (pt % 6) {
    case 0: { let s = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + 0.26; s += `M100 112L${(100 + 190 * Math.cos(a)).toFixed(0)} ${(112 + 190 * Math.sin(a)).toFixed(0)}L${(100 + 190 * Math.cos(b)).toFixed(0)} ${(112 + 190 * Math.sin(b)).toFixed(0)}Z`; } return `<path d="${s}" ${w}/>`; }
    case 1: return `<g fill="none" stroke="${c}" stroke-width="11" opacity="${o}"><circle cx="100" cy="108" r="26"/><circle cx="100" cy="108" r="56"/><circle cx="100" cy="108" r="86"/><circle cx="100" cy="108" r="116"/></g>`;
    case 2: return `<path d="M-20 200L70 -10H104L14 200ZM54 200L144 -10H178L88 200ZM128 200L218 -10H252L162 200Z" ${w}/>`;
    case 3: { let s = ''; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2) s += `M${8 + x * 31} ${8 + y * 33}h31v33h-31z`; return `<path d="${s}" opacity="${o * 0.8}" fill="${c}"/>`; }
    case 4: { let s = ''; for (let i = 0; i < 6; i++) s += `M0 ${26 + i * 34}q25 -22 50 0t50 0t50 0t50 0`; return `<path d="${s}" fill="none" stroke="${c}" stroke-width="11" opacity="${o}"/>`; }
    default: { let s = ''; for (let i = 0; i < 9; i++) { const x = 4 + i * 24; s += `M${x} 14h20l0 26l-10 -9l-10 9zM${x - 12} 56h20l0 26l-10 -9l-10 9z`; } return `<path d="M0 14H200M0 56H200" stroke="${c}" stroke-width="3" opacity="${o}"/><path d="${s}" ${w}/>`; }
  }
};
const quebra = (s, n) => { if (s.length <= n) return [s]; const p = s.split(' '); let a = ''; while (p.length && (a + ' ' + p[0]).trim().length <= Math.max(n, Math.ceil(s.length / 2))) a = (a + ' ' + p.shift()).trim(); return a ? [a, p.join(' ')].filter(Boolean) : [s]; };
// a pessoa com a camisa por cima. p: { id, g, first, age, av, hap } · x: antes, para o cabelo da época
const foto = (p, C, est, ic) => {
  let av = ''; try { av = B.avatar(p, { plain: true }); } catch (e) { return ''; } if (av.indexOf('</svg>') < 0) return '';
  const id = 'kpj' + (++uid), pq = p.age <= 14, corpo = pq ? 'M16 104Q17 81 41 76Q50 84 59 76Q83 81 84 104Z' : 'M10 104Q10 77 40 73Q50 83 60 73Q90 77 90 104Z', b = C[1];
  const pad = [`<path d="M30 70h8v36h-8zM62 70h8v36h-8zM46 78h8v28h-8z" fill="${b}"/>`, `<path d="M8 88h84v8H8z" fill="${b}"/>`, `<path d="M22 70L34 70L88 106L70 106Z" fill="${b}"/>`, `<path d="M8 70h16v36H8zM76 70h16v36H76z" fill="${b}"/>`][est % 4];
  const cam = `<clipPath id="${id}"><path d="${corpo}"/></clipPath><path d="${corpo}" fill="${C[0]}"/><g clip-path="url(#${id})">${pad}</g><path d="${corpo}" fill="none" stroke="#2b2230" stroke-width="1.6"/><path d="${pq ? 'M41 76Q50 84 59 76' : 'M40 73Q50 83 60 73'}" fill="none" stroke="${b}" stroke-width="2.4"/>${ic ? `<circle cx="66" cy="92" r="5.4" fill="#fff" stroke="#2b2230" stroke-width=".8"/><text x="66" y="94.8" font-size="7.4" text-anchor="middle">${ic}</text>` : ''}`;
  return av.replace(/<\/svg>\s*$/, cam + '</svg>').replace('<svg ', '<svg x="22" y="40" width="156" height="156" ');
};
/* a figurinha (200 x 280)
   { t: j jogador · l lenda · c coisa · b brilhante · v você · i você no lugar · f a que falta, n nome, nu número, sub, ic emoji ou bandeira, p pessoa, C [cor, cor], pt estampa, F tema, as: assinatura } */
// mi: na página ela tem 100 px de largura, então o nome cresce e a linha miúda sai (está na figurinha aberta)
A.fig = (o, at = '', mi) => {
  const id = 'kpf' + (++uid), F = o.F || A.TEMA[0], C = o.C || [F[1], F[2]], br = o.t === 'b' || o.t === 'v', velha = o.t === 'l', mao = o.t === 'i' && o.kid;
  const fundo = br ? '#e9b83a' : velha ? '#d8c39a' : o.t === 'c' ? F[2] : claro(C[0]) && !claro(C[1]) ? C[1] : C[0], f2 = velha ? '#fff3d6' : fundo === C[0] ? C[1] : C[0];
  const nm = quebra(String(o.n || ''), mi ? 9 : 15), tam = mi ? Math.min(nm.length > 1 ? 27 : 30, 182 / (Math.max(...nm.map(x => x.length)) * 0.56)) : nm.length > 1 ? (nm.some(x => x.length > 17) ? 14 : 16.5) : nm[0].length > 13 ? 17 : 20, y1 = mi ? (nm.length > 1 ? 232 + (br ? 3 : 0) : 248) : br ? (nm.length > 1 ? 228 : 234) : nm.length > 1 ? 223 : 231;
  const dentro = o.p ? foto(o.p, C, o.pt || 0, o.t === 'l' ? '' : o.ic) : `<text x="100" y="142" font-size="${o.t === 'b' ? 104 : 92}" text-anchor="middle">${o.ic || '⚽'}</text>`;
  return `<svg viewBox="0 0 200 280" class="kp-fig${br ? ' br' : ''}" ${at || 'role="img"'} aria-label="${esc(`Figurinha ${o.nu}: ${o.n}${o.sub ? ', ' + o.sub : ''}`)}"><defs>${br ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".3" stop-color="#ffb3d1"/><stop offset=".55" stop-color="#a8ecff"/><stop offset=".8" stop-color="#d7ffb0"/><stop offset="1" stop-color="#fff0a6"/></linearGradient>` : ''}${velha ? `<filter id="${id}s"><feColorMatrix type="matrix" values=".45 .5 .12 0 .05 .38 .46 .1 0 .03 .28 .36 .08 0 0 0 0 0 1 0"/></filter>` : ''}<clipPath id="${id}c"><rect x="9" y="9" width="182" height="190" rx="${mao ? 3 : 11}"/></clipPath></defs>
<rect x="1" y="1" width="198" height="278" rx="${mao ? 4 : 15}" fill="${mao ? '#fffef4' : '#fffdf8'}" stroke="${INK}" stroke-width="2"${mao ? ' stroke-dasharray="9 5"' : ''}/>
<g clip-path="url(#${id}c)"><rect x="9" y="9" width="182" height="190" fill="${mao ? '#fff8d8' : fundo}"/>${mao ? `<path d="M14 40L190 22M12 74L188 52M14 108L190 86M12 142L188 120M14 176L190 154M30 198L190 184" stroke="${F[2]}" stroke-width="9" stroke-linecap="round" opacity=".55" fill="none"/>` : estampa(o.pt || 0, br ? `url(#${id})` : f2, br ? 0.85 : velha ? 0.35 : 0.3)}<g${velha ? ` filter="url(#${id}s)"` : ''}>${dentro}</g></g>
<rect x="9" y="9" width="182" height="190" rx="${mao ? 3 : 11}" fill="none" stroke="${INK}" stroke-width="2.4"/>
<g><circle cx="${mi ? 31 : 27}" cy="${mi ? 31 : 27}" r="${mi ? 22 : 16}" fill="#fffdf8" stroke="${INK}" stroke-width="2"/><text x="${mi ? 31 : 27}" y="${mi ? 40 : 33}" font-size="${mi ? 25 : 17}" font-weight="700" text-anchor="middle" font-family="${FT}" fill="${INK}">${esc(o.nu)}</text></g>
${o.p && o.ic && !velha ? `<text x="184" y="38" font-size="25" text-anchor="end">${o.ic}</text>` : ''}
${br && !mi ? `<g transform="translate(100 199)"><rect x="-52" y="-12" width="104" height="21" rx="10.5" fill="${INK}"/><text y="3.6" text-anchor="middle" font-size="13" font-weight="800" font-family="${FN}" fill="#ffd23d">${o.t === 'v' ? 'VOCÊ' : 'BRILHANTE'}</text></g>` : ''}
<text x="100" text-anchor="middle" font-size="${tam}" font-weight="700" font-family="${FT}" fill="${INK}"><tspan x="100" y="${y1}">${esc(nm[0])}</tspan>${nm.length > 1 ? `<tspan x="100" dy="${(tam + 1).toFixed(1)}">${esc(nm[1])}</tspan>` : ''}</text>
${o.sub && !mi ? `<text x="100" y="267" text-anchor="middle" font-size="${o.sub.length > 24 ? 11 : 13.5}" font-weight="700" font-family="${FN}" fill="#5b5570">${esc(o.sub)}</text>` : ''}
${o.as ? `<g transform="rotate(-12 100 150)"><path d="M34 158q10 -34 20 -4q4 14 14 -8q8 -16 12 6q4 14 16 -8q10 -18 14 4q6 18 22 -12q8 -12 34 4M44 172q60 -14 112 -8" fill="none" stroke="#2036a8" stroke-width="4.4" stroke-linecap="round"/></g>` : ''}</svg>`;
};

// letra da cola -> graus. m reta, a a y de -12 a 12, z de cabeça para baixo, w torta de avô
A.grau = c => (c === 'z' ? 176 : c >= 'a' && c <= 'y' ? c.charCodeAt(0) - 109 : 0);
A.letra = g => String.fromCharCode(109 + Math.max(-12, Math.min(12, Math.round(g))));

/* a página (360 x 366): { tit, sub, F, S: [{ o: figurinha, c: letra ou '.', on: acende }], quem } */
A.LARG = 360; A.ALT = 366;
A.lugar = i => [12 + (i % 3) * 116, 44 + Math.floor(i / 3) * 158];
A.pagina = (P, at = '') => {
  const F = P.F;
  return `<svg viewBox="0 0 360 366" class="kp-pg" ${at}><rect x="1" y="1" width="358" height="364" rx="12" fill="${F[0]}" stroke="${INK}" stroke-width="2.5"/><path d="M2 13Q2 2 13 2H347Q358 2 358 13V34H2Z" fill="${F[1]}"/><path d="M2 34H358" stroke="${INK}" stroke-width="2"/>
<text x="14" y="25" font-size="18" font-weight="700" font-family="${FT}" fill="#fff">${esc(P.tit)}</text><text x="346" y="24" font-size="13" font-weight="800" text-anchor="end" font-family="${FN}" fill="#fff" fill-opacity=".88">${esc(P.sub)}</text>
${P.S.map((s, i) => {
    const [x, y] = A.lugar(i), w = 104, h = 146, a = A.grau(s.c), o = s.o;
    const nm = quebra(o.n, 13), vz = `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="8" fill="${s.on ? F[2] : '#ffffff'}" fill-opacity="${s.on ? 0.55 : 0.45}" stroke="${s.falta ? '#c8342b' : F[3]}" stroke-width="${s.on ? 3.5 : 2.2}" stroke-dasharray="6 5"${s.on ? ' class="kp-on"' : ''}/><text x="${x + 52}" y="${y + 68}" font-size="38" font-weight="700" text-anchor="middle" font-family="${FT}" fill="${F[1]}" opacity=".38">${esc(o.nu)}</text><text x="${x + 52}" text-anchor="middle" font-size="12.5" font-weight="700" font-family="${FT}" fill="#4a4458">${nm.map((t, j) => `<tspan x="${x + 52}" y="${y + (nm.length > 1 ? 96 : 102) + j * 14}">${esc(t)}</tspan>`).join('')}</text>`;
    const cola = s.c === '.' ? '' : `<g transform="rotate(${a} ${x + 52} ${y + 73}) translate(${((s.c.charCodeAt(0) * 7 + i * 5) % 5) - 2} ${((s.c.charCodeAt(0) * 3 + i * 7) % 5) - 2})"${s.nova ? ' class="kp-nv"' : ''}>${A.fig(o, `x="${x}" y="${y}" width="${w}" height="${h}" aria-hidden="true"`, 1)}</g>`;
    return `<g class="kp-s" data-s="${s.i}" role="button" tabindex="0" aria-label="${esc(s.c === '.' ? `Falta a ${o.nu}, ${o.n}` : `${o.nu}, ${o.n}`)}">${s.c === '.' ? vz : cola}</g>`;
  }).join('')}</svg>`;
};
// a capa (300 x 400): { y, sede, F, pt, mas: [emoji, nome], dono, velho: anos }
A.capa = (P, at = '') => {
  const F = P.F, id = 'kpc' + (++uid), v = P.velho || 0;
  return `<svg viewBox="0 0 300 400" class="kp-capa" ${at || 'role="img"'} aria-label="${esc(`Capa do álbum da Copa de ${P.y}`)}"><defs><clipPath id="${id}"><rect x="3" y="3" width="294" height="394" rx="14"/></clipPath></defs><g clip-path="url(#${id})"><rect width="300" height="400" fill="${F[1]}"/><g transform="translate(0 30) scale(1.5)">${estampa(P.pt, F[2], 0.34)}</g><path d="M0 268H300V400H0Z" fill="${F[0]}"/><path d="M0 268H300" stroke="${INK}" stroke-width="4"/>
<text x="150" y="62" font-size="52" font-weight="700" text-anchor="middle" font-family="${FT}" fill="#fff" stroke="${INK}" stroke-width="9" stroke-linejoin="round" paint-order="stroke">COPA</text><circle cx="150" cy="170" r="84" fill="#fffdf8" stroke="${INK}" stroke-width="4"/><text x="150" y="208" font-size="108" text-anchor="middle">${P.mas[0]}</text>
<text x="150" y="326" font-size="60" font-weight="700" text-anchor="middle" font-family="${FT}" fill="${F[1]}">${P.y}</text><text x="150" y="350" font-size="16" font-weight="800" text-anchor="middle" font-family="${FN}" fill="${INK}">${esc(P.sede)}</text><text x="150" y="380" font-size="15" font-weight="700" text-anchor="middle" font-family="${FN}" fill="#5b5570">${esc(P.dono ? 'Este álbum é de ' + P.dono : 'Álbum de figurinhas')}</text>
${v >= 15 ? `<rect width="300" height="400" fill="#b98a3e" opacity="${Math.min(0.34, v / 130)}"/><path d="M300 330L240 400H300Z" fill="#000" opacity=".16"/><path d="M0 0L26 0L0 34Z" fill="#f7ecd2"/>` : ''}</g><rect x="3" y="3" width="294" height="394" rx="14" fill="none" stroke="${INK}" stroke-width="5"/><path d="M20 4V396" stroke="#000" stroke-width="3" opacity=".18"/></svg>`;
};
// o pacotinho: a tira de cima sai quando rasga
A.pacote = (P, at = '') => {
  const F = P.F;
  const dente = y => { let s = `M8 ${y}`; for (let i = 0; i < 36; i++) s += `l4 ${i % 2 ? 5 : -5}`; return s; };
  return `<svg viewBox="0 0 160 206" class="kp-pc" ${at || 'aria-hidden="true"'}><g class="cp"><path d="${dente(32)}V198H8Z" fill="${F[1]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M8 186H152V200H8Z" fill="${F[2]}" stroke="${INK}" stroke-width="3"/><path d="M30 34L62 186H84L52 34Z" fill="#fff" opacity=".22"/><circle cx="80" cy="104" r="42" fill="#fffdf8" stroke="${INK}" stroke-width="3"/><text x="80" y="122" font-size="50" text-anchor="middle">${P.mas[0]}</text><text x="80" y="170" font-size="18" font-weight="700" text-anchor="middle" font-family="${FT}" fill="#fff">3 figurinhas</text></g><g class="tp"><path d="M8 6H152V30H8Z" fill="${F[2]}" stroke="${INK}" stroke-width="3"/><path d="M8 18H152" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".5"/></g></svg>`;
};
})();
