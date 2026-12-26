/* BoboLife — O circo (2 de 3): o cartaz, a música da lona e os quatro números (jogos de toque de uns 20 s).
   Tudo aqui é desenho e dedo: quem decide o que acontece na vida é circo.js.
   Os números usam B.m2.session (relógio que para com a tela apagada, saída pelo ✕, tecla Esc) e devolvem 0 a 100, ou null para quem deixou por conta do ensaio. */
'use strict';
(function () {
const B = window.B;
const CX = B.sys.circo = B.sys.circo || {};
const J = CX.J = {};
const esc = s => B.esc(s), R = Math.random, lim = (v, a, b) => Math.max(a, Math.min(b, v)), um = a => a[Math.floor(R() * a.length)];
const calmo = () => !!(B.conforto && B.conforto.calmo && B.conforto.calmo());
const tom = (f, d, t, v, w) => { if (B.som && B.som.tone) B.som.tone(f, d, t, v, w); };
const INK = '#1e1b2e', RUBRO = '#c0302b', AZUL = '#1f2a5a', PAPEL = '#f8e9c8', SOL = '#f2b632';

// a música da lona: uma canção de ninar tocada depressa. Na última noite ela sai devagar
const NOTAS = [[392, 1], [523, 1], [659, 1], [587, 2], [523, 1], [440, 1], [523, 1], [587, 1], [523, 3], [392, 1], [523, 1], [659, 1], [784, 2], [659, 1], [587, 1], [659, 1], [587, 1], [523, 3]];
J.musica = (passo = 0.15, n = NOTAS.length) => { let t = 0; NOTAS.slice(0, n).forEach(([f, d], i) => { tom(f, d * passo * 0.95, 'triangle', 0.05, t); if (i % 3 === 0) tom(f / 4, passo * 0.8, 'square', 0.018, t); t += d * passo; }); return t; };

// O CARTAZ
const SERIFA = "Rockwell,'Roboto Slab',Georgia,'Noto Serif',serif", SECA = "Impact,'Arial Narrow','Roboto Condensed',Arial,sans-serif";
// uma linha do cartaz, esticada até a largura, como tipo de madeira
const linha = (t, y, w, h, o = {}) => {
  const f = o.f || SECA, k = (f === SECA ? 0.5 : 0.6), n = Math.max(1, String(t).length), fs = Math.min(h, w / (n * k)), est = n * k * fs;
  const larg = est > w * 0.8 ? w : est;
  return `<text x="${o.x || 150}" y="${(y + fs * 0.74).toFixed(1)}" text-anchor="middle" font-family="${f}" font-weight="${o.b || 700}" font-size="${fs.toFixed(1)}" textLength="${larg.toFixed(1)}" lengthAdjust="spacingAndGlyphs" fill="${o.c || AZUL}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 0.8}" paint-order="stroke"` : ''}>${esc(t)}</text>`;
};
const alt = (t, w, h, f) => Math.min(h, w / (Math.max(1, String(t).length) * (f === SERIFA ? 0.6 : 0.5))) * 0.8;
const chapeuzinho = (t, h) => (/[ÁÀÂÃÉÊÍÓÔÕÚÇ]/.test(String(t).toUpperCase()) ? h * 0.2 : 0); // o acento da maiúscula pede lugar
const estrela = (x, y, r, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * 0.42 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return `<path d="${d}Z" fill="${c}"/>`; };
const raios = (cx, cy, r) => { let d = ''; for (let i = 0; i < 24; i += 2) { const a = i * Math.PI / 12, b = (i + 1) * Math.PI / 12; d += `M${cx} ${cy}L${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}L${(cx + Math.cos(b) * r).toFixed(1)} ${(cy + Math.sin(b) * r).toFixed(1)}Z`; } return `<path d="${d}" fill="${SOL}"/>`; };
// figuras do meio do cartaz, em volta de 0,0 (uns 90 de largura)
const FIG = {
  lona: () => { let s = ''; const c = ['#c0302b', '#f8e9c8']; for (let i = 0; i < 6; i++) { const a = -48 + i * 16, b = a + 16; s += `<path d="M0 -30L${a} 0V34H${b}V0Z" fill="${c[i % 2]}"/>`; } let bar = 'M-52 0'; for (let i = 0; i < 8; i++) bar += `q6.5 11 13 0`; return `<g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">${s}<path d="M-48 0L0 -30L48 0V34H-48Z" fill="none"/><path d="${bar}Z" fill="${SOL}"/><path d="M-11 34Q-9 12 0 8Q9 12 11 34Z" fill="${INK}"/><path d="M0 -30V-46" fill="none"/><path d="M0 -46L17 -41L0 -36Z" fill="${AZUL}"/></g>`; },
  pa: () => `<g stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"><path d="M-22 -4C-52 -12 -52 -40 -28 -38C-34 -22 -26 -14 -22 -4ZM22 -4C52 -12 52 -40 28 -38C34 -22 26 -14 22 -4Z" fill="${RUBRO}"/><circle cy="2" r="28" fill="#fff6e4"/><path d="M-15 -24L-4 -52L18 -21Z" fill="${AZUL}"/><circle cx="-4" cy="-53" r="5" fill="${SOL}"/><path d="M-15 -5v-9M13 -5v-9" stroke-width="4" stroke-linecap="round"/><path d="M-19 11Q0 34 19 11Q0 21 -19 11Z" fill="${RUBRO}"/><circle cy="4" r="7.4" fill="${RUBRO}"/></g><path d="M-30 34l14 -7l16 7l16 -7l14 7l-6 11h-48z" fill="${SOL}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,
  ma: () => `<g stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"><circle cy="4" r="12" fill="#f0c29b"/><path d="M-16 46Q-16 18 0 18Q16 18 16 46Z" fill="${AZUL}"/><path d="M-14 27L-34 14M14 27L34 14" stroke-width="7" stroke-linecap="round"/><path d="M-12 1Q0 -14 12 1Q0 -4 -12 1Z" fill="${INK}"/></g><path d="M-34 8Q0 -78 34 8" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2 4"/><g stroke="${INK}" stroke-width="1.6"><circle cx="-29" cy="-10" r="7" fill="${RUBRO}"/><circle cx="-15" cy="-30" r="7" fill="${SOL}"/><circle cx="4" cy="-38" r="7" fill="#1d8f87"/><circle cx="22" cy="-24" r="7" fill="${RUBRO}"/><circle cx="33" cy="-3" r="7" fill="${SOL}"/></g>`,
  tr: () => `<g fill="none" stroke="${INK}" stroke-width="1.6"><path d="M-32 -54L-10 -22M-14 -54L8 -28"/></g><path d="M-14 -20L12 -30" stroke="${RUBRO}" stroke-width="5" stroke-linecap="round"/><g stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M-8 -21L4 -4M8 -27L14 -8" stroke-width="6"/><circle cx="1" cy="-8" r="8" fill="#f0c29b"/><path d="M4 -6Q22 -6 26 10L14 18Q6 8 4 -6Z" fill="${RUBRO}"/><path d="M24 12L44 22M17 17L34 36" stroke-width="7"/></g><g stroke="${AZUL}" stroke-width="1.4" fill="none"><path d="M-44 44Q0 30 48 44M-36 42l8 -4M-20 38l8 -3M0 37h8M20 38l8 3"/></g>`,
  mg: () => `<g stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"><path d="M-13 -2C-24 -40 -14 -52 -8 -46C-3 -38 -3 -18 -3 -2ZM9 -2C6 -34 16 -52 22 -46C26 -38 18 -14 17 -2Z" fill="#fff6e4"/><path d="M-26 0L-19 40Q0 47 19 40L26 0Z" fill="${INK}"/><path d="M-24.4 9L-22.6 19Q0 26 22.6 19L24.4 9Q0 17 -24.4 9Z" fill="${RUBRO}"/><ellipse rx="37" ry="8" fill="${INK}"/><ellipse cy="-1" rx="25" ry="4.6" fill="#3a3554"/></g>${estrela(-38, -24, 7, RUBRO)}${estrela(40, -26, 5, AZUL)}${estrela(37, 22, 6, RUBRO)}`,
  cao: () => `<g stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"><path d="M-22 40Q-28 8 -6 4Q22 8 24 40Z" fill="#c98d4f"/><path d="M22 32Q42 26 36 8" fill="none" stroke-width="6" stroke-linecap="round"/><path d="M-26 -22Q-24 -40 -4 -38Q18 -38 16 -14Q14 6 -6 6Q-28 4 -26 -22Z" fill="#dba266"/><path d="M-24 -28Q-40 -30 -37 -8Q-28 -6 -22 -20ZM12 -32Q30 -34 26 -10Q18 -8 14 -20Z" fill="#8a5a30"/><circle cx="-13" cy="-19" r="2.4" fill="${INK}"/><circle cx="4" cy="-19" r="2.4" fill="${INK}"/><path d="M-10 -9h11l-5.5 6z" fill="${INK}"/></g>`
};
J.fig = (k, x = 0, y = 0, z = 1) => `<g transform="translate(${x} ${y}) scale(${z})">${(FIG[k] || FIG.lona)()}</g>`;

/* d = { nm, lema, cid, ano, dona, fig, av (retrato no lugar da figura), L: [{ t, s 0..100, me, fora, mor, par, sub }], sempre: 'nomes', rod, so (última noite: um nome só) } */
J.cartaz = d => {
  const W = 300, M = 20, w = W - 2 * M; let y = 24, s = '';
  s += linha((d.cid || '').toUpperCase() + ' · ' + d.ano, y, 170, 11, { f: SERIFA, c: INK }); y += 15;
  // o nome do circo, em até duas linhas
  const P = String(d.nm).toUpperCase().split(' '); let a = P[0], b = P.slice(1).join(' '); if (P.length > 2 && /^(GRAN|GRANDE|CIRCO)$/.test(P[0]) && P[1] === 'CIRCO') { a = P[0] + ' CIRCO'; b = P.slice(2).join(' '); }
  if (d.so) { s += linha(P.join(' '), y, w * 0.8, 18, { c: AZUL }); y += 24; }
  else { s += linha(a, y, w * 0.52, 21, { f: SERIFA, c: AZUL, b: 900 }); const h = alt(b, w, 58); y += alt(a, w * 0.52, 21, SERIFA) + 6 + chapeuzinho(b, h); s += linha(b, y, w, 58, { c: RUBRO, s: PAPEL, sw: 0 }); y += h + 6; }
  s += linha(d.so ? 'ÚLTIMA NOITE' : d.lema, y, w * 0.9, 11, { f: SERIFA, c: INK, b: 400 }); y += 17;
  // o medalhão
  const ry = d.so ? 62 : 50, cy = y + ry; s += `<clipPath id="cxM${d.id || ''}"><circle cx="150" cy="${cy}" r="${ry}"/></clipPath><circle cx="150" cy="${cy}" r="${ry}" fill="#fbf3dd"/><g clip-path="url(#cxM${d.id || ''})">${raios(150, cy, ry + 4)}${d.av ? d.av.replace(/^<svg[^>]*>/, `<svg x="${150 - ry * 0.86}" y="${cy - ry * 0.76}" width="${ry * 1.72}" height="${ry * 1.72}" viewBox="0 0 100 100">`) : ''}</g>${d.av ? '' : J.fig(d.fig, 150, cy + 2, ry / 58)}<circle cx="150" cy="${cy}" r="${ry}" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="150" cy="${cy}" r="${ry - 4}" fill="none" stroke="${INK}" stroke-width=".8"/>`;
  s += estrela(M + 14, cy - 16, 9, RUBRO) + estrela(W - M - 14, cy - 16, 9, RUBRO) + estrela(M + 26, cy + 18, 6, AZUL) + estrela(W - M - 26, cy + 18, 6, AZUL); y = cy + ry + 9;
  if (d.dona) { s += linha(d.dona, y, w * 0.8, 12, { f: SERIFA, c: INK, b: 400 }); y += 17; }
  // os nomes
  d.L.forEach((q, i) => {
    const h = d.so ? 60 : 8 + 0.36 * q.s, lw = d.so ? w : w * lim(0.34 + q.s / 100 * 0.7, 0.34, 1), t = String(q.t).toUpperCase(), al = alt(t, lw, h); y += chapeuzinho(t, al) * 0.9;
    if (q.me && !d.so) s += `<path d="M${150 - lw / 2 - 5} ${y + al * 0.12}L${150 + lw / 2 + 4} ${y - 1}L${150 + lw / 2 + 6} ${y + al * 0.96}L${150 - lw / 2 - 3} ${y + al + 2}Z" fill="#ffd75e" opacity=".85"/>`;
    s += linha(t, y, lw, h, { c: q.me ? RUBRO : i % 2 ? AZUL : INK });
    if (q.fora) s += `<g transform="rotate(${i % 2 ? -1.6 : 1.3} 150 ${y + al / 2})"><rect x="${150 - lw / 2 - 7}" y="${y - 2.5}" width="${lw + 14}" height="${al + 5}" fill="#efe0b9" stroke="#cdb88a" stroke-width=".8"/><path d="M${150 - lw / 2 - 7} ${y + al + 2.5}l9 -7v7z" fill="#dcc894"/></g>`;
    if (q.mor) s += estrela(150 - lw / 2 - 9, y + al / 2, 4, INK) + estrela(150 + lw / 2 + 9, y + al / 2, 4, INK);
    y += al + 3.5;
    if (q.sub) { s += linha(q.sub, y, Math.max(120, w * 0.66), 9.2, { f: SERIFA, c: INK, b: 400 }); y += 10.5; }
    y += 3.5;
  });
  if (d.sempre) { y += 2; s += `<path d="M${M + 40} ${y}H${W - M - 40}" stroke="${INK}" stroke-width=".8"/>`; y += 5; s += linha(d.sempre, y, w * 0.92, 9.4, { f: SERIFA, c: INK, b: 400 }); y += 13; }
  y += 3; s += `<rect x="${M}" y="${y}" width="${w}" height="19" fill="${AZUL}"/>` + linha(d.rod, y + 5, w - 16, 11, { f: SERIFA, c: PAPEL }); y += 19 + 18;
  const H = Math.round(y);
  let bd = ''; for (let i = 0; i < 2; i++) bd += `<rect x="${7 + i * 4}" y="${7 + i * 4}" width="${W - 14 - i * 8}" height="${H - 14 - i * 8}" fill="none" stroke="${i ? INK : RUBRO}" stroke-width="${i ? 0.9 : 3}"/>`;
  return { H, svg: `<svg xmlns="http://www.w3.org/2000/svg" class="cx-cart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.fala || d.nm)}"><rect width="${W}" height="${H}" fill="${PAPEL}"/><path d="M0 ${H * 0.5}H${W}M150 0V${H}" stroke="#e6d3a4" stroke-width="1"/>${bd}${s}<circle cx="12" cy="12" r="2.6" fill="#8b8577"/><circle cx="${W - 12}" cy="12" r="2.6" fill="#8b8577"/></svg>` };
};
// vira imagem para guardar ou mandar
J.png = (c, z = 4) => new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(new Blob([c.svg.replace(/<svg xmlns/, `<svg width="${300 * z}" height="${c.H * z}" xmlns`)], { type: 'image/svg+xml;charset=utf-8' })); im.onload = () => { try { const k = document.createElement('canvas'); k.width = 300 * z; k.height = c.H * z; k.getContext('2d').drawImage(im, 0, 0, k.width, k.height); URL.revokeObjectURL(u); B.assina(k).toBlob(b => (b ? ok(b) : no(new Error('sem imagem'))), 'image/png'); } catch (e) { no(e); } }; im.onerror = no; im.src = u; });

