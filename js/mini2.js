/* BoboLife — minijogos extras (mini2): memória, ritmo, digitação, pescaria, corrida, jokenpô e dardos + Fliperama do Bairro */
'use strict';
(function () {
const B = window.B;
const MI = B.mini = B.mini || {};
const M2 = B.m2 = B.m2 || {};
const L = M2.L = {};          // lógica pura (testável sem DOM)
const RND = () => Math.random();
const esc = s => B.esc(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = v => { v = +v; return isFinite(v) ? v : 0; };
const obj = o => (o && typeof o === 'object' ? o : {});
const fmtS = s => s.toFixed(1).replace('.', ',') + ' s';
const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);
const gw = (m, f) => (B.G && B.G.me ? B.g(m, f) : m);
const money = v => (B.G ? B.fmt(B.price(v)) : 'R$ ' + Math.round(v));
const pk = a => a[Math.floor(Math.random() * a.length)];

// =====================================================================
// CSS (prefixo m2-) — reutiliza .mini/.mini-card/.btn/.timer/.prog/.m-ico/.m-x de app.css
// =====================================================================
B.css(`
.mini-card .m2{position:relative;text-align:center}
.mini-card .m2 h3{margin:0 40px 4px;line-height:1.25}
.m2-x{position:absolute;top:-12px;right:-10px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font:700 18px var(--f-t);color:var(--tx2);z-index:3;touch-action:manipulation}
.m2-x:active{background:var(--bg2)}
.m2-hud{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font:600 14px var(--f-t);color:var(--tx2);margin:0 2px 8px}
.m2-hud b{color:var(--tx);font-weight:700}
.m2-msg{min-height:24px;font-weight:800;font-size:15px;line-height:1.3;margin:6px 0 8px;color:var(--tx)}
.m2-msg.good{color:var(--good)}.m2-msg.bad{color:var(--bad)}
.m2-big{width:100%;touch-action:manipulation}
.m2-kb{font-size:12px!important;margin:6px 0 0!important}
@media (hover:none){.m2-kb{display:none}}
.m2-res{display:grid;gap:6px;margin:0 0 14px;text-align:left}
.m2-res div{display:flex;align-items:center;gap:10px;background:var(--bg2);border-radius:12px;padding:8px 12px;font-weight:700;font-size:15px}
.m2-res div span{font-size:24px;line-height:1}
.m2-res div b{margin-left:auto;font-family:var(--f-t);white-space:nowrap}
.m2-cd{position:absolute;inset:0;display:grid;place-items:center;font:700 60px var(--f-t);color:#fff;pointer-events:none;text-shadow:0 4px 0 #1e1b2e,2px 0 0 #1e1b2e,-2px 0 0 #1e1b2e,0 -2px 0 #1e1b2e;z-index:4}
.m2-cd.go,.m2-fb.go{animation:m2-pop .3s ease-out}
.m2-fb{position:absolute;left:0;right:0;top:58%;font:700 21px var(--f-t);pointer-events:none;color:var(--tx);text-shadow:0 2px 0 var(--bg);z-index:3}
.m2-fb.good{color:var(--good)}.m2-fb.bad{color:var(--bad)}
@keyframes m2-shake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@keyframes m2-pop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}

/* memória */
.m2-mem{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:340px;margin:4px auto 2px;-webkit-user-select:none;user-select:none}
.m2-mem button{position:relative;aspect-ratio:1;min-height:48px;border-radius:14px;background:var(--tom);border:3px solid var(--ink);box-shadow:0 3px 0 var(--ink);display:grid;place-items:center;padding:0;touch-action:manipulation;transition:background .15s}
.m2-mem button::after{content:'?';position:absolute;inset:0;display:grid;place-items:center;color:#fff;font:700 26px var(--f-t)}
.m2-mem button span{font-size:clamp(24px,8vw,34px);line-height:1;opacity:0;transform:scale(.3);transition:opacity .12s,transform .2s}
.m2-mem button.up{background:var(--card)}
.m2-mem button.up::after{content:none}
.m2-mem button.up span{opacity:1;transform:none}
.m2-mem button.ok{background:rgba(20,163,154,.28);border-color:var(--teal);box-shadow:0 3px 0 var(--teal)}
.m2-mem button.no{animation:m2-shake .3s}

/* ritmo */
.m2-rh{-webkit-touch-callout:none;position:relative;display:grid;grid-template-columns:repeat(3,1fr);height:min(44vh,320px);min-height:220px;background:var(--bg2);border:3px solid var(--ink);border-radius:16px;overflow:hidden;touch-action:none;margin:2px 0 8px;-webkit-user-select:none;user-select:none}
.m2-ln{position:relative;height:100%;transition:background .1s}
.m2-ln+.m2-ln{border-left:2px dashed var(--line)}
.m2-ln.fl{background:rgba(255,200,61,.22)}
.m2-tg{position:absolute;left:50%;top:84%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;border:3px dashed var(--tx2);opacity:.55;pointer-events:none}
.m2-hl{position:absolute;left:0;right:0;top:84%;height:4px;margin-top:-2px;background:var(--tom);opacity:.75;pointer-events:none}
.m2-nt{position:absolute;left:50%;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid var(--ink);display:grid;place-items:center;font:700 22px var(--f-t);color:#1e1b2e;will-change:transform;pointer-events:none}
.m2-c0{background:var(--sun);color:#1e1b2e}.m2-c1{background:#0f8277;color:#fff}.m2-c2{background:var(--tom-d);color:#fff}
.m2-nt.hit{animation:m2-hit .22s ease-out forwards}
.m2-nt.miss{opacity:.3}
@keyframes m2-hit{to{opacity:0;scale:1.8}}
.m2-pads{-webkit-touch-callout:none;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;-webkit-user-select:none;user-select:none}
.m2-pads button{min-height:62px;border-radius:14px;border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink);font:700 24px var(--f-t);touch-action:none;transition:transform .06s,box-shadow .06s}
.m2-pads button.on{transform:translateY(3px);box-shadow:0 1px 0 var(--ink)}

/* digitação */
.m2-phr{font:600 21px/1.3 var(--f-t);background:var(--bg2);border-radius:14px;padding:14px 10px;margin:6px 0 10px;min-height:62px;display:grid;place-items:center;overflow-wrap:anywhere}
.m2-in{display:block;width:100%;min-height:52px;border-radius:14px;border:3px solid var(--ink);background:var(--card);padding:10px 12px;font:600 18px var(--f-b);color:var(--tx);text-align:center;outline:none;-webkit-user-select:text;user-select:text}
.m2-in.ok{border-color:var(--good)}
.m2-in.bad{border-color:var(--bad);animation:m2-shake .2s}
.m2-typing .prog{margin:10px 0 4px}

/* pescaria */
.m2-pond{position:relative;height:200px;border-radius:16px;border:3px solid var(--ink);overflow:hidden;touch-action:manipulation;margin:4px 0 6px;background:linear-gradient(#9be3ff 0 34%,#3aa3e0 34% 100%);-webkit-user-select:none;user-select:none;cursor:pointer}
.m2-sun{position:absolute;left:12px;top:8px;font-size:26px;line-height:1}
.m2-reed{position:absolute;bottom:2px;font-size:30px;line-height:1}
.m2-line{position:absolute;left:60%;top:0;width:2px;height:44%;margin-left:-1px;background:rgba(30,27,46,.55)}
.m2-bob{position:absolute;left:60%;top:44%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid #1e1b2e;background:linear-gradient(#ff5a4e 0 50%,#fff 50%);transition:top .15s}
.m2-bob.fl{animation:m2-float 1.8s ease-in-out infinite}
.m2-bob.nib{animation:m2-nib .18s ease-in-out 2}
.m2-bob.bite{top:57%}
@keyframes m2-float{50%{margin-top:-7px}}
@keyframes m2-nib{50%{margin-top:-4px}}
.m2-ring{position:absolute;left:60%;top:47%;width:64px;height:18px;margin:-9px 0 0 -32px;border:2px solid rgba(255,255,255,.75);border-radius:50%;animation:m2-ring 1.8s ease-out infinite;pointer-events:none}
@keyframes m2-ring{from{transform:scale(.4);opacity:1}to{transform:scale(1.6);opacity:0}}
.m2-alert{position:absolute;left:60%;top:8%;width:60px;margin-left:-30px;font:700 44px/1 var(--f-t);color:#fff;text-shadow:0 3px 0 #1e1b2e;animation:m2-pop .25s ease-out}
.m2-catch{position:absolute;left:0;right:0;top:50%;margin-top:-40px;font-size:64px;line-height:80px;animation:m2-pop .35s ease-out}

/* corrida */
.m2-road{-webkit-touch-callout:none;position:relative;height:min(44vh,320px);min-height:220px;background:#55506a;border:3px solid var(--ink);border-radius:16px;overflow:hidden;touch-action:none;margin:2px 0 8px;-webkit-user-select:none;user-select:none}
.m2-road::before,.m2-road::after{content:'';position:absolute;top:-40px;bottom:0;width:4px;margin-left:-2px;background:repeating-linear-gradient(#fff 0 20px,transparent 20px 40px);opacity:.7;animation:m2-road .45s linear infinite;pointer-events:none}
.m2-road::before{left:33.333%}.m2-road::after{left:66.666%}
@keyframes m2-road{to{transform:translateY(40px)}}
.m2-car,.m2-ob{position:absolute;left:0;width:33.333%;display:grid;place-items:center;pointer-events:none;line-height:1}
.m2-car{top:80%;height:14%;font-size:40px;transition:transform .1s ease-out;z-index:2}
.m2-car.hurt{animation:m2-blink .16s steps(2) 6}
@keyframes m2-blink{50%{opacity:.2}}
.m2-ob{top:0;height:11%;font-size:32px;will-change:transform}
.m2-ob.hit{opacity:.35}
.m2-lomb{display:block;width:80%;height:46%;border-radius:8px;border:2px solid #1e1b2e;background:repeating-linear-gradient(45deg,#ffc83d 0 8px,#1e1b2e 8px 16px)}
.m2-arrows{-webkit-touch-callout:none;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.m2-arrows .btn{min-height:56px;font-size:24px;touch-action:none}

/* jokenpô */
.m2-foe{display:flex;align-items:center;gap:10px;text-align:left;background:var(--bg2);border-radius:14px;padding:8px 10px;margin:2px 0 8px}
.m2-face{font-size:40px;line-height:1;flex:none}
.m2-foe b{display:block;font:600 16px var(--f-t)}
.m2-foe small{display:block;color:var(--tx2);font-weight:700;font-size:13px;line-height:1.3}
.m2-sc{font:700 30px/1.1 var(--f-t);margin:2px 0}
.m2-sc small{display:block;font:800 11px var(--f-b);color:var(--tx2);letter-spacing:.6px;margin-top:2px}
.m2-arena{display:flex;justify-content:center;align-items:center;gap:14px;margin:8px 0 2px;-webkit-user-select:none;user-select:none}
.m2-arena div{width:90px;height:90px;border-radius:22px;background:var(--bg2);border:3px solid var(--ink);display:grid;place-items:center;font-size:50px;line-height:1;transition:opacity .2s}
.m2-arena .m2-hf span{display:inline-block;transform:scaleX(-1)}
.m2-vs{font:700 16px var(--f-t);color:var(--tx2)}
.m2-arena div.sh{animation:m2-bump .27s ease-in-out 3}
@keyframes m2-bump{50%{transform:translateY(-12px)}}
.m2-arena div.win{border-color:var(--good);box-shadow:0 0 0 3px var(--good)}
.m2-arena div.lose{opacity:.5}
.m2-jokenpo .m2-msg{min-height:42px}
.m2-hands{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.m2-hands .btn{min-height:76px;flex-direction:column;gap:2px;font-size:34px;padding:6px;touch-action:manipulation;line-height:1}
.m2-hands .btn small{font:700 13px var(--f-b)}

/* dardos */
.m2-dz{position:relative;height:240px;border-radius:16px;border:3px solid var(--ink);overflow:hidden;touch-action:manipulation;margin:4px 0 6px;background:repeating-linear-gradient(90deg,#8a5a3b 0 22px,#7a4f33 22px 44px);-webkit-user-select:none;user-select:none;cursor:crosshair}
.m2-board{position:absolute;left:50%;top:50%;width:124px;height:124px;margin:-62px 0 0 -62px;border-radius:50%;border:4px solid #1e1b2e;box-shadow:0 4px 0 rgba(0,0,0,.35);background:radial-gradient(circle closest-side,#ff5a4e 0 12%,#ffc83d 12% 32%,#fff 32% 56%,#14a39a 56% 80%,#1e1b2e 80% 100%);will-change:transform}
.m2-aim{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px #1e1b2e;pointer-events:none;z-index:2}
.m2-aim::before,.m2-aim::after{content:'';position:absolute;left:50%;top:50%;background:#fff}
.m2-aim::before{width:2px;height:40px;margin:-20px 0 0 -1px}
.m2-aim::after{width:40px;height:2px;margin:-1px 0 0 -20px}
.m2-pin{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#1e1b2e;border:2px solid #fff;box-shadow:0 2px 3px rgba(0,0,0,.5);animation:m2-pop .2s ease-out;z-index:1}
.m2-darts .m2-fb{color:#fff;text-shadow:0 2px 0 #1e1b2e;top:12%}

/* fliperama (tela do menu) */
.m2-arc{position:relative;margin:2px 0 12px;padding:14px 12px;border-radius:18px;background:var(--plum);color:#fff;text-align:center;border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink);overflow:hidden}
.m2-arc b{display:block;font:700 21px var(--f-t);color:var(--sun);letter-spacing:1px;text-shadow:2px 2px 0 var(--tom)}
.m2-arc small{display:block;margin-top:4px;font-weight:700;font-size:13px;opacity:.9}
.m2-led{display:flex;justify-content:space-between;margin:0 0 8px}
.m2-led i{width:8px;height:8px;border-radius:50%;background:var(--sun);animation:m2-led 1s steps(2) infinite}
.m2-led i:nth-child(even){background:var(--tom);animation-delay:.5s}
@keyframes m2-led{50%{opacity:.25}}
`);

// =====================================================================
// LÓGICA PURA
// =====================================================================
L.shuffle = (a, rnd = RND) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
L.pickW = (arr, wf, rnd = RND) => {
  const ws = arr.map(x => Math.max(0, wf(x))); const tot = ws.reduce((s, x) => s + x, 0);
  let r = rnd() * tot;
  for (let i = 0; i < arr.length; i++) { r -= ws[i]; if (r < 0) return arr[i]; }
  return arr[arr.length - 1];
};

// --- memória ---
L.MEM = ['🥥', '🍍', '🌽', '🧀', '🥟', '☕', '🦜', '🐒', '⚽', '🥁', '🩴', '🍉', '🌶️', '🎸', '🐊', '🦥', '🍌', '🐢', '🪁', '🥭'];
L.memDeck = (pairs, rnd = RND) => { const ids = L.shuffle(L.MEM.map((_, i) => i), rnd).slice(0, pairs); return L.shuffle(ids.concat(ids), rnd); };
L.memScore = (done, secs, errors, pairs) => (!done ? 0 : (errors <= pairs && secs <= pairs * 5) ? 2 : 1);
L.memPts = (done, secs, errors, found) => (done ? Math.max(10, Math.round(1000 - secs * 12 - errors * 30)) : found * 15);

// --- ritmo ---
L.RH_PERF = 90; L.RH_GOOD = 170;
L.rhChart = (dur, bpm, diff, lead, rnd = RND) => {
  const half = 60000 / bpm / 2, out = [];
  let last = -1e9, lastLane = -1;
  for (let k = 0; k * half <= dur; k++) {
    const t = lead + k * half, prog = k * half / dur, on = k % 2 === 0;
    const p = on ? 0.6 + 0.3 * prog : (0.08 + 0.3 * prog) * diff;
    if (t - last < 200 || rnd() >= p) continue;
    let lane = Math.floor(rnd() * 3);
    if (lane === lastLane && rnd() < 0.55) lane = (lane + 1 + Math.floor(rnd() * 2)) % 3;
    out.push({ t: Math.round(t), lane });
    last = t; lastLane = lane;
  }
  return out;
};
L.rhJudge = dt => { const a = Math.abs(dt); return a <= L.RH_PERF ? 2 : a <= L.RH_GOOD ? 1 : 0; };
L.rhScore = (perf, good, total, empty) => (total ? clamp(Math.round(100 * (perf + 0.8 * good) / total - Math.min(40, empty * 0.5)), 0, 100) : 0);

// --- digitação ---
L.PHRASES = ['Bom dia, grupo!', 'Segue em anexo.', 'Reunião que podia ser e-mail', 'Funciona na minha máquina', 'Não é bug, é feature', 'Desliga e liga de novo', 'Conforme e-mail anterior', 'Vou alinhar com o time', 'Sextou com deploy', 'Cadê o café?', 'O Wi-Fi caiu de novo', 'Quem comeu meu iogurte?', 'Planilha final versão 2', 'É urgente pra ontem', 'Me vê um pão de queijo', 'Ctrl C, Ctrl V', 'Vamos pensar fora da caixa', 'Esqueci a senha de novo', 'O Pix caiu na conta', 'Bateu a meta do trimestre', 'Bora de home office', 'Café, código e boleto', 'Quem marcou reunião às 18h?', 'Fulano saiu da conversa'];
L.norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim();
L.prefixLen = (a, b) => { let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++; return k; };
L.typeLimit = (chars, time) => (num(time) ? clamp(num(time), 10, 90) : clamp(chars / 1.25 + 6, 25, 60)) * 1000;  // ms; ~1,25 letra/s termina
L.typeScore = (done, chars, secs) => (!done ? 0 : chars / Math.max(0.5, secs) >= 2.3 ? 2 : 1);
L.wpm = (chars, secs) => Math.round(chars / 5 / Math.max(0.5, secs) * 60);

// --- pescaria ---
L.FISH = [
  { n: 'Bota velha', i: '🥾', v: 1, w: 13, win: 1100, junk: 1 },
  { n: 'Chinelo (só o pé esquerdo)', i: '🩴', v: 1, w: 9, win: 1100, junk: 1 },
  { n: 'Lata de sardinha vazia', i: '🥫', v: 0, w: 7, win: 1100, junk: 1 },
  { n: 'Lambari', i: '🐟', v: 8, w: 22, win: 850 },
  { n: 'Tilápia', i: '🐟', v: 22, w: 20, win: 750 },
  { n: 'Baiacu mal-humorado', i: '🐡', v: 14, w: 8, win: 700 },
  { n: 'Traíra', i: '🐟', v: 35, w: 9, win: 650 },
  { n: 'Tambaqui', i: '🐠', v: 60, w: 7, win: 600 },
  { n: 'Tucunaré', i: '🐠', v: 90, w: 5, win: 520 },
  { n: 'Celular de alguém (ainda liga!)', i: '📱', v: 120, w: 1.2, win: 900, junk: 1 },
  { n: 'Pirarucu lendário', i: '🦈', v: 400, w: 1.5, win: 430, rare: 1 }
];
L.fishPick = (luck, rnd = RND) => L.pickW(L.FISH, f => f.w * (luck > 0 && f.v >= 60 ? 1 + luck : 1) * (luck < 0 && f.junk ? 1 - luck : 1), rnd);

// --- corrida ---
L.RACE_OBS = [
  { i: '🕳️', n: 'buraco', m: 'Caiu num buraco! A suspensão mandou lembranças.' },
  { i: '🐄', n: 'vaca', m: 'Muuu! Uma vaca atravessou sem olhar.' },
  { i: '', n: 'lombada', m: 'Quebra-molas sem placa! Bateu a cabeça no teto.' },
  { i: '🚧', n: 'obra', m: 'Obra da prefeitura! Está ali desde 2019.' },
  { i: '🐕', n: 'cachorro', m: 'Um caramelo te encarou e você foi parar no mato.' },
  { i: '🛒', n: 'carrinho', m: 'Carrinho de mercado desgovernado!' }
];
L.CAR = [0.80, 0.94];  // faixa vertical do carro (fração da altura da pista) — casa com top:80%;height:14% no CSS
L.OBH = 0.11;          // altura de um obstáculo
L.raceRow = (prog, rnd = RND) => { const two = rnd() < 0.18 + 0.3 * prog; return L.shuffle([0, 1, 2], rnd).slice(0, two ? 2 : 1).sort((a, b) => a - b); };
L.raceHit = y => y + L.OBH > L.CAR[0] + 0.01 && y < L.CAR[1] - 0.01;
L.raceSpeed = prog => 0.55 + 0.5 * prog;   // alturas de pista por segundo
L.raceGap = prog => 900 - 380 * prog;      // ms entre fileiras
L.raceScore = (hits, finished) => (!finished ? 0 : hits === 0 ? 2 : 1);
L.racePts = (dodged, coins, hits, finished) => Math.max(0, dodged * 10 + coins * 25 + (finished ? 100 : 0) - hits * 20);

// --- jokenpô ---
L.JK = [['✊', 'Pedra'], ['✋', 'Papel'], ['✌️', 'Tesoura']];
L.JK_TIE = ['Empate! Pensaram igual.', 'Empatou! De novo!', 'Mesma mão? Coincidência...'];
L.jkRes = (a, b) => (a === b ? 0 : (a - b + 3) % 3 === 1 ? 1 : -1);  // 1 = a vence
L.jkBeat = m => (m + 1) % 3;                                          // jogada que vence m
L.jkFoe = (style, hist, rnd = RND) => {
  const r3 = () => Math.floor(rnd() * 3), last = hist[hist.length - 1];
  switch (style) {
    case 'rock': return rnd() < 0.65 ? 0 : r3();
    case 'copy': return last && rnd() < 0.8 ? last.me : r3();
    case 'counter': return last && rnd() < 0.75 ? L.jkBeat(last.me) : r3();
    case 'cycle': return rnd() < 0.9 ? hist.length % 3 : r3();
    case 'freq': {
      if (hist.length < 2 || rnd() < 0.3) return r3();
      const c = [0, 0, 0]; hist.forEach(h => c[h.me]++);
      return L.jkBeat(c.indexOf(Math.max(...c)));
    }
    default: return r3();
  }
};
L.FOES = [
  { n: 'Tio do Pavê', i: '🧔', st: 'rock', tip: 'Dizem que ele confia demais na pedra. "É pavê ou pa comê?"', w: ['Pedra! Firme igual pavê de geladeira.', 'O tio ainda tá com tudo!'], l: ['Papel? Isso é coisa de sobrinho!', 'Foi sorte, hein!'] },
  { n: 'Vó Zefa', i: '👵', st: 'copy', tip: 'A vó adora repetir a jogada que você acabou de fazer.', w: ['A vó ainda tá em forma!', 'Toma, que é de graça!'], l: ['Ai, a vista já não ajuda...', 'Deixei você ganhar, viu?'] },
  { n: 'Coach Quântico', i: '🧘', st: 'counter', tip: 'Ele "lê sua energia" e joga o que venceria a sua última jogada.', w: ['Eu manifestei essa vitória.', 'Sua energia estava previsível.'], l: ['Isso foi um aprendizado, não uma derrota.', 'O universo está me testando.'] },
  { n: 'Robô do Banco', i: '🤖', st: 'cycle', tip: 'Programado em 1998. Sempre na mesma ordem: pedra, papel, tesoura...', w: ['VITÓRIA COMPUTADA. TENHA UM BOM DIA.', 'BIP BOP. SALDO POSITIVO.'], l: ['ERRO 404: VITÓRIA NÃO ENCONTRADA.', 'REINICIANDO... AGUARDE NA LINHA.'] },
  { n: 'Criança de 7 anos', i: '🧒', st: 'random', tip: 'Totalmente imprevisível. E chora se perder.', w: ['GANHEI! GANHEI! GANHEI!', 'Você joga igual minha avó!'], l: ['Não valeu! Foi sem querer!', 'Buáááá! Mãe!'] },
  { n: 'Malandro da Esquina', i: '😎', st: 'freq', tip: 'Repara no que você mais joga e se aproveita.', w: ['Malandragem é ler o adversário.', 'Já tava escrito.'], l: ['Hoje você tá com sorte, hein.', 'Deixa quieto, foi o vento.'] }
];

// --- dardos ---
L.DART_R = 58;  // raio útil do alvo em px (124px - borda de 4px)
L.dartPts = d => (d <= 0.12 ? 50 : d <= 0.32 ? 25 : d <= 0.56 ? 15 : d <= 0.8 ? 10 : d <= 1 ? 5 : 0);
L.osc = (ph, ax, ay) => ({ x: ax * Math.sin(ph), y: ay * Math.sin(ph * 1.6 + 1.3) });

// =====================================================================
// MOTOR DE SESSÃO — abre #mini, garante fechamento e resolução da Promise
// =====================================================================
const doc = () => (typeof document !== 'undefined' ? document : null);
const byId = id => { const d = doc(); return d && d.getElementById ? d.getElementById(id) : null; };
const pnow = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const sfx = k => { try { B.sfx(k); } catch (e) { } };
const vib = n => { try { if (B.meta.settings.vibrate && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(n); } catch (e) { } };
let AC = null;
const tone = (f, d = 0.12, type = 'triangle', v = 0.05) => {
  if (B.som) return B.som.tone(f, d, type, v); // um motor de som para o jogo inteiro (js/sys/conforto.js)
  try {
    if (!B.meta.settings.sound) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    AC = AC || new C(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.03);
  } catch (e) { }
};
// toque imediato (pointerdown) + clique de teclado/leitor de tela (detail 0)
const tapBind = (el, fn) => {
  if (!el) return;
  el.onpointerdown = e => { if (e.button > 0) return; if (e.cancelable) e.preventDefault(); fn(e); };
  el.onclick = e => { if (!e.detail) fn(e); };
};

M2.last = null;     // { game, pts, at, quit?, list? } — pontuação "de fliperama" da última partida
let CUR = null;
M2.active = () => !!CUR;
M2.closeAll = () => { if (CUR) CUR.quit(); };

const session = (name, opt, setup) => new Promise(resolve => {
  const ov = byId('mini'), root = byId('miniCard'), fb = opt.fallback;
  if (!ov || !root) { resolve(fb); return; }   // sem DOM (ex.: testes) → resultado neutro
  if (CUR) CUR.quit();
  const d = doc();
  const S = { name, done: false, timers: new Set(), offs: [], raf: 0, onKey: null, onQuit: null, root };
  CUR = S;
  S.report = (pts, extra) => { M2.last = Object.assign({ game: name, pts: Math.max(0, Math.round(num(pts))), at: Date.now() }, extra || {}); };
  S.end = v => {
    if (S.done) return;
    S.done = true;
    S.timers.forEach(id => clearTimeout(id)); S.timers.clear();
    if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0;
    S.offs.forEach(f => { try { f(); } catch (e) { } }); S.offs = [];
    if (CUR === S) CUR = null;
    try { const a = d.activeElement; if (a && a !== d.body && root.contains(a)) a.blur(); } catch (e) { }
    ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true');
    // quem ainda estava batendo o dedo quando o jogo fechou não pode apertar o que ficou atrás dele
    const ate = pnow() + 300, barra = e => { if (e.isTrusted && pnow() < ate) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); } }, EV = ['pointerdown', 'click'];
    EV.forEach(k => window.addEventListener(k, barra, true)); setTimeout(() => EV.forEach(k => window.removeEventListener(k, barra, true)), 320);
    resolve(v === undefined ? fb : v);
  };
  S.quit = () => { let v = fb; try { if (S.onQuit) v = S.onQuit(); } catch (e) { console.error('mini2', e); } S.end(v); };
  S.fail = e => { console.error('mini2 ' + name, e); S.quit(); };
  S.guard = fn => function (...a) { if (S.done) return undefined; try { return fn.apply(this, a); } catch (e) { S.fail(e); return undefined; } };
  S.after = (ms, fn) => { const g = S.guard(fn); const id = setTimeout(() => { S.timers.delete(id); if (!S.done) g(); }, ms); S.timers.add(id); return id; };
  S.cancel = id => { if (id) { clearTimeout(id); S.timers.delete(id); } };
  S.loop = fn => {
    if (S.raf) cancelAnimationFrame(S.raf);
    const g = S.guard(fn);
    const step = t => { if (S.done) return; S.raf = requestAnimationFrame(step); g(t); };
    S.raf = requestAnimationFrame(step);
  };
  S.stopLoop = () => { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; };
  S.listen = (el, ev, fn, o) => { if (!el || !el.addEventListener) return; const g = S.guard(fn); el.addEventListener(ev, g, o); S.offs.push(() => el.removeEventListener(ev, g, o)); };
  S.tap = (el, fn) => tapBind(el, S.guard(fn));
  // relógio do jogo: pausa sozinho quando a aba/app fica em segundo plano
  S.restart = () => { S.t0 = pnow(); S.pz = 0; S.pzAt = d.hidden ? S.t0 : 0; };
  S.clock = () => (S.pzAt || pnow()) - S.t0 - S.pz;
  S.restart();
  S.listen(d, 'visibilitychange', () => {
    if (d.hidden) { if (!S.pzAt) S.pzAt = pnow(); }
    else if (S.pzAt) { S.pz += pnow() - S.pzAt; S.pzAt = 0; }
  });
  // teclado: captura antes dos atalhos do jogo (Esc fecha o painel, espaço envelhece etc.)
  S.listen(window, 'keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); S.quit(); return; }
    if (S.onKey && S.onKey(e) === true) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  S.render = html => {
    root.innerHTML = `<div class="m2 m2-${name}"><button class="m2-x" type="button" aria-label="Sair do minijogo" title="Sair">✕</button>${html}</div>`;
    root.scrollTop = 0;
    const x = root.querySelector('.m2-x');
    if (x) x.onclick = S.guard(() => { sfx('tap'); S.quit(); });
  };
  S.q = sel => root.querySelector(sel);
  S.qa = sel => Array.prototype.slice.call(root.querySelectorAll(sel));
  S.say = (el, t, c) => { if (!el) return; el.textContent = t; el.className = el.className.split(' ')[0] + (c ? ' ' + c : ''); };
  S.pop = (el, t, c) => { if (!el) return; el.textContent = t; el.className = el.className.split(' ')[0] + (c ? ' ' + c : ''); void el.offsetWidth; el.classList.add('go'); };
  S.countdown = (el, cb, step = 480) => {
    const seq = ['3', '2', '1', 'Vai!'];
    seq.forEach((s, i) => S.after(i * step, () => { S.pop(el, s); tone(i < 3 ? 440 : 880, 0.12, 'square', 0.03); }));
    S.after(seq.length * step - 120, () => { if (el) el.textContent = ''; cb(); });
  };
  // tela final: mostra o resultado e só resolve ao tocar em Continuar (ou após 30 s)
  S.finish = (v, o) => {
    if (S.done) return;
    if (B.m1 && B.m1.varia) o = B.m1.varia(o); // a mesma cena não termina sempre com a mesma frase (js/mini.js)
    S.stopLoop();
    S.timers.forEach(id => clearTimeout(id)); S.timers.clear();
    S.onQuit = () => v;
    S.render(`<div class="m-ico">${o.icon || '🏁'}</div><h3>${esc(o.title || 'Fim de jogo')}</h3>${o.text ? `<p class="m-x">${esc(o.text)}</p>` : ''}${o.html || ''}<button class="btn primary big m2-end" type="button" style="width:100%">${esc(o.btn || 'Continuar')}</button>`);
    if (o.sound) sfx(o.sound);
    const b = S.q('.m2-end'), t = pnow();
    const go = () => { if (pnow() - t < 350) return false; sfx('tap'); S.end(v); return true; };
    if (b) b.onclick = S.guard(go);
    S.onKey = e => ((e.key === 'Enter' || e.key === ' ') ? (go(), true) : false);
    S.after(380, () => { try { if (b) b.focus(); } catch (e) { } });
    S.after(30000, () => S.end(v));
  };
  S.after(opt.max || 120000, () => S.quit());   // trava de segurança
  ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
  try { setup(S); } catch (e) { S.fail(e); }
});
M2.session = session;

// =====================================================================
// 1. MEMÓRIA — resultado 0..2
// =====================================================================
MI.memory = o => {
  o = obj(o);
  const pairs = clamp(Math.round(num(o.pairs) || 6), 4, 8);
  const limit = (num(o.time) || pairs * 8 + 2) * 1000;
  return session('memory', { fallback: 0, max: limit + 90000 }, S => {
    const deck = L.memDeck(pairs);
    let up = [], found = 0, errors = 0, lock = false, started = false, over = false;
    S.render(`<h3>${esc(o.title || '🧠 Jogo da memória')}</h3><p class="sub">${esc(o.sub || 'Ache os pares. O relógio começa no primeiro toque.')}</p>
<div class="m2-hud"><span>⏱️ <b class="m2-t">0,0 s</b></span><span>Pares <b class="m2-f">0/${pairs}</b></span><span>Erros <b class="m2-e">0</b></span></div>
<div class="timer"><i class="m2-tb" style="width:100%"></i></div>
<div class="m2-mem">${deck.map((id, i) => `<button type="button" data-i="${i}" aria-label="Carta ${i + 1}"><span>${L.MEM[id]}</span></button>`).join('')}</div>`);
    const cards = S.qa('[data-i]'), tEl = S.q('.m2-t'), fEl = S.q('.m2-f'), eEl = S.q('.m2-e'), tb = S.q('.m2-tb');
    const hud = () => { fEl.textContent = `${found}/${pairs}`; eEl.textContent = String(errors); };
    S.onQuit = () => { S.report(L.memPts(false, 0, errors, found), { quit: true }); return 0; };
    const end = done => {
      if (over) return;
      over = true; S.stopLoop();
      const secs = started ? S.clock() / 1000 : limit / 1000;
      const sc = L.memScore(done, secs, errors, pairs);
      S.report(L.memPts(done, secs, errors, found)); S.onQuit = () => sc;
      if (!done) cards.forEach(c => c.classList.add('up'));
      const res = done
        ? (sc === 2
          ? { icon: '🐘', title: 'Memória de elefante!', text: `Todos os ${pairs} pares em ${fmtS(secs)}, ${errors ? 'com ' + plural(errors, 'erro', 'erros') : 'sem errar nenhum'}.`, sound: 'good' }
          : { icon: '🧠', title: 'Completou!', text: `${pairs} pares em ${fmtS(secs)}, com ${plural(errors, 'erro', 'erros')}. Dá pra melhorar, mas a vó ficaria orgulhosa.`, sound: 'good' })
        : { icon: '😵', title: 'Deu branco!', text: `O tempo acabou com ${found} de ${pairs} pares encontrados. A memória foi tomar um cafezinho.`, sound: 'bad' };
      S.after(done ? 550 : 1100, () => S.finish(sc, res));
    };
    const tick = () => {
      const ms = S.clock();
      tEl.textContent = fmtS(ms / 1000);
      tb.style.width = Math.max(0, 100 - ms / limit * 100) + '%';
      if (ms >= limit) end(false);
    };
    const flip = i => {
      if (lock || over) return;
      const c = cards[i];
      if (!c || c.classList.contains('up')) return;
      if (!started) { started = true; S.restart(); S.loop(tick); }
      c.classList.add('up'); sfx('tap'); up.push(i);
      if (up.length < 2) return;
      const [a, b] = up; up = [];
      if (deck[a] === deck[b]) {
        found++;
        [a, b].forEach(k => { cards[k].classList.add('ok'); cards[k].disabled = true; });
        sfx('pop'); vib(15); hud();
        if (found >= pairs) end(true);
      } else {
        errors++; lock = true; vib(30); hud();
        tone(220, 0.12, 'sawtooth', 0.02);
        [a, b].forEach(k => cards[k].classList.add('no'));
        S.after(650, () => { [a, b].forEach(k => cards[k].classList.remove('up', 'no')); lock = false; });
      }
    };
    cards.forEach((c, i) => { c.onclick = S.guard(() => flip(i)); });
  });
};

// =====================================================================
// 2. RITMO — 3 trilhas; resultado 0..100 (% de acertos)
// =====================================================================
MI.rhythm = o => {
  o = obj(o);
  const dur = clamp(num(o.dur) || 18000, 8000, 30000), diff = clamp(num(o.diff) || 1, 0.6, 1.6);
  const bpm = clamp(num(o.bpm) || (100 + Math.floor(Math.random() * 25)), 80, 150);
  return session('rhythm', { fallback: 0, max: dur + 90000 }, S => {
    const T = 1500 / diff, lead = T + 300, beat = 60000 / bpm;
    const notes = L.rhChart(dur, bpm, diff, lead), total = notes.length;
    const endT = (total ? notes[total - 1].t : lead) + L.RH_GOOD + 450;
    const KEYS = { a: 0, s: 1, d: 2, j: 0, k: 1, l: 2, 1: 0, 2: 1, 3: 2, arrowleft: 0, arrowdown: 1, arrowup: 1, arrowright: 2 };
    let next = 0, live = [], perf = 0, good = 0, miss = 0, empty = 0, combo = 0, best = 0, running = false, over = false, lastBeat = -1, yHit = 240;
    S.render(`<h3>${esc(o.title || '🥁 Batuque Hero')}</h3><p class="sub">${esc(o.sub || 'Toque na trilha quando a nota chegar na linha.')}</p>
<div class="m2-hud"><span>Acertos <b class="m2-h">0/${total}</b></span><span>Combo <b class="m2-c">0</b></span></div>
<div class="prog"><i class="m2-pg" style="width:0%"></i></div>
<div class="m2-rh">${[0, 1, 2].map(i => `<div class="m2-ln" data-l="${i}"><i class="m2-tg"></i></div>`).join('')}<div class="m2-hl"></div><div class="m2-fb"></div><div class="m2-cd"></div></div>
<div class="m2-pads">${[0, 1, 2].map(i => `<button type="button" class="m2-c${i}" data-p="${i}" aria-label="Trilha ${i + 1}">♪</button>`).join('')}</div>
<p class="sub m2-kb">Teclado: A · S · D (ou ← ↓ →)</p>`);
    const lanes = S.qa('[data-l]'), pads = S.qa('[data-p]'), hEl = S.q('.m2-h'), cEl = S.q('.m2-c'), pg = S.q('.m2-pg'), fbEl = S.q('.m2-fb'), cd = S.q('.m2-cd');
    const measure = () => { const h = lanes[0].getBoundingClientRect().height; yHit = (h > 50 ? h : 280) * 0.84; };
    measure(); S.listen(window, 'resize', measure);
    const hud = () => { hEl.textContent = `${perf + good}/${total}`; cEl.textContent = String(combo); };
    const score = () => L.rhScore(perf, good, total, empty);
    S.onQuit = () => { const s = score(); S.report(s, { quit: true }); return s; };
    const flash = l => {
      const p = pads[l], ln = lanes[l]; if (!p || !ln) return;
      p.classList.add('on'); ln.classList.add('fl');
      S.after(110, () => { p.classList.remove('on'); ln.classList.remove('fl'); });
    };
    const judge = (n, ok) => {
      live = live.filter(x => x !== n);
      const el = n.el; el.classList.add(ok ? 'hit' : 'miss');
      S.after(ok ? 230 : 260, () => el.remove());
    };
    const press = l => {
      flash(l);
      if (!running) return;
      const t = S.clock();
      let bn = null, bd = 1e9;
      for (const n of live) if (n.lane === l) { const dd = Math.abs(n.t - t); if (dd < bd) { bd = dd; bn = n; } }
      const j = bn ? L.rhJudge(bn.t - t) : 0;
      if (j) {
        if (j === 2) perf++; else good++;
        combo++; best = Math.max(best, combo);
        judge(bn, true);
        tone([523, 659, 784][l], 0.14, 'triangle', 0.05); vib(8);
        S.pop(fbEl, j === 2 ? (combo >= 5 ? `PERFEITO! x${combo}` : 'PERFEITO!') : 'Boa!', j === 2 ? 'good' : '');
      } else {
        empty++; combo = 0;
        tone(160, 0.08, 'sawtooth', 0.02);
        S.pop(fbEl, 'Fora do tempo', 'bad');
      }
      hud();
    };
    lanes.forEach((ln, i) => { ln.onpointerdown = S.guard(e => { if (e.cancelable) e.preventDefault(); press(i); }); });
    pads.forEach((p, i) => S.tap(p, () => press(i)));
    S.onKey = e => { const l = KEYS[String(e.key || '').toLowerCase()]; if (l === undefined) return false; if (!e.repeat) press(l); return true; };
    const done = () => {
      if (over) return;
      over = true; running = false; S.stopLoop();
      const s = score(); S.report(s);
      const r = s >= 90 ? ['🤩', 'Show de bola!', 'A plateia pediu bis e jogou flores (e um chinelo, de emoção).']
        : s >= 70 ? ['🎶', 'Mandou bem!', 'Atravessou o samba só umas vezes.']
          : s >= 40 ? ['🙂', 'Deu pro gasto', 'O baterista te olhou feio, mas seguiu o baile.']
            : ['🙉', 'Atravessou o samba', 'Parecia uma panela de pressão tentando acompanhar a banda.'];
      S.finish(s, { icon: r[0], title: r[1], text: `${s}% de acertos · ${plural(perf, 'perfeito', 'perfeitos')}, ${plural(good, 'bom', 'bons')}, ${plural(miss, 'perdido', 'perdidos')} · maior combo: ${best}.\n${r[2]}`, sound: s >= 60 ? 'good' : 'bad' });
    };
    const tick = () => {
      const t = S.clock();
      while (next < total && notes[next].t - t <= T) {
        const n = notes[next++];
        const el = document.createElement('div');
        el.className = `m2-nt m2-c${n.lane}`; el.textContent = '♪';
        lanes[n.lane].appendChild(el);
        n.el = el; live.push(n);
      }
      for (const n of live.slice()) {
        const y = yHit * (1 - (n.t - t) / T);
        n.el.style.transform = `translateY(${y.toFixed(1)}px)`;
        if (t - n.t > L.RH_GOOD) { miss++; combo = 0; judge(n, false); S.pop(fbEl, 'Errou!', 'bad'); hud(); }
      }
      pg.style.width = clamp((t - lead) / Math.max(1, endT - lead) * 100, 0, 100) + '%';
      if (t >= lead && next < total) {
        const b = Math.floor((t - lead) / beat);
        if (b > lastBeat) { lastBeat = b; tone(b % 4 ? 1000 : 1400, 0.03, 'square', 0.012); }
      }
      if (next >= total && !live.length && t >= endT) done();
    };
    S.countdown(cd, () => { S.restart(); running = true; S.loop(tick); });
  });
};

// =====================================================================
// 3. DIGITAÇÃO — resultado 0..2
// =====================================================================
MI.typing = o => {
  o = obj(o);
  const n = clamp(Math.round(num(o.n) || 3), 3, 5);
  return session('typing', { fallback: 0, max: 150000 }, S => {
    const src = Array.isArray(o.phrases) && o.phrases.length ? o.phrases.slice() : L.shuffle(L.PHRASES);
    const list = src.slice(0, n).map(String).filter(p => L.norm(p).length);
    if (!list.length) list.push('Bom dia, grupo!');
    const targets = list.map(L.norm), chars = targets.reduce((s, t) => s + t.length, 0);
    const limit = L.typeLimit(chars, o.time);
    let i = 0, started = false, over = false;
    S.render(`<h3>${esc(o.title || '⌨️ Digitação turbo')}</h3><p class="sub">${esc(o.sub || 'Digite as frases. Acentos e pontuação não contam!')}</p>
<div class="m2-hud"><span>Frase <b class="m2-n">1/${list.length}</b></span><span>⏱️ <b class="m2-t">${Math.round(limit / 1000)} s</b></span></div>
<div class="timer"><i class="m2-tb" style="width:100%"></i></div>
<div class="m2-phr"></div>
<input class="m2-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" aria-label="Digite a frase" placeholder="Toque aqui e digite">
<div class="prog"><i class="m2-pg" style="width:0%"></i></div>
<p class="m2-msg">O relógio começa na primeira letra.</p>`);
    const ph = S.q('.m2-phr'), inp = S.q('.m2-in'), nEl = S.q('.m2-n'), tEl = S.q('.m2-t'), tb = S.q('.m2-tb'), pg = S.q('.m2-pg'), msg = S.q('.m2-msg');
    const show = () => { ph.textContent = list[i]; nEl.textContent = `${i + 1}/${list.length}`; inp.value = ''; inp.className = 'm2-in'; pg.style.width = '0%'; };
    show();
    S.onQuit = () => { S.report(0, { quit: true }); return 0; };
    const end = done => {
      if (over) return;
      over = true; S.stopLoop(); inp.disabled = true;
      const secs = started ? S.clock() / 1000 : limit / 1000;
      const sc = L.typeScore(done, chars, secs), wpm = done ? L.wpm(chars, secs) : 0;
      S.report(wpm); S.onQuit = () => sc;
      const res = sc === 2 ? { icon: '🚀', title: 'Dedos de fibra ótica!', text: `${wpm} palavras por minuto (${fmtS(secs)}). O teclado pediu férias.`, sound: 'good' }
        : sc === 1 ? { icon: '⌨️', title: 'Missão cumprida', text: `${wpm} palavras por minuto (${fmtS(secs)}). Ritmo de segunda-feira, mas foi.`, sound: 'good' }
          : { icon: '🐢', title: 'O tempo acabou!', text: `Você digitou ${i} de ${list.length} frases. O chefe passou e te pegou no Bobogram.`, sound: 'bad' };
      S.after(450, () => S.finish(sc, res));
    };
    const tick = () => {
      const left = Math.max(0, limit - S.clock());
      tEl.textContent = Math.ceil(left / 1000) + ' s';
      tb.style.width = (left / limit * 100) + '%';
      if (left <= 0) end(false);
    };
    inp.addEventListener('input', S.guard(() => {
      if (over) return;
      if (!started) { started = true; S.restart(); S.loop(tick); S.say(msg, 'Vai, vai, vai!'); }
      const v = L.norm(inp.value), tg = targets[i];
      const ok = tg.startsWith(v);
      inp.className = 'm2-in' + (v ? (ok ? ' ok' : ' bad') : '');
      pg.style.width = (L.prefixLen(v, tg) / tg.length * 100) + '%';
      if (v === tg) {
        sfx('pop'); vib(10); i++;
        if (i >= list.length) end(true);
        else { show(); S.say(msg, pk(['Isso!', 'Rápido!', 'Digita, digita!', 'O chefe tá olhando...', 'Mais uma!'])); }
      }
    }));
    try { inp.focus(); } catch (e) { }
  });
};

// =====================================================================
// 4. PESCARIA — 3 tentativas; resultado: valor total pescado (R$ de hoje, sem inflação)
// =====================================================================
MI.fishing = o => {
  o = obj(o);
  const tries = clamp(Math.round(num(o.tries) || 3), 1, 5);
  return session('fishing', { fallback: 0, max: 120000 + tries * 15000 }, S => {
    const luck = num(o.luck) || (B.G && B.trait('sortudo') ? 0.6 : B.G && B.trait('azarado') ? -0.6 : 0);
    const ease = clamp(num(o.ease) || 1, 0.5, 2);
    let k = 0, state = 'idle', fish = null, total = 0, idleT = 0, tm = [];
    const got = [];
    S.render(`<h3>${esc(o.title || '🎣 Pescaria')}</h3><p class="sub">${esc(o.sub || 'Lance a linha e toque quando o peixe morder!')}</p>
<div class="m2-hud"><span>Tentativa <b class="m2-k">1/${tries}</b></span><span>Valor <b class="m2-v">${esc(money(0))}</b></span></div>
<div class="m2-pond"><span class="m2-sun">☀️</span><span class="m2-reed" style="left:6px">🌿</span><span class="m2-reed" style="right:6px">🌾</span><div class="m2-line" hidden></div><div class="m2-ring" hidden></div><div class="m2-bob" hidden></div><div class="m2-alert" hidden>!</div><div class="m2-catch" hidden></div></div>
<p class="m2-msg">Toque em "Lançar a linha" (ou no lago).</p>
<button class="btn primary big m2-big m2-go" type="button">🎣 Lançar a linha</button>`);
    const line = S.q('.m2-line'), ring = S.q('.m2-ring'), bob = S.q('.m2-bob'), alertEl = S.q('.m2-alert'), cat = S.q('.m2-catch');
    const btn = S.q('.m2-go'), msg = S.q('.m2-msg'), kEl = S.q('.m2-k'), vEl = S.q('.m2-v'), pond = S.q('.m2-pond');
    const clearT = () => { tm.forEach(S.cancel); tm = []; };
    const setBtn = (t, hot) => { btn.textContent = t; btn.className = 'btn big m2-big m2-go ' + (hot ? 'primary' : 'dark'); };
    const listOut = () => got.map(f => ({ n: f.n, i: f.i, v: f.v, j: f.junk ? 1 : 0 }));
    S.onQuit = () => { S.report(total, { quit: true, list: listOut() }); return total; };
    const armIdle = () => { S.cancel(idleT); idleT = S.after(10000, () => { if (state === 'idle') cast(); }); };
    const cast = () => {
      state = 'wait'; clearT(); S.cancel(idleT);
      line.hidden = bob.hidden = ring.hidden = false; alertEl.hidden = cat.hidden = true;
      bob.className = 'm2-bob fl';
      setBtn('⏳ Esperando...', false);
      S.say(msg, pk(['Silêncio... os peixes estão pensando.', 'Paciência de pescador...', 'Dizem que assobiar espanta os peixes.', 'Lá vem... ou não.']));
      sfx('tap');
      const wait = 1500 + Math.floor(Math.random() * 3100);
      const nibs = Math.floor(Math.random() * 3);
      for (let j = 0; j < nibs; j++) { const at = 400 + Math.floor(Math.random() * Math.max(1, wait - 900)); tm.push(S.after(at, nibble)); }
      tm.push(S.after(wait, bite));
    };
    const nibble = () => {
      if (state !== 'wait') return;
      bob.className = 'm2-bob nib'; tone(300, 0.05, 'sine', 0.03);
      S.say(msg, pk(['Tuc... foi só uma beliscada.', 'Hmm, mexeu! Calma...', 'Alarme falso. Segura!']));
      tm.push(S.after(420, () => { if (state === 'wait') bob.className = 'm2-bob fl'; }));
    };
    const bite = () => {
      if (state !== 'wait') return;
      fish = L.fishPick(luck); state = 'bite';
      bob.className = 'm2-bob bite'; alertEl.hidden = false;
      setBtn('❗ PUXAR!', true); S.say(msg, 'MORDEU! Puxa, puxa!', 'good');
      sfx('pop'); vib([60, 40, 60]);
      tm.push(S.after(Math.round(fish.win * ease), () => { if (state === 'bite') result(null, 'late'); }));
    };
    const result = (f, why) => {
      state = 'res'; clearT();
      alertEl.hidden = bob.hidden = line.hidden = ring.hidden = true;
      if (f) {
        total += f.v; got.push(f);
        cat.textContent = f.i; cat.hidden = false; vEl.textContent = money(total);
        S.say(msg, f.rare ? `🌟 LENDÁRIO! ${f.n}! A vila vai falar disso por anos.`
          : f.junk ? `Você pescou: ${f.n}. ${pk(['Pelo menos não foi sacola plástica.', 'Isso conta como reciclagem?', 'Os peixes estão zoando com a sua cara.'])}`
            : `Fisgou: ${f.n}! (${money(f.v)})`, f.junk ? '' : 'good');
        if (f.rare) sfx('good'); else sfx(f.junk ? 'tap' : 'coin');
        vib(f.rare ? [80, 50, 80, 50, 120] : 25);
      } else {
        S.say(msg, why === 'early' ? pk(['Puxou cedo demais! O peixe deu risada e foi embora.', 'Você puxou do nada e pescou... vento.'])
          : pk(['Demorou! O peixe comeu a isca e fugiu.', 'Ele levou a isca e ainda deu tchauzinho.']), 'bad');
        sfx('bad');
      }
      setBtn('...', false);
      k++;
      tm.push(S.after(f ? 1500 : 1300, () => {
        if (k >= tries) return end();
        kEl.textContent = `${k + 1}/${tries}`; cat.hidden = true; state = 'idle';
        setBtn('🎣 Lançar de novo', true); S.say(msg, 'Mais uma tentativa!');
        armIdle();
      }));
    };
    const end = () => {
      state = 'end';
      S.report(total, { list: listOut() });
      const html = got.length ? `<div class="m2-res">${got.map(f => `<div><span>${f.i}</span>${esc(f.n)}<b>${esc(money(f.v))}</b></div>`).join('')}</div>` : '';
      S.finish(total, {
        icon: total >= 300 ? '🏆' : total > 20 ? '🐟' : '🥾',
        title: total >= 300 ? 'Pescaria lendária!' : got.length ? 'Fim da pescaria' : 'Nem um lambari...',
        text: got.length ? `Valor total: ${money(total)}.` : 'Você voltou pra casa só com a história (e uns mosquitos).',
        html, sound: total > 20 ? 'good' : ''
      });
    };
    const act = () => {
      if (state === 'idle') cast();
      else if (state === 'wait') result(null, 'early');
      else if (state === 'bite') result(fish, 'ok');
    };
    S.tap(btn, act); S.tap(pond, act);
    S.onKey = e => { if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) act(); return true; } return false; };
    armIdle();
  });
};

