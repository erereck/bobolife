/* BoboLife — minijogos */
'use strict';
(function () {
const B = window.B;
const MI = B.mini = {};
const $ = id => document.getElementById(id);
const esc = B.esc;
const open = html => { $('miniCard').innerHTML = html; $('mini').classList.add('on'); $('mini').setAttribute('aria-hidden', 'false'); };
const close = () => { $('mini').classList.remove('on'); $('mini').setAttribute('aria-hidden', 'true'); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const head = (t, s) => `<h3>${esc(t)}</h3>${s ? `<p class="sub">${esc(s)}</p>` : ''}`;
const endScreen = (title, text, icon, btn = 'Continuar') => new Promise(res => {
  open(`<div class="m-ico">${icon}</div>${head(title)}<p class="m-x">${esc(text)}</p><button class="btn primary big" id="mEnd" style="width:100%">${esc(btn)}</button>`);
  $('mEnd').onclick = () => { B.sfx('tap'); close(); res(); };
});
const used = new Set();

// ---------- QUIZ ----------
MI.quiz = o => new Promise(async resolve => {
  const n = o.n || 4;
  let pool = o.pool || B.QUIZ.filter(q => !o.lvl || ((q.lvl || 1) >= o.lvl[0] && (q.lvl || 1) <= o.lvl[1]));
  if (!pool.length) pool = B.QUIZ;
  if (!pool.length) return resolve({ correct: B.rand(0, n), total: n });
  let fresh = pool.filter(q => !used.has(q.q));
  if (fresh.length < n) { pool.forEach(q => used.delete(q.q)); fresh = pool; }
  const qs = B.shuffle(fresh).slice(0, n);
  let correct = 0;
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i]; used.add(q.q);
    const ans = B.shuffle(q.a.map((t, k) => ({ t, ok: k === 0 })));
    const r = await new Promise(res => {
      const T = (o.time || 20) * 1000;
      open(`${head(o.title || 'Prova', o.sub)}<div class="prog"><i style="width:${i / qs.length * 100}%"></i></div><div class="timer"><i id="qT" style="width:100%"></i></div><p class="sub">${esc(q.cat || '')} · questão ${i + 1}/${qs.length}</p><p class="q">${esc(q.q)}</p><div class="qa">${ans.map((a, k) => `<button class="btn" data-k="${k}">${esc(a.t)}</button>`).join('')}</div>`);
      const t0 = performance.now(); let done = false, raf;
      const tick = () => { if (done) return; const left = 1 - (performance.now() - t0) / T; const el = $('qT'); if (el) el.style.width = Math.max(0, left * 100) + '%'; if (left <= 0) finish(-1); else raf = requestAnimationFrame(tick); };
      const finish = k => {
        if (done) return; done = true; cancelAnimationFrame(raf);
        const btns = $('miniCard').querySelectorAll('[data-k]');
        btns.forEach((b, j) => { b.disabled = true; if (ans[j].ok) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
        const ok = k >= 0 && ans[k].ok;
        B.sfx(ok ? 'good' : 'bad');
        setTimeout(() => res(ok), ok ? 650 : 1300);
      };
      $('miniCard').querySelectorAll('[data-k]').forEach(b => b.onclick = () => finish(+b.dataset.k));
      raf = requestAnimationFrame(tick);
    });
    if (r) correct++;
  }
  await endScreen(o.title || 'Prova', `Você acertou ${correct} de ${qs.length}.`, correct === qs.length ? '💯' : correct >= qs.length / 2 ? '📝' : '😵');
  resolve({ correct, total: qs.length });
});

// ---------- ENTREVISTA ----------
MI.interview = d => new Promise(async resolve => {
  const pool = B.INTERVIEW;
  if (!pool.length) return resolve(B.rand(-1, 2));
  const qs = B.shuffle(pool).slice(0, 2);
  let score = 0;
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const ans = B.shuffle(q.a);
    score += await new Promise(res => {
      open(`${head('Entrevista: ' + (d ? (B.jt ? B.jt(d.name) : d.name) : 'emprego'), `Pergunta ${i + 1} de ${qs.length}`)}<div class="m-ico">🧑‍💼</div><p class="q">"${esc(q.q)}"</p><div class="qa">${ans.map((a, k) => `<button class="btn" data-k="${k}">${esc(a.t)}</button>`).join('')}</div>`);
      $('miniCard').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { B.sfx('tap'); res(ans[+b.dataset.k].s || 0); });
    });
  }
  const msg = score >= 3 ? 'O entrevistador sorriu e anotou algo com entusiasmo.' : score >= 1 ? 'O entrevistador disse "interessante..."' : score >= -1 ? 'O entrevistador olhou o relógio duas vezes.' : 'O entrevistador segurou o riso. Ou o choro.';
  await endScreen('Fim da entrevista', msg, score >= 1 ? '🤝' : '😬');
  resolve(score);
});

// ---------- TIMING ----------
MI.timing = o => new Promise(async resolve => {
  const rounds = o.rounds || 1; let total = 0;
  for (let r = 0; r < rounds; r++) {
    total += await new Promise(res => {
      const zw = 24 - Math.min(10, (o.speed || 1) * 4), zx = B.rand(8, 92 - zw), pw = Math.max(5, zw / 3), px = zx + zw / 2 - pw / 2;
      open(`${head(o.title || 'Timing', o.sub)}${rounds > 1 ? `<p class="sub">Rodada ${r + 1}/${rounds}</p>` : ''}<div class="track"><div class="zone" style="left:${zx}%;width:${zw}%"></div><div class="zone perf" style="left:${px}%;width:${pw}%"></div><div class="needle" id="tN"></div></div><button class="btn primary big" id="tGo" style="width:100%">PARAR!</button>`);
      let pos = 0, dir = 1, done = false, last = performance.now();
      const sp = 60 * (o.speed || 1) * (0.9 + r * 0.15);
      const tick = t => { if (done) return; const dt = (t - last) / 1000; last = t; pos += dir * sp * dt; if (pos >= 98) { pos = 98; dir = -1; } if (pos <= 0) { pos = 0; dir = 1; } const n = $('tN'); if (n) n.style.left = pos + '%'; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      const stop = () => { if (done) return; done = true; const c = pos + 3; const s = c >= px && c <= px + pw ? 2 : c >= zx && c <= zx + zw ? 1 : 0; B.sfx(s ? 'good' : 'bad'); $('tGo').textContent = s === 2 ? 'PERFEITO! ✨' : s ? 'Boa! 👍' : 'Errou! 💥'; $('tGo').disabled = true; setTimeout(() => res(s), 750); };
      $('tGo').onclick = stop;
      const kd = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); document.removeEventListener('keydown', kd); } };
      document.addEventListener('keydown', kd);
    });
  }
  close();
  resolve(Math.round(total / rounds));
});

