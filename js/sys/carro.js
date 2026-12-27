/* BoboLife — O carro da sua vida (motor, prefixo kr_). Depois de carro_txt.js, carro_arte.js, volante.js e descoberta.js.
   O que o carro mostra sai do que já aconteceu (gente, diário, multas). Quem nunca abre a tela não tem G.kr, e nada aqui sorteia fora do toque.
   G.kr = { c: { uid: { d defeito, n nome, g gênero } }, f: nome do carro da família { n, g },
            v: [vendidos], l: [o que saiu do porta-luvas: ícone, nome, frase, carro, ano], t: [viagens { y, d, u, a quem, m lembrança, b quem fingiu dormir, x o que ouviu, k criança }],
            r: viagem em andamento, au: aula em andamento, a: quem ensinou [id, jeito, ano, "seu pai"], en: quantos ensinou, us: [cenas já vistas], w: lembranças } */
'use strict';
(function () {
const B = window.B, KR = B && B.sys && B.sys.carro; if (!KR || !KR.arte || !B.addMenu) return;
const X = KR.X, AR = KR.arte, UI = () => B.ui;
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };
const idade = G => G.me.age, ve = G => (G && G.kr) || {}, lista = x => (Array.isArray(x) ? x : []), cap = s => String(s).replace(/^([“"(]*)(\p{Ll})/u, (m, a, b) => a + b.toUpperCase());
const st = G => { const s = G.kr || (G.kr = {}); if (!s.c) s.c = {}; for (const k of ['v', 'l', 't', 'us']) if (!Array.isArray(s[k])) s[k] = []; return s; };
const EX = () => B.sys.exterior, loc = s => { const E = EX(); return E && E.fora && E.fora() && E.tr ? E.livre(E.tr(s)) : s; };
const real = G => !!(G.royal && G.royal.st !== 'deposto'), V = () => B.sys.volante, travado = G => !G || !G.me || G.dead || G.prison || B.away() || (G.rs && G.rs.in);

// ==== GENTE E TEXTO
const PAR = ['conjuge', 'noivo', 'namorado'], ORD = [...PAR, 'filho', 'enteado', 'pet', 'melhoramigo', 'irmao', 'mae', 'pai', 'padrasto', 'neto', 'amigo', 'avo', 'primo', 'sobrinho', 'tio', 'cunhado', 'sogro'];
const pet = p => !!p && p.rel === 'pet', chama = p => (['mae', 'pai', 'padrasto', 'avo', 'sogro'].includes(p.rel) ? `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}` : p.first);
const de = n => (/^seu /.test(n) ? 'do ' : /^sua /.test(n) ? 'da ' : 'de ') + n, aa = n => (/^seu /.test(n) ? 'ao ' : /^sua /.test(n) ? 'à ' : 'a ') + n;
const longe = (G, p) => { const E = EX(); return !!(E && E.imig && E.imig(G) && ['mae', 'pai', 'padrasto', 'irmao', 'avo', 'tio', 'primo'].includes(p.rel) && !B.moraCom(p)); };
const aqui = (G, p) => !!p && p.alive !== false && !p.away && !p.prison && !p.coma && (p.hea == null || p.hea >= 25) && (pet(p) || B.perto(p)) && !longe(G, p);
const nota = p => (p.bond ?? 50) + (PAR.includes(p.rel) ? 60 : /^(filho|enteado)$/.test(p.rel) ? (p.age < 18 ? 50 : 15) : 0);
const gente = G => G.npcs.filter(p => ORD.includes(p.rel) && aqui(G, p) && (pet(p) ? p.species === 'Cachorro' : p.age >= 3 && p.age <= 92) && (p.bond ?? 50) >= 25 && (idade(G) >= 16 || /^(mae|pai|padrasto|irmao|avo|pet|tio)$/.test(p.rel))).sort((a, b) => nota(b) - nota(a));
const grupo = p => (PAR.includes(p.rel) ? 'par' : /^(melhoramigo|amigo|primo|cunhado)$/.test(p.rel) ? 'amigo' : /^(filho|enteado)$/.test(p.rel) ? (p.age < 12 ? 'cri' : p.age < 20 ? 'teen' : 'fad') : /^(neto|sobrinho)$/.test(p.rel) ? (p.age > 11 ? '*' : p.rel === 'neto' ? 'neto' : 'cri') : p.rel);
const tx = (s, c) => {
  const f = (c.lg || c.G.me).g === 'f', a = c.A, af = !!a && a.g === 'f', nm = { A: a && chama(a), B: c.B && chama(c.B), Q: c.Q, C: c.C };
  s = String(s || '').replace(/\$(\w)/g, (m, k) => (c[k] == null ? m : c[k])).replace(/\{([^|}]*)\|([^}]*)\}/g, (m, x, y) => (af ? y : x)).replace(/\[([^|\]]*)\|([^\]]*)\]/g, (m, x, y) => (f ? y : x)).replace(/<([^|>]*)\|([^>]*)>/g, (m, x, y) => (f && af ? y : x));
  s = s.replace(/(^|[.!?…]”? |“)?%([da]?)([ABQC])/g, (m, ini, pr, k) => { let n = nm[k]; if (!n) return m; n = pr === 'd' ? de(n) : pr === 'a' ? aa(n) : n; return ini == null ? n : ini + cap(n); });
  return loc(cap(s));
};
const frase = (k, L) => B.freshPick('kr_' + k, L);
const novo = (G, L) => { const s = st(G), F = L.filter(e => !s.us.includes(e.i)), e = B.pick(F.length ? F : L.slice().sort((a, b) => s.us.indexOf(a.i) - s.us.indexOf(b.i)).slice(0, Math.max(1, L.length >> 1))); if (!e) return ''; s.us = s.us.filter(i => i !== e.i).concat(e.i).slice(-44); return e.i; };