// =====================================================================
// 5. CORRIDA — 3 faixas, ~20 s; resultado 0..2
// =====================================================================
MI.race = o => {
  o = obj(o);
  const dur = clamp(num(o.dur) || 20000, 10000, 40000);
  return session('race', { fallback: 0, max: dur + 90000 }, S => {
    let lane = 1, lives = 3, hits = 0, dodged = 0, coins = 0, obs = [], nextSpawn = 700, lastT = 0, inv = 0, running = false, over = false, H = 280;
    S.render(`<h3>${esc(o.title || '🚗 Estrada de terra')}</h3><p class="sub">${esc(o.sub || 'Toque numa faixa (ou use ← →) para desviar!')}</p>
<div class="m2-hud"><span class="m2-lv">❤️❤️❤️</span><span>⭐ <b class="m2-co">0</b></span><span>⏱️ <b class="m2-t">${Math.round(dur / 1000)} s</b></span></div>
<div class="prog"><i class="m2-pg" style="width:0%"></i></div>
<div class="m2-road"><div class="m2-car" style="transform:translateX(100%)">${esc(o.car || '🚗')}</div><div class="m2-fb"></div><div class="m2-cd"></div></div>
<div class="m2-arrows"><button class="btn m2-l" type="button" aria-label="Esquerda">⬅️</button><button class="btn m2-r" type="button" aria-label="Direita">➡️</button></div>
<p class="sub m2-kb">Teclado: ← → (ou A e D)</p>`);
    const road = S.q('.m2-road'), carEl = S.q('.m2-car'), lv = S.q('.m2-lv'), coEl = S.q('.m2-co'), tEl = S.q('.m2-t'), pg = S.q('.m2-pg'), fbEl = S.q('.m2-fb'), cd = S.q('.m2-cd');
    const measure = () => { const h = road.getBoundingClientRect().height - 6; H = h > 50 ? h : 280; };
    measure(); S.listen(window, 'resize', measure);
    const setLane = l => { l = clamp(l, 0, 2); if (l === lane || over) return; lane = l; carEl.style.transform = `translateX(${lane * 100}%)`; tone(480 + lane * 90, 0.04, 'triangle', 0.02); };
    road.onpointerdown = S.guard(e => {
      if (e.cancelable) e.preventDefault();
      const r = road.getBoundingClientRect();
      setLane(Math.floor(clamp((e.clientX - r.left) / (r.width || 1), 0, 0.999) * 3));
    });
    S.tap(S.q('.m2-l'), () => setLane(lane - 1));
    S.tap(S.q('.m2-r'), () => setLane(lane + 1));
    S.onKey = e => {
      const k = String(e.key || '').toLowerCase();
      if (k === 'arrowleft' || k === 'a') { setLane(lane - 1); return true; }
      if (k === 'arrowright' || k === 'd') { setLane(lane + 1); return true; }
      if (k === '1' || k === '2' || k === '3') { setLane(+k - 1); return true; }
      return false;
    };
    const place = ob => { ob.el.style.transform = `translate(${ob.lane * 100}%, ${(ob.y * H).toFixed(1)}px)`; };
    const addOb = (l, t, coin) => {
      const el = document.createElement('div'); el.className = 'm2-ob';
      if (coin) el.textContent = '⭐'; else if (t.n === 'lombada') el.innerHTML = '<i class="m2-lomb"></i>'; else el.textContent = t.i;
      road.appendChild(el);
      const ob = { lane: l, y: -L.OBH, t, coin, el, hit: false, gone: false };
      place(ob); obs.push(ob);
    };
    const spawn = prog => {
      const ls = L.raceRow(prog);
      ls.forEach(l => addOb(l, pk(L.RACE_OBS), false));
      if (ls.length === 1 && Math.random() < 0.25) addOb(pk([0, 1, 2].filter(x => !ls.includes(x))), null, true);
    };
    const crash = ob => {
      carEl.classList.remove('hurt'); void carEl.offsetWidth; carEl.classList.add('hurt');
      ob.el.classList.add('hit');
      lv.textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(3 - Math.max(0, lives));
      sfx('bad'); vib(120);
      S.pop(fbEl, ob.t.m, 'bad');
    };
    S.onQuit = () => { S.report(L.racePts(dodged, coins, hits, false), { quit: true }); return 0; };
    const end = fin => {
      if (over) return;
      over = true; running = false; S.stopLoop();
      const sc = L.raceScore(hits, fin);
      S.report(L.racePts(dodged, coins, hits, fin)); S.onQuit = () => sc;
      const res = sc === 2 ? { icon: '🏆', title: 'Corrida perfeita!', text: `Nenhum arranhão! ${plural(dodged, 'obstáculo evitado', 'obstáculos evitados')} e ${plural(coins, 'estrela', 'estrelas')}.`, sound: 'good' }
        : sc === 1 ? { icon: '🏁', title: `Chegou ${gw('inteiro', 'inteira')}... quase`, text: `Bateu ${plural(hits, 'vez', 'vezes')}, mas cruzou a linha de chegada. O seguro vai ligar.`, sound: 'good' }
          : { icon: '💥', title: 'Perda total!', text: 'O carro foi parar no pasto. A vaca agradece a visita.', sound: 'bad' };
      S.after(fin ? 300 : 800, () => S.finish(sc, res));
    };
    const tick = () => {
      const t = S.clock(), dt = Math.min(50, Math.max(0, t - lastT)) / 1000; lastT = t;
      const prog = clamp(t / dur, 0, 1), v = L.raceSpeed(prog);
      if (t >= nextSpawn && t < dur - 1000) { spawn(prog); nextSpawn = t + L.raceGap(prog) * (0.85 + Math.random() * 0.3); }
      for (const ob of obs) {
        ob.y += v * dt; place(ob);
        if (!ob.hit && ob.lane === lane && L.raceHit(ob.y)) {
          ob.hit = true;
          if (ob.coin) { coins++; ob.gone = true; ob.el.remove(); coEl.textContent = String(coins); tone(1320, 0.08, 'square', 0.03); }
          else if (t >= inv) { hits++; lives--; inv = t + 1100; crash(ob); }
        }
        if (!ob.gone && ob.y > 1.02) { if (!ob.coin && !ob.hit) dodged++; ob.gone = true; ob.el.remove(); }
      }
      obs = obs.filter(ob => !ob.gone);
      tEl.textContent = Math.ceil(Math.max(0, dur - t) / 1000) + ' s';
      pg.style.width = (prog * 100) + '%';
      if (lives <= 0) end(false);
      else if (t >= dur) end(true);
    };
    S.countdown(cd, () => { S.restart(); lastT = 0; running = true; S.loop(tick); });
  });
};

