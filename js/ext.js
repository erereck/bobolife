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
        if (top.length) { let i = v.items.findIndex((it, k) => k > 0 && it && it.h && !it.fixo); if (i < 0) i = v.items.length; v.items.splice(i, 0, ...top); }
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

// tela de morte: o que fica à vista e o que abre ao toque. Pacote novo sem lugar aqui cai em "O que você construiu".
const SECOES = [['ese', '🚪', 'E se?'], ['retratos', '📸', 'Os retratos'], ['feitos', '🏆', 'O que você construiu'], ['fios', '🧵', 'Os fios da vida'], ['adeus', '🕯️', 'A despedida'], ['gente', '👪', 'Quem ficou']];
const LUGAR = { vs_tira: 'retratos', album: 'retratos', lg: 'gente', lgf: 'feitos', dc: 'retratos', filme: 'topo', vi_janelas: 'topo', daily: 'topo', cv: 'topo', ln: 'topo', cl: 'topo', funeral: 'adeus', press: 'adeus', in_cadeira: 'adeus', in_fios: 'fios', pq: 'fios', destino: 'fios', rival: 'fios', misterio: 'fios', futuro: 'fios', cr_heist: 'fios', cu: 'gente', am: 'gente', zap: 'gente', ar: 'gente', vb: 'gente', pc: 'retratos', zc: 'gente', vh: 'gente', sz: 'gente', ese: 'ese', bz: 'retratos', kx: 'fios', so: 'fios', fa_caderno: 'adeus', rd: 'retratos', gh: 'topo' };
const NOMES = { sz: 'o livro da família', vs_tira: 'o seu rosto em cada idade', album: 'as fotos', funeral: 'o velório', press: 'a capa do jornal', pq: 'como tudo começou', in_fios: 'o que voltou da infância', in_cadeira: 'a cadeira vazia', destino: 'o destino', rival: 'o rival', misterio: 'o mistério', futuro: 'o futuro que veio', cr_heist: 'o grande golpe', cu: 'os pais', am: 'a turma', zap: 'o ZapZap', ar: 'a árvore', royal: 'o reino', politica: 'a política', sitio: 'o sítio', ciencia: 'as patentes', tube: 'o canal', ag_arquivo: 'o arquivo secreto', as_registro: 'o espaço', ml_ficha: 'a farda', mu: 'a música', hb_titles: 'os hobbies', cn: 'os cartazes', tc_time: 'o time', em: 'o negócio', vo_vida: 'o voluntariado', ob: 'o esporte', ft: 'o futebol', oficio: 'o ofício', dc: 'a casa década a década', lg: 'o caderno', lgf: 'a estrada', pc: 'os cartões-postais', fp: 'o fliperama', eq: 'as obras', zc: 'a última conversa', vh: 'as perguntas dos netos', fm_gaveta: 'a gaveta', bz: 'a rua', kx: 'a briga eterna', fa_caderno: 'o caderno do fã', rd: 'o primeiro post' };
const secaoDe = id => LUGAR[id] || 'feitos';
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
    const FIM = { daily: 5, vs_tira: 11, album: 12, press: 20, funeral: 25, cu: 26, rival: 27, destino: 28, misterio: 29, sitio: 31, royal: 32, politica: 33, futuro: 39, hb_titles: 80, tc_time: 81, vo_vida: 82, am: 83, vb: 84, zap: 85, ar: 90 };
    if (S.death && !S.death._ext) {
      const d0 = S.death;
      S.death = function (...a) {
        const r = d0.apply(this, a);
        try {
          const G = B.G, root = document.getElementById('scr-death');
          const slot = root && root.querySelector('#dExtra');
          const anchor = root && (root.querySelector('#dBio') || root.querySelector('#dNew'));
          if (G && G.dead && anchor && B.DEATH.length) {
            const nota = d => FIM[d.id] ?? d.order ?? 50, list = B.DEATH.slice().sort((x, y) => nota(x) - nota(y));
            const por = {};
            for (const d of list) {
              try { const html = d.html ? d.html(G) : ''; if (html) (por[secaoDe(d.id)] = por[secaoDe(d.id)] || []).push({ d, html }); } catch (e) { console.error('ext death', d.id, e); }
            }
            const poe = (it, onde) => {
              try { const box = document.createElement('div'); box.className = 'dx dx-' + it.d.id; box.innerHTML = it.html; onde(box); if (it.d.mount) it.d.mount(box, G); } catch (e) { console.error('ext death', it.d.id, e); }
            };
            const topo = root.querySelector('#dTop');
            (por.topo || []).forEach(it => poe(it, x => topo ? topo.appendChild(x) : anchor.parentNode.insertBefore(x, anchor)));
            for (const [id, icon, t] of SECOES) {
              const its = por[id]; if (!its || !slot) continue;
              const nomes = its.map(it => (it.d.sub ? it.d.sub(G) : NOMES[it.d.id])).filter(Boolean), resto = nomes.length - 3;
              const s1 = nomes.slice(0, resto > 0 ? 3 : 4), sub = s1.length ? (resto > 0 ? s1.join(', ') + ' e mais ' + resto : s1.length > 1 ? s1.slice(0, -1).join(', ') + ' e ' + s1[s1.length - 1] : s1[0]) : '';
              const sec = document.createElement('details'); sec.className = 'dsec'; sec.dataset.sec = id;
              sec.innerHTML = `<summary><i>${icon}</i><span><b>${t}</b><small>${B.esc(sub.charAt(0).toUpperCase() + sub.slice(1))}</small></span></summary><div class="dsec-c"></div>`;
              let feito = false;
              sec.addEventListener('toggle', () => { if (feito || !sec.open) return; feito = true; const c = sec.querySelector('.dsec-c'); its.forEach(it => poe(it, x => c.appendChild(x))); });
              slot.appendChild(sec);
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
B.css(`
.dx-mais{width:100%;max-width:420px;margin:4px 0 14px;background:rgba(255,255,255,.07);border-radius:16px;text-align:left}
.dx-mais>summary{list-style:none;cursor:pointer;min-height:48px;padding:10px 40px 10px 14px;position:relative;display:flex;flex-direction:column;justify-content:center;gap:2px}
.dx-mais>summary::-webkit-details-marker{display:none}
.dx-mais>summary b{font:600 16px var(--f-t);color:var(--sun)}
.dx-mais>summary small{opacity:.75;font-weight:700;font-size:12.5px}
.dx-mais>summary::after{content:'';position:absolute;right:18px;top:50%;width:8px;height:8px;border:solid var(--sun);border-width:0 2.5px 2.5px 0;transform:translateY(-70%) rotate(45deg)}
.dx-mais[open]>summary::after{transform:translateY(-30%) rotate(225deg)}
.dx-mais>.dx{padding:0 12px;max-width:none}
.dx-mais>.dx:last-child{padding-bottom:8px}
`);
})();
