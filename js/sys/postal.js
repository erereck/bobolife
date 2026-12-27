// postal.js: viagens que deixam um cartão-postal desenhado (pacote pc_)
// Estado em G.pc = { c: cartões, … }. Cartão: { i lugar, y ano, a sua idade, t companhia, q [[pessoa, idade]…], s semente,
//   h história, e final, j anos de casal, z preços do ano, f tinha filhos, w de quem é a saudade (só quando o verso usa), m [para quem, ano, situação, resposta], de quem escreveu (quando não foi você), r texto da resposta, x veio sozinho, n conheceu lá }
// O desenho e os textos não são guardados: saem de novo, iguais, da semente. Desenho em postal_arte.js, textos em postal_txt.js.
'use strict';
(function () {
const PC = B.sys.postal = {}, PA = B.sys.postalArte, PT = B.sys.postalTxt;
if (!PA || !PT) return;
const UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), D = PT.D, IDS = Object.keys(D), TETO = 48;
const S = G => { if (!G.pc || typeof G.pc !== 'object' || Array.isArray(G.pc)) G.pc = {}; if (!Array.isArray(G.pc.c)) G.pc.c = []; return G.pc; };
const le = G => (G && G.pc && Array.isArray(G.pc.c) ? G.pc : { c: [] }); // só lê, sem criar nada no save
const npc = (G, id) => (G.npcs || []).find(p => p && p.id === id) || null;
const lista = s => { const a = s.slice(0, -1), u = s[s.length - 1]; return a.length ? a.join(', ') + ' e ' + u : u || ''; };
const P$ = x => Math.max(1, B.price(x));
const novaSemente = () => 1 + Math.floor(Math.random() * 99999);

// ======================================================================
// QUEM VAI JUNTO E O JEITO DA VIAGEM
// ======================================================================
const PAR = ['conjuge', 'noivo', 'namorado'], CRIA = ['filho', 'enteado', 'neto', 'sobrinho'], PAIS = ['mae', 'pai', 'padrasto', 'avo'], AMIGO = ['melhoramigo', 'amigo'], ORDEM = [...PAR, 'filho', 'enteado', 'mae', 'pai', 'padrasto', 'neto', 'melhoramigo', 'irmao', 'avo', 'amigo', 'sogro', 'pet'];
const ehPet = p => p.rel === 'pet';
const aqui = p => p && p.alive !== false && !p.away && !p.prison && !p.preso && !p.coma;
const candidatos = G => (G.npcs || []).filter(p => aqui(p) && ORDEM.includes(p.rel) && (!ehPet(p) || /cachorr|gat|coelh|papagai|cão/i.test(p.pet || ''))).sort((a, b) => ORDEM.indexOf(a.rel) - ORDEM.indexOf(b.rel) || (b.bond || 0) - (a.bond || 0));
const viuvo = G => (G.npcs || []).filter(p => p && p.alive === false && p.rel === 'conjuge').sort((a, b) => (b.deathYear || 0) - (a.deathYear || 0))[0] || null;
const emLuto = G => (G.npcs || []).some(p => p && p.alive === false && G.year - (p.deathYear == null ? -99 : p.deathYear) <= 1 && ['mae', 'pai', 'filho', 'conjuge', 'irmao', 'melhoramigo', 'avo'].includes(p.rel));
// tom da viagem pela companhia (pessoas vivas do jogo, na idade de agora)
const tomDe = (G, g) => {
  const gente = g.filter(p => !ehPet(p)), cria = gente.filter(p => CRIA.includes(p.rel) && p.age < 12).sort((a, b) => a.age - b.age), par = gente.find(p => PAR.includes(p.rel));
  if (cria.length) return cria[0].age < 3 ? 'bebe' : cria[0].rel === 'neto' ? 'neto' : 'familia';
  if (par) { const jt = juntos(G, par); if (par.rel === 'conjuge' && typeof par.married === 'number' && G.me.age - par.married <= 1 && !le(G).c.some(c => c.t === 'lua' && c.q.some(z => z[0] === par.id))) return 'lua'; return jt >= 15 ? 'antigo' : 'casal'; }
  if (gente.some(p => PAIS.includes(p.rel))) return 'pais';
  if (gente.some(p => AMIGO.includes(p.rel) || p.rel === 'irmao')) return 'amigos';
  if (gente.length) return gente.some(p => ['filho', 'enteado', 'neto', 'sobrinho'].includes(p.rel) && p.age < 18) ? 'teen' : gente.some(p => ['filho', 'enteado'].includes(p.rel)) ? 'crescido' : gente.some(p => p.rel === 'sogro') ? 'sogro' : 'amigos';
  if (g.length) return 'bicho';
  if (G.me.age >= 45 && viuvo(G) && !B.partner()) return 'viuvo';
  return emLuto(G) && G.me.age >= 12 ? 'luto' : 'so';
};
const juntos = (G, p) => Math.max(typeof p.together === 'number' ? p.together : 0, typeof p.married === 'number' ? G.me.age - p.married : 0);

// ======================================================================
// DO CARTÃO GUARDADO PARA O TEXTO E O DESENHO
// ======================================================================
// quem saiu do jogo de vez vira “alguém”, para a foto não perder gente
const quem = (G, c) => c.q.map((z, i) => { const p = npc(G, z[0]); return Object.assign({}, p || { id: z[0], first: 'Alguém', g: 'm', rel: 'amigo', av: { skin: (c.s + i) % 7, hair: c.s % 5, style: c.s % 6, eye: c.s % 4, cs: c.s % 100, tx: c.s % 4 } }, { age: z[1] }); });
// a companhia principal vem primeiro na lista: o texto do verso fala dela, mesmo que a relação mude depois
const ordena = g => g.slice().sort((a, b) => PAR.includes(b.rel) - PAR.includes(a.rel));
const autor = (G, c) => (c.de ? npc(G, c.de) || c.dx || null : null);
const euDe = (G, c) => { const a = autor(G, c); if (a) return Object.assign({ id: 'pcx', bond: 60, alive: true }, a, { age: c.a }); return { id: 'pc_eu', first: G.me.first, g: G.me.g, age: c.a, av: G.me.av, bond: 90, alive: true }; };
const ctx = (G, c) => {
  const eu = euDe(G, c), g0 = quem(G, c), nova = c.n && g0.length ? g0[g0.length - 1] : null, g = nova ? g0.slice(0, -1) : g0, gente = g.filter(p => !ehPet(p)), k = gente.filter(p => p.age < 12 && CRIA.concat('irmao').includes(p.rel)).sort((a, b) => a.age - b.age)[0], ad = gente.filter(p => p !== k), pet = g.find(ehPet), par = ad.find(p => PAR.concat('excon', 'ex').includes(p.rel)), q = ad[0] || null, v = (c.w && npc(G, c.w)) || viuvo(G);
  return { d: D[c.i], i: c.i, y: c.y, sd: c.s, id: c.a, g: eu.g, eu: eu.first, q: q && q.first, qg: q && q.g, k: k && k.first, kg: k && k.g, ik: k ? Math.max(1, k.age) : 0, bb: !!(k && k.age < 3), pet: pet && pet.first, nova: nova && nova.first, pai: g.some(p => p.rel === 'pai'), mae: g.some(p => p.rel === 'mae'), m: v && v.first, jt: c.j || (par ? Math.max(1, juntos(G, par) - (G.me.age - c.a)) : 0), tom: c.t, so: !gente.length, lua: c.t === 'lua', casado: G.npcs.some(p => p.rel === 'conjuge' && p.alive !== false), filhos: c.s && c.v ? !!c.f : G.npcs.some(p => p.rel === 'filho'), h: c.h, e: c.e, pr: x => Math.round(x * (c.z || G.cpi || 1)) };
};
const textoDe = (G, c) => {
  if (c.r) return PT.troca(c.r, { g: G.me.g, pg: (autor(G, c) || {}).g, eu: G.me.first, d: D[c.i] }); // cartão que alguém mandou para você
  const x = ctx(G, c); let t = PT.verso(x);
  if (c.n && x.nova) t += `\nP.S.: do meu lado está ${x.nova}. Explico quando voltar.`;
  if (c.t === 'viuvo' && !x.m) t = t.split('\n')[0];
  return t;
};
PC.texto = textoDe; PC._cand = candidatos; PC._tab = (G, i) => tabela(G, i);
const final = (G, c) => { const f = c.h && PT.fim(c.h, c.e); if (!f) return {}; const vs = PT.variantes(PT.H[c.h], ctx(G, c)); return { mk: PT.troca(f[3] || '', { vs, eu: G.me.first, d: D[c.i] }, true), al: f[4] }; };
const assina = (G, c) => { const eu = euDe(G, c), g = quem(G, c).filter(p => !ehPet(p)), par = g.find(p => PAR.concat('excon', 'ex').includes(p.rel)); return c.de ? (c.pa ? eu.first : '') : c.a < 12 ? `${eu.first.toUpperCase()}, ${c.a} ${c.a === 1 ? 'ano' : 'anos'}` : par && c.a > 17 ? `${eu.first} e ${par.first}` : eu.first; };
const LEG = { p: 'Série Perto de Casa', b: 'Série Brasil', m: 'Série Mundo' };
// tudo o que o desenho precisa
const dados = (G, c) => {
  const d = D[c.i] || D.frango, x = ctx(G, c), f = final(G, c), alt = f.al && PT.ALT[f.al], eu = euDe(G, c), hj = G.year;
  const q = [{ p: eu, eu: 1 }].concat(quem(G, c).map(p => (ehPet(p) ? { p, pet: p.pet } : { p })));
  const para = c.pa ? [c.pa, 'mesma casa de sempre', 'Bobrasil'] : c.de ? [G.me.first, c.a && c.y < G.birthYear + 12 ? 'aos cuidados da família' : 'mesma casa de sempre', 'Bobrasil'] : c.m ? (() => { const p = npc(G, c.m[0]); return [p ? p.first : 'Destinatário', { mae: 'casa de mãe, no portão', pai: 'casa do pai, nos fundos', avo: 'casa da avó, a do pudim', ex: 'você sabe o endereço', excon: 'você sabe o endereço', chefe: 'na firma, segundo andar', conjuge: 'o outro lado da cama', filho: 'onde estiver morando agora' }[p && p.rel] || 'a casa do portão verde', 'Bobrasil']; })() : ['A geladeira', 'lá de casa', ['ímã de abacaxi', 'ímã de joaninha', 'ímã da pizzaria', 'ímã de banana'][c.s % 4]];
  if (para[2] === 'Bobrasil' && LONGE(G) && !G.flags.countries) para[2] = (B.COUNTRIES[G.country] || {}).name || 'Bobrasil'; // família de fora do Brasil
  return { i: c.i, al: f.al, mk: f.mk, y: c.y, hj, sd: c.s, tom: c.t, g: alt ? alt.g : d.g, q, nm: eu.first, txt: textoDe(G, c), as: assina(G, c), cid: (alt && alt.cid) || d.cid, pais: d.pais, leg: `${LEG[d.gr]} · nº ${1 + IDS.indexOf(c.i)}`, para, kid: c.a < 12, vel: c.a > 79, tarde: c.at ? 1 : 0, mancha: c.at || c.s % 9 === 0 };
};
const uri = svg => 'data:image/svg+xml,' + encodeURIComponent(svg);
const cache = new Map(), guarda = (k, f) => { if (cache.has(k)) return cache.get(k); const v = f(); cache.set(k, v); if (cache.size > 40) cache.delete(cache.keys().next().value); return v; };
const chave = (G, c, l) => [G.me.first, G.birthYear, c.s, c.i, c.y, G.year, l, c.m ? c.m[0] : ''].join('|');
const frente = (G, c) => guarda(chave(G, c, 'f'), () => uri(PA.frente(dados(G, c), { w: 900 })));
const verso = (G, c) => guarda(chave(G, c, 'v'), () => uri(PA.verso(dados(G, c), { w: 900 })));
PC.svg = (G, c) => { const o = dados(G, c); return [PA.frente(o), PA.verso(o)]; };
const titulo = (G, c) => { const f = final(G, c); return (f.al && PT.ALT[f.al] && PT.ALT[f.al].n) || D[c.i].n; };
// criança não chama a mãe pelo nome
const chama = (c, p, L) => { const t = !c.de && c.a < 18 && { mae: 'sua mãe', pai: 'seu pai' }[p.rel]; return t && L.filter(x => x.rel === p.rel).length < 2 ? t : p.first; };
const comQuem = (G, c) => { const L = quem(G, c), n = L.map(p => chama(c, p, L)); return n.length ? 'com ' + lista(n) : c.de ? '' : 'por conta própria'; };
const altF = (G, c) => `Cartão-postal de ${titulo(G, c)}, ${c.y}. ${c.de ? 'Na foto, ' + euDe(G, c).first : 'Na foto, você, ' + comQuem(G, c)}.`;

// ======================================================================
// GUARDAR UM CARTÃO NOVO
// ======================================================================
const poe = (G, c) => {
  const s = S(G); while (s.c.some(z => z.s === c.s)) c.s = novaSemente();
  s.c.push(c); s.n = (s.n || 0) + 1;
  while (s.c.length > TETO) { let k = s.c.findIndex((z, i) => i && z.x && !z.m && !z.at); if (k < 0) k = s.c.findIndex((z, i) => i && !z.m && !z.at); s.c.splice(k < 0 ? 1 : k, 1); }
  return c;
};
const novo = (G, i, g, o = {}) => { const c = Object.assign({ i, y: G.year, a: G.me.age, t: o.t || tomDe(G, g), q: (o.n ? g : ordena(g)).slice(0, 4).map(p => [p.id, Math.max(0, p.age)]) }, o); fixa(G, c); c.s = o.s || boaSemente(G, c); return poe(G, c); };
// o verso é refeito a cada leitura: o que muda com o tempo fica gravado no cartão
const fixa = (G, c) => {
  const f = c.h && PT.fim(c.h, c.e), v = c.t === 'viuvo' && viuvo(G), par = c.t === 'antigo' && quem(G, c).find(p => PAR.includes(p.rel));
  if (par) c.j = Math.max(1, juntos(G, par)); if (v) c.w = v.id; if (f && f[1].includes('{$')) c.z = +(G.cpi || 1).toPrecision(6);
  if (c.t === 'so' && c.a >= 60) { c.v = 1; if (G.npcs.some(p => p.rel === 'filho')) c.f = 1; }
};
// semente que não repete, na mesma vida, um fecho ou uma frase já escrita
const semNum = t => String(t).replace(/\d+/g, '#'); // "31 anos juntos" e "32 anos juntos" são a mesma graça
const boaSemente = (G, c) => { const L = le(G).c.slice(-14).filter(z => !z.r), ja = new Set(L.map(z => semNum(PT.fecho(ctx(G, z))))), tx = new Set(L.map(z => textoDe(G, z).split('\n')[0])); let s = novaSemente(); for (let n = 0; n < 14; n++) { const x = ctx(G, Object.assign({}, c, { s })), f = PT.fecho(x); if ((!f || !ja.has(semNum(f))) && (c.h || c.vai || !tx.has(PT.verso(x).split('\n')[0]))) break; s = novaSemente(); } return s; };
// linha do diário que abre o cartão com um toque
const linha = (G, c, t, cor = '', dica) => { B.log(t, cor, dica); marcaLinha(G, c, t); };
const marcaLinha = (G, c, t) => { const b = G.log[G.log.length - 1], it = b && b.items.slice().reverse().find(z => z.t === t); if (it && (!it.k || it.k === 'm')) { it.k = 'pc'; it.pc = c.s; } };
const corta = t => { const u = t.split('\n')[0]; return u.length > 150 ? u.slice(0, u.lastIndexOf('. ', 150) + 1) || u.slice(0, 147) + '…' : u; };
const noPais = (G, c, d) => (LONGE(G) && d === D[c.i] && PASSA[c.i] === G.country && d.n === (B.COUNTRIES[G.country] || {}).name && d.cid !== d.n ? Object.assign({}, d, { n: d.cid, em: 'em ' + d.cid, de: 'de ' + d.cid }) : d); // quem mora no México não viaja “para o México”
const frase = (G, c) => { const cq = comQuem(G, c); return PT.troca(B.freshPick('pc_dia', PT.DIARIO), { d: noPais(G, c, (f => (f.al && PT.ALT[f.al]) || D[c.i])(final(G, c))), com: cq, v: '\u0001' }).replace('\u0001', corta(textoDe(G, c))); };

// ======================================================================
// VIAJAR
// ======================================================================
const PASSA = { ny: 'US', orlando: 'US', vegas: 'US', paris: 'FR', japao: 'JP', roma: 'IT', veneza: 'IT', baires: 'AR', neve: 'AR', lisboa: 'PT', londres: 'GB', canada: 'CA', mexico: 'MX', suica: 'CH', australia: 'AU', luanda: 'AO', egito: 'EG', grecia: 'GR', atacama: 'CL', peru: 'PE', marrocos: 'MA' };
const JOGO = { nordeste: 'Praia no Nordeste', serra: 'Serra Gaúcha', noronha: 'Fernando de Noronha', ny: 'Nova York', paris: 'Paris', japao: 'Japão', safari: 'Safári na África', maldivas: 'Maldivas', orlando: 'Parques em Orlando', baires: 'Buenos Aires', roma: 'Roma', espaco: 'Turismo espacial' }; // nomes que o resto do jogo já conhece
const PORNOME = {}; for (const k in JOGO) PORNOME[JOGO[k]] = k;
const X = () => B.sys.acts;
// quem já mora lá não viaja para lá: o Shopping da capital é passeio de quem não mora na capital
const CAPITAL = new Set('São Paulo|Rio de Janeiro|Belo Horizonte|Salvador|Recife|Fortaleza|Porto Alegre|Curitiba|Manaus|Belém|Goiânia|Florianópolis|Brasília|Natal|Vitória|João Pessoa|Maceió|Cuiabá|Teresina|São Luís|Campo Grande|Aracaju|Macapá|Boa Vista|Palmas|Rio Branco|Porto Velho|Lisboa|Buenos Aires|Tóquio|Roma|Paris|Berlim|Madri|Cidade do México|Londres|Luanda|Seul|Bobópolis'.split('|'));
const FCID = G => (B.sys.cidades && B.sys.cidades.ficha && B.sys.cidades.ficha[G.city]) || {};
const moraLa = (G, i) => { const d = D[i], c = G.city; return !!c && (d.n === c || (d.cid === c && i !== 'neve') || (i === 'shopping' && CAPITAL.has(c)) || (i === 'nordeste' && !LONGE(G) && FCID(G).r === 'Nordeste' && !!FCID(G).lt) || (i === 'bobonia' && G.country === 'BO')); };
const semanal = G => { const r = PT.semente('of' + G.year + G.me.first), ps = IDS.filter(i => D[i].gr === 'p' && !moraLa(G, i)), bs = IDS.filter(i => D[i].gr === 'b' && !moraLa(G, i)), ms = IDS.filter(i => D[i].gr === 'm' && i !== 'espaco' && i !== 'antartida' && !moraLa(G, i)), pk = a => a[Math.floor(r() * a.length)]; return [pk(ps), pk(bs), pk(ms)]; };
const LONGE = G => G.country && G.country !== 'BR';
// preço de tabela (sem inflação): quem mora fora paga o voo até o Brasil e conhece o próprio país mais barato
const tabela = (G, i, n = [], of) => {
  const d = D[i]; let p = d.p;
  if (LONGE(G)) { if (d.gr === 'b') p += 6000; else if (PASSA[i] === G.country) p = Math.round(p * 0.25); }
  if (of) p = Math.round(p * 0.7);
  const x = n.reduce((s, q) => s + (ehPet(q) ? 0.1 : q.age < 12 ? 0.2 : 0.35), 0);
  return Math.round(p * (1 + (i === 'espaco' ? n.length : x)));
};
const podeIr = (G, i, sel) => { const a = G.me.age, d = D[i]; if (a >= 18) return true; if (d.gr === 'm') return false; return a >= 16 || d.gr === 'p' || true; };
const menor = G => G.me.age < 18;
const ADULTO = ['mae', 'pai', 'padrasto', 'avo'];
const responsavel = G => (G.npcs || []).find(p => aqui(p) && ADULTO.includes(p.rel) && p.age >= 18) || null;
// pais separados não tiram férias juntos: vai quem está com você
const separado = (G, p, r) => !!(G.flags && G.flags.parentsDivorced) && p !== r && ['mae', 'pai'].includes(p.rel) && r && ['mae', 'pai'].includes(r.rel);

// duas decisões rápidas; devolve { h, e }
const decide = async (G, i, g, sd, extra) => {
  const c = Object.assign(ctx(G, { i, y: G.year, a: G.me.age, t: tomDe(G, g), q: g.map(p => [p.id, p.age]), s: sd }), extra || {});
  const ks = Object.keys(PT.H).filter(k => PT.cabe(k, c)), propria = ks.filter(k => PT.H[k][5]), geral = ks.filter(k => !PT.H[k][5]), ja = le(G).c.map(z => z.h);
  const fila = L => { const n = L.filter(k => !ja.includes(k)); return n.length ? n : L; };
  const k = B.freshPick('pc_h', propria.length && fila(propria).some(z => !ja.includes(z)) && (B.chance(0.6) || !geral.length) ? fila(propria) : fila(geral.length ? geral : ks));
  const h = PT.H[k]; c.vs = PT.variantes(h, c); const t = s => PT.troca(s, c), ic = D[i].ic;
  const a = await UI().modal({ icon: ic, title: t(h[0]), text: t(h[2]), choices: h[3].map(o => ({ t: t(o[0]) })) }), A = h[3][a === 1 ? 1 : 0];
  const b = await UI().modal({ icon: ic, title: t(h[0]), text: t(A[1]), choices: A[2].map(o => ({ t: t(o[0]) })) });
  return { h: k, e: (a === 1 ? 2 : 0) + (b === 1 ? 1 : 0) };
};
const aplica = (G, f, g) => { for (const z of String((f && f[2]) || '').split(' ')) { const n = +z.slice(1); if (!n) continue; if (z[0] === 'h') B.stat('hap', n - 5); else if (z[0] === 's') B.stat('hea', n); else if (z[0] === 'i') B.stat('int', n); else if (z[0] === 'k') B.stat('karma', n); else if (z[0] === 'b') g.forEach(p => B.bond(p, n)); else if (z[0] === 'm') B.money(n > 0 ? P$(n) : -Math.min(P$(-n), Math.max(0, G.money))); } };
let meu = 0; // enquanto a viagem é desta tela, os outros avisos de viagem não criam cartão
PC.viajar = async (i, ids = [], o = {}) => {
  const G = B.G, d = D[i], g = ordena(ids.map(id => npc(G, id)).filter(aqui)).slice(0, 4);
  if (!d || G.dead || G.prison) return null;
  if (B.away() && i !== 'espaco') return { t: 'Daqui não sai ônibus. Nem avião. Você está fora do planeta.', icon: '🛸' };
  if (menor(G)) return familiaLeva(G, i, g);
  if (B.used('trip') >= 2) return { t: 'Você já viajou demais este ano. A mala pediu para ficar no armário.', icon: '🧳' };
  const base = tabela(G, i, g, o.of), sd = boaSemente(G, { i, y: G.year, a: G.me.age, t: tomDe(G, g), q: g.map(p => [p.id, p.age]), vai: 1 }), antes = new Set(G.npcs.map(p => p.id));
  if (G.money < B.price(base)) return { t: `A viagem custa ${B.fmt(B.price(base))}, e esse dinheiro ainda não apareceu.`, icon: '💸', c: 'bad' };
  meu++; let r; try { r = X().trip(JOGO[i] || d.n, base, d.ic); } finally { meu--; }
  if (!r || !B.used('trip')) return r;
  if (PASSA[i] && !JOGO[i] && B.sys.travel && B.sys.travel.foi) { try { B.sys.travel.foi(PASSA[i]); } catch (e) { } }
  const achou = G.npcs.find(p => !antes.has(p.id) && p.rel === 'namorado');
  if (achou && g.some(p => PAR.includes(p.rel))) achou.rel = 'amigo';
  g.forEach(p => B.bond(p, B.rand(4, 9)));
  const t = tomDe(G, g), dec = await decide(G, i, g, sd); if (!B.G || B.G !== G || G.dead) return null;
  aplica(G, PT.fim(dec.h, dec.e), g);
  const q = achou && g.length < 4 ? g.concat(achou) : g, c = novo(G, i, q, Object.assign({ t, s: sd }, dec, achou ? { n: 1 } : {}));
  if (G.dead) return null;
  linha(G, c, frase(G, c), 'good'); B.sfx && B.sfx('good');
  UI().push(PC.telaCartao(c, true));
  if (i === 'espaco' && UI().confetti) UI().confetti();
  return null;
};
// criança e adolescente: quem decide e quem paga é a família
const familiaLeva = (G, i, g) => {
  const d = D[i], r = responsavel(G), a = G.me.age;
  if (!r) return { t: 'Ninguém em casa pode levar você agora.', icon: '🧳' };
  if (!B.limit('pc_pede', 1)) return { t: `${B.first(r)} já respondeu este ano. A resposta foi um suspiro.`, icon: '🙄' };
  const chance = d.gr === 'p' ? 0.5 + (r.bond || 50) / 250 : a >= 16 ? 0.3 : 0.16;
  if (!B.chance(chance)) return { t: PT.troca(B.freshPick('pc_nao', ['{p} disse “vamos ver”. Você já sabe o que isso quer dizer.', '{p} abriu a carteira, olhou bem lá dentro e fechou com carinho.', '{p} respondeu que viagem boa é a do sofá até a cozinha.', '{p} prometeu para as férias. Não disse de que ano.', '{p} mostrou uma foto do lugar no celular. “Pronto, já foi.”']), { p: B.first(r) }), icon: '🙃' };
  const fam = [r].concat(g.filter(p => p !== r), (G.npcs || []).filter(p => aqui(p) && p !== r && !separado(G, p, r) && !g.includes(p) && (ADULTO.slice(0, 3).includes(p.rel) || (p.rel === 'irmao' && p.age < 18)))).slice(0, 4);
  B.stat('hap', 7); fam.forEach(p => B.bond(p, 4)); meu++; try { B.incFlag('trips'); } finally { meu--; }
  const c = novo(G, i, fam, { t: 'pais' }); linha(G, c, frase(G, c), 'good'); UI().push(PC.telaCartao(c, true)); return null;
};

// ---------- telas de viagem ----------
let sel = { i: '', ids: [], of: 0 };
const visto = (G, i) => le(G).c.some(c => c.i === i && !c.de);
const resta = G => Math.max(0, 2 - B.used('trip'));
const itemLugar = (G, i, of) => { const d = D[i], g = menor(G); return { icon: d.ic, t: d.n, s: (visto(G, i) ? 'já foi · ' : '') + d.g, r: g ? (d.gr === 'p' ? 'pedir' : 'pedir muito') : B.fmt(B.price(tabela(G, i, [], of))), fn: () => { sel = { i, ids: [], of: of ? 1 : 0 }; UI().push(PC.telaLugar); } }; };
const lugares = (gr, t) => () => { const G = B.G, L = IDS.filter(i => D[i].gr === gr && podeIr(G, i) && !moraLa(G, i)); return { title: t, items: L.slice().sort((a, b) => D[a].p - D[b].p).map(i => itemLugar(G, i)) }; };
PC.telaViajar = () => {
  const G = B.G, a = G.me.age, of = semanal(G).filter(i => podeIr(G, i) && (a >= 18 || D[i].gr !== 'm')), n = resta(G), cs = le(G).c, foi = new Set(cs.filter(c => !c.de).map(c => c.i)).size;
  const conta = gr => IDS.filter(i => D[i].gr === gr && !moraLa(G, i)).length, ex = gr => IDS.filter(i => D[i].gr === gr && !moraLa(G, i)).slice(0, 3).map(i => D[i].n).join(', ');
  return { title: 'Viajar', items: [
    { note: menor(G) ? 'Quem paga é a família, e quem pede é você. Dá para pedir uma vez por ano.' : n ? `Dá para fazer mais ${n === 1 ? 'uma viagem' : 'duas viagens'} este ano. Cada uma volta com um cartão-postal.` : 'Por este ano chega de mala. Os cartões continuam no mural.' },
    of.length ? { h: menor(G) ? 'Estão anunciando' : 'Promoção deste ano' } : null, ...of.map(i => itemLugar(G, i, 1)),
    { h: 'Todos os lugares' },
    { icon: '🍗', t: 'Cabe no bolso', s: ex('p') + '…', r: String(conta('p')), go: 1, fn: () => UI().push(lugares('p', 'Cabe no bolso')) },
    { icon: '🏖️', t: LONGE(G) && G.flags.countries ? 'Matar a saudade do Brasil' : 'Brasil', s: ex('b') + '…', r: String(conta('b')), go: 1, fn: () => UI().push(lugares('b', 'Brasil')) },
    a >= 18 ? { icon: '🌍', t: 'Mundo', s: ex('m') + '…', r: String(conta('m')), go: 1, fn: () => UI().push(lugares('m', 'Mundo')) } : null,
    { h: 'O que já voltou' },
    { icon: '📮', t: 'Mural de cartões-postais', s: cs.length ? `${cs.length} ${cs.length === 1 ? 'cartão' : 'cartões'}, ${foi} ${foi === 1 ? 'lugar' : 'lugares'}` : 'Vazio por enquanto', go: 1, fn: () => UI().push(PC.telaMural) }
  ] };
};
PC.telaLugar = () => {
  const G = B.G, i = sel.i, d = D[i], mg = menor(G), C = mg ? [] : candidatos(G).slice(0, 12), ids = sel.ids = sel.ids.filter(id => C.some(p => p.id === id)), g = ids.map(id => npc(G, id)), custo = B.price(tabela(G, i, g, sel.of)), pode = mg || (G.money >= custo && resta(G) > 0);
  const img = guarda('cartaz|' + i, () => uri(PA.frente({ i, g: d.g, q: [], y: 2000, hj: 2000, sd: 7 }, { w: 900 }))), nomes = lista(g.map(p => p.first));
  const falta = !mg && (resta(G) < 1 ? 'Você já fez duas viagens este ano.' : G.money < custo ? `Faltam ${B.fmt(custo - G.money)}.` : '');
  return { title: d.n, top: `<img class="pc-cartaz" src="${img}" alt="Cartaz de ${esc(d.n)}: ${esc(d.g)}" width="900" height="600">`,
    items: [C.length ? { h: 'Quem vai com você', r: ids.length ? `${ids.length} de 4` : 'até 4' } : null,
      C.length ? { html: `<div class="pc-vai">${C.map(p => `<button type="button" class="pc-p${ids.includes(p.id) ? ' on' : ''}" data-pc-p="${esc(p.id)}" aria-pressed="${ids.includes(p.id)}">${B.avatar(p)}<span>${esc(p.first)}</span></button>`).join('')}</div>` } : null,
      { note: mg ? 'Em viagem de menor, a família vai junto e segura a passagem.' : ids.length ? `Vão você e ${esc(nomes)}.` : C.length ? 'Sem escolher ninguém, você viaja por conta própria.' : 'Você viaja por conta própria.' }],
    bottom: `<div class="pc-pe">${falta ? `<p class="pc-falta">${esc(falta)}</p>` : ''}<button type="button" class="btn primary big pc-ir" data-pc-ir${pode ? '' : ' disabled'}>${mg ? 'Pedir para ir' : `Viajar por ${esc(B.fmt(custo))}`}</button></div>`,
    mount: el => { el.querySelectorAll('[data-pc-p]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.pcP; if (B.sfx) B.sfx('tap'); if (sel.ids.includes(id)) sel.ids = sel.ids.filter(x => x !== id); else if (sel.ids.length < 4) sel.ids = sel.ids.concat(id); else UI().toast('Cabem quatro no carro com você.', '🚗'); UI().refresh(); })); const v = el.querySelector('[data-pc-ir]'); if (v) v.addEventListener('click', () => { v.disabled = true; const s = sel; UI().act(() => PC.viajar(s.i, s.ids, { of: s.of })); }); } };
};

// ======================================================================
// O CARTÃO NA TELA: toque vira
// ======================================================================
const acha = (G, s) => le(G).c.find(c => c.s === s);
const situacao = (G, c) => {
  if (c.de) { const p = autor(G, c); return p ? `Quem mandou foi ${p.first}${c.at ? `, em ${c.y}. Chegou em ${c.at}` : ''}.` : ''; }
  if (!c.m) return ''; const p = npc(G, c.m[0]), n = p ? p.first : 'alguém';
  if (c.at) return `Você mandou para ${n} em ${c.m[1]}. Chegou em ${c.at}.`;
  if (c.m[2] === 1 && p) return `${n} respondeu: “${resposta(G, c)}”`;
  return c.m[2] === 3 ? `Você mandou para ${n} em ${c.m[1]}.` : `Você mandou para ${n} em ${c.m[1]}. ${G.year - c.m[1] > 1 ? 'Nunca chegou resposta.' : 'Está no correio.'}`;
};
PC.telaCartao = (c, nova) => () => {
  const G = B.G, o = dados(G, c), s = situacao(G, c), vira = !!c._v;
  return { title: titulo(G, c), top: `<div class="pc-palco"><button type="button" class="pc-cd${vira ? ' v' : ''}${nova ? ' novo' : ''}" data-pc-vira aria-label="${esc(vira ? 'Verso. ' + o.txt : altF(G, c) + ' Toque para ler o verso.')}"><span class="pc-l pc-f"><img src="${frente(G, c)}" alt="" width="900" height="600"></span><span class="pc-l pc-b"><img src="${verso(G, c)}" alt="" width="900" height="600"></span></button><p class="pc-dica">Toque no cartão para virar</p></div>`,
    items: [s ? { html: `<p class="pc-sit">${esc(s)}</p>` } : null, { h: `${c.y}${c.de ? '' : ` · ${c.a} ${c.a === 1 ? 'ano' : 'anos'}`}` },
      !c.de && !c.m && G.me.age >= 6 && !G.dead ? { icon: '✉️', t: 'Mandar para alguém', s: 'Selo, letra bonita e paciência', r: G.me.age < 16 ? 'grátis' : B.fmt(P$(6)), go: 1, fn: () => UI().push(PC.telaMandar(c)) } : null,
      { icon: '📤', t: 'Compartilhar a imagem', s: 'Frente e verso', fn: () => salva(G, c) },
      { icon: '📮', t: 'Ver o mural', go: 1, fn: () => UI().push(PC.telaMural) }],
    mount: el => { const b = el.querySelector('[data-pc-vira]'); if (!b) return; b.addEventListener('click', () => { const v = b.classList.toggle('v'); b.classList.remove('novo'); Object.defineProperty(c, '_v', { value: v, writable: true, configurable: true, enumerable: false }); b.setAttribute('aria-label', v ? 'Verso. ' + o.txt : altF(G, c) + ' Toque para ler o verso.'); if (B.sfx) B.sfx('tap'); }); } };
};
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'viagem';
const salva = async (G, c) => {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return;
  try {
    const z = PC.svg(G, c), W = 1080, A = 1525, img = new Image(), u0 = URL.createObjectURL(new Blob([PA.dupla(z[0], z[1])], { type: 'image/svg+xml;charset=utf-8' }));
    await new Promise((ok, nao) => { img.onload = ok; img.onerror = nao; img.src = u0; });
    const cv = document.createElement('canvas'); cv.width = W; cv.height = A; cv.getContext('2d').drawImage(img, 0, 0, W, A); URL.revokeObjectURL(u0);
    if (await B.mandaImg(cv, `postal-${slug(titulo(G, c))}.png`, `📮 ${titulo(G, c)}. O cartão chegou antes de mim.`) === 'baixou') UI().toast('Cartão salvo em imagem.', '📮');
  } catch (e) { console.error('postal: imagem', e); UI().toast('Não deu para salvar a imagem. O print funciona.', '📸'); }
};

// ======================================================================
// O MURAL
// ======================================================================
let mapaQual = 'br';
const IMA = ['🍍', '🐞', '🍌', '🍕', '🌵', '🍓', '⭐', '🐸'];
const mini = (G, c) => `<button type="button" class="pc-mi" style="--r:${(c.s % 7 - 3) * 0.7}deg" data-pc-c="${c.s}" aria-label="${esc(altF(G, c))}"><i aria-hidden="true">${IMA[c.s % 8]}</i><span class="pc-q" data-pc-img="${c.s}"></span><b>${esc(titulo(G, c))}</b><small>${c.y}${c.de ? ' · ' + esc((autor(G, c) || {}).first || '') : ''}</small></button>`;
const preguica = (el, G) => {
  const Q = [...el.querySelectorAll('[data-pc-img]')], poeImg = x => { const c = acha(G, +x.dataset.pcImg); if (c && !x.firstChild) { const m = new Image(); m.alt = ''; m.decoding = 'async'; m.width = 900; m.height = 600; m.src = frente(G, c); x.appendChild(m); } };
  if (typeof IntersectionObserver === 'undefined') { Q.slice(0, 6).forEach(poeImg); return; }
  const ob = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { ob.unobserve(e.target); poeImg(e.target); } }), { rootMargin: '160px' }); Q.forEach(x => ob.observe(x));
};
const visitas = G => { const m = {}; le(G).c.forEach(c => { if (c.de || !PA.LL[c.i]) return; (m[c.i] = m[c.i] || { i: c.i, n: 0, br: D[c.i].gr !== 'm' }).n++; }); return Object.values(m); };
PC.telaMural = () => {
  const G = B.G, cs = le(G).c, V = visitas(G), br = V.filter(v => v.br).length, mu = V.length - br, dec = {}; cs.forEach(c => { const d = c.de ? Math.max(0, Math.floor((c.at ? c.at - G.birthYear : c.a2 || G.me.age) / 10)) : Math.floor(c.a / 10); (dec[d] = dec[d] || []).push(c); });
  const tot = gr => IDS.filter(i => (gr === 'br' ? D[i].gr !== 'm' : D[i].gr === 'm')).length, esp = cs.filter(c => c.i === 'espaco').length;
  const mapa = `<div class="pc-abas" role="tablist">${[['br', `Brasil · ${br} de ${tot('br')}`], ['mundo', `Mundo · ${mu} de ${tot('m')}`]].map(([k, t]) => `<button type="button" role="tab" aria-selected="${mapaQual === k}" class="${mapaQual === k ? 'on' : ''}" data-pc-aba="${k}">${t}</button>`).join('')}</div><div class="pc-mapa">${PA.mapa(mapaQual, V, { espaco: esp, alt: `Mapa com ${mapaQual === 'br' ? br : mu} lugares visitados` })}</div>`;
  const items = Object.keys(dec).map(Number).sort((a, b) => b - a).reduce((o, d) => o.concat([{ h: PT.IDADE[Math.min(10, d)], r: String(dec[d].length) }, { html: `<div class="pc-mural">${dec[d].slice().reverse().map(c => mini(G, c)).join('')}</div>` }]), []);
  if (!cs.length) items.push({ html: `<div class="pc-mural pc-nada"><p>${esc(PT.VAZIO[G.birthYear % PT.VAZIO.length])}</p></div>` });
  if (!G.dead && !G.prison && G.me.age >= 7 && !B.away()) items.push({ icon: '🧳', t: 'Viajar', s: 'Do frango na praia à Antártida', go: 1, fn: () => UI().push(PC.telaViajar) });
  return { title: 'Mural de cartões', top: mapa, items, mount: el => { el.querySelectorAll('[data-pc-aba]').forEach(b => b.addEventListener('click', () => { mapaQual = b.dataset.pcAba; if (B.sfx) B.sfx('tap'); UI().refresh(); })); el.querySelectorAll('[data-pc-c]').forEach(b => b.addEventListener('click', () => { const c = acha(G, +b.dataset.pcC); if (c) { if (B.sfx) B.sfx('tap'); UI().push(PC.telaCartao(c)); } })); preguica(el, G); } };
};

// ======================================================================
// MANDAR UM CARTÃO E ESPERAR A RESPOSTA
// ======================================================================
const CLASSE = p => (['mae', 'padrasto'].includes(p.rel) && p.g === 'f' ? 'mae' : ['pai', 'padrasto'].includes(p.rel) ? 'pai' : p.rel === 'avo' ? 'avo' : ['filho', 'enteado', 'neto', 'sobrinho', 'irmao'].includes(p.rel) && p.age < 12 ? 'kid' : ['filho', 'enteado', 'neto'].includes(p.rel) ? 'filho' : p.rel === 'irmao' ? 'irmao' : AMIGO.includes(p.rel) ? 'amigo' : PAR.includes(p.rel) ? 'amor' : ['ex', 'excon'].includes(p.rel) ? 'ex' : /rival|inimigo/.test(p.rel) ? 'rival' : p.rel === 'chefe' ? 'chefe' : 'outro');
const PERTINHO = ['mae', 'pai', 'avo', 'filho', 'irmao', 'melhoramigo', 'amigo', 'neto', 'padrasto', 'conjuge', 'namorado', 'noivo', 'enteado', 'tio', 'primo'];
const destinos = G => (G.npcs || []).filter(p => p && p.alive !== false && !ehPet(p) && p.first && (p.age == null || p.age >= 4)).sort((a, b) => { const o = p => { const k = PERTINHO.indexOf(p.rel); return k < 0 ? 40 : k; }; return o(a) - o(b) || (b.bond || 0) - (a.bond || 0); }).slice(0, 24);
PC.telaMandar = c => () => {
  const G = B.G, L = destinos(G), junto = c.q.map(z => z[0]);
  return { title: 'Mandar para quem?', items: L.length ? L.map(p => ({ av: p, t: B.name ? B.name(p) : p.first, s: B.relName(p) + (junto.includes(p.id) ? ' · estava na viagem' : ''), fn: () => UI().act(() => PC.mandar(c, p)) })) : [{ note: 'Você ainda não tem para quem mandar. O carteiro lamenta.' }] };
};
PC.mandar = (c, p) => {
  const G = B.G; if (c.m || !p || p.alive === false) return null;
  if (B.used('pc_carta') >= 3) return { t: 'O moço do correio pediu para você deixar um pouco de selo para os outros.', icon: '📮' };
  if (G.me.age >= 16 && !B.pay(P$(6))) return { t: 'Faltou dinheiro para o selo.', icon: '💸' };
  B.limit('pc_carta', 3); const s = S(G), cl = CLASSE(p);
  // um cartão por vida pode cair atrás de um armário do correio
  const perde = !s.pd && !s.su && G.me.age <= 58 && ['mae', 'pai', 'avo', 'irmao', 'filho', 'kid', 'amigo'].includes(cl) && B.chance(s.c.filter(z => z.m).length ? 0.4 : 0.3);
  c.m = [p.id, G.year, perde ? 2 : 0]; if (perde) s.pd = [c.s, G.year + B.rand(28, 33)];
  B.bond(p, cl === 'ex' ? 2 : cl === 'rival' ? 1 : 3); B.stat('hap', 1); if (UI().back) UI().back();
  return { t: PT.troca(B.freshPick('pc_foi', ['Você lambeu o selo e pôs o cartão para {p} na caixa do correio.', 'Cartão no correio, para {p}. Agora é com o carteiro.', 'Você escreveu o endereço de {p} com a sua melhor letra. A caixa engoliu o cartão.', 'O cartão para {p} foi. O selo ficou torto, mas foi.']), { p: p.first }), icon: '📮', nolog: true, toast: true };
};
const resposta = (G, c) => { const p = npc(G, c.m[0]); if (!p) return ''; const L = PT.RESP[c.m[4] || 'outro'] || PT.RESP.outro; return PT.troca(L[(c.m[3] || 0) % L.length], { g: G.me.g, pg: p.g, p: p.first, d: D[c.i] }); };
const EFEITO = { mae: 7, pai: 6, avo: 7, filho: 6, kid: 8, irmao: 5, amigo: 6, amor: 5, ex: 6, rival: 9, chefe: 3, outro: 6 };
// uma resposta por ano, no máximo; às vezes ela vem em forma de cartão
const correio = G => {
  const s = le(G); if (!s.c.length) return false;
  const esp = s.c.filter(c => c.m && c.m[2] === 0 && c.m[1] < G.year); if (!esp.length) return false;
  const c = esp[0], p = npc(G, c.m[0]);
  if (!p || p.alive === false) { c.m[2] = 3; return false; }
  const cl = CLASSE(p); c.m[4] = cl; c.m[3] = PT.RESP[cl].indexOf(B.freshPick('pc_r_' + cl, cl !== 'amor' ? PT.RESP[cl] : PT.RESP.amor.filter((z, n) => (n !== 0 || c.q.some(w => w[0] === p.id)) && (n !== 1 || p.rel === 'conjuge')))); c.m[2] = 1; B.bond(p, EFEITO[cl] || 5); B.stat('hap', 2);
  const tx = resposta(G, c);
  if (p.age >= 14 && !['ex', 'rival', 'chefe', 'amor'].includes(cl) && B.chance(0.28)) {
    const i = B.pick(IDS.filter(z => D[z].gr !== 'm')), k = poe(G, { i, y: G.year, a: p.age, a2: G.me.age, t: 'so', q: [], s: novaSemente(), de: p.id, r: tx + '\nP.S.: também viajei. Olha a minha cara.', x: 1 });
    linha(G, k, `O carteiro trouxe um cartão ${D[i].de}. Era ${p.first}, respondendo o seu: “${tx}”`, 'good'); return true;
  }
  linha(G, c, B.chance(0.2) && cl !== 'amor' ? PT.troca(B.freshPick('pc_cor', PT.CORREIO), { p: p.first }) + ` A resposta: “${tx}”` : `${B.relName(p)[0] === B.relName(p)[0].toUpperCase() && ['mae', 'pai', 'avo'].includes(cl) ? 'Resposta de ' + p.first : p.first + ' respondeu'}, sobre o cartão ${D[c.i].de}: “${tx}”`, 'good', { e: 2 });
  return true;
};

// ======================================================================
// A SURPRESA: trinta anos atrás de um armário
// ======================================================================
const chegou = (G, s) => {
  const c = acha(G, s.pd[0]); s.su = G.year; delete s.pd; if (!c || !c.m) return false;
  const p = npc(G, c.m[0]); c.at = G.year; c.m[2] = 4;
  const vivo = p && p.alive !== false, k = { p: p ? p.first : 'alguém', ano: c.m[1], anos: G.year - c.m[1], d: D[c.i] }, t = PT.troca(B.pick(vivo ? PT.TARDE.vivo : PT.TARDE.morto), k);
  if (vivo) { B.bond(p, 20); B.stat('hap', 14); } else B.stat('hap', 5);
  B.memory(`Um cartão de ${c.m[1]} chegou, com ${k.anos} anos de atraso`, '📮', p && p.id);
  const ab = () => { setTimeout(() => { if (B.G === G) UI().open(PC.telaCartao(c, true)); }, 80); return null; };
  linha(G, c, t, 'good');
  if (typeof document !== 'undefined' && !B.softPop({ icon: '📮', title: `Correio de ${c.m[1]}`, text: t, choices: [{ t: 'Ver o cartão', fx: ab }, { t: 'Guardar para depois', fx: () => null }] })) { /* a linha do diário abre o cartão */ }
  return true;
};
// quem nunca mandou também recebe: alguém escreveu quando você era criança
const paraVoce = (G, s) => {
  const a = G.me.age, anos = B.rand(28, 33), y = G.year - anos, C = [];
  if (s.he && G.year >= s.he.at) { const h = s.he; delete s.he; s.su = G.year; const c = poe(G, { i: h.i, y: h.y, a: h.a, t: 'so', q: [], s: h.s, de: 'pcx', dx: { id: 'pcx', first: h.n, g: h.g, av: h.av }, r: h.r, pa: h.p, at: G.year, x: 1 }); anuncia(G, c, h.n, y); return true; }
  if (y - G.birthYear < 1) return false;
  for (const p of G.npcs || []) { if (!p || ehPet(p) || p.rlHalf || p.achado || !['mae', 'pai', 'avo', 'irmao', 'melhoramigo', 'amigo'].includes(p.rel)) continue; const id = p.alive === false ? (p.deathAge == null ? null : p.deathAge - ((p.deathYear || G.year) - y)) : p.age - anos; if (id == null || (p.alive === false && p.deathYear <= y)) continue; 
    const eu = y - G.birthYear, cria = ['mae', 'pai', 'avo'].includes(p.rel) ? id >= 18 && eu <= 12 : p.rel === 'irmao' && id >= 8 && id <= 15 && eu >= 4 && eu <= 13, adulto = eu >= 18 && id >= 18, amigo = AMIGO.includes(p.rel); // o texto depende de quem você era naquele ano
    if (amigo ? adulto && p.met != null && p.met <= eu : cria || adulto) C.push([p, id, p.alive === false ? 4 : 1, amigo ? 'amigo' : p.rel + (cria ? '' : '2')]); }
  if (!C.length) return false;
  const [p, id, , qual] = B.pickW(C, x => x[2]), L = PT.TARDE.escrito[qual] || PT.TARDE.escrito.outro, i = B.pick(IDS.filter(z => D[z].gr !== 'm' && !['laje', 'tia', 'shopping'].includes(z)));
  s.su = G.year; const c = poe(G, { i, y, a: id, t: 'so', q: [], s: novaSemente(), de: p.id, r: B.pick(L), at: G.year, x: 1 }); anuncia(G, c, p.first, y, p); return true;
};
const doAvo = p => (/^(mae|pai)$/.test(p.rel) ? B.gp(p, 'seu pai', 'sua mãe') : `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${p.first}`);
const anuncia = (G, c, n, y, p) => { const t = PT.troca(B.freshPick(c.pa ? 'pc_her' : 'pc_para', c.pa ? PT.TARDE.heranca : PT.TARDE.para), { p: p ? doAvo(p) : n, x: c.pa, ano: c.y, d: D[c.i] }).replace(/(^|[.!?] )(seu|sua) /g, (m, a, b) => a + B.cap(b) + ' ').replace(/\bde (seu|sua) /g, (m, b) => (b === 'seu' ? 'do seu ' : 'da sua ')); B.stat('hap', 8); B.memory(`Recebeu um cartão de ${n} escrito em ${c.y}`, '📮', p && p.id); linha(G, c, t, 'good'); };

// ======================================================================
// VIAGENS QUE ACONTECEM SOZINHAS E VIAGENS DE OUTRAS PARTES DO JOGO
// ======================================================================
const livre = G => G && !G.dead && !G.prison && !B.away() && !G.royal && G.me.hea > 14;
const passeio = G => { // férias de infância
  const a = G.me.age, s = le(G); if (a < 5 || a > 15 || s.c.filter(c => c.x && c.a < 17).length >= 2 || !B.chance(0.085)) return false;
  const r = responsavel(G); if (!r || emLuto(G)) return false;
  const L = IDS.filter(i => D[i].gr === 'p' && !['fronteira', 'laje'].includes(i) && !moraLa(G, i) && !(i === 'frango' && FCID(G).lt)), i = LONGE(G) && B.chance(0.3) && Object.keys(PASSA).some(z => PASSA[z] === G.country && D[z].n !== G.city && z !== 'canada') ? B.pick(Object.keys(PASSA).filter(z => PASSA[z] === G.country && D[z].n !== G.city && z !== 'canada')) : LONGE(G) || B.chance(0.78) ? B.pick(L) : B.pick(IDS.filter(z => D[z].gr === 'b' && z !== 'cruzeiro' && !moraLa(G, z)));
  const fam = (G.npcs || []).filter(p => aqui(p) && !separado(G, p, r) && (['mae', 'pai', 'padrasto'].includes(p.rel) || (p.rel === 'irmao' && p.age < 18))).sort((x, y) => (x.rel === 'irmao') - (y.rel === 'irmao')).slice(0, 4), g = fam.length ? fam : [r];
  B.stat('hap', 2); const c = novo(G, i, g, { t: 'pais', x: 1 }); linha(G, c, frase(G, c)); return true;
};
const TRAB = ['sampa', 'sampa', 'rio', 'salvador', 'baires', 'lisboa', 'ny', 'londres', 'suica', 'paris', 'luanda'];
const aTrabalho = G => {
  const a = G.me.age, s = le(G); if (!B.officeJob(G) || !B.temFirma(G) || a < 21 || a > 66 || LONGE(G) || s.c.filter(c => c.t === 'trabalho').length >= 2 || !B.chance(0.022)) return false;
  const h = B.freshPick('pc_tr', ['sala', 'chefe']), c = novo(G, B.pick(TRAB.filter(z => !moraLa(G, z))), [], { t: 'trabalho', x: 1, h, e: B.rand(0, 3) }); linha(G, c, `Viagem a trabalho ${X().para(D[c.i].n)}. No verso do cartão: “${corta(textoDe(G, c))}”`); return true;
};
let pend = null; // uma viagem de outro lugar do jogo, esperando o texto que diz para onde foi
const procura = t => { for (const [i, re] of PT.ACHA) if (re.test(t)) return i; return null; };
const sozinha = (G, t) => {
  const i = procura(t); if (!i || !D[i]) return false;
  const g = (G.npcs || []).filter(p => aqui(p) && !ehPet(p) && p.first && ORDEM.includes(p.rel) && new RegExp('(^|[^A-Za-zÀ-ú])' + p.first.replace(/[^A-Za-zÀ-ú ]/g, '.') + '($|[^A-Za-zÀ-ú])').test(t)).slice(0, 4);
  const c = novo(G, i, g, { x: 1 }); marcaLinha(G, c, t); return true;
};
{ const f0 = B.incFlag; B.incFlag = function (k) { if (k === 'trips' && !meu && B.G && !B.G.dead && B.G.me.age >= 5) pend = { G: B.G, y: B.G.year }; return f0.apply(this, arguments); }; }
{ const f0 = B.log; B.log = function (t) { const r = f0.apply(this, arguments); if (pend) { const p = pend; if (B.G !== p.G || B.G.year !== p.y) pend = null; else { try { if (sozinha(B.G, String(t))) pend = null; } catch (e) { pend = null; console.error('postal pend', e); } } } return r; }; }
B.on('year', () => { pend = null; }, 1);
B.on('afterYear', G => {
  pend = null; if (!livre(G)) return;
  const s = le(G), a = G.me.age;
  if (s.pd && G.year >= s.pd[1]) { if (chegou(G, s)) return; }
  if (correio(G)) return;
  if (!s.su && !s.pd && ((s.he && G.year >= s.he.at) || (a >= 34 && a <= 84 && B.chance(0.02)))) { if (paraVoce(G, S(G))) return; }
  if (passeio(G)) return;
  aTrabalho(G);
}, 60);

// herança: o cartão que ficou no correio chega para quem continua a família
B.on('death', G => { try { const s = le(G); if (!B.meta) return; delete B.meta.pc; if (s.pd) { const c = acha(G, s.pd[0]); if (c) { const p = npc(G, c.m[0]); B.meta.pc = { i: c.i, y: c.y, a: c.a, s: c.s, at: s.pd[1], n: G.me.first, g: G.me.g, av: G.me.av, p: p ? p.first : 'alguém', r: textoDe(G, c).slice(0, 240) }; } } } catch (e) { console.error('postal morte', e); } }, 40);
B.on('newLife', (G, legado) => { G.pc = null; delete G.pc; const m = B.meta && B.meta.pc; if (m) { if (legado) S(G).he = Object.assign({}, m, { at: Math.max(m.at, G.year + 1) }); delete B.meta.pc; } }, 70);

// ======================================================================
// ENTRADAS: diversão, lembranças, diário, tela de morte, convite
// ======================================================================
{ const v0 = X() && X().viewFun; if (v0) X().viewFun = function () { const v = v0.apply(this, arguments), G = B.G; if (!v || !Array.isArray(v.items) || !G) return v; const L = v.items.filter(it => it && !(it.t && PORNOME[it.t]) && it.h !== 'Viagens' && !/só viagens nacionais/.test(it.note || '')); v.items = L; return v; }; }
B.addMenu('fun', { id: 'pc_viajar', order: 1, min: 7, cond: G => !B.away() && !G.prison, item: G => ({ icon: '🧳', t: G.me.age < 18 ? 'Pedir para viajar' : 'Viajar', s: G.me.age < 18 ? 'Praia, pescaria, casa da tia: vai que cola' : `${IDS.length} lugares, da praia com frango à Antártida`, go: 1, fn: () => UI().push(PC.telaViajar) }) });
{ const p0 = X() && X().para; if (p0) X().para = n => { const i = IDS.find(z => D[z].n === n); return i && !JOGO[i] ? D[i].em.replace(/^nos /, 'para os ').replace(/^nas /, 'para as ').replace(/^no /, 'para o ').replace(/^na /, 'para a ').replace(/^em /, 'para ') : p0(n); }; }
// quem chamar a viagem antiga pelo nome também ganha cartão
const embrulha = () => { const x = X(); if (!x || !x.trip || x.trip._pc) return; const t0 = x.trip, f = function (n) { const G = B.G, k = (G && G.flags.trips) || 0, fora = !meu; meu++; let r; try { r = t0.apply(this, arguments); } finally { meu--; } if (fora && G && !G.dead && (G.flags.trips || 0) > k && PORNOME[n]) { const c = novo(G, PORNOME[n], [], { x: 1 }); if (r && r.t) setTimeout(() => { if (B.G === G) marcaLinha(G, c, r.t); }, 0); } return r; }; f._pc = true; f._ln = t0._ln; x.trip = f; };
embrulha();
B.addMenu('me', { id: 'pc_mural', order: 40, cond: G => le(G).c.length > 0 || G.me.age >= 16, item: G => ({ icon: '📮', t: 'Mural de cartões-postais', s: le(G).c.length ? `${le(G).c.length} ${le(G).c.length === 1 ? 'cartão-postal' : 'cartões-postais'} na geladeira` : 'As viagens que voltaram em papel', go: 1, fn: () => UI().push(PC.telaMural) }) });
if (B.diario && B.diario.cls) { const c0 = B.diario.cls; B.diario.cls = (its, i) => (its[i] && its[i].k === 'pc' ? ' pc-li' : c0(its, i)); }
if (typeof document !== 'undefined' && document.addEventListener && document.getElementById) {
  const liga = () => {
    const log = document.getElementById('log'); if (!log || !log.addEventListener || log._pc) return; log._pc = 1;
    const toca = ev => { const b = ev.target && ev.target.closest && ev.target.closest('.pc-li'); if (!b || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return; const G = B.G, tx = b.textContent.trim(); let it = null; for (let i = G.log.length - 1; i >= 0 && !it; i--) it = G.log[i].items.find(z => z.k === 'pc' && tx.includes(String(z.t).trim().slice(0, 60))); const c = it && acha(G, it.pc); if (!c) return; ev.preventDefault(); if (B.sfx) B.sfx('tap'); UI().open(PC.telaCartao(c)); };
    log.addEventListener('click', toca); log.addEventListener('keydown', toca);
    const veste = () => log.querySelectorAll('.pc-li:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(veste).observe(log, { childList: true, subtree: true }); veste();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
}
B.DEATH.push({ id: 'pc', order: 13, html: G => {
  const s = le(G), cs = s.c.filter(c => !c.de); if (!cs.length) return '';
  const V = new Set(cs.map(c => c.i)).size, L = [cs[0]]; const u = cs[cs.length - 1]; if (u !== L[0]) L.push(u); const m = cs.filter(c => c.h && !L.includes(c)); if (m.length) L.splice(1, 0, m[Math.floor(m.length / 2)]);
  return `<div class="pc-fim"><h3>📮 Os cartões-postais</h3><div class="pc-tres">${L.map(c => `<img src="${frente(G, c)}" alt="${esc(altF(G, c))}" width="900" height="600" loading="lazy">`).join('')}</div><p>${s.n > 1 ? `${s.n} cartões, ${V} ${V === 1 ? 'lugar' : 'lugares'}.` : 'Um cartão só, bem guardado.'} O último dizia: “${esc(corta(textoDe(G, u)))}”</p>${s.pd ? '<p class="pc-cor">Um cartão seu ainda está no correio.</p>' : ''}</div>`;
} });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'pc', de: ['fun', 'pc_viajar'], tela: /^(Viajar|Mural de cartões)$/, ja: G => le(G).c.some(c => !c.x), ok: G => (G.me.age < 18 || G.me.age > 82 || G.money < B.price(500) ? 0 : G.me.age >= 60 || G.me.hap < 45 ? 3 : 2), t: [() => '🧳 A padaria começou a vender passagem de excursão. O frango vai incluído, em poltrona própria.', () => '🧳 Enfiaram um folheto de viagem debaixo da sua porta. Na capa tem um zoológico e um leão de costas.', G => (G.me.age >= 60 ? '🧳 A mala desceu do armário sozinha, de madrugada, com um barulho enorme. Você achou que era um sinal. Era a prateleira.' : ''), () => '🧳 O ímã de abacaxi está há anos na geladeira segurando a mesma conta de luz. Ele merecia coisa melhor.'] });

B.css(`
.pc-cartaz{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 6px 18px -8px rgba(20,16,40,.5)}
.pc-vai{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:8px;padding:4px 2px}
.pc-p{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:88px;padding:8px 2px 6px;border-radius:14px;border:2px solid transparent;background:var(--card);color:var(--tx);font:700 13px var(--f-t);position:relative}
.pc-p svg{width:50px;height:50px}.pc-p span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pc-p.on{border-color:var(--tx);background:color-mix(in srgb,var(--sun) 26%,var(--card))}
.pc-p.on::after{content:'✓';position:absolute;top:4px;right:6px;font-weight:900}
.pc-pe{position:sticky;bottom:0;z-index:2;margin:10px -4px 0;padding:10px 4px 6px;background:linear-gradient(transparent,var(--bg) 16px)}
.pc-ir{width:100%}.pc-ir:disabled{opacity:.5}.pc-falta{text-align:center;margin:4px 0 8px;font-size:14px;font-weight:700;color:var(--tx2)}
.pc-palco{perspective:1400px;margin:2px -4px 0}
.pc-cd{display:block;position:relative;width:100%;aspect-ratio:3/2;padding:0;border:0;background:none;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.3,.8,.3,1);-webkit-tap-highlight-color:transparent;cursor:pointer}
.pc-cd.v{transform:rotateY(180deg)}
.pc-l{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.pc-l img{display:block;width:100%;height:100%;border-radius:8px;filter:drop-shadow(0 6px 10px rgba(20,16,40,.3))}
.pc-b{transform:rotateY(180deg)}
.pc-cd.novo{animation:pcChega .6s cubic-bezier(.2,1.2,.4,1)}
@keyframes pcChega{from{transform:translateY(60px) rotate(-7deg) scale(.9);opacity:0}to{transform:none;opacity:1}}
.pc-cd:focus-visible,.pc-mi:focus-visible,.pc-p:focus-visible,.li.pc-li:focus-visible{outline:3px solid var(--tom);outline-offset:3px;border-radius:12px}
.pc-dica{text-align:center;margin:8px 0 2px;font-size:14px;font-weight:700;color:var(--tx2)}
.pc-sit{margin:6px 4px 2px;padding:12px 14px;border-radius:14px;background:var(--card);font-size:16px;line-height:1.4}
.pc-abas{display:flex;gap:6px;margin:0 0 8px;background:var(--bg2);border-radius:14px;padding:4px}
.pc-abas button{flex:1;min-height:44px;border-radius:11px;font:700 14px var(--f-t);color:var(--tx2)}
.pc-abas button.on{background:var(--card);color:var(--tx);box-shadow:0 0 0 2px var(--tx)}
.pc-mapa svg{display:block;width:100%;height:auto;max-height:46vh}
.pc-mural{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:16px 12px;padding:16px 12px 14px;border-radius:16px;background:linear-gradient(165deg,#eef3f5,#d3dde2);box-shadow:inset 0 0 0 1px rgba(20,30,50,.12)}
.pc-mi{position:relative;display:block;padding:0;border:0;background:none;color:#26303a;text-align:left;transform:rotate(var(--r,0deg));min-height:44px;cursor:pointer}
.pc-mi i{position:absolute;top:-11px;left:50%;margin-left:-11px;font-size:20px;line-height:1;font-style:normal;z-index:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}
.pc-q{display:block;aspect-ratio:3/2;border-radius:5px;background:#fdfaf2;box-shadow:0 5px 12px -4px rgba(20,30,50,.45);overflow:hidden}.pc-q img{display:block;width:100%;height:100%}
.pc-mi b{display:block;margin-top:6px;font:700 13px/1.2 var(--f-t)}.pc-mi small{display:block;font-size:12px;color:#4d5a66}
.pc-nada{display:block;text-align:center;padding:34px 18px}.pc-nada p{margin:0;color:#3c4955;font-size:16px}
.pc-fim{text-align:center}.pc-fim h3{margin:0 0 8px}.pc-tres{display:flex;gap:6px}.pc-tres img{flex:1;min-width:0;width:33%;height:auto;border-radius:5px;box-shadow:0 4px 10px -4px rgba(0,0,0,.4)}.pc-tres img:nth-child(odd){transform:rotate(-2deg)}.pc-tres img:nth-child(2){transform:translateY(5px) rotate(1.5deg)}
.pc-fim p{margin:12px 4px 0;font-size:15px}.pc-cor{font-weight:700}
.li.pc-li{padding-right:30px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.li.pc-li::after{content:'';position:absolute;right:4px;top:4px;width:21px;height:15px;border:1.5px solid var(--tx2);border-radius:3px;background:linear-gradient(var(--sun),var(--sun)) 13px 3px/5px 6px no-repeat}
@media (prefers-reduced-motion:reduce){.pc-cd,.pc-cd.novo{transition:none;animation:none}}
`);
})();
