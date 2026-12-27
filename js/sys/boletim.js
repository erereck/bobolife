/* BoboLife — Boletim e matérias: notas por matéria, matéria favorita e odiada, boletim anual, recuperação, conselho de classe, olimpíadas e aluno destaque (prefixo bl_, estado G.bl) */
'use strict';
(function () {
const B = window.B;
const BL = (B.sys = B.sys || {}).boletim = {};
const UI = () => B.ui;

// ======================================================================
// estado compacto (vai para o save)
// G.bl = { f: matéria favorita, o: matéria odiada, fm/om: como elas viram no médio (quando eram Ciências),
//          h: [[ano, série, média×10, situação]], b: último boletim, g0: nota geral no fim do ano anterior,
//          pp: ano do último popup, md: [[matéria, metal, idade]], dq: [[idade, série]], rp: reprovações vindas daqui,
//          my: ano da última medalha }
// série = 'f3' (4º ano do fundamental) ou 'm1' (2º ano do médio)
// situação: a aprovado · r aprovado na recuperação · c conselho de classe · x reprovado · p recuperação pendente
// b = { y, c, n: [notas×10 na ordem da etapa], m: média×10, x, r: [índices no vermelho], rc: [[índice, nota×10]],
//       o: observação do professor, e: esforço -1/0/1, yy: série depois do ano (para desfazer), cr: pode reprovar, q: popup na fila }
// ======================================================================
const st = () => { const G = B.G; const s = G.bl && typeof G.bl === 'object' ? G.bl : (G.bl = { h: [] }); if (!Array.isArray(s.h)) s.h = []; return s; };
const cur = G => { const s = G && G.bl; return s && s.b && s.b.y === G.year ? s.b : null; };

// ---------- matérias ----------
const SUB = {
  por: { n: 'Português', i: '📖' }, mat: { n: 'Matemática', i: '➗' }, cie: { n: 'Ciências', i: '🔬' },
  his: { n: 'História', i: '🏛️' }, geo: { n: 'Geografia', i: '🌎' }, ing: { n: 'Inglês', i: '🔤' },
  art: { n: 'Artes', i: '🎨' }, edf: { n: 'Educação Física', i: '⚽' }, fis: { n: 'Física', i: '🧲' },
  qui: { n: 'Química', i: '⚗️' }, bio: { n: 'Biologia', i: '🧬' }, fil: { n: 'Filosofia', i: '🤔' }, soc: { n: 'Sociologia', i: '👥' }
};
const FUND = ['por', 'mat', 'cie', 'his', 'geo', 'ing', 'art', 'edf'];
const MED = ['por', 'mat', 'fis', 'qui', 'bio', 'his', 'geo', 'ing', 'art', 'edf', 'fil', 'soc'];
const subs = stg => (stg === 'm' || stg === 'medio' ? MED : FUND);
// fora do Brasil a língua da escola é a do país (no Japão ninguém tem aula de Português); o resto é igual
const LANG_N = { pt: 'Português', en: 'Inglês', es: 'Espanhol', ja: 'Japonês', it: 'Italiano', fr: 'Francês', de: 'Alemão', ko: 'Coreano' };
const lang = () => { try { return B.lang ? B.lang(B.G.country) : 'pt'; } catch (e) { return 'pt'; } };
const nome = k => (k === 'por' ? (LANG_N[lang()] || 'Português') : k === 'ing' ? (lang() === 'en' ? 'Espanhol' : 'Inglês') : (SUB[k] ? SUB[k].n : 'Matéria'));
const icone = k => (SUB[k] ? SUB[k].i : '📘');

// ---------- utilidades ----------
const gg = (m, f) => B.g(m, f);
const go = s => String(s).replace(/\{o\}/g, B.o());
const nf = v => (!(v >= 0) ? '0,0' : v >= 100 ? '10' : (v / 10).toFixed(1).replace('.', ','));
const lista = a => (a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
// lista longa: "Português, Matemática, Ciências, História e mais 3"
const listaMais = (a, n = 4) => (a.length > n ? `${a.slice(0, n).join(', ')} e mais ${a.length - n}` : lista(a));
// realeza estudando com preceptores no palácio: só existe com o escola.js no jogo (é ele que monta as "Aulas no palácio")
const palacio = G => !!(G && G.royal) && !(G.es && G.es.pub) && ((B.MENU && B.MENU.career) || []).some(d => d.id === 'es_turma');
// escreve no diário antes da linha que casa com re (ex.: o boletim do 9º ano vem antes de "concluiu o Ensino Fundamental")
const logAntes = (t, c, re) => {
  B.log(t, c, { so: 1 }); // aos 15 e aos 18, em ano cheio, o diploma basta
  const G = B.G, blk = G && G.log && G.log[G.log.length - 1];
  if (!blk || !Array.isArray(blk.items) || blk.items.length < 2) return;
  const i = blk.items.findIndex(x => x && re.test(x.t || ''));
  if (i >= 0 && i < blk.items.length - 1) blk.items.splice(i, 0, blk.items.pop());
};
const parado = G => !!(G.dead || G.prison || (G.space && G.space.away));
const inEsc = G => !!(G && G.edu && (G.edu.stage === 'fund' || G.edu.stage === 'medio'));
const code = (stage, y) => (stage === 'medio' ? 'm' : 'f') + (y || 0);
const serie = c => { const n = (+String(c).slice(1) || 0) + 1; return c[0] === 'm' ? `${n}º ano do Ensino Médio` : `${n}º ano`; };
const serieC = c => { const n = (+String(c).slice(1) || 0) + 1; return c[0] === 'm' ? `${n}º ano · Médio` : `${n}º ano · Fundamental`; };
const sorte = () => (B.trait('sortudo') ? 0.07 : 0) - (B.trait('azarado') ? 0.07 : 0);
const int = () => (B.G.me.int ?? 50);
const rnd5 = (a, b) => B.rand(a / 5, b / 5) * 5;

// ---------- pais presentes ----------
const pra = P => (P.pl ? (P.q.startsWith('suas') ? 'pras ' : 'pros ') : (P.q.startsWith('sua') ? 'pra ' : 'pro ')) + P.q;
const paisP = () => B.npcs(['mae', 'pai']).filter(p => !p.away && !B.outraCasa(p)); // pais separados: quem lê o boletim é quem mora com você
const PAIS = () => {
  let ps = paisP();
  if (!ps.length) ps = B.npcs(['padrasto', 'avo']).filter(p => !p.away).sort((x, y) => (y.rel === 'padrasto') - (x.rel === 'padrasto') || (y.bond ?? 50) - (x.bond ?? 50)).slice(0, 1);
  if (!ps.length) return null;
  const pl = ps.length > 1, fem = ps.every(p => p.g === 'f');
  const q = pl ? (fem ? 'suas mães' : 'seus pais') : (ps[0].rel === 'mae' ? 'sua mãe' : ps[0].rel === 'pai' ? 'seu pai' : ps[0].rel === 'avo' ? B.gp(ps[0], 'seu avô', 'sua avó') : B.gp(ps[0], 'seu padrasto', 'sua madrasta'));
  return { ps, pl, q, Q: B.cap(q), v: (s, p) => (pl ? p : s), el: pl ? (fem ? 'elas' : 'eles') : (ps[0].g === 'f' ? 'ela' : 'ele'), dele: pl ? (fem ? 'delas' : 'deles') : (ps[0].g === 'f' ? 'dela' : 'dele') };
};

// ---------- favorita e odiada ----------
const peso = (G, hate) => {
  const t = B.trait, sk = k => B.skill(k) || 0, iq = G.me.int ?? 50;
  const w = hate ? { por: 3, mat: 7, cie: 2, his: 3, geo: 2, ing: 3, art: 2, edf: 3 } : { por: 3, mat: 3, cie: 3, his: 3, geo: 3, ing: 2, art: 3, edf: 4 };
  if (!hate) {
    if (t('genio')) { w.mat += 9; w.cie += 4; }
    if (iq >= 70) { w.mat += 3; w.cie += 2; }
    if (t('artista')) w.art += 10;
    if (t('atleta')) w.edf += 10;
    if (t('saudavel')) w.edf += 2;
    if (t('aventureiro')) { w.geo += 5; w.his += 2; }
    if (t('romantico')) w.por += 4;
    if (t('bondoso')) w.cie += 3;
    if (t('carismatico')) { w.his += 2; w.por += 2; }
    if (t('encrenqueiro') || t('malandro')) w.edf += 3;
    if (t('timido')) { w.art += 2; w.edf -= 2; }
    if (Math.max(sk('desenho'), sk('canto'), sk('violao'), sk('piano'), sk('danca'), sk('atuacao'), sk('fotografia')) >= 25) w.art += 4;
    if (Math.max(sk('futebol'), sk('natacao'), sk('luta')) >= 25) w.edf += 4;
    if (sk('ingles') >= 25) w.ing += 5;
    if (sk('escrita') >= 25) w.por += 4;
    if (Math.max(sk('programacao'), sk('xadrez')) >= 25) w.mat += 4;
    if (sk('jardinagem') >= 25) w.cie += 3;
  } else {
    if (t('genio')) { w.mat = 0.4; w.edf += 4; w.art += 2; }
    if (t('atleta')) { w.edf = 0.3; w.mat += 2; w.por += 1; }
    if (t('artista')) { w.art = 0.3; w.mat += 3; }
    if (t('timido')) w.edf += 4;
    if (t('preguicoso')) { w.edf += 3; w.mat += 2; w.por += 2; }
    if (t('aventureiro')) w.geo = 0.5;
    if (t('ansioso')) w.mat += 2;
    if (t('encrenqueiro')) { w.his += 2; w.por += 2; }
    if (iq <= 35) w.mat += 3;
    if (iq >= 75) w.mat = Math.min(w.mat, 1);
  }
  for (const k in w) w[k] = Math.max(0.2, w[k]);
  return w;
};
const sorteia = w => { const ks = Object.keys(w).filter(k => w[k] > 0); const tot = ks.reduce((s, k) => s + w[k], 0); let r = Math.random() * tot; for (const k of ks) { r -= w[k]; if (r <= 0) return k; } return ks[ks.length - 1]; };
const POR_QUE_F = {
  por: 'você lê até rótulo de xampu no banho', mat: 'contar figurinha da Copa foi um ótimo treino', cie: 'o feijão no algodão foi o seu primeiro experimento',
  his: 'história de rei e rainha é melhor que novela', geo: 'o globo da sala gira que é uma beleza', ing: 'você já canta música estrangeira sem saber o que diz',
  art: 'a tinta guache agradece', edf: 'é a única aula em que correr é permitido'
};
const POR_QUE_O = {
  por: 'a letra cursiva é uma conspiração', mat: 'os números não colaboram', cie: 'o feijão no algodão morreu e você se sentiu culpad{o}',
  his: 'decorar data é castigo', geo: 'decorar capital é castigo', ing: 'o verbo "to be" nunca é o que parece',
  art: 'a massinha nunca obedece', edf: 'a escolha dos times é um trauma'
};
// sorteio único (perto dos 7 anos, ou no primeiro boletim de um herdeiro já na escola)
const escolhe = G => {
  const s = st(); if (s.f && s.o) return false;
  s.f = sorteia(peso(G, false));
  const w = peso(G, true); w[s.f] = 0; s.o = sorteia(w);
  return true;
};
// Ciências vira três no médio: a favorita/odiada passa para uma delas (uma vez)
const favK = (G, stg) => { const s = st(); if (s.f !== 'cie' || !(stg === 'medio' || stg === 'm')) return s.f; return s.fm || (s.fm = B.trait('genio') ? 'fis' : B.chance(0.7) ? 'bio' : 'qui'); };
const hatK = (G, stg) => { const s = st(); if (s.o !== 'cie' || !(stg === 'medio' || stg === 'm')) return s.o; if (!s.om) { const ops = ['fis', 'qui', 'bio'].filter(k => k !== favK(G, stg)); s.om = B.pick(ops); } return s.om; };

// ---------- aptidão por matéria (traços, int, habilidades) ----------
const apt = (G, k) => {
  const me = G.me, t = B.trait, sk = x => B.skill(x) || 0, iq = (me.int ?? 50) - 50;
  switch (k) {
    case 'mat': return iq / 30 + (t('genio') ? 0.7 : 0) + (Math.max(sk('xadrez'), sk('programacao')) >= 30 ? 0.4 : 0);
    case 'fis': return iq / 30 + (t('genio') ? 0.6 : 0);
    case 'qui': return iq / 35 + (t('genio') ? 0.4 : 0) + (sk('culinaria') >= 30 ? 0.3 : 0);
    case 'cie': case 'bio': return iq / 55 + (t('bondoso') ? 0.2 : 0) + (sk('jardinagem') >= 30 ? 0.4 : 0);
    case 'por': return iq / 70 + (sk('escrita') >= 30 ? 0.6 : 0) + (t('romantico') ? 0.2 : 0);
    case 'ing': { const l = lang() === 'en' ? sk('espanhol') : sk('ingles'); return B.clamp((l - 20) / 30, -0.5, 1.5); }
    case 'his': return iq / 70 + (t('aventureiro') ? 0.2 : 0) + (t('carismatico') ? 0.2 : 0);
    case 'geo': return iq / 80 + (t('aventureiro') ? 0.5 : 0);
    case 'art': return 0.5 + (t('artista') ? 1 : 0) + Math.max(sk('desenho'), sk('canto'), sk('violao'), sk('piano'), sk('danca'), sk('atuacao'), sk('fotografia')) / 80;
    case 'edf': return 0.7 + (t('atleta') ? 1 : 0) + (t('saudavel') ? 0.3 : 0) - (t('preguicoso') ? 0.6 : 0) + ((me.hea ?? 70) - 70) / 60 + Math.max(sk('futebol'), sk('natacao'), sk('luta'), sk('danca')) / 90;
    case 'fil': return iq / 60 + (t('genio') ? 0.2 : 0);
    case 'soc': return (t('carismatico') ? 0.4 : 0) + (t('bondoso') ? 0.2 : 0);
  }
  return 0;
};

// ---------- notas do boletim: a média fica presa à nota geral (G.edu.grade / 10) ----------
// a sorte de cada matéria é fixa no ano letivo (a mesma na prévia da tela e no boletim do fim do ano)
const semente = G => { const m = G.me || {}, bd = m.birth || {}; let h = (G.birthYear || 0) * 131 + (bd.d || 0) * 37 + (bd.m || 0); const nm = String(m.first || ''); for (let i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) | 0; return h; };
const sorteMat = (G, cod, ano, i) => {
  let h = (semente(G) ^ Math.imul(ano | 0, 1597334677)) + i * 40503 + cod.charCodeAt(0) * 977 + (+cod.slice(1) || 0) * 7919;
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  return ((h >>> 0) % 1000) / 1000 * 1.2 - 0.6;
};
// vivo = prévia da tela (sem nenhum sorteio novo); senão, boletim oficial (mais uma pitada de sorte da prova final)
BL.gerar = (G, stage, eff, cod, ano, vivo) => {
  const ks = subs(stage), fav = favK(G, stage), hat = hatK(G, stage);
  const M = B.clamp((G.edu.grade ?? 50) / 10 + B.clamp(eff * 0.1, -0.2, 0.2), 0, 10);
  cod = cod || code(stage, G.edu.year); ano = ano || G.year;
  let off = ks.map((k, i) => apt(G, k) + (k === fav ? 1.3 : 0) - (k === hat ? (eff > 0 ? 0.7 : 1.3) : 0) + sorteMat(G, cod, ano, i) + (vivo ? 0 : B.randf(-0.25, 0.25)));
  const mo = off.reduce((a, b) => a + b, 0) / off.length;
  const sp = eff > 0 ? 0.8 : eff < 0 ? 1.15 : 1;
  off = off.map(o => (o - mo) * sp);
  let n = off.map(o => M + o);
  for (let i = 0; i < 6; i++) {
    n = n.map(v => B.clamp(v, 0, 10));
    const d = M - n.reduce((a, b) => a + b, 0) / n.length;
    if (Math.abs(d) < 0.02) break;
    n = n.map(v => v + d);
  }
  return n.map(v => Math.round(B.clamp(v, 0, 10) * 2) * 5);
};
const media = n => Math.round(n.reduce((a, b) => a + b, 0) / Math.max(1, n.length));

// ---------- observação do professor ----------
const OBS = {
  dedic: ['Dedicad{o} e participativ{o}. Faz até o dever que não foi passado.', 'Um prazer ter em sala. Só precisa parar de lembrar a professora da lição de casa.', 'Alun{o} exemplar. Senta na frente por vontade própria, o que é raro e um pouco assustador.'],
  vaga: ['Conversa muito durante as aulas.', 'Tem potencial, mas usa quase todo no recreio.', 'Precisa trazer o material. E a vontade.', 'Chega atrasad{o} e sai adiantad{o}. Muito pontual nisso.'],
  meio: ['Alun{o} tranquil{o}. Às vezes até demais.', 'Faz o mínimo com muita competência.', 'Participa quando provocad{o}.', 'Cumpre o combinado. Nem um milímetro a mais.'],
  red: ['Precisa se dedicar mais em {r}.', 'Pode render mais em {r}. A gente sabe que pode.', 'Em {r}, o caderno está mais em branco que a lousa no primeiro dia.'],
  genio: ['Termina a prova em dez minutos e passa o resto desenhando na carteira.'],
  encrenqueiro: ['Ótima liderança. Pena que lidera a bagunça.'],
  timido: ['Sabe a matéria, mas fala tão baixo que ninguém consegue confirmar.'],
  carismatico: ['Muito querid{o} pela turma. Às vezes, mais querid{o} que a aula.'],
  malandro: ['Tem resposta pra tudo, inclusive pro que não foi perguntado.'],
  preguicoso: ['Boceja com muita dedicação.']
};
const obs = (b, ks) => {
  const pool = [];
  const red = b.r.map(i => nome(ks[i]));
  if (b.e > 0) pool.push(...OBS.dedic); else if (b.e < 0) pool.push(...OBS.vaga); else pool.push(...OBS.meio);
  if (red.length) OBS.red.forEach(t => pool.push(t.replace('{r}', red[0]), t.replace('{r}', red[0])));
  for (const tr of ['genio', 'encrenqueiro', 'timido', 'carismatico', 'malandro', 'preguicoso']) if (B.trait(tr)) pool.push(...OBS[tr], ...OBS[tr]);
  return go(B.pick(pool));
};

// ======================================================================
// textos do boletim (diário)
// ======================================================================
const ctxTxt = (G, b, stage) => {
  const ks = subs(stage), n = b.n, idx = ks.map((k, i) => i);
  const fav = favK(G, stage), hat = hatK(G, stage), iF = ks.indexOf(fav), iH = ks.indexOf(hat);
  const best = idx.slice().sort((x, y) => n[y] - n[x] || (y === iF) - (x === iF))[0];
  const worst = idx.slice().sort((x, y) => n[x] - n[y] || (y === iH) - (x === iH))[0];
  const ult = b.ult, bis = b.bis ? (b.bis > 1 ? ', terceira tentativa' : ', segunda tentativa') : '', bolN = ult ? 'o último boletim da escola' : `o boletim do ${serie(b.c)}${bis}`;
  return {
    ks, m: nf(b.m), BOL: B.cap(ult ? 'último boletim da escola' : `boletim do ${serie(b.c)}${bis}`), bol: bolN, ser: serie(b.c),
    best: nome(ks[best]), bestN: nf(n[best]), worst: nome(ks[worst]), worstN: nf(n[worst]), minN: nf(n[worst]),
    fav: iF >= 0 ? nome(fav) : '', favN: iF >= 0 ? nf(n[iF]) : '', hat: iH >= 0 ? nome(hat) : '', hatN: iH >= 0 ? nf(n[iH]) : '',
    favIn: iF >= 0, hatIn: iH >= 0, iF, iH, hatV: iH >= 0 ? n[iH] : 0, favV: iF >= 0 ? n[iF] : 0, um: b.r.length === 1,
    nRed: b.r.length === 1 ? 'uma matéria' : `${b.r.length} matérias`, fic: b.r.length > 1 ? 'ficaram' : 'ficou',
    red: b.r.map(i => nome(ks[i])), redN: b.r.map(i => nf(n[i]))
  };
};
const T_TOP = [
  c => `${c.BOL}: média ${c.m}. O ${c.bestN} em ${c.best} brilhou tanto que virou exemplo na reunião de pais.`,
  c => `${c.BOL}: média ${c.m}, e a nota mais baixa foi ${c.minN}. Na sala já tem gente te chamando de "${gg('o gênio', 'a gênia')}".`,
  c => (c.hatIn && c.hatV >= 70 ? `${c.BOL}: média ${c.m}. Até em ${c.hat}, a matéria que você odeia, deu ${c.hatN}. O ódio continua. A nota é que não ajudou.` : `${c.BOL}: média ${c.m}. Seus colegas já fazem fila pra pedir o caderno emprestado.`),
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}. Em dia de prova, a carteira do lado da sua virou lugar disputado.`,
  c => `${c.BOL}: média ${c.m}, com ${c.bestN} em ${c.best}. A coordenação pediu uma cópia "para inspirar as outras turmas".`,
  c => `${c.BOL}: média ${c.m}. Em casa leram as notas em voz alta, uma por uma, com pausa entre elas.`,
  c => `Média ${c.m}, com ${c.bestN} em ${c.best}. Pregaram o boletim na geladeira, por cima da conta de luz.`,
  c => `${c.BOL}: média ${c.m}. A professora desenhou uma estrela no canto. Você conferiu se as dos outros também tinham.`,
  c => `${c.BOL}: média ${c.m}. Você achou a nota de ${c.worst} baixa. Foi ${c.worstN}. Ninguém na sala quis conversar sobre isso.`,
  c => `${c.BOL}: média ${c.m}. Quem senta atrás de você também foi muito bem. A escola achou curioso.`,
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}. Pediram para você deixar os outros responderem primeiro, de vez em quando.`,
  c => `${c.BOL}: média ${c.m}. Escreveram “continue assim” com três exclamações, e você contou as três.`,
  c => `${c.BOL}: média ${c.m}, com ${c.bestN} em ${c.best}. Quando você chegou na cantina, a moça do balcão já sabia.`,
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}. Na última semana, o seu caderno rodou a sala inteira e voltou com o desenho de um peixe.`
];
const T_BOM = [
  c => `${c.BOL}: média ${c.m}, tudo azul. Destaque para ${c.best} (${c.bestN}).`,
  c => (c.favIn && c.hatIn ? `${c.BOL}: média ${c.m}. ${c.fav}, sua favorita, deu ${c.favN}; ${c.hat}, a odiada, deu ${c.hatN}. ${c.favV - c.hatV >= 15 ? 'Ninguém na sala ficou surpreso.' : c.favV < c.hatV ? 'Vai entender.' : 'Quase um empate entre o amor e o ódio.'}` : `${c.BOL}: média ${c.m}, tudo azul. Destaque para ${c.best} (${c.bestN}).`),
  c => `${c.BOL}: média ${c.m} e nenhuma nota vermelha. A pior foi ${c.worstN} em ${c.worst}, e você já tem a desculpa pronta.`,
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}. Não foi pro quadro de honra, mas ganhou sobremesa.`,
  c => `${c.BOL}: média ${c.m}. Em ${c.best} deu ${c.bestN}, e a professora escreveu “parabéns” com letra redonda. Você leu quatro vezes.`,
  c => `${c.BOL}: média ${c.m}. Bem em ${c.best}, mais ou menos em ${c.worst}. O boletim ficou uma semana em cima da mesa, servindo de descanso para a garrafa de café.`,
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}, sem susto. Você guardou o boletim na mochila e esqueceu de mostrar até sexta.`,
  c => `${c.BOL}: média ${c.m}. As notas ficaram todas na mesma altura, menos ${c.best}, que subiu num banquinho: ${c.bestN}.`,
  c => `${c.BOL}: média ${c.m}. Você dobrou o papel em oito para caber no bolso. O ${c.bestN} em ${c.best} ficou bem na dobra.`,
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}. No conselho, falaram de você por onze segundos, que é o tempo de quem não dá trabalho.`,
  c => `${c.BOL}: média ${c.m}. ${c.worst} deu ${c.worstN}, e você explicou que naquele dia a sala estava muito quente.`,
  c => `${c.BOL}: média ${c.m}, com ${c.bestN} em ${c.best}. Você comparou com o da carteira do lado e guardou o seu por cima.`,
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}. O boletim voltou assinado, com uma mancha de manteiga e nenhuma reclamação.`,
  c => `${c.BOL}: média ${c.m}. No canto, a professora escreveu “bom” ou “sono”, a letra não ajudou. Você leu “bom”.`
];
const T_OK = [
  c => `${c.BOL}: média ${c.m}. Tudo azul, mas um azul desbotado em ${c.worst} (${c.worstN}).`,
  c => `${c.BOL}: média ${c.m}. Passou em tudo sem recuperação, o que nas suas palavras é "gestão de risco".`,
  c => `${c.BOL}: média ${c.m}. ${c.worst} deu ${c.worstN}: raspando, mas raspar também é passar.`,
  c => `${c.BOL}: média ${c.m}. Nem vermelho, nem quadro de honra: o famoso meio de tabela.`,
  c => `${c.BOL}: média ${c.m}. Em ${c.worst} foi ${c.worstN}, e você conferiu a conta na calculadora para ter certeza.`,
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}. A coluna das observações veio em branco. Você tomou como elogio.`,
  c => `${c.BOL}: média ${c.m}. A menor foi ${c.worstN} em ${c.worst}, com um “atenção!” do lado, sublinhado duas vezes.`,
  c => `${c.BOL}: média ${c.m}. Você passou de ano como quem passa agachando por um portão de garagem.`,
  c => `Média ${c.m} no ${c.ser.replace(/ do Ensino Médio$/, ' do médio')}. Você calculou quanto precisava, tirou aquilo e não gastou nem um décimo a mais.`,
  c => `${c.BOL}: média ${c.m}. Em ${c.best} deu ${c.bestN}, e você achou por bem começar a contar por essa.`,
  c => `${c.BOL}: média ${c.m}. No campo “pontos fortes”, escreveram “recreio”.`
];
const T_REC = [
  c => (c.um ? `${c.BOL}: média ${c.m}, mas ${c.redN[0]} em ${c.red[0]}. Recuperação nas férias: ${gg('aprovado', 'aprovada')} com ${c.rcN[0]}.` : `${c.BOL}: média ${c.m}, mas vermelho em ${lista(c.red)}. Recuperação nas férias: ${gg('aprovado', 'aprovada')} com ${lista(c.rcN)}.`),
  c => `${B.cap(c.bol)} veio com vermelho em ${lista(c.red)}. Teve recuperação, ventilador barulhento e, no fim, aprovação.`,
  c => `${c.BOL}: média ${c.m}, mas ${c.um ? `${c.red[0]} ficou em ${c.redN[0]}` : `${lista(c.red)} ficaram no vermelho`}. Você passou a primeira semana das férias com a apostila e voltou ${gg('aprovado', 'aprovada')}.`,
  c => (c.redHat ? `${c.BOL}: ${c.redN[c.red.indexOf(c.hat)]} em ${c.hat}, claro. A matéria que você odeia te odeia de volta. Na recuperação, ${c.rcN[c.red.indexOf(c.hat)]} e um pouco de rancor.` : `${c.BOL}: média ${c.m} e recuperação em ${lista(c.red)}. Passou, com a dignidade levemente amassada.`),
  c => (c.redFav ? `${c.BOL}: ${c.redN[c.red.indexOf(c.fav)]} em ${c.fav}, logo a sua favorita. Traição. Na recuperação vocês fizeram as pazes: ${c.rcN[c.red.indexOf(c.fav)]}.` : `${c.BOL}: média ${c.m} e recuperação em ${lista(c.red)}. Passou, com a dignidade levemente amassada.`),
  c => `${c.BOL}: média ${c.m} e recuperação em ${lista(c.red)}. A sala tinha nove alunos e um ventilador, e só o ventilador balançava a cabeça. Você passou.`,
  c => `${c.BOL}: média ${c.m}. Por causa de ${lista(c.red)}, as suas férias começaram dez dias depois das dos outros. Passou, com marca de sol só no braço da janela.`,
  c => `${B.cap(c.bol)} trouxe recuperação em ${lista(c.red)}. Você fez uma cola tão caprichada que, de tanto escrever, aprendeu. Passou sem usar.`,
  c => `${c.BOL}: média ${c.m}, com ${lista(c.red)} no vermelho. Na recuperação caiu justo a página que você tinha usado de travesseiro. ${gg('Aprovado', 'Aprovada')}.`
];
const T_REC_KID = [
  c => `${c.BOL}: ${lista(c.red)} ${c.fic} abaixo da média. A tia passou lição extra nas férias e você fez direitinho.`,
  c => `${c.BOL}: média ${c.m}. Teve reforço de ${lista(c.red)} nas férias, com caderno de atividades na mesa da cozinha, e deu tudo certo.`,
  c => (c.um ? `${c.BOL}: um ${c.redN[0]} em ${c.red[0]}. Nas férias teve aula de reforço, e você passou ${gg('tranquilo', 'tranquila')}.` : `${c.BOL}: média ${c.m}, com ${lista(c.red)} pedindo socorro. Nas férias, teve caderno de atividades e você passou no reforço.`),
  c => `${c.BOL}: ${lista(c.red)} ${c.fic} abaixo da média. No reforço das férias você ganhou uma borracha em forma de dinossauro, estudou para mostrar a ela e passou.`,
  c => `${c.BOL}: média ${c.m}. Teve reforço de ${lista(c.red)} nas férias, às oito da manhã, com biscoito às nove. Você não faltou nenhum dia, por causa do biscoito.`,
  c => `${c.BOL}: média ${c.m}, com reforço de ${lista(c.red)} nas férias. Você aprendeu tudo e, em casa, deu a mesma aula para os seus bichos de pelúcia. Um deles dormiu.`
];
const T_CC = [
  c => `${c.BOL}: média ${c.m} e vermelho em ${c.nRed}. O conselho de classe se reuniu, olhou suas notas, olhou pra sua cara e decidiu te aprovar. Foi por unanimidade e com pressa.`,
  c => `${c.BOL}: média ${c.m}. Na teoria, reprovação. Na prática, o conselho de classe lembrou que você "é um amor de pessoa" e te passou raspando.`,
  c => `${B.cap(c.bol)} parecia árvore de Natal de tanto vermelho. O conselho de classe aprovou por "evolução no segundo semestre". A evolução ainda está sendo procurada.`,
  c => `${c.BOL}: média ${c.m}. A reunião do conselho de classe sobre você durou mais que a novela das nove. No fim, ${gg('aprovado', 'aprovada')}, com a recomendação de "rever prioridades".`,
  c => `${c.BOL}: média ${c.m} e ${c.nRed} no vermelho. O conselho de classe aprovou com uma condição: sair do fundão. Você foi pra penúltima fileira e chamou isso de mudança.`,
  c => `${c.BOL}: média ${c.m} e vermelho em ${c.nRed}. No conselho de classe, o professor de Educação Física falou bem de você por dez minutos. Bastou.`,
  c => `${c.BOL}: média ${c.m}. O conselho de classe te passou de ano a lápis, disse a coordenadora, e mostrou a borracha.`,
  c => `${c.BOL}: média ${c.m} e vermelho em ${c.nRed}. O conselho de classe discutiu você por meia hora. Passou, e dizem que foi por causa do horário do ônibus.`,
  c => `${c.BOL}: média ${c.m}. O conselho de classe aprovou você “em confiança”, com as aspas escritas à mão.`,
  c => `${c.BOL}: média ${c.m} e vermelho em ${c.nRed}. A merendeira não vota no conselho de classe, mas pediu a palavra. Você passou.`,
  c => `${c.BOL}: média ${c.m}. O conselho de classe te aprovou porque, segundo a ata, “sem essa figura a turma fica quieta demais”.`,
  c => `${B.cap(c.bol)} veio com vermelho em ${c.nRed}. O conselho de classe te passou de ano e pediu, por escrito, que o próximo caderno tenha alguma coisa dentro.`
];
const T_CC_REC = [
  c => `${c.BOL}: média ${c.m} e vermelho em ${lista(c.red)}. A recuperação não deu conta, mas o conselho de classe deu: ${gg('aprovado', 'aprovada')} por um voto, e dizem que foi o da professora de ${c.red.includes('Artes') ? 'Educação Física' : 'Artes'}.`,
  c => `${c.BOL}: média ${c.m}, mas ${lista(c.red)} ${c.fic} no vermelho. Na recuperação, deu branco; no conselho de classe, deu sorte.`,
  c => `${c.BOL}: recuperação em ${lista(c.red)}. Você foi mal na prova, mas o conselho de classe considerou "o conjunto da obra". A obra segue sem previsão de entrega.`,
  c => `${c.BOL}: média ${c.m}. A recuperação de ${lista(c.red)} não resolveu. O conselho de classe resolveu, às seis e meia da tarde, com todo mundo já de bolsa no ombro.`,
  c => `${c.BOL}: recuperação em ${lista(c.red)}, sem sucesso. No conselho de classe, alguém lembrou que você apaga a lousa sem ninguém pedir. ${gg('Aprovado', 'Aprovada')}.`
];
const T_CC_KID = [
  c => `${c.BOL}: média ${c.m}. A professora escreveu "precisa de reforço" em quase tudo, mas te passou de ano com um caderno de atividades de férias e um adesivo de estrelinha.`,
  c => `${c.BOL}: muita nota vermelha pra pouca idade. A escola chamou de "fase de alfabetização" e te passou de ano. Em casa, chamaram de "preocupante".`,
  c => `${c.BOL}: média ${c.m}. Na reunião, a professora disse que você "tem o seu tempo". O conselho de classe resolveu esperar esse tempo no ano seguinte.`,
  c => `${c.BOL}: média ${c.m}. A professora escreveu “muito inteligente, no recreio”, e te passou de ano.`,
  c => `${c.BOL}: média ${c.m}. Você passou de ano com um bilhete grampeado, uma lista de livrinhos para as férias e um tchau demorado da professora.`,
  c => `${c.BOL}: era muito vermelho para um papel tão pequeno. A escola disse que “cada um floresce na sua época” e te passou de ano.`,
  c => `${c.BOL}: média ${c.m}. Na reunião, a professora elogiou o cavalo que você desenhou no verso da prova. Da frente da prova, falou menos. Você passou de ano.`
];
const T_CC_KREC = [
  c => `${c.BOL}: ${lista(c.red)} ${c.fic} abaixo da média, e o reforço das férias não resolveu. A professora te passou de ano mesmo assim, com a promessa de mais capricho no ano que vem.`,
  c => `${c.BOL}: média ${c.m}. O reforço de ${lista(c.red)} foi mais ou menos, mas o conselho de classe achou que você ainda está "pegando o jeito" e te passou.`,
  c => `${c.BOL}: média ${c.m}. O reforço de ${lista(c.red)} terminou com você ensinando a professora a fazer avião de papel. O conselho de classe te passou, com ressalvas.`,
  c => `${c.BOL}: ${lista(c.red)} ${c.fic} abaixo da média, antes e depois do reforço. O conselho de classe olhou a sua foto na ficha, de janelinha no dente, e te passou.`
];
const T_CC_PARC = [
  c => `${c.BOL}: recuperação em ${lista(c.red)}. Você passou em ${lista(c.ok)}, mas não em ${lista(c.nok)}. O conselho de classe arredondou o resto.`,
  c => `${c.BOL}: média ${c.m}. Na recuperação, ${lista(c.ok)} ${c.ok.length > 1 ? 'foram' : 'foi'}; ${lista(c.nok)}, não. O conselho de classe teve pena e te aprovou.`,
  c => `${c.BOL}: na recuperação, você salvou ${lista(c.ok)} e deixou ${lista(c.nok)} para trás. O conselho de classe voltou para buscar.`,
  c => `${c.BOL}: média ${c.m}. Depois da recuperação, ${lista(c.ok)} em dia, ${lista(c.nok)} devendo. O conselho de classe parcelou, e você passou.`
];
// aprovado sem nota: 1º e 2º ano (ciclo de alfabetização, ninguém repete) e quem já está dois anos atrasado (school.js, S.passa)
const T_CICLO = [
  c => `${c.BOL}: muita nota vermelha pra pouca idade. Mas no ${c.ser} ninguém repete: é a fase de alfabetização, e a professora prometeu reforço desde o primeiro dia do ano que vem.`,
  c => `${c.BOL}: a professora escreveu "precisa de reforço" em quase tudo. Como o ${c.ser} ainda é fase de alfabetização, você seguiu com a turma, levando um caderno de atividades de férias e um adesivo de estrelinha.`,
  c => `${c.BOL}: a escola chamou de "fase de alfabetização" e você seguiu com a turma. Em casa, chamaram de "preocupante" e compraram um alfabeto de ímã pra porta da geladeira.`
];
const T_FLUXO = [
  c => `${c.BOL}: média ${c.m}, de novo no vermelho. Como você já está dois anos atrás da sua idade, a escola te mandou para a turma de aceleração, com reforço todo dia e a promessa de recuperar o caminho.`,
  c => `${c.BOL}: média ${c.m}. Mais um ano no vermelho, mas com dois anos de atraso a regra é seguir: você passou para a série seguinte com um plano de estudos assinado pela coordenação, por você e por quem te leva na escola.`,
  c => `${c.BOL}: vermelho em ${listaMais(c.red)}. A escola não te segurou de novo: você segue com a turma da sua idade, e a professora de reforço já reservou a sua carteira no contraturno.`,
  c => `${c.BOL}: vermelho em ${c.nRed}. A coordenação decidiu que repetir de novo não ia ajudar: você segue com a turma, com reforço no contraturno e uma pasta de atividades com o seu nome na capa.`,
  c => `${c.BOL}: média ${c.m}. Repetir mais uma vez não estava nos planos nem da diretora. Você foi para a turma de correção de fluxo, onde todo mundo tem a sua idade e a mesma vontade de terminar a escola.`,
  c => `${c.BOL}: as notas não ajudaram, mas a idade pesou: com dois anos de atraso, você segue em frente com plano de recuperação e uma professora de reforço teimosa no melhor sentido.`
];
const T_REP = [
  c => `No boletim, vermelho em ${listaMais(c.red)}. Nem a recuperação nem o conselho de classe deram jeito.`,
  c => `O boletim tinha ${c.red.length} notas vermelhas e média ${c.m}. O conselho de classe até tentou, mas a conta não fechou.`,
  c => `Média ${c.m}: o boletim chegou com mais vermelho que semáforo quebrado. O ano que vem vai ser parecido com este, inclusive a sala.`,
  c => `O boletim veio num envelope fechado, o que já dizia muito: ${c.red.length} notas vermelhas e média ${c.m}.`,
  c => `Vermelho em ${listaMais(c.red)}. Na ata do conselho de classe, o seu nome aparece sublinhado com régua.`,
  c => `Média ${c.m}. Na recuperação, você entrou na sala errada, fez a prova de outra série e foi muito bem nela.`
];
const T_PEND = [
  c => `${c.BOL}: média ${c.m}, mas ${lista(c.red)} ${c.fic} abaixo de 5. Recuperação à vista.`,
  c => `${c.BOL}: média ${c.m} e ${c.red.length > 1 ? `${c.red.length} matérias` : 'uma matéria'} no vermelho (${lista(c.red)}). As férias vão ter prova.`,
  c => `${c.BOL}: média ${c.m}, com ${lista(c.red)} no vermelho. A mala das férias vai levar apostila.`,
  c => `${c.BOL}: média ${c.m}. Faltou pouco em ${lista(c.red)}, e a escola já entregou um papel com o dia, a hora e a sala da recuperação.`
];
const T_PERF = [
  c => `${c.BOL}: 10 em tudo. A secretaria imprimiu duas vezes achando que era erro de sistema.`,
  c => `${c.BOL}: 10 em todas as matérias. A diretora quis conhecer você pessoalmente, "pra ver se é gente mesmo".`
];

