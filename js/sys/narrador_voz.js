/* BoboLife — Ler em voz alta (prefixo nr_, à parte do narrador): a voz do próprio aparelho (speechSynthesis) lê o popup e a linha nova do ano.
   Só existe onde há voz em português: sem ela, a opção nem aparece nos Ajustes. Desligado de fábrica: B.meta.settings.voz.
   Segue o volume dos efeitos (Sem som cala) e para ao trocar de tela, abrir um menu ou sair do jogo. Nada aqui toca na vida nem no save dela. */
'use strict';
(function () {
const B = window.B; if (!B || typeof document === 'undefined' || !document.getElementById) return;
const Z = window.speechSynthesis, Fala = window.SpeechSynthesisUtterance; if (!Z || !Fala || !Z.getVoices) return;
const NR = B.sys.narrador, V = NR.voz = {}, cfg = () => (B.meta && B.meta.settings) || {};
let voz = null, ano = 0;
// a voz do Brasil vem antes, e a que mora no aparelho antes da que manda o texto para a internet
const acha = () => { let L = []; try { L = Z.getVoices() || []; } catch (e) { } const n = v => (/^pt[-_]br/i.test(v.lang) ? 2 : 0) + (v.localService ? 1 : 0); voz = [].filter.call(L, v => /^pt/i.test(v.lang)).sort((a, b) => n(b) - n(a))[0] || null; return voz; };
acha(); try { Z.addEventListener('voiceschanged', acha); } catch (e) { Z.onvoiceschanged = acha; }
const volume = () => { const s = B.som; return s && s.nivel ? [0, 0.45, 0.8, 1][s.nivel()] : cfg().sound === false ? 0 : 0.8; };
const ligada = () => !!cfg().voz && !!(voz || acha());
V.para = () => { ano = 0; try { if (Z.speaking || Z.pending) Z.cancel(); } catch (e) { } };
const limpa = t => String(t || '').replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D]/gu, '').replace(/\/ano\b/g, ' por ano').replace(/\s+/g, ' ').trim();
// q: na voz de quem (o jeito de cada narrador é velocidade e altura); junto: espera a frase que já está saindo
V.diz = (t, q, junto) => {
  const v = volume(); if (!v || !ligada() || document.hidden) return; t = limpa(t); if (!t) return;
  if (!junto) V.para();
  try { const u = new Fala(t), j = (NR.T[q] || {}).voz || [1, 1]; u.voice = voz; u.lang = voz.lang; u.rate = j[0]; u.pitch = j[1]; u.volume = v; Z.speak(u); } catch (e) { console.error('voz', e); }
};
const popup = () => {
  const m = document.getElementById('modal'), c = document.getElementById('modalCard'); if (!cfg().voz || !m || !c) return; if (!m.classList.contains('on')) return V.para();
  const g = id => { const e = document.getElementById(id); if (!e || !c.contains(e)) return ''; const k = e.cloneNode(true); k.querySelectorAll('svg,canvas,button,[aria-hidden=true]').forEach(x => x.remove()); k.querySelectorAll('br,p,div,li').forEach(x => x.after(' ')); return k.textContent.trim(); }, h = g('mTit'), x = g('mTxt');
  V.diz((h && !/[.!?…]$/.test(h) ? h + '. ' : h + ' ') + x, null, Date.now() - ano < 1500);
};
// a linha do ano: a fala do narrador e, se for outra, a notícia grande. O locutor que perdeu a voz não é lido
const doAno = () => {
  const G = B.G, b = G && G.log[G.log.length - 1]; if (!b || b.age !== G.me.age || !b.items.length) return;
  const f = b.items.find(x => x.nr), g = b.items.find(x => x.k === 'l' || x.k === 'm'); V.para(); ano = Date.now();
  if (f && !/^\(/.test(f.nr[1])) V.diz(f.nr[1], f.nr[0], true);
  const l = g || (!f && b.items.find(x => !/^📰/.test(x.t))); if (l && l !== f) V.diz(l.t, null, true);
};
const liga = () => {
  const UI = B.ui; if (!UI || UI._nrVoz) return; UI._nrVoz = true;
  for (const k of ['show', 'open', 'push', 'back', 'close']) if (typeof UI[k] === 'function') { const f = UI[k]; UI[k] = Object.assign(function () { if (cfg().voz) V.para(); return f.apply(this, arguments); }, f); }
  const c = document.getElementById('modalCard'), m = document.getElementById('modal');
  if (c && m && window.MutationObserver) { let t = 0; const o = new MutationObserver(() => { if (!cfg().voz) return; clearTimeout(t); t = setTimeout(popup, 30); }); o.observe(c, { childList: true }); o.observe(m, { attributes: true, attributeFilter: ['class'] }); }
  const s = UI.show; UI.show = Object.assign(function (id) { const r = s.apply(this, arguments); if (id === 'death' && cfg().voz) setTimeout(() => { const f = B.G && B.G.nr && B.G.nr.fim; if (f && B.G.dead && UI.cur === 'death') V.diz(f[1].replace(/^\([^)]*\)\s*/, ''), f[0]); }, 1600); return r; }, s);
};
if (B.quando) B.quando(liga); else liga();
B.on('afterYear', G => { if (cfg().voz && G && !G.dead && !(B.sys.ese && B.sys.ese.mudo)) try { doAno(); } catch (e) { console.error('voz ano', e); } }, 1020);
document.addEventListener('visibilitychange', () => { if (document.hidden) V.para(); }); window.addEventListener('pagehide', V.para);
if (B.addMenu) B.addMenu('cfg', { id: 'nr_voz', order: 5.3, prison: true, space: true, item: () => {
  if (!(voz || acha())) return null; const s = cfg();
  return { aj: 'som', ord: 8, icon: '📢', t: 'Ler em voz alta · ' + (s.voz ? 'Ligado' : 'Desligado'), s: !s.voz ? 'A voz do aparelho lê as perguntas e a linha do ano' : volume() ? 'Para sozinho quando você muda de tela' : 'Os efeitos estão sem som', hot: !!s.voz, busca: 'voz falar leitura ouvir audio acessibilidade narrar', fn: () => { if (s.voz) { delete s.voz; V.para(); } else { s.voz = 1; V.diz('Pronto. Eu leio assim.', NR.q && NR.q()); } if (B.saveMeta) B.saveMeta(); if (B.ui) B.ui.refresh(); } };
} });
})();