// ---------- SIMON ----------
MI.simon = o => new Promise(async resolve => {
  const icons = o.icons || ['🔒', '💾', '📡', '🧬', '⚡', '🛰️', '🔑', '🧱', '👾'];
  const seq = [];
  const rounds = o.rounds || 5;
  open(`${head(o.title || 'Memória', o.sub)}<p class="sub" id="sMsg">Observe...</p><div class="simon">${icons.map((ic, i) => `<button data-i="${i}" disabled>${ic}</button>`).join('')}</div>`);
  const btns = [...$('miniCard').querySelectorAll('[data-i]')];
  const lit = async i => { btns[i].classList.add('lit'); B.sfx('pop'); await wait(380); btns[i].classList.remove('lit'); await wait(140); };
  let reached = 0;
  for (let r = 0; r < rounds; r++) {
    seq.push(B.rand(0, 8));
    $('sMsg').textContent = `Observe... (nível ${r + 1}/${rounds})`;
    btns.forEach(b => b.disabled = true);
    await wait(500);
    for (const i of seq) await lit(i);
    $('sMsg').textContent = 'Sua vez! Repita a sequência.';
    btns.forEach(b => b.disabled = false);
    const ok = await new Promise(res => {
      let k = 0;
      btns.forEach(b => b.onclick = () => { const i = +b.dataset.i; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 160); if (i !== seq[k]) { B.sfx('bad'); res(false); return; } B.sfx('tap'); k++; if (k === seq.length) res(true); });
    });
    if (!ok) break;
    reached = r + 1;
  }
  await endScreen(o.title || 'Memória', reached >= rounds ? (o.win || 'Sequência completa! Acesso liberado.') : `Você chegou ao nível ${reached}.`, (o.ic || ['🔓', '🚨'])[reached >= rounds ? 0 : 1]);
  resolve(reached);
});