// realeza estudando com preceptores no palácio (tela "Aulas no palácio" do escola.js)
const T_PAL = {
  a: [
    c => `${c.BOL}, assinado pelos preceptores do palácio: média ${c.m}. O mordomo leu em voz alta no jantar, com pausas dramáticas.`,
    c => `${c.BOL} chegou numa bandeja de prata, com lacre real: média ${c.m}, com ${c.bestN} em ${c.best}.`,
    c => `${c.BOL}: média ${c.m}. O preceptor-chefe entregou em mãos, de luvas, e esperou você ler para saber que cara devia fazer.`,
    c => `${c.BOL}: média ${c.m}. A maior nota foi ${c.bestN}, em ${c.best}. O retrato do seu tataravô, que nunca passou de seis, foi virado para a parede até o jantar.`,
    c => `${c.BOL} atrasou uma semana: faltava o selo de cera, e o rapaz do selo estava de férias. Média ${c.m}.`,
    c => `${c.BOL}: média ${c.m}. Os guardas do portão souberam antes de você. Um deles tinha apostado em ${c.best}.`,
    c => `${c.BOL}: média ${c.m}. Sem colegas na sala, você é ao mesmo tempo ${gg('o melhor e o pior aluno', 'a melhor e a pior aluna')} da turma.`,
    c => `${c.BOL} veio escrito à mão, com caligrafia de convite de casamento: média ${c.m}. O destaque foi ${c.best} (${c.bestN}), anunciado pelo mordomo como se fosse um título de nobreza.`,
    c => `${c.BOL}: média ${c.m}. O preceptor de etiqueta reclamou que você segura o garfo de sobremesa como quem segura uma caneta. Nas outras matérias, nenhuma queixa.`
  ],
  r: [
    c => `${c.BOL}: ${lista(c.red)} ${c.fic} abaixo de 5. O preceptor deu aula extra no jardim de inverno durante as férias, e você passou.`,
    c => `${c.BOL}: média ${c.m}, com ${lista(c.red)} no vermelho. Teve prova de recuperação na biblioteca do palácio, fiscalizada por dois guardas e um papagaio. Passou.`,
    c => `${c.BOL}: vermelho em ${lista(c.red)}. As férias de verão no castelo de campo viraram férias de apostila, com aula à beira do lago. Na prova, você passou.`
  ],
  c: [
    c => `${c.BOL}: média ${c.m}. O Conselho Real se reuniu e decretou que, tecnicamente, você foi ${gg('aprovado', 'aprovada')}. Ninguém ousou discordar.`,
    c => `${c.BOL}: média ${c.m}. Os preceptores sugeriram repetir o ano; o protocolo sugeriu que não. O protocolo venceu.`,
    c => `${c.BOL}: média ${c.m} e ${c.nRed} no vermelho. O preceptor-chefe foi chamado ao gabinete do mordomo-mor e saiu de lá com um novo plano de estudos e você, com a série seguinte garantida.`,
    c => `${c.BOL}: média ${c.m}. A ata da reunião dos preceptores registrou "progresso notável na arte de cumprimentar embaixadores". Foi o bastante para seguir em frente.`,
    c => `${c.BOL}: média ${c.m}. O decreto de aprovação saiu com selo de cera e tudo, e ninguém na corte comentou o assunto em voz alta.`
  ],
  // ciclo de alfabetização (1º e 2º ano) e correção de fluxo no palácio: sem média na frase (school.js, S.passa)
  k: [
    c => `${c.BOL}: os preceptores escreveram "precisa de reforço" em quase tudo, mas o ${c.ser} ainda é fase de alfabetização, e o protocolo manda seguir em frente, com aula extra no jardim de inverno.`,
    c => `${c.BOL}: muita nota vermelha para alguém tão novo. O preceptor-chefe chamou de "fase de alfabetização", e o protocolo concordou.`
  ],
  f: [
    c => `${c.BOL}: com dois anos de atraso, o protocolo decidiu que ninguém da família real repete de novo. Você segue para a série seguinte, com um preceptor a mais.`
  ],
  x: [
    c => `No boletim dos preceptores, vermelho em ${listaMais(c.red)}. Nem o Conselho Real conseguiu abafar.`,
    c => `O boletim dos preceptores trouxe média ${c.m} e uma recomendação por escrito: refazer a série. A família real aceitou, desde que a notícia não saísse no jornal.`
  ]
};
const R_PAL_BOM = [
  P => `${P.Q} ${P.v('mandou', 'mandaram')} emoldurar o boletim e pendurar na galeria, entre dois retratos de antepassados com cara de poucos amigos.`,
  P => `O boletim foi lido em voz alta pelo mordomo no jantar do palácio. ${P.Q} ${P.v('aplaudiu', 'aplaudiram')} de pé, como manda o protocolo.`,
  P => `${P.Q} ${P.v('leu', 'leram')} o boletim em silêncio e ${P.v('mandou', 'mandaram')} servir a sobremesa antes da sopa. Os garçons levaram dez minutos para acreditar.`,
  P => `${P.Q} ${P.v('pôs', 'puseram')} o boletim numa moldura de mesa, virada para a cadeira dos embaixadores. O de Pudimburgo pediu uma cópia para mostrar ao filho dele.`,
  P => `${P.Q} ${P.v('deu', 'deram')} a você a tarde livre, coisa que o protocolo não previa. O mordomo passou a tarde procurando em que página anotar.`
];
const R_PAL_MAU = [
  P => `${P.Q} ${P.v('convocou', 'convocaram')} o preceptor para uma audiência de duas horas. Ele saiu com olheiras e um plano de estudos.`,
  P => `${P.Q} ${P.v('lembrou', 'lembraram')} que nenhum herdeiro da família jamais ficou de recuperação. Os retratos da galeria pareciam concordar.`,
  P => `${P.Q} ${P.v('mandou', 'mandaram')} trancar o estábulo até a próxima prova. O cavalo ficou do seu lado.`,
  P => `${P.Q} ${P.v('dobrou', 'dobraram')} o boletim em quatro e ${P.v('pediu', 'pediram')} que ele não constasse dos arquivos reais. Consta, com carimbo.`
];

