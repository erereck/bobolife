/* BoboLife — as suas vidas (prefixo cl_): o registro de cada vida vivida, o álbum do que já aconteceu, um convite por vida e os encontros.
   CARREGAR DEPOIS de vidas_txt.js, frescor_eco.js, modos*.js e dos pacotes de carreira; ANTES de ese.js. A tela é vidas_tela.js.

   Entre vidas, B.meta.cl (vai para a nuvem; alvo: até 6 KB). js/cloud.js junta aparelhos com "número: o maior · lista: união · objeto: por
   dentro · texto: o daqui". Por isso nada aqui diminui e nada depende da posição numa lista:
     v<marca>  uma vida anotada no enterro: "Nome|" + 18 letras (veja escreve) + códigos de 2 letras. A marca sai de nome, nascimento e morte,
               então reabrir o jogo, ou enterrar em dois aparelhos, dá a mesma chave e a vida não conta duas vezes
     c<marca>  uma vida de antes deste pacote, montada com o que a lápide guardou. Se existir o v da mesma marca, vale o v
     fc        lista de mapas de bits: figurinhas de vidas que já dobraram (e das conquistas antigas). A leitura soma todos
     fn fa fs  vidas dobradas, anos delas e a ordem da mais nova delas · fk fm fi fr fo fq  casamentos, mãos, filhos, sonhos, sem sair da cidade, longe
     h         { <hábito>s: vezes que fez, <hábito>n: vezes que podia e não fez } separados, para "nunca" e "sempre" não mentirem ao juntar
     cn cu     a cidade das suas vidas (js/sys/minhacidade.js): o nome que ela ganhou e a ordem da última vida já vista na rua
     f         { capa: número da frase da última figurinha } · q r  vidas antigas e figurinhas recuperadas na primeira abertura
   As contagens da tela saem sempre dos registros; nenhuma é guardada.

   Vida, G.cl = { c: códigos que esta vida já juntou, h: hábitos dela, cv: [código do convite, ano, 1 se aconteceu], vz: vizinho que é uma vida
     passada, ok: 1 depois de anotada, nv: figurinhas novas, fe: capas que ela levou até a metade, pz: 1 se é paralela }
   Vida simulada do "E se?" (B.sys.ese.mudo) não escreve nada. Vida paralela conta como outra vida, uma vez, marcada. */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.vidasTxt;
if (!X || !B.on) return;
const CL = B.sys.vidas = { X };
const esc = s => B.esc(String(s)), isO = v => !!v && typeof v === 'object' && !Array.isArray(v), num = v => typeof v === 'number' && isFinite(v);
const mudo = () => !!(B.sys.ese && B.sys.ese.mudo);
const st = CL.st = G => { if (!isO(G.cl)) G.cl = {}; const s = G.cl; if (typeof s.c !== 'string') s.c = ''; if (!isO(s.h)) s.h = {}; return s; };
const M = CL.M = () => { const m = B.meta; if (!isO(m.cl)) m.cl = {}; return m.cl; };
const h36 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h ^ (h >>> 13)) >>> 0) % 60466176; };
const marca = CL.marca = (n, b, d, mais) => h36(`${n}|${b}|${d}|${mais}`).toString(36).padStart(5, '0');
// quem joga sempre com o próprio nome tem duas vidas com os mesmos anos: causa, filhos e geração separam
const marcaL = CL.marcaL = l => marca(l.name, l.born, l.died, [l.cause, l.kids || 0, l.gen || 1].join());
const h6 = (n, t) => Math.max(0, Math.min(36 ** t - 1, Math.round(n) || 0)).toString(36).padStart(t, '0');

// CÓDIGOS
// 'jpadeiro' -> 'a3'
const POS = {}, COD = X.COD, BASE = X.BASE;
// 'a3' -> ['j', 12]
const DE = {};
for (const k in COD) COD[k].forEach((id, i) => { const c = h6(BASE[k] + i, 2); POS[k + id] = c; DE[c] = [k, i]; });
const cod = CL.cod = (k, id) => POS[k + id] || '';
const parte = s => { const o = []; for (let i = 0; i + 1 < s.length; i += 2) o.push(s.substr(i, 2)); return o; };
// código do emprego -> índice do ramo
const RAMO = {};
const ramoDe = c => { const d = DE[c]; if (!d) return -1; if (d[0] === 'r') return d[1]; if (d[0] !== 'j') return -1; if (RAMO[c] == null) { const j = B.jobDef(COD.j[d[1]]); RAMO[c] = j ? COD.r.indexOf(j.cat) : -1; } return RAMO[c]; };
// a figurinha de um código: [capa, índice]
const figDe = CL.figDe = c => { const d = DE[c]; if (!d) return null; if (d[0] === 'j') { const r = ramoDe(c); return r < 0 ? null : ['r', r]; } return d; };

// mapa de bits das figurinhas de vidas dobradas (6 bits por letra)
const A64 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
const deBits = s => { const o = []; for (let i = 0; i < s.length; i++) { const v = A64.indexOf(s[i]); for (let b = 0; b < 6; b++) if (v > 0 && v & (1 << b)) o.push(h6(i * 6 + b, 2)); } return o; };
const paraBits = set => { const v = []; for (const c of set) { const n = parseInt(c, 36), i = Math.floor(n / 6); v[i] = (v[i] || 0) | (1 << (n % 6)); } let s = ''; for (let i = 0; i < v.length; i++) s += A64[v[i] || 0]; return s; };
const dobradas = () => { const s = new Set(); for (const x of Array.isArray(M().fc) ? M().fc : []) if (typeof x === 'string') for (const c of deBits(x)) if (DE[c]) s.add(c); return s; };

