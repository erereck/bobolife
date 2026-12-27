/* BoboLife — Mundos tortos (prefixo mt_): na criação, um mundo em que UMA regra é outra. CARREGAR DEPOIS de mundos_txt.js e de todos os que embrulham B.log e B.popup, ANTES de ese.js.
   O mundo é da vida: G.mt = { k mundo, e próxima cena, f [escolha de cada cena], a [idade de cada cena], u marcos do diário já ditos, l linhas de cor já ditas, x, xe ano e popup da última opção a mais, xr quantas foram usadas,
     tx [ano, resposta] do brinquedo, r rodízio das frases, cv de quem o cachorro já falou, e o que o mundo guarda: mi minutos · dado, qn · ap apelido · cad caderno · pl [ano, valor] plantado · t pistas · i0 anos começados }
   Sem G.mt nada aqui faz conta, sorteia ou escreve: a vida normal é a mesma com e sem este arquivo. G.mtv = mundo de quem veio antes (o herdeiro escolhe se fica nele).
   Cena = evento mt_<mundo>_<n>, que só existe na hora em que é a vez dela e ocupa a vaga de popup do ano (G.yr.eq). */
'use strict';
(function () {
const B = window.B, MT = B && B.sys && B.sys.mundos; if (!MT || !B.addMenu) return;
const W = MT.W, X = MT.T, UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), id = G => G.me.age;
const em = k => { const m = B.G && B.G.mt; return !!m && (!k || m.k === k); }, de = G => (G && G.mt && W[G.mt.k]) || null;
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sorte = (G, k) => hash([k, G.me.first, G.me.last, G.birthYear, G.me.birth && G.me.birth.d, G.me.birth && G.me.birth.m, G.city0 || ''].join('|'));
const fora = G => !!(G.prison || (B.away && B.away()) || (G.rs && G.rs.in));
const luto = G => G.npcs.some(p => !p.alive && p.deathYear === G.year && ['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo', 'melhoramigo', 'neto'].includes(p.rel));
const fresh = (k, L) => { const G = B.G, r = G.mt.r = G.mt.r || {}, n = r[k] = (r[k] || 0) + 1; return L[(Math.floor(sorte(G, k) * L.length) + n) % L.length]; }; // em rodízio: só repete depois de dizer todas
const LIVRE = new Set(), livre = t => { if (typeof t === 'string') { if (LIVRE.size > 300) LIVRE.clear(); LIVRE.add(t); } return t; }; // o que este arquivo escreve já está na língua do mundo

// ==== QUEM ESTÁ NA CENA
const UNICO = ['mae', 'pai', 'conjuge', 'namorado', 'noivo'];
const chama = p => (p.ps === 'cr' ? B.gp(p, 'o menino', 'a menina') + ' da casa ao lado' : p.ps === 'v' ? B.gp(p, 'o seu vizinho ', 'a sua vizinha ') + p.first : p.ps ? p.first : B.gp(p, 'o seu ', 'a sua ') + B.relName(p).toLowerCase() + (UNICO.includes(p.rel) ? '' : ' ' + p.first));
const curto = p => (p.ps === 'cr' ? B.gp(p, 'o menino', 'a menina') : !p.ps && (p.rel === 'mae' || p.rel === 'pai' || p.rel === 'avo') ? B.gp(p, 'o seu ', 'a sua ') + B.relName(p).toLowerCase() : p.first);
const JUNTA = { de: ['do', 'da', 'dos', 'das'], em: ['no', 'na', 'nos', 'nas'], por: ['pelo', 'pela', 'pelos', 'pelas'], a: ['ao', 'à', 'aos', 'às'] };
const T = MT.tx = (t, c = {}) => {
  const G = B.G, m = G.mt || {}, p = c.p || { first: '', g: 'm', ps: 'x' }, q = chama(p), s = curto(p);
  const M = { p: q, P: B.cap(q), s, S: B.cap(s), juntos: B.gpar(p, 'juntos', 'juntas'), i: id(G), anos: B.anos(id(G)), v: c.v || '', k: B.num(Math.max(1, id(G)) * 365), ap: m.ap || 'Dani', troca: c.tr || '', h: c.h };
  return String(t).replace(/\{(\w+)\}/g, (x, k) => (M[k] != null ? M[k] : x)).replace(/\[([^\]/[]*)\/([^\]]*)\]/g, (_, a, b) => B.g(a, b)).replace(/<([^>/<]*)\/([^>]*)>/g, (_, a, b) => B.gp(p, a, b))
    .replace(/(^|[^\p{L}])(de|em|por|a) ([oa])(s?) (?=seu|sua|menin)/gu, (_, z, r, o, n) => z + JUNTA[r][(o === 'a' ? 1 : 0) + (n ? 2 : 0)] + ' ');
};
const perto = p => p.alive && !p.away && p.rel !== 'pet' && B.perto(p);
const melhor = L => L.slice().sort((a, b) => (b.bond || 0) - (a.bond || 0))[0] || null;
const inventa = (G, ps, k, age) => { const g = B.pick(['m', 'f']); return { first: k ? nome0(g, G.country) : B.freshName(g, G.country), g, ps, age }; };
const vizinho = G => inventa(G, 'v', 0, 50);
const elenco = (G, q) => {
  if (q === 'cria') return melhor(B.npcs(['mae', 'pai']).filter(perto)) || melhor(B.npcs('avo').filter(perto)) || melhor(B.npcs(['tio', 'irmao', 'padrasto']).filter(p => perto(p) && p.age >= 16)) || vizinho(G);
  if (q === 'par') { const x = B.partner(); return (x && perto(x) && x) || melhor(B.npcs(['melhoramigo', 'amigo']).filter(perto)) || melhor(B.npcs(['irmao', 'mae', 'pai', 'filho']).filter(p => perto(p) && p.age >= 16)) || vizinho(G); }
  if (q === 'novo') { const L = k => B.npcs(k).filter(p => perto(p) && p.age >= 6).sort((a, b) => a.age - b.age)[0]; return L('neto') || L('sobrinho') || L('filho') || inventa(G, 'cr', 0, 9); }
  return q === 'fora' ? inventa(G, 'x', 1, 30) : q === 'colega' ? inventa(G, 'x', 0, id(G)) : null;
};

