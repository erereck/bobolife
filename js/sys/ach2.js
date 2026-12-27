/* BoboLife — Conquistas 2: conquistas, selos de vida e desafios dos pacotes novos (ZapZap, realeza, BoboTube, espião, espaço, golpes, pets, relações, jornal, Vida do Dia, fliperama, viagens, histórias, profissões) — prefixo a2_ */
'use strict';
(function () {
const B = window.B;
const AC = B.sys && B.sys.ach;
if (!AC || !Array.isArray(AC.ALL)) return;

// ---------- leitores defensivos (saves antigos / pacote ausente nunca quebram) ----------
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
const fl = (G, k) => (G && G.flags ? G.flags[k] : undefined);
const fn = (G, k) => num(fl(G, k));
const real = (G, v) => num(v) / (G.cpi || 1);
const nw = G => { try { return real(G, B.netWorth(G)); } catch (e) { return 0; } };
const age = G => num(G && G.me && G.me.age);
const npcs = G => (G && Array.isArray(G.npcs) ? G.npcs : []);
const moments = G => (G && Array.isArray(G.moments) ? G.moments : []);
const moment = (G, re, minAge) => moments(G).some(m => m && re.test(String(m.t || '')) && (minAge == null || num(m.age) >= minAge));
const obj = o => (o && typeof o === 'object' ? o : null);
const zap = G => obj(G && G.zap);
const roy = G => obj(G && G.royal);
const tube = G => obj(G && G.tube);
const spy = G => obj(G && G.spy);
const space = G => obj(G && G.space);
const spaceM = (G, k) => { const s = space(G); return s && s.m ? num(s.m[k]) : 0; };
const heist = G => obj(G && G.heist);
const heistHit = (G, re, memRe) => { const h = heist(G); return !!(h && Array.isArray(h.hist) && h.hist.some(x => x && re.test(String(x.tn || '')) && (x.res === 'ok' || x.res === 'traido'))) || moment(G, memRe); };
const press = G => obj(G && G.press);
const clips = G => { const p = press(G); return p && Array.isArray(p.clips) ? p.clips.length : 0; };
const pets = G => npcs(G).filter(p => p && p.rel === 'pet');
const ptd = p => obj(p && p.ptd) || {};
const tricks = p => (p && Array.isArray(p.tricks) ? p.tricks.length : 0);
const petlife = G => obj(G && G.petlife);
const jobsHad = G => (G && Array.isArray(G.jobsHad) ? G.jobsHad : []);
const hadJob = (G, id) => jobsHad(G).includes(id);
const storiesDone = (G, pre) => { const f = (G && G.flags) || {}; const re = new RegExp('^' + pre + '_[a-z0-9]+$'); let n = 0; for (const k in f) if (f[k] === 99 && re.test(k)) n++; return n; };
const s2 = (G, k) => fl(G, 's2_' + k) === 99;
// anos de casamento com o cônjuge atual (vivo)
const marriedYrs = G => npcs(G).filter(p => p && p.alive && p.rel === 'conjuge').reduce((m, p) => Math.max(m, typeof p.married === 'number' ? age(G) - p.married : num(p.together)), 0);
const unread = G => { const z = zap(G); if (!z || !z.c) return 0; let n = 0; for (const k in z.c) { const c = z.c[k]; if (c && !c.left && !c.off) n += num(c.un); } return n; };
// metajogo (vale para todas as vidas)
const meta = () => (B.meta && typeof B.meta === 'object' ? B.meta : {});
const daily = () => (B.sys && B.sys.daily) || null;
const dyBest = () => { const d = daily(); try { return d && typeof d.best === 'function' ? num(d.best()) : num(meta().dailyBest); } catch (e) { return num(meta().dailyBest); } };
const dyTotal = () => { const d = daily(); try { return d && typeof d.total === 'function' ? num(d.total()) : 0; } catch (e) { return 0; } };
const ARC = ['memory', 'rhythm', 'typing', 'fishing', 'race', 'jokenpo', 'darts', 'timing', 'simon', 'maze', 'penalty'];
const arc = () => obj(meta().arcade) || {};
const arcN = () => { const r = arc(); return ARC.filter(k => num(r[k]) > 0).length; };

// ---------- lista ----------
const L = [];
const add = (id, icon, n, d, chk, death) => L.push({ id: 'a2_' + id, icon, n, d, chk, death: !!death });

// 💬 ZapZap
add('zap_sair', '🚪', 'Saí sem querer', 'Saia do grupo da família no ZapZap', G => num((zap(G) || {}).out) >= 1);
add('zap_sair3', '🔁', 'Ex-membro reincidente', 'Saia do grupo da família 3 vezes', G => num((zap(G) || {}).out) >= 3);
add('zap_bomdia', '🌻', 'Bom dia, grupo!', 'Receba 12 figurinhas de "bom dia" da família no ZapZap', G => num((zap(G) || {}).bd) >= 12);
add('zap_msgs', '🔥', 'Celular pegando fogo', 'Receba 1.200 mensagens no ZapZap numa só vida', G => num((zap(G) || {}).tot) >= 1200);
add('zap_flagra', '📱', 'Era sobre o pneu', 'Seja pego(a) pelo par lendo a conversa secreta', G => !!fl(G, 'zap_flagra'));
add('zap_naolidas', '🙈', 'Visualizou, não respondeu', 'Morra com mais de 1.000 mensagens não lidas no ZapZap', G => unread(G) >= 1000, true);

// 👑 Realeza
add('ry_mirim', '🍼', 'Majestade de fraldas', 'Seja coroado(a) antes dos 16 anos', G => { const r = roy(G); return !!(r && r.wasMon && r.crowned != null && num(r.crowned) < 16); });
add('ry_ouro', '🏰', 'Jubileu de ouro', 'Reine por 50 anos na Bobônia', G => num((roy(G) || {}).reign) >= 50);
add('ry_relampago', '⏱️', 'Reinado relâmpago', 'Recuse a coroa no dia da coroação', G => { const r = roy(G); return !!(r && r.wasMon && r.st === 'renunciou' && !num(r.reign)); });
add('ry_volta', '🔙', 'Volta, Coroa!', 'Seja deposto(a) e depois restaure a monarquia', G => { const r = roy(G); return !!(r && r.st === 'monarch' && fl(G, 'ry_deposed')); });
add('ry_escandalo', '📸', 'Sua Alteza Escandalosa', 'Protagonize 3 escândalos reais', G => num((roy(G) || {}).scandals) >= 3);
add('ry_amado', '🥰', 'Amado(a) pelo povo', 'Tenha 95% de popularidade como monarca', G => { const r = roy(G); return !!(r && r.st === 'monarch' && num(r.pop) >= 95); });

// 📹 BoboTube
add('tb_viral3', '🔥', 'O algoritmo me ama', 'Viralize 3 vídeos no mesmo canal', G => num((tube(G) || {}).virals) >= 3);
add('tb_strike', '⚠️', 'Strike três, tá fora', 'Tenha o canal derrubado por 3 strikes', G => !!fl(G, 'tb_down'));
add('tb_teen', '🧃', 'Fenômeno teen', 'Chegue a 1 milhão de inscritos antes dos 18', G => { const t = tube(G); return !!(t && age(G) < 18 && Math.max(num(t.peak), num(t.subs)) >= 1e6); });
add('tb_videos', '🎞️', 'Upload compulsivo', 'Publique 100 vídeos no mesmo canal', G => num((tube(G) || {}).videos) >= 100);
add('tb_rico', '💸', 'Vivo de BoboTube', 'Fature R$ 1 milhão com o canal (valores de hoje)', G => { const t = tube(G); return !!(t && real(G, t.earnings) >= 1e6); });

// 🕶️ Espião
add('ag_00', '🍸', 'Licença para bobear', 'Chegue à patente de Agente duplo-zero', G => num((spy(G) || {}).rank) >= 3);
add('ag_mestre', '🌑', 'Mestre(a) das Sombras', 'Chegue à patente máxima da ABOBRA', G => num((spy(G) || {}).rank) >= 5);
add('ag_duplo', '🎭', 'Agente duplo (ou triplo?)', 'Aceite trabalhar para a agência rival', G => !!(spy(G) || {}).double);
add('ag_preso', '⛓️', 'A ABOBRA nega tudo', 'Seja capturado(a) numa missão no exterior', G => fn(G, 'ag_captured') >= 1);
add('ag_fofoca', '🤐', 'Boca de siri furada', 'Conte seu segredo de agente para 3 pessoas', G => { const s = spy(G); return !!(s && Array.isArray(s.told) && s.told.length >= 3); });

// 🚀 Espaço
add('as_sorteio', '🎟️', 'Bilhete premiado', 'Ganhe uma vaga no espaço pelo sorteio', G => !!(space(G) || {}).ticket);
add('as_formado', '🧑‍🚀', 'Astronauta de diploma', 'Conclua o treinamento do Programa Espacial Bobo', G => { const s = space(G); return !!(s && (s.st === 'pronto' || spaceM(G, 'orbita') + spaceM(G, 'estacao') + spaceM(G, 'lua') + spaceM(G, 'marte') > 0)); });
add('as_estacao', '🛰️', 'Inquilino(a) orbital', 'Passe 3 temporadas na Estação Espacial Bobo', G => spaceM(G, 'estacao') >= 3);
add('as_lua3', '🌝', 'Freguês(a) da Lua', 'Pise na Lua 3 vezes', G => spaceM(G, 'lua') >= 3);
add('as_mandioca', '🌱', 'Agro é Marte', 'Plante mandioca em Marte', G => !!fl(G, 'as_mandioca'));
add('as_diplomata', '🧀', 'Diplomacia do pão de queijo', 'Divida um pão de queijo com um ET', G => !!fl(G, 'as_et_amigo'));

// 💼 O Grande Golpe
add('cr_golpe', '💼', 'Plano infalível', 'Dê seu primeiro grande golpe com sucesso', G => num((heist(G) || {}).ok) >= 1);
add('cr_traido', '💌', 'Nada pessoal, beijos', 'Seja passado(a) para trás por um comparsa', G => { const h = heist(G); return !!(h && Array.isArray(h.hist) && h.hist.some(x => x && x.res === 'traido')); });
add('cr_museu', '🖼️', 'O golpe do museu', 'Roube a Mona Bobo do Museu da Bobolândia', G => heistHit(G, /Museu/i, /Mona Bobo/));
add('cr_lenda', '🎩', 'Lenda do crime', 'Vire lenda do crime com seus golpes', G => !!fl(G, 'cr_lenda') || num((heist(G) || {}).legend) >= 70);
add('cr_bufunfa', '🏰', 'O cofre impossível', 'Esvazie o cofre do Dr. Bufunfa', G => heistHit(G, /Bufunfa/i, /Dr\. Bufunfa/));
add('cr_consultor', '👮', 'Do outro lado do balcão', 'Largue o crime e vire consultor(a) da polícia', G => !!(heist(G) || {}).reformed);

// 🐾 Pets
add('pt_trofeu', '🏅', 'Pet de pódio', 'Vença um concurso de pets', G => pets(G).some(p => num(ptd(p).wins) >= 1));
add('pt_truques', '🦮', 'Encantador(a) de bichos', 'Ensine 5 truques ao mesmo pet', G => pets(G).some(p => tricks(p) >= 5));
add('pt_influ', '📸', 'Petfluencer', 'Faça seu pet passar de 10 mil seguidores', G => pets(G).some(p => !!ptd(p).inf));
add('pt_nacional', '🏆', 'Campeão(ã) nacional de focinho', 'Vença o Campeonato Nacional Bobo Pet', G => moment(G, /Campeonato Nacional Bobo Pet/));
add('pt_capi', '🦫', 'Amigo(a) da capivara', 'Receba 5 visitas da capivara do lago', G => { const l = petlife(G); return !!(l && l.capi && num(l.capi.visits) >= 5); });
add('pt_zoo', '🦜', 'Zoológico em casa', 'Tenha 5 bichos vivos ao mesmo tempo', G => pets(G).filter(p => p.alive).length >= 5);

// ❤️ Relações
add('rl_prata', '🥈', 'Bodas de prata', 'Complete 25 anos de casamento com a mesma pessoa', G => marriedYrs(G) >= 25);
add('rl_ouro', '🥇', 'Bodas de ouro', 'Complete 50 anos de casamento com a mesma pessoa', G => marriedYrs(G) >= 50);
add('rl_meio', '🧬', 'Tem o seu nariz', 'Descubra um(a) meio-irmão(ã)', G => npcs(G).some(p => p && p.rlHalf));
add('rl_padrinho', '🕯️', 'Padrinho/Madrinha', 'Aceite ser padrinho ou madrinha de alguém', G => fn(G, 'rl_afilhados') >= 1);
add('rl_sogra', '🫖', 'Genro/Nora dos sonhos', 'Tenha 90% de relação com o sogro ou a sogra', G => npcs(G).some(p => p && p.alive && p.rel === 'sogro' && num(p.bond) >= 90));
add('rl_netos', '🍼', 'Fábrica de netos', 'Tenha 7 netos', G => npcs(G).filter(p => p && p.rel === 'neto').length >= 7);

// 📰 Jornal do Bobo
add('px_1', '📰', 'Saiu no jornal!', 'Vire manchete no Jornal do Bobo', G => clips(G) >= 1);
add('px_10', '🧲', 'Recortes na geladeira', 'Guarde 10 recortes de jornal numa só vida', G => clips(G) >= 10);
add('px_20', '🗞️', 'Manchete ambulante', 'Guarde 20 recortes de jornal numa só vida', G => clips(G) >= 20);

// 📅 Vida do Dia (metajogo)
add('dy_1', '📅', 'Meta do dia', 'Cumpra a meta de uma Vida do Dia', G => !!(G.daily && G.daily.done) || dyTotal() >= 1);
add('dy_3', '🔥', 'Três dias seguidos', 'Cumpra a Vida do Dia 3 dias seguidos', () => dyBest() >= 3);
add('dy_7', '🗓️', 'Semana perfeita', 'Cumpra a Vida do Dia 7 dias seguidos', () => dyBest() >= 7);

// 🕹️ Fliperama do Bairro (metajogo)
add('arc_1', '🪙', 'Primeira ficha', 'Registre um recorde no Fliperama do Bairro', () => arcN() >= 1);
add('arc_5', '🕹️', 'Freguês(a) do fliperama', 'Tenha recorde em 5 máquinas do fliperama', () => arcN() >= 5);
add('arc_all', '👾', 'Rei/Rainha do fliperama', 'Tenha recorde em todas as máquinas do fliperama', () => arcN() >= ARC.length);
add('arc_penalti', '🥅', 'Pé de anjo', 'Faça 5 gols no Pênalti Fliperama', () => num(arc().penalty) >= 5);

// ✈️ Viagens
add('tr_mochila', '🎒', 'Mochileiro(a)', 'Faça um mochilão', G => fn(G, 'tr_mochila') >= 1);
add('tr_cid', '🛂', 'Dupla cidadania', 'Conquiste a cidadania de outro país', G => Object.keys((G && G.flags) || {}).some(k => k.indexOf('tr_cid_') === 0 && fl(G, k)));
add('tr_neve', '☃️', 'Neve, enfim!', 'Veja neve pela primeira vez', G => moment(G, /\bneve\b/i));
add('tr_sonho', '💭', 'Sonhando em outra língua', 'Sonhe num idioma estrangeiro', G => moment(G, /^Sonhou em /));
add('tr_gringo', '🧳', 'Gringo(a) de coração', 'Viva 20 anos fora do país onde nasceu', G => fn(G, 'tr_fora') >= 20);
add('tr_nomade', '🗺️', 'Nômade', 'More em 5 países diferentes', G => fn(G, 'countries') >= 4);

// 📖 Histórias em capítulos (volume 2)
add('s2_3', '📖', 'Cenas do próximo capítulo', 'Conclua 3 histórias em capítulos do volume 2 numa só vida', G => storiesDone(G, 's2') >= 3);
add('s2_5', '📚', 'Noveleiro(a)', 'Conclua 5 histórias do volume 2 numa só vida', G => storiesDone(G, 's2') >= 5);
add('s2_7', '🎬', 'Maratona de novela', 'Conclua 7 histórias do volume 2 numa só vida', G => storiesDone(G, 's2') >= 7);
add('s2_heroi', '🦸', 'Eu sempre soube', 'Conclua a história do vizinho super-herói', G => s2(G, 'heroi'));
add('s2_skate', '🛹', 'Skatista de bengala', 'Conclua a história da gangue do skate da terceira idade', G => s2(G, 'skate'));
add('s2_geladeira', '🧊', 'Amor gelado', 'Conclua a história da geladeira apaixonada', G => s2(G, 'geladeira'));

// 🧑‍🔧 Profissões novas
add('job_palhaco', '🤡', 'Respeitável público', 'Trabalhe como palhaço(a) de circo', G => hadJob(G, 'palhaco_circo'));
add('job_colchao', '🛏️', 'Profissão: dormir', 'Trabalhe como provador(a) de colchão', G => hadJob(G, 'provador_colchao'));
add('job_tobo', '🌊', 'Escorregou pro sucesso', 'Trabalhe como testador(a) de toboágua', G => hadJob(G, 'testador_toboagua'));
add('job_mascote', '🦁', 'Dentro da fantasia', 'Trabalhe como mascote de estádio', G => hadJob(G, 'mascote_estadio'));
add('job_8', '📇', 'Currículo de enciclopédia', 'Tenha 8 profissões diferentes numa só vida', G => new Set(jobsHad(G)).size >= 8);

// 🎉 Momentos da vida (eventos novos)
add('ev_album', '📒', 'Álbum completo', 'Complete o álbum de figurinhas da Copa', G => !!fl(G, 'rz_album_completo'));
add('ev_padaria', '🥖', 'Sócio(a) da padoca', 'Vire sócio(a) de 1% da padaria do bairro', G => !!fl(G, 'rz_socio_padaria'));
add('ev_golpes', '🎣', 'Alvo fácil', 'Caia em 2 golpes ao longo da vida', G => fn(G, 'ya_golpes') + fn(G, 'ol_golpes') >= 2);
add('ev_checador', '🔍', 'Tia do zap, não!', 'Desminta uma notícia falsa na terceira idade', G => !!fl(G, 'ol_checador'));
add('ev_pix', '📲', 'Idoso(a) do Pix', 'Aprenda a fazer Pix na terceira idade', G => !!fl(G, 'ol_pix'));
add('ev_representante', '🗳️', 'Vossa Excelência da 7ª B', 'Seja eleito(a) representante de turma', G => !!fl(G, 'sc_representante'));
add('ev_vulcao', '🌋', 'Erupção perfeita', 'Faça o vulcão da feira de ciências funcionar', G => !!fl(G, 'sc_vulcao_ok'));
add('ev_paraquedas', '🪂', 'Radical na melhor idade', 'Pule de paraquedas depois dos 80', G => moment(G, /paraquedas/i, 80));

// 🪦 Gerais (na hora da morte)
add('gen_42', '🌌', 'A resposta para tudo', 'Morra exatamente aos 42 anos', G => !!G.dead && G.dead.age === 42, true);
add('gen_calote', '🧾', 'Calote eterno', 'Morra devendo mais de R$ 100 mil', G => !!G.dead && nw(G) <= -100000, true);
add('gen_tranca', '🔒', 'Saiu só de caixão', 'Morra atrás das grades', G => !!G.dead && !!G.prison, true);
add('gen_nunca', '🛋️', 'Nunca trabalhou, nunca vai', 'Morra depois dos 60 sem nunca ter tido um emprego', G => !!G.dead && G.dead.age >= 60 && !jobsHad(G).length && !G.job && !(G.career && (G.career.special || (G.career.fb && /^(pro|aposentado)$/.test(G.career.fb.stage || '')))) && !fl(G, 'retired') && !(G.royal && G.royal.wasMon), true);

for (const a of L) if (!AC.ALL.some(x => x.id === a.id)) AC.ALL.push(a);

// ---------- selos de vida (túmulo) ----------
// pontuação segue a escala de ach.js: 100 bilionário … 10 vida simples
const extraTitles = G => {
  const o = G.me && G.me.g === 'f' ? 'a' : 'o', F = o === 'a';
  const T = [];
  const put = (score, icon, n) => T.push({ score, icon, n });
  // espião: substitui o selo genérico "Agente secreto(a)" pela patente
  const s = spy(G);
  if (s && num(s.rank) >= 3) put(num(s.rank) >= 5 ? 86 : s.medal ? 82 : 80, '🕶️', num(s.rank) >= 5 ? (F ? 'Mestra das Sombras' : 'Mestre das Sombras') : 'Agente 00Bobo');
  // golpes
  const h = heist(G);
  if (heistHit(G, /Bufunfa|Museu/i, /Mona Bobo|Dr\. Bufunfa/)) put(83, '🎩', 'Gênio do crime');
  else if (h && (fl(G, 'cr_lenda') || num(h.legend) >= 70)) put(79, '🎩', 'Lenda do crime');
  else if (h && num(h.ok) >= 3) put(57, '💼', 'Golpista profissional');
  // pets
  if (moment(G, /Campeonato Nacional Bobo Pet/)) put(58, '🏆', (F ? 'Mãe' : 'Pai') + ' de pet campeão');
  else if (pets(G).some(p => !!ptd(p).inf)) put(47, '📸', 'Tutor' + (F ? 'a' : '') + ' de petfluencer');
  // relações
  if (marriedYrs(G) >= 50) put(63, '🥇', 'Bodas de ouro');
  else if (marriedYrs(G) >= 25) put(41, '🥈', 'Bodas de prata');
  // viagens
  if (fn(G, 'countries') >= 4) put(50, '🗺️', F ? 'Cidadã do mundo' : 'Cidadão do mundo');
  else if (fn(G, 'tr_fora') >= 20) put(43, '🧳', F ? 'Gringa de coração' : 'Gringo de coração');
  else if (fn(G, 'tr_mochila') >= 1) put(38, '🎒', 'Mochileir' + o);
  // histórias, jornal, zap, vida do dia
  if (storiesDone(G, 's2') + storiesDone(G, 's') >= 8) put(45, '📖', 'Personagem de novela');
  if (clips(G) >= 10) put(42, '📰', F ? 'Queridinha do jornal' : 'Queridinho do jornal');
  if (num((zap(G) || {}).out) >= 3) put(30, '🚪', (F ? 'Desertora' : 'Desertor') + ' do grupo da família');
  if (G.daily && G.daily.done) put(34, '📅', 'Cumpriu a meta do dia');
  // realeza: quem devolveu a coroa à Bobônia
  const r = roy(G);
  if (r && r.st === 'monarch' && fl(G, 'ry_deposed')) put(89, '🔙', F ? 'A Restauradora' : 'O Restaurador');
  return T;
};
if (typeof AC.titles === 'function' && !AC.titles._a2) {
  const t0 = AC.titles;
  const w = function (G, ...a) {
    let T = t0.call(this, G, ...a);
    try {
      if (G && G.me && Array.isArray(T)) {
        const X = extraTitles(G);
        if (X.length) {
          if (X.some(x => x.icon === '🕶️')) T = T.filter(x => x.icon !== '🕶️' || x.score > 86);
          T = T.filter(x => x.n !== 'Vida simples').concat(X);
          T.sort((x, y) => y.score - x.score);
        }
      }
    } catch (e) { console.error('ach2 titles', e); }
    return T;
  };
  Object.keys(t0).forEach(k => { w[k] = t0[k]; });
  w._a2 = true;
  AC.titles = w;
}

// ---------- desafios ----------
if (Array.isArray(AC.CHALLENGES)) {
  const safe = f => G => { try { return !!f(G); } catch (e) { return false; } };
  [
    { id: 'c2_rei40', icon: '👑', n: 'Reinar 40 anos sem perder o trono (modo realeza)', chk: G => { const r = roy(G); return !!(r && r.st === 'monarch' && num(r.reign) >= 40 && !fl(G, 'ry_deposed')); } },
    { id: 'c2_tube25', icon: '📹', n: '1 milhão de inscritos antes dos 25', chk: G => { const t = tube(G); return !!(t && age(G) < 25 && Math.max(num(t.peak), num(t.subs)) >= 1e6); } },
    { id: 'c2_marte', icon: '🔴', n: 'Pisar em Marte', chk: G => !!(fl(G, 'as_pisou_marte') || fl(G, 'as_marte')) },
    { id: 'c2_sombras', icon: '🕶️', n: 'Virar Mestre(a) das Sombras na ABOBRA', chk: G => num((spy(G) || {}).rank) >= 5 },
    { id: 'c2_museu', icon: '🖼️', n: 'Roubar a Mona Bobo sem nunca ser preso(a)', chk: G => heistHit(G, /Museu/i, /Mona Bobo/) && !fn(G, 'prisonTimes') && !G.prison },
    { id: 'c2_ouro', icon: '🥇', n: 'Bodas de ouro com a mesma pessoa', chk: G => marriedYrs(G) >= 50 },
    { id: 'c2_pet', icon: '🐾', n: 'Ter um pet campeão nacional', chk: G => moment(G, /Campeonato Nacional Bobo Pet/) }
  ].forEach(c => { if (!AC.CHALLENGES.some(x => x.id === c.id)) AC.CHALLENGES.push({ id: c.id, icon: c.icon, n: c.n, chk: safe(c.chk) }); });
}
})();
