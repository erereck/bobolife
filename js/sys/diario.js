/* BoboLife — o diário do ano: orçamento de linhas, memória entre vidas e hierarquia
   CARREGAR POR ÚLTIMO entre os pacotes de js/sys (embrulha B.fireEvent, B.killNpc, B.disease, B.log e B.ageUp).

   Como funciona o modo enxuto (padrão):
   · "cor" (enchimento) é só o que está na lista COR abaixo ou o que um pacote manda por B.cor(...). Todo o resto é notícia
     ou essencial e NUNCA é cortado aqui: pacote novo não precisa fazer nada para aparecer.
   · A cor não sai na hora: vira candidata e espera o fim do ano. Aí, se o ano ainda tem espaço, sai 1 ou 2; o resto nem
     chega a acontecer (não gasta a frase, não marca o evento e não mexe em atributo sem explicação).
   · Um evento automático pode dizer o que é: B.ev({ ..., cor: 3 }) (1 = genérico, 2 = da fase da vida, 3 = fala da sua
     história) ou cor: false.
   Ajustes → Diário: completo devolve o volume antigo.

   Estado: G.di = { id, u, f } (u: marcas de 4 letras do que já saiu nesta vida, com teto; f: linhas que esperam o ano seguinte, até 4).
   Entre vidas: B.meta.di = { v: [[id, u], ...] }, da mais recente para a mais antiga. Some sem problema ao apagar os dados. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on) return;
const D = B.diario = B.sys.diario = {};

D.enxuto = () => !(B.meta && B.meta.settings && B.meta.settings.diario === 'completo');

// ======================================================================
// O QUE É COR
// Prefixo (ou id) → peso. Vale o prefixo mais longo. Lista feita lendo os eventos e o efeito de cada um:
// entra aqui só o que não deixa rastro (no máximo um tico de humor, que vai junto com a frase).
// ======================================================================
const COR = {};
[
  [1, 'rz_ hol_ fl_ x_ a_ cr_alarme cr_varal cd_clima cd_comida cd_festa'],
  [2, 'w_idoso_tecnologia w_neto_visita ph_ cd_ es_ sc_ wk_ md_ ol_ ya_ tn_ k_ ep_ sd_ tc_a_ sn_fofoca sn_futebol sn_bolo ci_ hm_nb_ fl_familia fl_par fl_kid fl_neto fl_pet'],
  [3, 'ph_job_10anos ph_eco_ am_churras am_secreto am_niver am_zap am_saudade am_video es_eco_ hl_ cz_ pt_ rl_auto_ cu_rotina cu_chave tr_ as_ if_des_volta if_pel_velho ml_ ry_ tb_ hb_ ag_ lv_diario vd_apelido_volta vd_piada_volta vd_serie_volta vd_louca vd_controle vd_viagem_lembra vd_viuvo hol_maes_ hol_finados hol_avos_voce hol_pais_sou_pai'],
  [4, 'ph_luto_']
].forEach(([w, s]) => s.split(' ').forEach(k => { COR[k] = w; }));
// moram numa família da lista acima, mas contam alguma coisa: dinheiro, doença, nascimento, prêmio, marco
('rz_a_mecanico a_meteorito a_viralizou a_multa a_neto_nasce a_centenario a_catarata md_conserto md_teen_pix md_filho_emprestimo md_fiador_ok '
  + 'ol_consignado_2 ol_herdeiros_2 ol_bisneto ol_supercentenario ol_ultimo_turma wk_seguro_desemprego wk_tempo_casa wk_funcionario_mes wk_reajuste '
  + 'k_carteira tn_bobobank tc_a_troca hl_achado cz_espeto cz_ensina hm_nb_devolve pt_capivara_volta if_pel_velho if_des_volta ph_eco_pulseira '
  + 'ya_planta_2 ya_dia_10 ya_terapia_2 ya_reserva sc_ultimo_dia k_catapora k_primeira_palavra k_primeiro_passo k_festa_1ano k_puberdade es_padrinho es_preceptor cd_adapta cd_volta '
  + 'tr_volta_chegada tr_sonho_idioma tr_lua_de_mel tr_upgrade').split(' ').forEach(k => { COR[k] = 0; });
const PREFS = Object.keys(COR).sort((a, b) => b.length - a.length);
const pesoDe = id => { const k = PREFS.find(p => id.startsWith(p)); return k ? COR[k] : 0; };
const peso = e => {
  if (e._di == null) e._di = e.choices || e.chain ? 0 : e.cor != null ? (+e.cor || 0) : pesoDe(String(e.id || ''));
  return e._di;
};
D.ehCor = e => peso(e) > 0;
// assuntos que rendem no máximo uma linha de cor por ano
const TEMAS = [[/elei|censo|carro_som/, 'eleicao'], [/copa|futebol|tc_a_/, 'futebol'], [/gripe|resfr|leve/, 'gripe'], [/^cd_/, 'cidade'], [/^am_/, 'turma'], [/^(vd_|fl_par)/, 'par'], [/natal|panetone/, 'natal'], [/^(pt_|fl_pet|x_pet)/, 'pet']];
const temaDe = id => { const t = TEMAS.find(x => x[0].test(id)); return t ? t[1] : id; };

// ======================================================================
// MEMÓRIA ENTRE VIDAS (marca de 4 letras por frase ou evento)
// ======================================================================
const VIDAS = 3, TETO = 260;
const marca = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return ('000' + (h % 1679616).toString(36)).slice(-4); };
// a frase sem nome, número e cidade: "Seu avô Ravi te deu R$ 90" e "Seu avô Ivo te deu R$ 20" são a mesma
const norma = t => String(t).slice(0, 110).replace(/\d[\d.,]*/g, '#').replace(/\p{Lu}[\p{L}]+/gu, 'N');
const est = G => {
  if (!G.di || typeof G.di !== 'object') G.di = {};
  if (!G.di.id) G.di.id = marca(String(Math.random()) + (G.me ? G.me.first : '')) + marca(String(Date.now()));
  if (typeof G.di.u !== 'string') G.di.u = '';
  return G.di;
};
const metaV = () => { const m = B.meta && B.meta.di; return m && Array.isArray(m.v) ? m.v.filter(x => Array.isArray(x) && typeof x[1] === 'string') : []; };
const fatia = u => { const s = new Set(); for (let i = 0; i + 4 <= u.length; i += 4) s.add(u.substr(i, 4)); return s; };
let mem = null;
const memo = () => {
  const G = B.G, d = est(G);
  if (!mem || mem.id !== d.id || mem.meta !== (B.meta && B.meta.di)) mem = { id: d.id, meta: B.meta && B.meta.di, eu: fatia(d.u), ant: metaV().filter(x => x[0] !== d.id).slice(0, VIDAS).map(x => fatia(x[1])) };
  return mem;
};
// 0 = nunca visto · 1 = três vidas atrás · 2 · 3 = na vida passada · 4 = nesta vida
const visto = k => { const m = memo(), h = marca(k); if (m.eu.has(h)) return 4; const i = m.ant.findIndex(s => s.has(h)); return i < 0 ? 0 : VIDAS - i; };
const anota = k => {
  const m = memo(), h = marca(k); if (m.eu.has(h)) return;
  const d = est(B.G); m.eu.add(h); d.u += h;
  if (d.u.length > TETO * 4) { d.u = d.u.slice(-TETO * 4); m.eu = fatia(d.u); }
};
// leva a memória desta vida para fora do save (de tempos em tempos e na morte)
const guardaMeta = () => {
  const G = B.G; if (!G || !B.meta) return;
  const d = est(G); if (!d.u) return;
  B.meta.di = { v: [[d.id, d.u]].concat(metaV().filter(x => x[0] !== d.id)).slice(0, VIDAS + 1) };
  if (mem) mem.meta = B.meta.di;
  if (B.saveMeta) B.saveMeta();
};
// entre vários índices/ids que servem, o menos visto nas últimas vidas (usado por B.freshPick, flavor.js e time.js)
B.fresco = (k, ids) => {
  if (!B.G || !ids.length) return B.pick(ids);
  let best = 9, out = [];
  for (const i of ids) { const v = visto(k + ':' + i); if (v < best) { best = v; out = [i]; } else if (v === best) out.push(i); }
  const r = out[Math.floor(Math.random() * out.length)];
  anota(k + ':' + r);
  return r;
};
// dentro de um evento automático, B.pick entre frases prontas também prefere a que faz mais tempo que não sai
const NOVO = [1, 0.6, 0.35, 0.15, 0.08];
let frases = 0;
const pick0 = B.pick;
B.pick = a => {
  if (!frases || !B.G || !Array.isArray(a) || a.length < 2 || a.length > 24 || !a.every(x => typeof x === 'string' && x.length > 30)) return pick0(a);
  let best = 9, out = [];
  for (const t of a) { const v = visto('t:' + norma(t)); if (v < best) { best = v; out = [t]; } else if (v === best) out.push(t); }
  const r = out[Math.floor(Math.random() * out.length)];
  anota('t:' + norma(r));
  return r;
};