// =====================================================================
// 6. JOKENPÔ — melhor de 3 contra oponente com "personalidade"; resultado bool
// =====================================================================
MI.jokenpo = o => {
  o = obj(o);
  return session('jokenpo', { fallback: false, max: 180000 }, S => {
    const foe = Object.assign({ n: 'Oponente', i: '🙂', st: 'random', tip: '', w: ['Ganhei!'], l: ['Perdi!'] }, o.foe && typeof o.foe === 'object' ? o.foe : pk(L.FOES));
    const hist = []; let me = 0, op = 0, busy = false, over = false;
    S.render(`<h3>${esc(o.title || '✊ Jokenpô')}</h3><p class="sub">${esc(o.sub || 'Melhor de 3. Descubra a mania do oponente!')}</p>
<div class="m2-foe"><span class="m2-face">${esc(foe.i)}</span><div><b>${esc(foe.n)}</b><small>${esc(foe.tip)}</small></div></div>
<div class="m2-sc"><span class="m2-me">0</span> × <span class="m2-op">0</span><small>VOCÊ · ${esc(String(foe.n).toUpperCase())}</small></div>
<div class="m2-arena"><div class="m2-hm">❔</div><span class="m2-vs">VS</span><div class="m2-hf"><span>❔</span></div></div>
<p class="m2-msg">Escolha sua mão!</p>
<div class="m2-hands">${L.JK.map((h, i) => `<button class="btn" type="button" data-h="${i}"><span>${h[0]}</span><small>${h[1]}</small></button>`).join('')}</div>
<p class="sub m2-kb">Teclado: 1 · 2 · 3</p>`);
    const btns = S.qa('[data-h]'), hm = S.q('.m2-hm'), hf = S.q('.m2-hf'), hfs = S.q('.m2-hf span'), msg = S.q('.m2-msg'), meEl = S.q('.m2-me'), opEl = S.q('.m2-op');
    S.onQuit = () => { S.report(0, { quit: true }); return false; };
    const end = () => {
      over = true;
      const win = me > op;
      S.report(win ? (op === 0 ? 2 : 1) : 0);
      S.finish(win, win ? { icon: '🏆', title: 'Você venceu!', text: `${me} × ${op} contra ${foe.n}. "${pk(foe.l)}"`, sound: 'good' }
        : { icon: '😤', title: 'Derrota!', text: `${me} × ${op}. ${foe.n} comemora: "${pk(foe.w)}"`, sound: 'bad' });
    };
    const play = m => {
      if (busy || over) return;
      busy = true; btns.forEach(b => { b.disabled = true; });
      const f = L.jkFoe(foe.st, hist);
      hm.textContent = '✊'; hfs.textContent = '✊';
      hm.className = 'm2-hm sh'; hf.className = 'm2-hf sh';
      ['Jo...', 'Ken...', 'PÔ!'].forEach((w, i) => S.after(i * 270, () => { S.say(msg, w); tone(400 + i * 120, 0.07, 'square', 0.025); }));
      S.after(830, () => {
        hm.className = 'm2-hm'; hf.className = 'm2-hf';
        hm.textContent = L.JK[m][0]; hfs.textContent = L.JK[f][0];
        const r = L.jkRes(m, f); hist.push({ me: m, foe: f });
        if (r > 0) { me++; hm.classList.add('win'); hf.classList.add('lose'); S.say(msg, `${L.JK[m][1]} ganha de ${L.JK[f][1].toLowerCase()}! ${foe.n}: "${pk(foe.l)}"`, 'good'); sfx('good'); }
        else if (r < 0) { op++; hf.classList.add('win'); hm.classList.add('lose'); S.say(msg, `${L.JK[f][1]} ganha de ${L.JK[m][1].toLowerCase()}. ${foe.n}: "${pk(foe.w)}"`, 'bad'); sfx('bad'); }
        else { S.say(msg, pk(L.JK_TIE)); sfx('tap'); }
        meEl.textContent = String(me); opEl.textContent = String(op);
        const fin = me >= 2 || op >= 2 || hist.length >= 9;
        S.after(fin ? 1500 : 950, () => {
          if (fin) return end();
          busy = false; btns.forEach(b => { b.disabled = false; });
          return undefined;
        });
      });
    };
    btns.forEach((b, i) => { b.onclick = S.guard(() => play(i)); });
    S.onKey = e => { const m = { 1: 0, 2: 1, 3: 2 }[e.key]; if (m === undefined) return false; if (!e.repeat) play(m); return true; };
  });
};

