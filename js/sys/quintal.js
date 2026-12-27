/* BoboLife — Quintal: a infância que vale a pena (prefixo in_, estado G.in)
   1. A casa tem um jeito (briga e ri, fala por bilhete, muda os móveis...), encarnado em alguém da família. Ele aparece nos três
      primeiros anos, tempera as cenas de criança e volta a vida toda: na adolescência, na casa própria, com os filhos, no luto, na velhice.
   2. O amigo imaginário tem opinião. Um dia some, sem despedida. Aparece mais uma vez, muito depois.
   3. Cenas de criança (js/sys/quintal_cenas.js): escolhas que ficam em G.in.m e voltam décadas depois (os "ecos").
   4. A tela Quintal (Ações, 3 a 11 anos), com a febre da rua (js/sys/quintal_jogo.js).
   CARREGAR depois de infancia.js, descoberta.js e mini3.js; antes de music.js. Em seguida: quintal_cenas.js e quintal_jogo.js.

   G.in = { j jeito da casa · d id de quem encarna · dm id de quem encarnava e morreu · jc jeito da sua própria casa
            m { chave: [idade, valor, id da pessoa, extra] } escolhas de criança · e [[chave, idade de lá, idade de cá]] ecos que já voltaram
            a { i amigo, v idade em que apareceu, g o que guardou, x idade em que sumiu, b idade em que voltou } · av { i, de } amigo que era da mãe/do pai
            k { marca: ano } · fb [febre, ano] · pt { n bolinhas, e [raras] } · am { i, n, g, c, y, k } o melhor amigo que se mudou
            old 1 = esta vida não teve a infância do pacote (save antigo ou herdeiro já crescido) } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on) return;
const Q = B.sys.quintal = {};

// ======================================================================
// ESTADO E GENTE
// ======================================================================
const est = (G = B.G) => {
  if (!G) return null;
  let s = G.in; if (!s || typeof s !== 'object') s = G.in = {};
  for (const k of ['m', 'k']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  if (!Array.isArray(s.e)) s.e = [];
  return s;
};
const id = G => G.me.age;
const S = (k, d) => B.stat(k, d);
const cap = B.cap;
const um = a => (a && a.length ? B.pick(a) : null);
const gp = (p, m, f) => (p && p.g === 'f' ? f : m);
const tr = (G, k) => !!(G.me.traits && G.me.traits.includes(k));
const br = G => G.country === 'BR';
const ry = G => !!(G.royal && B.sys.royal && B.sys.royal.active && B.sys.royal.active(G));
const vivo = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const cuid = G => G.npcs.filter(p => p && p.alive && !p.away && ['mae', 'pai', 'padrasto'].includes(p.rel));
const avos = G => G.npcs.filter(p => p && p.alive && p.rel === 'avo');
const outros = G => G.npcs.filter(p => p && p.alive && !p.away && ['tio', 'irmao'].includes(p.rel) && p.age >= 18);
const resp = G => { const c = cuid(G); if (c.length) return c; const a = avos(G); return a.length ? a : outros(G); };
const pet = (G, sp) => um(G.npcs.filter(p => p && p.alive && p.rel === 'pet' && (!sp || sp.includes(p.species))));
const amigos = G => B.friends().filter(p => Math.abs(p.age - id(G)) <= 2 && B.perto(p));
const DE_CASA = ['avo', 'irmao', 'tio', 'primo', 'padrasto', 'filho', 'neto', 'sobrinho'];
// "sua mãe", "seu avô Luiz", "Fernanda" (amiga), "Zé Pipoca" (imaginário)
const quem = p => {
  if (p == null) return '';
  if (typeof p !== 'object') return String(p);
  if (!p.rel) return p.first || '';
  const seu = gp(p, 'seu ', 'sua ');
  if (p.rel === 'mae' || p.rel === 'pai') return seu + B.relName(p).toLowerCase() + (B.G.npcs.filter(x => x.rel === p.rel).length > 1 ? ' ' + p.first : '');
  return DE_CASA.includes(p.rel) ? seu + B.relName(p).toLowerCase() + ' ' + p.first : p.first;
};
const artigo = p => typeof p !== 'object' || (!p.rel && !p.im) || (!!p.rel && !(p.rel === 'mae' || p.rel === 'pai' || DE_CASA.includes(p.rel)));
const pais = G => {
  const c = cuid(G);
  if (c.length >= 2) return { t: c[0].rel === 'mae' && c[1].rel === 'mae' ? 'suas mães' : 'seus pais', pl: 1 };
  const r = resp(G)[0]; return { t: r ? quem(r) : 'a casa', pl: 0 };
};

// ======================================================================
// TEXTO: moldes curtos, resolvidos na hora
// {sozinho|sozinha} você · {o} o/a seu · {eu} seu nome · {r} "sua mãe" · {R} "Sua mãe" · {r.} primeiro nome · {de r} "da sua mãe" · {pra r}
// {ele r} {Ele r} {dele r} · {r:bravo|brava} · {pais} {Pais} {pl:passou|passaram} · {arte} {orgulho} como esta casa reage
// ======================================================================
const tx = (s, c = {}) => {
  const G = B.G;
  if (typeof s === 'function') s = s(G, c);
  return String(s == null ? '' : s).replace(/\{([^{}]+)\}/g, (m0, k) => {
    let m;
    if (k === 'o') return B.o();
    if (k === 'eu') return G.me.first;
    if (k === 'pais') return pais(G).t;
    if (k === 'Pais') return cap(pais(G).t);
    if (k === 'arte' || k === 'orgulho') return reage(G, k);
    if ((m = /^(\w+):([^|]*)\|(.*)$/.exec(k))) return m[1] === 'pl' ? (pais(G).pl ? m[3] : m[2]) : gp(c[m[1]], m[2], m[3]);
    if (k.includes('|')) { const [a, b] = k.split('|'); return B.g(a, b); }
    if ((m = /^(de|pra|ao) (\w+)(\.?)$/.exec(k))) { const p = c[m[2]]; if (m[3] || artigo(p)) return (m[1] === 'ao' ? 'a' : m[1]) + ' ' + (m[3] && p && p.first || quem(p)); return ({ de: gp(p, 'do ', 'da '), pra: gp(p, 'pro ', 'pra '), ao: gp(p, 'ao ', 'à ') })[m[1]] + quem(p); }
    if ((m = /^(D?)2 (\w+)(?: (\w+))?$/.exec(k))) { const f = m[3] ? c[m[2]].g === 'f' && c[m[3]].g === 'f' : G.me.g === 'f' && c[m[2]] && c[m[2]].g === 'f'; return (m[1] ? '' : f ? 'as ' : 'os ') + (f ? 'duas' : 'dois'); }
    if ((m = /^(ele|Ele|dele) (\w+)$/.exec(k))) return { ele: gp(c[m[2]], 'ele', 'ela'), Ele: gp(c[m[2]], 'Ele', 'Ela'), dele: gp(c[m[2]], 'dele', 'dela') }[m[1]];
    if ((m = /^(\w+)\.$/.exec(k))) { const p = c[m[1]]; return p && typeof p === 'object' ? p.first : String(p == null ? '' : p); }
    if (c[k] != null) return quem(c[k]);
    const lo = k[0].toLowerCase() + k.slice(1);
    return c[lo] != null ? cap(quem(c[lo])) : '';
  }).replace(/ {2,}/g, ' ').replace(/ +$/, '');
};
const diz = (k, L, c) => tx(Array.isArray(L) ? (L.length > 1 ? B.freshPick('in_' + k, L) : L[0]) : L, c);

// ======================================================================
// 1. O JEITO DA CASA
// t: "a casa que..." · y: 1, 2 e 3 anos · a: reação à arte · g: orgulho · te adolescência · sa casa própria · fi com filho · lu luto · ve velhice
// {d} é quem encarna o jeito; {k} é o filho
// ======================================================================
const JE = Q.JE = {
  grita: { br: 1, ic: '🗯️', op: 'quieta', t: 'que briga por tudo e ri depois',
    y: [['Na sua casa tudo se decide aos gritos: o canal, o sal do feijão, de quem é a vez da fralda. Dez minutos depois alguém ri, e o assunto muda. Você só estranha quando está tudo quieto.', 'Teve discussão em casa porque alguém disse que a discussão de ontem tinha sido boba. Você dormiu o tempo todo e acordou quando pararam.'],
      ['Feijão por cima ou por baixo do arroz? A discussão durou quatro dias e dividiu a casa. Você comeu com a mão e se manteve {neutro|neutra}.'],
      ['Uma visita ouviu os gritos na cozinha e perguntou se era melhor voltar outra hora. Era só a escolha do sabor da pizza. Você deu um tapinha na mão dela, pra acalmar.']],
    a: ['A bronca deu pra ouvir da outra rua. Cinco minutos depois, já tinha gente rindo.', '{D} gritou, você gritou, alguém gritou do banheiro sem saber do que se tratava. Depois teve lanche.'],
    g: ['{D} anunciou o feito da janela, aos gritos, pro quarteirão inteiro.', 'Comemoraram tão alto que o vizinho veio ver se precisavam de ajuda.'],
    te: 'Você jantou na casa de um colega em que todo mundo fala baixo. Voltou achando que alguém daquela família tinha morrido.',
    sa: 'Primeira semana na casa nova, e ninguém gritou da cozinha. Na quinta-feira você brigou com a geladeira às onze da noite. Dez minutos depois, riu. Pronto: virou casa.',
    fi: 'Você e {k.} discutiram vinte minutos sobre quem acabou com a manteiga. No fim, riram. {k.} tem {n} anos e já entendeu a regra.',
    lu: 'O primeiro almoço da família sem {d}. Todo mundo falou baixo. Aí alguém reclamou do sal, alguém respondeu, e por dez minutos a casa voltou a ser a de sempre.',
    ve: 'O vizinho novo perguntou quem é que grita tanto aí. É você, discutindo com o rádio. O rádio estava errado.' },
  quieta: { ic: '🗒️', op: 'grita', t: 'que conversa por bilhete na geladeira',
    y: [['Sua casa fala pouco. De manhã, a colher na xícara; de noite, a chave na porta. Você já sabe quem chegou pelo jeito de largar o sapato.'],
      ['Bilhetes da semana na porta da geladeira: “Acabou o leite.” “Eu vi.” “Comprei.” “Valeu.” Você grudou um rabisco no meio da conversa, e ganhou um ímã só dele.'],
      ['{D} descasca a laranja inteira sem quebrar a casca e te dá o primeiro gomo, sem dizer nada. Na sua casa, isso é um discurso.']],
    a: ['Ninguém disse nada. No dia seguinte, tinha um bilhete na geladeira: “Eu vi.”', '{D} te olhou por quatro segundos. Você preferia a bronca.'],
    g: ['{D} não disse nada, mas o primeiro gomo da laranja foi seu.', 'De noite, tinha um bilhete na geladeira com o seu nome e um ponto de exclamação. Um só. Foi muito.'],
    te: 'Você e {d} passaram dois dias sem se falar. No terceiro, apareceu um bilhete na geladeira: “Tem pudim.” Foi o maior pedido de desculpa da história da família.',
    sa: 'A geladeira da casa nova não tinha nenhum bilhete. Você escreveu “acabou o leite” e colou com fita. Depois foi comprar.',
    fi: 'Você descascou uma laranja sem quebrar a casca e deu o primeiro gomo pra {k.}. Só aí percebeu de quem era aquele gesto.',
    lu: 'Na carteira {de d} tinha um papel dobrado em quatro: o seu rabisco, aquele que você grudou na geladeira aos 2 anos.',
    ve: 'Uma pessoa querida veio passar a tarde. Somando tudo, foram umas doze palavras. Vocês combinaram de repetir.' },
  moveis: { ic: '🛋️', op: 'conserta', t: 'que muda os móveis de lugar',
    y: [['Quando {d} fica {d:nervoso|nervosa}, os móveis andam. Você aprendeu a engatinhar numa sala diferente por semana, o que explica os galos na testa.'],
      ['O sofá amanheceu na cozinha. Passaram por ele a caminho do café. Na sua casa, sofá na cozinha quer dizer que chegou a conta de luz.'],
      ['Você acordou de noite pra fazer xixi e entrou no guarda-roupa. O banheiro estava no lugar. Quem tinha mudado de parede era a sua cama.']],
    a: ['{D} ouviu até o fim, respirou fundo e foi mudar a estante de lugar.', 'A sua cama amanheceu virada pra parede. Foi o castigo e também a decoração.'],
    g: ['{D} ficou tão contente que trocou o sofá de lugar duas vezes.', 'No dia seguinte, a mesa estava no meio da sala, como em dia de festa.'],
    te: 'Véspera de prova, duas da manhã, e você empurrando a cama pro outro lado do quarto. {D} abriu a porta, não perguntou nada e segurou a outra ponta.',
    sa: 'Você arrastou o sofá para lá e para cá na primeira noite da casa nova. O vizinho bateu na parede com a vassoura. Foi quase um abraço.',
    fi: '{k.} entrou na sala, viu o sofá encostado na outra parede e perguntou: “Chegou conta?” Tem {n} anos e já sabe ler a casa.',
    lu: '{D} deixou uma poltrona fora do lugar, bem no meio da passagem. Faz meses que a família desvia dela. Virou uma rotatória.',
    ve: 'Você pediu ajuda pra trocar a cama de parede. Perguntaram se tinha acontecido alguma coisa. Nada: era terça.' },
  visita: { br: 1, ic: '🫖', op: 'quieta', t: 'que tem sempre visita',
    y: [['Na sua casa sempre tem alguém que não mora lá. Você já dormiu no colo de uma prima de terceiro grau, de uma vendedora de enciclopédia e do moço que veio ler o relógio da água.'],
      ['Contaram onze pessoas no almoço de domingo. Tinham convidado quatro. Uma delas estava procurando a casa ao lado, mas já tinha repetido o macarrão.'],
      ['Um senhor chamado Nestor almoça na sua casa toda quinta. Você perguntou de quem ele era parente. A mesa ficou muda: cada um achava que era do outro.']],
    a: ['Tinha visita na sala, e ninguém dá bronca na frente de visita. Ela foi embora às nove. Às nove e um você já estava dormindo.', 'A visita achou uma graça. {D} sorriu com os dentes fechados e guardou pra depois.'],
    g: ['{D} contou pra cada pessoa que passou pela sala. Foram dezenove.', 'As visitas bateram palma. Uma delas ninguém sabia quem era, e foi a que mais bateu.'],
    te: 'Seu Nestor faltou na quinta. A família inteira ficou olhando pro prato dele. Era só gripe, e você levou a sopa.',
    sa: 'Primeira quinta-feira na casa nova. Ao meio-dia em ponto, tocaram a campainha. Era o Seu Nestor, com um pudim: “Me passaram o endereço.”',
    fi: '{k.} contou na escola que na sua casa almoçam “a gente e mais um pessoal”. A professora pediu detalhes. Não havia detalhes.',
    lu: 'A família ainda fala do desconhecido que apareceu no velório {de d} com um pudim. Era filho do Seu Nestor. “Meu pai sempre disse que a gente era parente.”',
    ve: 'Toda quinta você almoça com a família da casa da frente. Ontem a menina deles perguntou, baixinho, de quem você é parente. A mesa ficou muda.' },
  baralho: { br: 1, ic: '🃏', op: 'atraso', av: 1, t: 'que reza antes e joga baralho depois',
    y: [['Na sua casa se reza antes do almoço e se joga baralho depois. A mesa é a mesma, a toalha é a mesma, e o santo passa a segunda parte virado pra parede.'],
      ['{D} te pôs no colo no meio da partida, e você mostrou as cartas {dele d} pra mesa inteira. Foi-se o pote de feijão inteiro. {Ele d} disse que era provação.'],
      ['Você já sabe de cor a oração da noite, o nome das cartas e que o que se diz na mesa de sexta não se repete no domingo.']],
    a: ['{D} te mandou pensar no que fez e rezar por isso. Depois te chamou pra embaralhar.', '“Deus está vendo”, disse {d}, escondendo um ás.'],
    g: ['{D} agradeceu em voz alta e apostou dez feijões em você.', 'O santo passou a noite virado pra frente, de tão bonito que foi.'],
    te: 'Faltou gente na mesa de sexta, e {d} te chamou pra dupla. É o maior voto de confiança que essa família dá. Você jogou a carta errada e rezaram por você.',
    sa: 'No dia da mudança, {d} te deu um baralho e uma medalhinha, embrulhados no mesmo pano. “Um pra cada situação.”',
    fi: '{k.} perguntou por que o santo da sala fica de costas às sextas. Você explicou que é um santo muito discreto.',
    lu: 'Você ainda pensa naquela sexta, a primeira depois do enterro {de d}. A mesa se juntou. Deram as cartas {dele d} também. Ficaram viradas para baixo. No fim, disseram que {ele d} ganhou.',
    ve: 'Toda noite você reza por uma lista de nomes que só cresce. Ontem, no meio dela, escapou um “e duas cartas, por favor”.' },
  atraso: { ic: '⏰', op: 'economia', t: 'que chega atrasada em tudo',
    y: [['A foto do seu primeiro mês foi tirada quando você já engatinhava. Sua família ia chegar ao estúdio em cinco minutos.'],
      ['Os relógios da casa estão todos adiantados, cada um num tanto, por medo de atraso. Todo mundo sabe de cabeça quanto descontar. A hora certa é só um boato.'],
      ['“Já estamos saindo”, disse {d} no telefone, de toalha. Você, que ainda nem tinha achado o sapato, entendeu que “saindo” é um estado de espírito.']],
    a: ['A bronca veio, mas só na quinta-feira. Você já nem lembrava o motivo.', '{D} ia te pôr de castigo, mas a família estava atrasada. Ficou pra próxima.'],
    g: ['Teve comemoração em família. Marcada pras sete, começou às nove e meia.', '{D} chorou de orgulho. Vinte minutos depois de todo mundo.'],
    te: 'A turma marcou às três. Pra você, disseram que era às duas. Você chegou às três e cinco: recorde da família.',
    sa: 'Você adiantou o relógio da casa nova em sete minutos, pra se enganar. Não funcionou. Você é da família.',
    fi: '“Já estamos saindo”, você disse no telefone. {k.} olhou pros próprios pés descalços, olhou pra você e não falou nada. Vai longe.',
    lu: 'A família ainda comenta: o enterro {de d} começou com atraso. Era o mínimo: em vida, nunca chegou na hora.',
    ve: 'O médico atrasou uma hora e pediu mil desculpas. Você tinha acabado de chegar.' },
  pote: { br: 1, ic: '🫙', op: 'festa', av: 1, t: 'que não joga nada fora',
    y: [['Na sua casa não se joga pote fora. Seu primeiro brinquedo foi uma torre de potes de sorvete, e você nunca viu sorvete em nenhum deles.'],
      ['Você puxou o pote de sorvete da geladeira com as duas mãos e o coração disparado. Era feijão. Dizem que todo mundo se lembra da primeira vez.'],
      ['{D} guarda sacola dentro de sacola, parafuso de móvel que já morreu e a chave de uma porta que a família nunca teve. “Um dia precisa.”']],
    a: ['{D} guardou a prova num pote e escreveu a data na tampa. “Um dia precisa.”', 'Acharam a prova do crime. Depois guardaram a prova do crime.'],
    g: ['{D} guardou tudo numa pasta: o papel, o envelope, o clipe e a embalagem do clipe.', 'Foi pra caixa das coisas importantes, com a nota fiscal da geladeira e o seu umbigo.'],
    te: 'A escola pediu material reciclável. Você levou o porta-malas cheio, e a professora perguntou de qual cooperativa era. Era da despensa.',
    sa: 'Presente de casa nova {de d}: aquela chave que nunca abriu nada. Você testou na porta dos fundos, por brincadeira. Abriu.',
    fi: '{k.} abriu o pote de sorvete, viu o feijão e te olhou daquele jeito. Você nem tentou se defender.',
    lu: 'Esvaziando os armários {de d}, vocês contaram 214 sacolas, onze pares de óculos e um pote com “um dia precisa” na tampa. Dentro, os seus dentes de leite.',
    ve: 'Vieram te ajudar a “liberar espaço”. Saíram duas horas depois levando três potes, uma extensão e um rádio. A casa continua igual.' },
  historia: { br: 1, ic: '🐟', op: 'quieta', av: 1, t: 'que aumenta tudo o que conta',
    y: [['Você nasceu com três quilos e duzentos. Na versão {de d}, já são cinco, e você saiu da maternidade andando.'],
      ['O peixe que {d} pescou antes de você nascer já passou de um metro. Existe uma foto: ele cabe na mão {dele d}. {Ele d} diz que é a mão que é grande.'],
      ['Você contou que viu um dinossauro no portão. Em outra casa, iam rir. Na sua, {d} perguntou de que cor era e melhorou o final.']],
    a: ['No domingo, {d} já contava a história pra visita com o dobro do estrago.', '{D} deu a bronca, mas no meio dela já estava escolhendo como ia contar.'],
    g: ['Até o fim do mês, nas contas {de d}, você tinha feito aquilo de olhos vendados.', '{D} contou pra todo mundo. Na terceira versão, tinha um helicóptero.'],
    te: 'Você descobriu que a onça da história preferida {de d} era um gato. “Um gato grande”, corrigiu {ele d}, {d:magoado|magoada}.',
    sa: 'Você contou da casa nova pra família. Quando viu, ela tinha ganhado mais um quarto e vista pra serra.',
    fi: '{k.} contou na escola que você já lutou com uma onça. Era um gato, e nem era seu. Te chamaram pra dar uma palestra, e você aceitou.',
    lu: 'A família ainda fala do velório {de d}: cada um contou a história do peixe com um tamanho. O peixe foi embora de lá com quatro metros.',
    ve: '“Da outra vez era menor”, disseram, no meio da sua história. Você explicou que, da outra vez, tinha visto de longe.' },
  cha: { br: 1, ic: '🍵', op: 'conserta', av: 1, t: 'que tem um chá pra cada coisa',
    y: [['Você soluçou, e {d} grudou um fiapo de linha vermelha na sua testa. Passou. Pra sua família, o assunto está encerrado há quatro gerações.'],
      ['Na sua casa, chinelo virado para tudo até alguém desvirar. Você percebeu e agora vira um toda vez que quer que venham correndo.'],
      ['Friagem, cabelo molhado, manga com leite, espelho em dia de trovão: aos 3 anos, você já sabe de onde vem o mal. Quase sempre, da janela aberta.']],
    a: ['Na dúvida, {d} te deu um chá. Era de boldo, então contou como castigo.', '{D} disse que era quebranto e te passou um galho de arruda na cabeça. Você preferia a bronca.'],
    g: ['{D} amarrou uma fitinha no seu pulso, contra inveja.', '“Não conta pra ninguém, que dá azar”, disse {d}, e contou pra três vizinhas.'],
    te: 'Dia de prova. Você estudou, mas {d} pôs um galho de arruda no seu estojo por garantia. Deu certo. O mérito ficou com o galho.',
    sa: 'Antes de qualquer móvel, {d} entrou na sua casa nova com sal grosso, um copo d’água e uma planta. Depois autorizou o sofá.',
    fi: '{k.} soluçou, e a sua mão foi sozinha atrás de um fiapo de linha vermelha. Você riu de si {mesmo|mesma}. E grudou.',
    lu: 'Acharam o caderno de chás {de d}. Tem pra tosse, pra susto, pra inveja. Na última página está escrito “saudade”, e a receita ficou em branco.',
    ve: 'O médico passou três remédios. Você toma os três, na hora certa, com chá e longe da janela aberta.' },
  conserta: { ic: '🩹', op: 'moveis', t: 'que conserta tudo com fita',
    y: [['Nada na sua casa está quebrado: está “com jeitinho”. O berço tem arame, a porta tem calço, e a TV só pega se alguém segurar o fio e pensar em coisa boa.'],
      ['{D} consertou o seu carrinho com uma tampinha no lugar da roda. Agora ele só anda em círculo. É o único do bairro que faz isso.'],
      ['Veio um técnico olhar a máquina de lavar. Ficou vinte minutos calado na frente dela. Não cobrou a visita, mas pediu pra tirar foto.']],
    a: ['{D} passou fita. Ficou mais feio e mais forte.', '{D} nem brigou. Os olhos {dele d} brilharam: tinha coisa pra consertar.'],
    g: ['{D} te deu a honra de segurar a lanterna no conserto seguinte.', '{D} te deu um rolo de fita só seu. Com nome.'],
    te: 'O zíper da sua mochila arrebentou na escola. Você resolveu com um clipe e um elástico em quarenta segundos. Fez fila.',
    sa: 'Presente de casa nova {de d}: um rolo de fita, um arame e um olhar sério. “O resto você compra.”',
    fi: '{k.} te trouxe um brinquedo em três pedaços e disse “arruma”, sem nenhuma dúvida na voz. Você arrumou. Agora ele anda em círculo.',
    lu: 'A torneira da casa {de d} só fecha com um jeito de pulso que era {dele d}. No dia em que você acertou de primeira, precisou sentar um pouco.',
    ve: 'Seus óculos têm fita numa perna há seis anos. Ofereceram um par novo. Você perguntou o que esses tinham de errado.' },
  economia: { ic: '💡', op: 'festa', t: 'que apaga a luz de todo mundo',
    y: [['A primeira frase completa que você entendeu foi “apaga essa luz”.'],
      ['Banho na sua casa dura quatro minutos. No quinto, {d} bate na porta. Você ainda toma na banheirinha, e {ele d} bate na borda.'],
      ['“Eu não sou {d:sócio|sócia} da companhia de luz”, disse {d}. Você entendeu que algumas crianças têm essa sorte.']],
    a: ['{D} calculou o prejuízo em voz alta e dividiu por doze.', 'O castigo foi no escuro, pra não gastar.'],
    g: ['{D} deixou a luz da sala acesa a noite inteira. Nunca tinha acontecido.', 'Teve refrigerante numa terça. {D} fez as contas e disse que valia.'],
    te: 'Você lia até tarde com a lanterna embaixo da coberta. {D} descobriu, levantou a coberta e trocou a pilha por uma recarregável.',
    sa: 'Chegou a sua primeira conta de luz. Você apagou a da sala, a do corredor e a da cozinha, sentou no escuro e entendeu {d} por inteiro.',
    fi: '“Eu não sou {sócio|sócia} da companhia de luz”, você disse, e gelou. {k.} perguntou onde você tinha aprendido aquilo.',
    lu: 'Você ainda lembra da noite do enterro {de d}: alguém esqueceu a luz do corredor acesa, e ela ficou acesa a semana toda.',
    ve: 'Você anda pela casa inteira no escuro e não esbarra em nada. É uma vida de treino.' },
  festa: { ic: '🎈', op: 'economia', av: 1, t: 'que faz festa por qualquer coisa',
    y: [['Na sua casa se comemora dente, primeira sopa e sexta-feira. Antes de andar, você já tinha visto mais bolo que muita padaria.'],
      ['Teve parabéns porque a geladeira fez dez anos. Ela desligou o motor para ouvir.'],
      ['Você perguntou o que estavam comemorando. {D} parou com o confete na mão, pensou e disse que ia lembrar.']],
    a: ['Teve bronca e depois teve bolo, que já estava pronto por outro motivo.', '{D} te pôs de castigo e, quando o castigo acabou, estourou um balão.'],
    g: ['Teve bolo, vela e discurso. A vela era de outra idade, mas ninguém se importou.', '{D} já tinha chapeuzinho na bolsa. Sempre tem.'],
    te: 'Você tirou 6,5 e ganhou um bolo escrito “QUASE 7”. Levou pra escola, de vergonha. Acabou em um recreio.',
    sa: 'Na primeira noite da casa nova, a família apareceu com bolo pra comemorar a campainha. “Ela funciona!”, gritaram do lado de fora.',
    fi: '{k.} fez festa de um mês pra uma planta e convidou a rua. Você achou a vela na gaveta em dois segundos.',
    lu: '{D} tinha deixado um bolo encomendado, sem dizer pra quê. A confeitaria ligou só agora. Vocês foram buscar e cantaram baixinho.',
    ve: 'Choveu depois de vinte dias, e você fez um bolo por causa disso. Comentou no mercado, e vieram sete pessoas.' }
};
const JK = Object.keys(JE);
const dono = G => {
  const s = est(G); if (!s.j) return null;
  let p = s.d && G.npcs.find(x => x.id === s.d);
  if (p && !p.alive && !s.dm) s.dm = p.id;
  if (!p || !p.alive || p.away) { p = um(cuid(G)); if (p) s.d = p.id; }
  return p || null;
};
Q.dono = dono;
Q.jeito = (G = B.G) => { const s = est(G); return s && JE[s.j] || null; };
// como esta casa reage a uma arte ou a um orgulho: cada frase sai uma vez por vida
const reage = (G, k) => {
  const J = Q.jeito(G), s = est(G), d = dono(G), L = J && (k === 'arte' ? J.a : J.g); if (!L || !d || ry(G)) return '';
  const n = s.k[k] || 0; if (n >= L.length) return '';
  const i = n === 0 ? B.rand(0, L.length - 1) : 1 - (s.k[k + 'i'] || 0);
  s.k[k] = n + 1; s.k[k + 'i'] = i;
  return tx(L[i], { d });
};
const pedeDono = t => /\{(D|d|de d|pra d|Ele d|ele d|dele d|d\.|d:[^}]*)\}/.test(t);

const casa = G => {
  const s = est(G); if (!s.j) { const L = JK.filter(k => br(G) || !JE[k].br); s.j = L[B.fresco ? B.fresco('in_je', L.map((_, i) => i)) : B.rand(0, L.length - 1)]; }
  const J = JE[s.j], c = cuid(G), v = avos(G), p = J.av && v.length && B.chance(0.4) ? um(v) : um(c) || um(v); if (p) s.d = p.id;
};
B.on('newLife', (G, legado, old) => {
  try {
    const s = est(G);
    if (legado) {
      const o = old && old.in && typeof old.in === 'object' ? old.in : {};
      if (JE[o.jc || o.j]) s.j = o.jc || o.j;
      if (o.j && s.j === o.j && old.evDone && old.evDone.in_j_luto != null) s.lp = 1; // a história do velório já foi contada na vida anterior
      if (o.a && AMI[o.a.i]) s.av = { i: o.a.i, de: old.me && old.me.g === 'f' ? 'mae' : 'pai' };
      if (id(G) > 8) s.old = 1;
    }
    if (ry(G) || G.mode === 'royal') return;
    casa(G);
  } catch (e) { console.error('quintal newLife', e); }
}, 72);

// ======================================================================
// EVENTOS DO PACOTE
// ======================================================================
const EVS = Q.EVS = [];
const EFE = /^([a-z]+)(-?\d+)$/;
const efeito = (e, c) => { for (const x of String(e || '').split(' ')) { const m = EFE.exec(x); if (!m) continue; const v = +m[2]; if (['hap', 'hea', 'int', 'look', 'karma'].includes(m[1])) S(m[1], v); else if (c[m[1]] && typeof c[m[1]] === 'object' && c[m[1]].id) B.bond(c[m[1]], v); } };
// esta vida teve infância com o pacote?
const crianca = G => vivo(G) && !est(G).old;
const base = (G, d) => crianca(G) && (d.ry || !ry(G)) && (!d.br || br(G)) && (d.so || resp(G).length > 0) && (!d.cond || !!d.cond(G));
const ctx = (G, d) => {
  const c = {}; const r = um(resp(G)); if (r) c.r = r;
  const f = amiVivo(G); if (f) c.im = imag(f);
  const x = d.setup ? d.setup(G, c) : {}; return x ? Object.assign(c, x) : null;
};
const marca = (G, k, v, p, x) => { const L = [id(G), v == null ? 1 : v]; if (p || x != null) L.push(p ? p.id : 0); if (x != null) L.push(x); est(G).m[k] = L; };
const RARO = 0.4; // de 5 anos em diante há muitas cenas para pouco ano: cada vida vê umas poucas, e nem todo ano tem duas
// popup de criança: escolhas [rótulo, efeitos, texto, { m: chave que volta depois, v: valor, p: pessoa, x: extra, cond, c: classe, fx }]
Q.pop = d => {
  const cs = d.c.map(([t, e, txt, o = {}], i) => ({
    t: typeof t === 'function' || /\{/.test(t) ? (G, c) => tx(t, c) : t,
    cond: o.cond || o.im ? (G, c) => (!o.im || !!c.im) && (!o.cond || !!o.cond(G, c)) : undefined,
    fx: (G, c) => {
      efeito(e, c);
      if (o.m) marca(G, o.m, typeof o.v === 'function' ? o.v(G, c) : o.v, o.p && c[o.p], typeof o.x === 'function' ? o.x(G, c) : o.x);
      const r = o.fx ? o.fx(G, c) : null; if (r && typeof r === 'object') return r; // objeto pronto ou promessa de um minijogo
      return { t: diz(d.id + i, txt, c), dx: o.dx && tx(o.dx, c), c: o.c != null ? o.c : /hap[3-9]/.test(e || '') ? 'good' : /hap-[3-9]/.test(e || '') ? 'bad' : '' };
    }
  }));
  const e = B.ev({ id: 'in_' + d.id, min: d.min, max: d.max, p: d.p, once: true, icon: d.ic, dx: d.dx ? (G, c) => tx(d.dx, c) : null, title: /\{/.test(d.t) ? (G, c) => tx(d.t, c) : d.t,
    cond: G => (d.adulto ? vivo(G) && (!d.cond || !!d.cond(G)) : base(G, d)), setup: G => ctx(G, d), text: (G, c) => tx(d.x, c), choices: cs });
  if (!d.adulto && !d.fixo && d.max >= 5) { let p0 = d.p; Object.defineProperty(e, 'p', { configurable: true, enumerable: true, set: v => { p0 = v; }, get: () => (B.G && B.G.me && B.G.me.age >= 5 ? p0 * RARO : p0) }); }
  EVS.push(e.id); return e;
};
// linha de criança: entra no diário só quando cabe (cor), salvo d.nova
Q.dia = (k, min, max, txt, d = {}) => {
  const e = B.ev({ id: 'in_d_' + k, min, max, p: d.p || 0.2, once: true, cor: d.nova ? false : 3, icon: d.ic || '🪁',
    cond: G => base(G, d), setup: G => ctx(G, d),
    fx: (G, c) => { efeito(d.e, c); if (d.m) marca(G, d.m, 1, d.p2 && c[d.p2]); if (d.fx) d.fx(G, c); return { t: diz('d_' + k, txt, c), c: d.cl || '' }; } });
  EVS.push(e.id); return e;
};
// eco: uma escolha de criança que volta. c.n = idade de lá, c.y = anos passados, c.ano = ano de lá, c.r = a pessoa (viva, salvo d.morta)
const ecoCtx = (G, k, d) => {
  const m = est(G).m[k]; if (!m || !vivo(G)) return null;
  if (d.v != null && !(Array.isArray(d.v) ? d.v.includes(m[1]) : m[1] === d.v)) return null;
  const c = { n: B.anos(m[0]), y: id(G) - m[0], ano: G.year - (id(G) - m[0]), val: m[1], x: m[3] };
  if (d.r) { const p = B.npc(m[2]); if (!p || (d.morta ? p.alive : !p.alive || p.away)) return null; c.r = p; }
  if (d.cond && !d.cond(G, c)) return null;
  const x = d.setup ? d.setup(G, c) : {}; return x ? Object.assign(c, x) : null;
};
const volta = (G, k) => { const s = est(G), m = s.m[k]; s.e.push([k, m ? m[0] : 0, id(G)]); if (s.e.length > 14) s.e.shift(); s.k.eco = G.year; };
Q.ECO = {};
Q.eco = (k, min, max, tit, txt, d = {}) => {
  const suf = d.id || k; Q.ECO[k] = Q.ECO[k] || tit;
  const e = B.ev({ id: 'in_e_' + suf, min, max, p: d.p || 0.2, once: true, cor: d.nova ? false : 3, icon: d.ic || '🧵',
    cond: G => !(est(G).k.eco != null && G.year - est(G).k.eco < 2) && !!ecoCtx(G, k, d), setup: G => ecoCtx(G, k, d),
    fx: (G, c) => { efeito(d.e || 'hap3', c); volta(G, k); if (d.mem) B.memory(tx(d.mem, c), d.ic || '🧵'); return { t: diz('e_' + suf, txt, c), c: d.cl == null ? 'good' : d.cl }; } });
  EVS.push(e.id); return e;
};
Q.ecoPop = (k, d) => {
  Q.ECO[k] = Q.ECO[k] || d.tit;
  const e = B.ev({ id: 'in_e_' + k, min: d.min, max: d.max, p: d.p || 0.12, once: true, icon: d.ic, dx: d.dx ? (G, c) => tx(d.dx, c) : null, title: d.t,
    cond: G => !!ecoCtx(G, k, d), setup: G => ecoCtx(G, k, d), text: (G, c) => tx(d.x, c),
    choices: d.c.map(([t, ef, txt, o = {}], i) => ({ t: /\{/.test(t) ? (G, c) => tx(t, c) : t, cond: o.cond, fx: (G, c) => { efeito(ef, c); volta(G, k); const r = o.fx ? o.fx(G, c) : null; if (r && r.then) return r; if (o.mem) B.memory(tx(o.mem, c), d.ic); return { t: diz('ep_' + k + i, txt, c), c: o.c == null ? 'good' : o.c }; } })) });
  EVS.push(e.id); return e;
};

// ---------- o jeito da casa ao longo da vida ----------
const contaJeito = (G, n) => {
  const s = est(G), J = Q.jeito(G), d = dono(G); if (!J || !d || s.k['y' + n]) return;
  s.k['y' + n] = G.year; B.log(diz('je_' + s.j + n, J.y[n - 1], { d })); B.bond(d, 1);
};
B.on('year', G => { if (id(G) > 3 || !crianca(G) || ry(G)) return; if (!est(G).j) casa(G); contaJeito(G, id(G)); }, 88);
const casaPropria = G => { const H = B.sys.home, w = H && H.where ? H.where(G) : ''; return w === 'aluguel' || w === 'casa'; };
const jl = (k, min, max, p, campo, cond, setup, o = {}) => {
  const vale = G => {
    const s = est(G), J = Q.jeito(G); if (!vivo(G) || !J || ry(G) || (cond && !cond(G, s))) return null;
    const c = setup ? setup(G, s) : {}; if (!c) return null;
    if (o.luto) return c;
    const d = dono(G); if (d) c.d = d; else if (pedeDono(J[campo])) return null;
    return c;
  };
  const e = B.ev({ id: 'in_j_' + k, min, max, p, once: true, cor: o.nova ? false : 3, icon: '🏠', cond: G => !!vale(G), setup: vale,
    fx: (G, c) => { S('hap', o.luto ? 1 : 2); const J = Q.jeito(G); return { t: tx(J[campo], c), c: o.luto ? '' : 'good' }; } });
  EVS.push(e.id);
};
jl('teen', 12, 17, 0.3, 'te');
// a casa que era da família é o endereço de sempre: não tem primeira noite
const daFamilia = G => { const h = G.home && (G.assets || []).find(a => a.uid === G.home); return !!(h && h.fam); };
// a primeira noite sai uma vez só, contada por um dos três: a casa (in_j_sai), o eco dos quarenta minutos (in_e_sozinho) ou a cena de young.js
Q.jaNoite = (G, eu) => ['in_j_sai', 'in_e_sozinho', 'ya_primeira_noite'].some(k => k !== eu && G.evDone[k] != null);
// o ano em que a casa própria (ou o primeiro aluguel) começou
B.on('year', G => { if (G.in && !G.in.old && id(G) >= 18 && G.in.k && G.in.k.cp == null && vivo(G) && casaPropria(G) && !daFamilia(G)) G.in.k.cp = G.year; }, 13);
Q.casaNova = G => { const c = est(G).k.cp; return c != null && G.year === c && casaPropria(G); };
jl('sai', 18, 60, 0.8, 'sa', G => Q.casaNova(G) && !Q.jaNoite(G, 'in_j_sai'), null, { nova: 1 });
jl('fil', 24, 70, 0.25, 'fi', null, () => { const k = um(B.kids().filter(x => x.age >= 4 && x.age <= 11)); return k ? { k, n: k.age } : null; });
jl('velho', 66, 110, 0.14, 've');
jl('luto', 6, 110, 0.85, 'lu', (G, s) => { if (s.lp) return false; dono(G); const p = s.dm && G.npcs.find(x => x.id === s.dm); return !!p && p.deathYear != null && G.year - p.deathYear <= 2 && G.year > p.deathYear && (s.j !== 'quieta' || (!!s.k.y2 && G.evDone.dz_carteira == null)); }, (G, s) => ({ d: G.npcs.find(x => x.id === s.dm) }), { luto: 1, nova: 1 });

// que casa vai ser a sua? o jeito escolhido passa para o herdeiro
Q.pop({ id: 'casa', adulto: 1, min: 22, max: 52, p: 0.12, ic: '🏠', t: 'Que casa é esta',
  cond: G => !ry(G) && !!Q.jeito(G) && !est(G).jc && casaPropria(G) && B.kids().some(k => k.age >= 2 && k.age <= 7),
  setup: G => { const k = um(B.kids().filter(x => x.age >= 2 && x.age <= 7)); return k ? { k, j: Q.jeito(G).t, w: JE[Q.jeito(G).op].t } : null; },
  x: '{k.} parou no meio da sala e olhou em volta, como quem decora o lugar. Você cresceu na casa {j}. Esta aqui também vai ser lembrada por alguma coisa.',
  c: [
    ['Deixar igual àquela', 'hap4 k3', '{k.} já faz igualzinho. É a casa {j}, segunda edição.', { fx: G => { est(G).jc = est(G).j; } }],
    ['Fazer tudo ao contrário', 'hap2 k3', 'Você jurou fazer diferente e fez: a sua é a casa {w}. {k.} acha que todas são assim.', { fx: G => { est(G).jc = Q.jeito(G).op; } }],
    ['Deixar {k.} decidir', 'hap3 k6', (G, c) => { const L = JK.filter(x => x !== est(G).j && (br(G) || !JE[x].br)), j = um(L); est(G).jc = j; return `{k.} levou a tarefa a sério. Em um mês, a sua virou a casa ${JE[j].t}. Ninguém sabe como.`; }]
  ] });

// ======================================================================
// 2. O AMIGO IMAGINÁRIO
// d: quem é · o: opiniões · v: o que ele faz ao voltar (o texto da surpresa)
// ======================================================================
const AMI = Q.AMI = {
  pipoca: { n: 'Zé Pipoca', g: 'm', ic: '🍿', d: 'mora dentro do lustre e só bebe suco de uva',
    o: ['Zé Pipoca acha que a lua é um lustre mal instalado. Deu nota quatro.', 'Zé Pipoca não quis descer pro jantar. Disse que, lá de cima, a sopa parece triste.', 'Zé Pipoca viu do lustre onde escondem os biscoitos. Cobrou metade pela informação.', 'A lâmpada da sala queimou, e Zé Pipoca passou dois dias sem falar com ninguém.', 'Zé Pipoca é contra guarda-chuva. Diz que é um lustre que desistiu.', 'Derramaram suco de uva no tapete. “Só tinha você na sala”, disseram. “E eu”, disse Zé Pipoca, ofendido.'],
    v: 'Ele olhou pro teto, procurando o lustre, e fez uma careta pra lâmpada nova. “Reformaram a minha casa e ninguém me avisou.”' },
  nuvem: { n: 'Dona Nuvem', g: 'f', ic: '🚌', d: 'tem 900 anos e dirige um ônibus invisível',
    o: ['Dona Nuvem buzinou a manhã inteira. Você explicou que era o ônibus. Ninguém quis o lugar na janela.', 'Dona Nuvem conheceu os dinossauros. Disse que eram uns mal-educados no ponto.', 'Segundo Dona Nuvem, gente grande é criança que perdeu o ponto.', 'Dona Nuvem multou o seu triciclo por estacionar no corredor. Três balas.', 'Dona Nuvem só aceita passagem em bala. De uva, não.', 'Dona Nuvem reclamou que em novecentos anos ninguém deu lugar pra ela sentar. Você levantou.'],
    v: '“Trânsito”, disse ela, pendurando o quepe no encosto. “{y} anos de trânsito.”' },
  trovao: { n: 'Tonico Trovão', g: 'm', ic: '🦁', d: 'é um leão vegetariano com medo de borboleta',
    o: ['Uma borboleta entrou na cozinha. Você ficou na frente do Tonico Trovão até ela sair.', 'Tonico Trovão comeu o seu brócolis inteiro. Ninguém acreditou, nem quando você mostrou a juba.', 'Tonico Trovão acha o zoológico um absurdo. “E nem tem salada.”', 'Tonico Trovão não gosta que chamem o gato do vizinho de felino. Diz que é preciso merecer.', 'Tonico Trovão dorme do lado da porta, por segurança. O lado da janela é seu, por causa das borboletas.', 'Tonico Trovão rugiu, e a casa inteira tremeu. Disseram que foi um caminhão.'],
    v: '“Tem borboleta aqui?”, foi a primeira coisa que ele perguntou. Você olhou atrás da cortina, como antigamente, e disse que não.' },
  lulu: { n: 'Lulu Lagartixa', g: 'f', ic: '🦎', d: 'anda pelo teto e sabe a resposta de tudo',
    o: ['“Por que gente grande suspira quando senta?” Foi a única pergunta que Lulu Lagartixa não soube responder.', 'Lulu Lagartixa sabe pra onde vão as meias. Disse que você não está {pronto|pronta} pra essa conversa.', 'Lulu Lagartixa explicou que o chão é só o teto de quem mora embaixo.', 'Você perguntou pra Lulu Lagartixa quanto é sete vezes oito. “Depende de quem pergunta”, disse ela, do teto.', 'Lulu Lagartixa avisou que ia chover. Choveu. Ela passou a semana impossível.', 'Lulu Lagartixa corrigiu a tia da escolinha três vezes, baixinho. Só você ouviu, e só você riu.'],
    v: 'Ela desceu do teto de costas, com cuidado. “Descobri por que gente grande suspira quando senta”, disse. Sentou. E suspirou.' },
  bigorna: { n: 'Doutor Bigorna', g: 'm', ic: '🩺', d: 'é médico de brinquedo e cobra a consulta em biscoito',
    o: ['Doutor Bigorna examinou a família inteira no almoço. Diagnóstico geral: falta de sobremesa.', 'Doutor Bigorna receitou três pulos na poça depois das refeições. Você seguiu o tratamento à risca.', 'Doutor Bigorna encostou o ouvido na geladeira e pediu silêncio. “Ela ronca porque está triste.”', 'Doutor Bigorna atende por ordem de chegada. Só tinha você, e mesmo assim demorou.', 'Doutor Bigorna aumentou a consulta pra dois biscoitos. “É o plano”, explicou.', 'Você ralou o joelho. Doutor Bigorna olhou, pensou e disse que ia ficar uma cicatriz ótima.'],
    v: 'Ele encostou o estetoscópio de plástico no seu peito e ficou um tempão ouvindo. “Está tudo aí”, disse. “São dois biscoitos.”' },
  pacoca: { n: 'Princesa Paçoca', g: 'f', ic: '👑', d: 'governa o fundo do quintal e odeia banho',
    o: ['Princesa Paçoca te nomeou {ministro|ministra} da Lama. Você tomou posse na hora, de roupa nova.', 'Princesa Paçoca decretou feriado de banho. A decisão foi ignorada pelos adultos.', 'Princesa Paçoca governa do tanque até o varal. As formigas pagam imposto em açúcar.', 'Princesa Paçoca mandou prender o regador. Ele “já sabe o que fez”.', 'Princesa Paçoca perguntou por que varrem o quintal, se a terra mora lá.', 'Princesa Paçoca não fala com visita. Visita fala com princesa, se for chamada.'],
    v: 'Terra até o cotovelo, coroa torta. “O reino está uma vergonha”, disse ela, olhando em volta. “Mas conservaram {o ministro|a ministra}.”' },
  bigode: { n: 'Seu Bigode', g: 'm', ic: '🎩', d: 'usa cartola e só come biscoito recheado',
    o: ['Seu Bigode separa o biscoito, come o recheio e devolve as duas partes pra lata. Quem leva a fama é você.', 'Seu Bigode tira a cartola pro cachorro do vizinho, pro poste e pro carteiro, nessa ordem.', 'Seu Bigode acha falta de educação dormir antes das visitas. Você tentou explicar isso às onze da noite.', 'Seu Bigode espera que abram a porta pra ele. A família já abre sem perceber.', 'Seu Bigode disse que o jantar estava magnífico. Era macarrão com salsicha.', 'Dentro da cartola do Seu Bigode cabem um guarda-chuva, dois sapatos e uma pessoa pensando.'],
    v: 'Ele tirou a cartola. Dentro tinha meio biscoito, com o recheio inteiro. “Guardei a sua parte.”' },
  meia: { n: 'Capitão Meia', g: 'm', ic: '🧦', d: 'é um pirata de um pé só que procura o par',
    o: ['Capitão Meia diz que a máquina de lavar é um redemoinho. Três tripulantes sumiram só este mês.', 'Capitão Meia desenhou um mapa do tesouro no verso da conta de luz. O X fica embaixo da sua cama.', 'Capitão Meia não pisa no tapete azul. “Tubarão”, explicou.', 'Capitão Meia votou contra o banho. Pirata já tem o mar.', 'Capitão Meia interrogou a gaveta de meias da família inteira. Ninguém abriu o bico.', 'Capitão Meia diz que todo mundo é metade de um par, e que o difícil é a lavanderia.'],
    v: 'Ele mostrou os pés: duas meias, uma de cada cor. “Achei”, disse. “Demorei porque estava procurando uma igual.”' },
  quarta: { n: 'Dona Quarta-Feira', g: 'f', ic: '🗓️', d: 'só aparece às quartas e fala mal dos outros dias',
    o: ['Dona Quarta-Feira chegou, sentou e começou pela segunda. Hoje foi uma hora e meia só de segunda.', 'Dona Quarta-Feira diz que o domingo é bonito, mas falso.', 'Você perguntou onde Dona Quarta-Feira fica nos outros dias. “Na fila”, disse ela.', 'Caiu um feriado na quarta. Dona Quarta-Feira veio de brinco.', 'Dona Quarta-Feira trouxe um bolo invisível e reclamou que a quinta nunca traz nada.', 'Às quartas, a cadeira dela fica livre. Na terça ainda sentam, mas com respeito.'],
    v: 'Você conferiu no calendário: era quarta-feira. “Eu vim toda semana”, disse ela. “Você é que andava com muita segunda.”' },
  ninguem: { n: 'Seu Ninguém', g: 'm', ic: '🕴️', d: 'usa terno e assume a culpa de tudo',
    o: ['“Quem comeu o último pedaço?” “Ninguém”, você respondeu. Seu Ninguém confirmou com a cabeça, de boca cheia.', 'Seu Ninguém assumiu o copo quebrado, a torneira aberta e o desenho no sofá. É um homem muito digno.', '“Com quem você está falando?” “Com Ninguém.” Foi a conversa mais honesta da semana.', 'Perguntaram quem queria lavar a louça. Ninguém se ofereceu. Lavou mal.', 'Seu Ninguém anda com uma pasta de couro. Dentro estão todos os seus crimes, assinados por ele.', 'Você ficou de cama, e Ninguém dormiu no chão do seu quarto. De manhã, tinha uma marca no tapete.'],
    v: '“Quem está aí?”, você perguntou, no escuro. “Ninguém”, disse a voz. Você acendeu a luz, e era.' },
  bete: { n: 'Astronauta Bete', g: 'f', ic: '👩‍🚀', d: 'está na Terra só até consertarem o foguete',
    o: ['Astronauta Bete acha a Terra boa, mas pesada.', 'Astronauta Bete perguntou de novo se o foguete ficou pronto. Você disse que faltava uma peça. Era a tampa da panela.', 'Astronauta Bete anda pelo corredor em câmera lenta. Agora você também, e ninguém chega na hora a lugar nenhum.', 'Astronauta Bete escreveu pra base: “São grandes, fazem barulho e choram no banheiro. A unidade pequena é confiável.”', 'Você olhou o céu com Astronauta Bete até o pescoço doer. “É ali”, disse ela, apontando pra uma janela acesa.', 'Astronauta Bete provou gelatina e tentou respirar dentro.'],
    v: 'Ela estava com o capacete embaixo do braço. “O foguete ficou pronto”, disse. “Tem um lugar sobrando. Mas não tem pressa nenhuma.”' }
};
const imag = f => ({ first: AMI[f.i].n, g: AMI[f.i].g, im: 1 });
const amiVivo = G => { const a = est(G).a; return a && AMI[a.i] && !a.x ? a : null; };
Q.ami = G => est(G).a || null;

Q.pop({ id: 'ami', fixo: 1, min: 3, max: 6, p: 0.2, ic: '🪑', dx: 'Amigo imaginário', t: 'A cadeira vazia', ry: 1,
  cond: G => !est(G).a && !(G.inf && G.inf.ami),
  setup: G => {
    const s = est(G), L = Object.keys(AMI).filter(k => !s.av || s.av.i !== k), n = B.fresco ? () => B.fresco('in_am', L.map((_, i) => i)) : () => B.rand(0, L.length - 1);
    const a = s.av && AMI[s.av.i] ? s.av.i : L[n()]; let b = L[n()]; for (let i = 0; i < 6 && b === a; i++) b = um(L);
    const par = s.av && B.npcs(s.av.de)[0];
    return { a1: a, a2: b, n1: AMI[a].n, n2: AMI[b].n, q1: s.av && s.av.i === a ? `que diz que já conhecia ${s.av.de === 'mae' ? 'a sua mãe' : 'o seu pai'}` : 'que ' + AMI[a].d, q2: 'que ' + AMI[b].d };
  },
  x: 'Hora do almoço. Tem alguém na cadeira vazia da cozinha, com as mãos no colo, esperando ser apresentado. Só você está vendo.',
  c: [
    ['{n1}, {q1}', 'hap5', (G, c) => chega(G, c.a1), { c: 'good' }],
    ['{n2}, {q2}', 'hap5', (G, c) => chega(G, c.a2), { c: 'good' }],
    ['Era só a cadeira', 'int1', 'Você olhou de novo. Era só a cadeira. Mas alguém tinha mexido no arroz.']
  ] });
const chega = (G, i) => {
  const s = est(G), A = AMI[i], her = s.av && s.av.i === i; s.a = { i, v: id(G) };
  if (G.inf && typeof G.inf === 'object') G.inf.ami = { n: A.n, g: A.g, d: A.d };
  B.memory(`Conheceu ${A.n}`, A.ic);
  if (her) return `Você apresentou ${A.n} pra mesa toda. ${cap(quem(B.npcs(s.av.de)[0]) || 'Alguém')} parou com a colher no ar e perguntou que roupa ${gp(A, 'ele', 'ela')} estava usando.`;
  return diz('chega', [
    `“Este lugar está ocupado”, você avisou. Desde então, a família põe um prato a mais e pede licença antes de sentar perto.`,
    `Você apresentou ${A.n} pra mesa toda. Uma pessoa deu a mão pro ar, por educação. Errou por meio metro.`,
    `${A.n} almoçou com vocês e ficou. A família achou que era fase. ${A.n} achou o mesmo da família.`
  ], {});
};
Q.opiniao = G => { const a = amiVivo(G); return a ? tx(B.freshPick('in_op_' + a.i, AMI[a.i].o), {}) : ''; };
B.evCap(B.ev({ id: 'in_ami_op', min: 3, max: 8, p: 0.55, cor: 3, icon: '🪑', cond: G => crianca(G) && !!amiVivo(G) && est(G).a.v < id(G), fx: G => { S('hap', 1); return Q.opiniao(G); } }), { cd: 1, max: 3 });
Q.dia('ami_prato', 4, 7, ['{R} esqueceu de pôr o prato {de im}. Você não disse nada, só parou de comer. O prato apareceu.', '“{im} pode dormir aqui hoje?”, você perguntou. {R} disse que sim, mas que era pra apagar a luz cedo, os dois.', '{R} contou pra uma amiga, no telefone, que {im} tinha passado mal com a sopa. Você ouviu e achou bonito {ele r} se preocupar.'], { cond: G => !!amiVivo(G), p: 0.3, e: 'r2' });
Q.pop({ id: 'guarda', fixo: 1, min: 5, max: 8, p: 0.4, ic: '🎁', dx: 'Um pedido a {im}', t: 'Guarda pra mim', ry: 1, cond: G => !!amiVivo(G) && est(G).a.v < id(G),
  x: '{im} perguntou se você tem alguma coisa que não cabe mais no bolso. “Eu guardo”, disse. “Quando precisar, é só me pedir de volta.”',
  c: [
    ['O medo do escuro', 'hap4', 'Você entregou o medo com as duas mãos. {im} dobrou, dobrou de novo e guardou. Naquela noite, a luz do corredor ficou apagada.', { fx: G => { est(G).a.g = 'medo'; } }],
    ['Um segredo', 'hap2', 'Você cochichou no ouvido {de im}. {Ele im} ficou {im:sério|séria}, fez que sim e nunca contou. Nem pra gente.', { fx: G => { est(G).a.g = 'segredo'; } }],
    ['A melhor bolinha de gude', 'hap2 karma1', 'Era a azul, com um risco branco dentro. {im} fechou a mão. Mais tarde você procurou a bolinha pela casa toda, por garantia. Não estava em lugar nenhum.', { fx: G => { est(G).a.g = 'bolinha'; } }]
  ] });
// some um dia, e quem repara é outra pessoa
Q.some = G => {
  const s = est(G), a = s.a, A = AMI[a.i], r = um(resp(G)), im = imag(a); a.x = id(G);
  if (G.inf && G.inf.ami) G.inf.ami.x = id(G);
  return { t: diz('some', r ? [
    '{R} guardou a cadeira a mais e perguntou por onde andava {im}. Você demorou pra lembrar de quem {ele r} estava falando.',
    '“Ponho o prato {de im}?”, perguntou {r}. Você disse “hoje não”, sem tirar o olho da TV. Foi assim que terminou.',
    'Uma visita sentou na cadeira {de im}. A família prendeu a respiração e olhou pra você. Você pediu o sal.'
  ] : ['Faz um mês que ninguém fala com {im}. Você percebeu hoje, amarrando o tênis, e foi pra escola.'], { r, im }), c: '' };
};
B.ev({ id: 'in_ami_some', min: 7, max: 11, icon: '🪑', once: true, cor: false, cond: G => crianca(G) && !!amiVivo(G) && est(G).a.v < id(G), fx: G => Q.some(G) });
{ const e = B.EVENTS[B.EVENTS.length - 1]; Object.defineProperty(e, 'p', { configurable: true, enumerable: true, get: () => { const a = B.G && B.G.me ? B.G.me.age : 0; return a <= 7 ? 0.25 : a === 8 ? 0.5 : 0.95; } }); }
// passou da idade com ele por perto (ano cheio): some em silêncio, sem linha
B.on('year', G => { if (vivo(G) && id(G) === 12 && G.in && G.in.a && !G.in.a.x) { G.in.a.x = 11; if (G.inf && G.inf.ami) G.inf.ami.x = 11; } }, 12);

// ---------- a surpresa: mais uma vez, muito depois ----------
const fatos = G => { const ruim = /faleceu|imaginári|Conheceu|Fez 18|primeiros passos|Festa de 1|:|\d{3}|pres[oa]\b|prisão|cadeia|condenad|traiç|traíd|matou|hospital|enterr|abort|Tornou-se|benefício/i, verbo = /^\S+(ou|eu|iu|ez|oi|eve)(-se)?\s/; const L = (G.moments || []).filter(m => m && m.t && !ruim.test(m.t) && m.t.length <= 52 && verbo.test(m.t) && !/[“”"]/.test(m.t) && m.age >= 6); if (L.length < 2) return null; const n = L.length, p = [L[Math.floor(n * 0.15)], L[Math.floor(n * 0.5)], L[n - 1]].filter((x, i, a) => a.indexOf(x) === i); return p.map(m => m.t.replace(/[.!]+$/, '')).join('. ') + '.'; };
const VOLTA = { id: 'ami_volta', adulto: 1, min: 62, max: 110, ic: '🪑', dx: 'O amigo imaginário voltou', t: 'A cadeira vazia',
  cond: G => { const a = G.in && G.in.a; return !!(a && a.x && !a.b && AMI[a.i]); },
  setup: G => { const a = est(G).a; const n = um(B.npcs('neto').filter(x => x.age >= 2 && x.age <= 8)) || null; return Object.assign({ im: imag(a), y: id(G) - a.x, vf: AMI[a.i].v, g: a.g || '' }, n ? { n } : {}); },
  x: (G, c) => `Hora do jantar. Tem alguém na cadeira vazia da cozinha, com as mãos no colo. Só você está vendo. É {im}, que não vinha há {y} anos e não mudou nada.\n\n${c.vf}`,
  c: [
    ['Pedir de volta o que {ele im} guardou', 'hap12', (G, c) => fecha(G, {
      medo: '{im} abriu a mão. O medo do escuro tinha ficado do tamanho de um grão de arroz. “Encolheu sozinho”, disse {ele im}. Você não quis de volta. {Ele im} soprou.',
      segredo: '“Nunca contei”, disse {im}. Você já nem lembrava qual era. {Ele im} cochichou no seu ouvido, e você riu até perder o ar.',
      bolinha: '{im} pôs na mesa a bolinha azul, com o risco branco dentro, ainda morna da mão. Quando você levantou os olhos, a cadeira estava vazia. A bolinha continua na mesa.'
    }[c.g]), { cond: (G, c) => !!c.g }],
    ['Perguntar se {ele im} viu tudo', 'hap12', (G, c) => { const f = fatos(G); return fecha(G, f ? `“Vi”, disse {im}, contando nos dedos. “${f}” Fez uma pausa. “Faltou brincar mais. De resto, foi bom.”` : '“Vi”, disse {im}. “Faltou brincar mais. De resto, foi bom.”'); }],
    ['Pôr mais um prato', 'hap12', (G, c) => fecha(G, c.n ? 'Você pôs o prato, o copo e o guardanapo. {n.} estava na porta, olhando. Entrou, puxou a própria cadeira e perguntou pra {im} se era pra apagar a luz.' : 'Você pôs o prato, o copo e o guardanapo, e jantaram sem pressa. {im} achou a sopa menos triste do que se lembrava.')]
  ] };
const fecha = (G, t) => {
  const s = est(G), a = s.a, A = AMI[a.i]; a.b = id(G); s.e.push(['ami', a.v, id(G)]);
  B.memory(`${A.n} apareceu mais uma vez`, '🪑');
  return t + (/continua na mesa|apagar a luz/.test(t) ? '' : ' De manhã, a cadeira estava puxada pra trás, como faz quem se levanta com educação.');
};
{ const e = Q.pop(VOLTA); Object.defineProperty(e, 'p', { configurable: true, enumerable: true, get: () => { const G = B.G; if (!G || !G.me) return 0; const a = G.me.age; return (a < 68 ? 0.1 : a < 75 ? 0.28 : 0.5) + (a >= 66 && G.me.hea < 40 ? 0.25 : 0); } }); }
Q.ECO.ami = 'Quem sentava na cadeira vazia';

// ======================================================================
// 3. O QUE JÁ EXISTIA: um amigo imaginário só, nada dobrado, ninguém ressuscitado
// ======================================================================
const EV = k => B.EVENTS.find(e => e && e.id === k);
const veto = (k, f) => { const e = EV(k); if (!e || e._in) return; const c0 = e.cond; e._in = true; e.cond = function (G) { return !f(G) && (!c0 || c0.apply(this, arguments)); }; };
const novaInf = G => !!(G && G.in && !G.in.old);
for (const k of ['k_amigo_imaginario', 'if_amigo', 'ph_fb17']) veto(k, novaInf);
veto('if_amigo_tchau', G => novaInf(G) && !!G.in.a);
(B.tarde || (f => f()))(() => veto('s2_imaginario_1', G => !!(G.in && G.in.a) || G.evDone.in_ami != null)); // quem respondeu “era só a cadeira” também não teve amigo imaginário
// o mesmo assunto uma vez só por vida
const PARES = [['k_dever_casa', 'sc_dever_cachorro'], ['hol_cosme_kid', 'rz_k_saquinho_doce'], ['k_gincana', 'sc_soletrando'], ['sc_quadrilha_par', 'k_festa_junina'], ['k_excursao', 'sc_zoologico'], ['k_dia_das_maes', 'sc_dia_maes_palco'], ['k_prova_surpresa', 'sc_substituto']];
for (const [a, b] of PARES) { veto(a, G => novaInf(G) && G.me.age < 12 && G.evDone[b] != null); veto(b, G => novaInf(G) && G.me.age < 12 && G.evDone[a] != null); }
// as cenas de escola e de calendário que dominavam dos 5 aos 11 abrem espaço para as novas (a conta de popups do ano fica como estava)
const MENOS = 0.45;
for (const e of B.EVENTS) {
  if (!e || !e.choices || !/^(k_|sc_|rz_|if_)/.test(e.id) || (e.max == null ? 130 : e.max) > 17) continue;
  let p0 = e.p; if (typeof p0 !== 'number') continue; const g0 = (Object.getOwnPropertyDescriptor(e, 'p') || {}).get, le = () => (g0 ? g0.call(e) : p0); // chance que é função continua função (o dente de leite tinha ficado em zero)
  Object.defineProperty(e, 'p', { configurable: true, enumerable: true, set: v => { p0 = v; }, get: () => { const G = B.G, p = le(); return typeof p === 'number' && G && G.me && G.me.age >= 5 && G.me.age < 12 && novaInf(G) ? p * MENOS : p; } });
}
// dos 5 aos 11, no máximo uma dessas por ano: a segunda cena do ano, se houver, é do quintal (ou capítulo de história)
{
  const f0 = B.fireEvent;
  B.fireEvent = function (e, force) {
    const G = B.G, conta = !force && e && e.choices && !e.chain && G && G.yr && G.me && G.me.age >= 5 && G.me.age < 12 && novaInf(G) && !/^in_/.test(e.id);
    if (conta && G.yr.in_v >= 1 && (e.p == null ? 0.05 : e.p) < 0.4) return false;
    const r = f0.apply(this, arguments); if (conta && r) G.yr.in_v = (G.yr.in_v || 0) + 1; return r;
  };
}
// avó que não existe (ou já morreu) não assiste à peça, não grava o auto de Natal e não costura abacaxi
const semAvo = () => !B.npcs('avo').some(p => p.g === 'f');
const troca = (k, L) => {
  const e = EV(k); if (!e || !e.choices || e._inT) return; e._inT = true;
  const muda = t => (typeof t === 'string' && semAvo() ? L.reduce((x, [a, b]) => x.split(a).join(b), t) : t);
  for (const ch of e.choices) {
    if (typeof ch.t === 'string') { const t0 = ch.t; if (L.some(([a]) => t0.includes(a))) ch.t = () => muda(t0); }
    if (ch.fx) { const f0 = ch.fx; ch.fx = function () { const r = f0.apply(this, arguments), m = z => (typeof z === 'string' ? muda(z) : z && z.t ? Object.assign({}, z, { t: muda(z.t) }) : z); return r && r.then ? r.then(m) : m(r); }; }
  }
};
troca('k_peca_escola', [['A crítica (sua avó)', 'A crítica (uma mãe da primeira fila)']]);
troca('hol_natal_auto_escola', [['Sua avó gravou tudo de pé numa cadeira', 'Sua família gravou tudo de pé nas cadeiras'], ['Sua avó', 'Sua família'], ['sua avó', 'sua família']]);
troca('k_carnaval_fantasia', [['Abacaxi costurado pela avó', 'Abacaxi costurado em casa']]);
// a creche tem um nome só
{ const e = EV('k_creche'); if (e && typeof e.text === 'string') { const t0 = e.text; e.text = G => (G.edu && G.edu.school && B.sys.school && B.sys.school.na ? t0.replace('na escolinha Pequenos Bobinhos', B.sys.school.na(G.edu.school)) : t0); } }
// dinheiro de criança é de criança: conta de adulto (veterinário, conserto) quem paga é a família
{
  const m0 = B.money;
  B.money = d => { const G = B.G; if (d < 0 && G && G.me && G.me.age < 12 && !G.dead) d = -Math.min(-d, Math.max(0, G.money)); return m0(d); };
  const e = EV('pt_idoso'), ch = e && e.choices && e.choices[0];
  if (ch && ch.fx) { const f0 = ch.fx; ch.fx = function (G, c) { if (G.me.age >= 14) return f0.apply(this, arguments); c.p.maxAge = (c.p.maxAge || 14) + 2; B.bond(c.p, 10); S('karma', 2); return { t: `Você pediu, e ${pais(G).t} ${pais(G).pl ? 'pagaram' : 'pagou'}: rampinha, caminha macia e remédio na hora certa. Você ficou com o cargo de lembrar a hora.`, c: 'good' }; }; }
}

// ======================================================================
// 4. A TELA
// ======================================================================
const UI = () => B.ui;
const OUVE = ['“Não pode ser hereditário, porque da minha família é que não veio.”', '“Eu disse que não estava bravo. Aí fiquei.”', '“Se perguntarem, a gente comprou na promoção.”', '“Ele tem os olhos do vizinho, mas a gente nunca comentou isso com o vizinho.”', '“Quando crescer, eu conto. Se eu lembrar.”', '“Ninguém avisa que cansa tanto. Avisam, mas a gente estava cansado e não ouviu.”', '“O presente fica no porta-malas até sábado.” Você não respirou até sábado.', '“Está muito quieto.” Pausa. “Está quieto demais.” Você continuou quieto demais.', '“Se eu pudesse voltar atrás, comprava o sofá azul.”', '“Onde será que essa criança se enfiou?”, com voz de quem sabe.'];
OUVE.splice(3, 1);
const LUG = ['Embaixo da mesa', 'Dentro do guarda-roupa', 'Atrás da cortina'];
const esconde = () => {
  const G = B.G; if (!B.limit('in_esc', 1)) return { t: 'Você já ouviu bastante por este ano.', icon: '🤫' };
  S('hap', 2); S('int', 1);
  const f = B.freshPick('in_ouve', OUVE).replace(/quieto demais\.$/, `quiet${B.o()} demais.`);
  return { t: `Do seu esconderijo dá pra ouvir a casa. Hoje foi: ${f}`, icon: '🤫', keep: true };
};
const conversa = () => {
  const G = B.G, a = amiVivo(G); if (!a) return null;
  if (!B.limit('in_conv', 2)) return { t: `${AMI[a.i].n} disse que por hoje já deu opinião demais.`, icon: AMI[a.i].ic };
  if (B.used('in_conv') === 1) S('hap', 2);
  return { t: Q.opiniao(G), icon: AMI[a.i].ic, keep: true };
};
Q.view = () => {
  const G = B.G, s = est(G), J = Q.jeito(G), items = [], act = f => () => UI().act(f);
  s.k.vq = G.year;
  if (Q.itensRua) items.push(...Q.itensRua(G));
  items.push({ h: 'Dentro de casa' });
  const a = s.a && AMI[s.a.i];
  if (a && !s.a.x) items.push({ icon: a.ic, t: a.n, s: B.cap(a.d), fn: act(conversa) });
  else if (a && id(G) - s.a.x <= 1) items.push({ icon: '🪑', t: 'Uma cadeira vazia', s: 'Ninguém lembra por que ela fica na cozinha', dis: true });
  const e = s.m.esc; if (e) items.push({ icon: '🫥', t: 'Seu esconderijo', s: `${LUG[e[1]] || LUG[0]} · ${B.used('in_esc') ? 'a casa está calada' : 'dá pra ouvir os adultos'}`, dis: !!B.used('in_esc'), fn: act(esconde) });
  items.push({ icon: '😫', t: 'Fazer birra por um brinquedo', s: B.used('tantrum') ? 'Uma por ano já é bastante' : 'Funciona dia sim, dia não', dis: !!B.used('tantrum'), fn: act(B.sys.acts.tantrum) });
  if (J && !ry(G) && s.k.y1 != null) items.push({ note: B.esc(`${J.ic} A sua é a casa ${J.t}.`) });
  return { title: 'Quintal', items };
};
B.addMenu('acts', { id: 'in_quintal', min: 3, max: 11, grupo: 'passa',
  item: G => { const s = est(G), a = amiVivo(G), f = Q.febre && id(G) >= 5 ? Q.febre(G) : null;
    return { icon: '🪁', t: 'Quintal', s: f ? `A febre da rua: ${f.n.toLowerCase()}` : a ? `${AMI[a.i].n} está na cozinha` : 'Brincar, se esconder e fazer birra', hot: !!f && !B.used('in_rua'), go: true, busca: 'rua brincar brincadeira bolinha de gude pipa esconde-esconde pique amigo imaginário birra esconderijo', fn: () => UI().push(Q.view) }; } });
// a birra mora aqui dentro agora: Ações não cresce
{ const X = B.sys.acts, v0 = X && X.view; if (v0) X.view = function () { const v = v0.apply(this, arguments); try { const a = B.G.me.age; if (v && Array.isArray(v.items) && a >= 3 && a < 12 && !B.G.prison) v.items = v.items.filter(x => !(x && x.k === 'birra')); } catch (e) { } return v; }; }
if (B.sys.descoberta) B.sys.descoberta.add({ id: 'in', de: ['acts', 'in_quintal'], tela: /^Quintal$/, ja: G => !!(G.in && G.in.k && G.in.k.vq), ok: G => (id(G) >= 5 && id(G) <= 10 ? 3 : 0),
  t: [
    () => '🪁 Da janela dá pra ouvir a rua escolhendo time. Estão em número ímpar.',
    G => (Q.febre ? `🪁 A febre do momento na rua é ${Q.febre(G).n.toLowerCase()}. Já tem gente boa. Ninguém ainda viu você jogar.` : ''),
    G => { const p = um(amigos(G)); return p ? `🪁 ${p.first} gritou o seu nome no portão. Três vezes, com intervalo, como manda o costume.` : ''; }
  ] });

// ======================================================================
// 5. TELA DE MORTE: o que voltou da infância e a cadeira
// ======================================================================
B.css(`.in-fio{list-style:none;margin:0;padding:0;text-align:left}.in-fio li{display:flex;gap:10px;align-items:baseline;padding:7px 2px;border-bottom:1px solid rgba(255,255,255,.12);line-height:1.35}.in-fio li:last-child{border:0}.in-fio b{flex:1;font-weight:700}.in-fio span{opacity:.75;font-size:13.5px;white-space:nowrap}.in-cad{text-align:left;line-height:1.5;margin:0}`);
B.DEATH.push({ id: 'in_fios', order: 38, html: G => {
  const s = G.in; if (!s || !Array.isArray(s.e) || !s.e.length) return '';
  const L = s.e.slice(-6).filter(x => Q.ECO[x[0]]); if (!L.length) return '';
  return `<h4>O que voltou da infância</h4><ul class="in-fio">${L.map(x => `<li><b>${B.esc(Q.ECO[x[0]])}</b><span>aos ${x[1]} e aos ${x[2]}</span></li>`).join('')}</ul>`;
} });
B.DEATH.push({ id: 'in_cadeira', order: 26, html: G => {
  const a = G.in && G.in.a; if (!a || !AMI[a.i] || G.me.age < 14) return '';
  const n = AMI[a.i].n;
  return `<p class="in-cad">🪑 ${B.esc(a.b ? `No velório, puseram uma cadeira a mais na primeira fila. Ela passou o tempo todo vazia. Na hora de recolher, estava quente. ${n} já tinha ido.` : `No velório, sobrou uma cadeira vazia na primeira fila. Três pessoas foram sentar, pediram licença e escolheram outra. ${n} agradeceu.`)}</p>`;
} });

Object.assign(Q, { est, tx, diz, um, gp, tr, br, ry, vivo, crianca, cuid, avos, resp, pet, amigos, quem, pais, casaPropria, marca, volta, amiVivo, imag, chega, id });
})();
