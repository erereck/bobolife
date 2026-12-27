/* BoboLife — Conquistas 5: o jogo lembra dos sete brinquedos da versão 17 (prefixo a5_): orelhão, ninar, foto do sofá, nota de vinte,
   mesa da festa, atendimento e tratado dos irmãos, mais as três Vidas prontas da 17. Também diz ao jornal quanto vale cada marco novo.
   CARREGAR DEPOIS de todos eles (e de ach4.js) e ANTES de costura.js. Só lê o estado de cada pacote: não cria evento, linha de diário nem campo em G.
   Quatro da nota (vt_) e três da foto (oh_) já moram nos arquivos deles e não se repetem aqui. */
'use strict';
(function () {
const B = window.B, AC = B && B.sys && B.sys.ach;
if (!AC || !Array.isArray(AC.ALL)) return;

// ---------- leitores: pacote ausente ou save antigo valem "não" ----------
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), lst = v => (Array.isArray(v) ? v : []), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const mom = (G, re) => lst(G.moments).some(m => m && re.test(String(m.t || '')));
const or = G => obj(G.or), ni = G => obj(G.ni), oh = G => obj(G.oh), tk = G => obj(G.tk), nn = G => obj(G.nn), im = G => obj(G.im), vt = () => obj(obj(B.meta).vt);
// ninar: w = [id, nome, gênero, papel] de quem contou naquela noite; "eu" é você
const noites = G => lst(ni(G).v).filter(v => v && Array.isArray(v.w)), bocas = G => new Set(noites(G).map(v => (v.w[3] === 'eu' ? 'eu' : String(v.w[0] || v.w[1])))).size;
// foto: só as que foram batidas de verdade (a moldura vazia tem z). s guarda quatro letras por pessoa, e a última é a careta: olho fechado, ou no celular (t)
const FECHADO = 'pzgsjkvt', retratos = G => lst(oh(G).f).filter(f => f && !f.z && typeof f.s === 'string');
const cegos = f => { const k = f.s.length / 4; if (k < 2 || k % 1) return false; for (let i = 0; i < k; i++) if (!FECHADO.includes(f.s[i * 4 + 3])) return false; return true; };
// mesa, atendimento, irmãos
const festas = G => lst(tk(G).h).filter(Array.isArray), voltas = (G, re) => lst(tk(G).vu).some(v => re.test(String(v))), pazes = G => lst(tk(G).r).some(r => r && r[2] === 'pa');
const ligou = (G, f) => lst(nn(G).l).some(c => c && c.f === f), trato = G => obj(im(G).t), casos = G => Object.values(obj(im(G).c)).filter(c => c && c.f).length;
const DEZESSETE = ['orelhao17', 'trocados', 'molduras'];

// ---------- as conquistas ----------
const L = [];
const add = (id, icon, n, d, chk) => L.push({ id: 'a5_' + id, icon, n, d, chk });
// orelhão
add('or_1', '☎️', 'É pra você', 'Atenda o orelhão da esquina', G => !!or(G).ok);
add('or_v', '📞', 'A cobrar', 'Ligue de volta para a criança que atendeu', G => !!or(G).v);
add('or_x', '📦', 'Entrega com décadas de atraso', 'Responda outra coisa na ligação de volta e ache a resposta em casa', G => !!or(G).x);
add('or_n', '🔕', 'Deve ser engano', 'Secreta: tem gente que não desiste de ligar. Tem gente que não desiste de passar reto', G => num(or(G).n) >= 2);
// ninar
add('ni_1', '🌙', 'Só mais uma', 'Conte uma história para alguém dormir', G => noites(G).some(v => v.w[3] === 'eu'));
add('ni_3', '👄', 'Quem conta um conto', 'Ouça a mesma história em três bocas diferentes', G => bocas(G) >= 3);
add('ni_c', '🚪', 'Do corredor', 'Escute, sem ninguém saber, a sua história contada no quarto ao lado', G => !!ni(G).lc);
add('ni_d', '🛏️', 'Agora durma você', 'Peça a história de volta a quem dormiu com ela', G => !!ni(G).ld);
// foto do sofá
add('oh_r', '🔍', 'O que é aquilo ali atrás?', 'Descubra a história de uma coisa no fundo de uma foto velha', G => retratos(G).some(f => f.hs != null));
add('oh_z', '😑', 'Avisei que ia contar até três', 'Secreta: a família inteira saiu na foto. Ninguém viu', G => retratos(G).some(cegos));
// nota de vinte
add('vt_v', '🧷', 'Essa mancha eu conheço', 'Reencontre uma vida sua enquanto você é uma nota de vinte', () => String(vt().vv || '').split(',').some(Boolean));
// mesa da festa
add('tk_1', '🍽️', 'Quem senta com quem', 'Decida as mesas de uma festa inteira', G => festas(G).length > 0);
add('tk_n', '💘', 'Eu só completei a mesa', 'Veja dar em alguma coisa o namoro que começou numa mesa sua', G => voltas(G, /^na\d/));
add('tk_b', '🧂', 'Passa o sal', 'Faça sentar junto, e fazer as pazes, quem não se falava', pazes);
add('tk_p', '🕴️', 'Amigo da família', 'Reencontre, anos depois, quem entrou na sua festa sem convite', G => voltas(G, /^pen\d/));
// atendimento
add('nn_1', '✂️', 'Mais alguma coisa em que eu possa ajudar?', 'Consiga cancelar um serviço por telefone', G => ligou(G, 'cancelou'));
add('nn_c', '🎶', 'Segunda voz', 'Cante com os outros que estão na fila de espera', G => ligou(G, 'coral'));
add('nn_p', '🔢', 'Eu tenho o protocolo', 'Use um número de protocolo onde ninguém pediu', G => Object.keys(obj(nn(G).u)).length > 0);
add('nn_w', '🪪', 'O Wagner existe', 'Secreta: todo mundo já passou a ligação para o Wagner. Um dia, ele atende', G => ligou(G, 'wagner'));
add('nn_58', '📉', 'Prontinho, agora é só', 'Perca a ligação no minuto 58', G => ligou(G, 'caiu'));
// irmãos
add('im_t', '🤝', 'Assinado a cuspe', 'Assine um tratado com um irmão ou uma irmã', G => !!trato(G).i);
add('im_c', '📜', 'Cláusula perpétua', 'Chegue ao cabelo branco com o tratado de pé', G => num(trato(G).n) >= 3 || !!trato(G).f);
add('im_q', '⚖️', 'Já prescreveu', 'Diga duas vezes que o tratado de infância não vale mais', G => num(trato(G).q) >= 2);
add('im_i', '✏️', 'Parentesco a lápis', 'Ponha como contato de emergência um irmão que não existe', G => mom(G, /^Pôs .+ como contato de emergência$/));
add('im_3', '🧦', 'Coisa de irmão', 'Leve até o fim três histórias de irmão numa vida só', G => casos(G) >= 3);
// as Vidas prontas da 17
add('ql_3', '⭐', 'Quem diria, os três', 'Tire três estrelas numa das Vidas prontas da versão 17', () => { const QL = B.sys.modos; return !!(QL && QL.estrelas) && DEZESSETE.some(id => QL.estrelas(id) >= 3); });

const poe = a => { if (!AC.ALL.some(x => x.id === a.id)) AC.ALL.push(a); };
L.forEach(poe); AC.A5 = L;

// ---------- quanto vale um marco: sem isto, o jornal decide pelo emoji ----------
const PESO = [
  [8.5, /^Ligou para a criança que atendeu o telefone em \d/], [6.5, /^Atendeu .*(orelhão|cabine|telefone)/, '📞'], [7, /^Inventou a história /, '🌙'], [5.5, /^Ouviu pela primeira vez a história /, '🌙'],
  [6, /^A festa d/, '🍽️'], [7.5, /^Falou com o Wagner$/], [6.5, /^Cantou no coral da fila de espera$/], [6.5, /^Fez um andar inteiro chorar por telefone$/], [6, /^Um protocolo antigo finalmente serviu$/],
  [7, /^Assinou com .+ o tratado: /, '🤝'], [8, /^Cumpriu sozinh[oa] o tratado com /, '🤝'], [6.5, /^Pôs .+ como contato de emergência$/], [7, /^Agradeceu no lugar de .+, e ninguém percebeu$/]
];
const peso0 = AC.peso; AC.peso = m => (peso0 ? peso0(m) : 0) || (PESO.find(x => (!x[2] || x[2] === m.icon) && x[1].test(String(m.t || ''))) || [0])[0];
})();