// ---------- LABIRINTO ----------
MI.maze = o => new Promise(resolve => {
  const N = 11;
  const g = Array.from({ length: N }, () => Array(N).fill(1));
  const carve = (x, y) => { g[y][x] = 0; for (const [dx, dy] of B.shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]])) { const nx = x + dx, ny = y + dy; if (nx > 0 && ny > 0 && nx < N - 1 && ny < N - 1 && g[ny][nx]) { g[y + dy / 2][x + dx / 2] = 0; carve(nx, ny); } } };
  carve(1, 1);
  for (let i = 0; i < 10; i++) { const x = B.rand(1, N - 2), y = B.rand(1, N - 2); if ((x + y) % 2) g[y][x] = 0; }
  let px = 1, py = 1; const ex = N - 2, ey = N - 2;
  const free = []; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (!g[y][x] && x + y > 8 && !(x === ex && y === ey)) free.push([x, y]);
  const guards = B.shuffle(free).slice(0, 3).map(([x, y]) => ({ x, y }));
  let moves = 0, done = false;
  const draw = () => {
    open(`${head(o.title || 'Fuga', o.sub)}<div class="maze" style="grid-template-columns:repeat(${N},1fr)">${g.map((row, y) => row.map((c, x) => `<div class="${c ? 'w' : ''}">${x === px && y === py ? '🏃' : x === ex && y === ey ? '🚪' : guards.some(q => q.x === x && q.y === y) ? '👮' : ''}</div>`).join('')).join('')}</div><div class="pad"><span></span><button class="btn" data-d="0,-1" aria-label="Para cima">⬆️</button><span></span><button class="btn" data-d="-1,0" aria-label="Para a esquerda">⬅️</button><button class="btn" data-d="0,1" aria-label="Para baixo">⬇️</button><button class="btn" data-d="1,0" aria-label="Para a direita">➡️</button></div><p class="sub">Movimentos: ${moves}/70</p>`);
    $('miniCard').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const [dx, dy] = b.dataset.d.split(',').map(Number); move(dx, dy); });
  };
  const end = async ok => { done = true; document.removeEventListener('keydown', kd); await endScreen(ok ? 'Você escapou!' : 'Pego!', ok ? 'Você alcançou a saída e sumiu na noite.' : 'Um guarda te agarrou pelo uniforme laranja.', ok ? '🏃' : '👮'); resolve(ok); };
  const move = (dx, dy) => {
    if (done) return;
    const nx = px + dx, ny = py + dy;
    if (g[ny] && g[ny][nx] === 0) { px = nx; py = ny; moves++; B.sfx('tap'); }
    if (px === ex && py === ey) { B.sfx('good'); return end(true); }
    if (guards.some(q => q.x === px && q.y === py)) { B.sfx('bad'); return end(false); }
    for (const q of guards) {
      const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => g[q.y + b] && g[q.y + b][q.x + a] === 0);
      const chase = opts.sort((a, b) => (Math.abs(q.x + a[0] - px) + Math.abs(q.y + a[1] - py)) - (Math.abs(q.x + b[0] - px) + Math.abs(q.y + b[1] - py)));
      const m = B.chance(0.35) ? chase[0] : B.pick(opts);
      if (m) { q.x += m[0]; q.y += m[1]; }
    }
    if (guards.some(q => q.x === px && q.y === py)) { B.sfx('bad'); return end(false); }
    if (moves >= 70) return end(false);
    draw();
  };
  const kd = e => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (m) { e.preventDefault(); move(...m); } };
  document.addEventListener('keydown', kd);
  draw();
});