// ==== A LÍNGUA DO MUNDO: o que muda em qualquer texto do jogo, sem mexer em quem escreveu
const letra = '[^\\p{L}\\d]', palavra = (s, f) => new RegExp(`(^|${letra})(${s})(?=${letra}|$)`, f || 'giu');
const igual = (a, b) => (a[0] !== a[0].toLowerCase() ? B.cap(b) : b);
const MASC = { no: 'na', do: 'da', ao: 'à', aos: 'às', num: 'numa', um: 'uma', o: 'a', nos: 'nas', dos: 'das', os: 'as', todo: 'toda', todos: 'todas', neste: 'nesta', nesse: 'nessa', naquele: 'naquela', este: 'esta', esse: 'essa', aquele: 'aquela', 'último': 'última', 'próximo': 'próxima', primeiro: 'primeira', segundo: 'segunda', terceiro: 'terceira', outro: 'outra', pelo: 'pela', meio: 'meia', dois: 'duas', pelos: 'pelas', uns: 'umas', seus: 'suas', meus: 'minhas', esses: 'essas', mesmo: 'mesma' };
const RX = {
  fim: palavra('(?:fim|fins|final|finais) de semana'), dia: new RegExp(`(^|${letra})((?:(?:${Object.keys(MASC).join('|')})\\s+)*)(sábado|domingo)(s?)(?=${letra}|$)`, 'giu'), feira: /(terça|quarta|quinta|sexta)(s?)-feira/gi,
  os: /(^|[^\p{L}])(os|dos|nos|aos|pelos|uns|seus|meus|esses)(?= -?\d[\d.,]*(?: (?:mil|mi|bi|tri)(?: de)?)? batatas)/giu,
  sos: /(^|[^\p{L}])(às|das|nas|as|e) (terças|quintas|sextas)(?!\p{L})/giu,
  so: /(^|[^\p{L}])(na|da|de|à|até|toda|nesta|desta|numa|uma|última|próxima|a|é|era|pra|para|desde|chega) (terça|quarta|quinta|sexta)(?=[.,;:!?”)]|$| (?:para sempre|a segunda|do conselho|ele|ela|já|eu|você|de manhã|à noite|à tarde|passada|seguinte|que vem|e|foi|tem|era)(?![\p{L}]))/giu,
  ter: /(^|[^\p{L}])(terça)(s?)(?![\p{L}-]| parte)/giu, mais: /(^|[^\p{L}])((?:toda|cada|até|de|desde) )(quarta|quinta|sexta)(?![\p{L}-]| (?:de Cinzas|vez|série|categoria|geração|mão|a (?:segunda|domingo)))/giu, faixa: /(segunda) (a|e|ou) (?:quarta|quinta|sexta)(?![\p{L}-]| (?:vez|série))/giu, as: /(^|[^\p{L}])(às )(quartas|quintas|sextas)(?![\p{L}-]| de final)/giu,
  ini: /(^|[.!?:“"] ?)(Terça|Quarta|Quinta|Sexta)(?=, | é dia| de rodízio| de manhã)/gu,
  real: /(-?)R\$[\s\u00a0]?(-?)(\d+(?:\.\d{3})*)(,\d+)?(?:[\s\u00a0](mil|mi|bi|tri|milhões|milhão|bilhões|bilhão)(?![\p{L}]))?/gu
};
const batatas = (m, a, b, n, d, u) => {
  const s = a || b ? '-' : ''; if (u) return `${s}${n}${d || ''} ${u}${u === 'mil' ? '' : ' de'} batatas`;
  const c = d ? +('0.' + d.slice(1)) : 0; if (n === '0' && c) return 'meia batata';
  const meia = c >= .25 && c < .75; if (c >= .75) n = B.num(+n.replace(/\./g, '') + 1); return `${s}${n} batata${n === '1' ? '' : 's'}${meia ? ' e meia' : ''}`;
};
const CAO = { latido: 'comentário', latidos: 'comentários', latiu: 'falou', latiram: 'falaram', latindo: 'falando', latir: 'falar', latia: 'falava', latiam: 'falavam', late: 'fala', latem: 'falam' }, CAORX = palavra(Object.keys(CAO).join('|'));
const LINGUA = {
  batata: t => (/R\$|rea[li]|centavo|batatas/.test(t) ? t.replace(RX.real, batatas).replace(/R\$/g, 'batatas').replace(/(dois|(\p{L}+)entos) reais/gu, (m, a, b) => (b ? b + 'entas' : 'duas') + ' batatas').replace(/(\d|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|[cq]u?atorze|quinze|vinte|enta|trinta|cem|mil|milh(?:ões|ão) de|em) reais(?!\p{L})/gu, '$1 batatas').replace(/(um|cada) real(?![\p{L}])/gu, (m, a) => (a === 'um' ? 'uma' : a) + ' batata').replace(/(um )?centavo(s?)(?![\p{L}])/gu, (m, a, b) => (a ? 'uma ' : '') + 'casca' + b).replace(RX.os, (m, a, b) => a + igual(b, MASC[b.toLowerCase()])).replace(' batatas dobradinho ', ' batatas, uma por uma, ') : t),
  cachorro: t => (/lat/i.test(t) ? t.replace(CAORX, (m, a, b) => a + igual(b, CAO[b.toLowerCase()])) : t),
  segunda: t => (/domingo|sábado|feira|terça|quarta|quinta|sexta|de semana/i.test(t) ? t.replace(RX.fim, (m, a, b) => a + (/^f?ins/i.test(b) ? 'domingos' : igual(b, 'domingo'))).replace(RX.dia, (m, a, pre, b, s) => { const x = pre.replace(/\S+/g, w => igual(w, MASC[w.toLowerCase()] || w)); return a + x + (pre ? 'segunda' : igual(b, 'segunda')) + s; }).replace(RX.feira, (m, b, s) => igual(b, 'segunda') + s + '-feira').replace(RX.so, '$1$2 segunda').replace(RX.sos, '$1$2 segundas').replace(RX.ini, '$1Segunda').replace(RX.ter, (m, a, b, s) => a + igual(b, 'segunda') + s).replace(RX.mais, '$1$2segunda').replace(RX.as, '$1$2segundas').replace(RX.faixa, '$1 $2 segunda').replace(/(segundas?) (inteir|comprid|seguid|retrasad|perdid|corrid|chei|bonit|prolongad|passad|sossegad|tranquil|épic)o(?=s?(?!\p{L}))/giu, '$1 $2a') : t),
  silencio: t => t.replace(/em silêncio(?! \()(?=[.,;!?])/, () => 'em silêncio (' + ['meia tarifa', 'no débito', 'com nota', 'parcelado', 'por conta da casa'][Math.floor(hash(t) * 5)] + ')')
};
const fala = t => { const f = typeof t === 'string' && B.G && B.G.mt && LINGUA[B.G.mt.k]; return f && !LIVRE.has(t) ? f(t) : t; };
MT.fala = fala;
const falaH = h => (typeof h === 'string' ? h.replace(/(^|>)([^<]+)/g, (m, a, b) => a + fala(b)) : h);
const resp = r => {
  if (!r || !em()) return r; if (typeof r === 'string') return fala(r); if (typeof r !== 'object') return r; if (r.then) return r.then(resp);
  const o = Object.assign({}, r); if (o.t) o.t = fala(o.t); if (o.title) o.title = fala(o.title); if (o.html) o.html = falaH(o.html); if (o.next) o.next = veste(o.next); if (o.choices) o.choices = o.choices.map(botao); return o;
};
const botao = c => { if (!c || c._mt) return c; const o = Object.assign({}, c, { _mt: 1 }); if (typeof o.t === 'string') o.t = fala(o.t); if (typeof o.sub === 'string') o.sub = fala(o.sub); if (c.fx) o.fx = function () { return resp(c.fx.apply(this, arguments)); }; return o; };
const textos = d => { for (const k of ['title', 'text']) if (typeof d[k] === 'string') d[k] = fala(d[k]); if (d.html) d.html = falaH(d.html); return d; };
const veste = d => { if (!d || !em() || /^mt_/.test(d.ev || '')) return d; d = textos(Object.assign({}, d)); if (d.choices) d.choices = d.choices.map(botao); return d; };

// ==== A OPÇÃO A MAIS num popup que já existia. No mundo sem mentira, a opção de mentir continua lá: só não sai
const RISCO = /roub|furt|assalt|trapace|\btrair|suborn|fugir|apost|golpe|brig|soco|xing|vinga|invadir|esconder|tudo no|dívida|empréstimo|largar tudo|caso com|bater|demiss|divórc|separar|terminar|casar|noiv|adot|filho|mudar de/i;
const MENTE = /\bment[ie]|\bfing[ie]|\binventar (uma desculpa|que|uma? namor|um dentista|um compromisso|uma dor|uma viagem|uma profissão|outra|tudo)|^culpar\b|^negar( tudo| até| com sorriso|$)|^confirmar tudo|dizer que (está tudo|adorou|amou|não foi|não lembra|tem compromisso|estava de saída|a casa está|a câmera|foi outra|o cachorro comeu)|elogiar mesmo|sorrir amarelo|dar uma desculpa|jurar que não/i, PESA = /morr|falec|velóri|enterr|câncer|hospital|aborto|luto|diagnós/i;
const limpo = t => String(t).replace(/\s*\([^)]*\)\s*$/, '').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D“”"]/gu, '').replace(/[.!…\s]+$/, '').trim();
const cola = (pre, r) => { const y = typeof r === 'string' ? { t: r } : r || {}; return Object.assign({}, y, { t: livre(pre + (y.t ? ' ' + fala(y.t) : '')) }, y.html ? { html: `<p>${esc(pre)}</p>${y.html}` } : {}); };
const aperta = (h, pre) => { const r = h.fx ? h.fx() : null; return r && r.then ? r.then(x => cola(pre, x)) : cola(pre, r); };
const BOCA = ['A mentira estava pronta. A sua boca não quis saber.', 'Você ensaiou no espelho, e saiu outra coisa.', 'No meio da frase, a mentira tropeçou e caiu a verdade.', 'Você abriu a boca e saiu tudo, com detalhes.'];
const mais = d => {
  const G = B.G, m = G.mt, w = de(G); if (!w || !d.ev || /^mt_/.test(d.ev) || !d.choices || d.input || id(G) < 6 || fora(G)) return d;
  const L = d.choices.filter(c => { try { return c.fx && !c.mini && (!c.cond || c.cond()); } catch (e) { return false; } }); if (L.length < 2) return d;
  const bom = L.filter(c => !RISCO.test(c.t + ' ' + (c.sub || '')) && !MENTE.test(c.t));
  if (m.k === 'verdade' && bom.length) d.choices = d.choices.map(c => (L.includes(c) && MENTE.test(c.t) ? Object.assign({}, c, { sub: 'aqui, não sai', fx: () => aperta(bom[Math.floor(sorte(G, d.ev) * bom.length)], BOCA[Math.floor(sorte(G, d.ev + 'b') * BOCA.length)]) }) : c));
  if (!bom.length || L.length > 4 || L.length < d.choices.length || (G.year - (m.x || 0) < 5 && !(m.x === G.year && m.xe === d.ev)) || PESA.test(d.title + d.text) || sorte(G, 'x' + G.year) > .5) return d;
  const E = w.ex; m.x = G.year; m.xe = d.ev; // o popup refeito (jogo reaberto, “E se?”) volta com a mesma opção
  d.choices.push({ t: E.t, sub: E.s, _mt: 1, fx: () => { const V = bom.filter(c => { try { return !c.cond || c.cond(); } catch (e) { return false; } }), h = V[Math.floor(sorte(G, 'h' + G.year) * V.length)]; if (!h) return null; m.xr = (m.xr || 0) + 1; if (E.v) B.money(-Math.min(B.price(-E.v), Math.max(0, G.money))); B.stat('hap', 2); return aperta(h, T(E.r[(m.xr - 1) % E.r.length], { h: limpo(h.t) })); } });
  return d;
};
MT.mais = mais;
const pop0 = B.popup;
B.popup = function (d) {
  if (!em() || !d) return pop0.apply(this, arguments);
  const a = [].slice.call(arguments); try { a[0] = d = mais(veste(d)); } catch (e) { console.error('mundos popup', e); } // cópia: a definição de quem chamou fica como era
  const r = pop0.apply(this, a), q = B.G._queue, u = q && q[q.length - 1]; if (u && u.ev === d.ev && !/^mt_/.test(u.ev || '')) textos(u); return r; // os pacotes de dentro trocam o texto depois
};
if (B.restoreQueue) { const rq0 = B.restoreQueue; B.restoreQueue = function (G) { const r = rq0.apply(this, arguments); if (G && G.mt && G._queue && B.G === G) { const Z = B.sys.ese; G._queue = G._queue.map(d => { d = veste(d); try { return Z && Z.mudo ? d : mais(d); } catch (e) { return d; } }); } return r; }; }

// ==== O DIÁRIO: a língua do mundo e os marcos com outro fim
const MARCO = {
  nasceu: /^Você nasceu (?:um|uma) .*?\d{4}\./, escola: /^Primeiro dia de aula [^!]*!(?: Quem vai te dar aula é (?:Prof[ao]?\. )?[^.]+\.)?/, dezoito: /^Você completou 18 anos!(?: Agora é maior de idade\. 🎉)?/, formou: /^Você se formou no Ensino Médio!(?: 🎓🎉)?/, trinta: /^(?:Chegou aos 30|30 anos)[.!]/, quarenta: /^40 anos[.!]/, sessenta: /^60 anos[.!]/,
  namoro: /^.{0,140}?(?:Você e|Vocês) .{0,40}namorando!(?: 💘)?/, casou: /^Você se casou com [^.!]+[.!](?: 💒)?/, filho: /^(?:Nasceu!|Nasceram|Surpresa!|A inseminação deu|A barriga solidária deu|Você adotou uma? (?:recém|menin)|Nasceu (?:o seu|a sua|seu|sua) filh).*$/, emprego: /^Você foi contratad[oa] como .*$/, demitido: /^Você (?:foi demitid|perdeu o emprego).*$/, aposentou: /^Você se aposentou.*?\/ano\./, mudou: /^Você (?:se mudou|alugou) .*$/,
  morte: /^(?:Mãe|Pai|Avó|Avô|Irmã|Irmão|Esposa|Marido|Filha|Filho|Tia|Tio|Melhor amig[oa]|Amig[oa]|Sogr[oa]) .+? faleceu aos .+?\)\./, bicho: /^Cachorr[oa] .+? faleceu aos .+?\)\./
};
const linha = (G, t) => {
  const w = de(G), m = G.mt, u = m.u; t = fala(t);
  for (const k in w.li) { const n = u[k] || 0, L = w.li[k], r = n < L.length && MARCO[k] && MARCO[k].exec(t); if (!r || (n && G.year - (u[k + '_'] || 0) < 3)) continue; u[k] = n + 1; if (L.length > 1) u[k + '_'] = G.year; return livre(r[0] + ' ' + (/^Nasceram/.test(r[0]) ? T(L[n]).replace(/^O bebê conferiu o berço, a papelada e a sua cara\. Aprovou/, 'A dupla conferiu o berço, a papelada e a sua cara. Aprovou') : T(L[n]))); }
  return t;
};
const log0 = B.log;
B.log = function (t, c, dica) {
  if (!em() || typeof t !== 'string') return log0.apply(this, arguments);
  const G = B.G, b0 = G.log[G.log.length - 1], n = b0 ? b0.items.length : 0, r = log0.call(this, fala(t), c, dica), b = G.log[G.log.length - 1];
  try { if (G.me && b) for (let i = b === b0 ? n : 0; i < b.items.length; i++) { const it = b.items[i]; if (it && typeof it.t === 'string' && !LIVRE.has(it.t)) { const z = linha(G, it.t); if (z !== it.t && it.nr) it.nr[2] = z.length; it.t = z; } } } catch (e) { console.error('mundos diário', e); }
  return r;
};
const mem0 = B.memory; B.memory = function (t, i, p) { return em() ? mem0.call(this, fala(t), i, p) : mem0.apply(this, arguments); };
const fmt0 = B.fmt; B.fmt = function () { const s = fmt0.apply(this, arguments); return em('batata') ? s.replace(RX.real, batatas) : s; };

