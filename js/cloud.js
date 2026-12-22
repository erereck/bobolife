/* BoboLife — save na nuvem (documentos privados por pessoa, quando a plataforma oferece) */
'use strict';
(function () {
const B = window.B;
const CL = B.cloud = { ready: false, state: 'off', last: 0, timer: 0, busy: false, pending: false };
const SAVE = 'bobolife.save.v1', META = 'bobolife.meta.v1';

const slim = g => {
  if (!g) return null;
  const s = Object.assign({}, g);
  s._queue = []; s._deltas = {};
  if (s.log && s.log.length > 45) s.log = s.log.slice(0, 1).concat(s.log.slice(-44));
  if (s.yr) s.yr = { acts: {} };
  if (JSON.stringify(s).length > 450000 && s.log) s.log = s.log.slice(0, 1).concat(s.log.slice(-15));
  return s;
};

let tries = 0;
const init = async () => {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') { if (++tries < 20) setTimeout(init, 600); return; }
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    CL.db = db; CL.base = 'data/users/' + id + '/';
    CL.ready = true; CL.state = 'on';
    await pull();
  } catch (e) { CL.state = 'erro'; }
};
setTimeout(init, 0);

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

const pull = async () => {
  try {
    const [sv, mt] = await withTimeout(Promise.all([CL.db.doc(CL.base + 'bobolife').get(), CL.db.doc(CL.base + 'bobometa').get()]), 10000);
    // meta: mescla conquistas e cemitério
    if (mt && mt.exists) {
      const cm = JSON.parse(mt.data().m || 'null');
      if (cm) {
        const lm = B.meta;
        lm.ach = Object.assign({}, cm.ach || {}, lm.ach || {});
        const seen = new Set((lm.cemetery || []).map(l => l.name + l.died));
        lm.cemetery = (lm.cemetery || []).concat((cm.cemetery || []).filter(l => !seen.has(l.name + l.died))).sort((a, b) => (b.died || 0) - (a.died || 0)).slice(0, 60);
        lm.lives = Math.max(lm.lives || 0, cm.lives || 0);
        lm.challenges = Object.assign({}, cm.challenges || {}, lm.challenges || {});
        lm.tut = lm.tut || cm.tut;
        // chaves de pacotes (vida do dia, recordes do fliperama...): mescla rasa, local prevalece
        const isO = v => v && typeof v === 'object' && !Array.isArray(v);
        for (const k of Object.keys(cm)) { if (['ach', 'cemetery', 'lives', 'challenges', 'tut', 'settings'].includes(k)) continue; if (lm[k] === undefined) lm[k] = cm[k]; else if (isO(lm[k]) && isO(cm[k])) lm[k] = Object.assign({}, cm[k], lm[k]); }
        B.saveMeta();
      }
    }
    // save: fica com o mais recente
    if (sv && sv.exists) {
      const d = sv.data();
      const local = B.store.get(SAVE, null);
      const lt = (local && local.savedAt) || 0;
      if (d.t > lt + 2000 && !(B.G && B.ui && B.ui.cur === 'game')) {
        const g = JSON.parse(d.g || 'null');
        if (g && g.me) { g.savedAt = d.t; B.store.set(SAVE, g); CL.restored = true; }
      }
    }
    CL.state = 'on';
    if (B.ui && B.ui.cur === 'title' && B.screens) B.screens.title();
  } catch (e) { CL.state = e && e.message === 'timeout' ? 'lento' : 'erro'; }
};

const push = async () => {
  if (!CL.ready) return;
  if (CL.busy) { CL.pending = true; return; }
  CL.busy = true;
  try {
    const t = Date.now();
    const g = B.G ? slim(B.G) : null;
    const jobs = [CL.db.doc(CL.base + 'bobometa').set({ t, m: JSON.stringify(B.meta) })];
    if (g) { g.savedAt = t; jobs.push(CL.db.doc(CL.base + 'bobolife').set({ t, g: JSON.stringify(g) })); }
    // sem vida carregada (tela inicial) NÃO quer dizer sem vida salva: só apaga da nuvem quando o jogador apagou de propósito
    else if (CL.cleared && !B.store.get(SAVE, null)) { CL.cleared = false; jobs.push(CL.db.doc(CL.base + 'bobolife').delete().catch(() => { CL.cleared = true; })); }
    await withTimeout(Promise.all(jobs), 15000);
    CL.last = t; CL.state = 'on';
  } catch (e) { CL.state = 'erro'; }
  CL.busy = false;
  if (CL.pending) { CL.pending = false; CL.timer = setTimeout(push, 3000); }
};
CL.pull = () => pull(); CL.push = () => push();
CL.schedule = () => { if (!CL.ready) return; clearTimeout(CL.timer); CL.timer = setTimeout(push, 4000); };

// marca hora do save local e agenda envio
const origSave = B.save, origClear = B.clearSave, origMeta = B.saveMeta;
B.save = () => { if (B.G) { B.G.savedAt = Date.now(); CL.cleared = false; } origSave(); CL.schedule(); };
B.clearSave = () => { origClear(); CL.cleared = true; CL.schedule(); };
B.saveMeta = () => { origMeta(); CL.schedule(); };
CL.label = () => ({ on: '☁️ Salvo na sua conta (privado)', lento: '☁️ Nuvem lenta — salvando só neste aparelho', erro: '☁️ Nuvem indisponível — salvando só neste aparelho', off: '💾 Salvo só neste navegador' })[CL.state] || '💾 Salvo só neste navegador';
})();
