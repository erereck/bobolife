/* BoboLife — carreira especial: Agente secreto da ABOBRA (Agência Bobo de Inteligência). Estado em G.spy */
'use strict';
(function () {
const B = window.B;
const AG = B.sys.spy = {};
const UI = () => B.ui;
const esc = s => B.esc(s);

B.css(`.agx{border:2px dashed rgba(255,255,255,.35);border-radius:var(--r);padding:12px 14px;margin:16px 0;font-size:14px;text-align:left}
.agx b{font-family:var(--f-t);letter-spacing:.5px}.agx p{margin:6px 0 0;opacity:.9}`);

// ================= dados =================
const RANKS = [
  { n: ['Recruta', 'Recruta'], need: 0, pay: 12000 },
  { n: ['Agente de campo', 'Agente de campo'], need: 2, pay: 24000 },
  { n: ['Agente especial', 'Agente especial'], need: 5, pay: 40000 },
  { n: ['Agente duplo-zero', 'Agente duplo-zero'], need: 9, pay: 65000 },
  { n: ['Espião lendário', 'Espiã lendária'], need: 14, pay: 100000 },
  { n: ['Mestre das Sombras', 'Mestra das Sombras'], need: 20, pay: 150000 }
];
const REWARD = [0, 12000, 22000, 38000];
const CODES = ['Pombo Cinza', 'Capivara Noturna', 'Jabuti Veloz', 'Pastel de Vento', 'Tatu-Bola', 'Bem-te-vi', 'Mandioca Brava', 'Siri Cascudo', 'Quindim', 'Sabiá Laranja', 'Raposa de Guarulhos', 'Coxinha', 'Paçoquita', 'Urubu Elegante', 'Peixe-Boi', 'Gato de Telhado'];
const NOUNS = [['Coxinha', 'f'], ['Pamonha', 'f'], ['Brigadeiro', 'm'], ['Pão de Queijo', 'm'], ['Pastel', 'm'], ['Tapioca', 'f'], ['Quindim', 'm'], ['Paçoca', 'f'], ['Jabuticaba', 'f'], ['Chinelo', 'm'], ['Capivara', 'f'], ['Pudim', 'm'], ['Rapadura', 'f'], ['Mandioca', 'f'], ['Cuscuz', 'm'], ['Abacaxi', 'm'], ['Farofa', 'f'], ['Bolo de Rolo', 'm'], ['Caldo de Cana', 'm'], ['Sabiá', 'm']];
const ADJS = [['Dourado', 'Dourada'], ['Silencioso', 'Silenciosa'], ['Sombrio', 'Sombria'], ['Ninja', 'Ninja'], ['Atômico', 'Atômica'], ['Furtivo', 'Furtiva'], ['Invisível', 'Invisível'], ['Blindado', 'Blindada'], ['Proibido', 'Proibida'], ['Radioativo', 'Radioativa'], ['Criptografado', 'Criptografada'], ['Fantasma', 'Fantasma'], ['Explosivo', 'Explosiva'], ['Voador', 'Voadora'], ['Congelado', 'Congelada'], ['Turbo', 'Turbo'], ['Imperial', 'Imperial'], ['Furioso', 'Furiosa']];
const HENCH = ['Capanga Bigorna', 'Brutus "Geladeira"', 'Ninja de Aluguel', 'Guarda-costas Sansão', 'Lutador de Telecatch', 'Vovó Kung Fu', 'Segurança de Balada'];
const COVERS = [['Revendedor de potes de plástico', 'Revendedora de potes de plástico'], ['Coach quântico', 'Coach quântica'], ['Representante de consórcio', 'Representante de consórcio'], ['Degustador de pastel', 'Degustadora de pastel'], ['Influenciador de nicho (12 seguidores)', 'Influenciadora de nicho (12 seguidores)'], ['Vendedor de enciclopédia', 'Vendedora de enciclopédia']];
const CLOSE = ['mae', 'pai', 'namorado', 'noivo', 'conjuge', 'melhoramigo', 'amigo', 'irmao', 'filho', 'avo'];

// save: tipo de falha que o gadget salva (ou 'capture' = escapa da captura, 'heat' = suspeita sobe menos)
const GADGETS = {
  caneta: { icon: '🖊️', n: 'Caneta-laser', d: 'Só acende. Mas acende bonito.', save: null, test: 'Você apontou a caneta-laser para a parede. Uma bolinha vermelha. Impressionante (só que não).', fail: 'Sua caneta-laser acendeu sozinha no cinema e metade da sala achou que era o lanterninha.' },
  sapato: { icon: '👞', n: 'Sapato-telefone', d: 'Só faz ligação a cobrar. Às vezes salva da captura.', save: 'capture', saveTxt: 'Você tirou o sapato-telefone e ligou a cobrar para a base. Milagre: alguém aceitou! Um carro te buscou antes da polícia chegar.', test: 'Você ligou para a base pelo sapato. Caiu na caixa postal da ABOBRA: "Esta agência não existe. Deixe seu recado após o bipe."', fail: 'Seu sapato-telefone tocou no meio do velório da tia-avó. Você teve que atender com o pé.' },
  oculos: { icon: '🥽', n: 'Óculos de visão noturna', d: 'Óculos escuros com adesivo verde. Ajudam em infiltrações (na fé).', save: 'infil', saveTxt: 'Os óculos de visão noturna não funcionaram, mas você tropeçou para dentro da sala certa.', test: 'Você colocou os óculos de visão noturna e viu... tudo verde e escuro. Ou seja, normal.', fail: 'Você usou os óculos de visão noturna para dirigir e entrou na contramão de uma rotatória.' },
  relogio: { icon: '⌚', n: 'Relógio-gancho', d: 'Dispara um gancho de 30 cm. Ajuda em brigas.', save: 'fight', saveTxt: 'O relógio-gancho disparou e prendeu a calça do capanga, que caiu de cara no chão.', test: 'O gancho disparou e pegou o controle remoto do outro lado do sofá. Útil, afinal.', fail: 'O relógio-gancho disparou na fila do banco e fisgou a peruca de uma senhora.' },
  chiclete: { icon: '🍬', n: 'Chiclete-alicate', d: 'Sabor tutti-frutti, corta fios. Ajuda a desarmar bombas.', save: 'bomb', saveTxt: 'No desespero, você mascou o chiclete-alicate e cortou o fio com os dentes. Deu certo!', test: 'Você mascou o chiclete-alicate. Gosto de tutti-frutti com parafuso.', fail: 'Você mascou o chiclete-alicate por engano e ficou com a boca dormente o dia inteiro.' },
  pendrive: { icon: '💾', n: 'Pen drive hacker', d: 'Tem 2 GB e um adesivo de caveira. Ajuda a hackear.', save: 'hack', saveTxt: 'Você espetou o pen drive hacker e ele fez todo o trabalho sozinho (enquanto instalava um joguinho de paciência).', test: 'Você espetou o pen drive hacker no computador de casa. Ele encontrou 3 vírus e uma foto sua de 2009.', fail: 'Seu pen drive hacker instalou um joguinho de paciência no computador da sua mãe. Ela agora joga 9 horas por dia.' },
  bigode: { icon: '🥸', n: 'Bigode postiço', d: 'Disfarce supremo. A suspeita sobe mais devagar.', save: 'heat', test: 'Você colocou o bigode postiço. Sua própria mãe passou por você na rua e não te reconheceu. Dói um pouco.', fail: 'Seu bigode postiço caiu dentro da sopa num almoço de família. Sua avó comeu sem perceber.' },
  pastilha: { icon: '💊', n: 'Pastilha tradutora', d: 'Traduz tudo para o espanhol. Ajuda em conversas.', save: 'talk', saveTxt: 'A pastilha tradutora fez você responder tudo em espanhol impecável. Ninguém entendeu nada, mas todo mundo concordou.', test: 'Você tomou a pastilha tradutora e passou a tarde falando "¡Hola, amigos!" para o papagaio.', fail: 'A pastilha tradutora fez você pedir um pão na chapa em espanhol fluente na padaria do bairro.' },
  guarda: { icon: '☂️', n: 'Guarda-chuva-paraquedas', d: 'Testado só em garoa. Às vezes salva da captura.', save: 'capture', saveTxt: 'Você pulou do telhado com o guarda-chuva-paraquedas e flutuou até um caminhão de melancias. Fuga épica.', test: 'Você abriu o guarda-chuva-paraquedas na sala. Sete anos de azar e um lustre quebrado.', fail: 'Você abriu o guarda-chuva-paraquedas num dia de vento e foi parar no telhado do vizinho.' }
};

const TYPES = {
  hack: { icon: '💻', obj: ['invadir o servidor de um vilão de quinta categoria', 'copiar arquivos secretos num pen drive de 2 GB', 'descobrir a senha do Wi-Fi da embaixada', 'hackear a máquina de café que controla a base inimiga'],
    run: async d => { const n = 3 + d; const r = await B.mini.simon({ rounds: n, title: '💻 Invasão de sistema', sub: 'Repita a sequência para quebrar a criptografia.' }); return { win: r >= n - (B.skill('programacao') >= 50 ? 1 : 0), perfect: r >= n }; } },
  infil: { icon: '🕶️', obj: ['infiltrar-se num baile de máscaras', 'entrar no cofre de um cassino flutuante', 'pegar o microfilme escondido num bolo de noiva', 'atravessar o QG inimigo vestid@ de entregador'],
    run: async () => { const ok = await B.mini.maze({ title: '🕶️ Infiltração', sub: 'Chegue à saída 🚪 sem ser vist' + B.o() + ' pelos guardas 👮' }); return { win: !!ok, perfect: !!ok }; } },
  fight: { icon: '🥋', obj: ['recuperar a maleta das mãos de um capanga', 'neutralizar o guarda-costas do vilão', 'resgatar um pombo-correio sequestrado', 'impedir a fuga de um contrabandista de queijo'],
    run: async d => { const ok = await B.mini.fight({ name: B.pick(HENCH), power: 35 + d * 12 }); return { win: !!ok, perfect: !!ok }; } },
  bomb: { icon: '💣', obj: ['desarmar uma bomba de purpurina', 'desligar o raio congelante antes que ele congele o Carnaval', 'parar o relógio do dispositivo do fim do mundo (de novo)', 'desativar um míssil de confete'],
    run: async d => { const r = await B.mini.timing({ title: '💣 Desarmar o dispositivo', sub: 'Corte o fio na hora certa: pare no verde!', speed: 1 + d * 0.2, rounds: d }); return { win: r >= 1, perfect: r >= 2 }; } },
  talk: { icon: '🍸', obj: ['arrancar a senha do embaixador numa conversa', 'se passar por nativ@ num jantar de gala', 'convencer o vilão de que você só trabalha no bufê', 'negociar a devolução de uma capivara diplomática'],
    run: async (d, m) => {
      const lang = (B.COUNTRIES[m.ck] || {}).lang;
      let pool = B.QUIZ.filter(q => lang === 'en' ? q.cat === 'Inglês' : ['Cultura Geral', 'Geografia'].includes(q.cat));
      if (pool.length < 3) pool = null;
      const q = await B.mini.quiz({ n: 3, pool, title: '🍸 Conversa disfarçada', sub: 'Responda sem levantar suspeitas: acerte 2 de 3.', time: 15 });
      return { win: q.correct >= 2, perfect: q.correct >= 3 };
    } },
  chase: { icon: '🏎️', obj: ['seguir o carro do vilão pelas ruas sem ser notad@', 'fugir com a maleta numa perseguição de carro', 'alcançar um carrinho de pipoca carregado de microfilmes'],
    run: async d => {
      const r = typeof B.mini.race === 'function' ? await B.mini.race({ title: '🏎️ Perseguição', sub: 'Desvie dos obstáculos e não perca o alvo de vista!' }) : await B.mini.timing({ title: '🏎️ Perseguição', sub: 'Faça a curva na hora certa: pare no verde!', speed: 1 + d * 0.2 });
      return { win: r >= 1, perfect: r >= 2 };
    } }
};
// país com artigo: "no Japão", "do Japão", "em Portugal"...
const ART = { BR: 'o', PT: '', US: 'os', AR: 'a', JP: 'o', IT: 'a', FR: 'a', DE: 'a', ES: 'a', MX: 'o', GB: 'o', CA: 'o', AO: '', KR: 'a', AU: 'a' };
const prep = (ck, kind) => {
  const C = B.COUNTRIES[ck]; if (!C) return kind === 'em' ? 'no exterior' : 'do exterior';
  const map = kind === 'em' ? { o: 'no', a: 'na', os: 'nos', as: 'nas', '': 'em' } : { o: 'do', a: 'da', os: 'dos', as: 'das', '': 'de' };
  return `${map[ART[ck] ?? ''] || kind} ${C.name}`;
};
const ESCAPES = [
  () => 'Missão fracassada, mas você escapou por uma janela do banheiro.',
  () => `Missão fracassada. Você fugiu disfarçad${B.o()} de ${B.g('vendedor', 'vendedora')} de churros.`,
  () => 'Missão fracassada, mas você saiu de fininho pela cozinha, levando um pão de alho.',
  () => 'Missão fracassada. Você escapou pulando num ônibus de excursão da terceira idade.'
];

// ================= estado =================
const norm = s => {
  if (!s || typeof s !== 'object') return null;
  s.code = s.code || 'Pombo Cinza';
  s.rank = B.clamp(s.rank | 0, 0, RANKS.length - 1);
  s.missions = s.missions | 0; s.fails = s.fails | 0; s.nem = s.nem | 0; s.yrs = s.yrs | 0;
  s.heat = B.clamp(s.heat | 0);
  s.gadgets = Array.isArray(s.gadgets) ? s.gadgets.filter(g => GADGETS[g]) : [];
  s.told = Array.isArray(s.told) ? s.told : [];
  s.status = s.status || 'ativo';
  if (!s.offers || !Array.isArray(s.offers.list)) s.offers = { y: 0, list: [] };
  return s;
};
const S = () => (B.G && B.G.spy ? norm(B.G.spy) : null);
const away = G => !!(G.space && G.space.away);
const active = G => !!(G && G.spy && G.spy.status === 'ativo' && !G.prison && !away(G));
const has = g => { const s = S(); return !!s && s.gadgets.includes(g); };
const ag = () => B.g('agente secreto', 'agente secreta');
const rankName = r => { const s = S(); return B.g(...RANKS[r == null ? (s ? s.rank : 0) : r].n); };
const stars = d => '★'.repeat(d) + '☆'.repeat(3 - d);
const famous = G => !!(G && ((G.fame || 0) >= 60 || (B.astro && B.astro(G))));
const lim = () => (famous(B.G) ? 1 : S().rank >= 1 ? 2 : 1);
// piadas de missão não se repetem na mesma vida em menos de 5 anos
const pickJ = (list, key) => { const s = S(), G = B.G; s.jk = s.jk || {}; const ok = list.map((_, i) => i).filter(i => !(s.jk[key + i] && G.year - s.jk[key + i] < 5)); const i = ok.length ? B.pick(ok) : list.map((_, j) => j).sort((x, y) => (s.jk[key + x] || 0) - (s.jk[key + y] || 0))[0]; /* todas recentes: a mais antiga */ s.jk[key + i] = G.year; return list[i]; };
const heatGain = v => Math.round(v * (has('bigode') ? 0.65 : 1));
const cover = () => { const G = B.G, s = S(); if (G.job) return B.jobTitle(); if (B.inSchool()) return 'Estudante (fachada perfeita)'; return (s && s.cover) || B.g('Consultor autônomo', 'Consultora autônoma'); };
const closePeople = () => B.npcs(CLOSE).filter(p => p.age >= 6);
AG.state = S;
AG.active = active;

const quals = G => {
  const q = [];
  if (famous(G)) return q; // a ABOBRA não recruta quem sai na capa de revista
  if (G.me.int >= 72) q.push('int');
  if (G.me.hea >= 80 && (B.trait('atleta') || B.skill('luta') >= 30 || B.skill('natacao') >= 30 || (G.fit || 0) >= 4)) q.push('fit');
  if (Math.max(B.skill('ingles'), B.skill('espanhol'), B.skill('japones')) >= 40) q.push('lang');
  if (!G.record.length && G.karma >= 45) q.push('clean');
  return q;
};
const WHY = {
  int: '"Notamos que você faz palavras cruzadas a caneta. E acerta."',
  fit: '"Vimos você correr atrás do ônibus ontem. Alcançou. Impressionante."',
  lang: '"Você pede pastel em três idiomas. Isso é raro."',
  clean: '"Sua ficha é mais limpa que pano de prato de vó."'
};

AG.recruit = () => {
  const G = B.G;
  G.spy = norm({ code: B.pick(CODES), rank: 0, missions: 0, fails: 0, heat: 0, gadgets: ['caneta'], told: [], status: 'ativo', joined: G.year, nem: 0, yrs: 0 });
  B.setFlag('ag_agent');
  B.memory('Entrou para a ABOBRA (isso nunca aconteceu)', '🕶️');
  return G.spy;
};

// promoção por missões cumpridas: devolve texto extra
const promo = () => {
  const s = S(); let t = '';
  while (s.rank < RANKS.length - 1 && s.missions >= RANKS[s.rank + 1].need) {
    s.rank++;
    t = ` 🎖️ PROMOÇÃO: você agora é ${rankName()}! (A cerimônia foi num porão, com um bolo sem nome.)`;
    B.memory('Promovid' + B.o() + ' a ' + rankName() + ' (em segredo)', '🎖️');
  }
  return t;
};
const newGadget = () => {
  const s = S(); const left = Object.keys(GADGETS).filter(k => !s.gadgets.includes(k));
  if (!left.length) return null;
  const g = B.pick(left); s.gadgets.push(g); return g;
};

// ================= missões =================
const genOffer = () => {
  const G = B.G, s = S();
  const keys = Object.keys(B.COUNTRIES).filter(k => k !== G.country);
  const ck = B.pick(keys.length ? keys : Object.keys(B.COUNTRIES));
  const C = B.COUNTRIES[ck];
  const type = B.pick(Object.keys(TYPES));
  const d = B.clamp(B.rand(1, 1 + Math.ceil(s.rank / 2)), 1, 3);
  const nn = B.pick(NOUNS), adj = B.pick(ADJS);
  return { id: B.uid(), name: nn[0] + ' ' + (nn[1] === 'f' ? adj[1] : adj[0]), type, d, ck, city: B.pick(C.cities), obj: B.pick(TYPES[type].obj).replace(/@/g, B.o()) };
};
const offers = () => {
  const s = S(), G = B.G;
  if (s.offers.y !== G.year) s.offers = { y: G.year, list: [genOffer(), genOffer(), genOffer()] };
  return s.offers.list;
};
const WIN = [
  (m, C) => `Operação ${m.name}: sucesso! Você conseguiu ${m.obj} em ${m.city} e ainda voltou com um ímã de geladeira ${prep(m.ck, 'de')}.`,
  (m, C) => `Operação ${m.name} concluída. Em ${m.city}, ninguém percebeu nada, a não ser um garçom que achou você "muito simpátic${B.o()}".`,
  (m, C) => `Missão cumprida em ${m.city} ${C.flag}! A Diretora Coruja mandou um "ok" no rádio. Vindo dela, é praticamente um abraço.`
];
const FAIL = [
  m => `Operação ${m.name} fracassou: você espirrou no momento mais silencioso da história de ${m.city}.`,
  m => `Operação ${m.name} deu ruim. Seu disfarce de turista não convenceu ninguém: meia com chinelo, pochete, mapa aberto... e o crachá da ABOBRA pendurado no pescoço.`,
  m => `A Operação ${m.name} foi um fiasco. Em ${m.city}, o alvo te reconheceu de um vídeo de dança que sua tia postou.`
];

AG.run = async id => {
  const G = B.G, s = S();
  if (!s || !active(G)) return null;
  const m = s.offers.list.find(x => x.id === id); if (!m) return null;
  if (s.ice === G.year) return { t: 'Você está "na geladeira" este ano. A ABOBRA não te passa nem missão de comprar pão.', icon: '🧊' };
  if (B.used('ag_mission') >= lim()) return { t: famous(G) ? 'Com sua vida pública, a ABOBRA só te libera uma missão por ano. Óculos escuros não escondem tanta fama.' : 'Chega de missões este ano. Até espião precisa dormir.', icon: '🏖️' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (G.me.hea < 25) return { t: 'Você está sem condições físicas. A ABOBRA mandou você tomar uma canja e ficar em casa.', icon: '🍲' };
  const C = B.COUNTRIES[m.ck] || B.COUNTRIES.BR, T = TYPES[m.type];
  const go = await UI().confirm('Operação ' + m.name, `Destino: ${C.flag} ${m.city}, ${C.name}.\nObjetivo: ${m.obj}.\nDificuldade: ${stars(m.d)}\n\nEsta mensagem vai se autodestruir em 5 segundos. (Mentira, é só um papel.)`, 'Aceitar missão', 'Agora não', T.icon);
  if (!go || B.bigFull() || !B.limit('ag_mission', lim())) return null;
  B.bigUse();
  s.offers.list = s.offers.list.filter(x => x !== m);
  s.last = G.year;
  const r = await T.run(m.d, m);
  if (B.G !== G || G.dead) return null;
  let win = !!(r && r.win), perfect = !!(r && r.perfect), saved = '';
  if (!win) {
    const g = s.gadgets.find(k => GADGETS[k].save === m.type);
    if (g && B.chance(0.4)) { win = true; perfect = false; saved = GADGETS[g].saveTxt + ' '; }
  }
  if (win) {
    s.missions++;
    let pay = B.price(Math.round(REWARD[m.d] * (1 + s.rank * 0.2) * B.randf(0.85, 1.15)));
    if (saved) pay = Math.round(pay * 0.6);
    B.money(pay);
    s.heat = B.clamp(s.heat + (perfect ? 0 : heatGain(B.rand(2, 6))));
    B.stat('hap', B.rand(3, 7));
    let t = saved + pickJ(WIN, 'w')(m, C) + ` Pagamento em envelope pardo: ${B.fmt(pay)}.`;
    if (B.chance(perfect ? 0.45 : 0.25)) { const g = newGadget(); if (g) t += ` Gadget novo: ${GADGETS[g].icon} ${GADGETS[g].n}. ${GADGETS[g].d}`; }
    if (s.missions === 1) B.memory('Primeira missão secreta (não pode contar)', '🕶️');
    t += promo();
    return { t, icon: T.icon, c: 'good', keep: true };
  }
  s.fails++;
  s.heat = B.clamp(s.heat + heatGain(10 + m.d * 5));
  B.stat('hap', -B.rand(3, 8));
  const pCap = Math.min(0.35, 0.03 + m.d * 0.03 + s.heat / 400);
  if (B.chance(pCap)) {
    const g = s.gadgets.find(k => GADGETS[k].save === 'capture');
    if (g && B.chance(0.4)) return { t: `${pickJ(FAIL, 'f')(m)} A polícia local quase te pegou. ${GADGETS[g].saveTxt}`, icon: GADGETS[g].icon, c: 'bad', keep: true };
    const yrs = B.rand(2, 3) + m.d - 1;
    AG.capture(yrs, m.ck, m.city);
    return { t: `${pickJ(FAIL, 'f')(m)} Você foi capturad${B.o()} em ${m.city} e condenad${B.o()} a ${B.anos(yrs)} numa prisão ${prep(m.ck, 'de')} ${C.flag}. A ABOBRA declarou oficialmente que nunca ouviu falar de você.`, icon: '⛓️', c: 'bad big' };
  }
  if (s.heat >= 85 && s.fails >= 3 && B.chance(0.45)) {
    AG.fire();
    return { t: `${pickJ(FAIL, 'f')(m)} Foi a gota d'água: a ABOBRA te desligou. Você recebeu um envelope com um "obrigado" e uma bala de hortelã.`, icon: '📁', c: 'bad big' };
  }
  return { t: `${pickJ(FAIL, 'f')(m)} ${pickJ(ESCAPES, 'e')()}`, icon: '💨', c: 'bad', keep: true };
};

// ================= prisão no exterior =================
AG.capture = (yrs, ck, city) => {
  const G = B.G, s = S(), C = B.COUNTRIES[ck] || B.COUNTRIES.US;
  const hadJob = !!G.job;
  if (G.job) B.sys.career.quit(true);
  G.prison = { left: yrs, total: yrs, crime: 'espionagem (a ABOBRA nega tudo)', respect: B.rand(15, 35), name: `Prisão de segurança máxima ${C.flag} (${city || B.pick(C.cities)})`, served: 0, gang: null, ag: ck };
  s.status = 'preso'; s.cap = { ck, y: G.year, job: hadJob };
  if (B.sys.special && B.sys.special.endFor) B.sys.special.endFor(G);
  B.stat('hap', -15);
  B.incFlag('ag_captured');
  B.memory(`Capturad${B.o()} numa missão ${prep(ck, 'em')}`, '⛓️');
  if (B.ui && B.ui.close) setTimeout(() => B.ui.close(), 50);
};
const release = (G, silent) => {
  const s = G.spy; if (!s || s.status !== 'preso' || G.prison) return '';
  norm(s);
  const ck = s.cap ? s.cap.ck : null, C = ck ? B.COUNTRIES[ck] : null, lost = s.cap && s.cap.job;
  s.status = 'ativo'; s.cap = null; s.heat = Math.max(s.heat, 35);
  let extra = '';
  if (G.flags.wanted) { G.flags.wanted = false; extra = ' Como a fuga foi lá fora, a polícia daqui nem ficou sabendo.'; }
  const t = `De volta para casa depois da prisão${C ? ' ' + prep(ck, 'em') + ' ' + C.flag : ''}! A ABOBRA te buscou no aeroporto com um bolo e um termo de confidencialidade de 80 páginas.${lost ? ' Sua fachada (o emprego) não sobreviveu à ausência.' : ''}${extra}`;
  if (!silent) B.log(t, 'good');
  return t;
};
const freeNow = (G, memo) => { G.prison = null; release(G, true); B.stat('hap', 15); B.memory(memo, '🔓'); };
AG.signal = () => {
  const G = B.G, s = S();
  if (!s || !G.prison || !G.prison.ag) return null;
  if (!B.limit('ag_signal', 1)) return { t: 'Você já mandou sinal este ano. A antena feita de colher já está torta.', icon: '📡' };
  if (B.chance(0.15 + s.rank * 0.05 + (G.prison.served >= 2 ? 0.1 : 0))) {
    freeNow(G, 'Resgatad' + B.o() + ' pela ABOBRA');
    return { t: 'Às 3 da manhã, um helicóptero pintado de "Pamonharia do Zé" pousou no pátio. Uma escada de corda caiu na sua frente. A ABOBRA veio te buscar! Oficialmente, foi só um voo panorâmico.', icon: '🚁', c: 'good big', confetti: true };
  }
  return { t: B.pick(['Você piscou a lanterna em código Morse a noite toda. Do outro lado, alguém respondeu: "VAI DORMIR".', 'Você mandou sinal com um espelhinho. Só conseguiu cegar o guarda da torre por dois segundos.', 'Seu bilhete escondido no pão voltou com a resposta: "Quem?"']), icon: '📡' };
};

// ================= aposentadoria, demissão, sigilo =================
AG.canRetire = () => { const s = S(); return s.missions >= 6 || s.rank >= 3 || B.age() >= 45; };
AG.retire = auto => {
  const G = B.G, s = S();
  s.status = 'aposentado'; s.retY = G.year;
  const medal = s.missions >= 6 || s.rank >= 3;
  s.pension = Math.round(RANKS[s.rank].pay * 0.4);
  B.setFlag('ag_retired');
  if (medal) { s.medal = true; B.setFlag('ag_medal'); B.memory('Recebeu uma medalha secreta que ninguém pode ver', '🎖️'); }
  else B.memory('Saiu da ABOBRA (oficialmente, nunca entrou)', '🕶️');
  const t = medal
    ? `Você se aposentou da ABOBRA${auto ? ' (a idade chega até para espiões)' : ''}! Numa cerimônia num porão sem janelas, a Diretora Coruja te entregou a Medalha da Ordem do Silêncio... numa caixa lacrada que você não pode abrir, mostrar nem comentar. Pensão secreta: ${B.fmt(B.price(s.pension))}/ano, depositada como "reembolso de consórcio".`
    : `Você deixou a ABOBRA. Sem medalha (faltaram missões), mas com uma pensãozinha secreta de ${B.fmt(B.price(s.pension))}/ano e um termo de confidencialidade vitalício.`;
  return { t, icon: medal ? '🎖️' : '🕶️', c: 'good big', confetti: medal };
};
AG.fire = () => { const s = S(); s.status = 'demitido'; B.stat('hap', -10); B.incFlag('ag_fired'); B.memory('Demitid' + B.o() + ' da ABOBRA (que não existe)', '📁'); };

AG.tell = p => {
  const G = B.G, s = S();
  if (!s || !active(G) || !p || !p.alive) return null;
  if (!B.limit('ag_tell', 1)) return { t: 'Você já contou o segredo para alguém este ano. Segure a língua!', icon: '🤐' };
  if (!s.told.includes(p.id)) s.told.push(p.id);
  const n = B.first(p), r = p.rel;
  let t, c = '', h = 0;
  if (r === 'mae' || r === 'avo') {
    if (B.chance(0.5)) { h = 15; B.bond(p, 4); t = `${n} disse "que orgulho!" e, cinco minutos depois, mandou no grupo da família: "${r === 'avo' ? B.g('Meu neto', 'Minha neta') : B.g('Meu filho', 'Minha filha')} agora é ${ag()}, mas é segredo 🤫". O grupo tem 87 pessoas.`; }
    else { B.bond(p, 6); t = `${n} ouviu tudo, fez um café e disse: "Tá bom, mas e o concurso público?". Pelo menos o segredo está seguro.`; }
  } else if (r === 'pai') {
    h = 5; B.bond(p, 5); t = `${n} disse que também foi espião em 1987 e mostrou orgulhoso a carteirinha... da locadora de vídeo. Vocês se abraçaram.`;
  } else if (['namorado', 'noivo', 'conjuge'].includes(r)) {
    if (p.bond >= 60 && B.chance(0.6)) { h = 5; B.bond(p, 8); c = 'good'; t = `${n} achou o máximo e agora exige que você use terno e óculos escuros em todo jantar. Já pediu até um codinome.`; }
    else { B.bond(p, -10); c = 'bad'; t = `${n} cruzou os braços: "Espi${B.g('ão', 'ã')}? Sei. Então era por isso que você viajava tanto 'a trabalho'?" Vocês dormiram de costas um para o outro.`; }
  } else if (r === 'filho') {
    h = 10; B.bond(p, 6); t = `${n} contou na escola, na roda de "o que meus pais fazem". A professora mandou um bilhete: "favor não incentivar fantasias".`;
  } else if (r === 'irmao') {
    h = 8; B.money(-B.price(600)); t = `${n} agora te chantageia: uma pizza por mês ou conta tudo para a mãe. Você já pagou a primeira.`;
  } else {
    h = 20; B.bond(p, 3); t = `${n} jurou segredo e contou para todo mundo no churrasco de domingo. Agora o tio do pavê te chama de "agente zero-zero-pavê".`;
  }
  s.heat = B.clamp(s.heat + heatGain(h));
  if (s.told.length >= 5 && B.chance(0.5)) { AG.fire(); return { t: t + ` A ABOBRA ficou sabendo e te desligou: "${B.g('pior espião da história, mas o mais sincero', 'pior espiã da história, mas a mais sincera')}".`, icon: '📁', c: 'bad big' }; }
  if (B.chance(0.25)) { s.told = s.told.filter(x => x !== p.id); t += ` Dias depois, um agente apareceu com um "apagador de memória" (era um flash de celular). ${n} esqueceu tudo, inclusive onde deixou os óculos.`; }
  else if (s.told.length >= 3 && B.chance(0.5)) { s.heat = B.clamp(s.heat + 10); t += ' A Diretora Coruja ligou: "Agente, você contou para QUANTAS pessoas?"'; }
  return { t, icon: '🤫', c, keep: true };
};

AG.train = () => {
  const s = S(); if (!s) return null;
  if (!B.limit('ag_train', 1)) return { t: 'Você já treinou este ano. O instrutor pediu um tempo.', icon: '🥋' };
  s.heat = Math.max(0, s.heat - 3);
  const t = B.pick([
    () => { B.skill('luta', B.rand(4, 8)); B.stat('hea', 2); return 'Aula de defesa pessoal com um instrutor que só se comunica por grunhidos. Você aprendeu a desarmar alguém com um guarda-chuva.'; },
    () => { const k = B.pick(['ingles', 'espanhol', 'japones']); B.skill(k, B.rand(4, 8)); return `Curso intensivo de ${B.SKILLS[k].name.toLowerCase()} para espiões: você aprendeu a dizer "eu não sou espi${B.g('ão', 'ã')}" sem sotaque.`; },
    () => { B.stat('int', B.rand(2, 4)); return 'Treino de memória: você decorou 40 placas de carro e o cardápio inteiro da pastelaria.'; },
    () => { B.stat('hea', B.rand(3, 5)); B.skill('natacao', 3); return 'Circuito de obstáculos na base secreta, incluindo atravessar uma piscina de gelatina. Ninguém explicou o porquê.'; }
  ])();
  return { t, icon: '🏋️', c: 'good' };
};
AG.lay = () => {
  const G = B.G, s = S(); if (!s) return null;
  if (B.used('ag_mission') > 0) return { t: 'Você já fez missão este ano. Agora é tarde para fingir que é uma pessoa normal.', icon: '🙃' };
  if (!B.limit('ag_moita', 1)) return null;
  G.yr.acts.ag_mission = 99;
  const d = B.rand(15, 25); s.heat = Math.max(0, s.heat - d); B.stat('hap', 2);
  return { t: `Você passou o ano na moita: churrasco no domingo, novela às nove, zero viagens suspeitas. A suspeita caiu ${d} pontos. A vizinha até achou você "sem graça".`, icon: '🌿', keep: true };
};
AG.rename = async () => {
  const s = S(); if (!s) return null;
  const n = await UI().ask('Novo codinome', 'Escolha um codinome à altura (ou não).', s.code, { icon: '🕶️', max: 22 });
  if (!n) return null;
  s.code = String(n).replace(/[<>]/g, '').slice(0, 22) || s.code;
  return { t: `Seu novo codinome é "${s.code}". A ABOBRA anotou a lápis.`, icon: '🕶️', keep: true };
};
AG.newCover = async () => {
  const s = S(); if (!s) return null;
  const opts = B.shuffle(COVERS).slice(0, 3).map(c => B.g(c[0], c[1]));
  const i = await UI().modal({ icon: '🎭', title: 'Nova fachada', text: 'Sem emprego, você precisa de uma história. O que vai dizer que faz da vida?', choices: opts.map(t => ({ t })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i < 0 || i >= opts.length) return null;
  s.cover = opts[i];
  return { t: `Para todos os efeitos, agora você é ${s.cover.toLowerCase()}. Ninguém vai fazer perguntas (ninguém quer comprar nada).`, icon: '🎭', keep: true };
};

// ================= telas =================
AG.viewGadgets = () => {
  const s = S();
  return { title: 'Gadgets', items: [{ note: 'Equipamento oficial da ABOBRA. Garantia de 7 dias (vencida).' }, ...(s && s.gadgets.length ? s.gadgets.map(k => ({ icon: GADGETS[k].icon, t: GADGETS[k].n, s: GADGETS[k].d, fn: () => UI().act(() => ({ t: GADGETS[k].test, icon: GADGETS[k].icon })) })) : [{ empty: 'Nenhum gadget. Nem a caneta.' }])] };
};
AG.viewTell = () => {
  const ps = closePeople();
  return { title: 'Contar o segredo', items: [{ note: 'Regra nº 1 da ABOBRA: não contar para ninguém. Regra nº 2: ver a regra nº 1.' }, ...(ps.length ? ps.map(p => ({ av: p, t: B.name(p), s: B.relName(p), fn: () => UI().act(() => AG.tell(p)) })) : [{ empty: 'Ninguém próximo para contar. Segredo garantido!' }])] };
};
AG.view = () => {
  const G = B.G, s = S();
  if (!s) return { title: 'Missões', items: [{ empty: 'Que missões? Do que você está falando?' }] };
  const top = `<div class="prof"><div class="pa" style="font-size:50px">🕶️</div><div><h4>Agente "${esc(s.code)}"</h4><p>${esc(rankName())} · ${s.missions} missões cumpridas</p><p>Fachada: ${esc(cover())}</p></div></div>`;
  const items = [];
  if (s.status === 'ativo') {
    const used = B.used('ag_mission'), left = Math.max(0, lim() - used);
    items.push({ h: 'Missões do ano', r: `${left}/${lim()}` });
    if (s.ice === G.year) items.push({ note: '🧊 Você está "na geladeira" este ano: suspeita alta demais.' });
    else if (!left) items.push({ empty: used > lim() ? 'Ano de moita. Nada de missões.' : 'Missões do ano encerradas. Volte no ano que vem.' });
    else offers().forEach(m => { const C = B.COUNTRIES[m.ck] || B.COUNTRIES.BR; items.push({ icon: TYPES[m.type].icon, t: 'Operação ' + m.name, s: `${C.flag} ${m.city} · ${m.obj}`, r: stars(m.d), fn: () => UI().act(() => AG.run(m.id)) }); });
    items.push({ h: 'Agente' });
    items.push({ icon: '🌡️', t: 'Nível de suspeita', s: s.heat >= 70 ? 'Tem gente de olho em você' : s.heat >= 40 ? 'Os vizinhos comentam' : B.g('Discreto', 'Discreta') + ' como um ninja', meter: { v: s.heat, c: s.heat >= 70 ? '#ff5a4e' : s.heat >= 40 ? '#ff9f1c' : '#2ec27e' }, r: s.heat + '%' });
    items.push({ icon: '💼', t: 'Ajuda de custo', s: 'Envelope pardo anual da ABOBRA', r: B.fmt(B.price(RANKS[s.rank].pay)) });
    items.push({ icon: '🏋️', t: 'Treinar na base secreta', s: 'Luta, idiomas, memória', fn: () => UI().act(AG.train) });
    items.push({ icon: '🌿', t: 'Ficar na moita este ano', s: 'Sem missões, suspeita cai bastante', fn: () => UI().act(AG.lay) });
    items.push({ icon: '🧰', t: 'Gadgets', s: `${s.gadgets.length} no armário`, go: true, fn: () => UI().push(AG.viewGadgets) });
    if (!G.job && !B.inSchool()) items.push({ icon: '🎭', t: 'Inventar uma fachada', s: 'Para quando perguntarem o que você faz', fn: () => UI().act(AG.newCover) });
    items.push({ icon: '✏️', t: 'Trocar codinome', fn: () => UI().act(AG.rename) });
    items.push({ h: 'Sigilo' });
    items.push({ icon: '🤫', t: 'Contar o segredo para alguém', s: 'O que pode dar errado?', go: true, fn: () => UI().push(AG.viewTell) });
    items.push(AG.canRetire()
      ? { icon: '🎖️', t: 'Aposentar-se da ABOBRA', s: s.missions >= 6 || s.rank >= 3 ? 'Com medalha secreta' : 'Sem medalha (poucas missões)', fn: () => UI().act(async () => { if (!await UI().confirm('Aposentar-se?', 'Pendurar o sobretudo e viver só da fachada?', 'Aposentar', 'Ainda não', '🎖️')) return null; return AG.retire(false); }) }
      : { icon: '🚪', t: 'Pedir para sair', s: 'Sem medalha nem pensão', fn: () => UI().act(async () => { if (!await UI().confirm('Sair da ABOBRA?', 'Você não terá medalha nem pensão. E vai ter que fingir que nada disso existiu.', 'Sair', 'Ficar', '🚪')) return null; s.status = 'ex'; B.memory('Saiu da ABOBRA (que não existe)', '🕶️'); return { t: 'Você devolveu a caneta-laser e assinou 14 termos de sigilo. Para todos os efeitos, você passou esses anos "vendendo consórcio".', icon: '🚪', keep: true }; }) });
  } else if (s.status === 'aposentado') {
    items.push({ note: `Aposentad${B.o()} desde ${s.retY || G.year}. Pensão secreta: ${esc(B.fmt(B.price(s.pension || 0)))}/ano.` });
    if (s.medal) items.push({ icon: '🎖️', t: 'Medalha da Ordem do Silêncio', s: 'Numa caixa lacrada. Ninguém pode ver.', fn: () => UI().act(() => ({ t: B.pick(['Você olhou para a caixa lacrada por meia hora. Ela olhou de volta.', 'Você mostrou a caixa para a vizinha. "É um peso de porta?", ela perguntou. "É", você respondeu, com o coração apertado.', 'Você sacudiu a caixa. Fez um barulhinho de medalha. Já é alguma coisa.']), icon: '🎖️' })) });
    items.push({ icon: '🧰', t: 'Gadgets antigos', s: `${s.gadgets.length} guardados no fundo do armário`, go: true, fn: () => UI().push(AG.viewGadgets) });
  } else {
    items.push({ note: s.status === 'demitido' ? 'Você foi desligad' + B.o() + ' da ABOBRA. Oficialmente, nunca trabalhou lá.' : 'Você saiu da ABOBRA. Oficialmente, nunca trabalhou lá.' });
  }
  items.push({ h: 'Ficha (confidencial)' });
  items.push({ icon: '📁', t: `${s.missions} missões · ${s.fails} fiascos`, s: s.nem ? `Dr. Pamonha: ${s.nem} encontro(s)` : 'Nenhum nêmesis (ainda)' });
  return { title: 'Missões', top, items };
};

B.addMenu('career', { id: 'ag_missoes', order: 60, min: 16, cond: G => !!G.spy && !away(G), item: G => {
  const s = S(); if (!s) return null;
  const sub = s.status === 'ativo' ? `Agente "${s.code}" · ${rankName()} (shhh!)` : s.status === 'aposentado' ? `Agente aposentad${B.o()}${s.medal ? ' · 🎖️' : ''}` : 'Ex-agente (nada a declarar)';
  return [{ h: 'Assuntos confidenciais' }, { icon: '🕶️', t: 'Missões', s: sub, go: true, fn: () => UI().push(AG.view) }];
} });
B.addMenu('career', { id: 'ag_sinal', order: 60, prison: 'only', cond: G => !!(G.spy && G.prison && G.prison.ag), item: () => ({ icon: '📡', t: 'Mandar sinal para a ABOBRA', s: 'Pedir resgate (1x por ano)', fn: () => UI().act(AG.signal) }) });
B.addMenu('person', { id: 'ag_contar', order: 80, cond: (G, p) => active(G) && !!p && p.alive && CLOSE.includes(p.rel) && p.age >= 6, item: (G, p) => ({ icon: '🤫', t: 'Contar que você é ' + ag(), s: 'O que pode dar errado?', fn: () => UI().act(() => AG.tell(p)) }) });

// ================= ciclo anual =================
B.on('year', G => {
  const s = G.spy; if (!s) return;
  norm(s);
  release(G);
  if (s.status === 'preso' || G.prison || away(G)) return;
  if (s.status === 'ativo') {
    s.yrs++;
    B.money(B.price(RANKS[s.rank].pay));
    s.heat = Math.max(0, s.heat - B.rand(6, 12) - (has('bigode') ? 3 : 0) - (s.informant ? 3 : 0));
    if (s.heat >= 88 && B.chance(0.35)) { s.ice = G.year; B.log('🧊 A ABOBRA te colocou "na geladeira" este ano: tem gente demais de olho em você.', 'bad'); }
    if (G.me.age >= 65) { const r = AG.retire(true); B.log(r.t, 'good big'); }
  } else if (s.status === 'aposentado' && s.pension) B.money(B.price(s.pension));
}, 56);
B.on('afterYear', G => { if (G.spy) release(G); }, 60);

// ================= eventos =================
const S2 = G => norm(G.spy);
B.ev({ id: 'ag_recruta', min: 18, max: 35, p: 0.025, cond: G => !G.spy && !G.prison && !away(G) && !G.flags.ag_declined && quals(G).length > 0,
  setup: G => { const q = quals(G); return B.chance(0.25 + q.length * 0.18) ? { why: WHY[B.pick(q)] } : null; },
  icon: '🕴️', dx: 'O convite para ser espião', title: 'Um homem de terno',
  text: (G, c) => `${B.rico(G) ? 'Você esperava seu motorista na calçada (ele nunca chega na hora)' : 'Você esperava no ponto de ônibus pelo 702, que nunca vem,'} quando um homem de terno preto, óculos escuros e crachá escrito "NÃO SOU ESPIÃO" sentou ao seu lado. Sem olhar para você, sussurrou: "Belo dia para observar pombos, não acha?" ${c.why}\n\nEle deslizou um cartão pelo banco: ABOBRA — Agência Bobo de Inteligência.`,
  choices: [
    { t: 'Responder: "Os pombos voam ao meio-dia"', sub: 'Aceitar o recrutamento', fx: () => { const s = AG.recruit(); return { t: `Ele sorriu pela primeira vez em 20 anos. "Bem-vind${B.o()} à ABOBRA. Seu codinome é ${s.code}." Você ganhou uma caneta-laser e uma ordem: nunca, jamais, contar para ninguém. Sua vida normal agora é só fachada. (Missões em Carreira.)`, c: 'good' }; } },
    { t: 'Perguntar se tem vale-refeição', sub: 'Aceitar, mas com critério', fx: () => { const s = AG.recruit(); return { t: `"Tem. Vale-coxinha", ele suspirou, já arrependido. Você agora é ${ag()}, codinome ${s.code}. (Missões em Carreira.)`, c: 'good' }; } },
    { t: 'Dizer que não fala com estranhos', fx: () => { B.setFlag('ag_declined'); return 'Ele assentiu, satisfeito: "Ótimo instinto." E sumiu atrás de um poste fino demais para esconder alguém.'; } },
    { t: () => B.rico() ? 'Entrar no carro correndo' : 'Pegar o ônibus correndo', fx: () => { B.setFlag('ag_declined'); return B.rico() ? 'Seu motorista apareceu (milagre!) e você entrou correndo. Pelo vidro fumê, viu o homem de terno anotando algo num caderninho.' : 'Você pulou no 702 (milagre!). Pela janela, viu o homem de terno anotando algo num caderninho.'; } }
  ] });

B.ev({ id: 'ag_segunda_chance', min: 20, max: 40, p: 0.04, cond: G => !G.spy && !G.prison && !away(G) && !famous(G) && !!G.flags.ag_declined, icon: '🕴️', dx: 'O convite de espionagem voltou', title: 'O homem de terno voltou',
  text: 'O mesmo homem de terno apareceu na fila da lotérica, agora com um bigode visivelmente falso. "Lembra de mim? Não lembra. Ótimo. A proposta continua de pé. A ABOBRA anda precisando de gente."',
  choices: [
    { t: 'Aceitar desta vez', fx: () => { const s = AG.recruit(); return { t: `"Sabia que você ia voltar", ele disse, tirando o bigode. Codinome: ${s.code}. Bem-vind${B.o()} à ABOBRA. (Missões em Carreira.)`, c: 'good' }; } },
    { t: 'Recusar de novo', fx: () => 'Ele suspirou, pagou um jogo da Mega-Bobo e foi embora. Dizem que acertou a quadra.' }
  ] });

B.ev({ id: 'ag_duplo', min: 18, max: 70, p: 0.06, cond: G => active(G) && G.spy.rank >= 1 && !G.spy.double, icon: '🎭', dx: 'A proposta de agente duplo', title: 'Proposta suspeita',
  text: 'Num café de esquina, um sujeito de sobretudo e sotaque duvidoso sentou na sua mesa. "Sou Vladimiro, da BOBOINT. Pagamos o dobro para você nos contar os segredos da ABOBRA." Ele empurrou um envelope gordo.',
  choices: [
    { t: 'Aceitar o envelope', sub: 'Virar agente duplo', fx: G => { const s = S2(G); const v = B.price(60000); B.money(v); s.double = true; s.heat = B.clamp(s.heat + 10); B.stat('karma', -6); return { t: `Você embolsou ${B.fmt(v)} e agora trabalha para os dois lados. Seu novo hobby: suar frio.`, c: 'bad' }; } },
    { t: 'Recusar e denunciar à ABOBRA', fx: G => { const s = S2(G); s.missions++; B.stat('karma', 3); return { t: 'Você denunciou o Vladimiro. A ABOBRA contou isso como uma missão cumprida!' + promo(), c: 'good' }; } },
    { t: 'Fingir que aceita (agente triplo!)', sub: 'Exige inteligência', fx: G => { const s = S2(G); if (B.chance(G.me.int / 120)) { const v = B.price(40000); B.money(v); s.missions++; return { t: `Você passou informações falsas para a BOBOINT por meses (a receita do miojo, basicamente) e ainda ficou com ${B.fmt(v)}. Genial!` + promo(), c: 'good' }; } s.double = true; s.heat = B.clamp(s.heat + 25); return { t: 'Você se enrolou tanto que já nem sabe para quem trabalha. Nem eles.', c: 'bad' }; } }
  ] });

B.ev({ id: 'ag_duplo_revelado', min: 18, max: 80, p: 0.2, cond: G => active(G) && !!G.spy.double, icon: '🕵️', dx: 'O agente duplo descoberto', title: 'A casa caiu',
  text: 'A Diretora Coruja te chamou na sala dela. Em cima da mesa, uma foto sua recebendo um envelope do Vladimiro. "Explique-se, agente."',
  choices: [
    { t: 'Confessar tudo', fx: G => { const s = S2(G); s.double = false; s.heat = B.clamp(s.heat + 10); B.money(-B.price(30000)); return { t: 'Você confessou, devolveu parte do dinheiro e passou um mês arquivando papéis no porão. Mas continua na ABOBRA.', c: 'bad' }; } },
    { t: 'Negar até o fim', fx: G => { const s = S2(G); s.double = false; if (B.chance(0.45)) return { t: `"${B.g('Esse aí é meu primo gêmeo', 'Essa aí é minha prima gêmea')}", você disse. A Diretora Coruja não acreditou, mas ficou sem provas.`, c: 'good' }; AG.fire(); return { t: 'A Diretora Coruja tirou uma segunda foto. E uma terceira. Você foi desligad' + B.o() + ' da ABOBRA na hora.', c: 'bad big' }; } },
    { t: () => `Dizer que estava infiltrad${B.o()} na BOBOINT`, fx: G => { const s = S2(G); s.double = false; if (B.chance(G.me.int / 110)) { s.missions++; return { t: 'Você apresentou um relatório de 40 páginas sobre a BOBOINT. A Diretora ficou tão impressionada que te deu uma estrelinha no crachá.' + promo(), c: 'good' }; } s.heat = B.clamp(s.heat + 20); return { t: 'Seu "relatório" era a lista de compras do mês. Ficou feio.', c: 'bad' }; } }
  ] });

B.ev({ id: 'ag_casamento_prima', min: 20, max: 70, p: 0.06, cond: G => active(G),
  setup: () => { const p = B.pick(B.npcs('primo').filter(x => x.g === 'f' && x.age >= 18)); return { p, nome: p ? B.first(p) : B.pick(['Jéssica', 'Kelly', 'Thaís', 'Daiane']) }; },
  icon: '💒', title: 'Missão no casamento da prima',
  text: (G, c) => `Sua prima ${c.nome} vai casar. Na véspera, a ABOBRA ligou: o tio do noivo é suspeito de contrabandear queijo canastra para o exterior. Missão: grampear a festa sem estragar o casamento.`,
  choices: [
    { t: 'Esconder a escuta no bolo de noiva', fx: (G, c) => { const s = S2(G); if (B.chance(0.5 + s.rank * 0.05)) { s.missions++; const v = B.price(15000); B.money(v); return { t: `A escuta captou a confissão do tio entre um bem-casado e outro. Missão cumprida e ${B.fmt(v)} no bolso!` + promo(), c: 'good' }; } s.heat = B.clamp(s.heat + 8); if (c.p) B.bond(c.p, -5); return { t: 'A escuta foi parar no pedaço do padre, que passou a festa transmitindo o sermão direto para a ABOBRA.', c: 'bad' }; } },
    { t: 'Instalar a escuta durante a quadrilha', sub: 'Dança ajuda', fx: G => { const s = S2(G); if (B.chance(0.3 + B.skill('danca') / 150)) { s.missions++; B.skill('danca', 3); return { t: 'No "olha a cobra!", você grudou a escuta no paletó do tio. Ninguém percebeu. ' + B.g('Mestre', 'Mestra') + ' da quadrilha e da espionagem!' + promo(), c: 'good' }; } B.stat('hap', -3); return { t: 'No "anarriê", você tropeçou, derrubou o noivo e a escuta caiu no ponche.', c: 'bad' }; } },
    { t: 'Esquecer a missão e curtir a festa', fx: G => { const s = S2(G); B.stat('hap', 8); s.heat = Math.max(0, s.heat - 5); return 'A Diretora Coruja te mandou um emoji de decepção. Mas o bem-casado estava ótimo e você dançou até as 4 da manhã.'; } }
  ] });

B.ev({ id: 'ag_gadget_falha', min: 18, max: 90, p: 0.05, once: false, cond: G => active(G) && G.spy.gadgets && G.spy.gadgets.length > 0,
  fx: G => { const g = GADGETS[B.pick(norm(G.spy).gadgets)]; B.stat('hap', -1); return `${g.icon} Gadget com defeito: ${g.fail}`; } });

const PLANS = ['transformar todo o milho do mundo em pamonha', 'roubar a receita secreta do pão de queijo da sua avó', 'trocar todo o açúcar do país por sal grosso', 'derreter a Antártida para fazer raspadinha gigante', 'cancelar o Carnaval e pôr reunião de condomínio no lugar'];
B.ev({ id: 'ag_pamonha', min: 20, max: 75, p: 0.07, cond: G => active(G) && G.spy.rank >= 1 && !G.spy.nem, icon: '🌽', title: 'Dr. Pamonha',
  text: 'Num galpão abandonado, uma voz ecoou: "Finalmente nos conhecemos, agente!" Era o DR. PAMONHA, gênio do mal, de jaleco amarelo e chapéu de palha, com um plano para transformar todo o milho do mundo em pamonha. "Curau, pipoca, milho cozido... tudo será PAMONHA! Muahaha!"',
  choices: [
    { t: 'Partir para a briga', sub: 'Minijogo de luta', fx: async G => { const w = await B.mini.fight({ name: 'Dr. Pamonha', power: 55 }); const s = S2(G); s.nem = 1; s.nemY = G.year; if (w) { s.missions++; const v = B.price(20000); B.money(v); return { t: `Você derrubou o Dr. Pamonha num tonel de curau! Plano frustrado e ${B.fmt(v)} de bônus. Mas ele fugiu gritando "nos veremos de novo!".` + promo(), c: 'good' }; } B.stat('hea', -5); return { t: 'O Dr. Pamonha te acertou com uma espiga e fugiu num trator. "Nos veremos de novo, agente!"', c: 'bad' }; } },
    { t: 'Ouvir o monólogo inteiro', sub: 'Dura duas horas', fx: G => { const s = S2(G); s.nem = 1; s.nemY = G.year; s.missions++; B.stat('hap', -2); return { t: 'Ele explicou o plano em detalhes, com slides. Você anotou tudo e entregou à ABOBRA. Plano desmontado! O Dr. Pamonha jurou vingança.' + promo(), c: 'good' }; } },
    { t: 'Oferecer um copo de curau', fx: G => { const s = S2(G); s.nem = 1; s.nemY = G.year; s.nemSoft = true; B.stat('karma', 3); return 'Ele parou, emocionado: "Ninguém nunca me ofereceu curau..." Chorou, bebeu e foi embora. O plano ficou para depois. Começa aqui uma longa rivalidade.'; } }
  ] });

B.ev({ id: 'ag_pamonha_volta', min: 21, max: 85, p: 0.08, once: false, cond: G => active(G) && G.spy.nem >= 1 && G.spy.nem < 5 && (G.spy.nemY || 0) < G.year - 1,
  setup: G => ({ plan: PLANS[Math.min(PLANS.length - 1, G.spy.nem)] }), icon: '🌽', title: 'Dr. Pamonha ataca de novo!',
  text: (G, c) => `Ele voltou! O Dr. Pamonha agora quer ${c.plan}. "Desta vez você não me impede, agente!" — gritou ele, de cima de uma colheitadeira.`,
  choices: [
    { t: 'Enfrentar no braço', sub: 'Minijogo de luta', fx: async G => { const s = S2(G); const w = await B.mini.fight({ name: 'Dr. Pamonha', power: 45 + s.nem * 6 }); return pamonhaEnd(G, w, w ? 'Você venceu o Dr. Pamonha na base do sopapo. Plano frustrado!' : 'O Dr. Pamonha escapou num carrinho de pamonha turbinado, tocando "Pamonhas, pamonhas, pamonhas" no alto-falante.'); } },
    { t: 'Persegui-lo pelos telhados', sub: 'Labirinto', fx: async G => { const ok = await B.mini.maze({ title: '🌽 Perseguição', sub: 'Alcance a saída antes dos capangas do Dr. Pamonha!' }); return pamonhaEnd(G, ok, ok ? 'Você o encurralou numa caixa-d\'água. Plano desmontado, mas ele fugiu pelo cano, como sempre.' : 'Você escorregou numa telha e caiu numa piscina de plástico. Ele acenou lá de longe.'); } },
    { t: 'Deixar pra lá desta vez', fx: G => pamonhaEnd(G, null, 'Você fingiu que não viu. O plano dele falhou sozinho: faltou palha.') }
  ] });
const pamonhaEnd = (G, win, t) => {
  const s = S2(G); s.nem++; s.nemY = G.year;
  let c = '';
  if (win === true) { s.missions++; B.money(B.price(18000)); c = 'good'; t += promo(); }
  else if (win === false) { s.heat = B.clamp(s.heat + 5); c = 'bad'; }
  if (s.nem >= 5) { B.setFlag('ag_pamonha_fim'); B.memory('Encerrou a rivalidade com o Dr. Pamonha', '🌽'); t += ' Depois disso, o Dr. Pamonha anunciou a aposentadoria. Abriu uma barraca de pamonha na praia e te manda cartão de Natal todo ano.'; }
  return { t, c };
};

B.ev({ id: 'ag_seguido', min: 18, max: 85, p: 0.08, once: false, cond: G => active(G) && G.spy.heat >= 50, icon: '👀', title: 'Tem alguém te seguindo',
  text: 'Há três dias, um sujeito de capa de chuva (num calor de 35 graus) te segue por todo lado: padaria, academia, até o dentista.',
  choices: [
    { t: 'Despistar no meio da feira', fx: G => { const s = S2(G); if (B.chance(0.6)) { s.heat = Math.max(0, s.heat - 15); return { t: 'Você se enfiou entre a barraca de pastel e a de abacaxi e sumiu. Ele ficou com um pastel na mão e cara de bobo.', c: 'good' }; } s.heat = B.clamp(s.heat + 5); return { t: 'Você tropeçou num caixote de laranja. Ele te ajudou a levantar e continuou te seguindo.', c: 'bad' }; } },
    { t: 'Confrontar o sujeito', fx: G => { const s = S2(G); s.heat = Math.max(0, s.heat - 5); return 'Era o moço do censo, tentando há três dias te perguntar quantas pessoas moram na sua casa. Você respondeu. Ele chorou de alívio.'; } },
    { t: 'Convidar para um café', fx: G => { const s = S2(G); s.informant = true; s.heat = Math.max(0, s.heat - 10); return { t: 'Era um espião estagiário de outro país, perdido e com saudade de casa. Vocês viraram amigos, e agora ele te avisa quando alguém está de olho.', c: 'good' }; } }
  ] });

B.ev({ id: 'ag_vizinha', min: 18, max: 80, p: 0.06, cond: G => active(G), icon: '🏘️', title: 'A vizinha desconfia',
  text: () => (B.emPredio() ? 'Dona Cleide, a vizinha do 302, anda dizendo no elevador' : 'Dona Cleide, a vizinha da frente, anda dizendo na fila da padaria') + ' que você "chega de madrugada, viaja demais e recebe pacotes estranhos". A teoria dela: contrabando de muamba.',
  choices: [
    { t: 'Dizer que trabalha com consórcio', fx: G => { const s = S2(G); s.heat = Math.max(0, s.heat - 5); return 'Ao ouvir a palavra "consórcio", Dona Cleide perdeu todo o interesse na sua vida. Funciona sempre.'; } },
    { t: 'Dar uma lembrancinha de viagem', fx: G => { B.money(-B.price(80)); B.stat('karma', 2); return 'Você deu a ela um chaveiro da Torre Eiffel. Agora ela conta para a vizinhança inteira que você é "uma pessoa muito fina".'; } },
    { t: 'Recrutá-la como informante', fx: G => { const s = S2(G); s.informant = true; s.heat = Math.max(0, s.heat - 8); return { t: 'Dona Cleide agora é os seus olhos e ouvidos na vizinhança. Ela nunca esteve tão feliz. O relatório semanal dela tem 9 páginas.', c: 'good' }; } }
  ] });

B.ev({ id: 'ag_condominio', min: 18, max: 90, p: 0.06, cond: G => active(G) && !!(B.sys.home && B.sys.home.predio && B.sys.home.predio(G)), fx: () => { B.stat('hap', 2); return '🕶️ Você usou técnicas de interrogatório da ABOBRA na reunião de condomínio e descobriu quem deixa o lixo na escada. Era o síndico.'; } });
B.ev({ id: 'ag_reembolso', min: 18, max: 90, p: 0.06, cond: G => active(G), fx: () => { B.money(-B.price(45)); return '🧾 A ABOBRA negou o reembolso do seu milkshake de disfarce: "disfarce não precisava ser de tamanho gigante".'; } });

B.ev({ id: 'ag_ferias', min: 20, max: 70, p: 0.05, cond: G => active(G) && G.spy.rank >= 1, icon: '🏖️', dx: 'As férias de espião', title: 'Férias... ou não',
  text: 'Você estava de férias com a família em Porto Seguro quando o rádio escondido no protetor solar chiou: "Agente, o alvo está hospedado no SEU hotel. Já que você está aí..."',
  choices: [
    { t: 'Fazer a missão escondido da família', fx: G => { const s = S2(G); if (B.chance(0.6)) { s.missions++; B.money(B.price(14000)); B.npcs(['conjuge', 'filho', 'mae']).slice(0, 2).forEach(p => B.bond(p, -3)); return { t: 'Você capturou o alvo entre o café da manhã e o passeio de escuna. A família achou que você passou o dia "com dor de barriga".' + promo(), c: 'good' }; } s.heat = B.clamp(s.heat + 8); return { t: `O alvo te reconheceu na piscina porque você estava de ${B.g('sunga', 'maiô')} e óculos escuros de agente. Ele fugiu de banana-boat.`, c: 'bad' }; } },
    { t: 'Recusar: férias são sagradas', fx: G => { const s = S2(G); B.stat('hap', 6); s.heat = Math.max(0, s.heat - 5); return 'Você desligou o rádio e pediu outra água de coco. A ABOBRA mandou outro agente, que ficou com um bronzeado ótimo.'; } },
    { t: 'Levar a família na missão sem eles saberem', fx: G => { const s = S2(G); s.missions++; B.stat('hap', 4); return { t: 'Seu tio, sem querer, derrubou o alvo com o pau de selfie. Ele nunca vai saber que é um herói nacional.' + promo(), c: 'good' }; } }
  ] });

B.ev({ id: 'ag_disfarce', min: 18, max: 75, p: 0.06, cond: G => active(G), icon: '🤡', title: 'Missão disfarçada',
  text: () => `A ABOBRA precisa de alguém disfarçad${B.o()} para vigiar um contrabandista de figurinhas da Copa. Qual disfarce você escolhe?`,
  choices: [
    { t: () => B.g('Palhaço', 'Palhaça') + ' em festa infantil', fx: G => { const s = S2(G); if (B.chance(0.55)) { s.missions++; return { t: 'Você fez bichinhos de bexiga e anotou todas as figurinhas do suspeito. As crianças te deram nota 10.' + promo(), c: 'good' }; } s.fails++; B.stat('hap', -3); return { t: 'Uma criança de 6 anos descobriu seu disfarce em 4 minutos e anunciou no microfone.', c: 'bad' }; } },
    { t: () => B.g('Garçom', 'Garçonete') + ' no casamento dele', fx: G => { const s = S2(G); if (B.chance(0.55)) { s.missions++; B.money(B.price(500)); return { t: 'Você serviu canapés, ouviu tudo e ainda ganhou gorjeta.' + promo(), c: 'good' }; } s.fails++; return { t: 'Você derrubou estrogonofe no suspeito. Ele te demitiu do emprego que você nem tinha.', c: 'bad' }; } },
    { t: 'Estátua viva na praça', fx: G => { const s = S2(G); B.money(B.price(B.rand(30, 120))); if (B.chance(0.5)) { s.missions++; return { t: 'Você ficou 9 horas imóvel e viu toda a negociação. Ainda faturou umas moedas no chapéu.' + promo(), c: 'good' }; } s.fails++; return { t: 'Um pombo pousou na sua cabeça e você espirrou. A praça inteira aplaudiu. O suspeito fugiu.', c: 'bad' }; } }
  ] });

// prisão no exterior
B.ev({ id: 'ag_prisao_bolo', min: 18, max: 95, p: 0.25, once: false, prison: true, cond: G => !!(G.spy && G.prison && G.prison.ag), icon: '🎂', dx: 'O bolo na prisão', title: 'Um bolo misterioso',
  text: 'Chegou um bolo de fubá para você, com um bilhete: "Tem uma lima dentro. Assinado: ninguém."',
  choices: [
    { t: 'Serrar as grades e fugir', sub: 'Labirinto de fuga', fx: async G => { const ok = await B.mini.maze({ title: '🎂 Fuga com lima', sub: 'Chegue à saída 🚪 sem encostar nos guardas 👮' }); if (!G.prison) return null; if (ok) { freeNow(G, 'Fugiu de uma prisão no exterior'); return { t: 'Você serrou as grades, desceu por lençóis amarrados e pegou carona num caminhão de repolho até a fronteira. De volta para casa!', c: 'good big' }; } G.prison.left++; G.prison.total++; return { t: 'A lima era de unha. Você serrou por três meses e só deixou a grade mais brilhante. +1 ano de pena.', c: 'bad' }; } },
    { t: 'Comer o bolo (com lima e tudo)', fx: () => { B.stat('hap', 5); B.stat('hea', -2); return 'Bolo de fubá com recheio de lima. Crocante. Nota 7.'; } },
    { t: 'Dividir com o colega de cela', fx: G => { if (G.prison) G.prison.respect = B.clamp((G.prison.respect || 0) + 10); B.stat('hap', 3); return { t: `Seu colega de cela, um falsificador de quadros chamado Gaston, agora te considera ${B.g('um irmão', 'uma irmã')}.`, c: 'good' }; } }
  ] });

B.ev({ id: 'ag_troca', min: 18, max: 95, p: 0.18, prison: true, cond: G => !!(G.spy && G.prison && G.prison.ag && G.prison.served >= 1), icon: '🌉', title: 'Troca de prisioneiros',
  text: 'Numa madrugada de neblina, os guardas te levaram até uma ponte. Do outro lado, agentes da ABOBRA traziam três espiões estrangeiros e uma caixa de brigadeiros. É uma troca!',
  choices: [
    { t: 'Atravessar a ponte devagar, como nos filmes', fx: G => { freeNow(G, 'Libertad' + B.o() + ' numa troca de prisioneiros'); return { t: 'Você atravessou a ponte em câmera lenta (mentalmente). Do outro lado, a Diretora Coruja disse: "Você nunca esteve aqui." Livre!', c: 'good big' }; } },
    { t: 'Exigir também um pacote de biscoito', fx: G => { freeNow(G, 'Libertad' + B.o() + ' numa troca de prisioneiros'); B.stat('hap', 3); return { t: 'Depois de 40 minutos de negociação tensa, você conseguiu o biscoito recheado. E a liberdade, claro.', c: 'good big' }; } },
    { t: 'Recusar: o campeonato de xadrez da cela não acabou', fx: G => { B.skill('xadrez', 6); if (G.prison) G.prison.respect = B.clamp((G.prison.respect || 0) + 15); return 'Os agentes se entreolharam. Você voltou para a cela e ganhou o campeonato. Prioridades.'; } }
  ] });

B.ev({ id: 'ag_ultima_missao', min: 45, max: 85, p: 0.06, cond: G => !!(G.spy && G.spy.status === 'aposentado') && !G.prison && !away(G), icon: '☎️', title: 'Uma última missão',
  text: () => `O telefone fixo tocou às 3 da manhã. "Agente? Aqui é a Diretora Coruja. Sei que você está aposentad${B.o()}, mas preciso de você para uma última missão."`,
  choices: [
    { t: 'Topar: "Uma última vez"', sub: 'Desarmar um dispositivo', fx: async G => { const r = await B.mini.timing({ title: '💣 Última missão', sub: 'Corte o fio certo: pare no verde!', speed: 1.3 }); if (r >= 1) { const v = B.price(50000); B.money(v); B.stat('hap', 8); B.memory('Cumpriu uma última missão secreta', '☎️'); return { t: `Você desarmou o dispositivo com 1 segundo sobrando, ajeitou ${B.age() >= 65 ? 'a dentadura' : 'os óculos de leitura'} e voltou para casa a tempo da novela. Bônus: ${B.fmt(v)}.`, c: 'good' }; } B.stat('hea', -6); return { t: 'O dispositivo soltou uma nuvem de purpurina. Você vai achar brilho no cabelo até o fim da vida.', c: 'bad' }; } },
    { t: 'Desligar e voltar a dormir', fx: () => { B.stat('hap', 2); return 'Você desligou, virou para o lado e sonhou com o Dr. Pamonha.'; } }
  ] });

// ================= extras: tela de morte, conquistas, selos =================
B.DEATH.push({ id: 'ag_arquivo', order: 40, html: G => {
  const s = G.spy; if (!s) return '';
  norm(s);
  const rank = B.g(...RANKS[s.rank].n);
  return `<div class="agx"><b>🗂️ ARQUIVO ABOBRA — DESCLASSIFICADO</b><p>${esc(B.first(G.me))} era ${esc(ag())}, codinome "${esc(s.code)}". Patente: ${esc(rank)}. ${s.missions} missões cumpridas, ${s.fails} fiascos.</p>${s.medal ? '<p>🎖️ Medalha da Ordem do Silêncio. Agora, finalmente, pode contar.</p>' : ''}${s.nem ? `<p>🌽 Nêmesis: Dr. Pamonha (${s.nem} encontros)${G.flags.ag_pamonha_fim ? ', hoje vendedor de pamonha na praia' : ''}.</p>` : ''}</div>`;
} });
if (B.sys.ach && Array.isArray(B.sys.ach.ALL)) {
  const A = B.sys.ach.ALL, f = k => B.G.flags[k];
  if (!A.some(a => a.id === 'ag_agente')) A.push({ id: 'ag_agente', icon: '🕶️', n: 'Isso nunca aconteceu', d: 'Seja recrutado(a) por uma agência secreta', chk: G => !!G.spy, death: false });
  if (!A.some(a => a.id === 'ag_medalha')) A.push({ id: 'ag_medalha', icon: '🎖️', n: 'Medalha invisível', d: 'Aposente-se como agente secreto(a) condecorado(a)', chk: () => !!f('ag_medal'), death: false });
  if (!A.some(a => a.id === 'ag_pamonha')) A.push({ id: 'ag_pamonha', icon: '🌽', n: 'Pamonha nunca mais', d: 'Encerre a rivalidade com o Dr. Pamonha', chk: () => !!f('ag_pamonha_fim'), death: false });
  const t0 = B.sys.ach.titles;
  if (typeof t0 === 'function' && !t0._ag) {
    const t1 = G => { const T = t0(G); try { const s = G.spy; if (s && (s.missions | 0) >= 5) { T.push({ score: s.medal ? 82 : 69, icon: '🕶️', n: B.g('Agente secreto', 'Agente secreta') }); T.sort((a, b) => b.score - a.score); } } catch (e) { } return T; };
    t1._ag = true; B.sys.ach.titles = t1;
  }
}
})();
