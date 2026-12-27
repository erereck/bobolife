/* BoboLife — História de dormir (prefixo ni_): uma história que ninguém escreveu, contada na beira da cama. Passa por três gerações e muda em cada uma.
   Peças em ninar_txt.js. CARREGAR DEPOIS de outrolado.js, afilhado.js e descoberta.js, ANTES de costura.js.
   G.ni = { v: [versões], hp: gente da vida no papel principal, o: { id de quem ouviu: [versão, ouviu o fim?] }, eu: [versão, ouviu o fim?], t: cena em andamento, p: versão que dá para ouvir do corredor, lc: ano do último corredor, nc: quantos }
   versão = { u número, y ano, w: quem contou [id, nome, gênero, papel], k: quem ouviu (igual), h herói, n nome, j o que carrega, d o que quer, o o que atrapalha, q quanto demorou, f fim ('' em branco), a: [[pergunta, resposta, nome da criança, ano]], c: o que mudou, x: o que era antes }
   Todo sorteio sai de um hash da vida: "E se?" conta a mesma história. */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.ninarTxt; if (!X || !B.addMenu) return;
const NI = B.sys.ninar = { X }, UI = () => B.ui, esc = s => B.esc(String(s)), DOM = typeof document !== 'undefined' && !!document.getElementById;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1), hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 0x45d9f3b); return (h ^ (h >>> 13)) >>> 0; };
const S = (G = B.G) => (G && G.ni && typeof G.ni === 'object' && Array.isArray(G.ni.v) ? G.ni : null), casa = G => S(G) || (G.ni = { v: [], o: {} });
const vida = G => G.me.first + G.birthYear, rn = k => hash(k) / 4294967296, um = (k, L) => L[Math.floor(rn(k) * L.length)], mistura = (k, L) => L.map((x, i) => [rn(k + '|' + i), x]).sort((a, b) => a[0] - b[0]).map(z => z[1]);
const simula = () => !!((B.sys.ese && B.sys.ese.mudo) || (B.sys.modos && B.sys.modos.vivendo));