// =====================================================================
// 7. DARDOS — alvo oscilando, 3 dardos; resultado: pontos (0..150)
// =====================================================================
MI.darts = o => {
  o = obj(o);
  const n = clamp(Math.round(num(o.n) || 3), 1, 5), wob = clamp(num(o.wobble), 0, 20), spd = clamp(num(o.speed) || 1, 0.5, 2);
  return session('darts', { fallback: 0, max: 120000 }, S => {
    const R = L.DART_R, speeds = [1, 1.25, 1.5, 1.7, 1.9];
    let k = 0, total = 0, ph = 0, lastT = 0, frozen = false, over = false, ax = 80, ay = 45, idleT = 0;
    S.render(`<h3>${esc(o.title || '🎯 Dardos')}</h3><p class="sub">${esc(o.sub || 'O alvo não para quieto. Toque quando ele passar pela mira!')}</p>
<div class="m2-hud"><span>Dardos <b class="m2-dl">${n}</b></span><span>Pontos <b class="m2-p">0</b></span></div>
<div class="m2-dz"><div class="m2-board"></div><div class="m2-aim"></div><div class="m2-fb"></div></div>
<button class="btn primary big m2-big m2-go" type="button">🎯 Lançar!</button>
<p class="sub m2-kb">Teclado: espaço ou Enter</p>`);
    const dz = S.q('.m2-dz'), board = S.q('.m2-board'), dl = S.q('.m2-dl'), pEl = S.q('.m2-p'), fbEl = S.q('.m2-fb'), btn = S.q('.m2-go');
    const measure = () => {
      const r = dz.getBoundingClientRect(), w = (r.width > 50 ? r.width : 315) - 6, h = (r.height > 50 ? r.height : 240) - 6;
      ax = clamp(w / 2 - R - 10, 20, 95); ay = clamp(h / 2 - R - 10, 15, 55);
    };
    measure(); S.listen(window, 'resize', measure);
    const pos = () => L.osc(ph, ax, ay);
    const tick = () => {
      const t = S.clock(), dt = Math.min(50, Math.max(0, t - lastT)); lastT = t;
      if (!frozen) ph += dt * 0.0023 * (speeds[k] || 2) * spd;
      const p = pos();
      board.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    };
    S.onQuit = () => { S.report(total, { quit: true }); return total; };
    const end = () => {
      if (over) return;
      over = true; S.stopLoop(); S.report(total);
      const max = n * 50;
      const r = total >= max * 0.8 ? ['🏹', 'Mira de sniper!', 'O bar inteiro parou pra aplaudir.']
        : total >= max * 0.45 ? ['🎯', 'Mandou bem!', 'Já dá pra desafiar o tiozinho da mesa 4.']
          : total >= max * 0.2 ? ['🙂', 'Acertou o alvo!', 'Nada mal pra quem jurou que nunca tinha jogado.']
            : ['🙈', 'Perigo público', 'O ventilador de teto saiu ferido.'];
      S.finish(total, { icon: r[0], title: r[1], text: `${total} pontos com ${plural(n, 'dardo', 'dardos')}. ${r[2]}`, sound: total >= max * 0.45 ? 'good' : 'bad' });
    };
    const armIdle = () => { S.cancel(idleT); idleT = S.after(12000, throwIt); };
    const throwIt = () => {
      if (frozen || over) return;
      frozen = true; S.cancel(idleT);
      const p = pos(), sp = 3 + wob;
      const jx = (Math.random() - 0.5) * 2 * sp, jy = (Math.random() - 0.5) * 2 * sp;
      const hx = jx - p.x, hy = jy - p.y;            // ponto da mira em relação ao centro do alvo
      const dd = Math.hypot(hx, hy) / R, pts = L.dartPts(dd);
      total += pts; k++;
      const pin = document.createElement('i'); pin.className = 'm2-pin';
      if (dd <= 1.07) { pin.style.left = (50 + hx / (2 * R) * 100).toFixed(1) + '%'; pin.style.top = (50 + hy / (2 * R) * 100).toFixed(1) + '%'; board.appendChild(pin); }
      else { pin.style.left = `calc(50% + ${jx.toFixed(1)}px)`; pin.style.top = `calc(50% + ${jy.toFixed(1)}px)`; dz.appendChild(pin); }
      dl.textContent = String(n - k); pEl.textContent = String(total);
      S.pop(fbEl, pts === 50 ? 'NA MOSCA! +50' : pts ? `+${pts}` : pk(['Na parede!', 'Acertou o ventilador!', 'Quase pegou o garçom!']), pts >= 25 ? 'good' : pts ? '' : 'bad');
      sfx(pts >= 25 ? 'good' : pts ? 'pop' : 'bad'); vib(pts ? 20 : 60);
      S.after(950, () => { if (k >= n) return end(); frozen = false; armIdle(); return undefined; });
    };
    S.tap(dz, throwIt); S.tap(btn, throwIt);
    S.onKey = e => { if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) throwIt(); return true; } return false; };
    S.loop(tick); armIdle();
  });
};

