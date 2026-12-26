/* BoboLife — 📨 viva a minha vida (código, começo, placar). O começo de uma vida e o que fizeram dela cabem num texto curto, de copiar e colar.
   Nada aqui usa a internet, e nada que vem de fora é confiável: DL.le devolve só campos conferidos (número no limite, texto no alfabeto da casa,
   que não tem < > & nem aspas retas) ou { erro }. Quem mostra na tela ainda passa tudo por B.esc.
   ALF, TREINO, a ordem dos campos e as contas de `modelo` são o formato do código: mudou uma vírgula, os códigos já mandados não abrem.
   Para mudar o formato: outra VERSAO, e a leitura da antiga continua aqui. */
'use strict';
(function () {
const B = window.B; B.sys = B.sys || {};
const DL = B.sys.desafio = {};
const X = DL.X = B.sys._desafioTxt || {}, VERSAO = '1', MARCA = 'VIVA', MAX = 900; // MAX: letras de um código, com folga (o normal fica entre 200 e 400)

// ======================================================================
// LETRAS: cada texto vira escolhas de sim ou não, e um modelo treinado com frases do jogo gasta pouco com as prováveis (codificação aritmética)
// ======================================================================
const A62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const ALF = '\u0000\u0001 abcdefghijklmnopqrstuvwxyzáàâãäåæçéèêëíìîïñóòôõöøœúùûüýÿßžščćłńśżźğşőűřěůďťňāēīōūąęıðþ0123456789.,;:!?\'-()“”‘’…%$+#ºª°—€@'; // 0 = acabou, 1 = a próxima é maiúscula
const IX = new Map([...ALF].map((c, i) => [c, i])); IX.delete('\u0000'); IX.delete('\u0001'); IX.delete('@'); // @ fica só marcando o lugar
const LIVRE = c => IX.has(c) || (c.length === 1 && c !== c.toLowerCase() && IX.has(c.toLowerCase()) && c.toLowerCase().toUpperCase() === c);
// o texto como ele chega do outro lado: só o que o alfabeto tem, num espaço só, até n letras
const limpa = DL.limpa = (s, n, nome) => {
  s = String(s == null ? '' : s).slice(0, 400).replace(/["«»]/g, (c, i, t) => (c === '«' || (c === '"' && (i === 0 || /\s/.test(t[i - 1]))) ? '“' : '”')).replace(/[´`]/g, "'").replace(/–/g, '—');
  try { s = s.normalize('NFC'); } catch (e) { }
  s = [...s].map(c => (LIVRE(c) ? c : /\s/.test(c) ? ' ' : '')).join('').replace(/ +/g, ' ').trim();
  if (nome) return s.replace(/[^\p{L}\p{N}' .-]/gu, '').replace(/ +/g, ' ').slice(0, n).trim();
  if (s.length > n) { s = s.slice(0, n - 1); const i = s.lastIndexOf(' '); s = (i > n * 0.6 ? s.slice(0, i) : s).replace(/[\s,;:—-]+$/, '') + '…'; }
  return s;
};
const base = new Map(); // o modelo já treinado; cada código escreve por cima, num mapa só dele
const modelo = () => {
  const cima = new Map(), pega = k => cima.get(k) || base.get(k);
  // chance de o próximo passo ser 1, do contexto mais curto ao mais comprido. Só + - * / : dá igual em todo aparelho
  const prob = (h, no) => { let p = 0.5; for (let o = 0; o < 4; o++) { const c = pega((h[o] * 128 + no) * 4 + o); if (c) p = (c[1] + p * 0.9) / (c[0] + c[1] + 0.9); } return Math.min(65000, Math.max(536, Math.floor(p * 65536))); };
  const conta = (h, no, b, onde, peso) => { for (let o = 0; o < 4; o++) { const k = (h[o] * 128 + no) * 4 + o, c = pega(k) || [0, 0], n = [c[0], c[1]]; n[b] += peso; onde.set(k, n); } };
  return { prob, aprende: (h, no, b) => conta(h, no, b, cima, 2), treina: (h, no, b) => conta(h, no, b, base, 1) };
};
const hist = tipo => [0, 120 + tipo, 120 + tipo, 120 + tipo], anda = (h, s) => { h[3] = (h[2] % 16384) * 128 + s; h[2] = h[1] * 128 + s; h[1] = s; };
const letras = s => { const r = []; for (const c of s) { if (IX.has(c)) r.push(IX.get(c)); else r.push(1, IX.get(c.toLowerCase())); } return r.concat(0); };
const treina = () => { if (base.size) return; const m = modelo(); for (const [tipo, frases] of X.TREINO) for (const f of frases.split('|')) { const h = hist(tipo); for (const s of letras(limpa(f, 200))) { let no = 1; for (let i = 6; i >= 0; i--) { const b = s >> i & 1; m.treina(h, no, b); no = no * 2 + b; } anda(h, s); } } };

const escreve = () => {
  treina(); let a = 0, z = 0xffffffff; const m = modelo(), out = [];
  const bit = (b, p) => { const r = z - a, meio = a + Math.floor(r / 65536) * p + Math.floor((r % 65536) * p / 65536); if (b) z = meio; else a = meio + 1; while (Math.floor(a / 16777216) === Math.floor(z / 16777216)) { out.push(Math.floor(a / 16777216)); a = (a % 16777216) * 256; z = (z % 16777216) * 256 + 255; } };
  return {
    n: (v, bits) => { v = Math.min(2 ** bits - 1, Math.max(0, Math.round(+v || 0))); for (let i = bits - 1; i >= 0; i--) bit(Math.floor(v / 2 ** i) % 2, 32768); },
    t: (s, tipo, max) => { const h = hist(tipo); for (const x of letras(limpa(s, max, tipo < 2))) { let no = 1; for (let i = 6; i >= 0; i--) { const b = x >> i & 1; bit(b, m.prob(h, no)); m.aprende(h, no, b); no = no * 2 + b; } anda(h, x); } },
    fim: () => { const c = Math.ceil(a / 16777216); if (c * 16777216 <= z) out.push(c); else out.push(Math.floor(a / 16777216), 255); while (out.length && !out[out.length - 1]) out.pop(); return out; }
  };
};
const leitor = by => {
  treina(); let a = 0, z = 0xffffffff, x = 0, i = 0; const m = modelo(), prox = () => by[i++] || 0; for (let k = 0; k < 4; k++) x = x * 256 + prox();
  const bit = p => { if (i > by.length + 12) throw new Error('acabou'); const r = z - a, meio = a + Math.floor(r / 65536) * p + Math.floor((r % 65536) * p / 65536), b = x <= meio ? 1 : 0; if (b) z = meio; else a = meio + 1; while (Math.floor(a / 16777216) === Math.floor(z / 16777216)) { a = (a % 16777216) * 256; z = (z % 16777216) * 256 + 255; x = (x % 16777216) * 256 + prox(); } return b; };
  return {
    n: bits => { let v = 0; for (let k = 0; k < bits; k++) v = v * 2 + bit(32768); return v; },
    t: (tipo, max) => { const h = hist(tipo); let s = '', alta = false; for (let k = 0; k < max * 2 + 4; k++) { let no = 1; for (let j = 0; j < 7; j++) { const b = bit(m.prob(h, no)); m.aprende(h, no, b); no = no * 2 + b; } const c = no - 128; anda(h, c); if (!c) return limpa(s, max, tipo < 2); if (c === 1) { alta = true; continue; } let l = [...ALF][c] || ''; if (l === '@') l = ''; if (alta && l.toUpperCase().length === 1) l = l.toUpperCase(); alta = false; s += l; } throw new Error('texto sem fim'); }
  };
};
// bytes <-> só letras e números, que nenhum aplicativo de mensagem enfeita nem quebra
const paraTexto = by => { let d = [0]; for (const b of [1].concat(by)) { let c = b; for (let i = 0; i < d.length; i++) { c += d[i] * 256; d[i] = c % 62; c = Math.floor(c / 62); } while (c) { d.push(c % 62); c = Math.floor(c / 62); } } return d.reverse().map(x => A62[x]).join(''); };
const paraBytes = s => { let d = [0]; for (const l of s) { let c = A62.indexOf(l); if (c < 0) return null; for (let i = 0; i < d.length; i++) { c += d[i] * 62; d[i] = c % 256; c = Math.floor(c / 256); } while (c) { d.push(c % 256); c = Math.floor(c / 256); } } d.reverse(); return d[0] === 1 ? d.slice(1) : null; };
const hash = DL.hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const soma = s => { let h = hash('dl' + s) % 14776336, r = ''; for (let i = 0; i < 4; i++) { r = A62[h % 62] + r; h = Math.floor(h / 62); } return r; };

// ======================================================================
// OS CAMPOS. escreveC/leC andam na mesma ordem, sempre
// ======================================================================
const CLS = ['pobre', 'media', 'rica', 'milionaria'];
const din = v => { v = Math.round(+v || 0); const neg = v < 0; v = Math.min(Math.abs(v), 999e12); let e = 0; while (v > 999) { v /= 10; e++; } v = Math.round(v); if (v > 999) { v = 100; e++; } return [neg && v ? 1 : 0, v, e]; };
const poeC = (w, c) => {
  w.n(c.g === 'f' ? 1 : 0, 1); w.t(c.n, 0, 16); w.t(c.s, 1, 22); w.n(c.ano - 1900, 10); w.n(c.d - 1, 5); w.n(c.m - 1, 4);
  w.n(c.pais.charCodeAt(0) - 65, 5); w.n(c.pais.charCodeAt(1) - 65, 5); w.n(hash(c.cid) % 4096, 12); w.n(c.real ? 1 : 0, 1);
  w.n(Math.max(0, CLS.indexOf(c.cls)), 3); w.n(c.tr.length, 2); c.tr.forEach(t => w.n(hash(t + 1) % 1024, 10)); c.at.forEach(v => w.n(v, 7));
  const a = c.av; w.n(a.skin, 3); w.n(a.hair, 3); w.n(a.style, 3); w.n(a.eye, 3); w.n(a.tx, 2); w.n(a.cs, 7); w.n(a.glasses, 1); w.n(a.beard, 1); w.n(a.freckles, 1);
  w.n(c.pais2.length, 2); c.pais2.forEach(p => { w.n(p.g === 'f' ? 1 : 0, 1); w.n(p.i, 6); w.n(p.fora ? 1 : 0, 1); w.t(p.n, 0, 14); w.t(p.s, 1, 18); });
  w.n(c.irm.length, 3); c.irm.forEach(p => { w.n(p.g === 'f' ? 1 : 0, 1); w.n(p.i, 5); w.t(p.n, 0, 14); }); w.n(c.avos.length, 3); c.avos.forEach(p => { w.n(p.g === 'f' ? 1 : 0, 1); w.n(p.i, 7); w.t(p.n, 0, 14); });
  w.n(c.sem, 24);
};
const poeP = (w, p) => {
  w.t(p.q, 0, 14); w.n(p.a, 7); din(p.w).forEach((v, i) => w.n(v, [1, 10, 4][i])); w.n(p.deus ? 1 : 0, 1); [p.cas, p.div, p.dem, p.pri].forEach(v => w.n(v, 3)); w.n(p.fil, 4);
  w.t(p.c, 5, 40); w.t(p.t, 4, 30); w.t(p.e, 3, 90); w.n(p.f.length, 2); p.f.forEach(f => { w.n(f[0], 7); w.t(f[1], 2, 56); });
};
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), REAL = () => B.MODES && B.MODES.some && B.MODES.some(m => m.id === 'royal');
const leC = r => {
  const c = { g: r.n(1) ? 'f' : 'm', n: r.t(0, 16), s: r.t(1, 22), ano: lim(r.n(10) + 1900, 1950, 2700), d: lim(r.n(5) + 1, 1, 28), m: lim(r.n(4) + 1, 1, 12) }, P = B.COUNTRIES;
  const pz = String.fromCharCode(65 + r.n(5) % 26, 65 + r.n(5) % 26), hc = r.n(12); c.pais = Object.prototype.hasOwnProperty.call(P, pz) ? pz : 'BR'; c.real = r.n(1) === 1 && REAL();
  const cls = r.n(3); c.cls = B.CLASSES.some(x => x.k === CLS[cls]) ? CLS[cls] : 'media'; const nt = r.n(2), T = Object.keys(B.TRAITS); c.tr = [];
  for (let i = 0; i < nt; i++) { const h = r.n(10), t = T.find(x => hash(x + 1) % 1024 === h); if (t && !c.tr.includes(t)) c.tr.push(t); } c.at = [0, 0, 0, 0].map(() => lim(r.n(7), 0, 100));
  c.av = { skin: r.n(3) % B.SKINS.length, hair: r.n(3) % B.HAIR_COLORS.length, style: r.n(3) % 6, eye: r.n(3) % B.EYES.length, tx: r.n(2), cs: r.n(7) % 100, glasses: !!r.n(1), beard: !!r.n(1), freckles: !!r.n(1) };
  const gente = (max, bits, a, b, extra) => { const n = r.n(bits); const l = []; for (let i = 0; i < n; i++) { const p = { g: r.n(1) ? 'f' : 'm', i: lim(r.n(max), a, b) }; if (extra) p.fora = r.n(1) === 1; p.n = r.t(0, 14); if (extra) p.s = r.t(1, 18); l.push(p); } return l; };
  c.pais2 = gente(6, 2, 15, 60, true).slice(0, 2); c.irm = gente(5, 3, 1, 25).slice(0, 5); c.avos = gente(7, 3, 34, 110).slice(0, 4); c.sem = r.n(24);
  // código feito à mão não faz família impossível (irmão da idade dos pais, avó mais nova que o filho), bebê que já nasce no fim nem nome sem letra. Os que o jogo faz passam iguais
  const ps = c.pais2.map(p => p.i), mx = Math.max(...ps, ps.length ? 0 : 26), mi = Math.min(...ps, 96); c.irm = c.irm.filter(p => p.i <= mx - 12); c.avos.forEach(p => { p.i = Math.max(p.i, ps.length ? mi + 14 : 0); }); c.at[1] = Math.max(30, c.at[1]); if (c.n && !/[\p{L}\p{N}]/u.test(c.n)) c.n = 'Alex';
  const L = P[c.pais].cities; c.cid = L.find(x => hash(x) % 4096 === hc) || L[c.sem % L.length]; return c;
};
const leP = r => {
  const p = { q: r.t(0, 14), a: lim(r.n(7), 0, 127) }, s = r.n(1), m = lim(r.n(10), 0, 999), e = lim(r.n(4), 0, 12); p.w = (s ? -1 : 1) * m * 10 ** e || 0; p.deus = r.n(1) === 1; [p.cas, p.div, p.dem, p.pri] = [0, 0, 0, 0].map(() => r.n(3)); p.div = Math.min(p.div, p.cas); p.fil = r.n(4); if (p.a < 12) p.cas = p.div = p.dem = p.pri = p.fil = 0;
  p.c = r.t(5, 40); p.t = r.t(4, 30); p.e = r.t(3, 90); const n = r.n(2); p.f = []; for (let i = 0; i < n; i++) { const a = r.n(7), t = r.t(2, 56); if (t && a <= p.a) p.f.push([a, t]); } return p;
};
// { c: começo, p: [placares] } → o código. Um placar é um desafio; dois, uma resposta (o último é sempre de quem mandou)
DL.faz = o => {
  const w = escreve(), ps = o.p.slice(0, 2); w.n(ps.length - 1, 1); poeC(w, o.c); ps.forEach(p => poeP(w, p)); const corpo = paraTexto(w.fim()), n = corpo.length; if (n > MAX) throw new Error('código comprido');
  return MARCA + VERSAO + A62[Math.floor(n / 62)] + A62[n % 62] + corpo + soma(corpo);
};
// Qualquer coisa que alguém colou → { c, p, cod } ou { erro: 'vazio' | 'nada' | 'copia' | 'novo' | 'pedaco' | 'torto' }. Nunca lança
const abre1 = s => {
  if (s[4] !== VERSAO) return { erro: /[2-9]/.test(s[4]) ? 'novo' : 'torto' }; const n = A62.indexOf(s[5]) * 62 + A62.indexOf(s[6]); if (!(n > 0) || n > MAX) return { erro: 'torto' };
  const corpo = s.slice(7, 7 + n), c4 = s.slice(7 + n, 11 + n); if (corpo.length < n || c4.length < 4) return { erro: 'pedaco' }; if (/[^0-9A-Za-z]/.test(corpo + c4) || soma(corpo) !== c4) return { erro: 'torto' };
  const by = paraBytes(corpo); if (!by) return { erro: 'torto' }; const r = leitor(by), k = r.n(1) + 1, o = { c: leC(r), p: [] }; for (let i = 0; i < k; i++) o.p.push(leP(r));
  if (!o.c.n) return { erro: 'torto' }; o.cod = s.slice(0, 11 + n); return o;
};
const visto = new Map();
DL.le = txt => {
  if (typeof txt !== 'string' || !txt.trim()) return { erro: 'vazio' }; txt = txt.slice(0, 6000); if (visto.has(txt)) return visto.get(txt);
  let pior = null; const junto = txt.replace(/[\s\u00ad\u200b-\u200f\u2060\ufeff]+/g, ''); // um aplicativo pode ter quebrado o código em linhas
  for (const t of [txt, junto]) for (let i = t.indexOf(MARCA), k = 0; i >= 0 && k < 6; i = t.indexOf(MARCA, i + 1), k++) { if (!/^VIVA\d[0-9A-Za-z]{2}/.test(t.substr(i, 7))) continue; let r; try { r = abre1(t.substr(i, MAX + 20)); } catch (e) { r = { erro: 'torto' }; } if (!r.erro) { if (visto.size > 30) visto.clear(); visto.set(txt, r); return r; } if (!pior || r.erro === 'novo') pior = r; }
  return pior || { erro: /BOBO[12]/.test(junto) ? 'copia' : /viva\d/i.test(junto) ? 'torto' : 'nada' };
};

// ======================================================================
// DE UMA VIDA PARA O CÓDIGO
// ======================================================================
const num = (v, z) => Math.min(z, Math.max(0, Math.round(+v || 0))), fl = (G, k) => num((G.flags || {})[k], 99), nm = (s, n) => limpa(s, n, true);
const acha = (pais, cid) => { const P = B.COUNTRIES; if (P[pais] && P[pais].cities.includes(cid)) return [pais, cid]; const k = Object.keys(P).find(x => P[x].cities.includes(cid)); return k ? [k, cid] : null; };
const avatar = a => { a = a || {}; return { skin: num(a.skin, 6), hair: num(a.hair, 7), style: num(a.style, 5), eye: num(a.eye, 5), tx: num(a.tx, 3), cs: num(a.cs, 99), glasses: !!a.glasses, beard: !!a.beard, freckles: !!a.freckles }; };
// a idade que a pessoa tinha no ano em que esta vida nasceu
const naEpoca = (p, G) => Math.round(p.alive !== false || p.deathAge == null ? p.age - G.me.age : p.deathAge - ((p.deathYear || G.year) - G.birthYear));
DL.comeco = G => {
  const me = G.me, h0 = (G.hist || []).find(h => h && h.a === 0), its = ((G.log || [])[0] && G.log[0].age === 0 && G.log[0].items) || [], tem = r => (its.find(i => i && r.test(String(i.t))) || {}).t || '';
  const cd = G.cd || {}, berco = (cd.morou || [])[0], m0 = ((G.moments || []).find(m => m && m.age === 0 && /^Nasceu em /.test(m.t)) || {}).t, onde = acha(cd.nk || (berco && berco.k) || G.country, cd.natal || (berco && berco.c) || (m0 || '').slice(10)) || acha('BR', (m0 || '').slice(10)) || acha(G.country, G.city) || ['BR', B.COUNTRIES.BR.cities[0]];
  const lt = tem(/^Traços de personalidade/), tr = Object.keys(B.TRAITS).filter(t => lt && lt.includes(B.TRAITS[t].icon)), sumiu = !!tem(/sumiu pra "comprar cigarro"/), gente = (r, a, z) => (G.npcs || []).filter(p => p && r.includes(p.rel) && p.first).map(p => ({ g: p.g === 'f' ? 'f' : 'm', i: naEpoca(p, G), n: nm(p.first, 14), s: nm(p.last, 18), fora: p.rel === 'pai' && (sumiu || !!p.away) })).filter(p => p.n && p.i >= a && p.i <= z);
  const v = k => num(h0 ? h0[k] : 60, 100), c = {
    g: me.g === 'f' ? 'f' : 'm', n: nm(me.first, 16) || 'Alex', s: nm(me.last, 22), ano: num(G.birthYear || G.year - me.age, 2700), d: num((me.birth || {}).d, 28) || 1, m: num((me.birth || {}).m, 12) || 1, pais: onde[0], cid: onde[1], real: G.mode === 'royal', cls: CLS.includes(G.cls) ? G.cls : 'media',
    tr: (tr.length ? tr : (me.traits || []).filter(t => B.TRAITS[t])).slice(0, 2), at: ['hap', 'hea', 'int', 'look'].map(v), av: avatar(me.av), pais2: gente(['mae', 'pai'], 15, 60).slice(0, 2), irm: gente(['irmao'], 1, 25).slice(0, 5), avos: gente(['avo'], 34, 110).slice(0, 4)
  };
  c.pais2.sort((a, b) => (a.g === b.g ? 0 : a.g === 'f' ? -1 : 1)); c.sem = hash([c.n, c.s, c.ano, c.d, c.m, c.cid, c.at].join()) % 16777216; return c;
};
// até três feitos, [idade, frase]: o primeiro é o maior, os outros ficam longe dele no tempo
DL.feitos = (M, nomes, sem) => {
  const L = []; for (const m of M || []) { const t = limpa(String((m && m.t) || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ''), 200), a = num(m && m.age, 127); if (a < 5 || t.length < 9 || !X.VERBO.test(t) || X.FORA.test(t) || nomes.has(t.split(' ')[0])) continue; const f = X.FORTE.find(x => x[0].test(t)); L.push({ a, t: limpa(t, 56), p: (f ? f[1] : 42) + hash(t + sem) % 17 - (t.length > 56 ? 30 : 0) }); }
  L.sort((x, y) => y.p - x.p || x.a - y.a); const r = []; for (const x of L) if (r.length < 3 && r.every(y => Math.abs(y.a - x.a) >= 9 && y.t.split(' ')[0] !== x.t.split(' ')[0])) r.push(x); return r.map(x => [x.a, x.t]);
};
DL.placar = G => { let w = 0; try { w = B.netWorth(G) / (G.cpi || 1); } catch (e) { } return { q: '', a: num(G.me.age, 127), w, deus: !!G.god, cas: Math.min(7, fl(G, 'marriages')), div: Math.min(7, fl(G, 'divorces')), dem: Math.min(7, fl(G, 'fired')), pri: Math.min(7, fl(G, 'prisonTimes')), fil: Math.min(15, fl(G, 'kids')), c: limpa(G.dead && G.dead.cause, 40), t: limpa(G._title, 30), e: limpa((typeof G.epitaph === 'string' && G.epitaph.trim()) || (G.dead && G.dead.epi), 90), f: DL.feitos(G.moments, new Set((G.npcs || []).map(p => p && p.first)), G.birthYear) }; };
// a lápide de antes de este código existir: o que ela não guardou (a família, os atributos) sai da semente
DL.daLapide = l => {
  const VS = B.sys.vidas, r = VS && VS.vidas ? VS.vidas().find(x => VS.lapide(x) === l) : null, nome = String(l.name || '').trim(), P = B.COUNTRIES, fam = String(l.fam || ''), i = fam && nome.endsWith(' ' + fam) ? nome.length - fam.length - 1 : nome.lastIndexOf(' '), sem = hash([nome, l.born, l.died, l.cause].join()) % 16777216;
  const m0 = (l.moments || []).find(m => m && /^Nasceu em /.test(m.t)), p0 = r && r.p && P[r.p[0]] ? r.p[0] : 'BR', onde = (m0 && acha(p0, m0.t.slice(10))) || (p0 === 'BR' && r && r.cid && P.BR.cities.includes(r.cid[0]) ? ['BR', r.cid[0]] : [p0, P[p0].cities[sem % P[p0].cities.length]]); // o primeiro país e a primeira cidade do livro são os do nascimento
  const at = k => 45 + hash(k + sem) % 50, m = l.moments || [];
  return { c: { g: l.g === 'f' ? 'f' : 'm', n: nm(i > 0 ? nome.slice(0, i) : nome, 16) || 'Alex', s: nm(i > 0 ? nome.slice(i + 1) : fam, 22), ano: num(l.born, 2700) || 2026, d: 1 + sem % 28, m: 1 + sem % 12, pais: onde[0], cid: onde[1], real: false, cls: ['pobre', 'media', 'media', 'media', 'rica'][sem % 5], tr: [], at: ['a', 'b', 'c', 'd'].map(at), av: avatar(l.av), pais2: [], irm: [], avos: [], sem },
    p: [{ q: '', a: num(l.age, 127), w: +l.real || 0, deus: false, cas: Math.min(7, num(r && r.cas, 9)), div: 0, dem: 0, pri: 0, fil: Math.min(15, num(l.kids, 99)), c: limpa(l.cause, 40), t: limpa(l.title, 30), e: '', f: DL.feitos(m, new Set(), l.born) }] };
};
// o código de uma lápide, guardado nela na primeira vez. null se não der (nunca atrapalha quem chamou)
DL.codigo = l => { try { if (!l) return null; if (typeof l.dl === 'string' && !DL.le(l.dl).erro) return DL.le(l.dl); return DL.le(DL.faz(DL.daLapide(l))); } catch (e) { console.error('desafio lápide', e); return null; } };
const minha = G => ((B.meta && B.meta.cemetery) || []).find(l => l && l.name === B.name(G.me) && l.born === G.birthYear && l.died === G.year && l.age === G.me.age) || null;
DL.minha = minha;
// a vida que acabou de acabar: calcula uma vez, guarda na vida e na lápide
DL.fecha = G => {
  if (!G || !G.dead || !G.me) return null; const d = G.dl && typeof G.dl === 'object' ? G.dl : (G.dl = {}); if (typeof d.m === 'string') { const o = DL.le(d.m); if (!o.erro) return o; }
  try { const o = { c: DL.comeco(G), p: [DL.placar(G)] }, rv = DL.rival(G); if (rv) o.c = rv.c; d.m = DL.faz(o); if (!mudo()) { const l = minha(G); if (l) { l.dl = rv && !d.eu ? DL.faz({ c: o.c, p: [rv.p, o.p[0]] }) : d.m; B.saveMeta(); } B.save(); } return DL.le(d.m); } catch (e) { console.error('desafio fecha', e); return null; }
};
const mudo = () => !!(B.sys.ese && B.sys.ese.mudo);

// ======================================================================
// DO CÓDIGO PARA UMA VIDA
// ======================================================================
DL.rival = G => { const d = G && G.dl; if (!d || typeof d.c !== 'string') return null; const o = DL.le(d.c); return o.erro ? null : { c: o.c, p: o.p[o.p.length - 1] }; };
// a mesma família, com a idade que cada um tinha. Quem o código não trouxe é sorteado, com a semente
const familia = c => (G, cls, last) => {
  G.npcs = []; const dinhe = p => { p.money = B.rand(cls.money[0], cls.money[1]); return p; }, novo = (q, rel, extra) => B.newNpc(Object.assign({ rel, g: q.g, age: q.i, bond: B.rand(50, 95) }, q.n ? { first: q.n } : {}, extra));
  const ps = c.pais2, m0 = ps.find(p => p.g === 'f') || (ps.length > 1 ? ps[0] : { g: 'f', i: 26 }), d0 = ps.find(p => p !== m0) || { g: 'm', i: Math.min(60, m0.i + 2), fora: ps.length === 1 };
  const [mom, dad] = [m0, d0].map((q, i) => { const p = dinhe(novo(q, q.g === 'f' ? 'mae' : 'pai', { last: q.s || (i ? last : B.lastName(G.country)) })); p.int = B.clamp(p.int + cls.int * 3); return p; }); if (d0.fora && dad.rel === 'pai') { dad.away = true; dad.bond = B.rand(0, 25); }
  c.irm.forEach(q => novo(q, 'irmao', { last, av: B.mixAv(mom.av, dad.av), bond: B.rand(35, 85) })); c.avos.forEach(q => dinhe(novo(q, 'avo'))); return [mom, dad];
};
// nasce com o começo do código. Não pergunta nada: quem chama já perguntou, e já guardou a vida que estava no lugar
DL.nasce = (o, eu) => {
  const c = o.c, S = B.screens, orig = B.newLife; let G = null;
  B.newLife = function (z) { B.newLife = orig;
    G = B.sys.daily.withSeed('dl' + c.sem, () => orig.call(this, Object.assign({}, z, { g: c.g, last: c.s || undefined, country: c.pais, city: c.cid, year: c.ano, birth: { d: c.d, m: c.m }, cls: c.cls, mode: c.real ? 'royal' : null, challenge: null, fam: c.real ? null : familia(c) }, c.n ? { first: c.n } : {}, c.tr.length > 1 ? { traits: c.tr.slice() } : {})));
    ['hap', 'hea', 'int', 'look'].forEach((k, i) => { G.me[k] = c.at[i]; if (G.hist[0]) G.hist[0][k] = c.at[i]; }); G.dl = { c: o.cod, n: 0 }; if (eu) G.dl.eu = 1; arruma(G); B.save(); return G; };
  try { const d = { g: c.g, first: c.n, last: c.s, country: c.pais, city: c.cid, cls: c.cls, traits: c.tr.slice(), av: Object.assign({}, c.av), challenge: '', mode: c.real ? 'royal' : '' }; if (S && S.startLife && B.ui && B.ui.show) S.startLife(d); else { B.newLife(d); B.G.me.av = d.av; } } finally { B.newLife = orig; }
  return G;
};
const arruma = G => { const ps = G.npcs.filter(p => p.rel === 'mae' || p.rel === 'pai'), its = (G.log[0] || {}).items || []; if (ps.length < 2 || ps[0].g !== ps[1].g) return; const f = ps[0].g === 'f', a = its.find(i => /^Sua mãe é /.test(i.t)), b = its.find(i => /^Seu pai /.test(i.t)); if (a && !f) a.t = a.t.replace(/^Sua mãe /, 'Seu pai '); if (b) b.t = b.t.replace(/^Seu pai /, f ? 'Sua outra mãe ' : 'Seu outro pai '); };

// ======================================================================
// FRASES
// ======================================================================
const cap = s => B.cap(s), min1 = s => (/^[A-ZÀ-Ý][A-ZÀ-Ý]/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
DL.gen = (s, g) => String(s).replace(/\{([^{}/]*)\/([^{}/]*)\}/g, (_, m, f) => (g === 'f' ? f : m));
DL.poe = (s, d, g) => cap(DL.gen(s, g).replace(/\{(\w+)\}/g, (_, k) => (d[k] == null ? '' : String(d[k])))).replace(/([.!?]) ([a-zà-ÿ])/g, (_, a, b) => a + ' ' + b.toUpperCase()).replace(/…([.,])/g, '…');
// "Casou-se com Ana" → "se casou com Ana", para caber no meio de uma frase
DL.feito = t => { t = String(t || '').replace(/[.\s]+$/, '').replace(/^Realizou o sonho: (.)/, (_, l) => 'Realizou o sonho de ' + l.toLowerCase()).replace(/: /g, ', ').replace(/, ((?:aos|com) \d+(?: anos)?)$/, ' $1'); return t ? min1(t.replace(/^(\S+)-se\b/, (_, v) => 'se ' + v[0].toLowerCase() + v.slice(1))) : ''; };
// "R$ 2,1 mi". Conta própria: há modos de vida em que B.fmt mostra o dinheiro de outro jeito
DL.grana = v => { v = Math.round(v); const a = Math.abs(v), d = (x, n) => x.toFixed(n).replace(/\.0+$/, '').replace('.', ','), s = a >= 1e12 ? d(a / 1e12, 0) + ' tri' : a >= 1e9 ? d(a / 1e9, 1) + ' bi' : a >= 999500 ? d(a / 1e6, 1) + ' mi' : a >= 1000 ? d(a / 1e3, 0) + ' mil' : String(a); return (v < 0 ? '-' : '') + 'R$ ' + s; };
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'], ext = n => NUM[n] || String(n), ORD = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'], vezes = n => (n === 0 ? 'nenhuma vez' : n === 1 ? 'uma vez' : n === 2 ? 'duas vezes' : (n >= 7 ? '7 ou mais' : n) + ' vezes');
const outra = c => (c.g === 'f' ? 'a outra ' : 'o outro ') + c.n;
DL.outra = outra;
const passa = (id, L) => (B.freshPick ? B.freshPick('dl_' + id, L) : B.pick(L));

// ======================================================================
// DURANTE A VIDA: no máximo três linhas, a última guardada para o ano em que você passa da idade da outra pessoa
// ======================================================================
const agora = (G, a) => { const c = B.age, j = G.job, K = (G.npcs || []).some(p => p.alive && p.rel === 'filho' && p.age < 9); return G.prison ? 'preso' : a < 12 ? 'cria' : a < 18 ? 'jovem' : (G.fame || 0) >= 55 && B.chance(0.6) ? 'famoso' : B.netWorth(G) / (G.cpi || 1) > 5e6 && B.chance(0.6) ? 'rico' : K && B.chance(0.5) ? 'pais' : B.chance(0.3) ? 'todos' : j ? 'trampo' : a >= 62 ? 'velho' : 'parado'; };
DL.linha = G => {
  const d = G.dl, r = DL.rival(G); if (!r || !G.me || G.dead) return null; const a = G.me.age, p = r.p, c = r.c, O = outra(c), k = ['fired', 'marriages', 'kids', 'prisonTimes'].map(x => fl(G, x)), u = Array.isArray(d.u) ? d.u : [0, 0, 0, 0]; d.u = k; if (a < 6 || (d.n || 0) >= 3) return null;
  const luto = (G.npcs || []).some(x => x && x.alive === false && x.deathYear === G.year && ['mae', 'pai', 'filho', 'conjuge', 'irmao', 'avo', 'namorado', 'noivo'].includes(x.rel)), poe = (id, L, z) => DL.poe(passa(id, L), Object.assign({ O, N: c.n, i: a }, z), c.g);
  if (a === p.a + 1 && a >= 14 && !d.p) { d.p = 1; if (luto) return null; d.n = (d.n || 0) + 1; return poe('passou', X.PASSOU, { v: p.a }); }
  if (luto || (d.n || 0) >= (p.a >= 84 ? 3 : 2)) return null;
  if (!d.j) for (const [i, id, o] of [[0, 'dem', p.dem], [1, 'cas', p.cas], [2, 'fil', p.fil], [3, 'pri', p.pri]]) if (k[i] > u[i] && k[i] === o + 1 && o < 7) { d.j = 1; d.n = (d.n || 0) + 1; return poe(id + (o ? '' : '0'), X.CONTA[id + (o ? '' : '0')], { n: k[i], x: ext(k[i]), m: vezes(o), mo: ORD[o] || 'último', ma: (ORD[o] || 'último').replace(/o$/, 'a') }); }
  const f = p.f.find(x => x[0] === a); if (!f || a <= (d.l || 0) + 2) return null; d.l = a; d.n = (d.n || 0) + 1; const w = f[1].split(' ').slice(0, 3).join(' '), igual = (G.moments || []).some(m => m && String(m.t).startsWith(w) && w.length > 8), e = igual ? 'igual' : agora(G, a);
  return poe('hora', X.HORA, { f: DL.feito(f[1].replace(/,? (aos|com) \d+( anos)?$/, '')) }) + ' ' + DL.gen(passa(e, igual ? X.IGUAL : X.AGORA[e]), c.g);
};
B.on('afterYear', G => { if (!G || !G.dl || !G.dl.c || mudo()) return; const t = DL.linha(G); if (t) B.log('📨 ' + t); }, 90);

// ======================================================================
// NO FIM: as duas vidas em cinco linhas, e uma coisa que cada lado levou
// ======================================================================
const RARA = /sabonete|azeitona|raio|paraquedas|Everest|pedra de|bungee|avalanche/i, SONO = /dormiu|velhice|naturais/i;
const semBang = s => String(s || '').replace(/\s*\(!\)/, '');
// as duas fizeram a mesma coisa? A segunda conta outra, se tiver
DL.outroFeito = (A, C) => (A.f[0] && C.f[0] && A.f[0][1] === C.f[0][1] ? (C.f[1] ? [A, Object.assign({}, C, { f: C.f.slice(1) })] : A.f[1] ? [Object.assign({}, A, { f: A.f.slice(1) }), C] : [A, C]) : [A, C]);
const GRAVE = /c[âa]ncer|tumor|leucemia|alzheimer|parkinson|suic|overdose|depress|aids|hiv/i; // isto não vai no meio de uma piada
const linhaFam = p => cap((p.cas === 0 ? 'nunca casou' : p.cas === 1 ? 'casou uma vez' : 'casou ' + vezes(p.cas)) + (p.div ? ', separou ' + (p.div === 1 ? 'uma' : p.div === 2 ? 'duas' : p.div) : '') + (p.fil === 0 ? ', sem filhos' : p.fil === 1 ? ' e teve um filho' : ` e teve ${p.fil} filhos`));
DL.cinco = p => [['Viveu', B.anos(p.a)], ['Deixou', p.w < 0 ? DL.grana(-p.w) + ' em dívidas' : p.w === 0 ? 'Nada' : DL.grana(p.w)], ['Família', linhaFam(p)], ['Maior feito', cap(p.f[0] ? p.f[0][1] : p.a < 14 ? 'Não deu tempo' : p.t || 'Passar sem fazer barulho')], ['Saiu', cap(p.c || 'sem explicar')]];
const pode = (p, o, h) => {
  const L = [], q = (id, n, z, id2) => L.push({ id, n: n + hash(id + h) % 19, z, l: X.LEVA[id2 || id] }), g = DL.grana;
  if (p.a > o.a) q('anos', 26 + Math.min(34, p.a - o.a), { v: p.a, o: o.a }); if (p.a < o.a && p.a >= 40) q('cedo', 18, { v: p.a, o: o.a });
  if (p.w > o.w && p.w >= 2e4) q('rico', 34 + (p.w > Math.max(1, o.w) * 5 ? 10 : 0), { v: g(p.w), o: o.w < 0 ? 'uma dívida' : g(o.w) }); if (p.w < 0) q('deve', 46, { v: g(-p.w) }); else if (p.w < 3000 && p.a >= 18 && o.w > p.w) q('duro', 36, { v: g(p.w) }, p.w ? 'duro' : 'duro0');
  if (p.cas > o.cas && p.cas > 1) q('casou', 42 + 4 * p.cas, { v: ext(p.cas), o: ext(o.cas), z: vezes(p.cas) }); if (!p.cas && o.cas && p.a >= 30) q('solto', 26, {}); if (p.fil > o.fil && p.fil > 1) q('filhos', 34 + 3 * p.fil, { v: ext(p.fil), o: ext(o.fil) }); if (!p.fil && o.fil > 1 && p.a >= 35) q('semf', 25, {});
  if (p.dem > o.dem && p.dem > 1) q('demit', 50, { v: ext(p.dem) }); if (p.pri > o.pri) q('preso', 54, { v: p.pri === 2 ? 'duas passagens' : ext(p.pri) + ' passagens' }, p.pri === 1 ? 'preso1' : 'preso'); if (!p.pri && o.pri) q('limpo', 32, {});
  if (RARA.test(p.c)) q('saida', 60, { v: semBang(p.c) }); else if (SONO.test(p.c) && p.a >= 75) q('sono', 27, {}); if (p.f[0]) q('feito', 38, { f: DL.feito(p.f[0][1]) }); q('nada', -40, {}); return L.sort((x, y) => y.n - x.n);
};
// nomes: [["Você", "você"], ["Ana", "Ana"]] (no começo e no meio da frase) → { leva: [frase, frase], fecha }. O mesmo par dá sempre o mesmo resultado
DL.julga = (c, A, C, nomes, eu) => {
  const h = hash([A.a, A.w, A.c, C.a, C.w, C.c, c.sem].join()), pA = pode(A, C, h), pB = pode(C, A, h + 1), frase = (x, i) => DL.poe(x.l[hash(x.id + h + i) % x.l.length], Object.assign({ Q: nomes[i][0], K: nomes[1 - i][1] }, x.z), c.g), a = pA[0], b = pB.find(x => x.id !== a.id && !(a.id === 'anos' && x.id === 'cedo') && !(a.id === 'cedo' && x.id === 'anos')) || pB[0];
  let F = X.FECHA.todos, z = { N: c.n, c: A.c, i: A.a, d: Math.abs(A.a - C.a) }; if (A.c && A.c === C.c && !GRAVE.test(A.c)) { F = X.FECHA[RARA.test(A.c) ? 'rara' : SONO.test(A.c) ? 'sono' : 'causa']; z.c = semBang(A.c); } else if (A.a === C.a) F = X.FECHA.idade; else if (A.w < 2000 && C.w < 2000) F = X.FECHA.duros; else if (eu && h % 3) F = X.FECHA.eu; else if (!eu && z.d >= 45 && h % 2) F = X.FECHA.longe;
  return { leva: [frase(a, 0), frase(b, 1)], fecha: DL.poe(F[h % F.length], z, c.g) };
};

// ======================================================================
// A MENSAGEM
// ======================================================================
// endereço para pôr na mensagem: sempre o público (js/core.js), mesmo jogando de dentro do claude.ai, onde o endereço da página não abre para mais ninguém
DL.link = cod => (B.URL ? B.URL + '#' + cod : null);
DL.mensagem = (o, k) => {
  const p = o.p[o.p.length - 1], c = o.c, volta = o.p.length > 1, f = p.f[0] ? DL.feito(p.f[0][1]) : '', cod = DL.faz(o), link = DL.link(cod), T = (volta ? X.DEVOLVE : X.MANDA).filter(t => (f || !t.includes('{f}')) && (RARA.test(p.c) || SONO.test(p.c) || !t.includes('{c}')) && (c.s || !t.includes('{S}'))), t = T[(hash(c.sem + '|' + p.a) + (k || 0)) % T.length];
  const z = { N: c.n, S: c.s, C: B.deCid(c.cid), E: B.emCid(c.cid), A: c.ano, i: p.a, f, c: semBang(p.c), w: p.w < 0 ? DL.grana(-p.w) + ' em dívidas' : p.w === 0 ? 'nem um centavo no banco' : DL.grana(p.w) + ' no banco' }; const s = DL.poe(t, z, c.g);
  return { txt: `📨 ${s}${p.q ? ' (' + p.q + ')' : ''}\n\n${(volta ? X.COMOV : X.COMO)[link ? 1 : 0]}\n${link || cod}`, cod, link };
};
})();