// ======================================================================
// O ANO EM ANDAMENTO
// ======================================================================
let Y = null;
D.noAno = () => !!Y;
const bloco = G => { const b = G.log[G.log.length - 1]; return b && b.age === G.me.age ? b : null; };
const linhas = G => { const b = bloco(G); return b ? b.items.length : 0; };
// linhas de peso: as que já saíram e os popups do ano (cada um vira uma linha quando você responde)
const pesadas = G => linhas(G) + ((G.yr && G.yr.npop) || 0);
const abre = G => { Y = { G, c: [], roda: false }; };
const adia = c => { if (Y.c.length < 40 && !Y.c.some(x => x.k === c.k)) Y.c.push(c); };
const valendo = () => !!Y && !Y.roda && Y.G === B.G && !B.G.dead && D.enxuto();

// linha de cor de um sistema: { k: assunto, p: peso, fn: G => texto | { t, c } | nada (se ela mesma escreveu) }
const cor0 = B.cor;
B.cor = d => {
  // fora da virada do ano (conversa, passeio): num ano que já encheu, o enchimento fica só na tela onde aconteceu
  if (!valendo()) return !Y && B.G && D.enxuto() && linhas(B.G) >= TETO_ANO ? true : cor0(d);
  adia({ k: 'l:' + d.k, tema: temaDe(d.k), p: d.p || 1, fn: d.fn });
  return true;
};
const fire0 = B.fireEvent;
let escopo = 0, nEsc = 0;
const ESC = new WeakMap();
B.fireEvent = function (e, force) {
  if (e && valendo() && D.ehCor(e)) { D.guarda(e); return true; }
  const auto = e && !e.choices, x0 = escopo, d0 = dicaEv;
  if (!escopo) escopo = ++nEsc;
  if (auto) { frases++; dicaEv = e.dica || null; }
  try { return fire0.apply(this, arguments); } finally { escopo = x0; dicaEv = d0; if (auto) frases--; }
};

