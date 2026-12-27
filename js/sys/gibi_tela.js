/* BoboLife — O gibi da sua vida (prefixo gb_): onde ele aparece. Sem popup e sem linha de diário.
   Despedida e lápide: a edição completa. Ficha > Lembranças: uma edição a cada dez anos, com as antigas guardadas.
   A página de quem se foi mora em B.meta.cemetery[i].gb (as 12 mais novas); em vida nada é guardado. */
'use strict';
(function () {
const B = window.B, GB = B.sys && B.sys.gibi, EL = B.sys && B.sys.filme;
if (!GB || !GB.monta || !B.addMenu) return;
const DOM = typeof document !== 'undefined' && !!document.createElementNS, esc = s => B.esc(s), UI = () => B.ui, V = 1, folha = v => (UI().sheetOpen && !UI().sheetOpen() ? UI().open(v) : UI().push(v));
const vale = F => !!F && F.v === V && Array.isArray(F.q);
// ---------- de onde vem cada edição ----------
GB.viva = (G, n) => GB.monta(G, { ed: n, de: n > 1 ? n * 10 - 9 : 0, ate: n * 10 });
const lapide = G => (B.meta.cemetery || []).find(q => q.name === B.name(G.me) && q.died === G.year);
let ult = null; GB.doMorto = G => { // monta uma vez e guarda na lápide
  const l = lapide(G); if (l && vale(l.gb)) return l.gb; const k = B.name(G.me) + G.birthYear + G.me.age; if (!ult || ult.k !== k) ult = { k, F: GB.monta(G) };
  if (l) { l.gb = ult.F; let n = 0; for (const q of B.meta.cemetery) if (q.gb && ++n > 12) delete q.gb; B.saveMeta(); } return ult.F;
};
GB.daLapide = l => { // lápide de antes do gibi: o elenco do filme e as lembranças que sobraram
  if (vale(l.gb)) return l.gb; const [first, ...r] = String(l.name || 'Alguém').split(' '), age = l.age || 0, ps = ((l.el && l.el.e) || []).map((p, i) => ({ id: 'gl' + i, first: p.n, g: p.g, av: p.av || {}, rel: p.r, species: p.pt, _d: p.d || 0, age: Math.max(1, (p.x != null ? p.x : age) - (p.d || 0)), alive: p.x == null, deathYear: p.x != null ? l.born + p.x : 0, bond: 60 }));
  const G = { me: { first, last: r.join(' '), g: l.g || 'm', age, av: l.av || {} }, birthYear: l.born, year: l.died, cpi: 1, moments: (l.moments || []).slice(), npcs: ps, hist: [], jobsHad: [], record: [], flags: {}, career: {}, country: 'BR', dead: { cause: '' } };
  return GB.monta(G, { solto: n => ps.find(p => p.first === n) || null });
};
// ---------- guardar e mandar ----------
let DL; const guarda = async (F, bt) => {
  if (bt.disabled) return; const T0 = bt.textContent, fim = () => { bt.disabled = false; bt.textContent = T0; }, diz = (t, i) => UI().toast && UI().toast(t, i || '🗞️'); bt.disabled = true; bt.textContent = 'Imprimindo…';
  try {
    if (DL === undefined) { DL = null; try { if (window.claude && window.claude.use) DL = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 4000, null))]); } catch (e) { DL = null; } }
    try { await Promise.race([Promise.all(['600 24px Fredoka', '700 24px Fredoka', '700 24px Nunito', '800 24px Nunito'].map(s => document.fonts.load(s))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
    const cv = await GB.tela(F), bl = await new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('vazia'))), 'image/png')); if (!bt.isConnected) return; fim();
    const nome = `gibi-${F.n.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase() || 'bobolife'}-${F.fim ? F.a : F.ed}.png`, u = URL.createObjectURL(bl); let arq = null, pode = false;
    try { arq = new File([bl], nome, { type: 'image/png' }); pode = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [arq] })); } catch (e) { pode = false; }
    const link = !(window.claude && window.claude.use);
    folha(() => ({ title: 'O gibi em imagem', items: [{ html: `<div class="gb-bt">${pode ? '<button type="button" class="btn primary" data-m>Mandar para alguém</button>' : ''}${DL || link ? `<button type="button" class="btn${pode ? '' : ' primary'}" data-s>Salvar a imagem</button>` : ''}</div><p class="gb-dica">Segurar o dedo na página também salva.</p><img class="gb-img" src="${u}" alt="${esc(GB.pagina(F).alt)}">` }], mount: el => {
      const em = (q, f) => { const b = el.querySelector(q); if (b) b.onclick = () => { B.sfx('tap'); f(); }; };
      em('[data-m]', async () => { try { await navigator.share({ files: [arq], text: B.convida(`🗞️ ${F.n} ${F.t[1]}. Saiu o meu gibi.`) }); } catch (e) { } });
      em('[data-s]', async () => { if (DL) { try { await DL.save({ filename: nome, data: bl }); diz('Gibi guardado'); } catch (e) { if (!e || e.code !== 'declined') diz('Não deu. Segure o dedo na página.'); } return; } const a = document.createElement('a'); a.href = u; a.download = nome; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); diz('Gibi guardado nos downloads'); });
    } }));
  } catch (e) { console.error('gibi imagem', e); if (bt.isConnected) fim(); diz('A gráfica engasgou. Tente de novo.', '⚠️'); }
};
// ---------- a tela ----------
const RO = ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª', '7ª', '8ª', '9ª', '10ª', '11ª', '12ª'];
GB.abre = (pega, G, n) => { // pega(): a página; com G, dá para folhear as edições antigas
  let F, ed = n; const total = n, monta = () => { F = pega(ed); }; try { monta(); } catch (e) { console.error('gibi', e); } if (!F) { if (UI().toast) UI().toast('Esta edição esgotou. Tente de novo.', '🗞️'); return; }
  folha(() => ({ title: G ? 'O gibi da sua vida' : 'O gibi de ' + F.n, items: [{ html: `${G && total > 1 ? `<div class="gb-ed" role="group" aria-label="Edições">${Array.from({ length: total }, (_, i) => `<button type="button" class="${i + 1 === ed ? 'on' : ''}" data-ed="${i + 1}" aria-pressed="${i + 1 === ed}" aria-label="${RO[i] || i + 1} edição, até os ${(i + 1) * 10} anos">Nº ${i + 1}</button>`).join('')}</div>` : ''}<div class="gb-pg">${GB.svg(F)}</div><div class="gb-bt"><button type="button" class="btn primary" data-g>Guardar como imagem</button></div>` }], mount: el => {
    const liga = () => { const b = el.querySelector('[data-g]'); if (b) b.onclick = () => { B.sfx('tap'); guarda(F, b); }; };
    el.querySelectorAll('[data-ed]').forEach(b => { b.onclick = () => { ed = +b.dataset.ed; B.sfx('tap'); try { monta(); } catch (e) { console.error('gibi', e); } el.querySelector('.gb-pg').innerHTML = GB.svg(F); el.querySelectorAll('[data-ed]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }; }); liga();
    // a letra do gibi chega depois numa conexão lenta: mede de novo
    if (DOM && document.fonts && document.fonts.load && !GB._f) { const s = ['600 12px Fredoka', '700 12px Nunito'], ja = s.every(x => { try { return document.fonts.check(x); } catch (e) { return true; } }); if (ja) GB._f = 1; else Promise.all(s.map(x => document.fonts.load(x))).then(() => { GB._f = 1; const p = el.querySelector('.gb-pg'); if (p && p.isConnected) p.innerHTML = GB.svg(F); }).catch(() => { }); }
  } }));
};
// ---------- despedida ----------
if (B.DEATH) B.DEATH.push({ id: 'gb', order: 11, sub: () => 'o gibi', html: G => { try { const F = GB.doMorto(G); return `<button type="button" class="gb-card" id="gbVer"><span class="gb-mini" aria-hidden="true"><b>gibi</b><i></i><i></i><i></i><i></i></span><span class="gb-tx"><small>O gibi da sua vida</small><b>${esc(F.n)} ${esc(F.t[1])}</b><span>${F.ch[0] ? 'Nesta edição: ' + esc(F.ch[0].replace(/^(A|O|As|Os|Um|Uma) /, x => x.toLowerCase())) : 'Edição completa'}</span></span></button>`; } catch (e) { console.error('gibi fim', e); return ''; } }, mount: el => { const b = el.querySelector('#gbVer'); if (b) b.onclick = () => { B.sfx('tap'); GB.abre(() => GB.doMorto(B.G)); }; } });
const lapides = () => { const SC = B.screens; if (!SC || !SC.viewGrave || SC.viewGrave._gb) return; const v0 = SC.viewGrave, v1 = l => { const v = v0(l); if (l && v && v.items && !v.items.some(i => i && i._gb)) { const i = v.items.findIndex(x => x && x._el); v.items.splice(i + 1, 0, { _gb: 1, icon: '🗞️', t: 'Ler o gibi', s: vale(l.gb) ? B.cap(l.gb.t[1]) : 'Achado numa caixa de mudança', go: true, fn: () => GB.abre(() => GB.daLapide(l)) }); } return v; }; SC.viewGrave = Object.assign(v1, v0, { _gb: true }); };
lapides(); if (DOM) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lapides); else setTimeout(lapides, 0); } B.on('newLife', () => { lapides(); }, 95);
// ---------- em vida ----------
const eds = G => Math.min(12, Math.floor(G.me.age / 10)), deVida = G => { const n = eds(G); if (n) GB.abre(e => GB.viva(G, e), G, n); };
B.addMenu('me', { id: 'gb', order: 46, min: 10, prison: true, space: true, busca: 'gibi gibis quadrinhos hq revista história página imagem', item: G => ({ icon: '🗞️', t: 'O gibi da sua vida', s: eds(G) > 1 ? `Nº ${eds(G)} nas bancas · ${eds(G)} edições` : 'Saiu o número 1', go: true, fn: () => deVida(G) }) });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'gb', de: ['me', 'gb'], tela: /^O gibi da sua vida$/, ja: () => false, ok: G => (G.me.age >= 20 && G.me.age % 10 < 2 ? 2 : 0),
  t: [G => `Chegou pelo correio um gibi com o seu nome na capa. É o número ${eds(G)}. Os anteriores vieram junto, com a conta.`, () => 'Na banca da esquina tem um gibi que conta a sua vida. Quem mostrou foi a vizinha, que já leu.'] });
