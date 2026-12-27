/* BoboLife — O país do quintal (prefixo mn_): declarar a independência de onde você mora e governar com a família.
   CARREGAR DEPOIS de nacao_leis.js e nacao_pauta.js, ANTES de ese.js. Quem não funda não sente: um convite na descoberta e só.

   G.mn = { n: nome, ar: artigo, l: lugar, y: ano, a: a sua idade na fundação, b: [desenho, cores, símbolo], mt: lema, c$: moeda, t: tesouro,
            L: [{ k: lei, x: texto, p: pena, y, a: idade de quem escreveu, w: quem escreveu, se não foi você }], g: [[id, pasta, sigla, motivo, luto]],
            r: reuniões, u: { assunto: [ano, propostas já tentadas em bits] }, us: { frases já ditas },, d: decretos { hino, fer, fuso, emb }, h: [[ano, texto]], v: passaporte [[nome, ano, 0 turista · 1 cidadão · 2 barrado]], fk: quem já veio,
            p: quem preside, se não é você [id, ano, golpe?], c: carta enviada [país, ano], rc: resposta [país, ano, texto], o: sessão aberta,
            gv: ano em que foi para a gaveta, z: ano do último uso, wh: onde você morava, f: quem fundou { n, g }, her: 1 herdado, lz: { momento: ano } } */
'use strict';
(function () {
const B = window.B, MN = B && B.sys && B.sys.nacao; if (!MN || !MN.PAUTA || !B.addMenu) return;
const UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), id = G => G.me.age, H = () => B.sys.home || {};
const fresh = (k, L) => (B.freshPick ? B.freshPick('mnz_' + k, L) : B.pick(L));
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h ^ (h >>> 15)) >>> 0; };
const FAM = new Set(['mae', 'pai', 'irmao', 'avo', 'tio', 'primo', 'filho', 'neto', 'sogro', 'cunhado', 'padrasto', 'enteado', 'sobrinho', 'genro']);
const st = G => (G && G.mn && typeof G.mn === 'object' ? G.mn : null), vale = G => { const m = st(G); return m && !m.gv ? m : null; }, vige = G => { const m = st(G); return m && !m.her && m.L.length ? m : null; }; // na gaveta não há reunião, mas a lei continua valendo
const novo = (m, k, L) => { const u = m.us || (m.us = {}), I = L.map((_, i) => i).filter(i => L[i] && !((u[k] || 0) >> i & 1)); if (!I.length) return ''; const i = B.pick(I); u[k] = (u[k] || 0) | 1 << i; return L[i]; }; // cada frase da ata sai uma vez por vida
const livre = G => !!(G && G.me && !G.dead && !(B.away && B.away()));

// ==== NOMES E TEXTO
const LUG = { quintal: ['do Quintal', 'no quintal', 'num balde virado'], varanda: ['da Varanda', 'na varanda', 'numa cadeira de plástico'], laje: ['da Laje', 'na laje', 'num caixote'], quarto: ['do Quarto', 'no quarto', 'na cama'], sala: ['da Sala', 'na sala', 'no braço do sofá'], garagem: ['da Garagem', 'na garagem', 'num pneu'], sitio: ['do Sítio', 'no sítio', 'na porteira'], cela: ['da Cela', 'na cela', 'no beliche de cima'], jardim: ['do Jardim', 'no jardim', 'num banco de pedra'] };
MN.predio = G => { try { if (H().predio) return !!H().predio(G); const w = H().where(G); return w === 'pais' ? H().paisPredio(G) : /apart|apto|quitinete|kitnet|flat|cobertura|studio|estúdio|loft/i.test(w === 'casa' ? (G.assets.find(z => z.uid === G.home) || {}).name || '' : (G.rent || {}).name || ''); } catch (e) { return false; } };
const lugares = G => {
  if (G.prison) return ['cela'];
  const w = H().where ? H().where(G) : 'pais'; let L;
  if (w === 'palacio' || (w === 'casa' && B.rico(G) && !MN.predio(G))) L = ['jardim', 'varanda', 'sala'];
  else if (MN.predio(G)) L = ['varanda', 'quarto', 'sala'];
  else if (w === 'sem') L = ['quarto', 'sala'];
  else L = ['quintal', 'laje', 'garagem', 'quarto'];
  return G.si ? ['sitio'].concat(L) : L;
};
MN.chefeBR = G => !!(G.country === 'BR' && G.career && G.career.pol && G.career.pol.office === 'presidente');
const nome = p => (typeof p === 'string' ? p : !p ? 'alguém' : p.obj ? p.first : p.rel === 'mae' || p.rel === 'pai' ? B.gp(p, 'o seu pai', 'a sua mãe') : FAM.has(p.rel) ? `${B.gp(p, 'o seu', 'a sua')} ${B.relName(p).toLowerCase()} ${p.first}` : p.first);
const COM = { de: s => (/^el[ea]$/.test(s) ? 'd' + s : /^(os?|as?) /.test(s) ? 'd' + s : 'de ' + s), a: s => (/^as? /.test(s) ? 'à' + s.slice(1) : /^os? /.test(s) ? 'a' + s : 'a ' + s), por: s => (/^(os?|as?) /.test(s) ? 'pel' + s : 'por ' + s) };
const tx = MN.tx = (s, c) => String(s).replace(/\{(?:(de|a|por) )?([A-Za-z]+1?)(?::([^|}]*)\|([^}]*))?\}/g, (m, pre, k, x, y) => {
  const j = k in c ? k : k[0].toLowerCase() + k.slice(1); let v = c[j];
  if (x !== undefined) return v && v.g === 'f' ? y : x;
  if (v == null) return j === 'q' || j === 'v' ? 'alguém' : '';
  if (typeof v !== 'number') v = nome(v); if (pre) v = COM[pre](v);
  return /^[A-Z]/.test(k) ? B.cap(String(v)) : v;
}).replace(/\.”(?=[,)])/g, '”').replace(/\.”\./g, '.”');
const art = n => (/^(rep|na[çc]|ilha|fed|conf|terra|uni|casa|prov|vila|zona)/i.test(n) || /l[âa]ndia$/i.test(n) ? 'a' : /^(rei|imp|prin|pa[íi]s|estado |terr|gr[ãa]o|duc|sul|condado|outro)/i.test(n) ? 'o' : /^estados /i.test(n) ? 'os' : '');
const MOEDA = { tampinha: ['tampinha', 'tampinhas'], figurinha: ['figurinha', 'figurinhas'], folha: ['folha de mangueira', 'folhas de mangueira'] };
const base = MN.base = (G, x) => {
  const m = st(G), a = m.ar ? m.ar + ' ' : '', L = m.L[0], g = LUG[m.l] || LUG.quintal, M = MOEDA[m.c$] || MOEDA.tampinha, pr = m.p && B.npc(m.p[0]);
  return Object.assign({ N: m.n, oN: a + m.n, dN: a ? COM.de(a + m.n) : 'de ' + m.n, eu: G.me, n: pop(G), hab: pop(G) === 1 ? 'um habitante' : pop(G) + ' habitantes', m: M[1], m1: M[0], t: Math.max(0, m.t), em: g[1], ban: g[2], onde: g[1], ondeS: g[1].replace(/^n/, ''), pais: B.COUNTRIES[G.country].name,
    ini: (LUG[m.l0 || m.l] || g)[1], Ia: m.a, hino: m.d.hino, fer: m.d.fer, Pr: pr && pr.alive ? pr : null }, L ? leiC(m, L) : { A: 'Preâmbulo', L: m.mt + '.', Y: m.y, I: m.a }, x || {});
};
const leiC = (m, l) => ({ L: l.x || (MN.LEI[l.k] || {}).t || '', A: `Artigo ${m.L.indexOf(l) + 1}º`, Y: l.y, I: l.a });