// CSS
if (B.css) B.css(`
.cx-top{text-align:center;padding:6px 8px 2px}
.cx-cart{display:block;width:min(100%,336px);height:auto;margin:4px auto 10px;transform:rotate(-.7deg);filter:drop-shadow(0 5px 8px rgba(30,27,46,.32))}
.cx-abre{display:block;width:min(68%,250px);margin:0 auto;padding:0;background:none;border:0}
.cx-leg{font-weight:700;font-size:15px;line-height:1.35;color:var(--tx2);margin:0 10px 10px;text-wrap:balance}
.cx-fio{list-style:none;margin:0;padding:0 4px}
.cx-fio li{position:relative;padding:0 0 12px 20px;border-left:2px dashed var(--line);margin-left:6px;line-height:1.4}
.cx-fio li::before{content:'';position:absolute;left:-7px;top:5px;width:10px;height:10px;border-radius:50%;background:var(--tom);border:2px solid var(--card)}
.cx-fio li b{display:block;font-family:var(--f-t);font-size:14px;color:var(--tx2)}
.cx-res b{font-family:var(--f-t)}
.cx-res p{margin:0 0 10px}
.cx-pal{position:relative;aspect-ratio:6/5;width:100%;max-height:47vh;border:3px solid var(--ink);border-radius:16px;overflow:hidden;margin:2px 0 8px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;background:#3b2346}
.cx-pal svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.cx-dica{font-weight:700;font-size:15px;line-height:1.3;min-height:3.95em;margin:0 0 6px;padding:0 38px;display:flex;align-items:center;justify-content:center;text-wrap:balance}
.cx-pal .m2-fb{top:9%;font-size:22px;color:#fff6dd;text-shadow:0 2px 0 #1e1b2e,0 0 6px #1e1b2e,0 0 6px #1e1b2e}.cx-pal .m2-fb.good{color:#ffe08a}.cx-pal .m2-fb.bad{color:#ffc4ba}
.cx-g .btn.big{width:100%;min-height:60px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.cx-g .btn.big.on{transform:translateY(3px)}
.cx-dois{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cx-g .cx-auto{display:block;margin:10px auto 0;min-height:44px;padding:6px 12px;font:700 14px var(--f-b);color:var(--tx2);text-decoration:underline;background:none;border:0}
.cx-pts{display:flex;justify-content:center;gap:7px;margin:0 0 8px}
.cx-pts i{width:13px;height:13px;border-radius:50%;border:2px solid var(--tx2);background:transparent}
.cx-pts i.a{background:var(--good);border-color:var(--good)}.cx-pts i.b{background:var(--sun);border-color:var(--sun)}.cx-pts i.c{background:var(--bad);border-color:var(--bad)}
.cx-num{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0 0}
.cx-fim p{font-size:17px;line-height:1.45;margin:0 0 14px;animation:cx-vem .9s both;animation-delay:calc(var(--i)*1.5s)}
.cx-fim{padding:4px 10px 8px}
@keyframes cx-vem{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.cx-fim p{animation:none}.cx-cart{transform:none}}
`);

