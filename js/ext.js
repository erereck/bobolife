/* BoboLife — ponte de extensões: injeta itens de pacotes (B.addMenu) nas telas existentes */
'use strict';
(function () {
const B = window.B;

// js/sys/menus.js organiza a tela pronta (seções, dobras, busca); sem ele, ou se der erro, a tela sai como sempre saiu
const arruma = (where, v, arg) => { const M = B.sys && B.sys.menus; if (!M || !M.arrange) return v; try { return M.arrange(where, v, arg) || v; } catch (e) { console.error('menus', where, e); return v; } };
const OFFWORLD = ['acts', 'fun', 'crazy', 'mind', 'bets', 'assets', 'crime', 'career', 'people'];
const wrapV = (obj, key, where) => {
  if (!obj || typeof obj[key] !== 'function' || obj[key]._ext) return;
  const f = obj[key];
  const w = function (...a) {
    const G = B.G;
    // longe da Terra (missão a Marte): ações terrestres ficam indisponíveis
    if (G && G.space && G.space.away && !G.prison && OFFWORLD.includes(where)) {
      return arruma(where, { title: { assets: 'Bens', career: 'Carreira', people: 'Pessoas' }[where] || 'Ações', items: [{ empty: where === 'career' ? '🚀 Emprego, estudos e carreiras na Terra ficam para a volta.' : where === 'people' ? '🚀 Sua família e seus amigos estão a milhões de km. Dá pra mandar mensagem pelo ZapZap ou um recado pelo Programa Espacial.' : '🚀 Você está longe da Terra, numa missão espacial. Balada, shopping e churrasco esperam a sua volta.' }, ...B.menuItems(where, a[0], 'top'), ...B.menuItems(where, a[0])] }, a[0]);
    }
    const v = f.apply(this, a);
    try {
      if (v && Array.isArray(v.items)) {
        const ex = B.menuItems(where, a[0]); if (ex.length) v.items.push(...ex);
        const top = B.menuItems(where, a[0], 'top');
        if (top.length) { let i = v.items.findIndex((it, k) => k > 0 && it && it.h); if (i < 0) i = v.items.length; v.items.splice(i, 0, ...top); }
      }
    } catch (e) { console.error('ext', where, e); }
    return arruma(where, v, a[0]);
  };
  w._ext = true; obj[key] = w;
};
const wrapA = (obj, key, where) => {
  if (!obj || typeof obj[key] !== 'function' || obj[key]._ext) return;
  const f = obj[key];
  const w = function (...a) {
    if (where === 'person' && B.away()) return [{ note: '🚀 Você está longe da Terra. Por enquanto, só dá pra falar por mensagem.' }, ...B.menuItems(where, a[0], 'top'), ...B.menuItems(where, a[0])];
    const v = f.apply(this, a);
    try { if (Array.isArray(v)) { const ex = B.menuItems(where, a[0]).concat(B.menuItems(where, a[0], 'top')); if (ex.length) v.push(...ex); } } catch (e) { console.error('ext', where, e); }
    return arruma(where, v, a[0]);
  };
  w._ext = true; obj[key] = w;
};

B.extApply = () => {
  const s = B.sys || {};
  wrapV(s.acts, 'view', 'acts');
  wrapV(s.acts, 'viewFun', 'fun');
  wrapV(s.acts, 'viewCrazy', 'crazy');
  wrapV(s.acts, 'viewMind', 'mind');
  wrapV(s.acts, 'viewBets', 'bets');
  wrapV(s.career, 'view', 'career');
  wrapV(s.assets, 'view', 'assets');
  wrapV(s.people, 'view', 'people');
  wrapA(s.people, 'actionsFor', 'person');
  wrapV(s.health, 'view', 'health');
  wrapV(s.crime, 'view', 'crime');
  wrapV(s.fame, 'view', 'social');
  wrapV(s.money, 'view', 'bank');
  const S = B.screens;
  if (S) {
    wrapV(S, 'menu', 'menu');
    wrapV(S, 'sheetMe', 'me');
    wrapV(S, 'viewCfg', 'cfg');
    // tela inicial: botões extras
    if (S.title && !S.title._ext) {
      const t0 = S.title;
      S.title = function (...a) {
        const r = t0.apply(this, a);
        try {
          const box = document.getElementById('titleExtra');
          if (box) {
            box.innerHTML = B.TITLE.map((b, i) => `<button class="btn ghost" data-tx="${i}">${b.icon || ''} ${B.esc(b.t)}</button>`).join('');
            box.hidden = !B.TITLE.length;
            box.querySelectorAll('[data-tx]').forEach(el => el.onclick = () => { B.sfx('tap'); try { B.TITLE[+el.dataset.tx].fn(); } catch (e) { console.error(e); } });
          }
        } catch (e) { console.error('ext title', e); }
        return r;
      };
      S.title._ext = true;
    }
    // tela de morte: blocos extras antes dos botões finais
    if (S.death && !S.death._ext) {
      const d0 = S.death;
      S.death = function (...a) {
        const r = d0.apply(this, a);
        try {
          const G = B.G, root = document.getElementById('scr-death');
          const slot = root && root.querySelector('#dExtra');
          const anchor = root && (root.querySelector('#dBio') || root.querySelector('#dNew'));
          if (G && G.dead && anchor && B.DEATH.length) {
            const list = B.DEATH.slice().sort((x, y) => (x.order ?? 50) - (y.order ?? 50));
            for (const d of list) {
              try {
                const html = d.html ? d.html(G) : '';
                if (!html) continue;
                const box = document.createElement('div');
                box.className = 'dx dx-' + d.id;
                box.innerHTML = html;
                if (slot) slot.appendChild(box); else anchor.parentNode.insertBefore(box, anchor);
                if (d.mount) d.mount(box, G);
              } catch (e) { console.error('ext death', d.id, e); }
            }
          }
        } catch (e) { console.error('ext death', e); }
        return r;
      };
      S.death._ext = true;
    }
  }
};
B.extApply();
})();