// reação dos pais (só pai/mãe vivos e presentes)
const R_TOP = [
  (P, c, a) => `${P.Q} ${P.v('pendurou', 'penduraram')} o boletim na parede da sala, ${P.pl ? 'do lado da foto do casamento' : 'no prego que era do calendário'}.`,
  (P, c, a) => `${P.Q} ${P.v('mandou', 'mandaram')} foto do boletim no grupo da família. A tia respondeu "puxou a mim", sem nenhuma prova.`,
  (P, c, a) => (B.trait('genio') ? `${P.Q} ${P.v('olhou', 'olharam')} o boletim e ${P.v('disse', 'disseram')}: "não fez mais que a obrigação". Mas ${P.v('guardou', 'guardaram')} uma cópia na carteira.` : `${P.Q} ${P.v('leu', 'leram')} o boletim em voz alta para cada visita que passou pela sala. O moço do gás ouviu também.`),
  (P, c, a) => (a >= 13 ? `${P.Q} ${P.v('liberou', 'liberaram')} o passeio do fim de semana sem nem perguntar com quem. Boletim bom é passaporte.` : `${P.Q} ${P.v('comemorou', 'comemoraram')} com sorvete de massa no domingo. Duas bolas, que é a cotação oficial de boletim bom.`),
  (P, c, a) => (B.G.royal ? `O boletim foi lido em voz alta pelo mordomo no jantar do palácio. ${P.Q} ${P.v('aplaudiu', 'aplaudiram')} de pé, como manda o protocolo.` : `${P.Q} ${P.v('prometeu', 'prometeram')} um presente pela média ${c.m}. O presente foi um "parabéns" e um abraço apertado. Em março apareceu um estojo novo, sem explicação.`),
  (P, c, a) => `${P.Q} ${P.v('tirou', 'tiraram')} cópia do boletim "por segurança". Foi para a pasta dos documentos importantes, entre a certidão e a garantia do liquidificador.`,
  (P, c, a) => `${P.Q} ${P.v('chegou', 'chegaram')} meia hora antes na reunião de pais, só para sentar na frente.`,
  (P, c, a) => `${P.Q} ${P.v('leu', 'leram')} o boletim, com calma, e ${P.v('perguntou', 'perguntaram')} o que você queria jantar. Isso nunca acontecia numa quarta.`,
  (P, c, a) => `${P.Q} ${P.v('comprou', 'compraram')} um ímã só para o boletim. O calendário da farmácia perdeu o lugar na geladeira.`,
  (P, c, a) => `${P.Q} ${P.v('pediu', 'pediram')} o boletim de novo depois do jantar, “só para conferir uma coisa”. Não tinha coisa nenhuma.`,
  (P, c, a) => `${P.Q} ${P.v('contou', 'contaram')} a sua média para o caixa do supermercado, que não tinha perguntado.`,
  (P, c, a) => `${P.Q} ${P.v('pôs', 'puseram')} o boletim na pasta dos documentos. A nota fiscal do fogão saiu para dar lugar.`,
  (P, c, a) => `${P.Q} ${P.v('perguntou', 'perguntaram')} de quem você tinha puxado aquilo, e cada parente da sala levantou um pouco o queixo.`,
  (P, c, a) => `Antes de assinar o boletim, ${P.q} ${P.v('treinou', 'treinaram')} a assinatura num guardanapo.`,
  (P, c, a) => `Naquela sexta, ${P.q} ${P.v('foi', 'foram')} buscar você na porta da escola sem motivo nenhum, de roupa de sair.`,
  (P, c, a) => `${P.Q} ${P.v('ficou', 'ficaram')} um tempo com o boletim na mão, sem falar nada. Depois ${P.v('perguntou', 'perguntaram')} se você andava dormindo direito.`
];
const R_BOM = [
  (P, c, a) => `${P.Q} ${P.v('mostrou', 'mostraram')} o boletim pra vizinha "sem querer", e depois para a vizinha da vizinha.`,
  (P, c, a) => `${P.Q} ${P.v('assinou', 'assinaram')} o boletim sem nem pôr os óculos. Boletim azul não precisa de investigação.`,
  (P, c, a) => `"Dá pra melhorar, mas tá bom", ${P.v('disse', 'disseram')} ${P.q}, ${/^Último/.test(c.BOL) ? 'já perguntando qual é o plano agora' : 'já de olho no 10 do ano que vem'}.`,
  (P, c, a) => `${P.Q} ${P.v('comemorou', 'comemoraram')} com pizza no sábado: meia calabresa, meia orgulho.`,
  (P, c, a) => `${P.Q} ${P.v('leu', 'leram')} as notas em voz alta, como quem confere bilhete de loteria. Deu quase tudo.`,
  (P, c, a) => `${P.Q} ${P.v('guardou', 'guardaram')} o boletim na gaveta das contas pagas. É o maior elogio daquela gaveta.`,
  (P, c, a) => `${P.Q} ${P.v('olhou', 'olharam')} o boletim e ${P.v('fez', 'fizeram')} “hum” com a cabeça para cima. O “hum” ruim é com a cabeça para baixo.`,
  (P, c, a) => `${P.Q} ${P.v('assinou', 'assinaram')} o boletim com a caneta boa, aquela que ninguém pode usar em lista de compras.`,
  (P, c, a) => `${P.Q} ${P.v('disse', 'disseram')} “muito bem” e ${P.v('pôs', 'puseram')} o controle remoto na sua mão. Valia até as nove.`,
  (P, c, a) => `${P.Q} ${P.v('leu', 'leram')} o boletim em pé, na porta, ainda com a sacola do mercado no braço. No jantar teve batata frita.`,
  (P, c, a) => `${P.Q} ${P.v('leu', 'leram')} o boletim para o cachorro do vizinho, pela grade. Ele abanou o rabo em ${c.best}.`,
  (P, c, a) => `${P.Q} ${P.v('disse', 'disseram')} que o boletim estava “muito bonito”, como quem fala de corte de cabelo.`,
  (P, c, a) => `${P.Q} ${P.v('usou', 'usaram')} o boletim como argumento numa discussão com a sua tia que já durava dois anos. ${P.v('Ganhou', 'Ganharam')}.`,
  (P, c, a) => `${P.Q} ${P.v('perguntou', 'perguntaram')} quanto os outros tiraram. Você disse que não sabia. Sabia de todos.`,
  (P, c, a) => `${P.Q} ${P.v('conferiu', 'conferiram')} as notas com o dedo, uma por uma. No fim da coluna, o dedo bateu duas vezes na mesa. Era aprovação.`
];
const R_OK = [
  (P, c, a) => `${P.Q} ${P.v('olhou', 'olharam')} o boletim dos dois lados e ${P.v('devolveu', 'devolveram')}. Sem elogio, sem bronca, com uma maçã.`,
  (P, c, a) => `${P.Q} ${P.v('perguntou', 'perguntaram')} se ${c.m} era bom. Você disse que dependia de para quem. ${P.v('Achou', 'Acharam')} a resposta melhor que a nota.`,
  (P, c, a) => `“Dá para o gasto”, ${P.v('disse', 'disseram')} ${P.q} do boletim. Você perguntou qual gasto. Foi dormir mais cedo.`,
  (P, c, a) => `${P.Q} ${P.v('assinou', 'assinaram')} o boletim e ${P.v('perguntou', 'perguntaram')}, sem tirar os olhos da TV, se você estava precisando de alguma coisa. Você disse que não. O boletim ficou no braço do sofá.`,
  (P, c, a) => `${P.Q} ${P.v('leu', 'leram')} o boletim, ${P.v('suspirou', 'suspiraram')} e ${P.v('assinou', 'assinaram')}. "Passou é o que importa", e ${P.v('mudou', 'mudaram')} para o assunto do almoço.`,
  (P, c, a) => `${P.Q} ${P.v('perguntou', 'perguntaram')} por que ${c.worstN} em ${c.worst}. Você disse que a prova "tinha pegadinha".`,
  (P, c, a) => (B.trait('preguicoso') ? `"Com um pouquinho de esforço você tirava 10", ${P.v('disse', 'disseram')} ${P.q}. Você concordou e voltou pro sofá.` : `${P.Q} ${P.v('lembrou', 'lembraram')} que na época ${P.dele} não tinha nem calculadora. Você ouviu essa história pela 40ª vez.`),
  (P, c, a) => `${P.Q} ${P.v('dobrou', 'dobraram')} o boletim e ${P.v('calçou', 'calçaram')} com ele a mesa que balançava. A mesa parou. Foi a melhor nota do ano.`,
  (P, c, a) => `${P.Q} ${P.v('leu', 'leram')} o boletim enquanto o arroz secava. O arroz ficou pronto primeiro.`,
  (P, c, a) => `${P.Q} ${P.v('procurou', 'procuraram')} a palavra “reprovado”, não ${P.v('achou', 'acharam')} e ${P.v('assinou', 'assinaram')}.`,
  (P, c, a) => `${P.Q} ${P.v('disse', 'disseram')} que com ${c.m} “já dá para conversar”. Ninguém conversou.`,
  (P, c, a) => `“Podia ser pior”, ${P.v('disse', 'disseram')} ${P.q}, e ${P.v('contou', 'contaram')} de um primo com quem foi pior.`,
  (P, c, a) => `${P.Q} ${P.v('leu', 'leram')} o boletim e ${P.v('virou', 'viraram')} a folha. No verso tinha o cardápio da cantina, que rendeu mais conversa.`
];
const R_REC = [
  (P, c, a) => (B.G.cls === 'pobre' ? `Você contou da recuperação no ônibus lotado, para ninguém poder gritar. ${P.Q} ${P.v('esperou', 'esperaram')} descer.` : `Você contou da recuperação no carro, com o cinto afivelado e o rádio alto. ${P.Q} ${P.v('baixou', 'baixaram')} o rádio.`),
  (P, c, a) => `Você estudou para a recuperação na mesa da cozinha. Em uma tarde, ${P.q} ${P.v('passou', 'passaram')} pano nessa mesa onze vezes, para vigiar.`,
  (P, c, a) => `Teve recuperação de ${c.red[0]}. ${P.Q} ${P.v('aprendeu', 'aprenderam')} a matéria junto com você, reclamando mais que você.`,
  (P, c, a) => `Você passou na recuperação. ${P.Q} ${P.v('disse', 'disseram')} “viu?”, e a palavra ficou no ar da cozinha até domingo.`,
  (P, c, a) => `${P.Q} ${P.v('descobriu', 'descobriram')} a recuperação pelo grupo de pais antes de você contar. A conversa foi longa.`,
  (P, c, a) => (a >= 12 ? `${P.Q} ${P.v('cortou', 'cortaram')} o Wi-Fi nas férias "até passar na recuperação". Passou. O Wi-Fi voltou.` : `${P.Q} ${P.v('cortou', 'cortaram')} o desenho da tarde "até passar no reforço". Passou. O desenho voltou.`),
  (P, c, a) => (B.trait('malandro') ? `Você mostrou primeiro a nota de ${c.best} e só depois a de ${c.red[0]}. A estratégia amaciou o sermão, mas não cancelou.` : `${P.Q} ${P.v('sentou', 'sentaram')} com você pra estudar ${c.red[0]} toda noite. Foi bom, foi chato, funcionou.`),
  (P, c, a) => `${P.Q} ${P.v('levou', 'levaram')} você à prova de recuperação e ${P.v('esperou', 'esperaram')} no corredor, andando de um lado para o outro, como em maternidade.`,
  (P, c, a) => `${P.Q} ${P.v('trocou', 'trocaram')} a senha da TV pelo assunto da recuperação, tudo junto e sem acento. Você aprendeu em uma tarde.`,
  (P, c, a) => `${P.Q} ${P.v('pôs', 'puseram')} a bola em cima do guarda-roupa até sair a nota da recuperação. A nota saiu, e a bola desceu.`,
  (P, c, a) => `No dia em que você passou na recuperação, teve bolo. ${P.Q} ${P.v('disse', 'disseram')} que era por outro motivo.`
];
const R_CC = [
  (P, c, a) => `${P.Q} ${P.v('voltou', 'voltaram')} da reunião da escola de óculos escuros, igual quem volta de enterro. O falecido era o seu boletim.`,
  (P, c, a) => `${P.Q} ${P.v('perguntou', 'perguntaram')} se a escola aceitava devolução.`,
  (P, c, a) => `${P.Q} ${P.v('assinou', 'assinaram')} o boletim sem dizer uma palavra. Falou-se da previsão do tempo até o jantar, e o jantar foi sopa.`,
  (P, c, a) => `"Pelo menos passou", ${P.v('disse', 'disseram')} ${P.q}, no tom de quem acabou de perder um pênalti.`,
  (P, c, a) => (a >= 12 ? `${P.Q} ${P.v('decretou', 'decretaram')}: férias sem celular e com uma hora de estudo por dia. Você negociou pra 50 minutos.` : `${P.Q} ${P.v('decretou', 'decretaram')}: férias com caderno de caligrafia e tabuada antes do desenho.`),
  (P, c, a) => (a >= 12 ? `${P.Q} ${P.v('pregou', 'pregaram')} um quadro de horários de estudo atrás da porta do quarto. Tem até coluna de "intervalo de 5 minutos (fiscalizado)".` : `${P.Q} ${P.v('comprou', 'compraram')} um caderno de caligrafia, um de tabuada e um de "atividades divertidas". Nenhum era divertido.`),
  (P, c, a) => `"Conselho de classe não é aprovação, é misericórdia", ${P.v('disse', 'disseram')} ${P.q}.`,
  (P, c, a) => `${P.Q} ${P.v('foi', 'foram')} ler o boletim na janela, “para tomar um ar”, e ${P.v('voltou', 'voltaram')} vinte minutos depois.`,
  (P, c, a) => `${P.Q} ${P.v('virou', 'viraram')} o boletim de cabeça para baixo. Melhorou um pouco.`,
  (P, c, a) => `“E o que você aprendeu este ano?”, ${P.v('perguntou', 'perguntaram')} ${P.q}. Você contou uma coisa sobre tatus. Era verdade, e não ajudou.`,
  (P, c, a) => `${P.Q} ${P.v('marcou', 'marcaram')} uma reunião de família para falar do boletim. A pauta tinha um item, e o item era você.`,
  (P, c, a) => `${P.Q} ${P.v('guardou', 'guardaram')} o controle do videogame num lugar secreto. Era a gaveta de meias, e você respeitou o esforço.`
];
// ciclo de alfabetização e correção de fluxo: reação de conselho, sem falar em "misericórdia do conselho"
const R_CCX = R_CC.filter(x => !/misericórdia/.test(String(x)));
const R_REP = [
  (P, c, a) => `${P.Q} ${P.v('sentou', 'sentaram')} na beira da sua cama, no escuro, e ${P.v('contou', 'contaram')} que na família não era a primeira vez. Não ${P.v('disse', 'disseram')} de quem.`,
  (P, c, a) => `${P.Q} ${P.v('guardou', 'guardaram')} o material do ano na prateleira de baixo. “Vai servir de novo”, e era sério.`,
  (P, c, a) => `${P.Q} não ${P.v('brigou', 'brigaram')}. ${P.v('Ficou', 'Ficaram')} em silêncio, o que foi muito pior.`,
  (P, c, a) => `${P.Q} ${P.v('foi', 'foram')} conversar com a diretora e ${P.v('voltou', 'voltaram')} com o horário do ano que vem na mão. Era igual ao deste.`,
  (P, c, a) => `Você contou na hora do jantar. ${P.Q} ${P.v('terminou', 'terminaram')} o prato, ${P.v('lavou', 'lavaram')} a louça e só então ${P.v('disse', 'disseram')}: “De novo, então.”`,
  (P, c, a) => `${P.Q} ${P.v('comprou', 'compraram')} só a capa do caderno novo. O miolo do antigo dava para aproveitar.`,
  (P, c, a) => `${P.Q} ${P.v('prometeu', 'prometeram')} conferir o dever de casa todo santo dia no ano que vem. Você sentiu um frio na espinha.`,
  (P, c, a) => `${P.Q} ${P.v('escondeu', 'esconderam')} o boletim atrás da TV e ${P.v('virou a página bem devagar', 'fingiram que não viram')}. Ele nunca mais foi visto.`,
  (P, c, a) => (a <= 10 ? `${P.Q} te ${P.v('abraçou', 'abraçaram')} e ${P.v('disse', 'disseram')} que repetir de ano não é o fim do mundo. E ${P.v('comprou', 'compraram')} uma tabuada nova.` : `${P.Q} ${P.v('chamou', 'chamaram')} você pra uma "conversa séria" na cozinha. Durou duas horas e teve PowerBobo com gráficos.`)
];
const R_FIRST = [
  (P, c, a) => `${P.Q} ${P.v('guardou', 'guardaram')} seu primeiro boletim numa pasta, junto com o teste do pezinho e o primeiro dente.`,
  (P, c, a) => `${P.Q} ${P.v('emoldurou', 'emolduraram')} o primeiro boletim. A moldura custou mais caro que o material escolar.`,
  (P, c, a) => `${P.Q} ${P.v('leu', 'leram')} o seu primeiro boletim no portão, para quem estivesse passando.`,
  (P, c, a) => `Você entregou o primeiro boletim com as duas mãos, como quem entrega um bolo. ${P.Q} ${P.v('recebeu', 'receberam')} do mesmo jeito.`,
  (P, c, a) => `${P.Q} ${P.v('mandou', 'mandaram')} foto do seu primeiro boletim para a família. Uma tia respondeu com a foto do primeiro boletim dela, por conta própria.`,
  (P, c, a) => `${P.Q} ${P.v('assinou', 'assinaram')} o primeiro boletim e ${P.v('errou', 'erraram')} a própria assinatura, de nervoso.`,
  (P, c, a) => `Você perguntou se o boletim era bom. ${P.Q} ${P.v('disse', 'disseram')} que era seu, e que por isso era.`
];