// ==== O GABINETE
const chave = p => (p.rel === 'pet' ? (MN.CARGOS[p.species] ? p.species : 'bicho') : p.rel === 'avo' ? (p.g === 'f' ? 'avof' : 'avom') : p.rel === 'filho' || p.rel === 'enteado' ? (p.age < 3 ? 'bebe' : 'filho' + (p.age < 12 ? 1 : p.age < 18 ? 2 : 3)) : p.rel === 'neto' ? (p.age < 3 ? 'bebe' : p.age < 12 ? 'neto1' : 'neto2') : p.rel === 'noivo' ? 'namorado' : MN.CARGOS[p.rel] ? p.rel : 'parente');
const cargo = (p, usados) => {
  const of = p.age >= 20 && p.job && hash(p.id) % 3 && MN.OFICIOS.find(o => o[0].test(p.job)), L = MN.CARGOS[chave(p)], k = hash(p.id + p.first) % L.length;
  return (of && !usados.includes(of[1]) ? of.slice(1) : null) || L.slice(k).concat(L, MN.CARGOS.parente).find(c => !usados.includes(c[0])) || MN.CARGOS.parente[0];
};
const VEM = ['conjuge', 'noivo', 'mae', 'pai', 'avo', 'pet', 'irmao', 'filho', 'namorado', 'enteado', 'neto', 'melhoramigo', 'padrasto', 'tio', 'sogro', 'amigo', 'primo', 'cunhado'], TOPE = 6;
const aqui = (G, p) => p && p.alive && !p.away && VEM.includes(p.rel) && (!H().perto || H().perto(G, p)) && B.perto(p); // amigo que foi morar fora não senta à mesa
const SAUDADE = ['mae', 'pai', 'avo', 'conjuge', 'irmao', 'melhoramigo', 'pet'];
const arruma = G => { // completa as cadeiras e troca a pasta de quem cresceu
  const m = st(G); if (G.prison) return m.g;
  m.g = m.g.filter(z => { const p = B.npc(z[0]); return p && (p.alive ? aqui(G, p) : z[4] || SAUDADE.includes(p.rel)); });
  while (m.g.filter(z => !B.npc(z[0]).alive).length > 3) m.g.splice(m.g.findIndex(z => !B.npc(z[0]).alive), 1);
  if (m.u.vaga && m.u.vaga[1] === 7) m.g.forEach(z => { if (!B.npc(z[0]).alive) z[4] = z[4] || 1; });
  const us = () => m.g.map(z => z[1]);
  m.g.forEach(z => { const p = B.npc(z[0]); if (p.alive && /^(filho|neto)/.test(p.rel) && !MN.CARGOS[chave(p)].some(c => c[0] === z[1]) && !MN.OFICIOS.some(o => o[1] === z[1])) { const c = cargo(p, us()); z.splice(1, 3, c[0], c[1], c[2]); } });
  let v = m.g.filter(z => B.npc(z[0]).alive && !z[5]).length, pets = m.g.filter(z => B.npc(z[0]).rel === 'pet').length, fila = G.npcs.filter(p => aqui(G, p) && !m.g.some(z => z[0] === p.id)).sort((p, q) => VEM.indexOf(p.rel) - VEM.indexOf(q.rel) || (q.bond || 0) - (p.bond || 0));
  for (const p of fila) {
    if (v >= TOPE) { // mesa cheia: quem é de casa toma a cadeira de quem é de fora
      if (!['conjuge', 'filho', 'enteado', 'neto', 'mae', 'pai'].includes(p.rel)) continue;
      const z = m.g.filter(g => { const q = B.npc(g[0]); return q.alive && !g[5] && ['irmao', 'melhoramigo', 'padrasto', 'tio', 'sogro', 'amigo', 'primo', 'cunhado'].includes(q.rel); }).sort((a, b) => VEM.indexOf(B.npc(b[0]).rel) - VEM.indexOf(B.npc(a[0]).rel))[0];
      if (z) { m.g.splice(m.g.indexOf(z), 1); v--; } else if (v >= TOPE + 2) continue;
    }
    if (p.rel === 'pet' && pets >= 2) continue; const c = cargo(p, us()); m.g.push([p.id, c[0], c[1], c[2]]); v++; if (p.rel === 'pet') pets++; }
  return m.g;
};
MN.vivos = G => (st(G) && !G.prison ? st(G).g.map(z => B.npc(z[0])).filter(p => aqui(G, p)) : []);
MN.memoria = (G, pid, n) => { const z = st(G).g.find(g => g[0] === pid); if (z) z[4] = n; };
const pop = G => { const v = MN.vivos(G).length; return G.prison ? 2 : 1 + v + (v >= 5 ? 1 : 0); };
const min = (o, i) => ({ p: { obj: 1, rel: 'pet', first: o[0], g: o[1], icon: o[2], alive: true, id: 'mn_o' + i }, pasta: o[3], sig: o[4], mot: o[5] });
const gab = G => { // quem está à mesa hoje
  if (G.prison) return MN.COISAS_CELA.map(min);
  const L = st(G).g.filter(z => aqui(G, B.npc(z[0]))).map(z => ({ p: B.npc(z[0]), pasta: z[1], sig: z[2], mot: z[3] }));
  return L.length < 3 ? L.concat(MN.COISAS.slice(0, 4 - L.length).map(min)) : L;
};
const gente = (G, f) => { const L = gab(G).filter(z => !f || f(z)), h = L.filter(z => z.p.rel !== 'pet'); return (h.length ? B.pick(h) : L.length ? B.pick(L) : gab(G)[0]).p; };
const lembra = (G, fora) => { // quem levanta com a Constituição na mão
  const R = ['avo', 'mae', 'irmao', 'pai', 'melhoramigo', 'filho', 'tio', 'primo', 'neto', 'amigo'], L = G.npcs.filter(p => p.alive && !p.away && p.age >= 9 && R.includes(p.rel) && !(fora || []).includes(p.id)).sort((p, q) => R.indexOf(p.rel) - R.indexOf(q.rel));
  return L.length ? L[Math.floor(Math.pow(Math.random(), 1.6) * L.length)] : 'alguém da família';
};

// ==== DESENHOS: bandeira, geladeira, mesa
const PAL = [['Goiabada com queijo', '#b8323e', '#f7e3b0', '#fffaf0', '#7a1e2b'], ['Sol na piscina', '#f2b13c', '#17798a', '#fff8e4', '#12525f'], ['Quintal molhado', '#2f7d4f', '#8cc152', '#fbf7e6', '#1f4f35'], ['Céu de pipa', '#3b7dd8', '#ff7a4d', '#ffffff', '#1f3f7a'], ['Uva e casca', '#6b3fa0', '#f3c14b', '#fff6ea', '#3d2166'], ['Barro e telha', '#c65d2e', '#3f3a52', '#fbeedd', '#5a2a16'], ['Sorvete napolitano', '#ef8fa8', '#6a4230', '#fff3d9', '#5b2f22'], ['Noite de apagão', '#232044', '#f2b13c', '#f6f1ff', '#232044']];
const DES = [['Três faixas', (a, b) => `<path fill="${b}" d="M0 13.300h60v13.400H0z"/>`], ['Faixas em pé', (a, b) => `<path fill="${b}" d="M20 0h20v40H20z"/>`], ['Cruz', (a, b) => `<path fill="${b}" d="M15 0h9v15h36v9H24v16h-9V24H0v-9h15z"/>`], ['Diagonal', (a, b) => `<path fill="${b}" d="M60 0v40H0z"/>`], ['Triângulo', (a, b, c) => `<path fill="${b}" d="M0 20h60v20H0z"/><path fill="${c}" d="M0 0l28 20L0 40z"/>`], ['Raios', (a, b) => `<path fill="${b}" d="M30 20L0 0h14zM30 20L24 0h12zM30 20L46 0h14zM30 20l30-8v16zM30 20l30 20H46zM30 20l6 20H24zM30 20L14 40H0zM30 20L0 28V12z"/>`], ['Moldura', (a, b, c) => `<path fill="${b}" d="M4.500 4.500h51v31h-51z"/><path fill="${c}" d="M7 7h46v26H7z" opacity=".25"/>`], ['Ondas', (a, b) => `<path fill="${b}" d="M0 22q7.500-7 15 0t15 0 15 0 15 0v18H0z"/><path d="M0 31q7.500-6 15 0t15 0 15 0 15 0" fill="none" stroke="${a}" stroke-width="2.500"/>`], ['Quatro quadros', (a, b) => `<path fill="${b}" d="M30 0h30v20H30zM0 20h30v20H0z"/>`]];
const SIM = [['Sol', '<circle cx="12" cy="12" r="5"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.200 4.200l3 3M16.800 16.800l3 3M4.200 19.800l3-3M16.800 7.200l3-3" stroke="S" stroke-width="2.400"/>'], ['Chinelo', '<path d="M12 1c5 0 6.500 5 5.500 10S16.500 23 12 23 7.500 16 6.500 11 7 1 12 1z"/><path d="M12 6l-4.500 7M12 6l4.500 7" stroke="F" stroke-width="2.200"/>'], ['Pata', '<ellipse cx="12" cy="16.500" rx="6" ry="5"/><circle cx="4.500" cy="10.500" r="2.600"/><circle cx="9" cy="5.500" r="2.700"/><circle cx="15" cy="5.500" r="2.700"/><circle cx="19.500" cy="10.500" r="2.600"/>'], ['Panela', '<path d="M4 9.500h16V17a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M1 12.500h3M20 12.500h3M5 6.500h14M12 3v3" stroke="S" stroke-width="2.200"/>'], ['Pipa', '<path d="M13 1l7 8-9 8-6-8z"/><path d="M11 17q-5 2-2 4t-3 2" fill="none" stroke="S" stroke-width="1.700"/>'], ['Guarda-chuva', '<path d="M1 12a11 10 0 0 1 22 0z"/><path d="M12 11v9a2.500 2.500 0 0 0 5 0" fill="none" stroke="S" stroke-width="2"/>'], ['Banana', '<path d="M5 2c-1 11 5 18 16 19 1.500-2 0-3-1-3C12 16 8 10 8 2z"/>'], ['Xícara', '<path d="M3 8.500h14V15a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M17 10.500h2a2.500 2.500 0 0 1 0 5h-2M7 6q-1.500-2 0-4.500M12 6q-1.500-2 0-4.500" fill="none" stroke="S" stroke-width="1.800"/>'], ['Estrela', '<path d="M12 1l3.200 7 7.600.8-5.700 5.100 1.700 7.500L12 17.500l-6.800 3.900 1.700-7.500L1.200 8.800 8.800 8z"/>'], ['Peixe', '<path d="M1 12q8-9 15 0l6.500-5v10L16 12q-7 9-15 0z"/><circle cx="6" cy="11.300" r="1.300" fill="F"/>'], ['Coração', '<path d="M12 21C4 15 1 11 1 7a5.500 5.500 0 0 1 11-1 5.500 5.500 0 0 1 11 1c0 4-3 8-11 14z"/>'], ['Lua', '<path d="M16 2a10 10 0 1 0 6.500 13A8.500 8.500 0 0 1 16 2z"/>']];
const bandeira = MN.bandeira = (b, cls) => { const p = PAL[b[1]] || PAL[0], d = DES[b[0]] || DES[0], s = SIM[b[2]] || SIM[0]; return `<svg class="mn-bd ${cls || ''}" viewBox="0 0 60 40" role="img" aria-label="Bandeira: ${d[0].toLowerCase()}, ${p[0].toLowerCase()}, ${s[0].toLowerCase()}"><path fill="${p[1]}" d="M0 0h60v40H0z"/>${d[1](p[1], p[2], p[3])}<circle cx="30" cy="20" r="11" fill="${p[3]}"/><g transform="translate(22.200 12.200) scale(.65)" fill="${p[4]}" stroke-linecap="round">${s[1].replace(/"S"/g, `"${p[4]}"`).replace(/"F"/g, `"${p[3]}"`)}</g></svg>`; };
if (B.css) B.css(`.mn-bd{display:block;width:100%;height:auto;border-radius:3px;box-shadow:0 0 0 1px rgba(30,27,46,.18)}.ri .mn-bd{width:34px}
.mn-gel{background:linear-gradient(100deg,light-dark(#dfe8ea,#2c3440),light-dark(#c9d6da,#232a35));border-radius:var(--r);padding:20px 12px 16px;margin:2px 0 12px;position:relative}
.mn-gel:after{content:'';position:absolute;right:9px;top:26px;width:7px;height:74px;border-radius:5px;background:light-dark(#9fb0b6,#4d5968)}
.mn-pap{position:relative;background:#fffdf3;color:#2a2540;border-radius:3px;padding:18px 16px 14px;margin:0 14px 0 2px;box-shadow:0 3px 9px rgba(20,18,34,.22);transform:rotate(-.7deg)}
.mn-pap:before,.mn-pap:after{content:'';position:absolute;top:-8px;width:20px;height:20px;border-radius:50%;box-shadow:0 2px 3px rgba(20,18,34,.3)}.mn-pap:before{left:14px;background:#ff5a4e}.mn-pap:after{right:14px;background:#14a39a}
.mn-cab{display:flex;gap:12px;align-items:center}.mn-cab .mn-bd{flex:none;width:88px;transform-origin:0 50%;animation:mn-v 3.6s ease-in-out infinite}@keyframes mn-v{50%{transform:skewY(2.200deg) scaleX(.975)}}
.mn-pap h3{font:700 21px/1.12 var(--f-t);margin:0;overflow-wrap:anywhere}.mn-pap em{display:block;font-size:14px;line-height:1.3;margin-top:4px;color:#5d566f}
.mn-pap ol{list-style:none;margin:12px 0 0;padding:0}.mn-pap li{padding:8px 0;border-top:1px dashed #cfc7b4;font-size:16px;line-height:1.34}.mn-pap li b{font:600 13px var(--f-t);color:#a1322a;margin-right:5px}.mn-pap li small,.mn-pie{display:block;font-size:13px;line-height:1.35;color:#5d566f}.mn-pie{border-top:1px dashed #cfc7b4;margin:4px 0 0;padding-top:8px}
.mn-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px;margin:0 0 10px}.mn-g>div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 5px;text-align:center;font-size:12.500px;line-height:1.25;color:var(--tx2)}.mn-g i{display:flex;align-items:center;justify-content:center;width:50px;height:50px;margin:0 auto 3px;font-style:normal;overflow:hidden;border-radius:50%}.mn-g b{display:block;font:600 13.500px/1.15 var(--f-t);color:var(--tx);overflow-wrap:anywhere}.mn-g .va{border-style:dashed}.mn-g .va i{filter:grayscale(1);opacity:.55}
.mn-ms{position:relative;height:104px;margin:0 0 12px;border-radius:var(--r);overflow:hidden;background:light-dark(#f4ead9,#2b2636)}.mn-ms>div{position:absolute;left:0;right:0;bottom:30px;display:flex;justify-content:center}.mn-ms>div>*{width:52px;height:52px;flex:0 1 52px;margin:0 -1px;display:flex;align-items:flex-end;justify-content:center}.mn-ms span{position:absolute;left:14px;right:14px;bottom:0;height:34px;border-radius:9px 9px 0 0;display:flex;align-items:center;justify-content:center;gap:16px;font-size:16px}.mn-ms .mn-bd{position:absolute;top:8px;left:10px;width:38px}
.mn-t{font-size:17px;line-height:1.42;margin:0 4px 10px}.mn-a{font-size:14.500px;line-height:1.4;margin:0 4px 8px;color:var(--tx2)}
.mn-c{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:4px 0 12px}.mn-c span{border:2.500px solid var(--k);color:var(--k);border-radius:50%;width:98px;height:98px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font:600 12.500px/1.15 var(--f-t);padding:6px;overflow:hidden;overflow-wrap:anywhere}.mn-c small{font-size:12px}
.mn-f{max-width:190px;margin:4px auto 10px}.mn-f .mn-bd{border-radius:5px;box-shadow:0 0 0 1px rgba(30,27,46,.18),0 6px 14px rgba(20,18,34,.18)}.mn-n{text-align:center;font:700 23px/1.15 var(--f-t);margin:0 0 2px;overflow-wrap:anywhere}.mn-l{text-align:center;font-size:15px;color:var(--tx2);margin:0 0 12px}
.row.mn-ir{position:sticky;bottom:6px;z-index:2;box-shadow:0 0 0 6px var(--bg),0 -10px 18px 4px var(--bg),0 44px 0 6px var(--bg)}
.mn-sl{width:92px;float:right;margin:0 0 6px 10px;padding:5px;background:#fff;outline:2px dotted #b9b2c6;outline-offset:-1px}.mn-ca{background:#fffdf3;color:#2a2540;border-radius:6px;padding:14px;font-size:16px;line-height:1.42;overflow:hidden;text-align:left}
@media (prefers-reduced-motion:reduce){.mn-cab .mn-bd{animation:none}}`);
const papel = (G, m) => {
  const c = base(G), pr = c.Pr, quem = m.f ? `Fundado por ${m.f.n}` : 'Fundado por você';
  return `<div class="mn-gel"><div class="mn-pap"><div class="mn-cab">${bandeira(m.b)}<div><h3>${esc(m.n)}</h3><em>“${esc(m.mt)}”</em></div></div><ol>${m.L.map((l, i) => { const p = MN.PENA[l.p]; return `<li><b>Artigo ${i + 1}º</b>${esc(tx(l.x || MN.LEI[l.k].t, c))}<small>Pena: ${esc(tx(p[1], c))}. ${l.y}${l.w ? ', ' + esc(l.w) : l.a < 18 ? `, com ${l.a} anos` : ''}</small></li>`; }).join('')}</ol><p class="mn-pie">${esc(`${quem} ${c.ini}, em ${m.y}.${m.l0 && m.l0 !== m.l ? ` Hoje fica ${c.em}.` : ''} População: ${c.n}. Tesouro: ${c.t} ${c.t === 1 ? c.m1 : c.m}.${pr ? ` Preside: ${pr.first}.` : ''}`)}</p></div></div>`;
};
const mesa = (G, m) => { const p = PAL[m.b[1]] || PAL[0]; return `<div class="mn-ms" aria-hidden="true">${bandeira(m.b)}<div>${gab(G).slice(0, 3).map(z => B.avatar(z.p)).join('')}${B.avatar(G.me)}${gab(G).slice(3, 6).map(z => B.avatar(z.p)).join('')}</div><span style="background:${p[1]}">☕ 📄 🍞</span></div>`; };