if (B.css) B.css(`
.gb-pg{margin:4px auto 12px;max-width:480px;border-radius:6px;overflow:hidden;box-shadow:0 3px 14px #0004}.gb-pg svg{display:block;width:100%;height:auto}
.gb-img{display:block;width:100%;max-width:480px;margin:0 auto;border-radius:6px;-webkit-touch-callout:default}
.gb-bt{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 8px}.gb-bt .btn{min-height:46px;flex:1 1 180px;max-width:320px}.gb-dica{text-align:center;font-size:14px;font-weight:700;opacity:.8;margin:0 0 10px}
.gb-ed{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:none}.gb-ed::-webkit-scrollbar{display:none}.gb-ed button{flex:none;min-height:44px;min-width:60px;padding:0 12px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--tx);font:700 15px var(--f-t)}.gb-ed button.on{background:#ffd23f;color:#1e1b2e;border-color:#1e1b2e}
.gb-card{display:flex;align-items:center;gap:12px;width:100%;max-width:420px;margin:6px auto 12px;padding:10px 12px;border:3px solid #1e1b2e;border-radius:12px;background:#ffd23f;color:#1e1b2e;text-align:left;cursor:pointer;font:inherit}.gb-card:active{transform:scale(.985)}
.gb-mini{flex:none;width:58px;height:80px;display:grid;grid-template:26px 1fr 1fr/1fr 1fr;gap:3px;padding:3px;border:2px solid #1e1b2e;background:#fffdf4;transform:rotate(-4deg);box-shadow:2px 3px 0 #1e1b2e}.gb-mini b{grid-column:1/3;background:#c4291f;color:#fff;font:700 11px/26px var(--f-t);text-align:center;overflow:hidden;text-transform:uppercase}.gb-mini i{background:#5bc0eb}.gb-mini i:nth-of-type(2){background:#ffd23f}.gb-mini i:nth-of-type(3){background:#7fd08a}.gb-mini i:nth-of-type(4){background:#c59bf0}
.gb-tx{flex:1;min-width:0}.gb-tx small{display:block;font-size:13px;font-weight:800}.gb-tx b{display:block;font:700 18px/1.2 var(--f-t);margin:2px 0;text-wrap:balance}.gb-tx span{display:block;font-size:14px;font-weight:700}
`);
})();