const R_SUBIU = [
  (P, c, a) => `${P.Q} ${P.v('notou', 'notaram')} que a média subiu de ${c.prev} para ${c.m}. Teve abraço, elogio e a frase "viu como você consegue?".`,
  (P, c, a) => `A média pulou de ${c.prev} para ${c.m}. ${P.Q} ${P.v('desconfiou', 'desconfiaram')} primeiro, ${P.v('conferiu', 'conferiram')} a assinatura da professora e só depois ${P.v('comemorou', 'comemoraram')}.`,
  (P, c, a) => `A média subiu de ${c.prev} para ${c.m}. ${P.Q} ${P.v('disse', 'disseram')} "eu sabia", e não ${P.v('sabia', 'sabiam')} de nada.`,
  (P, c, a) => `A média foi de ${c.prev} para ${c.m}. ${P.Q} ${P.v('pôs', 'puseram')} os dois boletins lado a lado na mesa, como foto de antes e depois de academia.`,
  (P, c, a) => `De ${c.prev} para ${c.m}. ${P.Q} ${P.v('perguntou', 'perguntaram')} o que você tinha feito de diferente. Você tinha aberto o caderno.`,
  (P, c, a) => `Sua média subiu de ${c.prev} para ${c.m}, e o jantar teve sobremesa. A sobremesa era a sua preferida.`,
  (P, c, a) => `De ${c.prev} para ${c.m}. ${P.Q} ${P.v('pediu', 'pediram')} para você não mexer em nada: mesma cadeira, mesmo lápis, mesma mochila.`,
  (P, c, a) => `A média subiu de ${c.prev} para ${c.m}. ${P.Q} ${P.v('ligou', 'ligaram')} para um parente só para contar e ${P.v('fingiu', 'fingiram')} que era para saber da tosse dele.`
];
const R_CAIU = [
  (P, c, a) => `${P.Q} ${P.v('reparou', 'repararam')} que a média caiu de ${c.prev} para ${c.m} e ${P.v('quis', 'quiseram')} saber "o que está acontecendo". Você disse "nada", e a palavra rendeu quarenta minutos.`,
  (P, c, a) => `A média foi de ${c.prev} para ${c.m}. ${P.Q} ${P.v('achou', 'acharam')} que era a vista e ${P.v('marcou', 'marcaram')} uma consulta. Você enxerga muito bem.`,
  (P, c, a) => `A média foi de ${c.prev} para ${c.m}, na direção errada. ${P.Q} ${P.v('virou', 'viraram')} a folha para ver se continuava atrás.`,
  (P, c, a) => `De ${c.prev} para ${c.m}. ${P.Q} não ${P.v('gritou', 'gritaram')}. ${P.v('Puxou', 'Puxaram')} uma cadeira, o que é bem mais demorado.`,
  (P, c, a) => `A média caiu de ${c.prev} para ${c.m}. Você explicou que a escola inteira caiu. ${P.Q} ${P.v('ligou', 'ligaram')} para a mãe de um colega e ${P.v('conferiu', 'conferiram')}.`,  (P, c, a) => (a >= 12 ? `A média despencou de ${c.prev} para ${c.m}. ${P.Q} ${P.v('confiscou', 'confiscaram')} o celular "até segunda ordem". A segunda ordem nunca tem data.` : `A média caiu de ${c.prev} para ${c.m}. ${P.Q} ${P.v('trocou', 'trocaram')} o desenho da tarde por meia hora de lição. Todo santo dia.`),
  (P, c, a) => `A média desceu de ${c.prev} para ${c.m}. ${P.Q} ${P.v('culpou', 'culparam')} a carteira, a professora e o horário. No domingo, a lista chegou em você.`,
  (P, c, a) => `De ${c.prev} para ${c.m}. Você mostrou primeiro o boletim do ano passado. ${P.Q} ${P.v('olhou', 'olharam')} a data.`
];
const falaPais = (G, b, c, kind) => {
  const P = PAIS(); if (!P) return;
  const a = G.me.age;
  const arr = { top: R_TOP, bom: R_BOM, ok: R_OK, rec: R_REC, cc: R_CC, ccx: R_CCX, rep: R_REP, first: R_FIRST, subiu: R_SUBIU, caiu: R_CAIU }[kind];
  if (!arr) return;
  const t = B.freshPick('bl_r_' + (kind === 'ccx' ? 'cc' : kind), arr)(P, c, a);
  if (t && /mesa que balançava/.test(t)) G.flags.bl_mesa = c.ser;
  if (t) B.log(t, kind === 'top' || kind === 'first' || kind === 'subiu' ? 'good' : kind === 'rep' || kind === 'cc' || kind === 'ccx' ? 'bad' : '', { com: /^📋/ });
};