// ==== FUNDAR: tudo já vem preenchido; um toque troca, outro declara
const LEMA = ['Aqui ninguém manda. Eu aviso', 'Unidos, mas cada um no seu canto', 'Primeiro o almoço', 'Pequeno, mas com varal', 'Cabe mais um', 'Devagar, que o chão está molhado', 'Quem chegou, ajuda', 'A gente vê isso depois', 'Não fui eu', 'Tudo sob controle, menos o controle', 'Nenhum direito a menos, nenhum prato a mais', 'Entre, mas limpe o pé'];
const nomes = G => {
  const s = B.shuffle(lugares(G).slice()), D = s.map(l => LUG[l][0]), f = G.me.first, av = B.npcs('avo')[0], pt = B.npcs('pet')[0], ir = B.npcs('irmao'), L = [];
  D.slice(0, 2).forEach((d, i) => L.push([i ? 'Reino Unido ' + d : 'República ' + d, i ? 'o' : 'a', s[i]]));
  L.push([`${f.normalize('NFD').replace(/[\u0300-\u0303]/g, '')}lândia`, 'a', s[0]], [`Principado dos ${G.me.last}`, 'o', s[0]], [`Estados Unidos ${D[D.length - 1]}`, 'os', s[s.length - 1]]);
  if (G.prison) L.push(['Ilha do Beliche de Cima', 'a', 'cela'], ['Território Livre da Cela 12', 'o', 'cela']); else L.push(['República Popular do Sofá', 'a', s.includes('sala') ? 'sala' : s[0]]);
  if (av) L.push([`Império ${B.gp(av, 'do Vô', 'da Vó')} ${av.first}`, 'o', s[0]]);
  if (pt) L.push([`Grão-Ducado ${B.gp(pt, 'do', 'da')} ${pt.first}`, 'o', s[0]]);
  if (ir.length && id(G) < 18) L.push([`República Sem ${ir[0].first}`, 'a', s[0]]);
  if (id(G) >= 30) L.push(['República Tardia ' + D[0], 'a', s[0]]);
  if (MN.chefeBR(G)) L.unshift(['O Outro Brasil', '', s[0]]);
  return B.shuffle(L.slice(2)).concat(L.slice(0, 2)).sort((p, q) => (q[1] === 'a') - (p[1] === 'a') || 0);
};
let nv = null;
const monta = G => { const L = nomes(G), i = B.rand(0, Math.min(4, L.length - 1)); return { me: G.me.id + G.me.first, y: G.year, L, i, n: L[i][0], ar: L[i][1], l: L[i][2], b: [B.rand(0, DES.length - 1), B.rand(0, PAL.length - 1), B.rand(0, SIM.length - 1)], mt: B.rand(0, LEMA.length - 1), c$: B.pick(Object.keys(MOEDA)), S: sorteia([], 3), lei: 0, pn: G.prison ? 2 : B.rand(0, MN.PENAS.length - 1) }; };
const sorteia = (tem, n) => { const L = MN.LEIS.map(l => l.k).filter(k => !tem.includes(k)), a = []; while (a.length < n && L.length > a.length) { const k = fresh('lei', MN.LEIS.map(l => l.k)); if (!tem.includes(k) && !a.includes(k)) a.push(k); } return a; };
const limpa = (s, n) => String(s || '').replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const digita = async (t, x, v, n) => { const r = await UI().ask(t, x, v, { max: n }); return limpa(r, n); };
const frase = s => { s = B.cap(s); return /[.!?…]$/.test(s) ? s : s + '.'; };
const penaTx = (k, c$) => tx(MN.PENAS[k][1], { m: (MOEDA[c$] || MOEDA.tampinha)[1] });
const vFunda = MN.vFunda = () => {
  const G = B.G; if (!G || G.dead) return null; if (st(G)) return vPais();
  if (!nv || nv.y !== G.year || nv.me !== G.me.id + G.me.first) nv = monta(G);
  const w = nv, R = () => UI().refresh(), gira = (i, L) => () => { w.b[i] = (w.b[i] + 1) % L.length; R(); }, it = [];
  it.push({ icon: '🎨', t: 'Bandeira', s: `${DES[w.b[0]][0]}, ${PAL[w.b[1]][0].toLowerCase()}, ${SIM[w.b[2]][0].toLowerCase()}`, seg: [{ t: 'Desenho', fn: gira(0, DES) }, { t: 'Cores', fn: gira(1, PAL) }, { t: 'Símbolo', fn: gira(2, SIM) }] });
  it.push({ icon: '🪧', t: 'Nome e lema', seg: [{ t: 'Outro nome', fn: () => { w.i = (w.i + 1) % w.L.length; [w.n, w.ar, w.l] = w.L[w.i]; R(); } }, { t: 'Escrever', fn: async () => { const s = await digita('O nome do país', 'Vai para a bandeira, para o selo e para a história.', w.n, 34); if (s) { w.n = B.cap(s); w.ar = art(s); } R(); } }, { t: 'Outro lema', fn: () => { w.mt = (w.mt + 1) % LEMA.length; R(); } }] });
  it.push({ h: 'A primeira lei' });
  w.S.forEach((k, i) => it.push({ icon: w.lei === i ? '✅' : '📜', t: w.x && i === 0 ? w.x : MN.LEI[k].t, cls: 'slim', fn: () => { w.lei = i; R(); } }));
  it.push({ icon: '✏️', t: 'Escrever a minha', s: 'Pense bem: ela dura', cls: 'slim', fn: async () => { const s = await digita('A sua primeira lei', 'Vale para a família inteira, a vida toda.', w.x || '', 70); if (s) { w.x = frase(s); w.lei = 0; } R(); } });
  it.push({ icon: '⚖️', t: 'Pena para quem descumprir', s: B.cap(penaTx(w.pn, w.c$)), cls: 'slim', fn: () => { w.pn = (w.pn + 1) % MN.PENAS.length; R(); } });
  it.push({ icon: '🪙', t: 'Moeda', seg: [['tampinha', 'Tampinha'], ['figurinha', 'Figurinha'], ['folha', 'Folha']].map(z => ({ t: z[1], on: w.c$ === z[0], fn: () => { w.c$ = z[0]; R(); } })) });
  it.push({ icon: '📣', t: 'Declarar a independência', s: `${B.cap(LUG[w.l][1])}, agora mesmo`, hot: true, cls: 'mn-ir', fn: funda });
  return { title: 'Fundar um país', top: `<div class="mn-f">${bandeira(w.b)}</div><p class="mn-n">${esc(w.n)}</p><p class="mn-l">“${esc(LEMA[w.mt])}”</p>`, items: it };
};
const lei = (G, k, x, p) => ({ k: x ? 'x' : k, x: x || undefined, p: MN.PENAS[p][0], y: G.year, a: id(G) });
const topo = () => { const b = typeof document !== 'undefined' && document.getElementById && document.getElementById('sheetBody'); if (b) b.scrollTop = 0; };
const funda = async () => { await UI().act(() => {
  const G = B.G, w = nv; if (!w || st(G)) return null;
  G.mn = { n: w.n, ar: w.ar, l: w.l, y: G.year, a: id(G), b: w.b.slice(), mt: LEMA[w.mt], c$: w.c$, t: 12, L: [lei(G, w.S[w.lei], w.lei === 0 ? w.x : '', w.pn)], g: [], r: 0, u: {}, d: {}, h: [], v: [], z: G.year, wh: H().where ? H().where(G) : '', lz: {} };
  nv = null; arruma(G); const c = base(G, { q: gente(G) }), t = tx(fresh('decl', MN.DECLARA), c);
  G.mn.h.push([G.year, 'Independência']); B.stat('hap', 6);
  B.memory(`Fundou ${c.oN}`, '🏳️'); B.log(`🏳️ Você declarou a independência: ${c.N}, ${c.em}. O governo ${MN.PAIS[G.country] || 'do outro país'} foi avisado e não se manifestou.`, 'good');
  return { icon: '📣', title: 'Independência', html: `<div class="mn-f">${bandeira(G.mn.b)}</div><p>${esc(t)}</p>`, confetti: true, nolog: true };
}); topo(); };

