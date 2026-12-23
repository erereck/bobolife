/* BoboLife — a vida salva: outra aba, outro aparelho e a nuvem (documentos privados por pessoa, quando a plataforma oferece)

   QUEM ESTÁ NA FRENTE. h = { aparelho: quantos envios dele esta versão da vida já contém }. Cada aparelho soma um ao seu número quando envia
   e junta os dos outros quando acompanha. O que ele conhece fica em
   bobolife.sg.v1 = { d: nome deste aparelho, h, s: 1 se há coisa por enviar, t: hora da última mudança, f: a que texto do save isto se refere, m: código do meta, mf: impressão do meta naquela hora,
                      o: id da primeira vida já guardada lá (E se?), x / xm: o jogador apagou a vida / tudo aqui, falta apagar lá }
     · o meu h cobre o de lá → o aparelho está na frente: envia
     · não cobre, e não tenho nada por enviar → a nuvem está na frente: acompanha sozinho só se a vida de lá continua a daqui; senão pergunta
     · não cobre, e tenho coisa por enviar → as duas andaram: pergunta
   Uma vida viva nunca dá lugar, em silêncio, a outra mais curta. A que sai fica de reserva (js/sys/seguro.js, que também faz as perguntas).
   ABAS. As abas dividem o mesmo save: antes de gravar, a aba confere se o que está lá é o que ela deixou. Se não for, ela para de gravar e pergunta.
   LIMITES DO BANCO. 256 KiB por documento, em bytes, sem transação: por isso o gzip e a leitura antes de cada envio.
   Documentos: bobolife { t, h, q: resumo, z: gzip (ou g: texto) } · bobometa { t, r, m } · boboorig { t, id, z } (a primeira vida de quem está vivendo o outro caminho) */