// ---------- sorteio de eventos (chamado por js/game.js) ----------
D.guarda = e => adia({ k: 'e:' + e.id, tema: temaDe(e.id), p: peso(e), e });
// popups primeiro (contam no peso do ano); depois as notícias, com as menos vistas nas últimas vidas na frente
D.ordena = L => {
  const nota = e => Math.pow(Math.random(), 1 / NOVO[visto('e:' + e.id)]) + ((e.p ?? 0.05) >= 0.5 ? 1 : 0);
  const chain = L.filter(e => e.chain).slice(0, 1), r = L.filter(e => e !== chain[0]);
  const au = r.filter(e => !e.choices).map(e => [D.ehCor(e) ? 0 : nota(e), e]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  return chain.concat(r.filter(e => e.choices), au);
};
// quantas notícias automáticas cabem ainda (as quase certas, p ≥ 0,5, são marcos: valem o teto antigo)
D.vagas = (G, e) => { if ((e.p ?? 0.05) >= 0.5) return 3; const n = pesadas(G); return n >= 6 ? 0 : n >= 4 ? 1 : 2; };
D.saiu = e => anota('e:' + e.id);

// ---------- fim do ano: a cor que cabe ----------
const vale = (G, c) => {
  const e = c.e; if (!e) return true;
  if (e.once !== false && G.evDone[e.id] != null) return false;
  if (G.prison && !e.prison) return false;
  try { return !e.cond || !!e.cond(G); } catch (er) { return false; }
};
const PESO = [0, 1, 2, 3.6, 7];
const enche = G => {
  const n0 = pesadas(G);
  let cabe = n0 >= 5 ? 0 : n0 >= 3 ? 1 : 2;
  const temas = new Set();
  let L = Y.c.map(c => { const v = visto(c.k); return { c, w: (PESO[c.p] || 1) * (c.e && c.e.once === false && v === 4 ? 0.2 : NOVO[v]) }; });
  Y.roda = true;
  try {
    while (cabe > 0 && L.length && !G.dead) {
      const x = B.pickW(L, y => y.w), c = x.c, a = linhas(G);
      L = L.filter(y => y !== x);
      if (temas.has(c.tema) || !vale(G, c)) continue;
      if (c.e) B.fireEvent(c.e); else { frases++; try { cor0(c); } catch (er) { console.error('cor', c.k, er); } finally { frases--; } }
      const n = linhas(G) - a; if (n <= 0) continue;
      anota(c.k); temas.add(c.tema); cabe -= n;
    }
  } finally { Y.roda = false; }
  if (D.espia) D.espia(G, L.map(x => x.c), n0);
};

// ======================================================================
// O QUE É MARCO (destaque e primeiro lugar no ano)
// item.k: 'm' marco · 'l' luto · 'j' continuação da linha de cima (herança, última conversa, casa da família)
// ======================================================================
const MARCO = /^Você (chegou à final do Bobo|saiu do Bobo Brother Brasil|apertou o botão e deixou o Bobo|herdou (R\$|a casa|o trono)|se casou |concluiu o Ensino |passou a receber o benefício|virou (pai|mãe|avô|avó|bisavô|bisavó)\b|fez 18 e a herança)|^Seus pais se divorciaram|Você ganhou (um irmãozinho|uma irmãzinha):|^Nasceu (o|a|seu|sua) |tiveram (um filho|uma filha)|receberam (um filho|uma filha)|^👶 .*\b(nasceu|chegou)\b/;
// ano pesado (veja aperta, abaixo): quem escreve a linha pode dizer o que ela aceita, no terceiro argumento de B.log(texto, cor, dica)
//   { e: 1 }                  pode esperar o ano seguinte (só curiosidade: nada que mexa em dinheiro, atributo ou gente)
//   { e: 2 }                  pode esperar, mas não some: é da sua gente, e sai no máximo em dois anos
//   { so: 1 }                 só vale neste ano: some se não couber
//   { com: /regex/, t: '…' }  cola na linha que casa (com: 1 = na linha escrita logo antes), inteira ou na versão curta t. Vale também
//                             fora da virada do ano (mudança, casa nova), com 8 linhas ou mais; com { ja: 1 }, cola sempre
const TETO_ANO = 9, DICA = new WeakMap();
let dicaEv = null;
const ESPERA = /^Você e .+ perderam o contato\.$/;
const PERTO = ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'melhoramigo', 'namorado', 'noivo', 'pet', 'avo', 'neto', 'padrasto'];
let luto = null;
const FIM = /^Você morreu aos /;
// linhas sem efeito que nascem em arquivos com regra própria: viram cor pelo texto exato
const DESVIO = [
  [/^(Chegou aos 30\. As costas|40 anos! Dizem|60 anos! Bem-vind)/, 'idade', 3],
  // filmes de todo ano em quem tem emprego, par, filho e time: entram quando sobra espaço
  [/^Bodas de (?!papel|madeira|estanho|porcelana|prata|pérola|rubi|ouro|diamante)/, 'bodas', 2],
  [/ contou no cafezinho que você | espalhou pela firma que você /, 'tp_fofoca', 2],
  [/^(Despedida de .+: a firma inteira| ?\S+ (saiu da firma com bolo|foi para outra empresa e mandou))/, 'tp_sai', 1],
  [/^(A mesa vazia ganhou dono|Chegou .+ para a mesa do lado|.+ entrou na equipe e, no segundo dia)/, 'tp_chega', 1],
  [/ esquentou sardinha no micro-ondas da copa| trouxe tilápia "bem leve|proibido esquentar peixe"|no horário da marmita de /, 'tp_peixe', 1],
  [/^📸 Foto nova no álbum/, 'album', 1],
  [/^👶 A primeira música que /, 'hino', 2],
  [/Virou "a série de vocês"/, 'serie', 2],
  [/ salvou seu contato no celular como /, 'apelido', 2],
  [/ainda mora com (seu|sua)s? |ainda divide o banheiro com |^Sua mãe ainda separa a sua marmita|^Seu pai ainda deixa o café/, 'casa_pais', 2]
];
const log0 = B.log;
B.log = function (t, c, dica) {
  const G = B.G;
  if (typeof t === 'string' && valendo()) {
    const d = DESVIO.find(x => x[0].test(t));
    if (d) { B.cor({ k: d[1], p: d[2], fn: () => ({ t, c }) }); return; }
  }
  if (dica && dica.com && G && typeof t === 'string' && D.enxuto() && (dica.ja || (!Y && linhas(G) >= 8))) {
    const b = bloco(G), a = b && b.items.slice().reverse().find((x, i) => !x.f && !x.lg && (dica.com === 1 ? !i : dica.com.test(x.t)) && x.t.length + t.length < (dica.ja ? 480 : 300));
    if (a) { cola(a, dica.t || t); const L = typeof document !== 'undefined' && document.getElementById && document.getElementById('log'); if (L) L._len = -1; return; }
  }
  const n = G ? linhas(G) : 0, antes = n ? bloco(G).items[n - 1] : null;
  const r = log0.apply(this, arguments);
  try {
    if (!G || linhas(G) <= n) return r;
    const b = bloco(G), it = b.items[b.items.length - 1];
    if (!it || typeof it.t !== 'string') return r;
    if (escopo) ESC.set(it, escopo);
    const di = dica || dicaEv || (ESPERA.test(t) ? { e: 2 } : null); if (di && Y) DICA.set(it, di.com === 1 ? Object.assign({ a: antes }, di) : di);
    if (b.age === 0) return r;
    if (luto) {
      if (luto.n++ === 0) { luto.it = it; if (luto.perto) it.k = 'l'; }
      else { it.k = 'j'; if (!luto.it.k && /herança|herdou/.test(it.t)) luto.it.k = 'l'; }
    } else if (/\bbig\b/.test(it.c || '') || MARCO.test(it.t)) it.k = 'm';
  } catch (e) { console.error('diário marco', e); }
  return r;
};
const kill0 = B.killNpc;
B.killNpc = function (p) {
  const x0 = escopo, l0 = luto;
  if (!escopo) escopo = ++nEsc;
  luto = { n: 0, it: null, perto: !!p && PERTO.includes(p.rel) };
  try { return kill0.apply(this, arguments); }
  finally { if (luto.it && !luto.it.k) { const b = bloco(B.G); if (b) for (const i of b.items) if (i.k === 'j' && ESC.get(i) === escopo) delete i.k; } escopo = x0; luto = l0; }
};
// doença que mata de verdade é marco; gripe e dengue (que volta quatro vezes na mesma vida) não
const dis0 = B.disease;
B.disease = function (id) {
  const G = B.G, n = G ? linhas(G) : 0, r = dis0.apply(this, arguments);
  if (r && G && (B.DISEASES[id] || {}).lethal >= 0.05 && linhas(G) > n) { const it = bloco(G).items[n]; if (it && !it.k) it.k = 'm'; }
  return r;
};

