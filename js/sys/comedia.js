/* BoboLife — Palco aberto (prefixo hu_): subir num palco e fazer graça com o que aconteceu de verdade nesta vida.
   CARREGAR DEPOIS de comedia_txt.js e comedia_noite.js, ANTES de ese.js.
   Escolhe três assuntos, a ordem e o tamanho da pausa. Quem está na plateia muda tudo. Quem não sobe nunca só vê um convite no diário.

   G.hu = { n: noites, y: ano da última, lv: 0 bar · 1 casa com ingresso · 2 teatro, r: respeito 0–100, sk: jeito 0–100,
            u: { 'fato:piada': [vezes, último ano, melhor resultado] }, h: [[ano, lugar, plateia, nota]], p1: { s, p, y } a primeira piada, br: primeiro bar,
            b: [fato, piada, texto, ano, repetições] o bordão, m: { y, 0|1|2: { a: plateia, s: semente, c: escolhidas } }, o: a noite aberta,
            fz, mf, rd, px, se, ul, es: anos do que o palco já aprontou, re: reações vistas } */
'use strict';
(function () {
const B = window.B, HU = B && B.sys && B.sys.comedia; if (!HU || !HU.A || !B.addMenu) return;
const UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), id = G => G.me.age, POR = HU.POR;
const cl = v => Math.max(0, Math.min(100, v));
const st = HU.st = G => {
  const h = G.hu && typeof G.hu === 'object' ? G.hu : (G.hu = { n: 0, lv: 0, r: 0 });
  if (!h.u) h.u = {}; if (!Array.isArray(h.h)) h.h = []; if (!Array.isArray(h.re)) h.re = []; if (h.sk == null) h.sk = B.trait('carismatico') ? 22 : B.trait('timido') ? 6 : 12;
  return h;
};
const ASS = { fam: 'família', amor: 'amor', trampo: 'trabalho', grana: 'dinheiro', corpo: 'corpo', escola: 'escola', casa: 'casa', azar: 'azar', fama: 'fama', velho: 'idade', bicho: 'bicho', eu: 'jeito de ser', rua: 'rua', sep: 'fim de amor' };
const GERAL = new Set(['nome', 'signo', 'grupo', 'sofa', 'trinta', 'tempo', 'mala', 'sem_cnh', 'sonho', 'cidade']); // valem para qualquer um: vão para o fim da lista
const COMUM = new Set(['materia', 'irmao', 'um_ano', 'palavra', 'prova', 'compais', 'oculos', 'namoro']); // quase toda vida tem: dão lugar ao que é só desta
const DOI = new Set(['demissao', 'separou', 'assalto', 'golpe', 'golpeamor', 'cancelado', 'loteria', 'processo', 'rua_piada', 'dengue', 'pedra', 'costas', 'silencio', 'bolao', 'cadeia', 'ufo']); // recente, a plateia tem pena antes de rir
const NOTA = ['silêncio', 'um “he”', 'risinho', 'risada', 'gargalhada'], FIM = [['Noite longa', 'Dava para ouvir o gelo', 'O garçom foi gentil'], ['Noite difícil', 'Riram do lado errado', 'A mesa quatro tentou'], ['Deu para o gasto', 'Ninguém pediu o dinheiro de volta', 'Metade riu, e a metade certa', 'Teve gente que ficou'], ['Noite boa', 'Repetiram uma sua no banheiro', 'Pediram mais uma, de leve'], ['Noite ótima', 'O dono anotou o seu telefone', 'Chegaram a bater na mesa'], ['A casa veio abaixo', 'Um homem precisou sair para respirar', 'Saiu gente com dor na barriga']],
  fimDe = (g, y) => FIM[g][y % FIM[g].length], SEGURA = ['Falta o final. Segure o silêncio e solte na hora.', 'Falta o final. A mesa do fundo acha que já sabe.', 'Falta o final. Alguém parou o garfo no ar.', 'Falta o final. Deixe o gelo derreter mais um pouco.', 'Falta o final. Respire por onde não aparece.'], pausaT = (G, o) => SEGURA[G.hu.n < 1 && !o.i ? 0 : (G.year + o.i * 2 + G.hu.n) % SEGURA.length];
const COR = ['#8a7f95', '#c98b5a', '#f2b13c', '#f28a3c', '#ef5b4c'];
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fresh = (k, L) => (B.freshPick ? B.freshPick('hu_' + k, L) : B.pick(L));
const freshF = (k, L, ok) => { // como o fresh, para lista que muda de tamanho: a conta é pela posição na lista inteira
  const G = B.G, s = G.wtx && typeof G.wtx === 'object' ? G.wtx : (G.wtx = {}), kk = 'hu_' + k, u = Array.isArray(s[kk]) ? s[kk] : [], I = L.map((_, i) => i).filter(i => ok(L[i])); if (!I.length) return L[0];
  let n = I.filter(i => !u.includes(i)); s[kk] = n.length ? u : u.filter(i => !I.includes(i)); if (!n.length) n = I.filter(i => I.length < 2 || i !== u[u.length - 1]);
  const i = B.fresco ? B.fresco(kk, n) : B.pick(n); s[kk].push(i); return L[i];
};
const doBar = b => (/^(Cantina|Lanchonete|Taverna)/.test(b) ? 'a ' : 'o ') + String(b).replace(/^O /, '');
const noLugar = (o, k, L) => HU.tx(freshF(k, L, t => o.v < 2 || o.v > 3 || t[0] !== '*').replace(/^\*/, ''), {}); // '*' = só onde servem comida
const bar = G => { const L = G.country === 'BR' ? HU.BARES : HU.BARES_FORA; return L[Math.floor(hash(G.city || G.country) * L.length)]; };
const em = (n, p) => (p || 'n') + (/^(Cantina|Lanchonete|Casa|Taverna) /.test(n) ? 'a ' : 'o ') + String(n).replace(/^O /, ''); // na Lanchonete, no Bar, do Pato Calado
const lugar = (G, v, a) => (a === 'turne' ? 'Teatro Boa Vontade' : v === 1 ? HU.CASA : v === 2 || v === 3 ? HU.TEATRO : v === 4 ? st(G).br || bar(G) : bar(G));
HU.sai = (G, p) => { const c = G.cu && G.cu.p && G.cu.p[p.id]; return !(c && (c.m === 2 || c.d >= 2)) && !(B.perto && !B.perto(p)); }; // quem está de cama, com a memória longe ou em outro país não aparece na plateia
const usos = (h, k) => (h.u[k] ? h.u[k][0] : 0);
const famoso = G => (G.fame || 0) >= 45 || B.astro(G);
const ativo = G => !!(G.hu && G.hu.n >= 3 && G.year - (G.hu.y || 0) <= 3);
HU.gasta = (G, k, n) => { const u = st(G).u; if (k) u[k] = [(u[k] ? u[k][0] : 0) + n, G.year, u[k] ? u[k][2] : 0]; };
HU.demite = (G, c) => { const t = B.jobTitle(); B.sys.career.quit(true); if (B.incFlag) B.incFlag('fired'); st(G).rd = G.year; B.log(`🎙️ Você perdeu o emprego de ${String(t || 'sempre').toLowerCase()} por causa de uma piada. ${c && c.a ? c.a.first + ' riu, e isso consta.' : ''}`, 'bad'); B.memory('Foi demitid' + B.o() + ' por causa de uma piada', '📦'); };

// ==== O CADERNINHO: o que dá para contar hoje
const mat = G => { const h = st(G), b = h.b ? h.b[0] : null; return HU.material(G).map(x => { x.b = x.d.k === b && x.L.includes(h.b[1]); return x; }); };
const pecas = (x, j) => { const p = x.d.j[j]; return { s: HU.tx(HU.tx(p[0], x.c), x.c), p: HU.tx(HU.tx(p[1], x.c), x.c), b: HU.tx(HU.tx(p[2] === 1 ? p[1].match(/[^.!?]+[.!?]*$/)[0].trim().replace(/[.!?]+$/, '') + '!' : p[2] || '', x.c), x.c) }; }; // 1 = o bordão é a última frase do final
const mao = (G, v) => {
  const h = st(G); if (!h.m || h.m.y !== G.year) h.m = { y: G.year };
  if (!h.m[v]) {
    const L = HU.A.filter(a => a.lv.includes(v) && !(a.ad && id(G) < 18) && (!a.c || a.c(G))).map(a => a.k);
    h.m[v] = { a: fresh('plat', L), s: B.rand(1, 99999), c: [] };
  }
  return h.m[v];
};
const saiu = k => (B.frescor && B.frescor.ha ? [0, 1, .8, .6, .45, .3, .15][B.frescor.ha('hu_j' + k)] || 0 : 0); // a piada contada nas últimas vidas vai para o fim do caderninho
const ordena = (G, m) => {
  const h = st(G);
  return mat(G).map(x => {
    const k = x.d.k, L = x.L.slice().sort((a, b) => usos(h, k + ':' + a) - usos(h, k + ':' + b) || saiu(k + ':' + a) - saiu(k + ':' + b) || hash(k + a + m.s) - hash(k + b + m.s));
    x.j = x.b ? h.b[1] : L[0]; x.k = k + ':' + x.j; x.u = usos(h, x.k);
    const rec = x.d.j.some((_, i) => { const u = h.u[k + ':' + i]; return u && G.year - u[1] <= 7; });
    x.w = hash(k + m.s) + (x.u ? 2 + x.u : saiu(x.k)) + saiu(k) * .5 + (GERAL.has(k) ? .45 : COMUM.has(k) ? .22 : 0) + (rec ? .4 : 0) - (x.c.y && G.year - x.c.y <= 6 ? .25 : 0) - (x.b ? 9 : 0);
    return x;
  }).sort((a, b) => a.w - b.w);
};
const contadas = G => { const h = st(G), out = []; mat(G).forEach(x => x.L.forEach(j => { const k = x.d.k + ':' + j, u = h.u[k]; if (u) out.push(Object.assign({}, x, { j, k, u: u[0], w: -u[2] * 10 + u[0] })); })); return out.sort((a, b) => a.w - b.w); };
const acha = (G, k) => { const [f, j] = String(k).split(':'), x = mat(G).find(z => z.d.k === f); return x && x.L.includes(+j) ? Object.assign(x, { j: +j, k }) : null; };
const vez = u => (u === 1 ? 'já contou uma vez' : `já contou ${u} vezes`);
const sobre = (G, x) => { const h = st(G), a = x.d.g.map(g => ASS[g]).slice(0, 2).join(' e '), y = x.c.y ? G.year - x.c.y : -1; return B.cap(a) + (x.b ? ' · o seu bordão' : x.u ? ' · ' + vez(x.u) : '') + (y >= 0 && y <= 1 && DOI.has(x.d.k) ? ' · ainda dói' : y === 0 ? ' · foi este ano' : y === 1 ? ' · foi ano passado' : ''); };

// ==== O DESENHO DO PALCO
const CAB = [22, 62, 104, 146, 190, 232, 274, 316, 350, 42, 125, 210, 296, 82];
const cabeca = (x, i, a) => {
  const t = i >= 9, y = t ? 172 : 186, r = t ? 13 : 16, c = t ? '#38224a' : '#4a2f60', p = a.k === 'ultima' && i === 3;
  let e = '';
  if (a.h === 'capelo' && i % 3 !== 1) e = `<path d="M${x - r - 4} ${y - r + 2}l${r + 4} -7l${r + 4} 7l-${r + 4} 7z" fill="${c}"/><path d="M${x + r - 2} ${y - r + 3}v10" stroke="#f2b13c" stroke-width="1.6"/>`;
  else if (a.h === 'branco' && i % 4 !== 3) e = `<path d="M${x - r} ${y - 2}a${r} ${r} 0 0 1 ${2 * r} 0q-${r} -9 -${2 * r} 0z" fill="#cfc6d6" opacity=".75"/>`;
  else if (a.h === 'veu' && i === 3) e = `<path d="M${x - 6} ${y - r}q-14 14 -15 34h42q-1 -20 -15 -34z" fill="#fff" opacity=".45"/><circle cx="${x}" cy="${y - r}" r="4" fill="#ffd9e6"/>`;
  else if (a.h === 'chuva' && i === 5) e = `<path d="M${x - 26} ${y - r - 4}q26 -30 52 0z" fill="#4fa3b8"/><path d="M${x} ${y - r - 4}v18" stroke="#4fa3b8" stroke-width="2"/>`;
  else if (i % 5 === 1) e = `<circle cx="${x}" cy="${y - r - 2}" r="6" fill="${c}"/>`;
  else if (i % 5 === 4) e = `<path d="M${x - r} ${y}q-6 16 -3 24h${2 * r + 6}q3 -8 -3 -24z" fill="${c}"/>`;
  if (p) return '';
  return `<g class="hu-c" style="animation-delay:${(i * 37) % 160}ms"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${x - r - 9} 206q2 -20 ${r + 9} -20t${r + 9} 20z" fill="${c}"/>${e}</g>`;
};
const palco = (G, o, est, nv) => {
  const a = HU.PA[o.a] || HU.A[0], rico = o.v >= 2 && o.v < 4, cs = a.q === 1 ? [190] : a.k === 'ultima' ? CAB.slice(0, 10).concat([296, 82]) : CAB.slice(0, Math.max(9, a.q)), vz = a.k !== 'ultima' ? '' : '<ellipse cx="147" cy="198" rx="30" ry="8" fill="#ffe9a8" opacity=".35"/><g stroke="#f2b13c" stroke-width="3" fill="#5a3a24" stroke-linejoin="round"><path d="M134 162h26v22h-26z"/><path d="M131 184h32v7h-32z"/><path d="M134 191v14M160 191v14"/></g>';
  const tij = rico ? '' : [0, 1, 2, 3, 4, 5, 6].map(r => { let s = ''; for (let c = 0; c < 10; c++) s += `<rect x="${c * 40 - (r % 2 ? 20 : 0)}" y="${r * 17}" width="38" height="15" rx="2"/>`; return s; }).join('');
  const fundo = rico ? `<rect width="360" height="206" fill="#3a0f22"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M${i * 42 - 6} 0q12 60 0 128h22q-10 -64 0 -128z" fill="#6d1a34" opacity=".75"/>`).join('')}` : `<rect width="360" height="206" fill="#2c1832"/><g fill="#4a2a44">${tij}</g>`;
  const som = nv == null ? '' : (HU.SOM[nv] || []).map((s, i) => `<span class="hu-w w${nv}" style="left:${[3, 66, 3, 64, 9, 66][i]}%;top:${[42, 46, 64, 64, 22, 20][i]}%;animation-delay:${i * 110}ms">${esc(s)}</span>`).join('');
  return `<div class="hu-pal ${est || ''}${nv == null ? '' : ' n' + nv}" aria-hidden="true"><svg viewBox="0 0 360 206" preserveAspectRatio="xMidYMax slice">${fundo}<path class="hu-luz" d="M180 -20L96 150h168z" fill="#ffe9a8"/><path d="M0 128h360v78H0z" fill="#1d1026"/><ellipse cx="180" cy="142" rx="92" ry="13" fill="#ffe9a8" opacity=".3"/>