// ======================================================================
// recuperação
// ======================================================================
const pRec = (G, n10, eff) => B.clamp(0.62 + (int() - 50) / 200 + eff * 0.08 + (n10 - 35) / 100 + sorte(), 0.15, 0.95);
// resolve no diário: devolve 'r' (passou em tudo) ou 'c' (conselho de classe)
const resolveRec = (G, b, eff) => {
  b.rc = [];
  for (const i of b.r) if (B.chance(pRec(G, b.n[i], eff))) b.rc.push([i, rnd5(50, 70)]);
  return b.rc.length === b.r.length ? 'r' : 'c';
};
const setHist = (s, b) => { const h = s.h[s.h.length - 1]; if (h && h[0] === b.y - 1 && h[1] === b.c) h[3] = b.x; };
// desfaz a passagem de ano do school.js (só quando é seguro: sem troca de etapa e sem a válvula de idade)
const reprova = (G, b) => {
  const e = G.edu, s = st();
  if (!b.cr || e.stage !== (b.c[0] === 'm' ? 'medio' : 'fund') || e.year !== b.yy) return false;
  e.year = b.yy - 1; b.x = 'x'; s.rp = (s.rp || 0) + 1; setHist(s, b);
  B.incFlag('repetiu'); B.stat('hap', -8); paisP().forEach(p => B.bond(p, -5));
  return true;
};

// ======================================================================
// ciclo anual
// ======================================================================
let PRE = null;
B.on('year', G => {
  PRE = null;
  if (!G || !G.edu || parado(G)) return;
  if (G.edu.stage === 'fund' || G.edu.stage === 'medio') PRE = { st: G.edu.stage, y: G.edu.year || 0, g: G.edu.grade ?? 50 };
}, 29.5);

