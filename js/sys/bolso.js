/* BoboLife no bolso: instalar no celular e abrir sem internet. Só no site; no artefato do claude.ai B.site() (js/core.js) diz não e nada aqui acontece.
   Quem guarda os arquivos e garante que versões não se misturam é sw.js. Aqui ficam o registro, o pedido de instalar e UMA linha em Ajustes.
   Não encosta na vida salva: sem isto, com isto pela metade ou com isto apagado, o jogo e o save são os mesmos. */
'use strict';
(function () {
const B = window.B; if (!B || !B.addMenu || !B.site || !B.site()) return;
const V = document.documentElement.dataset.v, SW = (() => { try { return window.caches && window.crypto && crypto.subtle ? navigator.serviceWorker : null; } catch (e) { return null; } })(); if (!SW) return;
const apaga = async () => { for (const r of await SW.getRegistrations()) if (r.scope === new URL('./', location.href).href) await r.unregister(); for (const k of await caches.keys()) if (/^bobolife[-.]/.test(k)) await caches.delete(k); };
if (!V || document.documentElement.dataset.bolso === 'nao') { apaga().catch(() => { }); return; } // desligado pelo site (ferramentas/versao.js --desliga)

const UI = B.ui, ua = navigator.userAgent, iph = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1), andr = /Android/.test(ua);
const noApp = () => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } };
let estado = 'chegando', convite = null, ultimo = 0; // chegando · pronto · nova (outra versão completa no aparelho, esperando a próxima abertura) · sem (o navegador não deixou)
const muda = e => { if (e === estado) return; estado = e; if (UI.sheetOpen && UI.sheetOpen()) UI.refresh(); };

// o convite do navegador só aparece se a pessoa pedir, em Ajustes
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; });
addEventListener('appinstalled', () => { convite = null; });
const liga = (tag, o) => document.head.appendChild(Object.assign(document.createElement(tag), o));
liga('link', { rel: 'manifest', href: 'manifest.webmanifest' });
liga('link', { rel: 'icon', type: 'image/png', href: 'icones/icone-192.png' });
liga('link', { rel: 'apple-touch-icon', href: 'icones/icone-180.png' });
liga('meta', { name: 'apple-mobile-web-app-title', content: 'BoboLife' });

// conversa com o guarda (sw.js): devolve { ok: completo, v: versão que ele tem }
const fala = (quem, d) => new Promise(r => { if (!quem) return r(null); const c = new MessageChannel(); c.port1.onmessage = e => r(e.data); quem.postMessage(d, [c.port2]); setTimeout(() => r(null), 180000); });
const olha = async (reg, d = {}) => { const r = await fala(reg.active, d); if (r) muda(r.v !== V ? 'nova' : r.ok ? 'pronto' : 'chegando'); return r; };
const registra = async () => {
  try { if (localStorage.getItem('bobolife.semcaixa') === V) return muda('sem'); } catch (e) { /* segue */ } // esta versão guardada não abriu neste aparelho (larga, no index.html)
  let reg; try { reg = await SW.register('sw.js', { updateViaCache: 'none' }); } catch (e) { muda('sem'); return; }
  const segue = w => { if (w) w.addEventListener('statechange', () => { if (w.state === 'activated') olha(reg); }); };
  segue(reg.installing); reg.addEventListener('updatefound', () => segue(reg.installing));
  // as letras que esta página usou, e uma vez por semana a soma de tudo outra vez: arquivo estragado no aparelho é trocado sem ninguém ver
  const K = 'bobolife.bolso.c', hoje = Date.now(); let velho = true; try { velho = hoje - (+localStorage.getItem(K) || 0) > 6048e5; } catch (e) { /* confere sempre */ }
  if (reg.active) { const r = await olha(reg, { letras: performance.getEntriesByType('resource').map(x => x.name).filter(u => /^https:\/\/fonts\./.test(u)), confere: velho, v: B.guardada && V }); if (velho && r && r.ok) try { localStorage.setItem(K, hoje); } catch (e) { /* nada */ } }
  // quem deixa a página aberta por dias, ou perdeu a internet no meio do caminho
  const busca = () => { if (document.hidden || Date.now() - ultimo < 6e5) return; ultimo = Date.now(); reg.update().catch(() => { }); };
  ultimo = Date.now(); document.addEventListener('visibilitychange', busca); addEventListener('online', () => { ultimo = 0; busca(); });
  if (noApp() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); // instalado: pede ao aparelho para não apagar a vida salva quando faltar espaço
};
B.quando(() => setTimeout(registra, B.guardada ? 100 : 3000)); // depois de o jogo estar inteiro: guardar não disputa a internet com abrir

