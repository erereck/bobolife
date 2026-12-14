/* BoboLife — gerador de avatares SVG que envelhecem, mudam de humor e refletem a vida */
'use strict';
(function () {
const B = window.B;
const SHIRTS = ['#ff5a4e', '#2bb3a3', '#4d7cfe', '#ffb627', '#8e5cf0', '#3fbf6f', '#f2709c', '#26303f', '#ff8a3d', '#5bc0eb'];
const SUITS = ['#26303f', '#2c3e5c', '#3b3346', '#33404f'];
const TIES = ['#e8325a', '#4d7cfe', '#ffb627', '#2bb3a3', '#8e5cf0'];
const KNITS = ['#a3765a', '#7d8b6a', '#8a6fa8', '#b5525c', '#5f7f99'];
const FUN_HAIR = ['#ff4fa3', '#3d8bff', '#8e5cf0', '#1fc29a', '#ff7a1a', '#e8325a'];
const INK = '#2b2230', GOLD = '#ffc83d', WHITE = '#f4f7fb', SCHOOL = '#2f6fd6';
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
// sorteio determinístico 0..1 por pessoa (semente) e "canal" k — funciona com saves antigos, sem campos novos
const rng = (seed, k) => { let h = (seed ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  r = Math.round(B.clamp(r * f, 0, 255)); g = Math.round(B.clamp(g * f, 0, 255)); b = Math.round(B.clamp(b * f, 0, 255));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};
const grayHair = (hex, age) => {
  if (age < 50) return hex;
  const t = B.clamp((age - 50) / 30, 0, 0.92);
  const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (c, w) => Math.round(c + (w - c) * t);
  return '#' + ((1 << 24) + (m(r, 214) << 16) + (m(g, 214) << 8) + m(b, 218)).toString(16).slice(1);
};
// pessoa sem p.av: genes estáveis derivados do id (antes era aleatório a cada desenho)
const avFrom = p => { const h = hash(p.id + (p.first || '')), r = k => rng(h, k); return { skin: Math.floor(r(1) * B.SKINS.length), hair: Math.floor(r(2) * 6), style: Math.floor(r(3) * 6), eye: Math.floor(r(4) * B.EYES.length), glasses: r(5) < 0.12, beard: r(6) < 0.4, freckles: r(7) < 0.12 }; };

// ---------- profissão → item de cabeça / roupa (só o jogador) ----------
const HEAD_ID = { bombeiro_militar: 'fire', piloto: 'pilot', comissario_bordo: 'pilot', engenheiro_civil: 'hardw', tecnico_seguranca: 'hard', operador_maquinas: 'hard', telemarketing: 'headset', suporte_ti: 'headset', engenheiro_software: 'headset', cientista_dados: 'headset', dev_games: 'headset', locutor: 'headset', dublador: 'headset', lavrador: 'straw', cortador_cana: 'straw', pescador: 'straw', estilista: 'beret', garcom: '', astronauta: '' };
const BONE = { motorista_app: '#26303f', motoboy: '#ff5a4e', caminhoneiro: '#3fbf6f', motorista_onibus: '#4d7cfe', manobrista: '#26303f', entregador_bike: '#ff5a4e', carteiro: '#ffc83d', atendente_mcbobos: '#e8325a', ambulante_praia: '#ff8a3d', frentista: '#2bb3a3', instalador_internet: '#4d7cfe', mecanico: '#4d7cfe', mecanico_aeronaves: '#26303f', borracheiro: '#26303f', gari: '#ff8a3d', agronomo: '#3fbf6f' };
const HEAD_CAT = { 'Construção': 'hard', 'Gastronomia': 'chef', 'Segurança': 'cap', 'Forças Armadas': 'cap', 'Artes': 'beret' };
const SUIT_CAT = { 'Jurídico': 1, 'Finanças': 1, 'Negócios': 1, 'Direito': 1 };
const SUIT_ID = { diplomata: 1, auditor_fiscal: 1, administrador: 1, analista_rh: 1 };
const BOSS = /CEO|CFO|CTO|Diretor|Gerente|Sóci|Presidente|Embaixador|Ministr|Desembargador|Reitor|Controller|Superintendente|Head |VP |Empresári|Executiv/;
const NPC_SUIT = /advogad|juiz|juíza|ceo|cfo|cto|diretor|gerente|sóci[oa]|promotor|desembargador|ministr|embaixador|empresári|executiv|contador|banqueir|delegad|economista|controller|procurador|auditor|corretor|reitor|diplomata|superintendente/i;
const NPC_COAT = /médic|enfermei|enfermagem|dentista|cirurgi|pediatra|psiquiatra|dermatologista|farmacêutic|veterinári|clínico|ortodontista/i;

// ---------- cabelos (frente). c = cor, t = topo do cabelo ----------
const HAIR_F = [
  (c, hr, cy, t) => `<path d="M${50 - hr - 1} ${cy + 2} Q${50 - hr - 2} ${t - 4} 50 ${t} Q${50 + hr + 2} ${t - 4} ${50 + hr + 1} ${cy + 2} Q${50 + 8} ${cy - 14} 50 ${cy - 16} Q${50 - 12} ${cy - 12} ${50 - hr - 1} ${cy + 2}Z" fill="${c}"/>`,
  (c, hr, cy, t) => `<path d="M${50 - hr} ${cy - 2} Q${50 - hr} ${t - 2} 50 ${t} Q${50 + hr} ${t - 2} ${50 + hr} ${cy - 2} Q${50 + 6} ${cy - 16} ${50 - hr} ${cy - 2}Z" fill="${c}"/><circle cx="${50 + hr - 2}" cy="${t + 2}" r="7" fill="${c}"/>`,
  (c, hr, cy, t) => `<path d="M${50 - hr - 1} ${cy + 4} Q${50 - hr - 3} ${t - 4} 50 ${t} Q${50 + hr + 3} ${t - 4} ${50 + hr + 1} ${cy + 4} L${50 + hr - 3} ${cy - 8} Q50 ${cy - 18} ${50 - hr + 3} ${cy - 8}Z" fill="${c}"/>`,
  (c, hr, cy, t) => `<g fill="${c}">${[-18, -9, 0, 9, 18].map(x => `<circle cx="${50 + x}" cy="${t + 5 - Math.abs(x) / 5}" r="8"/>`).join('')}<circle cx="${50 - hr + 2}" cy="${cy - 6}" r="7"/><circle cx="${50 + hr - 2}" cy="${cy - 6}" r="7"/></g>`,
  (c, hr, cy, t) => `<path d="M${50 - hr} ${cy} Q${50 - hr} ${t - 2} 50 ${t} Q${50 + hr} ${t - 2} ${50 + hr} ${cy} Q50 ${cy - 20} ${50 - hr} ${cy}Z" fill="${c}"/><circle cx="50" cy="${t - 5}" r="8" fill="${c}"/>`,
  (c, hr, cy, t) => `<path d="M${50 - hr - 1} ${cy + 1} Q${50 - hr} ${t - 3} 50 ${t} Q${50 + hr} ${t - 3} ${50 + hr + 1} ${cy + 1} Q${50 - 2} ${cy - 22} ${50 - hr - 1} ${cy + 1}Z" fill="${c}"/>`,
  // 6 black power (frente; o volume vem de trás)
  (c, hr, cy, t) => `<path d="M${50 - hr} ${cy - 1} Q${50 - hr} ${t - 2} 50 ${t - 1} Q${50 + hr} ${t - 2} ${50 + hr} ${cy - 1} Q58 ${cy - 13} 50 ${cy - 13} Q42 ${cy - 13} ${50 - hr} ${cy - 1}Z" fill="${c}"/>`,
  // 7 franja reta (cabelo longo atrás)
  (c, hr, cy, t) => `<path d="M${50 - hr - 1} ${cy + 4} Q${50 - hr - 2} ${t - 4} 50 ${t} Q${50 + hr + 2} ${t - 4} ${50 + hr + 1} ${cy + 4} L${50 + hr - 3} ${cy - 9} L${50 - hr + 3} ${cy - 9}Z" fill="${c}"/>`,
  // 8 maria-chiquinha (os rabinhos vêm de trás)
  (c, hr, cy, t) => `<path d="M${50 - hr} ${cy} Q${50 - hr} ${t - 2} 50 ${t} Q${50 + hr} ${t - 2} ${50 + hr} ${cy} Q50 ${cy - 20} ${50 - hr} ${cy}Z" fill="${c}"/>`
];
const BUZZ = (c, hr, cy, t) => `<path d="M${50 - hr + 1} ${cy - 8} Q50 ${t - 1} ${50 + hr - 1} ${cy - 8} Q50 ${t + 6} ${50 - hr + 1} ${cy - 8}Z" fill="${c}" opacity=".9"/>`;
const HAIR_M = [
  (c, hr, cy, t) => `<path d="M${50 - hr} ${cy - 4} Q${50 - hr} ${t - 2} 50 ${t - 1} Q${50 + hr} ${t - 2} ${50 + hr} ${cy - 4} Q${50 + 10} ${cy - 15} ${50 - hr} ${cy - 4}Z" fill="${c}"/>`,
  (c, hr, cy, t) => `<path d="M${50 - hr} ${cy - 2} Q${50 - hr - 1} ${t - 3} 50 ${t - 2} Q${50 + hr + 1} ${t - 3} ${50 + hr} ${cy - 2} L${50 + hr - 2} ${cy - 10} Q${50 - 6} ${cy - 14} ${50 - 10} ${cy - 18} Q${50 - 14} ${cy - 10} ${50 - hr} ${cy - 2}Z" fill="${c}"/>`,
  BUZZ,
  (c, hr, cy, t) => `<g fill="${c}">${[-16, -8, 0, 8, 16].map(x => `<circle cx="${50 + x}" cy="${t + 4 - Math.abs(x) / 6}" r="7"/>`).join('')}</g>`,
  (c, hr, cy, t) => `<path d="M${50 - hr} ${cy - 4} Q${50 - hr} ${t} 50 ${t} Q${50 + hr} ${t} ${50 + hr} ${cy - 4} Q50 ${cy - 12} ${50 - hr} ${cy - 4}Z" fill="${c}"/><path d="M44 ${t + 1} l6 -9 l6 9z" fill="${c}"/>`,
  (c, hr, cy, t) => `<path d="M${50 - hr - 1} ${cy + 6} Q${50 - hr - 2} ${t - 3} 50 ${t - 1} Q${50 + hr + 2} ${t - 3} ${50 + hr + 1} ${cy + 6} L${50 + hr - 3} ${cy - 8} Q50 ${cy - 16} ${50 - hr + 3} ${cy - 8}Z" fill="${c}"/>`,
  HAIR_F[6],
  // 7 cuia / franja
  (c, hr, cy, t) => `<path d="M${50 - hr - 1} ${cy} Q${50 - hr - 1} ${t - 3} 50 ${t - 1} Q${50 + hr + 1} ${t - 3} ${50 + hr + 1} ${cy} L${50 + hr - 2} ${cy - 9} L${50 - hr + 2} ${cy - 9}Z" fill="${c}"/>`,
  // 8 moicano (laterais raspadas + crista)
  (c, hr, cy, t) => BUZZ(c, hr, cy, t).replace('opacity=".9"', 'opacity=".3"') + `<path d="M45 ${t + 8} L44 ${t - 3} L47.5 ${t} L50 ${t - 8} L52.5 ${t} L56 ${t - 3} L55 ${t + 8}Z" fill="${c}"/>`
];
// entradas (calvície estágio 1): cabelo só nas laterais e um topete no meio
const RECEDING = (c, hr, cy, t) => `<path d="M${50 - hr} ${cy - 3} Q${50 - hr} ${t - 2} 50 ${t - 1} Q${50 + hr} ${t - 2} ${50 + hr} ${cy - 3} Q${50 + hr - 3} ${cy - 15} ${50 + hr - 9} ${cy - 19} Q57 ${cy - 22} 50 ${cy - 15} Q43 ${cy - 22} ${50 - hr + 9} ${cy - 19} Q${50 - hr + 3} ${cy - 15} ${50 - hr} ${cy - 3}Z" fill="${c}"/>`;
const AFRO_BUMPS = [-180, -150, -120, -90, -60, -30, 0].map(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]);

// ---------- itens de cabeça (no máximo um) ----------
const hat = (h, cy, hr, jid) => {
  const T = cy - hr, L = 50 - hr, Rt = 50 + hr;
  const dome = (fill, base, inset = 1) => `<path d="M${L + inset} ${T + base} Q${L + inset} ${T - 10} 50 ${T - 10} Q${Rt - inset} ${T - 10} ${Rt - inset} ${T + base}Z" fill="${fill}"/>`;
  switch (h) {
    case 'hard': case 'hardw': { // capacete de obra (branco = engenheiro)
      const c = h === 'hard' ? '#ffc83d' : WHITE, d = h === 'hard' ? '#e0a400' : '#c9d3dd';
      return dome(c, 9) + `<path d="M50 ${T - 9} v13" stroke="${d}" stroke-width="3"/><rect x="${L - 4}" y="${T + 6}" width="${2 * hr + 8}" height="5" rx="2.5" fill="${d}"/>`;
    }
    case 'fire': // capacete de bombeiro
      return `<ellipse cx="50" cy="${T + 8}" rx="${hr + 8}" ry="4" fill="#9e2a1f"/>` + dome('#d93a2b', 8) + `<path d="M46.5 ${T - 5} h7 v4 q-3.5 4.5 -7 0z" fill="${GOLD}"/>`;
    case 'cap': case 'pilot': { // quepe (polícia/exército/piloto)
      const c = h === 'pilot' ? '#1f2f4f' : (jid === 'exercito' || /^ml_ex_/.test(jid || '')) ? '#3b5232' : /^ml_mb_/.test(jid || '') ? '#f4f4f4' : /^ml_fab_/.test(jid || '') ? '#2c4a7a' : '#22344a', b = h === 'pilot' ? GOLD : '#111';
      return `<path d="M${L - 1} ${T + 8} Q${L} ${T - 9} 50 ${T - 9} Q${Rt} ${T - 9} ${Rt + 1} ${T + 8}Z" fill="${c}"/><rect x="${L - 1}" y="${T + 5}" width="${2 * hr + 2}" height="4" rx="2" fill="${b}"/><path d="M${L + 3} ${T + 8} q${hr - 3} 7 ${2 * hr - 6} 0z" fill="#111"/><circle cx="50" cy="${T + 1}" r="2.6" fill="${GOLD}"/>`;
    }
    case 'bone': { // boné com aba de lado
      const c = BONE[jid] || '#4d7cfe', d = shade(c, 0.78);
      return `<path d="M${L} ${T + 9} Q${L} ${T - 9} 50 ${T - 9} Q${Rt} ${T - 9} ${Rt} ${T + 9}Z" fill="${c}"/><path d="M${L + 2} ${T + 9} Q50 ${T + 4} ${Rt + 8} ${T + 9} Q50 ${T + 15} ${L + 2} ${T + 9}Z" fill="${d}"/><circle cx="50" cy="${T - 8}" r="1.6" fill="${d}"/>`;
    }
    case 'straw': // chapéu de palha
      return `<ellipse cx="50" cy="${T + 7}" rx="${hr + 9}" ry="4.5" fill="#d9b45a"/>` + dome('#e8c872', 7, 4) + `<rect x="${L + 4}" y="${T + 2}" width="${2 * hr - 8}" height="3.5" fill="#b5462f"/>`;
    case 'beret': // boina de artista
      return `<ellipse cx="52" cy="${T}" rx="${hr + 2}" ry="7" fill="#c2334a" transform="rotate(-10 52 ${T})"/><path d="M53 ${T - 7} l1 -3" stroke="#c2334a" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'chef':
      return `<path d="M${L + 4} ${T + 6} h${2 * hr - 8} v-6 h-${2 * hr - 8}z" fill="#fff" stroke="#ddd"/><circle cx="40" cy="${T - 6}" r="9" fill="#fff"/><circle cx="50" cy="${T - 10}" r="10" fill="#fff"/><circle cx="60" cy="${T - 6}" r="9" fill="#fff"/>`;
    case 'headset': // atendimento / TI / locução
      return `<path d="M${L - 2} ${cy} Q${L - 2} ${T - 8} 50 ${T - 8} Q${Rt + 2} ${T - 8} ${Rt + 2} ${cy}" stroke="${INK}" stroke-width="2.6" fill="none"/><rect x="${L - 5}" y="${cy - 5}" width="7" height="12" rx="3.5" fill="${INK}"/><rect x="${Rt - 2}" y="${cy - 5}" width="7" height="12" rx="3.5" fill="${INK}"/><path d="M${L - 1} ${cy + 5} Q${L + 1} ${cy + 15} 40 ${cy + 15}" stroke="${INK}" stroke-width="1.8" fill="none"/><circle cx="39.5" cy="${cy + 15}" r="2.2" fill="${INK}"/>`;
    case 'phones': // fone grandão de músico
      return `<path d="M${L - 2} ${cy} Q${L - 2} ${T - 8} 50 ${T - 8} Q${Rt + 2} ${T - 8} ${Rt + 2} ${cy}" stroke="#26303f" stroke-width="4" fill="none"/><g fill="#ff5a4e"><ellipse cx="${L - 1}" cy="${cy + 2}" rx="5" ry="8"/><ellipse cx="${Rt + 1}" cy="${cy + 2}" rx="5" ry="8"/></g><g fill="#26303f"><ellipse cx="${L - 1}" cy="${cy + 2}" rx="2" ry="4.5"/><ellipse cx="${Rt + 1}" cy="${cy + 2}" rx="2" ry="4.5"/></g>`;
    case 'grad': // capelo de formatura
      return `<path d="M${L + 3} ${T - 1} v8 q${hr - 3} 4 ${2 * hr - 6} 0 v-8z" fill="#1e1b2e"/><path d="M50 ${T - 11} L${Rt + 5} ${T - 4} L50 ${T + 3} L${L - 5} ${T - 4}Z" fill="#26303f"/><path d="M50 ${T - 4} L${Rt} ${T} v9" stroke="${GOLD}" stroke-width="1.6" fill="none"/><circle cx="${Rt}" cy="${T + 10}" r="1.8" fill="${GOLD}"/>`;
    case 'crown': // coroa real
      return `<path d="M35 ${T + 2} L33 ${T - 12} L42 ${T - 5} L50 ${T - 16} L58 ${T - 5} L67 ${T - 12} L65 ${T + 2}Z" fill="#ffd23f" stroke="#c99a00" stroke-width="1.4" stroke-linejoin="round"/><circle cx="50" cy="${T - 16}" r="2.2" fill="#e8325a"/><circle cx="33" cy="${T - 12}" r="1.6" fill="#4d7cfe"/><circle cx="67" cy="${T - 12}" r="1.6" fill="#4d7cfe"/><circle cx="50" cy="${T - 2}" r="2" fill="#e8325a"/>`;
    case 'astro': // capacete de astronauta (bolha por cima de tudo)
      return `<circle cx="50" cy="${cy + 2}" r="${hr + 11}" fill="#cfeaff" fill-opacity=".22" stroke="#e6ebf2" stroke-width="4"/><path d="M${L - 2} ${cy - 8} q4 -14 18 -19" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round"/>`;
  }
  return '';
};

B.avatar = (p, o = {}) => {
  if (!p) return '';
  if (p.rel === 'pet') return `<div class="av-emoji"${o.dead || p.alive === false ? ' style="filter:grayscale(1)"' : ''}>${p.icon || '🐾'}</div>`;
  const av = p.av || avFrom(p);
  const age = p.age ?? 30;
  const isMe = p.id === 'me';
  const meG = isMe && B.G && B.G.me ? B.G : null;   // corpo do jogador (doenças, traços)
  const G0 = meG && !o.plain ? meG : null;           // contexto de vida do jogador (emprego, prisão, fama...)
  const mood = o.dead || p.alive === false ? -1 : isMe ? p.hap : (p.bond ?? 60);
  const seed = hash(`${av.skin}.${av.hair}.${av.style}.${av.eye}.${av.glasses ? 1 : 0}${av.beard ? 1 : 0}${av.freckles ? 1 : 0}|${String(p.first || '').split(' ')[0]}|${p.g}`);
  const R = k => rng(seed, k);
  const f = p.g === 'f';
  const baby = age < 3, kid = age < 12;
  const traits = (isMe && Array.isArray(p.traits) && p.traits) || [];
  const dis = id => !!(meG && Array.isArray(meG.dis) && meG.dis.some(d => d.id === id));
  const P = x => (B.price ? B.price(x) : x);
  // pele e cabelo
  const skin = B.SKINS[av.skin] || B.SKINS[2];
  const skinD = shade(skin, 0.86);
  const hair0 = B.HAIR_COLORS[av.hair] || B.HAIR_COLORS[0];
  const funHair = isMe && age >= 13 && age <= 29 && (traits.includes('artista') || traits.includes('aventureiro'));
  const hair = funHair ? FUN_HAIR[Math.floor(R(10) * FUN_HAIR.length)] : grayHair(hair0, age);
  const hairD = shade(hair, 0.8);
  const beardC = grayHair(hair0, age + 8); // barba fica grisalha antes do cabelo
  // situação de vida (só o jogador)
  const jail = !!(G0 && G0.prison);
  const job = G0 && G0.job;
  const jd = job && B.jobDef ? B.jobDef(job.id) : null;
  const jid = jd ? jd.id : '', jcat = jd ? jd.cat || '' : '';
  const jt = String(jd && jd.ladder ? (jd.ladder[Math.min(job.lvl || 0, jd.ladder.length - 1)] || [''])[0] : (job && job.custom) || '');
  const space = !!(G0 && G0.space && G0.space.inSpace);
  const royal = G0 ? (G0.royal ? ['monarch', 'heir', 'emerito'].includes(G0.royal.st) : G0.mode === 'royal') : !!p.royal;
  let nw = 0;
  if (G0 && B.netWorth) { try { nw = B.netWorth(G0); } catch (e) { nw = G0.money || 0; } }
  // item de cabeça — prioridade: prisão > (espaço) > profissão > música/formatura > coroa > óculos escuros
  let head = '';
  if (G0) {
    if (!jail) {
      if (space && !baby) head = 'astro';
      else if (jd && !baby) head = HEAD_ID[jid] ?? (BONE[jid] ? 'bone' : HEAD_CAT[jcat] || '');
      if (!head && !baby) {
        if (G0.career && G0.career.music) head = 'phones';
        else if (Array.isArray(G0.moments) && G0.moments.some(m => m.age === age && m.icon === '🎓')) head = 'grad';
      }
      if (!head && royal) head = 'crown';
      if (!head && (G0.fame || 0) >= 60 && age >= 6) head = 'shades';
    }
  } else if (p.royal) head = 'crown';
  // roupa
  let fit = 'tee';
  if (G0) {
    const stg = G0.edu && G0.edu.stage;
    if (jail) fit = 'jail';
    else if (space || jid === 'astronauta') fit = 'astro';
    else if (jcat === 'Saúde' && jid !== 'personal_trainer') fit = 'coat';
    else if (jid === 'bombeiro_militar') fit = 'fire';
    else if (jcat === 'Segurança' || jcat === 'Forças Armadas') fit = 'guard';
    else if (jid === 'garcom') fit = 'waiter';
    else if (jcat === 'Gastronomia') fit = 'chef';
    else if (royal && age >= 3) fit = 'royal';
    else if (age >= 6 && age <= 17 && (stg === 'fund' || stg === 'medio')) fit = 'school';
    else if (age >= 18 && (SUIT_CAT[jcat] || SUIT_ID[jid] || (jcat === 'Aviação' && jid !== 'mecanico_aeronaves') || BOSS.test(jt) || nw >= P(3e6))) fit = 'suit';
    else if (age >= 16 && nw >= P(4e5)) fit = 'polo';
    else if (age >= 16 && nw < -P(15000)) fit = 'patch';
  } else {
    const pj = typeof p.job === 'string' ? p.job : '';
    if (p.royal && age >= 3) fit = 'royal';
    else if (age >= 20 && NPC_COAT.test(pj)) fit = 'coat';
    else if (age >= 20 && (NPC_SUIT.test(pj) || (p.money || 0) >= P(2e6))) fit = 'suit';
    else if (age >= 6 && age <= 17 && R(14) < 0.45) fit = 'school';
    else if (age >= 16 && (p.money || 0) >= P(3e5)) fit = 'polo';
  }
  if (fit === 'tee' && age >= 65) fit = 'knit';
  const shirt = SHIRTS[hash(p.id + (p.first || '')) % SHIRTS.length];
  const body = { jail: '#ff8a3d', coat: WHITE, guard: '#2f4a3a', fire: '#b8352a', waiter: WHITE, chef: WHITE, astro: '#eef2f6', royal: '#4a2f80', school: SCHOOL, suit: jcat === 'Aviação' ? '#1f2f4f' : SUITS[Math.floor(R(15) * SUITS.length)], knit: KNITS[Math.floor(R(16) * KNITS.length)] }[fit] || shirt;
  // geometria
  const hr = baby ? 27 : kid ? 25 : 23;
  const cy = baby ? 50 : kid ? 47 : 45;
  const nk = cy + hr, top = cy - hr - 2;
  const bw = baby ? 30 : kid ? 34 : 40;
  let s = '';
  // estilo de cabelo: 0–5 genético; 6 black power, 7 franja, 8 maria-chiquinha (F) / moicano (M)
  let st = (((av.style | 0) % 6) + 6) % 6;
  if (!baby) {
    const rs = R(2), pAfro = av.skin >= 4 ? 0.3 : av.skin >= 3 ? 0.12 : 0.04;
    if (rs < pAfro) st = 6;
    else if (rs < pAfro + 0.13) st = 7;
    else if (f && age < 16 && rs < pAfro + 0.27) st = 8;
    if (!f && age >= 13 && age <= 40 && (traits.includes('encrenqueiro') || (!isMe && age >= 15 && age <= 35 && R(9) < 0.03))) st = 8;
  }
  if (head && head !== 'shades') { if (st === 6) st = 3; else if (st === 8 && !f) st = 2; else if (st === 4) st = f ? 2 : 0; }
  // calvície: sempre com a doença; parte dos homens a partir dos 40 (entradas → careca)
  let bald = dis('calvicie') ? 2 : 0;
  if (!f && !bald && !baby && R(8) < 0.4) { const on = 40 + Math.floor(R(9) * 12); bald = age >= on + 12 ? 2 : age >= on ? 1 : 0; }
  // cabelo de trás (antes do corpo: emoldura o rosto sem cobrir o pescoço)
  if (!baby && !bald) {
    if (f && (st === 0 || st === 2 || st === 4 || st === 7)) s += `<path d="M${50 - hr - 2} ${cy - 2} Q${50 - hr - 6} ${nk + 14} ${50 - hr + 6} ${nk + 16} L${50 + hr - 6} ${nk + 16} Q${50 + hr + 6} ${nk + 14} ${50 + hr + 2} ${cy - 2}Z" fill="${hairD}"/>`;
    else if (f && st === 3) s += `<circle cx="50" cy="${cy - 2}" r="${hr + 9}" fill="${hairD}"/>`;
    if (st === 6) { const ac = cy - 6, aR = hr + 8; s += `<g fill="${hair}"><circle cx="50" cy="${ac}" r="${aR}"/>${AFRO_BUMPS.map(([x, y]) => `<circle cx="${+(50 + (aR - 2) * x).toFixed(1)}" cy="${+(ac + (aR - 2) * y).toFixed(1)}" r="6"/>`).join('')}</g>`; }
    else if (st === 8 && f) s += `<g fill="${hair}"><circle cx="${50 - hr - 4}" cy="${cy - 3}" r="8"/><circle cx="${50 + hr + 4}" cy="${cy - 3}" r="8"/></g>`;
  }
  // corpo / roupa
  const dome = (fill, i = 0) => `<path d="M${50 - bw + i} 104 Q${50 - bw + i} ${nk + 8} 50 ${nk + 6} Q${50 + bw - i} ${nk + 8} ${50 + bw - i} 104Z" fill="${fill}"/>`;
  s += dome(body);
  if (fit === 'school') s += dome(WHITE, 7); // camiseta branca com mangas azuis
  s += `<path d="M${50 - 7} ${nk - 4} h14 v8 q-7 5 -14 0z" fill="${skinD}"/>`;
  const collar = c => baby ? '' : age >= 14 && f ? `<path d="M${50 - 9} ${nk + 6} q9 7 18 0" stroke="${c}" stroke-width="2" fill="none"/>` : `<path d="M44 ${nk + 5} l6 6 l6 -6" stroke="${c}" stroke-width="2" fill="none"/>`;
  switch (fit) {
    case 'suit':
      s += `<path d="M43 ${nk + 3} L50 ${nk + 19} L57 ${nk + 3}Z" fill="${WHITE}"/><path d="M43 ${nk + 3} L48 ${nk + 18} M57 ${nk + 3} L52 ${nk + 18}" stroke="${shade(body, 1.7)}" stroke-width="1.6" fill="none"/>` +
        (f ? `<circle cx="50" cy="${nk + 8}" r="1.6" fill="${GOLD}"/>` : `<path d="M48.5 ${nk + 5} h3 l-.6 2.6 h-1.8z M49 ${nk + 7.6} h2 l1.3 7 l-2.3 2.6 l-2.3 -2.6z" fill="${TIES[Math.floor(R(17) * TIES.length)]}"/>`);
      break;
    case 'coat':
      s += `<path d="M44 ${nk + 3} L50 ${nk + 13} L56 ${nk + 3}Z" fill="#7fc8d8"/><path d="M44 ${nk + 3} L47 ${nk + 26} M56 ${nk + 3} L53 ${nk + 26}" stroke="#c9d3dd" stroke-width="1.6" fill="none"/><path d="M40 ${nk + 6} q-4 12 4 16 M60 ${nk + 6} q4 12 -4 16" stroke="#5b6b7a" stroke-width="2" fill="none"/><circle cx="52" cy="${nk + 23}" r="3" fill="#5b6b7a"/>`;
      break;
    case 'school':
      s += collar(SCHOOL) + `<circle cx="${50 + bw * 0.45}" cy="${nk + 15}" r="2.6" fill="${SCHOOL}"/>`;
      break;
    case 'polo':
      s += `<path d="M42 ${nk + 3} L50 ${nk + 9} L47 ${nk + 12}Z M58 ${nk + 3} L50 ${nk + 9} L53 ${nk + 12}Z" fill="${shade(body, 1.25)}"/><path d="M50 ${nk + 9} v8" stroke="${shade(body, 0.7)}" stroke-width="1.4"/>`;
      break;
    case 'knit': // cardigã de vovô/vovó
      s += `<path d="M44 ${nk + 3} L50 ${nk + 13} L56 ${nk + 3}Z" fill="${WHITE}"/><path d="M50 ${nk + 13} V99" stroke="${shade(body, 0.7)}" stroke-width="1.6"/><g fill="${shade(body, 0.62)}"><circle cx="52.6" cy="${nk + 15}" r="1.3"/><circle cx="52.6" cy="${nk + 21}" r="1.3"/><circle cx="52.6" cy="${nk + 27}" r="1.3"/></g>`;
      break;
    case 'patch': // endividado: camiseta remendada
      s += collar(shade(body, 0.75)) + `<rect x="${50 + bw - 19}" y="${nk + 15}" width="7" height="6" rx="1" fill="${shade(body, 0.72)}"/><path d="M${50 + bw - 18} ${nk + 16} l5 4 M${50 + bw - 13} ${nk + 16} l-5 4" stroke="#fff" stroke-width=".7"/>`;
      break;
    case 'guard':
      s += collar(shade(body, 0.75)) + `<path d="M35 ${nk + 13} l3 -2 l3 2 v3 q-3 3 -6 0z" fill="${GOLD}"/>`;
      break;
    case 'fire':
      s += collar(shade(body, 0.75)) + `<rect x="${50 - bw + 4}" y="${nk + 22}" width="${2 * bw - 8}" height="3.5" fill="#ffd23f"/>`;
      break;
    case 'waiter':
      s += `<path d="M44 ${nk + 6} l6 3 l6 -3 v6 l-6 -3 l-6 3z" fill="#1e1b2e"/>`;
      break;
    case 'chef':
      s += `<path d="M43 ${nk + 4} q7 4 14 0" stroke="#c9d3dd" stroke-width="2" fill="none"/><g fill="#c9d3dd"><circle cx="45" cy="${nk + 12}" r="1.4"/><circle cx="55" cy="${nk + 12}" r="1.4"/><circle cx="45" cy="${nk + 19}" r="1.4"/><circle cx="55" cy="${nk + 19}" r="1.4"/></g>`;
      break;
    case 'astro':
      s += `<path d="M37 ${nk + 5} q13 7 26 0" stroke="#9aa6b2" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="62" y="${nk + 14}" width="8" height="5" rx="1" fill="#4d7cfe"/>`;
      break;
    case 'royal': // faixa real
      s += collar(GOLD) + `<path d="M37 ${nk + 10} L${50 + bw - 6} 97" stroke="#ffd23f" stroke-width="4.5"/>`;
      break;
    case 'jail':
      s += collar(shade(body, 0.75)) + `<text x="50" y="${nk + 22}" font-size="9" font-family="monospace" font-weight="700" text-anchor="middle" fill="#1e1b2e">${(String(p.first || 'X').length * 7919) % 9000 + 1000}</text>`;
      break;
    default:
      s += collar(shade(body, 0.75));
  }
  // orelhas e cabeça
  s += `<ellipse cx="${50 - hr + 1}" cy="${cy + 3}" rx="4.5" ry="6" fill="${skinD}"/><ellipse cx="${50 + hr - 1}" cy="${cy + 3}" rx="4.5" ry="6" fill="${skinD}"/>`;
  s += `<ellipse cx="50" cy="${cy}" rx="${hr}" ry="${hr + (baby ? 0 : 2)}" fill="${skin}"/>`;
  // rugas
  if (age >= 55) {
    const w = age >= 75 ? 0.55 : 0.35;
    s += `<g stroke="${skinD}" stroke-width="1.3" fill="none" opacity="${w + 0.3}" stroke-linecap="round"><path d="M42 ${cy - 13} q8 -2 16 0"/><path d="M${50 - 15} ${cy + 9} q-2 4 0 7"/><path d="M${50 + 15} ${cy + 9} q2 4 0 7"/>${age >= 70 ? `<path d="M44 ${cy - 17} q6 -2 12 0"/>` : ''}</g>`;
  }
  // sardas
  if (av.freckles || (av.skin <= 1 && R(13) < 0.15)) s += `<g fill="${shade(skin, 0.75)}"><circle cx="38" cy="${cy + 6}" r="0.9"/><circle cx="41" cy="${cy + 8}" r="0.9"/><circle cx="36" cy="${cy + 9}" r="0.9"/><circle cx="62" cy="${cy + 6}" r="0.9"/><circle cx="59" cy="${cy + 8}" r="0.9"/><circle cx="64" cy="${cy + 9}" r="0.9"/></g>`;
  // espinhas (adolescência ou acne)
  if ((age >= 13 && age <= 17 && R(6) < 0.5) || (age >= 11 && dis('acne'))) s += `<g fill="#e8706a"><circle cx="57" cy="${cy - 11}" r="1.1"/><circle cx="36.5" cy="${cy + 12}" r="1"/><circle cx="61.5" cy="${cy + 14}" r=".9"/></g>`;
  // bochechas (felizes ou crianças)
  if (mood > 55 || age < 10) s += `<ellipse cx="37" cy="${cy + 8}" rx="4.5" ry="3" fill="#ff7b7b" opacity=".35"/><ellipse cx="63" cy="${cy + 8}" rx="4.5" ry="3" fill="#ff7b7b" opacity=".35"/>`;
  // olhos
  const ey = cy + 1, eye = B.EYES[av.eye] || B.EYES[0];
  if (mood < 0) {
    s += `<g stroke="${INK}" stroke-width="2.2" stroke-linecap="round"><path d="M38 ${ey - 3} l6 6 M44 ${ey - 3} l-6 6"/><path d="M56 ${ey - 3} l6 6 M62 ${ey - 3} l-6 6"/></g>`;
  } else if (mood > 85) {
    s += `<g stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M37 ${ey + 1} q4 -5 8 0"/><path d="M55 ${ey + 1} q4 -5 8 0"/></g>`;
  } else {
    const er = baby ? 3.6 : 3.2;
    s += `<ellipse cx="41" cy="${ey}" rx="${er}" ry="${er + 0.6}" fill="#fff"/><ellipse cx="59" cy="${ey}" rx="${er}" ry="${er + 0.6}" fill="#fff"/>`;
    s += `<circle cx="41.4" cy="${ey + 0.4}" r="${er - 0.9}" fill="${eye}"/><circle cx="59.4" cy="${ey + 0.4}" r="${er - 0.9}" fill="${eye}"/>`;
    s += `<circle cx="42.3" cy="${ey - 0.7}" r="0.9" fill="#fff"/><circle cx="60.3" cy="${ey - 0.7}" r="0.9" fill="#fff"/>`;
    if (f && !kid) s += `<g stroke="${INK}" stroke-width="1.3" stroke-linecap="round"><path d="M37.6 ${ey - 2.6} l-1.6 -1.4"/><path d="M62.4 ${ey - 2.6} l1.6 -1.4"/></g>`;
  }
  // sobrancelhas
  if (!baby) {
    const bc = shade(hair, 0.9), sad = mood >= 0 && mood < 30;
    s += `<g stroke="${bc}" stroke-width="${f ? 1.6 : 2.4}" stroke-linecap="round" fill="none">` +
      (sad ? `<path d="M36 ${ey - 6} q4 -3 9 0" transform="rotate(10 40 ${ey - 6})"/><path d="M55 ${ey - 6} q4 -3 9 0" transform="rotate(-10 60 ${ey - 6})"/>`
        : `<path d="M36 ${ey - 7} q4 -3 9 0"/><path d="M55 ${ey - 7} q4 -3 9 0"/>`) + `</g>`;
  }
  // nariz
  s += `<path d="M50 ${cy + 3} q-2 5 1 6" stroke="${skinD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  // pelos faciais (homens 18+, ~35%): barba cheia, cavanhaque, bigode ou barba por fazer
  const my = cy + 13;
  if (!f && age >= 18 && av.beard && R(1) < 0.88) {
    const r = R(11);
    const beard = `M${50 - hr + 4} ${cy + 4} Q${50 - hr + 6} ${nk + 6} 50 ${nk + 3} Q${50 + hr - 6} ${nk + 6} ${50 + hr - 4} ${cy + 4} Q60 ${cy + 18} 50 ${cy + 17} Q40 ${cy + 18} ${50 - hr + 4} ${cy + 4}Z`;
    const stache = `M43 ${my - 2} q3.5 -3 7 -1.3 q3.5 -1.7 7 1.3 q-3.5 -.6 -7 -.2 q-3.5 -.4 -7 .2z`;
    if (r < 0.3) s += `<path d="${beard} ${stache}" fill="${beardC}" opacity=".92"/>`;
    else if (r < 0.55) s += `<path d="${stache} M45 ${cy + 18} q5 2.4 10 0 l-1.2 5.5 q-3.8 3 -7.6 0z" fill="${beardC}"/>`;
    else if (r < 0.8) s += `<path d="M41.5 ${my - 1.5} q4 -5 8.5 -2.5 q4.5 -2.5 8.5 2.5 q-4 -1.2 -8.5 -.6 q-4.5 -.6 -8.5 .6z" fill="${beardC}"/>`;
    else s += `<path d="${beard} ${stache}" fill="${beardC}" opacity=".3"/>`;
  }
  // boca (batom opcional; aparelho em parte dos 10–15 quando sorri)
  const lip = f && age >= 16 && R(5) < 0.4 ? '#c8324f' : '#7a2030';
  const braces = age >= 10 && age <= 15 && R(7) < 0.4 && mood >= 55;
  if (mood < 0) s += `<path d="M44 ${my} h12" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
  else if (mood >= 80) s += `<path d="M42 ${my - 2} q8 10 16 0z" fill="#7a2030"${lip !== '#7a2030' ? ` stroke="${lip}" stroke-width="1.4" stroke-linejoin="round"` : ''}/><path d="M44 ${my - 1.5} q6 3 12 0" fill="#fff"/>`;
  else if (braces) s += `<path d="M43 ${my - 1.5} q7 7 14 0z" fill="#7a2030"/><path d="M44.5 ${my - 1} q5.5 2.2 11 0" fill="#fff"/>`;
  else if (mood >= 55) s += `<path d="M43 ${my - 1} q7 6 14 0" stroke="${lip}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  else if (mood >= 30) s += `<path d="M44 ${my} q6 1.5 12 0" stroke="${lip}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  else s += `<path d="M43 ${my + 2} q7 -6 14 0" stroke="${lip}" stroke-width="2.2" fill="none" stroke-linecap="round"/>${mood < 15 ? `<path d="M37 ${ey + 4} q-1 4 1 6" stroke="#5bc0eb" stroke-width="2" fill="none"/>` : ''}`;
  if (braces) s += `<path d="M44.8 ${my - 0.6} q5.2 2 10.4 0" stroke="#8e9aa6" stroke-width="1.5" stroke-dasharray="1.2 1.4" fill="none"/>`;
  if (baby && mood >= 0) s += `<circle cx="50" cy="${my + 1}" r="4.2" fill="#f2709c"/><circle cx="50" cy="${my + 1}" r="1.8" fill="#ffd1e0"/>`;
  // cabelo da frente
  if (baby) s += `<path d="M47 ${cy - hr + 2} q3 -7 6 -2 q-3 -1 -3 3" fill="${hair}"/>`;
  else if (bald === 1) s += RECEDING(hair, hr, cy, top);
  else if (bald) s += `<path d="M${50 - hr} ${cy} q-1 -6 3 -9" stroke="${hair}" stroke-width="4" fill="none"/><path d="M${50 + hr} ${cy} q1 -6 -3 -9" stroke="${hair}" stroke-width="4" fill="none"/><path d="M41 ${cy - hr + 5} q5 -3 11 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45" fill="none"/>`;
  else {
    s += (f ? HAIR_F : HAIR_M)[st](hair, hr, cy, top);
    if (st === 8 && f) s += `<g fill="#ff4f8b"><circle cx="${50 - hr - 1}" cy="${cy - 4}" r="2.3"/><circle cx="${50 + hr + 1}" cy="${cy - 4}" r="2.3"/></g>`;
  }
  // brincos (~55% delas, alguns deles)
  const er4 = R(4);
  if (f ? er4 < 0.55 : age >= 15 && er4 > 0.92) {
    const x1 = 50 - hr + 1.5, x2 = 50 + hr - 1.5;
    if (f && age >= 13 && R(12) < 0.45) s += `<g fill="none" stroke="${GOLD}" stroke-width="1.3"><circle cx="${x1}" cy="${cy + 11.5}" r="2.6"/><circle cx="${x2}" cy="${cy + 11.5}" r="2.6"/></g>`;
    else s += `<circle cx="${x1}" cy="${cy + 9.5}" r="1.7" fill="${GOLD}"/>` + (f ? `<circle cx="${x2}" cy="${cy + 9.5}" r="1.7" fill="${GOLD}"/>` : '');
  }
  // óculos escuros (famosos) ou de grau (convivem com qualquer item de cabeça)
  if (head === 'shades') s += `<path d="M34 ${ey - 1.5} L${50 - hr + 2} ${ey - 3} M66 ${ey - 1.5} L${50 + hr - 2} ${ey - 3}" stroke="#1e1b2e" stroke-width="1.6"/><g fill="#1e1b2e"><rect x="34" y="${ey - 4.5}" width="14" height="9" rx="4"/><rect x="52" y="${ey - 4.5}" width="14" height="9" rx="4"/></g><path d="M48 ${ey - 1.5} h4" stroke="#1e1b2e" stroke-width="1.8"/><path d="M36.5 ${ey - 2} l3 -1.4 M54.5 ${ey - 2} l3 -1.4" stroke="#fff" stroke-width="1.2" opacity=".6"/>`;
  else if ((av.glasses && age >= 6) || dis('miopia')) s += `<g stroke="${INK}" stroke-width="1.8" fill="rgba(255,255,255,.18)"><circle cx="41" cy="${ey}" r="6.5"/><circle cx="59" cy="${ey}" r="6.5"/><path d="M47.5 ${ey} h5" /></g>`;
  // item de cabeça
  if (head && head !== 'shades') s += hat(head, cy, hr, jid);
  const gray = mood < 0 ? ' style="filter:grayscale(1) brightness(1.05)"' : '';
  return `<svg viewBox="0 0 100 100" class="av"${gray} aria-hidden="true">${s}</svg>`;
};
})();