<path d="M161 122h26l3 24h-11l-4 -15l-5 15h-11z" fill="#3b3a57"/><path d="M157 146h12v4h-14zM179 146h12l2 4h-14z" fill="#0f0a16"/>
<g stroke="#cfc6d6" stroke-width="3" stroke-linecap="round"><path d="M228 144V84"/><path d="M216 145h24"/></g><rect x="221" y="68" width="13" height="19" rx="6.5" fill="#e8e2ee"/>${cs.map((x, i) => cabeca(x, i, a)).join('')}${vz}</svg><div class="hu-av">${B.avatar(G.me)}</div>${som}</div>`;
};
if (B.css) B.css(`.hu-pal{position:relative;height:196px;border-radius:var(--r);overflow:hidden;background:#1d1026;margin:2px 0 10px}.hu-pal svg{display:block;width:100%;height:100%}.hu-pal .hu-av svg{height:auto}
.hu-av{position:absolute;left:50%;bottom:74px;width:76px;height:76px;margin-left:-44px;overflow:hidden}.hu-av>*{width:76px;height:76px}
.hu-luz{opacity:.2}.hu-c{transform-box:fill-box;transform-origin:50% 100%;transition:transform .5s}.hu-seg .hu-c{transform:translateY(-7px) scale(1.05)}.hu-seg .hu-luz{opacity:.32;transition:opacity 1.2s}
.n4 .hu-c{animation:hu-ri .22s ease-in-out 9 alternate}.n3 .hu-c{animation:hu-ri .28s ease-in-out 6 alternate}.n2 .hu-c:nth-child(odd){animation:hu-ri .32s ease-in-out 4 alternate}
@keyframes hu-ri{to{transform:translateY(-7px) rotate(3deg)}}@keyframes hu-pop{0%{opacity:0;transform:scale(.3)}60%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
.hu-w{position:absolute;font:700 21px var(--f-t);color:#ffd76a;text-shadow:0 2px 0 #1d1026,0 0 6px #1d1026;opacity:0;animation:hu-pop .35s forwards;white-space:nowrap}.hu-w.w3{font-size:18px}.hu-w.w2{font-size:15px;color:#f3e6c0}.hu-w.w1,.hu-w.w0{font-size:14px;color:#cfc6d6;font-weight:500}
.hu-a{font-size:14px;color:var(--tx2);margin:0 4px 8px}.hu-s{font-size:18px;line-height:1.42;margin:4px 4px 10px}.hu-p{font:600 23px/1.25 var(--f-t);margin:2px 4px 12px;color:var(--tx);animation:hu-ent .3s}.hu-r{font-size:16px;line-height:1.42;margin:0 4px 8px;color:var(--tx2)}.hu-r b{color:var(--tx)}
@keyframes hu-ent{from{opacity:0;transform:translateY(8px)}}
.hu-bt{display:flex;width:100%;min-height:92px;border-radius:22px;background:var(--tom-d);color:#fff;font:600 21px var(--f-t);align-items:center;justify-content:center;text-align:center;padding:12px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;margin:6px 0 10px;transition:transform .12s,background .3s}.hu-bt.on{transform:scale(.97);background:#2c1832;color:#ffd76a;box-shadow:inset 0 0 0 3px #ffd76a}.hu-esc svg,.hu-esc .hu-av{filter:brightness(.22)}@media(max-height:700px){.hu-pal{height:152px}}
.hu-dc{min-height:46px;font-size:16px;margin:0 4px 6px;text-align:center;color:var(--tx2)}.hu-dc.ja{color:var(--tx);font-weight:700}
.hu-tr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:2px 0 10px}.hu-tr div{border:2px dashed var(--line);border-radius:14px;padding:7px 5px;min-height:62px;text-align:center;font-size:13px;line-height:1.2;color:var(--tx2);overflow-wrap:anywhere}.hu-tr div.ok{border-style:solid;border-color:var(--sun-d);color:var(--tx);background:var(--card)}.hu-tr b{display:block;font:600 13px var(--f-t);margin-bottom:3px}.hu-tr i{font-style:normal;display:block;font-size:20px}
.row.hu-ir{position:sticky;bottom:6px;z-index:2;box-shadow:0 0 0 6px var(--bg),0 -10px 18px 4px var(--bg),0 44px 0 6px var(--bg)}
.hu-ct{background:#2c1832;color:#fff;border-radius:20px;padding:16px 16px 14px;margin:2px 0 12px;position:relative;overflow:hidden}.hu-ct:before{content:'';position:absolute;left:50%;top:-90px;width:260px;height:260px;margin-left:-130px;border-radius:50%;background:#ffe9a8;opacity:.1}.hu-ct small{display:block;font-size:13px;color:#d9cde2}.hu-ct h3{font:700 25px/1.1 var(--f-t);margin:3px 0 10px;color:#ffd76a}.hu-ct p{font-size:16px;line-height:1.38;margin:0 0 8px}.hu-ct p.f{font:600 19px/1.28 var(--f-t)}
.hu-md{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.hu-md div{font-size:12.5px;color:#e9e0ef;line-height:1.25}.hu-md u{display:flex;gap:3px;text-decoration:none;margin-bottom:5px}.hu-md u i{flex:1;height:7px;border-radius:4px;background:#57405f}
.hu-cd{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:11px 13px;margin:0 0 8px}.hu-cd p{font-size:16px;line-height:1.38;margin:0 0 5px}.hu-cd p+p{font-weight:700}.hu-cd small{font-size:13px;color:var(--tx2)}
@media (prefers-reduced-motion:reduce){.hu-pal .hu-c,.hu-w,.hu-p{animation:none!important}.hu-w{opacity:1}.hu-c,.hu-bt,.hu-seg .hu-luz{transition:none}}`);

// ==== A CONTA DA RISADA
const nivel = s => (s < 25 ? 0 : s < 42 ? 1 : s < 58 ? 2 : s < 74 ? 3 : 4);
const PAUSAS = { cedo: -12, certo: 14, tarde: -5, lenda: 30, vazio: -20 };
const medePausa = (a, t) => (t < a.p - .8 ? 'cedo' : t <= a.p + 1 ? 'certo' : t < 6.8 ? 'tarde' : B.chance(.42 + Math.min(.2, (t - 6.8) * .1)) ? 'lenda' : 'vazio');
const calcula = (G, o, i, pz) => {
  const h = st(G), x = acha(G, o.L[i]), a = HU.PA[o.a], d = x ? x.d : { g: [], k: '' }, u = usos(h, o.L[i]), bd = !!(h.b && h.b[0] === d.k && h.b[1] === +o.L[i].split(':')[1]);
  let s = 39 + h.sk * .2 + (o.bo || 0) + B.rand(-14, 14), pq = '';
  if (d.g.some(g => a.g.includes(g))) s += 16; if (d.g.some(g => a.o.includes(g))) s -= 16;
  if (bd) { s += 15 - Math.max(0, h.b[4] - 5) * 4; pq = 'bordao'; }
  else if (o.v === 3 || o.v === 4) s += u ? 6 + (h.u[o.L[i]][2] || 0) * 2 : -6;
  else if (u) { s -= Math.min(40, 13 * u); pq = 'velha'; }
  const y = x && x.c.y ? G.year - x.c.y : -1;
  if (y >= 0 && y <= 1) { if (!DOI.has(d.k)) s += 5; else if (!/^(casal|colegas)$/.test(o.a)) { s -= 18; pq = 'cedo'; } } else if (y >= 10) s += 5;
  if (i === 2 && !pq) { const gs = o.L.map(k => (POR[k.split(':')[0]] || d).g); if (gs[0].some(g => gs[1].includes(g) && gs[2].includes(g))) { s -= 8; pq = 'mesmo'; } }
  if (B.trait('carismatico')) s += 5; if (B.trait('timido')) s -= 3;
  if (pz) s += o.v === 4 ? Math.max(8, PAUSAS[pz]) : PAUSAS[pz];
  if (o.fm) s = Math.max(48, s + 14);
  if (o.v === 4) s = Math.max(44, s);
  o.bo = 0; return { s: cl(s), n: nivel(s), pq, bd };
};
const reage = (G, o, i, r) => {
  const a = HU.PA[o.a], n = r.n, L = [];
  if (r.pq === 'bordao' && n >= 2 && a.q > 1) L.push(HU.tx(fresh('pq_b', HU.PORQUE.bordao), { x: st(G).b[2] }));
  else if (r.pq && r.pq !== 'bordao' && n <= 2 && a.q > 1) L.push(noLugar(o, 'pq_' + r.pq, HU.PORQUE[r.pq]));
  if (L.length < 1 || n >= 3) L.push(n >= 3 && (i !== 1 || a.q === 1) ? noLugar(o, 'pb_' + a.k, a.b) : n <= 1 && (i !== 1 || a.q === 1) ? noLugar(o, 'pr_' + a.k, a.r) : a.q === 1 ? noLugar(o, 'so2', HU.SO[2]) : noLugar(o, 'ri' + n, HU.RISO[n]));
  if (o.fm && i === 0) L.unshift(fresh('fmr', ['Riram antes do final. Riram do “boa noite”.', 'Riram no meio, no lugar errado, porque era você.', 'Aplaudiram a sua entrada por mais tempo do que a piada durava.', 'Metade da plateia assistiu pela tela do celular. O celular não ri.', 'Alguém gritou que ama você. Tirou o tempo da piada, mas foi gentil.', 'Riram da sua tosse. Você não tinha começado.', 'Alguém riu do jeito como você pegou o microfone.', 'Aplaudiram o copo d’água.']));
  return L.join(' ');
};

// ==== A NOITE
const SOBE = ['Você sobe. O microfone está na altura de outra pessoa.', 'Você sobe. A luz bate no olho e some todo mundo, o que ajuda.', 'Chamaram o seu nome errado. Você sobe assim mesmo.', '*Você sobe. O palco é um estrado, e ele range para avisar.', 'Você sobe com o papel na mão. Depois põe no bolso, para parecer que não precisa.', 'Você sobe. Alguém bate palma sozinho, e para.', 'Você sobe, dá boa noite e ouve a própria voz chegar um segundo depois.', '*Você sobe. Da última mesa vem um “vamos ver”.'];
const SOBEF = ['Você sobe. Levantam os celulares primeiro, e as palmas depois.', 'Você sobe e espera o barulho passar. O seu nome estava no cartaz desde terça.', 'Você sobe. Alguém grita que te ama. Outra pessoa pede silêncio, para ouvir.', 'Você sobe. Metade veio pela piada. A outra metade veio conferir a sua altura.'];
const BARF = ['O apresentador disse o seu nome, e o lugar inteiro virou uma parede de celulares.', 'O apresentador disse o seu nome, riu sozinho e foi conferir na lista. Era você mesmo.', 'Disseram o seu nome. A cozinha inteira saiu para olhar, e alguma coisa queimou lá dentro.'];
const FMB = ['Todo mundo saiu feliz. Você ficou sem saber se era bom.', 'Fila para foto até uma da manhã. Ninguém citou a piada.', 'Um rapaz disse que foi a melhor noite da vida dele. Você perguntou qual piada. Ele disse: “o quê?”.', 'Pediram bis. Não ficou claro de quê.', 'Na saída, uma senhora elogiou a sua roupa por quatro minutos.'], FMR = ['Pediram foto do mesmo jeito. Você saiu sorrindo em quarenta e duas.', 'Aplaudiram de pé assim mesmo. Foi pior.', 'O dono da casa disse que lotou. Você perguntou das piadas. Ele repetiu que lotou.', 'Ninguém reclamou. Com gente famosa, ninguém reclama.'];
const palcoAntes = G => !!(G.career && (G.career.music || (G.career.act && G.career.act.lvl))) || !!(G.cx && G.cx.yt); // cantou, atuou ou viveu de picadeiro: palco não é novidade
const novaNoite = (G, v, m, fm) => {
  const h = st(G), o = { y: G.year, v, a: m.a, L: m.c.slice(0, 3), i: 0, f: 's', R: [], fm: fm ? 1 : 0 };
  if (v !== 4 && m.a !== 'um' && B.chance(.6)) { const L = HU.I.filter(q => !(q.k === 'mae' && h.mf) && !(q.bar && v > 1)).map(q => ({ q, c: q.c(G) })).filter(z => z.c), k = L.length && (L.find(z => z.q.k === 'mae' && B.chance(.45)) || (x => L.find(z => z.q.k === x))(freshF('ap', HU.I.map(q => q.k), x => L.some(w => w.q.k === x)))); if (k) o.x = { k: k.q.k, p: k.c.a ? k.c.a.id : 0, d: B.rand(0, 1) }; }
  o.e = v === 4 ? 'O dono mudou, a placa mudou. O estrado é o mesmo, e range no mesmo lugar.' : fm ? (HU.PA[m.a].q === 1 ? 'O apresentador disse o seu nome. A única pessoa do bar parou de mastigar e levantou o celular.' : fresh('barf', BARF)) : v && famoso(G) ? fresh('sobef', SOBEF) : noLugar(o, 'sobe', SOBE);
  h.o = o; return o;
};
const passo = fn => { const G = B.G; if (!G || !G.hu || !G.hu.o) return UI().refresh(); fn(G, G.hu.o); if (B.save) B.save(); UI().refresh(); const b = typeof document !== 'undefined' && document.getElementById('sheetBody'); if (b) b.scrollTop = 0; };
const solta = (G, o, pz) => {
  const r = calcula(G, o, o.i, pz), x = acha(G, o.L[o.i]), h1 = o.v === 4 && o.i === 2 && G.hu.p1, p = h1 ? { s: h1.s, p: h1.p, b: '' } : x ? pecas(x, x.j) : { s: '', p: '', b: '' };
  o.R[o.i] = { n: r.n, s: Math.round(r.s), t: (pz ? (HU.PA[o.a].q === 1 ? noLugar(o, 'ps_' + pz, HU.SO[pz]) : noLugar(o, 'pz_' + pz, HU.PAUSA[pz])) + ' ' : '') + reage(G, o, o.i, r), z: pz || '', q: p };
  if (x && B.frescor && B.frescor.anota) { B.frescor.anota('hu_j' + x.k); B.frescor.anota('hu_j' + x.d.k); }
  o.f = 'r'; if (typeof B.sfx === 'function') B.sfx(r.n >= 3 ? 'good' : r.n <= 1 ? 'bad' : 'tap');
};
const CHAPEU = [[0, 6, 18, 35, 60, 90], [400, 700, 1000, 1500, 2000, 2800], [5000, 8000, 11000, 15000, 20000, 28000], [60000, 90000, 140000, 200000, 270000, 380000], [0, 0, 0, 0, 0, 0]];
const fecha = (G, o) => {
  const h = st(G), S = o.R.map(r => r.s), T = S[0] * .25 + S[1] * .25 + S[2] * .5, g = o.v === 4 ? 5 : T >= 74 && o.R[2].n >= 3 ? 5 : T < 27 ? 0 : T < 41 ? 1 : T < 53 ? 2 : T < 65 ? 3 : 4;
  const a = HU.PA[o.a], ini = h.n === 0, lv0 = h.lv, xs = [];
  { const P = a.f[g >= 3 ? 0 : 1]; if (P) o.fi = HU.tx(fresh('fi_' + o.a + (g >= 3 ? 1 : 0), P.split('¦')), {}); }
  o.g = g; o.xs = xs; h.n++; h.y = G.year; h.sk = Math.round(cl(h.sk + Math.max(1, (100 - h.sk) * .06)));
  { const d = [-4, -1, 1, 4, 7, 10][g]; h.r = Math.round(cl(h.r + (d > 0 ? d * (o.fm ? .3 : 1) * (1 - h.r / 170) : d)) * 10) / 10; }
  o.L.forEach((k, i) => { const u = h.u[k] || [0, 0, 0]; h.u[k] = [u[0] + 1, G.year, Math.max(u[2], o.R[i].n)]; });
  const mi = o.R.reduce((b, r, i) => (r.s > o.R[b].s ? i : b), 0); o.m = mi;
  if (ini) { h.br = bar(G); h.p1 = { s: o.R[0].q.s, p: o.R[0].q.p, y: G.year }; B.memory(`${palcoAntes(G) ? 'Contou piada num palco' : 'Subiu num palco'} pela primeira vez, ${em(h.br)}`, '🎙️'); }
  if (g === 0 && !h.fz && o.R.every(r => r.n < 2)) h.fz = G.year;
  // o bordão
  const bk = h.b && o.L.indexOf(h.b[0] + ':' + h.b[1]); if (h.b && bk >= 0) h.b[4]++;
  const cand = o.R.map((r, i) => i).filter(i => o.R[i].n >= 3 && o.R[i].q.b).sort((x, y) => o.R[y].s - o.R[x].s)[0];
  if (cand != null && (!h.b || h.b[4] > 6 || !acha(G, h.b[0] + ':' + h.b[1])) && (h.n >= 2 || g >= 4) && B.chance(.6)) { const [f, j] = o.L[cand].split(':'); h.b = [f, +j, o.R[cand].q.b.replace(/“([^“”]*)”/g, '‘$1’'), G.year, 0]; xs.push(`Pegou. As pessoas saíram repetindo “${h.b[2]}” Você tem um bordão.`); B.memory(`Ganhou um bordão: “${h.b[2]}”`, '📣'); }
  // dinheiro
  let v = B.price(CHAPEU[o.v][g] * (o.fm && o.v ? 2 : 1)), lin = '';
  if (o.v >= 2 && v) v = B.sys.special && B.sys.special.starEarn ? B.sys.special.starEarn(v) : (B.earn(v), v); else if (v) B.earn(v);
  if (o.v === 0) lin = v ? `O chapéu passou e voltou com ${B.fmt(v)}${id(G) < 18 ? ' e um lanche por conta da casa' : ''}.` : 'O chapéu passou e voltou com um botão.'; if (v && o.v === 0 && o.fm && id(G) >= 18) lin = fresh('fmc', [`O chapéu passou e voltou com ${B.fmt(v)} e dois guardanapos para você autografar.`, `O chapéu voltou com ${B.fmt(v)} e um bilhete: “me liga, tenho um projeto”.`, `O chapéu passou e voltou com ${B.fmt(v)}. Um senhor pôs uma nota de dez e pediu troco e foto.`, `${B.fmt(v)} no chapéu. O dono do bar emoldurou o chapéu.`]); else if (o.v < 4) lin = o.v < 2 && v && !o.fm && B.rico(G) && B.chance(.5) ? fresh('ccr', [`Cachê: ${B.fmt(v)}. Contaram duas vezes na sua frente. Você contou a terceira.`, `Cachê: ${B.fmt(v)}. É o único dinheiro do ano que você sabe de cabeça.`, `Cachê: ${B.fmt(v)}, num envelope. Você guardou o envelope.`]) : `Cachê: ${B.fmt(v)}.`;
  o.d = lin;
  B.stat('hap', [-5, -2, 2, 4, 7, 10][g]); if (o.v && g >= 3) { B.fame([0, 1, 2, 6][o.v]); B.followers([0, 150, 2500, 60000][o.v] * (g - 1)); }
  // o caminho
  if (h.lv === 0 && h.r >= 18 && h.n >= 3 && id(G) >= 18) { h.lv = 1; xs.push(`O homem do balcão era o dono da ${HU.CASA}. Lá cobram ingresso. Ele quer você num sábado.`); B.memory(`Foi chamad${B.o()} para a ${HU.CASA}`, '🎟️'); }
  else if (h.lv === 1 && h.r >= 50) { h.lv = 2; xs.push(`Uma produtora deixou um cartão: ${HU.TEATRO}, seiscentos lugares, o seu nome no letreiro. ${famoso(G) ? '“O nome enche”, ela disse. “Eu quero ver se a piada segura.”' : 'Confirmou a grafia duas vezes.'}`); B.memory(`Ganhou um letreiro no ${HU.TEATRO}`, '🎭'); }
  if (o.v === 3) { h.es = { y: G.year, t: o.t, g }; B.memory(`Gravou o especial “${o.t}”`, '🎥'); xs.push(g >= 3 ? famoso(G) ? 'O especial saiu. Quem conhecia você de outra coisa agora sabe como é a sua família.' : 'O especial saiu. Gente que nunca te viu já sabe como é a sua família.' : 'O especial saiu numa terça. Quem achou gostou. Era preciso achar.'); }
  if (o.v === 4) { h.ul = G.year; B.stat('hap', 8); B.memory(`Fez uma última noite ${em(lugar(G, 4))}`, '🌙'); }
  h.h.push([G.year, o.v, o.a, g]); if (h.h.length > 12) h.h.shift();
  if (h.m && h.m[o.v]) delete h.m[o.v];
  // quem vem falar com você
  if (o.v !== 4) {
    const cit = o.L.map(k => acha(G, k)).map(x => x && x.c.a).filter(p => p && p.alive && HU.sai(G, p)), L = [];
    HU.S.forEach(q => { if (h.re.includes(q.k)) return; const p = q.r.length ? cit.find(z => q.r.includes(z.rel) && (!q.c || q.c(G, z))) : null; if (q.r.length ? p : (!q.c || q.c(G)) && g >= 2) L.push([q, p, q.r.length ? 6 * (q.w || 1) : 1]); });
    if (L.length && B.chance(ini ? 1 : .72)) { let t = B.rand(1, L.reduce((s, z) => s + z[2], 0)), z = L[0]; for (const w of L) { t -= w[2]; if (t <= 0) { z = w; break; } } o.q = { k: z[0].k, a: z[1] ? z[1].id : 0, p: z[1] ? o.L.find(k => { const x = acha(G, k); return x && x.c.a === z[1]; }) : '' }; h.re.push(z[0].k); if (h.re.length > 24) h.re.shift(); }
  }
  B.log(`🎙️ ${ini ? (palcoAntes(G) ? 'A sua primeira noite de comédia' : 'A sua primeira noite num palco') : o.v === 3 ? `A gravação do especial “${o.t}”` : o.v === 4 ? 'Uma última noite' : ['Uma noite de comédia', 'Três piadas', 'Você e um microfone', 'Mais uma noite em pé'][G.year % 4]}, ${em(lugar(G, o.v, o.a))}${o.v === 4 ? '' : ': ' + (a.n[0].toLowerCase() + a.n.slice(1))}. ${o.v === 4 ? 'Você fechou com a primeira piada que contou na vida.' : fimDe(g, G.year) + '.'}${lv0 !== h.lv ? ' Tem gente querendo mais.' : ''}`, g >= 3 ? 'good' : g === 0 ? 'bad' : '');
  o.f = 'f'; if (g === 5 && o.v !== 4 && B.confetti) B.confetti();
};
const LAB = ['Abriu', 'Meio', 'Fechou'];
const cartaz = (G, o) => { const q = o.R[o.v === 4 ? 2 : o.m].q, a = HU.PA[o.a]; return `<div class="hu-ct"><small>${esc(lugar(G, o.v, o.a))} · ${G.year}${o.v === 4 ? '' : ' · ' + esc(a.n)}</small><h3>${esc(o.v === 4 ? 'Uma última noite' : o.v === 3 ? `“${o.t}”` : fimDe(o.g, G.year))}</h3><p>${esc(q.s)}</p><p class="f">${esc(q.p)}</p><div class="hu-md">${o.R.map((r, i) => `<div><u>${[0, 1, 2, 3].map(n => `<i${r.n > n ? ` style="background:${COR[r.n]}"` : ''}></i>`).join('')}</u>${LAB[i]}: ${NOTA[r.n]}</div>`).join('')}</div></div>`; };
const pagaPausa = (G, o) => { const p = .32 + G.hu.sk * .004; return B.chance(p) ? 'certo' : B.chance(.5) ? 'cedo' : 'tarde'; };
const vNoite = HU.vNoite = () => {
  const G = B.G, o = G && G.hu && G.hu.o; if (!o) return null;
  const a = HU.PA[o.a], tt = o.v === 3 ? 'Gravação' : o.v === 4 ? 'Uma última noite' : lugar(G, o.v, o.a), x = o.i < 3 ? acha(G, o.L[o.i]) : null, q = x ? pecas(x, x.j) : null, sai = { icon: '🚪', t: 'Ir para casa', fn: () => { G.hu.o = null; if (B.save) B.save(); UI().back(); } };
  if (!q && /[srxy]/.test(o.f) && !(o.f === 'r' && o.R[o.i])) { G.hu.o = null; return null; } // a vida mudou no meio (a pessoa citada se foi): a noite se desfaz sem conta
  if (o.f === 's') {
    const lab = ['Primeira', 'Segunda', 'Para fechar'][o.i];
    const top = palco(G, o, '') + (o.i ? '' : `<p class="hu-a">${esc(o.e)}</p>`) + (o.i === 2 && o.v === 4 ? `<p class="hu-a">Você guardou esta para o fim. É a primeira que contou na vida, em ${G.hu.p1.y}.</p>` : '') + `<p class="hu-s">${esc((o.v === 4 && o.i === 2 ? G.hu.p1.s : q.s).replace(/([a-zà-ú])$/, '$1…'))}</p>`;
    if (o.i < 2) return { title: tt, top, items: [{ icon: '🎙️', t: 'Soltar o final', s: lab + ' de três', hot: true, fn: () => passo((g, w) => solta(g, w)) }] };
    return { title: tt, top: top + `<p class="hu-dc" aria-live="polite">${pausaT(G, o)}</p><button type="button" class="hu-bt" aria-label="Segurar a pausa: aperte e segure, solte para contar o final">Segurar a pausa</button>`, items: [{ icon: '💬', t: 'Contar sem segurar', s: 'O tempo sai como sair', fn: () => passo((g, w) => solta(g, w, pagaPausa(g, w))) }], mount: segura };
  }
  if (o.f === 'r') {
    const r = o.R[o.i], ap = o.x && !o.x.ok && o.i === o.x.d;
    return { title: tt, top: palco(G, o, '', r.n) + `<p class="hu-s">${esc(r.q.s)}</p><p class="hu-p">${esc(r.q.p)}</p><p class="hu-r" aria-live="polite">${esc(r.t)}</p>`, items: [{ icon: o.i === 2 ? '🌙' : ap ? '👀' : '🎙️', t: o.i === 2 ? 'Agradecer e descer' : ap ? ['Espera. O que foi isso?', 'Tem alguém na porta', 'Olhar para a plateia', 'Um barulho na terceira mesa'][G.year % 4] : o.i ? 'A última' : 'A segunda', hot: true, fn: () => passo((g, w) => { if (w.i === 2) fecha(g, w); else if (ap) w.f = 'x'; else { w.i++; w.f = 's'; } }) }] };
  }
  if (o.f === 'x' || o.f === 'y') {
    const d = HU.I.find(z => z.k === o.x.k), c = { a: G.npcs.find(p => p.id === o.x.p) };
    if (o.f === 'x') return { title: tt, top: palco(G, o, o.x.k === 'luz' ? 'hu-esc' : '') + `<p class="hu-s">${esc(HU.tx(d.t, c))}</p>`, items: d.o.map(p => ({ icon: '🎙️', t: p[0], fn: () => passo((g, w) => { const ok = B.chance(p[1] + g.hu.sk * .002); w.bo = ok ? p[2] : p[4]; w.x.ok = 1; w.x.t = HU.tx(ok ? p[3] : p[5], c); w.x.n = ok ? 3 : 1; if (d.fx) d.fx(g); w.f = 'y'; }) })) };
    return { title: tt, top: palco(G, o, o.x.k === 'luz' ? 'hu-esc' : '', o.x.n) + `<p class="hu-s">${esc(o.x.t)}</p>`, items: [{ icon: '🎙️', t: o.i ? 'A última' : 'A segunda', hot: true, fn: () => passo((g, w) => { w.i++; w.f = 's'; }) }] };
  }
  if (o.f === 'f') {
    const L = [];
    if (o.v === 4) L.push(`Na terceira fila tinha uma cadeira que ninguém ocupou. ${G.npcs.some(p => p.rel === 'mae' && !p.alive) ? 'O garçom explicou para quem perguntava: “essa é da mãe del' + B.g('e', 'a') + '”.' : 'O garçom disse que era para o casaco. Não tinha casaco.'}`, 'Você desceu devagar. O estrado rangeu, para avisar.');
    else { if (o.v !== 3) { const P = a.f[o.g >= 3 ? 0 : 1].split('¦'); L.push(o.fi || HU.tx(P[(G.hu.n + G.year) % P.length], {})); } L.push(o.d); if (o.fm) { const E = o.g >= 3 ? FMB : FMR; L.push(E[(G.hu.n + G.year) % E.length]); } }
    return { title: tt, top: cartaz(G, o) + L.concat(o.xs).filter(Boolean).map(t => `<p class="hu-r">${esc(t)}</p>`).join(''), items: [o.q ? { icon: '🚪', t: 'Na saída', s: 'Tem gente esperando', hot: true, fn: () => passo((g, w) => { w.f = 'q'; }) } : sai] };
  }
  const d = HU.S.find(z => z.k === (o.q && o.q.k)), p = o.q && G.npcs.find(z => z.id === o.q.a); if (!d || (d.r.length && !p)) { G.hu.o = null; return null; }
  const c = { a: p, p: o.q.p, v: B.fmt(B.price(1200)) }, cab = '';
  if (o.f === 'q') return { title: 'Na saída', top: cab + `<p class="hu-s">${esc(HU.tx(d.t, c))}</p>`, items: d.o.filter(z => !z[4] || z[4](G)).map(z => ({ av: p && p.rel !== 'pet' ? p : undefined, icon: p ? p.icon || '💬' : '💬', t: HU.tx(z[0], c), fn: () => passo((g, w) => { w.q.t = HU.tx(z[1], c); if (p && z[2]) B.bond(p, z[2]); if (z[3]) z[3](g, c); if (g.hu.px && g.hu.px[0] === '') g.hu.px[0] = 'de ' + p.first; w.f = 'z'; }) })) };
  return { title: 'Na saída', top: cab + `<p class="hu-s">${esc(o.q.t)}</p>`, items: [sai] };
};

// ==== O GESTO: segurar a pausa
let tic = 0;
function segura(body) {
  const b = body.querySelector('.hu-bt'), dc = body.querySelector('.hu-dc'), pal = body.querySelector('.hu-pal'), o = B.G.hu.o, a = HU.PA[o.a]; if (!b) return;
  let t0 = 0; clearInterval(tic);
  const DC = [[0, 'Você parou de falar.'], [Math.max(.5, a.p - .8), a.s, 1], [a.p + 1, a.q === 1 ? 'A pessoa tossiu.' : 'Alguém tossiu.']].concat(HU.DICAS.slice(1));
  const para = () => { clearInterval(tic); tic = 0; t0 = 0; b.classList.remove('on'); pal.classList.remove('hu-seg'); };
  const fim = () => { if (!t0) return; const t = (performance.now() - t0) / 1000; para(); if (!b.isConnected) return; if (t < .25) { dc.textContent = 'Segure mais. A plateia nem viu que você parou.'; return; } passo((g, w) => { if (w.f === 's' && w.i === 2) solta(g, w, medePausa(a, t)); }); };
  const vai = () => { if (t0) return; t0 = performance.now(); b.classList.add('on'); pal.classList.add('hu-seg'); b.textContent = '…'; dc.textContent = DC[0][1]; dc.classList.remove('ja'); let i = 0; tic = setInterval(() => { if (!b.isConnected) return para(); const t = (performance.now() - t0) / 1000; while (DC[i + 1] && t >= DC[i + 1][0]) { i++; dc.textContent = DC[i][1]; dc.classList.toggle('ja', !!DC[i][2]); } if (t > 10) fim(); }, 60); };
  b.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } vai(); });
  b.addEventListener('pointerup', fim); b.addEventListener('pointercancel', () => { para(); b.textContent = 'Segurar a pausa'; dc.textContent = SEGURA[0]; });
  b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) vai(); } }); b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fim(); } });
  b.addEventListener('blur', para);
}

// ==== A TELA DE ANTES: quem veio, e o que contar
let ver = 0, pag = 0, casa = null, falso = false;
const cheio = G => (B.used('hu_noite') >= 3 ? 'Três noites por ano. A quarta a sua vida ainda não escreveu.' : '');
const comeca = (G, v, m, fm, t) => {
  if (!B.limit('hu_noite', 3)) return UI().toast(cheio(G), '🎙️');
  const o = novaNoite(G, v, m, fm); if (t) o.t = t; if (B.save) B.save(); UI().push(vNoite);
};
const TIT = G => { const h = st(G), L = [h.b ? h.b[2].replace(/[!?….]+$/, '') : 'Não Era Para Rir', 'Foi Exatamente Assim', `${G.me.first} Pede Desculpa`]; return L; };
const vPalco = HU.view = () => {
  const G = B.G; if (!G) return null; const h = st(G);
  if (h.o && h.o.y !== G.year) h.o = null;
  if (casa == null || (casa < 3 && casa > h.lv) || (casa === 3 && !podeEsp(G))) casa = Math.min(h.lv, 2);
  if (h.o) return { title: 'O palco', top: palco(G, h.o, ''), items: [{ icon: '🎙️', t: 'Voltar para o palco', s: h.o.f === 'q' || h.o.f === 'f' || h.o.f === 'z' ? 'Ainda tem gente na porta' : 'O microfone ficou ligado', hot: true, fn: () => UI().push(vNoite) }, { icon: '🚪', t: 'Deixar para lá', s: 'Você sai pela cozinha. Ninguém comenta', fn: () => { h.o = null; if (B.save) B.save(); UI().refresh(); } }] };
  const fal = G.hu.ul && id(G) >= 80 ? ' A última já foi. Mas ninguém contou para o microfone.' : '', v = casa, m = v === 3 ? (mao(G, 2), h.m.e || (h.m.e = { a: 'especial', s: B.rand(1, 99999), c: [] })) : mao(G, v), a = HU.PA[m.a], items = [];
  m.c = m.c.filter(k => acha(G, k));
  const so = v === 3 || seco(G), todas = so || ver ? contadas(G) : ordena(G, m), POR_PAG = 7, np = Math.max(1, Math.ceil(todas.length / POR_PAG)); if (pag >= np) pag = 0;
  const L = todas.slice(pag * POR_PAG, pag * POR_PAG + POR_PAG), fm = famoso(G) && v === 0;
  const trio = `<div class="hu-tr">${['Abre', 'Meio', 'Fecha'].map((t, i) => { const x = m.c[i] && acha(G, m.c[i]); return `<div class="${x ? 'ok' : ''}"><b>${t}</b>${x ? `<i>${x.d.i}</i>${esc(x.t)}` : 'escolha'}</div>`; }).join('')}</div>`;
  const abre = h.n ? '' : id(G) < 18 ? ' Você assinou a lista do microfone aberto. Quem cuida de você assinou embaixo.' : ' Tem uma lista na parede para quem quiser subir. Você pôs o seu nome.';
  const top = palco(G, { a: m.a, v }, '') + `<p class="hu-a"><b>${esc(lugar(G, v, m.a))}.</b>${esc(abre)} ${esc(a.de)}${esc(fal)}</p>`;
  if (h.lv >= 1) items.push({ icon: '📍', t: 'Onde', seg: ['Bar', 'Clube', 'Teatro'].slice(0, h.lv + 1).map((t, i) => ({ t, on: v === i, fn: () => { casa = i; pag = 0; UI().refresh(); } })).concat(podeEsp(G) ? [{ t: 'Especial', on: v === 3, fn: () => { casa = 3; pag = 0; UI().refresh(); } }] : []) });
  if (fm) items.push({ icon: '🧢', t: 'Como entrar', s: falso ? 'De boné, com um nome que não existe. A risada vai ser sua.' : 'Com o seu nome. Eles vão rir antes da piada.', seg: [{ t: 'Meu nome', on: !falso, fn: () => { falso = false; UI().refresh(); } }, { t: 'Nome falso', on: falso, fn: () => { falso = true; UI().refresh(); } }] });
  if (G.npcs.some(p => !p.alive && G.year - (p.deathYear || 0) <= 1 && ['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo'].includes(p.rel))) items.push({ note: `Você está de luto. Este ano não precisa de piada. O microfone espera.` });
  if (seco(G)) items.push({ note: 'O caderninho está em branco este ano. Só dá para contar o que você já contou.' });
  if (v === 3) items.push({ note: 'No especial vale o que já foi testado. A plateia da gravação quer ver as suas melhores.' });
  items.push({ html: trio });
  if (h.n && !so) items.push({ icon: '📓', t: 'O que contar', seg: [{ t: 'Da vida', on: !ver, fn: () => { ver = 0; pag = 0; UI().refresh(); } }, { t: 'Já contadas', on: !!ver, fn: () => { ver = 1; pag = 0; UI().refresh(); } }] });
  L.forEach(x => {
    const n = m.c.indexOf(x.k), q = ver || so ? pecas(x, x.j) : null;
    items.push({ icon: x.d.i, t: q ? q.p : x.t, s: q ? `${x.t} · ${vez(x.u)}` : sobre(G, x), r: n >= 0 ? n + 1 + 'ª' : '', cls: n >= 0 ? 'in' : '', fn: () => { const i = m.c.indexOf(x.k); if (i >= 0) m.c.splice(i, 1); else if (m.c.length < 3) { const f = m.c.findIndex(k => k.split(':')[0] === x.d.k && !ver && !so); if (f >= 0) m.c.splice(f, 1); m.c.push(x.k); } else return UI().toast('Já são três. Toque numa escolhida para tirar.', '🎙️'); UI().refresh(); } });
  });
  if (!L.length) items.push({ empty: 'Nada aqui ainda. Primeiro acontece, depois você conta.' });
  if (np > 1) items.push({ icon: '🔁', t: 'Outras ideias', s: `${todas.length} no caderninho`, cls: 'slim', fn: () => { pag = (pag + 1) % np; UI().refresh(); } });
  const ch = cheio(G), falta = 3 - m.c.length;
  if (v === 3 && !falta && !ch) { TIT(G).forEach(t => items.push({ icon: '🎥', t: `Gravar “${t}”`, s: 'Este vai ser o nome do especial', hot: true, fn: () => comeca(G, 3, m, 0, t) })); }
  else items.push({ icon: '🎙️', t: 'Subir no palco', s: ch || (falta ? `Escolha mais ${falta === 1 ? 'uma' : falta === 2 ? 'duas' : 'três'}` : `Na ordem em que você tocou${v ? '' : fm && falso ? ', como ' + B.g(...HU.FALSO[G.birthYear % HU.FALSO.length]) : ''}`), hot: !falta && !ch, dis: !!falta || !!ch, cls: falta || ch ? '' : 'hu-ir', fn: () => comeca(G, v, m, fm && !falso) });
  if (h.n) items.push({ icon: '📓', t: 'Caderninho', s: `${h.n} ${h.n === 1 ? 'noite' : 'noites'}${h.b ? ' · “' + h.b[2] + '”' : ''}`, go: true, fn: () => UI().push(vCad) });
  return { title: 'O palco', top, items };
};
const podeEsp = G => { const h = st(G); return h.lv >= 2 && h.r >= 80 && h.n >= 10 && !h.es && contadas(G).length >= 3; };
const seco = G => !!(G.hu && G.hu.se === G.year);
const vCad = () => {
  const G = B.G, h = st(G), items = [], L = contadas(G);
  items.push({ html: `<div class="hu-cd"><p>${h.r < 18 ? 'No bar já sabem o que você bebe.' : h.r < 50 ? 'Já tem gente que vem por sua causa.' : h.r < 80 ? 'Outros comediantes ficam para te ver.' : 'Quando você entra, os outros fecham o caderninho.'}</p><small>${h.n} ${h.n === 1 ? 'noite' : 'noites'} · respeito ${Math.round(h.r)} de 100</small></div>` });
  if (h.b) items.push({ h: 'Bordão' }, { html: `<div class="hu-cd"><p>“${esc(h.b[2])}”</p><small>Pegou em ${h.b[3]}</small></div>` });
  if (h.es) items.push({ h: 'Especial' }, { html: `<div class="hu-cd"><p>“${esc(h.es.t)}”</p><small>Gravado em ${h.es.y} · ${fimDe(h.es.g, h.es.y).toLowerCase()}</small></div>` });
  if (h.p1) items.push({ h: 'A primeira de todas' }, { html: `<div class="hu-cd"><p>${esc(h.p1.s)}</p><p>${esc(h.p1.p)}</p><small>${esc(h.br || '')}, ${h.p1.y}</small></div>` });
  if (L.length) items.push({ h: 'As suas piadas', r: String(L.length) }); L.slice(0, 40).forEach(x => { const q = pecas(x, x.j); items.push({ html: `<div class="hu-cd"><p>${esc(q.s)}</p><p>${esc(q.p)}</p><small>${esc(x.t)} · ${vez(x.u)} · melhor noite: ${NOTA[h.u[x.k][2]]}</small></div>` }); });
  items.push({ h: 'Noites' }); h.h.slice().reverse().forEach(n => items.push({ html: `<div class="hu-cd"><small>${n[0]} · ${esc(lugar(G, n[1], n[2]))}</small><p>${esc((HU.PA[n[2]] || {}).n || '')}: ${fimDe(n[3], n[0]).toLowerCase()}</p></div>` }));
  return { title: 'Caderninho', items };
};

// ==== ONDE FICA
const pode = G => id(G) >= 16 && !G.prison && !(B.away && B.away()) && !(G.rs && G.rs.in);
B.addMenu('career', { id: 'hu_palco', order: 33, min: 16, cond: pode, item: G => ({ _m: 'hu_palco', icon: '🎙️', t: 'Palco aberto', s: G.hu && G.hu.n ? (G.hu.b ? `“${G.hu.b[2]}”` : `${G.hu.n} ${G.hu.n === 1 ? 'noite' : 'noites'} de comédia`) : 'Contar a sua vida no microfone', busca: 'comédia comedia piada humor humorista comediante stand-up standup bar microfone rir caderninho bordão', go: true, hot: !!(G.hu && G.hu.o && G.hu.o.y === G.year), fn: () => { ver = 0; pag = 0; casa = null; UI().push(vPalco); } }) });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'hu', de: ['career', 'hu_palco'], tela: /^O palco$/, ja: G => !!(G.hu && G.hu.n),
  ok: G => (!pode(G) || id(G) > 78 ? 0 : B.trait('carismatico') || (G.flags.fired && G.me.hap < 60) || G.flags.divorces || B.trait('azarado') ? 3 : id(G) >= 18 ? 1 : 0), t: [
    () => '🎙️ Você contou uma desgraça sua no almoço e a mesa parou de comer para rir. “Você devia contar isso num palco.” O bar da esquina tem um, às quintas.',
    () => '🎙️ No bar da esquina tem um cartaz: “Microfone aberto. Traga a sua vida”. Embaixo, à caneta: “a de sexta passada foi triste, mas valeu”.'] });

// ==== O QUE O PALCO DEVOLVE
B.on('year', G => {
  const h = G.hu; if (!h || !h.n) return; if (h.o) h.o = null; if (h.m && h.m.y !== G.year) h.m = null;
  if (h.b && G.year > h.b[3] && G.year - (h.y || 0) <= 12 && !G.prison && !(B.away && B.away()) && B.chance(.14)) B.cor({ k: 'hu_bor', p: 2, fn: () => HU.tx(fresh('bor', HU.BOR), { x: h.b[2] }).replace(/([!?…])” (?=[a-z])/g, '$1” ') });
});
const ev = (o, c) => { const e = B.ev(Object.assign({ p: .1, icon: '🎙️' }, o)); if (c) B.evCap(e, c); return e; };
const sk = (G, n) => { st(G).sk = cl(st(G).sk + n); };
ev({ id: 'hu_seca', min: 20, max: 78, p: .1, once: true, dx: 'O ano sem graça', title: 'A página em branco', cond: G => ativo(G) && G.hu.n >= 8 && G.hu.y >= G.year - 1,
  text: 'Você sentou com o caderninho e não veio nada. Uma semana, um mês. Você olha para a vida e ela está ali, normal, sem final. A última coisa escrita é “pão”, e era para comprar.',
  choices: [{ t: 'Forçar', sub: 'Escrever todo dia, venha o que vier', fx: G => { G.hu.se = G.year; B.stat('hap', -4); return 'Você escreveu trezentas páginas. Uma era boa. Era a do pão.'; } }, { t: 'Parar um ano', sub: 'E ir viver', fx: G => { G.hu.se = G.year; B.stat('hap', 2); return 'Você guardou o caderninho na gaveta e foi viver sem prestar atenção. Dá um certo medo.'; } }] });
ev({ id: 'hu_volta', chain: true, min: 20, max: 90, p: 1, once: true, dx: 'A graça voltou', title: 'A fila do cartório', cond: G => !!(G.hu && G.hu.se && G.year > G.hu.se && !G.prison),
  text: 'Fila do cartório. Senha 412, painel no 87. Um homem na sua frente pergunta se ali era a fila. Você disse que era. Ele perguntou de quê. Ninguém sabia. E você sentiu uma coisa conhecida subir pela garganta.',
  choices: [{ t: 'Anotar na senha', fx: G => { sk(G, 10); B.stat('hap', 8); B.memory('A graça voltou, na fila do cartório', '📓'); return 'Você escreveu nos dois lados da senha 412. Quando chamaram o seu número, você não ouviu. Pegou outra: 688.'; } }, { t: 'Contar para a fila', fx: G => { sk(G, 8); B.stat('hap', 10); B.memory('A graça voltou, na fila do cartório', '📓'); return 'A fila riu. O 131 riu tanto que perdeu a vez. Era a sua primeira plateia em muito tempo, e nenhuma podia ir embora.'; } }] });
ev({ id: 'hu_ladra', min: 18, max: 80, p: .09, once: true, dx: 'A sua piada, na boca de outro', title: 'Essa eu conheço', cond: G => ativo(G) && G.hu.n >= 6 && G.hu.p1 && !seco(G),
  text: 'Você entrou num bar qualquer e tinha um rapaz no palco. Ele respirou e contou a sua piada. A sua. Com a sua pausa. Trocou o seu nome pelo dele, e a casa riu.',
  choices: [{ t: 'Falar o final junto com ele', fx: G => { G.hu.r = cl(G.hu.r + 4); return 'Vocês dois disseram o final ao mesmo tempo, um em cada ponta do bar. A casa riu o dobro. Ele ficou da cor do copo.'; } }, { t: 'Pagar uma bebida para ele', fx: G => { B.stat('karma', 4); sk(G, 3); return '“É sua?”, ele perguntou. “Era.” Você ensinou a ele o que estava errado: ele respirava antes da hora. Três meses depois ele apareceu com uma piada dele, e era boa.'; } }, { t: 'Ir embora', fx: G => { B.stat('hap', -2); return 'Na calçada dava para ouvir a risada. Era estranho ter saudade de uma coisa que aconteceu com você.'; } }] });
const PEDE = [['No dentista', 'A sua boca está aberta, com dois algodões e um ferrinho. O dentista descobriu quem você é. “Conta uma!”', 'Você contou só com as vogais. Ele riu na hora certa. Dentista entende vogal.'], ['Na blitz', 'O guarda leu o seu nome no documento, chamou o colega, chamou a colega. São duas da manhã. “Conta uma aí.”', 'Você contou a do guarda. Deu para ver que a colega queria rir. O farol estava queimado mesmo.'], ['No casamento', '“Alguém aqui tem algo a dizer?” O padre estava olhando para você. A igreja também. Alguém falou “vai, conta uma”.', 'Você contou uma de casado. O noivo riu. A noiva olhou para o noivo. O casamento atrasou nove minutos.'], ['Na sala de espera', 'Sala de espera cheia, todos com exame na mão. Uma senhora te reconhece: “você não é aquela pessoa engraçada? Anima a gente”.', 'Você começou baixinho. No fim, a recepcionista não chamava mais ninguém. O médico saiu para ver por que ninguém entrava.'], ['No elevador', 'O elevador parou entre o quarto e o quinto. Oito pessoas. Alguém te olha: “bom, pelo menos tem você”.', 'Foram cinquenta minutos, a sua noite mais longa. Quando a porta abriu, uma moça pediu para esperar o final.']];
ev({ id: 'hu_conta', min: 18, max: 84, p: .07, dx: 'Pediram uma piada', cond: G => ativo(G) && (G.hu.lv >= 1 || G.hu.b), setup: () => { const i = fresh('pede', [0, 1, 2, 3, 4]); return { i }; },
  title: (G, c) => PEDE[c.i][0], text: (G, c) => PEDE[c.i][1], choices: [{ t: 'Contar uma', fx: (G, c) => { B.stat('hap', 3); sk(G, 2); return PEDE[c.i][2]; } }, { t: 'Dizer que hoje não', fx: G => { B.stat('hap', -1); return '“Ih, pessoalmente nem é engraçad' + B.o() + '.” Isso foi dito a meio metro de você. E foi a única risada.'; } }] }, { cd: 7, max: 3 });
ev({ id: 'hu_camiseta', min: 18, max: 82, p: .14, once: true, dx: 'O bordão na camiseta', title: 'Alguém está vendendo você', icon: '👕', cond: G => !!(ativo(G) && G.hu.b && G.hu.lv >= 1), setup: G => ({ x: G.hu.b[2] }),
  text: (G, c) => `Na feira tem uma barraca de camiseta com o seu bordão: “${c.x}” Três cores. ${famoso(G) ? 'Você estava de boné, e a moça não olhou duas vezes.' : 'A moça não reconheceu você.'} Ofereceu desconto.`,
  choices: [{ t: 'Fazer a oficial', fx: G => { const v = B.price(9000); B.earn(v); return `A oficial vendeu bem: ${B.fmt(v)}. A da feira vendeu mais. A da feira tinha um erro de português, e as pessoas gostavam do erro.`; } }, { t: 'Comprar uma', sub: () => B.fmt(B.price(35)), cond: () => B.cash() >= B.price(35), fx: G => { B.money(-B.price(35)); B.stat('hap', 4); return 'Você usa para dormir. Encolheu na primeira lavagem, e agora só dá para ler a metade. A metade também é engraçada.'; } }, { t: 'Contar quem você é', fx: G => { B.stat('hap', 2); B.stat('karma', 2); return '“Ah, é você? Está meio parado, viu. O do papagaio sai mais.” Vocês almoçaram juntos. Ela explicou o mercado.'; } }] });
// aos oitenta
const montaUltima = G => {
  const h = st(G); let L = contadas(G).map(x => x.k); if (L.length < 3) L = L.concat(ordena(G, { s: 1 }).map(x => x.k).filter(k => !L.includes(k)));
  if (L.length < 3 || !h.p1) return false;
  novaNoite(G, 4, { a: 'ultima', c: L }, 0); return true;
};
ev({ id: 'hu_ultima', chain: true, min: 80, max: 104, p: .4, once: true, icon: '🌙', dx: 'Uma última noite', title: 'O telefone do bar', cond: G => !!(G.hu && G.hu.n >= 3 && G.hu.p1 && !G.hu.ul && !G.prison && !(B.away && B.away())),
  text: G => `Ligaram ${em((B.G.hu && B.G.hu.br) || 'bar', 'd')}. Vão reformar. Antes de tirar o estrado, o dono quer uma última noite, com quem subiu ali primeiro e não desistiu. “A lista é curta”, ele disse. “É você.”`,
  choices: [{ t: 'Subir mais uma vez', fx: G => { if (!montaUltima(G)) { B.G.hu.ul = B.G.year; return 'Você foi, sentou no estrado e contou só uma. A primeira. Bastou.'; } setTimeout(() => { if (B.ui && B.G === G && !G.dead && G.hu.o && B.ui.cur === 'game') B.ui.open(vNoite); }, 500); return `Você pôs a camisa boa. O dono foi te buscar em casa, para você não ter que procurar vaga. No carro ele perguntou se você estava nervos${B.o()}. Estava.`; } }, { t: 'Ir, mas ficar na plateia', fx: G => { G.hu.ul = G.year; B.stat('hap', 8); return 'Você sentou na terceira fila. Uma moça de vinte anos subiu tremendo e contou uma sobre a mãe dela. Você riu alto, para puxar os outros.'; } }] });
HU.testa = { solta, medePausa, passo };
HU.ativo = G => !!(G.hu && G.hu.lv >= 1 && G.year - (G.hu.y || 0) <= 3);
})();