// ---------- Ajustes ----------
const abre = () => { if (B.G) B.save(); location.reload(); };
const denovo = async () => {
  if (navigator.onLine === false) return UI.toast('Precisa de internet para baixar de novo.', '📡');
  if (!await UI.confirm('Baixar o jogo de novo?', 'Troca só os arquivos do jogo. As suas vidas ficam onde estão.', 'Baixar', 'Cancelar', '🧹')) return;
  if (B.G) B.save(); await apaga().catch(() => { }); try { localStorage.removeItem('bobolife.semcaixa'); } catch (e) { /* nada */ } location.reload();
};
const instala = async () => { const c = convite; if (!c) return; convite = null; try { await c.prompt(); await c.userChoice; } catch (e) { /* desistiu */ } UI.refresh(); }; // cada convite vale uma vez; o navegador manda outro
const le = (icon, t, s) => ({ html: `<div class="aj"><span class="ri" aria-hidden="true">${icon}</span><span class="aj-t"><b>${t}</b><small>${s}</small></span></div>` }); // linha só de ler: não é botão nem fica apagada
const passos = () => (iph ? [
  { icon: '1️⃣', t: 'Guarde uma cópia da sua vida', s: 'No iPhone o jogo instalado começa com a estante vazia. A cópia leva tudo', go: true, fn: () => (B.sys.seguro ? B.sys.seguro.leva() : 0) },
  le('2️⃣', 'Toque em Compartilhar', 'O quadrado com a seta para cima, no navegador'),
  le('3️⃣', 'Adicionar à Tela de Início', 'O ícone aparece junto com os outros'),
  le('4️⃣', 'Abra pelo ícone e traga a cópia', 'Lá dentro: Ajustes, Abrir uma cópia')
] : convite ? [{ icon: '📲', t: 'Instalar agora', s: 'As suas vidas vão junto', hot: true, fn: instala }]
  : [le('📲', 'Pelo menu do navegador', andr ? 'Toque nos três pontinhos e em Instalar ou Adicionar à tela inicial' : 'Procure Instalar BoboLife no menu ou ao lado do endereço')]);
const tela = () => ({
  title: 'No seu aparelho',
  items: [
    estado === 'nova' ? { icon: '✨', t: 'Abrir a versão nova', s: 'Já chegou inteira. A vida continua de onde está', hot: true, fn: abre }
      : le(estado === 'pronto' ? '✅' : '📦', estado === 'pronto' ? 'Abre sem internet' : estado === 'sem' ? 'Só com internet' : 'Guardando o jogo…', estado === 'pronto' ? 'O jogo inteiro está guardado aqui' : estado === 'sem' ? 'Este navegador não deixou guardar o jogo' : 'Pode continuar jogando'),
    ...(noApp() ? [] : [{ h: 'Instalar' }, ...passos()]),
    { h: 'Se algo estiver estranho' },
    { icon: '🧹', t: 'Baixar o jogo de novo', s: 'As suas vidas ficam', fn: denovo }
  ]
});
B.addMenu('cfg', {
  id: 'bolso', order: 95, prison: true, space: true,
  item: () => {
    const app = noApp(), nova = estado === 'nova';
    return { aj: 'dados', ord: 4, icon: nova ? '✨' : '📲', t: nova ? 'Chegou versão nova' : app ? 'Jogo instalado' : 'Dá para instalar', s: nova ? 'Entra quando você abrir de novo' : app ? (estado === 'pronto' ? 'Abre sem internet' : 'Funciona como aplicativo') : 'Vira um aplicativo e abre sem internet', go: true, busca: 'instalar aplicativo app sem internet offline tela inicial versao atualizar', fn: () => UI.push(tela) };
  }
});
})();