// ==== TODO MUNDO É DANI: o nome nasce assim, em qualquer pacote que batize alguém
const nome0 = B.firstName;
B.firstName = function (g) { const n = nome0.apply(this, arguments); return em('nome') ? soUm(g, B.rand(0, MT.AP.length - 1)) : n; };
const soUm = (g, i) => { for (let k = 0; k < MT.AP.length; k++) { const n = 'Dani ' + dito(MT.AP[(i + k) % MT.AP.length], g); if (!B.G || !B.G.npcs || !B.G.npcs.some(p => p.first === n)) return n; } return 'Dani ' + dito(MT.AP[i], g); }; // apelido repetido na mesma vida confunde
const dito = (s, g) => s.replace(/\[([^\]/]*)\/([^\]]*)\]/, (_, a, b) => (g === 'f' ? b : a));
const cartorio = G => { for (const p of G.npcs) if (p.rel !== 'pet' && p.first && !/^Dani(?![\p{L}])/u.test(p.first)) B.renameNpc(p, 'Dani ' + p.first); };
// o que a cidade diria de você, pelo que você fez de verdade
const apelidos = G => {
  const c = G.career || {}, f = G.flags || {}, L = [], a = (ok, n, q) => { if (ok && 'Dani ' + n !== G.mt.ap && !G.npcs.some(p => p.first === 'Dani ' + n)) L.push(['Dani ' + n, q]); }, pets = B.npcs('pet').length;
  a((G.record || []).length, 'da Cela 4', 'por causa daquele assunto que todo mundo finge que esqueceu'); a((G.fame || 0) >= 50, 'da Televisão', 'porque te viram na tela, de lado'); a(c.fb && c.fb.stage, 'do Gol', 'por um lance que a cidade inteira diz ter visto de perto'); a(c.music && !c.music.kid, 'do Refrão', 'porque ninguém lembra o resto da música'); a(c.pol && (c.pol.office || c.pol.endOff), 'da Promessa', 'e isso vem desde a campanha');
  a((f.marriages || 0) >= 2, 'Bis', 'desde o segundo casamento'); a((f.kids || 0) >= 3, 'da Van', 'desde que a família parou de caber no carro'); a(B.rico(G), 'do Portão Alto', 'e, quando perguntam, só apontam o portão'); a(G.money < 0, 'do Fiado', 'e a padaria tem um caderno que prova'); a(pets >= 2, 'do Pelo na Roupa', 'e basta olhar a sua manga'); a((G.edu.level || 0) >= 4, 'do Diploma', 'porque ele fica na sala, de frente para a porta');
  a(B.trait('preguicoso'), 'do Já Vou', 'por motivos que todo mundo conhece'); a(B.trait('ansioso'), 'Será', 'porque é a sua primeira palavra em qualquer conversa'); a(B.trait('azarado'), 'da Poça', 'porque chovendo ou não, você acha uma'); a(B.trait('sortudo'), 'do Último Pastel', 'porque ele sempre sobra para você'); a(B.trait('timido'), 'do Cantinho', 'porque é onde te procuram nas festas'); a(B.trait('economico'), 'do Cupom', 'e o caixa do mercado já se prepara'); a(B.trait('gastador'), 'da Sacola', 'porque ninguém te viu sem uma'); a(B.trait('carismatico'), 'do Abraço', 'porque leva uma hora para você atravessar a praça');
  a(B.officeJob(G), 'da Planilha', 'depois de um churrasco que você organizou por colunas'); a(G.job && !B.officeJob(G), 'do Uniforme', 'porque só te veem indo ou voltando do trabalho'); a(1, 'da Varanda', 'porque é onde te acham no fim da tarde'); if (!L.length) L.push(['Dani do Portão', 'porque é de lá que você cumprimenta a rua']); return L;
};

