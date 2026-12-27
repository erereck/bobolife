// O aparelho de mentira: mostra o jogo como um celular antigo o veria, sem ter o celular. O jogo não carrega nada desta pasta.
//   node ferramentas/velho.js            confere (1 segundo): o que o jogo usa e os aparelhos do alvo não têm. Sai com erro se achar algo sem caminho de reserva
//   node ferramentas/velho.js 5304       serve o jogo em http://127.0.0.1:5304/<aparelho>/  (ios15 · chrome100 · ff115 · todos, que é a soma dos três · novo, sem mexer em nada)
//     ?loja=fechada (o navegador proíbe guardar) · ?loja=cheia (não cabe mais nada)
// Como engana: no CSS, o nome que o aparelho não conhece vira um que ninguém conhece (light-dark( → nao-light-dark(), e o navegador novo joga fora a mesma
// declaração, na mesma hora, que o velho jogaria. No JS, o que falta é apagado antes do primeiro arquivo; sintaxe que ele não entende derruba o arquivo inteiro.
// O que isto NÃO prova: jeito de desenhar, som, toque, teclado e memória de um iPhone ou de um Firefox de verdade. O motor continua sendo o deste navegador.
'use strict';
const fs = require('fs'), path = require('path'), DIR = path.resolve(process.env.BOBO_PROJ || path.join(__dirname, '..'));
const ALVO = { chrome100: [100, 0, 0], ios15: [0, 15.4, 0], ff115: [0, 0, 115], todos: [100, 15.4, 115], novo: [0, 0, 0] };
const N = Infinity, p = n => [new RegExp(`(?<![\\w-])${n}(?=\\s*:)`, 'g'), 'nao-' + n], f = n => [new RegExp(`(?<![\\w-])${n}\\(`, 'g'), `nao-${n}(`];
// [nome, desde qual Chrome, Safari e Firefox, o que acontece sem ele, regra de CSS | [apis] | { sintaxe }, onde já tem reserva]
// As versões são de memória, da documentação. Com '?' no nome: não tenho certeza
const T = [
  // ---- CSS
  ['light-dark()', 123, 17.5, 120, 'quebra: a cor some', [/(?<![\w-])light-dark\((?!\))/g, 'nao-light-dark('], /^js\//], // B.css (js/core.js) troca nos pacotes; em css/app.css use var(--cl,claro) var(--es,escuro)
  ['color-mix()', 111, 16.2, 113, 'feio: o fundo some', f('color-mix'), /^js\//],
  [':has()', 105, 15.4, 121, 'a regra inteira some', [/:has\(/g, ':nao-has('], /css\/app\.css|carnaval|esportes|dois_tela|prisao/],
  ['aninhamento &', 120, 17.2, 117, 'quebra: a regra some', [/([{;}]\s*)&(?=[.:>[])/g, '$1nao-e']],
  ['@container', 105, 16, 110, 'a regra some', [/@container/g, '@nao-container']],
  ['unidade cq', 105, 16, 110, 'a declaração some', [/(\d)cq(w|h|i|b|min|max)\b/g, '$1naocq$2']],
  ['@layer', 99, 15.4, 97, 'quebra: tudo dentro some', [/@layer/g, '@nao-layer']],
  ['@scope', 118, 17.4, 128, 'quebra: tudo dentro some', [/@scope/g, '@nao-scope']],
  ['@property', 85, 16.4, 128, 'a animação da variável para', [/@property/g, '@nao-property']],
  ['@starting-style', 117, 17.5, 129, 'tanto faz: entra sem animar', [/@starting-style/g, '@nao-starting-style'], /./],
  ['@media com < e >', 104, 16.4, 63, 'a regra some', [/@media([^{]*[<>])/g, '@media nao-sei$1']],
  ['dvh, svh, lvh', 108, 15.4, 101, 'a declaração some', [/(\d)([dsl]v[hw])\b/g, '$1nao$2'], /filme_tela|sono/],
  ['cor relativa (from)', 119, 16.4, 128, 'a cor some', [/\b(rgb|hsl|oklch|oklab|lab|lch)a?\((?=\s*from\b)/g, 'nao-$1(']],
  ['oklch(), lab()', 111, 15.4, 113, 'a cor some', [/(?<![\w-])(oklch|oklab|lab|lch)\((?=\s*[\d.])/g, 'nao-$1(']],
  ['linear() de animação', 113, 17.2, 112, 'a animação some', [/([:,\s])linear\((?=\s*[\d.])/g, '$1nao-linear(']],
  ['text-wrap', 114, 17.5, 121, 'tanto faz: quebra de linha comum', p('text-wrap'), /./],
  ['content-visibility', 85, 18, 125, 'tanto faz: desenha tudo', p('content-visibility'), /./],
  ['contain-intrinsic-size', 98, 17, 107, 'tanto faz sem o de cima', p('contain-intrinsic-size'), /./],
  ['overscroll-behavior', 63, 16, 59, 'a rolagem passa para trás', p('overscroll-behavior'), /./],
  ['overflow: clip', 90, 16, 81, 'fica o hidden de antes', [/(overflow(?:-[xy])?\s*:\s*)clip/g, '$1nao-clip'], /app\.css/],
  ['justify-content: safe ?', 115, 15.4, 63, 'o começo da lista fica fora do alcance', [/:\s*safe(?=\s)/g, ':nao-safe'], /app\.css|espelho/],
  ['translate, rotate e scale soltos', 104, 14.1, 72, 'tanto faz: sem o efeito', [/(?<=[{;]\s*)(translate|rotate|scale)(?=\s*:)/g, 'nao-$1'], /mini2/],
  ['mask sem -webkit-', 120, 15.4, 53, 'usa a de -webkit-, se houver', [/(?<![\w-])mask(?=(-image|-composite|-size|-position|-repeat)?\s*:)/g, 'nao-mask'], /app\.css|filme_tela|sono|gato/], // em gato.js a de -webkit- vem antes
  ['accent-color', 93, 15.4, 92, 'tanto faz', p('accent-color'), /./],
  ['scrollbar-width', 121, 18.2, 64, 'tanto faz: barra comum', p('scrollbar-width'), /./],
  ['hyphens sem -webkit-', 55, 17, 43, 'tanto faz', p('hyphens'), /./],
  ['field-sizing', 123, 26.2, N, 'tanto faz', p('field-sizing'), /./],
  ['backdrop-filter sem -webkit-', 76, 18, 103, 'o fundo fica liso', p('backdrop-filter')],
  ['animation-timeline', 115, 26, N, 'a animação para', p('animation-timeline')],
  ['subgrid', 117, 16, 71, 'quebra: a grade desmonta', [/:\s*subgrid/g, ':nao-subgrid']],
  // ---- o que o navegador oferece ao JS
  ['CompressionStream', 80, 16.4, 113, 'quebra: não lê nem grava compactado', ['CompressionStream', 'DecompressionStream'], /js\/cloud\.js|seguro/],
  ['Intl.Segmenter', 87, 14.1, 125, 'quebra: a tela dá erro', ['Intl.Segmenter'], /feed/],
  ['structuredClone', 98, 15.4, 94, 'quebra', ['structuredClone']],
  ['.at()', 92, 15.4, 90, 'quebra', ['Array.prototype.at', 'String.prototype.at'], /mini3/], // em mini3 é uma função dele
  ['findLast', 97, 15.4, 104, 'quebra', ['Array.prototype.findLast', 'Array.prototype.findLastIndex']],
  ['Object.hasOwn', 93, 15.4, 92, 'quebra', ['Object.hasOwn']],
  ['toSorted e irmãos', 110, 16, 115, 'quebra', ['Array.prototype.toSorted', 'Array.prototype.toReversed', 'Array.prototype.toSpliced', 'Array.prototype.with']],
  ['groupBy', 117, 17.4, 119, 'quebra', ['Object.groupBy', 'Map.groupBy']],
  ['Promise.withResolvers', 119, 17.4, 121, 'quebra', ['Promise.withResolvers']],
  ['Promise.try', 128, 18.2, 134, 'quebra', ['Promise.try']],
  ['Array.fromAsync', 121, 16.4, 115, 'quebra', ['Array.fromAsync']],
  ['contas de Set', 122, 17, 127, 'quebra', ['union', 'intersection', 'difference', 'symmetricDifference', 'isSubsetOf', 'isSupersetOf', 'isDisjointFrom'].map(k => 'Set.prototype.' + k)],
  ['map e filter de iterador', 122, 18.4, 131, 'quebra', ['Iterator', ...['map', 'filter', 'take', 'drop', 'flatMap', 'reduce', 'toArray', 'forEach', 'some', 'every', 'find'].map(k => 'Iterator.prototype.' + k)], null, /(?<!Object)\.(values|keys|entries|matchAll)\([^()]*\)\.(map|filter|take|drop|flatMap|reduce|toArray|forEach|some|every|find)\(/g],
  ['RegExp.escape', 136, 18.2, 134, 'quebra', ['RegExp.escape']],
  ['URL.canParse', 120, 17, 115, 'quebra', ['URL.canParse']],
  ['roundRect no canvas', 99, 16, 112, 'quebra o desenho', ['CanvasRenderingContext2D.prototype.roundRect', 'Path2D.prototype.roundRect'], /paisagem_arte/],
  ['filter no canvas ?', 52, 18, 49, 'sem o efeito', ['CanvasRenderingContext2D.prototype.filter'], null, /\b(ctx|cx|x|c)\.filter\s*=[^=]/g],
  ['OffscreenCanvas', 69, 16.4, 105, 'quebra', ['OffscreenCanvas']],
  ['AbortSignal.timeout e any', 116, 17.4, 124, 'quebra', ['AbortSignal.timeout', 'AbortSignal.any']],
  ['inert', 102, 15.5, 112, 'tanto faz: só o teclado', ['HTMLElement.prototype.inert'], /ese_tela|filme_tela|sono|fantasma|televisao|outrolado|feira_tela|umdia_tela|foto_tela/],
  ['popover', 114, 17, 125, 'quebra: não abre', ['HTMLElement.prototype.popover', 'HTMLElement.prototype.showPopover'], null, /\bpopover(target)?=|showPopover/g],
  ['startViewTransition', 111, 18, 144, 'quebra', ['Document.prototype.startViewTransition']],
  ['requestIdleCallback', 47, N, 55, 'quebra', ['requestIdleCallback', 'cancelIdleCallback'], /js\/core\.js/],
  ['scheduler', 94, N, 142, 'quebra', ['scheduler'], null, /\bscheduler\.\w/g],
  ['wakeLock', 84, 16.4, 126, 'quebra', ['Navigator.prototype.wakeLock']],
  ['checkVisibility', 105, 17.4, 106, 'quebra', ['Element.prototype.checkVisibility']],
  ['folha de estilo feita em JS', 73, 16.4, 101, 'quebra', ['Document.prototype.adoptedStyleSheets'], null, /adoptedStyleSheets|new CSSStyleSheet/g],
  ['vibrar', 32, N, 11, 'tanto faz: não vibra', ['Navigator.prototype.vibrate'], /./],
  ['userActivation', 72, 16.4, 120, 'tanto faz', ['Navigator.prototype.userActivation'], /ambiente/],
  // ---- sintaxe: o arquivo inteiro deixa de rodar
  ['(?<= e (?<! em regex', 62, 16.4, 78, 'quebra o arquivo', { s: /\(\?<[=!]/g }],
  ['regex com v ?', 112, 17, 116, 'quebra o arquivo', { s: /\/[gimsuy]*v[gimsuy]*\.(test|exec)\(/g }],
  ['(?i: em regex ?', 125, N, 132, 'quebra o arquivo', { s: /\(\?[ims]+(-[ims]+)?:/g }],
  ['static { }', 94, 16.4, 93, 'quebra o arquivo', { s: /\bstatic\s*\{/g }]
];
const falta = (t, a) => t[1] > a[0] && a[0] > 0 || t[2] > a[1] && a[1] > 0 || t[3] > a[2] && a[2] > 0;
const tipo = t => (Array.isArray(t[5]) ? (t[5][0] instanceof RegExp ? 'css' : 'api') : 'sintaxe');
const procura = t => t[7] || (tipo(t) === 'css' ? t[5][0] : tipo(t) === 'sintaxe' ? t[5].s : new RegExp('(?<![\\w$])(?:' + t[5].map(k => (/\.prototype\./.test(k) ? '(?<=[\\w)\\]]\\.)' : '') + k.replace(/^.*\.prototype\./, '').replace('.', '\\.')).join('|') + ')\\b', 'g'));

function arquivos(d, L = []) { for (const n of fs.readdirSync(d)) { const q = path.join(d, n); if (/^(\.git|ferramentas)$/.test(n)) continue; if (fs.statSync(q).isDirectory()) arquivos(q, L); else if (/\.(js|css|html)$/.test(n)) L.push(q); } return L; }
function confere() {
  const A = arquivos(DIR).map(q => [path.relative(DIR, q).replace(/\\/g, '/'), fs.readFileSync(q, 'utf8')]); let ruim = 0;
  for (const t of T) {
    if (!falta(t, ALVO.todos)) continue; const re = procura(t), novo = [], sabido = [];
    for (const [n, s] of A) { const L = []; s.split('\n').forEach((l, i) => { if ([...l.matchAll(re)].length) L.push(i + 1); }); if (L.length) (t[6] && t[6].test(n) ? sabido : novo).push(`${n}:${L.slice(0, 6).join(',')}`); }
    if (!novo.length && !sabido.length) continue; if (novo.length) ruim++;
    console.log(`${novo.length ? 'SEM RESERVA' : 'tudo bem   '}  ${t[0]}  (Chrome ${t[1]}, Safari ${t[2]}, Firefox ${t[3]}): ${t[4]}\n     ${(novo.length ? novo : sabido).slice(0, 12).join('  ')}`);
  }
  console.log(ruim ? `\n${ruim} coisa(s) sem caminho de reserva.` : '\nNada sem reserva para iPhone com iOS 15.4, Chrome 100 e Firefox 115.'); process.exitCode = ruim ? 1 : 0;
  if (DIR === path.resolve(__dirname, '..')) console.log(require('./versao.js').versao('confere').diz);
}

// roda dentro da página, antes de tudo
function engana(CSSR, APIS, ap, loja) {
  const R = CSSR.map(([s, g, b]) => [new RegExp(s, g), b]), velha = s => { s = String(s); for (const [re, b] of R) s = s.replace(re, b); return s; };
  const D = Object.getOwnPropertyDescriptor, muda = (o, k, set) => { const d = D(o, k); if (d && d.set) Object.defineProperty(o, k, { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { d.set.call(this, set(v, this)); } }); };
  const html = v => (v == null ? v : String(v).replace(/(\sstyle=")([^"]*)/g, (m, a, c) => a + velha(c)).replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, c, z) => a + velha(c) + z)), folha = e => e instanceof HTMLStyleElement;
  for (const k of APIS) { const z = k.split('.'), n = z.pop(); let o = window; for (const x of z) o = o && o[x]; if (o) try { delete o[n]; } catch (e) { } if (o && n in o) console.warn('velho: não saiu', k); }
  if (R.length) {
    const tc = D(Node.prototype, 'textContent'); Object.defineProperty(HTMLStyleElement.prototype, 'textContent', { configurable: true, get: tc.get, set(v) { tc.set.call(this, velha(v)); } });
    muda(Element.prototype, 'innerHTML', (v, e) => (folha(e) ? velha(v) : html(v))); muda(Element.prototype, 'outerHTML', html); muda(CSSStyleDeclaration.prototype, 'cssText', velha);
    const em = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return f.apply(this, fn(a, this)); }; };
    em(Element.prototype, 'insertAdjacentHTML', a => [a[0], html(a[1])]); em(Element.prototype, 'setAttribute', a => (a[0] === 'style' ? [a[0], velha(a[1])] : a));
    em(CSSStyleDeclaration.prototype, 'setProperty', a => { const z = velha(a[0] + ':' + a[1]), i = z.indexOf(':'); return [z.slice(0, i), z.slice(i + 1), a[2] || '']; });
    em(CSSStyleSheet.prototype, 'insertRule', a => [velha(a[0]), a[1]]);
    em(CSS, 'supports', a => { if (a.length < 2) return [velha(a[0])]; const z = velha(a[0] + ':' + a[1]), i = z.indexOf(':'); return [z.slice(0, i), z.slice(i + 1)]; });
    for (const o of [Element.prototype, Document.prototype]) for (const k of ['querySelector', 'querySelectorAll', 'matches', 'closest']) if (o[k]) em(o, k, a => [velha(a[0])]);
  }
  const diz = (k, v) => Object.defineProperty(Navigator.prototype, k, { configurable: true, get: () => v });
  if (ap === 'ios15') diz('userAgent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.4 Mobile/15E148 Safari/604.1');
  if (ap === 'ff115') diz('userAgent', 'Mozilla/5.0 (Android 11; Mobile; rv:115.0) Gecko/115.0 Firefox/115.0');
  if (loja === 'fechada') Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('A loja está fechada', 'SecurityError'); } });
  if (loja === 'cheia') Storage.prototype.setItem = function () { throw new DOMException('Não cabe', 'QuotaExceededError'); };
  window.__velho = { ap, velha };
}

function serve(porta) {
  const M = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
  require('http').createServer((q, r) => {
    const u = new URL(q.url, 'http://x'), [, ap, ...z] = decodeURIComponent(u.pathname).split('/'), nao = c => { r.writeHead(c); r.end(); };
    if (!ALVO[ap]) return nao(404); if (!z.length) { r.writeHead(302, { Location: `/${ap}/` }); return r.end(); }
    const a = ALVO[ap], n = z.join('/') || 'index.html', q0 = path.join(DIR, n); if (!q0.startsWith(DIR)) return nao(403);
    fs.readFile(q0, (e, d) => {
      if (e) return nao(404); const ex = path.extname(q0), F = T.filter(t => falta(t, a)), css = F.filter(t => tipo(t) === 'css').map(t => t[5]);
      if (ex === '.css') d = css.reduce((s, [re, b]) => s.replace(re, b), d.toString());
      if (ex === '.js') { const s = d.toString(), t = F.find(t => tipo(t) === 'sintaxe' && s.search(t[5].s) >= 0); if (t) d = `throw new SyntaxError(${JSON.stringify(`velho: ${n} usa ${t[0]}`)});`; }
      if (ex === '.html') d = d.toString().replace(/<head>/i, m => m + `<script>(${engana})(${JSON.stringify(css.map(([re, b]) => [re.source, re.flags, b]))},${JSON.stringify(F.filter(t => tipo(t) === 'api').flatMap(t => t[5]))},${JSON.stringify(ap)},${JSON.stringify(u.searchParams.get('loja'))})</script>`.replace(/<\/(?=style)/g, '<\\/'));
      r.writeHead(200, { 'Content-Type': M[ex] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Encoding': 'gzip' }); r.end(require('zlib').gzipSync(d)); // compactado como no ar, para a conta de rede lenta valer
    });
  }).listen(porta, '127.0.0.1', () => console.log(`pid ${process.pid}\n` + Object.keys(ALVO).map(k => `http://127.0.0.1:${porta}/${k}/`).join('\n')));
}
if (+process.argv[2]) serve(+process.argv[2]); else confere();