// o que mais pesou abre o ano; causa e consequência (mesmo evento, mesma morte) andam juntas; a sua morte fecha
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0]);
// linhas iguais do mesmo ano viram uma só, com todos os nomes (a do contato perdido sai uma vez por vida em quase todas: varia sempre)
const SUMIU = [
  l => `Você perdeu o contato com ${l}.`,
  l => `Você e ${l} foram parando de se falar, sem briga nem despedida.`,
  l => `O "vamos marcar" com ${l} ficou só no "vamos marcar". O contato se perdeu.`,
  l => `A última mensagem que você mandou para ${l} foi "saudades, hein!". Ninguém marcou nada, e o contato se perdeu.`,
  l => `Você percebeu que não fala com ${l} há meses. Faltou assunto, sobrou preguiça, e o contato se perdeu.`,
  l => `Você ainda sabe de cor o telefone de ${l}, mas perdeu o motivo para ligar. O contato foi junto.`,
  l => `Cada ano você e ${l} respondem mais devagar. Neste, ninguém respondeu, e o contato se perdeu.`,
  l => `Você e ${l} se cruzaram no mercado e os dois lados fingiram ler um rótulo. O contato se perdeu ali, no corredor do molho.`,
  l => `O aplicativo sugeriu que você “conheça” ${l}. Faz tanto tempo que quase fez sentido.`,
  l => `Você digitou uma mensagem comprida para ${l}, achou exagero, apagou e mandou um joinha. Foi a última.`,
  l => `Alguém perguntou de ${l}, e você contou uma novidade de três anos atrás. O contato já tinha se perdido.`,
  l => `Você procurou ${l} na lista de contatos para mandar um áudio e não lembrou qual era o áudio. O contato se perdeu.`,
  l => `O número que você tinha de ${l} agora é de uma dentista muito simpática. O contato se perdeu.`,
  l => `Você e ${l} combinaram de se ver “depois das festas”. Não disseram de qual ano.`,
  l => `No bolso de um casaco antigo tinha um papel com o nome de ${l}. No verso, uma lista de compras. O contato se perdeu.`,
  l => `O cartão que você mandou para ${l} voltou com um carimbo do correio. O contato se perdeu.`,
  l => `Você e ${l} ficaram de devolver um livro. Ninguém lembra mais quem devolve para quem, e o contato se perdeu.`,
  l => `Você tentou lembrar da última conversa com ${l}. Tinha sido sobre uma carona. O contato se perdeu.`,
  l => `A última conversa com ${l} termina num “kkk” seu, sem resposta. O contato se perdeu.`,
  l => `Você escreveu “quanto tempo!” para ${l}, fez a conta e apagou. O contato se perdeu.`,
  l => `Você sonhou com ${l}, acordou com vontade de ligar e esqueceu no café. O contato se perdeu.`,
  l => `Você reconheceu ${l} de costas, no ônibus, e ficou em dúvida até o ponto final. O contato se perdeu.`,
  l => `O apelido que só ${l} usava para você saiu de circulação. O contato se perdeu.`,
  l => `Você achou no celular onze fotos com ${l}, todas do mesmo almoço. O contato se perdeu depois da sobremesa.`,
  l => `A senha de um site antigo seu ainda é uma piada com ${l}. Do contato, só ficou a senha.`,
  l => `Você e ${l} deixaram uma partida de xadrez pela metade, por mensagem. Era a sua vez. O contato se perdeu.`
];
if (B.sys) B.sys.sumiu = SUMIU; // palavra_velhice.js põe mais frases
const JUNTA = [
  [/^Você foi diagnosticad[oa] com ([^.]+)\.$/, l => `Você foi diagnosticad${B.o()} com ${l}.`],
  [/^Mensalidades de (.+? de .+?: R\$.+) este ano\.$/, l => `Mensalidades do ano: ${l.replace(/: (R\$ [\d.,]+( mi| bi)?)/g, ' ($1)')}.`],
  [/^Você e (.+) perderam o contato\.$/, l => SUMIU[B.fresco('sumiu', SUMIU.map((_, i) => i))](l), 1],
  [/^(?:Você se recuperou|Alta médica: você está livre|Exame limpo: nem sinal|Página virada: você se curou) de ((?!catarata).+)\.$/, l => `Você se recuperou de ${l}.`]
];
const junta = its => {
  for (const [re, fn, sempre] of JUNTA) {
    const m = its.filter(x => x && !x.k && re.test(x.t)); if (m.length < (sempre ? 1 : 2)) continue;
    m[0].t = fn(lista(m.map(x => re.exec(x.t)[1])));
    for (const x of m.slice(1)) its.splice(its.indexOf(x), 1);
  }
};
// ---------- ano pesado: até 9 linhas, contando os popups que ainda vão virar linha ----------
// Primeiro cola a rotina na linha que fala da mesma coisa, depois tira o que só valia hoje, guarda para o ano seguinte o que pode
// esperar e, se ainda sobrar, põe a consequência na mesma linha da causa (a herança entra na linha da morte).
const cola = (a, t) => { a.t = a.t.replace(/(\s*[\p{Extended_Pictographic}\uFE0F\u200D]+)?$/u, m => ' ' + t.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u, '') + m); };
const aperta = (G, its) => {
  const sobra = () => its.length + ((G.yr && G.yr.npop) || 0) > TETO_ANO, tira = i => its.splice(its.indexOf(i), 1);
  const quem = f => its.filter(i => DICA.has(i) && f(DICA.get(i)));
  for (const i of quem(o => o.com)) {
    if (!sobra()) return;
    const o = DICA.get(i), t = o.t || i.t, a = its.find(x => x !== i && (o.a ? o.a === x : o.com !== 1 && o.com.test(x.t))); if (a && a.t.length + t.length < 300) { cola(a, t); tira(i); }
  }
  for (const i of quem(o => o.so)) if (sobra()) tira(i);
  for (const i of quem(o => o.e).reverse()) if (sobra()) { tira(i); const d = est(G); (d.f = d.f || []).unshift(Object.assign({ y: G.year, e: DICA.get(i).e }, i)); while (d.f.length > 4) { const p = d.f.map(z => z.e).lastIndexOf(1); d.f.splice(p < 0 ? 4 : p, 1); } }
  for (let n = its.length - 1; n > 0; n--) {
    if (!sobra()) return;
    const i = its[n], a = its[n - 1], e = ESC.get(i), j = i.k === 'j' && (a.k === 'j' || (a.k === 'l' && !!e && e === ESC.get(a))); if ((!j && (!e || e !== ESC.get(a) || i.k || a.k)) || i.h || i.f || i.lg || a.f || a.lg || a.t.length + i.t.length > (j ? 320 : 240)) continue;
    cola(a, i.t); if (!a.c) a.c = i.c; its.splice(n, 1);
  }
};
// o que esperou entra no ano seguinte antes do enchimento; em dois anos sem vaga, a curiosidade some e a notícia da sua gente sai assim mesmo
const solta = G => {
  const d = est(G); if (!d.f) return;
  if (!G.prison && !(B.away && B.away())) for (const x of d.f.filter(z => z.y < G.year)) {
    const ja = x.e === 2 && x.y < G.year - 1;
    if (!ja && pesadas(G) >= 6) continue;
    d.f.splice(d.f.indexOf(x), 1); B.log(x.t, x.c || '', x.e === 2 ? { ja: 1 } : { e: 1 });
    const it = bloco(G) && bloco(G).items.slice(-1)[0]; if (it && it.t === x.t && x.k) { it.k = x.k; if (x.pc) it.pc = x.pc; }
  }
  d.f = d.f.filter(z => z.e === 2 || z.y > G.year - 2); if (!d.f.length) delete d.f;
};
// defesa antes do diploma
const ANTES = [[/^(Defesa d|Seu TCC|Você defendeu|A banca )/, /^Você se formou em /]];
const arruma = G => {
  const b = bloco(G); if (!b) return;
  if (D.enxuto()) junta(b.items);
  if (b.items.length < 2) return;
  const its = b.items, f = its.findIndex(x => x && FIM.test(x.t)), fim = f < 0 ? [] : its.slice(f), res = f < 0 ? its.slice() : its.slice(0, f);
  const gs = [];
  for (const it of res) { const e = ESC.get(it), u = gs[gs.length - 1]; if (e && u && u.e === e) { u.i.push(it); if (it.k) u.m = 1; } else gs.push({ e, i: [it], m: it.k ? 1 : 0 }); }
  const novo = gs.filter(g => g.m).concat(gs.filter(g => !g.m)).reduce((a, g) => a.concat(g.i), []).concat(fim);
  for (const [x, y] of ANTES) { const q = novo.findIndex(i => y.test(i.t)); if (q >= 0) for (let p = q + 1; p < novo.length; p++) if (x.test(novo[p].t)) { novo.splice(q, 0, novo.splice(p, 1)[0]); break; } }
  if (D.enxuto() && !G.dead) aperta(G, novo);
  if (D.espiaOrdem) D.espiaOrdem(G, its.slice(), novo);
  its.length = 0; for (const it of novo) its.push(it);
};
const fecha = G => {
  if (!Y || Y.G !== G) { Y = null; return; }
  Y = null;
  try { arruma(G); if (G.dead || G.me.age % 4 === 0) guardaMeta(); } catch (e) { console.error('diário fecha', e); }
};
const hAbre = G => { if (G && G.me && !G.dead) abre(G); };
B.on('year', hAbre, -1000);
// morreu no meio do ano: os outros ganchos param, então a arrumação vem antes deles
const hMorto = G => { if (G && G.dead) fecha(G); };
hMorto.afterDeath = true;
B.on('afterYear', hMorto, -1000);
B.on('afterYear', G => { if (Y && G && !G.dead && D.enxuto()) { try { solta(G); } catch (e) { console.error('diário espera', e); } enche(G); } }, 95);
const hFecha = G => fecha(G);
hFecha.afterDeath = true;
B.on('afterYear', hFecha, 1000);
B.on('newLife', () => { Y = null; mem = null; }, 1);
B.on('death', () => { try { guardaMeta(); } catch (e) { console.error('diário meta', e); } }, 95);
const age0 = B.ageUp;
B.ageUp = function () {
  try { return age0.apply(this, arguments); }
  finally { if (Y) { fecha(B.G); if (B.save) B.save(); } }
};