// ==== AS CENAS
let liga = null; // a cena da vez: fora dela, o evento não existe para o sorteio
const efeito = (G, e, c) => {
  let v = ''; const m = G.mt; if (!e) return v;
  if (e.v > 0) { const x = B.price(e.v); if (id(G) >= 18) B.earn(x); else B.money(x); v = B.fmt(x); } else if (e.v < 0) { const x = Math.min(B.price(-e.v), Math.round(Math.max(0, G.money) * .5)); if (x > 0) B.money(-x); v = x > 0 ? B.fmt(x) : 'o que tinha'; }
  for (const k of ['hap', 'int', 'hea', 'karma']) if (e[k]) B.stat(k, e[k]);
  if (e.bond && c.p && c.p.id) B.bond(c.p, e.bond); if (e.mi) m.mi = Math.max(0, (m.mi || 0) + e.mi); if (e.dado) { m.dado = 1; m.qn = c.p.ps === 'cr' ? chama(c.p) : c.p.first; } if (e.ap) m.ap = e.ap === '*' ? c.nv || m.ap : e.ap; return v;
};
const EV = {};
for (const k in W) W[k].ce.forEach((C, i) => {
  EV[k + i] = B.ev({ id: `mt_${k}_${i}`, min: 0, max: 130, p: 0, once: false, chain: true, icon: W[k].i, title: C.ti, dx: C.ti, cond: G => !!G.mt && liga === k + i,
    setup: G => { if (!G.mt) return null; const p = elenco(G, C.q), c = { ic: W[k].i }; if (p) { c.p = p; if (p.id && p.av) c.cfav = p; } if (k === 'nome' && i === 3) { const [n, q] = apelidos(G)[0]; c.nv = n; c.tr = `Você reparou na padaria, depois no correio. Ninguém mais diz “${G.mt.ap}”. Agora dizem “${n}”, ${q}.`; } return c; },
    text: (G, c) => T(typeof C.x === 'function' ? C.x(G, G.mt) : C.x, c),
    choices: C.o.map(([t, r, e], j) => ({ t: (G, c) => T(t, c), fx: (G, c) => { const m = G.mt; m.f[i] = j; m.a[i] = id(G); const v = efeito(G, e, c); return livre(T(typeof r === 'function' ? r(G, m) : r, Object.assign({}, c, { v }))); } })) });
});
const vez = (G, i) => { const [a, b] = de(G).ce[i].a, u = G.mt.a.filter(x => x != null); return Math.max(a + Math.floor(sorte(G, 'c' + i) * (Math.min(b, a + 9) - a + 1)), u.length ? u[u.length - 1] + 4 : 0); };
B.on('year', G => {
  const m = G.mt, w = de(G); if (!w || G.dead) return; const a = id(G);
  try { conta(G, m, a); } catch (e) { console.error('mundos conta', e); }
  while (m.e < 2 && w.ce[m.e] && a > w.ce[m.e].a[1] + 3) { m.f[m.e] = null; m.a[m.e] = null; m.e++; } // a infância passou sem dar a vez: a cena não acontece velha
  const i = m.e; if (!w.ce[i] || a < vez(G, i) || fora(G) || (luto(G) && a < w.ce[i].a[1])) return;
  liga = m.k + i; try { if (B.fireEvent(EV[liga])) { m.e++; G.yr.eq = 1; } } finally { liga = null; }
}, 80);
// linhas de cor: no ano sorteado, a linha do mundo sai no lugar da primeira que ia encher o ano. Nunca é uma linha a mais
let DEVE = null;
const usa = G => { const d = DEVE; if (!d || d.G !== G || d.y !== G.year) return null; DEVE = null; G.mt.l.push(d.i); return livre(T(d.t)); };
const cor0 = B.cor;
B.cor = function (d) { if (!DEVE || !d || !d.fn || !em() || !(B.diario && B.diario.noAno && B.diario.noAno())) return cor0.apply(this, arguments); const f = d.fn; return cor0.call(this, Object.assign({}, d, { fn: function () { const t = usa(B.G); return t == null ? f.apply(this, arguments) : t; } })); };
B.on('afterYear', () => { DEVE = null; }, 900);
B.on('year', G => {
  const m = G.mt, w = de(G); if (!w || G.dead || fora(G)) return; const a = id(G); if (a > 6 && sorte(G, 'an' + G.year) > .62) return;
  const ok = { alto: G.me.hap >= 80, baixo: G.me.hap < 35, pais: a >= 18 && B.parents().some(perto), job: !!G.job, cunhado: B.npcs('cunhado').some(p => p.g === 'm') };
  const L = w.an.map((x, i) => i).filter(i => { const x = w.an[i]; return a >= x[0] && a <= x[1] && !m.l.includes(i) && (!x[3] || ok[x[3]]); }); if (!L.length) return;
  const i = L[Math.floor(sorte(G, 'al' + G.year) * L.length)]; DEVE = { G, y: G.year, i, t: w.an[i][2] }; cor0({ k: `mt_${m.k}${i}`, p: 4, fn: () => usa(G) });
}, -50);