// ==== AS PEÇAS VIRAM FRASE
const QI = {}; for (const q of X.I) { q.id = (hash(q[2]) % 1679616).toString(36).padStart(4, '0'); QI[q.id] = q; }
const de = a => (a === 'a' ? 'da ' : 'do '), HP = G => (S(G) || {}).hp || { n: 'Zé', f: 'Zé', g: 'm', t: 'p', c: 0 };
// quem mora fora: pastel, feijão e Osvaldo viram os de lá, como no diário
const LA = () => { const E = B.sys.exterior; return E && E.tr && E.fora && E.fora(B.G) ? E : null; }, la = t => { const E = LA(); return E && typeof t === 'string' ? t.replace(/past(?:el|éis)|feij(?:ão|ões)|farofa|cartório/g, w => E.tr(w)).replace(/Cleiton/g, n => deLa(n, 'm')) : t; };
const deLa = (n, g) => { const E = LA(), k = E && B.G.country; return E && E.localiza && !E.br(B.G) && B.COUNTRIES[k] && B.COUNTRIES[k].lang !== 'pt' ? E.localiza(n, g, k) : n; };
const pecas = (v, G = B.G) => {
  const p = v.h === 'p' ? HP(G) : null, H = p ? null : X.H[v.h] || X.H.boi, g = p ? p.g : H[1], a = g === 'f' ? 'a' : 'o', J = X.J[v.j] || X.J.chapeu, ja = J[1] === 'f' ? 'a' : 'o', O = X.O[v.o], D = X.D[v.d], c = { g, jg: J[1], og: O ? O[1] : 'm', kd: p ? p.t : H[5] };
  const eu = p && p.t === 'e', L = X.NM[g], ind = g === 'f' ? 'uma ' : 'um ';
  c.nn = p ? p.f : deLa(L[(v.n || 0) % L.length], g); const Z = L.map(n => deLa(n, g)).filter(n => n !== c.nn); c.ne = Z[((v.n || 0) + 3) % Z.length]; c.hn = eu ? (g === 'f' ? 'menina' : 'menino') : p ? p.n : H[2]; const no = eu ? p.f : c.hn;
  c.h = a + ' ' + no; c.dh = de(a) + no; c.ah = (a === 'a' ? 'à ' : 'ao ') + no; c.n = a + ' ' + c.nn; c.uh = p ? c.h : ind + c.hn; c.u = eu ? `${ind}${c.hn} chamad${a} ${p.f}` : c.uh; c.du = p && !eu ? c.dh : 'de ' + c.u;
  c.abre = eu ? `${c.u}, que ${X.EU}` : p ? `${c.h}, só que ${g === 'f' ? 'ela' : 'ele'} ${p.t === 'a' ? X.PET : X.TAM[p.c || 0]}` : `${ind}${c.hn} chamad${a} ${c.nn}, que ${H[3]}`;
  c.ele = g === 'f' ? 'ela' : 'ele'; c.dele = 'd' + c.ele; c.nele = 'n' + c.ele;
  c.j = ja + ' ' + J[2]; c.dj = de(ja) + J[2]; c.nj = (ja === 'a' ? 'na ' : 'no ') + J[2]; c.uj = (ja === 'a' ? 'uma ' : 'um ') + J[2]; c.jn = J[2];
  if (O) { const n = O[2].slice(2), oa = O[2][0]; c.b = O[2]; c.db = de(oa) + n; c.ub = X.UB[v.o] || (oa === 'a' ? 'uma ' : 'um ') + n; }
  if (D) { c.d = D[1]; c.ok = D[3]; } c.q = X.Q[Math.min(v.q || 0, 4)]; if (LA()) for (const k in c) if (typeof c[k] === 'string') c[k] = la(c[k]); return c;
};
const fill = NI.fill = (t, v, e, G = B.G) => la(fill0(t, v, e, G)), fill0 = (t, v, e, G) => {
  const c = pecas(v, G), E = e || {}, tem = k => (E[k] != null ? E[k] : c[k]), poe = s => s.replace(/\{([A-Za-z]\w*)\}/g, (m, k) => { let r = tem(k); if (r != null) return r; r = tem(k[0].toLowerCase() + k.slice(1)); return r != null ? cap(String(r)) : m; });
  let s = poe(poe(poe(t))); const par = (re, f) => { s = s.replace(re, (m, a, b) => (f ? b : a)); };
  par(/\[([^[\]|]*)\|([^[\]|]*)\]/g, c.g === 'f'); par(/<([^<>|]*)\|([^<>|]*)>/g, c.jg === 'f'); par(/~([^~|]*)\|([^~|]*)~/g, c.og === 'f'); par(/\(([^()|]*)\|([^()|]*)\)/g, G && G.me && G.me.g === 'f'); par(/\/([^/|]*)\|([^/|]*)\//g, E.kg === 'f');
  return s.replace(/\bpor o\b/g, 'pelo').replace(/\bpor a\b/g, 'pela');
};
// quando a pergunta cabe nesta versão
const cabe = NI.cabe = (tag, v, G = B.G) => { if (!tag) return true; const k = v.h === 'p' ? HP(G).t : (X.H[v.h] || X.H.boi)[5]; if (tag === 'k') return true; if (tag === 'b') return k === 'b'; if (tag === 'mm') return k === 'mm'; if (tag === 'M') return k === 'm' || k === 'mm'; if (tag === 'c') return v.h !== 'p'; if (tag === 'g') return k === 'p'; if (tag === 'gv') { const q = k === 'p' && G.npcs.find(x => x.id === HP(G).i); return !!q && !!q.alive; } if (tag === 'e') return k === 'e'; if (tag === 'nome') return v.o !== 'zuleica'; const [a, b] = tag.split(':'); return v[a] === b; };
const ISSO = /\b(isso|aquilo)\b/; // quem fala "aquilo" vem logo depois do que foi dito
const fato = (a, v, G) => { const q = QI[a[0]]; return q && q[3 + a[1]] && cabe(q[1], v, G) ? fill(q[3 + a[1]][0], v, { k: a[2] || 'Bia' }, G) : ''; }, fatos = (v, n, G, no) => (v.a || []).filter(a => a[0] !== no && QI[a[0]] && QI[a[0]][0] === n).map(a => fato(a, v, G)).filter(Boolean).sort((a, b) => ISSO.test(b) - ISSO.test(a)).map((t, i, L) => { const c = pecas(v, G), H = cap(c.h) + ' '; return i && t.startsWith(H) && L[i - 1].startsWith(H) ? cap(c.ele) + ' ' + t.slice(H.length) : t; });
const P1 = (v, G) => fill(X.P1[(v.h === 'p' && HP(G).t === 'e' ? [0, 1] : [0, 1, 2])[(v.n || 0) % (v.h === 'p' && HP(G).t === 'e' ? 2 : 3)]], v, null, G), P2 = (v, G) => fill(X.D[v.d][2], v, null, G), P3 = (v, G) => fill(X.O[v.o][4], v, null, G), PF = (v, G) => (v.f && X.F[v.f] ? fill(X.F[v.f][2], v, null, G) : X.VAZIO);
const texto = NI.texto = (v, G = B.G) => [P1(v, G), P2(v, G), P3(v, G)].map((t, i) => [t, ...fatos(v, i + 1, G)].join(' ')).concat([[PF(v, G), ...(v.f ? fatos(v, 4, G) : [])].join(' ')]);
const resumoF = (v, G) => (v.f ? fill(X.F[v.f][1], v, null, G) : '');

// ==== A MEMÓRIA TROCA UMA COISA
const outro = (k, L, no) => um(k, L.filter(x => x !== no)), CAMPO = { j: 'uj', n: 'nn', h: 'uh', o: 'ub', d: 'd', q: 'q' };
const muda = NI.muda = (v0, k, so, G = B.G) => { // devolve a versão nova, com c (campo) e x (como era)
  const v = JSON.parse(JSON.stringify(v0)), L = [['j', 4], ['o', 1.6]]; if (v.h !== 'p') L.push(['n', 2.4], ['h', 1.8]); if ((v.q || 0) < 4) L.push(['q', 1.2]);
  let r = rn(k + 'c') * L.reduce((t, x) => t + x[1], 0), c = so; if (!c) for (const x of L) { c = x[0]; if ((r -= x[1]) < 0) break; } const era = pecas(v0, G)[CAMPO[c]];
  if (c === 'j') v.j = outro(k + 'j', Object.keys(X.J), v.j); else if (c === 'o') { v.o = outro(k + 'o', Object.keys(X.O), v.o); } else if (c === 'n') { v.n = ((v.n || 0) + 1 + hash(k) % 8) % 10; for (let i = 0; i < 9 && pecas(v, G).nn === era; i++) v.n = (v.n + 1) % 10; } else if (c === 'q') v.q = (v.q || 0) + 1; else if (c === 'h') { const g = X.H[v.h][1]; v.h = X.H[v.h][4]; if (X.H[v.h][1] !== g) v.n = hash(k + 'n') % 10; }
  v.c = c; v.x = era; return v;
};
const diz = NI.diz = (v, G = B.G) => { // "o chapéu virou um guarda-chuva"
  if (!v.c || !X.MUDA[v.c]) return ''; const a = String(v.x || ''); return fill(X.MUDA[v.c], v, { velhoa: v.c === 'n' ? a : a.replace(/^um /, 'o ').replace(/^uma /, 'a ') }, G);
};

// ==== GENTE
const PAPEL = { mae: 'sua mãe', pai: 'seu pai', eu: 'você' }, DOIS = { avo: ['seu avô', 'sua avó'], bis: ['seu bisavô', 'sua bisavó'], irmao: ['seu irmão', 'sua irmã'], tio: ['seu tio', 'sua tia'], padrasto: ['seu padrasto', 'sua madrasta'], primo: ['seu primo', 'sua prima'] };
const ref = p => [p.id, B.first(p), p.g, p.rel], EU = G => ['eu', G.me.first, G.me.g, 'eu'], PLANTAO = ['', 'plantão', 'f', 'ab'];
const par2 = r => /^(mae|pai)$/.test(r[3]) && r[1] && B.G && B.npcs && B.G.npcs.filter(p => p && p.rel === r[3]).length > 1; // duas mães, dois pais: vai o nome junto
const nomeR = r => ((PAPEL[r[3]] && PAPEL[r[3]] + (par2(r) ? ' ' + r[1] : '')) || (r[3] === 'ab' ? 'a moça do plantão' : DOIS[r[3]] ? `${DOIS[r[3]][r[2] === 'f' ? 1 : 0]} ${r[1]}` : r[1])), vivo = (G, id) => { const p = id && id !== 'eu' && B.npc(id); return p && p.alive && !p.away ? p : null; };
const quem = (w, k) => ({ t: nomeR(w), to: w[1], k: k ? (k[3] === 'eu' ? 'você' : k[3] === 'viz' || !DOIS[k[3]] ? k[1] : nomeR(k)) : '', kg: k && k[2], x: w[2] === 'f' ? 'a' : 'o', x2: w[2] === 'f' ? 'a' : 'o', ele2: w[2] === 'f' ? 'ela' : 'ele' });
const moraJunto = p => { try { return B.moraCom(p); } catch (e) { return false; } };
const conta = NI.conta = G => { // quem conta a sua história: alguém que mora com você
  const V = B.parents().filter(p => !p.away && !(B.outraCasa && B.outraCasa(p))), L = []; for (const p of V) L.push([p, 3]); if (!V.length) { for (const p of B.npcs('padrasto')) L.push([p, 3]); }
  for (const p of B.npcs('avo')) if (!p.away && B.perto(p)) L.push([p, V.length ? 0.9 : 6]); for (const p of B.npcs(['irmao'])) if (!p.away && p.age >= 12 && p.age - G.me.age >= 6 && p.age < 24 && V.length) L.push([p, 0.7]); if (!V.length) for (const p of B.npcs(['tio'])) if (!p.away) L.push([p, 1]);
  if (!L.length) return PLANTAO.slice(); let r = rn(vida(G) + 'quem') * L.reduce((t, x) => t + x[1], 0); for (const x of L) if ((r -= x[1]) < 0) return ref(x[0]); return ref(L[0][0]);
};
const voz = (G, w) => { const r = w[3], f = w[2] === 'f', z = rn(vida(G) + 'voz' + w[1]) < 0.5, chique = G.royal || /rica|milion/.test(G.cls || ''); return r === 'ab' ? 'ab' : r === 'avo' ? (f ? 'va' : 'vo') : r === 'mae' || (r === 'padrasto' && f) ? (z && !chique ? 'ma' : 'mb') : r === 'pai' || r === 'padrasto' ? (z ? 'pa' : 'pb') : 'ti'; };
const chama = w => ({ mae: 'mãe', pai: 'pai', avo: w[2] === 'f' ? 'vó' : 'vô' }[w[3]] || w[1]);
const MIUDO = ['filho', 'neto', 'sobrinho', 'afilhado', 'enteado', 'irmao'];
const criancas = NI.criancas = G => B.npcs(MIUDO).filter(p => p.age >= 3 && p.age <= 9 && B.perto(p) && (p.rel !== 'irmao' || G.me.age >= 11)).sort((a, b) => MIUDO.indexOf(a.rel) - MIUDO.indexOf(b.rel) || a.age - b.age);
const plateia = G => { // sem criança na vida: o bicho da casa e a criança do vizinho
  const L = criancas(G).slice(0, 5).map(ref); if (L.length) return L; const b = B.npcs('pet').filter(p => /^(Cachorro|Gato|Coelho)$/.test(p.species || '') && !p.away).slice(0, 1).map(ref), g = rn(vida(G) + 'vg' + Math.floor(G.year / 6)) < 0.5 ? 'f' : 'm'; return b.concat(G.me.age >= 16 ? [['', um(vida(G) + 'viz' + Math.floor(G.year / 6), X.VIZ[g]), g, 'viz']] : []);
};
const papelK = k => (k[3] === 'viz' ? X.VIZ_T : k[3] === 'pet' ? 'Não paga nada e não sai do lugar' : (p => (p ? `${B.relName(p)} · ${B.anos(p.age)}` : ''))(B.npc(k[0])));
// quem do papel principal pode ser gente da sua vida
const estrela = (G, k, nao) => {
  const L = []; for (const p of B.npcs(['tio', 'avo', 'primo', 'irmao', 'melhoramigo', 'pet'])) { if (p.away || p.id === nao || !p.first || (p.rel !== 'pet' && p.age < 4)) continue; const f = B.first(p), n = p.rel === 'tio' ? (p.g === 'f' ? 'tia ' : 'tio ') + f : p.rel === 'avo' ? (p.g === 'f' ? 'vó ' : 'vô ') + f : p.rel === 'primo' ? (p.g === 'f' ? 'prima ' : 'primo ') + f : f; L.push({ n, f, g: p.g, t: p.rel === 'pet' ? 'a' : 'p', c: hash(f) % 4, i: p.rel === 'pet' ? { Gato: '🐈', Cachorro: '🐕', Papagaio: '🦜', Coelho: '🐇' }[p.species] || '🐾' : '' }); }
  const eu = { n: G.me.first, f: G.me.first, g: G.me.g, t: 'e', c: 0, i: '' }; return rn(k + 'eu') < 0.3 || !L.length ? eu : um(k + 'gente', L);
};

// ==== AS VERSÕES
const ultima = s => s.v[s.v.length - 1] || null, acha = (s, u) => s.v.find(v => v.u === u) || ultima(s);
const guarda = (G, v, w, k, fim) => {
  const s = casa(G); v = Object.assign({}, v, { u: (ultima(s) ? ultima(s).u : 0) + 1, y: G.year, w, k }); s.v.push(v); if (s.v.length > 9) s.v.splice(1 + (s.v[1].u === (s.eu || [])[0] ? 1 : 0), 1); const ok = v.f && fim !== 0 ? 1 : 0;
  if (k[3] === 'eu') s.eu = [v.u, ok]; else if (k[0]) s.o[k[0]] = [v.u, ok]; if (w[3] === 'eu') s.eu = [v.u, v.f ? 1 : 0]; const I = Object.keys(s.o); if (I.length > 12) delete s.o[I[0]]; return v;
};
const marcaF = (v, v0) => { if (!v.c && v0 && v.f !== v0.f) { v.c = v0.f ? 'f' : 'z'; v.x = ''; } else if (!v.c && v0 && (v.a || []).length > (v0.a || []).length) { v.c = 'a'; v.x = ''; } return v; };
const linhaD = (t, c, m) => { B.log(t, c || ''); const b = B.G.log[B.G.log.length - 1], i = b && b.items[b.items.length - 1]; if (i && m) i.k = 'ni'; };

// ==== A CENA. T = { m: o ouve · r pede de novo · c conta · i conta inventando · p corredor · d de volta, w, k, x a versão que está saindo, s passo, z semente, l: [[tipo, texto]], op: [[chave, ícone, título, legenda]] }
// tipos: h história · c fala de quem conta · k fala da criança · a o que se vê · e o eco
const tira = t => t.replace(/\*([^*]+)\*/g, '<i>$1</i>'), fala = (T, tp, t, e) => { if (t) T.l.push([tp, fill(t, T.x, Object.assign(quem(T.w, T.k), { pp: chama(T.w) }, e), B.G)]); };
const opH = (G, T) => { const B1 = mistura(T.z + 'hb', Object.keys(X.H).filter(k => X.H[k][5] === 'b')), M1 = mistura(T.z + 'hm', Object.keys(X.H).filter(k => X.H[k][5] !== 'b')), p = T.p = estrela(G, T.z, T.w[0]), s = S(G), hp = s && s.v.length && s.hp; if (hp) T.p = hp; const L = mistura(T.z + 'oh', [B1[0], M1[0], 'p']); return L.map(h => { const c = pecas({ h, j: 'chapeu', n: T.x.n }, { me: G.me, ni: { v: [], hp: T.p } }); return ['h:' + h, h === 'p' ? T.p.i || (T.p.t === 'e' ? '🙋' : '🧑') : X.H[h][0] || '✨', h === 'p' ? (T.p.t === 'e' ? 'Era eu!' : `Era ${c.h}!`) : `Era ${c.u}!`, h === 'p' && T.p.t !== 'e' ? 'Que ' + (T.p.t === 'a' ? X.PET : X.TAM[T.p.c]) : h === 'p' ? 'Que ' + X.EU : 'Que ' + X.H[h][3]]; }); };
const opD = (G, T) => mistura(T.z + 'od', Object.keys(X.D)).slice(0, 3).map(d => ['d:' + d, X.ID[d], X.D[d][0], '']), opO = (G, T) => mistura(T.z + 'oo', Object.keys(X.O)).slice(0, 3).map(o => ['o:' + o, X.O[o][0], X.O[o][3], '']);
const podeF = NI.podeF = (f, v, G) => { const q = X.F[f][3]; return !(q === 'p' && v.h === 'p') && !(q === 'm' && !B.npcs('mae').length); }, opF = (G, T, n) => mistura(T.z + 'of' + (T.nf || 0), Object.keys(X.F).filter(f => podeF(f, T.x, G) && f !== T.f0)).slice(0, n).map(f => ['f:' + f, X.IF[f], fill(X.F[f][0], T.x, null, G), '']);
const perguntas = (G, T, pos) => { const ja = new Set((T.x.a || []).map(a => a[0]).concat(T.ja || [])), L = X.I.filter(q => q[0] === pos && !ja.has(q.id) && cabe(q[1], T.x, G)); if (!L.length) return null; const W = L.map(q => [rn(T.z + q.id), ((S(G) || {}).q || []).includes(q.id) ? 0.06 : /:/.test(q[1]) ? 2.6 : q[1] ? 1.5 : 1, q]).map(x => [Math.pow(x[0], 1 / x[1]), x[2]]).sort((a, b) => b[0] - a[0]); return W[0][1]; };
const perguntou = (G, id) => { const s = casa(G); s.q = (s.q || []).filter(x => x !== id).concat(id).slice(-20); };
const bicho = T => T.k[3] === 'pet';
const pergunta = (G, T, pos) => { const q = perguntas(G, T, pos); if (!q) return false; T.q = q.id; T.nq = (T.nq || 0) + 1; perguntou(G, q.id); if (bicho(T)) fala(T, 'a', mistura(T.z + 'bp', X.BICHO_P)[(T.nq - 1) % X.BICHO_P.length]); fala(T, bicho(T) ? 'a' : 'k', q[2]); T.op = mistura(T.z + q.id, [0, 1, 2]).map(i => ['q:' + i, '💬', fill(q[3 + i][0], T.x, quem(T.w, T.k), G), '']); return true; };
const responde = (G, T, i) => { const q = QI[T.q]; T.x.a = (T.x.a || []).concat([[q.id, i, q[1] === 'k' ? T.k[1] : 0, G.year]]); if (T.x.a.length > 5) T.x.a.splice(hash(T.z + q.id) % 3, 1); fala(T, 'v', q[3 + i][0]); if (bicho(T)) fala(T, 'a', mistura(T.z + 'br', X.BICHO_R)[(T.nq - 1) % X.BICHO_R.length]); else fala(T, 'k', q[3 + i][1]); T.ul = [q[2], q[3 + i][0]]; T.q = 0; };
const h = (T, t) => T.l.push(['h', t]), parte = (G, T, n) => h(T, [[P1, P2, P3][n - 1](T.x, G), ...fatos(T.x, n, G, T.pa)].join(' '));
const V = T => X.V[T.vz], vz = (T, k) => gira(B.G, 'v' + k, T.vz === 'vo' && T.x && T.x.h === 'p' && (k === 'ra' || k === 'f') ? [V(T)[k][k === 'ra' ? 1 : 0]] : V(T)[k], B.G.me.age);

// frase de moldura: roda a lista inteira antes de repetir
const gira = (G, k, L, n) => { const s = S(G); return mistura(vida(G) + k, L)[(n == null ? (s && s.v.length ? ultima(s).u : 0) : n) % L.length]; };
const abre = NI.abre = (G, m, o = {}) => {
  const s = casa(G), z = vida(G) + G.year + m + (o.k ? o.k[1] : ''), T = { m, z, y: G.year, s: 0, l: [], op: [], w: o.w || EU(G), k: o.k || EU(G), x: { h: 'boi', n: hash(z) % 10, j: um(z + 'j', Object.keys(X.J)), q: hash(z + 'q') % 2, a: [] } }, v = o.v || ultima(s);
  if (m === 'o') { T.vz = voz(G, T.w); fala(T, 'c', vz(T, 'a')); T.op = opH(G, T); }
  else if (m === 'r') { T.vz = voz(G, T.w); T.b0 = v; T.x = muda(v, z, rn(z + 'jn') < 0.7 || v.h === 'p' ? 'j' : 'n', G); fala(T, 'k', gira(G, 'dn', X.DENOVO, G.me.age)); h(T, P1(T.x, G)); const c = pecas(T.x, G), a = pecas(v, G), n = T.x.c === 'n', t3 = v.h === 'p' || !n ? muda(v, z + '3', 'j', G) : null; T.t3 = t3 && t3.j !== T.x.j ? t3.j : 0; T.op = [['era', '☝️', n ? `É ${a.nn}!` : `Não era ${c.uj}! Era ${a.uj}!`, 'Você sabe de cor'], ['deixa', '😶', 'Deixar passar', 'Ficou até melhor']]; if (T.t3) T.op.push(['tres', '✨', `Hoje tem ${pecas({ h: v.h, j: T.t3 }, G).uj}!`, 'Quem manda é quem está de pijama']); }
  else if (m === 'c') { T.b0 = v; const velha = v.w[3] !== 'eu' || G.year - v.y > 4, erra = velha || rn(z + 'er') < 0.6; T.x = erra ? muda(v, z, !velha || rn(z + 'jq') < 0.55 ? 'j' : 0, G) : JSON.parse(JSON.stringify(v)); if (!erra) { delete T.x.c; delete T.x.x; } T.f0 = v.f; fala(T, 'a', gira(G, 'pd', bicho(T) ? X.PEDE_B : X.PEDE)); if (!bicho(T)) fala(T, 'k', gira(G, 'ct', s.o[T.k[0]] ? X.DENOVO : X.CONTA)); if (velha) fala(T, 'a', gira(G, 'lb', X.LEMBRA)); parte(G, T, 1);
    const p = velha && T.x.c !== 'q' && !s.pt && /[jnh]/.test(T.x.c || '') ? vivo(G, s.v[0].w[0]) : null; T.pt = p && p.id !== T.k[0] && p.age >= 16 && (moraJunto(p) || rn(z + 'visita') < 0.5) ? ref(p) : 0;
    if (T.pt) { s.pt = 1; const e = trocou(T, G); T.l.push(['a', fill(um(z + 'pt', X.PORTA), T.x, Object.assign(quem(T.pt, T.k), e), G)]); T.op = X.PORTA_OP.map((q, i) => ['pt:' + i, q[0], fill(q[1], T.x, e, G), q[2]]); } else { if (T.x.c === 'j' && !bicho(T) && T.k[0] === v.k[0] && v.k[0]) fala(T, 'k', um(z + 'cr', X.CORRIGE), trocou(T, G)); if (!pergunta(G, T, 1)) segue(G, T); } }
  else if (m === 'i') { fala(T, 'a', gira(G, 'pd', bicho(T) ? X.PEDE_B : X.PEDE)); if (!bicho(T)) fala(T, 'k', gira(G, 'ct', X.CONTA)); fala(T, 'a', um(z + 'ch', X.CHATO)); if (bicho(T)) fala(T, 'a', '*{k} virou de costas.*'); else fala(T, 'k', um(z + 'na', X.NAO)); T.op = opH(G, T).map(q => [q[0], q[1], q[2].replace('Era eu!', `Era uma vez… ${G.me.first}`), q[3]]); }
  else if (m === 'p') { T.x = JSON.parse(JSON.stringify(v)); T.uv = v.u; fala(T, 'a', um(z + 'co', X.CORR)); T.pa = (mistura(z + 'pa', (T.x.a || []).filter(q => QI[q[0]] && QI[q[0]][0] < 4 && fato(q, T.x, G) && q[3]))[0] || [])[0] || 0; parte(G, T, 1); const e = trocou(T, G); if (T.x.c && CAMPO[T.x.c] && T.x.c !== 'q' && T.x.c !== 'o') T.op = X.CORR_OP.map((q, i) => ['co:' + i, q[0], fill(q[1], T.x, Object.assign(quem(T.w, T.k), e), G), fill(q[2], T.x, quem(T.w, T.k), G)]); else segue(G, T); }
  else if (m === 'd') { const o1 = s.o[T.w[0]], b = T.b0 = o1 ? acha(s, o1[0]) : v; T.x = muda(b, z, '', G); T.x.f = o1 && !o1[1] ? '' : T.x.f; fala(T, 'a', gira(G, 'vo', X.VOLTA)); fala(T, 'v', X.VOLTA_P); h(T, P1(T.x, G)); suas(G, T); }
  s.t = T; return T;
};
const trocou = (T, G) => ({ novo: pecas(T.x, G)[CAMPO[T.x.c] || 'uj'], velho: T.x.x || '' });
// você, de volta, faz as perguntas que a criança fazia
const suas = (G, T) => { const ks = (T.x.a || []).filter(a => QI[a[0]] && QI[a[0]][0] < 4 && fato(a, T.x, G)).map(a => a[0]), nv = X.I.filter(q => q[0] < 4 && !ks.includes(q.id) && q[1] !== 'k' && cabe(q[1], T.x, G)); const L = [...new Set(mistura(T.z + 'ks', ks).slice(0, 2).concat(mistura(T.z + 'nv', nv).map(q => q.id)))].filter(id => !(T.ja || []).includes(id)).slice(0, 3); T.op = L.map(id => ['s:' + id, '💬', fill(QI[id][2], T.x, quem(T.w, T.k), G), '']); };
const meu = (G, T) => T.b0 && T.b0.w[3] === 'eu'; // quem conta de volta ouviu de você, ou ouviu da cama do lado
const eco = (G, T, L, a) => { if (a && a[3] && a[3] < G.year) T.l.push(['e', fill(um(T.z + 'ec' + a[0], L), T.x, Object.assign(quem(T.w, T.k), { ano: a[3] }), G)]); };
const fimC = (G, T) => { // o fim da cena de contar
  const s = casa(G); if (T.k[3] !== 'pet' && s.o[T.k[0]] == null && rn(T.z + 'dorme') < 0.16) { fala(T, 'a', um(T.z + 'dr', X.DORMIU)); T.op = X.DORMIU_OP.map((q, i) => ['dr:' + i, q[0], q[1], q[2]]); T.s = 5; return; }
  if (!bicho(T)) fala(T, 'k', gira(G, 'ea', X.EAI)); T.op = []; if (T.x.f && podeF(T.x.f, T.x, G)) T.op.push(['f:' + T.x.f, '🌙', fill(X.F[T.x.f][0], T.x, null, G), T.m === 'c' ? 'O fim de sempre' : '']); T.op.push(...opF(G, T, T.op.length ? 2 : 3)); if (T.m === 'c' && !T.x.f && !bicho(T)) T.op.push(['vd', '🤷', X.VERDADE[0], fill(X.VERDADE[1], T.x, quem(T.w, T.k), G)]); T.s = 5;
};
// anda para a próxima parte da história que não depende de escolha
const segue = (G, T) => {
  T.op = []; T.s++;
  if (T.m === 'c') { if (T.s === 1) { parte(G, T, 2); if (pergunta(G, T, 2)) return; T.s++; } if (T.s === 2) { parte(G, T, 3); if (pergunta(G, T, 3)) return; T.s++; } if (T.s === 3) fimC(G, T); return; }
  if (T.m === 'r') { parte(G, T, 2); parte(G, T, 3); fala(T, 'c', vz(T, 'x')); if (T.x.f && podeF(T.x.f, T.x, G)) { T.f0 = T.x.f; T.op = [['f:' + T.x.f, '🌙', fill(X.F[T.x.f][0], T.x, null, G), 'Os dois falaram junto'], ...opF(G, T, 2)]; if (T.w[2] === 'f' && G.me.g === 'f') T.op[0][3] = 'As duas falaram junto'; } else T.op = [['nd', '👀', 'Ficar de olho aberto até o fim', 'Desta vez vai']]; return; }
  if (T.m === 'p') { parte(G, T, 2); h(T, P3(T.x, G)); const a = T.pa && (T.x.a || []).find(q => q[0] === T.pa); if (a) { fala(T, 'k', QI[a[0]][2]); T.l.push(['c', fato(a, T.x, G)]); if (a[3] < T.y) eco(G, T, X.ECO, a); fala(T, 'k', QI[a[0]][3 + a[1]][1]); } if (T.x.nf) T.l.push(['a', fill(um(T.z + 'sf', X.SEMFIM), T.x, quem(T.w, T.k), G)]); h(T, PF(T.x, G)); T.op = X.CORR_Z.map((q, i) => ['cz:' + i, q[0], q[1], q[2]]); }
};
const NOVOV = (G, T, w, k, fim) => { const v = JSON.parse(JSON.stringify(T.x)); if (T.b0 && !v.c) marcaF(v, T.b0); return guarda(G, v, w, k, fim); };
const acaba = (G, T, r) => { T.op = []; T.fim = 1; T.res = r || ''; const s = casa(G); delete s.t; return T; };
const irmaos = G => B.npcs('irmao').filter(p => !p.away && p.age >= 2 && p.age <= 12 && G.me.age <= 10);

// ==== O QUE CADA ESCOLHA FAZ
const FEZ = {
  h: (G, T, a) => { T.x.h = a; if (a === 'p') casa(G).hp = T.p; const c = pecas(T.x, G); if (T.m === 'o') fala(T, 'k', c.kd === 'e' ? um(T.z + 'gr', ['Eu! Era eu!', 'Não. Era eu. Era uma vez eu.']) : um(T.z + 'gr', ['Não! {U}!', 'Princesa não. Era {u}!', '{U}. Eu quero {u}.', 'Troca. Agora é {u}.'])); if (T.m === 'o') fala(T, 'c', vz(T, 'ra')); parte(G, T, 1); if (T.m === 'o') { fala(T, 'c', vz(T, 'd')); T.op = opD(G, T); } else if (!pergunta(G, T, 1)) T.op = opD(G, T).map(q => [q[0], q[1], cap(fill(X.D[q[0].slice(2)][1], T.x, null, G)), 'O que {ele} queria'.replace('{ele}', c.ele)]); },
  d: (G, T, a) => { T.x.d = a; if (T.m === 'o') { fala(T, 'k', X.D[a][0]); fala(T, 'c', vz(T, 'rd')); } parte(G, T, 2); if (T.m === 'o') fala(T, 'c', vz(T, 'o')); T.op = opO(G, T); if (T.m === 'i') T.op.forEach(q => { q[2] = cap(fill('{ub}', { h: T.x.h, j: T.x.j, o: q[0].slice(2) }, null, G)); q[3] = 'No meio do caminho'; }); },
  o: (G, T, a) => { T.x.o = a; if (T.m === 'o') fala(T, 'k', X.O[a][3]); parte(G, T, 3); if (T.m === 'o') { fala(T, 'c', vz(T, 'x')); fala(T, 'c', vz(T, 'f')); T.op = opF(G, T, 3).concat([['dorme', ...X.DORME]]); T.s = 5; } else if (!pergunta(G, T, 3)) fimC(G, T); },
  f: (G, T, a) => {
    T.x.f = a; const s = casa(G);
    if (T.m === 'o' || T.m === 'r') { fala(T, 'k', T.m === 'o' ? 'Não acabou! ' + X.F[a][0] : X.F[a][0]); h(T, PF(T.x, G)); fala(T, 'c', vz(T, 'z')); }
    else if (T.m === 'd') { fala(T, 'v', X.F[a][0]); h(T, PF(T.x, G)); return voltaFim(G, T); }
    else { h(T, [PF(T.x, G), ...(a === T.f0 ? fatos(T.x, 4, G) : [])].join(' ')); if (!T.q4 && rn(T.z + 'q4') < 0.55) { T.q4 = 1; if (pergunta(G, T, 4)) return; } boaNoite(G, T); return; }
    if (T.m === 'r' && !mudou(T)) { s.o0 = G.year; B.stat('hap', 2); if (T.w[0]) B.bond(B.npc(T.w[0]), 2); return acaba(G, T); }
    const v = NOVOV(G, T, T.w, EU(G), 1); irmaos(G).forEach(p => { if (p.id !== T.w[0]) s.o[p.id] = [v.u, 1]; }); fimO(G, T, 1);
  },
  dorme: (G, T) => { T.x.f = ''; fala(T, 'c', vz(T, 's')); const s = casa(G), v = NOVOV(G, T, T.w, EU(G), 0); irmaos(G).forEach(p => { if (p.id !== T.w[0]) s.o[p.id] = [v.u, 0]; }); fimO(G, T, 0); },
  era: (G, T) => { const n = T.x.c === 'n'; T.x[T.x.c] = T.b0[T.x.c]; delete T.x.c; delete T.x.x; fala(T, 'k', n ? '{nn}! É {nn}!' : 'Era {uj}!'); fala(T, 'c', um(T.z + 'er', ['{Uj2}. Isso. Eu estava só testando.', 'Tem razão. {Uj2}.', 'Então por que você não conta? *Você contou essa parte.*']), { uj2: n ? pecas(T.x, G).nn : pecas(T.x, G).uj }); segue(G, T); },
  deixa: (G, T) => { fala(T, 'a', um(T.z + 'dx', ['Você percebeu, e não falou nada. Também podia ser assim.', 'Você abriu a boca para corrigir. Era melhor assim. Fechou.'])); segue(G, T); },
  tres: (G, T) => { const v = muda(T.b0, T.z + '3', 'j', G); T.x.n = T.b0.n; T.x.j = v.j; T.x.c = 'j'; T.x.x = v.x; fala(T, 'k', 'Hoje tem {uj}!'); fala(T, 'c', um(T.z + 'tr', ['Você acabou de falar que… Está bem. {Uj}.', '{Uj}. Pronto. Mais alguma alteração?'])); segue(G, T); },
  nd: (G, T) => { fala(T, 'a', um(T.z + 'nd', ['Você abriu o olho com os dedos. Aguentou mais uma frase inteira.', 'Você decidiu piscar um olho de cada vez. Na terceira vez, piscaram juntos.'])); fala(T, 'c', vz(T, 's')); if (mudou(T)) NOVOV(G, T, T.w, EU(G), 0); B.stat('hap', 2); if (T.w[0]) B.bond(B.npc(T.w[0]), 2); acaba(G, T); },
  q: (G, T, a) => { responde(G, T, +a); if (T.m === 'i') { if (T.s === 0 && !T.x.d) { T.op = opD(G, T).map(q => [q[0], q[1], cap(fill(X.D[q[0].slice(2)][1], T.x, null, G)), 'O que ' + pecas(T.x, G).ele + ' queria']); } else if (T.s === 5) boaNoite(G, T); else fimC(G, T); return; } if (T.s === 5) return boaNoite(G, T); segue(G, T); },
  pt: (G, T, a) => { const e = Object.assign(quem(T.pt, T.k), trocou(T, G)); if (a === '0') { const k = T.x.c; T.x[k] = T.b0[k]; if (k === 'h') T.x.n = T.b0.n; delete T.x.c; delete T.x.x; } T.l.push(['a', fill(um(T.z + 'pr', X.PORTA_R[+a]), T.x, e, G)]); const p = B.npc(T.pt[0]); if (p) B.bond(p, a === '0' ? 4 : 1); if (!pergunta(G, T, 1)) segue(G, T); },
  dr: (G, T, a) => { T.sn = 1; T.op = []; if (a === '0' && T.x.f) h(T, PF(T.x, G)); fala(T, 'a', X.DORMIU_R[+a]); boaNoite(G, T, 1); },
  vd: (G, T) => { fala(T, 'a', um(T.z + 'vd', X.SEIEU)); fala(T, 'k', um(T.z + 'es', X.EUSEI)); T.x.f = um(T.z + 'ff', Object.keys(X.F).filter(f => podeF(f, T.x, G) && !/^(volta|jantar)$/.test(f))); fala(T, 'k', X.F[T.x.f][0]); h(T, PF(T.x, G)); T.dela = 1; boaNoite(G, T); },
  co: (G, T, a) => { const e = trocou(T, G), i = a === '0' ? 0 : 1, q = a === '0' && rn(T.z + 'cq') < 0.5 ? 0 : 1, L = X.CORR_R[i]; T.l.push(['a', fill(i ? um(T.z + 'cr', L) : L[q], T.x, Object.assign(quem(T.w, T.k), e), G)]); if (!i && !q) { const s = casa(G), v = s.v.find(z => z.u === T.uv), k = T.x.c, b = s.v.find(z => z.u === T.x.b); if (v && b) { v[k] = b[k]; if (k === 'h') v.n = b.n; delete v.c; delete v.x; T.x = JSON.parse(JSON.stringify(v)); } } segue(G, T); },
  cz: (G, T, a) => { T.l.push(['a', fill(um(T.z + 'cz', X.CORR_F[+a]), T.x, quem(T.w, T.k), G)]); const s = casa(G), p = vivo(G, T.w[0]), k = vivo(G, T.k[0]); delete s.p; B.stat('hap', 4); if (p) B.bond(p, 4); if (k && a === '0') B.bond(k, 4); acaba(G, T); },
  s: (G, T, id) => { const q = QI[id]; T.ja = (T.ja || []).concat(id); fala(T, 'v', q[2]); const a = (T.x.a || []).find(z => z[0] === id); if (a) { T.l.push(['c', fato(a, T.x, G)]); eco(G, T, X.SABE, a); } else { fala(T, 'a', um(T.z + 'in' + id, meu(G, T) ? X.INVENTA : X.INVENTA_I)); const n = [id, hash(T.z + id) % 3, 0, G.year]; T.x.a = (T.x.a || []).concat([n]).slice(-6); T.l.push(['c', fato(n, T.x, G)]); } T.s++; if (T.s === 1) { h(T, P2(T.x, G)); h(T, P3(T.x, G)); suas(G, T); return; } if (T.x.f) { h(T, PF(T.x, G)); return voltaFim(G, T); } fala(T, 'a', um(T.z + 'vf', meu(G, T) ? X.VOLTA_FIM : X.VOLTA_FIM_I)); T.op = X.VOLTA_OP.map((o, i) => ['vo:' + i, o[0], o[1], o[2]]).concat(opF(G, T, 1)); },
  vo: (G, T, a) => { if (a === '0') { T.x.f = um(T.z + 'ff', Object.keys(X.F).filter(f => podeF(f, T.x, G) && !/^(volta|morreu|mae)$/.test(f))); T.dela = 1; fala(T, 'a', '*{T} respirou fundo.*'); h(T, PF(T.x, G)); } voltaFim(G, T); }
};
const mudou = T => T.b0 && ['h', 'n', 'j', 'd', 'o', 'f'].some(k => T.x[k] !== T.b0[k]);
const fimO = (G, T, ok) => { const s = casa(G), v = ultima(s), e = quem(T.w, T.k), p = vivo(G, T.w[0]); s.o0 = G.year; B.stat('hap', 4); if (p) B.bond(p, 5); if (T.m === 'o') { linhaD(fill(um(T.z + 'lg', X.LOG_O), v, Object.assign(e, { fim: fill(X.LOG_FIM[ok ? 0 : 1], v, { r: resumoF(v, G) }, G) }), G), 'good'); B.memory(fill('Ouviu pela primeira vez a história {dh}', v, null, G), '🌙'); } acaba(G, T); };
const boaNoite = (G, T, dormiu) => {
  const s = casa(G), novo = !s.v.length, k = vivo(G, T.k[0]), n = T.nq || 0; if (!dormiu) fala(T, bicho(T) ? 'a' : 'k', gira(G, 'bn', bicho(T) ? X.BICHO_Z : X.BOANOITE)); if (T.dela) T.x.fa = T.k[1];
  const v = NOVOV(G, T, EU(G), T.k, dormiu ? 0 : 1); B.limit('ni_c_' + (T.k[0] || 'v'), 1); if (B.limit('ni_bem', 2)) { B.stat('hap', 4); if (k) B.bond(k, 6); }
  const pq = T.ul ? fill(T.ul[0], v, quem(T.w, T.k), G) : ''; let L = X.LOG_C.filter(t => (/\{pq\}/.test(t) ? pq && !bicho(T) : /\{n\}/.test(t) ? n > 1 && !bicho(T) : /semana/.test(t) ? T.b0 && T.b0.k[1] === T.k[1] && !bicho(T) : v.c === 'j')); if (!L.length) L = ['🌙 Você contou para {k} a história {dh}.'];
  linhaD(fill(gira(G, 'lc', L), v, Object.assign(quem(T.w, T.k), { pq: `“${pq}”`, n: { 2: 'duas', 3: 'três', 4: 'quatro' }[n] || n }), G), 'good'); if (novo) B.memory(fill('Inventou a história {dh}', v, null, G), '🌙'); acaba(G, T);
};
const voltaFim = (G, T) => { T.l.push(['a', fill(gira(G, 'vz', X.VOLTA_Z), T.x, quem(T.w, T.k), G)]); const s = casa(G), p = vivo(G, T.w[0]); if (T.dela) T.x.fa = T.w[1]; if (!T.x.f && T.b0.f) T.x.f = ''; const v = NOVOV(G, T, T.w, EU(G), T.x.f ? 1 : 0); s.ld = G.year; B.stat('hap', 7); if (p) B.bond(p, 8); s.o[T.w[0]] = [v.u, v.f ? 1 : 0]; linhaD(fill(um(T.z + 'ld', X.LOG_D.filter((t, i) => i || T.l.some(l => l[0] === 'e'))), v, quem(T.w, T.k), G), 'good'); acaba(G, T); };
const escolhe = NI.escolhe = (G, T, ch) => { const i = ch.indexOf(':'), k = i < 0 ? ch : ch.slice(0, i), a = i < 0 ? '' : ch.slice(i + 1); T.nv = T.l.length; T.op = []; FEZ[k](G, T, a); return T; };
// sem tela (simulação, robô): a história se conta sozinha
const sozinha = NI.sozinha = (G, T) => { let n = 0; while (!T.fim && T.op.length && n++ < 14) escolhe(G, T, T.op[hash(T.z + 'auto' + n) % T.op.length][0]); return T; };

// ==== OS ANOS: quem ouviu de você conta para outra criança
const NO = G => !!(G.dead || G.prison || B.away()), luto = G => G.npcs.some(p => p && p.alive === false && p.deathYear === G.year && MIUDO.concat('mae', 'pai', 'avo', 'conjuge').includes(p.rel));
const pares = NI.pares = G => { // [quem conta, quem ouve]
  const s = S(G), L = []; if (!s) return L; const T0 = vivo(G, s.v[0].w[0]); for (const c of B.npcs(['neto', 'sobrinho', 'filho'])) { if (c.away || c.age < 2 || c.age > 9) continue; const p = c.rel === 'filho' ? (T0 && T0.id !== c.id ? T0 : null) : vivo(G, c.rel === 'neto' ? c.parentId : c.ofSib); if (p && p.age >= 17 && (c.rel === 'filho' || s.o[p.id]) && !s.o[c.id]) L.push([p, c]); } return L;
};
const corredor = (G, p, c) => { const s = S(G), o = s.o[p.id], b = o ? acha(s, o[0]) : s.v[0], z = vida(G) + 'cor' + p.id + c.id; let v = muda(b, z, '', G); if (rn(z + 'q') < 0.4 && v.c !== 'q' && (v.q || 0) < 4) v.q = (v.q || 0) + 1; if (v.f && !podeF(v.f, v, G)) v.f = 'deu'; if (!b.f || (o && !o[1])) { v.f = um(z + 'f', Object.keys(X.F).filter(f => podeF(f, v, G) && f !== 'volta')); v.fa = B.first(p); v.nf = 1; } else { delete v.nf; delete v.fa; } v.b = b.u; v = guarda(G, v, ref(p), ref(c), 1); return v; };
B.on('afterYear', G => {
  const s = S(G); if (s && s.t && s.t.y < G.year) delete s.t; // a que ficou pela metade não vira o ano, nem a primeira de todas, nem a de criança
  if (!s || !s.v.length || NO(G) || G.me.age < 14) return; if (s.p && G.year - (s.lc || 0) > 2) delete s.p;
  if (s.p && !s.sh) { const v = s.v.find(q => q.u === s.p); if (v && vivo(G, v.w[0]) && !luto(G)) avisa(G, s, v, 1); return; }
  if ((s.nc || 0) >= 4 || G.year - ultima(s).y < 2 || (s.lc && G.year - s.lc < 6) || rn(vida(G) + G.year + 'cor') > 0.5) return; if (luto(G)) return;
  const L = pares(G); if (!L.length) return; const [p, c] = um(vida(G) + G.year + 'par', L), v = corredor(G, p, c); s.lc = G.year; s.nc = (s.nc || 0) + 1; s.p = v.u;
  delete s.sh; avisa(G, s, v);
}, 67);
// a linha do corredor: disputa a vaga do ano; se não couber, entra direto no seguinte
const avisa = (G, s, v, ja) => { const fn = () => { s.sh = 1; linhaD(fill(um(vida(G) + v.u + 'lp', X.LOG_P), v, Object.assign(quem(v.w, v.k), { muda: diz(v, G) }), G), '', 1); }; if (ja) fn(); else B.cor({ k: 'ni_cor', p: 4, fn }); };

// ==== QUEM CONTINUA A FAMÍLIA
const filhos = G => Object.keys((S(G) || {}).o || {}).map(id => vivo(G, id)).filter(p => p && p.age >= 14).sort((a, b) => MIUDO.indexOf(a.rel) - MIUDO.indexOf(b.rel) || (b.bond || 0) - (a.bond || 0));
NI.derradeira = G => { // a última vez, depois de você: a mesma em qualquer tela
  const s = S(G); if (!s || !s.v.length) return null; if (s.v[s.v.length - 1].dr) return s.v[s.v.length - 1]; const z = vida(G) + 'fim', p = filhos(G)[0] || null, par = p ? null : B.npcs(['conjuge', 'filho', 'irmao', 'melhoramigo', 'neto', 'mae', 'pai'])[0], w = p || (par && !par.away && par.age >= 14 ? par : null); if (!w) return null;
  const o = s.o[w.id], b = o ? acha(s, o[0]) : ultima(s), L = B.npcs(['neto', 'filho', 'sobrinho']).filter(c => c.id !== w.id && c.age >= 2 && c.age <= 12 && !c.away), k = L.find(c => c.parentId === w.id) || L[0], v = muda(b, z, rn(z + 'c') < 0.6 ? 'j' : '', G); delete v.nf; delete v.fa; if (v.f && !podeF(v.f, v, G)) v.f = 'deu'; v.dr = 1; if (!v.f) { v.f = um(z + 'f', Object.keys(X.F).filter(f => podeF(f, v, G) && !/^(volta|morreu|mae)$/.test(f))); v.fa = B.first(w); v.nf = 1; v.c = 'z'; v.x = ''; }
  return guarda(G, v, ref(w), k ? ref(k) : ['', '', 'm', ''], 1);
};
const PASSA = { mae: 'avo', pai: 'avo', avo: 'bis', padrasto: 'avo', irmao: 'tio', filho: 'irmao', sobrinho: 'primo', enteado: 'irmao' };
B.on('newLife', (G, leg, old) => {
  if (!leg || !old || old === G) return; const g0 = B.G; try {
    B.G = old; const s0 = S(old); if (s0 && s0.v.length) NI.derradeira(old); B.G = g0; if (!s0 || !s0.v.length) return;
    const k0 = old.npcs.find(p => p.first === G.me.first && ['filho', 'neto', 'enteado', 'sobrinho', 'irmao'].includes(p.rel)), s = JSON.parse(JSON.stringify(s0)); if (!k0) return; for (const k of ['t', 'p', 'sh', 'lc', 'nc', 'pt', 'ld', 'o0']) delete s[k]; if (s.hp) delete s.hp.id;
    const neto = k0.rel === 'neto', vira = r => { if (!r || !r[1]) return r; if (r[3] === 'eu') return ['', r[1], r[2], neto ? 'avo' : old.me.g === 'f' ? 'mae' : 'pai']; if (r[0] === k0.id) return EU(G); const p = G.npcs.find(q => q.id === r[0]); return [r[0], r[1], r[2], p && p.rel ? p.rel : neto ? '' : PASSA[r[3]] || '']; };
    for (const v of s.v) { v.w = vira(v.w); v.k = vira(v.k); delete v.dr; } const eu = s.o[k0.id]; s.eu = eu || [ultima(s).u, 1]; delete s.o[k0.id]; for (const id in s.o) if (!G.npcs.some(p => p.id === id)) delete s.o[id]; s.he = 1; G.ni = s;
    if (G.me.age >= 5) linhaD(fill(um(vida(G) + 'lh', X.LOG_H.filter((t, i) => i || !neto)), ultima(s), { a: neto ? (old.me.g === 'f' ? 'sua avó' : 'seu avô') : old.me.g === 'f' ? 'sua mãe' : 'seu pai' }, G), '', 1);
  } catch (e) { B.G = g0; console.error('ni legado', e); }
}, 83);

// no velório, uma pessoa só fala dela (funeral.js pergunta a aventura.js; aqui a gente responde antes)
{ const A = B.sys.aventura; if (A && A.presente) { const p0 = A.presente; A.presente = function (p, G = B.G) { const s = S(G); if (s && s.v.length && p && p.rel !== 'pet' && p.age >= 12) { const f = filhos(G)[0]; if (f && f.id === p.id && rn(vida(G) + 'vela') < 0.7) return fill(um(vida(G) + 'vl', X.VELA), ultima(s), null, G); } return p0.apply(this, arguments); }; } }
// Do outro lado: um fato a mais para quem ouviu, contou ou ficou na porta
{ const L = B.sys.outrolado; if (L && L.fatos) { const f0 = L.fatos; L.fatos = function (G, solto) {
  const K = f0.apply(this, arguments); try { const s = S(G); if (!K || solto || !s || !s.v.length || !Array.isArray(K.P)) return K; const v0 = s.v[0], dh = pecas(v0, G).dh, a0 = v0.y - G.birthYear, minhas = s.v.filter(v => v.w[3] === 'eu'), idade = y => y - G.birthYear;
    for (const P of K.P) { if (rn(vida(G) + 'ol' + P.r + P.n) > 0.7) continue; let a = null, d = dh; if (/^(mae|pai|avo)$/.test(P.r)) a = !s.he && v0.w[3] === P.r && v0.w[1] === P.n && a0 <= 10 && (P.r === 'pai' ? voz(G, v0.w) === 'pa' : P.r === 'mae' || v0.f) ? a0 : null; else if (P.r === 'irmao') a = !s.he && a0 <= 10 && G.npcs.some(p => p.rel === 'irmao' && B.first(p) === P.n && s.o[p.id]) ? a0 : null; else if (P.r === 'par') { const v = minhas.find(q => idade(q.y) > P.m && idade(q.y) <= P.e && q.k[3] !== 'pet'); if (v) { a = idade(v.y); d = pecas(v, G).dh; } } else if (P.r === 'filho') { const v = minhas.find(q => q.k[1] === P.n && q.k[3] === 'filho'); if (v) { a = idade(v.y); d = pecas(v, G).dh; } } else if (P.r === 'cao') { const v = minhas.find(q => idade(q.y) > P.m && idade(q.y) <= P.e); if (v) a = idade(v.y); } if (a != null) P.f.ninar = [a, d]; }
  } catch (e) { console.error('ni ol', e); } return K; }; } }

// ==== O CONVITE: um por vida, no evento ou na descoberta
const convidou = G => !!((G.ni && G.ni.cv) || (G.evDone && G.evDone.ni_dormir != null) || (G.de && Array.isArray(G.de.l) && G.de.l.includes('ni')));
const temTela = () => !simula() && DOM && !!UI() && !!NI.vCena && !!UI().push;
B.ev({ id: 'ni_dormir', min: 5, max: 8, p: 0.08, icon: '🌙', dx: 'A história de dormir', title: 'Era uma vez', cond: G => !G.prison && !S(G) && !convidou(G) && !luto(G),
  setup: G => { const T = NI.abre(G, 'o', { w: conta(G), k: EU(G) }); const s = S(G); if (s && !s.v.length) delete G.ni; return { T, q: [0, 1, 2].map(i => T.op[i]) }; },
  text: (G, c) => `${cap(nomeR(c.T.w))} apagou a luz grande e sentou na sua cama. “${c.T.l[0][1].replace(/\*[^*]*\*\s*/g, '')}”`,
  choices: [0, 1, 2].map(i => ({ t: (G, c) => `“${i ? '' : 'Não! '}${c.q[i][2]}”`, fx: (G, c) => { const s = casa(G); s.t = c.T; escolhe(G, c.T, c.q[i][0]); if (temTela() && UI().cur === 'game') { setTimeout(() => { if (B.G === G && !G.dead) UI().open(NI.vCena); }, 400); return null; } sozinha(G, c.T); return null; } })).concat([{ t: 'Deixar ser de princesa', fx: (G, c) => { B.stat('hap', 1); const p = B.npc(c.T.w[0]); if (p) B.bond(p, 1); return 'A princesa se casou no fim. Você já imaginava. Dormiu no meio do casamento.'; } }]) });
const suaVez = G => { const L = criancas(G); return L[0] || null; };
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'ni', de: ['acts', 'ni_menu'], tela: /^(História de dormir|A história da família)$/, ja: G => convidou(G) && !!(S(G) && ultima(S(G)) && ultima(S(G)).w[3] === 'eu'), ok: G => (convidou(G) || NO(G) ? 0 : G.me.age <= 8 ? 1 : G.me.age >= 18 && suaVez(G) ? (S(G) ? 3 : 2) : 0),
  t: X.CONV.map(t => G => { const p = G.me.age >= 18 && suaVez(G); return p ? '🌙 ' + fill(t, { h: 'boi', j: 'chapeu' }, quem(EU(G), ref(p)), G) : ''; }).concat(X.CONV_K.map(t => G => { if (G.me.age > 8) return ''; const w = conta(G); return w[3] === 'ab' ? '' : '🌙 ' + fill(t, { h: 'boi', j: 'chapeu' }, quem(w, EU(G)), G); })) });
Object.assign(NI, { S, pecas, casa, ultima, acha, quem, nomeR, plateia, papelK, conta, filhos, simula, temTela, NO, EU, ref, tira, resumoF, criancas, vida, rn, um, hash, cap, QI, esc, linhaD, CAMPO, chama, vivo, HP });
})();
