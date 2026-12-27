/* BoboLife — ZapZap: grupos de conversa da vida (família, amigos, trabalho, condomínio, pais da escola) e o chat do casal (prefixo zap_) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const Z = B.sys.zap = {};
const UI = () => B.ui;
const MAXM = 40;   // mensagens guardadas por conversa (save pequeno)
const LIM = 3;     // respostas rápidas por conversa por ano

// =====================================================================
// CSS
// =====================================================================
B.css(`
.zap-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 10px;padding:12px 16px;border-radius:var(--r);background:#0f8277;color:#fff}
.zap-hd b{font:700 24px/1 var(--f-t);letter-spacing:-.5px}
.zap-hd b span{color:var(--sun)}
.zap-hd small{font-size:12px;font-weight:800;text-align:right;line-height:1.3;opacity:.92}
.zap-mem{font-size:12px;font-weight:700;color:var(--tx2);text-align:center;margin:0 8px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zap-chat{display:flex;flex-direction:column;padding:8px 8px 12px;border-radius:var(--r);background-color:var(--bg2);background-image:radial-gradient(var(--line) 1.2px,transparent 1.7px);background-size:18px 18px;min-height:220px}
.zap-sys{display:flex;justify-content:center;margin:7px 0 3px}
.zap-sys span{max-width:88%;padding:3px 10px;border-radius:9px;background:var(--card);border:1px solid var(--line);color:var(--tx2);font-size:12px;font-weight:700;text-align:center;line-height:1.35}
.zap-day span{background:var(--line);border-color:transparent;color:var(--tx)}
.zap-lock span{background:light-dark(#fff4cc,#3a3322);border-color:transparent;color:light-dark(#6b5714,#ecd99a)}
.zap-m{display:flex;margin-top:6px}
.zap-m.zap-cont{margin-top:2px}
.zap-me{justify-content:flex-end}
.zap-b{max-width:84%;padding:5px 9px 4px;border-radius:4px 13px 13px 13px;background:var(--card);border:1px solid var(--line);color:var(--tx);font-size:14.5px;line-height:1.38;overflow-wrap:anywhere;text-align:left}
.zap-me .zap-b{border-radius:13px 4px 13px 13px;background:light-dark(#dcf8c6,#1e4a38);border-color:light-dark(#c3e8a8,#2b5f49)}
.zap-cont .zap-b{border-radius:13px}
.zap-n{display:block;font-size:12.5px;font-weight:800;line-height:1.25;margin-bottom:1px}
.zap-t{float:right;margin:5px 0 -2px 10px;font-size:11px;font-weight:700;color:var(--tx2);white-space:nowrap}
.zap-t i{font-style:normal;color:#34b7f1}
.zap-fw{display:block;font-size:12px;font-style:italic;color:var(--tx2)}
.zap-del{font-style:italic;color:var(--tx2)}
.zap-au{display:flex;align-items:center;gap:8px;min-width:180px;padding:2px 0}
.zap-play{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#0f8277;color:#fff;font-size:12px}
.zap-wave{flex:1;display:flex;align-items:center;gap:2px;height:22px;color:var(--tx2)}
.zap-wave i{display:block;width:3px;border-radius:2px;background:currentColor;opacity:.75}
.zap-dur{font-size:12px;font-weight:800;color:var(--tx2)}
.zap-tr{display:block;font-size:12.5px;color:var(--tx2);margin-top:2px}
.zap-st .zap-b{background:transparent;border-color:transparent;padding:0 2px}
.zap-emo{display:block;font-size:54px;line-height:1.1}
.zap-cap{display:block;max-width:170px;font-size:11.5px;font-weight:700;color:var(--tx2)}
.zap-ph{display:grid;place-items:center;width:210px;max-width:100%;height:128px;margin:2px 0 4px;border-radius:9px;font-size:54px;background:linear-gradient(135deg,var(--sun),var(--tom))}
.zap-lk{display:block;margin:2px 0 3px;padding:6px 9px;border-radius:8px;border-left:3px solid var(--teal);background:var(--bg2)}
.zap-lk b{display:block;font-size:13.5px}
.zap-lk small{display:block;font-size:12px;font-weight:700;color:light-dark(#0b6f66,#4fd0c5);text-decoration:underline}
.zap-rp{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:12px 0 2px}
.zap-r{min-height:40px;padding:7px 14px;border-radius:999px;background:var(--card);border:2px solid var(--line);color:var(--tx);font:600 14.5px var(--f-t);transition:transform .08s}
.zap-r:hover{border-color:var(--teal)}
.zap-r:active{transform:scale(.96)}
.zap-r.zap-out{color:var(--bad)}
.zap-r.zap-back{background:#0f8277;border-color:#0f8277;color:#fff}
.zap-r[disabled]{opacity:.45;pointer-events:none}
.zap-lim{text-align:center;font-size:12px;font-weight:700;color:var(--tx2);margin:6px 0 0}
.zap-c0{color:light-dark(#c2410c,#fdba74)}.zap-c1{color:light-dark(#0f766e,#5eead4)}.zap-c2{color:light-dark(#7c3aed,#c4b5fd)}.zap-c3{color:light-dark(#be185d,#f9a8d4)}
.zap-c4{color:light-dark(#1d4ed8,#93c5fd)}.zap-c5{color:light-dark(#15803d,#86efac)}.zap-c6{color:light-dark(#a16207,#fde047)}.zap-c7{color:light-dark(#b91c1c,#fca5a5)}
.zap-death{width:100%;max-width:420px;text-align:left;background:rgba(255,255,255,.07);border-radius:16px;padding:12px 14px;font-size:14px;line-height:1.5;margin:6px 0}
.zap-death b{color:var(--sun)}
`);

// =====================================================================
// utilidades
// =====================================================================
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pad = n => String(n).padStart(2, '0');
const hhmm = seed => { const h = hash(seed); return pad(7 + h % 16) + ':' + pad((h >>> 8) % 60); };
const clock = () => pad(B.rand(7, 23)) + ':' + pad(B.rand(0, 59));
const randDur = long => long ? `${B.rand(4, 14)}:${pad(B.rand(0, 59))}` : `${B.rand(0, 2)}:${pad(B.rand(3, 59))}`;
const fmtUn = n => n > 99 ? '99+' : String(n);
const isGroup = k => k !== 'amor' && k !== 'sec';
const cut = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

const PLACES = ['Gramado', 'Porto Seguro', 'Bonito', 'Jericoacoara', 'Fernando de Noronha', 'Maragogi', 'Campos do Jordão', 'Foz do Iguaçu', 'Chapada Diamantina', 'Paraty'];
const BARS = ['bar do Zé', 'karaokê da esquina', 'pagode do bairro', 'boteco de sempre', 'rodízio de pizza', 'pastelaria da feira'];
const LEMBR = ['tentou fazer brigadeiro e queimou a panela', 'ficou preso no elevador por 2 horas', 'foi expulso do rodízio de tanto comer', 'cantou no karaokê e a luz acabou', 'se perdeu no shopping com 15 anos', 'tentou fazer trilha de chinelo'];
const STK = [['🐸', 'sapo dançando forró'], ['🐱', 'gato julgando você'], ['🦆', 'pato de óculos escuros'], ['🥔', 'batata sorrindo'], ['🐶', 'cachorro chorando de rir'], ['🦙', 'lhama fazendo joinha']];
const MEMES = ['😂 Gato tocando pandeiro no telhado', '🤣 Cachorro que finge que mancou pra ganhar petisco', '😹 Bebê fazendo cara de boleto vencido', '🐐 Bode cantando no karaokê (versão estendida)'];
const KIDN = [['Enzo', 'm'], ['Valentina', 'f'], ['Helena', 'f'], ['Davi', 'm'], ['Théo', 'm'], ['Alice', 'f'], ['Miguel', 'm'], ['Laura', 'f'], ['Gael', 'm'], ['Sophia', 'f'], ['Arthur', 'm'], ['Manuela', 'f']];
const AMI_TEEN = ['Os Brabos 🔥', 'Fundão da Sala 🪑', 'Quinteto Fantástico (somos 9)', 'Turma do Recreio 🍪', 'Bonde dos Sem Lição 📚'];
const AMI_ADULT = ['Rolê de Sexta 🍻', 'Os Mesmos de Sempre', 'Churrasco Nunca Marcado 🍖', 'Grupo dos Desocupados', 'Firma do Zap 😂', 'Amigos Desde Sempre 💛'];
const TRAB_N = ['Firma 🏢 Avisos', 'Equipe 🚀 (OFICIAL)', 'Galera do Trampo 💼', 'Setor de Operações', 'Café da Copa ☕', 'Avisos Importantes ⚠️'];
const COND_N = ['Condomínio Residencial Bobo 🏢', 'Moradores — Edifício Solar dos Bobos', 'Condomínio Vila Feliz (às vezes)', 'Residencial Jardim das Fofocas 🌳'];
const ESC_N = ['Pais e Responsáveis 🎒', 'Mamães & Papais — Escola Bobo', 'Grupo dos Pais (SÓ AVISOS) 📢'];
const FAM_REN = ['Família 🙏 SEM POLÍTICA', 'Família Unida (por enquanto)', 'Família 💛 (bom dia obrigatório)', 'Família Sem Freio 🏡'];
const ALIASES = [['Borracharia do Zé', '🔧'], ['Salão da Rose', '💅'], ['Dentista (Retorno)', '🦷'], ['Chaveiro 24h', '🔑'], ['Pizzaria Bella Bobo', '🍕']];
const LOCK = { fam: 'Exceto da sua tia.', amor: 'Nem a sogra consegue ler. Ainda.', trab: 'O RH, porém, lê tudo.', ami: 'Os prints, porém, são eternos.', cond: 'O síndico imprime e cola no elevador.', esc: 'A professora vê tudo.', sec: 'Apague depois de ler. 🤫' };
const TIPS = ['📌 Silenciar o grupo da família não é uma opção. Já tentaram.', '📌 Respostas rápidas mexem de leve com suas relações. “Amém” resolve quase tudo.', '📌 Áudio com mais de 5 minutos é considerado podcast.', '📌 “Visualizado” também é uma resposta. Uma resposta ruim.'];

// =====================================================================
// placeholders e condições
// =====================================================================
const gsel = (g, a) => { const [m, f] = String(a ?? '').split('|'); return g === 'f' ? (f ?? m) : m; };
const whoM = X => X.ev && X.ev.who ? (X.mem || []).find(m => m.p && m.p.id === X.ev.who) : null;
const profTxt = () => {
  const G = B.G;
  let t = B.jobTitle() || (G.career && G.career.special ? String(G.career.special).replace('(a)', B.g('', 'a')) : '') || (B.age() < 18 ? 'estudante' : G.flags.retired ? 'aposentad' + B.o() : 'desempregad' + B.o());
  return t.length > 1 && t[1] === t[1].toLowerCase() ? t[0].toLowerCase() + t.slice(1) : t;
};
const PH = {
  eu: () => B.G.me.first, EU: () => String(B.G.me.first).toUpperCase(),
  o: () => B.o(), O: () => B.o().toUpperCase(),
  g: (X, a) => gsel(B.G.me.g, a),
  sg: (X, a) => gsel(X.sp && X.sp.g, a),
  vg: (X, a) => gsel(X.ev && X.ev.vg, a),
  wg: (X, a) => { const m = whoM(X); return gsel(m ? m.g : X.ev && X.ev.wg, a); },
  pg: (X, a) => { const p = B.partner(); return gsel(p && p.g, a); },
  kg: (X, a) => gsel(X.kid && X.kid.g, a),
  idade: () => B.G.me.age, ano: () => B.G.year, cidade: () => B.G.city,
  pais: () => (B.COUNTRIES[B.G.country] || {}).name || B.G.country,
  prof: () => profTxt(),
  x: X => { const o = (X.mem || []).filter(m => !m.me && (!X.sp || m.k !== X.sp.k)); return o.length ? '@' + B.pick(o).n : '@todos'; },
  n: X => (X.sp0 || X.sp || {}).n || 'Alguém',
  adm: X => admin(X.key, X.mem || []),
  par: () => { const p = B.partner(); return p ? p.first : 'amor'; },
  kid: X => X.kid ? X.kid.first : 'a criança',
  pet: () => { const p = B.npcs('pet')[0]; return p ? p.first : 'Totó'; },
  nome: () => B.firstName(B.pick(['m', 'f']), B.G.country), nomef: () => B.firstName('f', B.G.country), nomem: () => B.firstName('m', B.G.country),
  lugar: () => B.pick(PLACES), bar: () => B.pick(BARS), lembranca: () => B.pick(LEMBR),
  preco: (X, a) => B.fmt(B.price(+a || 0)),
  num: (X, a) => { const [lo, hi] = String(a).split('-').map(Number); return B.rand(lo || 0, hi || lo || 0); },
  v: X => (X.ev && X.ev.v) || '', V: X => String((X.ev && X.ev.v) || '').toUpperCase(),
  w: X => { const m = whoM(X); return m ? m.n : (X.ev && X.ev.w) || 'alguém'; },
  wf: X => { const m = whoM(X); return m && m.p ? m.p.first : (X.ev && X.ev.w) || 'alguém'; },
  seg: () => B.short(B.G.followers || 0),
  spa: () => { const p = B.partner(); return p ? (p.g === 'f' ? 'sua ' : 'seu ') + B.relName(p).toLowerCase() : 'seu crush'; },
  alias: X => (X.c && X.c.nm) || 'Borracharia',
  chefe: () => { const p = B.npcs('chefe')[0]; return p ? p.first : 'o chefe'; }
};
const fill0 = (s, X) => String(s).replace(/\{(\w+)(?::([^{}]*))?\}/g, (all, k, a) => { const f = PH[k]; if (!f) return all; const r = f(X || {}, a); return r == null ? '' : String(r); });
const fill = (s, X) => (B.sys.exterior && B.sys.exterior.tr ? B.sys.exterior.tr(fill0(s, X)) : fill0(s, X));

const COND = {
  teen: () => B.age() <= 17, adult: () => B.age() >= 18, old: () => B.age() >= 60,
  school: () => ['fund', 'medio'].includes(B.G.edu.stage),
  single: () => B.age() >= 16 && !B.partner(),
  par: () => !!B.partner(), married: () => !!B.spouse(),
  pet: () => B.npcs('pet').length > 0, avo: () => B.npcs('avo').length > 0, mae: () => B.npcs('mae').length > 0,
  job: () => B.hasJob(), mesa: () => B.mesa(), prison: () => B.inPrison(), mid: () => B.age() >= 30, young: () => B.age() < 60, kidsmall: () => B.kids().some(k => k.age < 12)
};
const condOk = c => !c || String(c).split(' ').every(k => COND[k] && COND[k]());

// =====================================================================
// BANCOS DE MENSAGENS
// formato: [papel, texto | [sequência], condição, tag]
// prefixos: '@hHH:MM ' hora · '@a dur|transcrição' áudio · '@s emoji|legenda' figurinha · '@f emoji|legenda' foto
//           '@w ' encaminhada · '@d' apagada · '@l url|título' link · na sequência: '>papel ' troca quem fala ('>me ', '>sys ')
// =====================================================================
const FILL = {};
FILL.fam = [
  // mãe
  ['mae', ['Bom dia 🌻 Que Deus abençoe o dia de todos!', '@s 🌻|bom dia com glitter e passarinho'], 0, 'bomdia'],
  ['mae', '@s 🌹|Boa noite, durmam com os anjos (e com o celular carregando)', 0, 'bomdia'],
  ['mae', '{eu}, você comeu? Tá agasalhad{o}? Leva casaco que vai esfriar 🧥', 0, 0],
  ['mae', 'Quem vem no almoço de domingo? Vou fazer lasanha. Confirmem, que eu não sou adivinha 🍝', 0, 'churras'],
  ['mae', 'Gente, quem pegou o pote de sorvete do congelador? Tinha FEIJÃO dentro. Era FEIJÃO.', 0, 0],
  ['mae', ['Me ensina a mandar figurinha?', '@s 💀|caveira dançando', 'Era pra ser um coração 😳'], 0, 'zoeira'],
  ['mae', 'Postei aquela sua foto de bebê com a cara suja de papinha no Bobogram. 1.200 curtidas!!! 🥰', 0, 'foto'],
  ['mae', 'Olha o preço do tomate: {preco:12} o quilo!!! Vou plantar no quintal 🍅', 0, 0],
  ['mae', '{eu}, me liga. Não é nada grave. É só pra saber se você ainda lembra que tem mãe 🙃', 'adult', 0],
  ['mae', 'Vi aqui que brócolis rejuvenesce 10 anos. Vou fazer pra janta. Ninguém reclama.', 0, 0],
  ['mae', 'Liguem na Rede Bobo que a novela vai começar!!! Hoje a vilã leva um tapa 📺', 0, 0],
  ['mae', ['@a 1:48|então, gente, é só pra avisar que...', '@a 2:10|...esqueci o que eu ia falar, depois eu lembro'], 0, 'audio'],
  ['mae', 'Tenho orgulho de todos vocês ❤️ (menos de quem não responde o grupo)', 0, 0],
  ['mae', '{eu}, arruma esse quarto. Eu sei que você tá lendo. Tá aparecendo “visualizado”.', 'teen', 0],
  ['mae', 'Gente, acabou o gás no meio do feijão. Alguém tem o número do moço do gás? 🔥', 0, 'pergunta'],
  ['mae', '@f 🍰|Fiz bolo de cenoura com cobertura de chocolate. Quem quiser vem buscar (antes que seu pai coma tudo)', 0, 'foto'],
  ['mae', 'Lembrando que domingo é aniversário da tia. Ninguém esquece, ela tá anotando quem esquece 📝', 0, 0],
  // pai
  ['pai', '@a long|então, {g:filho|filha}, deixa eu te explicar uma coisa sobre o carburador...', 0, 'audio'],
  ['pai', ['@a 0:02|', 'apertei sem querer'], 0, 0],
  ['pai', '@a long|(barulho de vento por 11 minutos e, no final: “...e é isso, pensem nisso”)', 0, 'audio'],
  ['pai', 'O que o tomate foi fazer no banco? Tirar extrato. KKKKKKKKKK 🍅', 0, 'zoeira'],
  ['pai', 'Por que a vaca foi pro espaço? Pra ver a Via Láctea 🐄🚀 kkkkkk', 0, 'zoeira'],
  ['pai', 'COMO QUE TIRA A LETRA GRANDE', 0, 'pergunta'],
  ['pai', ['@f 🦶|', 'Grupo errado. Desconsiderem a foto do meu pé.'], 0, 0],
  ['pai', 'Fui no médico. Tá tudo ótimo. Só a pressão, o colesterol e o joelho. O resto tá ótimo.', 0, 0],
  ['pai', 'Alguém viu o controle da TV? Procurei na casa toda. Estava na minha mão.', 0, 0],
  ['pai', 'Quem vai no churrasco sábado? Eu cuido da carne. Ninguém encosta na churrasqueira 🍖', 0, 'churras'],
  ['pai', 'Gasolina a {preco:7} o litro. Vou começar a ir trabalhar de patinete.', 0, 0],
  ['pai', 'Bom dia. Pai na ativa 👍', 0, 'bomdia'],
  ['pai', 'Esse grupo é sobre o quê mesmo?', 0, 0],
  ['pai', '{eu}, já fez o imposto de renda? Pai ajuda. Pai tem a planilha de 2009.', 'adult', 0],
  ['pai', 'Qual é o peixe que caiu do décimo andar? Aaaatum! 🐟 KKKKKK', 0, 'zoeira'],
  // avós (escrevem tudo em CAIXA ALTA automaticamente)
  ['avo', 'Bom dia família que Deus abençoe a todos 🙏🌹🌹🌹', 0, 'bomdia'],
  ['avo', '{eu} você está comendo direito? Tá magr{o} na foto', 0, 0],
  ['avo', 'Como que apaga essa mensagem', 0, 0],
  ['avo', 'Fiz bolo de fubá. Quem quiser passa aqui. Quem não quiser passa também', 0, 'churras'],
  ['avo', '@a 0:47|ALÔ? ALÔ? TÁ GRAVANDO? APERTA ONDE?', 0, 'audio'],
  ['avo', 'Tô no posto de saúde. A moça disse que eu tô {sg:ótimo|ótima} pra idade. Eu não perguntei a idade dela', 0, 0],
  ['avo', 'Vi na TV que vai chover. Levem guarda-chuva, casaco e comam alguma coisa', 0, 0],
  ['avo', 'Quando vocês vêm me visitar? Já estou ficando {sg:velho|velha} (mais)', 0, 0],
  ['avo', '@s 🙏|mãozinhas rezando com brilho', 0, 'bomdia'],
  ['avo', 'Amém', 0, 0],
  ['avo', 'Alguém sabe onde fica o botão do coração', 0, 'pergunta'],
  ['avo', 'Na minha época a gente mandava carta e demorava um mês. E era melhor', 0, 0],
  ['avo', ['?', '??', 'Sumiu a foto que eu mandei'], 0, 0],
  ['avo', '@f 🌿|Minhas plantas. A samambaia tem 32 anos e mais saúde que vocês', 0, 'foto'],
  ['avo', 'Feliz dia de alguma coisa pra todos. Vi no Bobogram que hoje é dia de alguma coisa', 0, 0],
  // tia
  ['tia', '@w URGENTE!!! Cientistas confirmam que manga com leite agora dá Wi-Fi no cérebro. REPASSEM antes que apaguem!!!', 0, 'fake'],
  ['tia', '@w ATENÇÃO: o ZapZap vai ficar PAGO a partir de amanhã!!! Pra continuar grátis mande esta mensagem pra 20 contatos e o ícone fica azul 🔵', 0, 'corrente'],
  ['tia', '@w O Anjo da Prosperidade passou pelo seu celular 👼 Repasse pra 12 pessoas em 1 hora e receba uma bênção financeira. Quem ignorou teve o CPF cancelado.', 0, 'corrente'],
  ['tia', '@w CUIDADO!!! Estão roubando rins na saída do shopping com amostra grátis de perfume!!! Minha vizinha quase foi!!!', 0, 'fake'],
  ['tia', '@w Óleo de coco na tomada economiza 80% na conta de luz. Testei e a casa ficou cheirosa!!!', 0, 'fake'],
  ['tia', '@w Agência espacial confirma: dia 15 a Terra vai ficar 6 horas no escuro. Carreguem os celulares!!! 🌑', 0, 'fake'],
  ['tia', '@w NÃO atendam ligações de números com 9 dígitos!!! É GOLPE!!! Compartilhem!!!', 0, 'fake'],
  ['tia', '@w Mande esta mensagem para 10 pessoas e receberá uma grande notícia em 7 dias. Quem não mandou ficou careca 🙏🙏', 0, 'corrente'],
  ['tia', ['Bom dia, grupo!!!!', '@s 🌷|bom dia com tulipa piscando', '@s ☕|café com “Deus no comando”', '@s 🐥|pintinho desejando ótima semana'], 0, 'bomdia'],
  ['tia', 'E aí, {eu}, quando é que vai namorar? Vou morrer sem ver esse casamento? 😏', 'single', 0],
  ['tia', 'Fiz a dieta da sopa de repolho. 3 dias. Perdi 2 kg e 3 amigos.', 0, 0],
  ['tia', 'Gente, entrei pra hidroginástica!!! Tô parecendo uma sereia 🧜‍♀️', 0, 0],
  ['tia', 'Minha vizinha disse que viu {eu} na rua e {g:ele|ela} não cumprimentou. Tá se achando, é? 😒', 0, 0],
  ['tia', 'Esse é o número novo do primo? Tá pedindo um Pix urgente de {preco:800} 🤔', 0, 'fake'],
  ['tia', '@w Tomar água gelada depois do almoço vira pedra no estômago!!! A comadre ficou com uma do tamanho de uma melancia!!!', 0, 'fake'],
  ['tia', ['@d', 'ops, era pro grupo da hidroginástica kkkkk'], 0, 0],
  ['tia', '@l bobo.link/receita-milagrosa|🍵 Chá que seca a barriga em 3 dias (médicos odeiam!)', 0, 'fake'],
  // tio
  ['tio', 'No meu tempo, com {preco:1} você comprava pão, leite e ainda sobrava pra bala.', 0, 0],
  ['tio', 'Esse VAR roubou meu time de novo. Vou processar o futebol ⚽😡', 0, 0],
  ['tio', 'Churrasco aqui em casa sábado! Cada um traz sua carne, sua bebida e sua cadeira. Eu entro com o carvão 🍖', 0, 'churras'],
  ['tio', 'Quem quer pescar domingo? Não vai pegar nada, mas a conversa é boa 🎣', 0, 'churras'],
  ['tio', '@f 🐟|Olha o tamanho do peixe que eu peguei!!! (comprei na feira, mas peguei com a mão)', 0, 'foto'],
  ['tio', 'Alguém sabe consertar chuveiro? Tô tomando banho gelado há 3 semanas. Por economia. (Mentira, quebrou.)', 0, 'pergunta'],
  ['tio', '@a long|(áudio contando a mesma história do Natal de 1998 pela 40ª vez)', 0, 'audio'],
  ['tio', 'Pavê ou pacumê? KKKKKKKKKKK (falo isso todo ano e todo ano é engraçado)', 0, 'zoeira'],
  // primo
  ['primo', 'Fala, família!!! Tô com um curso de RENDA EXTRA que mudou minha vida: ganhei {preco:3000} em 2 dias (vendendo o curso) 🤑', 0, 'curso'],
  ['primo', 'Quem quer investir em BoboCoin? 300% ao mês garantido. Se perder eu devolvo (não devolvo) 🚀', 0, 'curso'],
  ['primo', 'Mentoria “Como ficar rico acordando às 4h”: só {preco:997}. Eu acordo às 11h, mas o método funciona.', 0, 'curso'],
  ['primo', '@l bobo.link/renda-extra-7-digitos|💸 Seja seu próprio chefe em 3 passos (o 3º é me pagar)', 0, 'curso'],
  ['primo', 'Alguém me empresta {preco:200} até sexta? Juro que devolvo. Sexta de qual ano, eu não sei.', 0, 'pix'],
  ['primo', 'Meu canal no BoboTube chegou a 37 inscritos!!! Se inscrevam e ativem o sininho 🔔', 0, 0],
  ['primo', 'Virei coach. Pergunte-me como. (Por favor, perguntem, ninguém pergunta.)', 0, 'curso'],
  ['primo', 'Alguém quer ser meu sócio numa franquia de açaí? Você entra com o dinheiro e eu entro com a visão 🫐', 0, 'curso'],
  ['primo', '@s 🤑|cifrão de óculos escuros', 0, 'curso'],
  ['primo', 'Passei no concurso!!! (de fantasia do Carnaval do bairro, mas passei)', 0, 0],
  // irmãos
  ['irmao', 'quem comeu meu iogurte', 'teen', 0],
  ['irmao', 'mãe, {eu} pegou meu carregador DE NOVO', 'teen', 0],
  ['irmao', 'alguém tem a senha do Bobflix? a minha ex trocou', 'adult', 0],
  ['irmao', 'mãe, qual é o meu CPF?', 0, 'pergunta'],
  ['irmao', '@s 🤡|palhaço buzinando', 0, 'zoeira'],
  ['irmao', 'kkkkkkkkkkkkkkkk o pai mandou a foto do pé de novo', 0, 'zoeira'],
  ['irmao', '{eu} vai levar a sobremesa no domingo (eu decidi)', 0, 'churras'],
  ['irmao', '@f 🐱|olha o gato da vizinha dormindo em cima do meu carro', 0, 'foto'],
  ['irmao', 'quem fica mandando bom dia às 5h50 da manhã? (sei que é a ala dos avós)', 'avo', 'zoeira'],
  // cônjuge
  ['conjuge', 'Gente, {eu} tá aqui do meu lado reclamando que ninguém responde no grupo kkkk', 0, 'zoeira'],
  ['conjuge', '@f 🏖️|A gente na praia ❤️ ({eu} saiu de olho fechado, como sempre)', 0, 'foto'],
  ['conjuge', 'Sogrinha, a receita daquele pudim, por favor 🙏 {eu} não para de falar nele', 'mae', 0],
  // sogra/sogro
  ['sogro', '{eu}, quando vocês vêm almoçar aqui? Já faz 3 domingos. Eu conto 🍗', 0, 'churras'],
  ['sogro', '@f 🍮|Fiz o pudim que {par} adora. Se não vierem, como {sg:sozinho|sozinha} 😌', 'par', 'foto'],
  ['sogro', 'Bom dia, família {g:do meu genro|da minha nora} 🌻 Agora vocês são minha família também. Aguentem.', 0, 'bomdia'],
  ['sogro', '{par} me contou que vocês discutiram por causa da louça. Não tô do lado de ninguém. (Tô do lado d{pg:o|a} {par}.)', 'par', 'zoeira'],
  ['sogro', '@a long|(áudio ensinando o jeito certo de temperar frango, com 3 receitas e uma história de 1987)', 0, 'audio'],
  // filhos do jogador
  ['filho', '{g:pai|mãe}, para de mandar figurinha no grupo 😭', 0, 'zoeira'],
  ['filho', 'qual é a senha do Wi-Fi de novo?', 0, 'pergunta'],
  ['filho', 'posso ir na casa do {nomem} hoje? respondam rápido', 0, 'pergunta'],
  ['filho', '{g:pai|mãe}, você curtiu uma foto minha de 2 anos atrás no Bobogram. Que vergonha 😑', 0, 'zoeira'],
  ['filho', '@f 📝|tirei 9 na prova!!! (de 20, mas tirei)', 0, 'foto'],
  ['filho', 'alguém me empresta {preco:50}? é pra uma coisa importante (lanche)', 0, 'pix'],
  // qualquer um
  ['any', '@f 🍝|Almoço de domingo na casa dos avós. Só faltou você, {eu} 😢', 'avo', 'foto'],
  ['any', 'Quem vai no churrasco? Precisamos de alguém pra levar o gelo (sempre sobra pro mesmo) 🧊', 0, 'churras'],
  ['any', 'Alguém sabe a senha do Wi-Fi da casa dos avós? É o nome do cachorro que morreu em 2009?', 'avo', 'pergunta'],
  ['any', 'Amém 🙏', 0, 0],
  ['any', '@f 🎄|Foto do Natal passado. Todo mundo de olho fechado, menos o cachorro', 0, 'foto'],
  ['any', 'Vamos fazer amigo-secreto esse ano? Limite de {preco:50}. E não vale dar pano de prato de novo.', 0, 'churras'],
  ['any', 'Por que tem 37 mensagens não lidas? Aconteceu alguma coisa? Era só bom dia? Ok.', 0, 0],
  ['any', '@s 🫶|corações saindo de um gatinho', 0, 0],
  ['any', 'Quem deixou o portão aberto? O cachorro foi passear sozinho e voltou com uma galinha 🐔', 0, 0],
  ['any', '@f 🐶|{pet} hoje de manhã', 'pet', 'foto'],
  ['any', '{eu} sumiu do grupo, alguém sabe se tá viv{o}? 👀', 0, 'zoeira'],
  ['any', 'Alguém sabe se os avós tomaram o remédio da pressão? Disseram que sim, mas tavam rindo', 'avo', 0],
  ['any', '{x} você viu isso? 👀', 0, 0],
  ['mae', '@f 🌵|Minha suculenta deu flor!!! 22 anos esperando', 0, 'foto'],
  ['avo', 'Meu remédio acabou. Alguém passa na farmácia? Pode ser amanhã. Pode ser hoje', 0, 'pergunta'],
  ['tia', 'Gente, mudei o cabelo!!! Ninguém reparou no almoço, então tô avisando aqui 💇‍♀️', 0, 'foto'],
  ['tio', 'Comprei uma churrasqueira nova. A velha tava ótima, mas essa tem um botão.', 0, 'churras'],
  ['primo', 'Agora sou {sg:investidor|investidora}. Comprei uma ação. Uma.', 0, 'curso'],
  ['any', 'Quem pegou o pote de margarina da casa dos avós? Aquele com linha e agulha dentro. Eles precisam costurar.', 'avo', 0],
  ['irmao', 'mãe, {eu} tá usando minha toalha', 'teen', 0],
  ['pai', '@f 📸|Achei uma foto antiga de vocês. Todo mundo banguela kkkk', 0, 'foto']
];
FILL.ami = [
  ['any', ['bora marcar alguma coisa?', '>any bora!! quando?', '>any qualquer dia', '>any fechou', '>sys (ninguém marcou nada)'], 0, 'role'],
  ['any', 'KKKKKKKKKKKKKKKKKK morri', 0, 'zoeira'],
  ['any', '@s 💀|caveira chorando de rir', 0, 'zoeira'],
  ['any', 'quem tá on?', 0, 0],
  ['any', 'gente, vocês viram o que a {nomef} postou?? 👀👀', 0, 'zoeira'],
  ['any', '@l bobo.link/meme|😂 Gato tocando pandeiro no telhado (assista até o final)', 0, 'meme'],
  ['any', 'alguém tem o resumo de história? prova amanhã e eu sei menos que ontem', 'school', 'pergunta'],
  ['any', 'prova amanhã e eu não estudei nada 💀', 'school', 0],
  ['any', 'o professor de matemática passou 40 exercícios pra amanhã, isso devia ser crime', 'school', 0],
  ['any', 'quem vai no interclasse? a gente vai perder, mas com estilo ⚽', 'school', 'role'],
  ['any', 'jogo hoje às 20h, quem entra? 🎮', 0, 'role'],
  ['any', 'rolê sexta? bora no {bar}', 'adult', 'role'],
  ['any', 'quem vai pagar o churrasco dessa vez? não vale ser eu de novo 🍖', 'adult', 'churras'],
  ['any', ['me ajuda a escolher: 📷 ou 📷?', '>any são iguais', '>any a segunda', '>any a primeira'], 0, 'foto'],
  ['any', 'acabei de ver um filme e chorei 3 vezes, recomendo demais', 0, 0],
  ['any', ['GENTE vocês não vão acreditar', '>any O QUE', '>any conta!!!', 'esquece, depois eu conto'], 0, 'zoeira'],
  ['any', 'alguém me empresta {preco:50}? pago sexta (de alguma semana)', 0, 'pix'],
  ['any', '{x} sumiu do grupo, alguém tem notícia?', 0, 'zoeira'],
  ['any', '@a 2:31|(fofoca contada com barulho de ônibus e alguém gritando “PASSA O CARTÃO”)', 0, 'audio'],
  ['any', '@h03:12 vou dormir cedo hoje', 0, 'zoeira'],
  ['any', '@s 🐸|sapo dançando forró', 0, 'zoeira'],
  ['any', 'quem levou meu boné no rolê? era rosa e tinha valor sentimental (era emprestado)', 0, 0],
  ['any', 'fiz um teste no Bobogram e deu que eu sou um croissant. faz sentido', 0, 'zoeira'],
  ['any', 'vou começar a academia segunda. alguém vem comigo? (não vou)', 0, 'role'],
  ['any', '@f 🍕|a pizza que eu pedi vs. a pizza que chegou', 0, 'foto'],
  ['best', 'te mandei 47 memes no privado e você não viu nenhum. tá tudo bem entre nós?', 0, 'meme'],
  ['best', 'saudade de quando a gente não tinha boleto 😭', 'adult', 0],
  ['best', 'lembra quando a gente {lembranca}? KKKKKKKK chorando', 0, 'zoeira'],
  ['best', 'preciso de conselho urgente: corto a franja ou não? (já cortei)', 0, 'pergunta'],
  ['amigo', 'quem vai no meu aniversário? vai ter bolo e 40% de chance de ter pagode', 0, 'role'],
  ['amigo', 'arrumei emprego novo!!! (é o mesmo, mas mudaram a cor do crachá)', 'adult', 0],
  ['amigo', 'gente, terminei. não quero falar sobre isso. (falou por 3 horas)', 0, 0],
  ['amigo', 'cancelei o rolê porque ia chover. tá sol. não importa, já tô de pijama', 0, 'role'],
  ['any', 'grupo morto, hein. vou mandar um meme pra reviver 🧟', 0, 'meme'],
  ['any', 'quem quer dividir um Bobflix? somos 7 numa conta de 4 telas, cabe mais um', 'adult', 0],
  ['any', 'ENEM chegando e eu ainda não sei a diferença entre mitose e meiose 💀', 'school', 0],
  ['amigo', 'minha mãe me deixou de castigo sem Wi-Fi, tô usando o da vizinha 🤫', 'teen', 0],
  ['any', '@f 🏖️|a vista do meu trabalho hoje (é o papel de parede)', 'adult', 'foto'],
  ['any', 'alguém aí sabe fazer imposto de renda? pago em pizza 🍕', 'adult', 'pergunta'],
  ['any', 'acabei de descobrir que sou intolerante a segunda-feira', 'adult', 'zoeira'],
  ['any', '@f 🍔|meu almoço fitness (o hambúrguer tinha alface)', 0, 'foto'],
  ['best', 'sonhei com você. a gente tava num rodízio e você roubou meu último pastel. tô de mal', 0, 'zoeira'],
  ['any', 'adotei uma planta. já matei. alguém tem dica?', 'adult', 'pergunta'],
  ['any', '@a 4:12|(áudio narrando um encontro desastroso com detalhes demais)', 'adult', 'audio'],
  ['any', 'o grupo tá parado demais. quem tem fofoca?', 0, 'zoeira'],
  ['any', 'acabei de pagar todas as contas. agora sou pobre, mas {sg:honesto|honesta}', 'adult', 'zoeira'],
  ['any', 'quem vai no show do Bobo Jovem? o ingresso custa um rim, mas a gente divide o rim', 'adult', 'role'],
  ['any', 'alguém tem carregador pra me emprestar no recreio?', 'school', 'pergunta'],
  ['any', 'a professora de português corrigiu meu “kkkk” na redação', 'school', 'zoeira'],
  ['amigo', 'bora estudar juntos amanhã? (bora jogar videogame e dizer que estudou)', 'school', 'role'],
  ['best', 'a gente tá ficando velho, né? hoje eu fiz “ai” pra sentar', 'mid', 0],
  ['any', 'quem tem filho pequeno me explica: é normal ele desenhar na parede com pasta de dente?', 'kidsmall', 'pergunta'],
  ['any', 'baile da terceira idade sexta! quem vai? vou de sapato de dança 💃', 'old', 'role'],
  ['any', 'tomei a vacina da gripe hoje. a enfermeira disse que eu tenho veia de atleta', 'old', 0],
  ['any', '@f 🎣|pescaria de ontem: zero peixes, três histórias', 'old', 'foto'],
  ['any', ['meu neto me ensinou a mandar figurinha', '@s 🐢|tartaruga de óculos', 'deu certo?'], 'old', 'zoeira'],
  ['any', 'alguém sabe se a farmácia abre domingo? perguntando pela minha pressão', 'old', 'pergunta']
];
FILL.trab = [
  ['chefe', '@h23:47 Pessoal, só lembrando: reunião amanhã às 7h. Não precisa responder. (Respondam.)', 0, 'cobra'],
  ['chefe', '@h06:02 Bom dia, time!!! 🚀 Hoje é dia de bater meta!!!', 0, 'bomdia'],
  ['chefe', 'Quem puder vir sábado, ótimo. Quem não puder, venha também 🙂', 0, 'cobra'],
  ['chefe', 'Vamos marcar uma call rápida pra alinhar o alinhamento.', 'mesa', 'cobra'],
  ['chefe', 'Lembrando que aqui somos uma família 💙 (o reajuste não vai sair este ano)', 0, 0],
  ['chefe', '{eu}, me chama no privado.', 0, 'cobra'],
  ['chefe', '@a long|(áudio da chefia dirigindo, explicando o planejamento estratégico e xingando um motoboy)', 0, 'audio'],
  ['chefe', '@h22:15 Alguém tem aquela planilha? Aquela. Vocês sabem qual.', 'mesa', 'cobra'],
  ['chefe', 'Parabéns ao time pelo resultado do mês! 👏 Como prêmio, teremos... mais metas!', 0, 0],
  ['chefe', '@h23:58 Tive uma ideia aqui. Amanhã eu explico. Durmam bem 😉', 0, 'cobra'],
  ['colega', 'Alguém pode cobrir meu turno sábado? Pago um pastel 🥟', 0, 'turno'],
  ['colega', 'Gente, quem pegou meu iogurte da geladeira da copa? TINHA NOME ESCRITO.', 0, 0],
  ['colega', 'O café da copa acabou. Repito: ACABOU O CAFÉ. Isso não é um teste ☕🚨', 0, 0],
  ['colega', 'Sextouuuuu 🎉🎉', 0, 'zoeira'],
  ['colega', 'Segunda-feira de novo? Parece que foi ontem que era segunda.', 0, 'zoeira'],
  ['colega', 'Bolão da Mega-Bobo: {preco:10} por cabeça. Se ganharmos, segunda-feira é feriado 🍀', 0, 'pix'],
  ['colega', 'O ar-condicionado tá em 16 graus de novo. Quem foi?! 🥶', 0, 0],
  ['colega', 'Alguém sabe se amanhã é ponto facultativo? Perguntando por todo mundo.', 0, 'pergunta'],
  ['colega', 'Vaquinha pro presente da chefia: {preco:20} cada. (Nem sabe meu nome, mas tudo bem.)', 0, 'pix'],
  ['any', ['Esse grupo é só pra assuntos de trabalho, por favor 🙏', '>any @s 🐸|sapo de gravata'], 0, 'zoeira'],
  ['colega', ['@d', 'desculpa, grupo errado 😳'], 0, 0],
  ['colega', 'Alguém me ajuda com a impressora? Ela tá piscando uma luz vermelha e eu tô com medo.', 'mesa', 'pergunta'],
  ['colega', 'Hoje é aniversário da {nomef} do RH! Bolo às 15h na copa 🎂', 0, 'churras'],
  ['any', 'Lembrete do RH: o ponto eletrônico NÃO aceita a justificativa “tava no trânsito mental”.', 0, 0],
  ['colega', 'Quem vai no happy hour? A primeira rodada é de quem foi promovido (ninguém) 🍻', 0, 'role'],
  ['colega', '@f 🍱|Minha marmita hoje. Arroz, feijão e esperança.', 0, 'foto'],
  ['colega', 'Alguém viu meu grampeador? Ele tem meu nome numa etiqueta e valor sentimental.', 'mesa', 0],
  ['colega', 'Reunião que podia ser um e-mail, parte 37 🫠', 'mesa', 'zoeira'],
  ['any', 'Amanhã tem treinamento obrigatório de “como usar o sistema novo”. O sistema novo não funciona.', 0, 'cobra'],
  ['colega', '{eu}, você cobre minha reunião das 14h? É só fazer cara de quem entendeu.', 'mesa', 'turno'],
  ['colega', '@a 1:20|(sussurrando: “gente, o chefe tá de mau humor, hoje não é dia de pedir nada”)', 0, 'audio'],
  ['any', 'Quem estacionou na vaga do diretor? Ele está chegando. Repito: ELE ESTÁ CHEGANDO 🚗', 0, 0],
  ['chefe', 'Pessoal, temos um novo desafio: fazer mais com menos. Começando pelo café.', 0, 'cobra'],
  ['colega', 'Alguém sabe fazer a planilha somar sozinha? Tô somando na calculadora há 3 anos', 'mesa', 'pergunta'],
  ['colega', 'Hoje tem bolo de aniversário de alguém que eu não conheço. Vou, claro 🎂', 0, 'zoeira'],
  ['any', 'O Wi-Fi caiu. Por favor, mantenham a calma. Já estamos em pânico.', 0, 0],
  ['colega', '@f 🪴|A planta do escritório morreu. Fizemos um minuto de silêncio.', 'mesa', 'foto'],
  ['chefe', '@h21:30 Sei que é tarde, mas alguém consegue “só dar uma olhadinha”?', 0, 'cobra']
];
FILL.amor = [
  ['par', 'Bom dia, amor ❤️', 0, 'amor'],
  ['par', 'Chegando?', 0, 'pergunta'],
  ['par', 'Compra pão na volta 🥖 (e aquele queijo)', 0, 0],
  ['par', 'Viu minha mensagem?', 0, 'briga'],
  ['par', ['O que vamos jantar?', '>me decide você', 'Não, decide você.', '>me pizza?', 'Pizza não.'], 0, 'pergunta'],
  ['par', 'Tô com saudade 🥺', 0, 'amor'],
  ['par', 'Sonhei que você me traía com uma coxinha. Tô {sg:bravo|brava} até agora 😤', 0, 'briga'],
  ['par', '@f 🐱|Olha esse gato que eu vi na rua!!! Podemos ter um? Já dei nome: Biscoito.', 0, 'foto'],
  ['par', 'Você viu onde eu deixei a chave?', 0, 'pergunta'],
  ['par', ['Tá {g:bravo|brava} comigo?', '>me não', 'Tá sim.'], 0, 'briga'],
  ['par', 'nada não.', 0, 'briga'],
  ['par', 'ASSISTIU O EPISÓDIO SEM MIM??? 😤📺', 0, 'briga'],
  ['par', 'Te amo ❤️', 0, 'amor'],
  ['par', 'Pede comida? Não tô com fome. (Vou comer a sua.)', 0, 0],
  ['par', '@a 0:58|(cantando, {sg:desafinado|desafinada}, uma música romântica do rádio)', 0, 'amor'],
  ['par', 'Minha mãe perguntou quando você vai no almoço de domingo. Não tem como fugir 🙃', 0, 0],
  ['par', 'O boleto da luz venceu ontem 🙃', 'married', 'pix'],
  ['par', 'Quando a gente vai viajar? Queria ir pra {lugar} 🏖️', 0, 0],
  ['par', 'Fui na academia hoje!!! (Na padaria do lado da academia.)', 0, 'zoeira'],
  ['par', '@s 🥰|ursinho mandando beijo', 0, 'amor'],
  ['par', 'Me manda aquela nossa foto de {lugar}? Vou colocar de perfil.', 0, 'foto'],
  ['par', 'Quem é {nome} que curtiu sua foto? Só perguntando. Curiosidade 🙂', 0, 'briga'],
  ['par', '@h01:37 Tá {g:acordado|acordada}? Tô pensando na vida. E em pastel.', 0, 'amor'],
  ['par', 'A gente precisa conversar. (É sobre qual série a gente vai começar.)', 0, 'pergunta'],
  ['par', 'Lavei a louça. Pode me agradecer com um sorvete 🍦', 'married', 'amor'],
  ['par', 'Passei na frente da padaria e lembrei de você. Não sei por quê. Te amo 🥐', 0, 'amor']
];
FILL.cond = [
  ['sind', 'Prezados condôminos, NÃO deixem lixo no corredor. Alguém deixou uma sacola com casca de melancia e um sapato. Por que um sapato?', 0, 0],
  ['sind', 'Informo que a água será cortada amanhã das 8h às 18h. Ou até as 22h. Ou quinta 🚱', 0, 0],
  ['sind', 'Assembleia quinta-feira às 19h. Pauta: a cor do portão (de novo).', 0, 0],
  ['sind', '@h07:01 Senhores, quem é o dono do carro amarelo com adesivo de time parado na vaga do 201 há 3 dias?', 0, 'pergunta'],
  ['sind', 'Lembrando que é PROIBIDO secar roupa na janela. Sim, inclusive toalha de praia.', 0, 0],
  ['mor', 'Alguém mais tá ouvindo um barulho de furadeira desde 2019? 🔨', 0, 'barulho'],
  ['mor', 'Quem é o morador que canta sertanejo de sofrência todo domingo às 7h? Não é reclamação, é pedido de música 🎤', 0, 'barulho'],
  ['mor', 'Achei uma chave no elevador. Abre alguma coisa. Quem souber o quê, me chama no privado 🔑', 0, 0],
  ['mor', 'Vendo bolo de pote, {preco:8}! Entrego no apartamento 🍰', 0, 0],
  ['mor', 'Alguém viu um gato laranja? Atende por Biscoito. Não atende por nada, na verdade 🐈', 0, 'pergunta'],
  ['mor', 'O cachorro do 5º andar latiu a madrugada toda. Ele tá bem? A gente não tá 🐕', 0, 'barulho'],
  ['mor', '@f 🧱|Olha a infiltração na minha parede. Tá com o formato do mapa do Brasil.', 0, 'foto'],
  ['port', 'Portaria informa: chegou encomenda para {eu}. É a 4ª esta semana 👀📦', 0, 0],
  ['mor', 'Bom dia, condomínio 🌻', 0, 'bomdia'],
  ['mor', 'Quem pegou minha encomenda na portaria? Era um ventilador. Está calor. Devolvam 🥵', 0, 0],
  ['sind', 'A piscina está interditada até segunda ordem. Encontramos um patinho de borracha suspeito 🦆', 0, 0],
  ['mor', 'Alguém empresta uma escada? É pra trocar lâmpada. (É pra pegar a pipa do meu filho no telhado.)', 0, 'pergunta'],
  ['port', 'Portaria informa: o elevador social está em manutenção. O de serviço também. Bom exercício a todos 🏃', 0, 0],
  ['mor', 'Quem tá fazendo churrasco na varanda? A fumaça entrou na minha sala e agora eu tô com fome 🍖', 0, 'barulho'],
  ['sind', 'Convoco reunião extraordinária para discutir por que ninguém vem às reuniões ordinárias.', 0, 0]
];
FILL.esc = [
  ['pais', ['Alguém sabe se amanhã tem aula?', '>pais tem', '>pais não tem', '>pais tem, mas é meio período'], 0, 'pergunta'],
  ['pais', 'Quem pegou o casaco azul do Enzo? Tem nome bordado. Está escrito ENZO 🧥', 0, 0],
  ['prof', 'Lembrete: amanhã trazer 1 rolo de papel higiênico, 2 caixas de ovo e uma garrafa PET para o projeto de ciências 🧪', 0, 0],
  ['pais', '@h23:12 Gente, o trabalho de ciências é pra quando?? A criança me avisou agora.', 0, 'pergunta'],
  ['pais', 'Alguém tem o telefone da tia da van? 🚐', 0, 'pergunta'],
  ['pais', ['Parabéns pelo aniversário da Valentina!!! 🎉', '>sys +28 mensagens de “Parabéns!!!”'], 0, 0],
  ['prof', 'Festa junina: cada criança traz um prato doce. Sem uva-passa, por favor, já tivemos problemas.', 0, 'churras'],
  ['pais', '{kid} contou que o lanche de hoje foi “sopa de letrinha sem letrinha”. Procede? 🥣', 0, 0],
  ['prof', '{kid} foi muito bem na apresentação hoje! 👏 Esqueceu a fala, mas improvisou um rap.', 0, 'parabens'],
  ['prof', 'Precisamos conversar sobre {kid}. Nada grave: {kg:ele|ela} vendeu figurinha repetida no recreio com margem de 300%.', 0, 0],
  ['pais', 'Vamos fazer uma vaquinha pro presente da professora? {preco:15} por família. (A do ano passado nunca fechou.)', 0, 'vaquinha'],
  ['pais', ['Grupo é só pra avisos, por favor!!! 🙏', '>pais @s 🌷|bom dia com flor brilhante'], 0, 'zoeira'],
  ['pais', 'Alguém tem o livro de inglês do 5º ano pra vender? Pago em paçoca.', 0, 'pergunta'],
  ['prof', 'Reunião de pais sexta às 19h. Presença obrigatória (sempre vêm os mesmos 4).', 0, 0],
  ['pais', 'Encontrei um dente de leite na mochila do meu filho. Não é dele. De quem é?? 🦷', 0, 'pergunta'],
  ['pais', 'Piolho na sala do 3º ano de novo. Não vou falar o nome de ninguém, mas é o Enzo.', 0, 0]
];
FILL.sec = [
  ['sec', 'o carro tá pronto 😏', 0, 'amor'],
  ['sec', 'apaga essa conversa, hein', 0, 0],
  ['sec', 'tô com saudade (do pneu)', 0, 'amor'],
  ['sec', 'amanhã no mesmo lugar? (a padaria)', 0, 'pergunta'],
  ['sec', '@s 🔧|chave inglesa mandando beijo', 0, 'amor'],
  ['sec', '{spa} desconfia de alguma coisa?', 'par', 'pergunta']
];
// presos: o grupo segue sem você
const PRIS = {
  fam: [
    ['any', 'Alguém sabe d{o} {eu}? Faz tempo que não visualiza', 0, 0],
    ['mae', 'Gente, {eu} tá fazendo um “intercâmbio”. Logo volta. Não perguntem mais 🙏', 0, 0],
    ['avo', 'Mandei bolo pr{o} {eu} mas devolveram. Disseram que não pode bolo com lima dentro', 0, 0]
  ],
  ami: [
    ['any', 'alguém sabe d{o} {eu}? sumiu faz tempo', 0, 0],
    ['any', 'gente, {eu} tá “viajando” 👀 ninguém pergunta nada', 0, 'zoeira']
  ]
};

// aniversário do jogador (todo ano)
const BDAY = {
  fam: [
    ['mae', 'Parabéns, {g:meu filho|minha filha}!!! {idade} anos!!! Parece que foi ontem que eu trocava suas fraldas 😭❤️ Deus te abençoe sempre!', 0, 'aniv'],
    ['mae', '@s 🎂|PARABÉNS com fogos de artifício e glitter', 0, 'aniv'],
    ['pai', '@a 4:37|Então, {eu}... hoje é um dia especial. Quando você nasceu, eu...', 0, 'aniv'],
    ['pai', 'Parabéns, {eu}. Pai te ama. Juízo 🎂', 0, 'aniv'],
    ['avo', 'Parabéns {eu} que Deus te abençoe muito muito muito saúde e paz 🎂🎂🎂🙏🙏', 0, 'aniv'],
    ['avo', '{idade} anos, {eu}. Eu lembro quando você nasceu. Era {g:careca e chorão|careca e chorona}. Continua {g:lindo|linda}', 0, 'aniv'],
    ['tia', 'Parabéns, querid{o}!!! Felicidades mil!!! 🎉🎈🎁 Manda foto do bolo!', 0, 'aniv'],
    ['tia', 'Feliz aniversário, {eu}! Tá {g:um rapazinho|uma mocinha}, hein! E os namoros?? 😏', 'teen', 'aniv'],
    ['tia', '{idade} aninhos!!! Tá ficando velh{o}, hein? Brincadeira, tá conservad{o} 🤭', 'adult young', 'aniv'],
    ['irmao', 'parabéns, velh{o} {g:👴|👵}', 0, 'aniv'],
    ['irmao', 'feliz aniversário!! seu presente é eu não contar pra mãe aquela história 🤐', 0, 'aniv'],
    ['primo', 'Parabéns! Aproveita: meu curso de renda extra tá com 50% de desconto pra aniversariante 🤑🎂', 0, 'aniv'],
    ['conjuge', 'Parabéns, meu amor ❤️ Te amo mais que ontem e menos que amanhã (copiei da internet, mas é verdade)', 0, 'aniv'],
    ['filho', 'Parabéns, {g:pai|mãe}! Te amo! (Não esquece do meu Pix.)', 0, 'aniv'],
    ['sogro', 'Parabéns, {g:genro|nora}! Felicidades! 🎉 (Domingo tem almoço aqui, vê se aparece.)', 0, 'aniv'],
    ['any', 'Parabéns, {eu}!!! Tudo de bom 🎉🎉 (quantos anos mesmo?)', 0, 'aniv'],
    ['any', '@s 🥳|bolo dançando de chapéu de festa', 0, 'aniv'],
    ['any', 'Feliz aniversário!!! Muitos anos de vida e pouco boleto! 🎈', 0, 'aniv'],
    ['any', '{idade} anos, {eu}! Que Deus te dê muitos mais! 🎂 (Já pode furar fila sem culpa)', 'old', 'aniv']
  ],
  ami: [
    ['any', 'PARABÉNS, {EU}!!! 🎉🍻 hoje é por sua conta', 'adult', 'aniv'],
    ['any', 'parabéns!!! 🎂🎈 a gente se vê no rolê? (você paga)', 0, 'aniv'],
    ['best', 'Feliz aniversário pra pessoa mais doida que eu conheço! Obrigad{sg:o|a} por aguentar minhas crises. Te amo! (Vou postar uma foto feia sua no Bobogram.)', 0, 'aniv'],
    ['any', '@s 🎂|bolo pegando fogo (igual você)', 0, 'aniv'],
    ['any', 'parabéns, {eu}!!! {idade} anos e ainda não aprendeu a chegar no horário 😂', 0, 'aniv'],
    ['amigo', 'feliz aniversário!! vi no Bobogram que era hoje, desculpa, não lembrava 🙈', 0, 'aniv']
  ],
  trab: [
    ['colega', 'Parabéns, {eu}! Tem bolo na copa às 15h 🎂 (vaquinha de {preco:10} por pessoa)', 0, 'aniv'],
    ['chefe', 'Parabéns, {eu}! Muito sucesso! 🎉 Lembra do relatório de segunda 😉', 0, 'aniv'],
    ['any', 'Feliz aniversário! 🎈 (Quem é {eu}? Brincadeira kkk)', 0, 'aniv']
  ],
  amor: [
    ['par', 'Feliz aniversário, amor!!! ❤️🎂 Hoje o jantar é por minha conta (rodízio, não se empolga)', 0, 'aniv'],
    ['par', 'Parabéns pra pessoa mais linda do mundo 🥰 Seu presente tá escondido. Não procura no armário. (Tá no armário.)', 0, 'aniv']
  ]
};

// reações a acontecimentos reais do ano
const REACT = {
  casou: {
    fam: [
      ['mae', '{g:Meu filho|Minha filha} casou!!! 😭😭 Que Deus abençoe essa união! Bem-vind{vg:o|a} à família, {v} ❤️', 0, 'parabens'],
      ['avo', 'Que Deus abençoe os noivos. Quando vem o bisneto?', 0, 'parabens'],
      ['tia', 'Lindo casamento!!! Só o bolo que tava meio seco 🤭 Mas tudo lindo!', 0, 'parabens'],
      ['tio', 'Bem-vind{vg:o|a} à família, {v}! Agora você também tem que aguentar este grupo kkkk', 0, 'parabens'],
      ['primo', 'Parabéns aos noivos!!! Aproveitem meu curso “Finanças para recém-casados”: só {preco:497} 💍💸', 0, 'curso'],
      ['any', '@f 💒|Foto oficial do casamento de {eu} e {v} (a tia na frente de todo mundo)', 0, 'foto'],
      ['pai', 'Parabéns, {g:filho|filha}. {v}, cuida bem {g:dele|dela}, hein. E vice-versa.', 0, 'parabens'],
      ['sogro', 'Bem-vind{o} oficialmente à família! Cuida bem {vg:do meu filho|da minha filha}, hein 👀', 0, 'parabens']
    ],
    ami: [
      ['any', 'CASOU!!! quem diria, {eu} 😭💍', 0, 'parabens'],
      ['any', 'o open bar do casamento foi histórico. ainda tô me recuperando 🥴', 'adult', 'zoeira'],
      ['best', 'eu chorei mais que {g:o noivo|a noiva}. e olha que nem era eu casando', 0, 'parabens']
    ],
    trab: [
      ['colega', 'Parabéns pelo casamento, {eu}! 💍 Vaquinha pro presente: {preco:20} cada (aceitamos Pix)', 0, 'parabens'],
      ['chefe', 'Felicidades ao casal, {eu}! A lua de mel pode ser em fevereiro? É que tem fechamento.', 0, 'cobra']
    ]
  },
  namoro: {
    fam: [
      ['mae', 'Quem é {v}?? Traz no almoço de domingo!!! 👀', 0, 'churras'],
      ['tia', 'Fiquei sabendo que {eu} tá namorando 😏 Quando é o casamento? Já tenho o vestido.', 0, 'zoeira'],
      ['avo', '{eu} traz {v} pra eu conhecer. Vou fazer bolo', 0, 0],
      ['irmao', 'kkkkkkk coitad{vg:o|a} d{vg:o|a} {v}', 0, 'zoeira'],
      ['pai', 'Quero conhecer essa pessoa. E saber quais são as intenções 🧐', 0, 0]
    ],
    ami: [
      ['any', '{eu} desencalhou!!! 🎉🎉🎉', 0, 'zoeira'],
      ['any', 'pronto, mais {g:um|uma} que vai sumir do grupo porque tá namorando 😒', 0, 'zoeira'],
      ['best', 'eu shippei vocês antes de todo mundo, quero crédito', 0, 'parabens']
    ]
  },
  noivou: {
    fam: [
      ['mae', 'NOIVOU!!! 💍😭 Já tô vendo a roupa do casamento!!!', 0, 'parabens'],
      ['tia', 'Que lindo!!! Já posso escolher minha roupa? Vou de rosa-choque, já aviso 💖', 0, 'parabens'],
      ['avo', 'Parabéns aos noivos. Casem logo que eu quero dançar a valsa', 0, 'parabens']
    ],
    ami: [['any', 'NOIVOU 💍 já quero saber quem vai ser padrinho ou madrinha (eu)', 0, 'parabens']]
  },
  filho: {
    fam: [
      ['mae', 'Chegou {v}!!! A vovó coruja aqui tá chorando 😭👶❤️', 0, 'parabens'],
      ['avo', '{vg:Meu bisneto|Minha bisneta}! Que Deus abençoe {v}. Quando trazem pra eu conhecer', 0, 'parabens'],
      ['pai', 'Parabéns, {g:filho|filha}. Agora você vai entender tudo o que eu passei kkkkk', 0, 'parabens'],
      ['sogro', '{vg:Meu neto|Minha neta}!!! Puxou o lado de cá da família, certeza 😌', 0, 'parabens'],
      ['tia', 'Que coisa mais linda!!! Puxou a tia 😍', 0, 'parabens'],
      ['irmao', 'virei {sg:tio|tia}!!! vou ser {sg:o tio|a tia} legal que dá refrigerante escondido 🥤', 0, 'parabens'],
      ['primo', 'Parabéns! Já pensaram em fazer um Bobogram pra {v}? Bebê influencer dá muito dinheiro 🤑', 0, 'curso'],
      ['any', 'Bem-vind{vg:o|a} à família, {v}!!! 👶🎉', 0, 'parabens']
    ],
    ami: [
      ['any', 'bem-vind{vg:o|a}, {v}! 👶 {g:seu pai|sua mãe} é doid{o}, mas a gente ama', 0, 'parabens'],
      ['any', 'pronto, nunca mais vai no rolê 😢 parabéns!!', 0, 'zoeira']
    ],
    trab: [
      ['chefe', 'Parabéns pelo bebê, {eu}! 👶 A licença acaba quando mesmo? Só curiosidade.', 0, 'cobra'],
      ['colega', 'Parabéns, {eu}! 🍼 Deixamos uma lata de leite em pó na sua mesa (foi o que deu a vaquinha)', 0, 'parabens']
    ]
  },
  neto: {
    fam: [
      ['any', 'Parabéns, {g:vovô|vovó}!!! {v} é a sua cara 👶', 0, 'parabens'],
      ['filho', '{g:Pai|Mãe}, para de mandar foto d{vg:o|a} {v} no grupo a cada 5 minutos 😂', 0, 'zoeira'],
      ['any', '@f 👶|{v} com a roupinha que {g:o vovô|a vovó} deu (3 números maior)', 0, 'foto']
    ]
  },
  sobrinho: {
    fam: [
      ['who', '@f 👶|Chegou {v}!!! 3,2 kg de pura fofura 😭❤️', 0, 'foto'],
      ['mae', 'Mais {vg:um neto|uma neta}!!! {v}, a vovó te ama 🥹', 0, 'parabens'],
      ['tia', 'Que bebê lindo!!! A cara do pai. Ou da mãe. Sei lá, é a cara de bebê 😍', 0, 'parabens'],
      ['avo', '{vg:Mais um bisneto|Mais uma bisneta}. Que Deus abençoe. Precisa de touca, tá frio', 0, 'parabens']
    ]
  },
  cunhado: {
    fam: [
      ['who', '@f 💒|Casamos!!! Obrigad{sg:o|a} a todos que foram (e aos que mandaram Pix) ❤️', 0, 'foto'],
      ['mae', '{wg:Mais um filho casado|Mais uma filha casada}!!! Agora só falta {eu} 😏', 'single', 'zoeira'],
      ['tia', 'O bolo tava uma delícia. Peguei 3 pedaços pra viagem 🍰', 0, 'zoeira'],
      ['any', 'Bem-vind{vg:o|a} à família, {v}! Regra número 1: nunca discuta com a vó 😂', 'avo', 'parabens']
    ]
  },
  entrou: {
    fam: [
      ['mae', 'Seja bem-vind{vg:o|a} à família, {v}! 🎉 Aqui a gente manda bom dia todo dia, viu?', 0, 'parabens'],
      ['tia', 'Bem-vind{vg:o|a}, {v}!!! Já pode mandar as fotos do casamento aqui 😍', 0, 'foto'],
      ['avo', 'Bem-vind{vg:o|a} {v}. Gosta de bolo de fubá?', 0, 'pergunta']
    ]
  },
  sogrojoin: {
    fam: [
      ['who', 'Oi, família! Obrigad{sg:o|a} por me adicionar 🙏 Já aviso: mando bom dia todo dia 🌻', 0, 'bomdia'],
      ['mae', 'Seja bem-vind{wg:o|a}, {wf}! Agora somos uma família só ❤️', 0, 0],
      ['tia', 'Bem-vind{wg:o|a}!!! Aqui tem uma regra só: responder o bom dia da tia 🌻', 0, 'bomdia']
    ]
  },
  kidjoin: {
    fam: [
      ['who', ['oi', 'quem é todo mundo aqui?'], 0, 0],
      ['avo', 'Bem-vind{wg:o|a} {w}. Manda foto', 0, 0],
      ['mae', 'Que lindo, {w} no grupo! 🥹 Agora são três gerações mandando figurinha', 0, 0],
      ['tia', 'Olha quem chegou!!! Regra número 1: responder o bom dia da tia 🌻', 0, 'bomdia']
    ]
  },
  join: {
    fam: [
      ['any', 'Bem-vind{wg:o|a}, {w}! 👋', 0, 0],
      ['avo', 'Bem-vind{wg:o|a} {w}', 0, 0]
    ]
  },
  formou: {
    fam: [
      ['mae', '{g:Meu filho|Minha filha} formad{o}!!! 🎓 Diploma de {v} na mão! Vou pendurar na sala!', 0, 'parabens'],
      ['avo', 'Formad{o}! Agora é {g:doutor|doutora} {eu} 🎓', 0, 'parabens'],
      ['pai', 'Parabéns! Agora é procurar emprego kkkk (pai tá orgulhoso, só não sabe demonstrar)', 0, 'parabens'],
      ['tia', 'Parabéns!!! Agora só falta o casamento 😏', 'single', 'zoeira'],
      ['primo', 'Diploma de {v}? Parabéns! Mas diploma não paga boleto. Meu curso paga 🤑', 0, 'curso'],
      ['any', '@f 🎓|{eu} jogando o capelo pro alto (caiu na cabeça do tio)', 0, 'foto']
    ],
    ami: [
      ['any', 'FORMOU!!! 🎓 churrasco de formatura quando??', 0, 'parabens'],
      ['any', 'parabéns, {g:doutor|doutora} kkkk agora assina meus atestados', 'adult', 'zoeira']
    ]
  },
  emprego: {
    fam: [
      ['mae', '{g:Meu filho|Minha filha} agora é {v}!!! Contem pra todo mundo 🥹', 0, 'parabens'],
      ['avo', 'Parabéns pelo emprego {eu}. Se precisar de marmita {sg:o vô|a vó} faz', 0, 'parabens'],
      ['tia', 'Arrumou emprego? Então já pode me emprestar {preco:500} kkkk brincadeira (não é)', 0, 'pix'],
      ['pai', 'Parabéns! Chega cedo, sai tarde e não discute com o chefe. E não esquece o crachá.', 0, 'parabens'],
      ['primo', 'Emprego de carteira assinada? Coitad{o}. Meu curso te liberta disso em 30 dias 🤑', 0, 'curso']
    ],
    ami: [
      ['any', '{eu} agora é {v} 😎 a primeira rodada é sua', 0, 'parabens'],
      ['any', 'parabéns pelo trampo!!! agora some do grupo em horário comercial, né', 0, 'zoeira']
    ]
  },
  demitido: {
    fam: [
      ['mae', 'Calma, {g:filho|filha}. Emprego vem e vai. Se precisar, seu quarto tá do mesmo jeito 🙏', 0, 'apoio'],
      ['tia', 'Sem emprego? Na minha época a gente trabalhava até cair 🙄', 0, 0],
      ['primo', 'Sem emprego? Momento PERFEITO pra empreender comigo!!! 🤑🤑', 0, 'curso'],
      ['pai', 'Manda o currículo que eu imprimo na papelaria. Coloca que você sabe planilha.', 0, 'apoio']
    ],
    ami: [
      ['any', 'a firma que perdeu!!! 💪', 0, 'apoio'],
      ['any', 'bora comemorar sua liberdade? 🍻 (você paga com o acerto)', 'adult', 'role']
    ]
  },
  promocao: {
    fam: [
      ['mae', 'PROMOVID{O}!!! Agora é {v}!!! 👏👏👏', 0, 'parabens'],
      ['tia', 'Promoção? Então o churrasco desse ano é por sua conta 😏', 0, 'churras'],
      ['avo', 'Parabéns pela promoção. Agora compra um casaco melhor', 0, 'parabens']
    ],
    trab: [
      ['chefe', 'Parabéns pela promoção, {eu}! Grandes poderes, grandes reuniões 💼', 0, 'parabens'],
      ['colega', 'Parabéns!!! (puxa-saco 😒) brincadeira kkk (não é)', 0, 'zoeira'],
      ['colega', 'Parabéns, {eu}! Agora o café da copa é responsabilidade sua ☕', 0, 'parabens']
    ],
    ami: [['any', 'promovid{o}!!! agora paga a pizza 🍕', 0, 'parabens']]
  },
  aposentou: {
    fam: [
      ['any', 'Aposentad{o}!!! Agora é só pijama, novela e reclamar do preço das coisas 😎', 0, 'parabens'],
      ['tia', 'Bem-vind{o} ao clube da hidroginástica! Às terças tem forró 💃', 0, 'parabens'],
      ['filho', '{g:Pai|Mãe} aposentad{o} = babá oficial dos netos 😇', 0, 'zoeira']
    ],
    trab: [
      ['any', 'Obrigad{sg:o|a} por tudo, {eu}! Vamos sentir falta (principalmente do seu bolo de fubá) 🎂', 0, 'parabens'],
      ['any', 'Boa aposentadoria! Pode sair do grupo, mas o boleto da vaquinha continua 😂', 0, 'zoeira']
    ],
    ami: [['any', 'aposentou!!! agora não tem desculpa pra faltar no rolê', 0, 'role']]
  },
  preso: {
    fam: [
      ['mae', 'Gente, vamos orar pel{o} {eu} 🙏 (não perguntem)', 0, 0],
      ['tia', 'Fiquei sabendo... Na nossa família NUNCA... ah não, teve o tio Zé em 98.', 0, 0],
      ['avo', '{eu} foi fazer intercâmbio? Ninguém me responde', 0, 0],
      ['pai', 'Ninguém comenta nada no almoço de domingo. Combinado?', 0, 0],
      ['primo', 'Se precisar de advogado, tenho um curso de “Direito em 3 dias” 📚', 0, 'curso']
    ],
    ami: [
      ['any', 'gente, {eu} foi pres{o}?? 😳', 0, 0],
      ['any', 'vou mandar um bolo com uma lima dentro 🎂', 0, 'zoeira'],
      ['best', 'eu sempre disse que {g:ele|ela} ia longe. não era bem isso que eu queria dizer', 0, 'zoeira']
    ]
  },
  solto: {
    fam: [
      ['mae', '{g:Meu filho|Minha filha} voltou!!! 🙏 Vou fazer seu prato preferido!', 0, 'parabens'],
      ['tia', 'Bem-vind{o} de volta do “intercâmbio” 😏', 0, 'zoeira'],
      ['avo', 'Que bom que voltou da viagem {eu}. Trouxe lembrancinha?', 0, 0],
      ['pai', 'Bem-vind{o} de volta. Agora juízo, pelo amor de Deus.', 0, 0]
    ],
    ami: [
      ['any', 'LIBERDADE!!! 🕊️ a primeira rodada é por nossa conta', 0, 'parabens'],
      ['any', 'e aí, como era a comida lá? perguntando pra um trabalho da escola', 0, 'zoeira']
    ]
  },
  mudou: {
    fam: [
      ['mae', '{g:Meu filho|Minha filha} mudou de país!!! 😭 Agora mora em: {v}. Leva casaco!!!', 0, 0],
      ['avo', '{eu} mudou pra onde? {v}? Fica longe? Dá pra ir de ônibus?', 0, 'pergunta'],
      ['tia', 'Me traz um chocolate de lá!!! E uma bolsa. E um perfume 😂', 0, 'zoeira'],
      ['pai', 'Lá tem feijão? Leva uns 5 quilos na mala, por garantia.', 0, 0],
      ['primo', 'Morando fora? Vende meu curso por aí, em moeda forte 🤑', 0, 'curso']
    ],
    ami: [
      ['any', 'vai lá, {g:gringo|gringa} 😭 traz lembrancinha', 0, 0],
      ['any', 'já tá falando com sotaque? manda áudio pra gente avaliar', 0, 'zoeira']
    ]
  },
  voltou: {
    fam: [
      ['mae', 'Voltou pra casa!!! 😭 Vou fazer feijoada!', 0, 'parabens'],
      ['tia', 'Voltou? Cadê meu chocolate importado??', 0, 'zoeira'],
      ['avo', 'Que bom que voltou {eu}. Lá fora não tem comida de vó', 0, 0]
    ],
    ami: [['any', 'voltou!!! e aí, vai falar com sotaque ou não?', 0, 'zoeira']]
  },
  famoso: {
    fam: [
      ['mae', '{g:Meu filho|Minha filha} tá na TV!!! Liguem na Rede Bobo!!! 📺😭', 0, 'parabens'],
      ['tia', 'Agora que é famos{o} vai esquecer da tia? Me manda um autógrafo e um Pix 😘', 0, 'pix'],
      ['avo', 'Vi você na TV {eu}. Tava bonit{o}, mas precisa cortar esse cabelo', 0, 0],
      ['primo', 'Faz uma parceria comigo? É só divulgar meu curso pros seus seguidores 🙏🤑', 0, 'curso'],
      ['pai', 'O pessoal da padaria pediu autógrafo. Eu assinei por você 👍', 0, 'zoeira']
    ],
    ami: [
      ['any', 'gente, eu conheço famoso 😎 ({eu}, segue de volta?)', 0, 'zoeira'],
      ['any', 'vi você no Bobogram com {seg} seguidores. ainda lembra da gente? 🥺', 0, 0]
    ]
  },
  rico: {
    fam: [
      ['tia', '{eu}, querid{o}, você sabe que sempre foi {g:meu sobrinho preferido|minha sobrinha preferida}, né? ❤️ (Pix: tia.querida@bobo)', 0, 'pix'],
      ['primo', 'Vamos abrir um negócio??? Você entra com o dinheiro e eu com a ideia 🤝💡', 0, 'curso'],
      ['mae', 'Guarda esse dinheiro, {g:filho|filha}! Não conta pra ninguém!!! (Só contei pra sua tia.)', 0, 0],
      ['avo', 'Parabéns {eu}. Agora paga meu plano de saúde', 0, 'pix'],
      ['tio', 'Lembra quando eu te dei {preco:5} de mesada quando você era pequen{o}? Pois é. Juros.', 0, 'pix'],
      ['any', 'Gente, alguém lembra de ter um parente rico? Eu lembro: {eu}! ❤️🤑', 0, 'zoeira']
    ],
    ami: [
      ['any', 'amig{o} ric{o} ✨ finalmente', 0, 'zoeira'],
      ['any', 'a próxima viagem da turma é por sua conta, né? né?? 🥺', 0, 'pix']
    ]
  },
  divida: {
    fam: [
      ['mae', '{g:Filho|Filha}, chegou uma carta de cobrança aqui no seu nome. Não abri. (Abri.)', 0, 0],
      ['primo', 'Endividad{o}? Tenho a solução: meu curso de renda extra, parcelado em 12x 🤑', 0, 'curso'],
      ['tia', 'Quer que eu te empreste? Juros de tia: só 15% ao mês 😇', 0, 'pix']
    ],
    ami: [['any', 'quebrad{o} igual a gente? bem-vind{o} ao clube 🫂', 0, 'apoio']]
  },
  doente: {
    fam: [
      ['mae', 'Tá tomando o remédio direitinho? Toma chá de boldo também. E passa pomada mentolada. Pomada mentolada cura tudo.', 0, 'doente'],
      ['avo', 'Faz chá de alho com limão e mel. Cura {v} e mau-olhado', 0, 'doente'],
      ['tia', 'Minha vizinha teve {v} e ficou ótima! (Depois de 4 anos.)', 0, 'doente'],
      ['pai', 'Melhoras. Se precisar de carona pro posto, avisa 🚗', 0, 'doente'],
      ['any', 'Melhoras, {eu}!!! 🙏 Repouso e muita água', 0, 'doente']
    ],
    ami: [
      ['any', 'melhoras!!! 🙏 se precisar de série pra maratonar eu mando a lista', 0, 'doente'],
      ['any', 'melhoras!! mas não vale faltar no meu aniversário', 0, 'doente']
    ],
    trab: [['chefe', 'Melhoras, {eu}! Descansa. Mas, se puder, dá uma olhadinha no e-mail 🙂', 0, 'cobra']],
    amor: [['par', 'Tô levando sopa e um cobertor. E vou ficar aí reclamando que você não se cuida ❤️', 0, 'amor']]
  },
  doente_serio: {
    fam: [
      ['mae', 'Estamos com você, {eu}. Força! ❤️🙏', 0, 'apoio'],
      ['avo', 'Estou rezando todos os dias por você {eu}. Você é forte', 0, 'apoio'],
      ['any', 'Qualquer coisa que precisar, estamos aqui ❤️', 0, 'apoio']
    ],
    ami: [['any', 'tô contigo, {eu}. o que precisar, chama ❤️', 0, 'apoio']],
    amor: [['par', 'A gente vai passar por isso junto. Te amo ❤️', 0, 'amor']]
  },
  morte: {
    fam: [
      ['mae', 'Descanse em paz, {v} 🕊️ Que Deus conforte o coração de todos nós.', 0, 'luto'],
      ['avo', 'Meus sentimentos a todos. {v} agora está com Deus 🙏', 0, 'luto'],
      ['tia', 'Que tristeza... {v} vai fazer muita falta 😢 Vou fazer um vídeo com fotos pra gente lembrar.', 0, 'luto'],
      ['any', '@f 🕯️|Foto antiga de {v} sorrindo num Natal de anos atrás', 0, 'luto'],
      ['pai', 'Força, família. Estamos juntos.', 0, 'luto'],
      ['any', '🙏🕊️', 0, 'luto'],
      ['any', 'Meus sentimentos a todos ❤️ {v} sempre vai estar com a gente.', 0, 'luto'],
      ['conjuge', 'Tô aqui com você, amor. Pra tudo ❤️', 0, 'luto']
    ],
    ami: [
      ['any', 'meus sentimentos, {eu} ❤️ conta com a gente', 0, 'luto'],
      ['best', 'se precisar de qualquer coisa, qualquer hora, me chama. tô aqui 🫂', 0, 'luto']
    ],
    trab: [
      ['chefe', 'Meus sentimentos, {eu}. Tire os dias que precisar.', 0, 'luto'],
      ['colega', 'Sentimentos, {eu}. Fizemos uma vaquinha pra coroa de flores 💐', 0, 'luto']
    ],
    amor: [['par', 'Tô indo aí. Não precisa falar nada ❤️', 0, 'luto']]
  },
  morte_pet: {
    fam: [
      ['any', '{v} foi pro céu dos bichinhos 🌈🐾', 0, 'luto'],
      ['avo', '{v} era um bom bichinho. Descanse em paz 🐾', 0, 'luto'],
      ['mae', 'Que dó d{vg:o|a} {v} 😢 Vai fazer falta na porta esperando a gente chegar.', 0, 'luto']
    ],
    ami: [['any', 'RIP {v} 🌈 melhor pet do mundo', 0, 'luto']]
  },
  divorcio: {
    fam: [
      ['mae', 'Eu sempre soube. Mãe sabe dessas coisas 🙄 Mas tô do seu lado ❤️', 0, 'apoio'],
      ['tia', 'Separou? Tenho uma pessoa da hidroginástica que tá solteira... 👀', 0, 'zoeira'],
      ['avo', 'No meu tempo a gente casava pra sempre. ({sg:Sua avó que o diga, coitada|Seu avô que o diga, coitado})', 0, 'zoeira'],
      ['any', 'Força, {eu}! Bola pra frente 💪', 0, 'apoio']
    ],
    ami: [
      ['any', 'bora sair pra comemorar? digo, pra superar 🍻', 'adult', 'role'],
      ['best', 'eu nunca gostei d{vg:o|a} {v}. pronto, falei.', 0, 'zoeira']
    ]
  },
  casa: {
    fam: [
      ['mae', 'Casa própria!!! 🏡😭 Chá de casa nova quando?', 0, 'parabens'],
      ['tia', 'Vou levar um pano de prato bordado de presente! (Já bordei seu nome errado)', 0, 'parabens'],
      ['pai', 'Já olhou os canos? Olha os canos. Sempre olhe os canos.', 0, 0],
      ['primo', 'Parabéns! Me aluga um quarto pro meu escritório de cursos? Pago em visibilidade.', 0, 'curso']
    ],
    ami: [['any', 'open house quando??? eu levo o gelo 🧊', 0, 'role']]
  },
  carro: {
    fam: [
      ['pai', 'Já trocou o óleo? Calibrou os pneus? Viu o estepe? Tem triângulo?', 0, 'pergunta'],
      ['tia', 'Me dá uma carona pro shopping no sábado? É rapidinho (3 horas)', 0, 'pergunta'],
      ['avo', 'Cuidado na estrada {eu}. Não corre. E não dá carona pra estranho', 0, 0]
    ],
    ami: [['any', 'agora a turma tem motorista oficial 🚗😎', 0, 'zoeira']]
  },
  pet: {
    fam: [
      ['mae', 'Que coisa mais linda!!! Mais um neto pra mim 🐾', 0, 'parabens'],
      ['avo', 'Que bichinho bonito. Come ração ou comida de gente', 0, 'pergunta'],
      ['any', 'Manda foto d{vg:o|a} {v}!!! 😍', 0, 'foto']
    ],
    ami: [['any', 'manda foto d{vg:o|a} {v} AGORA 🐾', 0, 'foto']]
  },
  saiucasa: {
    fam: [
      ['mae', 'Meu bebê saiu de casa 😭 O quarto vai virar closet. Brincadeira. (Não é.)', 0, 0],
      ['pai', 'Leva a furadeira emprestada. E devolve.', 0, 0],
      ['tia', 'Já pode fazer o chá de casa nova!!! Eu levo o pano de prato 🎁', 0, 'churras']
    ]
  },
  momento: {
    fam: [
      ['tia', 'Vi no Bobogram: “{v}” 😱 É verdade isso, {eu}???', 0, 'pergunta'],
      ['mae', 'Olha só: “{v}” 🥹 {g:Esse é meu filho|Essa é minha filha}!', 0, 'parabens'],
      ['avo', 'Me contaram que: “{v}”. Alguém confirma?', 0, 'pergunta'],
      ['any', 'Contaram no almoço de domingo: “{v}”. Que história, hein!', 0, 'zoeira']
    ],
    ami: [
      ['any', 'é verdade isso? “{v}” 😂', 0, 'zoeira'],
      ['any', 'isso entrou pra história do grupo: “{v}” 🏆', 0, 'parabens']
    ]
  },
  copa: {
    fam: [
      ['any', 'É CAMPEÃOOOOOO 🇧🇷🏆🇧🇷🏆', 0, 'parabens'],
      ['tio', 'EU DISSE QUE ERA NOSSO!!! (não disse, mas pensei)', 0, 'zoeira'],
      ['avo', 'Que gol foi esse meu Deus. Chorei igual criança', 0, 'parabens'],
      ['any', '@s 🏆|troféu com glitter verde e amarelo', 0, 'parabens']
    ],
    ami: [['any', 'CAMPEÃO DO MUNDOOOO 🇧🇷🏆 buzinaço na minha rua até agora', 0, 'parabens']],
    trab: [['chefe', 'Amanhã o expediente começa às 10h. Pela pátria 🇧🇷', 0, 'parabens']]
  },
  copaperdeu: {
    fam: [
      ['tio', 'Culpa do técnico. Eu escalaria melhor (escalo meu time no videogame).', 0, 'zoeira'],
      ['any', 'Daqui a 4 anos é nossa. Ou daqui a 8. Uma hora vai.', 0, 0]
    ],
    ami: [['any', 'luto oficial de 3 dias 🖤⚽', 0, 'zoeira']]
  },
  eleicao: {
    fam: [
      ['tio', '@w (textão de 47 parágrafos sobre “o que está acontecendo com este país”)', 0, 'pol'],
      ['mae', 'GENTE, NADA DE POLÍTICA NO GRUPO!!! 😡 Aqui é lugar de bom dia e foto de comida.', 0, 'pol'],
      ['tia', 'Pra mim são todos iguais. (Manda 12 correntes sobre o assunto)', 0, 'pol'],
      ['primo', 'Vote em mim pra {sg:vereador|vereadora}! Número 45678. Prometo curso grátis pra todo mundo 🗳️', 0, 'pol'],
      ['any', ['>sys {n} saiu do grupo', '>sys {adm} adicionou {n}', 'Saí sem querer'], 0, 'pol']
    ],
    ami: [
      ['any', 'regra do grupo: proibido falar de política. permitido: meme sobre quem fala de política', 0, 'pol'],
      ['any', 'quem perder a aposta do segundo turno paga o churrasco 🍖', 'adult', 'churras']
    ]
  },
  news: {
    fam: [
      ['tia', '@w URGENTE!!! “{v}” 😱😱 REPASSEM!!!', 0, 'fake'],
      ['pai', 'Vocês viram isso? “{v}” No meu tempo não tinha essas coisas.', 0, 0],
      ['avo', 'Vi no jornal: {v}', 0, 0]
    ],
    ami: [
      ['any', 'gente: “{v}” 💀💀', 0, 'zoeira'],
      ['any', 'kkkkkk viram essa? “{v}”', 0, 'meme']
    ],
    trab: [['colega', 'Viram a notícia? “{v}” Vai ter reunião sobre isso, certeza.', 0, 'zoeira']]
  },
  heranca: {
    fam: [
      ['any', 'Descanse em paz, {v} 🕊️ Pra sempre no nosso coração.', 0, 'luto'],
      ['tia', '{v} era quem mais mandava bom dia nesse grupo. Vai fazer falta 🌻', 0, 'luto'],
      ['any', 'Que Deus conforte essa família 🙏 Estamos juntos.', 0, 'luto'],
      ['primo', 'Meus sentimentos. E o testamento, alguém já leu? (Perguntando por um amigo.)', 0, 'zoeira']
    ]
  }
};

// boas-vindas quando um grupo é criado
const WELCOME = {
  fam: [
    ['mae', 'Bem-vind{o} ao grupo, {eu}!!! Agora você tem celular, hein. Juízo! 📱', 0, 0],
    ['avo', 'Bem-vind{o} {eu}. Manda foto', 0, 0],
    ['tia', 'Que lindo, {eu} no grupo!!! Regra número 1: responder o bom dia da tia 🌻', 0, 'bomdia'],
    ['pai', 'Bem-vind{o}. Não manda corrente. (Isso é com você, tia.)', 0, 0],
    ['irmao', 'ah não, {g:o pirralho|a pirralha} chegou 🙄', 0, 'zoeira'],
    ['primo', 'Bem-vind{o}, {g:primo|prima}! Já pensou em ganhar dinheiro desde cedo? Me chama no privado 🤑', 0, 'curso']
  ],
  ami: [
    ['any', 'chegou quem faltava 😎', 0, 0],
    ['any', 'agora sim o grupo tá completo', 0, 0],
    ['any', 'regra do grupo: não tem regra', 0, 'zoeira'],
    ['amigo', 'quem adicionou {g:esse aí|essa aí}? brincadeira kkkk bem-vind{o}', 0, 'zoeira']
  ],
  trab: [
    ['chefe', 'Bem-vind{o}, {eu}! 👋 Este é o grupo oficial da equipe. Só assuntos de trabalho, por favor.', 0, 0],
    ['colega', 'Bem-vind{o}! Dica de sobrevivência: silencia o grupo depois das 18h. Confia 🤫', 0, 0],
    ['any', '@s 👋|cachorro de gravata dando boas-vindas', 0, 0]
  ],
  cond: [
    ['sind', 'Seja bem-vind{o}, morador{g:|a}! Favor ler o regulamento interno (87 páginas) 📜', 0, 0],
    ['mor', 'Bem-vind{o}! Qual apartamento? (Pergunto pra saber de quem reclamar) 😅', 0, 'pergunta']
  ],
  esc: [
    ['prof', 'Bem-vindos, pais e responsáveis! Este grupo é SOMENTE para avisos 🙏', 0, 0],
    ['pais', '@s 🌷|bom dia com flor brilhante e passarinho', 0, 'bomdia']
  ],
  amor: [
    ['par', 'oi 😊', 0, 'amor'],
    ['par', 'Salvei seu número como “{eu} ❤️”. Tá bom assim? 🙈', 0, 'amor'],
    ['par', 'Adorei hoje. Repete? 🥰', 0, 'amor']
  ],
  sec: [['sec', 'Me salva como “{alias}”. Por segurança 🤫', 0, 0]]
};

// voltar pro grupo depois de sair (com vergonha)
const VOLTA = {
  fam: [
    ['mae', 'Ainda bem que voltou. Achei que tinha acontecido alguma coisa 😭', 0, 0],
    ['tia', 'Olha quem voltou 👀', 0, 'zoeira'],
    ['avo', 'Bem-vind{o} de volta {eu}. Onde você estava', 0, 0],
    ['irmao', 'kkkkkkkkkk durou pouco', 0, 'zoeira'],
    ['pai', '{g:O filho pródigo|A filha pródiga} voltou 🙌', 0, 0],
    ['any', 'Sentimos sua falta (não sentimos, foi bem tranquilo)', 0, 'zoeira']
  ],
  ami: [
    ['any', '{g:aquele|aquela} que saiu voltou kkkkkk', 0, 'zoeira'],
    ['any', 'ninguém percebeu que você tinha saído, relaxa', 0, 'zoeira'],
    ['best', 'fui eu que te adicionei de volta, de nada 🙄', 0, 0]
  ],
  trab: [
    ['chefe', 'Saiu sem querer, né? 🙂', 0, 'cobra'],
    ['colega', 'Bem-vind{o} de volta! Você perdeu 3 reuniões e uma vaquinha 🙃', 0, 'zoeira']
  ],
  cond: [
    ['sind', 'Conforme ata da assembleia de 2019, a participação no grupo é obrigatória 🙂', 0, 0],
    ['mor', 'Voltou? Qual apartamento você é mesmo?', 0, 'pergunta']
  ],
  esc: [
    ['prof', 'Bem-vind{o} de volta! Amanhã tem aula (talvez).', 0, 0],
    ['pais', 'Ufa, achei que você ia perder o aviso da vaquinha 😅', 0, 'vaquinha']
  ]
};

// =====================================================================
// estado
// =====================================================================
const st = () => { const G = B.G; if (!G.zap || G.zap.v !== 1) G.zap = { v: 1, c: {}, s: null, tk: 0, pop: 0, out: 0, tot: 0, bd: 0 }; return G.zap; };

// ---------- membros ----------
const FAMR = ['mae', 'pai', 'padrasto', 'irmao', 'avo', 'tio', 'primo', 'conjuge', 'filho', 'neto', 'cunhado', 'sobrinho', 'enteado', 'sogro'];
const KIDREL = ['irmao', 'primo', 'filho', 'neto', 'cunhado', 'sobrinho', 'enteado'];
const lab = p => {
  const f = p.g === 'f', n = p.first;
  switch (p.rel) {
    case 'mae': return 'Mãe';
    case 'pai': return 'Pai';
    case 'avo': return (f ? 'Vó ' : 'Vô ') + n;
    case 'tio': return (f ? 'Tia ' : 'Tio ') + n;
    case 'primo': return (f ? 'Prima ' : 'Primo ') + n;
    case 'conjuge': case 'namorado': case 'noivo': return n + ' ❤️';
    case 'padrasto': return n + (f ? ' (madrasta)' : ' (padrasto)');
    case 'sogro': return (f ? 'Sogra ' : 'Sogro ') + n;
    case 'chefe': return n + ' (chefe)';
    case 'melhoramigo': return n + ' ⭐';
    default: return n;
  }
};
const famRole = p => p.rel === 'tio' ? (p.g === 'f' ? 'tia' : 'tio') : ['mae', 'pai', 'avo', 'primo', 'irmao', 'conjuge', 'filho', 'sogro'].includes(p.rel) ? p.rel : 'outro';
const col = s => hash(s) % 8;
const M = (p, r, n) => { n = n || lab(p); return { k: p.id, p, n, g: p.g, r, c: col(n) }; };
const XM = x => ({ k: x.k, p: null, n: x.n, g: x.g, r: x.r, c: col(x.n) });
const ME = () => ({ k: 'me', me: true, n: 'Você', g: B.G.me.g, r: 'me', c: 0 });
const members = (k, c) => {
  const G = B.G, out = [];
  if (k === 'fam') { for (const p of G.npcs) if (p.alive && FAMR.includes(p.rel) && !(p.rel === 'pai' && p.away && p.bond < 5) && !(KIDREL.includes(p.rel) && p.age < 11)) out.push(M(p, famRole(p))); }
  else if (k === 'ami') B.friends().filter(p => p.age >= 11).forEach(p => out.push(M(p, p.rel === 'melhoramigo' ? 'best' : 'amigo')));
  else if (k === 'trab') { B.npcs('chefe').forEach(p => out.push(M(p, 'chefe'))); B.npcs('colega').filter(p => p.age >= 18).slice(0, 4).forEach(p => out.push(M(p, 'colega'))); }
  else if (k === 'amor' || k === 'sec') { const p = B.npc(c.pid); if (p && p.alive && (k === 'sec' ? p.rel === 'amante' : ['namorado', 'noivo', 'conjuge'].includes(p.rel))) out.push(M(p, k === 'sec' ? 'sec' : 'par', p.first)); }
  for (const x of (c.x || [])) out.push(XM(x));
  return out;
};
const admin = (k, mem) => {
  const f = r => mem.find(m => m.r === r);
  const m = k === 'fam' ? (f('mae') || f('pai') || f('avo') || mem[0]) : k === 'trab' ? (f('chefe') || mem[0]) : k === 'cond' ? (f('sind') || mem[0]) : k === 'esc' ? (f('prof') || mem[0]) : k === 'ami' ? (mem.find(x => x.p) || mem[0]) : mem[0];
  return m ? m.n : 'Alguém';
};
const fits = (m, role, X) => {
  if (m.me) return false;
  if (role === 'any') return true;
  if (role === 'who') return !!(m.p && X.ev && m.p.id === X.ev.who);
  if (role === 'amigo') return m.r === 'amigo' || m.r === 'best';
  return m.r === role;
};
const pickMem = (mem, role, X, ex) => { const ok = mem.filter(m => fits(m, role, X) && !(ex || []).includes(m.k)); return ok.length ? B.pick(ok) : null; };
const schoolKid = () => B.kids().find(k => k.age >= 6 && k.age <= 14 && !k.away);
const kidFor = k => k === 'esc' ? schoolKid() : B.pick(B.kids()) || null;

// ---------- mensagens ----------
const sys = t => ({ k: 'y', t, y: B.G.year });
const mk = (who, raw, X, tag, idx) => {
  let s = String(raw), h = null, k = null, x = null;
  let m = /^@h(\d\d:\d\d) /.exec(s); if (m) { h = m[1]; s = s.slice(m[0].length); }
  m = /^@([asfwdl])(?: |$)/.exec(s); if (m) { k = m[1]; s = s.slice(m[0].length); }
  s = fill(s, X);
  if (k === 'a') { const i = s.indexOf('|'); let d = (i >= 0 ? s.slice(0, i) : s).trim(); s = i >= 0 ? s.slice(i + 1).trim() : ''; if (!/^\d+:\d\d$/.test(d)) d = randDur(d === 'long' || (!d && ['pai', 'tio', 'chefe'].includes(who.r))); x = d; }
  else if (k === 's' || k === 'f' || k === 'l') { const i = s.indexOf('|'); x = (i >= 0 ? s.slice(0, i) : s).trim(); s = i >= 0 ? s.slice(i + 1).trim() : ''; }
  else if (k === 'd') s = '';
  if (who.r === 'avo' && (!k || k === 'w')) s = s.toUpperCase();
  const msg = { t: s, y: B.G.year };
  if (who.me) { msg.me = 1; msg.h = h || clock(); } else { msg.n = who.n; msg.c = who.c; if (who.p) msg.p = who.p.id; if (h) msg.h = h; }
  if (k) msg.k = k; if (x) msg.x = x; if (tag) msg.g = tag; if (idx != null) msg.i = idx;
  return msg;
};
const emitT = (t, mem, X, idx, ex) => {
  const sp = pickMem(mem, t[0], X, ex); if (!sp) return null;
  const seq = Array.isArray(t[1]) ? t[1] : [t[1]];
  const out = []; let prev = sp, first = true;
  for (let raw of seq) {
    let who = sp;
    const m = /^>(\w+) /.exec(raw);
    if (m) {
      raw = raw.slice(m[0].length);
      if (m[1] === 'sys') { out.push(sys(fill(raw, Object.assign({}, X, { sp, sp0: sp })))); continue; }
      who = m[1] === 'me' ? ME() : (pickMem(mem, m[1], X, [sp.k, prev.k]) || pickMem(mem, m[1], X, [prev.k]));
      if (!who) continue;
    }
    out.push(mk(who, raw, Object.assign({}, X, { sp: who, sp0: sp }), first ? t[3] || null : null, first ? idx : null));
    first = false; prev = who;
  }
  return out.length ? { msgs: out, sk: sp.k } : null;
};
const tplOk = (t, mem, X) => condOk(t[2]) && mem.some(m => fits(m, t[0], X));
const genBlocks = (bank, n, mem, X) => {
  const out = [], ex = [];
  if (!bank) return out;
  for (const t of B.shuffle(bank)) {
    if (out.length >= n) break;
    if (!tplOk(t, mem, X)) continue;
    const r = emitT(t, mem, X, null, ex);
    if (r) { out.push(r.msgs); ex.push(r.sk); }
  }
  return out;
};
const pickFill = (k, n, mem, c, X) => {
  const bank = FILL[k]; if (!bank) return [];
  const used = new Set(); for (const m of c.msgs) if (m.i != null) used.add(m.i);
  const pris = B.inPrison(), out = [];
  for (const i of B.shuffle(bank.map((_, j) => j))) {
    if (out.length >= n) break;
    const t = bank[i];
    if (used.has(i) || !tplOk(t, mem, X)) continue;
    if (pris && /\{eu\}|\{EU\}/.test(JSON.stringify(t[1]))) continue;
    const r = emitT(t, mem, X, i, []);
    if (r) { out.push(r.msgs); used.add(i); }
  }
  return out;
};
const trim = c => { if (c.msgs.length > MAXM) c.msgs.splice(0, c.msgs.length - MAXM); };
const addMsgs = (S, c, msgs) => {
  let n = 0;
  for (const m of msgs) { if (!m) continue; c.msgs.push(m); if (!m.me && m.k !== 'y') { n++; if (m.g === 'bomdia') S.bd = (S.bd || 0) + 1; } }
  trim(c);
  c.un = Math.min(999, (c.un || 0) + n); S.tot = (S.tot || 0) + n;
  if (msgs.length) c.t = ++S.tk;
  return n;
};
const flat = blocks => [].concat(...blocks);

// ---------- conversas ----------
const fname = (g, cty) => { const used = new Set(B.G.npcs.map(p => p.first).concat([B.G.me.first])); let n = B.firstName(g, cty); for (let i = 0; i < 6 && used.has(n); i++) n = B.firstName(g, cty); return n; };
const newChat = (nm, ic, extra) => Object.assign({ nm, ic, msgs: [], un: 0, x: [], m: [], left: 0, off: 0, t: 0 }, extra || {});
const welcome = (S, k, c, n, pre) => {
  const mem = members(k, c);
  const X = { key: k, c, mem, kid: kidFor(k) };
  addMsgs(S, c, (pre || []).map(sys).concat(flat(genBlocks(WELCOME[k], n, mem, X))));
};
const mkFam = S => {
  const cty = B.G.country, x = [];
  if (!B.npcs('tio').some(p => p.g === 'f')) x.push({ k: 'xt', n: 'Tia ' + fname('f', cty), g: 'f', r: 'tia' });
  if (!B.npcs('tio').some(p => p.g === 'm') && B.chance(0.5)) x.push({ k: 'xo', n: 'Tio ' + fname('m', cty), g: 'm', r: 'tio' });
  if (!B.npcs('primo').length) { const g = B.pick(['m', 'f']); x.push({ k: 'xp', n: (g === 'f' ? 'Prima ' : 'Primo ') + fname(g, cty), g, r: 'primo' }); }
  const c = newChat('Família 🏡', '🏡', { x }); // emoji neutro: serve para qualquer formação de família
  const mem = members('fam', c);
  c.m = mem.filter(m => m.p).map(m => m.k);
  const adm = admin('fam', mem), velho = !S.s && B.G.gen > 1 && B.G.me.age >= 18; // herdeiro adulto já estava no grupo: ninguém dá boas-vindas
  welcome(S, 'fam', c, velho ? 0 : B.rand(2, 3), velho ? ['As mensagens antigas ficaram no celular velho'] : [`${adm} criou o grupo “Família 🏡”`, `${adm} adicionou você`]);
  return c;
};
const mkAmi = (S, fr) => {
  const teen = B.age() < 18, cty = B.G.country;
  const x = [];
  for (let i = 0, n = B.rand(1, 2); i < n; i++) { const g = B.pick(['m', 'f']); x.push({ k: 'xa' + i, n: fname(g, cty), g, r: 'amigo' }); }
  const c = newChat(B.pick(teen ? AMI_TEEN : AMI_ADULT), teen ? '😎' : '🍻', { x, teen });
  const cr = lab(B.pick(fr));
  welcome(S, 'ami', c, B.rand(1, 2), [`${cr} criou o grupo “${c.nm}”`, `${cr} adicionou você`]);
  return c;
};
const mkTrab = (S, jk) => {
  const cty = B.G.country, x = [];
  for (let i = 0; i < 2; i++) { const g = B.pick(['m', 'f']); x.push({ k: 'xc' + i, n: fname(g, cty), g, r: 'colega' }); }
  const c = newChat(B.pick(TRAB_N), '💼', { x, jk });
  welcome(S, 'trab', c, 2, [`${admin('trab', members('trab', c))} adicionou você`]);
  return c;
};
const mkCond = (S, hk) => {
  const cty = B.G.country, sg = B.pick(['m', 'f']);
  const x = [
    { k: 'xs', n: (sg === 'f' ? 'Síndica ' : 'Síndico ') + fname(sg, cty), g: sg, r: 'sind' },
    { k: 'xm0', n: 'Dona ' + fname('f', cty) + ' (302)', g: 'f', r: 'mor' },
    { k: 'xm1', n: fname('m', cty) + ' (104)', g: 'm', r: 'mor' },
    { k: 'xm2', n: fname('f', cty) + ' (' + B.pick([201, 403, 502, 701, 804]) + ')', g: 'f', r: 'mor' },
    { k: 'xq', n: 'Portaria 🏢', g: 'm', r: 'port' }
  ];
  const c = newChat(B.pick(COND_N), '🏢', { x, hk });
  welcome(S, 'cond', c, 2, [`${x[0].n} adicionou você`]);
  return c;
};
const mkEsc = S => {
  const cty = B.G.country, pg = B.pick(['m', 'f']);
  const x = [{ k: 'xr', n: (pg === 'f' ? 'Profª ' : 'Prof. ') + fname(pg, cty), g: pg, r: 'prof' }];
  const kids = B.shuffle(KIDN);
  for (let i = 0; i < 4; i++) {
    const g = B.chance(0.75) ? 'f' : 'm';
    const rg = B.pick(['m', 'f']);
    const [cn, cg] = cty === 'BR' ? kids[i] : [fname(rg, cty), rg];
    const kg = cg || rg;
    x.push({ k: 'xe' + i, n: `${g === 'f' ? 'Mãe' : 'Pai'} d${kg === 'f' ? 'a' : 'o'} ${cn}`, g, r: 'pais' });
  }
  const c = newChat(B.pick(ESC_N), '🎒', { x });
  welcome(S, 'esc', c, 2, [`${x[0].n} adicionou você`]);
  return c;
};
const mkAmor = (S, p) => { const c = newChat(p.first + ' ❤️', '❤️', { pid: p.id }); welcome(S, 'amor', c, B.rand(1, 2)); return c; };
const mkSec = (S, p) => { const a = B.pick(ALIASES); const c = newChat(a[0], a[1], { pid: p.id }); welcome(S, 'sec', c, 1); return c; };

const offTrab = S => {
  const G = B.G, c = S.c.trab; c.off = G.year;
  const mem = members('trab', c);
  if (G.flags.retired) addMsgs(S, c, flat(genBlocks(REACT.aposentou.trab, 1, mem, { key: 'trab', c, mem })).concat([sys('Você saiu do grupo (aposentadoria 🏖️)')]));
  else addMsgs(S, c, [sys(`${admin('trab', mem)} removeu você`)]);
};

// alterações de participantes do grupo da família (casamentos, filhos que cresceram, divórcios)
const famDiff = S => {
  const c = S.c.fam, mem = members('fam', c), cur = mem.filter(m => m.p).map(m => m.k), old = c.m || [];
  const adm = admin('fam', mem), out = [];
  let n = 0;
  if (!c.left) {
    for (const m of mem) {
      if (!m.p || old.includes(m.k) || n >= 3) continue;
      n++;
      const p = m.p, X = { key: 'fam', c, mem };
      if (p.rel === 'conjuge') { out.push(sys(`${adm} adicionou ${m.n}`)); out.push(...flat(genBlocks(REACT.entrou.fam, 1, mem, Object.assign(X, { ev: { v: p.first, vg: p.g } })))); }
      else if (p.rel === 'filho') { out.push(sys(`Você adicionou ${m.n}`)); out.push(...flat(genBlocks(REACT.kidjoin.fam, 2, mem, Object.assign(X, { ev: { who: p.id, w: m.n, wg: p.g } })))); }
      else if (p.rel === 'sogro') { out.push(sys(`${adm} adicionou ${m.n}`)); out.push(...flat(genBlocks(REACT.sogrojoin.fam, 2, mem, Object.assign(X, { ev: { who: p.id, w: m.n, wg: p.g } })))); }
      else { out.push(sys(`${adm} adicionou ${m.n}`)); if (B.chance(0.6)) out.push(...flat(genBlocks(REACT.join.fam, 1, mem.filter(x => x.k !== m.k), Object.assign(X, { ev: { w: m.n, wg: p.g } })))); }
    }
    for (const k of old) {
      if (cur.includes(k) || n >= 5) continue;
      const p = B.npc(k); if (!p || !p.alive) continue;
      n++;
      if (p.rel === 'excon') out.push(sys(`${adm} removeu ${p.first}`));
      else out.push(sys(`${p.first} saiu`));
    }
  }
  c.m = cur;
  if (out.length) addMsgs(S, c, out);
};

// cria/remove conversas conforme a vida atual
const sync = (S, quiet) => {
  const G = B.G, a = G.me.age, C = S.c;
  // família
  if (!C.fam) { if (members('fam', { x: [] }).length) C.fam = mkFam(S); }
  else if (!quiet) famDiff(S);
  // amigos
  const fr = B.friends().filter(p => p.age >= 11);
  if (!C.ami && fr.length) C.ami = mkAmi(S, fr);
  else if (C.ami && C.ami.teen && a >= 18 && !quiet && fr.length) {
    C.ami.teen = false; const nm = B.pick(AMI_ADULT);
    addMsgs(S, C.ami, [sys(`${lab(B.pick(fr))} mudou o nome do grupo para “${nm}”`)]);
    C.ami.nm = nm; C.ami.ic = '🍻';
  }
  // trabalho
  if (B.hasJob() && B.temFirma(G)) { const jk = G.job.id + ':' + (G.jobsHad || []).length; if (!C.trab || C.trab.jk !== jk) C.trab = mkTrab(S, jk); }
  else if (C.trab && !C.trab.off) offTrab(S);
  if (C.trab && C.trab.off && G.year - C.trab.off >= 2) delete C.trab;
  // condomínio
  // grupo do condomínio só para quem mora em prédio (república, casa, vila militar e sítio não têm síndico)
  const HMz = B.sys && B.sys.home, emPr = HMz && HMz.predio ? HMz.predio(G) : true;
  const hk = a >= 18 && emPr ? (G.home || (G.rent ? 'r:' + G.rent.name : null)) : null;
  if (hk) { if (!C.cond || C.cond.hk !== hk) C.cond = mkCond(S, hk); }
  else if (C.cond) delete C.cond;
  // pais da escola
  if (schoolKid()) { if (!C.esc) C.esc = mkEsc(S); }
  else if (C.esc) { delete C.esc; if (!quiet && !G.prison && G.flags.soltoY !== G.year) { const ks = B.kids().slice().sort((x, y) => x.age - y.age), cac = ks[0], bb = cac && cac.age < 6 ? cac : null, sai = bb && ks.find(k => k.age > 14); if (sai) B.log(`${B.first(sai)} saiu do fundamental e você saiu do grupo de pais da escola. Descanso curto: daqui a pouco é a vez de ${B.first(bb)}. 🎒`, 'good'); else if (!bb) B.log(`${cac && B.kids().length < 2 ? `${B.first(cac)} saiu` : cac && cac.g === 'f' ? 'Sua caçula saiu' : 'Seu caçula saiu'} do fundamental e você saiu do grupo de pais da escola. ${B.freshPick('zp_escfim', ['Quatrocentas mensagens por semana sobre a cor da cartolina, e acabou.', 'Libertação!', 'Na última hora, alguém ainda perguntou se amanhã tinha aula.', 'A mãe que mandava áudio de seis minutos se despediu com um de nove.', 'Você apagou oitocentas fotos de maquete com um toque só.', 'Puseram você de volta em dois minutos, sem querer. Você saiu de novo, mais rápido.', 'Ficou uma dúvida para sempre: de quem era o casaco azul.', 'Você escreveu “foi um prazer” e apertou enviar antes de rir.'])} 🎒`, 'good'); } }
  // amor
  const pt = B.partner();
  if (pt) { if (!C.amor || C.amor.pid !== pt.id) C.amor = mkAmor(S, pt); else C.amor.nm = pt.first + ' ❤️'; }
  else if (C.amor) delete C.amor;
  // contato secreto
  const am = B.npcs('amante')[0];
  if (am) { if (!C.sec || C.sec.pid !== am.id) C.sec = mkSec(S, am); }
  else if (C.sec) delete C.sec;
};

// ---------- detecção de acontecimentos ----------
const ids = rel => B.allNpcs(rel).map(p => p.id);
const cnt = kind => B.G.assets.filter(x => x.kind === kind).length;
const tier = f => f >= 75 ? 3 : f >= 45 ? 2 : f >= 20 ? 1 : 0;
const snap = () => {
  const G = B.G, sp = B.spouse(), pt = B.partner();
  return {
    sp: sp ? sp.id : null, pt: pt ? pt.id : null, ptr: pt ? pt.rel : null,
    kids: ids('filho'), net: ids('neto'), sob: ids('sobrinho'), cun: ids('cunhado'), pets: ids('pet'),
    deg: (G.edu.degrees || []).length, job: G.job ? G.job.id : null, lvl: G.job ? G.job.lvl : 0,
    ret: !!G.flags.retired, rec: (G.record || []).length, pr: !!G.prison, ct: G.country,
    ft: tier(G.fame || 0), rich: G.money >= B.price(1e6), debt: G.money < -B.price(20000),
    dis: G.dis.map(d => d.id), dead: G.npcs.filter(p => !p.alive).map(p => p.id),
    mi: G.moments.length, homes: cnt('casa'), cars: cnt('carro')
  };
};
const CLOSE = { mae: 5, pai: 5, conjuge: 5, filho: 5, irmao: 4, avo: 4, melhoramigo: 3, namorado: 3, noivo: 3, neto: 3, tio: 2, primo: 2, padrasto: 2, enteado: 2, pet: 2, amigo: 1, cunhado: 1, sobrinho: 1, sogro: 1 };
const SERIOUS = ['cancer', 'alzheimer', 'parkinson', 'depressao', 'ansiedade', 'burnout', 'tuberculose', 'pneumonia', 'diabetes'];
const RICH_RE = /MEGA-BOBO|loteria|raspadinha|bolão|BoboCoin|Herdou/i;
const COVER_RE = /^(Nasceu|Primeiro dia|Deu os primeiros|Casou|Começou a namorar|Conheceu .+ no Bobinder|Ficou noiv|Formou|Contratad|Promovid|Pres[oa] por|Saiu da prisão|Mudou-se|Divorciou|Comprou|Aposentou|Adotou|Assumiu o legado|Fez 18|Herdou|GANHOU|Ganhou na|Ganhou no bolão|Ficou rico|Saiu da casa dos pais|Tirou a carteira|Primeiro emprego|Festa de 15|Fugiu da prisão|Ganhou condicional|Sonho:)|faleceu/;
const detect = S => {
  const G = B.G, s = S.s, ev = [];
  const add = (type, o) => ev.push(Object.assign({ type }, o || {}));
  const sp = B.spouse(), pt = B.partner();
  if (sp && sp.id !== s.sp) add('casou', { v: sp.first, vg: sp.g });
  else if (pt && pt.rel === 'noivo' && !(s.pt === pt.id && s.ptr === 'noivo')) add('noivou', { v: pt.first, vg: pt.g });
  else if (pt && pt.rel === 'namorado' && s.pt !== pt.id) add('namoro', { v: pt.first, vg: pt.g });
  if (s.sp && (!sp || sp.id !== s.sp)) { const o = B.npc(s.sp); if (o && o.alive && o.rel === 'excon') add('divorcio', { v: o.first, vg: o.g }); }
  // mortes de gente próxima (até 2 por ano)
  G.npcs.filter(p => !p.alive && !s.dead.includes(p.id) && CLOSE[p.rel] && !/doad|apreend/i.test(p.cause || ''))
    .sort((a, b) => CLOSE[b.rel] - CLOSE[a.rel]).slice(0, 2)
    .forEach(p => add(p.rel === 'pet' ? 'morte_pet' : 'morte', { v: p.first, vg: p.g }));
  const fresh = (rel, old) => B.allNpcs(rel).filter(p => p.alive && !(old || []).includes(p.id));
  fresh('filho', s.kids).slice(0, 2).forEach(p => add('filho', { v: p.first, vg: p.g }));
  fresh('neto', s.net).slice(0, 1).forEach(p => add('neto', { v: p.first, vg: p.g }));
  const sibs = B.npcs('irmao').filter(x => x.age >= 11), msib = sibs.filter(x => x.married);
  fresh('sobrinho', s.sob).slice(0, 1).forEach(p => { const w = B.pick(msib.length ? msib : sibs); if (w) add('sobrinho', { v: p.first, vg: p.g, who: w.id }); });
  fresh('cunhado', s.cun).slice(0, 1).forEach(p => { const w = B.pick(msib.length ? msib : sibs); if (w) add('cunhado', { v: p.first, vg: p.g, who: w.id }); });
  fresh('pet', s.pets).slice(0, 1).forEach(p => add('pet', { v: p.first, vg: p.g }));
  const deg = G.edu.degrees || [];
  if (deg.length > s.deg) add('formou', { v: deg[deg.length - 1] });
  const rec = (G.record || []).length;
  if (G.job && G.job.id !== s.job) add('emprego', { v: B.jobTitle() });
  else if (G.job && G.job.lvl > s.lvl) add('promocao', { v: B.jobTitle() });
  if (!G.job && s.job && !G.flags.retired && !G.prison && rec === s.rec) add('demitido');
  if (G.flags.retired && !s.ret) add('aposentou');
  if (rec > s.rec && G.prison) add('preso', { v: G.prison.crime });
  else if ((s.pr && !G.prison) || (rec > s.rec && !G.prison)) add('solto');
  if (G.country !== s.ct) { const C = B.COUNTRIES[G.country] || {}; const v = ((C.name || G.country) + ' ' + (C.flag || '')).trim(); add(G.country === S.bc ? 'voltou' : 'mudou', { v }); }
  if (tier(G.fame || 0) > s.ft) add('famoso');
  const newM = G.moments.slice(s.mi);
  if ((G.money >= B.price(1e6) && !s.rich) || newM.some(m => RICH_RE.test(m.t))) { if (!S.ry || G.year - S.ry >= 8) { S.ry = G.year; add('rico'); } }
  if (G.money < -B.price(20000) && !s.debt) add('divida');
  const nd = G.dis.map(d => d.id).filter(id => !s.dis.includes(id) && B.DISEASES[id] && id !== 'ist' && !/^vicio_/.test(id));
  if (nd.length) { const ser = nd.find(id => SERIOUS.includes(id)); const id = ser || B.pick(nd); add(ser ? 'doente_serio' : 'doente', { v: B.DISEASES[id].name }); }
  if (cnt('casa') > s.homes) add('casa');
  if (cnt('carro') > s.cars) add('carro');
  if (newM.some(m => /Saiu da casa dos pais/.test(m.t))) add('saiucasa');
  const gm = newM.filter(m => m && m.t && !COVER_RE.test(m.t));
  if (gm.length && B.chance(0.7)) add('momento', { v: B.pick(gm).t });
  const blk = G.log[G.log.length - 1];
  const txt = blk && blk.age === G.me.age ? blk.items.map(i => i.t).join('\n') : '';
  if (/CAMPEÃO DA COPA/.test(txt)) add('copa'); else if (/Seleção caiu|perdeu nos pênaltis/.test(txt)) add('copaperdeu');
  if (G.year % 4 === 2 && B.chance(0.55)) add('eleicao');
  if (G.news && G.news.year === G.year && G.news.t && B.chance(0.45)) add('news', { v: G.news.t });
  return ev.slice(0, 7);
};

// ---------- geração anual ----------
const genChat = (S, k, evs) => {
  const c = S.c[k]; if (!c || c.left || c.off) return;
  const mem = members(k, c);
  if (!mem.length || (k === 'ami' && !mem.some(m => m.p))) return;
  const X = { key: k, c, mem, kid: kidFor(k) };
  const clusters = [];
  const bd = BDAY[k];
  if (bd && (k === 'fam' || k === 'amor' || B.chance(k === 'ami' ? 0.8 : 0.5))) { const b = genBlocks(bd, k === 'fam' ? B.rand(2, 3) : 1, mem, X); if (b.length) clusters.push(flat(b)); }
  for (const e of evs) {
    const bank = REACT[e.type] && REACT[e.type][k]; if (!bank) continue;
    const n = k === 'fam' ? B.rand(2, 3) : k === 'ami' ? B.rand(1, 2) : 1;
    const b = genBlocks(bank, n, mem, Object.assign({}, X, { ev: e }));
    if (b.length) clusters.push(flat(b));
    if (e.type === 'eleicao' && k === 'fam' && B.chance(0.35)) { const nm = B.pick(FAM_REN.filter(x => x !== c.nm)); clusters.push([sys(`${admin('fam', mem)} mudou o nome do grupo para “${nm}”`)]); c.nm = nm; }
  }
  if (B.inPrison() && PRIS[k]) { const b = genBlocks(PRIS[k], 1, mem, X); if (b.length) clusters.push(flat(b)); }
  const fillN = Math.max(1, B.rand(2, 6) - clusters.length);
  for (const b of pickFill(k, fillN, mem, c, X)) clusters.push(b);
  addMsgs(S, c, flat(B.shuffle(clusters)));
};

const LEFTLOG = [
  'Sua mãe ligou 9 vezes pra perguntar por que você saiu do grupo da família.',
  'Você descobriu pelo Bobogram que um primo casou. Ninguém te avisou: você não está mais no grupo da família.',
  'No almoço de domingo, sua tia comentou bem alto que “tem gente que se acha boa demais pro grupo”.',
  'Seu pai criou um grupo novo só com você, chamado “Família 2”. Ele manda bom dia todo dia.',
  'Fora do grupo da família, você passou um ano inteiro sem receber “bom dia”. Seu humor nunca esteve tão estável.',
  'Sua família imprimiu as melhores mensagens do grupo e te entregou no Natal. Era um livro de 300 páginas.'
];
const famLeft = S => {
  const G = B.G, c = S.c.fam;
  if (!c || !c.left || G.prison) return;
  const yrs = G.year - c.left;
  if (yrs < 1) return;
  const mem = members('fam', c), adm = mem.find(m => ['mae', 'pai', 'avo'].includes(m.r));
  if (yrs >= 2 && adm && B.chance(0.3)) {
    c.left = 0;
    addMsgs(S, c, [sys(`${adm.n} adicionou você`), mk(adm, 'Te adicionei de volta. Não sai mais 😤', { key: 'fam', c, mem, sp: adm })]);
    B.log(`${adm.r === 'mae' ? 'Sua mãe' : adm.r === 'pai' ? 'Seu pai' : adm.g === 'f' ? 'Sua avó' : 'Seu avô'} te adicionou de volta no grupo da família sem perguntar. Família é assim. 📱`);
    return;
  }
  B.log(B.pick(LEFTLOG.filter(t => (!/^Sua mãe/.test(t) || B.npcs('mae').length) && (!/^Seu pai/.test(t) || B.npcs('pai').length))));
  B.parents().forEach(p => B.bond(p, -B.rand(1, 2)));
  B.stat('hap', 1);
};

const secRisk = S => {
  const G = B.G, c = S.c.sec, p = B.partner();
  if (!c || !p || G.prison || B.away() || !B.chance(0.07)) return;
  const last = G.flags.zap_flagra;
  if (last && G.year - last < 6) return; // um flagra por vez: o susto dura uns anos
  B.setFlag('zap_flagra', G.year);
  const n = B.incFlag('zap_flagras');
  if (n === 1) {
    B.bond(p, -B.rand(15, 25));
    B.log(`${B.first(p)} pegou seu celular e viu as mensagens de “${c.nm}”. Você disse que era sobre o pneu. O pneu estava ótimo.`, 'bad');
    c.nm = B.pick(['Borracharia do Zé', 'Grupo da Academia', 'Dentista (urgência)', 'Banco (não atender)']); // o contato foi "renomeado"
    return;
  }
  // reincidência: agora é sério
  B.bond(p, -B.rand(30, 45));
  if (p.bond < 25 && B.chance(0.6)) {
    if (p.rel === 'conjuge' && B.sys.people && B.sys.people.divorce) { B.log(`${B.first(p)} achou de novo as mensagens, agora com o contato salvo como “${c.nm}”. Não teve pneu que explicasse.`, 'bad big'); B.sys.people.divorce(p, true); }
    else { p.rel = 'ex'; B.stat('hap', -8); B.log(`${B.first(p)} achou de novo as mensagens, agora com o contato salvo como “${c.nm}”. Terminou com você por áudio de 11 minutos.`, 'bad big'); }
    return;
  }
  B.log(`Segundo flagra: ${B.first(p)} descobriu que “${c.nm}” não é borracharia nenhuma. Vocês dormiram em quartos separados por um mês.`, 'bad');
};

// ---------- popups urgentes (1 a cada poucos anos) ----------
const famOn = S => S.c.fam && !S.c.fam.left;
const URG = [
  { ok: S => famOn(S) && B.npcs('mae').length, mk: () => { const p = B.npcs('mae')[0]; return { text: 'Sua mãe te mandou: “ME LIGA AGORA” 😱', choices: [
    { t: 'Ligar na hora 😰', fx: () => { B.bond(p, 3); B.stat('hap', -1); return { t: B.freshPick('zp_mae1', ['Você ligou com o coração na boca. Era só pra perguntar a senha do Bobflix.', 'Você ligou em dois segundos. Ela tinha achado uma blusa sua e queria saber se podia virar pano de chão.', 'Você ligou tremendo. Era para contar que a vizinha do 12 voltou com o marido. De novo.', 'Você ligou de dentro do banheiro. Ela atendeu com calma: "Só queria ouvir a sua voz. Já almoçou?"' + (B.moraCom(p) ? ' Ela estava na cozinha.' : '')]) }; } },
    { t: 'Responder “o que houve??”', fx: () => { B.stat('hap', -2); return { t: B.freshPick('zp_mae2', ['Ela respondeu 40 minutos depois: “nada não, já resolvi”. Você envelheceu uns 3 anos.', 'Ela mandou um áudio de um segundo, com barulho de panela. Nunca mais tocou no assunto.', '“Era pra ver se você tava vivo.” Você estava. Ela mandou um joinha.'.replace('vivo', B.g('vivo', 'viva'))]) }; } }] }; } },
  { ok: S => famOn(S) && B.npcs('pai').some(p => !p.away), mk: () => { const p = B.npcs('pai').find(x => !x.away); return { text: `Seu pai mandou: “URGENTE ${B.g('FILHO', 'FILHA')}”`, choices: [
    { t: 'Ligar correndo 📞', fx: () => { B.bond(p, 3); return { t: B.freshPick('zp_pai1', ['Ele queria saber como aumenta a letra do celular. A letra já estava no tamanho máximo.', 'Ele tinha achado um parafuso no chão da garagem e queria saber se era seu. Vocês ficaram meia hora tentando descobrir de onde caiu.', B.moraCom(p) ? 'Era para avisar que ia chover. Ele estava na janela da sala. Você estava no quarto ao lado.' : 'Era para avisar que ia chover aí. Ele acompanha a previsão da sua cidade todo dia, e nunca tinha contado.']) }; } },
    { t: 'Mandar um áudio', fx: () => { B.bond(p, 1); return { t: B.freshPick('zp_pai2', ['Ele respondeu com um áudio de 9 minutos. Você ainda não ouviu. Nunca vai ouvir.', 'Ele respondeu com uma foto do próprio queixo e a palavra “ok”. Devia estar tudo resolvido.', 'Ele respondeu “já consegui”. No dia seguinte você soube o que era: a TV da sala, desmontada na mesa.']) }; } }] }; } },
  { ok: S => famOn(S) && B.npcs('avo').length, mk: () => { const p = B.pick(B.npcs('avo')); const f = p.g === 'f'; return { text: `${f ? 'Sua avó' : 'Seu avô'} mandou 27 mensagens seguidas: “???????”`, choices: [
    { t: `Ligar pra ${f ? 'ela' : 'ele'} ☎️`, fx: () => { B.bond(p, 4); B.stat('karma', 1); return { t: B.freshPick('zp_vo1', [`${f ? 'Ela' : 'Ele'} tinha mandado uma foto do dedo sem querer e queria saber se “apagou pra todo mundo”. Vocês conversaram por uma hora.`, `${f ? 'Ela' : 'Ele'} tinha sentado em cima do celular. Já que você ligou, contou a semana inteira, incluindo o preço do tomate.`, `${f ? 'Ela' : 'Ele'} queria saber se dava para mandar bolo pelo ZapZap. Vocês combinaram de resolver pessoalmente, no domingo.`]), c: 'good' }; } },
    { t: `Responder “oi, ${f ? 'vó' : 'vô'}, tudo bem?”`, fx: () => { B.bond(p, 2); return { t: '“TUDO BEM E VOCÊ. ESTOU COM SAUDADE. VEM ALMOÇAR DOMINGO.” Não era uma pergunta.' }; } }] }; } },
  { ok: S => S.c.trab && !S.c.trab.off && B.npcs('chefe').length, mk: () => { const p = B.npcs('chefe')[0]; return { text: `${B.first(p)} (chefe), às 23h47: “Tem um minutinho amanhã cedo?”`, choices: [
    { t: 'Passar a noite em claro 😵', fx: () => { B.stat('hap', -4); B.stat('hea', -1); return { t: B.freshPick('zp_chefe', ['Você não dormiu. De manhã, era só pra avisar que tinha bolo na copa.', `Você não dormiu. De manhã, ${B.first(p)} queria saber se você conhecia um bom eletricista.`, 'Você ensaiou três discursos de demissão até as cinco da manhã. Era para mudar a sua mesa de lugar.', 'Você repassou a carreira inteira olhando para o teto. O "minutinho" era para elogiar a sua planilha. Com sono, você quase chorou.']), c: 'bad' }; } },
    { t: 'Responder “Claro!” e dormir', fx: () => { B.stat('hap', 1); return { t: B.freshPick('zp_chefe2', [`Era só pra pedir uma planilha. Você dormiu como um anjo e acordou como ${B.g('um funcionário', 'uma funcionária')}.`, 'De manhã, a conversa já tinha sido cancelada por outra conversa. Você tomou o café com calma.', 'O “minutinho” durou uma hora e vinte, mas era sobre a festa da firma. Você ficou com a parte do gelo.']) }; } }] }; } },
  { ok: S => S.c.ami && B.friends().length, mk: () => { const p = B.npcs('melhoramigo')[0] || B.pick(B.friends()); return { text: `${B.first(p)}: “${B.g('cara', 'amiga')}... você não vai acreditar no que aconteceu” (digitando...)`, choices: [
    { t: 'Esperar terminar de digitar', fx: () => { B.bond(p, 2); const G = B.G, y = G.year - B.rand(3, B.clamp(G.me.age - 8, 3, 12)); return { t: B.freshPick('zp_digit', [`Vinte minutos de “digitando...” depois: o crush curtiu uma foto de ${y}.`, 'Depois de muito “digitando...”, chegou: “deixa, te conto pessoalmente”. Você não dormiu.', `Veio um áudio de 11 minutos. A notícia estava no minuto 10: ${B.first(p)} viu alguém parecido com alguém.`, 'O “digitando...” sumiu, voltou e sumiu. No dia seguinte: “desculpa, dormi”.', 'Era que a padaria mudou de dono. Contado com a gravidade de um golpe de Estado.']) }; } },
    { t: 'Ligar na hora', fx: () => { B.bond(p, 3); B.stat('hap', 2); return { t: B.freshPick('zp_fofoca', ['Era fofoca de altíssimo nível. Vocês ficaram 2 horas no telefone. A orelha ficou quente até o jantar.', 'A fofoca era pequena, mas muito bem contada. Vocês riram até a bateria avisar que ia embora.', 'A notícia durou dois minutos. A conversa durou a noite: fazia tempo.', `${B.first(p)} tinha ganhado um liquidificador num sorteio. A emoção era sincera, e você comemorou junto.`]), c: 'good' }; } }] }; } },
  { ok: S => S.c.amor && B.partner(), mk: () => { const p = B.partner(); return { text: `${B.first(p)}: “Precisamos conversar.”`, choices: [
    { t: 'Entrar em pânico 😨', fx: () => { B.stat('hap', -3); return { t: B.freshPick('zp_conversar', ['Era pra decidir o que pedir no jantar. Foram 2 horas de debate. Pediram pizza de novo.', 'Era sobre o pano de prato usado para limpar o chão. A conversa foi séria, e com razão.', 'Era só para perguntar se você também achou o final da série ruim. Você envelheceu uns três anos no caminho.', 'Era sobre o ventilador: ligado ou desligado. Vocês chegaram a um acordo que ninguém cumpriu.', 'Era para mostrar um vídeo de um cachorro andando de skate. Valeu o susto.']) }; } },
    { t: 'Responder “sobre o quê?”', fx: () => { B.bond(p, -1); return { t: B.freshPick('zp_conv2', ['“Nada não.” Você nunca descobriu. Ainda pensa nisso às vezes.', '“Sobre o cesto de roupa.” Era mesmo sobre o cesto. Você preferia o mistério.', '“Em casa a gente fala.” Em casa, esqueceram os dois, e jantaram em paz.'.replace('os dois', B.gpar(p, 'os dois', 'as duas'))]) }; } }] }; } },
  { ok: S => famOn(S) && members('fam', S.c.fam).some(m => m.r === 'tia'), mk: S => { const t = members('fam', S.c.fam).find(m => m.r === 'tia'); return { text: `${t.n}: “URGENTE!!! REPASSEM!!!”`, choices: [
    { t: 'Abrir a mensagem', fx: () => { B.stat('hap', -1); S.corr = (S.corr || B.rand(30, 60)) + B.rand(1, 4); return { t: B.freshPick('zp_corr', [`Era uma corrente dizendo que o ZapZap vai ficar pago amanhã. Pela ${S.corr}ª vez.`, `Era um alerta sobre uma fruta perigosíssima. Na foto, uma manga. É a ${S.corr}ª corrente que você recebe dela.`, 'Era o vídeo de um cachorro rezando antes do almoço. Urgente não era, mas você assistiu duas vezes.', `Era a promessa de um carro para quem repassasse a vinte pessoas. A tia já repassou ${S.corr} e continua de ônibus.`, 'Era a foto de uma nuvem com cara de santo. Você olhou de perto, de longe e de lado. Parecia um pouco com o seu tio.']) }; } },
    { t: 'Ignorar', fx: () => { if (t.p) B.bond(t.p, -2); return { t: B.freshPick('zp_ignora', [`Você ignorou. A tia mandou de novo no privado. E no grupo da igreja.${B.npcs('mae').length ? ' E pra sua mãe.' : ' E pro seu vizinho, que você nem sabia que ela conhecia.'}`, 'Você ignorou. A tia mandou um “???” e, logo depois, uma flor piscando com “bom dia”.', 'Você ignorou. No almoço de domingo, ela leu a mensagem em voz alta, só para você.', 'Você ignorou. Ela ligou para saber se o seu celular estava com defeito.']) }; } }] }; } },
  { ok: S => famOn(S) && B.npcs('irmao').some(p => p.age >= 11) && B.npcs('mae').length && (B.age() < 18 || !B.moraCom(B.npcs('mae')[0])), mk: () => { const s = B.pick(B.npcs('irmao').filter(p => p.age >= 11)), m = B.npcs('mae')[0]; return { text: `${B.first(s)}: “a mãe tá brava com você, só avisando”`, choices: [
    { t: 'Perguntar o que você fez', fx: () => { B.stat('hap', -2); B.bond(s, -1); return { t: B.freshPick('zp_irm', [`Era mentira. ${B.gp(s, 'Ele', 'Ela')} só queria ver você desesperad${B.o()}. Funcionou.`, `“Você sabe o que fez”, respondeu ${B.first(s)}. Você não sabia, e pediu desculpa para a mãe por três coisas diferentes, por garantia.`]) }; } },
    { t: 'Ligar pra mãe', fx: () => { B.bond(m, 2); return { t: 'Sua mãe não estava brava. Agora está, porque você ligou na hora da novela.' }; } }] }; } },
  { ok: S => famOn(S) && B.kids().some(k => k.age >= 16), mk: () => { const k = B.pick(B.kids().filter(x => x.age >= 16)); return { text: `${B.first(k)}: “${B.g('pai', 'mãe')}, me liga quando puder”`, choices: [
    { t: 'Ligar na hora', fx: () => { const v = B.price(B.rand(100, 400)); B.bond(k, 3); if (B.pay(v)) return { t: `Era pra pedir dinheiro. Claro que era. Lá se foram ${B.fmt(v)}.` }; return { t: 'Era pra pedir dinheiro. Você também estava sem. Choraram juntos.' }; } },
    { t: 'Mandar “o que foi?”', fx: () => { B.bond(k, -1); return { t: B.freshPick('zp_filho', ['“nada, deixa”, seguido imediatamente da chave Pix.', '“como tira mancha de vinho de uma coisa que não é minha?” Você respondeu com três métodos e nenhuma pergunta.', '“qual é o meu tipo sanguíneo?” Você ligou na hora. Era para um joguinho.']) }; } }] }; } },
  { ok: S => S.c.cond && !S.c.cond.left, mk: () => ({ text: `Administração do condomínio: “ATENÇÃO, ${B.g('MORADOR', 'MORADORA')} DO SEU APARTAMENTO”`, choices: [
    { t: 'Abrir com medo', fx: () => { B.stat('hap', -1); return { t: 'Seu tapete estava “invadindo a área comum” em 3 centímetros. Foi registrado em ata.' }; } },
    { t: 'Fingir que não é com você', fx: () => { B.stat('karma', -1); return { t: 'Você ganhou uma advertência por escrito. Escrita à mão. Com caneta vermelha.' }; } }] }) },
  { ok: S => S.c.esc && !S.c.esc.left, mk: () => ({ text: 'Grupo dos pais da escola: 147 mensagens novas', choices: [
    { t: 'Ler tudo', fx: () => { B.stat('hap', -3); return { t: 'Era tudo pra decidir a cor do balão da festa junina. Venceu “amarelo” depois de 3 horas. Ninguém mudou de ideia.' }; } },
    { t: 'Ler só a última', fx: () => { B.stat('hap', 1); return { t: 'A última dizia “combinado então!”. Você nunca soube o quê.' }; } }] }) },
  { ok: S => famOn(S) && B.npcs('mae').length, mk: () => { const p = B.npcs('mae')[0]; return { text: 'Sua mãe: “Você viu isso???” e um link', choices: [
    { t: 'Abrir o link', fx: () => { B.stat('hap', -1); B.bond(p, 1); return { t: B.freshPick('zp_link', ['Era uma receita de bolo de caneca. Ela quer que você faça. Hoje.', `Era uma notícia de ${B.G.year - B.rand(4, 9)}. Ela ficou indignada como se fosse de hoje, e você ficou junto.`, 'Era o obituário de alguém que você não conhecia. “Ele te pegou no colo”, explicou ela. Você tinha dois meses.']) }; } },
    { t: 'Responder “vi sim”', fx: () => { B.bond(p, -1); return { t: B.freshPick('zp_link2', ['“Então por que não comentou nada?” Você não tinha visto.', '“E o que achou do final?” Você disse que chorou. Era um vídeo de reforma de cozinha.', '“Que bom, porque eu ainda não abri.” Vocês abriram juntos, por telefone. Era vírus.'.replace('juntos', B.gpar(p, 'juntos', 'juntas'))]) }; } }] }; } }
];
Z.URG = URG; // js/sys/frescor_sis.js acrescenta mais urgências e dá título a cada uma
const urgent = S => {
  const G = B.G;
  if (G.prison || G.me.age < 13 || G.year - (S.pop || 0) < 5 || !B.chance(0.33)) return;
  if (B.anoCheio && B.anoCheio(G)) return; // ano de retrospectiva (ou já com 3 popups): o urgente fica para depois
  let opts = URG.filter(u => { try { return !!u.ok(S); } catch (e) { return false; } });
  if (!opts.length) return;
  // não repete o mesmo tipo de urgente antes de passar pelos outros
  const rec = Array.isArray(S.urgL) ? S.urgL : (S.urgL = []);
  const novos = opts.filter(u => !rec.includes(URG.indexOf(u)));
  if (novos.length) opts = novos; else rec.length = 0;
  if (B.frescor && B.frescor.cede && B.frescor.cede('zapu', 2, 0.55)) { S.pop = G.year; return; } // a vaga vai para um evento que você nunca viu (js/sys/frescor.js)
  const u = B.frescor ? URG[B.frescor.menos('zapu', opts.map(x => URG.indexOf(x)))] : B.pick(opts), d = u.mk(S); if (!d) return;
  const dead0 = G.npcs.filter(p => !p.alive).length;
  const valid = () => B.G === G && !G.dead && !G.prison && G.npcs.filter(p => !p.alive).length === dead0; // mensagem engraçada logo depois de um luto? não
  if (B.softPop({ icon: '📱', title: d.title || 'ZapZap urgente', text: d.text, choices: d.choices, valid })) { S.pop = G.year; rec.push(URG.indexOf(u)); if (rec.length > 8) rec.shift(); }
};

// ---------- inicialização ----------
const init = (S, quiet) => {
  const G = B.G;
  S.bc = S.bc || G.country;
  sync(S, true);
  S.s = snap();
  if (!quiet && !G.flags.zap_cel) {
    G.flags.zap_cel = 1;
    const mem = S.c.fam ? members('fam', S.c.fam) : [];
    const quem1 = m => ['mae', 'pai', 'avo'].includes(m.r), a = mem.find(m => quem1(m) && !(m.p && m.p.away)) || mem.find(quem1);
    const who = !a ? null : a.r === 'mae' ? 'Sua mãe' : a.r === 'pai' ? 'Seu pai' : a.g === 'f' ? 'Sua avó' : 'Seu avô';
    const ja = B.flag('k_celular') || (G.evDone && G.evDone.k_celular_primeiro != null); // o celular da prima (evento de infância) já chegou antes
    B.log(ja ? (who ? `📱 Você instalou o ZapZap no celular da tela trincada. ${who} já te adicionou no grupo da família. Começou.` : '📱 Você instalou o ZapZap no celular da tela trincada. Ninguém te mandou nada ainda. Paz.')
      : who ? `📱 Você ganhou seu primeiro celular! ${who} já te adicionou no grupo da família do ZapZap. Começou.` : '📱 Você ganhou seu primeiro celular e instalou o ZapZap. Ninguém te mandou nada ainda. Paz.');
  }
};
const ensure = () => {
  const G = B.G, S = st();
  if (!S.s) { if (G.me.age >= 11 && !G.dead) init(S, true); }
  else if (!G.dead && !G.prison) sync(S, true);
  return S;
};
const totalUn = S => Object.keys(S.c).reduce((s, k) => s + (S.c[k].left ? 0 : (S.c[k].un || 0)), 0);

// =====================================================================
// RESPOSTAS RÁPIDAS
// =====================================================================
const T = (t, icon) => ({ t, icon, toast: true, nolog: true });
const say = (X, who, raw) => { if (!who) return; X.c.msgs.push(mk(who, raw, Object.assign({}, X, { sp: who, sp0: who }))); };
const meSay = (X, raw) => say(X, ME(), raw);
const other = (X, role, ex) => pickMem(X.mem, role || 'any', X, (ex || []).concat(X.snd ? [X.snd.k] : []));
const bondM = (m, d) => { if (m && m.p && m.p.alive) B.bond(m.p, d); };
const bondAll = (X, d) => X.mem.forEach(m => bondM(m, d));
const perf = d => { const j = B.G.job; if (j) j.perf = B.clamp((j.perf ?? 50) + d); };
const tiaSnd = X => !!(X.snd && /^Tia /.test(X.snd.n));
const sndFor = (c, mem, tag) => {
  for (let i = c.msgs.length - 1; i >= 0; i--) {
    const m = c.msgs[i];
    if (m.me || m.k === 'y' || (tag && m.g !== tag)) continue;
    return mem.find(x => (m.p && x.p && x.p.id === m.p) || x.n === m.n) || { k: 'gone', n: m.n, c: m.c, g: 'f', r: 'outro', p: null };
  }
  return null;
};
const lastAudio = c => { for (let i = c.msgs.length - 1; i >= 0; i--) if (c.msgs[i].k === 'a') return c.msgs[i].x; return '7:12'; };
const RP = [
  { id: 'fake', tag: 'fake', t: X => tiaSnd(X) ? 'Isso é fake, tia 🤦' : 'Isso é fake 🤦', fx: X => {
    meSay(X, tiaSnd(X) ? 'Tia, isso é fake. Pesquisei 🤦' : 'Gente, isso é fake. Pesquisei 🤦'); B.stat('karma', 1); bondM(X.snd, -2);
    if (X.snd && B.chance(0.6)) say(X, X.snd, B.pick(['Mas estava no BoboTube 😤', 'Não custa nada repassar, né?', 'Ai, que chato. Só tava avisando.', 'Você que é fake 😒']));
    return T(B.pick(['Você salvou 3 parentes de um golpe. A tia não te perdoou.', 'Fato checado. Climão instalado.', 'Você desmentiu a corrente. Ela voltou mais forte na semana seguinte.']), '🕵️'); } },
  { id: 'repassar', tag: 'corrente', t: 'Repassar pra 10 pessoas 🔁', fx: X => {
    meSay(X, 'Repassado ✅🙏'); bondM(X.snd, 2);
    if (B.chance(0.25)) { const v = B.price(B.rand(10, 50)); B.money(v); return T(`Você achou ${B.fmt(v)} no bolso da calça. Coincidência? A tia diz que não.`, '🍀'); }
    B.stat('hap', -1); return T('Você perdeu 10 amigos e não ganhou nenhuma bênção.', '🔁'); } },
  { id: 'quebrar', tag: 'corrente', t: 'Quebrar a corrente 😈', fx: X => {
    meSay(X, 'Não vou repassar. Quebrei a corrente 😈'); B.stat('karma', -1);
    if (B.chance(0.3)) { B.stat('hea', -2); return T('No dia seguinte você bateu o dedinho na quina da mesa. A tia já sabia.', '🦶'); }
    return T('Nada aconteceu. A tia está decepcionada com a falta de tragédia.', '😈'); } },
  { id: 'bomdia', tag: 'bomdia', t: 'Bom dia 🌻', fx: X => {
    meSay(X, 'Bom dia!!! 🌻🙏'); bondM(X.snd, 2); B.stat('hap', 1);
    if (X.snd && B.chance(0.5)) say(X, X.snd, B.pick(['@s 🌹|rosa brilhante com “Deus abençoe”', '@s ☕|xícara de café sorrindo', 'Bom dia, {eu}!!! 🥰']));
    return T(`${X.snd ? X.snd.n : 'O grupo'} amou. Mandou mais 3 figurinhas de flor.`, '🌻'); } },
  { id: 'curso_sim', tag: 'curso', t: 'Quero saber mais 👀', fx: X => {
    const v = B.price(B.rand(97, 497));
    if (!B.pay(v)) { meSay(X, 'quanto custa?'); return T('Você não tem dinheiro nem pro curso de como ter dinheiro.', '💸'); }
    meSay(X, 'Quero! Manda o link 👀'); say(X, X.snd, 'Vou te mandar o PDF!!! 🤑🙏 Bem-vind{o} ao time!'); bondM(X.snd, 5); B.stat('int', 1);
    return { t: `Você pagou ${B.fmt(v)} num curso de renda extra. Era um PDF de 4 páginas que dizia “acredite em você”. Você acreditou. No PDF, nem tanto.`, icon: '💸', c: 'bad' }; } },
  { id: 'curso_nao', tag: 'curso', t: 'Isso é pirâmide 🔺', fx: X => {
    meSay(X, 'Isso aí é pirâmide 🔺'); bondM(X.snd, -3); B.stat('karma', 1); say(X, X.snd, 'É marketing multinível, é diferente 😤');
    return T('Você salvou a família de uma pirâmide. O primo te bloqueou por 2 dias.', '🔺'); } },
  { id: 'vou', tag: 'churras', t: 'Eu vou! Levo o gelo 🧊', fx: X => {
    meSay(X, 'Eu vou!!! Levo o gelo 🧊'); B.stat('hap', 3); bondAll(X, 1); if (B.age() >= 18) B.money(-B.price(B.rand(15, 60)));
    say(X, other(X), 'Finalmente alguém que leva o gelo 🙌');
    return T('Presença confirmada. Você levou o gelo e voltou com 3 marmitas.', '🍖'); } },
  { id: 'naovou', tag: 'churras', t: 'Não vou, tenho compromisso 🛋️', fx: X => {
    meSay(X, 'Não vou conseguir, tenho um compromisso 😔'); B.stat('hap', 1); bondAll(X, -1); say(X, other(X), 'Compromisso com o sofá, né? 🛋️');
    return T('Você ficou em casa. O sofá agradece. A família anotou.', '🛋️'); } },
  { id: 'bora', tag: 'role', t: 'Bora!! 🎉', fx: X => {
    meSay(X, 'bora!!! 🎉'); B.stat('hap', 2); bondAll(X, 2); if (B.age() >= 18) B.money(-B.price(B.rand(20, 80)));
    if (B.chance(0.4)) { X.c.msgs.push(sys('O rolê foi marcado, desmarcado e remarcado 3 vezes.')); return T('O rolê ainda não aconteceu. Mas o grupo nunca esteve tão animado.', '📅'); }
    return T(B.age() >= 18 ? 'O rolê aconteceu! Você chegou em casa às 4h, sem voz e feliz.' : 'O rolê aconteceu! Você voltou antes das 22h, como combinado com sua mãe.', '🎉'); } },
  { id: 'quebrado', tag: 'role', t: 'Tô quebrad{o} 💸', fx: X => {
    meSay(X, 'tô quebrad{o}, fico devendo 😭'); say(X, other(X), B.pick(['eu pago a sua (mentira)', 'somos dois 😭', 'vem que a gente divide uma coxinha']));
    return T('Você ficou em casa economizando. Gastou o dobro pedindo comida.', '💸'); } },
  { id: 'lindo', tag: 'foto', t: 'Que lindo! 😍', fx: X => {
    meSay(X, 'Que lindo!!! 😍😍'); bondM(X.snd, 2);
    return T(X.snd ? `${X.snd.n} ficou ${X.snd.g === 'f' ? 'toda boba' : 'todo bobo'}.` : 'Você elogiou. Alguém ficou feliz.', '😍'); } },
  { id: 'ouvir', tag: 'audio', t: 'Ouvir o áudio inteiro 🎧', fx: X => {
    const d = lastAudio(X.c); B.stat('hap', -1); bondM(X.snd, 3); meSay(X, 'Ouvi tudo!! 👍');
    return T(B.pick([`${d} de áudio depois: era só pra avisar que ia chover.`, `Você ouviu ${d} de áudio. No final, era pra perguntar se você tinha almoçado.`, `${d} de áudio. A maior parte era sobre o trânsito.`]), '🎧'); } },
  { id: 'ouvir2x', tag: 'audio', t: 'Ouvir em 2x ⏩', fx: X => { bondM(X.snd, 1); return T('Em 2x parecia um esquilo narrando futebol. Você entendeu uns 40%.', '⏩'); } },
  { id: 'chefe_ok', tag: 'cobra', ch: ['trab'], t: 'Responder na hora 🫡', fx: X => {
    meSay(X, 'Pode deixar! 🫡'); perf(3); B.stat('hap', -2); bondM(X.snd, 2);
    return T('Você respondeu na hora. A chefia mandou um 👍. Seu descanso mandou lembranças.', '🫡'); } },
  { id: 'visto', tag: 'cobra', ch: ['trab'], t: 'Deixar no visto ✔️✔️', fx: X => { perf(-2); B.stat('hap', 2); return T('Você deixou no visto e dormiu como um bebê. A chefia, não.', '✔️'); } },
  { id: 'cobrir', tag: 'turno', t: 'Eu cubro! 🙋', fx: X => {
    meSay(X, 'Eu cubro! 🙋'); B.stat('karma', 2); B.stat('hap', -3); bondM(X.snd, 6); say(X, X.snd, 'Te devo uma, {eu}!!! 😭🥟');
    return T('Você cobriu. Ganhou um pastel e um crédito eterno (que nunca será pago).', '🙋'); } },
  { id: 'naovi', tag: 'turno', t: 'Fingir que não viu 🙈', fx: X => { bondM(X.snd, -1); return T('Você não viu. Ninguém viu você não vendo.', '🙈'); } },
  { id: 'chega', tag: 'pol', t: 'CHEGA DE POLÍTICA 🙄', fx: X => {
    meSay(X, 'Gente, chega de política no grupo, por favor 🙏'); B.stat('hap', 1); bondAll(X, 1); say(X, other(X, 'mae') || other(X), 'ISSO!!! 👏👏👏');
    return T('Paz restaurada. Por umas 2 horas.', '🕊️'); } },
  { id: 'textao', tag: 'pol', t: 'Mandar textão 📜', fx: X => {
    meSay(X, '(você mandou 14 parágrafos, 3 fontes e uma tabela)'); bondAll(X, -2); B.stat('hap', 2); say(X, other(X), '@s 🤡|palhaço aplaudindo');
    return T(`Ninguém leu. Alguém respondeu com um palhaço. Mas você se sentiu ótim${B.o()}.`, '📜'); } },
  { id: 'obg', tag: 'aniv', t: X => isGroup(X.key) ? 'Obrigad{o}, gente! ❤️' : 'Obrigad{o}, amor! ❤️', fx: X => {
    meSay(X, isGroup(X.key) ? 'Obrigad{o}, gente!!! ❤️❤️❤️' : 'Obrigad{o}, amor!!! ❤️'); bondAll(X, 2); B.stat('hap', 3);
    return T(X.key === 'fam' ? 'A família derreteu. A tia mandou mais 4 figurinhas de bolo.' : isGroup(X.key) ? 'Você agradeceu todo mundo e ganhou mais 12 corações.' : 'Coração quentinho. Bolo garantido.', '🎂'); } },
  { id: 'carinho', tag: 'luto', t: 'Mandar carinho 🕊️', fx: X => {
    meSay(X, isGroup(X.key) ? 'Força pra todos nós ❤️🕊️' : 'Obrigad{o} por estar aqui comigo ❤️'); B.stat('karma', 1); bondAll(X, 2); B.stat('hap', 1);
    return T(isGroup(X.key) ? 'O grupo se abraçou. Por um dia, ninguém mandou corrente.' : 'Às vezes, uma mensagem é um abraço.', '🕊️'); } },
  { id: 'apoio', tag: 'apoio', t: 'Agradecer o apoio ❤️', fx: X => {
    meSay(X, isGroup(X.key) ? 'Obrigad{o} pelo carinho, gente. Faz diferença ❤️' : 'Obrigad{o} por tudo, amor ❤️'); B.stat('hap', 3); bondAll(X, 2);
    return T(`Você se sentiu menos sozinh${B.o()}. ${isGroup(X.key) ? 'É pra isso que serve o grupo.' : 'É pra isso que serve o amor.'}`, '❤️'); } },
  { id: 'agradece', tag: 'parabens', t: 'Obrigad{o}! 🥹', fx: X => {
    meSay(X, 'Obrigad{o}!!! 🥹❤️'); bondAll(X, 1); B.stat('hap', 2);
    return T(isGroup(X.key) ? 'Você agradeceu. O grupo respondeu com 37 emojis de palminha.' : 'Recebeu um coração de volta. Suficiente.', '👏'); } },
  { id: 'cha', tag: 'doente', t: 'Prometer tomar o chá 🍵', fx: X => {
    meSay(X, 'Vou tomar o chá, prometo 🍵'); B.stat('hea', 1); bondM(X.snd, 2);
    return T('Você tomou o chá. Não curou nada, mas a família ficou feliz.', '🍵'); } },
  { id: 'desculpa', tag: 'briga', ch: ['amor'], t: 'Pedir desculpas 🥺', fx: X => {
    meSay(X, 'Desculpa, amor 🥺'); bondM(X.snd, 5); B.stat('hap', -1); say(X, X.snd, B.pick(['Tá bom. Mas vai lavar a louça.', 'Desculpo. Mas vou lembrar disso pra sempre 🙂', 'Aceito. Traz um pastel.']));
    return T('Paz no lar. Custou um pastel.', '🥺'); } },
  { id: 'nada', tag: 'briga', ch: ['amor'], t: 'Responder “nada”', fx: X => {
    meSay(X, 'nada.'); bondM(X.snd, -4); B.stat('hap', -2); say(X, X.snd, 'Ok.');
    return T('Você respondeu “nada”. Recebeu um “ok”. Começou a Terceira Guerra Mundial.', '💣'); } },
  { id: 'pix', tag: 'pix', t: 'Mandar um Pix 💸', fx: X => {
    const v = B.price(B.rand(30, 200));
    if (!B.pay(v)) return T('Você abriu o app do banco e fechou rapidinho.', '💸');
    meSay(X, `Pix enviado: ${B.fmt(v)} 💸`); bondM(X.snd, 5); say(X, X.snd, 'Deus te abençoe!!! 🙏🤑');
    return { t: `Você mandou ${B.fmt(v)} de Pix para ${X.snd ? X.snd.n : 'o grupo'}. Nunca mais vai ver esse dinheiro, mas ganhou uma bênção.`, icon: '💸' }; } },
  { id: 'semsinal', tag: 'pix', t: 'Fingir que ficou sem sinal 📵', fx: () => { B.stat('karma', -1); return T('Você sumiu por 3 dias e voltou dizendo que “o sinal tava ruim”.', '📵'); } },
  { id: 'reclamar', tag: 'barulho', ch: ['cond'], t: 'Reclamar também 📢', fx: X => {
    meSay(X, 'Também tô ouvindo!!! Alguém faz alguma coisa 😩'); B.stat('hap', 1); say(X, other(X, 'mor'), '@a 0:15|(barulho de furadeira)');
    return T('Você reclamou. Responderam com um áudio de furadeira.', '📢'); } },
  { id: 'vaquinha', tag: 'vaquinha', ch: ['esc'], t: 'Entrar na vaquinha 💸', fx: X => {
    const v = B.price(15);
    if (!B.pay(v)) return T('Sem dinheiro nem pra vaquinha.', '💸');
    meSay(X, `Tô dentro! Mandei ${B.fmt(v)} 💸`); B.stat('karma', 1); say(X, other(X, 'pais'), 'Faltam só 22 famílias 🙃');
    return T(`Você pagou a vaquinha. Foi ${B.g('o único', 'a única')}, mas pagou.`, '💸'); } },
  { id: 'responder', tag: 'pergunta', t: 'Responder com áudio de 5 min 🎤', fx: X => {
    say(X, ME(), `@a 5:${pad(B.rand(0, 59))}|(você explicando tudo com detalhes desnecessários)`); B.stat('hap', 1); bondM(X.snd, 1);
    return T('Ninguém ouviu, mas todo mundo mandou 👍.', '🎤'); } },
  // genéricas
  { id: 'kkk', t: 'kkkkkkk', fx: X => { meSay(X, 'kkkkkkkkkkkk'); B.stat('hap', 1); return T('Você riu. Ninguém sabe do quê, mas riu junto.', '😂'); } },
  { id: 'fig', t: 'Mandar figurinha 🐸', fx: X => { const s = B.pick(STK); say(X, ME(), `@s ${s[0]}|${s[1]}`); bondAll(X, 1); return T('Figurinha enviada. Sucesso absoluto.', s[0]); } },
  { id: 'amem', ch: ['fam'], t: 'Amém 🙏', fx: X => { meSay(X, 'Amém 🙏'); B.stat('karma', 1); X.mem.filter(m => m.r === 'avo' || m.r === 'mae').forEach(m => bondM(m, 1)); return T('“Amém” resolve 90% das conversas do grupo da família.', '🙏'); } },
  { id: 'bomdia_g', ch: ['fam', 'cond'], t: 'Mandar “bom dia” 🌞', fx: X => {
    const fam = X.key === 'fam'; meSay(X, fam ? 'Bom dia, família! 🌞' : 'Bom dia, vizinhos! 🌞'); bondAll(X, 1);
    const a = other(X, fam ? 'avo' : 'mor'); if (a) say(X, a, fam ? 'Bom dia {eu} que Deus te abençoe 🙏🌹' : 'Bom dia!!! 🌻');
    return T(fam ? (a ? `Você mandou bom dia. ${a.g === 'f' ? 'Sua avó' : 'Seu avô'} respondeu com um áudio só de suspiro.` : 'Você mandou bom dia. Sua mãe printou e mandou pra todo mundo.') : 'Só a Dona do 302 respondeu. Como sempre.', '🌞'); } },
  { id: 'meme', ch: ['ami'], t: 'Mandar meme 😂', fx: X => { say(X, ME(), '@l bobo.link/meme|' + B.pick(MEMES)); bondAll(X, 2); B.stat('hap', 2); say(X, other(X), 'KKKKKKKKKKKKKK'); return T('Meme aprovado pelo grupo. Você é a lenda do dia.', '😂'); } },
  { id: 'marcar', ch: ['ami'], t: 'Bora marcar alguma coisa?', fx: X => {
    meSay(X, 'bora marcar alguma coisa?'); const a = other(X); say(X, a, 'bora!!'); say(X, other(X, 'any', a ? [a.k] : []), 'quando?'); X.c.msgs.push(sys('(ninguém marcou nada)')); B.stat('hap', 1);
    return T('Debate de 2 horas. Data marcada: nenhuma.', '📅'); } },
  { id: 'ciente', ch: ['trab', 'cond', 'esc'], t: 'Ciente 👍', fx: X => { meSay(X, 'Ciente 👍'); if (X.key === 'trab') perf(1); return T('Você respondeu “ciente”. A arte de não se comprometer com nada.', '👍'); } },
  { id: 'saudade', ch: ['amor', 'sec'], t: 'Tô com saudade 🥺', fx: X => { const p = X.mem[0]; meSay(X, 'Tô com saudade 🥺'); bondM(p, 3); say(X, p, B.pick(['Eu também 🥺', 'Mais que eu? Impossível ❤️', 'Vem pra cá então 😌'])); return T('Saudade declarada. Coração quentinho.', '🥺'); } },
  { id: 'teamo', ch: ['amor'], t: 'Te amo ❤️', fx: X => { const p = X.mem[0]; meSay(X, 'Te amo ❤️'); bondM(p, 3); B.stat('hap', 2); say(X, p, B.pick(['Te amo mais 🥰', 'Eu que te amo ❤️', 'Ain 🥺❤️'])); return T('Mensagem enviada com sucesso. E com amor.', '❤️'); } },
  { id: 'audiofofo', ch: ['amor'], t: 'Mandar áudio fofo 🎤', fx: X => { const p = X.mem[0]; say(X, ME(), `@a 0:${pad(B.rand(20, 59))}|(você, numa voz que ninguém mais conhece)`); bondM(p, 4); return T(`Você gravou 3 vezes até ficar bom. ${p ? p.n : 'Seu amor'} ouviu 12 vezes.`, '🎤'); } },
  { id: 'jantar', ch: ['amor'], t: 'O que vamos jantar?', fx: X => { const p = X.mem[0]; meSay(X, 'O que vamos jantar?'); say(X, p, 'Decide você.'); meSay(X, 'Pizza?'); say(X, p, 'Pizza não.'); return T('Uma hora de negociação depois: pizza.', '🍕'); } },
  { id: 'aula', ch: ['esc'], t: 'Perguntar se amanhã tem aula', fx: X => {
    meSay(X, 'Amanhã tem aula?'); const a = other(X, 'pais'), b = other(X, 'pais', a ? [a.k] : []), c = other(X, 'pais', [a, b].filter(Boolean).map(m => m.k));
    say(X, a, 'tem'); say(X, b, 'não tem'); say(X, c, 'tem, mas é meio período');
    const k = kidFor('esc'); return T(`Três respostas diferentes. Você vai levar ${k ? k.first : 'a criança'} e ver no que dá.`, '🎒'); } },
  { id: 'apagar', ch: ['sec'], t: 'Apagar a conversa 🗑️', fx: X => { X.c.msgs = [sys('Você apagou as mensagens desta conversa.')]; return T('Conversa apagada. Agora é torcer pra não ter backup.', '🗑️'); } },
  { id: 'terminar', ch: ['sec'], t: 'Terminar o caso 💔', fx: X => {
    const p = X.mem[0] && X.mem[0].p, nm = X.c.nm; if (!p) return null;
    p.rel = 'ex'; B.bond(p, -20); B.stat('karma', 3); B.stat('hap', -3); delete st().c.sec;
    return { t: `Você terminou o caso com ${p.first} e apagou o contato “${nm}”. Seu pneu nunca mais foi o mesmo.`, icon: '💔' }; } }
];
const RPmap = {}; RP.forEach(r => { RPmap[r.id] = r; });

const repliesFor = (k, c, mem) => {
  if (c.left) return [{ id: 'voltar', t: 'Voltar pro grupo (com vergonha) 😳', cls: 'zap-back' }];
  if (c.off) return [];
  const tags = [];
  for (let i = c.msgs.length - 1, n = 0; i >= 0 && n < 8; i--, n++) { const m = c.msgs[i]; if (m.me) break; if (m.g && !tags.includes(m.g)) tags.push(m.g); }
  const X = { key: k, c, mem };
  const can = r => (!r.ch || r.ch.includes(k)) && !B.used('zap_u_' + k + '_' + r.id) && (r.id !== 'chefe_ok' && r.id !== 'visto' || B.hasJob());
  const ctx = RP.filter(r => r.tag && tags.includes(r.tag) && can(r)).sort((a, b) => tags.indexOf(a.tag) - tags.indexOf(b.tag));
  const gen = RP.filter(r => !r.tag && can(r));
  const out = ctx.slice(0, 3);
  const rot = gen.length ? c.msgs.length % gen.length : 0;
  for (const r of gen.slice(rot).concat(gen.slice(0, rot))) { if (out.length >= 3) break; if (!out.includes(r)) out.push(r); }
  const res = out.map(r => ({ id: r.id, t: fill(typeof r.t === 'function' ? r.t(Object.assign({ snd: sndFor(c, mem, r.tag) }, X)) : r.t, { sp: ME() }) }));
  if (isGroup(k)) res.push({ id: 'sair', t: 'Sair do grupo 🚪', cls: 'zap-out' });
  return res;
};

// ---------- sair e voltar ----------
const leave = async k => {
  const G = B.G, S = st(), c = S.c[k];
  if (!c || c.left || c.off || !isGroup(k)) return null;
  if (B.used('zap_sai_' + k)) return T('Você já saiu e voltou desse grupo este ano. Calma.', '🚪');
  if (k === 'fam' && !await UI().confirm('Sair do grupo da família?', `Essa decisão tem consequências. ${B.cap(B.maeOu('todo mundo'))} vai saber. Sua tia vai comentar no almoço.`, 'Sair mesmo', 'Melhor não', '🚪')) return null;
  B.limit('zap_sai_' + k, 1);
  const mem = members(k, c);
  c.left = G.year; c.un = 0;
  addMsgs(S, c, [sys('Você saiu')]); c.un = 0;
  if (k === 'fam') {
    S.out = (S.out || 0) + 1;
    mem.forEach(m => { if (m.r === 'mae' || m.r === 'pai') bondM(m, -B.rand(4, 8)); else if (m.r === 'avo') bondM(m, -3); });
    B.stat('hap', 3); B.stat('karma', -1);
    if (S.out >= 3) return { t: `Você saiu do grupo da família pela ${S.out}ª vez. Dessa vez sua mãe nem ligou. Mandou só um “😐” no privado.`, icon: '🚪' };
    return { t: 'Você saiu do grupo da família no ZapZap. Paz absoluta por 4 minutos, até sua mãe ligar: “Aconteceu alguma coisa? Foi sem querer, né?”', icon: '🚪' };
  }
  if (k === 'ami') { bondAll({ mem }, -4); return { t: `Você saiu do grupo “${c.nm}”. Em 10 minutos já tinha print circulando com a legenda “saiu kkkkk”.`, icon: '🚪' }; }
  if (k === 'trab') { perf(-4); mem.filter(m => m.r === 'chefe').forEach(m => bondM(m, -8)); B.stat('hap', 3); return { t: 'Você saiu do grupo do trabalho. Sentiu uma paz enorme. A chefia sentiu outra coisa.', icon: '🚪' }; }
  if (k === 'cond') { B.stat('hap', 2); return { t: 'Você saiu do grupo do condomínio. Nunca vai saber quem deixou o sapato no corredor. E está tudo bem.', icon: '🚪' }; }
  const kid = schoolKid(); if (kid) B.bond(kid, -2); B.stat('hap', 2);
  return { t: 'Você saiu do grupo dos pais. Agora não sabe se amanhã tem aula. Nunca soube, na verdade.', icon: '🚪' };
};
const back = k => {
  const S = st(), c = S.c[k];
  if (!c || !c.left) return null;
  if (!B.limit('zap_volta_' + k, 1)) return T('Calma, espera um pouco antes de voltar de novo.', '😳');
  c.left = 0;
  const mem = members(k, c), X = { key: k, c, mem, kid: kidFor(k) };
  const msgs = [sys(`${admin(k, mem)} adicionou você`)].concat(flat(genBlocks(VOLTA[k], 2, mem, X)));
  B.stat('hap', -3);
  if (k === 'fam') {
    mem.forEach(m => { if (m.r === 'mae' || m.r === 'pai') bondM(m, 3); });
    const mae = mem.find(m => m.r === 'mae');
    if ((S.out || 0) >= 3 && mae) msgs.push(mk(mae, 'Da próxima vez eu não adiciono mais, hein. (Adiciono sim.)', Object.assign({}, X, { sp: mae })));
  }
  if (k === 'trab') mem.filter(m => m.r === 'chefe').forEach(m => bondM(m, 2));
  addMsgs(S, c, msgs); c.un = 0;
  const txt = {
    fam: 'Você pediu pra voltar pro grupo da família. Te adicionaram em 3 segundos. A tia mandou “👀”.',
    ami: 'Você voltou pro grupo. Ninguém tinha percebido que você saiu. Isso dói mais.',
    trab: 'Você voltou pro grupo do trabalho. “Saiu sem querer, né?”, perguntou a chefia. Sim. Claro.',
    cond: 'O síndico te adicionou de volta e anexou a ata da assembleia de 2019.',
    esc: 'Você voltou pro grupo dos pais bem a tempo da 4ª vaquinha do ano.'
  }[k];
  return { t: txt || 'Você voltou pro grupo.', icon: '😳' };
};

Z.reply = (k, id) => UI().act(async () => {
  const G = B.G; if (!G || G.dead || G.prison) return null;
  const S = ensure(), c = S.c[k]; if (!c) return null;
  if (id === 'sair') return leave(k);
  if (id === 'voltar') return back(k);
  const r = RPmap[id]; if (!r || c.left || c.off) return null;
  if (B.used('zap_r_' + k) >= LIM) return T('Você já respondeu demais nesse grupo este ano. Deixa o povo falar 🤐', '📵');
  B.limit('zap_r_' + k, LIM); B.limit('zap_u_' + k + '_' + id, 1);
  const mem = members(k, c);
  const X = { key: k, c, mem, snd: sndFor(c, mem, r.tag), kid: kidFor(k) };
  const res = await r.fx(X);
  const cc = S.c[k];
  if (cc) { trim(cc); cc.un = 0; cc.t = ++S.tk; }
  return res;
});

// =====================================================================
// TELAS
// =====================================================================
const PRIS_TXT = [
  n => `Seu celular está num saco plástico na secretaria do presídio, com ${n} mensagens não lidas. A maioria é “bom dia”.`,
  n => `O guarda disse que você só pega o celular de volta quando sair. Sua mãe já mandou ${n} mensagens. E 14 áudios.`,
  () => 'Você tentou trocar 3 pacotes de bolacha por 5 minutos de ZapZap. O colega de cela só tinha um celular de 2009 sem chip.'
];
const prisonJoke = () => { const S = B.G.zap; let n = S ? totalUn(S) : 0; if (n < 5) n = B.rand(37, 312); return B.pick(PRIS_TXT)(n); };
const KIND_PV = { a: m => `🎤 Áudio (${m.x})`, s: m => `${m.x} Figurinha`, f: m => `📷 Foto${m.t ? ': ' + m.t : ''}`, l: m => `🔗 ${m.t}`, d: () => '🚫 Mensagem apagada', w: m => `↪ ${m.t}` };
const preview = (m, k) => {
  if (m.k === 'y') return m.t;
  const who = m.me ? 'Você: ' : isGroup(k) ? m.n + ': ' : '';
  return cut(who + (KIND_PV[m.k] ? KIND_PV[m.k](m) : m.t), 72);
};
const rowFor = (k, c) => {
  const last = c.msgs[c.msgs.length - 1];
  const it = { icon: c.ic, t: (k === 'amor' ? '📌 ' : '') + c.nm, s: c.left ? 'Você saiu deste grupo' : c.off ? 'Você não participa mais deste grupo' : last ? preview(last, k) : 'Nenhuma mensagem ainda', go: true, fn: () => UI().push(() => Z.viewChat(k)) };
  if (k === 'amor' || k === 'sec') { const p = B.npc(c.pid); if (p && p.alive && k === 'amor') it.av = p; }
  if (c.un > 0 && !c.left) { it.r = fmtUn(c.un); it.hot = true; }
  return it;
};
const order = S => {
  const ks = Object.keys(S.c);
  const w = k => (k === 'amor' ? 1e9 : 0) + (S.c[k].off ? -1e9 : 0) + (S.c[k].left ? -1e8 : 0) + (S.c[k].t || 0);
  return ks.sort((a, b) => w(b) - w(a));
};
Z.view = () => {
  const G = B.G;
  if (!G || G.dead) return null;
  if (G.prison) return { title: 'ZapZap', items: [{ empty: prisonJoke() }] };
  if (G.me.age < 11) return { title: 'ZapZap', items: [{ empty: 'Celular só aos 11. Regra da casa.' }] };
  const S = ensure(), tot = totalUn(S), keys = order(S);
  const items = [{ html: `<div class="zap-hd"><b>Zap<span>Zap</span></b><small>${tot ? fmtUn(tot) + (tot === 1 ? ' não lida' : ' não lidas') : 'Tudo lido ✓✓'}<br>🔒 de ponta a ponta</small></div>` }];
  if (!keys.length) items.push({ empty: 'Nenhuma conversa ainda. Seu celular está estranhamente silencioso.' });
  for (const k of keys) items.push(rowFor(k, S.c[k]));
  items.push({ note: B.esc(TIPS[G.year % TIPS.length]) });
  return { title: 'ZapZap', items };
};

const wave = s => { let h = hash(s) || 1, o = ''; for (let i = 0; i < 24; i++) { h = (Math.imul(h ^ (h >>> 13), 1103515245) + 12345) >>> 0; o += `<i style="height:${4 + h % 15}px"></i>`; } return o; };
const bubble = (m, showName, cont, i) => {
  const esc = B.esc, me = !!m.me, k = m.k;
  const time = m.h || hhmm((m.t || '') + (m.x || '') + m.y + (m.n || '') + i);
  let body;
  if (k === 'a') body = `<span class="zap-au"><span class="zap-play">▶</span><span class="zap-wave">${wave((m.x || '') + m.t + i)}</span><span class="zap-dur">${esc(m.x)}</span></span>${m.t ? `<i class="zap-tr">${esc(m.t)}</i>` : ''}`;
  else if (k === 's') body = `<span class="zap-emo">${esc(m.x)}</span>${m.t ? `<span class="zap-cap">${esc(m.t)}</span>` : ''}`;
  else if (k === 'f') body = `<span class="zap-ph">${esc(m.x)}</span>${m.t ? `<span>${esc(m.t)}</span>` : ''}`;
  else if (k === 'l') body = `<span class="zap-lk"><b>${esc(m.t)}</b><small>${esc(m.x)}</small></span>`;
  else if (k === 'd') body = '<i class="zap-del">🚫 Mensagem apagada</i>';
  else body = (k === 'w' ? '<span class="zap-fw">↪ Encaminhada com frequência</span>' : '') + `<span>${esc(m.t)}</span>`;
  const name = showName ? `<b class="zap-n zap-c${(m.c | 0) % 8}">${esc(m.n)}</b>` : '';
  return `<div class="zap-m${me ? ' zap-me' : ''}${cont ? ' zap-cont' : ''}${k === 's' ? ' zap-st' : ''}"><div class="zap-b">${name}${body}<span class="zap-t">${esc(time)}${me ? ' <i>✓✓</i>' : ''}</span></div></div>`;
};
const renderChat = (k, c) => {
  const G = B.G, grp = isGroup(k), esc = B.esc;
  let h = `<div class="zap-chat"><div class="zap-sys zap-lock"><span>🔒 Mensagens protegidas com criptografia de ponta a ponta. ${esc(LOCK[k] || '')}</span></div>`;
  let ly = null, ln = null;
  c.msgs.forEach((m, i) => {
    if (m.y !== ly) { ly = m.y; ln = null; h += `<div class="zap-sys zap-day"><span>${esc(m.y)} · ${esc(B.anos(Math.max(0, m.y - (G.birthYear || m.y))))}</span></div>`; }
    if (m.k === 'y') { ln = null; h += `<div class="zap-sys"><span>${esc(m.t)}</span></div>`; return; }
    const who = m.me ? '#me' : m.n, cont = who === ln; ln = who;
    h += bubble(m, grp && !m.me && !cont, cont, i);
  });
  if (!c.msgs.length) h += '<div class="zap-sys"><span>Nenhuma mensagem ainda.</span></div>';
  return h + '</div>';
};
Z.viewChat = k => {
  const G = B.G;
  if (!G || G.dead) return null;
  if (G.prison) return { title: 'ZapZap', items: [{ empty: prisonJoke() }] };
  const S = ensure(), c = S.c[k];
  if (!c) return null;
  if (!c.left) c.un = 0;
  const esc = B.esc, mem = members(k, c);
  let head;
  if (isGroup(k)) { const ns = mem.map(m => m.n); head = `👥 ${ns.slice(0, 8).join(', ')}${ns.length > 8 ? ` e mais ${ns.length - 8}` : ''}${c.left ? '' : ', você'}`; }
  else head = (hash(c.nm + G.year) % 3) ? `visto por último hoje às ${hhmm(c.nm + G.year + 'v')}` : 'online';
  const top = `<div class="zap-mem">${esc(head)}</div>` + renderChat(k, c);
  const reps = repliesFor(k, c, mem);
  const used = B.used('zap_r_' + k), full = used >= LIM;
  let bottom = '';
  if (reps.length) bottom += '<div class="zap-rp">' + reps.map(r => `<button class="zap-r${r.cls ? ' ' + r.cls : ''}" data-zr="${esc(r.id)}"${full && !r.cls ? ' disabled' : ''}>${esc(r.t)}</button>`).join('') + '</div>';
  if (c.left) bottom += '<p class="zap-lim">Você saiu deste grupo. O pessoal continua lá (e comentando).</p>';
  else if (c.off) bottom += '<p class="zap-lim">Você não faz mais parte deste grupo.</p>';
  else bottom += `<p class="zap-lim">${full ? 'Você já respondeu 3 vezes este ano. Deixa o povo falar 🤐' : `Respostas rápidas restantes este ano: ${LIM - used}`}</p>`;
  return {
    title: c.nm, top, items: [], bottom,
    mount: el => {
      el.querySelectorAll('[data-zr]').forEach(b => b.addEventListener('click', () => { B.sfx('tap'); Z.reply(k, b.dataset.zr); }));
      const go = () => { el.scrollTop = el.scrollHeight; };
      go(); if (typeof requestAnimationFrame === 'function') requestAnimationFrame(go);
    }
  };
};

// =====================================================================
// MENUS, GANCHOS E MORTE
// =====================================================================
const menuItem = G => {
  if (G.prison) return { icon: '📵', t: 'ZapZap', s: 'Celular confiscado', fn: () => UI().act(() => ({ t: prisonJoke(), icon: '📵' })) };
  const S = ensure(), n = totalUn(S);
  return { icon: '💬', t: 'ZapZap', s: n ? `${fmtUn(n)} ${n === 1 ? 'mensagem nova' : 'mensagens novas'}` : 'Nenhuma mensagem nova', r: n ? fmtUn(n) : '', hot: n > 0 && n <= 99, go: true, fn: () => UI().push(Z.view) }; // quem deixou passar de 99 não quer ver isso em vermelho todo ano
};
B.addMenu('acts', { id: 'zap', order: 12, min: 11, prison: true, top: true, item: G => menuItem(G) });
B.addMenu('people', { id: 'zap', order: 12, min: 11, top: true, item: G => menuItem(G) });
const chatOf = p => {
  const G = B.G; if (!G || !G.zap || !G.zap.s || !p || p.rel === 'pet' || !p.alive) return null;
  const C = G.zap.c;
  if (['namorado', 'noivo', 'conjuge'].includes(p.rel) && C.amor && C.amor.pid === p.id) return 'amor';
  if (p.rel === 'amante' && C.sec && C.sec.pid === p.id) return 'sec';
  if (FAMR.includes(p.rel) && C.fam && p.age >= 11) return 'fam';
  if (['amigo', 'melhoramigo'].includes(p.rel) && C.ami && p.age >= 11) return 'ami';
  if (['chefe', 'colega'].includes(p.rel) && C.trab && !C.trab.off && p.age >= 18) return 'trab';
  return null;
};
B.addMenu('person', { id: 'zap', order: 90, min: 11, cond: (G, p) => !!chatOf(p), item: (G, p) => {
  const k = chatOf(p), c = G.zap.c[k];
  return { icon: '💬', t: isGroup(k) ? 'Ver o grupo no ZapZap' : 'Abrir conversa no ZapZap', s: c.nm + (c.un && !c.left ? ` · ${fmtUn(c.un)} novas` : ''), go: true, fn: () => UI().push(() => Z.viewChat(k)) };
} });

// a cada ano: novas mensagens, reações e, às vezes, um "urgente"
B.on('afterYear', G => {
  if (!G || G.dead || !G.me || G.me.age < 11) return;
  const S = st();
  if (!S.s) { init(S, false); return; }
  const evs = detect(S);
  sync(S, false);
  famLeft(S);
  for (const k of B.shuffle(Object.keys(S.c))) genChat(S, k, evs);
  secRisk(S);
  urgent(S);
  S.s = snap();
});

// continuar como herdeiro: o grupo da família se despede de quem partiu
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !G || !G.me || G.me.age < 11) return;
  const S = st(); init(S, true); G.flags.zap_cel = 1;
  const c = S.c.fam; if (!c || !old || !old.me) return;
  const mem = members('fam', c);
  addMsgs(S, c, flat(genBlocks(REACT.heranca.fam, 3, mem, { key: 'fam', c, mem, ev: { type: 'heranca', v: old.me.first, vg: old.me.g } })));
});

B.DEATH.push({ id: 'zap', order: 85, html: G => {
  const S = G.zap; if (!S || !S.tot) return '';
  return `<div class="zap-death">💬 <b>ZapZap:</b> ${B.num(S.tot)} mensagens recebidas na vida, ${B.num(S.bd || 0)} delas de “bom dia”. ${S.out ? `Saiu do grupo da família ${S.out === 1 ? '1 vez' : S.out + ' vezes'}.` : [`Nunca saiu do grupo da família. ${B.g('Herói', 'Heroína')}.`, 'Nunca saiu do grupo da família. Silenciou, e guarda esse segredo com a vida.', 'No grupo da família, foi sempre a última pessoa a visualizar.', 'Ficou no grupo da família até o fim, sem passar da metade de um áudio.'][S.tot % 4]}</div>`;
} });

// para testes/outros pacotes
Z.ensure = ensure; Z.members = members; Z._banks = { FILL, BDAY, REACT, WELCOME, VOLTA, PRIS }; Z._fill = fill; Z._RP = RP;
})();