// ==== A CONTA DIFERENTE
const conta = (G, m, a) => {
  const h = k => sorte(G, k + G.year), diz = (t, c) => B.log(livre(t), c);
  if (m.pl && G.year > m.pl[0]) { const f = .72 + h('pl') * .7, v = Math.round(m.pl[1] * f * (G.cpi || 1)); m.pl = null; B.money(v); diz('🥔 ' + T(fresh('sf' + (f < 1 ? 0 : 1), X.safra[f < 1 ? 0 : 1]), { v: B.fmt(v) }), f < 1 ? 'bad' : 'good'); }
  if (m.k === 'verdade') { for (const p of G.npcs) if (p.alive && p.rel !== 'pet') { if (p.bond > 70) B.bond(p, 1); else if (p.bond < 35) B.bond(p, -1); } }
  else if (m.k === 'batata') { if (a >= 18 && G.money > B.price(20000) && h('br') < .12) { const v = Math.min(Math.round(G.money * .03), B.price(9000)); B.money(-v); diz(fresh('bt', ['O porão ficou fechado tempo demais, e brotou: {v} viraram trepadeira.', 'Você achou {v} no fundo do porão, com raiz e opinião própria. Foram para o jardim.', 'Entrou luz no porão. {v} brotaram de alegria, e não voltam mais.']).replace('{v}', B.fmt(v)), 'bad'); } }
  else if (m.k === 'cachorro') { if (a >= 18 && a % 3 === 0) B.stat('hea', 1); }
  else if (m.k === 'velho') { if (a >= 20 && a % 2 === 0) B.stat('int', -1); if (a >= 45 && a % 2) B.stat('hap', 1); }
  else if (m.k === 'segunda') { if (a >= 18) { if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + 2); if (a % 2) B.stat('hap', -1); if (a % 4 === 0) B.stat('hea', 1); } }
  else if (m.k === 'flutua') { if (G.me.hap >= 85 && a > 3) { if (a % 2) B.stat('look', 1); if (a % 5 === 0) B.stat('hea', -1); } }
  else if (m.k === 'nome') { cartorio(G); if (a >= 20 && h('co') < .1) { const bom = h('cb') < .6, v = B.price(bom ? 240 : 130); if (bom || G.money > v) { B.money(bom ? v : -v); diz(T(fresh(bom ? 'co1' : 'co0', bom ? ['Uma herança pequena chegou para Dani. O banco não achou qual e dividiu pela rua: {v} para cada.', 'Devolveram a Dani um depósito antigo. Era de outra pessoa, que devia a você. Deu certo: {v}.'] : ['Você pagou a conta de luz de outra pessoa que se chama Dani: {v}. Ela mandou um bolo.', 'Chegou uma multa para Dani. Sortearam na rua, e saiu você: {v}.']), { v: B.fmt(v) }), bom ? 'good' : 'bad'); } } }
};

// ==== O MUNDO ENTRA NA VIDA
let PROX = null; MT.quero = '';
const novo = k => ({ k, e: 0, f: [], a: [], u: {}, l: [] });
const fresco0 = B.freshState; B.freshState = function () { const s = fresco0.apply(this, arguments); if (PROX && W[PROX] && !(B.sys.modos && B.sys.modos.vivendo)) s.mt = novo(PROX); PROX = null; return s; };
B.on('newLife', (G, leg, old) => {
  if (leg) { delete G.mt; const k = old && old.mt && old.mt.k; if (k && W[k]) { G.mtv = { k, y: G.year }; B.log(`${W[k].i} O mundo torto foi embora com ${old.me.first}. Amanheceu tudo normal: ${W[k].nrm}.`, 'big'); } return; }
  const m = G.mt; if (!m) return; MT.quero = '';
  if (m.k === 'nome') { const n = G.me.first, its = (G.log[0] || { items: [] }).items; m.ap = /^Dani(?![\p{L}])/u.test(n) ? n : 'Dani ' + n; if (m.ap === 'Dani') m.ap = 'Dani do Berço 3'; G.me.first = 'Dani'; for (const it of its) if (/^Seu nome é /.test(it.t)) it.t = livre(it.t.replace(/^Seu nome é .*?\. /, `Seu nome é ${B.name(G.me)}, porque só existe esse. Em casa, você é “${m.ap}”. `)); cartorio(G); }
  if (m.k === 'velho') G.me.int = Math.max(G.me.int, 86 + Math.floor(sorte(G, 'int') * 12));
  if (m.k === 'silencio') m.mi = 0;
}, 3);
B.on('newLife', (G, leg) => { const w = !leg && de(G); if (w) B.log(livre(`${w.i} ${w.rg}`), 'big'); }, 150);
const fica = G => { const k = G.mtv && G.mtv.k; if (!k || G.mt) return; G.mt = novo(k); const m = G.mt; while (m.e < 4 && id(G) > W[k].ce[m.e].a[1]) { m.f[m.e] = null; m.a[m.e] = null; m.e++; } if (k === 'nome') { m.ap = G.me.first; cartorio(G); } if (k === 'silencio') m.mi = 0; delete G.mtv; B.log(livre(`${W[k].i} Você preferiu o mundo como era. ${W[k].rg}`), 'big'); };
{ const S = B.screens; if (S && S.startLife) { const s0 = S.startLife; S.startLife = function (o) { PROX = o ? null : MT.quero || null; if (o) MT.quero = ''; return s0.apply(this, arguments); }; } }
MT.nasce = (k, o) => { PROX = k; return B.newLife(o || {}); };

