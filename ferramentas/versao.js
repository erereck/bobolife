// Escreve em sw.js a lista de arquivos do jogo com a soma de cada um, e carimba a versão em <html data-v="…"> do index.html. Menos de um segundo.
//   node ferramentas/versao.js                 RODE ANTES DE TODO COMMIT QUE VAI PARA O SITE (ferramentas/ondas.js já roda no fim; velho.js avisa se está velha)
//   node ferramentas/versao.js --confere       só confere; sai com 1 se a lista está velha
//   node ferramentas/versao.js --site=https://…/   depois de publicar: baixa cada arquivo do site e confere com a lista
//   node ferramentas/versao.js --desliga       emergência: o jogo guardado se apaga em todos os aparelhos e volta a vir da internet. Rodar sem nada liga de novo
// Esqueceu de rodar? Ninguém fica com o jogo quebrado: quem já tem o jogo guardado continua na última versão completa, e quem não tem joga pela internet.
// A lista sai do próprio index.html: arquivo novo entra sozinho.
const fs = require('fs'), path = require('path'), { createHash } = require('crypto'), DIR = path.join(__dirname, '..'), IX = path.join(DIR, 'index.html'), SW = path.join(DIR, 'sw.js');
// a mesma conta de sw.js: sem o \r que o git do Windows põe na cópia local e tira ao publicar
const soma = b => { b = Buffer.from(b); if (b.includes(13)) b = Buffer.from(b.filter((x, i) => x !== 13 || b[i + 1] !== 10)); return createHash('sha256').update(b).digest('hex').slice(0, 16); };
const CARIMBO = /(<html\b[^>]*?) data-v="[^"]*"( data-bolso="nao")?/, LINHA = /^const V = .*$/m;
exports.versao = (modo = '') => {
  const html = fs.readFileSync(IX, 'utf8'), sw = fs.readFileSync(SW, 'utf8'), base = html.replace(CARIMBO, '$1'), L = {}, ruim = [];
  for (const m of base.matchAll(/ (?:src|href)="((?:js|css)\/[^"?]+)"/g)) { const f = m[1], p = path.join(DIR, f); if (L[f]) ruim.push('duas vezes no index.html: ' + f); else if (!fs.existsSync(p)) ruim.push('está no index.html e não existe: ' + f); else L[f] = soma(fs.readFileSync(p)); }
  const fora = (base.match(/<(?:script|link)\b[^>]*(?:src|href)=[^>]*>/g) || []).filter(t => !/ (?:src|href)="((?:js|css)\/[^"?]+|https:\/\/fonts\.[^"]+)"/.test(t)); if (fora.length) ruim.push('endereço que sw.js não saberia marcar: ' + fora.join(' '));
  const anda = d => fs.readdirSync(path.join(DIR, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? anda(d + '/' + e.name) : [d + '/' + e.name])), solto = anda('js').filter(f => /\.js$/.test(f) && !L[f]);
  if (ruim.length) return { ok: false, diz: 'LISTA NÃO ESCRITA. ' + ruim.join(' · ') };
  const id = soma(JSON.stringify(L) + base.replace(/\r\n/g, '\n')).slice(0, 8), v = modo === 'desliga' ? '' : id, h = base.replace(/<html\b[^>]*/, m => `${m} data-v="${id}"${v ? '' : ' data-bolso="nao"'}`);
  L['index.html'] = soma(h); const s = sw.replace(LINHA, () => `const V = '${v}', LISTA = ${v ? JSON.stringify(L).replace(/"/g, "'") : '{}'};`);
  const n = Object.keys(L).length, sobra = solto.length ? ` (fora do index.html: ${solto.join(' ')})` : '';
  if (modo === 'confere') return { ok: h === html && s === sw, v, L, diz: h === html && s === sw ? `lista em dia: versão ${v}, ${n} arquivos${sobra}` : 'LISTA VELHA: rode node ferramentas/versao.js antes de publicar' };
  if (h !== html) fs.writeFileSync(IX, h); if (s !== sw) fs.writeFileSync(SW, s);
  return { ok: true, v, L, diz: v ? `versão ${v}: ${n} arquivos na lista de sw.js${sobra}` : 'DESLIGADO: publique e o jogo guardado se apaga nos aparelhos' };
};
const site = async u => {
  const { ok, L, v, diz } = exports.versao('confere'); if (!ok) return { ok, diz }; const F = Object.keys(L).concat('sw.js'), ruim = []; let i = 0; u = u.replace(/[^/]*$/, '');
  const leva = async () => { while (i < F.length) { const f = F[i++], r = await fetch(`${u}${f}?n=${v}`, { cache: 'no-store' }).catch(() => null), b = r && r.ok && await r.arrayBuffer(); if (!b || soma(b) !== (L[f] || soma(fs.readFileSync(SW)))) ruim.push(f); } };
  await Promise.all([leva(), leva(), leva(), leva(), leva(), leva()]); return { ok: !ruim.length, diz: ruim.length ? `NO SITE ESTÁ DIFERENTE (${ruim.length}): ${ruim.slice(0, 12).join(' ')}. Se acabou de publicar, espere uns minutos` : `site certo: ${F.length} arquivos na versão ${v}` };
};
if (require.main === module) (async () => {
  const a = process.argv.slice(2).join(' '), u = (a.match(/--site=(\S+)/) || [])[1], r = u ? await site(u) : exports.versao((a.match(/--(confere|desliga)/) || [])[1]);
  console.log(r.diz); process.exitCode = r.ok ? 0 : 1;
})();