// ==== OS CARROS: o que não foi guardado sai sempre igual do número de cada um
const bens = G => (G.assets || []).filter(a => a && a.kind === 'carro' && !a.junk && AR.tipo(a.name, a.cat) !== 'bici'), limpo = n => String(n || 'carro').replace(/ 0km$| \([^)]*\)$| da crise$/, '');
const pool = f => Object.keys(X.DEF).filter(k => X.DEF[k][5].includes(f)), o_ = (n, g) => (g === 'f' ? 'a ' : 'o ') + n;
const fichas = G => {
  const C = ve(G).c || {}, usados = new Set([...bens(G).map(a => (C[a.uid] || {}).d), ...lista(ve(G).v).map(v => v.d)]);
  return bens(G).map(a => {
    const s = C[a.uid] || {}, k = AR.tipo(a.name, a.cat), m = limpo(a.name), caro = (a.price || a.value || 0) / (a.cpiAt || 1) >= 9e4 && !/usad|semi|velh|Fusc/i.test(a.name), P = pool(k === 'moto' ? 'm' : caro ? 'n' : 'u'), L = P.filter(x => !usados.has(x)), Z = L.length ? L : P, d = X.DEF[s.d] ? s.d : Z[hash(a.uid + 'd') % Z.length]; usados.add(d);
    return { a, u: a.uid, k, c: AR.cor(k, hash(a.uid)), d, D: X.DEF[d], m, n: s.n || '', C: s.n ? o_(s.n, s.g) : k === 'moto' ? 'a moto' : 'o carro', y: G.year - idade(G) + (a.bought || 0), novo: caro };
  });
};
const guarda = (G, f) => { const s = st(G), c = s.c[f.u] || (s.c[f.u] = {}); if (!c.d) c.d = f.d; return c; };
const familia = G => { // para quem ainda não tem o seu
  const f = ve(G).f || {}, r = B.parents().filter(p => !p.away), w = hash(G.birthYear + G.me.last + G.cls), rico = /rica|milion/.test(G.cls); if (!r.length || real(G) || (G.cls === 'pobre' && w % 5 < 2) || (idade(G) > 17 && (idade(G) > 24 || !r.some(p => B.moraCom(p))))) return null;
  const k = ({ pobre: ['fusca', 'hatch'], rica: ['suv', 'seda'], milionaria: ['suv', 'limo'] }[G.cls] || ['hatch', 'seda'])[w % 2], P = pool(rico ? 'n' : 'u'), d = P[(w >>> 5) % P.length];
  return { u: 'f', k, c: AR.cor(k, w >>> 3), d, D: X.DEF[d], m: 'O carro da família', n: f.n || '', C: f.n ? o_(f.n, f.g) : 'o carro', y: G.birthYear - 3, novo: rico, fam: 1 };
};
const batidas = f => lista(f.a && f.a.kb), adesivos = (G, f) => { const L = B.kids().some(k => k.age < 3) && f.k !== 'moto' ? ['👶'] : []; for (const t of lista(ve(G).t)) { const d = t.u === f.u && !t.k && X.DEST.find(x => x[0] === t.d); if (d && !L.includes(d[1])) L.push(d[1]); } return L.slice(-4); };