// ==== A TELA DE CRIAÇÃO: "Mundo: normal"
const campo = () => {
  const cb = document.getElementById('createBody'), go = cb && cb.querySelector('#crGo'); if (!go || cb.querySelector('.mt-cr')) return;
  const f = document.createElement('div'); f.className = 'fld mt-cr'; const q = MT.quero;
  f.innerHTML = `<select id="crMt" aria-label="Mundo"><option value="">Mundo: normal</option>${MT.ORDEM.map(k => `<option value="${k}"${q === k ? ' selected' : ''}>${W[k].i} ${esc(W[k].n)}</option>`).join('')}</select><p class="tiny" aria-live="polite"></p>`;
  const s = f.querySelector('select'), p = f.querySelector('p'), pinta = () => { const w = W[MT.quero]; p.textContent = w ? w.d + ' O resto é igual.' : ''; p.hidden = !w; }; s.onchange = () => { MT.quero = W[s.value] ? s.value : ''; pinta(); }; pinta(); go.parentNode.insertBefore(f, go);
};
const DOM = typeof document !== 'undefined' && !!document.getElementById;
if (DOM && typeof MutationObserver !== 'undefined') B.quando(() => { const cb = document.getElementById('createBody'); if (!cb || cb._mt) return; cb._mt = 1; const f = () => { try { campo(); } catch (e) { console.error('mundos criação', e); } }; new MutationObserver(f).observe(cb, { childList: true }); if (cb.firstChild) f(); });

// ==== A INTERFACE fala a língua do mundo
B.quando(() => {
  const U = B.ui; if (!U || U._mt) return; U._mt = 1;
  if (U.modal) { const m0 = U.modal; U.modal = function (d) { if (em()) { try { d = veste(d); } catch (e) { console.error('mundos', e); } } return m0.apply(this, [d].concat([].slice.call(arguments, 1))); }; }
  if (U.toast) { const t0 = U.toast; U.toast = function (t) { const a = [].slice.call(arguments); if (em()) a[0] = fala(t); return t0.apply(this, a); }; }
  U.topo = (h, v) => (h && em() && LINGUA[B.G.mt.k] && !v.mt ? falaH(h) : h); // o alto e o pé de cada folha (js/ui.js)
  if (U.items) { const i0 = U.items, um = it => { if (!it || it._mt) return it; if (it.html) return Object.assign({}, it, { html: falaH(it.html) }); const o = Object.assign({}, it); for (const k of ['t', 's', 'h', 'r', 'note', 'empty']) if (typeof o[k] === 'string') o[k] = k === 'note' ? falaH(o[k]) : fala(o[k]); if (o.tiles) o.tiles = o.tiles.map(um); return o; }; U.items = function (L, f) { return i0.call(this, em() && LINGUA[B.G.mt.k] && Array.isArray(L) ? L.map(um) : L, f); }; }
  if (U.render && DOM) { const r0 = U.render; U.render = function () { const r = r0.apply(this, arguments), G = B.G, av = document.getElementById('meAv'); if (av && av.classList) { const v = em('flutua') && !G.dead ? (G.me.hap >= 80 ? 'mt-voa' : G.me.hap < 30 ? 'mt-funda' : '') : ''; if (v || av._mt) { av.classList.remove('mt-voa', 'mt-funda'); if (v) av.classList.add(v); av._mt = v; } } if (em('batata')) { const d = document.getElementById('meMoney'); if (d) d.textContent = '🥔 ' + fmt0(G.money - (U.segredo ? U.segredo() : 0)).replace('R$ ', ''); } return r; }; }
});
if (B.css) B.css(`.mt-cr{margin:2px 0 4px}.mt-cr select{color:var(--tx2)}.mt-cr p{margin:2px;font-size:14px;opacity:.85}
.top-av.mt-voa{animation:mtVoa 3.4s ease-in-out infinite alternate;box-shadow:0 0 0 3px var(--ink),0 12px 8px -5px rgba(0,0,0,.4)}.top-av.mt-funda{transform:translateY(5px)}@keyframes mtVoa{from{transform:translateY(-2px)}to{transform:translateY(-8px)}}@media(prefers-reduced-motion:reduce){.top-av.mt-voa{animation:none;transform:translateY(-5px)}}
.mt-c{background:var(--card);border:2.5px solid var(--tx);border-radius:18px;padding:14px;margin:2px 0 12px;text-align:center}.mt-c>i{display:inline-block;font:normal 44px/1 sans-serif;transform:rotate(-8deg)}.mt-c h3{font:700 22px/1.15 var(--f-t);margin:8px 0 6px;overflow-wrap:anywhere}.mt-c p{margin:0;font-size:16px;line-height:1.4}.mt-c ul{list-style:none;margin:12px 0 0;padding:10px 0 0;border-top:1.5px dashed var(--line);text-align:left;font-size:15px;line-height:1.4;color:var(--tx2)}.mt-c li+li{margin-top:7px}
.mt-t{font-size:17px;line-height:1.45;margin:0 4px 12px}.mt-t.s{font-size:15px;color:var(--tx2)}.mt-t.r{font:600 18px/1.42 var(--f-t)}
.mt-d{max-width:440px;margin:14px auto 4px;padding:0 10px;text-align:center}.mt-d i{font:normal 30px/1 sans-serif}.mt-d p{margin:6px 0 4px;font-size:17px;line-height:1.45}.mt-d small{display:block;font-size:14px;opacity:.75;text-wrap:balance}`);