// =====================================================================
// INTEGRAÇÃO COM O JOGO
// =====================================================================
const fresh = (k, t0) => { const l = M2.last; return l && l.game === k && l.at >= t0 ? l : null; };
const mini = (k, opts) => { const f = B.mini && B.mini[k]; return typeof f === 'function' ? f(opts) : Promise.resolve(0); };

// ---------- 🕹️ Fliperama do Bairro ----------
const ARC_MAX = 6;   // fichas por ano
const ARC = [
  { k: 'memory', icon: '🧠', n: 'Memória Turbo', d: '8 pares, contra o relógio', o: { title: '🧠 Memória Turbo', pairs: 8 }, u: p => `${p} pts` },
  { k: 'rhythm', icon: '🥁', n: 'Batuque Hero', d: 'Ritmo em 3 trilhas', o: { title: '🥁 Batuque Hero', diff: 1.15 }, u: p => `${p}%` },
  { k: 'typing', icon: '⌨️', n: 'Datilógrafo Veloz', d: 'Digite antes do chefe chegar', o: { title: '⌨️ Datilógrafo Veloz' }, u: p => `${p} ppm` },
  { k: 'fishing', icon: '🎣', n: 'Pesca Maluca', d: 'Fisgue na hora certa', o: { title: '🎣 Pesca Maluca', sub: 'Peixes de pixel, emoção de verdade.' }, u: p => `${p} pts` },
  { k: 'race', icon: '🚗', n: 'Racha na Estrada de Terra', d: 'Desvie da vaca', o: { title: '🚗 Racha na Estrada de Terra' }, u: p => `${p} pts` },
  { k: 'jokenpo', icon: '✊', n: 'Jokenpô Master', d: 'Melhor de 3', o: { title: '✊ Jokenpô Master' }, u: p => (p >= 2 ? '2 × 0' : p ? '2 × 1' : '—') },
  { k: 'darts', icon: '🎯', n: 'Dardos Malucos', d: '3 dardos, alvo inquieto', o: { title: '🎯 Dardos Malucos' }, u: p => `${p} pts` },
  { k: 'timing', icon: '⏱️', n: 'Reflexo Relâmpago', d: 'Pare na faixa amarela', o: { title: '⏱️ Reflexo Relâmpago', sub: 'Pare na faixa amarela. 3 rodadas!', rounds: 3, speed: 1.3, auto: 0 }, pts: r => clamp(Math.round(num(r)), 0, 2), u: p => (['Errou', 'Bom', 'Perfeito'][p] || String(p)) },
  { k: 'simon', icon: '🔆', n: 'Gênio Bobo', d: 'Repita a sequência', o: { title: '🔆 Gênio Bobo', sub: 'Memorize as luzes e repita.', rounds: 8, auto: 0 }, pts: r => Math.round(num(r)), u: p => `nível ${p}` },
  { k: 'maze', icon: '🏃', n: 'Fuga da Cadeia', d: 'Labirinto com guardas', o: { title: '🏃 Fuga da Cadeia (arcade)', sub: 'Arraste o dedo ou use as setas.', auto: 0 }, pts: r => (r ? 1 : 0), u: p => (p ? 'Escapou!' : '—') },
  { k: 'penalty', icon: '⚽', n: 'Pênalti Fliperama', d: '5 cobranças', o: { title: '⚽ Pênalti Fliperama', sub: 'Toque no canto do gol.', n: 5, auto: 0 }, pts: r => Math.round(num(r)), u: p => plural(p, 'gol', 'gols') }
];
const arcGames = () => ARC.filter(g => B.mini && typeof B.mini[g.k] === 'function');
const arcRec = () => { if (!B.meta.arcade || typeof B.meta.arcade !== 'object') B.meta.arcade = {}; return B.meta.arcade; };
const arcPlay = async g => {
  const G = B.G, cost = B.price(5);
  let sponsor = null;
  if (!B.canPay(cost)) {
    const par = G.me.age < 14 ? B.parents()[0] : null;
    if (!par) return { t: 'Sem trocado nem pra uma ficha. O moço do fliperama te olhou com pena.', icon: '🪙' };
    sponsor = par;
  }
  if (!B.limit('m2_arcade', ARC_MAX)) return { t: 'Acabaram suas fichas do ano. O dono do fliperama mandou você tomar um sol.', icon: '🕹️' };
  if (!sponsor) B.money(-cost);
  const t0 = Date.now();
  let r = 0;
  try { r = await mini(g.k, Object.assign({}, g.o)); } catch (e) { console.error('arcade', e); }
  const l = fresh(g.k, t0);
  let pts = l ? l.pts : g.pts ? g.pts(r) : (typeof r === 'boolean' ? (r ? 1 : 0) : num(r));
  pts = Math.max(0, Math.round(num(pts)));
  const rec = arcRec(), old = rec[g.k];
  const isRec = pts > 0 && (old == null || pts > old);
  if (isRec) { rec[g.k] = pts; B.saveMeta(); }
  B.stat('hap', 1 + Math.floor(Math.random() * 3) + (isRec ? 2 : 0));
  const by = sponsor ? ` (Ficha patrocinada ${sponsor.rel === 'mae' ? 'pela sua mãe' : 'pelo seu pai'}.)` : '';
  if (l && l.quit) return { t: `Você largou a partida de ${g.n} no meio. A máquina engoliu a ficha.${by}`, icon: g.icon, keep: true, nolog: true };
  const txt = isRec
    ? (old == null ? `${g.n}: ${g.u(pts)}. Primeiro recorde registrado na máquina!` : `${g.n}: ${g.u(pts)}. 🏆 NOVO RECORDE! (antes: ${g.u(old)})`)
    : `${g.n}: ${g.u(pts)}.${old != null ? ` Seu recorde continua ${g.u(old)}${pts === old ? ' (igualou!)' : ''}.` : ' Tente de novo!'}`;
  return { t: txt + by, nolog: !(isRec && old != null && B.limit('m2_arcrec', 1)), icon: isRec ? '🏆' : g.icon, c: isRec ? 'good' : '', confetti: isRec && old != null, keep: true };
};
const viewArcade = () => {
  const rec = arcRec(), left = Math.max(0, ARC_MAX - B.used('m2_arcade')), price = B.fmt(B.price(5));
  return {
    title: 'Fliperama do Bairro',
    top: `<div class="m2-arc"><div class="m2-led">${'<i></i>'.repeat(12)}</div><b>🕹️ FLIPERAMA DO BAIRRO</b><small>Ficha: ${esc(price)} · ${left} de ${ARC_MAX} fichas restantes este ano</small></div>`,
    items: [
      { h: 'Máquinas', r: 'seu recorde' },
      ...arcGames().map(g => ({ icon: g.icon, t: g.n, s: g.d, r: rec[g.k] != null ? '🏆 ' + g.u(rec[g.k]) : '—', dis: !left, fn: left ? () => B.ui.act(() => arcPlay(g)) : null })),
      { note: left ? 'Os recordes valem para todas as suas vidas. O dono jura que a máquina de pegar bicho não é roubada.' : 'Fichas do ano esgotadas. Volte no ano que vem!' }
    ]
  };
};
M2.viewArcade = viewArcade;

