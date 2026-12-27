/* BoboLife — inicialização */
'use strict';
(function () {
const B = window.B, UI = B.ui, S = B.screens;
const $ = id => document.getElementById(id);

const migrate = G => {
  const base = B.freshState();
  for (const k of Object.keys(base)) if (G[k] === undefined) G[k] = base[k];
  G._queue = []; G._deltas = {};
  G.edu = Object.assign(base.edu, G.edu);
  G.career = G.career || {};
  G.licenses = G.licenses || {};
  G.yr = G.yr || { acts: {} };
  if (!G.yr.acts) G.yr.acts = {};
  // campos da ficha que saves muito antigos podem não ter (a ficha e a tela de morte usam)
  if (G.me) {
    if (!G.me.birth) G.me.birth = { d: 1, m: 1 };
    if (B.zodiac && !B.SIGNOS.some(s => G.me.sign && s[0] === G.me.sign[0])) { // saves de antes da 16 tinham o zodíaco dos outros
      const s = G.me.sign = B.zodiac(G.me.birth.d, G.me.birth.m), b = (G.log || [])[0];
      for (const it of (b && b.items) || []) if (it && / Signo: /.test(it.t)) it.t = it.t.replace(/ Signo: [^.]*\./, () => ` Signo: ${s[0]} ${s[1]}.`);
    }
    if (!G.me.av && B.avGen) G.me.av = B.avGen();
  }
  for (const p of G.npcs || []) if (!p.av && B.avGen) p.av = B.avGen();
  return G;
};

B.migra = migrate;

// roda logo depois da primeira onda do index.html: a tela inicial e a de criar já respondem; o que precisa do jogo inteiro espera em B.quando (js/core.js)
const boot = () => {
  B.quando(UI.init, true); // o bebê já usa a tela do jogo
  $('btnNew').onclick = () => { B.sfx('tap'); const s = B.loadSave(); if (s && !s.dead) { UI.confirm('Começar outra vida?', B.adeus(s), 'Nova vida', 'Cancelar', '👶').then(ok => { if (ok) { B.clearSave(); B.G = null; S.create(); } }); } else S.create(); };
  $('btnContinue').onclick = () => {
    B.sfx('tap');
    const s = B.loadSave(); if (!s) return S.title();
    B.G = migrate(s); if (B.completa) B.completa(B.G);
    if (B.G.dead) { S.death(); return; }
    if (B.restoreQueue) B.restoreQueue(B.G); // popups que ficaram sem resposta voltam
    S.game();
  };
  B.continua = $('btnContinue').onclick; // js/cloud.js: a tela volta à vida que acabou de chegar
  $('btnQuick').onclick = () => { B.sfx('tap'); const go = () => { B.clearSave(); B.G = null; S.quick(); }; const s = B.loadSave(); if (s && !s.dead) UI.confirm('Começar outra vida?', B.adeus(s), 'Nascer', 'Cancelar', '👶').then(ok => ok && go()); else go(); };
  $('btnAch').onclick = () => { B.sfx('tap'); UI.open(S.viewAch); };
  $('btnCem').onclick = () => { B.sfx('tap'); UI.open(S.viewCem); };
  $('btnCfg').onclick = () => { B.sfx('tap'); UI.open(S.viewCfg); };
  $('createBack').onclick = () => { B.sfx('tap'); S.title(); };
  window.addEventListener('resize', () => UI.renderSides && UI.renderSides());
  // a vida guardada na conta pode chegar com a tela de criar já aberta: pergunta antes de trocar uma pela outra
  const nasce = S.startLife;
  S.startLife = function (opts) {
    const s = opts ? null : B.loadSave(); if (!s || s.dead || !s.me) return nasce.apply(this, arguments);
    UI.confirm('Começar outra vida?', B.adeus(s), 'Nascer', 'Cancelar', '👶').then(ok => { if (ok) { B.clearSave(); nasce(); } else S.title(); });
  };
  S.title();
  if (B.abriu) B.abriu();
  // uma janela só na abertura: boas-vindas para quem nunca jogou (sem v7), ou o que há de novo para quem já jogava.
  // VERSÃO NOVA: troque MARCA e JANELA (no máximo 9 linhas) e ponha a marca velha em ANTIGAS. A lista inteira, com botões, mora em js/sys/novidades.js
  const ANTIGAS = 'v6 v7 v71 v72 v74 v8 v81 v82 v83 v84 v9 v10 v11 v12 v13 v14 v15 v16', MARCA = 'v161', viu16 = B.meta.v16; // viu16: quem já viu a janela da 16 vê só o que mudou depois
  const JANELA = viu16 ? [
    ['🎭', 'Três Vidas prontas novas', 'Faltam onze cartas nesse baralho'],
    ['🧩', 'Dos trinta aos sessenta', 'Vinte e oito histórias. Quase todas voltam'],
    ['🧵', 'Uma coisa lembra da outra', 'A planta anda de carro. O afilhado dá palpite'],
    ['💼', 'Carreiras com mais conversa', 'Quem é autônomo ficou sem chefe'],
    ['🏅', 'Vinte e oito conquistas', 'Para o que chegou na 16']
  ] : [
    ['🃏', 'Truco com a família', 'Cada um com o seu cacoete'],
    ['🚗', 'O carro da sua vida', 'Olhe o porta-luvas'],
    ['🕰️', 'Viver um dia', 'Uma terça qualquer. Você volta nela'],
    ['👀', 'Do outro lado', 'A sua vida contada pela sua mãe'],
    ['🧺', 'Feira de domingo', 'Finja que vai embora'],
    ['📋', 'Vire técnico ou técnica', 'Só com prancheta e grito'],
    ['🍀', 'Seja a sorte de alguém', 'Uma moeda muda uma vida'],
    ['📝', 'Quem me conhece?', 'A família faz a prova'],
    ['🫘', 'Feijão no algodão', 'O seu pode durar oitenta anos']
  ];
  const nova = !B.meta.v7, carta = /^#VIVA\d/.test(location.hash); if (!nova && (carta || B.meta[MARCA])) return; // carta: abriu o link de um desafio; js/sys/desafio_tela.js mostra a vida quando esta janela fecha
  for (const k of (ANTIGAS + ' ' + MARCA).split(' ')) B.meta[k] = true; B.saveMeta(); // quem vê esta não vê mais nenhuma antiga
  if (nova && carta) return void setTimeout(() => UI.modal({ icon: '📨', title: 'Mandaram uma vida para você', html: '<div style="text-align:left;line-height:1.6">No BoboLife, você vive uma vida inteira, um ano por vez.<br><br>👶 Você nasce no mesmo berço de quem mandou.<br>🔴 Aperta <b>+1 ano</b>, vê o que acontece e decide.<br>⚖️ No fim, as duas vidas ficam lado a lado.</div>', choices: [{ t: 'Ver que vida é essa', cls: 'primary' }] }).then(() => { if (!B.noBerco || !B.noBerco()) return; const g = document.querySelector('#scr-title .tag'), t = g.textContent; g.textContent = 'A vida que mandaram está chegando…'; B.quando(() => setTimeout(() => { g.textContent = t; }, 900)); }), 400);
  if (nova) return void setTimeout(() => UI.modal({ icon: '🎉', title: 'Bem-vindo ao BoboLife', html: '<div style="text-align:left;line-height:1.6">Uma vida inteira, um ano por vez.<br><br>🔴 Aperte <b>+1 ano</b>, veja o que acontece e decida. Dá pra viver só disso.<br>🧭 Quer mandar na própria vida? <b>Carreira</b>, <b>Bens</b>, <b>Pessoas</b> e <b>Ações</b> ficam embaixo.<br>🪦 E, quando acabar, continue como um dos seus filhos.</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }, { t: 'Olhar em volta', cls: 'ghost' }] }).then(i => { if (i === 0 && UI.cur === 'title') $('btnNew').click(); }), 400);
  B.css('.nv-j{display:grid;gap:9px;text-align:left;white-space:normal}.nv-j div{display:grid;grid-template-columns:32px minmax(0,1fr);gap:0 10px;align-items:start}.nv-j i{font-style:normal;font-size:25px;line-height:1.1;--tg:0;text-align:center}.nv-j b{display:block;font:600 17px/1.2 var(--f-t)}.nv-j b{font-kerning:none}.nv-j span{display:block;font:500 14.5px/1.3 var(--f-b);color:var(--tx2)}@media(max-height:700px) and (orientation:portrait){.nv-j{gap:5px}.nv-j i{font-size:22px}.nv-j b{font-size:16px}.nv-j span{font-size:14px;line-height:1.2}[data-texto] .nv-j span{display:none}}@media(max-height:600px) and (orientation:portrait){.nv-j{gap:7px}.nv-j span{display:none}}');
  setTimeout(() => UI.modal({ icon: '', title: viu16 ? 'BoboLife 16.1: a mesa cresceu' : 'BoboLife 16: puxe uma cadeira', html: `<div class="nv-j">${JANELA.map(l => `<div><i aria-hidden="true">${l[0]}</i><p style="margin:0"><b>${l[1]}</b><span>${l[2]}</span></p></div>`).join('')}</div>`, choices: [{ t: 'Ver e experimentar', cls: 'primary' }, { t: 'Depois eu vejo' }] }).then(x => {
    if (x !== 0) return UI.toast('Fica guardado em Ajustes → Novidades.', '🎈');
    if (B.noBerco && B.noBerco()) UI.toast('Abrindo o resto do jogo…', '🎈');
    B.quando(() => { if (UI.cur === 'title' && !UI.sheetOpen() && !UI.modalOpen() && B.sys.novidades) B.sys.novidades.abre(); });
  }), 400);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
