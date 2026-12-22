/* BoboLife — inicialização */
'use strict';
(function () {
const B = window.B, UI = B.ui, S = B.screens;
const $ = id => document.getElementById(id);

const migrate = G => {
  const base = B.freshState();
  for (const k of Object.keys(base)) if (G[k] === undefined) G[k] = base[k];
  G._queue = []; G._deltas = {};
  G.edu = Object.assign(base.edu, G.edu);
  G.career = G.career || {};
  G.licenses = G.licenses || {};
  G.yr = G.yr || { acts: {} };
  if (!G.yr.acts) G.yr.acts = {};
  // campos da ficha que saves muito antigos podem não ter (a ficha e a tela de morte usam)
  if (G.me) {
    if (!G.me.birth) G.me.birth = { d: 1, m: 1 };
    if (!G.me.sign && B.zodiac) G.me.sign = B.zodiac(G.me.birth.d, G.me.birth.m);
    if (!G.me.av && B.avGen) G.me.av = B.avGen();
  }
  for (const p of G.npcs || []) if (!p.av && B.avGen) p.av = B.avGen();
  return G;
};

const boot = () => {
  UI.init();
  $('btnNew').onclick = () => { B.sfx('tap'); const s = B.loadSave(); if (s && !s.dead) { UI.confirm('Começar outra vida?', 'Sua vida em andamento será perdida.', 'Nova vida', 'Cancelar', '👶').then(ok => { if (ok) { B.clearSave(); B.G = null; S.create(); } }); } else S.create(); };
  $('btnContinue').onclick = () => {
    B.sfx('tap');
    const s = B.loadSave(); if (!s) return S.title();
    B.G = migrate(s);
    if (B.G.dead) { S.death(); return; }
    if (B.restoreQueue) B.restoreQueue(B.G); // popups que ficaram sem resposta voltam
    S.game();
  };
  $('btnQuick').onclick = () => { B.sfx('tap'); const go = () => { B.clearSave(); B.G = null; S.quick(); }; const s = B.loadSave(); if (s && !s.dead) UI.confirm('Começar outra vida?', 'Sua vida em andamento será perdida.', 'Nascer', 'Cancelar', '👶').then(ok => ok && go()); else go(); };
  $('btnAch').onclick = () => { B.sfx('tap'); UI.open(S.viewAch); };
  $('btnCem').onclick = () => { B.sfx('tap'); UI.open(S.viewCem); };
  $('btnCfg').onclick = () => { B.sfx('tap'); UI.open(S.viewCfg); };
  $('createBack').onclick = () => { B.sfx('tap'); S.title(); };
  window.addEventListener('resize', () => UI.renderSides && UI.renderSides());
  S.title();
  // novidades da versão 7 (uma vez; quem nunca viu a 6 vê só esta, que é a mais recente)
  if (!B.meta.v7) {
    B.meta.v7 = true; B.meta.v6 = true; B.meta.v71 = true; B.meta.v72 = true; B.meta.v74 = true; B.meta.v8 = true; B.meta.v81 = true; B.meta.v82 = true; B.meta.v83 = true; B.meta.v84 = true; B.meta.v9 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🎉', title: 'Bem-vindo ao BoboLife', html: '<div style="text-align:left;line-height:1.55">Uma vida inteira, um ano por vez. Algumas coisas que dá pra viver por aqui:<br>🥊 <b>O rival da sua vida</b>, 📺 o <b>Bobo Brother Brasil</b> e 🔎 uma <b>busca</b> pra achar tudo em Ações<br>🎉 <b>Festas</b> de aniversário redondas, 👵 <b>cuidar dos pais</b>, 📖 <b>escrever um livro</b> e 🤝 <b>voluntariado</b><br>⚽ <b>Time do coração</b>, 👯 <b>a turma de amigos</b>, 🧁 <b>seu próprio MEI</b> e 🏠 <b>a casa própria</b><br>🤰 <b>Gravidez, parto e adoção</b>, 💑 <b>vida a dois</b> com bodas e crises, 🗳️ <b>eleições</b> e 🍲 <b>receitas de família</b><br>🍼 <b>Infância</b> com primeira palavra, bichinho de pelúcia e festas de aniversário<br>📋 <b>Escola de verdade</b>: boletim por matéria, professores marcantes, grêmio e formatura<br>🎓 <b>Faculdade</b> com TCC, estágio e doutorado, e <b>cursos</b> de idioma a profissionalizantes<br>📄 <b>Emprego</b> com processo seletivo, chefe e colegas, FGTS e férias<br>🦷 <b>Saúde</b> com plano ou SUS, dentista e check-up; 💳 <b>finanças</b> com cartão, IR e golpes do Pix<br>📸 <b>Álbum de fotos</b> que se monta sozinho nos grandes momentos (e passa para os herdeiros)<br>🔮 <b>Destino</b>: a vidente da quermesse, a cápsula do tempo da escola e o apelido que te persegue<br>🏺 <b>Relíquias de família</b> que passam de geração em geração (e ganham história)<br>🎖️ <b>Carreira militar</b> (Exército, Marinha ou Aeronáutica) e 🏡 <b>Minha casa</b> (reformas, festas e vizinho)<br>👨‍👧 <b>Filhos que crescem</b> (ENEM, formatura, casamento, netos) e 👵 <b>Melhor idade</b> (a turma da praça)<br>⚱️ <b>O velório</b> na tela de morte: quem foi, o discurso e a briga pela herança<br>🏅 <b>Competições</b> em Hobbies: do torneio do bairro ao Mundial, com estante de troféus<br>🧬 <b>Personalidade que muda</b> conforme você vive<br>🎆 <b>Metas de Ano-Novo</b> (quando você quiser)<br>🪦 Escolha o seu <b>epitáfio</b> a partir dos 60<br>📔 Centenas de momentos novos no diário<br>🧮 Economia mais realista e muitas correções de coerência</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v9 && B.meta.v84) {
    B.meta.v9 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🥊', title: 'BoboLife 9: mais leve, mais surpresa', html: '<div style="text-align:left;line-height:1.55">📖 <b>Diário enxuto</b>: quase metade das linhas, o importante primeiro e em destaque. Prefere tudo? Ajustes → Diário → Completo<br>🗂️ <b>Menus arrumados</b>: tudo em seções, <b>📌 Pra resolver</b> com o que está pendente no ano e uma <b>🔎 busca</b> que acha qualquer coisa do jogo<br>🥊 <b>O rival da sua vida</b>: um pastel, um vulcão ou uma caneta pode render 60 anos de disputa, e acabar em guerra, sociedade, casamento ou almoço de domingo<br>📺 <b>Bobo Brother Brasil jogável</b> (Carreira): 12 pessoas na casa, provas, alianças, paredão e gente que não esquece o que você fez<br>🎮 <b>Cinco minijogos novos</b>: baliza da CNH, fila do bolo, pipa, caminhão da mudança e caça-golpe. Sem paciência? Toque em “Resolver no automático”</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v84 && B.meta.v83) {
    B.meta.v84 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🎉', title: 'BoboLife 8.4: as pessoas da sua vida', html: '<div style="text-align:left;line-height:1.55">👵 <b>Cuidar dos pais</b> (Pessoas → Meus pais): visitas, médico, cuidador, morar junto ou casa de repouso, irmãos que ajudam (ou não), a última conversa e o inventário<br>🎉 <b>Festas da vida adulta</b> (Ações): aniversários redondos de 18 a 100 com convidados de verdade, festa surpresa, chá de casa nova, despedida e festa de aposentadoria<br>📖 <b>Escrever um livro</b> (Ações → Escrever): romance, poesia, biografia ou o caderno de receitas da vó, editoras, noite de autógrafos e o manuscrito que o herdeiro termina<br>🤝 <b>Voluntariado</b> (Ações): abrigo, sopão, reforço, ILPI, doação de sangue com as regras de verdade e cadastro de medula<br>🔧 Financiamento só até 30% da renda, falência com nome no Serasa por 5 anos e muitas correções na turma, no time e no MEI</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v83 && B.meta.v82) {
    B.meta.v83 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '⚽', title: 'BoboLife 8.3: paixões e conquistas', html: '<div style="text-align:left;line-height:1.55">⚽ <b>Time do coração</b> (Ações → Meu time): batizado no time da família, títulos, rebaixamentos, estádio, sócio-torcedor, o clássico e o amigo rival<br>👯 <b>Minha turma de amigos</b> (Pessoas): o grupo no zap, o churrasco de fim de ano, padrinhos de casamento, reencontros e a última pessoa da turma<br>🧁 <b>Meu MEI</b> (Carreira → Por conta própria): doces, manicure, lojinha na Bobo Shop, entregas e corridas por app, DAS e teto do MEI<br>🏠 <b>Casa própria</b> (Bens): visitas com o corretor, financiamento SAC, FGTS na entrada, Minha Casa Bobo, ITBI, escritura e obra na planta que atrasa<br>🔧 O telão da eleição não vota mais por você, multa de mesário de verdade e menos frases repetidas na cozinha</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v82 && B.meta.v81) {
    B.meta.v82 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🤰', title: 'BoboLife 8.2: família e cidadania', html: '<div style="text-align:left;line-height:1.55">🤰 <b>Gravidez de verdade</b>: teste de farmácia, pré-natal, ultrassom, chá revelação, enxoval, parto normal ou cesárea e licença-maternidade/paternidade (Pessoas → Bebê a caminho). Adoção agora tem fila<br>💑 <b>Vida a dois</b>: aniversário de namoro lembrado (ou esquecido), bodas do papel ao brilhante, apelidos do casal, crises e a tela <b>Nossa história</b> no perfil do par<br>🗳️ <b>Cidadania</b> (Ações): eleições a cada 2 anos com candidatos paródia, título de eleitor, mesário, júri popular e o Censo batendo na porta<br>🍲 <b>Cozinha</b> (Ações): a receita de família que passa de geração em geração, marmita, bolo pra vender e o almoço de domingo que um dia vira seu<br>🔧 Herança de criança guardada até os 18, cartão e IR certinhos fora do Brasil, poupança da infância que rende e mais correções</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v81 && B.meta.v8) {
    B.meta.v81 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🍼', title: 'BoboLife 8.1: a vida por inteiro', html: '<div style="text-align:left;line-height:1.55">🍼 <b>Primeira infância</b>: primeira palavra, primeiros passos, o bichinho de pelúcia com nome, o amigo imaginário e festas de aniversário do quintal ao buffet (Ficha → Livro do bebê)<br>🦷 <b>Minha saúde</b> (Ações → Saúde): plano de saúde ou SUS, dentista, aparelho, oculista, cirurgia a laser, check-up e Farmácia Popular<br>📄 <b>Meu emprego</b>: processo seletivo com dinâmica de grupo, período de experiência, férias, FGTS, seguro-desemprego, CLT ou PJ e home office<br>💳 <b>Minhas finanças</b> (Banco): cartão de crédito com fatura, Imposto de Renda em abril, previdência privada e golpes do Pix<br>🔧 Reprovação que segue a nota, FIES com teto, menos popups na escola e muitas correções</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v8) {
    B.meta.v8 = true; B.meta.v74 = true; B.meta.v71 = true; B.meta.v72 = true; B.meta.v6 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🎒', title: 'BoboLife 8: escola de verdade', html: '<div style="text-align:left;line-height:1.55">📋 <b>Boletim e matérias</b>: notas de Português a Sociologia, matéria favorita e odiada, recuperação, conselho de classe e olimpíadas (Carreira → Escola)<br>🏫 <b>Minha turma</b>: professores com nome e mania que você nunca esquece, a sua panelinha, grêmio e padrinho de formatura<br>🎓 <b>Minha faculdade</b>: semestres com CR, DP, iniciação científica, estágio, TCC com banca e doutorado (Dr. ou Dra.!)<br>🗣️ <b>Cursos</b> em Ações: idiomas até a fluência, Libras, profissionalizantes, cursinho pra concurso e universidade da terceira idade<br>💼 <b>Chefe e colegas</b> que duram o emprego inteiro: o rival da promoção, o puxa-saco, o da marmita de peixe<br>🚗 <b>Minha carteira</b> em Bens: autoescola com baliza, multas, pontos, blitz e a hora de entregar a chave<br>🏙️ <b>Cidades do Brasil</b> com sotaque, comida e clima, e a opção de mudar de cidade (Minha casa)</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v74) {
    B.meta.v74 = true; B.meta.v71 = true; B.meta.v72 = true; B.meta.v6 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🎉', title: 'BoboLife 7.4', html: '<div style="text-align:left;line-height:1.55">📸 <b>Álbum de fotos</b>: fotos automáticas nos grandes momentos (Ficha → Álbum), a vida em fotos no fim e o álbum da família para os herdeiros<br>🔮 <b>Destino</b>: a vidente da quermesse faz 3 previsões (o placar sai no fim da vida), a cápsula do tempo da escola é aberta aos 40 e o apelido te acompanha até o velório<br>🌱 <b>Fases da vida</b>: cada década tem a sua cara, a velhice sem netos ganhou histórias próprias e escolhas antigas voltam como lembrança<br>🧮 <b>Economia revisada</b>: aposentadoria justa, falência só de quem quebrou de verdade, padrão de vida que acompanha a renda e valores "de hoje" ao lado dos números grandes<br>🏠 Quem mora com os pais herda a casa, a internação de menor tem regras próprias e a transferência militar muda a cidade<br>✍️ Centenas de correções de texto e de gênero (casais de duas mulheres, presídio feminino, traços da ficha)</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v71 || !B.meta.v72) {
    B.meta.v71 = true; B.meta.v72 = true; B.meta.v6 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🎉', title: 'BoboLife 7.2', html: '<div style="text-align:left;line-height:1.55">👨‍👧 <b>Filhos que crescem</b>: ENEM, formatura, primeiro emprego, casamento com genro ou nora e netos<br>👵 <b>Melhor idade</b> em Ações (60+): hidroginástica, dominó, coral, baile e a turma da praça<br>🎖️ <b>Carreira militar</b>: concurso, postos de Soldado a General e reserva remunerada (Carreira → Forças Armadas)<br>🏡 <b>Minha casa</b> em Bens: reformas, festas, sair da casa dos pais e um vizinho que te acompanha por anos<br>🔧 Dezenas de correções de coerência encontradas jogando vidas inteiras</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v6) {
    B.meta.v6 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🎉', title: 'Novidades do BoboLife', html: '<div style="text-align:left;line-height:1.55">👑 <b>Nascer na realeza</b> (modo de vida na criação)<br>💬 <b>ZapZap</b>: o grupo da família reage à sua vida<br>📹 <b>BoboTube</b>, 🕶️ <b>espião</b> e 🚀 <b>astronauta</b><br>💼 <b>O Grande Golpe</b> em Crimes<br>🕹️ <b>7 minijogos</b> e o Fliperama do Bairro<br>📅 <b>Vida do dia</b> na tela inicial<br>📰 <b>Jornal</b> e cartão da vida na morte<br>🧑‍🤝‍🧑 sogros, bichos, viagens, feriados e +1.300 eventos novos<br>🏆 191 conquistas e 22 histórias novas em capítulos</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