// ==== O PORTA-LUVAS: cada coisa é um fato da vida, do tempo daquele carro. Devolve [{ p de quem, y ano, x }]
const um = b => (b ? [{}] : []);
const ACHA = {
  nasc: c => c.filhos.filter(p => p.met === idade(c.G) - p.age && c.ano(p) >= c.y0).map(p => ({ p, y: c.ano(p) })), meia: c => c.filhos.filter(p => p.age >= 15 && c.ano(p) + 4 >= c.y0).map(p => ({ p })),
  fita: c => c.q('ex').filter(p => c.quando(p) >= c.y0 - 8 && p.age >= 18).map(p => ({ p })), batom: c => c.q('amante').filter(p => p.g === 'f' && c.quando(p) < c.y).map(p => ({ p, y: c.quando(p) })), botao: c => c.q('amante').filter(p => p.g !== 'f').map(p => ({ p, y: c.quando(p) })),
  multa: c => lista(c.G.vl && c.G.vl.fines).filter(m => m[0] >= c.y0).slice(-2).map(m => ({ y: m[0], x: m[3] })), oculos: c => c.morto(/^(pai|avo)$/, 0).concat(c.morto(/^mae$/, 2)), lista: c => c.morto(/^mae$/, 1).concat(c.morto(/^(conjuge|noivo|namorado)$/, 0)), bala: c => c.morto(/^avo$/, 0),
  pelom: c => c.q('pet').filter(p => !p.alive && p.species === 'Cachorro' && p.deathYear >= c.y0).map(p => ({ p })),
  chave: c => c.q('excon').filter(p => p.married != null).slice(-1).map(p => ({ p })), cadarco: c => c.mo(/^Saiu da prisão/),
  foto: c => { const y = (c.G.licenses || {})[c.f.k === 'moto' ? 'moto' : 'carro']; return y >= c.y0 - 1 && y > 1900 ? [{ y }] : []; },
  demissao: c => (c.G.job && c.G.job.yrs >= 4 && B.temFirma(c.G) && c.y - c.y0 >= 3 ? [{ y: Math.max(c.y0, c.y - 3) }] : []), aula: c => { const a = ve(c.G).a; return a && c.y0 - a[2] <= 5 ? [{ y: a[2], q: de(a[3]) }] : []; },
  guardanapo: c => c.tr.filter(t => t.n).map(t => ({ y: t.y, n: t.n })).slice(-1), anao: c => c.tr.filter(t => t.o).slice(-1).map(t => ({ y: t.y })), loto: c => [{ y: c.y - 2 }], manual: c => um(c.f.novo), fenda: c => um(!c.f.novo), escuros: () => um(1)
};
const COMUM = 3; // até este peso, coisa de qualquer carro
const objetos = (G, f) => {
  const y0 = f.y, n0 = G.year - idade(G), q = r => G.npcs.filter(p => p.rel === r), c = { G, f, y0, n0, y: G.year, q, ano: p => G.year - p.age, quando: p => Math.max(y0, n0 + (p.met || 0)), filhos: q('filho').filter(p => p.alive && G.year - p.age >= y0 - 14),
    morto: (re, par) => G.npcs.filter(p => !p.alive && re.test(p.rel) && p.deathYear > y0 && (p.bond ?? 50) >= 40 && (!par || hash(p.id) % 2 === par - 1)).map(p => ({ p, y: p.deathYear, q: de(chama(p)) })),
    mo: re => lista(G.moments).filter(m => m && m.year >= y0 && re.test(m.t)).slice(-1).map(m => ({ y: m.year })), tr: lista(ve(G).t).filter(t => t.u === f.u && !t.k).map(t => { const p = t.a && B.npc(t.a); return Object.assign({ n: p && !pet(p) ? chama(p) : '' }, t); }) };
  const outros = bens(G).filter(a => a !== f.a), meu = (k, y) => { const L = [f.u, ...outros.filter(a => n0 + (a.bought || 0) <= y).map(a => a.uid)].sort(); return L[hash(k) % L.length] === f.u; }, out = [];
  for (const [i, ic, nome, w, T] of X.OBJ) {
    if (f.k === 'moto' && /^(nasc|meia|pelom|manual)$/.test(i)) continue; let L = []; try { L = ACHA[i](c); } catch (e) { console.error('porta-luvas', i, e); }
    if (w > COMUM && !/^(foto|guardanapo|anao)$/.test(i)) L = L.filter(o => meu(i + (o.p ? o.p.id : o.y), o.y || G.year)); if (!L.length) continue; // quem tem cinco carros tem coisa em todos
    const o = L[hash(f.u + i) % L.length], p = o.p, y = Math.max(y0, o.y || (/^(manual|fenda)$/.test(i) ? 0 : G.year)), x = { G, A: p, n: o.n || (p ? chama(p) : ''), y: /^(foto|aula)$/.test(i) ? o.y : y, a: B.anos(Math.max(1, G.year - y)), x: o.x, q: o.q }; if (i === 'loto' && o.y < y0) continue;
    out.push({ i, k: i + (p ? p.id.slice(0, 4) : ''), ic, w, n: tx(nome, x), t: tx(T[hash(f.u + i) % T.length], x) });
  }
  const o1 = out.filter(o => o.w > COMUM).sort((a, b) => b.w - a.w || hash(f.u + a.i) - hash(f.u + b.i)).slice(0, 7); return o1.concat(out.filter(o => o.w <= COMUM).sort((a, b) => hash(f.u + a.i) - hash(f.u + b.i)).slice(0, Math.max(2, 4 - o1.length)));
};
const maePai = (G, L) => !(G.flags && G.flags.parentsDivorced) && ['mae', 'pai'].every(r => L.some(p => p.rel === r && p.alive));
const objetosK = G => { const w = G.me.first + G.birthYear; return X.OBJK.filter(o => !o[3] || maePai(G, B.parents())).sort((a, b) => hash(w + a[1]) - hash(w + b[1])).slice(0, 5).map(o => ({ k: o[1], ic: o[0], w: 9, n: o[1], t: loc(o[2]) })); };