// ==== A TELA DO MUNDO: a regra, o brinquedo do ano e o que já aconteceu
const brinca = (ic, t, s, fn, o) => Object.assign({ icon: ic, t, s, fn: () => { const G = B.G, m = G.mt; if (!m || G.dead || !B.limit('mt_ac')) return; const r = fn(G, m); m.tx = [G.year, livre(typeof r === 'string' ? r : r.t)]; if (r.log) B.log(m.tx[1], r.c || ''); if (B.save) B.save(); UI().refresh(); } }, o);
const custo = () => B.price(90);
const BR = {
  verdade: G => { const L = B.npcs(['mae', 'pai', 'conjuge', 'noivo', 'namorado', 'filho', 'irmao', 'avo', 'neto', 'melhoramigo', 'amigo', 'chefe', 'sogro', 'inimigo', 'ex']).filter(p => perto(p) && p.age >= 6).sort((a, b) => (b.bond || 0) - (a.bond || 0)), S = L.length > 5 ? L.slice(0, 3).concat(L.slice(-2)) : L;
    return [{ h: '“O que você acha de mim?”' }].concat(id(G) < 5 ? [{ note: 'Aos 5 anos você vai ter coragem de perguntar isso.' }] : S.map(p => brinca('🗣️', B.cap(chama(p)), 'A resposta vem inteira', () => { const [n, F] = X.acha.find(x => (p.bond || 0) >= x[0]); B.bond(p, n >= 55 ? 3 : 1); B.stat('hap', n >= 55 ? 3 : -2); return `${B.cap(curto(p))} pensou e disse: ${fresh('ac' + n, F)} Afinidade: ${Math.round(p.bond)}%, sem arredondar para cima.`; }, { av: p }))); },
  cachorro: (G, m) => [brinca('🐕', 'Conversar com um cachorro', 'Separe a tarde', () => { const N = B.npcs(['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo', 'neto', 'melhoramigo']).filter(perto), ja = m.cv || [], d = N.filter(p => p.hea < 35 && !ja.includes(p.id))[0], s = N.filter(p => p.bond < 40 && p.age > 5 && !ja.includes(p.id))[0], h = sorte(G, 'cc' + G.year); B.stat('hap', 3); const x = d && h < .5 ? d : s && h > .45 ? s : null; if (x) m.cv = ja.concat(x.id).slice(-6); if (x && x === d) return `“${B.cap(chama(d))} está com cheiro de remédio”, disse ele. “Faz uma visita.” Cachorro não erra essas coisas. Depois falou do poste.`; if (x) return `“Encontrei ${chama(s)} outro dia”, disse ele. “Perguntou de você, do jeito de quem não quer perguntar.” Depois falou de ração.`; return fresh('cao', X.cao); })],
  batata: (G, m) => { const v = Math.min(Math.round(G.money * .1), B.price(20000)); return [{ h: 'Na terra' }, m.pl ? { icon: '🌱', t: 'Tem batata sua plantada', s: 'A colheita é no ano que vem', dis: true } : id(G) < 7 ? { note: 'Aos 7 anos já dá para plantar a mesada.' } : v >= B.price(5) ? brinca('🌱', `Plantar ${B.fmt(v)}`, 'Um décimo do que você tem. Ano que vem se colhe, para mais ou para menos', () => { B.money(-v); m.pl = [G.year, v / (G.cpi || 1)]; return fresh('planta', ['Você cavou, cobriu e disse uma palavra de incentivo. Investidor sério não faz isso.', 'Você plantou em fileiras, com plaquinha. Um passarinho pousou na plaquinha e leu.', 'Você plantou no fundo do quintal e contou os passos até a cerca. Depois contou de novo.', 'Você cobriu tudo e bateu a terra com o pé, de leve, como quem fecha uma conta.']); }) : { note: 'Não tem o que plantar: você está na casca.' }, { note: `O seu dinheiro pesa ${peso(G.money)}.` }]; },
  velho: (G, m) => { const c = m.cad || []; if (id(G) < 4) return [{ note: 'Aos 4 anos você começa a escrever o caderno.' }]; if (id(G) <= 12) return [{ h: 'Escrever no caderno, enquanto você sabe' }].concat(X.cad.map((_, i) => i).filter(i => !c.includes(i)).sort((a, b) => sorte(G, a + 'k' + G.year) - sorte(G, b + 'k' + G.year)).slice(0, 3).map(i => brinca('✍️', X.cad[i], 'Para quem você vai ser', () => { m.cad = c.concat(i); B.stat('hap', 2); return `Você escreveu “${X.cad[i]}” com letra firme. Tomara que a pessoa leia.`; })));
    return [brinca('📓', 'Abrir o caderno numa página qualquer', c.length ? `Você escreveu ${c.length === 1 ? 'um conselho' : c.length + ' conselhos'}, quando sabia` : 'A letra é sua', () => { if (!c.length) return fresh('cv', X.vazio); B.stat('hap', 3); const i = c[Math.floor(sorte(G, 'pg' + G.year) * c.length)], F = X.le.find(x => id(G) < x[0]) || X.le[X.le.length - 1]; return `“${X.cad[i]}.” ${fresh('cl' + F[0], F[1])}`; })]; },
  segunda: (G, m) => { const t = m.t || 0; return [{ h: 'Provas da terça', r: `${t} de ${X.terca.length}` }, id(G) < 8 ? { note: 'Aos 8 anos já te deixam andar sozinh' + B.o() + ' até a estação.' } : brinca('🔎', 'Procurar a terça', t >= X.terca.length ? 'As provas estão na gaveta' : 'Dizem que vem depois da segunda', () => { if (t >= X.terca.length) return T(fresh('nada', X.nada)); m.t = t + 1; B.stat('hap', 3); if (m.t === X.terca.length) B.memory(livre('Juntou seis provas de que a terça existe'), '📅'); return X.terca[t]; })]; },
  silencio: (G, m) => { const c = custo(), k = m.mi || 0; if (id(G) < 14) return [brinca('🤫', 'Fazer silêncio escondid' + B.o(), 'Criança não tem crédito', () => { B.stat('hap', 2); return T(fresh('furta', X.furta)); })]; const sem = G.money < c; return [{ h: 'O seu silêncio', r: k === 1 ? '1 minuto na lata' : `${k} minutos na lata` }, brinca('🎧', 'Comprar um minuto e gastar agora', B.fmt(c), () => { B.money(-c); B.stat('hap', 5); return fresh('ouve', X.ouve); }, { dis: sem }), brinca('🥫', 'Comprar um minuto e guardar na lata', `${B.fmt(c)} · silêncio não estraga`, () => { B.money(-c); m.mi = k + 1; return 'A ficha caiu na lata sem fazer barulho. É assim que se sabe que é de verdade.'; }, { dis: sem })]; },
  nome: (G, m) => [{ h: 'O seu apelido', r: m.ap }].concat(id(G) < 10 ? [{ note: 'Aos 10 anos dá para tentar lançar outro.' }] : apelidos(G).map(x => x[0]).slice(0, 2).concat([1, 2].map(k => 'Dani ' + dito(MT.AP[Math.floor(sorte(G, k + 'ap' + G.year) * MT.AP.length)], G.me.g))).filter((n, i, L) => n !== m.ap && L.indexOf(n) === i && !G.npcs.some(p => p.first === n)).slice(0, 3).map(n => brinca('🏷️', `Lançar “${n}”`, 'Pode pegar ou não', () => { if (sorte(G, 'pega' + G.year) < .45) { m.ap = n; B.memory(`Passou a ser ${n}`, '🏷️'); B.stat('hap', 5); return { t: fresh('ok', [`Você assinou “${n}” num bilhete, e a cidade gostou. A partir de hoje, é você.`, `Alguém gritou “${n}” na feira, e você virou a cabeça antes de pensar. Pegou.`, `O padeiro escreveu “${n}” no seu saco de pão, sem perguntar. Então é isso.`, `“${n}”, disse o carteiro, e entregou a carta certa. Ficou valendo.`]), log: 1, c: 'good' }; } return fresh('np', [`Você se apresentou como “${n}”. A pessoa anotou, riscou e escreveu “${m.ap}”.`, `Não pegou. Apelido que a própria pessoa escolhe tem cheiro de novo.`, `“${n}” durou até o almoço. À tarde já era “${m.ap}” outra vez.`]); }))),
  flutua: G => [G.me.hap >= 60 ? brinca('🎈', 'Subir um pouco', `Felicidade ${G.me.hap}%: dá para ver os telhados`, () => { B.stat('hap', 3); return fresh('voa', X.voa); }) : brinca('👟', 'Tentar sair do chão', `Felicidade ${G.me.hap}%: hoje está pesado`, () => { B.stat('hap', 3); return fresh('chao', X.chao); })]
};
const peso = v => { const kg = Math.max(0, v) / ((B.G && B.G.cpi) || 1) * .2; return kg >= 1000 ? (kg / 1000).toFixed(kg < 1e4 ? 1 : 0).replace('.', ',').replace(',0', '') + (kg < 2000 ? ' tonelada' : ' toneladas') : kg >= 1 ? Math.round(kg) + (Math.round(kg) === 1 ? ' quilo' : ' quilos') : 'menos que um chinelo'; };
const vMundo = MT.view = () => {
  const G = B.G, w = de(G), m = G && G.mt; if (!w) return null;
  const top = `<div class="mt-c"><i aria-hidden="true">${w.i}</i><h3>${esc(w.n)}</h3><p>${esc(w.rg)}</p><ul>${w.c.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`, foi = B.used('mt_ac') && m.tx && m.tx[0] === G.year;
  const it = foi ? [{ html: `<p class="mt-t r" aria-live="polite">${esc(m.tx[1])}</p><p class="mt-t s">Por este ano, chega.</p>` }] : BR[m.k](G, m), V = w.ce.map((C, i) => (m.f[i] != null ? `<b style="color:var(--tx)">Aos ${m.a[i]}.</b> ${esc(C.ti)}` : '')).filter(Boolean);
  return { title: 'O seu mundo', mt: 1, top, items: it.map(x => Object.assign(x, { _mt: 1 })).concat(V.length ? [{ h: 'O que já aconteceu aqui' }].concat(V.map(x => ({ _mt: 1, html: `<p class="mt-t s">${x}</p>` }))) : []) };
};
const vVolta = () => { const G = B.G, k = G.mtv && G.mtv.k, w = W[k]; if (!w) return null; return { title: 'O mundo endireitou', top: `<div class="mt-c"><i aria-hidden="true">${w.i}</i><h3>${esc(w.n)}</h3><p>Era assim no mundo de quem veio antes de você. Agora, ${esc(w.nrm)}.</p></div>`, items: [{ icon: '🌍', t: 'Ficar no mundo normal', s: 'É o que já está valendo', fn: () => { delete G.mtv; if (B.save) B.save(); UI().close(); } }, { icon: w.i, t: 'Preferir o mundo torto', s: 'A regra volta, para a sua vida inteira', fn: () => { fica(G); if (B.save) B.save(); UI().close(); } }] }; };
B.addMenu('acts', { id: 'mt_mundo', order: 44, grupo: 'passa', cond: G => !!de(G) && !fora(G), item: G => ({ icon: de(G).i, t: 'O seu mundo', s: de(G).n, busca: 'mundo torto regra normal ' + de(G).n, go: true, fn: () => UI().push(vMundo) }) });
B.addMenu('acts', { id: 'mt_volta', order: 44, min: 5, grupo: 'passa', cond: G => !!(G.mtv && W[G.mtv.k] && !G.mt && G.year - G.mtv.y <= 2 && !fora(G)), item: G => ({ icon: W[G.mtv.k].i, t: 'O mundo endireitou', s: 'Dá para preferir o torto', busca: 'mundo torto', go: true, fn: () => UI().push(vVolta) }) });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'mt', de: ['acts', 'mt_mundo'], tela: /^O seu mundo$/, ja: G => !!(G.mt && G.mt.tx), ok: G => (G.mt && !G.mt.tx && id(G) >= 7 && !fora(G) ? 3 : 0), t: [G => { const w = de(G); return w ? `${w.i} ${{ verdade: 'Tem gente doida para te dizer o que acha de você. É só perguntar.', cachorro: 'Um cachorro está há dois dias esperando você ter um tempinho.', batata: 'Uma parte do seu dinheiro está pedindo terra.', velho: 'O seu caderno caiu da estante, aberto. A letra é sua.', segunda: 'Alguém escreveu a lápis, no seu calendário: “procure”.', silencio: 'Você passou na frente da casa de fichas. Lá dentro, ninguém dizia nada.', nome: 'Dá para mudar de apelido. Quase ninguém consegue, mas dá.', flutua: 'O dia está sem vento. Bom para sair do chão.' }[G.mt.k]}` : ''; }] });