// ==== A TELA DO PAÍS
const vPais = MN.view = () => {
  const G = B.G, m = st(G); if (!G || G.dead) return null; if (!m) return vFunda();
  if (m.gv) return vGaveta(G, m);
  arruma(G); m.z = G.year; if (m.o && m.o.y !== G.year) m.o = null;
  const c = base(G), it = [], fez = B.used('mn_reuniao') && !m.o, seco = G.npcs.some(p => !p.alive && G.year - (p.deathYear || 0) < 1 && ['mae', 'pai', 'conjuge', 'filho'].includes(p.rel));
  const k = !fez && !m.o ? pauta(G) : null;
  it.push(m.o ? { icon: '🔔', t: 'Voltar à reunião', s: 'O gabinete está esperando, uns mais que outros', hot: true, fn: () => UI().push(vReuniao) } : { icon: '🔔', t: 'Reunião de gabinete', s: fez ? 'O gabinete volta a se reunir no ano que vem' : 'Na pauta: ' + tx(MN.ASSUNTO[k.k].t, ctxDe(G, k.c)).replace(/^[AO] /, z => z.toLowerCase()), hot: !fez, dis: fez, fn: abre });
  if (seco) it.push({ note: 'Luto oficial. A bandeira está a meio cabo de vassoura.' });
  it.push({ h: 'Gabinete' }, { html: `<div class="mn-g">${gab(G).map(z => `<div><i>${B.avatar(z.p)}</i><b>${esc(z.pasta)}</b>${esc(B.cap(z.p.first))}: ${esc(z.mot)}</div>`).join('')}${m.g.filter(z => { const p = B.npc(z[0]); return p && !p.alive && z[4]; }).map(z => `<div class="va"><i>${B.avatar(Object.assign({}, B.npc(z[0]), { alive: true }))}</i><b>${esc(z[1])}</b>${z[4] === 2 ? 'Janela ' + esc(B.npc(z[0]).first) : 'a cadeira continua ' + esc(COM.de(B.npc(z[0]).first))}</div>`).join('')}</div>` });
  it.push({ h: 'Assuntos de Estado' });
  it.push({ icon: '📜', t: 'Fazer uma lei', s: B.used('mn_lei') ? 'Uma por ano, para o povo acompanhar' : m.L.length >= 5 ? 'As cinco vagas estão ocupadas: revogue uma' : `${m.L.length} de 5 em vigor`, go: true, fn: () => { draw = null; UI().push(vLei); } });
  if (!G.prison) { const q = visita(G); it.push({ icon: '🛂', t: 'Fronteira', s: q ? `${B.cap(nome(q.p))} quer entrar` : 'Ninguém na fila este ano', dis: !q, hot: false, go: !!q, fn: () => UI().push(vFronteira) }); }
  it.push(m.c ? { icon: '✉️', t: 'Carta enviada', s: `Para o governo ${MN.PAIS[m.c[0]]}, em ${m.c[1]}. Sem resposta ainda`, dis: true } : { icon: '✉️', t: 'Escrever a um país de verdade', s: m.rc ? `O governo ${MN.PAIS[m.rc[0]]} respondeu em ${m.rc[1]}` : 'Pedir reconhecimento. Custa um selo', go: true, fn: () => UI().push(vCarta) });
  it.push({ icon: '🗄️', t: 'Arquivo Nacional', s: `${m.r} ${m.r === 1 ? 'reunião' : 'reuniões'}, ${m.v.length} ${m.v.length === 1 ? 'carimbo' : 'carimbos'}`, go: true, fn: () => UI().push(vArquivo) });
  return { title: 'O seu país', top: papel(G, m), items: it };
};
const vGaveta = (G, m) => ({ title: 'O seu país', top: papel(G, m), items: [{ note: `Está na gaveta desde ${m.gv}.` }, { icon: '🏳️', t: 'Reabrir o país', s: 'Os ministérios estão como você deixou', hot: true, fn: () => UI().act(() => reabre(G)) }] });
const reabre = G => { const m = st(G), n = G.year - m.gv; m.gv = 0; m.z = G.year; m.wh = H().where ? H().where(G) : ''; if (m.l !== 'sitio' && !lugares(G).includes(m.l)) { m.l0 = m.l0 || m.l; m.l = lugares(G)[0]; } arruma(G); m.h.push([G.year, 'Reabertura']); B.stat('hap', 4); return { icon: '🏳️', t: tx(n > 1 ? `O país voltou a existir depois de ${n} anos. No mapa do vizinho, ele nunca tinha saído. O {A} entrou em vigor na mesma hora: “{L}”` : 'O país voltou a existir, {em}. A fronteira ainda estava lá, meio apagada de chuva.', base(G)), c: 'good', keep: 1 }; };