// ======================================================================
// VISUAL (a tela do diário é desenhada em js/ui.js, que pergunta a classe aqui)
// ======================================================================
D.cls = (its, i) => {
  const k = its[i].k; if (!k) return '';
  const nx = its[i + 1];
  return k === 'j' ? ` di-j${nx && nx.k === 'j' ? ' di-c' : ''}` : ` di-m${k === 'l' ? ' di-l' : ''}${nx && nx.k === 'j' ? ' di-c' : ''}`;
};
// ANO DOBRADO: tocar no cabeçalho do ano guarda o ano e deixa só a melhor linha (b.d vai junto no save; linha nova abre de volta)
const nota = it => ({ l: 9, m: 8, j: -9 }[it.k] || 0) + (it.h ? 3 : 0) + (it.c ? 1 : 0) + (it.f ? -2 : 0) + (String(it.t).length > 60 ? 1 : 0);
const melhor = its => its.reduce((m, it, i) => (nota(it) > nota(its[m]) ? i : m), 0);
D.mel = (b, nova) => { if (b.d && nova) delete b.d; return b.d && b.items.length > 1 ? melhor(b.items) : -1; };
if (typeof document !== 'undefined' && document.getElementById) {
  const log = document.getElementById('log');
  const dobra = ev => {
    const h = ev.target && ev.target.closest && ev.target.closest('.yr-h'); if (!h || !B.G || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return;
    const y = h.parentNode, b = B.G.log[[].indexOf.call(log.children, y)]; if (!b || b.items.length < 2) return;
    ev.preventDefault(); if (B.sfx) B.sfx('tap');
    if (b.d) delete b.d; else b.d = 1;
    const m = D.mel(b); y.classList.toggle('dob', m >= 0); h.setAttribute('aria-expanded', m < 0); h.querySelector('small').dataset.n = b.items.length - 1;
    y.querySelectorAll('.li').forEach((l, i) => { l.classList.remove('new'); l.classList.toggle('mel', i === m); });
  };
  if (log && log.addEventListener) { log.addEventListener('click', dobra); log.addEventListener('keydown', dobra); }
}
if (B.css) B.css(`
.yr{margin:0 0 1px}
.yr-h{position:relative;z-index:1;padding:12px 0 3px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.yr-h::before{content:'';position:absolute;inset:0 0 -6px}
.yr-h:focus-visible{outline:3px solid var(--tom);outline-offset:-2px;border-radius:12px}
.yr-h small::before{content:'';display:inline-block;width:6px;height:6px;margin:0 9px 3px 3px;border:solid var(--tx2);border-width:0 2px 2px 0;transform:rotate(45deg)}
.yr.dob .yr-h small::before{transform:rotate(-45deg);margin-bottom:1px}
.yr.dob .yr-h small::after{content:' · mais ' attr(data-n)}
.yr.dob>.li:not(.mel){display:none}
.yr.dob>.li.mel{border-radius:4px 12px 12px 4px;margin-bottom:6px}
.li.di-m,.li.di-j{padding:7px 12px 7px 13px;border-left:4px solid var(--sun-d);background:var(--bg2);line-height:1.4}
.li.di-m{margin:6px 0;border-radius:4px 12px 12px 4px;font-weight:700}
.li.di-m::before,.li.di-j::before{display:none}
.li.di-m.good{border-left-color:var(--good)}
.li.di-m.bad{border-left-color:var(--bad)}
.li.di-m.di-l,.li.di-j{border-left-color:var(--tx2)}
.li.di-m.di-c{margin-bottom:0;border-radius:4px 12px 0 0;padding-bottom:2px}
.li.di-j{margin:-1px 0 6px;border-radius:0 0 12px 4px;padding-top:2px;font-size:15px}
.li.di-j.di-c{margin-bottom:0;border-radius:0;padding-bottom:2px}
`);

// ======================================================================
// O ASSUNTO NA FRENTE DA LINHA (item.h, em negrito)
// O resultado de um popup vai para o diário, e lá a pergunta não aparece mais. js/ui.js avisa aqui, e a linha ganha o assunto:
// o "dx" do resultado ({ t, c, dx }), o da cena (B.ev({ ..., dx }) ou o def do popup) ou, na falta deles, o título.
// dx é texto ou (G, c) => texto, até ~40 letras, e serve quando o título sozinho não conta do que se trata ("Era um elogio" → "A meia
// de presente"). dx: '' diz que a linha já se explica. Título que só repete o que a linha diz não entra.
// ======================================================================
const limpa = s => String(s || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/[\s.:!]+$/, '').trim();
const MIUDA = /^(que|com|sem|por|para|pra|uma|dos|das|nos|nas|seu|sua|seus|suas|mais|foi|era|tem|nao|ele|ela|voce|quem|isso|meu|minha)$/;
const raiz = s => (s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f-]/g, '').match(/[a-z0-9]{3,}/g) || []).filter(p => !MIUDA.test(p)).map(p => p.slice(0, 5));
D.fala = (h, t) => { const l = raiz(t); return raiz(h).some(x => l.includes(x)); }; // a frase t já toca no assunto h?
const evs = new Map();
const cena = id => { if (!evs.has(id)) evs.set(id, B.EVENTS.find(e => e.id === id) || null); return evs.get(id); };
D.assunto = (d, o) => {
  const G = B.G, b = G && G.log[G.log.length - 1], t = o && o.t; if (!b || !d || !t) return;
  const it = b.items.slice(-3).reverse().find(x => x.t === t); if (!it || it.h) return;
  const e = d.ev ? cena(d.ev) : null;
  let h = o.dx != null ? o.dx : d.dx != null ? d.dx : e ? e.dx : null;
  try { if (typeof h === 'function') h = h(G, d.ctx || {}); } catch (er) { console.error('assunto', d.ev || d.title, er); h = null; }
  const dado = h != null && h !== false;
  h = limpa(dado ? h : d.title);
  if (!h || (!dado && (h.length > 40 || it.k === 'm' || !/^(["“‘(]+[\p{L}\d]|[\p{Lu}\d])/u.test(t)))) return;
  const r = raiz(h), l = raiz(t.slice(0, r.length > 1 ? 110 : 55)); // a linha já diz o assunto logo no começo? então não repete
  if (t.toLowerCase().includes(h.toLowerCase()) || (r.length && r.every(x => l.includes(x)))) return;
  it.h = B.cap(B.sys.mundos && !/^mt_/.test(d.ev || '') ? B.sys.mundos.fala(h) : h);
};

// ======================================================================
// AJUSTES
// ======================================================================
const itemCfg = () => {
  const x = D.enxuto();
  return {
    _di: 1, icon: '📖', t: 'Diário · ' + (x ? 'Enxuto' : 'Completo'),
    s: x ? 'Só o que importou no ano, com um toque de cotidiano' : 'Tudo o que aconteceu, com notícias e miudezas',
    hot: x,
    fn: () => {
      if (x) B.meta.settings.diario = 'completo'; else delete B.meta.settings.diario;
      if (B.saveMeta) B.saveMeta();
      if (B.ui && B.ui.toast) B.ui.toast(x ? 'Diário completo a partir do próximo ano.' : 'Diário enxuto a partir do próximo ano.', '📖');
      if (B.ui && B.ui.refresh) B.ui.refresh();
    }
  };
};
B.addMenu('cfg', { id: 'di_modo', order: 6, prison: true, item: itemCfg });
// B.menuItems põe os extras no fim (depois de "Apagar todos os dados") e some sem vida em andamento: aqui ele sobe para junto do Modo rápido
const poeCfg = () => {
  const Sc = B.screens; if (!Sc || typeof Sc.viewCfg !== 'function' || Sc.viewCfg._di) return;
  const f = Sc.viewCfg;
  const w = function () {
    const v = f.apply(this, arguments);
    if (v && Array.isArray(v.items)) {
      const its = v.items.filter(x => !(x && x._di)), at = its.findIndex(x => x && x.icon === '⏩');
      its.splice(at < 0 ? 0 : at + 1, 0, ...[B.m3 && B.m3.cfg && B.m3.cfg(), itemCfg()].filter(Boolean));
      v.items = its;
    }
    return v;
  };
  Object.assign(w, f, { _di: true }); Sc.viewCfg = w;
};
if (typeof document !== 'undefined' && document.addEventListener) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poeCfg); else poeCfg(); }
})();