// ---------- 🎣 Pescar no rio ----------
const riverFish = async () => {
  const G = B.G, a = G.me.age;
  if (!B.limit('m2_fish', 1)) return { t: 'Você já pescou este ano. Deixe um pouco de peixe pros outros!', icon: '🎣' };
  const guia = a < 12 ? (B.npcs(['tio', 'avo', 'pai', 'mae'])[0] || null) : null;
  const t0 = Date.now();
  const total = Math.max(0, Math.round(num(await mini('fishing', { title: '🎣 Pescaria no rio', sub: guia ? `${B.relName(guia)} ${B.first(guia)} te emprestou a vara. Toque quando o peixe morder!` : 'Toque quando o peixe morder!' }))));
  const l = fresh('fishing', t0), list = l && Array.isArray(l.list) ? l.list : [];
  B.stat('hap', 2 + Math.floor(Math.random() * 3));
  if (guia) B.bond(guia, 3);
  if (l && l.quit && !list.length) return { t: 'Você desistiu da pescaria e foi tomar um caldo de cana.', icon: '🎣' };
  const desc = list.length ? list.map(f => `${f.i} ${f.n}`).join(', ') : total > 0 ? 'uns peixinhos' : '';
  const real = list.length ? list.filter(f => !f.j) : total > 2 ? [{ n: 'peixe' }] : [];
  if (!desc) return { t: `Você passou a tarde no rio e não pescou nada. Mas voltou com um bronzeado de pescador${guia ? ` e histórias ${B.gp(guia, 'do', 'da')} ${B.relName(guia).toLowerCase()} ${B.first(guia)}` : ''}.`, icon: '🎣' };
  if (total <= 0 && !real.length) return { t: `Você pescou: ${desc}. Nenhum peixe de verdade, mas a paz do rio valeu a tarde.`, icon: '🎣' };
  const ch = [];
  if (total > 0) ch.push({ t: `💰 Vender na feira (${B.fmt(B.price(total))})`, k: 'sell' });
  if (real.length) ch.push({ t: '🍋 Fritar com limão e farinha', k: 'fry' });
  ch.push({ t: '🎁 Dar pros vizinhos', k: 'give' });
  const i = await B.ui.modal({ icon: '🐟', title: 'Boa pescaria!', text: `Você pescou: ${desc}. O que fazer com isso?`, choices: ch.map(c => ({ t: c.t })) });
  const c = ch[i] || ch[ch.length - 1];
  if (c.k === 'sell') { const v = B.price(total); B.money(v); return { t: `Você vendeu ${desc} na feira por ${B.fmt(v)}. O feirante pechinchou, mas você não arredou o pé.`, icon: '💰', c: 'good' }; }
  if (c.k === 'fry') { B.stat('hap', 5); B.stat('hea', 1); return { t: `Peixe frito com limão, farinha e um ${a < 18 ? 'guaraná' : 'suco gelado'}. Melhor almoço do ano!`, icon: '🍋', c: 'good' }; }
  B.stat('karma', 3); B.stat('hap', 1);
  return { t: `Você distribuiu ${desc} pros vizinhos. A dona Cida mandou um bolo de fubá de volta.`, icon: '🎁', c: 'good' };
};

