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

// ---------- a tela de despedida ----------
// De cima para baixo: quem a pessoa foi (js/screens.js), uma coisa para olhar (#dTop: as janelas da vida) e as portas (#dPortas).
// PORTA NOVA, de qualquer pacote:  B.PORTAS.push({ id: 'dl', order: 90, icon: '📨', t: 'Desafiar alguém', fn: G => { ... } })
//   order: de 10 em 10, na ordem da grade · t e s (uma linha, só se houver novidade) podem ser função de G · cond(G) diz se aparece
//   fn(G, botão): o toque chama. Sem fn, a porta abre ali mesmo, embaixo da fila dela, com html(G)/mount(el, G) e com os blocos de B.DEATH que LUGAR manda para o id dela
//   larga: 1 (ou função de G) ocupa a linha inteira, antes da grade · cru: o bloco de B.DEATH já é a porta, com o desenho dele
// Bloco de B.DEATH sem lugar em LUGAR cai em "O que você construiu".
const rivalDe = G => { const D = B.sys.desafio; try { return D && D.rival ? D.rival(G) : null; } catch (e) { return null; } };
const conta = (n, um, varios) => (n ? `${n} ${n === 1 ? um : varios}` : '');
B.PORTAS.push(
  { id: 'daily', order: 1, larga: 1, icon: '📅', t: 'Vida do dia', s: G => (G.daily && G.daily.done ? 'A meta foi cumprida' : 'A meta ficou para outra vida') },
  { id: 'filme', order: 2, larga: 1, cru: 1 }, { id: 'cv', order: 3, larga: 1, cru: 1 }, { id: 'gh', order: 4, larga: 1, cru: 1 },
  { id: 'ese', order: 10, icon: '🚪', t: 'E se?' },
  { id: 'retratos', order: 20, icon: '📸', t: 'Os retratos' },
  { id: 'gente', order: 30, icon: '👪', t: 'Quem ficou', s: G => { const D = B.sys.outrolado; return D && D.pode(D.doMorto(G)) ? 'e o que não contaram' : ''; } },
  { id: 'adeus', order: 40, icon: '🕯️', t: 'A despedida' },
  { id: 'feitos', order: 50, icon: '🏆', t: 'O que você construiu', s: G => [conta(((G.ln && G.ln.f) || []).length, 'lenda', 'lendas'), conta((G.achFim || []).length, 'conquista', 'conquistas')].filter(Boolean).join(' · '),
    html: G => { const L = (G.achFim || []).map(id => B.sys.ach.ALL.find(a => a.id === id)).filter(Boolean); return L.length ? `<p class="dfc"><b>${L.length === 1 ? 'Conquista' : 'Conquistas'} do último dia</b>${L.map(a => `<span>${a.icon} ${B.esc(B.gx(a.n))}</span>`).join('')}</p>` : ''; } },
  { id: 'fios', order: 60, icon: '🧵', t: 'Os fios da vida' },
  { id: 'cl', order: 70, icon: '🏘️', t: 'A sua cidade', s: G => conta(((G.cl && G.cl.nv) || []).length, 'figurinha', 'figurinhas') },
  { id: 'vida', order: 80, icon: '🗓️', t: 'Números e momentos', html: G => B.screens.numerosDaVida(G) },
  { id: 'dl', order: 90, larga: G => !!rivalDe(G), icon: '📨', t: G => (rivalDe(G) ? 'As duas vidas, lado a lado' : 'Desafiar alguém') } // só aparece com o bloco 'dl' de js/sys/desafio_tela.js
);
const LUGAR = { ld: 'gente', nr: 'topo', mt: 'topo', vs_tira: 'retratos', album: 'retratos', gb: 'retratos', lg: 'gente', lgf: 'feitos', dc: 'retratos', filme: 'filme', vi_janelas: 'topo', daily: 'daily', cv: 'cv', ln: 'feitos', cl: 'cl', funeral: 'adeus', press: 'adeus', in_cadeira: 'adeus', in_fios: 'fios', pq: 'fios', destino: 'fios', hz: 'fios', rival: 'fios', misterio: 'fios', futuro: 'fios', cr_heist: 'fios', cu: 'gente', am: 'gente', zap: 'gente', ar: 'gente', vb: 'gente', pc: 'retratos', zc: 'gente', vh: 'gente', sz: 'gente', ese: 'ese', dl: 'dl', bz: 'retratos', kx: 'fios', so: 'fios', fa_caderno: 'adeus', rd: 'retratos', gh: 'gh' };
const NOMES = { ln: 'as lendas', ql: 'a vida pronta', sz: 'o livro da família', vs_tira: 'o seu rosto em cada idade', album: 'as fotos', funeral: 'o velório', press: 'a capa do jornal', pq: 'como tudo começou', in_fios: 'o que voltou da infância', in_cadeira: 'a cadeira vazia', destino: 'o destino', hz: 'o seu signo', rival: 'o rival', misterio: 'o mistério', futuro: 'o futuro que veio', cr_heist: 'o grande golpe', cu: 'os pais', am: 'a turma', zap: 'o ZapZap', ar: 'a árvore', royal: 'o reino', politica: 'a política', sitio: 'o sítio', ciencia: 'as patentes', tube: 'o canal', ag_arquivo: 'o arquivo secreto', as_registro: 'o espaço', ml_ficha: 'a farda', mu: 'a música', hb_titles: 'os hobbies', cn: 'os cartazes', tc_time: 'o time', em: 'o negócio', vo_vida: 'o voluntariado', ob: 'o esporte', ft: 'o futebol', oficio: 'o ofício', dc: 'a casa década a década', lg: 'o caderno', lgf: 'a estrada', pc: 'os cartões-postais', fp: 'o fliperama', eq: 'as obras', zc: 'a última conversa', vh: 'as perguntas dos netos', fm_gaveta: 'a gaveta', bz: 'a rua', kx: 'a briga eterna', fa_caderno: 'o caderno do fã', rd: 'o primeiro post' };
const secaoDe = id => LUGAR[id] || 'feitos';
const txt = (x, G) => (typeof x === 'function' ? x(G) : x) || '';
const juntaE = L => (L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0] || '');
// "Deixa Juliana, os filhos Ana e Marcos e três netos.": quem está vivo e perto, no máximo três coisas
const NUM = { m: ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'], f: ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'] };
B.deixa = G => {
  const V = r => G.npcs.filter(p => p.alive && !p.away && r.includes(p.rel)), so = L => L.every(p => p.g === 'f');
  const grupo = (L, m, f, nomes) => { if (!L.length) return ''; const fem = so(L), art = fem ? 'a' : 'o', pal = fem ? f : m; return L.length === 1 ? `${art} ${pal} ${L[0].first}` : L.length <= nomes ? `${art}s ${pal}s ${juntaE(L.map(p => p.first))}` : `${NUM[fem ? 'f' : 'm'][L.length] || L.length} ${pal}s`; };
  const par = V(['conjuge', 'noivo', 'namorado'])[0], pais = V(['mae', 'pai']), ami = V(['melhoramigo', 'amigo']), bicho = V(['pet']).find(p => /^(Cachorro|Gato)$/.test(p.species)), P = [];
  if (par) P.push(par.first); P.push(grupo(V(['filho']), 'filho', 'filha', 2), grupo(V(['neto']), 'neto', 'neta', 1));
  if (P.filter(Boolean).length < 2 && pais.length) P.push(pais.length > 1 ? (so(pais) ? 'as mães' : 'os pais') : pais[0].g === 'f' ? 'a mãe' : 'o pai');
  if (P.filter(Boolean).length < 2) P.push(grupo(V(['irmao']), 'irmão', 'irmã', 1));
  if (P.filter(Boolean).length < 2) P.push(grupo(ami, 'amigo', 'amiga', 1));
  let L = P.filter(Boolean).slice(0, 3); if (bicho && L.length < 3) L.push(`${bicho.first}, que ainda espera na porta`);
  return L.length ? `Deixa ${juntaE(L)}.` : 'Deixa a luz da cozinha acesa.';
};
// a frase da lápide, quando ninguém escolheu outra: sai do que esta vida teve. Curta (duas linhas), sem inventar fato
B.frase = G => {
  const a = G.me.age, P = G.npcs, um = f => P.find(f), L = [];
  if (a < 40) return '';
  const par = um(p => p.alive && ['conjuge', 'noivo', 'namorado'].includes(p.rel)), foi = um(p => !p.alive && p.rel === 'conjuge' && (p.together || 0) >= 15), t = par ? par.together || 0 : 0;
  const fi = P.filter(p => p.rel === 'filho'), ne = um(p => p.alive && p.rel === 'neto' && p.age >= 6), ami = um(p => p.alive && p.rel === 'melhoramigo'), bi = um(p => p.alive && p.rel === 'pet' && /^(Cachorro|Gato)$/.test(p.species));
  if (t >= 25) L.push(B.pick([`Dividiu ${t} anos e um cobertor com ${par.first}.`, `${par.first} ainda dorme do lado de lá da cama.`, `Em ${t} anos, nem ${par.first} descobriu onde ia a tampa do pote.`]));
  if (!par && foi) L.push(`${foi.first} guardou o lugar.`);
  if (fi.length >= 3) L.push(`Criou ${fi.every(p => p.g === 'f') ? (NUM.f[fi.length] || fi.length) + ' filhas' : (NUM.m[fi.length] || fi.length) + ' filhos'} e ainda sobrava bolo.`);
  if (ne) L.push(`${ne.first} vai contar essas histórias tudo errado.`);
  if (ami) L.push(`${ami.first} sabe o resto da história e não conta.`);
  if (bi) L.push(bi.species === 'Gato' ? `${bi.first} não deixa ninguém sentar na poltrona.` : `${bi.first} ainda levanta a orelha quando o portão bate.`);
  { const A = B.sys && B.sys.ach; if (A && A.lapide) try { L.push(...A.lapide(G)); } catch (e) { console.error('lápide', e); } }
  if (a >= 90) L.push(`Viveu ${a} anos e nunca leu um manual.`);
  if (!par && !P.some(p => p.alive && ['filho', 'neto', 'irmao', 'mae', 'pai'].includes(p.rel))) L.push('Deixou a louça lavada e o rádio ligado baixinho.');
  return L.length ? B.pick(L) : '';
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
          // os botões da capa já estão no index.html (tx_<id>), para o toque de quem é rápido valer. Aqui eles ganham texto e destino; quem não tem lugar marcado entra na grade.
          // b.la: mora atrás de outra porta (js/sys/outra.js) · b.ja: tem coisa em andamento
          const box = document.getElementById('titleExtra');
          if (box) for (const b of B.TITLE) {
            let el = document.getElementById('tx_' + b.id); if (b.la) { if (el) el.remove(); continue; }
            if (!el) { el = document.createElement('button'); el.id = 'tx_' + b.id; el.className = 'btn'; box.appendChild(el); }
            el.innerHTML = (box.contains(el) ? `<i>${b.icon || ''}</i>` : '') + B.esc(b.t); el.classList.toggle('cp-ja', !!b.ja);
            el.onclick = () => { B.sfx('tap'); try { b.fn(); } catch (e) { console.error(e); } };
          }
        } catch (e) { console.error('ext title', e); }
        return r;
      };
      S.title._ext = true;
    }
    // tela de morte: a coisa para olhar e as portas
    const FIM = { ld: 0, ln: 1, ql: 2, vs_tira: 11, album: 12, press: 20, funeral: 25, cu: 26, rival: 27, destino: 28, misterio: 29, sitio: 31, royal: 32, politica: 33, futuro: 39, hb_titles: 80, tc_time: 81, vo_vida: 82, am: 83, vb: 84, zap: 85, ar: 90 };
    const poe = (it, onde, G) => { try { const box = document.createElement('div'); box.className = 'dx dx-' + it.d.id; box.innerHTML = it.html; onde(box); if (it.d.mount) it.d.mount(box, G); } catch (e) { console.error('ext death', it.d.id, e); } };
    const calmo = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const desenha = (root, G) => {
      const topo = root.querySelector('#dTop'), casa = root.querySelector('#dPortas'), nota = d => FIM[d.id] ?? d.order ?? 50, por = {};
      if (!topo || !casa) return;
      for (const d of B.DEATH.slice().sort((x, y) => nota(x) - nota(y))) { try { const html = d.html ? d.html(G) : ''; if (html) (por[secaoDe(d.id)] = por[secaoDe(d.id)] || []).push({ d, html }); } catch (e) { console.error('ext death', d.id, e); } }
      (por.topo || []).forEach(it => poe(it, x => topo.appendChild(x), G));
      const grade = document.createElement('div'); grade.className = 'dgr';
      let aberta = null; // uma porta aberta por vez
      const fecha = foco => { if (!aberta) return; const [b, p] = aberta; aberta = null; p.remove(); b.setAttribute('aria-expanded', 'false'); if (foco) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'center' }); } };
      const abre = (P, b, its) => {
        const era = aberta && aberta[0] === b; fecha(); if (era) return;
        const nomes = its.map(it => (it.d.sub ? it.d.sub(G) : NOMES[it.d.id])).filter(Boolean), n = nomes.length > 4 ? 3 : 4, sub = nomes.length ? juntaE(nomes.length > n ? [nomes.slice(0, n).join(', '), 'mais ' + (nomes.length - n)] : nomes) : '';
        const h = P.html ? P.html(G) : '', p = document.createElement('div'); p.className = 'dpn'; p.dataset.sec = P.id; p.setAttribute('role', 'region'); p.setAttribute('aria-label', txt(P.t, G));
        if (its.length === 1 && !h && !sub) { const d = document.createElement('div'); d.innerHTML = its[0].html; const u = d.querySelectorAll('button'); if (u.length === 1 && d.textContent.trim() === u[0].textContent.trim()) { poe(its[0], x => { d.innerHTML = ''; d.appendChild(x); }, G); return void d.querySelector('button').click(); } } // só tem um botão lá dentro: o toque na porta já vai
        p.innerHTML = `${sub ? `<p class="dpn-s">${B.esc(B.cap(sub))}</p>` : ''}${h ? `<div class="dx dx-${P.id}">${h}</div>` : ''}`;
        b.insertAdjacentElement('afterend', p); b.setAttribute('aria-expanded', 'true'); aberta = [b, p];
        if (P.mount) P.mount(p, G); its.forEach(it => poe(it, x => p.appendChild(x), G));
        const f = document.createElement('button'); f.type = 'button'; f.className = 'dfe'; f.textContent = 'Fechar'; f.onclick = () => { B.sfx('tap'); fecha(true); }; p.appendChild(f);
        b.scrollIntoView({ block: 'start', behavior: calmo() ? 'auto' : 'smooth' });
      };
      const L = B.PORTAS.slice().sort((x, y) => (x.order ?? 50) - (y.order ?? 50)), miudas = [];
      for (const P of L) {
        try {
          const its = por[P.id] || []; if ((P.cond && !P.cond(G)) || !(P.fn || its.length || (P.html && P.html(G)))) continue;
          if (P.cru) { its.forEach(it => poe(it, x => { x.className += ' dlg'; casa.appendChild(x); }, G)); continue; }
          const b = document.createElement('button'), s = txt(P.s, G); b.type = 'button'; const lg = typeof P.larga === 'function' ? P.larga(G) : P.larga; b.className = 'dpt' + (lg ? ' lg' : ''); b.dataset.porta = P.id;
          b.innerHTML = `<i aria-hidden="true">${txt(P.icon, G)}</i><span><b>${B.esc(txt(P.t, G))}</b>${s ? `<small>${B.esc(s)}</small>` : ''}</span>`;
          if (!P.fn) b.setAttribute('aria-expanded', 'false');
          b.onclick = () => { B.sfx('tap'); try { if (P.fn) P.fn(G, b); else abre(P, b, its); } catch (e) { console.error('porta', P.id, e); } };
          if (lg) casa.appendChild(b); else miudas.push(b);
        } catch (e) { console.error('porta', P.id, e); }
      }
      // a última fila nunca fica com buraco: uma porta sozinha ocupa a linha, duas dividem
      const r = miudas.length % 3; miudas.forEach((b, i) => { if (r && i >= miudas.length - r) b.classList.add('r' + r); grade.appendChild(b); });
      if (miudas.length) casa.appendChild(grade);
      const dx = root.querySelector('#dDeixa'); if (dx) { dx.textContent = B.deixa(G); dx.hidden = false; }
    };
    if (S.death && !S.death._ext) {
      const d0 = S.death;
      S.death = function (...a) {
        const r = d0.apply(this, a);
        try {
          const G = B.G, root = document.getElementById('scr-death'), dz = root && root.querySelector('.dz');
          if (G && G.dead && dz) {
            desenha(root, G);
            // a chegada é devagar só na primeira vez; qualquer toque mostra tudo
            if (dz.classList.contains('chega')) { const ES = ['pointerdown', 'click', 'wheel', 'keydown', 'scroll'], ja = e => { if (e && e.type === 'scroll' && root.scrollTop < 8) return; dz.classList.remove('chega'); const pe = dz.querySelector('.dpe'); if (e && e.type === 'pointerdown' && pe) { pe.style.pointerEvents = 'none'; setTimeout(() => { pe.style.pointerEvents = ''; }, 700); } /* quem vinha batendo no +1 não aperta "Nova vida" sem ver */ ES.forEach(k => root.removeEventListener(k, ja)); }; if (calmo()) ja(); else { ES.forEach(k => root.addEventListener(k, ja, { passive: true })); setTimeout(ja, 5200); } }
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
/* as portas largas (o filme, ficar mais um pouco) e a grade */
#dPortas{display:grid;gap:8px;margin-top:10px}
#dPortas>*{min-width:0}
.dpt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:82px;padding:9px 6px;border-radius:16px;background:rgba(255,255,255,.08);color:#fff;transition:transform .08s,background .15s}
.dpt:active{transform:scale(.97)}
.dpt i{font-style:normal;font-size:25px;line-height:1}
.dpt b{display:block;font:600 14.5px/1.15 var(--f-t);text-wrap:balance}
.dpt small{display:block;font-size:12.5px;line-height:1.2;font-weight:700;color:var(--sun);margin-top:2px}
.dpt:focus-visible,.dfe:focus-visible{outline:3px solid #ffdf9a;outline-offset:2px}
.dpt.lg,#scr-death .gh-cv:not(.gh-foi){flex-direction:row;justify-content:flex-start;text-align:left;gap:12px;min-height:64px;padding:8px 14px 8px 12px;border-radius:16px;background:rgba(255,255,255,.08)}
.dpt.lg b{font-size:16.5px}
#dPortas .dpt[aria-expanded=true]{background:var(--sun);color:var(--ink)}
.dpt[aria-expanded=true] small{color:inherit}
#scr-death .dlg>*{margin:0;max-width:none}
#scr-death .el-cartao{padding:8px 12px;gap:12px;box-shadow:inset 0 0 0 1.5px #ffc93d4d}
#scr-death .el-mini{width:44px;height:66px}
#scr-death .el-tx b{font-size:17px}
#scr-death .gh-cv:not(.gh-foi){position:relative;display:grid;grid-template-columns:44px 1fr;gap:0 12px;align-content:center}
.gh-cv:not(.gh-foi)::before{content:'💡';grid-row:1/3;align-self:center;text-align:center;font-size:25px;line-height:1}
#scr-death .gh-cv:not(.gh-foi) .gh-b1{grid-column:2;grid-row:1;min-height:0;padding:0;color:#fff;text-align:left;text-decoration:none;font-size:16.5px}
#scr-death .gh-cv:not(.gh-foi) .gh-b1::after{content:'';position:absolute;inset:0;border-radius:16px}
#scr-death .gh-cv:not(.gh-foi) span{grid-column:2;grid-row:2;font-size:14px;line-height:1.25;font-weight:700}
.dgr{display:grid;grid-template-columns:repeat(6,1fr);grid-auto-flow:row dense;gap:8px}
.dgr>.dpt{grid-column:span 2}.dgr>.dpt.r1{grid-column:1/-1;min-height:58px;flex-direction:row;gap:10px}.dgr>.dpt.r2{grid-column:span 3}
.dpn{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;padding:10px 12px 2px;border-radius:16px;background:rgba(255,255,255,.07);animation:dsurge .3s ease-out}
.dpn>.dx{width:100%;max-width:420px;min-width:0}
.dpn-s{margin:0 0 8px;font-size:13.5px;line-height:1.3;font-weight:700;opacity:.8;text-wrap:balance}
.dfc{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;margin:0 0 12px;font-size:14.5px;font-weight:700}.dfc b{width:100%;font:600 16px var(--f-t);color:var(--sun)}
`);
})();