B.on('year', G => {
  const pre = PRE; PRE = null;
  if (!pre || !G || !G.edu || parado(G) || G.me.age < 7) return;
  const e = G.edu, s = st(), a = G.me.age;
  // recuperação que ficou pendurada (popup descartado): o conselho de classe resolve
  if (s.b && s.b.x === 'p' && s.b.y < G.year) { s.b.x = 'c'; setHist(s, s.b); }
  const rep = e.stage === pre.st && (e.year || 0) === pre.y;
  const trans = e.stage !== pre.st;
  const ult = pre.st === 'medio' && e.stage === 'done';
  // esforço do ano: o quanto a nota geral subiu durante o ano (estudar, provas, eventos) + ter estudado
  const d = pre.g - (s.g0 ?? pre.g);
  const E = B.clamp(d / 6, -2, 2) + (G.yrPrev && G.yrPrev.studied ? 0.7 : 0) + (B.trait('esforcado') ? 0.3 : 0) - (B.trait('preguicoso') ? 0.3 : 0);
  const eff = E >= 1 ? 1 : E <= -0.8 ? -1 : 0;
  const first = escolhe(G);
  const pal = palacio(G);
  let n = BL.gerar(G, pre.st, eff, code(pre.st, pre.y), G.year - 1, false);
  let red = n.map((v, i) => i).filter(i => n[i] < 50);
  if (rep && red.length < 3) { const ord = n.map((v, i) => i).sort((x, y) => n[x] - n[y]); for (const i of ord.slice(0, 3)) n[i] = Math.min(n[i], rnd5(25, 45)); red = n.map((v, i) => i).filter(i => n[i] < 50); }
  const m = media(n);
  const prevM = s.h.length ? s.h[s.h.length - 1][2] : null;
  const b = { y: G.year, c: code(pre.st, pre.y), n, m, x: 'a', r: red, rc: [], e: eff, yy: e.year || 0, cr: 0 };
  if (ult) b.ult = 1;
  b.cr = (!trans && !(pre.st === 'fund' && a >= 16) && !(pre.st === 'medio' && a >= 19) && !(s.rp >= 1)) ? 1 : 0;
  // por que o school.js aprovou (S.passa): no ciclo de alfabetização e na correção de fluxo, a nota não decide
  const why = G.yr && G.yr.passWhy;
  // a mesma série pela segunda vez (repetiu no ano passado): o título avisa
  const hl = s.h[s.h.length - 1];
  if (hl && hl[1] === code(pre.st, pre.y) && hl[3] === 'x') { b.bis = 1; for (let i = s.h.length - 2; i >= 0 && s.h[i][1] === hl[1] && s.h[i][3] === 'x'; i--) b.bis++; }
  let kind = 'ok';
  if (rep) { b.x = 'x'; kind = 'rep'; }
  else if ((why === 'ciclo' || why === 'fluxo') && (red.length >= 5 || m < 40)) { b.x = 'c'; kind = 'cc'; b.k2 = why; }
  else if (!red.length) { b.x = 'a'; kind = m >= 85 ? 'top' : m >= 70 ? 'bom' : 'ok'; }
  else if (red.length >= 5 || m < 40) { b.x = 'c'; kind = 'cc'; }
  else if (!trans && !pal && a >= 10 && red.length <= 3 && G.year - (s.pp ?? -99) >= 3 && B.chance(B.frescor && B.frescor.ha('e:bl_recup') === 1 ? 0.3 : 0.55)) { b.x = 'p'; kind = 'pend'; }
  else { b.x = resolveRec(G, b, eff); b.rec = 1; kind = b.x === 'r' ? 'rec' : 'cc'; }
  b.o = obs(b, subs(pre.st));
  s.b = b;
  s.h.push([G.year - 1, b.c, m, b.x]);
  if (s.h.length > 16) s.h.splice(0, s.h.length - 16);
  // linha do boletim
  const c = ctxTxt(G, b, pre.st);
  c.rcN = b.r.map(i => { const r = b.rc.find(x => x[0] === i); return r ? nf(r[1]) : ''; });
  c.redHat = c.red.includes(c.hat) && !!c.rcN[c.red.indexOf(c.hat)];
  c.redFav = c.red.includes(c.fav) && !!c.rcN[c.red.indexOf(c.fav)];
  c.ok = b.r.filter(i => b.rc.some(x => x[0] === i)).map(i => nome(c.ks[i]));
  c.nok = b.r.filter(i => !b.rc.some(x => x[0] === i)).map(i => nome(c.ks[i]));
  let t;
  if (b.x === 'a' && n.every(v => v >= 100)) { t = B.freshPick('bl_perf', T_PERF)(c); B.memory('Boletim só com nota 10', '💯'); }
  else if (b.x === 'a') t = B.freshPick('bl_' + kind, kind === 'top' ? T_TOP : kind === 'bom' ? T_BOM : T_OK)(c);
  else if (b.x === 'r') t = a <= 9 ? B.freshPick('bl_reck', T_REC_KID)(c) : B.freshPick('bl_rec', T_REC)(c);
  else if (b.x === 'c' && b.k2) t = b.k2 === 'ciclo' ? B.freshPick('bl_ciclo', T_CICLO)(c) : B.freshPick('bl_fluxo', T_FLUXO)(c);
  else if (b.x === 'c') t = a <= 9 ? (b.rec ? B.freshPick('bl_cckr', T_CC_KREC)(c) : B.freshPick('bl_cck', T_CC_KID)(c)) : c.ok.length && c.nok.length ? B.freshPick('bl_ccp', T_CC_PARC)(c) : b.rec ? B.freshPick('bl_ccr', T_CC_REC)(c) : B.freshPick('bl_cc', T_CC)(c);
  else if (b.x === 'x') t = B.freshPick('bl_rep', T_REP)(c);
  else t = B.freshPick('bl_pend', T_PEND)(c);
  if (pal && b.k2) t = B.freshPick('bl_pal_' + b.k2, b.k2 === 'ciclo' ? T_PAL.k : T_PAL.f)(c);
  else if (pal && T_PAL[b.x]) t = B.freshPick('bl_pal_' + b.x, T_PAL[b.x])(c);
  const cls = b.x === 'x' || b.x === 'c' ? 'bad' : kind === 'top' || kind === 'bom' ? 'good' : '';
  if (trans) logAntes('📋 ' + t, cls, /concluiu o Ensino Fundamental|se formou no Ensino Médio|Ensino Médio pela escola da unidade/); else B.log('📋 ' + t, cls);
  // primeira vez: matéria favorita e odiada
  if (first) {
    const f = s.f, o = s.o;
    const ff = FUND.includes(f) ? POR_QUE_F[f] : '', oo = o === 'ing' && lang() === 'en' ? 'os verbos irregulares são uma conspiração' : FUND.includes(o) ? go(POR_QUE_O[o]) : '';
    B.log(a <= 9 ? `Sua matéria favorita é ${nome(f)}${ff ? ` (${ff})` : ''}. A que você não suporta: ${nome(o)}${oo ? ` (${oo})` : ''}.`
      : `Na escola, sua matéria favorita é ${nome(f)}. A que você não suporta é ${nome(o)}, e o sentimento parece mútuo.`, '', { e: 1 });
  }
  // médio: Ciências se divide em três
  if (trans && e.stage === 'medio' && !s.mv && (s.f === 'cie' || s.o === 'cie')) {
    s.mv = 1;
    const fm = s.f === 'cie' ? favK(G, 'medio') : null, om = s.o === 'cie' ? hatK(G, 'medio') : null;
    B.log(`${B.freshPick('bl_div', ['No Ensino Médio, Ciências se dividiu em Física, Química e Biologia.', 'Ciências acabou. No lugar dela, o Ensino Médio mandou três: Física, Química e Biologia.', 'No primeiro dia do Ensino Médio, Ciências não estava no horário. Estavam Física, Química e Biologia, sem dar explicação.', 'O Ensino Médio trocou Ciências por Física, Química e Biologia. A mochila sentiu antes de você.'])}${fm ? ` Seu amor por Ciências ficou todo com ${nome(fm)}.` : ''}${om ? ` E o seu ódio por Ciências agora tem nome: ${nome(om)}.` : ''}`);
  }
  // reação dos pais: sempre nos extremos e nas viradas de média; nos outros anos, às vezes
  if (b.x !== 'p') {
    const dm = prevM == null ? 0 : m - prevM;
    let pk = first && (b.x === 'a' || b.x === 'r') && a <= 9 ? 'first' : kind;
    if (pk !== 'first' && (b.x === 'a' || b.x === 'r') && dm >= 15) pk = 'subiu';
    else if (pk !== 'first' && (b.x === 'a' || b.x === 'r') && dm <= -15 && m < 75) pk = 'caiu'; // cair de 10 para 8,5 não tira celular de ninguém
    if (b.k2 && pk === 'cc') pk = 'ccx';
    c.prev = prevM == null ? '' : nf(prevM);
    const sempre = pk === 'first' || pk === 'subiu' || pk === 'caiu' || kind === 'rep';
    if (pal) { const P = PAIS(); if (P && (b.x !== 'a' || kind === 'top') && B.chance(0.5)) B.log(B.freshPick(b.x === 'a' ? 'bl_rpal_b' : 'bl_rpal_m', b.x === 'a' ? R_PAL_BOM : R_PAL_MAU)(P), b.x === 'a' ? 'good' : 'bad'); }
    else if (sempre || B.chance(kind === 'top' ? 0.6 : kind === 'cc' ? 0.5 : 0.4)) falaPais(G, b, c, pk);
  }
  if (b.x === 'r') e.grade = B.clamp((e.grade ?? 50) + 1);
}, 30.5);

// recuperação marcada para popup que não coube no ano: resolve no diário
const T_FIM_OK = [
  c => `Na recuperação de ${lista(c.red)}, você tirou ${lista(c.rcN.filter(Boolean))}. ${gg('Aprovado', 'Aprovada')}, e as férias que sobraram foram suas.`,
  c => `Prova de recuperação de ${lista(c.red)}: passou! O alívio foi tão grande que você dormiu 14 horas seguidas.`,
  c => `A recuperação de ${lista(c.red)} foi numa sala vazia com um ventilador que só fazia barulho. Mesmo assim, passou.`
];
const T_FIM_CC = [
  c => `A recuperação de ${lista(c.red)} não deu certo, mas o conselho de classe te aprovou mesmo assim. Na sua casa, o assunto virou lenda urbana.`,
  c => `Você foi mal na recuperação de ${lista(c.red)}. O conselho de classe olhou o histórico, suspirou e deu o empurrãozinho.`
];
B.on('afterYear', G => {
  if (!G || G.dead || !G.edu) return;
  const s = G.bl, b = s && s.b;
  if (b && b.y === G.year && b.x === 'p' && !b.q) {
    b.x = resolveRec(G, b, b.e || 0); setHist(s, b);
    const c = ctxTxt(G, b, b.c[0] === 'm' ? 'medio' : 'fund');
    c.rcN = b.r.map(i => { const r = b.rc.find(x => x[0] === i); return r ? nf(r[1]) : ''; });
    B.log(b.x === 'r' ? B.freshPick('bl_fimok', T_FIM_OK)(c) : B.freshPick('bl_fimcc', T_FIM_CC)(c), b.x === 'r' ? 'good' : 'bad');
  }
  if (inEsc(G) && !parado(G)) st().g0 = G.edu.grade ?? 50;
});

// ======================================================================
// popup da recuperação (no máximo 1 a cada 3 anos de escola)
// ======================================================================
const ajudante = G => {
  const a = G.me.age;
  const ir = B.npcs('irmao').filter(p => !p.away && p.age >= Math.max(15, a + 3) && (p.bond ?? 50) >= 35);
  if (ir.length && B.chance(0.6)) return { p: B.pick(ir), k: 'irmao' };
  const ps = paisP().filter(p => (p.bond ?? 50) >= 30);
  if (ps.length && B.chance(0.6)) return { p: B.pick(ps), k: 'pai' };
  const am = B.npcs(['melhoramigo', 'amigo']).filter(p => Math.abs(p.age - a) <= 2 && (p.int ?? 50) >= 55 && (p.bond ?? 50) >= 40);
  if (am.length) return { p: B.pick(am), k: 'amigo' };
  if (paisP().some(p => (p.money || 0) >= B.price(600))) return { k: 'prof' };
  return { k: 'video' };
};
const ajudaT = c => {
  const p = c.h;
  if (c.hk === 'irmao' && p) return `Pedir ajuda ${B.gp(p, 'ao seu irmão', 'à sua irmã')} ${B.first(p)}`;
  if (c.hk === 'pai' && p) return `Pedir ajuda ${p.rel === 'mae' ? 'à sua mãe' : 'ao seu pai'}`;
  if (c.hk === 'amigo' && p) return `Estudar com ${B.gp(p, 'o seu amigo', 'a sua amiga')} ${B.first(p)}`;
  if (c.hk === 'prof') return 'Aulas com um professor particular';
  return 'Maratonar videoaulas';
};
const notasTxt = rc => lista(rc.map(r => nf(r[1])));
const fimRec = (G, c, ok, notaMin, notaMax, ruim) => {
  const b = cur(G);
  if (!b || b.x !== 'p') return null;
  if (ok) {
    b.rc = b.r.map(i => [i, rnd5(notaMin, notaMax)]); b.x = 'r'; setHist(st(), b);
    return { ok: true, n: notasTxt(b.rc) };
  }
  // a aprovação já foi decidida pela nota no school.js (S.passa): recuperação perdida vira conselho de classe,
  // nunca uma segunda reprovação sorteada aqui (ruim e reprova() ficam só por compatibilidade)
  b.rc = [];
  b.x = 'c'; setHist(st(), b);
  return { cc: true };
};
const repTxt = c => `${gg('Reprovado', 'Reprovada')}: vai repetir o ${c.ser}.`;

B.ev({
  id: 'bl_recup', min: 10, max: 19, p: 1, once: false, chain: true, icon: '🆘', title: 'Recuperação',
  cond: G => { const b = cur(G); return !!b && b.x === 'p' && !b.q && inEsc(G); },
  setup: G => {
    const b = cur(G); if (!b || b.x !== 'p' || b.q) return null;
    const ks = subs(b.c[0]), s = st();
    b.q = 1; s.pp = G.year;
    const h = ajudante(G);
    return { ms: b.r.map(i => ks[i]), ns: b.r.map(i => b.n[i]), ser: serie(b.c), h: h.p || null, hk: h.k, fav: favK(G, b.c[0]), hat: hatK(G, b.c[0]) };
  },
  text: (G, c) => {
    const lst = lista(c.ms.map((k, i) => `${nome(k)} (${nf(c.ns[i])})`));
    let t = B.pick([
      `O boletim do ${c.ser} chegou com vermelho em ${lst}. A prova de recuperação é na segunda semana das férias.`,
      `Você ficou de recuperação em ${lst}. Enquanto a turma planeja as férias, você planeja como sobreviver à prova.`,
      `Recuperação em ${lst}. A escola mandou uma apostila grossa e um bilhete: "Boas férias!", com uma carinha sorrindo.`
    ]);
    const H = nome(c.hat), F = nome(c.fav);
    if (c.ms.includes(c.hat)) t += ' ' + B.pick([`Logo ${H}, a matéria que você mais odeia. Era previsível.`, `E ${H} não ia perder a chance de aparecer, claro.`, `${H} de novo. A rivalidade continua.`]);
    else if (c.ms.includes(c.fav)) t += ' ' + B.pick([`Até ${F}, a sua favorita. Doeu.`, `Inclusive ${F}, a sua favorita. Traição em pleno boletim.`]);
    return t;
  },
  choices: [
    { t: 'Estudar nas férias', sub: 'adeus, piscina', fx: (G, c) => {
      const L = lista(c.ms.map(nome));
      const p = 0.62 + (int() - 50) / 150 + (B.trait('esforcado') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.12 : 0) + sorte() - 0.06 * (c.ms.length - 1);
      const r = fimRec(G, c, B.chance(B.clamp(p, 0.2, 0.95)), 55, 75, 0.3);
      if (!r) return 'A recuperação já estava resolvida.';
      B.stat('hap', -3);
      if (r.ok) { B.stat('int', 2); G.edu.grade = B.clamp((G.edu.grade ?? 50) + 3); return { t: B.pick([
        `Você passou as férias com a apostila de ${L} debaixo do braço. Na prova, tirou ${r.n} e passou. A piscina fica pro ano que vem.`,
        `Foram semanas de resumo colorido e café com leite às 23h. Resultado: ${r.n} na recuperação de ${L}. ${gg('Aprovado', 'Aprovada')}!`,
        `Você estudou tanto que sonhou com ${nome(c.ms[0])}. Na prova, os sonhos ajudaram: ${r.n}. Passou!`
      ]), c: 'good' }; }
      if (r.rep) return { t: `Você estudou nas férias, mas a prova de ${L} veio com tudo o que não estava na apostila. ${repTxt(c)}`, c: 'bad' };
      return B.pick([
        `Você estudou, mas na hora da prova de ${L} deu branco total. O conselho de classe teve pena do seu esforço e te aprovou raspando.`,
        `A recuperação de ${L} venceu, mas o conselho de classe viu suas olheiras de quem estudou nas férias e te deu o empurrãozinho.`
      ]);
    } },
    { t: (G, c) => ajudaT(c), sub: 'reforço nas férias', fx: (G, c) => {
      const L = lista(c.ms.map(nome)), h = c.h;
      let p = 0.6;
      if (c.hk === 'irmao' || c.hk === 'amigo') p = 0.68 + (((h && h.int) ?? 50) - 50) / 250;
      else if (c.hk === 'pai') p = 0.6 + (((h && h.int) ?? 50) - 50) / 150;
      else if (c.hk === 'prof') p = 0.82;
      else p = 0.55;
      let quem = null;
      if (c.hk === 'prof') {
        const v = B.price(600);
        const ps = paisP().filter(q => (q.money || 0) >= v).sort((x, y) => y.money - x.money);
        if (ps.length) { quem = ps[0]; quem.money -= v; } else { c.hk = 'video'; p = 0.55; }
      }
      const r = fimRec(G, c, B.chance(B.clamp(p + sorte(), 0.2, 0.95)), 55, 75, 0.25);
      if (!r) return 'A recuperação já estava resolvida.';
      if (h && h.alive) B.bond(h, r.ok ? 5 : 2);
      if (r.ok) { B.stat('int', 1); G.edu.grade = B.clamp((G.edu.grade ?? 50) + 2); }
      const P = PAIS();
      if (c.hk === 'irmao' && h) {
        if (r.ok) return { t: `${B.gp(h, 'Seu irmão', 'Sua irmã')} ${B.first(h)} virou ${B.gp(h, 'professor', 'professora')} nas férias: explicou ${L} com desenho, paciência e só duas broncas. Você passou com ${r.n}.`, c: 'good' };
        if (r.rep) return { t: `${B.gp(h, 'Seu irmão', 'Sua irmã')} ${B.first(h)} tentou de tudo, mas a recuperação de ${L} não perdoou. ${repTxt(c)}`, c: 'bad' };
        return `${B.gp(h, 'Seu irmão', 'Sua irmã')} ${B.first(h)} explicou ${L} três vezes e desistiu na quarta. A recuperação não deu, mas o conselho de classe te aprovou.`;
      }
      if (c.hk === 'pai' && h) {
        const S = h.rel === 'mae' ? 'Sua mãe' : 'Seu pai';
        if (r.ok) return { t: `${S} desenterrou o caderno da época de escola e te ensinou ${L} do jeito antigo. Funcionou: ${r.n} na recuperação.`, c: 'good' };
        if (r.rep) return { t: `${S} explicou ${L} com muita confiança e pouca exatidão. Metade do que você aprendeu estava errado. ${repTxt(c)}`, c: 'bad' };
        return `${S} explicou ${L} com muita confiança e pouca exatidão. Metade do que você aprendeu estava errado, mas o conselho de classe te aprovou.`;
      }
      if (c.hk === 'amigo' && h) {
        if (r.ok) return { t: `Você e ${B.first(h)} estudaram ${B.gpar(h, 'juntos', 'juntas')} por dias, à base de biscoito recheado. Passou com ${r.n}.`, c: 'good' };
        if (r.rep) return { t: `Você e ${B.first(h)} combinaram de estudar e passaram as tardes vendo vídeo de gato. Na prova de ${L}, o gato não ajudou. ${repTxt(c)}`, c: 'bad' };
        return `Você e ${B.first(h)} combinaram de estudar e passaram as tardes vendo vídeo de gato. A recuperação não deu, mas o conselho de classe te aprovou.`;
      }
      if (c.hk === 'prof' && quem) {
        const S = quem.rel === 'mae' ? 'Sua mãe' : 'Seu pai';
        if (r.ok) return { t: `${S} gastou ${B.fmt(B.price(600))} com um professor particular, que explicou ${L} em três tardes. ${r.n} na recuperação: dinheiro bem gasto.`, c: 'good' };
        if (r.rep) return { t: `${S} gastou ${B.fmt(B.price(600))} com um professor particular. Você dormiu em duas das três aulas. ${repTxt(c)}`, c: 'bad' };
        return `${S} gastou ${B.fmt(B.price(600))} com um professor particular. Você dormiu em duas das três aulas, e o conselho de classe teve que te salvar.`;
      }
      if (r.ok) return { t: `Você maratonou videoaulas de ${L} em velocidade 2x. Entendeu metade, mas era a metade certa: ${r.n}.`, c: 'good' };
      if (r.rep) return { t: `Você abriu uma videoaula de ${L} e, três horas depois, estava vendo como se faz sabão de cinza. ${repTxt(c)}`, c: 'bad' };
      return `Você abriu uma videoaula de ${L} e, três horas depois, estava vendo como se faz sabão de cinza. O conselho de classe te aprovou${P ? `, e ${P.q} nunca ${P.v('soube', 'souberam')} do sabão` : ''}.`;
    } },
    { t: 'Colar na prova', sub: 'arriscado', fx: (G, c) => {
      const L = lista(c.ms.map(nome)), a = G.me.age;
      const p = 0.42 + (B.trait('malandro') ? 0.2 : 0) + sorte() - (B.trait('timido') ? 0.1 : 0);
      const ok = B.chance(B.clamp(p, 0.15, 0.8));
      const r = fimRec(G, c, ok, 60, 80, 0.55);
      if (!r) return 'A recuperação já estava resolvida.';
      if (r.ok) { B.stat('karma', -3); B.stat('hap', 2); return B.pick([
        a < 13 ? `Você escreveu a matéria inteira na borracha, em letra de formiga. Passou com ${r.n}. A borracha foi aposentada com honras.` : `A cola estava escondida na etiqueta da garrafinha d'água. Passou com ${r.n}, e a professora ainda elogiou sua hidratação.`,
        `Você colou do colega da frente, que sabia menos que você. Mesmo assim, você passou com ${r.n}. Ele, não.`
      ]); }
      B.stat('karma', -4); B.stat('hap', -5);
      const P = PAIS(); if (P) P.ps.forEach(q => B.bond(q, -6));
      const casa = P ? `bilhete ${pra(P)}` : 'bilhete pra casa';
      if (r.rep) return { t: `${gg('Pego', 'Pega')} colando na recuperação de ${L}: zero na prova, ${casa} e nenhuma piedade do conselho de classe. ${repTxt(c)}`, c: 'bad' };
      return { t: `A professora achou a cola na sua manga em dez segundos. "Já vi melhores", disse. Zero na prova, ${casa} e, mesmo assim, o conselho de classe te aprovou por pena.`, c: 'bad' };
    } }
  ]
});