// ---------- BRIGA ----------
MI.fight = o => new Promise(resolve => {
  const me = B.me();
  let hp = 100, ehp = 100, guard = false, log = `${o.name} te encara. Prepare-se!`;
  const pw = 0.7 + B.skill('luta') / 100 + me.hea / 300 + (B.trait('encrenqueiro') ? 0.15 : 0) + (B.trait('atleta') ? 0.1 : 0);
  const epw = 0.6 + (o.power || 50) / 120;
  const draw = () => open(`${head('🥊 Briga contra ' + o.name)}<div class="hp"><div>Você · ${hp}<div class="tr"><i style="width:${hp}%"></i></div></div><div>${esc(o.name)} · ${ehp}<div class="tr"><i style="width:${ehp}%;background:var(--bad)"></i></div></div></div><p class="fightlog">${esc(log)}</p><div class="qa"><button class="btn" data-a="soco">👊 Soco</button><button class="btn" data-a="chute">🦵 Chute (arriscado)</button><button class="btn" data-a="def">🛡️ Defender</button><button class="btn" data-a="fugir">🏃 Fugir</button></div>`);
  const turn = a => {
    if (a === 'fugir') { close(); return resolve(false); }
    let dmg = 0;
    if (a === 'soco') { if (B.chance(0.85)) dmg = Math.round(B.rand(8, 15) * pw); }
    if (a === 'chute') { if (B.chance(0.55)) dmg = Math.round(B.rand(16, 28) * pw); }
    guard = a === 'def';
    if (guard) hp = Math.min(100, hp + 4);
    ehp = Math.max(0, ehp - dmg);
    log = dmg ? `Você acertou ${a === 'chute' ? 'um chute' : 'um soco'}! (-${dmg})` : guard ? 'Você levantou a guarda.' : 'Você errou o golpe!';
    B.sfx(dmg ? 'pop' : 'tap');
    if (ehp <= 0) { draw(); return setTimeout(async () => { await endScreen('Vitória!', `Você nocauteou ${o.name}!`, '🏆'); resolve(true); }, 400); }
    let ed = B.chance(0.75) ? Math.round(B.rand(8, 18) * epw) : 0;
    if (guard) ed = Math.round(ed * 0.3);
    hp = Math.max(0, hp - ed);
    log += ed ? ` ${o.name} revidou! (-${ed})` : ` ${o.name} errou!`;
    if (hp <= 0) { draw(); return setTimeout(async () => { await endScreen('Derrota', `${o.name} te derrubou.`, '🤕'); resolve(false); }, 400); }
    draw(); bind();
  };
  const bind = () => $('miniCard').querySelectorAll('[data-a]').forEach(b => b.onclick = () => turn(b.dataset.a));
  draw(); bind();
});

