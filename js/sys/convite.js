/* BoboLife — o que sai do jogo para um amigo: texto copiado e imagem mandada ou guardada. O endereço mora em js/core.js (B.URL, B.ONDE, B.MARCA).
   Nada é enviado sozinho: ou o jogador cola onde quiser, ou escolhe com quem na janela de compartilhar do aparelho.
   B.convida(texto)            o texto mais uma linha que explica o jogo para quem nunca viu, e o endereço
   B.copia(texto, dito, ícone) copia; se o navegador não deixar (é o caso do artefato), abre o texto já marcado
   B.assina(canvas)            a mesma imagem com uma faixa embaixo dizendo de onde veio
   B.mandaImg(imagem, nome, frase)  'mandou' | 'baixou' | 'viu' | '' (desistiu). Canvas sai assinado; blob sai como está */
'use strict';
(function () {
const B = window.B, UI = () => B.ui;
const LINHA = ['Aconteceu no BoboLife: uma vida inteira por partida, de graça, no navegador. Viva a sua:', 'Foi no BoboLife, onde uma vida inteira cabe na fila do banco. A sua começa aqui:', 'Nada disso existiu: é o BoboLife, um jogo de viver a vida toda num celular. Sua vez:'];
B.convida = t => { t = String(t || '').trim(); return `${t}${t ? '\n\n' : ''}${LINHA[t.length % LINHA.length]}\n${B.URL}`; };

B.copia = async (t, dito, ic) => {
  if (typeof document === 'undefined') return false;
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { }
  if (!ok) try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); ok = document.execCommand('copy'); a.remove(); } catch (e) { }
  if (ok) { if (dito) UI().toast(dito, ic || '📋'); return true; }
  setTimeout(() => { const a = document.getElementById('cvTx'); if (a) { a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length); } }, 350);
  await UI().modal({ icon: '📋', title: 'Copie daqui', html: `<p style="margin:0 0 8px">O aparelho não deixou copiar sozinho. O texto já está marcado.</p><textarea id="cvTx" readonly aria-label="Texto para copiar" style="width:100%;height:34vh;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--tx);padding:10px;font:600 15px/1.4 var(--f-b);resize:none;user-select:text;-webkit-user-select:text">${B.esc(t)}</textarea>`, choices: [{ t: 'Fechar' }] });
  return false;
};

B.assina = cv => {
  const w = cv.width, h = Math.round(w * 0.066), s = document.createElement('canvas'), x = s.getContext('2d'), F = "Fredoka,Nunito,'Trebuchet MS',sans-serif", a = 'BoboLife', b = '  ' + B.ONDE; s.width = w; s.height = cv.height + h;
  x.drawImage(cv, 0, 0); x.fillStyle = '#1e1b2e'; x.fillRect(0, cv.height, w, h); let z = w * 0.037; const mede = () => { x.font = `600 ${z}px ${F}`; return [x.measureText(a).width, x.measureText(b).width]; };
  let [p, q] = mede(); if (p + q > w * 0.94) { z *= w * 0.94 / (p + q); [p, q] = mede(); } const y = cv.height + h / 2 + z * 0.35, e = (w - p - q) / 2; x.fillStyle = '#ffc83d'; x.fillText(a, e, y); x.fillStyle = '#fff'; x.fillText(b, e + p, y); return s;
};

let DL; // no artefato, a página pede ao claude.ai para salvar; se ele não souber, sobra segurar o dedo na imagem
const pede = async () => { if (DL === undefined) { DL = null; try { if (window.claude && window.claude.use) DL = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 4000, null))]); } catch (e) { DL = null; } } return DL; };
B.mandaImg = async (im, nome, frase) => {
  if (im && im.getContext) { const cv = B.assina(im); im = await new Promise(r => cv.toBlob(r, 'image/png')); } if (!im) throw new Error('imagem vazia');
  let arq = null; try { arq = new File([im], nome, { type: im.type }); } catch (e) { }
  try { if (arq && navigator.share && navigator.canShare && matchMedia('(pointer: coarse)').matches && navigator.canShare({ files: [arq] })) { await navigator.share({ files: [arq], text: B.convida(frase) }); return 'mandou'; } } catch (e) { if (e && e.name === 'AbortError') return ''; }
  const u = URL.createObjectURL(im); setTimeout(() => URL.revokeObjectURL(u), 9e4);
  if (window.claude || window.top !== window) {
    const d = await pede(), i = await UI().modal({ icon: '', title: 'A imagem está pronta', html: `<img src="${u}" alt="" style="display:block;max-width:100%;max-height:52vh;margin:0 auto;border-radius:10px;-webkit-touch-callout:default"><p style="margin:10px 0 0">Segure o dedo na imagem para guardar ou mandar.</p>`, choices: (d ? [{ t: 'Salvar', cls: 'primary' }] : []).concat({ t: 'Fechar' }) });
    if (d && i === 0) try { await d.save({ filename: nome, data: im }); return 'baixou'; } catch (e) { if (!e || e.code !== 'declined') UI().toast('Não deu. Segure o dedo na imagem.', '🖼️'); } return 'viu';
  }
  const a = document.createElement('a'); a.href = u; a.download = nome; a.rel = 'noopener'; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); return 'baixou';
};
})();