// OS NÚMEROS
const fundo = (extra = '') => { let f = ''; for (let i = 0; i < 12; i++) f += `<path d="M180 -40L${i * 34 - 24} 170H${i * 34 + 10}Z" fill="${i % 2 ? '#7a2436' : '#94303c'}"/>`; let l = ''; for (let i = 0; i < 12; i++) l += `<circle cx="${15 + i * 30}" cy="${26 + Math.sin(i / 11 * Math.PI) * 16}" r="3.4" fill="#ffd98a"/>`; return `<rect width="360" height="300" fill="#5b1d33"/>${f}<path d="M0 26Q180 62 360 26" fill="none" stroke="#3b1426" stroke-width="1.5"/>${l}<path d="M0 170H360V300H0Z" fill="#2c1a38"/><ellipse cx="180" cy="236" rx="190" ry="62" fill="#d9a55b"/><ellipse cx="180" cy="232" rx="178" ry="54" fill="#eabd76"/>${extra}`; };
const moldura = (dica, corpo, botoes) => `<div class="cx-g"><div class="cx-dica" aria-live="polite"><span>${dica}</span></div><div class="cx-pal"><svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${corpo}</svg><div class="m2-fb"></div></div>${botoes}<button class="cx-auto" type="button">Deixar por conta do ensaio</button></div>`;
const abre = (nome, monta) => (B.m2 && B.m2.session ? B.m2.session(nome, { fallback: null, max: 90000 }, S => { monta(S); const a = S.q('.cx-auto'); if (a) a.onclick = S.guard(() => { B.sfx('tap'); S.end(null); }); }) : Promise.resolve(null));
const pontos = (S, L, n) => { const e = S.q('.cx-pts'); if (e) e.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${L[i] == null ? '' : L[i] >= 85 ? 'a' : L[i] >= 40 ? 'b' : 'c'}"></i>`).join(''); };
const media = L => (L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : 0);

// PALHAÇO: a graça é a pausa. Segura até a plateia inteira estar na ponta da cadeira; solta a torta
const PIADAS = ['A torta está na sua mão. O público já viu. Quem vai levar, não.', 'Tem uma cadeira. A cadeira não é uma cadeira. Só você sabe.', 'O balde balarga em cima da porta. Alguém vai entrar.', 'Você achou a ponta da corda e perguntou para onde ela vai.', 'Você tem uma flor. A flor tem água. Falta alguém cheirar.', 'O tapete tem uma casca de banana. A banana é você quem está comendo.', 'Você vai contar um segredo no microfone. Está desligado. Ainda.', 'A bola está cheia demais, e o alfinete está na lapela.'];
J.pa = o => abre('cxpa', S => {
  const N = 5, P = B.shuffle(PIADAS.slice()).slice(0, N), LE = B.shuffle([1500, 2200, 1150, 2700, 1800]), notas = []; let i = 0, seg = false, t0 = 0, T = 0, J0 = 0, livre = true, solta = false, foi = 0;
  const cab = []; for (let k = 0; k < 9; k++) cab.push([22 + k * 39.5, 282 + (k % 2) * 7, um(['#241733', '#31203f', '#1b1230'])]);
  S.render(moldura('Segure o botão. Solte quando <b>todo mundo</b> estiver na ponta da cadeira.', fundo(`<g id="cxPal">${`<g transform="translate(150 178)">${FIG.pa()}</g>`}</g><g id="cxTor" transform="translate(196 190)"><ellipse rx="19" ry="6" fill="#caa06a" stroke="${INK}" stroke-width="1.6"/><path d="M-15 -2Q-12 -18 0 -17Q12 -18 15 -2Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.6"/><circle cy="-18" r="3.6" fill="${RUBRO}"/></g><g id="cxAlvo" transform="translate(292 180)"><g stroke="${INK}" stroke-width="1.8"><path d="M-22 44Q-22 12 0 12Q22 12 22 44Z" fill="#1d8f87"/><circle r="17" fill="#f0c29b"/><path d="M-17 -4Q-15 -22 0 -21Q15 -22 17 -4Q0 -12 -17 -4Z" fill="${INK}"/><circle cx="-6" cy="0" r="1.8" fill="${INK}"/><circle cx="4" cy="0" r="1.8" fill="${INK}"/><path d="M-6 8h9" fill="none" stroke-linecap="round"/></g><g id="cxSpl"></g></g>${cab.map((c, k) => `<g class="cxc" data-k="${k}" transform="translate(${c[0]} ${c[1]})"><path d="M-22 34Q-20 6 0 6Q20 6 22 34Z" fill="${c[2]}"/><circle cy="-6" r="13" fill="${c[2]}"/></g>`).join('')}`), '<div class="cx-pts"></div><button class="btn primary big cx-b" type="button">Segurar a pausa</button>'));
  const dica = S.q('.cx-dica span'), fb = S.q('.m2-fb'), b = S.q('.cx-b'), C = S.qa('.cxc'), tor = S.q('#cxTor'), spl = S.q('#cxSpl'), alvo = S.q('#cxAlvo'); pontos(S, notas, N);
  const cabe = f => C.forEach((e, k) => { const c = cab[k], sobe = f[k] || 0; e.setAttribute('transform', `translate(${c[0]} ${(c[1] - sobe * 26).toFixed(1)}) scale(${(1 + sobe * 0.12).toFixed(3)})`); });
  let ordem = [];
  const janela = () => 620 - i * 45; // o tempo em que todo mundo está pendurado
  const nova = () => { if (i >= N) return fim(); T = LE[i]; ordem = B.shuffle(C.map((_, k) => k)); dica.textContent = P[i]; fb.textContent = ''; spl.innerHTML = ''; tor.setAttribute('transform', 'translate(196 190)'); alvo.setAttribute('transform', 'translate(292 180)'); cabe([]); b.textContent = 'Segurar a pausa'; b.classList.remove('on'); livre = true; seg = false; solta = false; J0 = janela(); };
  const larga = () => {
    if (!seg) return; seg = false; livre = false; foi = S.clock(); const t = foi - t0, n = Math.min(9, Math.floor(t / T * 9)); let v, m, c;
    if (t < T * 0.94) { v = Math.round(n / 9 * 55); m = n < 3 ? 'Cedo. Riu um, e era parente' : n < 6 ? 'Cedo. Metade nem tinha visto a torta' : 'Quase. Faltou um respirar'; c = 'bad'; }
    else if (t <= T + J0) { v = 100; m = um(['Na hora!', 'A lona tremeu!', 'Agora sim!', 'Riu até o bilheteiro!']); c = 'good'; }
    else { v = Math.round(lim(62 - (t - T - J0) / 18, 12, 62)); m = um(['Tarde. Alguém tossiu', 'Tarde. Um senhor foi ao banheiro', 'Tarde. A torta azedou']); c = v > 40 ? '' : 'bad'; }
    notas.push(v); pontos(S, notas, N); S.pop(fb, m, c); b.classList.remove('on'); b.textContent = '…';
    tom(v === 100 ? 180 : 130, 0.18, 'square', 0.05); if (v === 100) [523, 659, 784].forEach((f, k) => tom(f, 0.12, 'triangle', 0.05, 0.12 + k * 0.07));
    const de = S.clock(); S.loop(() => { const p = lim((S.clock() - de) / 260, 0, 1); tor.setAttribute('transform', `translate(${196 + 92 * p} ${190 - Math.sin(p * Math.PI) * 34 - 10 * p}) rotate(${p * 70})`); if (p >= 1) { S.stopLoop(); tor.setAttribute('transform', 'translate(-99 -99)'); spl.innerHTML = `<path d="M-19 -3q-9 -12 4 -14q5 -9 14 -3q13 -5 13 7q9 9 -3 14q-3 11 -13 6q-15 3 -15 -10z" fill="#fffaf0" stroke="${INK}" stroke-width="1.6"/><circle cx="-5" cy="-2" r="2" fill="${INK}"/><circle cx="6" cy="-2" r="2" fill="${INK}"/>`; alvo.setAttribute('transform', 'translate(296 182) rotate(5)'); const q = v === 100 ? 1 : v / 140, ini = S.clock(); if (!calmo()) S.loop(() => { const z = S.clock() - ini; if (z > 800) { S.stopLoop(); return; } cabe(cab.map((_, k) => Math.abs(Math.sin(z / 70 + k)) * q * 0.7)); }); } });
    i++; S.after(1500, nova);
  };
  const pega = () => { if (!livre || seg) return; seg = true; solta = false; t0 = S.clock(); b.classList.add('on'); b.textContent = 'Segura…'; tom(220, 0.05, 'sine', 0.03);
    S.loop(() => { if (!seg) return; const t = S.clock() - t0, f = []; for (let k = 0; k < 9; k++) { const ini = T * (k / 9), z = ordem[k]; let v = lim((t - ini) / (T / 9), 0, 1); if (t > T + J0) v = lim(1 - (t - T - J0 - k * 130) / 260, 0, 1); f[z] = v; } cabe(f); if (!calmo()) tor.setAttribute('transform', `translate(196 190) rotate(${(Math.sin(t / 40) * lim(t / T, 0, 1) * 5).toFixed(1)})`); if (t > T + J0 + 2200) larga(); }); };
  // segurar e soltar; quem prefere tocar: um toque começa, outro solta
  S.listen(b, 'pointerdown', e => { if (e.cancelable) e.preventDefault(); if (seg && solta) return larga(); pega(); }); S.listen(b, 'contextmenu', e => e.preventDefault());
  S.listen(window, 'pointerup', () => { if (!seg) return; if (S.clock() - t0 < 230) { solta = true; b.textContent = 'Toque para soltar'; return; } if (!solta) larga(); }); S.listen(window, 'pointercancel', () => { if (seg && !solta) larga(); });
  S.onKey = e => { if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) { if (seg) larga(); else { pega(); solta = true; } } return true; } return false; };
  const fim = () => { const v = media(notas); S.end(v); };
  nova(); dica.innerHTML = 'Segure o botão. Solte quando <b>todo mundo</b> estiver na ponta da cadeira.';
});