// ======================================================================
// destaques raros: olimpíadas e aluno destaque
// ======================================================================
const OLY = {
  mat: 'OBOMAT, a Olimpíada Bobileira de Matemática', por: 'Olimpíada Bobo de Língua Portuguesa', cie: 'Olimpíada Bobo de Ciências', bio: 'Olimpíada Bobo de Biologia',
  fis: 'Olimpíada Bobo de Física', qui: 'Olimpíada Bobo de Química', his: 'Olimpíada Bobo de História', geo: 'Olimpíada Bobo de Geografia',
  ing: 'Olimpíada Bobo de Idiomas', art: 'Mostra Bobo de Arte Estudantil', edf: 'Jogos Escolares Bobo', fil: 'Olimpíada Bobo de Filosofia', soc: 'Olimpíada Bobo de Sociologia'
};
const OLY_C = { mat: 'OBOMAT', ing: 'Olimpíada Bobo de Idiomas' };
const naO = k => (k === 'edf' ? 'nos ' : 'na ');
const OLY_X = {
  mat: 'Agora todo parente que te encontra pede pra você "fazer uma conta difícil de cabeça".',
  por: 'Agora toda tia te manda texto pra revisar antes de postar.',
  cie: 'Agora toda planta murcha da vizinhança vem parar na sua mão.',
  bio: 'Agora toda planta murcha da vizinhança vem parar na sua mão.',
  fis: 'Agora você explica a física do chinelo voador com fórmulas, o que não diminui a velocidade do chinelo.',
  qui: 'Agora a família não te deixa chegar perto do fogão "por precaução".',
  his: 'Agora, no almoço de domingo, te pedem pra explicar uma guerra inteira entre o arroz e a farofa.',
  geo: 'Agora você corrige o GPS do carro com autoridade de quem tem medalha.',
  ing: 'Agora você traduz até bula de remédio pra vizinhança.',
  art: 'Seu trabalho ficou exposto na prefeitura, entre um quadro do prefeito e um extintor de incêndio.',
  edf: 'Você subiu no pódio de uniforme da escola e tênis emprestado.',
  fil: 'Agora todo "por quê?" seu vira um debate de quarenta minutos.',
  soc: 'Agora você analisa as panelinhas do grupo da família como "fenômeno social".'
};
const METAL = ['ouro', 'prata', 'bronze'], MEDAL_I = ['🥇', '🥈', '🥉'];
// Matemática: a OBOMAT do kids.js tem a janela dos 9 aos 13 anos; aqui só depois dela (ou se ela já passou sem medalha)
const obomatDela = G => !!G.flags.k_medalha_mat || (G.me.age <= 13 && (G.evDone || {}).k_olimpiada_mat == null && B.EVENTS.some(e => e.id === 'k_olimpiada_mat'));
const candOly = G => {
  const b = cur(G); if (!b) return [];
  const s = st(), ks = subs(b.c[0]), fav = favK(G, b.c[0]);
  const ja = (s.md || []).map(x => x[0]);
  return ks.filter((k, i) => b.n[i] >= 95 && !ja.includes(k) && !(k === 'mat' && obomatDela(G)) && (k === fav || apt(G, k) >= 0.8 || int() >= 75));
};
B.ev({
  id: 'bl_olimp', min: 9, max: 18, p: 0.08, once: false, icon: '🥇', title: 'Medalha na olimpíada',
  cond: G => { const s = G.bl, b = cur(G); return !!b && b.x === 'a' && inEsc(G) && !palacio(G) && (!s.md || s.md.length < 2) && G.year - (s.my ?? -99) >= 3 && candOly(G).length > 0; },
  setup: G => {
    const ks = candOly(G); if (!ks.length) return null;
    const k = B.pick(ks), bom = B.trait('genio') || int() >= 85;
    const mt = sorteia(bom ? { 0: 4, 1: 4, 2: 2 } : { 0: 2, 1: 3.5, 2: 4.5 });
    return { k, mt: +mt };
  },
  fx: (G, c) => {
    const s = st(), nomeO = OLY[c.k], curto = OLY_C[c.k] || nomeO, mt = METAL[c.mt];
    s.md = s.md || []; s.md.push([c.k, c.mt, G.me.age]); s.my = G.year;
    if (c.k === 'mat' && !G.flags.k_medalha_mat) G.flags.k_medalha_mat = mt;
    B.memory(`Medalha de ${mt} ${naO(c.k)}${curto}`, MEDAL_I[c.mt]);
    B.stat('hap', 6); B.stat('int', 2); G.edu.pop = B.clamp((G.edu.pop ?? 50) + 4);
    const P = PAIS();
    return { t: B.freshPick('bl_oly', [
      () => `Medalha de ${mt} ${naO(c.k)}${nomeO}! A diretora anunciou no microfone do pátio, que chiou tanto que metade da escola entendeu "medalha de prato". ${OLY_X[c.k]}`,
      () => `Você levou ${mt} ${naO(c.k)}${nomeO}. ${P ? `Na volta, ${P.q} já ${P.v('tinha', 'tinham')} mandado fazer um quadro com moldura dourada.` : 'Na volta, a escola já tinha mandado fazer um quadro com moldura dourada.'} ${OLY_X[c.k]}`,
      () => `Medalha de ${mt} ${naO(c.k)}${nomeO}. A cerimônia teve três horas de discurso e pão de queijo frio no intervalo. Você foi para o pódio com a marca da cadeira no rosto. ${OLY_X[c.k]}`,
      () => `${B.cap(curto)}: medalha de ${mt}! O ${nf(cur(G) ? cur(G).n[subs(cur(G).c[0]).indexOf(c.k)] : 100)} no boletim não era sorte. ${OLY_X[c.k]}`
    ])(), c: 'good' };
  }
});

B.ev({
  id: 'bl_destaque', min: 8, max: 18, p: 0.2, once: false, icon: '🏅', title: 'Aluno destaque',
  cond: G => { const s = G.bl, b = cur(G); return !!b && b.x === 'a' && b.m >= 90 && inEsc(G) && !palacio(G) && (s.dq || []).length < 2 && !(s.dq || []).some(d => d[1][0] === b.c[0]); },
  setup: G => { const b = cur(G); return b ? { c: b.c } : null; },
  fx: (G, c) => {
    const s = st(); s.dq = s.dq || []; s.dq.push([G.me.age, c.c]);
    const al = gg('aluno', 'aluna'), ser = serie(c.c);
    B.memory(`${B.cap(al)} destaque do ${ser}`, '🏅');
    B.stat('hap', 6); G.edu.pop = B.clamp((G.edu.pop ?? 50) + 5);
    return { t: B.freshPick('bl_dq', [
      () => `Na festa de encerramento, a diretora chamou seu nome: ${al} destaque do ${ser}! Você subiu no palco, agradeceu e esqueceu o resto do discurso.`,
      () => `Você foi ${gg('eleito', 'eleita')} ${al} destaque do ${ser}. Ganhou certificado, foto no mural e um apelido novo na sala que você prefere não repetir.`,
      () => `${B.cap(al)} destaque do ${ser}! O prêmio foi um kit de canetas coloridas e o respeito eterno da moça da biblioteca.`,
      () => `Seu nome foi parar no mural de ${al} destaque do ${ser}, ao lado da foto mais esquisita que já tiraram de você.`
    ])(), c: 'good' };
  }
});