// ---------- PÊNALTI ----------
MI.penalty = o => new Promise(async resolve => {
  const n = o.n || 5; let goals = 0;
  const zones = [['↖️', 15, 15, 'Alto, à esquerda'], ['⬆️', 50, 12, 'Alto, no meio'], ['↗️', 85, 15, 'Alto, à direita'], ['↙️', 15, 75, 'Rasteiro, à esquerda'], ['⬇️', 50, 80, 'Rasteiro, no meio'], ['↘️', 85, 75, 'Rasteiro, à direita']];
  for (let i = 0; i < n; i++) {
    const r = await new Promise(res => {
      open(`${head(o.title || 'Pênalti', o.sub)}<p class="sub">Cobrança ${i + 1}/${n} · Gols: ${goals}</p><div class="goal"><span class="gk" id="gk">🧤</span><span class="ball" id="ball">⚽</span></div><div class="zones">${zones.map((z, k) => `<button class="btn" data-z="${k}" aria-label="${z[3]}">${z[0]}</button>`).join('')}</div>`);
      $('miniCard').querySelectorAll('[data-z]').forEach(b => b.onclick = () => {
        $('miniCard').querySelectorAll('[data-z]').forEach(x => x.disabled = true);
        const z = +b.dataset.z, kz = B.rand(0, 5);
        const sk = B.skill('futebol') + (B.trait('atleta') ? 15 : 0);
        const miss = [0, 2, 3, 5].includes(z) && B.chance(0.22 - sk / 500) || (z === 1 || z === 4) && B.chance(0.04);
        const gk = $('gk'), ball = $('ball');
        gk.style.left = zones[kz][1] + '%'; gk.style.bottom = (kz < 3 ? 70 : 10) + 'px';
        ball.style.left = (miss ? (z % 3 === 0 ? -8 : z % 3 === 2 ? 108 : 50) : zones[z][1]) + '%'; ball.style.bottom = (miss && z % 3 === 1 ? 170 : z < 3 ? 100 : 25) + 'px';
        const saved = !miss && (kz === z || (Math.abs(kz - z) === 3 && B.chance(0.25)));
        const ok = !miss && !saved;
        setTimeout(() => { B.sfx(ok ? 'good' : 'bad'); b.textContent = ok ? 'GOL!' : miss ? 'FORA!' : 'DEFENDEU!'; }, 400);
        setTimeout(() => res(ok), 1200);
      });
    });
    if (r) goals++;
  }
  if (n > 1) await endScreen(o.title || 'Pênaltis', `Você marcou ${goals} de ${n}.`, goals >= n / 2 ? '⚽' : '🧤'); else close();
  resolve(goals);
});

// ---------- BLACKJACK ----------
MI.blackjack = o => new Promise(resolve => {
  const suits = ['♠', '♥', '♦', '♣'], ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  let deck = B.shuffle(suits.flatMap(s => ranks.map(r => ({ r, s }))));
  const val = h => { let v = 0, a = 0; for (const c of h) { if (c.r === 'A') { a++; v += 11; } else v += ['J', 'Q', 'K'].includes(c.r) ? 10 : +c.r; } while (v > 21 && a) { v -= 10; a--; } return v; };
  const card = (c, hide) => hide ? '<div class="card back"></div>' : `<div class="card ${'♥♦'.includes(c.s) ? 'r' : ''}">${c.r}<small>${c.s}</small></div>`;
  const P = [deck.pop(), deck.pop()], D = [deck.pop(), deck.pop()];
  let over = false;
  const draw = (msg, end) => {
    open(`${head('🃏 Blackjack', 'Aposta: ' + B.fmt(o.bet))}<p class="sub">Banca ${end ? '· ' + val(D) : ''}</p><div class="cards">${D.map((c, i) => card(c, !end && i === 1)).join('')}</div><p class="sub">Você · ${val(P)}</p><div class="cards">${P.map(c => card(c)).join('')}</div><p class="fightlog">${esc(msg || '')}</p>${end ? '<button class="btn primary big" id="bjEnd" style="width:100%">Continuar</button>' : '<div class="qa" style="grid-template-columns:1fr 1fr"><button class="btn dark" id="bjH">Pedir carta</button><button class="btn" id="bjS">Parar</button></div>'}`);
    if (end) $('bjEnd').onclick = () => { close(); resolve(end.m); };
    else { $('bjH').onclick = hit; $('bjS').onclick = stand; }
  };
  const finish = (msg, m) => { over = true; B.sfx(m > 1 ? 'good' : m === 1 ? 'tap' : 'bad'); draw(msg, { m }); };
  const hit = () => { if (over) return; P.push(deck.pop()); B.sfx('pop'); if (val(P) > 21) return finish('Estourou! A banca leva.', 0); if (val(P) === 21) return stand(); draw(); };
  const stand = () => {
    if (over) return;
    while (val(D) < 17) D.push(deck.pop());
    const p = val(P), d = val(D);
    if (d > 21) return finish('A banca estourou! Você ganhou!', 2);
    if (p > d) return finish('Você ganhou!', 2);
    if (p === d) return finish('Empate.', 1);
    finish('A banca ganhou.', 0);
  };
  if (val(P) === 21) return finish('BLACKJACK! 🎉', 2.5);
  draw();
});

