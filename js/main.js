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

B.migra = migrate;

// roda logo depois da primeira onda do index.html: a tela inicial e a de criar já respondem; o que precisa do jogo inteiro espera em B.quando (js/core.js)
const boot = () => {
  B.quando(UI.init, true); // o bebê já usa a tela do jogo
  $('btnNew').onclick = () => { B.sfx('tap'); const s = B.loadSave(); if (s && !s.dead) { UI.confirm('Começar outra vida?', B.adeus(s), 'Nova vida', 'Cancelar', '👶').then(ok => { if (ok) { B.clearSave(); B.G = null; S.create(); } }); } else S.create(); };
  $('btnContinue').onclick = () => {
    B.sfx('tap');
    const s = B.loadSave(); if (!s) return S.title();
    B.G = migrate(s); if (B.completa) B.completa(B.G);
    if (B.G.dead) { S.death(); return; }
    if (B.restoreQueue) B.restoreQueue(B.G); // popups que ficaram sem resposta voltam
    S.game();
  };
  B.continua = $('btnContinue').onclick; // js/cloud.js: a tela volta à vida que acabou de chegar
  $('btnQuick').onclick = () => { B.sfx('tap'); const go = () => { B.clearSave(); B.G = null; S.quick(); }; const s = B.loadSave(); if (s && !s.dead) UI.confirm('Começar outra vida?', B.adeus(s), 'Nascer', 'Cancelar', '👶').then(ok => ok && go()); else go(); };
  $('btnAch').onclick = () => { B.sfx('tap'); UI.open(S.viewAch); };
  $('btnCem').onclick = () => { B.sfx('tap'); UI.open(S.viewCem); };
  $('btnCfg').onclick = () => { B.sfx('tap'); UI.open(S.viewCfg); };
  $('createBack').onclick = () => { B.sfx('tap'); S.title(); };
  window.addEventListener('resize', () => UI.renderSides && UI.renderSides());
  // a vida guardada na conta pode chegar com a tela de criar já aberta: pergunta antes de trocar uma pela outra
  const nasce = S.startLife;
  S.startLife = function (opts) {
    const s = opts ? null : B.loadSave(); if (!s || s.dead || !s.me) return nasce.apply(this, arguments);
    UI.confirm('Começar outra vida?', B.adeus(s), 'Nascer', 'Cancelar', '👶').then(ok => { if (ok) { B.clearSave(); nasce(); } else S.title(); });
  };
  S.title();
  if (B.abriu) B.abriu();
  // novidades da versão 7 (uma vez; quem nunca viu a 6 vê só esta, que é a mais recente)
  if (!B.meta.v7) {
    B.meta.v7 = true; B.meta.v6 = true; B.meta.v71 = true; B.meta.v72 = true; B.meta.v74 = true; B.meta.v8 = true; B.meta.v81 = true; B.meta.v82 = true; B.meta.v83 = true; B.meta.v84 = true; B.meta.v9 = true; B.meta.v10 = true; B.meta.v11 = true; B.meta.v12 = true; B.meta.v13 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🎉', title: 'Bem-vindo ao BoboLife', html: '<div style="text-align:left;line-height:1.6">Uma vida inteira, um ano por vez.<br><br>🔴 Aperte <b>+1 ano</b> e veja o que acontece. Dá pra viver só disso.<br>🧭 Quer mandar na própria vida? <b>Carreira</b>, <b>Bens</b>, <b>Pessoas</b> e <b>Ações</b> ficam embaixo.<br>🔎 Não achou alguma coisa? A <b>busca</b> em Ações acha tudo.<br>🪦 E, quando acabar, continue como um dos seus filhos.</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v13 && B.meta.v9) {
    for (const k of ['v6', 'v71', 'v72', 'v74', 'v8', 'v81', 'v82', 'v83', 'v84', 'v10', 'v11', 'v12', 'v13']) B.meta[k] = true; B.saveMeta(); // quem vê esta não vê mais nenhuma antiga
    setTimeout(() => UI.modal({ icon: '📚', title: 'BoboLife 13: as suas vidas', html: '<div style="text-align:left;line-height:1.55">📚 <b>As suas vidas</b>: uma estante com todas as vidas que você já viveu e um álbum do que ainda falta viver<br>💭 <b>Sonhos</b>: toque na linha com a lua, no diário. Um deles volta a vida inteira<br>📱 <b>O Bobogram tem gente dentro</b>: a família, os amigos e uma tartaruga postam todo ano, e o que você comenta pode voltar<br>🌟 <b>A fama tem preço</b>: gente em volta, boatos e um fã que guarda a sua vida num caderno<br>🏢 <b>O seu prédio</b>: porteiro, síndico, vizinho com segredo e uma guerra que ninguém lembra como começou<br>💾 <b>Nada se perde</b>: o jogo pergunta antes de trocar uma vida por outra, guarda a que saiu e deixa você levar uma cópia</div>', choices: [{ t: 'Quero ver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v12 && B.meta.v9) {
    B.meta.v12 = true; B.meta.v11 = true; B.meta.v10 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🚪', title: 'BoboLife 12: o outro caminho', html: '<div style="text-align:left;line-height:1.55">🚪 <b>E se?</b> Quando a vida acaba, o jogo mostra a porta que você não abriu. Dá para ver o outro caminho, ou voltar e viver<br>📖 <b>A família tem memória</b>: uma gaveta para abrir, gente que pergunta de quem você é filho e um livro que se escreve sozinho. Tem coisa que só acontece na quinta geração<br>🏘️ <b>A sua rua</b>: vizinhos que envelhecem, brigam por um muro e deixam a loja para o filho que não queria. O que você fez nela aos 8 anos continua lá<br>💍 <b>A briga eterna</b>: todo casal tem uma, junto com manias que só existem ali. E escolhas que voltam décadas depois<br>🧳 <b>Morar fora</b>: 14 países com costume próprio, um vizinho que lembra de você e uma mala que ainda não terminou<br>📔 <b>Diário que se entende</b>: cada linha diz do que está falando. Toque na idade para guardar o ano e deixar só o melhor</div>', choices: [{ t: 'Quero ver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v11 && B.meta.v9) {
    B.meta.v11 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🧡', title: 'BoboLife 11: a vida inteira', html: '<div style="text-align:left;line-height:1.55">💬 <b>Conversar de verdade</b>: cada um responde do seu jeito e se lembra do que você disse. Inclusive daquilo<br>🪁 <b>Uma infância sua</b>: tem gude no quintal, e o que você escolhe aos 6 pode voltar aos 60<br>🍪 <b>A turma</b>: um lugar, um código e uma lata enterrada que só abre décadas depois<br>🗄️ <b>O emprego tem gente</b>: e uma gaveta que vai enchendo. No último dia, você esvazia<br>👵 <b>Velhice com assunto</b>: aprenda a nadar aos 72 e responda à pergunta do neto. Ele volta aos 30 com a resposta dele<br>📮 <b>Viajar</b>: da laje a Roma, com um cartão-postal da família na foto e o que deu errado no verso<br>🕹️ <b>Fliperama do Bairro</b>: seis máquinas e três letras em primeiro lugar que ninguém sabe de quem são<br>📱 <b>Passa o celular</b> (Vidas prontas): duas pessoas, duas vidas que se cruzam e uma caixa de segredos no fim<details style="margin:10px 0"><summary style="font-weight:800;padding:10px 0;cursor:pointer">Ver tudo que entrou</summary>🔁 <b>Cada vida, uma vida nova</b>: o jogo lembra o que você já viu e puxa o que falta. E, de vez em quando, alguém parece te conhecer de algum lugar<br>🏗️ <b>Dinheiro que vira lugar</b>: ficou rico demais? Reabra o cinema da praça ou faça um barco-hospital com o seu nome na placa<br>🧾 <b>No vermelho há anos?</b> Alguém aparece com um caderno e um bolo<br>🏆 <b>Título para contar aos netos</b>: Copa e Carnaval ficaram mais difíceis de ganhar<br>🔠 <b>Ajustes de cara nova</b>: letra maior, contraste alto, menos movimento, volumes separados e o som do lugar onde você mora</details></div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
  } else if (!B.meta.v10 && B.meta.v9) {
    B.meta.v10 = true; B.saveMeta();
    setTimeout(() => UI.modal({ icon: '🌟', title: 'BoboLife 10: a vida dos sonhos', html: '<div style="text-align:left;line-height:1.55">⚽ <b>Futebol</b>: escolha a posição, decida os lances da temporada, jogue a Copa e complete o álbum das suas próprias figurinhas<br>🎤 <b>Música</b>: monte a banda, componha sobre a sua vida e aperte ▶: a sua música toca de verdade<br>📓 <b>Várias carreiras de uma vez</b>: jogador, cantor, astro e político na mesma vida? O ano vira uma história só, e alguém anota num caderno tudo a que você faltou<br>🪟 <b>A janela da vida</b>: a casa, a cidade, a família e o tempo mudam no topo do diário, e no fim dá pra rever todas<br>🎞️ <b>O filme da sua vida</b>: no fim, apagam a luz e passam um minuto com quem fez parte. Fique até depois dos créditos<br>🎬 <b>Vidas prontas</b> (tela inicial): 26 começos diferentes, do berço no circo ao divórcio com papagaio, e uma vida que começa no velório e anda pra trás<br>🧭 <b>Mais fácil de achar</b>: menus mais curtos, família logo de cara e, de vez em quando, uma linha do diário que abre uma novidade<details style="margin:10px 0"><summary style="font-weight:800;padding:10px 0;cursor:pointer">Ver tudo que entrou</summary>🎭 <b>Escola de samba</b>: escolha o enredo, veja a escola passar na avenida e sofra na apuração. Um dia, o enredo pode ser você<br>🧰 <b>Um dia de serviço</b>: cada profissão tem os seus casos, e as pessoas que você atendeu voltam décadas depois pra contar no que deu<br>🛋️ <b>Sua casa por dentro</b>: decore, chame visita e veja a mesma sala em cada década da sua vida<br>🐕 <b>Ser caramelo</b> (tela inicial): uma vida inteira de vira-lata<br>🏅 <b>Atleta</b>: 12 modalidades, do clube do bairro ao pódio das Olimpíadas<br>🎬 <b>Cinema e novela</b>: faça testes, encare a crítica e encha a parede com os cartazes dos seus trabalhos<br>🗳️ <b>Política</b>: campanha com jingle e debate, noite da apuração e a cidade que você deixa pros netos<br>🏪 <b>Negócio da família</b>: fachada, equipe, freguês de sempre e uma placa “Desde” que passa de pai pra filho<br>🪞 <b>Espelho</b>: toque no seu avatar pra mudar cabelo, roupa e tatuagem. Corte errado só sai no ano que vem<br>🌳 <b>Árvore da família</b>, 🔎 <b>um mistério por vida</b> e 🌙 <b>encontros</b> que a família conta por cinquenta anos<br>🐔 <b>Sítio</b>: a jabuticabeira que você planta é o seu herdeiro que colhe<br>⚖️ <b>Tribunal e recomeço</b>: chame a sua mãe (ou o cachorro) pra depor<br>🚀 <b>O mundo muda com você</b>: cada vida tem o próprio futuro, com jornal e robô temperamental<br>🧪 <b>Laboratório</b>: junte um problema, um princípio e uma mania, e patenteie a sua invenção<br>✨ <b>Álbum de lendas</b>: 60 momentos raros pra colecionar de vida em vida</details>🔧 Correções: a sua vida salva na nuvem não some mais ao abrir o jogo, e a tela não trava quando um popup abre outro</div>', choices: [{ t: 'Bora viver!', cls: 'primary' }] }), 400);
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