// ---------- 🏎️ Corrida de kart ----------
const kart = async () => {
  const cost = B.price(80);
  if (B.used('m2_kart') >= 1) return { t: 'Você já correu de kart este ano. O dono da pista pediu um tempo.', icon: '🏁' };
  if (!B.canPay(cost)) return { t: `A bateria de kart custa ${B.fmt(cost)}. Seu cofrinho discorda.`, icon: '💸' };
  B.limit('m2_kart', 1); B.money(-cost);
  const t0 = Date.now();
  const r = clamp(Math.round(num(await mini('race', { title: '🏎️ Kart no kartódromo', sub: 'Kartódromo do interior: tem buraco, vaca e quebra-molas. Toque na faixa para desviar!', car: '🏎️' }))), 0, 2);
  const l = fresh('race', t0);
  if (l && l.quit) { B.stat('hap', -1); return { t: 'Você estacionou o kart no meio da corrida e foi comer pastel. Dinheiro perdido, dignidade também.', icon: '🏎️' }; }
  if (r === 2) { B.stat('hap', 7 + Math.floor(Math.random() * 4)); B.friends().forEach(f => B.bond(f, 1)); return { t: 'Você venceu a bateria sem um arranhão! Subiu no pódio e estourou um guaraná como se fosse champanhe.', icon: '🏆', c: 'good', confetti: true }; }
  if (r === 1) { B.stat('hap', 3 + Math.floor(Math.random() * 3)); return { t: `Chegou em ${2 + Math.floor(Math.random() * 3)}º lugar. Bateu em uns pneus, mas jura que foi culpa do vento.`, icon: '🏎️', c: 'good' }; }
  B.stat('hap', 1); if (B.chance(0.3)) B.stat('hea', -2);
  return { t: `Você rodou na primeira curva e foi ultrapassad${B.o()} por uma criança de 9 anos. Pelo menos o capacete era bonito.`, icon: '💥', c: 'bad' };
};

// ---------- 🎯 Dardos no bar ----------
const barDarts = async () => {
  const G = B.G, cost = B.price(40);
  if (B.used('m2_darts') >= 1) return { t: 'O dono do bar escondeu os dardos de você até o ano que vem.', icon: '🎯' };
  if (!B.canPay(cost)) return { t: `Sem ${B.fmt(cost)} nem pra rodada da aposta. Você ficou só olhando.`, icon: '💸' };
  B.limit('m2_darts', 1); B.money(-cost);
  const tipsy = B.chance(0.4);
  const t0 = Date.now();
  const pts = clamp(Math.round(num(await mini('darts', { title: '🎯 Dardos no bar', sub: tipsy ? 'Depois de duas cervejas, o alvo parece dançar ainda mais...' : 'Valendo a próxima rodada! Toque quando o alvo passar pela mira.', wobble: tipsy ? 7 : 2 }))), 0, 250);
  const l = fresh('darts', t0);
  if (l && l.quit) return { t: 'Você saiu de fininho no meio da partida. A galera ainda está te esperando pra pagar a rodada.', icon: '🍺' };
  if (pts >= 100) {
    const v = B.price(120); B.money(v); B.stat('hap', 6); B.friends().forEach(f => B.bond(f, 2));
    let extra = '';
    if (B.chance(0.12)) { const p = B.newNpc({ rel: 'amigo', age: clamp(G.me.age + B.rand(-6, 8), 18, 90), bond: B.rand(45, 60) }); extra = ` E ainda fez amizade com ${B.name(p)}, ${B.gp(p, 'o campeão', 'a campeã')} do bar.`; }
    return { t: `${pts} pontos! A galera pagou a rodada e você ainda levou ${B.fmt(v)} da aposta.${extra}`, icon: '🎯', c: 'good', confetti: pts >= 130 };
  }
  if (pts >= 50) { B.stat('hap', 3); return { t: `${pts} pontos. Empate técnico com o tiozinho da mesa 4. Cada um pagou a sua.`, icon: '🎯', c: 'good' }; }
  const v = B.price(60); B.money(-v); B.stat('hap', -1);
  return { t: `${pts} pontos. Um dardo foi parar no pastel de alguém. Você perdeu a aposta e pagou a rodada (${B.fmt(v)}).`, icon: '🍺', c: 'bad' };
};