// ---------- CAÇA-NÍQUEL ----------
MI.slots = o => new Promise(resolve => {
  const S = ['🍒', '🍋', '🔔', '⭐', '💎', '7️⃣'];
  open(`${head('🎰 Caça-níquel', 'Aposta: ' + B.fmt(o.bet))}<div class="slots"><div class="spin">❔</div><div class="spin">❔</div><div class="spin">❔</div></div><p class="fightlog" id="slM">Girando...</p><button class="btn primary big" id="slEnd" style="width:100%" disabled>...</button>`);
  const reels = [...$('miniCard').querySelectorAll('.slots div')];
  let luck = B.trait('sortudo') ? 0.06 : 0;
  const res = [B.pick(S), B.pick(S), B.pick(S)];
  // sorte salva a aposta (vira um par, que devolve o valor) em vez de forçar trinca: antes o sortudo tinha retorno esperado de 186%
  if (B.chance(luck) && res[0] !== res[1] && res[1] !== res[2] && res[0] !== res[2]) res[1] = res[0];
  const iv = setInterval(() => reels.forEach((r, i) => { if (r.classList.contains('spin')) r.textContent = B.pick(S); }), 70);
  reels.forEach((r, i) => setTimeout(() => { r.classList.remove('spin'); r.textContent = res[i]; B.sfx('pop'); if (i === 2) { clearInterval(iv); done(); } }, 700 + i * 450));
  const done = () => {
    let m = 0, msg = 'Nada. A máquina riu de você.';
    if (res[0] === res[1] && res[1] === res[2]) { m = res[0] === '7️⃣' ? 50 : res[0] === '💎' ? 20 : 8; msg = m >= 20 ? 'JACKPOT!!! 🎉🎉🎉' : 'Três iguais! Prêmio!'; }
    else if (res[0] === res[1] || res[1] === res[2] || res[0] === res[2]) { m = 1; msg = 'Dois iguais. Você recuperou a aposta.'; }
    B.sfx(m > 1 ? 'good' : m ? 'tap' : 'bad');
    if (m >= 20) B.confetti(140);
    $('slM').textContent = msg;
    const b = $('slEnd'); b.disabled = false; b.textContent = 'Continuar'; b.onclick = () => { close(); resolve(m); };
  };
});

// ---------- ROLETA ----------
MI.roulette = o => new Promise(resolve => {
  const red = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  open(`${head('🎡 Roleta', 'Aposta: ' + B.fmt(o.bet))}<div class="m-ico" id="rlN" style="font:700 60px var(--f-t)">?</div><div class="qa"><button class="btn" data-b="r" style="background:#d4362b;color:#fff">🔴 Vermelho (2x)</button><button class="btn dark" data-b="p">⚫ Preto (2x)</button><button class="btn good" data-b="z">🟢 Zero (36x)</button></div><p class="fightlog" id="rlM"></p>`);
  $('miniCard').querySelectorAll('[data-b]').forEach(btn => btn.onclick = () => {
    $('miniCard').querySelectorAll('[data-b]').forEach(x => x.disabled = true);
    const pick = btn.dataset.b, n = B.rand(0, 36);
    let k = 0; const iv = setInterval(() => { $('rlN').textContent = B.rand(0, 36); B.sfx('tap'); if (++k > 18) { clearInterval(iv); end(); } }, 90);
    const end = () => {
      const col = n === 0 ? 'z' : red.includes(n) ? 'r' : 'p';
      $('rlN').textContent = n; $('rlN').style.color = col === 'r' ? '#d4362b' : col === 'z' ? '#14a39a' : '';
      const m = col === pick ? (pick === 'z' ? 36 : 2) : 0;
      B.sfx(m ? 'good' : 'bad');
      $('rlM').textContent = m ? 'Você ganhou!' : 'Não foi dessa vez.';
      setTimeout(() => { close(); resolve(m); }, 1400);
    };
  });
});
})();