// ==== A DESPEDIDA
const lista = L => { L = L.filter(Boolean); return L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1]; };
const ajuda = G => ({ lista, filhos: () => { const k = B.allNpcs('filho').length; return k ? (k === 1 ? (B.allNpcs('filho')[0].g === 'f' ? 'uma filha' : 'um filho') : `${k} ${B.allNpcs('filho').every(p => p.g === 'f') ? 'filhas' : 'filhos'}`) : ''; }, casou: () => (G.flags.marriages || 0) > 0, peso: () => peso(B.netWorth(G)), hap: () => { const H = (G.hist || []).slice(-10); return H.length ? H.reduce((s, h) => s + h.hap, 0) / H.length : 50; }, herda: alt => { const p = B.npcs(['neto', 'filho', 'sobrinho']).sort((a, b) => a.age - b.age)[0]; return p ? p.first : alt; } });
MT.fim = G => { const w = de(G), m = G && G.mt; if (!w) return ''; if (m.dado && m.mi > 0) return `${B.cap(m.qn || 'alguém')} abriu a sua lata e pagou: ${m.mi === 1 ? 'um minuto' : m.mi + ' minutos'} de silêncio. Ninguém cantarolou.`; return T(w.fim(G, m, ajuda(G))); };
MT.lap = G => { const w = de(G); return w ? T(w.lap(G, G.mt)) : ''; };
B.quando(() => { for (const x of ['in_mentira', 'in_e_mentira', 'hol_mentira']) { const e = B.EVENTS.find(z => z.id === x); if (e) { const c0 = e.cond; e.cond = function (G) { return !em('verdade') && (!c0 || c0.apply(this, arguments)); }; } } }); // quem não consegue mentir não vive a cena da mentira
B.quando(() => { for (const d of B.DEATH) if (d.html && d.id !== 'mt' && !d._mt) { const h0 = d.html; d._mt = 1; d.html = function () { const h = h0.apply(this, arguments); return em() ? falaH(h) : h; }; } }); // o jornal, o velório e as outras portas também falam a língua do mundo
B.quando(() => { const S = B.screens; if (S && S.death) { const d0 = S.death; S.death = function () { const G = B.G; if (G && G.dead && G.mt && !G.dead.epi && !(typeof G.epitaph === 'string' && G.epitaph.trim())) G.dead.epi = MT.lap(G); return d0.apply(this, arguments); }; } });
B.DEATH.push({ id: 'mt', order: 1.5, html: G => { const w = de(G); return w ? `<section class="mt-d"><i aria-hidden="true">${w.i}</i><p>${esc(MT.fim(G))}</p><small>Viveu num mundo em que ${esc({ verdade: 'ninguém consegue mentir', cachorro: 'os cachorros falam', batata: 'o dinheiro é batata', velho: 'todo mundo nasce velho de cabeça', segunda: 'é sempre segunda-feira', silencio: 'o silêncio é pago', nome: 'todo mundo se chama Dani', flutua: 'quem está feliz flutua' }[G.mt.k])}</small></section>` : ''; } });
MT.testa = { vMundo, vVolta, fica, elenco, apelidos, linha, chama, curto, vez, campo, MARCO };
})();