'use strict';
(function () {
const B = window.B;
const CL = B.cloud = { ready: false, state: 'off', last: 0, busy: false, pending: false };
const SAVE = 'bobolife.save.v1', META = 'bobolife.meta.v1', SG = 'bobolife.sg.v1', ESE = 'bobolife.ese.', ORIG = ESE + 'orig', TETO = 240e3;
const cod = () => Math.random().toString(36).slice(2, 8);
const cru = k => { try { return window.localStorage.getItem(k); } catch (e) { return undefined; } }; // undefined: não há armazenamento
const tira = k => { try { window.localStorage.removeItem(k); } catch (e) { /* sem armazenamento */ } };
const obj = s => { try { const g = JSON.parse(s); return g && g.me ? g : null; } catch (e) { return null; } };
const SE = () => (B.sys && B.sys.seguro) || null, inteiro = f => (B.quando ? B.quando(f) : f());
const emJogo = () => !!(B.G && B.ui && /^(game|death)$/.test(B.ui.cur));

// ======================================================================
// O QUE ESTÁ GUARDADO AQUI
// ======================================================================
let meu = cru(SAVE), meuM = cru(META), sgM = null, fim = false, apagou = false; // o que esta aba leu ou gravou por último · sg só na memória, quando o save também está
const cheio = () => B.semEspaco === 'cheio' || meu === undefined;
const texto = () => { if (!cheio()) return cru(SAVE); const v = B.store.get(SAVE, null); return v ? JSON.stringify(v) : null; };
// impressão digital barata do texto: um save escrito por outra versão do jogo, ou que não coube, não passa pelo que o sg descreve
const digital = s => { if (!s) return ''; let h = s.length; for (let i = 0, p = Math.max(1, s.length >> 11); i < s.length; i += p) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length.toString(36) + (h >>> 0).toString(36); };
const isO = v => !!v && typeof v === 'object' && !Array.isArray(v);
const sg = () => { const s = sgM || B.store.get(SG, null) || {}; if (!isO(s.h)) s.h = {}; return s; };
const marca = o => { const s = Object.assign(sg(), o); s.d = s.d || cod(); if (cheio()) sgM = s; else { sgM = null; B.store.set(SG, s); } return s; };
const cobre = (a, b) => Object.keys(b).every(k => (a[k] || 0) >= b[k]), nenhum = h => !Object.keys(h).length;
const une = (a, b) => { const r = Object.assign({}, a); for (const k of Object.keys(b)) r[k] = Math.max(r[k] || 0, b[k]); return r; };
CL.sg = sg;

const set0 = B.store.set, del0 = B.store.del;
B.store.set = function (k, v) {
  if (fim) return true; // tudo foi apagado em outra aba: esta só espera recarregar
  if (k === META && v === B.meta) outroMeta();
  const r = set0.call(this, k, v);
  if (k === SAVE) meu = cru(SAVE); else if (k === META) meuM = cru(META);
  return r;
};
B.store.del = function (k) {
  const r = del0.call(this, k);
  if (k === SAVE) meu = cru(SAVE);
  if (k === META) { apagou = true; meuM = cru(META); marca({ xm: 1 }); tira('bobolife.sg.copia'); }
  return r;
};
const origSave = B.save, origClear = B.clearSave, origMeta = B.saveMeta;
B.save = () => {
  if (!B.G) return origSave();
  if (outraAba(1)) return; // a outra aba andou com a vida: nada é gravado por cima dela até a pessoa escolher
  const antes = meu; origSave();
  if (cheio() || meu !== antes) { marca({ s: 1, t: Date.now(), f: cheio() ? null : digital(meu), x: 0 }); CL.schedule(); }
};
B.clearSave = () => { const s = texto(); if (s && SE() && !apagou) SE().saiu(s, cru(ORIG)); origClear(); marca({ s: 0, x: 1, f: null, t: Date.now() }); CL.schedule(); };
B.saveMeta = () => { const r = origMeta(); CL.schedule(); return r; };

// ---------- o resumo de uma vida, para comparar e para perguntar ----------
let ult = null;
const quem = g => {
  if (!g || !g.me) return null;
  const n = g.me.birth || {}, L = g.npcs || [], mae = L.find(p => p && p.rel === 'mae') || {}, b = (g.log || [])[(g.log || []).length - 1] || {}, nome = [g.me.first, g.me.last].filter(Boolean).join(' ');
  return { v: [g.birthYear, g.gen || 1, n.d, n.m, mae.id].join('.'), n: g.me.first, a: g.me.age || 0, y: g.year || 0, g: g.gen || 1, d: g.dead ? 1 : 0, p: g.zs && g.zs.par ? 1 : 0, k: nome + '|' + g.birthYear,
    l: ((g.dynasty && g.dynasty.lives) || []).slice(-8).map(x => x.name + '|' + x.born), i: [Math.round(g.money || 0), g.me.hap, g.me.hea, L.length, (g.moments || []).length, (b.items || []).length].join('.') };
};
CL.quem = quem;
const quemEsta = s => { if (!s) return null; const f = digital(s); if (!ult || ult.f !== f) ult = { f, q: quem(obj(s)) }; return ult.q; };

// aqui, la: resumos · o = { ja: este aparelho já falou com a conta, meu: conheço o último código de lá, desc: a de lá veio da minha, sujo: tenho coisa por enviar, leg: sem códigos, só a hora diz, ta, tl }
CL.decide = (aqui, la, o) => {
  if (!la) return aqui && (o.sujo || !o.ja) ? 'sobe' : 'nada'; // ja: a conta já teve esta vida e alguém a tirou de lá de propósito; ela volta no próximo ano jogado aqui
  if (!aqui) return 'troca';
  if (o.meu) return o.sujo ? 'sobe' : 'nada';
  const mesma = aqui.v === la.v, segue = mesma ? la.y > aqui.y || (la.y === aqui.y && !(aqui.d && !la.d && !la.p)) : la.l.includes(aqui.k);
  if (mesma && la.y === aqui.y && la.i === aqui.i && la.d === aqui.d && la.p === aqui.p) return o.sujo || o.leg ? 'sobe' : o.desc && !o.perto ? 'troca' : 'nada'; // só um detalhe: acompanha, mas dois aparelhos abertos não ficam se perseguindo
  let desc = o.desc && !o.sujo;
  if (o.leg) { desc = o.tl > o.ta + 60e3; if (!desc && (mesma ? la.y <= aqui.y : la.d)) return 'sobe'; } // a versão antiga enviava alguns segundos depois de salvar
  return desc && (segue || (aqui.d && (!mesma || la.p))) ? 'troca' : 'pergunta';
};

// ======================================================================
// OUTRA ABA
// ======================================================================
// devolve true se a vida guardada não é mais a que esta aba deixou
function outraAba(sujo) {
  const c = cru(SAVE); if (c === undefined || c === meu) return false;
  if (c === null && !sg().x) { meu = c; return false; } // os dados do navegador foram limpos por fora: a vida aberta volta a ser gravada
  if (!emJogo()) { meu = c; B.G = null; if (B.ui && B.ui.cur === 'title' && B.screens) B.screens.title(); return true; }
  chama({ de: 'aba', sujo: sujo || (fila && fila.sujo) }); return true;
}
function outroMeta() {
  const c = cru(META); if (c === undefined || c === meuM) return;
  if (c === null) { if (sg().xm) { fim = true; B.G = null; location.reload(); } return; }
  const limpo = JSON.stringify(B.meta) === meuM;
  meuM = c; try { junta(JSON.parse(c), true, limpo); } catch (e) { /* não é um meta */ }
}
if (typeof window.addEventListener === 'function') window.addEventListener('storage', e => { if (e.key === META || e.key === null) { const c = cru(META); outroMeta(); if (c && !fim) try { if (sobra(B.meta, JSON.parse(c))) B.saveMeta(); } catch (er) { /* não é um meta */ } } if (e.key === SAVE || e.key === null) outraAba(); });

// conquistas, cemitério e o que os pacotes guardam entre vidas: soma, e o daqui vale na dúvida
// limpo: nada mudou aqui desde a última vez que os dois foram iguais; então vale o de lá inteiro, até o que foi apagado (os ajustes são de cada aparelho).
// Fora disso, conquista, lápide e vida no álbum só crescem: se faltam lá, é porque uma aba da versão 12 (ou outro aparelho, no mesmo segundo) gravou por cima
const CRESCE = ['ach', 'cemetery', 'lives', 'cl'], cresce = m => CRESCE.reduce((r, k) => { if (m[k] !== undefined) r[k] = m[k]; return r; }, {});
const sobra = (a, b) => ['ach', 'cl'].some(k => isO(a[k]) && Object.keys(a[k]).some(x => !isO(b[k]) || !(x in b[k]))) || (a.cemetery || []).length > (b.cemetery || []).length;
// o álbum de todas as vidas (B.meta.cl): conta fica com a maior, lista junta sem repetir, objeto entra por dentro
const maior = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.max(a, b) : Array.isArray(a) && Array.isArray(b) ? a.concat(b.filter(x => !a.some(y => JSON.stringify(y) === JSON.stringify(x)))) : isO(a) && isO(b) ? Object.keys(b).reduce((r, k) => { r[k] = k in a ? maior(a[k], b[k]) : b[k]; return r; }, Object.assign({}, a)) : a === undefined ? b : a);
CL.lapide = l => [l.name, l.born, l.died, l.cause, l.kids || 0, l.gen || 1].join('|'); // o mesmo nome pode ter vivido os mesmos anos duas vezes
function junta(cm, aba, limpo) {
  const lm = B.meta; if (!isO(cm) || !lm) return;
  if (limpo) { const st = lm.settings, meus = cresce(lm), ap = lm.ap; for (const k of Object.keys(lm)) delete lm[k]; Object.assign(lm, cm); if (!aba) lm.settings = st; if (!cm.ap || cm.ap === ap) junta(meus); return; } // ap: o jogador apagou tudo lá, de propósito
  lm.ach = Object.assign({}, cm.ach || {}, lm.ach || {});
  const id = CL.lapide, L = (lm.cemetery || []).slice();
  let onde = L.length; // a lápide que falta entra ao lado das vizinhas dela: a lista é por ordem de quem jogou, não de calendário
  for (const l of (cm.cemetery || []).slice().reverse()) { const i = L.findIndex(x => id(x) === id(l)); if (i < 0) L.splice(onde, 0, l); else { onde = i; if (l.zs && !L[i].zs) L[i].zs = l.zs; } }
  lm.cemetery = L.slice(0, 60); lm.lives = Math.max(lm.lives || 0, cm.lives || 0);
  if (cm.challenges) lm.challenges = Object.assign({}, cm.challenges, lm.challenges || {}); lm.tut = lm.tut || cm.tut;
  if (aba && isO(cm.settings)) lm.settings = Object.assign(lm.settings || {}, cm.settings);
  // chaves de pacotes (vida do dia, recordes do fliperama...): mescla rasa
  for (const k of Object.keys(cm)) { if (['ach', 'cemetery', 'lives', 'challenges', 'tut', 'settings'].includes(k)) continue; if (lm[k] === undefined) lm[k] = cm[k]; else if (k === 'cl') lm.cl = maior(lm.cl, cm.cl); else if (isO(lm[k]) && isO(cm[k])) lm[k] = Object.assign({}, cm[k], lm[k]); }
  if (cm.cl && B.sys && B.sys.vidas && B.sys.vidas.dobra) B.sys.vidas.dobra(); // vida que já tinha virado figurinha não conta outra vez
}

// ======================================================================
// A NUVEM
// ======================================================================
const doc = n => CL.db.doc(CL.base + n);
const prazo = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('lento')), ms))]);
const pega = async n => { const s = await prazo(doc(n).get(), 10000); if (s && s.metadata && s.metadata.fromCache) throw new Error('lento'); return s; }; // cópia velha do navegador não serve para decidir
const bytes = s => { let n = s.length; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c > 2047) n += 2; else if (c > 127 || c === 34 || c === 92) n++; } return n; }; // como o banco conta, já com as aspas escapadas
// o iPhone só ganhou CompressionStream no iOS 16.4: até lá o gzip é feito aqui, no mesmo formato, e a vida vai e volta entre aparelho velho e novo (teste: node, zlib dos dois lados)
const crc = u => { let c = -1; for (let i = 0; i < u.length; i++) { c ^= u[i]; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xEDB88320 : 0); } return ~c; };
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const LX = i => (i < 8 || i > 27 ? 0 : (i >> 2) - 1), DX = i => (i < 4 ? 0 : (i >> 1) - 1);
const abreGz = (u, lim) => { // o gzip inteiro -> bytes
  let i = 10, bit = 0, n = 0, out = new Uint8Array(Math.max(1024, u.length * 6)); const f = u[3];
  if (u[0] !== 31 || u[1] !== 139) throw new Error('gzip');
  if (f & 4) i += 2 + u[i] + u[i + 1] * 256; if (f & 8) while (u[i++]); if (f & 16) while (u[i++]); if (f & 2) i += 2;
  const b = k => { let r = 0; for (let q = 0; q < k; q++) { if (i >= u.length) throw new Error('curto'); r |= ((u[i] >> bit) & 1) << q; if (++bit > 7) { bit = 0; i++; } } return r; };
  const arv = L => { const c = new Uint16Array(16), o = new Uint16Array(16), s = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let k = 1; k < 16; k++) o[k] = o[k - 1] + c[k - 1]; L.forEach((l, k) => { if (l) s[o[l]++] = k; }); return { c, s }; };
  const le = t => { let c = 0, p = 0, x = 0; for (let k = 1; k < 16; k++) { c |= b(1); const q = t.c[k]; if (c - q < p) return t.s[x + c - p]; x += q; p = (p + q) << 1; c <<= 1; } throw new Error('codigo'); };
  const cabe = k => { if (n + k > (lim || 1e9)) throw new Error('grande'); if (n + k > out.length) { const o = new Uint8Array(Math.max(n + k, out.length * 2)); o.set(out); out = o; } };
  for (let fim = 0; !fim;) {
    fim = b(1); const t = b(2); let A, D;
    if (!t) { if (bit) { bit = 0; i++; } const k = u[i] + u[i + 1] * 256; i += 4; if (i + k > u.length) throw new Error('curto'); cabe(k); out.set(u.subarray(i, i + k), n); n += k; i += k; continue; }
    if (t === 1) { A = arv(Array.from({ length: 288 }, (_, k) => (k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8))); D = arv(Array(30).fill(5)); }
    else if (t === 2) {
      const a = b(5) + 257, d = b(5) + 1, h = b(4) + 4, O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], C = Array(19).fill(0), L = []; for (let k = 0; k < h; k++) C[O[k]] = b(3); const T = arv(C);
      while (L.length < a + d) { const s = le(T); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; for (let k = s === 16 ? 3 + b(2) : s === 17 ? 3 + b(3) : 11 + b(7); k--;) L.push(v); } }
      A = arv(L.slice(0, a)); D = arv(L.slice(a));
    } else throw new Error('bloco');
    for (;;) { const s = le(A); if (s < 256) { cabe(1); out[n++] = s; } else if (s === 256) break; else { const k = LB[s - 257] + b(LX(s - 257)), q = le(D), d = DB[q] + b(DX(q)); if (d > n) throw new Error('longe'); cabe(k); for (let z = 0; z < k; z++, n++) out[n] = out[n - d]; } }
  }
  if (bit) i++; out = out.subarray(0, n); if ((u[i] | u[i + 1] << 8 | u[i + 2] << 16 | u[i + 3] << 24) !== crc(out)) throw new Error('soma'); return out;
};
const fazGz = u => { // bytes -> gzip, com a tabela fixa: sai uns 25% maior que o do navegador
  const N = u.length, o = [31, 139, 8, 0, 0, 0, 0, 0, 0, 3]; let ac = 0, nb = 0; const T = new Int32Array(32768).fill(-1), P = new Int32Array(N);
  const p = (v, k) => { ac |= v << nb; nb += k; while (nb > 7) { o.push(ac & 255); ac >>>= 8; nb -= 8; } }, h = (v, k) => { let r = 0; for (let q = 0; q < k; q++) r |= ((v >> q) & 1) << (k - 1 - q); p(r, k); };
  const S = s => (s < 144 ? h(48 + s, 8) : s < 256 ? h(256 + s, 9) : s < 280 ? h(s - 256, 7) : h(s - 88, 8)), H = i => ((u[i] << 10) ^ (u[i + 1] << 5) ^ u[i + 2]) & 32767;
  p(1, 1); p(1, 2);
  for (let i = 0; i < N;) {
    let m = 0, d = 0; if (i + 2 < N) for (let j = T[H(i)], q = 0; j >= 0 && i - j < 32768 && q < 24; j = P[j], q++) { let k = 0; while (k < 258 && i + k < N && u[j + k] === u[i + k]) k++; if (k > m) { m = k; d = i - j; } }
    const pula = m > 3 ? m : 1; if (m > 3) { let a = 28; while (LB[a] > m) a--; S(257 + a); p(m - LB[a], LX(a)); let c = 29; while (DB[c] > d) c--; h(c, 5); p(d - DB[c], DX(c)); } else S(u[i]);
    for (let k = 0; k < pula; k++, i++) if (i + 2 < N) { const x = H(i); P[i] = T[x]; T[x] = i; }
  }
  S(256); p(0, 7); for (const v of [crc(u), N]) for (let k = 0; k < 32; k += 8) o.push((v >>> k) & 255);
  return new Uint8Array(o);
};
const zip = async s => {
  const b = typeof CompressionStream === 'undefined' ? fazGz(new TextEncoder().encode(s)) : new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let r = ''; for (let i = 0; i < b.length; i += 8192) r += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(r);
};
const unzip = async (z, lim) => typeof DecompressionStream === 'undefined' ? new TextDecoder().decode(abreGz(Uint8Array.from(atob(z), c => c.charCodeAt(0)), lim)) : new Response(new Blob([Uint8Array.from(atob(z), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
CL.zip = zip; CL.unzip = unzip;
const embrulha = async s => {
  const z = await zip(s).catch(() => null); if (z && z.length < TETO) return { z };
  for (const n of [0, 44, 15, 4]) { // sem gzip: o diário encurta até caber
    const g = JSON.parse(s); if (n && g.log && g.log.length > n + 1) g.log = g.log.slice(0, 1).concat(g.log.slice(-n)); const t = JSON.stringify(g); if (bytes(t) < TETO) return { g: t };
  }
  throw new Error('grande');
};
const conteudo = d => (d.z ? unzip(d.z) : Promise.resolve(d.g || 'null'));
CL.conteudo = conteudo;
const le = s => { if (!s || !s.exists) return null; const d = s.data() || {}, q = d.q || quem(obj(d.g)); return q && Object.assign({ l: [] }, q, { doc: d, t: d.t || 0, leg: !isO(d.h), h: isO(d.h) ? d.h : { ['L' + d.t]: 1 } }); };

// lê a vida da nuvem e resolve o que der para resolver sozinho. Devolve 'sobe', 'nada' ou 'espera'
const olha = async s0 => {
  const la = le(s0 || await pega('bobolife')), S = sg(), s = texto(), aqui = quemEsta(s), conheco = !!la && cobre(S.h, la.h);
  CL.vista = Date.now();
  if (!aqui && S.x) { if (conheco) { await prazo(doc('bobolife').delete(), 15000); if (S.o) await prazo(doc('boboorig').delete(), 15000); marca({ o: null }); return 'nada'; } if (!la) return 'nada'; }
  const sujo = !!aqui && (!!S.s || (!cheio() && S.f !== digital(s))), leg = !!la && (la.leg || nenhum(S.h));
  const r = CL.decide(aqui, la, { ja: !nenhum(S.h), meu: conheco && (!aqui || !!S.s || !sujo || (aqui.v === la.v && la.y <= aqui.y)), sujo, desc: !!la && !nenhum(S.h) && cobre(la.h, S.h), perto: Date.now() - segui < 60e3, leg, ta: S.t || (aqui && (obj(s) || {}).savedAt) || 0, tl: la ? la.t : 0 });
  if (r === 'sobe' && leg && la.v !== aqui.v) { await new Promise(inteiro); if (SE() && !SE().reserva()) await SE().guarda(await conteudo(la.doc), null); } // a despedida que está na conta, e que este aparelho nunca viu, ainda pode ter família para seguir
  if (r === 'nada' || r === 'sobe') { if (la && !conheco) marca({ h: une(S.h, la.h) }); return r; }
  if (r === 'troca' && !emJogo()) {
    if (aqui && leg) { await new Promise(inteiro); if (SE()) await SE().guarda(s, cru(ORIG)); } // sem códigos não dá para jurar: fica uma reserva
    if (!await adota(la, s)) { if (texto()) chama({ de: 'nuvem', la }); return 'espera'; } // a pessoa abriu a vida enquanto a de lá descia
    if (B.ui && B.ui.cur === 'title' && B.screens) B.screens.title(); return sg().s ? 'sobe' : 'nada';
  }
  chama({ de: 'nuvem', la }); return 'espera';
};

// a vida da nuvem passa a ser a deste aparelho. s = o que estava guardado aqui
const adota = async (la, s) => {
  const G0 = B.G, g = obj(await conteudo(la.doc)); if (!g) throw new Error('ilegível');
  const velha = obj(s), mesma = velha && quem(velha).v === quem(g).v; let mudei = 0;
  if (mesma && velha.log && g.log && g.log.length > 1) { // a nuvem antiga cortava o diário em 45 anos: os que estão aqui voltam para o lugar
    const tem = new Set(g.log.map(b => b.age)), falta = velha.log.filter(b => !tem.has(b.age) && b.age < g.log[1].age);
    if (falta.length) { g.log = g.log.slice(0, 1).concat(falta, g.log.slice(1)); mudei = 1; }
  }
  const zs = g.zs || {}, vz = (velha && velha.zs) || {}, pr = zs.par ? await primeira(zs.id) : null;
  if (B.G !== G0 || texto() !== s || fim) return false; // daqui para baixo, tudo num fôlego só
  if (!zs.id || zs.id !== vz.id) for (const k of [0, 1, 2]) tira(ESE + k);
  if (!pr) tira(ORIG); else poePrimeira(zs.id, vz.id === zs.id && velha.dead && !vz.par ? `{"id":"${zs.id}","g":${s}}` : pr.p);
  const coube = B.store.set(SAVE, g);
  if (!coube) { B.semEspaco = 'cheio'; if (B.ui && B.ui.avisaEspaco) B.ui.avisaEspaco('cheio', ''); }
  marca({ h: une(sg().h, la.h), s: mudei, t: la.t || Date.now(), x: 0, o: pr && pr.o, f: cheio() ? null : digital(meu) }); return true;
};
// E se?: a primeira vida de quem está vivendo o outro caminho. o = id, se ela está na conta · p = o pacote, se foi preciso trazer
const temPrimeira = id => (cru(ORIG) || '').startsWith(`{"id":"${id}"`);
const poePrimeira = (id, p) => { if (temPrimeira(id)) return true; tira(ORIG); if (!p || !p.startsWith(`{"id":"${id}"`)) return false; try { window.localStorage.setItem(ORIG, p); } catch (e) { tira(ORIG); } return temPrimeira(id); };
const primeira = async id => {
  const s = await pega('boboorig').catch(() => null), d = s && s.exists ? s.data() : null; if (!d || d.id !== id) return { o: null, p: '' };
  return { o: id, p: temPrimeira(id) ? '' : await unzip(d.z).catch(() => '') };
};
CL.primeira = async () => { const G = B.G, id = G && G.zs && G.zs.par && G.zs.id; if (!id || !CL.ready) return false; const r = await primeira(id); if (B.G !== G) return false; if (r.o) marca({ o: r.o }); return poePrimeira(id, r.p); };

let falhouO = 0;
const envia = async () => {
  const s = texto(), g = obj(s); if (!g) return;
  const par = g.zs && g.zs.par, og = cru(ORIG);
  // a primeira vida sobe antes: a paralela vai ocupar o documento em que ela estava
  if (par && sg().o !== g.zs.id && og && og.startsWith(`{"id":"${g.zs.id}"`) && falhouO < 3) {
    try { const z = await zip(og); if (z && z.length < TETO) { await prazo(doc('boboorig').set({ t: Date.now(), id: g.zs.id, z }), 15000); marca({ o: g.zs.id }); } else falhouO = 3; } catch (e) { falhouO++; throw e; }
  }
  const corpo = await embrulha(s), S0 = marca({}), h = marca({ h: une(S0.h, { [S0.d]: (S0.h[S0.d] || 0) + 1 }) }).h; // o número fica aqui antes de ir: se a resposta se perder, o envio ainda é reconhecido
  await prazo(doc('bobolife').set(Object.assign({ t: Date.now(), h, q: quem(g) }, corpo)), 15000);
  if (texto() === s) marca({ s: 0, f: cheio() ? null : digital(s) }); else CL.pending = true;
  if (!par && sg().o) { await prazo(doc('boboorig').delete(), 15000); marca({ o: null }); }
};
let enviado = null, visto = false;
const liso = m => { const { settings, ...r } = m || {}, o = v => (isO(v) ? Object.keys(v).sort().reduce((a, k) => { a[k] = o(v[k]); return a; }, {}) : Array.isArray(v) ? v.map(o) : v); return JSON.stringify(o(r)); }; // ajustes são de cada aparelho, e a ordem das chaves não conta
const enviaMeta = async () => {
  if (sg().xm && !B.meta.ap) { B.meta.ap = cod(); origMeta(); } // marca o recomeço, para os outros aparelhos não devolverem o que foi apagado
  let m = JSON.stringify(B.meta), igual = false; if (visto && m === enviado) return;
  const S = sg(), s = await pega('bobometa'), d = s && s.exists ? s.data() || {} : null, r = d && (d.r || 'L' + d.t); let la = null;
  if (d && !S.xm && (r !== S.m || m !== d.m)) {
    const novo = r !== S.m, m0 = m;
    la = d.m || (d.z ? await unzip(d.z) : 'null'); let cm = null; try { cm = JSON.parse(la); } catch (e) { cm = null; }
    if (cm) { junta(novo ? cm : cresce(cm), false, novo && !!d.r && !!S.m && S.mf === digital(m)); if (novo || JSON.stringify(B.meta) !== m0) origMeta(); if (novo && B.ui && B.ui.cur === 'title' && B.screens && !(B.ui.modalOpen && B.ui.modalOpen())) B.screens.title(); }
    m = JSON.stringify(B.meta); igual = !!cm && liso(cm) === liso(B.meta);
  }
  if (igual || (d && r === S.m && m === d.m)) marca({ m: r, mf: digital(m) });
  else { const r2 = cod(); marca({ m: r2, mf: digital(m) }); await prazo(doc('bobometa').set(Object.assign({ t: Date.now(), r: r2 }, bytes(m) < TETO ? { m } : { z: await zip(m) })), 15000); }
  if (S.xm) { await prazo(doc('boboorig').delete(), 15000).catch(() => {}); marca({ xm: 0 }); }
  enviado = m; visto = true;
};

let timer = 0, tent = 0, desde = 0;
const push = async agora => {
  if (!CL.ready || fim) return;
  if (CL.busy) { CL.pending = true; return; }
  CL.busy = true; clearTimeout(timer); timer = desde = 0;
  try {
    const S = sg(); if ((agora || S.s || S.x || !(Date.now() - CL.vista < 60e3)) && await olha() === 'sobe') await envia(); // só o meta mudou: não precisa baixar a vida de novo
    await enviaMeta(); CL.state = 'on'; CL.last = Date.now(); tent = 0;
  } catch (e) {
    CL.state = e && e.message === 'lento' ? 'lento' : 'erro';
    if (tent < 6) timer = setTimeout(() => push(1), Math.min(120e3, 15e3 * 2 ** tent++)); // tenta de novo sozinho, cada vez com mais calma
  }
  CL.busy = false;
  if (CL.pending) { CL.pending = false; CL.schedule(3000); }
};
CL.push = CL.pull = () => push(1);
// quatro segundos depois da última mudança; quem joga sem parar envia a cada meio minuto
CL.schedule = ms => { if (!CL.ready || fim) return; clearTimeout(timer); const n = Date.now(); desde = desde || n; timer = setTimeout(push, n - desde > 30e3 ? 0 : ms > 0 ? ms : 4000); };

let voltas = 0;
const init = async () => {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') { if (++voltas < 20) setTimeout(init, 600); return; }
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    CL.db = db; CL.base = 'data/users/' + id + '/';
    CL.ready = true; CL.state = 'on';
    await push();
    // outro aparelho salvou com este aberto: fica sabendo na hora (quando a plataforma avisa; senão, ao voltar para a janela e antes de cada envio)
    const d = doc('bobolife'); if (d.onSnapshot) d.onSnapshot(s => {
      if (fim || (s.metadata && (s.metadata.fromCache || s.metadata.hasPendingWrites))) return;
      const la = le(s); if (la && cobre(sg().h, la.h)) return; if (CL.busy) { CL.pending = true; CL.vista = 0; return; }
      const de = quemEsta(texto()); if (la && (la.d || !de || de.v !== la.v)) visto = false; // a vida de lá acabou, ou já é outra: a lápide e o álbum mudaram junto
      olha(s).then(r => { if (r === 'sobe' || !visto) CL.schedule(); }).catch(() => {});
    }, () => {});
  } catch (e) { CL.state = 'erro'; }
};
setTimeout(() => init().then(() => { CL.viu = true; }), 0); // viu: já olhou a conta (js/core.js espera isto antes de deixar alguém nascer)
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  const volta = () => { if (typeof document !== 'undefined' && document.hidden) return; tenta(); if (Date.now() - (CL.vista || 0) > 15e3) { visto = false; push(1); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (timer) push(); } else volta(); }); // o celular vai para o bolso: envia já
  window.addEventListener('focus', volta); window.addEventListener('online', () => { tent = 0; push(1); });
}

// ======================================================================
// A PERGUNTA: espera a pessoa acabar o que está fazendo na tela
// ======================================================================
let fila = null, aberta = false, espia = 0, segui = 0;
const livre = () => !(typeof document !== 'undefined' && (document.hidden || (document.querySelector && document.querySelector('.mini.on,.zs-b')))) && !(B.ui.modalOpen && B.ui.modalOpen()) && !(emJogo() && (B.G._queue || []).length);
function chama(x) { fila = x; inteiro(tenta); }
function tenta() {
  if (!fila || aberta || !SE() || !B.ui || !B.ui.modal) return;
  if (!livre()) { clearTimeout(espia); if (!document.hidden) espia = setTimeout(tenta, 500); return; }
  const x = fila; fila = null; aberta = true;
  (x.de === 'aba' ? perguntaAba(x.sujo) : perguntaNuvem(x.la)).catch(e => { console.error('seguro', e); }).then(() => { aberta = false; if (fila) tenta(); });
}
const reabre = t => { const U = B.ui; if (U.close) U.close(); B.G = null; if (B.continua) B.continua(); if (t && U.toast) U.toast(t, '💾'); };
const perguntaAba = async sujo => {
  if (!emJogo()) return void outraAba();
  const c = cru(SAVE); if (c === meu) return;
  const G = B.G, la = quem(obj(c)), aqui = quem(G), s = JSON.stringify(Object.assign({}, G, { _queue: [], _deltas: {} })), mesma = la && la.v === aqui.v && la.y === aqui.y && la.d === aqui.d && la.p === aqui.p, quieto = mesma && (!sujo || la.i === aqui.i), limpo = !!la && !sujo && la.v === aqui.v && la.y > aqui.y && la.p === aqui.p;
  const r = quieto ? 'la' : await SE().pergunta('aba', aqui, la, { limpo }); if (B.G !== G) return;
  const c2 = cru(SAVE); // a outra pode ter andado mais enquanto a pergunta estava na tela
  if (r === 'la') { if (la && !quieto && !limpo) await SE().guarda(s, null, 1); meu = c2; if (c2) reabre(quieto ? 'A tela acompanhou a outra aba.' : ''); else { B.ui.close(); B.G = null; B.screens.title(); } return; }
  if (c2) await SE().guarda(c2, cru(ORIG), 1); meu = c2; B.save();
};
const perguntaNuvem = async la => {
  const s = texto(), aqui = quemEsta(s), jogo = emJogo(), G = B.G; if (aqui && cobre(sg().h, la.h)) return;
  if (!aqui) { await adota(la, s); if (!jogo && B.ui.cur === 'title') B.screens.title(); return; }
  const S = sg(), mesma = la.v === aqui.v && la.y === aqui.y && la.d === aqui.d && la.p === aqui.p, limpo = !S.s && !nenhum(S.h) && cobre(la.h, S.h) && la.v === aqui.v && la.y > aqui.y && la.p === aqui.p;
  const r = mesma && !S.s ? 'la' : await SE().pergunta('nuvem', aqui, la, { ta: S.t, tl: la.t, limpo }); if (B.G !== G) return;
  if (r === 'la') {
    const l2 = await pega('bobolife').then(le).catch(() => null); if (B.G !== G) return;
    if (l2 && cobre(l2.h, la.h) && ((l2.v === la.v && l2.y >= la.y) || l2.l.includes(la.k))) la = l2; // o outro aparelho seguiu com ela enquanto a pergunta estava na tela: uma resposta só basta
    const s2 = texto(); if (!(mesma && !sg().s) && !(limpo && s2 === s)) await SE().guarda(s2, cru(ORIG), 1);
    if (!await adota(la, s2)) return CL.schedule(500); segui = Date.now(); if (jogo) reabre(mesma ? 'A tela acompanhou o outro aparelho.' : ''); else if (B.ui.cur === 'title') B.screens.title();
  } else { await conteudo(la.doc).then(t => SE().guarda(t, null, 1)).catch(() => {}); marca({ h: une(sg().h, la.h), s: 1 }); }
  CL.schedule(500);
};

// uma cópia aberta pelo jogador (js/sys/seguro.js) entra no lugar da vida de agora, por escolha dele
CL.grava = (g, orig) => {
  for (const k of [0, 1, 2]) tira(ESE + k); if (orig) { try { window.localStorage.setItem(ORIG, orig); } catch (e) { tira(ORIG); } } else tira(ORIG);
  const ok = B.store.set(SAVE, g); if (!ok) B.semEspaco = 'cheio'; marca({ s: 1, x: 0, o: null, t: Date.now(), f: cheio() ? null : digital(meu) }); CL.schedule(500); return ok;
};
CL.texto = texto; CL.junta = junta;
CL.label = () => ({ on: '☁️ Salvo na sua conta (privado)', lento: '☁️ Nuvem lenta — salvando só neste aparelho', erro: '☁️ Nuvem indisponível — salvando só neste aparelho', off: '💾 Salvo só neste navegador' })[CL.state] || '💾 Salvo só neste navegador';
})();
