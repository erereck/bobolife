/* BoboLife — as datas de verdade (prefixo dt_): a capa muda com o dia. DEPOIS de daily.js (B.sys.calendario) e vidas_tela.js, ANTES de ese.js.
   Nada daqui mexe numa vida. Mimo: DT.mimo[data] = hoje => ({ i, t, fn }) ou null.
   B.meta.dt = { an: 'dia/mês' do jogador, p2027: promessa, as2026: presente, ab2027, sa2027: já visto, b2027: [vidas, anos] }; soltas: a nuvem junta chave por chave. */
'use strict';
(function () {
const B = window.B, CAL = B && B.sys && B.sys.calendario;
if (!CAL) return;
const DT = B.sys.datas = { mimo: {} }, $ = id => document.getElementById(id), esc = s => B.esc(String(s)), UI = () => B.ui, NOP = () => { };
const DOM = typeof document !== 'undefined' && !!document.addEventListener && !!document.querySelector, isO = v => !!v && typeof v === 'object' && !Array.isArray(v);
const M = DT.M = () => { const m = B.meta; if (!isO(m.dt)) m.dt = {}; return m.dt; };
DT.grava = (k, v) => { if (v == null) delete M()[k]; else M()[k] = v; B.saveMeta(); };
const calmo = DT.calmo = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const som = DT.som = k => { try { B.sfx(k); } catch (e) { } };
const vidas = DT.vidas = () => { try { B.sys.vidas.monta(); return B.sys.vidas.vidas().filter(r => r.mk !== 'g'); } catch (e) { return []; } };

// QUE DIA É HOJE
// s: dia da semana; k: a data ou ''; seu: é o aniversário de quem joga. Relógio impossível: null
DT.hoje = () => {
  const t = CAL.agora(); if (!t) return null;
  const y = t.getFullYear(), m = t.getMonth() + 1, d = t.getDate(), q = CAL.qual(y, m, d) || { k: '', i: 0 }, an = M().an, bi = new Date(y, 1, 29).getMonth() === 1;
  return { y, m, d, s: CAL.semana(y, m, d), k: q.k, i: q.i, carn: !!q.carn, seu: an === d + '/' + m || (an === '29/2' && !bi && d === 1 && m === 3) ? 1 : 0 };
};
DT.PROM = ['beber água', 'ligar para alguém', 'nada'];
const F = {
  natal: ['O amigo-secreto já vazou.', 'Começou o verão. Papai Noel veio de lã.', 'Trinta e quatro graus e neve de algodão.', 'Amanhã o shopping fecha às seis. Coragem.', 'A ceia é às dez. Sai meia-noite e meia.', 'Feliz Natal. Ainda tem rabanada.', 'Dia oficial de trocar o tamanho.'],
  reis: h => (h.m === 1 ? ['', '', '', `Você ainda vai escrever ${h.y - 1} na data.`, 'Quarto dia do ano. A promessa resiste?', 'O panetone agora custa a metade.', 'Hoje a árvore desce. Em tese.'][h.d] : h.d === 29 && M()['p' + h.y] != null ? (M()['p' + h.y] === 2 ? 'Você prometeu nada. Cumpriu.' : `Você prometeu ${DT.PROM[M()['p' + h.y]] || 'algo'}. Dá tempo.`) : ['Agora são três dias sem nome.', 'Hoje é dia 28. De nada.', 'Dá tempo de cumprir a de janeiro.'][h.i]),
  virada: h => ['Amanhã todo mundo promete coisa.', 'O resto fica para o ano que vem.', 'Ano novo, mesma gaveta de cabos.', 'Hoje a academia está lotada.'][h.i],
  carnaval: ['O bloco sai às oito. Da manhã.', 'Tem glitter até o ano que vem.', 'A única segunda-feira que presta.', 'Amanhã ninguém lembra a letra.', 'Meio-dia. Agora o ano começa.'],
  bissexto: h => (h.carn ? '29 de fevereiro e carnaval. Nada conta.' : 'Dia de brinde. Não dá para guardar.'),
  abril: ['Este jogo não tem nenhuma besteira.'],
  pascoa: ['Bacalhau hoje. Chocolate desde janeiro.', 'Coelho não bota ovo. Ninguém investiga.', 'Acharam todos os ovos. Menos um.'],
  maes: ['Hoje é de quem mandou levar o casaco.'],
  namorados: ['Mesa para dois, só às 23h15.'],
  junina: h => (h.d === 24 ? 'Viva São João. E viva o milho.' : ['O noivo fugiu. Faz parte da quadrilha.', 'Milho, canjica, pamonha e mais milho.', 'Na pescaria, todo mundo ganha um pente.', 'A fogueira é de celofane. O frio, não.', 'Chapéu de palha: um por ano, e coça.'][h.i % 5]),
  pais: ['Hoje é de quem finge que gostou da meia.'],
  patria: h => (h.s % 6 ? h.s % 4 === 1 ? 'Feriado colado no fim de semana. Viva.' : ['', '', 'Caiu numa terça. Dá para emendar?', 'Caiu numa quarta. Não emenda com nada.', 'Caiu numa quinta. Sexta ninguém atende.'][h.s] : 'Caiu no fim de semana. Um desperdício.'),
  criancas: ['Hoje a sobremesa vem antes.'],
  saci: ['Se sumiu alguma coisa, foi ele.'],
  sexta13: ['Sexta-feira 13. O gato não tem culpa.'],
  niver: h => { const n = h.y - 2026; return n < 1 ? 'O BoboLife nasceu hoje. Chorou pouco.' : n === 1 ? 'O BoboLife faz 1 ano. Já fala “boleto”.' : n === 2 ? 'O BoboLife faz 2 anos. Está impossível.' : `O BoboLife faz ${n} anos. Tem bolo.`; }
};
DT.frase = h => {
  if (!h) return '';
  if (h.seu) return h.k === 'natal' ? 'Parabéns. Um presente só, valendo por dois.' : 'Parabéns. Hoje o +1 ano é de verdade.';
  const f = F[h.k]; if (f) return (typeof f === 'function' ? f(h) : f[h.i]) || '';
  // a vida que está salva também faz anos
  try { const s = B.loadSave(), b = s && !s.dead && s.me && s.me.birth; if (b && b.d === h.d && b.m === h.m) return `Hoje é aniversário de ${s.me.first}.`; } catch (e) { }
  return '';
};

// O ENFEITE: desenhos parados, na mesma tinta da capa
const I = '#1e1b2e', C = ['#ff5a4e', '#14a39a', '#ffffff', '#8e5cf0', '#4d7cfe'], g = (x, y, s, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}">${s}</g>`;
const p = (d, f, w = 2.5, c = I) => `<path d="${d}" fill="${f || 'none'}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const varal = (n, coisa, b = 58) => {
  const q = [[-8, 6, 96, b + 22, 200, 20], [200, 20, 306, b, 408, 4]], o = [];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2, k = u < 1 ? 0 : 1, t = u - k, a = q[k], z = 1 - t; o.push(g((z * z * a[0] + 2 * z * t * a[2] + t * t * a[4]).toFixed(1), (z * z * a[1] + 2 * z * t * a[3] + t * t * a[5]).toFixed(1), coisa(i))); }
  return p(q.map(a => `M${a[0]} ${a[1]}Q${a[2]} ${a[3]} ${a[4]} ${a[5]}`).join('')) + o.join('');
};
const luz = i => `<rect x="-4" y="-2" width="8" height="8" rx="2" fill="${I}"/><g class="dt-l${i % 2}">${p('M0 5C9 10 9 22 0 28C-9 22-9 10 0 5Z', i === 8 ? '#8d8798' : C[i % 5])}</g>`;
const bandeira = i => p('M-13 0H13V32L0 22L-13 32Z', C[i % 5]);
const estrela = (x, y, r, n, d = '') => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + r, q = k => `${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}`; d += `M${q(0.3)}L${q(i % 2 ? 0.72 : 1)}`; } return d; };
const raios = (x, y, r, n, c) => { const d = estrela(x, y, r, n); return p(d, '', 8) + p(d, '', 4, c); };
const papel = () => { const r = B.sys.daily.rng('confete'); let s = ''; for (let i = 0; i < 44; i++) { const x = r() * 400, y = r() * 128 * (x > 110 && x < 290 ? 0.35 : 1); s += i % 3 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4.5" fill="${C[i % 5]}" stroke="${I}" stroke-width="1.6"/>` : `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="10" height="6" rx="1" transform="rotate(${(r() * 90).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${C[(i + 2) % 5]}" stroke="${I}" stroke-width="1.6"/>`; } return s; };
const fita = (d, c) => p(d, '', 11) + p(d, '', 6, c);
const meia = i => p('M-7 0H7V16C7 21 20 20 20 27C20 33 8 33 1 31C-6 29-7 24-7 18Z', C[(i * 2) % 5]) + p('M-7 6H7', '', 2.5) + `<rect x="-2" y="-5" width="4" height="9" fill="#c98a4b" stroke="${I}" stroke-width="1.2"/>`;
const roupa = i => [p('M-8 0L-24 10L-17 24L-13 20V46H13V20L17 24L24 10L8 0Q0 6-8 0Z', C[0]) + p('M0 4V46', '') + p('M-5 16h.1M-5 28h.1', '', 4), p('M-6 0H6V44H-6Z', C[1]) + p('M-6 44v6M0 44v6M6 44v6', '', 2)][i % 2];
const cora = i => (i % 2 ? p('M-15 4H15V26H-15Z', '#fff') + p('M-15 4L0 16L15 4', '', 2) : p('M0 28C-24 12-14-4 0 7C14-4 24 12 0 28Z', C[i % 4 ? 3 : 0]));
const galho = i => p('M0 0V6', '') + g(0, 20, [0, 1, 2, 3].map(q => `<g transform="rotate(${q * 90 + 12})">${p('M0 0L0-15L12-9Z', ['#2f9e6b', '#fff', '#4d7cfe', '#fff'][(q + i) % 4], 2)}</g>`).join('') + `<circle r="2.5" fill="${I}"/>`);
const bolo = n => g(158, 190, p('M-26 0V-20Q-26-26-20-26H20Q26-26 26-20V0Z', '#fff') + p('M-26-16Q-19-6-13-15Q-6-5 0-15Q7-5 13-15Q20-6 26-16V-20Q26-26 20-26H-20Q-26-26-26-20Z', C[0]) + 'x'.repeat(Math.max(1, Math.min(5, n))).split('').map((_, i, L) => g((i - (L.length - 1) / 2) * 9, -26, p('M0 0V-12', '', 5) + p('M0 0V-12', '', 2, '#fff') + p('M0-15C-4-19 0-22 0-25C1-22 4-19 0-15Z', '#ff9d2e', 1.5))).join(''));
const gato = g(150, 192, p('M-14 0C-20-20-12-32-6-38L-8-52L2-46Q7-47 12-46L21-52L20-37C24-28 26-14 22 0Z', I) + p('M22-4C40-2 40-22 32-26', '', 7) + '<circle cx="3" cy="-37" r="3" fill="#ffc83d"/><circle cx="13" cy="-37" r="3" fill="#ffc83d"/>');
const gorro = g(38, 22, p('M-34 2C-34-34-4-50 26-40C44-34 50-18 48-4C38-16 32-16 26-12L34 2Z', C[0], 3) + `<rect x="-41" y="-3" width="82" height="19" rx="9.5" fill="#fff" stroke="${I}" stroke-width="3"/><circle cx="49" cy="2" r="9" fill="#fff" stroke="${I}" stroke-width="3"/>`, -34);
const carapuca = p('M-30 6C-34-26-8-40 14-32C34-26 38-8 30-2C28-12 20-16 14-12L28 8Q0 20-30 6Z', '#e03c31', 3);
const vento = DT.vento = p('M-14 98Q0 108 12 96Q2 90-14 98ZM-22 78Q2 94 22 76Q4 66-22 78ZM-30 54Q2 74 30 52Q2 40-30 54ZM-38 28Q2 50 38 26Q0 10-38 28Z', '#fff', 3); DT.pilha = vento + g(0, 20, carapuca);
const saci = g(112, 14, carapuca, 24) + g(160, 66, `<g transform="scale(.72)">${vento}</g>`);
const orelha = r => g(77 + r * 34, 12, p('M-13 10C-20-22-8-46 2-46C13-46 18-20 13 10Z', '#fff', 3) + p('M-5 4C-9-16-3-32 2-32C7-32 9-14 6 4Z', '#ffb3c1', 0), r * 20);
const ovo = (x, y, c, r) => g(x, y, p('M0-17C11-17 14-2 14 4A14 13 0 0 1-14 4C-14-2-11-17 0-17Z', c) + p('M-13 0L-7 5L0 0L7 5L13 0', '', 2), r);
// [a faixa de cima (400x130), em volta do medalhão (154x154, balança com ele)]
const ENF = {
  natal: () => [varal(13, luz), gorro], reis: h => (h.d === 6 && M()['x' + h.y] ? null : [varal(13, luz)]), // desceu a árvore, desceram as luzes
  virada: () => [raios(50, 116, 36, 14, C[0]) + raios(350, 110, 40, 16, '#fff') + raios(112, 26, 19, 10, C[3]) + raios(296, 28, 20, 10, C[1])],
  carnaval: () => [papel() + fita('M-6 24Q18 6 30 32T62 44T84 78', C[0]) + fita('M406 20Q382 4 370 30T340 46T322 82', C[1])],
  bissexto: () => [papel()],
  pascoa: () => ['', orelha(-1) + orelha(1) + ovo(8, 142, C[1], -14) + ovo(150, 140, C[3], 12) + ovo(172, 146, C[0], 24)],
  maes: () => [varal(8, i => (i > 2 && i < 5 ? '' : roupa(i)), 40)], pais: () => [varal(10, meia, 52)], namorados: () => [varal(11, cora)], junina: () => [varal(12, bandeira, 54)], patria: () => [varal(8, galho)],
  criancas: () => [varal(10, i => p('M0 38C-6 46 5 50 0 58M0 38C-18 28-17 0 0 0C17 0 18 28 0 38Z', C[i % 5]), 44)],
  saci: () => ['', saci], sexta13: () => ['', gato], niver: h => [varal(12, bandeira, 54), bolo(h.y - 2026)]
};
const desenha = h => (h.seu ? [ENF[h.k] && !/niver|sexta13|virada/.test(h.k) ? (ENF[h.k](h) || [])[0] || varal(12, bandeira, 54) : varal(12, bandeira, 54)] : ENF[h.k] ? ENF[h.k](h) : null);