// ==== VENDER: três coisas no bolso. js/sys/assets.js chama; go faz a venda de verdade
KR.vende = (x, preco, go) => {
  const G = B.G, f = fichas(G).find(z => z.a === x), usou = f && (ve(G).c || {})[f.u]; if (!f) return go();
  const L = objetos(G, f).filter(o => o.i !== 'anao'), S = new Set(), F = L.filter(o => o.w > COMUM);
  const vai = le => { const r = go(), s = st(G), b = L.find(o => !le.includes(o)); s.l = s.l.concat(le.map(o => [o.ic, o.n, o.t, f.n || f.m, G.year])).slice(-12); delete s.c[f.u]; s.v = s.v.concat({ u: f.u, m: x.name, ic: x.icon || '🚗', k: f.k, c: f.c, d: f.d, n: f.n, g: f.C[0] === 'a' ? 'f' : 'm', y: G.year, b: b ? [b.ic, b.n, b.t] : 0 }).slice(-4); return r; };
  if (F.length < 4) return usou ? vai(F) : go();
  UI().push(() => ({ title: 'Esvaziar o porta-luvas', top: `<p class="kr-tx">${B.esc(loc(X.ESVAZIA))}</p>`, items: [
    ...L.map(o => ({ icon: o.ic, t: o.n, s: o.t, cls: S.has(o) ? 'kr-sim' : '', r: S.has(o) ? 'no bolso' : '', fn: () => { if (!S.delete(o)) { if (S.size > 2) return UI().toast('Só cabem três. Para levar este, devolva um.', '🧥'); S.add(o); } UI().refresh(); } })),
    { icon: '🤝', t: `Entregar a chave por ${B.fmt(Math.max(0, preco))}`, s: S.size ? `${S.size} no bolso, o resto vai com o carro` : 'Tudo vai com o carro', hot: true, fn: () => { UI().back(); return UI().act(() => { if (!G.assets.includes(x)) return null; const r = vai([...S]); r.t += ' ' + loc(X.FOI); return r; }); } }] }));
  return null;
};

