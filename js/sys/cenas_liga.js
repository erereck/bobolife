/* BoboLife — Momentos desenhados (prefixo ar_): que popup ganha qual quadro. O desenho entra no lugar do emoji, no alto do cartão;
   popup que não está aqui, que já traz o próprio desenho ou que está na cadeia, no espaço ou em Marte continua como era. */
'use strict';
(function () {
const B = window.B, UI = B.ui, AR = B.sys && B.sys.cenas;
if (!AR || !AR.quadros) return;

// ---------- por evento: [quadro, eventos, opções a partir do que o evento montou] ----------
// id>01  a pergunta ainda não decidiu nada: fica com o emoji, e o desenho entra na resposta das opções 0 e 1, se não deu errado
// id>    a mesma coisa em qualquer opção, e só se deu certo (ninguém comemora o gol antes do chute)
// id-2   quem escolheu a opção 2 não foi: a resposta volta para o emoji
const DENTRO = { dentro: 1, solto: 1 }, SO = { so: 1 }, LIGA = [
  ['berco', 'kd_neto-5', c => ({ bebe: c.n, colo: c.k && c.k.away ? [c.k, c.sp] : [{ id: 'me' }, c.k] })],
  ['portao', 'k_creche sc_primeiro_dia sc_primeiro_dia_medio tr_kid_escola'], ['portao', 'a_primeiro_dia_aula', c => ({ filho: c.k })],
  ['sala', 'k_professora_brava sc_substituto hol_prof_aluno sc_representante_1 sc_representante_2 sc_dever_cachorro sc_professor_bravo k_celular_aula'],
  ['prova', 'k_prova_surpresa k_colar_prova k_cursinho k_enem sc_simulado sc_prova_fisica sc_recup_2 sc_olimpiada_nacional k_olimpiada_mat>01'],
  ['dente', 'k_dente_mole if_dente_leite'], ['bici', 'k_bicicleta-2'],
  ['niver', 'k_aniversario-2 hol_niver_18-23 hol_niver_30 hol_niver_40-1 hol_niver_50-2 hol_niver_60-12 hol_niver_80 hol_niver_100 md_niver_40 md_niver_50 ol_aniversario_80 sn_niver90 ol_centenario'], ['niver', 'ya_festa_1ano', { n: 1 }],
  ['vovo', 'hol_avos_neto k_avo_dinheiro ya_avo_visita'], ['peca', 'k_peca_escola'],
  ['formatura', 'sc_creche_formatura sc_formatura_9 sc_formatura_2 sc_formatura_tec sc_formatura_facul s2_facul_4 ol_estudo_2 ex_ar_formatura'], ['valsa', 'k_valsa k_15anos>0 ex_mx_valsa'],
  ['campus', 'x_trote sc_trote sc_calourada s2_facul_2'],
  ['beijo', 'k_primeiro_beijo>0'], ['bilhete', 'k_primeiro_crush>0'], ['bilhete', 'k_namoro_teen', { dele: 1 }], ['bilhete', 'k_festa_junina_teen>0', { junina: 1 }],
  ['turma', 'ig_turma k_melhor_amigo hol_amigo>0 k_excursao sc_zoologico sc_clube_amigos s2_gatofoto_1 s2_gatofoto_2 s2_gatofoto_4 tn_ultimo_verao>01'], ['turma', 'w_reencontro_turma>01 a_reencontro_turma>01 rl_reencontro_turma>01 md_turma_2 tn_festa_casa>01 k_festa_adolescente>01 sc_rep_festa-2 rz_festa_surpresa>012 hol_niver_surpresa> tn_festa_pijama', DENTRO],
  ['trabalho', 'wk_chefe_novo sc_tec_estagio sc_estagio_nr>01 a_aumento>01'], ['trabalho', 'k_primeiro_emprego>02', { balcao: 1 }], ['trabalho', 'a_demissao_massa', { m: 20 }],
  ['carro', 'tn_aula_direcao ya_carro_1>012 tr_carteira> ya_caronas'],
  ['mudanca', 'ya_mudanca_mae a_primeiro_ape>01'], ['mudanca', 'w_namoro_pede_morar>0 ya_morar_junto rl_amigo_mudanca>02 rz_mudanca_amigo>02 x_republica>0', c => ({ dentro: 1, p: c.p || c.f || c.a })],
  ['pedido', 'a_pedido_surpresa'], ['espera', 'ya_cha_bebe-2'], ['bodas', 'rl_bodas_prata', c => ({ anos: 25, p: c.p })], ['bodas', 'rl_bodas_ouro', c => ({ anos: 50, p: c.p })], ['bodas', 'a_bodas hol_namor_casal', c => ({ p: c.p })],
  ['aeroporto', 'a_viagem_casal>0 ol_viagem_sonhos>01 sn_aviao tr_voo_atrasado tr_visita_casa>0 md_bodas_viagem>2'], ['aeroporto', 'ya_viagem_solo>01 a_mochilao>0 tn_intercambio_1> ya_intercambio>0', SO],
  ['praia', 'k_viagem_praia rz_praia_lotada ya_tenis_praia>01 rl_viagem_grupo>0 md_beach_tennis>02'],
  ['netos', 'a_netos_visita rl_neto_pede ol_neto_videogame ol_netos_posticos'], ['aposenta', 'ol_aposentado_rotina w_aposentar_pergunta>0 a_aposentadoria>02'],
  ['velorio', 'sn_velorio rv_velorio rl_primeiro_amor_velorio'], ['hospital', 'a_amigo_internado-12 ya_avo_hospital-1 md_hosp_1-3'],
  ['natal', 'k_natal_tios hol_natal_pave hol_natal_peru hol_natal_sogra hol_natal_idoso md_natal-2 rl_amigo_oculto_familia'], ['noel', 'k_natal_noel', { loja: 1 }], ['noel', 'hol_natal_filhos>0', c => ({ filho: c.k })],
  ['junina', 'k_festa_junina sc_quadrilha_par hol_saojoao hol_junina_arraia>01 hol_junina_quermesse rz_quermesse'],
  ['churrasco', 'a_churrasco s_churrasco_1 s_churrasco_2 s_churrasco_3 s_churrasco_4 k_tio_churrasco md_churras_vizinho-3 rl_sogro_churrasco tr_br_churrasco'],
  ['folia', 'k_carnaval_fantasia k_carnaval_bloco-2 hol_carn_fantasia hol_carn_escola-3 rz_carnaval_fora-3'],
  ['palco', 's_banda_2 s_banda_5 gr_palco>0 x_show_lotado s_vovoinf_4-2'], ['gol', 'tn_varzea_2> s2_varzea_2> s2_varzea_4> a_pelada_firma>0 k_peneira>'],
  ['estreia', 's_figurante_4'], ['posse', 's_vereador_4>'], ['pet', 'k_cachorro_caramelo s_viralata_1 ol_pet_velhinho-12 pt_feira_adocao', { novo: 1 }], ['pet', 'pt_aniversario md_cao_velho']
], MAPA = {};
for (const [q, ids, o] of LIGA) for (const s of ids.split(' ')) { const [, id, como, op] = /^(\w+)([>-]?)(\d*)$/.exec(s); MAPA[id] = [q, typeof o === 'function' ? o : () => o || {}, como, op]; }

// ---------- pelos marcos da vida: a ação do menu gravou “Casou-se com…” e o resultado abre logo em seguida ----------
const npc = id => (B.G.npcs || []).find(p => p.id === id), cria = m => { const k = npc(m.pid); return k && k.age > 1 ? ['netos', { p: k }] : k ? ['berco', { bebe: k, colo: k.rel === 'neto' ? [npc(k.parentId), { id: 'me' }] : [{ id: 'me' }, npc(k.otherParent)] }] : 0; };
const MARCOS = [
  [/^(Casou-se com|Renovou os votos)/, () => ['casamento', {}]], [/^Ficou noiv/, () => ['pedido', { eu: 1 }]], [/^(Nasceu|Chegou|Adotou) (o filho|a filha|o neto|a neta)/, cria],
  [/^Tirou a carteira de motorista/, () => ['carro', {}]], [/^(Comprou a casa própria|Recebeu as chaves)/, () => ['chave', {}]], [/^Saiu da casa dos pais/, () => ['mudanca', {}]],
  [/^(Formou-se|Colação de grau|Baile de formatura)/, () => ['formatura', {}]], [/^(Aposentou-se|Pendurou o crachá)/, () => ['aposenta', {}]], [/^(Reeleit|Eleit)[oa] (ver|pref|dep|sen|gov|pres)(?!.*grêmio)/, () => ['posse', {}]],
  [/^Contratad/, () => ['trabalho', {}]], [/^Promovid/, () => ['trabalho', { promo: 1 }]], [/^Estreou/, () => ['estreia', {}]], [/^Viajou/, () => ['aeroporto', {}]]
];
// ação sem marco: pelo começo da frase (show, só com quinhentas pessoas para cima: quem vive de tocar no bar não vê o mesmo palco toda semana)
const FRASES = [[/ viajaram para /, () => ['aeroporto', { p: B.partner && B.partner() }]], [/^Você adotou (um|uma) .+ deu o nome de /, () => ['pet', {}]], [/^Show (impecável |morno )?para (\d+[.,]\d|\d+ mi|[5-9]\d\d )/, () => ['palco', {}]]];
let marco = [];

// ---------- o gancho ----------
const longeDaqui = G => G.prison || (G.space && (G.space.inSpace || G.space.away)) || (B.away && B.away());
const escolhe = def => {
  const G = B.G, c = def.ctx || {}; if (!G || !G.me || G.dead || longeDaqui(G) || /<svg/.test(def.html || '') || /<svg/.test(def.icon || '')) return 0;
  const m = def.ev && MAPA[def.ev]; if (m) return [m[0], m[1](c), m[2], m[3]];
  if (def.ev) return 0;
  if (def.input) { const k = def.title === 'Nome do bebê' && G.npcs.slice().reverse().find(p => p.rel === 'filho' && p.first === def.value); return k ? cria({ pid: k.id }) : 0; } // o nome é a hora em que o bebê aparece na tela
  if (def.title === 'Chá revelação') return ['espera', {}];
  if (def.res) { const t = def.text || ''; for (const r of marco.slice().reverse()) for (const [x, f] of MARCOS) if (x.test(r.t)) return f(r); for (const [x, f] of FRASES) if (x.test(t)) return f(); return 0; }
  if (def.av && def.av.rel === 'namorado' && (def.choices || []).length === 2 && /casamento|aliança/i.test(def.text || '')) return ['pedido', { p: def.av }];
  if (def.title === 'O grande dia' && B.partner && B.partner()) return ['casamento', {}];
  return def.title === 'Pedido de casamento' ? ['pedido', { eu: 1, m: 60 }] : 0;
};
const caixa = svg => (svg ? `<div class="ar_q">${svg}</div>` : '');
// a faixa encolhe só o que falta para o cartão caber na tela; se nem assim couber, some (roda antes da primeira pintura)
const cabe = () => {
  const c = document.getElementById('modalCard'), f = c && c.querySelector('.ar_q'); if (!f) return; const p = f.parentNode; p.style.display = f.style.height = '';
  const h = c.querySelector('#mIn') ? 88 : 120, s = c.scrollHeight - c.clientHeight - 120 + h; // onde se digita, a faixa é menor: o teclado também quer lugar
  if (s > h - 56) p.style.display = 'none'; else if (s > 0 || h < 120) f.style.height = h - Math.max(0, s) + 'px';
};
const poe = (o, html) => { Object.defineProperty(o, 'icon', { enumerable: true, configurable: true, get() { if (typeof requestAnimationFrame === 'function') requestAnimationFrame(cabe); return html; } }); o.av = undefined; return o; };
// que opção do evento é cada botão: o popup só recebe as que a vida permite
const ordem = def => { const e = B.EVENTS.find(x => x.id === def.ev), L = [...((e && e.choices) || []).keys()].filter(k => { try { return !e.choices[k].cond || e.choices[k].cond(B.G, def.ctx); } catch (er) { return 0; } }); return L.length === def.choices.length ? L : []; };
const veste = def => {
  const e = def && escolhe(def); if (!e) return def;
  const z = AR.momento(B.G, def.ev || e[0], def.ctx, e[1]); if (/\bchuva|\bchove/i.test(def.title + ' ' + def.text)) z.t = 'chuva'; // o tempo do texto manda no do desenho
  const pinta = (m, q = e[0]) => caixa(AR.desenha(q, z, m)), fim = e[2] === '>', h = fim ? '' : pinta(def.res && /good/.test(def.c || '') ? 92 : null); if (!fim && !h) return def;
  const d = Object.assign({}, def), L = e[3] ? ordem(def) : []; if (h) poe(d, h);
  d.choices = (def.choices || []).map((c, i) => (!c || !c.fx ? c : Object.assign({}, c, { fx() {
    const G = B.G, tinha = new Set((G.npcs || []).map(p => p.id)), emp = G.job; marco = [];
    const fecha = r => {
      if (!r || B.G !== G || G.dead || (typeof r === 'object' && (r.next || r.html || r.toast || !r.t))) return r;
      const o = typeof r === 'string' ? { t: r } : Object.assign({}, r), bom = /good/.test(o.c || ''), mal = /bad/.test(o.c || ''), nele = (e[3] || '').includes(L[i] ?? '?');
      if (fim ? !(e[3] ? nele && !mal : bom) : e[2] && nele) { if (h && !o.icon && !o.av) { o.icon = def.icon; o.av = def.av; } return o; }
      try { // quem acabou de entrar na vida fica com o rosto que o desenho mostrou
        const nv = z.novo && G.npcs.filter(p => !tinha.has(p.id) && p.rel !== 'pet' && p.g === z.novo.g && Math.abs(p.age - z.novo.age) < 5); if (nv && nv.length === 1 && nv[0].av) { Object.assign(nv[0].av, z.novo.av); z.novo.first = nv[0].first; z.novo.nome = 1; }
        const s = pinta(bom ? 92 : mal ? 22 : null, e[0] === 'trabalho' && emp && !G.job ? 'demissao' : e[0]); if (s) poe(o, s);
      } catch (er) { console.error('cenas', er); return r; } return o;
    };
    const r = c.fx.apply(this, arguments); return r && r.then ? r.then(fecha) : fecha(r);
  } })));
  return d;
};
AR.mapa = MAPA; AR.veste = veste; if (!UI || !UI.modal) return;
const mem0 = B.memory; B.memory = function (t, e, pid) { if (marco.length < 9) marco.push({ t: String(t), pid }); return mem0.apply(this, arguments); };
const act0 = UI.act; UI.act = function () { marco = []; return act0.apply(this, arguments); };
const modal0 = UI.modal; UI.modal = function (def) { let d = def; try { d = veste(def); } catch (e) { console.error('cenas', e); } return modal0.apply(this, [d].concat([].slice.call(arguments, 1))); };
if (typeof window.addEventListener === 'function') window.addEventListener('resize', cabe);

B.css(`.ar_q{position:relative;height:120px;margin:-22px -18px 12px;overflow:hidden;border-radius:26px 26px 0 0;border-bottom:3px solid var(--ink);font-size:0;line-height:0}
.ar_q::after{content:"";position:absolute;inset:0;background:light-dark(transparent,rgba(14,10,36,.16));pointer-events:none}
.ar_s{display:block;width:100%;height:100%}
.ar_p{opacity:0;animation:ar_p 4.8s step-end 9}.ar_b,.ar_f,.ar_p2{animation:ar_b 2.6s ease-in-out 12 alternate}.ar_f{animation-name:ar_f}.ar_p2{animation-name:ar_p2;animation-duration:.9s}
@keyframes ar_p{0%,97%{opacity:0}93%{opacity:1}}@keyframes ar_b{to{transform:translateY(-2px)}}@keyframes ar_f{to{transform:translate(3px,-4px)}}@keyframes ar_p2{to{opacity:.72}}`);
})();