// ==== A REUNIÃO
const ctxDe = (G, ids) => { const x = {}; for (const k in ids || {}) { const v = ids[k]; x[k] = k === 'q' || k === 'w' || k === 'mo' ? B.npc(v) || (gab(G).find(z => z.p.id === v) || {}).p || 'alguém' : v; } if (x.w && x.w.first) { x.w1 = x.w.first; x.wi = x.w.age; } if (x.mo) x.mo1 = x.mo.first; return base(G, x); };
const PRIMEIRO = ['vaga', 'devolve', 'golpe', 'ultimo', 'anos'], CEDO = ['partilha', 'coroa', 'brasil', 'fas'];
const pauta = G => { // o assunto do ano, sorteado uma vez
  const m = st(G); if (m.pt && m.pt.y === G.year && !m.pt.pr === !G.prison && MN.ASSUNTO[m.pt.k]) return m.pt;
  const L = []; for (const p of MN.PAUTA) { const X = {}; let ok = false; try { ok = p.c(G, m, X); } catch (e) { } if (!ok) continue; const u = m.u[p.k], rep = !!u; if (rep && (G.year - u[0] < (p.k === 'vaga' ? 2 : p.k === 'anos' ? 5 : 12) || (p.k !== 'golpe' && u[1] >= (1 << p.o.length) - 1))) continue; L.push([p, X, PRIMEIRO.includes(p.k) ? 9 - PRIMEIRO.indexOf(p.k) : (rep ? -1 : 0) + (CEDO.includes(p.k) ? 1.4 : p.k === 'sogra' || p.k === 'asilo' || p.k === 'licao' || p.k === 'dormir' || /^cela/.test(p.k) ? .5 : 0) + Math.random()]); }
  if (!L.length) { const X = {}; const p = B.pick(MN.PAUTA.filter(z => { try { return z.c(G, m, X); } catch (e) { return false; } })) || MN.ASSUNTO.fuso; const Y = {}; p.c(G, m, Y); L.push([p, Y, 1]); }
  const [p, X] = L.sort((a, b) => b[2] - a[2])[0], c = {};
  for (const k in X) c[k] = X[k] && X[k].id ? X[k].id : X[k];
  if (/\{q/i.test(p.x + '') || p.q) c.q = gab(G).length ? (p.q === 'cozinha' ? gente(G, z => z.p.age >= 18 && !z.p.obj) : p.k === 'eleicao' || p.q === 'bicho' ? (gab(G).find(z => z.p.rel === 'pet') || { p: gente(G) }).p : gente(G)).id : null;
  return (m.pt = { y: G.year, pr: G.prison ? 1 : 0, k: p.k, c });
};
const vez = (m, k) => { let b = (m.u[k] || [0, 0])[1], n = 0; for (; b; b >>= 1) n += b & 1; return n; };
const paga = (G, m, l, q) => { const P = MN.PENA[l.p]; if (l.p === 'moeda') m.t += 3; return tx(fresh('pn_' + l.p, P[2]), base(G, Object.assign(leiC(m, l), { q }))); };
const abre = () => {
  const G = B.G, m = st(G); if (!m || (!m.o && !B.limit('mn_reuniao', 1))) return UI().toast('O gabinete já se reuniu este ano.', '🔔');
  if (!m.o) {
    const pt = pauta(G), A = MN.ASSUNTO[pt.k], usa = [], O = A.o.map((o, i) => { if (!o[0]) return [G.me.id, i]; const L = gab(G).filter(z => !usa.includes(z.p.id)), z = L.find(z => z.sig === o[0]) || L.find(z => z.p.rel !== 'pet') || L[0] || gab(G)[0]; usa.push(z.p.id); return [z.p.id, i]; });
    let rp = '', ab = '';
    if (!['vaga', 'ultimo', 'golpe'].includes(pt.k)) {
      if (m.L.length && m.r && B.chance(.75)) { const q = gente(G, z => z.p.id !== pt.c.w), l = B.shuffle(m.L).find(z => (rp = novo(m, z.x ? 'x' + z.y : z.k, z.x ? MN.MINHA.r : MN.LEI[z.k].r))); if (l) rp = tx(rp.replace('|', ''), base(G, Object.assign(leiC(m, l), { q }))) + (rp[0] !== '|' && B.chance(.85) ? ' ' + paga(G, m, l, { first: B.gp(q, 'ele', 'ela'), g: q.g }) : ''); }
      if (!rp) ab = tx(novo(m, 'ab', MN.ABRE.map(z => (!z[1] || z[1](m, G) ? z[0] : ''))), base(G, { q: gente(G) }));
    }
    m.o = { y: G.year, k: pt.k, c: pt.c, O, ab, rp: rp || '' };
    if (B.save) B.save();
  }
  UI().push(vReuniao);
};
const vReuniao = MN.vReuniao = () => {
  const G = B.G, m = G && st(G), o = m && m.o; if (!o) return null; const A = MN.ASSUNTO[o.k], c = ctxDe(G, o.c), T = tx(A.t, Object.assign(c, { pasta: o.c.pasta }));
  if (o.f) return { title: T, top: mesa(G, m) + o.f.map(t => `<p class="mn-t">${esc(t)}</p>`).join(''), items: [{ icon: '🔨', t: 'Encerrar a sessão', s: 'O café já esfriou', hot: true, fn: () => { m.o = null; if (B.save) B.save(); UI().back(); } }].concat(m.L.length < 5 && !B.used('mn_lei') && !['vaga', 'ultimo'].includes(o.k) ? [{ icon: '📜', t: 'Aproveitar e fazer uma lei', s: 'Enquanto o povo está à mesa', go: true, fn: () => { m.o = null; draw = null; UI().back(); UI().push(vLei); } }] : []) };
  return { title: T, top: mesa(G, m) + (o.ab ? `<p class="mn-a">${esc(o.ab)}</p>` : '') + (o.rp ? `<p class="mn-a">${esc(o.rp)}</p>` : '') + `<p class="mn-t">${esc(tx(Array.isArray(A.x) ? A.x[vez(m, o.k)] || A.x[0] : A.x, c))}</p>`, items: o.O.map(([pid, i]) => {
    const z = gab(G).find(q => q.p.id === pid), eu = pid === G.me.id || !z, ja = !!m.u[o.k] && !!(m.u[o.k][1] >> i & 1) && m.u[o.k][1] < (1 << A.o.length) - 1; return { av: eu ? G.me : z.p, t: A.o[i][1].includes('{') ? tx(A.o[i][1], c) : A.o[i][1], s: ja ? (o.k === 'vaga' ? 'Foi assim da outra vez' : 'Já foi tentado. O povo ainda se lembra') : eu ? 'Presidência' : `${B.cap(z.p.first)}, ${z.pasta}`, dis: ja, fn: () => decide(G, m, A, i, eu ? null : z.p) }; }) };
};
const decide = (G, m, A, i, quem) => {
  const o = m.o; if (!o || o.f) return; const op = A.o[i], e = op[3] || {}, c = ctxDe(G, o.c), T = tx(A.t, Object.assign(c, { pasta: o.c.pasta }));
  if (!c.q || typeof c.q === 'string') c.q = quem || gente(G);
  if (e.d) m.d[e.d[0]] = e.d[1]; const r = [tx(op[2], c)]; if (e.m) m.t = Math.max(0, m.t + e.m); if (e.h) B.stat('hap', e.h);
  if (e.b && c.q && c.q.id && !c.q.obj) B.bond(c.q, e.b); if (e.b2 && c.w && c.w.id) B.bond(c.w, e.b2); if (quem && !quem.obj) B.bond(quem, 2); if (e.f) e.f(G, c);
  m.r++; m.u[A.k] = [G.year, (m.u[A.k] || [0, 0])[1] | 1 << i]; m.pt = null; m.h.push([G.year, `${T}: ${tx(op[1], c).replace(/^[A-ZÀ-Ú](?=[a-zà-ú])/, z => z.toLowerCase())}`]); if (m.h.length > 60) m.h.splice(1, 1);
  o.f = r; B.log(`🏳️ ${m.n}. ${T}: “${tx(op[1], c).replace(/[“”]/g, '')}”.`); if (B.save) B.save(); UI().refresh(); if (UI().render) UI().render();
  topo();
};

// ==== FAZER LEI
let draw = null, dpn = 0;
const vLei = MN.vLei = () => {
  const G = B.G, m = vale(G); if (!m) return null; const it = [], c = base(G), R = () => UI().refresh();
  if (B.used('mn_lei')) return { title: 'Fazer uma lei', items: [{ empty: 'A lei deste ano já saiu. O povo ainda está decorando.' }] };
  if (m.L.length >= 5) { it.push({ note: 'Cabem cinco leis na geladeira. Para entrar uma, sai outra.' }); m.L.forEach((l, i) => it.push({ icon: '📜', t: l.x || MN.LEI[l.k].t, s: `Revogar o Artigo ${i + 1}º, de ${l.y}`, cls: 'slim', fn: () => { m.L.splice(i, 1); m.h.push([G.year, `Revogado o Artigo ${i + 1}º: “${(l.x || MN.LEI[l.k].t).replace(/\.$/, '')}”`]); UI().toast(`Revogado, depois de ${B.anos(Math.max(1, G.year - l.y))}.`, '📜'); R(); } })); return { title: 'Fazer uma lei', items: it }; }
  if (!draw || draw.some(k => m.L.some(l => l.k === k))) { draw = sorteia(m.L.map(l => l.k), 4); dpn = B.rand(0, MN.PENAS.length - 1); }
  const faz = (k, x) => UI().act(() => { if (!vale(G) || m.L.length >= 5 || !B.limit('mn_lei', 1)) return null; const l = lei(G, k, x, dpn); m.L.push(l); const T = l.x || MN.LEI[k].t; m.h.push([G.year, `Nova lei: “${T.replace(/\.$/, '')}”`]); UI().back(); const C = base(G, Object.assign(leiC(m, l), { q: gente(G) })); return { icon: '📜', title: C.A, t: `${T} ` + tx(fresh('nova', ['{Q} votou contra e foi a primeira pessoa a obedecer.', 'Aprovada por maioria. {Q} quis saber se já vale para hoje. Vale.', 'Foi lida em voz alta e colada na geladeira. A anterior caiu. Colaram de novo.', '{Q} pediu uma exceção antes do ponto final. Negada.', 'Aprovada. O primeiro infrator é esperado ainda esta tarde.']), C), keep: 1 }; });
  it.push({ icon: '⚖️', t: 'Pena', s: B.cap(tx(MN.PENAS[dpn][1], c)) + '. Toque para trocar', cls: 'slim', fn: () => { dpn = (dpn + 1) % MN.PENAS.length; R(); } }, { h: 'Projetos na mesa' });
  draw.forEach(k => it.push({ icon: '📜', t: MN.LEI[k].t, s: 'Sancionar', fn: () => faz(k) }));
  it.push({ icon: '🔁', t: 'Pedir outros projetos', cls: 'slim', fn: () => { draw = sorteia(m.L.map(l => l.k), 4); R(); } }, { icon: '✏️', t: 'Escrever a minha', s: 'A família vai ter que cumprir', hot: true, fn: async () => { const s = await digita('Artigo ' + (m.L.length + 1) + 'º', 'Escreva como quem vai ser obedecid' + B.o() + '.', '', 70); if (s) faz('x', frase(s)); } });
  return { title: 'Fazer uma lei', items: it };
};

// ==== FRONTEIRA, CARTA, ARQUIVO
MN.carimbo = (G, p, n) => { const v = st(G).v; v.push([typeof p === 'string' ? p : p.first, G.year, n]); if (v.length > 40) v.shift(); };
const visita = G => { // quem está na fila este ano
  const m = st(G); if (B.used('mn_front')) return null;
  if (!m.fr || m.fr.y !== G.year) { const ja = k => (m.fk || []).includes(k), jaE = p => m.g.some(z => z[0] === p.id) || m.v.some(z => z[0] === p.first && G.year - z[1] < 9), K = p => (p.rel === 'excon' ? 'ex' : p.rel === 'melhoramigo' || p.rel === 'amigo' ? ['amigo', 'amigo2', 'amigo3'].find(k => !ja(k)) : p.rel === 'noivo' ? 'namorado' : p.rel); const L = G.npcs.filter(p => p.alive && !p.away && p.age >= 4 && MN.FRONTEIRA[K(p)] && !ja(K(p)) && !(p.rel === 'filho' && p.age < 20) && !(p.rel === 'primo' && p.age < 7) && (!H().perto || H().perto(G, p) || p.rel === 'filho') && !jaE(p)); const p = L.length && B.chance(.85) ? B.pick(L) : null, k = p ? K(p) : ['carteiro', 'vizinho'].find(n => !m.v.some(z => z[0] === B.cap(n))) || null; m.fr = { y: G.year, p: p && p.id, k }; }
  const p = m.fr.p && B.npc(m.fr.p); if (!m.fr.k || (m.fr.p && !(p && p.alive))) return null; return { k: m.fr.k, p: p || (m.fr.k === 'carteiro' ? 'o carteiro' : 'o vizinho'), n: p || (m.fr.k === 'carteiro' ? 'Carteiro' : 'Vizinho') };
};
const vFronteira = () => {
  const G = B.G, m = vale(G), q = m && visita(G); if (!q) return null; const F = MN.FRONTEIRA[q.k], c = base(G, { w: q.p }), T = ['Entrada como turista', 'Pode ficar', 'Entrada negada'];
  return { title: 'Fronteira', top: `<div class="mn-g" style="grid-template-columns:96px 1fr;align-items:center"><div>${q.p.rel ? `<i>${B.avatar(q.p)}</i>` : `<i style="font-size:34px;line-height:50px">${q.k === 'carteiro' ? '📬' : '🧂'}</i>`}<b>${esc(q.p.first || q.n)}</b></div><p class="mn-t" style="margin:0">${esc(tx(F[0], c))}</p></div>`, items: ['🟦', '🟩', '🟥'].map((i, n) => ({ icon: i, t: 'Carimbar: ' + T[n].toLowerCase(), fn: () => UI().act(() => { if (!B.limit('mn_front', 1)) return null; MN.carimbo(G, q.n, n); (m.fk = m.fk || []).push(q.k); if (q.p.id) B.bond(q.p, [2, 6, -4][n]); B.stat('hap', 1); if (n === 1 && q.p.id && !m.g.some(z => z[0] === q.p.id) && aqui(G, q.p) && m.g.length < 9) { const g = cargo(q.p, m.g.map(z => z[1])); m.g.push([q.p.id, g[0], g[1], g[2], 0]); } if (n === 1) { const z = m.g.find(g => g[0] === q.p.id); if (z) { z[4] = z[4] || 0; z[5] = 1; } } UI().back(); return { icon: '🛂', title: T[n], t: tx(F[n + 1], c), nolog: true, keep: 1 }; }) })) };
};
const selo = m => `<div class="mn-sl">${bandeira(m.b)}</div>`;
const vCarta = () => {
  const G = B.G, m = vale(G); if (!m || m.c) return null; const L = Object.keys(MN.PAIS).filter(k => k !== G.country && !(m.rc && m.rc[0] === k)), E = L.sort((a, b) => hash(a + G.year) - hash(b + G.year)).slice(0, 4), c = base(G);
  return { title: 'Escrever uma carta', top: `<div class="mn-ca">${selo(m)}“Prezado governo: informamos a existência ${esc(c.dN)}, desde ${m.y}. Temos ${c.hab}, uma bandeira e boa vontade. Pedimos reconhecimento. Se não der, um cartão-postal.”</div><p class="mn-a" style="margin-top:12px">Para quem?</p>`, items: E.map(k => ({ icon: B.COUNTRIES[k] ? B.COUNTRIES[k].flag : '✉️', t: `Ao governo ${MN.PAIS[k]}`, fn: () => UI().act(() => { if (m.c) return null; m.c = [k, G.year]; m.h.push([G.year, `Carta ao governo ${MN.PAIS[k]}`]); UI().back(); return { icon: '📮', t: fresh('correio', ['A carta foi posta no correio. O selo é o de vocês. A moça do guichê olhou, olhou de novo e carimbou, para não criar um incidente.', 'A carta foi registrada. O nome do país não coube no campo “remetente” e continuou no verso.', 'A carta saiu com o selo de vocês. O carteiro colou um de verdade do lado, por conta própria, e não comentou.']), nolog: true, keep: 1 }; }) })) };
};
const vArquivo = MN.vArquivo = () => {
  const G = B.G, m = vale(G); if (!m) return null; const it = [], K = ['light-dark(#1c5fa8,#8fc0f5)', 'light-dark(#1d7a49,#7fd6a4)', 'light-dark(#b3322a,#ff9d94)'], T = ['TURISTA', 'PODE FICAR', 'NEGADO'];
  if (m.rc) it.push({ h: 'Na parede' }, { html: `<div class="mn-ca" style="margin-bottom:12px">${esc(m.rc[2])}<br><small>Governo ${esc(MN.PAIS[m.rc[0]])}, ${m.rc[1]}</small></div>` });
  it.push({ h: 'Passaporte do país' }, m.v.length ? { html: `<div class="mn-c">${m.v.slice(-12).reverse().map((z, i) => `<span style="--k:${K[z[2]]};transform:rotate(${(hash(z[0] + z[1]) % 24) - 12}deg)"><small>${T[z[2]]}</small>${esc(z[0])}<small>${z[1]}</small></span>`).join('')}</div>` } : { empty: 'Nenhum carimbo. Alguém precisa bater na fronteira.' });
  it.push({ h: 'História nacional' }, { html: `<div class="mn-ca">${m.h.slice(-16).reverse().map(z => `<p style="margin:0 0 7px"><b>${z[0]}</b> ${esc(z[1])}</p>`).join('')}</div>` });
  const S = herdeiros(G); it.push({ h: 'Sucessão' });
  if (S.length && !m.p && (id(G) >= 45 || S.some(p => p.rel === 'filho'))) it.push({ icon: '🎗️', t: 'Passar a faixa', s: 'Você fica com a cadeira de quem fundou', go: true, fn: () => UI().push(vFaixa) });
  it.push({ icon: '🗃️', t: 'Guardar o país na gaveta', s: 'Ele não vence', fn: async () => { if (await UI().confirm('Guardar o país?', 'As leis e a bandeira ficam na gaveta. Dá para reabrir quando quiser.', 'Guardar', 'Deixar na geladeira', '🗃️')) { m.gv = G.year; m.o = null; UI().back(); } } });
  return { title: 'Arquivo Nacional', items: it };
};
const herdeiros = G => G.npcs.filter(p => p.alive && !p.away && p.age >= 7 && ['filho', 'neto', 'irmao', 'enteado', 'conjuge'].includes(p.rel)).sort((p, q) => (q.bond || 0) - (p.bond || 0)).slice(0, 6);
const vFaixa = () => {
  const G = B.G, m = vale(G); if (!m) return null;
  return { title: 'Passar a faixa', top: '<p class="mn-t">A faixa é um pano de prato listrado. Está passada a ferro desde ontem.</p>', items: herdeiros(G).map(p => ({ av: p, t: p.first, s: `${B.relName(p)}, ${B.anos(p.age)}`, fn: () => UI().act(() => { m.p = [p.id, G.year]; m.h.push([G.year, `${p.first} assume a Presidência`]); B.bond(p, 12); B.stat('hap', 6); B.memory(`Passou a Presidência ${COM.de(base(G).oN)} para ${p.first}`, '🎗️', p.id); UI().back(); const c = base(G, { w: p, w1: p.first }); return { icon: '🎗️', title: 'A posse', c: 'good', t: tx(fresh('posse', ['Você passou a faixa pela cabeça {de w}, e ela prendeu na orelha. {W1} disse “prometo” antes da pergunta. Você desceu do caixote. Visto de baixo, o país era maior do que você achava.', '{W1} perguntou o que o cargo fazia. Você pensou em {n} coisas e disse: “pergunta se todo mundo já comeu”. {W1} perguntou. Ninguém tinha comido. O governo começou bem.']), c) }; }) })) };
};

// ==== A LEI QUE VOLTA
const MOM = { esc: ['A sua lei na escola', 'Na escola'], par: ['A sua lei e quem chegou', 'Diante da visita'], cas: ['A sua lei no casamento', 'No seu casamento'], nas: ['A sua lei e o bebê', 'Com um cidadão novo em casa'], tra: ['A sua lei no trabalho', 'No trabalho'], hos: ['A sua lei no hospital', 'No hospital'], vel: ['A sua lei na despedida', 'Na despedida'], net: ['A sua lei e a neta|A sua lei e o neto', 'Duas gerações depois'] };
const FESTA = new Set(['fatia', 'chinelo', 'chuva', 'historia', 'danca', 'boanoite', 'cadeira', 'lua']); // cenas que precisam de festa: sem festa, quem fala é a folha de papel
const herdada = (m, l, s) => { // lei de outra geração: a letra é de quem escreveu
  if (!l.w) return s; const de = m.f && /^por/.test(l.w) ? 'a letra ' + COM.de(m.f.q) : 'uma letra antiga'; return s.replace('a sua letra de {I} anos', de + ', de {Y}').replace('a sua letra', de).replace('A sua letra', B.cap(de)).replace('Era a sua própria lei', /^a/.test(de) ? de.replace('a letra', 'Era a lei') : 'Era uma lei antiga').replace('a sua lei', 'a lei');
};
const cena = MN.cena = (G, k, x) => { // escolhe a lei que tem o que dizer neste momento
  const m = vige(G); if (!m) return null; x = x || {};
  const L = m.L.filter(l => G.year - l.y >= (k === 'vel' ? 4 : 1) && !((m.lz.u || {})[l.k + l.y + k]) && (l.x ? MN.MINHA[k] : MN.LEI[l.k][k]) && !(l.w && !l.x && /foto sua/.test(MN.LEI[l.k][k]))); if (!L.length) return null;
  const l = L.find(z => z.x && B.chance(.6)) || B.pick(L), [q0, t0] = herdada(m, l, k === 'cas' && x.simples && (l.x || FESTA.has(l.k)) ? fresh('m_cs', MN.MINHA.cas.slice(0, 2)) : l.x ? fresh('m_' + k, MN.MINHA[k]) : MN.LEI[l.k][k]).split(/\|([^]*)/);
  const c = base(G, Object.assign(leiC(m, l), { p: B.partner() || 'alguém', v: lembra(G, [x.mo, x.ne, x.par].map(z => z && z.id)), pr: { g: B.gpar(B.partner(), 'm', 'f') } }, x)), q = q0 && (c[q0] || q0);
  return { k, li: l.k + l.y, l, s: tx(t0, c), q: q ? nome(q) : '', nq: q };
};
const marca = (m, k, li) => { (m.lz.u = m.lz.u || {})[li + k] = 1; };
const acha = (m, li) => m.L.find(l => l.k + l.y === li);
const evs = {};
const mk = (k, o) => {
  evs[k] = B.ev(Object.assign({ id: 'mn_lei_' + k, icon: '📜', dx: MOM[k][0].split('|').pop(), once: true,
    title: (G, c) => { const m = st(G), l = m && acha(m, c.li); return l ? `${leiC(m, l).A}, de ${l.y}` : MOM[k][1]; }, text: (G, c) => c.s,
    choices: [
      { t: 'Aplicar a pena', cond: (G, c) => !!(c && c.q && st(G) && acha(st(G), c.li)), fx: (G, c) => { const m = st(G); B.stat('hap', 4); return paga(G, m, acha(m, c.li), c.q); } },
      { t: 'Conceder indulto', cond: (G, c) => !!(c && c.q && st(G)), fx: (G, c) => { B.stat('hap', 2); B.stat('karma', 1); return tx(fresh('ind', ['Indulto concedido por gesto de mão. {Q} agradeceu sem saber bem do que tinha escapado.', '“Desta vez passa”, você disse. {Q} respirou. É nessas horas que se conhece um governo.', 'Você assinou o indulto num guardanapo. {Q} pediu para ficar com o guardanapo.', 'Perdoado. O gabinete achou mole, mas ninguém queria mesmo ficar cronometrando.']), base(G, { q: c.q })); } },
      { t: 'Revogar a lei ali mesmo', cond: (G, c) => !!(c && c.q && st(G) && acha(st(G), c.li)), fx: (G, c) => { const m = st(G), l = acha(m, c.li), A = leiC(m, l).A, n = G.year - l.y; m.L = m.L.filter(z => z !== l); m.h.push([G.year, `Revogado: “${(l.x || MN.LEI[l.k].t).replace(/\.$/, '')}”`]); return `O ${A} foi revogado na hora, na frente de todos, depois de ${B.anos(Math.max(1, n))} em vigor. Na semana seguinte já fazia falta.`; } },
      { t: 'Continua em vigor', cond: (G, c) => !(c && c.q), fx: (G, c) => { const m = st(G), l = m && acha(m, c.li); B.stat('hap', k === 'vel' ? 5 : 4); if (l) B.log(`📜 “${(l.x || MN.LEI[l.k].t)}” ${MOM[k][1]}, a lei de ${l.y} ainda valia.`); return null; } },
      { t: 'Dar a lei por cumprida', cond: (G, c) => !!(c && !c.q && st(G) && acha(st(G), c.li)), fx: (G, c) => { const m = st(G), l = acha(m, c.li), A = leiC(m, l).A, n = G.year - l.y; m.L = m.L.filter(z => z !== l); m.h.push([G.year, `Cumprido: “${(l.x || MN.LEI[l.k].t).replace(/\.$/, '')}”`]); B.stat('hap', 2); return `O ${A} saiu de vigor naquele dia, depois de ${B.anos(Math.max(1, n))}. Você escreveu “cumprida” embaixo e deixou o papel onde estava.`; } }] }, o));
  return evs[k];
};
const prepara = (k, x) => G => { const c = cena(G, k, typeof x === 'function' ? x(G) : x); if (!c) return null; const m = st(G); marca(m, k, c.li); m.lz[k] = G.year; m.z = Math.max(m.z || 0, G.year - 4); return { li: c.li, s: c.s, q: c.q }; };
const pode = G => { const m = vige(G); return !!(m && !G.prison && livre(G) && G.year > m.y); }, faz = (G, n) => { const m = st(G); return !['esc', 'par', 'tra', 'hos', 'net', 'cas', 'nas', 'vel'].some(k => m.lz[k] != null && G.year - m.lz[k] < (n || 3)); };
mk('esc', { min: 8, max: 16, p: .3, cond: G => pode(G) && ['fund', 'medio'].includes(G.edu.stage), setup: prepara('esc') });
mk('par', { min: 16, max: 70, p: .22, cond: G => pode(G) && faz(G, 2) && !!B.partner() && B.partner().rel !== 'conjuge' && (B.partner().together || 0) <= 3, setup: prepara('par') });
mk('tra', { min: 19, max: 66, p: .12, cond: G => pode(G) && faz(G) && B.temFirma(G) && !B.astro(G), setup: prepara('tra') });
mk('hos', { min: 30, max: 95, p: .2, cond: G => pode(G) && faz(G) && (G.dis || []).some(d => { const z = B.DISEASES[d.id]; return z && (z.lethal || z.hit >= 3); }), setup: prepara('hos') });
mk('net', { min: 48, max: 100, p: .2, cond: G => pode(G) && faz(G) && B.npcs('neto').some(p => p.age >= 4 && p.age <= 11 && !p.away), setup: prepara('net', G => ({ ne: B.pick(B.npcs('neto').filter(p => p.age >= 4 && p.age <= 11 && !p.away)) })) });
let alvo = null; // o que acabou de acontecer: casamento, nascimento, despedida
['cas', 'nas', 'vel'].forEach(k => mk(k, { min: 7, max: 120, p: 0, once: false, cond: () => false, setup: G => (alvo ? prepara(k, alvo)(G) : null) }));
const jaVem = (G, k, x) => { // entra na fila sem abrir por cima do que está na tela
  if (!vige(G) || G.dead) return false; const p0 = B.popup; alvo = x || {}; B.popup = d => { G._queue.push(d); };
  try { return B.fireEvent(evs[k]); } finally { B.popup = p0; alvo = null; }
};
MN.jaVem = jaVem;
{ const PE = B.sys.people, w0 = PE && PE.wedding; if (w0) PE.wedding = async function (p) { const r = await w0.apply(this, arguments); try { const G = B.G; if (r && p && p.rel === 'conjuge' && G && !G.dead && !G.prison && p.married === G.me.age && vige(G)) jaVem(G, 'cas', { p, simples: /Simples e lindo/.test(r.t || '') }); } catch (e) { console.error('mn', e); } return r; }; }

// ==== O TEMPO
const ev = o => B.ev(Object.assign({ icon: '🏳️', once: true, chain: true, p: 1 }, o));
ev({ id: 'mn_mudou', min: 16, max: 60, dx: 'O país na mudança', title: 'E o país?', cond: G => { const m = vale(G); return !!(m && m.mv && livre(G) && !G.prison); }, setup: G => { const m = st(G); m.mv = 0; return { t: tx('Da mudança sobrou uma caixa por fechar. Na porta da geladeira antiga ainda está a Constituição {dN}. {Q} perguntou se país se leva ou se deixa.', base(G, { q: lembra(G) })) }; }, text: (G, c) => c.t, choices: [
  { t: 'Levar o país inteiro', fx: G => { const m = st(G); m.l0 = m.l0 || m.l; m.l = lugares(G).find(l => !['quarto', 'sala'].includes(l)) || lugares(G)[0]; m.wh = H().where(G); m.h.push([G.year, 'Mudança do território']); B.stat('hap', 4); return tx('A Constituição foi no seu colo, e um pouco de terra, num pote de margarina. Durante a viagem, o país ficou quarenta minutos sem território. Foi reinstalado {em}. A primeira visita foi {q}, com passaporte.', base(G, { q: gente(G) })); } },
  { t: 'Deixar onde nasceu', fx: G => { const m = st(G); m.wh = H().where(G); m.fic = 1; B.stat('hap', 2); return tx('A folha continuou na mesma geladeira, {em}. Quem ficou jurou cumprir. Agora, quando você visita, tem que carimbar. O seu carimbo diz “volta logo”.', base(G)); } },
  { t: 'Guardar na gaveta', fx: G => { const m = st(G); m.gv = G.year; m.wh = H().where(G); return 'Você dobrou a Constituição em quatro e pôs no fundo de uma gaveta, embaixo dos manuais. Países dobrados não vencem.'; } }] });
ev({ id: 'mn_gaveta', min: 32, max: 96, p: .16, dx: 'O país na gaveta', icon: '🗃️', title: 'No fundo da gaveta', cond: G => { const m = st(G); return !!(m && m.gv && G.year - m.gv >= 8 && livre(G) && !G.prison && (id(G) >= 46 || B.chance(.3))); }, setup: G => { const m = st(G), c = base(G); return { t: tx(`Você procurava o manual da torradeira. Embaixo dele, dobrada em quatro, estava a Constituição {dN}${m.f ? '' : ', com a sua letra de ' + m.a + ' anos'}. {A}: “{L}” Junto, {t} {m} e um carimbo seco.`, c), w: B.npcs(['filho', 'neto', 'irmao', 'conjuge']).filter(p => p.age >= 6 && !p.away)[0] || null }; }, text: (G, c) => c.t, choices: [
  { t: 'Mostrar para alguém', cond: (G, c) => !!(c && c.w), fx: (G, c) => { reabre(G); B.bond(c.w, 8); B.stat('hap', 5); return tx('Você entregou a folha {a w}. {W1} leu calad{w:o|a}, até o fim, e perguntou quem era o Ministério da Defesa. Você contou. Levou a tarde inteira. De noite a Constituição estava na geladeira, e não foi você quem pôs.', base(G, { w: c.w, w1: c.w.first })); } },
  { t: 'Reabrir o país', fx: G => reabre(G) },
  { t: 'Guardar de novo', fx: () => { B.stat('hap', 2); return 'Você dobrou nas mesmas dobras. Ficou com uma moeda no bolso, por via das dúvidas.'; } }] });
const evHer = ev({ id: 'mn_heranca', min: 7, max: 90, p: .6, dx: 'Um país de herança', icon: '🗃️', title: 'Um país no inventário', cond: G => { const m = st(G); return !!(m && m.her && livre(G) && !G.prison); }, setup: G => ({ t: tx(MN.HERDA[Math.min(st(G).gn || 2, 5) - 3] || 'Entre os papéis {de f} havia uma pasta com uma bandeira. Dentro, a Constituição {dN}, de {fy}. {A}: “{L}” {nas} Ninguém nunca tinha dito que, um dia, seria a sua vez.', base(G, { f: st(G).f.q || st(G).f.n, fy: st(G).y, nas: st(G).ad ? 'Você chegou lá sem visto, e ninguém nunca pediu.' : G.birthYear > st(G).y ? 'Você nasceu lá.' : 'Você estava lá no dia.' })) }), text: (G, c) => c.t, choices: [
  { t: 'Assumir a Presidência', fx: G => { const m = st(G); m.her = 0; m.p = null; m.gv = 0; m.z = G.year; arruma(G); m.h.push([G.year, `${G.me.first} assume a Presidência`]); B.stat('hap', 6); return tx(MN.POSSE[Math.min(m.gn || 2, 5) - 3] || 'Você colou a folha na geladeira com quatro ímãs. Ela já sabia o lugar. {Q} passou, leu o {A} e obedeceu na hora, sem comentar.', base(G, { q: gente(G, z => z.p.age >= 7) })); } },
  { t: 'Guardar na gaveta', fx: G => { const m = st(G); m.her = 0; m.gv = G.year; return (m.gn || 2) > 2 ? 'Você guardou a pasta no lugar de sempre. Esse país já passou mais tempo na gaveta do que na geladeira, e nunca reclamou.' : 'Você guardou a pasta. Antes, passou o dedo na letra. Era mais redonda do que você lembrava.'; } }] });
ev({ id: 'mn_carta', min: 7, max: 110, dx: 'A resposta de um governo', icon: '✉️', title: (G, c) => `Do governo ${MN.PAIS[c.k]}`, cond: G => { const m = st(G); return !!(m && !m.her && m.c && G.year >= m.c[1] + 3 && livre(G) && !G.prison); }, once: false, setup: G => { const m = st(G), k = m.c[0]; const t = tx(fresh('carta', MN.RESPOSTA.slice(m.L.length ? 0 : 1)), base(G)); const y = m.c[1]; m.rc = [k, G.year, t]; m.c = null; return { k, t, y }; }, text: (G, c) => `Chegou um envelope timbrado, em resposta à sua carta de ${c.y || G.year - 3}. ${c.t}`, choices: [
  { t: 'Ler em voz alta na cozinha', fx: G => { B.stat('hap', 6); return tx('Você leu de pé. No fim ninguém falou nada. Aí {q} levantou o copo de suco e disse: “reconheceram”. Não tinham reconhecido. Brindaram.', base(G, { q: gente(G) })); } },
  { t: 'Enquadrar', fx: G => { B.stat('hap', 5); return fresh('moldura', ['A moldura custou mais que o país. Está na parede, um pouco torta, à altura dos olhos de quem fundou.', 'Não havia moldura daquele tamanho. Cortaram a margem, nunca o texto. Ficou em cima do interruptor, e ninguém apaga a luz sem ler.', 'Você pendurou entre o calendário e o espelho. As visitas leem até o fim, de pé, e baixam a voz.']); } },
  { t: 'Responder à altura', fx: G => { B.stat('hap', 4); return tx(fresh('altura', ['Você escreveu que o governo {dN} também estudou o caso deles e que a resposta, por enquanto, é “vamos ver”. Mandou com um selo e três {m}, para o café.', 'Você respondeu em duas vias, com carimbo de batata. O governo {dN} agradece a atenção, deseja saúde a todos e continua existindo.']), base(G)); } }] });

const FECHADO = ['mae', 'pai', 'avo', 'conjuge', 'irmao'];
B.on('afterYear', G => {
  const m = st(G); if (!m || G.dead) return; if (m.o && m.o.y !== G.year) m.o = null;
  const w = H().where ? H().where(G) : '';
  if (!m.gv && !m.her && G.year - Math.max(m.z || 0, m.y) >= 12) m.gv = G.year; // esquecido, vai para a gaveta sozinho
  if (m.her || G.prison || !livre(G)) return;
  if (!m.gv && m.wh && w && w !== m.wh) { if (m.wh === 'pais' && id(G) >= 16 && !m.fic && G.evDone.mn_mudou == null && ['casa', 'aluguel'].includes(w)) m.mv = 1; else if (!m.fic && !['cela', 'sitio'].includes(m.l) && !lugares(G).includes(m.l)) { m.l0 = m.l0 || m.l; m.l = lugares(G)[0]; } m.wh = w; }
  const mo = G.npcs.find(p => !p.alive && p.deathYear === G.year && FECHADO.includes(p.rel) && p.age >= 12 && !(p.rel === 'avo' && m.lz.vn)); // avó ou avô, uma vez só: a outra fica para quem é mais de casa
  if (mo) { if ((m.lz.vn || 0) < 2 && (m.lz.vel == null || G.year - m.lz.vel >= 5) && jaVem(G, 'vel', { mo })) m.lz.vn = (m.lz.vn || 0) + 1; return; }
  const co = B.spouse(); if (co && m.lz.cas == null && co.married >= id(G) - 1 && G.year > m.y && jaVem(G, 'cas', { p: co, simples: 1 })) return; // casou por outro caminho
  const be = m.lz.nas == null && B.kids().find(p => p.age <= 1 && !p.away); if (be) jaVem(G, 'nas', { be: be.first });
}, 80);
B.on('newLife', (G, herda, old) => {
  const m = old && old.mn; if (!herda || !m || typeof m !== 'object' || G.mn) return;
  const q = B.gp(old.me, 'o seu pai', 'a sua mãe'), n = JSON.parse(JSON.stringify(m)); ['o', 'pt', 'fr', 'fk', 'us', 'c', 'mv', 'fic', 'gv'].forEach(k => { delete n[k]; });
  const GA = ['uma geração', 'duas gerações', 'três gerações', 'quatro gerações', 'cinco gerações', 'seis gerações'];
  n.L.forEach(l => { l.w = !l.w ? 'por ' + old.me.first : /^por/.test(l.w) ? 'uma geração antes' : (GA[GA.findIndex(z => l.w.startsWith(z)) + 1] || 'muitas gerações') + ' antes'; }); n.gn = (m.gn || 1) + 1; n.f = m.f ? { n: m.f.n, g: m.f.g, q } : { n: B.name(old.me), g: old.me.g, q };
  n.p = null; n.lz = {}; const us = Object.keys((m.lz && m.lz.u) || {}).filter(k => m.lz.u[k] === 1); if (us.length) n.lz.u = Object.fromEntries(us.map(k => [k, 2])); n.g = []; // a cena que a última vida viu descansa uma geração
  n.her = 1; if ((old.moments || []).some(m => m && /^Adotou (o filho|a filha) /.test(m.t || '') && m.t.endsWith(' ' + G.me.first))) n.ad = 1; else delete n.ad; n.z = G.year; n.u = {}; n.wh = ''; n.h = n.h.slice(-20); G.mn = n;
});
// o velório cita o país pelo nome: quem fundou, quem herdou e quem deixou na gaveta
const luto = (G, m, so) => { const b = base(G), O = B.cap(b.oN), v = (s, p) => (m.ar === 'os' ? p : s), L = so ? [`Ninguém avisou ${b.oN}. A bandeira continua lá em cima.`] : m.gv ? [`O país estava na gaveta desde ${m.gv}. Alguém foi buscar, e a bandeira ${b.dN} veio com a marca da dobra.`] : m.her ? [
  `${O} ${v('continua', 'continuam')}. Só falta combinar com quem fica o carimbo.`, `A bandeira ${b.dN}, que já tinha passado de mão uma vez, passou de novo.`, `Alguém guardou a Constituição ${b.dN} no bolso do paletó. Disse que era só até acabar o café.`] : [
  `${O} ${v('decretou', 'decretaram')} luto oficial. A bandeira desceu até o meio do cabo de vassoura.`, `Na fita da menor coroa de flores estava escrito: “O povo ${b.dN}”. O povo era a família.`, G.prison ? '' : `Veio uma comitiva ${b.dN}. Não precisou de passaporte: já estava todo mundo ali.`, m.d.hino ? `Tocaram o hino ${b.dN}. Quem era de fora procurou de onde vinha o barulho.` : ''].filter(Boolean); return L[hash(G.me.first + G.year + m.n) % L.length]; };
{ const FN = B.sys.funeral; if (FN && FN.build) { const b0 = FN.build; FN.build = function (G) { const d = b0.apply(this, arguments); try { G = G || B.G; const m = st(G), i = m ? (m.gn || 1) - 1 : 0, l = m && !m.her && m.L[i % m.L.length]; if (m && d && d.notes) d.notes.push('🏳️ ' + luto(G, m, d.lonely)); if (l && d && d.notes) d.notes.push('📜 ' + tx(i >= m.L.length ? 'A lei de {Y} foi cumprida mais uma vez, e ninguém precisou lembrar ninguém.' : l.x ? MN.MINHA.fim[0] : MN.LEI[l.k].fim, base(G, { ...leiC(m, l), v: G.npcs.filter(p => p.alive && p.rel !== 'pet' && FAM.has(p.rel) && p.age >= 9)[0] || 'alguém' }))); } catch (e) { console.error('mn', e); } return d; }; } }

// ==== ONDE FICA
B.addMenu('acts', { id: 'mn_pais', order: 58, min: 7, prison: true, grupo: 'gente', cond: livre, item: G => { const m = st(G); return { _m: 'mn_pais', icon: m ? bandeira(m.b) : '🏳️', t: m && !m.her ? m.n : m ? 'Um país no inventário' : 'Fundar um país', s: !m ? 'A independência começa em casa' : m.her ? 'Uma pasta com uma bandeira' : m.gv ? `Na gaveta desde ${m.gv}` : m.o && m.o.y === G.year ? 'O gabinete está esperando' : B.used('mn_reuniao') ? `População: ${pop(G)}` : 'O gabinete quer se reunir', busca: 'país pais países criar fundar nação república reino independência presidente presidência governo gabinete ministro lei leis constituição bandeira quintal micronação fronteira passaporte', go: true, fn: () => { nv = null; if (m && m.her) return B.fireEvent(evHer); UI().push(m ? vPais : vFunda); } }; } });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'mn', de: ['acts', 'mn_pais'], tela: /^(Fundar um país|O seu país)$/, ja: G => !!G.mn,
  ok: G => { const a = id(G); if (G.prison || !livre(G)) return 0; return a >= 7 && a <= 12 ? (B.npcs(['irmao', 'pet', 'primo']).length ? 3 : 2) : a >= 30 && a <= 80 && B.npcs(['filho', 'neto']).some(p => p.age >= 5 && p.age <= 12) ? 2 : a >= 18 ? 1 : 0; }, t: [
    G => (id(G) <= 12 ? '🏳️ Você riscou uma linha de giz no chão e avisou que dali para lá era outro país. Perguntaram, a sério, se precisava de passaporte.' : ''),
    G => (id(G) > 12 ? '🏳️ Na terceira discussão do ano sobre a louça, você se ouviu dizer: “então aqui é outro país”. A cozinha ficou em silêncio. Alguém perguntou qual era a bandeira.' : '')] });
MN.testa = { arruma, pauta, abre, decide, gab, evs, funda, monta: G => (nv = monta(G)), nv: () => nv, st, nomes, visita, vFronteira, vCarta, vFaixa, lugares, reabre };
})();