// ==== A ESTRADA
const LUG = { moto: 1, esporte: 1, bus: 3 }, podeGuiar = (G, f) => !!(V().podeDirigir(G) && (G.licenses || {})[f.k === 'moto' ? 'moto' : 'carro']), guia = p => !!p && !pet(p) && ((p.age >= 21 && p.age <= 80 && !/^(enteado|filho)$/.test(p.rel)) || !!(p.kd && p.kd.cnh));
const destinos = G => { // [destino, de quem é a casa]
  const w = hash(G.year + G.me.first), D = i => X.DEST.find(d => d[0] === i), ja = lista(ve(G).t).map(x => x.d), p = G.npcs.filter(q => q.alive && !q.away && !longe(G, q) && /^(avo|mae|pai|irmao|tio)$/.test(q.rel) && q.age >= 25 && !B.moraCom(q) && !q.prison && (q.bond ?? 50) >= 30 && (idade(G) >= 18 || /^(avo|tio)$/.test(q.rel))).sort((a, b) => (b.rel === 'avo') - (a.rel === 'avo') || (b.bond || 0) - (a.bond || 0))[0];
  const out = p && !(ja.includes('parente') && w % 2) ? [[D('parente'), de(chama(p))]] : [];
  X.DEST.slice(0, 5).sort((a, b) => ja.includes(a[0]) - ja.includes(b[0]) || hash(w + a[0]) - hash(w + b[0])).forEach(d => { if (out.length < 3) out.push([d, '']); });
  if (G.money < B.price(400) && !out.some(o => o[0][0] === 'padaria')) out[2] = [D('padaria'), '']; return out;
};
const preco = (G, d, f, n) => Math.max(10, Math.round(B.price(d[4] * (f.k === 'bus' ? 0.35 * (n + 1) : f.k === 'moto' ? 0.5 : /limo|esporte|picape|suv/.test(f.k) ? 1.5 : 1)) / 10) * 10);
const BUS = G => ({ u: 'b', k: 'bus', c: AR.cor('bus', G.birthYear), m: 'Ônibus', n: '', C: 'o ônibus' }), qualCarro = (G, u) => (u === 'f' ? familia(G) : fichas(G).find(f => f.u === u)) || BUS(G), naRua = G => fichas(G).filter(f => !f.a.vlPatio && !f.a.impounded && (f.a.cond ?? 50) > 5);
const foi = G => !!(G.yr && G.yr.acts && G.yr.acts.kr_via), CENAS = { P: X.PARA, T: X.TORTO, C: X.PAPO, K: X.KID, O: X.BUS, V: [X.VOLTAK] };
// sem ninguém junto, só as respostas que não falam de ninguém; de ônibus não tem pista nem pedágio na conversa; só quem dirige passa da entrada de propósito
const COMA = /%[da]?[AB]|[{<]|[Vv]ocês/, solo = e => !COMA.test(e.t) && e.o.filter(o => !COMA.test(o[0] + o[1])).length > 1, ROD = /pista|volante|dirig|entrada|pedágio|carro|vidro|rádio|para-brisa|tanque/, MOTO = /dorm|rádio|o som|para-brisa|volante|vidro|janela/, GUIA = /^(filho2|cri1|neto1|pai[12]|mae2|geral|so2)$/;
const veta = c => ({ bus: ROD, moto: MOTO }[c.f.k] || /^$/);
const ctx = (G, R) => { const L = R.g.map(i => B.npc(i)).filter(Boolean), a = L[0], b = L.slice(1).find(p => !pet(p) && p.age < 14) || (a && !pet(a) && a.age < 14 ? a : null) || L.slice(1).find(p => !pet(p)) || a, f = qualCarro(G, R.u); return { G, A: a, B: b, f, C: f.C, x: R.x }; };
const morto = G => G.npcs.filter(p => !p.alive && G.year - p.deathYear >= 1 && G.year - p.deathYear <= 25 && ['mae', 'pai', 'avo', ...PAR, 'melhoramigo', 'irmao'].includes(p.rel) && (p.bond ?? 50) >= 60).sort((a, b) => b.deathYear - a.deathYear)[0];
const acordado = (G, p) => p && p.age >= 15 && lista(ve(G).t).find(t => t.b === p.id && !t.z && G.year - t.y >= 7), curva = (G, L) => { for (const t of lista(ve(G).t)) { const p = t.k && t.x && !t.z && idade(G) >= 18 && L.find(q => q && q.id === t.a); if (p) return [t, p]; } return null; };
const SE = {
  carro: (G, c) => !/bus|moto/.test(c.f.k), atras: (G, c) => c.B !== c.A && c.B.age >= 5 && c.B.age <= 13 && /^(filho|enteado)$/.test(c.B.rel),
  infancia: (G, c) => c.A.age >= 18 && (c.A.met || 0) <= 6, carrofam: (G, c) => G.cls !== 'pobre' && (c.A.met || 0) === 0, luto: G => morto(G), acord: (G, c) => acordado(G, c.A), bus: (G, c) => c.f.k === 'bus'
}, vale = (G, e, c, R) => (!e.c || !!SE[e.c](G, c)) && !veta(c).test(JSON.stringify([e.t, e.o])) && (R.eu || !GUIA.test(e.i));
KR.comeca = (G, u, ids, d, x) => {
  const s = st(G), f = qualCarro(G, u), k = idade(G) < 16, L = ids.map(i => B.npc(i)).filter(Boolean), v = k ? 0 : preco(G, d, f, L.length); if (v && !B.pay(v)) return null; B.limit('kr_via', 1); if (!k) B.bigUse();
  const cv = !k && curva(G, L), fr = cv ? cv[1] : L.find(p => acordado(G, p)); if (fr) L.unshift(L.splice(L.indexOf(fr), 1)[0]); // quem tem o que contar vai na frente
  const R = s.r = { u, g: L.map(p => p.id), d: d[0], x: x || '', y: G.year, n: 0, eu: !k && u !== 'b' && podeGuiar(G, f) ? 1 : 0, k: k ? 1 : 0, b: 0, h: 0, v }, c = ctx(G, R), so = !L.length || pet(c.A), Q = [], num = (t, L) => { const i = L.length && novo(G, L); if (i) Q.push(t + i); }, ok = e => vale(G, e, c, R) && (!so || solo(e)), P = X.PARA.filter(ok), jaK = lista(s.t).filter(t => t.k), boi = c.B && !pet(c.B) && u !== 'b';
  if (k) { num('P:', P); if (!jaK.length) Q.push('K:kjan'); if (boi) Q.push('B:'); Q.push('F:'); Q.push(jaK.some(t => t.x) ? 'K:kretro' : maePai(G, L) && u !== 'b' ? 'K:kdorme' : 'K:kdorme1'); }
  else {
    if (u === 'b') { Q.push(so ? 'O:so' : 'O:bus'); if (P.length && s.us.includes('vinte')) num('P:', P); else { Q.push('O:vinte'); s.us.push('vinte'); } } else { if (!so && f.k !== 'moto') Q.push('S:'); num('P:', P); }
    if (boi) Q.push('B:'); if (u !== 'b') num('T:', X.TORTO.filter(ok)); Q.push('F:');
    const q = !L.length ? 'so' : so ? 'pet' : grupo(c.A), C = X.PAPO.filter(e => e.q.includes(q) && vale(G, e, c, R)), ja = C.find(e => e.i === 'acord') || (!lista(s.t).some(t => t.b) && C.find(e => e.i === 'dorme')); if (!so && C.every(e => s.us.includes(e.i))) C.push(...X.PAPO.filter(e => e.q[0] === '*' && vale(G, e, c, R))); // essa pessoa já disse tudo
    if (cv) Q.push('V:kvolta'); else num('C:', ja ? [ja] : C);
  }
  R.s = Q; return R;
};
// a cena de agora: { ic, t, o, m, c contexto, r código, a tipo, i }. O texto sorteado fica guardado para não mudar no meio
const cena = (G, R) => {
  const r = R.s[R.n]; if (!r) return null; const c = ctx(G, R), [a, i] = r.split(':'), so = !c.A || pet(c.A), fx = (k, L) => { const q = R.q || (R.q = {}), z = k + R.n; if (q[z] == null) q[z] = L.indexOf(frase(k, L)); return L[q[z]] || L[0]; }; let e = CENAS[a] && CENAS[a].find(z => z.i === i);
  if (a === 'S') { const g = X.SOMQ[grupo(c.A)] ? grupo(c.A) : ''; e = { ic: '🎵', t: X.SOM[R.y % 2], o: [['%A escolhe', fx('sq' + g, X.SOMQ[g]), 1], ['Você escolhe', fx('se', X.SOMEU), 0, 1]] }; }
  else if (a === 'B') e = { ic: '🐂', t: X.BOI.t, boi: 1, o: [] };
  else if (a === 'F') { const d = X.DEST.find(z => z[0] === R.d), D = d[5].filter(z => !(so && COMA.test(z)) && !veta(c).test(z)); e = { ic: d[1], t: fx('d' + R.d + (so ? 's' : ''), D.length && !so ? D : X.CHEGASO), fim: 1, o: [] }; } if (!e) return null;
  if (a === 'V' || i === 'acord') { const t = (a === 'V' ? (curva(G, [c.A]) || [])[0] : acordado(G, c.A)) || { y: R.cy, x: R.cx }; c.y = t.y; c.x = t.x; } else if (i === 'irmao1') c.y = G.year - idade(G) + 8 + hash(c.A.id) % 4; else if (i === 'so1') c.A = morto(G);
  return Object.assign({}, e, { c, r, a, i });
};
const visivel = (G, R, o) => (!(o[4] || {}).$ || idade(G) >= 16) && (/^[CKVO]/.test(R.s[R.n]) || !COMA.test(o[0] + o[1]) || (!!R.g[0] && !pet(B.npc(R.g[0]))));
const escolhe = KR.escolhe = (G, n, boi) => { // n: a opção; boi: como terminou o jogo
  const R = ve(G).r, e = cena(G, R); if (!e || R.o != null) return; if (e.boi) { R.o = 0; R.t = boi; R.h += 2; R.b++; R.m = e.r; return; }
  const o = e.o[n], x = o[4] || {}, c = e.c; if (x.$) { const v = B.price(x.$); if (!B.pay(v)) { UI().toast('Não sobrou para isso. Só a gasolina da volta.', '💸'); return; } R.v += v; }
  R.o = n; R.b += o[2] || 0; R.h += o[3] || 0; if (x.ob) R.ob = 1; if (e.m && (!R.m || x.ob || hash(R.y + e.r) % 2)) R.m = e.r; if (e.d) { R.p = e.r; R.cy = c.y; if (x.d) R.pd = x.d; } if (x.ac) { R.bb = c.B.id; R.ac = x.ac; } if (x.k) R.ac = x.k; if (e.i === 'so1') R.mo = c.A && c.A.id;
  const t = e.i === 'acord' ? acordado(G, c.A) : e.a === 'V' ? (curva(G, [c.A]) || [])[0] : null; if (t) { R.cx = c.x; t.z = 1; }
};
const segue = KR.segue = G => { const R = ve(G).r; R.n++; delete R.o; delete R.t; return R.n >= R.s.length ? termina(G) : null; };
const acha = m => { const [a, i] = String(m || '').split(':'); return a === 'B' ? X.BOI : CENAS[a] && CENAS[a].find(z => z.i === i); };
const juntos = R => { const N = R.g.map(i => B.npc(i)).filter(Boolean).map(chama), n = N.length; return !n ? '' : ' com ' + (n < 3 ? N.join(' e ') : `${N[0]}, ${N[1]} e ${n === 3 ? N[2] : 'mais ' + (n - 2)}`); };
const termina = G => {
  const s = st(G), R = s.r, c = ctx(G, R), d = X.DEST.find(z => z[0] === R.d), e = acha(R.p), h0 = G.me.hap, ch = [], D = tx(d[3], { G, x: R.x }).replace(/^./, z => z.toLowerCase()); s.r = null; if (R.mo) c.A = B.npc(R.mo); if (R.cy) c.y = R.cy;
  const t = loc(`${d[1]} Você foi${juntos(R)} ${D}${R.u === 'b' ? ', de ônibus' : c.f.n ? `, n${c.f.C}` : ''}. ${e ? tx(R.pd || e.d, c) : ''}`.trim()); B.stat('hap', B.clamp(4 + R.h, 3, 12)); if (G.me.hap > h0) ch.push(`Felicidade +${G.me.hap - h0}`);
  R.g.map(i => B.npc(i)).filter(Boolean).forEach((p, i) => { const b0 = p.bond ?? 50; B.bond(p, i ? 4 : B.clamp(4 + R.b, 1, 14)); if (p.bond > b0) ch.push(`${p.first} +${Math.round(p.bond - b0)}`); });
  if (!s.t.length) B.memory(loc(`Pegou a estrada ${D}${juntos(R)}`), d[1], R.g[0]); s.t.push(Object.assign({ y: R.y, d: R.d, u: R.u, a: R.g[0] || 0, m: (e && e.m && R.p) || R.m || '' }, R.k && { k: 1 }, R.ob && { o: 1 }, R.bb && { b: R.bb }, R.ac && { x: R.ac })); if (s.t.length > 8) s.t.splice(Math.max(0, s.t.findIndex(z => !z.x || z.z)), 1);
  B.log(t, 'good'); return { t, ch: ch.slice(0, 5) };
};

// ==== A AULA
const JE = Object.keys(X.JEITO), jeito = p => JE[hash(p.id + 'j') % JE.length], temC = G => (G.licenses || {}).carro, VELHO = /^(mae|pai|padrasto|avo)$/;
const mestres = G => (idade(G) >= 18 && idade(G) <= 40 && !ve(G).a && !real(G) && (!temC(G) || G.year - temC(G) <= 1) ? gente(G).filter(p => p.age >= 26 && p.age <= 80 && /^(mae|pai|padrasto|avo|tio|irmao|primo|melhoramigo)$/.test(p.rel)).sort((a, b) => VELHO.test(b.rel) - VELHO.test(a.rel)).slice(0, 5) : []);
const alunos = G => (temC(G) && V().podeDirigir(G) && idade(G) >= 34 ? gente(G).filter(p => /^(filho|enteado|neto|sobrinho)$/.test(p.rel) && p.age >= 18 && p.age <= 27 && !(p.kd && p.kd.cnh) && !p.rlDrive) : []);
// quem ensinou você: a aula que você jogou ou, sem ela, o pai ou a mãe
const escola = G => { const p = G.npcs.filter(q => /^(pai|mae)$/.test(q.rel) && !q.away).sort((x, y) => hash(x.id) - hash(y.id))[0]; return ve(G).a || [p ? p.id : 0, p ? jeito(p) : 'tecnico', temC(G) > 1900 ? temC(G) : G.year - idade(G) + 18, p ? chama(p) : 'o instrutor da autoescola']; };
const aulaC = (G, U) => { const p = B.npc(U.p), f = fichas(G).find(z => z.k !== 'moto') || familia(G), e = U.e ? escola(G) : []; return { G, A: p, lg: U.e ? p : G.me, C: f ? f.C : 'o carro do vizinho', f, q: e[3], y: e[2], Q: e[3], J: p && X.JEITO[U.e ? e[1] : jeito(p)] }; };
const aula = G => { const U = ve(G).au, c = aulaC(G, U); if (!c.A || U.n > 3) return null; const F = tx(c.J[U.n], c); return U.e ? { c, t: tx(X.ENSINA[U.n], c), o: [F, 'Ficar em silêncio'] } : { c, t: tx(X.AULA[U.n][0].replace('$f', '§'), c).replace('§', F), o: X.AULA[U.n][1].map(o => o[0]) }; };
KR.aulaEscolhe = (G, i) => { const U = G.kr.au, c = aulaC(G, U); if (U.r) return; if (!U.e) { U.r = tx(X.AULA[U.n][1][i][1], c); return; } const k = i ? 'mudo' : 'eco'; U[k] = (U[k] || 0) + 1; U.r = tx((i ? X.MUDO : X.ECO)[U[k] - 1], c) + (U.n === 3 ? ' ' + X.PORTA : ''); };
KR.aulaSegue = G => {
  const s = st(G), U = s.au; U.r = ''; if (++U.n < 4) return null; const c = aulaC(G, U), p = c.A; s.au = null; let t, x = ''; B.stat('hap', 5); B.bond(p, 8);
  if (!U.e) { s.a = [p.id, jeito(p), G.year, chama(p)]; t = tx('%A ensinou você a dirigir num estacionamento vazio. O carro morreu dezesseis vezes.', c); B.memory(tx('Aprendeu a dirigir com %A, num estacionamento vazio', c), '🅿️', p.id); if (!temC(G)) x = 'Agora falta a prova. O examinador não é da família.'; }
  else { p.rlDrive = true; s.en = (s.en || 0) + 1; const e = escola(G), q = e[0] && B.npc(e[0]); t = tx('Você ensinou %A a dirigir num estacionamento vazio. ' + (U.eco > 2 ? 'De boca aberta, você era $q.' : 'O carro morreu catorze vezes.'), c); B.memory(tx('Ensinou %A a dirigir', c), '🅿️', p.id); if (q && q.id !== p.id) x = tx(q.alive && !q.away ? X.LIGOU : X.LIGARIA, c); }
  B.log(t, 'good'); return x ? t + ' ' + x : t;
};

// ==== ANO A ANO: nada sorteia, e nada acontece com quem nunca abriu o carro. Viagem largada no meio acaba onde parou
B.on('year', G => {
  if (!G.kr || G.dead) return; const s = st(G), U = new Set(bens(G).map(a => a.uid)); for (const u of Object.keys(s.c)) if (!U.has(u)) delete s.c[u];
  if (s.r && s.r.y < G.year) { if (travado(G)) s.r = null; else termina(G); } if (s.au && s.au.y < G.year) s.au = null; if (travado(G) || idade(G) < 16) return;
  const diz = (p, f) => { B.cor({ k: 'kr', p: 3, fn: () => (p.alive ? '🚗 ' + f() : '') }); };
  for (const t of s.t) {
    const b = t.b && B.npc(t.b), p = t.a && B.npc(t.a), n = G.year - t.y, m = (acha(t.m) || {}).m;
    if (t.x && b && !t.z && n >= 14 && b.age >= 20 && aqui(G, b) && hash(G.year + b.id) % 6 === 0) { t.z = 1; return diz(b, () => tx(X.CONTOU, { G, A: b, y: t.y, x: t.x })); }
    if (!t.l && !t.k && n >= 7 && (s.w || 0) < 3 && p && m && !pet(p) && p.age >= 9 && aqui(G, p) && hash(G.year + p.id + t.y) % 7 === 0) { t.l = 1; s.w = (s.w || 0) + 1; return diz(p, () => tx(X.LEMBRA[hash(p.id + t.y) % 2], { G, A: p, y: t.y, m: tx(m, { G, A: p }).replace(/^D/, 'd') })); }
  }
}, 76);
// o carro vendido volta, uma vez na vida, numa linha tocável
const volta = G => lista(ve(G).v).find(v => v.r && !v.z && G.year - v.r <= 2);
B.on('afterYear', G => {
  if (!G.kr || G.dead || travado(G) || idade(G) > 92) return; const s = st(G), DE = B.sys.descoberta, b = G.log[G.log.length - 1]; if (s.v.some(v => v.r) || (b && b.items.length > 7)) return;
  const v = s.v.find(z => X.DEF[z.d] && G.year >= z.y + 11 + hash(z.u) % 13); if (!v) return; const t = `${v.ic} ${loc(X.DEF[v.d][4])}`; v.r = G.year; if (!DE.convida(G, { id: 'krv', t: [() => t] })) B.log(t);
}, 1002);
// quem continua a família herda a caixa de sapatos
B.on('newLife', (G, legado, old) => { if (legado && old && old.kr && G && lista(old.kr.l).length) st(G).l = old.kr.l.slice(-4); }, 61);
Object.assign(KR, { st, ve, tx, loc, cap, lista, pet, chama, hash, travado, real, gente, o_, fichas, familia, guarda, batidas, adesivos, objetos, objetosK, destinos, preco, qualCarro, naRua, foi, BUS, LUG, podeGuiar, guia, cena, visivel, volta, mestres, alunos, aula });
})();
