/* BoboLife — nada se perde (prefixo sg_): a pergunta quando a vida andou em dois lugares, a vida de reserva e a cópia que se leva embora.
   Quem decide se há pergunta é js/cloud.js; aqui ficam as frases, o armário da reserva e os arquivos. Não guarda nada em G.

   RESERVA. bobolife.sg.copia = { t, q: resumo, z: gzip (ou g: texto; se não couber, tudo apertado como em js/core.js), o: primeira vida do E se? }. É uma só: a última vida que saiu do lugar.
     Se faltar espaço, ela sai antes do save (js/sys/ese.js, solta).
   CÓPIA. Arquivo .json { jogo, v, quem, quando, soma, z | d } ou código BOBO2:soma:gzip; o código antigo BOBO1: continua abrindo.
     O que vem de fora é dado: passa por limpa (nada de < > " em texto nenhum), confere e ensaia antes de tomar o lugar de alguém. */
'use strict';
(function () {
const B = window.B; if (!B || !B.store) return;
const SE = (B.sys = B.sys || {}).seguro = {}, UI = () => B.ui, CL = () => B.cloud;
const COPIA = 'bobolife.sg.copia', ORIG = 'bobolife.ese.orig', LIM = 12e6;
const LS = () => { try { return window.localStorage; } catch (e) { return null; } }, cru = k => { try { return LS().getItem(k); } catch (e) { return null; } };
const anos = n => B.anos(n), dia = t => { const d = new Date(t); return `${d.getDate()}/${d.getMonth() + 1}`; }, hora = t => { const d = new Date(t); return `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}`; };
const quando = t => (!t ? '' : dia(t) === dia(Date.now()) ? `Salva hoje, às ${hora(t)}` : `Salva em ${dia(t)}, às ${hora(t)}`);
const gzip = async s => { try { return CL() && CL().zip ? await CL().zip(s) : null; } catch (e) { return null; } };

// ======================================================================
// A VIDA DE RESERVA
// ======================================================================
// fala: se não couber de jeito nenhum, oferece o arquivo antes de seguir
SE.guarda = async (s, orig, fala) => {
  let g = null; try { g = JSON.parse(s); } catch (e) { return false; } const q = CL().quem(g); if (!q) return false;
  const z = await gzip(s), o = orig && g.zs && g.zs.par ? await gzip(orig) : null;
  const pac = c => JSON.stringify(Object.assign({ t: Date.now(), q: { n: q.n, a: q.a, d: q.d } }, c, o ? { o } : {})), a = pac(z ? { z } : { g: s }); let b = null;
  for (const k of ['', 0, 1, 2]) { // uma vida vale mais que o retrato de uma porta (js/sys/ese.js)
    try { if (k !== '') LS().removeItem('bobolife.ese.' + k); LS().setItem(COPIA, a); return true; } catch (e) { /* tenta apertada (js/core.js), que é a metade */ }
    try { LS().setItem(COPIA, b = b || B.store.aperta(pac({ g: s }))); return true; } catch (e) { /* tenta com mais espaço */ }
  }
  if (fala && await UI().confirm('A reserva não coube', `${q.n}, com ${anos(q.a)}, não coube de reserva neste aparelho. Quer guardar uma cópia fora daqui antes de seguir?`, 'Guardar uma cópia', 'Seguir sem ela', '💾')) await SE.leva({ s, g, n: q.n, a: q.a, d: q.d }, orig);
  return false;
};
// a frase das confirmações de "nova vida"
B.adeus = s => {
  s = s || B.G || B.loadSave(); if (!s || !s.me) return 'A vida de agora sai do lugar.'; const n = s.me.first, i = anos(s.me.age), r = SE.reserva();
  if (s.dead || s.me.age < 5) return `A vida de ${n}, com ${i}, será perdida.`;
  return `${n}, com ${i}, sai do lugar e fica de reserva em Ajustes${r && r.q.n !== n ? `, na vaga que era de ${r.q.n}` : ''}.`;
};
// uma vida em andamento que deu lugar a outra por um toque: recém-nascido não ocupa a vaga
SE.saiu = (s, orig) => { let g = null; try { g = JSON.parse(s); } catch (e) { return; } if (g && g.me && !g.dead && g.me.age >= 5) SE.guarda(s, orig, 1); };
SE.reserva = () => { const s = cru(COPIA); if (!s) return null; try { const c = JSON.parse(B.store.abre(s)); return c && c.q && (c.z || c.g) ? c : null; } catch (e) { return null; } };
const agora = () => { const s = CL().texto(); if (!s) return null; try { const g = JSON.parse(s); return g && g.me ? { s, g, n: g.me.first, a: g.me.age, d: !!g.dead } : null; } catch (e) { return null; } };
const poe = async (g, orig) => { const a = agora(), o = cru(ORIG); if (a) await SE.guarda(a.s, o, 1); else { try { LS().removeItem(COPIA); } catch (e) { /* nada */ } } CL().grava(g, orig); UI().close(); B.G = null; B.screens.title(); };
const saida = a => (a ? ` ${a.n}, com ${anos(a.a)}, sai do lugar e fica de reserva em Ajustes.` : '');
SE.volta = async () => {
  const c = SE.reserva(); if (!c) return; if (B.G) B.save(); const a = agora();
  if (!await UI().confirm(`Voltar para ${c.q.n}?`, `${c.q.n}, com ${anos(c.q.a)}, volta de onde parou.${saida(a)}`, 'Voltar', 'Agora não', '🕰️')) return;
  try { const g = JSON.parse(c.z ? await CL().unzip(c.z) : c.g), o = c.o ? await CL().unzip(c.o) : null; if (!g || !g.me) throw 0; await poe(g, o); UI().toast(`${c.q.n} voltou. É só continuar.`, '🕰️'); }
  catch (e) { UI().toast('A reserva não abriu. Nada mudou.', '⚠️'); }
};

// ======================================================================
// A PERGUNTA: 'la' = segue a de lá · 'aqui' = fica a desta tela. A que sai vira a reserva
// o.limpo: a de lá é a continuação desta, então seguir com ela não deixa nada para trás
// ======================================================================
SE.pergunta = async (de, a, l, o = {}) => {
  const onde = de === 'aba' ? 'Em outra aba' : 'Em outro aparelho', res = o.limpo ? '' : ' A que você deixar fica de reserva em Ajustes.', fica = a.d ? `Ficar na despedida de ${a.n}` : `Ficar com ${a.n}, ${anos(a.a)}`;
  let title = 'Esta vida andou em outro lugar', text, L; // L: [rótulo, resposta], a primeira é a sugerida
  if (!l) { title = 'Esta vida saiu do lugar'; text = `Em outra aba, ${a.n} deu lugar a uma vida nova.`; L = [[fica, 'aqui'], ['Ir para o início', 'la']]; }
  else if (l.v === a.v && l.p !== a.p) { text = `${onde}, ${a.n} ${l.p ? `foi viver o outro caminho e está com ${anos(l.a)}` : 'voltou para a primeira vida'}.${res}`; L = [[l.p ? `Continuar com ${anos(l.a)}` : 'Voltar para a primeira', 'la'], [`Ficar aqui, com ${anos(a.a)}`, 'aqui']]; }
  else if (l.v === a.v && l.y !== a.y) { text = l.y > a.y ? `${onde}, ${a.n} já ${l.d ? `viveu até o fim, aos ${l.a}` : `tem ${anos(l.a)}`}. Aqui, ${o.limpo ? 'parou nos' : 'tem'} ${a.a}.${res}` : `${onde}, ${a.n} está com ${anos(l.a)}. Aqui, com ${a.a}.${res}`; L = [[l.d ? 'Ir para a despedida' : `Continuar com ${anos(l.a)}`, 'la'], [`Ficar com ${anos(a.a)}`, 'aqui']]; if (l.y < a.y) { L.reverse(); if (!l.d) L[1][0] = `Voltar para ${anos(l.a)}`; } }
  else if (l.v === a.v) { text = `${a.n} andou em dois lugares no mesmo ano, e as duas vidas estão com ${anos(a.a)}.${res}`; L = [['Ficar com a daqui', 'aqui', quando(o.ta)], [de === 'aba' ? 'Continuar com a da outra aba' : 'Continuar com a do outro aparelho', 'la', quando(o.tl)]]; }
  else if (l.l.includes(a.k)) { text = `${onde}, a família já seguiu: agora é a vez de ${l.n}, com ${anos(l.a)}. Aqui ainda é ${a.n}.${res}`; L = [[`Continuar com ${l.n}`, 'la'], [fica, 'aqui']]; }
  else { title = 'Duas vidas, um lugar só'; text = `${onde} está ${l.d ? `a despedida de ${l.n}, que viveu ${anos(l.a)}` : `${l.n}, com ${anos(l.a)}`}. Aqui, ${a.d ? `a despedida de ${a.n}, que viveu ${a.a}` : `${a.n}, com ${a.a}`}.${res}`; L = [[l.d ? `Ir para a despedida de ${l.n}` : `Continuar com ${l.n}, ${anos(l.a)}`, 'la'], [fica, 'aqui']]; if (a.a > l.a && !a.d) L.reverse(); }
  const i = await UI().modal({ icon: '🔀', title, text, choices: L.map((x, k) => ({ t: x[0], sub: x[2] || (o.limpo && x[1] === 'aqui' ? `A de ${anos(l.a)} vai para a reserva, em Ajustes` : ''), cls: k ? '' : 'primary' })) });
  return (L[i] || L[0])[1];
};

// ======================================================================
// LEVAR EMBORA
// ======================================================================
const soma = s => { let a = 0x811c9dc5, b = s.length; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = (b * 33 + c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const b64 = s => btoa(unescape(encodeURIComponent(s))), de64 = s => decodeURIComponent(escape(atob(s)));
SE.pacote = async (outra, orig) => {
  if (B.G && !outra) B.save(); const a = outra || agora(), par = a && a.g.zs && a.g.zs.par, d = JSON.stringify({ vida: a ? a.s : null, primeira: par ? (outra ? orig : cru(ORIG)) : null, meta: JSON.stringify(B.meta) }), z = await gzip(d), s = soma(d), quem = a ? `${a.n}, ${anos(a.a)}` : 'Conquistas e suas vidas';
  const lim = quem.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
  return { quem, a, nome: `bobolife-${lim}.json`, arquivo: JSON.stringify(Object.assign({ jogo: 'BoboLife', v: 1, quem, quando: new Date().toISOString(), soma: s }, z ? { z } : { d })), codigo: z ? `BOBO2:${s}:${z}` : 'BOBO1:' + b64(a ? a.s : 'null') };
};
let DL; // a plataforma do artefato só entrega arquivo por aqui; fora dela, o link comum
const downloads = async () => { if (DL !== undefined) return DL; DL = null; try { if (window.claude && window.claude.use) DL = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 4000))]); } catch (e) { DL = null; } return DL; };
const baixa = async (nome, txt) => {
  if (DL) { try { await DL.save({ filename: nome, data: txt }); return 'Arquivo salvo.'; } catch (e) { return e && e.code === 'declined' ? '' : null; } }
  if (window.claude && window.claude.use) return null;
  try { const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = nome; a.rel = 'noopener'; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); return 'Arquivo salvo nos downloads.'; } catch (e) { return null; }
};
const copia = async txt => { try { await navigator.clipboard.writeText(txt); return 'Código copiado. Cole num bloco de notas ou mande para você.'; } catch (e) { return null; } };
SE.leva = async (outra, orig) => {
  await downloads(); const P = await SE.pacote(outra, orig), arq = !!DL || !(window.claude && window.claude.use); let feito = null;
  const c = [arq ? { t: 'Salvar arquivo', cls: 'primary', fx: () => { feito = baixa(P.nome, P.arquivo); } } : null, { t: 'Copiar código', cls: arq ? '' : 'primary', fx: () => { feito = copia(P.codigo); } }, { t: 'Cancelar', cls: 'ghost' }].filter(Boolean);
  await UI().modal({ icon: '📤', title: 'Guardar uma cópia', text: `${P.a ? `A vida de ${P.a.n}, com ${anos(P.a.a)}, as` : 'As'} conquistas e o álbum das suas vidas. Serve para abrir em outro aparelho, ou só para dormir em paz.`, choices: c });
  if (!feito) return; const t = await feito; if (t === null) UI().info('Não deu', 'Este navegador não deixou. Tente a outra opção.', '⚠️'); else if (t) UI().toast(t, '📤');
};
SE.codigo = async () => { const P = await SE.pacote(); return copia(P.codigo); };

