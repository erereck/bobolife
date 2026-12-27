/* BoboLife — menus arrumados: seções por intenção, dobras, "Pra resolver" e a busca. Prefixo mn_ · preferências em bobolife.mn.v1 */
'use strict';
(function () {
const B = window.B;
const MN = B.sys.menus = {};
const UI = () => B.ui;

// Como funciona
// - ext.js monta a tela como sempre (itens do núcleo + B.addMenu) e entrega aqui; arrange só muda a ordem, os títulos e o que fica dobrado.
// - Item dobrado continua em view.items, com hide: true: quem lê a lista (busca, robôs, outros pacotes) enxerga tudo.
// - Só vai para uma dobra o que está nomeado neste arquivo. Item de pacote desconhecido fica sempre à vista, e nada se perde: o que sobrar entra no fim da tela.
// - O que a pessoa já começou fica à vista; o que ela nunca abriu espera junto, com o nome na linha: COMECOU (Ações) e comecou (Carreira). Aceso (hot) nunca se esconde.
// - Lugar de cada pacote: A_* em Ações, M_* na Ficha, a lista "casa" em Bens. Vale começo de nome: 'dc_' serve para tudo do pacote.
const TETO = 12; // até aqui a tela não dobra nada

// ---------- dobras ----------
const PREF = 'bobolife.mn.v1';
let F = null;
const dobras = () => { if (!F) { const p = B.store.get(PREF, null); F = p && p.f && typeof p.f === 'object' ? p.f : {}; } return F; };
const aberta = k => !!dobras()[k];
const alterna = k => {
  const f = dobras(); if (f[k]) delete f[k]; else f[k] = 1;
  B.store.set(PREF, { f });
  UI().refresh();
  if (typeof document === 'undefined' || !document.querySelector) return;
  const b = document.querySelector(`#sheetBody [data-fold="${k}"]`); if (!b || !b.focus) return;
  b.focus({ preventScroll: true });
  // abriu lá embaixo: sobe a tela para o conteúdo aparecer sem precisar rolar
  const c = document.getElementById('sheetBody'), y = b.getBoundingClientRect().top - c.getBoundingClientRect().top;
  if (f[k] && y > c.clientHeight * 0.35) c.scrollTop += y - 70;
};
const nomeCurto = it => it.av && it.av.first ? it.av.first : String(it.t || '').split(/ · | \(/)[0];
const resumo = L => { const n = L.filter(x => x.t).map(nomeCurto); let s = ''; for (let i = 0; i < n.length; i++) { const p = s ? s + ', ' + n[i] : n[i]; if (p.length > 44 && s) return s + '…'; s = p; } return s; };
// põe a lista atrás de uma linha que abre e fecha; o que está aceso (hot) ou marcado com fixo: true nunca se esconde, e dobra que pouparia menos de "min" linhas não vale o toque
const dobra = (out, key, icon, t, lista, min = 2) => {
  const fora = lista.filter(x => x.hot || x.fixo), L = lista.filter(x => !x.hot && !x.fixo), n = L.filter(x => x.t).length;
  out.push(...fora);
  if (n < min) { out.push(...L); return; }
  const open = aberta(key);
  out.push({ fold: key, open, icon, t, s: open ? 'Toque para recolher' : resumo(L), r: n, fn: () => alterna(key) });
  for (const it of L) { it._f = key; it.hide = !open; if (it.t && !it.cls) it.cls = 'in'; }
  out.push(...L);
};
// uma dobra já diz o que é: dispensa o título e ganha só um respiro; se os itens saíram soltos, aí sim o título entra
const comTitulo = (out, h, L) => { if (!L.length) return; if (L[0].fold) L[0].cls = 'sep'; else out.push({ h }); out.push(...L); };
// mostra as primeiras n e dobra o resto
const primeiros = (out, L, n, key, icon, t, min = 2) => { out.push(...L.slice(0, n)); if (L.length > n) dobra(out, key, icon, t, L.slice(n), min); };

// ---------- legendas: uma linha nas telas de entrada ----------
// A frase inteira continua na tela de dentro (e na busca); aqui fica só o que ajuda a escolher. Quem não abre nada (dis, sem fn) guarda o texto todo.
const LINHA = 41;
const CURTA = { // id do item (ou _m do pacote): como a frase comprida dele encolhe sem perder o sentido
  ar: s => s.split(', que ')[0].split(', ')[0],
  gr_ficha: s => (/(\d+ mudanças?)$/.exec(s) || [0, 'Do mesmo jeito desde sempre'])[1].replace(/(mudanças?)$/, '$1 no seu jeito'), // os traços já estão no alto da ficha
  fu_mundo: s => s.replace('O jornal do ano e o que', 'O que').replace(', por enquanto sem novidade', ''),
  si_bens: s => s.replace(' com a porteira', ''),
  cx_circo: s => s.replace(' em quatro:', ':').replace(' que não obedece', ''),
  cp_casa: s => s.replace(/Visitas com [ao] corretora? [^,]+,/, 'Visitas,'),
  mq_quadro: s => s.replace(', e você tem folga para procurar', ' · você tem folga'),
  ci_top: s => s.replace(/ (municipais|gerais)(?= (este|no))/, '').replace(' a ausência', ''),
  ce_lab: s => s.replace('Junte um problema', 'Um problema'),
  mi_menu: s => s.replace(', ou abra outra coisa', '').replace('CNPJ brasileiro não vale aqui: freela', 'Freela'),
  ep_fgts_bens: s => s.replace('Conta vinculada ao trabalho: não', 'Não'),
  cs_cursos: s => s.replace(/^1 certificado\(s\)/, '1 certificado').replace('certificado(s)', 'certificados').replace(', profissões e mais', ' e profissões'),
  bl_boletim: s => s.replace(/último: aprovad[oa] (na|pelo)/, 'passou $1').replace(' de classe', ''),
  tc_menu: s => s.replace(/ · Série [A-D](?= · )/, ''),
  bz_rua: s => s.replace(/ · os vizinhos e .*/, ''),
  tr_origem: s => s.replace(' · saudade sob controle', '')
};
const TRAVA = /[\s,.;:·]+(?:(?:de|da|do|das|dos|e|o|a|os|as|que|um|uma|com|para|pra|no|na|em|por|se|te|ou)(?:[\s,.;:·]+|$))*$/i;
const cabe = (s, gente) => {
  const max = LINHA - (gente ? 1 : 0); if (s.length <= max) return s; // a linha com rosto é um pouco mais curta
  if (!gente) { const p = s.split(' · '); while (p.length > 1 && p.join(' · ').length > LINHA) p.pop(); const j = p.join(' · '); if (j.length <= LINHA) return j; s = j; }
  return s.slice(0, max).replace(/\S*$/, '').replace(TRAVA, '') + '…';
};
const SEMLEG = { // quem vinha sem legenda
  'pedir aumento': 'Depende do seu desempenho', 'socializar com colegas': 'Café, fofoca e amizade', 'puxar saco do chefe': 'Metade das vezes funciona', 'pedir demissao': 'Sair deste emprego',
  'confraternizar no rancho': 'Comida boa e história de quartel', 'tatuagem piercing': 'Desenho, lugar e arrependimento', 'assistir desenho': 'Quatro horas de sofá', 'fazer birra por um brinquedo': 'Às vezes funciona'
};
const legenda = it => {
  if (!it || !it.t || it.fold || it.campo || it.pend || it.dis || !it.fn) return;
  if (!it.s) { const s = SEMLEG[norm(it.t)]; if (s) it.s = s; return; }
  const s = String(it.s), f = CURTA[it._m || it.k]; let c = s;
  if (f && s.length > (it._m === 'gr_ficha' ? 0 : LINHA)) c = f(s) || s;
  c = cabe(c, !!it.av); if (c !== s) { it._s = s; it.s = c; }
};

// ---------- ferramentas ----------
const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const util = it => !!it && !!(it.t || it.tiles);
const quantos = L => L.reduce((n, it) => n + (!it ? 0 : it.tiles ? it.tiles.length : it.t && !it.campo && !it.fold ? 1 : 0), 0);
// separa a tela: grades, linhas (cada uma lembra o título em que estava) e o texto à direita dos títulos
const separa = items => {
  const P = { grade: [], L: [], h: {}, tot: quantos(items) }; let h = '';
  for (const it of items) {
    if (!it) continue;
    if (it.hide) it.hide = false; if (it._s) { it.s = it._s; delete it._s; }
    if (it.tiles) { P.grade.push(it); continue; }
    if (it.h) { h = it.h; if (it.r) P.h[h] = it.r; continue; }
    it._h = h; P.L.push(it);
  }
  return P;
};
const tira = (P, f) => { const a = [], b = []; for (const it of P.L) (f(it) ? a : b).push(it); P.L = b; return a; };
const posId = (ids, k) => k ? ids.findIndex(x => x === k || (x.endsWith('_') && k.startsWith(x))) : -1;
const tiraId = (P, ids) => { const n = it => posId(ids, it._m || it.k), L = tira(P, it => n(it) >= 0); return L.sort((a, b) => n(a) - n(b)); };
// linhas mais baixas nas telas compridas (o toque continua com mais de 48px)
const fino = out => { for (const it of out) if (it.t && !it.campo && !/slim/.test(it.cls || '')) it.cls = (it.cls ? it.cls + ' ' : '') + (it.av ? 'slim gente' : 'slim'); return out; };
const semVazio = L => L.filter((it, i) => { if (!it || !it.h) return true; const nx = L.slice(i + 1).find(Boolean); return !!nx && !nx.h; });
const secao = (out, t, L, r) => { if (L.length) out.push(r ? { h: t, r } : { h: t }, ...L); };
const real = G => !!(G.royal && G.royal.st !== 'deposto');
const menuDe = (onde, id) => { // item pronto de outro pacote (com as condições dele), sem abrir a tela
  const d = (B.MENU[onde] || []).find(x => x.id === id), G = B.G; if (!d) return [];
  try { if ((d.min != null && G.me.age < d.min) || (d.max != null && G.me.age > d.max) || (d.cond && !d.cond(G))) return []; return [].concat(d.item(G)).filter(Boolean); } catch (e) { return []; }
};

// ======================================================================
// PRA RESOLVER: no máximo 3 pendências reais do ano, cada uma na tela certa
// ======================================================================
const PEND = [
  // conta no vermelho
  G => G.me.age >= 18 && G.money < 0 && { w: 80, icon: '🏦', t: 'Conta no vermelho', s: `${B.fmt(G.money)} · ver banco e crédito`, v: B.sys.money && B.sys.money.view },
  // doença sem tratamento: só o que ainda dá para tratar este ano (gripe passa sozinha; estética não é pendência)
  G => {
    const L = (G.dis || []).filter(d => { const x = B.DISEASES[d.id]; return x && !d.treated && (x.lethal || (x.cure !== 'auto' && x.hit >= 2)) && !B.used('treat_' + d.id); });
    if (!L.length) return null;
    const n = L.map(d => B.DISEASES[d.id].name.replace(/^uma /, '')), grave = L.some(d => B.DISEASES[d.id].lethal);
    return { w: grave ? 100 : 60, icon: grave ? '🚑' : '🩺', t: n.length === 1 ? 'Tratar ' + n[0] : 'Cuidar da saúde', s: n.length === 1 ? (G.me.age < 18 ? 'Sem tratamento · ' + B.quemCria('leva', 'levam') : 'Sem tratamento ainda') : 'Sem tratamento: ' + (n.length > 3 ? n.slice(0, 2).join(', ') + ` e mais ${n.length - 2}` : n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1]), v: B.sys.health && B.sys.health.view, marca: L.length === 1 ? B.cap(B.DISEASES[L[0].id].name) : '' };
  },
  // pai ou mãe que precisa de ajuda e está sem plano
  G => { const it = menuDe('people', 'cu').find(x => x.hot); return it && { w: 85, icon: it.icon, t: 'Cuidar ' + (/^Meus/.test(it.t) ? 'dos seus pais' : /mãe/i.test(it.t) ? 'da sua mãe' : 'do seu pai'), s: it.s, fn: it.fn }; },
  // título com pendência ou cancelado (a eleição do ano já sobe sozinha)
  G => { if (B.away() || G.me.age >= 70) return null; const it = menuDe('acts', 'ci_menu').find(x => /cancelado|pend[êe]ncia/i.test(x.s || '')); return it && { w: 50, icon: '🗳️', t: 'Regularizar o título', s: it.s, fn: it.fn }; },
  // prova de concurso com edital aberto
  G => { const C = B.sys.cursos; return C && C.examOpen && C.examOpen(G) && { w: 75, icon: '📝', t: 'Fazer a prova do concurso', s: 'O edital está aberto', v: C.view }; },
  // carteira vencida
  G => G.vl && G.vl.venc && !G.vl.parou && G.licenses && (G.licenses.carro || G.licenses.moto) && { w: 40, icon: '🪪', t: 'Renovar a carteira', s: 'Vencida: falta o exame médico', v: B.sys.volante && B.sys.volante.view },
  // cartão: fatura maior que o saldo, dívida rolando ou malha fina
  G => {
    const z = G.fz, V = B.sys.financas && B.sys.financas.view; if (!z || !V || G.country !== 'BR') return null;
    const c = z.cc, f = c && c.fat;
    if (f && f.st === 'aberta' && f.v > Math.max(0, G.money)) return { w: 72, icon: '💳', t: 'Fatura maior que o saldo', s: `${B.fmt(f.v)} no cartão · dá pra parcelar`, v: V };
    if (z.ir && z.ir.last && z.ir.last.malha === 'pend') return { w: 55, icon: '🦁', t: 'Malha fina', s: 'A Receita quer conferir a sua declaração', v: V };
    return c && (c.rot || c.parc) ? { w: 45, icon: '💳', t: 'Dívida no cartão', s: c.rot ? 'O rotativo dobra no ano que vem' : 'Parcelas da fatura em aberto', v: V } : null;
  },
  // DAS atrasado
  G => { const it = menuDe('career', 'mi_menu').find(x => x.hot && x.t); return it && { w: 65, icon: it.icon, t: 'DAS atrasado', s: it.t, fn: it.fn }; },
  // resposta do RH parada
  G => { const n = G.ep && Array.isArray(G.ep.pend) ? G.ep.pend.length : 0; return n && B.sys.emprego && B.sys.emprego.view && { w: 68, icon: '📨', t: n === 1 ? 'Responder ao RH' : `Responder a ${n} RHs`, s: 'Tem proposta esperando', v: B.sys.emprego.view }; },
  // TCC sem plano
  G => { const c = G.uv && G.uv.c, t = c && c.tcc; return t && !t.m && !t.res && G.edu.stage === 'facul' && c.fim == null && !G.flags.x_tcc && { w: 58, icon: '📑', t: 'Decidir o TCC', s: 'Caprichar ou deixar pra última semana', id: ['career', 'uv_faculdade'] }; },
  // escola: nota que reprova
  G => ['fund', 'medio'].includes(G.edu.stage) && G.edu.grade < 45 && !B.used('study') && { w: 62, icon: '📉', t: 'Nota baixa na escola', s: `Nota ${(G.edu.grade / 10).toFixed(1).replace('.', ',')} · dá tempo de estudar`, v: B.sys.career && B.sys.career.view, marca: 'Estudar mais' },
  // acabou a escola e ainda não escolheu nada
  G => G.me.age >= 17 && G.me.age <= 20 && G.edu.stage === 'done' && G.edu.level === 2 && !G.job && { w: 35, icon: '🎓', t: 'E depois da escola?', s: 'Faculdade, curso técnico ou emprego', v: B.sys.career && B.sys.career.view },
  // noivado sem data
  G => { const p = B.partner(); return p && p.rel === 'noivo' && G.me.age >= 18 && p.age >= 18 && { w: 30, icon: '💒', t: 'Marcar o casamento', s: 'Com ' + B.first(p), v: () => B.sys.people.viewPerson(p.id), marca: 'Marcar o casamento' }; },
  // já dá para se aposentar pela regra cheia
  G => { const C = B.sys.career; if (!G.job || G.me.age < 60 || !C.retireRule) return null; const r = C.retireRule(G); return r.ok && r.kind === 'inss' && !/^ml_/.test(G.job.id || '') && { w: 20, icon: '🏖️', t: 'Você já pode se aposentar', s: `${B.anos(Math.floor(G.flags.inssYears || 0))} de contribuição`, v: C.view, marca: 'Aposentar-se' }; }
];
const pendencias = G => {
  const out = [];
  for (const f of PEND) {
    try {
      const p = f(G); if (!p) continue;
      let fn = p.fn;
      if (!fn && p.id) { const it = menuDe(p.id[0], p.id[1]).find(x => x.fn); fn = it && it.fn; }
      if (!fn && typeof p.v === 'function') { const v = p.marca ? marcada(p.v, p.marca) : p.v; fn = () => UI().push(v); }
      if (fn) out.push({ w: p.w, it: { pend: 1, cls: 'slim', icon: p.icon, t: p.t, s: p.s, go: true, fn } });
    } catch (e) { }
  }
  return out;
};
MN.pendencias = (G = B.G) => pendencias(G).sort((a, b) => b.w - a.w).slice(0, 3).map(x => x.it);

// ======================================================================
// ARRUMAÇÃO DE CADA TELA
// ======================================================================
const campoBusca = () => ({ campo: 1, cls: 'find', icon: '🔎', t: 'Buscar em todos os menus', fn: () => UI().push(MN.viewBusca) });

// ---------- Ações ----------
const A_GENTE = ['mq_quadro', 'zap', 'fe_festa', 'tr_ligar', 'sn_menu', 'redes', 'vo_menu', 'cv_menu', 'doar'];
const A_PASSA = ['dc_', 'si_menu', 'tc_menu', 'cz_menu', 'cs_cursos', 'lv_menu', 'ce_lab', 'vs_espelho', 'fu_mundo', 'hb_comp'];
const A_PAPEL = ['ci_top', 'licencas', 'ci_menu', 'testamento', 'nome', 'processar', 'emigrar'];
const A_LADOB = ['crimes', 'apostas', 'loucuras', 'tattoo'];
const GRUPO = { gente: 'gente', passa: 'passa', papel: 'papel', ladob: 'ladob' };
// pacote novo: usa o grupo que ele declarou; sem isso, o texto decide (e na dúvida é passatempo)
const palpite = it => GRUPO[it._g] || (x => /crime|golpe|aposta|cassino|rival|vinganca/.test(x) ? 'ladob' : /documento|cartorio|processo|imposto|titulo|visto|passaporte/.test(x) ? 'papel' : /amig|gente|famil|turma|vizinh|festa|mensagem|grupo|comunidade/.test(x) ? 'gente' : 'passa')(norm(it.t + ' ' + (it.s || '')));
// já faz parte desta vida? O que ainda não faz vai para "Experimentar algo novo" (e a descoberta.js convida na hora certa)
const COMECOU = {
  mq_quadro: G => { const c = G.mq && G.mq.c; return !!c && (!!c.vi || G.year - (c.ua || 0) <= 2); },
  cv_menu: G => !!(G.cv && G.cv.on),
  ce_lab: G => !!(G.ce && (G.ce.p || (G.ce.l || []).some(I => !I.au))),
  vs_espelho: G => !!(G.vs && G.vs.u),
  iv_bancada: G => !!(G.iv && ((G.iv.l || []).length || (G.iv.m && G.iv.m.f))),
  mr_menu: G => !!(G.mr && ((G.mr.l || []).length || (G.mr.m && G.mr.m.st))) || (!!B.sys.rotulo && B.sys.rotulo.famoso(G)),
  fu_mundo: G => !!(G.fu && (G.fu.l || []).some(x => x && x[3])),
  lv_menu: G => !!(G.lv && (G.lv.w || (G.lv.b || []).length)),
  mn_pais: G => !!G.mn,
  vo_menu: G => real(G) || !!(G.vo && (G.vo.c || G.vo.sg || (G.vo.hi || []).length)),
  tw_menu: G => !!(G.tw && (G.tw.q || G.tw.s)) || (!!B.sys.televisao && B.sys.televisao.famoso(G)),
  af_menu: G => !!(G.af && (G.af.ok || G.af.of)),
  doar: G => !!(G.flags && G.flags.donated)
};
const usa = (G, it) => { const f = COMECOU[it._m || it.k]; if (it.hot || !f) return true; try { return !!f(G); } catch (e) { return true; } };
const arrActs = (G, items) => {
  const P = separa(items), a = G.me.age, out = [];
  if (a >= 6) out.push(campoBusca());
  // pendências; a eleição e a festa do ano são itens de pacote: sobem em vez de aparecer duas vezes
  const pd = pendencias(G);
  for (const it of P.L) if (it._m === 'ci_top') pd.push({ w: a >= 70 ? 15 : 90, it }); else if (it._m === 'fe_festa') pd.push({ w: 70, it });
  const topo = pd.sort((x, y) => y.w - x.w).slice(0, 3).map(x => x.it);
  if (topo.length) { P.L = P.L.filter(it => !topo.includes(it)); topo.forEach(it => { it.cls = 'slim'; it.hot = true; }); secao(out, 'Pra resolver', topo); }
  out.push(...P.grade);
  const novo = P.tot > TETO ? tira(P, it => !usa(G, it)) : []; // o que esta vida ainda não abriu
  const novidade = () => { const D = []; dobra(D, 'a_novo', '🧭', 'Experimentar algo novo', novo); return D; };
  if (a < 12) { secao(out, 'Brincar e aprender', tiraId(P, ['in_quintal', 'mq_quadro', 'desenho', 'si_menu', 'tc_menu', 'cz_menu', 'cs_cursos', 'zap', 'vo_menu', 'cv_menu', 'vs_espelho', 'fu_mundo', 'loucuras', 'birra']).concat(tira(P, () => true), novidade())); return P.tot > TETO ? fino(out) : out; }
  const novos = { gente: [], passa: [], papel: [], ladob: [] };
  const g = tiraId(P, A_GENTE), p = tiraId(P, A_PASSA), d = tiraId(P, A_PAPEL), l = tiraId(P, A_LADOB);
  tira(P, util).forEach(it => novos[palpite(it)].push(it));
  secao(out, 'Gente e comunidade', g.concat(novos.gente));
  secao(out, 'Passatempos e estudo', p.concat(novos.passa));
  if (P.tot > TETO) {
    // o que chegou de pacote novo fica fora da dobra
    const D = novos.papel.concat(novos.ladob, novidade()); dobra(D, 'papelada', '🗂️', 'Papelada', d); dobra(D, 'ladob', '🌚', 'Lado B', l); comTitulo(out, 'De vez em quando', D);
  } else { secao(out, 'Papelada', d.concat(novos.papel)); secao(out, 'Lado B', l.concat(novos.ladob)); }
  return fino(out);
};

// ---------- preso ou fora da Terra ----------
// a tela já vem curta e na ordem dela; aqui os itens de pacote que chegam soltos no fim ganham título e dobra, e título sem nada embaixo sai
const arrLonge = (G, onde, items) => {
  const L = items.filter(Boolean); let i = L.length; while (i > 0 && L[i - 1]._m && !L[i - 1].h) i--;
  const fim = i > 0 && G.prison ? L.splice(i) : [], perto = fim.filter(it => it._m && it._m.startsWith('dc_')), resto = fim.filter(it => !perto.includes(it));
  if (fim.length) {
    let k = L.findIndex(it => it.h === 'Na unidade'); if (k < 0) k = L.push({ h: 'Na unidade' }) - 1;
    let f = k + 1; while (f < L.length && !L[f].h) f++;
    const ja = L.splice(k + 1, f - k - 1), T = ja.concat(resto), D = perto.concat(T.filter(it => !it.dis)), out = [];
    primeiros(out, D.concat(T.filter(it => it.dis)), 4, 'x_uni', '⏳', 'Mais para passar o tempo');
    L.splice(k + 1, 0, ...out);
  }
  const r = semVazio(L); if (onde === 'acts' && G.me.age >= 6) r.unshift(campoBusca());
  return quantos(r) > 8 ? fino(r) : r;
};

// ---------- Diversão ----------
const arrFun = (G, items) => {
  const P = separa(items); if (P.tot <= TETO) return null;
  const out = [...P.grade];
  const viag = tira(P, it => !it._m && it._h === 'Viagens'), mais = tira(P, it => it._m && /^(tr|pc_viajar|xp_)/.test(it._m)); // o mochilão e afins andam junto das viagens
  const jogos = tira(P, it => !!it._m && it._h && it._h !== 'Viagens'), jh = jogos.length ? jogos[0]._h : '';
  secao(out, 'Rolês', tira(P, it => !it._m));
  secao(out, jh || 'Jogos & passatempos', jogos.concat(tira(P, () => true)));
  if (viag.length || mais.length) { out.push({ h: 'Viagens', r: P.h.Viagens }); out.push(...mais); dobra(out, 'viagens', '🧳', 'Escolher um destino', viag); }
  return out;
};

// ---------- Pessoas ----------
const PERTO = { filho: 0, mae: 0, pai: 0, irmao: 1, padrasto: 1, enteado: 1, neto: 1, avo: 2, genro: 3, sogro: 3, sobrinho: 3, tio: 4, primo: 4, cunhado: 4 };
const PAR = { conjuge: 0, noivo: 1, namorado: 2, amante: 3 };
const perto = p => p.rel in PAR ? 0 : p.rel in PERTO ? 1 + PERTO[p.rel] : p.rel === 'melhoramigo' ? 2 : p.rel === 'amigo' ? 3 : 7;
const porLaco = f => (x, y) => { const p = x.av || {}, q = y.av || {}; return f(p) - f(q) || (q.bond || 0) - (p.bond || 0); };
const arrPeople = (G, items) => {
  const P = separa(items), out = [...P.grade], muitos = P.tot > TETO, rv = G.rv && typeof G.rv === 'object' ? G.rv : {};
  P.L.forEach(it => { if (it.av && it.av.alive && [rv.id, rv.p, rv.n, rv.npc].includes(it.av.id)) it.fixo = true; }); // rival da vida (rival.js): sempre à vista
  const sec = h => tira(P, it => !it._m && it._h === h);
  const amor = sec('Amor').sort(porLaco(p => PAR[p.rel] ?? 9)), fam = sec('Família').sort(porLaco(p => PERTO[p.rel] ?? 5)), ami = sec('Amigos').sort(porLaco(p => p.rel === 'melhoramigo' ? 0 : 1));
  const trab = sec('Trabalho').sort(porLaco(p => p.rel === 'chefe' ? 0 : 1)), pets = sec('Pets').sort(porLaco(() => 0)), outros = sec('Outros'), saud = sec('Saudades');
  const enc = tiraId(P, ['pq']);
  // com muita gente na lista, cada atalho vai para junto dos seus, e os rostos chegam antes; o que pede atenção fica em cima
  const calmo = ids => muitos ? tira(P, it => !it.hot && posId(ids, it._m) >= 0) : [];
  const dosPais = calmo(['cu']), arv = calmo(['ar']), turma = calmo(['am']), riv = calmo(['rv']);
  out.push(...tiraId(P, ['gv', 'cu', 'zap', 'am', 'rv', 'ar']), ...tira(P, () => true)); // atalhos de pacote (inclusive os novos) logo abaixo da grade
  if (!amor.length) out.push(...enc.splice(0)); // sem ninguém ainda, o convite fica junto de quem procura amor
  if (muitos) [out, amor, fam, ami, trab, pets, outros, saud].forEach(fino);
  const n = L => L.length > 1 ? L.length + '' : '';
  secao(out, 'Amor', amor.concat(enc));
  if (!muitos) { secao(out, 'Família', fam, n(fam)); secao(out, 'Amigos', ami, n(ami)); secao(out, 'Trabalho', trab); secao(out, 'Pets', pets); secao(out, 'Outros', outros); secao(out, 'Saudades', saud, n(saud)); return out; }
  if (fam.length || dosPais.length || arv.length) { out.push({ h: 'Família', r: n(fam) }, ...fino(dosPais)); primeiros(out, fam, 5, 'p_fam', '👪', 'Mais família'); out.push(...fino(arv)); }
  if (ami.length || turma.length || riv.length) { out.push({ h: 'Amigos', r: n(ami) }, ...fino(turma)); primeiros(out, ami, 3, 'p_ami', '🫂', 'Mais amigos'); out.push(...riv); }
  if (pets.length) { out.push({ h: 'Pets', r: n(pets) }); primeiros(out, pets, 2, 'p_pet', '🐾', 'Mais bichos'); }
  const resto = [];
  dobra(resto, 'p_trab', '💼', 'Do trabalho', trab); dobra(resto, 'p_out', '💔', 'Ex e desafetos', outros); dobra(resto, 'p_sau', '🕊️', 'Saudades', saud);
  comTitulo(out, trab.length ? 'Outras pessoas' : outros.length ? 'Passado' : 'Saudades', resto);
  return out;
};

// ---------- uma pessoa ----------
const PES_MAIS = /^(Pedir dinheiro|Pedir um trocado|Pregar uma peça|Discutir$|Insultar|Sair na mão|Terminar amizade|Colocar de castigo|Chamar de melhor amig)/;
const arrPerson = (G, items, p) => {
  const P = separa(items); if (P.tot <= TETO || !p) return null;
  const out = [], nome = B.first(p);
  const leve = tiraId(P, ['m2_jkp', 'tube_feat', 'tc_pessoa']), mais = leve.concat(tira(P, it => !it._m && PES_MAIS.test(it.t || '')));
  const base = tira(P, it => !it._m && it._h !== 'Romance'), rom = tira(P, it => !it._m && it._h === 'Romance');
  const zap = tiraId(P, ['zap']);
  const abre = base.length && base[0]._h ? base[0]._h : '';
  if (abre) out.push({ h: abre }); out.push(...base, ...zap);
  dobra(out, 'q_mais', '🎭', mais.length > leve.length ? 'Brincadeiras e encrencas' : 'Brincadeiras', mais, 3);
  secao(out, 'Romance', rom);
  // seções dos pacotes, na ordem em que chegaram; as compridas mostram as 4 primeiras
  const hs = []; P.L.forEach(it => { if (!hs.includes(it._h)) hs.push(it._h); });
  for (const h of hs) {
    const L = tira(P, it => it._h === h), t = h === 'Interações' || h === 'Romance' || !h ? 'Com ' + nome : h;
    out.push({ h: t, r: P.h[h] });
    if (L.length > 6 && L.some(it => it._m === 'vd_person')) primeiros(out, L.filter(it => /^Nossa história/.test(it.t)).concat(L.filter(it => !/^Nossa história/.test(it.t))), 4, 'q_vida', '💑', 'Mais da vida a dois', 3); else out.push(...L);
  }
  return out;
};

// ---------- Carreira ----------
const ESC1 = [/^(?!.*(Boletim|Estudar)).*$/, /^Boletim/, /^Estudar mais/, /^Fazer prova/, /^Minha turma/, /^Minha faculdade/, /^Atividades extra/];
const EMP1 = /^(Trabalhar mais duro|Pedir aumento|Subir o preço|Pedir progressão|Tirar férias|Caprichar no serviço|Confraternizar)/;
const comecou = (G, it) => {
  const c = G.career || {}; if (it.hot) return true;
  switch (it._m || it.icon) {
    case '🎤': case 'm2_career': return !!c.music;
    case '⚽': return !!c.fb;
    case '🏅': return !!(G.ob && (G.ob.c || G.ob.pos || G.ob.pd || G.ob.hr || (G.ob.jg || []).length));
    case '🎬': return !!c.act;
    case '🏛️': return !!c.pol;
    case '🏪': return !!(G.biz && G.biz.length);
    case '📺': return !!(G.rb && (G.rb.s || (G.rb.h && G.rb.h.length))) || !!(G.flags && G.flags.bbbYear); // já se inscreveu ou já entrou na casa
    case 'tube': return !!G.tube;
    case 'hu_palco': return !!(G.hu && G.hu.n);
    case 'cx_circo': return !!(G.cx && G.cx.v); // o circo já passou pela cidade
    case 'as_peb': return !!(G.space && G.space.st && G.space.st !== 'civil');
    case 'ml_forcas': return !!(G.job && /^ml_/.test(G.job.id || ''));
    default: return true; // pacote desconhecido: à vista
  }
};
const arrCareer = (G, items) => {
  const P = separa(items), out = [], a = G.me.age, muitos = P.tot > TETO;
  const coroa = tiraId(P, ['royal']);
  const ESTH = ['Escola', 'Faculdade', 'Curso técnico', 'Pós-graduação'], hE = ESTH.find(h => P.L.some(it => !it._m && it._h === h));
  const esc = hE ? tira(P, it => (!it._m && !it.k && it._h === hE) || ['bl_boletim', 'es_turma', 'uv_faculdade'].includes(it._m)) : [];
  const est = tira(P, it => (!it._m && !it.k && it._h === 'Estudos') || it._m === 'uv_faculdade');
  const hJ = P.L.some(it => !it._m && it._h === 'Farda') ? 'Farda' : 'Emprego';
  const emp = tira(P, it => !it._m && !it.k && it._h === hJ).concat(tiraId(P, G.job ? ['tp_firma', 'oc_dia', 'wk_acoes', 'fm_gaveta'] : ['tp_firma', 'wk_acoes']), G.job ? tira(P, it => it._m === 'm2_career' && it.icon === '⌨️') : []);
  const farda = hJ === 'Farda' && G.job ? tiraId(P, ['ml_forcas']) : [];
  const trab = tiraId(P, ['vagas', 'mi_menu', 'bicos', 'ep_carteira', 'oc_dia']);
  const apos = tira(P, it => !it._m && !it.k && it._h === 'Aposentadoria');
  const notas = tira(P, it => it._h === 'Carreiras especiais' && !!it.note), vazio = tira(P, it => !!it.empty);
  const show = tira(P, it => it._m === 'm2_career'), esp = tira(P, util).concat(tira(P, () => true)), im = esp.findIndex(it => it.icon === '🎤');
  esp.splice(im + 1, 0, ...show); // o show anda junto da música

  const B1 = { // cada bloco escreve a sua seção
    coroa: () => secao(out, 'Realeza', coroa),
    escola: () => {
      if (!esc.length) return;
      const nivel = it => { for (let i = 1; i < ESC1.length; i++) if (ESC1[i].test(it.t)) return i; return esc[0] === it ? 0 : 9; };
      const L = esc.map((it, i) => [nivel(it), i, it]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      out.push({ h: hE, r: P.h[hE] });
      if (!muitos) return void out.push(...L.map(x => x[2]));
      out.push(...L.filter(x => x[0] < 9).map(x => x[2]));
      dobra(out, 'c_esc', '🎒', hE === 'Escola' ? 'Mais na escola' : 'Mais no curso', L.filter(x => x[0] === 9).map(x => x[2]), 3);
    },
    emprego: () => {
      if (!emp.length) return;
      out.push({ h: hJ, r: P.h[hJ] });
      if (!muitos) return void out.push(...emp);
      const um = emp.filter((it, i) => i < 1 || /^Meu emprego/.test(it.t) || EMP1.test(it.t) || it._m === 'tp_firma' || it._m === 'oc_dia'), dois = emp.filter(it => !um.includes(it));
      out.push(...um, ...farda); dobra(out, 'c_emp', '🏢', hJ === 'Farda' ? 'Mais no quartel' : B.temFirma(G) ? 'Mais na firma' : 'Mais no trabalho', dois, 3);
    },
    trabalho: () => secao(out, G.job ? 'Outros trabalhos' : 'Trabalho', trab),
    estudos: () => { if (!est.length) return; if (!muitos || a <= 30) secao(out, 'Estudos', est); else { const D = []; dobra(D, 'c_est', '🎓', 'Voltar a estudar', est); comTitulo(out, 'Estudos', D); } },
    apos: () => secao(out, 'Aposentadoria', apos),
    esp: () => {
      const no = esp.filter(it => it.dis), si = esp.filter(it => !it.dis);
      const jus = muitos ? si.filter(it => comecou(G, it)) : si, nao = si.filter(it => !jus.includes(it));
      const tt = a < 14 ? 'Talentos' : 'Suas carreiras e projetos';
      if (jus.length || notas.length) out.push({ h: tt }, ...notas, ...jus);
      if (nao.length || no.length) {
        if (!muitos) out.push(...(jus.length ? [] : [{ h: tt }]), ...no);
        else {
          if (a < 14) { if (!jus.length && nao.length) out.push({ h: tt }); out.push(...nao); dobra(out, 'c_cres', '🌱', 'Quando você crescer', no); }
          else { const D = []; dobra(D, 'c_cam', '🧭', 'Começar algo novo', nao.concat(no)); comTitulo(out, 'Outros caminhos', D); }
        }
      }
    }
  };
  // o momento da vida decide quem vem primeiro
  const est1 = esc.length && (a < 25 || !G.job);
  const ordem = ['coroa', ...(G.flags.retired ? ['apos'] : []), ...(est1 ? ['escola', 'emprego'] : ['emprego', 'escola']), ...(a >= 60 && !G.flags.retired ? ['apos'] : []), ...(G.job || a >= 25 ? ['trabalho', 'esp', 'estudos'] : ['estudos', 'trabalho', 'esp']), ...(a < 60 && !G.flags.retired ? ['apos'] : [])];
  if (farda.length && !muitos) emp.push(...farda.splice(0));
  ordem.forEach(k => B1[k]());
  if (vazio.length) out.push(...vazio);
  return muitos ? fino(out) : out;
};

// ---------- Bens ----------
const arrAssets = (G, items) => {
  const P = separa(items), out = [], muitos = P.tot > TETO;
  out.push(...tira(P, it => !!it.html && !it._m), ...P.grade);
  const casa = tiraId(P, ['hm_casa', 'dc_', 'bz_rua', 'cp_casa', 'si_bens']), raro = tiraId(P, ['fu_bens', 'eq_obras']), bens = tira(P, it => !it._m && it._h === 'Seus bens'), vazio = tira(P, it => !!it.empty), guard = tiraId(P, ['vl_carteira', 'ep_fgts_bens', 'hl_assets']);
  secao(out, casa.some(it => it._m === 'si_bens') ? 'Casa e terra' : 'Onde você mora', casa);
  if (bens.length) {
    // casa e veículos antes das miudezas, na ordem em que foram comprados
    const nv = it => it.meter ? 0 : 1, L = bens.map((it, i) => [nv(it), i, it]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]);
    out.push({ h: 'Seus bens', r: P.h['Seus bens'] });
    if (muitos) primeiros(out, L, 4, 'b_bens', '📦', 'Mais bens', 3); else out.push(...L);
  } else out.push(...vazio);
  secao(out, 'Que não têm preço', raro);
  secao(out, 'Documentos e guardados', guard.concat(tira(P, () => true)));
  return P.tot > 8 ? fino(out) : out;
};

// ---------- Ficha ----------
const M_AGORA = ['royal', 'gl_ficha', 'gr_ficha', 'ds_ficha', 'vs_espelho'], M_LEMB = ['momentos', 'el', 'gb', 'album', 'pc_mural', 'bp_cidade', 'ln', 'arvore', 'mq_arq', 'oc_gente', 'if_livro', 'bl_hist', 'hl_me', 'fe_minhas'], M_MARCA = ['daily', 'uv_dr', 'ce_me', 'cn_me', 'mu_ouvir', 'pl_cid', 'lv_me', 'hb_shelf', 'cd_me', 'tc_me', 'px_stats', 'px_clips', 'tr_origem', 'fn_epi'];
const arrMe = (G, items) => {
  const P = separa(items), out = [...P.grade], muitos = P.tot > TETO;
  const hab = tira(P, it => !it._m && it._h === 'Habilidades'), deus = tira(P, it => !it._m && it._h === 'Modo Deus'), sonho = tira(P, it => !it._m && it._h === 'Sonho de vida');
  const vida = tira(P, it => it._m === 'ql'), tiraR = tira(P, it => it._m === 'vs_espelho' && !!it.html); // a fila de retratos abre as lembranças
  const dados = tira(P, it => it.k === 'dados');
  if (dados.length) { const open = aberta('m_dados'); dados[0].hide = !open; out.push({ fold: 'm_dados', open, icon: '📈', t: 'Mais dados e o gráfico', s: open ? 'Toque para recolher' : 'Estudos, geração e a linha da vida', r: '', fn: () => alterna('m_dados') }, dados[0]); }
  const agora = tiraId(P, M_AGORA), lemb = tiraId(P, M_LEMB), marca = tiraId(P, M_MARCA), novos = tira(P, () => true);
  secao(out, 'Vida pronta', vida);
  secao(out, 'Sonho de vida', sonho);
  secao(out, 'Sua fase', agora.concat(novos));
  const parte = (t, L, n, key, icon, tm, antes = []) => { if (!L.length && !antes.length) return; out.push({ h: t }, ...antes); if (muitos) primeiros(out, L, n, key, icon, tm, 2); else out.push(...L); };
  parte('Lembranças', lemb, 3, 'm_lemb', '🗃️', 'Mais lembranças', tiraR);
  parte('Suas marcas', marca, 3, 'm_marca', '🎖️', 'Mais sobre você');
  if (hab.length) { const D = []; dobra(D, 'm_hab', '💪', 'Suas habilidades', hab); comTitulo(out, 'Habilidades', D); }
  secao(out, 'Modo Deus', deus);
  return P.tot > 8 ? fino(out) : out;
};

const TELA = { acts: arrActs, fun: arrFun, people: arrPeople, person: arrPerson, career: arrCareer, assets: arrAssets, me: arrMe };
const ENTRADA = { acts: 1, people: 1, career: 1, assets: 1, me: 1 };
MN.perdidos = 0; // conferência: quantas vezes a rede de segurança precisou agir
MN.arrange = (onde, v, arg) => {
  const G = B.G; if (!G || !G.me || !v) return v;
  const lista = Array.isArray(v) ? v : v.items; if (!Array.isArray(lista)) return v;
  let novo = null;
  if (onde === 'menu') novo = confinado() ? lista : [campoBusca(), ...lista];
  else if (G.me.age < 3 || G.dead) return v;
  else if ((G.prison || B.away()) && onde !== 'me' && onde !== 'person') novo = arrLonge(G, onde, lista);
  else if (TELA[onde]) novo = TELA[onde](G, lista, arg);
  if (!novo) return v;
  if (ENTRADA[onde]) for (const it of novo) { if (!it) continue; if (it.tiles) it.cls = 'deit'; else legenda(it); }
  const S = new Set(novo), falta = lista.filter(it => it && (util(it) || it.html || it.note || it.empty) && !S.has(it));
  if (falta.length) { MN.perdidos += falta.length; falta.forEach(it => { it.hide = false; }); novo.push(...falta); }
  return Array.isArray(v) ? novo : Object.assign({}, v, { items: novo });
};
// a lupa do cabeçalho aparece nas telas de entrada que não têm o campo de busca
const confinado = () => !!(B.sys.reality && B.sys.reality.on && B.sys.reality.on()); // na casa do Bobo Brother não há busca: a vida lá fora espera
MN.lupa = view => !!(B.G && !B.G.dead && !confinado() && B.G.me && B.G.me.age >= 6 && view && !view.semLupa && !(view.items || []).some(it => it && it.campo));

// ======================================================================
// BUSCA
// ======================================================================
// palavras que as pessoas usam para cada coisa (sem acento); a chave casa com o começo do nome do item
const SIN = [
  [/^as suas vidas/, 'cemiterio lapide tumulo estante historico passadas antigas minhas cidade'], [/^salvar e voltar/, 'sair fechar parar capa tela inicial principal'], [/^apagar todos/, 'deletar excluir resetar zerar limpar tudo vida'],
  [/^modo rapido/, 'velocidade acelerar popup popups pular menos eventos'], [/^minijogos/, 'minigame jogo jogos pular desligar automatico resolver'], [/^diario\b/, 'texto linhas resumo'], [/^quem conta/, 'narracao contador'], [/^abrir uma copia/, 'trocar celular aparelho'], [/^como jogar/, 'manual regras duvida'],
  [/^sua ficha/, 'karma patrimonio orientacao escolaridade diploma seguidores geracao signo ficha criminal antecedentes grafico dados numeros fama tracos personagem'],
  [/^espelho/, 'cortar pintar cabelo penteado cabeleireiro barba roupa roupas look visual aparencia'],
  [/^grandes aventuras|^contar de novo a|^voltar para [oa] (?!vida)/, 'aventura expedicao explorar escalar montanha ilha tesouro acampar jornada perigo'],
  [/^palco aberto/, 'comedia piada contar engracado show riso'],
  [/^academia/, 'malhar musculacao treino treinar fitness gym ginastica exercicio peso emagrecer'],
  [/^correr/, 'corrida caminhada caminhar exercicio cardio esporte'],
  [/^ler um livro|^ir a biblioteca/, 'leitura estudar livros'],
  [/^meditar/, 'ioga yoga relaxar calma ansiedade estresse'],
  [/^dia de spa/, 'massagem relaxar beleza estetica'],
  [/^dieta/, 'emagrecer regime comer nutricao salada'],
  [/^comer besteira/, 'lanche hamburguer pizza fast food'],
  [/^ir a igreja/, 'religiao missa culto rezar fe oracao deus'],
  [/^mente corpo/, 'treino bem estar esporte exercicio'],
  [/^hobbies/, 'passatempo habilidade aula instrumento violao piano canto danca desenho desenhar pintar pintura tocar praticar treinar aprender'],
  [/^saude$/, 'medico doenca remedio hospital tratamento cura vacina exame consulta plano sus psicologo cirurgia'],
  [/^minha saude/, 'dentista dente carie aparelho canal siso oculista oculos plano sus checkup exame vacina farmacia remedio'],
  [/dentista|\bdentes?\b|siso|aparelho nos|clarea|protese dent/, 'dentista dente carie sorriso boca ortodontia'],
  [/oculista|lente|laser|catarata/, 'oculos visao vista miopia grau olho'],
  [/^consulta (no|na|part|de)/, 'medico doutor hospital posto exame checkup'],
  [/^terapia/, 'psicologo psicologa psiquiatra ansiedade depressao saude mental'],
  [/plastica/, 'botox lipo silicone nariz beleza estetica bisturi'],
  [/plano de saude/, 'convenio medico'],
  [/^doar sangue/, 'hemocentro doacao'],
  [/^diversao/, 'role passeio lazer balada cinema praia viagem viajar ferias parque churrasco festa'],
  [/balada/, 'festa danca dancar noite boate clube'], [/cinema/, 'filme'], [/karaoke/, 'cantar musica bar'], [/churrasco/, 'comida familia domingo'],
  [/^escolher um destino|^viajar$|^pedir para viajar|nordeste|serra gaucha|noronha|nova york|^paris|^japao|safari|maldivas|orlando|buenos aires|^roma$|mochilao|turismo espacial/, 'viagem viajar viagens ferias turismo passagem aviao hotel excursao cartao postal paris roma japao noronha gramado orlando'],
  [/fliperama/, 'jogo jogos minijogo videogame arcade'], [/^pescar/, 'pescaria peixe rio'],
  [/^zapzap/, 'mensagem mensagens whatsapp conversa grupo celular telefone'],
  [/^redes sociais/, 'bobogram instagram insta seguidores postar foto influencer influenciador fama famoso famosa ficar celebridade tiktok celular internet'],
  [/bobotube/, 'youtube youtuber canal video inscritos influencer internet famoso famosa ficar'],
  [/^voluntariado|trabalho voluntario|patronato/, 'ajudar ong caridade abrigo doar sangue medula sopao solidariedade'],
  [/^doar para/, 'caridade doacao ajudar ong esmola'],
  [/^melhor idade/, 'idoso velhice terceira idade domino baile hidroginastica bingo coral'],
  [/^cozinha/, 'receita receitas comida cozinhar bolo marmita almoco jantar'],
  [/^meu time|time do coracao/, 'futebol torcer estadio camisa campeonato jogo socio torcida clube'],
  [/^escrever/, 'livro romance poesia autor publicar editora biografia'],
  [/^cursos/, 'idioma idiomas ingles espanhol estudar aprender aula profissionalizante concurso certificado'],
  [/^licencas/, 'cnh carta carteira motorista habilitacao autoescola dirigir moto barco piloto aviao detran'],
  [/^habilitacao|autoescola/, 'cnh carta carteira motorista dirigir autoescola detran'],
  [/^minha carteira/, 'cnh carta motorista multa multas pontos detran renovar dirigir autoescola'],
  [/^cidadania|titulo|^ir votar/, 'eleicao eleicoes votar voto eleitor politica mesario juri justificar'],
  [/^testamento/, 'heranca herdeiro morrer deixar bens'],
  [/^mudar de nome/, 'cartorio nome social documento'],
  [/^processar/, 'advogado justica tribunal processo indenizacao juiz'],
  [/^emigrar/, 'mudar pais paises exterior visto morar fora estrangeiro passaporte'],
  [/^mudar de cidade|^minha cidade/, 'mudanca morar cidade'],
  [/^crimes/, 'roubar assaltar ladrao bandido mafia furto golpe'],
  [/mafia/, 'crime organizado'],
  [/^apostas/, 'ficar rico rica jogar loteria cassino mega sena raspadinha bingo blackjack roleta sorte dinheiro'],
  [/^mega bobo/, 'loteria mega sena apostar'],
  [/^tatuagem/, 'tattoo piercing brinco'], [/^loucuras/, 'aventura paraquedas everest radical et ovni cartomante'],
  [/^procurar amor/, 'casar casamento beijar namorar namorado namorada paquera encontro crush relacionamento solteiro'],
  [/^bobinder/, 'casar beijar tinder aplicativo namoro namorar paquera encontro match'],
  [/^fazer amigos/, 'amizade amigo amiga conhecer gente'],
  [/^familia$/, 'filho filha filhos bebe engravidar gravidez adotar adocao pet cachorro gato'],
  [/^tentar ter um filho/, 'engravidar gravidez bebe gestante inseminacao'],
  [/^adotar uma crianca/, 'adocao filho filha orfanato'],
  [/^adotar um pet|^pedir um pet/, 'adotar adocao cachorro gato bicho animal estimacao abrigo'],
  [/^bebe a caminho/, 'gravidez gravida gestante ultrassom parto enxoval'],
  [/^minha turma de amigos/, 'amigos grupo galera churrasco lata capsula do tempo segredo codigo esconderijo'], [/^fliperama/, 'maquina ficha recorde recordes louca de domingo manga no pe bolo no onibus oi sumido nao deixa cair bexiga tres da manha mosquito raquete'], [/^dinheiro que vira/, 'obra obras construir parque trem barco abrigo biblioteca escola teatro doar gastar fortuna'], [/^(a sua|o seu) (gaveta|armario|mochila|porta luvas|caixa)/, 'gaveta armario mochila caixa cracha caneca'], [/^meus pais|^minha mae|^meu pai/, 'cuidar mae pai idoso cuidador asilo'],
  [/^banco/, 'ficar rico rica patrimonio investir investimento acoes bolsa poupanca cripto bitcoin emprestimo dinheiro tesouro renda juros'],
  [/^minhas financas/, 'imposto de renda ir leao receita declaracao fatura cartao credito previdencia golpe pix malha fina aposentar aposentadoria'],
  [/^imposto/, 'ir leao receita declaracao taxa'], [/cartao/, 'credito fatura limite'], [/previdencia/, 'aposentadoria guardar'],
  [/emprestimo/, 'dinheiro divida credito banco'], [/^poupanca|^tesouro/, 'investir guardar dinheiro render renda fixa'],
  [/^imoveis/, 'casa apartamento comprar alugar aluguel morar mudar'], [/^alugar|^voce aluga/, 'aluguel casa apartamento morar'],
  [/^comprar a casa|^papeis da casa/, 'financiamento imovel apartamento fgts corretor casa propria escritura parcela'],
  [/^minha casa$/, 'morar reforma decorar mudanca mudar sair vizinho quarto faxina'],
  [/^veiculos/, 'carro moto bicicleta comprar concessionaria automovel'], [/^luxo/, 'joia relogio iate jatinho barco helicoptero caro'],
  [/^shopping/, 'comprar compras loja roupa celular videogame presente notebook'], [/^negocios|^empreender/, 'ficar rico rica empresa abrir negocio loja franquia dono socio empresario'],
  [/^fgts/, 'saque dinheiro trabalho'], [/^reliquias/, 'heranca antiguidade familia objeto'],
  [/^procurar (outro )?emprego/, 'trabalho trabalhar vaga vagas curriculo profissao concurso contratar entrevista'],
  [/^bicos/, 'emprego trabalho trabalhar freela dinheiro rapido renda extra'], [/^meu emprego/, 'fgts ferias clt pj home office contrato trabalho'],
  [/^pedir demissao/, 'sair emprego largar conta'], [/^pedir aumento/, 'salario promocao ganhar mais'], [/^tirar ferias/, 'descanso folga'],
  [/mei$|microempresa|freelanc|freelas/, 'cnpj das autonomo empresa freela por conta propria'],
  [/^aposenta|^pedir o beneficio/, 'inss aposentadoria parar de trabalhar'],
  [/^faculdade/, 'enem vestibular universidade curso superior diploma medicina direito engenharia fies prouni estudar'],
  [/^curso tecnico/, 'profissionalizante estudar'], [/^pos graduacao/, 'mestrado doutorado estudar'], [/^supletivo/, 'eja escola terminar ensino medio diploma'],
  [/^estudar mais/, 'nota escola prova aprender'], [/^boletim|^historico escolar/, 'nota notas escola materia recuperacao'], [/^atividades extra/, 'clube esporte gremio teatro'],
  [/^musica|^carreira musical|^fazer um show|^sua musica/, 'cantar cantor cantora banda show disco artista compor gravar famoso famosa ficar'], [/^atleta/, 'esporte olimpiadas medalha treinar judo natacao skate xadrez ginastica atletismo volei professor'], [/^atuacao/, 'ator atriz novela filme teatro hollywood artista famoso famosa ficar'],
  [/^politica/, 'vereador prefeito presidente candidato partido eleicao deputado'], [/^futebol|jogador.* de futebol/, 'jogar bola peneira clube atleta profissional'],
  [/^bobo brother/, 'bbb reality big brother programa tv'], [/^forcas armadas/, 'exercito militar quartel soldado marinha aeronautica'], [/^programa espacial/, 'astronauta marte foguete espaco nasa'],
  [/^momentos/, 'historia linha do tempo lembranca'], [/^experimentar/, 'novidade novo descobrir'], [/^visitas/, 'carta familia prisao'], [/^album/, 'foto fotos lembranca'], [/^arvore/, 'parentes genealogia familia'], [/epitafio/, 'tumulo lapide morte frase'],
  [/casamento|^marcar o casa|^renovar os votos/, 'casar noivado noivar alianca'], [/divorcio|^terminar$/, 'separar separacao largar fim'], [/^conversar/, 'falar papo bater papo ligar'], [/^passar tempo/, 'sair passear juntos'], [/^dar presente/, 'presentear aniversario'],
  [/^abracar/, 'abraco carinho beijo'], [/^dar em cima|^encontro romantico|^noite romantica/, 'beijar beijo namorar flertar paquerar jantar'], [/^discutir|^insultar|^sair na mao/, 'brigar briga xingar bater'], [/^contratar um|^casa de repouso/, 'cuidadora enfermeira asilo idoso'], [/^dar mesada/, 'dinheiro filho'],
  [/^estatisticas/, 'numeros dados resumo'], [/^sua personalidade/, 'tracos jeito'], [/^metas/, 'objetivo ano novo'], [/^destino/, 'horoscopo vidente capsula do tempo futuro previsao apelido'],
  [/^ajustes/, 'configuracao configuracoes som vibracao modo rapido ia backup'], [/save/, 'backup exportar importar codigo salvar celular'], [/^como jogar/, 'ajuda tutorial dicas novidades'],
  [/^recomecar/, 'nova vida outra reiniciar resetar zerar apagar deletar do zero'], [/^conquistas/, 'trofeu medalha'], [/^sons/, 'som audio barulho mudo volume'], [/tema|musica/, 'som']
];
const sinDe = n => { let s = ''; for (const [re, w] of SIN) if (re.test(n)) s += ' ' + w; return s; };

// só segue o que é navegação pura (fn que apenas empilha uma tela); o resto vira resultado sem ser tocado
const NAV = /^\(\)\s*=>\s*(?:\{\s*st\(\)\.seen = 1;\s*)?(?:[\w.]+\s*\?\s*)?(?:UI\(\)|ui\(\)|B\.ui|UI|ui)\.push\(/;
const ehNav = fn => typeof fn === 'function' && NAV.test(Function.prototype.toString.call(fn));
// telas de conteúdo (conversas, notícias, números): entram como resultado, mas não são vasculhadas
const RASO = /^(zapzap|planejar um grande|estatisticas|momentos|conquistas|cemiterio|como jogar|sua ficha|historico|recortes|album|livro do bebe|arvore|bobinder)/;
// nomes que sozinhos não dizem nada (o item de cima já é o resultado)
const GENERICO = /^(candidatar se|comprar|fazer o concurso|salvar a imagem)$/;
const RAIZ = [
  ['Ações', () => B.sys.acts && B.sys.acts.view], ['Pessoas', () => B.sys.people && B.sys.people.view], ['Carreira', () => B.sys.career && B.sys.career.view],
  ['Bens', () => B.sys.assets && B.sys.assets.view], ['Sua ficha', () => B.screens && B.screens.sheetMe], ['Menu', () => B.screens && B.screens.menu]
];
const FUNDO = 3; // quantas telas abaixo da entrada

// Olhar uma tela pode mexer no jogo (marca mensagem como lida, sorteia vitrine). Por isso a varredura roda numa cópia da vida, com a interface muda.
const MUDOS = ['push', 'open', 'back', 'close', 'refresh', 'render', 'toast', 'modal', 'act', 'ask', 'confirm', 'info', 'pump', 'confetti'];
const naCopia = (G2, fn) => {
  const G = B.G, u = B.ui, cap = [], velho = {}, vb = {};
  for (const k of MUDOS) velho[k] = u[k];
  for (const k of ['save', 'saveMeta', 'achieve', 'sfx']) { vb[k] = B[k]; B[k] = () => {}; }
  for (const k of MUDOS) u[k] = () => {};
  u.push = u.open = v => { cap.push(v); };
  B.G = G2;
  try { return fn(f => { cap.length = 0; try { f(); } catch (e) { } return cap[cap.length - 1] || null; }); }
  finally { B.G = G; for (const k of MUDOS) u[k] = velho[k]; for (const k in vb) B[k] = vb[k]; }
};
const olha = v => { try { const r = typeof v === 'function' ? v() : v; return r && Array.isArray(r.items) ? r : null; } catch (e) { return null; } };
const planos = r => { const L = []; for (const it of r.items) { if (!it) continue; if (it.tiles) L.push(...it.tiles.filter(Boolean)); else if (it.t) L.push(it); } return L; };
const textoS = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');

let IDX = null;
const novaVarredura = () => {
  const G = B.G, c = Object.assign({}, G, { _queue: [], log: (G.log || []).slice(-3) });
  return { G, chave: B.sig() + '|' + G.year + '|' + G.me.age, G2: JSON.parse(JSON.stringify(c)), fila: RAIZ.map(([nome, v]) => ({ nome, v: v(), via: [nome], n: 0 })), L: [], vistos: new Set(), telas: new Set(), gente: new Set(), atos: new Map(), pronto: false };
};
const passo = (X, naveg) => {
  const q = X.fila.shift(), v = q.v; if (!v) return;
  if (typeof v === 'function') { if (X.telas.has(v)) return; X.telas.add(v); }
  const r = olha(v); if (!r) return;
  for (const it of planos(r)) {
    if (it.campo || it.fold || it.pend || it.dis || !it.fn) continue;
    const t = textoS(it.t), n = norm(t); if (!n || GENERICO.test(n)) continue;
    let rosto = null, p = it.av && it.av.id && it.av !== B.G.me ? it.av : null;
    // numa tela interna, a linha com rosto pode abrir outra coisa (os cuidados com a mãe, por exemplo)
    if (p && q.via.length > 1 && ehNav(it.fn)) { const w = olha(naveg(it.fn)); if (w && w.top !== topoDe(p.id)) { rosto = p.id; p = null; } }
    if (p) { if (!X.gente.has(p.id)) { X.gente.add(p.id); X.L.push({ pid: p.id, rl: norm(B.relName(p)), t, s: textoS(it.s), n, sin: ' ' + norm(B.relName(p) + ' ' + (p.job || '') + ' ' + (p.species || '')), x: '', d: 0 }); X.fila.push({ pessoa: p.id }); } continue; }
    const nav = ehNav(it.fn), k = n + '|' + (nav ? it.icon : q.via[q.via.length - 1]);
    if (X.vistos.has(k)) continue; X.vistos.add(k);
    X.L.push({ t, icon: it.icon, rosto, s: textoS(it.s), n, sin: sinDe(n) + (it.busca ? ' ' + norm(it.busca) : ''), x: norm(it._s || it.s), via: q.via, nav, d: q.n });
    if (nav && q.n < FUNDO && !RASO.test(n)) { const w = naveg(it.fn); if (w) X.fila.push({ v: w, via: q.via.concat(t), n: q.n + 1 }); }
  }
};
const topoDe = id => { const r = olha(() => B.sys.people.viewPerson(id)); return r && r.top; };
// o que dá para fazer com alguém vira um resultado só ("Dar presente"), que abre a lista de pessoas
const passoPessoa = (X, id) => {
  const r = olha(() => B.sys.people.viewPerson(id)); if (!r) return;
  for (const it of planos(r)) {
    if (!it.fn || it.dis || it.fold || it.campo || (it.av && it.av.id)) continue;
    const t = textoS(it.t), n = norm(t), k = 'p|' + n;
    let e = X.atos.get(k);
    if (!e) { e = { k, t, icon: it.icon, n, sin: sinDe(n), x: '', d: 1, com: [] }; X.atos.set(k, e); X.L.push(e); }
    e.com.push(id);
  }
};
const varre = (X, ms) => {
  const t0 = Date.now();
  naCopia(X.G2, naveg => { while (X.fila.length) { const q = X.fila[0]; if (q.pessoa) { X.fila.shift(); passoPessoa(X, q.pessoa); } else passo(X, naveg); if (ms && Date.now() - t0 > ms) break; } });
  if (!X.fila.length) { X.pronto = true; X.G2 = null; X.telas = null; }
  return X;
};
// índice inteiro de uma vez (testes) ou o que já houver
MN.indice = () => { if (!IDX || IDX.G !== B.G || IDX.chave !== B.sig() + '|' + B.G.year + '|' + B.G.me.age) IDX = novaVarredura(); while (!IDX.pronto) varre(IDX, 0); return IDX.L; };

const VAZIAS = new Set('de da do das dos a o as os e em no na um uma para pra pro com meu minha meus minhas seu sua seus suas como quero fazer ir onde ver que eu me'.split(' '));
const raizP = w => w.length > 4 ? w.replace(/(oes|aes)$/, 'ao').replace(/(ns)$/, 'm').replace(/is$/, 'l').replace(/([aeiou][rz])es$/, '$1').replace(/s$/, '') : w;
const casa = (campo, tk) => { // 3 = palavra inteira, 2 = começo de palavra, 1 = no meio
  let m = 0;
  for (const w of campo.split(' ')) { if (!w) continue; if (w === tk || raizP(w) === raizP(tk)) return 3; if (w.startsWith(tk)) m = Math.max(m, 2); else if (tk.length >= 5 && w.includes(tk)) m = Math.max(m, 1); }
  return m;
};
const enxuto = e => e.l || (e.l = e.n.split(' ').filter(w => !VAZIAS.has(w)).join(' ') || e.n);
const peso = e => enxuto(e).split(' ').length; // nome curto que casa inteiro vale mais
const nota = (e, tks, frase) => {
  let s = 0, ok = 0, forte = 0;
  for (const tk of tks) {
    const a = casa(e.n, tk), b = casa(e.sin, tk), c = a || b ? 0 : casa(e.x, tk);
    if (a || b || c) ok++; if (a > 1 || b > 1) forte++;
    s += Math.max(a ? 20 + a * 15 + 35 / peso(e) : 0, b ? 25 + b * 15 : 0, c ? 5 + c * 5 : 0);
  }
  if (!ok) return null;
  if (e.n === frase || enxuto(e) === tks.join(' ')) s += 60; else if (e.n.startsWith(frase)) s += (e.n + ' ').startsWith(frase + ' ') ? 30 : 12;
  if (e.pid) s += e.rl === frase ? 70 : 8;
  if (e.via && e.via[1] === 'Crimes') s -= 45;
  return { e, ok, forte, s: s - e.d * 4 + (e.nav ? 3 : 0) };
};
const dist1 = (a, b) => { // no máximo uma letra trocada, sobrando ou faltando
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
};
const foraDaqui = () => (B.sys.novidades && B.sys.novidades.palavras ? B.sys.novidades.palavras() : ''); // o que mora na tela inicial e o que é novo
const sabida = tk => SIN.some(x => casa(x[1], tk) >= 2) || CEDO.some(x => casa(x[2], tk) >= 2) || casa(foraDaqui(), tk) >= 2;
MN.casa = casa;
MN.procura = (texto, L = MN.indice()) => {
  const frase = norm(texto); if (!frase) return { L: [], tipo: 'vazio' };
  let tks = frase.split(' ').filter(w => !VAZIAS.has(w)); if (!tks.length) tks = frase.split(' ');
  const cl = (T, min) => L.map(e => nota(e, T, frase)).filter(r => r && r.ok >= min).sort((a, b) => b.ok - a.ok || b.s - a.s).map(r => r.e);
  let r = cl(tks, tks.length); if (r.length) return { L: r, tipo: 'certo' };
  // uma letra errada
  const erro = tk => tk.length > 3 && !sabida(tk); // palavra que a busca conhece não é erro de digitação: só não está ao seu alcance agora
  const voc = new Set(); L.forEach(e => (e.n + ' ' + e.sin).split(' ').forEach(w => { if (w.length > 3) voc.add(w); }));
  const T2 = tks.map(tk => !erro(tk) || [...voc].some(w => w.startsWith(tk)) ? tk : [...voc].find(w => dist1(w, tk)) || (tk.length > 5 && [...voc].find(w => w.length > tk.length && dist1(w.slice(0, tk.length), tk))) || tk);
  if (T2.some((t, i) => t !== tks[i])) { r = cl(T2, T2.length); if (r.length) return { L: r, tipo: 'quase', quis: T2.join(' ') }; }
  if (tks.length > 1) { r = L.map(e => nota(e, tks, frase)).filter(x => x && x.forte).sort((a, b) => b.forte - a.forte || b.s - a.s).map(x => x.e); if (r.length) return { L: r, tipo: 'parte' }; }
  return { L: [], tipo: 'nada' };
};

// ---------- abrir o resultado, na vida de verdade ----------
const acha = (r, n) => planos(r).find(it => !it.pend && !it.campo && !it.fold && norm(textoS(it.t)) === n);
// a mesma tela, com o item aceso, fora da dobra e rolado até o meio
const marcada = (v, texto) => {
  let vez = true; const n = norm(texto);
  return () => {
    let r = typeof v === 'function' ? v() : v; if (!r || !vez) return r;
    vez = false;
    let it = acha(r, n); if (!it) return r;
    if (it.hide && it._f) { dobras()[it._f] = 1; r = typeof v === 'function' ? v() : v; it = acha(r, n) || it; }
    it.mark = true;
    const m0 = r.mount;
    return Object.assign({}, r, { mount: el => { if (m0) m0(el); const b = el.querySelector && el.querySelector('.mark'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' }); } });
  };
};
const segue = fn => { const u = B.ui, p0 = u.push; let v = null; u.push = x => { v = x; }; try { fn(); } finally { u.push = p0; } return v; };
MN.abre = e => {
  if (e.pid) { if (B.npc(e.pid)) UI().push(() => B.sys.people.viewPerson(e.pid)); return true; }
  if (e.com) {
    const ids = e.com.filter(id => B.npc(id));
    const vai = id => UI().push(marcada(() => B.sys.people.viewPerson(id), e.t));
    if (ids.length === 1) { vai(ids[0]); return true; }
    UI().push(() => ({ title: e.t, items: [{ h: 'Com quem?' }, ...ids.map(id => B.npc(id)).filter(Boolean).sort((a, b) => perto(a) - perto(b) || (b.bond || 0) - (a.bond || 0)).map(p => ({ av: p, t: B.name(p), s: p.alive ? `${B.relName(p)} · ${B.anos(p.age)}` : `${B.relName(p)} · em memória`, meter: p.alive ? { v: p.bond } : null, go: true, fn: () => vai(p.id) }))] }));
    return true;
  }
  let v = (RAIZ.find(x => x[0] === e.via[0]) || [])[1]; v = v && v();
  for (const t of e.via.slice(1)) { const r = olha(v), it = r && acha(r, norm(t)), w = it && ehNav(it.fn) && segue(it.fn); if (!w) break; v = w; }
  const r = v && olha(v), it = r && acha(r, e.n);
  if (!it) { // vitrine que gira (imóveis, vagas) ou item que saiu do ar: abre a tela mais próxima
    if (r) UI().push(v); else UI().toast('Isso mudou de lugar. Busque de novo.', '🔎');
    return !!r;
  }
  if (ehNav(it.fn)) { const w = segue(it.fn); if (w) { UI().push(w); return true; } }
  UI().push(marcada(v, e.t));
  return true;
};

// ---------- tela ----------
// o que existe, mas ainda não é para a sua idade (só para explicar um "não achei")
const CEDO = [[18, 'Imposto de renda', 'imposto cartao fatura'], [55, 'Aposentadoria', 'aposentar aposentadoria inss'], [18, 'Adotar uma criança', 'filho adotar'], [18, 'Casamento', 'casar casamento'], [18, 'Faculdade', 'faculdade enem vestibular universidade'], [12, 'Terapia', 'terapia psicologo'], [17, 'Forças Armadas', 'exercito militar'], [18, 'Emigrar', 'emigrar pais exterior'], [18, 'Apostas & cassino', 'aposta apostas cassino loteria'], [18, 'Tatuagem', 'tatuagem piercing tattoo'], [18, 'Testamento', 'testamento heranca'], [18, 'Bobinder', 'bobinder tinder'], [18, 'Balada', 'balada boate'], [18, 'Casa própria', 'comprar financiamento imovel'], [18, 'Abrir negócio', 'negocio empresa mei cnpj rico'], [18, 'Empréstimo', 'emprestimo'], [16, 'Licenças', 'licenca cnh dirigir carteira habilitacao'], [7, 'Viagens', 'viagem viajar'], [16, 'Título de eleitor', 'votar titulo eleicao'], [16, 'Política', 'politica vereador prefeito presidente'], [10, 'Bicos', 'bico dinheiro'], [14, 'Emprego', 'emprego trabalho trabalhar vaga profissao salario policia bombeiro professor advogado'], [13, 'Redes sociais', 'bobogram instagram seguidores rede'], [13, 'Paquera', 'namorar namorado namorada amor beijar paquera'], [14, 'Academia', 'academia malhar musculacao'], [12, 'Banco', 'banco investir'], [60, 'Melhor idade', 'domino bingo hidroginastica idade idoso'],
  [11, 'ZapZap', 'zap zapzap whatsapp mensagem grupo'], [12, 'BoboTube', 'bobotube youtube youtuber canal video'], [18, 'Bobo Brother Brasil', 'bbb reality brother'], [16, 'Programa Espacial', 'espaco astronauta marte foguete'], [12, 'Crimes', 'crimes roubar assaltar ladrao mafia golpe furto'], [18, 'Mudar de nome', 'nome cartorio'],
  [18, 'Processar alguém', 'processar advogado justica tribunal'], [12, 'Veículos', 'carro moto veiculo automovel'], [12, 'Laboratório', 'laboratorio patente cientista ciencia'], [12, 'Escrever um livro', 'escritor escritora escrever publicar'], [18, 'Cirurgia plástica', 'plastica botox silicone'], [18, 'Morar fora', 'morar fora estrangeiro visto'],
  [18, 'Sítio', 'sitio fazenda horta galinha'], [18, 'Luxo', 'luxo joia iate jatinho'], [3, 'Quintal', 'quintal gude esconde pique', 11]];
// o que não tem porta em menu nenhum: a busca diz onde fica
const DICAS = [
  [/^e se$|outro caminho|outra escolha|voltar no tempo|mudar o passado/, '🚪 <b>E se?</b> fica na tela de despedida: quando a vida acabar, dá para ver ou viver o outro caminho.'],
  [/fantasma|assombra|depois da morte/, '👻 <b>Ficar mais um pouco</b> fica na tela de despedida, quando a vida acaba.'],
  [/escuro|\btemas?\b|modo claro|noturno|\bdark\b/, '🌙 Não tem botão: o jogo fica claro ou escuro junto com o seu aparelho.'],
  [/compartilh|cartao da vida|\bprint\b/, '🖼️ Na despedida dá para baixar o <b>cartão da vida</b>. O gibi e os desenhos do Ateliê também viram imagem.'],
  [/^sonh(o|os|ar)$/, '💭 Sonho aparece no diário, na linha com uma lua: toque para ver. O <b>sonho de vida</b> se escolhe aos 14 e fica na Ficha.'],
  [/filme da (minha |sua )?vida/, '🎬 <b>O filme da sua vida</b> passa na despedida. A partir dos 80, ele também fica na Ficha.', () => B.G.me.age < 80],
  [/instalar|offline|sem internet|aplicativo/, '📲 No site do jogo, Ajustes tem <b>Dá para instalar</b>. Aqui dentro não aparece.', () => !(B.MENU.cfg || []).some(d => d.id === 'bolso')],
  [/predios?\b|sindic|condominio|elevador/, '🏢 <b>O prédio</b> aparece em Bens para quem mora em apartamento.', () => !(B.sys.predio && B.sys.predio.atual && B.sys.predio.atual())],
  [/^misterios?$|detetive|investig/, '🔎 <b>O mistério</b> aparece em Ações quando algo estranho acontecer na rua.', () => !menuDe('acts', 'mq_quadro').length],
  [/aposenta/, () => { const a = B.sys.career.retireAge(B.G); return `🏖️ Aposentadoria: aos ${a} anos, com 15 de contribuição. Ou a partir dos 55, com 35 de contribuição.`; }, () => B.G.me.age >= 18 && !!B.sys.career.retireRule && !B.sys.career.retireRule(B.G).ok]
];
const dica = q => { for (const [re, t, se] of DICAS) try { if (re.test(q) && (!se || se())) return typeof t === 'function' ? t() : t; } catch (e) { } return ''; };
let ultima = '';
const IDEIAS = [[0, 'cinema'], [0, 'cachorro'], [0, 'futebol'], [0, 'estudar'], [7, 'país'], [12, 'academia'], [14, 'emprego'], [16, 'dentista'], [16, 'piada'], [18, 'circo'], [18, 'viagem'], [18, 'adotar'], [18, 'casa'], [30, 'terapia'], [60, 'baile']];
const linha = e => ({ av: e.pid || e.rosto ? B.npc(e.pid || e.rosto) : null, icon: e.icon, t: e.t, s: e.pid ? e.s : e.com ? (e.com.length === 1 && B.npc(e.com[0]) ? 'Com ' + B.first(B.npc(e.com[0])) : `Com ${e.com.length} pessoas · escolha uma`) : e.via.join(' › '), go: true, fn: () => MN.abre(e) });
MN.resultados = (texto, L, pronto = true) => {
  const G = B.G, q = norm(texto);
  if (!q) {
    const id = IDEIAS.filter(x => G.me.age >= x[0]).map(x => x[1]).slice(-8);
    return [{ html: `<p class="note">Escreva o que você quer fazer ou o nome de alguém. Por exemplo:</p><div class="mn-ideias">${id.map(w => `<button class="btn sm" data-ideia="${w}">${w}</button>`).join('')}</div>` }];
  }
  let W = q.split(' ').filter(w => !VAZIAS.has(w)); const longe = x => G.me.age < x[0] || G.me.age > (x[3] || 999), diz = x => W.some(w => w.length > 2 && casa(x[2], w) >= (w.length > 4 ? 2 : 3));
  let cedo = CEDO.find(x => longe(x) && diz(x));
  let r = MN.procura(texto, L); const out = [], NB = B.sys.novidades && B.sys.novidades.busca, dc = dica(q);
  let N = NB ? NB(W) : [];
  if (!r.L.length && !N.length && !cedo && !dc) { // letra errada no nome de uma coisa que não está ao alcance
    const V = (foraDaqui() + ' ' + CEDO.map(x => x[2]).join(' ')).split(' '), W2 = W.map(w => (w.length < 5 ? w : V.find(x => x.length > 4 && dist1(x, w)) || w));
    if (W2.some((w, i) => w !== W[i])) { W = W2; N = NB ? NB(W) : []; cedo = CEDO.find(x => longe(x) && diz(x)); }
  }
  const fora = N.filter(x => x.t), falta = N.filter(x => x.note); // o que mora na tela inicial e o que ainda não dá
  if (r.tipo !== 'certo' && (cedo || falta.length || dc || fora.length || (G.prison && CEDO.some(diz)))) r = { L: [], tipo: 'nada' };
  if (dc) out.push({ note: dc });
  if (r.tipo === 'quase') out.push({ note: `Mostrando resultados para <b>${B.esc(r.quis)}</b>.` });
  if (r.tipo === 'parte') out.push({ note: 'Nada com todas as palavras. O mais parecido:' });
  const X = r.L.slice(0, 20).map(linha), nome = r.L[0] && (r.L[0].pid || W.every(w => casa(r.L[0].n, w) >= (w.length < 4 ? 3 : 2))); X.splice(nome ? 1 : 0, 0, ...fora); out.push(...X); // quem tem a palavra no nome vem antes
  const porque = cedo && !fora.length && (W.length < 2 || !r.L.length) && !r.L.some(e => casa(e.n, W[0] || q) >= 2) ? [{ note: `${cedo[1]}: ${G.me.age < cedo[0] ? `só a partir dos ${cedo[0]} anos` : `só até os ${cedo[3]} anos`}.` }] : [];
  const seg = falta.length ? falta : dc ? [] : porque; if (r.L.length || fora.length) out.push(...(nome ? [] : seg));
  if (r.L.length > 20) out.push({ note: `E mais ${r.L.length - 20}. Escreva um pouco mais para afinar.` });
  if (!r.L.length && !fora.length) {
    if (!pronto) return [{ note: 'Procurando…' }];
    if (seg.length || dc) return out.concat(seg);
    out.push({ empty: `Nada com “${String(texto).trim().slice(0, 40)}” por aqui.` });
    out.push({ note: G.prison ? 'Preso, só aparece o que dá pra fazer aí dentro. O resto volta com a liberdade.'.replace('Preso', 'Pres' + B.o()) : B.away() ? 'Longe da Terra, só aparece o que funciona na nave.' : 'Tente outra palavra. A busca só mostra o que você pode fazer agora.' });
  }
  return out;
};
let tique = 0;
MN.viewBusca = () => ({
  title: 'Buscar', semLupa: true,
  top: `<div class="mn-q"><input id="mnQ" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="Dentista, academia, Maria…" aria-label="Buscar em todos os menus" value="${B.esc(ultima)}"></div><p id="mnN" class="mn-vh" role="status"></p><div id="mnR"></div>`,
  items: [],
  mount: el => {
    const inp = el.querySelector('#mnQ'), box = el.querySelector('#mnR'); if (!inp || !box) return;
    const vivo = () => box.isConnected, conta = el.querySelector('#mnN'); let pintou = 0;
    const chave = B.sig() + '|' + B.G.year + '|' + B.G.me.age;
    if (!IDX || IDX.G !== B.G || IDX.chave !== chave) IDX = novaVarredura();
    const X = IDX;
    const pinta = () => { ultima = inp.value; const fns = []; const R = MN.resultados(inp.value, X.L, X.pronto); box.innerHTML = UI().items(R, fns); el._fns = fns; pintou = Date.now(); if (X.pronto && norm(inp.value)) conta.textContent = fns.length === 1 ? '1 resultado' : `${fns.length} resultados`; };
    const anda = () => { if (!vivo() || X !== IDX || X.pronto) return; varre(X, 8); if (norm(inp.value) && (X.pronto || Date.now() - pintou > 250)) pinta(); if (!X.pronto) setTimeout(anda, 0); };
    inp.addEventListener('input', () => { clearTimeout(tique); tique = setTimeout(() => { if (vivo()) pinta(); }, 60); });
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); clearTimeout(tique); pinta(); inp.blur(); } });
    box.addEventListener('click', ev => { const b = ev.target.closest('[data-ideia]'); if (!b) return; B.sfx('tap'); inp.value = b.dataset.ideia; pinta(); });
    pinta();
    if (!ultima) inp.focus({ preventScroll: true });
    setTimeout(anda, 30);
  }
});
B.on('newLife', () => { ultima = ''; IDX = null; });

// ---------- estilo ----------
B.css(`
.grid2{margin-bottom:8px}
.row.find{min-height:46px;padding:4px 12px;background:var(--bg2);border-width:2px;border-radius:14px;gap:8px;margin-bottom:10px}
.row.find .ri{width:26px;height:26px;background:none;font-size:18px}
.row.find .rt b{font-weight:700;color:var(--tx2);font-size:15px}
.row.slim{min-height:52px;padding:6px 10px;margin-bottom:6px}
.row.slim .ri{width:36px;height:36px;border-radius:11px;font-size:20px}
.row.gente{min-height:58px;padding:5px 10px}
.row.gente .ri{width:44px;height:44px}
.row.gente .mb{height:5px;margin-top:3px}
.grid2.deit{gap:7px;margin:2px 0 10px}
.deit .tile{display:grid;grid-template-columns:auto minmax(0,1fr);align-content:center;justify-content:start;gap:0 9px;min-height:56px;padding:7px 9px;text-align:left;font-size:15px;line-height:1.2}
.deit .tile .te{grid-row:1/3;align-self:center;font-size:25px;line-height:1.1}
.deit .tile small{grid-column:2;font-size:12.5px}
[data-texto] .deit .tile{gap:0 7px;padding:7px}
[data-texto] .deit .tile .te{font-size:21px}
.fic{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:0 0 10px}
.fic div{background:var(--bg2);border-radius:14px;padding:8px 11px;min-width:0}
.fic b{display:block;font:600 17px/1.2 var(--f-t);overflow-wrap:break-word}
.fic small{display:block;font-size:12.5px;font-weight:700;color:var(--tx2)}
.fic-m{padding:2px 6px 8px}
.row.fold{background:var(--bg2);border-style:dashed}
.row.fold .ri{background:var(--card)}
.row.fold .rr{display:flex;align-items:center;gap:9px;padding-right:3px}
.row.fold .rr::after{content:'';width:8px;height:8px;border:solid var(--tx2);border-width:0 2.5px 2.5px 0;transform:translateY(-2px) rotate(45deg);transition:transform .15s}
.row.fold[aria-expanded=true] .rr::after{transform:translateY(2px) rotate(225deg)}
.row.fold.sep{margin-top:16px}
.row.fold .rt small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row.in{margin-left:14px;width:calc(100% - 14px)}
.mark{border-color:var(--tom)!important;animation:mnmark 1.1s ease-out 2}
@keyframes mnmark{0%,100%{box-shadow:0 0 0 0 rgba(255,90,78,0)}35%{box-shadow:0 0 0 5px rgba(255,90,78,.35)}}
.mn-q{position:sticky;top:-8px;z-index:1;background:var(--bg);padding:8px 0 10px;margin-top:-8px}
.mn-q input{width:100%;min-height:48px;padding:10px 14px;border-radius:14px;border:2px solid var(--line);background:var(--bg2)}
.mn-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.mn-ideias{display:flex;flex-wrap:wrap;gap:8px;padding:0 4px}
.mn-ideias .btn{min-height:44px}
`);
})();
