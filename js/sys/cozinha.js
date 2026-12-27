/* BoboLife — Cozinha: receitas de família (memória e identidade), a tela "Cozinha" em Ações e os hábitos à mesa.
   Prefixo cz_, estado em G.cz. Carregar depois de cidades.js, heirloom.js e travel.js (usa B.sys.cidades, B.sys.heirloom,
   B.sys.travel e B.sys.royal quando existem; funciona sem eles). Nada no núcleo muda: o evento k_avo_receita (kids.js)
   é embrulhado em tempo de execução para ensinar a receita da família quando a avó do evento é a dona dela. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const CZ = B.sys.cozinha = {};
const esc = s => B.esc(String(s ?? ''));
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const cap = s => { s = String(s || ''); return s ? s[0].toUpperCase() + s.slice(1) : s; };
const joinE = a => (a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const fresh = (k, arr) => (B.freshPick ? B.freshPick(k, arr) : B.pick(arr));
const gp = (p, m, f) => (p && p.g === 'f' ? f : m);

// ======================================================================
// pratos: chave → [nome, artigo, ícone, tipo]. O tipo escolhe as frases de erro e de adaptação lá fora.
// ======================================================================
const D = {
  // comida de casa do Brasil inteiro
  feijao: ['feijão', 'o', '🫘', 'feijao'], bolo_fuba: ['bolo de fubá', 'o', '🍰', 'bolo'], lasanha: ['lasanha de domingo', 'a', '🍝', 'massa'],
  pudim: ['pudim de leite', 'o', '🍮', 'doce'], macarronada: ['macarronada de domingo', 'a', '🍝', 'massa'], frango_assado: ['frango assado', 'o', '🍗', 'carne'],
  arroz_doce: ['arroz-doce', 'o', '🍚', 'doce'], bolo_cenoura: ['bolo de cenoura com cobertura', 'o', '🥕', 'bolo'], torta_frango: ['torta de frango', 'a', '🥧', 'outro'],
  carne_panela: ['carne de panela', 'a', '🥘', 'carne'], estrogonofe: ['estrogonofe', 'o', '🍛', 'carne'], farofa: ['farofa', 'a', '🥄', 'outro'],
  bolinho_chuva: ['bolinho de chuva', 'o', '🍩', 'frito'], sopa: ['sopa de legumes', 'a', '🍲', 'sopa'], rabanada: ['rabanada de Natal', 'a', '🍞', 'doce'],
  maionese: ['maionese de batata', 'a', '🥔', 'outro'], feijoada: ['feijoada de sábado', 'a', '🍲', 'feijao'], nhoque: ['nhoque', 'o', '🥟', 'massa'],
  // regionais
  cuscuz: ['cuscuz', 'o', '🌽', 'outro'], baiao: ['baião de dois', 'o', '🍛', 'feijao'], feijao_verde: ['feijão verde', 'o', '🫘', 'feijao'],
  galinha_caipira: ['galinha caipira', 'a', '🐔', 'carne'], bolo_milho: ['bolo de milho', 'o', '🌽', 'bolo'], tapioca: ['tapioca', 'a', '🫓', 'outro'],
  carne_sol: ['carne de sol com macaxeira', 'a', '🥩', 'carne'], mungunza: ['mungunzá', 'o', '🥣', 'doce'], cocada: ['cocada', 'a', '🥥', 'doce'],
  moqueca: ['moqueca', 'a', '🐟', 'peixe'], caldeirada: ['caldeirada de peixe', 'a', '🐟', 'peixe'], bolo_macaxeira: ['bolo de macaxeira', 'o', '🍰', 'bolo'],
  peixe_folha: ['peixe assado na folha de bananeira', 'o', '🐟', 'peixe'], galinhada: ['galinhada', 'a', '🍛', 'carne'], pamonha: ['pamonha', 'a', '🌽', 'outro'],
  arroz_pequi: ['arroz com pequi', 'o', '🍚', 'outro'], cuca: ['cuca', 'a', '🍰', 'bolo'], carreteiro: ['arroz carreteiro', 'o', '🍚', 'carne'],
  sagu: ['sagu de vinho', 'o', '🍇', 'doce'], polenta: ['polenta com galinha', 'a', '🍲', 'carne'], churrasco: ['churrasco de domingo', 'o', '🍖', 'churras'],
  polenta_frita: ['polenta frita', 'a', '🍟', 'frito'],
  // das fichas de cidade (cidades.js)
  pao_queijo: ['pão de queijo', 'o', '🧀', 'bolo'], tropeiro: ['feijão tropeiro', 'o', '🫘', 'feijao'], tutu: ['tutu de feijão', 'o', '🫘', 'feijao'],
  frango_quiabo: ['frango com quiabo', 'o', '🍗', 'carne'], doce_leite: ['doce de leite', 'o', '🍯', 'doce'], moqueca_capixaba: ['moqueca capixaba', 'a', '🐟', 'peixe'],
  torta_capixaba: ['torta capixaba', 'a', '🥧', 'peixe'], bolo_rolo: ['bolo de rolo', 'o', '🍥', 'bolo'], pato_tucupi: ['pato no tucupi', 'o', '🦆', 'carne'],
  tacaca: ['tacacá', 'o', '🍲', 'sopa'], empadao: ['empadão goiano', 'o', '🥧', 'outro'], sopa_paraguaia: ['sopa paraguaia', 'a', '🌽', 'bolo'],
  chipa: ['chipa', 'a', '🥯', 'bolo'], maria_isabel: ['arroz Maria Isabel', 'o', '🍚', 'carne'], cuxa: ['arroz de cuxá', 'o', '🍚', 'outro'],
  barreado: ['barreado', 'o', '🍲', 'carne'], marreco: ['marreco recheado', 'o', '🦆', 'carne'], strudel: ['strudel', 'o', '🥐', 'bolo'],
  charque: ['arroz com charque', 'o', '🍚', 'carne'], pe_moleque: ['pé de moleque', 'o', '🥜', 'doce'], farofa_banana: ['farofa de banana', 'a', '🍌', 'outro'],
  torta_camarao: ['torta de camarão', 'a', '🦐', 'peixe'], tambaqui: ['tambaqui assado', 'o', '🐟', 'peixe'], pacoca_carne: ['paçoca de carne de sol', 'a', '🥩', 'carne'],
  pinhao: ['pinhão cozido', 'o', '🌰', 'outro'], bolinho_bacalhau: ['bolinho de bacalhau', 'o', '🐟', 'frito'],
  // famílias de outros países (pratos de casa conhecidos de cada lugar)
  bolo_caseiro: ['bolo caseiro', 'o', '🍰', 'bolo'],
  pt_caldo: ['caldo verde', 'o', '🥬', 'sopa'], pt_bolacha: ['bolo de bolacha', 'o', '🍰', 'bolo'], pt_bras: ['bacalhau à Brás', 'o', '🐟', 'peixe'],
  us_torta: ['torta de maçã', 'a', '🥧', 'bolo'], us_panq: ['panqueca de domingo', 'a', '🥞', 'bolo'], us_chili: ['chili', 'o', '🌶️', 'carne'], us_mac: ['macarrão com queijo', 'o', '🧀', 'massa'],
  ar_emp: ['empanada', 'a', '🥟', 'carne'], ar_mila: ['milanesa', 'a', '🥩', 'carne'], ar_alf: ['alfajor caseiro', 'o', '🍪', 'doce'],
  jp_curry: ['curry japonês', 'o', '🍛', 'carne'], jp_oni: ['onigiri', 'o', '🍙', 'outro'], jp_misso: ['sopa de missô', 'a', '🍲', 'sopa'],
  it_molho: ['molho de domingo', 'o', '🍅', 'massa'], it_tira: ['tiramisù', 'o', '🍰', 'doce'],
  fr_quiche: ['quiche', 'a', '🥧', 'outro'], fr_crepe: ['crepe', 'o', '🥞', 'bolo'], fr_rata: ['ratatouille', 'o', '🍆', 'outro'], fr_iog: ['bolo de iogurte', 'o', '🍰', 'bolo'],
  de_maca: ['bolo de maçã', 'o', '🍎', 'bolo'], de_batata: ['salada de batata', 'a', '🥔', 'outro'],
  es_tort: ['tortilha de batata', 'a', '🍳', 'outro'], es_paella: ['paella de domingo', 'a', '🥘', 'peixe'], es_gasp: ['gaspacho', 'o', '🍅', 'sopa'],
  mx_mole: ['mole', 'o', '🌶️', 'carne'], mx_tamale: ['tamale', 'o', '🌽', 'outro'], mx_pozole: ['pozole', 'o', '🍲', 'sopa'],
  gb_assado: ['assado de domingo', 'o', '🍖', 'carne'], gb_torta: ['torta de carne', 'a', '🥧', 'carne'], gb_pudim: ['pudim de pão', 'o', '🍞', 'doce'],
  ca_panq: ['panqueca com xarope de bordo', 'a', '🥞', 'bolo'],
  ao_moamba: ['moamba de galinha', 'a', '🍲', 'carne'], ao_funje: ['funje', 'o', '🥣', 'outro'], ao_calulu: ['calulu', 'o', '🐟', 'peixe'],
  kr_kimchi: ['kimchi', 'o', '🥬', 'outro'], kr_algas: ['sopa de algas', 'a', '🍲', 'sopa'], kr_bibim: ['bibimbap', 'o', '🍚', 'outro'],
  au_pav: ['pavlova', 'a', '🍰', 'doce'],
  // Reino da Bobônia (realeza e súditos)
  r_torta: ['torta da coroação', 'a', '🥧', 'bolo'], r_sopa: ['sopa de nabo do palácio', 'a', '🍲', 'sopa'], r_bolinho: ['bolinho do chá das cinco', 'o', '🧁', 'bolo'],
  r_pudim: ['pudim de veludo', 'o', '🍮', 'doce'], r_assado: ['assado real de domingo', 'o', '🍖', 'carne'], r_geleia: ['geleia de amora do jardim real', 'a', '🫙', 'doce'],
  // receitas da internet (as que dão certo entram no repertório)
  n_caneca: ['bolo de caneca', 'o', '☕', 'bolo'], n_pao3: ['pão de três ingredientes', 'o', '🍞', 'bolo'], n_abobrinha: ['lasanha de abobrinha', 'a', '🥒', 'massa'],
  n_sushi: ['sushi caseiro', 'o', '🍣', 'peixe'], n_pizza: ['pizza de frigideira', 'a', '🍕', 'massa'], n_grao: ['hambúrguer de grão-de-bico', 'o', '🍔', 'outro'],
  n_pudim: ['pudim sem forno', 'o', '🍮', 'doce'], n_risoto: ['risoto de panela de pressão', 'o', '🍚', 'outro'], n_umapanela: ['macarrão de uma panela só', 'o', '🍝', 'massa'],
  n_liquid: ['bolo de liquidificador', 'o', '🍰', 'bolo'], n_brownie: ['brownie de três ingredientes', 'o', '🍫', 'doce']
};
const GEN = ['feijao', 'bolo_fuba', 'lasanha', 'pudim', 'macarronada', 'frango_assado', 'arroz_doce', 'bolo_cenoura', 'torta_frango', 'carne_panela', 'estrogonofe', 'farofa', 'bolinho_chuva', 'rabanada', 'maionese', 'feijoada'];
const REG = {
  Sudeste: ['nhoque', 'bolinho_chuva'],
  Nordeste: ['cuscuz', 'baiao', 'feijao_verde', 'galinha_caipira', 'bolo_milho', 'tapioca', 'carne_sol', 'mungunza', 'cocada'],
  Norte: ['caldeirada', 'bolo_macaxeira', 'peixe_folha'],
  'Centro-Oeste': ['galinhada', 'pamonha', 'arroz_pequi', 'churrasco'],
  Sul: ['cuca', 'carreteiro', 'sagu', 'polenta', 'polenta_frita', 'churrasco']
};
// nome da comida na ficha da cidade → prato (só o que se faz em casa; o resto da ficha fica de fora)
const CITY = {
  'pão de queijo': 'pao_queijo', 'feijão tropeiro': 'tropeiro', 'tutu de feijão': 'tutu', 'frango com quiabo': 'frango_quiabo', 'doce de leite': 'doce_leite',
  'moqueca': 'moqueca', 'moqueca capixaba': 'moqueca_capixaba', 'torta capixaba': 'torta_capixaba', 'bolo de rolo': 'bolo_rolo', 'tapioca': 'tapioca',
  'baião de dois': 'baiao', 'cocada': 'cocada', 'cuscuz': 'cuscuz', 'bolo de milho': 'bolo_milho', 'carne de sol com macaxeira': 'carne_sol',
  'galinha caipira': 'galinha_caipira', 'pato no tucupi': 'pato_tucupi', 'tacacá': 'tacaca', 'tambaqui assado': 'tambaqui', 'pamonha': 'pamonha',
  'arroz com pequi': 'arroz_pequi', 'empadão goiano': 'empadao', 'galinhada': 'galinhada', 'arroz Maria Isabel': 'maria_isabel', 'farofa de banana': 'farofa_banana',
  'sopa paraguaia': 'sopa_paraguaia', 'chipa': 'chipa', 'arroz de cuxá': 'cuxa', 'torta de camarão': 'torta_camarao', 'paçoca de carne de sol': 'pacoca_carne',
  'churrasco de domingo': 'churrasco', 'cuca': 'cuca', 'pinhão cozido': 'pinhao', 'barreado': 'barreado', 'marreco recheado': 'marreco', 'strudel': 'strudel',
  'arroz com charque': 'charque', 'pé de moleque': 'pe_moleque', 'bolinho de chuva': 'bolinho_chuva', 'bolinho de bacalhau': 'bolinho_bacalhau'
};
const CTRY = {
  PT: ['pt_caldo', 'pt_bolacha', 'pt_bras', 'arroz_doce'], US: ['us_torta', 'us_panq', 'us_chili', 'us_mac'], AR: ['ar_emp', 'ar_mila', 'ar_alf', 'nhoque'],
  JP: ['jp_curry', 'jp_oni', 'jp_misso'], IT: ['it_molho', 'it_tira', 'lasanha', 'nhoque'], FR: ['fr_quiche', 'fr_crepe', 'fr_rata', 'fr_iog'],
  DE: ['de_maca', 'de_batata', 'strudel'], ES: ['es_tort', 'es_paella', 'es_gasp'], MX: ['mx_mole', 'mx_tamale', 'mx_pozole'],
  GB: ['gb_assado', 'gb_torta', 'gb_pudim'], CA: ['gb_torta', 'ca_panq'], AO: ['ao_moamba', 'ao_funje', 'ao_calulu'],
  KR: ['kr_kimchi', 'kr_algas', 'kr_bibim'], AU: ['au_pav', 'gb_torta']
};
const GEN_INT = ['sopa', 'frango_assado', 'bolo_caseiro'];
const ROY = ['r_torta', 'r_sopa', 'r_bolinho', 'r_pudim', 'r_assado', 'r_geleia'];
const NET = ['n_caneca', 'n_pao3', 'n_abobrinha', 'n_sushi', 'n_pizza', 'n_grao', 'n_pudim', 'n_risoto', 'n_umapanela', 'n_liquid', 'n_brownie'];
// o que se cozinha para a família quando ainda não há repertório
const BASIC = ['macarronada', 'frango_assado', 'estrogonofe', 'carne_panela', 'torta_frango', 'sopa', 'feijao'];
const MAX_REC = 3;

// ======================================================================
// estado: G.cz = { v, rec: [receita], c: { prato: vezes }, rep: [pratos da internet que deram certo], lost: [{ n, y }],
//                  dom (ano em que assumiu o almoço de domingo), rod (ano do rodízio), chur (churrasqueir@ oficial), sigY (ano do prato assinatura) }
// receita = { id, d (prato), o (id do NPC dono) | null, ok (parentesco: vo|mae|pai|bisa|tata|ant), og (gênero), on (nome),
//             k (país de origem), y0 (desde quando), m (ano em que virou lembrança) | null, p (domínio 0-100), lw (aprendeu com o dono),
//             via ({ n, g, k }: o último da família que sabia fazer), gen (gerações que já passou) }
// no NPC filho/neto: czk = { idDaReceita: domínio, sig: domínio do prato assinatura } (o que você ensinou; vale no legado)
// ======================================================================
const st = (G = B.G) => {
  if (!G.cz || typeof G.cz !== 'object') G.cz = {};
  const s = G.cz;
  if (!Array.isArray(s.rec)) s.rec = [];
  if (!s.c || typeof s.c !== 'object') s.c = {};
  if (!Array.isArray(s.rep)) s.rep = [];
  if (!Array.isArray(s.lost)) s.lost = [];
  // save antigo (sem cozinha): a família ganha as receitas a partir de quem está vivo hoje
  if (!s.v && G.me && !G.dead) { s.v = 1; if (!s.rec.length) roll(G, B.chance(0.5) ? 2 : 1, true); }
  return s;
};
CZ.st = st;
const dish = r => D[r && r.d] || ['prato de família', 'o', '🍲', 'outro'];
const recById = (G, id) => (G && G.cz && Array.isArray(G.cz.rec) ? G.cz.rec.find(x => x.id === id) : null) || null;

// ---------- situações ----------
const free = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const palacio = G => { try { if (B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)) return true; const H = B.sys.home; return !!(H && H.where && H.where(G) === 'palacio'); } catch (e) { return false; } };
const fora = G => { try { const T = B.sys.travel; return !!(T && T.abroad && T.abroad(G)); } catch (e) { return false; } };
const bornBR = G => { try { const T = B.sys.travel; return (T && T.born ? T.born(G) : 'BR') === 'BR'; } catch (e) { return true; } };
const sk = () => B.skill('culinaria');

// ---------- quem é dono da receita (e como chamar essa pessoa) ----------
const KW = { vo: ['vô', 'vó'], bisa: ['bisavô', 'bisavó'], tata: ['tataravô', 'tataravó'], mae: ['pai', 'mãe'], pai: ['pai', 'mãe'], tio: ['tio', 'tia'], irmao: ['irmão', 'irmã'] };
const RW = { vo: ['avô rei', 'avó rainha'], bisa: ['bisavô rei', 'bisavó rainha'], tata: ['tataravô rei', 'tataravó rainha'] };
const REL2K = { avo: 'vo', mae: 'mae', pai: 'pai', tio: 'tio', irmao: 'irmao' };
const own = r => {
  const G = B.G, n = r.o ? (G.npcs || []).find(p => p.id === r.o) : null;
  if (n) return { n, k: REL2K[n.rel] || r.ok || 'vo', g: n.g, f: n.first, alive: !!n.alive, away: !!n.away };
  return { n: null, k: r.ok || 'ant', g: r.og || 'f', f: r.on || '', alive: false, away: false };
};
const word = O => { const f = O.g === 'f' ? 1 : 0; if (O.k === 'ant') return ''; if (B.G && B.G.royal && RW[O.k]) return RW[O.k][f]; return (KW[O.k] || KW.vo)[f]; };
const named = O => O.k !== 'mae' && O.k !== 'pai' && O.k !== 'ant' && !!O.f;
const nm2 = O => (O.f && (O.k === 'mae' || O.k === 'pai') && B.G && (B.G.npcs || []).filter(p => p && p.rel === O.k).length > 1 ? ' ' + O.f : ''); // duas mães ou dois pais: diz qual
// "da vó Nair", "da sua mãe", "do seu pai", "da família"
const deQ = O => O.k === 'ant' ? 'da família' : named(O) ? `d${O.g === 'f' ? 'a' : 'o'} ${word(O)} ${O.f}` : `d${O.g === 'f' ? 'a sua' : 'o seu'} ${word(O)}${nm2(O)}`;
// sujeito: "a vó Nair", "sua mãe"
const quem = O => O.k === 'ant' ? 'alguém da família' : named(O) ? `${O.g === 'f' ? 'a' : 'o'} ${word(O)} ${O.f}` : `${O.g === 'f' ? 'sua' : 'seu'} ${word(O)}${nm2(O)}`;
const Quem = O => cap(quem(O));
const dele = O => (O.g === 'f' ? 'dela' : 'dele');
const ele = O => (O.g === 'f' ? 'ela' : 'ele');
// título curto: "Feijão da vó Nair", "Lasanha de domingo da mãe"
const title = r => { const d = dish(r), O = own(r); return cap(d[0]) + ' ' + (named(O) || O.k === 'ant' ? deQ(O) : `d${O.g === 'f' ? 'a' : 'o'} ${word(O)}`); };
// com artigo: "o feijão da vó Nair"; só o prato: "o feijão"
const the = r => `${dish(r)[1]} ${dish(r)[0]} ${deQ(own(r))}`;
const The = r => cap(the(r));
const dA = r => `${dish(r)[1]} ${dish(r)[0]}`;
const soDe = r => (dish(r)[1] === 'a' ? 'da ' : 'do ') + dish(r)[0]; // sem repetir de quem é
const de = r => (dish(r)[1] === 'a' ? 'da ' : 'do ') + dish(r)[0] + ' ' + deQ(own(r));
// "o dela", "a dele" (o prato de quem fazia); receita antiga sem dono: "o de antigamente"
const oDele = r => { const O = own(r); return O.k === 'ant' ? (dish(r)[1] === 'a' ? 'a de antigamente' : 'o de antigamente') : `${dish(r)[1]} ${dele(O)}`; };
const adj = (r, m) => m + (dish(r)[1] === 'a' ? 'a' : 'o');
const bom = r => (dish(r)[1] === 'a' ? 'boa' : 'bom');
// sobremesa (bolo e doce que não são pão nem salgado)
const SALG = new Set(['pao_queijo', 'n_pao3', 'chipa', 'sopa_paraguaia']);
const doceK = k => !!D[k] && (D[k][3] === 'doce' || (D[k][3] === 'bolo' && !SALG.has(k)));
// quem da família sabia fazer por último: "sua mãe Ana", "sua avó Ana"
const VW = { mae: ['seu pai', 'sua mãe'], pai: ['seu pai', 'sua mãe'], vo: ['seu avô', 'sua avó'], bisa: ['seu bisavô', 'sua bisavó'], tata: ['seu tataravô', 'sua tataravó'] };
const viaTxt = r => { const v = r.via; if (!v || !v.n || !VW[v.k]) return ''; return `${VW[v.k][v.g === 'f' ? 1 : 0]} ${v.n} fazia`; };
const stage = p => (p >= 100 ? 'sabe fazer' : p >= 70 ? 'quase igual' : p >= 35 ? 'pegando o jeito' : p > 0 ? 'ainda errando' : 'nunca fez');
CZ.title = title; CZ.the = the; CZ.own = own;

// ---------- prato assinatura (o que você mais cozinhou) ----------
const sigOf = s => { let b = null; for (const k in (s && s.c) || {}) { const n = s.c[k]; if (D[k] && n >= 3 && (!b || n > b.n)) b = { k, n }; } return b; };
const count = (G, k) => {
  const s = st(G); s.c[k] = (s.c[k] || 0) + 1;
  const sg = sigOf(s);
  if (sg && sg.k === k && sg.n >= 5 && !s.sigY) {
    s.sigY = G.year; const d = D[k];
    B.memory(`Fez ${d[1] === 'a' ? 'da' : 'do'} ${d[0]} o seu prato assinatura`, d[2]);
    return ` ${cap(d[1])} ${d[0]} virou o seu prato assinatura: em toda festa, alguém pergunta se vai ter.`;
  }
  return '';
};

// ======================================================================
// sorteio das receitas da família
// ======================================================================
const pickDish = (G, used, i) => {
  const ok = k => !!D[k] && !used.has(k);
  if (G.royal || G.country === 'BO') return B.pick(ROY.filter(ok)) || null;
  if (G.country && G.country !== 'BR') { const L = (CTRY[G.country] || []).filter(ok); if (L.length && B.chance(0.75)) return B.pick(L); return B.pick(GEN_INT.filter(ok)) || null; }
  const f = B.sys.cidades && B.sys.cidades.info ? B.sys.cidades.info(G.city) : null;
  const city = f ? (f.co || []).map(n => CITY[n]).filter(ok) : [];
  const reg = f ? (REG[f.r] || []).filter(ok) : [];
  const x = Math.random();
  if (city.length && x < (i ? 0.25 : 0.4)) return B.pick(city);
  if (reg.length && x < (i ? 0.5 : 0.7)) return B.pick(reg);
  return B.pick(GEN.filter(ok)) || null;
};
const ownersAt = G => {
  const L = [];
  for (const p of B.npcs('avo')) if (!p.away) L.push({ p, w: p.g === 'f' ? 3 : 1.5, k: 'vo' });
  if (!G.royal) for (const p of B.parents()) if (!p.away) L.push({ p, w: p.rel === 'mae' ? 1.5 : 1, k: p.rel });
  return L;
};
// n receitas novas; late = save antigo ou herdeiro sem receita (ninguém "morreu antes" de você nascer)
const roll = (G, n, late, sem) => { // sem: pratos que acabaram de se perder não voltam na mesma hora pela mão de outro parente
  const s = G.cz, used = new Set(s.rec.map(r => r.d).concat(sem || []));
  let dead = 0;
  for (let i = 0; i < n && s.rec.length < MAX_REC; i++) {
    const usedO = new Set(s.rec.map(r => r.o).filter(Boolean));
    const cand = ownersAt(G).filter(x => !usedO.has(x.p.id));
    let owner = null, kind = 'bisa', g = B.chance(0.75) ? 'f' : 'm', name = null;
    if (cand.length && !(i === 0 && !late && B.chance(0.15))) { const x = B.pickW(cand, y => y.w); owner = x.p; kind = x.k; g = owner.g; }
    else if (dead || late) continue;
    else { dead++; name = B.firstName(g, G.royal ? 'BO' : G.country); }
    const dk = pickDish(G, used, s.rec.length);
    if (!dk) continue;
    used.add(dk);
    const r = { id: 'cz' + B.uid().slice(0, 6), d: dk, o: owner ? owner.id : null, ok: kind, og: g, on: owner ? owner.first : name, k: G.country || 'BR', p: 0 };
    r.y0 = owner ? G.year - Math.max(1, (owner.age || 60) - B.rand(20, 32)) : G.year - B.rand(55, 85);
    if (!owner) r.m = G.year - B.rand(1, 12);
    s.rec.push(r);
  }
};

// ======================================================================
// lá fora: a receita adaptada ao mercado local
// ======================================================================
const ADAPT = {
  feijao: { US: 'com feijão enlatado que já vem adocicado (ninguém te avisou)', JP: 'com feijão azuki, que por lá é ingrediente de doce: o almoço saiu com cara de sobremesa', DE: 'com o único feijão do mercado, em lata, entre o chucrute e a mostarda', MX: 'com feijão de lá, que é ótimo, mas a vizinha botou pimenta sem perguntar', _: 'com feijão de lata e muita fé' },
  bolo: { IT: 'com uma farinha italiana tão boa que a receita ficou metida', US: 'medindo tudo em xícaras de lá, que não são as de cá', _: 'com a farinha do mercado da esquina, que a embalagem jurava ser parecida' },
  doce: { _: 'com o açúcar e o leite de lá, que adoçam diferente: ficou bom, mas com sotaque' },
  massa: { IT: 'sob o olhar de um vizinho italiano, que fez o sinal da cruz e depois repetiu o prato', _: 'com o queijo que deu para achar, que derrete diferente e tem nome impronunciável' },
  carne: { _: 'com um corte de carne que você não sabe o nome nem na língua de lá' },
  churras: { AR: 'numa churrasqueira argentina, debaixo de muita opinião argentina', _: 'numa churrasqueira elétrica de varanda, que apitava a cada fumacinha' },
  peixe: { JP: 'com um peixe fresco que o peixeiro jurou ser "parecido". Não era, e ficou ótimo', _: 'com o peixe do mercado local, que tinha outro nome e outro humor' },
  sopa: { _: 'com legumes que pareciam os de casa e tinham gosto de outra coisa' },
  frito: { _: 'com a farinha e o óleo que deu para achar, numa panela que não era funda o suficiente' },
  outro: { _: 'com o que achou no mercado de lá: ficou parecido no nome' }
};
// pratos de milho na Itália: a farinha de polenta faz as vezes do fubá
const MILHO = new Set(['bolo_fuba', 'bolo_milho', 'cuscuz', 'pamonha', 'sopa_paraguaia', 'polenta', 'polenta_frita']);
const adapt = (G, r) => { if (G.country === 'IT' && MILHO.has(r.d)) return 'com farinha de polenta, que é praticamente fubá: um italiano provou e pediu a receita'; const t = ADAPT[dish(r)[3]] || ADAPT.outro; return t[G.country] || t._; };
const longe = (G, r) => !!G.country && G.country !== (r.k || 'BR');

// ======================================================================
// textos de apoio
// ======================================================================
const FAIL = {
  feijao: ['O feijão ficou duro como pedra de rio. A panela de pressão apitou em tom de deboche.', 'Você esqueceu a panela no fogo, e o cheiro de queimado chegou ao vizinho antes do convite.', 'Sal demais. A família bebeu dois litros de água e elogiou "o tempero forte".'],
  bolo: ['Solou: ficou com a altura de uma bolacha e o peso de um tijolo.', 'Você abriu o forno antes da hora "só para dar uma olhadinha", e o meio afundou de tristeza.', 'Ficou cru por dentro e queimado por fora, ao mesmo tempo. Uma façanha da física.'],
  doce: ['Passou do ponto e virou uma bala que quebra dente.', 'Não deu ponto: você serviu de colher e chamou de "versão cremosa".', 'Faltou açúcar e sobrou coragem.'],
  massa: ['A massa grudou numa peça só. Você cortou em fatias e chamou de "versão em bloco".', 'O molho espirrou até o teto, e a cozinha ficou com cara de cena de crime.', 'A massa passou do ponto e virou papa. A família comeu de colher, em silêncio solidário.'],
  carne: ['A carne ficou tão dura que o garfo entortou.', 'Passou do ponto: ficou com textura de sola de chinelo.', 'O tempero ficou ótimo. A carne, crua no meio. Voltou para a panela, e o tempero foi embora.'],
  churras: ['A carne queimou por fora e ficou crua por dentro, o clássico de quem vira o espeto cedo demais.', 'O carvão não pegou por uma hora. Quando pegou, pegou demais.', 'Sal grosso demais: a picanha virou uma salina.'],
  peixe: ['O peixe desmanchou e virou um caldo misterioso. Estava gostoso, mas perguntar o que era estragaria.', 'Espinha para todo lado: o almoço virou uma cirurgia coletiva.', 'O cheiro tomou o prédio inteiro, e o síndico passou a te cumprimentar de longe.'],
  frito: ['O óleo estava frio demais: tudo bebeu meio litro de óleo e ficou mole.', 'O óleo estava quente demais: queimou por fora e ficou cru por dentro.', 'Saiu tudo em formatos que lembram o mapa do Brasil. Comeram mesmo assim.'],
  sopa: ['Ficou tão grossa que a colher parou em pé.', 'Você salgou duas vezes, por esquecimento. Virou água do mar com legumes.', 'Ficou rala como chá. Você chamou de "consomê", e ninguém discutiu.'],
  outro: ['Deu tudo errado na ordem certa: queimou, grudou e salgou.', 'Ficou com cara de foto de cardápio antigo: amarelada e triste.', 'Você seguiu a receita de cabeça, e a cabeça errou.']
};
const failTxt = r => fresh('cz_fail_' + dish(r)[3], FAIL[dish(r)[3]] || FAIL.outro);
const TASK = {
  feijao: ['sua função foi catar as pedrinhas (você achou três e um botão)', 'você ficou de olho na panela de pressão e correu a cada apito', 'você amassou o alho com a força de quem amassa um inimigo'],
  bolo: ['você quebrou os ovos: três na tigela, um no chão', 'você untou a forma e, de brinde, os próprios cotovelos', 'você ficou de guarda na frente do forno, proibid@ de abrir'],
  doce: ['você mexeu a panela e só parou duas vezes para lamber a colher', 'você ficou responsável por testar o ponto, e testou umas trinta vezes', 'você ficou de olho na panela e lambeu a colher a cada mexida'],
  massa: ['você ralou o queijo com todo o cuidado (e um pouquinho da unha)', 'você abriu a massa com o rolo e com o cotovelo', 'você montou as camadas, e cada uma saiu de um tamanho'],
  carne: ['você ficou de guarda para ninguém beliscar, e beliscou primeiro', 'você temperou com a mão, que é como se faz', 'você lavou o cheiro-verde e ganhou o cargo de ajudante oficial'],
  churras: ['você levou o sal grosso até a churrasqueira com a pose de quem carrega a tocha olímpica', 'você ficou encarregad@ do pão de alho e não deixou queimar nenhum', 'você abanou o carvão com uma tampa de panela, com toda a importância do mundo'],
  peixe: ['você lavou o cheiro-verde e ganhou o cargo de ajudante oficial', 'você espremeu os limões e descobriu todos os machucadinhos da mão', 'você ficou longe do fogão, mas perto o suficiente para dar palpite'],
  sopa: ['você "picou" os legumes com faca sem ponta, nos formatos mais criativos da história', 'você mexeu o caldeirão em pé num banquinho', 'você descascou as batatas e um pouco do dedo'],
  frito: ['você ficou longe do óleo quente, só olhando com cara de quem queria ajudar', 'você ficou de guarda na peneira, esperando os primeiros saírem', 'você arrumou tudo na travessa com papel-toalha, como quem monta vitrine'],
  outro: ['você ficou com a tarefa mais importante de todas: provar', 'você lavou a louça que dava para alcançar', 'você separou os ingredientes em potinhos, como no programa de culinária']
};
// @ = o/a pelo gênero de quem joga
const task = r => fresh('cz_task_' + dish(r)[3], TASK[dish(r)[3]] || TASK.outro).replace(/@/g, B.o());
// quem cozinha com a criança (adulto presente)
const adultoCasa = G => B.pick(B.npcs(['mae', 'pai', 'avo']).filter(p => !p.away && p.age >= 16)) || null;
const rotulo = p => {
  if (!p) return 'alguém';
  const nm = p.first;
  switch (p.rel) {
    case 'mae': return 'sua mãe';
    case 'pai': return 'seu pai';
    case 'avo': return B.G && B.G.royal ? `${gp(p, 'o avô rei', 'a avó rainha')} ${nm}` : `${gp(p, 'o vô', 'a vó')} ${nm}`;
    case 'conjuge': return `${gp(p, 'seu marido', 'sua esposa')} ${nm}`;
    case 'namorado': return `${gp(p, 'seu namorado', 'sua namorada')} ${nm}`;
    case 'noivo': return `${gp(p, 'seu noivo', 'sua noiva')} ${nm}`;
    case 'filho': return `${gp(p, 'seu filho', 'sua filha')} ${nm}`;
    case 'neto': return `${gp(p, 'seu neto', 'sua neta')} ${nm}`;
    case 'irmao': return `${gp(p, 'seu irmão', 'sua irmã')} ${nm}`;
    default: return nm;
  }
};
// quem come: casa (par, filhos) primeiro; depois a família; sem ninguém, os amigos
const comensais = G => {
  const ok = p => p && p.alive && !p.away && (p.age == null || p.age >= 2);
  const casa = B.shuffle(B.npcs(['conjuge', 'noivo', 'namorado', 'filho']).filter(ok));
  const fam = fora(G) ? [] : B.shuffle(B.npcs(['mae', 'pai', 'irmao', 'avo', 'neto']).filter(ok));
  let L = casa.concat(fam), kind = 'fam';
  if (!L.length) { L = B.shuffle(B.friends().filter(ok)); kind = 'amigos'; }
  return { L: L.slice(0, 4), kind };
};
// filho ou neto que aprende junto (fica guardado no NPC e vale no legado)
const aprendiz = G => B.pick(B.npcs(['filho', 'neto']).filter(k => !k.away && k.age >= 6 && k.age <= 17)) || null;
const ensina = (k, key, d, cap0 = 80) => { if (!k) return; if (!k.czk || typeof k.czk !== 'object') k.czk = {}; k.czk[key] = Math.min(cap0, (k.czk[key] || 0) + d); };
const quemPaga = () => B.dosPais();
const caderno = G => { try { return (G.heir || []).some(r => r && (r.k === 'caderno' || r.k === 'coxinha')); } catch (e) { return false; } };

// ======================================================================
// ações da tela Cozinha (no máximo 1 vez por ano cada)
// ======================================================================
const done = (t, icon, c) => ({ t, icon, c: c || '', keep: true });

// receita de família: criança ajuda; dos 12 em diante você aprende errando, até acertar
CZ.cookRec = id => {
  const G = B.G, s = st(G), r = recById(G, id);
  if (!r || !G.me) return null;
  if (!free(G)) return { t: 'Daqui não dá para cozinhar nada. A receita espera.', icon: '🚫' };
  const a = G.me.age, d = dish(r), O = own(r), here = O.alive && !O.away && !fora(G);
  if (a < 4) return null;
  if (B.used('cz_r_' + r.id)) return { t: `Você já fez ${the(r)} este ano. Tem receita que pede saudade entre uma vez e outra.`, icon: d[2] };
  B.limit('cz_r_' + r.id, 1);
  // criança: ajuda quem sabe fazer (ou um adulto da casa, tentando de memória)
  if (a < 12) {
    const gain = B.rand(5, 10);
    r.p = Math.min(40, (r.p || 0) + gain); B.skill('culinaria', B.rand(1, 3)); B.stat('hap', 3);
    if (here) {
      r.lw = 1; B.bond(O.n, 3);
      const end = fresh('cz_kid_end', [`${Quem(O)} disse que você tem mão boa.`, 'No fim, você ganhou a raspa da panela de pagamento.', `${Quem(O)} contou que aprendeu do mesmo jeito, nessa idade.`, 'Você saiu da cozinha cheirando a tempero e se sentindo gente grande.']);
      return done(`Você ajudou ${quem(O)} a fazer ${dA(r)}: ${task(r)}. ${end}`, d[2], 'good');
    }
    const ad = adultoCasa(G);
    return done(`Você e ${ad ? rotulo(ad) : 'um adulto da casa'} tentaram fazer ${the(r)} de memória. ${fresh('cz_kid_mem', ['Não ficou igual, mas a cozinha ficou com cheiro de antigamente.', 'Ficou diferente. Você nunca provou o de antes, mas gostou desse.', 'Você ficou encarregad' + B.o() + ' de provar. Aprovou tudo, por via das dúvidas.'])}`, d[2], 'good');
  }
  // adolescente e adulto: chance sobe com o domínio da receita e com a culinária
  const prof = here || (O.alive && !O.away && fora(G));
  const book = caderno(G);
  const ch = B.clamp(0.12 + (r.p || 0) / 220 + sk() / 200 + (here ? 0.15 : prof ? 0.07 : 0) + (book ? 0.08 : 0), 0.12, 0.92);
  const ok = B.chance(ch), p0 = r.p || 0;
  const bits = [];
  if (longe(G, r)) bits.push(`${The(r)}, versão ${G.city}: ${adapt(G, r)}.`);
  if (p0 >= 100) {
    B.skill('culinaria', B.rand(1, 2)); B.stat('hap', 3);
    const panela = !['bolo', 'doce', 'frito'].includes(d[3]);
    const nm = longe(G, r) ? dA(r) : the(r);
    bits.push(`${fresh('cz_sabe0', [`Você fez ${nm} de olhos fechados.`, `Você fez ${nm} sem abrir o caderno.`, `${cap(nm)} saiu do seu fogão como sempre sai: certinh${dish(r)[1] === 'a' ? 'a' : 'o'}.`, `Você fez ${nm} conversando, olhando o celular e cantando ao mesmo tempo.`, `Mais uma vez, ${nm}, do jeito que a família gosta.`])} ${fresh('cz_sabe', ['A casa ficou com cheiro de domingo o dia inteiro.', 'Era para sobrar para o jantar. Não sobrou.', 'Alguém perguntou se era encomenda.', 'Você nem olhou a receita: ela mora nas suas mãos.', panela ? 'Teve gente raspando a panela com pão.' : 'Sumiu da travessa antes de esfriar.'])}`);
  } else if (ok) {
    r.p = Math.min(100, p0 + B.rand(8, 14) + (here ? 5 : 0));
    B.skill('culinaria', B.rand(2, 4)); B.stat('hap', 3);
    if (here) { r.lw = 1; B.bond(O.n, 3); }
    if (r.p >= 100) {
      B.stat('hap', 4);
      B.memory(`Aprendeu a fazer ${the(r)}`, d[2], O.n && O.n.alive ? O.n.id : undefined);
      bits.push(`Você fez ${the(r)} e, na primeira garfada, a mesa ficou em silêncio. Ficou ${adj(r, 'igualzinh')}. ${here ? `${Quem(O)} provou duas vezes e decretou: "Agora é seu."` : prof ? `${Quem(O)} viu pela videochamada e chorou do outro lado da tela.` : `Foi como almoçar de novo na cozinha ${deQ(O)}.`}`);
    } else if (here) {
      bits.push(`${Quem(O)} ficou do seu lado ${fresh('cz_prof', ['dando ordens', 'corrigindo o fogo', 'tirando a colher da sua mão', 'contando como fazia antigamente'])}. ${cap(dA(r))} ficou ${bom(r)}. "${fresh('cz_quase', ['Tá chegando', 'Falta um tiquinho de nada', 'Tá quase o meu', 'Ano que vem fica igual'])}", disse ${ele(O)}.`);
    } else if (prof) {
      bits.push(`${Quem(O)} te ensinou por videochamada, com a câmera apontada para o teto o tempo todo. ${cap(dA(r))} ficou ${bom(r)} mesmo assim.`);
    } else {
      bits.push(`Você fez ${the(r)} ${fresh('cz_memo', ['de memória', 'seguindo um papelzinho com metade das medidas', 'no olho, como manda a tradição', 'tentando lembrar do cheiro'])}. Ficou ${bom(r)}. Ainda não é ${oDele(r)}, mas está chegando.`);
    }
  } else {
    r.p = Math.min(99, p0 + B.rand(3, 6));
    B.skill('culinaria', B.rand(1, 2));
    if (here) B.bond(O.n, 2);
    bits.push(`Você tentou fazer ${the(r)}. ${failTxt(r)} ${here ? `${Quem(O)} riu e disse que errou igualzinho na primeira vez.` : 'O erro ficou escrito na receita, com ponto de exclamação e tudo.'}`);
  }
  if (book && B.chance(0.35)) bits.push('O caderno de receitas da família ficou aberto na bancada, e as medidas continuam "a olho".');
  const kid = a >= 25 ? aprendiz(G) : null;
  if (kid && B.chance(0.45)) { ensina(kid, r.id, B.rand(6, 12)); B.bond(kid, 2); bits.push(`${cap(rotulo(kid))} ficou na cozinha ${fresh('cz_ajud', ['ajudando a mexer', 'provando de cinco em cinco minutos', 'sujando tudo com muito entusiasmo'])} e prestou mais atenção do que parecia.`); }
  bits.push(count(G, r.d).trim());
  return done(bits.filter(Boolean).join(' '), d[2], ok || p0 >= 100 ? 'good' : '');
};

// cozinhar para a família ou para os amigos (melhora o vínculo)
CZ.cookFam = () => {
  const G = B.G, s = st(G), a = G.me.age;
  if (!free(G) || a < 12) return null;
  if (B.used('cz_fam')) return { t: 'Você já cozinhou para a turma este ano. A louça ainda está secando.', icon: '🍽️' };
  const pal = palacio(G), teen = a < 18;
  const cost = teen || pal ? 0 : P(B.rand(80, 160));
  if (cost && B.cash() < cost) return { t: `O mercado para o almoço sai uns ${R$(cost)}, e o saldo não deixou.`, icon: '🛒' };
  B.limit('cz_fam', 1);
  if (cost) B.pay(cost);
  const known = s.rec.filter(r => (r.p || 0) >= 70);
  let fam = null, key;
  if (known.length && B.chance(0.6)) { fam = B.pick(known); key = fam.d; }
  else { const sg = sigOf(s); const rep = s.rep.concat(BASIC).filter(k => D[k]); key = sg && B.chance(0.5) ? sg.k : B.pick(rep); }
  const d = D[key], nome0 = fam ? the(fam) : `${d[1]} ${d[0]}`;
  // bolo e doce são a sobremesa de um almoço, não o almoço
  const sob = doceK(key), nome = sob ? `um almoço caprichado com ${nome0} de sobremesa` : nome0;
  const { L, kind } = comensais(G);
  const good = B.chance(B.clamp(0.5 + sk() / 200 + (fam ? 0.15 : 0), 0.2, 0.95));
  L.forEach(p => B.bond(p, good ? B.rand(3, 6) : B.rand(1, 2)));
  if (fam && L.length) L.filter(k => (k.rel === 'filho' || k.rel === 'neto') && k.age >= 8 && k.age <= 17).forEach(k => ensina(k, fam.id, 5));
  B.stat('hap', good ? 4 : 1); B.skill('culinaria', good ? B.rand(2, 3) : 1);
  const para = L.length ? joinE(L.map(rotulo)) : '';
  const pre = pal ? `Você invadiu a cozinha do palácio para fazer ${nome}${para ? ' para ' + para : ''}. O Chef Real assistiu de braços cruzados e anotou tudo num caderninho.`
    : !L.length ? `Você fez ${nome} só para você, com toalha na mesa e música.`
    : teen ? `Você fez ${nome} para ${para} (${a < 14 ? 'com um adulto de olho no fogão e ' : ''}o mercado por conta ${quemPaga()}).`
    : kind === 'amigos' ? `Você chamou ${para} para comer ${nome} na sua casa.`
    : `Você fez ${nome} para ${para}.`;
  let post;
  if (!L.length) post = good ? 'Às vezes a melhor companhia é um prato bem feito.' : 'Ficou mais ou menos, mas ninguém viu.';
  else if (good) post = fresh('cz_fam_ok', ['Repetiram duas vezes e disputaram a raspa da panela.', 'Os celulares passaram o almoço virados para baixo. Um milagre doméstico.', 'Teve elogio, foto do prato e gente pedindo marmita para levar.', 'O silêncio na mesa era só de boca cheia, o melhor tipo de silêncio.', 'Até quem estava de dieta "só provou". Três vezes.']);
  else post = fresh('cz_fam_bad', [sob ? `${cap(d[1])} ${d[0]} desandou, e a sobremesa virou "creme da casa", servido de colher. Comeram por educação.` : `Ficou ${adj({ d: key }, 'salgad')} a ponto de todo mundo beber água até de madrugada. Mesmo assim, rasparam o prato, por educação.`, 'A comida atrasou duas horas. Quando ficou pronta, a fome era tanta que faltou força para criticar.', 'O arroz grudou e o tempero sumiu. Acabou em pizza, mas todo mundo elogiou "a intenção".']);
  let extra = '';
  if (fam && good) {
    const O = own(fam);
    if (O.alive && L.includes(O.n)) extra = ' ' + fresh('cz_fam_dono', [`${Quem(O)} provou, fechou os olhos e não disse nada. Nem precisava.`, `${Quem(O)} repetiu o prato e fingiu que era só para conferir.`, `${Quem(O)} provou e disse "tá bom", que, vindo ${dele(O)}, é o maior elogio que existe.`, `${Quem(O)} provou e deu uma única dica, baixinho, para ninguém ouvir. Você anotou.`, `${Quem(O)} provou e contou para a mesa inteira quem tinha ensinado. Era ${ele(O)}, claro.`]);
    else if (B.chance(0.5)) extra = ' ' + fresh('cz_fam_x', ['Alguém comentou que estava com gosto de casa de vó.', `Alguém lembrou ${O.k === 'ant' ? 'dos mais velhos da família' : quem(O)} em voz alta, e a mesa ficou quieta por um instante.`, 'Ninguém disse nada, mas o prato voltou limpo.']);
  }
  return done(`${pre} ${post}${extra}${count(G, key)}`, pal ? '👑' : '🍽️', good ? 'good' : '');
};

// marmita: devolve um pouco do custo de vida do ano (o almoço fora que você não pagou); sem custo de vida, não há o que economizar
CZ.marmita = () => {
  const G = B.G, s = st(G), a = G.me.age;
  if (!free(G) || a < 18 || palacio(G)) return null;
  if (!G.job && !B.inSchool()) return { t: 'Marmita para quê? Você almoça em casa todo dia.', icon: '🍱' };
  if (B.used('cz_marm')) return { t: 'As marmitas do ano já estão empilhadas no congelador, com etiqueta.', icon: '🍱' };
  B.limit('cz_marm', 1);
  const liv = (G.yr && G.yr.living) || 0;
  const sv = Math.max(0, Math.min(Math.round(liv * 0.03), P(300)));
  if (sv > 0) B.money(sv);
  B.stat('hea', B.rand(1, 3)); B.skill('culinaria', 1);
  const onde = G.job ? 'do trabalho' : 'da faculdade';
  const k = s.rec.find(r => (r.p || 0) >= 70 && !doceK(r.d)) || s.rec.find(r => (r.p || 0) >= 70);
  const tail = !k ? '' : doceK(k.d) ? ` De sobremesa, um pedaço ${de(k)}: no refeitório, todo mundo quis provar.` : ` Na marmita, ${the(k)}: no refeitório, perguntaram de que restaurante era.`;
  if (!sv) return done(`Você levou marmita o ano inteiro. A economia ficou toda com quem enche a geladeira de casa, mas o micro-ondas ${onde} já te conhece pelo nome.${tail}`, '🍱', 'good');
  return done(fresh('cz_marm', [
    `Você passou os domingos montando as marmitas da semana, com etiqueta e tudo. No fim do ano, o almoço de casa poupou uns ${R$(sv)} das suas contas.`,
    `Marmita todo dia: o micro-ondas ${onde} virou seu melhor amigo, e o bolso agradeceu uns ${R$(sv)} no ano.`,
    `Você virou a pessoa da marmita. Zoam na segunda e pedem um pedaço na quinta. Economia do ano: uns ${R$(sv)}.`
  ]) + tail, '🍱', 'good');
};

// bolo para vender: bico pequeno (renda tributável pequena; menor de idade vende com os ingredientes pagos pelos pais)
CZ.bolo = async () => {
  const G = B.G, s = st(G), a = G.me.age;
  if (!free(G) || a < 14) return null;
  if (B.used('cz_bolo')) return { t: 'Você já fez a fornada de bolo para vender este ano. A vizinhança ainda está digerindo.', icon: '🎂' };
  const pal = palacio(G), teen = a < 18;
  const cost = pal || teen ? 0 : P(60);
  if (cost && B.cash() < cost) return { t: `Os ingredientes saem ${R$(cost)}, e o saldo não deixou nem o fermento.`, icon: '🎂' };
  B.limit('cz_bolo', 1);
  if (cost) B.pay(cost);
  const doce = s.rec.find(r => (r.p || 0) >= 70 && ['bolo', 'doce'].includes(dish(r)[3]));
  B.skill('culinaria', B.rand(1, 3));
  if (pal) {
    B.stat('karma', 3); B.stat('hap', 2);
    const nm = doce ? the(doce) : 'bolo', dNm = doce ? de(doce) : 'de bolo', feito = doce && dish(doce)[1] === 'a' ? 'feita' : 'feito';
    const pote = !doce || /^bolo/.test(dish(doce)[0]) ? 'bolo de pote' : 'doce caseiro';
    return done(fresh('cz_bazar', [
      `Você fez ${nm} para o bazar beneficente da Coroa. A nobreza comprou tudo, com cara de quem nunca tinha visto ${pote}, e o dinheiro foi inteiro para a caridade.`,
      `No bazar beneficente da Coroa, ${nm} ${feito} por você esgotou antes do discurso de abertura. Um duque pediu a receita; o protocolo proibiu.`,
      `Você passou a madrugada na cozinha do palácio fazendo ${nm} para o bazar da Coroa. Vendeu tudo, e uma condessa levou três porções para "provar em casa".`,
      `${cap(nm)} foi a estrela do bazar beneficente: a fila dava volta no salão de baile. Toda a renda foi para a caridade, e as migalhas, para os cães do palácio.`,
      `O bazar da Coroa teve leilão de joia, de quadro e ${dNm} ${feito} por você. Adivinha qual foi o lance mais disputado.`
    ]), '👑', 'good');
  }
  // montar os potes na ordem do pedido (mini3.js): pulou = o sorteio de sempre; fila bem atendida vende mais
  const mp = B.m3 && B.m3.play ? await B.m3.play('pedidos', { menu: 'bolo', sub: 'A vizinhança fez fila. Monte cada pote na ordem.' }) : { q: 1, auto: true };
  const ok = mp.auto ? B.chance(B.clamp(0.45 + sk() / 200 + (doce ? 0.2 : 0), 0.2, 0.95)) : mp.q > 0;
  const fila = mp.auto ? 1 : [0, 1, 1.6][mp.q];
  const onde = fora(G) && bornBR(G) ? `para a comunidade brasileira ${B.deCid(G.city)}` : teen ? 'para os vizinhos' : 'na vizinhança';
  if (!ok) {
    B.stat('hap', -1);
    if (!mp.auto) return done(fresh('cz_bolo_fila', [`A fila cansou de esperar e foi comprar picolé. O bolo que sobrou alimentou a casa por uma semana.${cost ? ` Prejuízo: ${R$(cost)}.` : ''}`, 'Você trocou tanto recheio que os potes perderam o dono. Acabou dando de graça.']), '🎂');
    return done(fresh('cz_bolo_bad', [
      `O bolo solou bem na hora de vender. Saíram duas fatias, por pena, e o resto foi sobremesa da semana.${cost ? ` Prejuízo: ${R$(cost)} e um pouco de orgulho.` : ''}`,
      'Choveu, a rua ficou vazia e o bolo ficou na mesa. Sobrou bolo para a semana inteira.',
      'O bolo ficou lindo na foto e esquisito no garfo. Quem comprou voltou com um sorriso educado e nenhuma encomenda.'
    ]), '🎂');
  }
  const rev = Math.round((teen ? P(B.rand(50, 120) + Math.round(sk() / 2)) : P(B.rand(110, 220) + sk())) * fila);
  B.earn(rev); B.stat('hap', 3);
  const lucro = rev - cost;
  if (fila > 1) return done(fresh('cz_bolo_rush', [`A fila dobrou a esquina e você não errou um pote. Lucro: ${R$(lucro)}, e uma vizinha já perguntou do Natal.`, `Você montou pote atrás de pote sem olhar para a mão. Acabou tudo em uma tarde: ${R$(lucro)} de lucro.`, `O bolo acabou antes da fila. Lucro de ${R$(lucro)}, e o último cliente aceitou levar só a colher.`]), '🎂', 'good');
  if (teen) return done(fresh('cz_bolo_teen', [
    `Os ingredientes foram por conta ${quemPaga()}, e você vendeu bolo de pote ${onde}. Lucro: ${R$(lucro)}, que já tem destino certo: lanche.`,
    `Você vendeu fatias de bolo ${onde}, com placa escrita à mão e tudo. Os ingredientes foram por conta ${quemPaga()}, e o lucro, ${R$(lucro)}, foi todo seu.`,
    `Bolo de pote ${onde}: acabou tudo antes do fim da tarde. Lucro: ${R$(lucro)}. Os ingredientes foram por conta ${quemPaga()}, com um "depois você me paga" que todo mundo sabe que não vale.`
  ]), '🎂', 'good');
  if (doce) return done(fresh('cz_bolo_fam', [
    `Você fez ${the(doce)} para vender ${onde}, e esgotou em vinte minutos. Lucro: ${R$(lucro)}. Teve gente perguntando se a receita está à venda. Não está.`,
    `${The(doce)} virou encomenda ${onde}: fila na porta e gente pedindo "aquele da receita de família". Lucro: ${R$(lucro)}.`,
    `Você vendeu ${the(doce)} em fatias ${onde}. A última foi disputada no par ou ímpar. Lucro: ${R$(lucro)}.`
  ]), '🎂', 'good');
  return done(fresh('cz_bolo_ok', [
    `Você fez bolo de pote e vendeu tudo ${onde} numa tarde só. Lucro: ${R$(lucro)}, e ainda saiu uma encomenda de aniversário.`,
    `Você vendeu fatias de bolo na porta de casa. Em duas horas, acabou tudo. Lucro: ${R$(lucro)} e um apelido novo na rua.`,
    `Bolo caseiro para vender: o anúncio no grupo do prédio esgotou tudo antes de esfriar. Lucro: ${R$(lucro)}.`
  ]), '🎂', 'good');
};

// receita da internet: dá certo e entra no repertório, ou dá errado de um jeito engraçado
CZ.net = () => {
  const G = B.G, s = st(G), a = G.me.age;
  if (!free(G) || a < 12) return null;
  if (B.used('cz_net')) return { t: 'Você já testou uma receita da internet este ano. A cozinha ainda está se recuperando.', icon: '📱' };
  const cost = a < 18 || palacio(G) ? 0 : P(40);
  if (cost && B.cash() < cost) return { t: 'Sem dinheiro nem para os ingredientes do vídeo de 40 segundos.', icon: '📱' };
  B.limit('cz_net', 1);
  if (cost) B.pay(cost);
  const fresco = NET.filter(k => !s.rep.includes(k));
  const k = B.pick(fresco.length ? fresco : NET), d = D[k];
  const pal = palacio(G);
  const ok = B.chance(B.clamp(0.45 + sk() / 250, 0.25, 0.9));
  B.skill('culinaria', ok ? B.rand(2, 3) : B.rand(1, 2));
  if (ok) {
    if (!s.rep.includes(k)) { s.rep.push(k); if (s.rep.length > 6) s.rep.shift(); }
    B.stat('hap', 3);
    const t = fresh('cz_net_ok', [
      `Você testou ${d[1]} ${d[0]} de um vídeo de 40 segundos. Levou uma hora e meia, mas ficou igualzinho ao vídeo.`,
      `${cap(d[1])} ${d[0]} da internet deu certo de primeira, e você ficou desconfiad${B.o()} de tanta sorte.`,
      `Você fez ${d[1]} ${d[0]} que estava todo mundo comentando. Ficou bom de verdade, e não só para foto.`
    ]);
    return done(`${t}${pal ? ' O Chef Real provou e pediu a receita, constrangido.' : ''} Entrou para o seu caderno de receitas.${count(G, k)}`, d[2], 'good');
  }
  B.stat('hap', -1);
  return done(`Você tentou ${d[1]} ${d[0]} da internet. ${fresh('cz_net_bad', [
    'O vídeo tinha 40 segundos. Você levou três horas, usou onze vasilhas e o resultado parecia a foto do "antes".',
    'O alarme de incêndio participou da receita.',
    'Faltava um ingrediente, e você trocou por outro "parecido". Não era parecido.',
    'A receita dizia "fácil e rápida". Mentiu nas duas.',
    'Ficou com gosto de esperança e cheiro de queimado.',
    'No fim, você descobriu que o vídeo era de uma receita de massinha de modelar.'
  ])}${pal ? ' O Chef Real fingiu que não viu, por protocolo.' : ''}`, d[2]);
};

// criança: ajudar na cozinha (com um adulto)
CZ.ajuda = () => {
  const G = B.G, a = G.me.age;
  if (!free(G) || a < 4 || a >= 12) return null;
  if (B.used('cz_aj')) return { t: 'Você já ajudou na cozinha este ano. A farinha ainda está saindo do cabelo.', icon: '🧁' };
  B.limit('cz_aj', 1);
  const ad = adultoCasa(G), pal = palacio(G);
  B.skill('culinaria', B.rand(1, 3)); B.stat('hap', 3);
  if (ad) B.bond(ad, 2);
  if (pal) return done(`Você passou a tarde na cozinha do palácio "ajudando" o Chef Real. ${fresh('cz_aj_pal', ['Ele te deu um chapéu de cozinheiro maior que a sua cabeça.', 'Você decorou um bolo de três andares com granulado. O Chef chorou, e não de emoção.', 'Você descobriu onde fica a despensa dos doces. Segredo de Estado.'])}`, '👑', 'good');
  const quemA = ad ? rotulo(ad) : 'um adulto da casa';
  const fim = () => fresh('cz_aj_end', ['Ganhou a raspa da panela de pagamento.', 'Saiu de lá com farinha até na orelha.', 'Disseram que você tem mão boa, e você acreditou.', 'Foi o melhor pedaço do dia.']);
  if (a < 6) return done(`Você ficou sentad${B.o()} no balcão, de ajudante oficial, enquanto ${quemA} cozinhava: ${fresh('cz_aj_peq', [
    'você provou tudo, várias vezes, para garantir a qualidade',
    'você ganhou uma colher de pau só sua e bateu em todas as panelas',
    'você contou os ovos (errado) e aplaudiu cada um',
    `você ficou encarregad${B.o()} de avisar quando a água fervesse, e avisou umas dez vezes antes`
  ])}. ${fim()}`, '🧁', 'good');
  return done(`Você ajudou ${quemA} na cozinha: ${fresh('cz_aj', [
    'sua função foi mexer a panela, com banquinho e supervisão',
    'você lavou os legumes e, de quebra, o chão inteiro',
    'você quebrou os ovos, três na tigela e um no pé',
    'você provou tudo, várias vezes, para garantir a qualidade',
    'você untou a forma e, de brinde, os próprios cotovelos'
  ])}. ${fim()}`, '🧁', 'good');
};

// ======================================================================
// tela
// ======================================================================
const nivel = v => v >= 85 ? 'Chef da família' : v >= 60 ? B.g('Cozinheiro de mão cheia', 'Cozinheira de mão cheia') : v >= 35 ? 'Mão boa' : v >= 15 ? B.g('Cozinheiro de fim de semana', 'Cozinheira de fim de semana') : v > 0 ? 'Sobrevive de miojo' : 'Nunca fritou um ovo';
const subRec = (G, r) => {
  const O = own(r), p = r.p || 0, bits = [];
  if (O.alive && !O.away) bits.push(`${quem(O)} ainda faz`);
  else if (O.alive) bits.push(`${quem(O)} faz, longe daqui`);
  else bits.push(r.m ? `lembrança desde ${r.m}` : 'receita antiga da família');
  const v = viaTxt(r); if (v) bits.push(v);
  bits.push(p >= 100 ? 'você sabe fazer' : p > 0 ? `você: ${stage(p)}` : 'você nunca fez');
  return cap(bits.join(' · '));
};
const PRISON_NOTE = [
  'Aqui, quem manda é o cardápio pendurado na parede: segunda tem sopa, quinta tem feijão, e sugestão não é aceita. A comida de casa fica na lembrança.',
  'A cozinha da unidade tem panelas do tamanho de uma banheira e um cozinheiro que não aceita palpite. As receitas da família esperam lá fora.',
  'Na cozinha da unidade, o tempero é sal e paciência. Para trabalhar lá, só pela vaga de "Trabalhar na cozinha".'
];
CZ.view = () => {
  const G = B.G, s = st(G), a = G.me.age, v = sk(), sg = sigOf(s);
  if (G.prison) {
    const items = [{ note: esc(PRISON_NOTE[(G.year || 0) % PRISON_NOTE.length]) }];
    if (s.rec.length) { items.push({ h: 'Receitas de família' }); s.rec.forEach(r => items.push({ icon: dish(r)[2], t: title(r), s: 'Só na lembrança, por enquanto', dis: true })); }
    return { title: 'Cozinha da unidade', items };
  }
  const pal = palacio(G);
  const lines = [`Culinária ${v} · ${nivel(v)}`];
  lines.push(sg ? `Prato assinatura: ${D[sg.k][0]}, o que você mais faz` : 'Prato assinatura: ainda nenhum. Cozinhe mais vezes a mesma coisa.');
  if (s.chur || G.flags.a_mestre_churrasco) lines.push(B.g('Churrasqueiro oficial da família', 'Churrasqueira oficial da família'));
  if (typeof s.dom === 'number') lines.push(`O almoço de domingo é com você desde ${s.dom}`);
  const top = `<div class="prof"><div class="pa" style="font-size:44px">${pal ? '👑' : '🍳'}</div><div><h4>${esc(pal ? 'Cozinha do palácio' : 'Cozinha')}</h4>${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div></div>`;
  const items = [];
  items.push({ h: 'Receitas de família' });
  if (!s.rec.length) items.push({ empty: 'Nenhuma receita de família por enquanto.' });
  for (const r of s.rec) {
    const O = own(r), d = dish(r), feito = B.used('cz_r_' + r.id) > 0;
    const kidHelp = a < 12 && O.alive && !O.away && !fora(G);
    const tt = a < 12 ? (kidHelp ? `Ajudar ${quem(O)}: ${d[0]}` : title(r)) : title(r);
    items.push({ icon: d[2], t: tt, s: subRec(G, r) + (feito ? ' · já fez este ano' : ''), r: (r.p || 0) >= 100 ? '✓' : (r.p ? Math.min(99, r.p) + '%' : ''), dis: feito, fn: () => B.ui.act(() => CZ.cookRec(r.id)) });
  }
  if (s.lost.length) { items.push({ h: 'Receitas que se perderam' }); s.lost.slice(-4).reverse().forEach(x => items.push({ icon: '🕯️', t: x.n, s: x.cx ? `Não coube no caderno da família, desde ${x.y}` : `Ninguém da família sabe mais fazer, desde ${x.y}`, dis: true })); }
  items.push({ h: a < 12 ? 'Na cozinha' : 'Cozinhar' });
  const use = k => B.used(k) > 0;
  if (a < 12) items.push({ icon: '🧁', t: 'Ajudar na cozinha', s: use('cz_aj') ? 'Já ajudou este ano' : pal ? 'Com o Chef Real' : 'Com um adulto do lado', dis: use('cz_aj'), fn: () => B.ui.act(CZ.ajuda) });
  else {
    items.push({ icon: '🍽️', t: pal ? 'Invadir a cozinha do palácio' : 'Cozinhar para a família ou os amigos', s: use('cz_fam') ? 'Já cozinhou este ano' : a < 18 ? 'O mercado é por conta ' + quemPaga() : pal ? 'O Chef Real vai odiar' : 'Mercado ~' + R$(P(120)) + ' · vínculo ↑', dis: use('cz_fam'), fn: () => B.ui.act(CZ.cookFam) });
    if (a >= 18 && !pal && (G.job || B.inSchool())) items.push({ icon: '🍱', t: 'Fazer marmita', s: use('cz_marm') ? 'Já está tudo no congelador' : 'Para o ano todo · economia pequena', dis: use('cz_marm'), fn: () => B.ui.act(CZ.marmita) });
    if (a >= 14) items.push({ icon: '🎂', t: pal ? 'Bolo para o bazar beneficente' : 'Fazer bolo para vender', s: use('cz_bolo') ? 'Já vendeu este ano' : pal ? 'Para a caridade da Coroa' : a < 18 ? 'Ingredientes por conta ' + quemPaga() : `Ingredientes ${R$(P(60))} · bico pequeno`, dis: use('cz_bolo'), fn: () => B.ui.act(CZ.bolo) });
    const netC = a < 18 || pal ? 0 : P(40), semNet = !use('cz_net') && netC > 0 && B.cash() < netC;
    items.push({ icon: '📱', t: 'Testar uma receita da internet', s: use('cz_net') ? 'Já testou este ano' : semNet ? `Ingredientes ${R$(netC)} · sem saldo agora` : `${netC ? `Ingredientes ${R$(netC)} · ` : ''}Pode dar muito certo. Ou não.`, dis: use('cz_net') || semNet, fn: () => B.ui.act(CZ.net) });
  }
  if (s.rep.length) items.push({ note: esc('Do seu caderno: ' + s.rep.map(k => D[k] ? D[k][0] : '').filter(Boolean).join(', ') + '.') });
  return { title: pal ? 'Cozinha do palácio' : 'Cozinha', top, items };
};

B.addMenu('acts', {
  id: 'cz_menu', order: 37, min: 4, top: true, prison: true,
  item: G => {
    const s = st(G);
    if (G.prison) return { icon: '🍲', t: 'Cozinha da unidade', s: 'As receitas da família ficam na lembrança', go: true, fn: () => B.ui.push(CZ.view) };
    const n = s.rec.length, sub = (n ? (n === 1 ? '1 receita de família' : `${n} receitas de família`) : 'Receitas, marmita e bolo') + ` · culinária ${sk()}`;
    return { icon: '🍳', t: palacio(G) ? 'Cozinha do palácio' : 'Cozinha', s: G.me.age < 12 ? 'Ajudar na cozinha · ' + (n ? (n === 1 ? '1 receita de família' : `${n} receitas de família`) : 'com um adulto') : sub, go: true, fn: () => B.ui.push(CZ.view) };
  }
});

// ======================================================================
// ciclo de vida: nascimento, quem morre e o legado
// ======================================================================
const SHIFT = { mae: 'vo', pai: 'vo', vo: 'bisa', bisa: 'tata', tata: 'ant', ant: 'ant', tio: 'ant', irmao: 'tio' };
const deathLine = (G, r) => {
  const O = own(r), p = r.p || 0, a = G.me.age;
  if (a < 6) return `🕯️ ${The(r)} virou lembrança da família. Um dia, alguém vai tentar fazer igual.`;
  if (p >= 100 && !free(G)) return `🕯️ ${Quem(O)} se foi, e ${dA(r)} ficou com você. Por enquanto, só na memória: cada passo, cada pitada, guardados até você voltar para uma cozinha.`;
  if (p >= 100) return `🕯️ ${Quem(O)} se foi, e ${dA(r)} ficou com você. No primeiro domingo sem ${ele(O)}, você fez do jeitinho ${dele(O)}, e a casa inteira ficou em silêncio.`;
  if (p >= 35) return `🕯️ Com a partida ${deQ(O)}, ${dA(r)} virou lembrança. Ninguém anotou as medidas. Você sabe mais ou menos, e vai ter que acertar o resto de memória.`;
  if (p >= 10 && typeof st(G).dom === 'number' && free(G)) return `🕯️ ${Quem(O)} se foi, e o avental ficou com você. ${cap(dA(r))} ainda não sai igual. Ninguém comenta, e todo mundo repete o prato.`;
  return B.freshPick('cz_luto', [`🕯️ Com a partida ${deQ(O)}, ${dA(r)} ${dele(O)} virou lembrança. A receita foi junto. O cheiro ficou por aqui, em cada um de um jeito.`, `🕯️ Depois que ${quem(O)} se foi, a família tentou fazer ${dA(r)} em todo almoço de domingo. Falta alguma coisa, e todo mundo sabe o que é.`, `🕯️ Ficou para depois pedir a receita, e não teve depois: ${quem(O)} se foi e levou ${dA(r)} junto. No primeiro Natal, a travessa ficou vazia no lugar de sempre.`, `🕯️ Procuraram nas gavetas a receita ${deQ(O)}. Acharam uma lista de mercado, um santinho e nenhuma medida. ${cap(dA(r))} ficou na memória.`]);
};
B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(G);
  for (const r of s.rec) {
    if (r.m || !r.o) continue;
    const n = (G.npcs || []).find(p => p.id === r.o);
    if (!n) { r.o = null; continue; }
    r.ok = REL2K[n.rel] || r.ok; r.on = n.first; r.og = n.g;
    if (n.alive) continue;
    r.m = n.deathYear || G.year;
    B.log(deathLine(G, r), '', { e: 2 });
    if ((r.p || 0) >= 100) {
      B.memory(`Guardou ${the(r)}`, dish(r)[2], n.id);
      if (G.me.age >= 22 && s.dom == null && free(G) && !fora(G) && !palacio(G)) { s.dom = G.year; B.log('Desde então, o almoço de domingo da família é na sua casa. Ninguém precisou combinar.'); }
    }
  }
}, 66);

B.on('newLife', (G, legacy, old) => {
  try {
    G.cz = { v: 1, rec: [], c: {}, rep: [], lost: [] };
    if (legacy && old && old.me) herda(G, old);
    else { roll(G, B.chance(0.5) ? 2 : 1, false); if (G.cz.rec.length === 1 && !G.cz.rec[0].o) roll(G, 1, true); }
    if (!G.cz.rec.length) roll(G, 1, true);
  } catch (e) { console.error('cozinha newLife', e); }
}, 75);

// legado: as receitas passam para quem continua a família; as que ninguém sabia fazer se perdem
const herda = (G, old) => {
  const s = G.cz, oc = old.cz && typeof old.cz === 'object' ? old.cz : {};
  const kidOld = (old.npcs || []).find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
  const kk = (kidOld && kidOld.czk && typeof kidOld.czk === 'object') ? kidOld.czk : {};
  const parentOld = G.npcs.find(p => !p.alive && (p.rel === 'mae' || p.rel === 'pai') && p.first === old.me.first && p.deathAge === old.me.age) || null;
  const out = [], lost = Array.isArray(oc.lost) ? oc.lost.slice(-3) : [], ja = lost.length;
  for (const r0 of Array.isArray(oc.rec) ? oc.rec : []) {
    if (!r0 || !D[r0.d]) continue;
    const r = JSON.parse(JSON.stringify(r0));
    const knew = (r0.p || 0) >= 70;
    if (r.o) {
      const n = G.npcs.find(p => p.id === r.o);
      if (n) { r.ok = REL2K[n.rel] || r.ok; r.on = n.first; r.og = n.g; }
      if (!n) {
        const on = (old.npcs || []).find(p => p.id === r.o);
        r.ok = SHIFT[(on && REL2K[on.rel]) || r.ok] || 'ant';
        if (on) { r.on = on.first; r.og = on.g; }
        r.o = null;
        if (!r.m) r.m = (on && on.deathYear) || old.year;
      }
    } else r.ok = SHIFT[r.ok] || 'ant';
    if (knew) r.via = { n: old.me.first, g: old.me.g, k: old.me.g === 'f' ? 'mae' : 'pai' };
    else if (r.via && r.via.k) r.via = Object.assign({}, r.via, { k: SHIFT[r.via.k] || 'ant' });
    r.p = Math.min(80, Math.max(0, kk[r0.id] || 0)); r.lw = 0; r.gen = (r.gen || 0) + 1;
    const alive = !!(r.o && G.npcs.some(p => p.id === r.o && p.alive));
    if (alive || knew || r.p > 0 || !r0.m) out.push(r);
    else lost.push({ n: title(r), t: the(r), y: r.m || old.year, d: r.d });
  }
  // o prato assinatura de quem morreu vira receita da família
  const sg = sigOf(oc);
  if (sg && sg.n >= 4 && !out.some(r => r.d === sg.k)) {
    out.push({ id: 'cz' + B.uid().slice(0, 6), d: sg.k, o: parentOld ? parentOld.id : null, ok: old.me.g === 'f' ? 'mae' : 'pai', og: old.me.g, on: old.me.first, k: old.country || 'BR', y0: oc.sigY || old.year, m: old.year, p: Math.min(80, kk.sig || 0), gen: 1, nova: 1 });
  }
  // no máximo 3: quem você sabe fazer, quem tem dono vivo e as mais novas ficam
  const score = r => (r.p || 0) + (r.o && G.npcs.some(p => p.id === r.o && p.alive) ? 50 : 0) + (r.nova ? 40 : 0) - (r.gen || 0) * 5;
  out.sort((x, y) => score(y) - score(x));
  const keep = out.slice(0, MAX_REC);
  for (const r of out.slice(MAX_REC)) lost.push({ n: title(r), t: the(r), y: old.year, cx: 1, d: r.d });
  keep.forEach(r => { delete r.nova; });
  s.rec = keep.slice();
  s.lost = lost.slice(-4);
  let nova = null;
  if (keep.length < 2) { const n0 = s.rec.length; roll(G, 1, true, lost.map(x => x.d)); if (s.rec.length > n0) nova = s.rec[s.rec.length - 1]; }
  if (keep.length) {
    const sab = keep.filter(r => r.p > 0), fez = keep.filter(r => r.via && r.via.n === old.me.first);
    const pai = old.me.g === 'f' ? 'Sua mãe' : 'Seu pai';
    const tFez = fez.length ? ` ${pai}, ${old.me.first}, fazia ${joinE(fez.map(dA))} de olhos fechados.` : '';
    const tSab = sab.length ? ` ${sab.length === 1 ? `${cap(dA(sab[0]))} você já sabe mais ou menos: aprendeu em casa.` : 'Algumas você já sabe mais ou menos: aprendeu em casa.'}` : '';
    B.log(`🍲 Receitas de família que chegaram até você: ${joinE(keep.map(the))}.${tFez}${tSab}`);
    const nv = keep.find(r => r.o && parentOld && r.o === parentOld.id);
    if (nv) B.log(`${The(nv)} entrou para o caderno da família. Era o prato que ${old.me.g === 'f' ? 'ela' : 'ele'} mais fazia.`);
  }
  if (nova) { const aNova = (dish(nova)[1] === 'a' ? 'a ' : 'o ') + dish(nova)[0]; B.log(keep.length ? `🍲 E tem ${aNova}, que ${quem(own(nova))} faz até hoje.` : `🍲 Receita de família, por enquanto: ${aNova}, que ${quem(own(nova))} faz até hoje.`); }
  const tt = x => x.t || x.n;
  const perd = lost.slice(ja).filter(x => !x.cx), corte = lost.slice(ja).filter(x => x.cx);
  if (perd.length) B.log(`🕯️ ${perd.length === 1 ? `${cap(tt(perd[0]))} se perdeu: ${/da família$/.test(tt(perd[0])) ? 'ninguém mais sabe fazer' : 'ninguém da família sabe mais fazer'}.` : `${cap(joinE(perd.map(tt)))} se perderam: ninguém da família sabe mais fazer.`}`);
  if (corte.length) B.log(corte.length === 1
    ? `🕯️ ${cap(tt(corte[0]))} ficou pelo caminho: no caderno da família só cabem três receitas, e essa ficou só na lembrança de quem provou.`
    : `🕯️ ${cap(joinE(corte.map(tt)))} ficaram pelo caminho: no caderno da família só cabem três receitas, e essas ficaram só na lembrança de quem provou.`);
};

// ======================================================================
// ganchos com outros pacotes (em tempo de execução, sem mexer nos arquivos deles)
// kids.js: "Receita de família" (k_avo_receita) ensinava sempre um bolo de fubá; se essa avó é dona de uma receita da família, é ela que ensina
// ======================================================================
const wrapKid = () => {
  const e = B.EVENTS.find(x => x.id === 'k_avo_receita');
  if (!e || e._cz || typeof e.fx !== 'function') return;
  const f0 = e.fx;
  e.fx = function (G, c) {
    const r0 = f0.apply(this, arguments);
    try {
      const p = c && c.p, s = G && G.cz;
      if (!p || !s || !Array.isArray(s.rec)) return r0;
      const segredo = O => fresh('cz_segredo', ['O segredo é fogo baixo e paciência, coisas que você ainda não tem.', 'O segredo é não abrir a panela antes da hora. Você abriu duas vezes.', 'O segredo, segundo ' + ele(O) + ', é "o olho". Você ainda não tem o olho.']);
      const r = s.rec.find(x => x.o === p.id && (x.p || 0) < 100);
      if (r) {
        r.p = Math.min(90, (r.p || 0) + B.rand(15, 25)); r.lw = 1;
        return { t: `${Quem(own(r))} te chamou para a cozinha e ensinou, passo a passo, ${dA(r)} ${dele(own(r))}. ${segredo(own(r))}`, c: 'good' };
      }
      // a receita dela você já sabe: a tarde na cozinha vira conversa
      const r1 = s.rec.find(x => x.o === p.id);
      if (r1) {
        const O = own(r1);
        return { t: `${Quem(O)} te chamou para fazer ${dA(r1)} junto. Você já sabe de cor, e ${ele(O)} sabe que você sabe, mas fingiu que precisava de ajuda. Vocês passaram a tarde conversando, e a panela quase passou do ponto.`, c: 'good' };
      }
      // quem ensina ainda não tinha receita no caderno da família: passa a ter
      const used = new Set(s.rec.map(x => x.d));
      const dk = !used.has('bolo_fuba') && !G.royal && G.country === 'BR' ? 'bolo_fuba' : pickDish(G, used, s.rec.length);
      if (!dk || !D[dk]) return r0;
      if (s.rec.length < MAX_REC) {
        const nr = { id: 'cz' + B.uid().slice(0, 6), d: dk, o: p.id, ok: 'vo', og: p.g, on: p.first, k: G.country || 'BR', p: B.rand(15, 25), lw: 1, y0: G.year - Math.max(1, (p.age || 60) - B.rand(20, 32)) };
        s.rec.push(nr);
        const O = own(nr);
        return { t: `${Quem(O)} te chamou para a cozinha e ensinou ${dA(nr)} ${dele(O)}, uma receita que nunca tinha ido para o papel. ${segredo(O)} Agora é receita de família, e está na sua Cozinha.`, c: 'good' };
      }
      // caderno da família cheio: vai para o seu caderno
      if (!s.rep.includes(dk)) { s.rep.push(dk); if (s.rep.length > 6) s.rep.shift(); }
      const Q = cap(rotulo(p)), d = D[dk];
      return { t: `${Q} te ensinou o jeito ${gp(p, 'dele', 'dela')} de fazer ${d[1]} ${d[0]}. ${fresh('cz_avo_cad', ['Você anotou no seu caderno de receitas, com as medidas "a olho" e tudo.', 'Foi direto para o seu caderno de receitas, numa página com mancha de gordura de verdade.', 'Você anotou tudo no seu caderno, inclusive o "até ficar bonito", que é a parte mais difícil.'])}`, c: 'good' };
    } catch (er) { console.error('cozinha k_avo_receita', er); }
    return r0;
  };
  e._cz = true;
};
wrapKid();
// phases.js: "almoço de domingo na casa da sua mãe" não combina com o almoço de domingo que já é na sua casa
{
  const e = B.EVENTS.find(x => x.id === 'ph_26_domingo');
  if (e && !e._cz) { const c0 = e.cond; e._cz = true; e.cond = G => !(G.cz && typeof G.cz.dom === 'number') && (!c0 || c0(G)); }
}

// ======================================================================
// eventos: quase todos automáticos e raros (só diário); um único popup na vida (o avental da família)
// tema 'cz': no máximo um automático deste pacote por ano
// ======================================================================
const CAP = (o = {}) => Object.assign({ tema: 'cz', tcd: 1 }, o);
const vivoAqui = (G, r) => { const O = own(r); return O.alive && !O.away && !fora(G); };

// a criança aprende com quem faz a receita (sem precisar abrir a tela)
B.ev(B.evCap({ id: 'cz_ajuda', min: 5, max: 11, p: 0.14,
  cond: G => free(G) && st(G).rec.some(r => vivoAqui(G, r) && (r.p || 0) < 50),
  setup: G => { const r = B.pick(st(G).rec.filter(x => vivoAqui(G, x) && (x.p || 0) < 50)); return r ? { rid: r.id } : null; },
  icon: '🧑‍🍳', title: 'Ajudante de cozinha',
  fx: (G, c) => {
    const r = recById(G, c.rid); if (!r) return null;
    const O = own(r), d = dish(r);
    r.p = Math.min(50, (r.p || 0) + B.rand(10, 15)); r.lw = 1; B.skill('culinaria', B.rand(1, 3)); if (O.n) B.bond(O.n, 3);
    if (G.royal) return `Você passou a tarde na cozinha do palácio com ${quem(O)}, aprendendo ${dA(r)}. O Chef Real ficou de longe, ofendido, mas anotando.`;
    return fresh('cz_ajuda', [
      `Você passou a tarde na cozinha ${deQ(O)}: ${task(r)}. ${Quem(O)} disse que ${dA(r)} ficou melhor com a sua ajuda. Mentira boa.`,
      `${Quem(O)} te colocou num banquinho na frente do fogão para aprender ${dA(r)}. Você não alcançava direito, mas prestou atenção em tudo.`,
      `Você ajudou ${quem(O)} a fazer ${dA(r)}: ${task(r)}. O cheiro daquela tarde vai ficar com você por muito tempo.`
    ]);
  } }, CAP({ cd: 3, max: 2 })));

// você ensina a receita (ou o seu prato assinatura) para um filho ou neto: no legado, ele começa sabendo
B.ev(B.evCap({ id: 'cz_ensina', min: 30, max: 95, p: 0.06,
  cond: G => { const s = st(G); return free(G) && B.npcs(['filho', 'neto']).some(x => !x.away && x.age >= 9 && x.age <= 17) && (s.rec.some(r => (r.p || 0) >= 70) || !!sigOf(s)); },
  setup: G => {
    const s = st(G), k = B.pick(B.npcs(['filho', 'neto']).filter(x => !x.away && x.age >= 9 && x.age <= 17));
    if (!k) return null;
    const rs = s.rec.filter(r => (r.p || 0) >= 70), sg = sigOf(s);
    if (rs.length && (!sg || B.chance(0.7))) return { k, rid: B.pick(rs).id };
    return sg ? { k, sig: sg.k } : null;
  },
  icon: '👩‍🍳', title: 'Passando a receita adiante',
  fx: (G, c) => {
    const k = c.k; if (!k || !k.alive) return null;
    const r = c.rid ? recById(G, c.rid) : null;
    const nome = r ? the(r) : D[c.sig] ? `${D[c.sig][1]} ${D[c.sig][0]}, o seu prato assinatura` : null;
    if (!nome) return null;
    ensina(k, r ? r.id : 'sig', B.rand(30, 50)); B.bond(k, 4); B.stat('hap', 2);
    const K = rotulo(k);
    return fresh('cz_ensina', [
      `Você ensinou ${nome} para ${K}. ${cap(gp(k, 'ele', 'ela'))} errou o ponto exatamente como você errou na primeira vez. A receita está em boas mãos (meio desajeitadas).`,
      `${cap(K)} passou a tarde com você na cozinha aprendendo ${nome}. Anotou tudo, inclusive as medidas "a olho".`,
      `Você mostrou para ${K} o segredo ${r ? de(r) : 'do seu prato'}: ${B.pick(['fogo baixo e paciência', 'não abrir a panela antes da hora', 'uma pitada a mais do que a receita manda', 'mexer sempre para o mesmo lado'])}. ${cap(gp(k, 'ele', 'ela'))} jurou guardar segredo. Contou para todo mundo no dia seguinte.`
    ]);
  } }, CAP({ cd: 5, max: 3 })));

// o avental da família: quem faz o almoço de domingo se aposenta da panela (o único popup deste pacote)
B.ev({ id: 'cz_domingo', min: 25, max: 85, p: 0.12,
  cond: G => { const s = st(G); return free(G) && !fora(G) && !palacio(G) && s.dom == null && s.rod == null && s.rec.some(r => { const O = own(r); return O.alive && !O.away && O.n.age >= 75 && ((r.p || 0) >= 20 || !!r.lw || sk() >= 15); }); },
  setup: G => { const r = B.pick(st(G).rec.filter(x => { const O = own(x); return O.alive && !O.away && O.n.age >= 75 && ((x.p || 0) >= 20 || !!x.lw || sk() >= 15); })); return r ? { o: own(r).n, rid: r.id } : null; },
  icon: '🍲', title: 'O avental da família',
  text: (G, c) => { const r = recById(G, c.rid), O = r ? own(r) : null; return r ? `No fim do almoço de domingo, ${quem(O)} bateu o garfo no copo e anunciou: "Tô com ${O.n.age} anos. Daqui pra frente, quem faz ${dA(r)} e o almoço de domingo é ${B.g('ele', 'ela')} ali." E apontou para você. A mesa inteira se virou. Até o primo que só aparece para comer parou de mastigar.` : 'O almoço de domingo mudou de dono.'; },
  choices: [
    { t: 'Assumir o almoço de domingo', fx: (G, c) => {
      const s = st(G), r = recById(G, c.rid); if (!r) return 'A família seguiu do jeito que estava.';
      const O = own(r); s.dom = G.year;
      r.p = Math.min(100, (r.p || 0) + 10); B.bond(O.n, 8); B.stat('hap', 5); B.skill('culinaria', 2);
      B.npcs(['mae', 'pai', 'irmao', 'avo', 'filho', 'conjuge']).filter(p => !p.away).forEach(p => B.bond(p, 2));
      B.memory('Assumiu o almoço de domingo da família', '🍲', O.n.id);
      const ok = (r.p || 0) >= 70;
      return { t: `${Quem(O)} passou o avental (e a panela de pressão) com a solenidade de uma posse. No primeiro domingo, você fez ${dA(r)}, e ${ele(O)} provou em silêncio. Depois disse: "${ok ? 'Tá igualzinho.' : 'Tá bom. Ano que vem fica ótimo.'}" Foi a coisa mais bonita que você já ouviu.`, c: 'good' };
    } },
    { t: 'Propor um rodízio entre os parentes', fx: (G, c) => {
      const s = st(G), r = recById(G, c.rid), O = r ? own(r) : null; s.rod = G.year; B.stat('hap', 1);
      return `Montaram uma escala no grupo da família. Na terceira semana, ninguém lembrava de quem era a vez, e todo mundo foi almoçar na casa ${O ? deQ(O) : 'de sempre'}. ${O ? cap(ele(O)) + ' fingiu' : 'Fingiram'} que reclamou.`;
    } },
    { t: 'Sugerir um delivery, só para variar', fx: (G, c) => {
      const s = st(G), r = recById(G, c.rid), O = r ? own(r) : null; s.rod = G.year;
      if (O && O.n) B.bond(O.n, -6); B.stat('hap', -1);
      return { t: `Silêncio na mesa. ${O ? Quem(O) : 'A dona da panela'} pousou o garfo devagar. O almoço de domingo continua na casa ${O ? dele(O) : 'de sempre'}, e você ficou encarregad${B.o()} da louça até segunda ordem.`, c: 'bad' };
    } }
  ]
});

// anfitri@ do almoço de domingo
B.ev(B.evCap({ id: 'cz_dom_eco', min: 22, max: 100, p: 0.06,
  cond: G => free(G) && typeof st(G).dom === 'number' && G.year - st(G).dom >= 1,
  icon: '🍲', title: 'Almoço de domingo',
  fx: G => {
    const s = st(G), lem = s.rec.find(r => r.m && (r.p || 0) >= 70), sab = s.rec.find(r => (r.p || 0) >= 70);
    const L = [
      `Almoço de domingo na sua casa: ${B.rand(8, 12)} pessoas confirmaram e ${B.rand(15, 19)} apareceram. Você multiplicou ${sab ? dA(sab) : 'a comida'} como quem multiplica pão.`,
      `Ser ${B.g('o anfitrião', 'a anfitriã')} do almoço de domingo é isso: cozinhar a manhã inteira, comer em cinco minutos e lavar louça até escurecer.`,
      'Um primo chegou atrasado, de mão abanando, e ainda pediu marmita para levar. Levou a travessa junto.',
      'A família agora marca o almoço de domingo no grupo esperando a sua confirmação. Se você não confirma, ninguém sabe se o domingo existe.'
    ];
    if (lem) L.push(`No almoço de domingo, alguém disse que ${dA(lem)} estava ${adj(lem, 'igualzinh')} ${oDele(lem).replace(/^a /, 'à ').replace(/^o /, 'ao ')}. Você fingiu que não ouviu e foi chorar um pouquinho no tanque.`);
    return fresh('cz_dom', L);
  } }, CAP({ cd: 5, max: 3 })));

// delivery demais: quem nunca cozinha e lembra da comida de casa
B.ev(B.evCap({ id: 'cz_delivery', min: 25, max: 80, p: 0.035,
  cond: G => { const s = st(G); const n = Object.values(s.c).reduce((t, x) => t + x, 0); return free(G) && !palacio(G) && sk() < 20 && n < 2 && s.rec.length > 0; },
  icon: '🛵', title: 'Comida de casa pelo app',
  fx: G => {
    const r = B.pick(st(G).rec), d = dish(r);
    return fresh('cz_deliv', [
      `Você pediu "${d[0]} ${adj(r, 'caseir')}" no app. Chegou num pote com a tampa de outro pote e gosto de nada. Nem de longe ${the(r)}.`,
      `Você procurou "${d[0]} igual de vó" no app de delivery. Apareceram catorze restaurantes. Nenhum tinha vó.`,
      `Num domingo, bateu vontade ${de(r)}. Você abriu a geladeira, fechou, abriu o app. O ciclo da vida moderna.`,
      own(r).alive && !own(r).away ? `O app de comida te deu o selo de cliente fiel. ${Quem(own(r))} ficou sabendo e apareceu com uma panela ${soDe(r)} e um sermão.` : `O app de comida te deu o selo de cliente fiel. Se ${quem(own(r))} soubesse, ia aparecer com uma panela ${soDe(r)} e um sermão.`
    ]);
  } }, CAP({ cd: 8, max: 2 })));

// a fase fitness chega na receita de família
B.ev(B.evCap({ id: 'cz_fit', min: 18, max: 60, p: 0.03,
  cond: G => free(G) && sk() >= 15 && st(G).rec.some(r => ['bolo', 'doce', 'massa', 'feijao', 'carne', 'frito'].includes(dish(r)[3])),
  setup: G => { const r = B.pick(st(G).rec.filter(x => ['bolo', 'doce', 'massa', 'feijao', 'carne', 'frito'].includes(dish(x)[3]))); return r ? { rid: r.id } : null; },
  icon: '🥦', title: 'Versão fit',
  fx: (G, c) => {
    const r = recById(G, c.rid); if (!r) return null;
    const O = own(r);
    const reac = O.k === 'ant' ? 'Se os antigos da família vissem, tirariam a receita do caderno.' : O.alive && !O.away ? `${Quem(O)} provou e pediu para tirarem o nome ${dele(O)} da receita.` : `Se ${quem(O)} visse, pediria para tirarem o nome ${dele(O)} da receita.`;
    return fresh('cz_fit', [
      `A fase fitness chegou na cozinha: você fez a versão fit ${de(r)}, ${doceK(r.d) ? 'sem açúcar, sem manteiga' : 'sem sal, sem gordura'} e, segundo a família, sem alma. ${reac}`,
      `Você pesou ${dA(r)} numa balança de cozinha e calculou as calorias. Depois de ver o número, comeu dois ${doceK(r.d) ? 'pedaços' : 'pratos'} para não desperdiçar a conta.`,
      `Você tentou fazer ${the(r)} "na air fryer, mais saudável". ${reac}`
    ]);
  } }, CAP({ max: 1 })));

// o espeto passa de mão: churrasqueir@ oficial da família
B.ev(B.evCap({ id: 'cz_espeto', min: 25, max: 70, p: 0.05,
  cond: G => { const s = st(G); if (!free(G) || fora(G) || palacio(G) || s.chur || G.flags.a_mestre_churrasco) return false; const ch = s.rec.find(r => dish(r)[3] === 'churras' && vivoAqui(G, r) && own(r).n.age >= 65); return ch ? (ch.p || 0) >= 40 || sk() >= 30 : sk() >= 25 && B.npcs(['pai', 'avo']).some(p => p.g === 'm' && !p.away && p.age >= 68); },
  setup: G => {
    const s = st(G), ch = s.rec.find(r => dish(r)[3] === 'churras' && vivoAqui(G, r) && own(r).n.age >= 65);
    const p = ch ? own(ch).n : B.pick(B.npcs(['pai', 'avo']).filter(x => x.g === 'm' && !x.away && x.age >= 68));
    return p ? { p, rid: ch ? ch.id : null } : null;
  },
  icon: '🍖', title: 'O espeto da família',
  fx: (G, c) => {
    const s = st(G), p = c.p; if (!p || !p.alive) return null;
    s.chur = G.year; B.bond(p, 4); B.stat('hap', 4); B.skill('culinaria', 2);
    if (c.rid) { const r = recById(G, c.rid); if (r) { r.p = Math.min(100, (r.p || 0) + 15); count(G, r.d); } }
    B.memory(`Virou ${B.g('o churrasqueiro oficial', 'a churrasqueira oficial')} da família`, '🍖', p.id);
    const Q = rotulo(p);
    return fresh('cz_espeto', [
      `No churrasco de domingo, ${Q} entregou o espeto e a faca para você, sem discurso. Os tios bateram palma. Agora você é ${B.g('o churrasqueiro oficial', 'a churrasqueira oficial')} da família.`,
      `${cap(Q)}, ${gp(p, 'churrasqueiro oficial', 'churrasqueira oficial')} da família há décadas, sentou na cadeira de praia pela primeira vez num churrasco e disse: "Agora é com você." A cadeira rangeu de emoção.`
    ]);
  } }, CAP({ max: 1 })));

// lá fora: saudade da comida de casa, com a receita adaptada ao mercado local
B.ev(B.evCap({ id: 'cz_fora', min: 16, max: 100, p: 0.06,
  cond: G => free(G) && st(G).rec.some(r => longe(G, r) && !own(r).away) && !palacio(G),
  setup: G => { const r = B.pick(st(G).rec.filter(x => longe(G, x) && !own(x).away)); return r ? { rid: r.id } : null; },
  icon: '🧳', title: 'Saudade no tempero',
  fx: (G, c) => {
    const r = recById(G, c.rid); if (!r) return null;
    const O = own(r);
    const L = [
      `Saudade ${de(r)}. Você tentou fazer ${B.emCid(G.city)}, ${adapt(G, r)}. ${B.pick(['Ficou diferente, mas o cheiro era de casa.', 'Não era igual. Era o que dava. E deu.', 'Os vizinhos adoraram; você chorou um pouquinho no tempero.'])}`,
      `Você passou vinte minutos explicando ${the(r)} para ${G.job ? 'um colega' : 'um vizinho'} ${B.deCid(G.city)}. No fim, a pessoa achou que era o nome de uma dança.`
    ];
    if (O.alive && !O.away) L.push(`${Quem(O)} tentou te ensinar ${dA(r)} por videochamada, com a câmera apontada para o teto o tempo todo. Deu para ouvir o barulho da panela, e foi o suficiente para matar um pouco a saudade.`);
    return fresh('cz_fora', L);
  } }, CAP({ cd: 4, max: 3 })));

// preso: a cozinha da unidade, só texto
B.ev(B.evCap({ id: 'cz_prisao', min: 16, max: 100, p: 0.05, prison: true,
  cond: G => !!G.prison && st(G).rec.length > 0,
  setup: G => { const r = B.pick(st(G).rec); return r ? { rid: r.id } : null; },
  icon: '🍲', title: 'Cozinha da unidade',
  fx: (G, c) => {
    const r = recById(G, c.rid); if (!r) return null;
    return fresh('cz_pris', [
      `Na fila do bandejão, você fechou os olhos e tentou lembrar do cheiro ${de(r)}. Quase deu certo, até chegar a sua vez.`,
      `${B.g('Um colega de cela passou a noite contando da comida da avó dele', 'Uma colega de cela passou a noite contando da comida da avó dela')}. Você contou ${the(r)}. Ninguém dormiu, de fome.`,
      `Quinta-feira é dia de feijão na unidade. Não chega aos pés ${de(r)}, mas você come pensando ${dish(r)[1] === 'a' ? 'nela' : 'nele'}.`
    ]);
  } }, CAP({ cd: 4, max: 2 })));

// realeza: o Chef do palácio e a receita da avó rainha
B.ev(B.evCap({ id: 'cz_palacio', min: 6, max: 100, p: 0.05,
  cond: G => free(G) && !!G.royal && palacio(G) && st(G).rec.length > 0,
  setup: G => { const r = B.pick(st(G).rec); return r ? { rid: r.id } : null; },
  icon: '👑', title: 'Cozinha do palácio',
  fx: (G, c) => {
    const r = recById(G, c.rid); if (!r) return null;
    const O = own(r);
    const L = [
      `Na cozinha do palácio, a receita ${de(r)} fica guardada num cofre. Você sabe a senha. O Chef Real, não.`,
      `Banquete oficial: catorze pratos com nome difícil e garfo para cada um. Você só queria ${the(r)}.`
    ];
    if (O.alive && !O.away) L.push(`O Chef Real tentou reproduzir ${the(r)}. ${Quem(O)} provou, pousou o talher de prata e disse só: "Quase." O Chef está em crise desde então.`);
    else L.push(`O Chef Real tentou reproduzir ${the(r)} para uma data comemorativa. A família inteira provou e ficou em silêncio. Não era ${oDele(r)}.`);
    return fresh('cz_pal', L);
  } }, CAP({ cd: 5, max: 3 })));

// memória: o cheiro de uma receita que virou lembrança (só de quem você conheceu em vida)
const conheceu = (G, r) => !!r.m && own(r).k !== 'ant' && G.year - r.m >= 1 && r.m - (G.birthYear || 0) >= 4 && (!!r.lw || (r.p || 0) > 0);
B.ev(B.evCap({ id: 'cz_cheiro', min: 12, max: 100, p: 0.03,
  cond: G => free(G) && st(G).rec.some(r => conheceu(G, r)),
  setup: G => { const r = B.pick(st(G).rec.filter(x => conheceu(G, x))); return r ? { rid: r.id } : null; },
  icon: '🕯️', title: 'Cheiro de antigamente',
  fx: (G, c) => {
    const r = recById(G, c.rid); if (!r) return null;
    const O = own(r);
    return fresh('cz_cheiro', [
      `Você passou na frente de uma casa e sentiu cheiro de ${dish(r)[0]} saindo da janela. Por um segundo, estava de novo na cozinha ${deQ(O)}.`,
      palacio(G) ? `Na despensa do palácio, você reconheceu o pote de tempero que ${quem(O)} usava. Tem coisa que nem o protocolo apaga.` : `No mercado, sua mão pegou o mesmo tempero que ${quem(O)} usava, sem você pensar. Tem coisa que a mão lembra sozinha.`,
      `Você sonhou com ${quem(O)} na cozinha, fazendo ${dA(r)}. Acordou com fome e com saudade, nessa ordem.`
    ]);
  } }, CAP({ cd: 8, max: 2 })));

})();