// MALABARES: um toque de cada lado, na hora em que a coisa chega na mão
const COISAS = { bola: `<circle r="13" fill="${RUBRO}"/><path d="M-9 -8Q0 -2 9 -8" fill="none"/>`, bola2: `<circle r="13" fill="${SOL}"/><path d="M-9 8Q0 2 9 8" fill="none"/>`, chinelo: '<path d="M-7 -16Q8 -20 9 -4Q7 4 9 12Q6 20 -3 17Q-10 12 -7 2Q-12 -8 -7 -16Z" fill="#4aa3df"/><path d="M-6 2L1 -9L8 1" fill="none" stroke-width="3"/>', abacaxi: '<ellipse cy="5" rx="11" ry="13" fill="#f0b93a"/><path d="M-9 -2L8 12M9 -2L-8 12" fill="none"/><path d="M-9 -6L-7 -20L-2 -9L1 -23L4 -9L10 -18L8 -6Z" fill="#3f9a4c"/>', bule: '<path d="M-10 -6Q-14 12 0 13Q14 12 10 -6Z" fill="#e8eef5"/><path d="M10 0L19 -7M-10 -2Q-20 0 -11 8" fill="none" stroke-width="3"/><path d="M-10 -6Q0 -14 10 -6Z" fill="#b9c6d6"/><circle cy="-12" r="2.6" fill="#b9c6d6"/>', peixe: '<path d="M-14 0Q0 -14 12 0Q0 14 -14 0Z" fill="#7fc3c9"/><path d="M11 0L20 -8V8Z" fill="#5aa6ad"/><circle cx="-7" cy="-2" r="1.8"/>' };
J.ma = o => abre('cxma', S => {
  const DUR = 20000, F0 = 1650, bom = (o && o.sk) || 0, max = bom > 62 ? 4 : 3, JAN = 235, HX = [92, 268], HY = 214; let ob = [], pego = 0, caiu = 0, seq = 0, melhor = 0, parou = false, t0 = 0, ini = false;
  const extra = B.shuffle(['chinelo', 'abacaxi', 'bule', 'peixe']);
  S.render(moldura('Toque no lado em que a coisa vai cair, <b>quando ela chegar na mão</b>.', fundo(`<g transform="translate(180 214)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M-26 62Q-26 -6 0 -6Q26 -6 26 62Z" fill="${AZUL}"/><circle cy="-24" r="19" fill="#f0c29b"/><path d="M-19 -29Q0 -52 19 -29Q0 -36 -19 -29Z" fill="${INK}"/><circle cx="-6" cy="-24" r="2" fill="${INK}"/><circle cx="6" cy="-24" r="2" fill="${INK}"/><path id="cxB" d="M-5 -13Q0 -9 5 -13" fill="none" stroke-linecap="round"/><path d="M-22 6L-80 8M22 6L80 8" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M-22 6L-80 8M22 6L80 8" stroke="${AZUL}" stroke-width="11" stroke-linecap="round"/></g>${HX.map((x, k) => `<g class="cxm" data-k="${k}" transform="translate(${x} ${HY + 8})"><circle class="ar" r="25" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="4 5" opacity=".8"/><path d="M-13 0Q0 13 13 0" fill="#f0c29b" stroke="${INK}" stroke-width="2.4"/></g>`).join('')}<g id="cxO"></g>`), '<div class="cx-dois"><button class="btn primary big" data-l="0" type="button">Esquerda</button><button class="btn primary big" data-l="1" type="button">Direita</button></div>'));
  const G = S.q('#cxO'), fb = S.q('.m2-fb'), dica = S.q('.cx-dica span'), M = S.qa('.cxm .ar'), bt = S.qa('.cx-dois .btn');
  const poe = (k, lado, quando) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.setAttribute('stroke', INK); e.setAttribute('stroke-width', '2'); e.setAttribute('stroke-linejoin', 'round'); e.innerHTML = COISAS[k]; G.appendChild(e); ob.push({ k, e, de: lado, t: quando, F: F0, st: 'ar', g: um([-1, 1]) }); };
  const F = t => F0 - 330 * lim(t / DUR, 0, 1);
  // as chegadas ficam espalhadas por igual: cada coisa nova entra no maior vão
  const entra = (k, t) => { const n = ob.length + 1, per = F(t); const ch = ob.filter(q => q.st === 'ar').map(q => q.t + q.F).sort((a, b) => a - b); let q = t + per; if (ch.length) { const u = ch[ch.length - 1]; q = Math.max(q, u + per / n); } poe(k, um([0, 1]), q - per); ob[ob.length - 1].F = per; };
  const come = () => { ini = true; t0 = S.clock(); entra('bola', 0); entra('bola2', 0);
    S.after(5200, () => { entra(extra[0], S.clock() - t0); dica.textContent = { chinelo: 'Jogaram um chinelo. Entra no número.', abacaxi: 'Jogaram um abacaxi. Entra no número.', bule: 'Jogaram um bule. Entra no número.', peixe: 'Jogaram um peixe. Ninguém pergunta. Entra no número.' }[extra[0]]; }); if (max > 3) S.after(11500, () => { entra(extra[1], S.clock() - t0); dica.textContent = 'Jogaram mais uma coisa. A culpa é sua, você sorriu.'; });
    S.loop(() => { const t = S.clock() - t0; if (t >= DUR) return fim(); const perto = [0, 0];
      ob.forEach(q => { const p = (t - q.t) / q.F; if (q.st === 'ar') { const x0 = HX[q.de], x1 = HX[1 - q.de]; const x = x0 + (x1 - x0) * lim(p, -0.2, 1.3), y = HY - Math.sin(lim(p, 0, 1) * Math.PI) * 168 + (p > 1 ? (p - 1) * q.F * 0.22 : 0); q.e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${calmo() ? 0 : (p * 360 * q.g).toFixed(0)})`); q.e.setAttribute('opacity', p < 0 ? 0 : 1); const d = q.t + q.F - t; if (d < JAN && d > -JAN) perto[1 - q.de] = 1; if (d < -JAN) { q.st = 'chao'; q.c = t; q.x = x; caiu++; seq = 0; tom(110, 0.16, 'square', 0.04); S.pop(fb, { bola: 'Caiu!', bola2: 'Caiu!', chinelo: 'Pá!', abacaxi: 'Suco!', bule: 'Era o bule bom!', peixe: 'Escorregou!' }[q.k], 'bad'); } }
        else { q.e.setAttribute('transform', `translate(${q.x.toFixed(1)} 268) rotate(${90 * q.g})`); if (t - q.c > 850) { const ch = ob.filter(z => z.st === 'ar').map(z => z.t + z.F); let c = t + F(t); const vao = F(t) / ob.length * 0.8; for (let z = 0; z < 6 && ch.some(v => Math.abs(v - c) < vao); z++) c += vao; q.st = 'ar'; q.de = um([0, 1]); q.F = F(t); q.t = c - q.F; } } });
      M.forEach((e, k) => { e.setAttribute('stroke', perto[k] ? '#ffe08a' : '#fff'); e.setAttribute('stroke-width', perto[k] ? 6 : 2.5); }); }); };
  const pega = l => { if (!ini || parou) return; const t = S.clock() - t0; let q = null, m = JAN; ob.forEach(z => { if (z.st !== 'ar' || 1 - z.de !== l) return; const d = Math.abs(z.t + z.F - t); if (d < m) { m = d; q = z; } }); bt[l].classList.add('on'); S.after(90, () => bt[l].classList.remove('on')); if (!q) return; pego++; seq++; melhor = Math.max(melhor, seq); q.de = l; const f = F(t); q.t = t - Math.max(-60, Math.min(60, t - (q.t + q.F))) * 0.5; q.F = f; tom([392, 440, 523, 587, 659, 784][seq % 6], 0.07, 'triangle', 0.045); if (seq && seq % 8 === 0) S.pop(fb, um(['Olha só!', 'Sem olhar!', seq + ' seguidas!']), 'good'); };
  bt.forEach((b, k) => { S.listen(b, 'pointerdown', e => { if (e.cancelable) e.preventDefault(); pega(k); }); S.listen(b, 'contextmenu', e => e.preventDefault()); });
  const pal = S.q('.cx-pal'); S.listen(pal, 'pointerdown', e => { if (e.cancelable) e.preventDefault(); const r = pal.getBoundingClientRect(); pega(e.clientX - r.left < r.width / 2 ? 0 : 1); });
  S.onKey = e => { const k = { ArrowLeft: 0, a: 0, A: 0, ArrowRight: 1, d: 1, D: 1 }[e.key]; if (k == null) return false; if (!e.repeat) pega(k); return true; };
  const fim = () => { if (parou) return; parou = true; S.stopLoop(); const v = Math.round(lim(100 * pego / Math.max(1, pego + caiu * 2.2), 0, 100)); S.pop(fb, caiu ? (caiu === 1 ? 'Só uma no chão!' : `${pego} no ar, ${caiu} no chão`) : 'Nada no chão!', caiu > 5 ? '' : 'good'); S.after(1100, () => S.end(v)); };
  S.countdown(fb, come);
});

// TRAPÉZIO: soltar a barra quando ela está no ponto mais alto, na direção de quem espera
J.tr = o => abre('cxtr', S => {
  const N = 5, notas = [], PX = 112, PY = 18, LG = 128, QX = 270; let i = 0, t0 = 0, est = 'bal', per = 2100, foi = 0, de = null, v = 0;
  const nm = (o && o.mestre) || 'A outra pessoa';
  const corpo = (c, braco) => `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M-5 0L-3 ${braco}M5 0L3 ${braco}" stroke-width="5" stroke="${INK}"/><circle cy="${braco + 2}" r="9" fill="#f0c29b"/><path d="M-8 ${braco + 11}Q0 ${braco + 7} 8 ${braco + 11}L6 ${braco + 36}H-6Z" fill="${c}"/><path d="M-4 ${braco + 36}L-8 ${braco + 60}M4 ${braco + 36}L2 ${braco + 62}" stroke-width="6"/></g>`;
  S.render(moldura('Toque para soltar quando a barra estiver <b>no ponto mais alto, à direita</b>.', fundo(`<path d="M20 262Q180 286 340 262" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/><path d="M20 262L40 292M70 270L88 296M130 274L140 298M190 275V298M250 272L240 298M310 266L292 294M50 292Q180 306 310 292" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/><g id="cxT1"><path d="M-11 0V${LG}M11 0V${LG}" stroke="#ead9b8" stroke-width="2"/><path d="M-16 ${LG}H16" stroke="${SOL}" stroke-width="5" stroke-linecap="round"/><g id="cxEu" transform="translate(0 ${LG})">${corpo(RUBRO, 18)}</g></g><g id="cxT2"><path d="M-11 0V96M11 0V96" stroke="#ead9b8" stroke-width="2"/><path d="M-16 96H16" stroke="${SOL}" stroke-width="5" stroke-linecap="round"/><g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M-5 97Q-2 86 0 97M-5 98L-6 118H6L5 98" stroke-width="5" fill="${AZUL}"/><path d="M-7 116H7L6 138H-6Z" fill="${AZUL}"/><circle cy="146" r="9" fill="#d99f74"/><path id="cxBr" d="M-6 138L-12 164M6 138L4 166" stroke-width="5" fill="none"/></g></g><g id="cxVo" opacity="0">${corpo(RUBRO, 14)}</g>`), '<div class="cx-pts"></div><button class="btn primary big cx-b" type="button">Soltar a barra</button>'));
  const dica = S.q('.cx-dica span'), fb = S.q('.m2-fb'), b = S.q('.cx-b'), T1 = S.q('#cxT1'), T2 = S.q('#cxT2'), eu = S.q('#cxEu'), vo = S.q('#cxVo'); pontos(S, notas, N);
  const A = 46, ang = t => -A * Math.cos(t / per * 2 * Math.PI); // começa atrás; na metade do período está no alto, à direita
  const mao = () => { const a = 12 * Math.sin(S.clock() / 900); return a; };
  const passo = () => { const agora = S.clock(), a2 = mao(); T2.setAttribute('transform', `translate(${QX} -8) rotate(${a2.toFixed(1)})`);
    if (est === 'bal') { const a = ang(agora - t0); T1.setAttribute('transform', `translate(${PX} ${PY}) rotate(${(-a).toFixed(2)})`); }
    else if (est === 'voo') { const p = lim((agora - foi) / 620, 0, 1), r2 = a2 * Math.PI / 180, X1 = v >= 40 ? QX - Math.sin(r2) * 170 - 4 : de.x + (v < 0 ? 40 : 78), Y1 = v >= 40 ? Math.cos(r2) * 170 - 22 : 236, sobe = v >= 40 ? 44 : 20; const x = de.x + (X1 - de.x) * p, y = de.y + (Y1 - de.y) * p - Math.sin(p * Math.PI) * sobe; vo.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(calmo() ? 0 : (v >= 85 ? -360 : v >= 40 ? -20 : 200) * p + de.a * (1 - p)).toFixed(0)} 0 30)`); T1.setAttribute('transform', `translate(${PX} ${PY}) rotate(${(-ang(agora - t0)).toFixed(2)})`); if (p >= 1) chega(); }
    else if (est === 'mao') { const r2 = a2 * Math.PI / 180; vo.setAttribute('transform', `translate(${(QX - Math.sin(r2) * 170 - 4).toFixed(1)} ${(Math.cos(r2) * 170 - 22).toFixed(1)}) rotate(${a2.toFixed(1)})`); }
    else if (est === 'rede') { const z = agora - foi; vo.setAttribute('transform', `translate(${(de.x + 78 + z * 0.02).toFixed(1)} ${(222 - Math.abs(Math.sin(z / 190)) * 46 * Math.max(0, 1 - z / 1000)).toFixed(1)}) rotate(90 0 30)`); } };
  const nova = () => { if (i >= N) { S.end(media(notas)); return; } per = 2250 - i * 170; t0 = S.clock(); est = 'bal'; eu.setAttribute('opacity', 1); vo.setAttribute('opacity', 0); b.disabled = false; };
  const solta = () => { if (est !== 'bal') return; const t = S.clock() - t0; if (t < 260) return; fb.textContent = ''; const f = (t % per) / per, d = Math.abs(f - 0.5) * per, a = ang(t) * Math.PI / 180; const J1 = 175, J2 = 330; v = d <= J1 ? 100 : d <= J2 ? Math.round(85 - (d - J1) / (J2 - J1) * 42) : Math.round(lim(34 - (d - J2) / 22, 5, 34));
    de = { x: PX + Math.sin(a) * LG, y: PY + Math.cos(a) * LG, a: ang(t) }; foi = S.clock(); est = 'voo'; eu.setAttribute('opacity', 0); vo.setAttribute('opacity', 1); b.disabled = true; tom(300, 0.25, 'sine', 0.05); tom(480, 0.2, 'sine', 0.04, 0.1); };
  const chega = () => { const ok = v >= 40; est = ok ? 'mao' : 'rede'; foi = S.clock(); notas.push(v); pontos(S, notas, N); S.pop(fb, v >= 85 ? um(['Voou!', 'Mão com mão!', 'Limpo!', 'Nem a banda respirou!']) : ok ? um(['Dois dedos bastam', 'Torto, mas chegou', 'Pegou pela manga']) : um(['Rede!', 'As mãos se cumprimentaram', 'Foi. Não chegou']), v >= 85 ? 'good' : ok ? '' : 'bad'); if (ok) { tom(659, 0.12, 'triangle', 0.05); tom(880, 0.16, 'triangle', 0.05, 0.1); } else tom(120, 0.25, 'square', 0.04); i++; if (i === 2) dica.textContent = `${nm} está do outro lado, de braços abertos. Só falta você.`; if (i === N - 1) dica.textContent = 'O último, sem música. A banda parou para ver.'; S.after(ok ? 1150 : 1350, nova); };
  S.tap(b, solta); S.listen(S.q('.cx-pal'), 'pointerdown', e => { if (e.cancelable) e.preventDefault(); solta(); }); S.onKey = e => { if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) solta(); return true; } return false; };
  nova(); S.loop(passo);
});

// MÁGICA: três cartolas e um coelho de pano. O mágico também não sabe
const ERRADO = ['Era uma alface', 'Era uma meia. Sua', 'Era outra cartola', 'Era a conta de luz', 'Era um bilhete: "quase"'];
J.mg = o => abre('cxmg', S => {
  const N = 4, notas = []; let i = 0, n = 3, pos = [], cert = 0, fase = 'x', mv = [], t0 = 0, dur = 420, sel = 0;
  const X = k => 180 + (k - (n - 1) / 2) * (n === 3 ? 104 : 80), Y = 214;
  S.render(moldura('Olhe bem onde está o coelho.', fundo('<path d="M22 238H338L352 300H8Z" fill="#7a2436" stroke="#1e1b2e" stroke-width="2"/><g id="cxH"></g>'), '<div class="cx-pts"></div>')); const H = S.q('#cxH'), dica = S.q('.cx-dica span'), fb = S.q('.m2-fb'), pal = S.q('.cx-pal'); pontos(S, notas, N);
  const chapeu = z => `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round" transform="scale(${z})"><path d="M-25 26L-21 -22Q0 -28 21 -22L25 26Z" fill="#2a2440"/><path d="M-24.4 18L-23.6 8Q0 14 23.6 8L24.4 18Q0 25 -24.4 18Z" fill="${RUBRO}"/><ellipse cy="26" rx="36" ry="8" fill="#2a2440"/></g>`;
  const coelho = `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M-9 -14C-17 -38 -10 -46 -5 -40C-2 -34 -2 -24 -2 -14ZM5 -14C3 -36 10 -46 14 -40C16 -34 12 -22 11 -14Z" fill="#fff"/><circle cy="0" r="17" fill="#fff"/><circle cx="-6" cy="-2" r="2" fill="${INK}"/><circle cx="6" cy="-2" r="2" fill="${INK}"/><path d="M-3 5h6l-3 3.4z" fill="#f08aa0"/><path d="M-3 12h6" stroke-dasharray="2 2"/></g>`;
  const monta = () => { H.innerHTML = `<g id="cxC" transform="translate(${X(pos[cert])} ${Y + 4})">${coelho}</g>${pos.map((_, k) => `<g class="cxh" data-k="${k}" style="cursor:pointer">${chapeu(n === 3 ? 1.25 : 1.05)}</g>`).join('')}`; poe(); };
  const poe = (up = {}) => { S.qa('.cxh').forEach((e, k) => { const u = up[k] || 0; e.setAttribute('transform', `translate(${X(pos[k]).toFixed(1)} ${(Y - 8 - u * 78).toFixed(1)}) rotate(${(u * -14).toFixed(1)})`); }); };
  const sobe = (ks, abrir, cb) => { const a = S.clock(); S.loop(() => { const p = lim((S.clock() - a) / 260, 0, 1), u = {}; ks.forEach(k => { u[k] = abrir ? p : 1 - p; }); poe(u); if (p >= 1) { S.stopLoop(); cb(); } }); };
  const nova = () => { if (i >= N) { S.end(media(notas)); return; } n = i === 3 ? 4 : 3; pos = Array.from({ length: n }, (_, k) => k); cert = Math.floor(R() * n); fase = 'x'; dur = [430, 350, 285, 270][i] * (calmo() ? 1.35 : 1) - ((o && o.sk) || 0) * 0.3; monta(); S.q('#cxC').setAttribute('opacity', 1); dica.textContent = ['Olhe bem onde está o coelho.', 'De novo. Agora com pressa.', 'Você é o mágico e também não sabe.', 'Quatro cartolas. Quem teve essa ideia?'][i]; sobe([cert], true, () => S.after(650, () => sobe([cert], false, embaralha))); };
  const embaralha = () => { const Q = [4, 5, 7, 7][i]; S.q('#cxC').setAttribute('opacity', 0); let k = 0; const troca = () => { if (k >= Q) { fase = 'q'; dica.innerHTML = '<b>Onde está o coelho?</b> Toque na cartola.'; return; } k++; let a = Math.floor(R() * n), b = Math.floor(R() * (n - 1)); if (b >= a) b++; if (k % 2 && a !== cert && b !== cert) a = cert; if (a === b) b = (a + 1) % n; const pa = pos[a], pb = pos[b], de = S.clock(); tom(260 + k * 12, 0.04, 'sine', 0.025);
      S.loop(() => { const p = lim((S.clock() - de) / dur, 0, 1), e = p * p * (3 - 2 * p); pos[a] = pa + (pb - pa) * e; pos[b] = pb + (pa - pb) * e; const y = Math.sin(p * Math.PI) * 20; S.qa('.cxh').forEach((g, z) => g.setAttribute('transform', `translate(${X(pos[z]).toFixed(1)} ${(Y - 8 + (z === a ? y : z === b ? -y : 0)).toFixed(1)})`)); if (p >= 1) { pos[a] = pb; pos[b] = pa; S.stopLoop(); S.after(40, troca); } }); }; troca(); };
  const escolhe = k => { if (fase !== 'q') return; fase = 'x'; const ok = k === cert; notas.push(ok ? 100 : 15); pontos(S, notas, N); const c = S.q('#cxC'); c.setAttribute('transform', `translate(${X(pos[cert])} ${Y + 4})`); c.setAttribute('opacity', 1); sobe(ok ? [k] : [k, cert], true, () => { S.pop(fb, ok ? um(['Achou!', 'O coelho agradeceu!', 'Ninguém entendeu. Perfeito!']) : um(ERRADO), ok ? 'good' : 'bad'); if (ok) [523, 659, 784].forEach((f, z) => tom(f, 0.1, 'triangle', 0.05, z * 0.07)); else tom(150, 0.22, 'square', 0.04); i++; S.after(1250, nova); }); };
  S.listen(pal, 'pointerdown', e => { if (fase !== 'q') return; if (e.cancelable) e.preventDefault(); let k = -1, m = 1e9; S.qa('.cxh').forEach((g, z) => { const r = g.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)); if (d < m) { m = d; k = z; } }); if (k >= 0) escolhe(k); });
  S.onKey = e => { if (/^[1-4]$/.test(e.key) && +e.key <= n) { const k = pos.findIndex(p => Math.round(p) === +e.key - 1); if (k >= 0) escolhe(k); return true; } return false; };
  nova();
});
J.joga = (num, o) => (J[num] ? J[num](o || {}) : Promise.resolve(null));
})();