// UMA VIDA EM TEXTO
// "Nome|" + ordem(4) idade(2) gênero(1) marca(1) fama(1) filhos(1) casamentos(1) lugar(1) dinheiro(2) amores(4: um bit para cada) + códigos
// marcas: n comum · h herança da família · p vida pronta · d desafio · v vida do dia · e vida paralela · g modo deus · c só a lápide
// dinheiro em valores de hoje, em 2 letras: a primeira é a casa (0-9 positivo, a-j devendo), a segunda o algarismo
const poeW = v => { const a = Math.abs(v); if (!(a >= 1)) return '00'; const e = Math.min(9, Math.floor(Math.log10(a) / 1.0001)), d = Math.max(1, Math.min(35, Math.round(a / 10 ** e * 3.5))); return (v < 0 ? 'abcdefghij'[e] : String(e)) + d.toString(36); };
const leW = s => { const e = s.charCodeAt(0) > 57 ? s.charCodeAt(0) - 97 : +s[0], d = parseInt(s[1], 36) / 3.5; return (s.charCodeAt(0) > 57 ? -1 : 1) * d * 10 ** e; };
const amor = x => DE[x] && DE[x][0] === 'a' && DE[x][1] < 20;
const escreve = o => `${o.n}|${h6(o.o, 4)}${h6(o.a, 2)}${o.g}${o.mk}${h6(Math.floor(o.fama / 10), 1)}${h6(o.kids, 1)}${h6(o.cas, 1)}${o.lug}${poeW(o.w)}${h6(o.c.reduce((n, x) => n + (amor(x) ? 2 ** DE[x][1] : 0), 0), 4)}${o.c.filter(x => !amor(x)).join('')}`;
const RX = /^([^|<>"&`]{1,24})\|([0-9a-z]{4})([0-9a-z]{2})([mf])([nhpdvegc])([0-9a])([0-9a-z])([0-9a-z])([0-3])([0-9a-j][0-9a-z])([0-9a-z]{4})((?:[0-9a-z]{2}){0,60})$/;
const le = CL.le = (k, s) => {
  const m = typeof s === 'string' && RX.exec(s); if (!m) return null;
  const am = parseInt(m[11], 36), c = parte(m[12]).filter(x => DE[x]).concat(COD.a.slice(0, 20).map((id, i) => (Math.floor(am / 2 ** i) % 2 ? POS['a' + id] : '')).filter(Boolean)), de = q => c.filter(x => DE[x][0] === q).map(x => COD[q][DE[x][1]]), tem = {};
  for (const x of c) if (DE[x][0] === 'a' || DE[x][0] === 'x') tem[COD[DE[x][0]][DE[x][1]]] = 1;
  const r = { k, h: k.slice(1), n: m[1], o: parseInt(m[2], 36), a: parseInt(m[3], 36), g: m[4], mk: m[5], fam: parseInt(m[6], 36), kids: parseInt(m[7], 36), cas: parseInt(m[8], 36), lug: +m[9], w: leW(m[10]), c, tem, pc: m[5] === 'c' };
  r.p = de('p'); r.cid = de('c'); r.s = de('s'); r.d = de('d'); r.m = de('m')[0] || ''; r.sonho = r.d.length > 0;
  r.jobs = c.filter(x => DE[x][0] === 'j' || DE[x][0] === 'r'); r.j = de('j'); r.rm = r.jobs.map(ramoDe); r.fixo = !r.pc && r.mk !== 'g' && r.lug === 0; r.fora = r.lug >= 2; r.mao = r.s[r.s.length - 1] || '';
  return r;
};

// todas as vidas, da mais nova para a mais antiga
let memo = null;
const vidas = CL.vidas = () => {
  const m = M(), ks = Object.keys(m).filter(k => /^[vc][0-9a-z]{5}$/.test(k)), sel = ks.length + ':' + (m.fs || 0);
  if (memo && memo.m === m && memo.sel === sel && memo.n === (CL._n | 0)) return memo.L;
  const L = []; for (const k of ks) { if (k[0] === 'c' && m['v' + k.slice(1)] !== undefined) continue; const r = le(k, m[k]); if (r) L.push(r); }
  L.sort((a, b) => b.o - a.o || (a.h < b.h ? -1 : 1)); memo = { m, sel, n: CL._n | 0, L }; return L;
};
const mudou = () => { CL._n = (CL._n | 0) + 1; memo = null; };
CL.total = () => vidas().length + (M().fn || 0);
const lapide = CL.lapide = r => ((B.meta && B.meta.cemetery) || []).find(l => l && marcaL(l) === r.h) || null;

// O QUE UMA VIDA JUNTOU (vale para a vida em curso e para o enterro)
const f = (G, k) => (G.flags && G.flags[k]) || 0;
const real = G => B.netWorth(G) / (G.cpi || 1);
const adotou = G => (((G.gv || {}).b) || []).some(b => b && b.t === 'a') || (G.moments || []).some(m => /^Adotou (o filho|a filha) /.test(m.t || ''));
const bichos = G => G.npcs.filter(p => p && p.species && (p.rel === 'pet' || p.cause === 'doado'));
const T = {
  a: {
    namoro: G => f(G, 'partners') >= 1 || G.npcs.some(p => ['namorado', 'noivo', 'conjuge'].includes(p.rel)), app: G => f(G, 'appDates') >= 1, casou: G => f(G, 'marriages') >= 1,
    prata: G => G.npcs.some(p => p.rel === 'conjuge' && p.married != null && anosCasal(G, p) >= 25), ouro: G => G.npcs.some(p => p.rel === 'conjuge' && p.married != null && anosCasal(G, p) >= 50),
    tres: G => f(G, 'marriages') >= 3, divorcio: G => f(G, 'divorces') >= 1, viuvez: G => G.npcs.some(p => p.rel === 'conjuge' && !p.alive),
    solteiro: G => G.me.age >= 60 && !T.a.namoro(G) && !f(G, 'marriages'), filho: G => f(G, 'kids') >= 1, cinco: G => f(G, 'kids') >= 5, gemeos: G => (((G.gv || {}).b) || []).some(b => b && b.tw), adotivo: adotou,
    neto: G => G.npcs.some(p => p.rel === 'neto'), cao: G => bichos(G).some(p => p.species === 'Cachorro'), gato: G => bichos(G).some(p => p.species === 'Gato'), estranho: G => bichos(G).some(p => ESTRANHO.test(p.species)), amigo: G => G.npcs.some(p => p.rel === 'melhoramigo')
  },
  x: {
    craque: G => { const c = (G.career || {}).fb; return !!c && c.stage !== 'base'; }, hit: G => ((G.career || {}).music || {}).hits >= 1, novela: G => ((G.career || {}).act || {}).lvl >= 3, fama: G => G.fame >= 50, canal: G => !!G.tube && G.tube.subs >= 1e5,
    reality: G => !!(G.rb && (G.rb.h || []).length) || !!f(G, 'bbbWin'), eleito: G => ((G.career || {}).pol || {}).terms >= 1, presidente: G => !!f(G, 'president'), realeza: G => G.mode === 'royal', fortuna: G => real(G) >= 1e8,
    loteria: G => !!f(G, 'lotteryWin'), falencia: G => !!(f(G, 'bankrupt') || f(G, 'personalBankrupt') || f(G, 'serasa')), preso: G => f(G, 'prisonTimes') >= 1 || !!G.prison, fuga: G => !!f(G, 'escaped'), mafia: G => !!G.mafia || !!f(G, 'godfather'),
    espiao: G => !!(G.spy && G.spy.code), espaco: G => !!f(G, 'space'), everest: G => !!f(G, 'everest'), et: G => !!f(G, 'abducted'), recorde: G => !!f(G, 'worldRecord'), viagens: G => f(G, 'trips') >= 10, tatuagem: G => f(G, 'tattoos') >= 5,
    // os pacotes da versão 15
    circo: G => ((G.cx || {}).yt || 0) >= 1, palco: G => ((G.hu || {}).n || 0) >= 1, centavo: G => ((G.tw || {}).q || []).some(q => q && q.r === 'g'), poder: G => !!(G.sp && G.sp.y && !G.sp.her), pais: G => !!(G.mn && G.mn.n && !G.mn.f && !G.mn.her),
    mochila: G => ((G.xp || {}).h || []).some(h => h && h.i && h.f !== 'morte'), invento: G => ((G.iv || {}).l || []).some(I => I && !I.au && I.vo), quadro: G => ((G.dz || {}).ve || 0) >= 1
  }
};
const NOFIM = { santo: G => G.karma >= 97 && G.me.age >= 18, vilao: G => G.karma <= 10 && G.me.age >= 18 };
const ESTRANHO = /^(Porco|Tigre|Jacaré|Macaco|Galinha|Bode|Pavão|Pombo|Pato|Carneiro|Capivara|Cobra|Cavalo)$/;
const anosCasal = (G, p) => (p.alive ? G.year : p.deathYear || G.year) - (p.married > 1900 ? p.married : G.birthYear + p.married);
const CAUSA = [
  [/azeitona/, 'azeitona'], [/raio/, 'raio'], [/dormiu/, 'dormindo'], [/velhice|causas naturais/, 'velhice'], [/doméstico|sabonete/, 'casa'], [/paraquedas|Everest|pulou/, 'aventura'], [/cirurgia/, 'cirurgia'], [/carro|trânsito|moto\b/, 'transito'],
  [/câncer|cancer/, 'cancer'], [/diabetes/, 'acucar'], [/Alzheimer|Parkinson/, 'memoria'], [/infarto|cardíac|hipertens|coração/, 'coracao'], [/AVC|aneurisma/, 'cabeca'], [/pneumonia|asma|tuberculose|enfisema/, 'pulmao'], [/renal|rins/, 'rins'], [/dengue|vírus|gripe|zika|malária|febre/i, 'virus']
];
const mortes = (causa, idade, fora) => { const o = [], c = String(causa || ''), x = fora ? 'espaco' : (CAUSA.find(y => y[0].test(c)) || [])[1] || 'outra'; if (idade >= 100) o.push('cem'); if (idade < 30) o.push('cedo'); o.unshift(x); return o; };
const lugares = G => { const L = (((G.cd || {}).morou) || []).map(m => ({ p: m.k || 'BR', c: m.k && m.k !== 'BR' ? '' : m.c })); if (!L.length) L.push({ p: G.country, c: G.country === 'BR' ? G.city : '' }); return L; };
const testa = (t, G) => { try { return !!t(G); } catch (e) { return false; } };
// nasceu primeiro, morreu por último: a ordem dos lugares conta a viagem
const colhe = CL.colhe = (G, fim) => {
  const o = [], poe = c => { if (c && !o.includes(c)) o.push(c); };
  const L = lugares(G), ps = L.map(l => cod('p', l.p)).filter(Boolean), cs = L.map(l => cod('c', l.c)).filter(Boolean);
  const ord = a => (a.length < 2 ? a : [a[0]].concat(a.slice(1, -1).filter(x => x !== a[a.length - 1]), a[a.length - 1] === a[0] ? [] : [a[a.length - 1]]));
  ord(ps).forEach(poe); ord(cs).forEach(poe);
  for (const id of (G.jobsHad || []).concat(G.job && !G.job.custom ? [G.job.id] : [])) { const d = B.jobDef(id); poe(cod('j', id) || (d ? cod('r', d.cat) : '')); }
  { const cx = G.cx || {}, tw = (G.tw || {}).s; if (cx.df || cx.dn || cx.yt >= 3) poe(cod('j', 'palhaco_circo')); if ((G.hu || {}).lv >= 2) poe(cod('r', 'Artes')); if (tw && tw.ed >= 6) poe(cod('r', 'Comunicação')); } // lona, microfone e auditório também foram trabalho
  for (const s of COD.s) if ((G.skills || {})[s] >= 50) poe(cod('s', s));
  for (const d of (G.dreamsDone || []).concat(G.dreamDone && G.dream ? [G.dream] : [])) poe(cod('d', d));
  for (const k of ['a', 'x']) for (const id in T[k]) if (testa(T[k][id], G)) poe(cod(k, id));
  if (fim) { for (const id in NOFIM) if (testa(NOFIM[id], G)) poe(cod('x', id)); for (const x of mortes(G.dead.cause, G.me.age, !!(G.space && G.space.away))) poe(cod('m', x)); }
  return o;
};
const lugarFim = G => { const L = lugares(G), a = L[0], z = L[L.length - 1]; return L.length < 2 || L.every(l => l.p === a.p && l.c === a.c) ? 0 : z.p !== a.p ? 3 : z.c !== a.c ? 2 : 1; };

// O ÁLBUM
// { tem: Map código -> [quantas vidas, a primeira delas], velhas: Set de códigos sem dono }
const album = CL.album = () => {
  const L = vidas(), tem = new Map(); if (album.m && album.m.L === L && album.m.n === (CL._n | 0)) return album.m;
  for (let i = L.length - 1; i >= 0; i--) for (const c of L[i].c) { const x = tem.get(c); if (x) x[0]++; else tem.set(c, [1, L[i]]); }
  const velhas = dobradas(), fig = {}; for (const cp of X.CAPAS) fig[cp.k] = X.F[cp.k].map(() => null);
  const soma = (c, n, r) => { const d = figDe(c); if (!d || !fig[d[0]] || d[1] >= fig[d[0]].length) return; const v = fig[d[0]][d[1]] || (fig[d[0]][d[1]] = { ids: new Set(), r: null, v: 0 }); if (r) for (const q of r) v.ids.add(q); else v.v = 1; if (n && (!v.r || n.o < v.r.o)) v.r = n; };
  const donos = new Map(); for (const r of L) for (const c of r.c) { if (!donos.has(c)) donos.set(c, []); donos.get(c).push(r.k); }
  for (const [c, [, r]] of tem) soma(c, r, donos.get(c)); for (const c of velhas) soma(c, null, null);
  return (album.m = { L, n: CL._n | 0, tem, velhas, fig });
};
const tamanho = k => X.F[k].length;
CL.quantas = k => album().fig[k].filter(Boolean).length;
CL.cheia = k => CL.quantas(k) >= tamanho(k);
// a figurinha que fala de quem joga se escreve na metade da capa: esperar a capa inteira levaria umas 50 vidas
CL.metade = k => { const n = Math.ceil(tamanho(k) / 2), F = M().f; return isO(F) && F[k] != null ? Math.min(n, CL.quantas(k)) : n; }; // a capa cresceu na versão 15: quem já tinha a frase não perde
 CL.meia = k => CL.quantas(k) >= CL.metade(k);
CL.figs = () => X.CAPAS.reduce((s, c) => s + CL.quantas(c.k), 0);
CL.todas = X.CAPAS.reduce((s, c) => s + tamanho(c.k), 0);
const jaTem = (k, i) => !!album().fig[k][i];
const jaCod = c => { const a = album(); return a.tem.has(c) || a.velhas.has(c); };

// O ENTERRO
const agora = () => Math.max(100, Math.floor((Date.now() - 1767225600000) / 600000));
const ordem = () => Math.max(agora(), ...vidas().map(r => r.o + 1), (M().fs || 0) + 1);
const marcaDe = G => { const Z = B.sys.ese; return G.god ? 'g' : Z && Z.par && Z.par(G) ? 'e' : G.ql ? 'p' : G.daily ? 'v' : G.challenge ? 'd' : G.gen > 1 ? 'h' : 'n'; };
const marcaG = G => marcaL({ name: B.name(G.me), born: G.birthYear, died: G.year, cause: G.dead.cause, kids: f(G, 'kids'), gen: G.gen }); // a mesma da lápide dela
const mais = (o, k, n) => { if (n > 0) o[k] = (num(o[k]) ? o[k] : 0) + n; };
const daVida = (G, c) => escreve({ n: String(G.me.first).replace(/[|<>"&`]/g, '').slice(0, 24) || 'Alguém', o: ordem(), a: G.me.age, g: G.me.g === 'f' ? 'f' : 'm', mk: marcaDe(G), fama: G.fame || 0, kids: f(G, 'kids'), cas: f(G, 'marriages'), lug: lugarFim(G), w: real(G), c: c.slice(0, 60) });
// a vida em curso como se fosse um registro (a obra no fim da rua, js/sys/minhacidade.js)
CL.agora = G => le('v00000', daVida(G, colhe(G)));
CL.registra = G => {
  if (!G || !G.dead || !B.meta || mudo()) return false;
  const s = st(G); if (s.ok) return false;
  CL.monta(); const Z = B.sys.ese, par = Z && Z.par ? Z.par(G) : null, m = M(), nome = B.name(G.me), k = 'v' + (par ? marca(nome, G.birthYear, G.year, 'e' + (par.n || 1)) : marcaG(G));
  s.ok = 1; if (m[k] !== undefined) return false;
  const deus = !!G.god, c = deus ? [] : [...new Set(colhe(G, true).concat(parte(s.c).filter(x => DE[x])))], cheias = X.CAPAS.filter(x => CL.meia(x.k)).map(x => x.k), fresco = [], visto = new Set();
  for (const x of c) { const d = figDe(x), id = d && d.join(); if (d && !visto.has(id) && !jaTem(d[0], d[1])) { visto.add(id); fresco.push(x); } }
  m[k] = daVida(G, c);
  if (!deus) {
    const h = isO(m.h) ? m.h : (m.h = {}); for (const l in X.HAB) { const v = s.h[l]; if (Array.isArray(v)) { mais(h, l + 's', v[0] | 0); mais(h, l + 'n', v[1] | 0); } }
    if (!par) { const bs = bichos(G), dd = bs.filter(p => p.cause === 'doado').length; mais(h, 'bs', dd); mais(h, 'bn', bs.length - dd);
    const sk = Object.values(G.skills || {}).filter(v => v >= 10), lg = sk.filter(v => v < 50).length; mais(h, 'qs', lg); mais(h, 'qn', sk.length - lg); }
    mais(m, 'hv', 1);
  }
  mudou(); delete s.c; s.nv = fresco; s.fe = X.CAPAS.filter(x => !cheias.includes(x.k) && CL.meia(x.k)).map(x => x.k); for (const x of s.fe) CL.frase(x);
  dobra(); if (B.saveMeta) B.saveMeta(); if (B.save) B.save();
  return true;
};

// passou do tamanho: as vidas mais antigas, já sem lápide, viram figurinhas e somas
const LIMITE = 5700, FICAM = 40;
const conta = r => ({ fa: r.a, fk: r.cas, fm: r.s.length, fi: r.kids, fr: r.sonho ? 1 : 0, fo: r.fixo ? 1 : 0, fq: r.fora ? 1 : 0 });
const dobra = CL.dobra = () => {
  const m = M(), bits = dobradas(); let mexeu = Array.isArray(m.fc) && m.fc.length > 1;
  const some = (r, soma) => { for (const c of r.c) bits.add(c); if (soma) { mais(m, 'fn', 1); const x = conta(r); for (const q in x) mais(m, q, x[q]); if (!r.pc) mais(m, 'ft', 1); } delete m['v' + r.h]; delete m['c' + r.h]; mexeu = true; };
  for (const k of Object.keys(m)) if (k[0] === 'c' && /^c[0-9a-z]{5}$/.test(k) && m['v' + k.slice(1)] !== undefined) delete m[k];
  // o que voltou de outro aparelho e já tinha dobrado aqui: soma no álbum, não conta outra vez
  if (m.fs) for (const r of vidas()) if (r.o <= m.fs && !lapide(r)) some(r, false);
  mudou();
  if (JSON.stringify(m).length > LIMITE) {
    const L = vidas().slice().reverse().filter(r => !lapide(r)); let n = vidas().length, i = 0;
    while (i < L.length && n > FICAM && JSON.stringify(m).length > LIMITE - 200) { const r = L[i++]; some(r, true); m.fs = Math.max(m.fs || 0, r.o); n--; }
    mudou();
  }
  if (mexeu && bits.size) { m.fc = [paraBits(bits)]; mudou(); }
};

// QUEM JÁ JOGAVA: monta o que der com lápides e conquistas
const TITULO = [[/^Presidente/, 'xpresidente'], [/^Polític/, 'xeleito'], [/do mundo$|^Jogador/, 'xcraque'], [/música$|hit só$/, 'xhit'], [/Boboywood$|da TV$/, 'xnovela'], [/do BBB$/, 'xreality'], [/elebridade$/, 'xfama'], [/da máfia$/, 'xmafia'], [/^Criminos|^Ex-detent/, 'xpreso'], [/^Fugitiv/, 'xfuga'], [/^Sant[oa]$/, 'xsanto'], [/^Vilã/, 'xvilao'], [/incorrigível$/, 'atres'], [/numerosa$/, 'acinco'], [/^Viajante$/, 'xviagens'], [/^Sortud/, 'xloteria'], [/^Astronauta/, 'xespaco'], [/^Magnata|^Bilion/, 'xfortuna']];
const MOMENTO = [[/^Casou/, 'acasou'], [/^Adotou (o filho|a filha) /, 'aadotivo'], [/^Começou a namorar/, 'anamoro'], [/^(Marido|Esposa) .+ faleceu/, 'aviuvez'], [/^Nasceu (o neto|a neta)/, 'aneto'], [/^Cachorr[oa] .+ faleceu/, 'acao'], [/^Gat[oa] .+ faleceu/, 'agato']];
const SONHO = [/milion/, /famos/, /família grande/, /mundo/, /doutorado/, /médic/, /futebol/, /música/, /TV|cinema/, /eleit/, /casa própria/, /amor/, /topo/, /negócio/, /100 anos/, /boa/, /aventura/, /inteligente/, /pódio/];
const CONQ = { namoro: 'anamoro', bobinder: 'aapp', casou: 'acasou', tricasou: 'atres', divorcio: 'adivorcio', filho: 'afilho', familiao: 'acinco', avo: 'aneto', preso: 'xpreso', fuga: 'xfuga', mafia: 'xmafia', chefao: 'xmafia', vereador: 'xeleito', presidente: 'xpresidente', selecao: 'xcraque', copa: 'xcraque', ballon: 'xcraque', hit: 'xhit', novela: 'xnovela', hollywood: 'xnovela', famoso: 'xfama', superstar: 'xfama', bbb: 'xreality', multi: 'xfortuna', bilion: 'xfortuna', loteria: 'xloteria', falencia: 'xfalencia', falencia_pessoal: 'xfalencia', serasa: 'xfalencia', espaco: 'xespaco', everest: 'xeverest', recorde: 'xrecorde', et: 'xet', santo: 'xsanto', vilao: 'xvilao', militar: 'rForças Armadas', viajante: 'xviagens', tattoo: 'xtatuagem' };
const daLapide = (l, o) => {
  const c = [], poe = x => { const y = POS[x]; if (y && !c.includes(y)) c.push(y); };
  for (const m of Array.isArray(l.moments) ? l.moments : []) {
    const t = String((m && m.t) || ''), mu = /^(?:Mudou-se|Emigrou) para (?:o |a |os )?(.+?)[.!]?$/.exec(t); for (const [r, x] of MOMENTO) if (r.test(t)) poe(x); const nc = /^Nasceu em (.+?)[.!]?$/.exec(t), jb = /^(?:Contratad[oa] como|Promovid[oa] a) (.+?)[.!]?$/.exec(t);
    if (nc && COD.c.includes(nc[1])) { poe('c' + nc[1]); poe('pBR'); } if (jb) { const j = B.JOBS.find(q => [q.name].concat((q.ladder || []).map(z => z[0])).some(z => z === jb[1] || B.fem(z) === jb[1])); if (j) poe('j' + j.id); }
    if (mu) { const ci = COD.c.includes(mu[1]) ? mu[1] : '', p = COD.p.find(q => (B.COUNTRIES[q] || {}).name === mu[1] || ((B.COUNTRIES[q] || {}).cities || []).includes(mu[1])); if (ci) { poe('c' + ci); poe('pBR'); } else if (p) poe('p' + p); }
  }
  if (/✅/.test(l.dream || '')) { const i = SONHO.findIndex(r => r.test(l.dream)); if (i >= 0) poe('d' + COD.d[i]); }
  for (const [r, x] of TITULO) if (r.test(String(l.title || '').trim())) poe(x);
  if (l.kids > 0) poe('afilho'); if (l.kids >= 5) poe('acinco'); if (l.fame >= 50) poe('xfama');
  for (const x of mortes(l.cause, l.age, false)) poe('m' + x);
  const w = num(l.real) ? l.real : (l.nw || 0) / (l.cpi || 1), cas = c.includes(POS.atres) ? 3 : c.includes(POS.acasou) ? 1 : 0;
  return escreve({ n: String(l.name || '').trim().split(' ')[0].replace(/[|<>"&`]/g, '').slice(0, 24) || 'Alguém', o, a: l.age || 0, g: l.g === 'f' ? 'f' : 'm', mk: 'c', fama: l.fame || 0, kids: l.kids || 0, cas, lug: 0, w, c });
};
CL.monta = () => {
  if (!B.meta || mudo()) return; const m = M(), C = (Array.isArray(B.meta.cemetery) ? B.meta.cemetery : []).filter(l => l && l.name && num(l.born) && num(l.died)), novo = !m.v;
  const falta = C.slice().reverse().filter(l => { const h = marcaL(l); return m['v' + h] === undefined && m['c' + h] === undefined; });
  // a lápide da vida que está sendo enterrada agora espera o registro de verdade
  const G = B.G, eu = G && G.dead && !(G.cl && G.cl.ok) ? marcaG(G) : '';
  let n = 0; for (const l of falta) { const h = marcaL(l); if (h === eu) continue; m['c' + h] = daLapide(l, novo ? n : ordem()); n++; mudou(); }
  if (!novo && !n) return;
  if (novo) {
    // a conquista da vida em curso é gravada por um relógio (ach.js) e podia chegar antes ou depois daqui: ela não conta como passado. A figurinha dela entra com o registro da própria vida
    m.v = 1; const bits = dobradas(), A = B.meta.ach || {}, meu = G && G.me && !(G.cl && G.cl.ok) ? B.name(G.me) : '', desta = x => !!meu && x.who === meu; for (const id in CONQ) if (A[id] && !desta(A[id]) && POS[CONQ[id]]) bits.add(POS[CONQ[id]]);
    if (bits.size) m.fc = [paraBits(bits)]; mudou(); if (n) { m.q = Math.max(m.q || 0, n); } m.r = Math.max(m.r || 0, CL.figs());
  }
  if (B.saveMeta) B.saveMeta();
};

// "Abrir uma cópia" e outras portas de fora: só chaves, números e textos no formato exato acima (nome sem < > " & `)
CL.valida = v => {
  const o = {}, int = (n, t) => num(n) && n >= 0 && n <= t && Math.floor(n) === n; if (!isO(v)) return o; let n = 0;
  for (const k of Object.keys(v)) {
    const x = v[k];
    if (/^[vc][0-9a-z]{5}$/.test(k)) { if (n < 400 && le(k, x)) { o[k] = x; n++; } }
    else if (/^(v|q|r|hv|f[nastkmiroq])$/.test(k)) { if (int(x, 1e7)) o[k] = x; }
    else if (k === 'cu') { if (int(x, 2e6)) o.cu = x; }
    else if (k === 'cn') { if (typeof x === 'string' && /^[^<>"&`|\\]{1,22}$/.test(x)) o.cn = x; }
    else if (k === 'fc') { if (Array.isArray(x)) { const L = x.filter(s => typeof s === 'string' && /^[0-9a-zA-Z_-]{1,216}$/.test(s)).slice(0, 8); if (L.length) o.fc = L; } }
    else if (k === 'h' && isO(x)) { o.h = {}; for (const q of Object.keys(x)) if (/^[a-z][sn]$/.test(q) && X.HAB[q[0]] && int(x[q], 1e6)) o.h[q] = x[q]; }
    else if (k === 'f' && isO(x)) { o.f = {}; for (const cp of X.CAPAS) if (int(x[cp.k], 200)) o.f[cp.k] = x[cp.k]; }
  }
  return o;
};

// HÁBITOS E A ÚLTIMA FIGURINHA
const QUAL = {}; for (const l in X.HAB) for (const id in X.HAB[l].ev || {}) QUAL[id] = [l, X.HAB[l].ev[id]];
const wrap0 = B.wrapChoices;
B.wrapChoices = function (e, c) {
  const out = wrap0.apply(this, arguments), q = e && QUAL[e.id]; if (!q || mudo()) return out;
  let vis; try { vis = (e.choices || []).map((ch, i) => [ch, i]).filter(([ch]) => !ch.cond || ch.cond(B.G, c)).map(x => x[1]); } catch (er) { return out; }
  if (vis.length !== out.length) return out;
  return out.map((o, n) => Object.assign({}, o, { fx: function () {
    const G = B.G; try { if (G && !G.dead && !mudo() && !(B.sys.modos && B.sys.modos.vivendo)) { const h = st(G).h, v = Array.isArray(h[q[0]]) ? h[q[0]] : (h[q[0]] = [0, 0]); v[q[1].includes(vis[n]) ? 0 : 1]++; } } catch (er) { console.error('cl hábito', er); }
    return o.fx ? o.fx.apply(this, arguments) : null;
  } }));
};
const hab = l => { const h = isO(M().h) ? M().h : {}; return [h[l + 's'] | 0, h[l + 'n'] | 0]; };
const contas = CL.contas = () => {
  const m = M(), L = vidas(), I = L.filter(r => !r.pc && r.mk !== 'g'), z = { N: I.length + (m.ft || 0), T: CL.total() }, so = (k, g) => I.reduce((s, r) => s + g(r), m[k] || 0);
  z.anos = L.reduce((s, r) => s + r.a, m.fa || 0); z.cas = so('fk', r => r.cas); z.maos = so('fm', r => r.s.length); z.filhos = so('fi', r => r.kids); z.sonhos = so('fr', r => (r.sonho ? 1 : 0)); z.fixo = so('fo', r => (r.fixo ? 1 : 0)); z.longe = so('fq', r => (r.fora ? 1 : 0)); z.emp = I.reduce((s, r) => s + r.jobs.length, 0);
  const c = {}; for (const r of I) for (const i of new Set(r.jobs.map(ramoDe))) if (i >= 0) c[i] = (c[i] || 0) + 1; z.ramo = Object.entries(c).sort((a, b) => b[1] - a[1]).map(x => [+x[0], x[1]])[0] || null;
  return z;
};
const fraseN = i => {
  if (i < 100) { const F = X.FRASES[i]; if (!F) return ''; const [s, n] = hab(F[1]), t = s + n, N = Math.max(M().hv || 0, 1); return t < F[2] || N < 2 ? '' : (s === 0 ? F[3] : n === 0 ? F[4] : F[5])(N, s, t); }
  const k = X.CAPAS[Math.floor(i / 10) - 10], g = k && X.CONTAS[k.k][i % 10]; return (g && g(contas())) || '';
};
// a frase da capa: escolhida uma vez (a mais teimosa dos seus hábitos), refeita com os números de hoje para continuar verdadeira
CL.frase = k => {
  const m = M(); if (!CL.meia(k)) return ''; if (!isO(m.f)) m.f = {};
  if (num(m.f[k])) { const t = fraseN(m.f[k]); if (t) return t; }
  const usadas = new Set(Object.values(m.f)), ci = X.CAPAS.findIndex(c => c.k === k), op = [];
  X.FRASES.forEach((F, i) => { if (usadas.has(i) || !fraseN(i)) return; const [s, n] = hab(F[1]), t = s + n; op.push([i, (F[0] === k ? 3 : 0) + (s && n ? 0 : 2 + Math.min(3, t / 4)) + Math.min(1, t / 20)]); });
  op.sort((a, b) => b[1] - a[1]); let i = op.length && op[0][1] >= 3 ? op[0][0] : -1;
  if (i < 0) i = X.CONTAS[k].map((_, j) => (ci + 10) * 10 + j).find(j => fraseN(j)) ?? (op[0] || [-1])[0];
  if (i < 0) return ''; if (!mudo()) m.f[k] = i; return fraseN(i);
};

// A LINHA DA PRATELEIRA
const conc = (r, t) => t.replace(/\{o\}/g, r.g === 'f' ? 'a' : 'o');
CL.linha = (r, usados = new Set()) => {
  const h = parseInt(r.h, 36), vira = (L, s) => { for (let i = 0; i < L.length; i++) { const t = L[(h + s + i) % L.length]; if (!usados.has(t)) return t; } return ''; };
  let a = ''; for (const k in X.FEZ.x) if (r.tem[k] && !usados.has(X.FEZ.x[k])) { a = X.FEZ.x[k]; break; }
  if (!a) { const R = [...new Set(r.jobs.map(ramoDe))].filter(i => i >= 0).reverse(); for (const i of R) { a = vira(X.FEZ.r[i], 0); if (a) break; } if (!a && R.length) a = X.FEZ.r[R[0]][h % 2]; }
  if (!a) a = r.pc ? X.FEZ.pouco[h % X.FEZ.pouco.length] : r.a < 18 ? X.FEZ.crianca[0] : X.FEZ.nada[h % 2];
  const v = Object.assign({}, r, { deCid: r.cid[0] ? B.deCid(r.cid[0]) : '', emFim: r.lug === 3 && r.p.length ? X.F.p[COD.p.indexOf(r.p[r.p.length - 1])][3].replace(/^morou /, '') : r.cid.length ? B.emCid(r.cid[r.cid.length - 1]) : '' });
  // mudar de cidade é comum: só de vez em quando vira assunto
  if (!v.deCid) v.fixo = false; if (!v.emFim || (r.lug < 3 && h % 3)) v.fora = false;
  const serve = X.FIM.filter(([q]) => { try { return q(v); } catch (e) { return false; } }); let b = '';
  const topo = serve.slice(0, 4); for (const [, t] of topo.slice(h % Math.min(3, topo.length)).concat(serve)) { b = vira(t(v), 3); if (b) break; }
  if (!b) { const t = serve[h % serve.length][1](v); b = t[h % t.length]; }
  usados.add(a); usados.add(b); return conc(r, `${a}${/ e /.test(b) ? ',' : ' e'} ${b}.`);
};

// O CONVITE: no máximo uma linha, no começo da vida
const regioes = () => { const F = B.sys.cidades && B.sys.cidades.ficha, o = {}; if (F) COD.c.forEach((n, i) => { try { const x = F[n]; if (x && x.r) (o[x.r] = o[x.r] || []).push(i); } catch (e) { } }); return o; };
CL.regioes = () => CL._reg || (CL._reg = regioes());
const SO_BR = { x: ['eleito', 'presidente', 'reality', 'craque'], r: ['Forças Armadas', 'Serviço público', 'Segurança'] };
// [código, "o que nenhuma vida fez", peso]
const convites = CL.convites = G => {
  const br = G.country === 'BR', o = [], P = X.RARO || {}, w = (k, i) => 0.06 + Math.sqrt(((P[k] || [])[i] || 0) / 100);
  for (const k of ['r', 'p', 's', 'a', 'd', 'x']) X.F[k].forEach((F, i) => { if (!F[3] || jaTem(k, i) || (!br && SO_BR[k] && SO_BR[k].includes(COD[k][i])) || (k === 'p' && (COD.p[i] === G.country || (COD.p[i] === 'BO' && !br)))) return; o.push([cod(k, COD[k][i]), F[3], w(k, i) * (k === 'p' || k === 'd' ? 0.4 : 1)]); });
  if (br) { const R = CL.regioes(); for (const r in R) if (!R[r].some(i => jaTem('c', i)) && !R[r].includes(COD.c.indexOf(G.city))) o.push(['R' + r, `morou no ${r}`, 0.5]); }
  return o;
};
const cumpriu = (G, c) => { const C = colhe(G); if (c[0] === 'R') { const L = CL.regioes()[c.slice(1)] || []; return L.some(i => C.includes(cod('c', COD.c[i]))); } const d = DE[c]; return !!d && (C.includes(c) || (d[0] === 'r' && C.some(x => ramoDe(x) === d[1]))); };
const chama = (G, t, c) => { B.log(t, c); const b = G.log[G.log.length - 1], it = b && b.items.slice().reverse().find(x => x.t === t); if (it) it.k = 'cl'; return !!it; };
const especial = G => !!(G.ql || G.daily || G.challenge || G.god || G.mode || (B.sys.ese && B.sys.ese.par && B.sys.ese.par(G)));
const daQui = o => !!(o && (o.daily || o.challenge || o.mode));
B.on('newLife', (G, legado, o) => {
  if (!G || !G.me || mudo() || !B.meta) return; G.cl = {}; st(G);
  if (daQui(o) || especial(G) || (B.sys.modos && B.sys.modos.vivendo)) return;
  // a vida pronta e a vida do dia se apresentam depois deste gancho: o convite espera o fim da vez
  const fala = () => {
    if (B.G !== G || G.dead || G.me.age > 0 || G.cl.cv || G.cl.es || especial(G) || (B.sys.modos && B.sys.modos.vivendo) || mudo()) return;
    CL.monta(); const n = CL.total(); if (n < 2) return;
    const novoP = n >= 4 && !jaTem('p', COD.p.indexOf(G.country)) && COD.p.includes(G.country), iC = COD.c.indexOf(G.city), novaC = G.country === 'BR' && iC >= 0 && !jaTem('c', iC) && CL.quantas('c') >= 12;
    if ((novoP || novaC) && B.chance(0.6)) { G.cl.es = 1; chama(G, B.freshPick('cl_es', X.ESTREIA)(n + 1, novoP ? X.F.p[COD.p.indexOf(G.country)][3].replace(/^morou /, '') : B.emCid(G.city)), 'good'); redesenha(); return; }
    if (!B.chance(0.75)) return;
    let C = convites(G); if (!C.length) return; C = C.filter(x => CL._ult !== x[0]);
    const alvo = []; for (let i = 0; i < 4 && C.length; i++) { const x = B.pickW(C, y => y[2]); alvo.push(x); C = C.filter(y => y !== x); } if (!alvo.length) return;
    const id = B.frescor && B.frescor.menos ? B.frescor.menos('clv', alvo.map(x => x[0])) : alvo[0][0], x = alvo.find(y => y[0] === id) || alvo[0];
    G.cl.cv = [x[0], G.year, 0]; CL._ult = x[0]; chama(G, B.freshPick('cl_cv', X.CONVITE)(n, x[1]), ''); redesenha(); if (B.save) B.save();
  };
  if (typeof setTimeout === 'function' && !CL.jaFala) setTimeout(() => { try { fala(); } catch (e) { console.error('cl convite', e); } }, 0); else fala();
}, 2000);
const redesenha = () => { try { const L = typeof document !== 'undefined' && document.getElementById && document.getElementById('log'); if (L) L._len = -1; if (B.ui && B.ui.render && B.ui.cur === 'game') B.ui.render(); } catch (e) { } };
const verbo = (G, c) => { if (c[0] === 'R') return `morou no ${c.slice(1)}`; const d = DE[c]; return d && X.F[d[0]] && X.F[d[0]][d[1]] ? X.F[d[0]][d[1]][3] : ''; };
B.on('afterYear', G => {
  if (!G || !G.me || mudo() || (B.sys.modos && B.sys.modos.vivendo)) return;
  const s = st(G); if (s.ok) return;
  // a vida paralela não repete os hábitos da parte que as duas dividem
  if (!s.pz && B.sys.ese && B.sys.ese.par && B.sys.ese.par(G)) { s.pz = 1; s.h = {}; s.cv = null; }
  try {
    // o que é passageiro (fama, casamento, canal) fica anotado no ano em que aconteceu
    for (const c of colhe(G)) if (!parte(s.c).includes(c)) s.c += c;
    if (s.cv && !s.cv[2] && !G.dead && cumpriu(G, s.cv[0])) { s.cv[2] = 1; const v = verbo(G, s.cv[0]); if (v) chama(G, B.freshPick('cl_ac', X.ACONTECEU)(CL.total() + 1, v), 'good'); }
  } catch (e) { console.error('cl ano', e); }
}, 985);

// ENCONTROS: entram na mesma vaga rara do eco (js/sys/frescor_eco.js), no máximo um por vida
const EC = B.frescor && B.frescor.eco, CF = B.frescor;
if (EC && EC.CENAS && B.ev && CF.v) {
  const V = CF.v, S = (k, d) => B.stat(k, d), gg = (x, a, b) => (x.g === 'f' ? b : a), boa = t => ({ t, c: 'good' });
  const nada = G => !(G.cf && G.cf.ec), aqui = G => G.country === 'BR' && V.livre();
  const cova = x => ((B.meta && B.meta.cemetery) || []).find(l => l && l.name === x.n && l.born === x.b && l.died === x.d);
  const rosto = (x, a) => ({ id: 'c' + x.n, age: B.clamp(Math.round(a), 6, 95), g: x.g, av: x.av, alive: true, first: x.f, bond: 60 });
  const registro = x => { const l = cova(x), h = l && marcaL(l); return vidas().find(r => r.h === h); };
  const cena = (id, tipo, d) => {
    EC.CENAS.push(id);
    B.ev({ id, min: d.min, max: 110, p: 0, icon: d.i, dx: d.dx, title: d.t, cond: G => nada(G) && aqui(G) && (!d.q || d.q(G)) && !!acha(tipo, d.f),
      setup: G => { if (!nada(G)) return null; const x = EC.escolhe(tipo, d.f); if (!x) return null; const c = d.c ? d.c(x, G) : {}; if (!c) return null; c.x = x; c.cfav = rosto(x, d.rosto(x)); CF.st(G).ec = [G.year, id, x.n]; return c; }, text: d.x, choices: d.o });
  };
  // pergunta sem gastar a vez de ninguém (EC.escolhe anota quem saiu)
  const acha = (tipo, q) => { const G = B.G; return EC.vidas().some(l => { const x = { n: l.name, f: l.name.split(' ')[0], g: l.g, a: G.year - l.born, b: l.born, d: l.died, ai: l.age, viva: G.year >= l.born && G.year < l.died }; return (tipo === 'viva' ? x.viva && x.a >= 14 && x.a <= 95 : !x.viva && G.year > x.d && x.ai >= 14) && (!q || q(x)); }); };
  cena('cl_retrato', 'morta', { min: 9, i: '🖼️', dx: 'O retrato na padaria', t: 'Entre o alvará e o calendário', f: x => x.ai >= 18 && !!registro(x), rosto: x => Math.max(18, x.ai - 12), c: x => ({ l: CL.linha(registro(x)) }),
    x: (G, c) => `Na parede da padaria tem um retrato: ${c.x.n}. Embaixo, escrito à mão: “${c.l}” O dono diz que já estava ali quando ele comprou o ponto.`,
    o: [
      { t: 'Perguntar por que não tirou', fx: () => { S('hap', 3); return boa('“Tirei uma vez. O forno parou.” Ele pendurou de volta na mesma tarde, e o pão cresceu.'); } },
      { t: 'Endireitar a moldura', fx: (G, c) => { S('hap', 2); S('karma', 1); return `Você endireitou. No dia seguinte estava torta outra vez, um pouco para o lado da mesa em que você senta.`; } }
    ] });
  cena('cl_vizinho', 'viva', { min: 9, i: '📦', dx: 'Quem se mudou para a casa da frente', t: 'Mudança na casa da frente', f: x => x.a >= 19 && x.a <= 80 && x.d - B.G.year >= 4, rosto: x => x.a,
    x: (G, c) => `Um caminhão parou na casa da frente. ${c.x.n}, ${c.x.a} anos, carregou a última caixa, acenou e disse o nome. Você quase disse junto.`,
    o: [
      { t: 'Atravessar a rua com um bolo', fx: (G, c) => { mora(G, c.x); S('hap', 5); S('karma', 2); return boa(`${c.x.f} aceitou o bolo e perguntou como você sabia que ${gg(c.x, 'ele', 'ela')} não gosta de coco. Você não sabia. Só não tinha posto.`); } },
      { t: 'Acenar da janela', fx: (G, c) => { mora(G, c.x); S('hap', 2); return `${c.x.f} acenou de volta com a mesma mão. As duas cortinas fecharam ao mesmo tempo.`; } }
    ] });
  const mora = (G, x) => { st(G).vz = { h: marcaL(cova(x) || {}), n: x.n, g: x.g, c: G.city, y: G.year, q: 0 }; };
  // a casa da frente segue o roteiro que você já conhece: no máximo duas notícias e a despedida, no ano certo
  const FEITO = /^(Casou|Venceu|Ganhou|Vendeu|Adotou|Viajou|Escreveu|Publicou|Lançou|Salvou|Plantou|Formou-se|Abriu|Gravou|Construiu|Aposentou-se|Comprou|Nasceu (o filho|a filha)|Ficou noiv|Promovid|Desfilou)/;
  const casaDaFrente = G => {
    const z = G.cl && G.cl.vz; if (!z || z.fim || G.dead || !V.livre()) return; if (G.city !== z.c) { z.fim = 1; return; }
    const l = ((B.meta && B.meta.cemetery) || []).find(q => q && marcaL(q) === z.h); if (!l) { z.fim = 1; return; }
    const p = z.n.split(' ')[0];
    if (G.year >= l.died) { z.fim = 1; if (G.year === l.died) B.log(B.freshPick('cl_vzf', [`A casa da frente não abriu a janela. ${z.n} morreu aos ${B.anos(l.age)}. Você já sabia o ano, e nunca disse.`, `${z.n}, da casa da frente, morreu aos ${B.anos(l.age)}. No velório, você soube onde ficavam os copos.`]), 'bad'); return; }
    if (z.q >= 2 || G.year === z.y) return; const m = (l.moments || []).find(q => q && q.year === G.year && FEITO.test(q.t || '') && !/faleceu|\bvocê\b|\bseu\b|\bsua\b/i.test(q.t)); if (!m) return;
    z.q++; const t = m.t.charAt(0).toLowerCase() + m.t.slice(1).replace(/[.!]+$/, '').replace(/^(promovid|formad)/, 'foi $1');
    B.log(B.freshPick('cl_vz', [`${p}, da casa da frente, ${t}. Você deu os parabéns um dia antes, sem querer.`, `Notícia da casa da frente: ${p} ${t}. Você já tinha comprado o cartão.`, `${p}, da frente, ${t}. A rua inteira se espantou, menos você.`]), '');
  };
  B.on('afterYear', G => { if (mudo() || !G || !G.me) return; try { casaDaFrente(G); } catch (e) { console.error('cl vizinho', e); } }, 96);
  const linha = (id, tipo, q, t, fil) => EC.LINHAS.push({ id, tipo, q, t, f: fil });
  linha('cl_rua', 'morta', G => aqui(G) && G.me.age >= 8, x => `Trocaram a placa da esquina: agora é Rua ${x.n}. Embaixo, menor, “${x.b}–${x.d}”. Na fila do pão ninguém sabia quem foi. Você achou a rua bem localizada.`, x => x.ai >= 25);
  const ERRO = [['caiu de um cavalo', 'nenhum cavalo'], ['fugiu com o circo', 'nenhum circo'], ['foi engolid{o} por uma baleia', 'nenhuma baleia'], ['fez um milagre em cidade pequena', 'nenhum milagre'], ['venceu um duelo de violão', 'nenhum duelo']];
  linha('cl_errado', 'morta', G => aqui(G) && G.me.age >= 10, x => { const k = (cova(x) || {}).kids | 0, e = ERRO[h36(x.n) % ERRO.length]; return `Na fila da lotérica contavam a história de ${x.n}, que teve ${k + 6} filhos e ${conc(x, e[0])}. ${k === 1 ? 'Foi um filho' : k ? `Foram ${k} filhos` : 'Foram zero filhos'} e ${e[1]}. Você não corrigiu, nem sabe explicar como saberia.`; }, x => x.ai >= 25);
  linha('cl_parente', 'morta', G => aqui(G) && G.me.age >= 18, (x, G) => `No cartório perguntaram se você era parente de ${x.n}. Você disse que não. A moça olhou a ficha, olhou você, olhou a ficha e carimbou mesmo assim.`, x => x.ai >= 25);
}

// A TELA DE MORTE: o que esta vida pôs no álbum
CL.nomeFig = c => { const d = figDe(c); return d ? [X.F[d[0]][d[1]][0] || '📍', X.F[d[0]][d[1]][1]] : null; };
if (B.DEATH) B.DEATH.push({
  id: 'cl', order: 26,
  html: G => {
    CL.registra(G); const s = G.cl || {}, L = (s.nv || []).map(CL.nomeFig).filter(Boolean), fe = (s.fe || []).map(k => X.CAPAS.find(c => c.k === k)).filter(Boolean), n = CL.total();
    if (!n) return ''; const m = L.slice(0, 4).map(x => `${x[0]}\u00a0${esc(x[1])}`).join(' · '), r = L.length - 4;
    return `<div class="cl-dx">${L.length ? `<p><b>${L.length === 1 ? 'Uma figurinha nova' : L.length + ' figurinhas novas'}</b> ${m}${r > 0 ? ` e mais ${r}` : ''}</p>` : ''}${fe.map(c => `<p class="cl-dfe">${c.i} A capa ${esc(c.n)} chegou à metade. Uma das figurinhas dela é sobre você.</p>`).join('')}<button type="button" class="btn cl-dbt" data-clabre="cidade">🏘️ ${n === 1 ? 'O que esta vida construiu' : `Ver o lote ${G.me.g === 'f' ? 'da' : 'do'} ${esc(G.me.first)} na cidade`}</button></div>`;
  },
  mount: root => root.querySelectorAll('[data-clabre]').forEach(b => { b.onclick = () => { B.sfx('tap'); if (CL.abre) CL.abre(b.dataset.clabre); }; })
});
})();