// A CAPA: o enfeite chega depois, com tudo no lugar, e não empurra nada
B.css(`
.dt-a,.dt-b{position:absolute;pointer-events:none;display:block;overflow:visible}
.dt-a{top:0;left:0;width:100%;height:auto;z-index:0}
.dt-b{animation:bob 3.2s ease-in-out infinite}
#scr-title.dt-on .ql-orn{display:none}
.dt-novo{animation:dt-vem .7s ease-out both}
.dt-b.dt-novo{animation:dt-vem .7s ease-out both,bob 3.2s ease-in-out infinite}
@keyframes dt-vem{from{opacity:0}}
.dt-l0,.dt-l1{animation:dt-pisca 3.6s ease-in-out infinite}.dt-l1{animation-delay:-1.8s}
@keyframes dt-pisca{0%,55%,100%{opacity:1}78%{opacity:.45}}
.dt-pl{position:absolute;left:50%;transform:translateX(-50%);z-index:2;display:flex;align-items:center;justify-content:center;min-height:44px;padding:0;white-space:nowrap}
.dt-pl span{display:flex;align-items:center;gap:7px;background:#fff;color:var(--ink);border:3px solid var(--ink);border-radius:999px;box-shadow:0 3px 0 var(--ink);padding:5px 14px 5px 11px;font:600 16px/1.2 var(--f-t)}
.dt-pl i{font-style:normal;font-size:18px;line-height:1;--tg:0}
.dt-pl:active span{transform:translateY(2px);box-shadow:0 1px 0 var(--ink)}
.dt-pl:focus-visible{outline:0}.dt-pl:focus-visible span{outline:3px solid var(--ink);outline-offset:2px}
.logo .dt-foi{visibility:hidden}
#top.dt-luz::after{content:'';position:absolute;left:0;right:0;bottom:-9px;height:13px;pointer-events:none;background:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="104" height="13"><path d="M0 1.5Q13 5 26 1.5T52 1.5T78 1.5T104 1.5" fill="none" stroke="${I}" stroke-width="1.5"/>${[13, 39, 65, 91].map((x, i) => `<ellipse cx="${x}" cy="8" rx="3" ry="4" fill="${['#ff5a4e', '#14a39a', '#ffffff', '#8e5cf0'][i]}" stroke="${I}" stroke-width="1.5"/>`).join('')}</svg>`)}") 50% 0 repeat-x}
.dt-ov{position:absolute;inset:0;z-index:55;overflow:hidden auto;overscroll-behavior:contain;display:flex;flex-direction:column;align-items:center;background:var(--dt-f,#ffc83d);color:var(--ink);text-align:center;animation:dt-vem .25s ease-out;user-select:none;-webkit-user-select:none;padding:max(8px,env(safe-area-inset-top)) 18px max(18px,env(safe-area-inset-bottom))}
.dt-ov h2{font:600 26px/1.15 var(--f-t);margin:4px 0 6px;text-wrap:balance}.dt-ov p{font-weight:700;font-size:16px;line-height:1.4;margin:0 0 10px;max-width:360px;text-wrap:pretty}
.dt-ov:focus{outline:0}
.dt-cab{width:100%;display:flex;align-items:center;justify-content:space-between;min-height:44px;flex:none}.dt-cab b{font:600 15px var(--f-t)}.dt-cab button{color:inherit}
.dt-ov .btn{background:#fff;color:var(--ink);border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink)}.dt-ov .btn.primary{background:var(--tom-d);color:#fff}.dt-ov .btn.liso{background:none;box-shadow:none;border-width:2px}
[data-contraste=alto] .dt-ov .btn.primary,[data-contraste=alto] .dt-mais{background:#b3241a}
.dt-ov :is(button,[tabindex]):focus-visible{outline:3px solid currentColor;outline-offset:3px}
.dt-bts{display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px;margin:8px auto 0;flex:none}
.dt-meio{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%}
.dt-noite{--dt-f:#15122b;color:#fff}.dt-noite :is(button,[tabindex]):focus-visible{outline-color:#ffc83d}
.dt-ceu{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.dt-ceu g{transform-box:fill-box;transform-origin:center;animation:dt-abre 2.8s ease-out infinite}
@keyframes dt-abre{0%{transform:scale(.1);opacity:0}18%{opacity:1}55%{transform:scale(1);opacity:1}85%,100%{transform:scale(1.08);opacity:0}}
.dt-ov .dt-num{font:700 92px/1 var(--f-t);color:var(--sun);letter-spacing:-2px;margin:0;--tg:0}
.tag.dt-cont{transform:scale(1.9);transform-origin:50% 6px;opacity:1}
.dt-mais{width:128px;height:128px;border-radius:50%;background:var(--tom-d);color:#fff;box-shadow:0 0 0 7px #fff,0 10px 0 7px #0006;display:flex;flex-direction:column;align-items:center;justify-content:center;margin:22px 0 26px;flex:none}
.dt-mais b{font:700 48px/1 var(--f-t);--tg:0}.dt-mais small{font:700 17px/1 var(--f-t);letter-spacing:1.5px;--tg:.1}.dt-mais:active{transform:scale(.94)}
.dt-dia{background:#fff;color:var(--ink);border-radius:16px;padding:12px 16px;width:100%;max-width:340px;text-align:left;margin:0 0 14px}.dt-dia b{display:inline-block;background:var(--ink);color:var(--sun);border-radius:99px;padding:2px 11px;font:600 15px var(--f-t);margin-bottom:6px}.dt-dia p{margin:0 0 4px}
.dt-an{display:flex;gap:10px;justify-content:center;margin:6px 0 2px}.dt-an select{min-height:46px;border-radius:12px;border:2px solid var(--line);background:var(--bg2);padding:6px 10px}
`);
const LOGO = 'Bobo<span>Life</span>';
let logo = null;
const poe = (t, cls, html, vb) => { const d = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); d.setAttribute('viewBox', vb); d.setAttribute('aria-hidden', 'true'); d.setAttribute('class', cls); d.innerHTML = html; return d; };
const tira = t => t.querySelectorAll('.dt-a,.dt-b,.dt-pl').forEach(x => x.remove());
const lugar = () => { // o medalhão muda de lugar com a altura da tela: o que está preso nele vai junto
  const bl = $('titleAv'), t = $('scr-title'); if (!bl || !t || !bl.offsetWidth) return;
  const b = t.querySelector('.dt-b'), pl = t.querySelector('.dt-pl');
  if (b) { Object.assign(b.style, { left: bl.offsetLeft + 'px', top: bl.offsetTop + 'px', width: bl.offsetWidth + 'px', height: bl.offsetHeight + 'px' }); try { const a = bl.getAnimations().find(x => x.animationName === 'bob'), z = b.getAnimations().find(x => x.animationName === 'bob'); if (a && z) z.startTime = a.startTime; } catch (e) { } }
  if (pl) { const lg = t.querySelector('.logo'); pl.style.top = Math.min(bl.offsetTop + bl.offsetHeight - 12, lg ? lg.offsetTop + 3 - pl.offsetHeight : 1e4) + 'px'; } // na tela baixa ela subia em cima do nome do jogo
  // o gato que mora no logo (js/sys/gato.js) ficava atrás da plaquinha: nesses dias ele senta em cima dela
  const gt = t.querySelector('.gt-logo'), lo = gt && gt.parentNode; if (gt) Object.assign(gt.style, pl ? { right: 'auto', left: pl.offsetLeft + pl.offsetWidth / 2 - 66 - lo.offsetLeft + 'px', top: pl.offsetTop + pl.firstElementChild.offsetTop - 60 - lo.offsetTop + 'px' } : { right: '', left: '', top: '' });
};
const placa = h => { const f = h.seu ? DT.mimo.seu : DT.mimo[h.k]; try { return (f && f(h)) || null; } catch (e) { console.error('dt mimo', e); return null; } };
let sel = '', fixa = 0;
const veste = DT.veste = () => {
  if (!DOM || !UI() || UI().cur !== 'title') return;
  const t = $('scr-title'), w = t && t.querySelector('.title-wrap'), bl = $('titleAv'), tg = t && t.querySelector('.tag'), lg = t && t.querySelector('.logo'); if (!w || !bl || !tg || !bl.after) return;
  const h = DT.hoje(), fr = B.screens.estreante() ? '' : DT.frase(h), D = h && desenha(h), pl = h && placa(h), novo = JSON.stringify([h && [h.y, h.k, h.seu], pl && pl.i + pl.t]);
  // enquanto o jogo chega, a frase nova não empurra os botões
  const antes = tg.textContent; tg.classList.remove('dt-cont'); if (fr && antes !== fr) tg.textContent = fr; tg.style.height = fr && fixa ? fixa + 'px' : ''; tg.style.fontSize = '';
  // no texto Maior ela podia pedir uma linha a mais e encostar no botão: encolhe até caber
  if (fr && fixa) for (let q = parseFloat(getComputedStyle(tg).fontSize) - 1; q >= 14 && tg.scrollHeight > fixa + 3; q--) tg.style.fontSize = q + 'px';
  if (fr && fixa && tg.scrollHeight > fixa + 3 && /^Hoje é o /.test(fr)) tg.textContent = fr.slice(9);
  if (fr && fixa && tg.scrollHeight > fixa + 3) { tg.textContent = antes; tg.style.fontSize = ''; } // nem assim: fica a frase que já estava
  const L = (h && DT.logo && DT.logo(h)) || ''; if (lg && L !== (logo || '')) { lg.innerHTML = L || LOGO; logo = L; }
  if (novo !== sel || !!D !== t.classList.contains('dt-tem')) {
    const pri = !sel; sel = novo; tira(t); t.classList.toggle('dt-tem', !!D); t.classList.toggle('dt-on', !!(D && D[0]));
    const nv = pri ? ' dt-novo' : '';
    if (D && D[0]) t.insertBefore(poe(t, 'dt-a' + nv, D[0], '0 0 400 130'), t.firstChild);
    if (D && D[1]) bl.after(poe(t, 'dt-b' + nv, D[1], '0 0 154 154'));
    if (pl) { const b = document.createElement('button'); b.type = 'button'; b.className = 'dt-pl' + nv; b.innerHTML = `<span><i aria-hidden="true">${pl.i}</i>${esc(pl.t)}</span>`; b.onclick = () => { som('tap'); const x = placa(DT.hoje() || h) || pl; x.fn(); }; (w.querySelector('.dt-b') || bl).after(b); }
  }
  lugar(); if (DT.depois) DT.depois();
};

// O PALCO: uma folha por cima de tudo, onde todo mimo acontece
let aberto = null;
DT.palco = o => { // { nome, cls }
  const app = $('app'); if (!app || !app.appendChild) return null;
  if (aberto) aberto.fecha();
  const volta = document.activeElement, el = document.createElement('div'); el.className = 'dt-ov ' + (o.cls || ''); el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.nome);
  const fora = [...app.children].filter(x => !/^(toasts|fx)$/.test(x.id) && !x.hasAttribute('inert')); app.appendChild(el); fora.forEach(x => x.setAttribute('inert', ''));
  let vivo = true;
  const tecla = e => {
    if ($('modal') && $('modal').classList.contains('on')) return;
    if (e.key === 'Escape') { e.preventDefault(); P.fecha(); }
    e.stopImmediatePropagation();
  };
  const P = { el, vivo: () => vivo, espera: (ms, fn) => setTimeout(() => { if (vivo) fn(); }, ms),
    poe: (html, foco) => { el.innerHTML = `<div class="dt-cab"><b>${esc(o.nome)}</b><button type="button" class="ib" data-x aria-label="Fechar">✕</button></div>${html}`; el.scrollTop = 0; el.querySelector('[data-x]').onclick = () => { som('tap'); P.fecha(); }; const f = foco && el.querySelector(foco); (f || el).focus({ preventScroll: true }); return el; },
    fecha: () => { if (!vivo) return; vivo = false; aberto = null; window.removeEventListener('keydown', tecla, true); fora.forEach(x => x.removeAttribute('inert')); el.remove(); veste(); const pl = document.querySelector('.dt-pl'), v = volta && volta.isConnected && volta !== document.body ? volta : pl; if (v && v.getClientRects().length) v.focus({ preventScroll: true }); } };
  window.addEventListener('keydown', tecla, true); aberto = P; return P;
};

// +1 ANO: a meia-noite do dia 31, e o aniversário de quem joga
const ceu = () => `<svg class="dt-ceu" viewBox="0 0 400 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${[[70, 134, 48, C[0]], [306, 126, 54, '#ffc83d'], [196, 150, 40, C[1]], [200, 60, 34, C[4]], [60, 690, 38, C[3]], [130, 640, 44, '#ffc83d'], [316, 630, 52, C[0]], [226, 700, 34, '#fff']].map((e, i) => `<g style="animation-delay:${-i * 0.63}s">${p(estrela(e[0], e[1], e[2], 16), '', 4, e[3])}</g>`).join('')}</svg>`;
DT.maisUm = (h, seu) => {
  const P = DT.palco({ nome: seu ? 'O seu dia' : (CAL.agora() || new Date()).getHours() ? 'Ano-Novo' : 'Meia-noite', cls: 'dt-noite' }); if (!P) return;
  const n = vidas().length, el = P.poe(`${ceu()}<div class="dt-meio">${seu ? '<h2>Hoje faz anos quem está segurando o celular.</h2>' : `<p class="dt-num">${h.y}</p>`}<p>${seu ? 'O jogo já apertou isto muitas vezes por outras pessoas.' : 'Nas outras vidas, é você quem aperta.'}<br>Este é o seu.</p><button type="button" class="dt-mais" aria-label="Mais um ano"><b>+1</b><small>ANO</small></button></div>`, '.dt-mais');
  el.querySelector('.dt-mais').onclick = () => {
    som('good'); try { B.confetti(120); } catch (e) { }
    const l = seu ? ['Você fez aniversário. De verdade, desta vez.', 'Ninguém calculou a chance de nada. O resto do ano está em aberto.'] : ['Você fez mais um ano neste planeta.', n > 1 ? `Suas ${n} vidas mandaram abraço. A sua continua.` : 'Nenhum popup por enquanto.'];
    const e2 = P.poe(`${ceu()}<div class="dt-meio"><div class="dt-dia"><b>${h.y}</b>${l.map(x => `<p>${x}</p>`).join('')}</div>${seu ? '<div class="dt-bts"><button type="button" class="btn primary big" data-x2>Viver</button></div>' : `<h2>Uma promessa pequena?</h2><p>O jogo guarda e só cobra em dezembro.</p><div class="dt-bts">${['Beber água', 'Ligar para alguém', 'Nenhuma. Vai que dá certo'].map((t, i) => `<button type="button" class="btn" data-p="${i}">${t}</button>`).join('')}</div>`}</div>`, seu ? '[data-x2]' : '');
    e2.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { som('tap'); DT.grava('p' + h.y, +b.dataset.p); P.fecha(); if (UI().toast) UI().toast(+b.dataset.p === 2 ? 'Anotado, em branco' : 'Anotado', '📌'); }; });
    const v = e2.querySelector('[data-x2]'); if (v) v.onclick = () => { som('tap'); P.fecha(); };
  };
};
DT.mimo.seu = h => ({ i: '🎂', t: '+1 ano', fn: () => DT.maisUm(h, true) });

// acorda na meia-noite (ou quando a tela volta); a festa é só para quem estava na capa desde o dia 31
let rel = 0, dia = '';
const chave = h => (h ? [h.y, h.m, h.d].join('/') : '');
const livre = () => UI() && UI().cur === 'title' && !aberto && !document.hidden && !['modal', 'mini', 'sheet'].some(x => $(x) && $(x).classList.contains('on'));
const luzes = h => { const t = $('top'); if (t && t.classList) t.classList.toggle('dt-luz', !!h && h.k === 'natal'); };
const olha = DT.olha = () => {
  clearTimeout(rel); const t = CAL.agora(), h = DT.hoje(); let ms = 36e5;
  if (t) {
    const k = chave(h), f = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1) - t, ult = h.m === 12 && h.d === 31;
    if (dia && k !== dia) {
      const virou = k === `${h.y}/1/1` && dia === `${h.y - 1}/12/31`; if (virou && !livre() && UI() && UI().cur === 'title') { rel = setTimeout(olha, 1500); return; }
      dia = k; luzes(h); veste(); const vd = $('tx_daily'); if (vd && vd.lastChild && !B.sys.daily.doneToday()) vd.lastChild.textContent = 'Vida do dia'; if (virou && livre()) DT.maisUm(h);
    } else if (!dia) { dia = k; luzes(h); }
    if (f > 0) ms = Math.min(ms, f + 40);
    if (ult && f <= 10500) { const tg = document.querySelector('#scr-title .tag'), n = Math.ceil(f / 1000); if (tg && UI().cur === 'title' && n > 0 && n < 11) { tg.textContent = n; tg.classList.add('dt-cont'); } ms = Math.max(30, f - (n - 1) * 1000 + 20); } else if (ult) ms = Math.min(ms, f - 10400);
  }
  rel = setTimeout(olha, Math.max(30, ms));
};

// O SEU ANIVERSÁRIO (Ajustes): só dia e mês, e só se quiser
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const anTxt = a => { const [d, m] = String(a).split('/').map(Number); return MES[m - 1] ? `${d === 1 ? '1º' : d} de ${MES[m - 1]}` : ''; };
DT.aniversario = async () => {
  const [d0, m0] = String(M().an || '1/1').split('/').map(Number), ops = (n, f, s) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === s ? ' selected' : ''}>${f(i)}</option>`).join(''); let nv = null;
  const pega = () => { const d = +$('dtD').value, m = +$('dtM').value; nv = Math.min(d, [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]) + '/' + m; };
  const L = [{ t: 'Guardar', cls: 'primary', fx: pega }].concat(M().an ? [{ t: 'Tirar daqui' }] : [], [{ t: 'Agora não' }]);
  const i = await UI().modal({ icon: '🎂', title: 'Quando você faz anos?', html: `<p style="margin:0 0 8px">Só o dia e o mês. A idade fica entre você e o espelho.</p><div class="dt-an"><select id="dtD" aria-label="Dia">${ops(31, x => x + 1, d0)}</select><select id="dtM" aria-label="Mês">${ops(12, x => MES[x], m0)}</select></div>`, choices: L });
  if (i === 0 && nv) DT.grava('an', nv); else if (L[i] && L[i].t === 'Tirar daqui') DT.grava('an', null); else return;
  if (UI().refresh && UI().sheetOpen && UI().sheetOpen()) UI().refresh(); veste();
};
if (B.addMenu) B.addMenu('cfg', { id: 'dt_an', order: 7, prison: true, space: true, item: () => ({ aj: 'jogo', icon: '🎂', t: 'Seu aniversário', s: M().an ? `${anTxt(M().an)}. ${(B.sys.hoje && B.sys.hoje.fixo && (B.sys.hoje.fixo(...String(M().an).split('/').reverse().map(Number)) || [])[0]) || 'A tela inicial lembra'}` : 'A tela inicial muda no seu dia', busca: 'data nascimento', fn: DT.aniversario }) });

if (DOM && B.quando) B.quando(() => {
  const S = B.screens; if (!S || !S.title) return;
  const t0 = S.title, w = function () { const r = t0.apply(this, arguments); try { veste(); } catch (e) { console.error('dt capa', e); } return r; };
  S.title = Object.assign(w, t0);
  const tg = document.querySelector('#scr-title .tag'); fixa = (UI().cur === 'title' && tg && tg.offsetHeight) || 0;
  try { olha(); veste(); } catch (e) { console.error('dt', e); }
  // as ondas devolvem a frase antiga logo depois
  setTimeout(() => { try { if (tg && tg.textContent !== DT.frase(DT.hoje())) veste(); } catch (e) { } fixa = 0; }, 0);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) olha(); });
  window.addEventListener('resize', lugar); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lugar, NOP);
});
})();