// ======================================================================
// a favorita e a odiada no dia a dia (diário, raros)
// ======================================================================
const FAV_X = {
  por: ['Você leu um livro inteiro da biblioteca num fim de semana e ainda reclamou que acabou rápido. {M} é a sua praia.', 'Você corrigiu a placa "VENDE-SE GELADINHO\'S" da vizinha. Com carinho, mas corrigiu. Coisa de quem ama {M}.'],
  mat: ['Você corrigiu a conta do troco na padaria antes do caixa. Matemática, sua matéria favorita, rendendo frutos (e moedas).', 'Você passou o recreio resolvendo desafios de lógica do livro de Matemática. Por diversão. Teve colega que perguntou se era castigo.'],
  cie: ['Você transformou o quintal num laboratório: feijão no algodão, formigueiro observado e um vulcão de bicarbonato que sujou o teto.', 'Você levou um besouro pra escola numa caixinha de fósforo "pra estudar". A professora de Ciências amou. A turma, nem tanto.'],
  his: ['Você descobriu que História é basicamente fofoca de gente antiga. Virou sua matéria favorita de vez.', 'Você narrou uma batalha inteira no almoço de domingo, com efeitos sonoros. A família pediu bis. Mentira: pediu a farofa.'],
  geo: ['Você decorou as capitais do mundo e agora testa qualquer visita que entra em casa.', 'Você desenhou um mapa da rua com legenda, escala e rosa dos ventos. O vizinho pediu uma cópia.'],
  ing: ['Você assistiu a um desenho inteiro em {M} sem legenda e entendeu quase tudo. Quase.', 'Você traduziu a letra de uma música em {M} e descobriu que ela era sobre um sanduíche. Sua matéria favorita revelando verdades.'],
  art: ['Seu desenho foi parar no mural da escola, entre um cartaz contra a dengue e o cardápio da merenda. Artes é a sua matéria.', 'Você fez uma escultura de massinha tão boa que a professora de Artes guardou "pra exposição". Ninguém nunca mais viu a escultura.'],
  edf: [() => `Na Educação Física você foi ${gg('o primeiro escolhido', 'a primeira escolhida')} pro time. Sensação de poder absoluto.`, 'Você ganhou a corrida do saco na gincana e desfilou com a medalha de papelão a semana inteira.'],
  fis: ['Você calculou a velocidade do ônibus escolar só de olhar pela janela. Física virou o seu superpoder.', 'Você explicou em casa por que o pão cai com a manteiga para baixo. Derrubaram seis para conferir.'],
  qui: ['Na aula de Química, seu experimento mudou de cor exatamente como no livro. Você quase chorou de emoção.', 'Você leu o rótulo do xampu inteiro e reconheceu três palavras. A professora de Química reconheceu quatro.'],
  bio: ['Você dissecou uma flor na aula de Biologia com a precisão de um cirurgião. A flor não reclamou.', 'Você passou o recreio acompanhando uma lagarta atravessar o pátio. Bateu o sinal, e as duas partes se atrasaram.']
};
const ODIO_X = {
  por: ['Você descobriu que existe "oração subordinada substantiva". Agora a palavra "subordinada" te persegue nos pesadelos.', 'A redação pedia 30 linhas. Você escreveu 12, com a letra bem grande.'],
  mat: ['Na aula de Matemática, você perguntou "quando é que eu vou usar isso na vida?". A resposta foi "na prova de sexta".', 'Você contou nos dedos durante a prova de Matemática. Os dedos acabaram antes da conta.'],
  cie: ['Na aula de Ciências, a experiência do seu grupo não deu em nada. Só borbulhou e desistiu, igualzinho a você.', 'O vulcão de bicarbonato do seu grupo entrou em erupção na mochila, a caminho da escola. A nota foi pelo relato.'],
  his: ['Você confundiu duas guerras na prova de História. A professora escreveu "cadê a cronologia?!" em vermelho.', 'Na prova de História, você escreveu que o rei “fez o que pôde”. A professora circulou a frase e pôs um ponto de interrogação do tamanho do rei.'],
  geo: ['Você colocou um rio da América do Sul no meio da Europa na prova de Geografia. A professora deu meio ponto pela ousadia.', 'O mapa da sala estava de cabeça para baixo desde março. A sua prova de Geografia também.'],
  ing: ['Na apresentação de {M}, você leu o texto com sotaque de novela. A turma aplaudiu; a professora, não.', 'O trabalho de {M} pedia para contar o seu fim de semana. Você só sabia dizer que a caneta está em cima da mesa. No seu fim de semana, a caneta ficou em cima da mesa.'],
  art: ['A professora de Artes pediu um autorretrato. O seu saiu tão esquisito que a turma achou que era o diretor.', 'Na aula de Artes, a sua girafa de argila perdeu o pescoço no forno. Foi exposta como tartaruga.'],
  edf: [() => `Na Educação Física, você foi ${gg('o último escolhido', 'a última escolhida')} pro time de novo. Ficou no gol e levou sete. Um deles de calcanhar.`, 'Você inventou uma dor no joelho pra fugir da Educação Física. O joelho mudou de lado no meio da semana.'],
  fis: ['Você não entende por que o carrinho da questão de Física está sempre a 60 km/h constantes. Ninguém dirige assim.', 'A questão de Física mandava desprezar o atrito. Você desprezou a questão inteira.'],
  qui: ['A tabela periódica te encara da parede da sala de Química. Você encara de volta. Ela ganha.', 'Na experiência de Química, era para ficar azul. Ficou marrom, e a professora abriu as janelas sem dizer nada.'],
  bio: ['Na aula de Biologia, a palavra "mitocôndria" apareceu 40 vezes. Você ainda não sabe o que ela faz.', 'Na prova de Biologia, você desenhou a célula com porta e janela. Ganhou meio ponto pela reforma.']
};
const linha = (arr, k) => { const x = B.pick(arr); return (typeof x === 'function' ? x() : x).replace(/\{M\}/g, nome(k)); };
B.ev({
  id: 'bl_fav', min: 8, max: 17, p: 0.05, icon: '❤️', title: 'Matéria favorita',
  cond: G => inEsc(G) && !!(G.bl && G.bl.f) && !!FAV_X[favK(G, G.edu.stage)],
  fx: G => { const k = favK(G, G.edu.stage); B.stat('hap', 3); B.stat('int', 1); return { t: linha(FAV_X[k], k), c: 'good' }; }
});
B.ev({
  id: 'bl_odio', min: 9, max: 17, p: 0.05, icon: '😖', title: 'Matéria odiada',
  cond: G => inEsc(G) && !!(G.bl && G.bl.o) && !!ODIO_X[hatK(G, G.edu.stage)],
  fx: G => { const k = hatK(G, G.edu.stage); B.stat('hap', -2); return linha(ODIO_X[k], k); }
});
B.ev({
  id: 'bl_medio', min: 15, max: 17, p: 0.08, icon: '🧪', title: 'Matérias novas',
  cond: G => G.edu.stage === 'medio' && (G.edu.year || 0) <= 1,
  fx: () => B.pick([
    'Filosofia entrou no horário. Na primeira aula, o professor perguntou "o que é a verdade?" e a turma inteira ficou na dúvida se podia ir ao banheiro.',
    'Sociologia estreou na sua grade. Agora você chama o grupo da família de "recorte social" e ninguém te aguenta.',
    'No Ensino Médio, Ciências virou três matérias: Física, Química e Biologia. Três vezes mais prova, a mesma merenda.',
    'A professora de Química disse que tudo é química. Inclusive a sua preguiça de estudar Química.'
  ])
});

// ======================================================================
// convivência com eventos que já existiam
// ======================================================================
// sc_recup_1 (school2.js) sorteava uma recuperação solta; no fundamental e no médio quem decide agora é o boletim
// k_boletim (kids.js) "Boletim vermelho" só aparece quando o boletim do ano teve vermelho e recuperação aprovada
// k_olimpiada_mat (kids.js) fica de fora quando a medalha de Matemática já veio daqui
const ajusta = () => {
  const wrap = (id, f) => {
    const e = B.EVENTS.find(x => x.id === id);
    if (!e || e._bl) return;
    const c0 = e.cond; e._bl = true;
    e.cond = G => f(G) && (!c0 || c0(G));
  };
  wrap('sc_recup_1', G => !inEsc(G));
  wrap('k_boletim', G => { const b = cur(G); return !inEsc(G) || (!!b && b.x === 'r' && b.r.length >= 1); });
  // OBOMAT antiga (kids.js) não dá segunda medalha de Matemática depois da nossa (a nossa já respeita a dela)
  wrap('k_olimpiada_mat', G => !(((G.bl && G.bl.md) || []).some(m => m[0] === 'mat')));
};
ajusta();
B.on('newLife', () => ajusta(), 5);

// ======================================================================
// tela "Boletim"
// ======================================================================
const SIT = {
  a: { i: '✅', t: () => `Aprovad${B.o()}` },
  r: { i: '✅', t: () => `Aprovad${B.o()} na recuperação` },
  c: { i: '🤝', t: () => `Aprovad${B.o()} pelo conselho de classe` },
  x: { i: '❌', t: () => `Reprovad${B.o()}` },
  p: { i: '🆘', t: () => 'Recuperação' }
};
const sitTxt = b => { const ks = subs(b.c[0]), red = b.r.map(i => nome(ks[i])); return b.x === 'p' ? `Recuperação em ${lista(red)}` : (SIT[b.x] || SIT.a).t(); };
// cor do medidor por nota: vermelho abaixo de 5, amarelo abaixo de 7, verde dali pra cima
const cor = v => (v < 50 ? '#ff5a4e' : v < 70 ? '#f5c400' : '#2ec27e');
// prévia do ano em curso: as mesmas regras do boletim com a nota geral de agora (nada é sorteado nem gravado)
const parcial = G => {
  const e = G.edu, s = G.bl;
  if (!inEsc(G) || !s || typeof s !== 'object') return null;
  const g = e.grade ?? 50, d = g - (s.g0 ?? g);
  const E = B.clamp(d / 6, -2, 2) + (B.used('study') ? 0.7 : 0) + (B.trait('esforcado') ? 0.3 : 0) - (B.trait('preguicoso') ? 0.3 : 0);
  const n = BL.gerar(G, e.stage, E >= 1 ? 1 : E <= -0.8 ? -1 : 0, code(e.stage, e.year), G.year, true);
  return { n, m: media(n), ks: subs(e.stage) };
};
BL.parcial = parcial; BL.nome = nome;
BL.view = () => {
  const G = B.G, e = G.edu, s = G.bl && Array.isArray(G.bl.h) ? G.bl : { h: [] }, b = s.b, items = [];
  const na = inEsc(G), pv = na ? parcial(G) : null;
  if (na) items.push({ note: B.esc(`${palacio(G) ? 'Aulas no palácio' : (e.school || 'Escola')} · cursando o ${serie(code(e.stage, e.year))}`) });
  if (pv) {
    const fav = s.f ? favK(G, e.stage) : null, hat = s.o ? hatK(G, e.stage) : null;
    items.push({ h: 'Este ano, até agora', r: `média ${nf(pv.m)}` });
    pv.ks.forEach((k, i) => {
      const v = pv.n[i], tags = [];
      if (k === fav) tags.push('❤️ sua favorita');
      if (k === hat) tags.push('😖 a que você odeia');
      items.push({ icon: icone(k), t: nome(k), s: tags.join(' · '), r: nf(v), meter: { v, c: cor(v) } });
    });
    items.push({ note: 'Notas de hoje: sobem quando você estuda ou faz prova. O boletim oficial sai no fim do ano, depois das provas finais.' });
  }
  if (!b) { if (na) items.push({ empty: 'O primeiro boletim oficial sai no fim do ano letivo. Capriche!' }); }
  else {
    const stg = b.c[0], ks = subs(stg), fav = favK(G, stg), hat = hatK(G, stg);
    items.push({ h: `Último boletim: ${serie(b.c)}`, r: `média ${nf(b.m)}` });
    const linhas = [];
    ks.forEach((k, i) => {
      if (!Array.isArray(b.n) || typeof b.n[i] !== 'number') return;
      const v = b.n[i], rc = (b.rc || []).find(x => x[0] === i), tags = [];
      if (k === fav) tags.push('❤️');
      if (k === hat) tags.push('😖');
      let res = '', curto = '';
      if (v < 50) { res = b.x === 'p' ? 'recuperação nas férias' : rc ? `recuperação: ${nf(rc[1])}` : b.x === 'x' ? 'reprovou' : 'abaixo da média'; curto = b.x === 'p' ? 'recuperação' : rc ? `rec. ${nf(rc[1])}` : ''; }
      linhas.push({ k, v, tags, res, curto });
    });
    // com a prévia na tela, o boletim fechado vai em grade compacta; sem ela (depois da escola), em linhas com medidor
    if (pv) items.push({ tiles: linhas.map(x => ({ icon: icone(x.k), t: nome(x.k), s: `${x.v < 50 ? '🔴 ' : ''}${nf(x.v)}${x.curto ? ' · ' + x.curto : ''}${x.tags.length ? ' ' + x.tags.join('') : ''}` })) });
    else linhas.forEach(x => items.push({ icon: icone(x.k), t: nome(x.k), s: [x.tags.join(''), x.res].filter(Boolean).join(' · '), r: nf(x.v), meter: { v: x.v, c: cor(x.v) } }));
    const si = SIT[b.x] || SIT.a;
    const red = b.r.map(i => nome(ks[i]));
    const sub = b.x === 'a' ? (b.m >= 85 ? 'Com louvor (e com ímã de geladeira)' : 'Sem nenhuma nota vermelha')
      : b.x === 'r' ? `Recuperação em ${lista(red)}`
      : b.x === 'c' ? `Vermelho em ${listaMais(red)}`
      : b.x === 'x' ? `Vai repetir o ${serie(b.c)}`
      : 'A prova é nas férias';
    items.push({ icon: si.i, t: sitTxt(b), s: sub });
    if (b.o) items.push({ note: B.esc(`📝 Observação: "${b.o}"`) });
  }
  if (s.f && s.o) {
    const stg = na ? e.stage : (b ? b.c[0] : 'f');
    items.push({ h: 'Matérias do coração' });
    items.push({ icon: '❤️', t: `Favorita: ${nome(favK(G, stg))}`, s: `A que você odeia: ${nome(hatK(G, stg))}` });
  }
  const md = s.md || [], dq = s.dq || [];
  const obomat = G.flags.k_medalha_mat && !md.some(x => x[0] === 'mat') ? G.flags.k_medalha_mat : null;
  if (md.length || dq.length || obomat) {
    items.push({ h: 'Destaques' });
    md.forEach(x => items.push({ icon: MEDAL_I[x[1]] || '🏅', t: `Medalha de ${METAL[x[1]] || 'bronze'}`, s: `${OLY_C[x[0]] || OLY[x[0]] || 'Olimpíada'} · aos ${x[2]} anos` }));
    if (obomat) items.push({ icon: '🥇', t: obomat === 'honrosa' ? 'Menção honrosa' : `Medalha de ${obomat}`, s: 'OBOMAT, a Olimpíada Bobileira de Matemática' });
    dq.forEach(x => items.push({ icon: '🏅', t: `${B.cap(gg('aluno', 'aluna'))} destaque`, s: `${serie(x[1])} · aos ${x[0]} anos` }));
  }
  if (s.h.length) {
    items.push({ h: 'Histórico', r: 'média por ano' });
    s.h.slice().reverse().forEach(h => items.push({ icon: (SIT[h[3]] || SIT.a).i, t: serieC(h[1]), s: `${h[3] === 'p' ? 'Em recuperação' : (SIT[h[3]] || SIT.a).t()} · cursado em ${h[0]}`, r: nf(h[2]), meter: { v: h[2], c: cor(h[2]) } }));
  }
  if (na) items.push({ note: 'Nota abaixo de 5 em qualquer matéria leva à recuperação no fim do ano.' });
  return { title: 'Boletim', items };
};

const itemBol = G => {
  const b = G.bl && G.bl.b, pv = parcial(G);
  const s = pv ? `Parcial ${nf(pv.m)} · ${b ? 'último: ' + ((t0 => t0.charAt(0).toLowerCase() + t0.slice(1))(sitTxt(b))) : 'o boletim sai no fim do ano'}` : b ? `Último: média ${nf(b.m)} · ${sitTxt(b)}` : 'O primeiro sai no fim do ano';
  return { icon: '📋', t: 'Boletim', s, go: true, fn: () => UI().push(BL.view) };
};
// o item entra dentro do bloco "Escola" (logo abaixo da escola), embrulhando B.sys.school.items em tempo de execução;
// sem o school.js, cai no menu de Carreira pelo B.addMenu
const SC = B.sys.school;
if (SC && typeof SC.items === 'function') {
  const f0 = SC.items;
  SC.items = function () {
    const out = f0.apply(this, arguments);
    try {
      const G = B.G;
      if (Array.isArray(out) && G && inEsc(G) && !G.prison && !out.some(x => x && x.t === 'Boletim')) {
        const i = out.findIndex(x => x && x.icon === '🏫');
        out.splice(i >= 0 ? i + 1 : out.length, 0, itemBol(G));
      }
    } catch (e) { console.error('bl menu', e); }
    return out;
  };
} else {
  B.addMenu('career', { id: 'bl_boletim', order: 4, top: true, min: 6, cond: G => inEsc(G), item: itemBol });
}
// depois da escola, o histórico fica na ficha
B.addMenu('me', {
  id: 'bl_hist', order: 56,
  cond: G => !inEsc(G) && !!(G.bl && Array.isArray(G.bl.h) && G.bl.h.length >= 2),
  item: G => { const h = G.bl.h, m = Math.round(h.reduce((a, x) => a + x[2], 0) / h.length); return { icon: '📋', t: 'Histórico escolar', s: `${h.length} boletins · média geral ${nf(m)}`, go: true, fn: () => UI().push(BL.view) }; }
});
})();