// ---------- abrir ----------
// texto que vem de fora: sem < e >, aspas retas viram curvas (em par), e chave estranha não entra
const limpa = v => {
  let n = 0;
  const tx = s => { let k = 0; return s.replace(/[<>"\u0000-\u0008\u202a-\u202e\u2066-\u2069]/g, c => (c === '<' ? '‹' : c === '>' ? '›' : c === '"' ? (k++ % 2 ? '”' : '“') : '')); };
  const anda = (x, f) => {
    if (++n > 3e6 || f > 40) throw new Error('fundo');
    if (typeof x === 'string') return tx(x); if (!x || typeof x !== 'object') return x; if (Array.isArray(x)) return x.map(y => anda(y, f + 1));
    const o = {}; for (const k of Object.keys(x)) if (!/[<>"'&`\s]/.test(k) || /^[^<>"&`]{1,120}$/.test(k)) { if (!['__proto__', 'constructor', 'prototype'].includes(k)) o[k] = anda(x[k], f + 1); } return o;
  };
  return anda(v, 0);
};
const num = v => typeof v === 'number' && isFinite(v), inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, isO = v => !!v && typeof v === 'object' && !Array.isArray(v);
// a vida tem o formato de uma vida? campo novo de versão futura passa; campo conhecido de outro tipo, não
const confere = g => {
  if (!isO(g) || !isO(g.me)) return false; const m = g.me, tipo = v => (Array.isArray(v) ? 'l' : v === null ? 'n' : typeof v);
  if (typeof m.first !== 'string' || !m.first.trim() || !/^[mf]$/.test(m.g) || !inteiro(m.age, 0, 150) || !['hap', 'hea', 'int', 'look'].every(k => num(m[k]))) return false;
  if (!Array.isArray(m.traits) || !m.traits.every(t => Object.keys(B.TRAITS).includes(t)) || !inteiro(g.year, 1000, 99999) || !inteiro(g.birthYear ?? g.year, 1000, 99999) || !inteiro(g.gen ?? 1, 1, 9999) || !num(g.money) || !Object.keys(B.COUNTRIES).includes(g.country) || typeof g.city !== 'string') return false;
  if (!Array.isArray(g.npcs) || g.npcs.length > 5000 || !g.npcs.every(p => isO(p) && typeof p.id === 'string' && typeof p.first === 'string' && ['string', 'undefined'].includes(typeof (p.last ?? undefined)) && typeof p.rel === 'string' && num(p.age) && Math.abs(p.age) < 1000)) return false;
  if (!Array.isArray(g.log) || !g.log.length || !g.log.every(b => isO(b) && num(b.age) && num(b.year) && Array.isArray(b.items) && b.items.every(i => isO(i) && typeof i.t === 'string'))) return false;
  const base = B.freshState(); return Object.keys(base).every(k => { const a = tipo(base[k]), b = tipo(g[k]); return g[k] === undefined || a === b || (a === 'n' && (b === 'object' || b === 'string' && !['prison', 'job', 'dead'].includes(k))) || (a !== 'object' && a !== 'l' && a !== 'n' && b === 'boolean'); });
};
// nome gigante, vazio ou invisível não quebra tela nem trava o desenho; atributo fica entre 0 e 100
const apara = g => { const m = g.me, base = B.freshState(), nm = (p, k, z) => { if (typeof p[k] === 'string' && p[k].length > 40) p[k] = B.digitado(p[k], 40) || z; }; m.first = B.digitado(m.first, 40) || 'Alex'; nm(m, 'last', ''); ['hap', 'hea', 'int', 'look'].forEach(k => { m[k] = B.clamp(Math.round(m[k])); }); for (const p of g.npcs) { nm(p, 'first', 'Alguém'); nm(p, 'last', ''); } if (!isO(m.av)) delete m.av;
  for (const k of Object.keys(g)) if (!(k in base) && g[k] != null && typeof g[k] !== 'object' && (/^[a-z]{2}$/.test(k) || Math.abs(g[k]) > 1e21)) delete g[k]; return g; }; // duas letras é gaveta de pacote: sempre um objeto
const chaves = o => (isO(o) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => /^[\w-]{1,40}$/.test(k) && v != null && JSON.stringify(v).length < 300).slice(0, 3000)) : {}); // conquistas e desafios vencidos
// lápide torta deixaria a estante inteira sem abrir: entra só a que tem os tipos certos e abre sozinha
const lapide = l => { const t = (v, ...T) => v == null || T.includes(typeof v); if (!isO(l) || typeof l.name !== 'string' || !(l.name = B.digitado(l.name, 80)) || !inteiro(l.age, 0, 200) || !inteiro(l.born, 0, 99999) || !inteiro(l.died, 0, 99999) || !num(l.nw)) return false; if (!['cause', 'title', 'icon', 'fam', 'dream', 'dl', 'g'].every(k => t(l[k], 'string')) || !['kids', 'gen', 'fame', 'real', 'cpi'].every(k => l[k] == null || num(l[k])) || !(l.av == null || isO(l.av)) || !(l.moments == null || (Array.isArray(l.moments) && l.moments.length < 60 && l.moments.every(m => isO(m) && typeof m.t === 'string' && num(m.age))))) return false; try { return !!B.screens.viewGrave(l) && JSON.stringify(l).length < 60000; } catch (e) { return false; } };
// abre a vida às escondidas e pede o que a tela vai pedir. Se algo quebrar, é melhor saber agora
const ensaia = g => {
  const G0 = B.G; try { B.G = B.migra ? B.migra(JSON.parse(JSON.stringify(g))) : g; B.avatar(B.G.me); B.netWorth(); UI().status(); B.screens.sheetMe(); B.screens.viewTree(); for (const p of B.G.npcs) B.relName(p); for (const k of ['career', 'assets', 'people', 'acts']) B.sys[k].view(); JSON.stringify(CL().quem(B.G)); return true; } catch (e) { return false; } finally { B.G = G0; }
};
const NAO = { outro: ['Isto não é uma cópia', 'O jogo não reconheceu este conteúdo como uma vida do BoboLife. Nada mudou.'], ruim: ['Cópia estragada', 'Falta um pedaço, ou alguém mexeu nela. Se tiver outra, tente a outra. Nada mudou.'], nova: ['Cópia do futuro', 'Ela saiu de uma versão mais nova do jogo. Recarregue a página e tente de novo. Nada mudou.'], cheio: ['Não coube', 'O navegador está sem espaço para esta vida. Nada mudou.'] };
const unzipLim = async z => { // um arquivo pequeno não pode virar um gigante na memória
  if (typeof DecompressionStream === 'undefined') return CL().unzip(z, LIM);
  const r = new Blob([Uint8Array.from(atob(z), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(), P = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > LIM) throw new Error('grande'); P.push(value); } return new Blob(P).text();
};
// lê o conteúdo e devolve { g, primeira, meta } ou { erro }
SE.le = async txt => {
  txt = String(txt || '').trim().replace(/^\uFEFF/, ''); if (!txt || txt.length > LIM) return { erro: 'outro' };
  let d = null, s = null, m;
  try {
    if (/^BOBO1:/.test(txt)) { try { return fecha(JSON.parse(de64(txt.slice(6).replace(/\s+/g, ''))), null, null); } catch (e) { return { erro: 'ruim' }; } }
    if ((m = /^BOBO2:([a-z0-9]+):([\sA-Za-z0-9+/=]+)$/.exec(txt))) { s = m[1]; d = await unzipLim(m[2].replace(/\s+/g, '')); }
    else if (/^BOBO\d/.test(txt)) return { erro: /^BOBO[3-9]/.test(txt) ? 'nova' : 'ruim' };
    else if (txt[0] === '{') {
      let j; try { j = JSON.parse(txt); } catch (e) { return { erro: /"jogo"\s*:\s*"BoboLife"/.test(txt.slice(0, 200)) ? 'ruim' : 'outro' }; }
      if (j.jogo !== 'BoboLife') return isO(j.me) && Array.isArray(j.npcs) ? fecha(j, null, null) : { erro: 'outro' };
      if (!(j.v <= 1)) return { erro: 'nova' }; s = j.soma; d = typeof j.z === 'string' ? await unzipLim(j.z) : j.d;
    } else return { erro: 'outro' };
    if (typeof d !== 'string' || soma(d) !== s) return { erro: 'ruim' };
    const j = JSON.parse(d); return fecha(j.vida ? JSON.parse(j.vida) : null, j.primeira ? JSON.parse(j.primeira) : null, j.meta ? JSON.parse(j.meta) : null);
  } catch (e) { return { erro: 'ruim' }; }
};
const fecha = (g, p, m) => {
  try {
    g = g ? limpa(g) : null; if (isO(g)) { const base = B.freshState(); for (const k of Object.keys(base)) if (g[k] === null && base[k] !== null) delete g[k]; } m = m ? limpa(m) : null; p = p ? limpa(p) : null;
    if (g && (!confere(g) || !ensaia(apara(g)))) return { erro: 'ruim' }; if (!g && !m) return { erro: 'outro' };
    if (p && !(g && g.zs && g.zs.par && typeof p.id === 'string' && /^[^"\\]+$/.test(p.id) && p.id === g.zs.id && confere(p.g) && apara(p.g) && p.g.dead)) p = null; if (g && g.zs && !isO(g.zs)) delete g.zs;
    if (m) { const L = Array.isArray(m.cemetery) ? m.cemetery : []; m = { ach: chaves(m.ach), cemetery: L.slice(0, 60).filter(lapide), lives: inteiro(m.lives, 0, 1e5) ? m.lives : 0, challenges: chaves(m.challenges), cl: B.sys.vidas ? B.sys.vidas.valida(m.cl) : {} }; }
    return { g, primeira: p ? `{"id":"${p.id}","g":${JSON.stringify(p.g)}}` : null, meta: m };
  } catch (e) { return { erro: 'ruim' }; }
};
SE.abre = async txt => {
  const r = await SE.le(txt); if (r.erro) { await UI().info(NAO[r.erro][0], NAO[r.erro][1], '⚠️'); return false; }
  if (B.G) B.save(); const a = agora(), m = r.meta, tem = B.meta.ach || {}, cv = new Set((B.meta.cemetery || []).map(CL().lapide));
  const nA = m ? Object.keys(m.ach).filter(k => !tem[k]).length : 0, nL = m ? m.cemetery.filter(l => !cv.has(CL().lapide(l))).length : 0, nV = m ? Object.keys(m.cl).filter(k => /^[vc][0-9a-z]{5}$/.test(k) && !((B.meta.cl || {})[k])).length : 0, mais = [nA ? `${nA} conquista${nA > 1 ? 's' : ''}` : '', nL ? `${nL} lápide${nL > 1 ? 's' : ''}` : '', nV && !nL ? `${nV} vida${nV > 1 ? 's' : ''} no álbum` : ''].filter(Boolean).join(' e ');
  const n = r.g && r.g.me.first, c = [r.g ? { t: `Abrir a vida de ${n}`, cls: 'primary' } : null, mais ? { t: r.g ? 'Abrir com tudo que veio junto' : 'Somar às minhas', sub: mais, cls: r.g ? '' : 'primary' } : null, { t: 'Cancelar', cls: 'ghost' }].filter(Boolean);
  if (c.length < 2) { await UI().info('Nada de novo', 'O que há nesta cópia já está aqui.', '📥'); return false; }
  const i = await UI().modal({ icon: '📥', title: r.g ? `${n}, ${anos(r.g.me.age)}` : 'Conquistas e suas vidas', text: r.g ? `${r.g.dead ? `${n} já viveu até o fim; dá para rever a despedida e seguir com a família.` : `${n} volta de onde a cópia foi feita.`}${saida(a)}` : 'Esta cópia não tem uma vida em andamento.', choices: c });
  if (i === c.length - 1) return false;
  if (mais && i === (r.g ? 1 : 0)) { CL().junta({ ach: m.ach, cemetery: m.cemetery, lives: Math.max(m.lives, B.meta.lives || 0), challenges: m.challenges, cl: m.cl }); B.saveMeta(); }
  if (r.g) await poe(r.g, r.primeira); else UI().refresh();
  UI().toast(r.g ? `${n} chegou. É só continuar.` : 'Somado.', '📥'); return true;
};
let campo = null;
const escolhe = () => {
  if (campo) campo.remove(); campo = document.createElement('input'); campo.type = 'file'; campo.accept = '.json,.txt,application/json,text/plain'; campo.style.display = 'none'; campo.id = 'sgArq'; document.body.appendChild(campo);
  campo.onchange = async () => { const f = campo.files && campo.files[0]; campo.remove(); campo = null; if (!f) return; let t = ''; try { t = f.size > LIM ? '' : await f.text(); } catch (e) { t = ''; } SE.abre(t); };
  campo.click();
};
SE.traz = async () => {
  let cola = false; await UI().modal({ icon: '📥', title: 'Abrir uma cópia', text: 'Um arquivo ou um código guardado pelo jogo. Antes de trocar qualquer coisa, eu pergunto.', choices: [{ t: 'Escolher arquivo', cls: 'primary', fx: () => { escolhe(); } }, { t: 'Colar código', fx: () => { cola = true; } }, { t: 'Cancelar', cls: 'ghost' }] });
  if (!cola) return; const v = await UI().ask('Colar código', 'Ele começa com BOBO.', '', { icon: '📥', max: LIM, placeholder: 'BOBO2:...' }); if (v) await SE.abre(v);
};

if (B.addMenu && B.cloud && B.cloud.texto) { // sem js/cloud.js (testes no node) não há o que oferecer
  B.addMenu('cfg', { id: 'sg_leva', order: 90, prison: true, space: true, item: () => ({ aj: 'dados', ord: 1, icon: '📤', t: 'Guardar uma cópia', s: 'A vida inteira num arquivo ou num código', busca: 'exportar backup copiar codigo save arquivo levar outro aparelho salvar trocar mudar novo celular', fn: () => SE.leva() }) });
  B.addMenu('cfg', { id: 'sg_traz', order: 91, prison: true, space: true, item: () => ({ aj: 'dados', ord: 2, icon: '📥', t: 'Abrir uma cópia', s: 'De um arquivo ou de um código', busca: 'importar backup colar codigo save arquivo restaurar', fn: SE.traz }) });
  B.addMenu('cfg', { id: 'sg_volta', order: 92, prison: true, space: true, item: () => { const c = SE.reserva(); return c && { aj: 'dados', ord: 3, icon: '🕰️', t: 'Voltar para a vida de antes', s: `${c.q.n}, ${anos(c.q.a)}. Saiu do lugar em ${dia(c.t)}`, busca: 'desfazer recuperar reserva outra versao perdi', fn: SE.volta }; } });
}
})();
