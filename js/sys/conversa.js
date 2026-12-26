/* BoboLife — Conversa de verdade (prefixo zc_, estado G.zc). Textos em conversa_txt.js e conversa_mem.js (carregar antes).
   Tocar em alguém e conversar: a pessoa abre a boca do jeito dela (gênio, mania, jeito de mandar mensagem, a vida inteira), você escolhe o que dizer entre
   coisas que estão acontecendo de verdade, ela responde e guarda. Uma conversa com efeito por pessoa por ano; depois, prosa fiada.
   Estado: G.zc = { v, p: { id: { y: ano da última conversa, t: 'assuntos', m: [[tipo, ano, dado, fase]] até 3, l: [ano, sua idade, canal, [[quem, texto]]], w: [cartas, ano, fase] } },
            u: falas já ouvidas (códigos), ev: { fato: ano }, sn: retrato do ano, ch: quem quer falar com você, k: [promessas cumpridas, quebradas, segredos guardados, vazados] }
   quem: 0 você, 1 a pessoa, 2 cena. */
'use strict';
(function () {
const B = window.B, UI = () => B.ui;
const Z = B.sys.conversa = B.sys.conversa || {};
if (!Z.T || !Z.PR || !B.sys.people) return;
const T = Z.T, P = B.sys.people;
const MAX = 3400, MEMS = 3, LONGE = 5;

// ---------- estado ----------
const st = G => { const z = G.zc = G.zc || { v: 1 }; z.p = z.p || {}; z.u = z.u || ''; z.ev = z.ev || {}; z.k = z.k || [0, 0, 0, 0]; return z; };
const reg = (G, id) => { const z = st(G); return z.p[id] = z.p[id] || { y: 0 }; };
const jaG = (G, k) => (',' + (st(G).g || '') + ',').includes(',' + k + ',');
const poeG = (G, k) => { const z = st(G); if (!jaG(G, k)) z.g = z.g ? z.g + ',' + k : k; };
const ler = (G, id) => (G.zc && G.zc.p && G.zc.p[id]) || { y: 0 };
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const cod = s => { const h = hash(s) % 4096; return A64[h >> 6] + A64[h & 63]; };
const lc = s => { s = String(s || ''); return /^[A-ZÀ-Ú]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); };
const cap = s => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
const PARES = ['conjuge', 'noivo', 'namorado'];
const NUNCA = ['pet'];
const FAM = ['mae', 'pai', 'avo', 'irmao', 'tio', 'primo', 'padr', 'filho', 'entea', 'neto', 'sobr', 'cunh', 'sogro', 'par'];

// ---------- quem é a pessoa ----------
const GR = { padrasto: 'padr', conjuge: 'par', noivo: 'par', namorado: 'par', amante: 'aman', enteado: 'entea', sobrinho: 'sobr', melhoramigo: 'amigo', conhecido: 'conh', cunhado: 'cunh', genro: 'cunh', excon: 'ex', rival: 'inimigo' };
const grupo = p => GR[p.rel] || (['mae', 'pai', 'avo', 'irmao', 'tio', 'primo', 'filho', 'neto', 'amigo', 'sogro', 'ex', 'colega', 'chefe', 'inimigo'].includes(p.rel) ? p.rel : 'conh');
const genio = p => { const gr = grupo(p), d = gr === 'pai' ? 'SSPRDSAM' : gr === 'mae' ? 'DARAMPSR' : gr === 'avo' ? 'DRPDMASR' : 'DSMPRADP'; return d[hash(p.id + 'g') % 8]; };
const JEITOS = ['audio', 'fig', 'picado', 'joinha', 'emoji', 'fig', 'picado', 'emoji'];
const jeito = p => { const gr = grupo(p); if (gr === 'mae') return 'audio'; if (gr === 'pai') return 'joinha'; if (gr === 'avo') return 'assina'; if (gr === 'irmao') return 'fig'; if (gr === 'ex') return 'vacuo'; return JEITOS[hash(p.id + 'z') % 8]; };
const JTXT = { audio: 'manda áudio', fig: 'responde com figurinha', picado: 'manda tudo picado', joinha: 'manda joinha', emoji: 'põe carinha em tudo', assina: 'assina as mensagens', vacuo: 'visualiza e não responde' };
const mania = p => Z.MANIA[hash(p.id + 'm') % Z.MANIA.length];
const bordao = p => Z.BORDAO[hash(p.id + 'b') % Z.BORDAO.length][p.age < 26 ? 0 : p.age < 62 ? 1 : 2];

// ---------- onde: mora junto, perto, longe ----------
const moraJunto = (G, p) => {
  if (G.prison || B.away() || p.away) return false;
  try {
    const gr = grupo(p), H = B.sys.home, pais = H && H.where && H.where(G) === 'pais';
    if (p.rel === 'conjuge') return !(p.cdOnde && p.cdOnde !== G.city);
    if (gr === 'mae' || gr === 'pai') return !!B.moraCom(p);
    if (gr === 'filho' || gr === 'entea') return p.age < 18 || (H && H.comFilho && H.comFilho(G) === p);
    if (gr === 'irmao') return !!pais && p.age < 22 && G.me.age < 22;
    if (gr === 'padr') return !!pais;
  } catch (e) {}
  return false;
};
const pertoDe = (G, p) => { try { return B.perto(p) && (!B.sys.home.perto || B.sys.home.perto(G, p)); } catch (e) { return !p.away; } };
// anos sem se ver de verdade: vale a última conversa, visita, viagem junto ou ano na mesma casa.
// Família da mesma cidade e gente da turma se encontra de qualquer jeito, então ninguém cobra sumiço
const semVer = (G, p, r) => {
  if (!r || !r.y || (G.am && Array.isArray(G.am.ids) && G.am.ids.includes(p.id))) return 0;
  if (['mae', 'pai', 'filho', 'neto', 'irmao', 'avo'].includes(grupo(p)) && (p.bond ?? 50) >= 35 && pertoDe(G, p)) return 0;
  let u = Math.max(r.y, r.v || 0);
  for (const c of (G.pc && Array.isArray(G.pc.c) ? G.pc.c : [])) if (c && c.y > u && Array.isArray(c.q) && c.q.some(q => q && q[0] === p.id)) u = c.y;
  return G.year - u;
};
const canalDe = (G, p) => {
  if (G.prison) return pertoDe(G, p) ? 'prisao' : 'zap0';
  if (B.away()) return 'marte';
  if (moraJunto(G, p)) return 'vivo';
  const a = G.me.age, cel = a >= 11 && p.age >= 11;
  if (!pertoDe(G, p)) return !cel || p.age >= 75 ? 'video' : 'zap';
  if (!cel || grupo(p) === 'chefe') return 'vivo';
  return hash(p.id + ':' + G.year) % 100 < (grupo(p) === 'ex' ? 55 : 30) ? 'zap' : 'vivo';
};
const porEscrito = ch => ch === 'zap' || ch === 'marte' || ch === 'zap0';

// ---------- o que está acontecendo com você ----------
const NW = G => { try { return B.netWorth(G); } catch (e) { return G.money || 0; } };
const jobKey = G => G.job ? (G.job.custom || G.job.id || 'x') : '';
// retrato do ano: descobre demissão, promoção, mudança, saída da prisão e separação comparando com o ano anterior
const olha = G => {
  const z = st(G), s = z.sn, par = B.partner(), n = [jobKey(G), G.job ? G.job.lvl || 0 : 0, G.city + '|' + G.country, G.prison ? 1 : 0, par ? par.id : 0, (G.flags && G.flags.fired) || 0];
  if (s && G.me.age >= 12) {
    const y = G.year, ev = z.ev;
    if (n[0] && n[0] !== s[0]) { ev.ej = y; delete ev.dm; }
    else if (n[0] && n[0] === s[0] && n[1] > s[1]) ev.po = y;
    if (!n[0] && s[0]) { if (n[5] > (s[5] || 0)) ev.dm = y; else if (G.flags && G.flags.retired) ev.ap = y; }
    if (n[2] !== s[2]) ev.md = y;
    if (!n[3] && s[3]) ev.pz = y;
    if (s[4] && s[4] !== n[4]) { const e = B.npc(s[4]); if (e && e.alive && ['ex', 'excon'].includes(e.rel)) { ev.fm = y; z.exn = e.id; } }
  }
  z.sn = n;
};
const DOR = ['cancer', 'parkinson', 'alzheimer', 'tuberculose', 'pneumonia', 'diabetes'];
const SENTE = ['mae', 'pai', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'melhoramigo', 'avo', 'pet', 'neto', 'enteado', 'amigo'];
const mom = (G, re, anos = 1) => { const L = G.moments || []; for (let i = L.length - 1; i >= 0 && L[i].year >= G.year - anos; i--) if (re.test(L[i].t)) return L[i]; return null; };
const meuNome = p => { const m = { mae: 'a minha mãe', pai: 'o meu pai', avo: B.gp(p, 'o meu avô', 'a minha avó'), irmao: B.gp(p, 'o meu irmão', 'a minha irmã'), filho: B.gp(p, 'o meu filho', 'a minha filha') }[p.rel]; return m || p.first; };
const fatos = (G, p) => {
  const z = st(G), y = G.year, a = G.me.age, f = {}, v = {}, ev = z.ev, par = B.partner(), novo = k => ev[k] != null && ev[k] >= y - 1;
  const job = G.job && B.jobTitle(); if (job && job !== '—') { v.job = lc(job); }
  if (job && novo('ej')) f.ej = 1; if (job && novo('po') && !f.ej) f.po = 1;
  if (!G.job && novo('dm')) f.dm = 1; if (novo('ap')) f.ap = 1; if (novo('md')) f.md = 1; if (novo('pz')) f.pz = 1;
  if (par) { v.par = par.first; const c = mom(G, /^Casou-se com /), n = mom(G, /^Ficou noiv/); if (c && par.rel === 'conjuge') f.cs = 1; else if (n && par.rel === 'noivo') f.nv = 1; else if (par.rel === 'namorado' && mom(G, /^Começou a namorar/)) f.nm = 1; }
  if (novo('fm') && !(par && f.nm)) { const e = B.npc(z.exn); if (e && e.id !== p.id) { f.fm = 1; v.ex = e.first; } }
  const bb = B.kids().filter(k => k.age <= 1).pop(); if (bb && bb.id !== p.id) { f.fl = 1; v.bebe = bb.first; v.abebe = B.gp(bb, 'o ', 'a ') + bb.first; }
  if (G.gv && G.gv.p && a >= 16) f.gv = 1;
  const d = (G.dis || []).find(x => DOR.includes(x.id) && (x.yrs || 0) <= 2); if (d && B.DISEASES[d.id]) { f.dc = 1; v.doenca = B.DISEASES[d.id].name; }
  const nw = NW(G), dv = Math.max(0, (G.debt || 0), (G.loan && G.loan.left) || 0, -(G.money || 0)); if (a >= 18 && dv > B.price(6000) && nw < B.price(60000)) { f.dv = 1; v.dv = B.fmt(Math.round(dv)); }
  if (a >= 22 && nw > B.price(3e6)) f.rc = 1; if ((G.fame || 0) >= 55) f.fa = 1;
  const mortos = G.npcs.filter(x => !x.alive && x.cause !== 'fugiu' && SENTE.includes(x.rel) && (x.deathYear || 0) >= y - 2 && x.id !== p.id).sort((m, n) => (n.deathYear || 0) - (m.deathYear || 0) || SENTE.indexOf(m.rel) - SENTE.indexOf(n.rel));
  if (mortos[0]) { const m = mortos[0]; f.lt = m.rel === 'pet' ? 2 : 1; f.ltJunto = FAM.includes(grupo(p)) && !['amigo', 'melhoramigo', 'noivo', 'namorado'].includes(m.rel) && !['sogro', 'cunh'].includes(grupo(p)); f.ltNovo = (m.deathYear || 0) >= y - 1; const n = meuNome(m); v.morto = n; v.emmorto = /^a /.test(n) ? 'n' + n : /^o /.test(n) ? 'n' + n : 'em ' + n; v.ele = B.gp(m, 'ele', 'ela'); v.dele = B.gp(m, 'dele', 'dela'); }
  if (a >= 11 && (G.me.hap < 32 || (G.dis || []).some(x => x.id === 'depressao'))) f.so = 1; else if (G.me.hap >= 88) f.fz = 1;
  if (a >= 68) f.vz = 1;
  const pet = G.npcs.find(x => x.alive && x.rel === 'pet'); if (pet) { f.pt = 1; v.pet = pet.first; }
  const cp = mom(G, /^Comprou /); if (cp && cp.t.length < 48 && a >= 16) { const c = cp.t.replace(/^Comprou (a sua primeira |o seu primeiro |sua |seu )?/, (m, q) => q ? (/sua/.test(q) ? 'uma ' : 'um ') : '').replace(/[.!].*$/, ''); if (/^(um|uma|dois|duas) /.test(c)) { f.cr = 1; v.coisa = c; v.dacoisa = 'd' + c; } }
  if (B.inSchool() && G.edu.stage !== 'creche' && a >= 7) { const g = Math.round(G.edu.grade || 0); if (['facul', 'pos'].includes(G.edu.stage)) f.fc = 1; else if (a < 20) { if (g >= 80) f.e1 = 1; else if (g < 48) f.e2 = 1; v.nota = String(Math.max(1, Math.round(g / 10))); } }
  if (G.news && G.news.t && G.news.year >= y - 1 && G.news.t.length < 105) { f.nt = 1; v.news = G.news.t.replace(/^[^\p{L}\d“"]+/u, '').replace(/[.]$/, '').replace(/[“”"]/g, '’'); }
  v.eu = G.me.first;
  const pp = mom(G, /^Primeira palavra:/, 999), ft = mom(G, /^Festa de 1 ano: tema /, 999);
  if (pp) v.pal = (pp.t.match(/[“"]([^”"]+)[”"]/) || [])[1]; if (ft) v.tema = ft.t.replace(/^Festa de 1 ano: tema /, '').replace(/[.!]$/, '');
  return { f, v };
};
const DESEMP = /^Desempregad/i, SEMJOB = /^(Desempregad|Estudante|Alun|Aposentad|Vestibuland|Criança)/i;

// ---------- contexto ----------
const ctx = (G, p, ch) => {
  const { f, v } = fatos(G, p), r = ler(G, p.id), gr = grupo(p), c = { G, p, a: G.me.age, pa: p.age, gr, ge: genio(p), ch: ch || canalDe(G, p), mora: moraJunto(G, p), bd: p.bond ?? 50, r, f, v };
  if (p.job && !SEMJOB.test(p.job)) v.pjob = lc(p.job);
  v.pa = String(p.age); if (gr === 'par' || gr === 'amigo') { const n = c.a - (typeof p.met === 'number' ? p.met : c.a); if (n >= 5) v.n = String(n); }
  v.anodela = String(G.year - p.age + Math.min(c.a, p.age - 3));
  v.vb = gr === 'filho' ? B.g('papai', 'mamãe') : gr === 'neto' ? B.g('vovô', 'vovó') : G.me.first;
  try { const i = B.sys.cidades && B.sys.cidades.info && B.sys.cidades.info(G.city); c.mar = !!(i && i.lt) || !!mom(G, /ver o mar/, 999); } catch (e) {}
  if (gr === 'mae' || gr === 'pai') { const o = G.npcs.find(x => x.rel === (gr === 'mae' ? 'pai' : 'mae')); if (o && !o.away) { c.outro = o; v.outro = gr === 'mae' ? 'o pai' : 'a mãe'; } }
  if (gr === 'avo') { const o = G.npcs.find(x => x.rel === 'avo' && x.id !== p.id && x.last === p.last); if (o) { c.outro = o; v.outro = B.gp(o, 'o vô', 'a vó'); } }
  c.longe = !c.mora && !pertoDe(G, p);
  return c;
};

// ---------- molde ----------
const COND = {
  cas: c => c.p.rel === 'conjuge', ncas: c => c.p.rel !== 'conjuge', ad: c => c.pa >= 18, men: c => c.pa < 18, f: c => c.p.g === 'f', m: c => c.p.g !== 'f', jad: c => c.a >= 18, jmen: c => c.a < 18,
  maeviva: c => c.G.npcs.some(x => x.rel === 'mae' && x.alive), longe: c => c.longe, junto: c => c.mora, peq: c => c.pa <= 8, sep: c => !c.mora, aqui: c => c.ch === 'vivo', tela: c => c.ch === 'video', fora: c => c.ch === 'vivo' && !c.mora, pote: c => c.ch === 'vivo' && !c.mora && FAM.includes(c.gr), carro: c => c.G.me.age >= 18 && (c.G.assets || []).some(a => a && a.kind === 'carro' && a.cat !== 'bike'), banho: c => c.gr === 'filho' && c.pa <= 5, viva: c => !porEscrito(c.ch), bicho: c => c.f.lt === 2, gente: c => c.f.lt === 1, real: c => !!c.v.job
};
const voce = c => { // como você chama a pessoa
  const p = c.p, n = p.first;
  return { mae: 'mãe', pai: 'pai', avo: B.gp(p, 'vô', 'vó'), tio: B.gp(p, 'tio ', 'tia ') + n, sogro: B.gp(p, 'seu ', 'dona ') + n, par: c.a >= 16 ? 'amor' : n }[c.gr] || n;
};
const apelido = G => { const d = G.dst && G.dst.n; return d && d.n && d.ok === 1 ? d.n : G.me.first; };
const chama = c => { // como ela te chama
  const g = B.g;
  if (c.gr === 'filho') return g('pai', 'mãe'); if (c.gr === 'neto') return g('vô', 'vó'); if (c.gr === 'sobr') return g('tio', 'tia');
  if (c.gr === 'mae' || c.gr === 'pai') return g('filho', 'filha'); if (c.gr === 'avo') return g('meu filho', 'minha filha'); if (c.gr === 'par') return c.a >= 16 ? 'amor' : c.G.me.first;
  if (c.gr === 'amigo' || c.gr === 'irmao') return apelido(c.G); return c.G.me.first;
};
const inicio = (s, i) => i === 0 || /(^#|[.!?…]\s|[“"(#>])$/.test(s.slice(Math.max(0, i - 2), i));
const X = (s, c, v2) => {
  const v = v2 ? Object.assign({}, c.v, v2) : c.v, f = c.p.g === 'f', eu = B.G.me.g === 'f';
  const eleg = (m, o, S, t) => inicio(S, o) ? cap(t) : t;
  let t = String(s).replace(/^\?\w+ /, '');
  for (let k = 0; k < 2; k++) t = t.replace(/\$([A-Za-zÀ-ú]+)/g, (m, w, o, S) => { const lo = w.charAt(0).toLowerCase() + w.slice(1); const x = v[lo]; if (x == null) return ''; return w !== lo ? cap(x) : eleg(m, o, S, x); });
  t = t.replace(/\b1 anos\b/g, '1 ano');
  t = t.replace(/\{([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => f ? b : a).replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (m, a, b) => eu ? b : a).replace(/<([^<>|]*)\|([^<>]*)>/g, (m, a, b) => f && eu ? b : a);
  t = t.replace(/%V/g, (m, o, S) => eleg(m, o, S, voce(c))).replace(/%E/g, (m, o, S) => eleg(m, o, S, chama(c))).replace(/%N/g, c.p.first)
    .replace(/%S/g, (m, o, S) => eleg(m, o, S, c.gr === 'avo' || c.gr === 'sogro' ? (f ? 'a senhora' : 'o senhor') : 'você'));
  return t.trim();
};
const faltaVar = (s, c, v2) => { const re = /\$([A-Za-zÀ-ú]+)/g; let m; while ((m = re.exec(s))) { const k = m[1].charAt(0).toLowerCase() + m[1].slice(1); if (c.v[k] == null && !(v2 && v2[k] != null)) return true; } return false; };

// ---------- escolher uma fala: nova, possível neste canal, com os dados que ela precisa ----------
const linhas = e => Array.isArray(e) ? e : [e];
const serve = (e, c, v2, solta) => {
  const L = linhas(e), q = /^\?(\w+) /.exec(L[0]);
  if (q && COND[q[1]] && !COND[q[1]](c)) return false;
  if (L.some(s => faltaVar(s, c, v2))) return false;
  const z = porEscrito(c.ch), viva = c.ch === 'vivo' || c.ch === 'prisao';
  if (z && !solta && L.some(s => /^#(?!z )/.test(s))) return false;
  if (!z && L.some(s => /^#z /.test(s))) return false;
  if (!viva && L.every(s => /^#p /.test(s))) return false;
  return true;
};
const chave = e => cod(linhas(e).join('|'));
const usada = (G, e) => { const u = st(G).u; return u.indexOf(chave(e) + '.'); };
const marca = (G, e) => { const z = st(G), k = chave(e) + '.'; z.u = z.u.split(k).join('') + k; if (z.u.length > 420) z.u = z.u.slice(z.u.length - 420); };
const sorteia = (arr, c, v2) => {
  let ok = (arr || []).filter(e => serve(e, c, v2)); if (!ok.length) ok = (arr || []).filter(e => serve(e, c, v2, true)); if (!ok.length) return null;
  const novas = ok.filter(e => usada(c.G, e) < 0);
  const e = novas.length ? B.pick(novas) : ok.sort((x, y) => usada(c.G, x) - usada(c.G, y))[0];
  marca(c.G, e); return e;
};
// gaveta de respostas: parentesco pesa mais, depois o gênio, depois qualquer um
const gaveta = (r, c, extra) => {
  if (!r) return null;
  const k = c.pa < 12 ? 'kid' : c.pa < 18 ? 'jov' : null, w = [];
  const poe = (n, x) => { const a = (r[n] || []).filter(e => serve(e, c)); if (a.length) { const nov = a.filter(e => usada(c.G, e) < 0).length; w.push({ k: n, w: x * (nov ? 1 : 0.08) }); } };
  if (extra && r[extra]) { const a = r[extra].filter(e => serve(e, c)); if (a.length && a.some(e => usada(c.G, e) < 0)) return sorteia(a, c); }
  if (k === 'kid') { if (!r.kid) return null; return sorteia(r.kid, c); }
  if (k === 'jov') { poe('jov', 5); if (['filho', 'neto', 'irmao', 'amigo', 'par'].includes(c.gr)) poe(c.gr, 1.4); if (!w.length || w.every(x => x.w < 1)) { poe(c.ge, 0.6); poe('_', 0.8); } }
  else { poe(c.gr === 'cunh' || c.gr === 'primo' ? 'amigo' : c.gr, 3.2); poe(c.ge, 2.2); poe('_', 1.3); }
  if (!w.length) return sorteia(r._ || r[Object.keys(r)[0]], c);
  return sorteia(r[B.pickW(w).k], c);
};

// ---------- memórias ----------
const mem = (c, tipo) => (c.r.m || []).find(m => m[0] === tipo);
const PESO = m => /^pr:/.test(m[0]) ? 9 : m[0] === 'mt:co' ? 8 : /^(am|qc|sh|ep)/.test(m[0]) ? 7 : /^(iv|qk|mt)/.test(m[0]) ? 6 : /^(sg|fd|et)/.test(m[0]) ? 5 : 4;
const guarda = (c, tipo, dado) => {
  const r = reg(c.G, c.p.id); r.m = r.m || [];
  if (r.m.some(m => m[0] === tipo)) return false;
  r.m.push(dado == null ? [tipo, c.G.year] : [tipo, c.G.year, dado]);
  while (r.m.length > MEMS) { const w = r.m.map((m, i) => ({ i, p: PESO(m) + i * 0.1 })).sort((x, y) => x.p - y.p)[0]; r.m.splice(w.i, 1); }
  c.r = r; return r.m.some(m => m[0] === tipo);
};
const tira = (c, m) => { const r = reg(c.G, c.p.id); r.m = (r.m || []).filter(x => x !== m && !(x[0] === m[0] && x[1] === m[1])); if (!r.m.length) delete r.m; c.r = r; };

// ---------- a conversa ----------
const SS = new Map(); // conversas abertas nesta sessão (não vai para o save)
const di = (S, quem, e, v2, tudo) => { // empilha uma fala (ou várias) já no molde
  if (e == null) return;
  const c = S.c, viva = c.ch === 'vivo' || c.ch === 'prisao'; let L = linhas(e); if (!tudo && quem === 1 && porEscrito(c.ch) && L.some(s => !/^#/.test(s))) L = L.filter(s => !/^#(?!z )/.test(s));
  for (const s0 of L) {
    let s = s0.replace(/^\?\w+ /, ''), w = quem;
    if (/^#p /.test(s)) { if (!viva) continue; s = s.slice(3); w = 2; } else if (/^#z /.test(s)) { s = s.slice(3); w = 2; } else if (s[0] === '#') { s = s.slice(1); w = 2; } else if (s[0] === '>') { s = s.slice(1); w = 0; }
    const t = X(s, c, v2); if (t) S.L.push([w, t]);
  }
};
// o jeito de escrever de cada um, só por mensagem
const DUR = c => { const s = 70 + hash(c.p.id + c.G.year) % 110 + Math.max(0, c.pa - 40) * 4; return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fala = (S, e, grave, v2) => {
  const c = S.c, i0 = S.L.length; di(S, 1, e, v2);
  if (!porEscrito(c.ch)) {
    if (!S.bord && c.pa >= 14 && !grave && S.L[i0] && S.L[i0][0] === 1 && S.L[i0][1].length > 24 && B.chance(0.12)) { S.bord = 1; S.L[i0][1] = bordao(c.p) + ' ' + S.L[i0][1]; }
    return;
  }
  const meus = S.L.slice(i0).filter(x => x[0] === 1); if (!meus.length) return;
  const j = c.ch === 'zap0' ? (jeito(c.p) === 'assina' ? 'assina' : '') : c.pa < 18 ? 'jov' : jeito(c.p), ult = meus[meus.length - 1], todo = meus.map(x => x[1]).join(' ');
  if (j === 'audio' && !S.audio && todo.length > 34 && B.chance(0.6)) { S.audio = 1; const o = S.L.slice(0, i0).concat(S.L.slice(i0).filter(x => x[0] !== 1)); S.L = o; S.L.push([1, '@a' + DUR(c) + '|' + todo]); }
  else if (j === 'fig' && !grave && !S.fig && B.chance(0.55)) { S.fig = 1; const f = Z.FIG[hash(c.p.id + c.G.year) % Z.FIG.length]; S.L.push([1, '@s' + f[0] + '|' + f[1]]); }
  else if (j === 'assina' && !S.ass) { S.ass = 1; ult[1] += ` Assinado: ${B.gp(c.p, 'vô', 'vó')} ${c.p.first}.`; }
  else if (j === 'joinha' && !grave && !S.joia && B.chance(0.6)) { S.joia = 1; S.L.push([1, '👍']); }
  else if (j === 'emoji' && !grave && B.chance(0.5)) ult[1] += ' ' + B.pick(Z.EMO[c.gr] || Z.EMO._);
  else if (j === 'picado' && meus.length === 1 && /[.!?] /.test(ult[1]) && ult[1].length < 150) { const partes = ult[1].replace(/([.!?…]) +/g, '$1\n').split('\n'); if (partes.length > 1 && partes.length < 6) { S.L.splice(S.L.indexOf(ult), 1, ...partes.map(x => [1, x.trim()])); } }
  else if (j === 'jov') for (const m of meus) m[1] = (m[1].charAt(0).toLowerCase() + m[1].slice(1)).replace(/\.$/, '') + (!grave && B.chance(0.2) ? ' ' + B.pick(Z.EMO.jov) : '');
};
const OP = (i, t, fn, s) => ({ i, t, s, fn });

// ---------- efeitos ----------
const val = x => Array.isArray(x) ? B.rand(x[0], x[1]) : x || 0;
const fx = (S, e) => {
  const c = S.c, p = c.p; if (!e) return;
  let b = val(e.b); if (b > 0 && B.trait && B.trait('carismatico')) b = Math.round(b * 1.2);
  if (b) { const a0 = p.bond ?? 50; B.bond(p, b); S.d += (p.bond ?? 50) - a0; S.ult = b; }
  if (e.h) B.stat('hap', e.h); if (e.k) B.stat('karma', e.k);
  if (e.hea) p.hea = B.clamp((p.hea ?? 60) + e.hea);
  if (e.minha) B.stat('hea', e.minha);
  if (e.perf && c.G.job && c.G.job.perf != null) c.G.job.perf = B.clamp(c.G.job.perf + e.perf);
  if (e.mt && guarda(c, 'mt:' + e.mt)) S.lembra = 'Vai se lembrar disso';
  if (e.g && guarda(c, e.g[0], e.g[1])) S.lembra = 'Guardou isso';
  if (e.m && !e.g) B.memory(X(e.m, c), '💬', p.id);
};
const abreAno = S => { // a primeira escolha é a que conta
  if (S.vale) return; S.vale = 1;
  const c = S.c, r = reg(c.G, c.p.id); r.y = c.G.year; B.limit('talk_' + c.p.id, 3); if (st(c.G).ch === c.p.id) delete st(c.G).ch;
};
const passo = (S, minha, fn) => ({ fn: () => UI().act(() => { if (S.fim || S.G !== B.G) return null; abreAno(S); S.n = (S.n || 0) + 1; if (minha) di(S, 0, minha); S.ops = []; fn(); arquiva(S); return null; }) });
// resposta padrão para um bloco de opções [texto, efeito, dica]
const bloco = (S, ops, o = {}) => ops.filter(Boolean).map(([t, e, s]) => {
  const x = X(t, S.c, o.v), mudo = /^\(/.test(t);
  return Object.assign({ i: o.i || (mudo ? '🤍' : '💬'), t: x.replace(/^\(|\)$/g, ''), s: s === 'mentira' ? 'Mentira' : s === 'promessa' ? 'Pedir uma promessa' : s === 'manter' ? 'Manter a versão' : s || null },
    passo(S, mudo ? '#' + (e.eu || 'Você não disse nada. Ficou.') : x, () => {
      const r = e.pool ? o.pool() : sorteia(e.r, S.c, o.v); fala(S, r, o.g, o.v); fx(S, e); if (e.fv) guarda(S.c, 'fv:' + e.fv, S.c.pa); if (e.px && guarda(S.c, 'px:med')) S.lembra = 'Prometeu ir ao médico';
      if (o.depois) o.depois(e, s); segue(S);
    }));
});

// ---------- assuntos: o que dá para dizer hoje ----------
const novoT = (c, id) => !(c.r.t || '').split(',').includes(id);
const podeOuvir = (c, id) => { const r = T[id].r; return c.pa >= 12 || !!r.kid; };
const PAIS = ['mae', 'pai'];
const assuntos = c => {
  const { f, v, gr, a, pa, bd, G, p } = c, out = [], fam = FAM.includes(gr), kid = pa < 12, jov = pa >= 12 && pa < 18, amigo = gr === 'amigo';
  const poe = (id, via, w, o) => { if (w > 0 && T[id] && podeOuvir(c, id) && !(T[id].fixo && !novoT(c, id))) out.push(Object.assign({ id, via, w: w * (novoT(c, id) ? 1 : 0.12) * B.randf(0.75, 1.25) }, o)); };
  const intimo = fam || amigo || gr === 'aman', aberto = intimo || ['ex', 'conh', 'colega'].includes(gr);
  if (Z.mais) Z.mais(c, poe); // assunto que outro pacote traz (sono.js: contar um sonho)
  if (c.ch === 'prisao' || c.ch === 'zap0') { if (a >= 12) { poe('z1', 'eu', pa >= 5 ? 6 : 0); poe('z2', 'ela', 6); poe('z3', 'nos', 6); } if (!kid) poe('bm', 'leve', 5); if (intimo) { poe('am', 'nos', a >= 18 || (fam && gr !== 'par') ? 3 : 0); poe('lt', 'eu', f.lt === 1 ? 5 : 0); if (!kid) poe('w3', 'nos', 3); } return out; }
  if (c.ch === 'marte') { poe('m1', 'eu', 7); poe('m2', 'nos', 7); if (!kid) poe('bm', 'ela', 5); poe('sn', 'leve', 2); return out; }
  if (gr === 'inimigo') { if (a >= 12 && pa >= 12) { poe('i1', 'nos', 6); poe('i2', 'eu', 6); poe('fg', 'leve', 4); } else poe('br', 'nos', 6); return out; }
  if (gr === 'chefe') { poe('c1', 'leve', 5); if (G.job) poe('c2', 'nos', 6); poe('nt', 'leve', f.nt ? 4 : 0); poe('gv', 'eu', f.gv ? 7 : 0); poe('nm', 'eu', f.nm ? 3 : 0); poe('bm', 'ela', 4); return out; }
  // você criança
  if (a < 12) {
    poe('q1', 'eu', a <= 9 ? 6 : 2); if (!kid) { poe('pd', 'nos', PAIS.concat('avo', 'irmao').includes(gr) && !f.pt ? 5 : 0); poe('hs', 'nos', a <= 9 && fam ? 6 : 0); poe('ml', 'ela', a <= 10 && PAIS.concat('avo', 'irmao').includes(gr) ? 5 : 0); } else { poe('g1', 'nos', 6); }
    poe('g2', 'leve', 5); poe('am', 'nos', bd >= 45 && fam ? 5 : 0); if (a >= 7) { poe('e1', 'eu', f.e1 ? 6 : 0); poe('e2', 'eu', f.e2 && !kid ? 7 : 0); } poe('lt', 'eu', f.lt ? 6 : 0); poe('pt', 'leve', f.pt ? 4 : 0); poe('sn', 'leve', 4);
    if (a >= 9 && !kid) { poe('bm', 'ela', 4); poe('in', 'ela', PAIS.concat('avo').includes(gr) ? 5 : 0); }
    return out;
  }
  // sobre você
  if (aberto) {
    const o = { ej: 8, po: 7, dm: 10, ap: 8, dv: 6, rc: 2, dc: 11, cs: 8, nv: 9, nm: 7, fm: 9, fl: 9, gv: 9, lt: 8, md: 5, fa: 3, pz: 10, so: 9, fz: 1.4, vz: 2.6, pt: 2, cr: 6, e1: 4, e2: 6, fc: 4 };
    for (const k in o) if (f[k]) { if (gr === 'par' && ['cs', 'nv', 'nm', 'gv', 'fm'].includes(k)) continue; if (!intimo && ['dv', 'so', 'rc', 'pz', 'lt', 'vz'].includes(k) && gr !== 'ex') continue; poe(k, 'eu', o[k]); }
  }
  if (aberto && a >= 18) { poe('v1', 'eu', 2.4); poe('v3', 'eu', 1.4); poe('v4', 'eu', 1.4); if (!kid) poe('v2', 'eu', a >= 25 && gr !== 'colega' ? 1.8 : 0); }
  // sobre ela
  if (!kid) { poe('bm', 'ela', 4); }
  if (v.pjob && pa >= 18 && gr !== 'colega') poe('tb', 'ela', 3.5);
  if (DESEMP.test(p.job || '') && pa < 62 && a >= 16) poe('ds', 'ela', 7);
  if (pa >= 52 && a >= 16 && gr !== 'ex') poe('sd', 'ela', mem(c, 'px:med') ? 0 : 2.6 + ((p.hea ?? 70) < 45 ? 3 : 0));
  if (c.outro && !c.outro.alive && a >= 14 && (c.outro.deathYear || 0) >= G.year - 7) poe('vi', 'ela', 7);
  if (gr === 'filho' && p.kd && p.kd.facul && G.year >= p.kd.facul.y0 && !p.kd.formou && G.year < (p.kd.facul.y1 || 9999)) { v.curso = lc(cursoDe(p)); if (v.curso) poe('kf', 'ela', 7); }
  if (['mae', 'pai', 'avo', 'tio'].includes(gr) || (gr === 'irmao' && pa - a >= 5)) poe('in', 'ela', 4);
  if (pa - a >= 18 && pa >= 40) poe('ti', 'ela', 3);
  if (c.outro) poe('cv', 'ela', c.outro.alive || a >= 25 ? 3 : 0);
  if (pa >= 58 && a >= 25) poe('ar', 'ela', 3);
  if (gr !== 'ex' && a >= 14) { poe('w1', 'ela', 2.6); poe('w2', 'leve', 1.8); }
  if (['mae', 'pai', 'avo', 'tio', 'sogro'].includes(gr) && a >= 14) poe('w4', 'ela', 2.4);
  if (jov && a >= 25) { poe('t1', 'ela', 8); poe('t2', 'nos', 5); poe('t3', 'nos', 5); }
  if (kid && a >= 14) { poe('k1', 'ela', 6); poe('k2', 'nos', 4); poe('k3', 'nos', mem(c, 'qk') || pa < 4 ? 0 : 5); poe('k4', 'leve', fam ? 3 : 0); }
  if (gr === 'sogro' && v.par) poe('s2', 'ela', 6);
  if (gr === 'colega') { poe('c1', 'nos', 7); }
  if (gr === 'ex') { poe('x1', 'nos', 5); poe('x2', 'leve', 5); poe('x3', 'nos', G.me.age >= 25 ? 4 : 0); }
  // entre vocês
  if (intimo && gr !== 'sogro' && gr !== 'cunh' && bd >= 45 && (a >= 18 || (fam && gr !== 'par'))) poe('am', 'nos', gr === 'pai' || c.ge === 'S' ? 4 : 3);
  if (v.n) poe('lb', 'nos', 3);
  if ((intimo || gr === 'ex') && a >= 16) { poe('w3', 'nos', bd >= 40 && !kid ? 2.2 : 0); poe('w5', 'nos', pa >= 4 ? 2.4 : 0); poe('w6', 'nos', kid ? 0 : 1.9); }
  if (PAIS.concat('avo').includes(gr)) poe('or', 'nos', 3);
  if (gr === 'filho' && pa >= 25 && a >= 45) poe('bp', 'nos', 4);
  if (gr === 'par') { poe('gs', 'nos', 3); if (p.rel === 'conjuge') poe('cz', 'nos', 2); if (c.mora) poe('jt', 'leve', 4); }
  if (!kid && intimo && a >= 14 && !mem(c, 'et')) { const e = Z.ET.map((x, i) => i).filter(i => pa >= Z.ET[i][2] && pa < 80); if (e.length) { const i = e[hash(p.id + G.year) % e.length]; poe('el', 'leve', 2.2, { dado: i, v2: { et: Z.ET[i][0] } }); } }
  poe('nt', 'leve', f.nt && !kid ? 3 : 0); poe('sn', 'leve', 2.2);
  return out;
};
const cursoDe = p => { try { const f = p.kd.facul, d = !f.tech && B.majorDef(f.m); return (d && d.name) || ''; } catch (e) { return ''; } };

const REMATA = ['ej', 'po', 'ap', 'rc', 'cs', 'nv', 'nm', 'fl', 'gv', 'md', 'fa', 'vz', 'pt', 'cr', 'fc', 'tb', 'bm', 'nt', 'sn', 'w1', 'w2', 'w4', 'w5', 'v1', 'v3', 'e1'];
// uma opção de assunto: sua frase, a resposta, o que muda
const opAssunto = (S, x) => {
  const c = S.c, d = T[x.id], v2 = x.v2, q = sorteiaSem(d.d, c, v2); if (!q) return null;
  if (x.v2) Object.assign(c.v, x.v2);
  if (x.id === 'k3') { const i = hash(c.p.id + 's') % Z.DREAMK.length; c.v.sonhok = X(Z.DREAMK[i], c); x.dado = i; }
  const txt = X(q, c, v2);
  return Object.assign(OP(d.i, txt), passo(S, txt, () => {
    marca(c.G, q); const r = reg(c.G, c.p.id); r.t = ((r.t || '') + ',' + x.id).split(',').filter(Boolean).slice(-9).join(',');
    const vac = c.gr === 'ex' && porEscrito(c.ch) && ['x1', 'nm', 'fl'].includes(x.id) && B.chance(0.35);
    if (vac) { di(S, 2, B.pick(Z.VACUO)); S.fria = 1; return segue(S); }
    let ex = null;
    if (x.id === 'lt' && c.pa >= 12) ex = c.f.lt === 2 ? 'bicho' : c.f.ltJunto ? 'junto' : null;
    if (x.id === 'in') ex = c.gr === 'tio' ? 'tio' : c.v.pal && B.chance(0.5) ? 'pal' : c.v.tema && B.chance(0.5) ? 'fest' : null;
    if (x.id === 'bp') ex = c.bd >= 70 ? 'alto' : c.bd >= 40 ? 'medio' : 'baixo';
    if (x.id === 'ar') ex = c.gr === 'mae' || c.gr === 'pai' ? (B.chance(0.3) ? 'cria' : null) : null;
    const antes = S.L.length, resp = gaveta(d.r, c, ex); fala(S, resp, d.g);
    fx(S, { b: d.b, h: d.h, k: d.k, perf: d.perf, mt: d.mt });
    if (d.paz && c.bd < 40) fx(S, { b: 6 });
    if (d.m === 'et') { if (guarda(c, 'et', x.dado)) S.lembra = 'Vai se lembrar disso'; }
    else if (d.m === 'qk') { guarda(c, 'qk', x.dado); }
    else if (d.m === 'am' && (c.gr === 'pai' || c.ge === 'S') && FAM.includes(c.gr) && !S.L.slice(antes).some(l => l[0] === 1 && /também|digo o mesmo|te amo/i.test(l[1]))) { if (guarda(c, 'am')) S.lembra = 'Ficou devendo uma resposta'; }
    if (REMATA.includes(x.id) && resp && c.pa >= 18 && S.L.length - antes < 3 && B.chance(0.3) && !porEscrito(c.ch)) { const z = sorteia(Z.REMATE[c.ge], c); if (z) di(S, 1, z); }
    if (d.s && c.pa >= 12 && (x.id !== 'dm' || c.gr !== 'colega')) { const sq = d.s.q.filter(Boolean); if (sq.length) fala(S, sorteia(sq, c), 1); S.ops = bloco(S, d.s.o.filter(o => !(o[1].mt && mem(c, 'mt:' + o[1].mt))), { g: d.g }); S.turno = 1; return; }
    S.falei = 1; segue(S);
  }));
};
const sorteiaSem = (arr, c, v2) => { let ok = arr.filter(e => serve(e, c, v2, true)); const nv = ok.filter(e => usada(c.G, e) < 0); if (nv.length) ok = nv; return ok.length ? ok[hash(c.p.id + c.G.year + ok.length) % ok.length] : null; };

// segredo: contar o seu, espalhar o dos outros
const SH3 = ['$quem já se apresentou com outro nome numa excursão inteira', 'o anel da família de $quem é de feira', 'quem votou na chapa errada do condomínio foi $quem', '$quem tem medo de escada rolante', '$quem está escrevendo um livro. Tem uma frase', 'quem comeu o bolo foi $quem, não o cachorro', '$quem faltou à aula para jogar fliperama'];
const opSegredo = S => {
  const c = S.c, { G, a } = c; if (mem(c, 'sg') || c.pa < 6 || Object.values(st(G).p).reduce((n, r) => n + (r.m || []).filter(m => m[0] === 'sg').length, 0) > 1) return null;
  const pode = Z.SG.map((s, i) => i).filter(i => a >= Z.SG[i][2] && a <= Z.SG[i][3] && !jaG(G, 'g' + i)); if (!pode.length) return null;
  const i = pode[hash(c.p.id + 'sg' + G.year) % pode.length], t = X(Z.SG[i][0], c);
  return Object.assign(OP('🤫', 'Posso te contar um segredo?', null, 'Contar'), passo(S, 'Posso te contar um segredo?', () => { poeG(G, 'g' + i); di(S, 1, c.pa < 12 ? 'Pode! Conta! Conta!' : B.pick(['Pode.', 'Pode. Espera. Pronto, pode.', 'Pode. É grave?'])); di(S, 0, t); fala(S, gaveta(Z.SGR, c), 0); fx(S, { b: [5, 9], h: 3, g: ['sg', i] }); S.falei = 1; segue(S); }));
};
const opFofoca = S => {
  const c = S.c, z = st(c.G); if (c.pa < 12 || c.a < 10 || !FAM.concat('amigo').includes(c.gr)) return null;
  for (const id in z.p) { const m = (z.p[id].m || []).find(x => x[0] === 'sh' && !x[3]), q = m && id !== c.p.id && B.npc(id); if (!q || !q.alive || !c.G || B.chance(0.45)) continue;
    const seg = X(SH3[m[2]] || SH3[3], c, { quem: q.first });
    return Object.assign(OP('🗣️', `Você não ouviu de mim, mas ${seg}.`, null, `Espalhar o segredo de ${q.first}`), passo(S, `Você não ouviu de mim, mas ${seg}.`, () => { m[3] = 9; fala(S, sorteia([['NÃO.', 'Conta tudo. Do começo. Espera, vou sentar.'], 'Eu sabia! Eu não sabia, mas eu sabia.', ['Isso morre aqui.', '#Não morreu.'], 'Coitad' + B.gp(q, 'o', 'a') + '. Que mais?'], c), 0); fx(S, { b: [4, 7], k: -3 }); st(c.G).k[3]++; S.falei = 1; segue(S); }));
  }
  return null;
};

// ---------- menu da vez ----------
const RAIVA = ['argue_', 'insult_', 'fight_'];
const brigou = (G, id) => RAIVA.some(k => B.used(k + id)) ? 2 : RAIVA.some(k => (B.usedLast ? B.usedLast(k + id) : 0)) ? 1 : 0;
const menuAssuntos = S => {
  const c = S.c, L = assuntos(c).sort((x, y) => y.w - x.w), ops = [], quer = S.puxou ? 3 : 4;
  if (S.clima && c.a >= 6) {
    ops.push(opAssunto(S, { id: 'br', w: 9 }));
    if (c.a >= 13 && c.pa >= 13 && !mem(c, 'fd')) { const k = Z.FD.map((x, i) => i).filter(i => Z.FD[i][2].includes(c.gr)); if (k.length) { const i = k[hash(c.p.id + 'fd' + c.G.year) % k.length], t = X(Z.FD[i][0], c); ops.push(Object.assign(OP('🧊', t, null, 'Falar o que está entalado'), passo(S, t, () => { fala(S, gaveta(Z.FDR, c), 1); fx(S, { b: [-13, -7], h: -3, g: ['fd', i] }); S.fria = 1; S.falei = 1; segue(S); }))); } }
    ops.push(opAssunto(S, { id: 'fg', w: 1 }));
    S.ops = ops.filter(Boolean); if (S.ops.length) return;
  }
  const vias = {}, pega = x => { if (!x || ops.length >= quer || ops.some(o => o && o.id === x.id)) return; const o = opAssunto(S, x); if (o) { o.id = x.id; ops.push(o); vias[x.via] = 1; } };
  for (const via of ['eu', 'ela', 'nos', 'leve']) pega(L.find(x => x.via === via));
  const esp = c.ch !== 'prisao' && c.ch !== 'marte' && c.ch !== 'zap0' ? (B.chance(0.5) ? opFofoca(S) : null) || (c.a >= 4 && ['mae', 'pai', 'avo', 'irmao', 'amigo', 'par', 'filho', 'primo'].includes(c.gr) && c.bd >= 40 && B.chance(0.2) ? opSegredo(S) : null) : null;
  if (esp) { if (ops.length >= quer) ops.pop(); ops.push(esp); }
  for (const x of L) pega(x);
  S.ops = ops;
};

// ---------- quando ela puxa o assunto ----------
const anos = (c, m) => c.G.year - m[1];
const cobraPR = (S, m) => {
  const c = S.c, k = m[0].slice(3), d = Z.PR[k]; if (!d || k === 'plant') return false;
  const n = anos(c, m), tarde = n > d.due + 6 || (d.cri && c.pa >= d.cri), v = { n: String(n) };
  S.puxou = 1; fala(S, sorteia(tarde ? d.tarde : d.cobra, c, v), 0, v);
  const custo = d.faz.c ? B.price(d.faz.c) : 0, dá = !custo || c.G.money >= custo, preso = !!c.G.prison || B.away();
  const cumpre = t => Object.assign(OP(d.faz.i || '🤝', t, null, custo ? 'Cumprir a promessa · ' + B.fmt(custo) : 'Cumprir a promessa'), passo(S, t, () => {
    if (custo) B.pay(custo); for (const s of d.faz.cena) di(S, 1, s, null, 1); fx(S, { b: d.faz.b, h: d.faz.h, minha: d.faz.hea });
    if (d.faz.pet && B.addPet) { const q = B.addPet({ species: 'Cachorro', age: 0 }); di(S, 2, `O nome ficou ${q.first}. Teve votação.`); }
    if (d.faz.m) B.memory(X(d.faz.m, c), d.faz.i, c.p.id); tira(c, m); st(c.G).k[0]++; S.foi = 1; S.lembra = 'Promessa cumprida'; S.falei = 1; segue(S);
  }));
  const ops = [];
  if (tarde) {
    if (!d.cri && dá && !preso) ops.push(cumpre('Ainda dá tempo. ' + X(d.faz.t, c)));
    ops.push(...bloco(S, [['Desculpa. Eu prometi e não cumpri.', { r: ['Devia. Mas você lembrou. Tem gente que nem isso.', ['#Demorou.', 'Tá. Obrigad{o|a} por falar.'], 'Passou. Eu só queria que você soubesse que eu esperei.'], b: 5, h: 1 }], ['Eu nem lembrava disso.', { r: [['Eu sei.', '#Foi pior do que se você tivesse inventado uma desculpa.'], 'É. Eu lembrava por <nós dois|nós duas>.'], b: -7, h: -2 }]], { depois: () => { tira(c, m); st(c.G).k[1]++; } }));
  } else {
    if (dá && !preso) ops.push(cumpre(X(d.faz.t, c)));
    const fase = m[3] || 0;
    ops.push(...bloco(S, [[d.adia[0], { r: fase ? Z.ADIA2 : d.adia[1], b: fase ? -4 : -1 }, 'Adiar'], [d.nega[0], { r: d.nega[1], b: -7, h: -1 }, 'Voltar atrás']], { depois: (e, s) => { if (s === 'Adiar') { m[1] = c.G.year; m[2] = m[2] || 0; m[3] = fase + 1; } else { tira(c, m); st(c.G).k[1]++; } } }));
  }
  S.ops = ops; return true;
};
const cobra = (S, m) => { // uma memória volta à mesa
  const c = S.c, k = m[0], n = anos(c, m), v = { n: String(n) };
  if (/^pr:/.test(k)) return cobraPR(S, m);
  const poe = (e, ops, o = {}) => { S.puxou = 1; fala(S, e, o.g, o.v); S.ops = bloco(S, ops, Object.assign({ depois: (ef, s) => { if (ef.fica || (o.ficaSe && o.ficaSe(ef, s))) { m[1] = c.G.year; m[2] = m[2] || 0; m[3] = (m[3] || 0) + 1; } else tira(c, m); } }, o)); return true; };
  if (/^mt:/.test(k)) { const d = Z.MT[k.slice(3)]; if (!d) return false; return poe(sorteia(d.c, c, v), d.o, { v, g: k !== 'mt:co' && k !== 'mt:pr' && k !== 'mt:jr' ? 1 : 0 }); }
  if (k === 'et') { const e = Z.ET[m[2]]; return !!e && poe(sorteia(e[1], c, v), Z.ETO, { v }); }
  if (k === 'fd') { const e = Z.FD[m[2]]; return !!e && poe(sorteia(e[1], c, v), Z.FDO, { v, g: 1 }); }
  if (k === 'am') return poe(sorteia(Z.AMD, c, v), Z.AMO, { v, g: 1 });
  if (k === 'cn') { const e = Z.CN[m[2]], i = m[3] | 0; return !!e && poe(e.d[i], Z.CNO, { v }); }
  if (k === 'iv') { const e = Z.KQ[m[2]]; return !!e && poe(sorteia(e.dep, c, v), Z.KQO, { v }); }
  if (k === 'qc') { const son = X(Z.DREAM[m[2]] || 'astronauta', c), vv = { n: v.n, son, jobv: c.v.job || 'gente' }; return poe(sorteia(c.v.job ? Z.QCD : Z.QCD0, c, vv), Z.QCO, { v: vv }); }
  if (k === 'qk') { const vv = { n: v.n, son: X(Z.DREAMK[m[2]] || 'astronauta', c) }; const e = sorteia(Z.QKD, c, vv); return !!e && poe(e, Z.QKO, { v: vv }); }
  if (/^fv:/.test(k)) { const e = Z.FV[k.slice(3)]; if (!e) return false; const vv = { n: v.n, ida: String(m[2] || 14) }; return poe(sorteia(e, c, vv), Z.FVO, { v: vv, g: 1 }); }
  if (k === 'px:med') { const foi = (hash(c.p.id + m[1]) % 100) < 55; if (foi) c.p.hea = B.clamp((c.p.hea ?? 60) + 6); return poe(sorteia(foi ? Z.PXD.ok : Z.PXD.nao, c), foi ? [['Que orgulho.', { r: ['Eu ganhei uma bala. Eu pedi a bala.', 'Você fala igual a mim. Está assustador.'], b: 5, h: 2 }], ['E o que mais ele disse?', { r: ['Disse que eu tenho o coração de uma pessoa de setenta. Eu perguntei se ela queria de volta.', 'Pra eu voltar em seis meses. Já dei o seu nome.'], b: 5 }]] : [['Eu vou te levar pela mão.', { r: ['Na segunda. Segunda está aberto. Pode vir.', ['Tá.', '#Foi. De mão dada, inclusive.']], b: 7, fv: 'md', hv: 1 }], ['Você prometeu.', { r: ['Prometi. Eu prometi e fui até a porta. Falta a metade de dentro.'], b: 1, fica: 1 }]], {}); }
  if (k === 'ep') { const x = Math.round((m[2] || 100) * (c.G.cpi || 1)), vv = { n: v.n, val: B.fmt(x) }, paga = (hash(c.p.id + 'ep' + m[1]) % 100) < 58;
    if (paga) return poe(sorteia(Z.EPB, c, vv), [['Eu nem lembrava mais.', { r: ['Eu lembrava. Todo dia trinta e um de março.', 'Mentira. Mas obrigad{o|a} pela mentira.'], b: 5, h: 3 }, 'Receber ' + B.fmt(x)], ['Fica com o troco. Vira café.', { r: ['Que troco? Está certinho. Eu contei quatro vezes.', 'Então o café é agora.'], b: 7, h: 3 }, 'Receber ' + B.fmt(x)]], { v: vv, depois: () => { B.money(x); tira(c, m); } });
    return poe(sorteia(Z.EPM, c, vv), Z.EPO, { v: vv, depois: e => { if (e.v) B.money(Math.round(x * e.v)); if (e.fica) { m[1] = c.G.year; m[3] = 1; } else tira(c, m); } }); }
  if (k === 'sg') return poe(sorteia(Z.SGOK, c, v), [['Obrigad[o|a] por guardar.', { r: ['Guardar eu guardo. Entender eu não entendi até hoje.', ['Imagina.', '#Pareceu crescer um pouco na cadeira.']], b: 8, h: 4 }], ['Já pode contar. Prescreveu.', { r: ['Agora eu não quero mais. Gostei de ter.', 'Sério? Posso começar pela Neide?'], b: 6, h: 3 }]], { v, depois: () => { tira(c, m); st(c.G).k[2]++; } });
  if (k === 'sh') { const e = Z.SH[m[2]]; if (!e) return false; const vazou = m[3] === 9; if (vazou) fx(S, { b: -7 });
    return poe(vazou ? e[2] : e[1], vazou ? [['Desculpa. Escapou.', { r: ['Segredo não escapa. Alguém abre a porta.', 'Da próxima vez eu conto pro muro. O muro tem mais vergonha.'], b: 2, h: -2 }], ['Não fui eu.', { r: ['Só você sabia.', ['Tá bom.', '#Você passou a ser a última pessoa a saber das coisas {dele|dela}.']], b: -8 }, 'mentira'], ['Todo mundo já sabia.', { r: ['Todo mundo ficou sabendo na terça. Você foi lá na segunda.'], b: -6 }]] : [['Eu prometi.', { r: ['Prometeu. E cumpriu. Você não sabe como isso é raro.', 'Eu testei. Perguntei pra três pessoas. Ninguém sabia de nada.', ['Eu sei.', '#Pagou o seu café sem avisar.']], b: 9, h: 4 }], ['Que segredo?', { r: [['Exatamente.', '#p Vocês brindaram com o que tinha na mesa.'], 'Por isso eu contei pra você e não pro grupo da família.', ['Nenhum.', 'Que bom conversar com você.']], b: 10, h: 5 }]], { g: vazou ? 1 : 0, depois: () => { tira(c, m); if (!vazou) st(c.G).k[2]++; } }); }
  return false;
};
const MINA = { et: 3, fd: 2, am: 3, cn: 2, iv: 5, qc: 10, qk: 10, sg: 5, sh: 5, ep: 1, 'px:med': 1 };
const vencidas = c => (c.r.m || []).filter(m => {
  const k = m[0], n = anos(c, m); if (n < 1) return false;
  if (/^pr:/.test(k)) { const d = Z.PR[k.slice(3)]; return !!d && n >= d.due && k !== 'pr:plant'; }
  if (k === 'iv' && c.pa < 14) return false; if (k === 'qc' && c.a < 22) return false; if (k === 'qk' && (c.pa < 21 || !c.v.pjob)) return false; if (k === 'mt:jr' && c.a < 20) return false;
  if (k === 'sh' && m[3] === 9) return n >= 1; if (/^fv:/.test(k)) return n >= 4; if (/^mt:/.test(k)) return n >= ((Z.MT[k.slice(3)] || {}).min || 1) + (m[3] ? 3 : 0);
  return n >= (MINA[k] || 2);
});
const ordem = (c, L) => L.slice().sort((x, y) => (/^(pr|px|ep)/.test(y[0]) || y[3] === 9 ? 2 : 1) - (/^(pr|px|ep)/.test(x[0]) || x[3] === 9 ? 2 : 1) || x[1] - y[1])[0];

const alzheimer = (G, p) => { try { const r = G.cu && G.cu.p && G.cu.p[p.id]; return !!(r && r.m === 2); } catch (e) { return false; } };
// coisas que ela traz por conta própria (UNICA: só uma pessoa pede, na vida inteira)
const UNICA = ['mar', 'pesca', 'viag', 'plant'];
const PEDE = (S) => {
  const c = S.c, { G, a, pa, gr, bd } = c, out = []; if (c.ch === 'prisao' || c.ch === 'marte' || c.ch === 'zap0' || ['chefe', 'inimigo', 'ex', 'colega', 'conh', 'aman'].includes(gr)) return out;
  const z = st(G), jaPR = Object.values(z.p).reduce((n, r) => n + (r.m || []).filter(m => /^pr:/.test(m[0])).length, 0), ja = k => (c.r.t || '').split(',').includes(k), usa = k => { const r = reg(G, c.p.id); r.t = ((r.t || '') + ',' + k).split(',').filter(Boolean).slice(-9).join(','); };
  if (bd >= 35 && jaPR < 5 && !(c.r.m || []).some(m => /^pr:/.test(m[0]))) for (const k in Z.PR) { const d = Z.PR[k]; let ok = false; try { ok = !ja('p' + k) && d.ok(c); } catch (e) {} if (ok && !jaG(G, UNICA.includes(k) ? 'p' + k : 'p' + k + (G.year >> 3))) out.push({ w: k === 'plant' ? 2 : 3, fn: () => { poeG(G, UNICA.includes(k) ? 'p' + k : 'p' + k + (G.year >> 3));
    fala(S, sorteia(d.q, c), 0); S.ops = bloco(S, [[d.sim[0], { r: d.sim[1], b: 7, h: 1, pr: k }, 'Prometer'], [d.tal[0], { r: d.tal[1], b: 0 }], [d.nao[0], { r: d.nao[1], b: -3 }]], { depois: e => { usa('p' + k); if (e.pr && guarda(c, 'pr:' + e.pr)) S.lembra = 'Vai cobrar essa promessa'; } }); } }); }
  for (const k in Z.ARMA) { const d = Z.ARMA[k]; if (!jaG(G, 'a' + k) && d.ok(c)) out.push({ w: k === 'jr' ? 2 : 2.2, fn: () => { poeG(G, 'a' + k); fala(S, sorteia(d.q, c), 0); S.ops = bloco(S, d.o, { depois: () => usa('a' + k) }); } }); }
  if (a >= 13 && pa >= 12 && !mem(c, 'cn')) { const L = Z.CN.map((x, i) => i).filter(i => !jaG(G, 'c' + i) && Z.CN[i].ok(c)); if (L.length) out.push({ w: 3, fn: () => { const i = B.pick(L), d = Z.CN[i]; poeG(G, 'c' + i); fala(S, d.q, 0); S.ops = bloco(S, [[d.s, { r: Z.CNR.s, b: 5, cn: 0 }], [d.n, { r: Z.CNR.n, b: 4, cn: 2 }], ['O que você acha?', { r: Z.CNR.v, b: 5 }]], { depois: e => { usa('c' + i); if (e.cn != null) { if (guarda(c, 'cn', i)) { const m = mem(c, 'cn'); m[3] = e.cn + (B.chance(0.5) ? 1 : 0); S.lembra = 'Vai lembrar do seu conselho'; } } } }); } }); }
  if (a >= 10 && pa >= 6 && !mem(c, 'sh')) { const usados = Object.values(z.p).flatMap(r => (r.m || []).filter(m => m[0] === 'sh').map(m => m[2])), L = Z.SH.map((x, i) => i).filter(i => !usados.includes(i) && !jaG(G, 's' + i) && pa >= Z.SH[i][4] && pa <= Z.SH[i][5] && (!Z.SH[i][3] || Z.SH[i][3].includes(gr))); if (L.length && bd >= 50 && G.year - (z.sy || 0) >= 5) out.push({ w: 2, fn: () => { const i = B.pick(L); poeG(G, 's' + i); z.sy = G.year; fala(S, sorteia(Z.SHR, c), 1); di(S, 1, Z.SH[i][0]); S.ops = bloco(S, [['Pode confiar. Eu não conto.', { r: ['Eu sei. Por isso foi você.', 'Obrigad{o|a}. Já pesa menos.'], b: 7, h: 2, sh: 1 }], ['Conta mais.', { r: ['Mais? Tem mais. Mas aí é segredo.', 'Outro dia. Um segredo por vez, que eu não tenho costume.'], b: 6, h: 2, sh: 1 }], ['Eu preferia não saber.', { r: ['Eu também preferia.', 'Agora já foi. Bem-vind[o|a].'], b: -2, sh: 1 }]], { depois: e => { usa('s' + i); if (e.sh && guarda(c, 'sh', i)) S.lembra = 'Você ficou com um segredo {dele|dela}'; } }); } }); }
  if (pa >= 4 && pa <= 9 && a >= 16 && !mem(c, 'iv')) { let L = Z.KQ.map((x, i) => i).filter(i => !ja('q' + i)); const nv = L.filter(i => !jaG(G, 'q' + i)); if (nv.length) L = nv; if (L.length) out.push({ w: 9, fn: () => { const i = B.pick(L), d = Z.KQ[i]; poeG(G, 'q' + i); fala(S, d.q, 0); S.ops = bloco(S, [[d.v, { r: d.rv, b: 4, h: 1 }, 'A verdade'], [d.i, { r: d.ri, b: 6, h: 3, iv: 1 }, 'Inventar'], ['Não sei.', { r: Z.KQN, b: 6, h: 2 }]], { depois: e => { usa('q' + i); if (e.iv && guarda(c, 'iv', i)) S.lembra = 'Acreditou. Para sempre'; } }); } }); }
  if (a >= 4 && a <= 10 && pa >= 25 && ['mae', 'pai', 'avo', 'tio'].includes(gr) && !jaG(G, 'qc')) out.push({ w: 6, fn: () => { poeG(G, 'qc'); fala(S, sorteia(Z.QCQ, c), 0); const i0 = hash(c.p.id + 'd' + a) % Z.DREAM.length, L = [0, 3, 5].map(k => (i0 + k) % Z.DREAM.length); S.ops = L.map(i => { const t = cap(X(Z.DREAM[i], c)) + '!'; return Object.assign(OP('🚀', t), passo(S, t, () => { fala(S, gaveta(Z.QCR, c), 0); fx(S, { b: [3, 6], h: 2, g: ['qc', i] }); segue(S); })); }); } });
  if (a >= 20 && pa >= 18 && ['amigo', 'irmao', 'primo', 'cunh', 'tio'].includes(gr) && !mem(c, 'ep') && !ja('ep') && !jaG(G, 'e' + (G.year >> 2))) { const base = 100 * B.rand(2, 12), v = B.price(base); if (G.money > v * 3) out.push({ w: 1.6, fn: () => { poeG(G, 'e' + (G.year >> 2)); const vv = { val: B.fmt(v) }; fala(S, sorteia(Z.EPQ, c, vv), 0, vv); S.ops = bloco(S, [['Empresto.', { r: Z.EPR.s, b: 7, ep: 1 }, '−' + B.fmt(v)], ['Agora eu não posso.', { r: Z.EPR.n, b: -2 }], ['Já pensou em fazer uma planilha?', { r: Z.EPR.j, b: -4 }]], { depois: e => { usa('ep'); if (e.ep && B.pay(v)) { guarda(c, 'ep', base); S.lembra = 'Ficou de pagar em março'; } } }); } }); }
  // ela soube por outra pessoa
  if (a >= 16 && pa >= 16 && !c.mora && gr !== 'neto') { const k = ['dc', 'dm', 'gv', 'nv', 'cs', 'fm', 'nm', 'fl', 'ej', 'po', 'ap', 'md', 'cr'].find(x => c.f[x] && novoT(c, x) && !(gr === 'par')); if (k) out.push({ w: 7, fn: () => { const vv = { disso: X(Z.SOUBE[k], c) }; const r = reg(G, c.p.id); r.t = ((r.t || '') + ',' + k).split(',').filter(Boolean).slice(-9).join(','); fala(S, sorteia(Z.SOUBEQ, c, vv), T[k].g, vv); S.ops = bloco(S, Z.SOUBEO, { v: vv, g: T[k].g, pool: () => gaveta(T[k].r, c, null) }); } }); }
  return out;
};
const vazamento = S => { // outra pessoa da família sabe do seu segredo
  const c = S.c, z = st(c.G); if (c.pa < 14 || !FAM.concat('amigo').includes(c.gr)) return false;
  for (const id in z.p) { const m = id !== c.p.id && (z.p[id].m || []).find(x => x[0] === 'sg' && c.G.year - x[1] >= 2), q = m && B.npc(id); if (!q || !q.alive || !FAM.concat('amigo').includes(grupo(q))) continue;
    const lim = { P: 45, M: 55, S: 8, D: 22, R: 25, A: 30 }[genio(q)] + (q.age < 12 ? 30 : 0); if (hash(id + 'vz' + m[1]) % 100 >= lim) continue;
    const vv = { seg: X(Z.SG[m[2]][1], c), quem: q.first }, solta = () => { z.p[id].m = z.p[id].m.filter(x => x !== m); };
    S.puxou = 1; fala(S, sorteia(Z.SGVZ, c, vv), 0, vv);
    S.ops = bloco(S, [['É verdade. E daí?', { r: ['Daí nada. Eu gostei mais de você depois.', 'Daí que eu também. Não espalha. Você não espalha, né?'], b: 6, h: 2 }], ['Quem contou foi $quem?', { r: ['Eu não disse isso. Eu disse exatamente isso.', 'Finge que não fui eu que falei que foi {ele|ela}.'], b: 2, raiva: 1 }], ['Isso é mentira.', { r: ['Tá. Mas você ficou vermelh[o|a].', 'Que pena. Era a melhor coisa que eu sabia de você.'], b: 0 }, 'mentira']], { v: vv, depois: e => { solta(); if (e.raiva) B.bond(q, -8); } });
    return true; }
  return false;
};

// ---------- começo ----------
const lugar = c => {
  const { ch, gr, a, pa } = c, sub = gr;
  if (ch === 'prisao') return 'prisao'; if (ch === 'video') return 'video'; if (porEscrito(ch)) return null;
  if (pa < 3) return 'bebe'; if (gr === 'par') return c.mora ? 'par' : 'namoro'; if (a < 12 && pa < 12) return 'crianca';
  if ((gr === 'filho' || gr === 'neto' || gr === 'entea' || gr === 'sobr') && pa < 9) return 'filhinho'; if (['colega', 'chefe'].includes(sub)) return 'trab'; if (['sogro', 'ex', 'inimigo'].includes(sub)) return sub === 'inimigo' && pa < 18 ? 'jov' : sub === 'ex' && pa < 18 ? 'jov' : sub;
  if (c.mora) return 'casa'; if (gr === 'amigo' || gr === 'conh') return pa < 18 || a < 18 ? 'jov' : 'amigo'; return 'perto';
};
const primeira = (S) => {
  const c = S.c, { G, p, a, pa, gr } = c, r = c.r;
  const L = lugar(c); if (L) di(S, 2, sorteia(Z.LUGAR[L], c));
  // bebê
  if (pa < 3) { S.tipo = 'bebe'; di(S, 1, sorteia(Z.BEBE.a, c)); const o = Z.BEBE.o.slice(); if (!['filho', 'neto'].includes(gr)) o.splice(3, 1); S.ops = bloco(S, o.sort((x, y) => hash(x[0] + G.year) - hash(y[0] + G.year)).slice(0, 3)); S.unica = 1; return; }
  // memória que falha
  if (alzheimer(G, p) && a >= 12) { S.tipo = 'alz'; const L2 = Z.ALZ.filter(x => !x.pal || c.v.pal), e = L2[(G.year + hash(p.id)) % L2.length]; fala(S, e.q[0], 1); S.ops = bloco(S, e.o, { g: 1 }); S.unica = 1; return; }
  const due = vencidas(c), br = brigou(G, p.id), some = semVer(G, p, r);
  const pres = ['prisao', 'marte', 'zap0'].includes(c.ch);
  if (br === 2 && gr !== 'inimigo') { S.clima = 1; fala(S, gaveta(Z.CLIMA, c) || sorteia(Z.CLIMA._, c), 1); return menuAssuntos(S); }
  if ((p.bond ?? 50) < 15 && gr !== 'inimigo' && pa >= 12 && gr !== 'ex') { S.clima = 1; fala(S, sorteia(Z.FRIO, c), 1); return menuAssuntos(S); }
  if (Z.comeca && Z.comeca(c)) { fala(S, gaveta({ video: Z.ABREV, zap: Z.ABREZ }[c.ch] || Z.ABRE, c), 0); return menuAssuntos(S); } // você veio com assunto (sono.js)
  if (!pres && due.length && (due.some(m => /^(pr|ep|px)/.test(m[0]) || m[3] === 9) || B.chance(0.7)) && cobra(S, ordem(c, due))) return;
  if (!pres && B.chance(0.6) && vazamento(S)) return;
  if (some >= LONGE && a >= 14 && pa >= 14 && !c.mora && gr !== 'inimigo') { const v = { n: String(some) }; fala(S, gaveta(Z.SUMICO, Object.assign({}, c, { v: Object.assign({}, c.v, v) })), 0, v); return menuAssuntos(S); }
  if (c.f.lt === 1 && c.f.ltNovo && c.f.ltJunto && a >= 12 && pa >= 14 && B.chance(0.6)) { fala(S, gaveta(Z.LUTOU, c), 1); return menuAssuntos(S); }
  const pd = PEDE(S);
  if (pd.length && B.chance(st(G).ch === p.id ? 0.95 : 0.46)) { if (!porEscrito(c.ch) && pa >= 12 && B.chance(0.4)) di(S, 1, '#' + mania(p)); S.puxou = 1; B.pickW(pd).fn(); return; }
  const z = porEscrito(c.ch), base = { marte: Z.ABREM, prisao: Z.ABREP, zap0: Z.ABREC, video: Z.ABREV, zap: Z.ABREZ }[c.ch] || Z.ABRE;
  fala(S, gaveta(base, c) || sorteia(base._, c), 0);
  if (!z && pa >= 12 && gr !== 'ex' && gr !== 'inimigo' && B.chance(0.45)) di(S, 1, '#' + mania(p));
  menuAssuntos(S);
};
// depois de cada troca: abre a sua vez, deixa ela puxar mais uma, ou fecha
const segue = S => {
  if (S.ops && S.ops.length) return;
  const c = S.c; Object.assign(c, { r: ler(c.G, c.p.id), bd: c.p.bond ?? 50 });
  if (S.unica || S.fria) return fecha(S);
  if (S.puxou && !S.falei && !S.minhaVez) { S.minhaVez = 1; menuAssuntos(S); S.ops.push(Object.assign(OP('👋', 'Era só isso.', null, 'Encerrar'), passo(S, null, () => fecha(S)))); if (S.ops.length > 1) return; }
  if (!S.puxou && S.falei && !S.extra && !S.turno && !S.clima && B.chance(0.3)) { S.extra = 1; S.puxou = 1; const pd = PEDE(S); if (pd.length) { B.pickW(pd).fn(); if (S.ops.length) return; } }
  fecha(S);
};
const fecha = S => {
  if (S.fim) return; const c = S.c;
  const k = c.ch === 'prisao' ? 'prisao' : c.ch === 'marte' ? 'marte' : c.ch === 'zap0' ? 'carta' : S.foi && c.pa >= 12 ? 'serio' : porEscrito(c.ch) ? (S.fria || S.ult < -3 ? 'zapruim' : 'zap') : S.fria || S.ult < -3 ? 'ruim' : c.gr === 'inimigo' && (S.ult || 0) < 5 ? 'frio' : S.d >= 9 && c.pa >= 12 ? 'serio' : 'leve';
  if (S.tipo !== 'bebe' && S.tipo !== 'alz' && (c.pa >= 12 || k !== 'leve')) di(S, 2, sorteia(Z.FIM[k], c));
  S.fim = 1; S.ops = []; diario(S);
};

// ---------- guardar ----------
const RANK = { par: 0, filho: 1, mae: 1, pai: 1, irmao: 2, avo: 2, neto: 2, amigo: 3, entea: 3, tio: 4, primo: 4, sobr: 4, ex: 5, sogro: 5, cunh: 5 };
const arquiva = S => {
  const G = S.G, r = reg(G, S.c.p.id); let L = S.L.filter((l, i) => !(i === 0 && l[0] === 2)).map(l => [l[0], l[1].length > 190 ? l[1].slice(0, 187) + '…' : l[1]]), n = 0;
  const out = []; for (let i = L.length - 1; i >= 0 && out.length < 9; i--) { n += L[i][1].length + 6; if (n > 430 && out.length > 1) break; out.unshift(L[i]); }
  r.l = [G.year, G.me.age, S.c.ch === 'zap0' ? 'carta' : S.c.ch, out]; enxuga(G);
};
const enxuga = G => {
  const z = st(G), peso = id => { const p = B.npc(id); if (!p) return 99; const k = RANK[grupo(p)] ?? 6; return p.alive ? k + 2 + (G.year - (z.p[id].y || 0)) / 12 : k <= 3 ? k - 3 : k + 3; };
  if (JSON.stringify(z).length <= MAX) return;
  const ids = Object.keys(z.p).sort((a, b) => peso(b) - peso(a));
  for (const id of ids) { const r = z.p[id], p = B.npc(id); if (!p || (!r.m && G.year - (r.y || 0) > 12 && p.alive)) delete z.p[id]; else if (r.l) delete r.l; else continue; if (JSON.stringify(z).length <= MAX) return; }
  z.u = z.u.slice(-180);
};
const corta = (s, n) => { s = s.replace(/^@[as][^|]*\|/, ''); if (s.length <= n) return s; const c = s.slice(0, n), i = c.lastIndexOf(' '); return (i > n * 0.6 ? c.slice(0, i) : c).replace(/[,;:.]$/, '') + '…'; };
const asp = s => '“' + s.replace(/“/g, '‘').replace(/”/g, '’') + '”';
// uma linha por ano no diário, e só se couber
const diario = S => {
  const z = st(S.G), c = S.c; if (z.d === S.G.year || S.tipo === 'bebe') return;
  const eu = S.L.filter(l => l[0] === 0 && l[1].length > 6).pop(), ela = eu && S.L.slice(S.L.lastIndexOf(eu) + 1).find(l => l[0] === 1 && !/^@s|^👍/.test(l[1]) && l[1].length > 5); if (!eu || !ela) return;
  z.d = S.G.year; const n = c.gr === 'mae' ? 'a sua mãe' : c.gr === 'pai' ? 'o seu pai' : null, q = n ? (c.gr === 'mae' ? 'à sua mãe' : 'ao seu pai') : 'a ' + c.p.first;
  const t = `Você disse ${q}: ${asp(corta(eu[1], 70))} ${B.gp(c.p, 'Ele', 'Ela')}: ${asp(corta(ela[1], 80))}`;
  B.cor({ k: 'zc', p: 2, fn: () => t });
};

// ---------- prosa fiada (sem efeito) ----------
const prosa = S => {
  const c = S.c, base = c.pa < 12 ? Z.PROSAK : c.ch === 'prisao' || c.ch === 'zap0' ? Z.PROSAP : c.pa < 18 ? Z.PROSAJ : c.ch === 'zap' ? Z.PROSAZ : Z.PROSA;
  const n = S.pr = (S.pr || 0) + 1, L = base, e = L[(hash(c.p.id) + S.G.year * 3 + n) % L.length];
  if (n > 3) { if (n === 4) di(S, 2, Z.PROSAF[(S.G.year + hash(c.p.id)) % Z.PROSAF.length]); return; }
  di(S, 0, e[0]); di(S, 1, e[1]);
};
const abre = (G, p) => {
  let S = SS.get(p.id); if (S && S.G === G && S.y === G.year && S.pz === !!G.prison) return S;
  olha(G); const c = ctx(G, p); S = { G, y: G.year, pz: !!G.prison, c, L: [], ops: [], d: 0, visto: 0 };
  SS.set(p.id, S); if (SS.size > 8) SS.delete(SS.keys().next().value);
  if (ler(G, p.id).y === G.year) { // já conversaram este ano (o jogo foi reaberto)
    S.fim = 1; S.velha = 1; const l = ler(G, p.id).l; if (l && l[0] === G.year) S.L = l[3].map(x => x.slice()); S.visto = S.L.length; return S;
  }
  try { primeira(S); } catch (e) { console.error('conversa', e); S.fim = 1; if (!S.L.length) di(S, 1, 'Oi.'); }
  return S;
};

// ---------- tela ----------
B.css(`
.zc-top{display:flex;align-items:center;gap:11px;margin:0 0 10px}
.zc-top .pa{width:52px;height:52px;border-radius:50%;overflow:hidden;flex:none;background:var(--bg2);border:2px solid var(--line)}
.zc-top .pa .av{width:100%;height:100%}
.zc-top b{display:block;font:600 17px var(--f-t);line-height:1.2}
.zc-top small{display:block;color:var(--tx2);font-size:13px;font-weight:600;line-height:1.35;margin-top:1px}
.zc{display:flex;flex-direction:column;gap:5px;padding:12px 10px 14px;border-radius:var(--r);background:var(--card);border:1px solid var(--line);margin-bottom:10px;min-height:120px}
.zc p{margin:0}
.zc-c{align-self:center;max-width:92%;padding:4px 6px;color:var(--tx2);font-size:13.5px;font-style:italic;line-height:1.4;text-align:center}
.zc-b{align-self:flex-start;max-width:86%;padding:8px 12px;border-radius:5px 16px 16px 16px;background:var(--bg2);color:var(--tx);font-size:15.5px;line-height:1.4;overflow-wrap:anywhere}
.zc-eu{align-self:flex-end;border-radius:16px 5px 16px 16px;background:light-dark(#dff0ff,#1d3c55)}
.zc-n .zc-eu{background:light-dark(#dcf8c6,#1e4a38)}
.zc-b+.zc-eu,.zc-eu+.zc-b:not(.zc-eu){margin-top:6px}
.zc-t{display:block;text-align:right;font-size:11px;font-weight:700;color:var(--tx2);margin-top:1px}
.zc-t i{font-style:normal;color:light-dark(#0a7cb0,#53c4f5)}
.zc-b .zap-au{min-width:190px}.zc-b .zap-tr{display:block;font-size:14px;line-height:1.4;margin-top:3px}
.zc-s{background:transparent;padding:2px 4px}
.zc-f{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:2px 0 10px}
.zc-f span{padding:4px 11px;border-radius:99px;background:var(--bg2);border:1px solid var(--line);font-size:12.5px;font-weight:800;color:var(--tx)}
.zc-op .rt b{font-weight:700;font-size:15.5px;line-height:1.35}
.zc-novo{animation:zcin .32s both}
@keyframes zcin{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.zc-novo{animation:none}}
.zc-fim{margin:8px 0;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.08);text-align:left}.zc-fim h5{margin:0 0 3px;font:600 14.5px var(--f-t)}.zc-fim p{margin:0 0 3px;font-size:14.5px;line-height:1.45}
.zc-fim small{color:#c9c6d6;font-weight:600}
`);
const esc = s => B.esc(s);
const onda = s => { let h = hash(s) || 1, o = ''; for (let i = 0; i < 22; i++) { h = (Math.imul(h ^ (h >>> 13), 1103515245) + 12345) >>> 0; o += `<i style="height:${4 + h % 15}px"></i>`; } return o; };
const balao = (l, i, novo, z, traco) => {
  const at = novo >= 0 ? ` zc-novo" style="animation-delay:${Math.min(novo * 0.28, 2.2).toFixed(2)}s` : '';
  if (l[0] === 2) return `<p class="zc-c${at}">${esc(l[1])}</p>`;
  const a = /^@a([\d:]+)\|([\s\S]*)$/.exec(l[1]), s = /^@s([^|]+)\|([\s\S]*)$/.exec(l[1]);
  const txt = a ? `<span class="zap-au"><span class="zap-play" aria-hidden="true">▶</span><span class="zap-wave" aria-hidden="true">${onda(l[1])}</span><span class="zap-dur">${esc(a[1])}</span></span><span class="zap-tr">${esc(a[2])}</span>` : s ? `<span class="zap-emo" aria-hidden="true">${esc(s[1])}</span><span class="zap-cap">figurinha: ${esc(s[2])}</span>` : esc(l[1]);
  return `<p class="zc-b${l[0] ? '' : ' zc-eu'}${s ? ' zc-s' : ''}${at}">${txt}${z && !l[0] ? `<span class="zc-t"><i>${traco || '✓✓'}</i></span>` : ''}</p>`;
};
const cena = (L, z, visto = 1e9, traco) => `<div class="zc${z ? ' zc-n' : ''}" role="log" aria-label="Conversa">${L.map((l, i) => balao(l, i, i >= visto ? i - visto : -1, z, traco)).join('')}</div>`;
const CH = { vivo: '', zap: 'pelo ZapZap', zap0: 'por carta', video: 'por vídeo', prisao: 'na visita', marte: 'mensagem com 20 minutos de atraso' };
const topo = (p, sub) => `<div class="zc-top"><div class="pa">${B.avatar(p)}</div><div><b>${esc(B.name(p))}</b><small>${esc(sub)}</small></div></div>`;
const jaConhece = (G, id) => !!(G.zc && G.zc.p && G.zc.p[id] && G.zc.p[id].y);
const descreve = (G, p, ch) => { const x = [B.relName(p)]; if (p.age >= 12 && jaConhece(G, p.id) && !alzheimer(G, p)) { x.push(Z.GENIO[genio(p)].replace(/\{([^|]*)\|([^}]*)\}/, (m, a, b) => B.gp(p, a, b))); if (p.age >= 18 && (ch === 'zap' || ch === 'marte')) x.push(JTXT[jeito(p)]); } if (CH[ch]) x.push(CH[ch]); return x.join(' · '); };
Z.tela = id => () => {
  const G = B.G, p = B.npc(id); if (!G || G.dead || !p || !p.alive) return null;
  const S = abre(G, p), c = S.c, z = porEscrito(c.ch) && c.ch !== 'zap0', v0 = S.visto; S.visto = S.L.length;
  const items = (S.ops || []).map(o => ({ icon: o.i, t: o.t, s: o.s, cls: 'zc-op', fn: o.fn }));
  if (S.fim) {
    if ((S.pr || 0) < 4) items.push({ icon: '☕', t: 'Falar mais um pouco', s: 'Prosa fiada, sem compromisso', cls: 'zc-op', fn: () => { prosa(S); UI().refresh(); } });
    items.push({ icon: '👋', t: z ? 'Guardar o celular' : c.ch === 'zap0' ? 'Fechar o envelope' : 'Despedir-se', cls: 'zc-op', fn: () => UI().back() });
  }
  const f = [], n = Math.round(S.d); if (S.fim && !S.velha) { if (n) f.push(`Relação ${n > 0 ? '+' : '−'}${Math.abs(n)}`); if (S.lembra) f.push(X(S.lembra, c)); }
  const nota = S.velha && !S.pr ? `<p class="note">${esc(Z.CHEGA[G.year % Z.CHEGA.length])}</p>` : '';
  return { title: p.first, top: topo(p, descreve(G, p, c.ch)) + (S.L.length ? cena(S.L, z, v0) : '') + (f.length ? `<div class="zc-f">${f.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '') + nota, items,
    mount: el => { if (v0 > 0 && S.L.length > v0) { const b = el.querySelectorAll('.zc>p'), q = b[Math.max(0, v0 - 1)]; if (q && q.scrollIntoView) { const fim = el.scrollHeight - el.clientHeight; if (fim > 0) el.scrollTop = Math.min(fim, Math.max(0, q.offsetTop - 70)); } } } };
};

// ---------- a linha "Conversar" ----------
const dica = (G, p) => {
  const r = ler(G, p.id);
  if (r.y === G.year) return 'Vocês já conversaram este ano';
  if (alzheimer(G, p)) return 'Hoje pode ser um dia bom';
  if (brigou(G, p.id) === 2) return 'O clima está ruim';
  const c = { G, p, a: G.me.age, pa: p.age, r, gr: grupo(p), v: { pjob: p.job && !SEMJOB.test(p.job) ? p.job : null } }, d = vencidas(c);
  if (d.some(m => /^pr:/.test(m[0]))) return 'Lembra do que você prometeu';
  if (d.some(m => m[0] === 'ep')) return 'Está te devendo';
  if (G.zc && G.zc.ch === p.id) return 'Quer falar com você';
  if (d.length) return 'Lembrou de uma coisa sua';
  if (semVer(G, p, r) >= LONGE) return `Faz ${B.anos(semVer(G, p, r))}`;
  return canalDe(G, p) === 'zap' ? 'Pelo ZapZap' : null;
};
Z.item = (p, t) => { const G = B.G; return { icon: '💬', t: t || 'Conversar', s: dica(G, p), go: true, hot: !!(G.zc && G.zc.ch === p.id && ler(G, p.id).y !== G.year), fn: () => { UI().push(Z.tela(p.id)); } }; };
const af0 = P.actionsFor;
P.actionsFor = p => {
  const out = af0(p);
  try { if (Array.isArray(out) && p && p.rel !== 'pet') { const i = out.findIndex(x => x && /^(Conversar|Tagarelar)$/.test(x.t || '')); if (i >= 0) out[i] = Z.item(p, out[i].t); } } catch (e) { console.error('conversa item', e); }
  return out;
};
// longe da Terra a tela da pessoa só mostra o que é de lá
B.addMenu('person', { id: 'zc_marte', order: 1, min: 6, top: true, space: true, cond: (G, p) => B.away() && p && p.alive && p.rel !== 'pet' && p.age >= 4 && !p.away, item: (G, p) => Object.assign(Z.item(p), { t: 'Mandar uma mensagem', s: 'Leva 20 minutos para chegar' }) });

// ---------- quem quer falar com você (no máximo uma pessoa por ano, sem popup) ----------
const PUXA = ['mae', 'pai', 'avo', 'irmao', 'filho', 'neto', 'conjuge', 'melhoramigo', 'amigo', 'tio', 'primo'];
const chama1 = G => {
  const z = st(G); delete z.ch; if (G.prison || G.dead || G.me.age < 10 || B.away()) return;
  const L = B.npcs(PUXA).filter(p => !p.away && p.age >= 6 && (p.bond ?? 50) >= 30); if (!L.length) return;
  const c = p => ({ G, p, a: G.me.age, pa: p.age, r: ler(G, p.id), v: { pjob: p.job && !SEMJOB.test(p.job) ? p.job : null } });
  const due = L.filter(p => vencidas(c(p)).length); const h = hash(L[0].id + G.me.first + G.year), t = h >>> 9; // sorteio próprio: não mexe na sorte do resto do jogo
  if (due.length && h % 100 < 75) { z.ch = due[t % due.length].id; return; }
  if (h % 97 < 29) { const q = L.filter(p => p.bond >= 50 && G.year - (ler(G, p.id).y || G.year - 3) >= 2); if (q.length) z.ch = q[t % q.length].id; }
};
B.on('year', G => { try { olha(G); chama1(G); const at = Object.keys((G.yrLast && G.yrLast.acts) || {}).filter(k => !/^(talk|zc|grave)/.test(k)); for (const id in st(G).p) { if (G.zc.p[id].y) { const q = B.npc(id); if (at.some(k => k.endsWith('_' + id)) || (q && q.alive && moraJunto(G, q))) G.zc.p[id].v = G.year - 1; } const r = G.zc.p[id]; if (!r.y && !r.m && !r.l && !r.w) delete G.zc.p[id]; } } catch (e) { console.error('conversa ano', e); } }, 95);
const chamando = G => { const p = G.zc && G.zc.ch && B.npc(G.zc.ch); return p && p.alive && ler(G, p.id).y !== G.year ? p : null; };
const pv0 = P.view;
P.view = () => {
  const v = pv0(); try { const G = B.G, p = G && !G.prison && chamando(G); if (p && v && v.items) { const it = v.items.find(x => x && x.av === p); if (it) { it.s = `${it.s} · quer falar com você`; it.fixo = true; } } } catch (e) {}
  return v;
};
if (B.sys.zap && B.sys.zap.view) {
  const zv0 = B.sys.zap.view;
  B.sys.zap.view = () => {
    const v = zv0(), G = B.G; if (!v || !v.items || !G || G.prison || G.me.age < 11 || (!G.zc && !B.away())) return v; st(G);
    try {
      const it = [], q = chamando(G), vistos = new Set(), linha = p => { const r = ler(G, p.id), l = r.l && r.l[3] && r.l[3].filter(x => x[0] !== 2).pop(); vistos.add(p.id);
        return p.alive ? { av: p, t: p.first, s: p === q ? 'Quer falar com você' : l ? (l[0] ? '' : 'Você: ') + corta(l[1], 40) : B.relName(p), go: true, hot: p === q, fn: () => { UI().push(Z.tela(p.id)); } } : { av: p, t: p.first, s: 'Visto por último em ' + (p.deathYear || r.l && r.l[0] || ''), go: true, fn: () => { UI().push(Z.rele(p.id)); } }; };
      const mt = B.away(); if (q && q.age >= 11 && !mt) it.push(linha(q));
      if (mt) B.npcs(PUXA).filter(p => !p.away && p.age >= 4).sort((x, y) => (RANK[grupo(x)] ?? 9) - (RANK[grupo(y)] ?? 9) || (y.bond || 0) - (x.bond || 0)).slice(0, 6).forEach(p => it.push(linha(p))); // de Marte só se fala por aqui
      const L = Object.keys(G.zc.p).map(id => B.npc(id)).filter(p => p && !vistos.has(p.id) && p.rel !== 'pet' && p.age >= 11 && ler(G, p.id).l);
      L.filter(p => p.alive && !mt && !p.away).sort((x, y) => ler(G, y.id).y - ler(G, x.id).y).slice(0, 4).forEach(p => it.push(linha(p)));
      L.filter(p => !p.alive).sort((x, y) => (y.deathYear || 0) - (x.deathYear || 0)).slice(0, 3).forEach(p => it.push(linha(p)));
      if (it.length) { const n = v.items.findIndex(x => x && x.note); v.items.splice(n < 0 ? v.items.length : n, 0, { h: 'Conversas de vocês' }, ...it); }
    } catch (e) { console.error('conversa zap', e); }
    return v;
  };
}

// ---------- quem já foi: reler, escrever, regar as plantas ----------
const DONA = ['Dalva', 'Ivone', 'Marli', 'Jussara', 'Neusa', 'Tereza'];
Z.rele = id => () => {
  const G = B.G, p = B.npc(id), r = ler(G, id); if (!p) return null; const l = r.l;
  if (!l) return { title: p.first, items: [{ empty: 'Esta conversa não ficou guardada.' }] };
  const z = l[2] === 'zap' || l[2] === 'marte', de = r.h ? `A última conversa de ${r.h} com você` : 'A última conversa de vocês', nota = p.alive ? '' : r.h ? `${p.first} guardou esta conversa. Agora ela é sua, vista do outro lado.` : 'Era a última, e parecia uma qualquer.';
  return { title: p.first, top: topo(p.alive ? p : Object.assign({}, p, { alive: true }), `${l[0]} · ${r.h ? 'você tinha ' + B.anos(Math.max(0, r.ha || 0)) : 'você tinha ' + B.anos(l[1])}`) + cena([[2, de + '.'], ...l[3]], z) + (nota ? `<p class="note">${esc(nota)}</p>` : ''), items: r.c ? [{ h: 'Depois' }, { icon: '💬', t: 'Ver o que você escreveu', s: B.num(r.w[0]) + (r.w[0] === 1 ? ' mensagem' : ' mensagens'), go: true, fn: () => { UI().push(cartas(id)); } }] : [] };
};
const cartas = id => () => { const G = B.G, p = B.npc(id), r = ler(G, id); if (!p) return null; return { title: p.first, top: topo(p, 'Depois') + cena(r.c || [], true, 1e9, '✓'), items: [] }; };
const escreveM = (G, p) => async () => {
  const r = reg(G, p.id), w = r.w || [0, 0, 0], c = ctx(G, p, 'zap');
  if (w[1] === G.year) return { t: 'A mensagem deste ano já foi. Um traço só.', icon: '✓' };
  const n0 = hash(p.id + G.year), L = [0, 3, 7].map(k => Z.MORTO[(n0 + k) % Z.MORTO.length]); if ((r.m || []).some(m => /^pr:/.test(m[0]))) L[2] = Z.MORTOP[n0 % 2];
  const i = await UI().modal({ icon: '💬', title: p.first, text: `O telefone ${B.gp(p, 'dele', 'dela')} não existe mais. A conversa, sim. O que você escreve?`, choices: L.map(t => ({ t: X(t, c) })).concat([{ t: 'Fechar o celular' }]) });
  if (i == null || i > 2) return null;
  r.w = [w[0] + 1, G.year, w[2]]; const t = X(L[i], c); r.c = (r.c || []).concat([[0, t]]).slice(-4); B.stat('hap', 3);
  const fase = w[2] || 0, morta = G.year - (p.deathYear || G.year), dona = DONA[hash(p.id + 'dona') % DONA.length];
  if (r.w[0] >= 2 && morta >= 3 && fase < 3 && !r.h) { // o número já é de outra pessoa
    const v = { dono: dona }, q = Z.OUTRO[fase].map(s => X(s, c, v)), ops = Z.OUTROO[fase], j = await UI().modal({ icon: '✓✓', title: `Dois traços`, html: `<p>${esc('Você escreveu: “' + t + '” E então, pela primeira vez, dois traços.')}</p>${cena(q.map(s => [1, s]), true)}`, choices: ops.map(o => ({ t: X(o[0], c, v) })) });
    const o = ops[j] || ops[0], re = X(o[1], c, v); r.w[2] = fase + 1; r.c = [[1, corta(q[fase === 0 ? 2 : 1], 110)], [0, X(o[0], c, v)], [1, re]]; B.stat('hap', 6); enxuga(G);
    if (fase === 0) B.memory(`Alguém respondeu do antigo número de ${p.first}`, '💬', p.id);
    return { keep: true, t: `Alguém respondeu do antigo número de ${p.first}. Chama-se ${dona}. “${re}”`, icon: '💬', c: 'good' };
  }
  enxuga(G); return { keep: true, nolog: true, t: `“${t}” ${B.pick(w[0] ? Z.TRACO : Z.TRACO.slice(0, 2))}`, icon: '✓' };
};
const PERTO = ['mae', 'pai', 'avo', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'melhoramigo', 'neto', 'tio', 'enteado'];
const vp0 = P.viewPerson;
P.viewPerson = id => {
  const v = vp0(id), p = B.npc(id), G = B.G; if (!v || !p || p.alive || p.rel === 'pet' || p.cause === 'fugiu' || !v.items || !G) return v;
  try {
    const r = ler(G, id), pl = (r.m || []).find(m => m[0] === 'pr:plant');
    if (r.l) v.items.push({ icon: '📖', t: r.h ? 'Ler a última conversa de vocês, do lado de lá' : 'Reler a última conversa', s: `De ${r.l[0]}`, go: true, fn: () => { UI().push(Z.rele(id)); } });
    if (pl) v.items.push({ icon: '🪴', t: 'Regar as plantas', s: 'Você prometeu', dis: !!B.used('zcpl_' + id), fn: () => UI().act(() => { if (!B.limit('zcpl_' + id, 1)) return null; B.stat('hap', 4); B.stat('karma', 1); const n = (pl[2] || 0); pl[2] = n + 1; if (n === 0) { st(G).k[0]++; B.memory(`Ficou com as plantas de ${p.first}`, '🪴', id); } return { keep: true, t: X(Z.PLANTAS[n % Z.PLANTAS.length], ctx(G, p, 'vivo')), icon: '🪴', c: 'good' }; }) });
    if (G.me.age >= 11 && !G.prison && PERTO.includes(p.rel) && (p.deathAge ?? p.age) >= 11 && (r.l || r.w || G.year - (p.deathYear || 0) <= 3)) v.items.push({ icon: '💬', t: 'Mandar mensagem mesmo assim', s: r.w && r.w[1] === G.year ? 'Enviada. Um traço só' : 'Uma por ano', fn: () => UI().act(escreveM(G, p)) });
  } catch (e) { console.error('conversa saudade', e); }
  return v;
};
// quando alguém com quem você conversava morre: uma linha, e só
const od0 = B.onNpcDeath;
B.onNpcDeath = function (p, cause) {
  const out = od0 ? od0.apply(this, arguments) : undefined;
  try {
    const G = B.G, r = G && G.zc && p && p.rel !== 'pet' && G.zc.p && G.zc.p[p.id]; if (!r || G.dead) return out;
    const c = ctx(G, p, 'vivo'), pr = (r.m || []).find(m => /^pr:/.test(m[0])), d = pr && Z.PR[pr[0].slice(3)];
    if (d) { if (pr[0] !== 'pr:plant') { st(G).k[1]++; } if (d.morto && G.me.age >= 10) B.log(X(d.morto, c)); }
    else if (r.l && G.year - r.l[0] <= 2 && (RANK[c.gr] ?? 9) <= 2 && G.me.age >= 10 && c.pa >= 5) { const u = r.l[3].filter(x => x[0] === 1 && !/^@s|^👍/.test(x[1])).pop(); if (u) B.log(`A última coisa que ${p.first} te disse foi: ${asp(corta(u[1], 95))}`); }
    if (r.m) { r.m = r.m.filter(m => /^pr:/.test(m[0])); if (!r.m.length) delete r.m; }
  } catch (e) { console.error('conversa morte', e); }
  return out;
};

// ---------- a sua morte e quem vem depois ----------
B.DEATH.push({ id: 'zc', order: 40, html: G => {
  const z = G.zc; if (!z || !z.p) return '';
  const L = Object.keys(z.p).map(id => ({ p: G.npcs.find(x => x.id === id), r: z.p[id] })).filter(x => x.p && x.p.alive && x.p.rel !== 'pet' && x.r.l && (RANK[grupo(x.p)] ?? 9) <= 3).sort((a, b) => (RANK[grupo(a.p)] - RANK[grupo(b.p)]) || (b.p.bond || 0) - (a.p.bond || 0)).slice(0, 3);
  const it = L.map(({ p, r }) => { const eu = r.l[3].filter(x => x[0] === 0 && x[1].length > 3).pop(), ela = eu && r.l[3].slice(r.l[3].lastIndexOf(eu)).find(x => x[0] === 1 && !/^@s|^👍/.test(x[1])); return eu ? `<p>A ${esc(p.first)} <small>(${esc(B.relName(p).toLowerCase())}, ${r.l[0]})</small>: ${esc(asp(corta(eu[1], 90)))}${ela ? ` <small>Ouviu de volta: ${esc(asp(corta(ela[1], 80)))}</small>` : ''}</p>` : ''; }).filter(Boolean);
  const [c, q, g, v] = z.k || [0, 0, 0, 0], s = [];
  if (c + q) s.push(c + q === 1 && c === 0 ? 'Prometeu uma coisa e não cumpriu.' : `Prometeu ${c + q === 1 ? 'uma coisa' : c + q + ' coisas'} e cumpriu ${c === 0 ? 'nenhuma' : c === c + q ? (c === 1 ? 'essa' : 'todas') : c}.`);
  if (g) s.push(g === 1 ? 'Um segredo ficou bem guardado.' : `${g} segredos ficaram bem guardados.`); if (v) s.push(v === 1 ? 'Um escapou pela sua boca.' : `${v} escaparam pela sua boca.`);
  if (!it.length && !s.length) return '';
  return `<div class="zc-fim">${it.length ? `<h5>💬 A última coisa que você disse</h5>${it.join('')}` : ''}${s.length ? `<p><small>${s.join(' ')}</small></p>` : ''}</div>`;
} });
B.on('newLife', (G, legado, old) => {
  SS.clear(); if (!legado || !old || !old.zc || !old.zc.p) return;
  try {
    const eu = old.npcs.find(x => x.first === G.me.first && x.g === G.me.g && ['filho', 'neto', 'enteado', 'sobrinho'].includes(x.rel) && x.alive && old.zc.p[x.id]), r = eu && old.zc.p[eu.id]; if (!r || !r.l) return;
    const m = G.npcs.find(x => !x.alive && x.first === old.me.first && x.g === old.me.g && x.deathAge === old.me.age); if (!m) return;
    const z = st(G); z.p[m.id] = { y: r.l[0], h: old.me.first, ha: Math.max(0, eu.age - (old.year - r.l[0])), l: [r.l[0], eu.age, r.l[2], r.l[3].filter(x => x[0] !== 2).map(x => [1 - x[0], x[1]])] };
    m.deathYear = m.deathYear || old.year;
  } catch (e) { console.error('conversa herança', e); }
}, 70);
// quem está querendo falar com você entra no diário, se você nunca abriu uma conversa. O item não aparece em menu nenhum
const deQuem = G => (G.de && G.de.o === 'zc' ? B.npc((G.zc || {}).cv) : chamando(G));
B.addMenu('convite', { id: 'zc', item: G => { const p = deQuem(G); return p && p.alive && !p.away ? Z.item(p) : null; } });
if (B.sys.descoberta) {
  const DE = B.sys.descoberta, F = f => G => { const p = chamando(G); if (!p) return ''; st(G).cv = p.id; return f(p, G); };
  DE.add({ id: 'zc', de: ['convite', 'zc'], ja: G => Object.values((G.zc && G.zc.p) || {}).some(r => r && r.y), ok: G => (G.me.age >= 8 && chamando(G) && chamando(G).age >= 5 ? 3 : 0), t: [
    F(p => `💬 ${DE.nome(p)} começou uma frase, parou no meio e disse “depois eu conto”. Faz uma semana que é depois.`),
    F((p, G) => (canalDe(G, p) === 'zap' ? `💬 ${DE.nome(p)} digitou, apagou e digitou de novo. Quarenta minutos depois chegou a mensagem: “oi”.` : `💬 ${DE.nome(p)} ficou com a mão na maçaneta mais tempo do que uma porta precisa.`)),
    F((p, G) => (p.age < 16 || canalDe(G, p) === 'zap' ? '' : `💬 ${DE.nome(p)} pôs duas xícaras na mesa, sentou e ficou olhando para a que sobrou.`))
  ] });
}
Object.assign(Z, { _gaveta: gaveta, st, ctx, genio, jeito, abre, canalDe, grupo, _SS: SS, olha, X, vencidas });
})();