// ---------- 🎸 Show ao vivo (carreira musical) ----------
const musicFameOf = n => (n < 500 ? 0 : clamp(Math.round(Math.log10(n) * 14 - 36), 0, 100));
const liveShow = async () => {
  const G = B.G, m = G.career && G.career.music;
  if (!m) return null;
  // show conta no teto anual de ações grandes, como o show da tela de Música (special.js)
  if (!B.used('m2_show')) { const cheio = B.bigFull && B.bigFull(); if (cheio) return cheio; }
  if (!B.limit('m2_show', 1)) return { t: 'Você já fez seu show ao vivo deste ano. Sua garganta agradece.', icon: '🤐' };
  if (B.bigUse) B.bigUse();
  const fans = Math.max(0, num(m.fans));
  const venue = fans > 200000 ? 'um estádio lotado' : fans > 20000 ? 'uma casa de shows' : fans > 2000 ? 'um bar com palco' : 'uma festinha de aniversário do seu primo';
  const t0 = Date.now();
  const s = clamp(Math.round(num(await mini('rhythm', { title: '🎸 Show ao vivo!', sub: `Hoje é em ${venue}. Toque no ritmo!`, diff: fans > 200000 ? 1.25 : fans > 20000 ? 1.1 : 0.95 }))), 0, 100);
  const l = fresh('rhythm', t0);
  const q = s / 100;
  const crowd = Math.min(80000, Math.max(25, Math.round(fans * B.randf(0.03, 0.09)))); // um estádio tem limite
  const ticket = fans > 200000 ? 120 : fans > 20000 ? 40 : 10;   // parte do artista (o show padrão paga ~3x mais)
  const pay = Math.round(B.price(crowd * ticket * (0.25 + 0.6 * q)));
  let gain, hap, msg, c;
  if (l && l.quit) { gain = -Math.round(fans * 0.02); hap = -5; msg = `Você saiu do palco no meio do show em ${venue}. O público gritou "devolve o ingresso!".`; c = 'bad'; }
  else if (s >= 85) { gain = Math.round(crowd * 0.35); hap = 7; msg = `Show histórico em ${venue}! A plateia cantou até o refrão que nem existia.`; c = 'good'; }
  else if (s >= 60) { gain = Math.round(crowd * 0.18); hap = 4; msg = `Ótimo show em ${venue}! Só errou uma entrada e ninguém percebeu.`; c = 'good'; }
  else if (s >= 35) { gain = Math.round(crowd * 0.05); hap = 1; msg = `Show mediano em ${venue}. Teve gente indo pegar cerveja no meio da música.`; c = ''; }
  else { gain = -Math.round(fans * 0.01); hap = -4; msg = `Show desastroso em ${venue}: você atravessou o samba e o som deu microfonia.`; c = 'bad'; }
  if (B.sys.special && B.sys.special.addFans) { m.fans = fans; gain = B.sys.special.addFans(m, gain); } else { const f0 = fans; m.fans = Math.max(0, Math.round(fans + gain)); gain = m.fans - f0; } gain = Math.round(gain) || 0; // mostra o ganho real (depois do teto), nunca '+-0'
  B.money(pay); B.stat('hap', hap);
  const tgt = musicFameOf(m.fans); if (G.fame < tgt) B.fame(Math.min(3, tgt - G.fame));
  const sk = ['canto', 'violao', 'piano', 'bateria'].sort((x, y) => B.skill(y) - B.skill(x))[0];
  B.skill(sk, s >= 60 ? 2 : 1);
  const fanTxt = gain > 0 ? `+${B.short(gain)} ${gain === 1 ? 'fã' : 'fãs'}` : gain < 0 ? `-${B.short(-gain)} ${gain === -1 ? 'fã' : 'fãs'}` : 'nenhum fã novo';
  return { t: `${msg} ${s}% de acertos · ${fanTxt} · cachê de ${B.fmt(pay)}.`, icon: '🎸', c, confetti: s >= 90 };
};

// ---------- ⌨️ Hora extra produtiva (empregos de escritório/TI) ----------
const OFFICE = ['Tecnologia', 'Escritório', 'Finanças', 'Jurídico', 'Comunicação'];
const officeJob = G => { const j = G.job; if (!j || j.custom) return false; const d = B.jobDef(j.id); return !!d && OFFICE.includes(d.cat) && (!B.mesa || B.mesa(G)); };
M2.officeJob = officeJob;
const typingOvertime = async () => {
  const G = B.G;
  if (!G.job) return null;
  if (!B.limit('m2_typing', 1)) return { t: 'Você já fez sua hora extra produtiva deste ano. O RH mandou você ir pra casa.', icon: '🏠' };
  const t0 = Date.now();
  const r = clamp(Math.round(num(await mini('typing', { title: '⌨️ Hora extra produtiva', sub: 'Responda os e-mails antes que o chefe volte do café! Acentos não contam.' }))), 0, 2);
  const l = fresh('typing', t0), j = G.job;
  if (!j) return null;
  const sal = B.sys && B.sys.career && B.sys.career.salary ? num(B.sys.career.salary()) : 0;
  B.stat('hea', -1);
  if (r === 2) {
    const d = B.rand(7, 11), bonus = Math.round(sal * 0.012);
    j.perf = clamp(Math.round(num(j.perf) + d), 0, 100); if (bonus > 0) B.money(bonus); B.stat('hap', 2);
    return { t: `Você digitou tão rápido${l && l.pts ? ` (${l.pts} palavras por minuto)` : ''} que o teclado pediu férias. O chefe notou! Desempenho +${d}${bonus > 0 ? ` e bônus de ${B.fmt(bonus)}` : ''}.`, icon: '⌨️', c: 'good' };
  }
  if (r === 1) { const d = B.rand(3, 5); j.perf = clamp(Math.round(num(j.perf) + d), 0, 100); return { t: `Hora extra cumprida: relatório entregue e café derramado só uma vez. Desempenho +${d}.`, icon: '⌨️', c: 'good' }; }
  j.perf = clamp(Math.round(num(j.perf) - 2), 0, 100); B.stat('hap', -2);
  return { t: l && l.quit ? 'Você fechou o notebook no meio da hora extra e disse que a internet caiu. Desempenho -2.' : 'Você mandou "bom dai grupo" pro e-mail do diretor. Desempenho -2.', icon: '😅', c: 'bad' };
};

// ---------- ✊ Jokenpô com alguém ----------
const JK_RELS = ['irmao', 'primo', 'amigo', 'melhoramigo', 'filho', 'neto', 'namorado', 'noivo', 'conjuge', 'tio', 'sobrinho', 'enteado', 'colega', 'pai', 'mae', 'avo'];
const JK_TIPS = { rock: 'Tem cara de quem adora pedra.', copy: 'Costuma repetir a sua última jogada.', counter: 'Joga o que venceria a sua última jogada.', cycle: 'Segue uma sequência certinha.', random: 'Imprevisível.', freq: 'Repara no que você mais joga.' };
const jkPerson = async p => {
  if (!p || !p.alive) return null;
  if (!B.limit('m2_jkp_' + p.id, 1)) return { t: `${B.first(p)} disse que revanche só no ano que vem.`, icon: '✊' };
  const face = p.age < 13 ? '🧒' : p.age >= 65 ? B.gp(p, '👴', '👵') : B.gp(p, '🧑', '👩');
  const st = pk(Object.keys(JK_TIPS));
  const t0 = Date.now();
  const win = !!(await mini('jokenpo', { title: `✊ Jokenpô com ${B.first(p)}`, foe: { n: B.first(p), i: face, st, tip: JK_TIPS[st], w: ['Ganhei! Vou contar pra todo mundo.', 'Aprende comigo!'], l: ['Revanche! Agora!', 'Você roubou, só pode.'] } }));
  const l = fresh('jokenpo', t0);
  if (l && l.quit) { B.bond(p, -1); return { t: `Você desistiu do jokenpô no meio. ${B.first(p)} te chamou de ${gw('arregão', 'arregona')}.`, icon: '✊' }; }
  if (win) { B.stat('hap', 3); B.bond(p, 2); return { t: `Você venceu ${B.first(p)} no jokenpô e fez a dancinha da vitória. ${B.first(p)} já pediu revanche.`, icon: '✊', c: 'good' }; }
  B.bond(p, 3); B.stat('hap', 1);
  return { t: `${B.first(p)} venceu no jokenpô e ${pk(['vai jogar isso na sua cara por meses.', B.age() < 11 ? `já contou para ${p.age < 15 ? 'o recreio inteiro' : 'a família inteira'}.` : 'já postou no status do ZapZap.', 'comemorou como se fosse final de Copa.'])}`, icon: '✊' };
};

// ---------- menus ----------
B.addMenu('fun', {
  id: 'm2_fun', order: 58, min: 6, top: true,
  item: G => {
    const a = G.me.age, out = [{ h: 'Jogos & passatempos' }];
    out.push({ icon: '🕹️', t: 'Fliperama do Bairro', s: `${arcGames().length} máquinas · ficha ${B.fmt(B.price(5))}`, go: true, fn: () => B.ui.push(viewArcade) });
    out.push({ icon: '🎣', t: 'Pescar no rio', s: B.used('m2_fish') ? 'Você já pescou este ano' : 'Minijogo · 1x por ano · dá pra vender o peixe', fn: () => B.ui.act(riverFish) });
    if (a >= 12) out.push({ icon: '🏎️', t: 'Corrida de kart', s: B.used('m2_kart') ? 'Você já correu este ano' : `Minijogo · ${B.fmt(B.price(80))} · 1x por ano`, fn: () => B.ui.act(kart) });
    if (a >= 18) out.push({ icon: '🎯', t: 'Dardos no bar', s: B.used('m2_darts') ? 'Você já jogou este ano' : 'Minijogo · aposte a rodada com a galera', fn: () => B.ui.act(barDarts) });
    return out;
  }
});
B.addMenu('career', {
  id: 'm2_career', order: 70,
  cond: G => !!((G.career && G.career.music) || officeJob(G)),
  item: G => {
    const out = [{ h: 'Minijogos de trabalho' }];
    if (G.career && G.career.music) out.push({ icon: '🎸', t: 'Fazer show ao vivo (minijogo)', s: B.used('m2_show') ? 'Você já fez o show ao vivo deste ano' : 'Jogo de ritmo · fãs e cachê · 1x por ano', fn: () => B.ui.act(liveShow) });
    if (officeJob(G)) out.push({ icon: '⌨️', t: 'Hora extra produtiva', s: B.used('m2_typing') ? 'Você já fez isso este ano' : 'Minijogo de digitação · desempenho ↑ · 1x por ano', fn: () => B.ui.act(typingOvertime) });
    return out.length > 1 ? out : null;
  }
});
B.addMenu('person', {
  id: 'm2_jkp', order: 80, min: 5,
  cond: (G, p) => !!p && p.alive !== false && JK_RELS.includes(p.rel) && num(p.age) >= 5 && B.perto(p),
  item: (G, p) => [{ h: 'Brincadeiras' }, { icon: '✊', t: 'Desafiar no jokenpô', s: 'Melhor de 3 · minijogo', fn: () => B.ui.act(() => jkPerson(p)) }]
});

})();
