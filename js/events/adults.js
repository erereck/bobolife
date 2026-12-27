/* BoboLife — eventos da vida adulta (18+): trabalho, amor, filhos, boletos, vizinhos, velhice e absurdos */
'use strict';
(function () {
const B = window.B;

// ---------- helpers locais ----------
const P = x => B.price(x);
const R$ = x => B.fmt(x);
// probabilidade ajustada por sorte/azar
const sorte = p => Math.max(0.02, Math.min(0.98, p + (B.trait('sortudo') ? 0.15 : 0) - (B.trait('azarado') ? 0.15 : 0)));
const perf = d => { const j = B.G.job; if (j) j.perf = B.clamp((j.perf == null ? 50 : j.perf) + d); };
const demitir = () => { if (B.sys.career && B.sys.career.quit) B.sys.career.quit(true); else B.G.job = null; B.setFlag('a_demitido', B.G.year); };
const largarEmprego = () => { if (B.sys.career && B.sys.career.quit) B.sys.career.quit(true); else B.G.job = null; B.setFlag('a_largou_emprego', B.G.year); };
const temCarro = () => (B.G.assets || []).some(a => a && a.kind === 'carro' && a.cat !== 'bike' && !(a.lic === 'moto' || /moto/i.test(a.name || '')) && !a.vlPatio); // bicicleta e moto também são kind 'carro'; o que está no pátio não leva ninguém
// Minha casa (home.js): prédio ou casa (sem casa/aluguel próprio não dá pra saber: vale o texto de prédio) e se já existe vizinho fixo
const HMx = () => (B.sys && B.sys.home) || null;
const PRED_RE = /apart|apto|quitinete|kitnet|flat|cobertura|studio|estúdio|loft/i;
const predioFB = G => { const a = G.home ? (G.assets || []).find(x => x.uid === G.home && x.kind === 'casa') : null; if (a) return ['quitinete', 'apto', 'cobertura'].includes(a.cat) || PRED_RE.test(a.name || ''); return !!(G.rent && PRED_RE.test(G.rent.name || '')); };
// quem mora com os pais: o tipo do imóvel da família é sorteado uma vez por vida (capital = mais prédio)
const CAPS = /São Paulo|Rio de Janeiro|Belo Horizonte|Salvador|Recife|Fortaleza|Porto Alegre|Curitiba|Brasília|Lisboa|Nova York/;
// a regra mora em home.js (HM.paisPredio, mesmo campo G.paisPredio); a cópia daqui só vale se o home.js faltar
const paisPredio = G => { const h = HMx(); if (h && h.paisPredio) return h.paisPredio(G); if (typeof G.paisPredio !== 'boolean') G.paisPredio = B.chance(CAPS.test(G.city || '') ? 0.6 : 0.35); return G.paisPredio; };
const emPredio = G => { const h = HMx(); if (h && h.predio) return !!h.predio(G); return G.home || G.rent ? predioFB(G) : paisPredio(G); };
// emprego "de firma": tem RH, consultoria, coach e PLR (quartel, concurso, autônomo e famoso ficam de fora)
const INFORMAL_A = new Set(['camelo', 'ambulante_praia', 'catador', 'motorista_app', 'feirante', 'vendedor_brigadeiro', 'panfleteiro', 'pescador', 'diarista', 'lavador_carro', 'passeador_caes', 'baba', 'professor_particular', 'recreador_festa', 'pipoqueiro', 'lugar_na_fila', 'dj_festa', 'chaveiro', 'adestrador', 'organizador', 'detetive_particular', 'prof_dancinha', 'locutor_carro_som', 'tatuador']);
const firmaA = G => { const j = G.job; if (!j || !B.temFirma(G) || /^ml_/.test(j.id) || INFORMAL_A.has(j.id)) return false; const d = B.jobDef(j.id); if (!d) return !!j.custom; return !d.concurso && !d.pt && !d.special && !/Arte|Esporte|Autônomo|Política|Militar|Forças Armadas|Beleza|Campo/.test(d.cat || ''); };
B.firma = firmaA; // usado pelos eventos de firma de outros arquivos (feriados, raiz)
// rescisão proporcional ao salário e ao tempo de casa (aviso + FGTS + multa)
const rescisao = (G, k = 1) => { if (B.severance) { const v = B.severance(G); if (v > 0) return Math.round(v * k); } const sl = B.sys.career && B.sys.career.salary ? B.sys.career.salary(G) : 0; const v = sl > 0 ? Math.round(sl * Math.min(1.5, 0.15 + ((G.job && G.job.yrs) || 0) * 0.08)) : P(8000); return Math.max(P(3000), Math.round(v * k)); };
// direito à aposentadoria pela regra do career.js (idade + contribuição); sem a regra, o antigo mínimo de 10 anos
const temAposent = G => { const C = B.sys.career; if (!C || !C.retire) return false; return C.retireRule ? !!C.retireRule(G).ok : (G.flags.inssYears || 0) >= 10; };
const temVizHM = G => !!(G.hm && G.hm.nb && G.hm.nb.first);
const gAmor = () => { const me = B.me(); if (me.orient === 'g') return me.g; if (me.orient === 'b') return B.pick(['m', 'f']); return me.g === 'f' ? 'm' : 'f'; };
const novoAmor = (rel = 'namorado') => B.newNpc({ rel, g: gAmor(), age: Math.max(18, B.age() + B.rand(-5, 5)), bond: B.rand(55, 75) });
// termina relação; devolve texto extra (divórcio)
const terminar = p => {
  if (!p) return '';
  const casado = p.rel === 'conjuge';
  p.rel = casado ? 'excon' : 'ex'; p.bond = B.clamp((p.bond == null ? 50 : p.bond) - 30);
  if (casado) {
    B.incFlag('divorces'); B.memory('Divorciou-se de ' + B.first(p), '📄');
    B.setFlag('a_divorcio', B.G.year);
    const v = Math.round(Math.max(0, B.cash()) * 0.3);
    if (v) { B.money(-v); return ` O divórcio levou ${R$(v)} e a air fryer.`; }
    return ' O divórcio levou a air fryer.';
  }
  return '';
};
const quem = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${B.first(p)}`;
const Quem = p => B.cap(quem(p));
const quemRel = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}`;
const ele = p => B.gp(p, 'ele', 'ela');
const dele = p => B.gp(p, 'dele', 'dela');
const filhoEntre = (a, b) => { const ks = B.kids().filter(k => k.age >= a && k.age <= b); return ks.length ? B.pick(ks) : null; };
// kids2 (filhos que crescem) é a fonte da verdade sobre a vida do filho: formatura, mudança, casamento, netos e empréstimos
const K2 = () => (B.sys && B.sys.kids2) || null;
const deve = k => !!(K2() && K2().owes && K2().owes(k));
// pedido de dinheiro de filho: no máximo um a cada 5 anos somando todos os eventos (o empréstimo do kids2 também conta)
const pedidoLivre = G => { const y = G.flags.fil_pede_y; if (typeof y === 'number' && G.year - y < 5) return false; return !B.kids().some(k => k.kd && k.kd.m && k.kd.m.emprestimo != null && G.year - k.kd.m.emprestimo < 5); };
// “mensagem suspeita”: quem vive bem quase nunca está escondendo outra coisa
const traiu = p => B.chance((p.bond || 50) < 40 ? 0.45 : (p.bond || 50) >= 75 ? 0.07 : 0.2);
const paiVelho = min => { const ps = B.parents().filter(p => !p.away && p.age >= min); return ps.length ? B.pick(ps) : null; };
const amigo = f => { const fs = B.friends().filter(f || (() => true)); return fs.length ? B.pick(fs) : null; };
const netoEntre = (a, b) => { const ns = B.npcs('neto').filter(n => n.age >= a && n.age <= b); return ns.length ? B.pick(ns) : null; };
const vovo = () => B.g('vovô', 'vovó');
const comPar = () => { const p = B.partner(); return p && p.cdLonge == null ? { p } : null; }; // namoro de videochamada não tem cena na mesma sala
// chefe atual (só para concordar o gênero nos textos; sem chefe = masculino genérico)
const chefe = () => B.npcs('chefe')[0] || null;
const oChefe = () => B.gp(chefe(), 'o chefe', 'a chefe');
const OChefe = () => B.cap(oChefe());

// ======================================================================
// TRABALHO
// ======================================================================

B.ev({
  id: 'a_chefe_madrugada', min: 18, max: 70, p: 0.06, once: false,
  cond: G => B.temFirma(G) && !/^ml_/.test(G.job.id), // militar não tem "direitos trabalhistas" pra cobrar no áudio
  icon: '📱', title: 'Chefe às 23h47',
  text: () => `${B.gp(chefe(), 'Seu chefe', 'Sua chefe')} mandou no zap: "Tá acordad${B.o()}? Coisa rápida." Nunca, na história da humanidade, existiu uma coisa rápida às 23h47.`,
  choices: [
    { t: 'Responder na hora', fx: () => { perf(6); B.stat('hap', -5); if (B.chance(0.35)) { B.stat('hea', -3); return { t: `A "coisa rápida" durou até as 3h da manhã. No fim, ${oChefe()} mandou um 👍. Só isso.`, c: 'bad' }; } return `Você resolveu em dez minutos e ganhou fama de prestativ${B.o()}. Isso vai te assombrar pra sempre.`; } },
    { t: 'Visualizar e dormir', fx: () => { if (B.chance(0.5)) { perf(-6); return { t: `De manhã, ${oChefe()} te deu um "bom dia" gelado como freezer de açougue.`, c: 'bad' }; } B.stat('hap', 3); return `No dia seguinte, ${ele(chefe())} nem lembrava o que queria. Vitória do sono.`; } },
    { t: 'Mandar um áudio de 7 minutos sobre direitos trabalhistas', sub: 'arriscado', fx: () => { if (B.chance(B.trait('carismatico') ? 0.6 : 0.35)) { B.stat('hap', 8); B.setFlag('a_limites'); return { t: `${OChefe()} pediu desculpas e criou a regra "nada de mensagem depois das 20h". Você virou lenda no RH.`, c: 'good' }; } perf(-12); B.stat('hap', -4); return { t: `${B.cap(ele(chefe()))} ouviu em velocidade 2x, respondeu "ok" e te tirou do projeto legal.`, c: 'bad' }; } }
  ]
});

const virarInimigo = c => {
  if (c.col) { c.col.rel = 'inimigo'; B.bond(c.col, -25); }
  else B.newNpc({ rel: 'inimigo', g: c.cg, first: c.n, age: Math.max(18, B.age() + B.rand(-8, 8)), bond: 10 });
};
B.ev({
  id: 'a_colega_credito', min: 30, max: 65, p: 0.05,
  cond: G => B.hasJob() && B.officeJob(G),
  setup: G => { const col = B.pick(B.npcs('colega')); if (col) return { col, n: B.first(col), cg: col.g }; const cg = B.pick(['m', 'f']); return { col: null, n: B.freshName(cg, G.country), cg }; },
  icon: '🦹', title: 'Roubaram sua ideia',
  text: (G, c) => `Na reunião, ${c.n} apresentou a SUA ideia como se fosse ${c.cg === 'f' ? 'dela' : 'dele'}. Com os seus slides. Com o seu erro de digitação no slide 3.`,
  choices: [
    { t: 'Desmascarar na hora', fx: (G, c) => { if (B.chance(B.trait('carismatico') ? 0.6 : 0.4)) { perf(10); B.stat('hap', 6); return { t: `Você perguntou, inocentemente, sobre o erro do slide 3. Silêncio. ${OChefe()} entendeu tudo e ${c.n} ficou ${c.cg === 'f' ? 'vermelha' : 'vermelho'} igual planilha cheia de erro.`, c: 'good' }; } perf(-5); virarInimigo(c); return { t: `Virou barraco. ${OChefe()} disse que "ideia boa é do time" e foi almoçar. ${c.n} agora é ${c.cg === 'f' ? 'sua arqui-inimiga' : 'seu arqui-inimigo'} corporativ${c.cg === 'f' ? 'a' : 'o'}.`, c: 'bad' }; } },
    { t: () => `Falar com ${oChefe()} depois, com provas`, fx: (G, c) => { if (B.chance(0.6)) { perf(7); return `Você mostrou o histórico do arquivo. ${OChefe()} agradeceu e passou a olhar ${c.n} de canto de olho.`; } perf(-2); return `${OChefe()} pediu pra vocês "se alinharem". Você saiu da sala mais desalinhad${B.o()} do que nunca.`; } },
    { t: 'Vingança: mandar a planilha com fórmulas quebradas', sub: 'pequena maldade', fx: (G, c) => { B.stat('karma', -4); if (B.chance(0.5)) { B.stat('hap', 5); return `A planilha explodiu na mão de ${c.n} no meio da apresentação. Justiça poética em células vermelhas.`; } perf(-8); virarInimigo(c); return { t: `Descobriram que a planilha era sua. Agora você tem duas manchas no currículo interno e ${c.cg === 'f' ? 'uma inimiga' : 'um inimigo'}.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_reuniao_email', min: 30, max: 70, p: 0.08, once: false,
  cond: G => B.hasJob() && B.officeJob(G),
  icon: '🗓️', title: 'Reunião que podia ser e-mail',
  fx: () => { B.stat('hap', -2); return B.pick([
    'Você participou de uma reunião de 2 horas que podia ser um e-mail. O e-mail de resumo teve três linhas.',
    'Teve uma reunião pra marcar outra reunião. Você saiu de lá com uma reunião marcada e nenhuma alma.',
    'Alguém disse "vamos alinhar" 14 vezes na reunião. Você contou. Foi a parte mais produtiva do dia.',
    'A reunião começou com 15 minutos de "tá me ouvindo?". Ninguém estava ouvindo.'
  ]); }
});

B.ev({
  id: 'a_home_office', min: 30, max: 65, p: 0.05,
  cond: G => B.hasJob() && B.officeJob(G), // home office só para quem trabalha em escritório (não quartel, obra, cozinha...)
  icon: '🏠', title: 'Home office liberado',
  text: 'A empresa liberou home office! Você já está imaginando reuniões de pantufa e almoço na própria cozinha.',
  choices: [
    { t: 'Trabalhar de pijama da cintura pra baixo', fx: () => { B.setFlag('a_home_office'); if (B.chance(0.25)) { perf(-3); B.stat('hap', -3); return { t: 'Você levantou pra pegar café com a câmera ligada. A firma inteira conheceu sua bermuda do Bobo Esponja.', c: 'bad' }; } B.stat('hap', 8); return { t: 'Produtividade nas alturas, calça nas profundezas. Melhor fase da sua vida.', c: 'good' }; } },
    { t: () => `Montar um escritório decente (${R$(P(2500))})`, cond: () => B.cash() >= P(2500), fx: () => { B.money(-P(2500)); B.setFlag('a_home_office'); B.stat('hea', 3); perf(5); return 'Cadeira ergonômica, luz boa e uma plantinha de plástico. Você se sente CEO da própria sala.'; } },
    { t: 'Voltar pro escritório pelo cafezinho grátis', fx: () => { B.stat('hap', 2); if (B.chance(0.5)) return 'Você é a única pessoa no andar. O cafezinho grátis acabou há uns dez anos e ninguém avisou.'; perf(3); return 'Você voltou, fez amizade com a moça do café e virou a central oficial de fofoca da firma.'; } }
  ]
});

B.ev({
  id: 'a_camera_ligada', min: 30, max: 65, p: 0.04,
  cond: G => B.hasJob() && B.officeJob(G), // videochamada com a diretoria: só emprego de escritório
  icon: '🎥', title: 'Câmera ligada',
  fx: () => { B.stat('hap', -3); return B.pick([
    'Numa videochamada com a diretoria, você esqueceu a câmera ligada comendo miojo direto da panela. Ganhou o apelido de "Panelinha".',
    'Você achou que estava no mudo e cantou o refrão inteiro de um pagode na reunião. O diretor deu nota 7.',
    'Um gato que ninguém sabe de onde veio andou no seu teclado durante a apresentação e encerrou a reunião pra todo mundo. Herói da firma.'
  ]); }
});

B.ev({
  id: 'a_happy_hour', min: 18, max: 60, p: 0.06, once: false,
  cond: G => B.temFirma(G) && !/^ml_/.test(G.job.id),
  icon: '🍻', title: 'Happy hour da firma',
  text: 'A galera do trabalho chamou pro happy hour. "Só uma cervejinha", disseram, mentindo como sempre.',
  choices: [
    { t: 'Ir e falar só de trabalho', fx: () => { perf(3); B.stat('hap', -1); return 'Você passou 3 horas falando do sistema novo. Até o garçom pediu demissão.'; } },
    { t: 'Ir e dominar o karaokê', fx: () => { if (B.skill('canto') > 40 || B.chance(0.3)) { B.stat('hap', 8); B.followers(B.rand(20, 200)); return { t: 'Sua versão de "Saudade de Rodoviária" fez o bar inteiro chorar. Até o segurança.', c: 'good' }; } B.stat('hap', -3); B.setFlag('a_karaoke_meme'); return { t: 'Você desafinou tanto que o karaokê desligou sozinho. Já tem figurinha sua no grupo da firma.', c: 'bad' }; } },
    { t: 'Inventar que o gato está doente', fx: () => { B.stat('hap', 3); return B.npcs('pet').length ? 'Você usou o pet de desculpa. Ele não sabe, mas te salvou de novo.' : 'Você não tem gato. Ninguém precisa saber disso.'; } }
  ]
});

B.evCap(B.ev({
  id: 'a_amigo_secreto', min: 18, max: 70, p: 0.05, once: false,
  cond: G => firmaA(G),
  setup: () => ({ alvo: B.pick(['o estagiário que só fala de cripto', 'o diretor que ninguém nunca viu', 'a pessoa que esquenta peixe no micro-ondas', 'a moça do RH que fala "gratidão" a cada frase']) }),
  icon: '🎁', title: 'Amigo secreto da firma',
  text: (G, c) => `Amigo secreto da firma! Você tirou ${c.alvo}. Limite de valor: ${R$(P(50))}.`,
  choices: [
    { t: () => `Caprichar no presente (${R$(P(150))})`, cond: () => B.cash() >= P(150), fx: () => { B.money(-P(150)); B.stat('karma', 2); B.stat('hap', 3); return 'Você estourou o limite e deu um presente lindo. Ganhou em troca um sabonete em formato de concha.'; } },
    { t: 'Panetone genérico', fx: () => { B.money(-P(30)); return 'Panetone de frutas cristalizadas. Clássico, seguro e universalmente ignorado.'; } },
    { t: 'Repassar um presente que você ganhou ano passado', sub: 'reciclagem de risco', fx: () => { if (B.chance(0.35)) { B.stat('hap', -6); return { t: 'Era um presente da própria pessoa que você tirou. Ela reconheceu o laço. O silêncio foi ensurdecedor.', c: 'bad' }; } B.stat('hap', 2); return 'Ninguém percebeu. Você é um gênio da economia circular.'; } }
  ]
}), { cd: 5, max: 3 });

B.ev({
  id: 'a_estagiario_trote', min: 18, max: 24, p: 0.07,
  cond: G => B.hasJob() && (G.job.yrs || 0) < 1,
  icon: '🔑', dx: 'O trote da chave do Wi-Fi', title: 'A chave do Wi-Fi',
  text: 'Primeira semana no trampo e um veterano te mandou buscar "a chave do Wi-Fi" no almoxarifado.',
  choices: [
    { t: 'Ir buscar, ué', fx: () => { B.stat('hap', -3); perf(1); return 'O almoxarife te entregou uma chave de fenda e uma risada. Todo mundo riu. Inclusive você, por fora.'; } },
    { t: 'Devolver o trote', fx: () => { if (B.chance(B.trait('malandro') || B.trait('carismatico') ? 0.65 : 0.4)) { B.stat('hap', 6); return { t: 'Você voltou com um "formulário de solicitação de senha" em três vias. O veterano preencheu tudo. Lenda.', c: 'good' }; } B.stat('hap', -2); return `Seu contra-trote não colou e agora você é "${B.g('o novato', 'a novata')} que se acha".`; } },
    { t: 'Perguntar se ele quer o login também', fx: () => { B.stat('hap', 3); return 'Você respondeu com tanta naturalidade que o veterano ficou em dúvida se Wi-Fi tem chave mesmo.'; } }
  ]
});

B.ev({
  id: 'a_impressora', min: 18, max: 70, p: 0.05, once: false,
  cond: G => B.hasJob() && B.officeJob(G),
  icon: '🖨️', title: 'A impressora',
  fx: () => { B.stat('hap', -1); return B.pick([
    'A impressora da firma travou exatamente quando chegou a sua vez. Com todo mundo funcionou.',
    'A impressora mostrou "erro 0x000BOBO". Você desligou e ligou de novo. Ela imprimiu 300 cópias de um boleto de dez anos atrás.',
    'Você ficou 40 minutos brigando com a impressora. Ela venceu. Ela sempre vence.'
  ]); }
});

B.ev({
  id: 'a_dinamica_grupo', min: 18, max: 35, p: 0.06,
  cond: G => !B.hasJob(),
  icon: '🍍', title: 'Dinâmica de grupo',
  text: 'Na dinâmica de grupo de uma entrevista, a recrutadora pediu: "Se você fosse uma fruta, qual seria e por quê?"',
  choices: [
    { t: 'Abacaxi: difícil por fora, doce por dentro', fx: () => { if (B.chance(0.5)) { B.stat('hap', 5); B.setFlag('a_dinamica_ok'); return 'A recrutadora sorriu e anotou algo. Você passou pra segunda fase. Ainda não sabe se isso é bom.'; } B.stat('hap', -2); return 'Três pessoas antes de você também disseram abacaxi. A feira estava lotada.'; } },
    { t: 'Jaca: ninguém espera, todo mundo sente', fx: () => { if (B.chance(0.35)) { B.stat('hap', 8); B.setFlag('a_dinamica_ok'); return { t: 'Ousadia premiada! Te chamaram de "perfil disruptivo" e marcaram uma segunda conversa.', c: 'good' }; } B.stat('hap', -3); return { t: 'A recrutadora escreveu "jaca???" com três pontos de interrogação.', c: 'bad' }; } },
    { t: 'Levantar e ir embora', fx: () => { B.stat('hap', 3); return `Você saiu em silêncio, comprou um pastel na esquina e se sentiu ${B.g('dono', 'dona')} da própria vida.`; } }
  ]
});

B.ev({
  id: 'a_burnout', min: 30, max: 60, p: 0.05,
  cond: G => B.hasJob(),
  icon: '🔋', dx: 'Burnout', title: 'Bateria no vermelho',
  text: G => `Você respondeu ${B.temFirma(G) ? (B.mesa(G) ? 'e-mail de trabalho' : 'mensagem da chefia') : 'cliente'} no domingo, durante o almoço de família, com a boca cheia de farofa. Algo não está certo.`,
  choices: [
    { t: 'Tirar férias de verdade', fx: () => { B.stat('hap', 10); B.stat('hea', 5); perf(-2); return { t: 'Você desligou as notificações por 20 dias. O mundo não acabou. ' + (B.sys.emprego && B.sys.emprego.aut(B.G) ? 'Os clientes também sobreviveram' : 'A firma também não') + ', o que foi meio ofensivo.', c: 'good' }; } },
    { t: () => `Começar terapia (${R$(P(1500))})`, cond: () => B.cash() >= P(1500), fx: () => { B.money(-P(1500)); B.stat('hap', 7); B.setFlag('a_terapia'); return { t: 'A terapeuta perguntou "e como você se sente com isso?" e você chorou 50 minutos. Melhor dinheiro gasto no ano.', c: 'good' }; } },
    { t: 'Seguir firme, descanso é pra fraco', fx: () => { perf(6); if (B.chance(0.4)) { B.disease('burnout'); return { t: 'O corpo cobrou a conta com juros. Você aprendeu do pior jeito que a bateria também acaba.', c: 'bad' }; } B.stat('hea', -5); return 'Você sobreviveu à base de café e negação. Por enquanto.'; } }
  ]
});

B.ev({
  id: 'a_demissao_massa', min: 30, max: 65, p: 0.04,
  cond: G => firmaA(G),
  icon: '✂️', dx: 'Demissão em massa na firma', title: 'Reestruturação',
  text: 'Boatos de "reestruturação" na empresa. Uma consultoria de terno apertado está entrevistando todo mundo com cara de quem já decidiu.',
  choices: [
    { t: 'Trabalhar dobrado pra se salvar', fx: G => { B.stat('hea', -4); const p = ((G.job.perf || 50) > 60 ? 0.8 : 0.55) + (B.trait('esforcado') ? 0.1 : 0); if (B.chance(p)) { perf(8); return 'Você sobreviveu ao facão! Agora faz o trabalho de três pessoas pelo salário de uma. Parabéns?'; } const v = rescisao(G, 0.6); demitir(); B.money(v); B.stat('hap', -10); return { t: `Não adiantou: você foi cortad${B.o()} por e-mail, às 18h de uma sexta. A rescisão veio: ${R$(v)}.`, c: 'bad' }; } },
    { t: 'Pedir pra entrar no corte, com indenização', fx: G => { const v = rescisao(G); demitir(); B.money(v); B.stat('hap', 6); return { t: `Você negociou a saída e levou ${R$(v)}. Saiu pela porta da frente com um grampeador de lembrança.`, c: 'good' }; } },
    { t: 'Ignorar os boatos', fx: G => { if (B.chance(0.5)) return 'Era só boato. A consultoria foi embora e deixou uma apresentação de 300 slides.'; const v = rescisao(G, 0.6); demitir(); B.money(v); B.stat('hap', -8); return { t: `Você ignorou a reestruturação, mas ela não te ignorou. Rescisão: ${R$(v)}.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_aumento', min: 30, max: 65, p: 0.05,
  cond: G => firmaA(G) && G.year - (G.job.aumY || 0) >= 3 && (G.job.yrsLvl == null || G.job.yrsLvl >= 2),
  icon: '📈', title: 'Pedir aumento',
  text: 'Faz anos que seu salário não sobe, mas o preço do cafezinho sobe todo mês. Hora de pedir aumento?',
  choices: [
    { t: 'Pedir com planilha e argumentos', fx: G => { const p = ((G.job.perf || 50) >= 70 ? 0.65 : 0.35) + (B.trait('esforcado') ? 0.1 : 0); if (B.chance(p)) { const v = P(6000); B.money(v); perf(3); B.setFlag('a_aumento', G.year); return { t: `${OChefe()} ficou ${B.gp(chefe(), 'impressionado', 'impressionada')} com os gráficos. Você ganhou ${R$(v)} de bônus e um "continue assim".`, c: 'good' }; } perf(-2); B.stat('hap', -4); return `${OChefe()} disse que "o momento não é favorável". O momento nunca é favorável. Só pra ${ele(chefe())} trocar de carro.`; } },
    { t: 'Ameaçar pedir demissão', sub: 'blefe', fx: G => { const r = Math.random(); if (r < 0.35) { const v = P(10000); B.money(v); B.setFlag('a_aumento', G.year); return { t: `Blefe bem-sucedido! Te deram ${R$(v)} pra ficar. Você saiu da sala tremendo e ${B.g('rico', 'rica')}.`, c: 'good' }; } if (r < 0.65) { demitir(); B.stat('hap', -10); return { t: `${OChefe()} respondeu "fica à vontade". Você ficou sem emprego e com uma lição.`, c: 'bad' }; } perf(-4); return `${OChefe()} fingiu que não ouviu. Você fingiu que não disse. Seguiram a vida.`; } },
    { t: 'Desistir e comprar um cafezinho', fx: () => { B.stat('hap', -2); return 'Você comprou o cafezinho. Ele subiu de novo. A vida segue.'; } }
  ]
});

B.ev({
  id: 'a_promocao_fake', min: 30, max: 65, p: 0.04,
  cond: G => firmaA(G),
  icon: '🏷️', title: 'Promoção sem aumento',
  fx: () => { perf(4); B.stat('hap', -2); return `Você foi "promovid${B.o()}" a coordenador${B.g('', 'a')} de projetos estratégicos. O aumento? Uma plaquinha com seu nome escrito errado.`; }
});

B.ev({
  id: 'a_coach_corporativo', min: 30, max: 65, p: 0.04,
  cond: G => firmaA(G),
  icon: '🦈', title: 'Palestra motivacional',
  fx: () => { B.stat('hap', -1); return 'A empresa contratou um coach que te fez gritar "EU SOU UM TUBARÃO" num auditório de hotel. Você é, no máximo, uma sardinha cansada.'; }
});

B.ev({
  id: 'a_pelada_firma', min: 30, max: 55, p: 0.05,
  cond: G => firmaA(G),
  icon: '⚽', title: 'Pelada de quinta',
  text: 'Pelada da firma: financeiro contra TI. A rivalidade é antiga e ninguém lembra o motivo.',
  choices: [
    { t: 'Jogar de atacante', fx: () => { if (B.chance(0.3 + B.skill('futebol') / 200 + (B.trait('atleta') ? 0.15 : 0))) { B.stat('hap', 8); perf(3); return { t: 'Golaço de bicicleta! O diretor, que estava no gol adversário, nunca mais te olhou igual.', c: 'good' }; } B.stat('hea', -5); return { t: 'Você distendeu a coxa no aquecimento. Passou o jogo com gelo na perna e zero dignidade.', c: 'bad' }; } },
    { t: 'Ir pro gol', fx: () => { B.stat('hap', 3); B.stat('hea', 2); return 'Você tomou 9 gols, mas defendeu um pênalti. Na firma, só se fala do pênalti.'; } },
    { t: 'Ficar só no churrasco pós-jogo', fx: () => { B.stat('hap', 4); B.stat('hea', -2); return 'Você não jogou, mas foi o craque da churrasqueira. MVP moral.'; } }
  ]
});

B.ev({
  id: 'a_aposentadoria', min: 60, max: 75, p: 0.12,
  cond: G => B.hasJob() && !B.flag('a_aposentado'),
  icon: '🏖️', title: 'Hora de pendurar o crachá?',
  text: G => B.temFirma(G) ? `Depois de ${G.job && G.job.yrs ? B.anos(G.job.yrs) + ' nesse emprego' : 'tanto tempo de batente'}, o RH perguntou se você quer se aposentar. O bolo de despedida já foi encomendado (de ameixa, infelizmente).` : `Depois de ${G.job && G.job.yrs ? B.anos(G.job.yrs) + ' por conta própria' : 'tanto tempo de batente'}, o seu joelho perguntou se você quer se aposentar. A clientela já combinou o bolo de despedida (de ameixa, infelizmente).`,
  choices: [
    { t: () => `Aposentar e virar ${B.g('o rei', 'a rainha')} do pijama`, fx: G => { const v = P(20000); const semInss = !temAposent(G); if (!semInss) B.sys.career.retire(true); else if (B.sys.career) B.sys.career.quit(true); B.setFlag('a_aposentado', G.year); B.money(v); B.stat('hap', semInss ? 6 : 12); B.memory(semInss ? 'Pendurou o crachá' : 'Aposentou-se', '🏖️'); return semInss ? { t: `Você pendurou o crachá, levou ${R$(v)} de acerto e um bolo de ameixa. Só que, com pouco tempo de contribuição, não tem aposentadoria do INSS: daqui pra frente, vive do que juntou.` } : { t: `Acerto de ${R$(v)}, uma placa com o seu nome quase certo e o bolo de ameixa. No dia seguinte você acordou às seis, olhou para o despertador e venceu.`, c: 'good' }; } },
    { t: 'Trabalhar mais uns anos', fx: () => { perf(3); B.stat('hap', -2); return B.temFirma() ? 'Você ficou. Os novatos te chamam de "a enciclopédia" e te pedem ajuda com tudo, inclusive com a ' + (B.mesa() ? 'impressora' : 'garrafa de café') + '.' : 'Você ficou. A clientela comemorou, e uma senhora já marcou horário para daqui a dois anos.'; } },
    { t: () => `Virar consultor${B.g('', 'a')} freelancer`, fx: G => { const v = P(30000); if (temAposent(G)) B.sys.career.retire(true); else if (B.sys.career) B.sys.career.quit(true); B.setFlag('a_aposentado', G.year); B.setFlag('a_consultor'); B.money(v); B.stat('hap', 8); B.memory(`Virou ${B.g('consultor', 'consultora')} no dia seguinte à aposentadoria`, '🏖️'); return { t: `Na segunda-feira ligaram com um problema. Você resolveu de pijama, por ${R$(v)}. Na sexta era o mesmo problema.`, c: 'good' }; } }
  ]
});

// ======================================================================
// AMOR
// ======================================================================

B.ev({
  id: 'a_paquera_onibus', min: 18, max: 35, p: 0.06,
  cond: G => !B.partner(),
  setup: () => ({ cena: B.pick(['sorriu pra você por cima de um livro', 'te ofereceu metade do fone de ouvido', 'riu da mesma placa de "vende-se ' + (B.G.country === 'BR' ? 'geladinho gourmet' : 'sofá, sentado uma vez só') + '" que você']) }),
  icon: '🚌', title: 'Clima no ônibus',
  text: (G, c) => `No ônibus lotado, alguém ${c.cena}. Rolou um clima entre o ponto 4 e o ponto 9.`,
  choices: [
    { t: 'Puxar papo', fx: () => { const p = (B.trait('carismatico') || B.trait('romantico')) ? 0.6 : B.trait('timido') ? 0.25 : 0.4; if (B.chance(B.tarda(p))) { const n = novoAmor(); B.stat('hap', 10); return { t: `Vocês conversaram até perder o ponto ${B.gpar(n, 'juntos', 'juntas')}. ${B.first(n)} agora é ${B.gp(n, 'seu namorado', 'sua namorada')}!`, c: 'good' }; } B.stat('hap', -4); return { t: 'Você disse "oi" no exato momento em que o motorista freou. Caiu no colo de um senhor. Romance cancelado.', c: 'bad' }; } },
    { t: 'Passar o @ do Bobogram', fx: () => { if (B.chance(0.45)) { B.stat('hap', 5); B.followers(1); B.setFlag('a_crush_bobogram'); return 'Te seguiu de volta e curtiu uma foto sua de oito anos atrás. Isso é praticamente um noivado.'; } B.stat('hap', -2); return 'Vácuo. Seu story de "nada acontece por acaso" ficou meio passivo-agressivo.'; } },
    { t: 'Fingir que está dormindo', fx: () => { B.stat('hap', -1); return 'Você fingiu dormir tão bem que passou do ponto de verdade. Acordou no terminal.'; } }
  ]
});

B.ev({
  id: 'a_app_encontro', min: 18, max: 45, p: 0.05, once: false,
  cond: G => !B.partner(),
  icon: '💘', title: 'Match no Bobinder',
  text: 'Deu match no Bobinder! A pessoa parece ótima nas fotos. Talvez ótima demais. Vocês marcaram de sair.',
  choices: [
    { t: 'Barzinho clássico', fx: () => { const r = Math.random(); if (r < B.tarda(sorte(0.35))) { const n = novoAmor(); B.stat('hap', 10); return { t: `Química instantânea! ${B.first(n)} ri das suas piadas ruins. É amor ou pena, e você aceita os dois.`, c: 'good' }; } if (r < 0.7) { B.stat('hap', -3); return 'A pessoa era 15 anos mais velha que as fotos e passou a noite falando do ex. Pelo menos a batata frita era boa.'; } const v = P(180); B.money(-v); B.stat('hap', -5); return { t: `Na hora da conta, a pessoa foi ao banheiro e nunca mais voltou. Você pagou ${R$(v)} e ganhou uma história.`, c: 'bad' }; } },
    { t: 'Cinema (pra não precisar conversar)', fx: () => { if (B.chance(B.tarda(sorte(0.4)))) { const n = novoAmor(); B.stat('hap', 8); return { t: `No escuro, as mãos se encostaram no balde de pipoca. Clássico. ${B.first(n)} topou um segundo encontro, e um terceiro...`, c: 'good' }; } B.stat('hap', -2); return 'O filme era de terror e você gritou mais que a mocinha. Não rolou segundo encontro.'; } },
    { t: 'Propor trilha às 5h da manhã', fx: () => { B.stat('hea', 3); if (B.chance(B.tarda(B.trait('aventureiro') ? 0.6 : 0.25))) { const n = novoAmor(); B.stat('hap', 10); return { t: `Quem topa trilha às 5h no primeiro encontro é pra casar. Você e ${B.first(n)} viram o sol nascer ${B.gpar(n, 'juntos', 'juntas')}.`, c: 'good' }; } return `A pessoa desmarcou às 4h58. Você foi sozinh${B.o()} e viu o sol nascer ao lado de ${B.G.country === 'BR' ? 'um mico-leão' : 'um esquilo'}, que também parecia estar esperando alguém.`; } }
  ]
});

B.ev({
  id: 'a_signo', min: 18, max: 35, p: 0.04, once: false,
  cond: G => !B.partner(),
  icon: '🩴', title: 'Papo de signo',
  fx: () => { B.stat('hap', -1); return B.pick([
    'Você deu match com alguém que perguntou seu ascendente antes do seu nome. Não passou da terceira mensagem.',
    'Seu date te desmarcou porque "a Garrafa Térmica está fechada este mês". A garrafa nunca te fez nada.',
    'O crush disse que vocês são incompatíveis porque seus signos "brigam no mapa". O mapa ganhou.'
  ]); }
});

B.ev({
  id: 'a_ex_oi_sumida', min: 18, max: 50, p: 0.05,
  setup: () => { const ex = B.pick(B.npcs('ex')); return ex ? { ex } : null; },
  icon: '👻', title: (G, c) => B.gp(c.ex, 'Mensagem do ex', 'Mensagem da ex'),
  text: (G, c) => `${B.first(c.ex)}, ${B.gp(c.ex, 'seu', 'sua')} ex, mandou às 2h da manhã: "oi ${B.g('sumido', 'sumida')}". Anos de silêncio e vem com essa.`,
  choices: [
    { t: 'Responder "oi"', fx: (G, c) => { const p = B.partner(); if (p) { if (B.chance(0.5)) { B.bond(p, -15); return { t: `${Quem(p)} viu a notificação. A DR durou mais que o seu namoro com ${B.first(c.ex)}.`, c: 'bad' }; } B.stat('karma', -2); return 'Vocês trocaram três mensagens nostálgicas. Ninguém descobriu. Sua consciência descobriu.'; } if (B.chance(0.35)) { c.ex.rel = 'namorado'; B.bond(c.ex, 25); B.stat('hap', 6); return 'Uma coisa levou à outra e vocês voltaram. Todos os seus amigos suspiraram: "de novo, não".'; } B.stat('hap', -4); return `O "oi" virou "lembra quando a gente..." e terminou com ${ele(c.ex)} pedindo sua senha do Bobflix.`; } },
    { t: 'Deixar no visto', fx: () => { B.stat('hap', 5); return 'Visualizou às 2h01 e não respondeu. O poder que você sentiu deveria ser ilegal.'; } },
    { t: 'Bloquear sem dó', fx: (G, c) => { B.stat('hap', 3); B.bond(c.ex, -20); return 'Bloqueou e foi dormir em paz. Crescimento pessoal desbloqueado.'; } },
    { t: 'Mostrar pro seu par e rir junto', cond: () => !!B.partner(), fx: (G, c) => { B.bond(B.partner(), 6); B.stat('hap', 4); return { t: `Vocês riram ${B.gpar(B.partner(), 'juntos', 'juntas')} do "oi ${B.g('sumido', 'sumida')}". Nada une mais um casal do que ${B.gp(c.ex, 'um ex inconveniente', 'uma ex inconveniente')}.`, c: 'good' }; } }
  ]
});

B.ev({
  id: 'a_crush_trabalho', min: 20, max: 45, p: 0.05,
  cond: G => B.temFirma(G) && !B.partner(), // setor ao lado, RH e chat da empresa: quem trabalha por conta não tem
  icon: '☕', title: 'Crush do trabalho',
  text: 'Tem alguém novo no setor ao lado que ri das suas piadas no cafezinho. Seu coração faz reunião de alinhamento toda vez que essa pessoa passa.',
  choices: [
    { t: 'Chamar pra tomar um café', fx: () => { if (B.chance(B.tarda(B.trait('romantico') || B.trait('carismatico') ? 0.55 : 0.4))) { const n = novoAmor(); B.setFlag('a_romance_firma'); B.stat('hap', 10); return { t: `O café virou almoço, o almoço virou jantar. ${B.first(n)} agora é ${B.gp(n, 'seu namorado', 'sua namorada')}. O RH finge que não sabe.`, c: 'good' }; } B.stat('hap', -3); return '"Claro! Vou chamar o pessoal todo!" E assim nasceu o café mais coletivo e menos romântico da história.'; } },
    { t: 'Mandar um emoji ambíguo no chat da firma', fx: () => { if (B.chance(B.tarda(0.3))) { const n = novoAmor(); B.setFlag('a_romance_firma'); B.stat('hap', 8); return { t: `Você mandou 🌹. Recebeu 🌹 de volta. Você e ${B.first(n)} são o primeiro casal formado via Bobo Teams.`, c: 'good' }; } B.stat('hap', -6); perf(-2); return { t: 'Você mandou 🌹 sem querer no canal geral da empresa. 340 pessoas viram. O diretor reagiu com 👀.', c: 'bad' }; } },
    { t: 'Guardar pra si e sofrer em silêncio', fx: () => { B.stat('hap', -2); B.skill('escrita', 2); return 'Você escreveu um poema no bloco de notas do celular e nunca mostrou. Talvez seja melhor assim. Talvez não.'; } }
  ]
});

B.ev({
  id: 'a_ciumes', min: 18, max: 60, p: 0.05, once: false,
  setup: comPar,
  icon: '😤', title: 'Crise de ciúmes',
  text: (G, c) => `${Quem(c.p)} ficou com ciúmes porque você curtiu a foto de ${B.pick(['um cachorro de alguém da academia', 'uma receita postada por um ex-colega de escola', 'uma pessoa que você nem conhece, às 3h da manhã'])}.`,
  choices: [
    { t: 'Conversar com calma', fx: (G, c) => { B.bond(c.p, 5); B.stat('hap', 2); return 'Vocês conversaram, riram e combinaram que curtida em foto de cachorro não conta. Maturidade nível sênior.'; } },
    { t: 'Entregar o celular desbloqueado', fx: (G, c) => { if (B.chance(0.7)) { B.bond(c.p, 8); return `Transparência total. ${B.first(c.p)} ficou sem graça... e depois viu que você pesquisou "brigadeiro de micro-ondas" 40 vezes.`; } B.bond(c.p, -6); return { t: 'No meio da inspeção apareceu um contato salvo como "Moço do Gás 🔥". Era mesmo o moço do gás. Ninguém acreditou.', c: 'bad' }; } },
    { t: 'Devolver o ciúme', fx: (G, c) => { B.bond(c.p, -8); B.stat('hap', -3); return { t: 'Você lembrou daquele comentário de três anos atrás. Começou uma guerra fria que ainda tem trincheiras na sala.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_pedido_surpresa', min: 20, max: 50, p: 0.06,
  setup: () => { const p = B.partner(); return p && p.rel === 'namorado' ? { p, lugar: B.pick(['no estádio, ao vivo no telão, no intervalo do clássico', 'num rodízio de pizza, com os garçons cantando', 'em cima do palco de um show de pagode']) } : null; },
  icon: '💍', title: 'Pedido em público',
  text: (G, c) => `De repente, ${c.lugar}, ${quem(c.p)} se ajoelhou com um anel. Todos os olhos se viraram pra você.`,
  choices: [
    { t: 'SIM!', fx: (G, c) => { c.p.rel = 'noivo'; B.bond(c.p, 15); B.stat('hap', 15); B.setFlag('a_pedido_publico', G.year); B.memory(`${B.first(c.p)} te pediu em casamento em público`, '💍'); return { t: 'Você disse sim e todo mundo explodiu em aplausos. O vídeo virou o meme fofo da semana. Noivado oficial!', c: 'good' }; } },
    { t: 'Preciso pensar...', fx: (G, c) => { B.bond(c.p, -20); B.stat('hap', -5); return { t: `Silêncio. Alguém tossiu lá no fundo. ${B.first(c.p)} levantou e fingiu que estava amarrando o sapato.`, c: 'bad' }; } },
    { t: 'Não.', fx: (G, c) => { terminar(c.p); B.stat('hap', -8); B.followers(B.rand(500, 5000)); return { t: 'Você disse não na frente de todo mundo. O vídeo passou de 4 milhões de visualizações. A relação acabou ali mesmo.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_familia_cobra', min: 24, max: 40, p: 0.06,
  cond: G => !B.partner(),
  icon: '🍗', title: 'E os namoradinhos?',
  text: () => `Almoço de domingo. A tia, com a boca cheia de maionese: "E os namoradinhos? Vai ficar pra ${B.g('titio', 'titia')}?" Todo mundo para de mastigar.`,
  choices: [
    { t: 'Inventar um namoro à distância', fx: () => { if (B.chance(0.5)) { B.stat('hap', 3); B.setFlag('a_par_imaginario'); return 'Você inventou alguém que mora no Canadá. Agora a família pergunta "e o Canadá?" em todo almoço.'; } B.stat('hap', -6); return { t: 'A tia pediu foto. Você mostrou a de um ator de novela. Ela reconheceu na hora.', c: 'bad' }; } },
    { t: 'Responder: "E o seu casamento, tia, tá bom?"', fx: () => { B.stat('karma', -2); B.stat('hap', 5); return 'Silêncio absoluto. O tio sorriu discretamente. Você venceu a batalha e perdeu a sobremesa.'; } },
    { t: 'Puxar o assunto política pra desviar', fx: () => { if (B.chance(0.5)) { B.stat('hap', 2); return 'Funcionou: em 30 segundos ninguém lembrava mais da sua vida amorosa e todo mundo estava gritando. Missão cumprida.'; } B.stat('hap', -5); B.setFlag('a_familia_rachada'); return { t: 'Funcionou bem demais. A família rachou em dois grupos de zap. O Natal está ameaçado.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_padrinho', min: 22, max: 45, p: 0.05,
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '🤵', title: 'Convite de casamento',
  text: (G, c) => `${Quem(c.f)} vai casar e te chamou pra ser ${B.g('padrinho', 'madrinha')}! Isso inclui roupa nova, presente caro e... um discurso.`,
  choices: [
    { t: 'Aceitar e fazer um discurso épico', cond: () => B.cash() >= P(1200), fx: (G, c) => { B.money(-P(1200)); const p = B.trait('carismatico') ? 0.7 : B.trait('timido') ? 0.25 : 0.45; if (B.chance(p)) { B.bond(c.f, 15); B.stat('hap', 8); return { t: 'Seu discurso fez os noivos chorarem, a família chorar e o DJ pausar a música. Lenda de casamento.', c: 'good' }; } B.bond(c.f, 5); B.stat('hap', -5); return { t: 'Você esqueceu o discurso e improvisou contando a história da viagem pra Porto Seguro. Era segredo. Não é mais.', c: 'bad' }; } },
    { t: 'Aceitar, mas discurso de 15 segundos', cond: () => B.cash() >= P(1200), fx: (G, c) => { B.money(-P(1200)); B.bond(c.f, 8); return '"Felicidades, e que o bolo esteja bom." Curto, honesto, aplaudido de pé.'; } },
    { t: 'Recusar com uma desculpa', fx: (G, c) => { B.bond(c.f, -20); B.stat('hap', -2); return { t: `Você disse que tinha "um compromisso inadiável". ${B.first(c.f)} viu seu story na praia naquele dia.`, c: 'bad' }; } },
    { t: 'Aceitar com roupa emprestada', cond: () => B.cash() < P(1200), fx: (G, c) => { B.bond(c.f, 7); B.stat('hap', 4); return 'A roupa era dois números maior e ficou presa com alfinete. De presente, você deu um vale-louça-lavada, válido por um ano. Já foi usado quatro vezes.'; } }
  ]
});

B.ev({
  id: 'a_buque', min: 20, max: 45, p: 0.03,
  icon: '💐', title: 'O buquê',
  fx: () => { B.stat('hap', 2); return B.pick([
    `No casamento da prima, o buquê voou direto na sua cara. Tecnicamente você pegou. A família já está escolhendo seu ${B.g('terno', 'vestido')}.`,
    'Você fugiu do buquê com tanta agilidade que derrubou a mesa do bem-casado. Ninguém esquece.',
    'Você pegou o buquê sem querer e três tias começaram a rezar por você em voz alta.'
  ]); }
});

B.ev({
  id: 'a_sogra_almoco', min: 30, max: 75, p: 0.05,
  // precisa de sogra viva (cônjuge) ou, no namoro, de um par jovem o bastante pra ter mãe por perto
  setup: () => { const p = B.partner(); if (!p) return null; return B.npcs('sogro').some(s => s.g === 'f') || (p.rel !== 'conjuge' && p.age <= 55) ? { p } : null; },
  icon: '🍝', title: 'A lasanha da sogra',
  text: (G, c) => `Almoço de domingo na casa da mãe de ${B.first(c.p)}. Ela fez a famosa lasanha da família, que tem gosto de papelão com orégano.`,
  choices: [
    { t: 'Elogiar e repetir o prato', fx: (G, c) => { B.bond(c.p, 8); B.stat('karma', -1); B.setFlag('a_sogra_fa'); return 'Você repetiu duas vezes. A sogra agora te ama e manda marmita de lasanha toda semana. Pra sempre.'; } },
    { t: 'Ajudar a lavar a louça', fx: (G, c) => { B.bond(c.p, 5); B.stat('karma', 2); return { t: 'Lavou tudo, até as panelas do enxoval. A sogra contou pra vizinhança inteira que você é "de família".', c: 'good' }; } },
    { t: () => `Ser sincer${B.o()} sobre a lasanha`, fx: (G, c) => { if (B.chance(0.2)) { B.stat('hap', 5); B.bond(c.p, 3); return 'A sogra riu, confessou que também odeia lasanha e pediu pizza. Nasceu uma aliança.'; } B.bond(c.p, -12); B.stat('hap', -4); return { t: 'Climão. Ela não falou com você até o Natal, quando te deu uma meia de presente. Só o pé esquerdo.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_mensagens_suspeitas', min: 30, max: 75, p: 0.04,
  setup: comPar,
  icon: '🤫', title: 'Mensagem suspeita',
  text: (G, c) => `O celular ${B.gp(c.p, 'do', 'da')} ${quem(c.p)} vibrou na mesa: "Amanhã às 19h, não esquece. Ninguém pode saber 🤫". O contato está salvo como "Dentista".`,
  choices: [
    { t: 'Confrontar na hora', sub: 'e se não for o dentista?', fx: (G, c) => { const trai = traiu(c.p); if (!trai) { B.bond(c.p, -3); B.stat('hap', 2); return 'Era sua festa surpresa de aniversário. Você estragou a surpresa e ainda teve que fingir surpresa no dia.'; } const extra = terminar(c.p); B.stat('hap', -15); B.setFlag('a_traido', G.year); B.memory('Descobriu uma traição', '💔'); return { t: 'Não era dentista. Era traição, com tratamento de canal e tudo. Fim do relacionamento.' + extra, c: 'bad' }; } },
    { t: 'Investigar em segredo', sub: 'o que você achar, achou', fx: (G, c) => { const trai = traiu(c.p); if (!trai) { B.stat('hap', 6); B.bond(c.p, 4); return `Você seguiu ${ele(c.p)} até um salão de festas... e descobriu sua própria festa surpresa. Foi a melhor atuação da sua vida.`; } const extra = terminar(c.p); B.stat('hap', -12); B.setFlag('a_traido', G.year); B.memory('Descobriu uma traição', '💔'); return { t: 'A investigação revelou tudo. Você montou um dossiê digno de novela das nove e terminou com estilo.' + extra, c: 'bad' }; } },
    { t: 'Fingir que não viu', fx: (G, c) => { if (B.chance(0.7)) { B.stat('hap', 8); B.bond(c.p, 5); return { t: 'No dia seguinte, festa surpresa! Ainda bem que você ficou quiet' + B.o() + '.', c: 'good' }; } B.stat('hap', -5); return 'A dúvida virou um bichinho morando na sua cabeça, sem pagar aluguel.'; } }
  ]
});

B.ev({
  id: 'a_tentacao', min: 30, max: 60, p: 0.04,
  cond: G => B.temFirma(G) && !(G.me.age - G.evDone.kx_tentacao < 10),
  setup: () => { const p = B.partner(); return p ? { p, cg: gAmor() } : null; },
  icon: '🔥', title: 'Tentação no trabalho',
  text: (G, c) => `${c.cg === 'f' ? 'Uma colega nova' : 'Um colega novo'} começou a te mandar mensagens com muitos emojis de fogo. Detalhe: você está com ${quem(c.p)}.`,
  choices: [
    { t: 'Cortar na hora', fx: (G, c) => { B.stat('karma', 4); B.bond(c.p, 3); return `Você respondeu "sou comprometid${B.o()} 😊💍". Clareza é tudo.`; } },
    { t: 'Flertar só um pouquinho', fx: (G, c) => { B.stat('karma', -3); if (B.chance(0.3)) { B.bond(c.p, -15); return { t: `${B.first(c.p)} viu as mensagens. "Só um pouquinho" não convenceu ninguém.`, c: 'bad' }; } B.stat('hap', 3); return 'Um flerte inofensivo que deixou seu ego bronzeado e sua consciência meio suja.'; } },
    { t: 'Ter um caso', sub: 'péssima ideia', fx: (G, c) => { B.stat('karma', -15); B.newNpc({ rel: 'amante', g: c.cg, age: Math.max(18, B.age() + B.rand(-6, 6)), bond: 60 }); B.setFlag('a_caso', G.year); if (B.chance(0.45)) { const extra = terminar(c.p); B.stat('hap', -12); return { t: 'Descobriram. O caso virou a fofoca oficial da firma e o relacionamento acabou num jantar memorável pelos motivos errados.' + extra, c: 'bad' }; } B.stat('hap', 3); return 'Você está vivendo uma novela. Por enquanto, sem audiência.'; } }
  ]
});

B.ev({
  id: 'a_viagem_casal', min: 30, max: 75, p: 0.05,
  setup: comPar,
  icon: '🏝️', title: 'Viagem a dois',
  text: (G, c) => `O aniversário de relacionamento com ${B.first(c.p)} está chegando. Que tal uma viagem a dois?`,
  choices: [
    { t: () => `Resort all-inclusive (${R$(P(8000))})`, cond: () => B.cash() >= P(8000), fx: (G, c) => { B.money(-P(8000)); B.bond(c.p, 12); B.stat('hap', B.trait('aventureiro') ? 16 : 10); return { t: 'Pulseirinha no braço, caipirinha na mão e zero louça por 7 dias. O relacionamento renovou a garantia.', c: 'good' }; } },
    { t: 'Camping raiz', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.p, 10); B.stat('hap', 6); return 'Fogueira, estrelas e um violão desafinado. Romance de comercial de margarina.'; } B.bond(c.p, -4); B.stat('hea', -3); return { t: 'Choveu quatro dias seguidos e um sapo se mudou pra sua bota. Vocês voltaram brigando sobre quem esqueceu a lona.', c: 'bad' }; } },
    { t: 'Ficar em casa com pizza e Bobflix', fx: (G, c) => { B.bond(c.p, 4); B.stat('hap', 4); B.money(-P(120)); return 'Vocês maratonaram uma série inteira e pediram pizza três vezes. Barato, quentinho, perfeito.'; } }
  ]
});

B.ev({
  id: 'a_aniversario_esquecido', min: 30, max: 85, p: 0.04,
  setup: comPar,
  icon: '📅', dx: 'O aniversário esquecido', title: 'Data esquecida',
  text: (G, c) => `Hoje é aniversário de ${c.p.rel === 'conjuge' ? 'casamento' : 'namoro'}. Você só lembrou porque ${quem(c.p)} apareceu com um presente embrulhado.`,
  choices: [
    { t: 'Fingir que preparou uma surpresa', fx: (G, c) => { if (B.chance(B.trait('malandro') ? 0.7 : 0.4)) { B.bond(c.p, 6); return { t: 'Você improvisou um jantar com o que tinha na geladeira e chamou de "menu degustação". Colou!', c: 'good' }; } B.bond(c.p, -10); return { t: 'A "surpresa" foi um pacote de biscoito recheado com laço de fita do posto de gasolina.', c: 'bad' }; } },
    { t: 'Admitir que esqueceu', fx: (G, c) => { B.bond(c.p, -4); B.stat('karma', 2); return 'Honestidade dói, mas cura. Você compensou com café da manhã na cama por uma semana inteira.'; } },
    { t: 'Culpar o calendário do celular', fx: (G, c) => { B.bond(c.p, -7); return 'Você passou 20 minutos explicando um "bug de fuso horário". Não convenceu ninguém. Nem o celular.'; } }
  ]
});

B.ev({
  id: 'a_dr_casal', min: 30, max: 85, p: 0.04, once: false,
  setup: () => { const p = B.partner(); return p ? { p, tema: B.pick(['quem deixou a toalha molhada na cama', 'o jeito certo de pendurar o papel higiênico', 'se pode ou não pôr uva-passa no arroz de Natal', 'quem comeu o último pedaço de pudim']) } : null; },
  icon: '🗯️', title: 'Discussão de casal',
  text: (G, c) => `Começou uma discussão daquelas com ${B.first(c.p)} sobre ${c.tema}.`,
  choices: [
    { t: 'Ceder pela paz', fx: (G, c) => { B.bond(c.p, 3); B.stat('hap', -2); return 'Você cedeu. Ganhou paz, perdeu a discussão e vai ouvir "eu avisei" pelo resto do mês.'; } },
    { t: 'Defender sua posição até o fim', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.p, -2); B.stat('hap', 3); return `Você venceu com argumentos e um gráfico de pizza. Ninguém ficou feliz, mas você estava cert${B.o()}.`; } B.bond(c.p, -8); return { t: 'A discussão virou três dias de silêncio, com recados deixados em bilhetinhos na geladeira.', c: 'bad' }; } },
    { t: 'Resolver no par ou ímpar', fx: (G, c) => { B.bond(c.p, 4); B.stat('hap', 3); return B.chance(0.5) ? 'Vocês riram tanto que esqueceram o motivo da briga. Relacionamento saudável é isso.' : 'Você perdeu no par ou ímpar e aceitou a derrota com honra. Regra é regra.'; } }
  ]
});

B.ev({
  id: 'a_ex_casamento', min: 30, max: 60, p: 0.04,
  setup: () => { const ex = B.pick(B.npcs('ex')); return ex ? { ex } : null; },
  icon: '💌', dx: (G, c) => B.gp(c.ex, 'O casamento do ex', 'O casamento da ex'), title: (G, c) => B.gp(c.ex, 'Convite do ex', 'Convite da ex'),
  text: (G, c) => `Chegou um convite dourado: ${B.first(c.ex)}, ${B.gp(c.ex, 'seu', 'sua')} ex, vai se casar. E te convidou. Por quê? Ninguém sabe.`,
  choices: [
    { t: 'Ir arrasando no visual', cond: () => B.cash() >= P(600), fx: () => { B.money(-P(600)); B.stat('look', 2); if (B.chance(0.5)) { B.stat('hap', 8); return { t: 'Você chegou deslumbrante e dançou a noite toda. O casamento foi deles; a noite foi sua.', c: 'good' }; } B.stat('hap', -5); return { t: 'Te colocaram na mesa das crianças, ao lado do primo que come massinha.', c: 'bad' }; } },
    { t: 'Mandar o presente mais barato da lista', fx: () => { B.money(-P(29)); B.stat('karma', -1); B.stat('hap', 3); return `Você mandou um ralador de queijo de ${R$(P(29))}. Pequeno, afiado e simbólico.`; } },
    { t: 'Não ir e não responder', fx: () => { B.stat('hap', 2); return 'O convite virou apoio de copo. Combinou perfeitamente com a mesa.'; } }
  ]
});

B.ev({
  id: 'a_bodas', min: 50, max: 95, p: 0.06,
  // bodas só depois de uns bons anos de casamento
  setup: () => { const p = B.spouse(); if (!p) return null; const anos = p.married != null ? B.age() - p.married : p.together; return anos == null || anos >= 10 ? { p } : null; },
  icon: '💒', title: 'Bodas',
  text: (G, c) => B.pick([`Você e ${B.first(c.p)} estão ${B.g('juntos', B.gp(c.p, 'juntos', 'juntas'))} há tanto tempo que a família quer comemorar as bodas.`, `Alguém da família criou um grupo chamado “Bodas”, com você e ${B.first(c.p)} dentro. Já tem lista de convidados. Só falta vocês quererem.`]),
  choices: [
    { t: () => `Festa com renovação de votos (${R$(P(15000))})`, cond: () => B.cash() >= P(15000), fx: (G, c) => { B.money(-P(15000)); B.bond(c.p, 15); B.stat('hap', 12); B.memory(`Renovou os votos com ${B.first(c.p)}`, '💒'); return { t: B.pick([`Teve DJ, bolo de três andares e um tio chorando no microfone. ${B.first(c.p)} disse "sim" de novo, sem hesitar.`, `Tocaram a valsa duas vezes, porque na primeira ${B.first(c.p)} pisou no seu pé. O "sim" saiu junto, sem ninguém combinar.`]), c: 'good' }; } },
    { t: () => `Voltar ao lugar da lua de mel (${R$(P(6000))})`, cond: () => B.cash() >= P(6000), fx: (G, c) => { B.money(-P(6000)); B.bond(c.p, 12); B.stat('hap', 10); return { t: B.pick(['O hotel da lua de mel virou um prédio comercial, mas vocês riram do mesmo jeito de antes.', 'O quarto era o mesmo. O colchão também. Vocês dormiram mal e voltaram felizes.']), c: 'good' }; } },
    { t: 'Jantar simples em casa', fx: (G, c) => { B.bond(c.p, 7); B.stat('hap', 5); return B.pick(['Macarrão, vinho barato e as mesmas piadas de sempre. Exatamente como tinha que ser.', 'Arroz, ovo e a toalha boa, aquela que ninguém pode usar. Caiu molho. Ninguém levantou para limpar.']); } }
  ]
});

// ======================================================================
// FILHOS
// ======================================================================

B.ev({
  id: 'a_birra_mercado', min: 20, max: 60, p: 0.07,
  setup: () => { const k = filhoEntre(2, 6); return k ? { k } : null; },
  icon: '😭', title: 'Birra no mercado',
  text: (G, c) => `No meio do mercado, ${quem(c.k)} se jogou no chão gritando porque queria um ovo de Páscoa gigante. Em agosto.`,
  choices: [
    { t: 'Ceder e comprar o doce', fx: (G, c) => { B.money(-P(60)); B.bond(c.k, 3); B.setFlag('a_cedeu_birra'); return `${B.first(c.k)} parou de chorar na hora. Você aprendeu uma lição. ${B.first(c.k)} também: birra funciona.`; } },
    { t: 'Ignorar com dignidade', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 4); return { t: 'Você seguiu calmamente pro corredor de produtos de limpeza. A birra perdeu a plateia e acabou.', c: 'good' }; } B.stat('hap', -5); return { t: `Uma senhora disse "na minha época era chinelo". Outra disse "${B.gp(c.k, 'coitadinho', 'coitadinha')}". Você saiu sem o arroz.`, c: 'bad' }; } },
    { t: 'Deitar no chão e fazer birra junto', fx: (G, c) => { B.stat('hap', 6); B.followers(B.rand(100, 3000)); return `${B.first(c.k)} parou, chocad${B.gp(c.k, 'o', 'a')}, e mandou você levantar. Um funcionário filmou. Você virou ${B.g('o pai', 'a mãe')} meme do mês.`; } }
  ]
});

B.ev({
  id: 'a_primeiro_dia_aula', min: 20, max: 60, p: 0.1,
  setup: () => { const k = filhoEntre(4, 5); return k ? { k } : null; },
  icon: '🎒', title: 'Primeiro dia de aula',
  text: (G, c) => `Primeiro dia de aula de ${B.first(c.k)}! Mochila nova, lancheira de dinossauro e uma ansiedade que não cabe no portão da escola.`,
  choices: [
    { t: 'Chorar no portão', fx: (G, c) => { B.stat('hap', 2); B.bond(c.k, 3); return `Você chorou mais que todas as crianças juntas. ${B.first(c.k)} entrou sem nem olhar pra trás.`; } },
    { t: 'Ir embora firme', fx: (G, c) => { if (B.chance(0.6)) return `${B.first(c.k)} chorou cinco minutos e depois virou ${B.gp(c.k, 'dono', 'dona')} do parquinho.`; B.stat('hap', -3); return { t: `Te ligaram às 9h: ${B.first(c.k)} mordeu um coleguinha. Primeiro dia, primeira advertência.`, c: 'bad' }; } },
    { t: 'Passar a manhã espiando pela janela', fx: (G, c) => { B.stat('hap', 4); B.bond(c.k, 2); B.setFlag('a_pai_coruja'); return 'A diretora te ofereceu um café e um crachá de "visitante frequente".'; } }
  ]
});

B.ev({
  id: 'a_pergunta_constrangedora', min: 30, max: 55, p: 0.05, once: false,
  setup: () => { const k = filhoEntre(3, 8); return k ? { k } : null; },
  icon: '🙊', title: 'Pergunta em voz alta',
  fx: (G, c) => { B.stat('hap', 2); return B.pick([
    `No ônibus lotado, ${B.first(c.k)} perguntou bem alto por que o moço do banco da frente não tem cabelo. O moço respondeu: "Gastei tudo, ${B.gp(c.k, 'querido', 'querida')}".`,
    `${B.first(c.k)} contou pra professora que você "fala palavrão com o computador". A professora riu. Você não.`,
    `Na fila do banco, ${B.first(c.k)} anunciou pra todo mundo quanto você tem na conta. Foi humilhante em vários níveis.`
  ]); }
});

B.ev({
  id: 'a_feira_ciencias', min: 30, max: 60, p: 0.06,
  setup: () => { const k = filhoEntre(7, 13); return k ? { k } : null; },
  icon: '🌋', title: 'Feira de ciências',
  text: (G, c) => `${B.first(c.k)} tem feira de ciências amanhã e acabou de lembrar. São 22h. O tema: "vulcão".`,
  choices: [
    { t: 'Virar a noite fazendo o vulcão', fx: (G, c) => { B.stat('hea', -3); B.bond(c.k, 6); if (B.chance(0.5)) { B.stat('hap', 6); return { t: `Seu vulcão de papel machê ficou em 1º lugar. ${B.first(c.k)} ganhou medalha. Você ganhou olheiras.`, c: 'good' }; } return 'O vulcão entrou em erupção antes da hora e pintou a cozinha de vermelho. Vocês vão rir disso um dia.'; } },
    { t: 'Deixar a criança fazer sozinha', fx: (G, c) => { B.bond(c.k, -2); c.k.int = B.clamp((c.k.int || 50) + 3); return 'O vulcão parecia uma batata triste, mas era 100% autoral. A professora deu nota "esforço".'; } },
    { t: () => `Comprar um vulcão pronto (${R$(P(120))})`, cond: () => B.cash() >= P(120), fx: () => { B.money(-P(120)); B.stat('karma', -1); return 'O vulcão comprado era perfeito... e ainda estava com a etiqueta de preço. A professora percebeu.'; } }
  ]
});

B.ev({
  id: 'a_reuniao_pais', min: 30, max: 65, p: 0.05, once: false,
  setup: () => { const k = filhoEntre(6, 14); return k ? { k } : null; },
  icon: '🏫', title: 'Reunião de pais',
  text: (G, c) => `Reunião de pais na escola de ${B.first(c.k)}. A professora pediu "uma palavrinha em particular".`,
  choices: [
    { t: 'Ir pessoalmente', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 3); return `A palavrinha: ${B.first(c.k)} é ótim${B.gp(c.k, 'o', 'a')} alun${B.gp(c.k, 'o', 'a')}, mas vende figurinha no recreio com margem de lucro de 300%.`; } B.stat('hap', -4); B.bond(c.k, -2); return { t: 'A palavrinha durou 40 minutos e envolvia uma cola, um sapo e um extintor.', c: 'bad' }; } },
    { t: 'Mandar seu par no seu lugar', cond: () => !!B.partner(), fx: (G, c) => { B.bond(B.partner(), -3); return `Seu par foi e voltou dizendo "precisamos conversar sobre ${B.gp(c.k, 'o SEU filho', 'a SUA filha')}". Pelo jeito, agora a criança é só sua.`; } },
    { t: 'Esquecer da reunião', fx: (G, c) => { B.bond(c.k, -3); B.stat('karma', -2); return { t: `A escola mandou bilhete no caderno: "${B.g('Senhor responsável', 'Senhora responsável')}, estamos aguardando." Em letra vermelha.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_adolescente_rebelde', min: 30, max: 70, p: 0.07,
  setup: () => { const k = filhoEntre(13, 17); return k ? { k, o: B.pick(['o cabelo pintado de verde-limão', 'um piercing no nariz', `o anúncio de que vai largar a escola pra ser ${B.gp(k, 'cantor', 'cantora')} de trap`, 'uma jaqueta de couro e a frase "vocês não me entendem"']) } : null; },
  icon: '🤘', dx: 'Adolescente em casa', title: 'Adolescência',
  text: (G, c) => `${B.first(c.k)} chegou em casa com ${c.o}.`,
  choices: [
    { t: 'Proibir tudo', fx: (G, c) => { B.bond(c.k, -10); return { t: `Você proibiu. ${B.first(c.k)} bateu a porta tão forte que o reboco caiu. Bem-vind${B.o()} à adolescência.`, c: 'bad' }; } },
    { t: 'Apoiar com entusiasmo exagerado', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.k, 6); return { t: 'Você apoiou tanto, tirou foto e postou com legenda orgulhosa que a rebeldia perdeu a graça. Estratégia genial.', c: 'good' }; } B.bond(c.k, -3); return `${B.first(c.k)} quase morreu de vergonha. Ser apoiad${B.gp(c.k, 'o', 'a')} pelos pais é a pior coisa que pode acontecer a um adolescente.`; } },
    { t: 'Negociar: pode, se passar de ano', fx: (G, c) => { B.bond(c.k, 3); if (B.chance(0.6)) { c.k.int = B.clamp((c.k.int || 50) + 4); return { t: 'Acordo fechado. As notas subiram e o visual ficou. Diplomacia familiar nível ONU.', c: 'good' }; } return 'O acordo quebrou na primeira prova. Mas o visual continua firme e forte.'; } }
  ]
});

B.ev({
  id: 'a_filho_pede_dinheiro', min: 38, max: 90, p: 0.05, once: false,
  cond: G => pedidoLivre(G),
  setup: G => { const ks = B.kids().filter(k => k.age >= 18 && k.age <= 70 && !deve(k)); if (!ks.length || !pedidoLivre(G)) return null; G.flags.fil_pede_y = G.year; return { k: B.pick(ks), v: P(B.rand(2, 8) * 1000) }; },
  icon: '🤲', title: (G, c) => B.gp(c.k, 'Filho pedindo dinheiro', 'Filha pedindo dinheiro'),
  text: (G, c) => `${B.first(c.k)} ligou com aquela voz doce: "${B.g('Paizinho', 'Mãezinha')}, tudo bem? Então... preciso de ${R$(c.v)} pra um negócio que dessa vez vai dar certo."`,
  choices: [
    { t: 'Dar o dinheiro', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(c.k, 8); if (B.chance(0.3)) { B.money(c.v * 2); return { t: `O negócio deu certo! ${B.first(c.k)} te devolveu o dobro e um abraço.`, c: 'good' }; } return 'O negócio era uma franquia de picolé de chuchu. Não deu certo dessa vez também.'; } },
    { t: 'Emprestar com contrato assinado', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(c.k, -2); if (B.chance(0.6)) { B.money(c.v); return `Com contrato e firma reconhecida, ${ele(c.k)} pagou certinho. Em 36 vezes, mas pagou.`; } return { t: 'O contrato está guardado na gaveta. O dinheiro, não.', c: 'bad' }; } },
    { t: 'Negar com carinho', fx: (G, c) => { B.bond(c.k, -6); return `Você disse não. ${B.first(c.k)} respondeu "tudo bem" num tom que significava "vou contar isso na terapia".`; } }
  ]
});

B.ev({
  id: 'a_filho_volta', min: 42, max: 85, p: 0.04,
  cond: () => !K2(), // o kids2 já tem o filho bumerangue (kd_bumerangue), que sabe se ele saiu de casa
  setup: () => { const k = filhoEntre(22, 50); return k ? { k } : null; },
  icon: '🧳', dx: 'Filho de volta em casa', title: 'O retorno',
  text: (G, c) => `${B.first(c.k)} apareceu com três malas e um videogame: "É só por uns meses, até eu me organizar." Você já viu esse filme.`,
  choices: [
    { t: 'Receber de braços abertos', fx: (G, c) => { B.bond(c.k, 8); B.money(-P(4000)); B.setFlag('a_filho_bumerangue'); return 'O quarto de infância ainda tinha os pôsteres. Os "uns meses" já viraram dois anos.'; } },
    { t: 'Aceitar, com regras na geladeira', fx: (G, c) => { B.bond(c.k, 3); B.stat('hap', 3); return { t: 'Escala de louça, conta de internet dividida e senha do Wi-Fi como recompensa. Funcionou.', c: 'good' }; } },
    { t: 'Dizer que o quarto virou academia', fx: (G, c) => { B.bond(c.k, -8); B.stat('hap', 4); return 'A "academia" é uma esteira usada como cabide. Mas o argumento foi firme.'; } }
  ]
});

B.ev({
  id: 'a_presente_caneca', min: 30, max: 80, p: 0.04,
  setup: () => { const k = filhoEntre(4, 14); return k ? { k } : null; },
  icon: '☕', title: 'Presente feito à mão',
  fx: (G, c) => { B.stat('hap', 5); B.bond(c.k, 3); return { t: `${B.first(c.k)} te deu uma caneca pintada à mão com "${B.g('Melhor pai', 'Melhor mãe')} do mundo". Ela vaza. Você vai usar pra sempre.`, c: 'good' }; }
});

B.ev({
  id: 'a_filho_formatura', min: 40, max: 85, p: 0.08,
  cond: () => !K2(), // o kids2 já narra a formatura de quem fez faculdade (kd_formatura): sem segunda formatura nem formatura de quem não estudou
  setup: () => { const k = filhoEntre(21, 30); return k ? { k, v: P(5000) } : null; },
  icon: '🎓', title: 'Formatura',
  text: (G, c) => `${B.first(c.k)} vai se formar! A comissão de formatura mandou o boleto da festa: ${R$(c.v)}.`,
  choices: [
    { t: 'Pagar a festa completa', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(c.k, 10); B.stat('hap', 10); B.memory(`Formatura de ${B.first(c.k)}`, '🎓'); return { t: 'Você dançou valsa, chorou no discurso e comeu 37 bem-casados. Valeu cada centavo.', c: 'good' }; } },
    { t: 'Só a colação de grau', fx: (G, c) => { B.bond(c.k, 3); B.stat('hap', 5); return `Você gritou "ESS${B.gp(c.k, 'E', 'A')} É ${B.gp(c.k, 'MEU FILHO', 'MINHA FILHA')}!" tão alto que o reitor perdeu a fala.`; } },
    { t: 'Churrasco no quintal', fx: (G, c) => { B.money(-P(600)); B.bond(c.k, 6); B.stat('hap', 6); return 'Churrasco, pagode e o diploma pendurado no varal pra todo mundo ver. Festa raiz.'; } }
  ]
});

B.ev({
  id: 'a_neto_nasce', min: 40, max: 95, p: 0.06, once: false,
  cond: G => B.npcs('neto').length < 6,
  // neto só de filho casado ou em união estável (20 a 45 anos); com o kids2, o primeiro neto de cada filho é o popup "Você virou vovó" (kd_neto)
  setup: () => { const K = K2(); const ks = B.kids().filter(k => k.age >= 20 && k.age <= 45 && (K ? K.parentOk(k) && K.netosOf(k).length > 0 && !K.netosOf(k).some(n => n.age === 0) : !!k.married)); return ks.length ? { k: B.pick(ks), ja: B.npcs('neto').length > 0 } : null; },
  icon: '👶', title: 'Neto a caminho',
  fx: (G, c) => {
    const g = B.pick(['m', 'f']), sp = K2() && K2().spouseOf(c.k);
    const n = B.newNpc({ rel: 'neto', age: 0, g, first: B.freshName(g, G.country), last: c.k.last, av: B.mixAv(c.k.av, sp ? sp.av : null), bond: 70 });
    n.parentId = c.k.id; if (K2()) K2().tagNeto(n, c.k);
    B.stat('hap', 12); B.setFlag('a_avo', true);
    const mesmo = sp && sp.g === c.k.g, veio = mesmo ? `${B.first(c.k)} e ${B.first(sp)} adotaram` : `${B.first(c.k)} teve`;
    B.memory(`${mesmo ? 'Chegou' : 'Nasceu'} ${B.gp(n, 'o neto', 'a neta')} ${B.first(n)}, ${B.gp(n, 'filho', 'filha')} de ${B.first(c.k)}`, '👶', c.k.id);
    const mimo = B.pick(['um macacão de time', 'um chocalho barulhento demais', 'um enxoval inteiro']);
    return { t: c.ja ? `${veio} ${B.gp(n, 'um menino', 'uma menina')}: ${B.first(n)}! Mais ${B.gp(n, 'um neto', 'uma neta')} pra coleção, e você já comprou ${mimo}.` : `${veio} ${B.gp(n, 'um menino', 'uma menina')}: ${B.first(n)}! Você virou ${vovo()} e já comprou ${mimo}.`, c: 'good' };
  }
});

// ======================================================================
// PAIS IDOSOS
// ======================================================================

B.ev({
  id: 'a_pais_celular', min: 25, max: 65, p: 0.06, once: false,
  setup: () => { const p = paiVelho(58); return p ? { p } : null; },
  icon: '📲', title: 'Suporte técnico familiar',
  text: (G, c) => `${B.cap(quemRel(c.p))} te ligou pela 47ª vez: "Como faz pra mandar aquela figurinha de bom dia? E por que a letra ficou gigante?"`,
  choices: [
    { t: 'Ensinar com paciência de monge', fx: (G, c) => { B.bond(c.p, 8); B.stat('karma', 2); B.stat('hap', -1); return `Você explicou quatro vezes. Na quinta, ${ele(c.p)} conseguiu e mandou 38 figurinhas no grupo da família. Obra sua.`; } },
    { t: () => 'Resolver você mesm' + B.o(), fx: (G, c) => { B.bond(c.p, 3); return `Você resolveu em três segundos. Amanhã ${ele(c.p)} liga de novo pela mesma coisa.`; } },
    { t: 'Escrever um tutorial no papel', fx: (G, c) => { B.bond(c.p, 5); B.setFlag('a_tutorial_pais'); return 'O tutorial "Celular para Leigos" foi plastificado e colado na geladeira. Virou relíquia de família.'; } }
  ]
});

B.ev({
  id: 'a_pais_cuidado', min: 35, max: 75, p: 0.05,
  setup: () => { const p = paiVelho(72); return p ? { p } : null; },
  icon: '🧓', title: 'Cuidar de quem cuidou',
  text: (G, c) => `${B.cap(quemRel(c.p))} está precisando de mais cuidados: esquece o fogão ligado e tentou pagar o pão com o controle remoto.`,
  choices: [
    { t: 'Trazer pra morar com você', fx: (G, c) => { B.bond(c.p, 12); B.money(-P(3000)); B.stat('hap', -2); B.setFlag('a_cuida_pais'); return { t: 'A casa ficou cheia, a TV ficou no canal da novela e o almoço ficou mais gostoso. Vale a pena.', c: 'good' }; } },
    { t: () => `Contratar uma cuidadora (${R$(P(12000))})`, cond: () => B.cash() >= P(12000), fx: (G, c) => { B.money(-P(12000)); B.bond(c.p, 5); return `A Dona Cida assumiu e é maravilhosa. Agora ${ele(c.p)} gosta mais dela do que de você.`; } },
    { t: 'Revezar com os irmãos', cond: () => B.npcs('irmao').length > 0, fx: (G, c) => { B.bond(c.p, 6); const irs = B.npcs('irmao'); if (B.chance(0.5)) { B.stat('hap', -2); return 'O revezamento funcionou, mas a conversa no zap sobre a escala de cada um virou um tribunal.'; } B.stat('hap', -6); return { t: irs.length > 1 ? 'Seus irmãos sumiram. Coincidentemente, todos ficaram "muito ocupados" ao mesmo tempo.' : `${Quem(irs[0])} sumiu. Coincidentemente, ficou "muito ${B.gp(irs[0], 'ocupado', 'ocupada')}" bem nessa hora.`, c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_pais_namorando', min: 30, max: 70, p: 0.04,
  // só quem ficou sem par, e com saúde para o baile
  setup: G => { const p = paiVelho(58), CU = B.sys.cuidar, r = p && CU && CU.rec ? CU.rec(G, p) : null; return p && p.age <= 88 && !(r && r.m >= 2) && (G.flags.parentsDivorced || B.parents().filter(x => !x.away).length < 2) ? { p } : null; },
  icon: '💃', title: 'Namoro na terceira idade',
  text: (G, c) => `${B.cap(quemRel(c.p))} começou a namorar alguém que conheceu no baile da terceira idade. Anda ${B.gp(c.p, 'todo bobo', 'toda boba')}, mandando coração no zap.`,
  choices: [
    { t: 'Apoiar e convidar pro almoço', fx: (G, c) => { B.bond(c.p, 8); B.stat('hap', 4); return { t: 'O almoço foi ótimo. O novo amor trouxe pudim e contou piadas de tiozão. Aprovado.', c: 'good' }; } },
    { t: 'Investigar no Bobogram', fx: () => { if (B.chance(0.3)) return 'Você descobriu que a pessoa tem quatro ex-namoros no mesmo baile. Avisou. Foi solenemente ignorad' + B.o() + '.'; return 'Ficha limpíssima: aposentadoria em dia, cultiva orquídeas e vai à missa. Você ficou até com inveja.'; } },
    { t: 'Ser contra', fx: (G, c) => { B.bond(c.p, -10); return { t: `${B.cap(ele(c.p))} respondeu: "Eu troquei suas fraldas e agora você vai me dizer com quem eu namoro?" Argumento imbatível.`, c: 'bad' }; } }
  ]
});

// ======================================================================
// DINHEIRO, GOLPES E BOLETOS
// ======================================================================

B.ev({
  id: 'a_golpe_pix', min: 18, max: 80, p: 0.04, once: false,
  setup: G => { const m = B.pick(B.npcs(['mae', 'pai', 'irmao', 'filho', 'melhoramigo']).filter(p => !p.away && (!['filho', 'irmao'].includes(p.rel) || p.age >= 12))); return { n: m ? (m.rel === 'mae' ? 'sua mãe' : m.rel === 'pai' ? 'seu pai' : B.first(m)) : 'seu primo Juninho', q: m && m.rel === 'mae' ? 'a mamãe' : m && m.rel === 'pai' ? 'o papai' : '', v: P(1500) }; },
  icon: '🌻', dx: 'O pedido de Pix', title: 'Troquei de número',
  text: (G, c) => `Número desconhecido no zap: "Oi, aqui é ${c.q || c.n}! Troquei de número. Me faz um Pix de ${R$(c.v)}? Depois te explico." A foto de perfil é um girassol.`,
  choices: [
    { t: 'Fazer o Pix, é emergência', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.stat('hap', -8); B.incFlag('a_golpes_caidos'); return { t: `Era golpe. O girassol sumiu junto com ${R$(c.v)}. ${B.cap(c.n)} estava dormindo, com o número de sempre.`, c: 'bad' }; } },
    { t: 'Ligar pro número antigo pra confirmar', fx: (G, c) => { B.stat('hap', 2); return `${B.cap(c.n)} atendeu: "Pix? Que Pix?" Golpe desmascarado em 30 segundos.`; } },
    { t: 'Zoar o golpista', fx: () => { if (B.chance(B.trait('malandro') ? 0.7 : 0.45)) { B.stat('hap', 6); B.followers(B.rand(200, 4000)); return { t: 'Você mandou um comprovante de R$ 0,50 feito no BoboPaint. O golpista te bloqueou. O print viralizou.', c: 'good' }; } B.stat('hap', -2); return 'O golpista te xingou em quatro idiomas e te inscreveu em 300 grupos de promoção de panela.'; } }
  ]
});

B.ev({
  id: 'a_golpe_link', min: 18, max: 90, p: 0.04, once: false,
  icon: '🔗', title: 'Promoção imperdível',
  text: 'Chegou no zap: "PARABÉNS!!! Você ganhou um iBobo 15 GRÁTIS! Clique no link e confirme seus dados: bobo-promo.xyz.ru.biz"',
  choices: [
    { t: 'Clicar, vai que é verdade', fx: () => { if (B.chance(sorte(0.2))) return 'O link não abriu. Seu celular velho é tão lento que travou antes do golpe. Salvo pela obsolescência.'; const v = P(B.rand(800, 2500)); B.money(-v); B.incFlag('a_golpes_caidos'); B.stat('hap', -6); return { t: `Não era verdade. Fizeram compras de ${R$(v)} em seu nome, incluindo 40 kg de ração de iguana.`, c: 'bad' }; } },
    { t: 'Apagar e seguir a vida', fx: () => 'Você apagou. O iBobo 15 grátis continua por aí, esperando alguém mais ingênuo.' },
    { t: 'Denunciar e avisar a família', fx: () => { B.stat('karma', 3); B.stat('hap', 1); return 'Você avisou no grupo da família. A tia respondeu: "Mas o meu chegou amanhã!" Preocupante.'; } }
  ]
});

B.ev({
  id: 'a_falso_sequestro', min: 30, max: 85, p: 0.03,
  setup: () => { const k = B.pick(B.kids().filter(x => x.age >= 5)) || B.pick(B.npcs(['irmao', 'mae', 'pai']).filter(x => !x.away)); return { k, v: P(10000) }; },
  icon: '☎️', title: 'Ligação de sequestro',
  text: (G, c) => `O telefone toca e uma voz chorosa grita "socorro!". Depois, uma voz grossa exige um Pix de ${R$(c.v)}${c.k ? `, dizendo estar com ${quem(c.k)}` : ''}.`,
  choices: [
    { t: 'Desligar e ligar pra pessoa', fx: (G, c) => { B.stat('hap', -2); return c.k ? `${B.first(c.k)} estava no cabeleireiro comendo pastel, tranquilíssim${B.gp(c.k, 'o', 'a')}. Golpe.` : 'Ninguém da família estava desaparecido. Você bloqueou o número e tomou um copo de água com açúcar.'; } },
    { t: 'Negociar o resgate', cond: () => B.cash() >= P(3000), fx: (G, c) => { const v = P(3000); B.money(-v); B.stat('hap', -10); B.incFlag('a_golpes_caidos'); return { t: `Você negociou de ${R$(c.v)} pra ${R$(v)} e pagou. Ninguém estava sequestrado. Péssima negociação, ótima vítima.`, c: 'bad' }; } },
    { t: 'Entrar no jogo: "Pode ficar!"', fx: () => { B.stat('hap', 5); return 'Você disse "pode ficar, não lava nem um copo". O golpista ficou tão confuso que desligou. Talvez largue o crime.'; } }
  ]
});

B.ev({
  id: 'a_heranca_tio', min: 30, max: 90, p: 0.02,
  cond: G => !G.flags.herancaMisteriosa,
  setup: G => { G.flags.herancaMisteriosa = G.year; const us = G.npcs.map(p => p.first), l = ['Tio Valdemar', 'Tio Belarmino', 'Tia Hermengarda', 'Tio-avô Juvenal'].filter(n => !us.includes(n.split(' ')[1])); return { n: B.pick(l) }; },
  icon: '📜', dx: 'A herança do tio', title: 'Carta do cartório',
  text: (G, c) => `Carta do cartório: ${c.n}, ${/^Tia/.test(c.n) ? 'uma parente' : 'um parente'} que você nunca conheceu, faleceu e deixou uma herança pra você. Com "condições especiais".`,
  choices: [
    { t: 'Aceitar a herança', fx: (G, c) => { const r = Math.random(); if (r < sorte(0.35)) { const v = P(80000); B.money(v); B.memory(`Herdou ${R$(v)} de ${c.n}`, '📜'); return { t: `Era um terreno no interior, vendido por ${R$(v)}. Obrigad${B.o()}, ${c.n}, onde quer que esteja!`, c: 'good' }; } if (r < 0.72) { B.addPet({ species: 'Papagaio', name: 'Juvenal', g: 'm', age: 60, maxAge: 80 }); B.stat('hap', 3); return 'A herança era um papagaio de 60 anos que xinga o juiz e canta o hino do time. Agora ele é seu.'; } const v = P(15000); B.money(-v); B.stat('hap', -6); return { t: `A herança veio com as dívidas: ${R$(v)}. ${c.n} tinha 14 cartões de crédito e um carnê de colchão.`, c: 'bad' }; } },
    { t: 'Recusar por precaução', fx: () => 'Você recusou. Nunca vai saber se era um sítio, uma mina de ouro ou um carnê de colchão. Paz e mistério.' }
  ]
});

B.ev({
  id: 'a_carteira', min: 18, max: 85, p: 0.03,
  setup: () => ({ v: P(800) }),
  icon: '👛', title: 'Carteira achada',
  text: (G, c) => `Você achou uma carteira na calçada com ${R$(c.v)} em dinheiro, documentos e uma foto 3x4 de um senhor de bigode imponente.`,
  choices: [
    { t: 'Devolver tudo', fx: (G, c) => { B.stat('karma', 8); B.stat('hap', 5); if (B.chance(0.4)) { const r = Math.round(c.v * 0.25); B.money(r); return { t: `O dono, seu Bigode, chorou de emoção e te deu ${R$(r)} de recompensa. E um abraço com cheiro de loção pós-barba.`, c: 'good' }; } return { t: 'O dono agradeceu e foi embora. Seu karma está fazendo polichinelo de alegria.', c: 'good' }; } },
    { t: 'Ficar com o dinheiro e mandar os documentos', fx: (G, c) => { B.money(c.v); B.stat('karma', -5); return 'Você mandou os documentos pelo correio. O bigode da foto parecia te julgar.'; } },
    { t: 'Ficar com tudo', fx: (G, c) => { B.money(c.v); B.stat('karma', -12); if (B.chance(0.15)) { B.money(-c.v); B.stat('hap', -8); B.followers(-Math.round((G.followers || 0) * 0.1)); return { t: 'Tinha câmera na rua. O dono te achou pelo Bobogram e te expôs. Você devolveu o dinheiro; a dignidade não voltou.', c: 'bad' }; } return 'Você ficou com tudo. A foto 3x4 mora na sua gaveta e te encara à noite.'; } }
  ]
});

B.ev({
  id: 'a_piramide', min: 30, max: 75, p: 0.04,
  setup: G => { const f = amigo(); return { f, n: f ? B.first(f) : 'Um conhecido da academia', v: P(3000) }; },
  icon: '🔺', dx: 'O convite da pirâmide', title: 'Oportunidade única',
  text: (G, c) => `${c.n} te chamou pra um "café de negócios": "Você investe ${R$(c.v)}, chama dois amigos, eles chamam mais dois... Em seis meses você tá de Lamborbobo!"`,
  choices: [
    { t: 'Entrar com tudo', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); if (B.chance(B.trait('malandro') ? 0.35 : 0.12)) { const v = c.v * 3; B.money(v); B.stat('karma', -6); return `Você entrou cedo e saiu antes de desabar. Lucrou ${R$(v)}. Seu karma ficou com cara feia.`; } B.stat('hap', -8); B.setFlag('a_piramide'); return { t: 'A pirâmide desabou em três meses. Seu dinheiro foi parar no topo, que é uma casa de praia em Búzios.', c: 'bad' }; } },
    { t: 'Recusar e explicar a matemática', fx: (G, c) => { B.stat('int', 1); B.stat('karma', 2); if (c.f) B.bond(c.f, -5); return `Você desenhou a pirâmide num guardanapo e provou que a conta não fecha. ${c.n} disse que você "pensa pequeno".`; } },
    { t: 'Fingir interesse pelo café de graça', fx: () => { B.stat('hap', 3); return 'Você comeu quatro pães de queijo, pegou o folheto e disse "vou pensar". O pão de queijo era excelente.'; } }
  ]
});

B.ev({
  id: 'a_emprestimo_amigo', min: 30, max: 80, p: 0.05, once: false,
  setup: () => { const f = amigo(); return f ? { f, v: P(B.rand(1, 5) * 1000) } : null; },
  icon: '🤝', title: 'Empréstimo',
  text: (G, c) => `${Quem(c.f)} pediu ${R$(c.v)} emprestado: "Te pago mês que vem, juro por tudo." Você já ouviu essa frase antes.`,
  choices: [
    { t: 'Emprestar', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); if (B.chance((c.f.bond || 50) > 70 ? 0.65 : 0.4)) { B.money(c.v); B.bond(c.f, 8); return { t: 'Pagou certinho, com um bolo de agradecimento. Existem amigos assim. Raros, mas existem.', c: 'good' }; } B.bond(c.f, -10); B.setFlag('a_calote', c.f.id); return { t: `${B.first(c.f)} sumiu. Agora só aparece pra curtir seus stories, nunca pra pagar.`, c: 'bad' }; } },
    { t: 'Emprestar só metade', cond: (G, c) => B.cash() >= c.v / 2, fx: (G, c) => { const m = Math.round(c.v / 2); B.money(-m); if (B.chance(0.55)) { B.money(m); return 'Pagou a metade e ainda elogiou sua prudência. Gestão de risco é isso.'; } return 'Você perdeu metade do valor em vez do valor todo. Considere uma vitória.'; } },
    { t: 'Negar', fx: (G, c) => { B.bond(c.f, -6); return `${B.first(c.f)} disse que entendeu... mais ou menos. O próximo rolê ficou meio frio.`; } }
  ]
});

B.ev({
  id: 'a_nome_sujo', min: 18, max: 80, p: 0.08,
  cond: G => G.money < -P(3000) && G.country === 'BR' && G.evDone.eq_divida == null,
  icon: '📛', title: 'Nome sujo',
  text: 'Chegou uma carta: seu nome foi parar no Serabobo, o cadastro nacional de caloteiros. Agora nem o crediário da loja de colchões te aceita.',
  choices: [
    { t: 'Ir no feirão Limpa Nome', fx: () => { const d = Math.round(-B.cash() * 0.4); if (d > 0) B.money(d); B.setFlag('a_limpou_nome', B.G.year); return { t: 'O feirão te deu 40% de desconto na dívida. Você saiu da fila com o nome limpo e o pé doendo.', c: 'good' }; } },
    { t: 'Ignorar, é só um nome', fx: () => { B.stat('hap', -3); B.setFlag('a_nome_sujo', B.G.year); return { t: 'Agora toda ligação de número desconhecido é cobrança. Até as de golpe.', c: 'bad' }; } },
    { t: 'Negociar no gogó', cond: () => B.trait('malandro') || B.trait('carismatico'), fx: () => { const d = Math.round(-B.cash() * 0.6); if (d > 0) B.money(d); B.setFlag('a_limpou_nome', B.G.year); return { t: 'Você negociou tanto que o atendente pediu desconto pra ele também. Saiu com 60% da dívida perdoada.', c: 'good' }; } }
  ]
});

B.ev({
  id: 'a_leao', min: 30, max: 75, p: 0.05, once: false,
  cond: G => B.hasJob(),
  icon: '🦁', title: 'Imposto de Renda',
  text: 'Prazo do Imposto de Renda acabando! O programa do Leão te encara com aquele ícone que dá medo desde sempre.',
  choices: [
    { t: 'Declarar tudo certinho', fx: () => { B.stat('int', 1); if (B.chance(0.5)) { const v = P(1200); B.money(v); return { t: `Declarou tudo e ainda teve restituição de ${R$(v)}! O Leão ronronou.`, c: 'good' }; } return 'Declaração entregue, sem restituição. Pelo menos o Leão não rugiu.'; } },
    { t: 'Deixar pro último minuto', fx: () => { B.stat('hap', -4); if (B.chance(0.4)) { const v = P(500); B.money(-v); return { t: `O sistema travou às 23h58. Multa por atraso: ${R$(v)}. O Leão riu.`, c: 'bad' }; } return 'Entregou às 23h59. Seu coração entregou junto.'; } },
    { t: '"Esquecer" uma renda', sub: 'malha fina', fx: G => { B.stat('karma', -5); B.setFlag('a_sonegou', G.year); if (B.chance(0.45)) { const v = P(4000); B.money(-v); return { t: `Caiu na malha fina. O Leão não esquece. Multa e juros: ${R$(v)}.`, c: 'bad' }; } B.money(P(800)); return 'Passou batido. Por enquanto. O Leão tem memória de elefante.'; } }
  ]
});

B.ev({
  id: 'a_fatura', min: 18, max: 40, p: 0.05,
  setup: () => ({ v: P(B.trait('gastador') ? 6000 : 3500) }),
  icon: '💳', title: 'A fatura chegou',
  text: (G, c) => `A fatura do cartão chegou: ${R$(c.v)}. Você não lembra de "BOBOSHOP*PARC 07/12" nem de "PG *COXINHAGOURMET".`,
  choices: [
    { t: 'Pagar tudo e chorar', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.stat('hap', -4); return 'Pago. A conta zerou, a alma também. Mas o nome está limpo.'; } },
    { t: 'Pagar o mínimo', fx: (G, c) => { B.money(-Math.round(c.v * 0.45)); B.setFlag('a_rotativo', B.G.year); B.stat('hap', -3); return { t: 'O rotativo te abraçou como um polvo com juros de 400% ao ano. O mínimo virou o máximo.', c: 'bad' }; } },
    { t: 'Parcelar a fatura em 24x', fx: (G, c) => { B.money(-Math.round(c.v * 0.5)); return 'Parcelou em 24x. Você vai pagar isso até duas Copas do Mundo depois desta.'; } },
    { t: 'Fingir que não viu', fx: (G, c) => { B.money(-Math.round(c.v * 1.5)); B.stat('hap', -5); return { t: 'Fingir não funcionou. Os juros fizeram crossfit e o banco começou a ligar nove vezes por dia.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_bolao', min: 18, max: 85, p: 0.05, once: false,
  setup: () => ({ v: P(50) }),
  icon: '🎰', dx: 'O bolão da Bobo-Sena', title: 'Bolão da Bobo-Sena da Virada',
  text: (G, c) => `O pessoal está fazendo um bolão da Bobo-Sena da Virada. Cada cota custa ${R$(c.v)}.`,
  choices: [
    { t: 'Entrar no bolão', fx: (G, c) => { B.money(-c.v); if (B.chance(B.trait('sortudo') ? 0.006 : 0.002)) { const v = P(3000000); B.money(v); B.fame(5); B.setFlag('a_mega', G.year); B.memory(`Ganhou ${R$(v)} no bolão da Bobo-Sena da Virada!`, '🍀'); return { t: `O BOLÃO GANHOU! Sua parte: ${R$(v)}! Você gritou tão alto que o vizinho chamou a polícia.`, c: 'good' }; } if (B.chance(sorte(0.06))) { const v = P(4000); B.money(v); return { t: `Acertaram a quina! Sua parte: ${R$(v)}. Não é mansão, mas é churrasco garantido.`, c: 'good' }; } return 'Nenhum número. O bolão rendeu só uma conversa sobre o que cada um faria com o dinheiro.'; } },
    { t: 'Não entrar', fx: (G, c) => { if (B.chance(0.02)) { B.stat('hap', -15); return { t: 'O bolão ganhou e todo mundo ficou rico, menos você. Você vai lembrar disso pra sempre.', c: 'bad' }; } return `Ninguém ganhou nada. Você economizou ${R$(c.v)} e o direito de dizer "eu avisei".`; } }
  ]
});

B.ev({
  id: 'a_bobocoin', min: 20, max: 60, p: 0.04,
  icon: '🪙', title: 'BoboCoin',
  text: 'Seu primo jura que a BoboCoin vai "pra lua". Ele já comprou um Lamborbobo... em miniatura, mas comprou.',
  choices: [
    { t: () => `Investir um pouco (${R$(P(1000))})`, cond: () => B.cash() >= P(1000), fx: () => { const v = P(1000); B.money(-v); if (B.chance(sorte(0.25))) { B.money(v * 4); return { t: `Subiu 400%! Você vendeu na hora certa e embolsou ${R$(v * 4)}. Lobo da Bolsa do Méier.`, c: 'good' }; } if (B.chance(0.5)) { B.money(Math.round(v * 0.3)); return 'Caiu 70%. Você vendeu o que sobrou e comprou um pastel de consolação.'; } return { t: 'A BoboCoin virou pó. O site saiu do ar e o fundador foi visto em Dubai.', c: 'bad' }; } },
    { t: 'Colocar quase tudo', sub: 'all-in', cond: () => B.cash() >= P(5000), fx: G => { const v = Math.round(B.cash() * 0.8); B.money(-v); if (B.chance(sorte(0.12))) { B.money(v * 5); B.memory(B.g('Ficou rico', 'Ficou rica') + ' com BoboCoin', '🚀'); return { t: `FOI PRA LUA! Você multiplicou por cinco: ${R$(v * 5)}. Seu primo te chama de "mentor" agora.`, c: 'good' }; } B.money(Math.round(v * 0.1)); B.stat('hap', -12); B.setFlag('a_cripto_quebrado', G.year); return { t: 'Caiu 90% numa terça-feira à tarde. Você agora entende o sentido da palavra "volatilidade".', c: 'bad' }; } },
    { t: 'Passar', fx: () => { if (B.chance(0.3)) { B.stat('hap', -6); return 'Subiu 2000%. Seu primo comprou um carro de verdade. Você comprou um pastel.'; } B.stat('hap', 2); return 'Caiu 98% na semana seguinte. Seu primo agora vende o Lamborbobo em miniatura.'; } }
  ]
});

B.evCap(B.ev({
  id: 'a_dinheiro_calca', min: 18, max: 95, p: 0.04, once: false,
  icon: '💵', title: 'Achado no bolso',
  fx: () => { const v = P(B.pick([20, 50, 100])); B.money(v); B.stat('hap', 3); return { t: B.freshPick('a_dinheiro_calca', [
    `Você achou ${R$(v)} no bolso de uma calça que não usava desde o último Carnaval. Melhor investimento da sua vida.`,
    `Dentro do bolso do casaco de inverno, guardado desde o ano passado, tinha ${R$(v)} e uma bala de hortelã. Você comemorou com a bala.`,
    `Você abriu um livro que nunca terminou de ler e caiu uma nota: ${R$(v)}, usada como marcador na página 12. Faz sentido.`,
    `Arrumando a bolsa velha, você achou ${R$(v)} amassados junto com três canetas sem tampa e um recibo de 2 anos atrás.`,
    `A máquina de lavar devolveu ${R$(v)} limpinhos de dentro de uma bermuda. Dinheiro lavado, mas do jeito honesto.`,
    `Você achou ${R$(v)} dentro de uma meia, na gaveta. Não lembra de ter escondido ali, mas agradece a si mesm${B.o()} do passado.`
  ]), c: 'good' }; }
}), { cd: 8, max: 2 });

B.evCap(B.ev({
  id: 'a_conta_luz', min: 30, max: 95, p: 0.05, once: false,
  cond: G => !!(G.home || G.rent), // quem mora com os pais ou de favor não recebe a conta
  icon: '💡', title: 'Conta de luz',
  fx: () => { const v = P(B.rand(300, 900)); B.money(-v); B.stat('hap', -2); return { t: B.freshPick('a_conta_luz', [
    `A conta de luz veio ${R$(v)}. Você desconfia que o vizinho puxou um gato. Ou que a geladeira está minerando BoboCoin.`,
    `A conta de luz chegou: ${R$(v)}. Bandeira vermelha, segundo a companhia. Bandeira branca, segundo o seu saldo.`,
    `${R$(v)} de conta de luz. Você saiu desligando tomada pela casa como quem procura um culpado.`,
    `A conta de luz veio ${R$(v)}, e o ventilador ligado a noite inteira foi o principal suspeito. Ele não tem álibi.`,
    `A conta de luz deste mês, ${R$(v)}, veio com um gráfico de consumo em forma de montanha. Você é o alpinista.`,
    `Você abriu a conta de luz (${R$(v)}), fechou, abriu de novo pra ver se o número mudava. Não mudou.`
  ]), c: 'bad' }; }
}), { cd: 7, max: 3 });

B.ev({
  id: 'a_rifa', min: 30, max: 95, p: 0.03,
  icon: '🎟️', title: 'Rifa da paróquia',
  fx: () => { B.stat('hap', 4); return { t: B.pick(['Você ganhou a rifa da paróquia: uma cesta com panetone, sidra e um peru congelado do tamanho de uma criança.', 'Você ganhou a rifa da escola do sobrinho: um liquidificador que faz barulho de avião decolando.', 'Você ganhou a rifa do bar: uma garrafa de licor de pequi e o respeito eterno dos frequentadores.']), c: 'good' }; }
});

// ======================================================================
// SAÚDE
// ======================================================================

B.ev({
  id: 'a_checkup', min: 35, max: 95, p: 0.05, once: false,
  icon: '🩺', dx: 'O check-up', title: 'Check-up',
  text: 'Seu médico olhou sua ficha, viu que o último exame ainda era de papel e pediu um check-up completo.',
  choices: [
    { t: () => `Fazer todos os exames (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); B.stat('hea', 4); if (B.chance(B.age() > 50 ? 0.35 : 0.2)) { const ds = ['hipertensao', 'colesterol', 'gastrite', 'diabetes'].concat(B.age() > 60 ? ['catarata', 'artrite'] : []); B.disease(B.pick(ds)); B.stat('hea', 2); return 'Pegaram cedo! Com tratamento, vai ficar tudo bem. O médico te deu parabéns e um pirulito.'; } return { t: 'Tudo normal! O médico ficou até decepcionado, queria um caso interessante.', c: 'good' }; } },
    { t: 'Só o exame de sangue', fx: () => { B.stat('hea', 2); return 'Exame de sangue ok. Você quase desmaiou vendo a agulha, mas ok.'; } },
    { t: 'Deixar pro ano que vem', fx: () => { if (B.chance(0.25)) { B.disease(B.pick(['hipertensao', 'colesterol', 'gastrite'])); return { t: 'Você deixou pro ano que vem, mas o corpo não esperou.', c: 'bad' }; } B.stat('hap', 1); return '"Ano que vem" é o seu lugar favorito no mundo.'; } }
  ]
});

B.ev({
  id: 'a_academia', min: 18, max: 70, p: 0.05,
  icon: '🏋️', title: 'Projeto verão',
  text: 'Janeiro chegou e com ele a promessa: "esse ano eu vou pra academia". A BoboFit tem plano anual em promoção.',
  choices: [
    { t: () => `Plano anual, vida nova! (${R$(P(1200))})`, cond: () => B.cash() >= P(1200), fx: () => { B.money(-P(1200)); if (B.trait('preguicoso') || B.chance(0.45)) { B.stat('hap', -2); return { t: 'Você foi três vezes. Em março, o app da academia mandou "sentimos sua falta 😢".', c: 'bad' }; } B.stat('hea', 8); B.stat('look', 5); B.stat('hap', 4); B.setFlag('a_maromba'); return { t: 'Foi firme o ano todo! Agora você fala de "treino de perna" em toda conversa.', c: 'good' }; } },
    { t: 'Correr no parque, que é de graça', fx: () => { B.stat('hea', 4); return B.chance(0.25) ? 'No terceiro dia, um cachorro correu atrás de você. Foi o seu melhor tempo.' : 'Você correu, suou e cumprimentou os mesmos três velhinhos toda manhã. Virou rotina boa.'; } },
    { t: 'Promessa é pra ano que vem', fx: () => { B.stat('hap', 2); return 'Você renovou a promessa pelo sétimo ano seguido. Consistência é tudo.'; } }
  ]
});

B.ev({
  id: 'a_dieta_moda', min: 18, max: 70, p: 0.05,
  setup: () => ({ d: B.pick(['a dieta do ovo cozido às 3h da manhã', 'a dieta das fases da lua', 'a dieta do suco verde de couve com boldo', 'a dieta de só comer coisas que começam com a letra B']) }),
  icon: '🥚', dx: 'A dieta da moda', title: 'Dieta da moda',
  text: (G, c) => `A dieta da moda é ${c.d}. Todo mundo que você conhece está fazendo.`,
  choices: [
    { t: 'Aderir com fé', fx: () => { if (B.chance(0.4)) { B.stat('look', 4); B.stat('hea', -2); return 'Você perdeu três quilos e a capacidade de sorrir. Voltou tudo no aniversário da sobrinha.'; } B.stat('hea', -5); B.stat('hap', -4); return { t: 'Na segunda semana você sonhou com coxinha e acordou mordendo o travesseiro.', c: 'bad' }; } },
    { t: () => `Ir a um nutricionista (${R$(P(400))})`, cond: () => B.cash() >= P(400), fx: () => { B.money(-P(400)); B.stat('hea', 6); B.stat('look', 2); return { t: 'O nutricionista disse: "coma comida de verdade". Você perguntou se coxinha era de verdade. Ele largou a caneta e pensou. Está pensando até hoje, mas a dieta funcionou.', c: 'good' }; } },
    { t: 'Ignorar e comer pão de queijo', fx: () => { B.stat('hap', 5); B.stat('hea', -1); return 'Você comeu um pão de queijo em homenagem a cada pessoa de dieta. Foram onze.'; } }
  ]
});

B.ev({
  id: 'a_dor_costas', min: 32, max: 95, p: 0.05,
  icon: '🦴', dx: 'A dor nas costas', title: 'Travou',
  text: 'Você se abaixou pra pegar uma meia e suas costas fizeram barulho de pacote de salgadinho. Agora você anda como um ponto de interrogação.',
  choices: [
    { t: () => `Fisioterapia (${R$(P(1500))})`, cond: () => B.cash() >= P(1500), fx: () => { B.money(-P(1500)); B.stat('hea', 8); return { t: 'A fisioterapeuta te ensinou a sentar direito. Você ignorou metade, mas melhorou mesmo assim.', c: 'good' }; } },
    { t: 'Benzedeira da esquina', fx: () => { if (B.chance(0.4)) { B.stat('hea', 5); return 'A benzedeira passou um raminho de arruda nas suas costas e... funcionou? A ciência pede explicações.'; } B.stat('hea', -2); return 'A benzedeira disse que era "olho gordo". Seu ortopedista diria que é postura.'; } },
    { t: 'Pomada e fé', fx: () => { if (B.chance(0.3)) { B.disease('hernia'); return { t: 'A dor só piorou. A fé continua, a pomada acabou.', c: 'bad' }; } B.stat('hea', -3); return 'Você sobreviveu à base de pomada com cheiro de chiclete de menta.'; } }
  ]
});

B.ev({
  id: 'a_corrida_rua', min: 30, max: 65, p: 0.04,
  icon: '🏃', title: 'Corrida de 10 km',
  text: 'Seus amigos te inscreveram numa corrida de rua de 10 km. A camiseta é linda. O percurso, nem tanto.',
  choices: [
    { t: 'Treinar e correr de verdade', fx: () => { B.stat('hea', 8); B.stat('hap', B.trait('atleta') ? 10 : 6); B.setFlag('a_corredor'); return { t: 'Você completou os 10 km e chorou na linha de chegada. A medalha está pendurada na sala, bem à vista das visitas.', c: 'good' }; } },
    { t: 'Correr sem treinar', fx: () => { if (B.chance(B.trait('atleta') ? 0.8 : 0.4)) { B.stat('hea', 3); return 'Na raça e no improviso, você terminou. Andou 6 dos 10 km, mas terminou.'; } B.stat('hea', -6); return { t: 'No km 3 você pegou carona na ambulância. Mesmo assim, ganhou a camiseta.', c: 'bad' }; } },
    { t: 'Ir só pela camiseta e pelo lanche', fx: () => { B.stat('hap', 3); return 'Você pegou o kit, comeu a banana do patrocinador e foi pra casa. Esporte é inclusão.'; } }
  ]
});

B.evCap(B.ev({
  id: 'a_madrugada_feed', min: 18, max: 60, p: 0.06, once: false,
  icon: '🌙', title: 'Só mais um vídeo',
  fx: () => { B.stat('hea', -2); if (B.chance(0.08)) B.disease('insonia'); return B.pick([
    'Você foi "só dar uma olhadinha" no celular às 23h. Quando viu, eram 4h e você assistia a um vídeo de restauração de panelas antigas.',
    'Madrugada adentro, você descobriu tudo sobre a vida reprodutiva dos polvos. Dormiu às 5h, sábi' + B.o() + ' e destruíd' + B.o() + '.',
    'Você rolou o feed até o fim da internet. Lá no fim tinha um anúncio de colchão.',
    'Às 2h da manhã você assistia a um tutorial de como fazer um barco com palitos de fósforo. Você nem tem fósforo.',
    'Você entrou num vídeo de receita e saiu, três horas depois, num documentário sobre o fundo do mar. O almoço ficou pra lá.'
  ]); }
}), { cd: 8, max: 3 });

B.ev({
  id: 'a_calvicie', min: 30, max: 55, p: 0.05,
  cond: G => G.me.g === 'm' && !B.hasDisease('calvicie'),
  icon: '👨‍🦲', title: 'A testa avança',
  text: 'O espelho do banheiro do shopping, com aquela luz cruel, revelou: sua testa está conquistando território.',
  choices: [
    { t: () => `Implante capilar (${R$(P(15000))})`, cond: () => B.cash() >= P(15000), fx: () => { B.money(-P(15000)); B.stat('look', 6); B.stat('hap', 6); return { t: 'Você voltou com a cabeça cheia de pontinhos e esperança. Seis meses depois: cabelo de comercial de xampu!', c: 'good' }; } },
    { t: 'Boné pra sempre', fx: () => { B.disease('calvicie'); B.stat('hap', 1); return 'Você agora tem 14 bonés, um para cada ocasião, incluindo casamento.'; } },
    { t: 'Raspar e assumir', fx: () => { B.disease('calvicie'); if (B.chance(B.trait('fotogenico') ? 0.8 : 0.5)) { B.stat('look', 5); B.stat('hap', 5); return { t: 'Careca assumido! Descobriu que tem um formato de cabeça excelente. Quem diria.', c: 'good' }; } B.stat('look', -2); return 'Você raspou e descobriu uma cicatriz de quando caiu do berço. Nunca mais foi o mesmo.'; } }
  ]
});

B.ev({
  id: 'a_cabelo_branco', min: 33, max: 55, p: 0.06,
  icon: '🧓', title: 'O primeiro fio',
  fx: () => { B.stat('hap', -2); return 'Você achou seu primeiro fio de cabelo branco e arrancou. Dizem que nascem sete no lugar. Nasceram. Eles trouxeram amigos.'; }
});

// ======================================================================
// VIZINHOS
// ======================================================================

B.evCap(B.ev({
  id: 'a_vizinho_festa', min: 18, max: 90, p: 0.05, once: false,
  // o vizinho fixo (home.js) mora em cima; a festa é no de baixo. Em casa, é o da frente
  setup: G => ({ m: B.pick(['funk', 'arrocha', 'sertanejo universitário', 'karaokê de bolero']), pr: emPredio(G), hm: temVizHM(G) }),
  icon: '🔊', title: 'Festa do vizinho',
  text: (G, c) => `São 3h da manhã e o vizinho ${c.pr ? (c.hm ? 'de baixo' : 'de cima') : 'da casa da frente'} está dando uma festa com ${c.m} no volume "show em estádio".`,
  choices: [
    { t: 'Bater na porta pra reclamar', fx: () => { const r = Math.random(); if (r < 0.4) { B.stat('hap', -2); return 'Ele pediu desculpas e baixou o som. Por dez minutos.'; } if (r < 0.7) { B.stat('hap', 6); B.stat('hea', -2); return { t: 'Te chamaram pra entrar. Você comeu bolo, dançou e voltou às 6h. Melhor reclamação da vida.', c: 'good' }; } B.stat('hap', -5); B.setFlag('a_vizinho_inimigo'); return { t: `Ele disse "tá incomodad${B.o()}? Muda!" e aumentou o volume. Guerra declarada.`, c: 'bad' }; } },
    { t: (G, c) => c && c.pr === false ? 'Reclamar no grupo da rua' : 'Reclamar no grupo do condomínio', fx: (G, c) => { B.stat('hap', -3); return `Sua mensagem gerou 147 respostas, três enquetes e um áudio de 8 minutos ${c && c.pr === false ? 'da presidente da associação de moradores' : 'da síndica'}. A festa continuou.`; } },
    { t: 'Colocar sua música mais alto', fx: (G, c) => { B.stat('hap', 2); B.stat('hea', -3); B.stat('karma', -2); return `Batalha de caixas de som! Às 4h, ${c && c.pr === false ? 'a rua toda' : 'o prédio todo'} assistia da janela. Ninguém venceu, todo mundo perdeu o sono.`; } },
    { t: 'Tampões de ouvido e paciência', fx: () => { B.stat('hap', -1); return 'Você dormiu de tampão e sonhou que era jurado de programa de calouros.'; } }
  ]
}), { cd: 6, max: 4 });

B.evCap(B.ev({
  id: 'a_obra_infinita', min: 30, max: 90, p: 0.05, once: false,
  icon: '🔨', title: 'A obra do vizinho',
  fx: () => { B.stat('hap', -3); return B.freshPick('a_obra_infinita', [
    'O vizinho começou uma obra "de duas semanas". Já são sete meses de furadeira, sempre aos domingos às 7h.',
    'A obra do vizinho fez um buraco na sua parede. Agora vocês se veem enquanto escovam os dentes.',
    'A marreta do vizinho bate exatamente no ritmo da sua dor de cabeça. Parece até ensaiado.',
    'O pedreiro do vizinho canta pagode o dia inteiro, em cima da laje. Você já sabe o repertório e tem música preferida.',
    'A obra do vizinho deixou um pó fino em tudo: na mesa, no sofá, no café. Você está comendo reforma.'
  ]); }
}), { cd: 8, tema: 'obra', tcd: 6 });

B.ev({
  id: 'a_assembleia_condominio', min: 30, max: 95, p: 0.04,
  cond: G => !B.flag('a_sindico') && !!(G.home || G.rent) && emPredio(G),
  icon: '🏢', title: 'Assembleia do condomínio',
  text: 'Assembleia do condomínio. A pauta: a cor do portão. Bege ou bege-claro. A tensão é palpável.',
  choices: [
    { t: () => `Se candidatar a síndic${B.o()}`, fx: G => { if (B.chance(B.trait('carismatico') ? 0.7 : 0.4)) { B.setFlag('a_sindico', G.year); B.money(P(2000)); B.stat('hap', 2); return { t: `Eleit${B.o()}! Agora você tem poder, uma prancheta e 87 pessoas te mandando áudio às 6h da manhã.`, c: 'good' }; } B.stat('hap', -3); return 'Você perdeu pro seu Arlindo do 302, que prometeu churrasqueira nova. Populismo.'; } },
    { t: 'Defender o bege-claro com paixão', fx: () => { if (B.chance(0.5)) { B.stat('hap', 5); return 'Seu discurso sobre luminosidade convenceu a maioria. O bege-claro venceu. História foi feita.'; } B.stat('hap', -3); return { t: `O bege venceu. Você saiu derrotad${B.o()} e de mal com o apartamento 401.`, c: 'bad' }; } },
    { t: () => `Ficar calad${B.o()} comendo bolo`, fx: () => { B.stat('hap', 2); return 'A assembleia durou quatro horas. Você comeu seis fatias de bolo e não votou em nada.'; } }
  ]
});

// ======================================================================
// TRÂNSITO E VIAGENS
// ======================================================================

B.evCap(B.ev({
  id: 'a_engarrafamento', min: 18, max: 85, p: 0.06, once: false,
  cond: G => !G.prison && (G.me.age < 65 || !!G.job || B.inSchool()), // quem não tem hora pra chegar foge do horário de pico
  icon: '🚗', title: 'Engarrafamento',
  fx: G => { B.stat('hap', -2); if (B.chance(0.3)) B.stat('int', 1); const rot = G.job ? 'no trabalho' : B.inSchool() ? 'na aula' : 'no compromisso'; return B.freshPick('a_engarrafamento', [
    'Você ficou três horas parad' + B.o() + ' no trânsito. Ouviu um podcast inteiro sobre a história do parafuso. Agora sabe demais.',
    'O engarrafamento foi tão longo que um vendedor de amendoim virou seu amigo. Vocês trocaram telefone.',
    `Um caminhão de melancia tombou na pista. Você chegou atrasad${B.o()} ${rot}, mas com uma melancia de brinde.`,
    'Trânsito parado na ponte: você aprendeu a letra inteira de uma música sertaneja que tocava no carro do lado.',
    'Choveu dez minutos e a cidade travou. Você levou duas horas pra andar três quarteirões e cumprimentou o mesmo pedestre quatro vezes.',
    `O GPS mandou você por um "atalho". O atalho tinha uma procissão, um caminhão de mudança e uma vaca. Você chegou ${rot} na hora do almoço.`,
    'Um motoqueiro passou no corredor e levou seu retrovisor de lembrança. Ele acenou. Você acenou de volta, por reflexo.',
    'No engarrafamento, o carro da frente tinha um adesivo "Se você está lendo isso, está perto demais". Você ficou três horas lendo.'
  ]); }
}), { cd: 7, max: 3 });

B.ev({
  id: 'a_motorista_app', min: 18, max: 80, p: 0.04,
  icon: '🚕', title: 'Corrida de Ubobo',
  text: 'O motorista do Ubobo te olhou pelo retrovisor e perguntou: "Você sabia que a Terra é oca e tem um shopping lá dentro?"',
  choices: [
    { t: 'Concordar pra não ter climão', fx: () => { B.stat('hap', 2); return 'Você concordou tanto que ganhou desconto e um panfleto da "Associação Terra Oca". Cinco estrelas pra ele.'; } },
    { t: 'Debater com ciência', fx: () => { B.stat('int', 2); if (B.chance(0.3)) { B.stat('karma', 2); return 'Ele ficou pensativo e disse "faz sentido". Você mudou uma mente hoje.'; } const v = P(95); B.money(-v); return `O debate durou 40 minutos. Ele pegou o caminho mais longo de propósito. Corrida: ${R$(v)}.`; } },
    { t: 'Fingir uma ligação importante', fx: () => { B.setFlag('a_nota_baixa'); return 'Você fingiu uma ligação por 25 minutos e disse "pode deixar, chefe" 17 vezes. Ele percebeu e te deu nota 3.'; } }
  ]
});

B.ev({
  id: 'a_batida_estacionamento', min: 30, max: 85, p: 0.05,
  cond: () => temCarro(),
  icon: '🚙', title: 'Amassado misterioso',
  text: 'Você voltou ao estacionamento e achou um amassado novo no carro e um bilhete: "Desculpa! 😬". Sem telefone.',
  choices: [
    { t: 'Procurar o culpado nas câmeras', fx: () => { if (B.chance(0.4)) { B.money(P(2000)); return { t: 'Achou! Era uma vizinha do bairro, que pagou o conserto e ainda te deu uma torta de limão de desculpas.', c: 'good' }; } B.money(-P(1500)); return { t: 'As câmeras estavam "em manutenção" desde a Copa retrasada. Conserto por sua conta.', c: 'bad' }; } },
    { t: 'Levar no funileiro', cond: () => B.cash() >= P(1500), fx: () => { B.money(-P(1500)); return `O funileiro resolveu, cobrou caro e disse "esse carro já teve dias melhores". Você também, ${B.g('amigo', 'amiga')}.`; } },
    { t: 'Deixar o amassado como cicatriz de guerra', fx: () => { B.stat('hap', -1); return 'O amassado agora faz parte da personalidade do carro. Você até deu um nome: Amassadinho.'; } }
  ]
});

B.ev({
  id: 'a_multa', min: 30, max: 85, p: 0.04, once: false,
  cond: () => temCarro(),
  icon: '📸', title: 'Multa',
  fx: () => { const v = P(195); B.money(-v); return { t: B.pick([`Chegou uma multa de ${R$(v)} por passar a 61 km/h numa via de 60. A foto ficou ótima, pelo menos.`, `Multa de ${R$(v)} por estacionar "levemente" em cima da calçada. A calçada discorda do "levemente".`, `Uma multa de ${R$(v)} chegou de uma cidade em que você jura nunca ter pisado.`]), c: 'bad' }; }
});

B.ev({
  id: 'a_feriado_praia', min: 30, max: 80, p: 0.05, once: false,
  icon: '🏖️', title: 'Feriadão',
  text: 'Feriadão chegando! A cidade inteira vai pra praia. Você também?',
  choices: [
    { t: 'Ir de carro', cond: () => temCarro(), fx: () => { B.money(-P(800)); B.stat('hap', B.trait('aventureiro') ? 10 : 6); return 'Nove horas de engarrafamento pra seis horas de praia. Mas o pastel de camarão valeu tudo.'; } },
    { t: 'Ir de excursão de ônibus', fx: () => { B.money(-P(400)); B.stat('hap', B.trait('aventureiro') ? 12 : 7); return { t: 'O ônibus tinha karaokê, a tia do banco 12 levou farofa e você voltou com amigos novos e areia em lugares improváveis.', c: 'good' }; } },
    { t: 'Ficar e curtir a cidade vazia', fx: () => { B.stat('hap', 4); return 'Cidade vazia, padaria sem fila, trânsito zero. O paraíso é a ausência dos outros.'; } }
  ]
});

B.ev({
  id: 'a_promo_passagem', min: 30, max: 80, p: 0.04, cond: G => !B.rico(G),
  icon: '✈️', title: 'Promoção relâmpago',
  text: 'Promoção relâmpago: passagem pra Europa por um preço que parece erro do sistema. Você tem 15 minutos pra decidir.',
  choices: [
    { t: () => `Comprar à vista (${R$(P(7000))})`, cond: () => B.cash() >= P(7000), fx: G => { B.money(-P(7000)); B.stat('hap', B.trait('aventureiro') ? 20 : 12); B.setFlag('a_europa', G.year); B.memory('Viajou pra Europa', '✈️'); return { t: 'Paris foi mágica, Roma foi linda e sua mala foi parar em Istambul. Ela também curtiu a viagem.', c: 'good' }; } },
    { t: 'Parcelar em 12x', fx: G => { B.money(-P(8500)); B.stat('hap', B.trait('aventureiro') ? 16 : 10); B.setFlag('a_europa', G.year); B.memory('Viajou pra Europa (parcelado)', '✈️'); return 'Você foi, amou e vai pagar até o ano que vem. Cada parcela vem com saudade de brinde.'; } },
    { t: 'Deixar passar', fx: () => { B.stat('hap', -3); return 'A promoção acabou. Você vai lembrar disso toda vez que alguém postar foto da Torre Eiffel.'; } }
  ]
});

B.ev({
  id: 'a_mochilao', min: 18, max: 30, p: 0.05,
  icon: '🎒', title: 'Mochilão',
  text: 'Seus amigos estão planejando um mochilão pela América do Sul: ônibus, albergue e miojo. Bora?',
  choices: [
    { t: () => `Ir com tudo (${R$(P(5000))})`, cond: () => B.cash() >= P(5000), fx: G => { B.money(-P(5000)); B.stat('hap', B.trait('aventureiro') ? 25 : 15); B.skill('espanhol', 5); B.setFlag('a_mochilao', G.year); B.memory('Mochilão pela América do Sul', '🎒'); return { t: 'Você viu Machu Picchu, congelou o pé no Atacama e aprendeu a dizer "só quero um banho quente" em espanhol.', c: 'good' }; } },
    { t: 'Ir de carona, na raça', fx: G => { B.stat('hap', 8); B.stat('hea', -4); B.skill('espanhol', 4); B.setFlag('a_mochilao', G.year); return `Ficou três dias pres${B.o()} numa cidadezinha esperando ônibus e fez amizade com uma lhama chamada Rosângela.`; } },
    { t: 'Ficar e acompanhar pelos stories', fx: () => { B.stat('hap', -3); return 'Você acompanhou tudo pelos stories. A foto do pôr do sol no deserto doeu na alma.'; } }
  ]
});

// ======================================================================
// INTERNET
// ======================================================================

B.ev({
  id: 'a_fake_news_tia', min: 18, max: 90, p: 0.05, once: false,
  setup: () => { const t = B.pick(B.npcs('tio').filter(x => x.g === 'f')); return { t, n: t ? `Tia ${B.first(t)}` : B.pick(['Tia Rosângela', 'Tia Marta', 'Tia Ivete']), f: B.pick(['tomar banho depois do almoço transforma a pessoa em sapo', 'o Pix vai acabar e vão cobrar por cada letra no zap', 'beber água gelada encolhe o cérebro', 'a novela das nove tem mensagens subliminares sobre chuchu']) }; },
  icon: '📢', title: 'Corrente da tia',
  text: (G, c) => `${c.n} mandou no grupo da família: "URGENTE!!! Cientistas confirmam que ${c.f}. COMPARTILHE!!!"`,
  choices: [
    { t: 'Responder com fontes e checagem', fx: () => { B.stat('int', 1); if (B.chance(0.3)) { B.stat('karma', 3); return { t: `Ela respondeu "obrigada, querid${B.o()}, não sabia!". Milagre registrado em cartório.`, c: 'good' }; } B.stat('hap', -3); return 'Ela respondeu "você acredita em tudo que a mídia fala" e mandou mais quatro correntes.'; } },
    { t: 'Mandar figurinha de gatinho', fx: () => { B.stat('hap', 2); return 'A figurinha do gato julgador encerrou a discussão. Diplomacia moderna.'; } },
    { t: 'Sair do grupo', fx: (G, c) => { B.stat('hap', 4); if (c.t) B.bond(c.t, -10); return 'Você saiu do grupo. Vinte minutos depois, alguém te adicionou de novo com um "que deselegante".'; } }
  ]
});

B.ev({
  id: 'a_viralizou', min: 18, max: 70, p: 0.03,
  icon: '📈', title: 'Viralizou',
  fx: () => { B.followers(B.rand(5000, 50000)); B.fame(2); B.stat('hap', 4); return { t: B.freshPick('a_viral', ['Um vídeo seu escorregando numa casca de banana, igual desenho animado, viralizou. Milhões de views. Zero dignidade.', 'Você gravou o gato do vizinho "falando" bom dia e o vídeo explodiu. O gato agora tem mais fãs que você.', 'Sua resposta atravessada num comentário de receita de bolo virou meme nacional.', 'Você ensinou na internet a dobrar lençol de elástico. Doze milhões de pessoas viram, e ninguém aprendeu.', 'Filmaram você dormindo numa sala de espera e acordando na hora exata do seu nome. O país inteiro viu, e chamaram de talento.', 'Seu áudio reclamando do preço do tomate virou música. Já tocou em dois casamentos.', 'Um vídeo seu tentando abrir um pacote de biscoito, por quatro minutos, passou de dez milhões de visualizações. O biscoito saiu farelo, e o farelo tem fã-clube.', 'Você apareceu no fundo de uma reportagem, comendo melancia com muita concentração. Viralizou. Ninguém lembra qual era a notícia.']), c: 'good' }; }
});

B.ev({
  id: 'a_cancelado', min: 18, max: 60, p: 0.03,
  setup: () => ({ o: B.pick(['pizza com ketchup é melhor que com azeite', 'Festa Junina é superestimada', 'pão de queijo é só um biscoito que deu certo', 'novela das seis é melhor que a das nove']) }),
  icon: '🔥', dx: 'Cancelamento por um post antigo', title: 'Cancelamento',
  text: (G, c) => `Um post seu de anos atrás dizendo "${c.o}" ressurgiu e a internet decidiu: hoje a pessoa cancelada é você.`,
  choices: [
    { t: 'Gravar vídeo de desculpas chorando', fx: G => { B.setFlag('a_cancelado', G.year); if (B.chance(0.5)) { B.fame(1); B.followers(B.rand(100, 1000)); return 'O vídeo foi aceito. A internet te perdoou e foi cancelar outra pessoa.'; } B.stat('hap', -8); B.followers(-Math.round((G.followers || 0) * 0.2)); return { t: `Acharam o choro falso. Agora você é cancelad${B.o()} por dois motivos.`, c: 'bad' }; } },
    { t: 'Dobrar a aposta', fx: G => { B.setFlag('a_cancelado', G.year); if (B.chance(B.trait('encrenqueiro') || B.trait('malandro') ? 0.5 : 0.3)) { B.fame(3); B.followers(B.rand(2000, 20000)); return { t: 'Você defendeu sua opinião com tanta convicção que virou ícone de um movimento. Agora tem fã-clube.', c: 'good' }; } B.stat('hap', -10); return { t: `A treta cresceu. Até ${B.npcs('avo').some(a => a.g === 'f') ? 'sua avó' : 'a tia do zap'} ficou sabendo. Ela também discorda de você.`, c: 'bad' }; } },
    { t: 'Apagar as redes e ir plantar batata', fx: G => { B.setFlag('a_cancelado', G.year); B.followers(-Math.round((G.followers || 0) * 0.5)); B.stat('hap', 5); B.skill('jardinagem', 4); return 'Você sumiu da internet por três meses. Descobriu que o céu é bonito e que batata demora pra crescer.'; } }
  ]
});

B.ev({
  id: 'a_influencer', min: 18, max: 32, p: 0.04,
  icon: '🤳', title: 'Carreira de influencer',
  text: 'Você decidiu: vai ser influencer no Bobogram. Só falta escolher o nicho.',
  choices: [
    { t: 'Dancinhas', fx: () => { B.setFlag('a_influencer', 'danca'); B.skill('danca', 4); if (B.chance(0.25 + B.skill('danca') / 200 + (B.trait('fotogenico') ? 0.2 : 0))) { B.followers(B.rand(5000, 40000)); B.fame(2); return { t: 'Sua coreografia virou trend. Até o padre da paróquia fez o passinho.', c: 'good' }; } B.followers(B.rand(10, 200)); return 'Você postou 30 dancinhas. Uma tia curtiu todas. Só ela.'; } },
    { t: 'Receitas com o que sobrou na geladeira', fx: () => { B.setFlag('a_influencer', 'receitas'); B.skill('culinaria', 5); if (B.chance(0.3 + B.skill('culinaria') / 200)) { B.followers(B.rand(3000, 25000)); return { t: 'Seu "risoto de sobra de pizza" viralizou. Uma marca de panela te mandou um jogo completo.', c: 'good' }; } B.followers(B.rand(10, 300)); return 'Seu vídeo de "omelete de miojo com requeijão" foi denunciado por crime culinário.'; } },
    { t: 'Review sincero de coxinha da cidade', fx: () => { B.setFlag('a_influencer', 'coxinha'); B.stat('hea', -2); if (B.chance(0.45)) { B.followers(B.rand(2000, 15000)); return { t: 'Uma lanchonete te mandou 200 coxinhas de presente. Você virou "a voz da coxinha".', c: 'good' }; } B.followers(B.rand(50, 500)); return 'Você deu nota 3 pra coxinha do bairro e agora não pode mais passar naquela rua.'; } }
  ]
});

// ======================================================================
// POLÍTICA
// ======================================================================

B.evCap(B.ev({
  id: 'a_eleicao', min: 18, max: 95, p: 0.05, once: false,
  cond: G => G.year % 2 === 0 && G.country === 'BR', // eleição no Brasil: anos pares (gerais e municipais)
  setup: () => ({ c: B.pick(['Zé da Pamonha', 'Professora Cida Raio Laser', 'Dr. Bobo Fofura', 'Tonhão do Gás']) }),
  icon: '🗳️', title: 'Ano de eleição',
  text: (G, c) => `Ano de eleição! O carro de som passou ${B.rand(12, 40)} vezes na sua rua tocando o jingle de ${c.c}.`,
  choices: [
    { t: 'Pesquisar e votar consciente', fx: () => { B.stat('int', 2); B.stat('karma', 2); return `Você leu propostas, checou fichas e votou com convicção. Sentiu-se adult${B.o()} por 12 minutos inteiros.`; } },
    { t: 'Votar no jingle mais grudento', fx: (G, c) => { B.stat('hap', 2); return `${c.c} ganhou! Prometeu asfalto na sua rua. O asfalto chega em ${G.year + 40}.`; } },
    { t: () => `Ser mesári${B.o()}`, fx: () => { B.stat('hap', -2); B.stat('int', 1); B.setFlag('a_mesario'); return 'Doze horas de seção eleitoral, um lanche de mortadela e um senhor tentando votar com o cartão fidelidade da farmácia.'; } },
    { t: 'Anular e reclamar o resto do ano', fx: () => { B.stat('hap', -1); return 'Você anulou e passou quatro anos dizendo "eu avisei". Ninguém pediu, mas você disse.'; } }
  ]
}), { cd: 4 });

B.ev({
  id: 'a_protesto', min: 18, max: 70, p: 0.03,
  setup: () => ({ m: B.pick(['o aumento da passagem', 'o fim do pão de queijo na merenda', 'a falta de sombra nos pontos de ônibus', 'o preço do ingresso do show de sertanejo']) }),
  icon: '🪧', title: 'Protesto na avenida',
  text: (G, c) => `Tem protesto na avenida contra ${c.m}.`,
  choices: [
    { t: 'Ir com um cartaz criativo', fx: () => { B.stat('karma', 2); if (B.chance(0.3)) { B.followers(B.rand(500, 8000)); B.fame(1); B.stat('hap', 6); return { t: 'Seu cartaz "TÁ CARO ATÉ PRA SONHAR" virou foto de capa dos jornais.', c: 'good' }; } B.stat('hap', 4); return `Você marchou, gritou e voltou rouc${B.o()}. Sentiu que fez parte de algo.`; } },
    { t: 'Vender água e picolé', cond: G => B.comum(G), fx: () => { const v = P(300); B.money(v); return `Você faturou ${R$(v)}. O empreendedorismo agradece a democracia.`; } },
    { t: 'Acompanhar pela TV', fx: () => 'Você acompanhou tudo do sofá, gritando as palavras de ordem. Um vizinho respondeu da janela dele.' }
  ]
});

B.ev({
  id: 'a_vereador', min: 35, max: 70, p: 0.02,
  icon: '🎤', title: 'Candidatura',
  text: () => `Os vizinhos insistem: "Você devia se candidatar a ${B.g('vereador', 'vereadora')}! Fala bem, conhece todo mundo e tem um apelido ótimo pra urna."`,
  choices: [
    { t: () => `Candidatar-se com jingle de forró (${R$(P(5000))})`, cond: () => B.cash() >= P(5000), fx: G => { B.money(-P(5000)); if (B.chance((B.trait('carismatico') ? 0.45 : 0.2) + (G.fame || 0) / 200)) { B.setFlag('a_vereador', G.year); B.fame(6); B.stat('hap', 10); B.memory('Eleit' + B.o() + ' vereador' + B.g('', 'a'), '🏛️'); return { t: `Eleit${B.o()}! Seu jingle grudou na cidade inteira. Primeiro projeto de lei: feriado municipal do pão de queijo.`, c: 'good' }; } B.stat('hap', -6); return { t: 'Você teve 312 votos. Sua família tem 40 pessoas. Faça as contas e chore.', c: 'bad' }; } },
    { t: 'Apoiar outro candidato', fx: () => { B.stat('hap', -1); return 'Você fez campanha pro vizinho. Ele ganhou e nunca mais respondeu suas mensagens.'; } },
    { t: 'Nem pensar', fx: () => { B.stat('hap', 1); return 'Você recusou. Política é esporte de contato e você prefere xadrez.'; } }
  ]
});

// ======================================================================
// ASSALTO, SORTE E AZAR
// ======================================================================

B.ev({
  id: 'a_assalto', min: 18, max: 85, p: 0.03, once: false,
  icon: '🦹', title: 'Assalto',
  text: 'Na volta pra casa, um sujeito encostou com a mão no bolso do casaco: "Perdeu! Passa o celular!"',
  choices: [
    { t: 'Entregar o celular', fx: G => { B.money(-Math.max(P(200), Math.min(P(2500), Math.round(Math.max(0, B.cash()) * 0.6)))); B.stat('hap', -6); B.setFlag('a_assaltado', G.year); return { t: 'Você entregou o celular e a capinha de gatinho. Doeu mais a capinha.', c: 'bad' }; } },
    { t: 'Correr', fx: G => { if (B.chance(B.trait('atleta') ? 0.7 : 0.45)) { B.stat('hap', 2); B.stat('hea', -1); return 'Você correu como nunca correu em aula de Educação Física. O assaltante desistiu na segunda quadra.'; } B.money(-Math.max(P(200), Math.min(P(2500), Math.round(Math.max(0, B.cash()) * 0.6)))); B.stat('hea', -5); B.setFlag('a_assaltado', G.year); return { t: 'Você tropeçou num buraco da calçada (aquele que a prefeitura prometeu tapar). Perdeu o celular e o orgulho.', c: 'bad' }; } },
    { t: 'Reagir', sub: 'péssima ideia', fx: G => { if (B.skill('luta') >= 50 || (B.trait('encrenqueiro') && B.chance(0.4))) { B.stat('hap', 8); B.fame(1); B.followers(B.rand(100, 3000)); return { t: 'Você aplicou um golpe digno de filme de ação. O assaltante fugiu e a rua inteira aplaudiu.', c: 'good' }; } B.stat('hea', -15); B.money(-Math.max(P(200), Math.min(P(2500), Math.round(Math.max(0, B.cash()) * 0.6)))); B.setFlag('a_assaltado', G.year); return { t: 'Péssima ideia. Você levou um sopapo, perdeu o celular e passou a noite no posto de saúde.', c: 'bad' }; } },
    { t: 'Chorar suas dívidas pro ladrão', fx: G => { if (B.chance(B.trait('malandro') ? 0.7 : 0.3)) { B.money(P(10)); B.stat('hap', 4); return { t: 'Você mostrou a tela trincada e listou seus boletos. O assaltante ficou com pena e te deu dinheiro pro ônibus.', c: 'good' }; } B.money(-Math.max(P(200), Math.min(P(2500), Math.round(Math.max(0, B.cash()) * 0.6)))); B.setFlag('a_assaltado', G.year); return { t: 'Ele não se comoveu. Levou o celular e ainda riu da sua tela trincada.', c: 'bad' }; } }
  ]
});

B.evCap(B.ev({
  id: 'a_pombo', min: 18, max: 95, p: 0.04, once: false,
  icon: '🐦', title: 'Presente do céu',
  fx: G => { if (B.chance(sorte(0.3))) { const v = P(B.rand(100, 500)); B.money(v); return { t: `Um pombo acertou sua cabeça em cheio. Dizem que dá sorte, e deu: no mesmo dia você ganhou ${R$(v)} numa raspadinha.`, c: 'good' }; } B.stat('hap', -2);
    const L = ['Um pombo fez pontaria certeira no seu ombro, de camisa branca. A sorte deve estar atrasada.', 'Um pombo acertou o seu sorvete. Bem no meio. Você ficou olhando pro céu como quem pede explicação.', 'Na praça, um pombo pousou na sua cabeça e ficou. Tiraram foto. Você virou figurinha no grupo do bairro.'];
    if (G.me.age < 65 && !G.flags.retired) L.push(G.job ? 'Um pombo acertou sua cabeça bem no dia da reunião com o chefe. Dizem que dá sorte. Não deu.' : 'Um pombo acertou sua cabeça bem no dia da entrevista. Dizem que dá sorte. Não deu.');
    return B.pick(L); }
}), { cd: 10, max: 2 });

B.evCap(B.ev({
  id: 'a_guarda_chuva', min: 18, max: 95, p: 0.04, once: false,
  icon: '☔', title: 'Lei de Murphy',
  fx: () => { B.stat('hap', B.trait('azarado') ? -3 : -1); return B.freshPick('a_guarda_chuva', [
    'Você saiu sem guarda-chuva pela primeira vez no mês. Caiu o maior temporal do ano.',
    'O pão caiu com a manteiga pra baixo. No tapete novo. Na frente da visita.',
    'Você trocou de fila no mercado porque a outra andava mais rápido. A sua travou na hora. Sempre trava.',
    'Você lavou o carro de manhã. À tarde choveu barro. Barro mesmo, com folha.',
    'Você achou o controle remoto no último lugar onde procurou. Claro: depois de achar, ninguém continua procurando.',
    'A sua senha do banco bloqueou bem no dia de pagar o boleto. O atendimento automático te ofereceu "outras opções". Nenhuma era a sua.'
  ]); }
}), { cd: 8, max: 3 });

// ======================================================================
// MEIA-IDADE, AMIZADES E VIDA SOCIAL
// ======================================================================

B.ev({
  id: 'a_crise_meia_idade', min: 40, max: 55, p: 0.08, cond: G => G.evDone.w_meiaidade == null,
  icon: '🏍️', title: 'Crise de meia-idade',
  text: () => `Você se olhou no espelho e pensou: "Quem é ${B.g('esse adulto', 'essa adulta')}? Onde foram parar os meus 20 anos?" A crise de meia-idade chegou sem bater.`,
  choices: [
    { t: () => `Comprar um conversível vermelho (${R$(P(60000))})`, cond: () => B.cash() >= P(60000), fx: () => { const v = P(60000); B.money(-v); B.addItem({ kind: 'carro', name: 'Conversível vermelho da crise', icon: '🏎️', value: v }); B.stat('hap', 12); B.setFlag('a_crise', 'carro'); return { t: 'O conversível não cabe na garagem e a primeira multa veio no dia 2. ' + B.g('Mas que vento no cabelo que sobrou!', 'Mas que vento no cabelo!'), c: 'good' }; } },
    { t: 'Montar uma banda de rock com os amigos', fx: () => { B.skill('bateria', 5); B.stat('hap', 10); B.setFlag('a_crise', 'banda'); return 'A banda "Os Boletos" ensaia toda quinta na garagem. Já tocou em dois aniversários e num velório, por engano.'; } },
    { t: () => `Saltar de paraquedas (${R$(P(1200))})`, sub: 'adrenalina', cond: () => B.cash() >= P(1200), fx: () => { B.money(-P(1200)); B.setFlag('a_crise', 'paraquedas'); if (B.chance(0.004)) { B.die('salto de paraquedas na crise de meia-idade'); return { t: 'O paraquedas abriu. Só que tarde demais.', c: 'bad' }; } B.stat('hap', 15); B.memory('Saltou de paraquedas', '🪂'); return { t: 'Você pulou de um avião gritando todos os palavrões que conhece. Voltou se sentindo com 25 anos. Por uns dias.', c: 'good' }; } },
    { t: 'Aceitar a idade com sabedoria', fx: () => { B.stat('hap', 5); B.stat('int', 2); B.setFlag('a_crise', 'paz'); return 'Você comprou um chinelo ortopédico e se sentiu em paz. A maturidade é confortável.'; } }
  ]
});

B.ev({
  id: 'a_food_truck', min: 30, max: 58, p: 0.03,
  icon: '🚚', dx: 'A ideia do food truck', title: 'A ideia do século',
  text: 'Você teve a ideia do século: um food truck de coxinha gourmet com recheios exóticos. Coxinha de feijoada. Coxinha de açaí. Coxinha de coxinha.',
  choices: [
    { t: () => `Largar tudo e investir (${R$(P(40000))})`, cond: () => B.cash() >= P(40000), fx: G => { B.money(-P(40000)); if (B.hasJob()) largarEmprego(); if (B.chance(sorte(0.35) + B.skill('culinaria') / 200)) { const v = P(120000); B.money(v); B.stat('hap', 15); B.setFlag('a_foodtruck', 'sucesso'); B.memory('Abriu um food truck de coxinha gourmet', '🚚'); return { t: `Sucesso absoluto! Fila na porta e ${R$(v)} de faturamento. A coxinha de feijoada virou patrimônio do bairro.`, c: 'good' }; } B.money(P(8000)); B.stat('hap', -10); B.setFlag('a_foodtruck', 'falido'); return { t: 'A coxinha de açaí não pegou. O food truck foi vendido pra um dentista, que agora atende no estacionamento.', c: 'bad' }; } },
    { t: () => `Testar nos fins de semana (${R$(P(5000))})`, cond: () => B.cash() >= P(5000), fx: () => { B.money(-P(5000)); B.skill('culinaria', 4); if (B.chance(0.55)) { const v = P(12000); B.money(v); B.setFlag('a_foodtruck', 'feira'); return { t: `Sucesso na feira do bairro! Lucro de ${R$(v)} e a coxinha de feijoada esgota todo domingo.`, c: 'good' }; } B.stat('hea', -2); return 'Você vendeu sete coxinhas em três meses e comeu as outras 400.'; } },
    { t: 'Deixar a ideia na gaveta', fx: () => { B.stat('hap', -2); return 'Dois anos depois, alguém abriu exatamente o mesmo food truck e ficou rico. Você viu no jornal.'; } }
  ]
});

B.ev({
  id: 'a_volta_estudar', min: 35, max: 60, p: 0.03,
  cond: () => !B.inSchool(),
  icon: '📚', title: 'De volta aos estudos',
  text: 'Um anúncio na sua tela: "Faculdade EAD: realize seu sonho de pijama!". A ideia de voltar a estudar bateu forte.',
  choices: [
    { t: () => `Fazer a matrícula (${R$(P(6000))})`, cond: () => B.cash() >= P(6000), fx: G => { B.money(-P(6000)); B.stat('int', 6); B.stat('hap', 5); B.setFlag('a_ead', G.year); return { t: 'Você assiste às aulas no ônibus e faz prova no intervalo do almoço. A cabeça está voando de novo.', c: 'good' }; } },
    { t: 'Fazer cursos gratuitos online', fx: () => { B.stat('int', 3); return 'Você se inscreveu em 14 cursos gratuitos e tem 14 certificados em PDF. Concluiu dois.'; } },
    { t: 'Deixar pra próxima encarnação', fx: () => 'Talvez na próxima vida. Nesta você já tem boletos suficientes.' }
  ]
});

B.ev({
  id: 'a_reencontro_turma', min: 30, max: 80, p: 0.04,
  // um reencontro de turma por vida (há versões em relations.js e world.js)
  cond: G => !B.flag('dropout') && B.eduLevel() >= 2 && G.evDone.rl_reencontro_turma == null && G.evDone.w_reencontro_turma == null && !(B.sys.exterior && B.sys.exterior.imig(G)),
  setup: G => (G.evDone.rl_reencontro_turma != null || G.evDone.w_reencontro_turma != null || G.evDone.md_turma_1 != null ? null : {}),
  icon: '📸', title: 'Reencontro da turma',
  text: 'Criaram o grupo "Turma do 3º B — REENCONTRO!!!". Vai ter festa num salão alugado e foto oficial na escadaria.',
  choices: [
    { t: 'Ir e exagerar as conquistas', fx: () => { if (B.chance(B.trait('malandro') ? 0.7 : 0.4)) { B.stat('hap', 6); return `Você disse que é "${B.g('empreendedor', 'empreendedora')} do ramo de soluções". Ninguém entendeu, todo mundo se impressionou.`; } B.stat('hap', -6); return { t: B.hasJob() ? 'Um ex-colega trabalha no mesmo lugar que você e desmentiu tudo ao vivo, com detalhes.' : 'Um ex-colega mora na sua rua e desmentiu tudo ao vivo, com detalhes.', c: 'bad' }; } },
    { t: () => `Ir e ser sincer${B.o()}`, fx: () => { B.stat('hap', 6); if (B.chance(0.3)) { const g = B.pick(['m', 'f']); const f = B.newNpc({ rel: 'amigo', g, age: B.age(), bond: 65 }); return { t: `Você reencontrou ${B.first(f)}, ${B.gp(f, 'seu colega', 'sua colega')} de carteira, e a amizade voltou como se nunca tivesse parado.`, c: 'good' }; } return 'Vocês riram das fotos antigas, viram quem ficou careca e descobriram que o valentão da turma virou professor de yoga.'; } },
    { t: 'Não ir e stalkear as fotos depois', fx: () => { B.stat('hap', 1); return 'Você viu todas as fotos no dia seguinte. Feliz por não ter ido e triste por não ter ido. Ao mesmo tempo.'; } }
  ]
});

B.ev({
  id: 'a_amigos_sumiram', min: 32, max: 70, p: 0.04,
  cond: () => B.friends().length > 0,
  icon: '📵', title: 'Amizades no automático',
  fx: () => { B.friends().forEach(f => B.bond(f, -3)); B.stat('hap', -3); return 'Você percebeu que agora só fala com seus amigos em aniversário, com um "parabéns, tudo de bom 🎉" no automático.'; }
});

B.ev({
  id: 'a_amigo_exterior', min: 30, max: 60, p: 0.04,
  setup: () => { const G = B.G, H = B.sys.home, f = amigo(x => !H || !H.perto || H.perto(G, x)); return f ? { f, l: B.pick([['PT', 'pra Portugal'], ['CA', 'pro Canadá'], ['IE', 'pra Irlanda'], ['JP', 'pro Japão']].filter(x => x[0] !== G.country))[1] } : null; }, // ninguém se muda para o país onde você já mora
  icon: '🛫', dx: 'Despedida de quem vai para o exterior', title: 'Despedida',
  text: (G, c) => `${Quem(c.f)} vai se mudar ${c.l} de vez. A despedida é sábado.`,
  choices: [
    { t: 'Organizar uma despedida épica', cond: () => B.cash() >= P(500), fx: (G, c) => { B.money(-P(500)); B.bond(c.f, 10); B.stat('hap', 4); return { t: `Teve faixa, bolo e todo mundo chorando no karaokê. ${B.first(c.f)} levou um pedaço de você na mala. E sua blusa preferida.`, c: 'good' }; } },
    { t: 'Prometer visitar', fx: (G, c) => { B.bond(c.f, 5); B.setFlag('a_promessa_visita', c.f.id); return `Você prometeu visitar "ano que vem". ${B.gpar(c.f, 'Os dois', 'As duas')} sabem que esse ano que vem é elástico.`; } },
    { t: () => `Ficar chatead${B.o()} e não ir`, fx: (G, c) => { B.bond(c.f, -12); B.stat('hap', -4); return { t: 'Você não foi. Depois viu as fotos da despedida e se arrependeu em 4K.', c: 'bad' }; } }
  ]
});

B.ev({
  id: 'a_churrasco', min: 18, max: 85, p: 0.05, once: false,
  icon: '🍖', title: 'Responsável pela churrasqueira',
  text: 'Churrasco de domingo e, por algum motivo, te colocaram na churrasqueira. Todos os tios estão observando, de braços cruzados.',
  choices: [
    { t: () => `Caprichar na picanha (${R$(P(250))})`, cond: () => B.cash() >= P(250), fx: () => { B.money(-P(250)); B.skill('culinaria', 2); if (B.chance(0.55 + B.skill('culinaria') / 250)) { B.stat('hap', 8); B.setFlag('a_mestre_churrasco'); return { t: `A picanha ficou no ponto. Um tio derramou uma lágrima. Você agora é ${B.g('o mestre', 'a mestra')} da brasa.`, c: 'good' }; } B.stat('hap', -5); return { t: 'Você queimou a picanha. Os tios vão comentar isso até o fim dos tempos.', c: 'bad' }; } },
    { t: 'Só linguiça e pão de alho', fx: () => { B.stat('hap', 4); return 'Linguiça e pão de alho: o básico que nunca falha. Ninguém reclamou, ninguém lembrou.'; } },
    { t: 'Passar o espeto pro tio', fx: () => { B.stat('hap', 2); return 'O tio assumiu, contou a mesma história de trinta anos atrás e fez a melhor carne do ano. Você ficou com a farofa.'; } }
  ]
});

B.ev({
  id: 'a_balada_open_bar', min: 18, max: 30, p: 0.06, once: false,
  setup: () => ({ v: P(150) }),
  icon: '🪩', title: 'Festa open bar',
  text: (G, c) => `Festa open bar! Ingresso: ${R$(c.v)}. Promessa: "a melhor noite da sua vida". Realidade: veremos.`,
  choices: [
    { t: 'Beber com moderação', fx: (G, c) => { B.money(-c.v); B.stat('hap', 6); return 'Você dançou, riu e lembrou de tudo no dia seguinte. Raridade científica.'; } },
    { t: 'Ir com tudo', fx: (G, c) => { B.money(-c.v); B.stat('hap', 4); B.stat('hea', -6); B.incFlag('a_ressacas'); return B.chance(0.3) ? { t: 'Você acordou num banco de praça vestindo uma fantasia de abacaxi. Ninguém sabe de onde veio a fantasia.', c: 'bad' } : { t: 'Ressaca bíblica. Você jurou nunca mais beber. Juramento válido até sexta.', c: 'bad' }; } },
    { t: 'Ficar no refri e cuidar da galera', fx: () => { B.stat('karma', 4); B.stat('hap', 2); return 'Você ficou no refrigerante e despachou seis amigos pra casa em segurança. Um deles declarou amor eterno ao motorista do Ubobo.'; } }
  ]
});

B.ev({
  id: 'a_tatuagem', min: 18, max: 35, p: 0.04,
  icon: '🖋️', title: 'Tatuagem de impulso',
  text: 'Sábado à tarde, estúdio de tatuagem com promoção relâmpago. Você sente o impulso.',
  choices: [
    { t: 'Uma frase em mandarim', cond: () => B.cash() >= P(300), fx: () => { B.money(-P(300)); B.setFlag('a_tatuagem', 'mandarim'); return 'Anos depois, um turista te informou que a frase significa "frango xadrez, porção média".'; } },
    { t: 'O nome do seu amor', cond: () => !!B.partner(), fx: () => { const p = B.partner(); B.money(-P(300)); B.bond(p, 10); B.setFlag('a_tatuagem', 'nome'); return `Ficou lindo e ${B.first(p)} chorou de emoção. Dizem que dá azar, então agora você fica nervos${B.o()} a cada DR.`; } },
    { t: 'Um desenho minimalista', cond: () => B.cash() >= P(300), fx: () => { B.money(-P(300)); B.stat('look', 3); B.stat('hap', 4); B.setFlag('a_tatuagem', 'mini'); return { t: 'Um raminho de alecrim no pulso. Discreto, elegante e não cheira a nada.', c: 'good' }; } },
    { t: 'Desistir na cadeira', fx: () => { B.stat('hap', -1); return 'Você sentou, viu a agulha e lembrou de um compromisso urgente: continuar sem agulha.'; } }
  ]
});

B.ev({
  id: 'a_primeiro_ape', min: 18, max: 28, p: 0.08,
  cond: G => !B.flag('a_morou_sozinho') && !B.flag('movedOut') && !G.home && !G.rent && B.parents().some(p => !p.away) && B.comum(G),
  icon: '🔑', title: 'Sair da casa dos pais',
  text: 'Chegou a hora de pensar em sair de casa. Os anúncios chamam de "aconchegante" um apê de 18 m² com o vaso sanitário dentro do box.',
  choices: [
    { t: () => `Alugar uma quitinete sozinh${B.o()}`, cond: G => !!G.job && !!B.sys.career && B.sys.career.salary(G) >= P(28000), fx: G => { B.money(-P(6000)); B.stat('hap', 10); B.setFlag('a_morou_sozinho', G.year); if (!G.home && !G.rent) { G.rent = { name: 'Quitinete', cost: 9000 }; B.setFlag('movedOut'); } B.memory('Saiu da casa dos pais', '🔑'); return { t: 'Liberdade! Você jantou cereal por três semanas seguidas e foi feliz.', c: 'good' }; } },
    { t: 'Dividir apê com amigos', cond: G => (!!G.job || B.netWorth(G) > P(30000)) && !B.npcs(['noivo', 'conjuge']).length, fx: G => { B.money(-P(3000)); B.stat('hap', 6); B.setFlag('a_morou_sozinho', G.year); B.setFlag('a_republica'); if (!G.home && !G.rent) { G.rent = { name: 'República', cost: 7000 }; B.setFlag('movedOut'); } return 'Dividir apê é assim: alguém sempre come seu iogurte, mas alguém sempre tem carregador.'; } },
    { t: 'Ficar e juntar dinheiro', fx: () => { const v = P(4000); B.money(v); B.stat('hap', -3); B.parents().filter(p => !p.away).forEach(p => B.bond(p, 3)); return `Você economizou ${R$(v)}. Em troca, ainda ouve "vai sair com essa roupa?" toda vez.`; } },
    { t: 'Só visitar, para ver como é', cond: G => !G.job, fx: () => { B.stat('hap', 2); return 'Você visitou três. No último, o corretor abriu a geladeira para mostrar a vista. Você voltou para casa e achou o seu quarto enorme.'; } }
  ]
});

B.ev({
  id: 'a_republica', min: 18, max: 30, p: 0.08, once: false,
  cond: () => !!B.flag('a_republica'),
  icon: '🍽️', title: 'Vida em república',
  fx: () => { B.stat('hap', B.pick([-2, -1, 2])); return B.pick([
    'Alguém da república deixou uma panela de molho na pia tanto tempo que ela desenvolveu consciência própria.',
    'A república fez uma reunião de três horas sobre de quem é a vez de comprar papel higiênico. Ninguém comprou.',
    'Você chegou em casa e havia um desconhecido dormindo no sofá. Ninguém sabe quem convidou. Ele fez café pra todo mundo.'
  ]); }
});

B.ev({
  id: 'a_bootcamp', min: 18, max: 40, p: 0.03,
  icon: '💻', title: 'Vire dev em 12 semanas',
  text: 'Um anúncio promete: "Vire programador em 12 semanas e ganhe em dólar de pijama!" A pessoa do vídeo está numa lancha.',
  choices: [
    { t: () => `Fazer o bootcamp (${R$(P(4000))})`, cond: () => B.cash() >= P(4000), fx: () => { B.money(-P(4000)); B.skill('programacao', B.trait('genio') ? 15 : 10); B.stat('int', 3); B.setFlag('a_bootcamp'); return 'Doze semanas depois, você sabe centralizar uma div. Às vezes. Já é mais que muita gente.'; } },
    { t: () => `Aprender sozinh${B.o()} com vídeos`, fx: () => { B.skill('programacao', 4); return 'Você assistiu 80 horas de tutorial e escreveu um programa que imprime "Olá, mundo" em vermelho. Orgulho.'; } },
    { t: 'Desconfiar da lancha', fx: () => { B.stat('int', 1); return 'Você investigou: a lancha era alugada por hora. A pessoa do vídeo também.'; } }
  ]
});

// ======================================================================
// TERCEIRA IDADE
// ======================================================================

B.ev({
  id: 'a_netos_visita', min: 60, max: 100, p: 0.07, once: false,
  setup: () => { const n = netoEntre(3, 14); return n ? { n } : null; },
  icon: '🧸', title: (G, c) => B.gp(c.n, 'Fim de semana com o neto', 'Fim de semana com a neta'),
  text: (G, c) => `${B.first(c.n)} veio passar o fim de semana na sua casa. Os pais deixaram uma lista: "sem doce, sem tela, dormir às 21h".`,
  choices: [
    { t: 'Ignorar todas as regras', fx: (G, c) => { B.bond(c.n, 12); B.stat('hap', 8); return { t: `Bolo no café, desenho até meia-noite e refrigerante no jantar. Os pais ficaram furiosos. ${B.first(c.n)} te declarou "${B.g('melhor vovô', 'melhor vovó')} do universo".`, c: 'good' }; } },
    { t: 'Contar histórias da sua juventude', fx: (G, c) => { B.bond(c.n, 5); return B.chance(0.5) ? `${B.first(c.n)} ouviu tudo de olhos arregalados, principalmente a parte (inventada) em que você enfrentou uma onça.` : `${B.first(c.n)} dormiu no meio da história. Você terminou de contar pro abajur.`; } },
    { t: 'Ensinar truco', fx: (G, c) => { B.bond(c.n, 8); B.stat('hap', 4); B.setFlag('a_ensinou_truco'); return `Em duas horas, ${B.first(c.n)} já gritava "TRUCO!" e blefava melhor que você. Os pais receberam de volta uma criança que não pisca.`; } }
  ]
});

B.evCap(B.ev({
  id: 'a_bom_dia_flores', min: 60, max: 110, p: 0.03, once: false,
  icon: '🌹', title: 'Bom dia, grupo!',
  fx: () => { B.stat('hap', 2); return B.pick([
    'Você mandou "Bom dia! 🌹 Que Deus abençoe sua quarta-feira" com glitter dourado em 12 grupos. Era sábado.',
    'Você mandou um áudio de 6 minutos no grupo da família só pra dizer "ok". Os primeiros 4 minutos foram você procurando o botão.',
    `Você compartilhou uma imagem de pôr do sol com a frase "Gratidão" e ${B.rand(15, 60)} pessoas responderam "Amém". Ninguém sabe por quê.`
  ]); }
}), { cd: 6, max: 2 });

B.ev({
  id: 'a_celular_idoso', min: 60, max: 100, p: 0.05,
  icon: '📱', title: 'Celular novo',
  text: 'A família te deu um celular novo de presente. Não tem botão nem tela, e a caixa garante que ele “já sabe o que você quer”. Você queria ligar para a farmácia.',
  choices: [
    { t: () => `Aprender sozinh${B.o()}`, fx: () => { B.stat('int', 3); if (B.chance(0.5)) { B.setFlag('a_idoso_digital'); return { t: 'Em uma semana vocês se entenderam. Ele liga para a farmácia antes de você tossir. Você passou a tossir baixo.', c: 'good' }; } B.money(-P(300)); return 'Ele ligou para a Indonésia, por conta própria. Atendeu uma senhora com o mesmo aparelho e o mesmo problema. Vocês se despediram depois de vinte minutos, e a conta veio.'; } },
    { t: 'Pedir ajuda pros mais novos', fx: () => { const n = B.pick(B.npcs(['neto', 'filho'])); if (n) B.bond(n, 5); B.stat('hap', 3); return 'Configuraram tudo em três minutos e deixaram um joguinho de fazendinha. Você acorda às quatro por causa das vacas.'; } },
    { t: 'Usar só como lanterna', fx: () => { B.stat('hap', 2); return 'É a lanterna mais cara da história da família. Funciona muito bem.'; } }
  ]
});

B.evCap(B.ev({
  id: 'a_fila_preferencial', min: 60, max: 110, p: 0.06, once: false,
  icon: '🎫', title: 'Fila preferencial',
  fx: () => { B.stat('hap', 3); return B.freshPick('a_fila_preferencial', [
    'Você usou a fila preferencial do banco com orgulho e ainda explicou pra um jovem de 30 anos que "isso aqui é direito conquistado".',
    'No mercado, a fila preferencial tinha cinco idosos e você. Vocês conversaram tanto que ninguém lembrou de passar as compras.',
    'Você pegou a vaga preferencial do estacionamento pela primeira vez e tirou foto do carro estacionado. Mandou pro grupo da família.',
    'Na lotérica, um rapaz tentou furar a fila preferencial. Você só levantou a sobrancelha. Ele voltou pro fim da fila sem dizer nada.'
  ]); }
}), { cd: 10, max: 2 });

B.ev({
  id: 'a_central_falsa', min: 60, max: 100, p: 0.05,
  setup: () => ({ v: P(4999) }),
  icon: '🏦', title: '"Central do banco"',
  text: (G, c) => `Ligação: "Aqui é da central de segurança do seu banco. Detectamos uma compra de ${R$(c.v)} numa loja de eletrônicos. Pra cancelar, preciso da sua senha."`,
  choices: [
    { t: 'Passar os dados pra cancelar', fx: () => { const v = Math.min(P(6000), Math.max(P(50), Math.round(B.cash() * 0.9))); B.money(-v); B.stat('hap', -10); B.incFlag('a_golpes_caidos'); return { t: `Era golpe. A "central" sumiu com ${R$(v)}. O banco de verdade ligou na semana seguinte, e você não quis nem dizer bom dia.`, c: 'bad' }; } },
    { t: 'Desligar e ligar pro banco', fx: () => { B.stat('hap', 2); B.stat('int', 1); return { t: 'Você ligou pro número do cartão e o banco confirmou: golpe. Você deu aula de esperteza no grupo da família.', c: 'good' }; } },
    { t: 'Enrolar o golpista por uma hora', fx: () => { B.stat('hap', 6); return 'Você contou a história da sua vida desde a infância, incluindo três receitas de bolo. A central do banco pediu para repetir a de fubá.'; } }
  ]
});

B.ev({
  id: 'a_baile', min: 60, max: 95, p: 0.05, once: false,
  icon: '🪗', title: 'Baile da terceira idade',
  text: 'Sábado tem baile da terceira idade no clube. A banda toca de bolero a forró e o salão ferve.',
  choices: [
    { t: 'Dançar a noite toda', fx: () => { B.skill('danca', 3); if (B.chance(0.2)) { B.stat('hea', -4); B.stat('hap', 4); return 'Você travou a coluna no meio de um xote. O par continuou dançando em volta, para ninguém perceber.'; } B.stat('hea', 3); B.stat('hap', 8); return { t: `Você foi ${B.g('o rei', 'a rainha')} da pista! Três pessoas pediram seu telefone.`, c: 'good' }; } },
    { t: 'Procurar um par', cond: () => !B.partner(), fx: () => { if (B.chance(B.trait('romantico') ? 0.6 : 0.35)) { const n = novoAmor(); B.stat('hap', 12); return { t: `Você conheceu ${B.first(n)} na fila do ponche. Dançaram juntinhos e marcaram de se ver na hidroginástica.`, c: 'good' }; } B.stat('hap', 4); return 'Não arrumou par, mas arrumou uma dupla de dominó e uma receita de licor de jabuticaba.'; } },
    { t: 'Ficar na mesa comentando os looks', fx: () => { B.stat('hap', 5); return 'Você e a turma da mesa 7 analisaram cada roupa do salão. A mesa 8 estava analisando a de vocês.'; } }
  ]
});

B.ev({
  id: 'a_hidroginastica', min: 60, max: 95, p: 0.05,
  cond: G => !(G.sn && G.sn.n && G.sn.n.hidro), // quem já faz hidro pelo menu Melhor idade não "descobre" a turma nova
  icon: '🏊', title: 'Hidroginástica',
  text: 'Abriu turma de hidroginástica no bairro. O professor tem 23 anos e muita, muita animação.',
  choices: [
    { t: 'Entrar com tudo', fx: () => { B.stat('hea', 8); B.stat('hap', 5); B.setFlag('a_hidro'); return { t: `Você virou ${B.g('o aluno mais animado', 'a aluna mais animada')} da turma. O macarrão de piscina já tem seu nome escrito.`, c: 'good' }; } },
    { t: 'Ficar na borda fofocando', fx: () => { B.stat('hap', 6); B.stat('hea', 2); return 'Você entrou na água até a cintura e passou a aula atualizando as fofocas do bairro. Exercício pras cordas vocais.'; } },
    { t: 'Recusar: água é fria', fx: () => 'Você ficou em casa. A água estava quentinha, disseram depois.' }
  ]
});

B.ev({
  id: 'a_queda_banheiro', min: 65, max: 110, p: 0.04, once: false,
  icon: '🚿', dx: 'O tombo no banheiro', title: 'Piso liso',
  text: () => `Você escorregou no banheiro e caiu sentad${B.o()}. Ficou uns minutos no chão refletindo sobre a vida e sobre o piso liso.`,
  choices: [
    { t: 'Ir ao médico', fx: () => { if (!B.hasDisease('osteoporose') && B.chance(0.3)) { B.disease('osteoporose'); return 'O médico pediu exames e achou osteoporose, no começo. Receitou cálcio, sol e um par de chinelos com marcha.'; } B.stat('hea', 2); return 'Só um roxo. O médico receitou cuidado e um tapete antiderrapante.'; } },
    { t: 'Dizer que não foi nada', fx: () => { B.stat('hea', -8); return { t: 'Você passou um mês andando de lado e dizendo que era o piso da rua. Quando a moça da farmácia perguntou, o quadril respondeu primeiro, com um estalo.', c: 'bad' }; } },
    { t: () => `Instalar barras de apoio (${R$(P(500))})`, cond: () => B.cash() >= P(500), fx: () => { B.money(-P(500)); B.stat('hea', 3); return { t: 'Banheiro reformado com barras de apoio. Parece banheiro de hotel. De hotel-hospital, mas de hotel.', c: 'good' }; } }
  ]
});

B.evCap(B.ev({
  id: 'a_oculos_cabeca', min: 60, max: 110, p: 0.06, once: false,
  icon: '👓', title: 'Cadê?',
  fx: () => B.pick([
    'Você passou 40 minutos procurando os óculos. Estavam na sua cabeça.',
    'Você procurou o celular pela casa toda enquanto falava nele.',
    'Você foi até a cozinha, parou e esqueceu o que ia fazer. Voltou pra sala e lembrou. Voltou pra cozinha e esqueceu de novo.'
  ])
}), { cd: 5, max: 3 });

B.ev({
  id: 'a_catarata', min: 62, max: 100, p: 0.04,
  cond: G => !B.hasDisease('catarata') && !(G.dh && G.dh.catarata),
  icon: '🌫️', title: 'Vista embaçada',
  fx: () => { B.disease('catarata'); return B.freshPick('a_cata', ['O oftalmologista explicou por que você cumprimentava postes e chamava o cabideiro de "doutor".', 'Você reclamou que a novela andava com muita neblina. O oftalmologista explicou que a novela estava ótima.', 'Você deu bom-dia a três manequins antes de marcar a consulta. O oftalmologista perguntou se eles responderam.', 'A luz do poste ganhou uma auréola, e você achou bonito. O oftalmologista achou outra coisa.']); }
});

B.ev({
  id: 'a_excursao', min: 60, max: 92, p: 0.05,
  setup: () => ({ l: B.pick(['Caldas Novas', 'Poços de Caldas', 'Águas de Lindóia', 'Aparecida']) }),
  icon: '🚌', title: 'Excursão da paróquia',
  text: (G, c) => `A paróquia está organizando uma excursão de ônibus pra ${c.l}. Saída às 4h da manhã.`,
  choices: [
    { t: () => `Ir e puxar a cantoria no ônibus (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); B.stat('hap', 12); B.setFlag('a_excursao'); return { t: `Você puxou "Saudade de Rodoviária" às 4h15 e não parou mais. Eleit${B.o()} ${B.g('animador', 'animadora')} oficial das excursões.`, c: 'good' }; } },
    { t: () => `Ir e dormir a viagem toda (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); B.stat('hea', 4); B.stat('hap', 6); return `Você dormiu ida e volta, babou no ombro do vizinho de poltrona e voltou renovad${B.o()}.`; } },
    { t: 'Ficar em casa', fx: () => { B.stat('hap', -2); return 'Você ficou. A excursão voltou com 47 fotos, três namoros novos e uma história envolvendo um bode.'; } }
  ]
});

B.ev({
  id: 'a_live_queixo', min: 62, max: 100, p: 0.03,
  icon: '📹', title: 'Live acidental',
  fx: () => { B.followers(B.rand(1000, 8000)); B.stat('hap', 3); return { t: `Você tentou fazer uma chamada de vídeo e acabou fazendo uma live de 40 minutos mostrando só seu queixo e o teto. Três mil pessoas assistiram. Você virou "${B.g('o Vovô', 'a Vovó')} do Queixo".`, c: 'good' }; }
});

B.ev({
  id: 'a_conselho_ponto', min: 60, max: 100, p: 0.04,
  icon: '🚏', title: 'Conselho no ponto de ônibus',
  text: 'No ponto de ônibus, um jovem desabafou que não sabe o que fazer da vida e te pediu um conselho.',
  choices: [
    { t: 'Dar um conselho sábio', fx: () => { B.stat('karma', 5); B.stat('hap', 4); return { t: 'Você disse: "Faça o que te deixa em paz, e beba água." O jovem se emocionou. Talvez você tenha mudado uma vida.', c: 'good' }; } },
    { t: 'Dar um conselho absurdo', fx: () => { B.stat('hap', 5); return '"Invista em pilha. Vai voltar." O jovem anotou tudo. Daqui a dez anos, ou ele fica rico ou vem te procurar.'; } },
    { t: 'Contar a história da sua vida desde o começo', fx: G => { B.stat('hap', 3); return `Você começou em ${G.year - B.age()}. O ônibus passou quatro vezes. O jovem perdeu todos, mas ficou até o final.`; } }
  ]
});

B.ev({
  id: 'a_testamento', min: 65, max: 110, p: 0.05,
  icon: '📜', title: 'Testamento',
  text: G => (B.netWorth(G) > P(800000) ? 'O advogado da família sugeriu fazer um testamento. "É só precaução", disse ele, olhando pro seu exame de colesterol.' : 'O mutirão do bairro fez testamento de graça no sábado, entre a banca de vacina e o corte de cabelo. "É só precaução", disse a moça, olhando pro seu exame de colesterol.'),
  choices: [
    { t: 'Dividir tudo igualmente', fx: () => { B.stat('karma', 3); B.stat('hap', 2); B.setFlag('a_testamento', 'igual'); B.G.flags.heir = null; B.kids().forEach(k => B.bond(k, 3)); return B.kids().length || B.spouse() ? 'Partes iguais, com vírgula e tudo. Na saída, a família conferiu a conta no elevador.' : '“Entre quem?”, perguntaram do outro lado da mesa. Vocês dois ficaram um tempo olhando a linha em branco. Ficou “entre quem aparecer”, com firma reconhecida.'; } },
    { t: 'Deixar tudo pro bichinho de estimação', fx: () => { const pet = B.pick(B.npcs('pet')); B.setFlag('a_testamento', 'pet'); B.kids().forEach(k => B.bond(k, -8)); B.stat('hap', 5); return pet ? `Tudo vai ${B.gp(pet, 'pro', 'pra')} ${B.first(pet)}. A família ficou em choque. ${B.first(pet)} nem ligou, estava dormindo.` : 'Você não tem bicho, então deixou tudo pro gato da vizinha. A vizinha agora te traz bolo toda semana.'; } },
    { t: 'Gastar tudo em vida', fx: () => { B.setFlag('a_testamento', 'gastar'); B.stat('hap', 8); const v = Math.round(Math.max(0, B.cash()) * 0.2); if (v > 0) B.money(-v); return { t: v > P(30000) ? `Você já começou: ${R$(v)} num colchão novo e num jet-ski. O colchão foi para o quarto. O jet-ski dorme na sala, de capa.` : v > 0 ? `Você já começou, com ${R$(v)}: um ventilador que gira para os dois lados e um queijo inteiro. Os herdeiros foram avisados do queijo.` : 'Você já começou, e descobriu que já tinha terminado.', c: 'good' }; } }
  ]
});

B.ev({
  id: 'a_amigo_internado', min: 65, max: 110, p: 0.05, once: false,
  setup: () => { const f = amigo(x => x.age >= 60); return f ? { f } : null; },
  icon: '🏥', title: (G, c) => B.gp(c.f, 'Amigo no hospital', 'Amiga no hospital'),
  text: (G, c) => `${Quem(c.f)}, ${B.gp(c.f, 'companheiro', 'companheira')} de tantas histórias, está internad${B.gp(c.f, 'o', 'a')} no hospital.`,
  choices: [
    { t: 'Visitar todo dia', fx: (G, c) => { B.bond(c.f, 15); if (B.chance(0.55)) { B.stat('hap', 8); return { t: `Com suas visitas e suas piadas ruins, ${B.first(c.f)} se recuperou! Os médicos falam em milagre. Você diz que foi o pudim contrabandeado.`, c: 'good' }; } B.killNpc(c.f, 'complicações da idade'); return `Você esteve lá até o fim, contando as histórias de sempre. ${B.first(c.f)} corrigiu a última, no meio, e tinha razão.`; } },
    { t: 'Mandar flores e mensagens', fx: (G, c) => { B.bond(c.f, 4); if (B.chance(0.5)) return `${B.first(c.f)} se recuperou e te mandou um áudio de nove minutos agradecendo as flores.`; B.killNpc(c.f, 'complicações da idade'); return `As flores chegaram na quarta. ${B.first(c.f)} tinha pedido para pôr perto da janela, contou a enfermeira. Você ainda tem um áudio de nove minutos que não terminou de ouvir.`; } },
    { t: 'Não ter coragem de ir', fx: (G, c) => { B.bond(c.f, -5); B.stat('hap', -3); if (B.chance(0.4)) { B.killNpc(c.f, 'complicações da idade'); return { t: `Você ia no domingo. ${B.first(c.f)} morreu na sexta. A camisa passada ficou na cadeira a semana inteira.`, c: 'bad' }; } return `${B.first(c.f)} se recuperou e te ligou ${B.gp(c.f, 'bravo', 'brava')}: "Achei que você ia me visitar!" Você vai compensar.`; } }
  ]
});

B.evCap(B.ev({
  id: 'a_novela', min: 60, max: 110, p: 0.06, once: false,
  icon: '📺', title: 'Novela das nove',
  fx: () => { B.stat('hap', 3); return B.pick([
    'Você brigou em voz alta com o vilão da novela. A vizinha ouviu e concordou pela parede.',
    'Você ligou pra sua comadre às 22h só pra comentar o capítulo. Vocês ficaram duas horas no telefone. O capítulo teve 40 minutos.',
    'A mocinha da novela finalmente descobriu a verdade e você aplaudiu de pé, sozinh' + B.o() + ', na sala.'
  ]); }
}), { cd: 5, max: 3 });

B.ev({
  id: 'a_horta', min: 60, max: 100, p: 0.05,
  cond: G => !emPredio(G),
  icon: '🍅', title: 'Horta no quintal',
  text: 'Você decidiu transformar o quintal numa horta. O vizinho garante que ali não nasce nem boato.',
  choices: [
    { t: 'Plantar tomate e alface', fx: () => { B.skill('jardinagem', 6); if (B.chance(0.6 + B.skill('jardinagem') / 300)) { B.stat('hea', 4); B.stat('hap', 6); return { t: 'Nasceu tudo no mesmo dia. A rua inteira ganhou alface, e na segunda semana já tinha gente atravessando para o outro lado quando você saía de sacola.', c: 'good' }; } B.stat('hap', -2); return 'As lagartas comeram tudo e deixaram os talos, em fila. Em outubro o quintal encheu de borboletas, e o vizinho veio elogiar.'; } },
    { t: 'Plantar temperos e chás', fx: () => { B.skill('jardinagem', 4); B.stat('hea', 3); return 'Hortelã, manjericão e boldo. Agora você resolve qualquer problema de estômago da vizinhança.'; } },
    { t: () => (B.npcs('neto').length || B.kids().length ? 'Plantar uma árvore pros netos' : 'Plantar uma árvore pra quem vier depois'), fx: G => { B.stat('karma', 4); B.stat('hap', 5); B.setFlag('a_jabuticabeira', G.year); return { t: 'Você plantou uma jabuticabeira. Dizem que demora dez anos pra dar fruto. Você vai esperar.', c: 'good' }; } }
  ]
});

B.ev({
  id: 'a_domino_praca', min: 60, max: 100, p: 0.05, once: false,
  cond: G => !(G.sn && G.sn.n && G.sn.n.domino), // quem já joga dominó com a turma da praça (menu Melhor idade) não é "desafiado" como novato
  setup: () => ({ v: P(50) }),
  icon: '🁣', title: 'Desafio na praça',
  text: 'Na praça, o campeão invicto do dominó te encarou: "Vai sentar ou vai ficar só olhando?"',
  choices: [
    { t: (G, c) => `Apostar ${R$(c.v)}`, fx: (G, c) => { if (B.chance(sorte(B.skill('xadrez') > 40 ? 0.6 : 0.45))) { B.money(c.v); B.stat('hap', 6); return { t: 'Você bateu com a carroça de seis! O campeão exigiu revanche na semana que vem.', c: 'good' }; } B.money(-c.v); B.stat('hap', -3); return 'Perdeu feio. O campeão bateu a pedra na mesa com tanta força que um pombo desmaiou.'; } },
    { t: 'Jogar só pela honra', fx: () => { B.skill('xadrez', 3); B.stat('hap', 4); return 'Jogaram até escurecer, sem placar. Na hora de guardar as pedras, cada um tinha a sua conta de quem ganhou.'; } },
    { t: 'Ensinar um garoto a jogar', fx: () => { B.stat('karma', 3); B.stat('hap', 4); return 'Um garoto aprendeu com você e, em uma hora, já estava te vencendo. Você explicou que tinha ensinado errado de propósito.'; } }
  ]
});

B.ev({
  id: 'a_vacina', min: 60, max: 110, p: 0.06, once: false,
  icon: '💉', title: 'Campanha de vacinação',
  text: 'Campanha de vacinação da gripe no posto. A fila dá volta no quarteirão, mas tem cafezinho.',
  choices: [
    { t: 'Tomar a vacina', fx: () => { B.stat('hea', 3); return 'Vacina tomada, adesivo no peito e sensação de invencibilidade.'; } },
    { t: 'Tomar e levar a turma junto', fx: () => { B.stat('hea', 3); B.stat('karma', 3); return { t: `Você organizou uma caravana de idosos até o posto. A enfermeira te nomeou embaixador${B.g('', 'a')} da vacina.`, c: 'good' }; } },
    { t: 'Recusar: "nunca fico doente"', fx: () => { if (B.chance(0.35)) { B.disease(B.chance(0.3) ? 'pneumonia' : 'gripe'); return { t: 'O "nunca fico doente" durou até o primeiro vento frio.', c: 'bad' }; } return 'Desta vez você deu sorte. O vírus foi visitar outra pessoa.'; } }
  ]
});

B.ev({
  id: 'a_pressao_farmacia', min: 60, max: 100, p: 0.05,
  cond: () => !B.hasDisease('hipertensao'),
  icon: '🩸', title: 'Pressão na farmácia',
  text: 'Medir a pressão na farmácia virou seu passeio favorito da semana. Hoje o aparelho mostrou um número esquisito.',
  choices: [
    { t: 'Ir ao cardiologista', fx: () => { if (B.chance(0.4)) { B.disease('hipertensao'); return 'Pressão alta mesmo. Remédio todo dia e menos sal. O saleiro foi morar na casa da vizinha, e você visita.'; } B.stat('hea', 2); return { t: 'Era o aparelho da farmácia que estava com defeito. Você é um touro.', c: 'good' }; } },
    { t: 'Medir de novo até dar normal', fx: () => { if (B.chance(0.4)) { B.disease('hipertensao'); return { t: 'Na sexta medição, o farmacêutico te mandou pro médico. E tinha razão.', c: 'bad' }; } B.stat('hap', 2); return 'Na quinta tentativa deu 12 por 8. O farmacêutico anotou essa, a seu pedido.'; } },
    { t: 'Cortar o sal por conta própria', fx: () => { B.stat('hea', 4); B.stat('hap', -3); return 'Você cortou o sal. A comida ficou com gosto de papelão. Você já sabe diferenciar o ondulado do liso.'; } }
  ]
});

B.ev({
  id: 'a_bobinder_senior', min: 60, max: 90, p: 0.04,
  cond: G => !B.partner() && !G.npcs.some(p => !p.alive && ['conjuge', 'noivo', 'namorado'].includes(p.rel) && G.year - p.deathYear < 2),
  icon: '💞', title: 'Bobinder Sênior',
  text: 'Instalaram o "Bobinder Sênior" no seu celular. Já tem três matches e uma mensagem: "Gosta de bingo?"',
  choices: [
    { t: 'Marcar um encontro no bingo', fx: () => { if (B.chance(B.trait('romantico') ? 0.65 : 0.45)) { const n = novoAmor(); B.stat('hap', 10); return { t: `Vocês completaram a cartela ${B.gpar(n, 'juntos', 'juntas')}. Foi um sinal. ${B.first(n)} é seu novo amor.`, c: 'good' }; } B.stat('hap', 2); return 'O encontro foi bom, mas a pessoa roubava no bingo. Inaceitável.'; } },
    { t: 'Responder só com figurinhas de flor', fx: () => { B.stat('hap', 3); return 'Você mandou 47 figurinhas de flor com glitter. Ninguém respondeu, mas você se divertiu.'; } },
    { t: 'Desinstalar: "no meu tempo era no baile"', fx: () => { B.stat('hap', 1); return 'Você desinstalou e foi ao baile. Encontrou lá os três matches, dançando entre si.'; } }
  ]
});

B.ev({
  id: 'a_dentadura', min: 68, max: 110, p: 0.04,
  icon: '🦷', title: 'Mergulho da dentadura',
  fx: () => { B.stat('hap', -1); const quem = B.npcs('neto').some(n => n.age >= 4 && !n.away) ? 'Um dos netos' : B.kids().length ? 'Um dos filhos' : 'A vizinha que veio filar o almoço'; return `Sua dentadura caiu na panela de feijão em pleno almoço de domingo. ${quem} achou com a concha. Ninguém mais quis feijão.`; }
});

B.ev({
  id: 'a_lenda_neto', min: 70, max: 110, p: 0.05,
  setup: () => { const n = netoEntre(8, 30); return n ? { n } : null; },
  icon: '🏆', title: 'Lenda viva',
  fx: (G, c) => { B.stat('hap', 6); B.bond(c.n, 4); return { t: `${B.first(c.n)} disse pros amigos que você é "uma lenda", e um deles pediu foto. Você quis saber o motivo. "O negócio da escada", respondeu, e mudou de assunto.`, c: 'good' }; }
});

B.ev({
  id: 'a_centenario', min: 99, max: 125, p: 0.12,
  icon: '🎂', title: 'Quase cem',
  fx: () => { const q = B.age() < 100; B.stat('hap', 10); B.fame(2); B.memory(`Homenagead${B.o()} pela prefeitura por ${q ? 'quase' : 'mais de'} um século de vida`, '🎂'); return { t: `${q ? 'Você está chegando aos 100!' : `${B.age()} anos e contando!`} A prefeitura mandou um bolo, um jornalista e um vereador querendo foto.`, c: 'good' }; }
});

B.ev({
  id: 'a_curso_informatica', min: 60, max: 95, p: 0.04,
  icon: '💻', title: 'Informática pra terceira idade',
  text: 'O centro comunitário abriu um curso de "Informática para a Melhor Idade". A primeira aula é sobre "como discordar da geladeira sem perder a compra do mês".',
  choices: [
    { t: 'Se inscrever e sentar na primeira fila', fx: () => { B.stat('int', 5); B.skill('programacao', 2); B.setFlag('a_idoso_digital'); return { t: 'Em dois meses você fez a geladeira pedir desculpa, abriu um canal de receitas e criou uma senha que nem você lembra. Formatura com diploma impresso!', c: 'good' }; } },
    { t: 'Ir só pelo lanche e pela fofoca', fx: () => { B.stat('hap', 5); B.stat('int', 1); return 'Você continua brigando com a geladeira, mas sabe da vida de toda a turma. A professora anota o que você conta.'; } },
    { t: () => `Recusar: "no meu tempo a geladeira ficava quieta"`, fx: () => { B.stat('hap', 1); return 'Você recusou com orgulho. Depois pediu pro vizinho convencer a sua geladeira a abrir. De novo.'; } }
  ]
});

// ======================================================================
// ABSURDOS
// ======================================================================

B.ev({
  id: 'a_abducao', min: 18, max: 95, p: 0.02,
  icon: '👽', title: 'Luz verde no céu',
  text: 'Voltando pra casa, uma luz verde enorme surgiu no céu e uma voz robótica disse: "Humano. Venha conosco. Temos biscoito."',
  choices: [
    { t: 'Entrar na nave (pelo biscoito)', fx: () => { B.stat('int', 5); B.stat('hap', 5); B.setFlag('a_abduzido'); B.memory('Foi abduzid' + B.o() + ' por alienígenas (ninguém acredita)', '👽'); return { t: 'Os ETs fizeram exames, perguntaram sobre o Carnaval e te devolveram com um biscoito de sabor indescritível. Ninguém acredita em você.', c: 'good' }; } },
    { t: 'Pedir uma selfie', fx: () => { if (B.chance(0.5)) { B.fame(2); B.followers(B.rand(1000, 10000)); return 'A selfie saiu borrada, como toda foto de disco voador. Mesmo assim, você virou convidad' + B.o() + ' de programa de madrugada.'; } return 'Os ETs recusaram: "sem foto, estamos sem maquiagem". E foram embora.'; } },
    { t: 'Correr gritando', fx: () => { B.stat('hea', 2); B.stat('hap', -2); return 'Você correu 3 km em tempo recorde. Era um drone de entrega de pizza com farol verde.'; } }
  ]
});

B.ev({
  id: 'a_pato', min: 18, max: 95, p: 0.03, cond: G => G.evDone.s_pato_1 == null,
  icon: '🦆', title: 'O pato',
  text: 'Passeando no parque, um pato te encarou, grasnou e começou a te perseguir com uma determinação assustadora.',
  choices: [
    { t: 'Correr', fx: () => { B.stat('hea', 2); if (B.chance(0.5)) { B.followers(B.rand(2000, 30000)); return 'Você correu, o pato correu mais. O vídeo de você fugindo de um pato passou de 2 milhões de views.'; } B.setFlag('a_pato_inimigo'); return 'Você escapou subindo num banco. O pato ficou lá embaixo, esperando. Ele vai lembrar de você.'; } },
    { t: 'Encarar o pato', fx: () => { if (B.chance(0.35 + (B.trait('encrenqueiro') ? 0.2 : 0) + B.skill('luta') / 300)) { B.stat('hap', 6); return { t: 'Você abriu os braços e grasnou de volta. O pato recuou, respeitoso. Você é a nova autoridade do lago.', c: 'good' }; } B.stat('hea', -3); B.stat('hap', -4); return { t: 'O pato aceitou o desafio. Você perdeu. Para um pato. Em público.', c: 'bad' }; } },
    { t: 'Oferecer pão', fx: () => { if (B.chance(0.6)) { B.stat('hap', 5); B.setFlag('a_pato_amigo'); return { t: 'O pato aceitou o pão e virou seu amigo. Agora te escolta toda vez que você vai ao parque.', c: 'good' }; } return 'O pato comeu o pão e continuou te perseguindo. Pão não compra lealdade.'; } }
  ]
});

B.ev({
  id: 'a_cachoeira', min: 18, max: 40, p: 0.03,
  icon: '🏞️', title: 'Desafio na cachoeira',
  text: 'Na cachoeira, a galera desafia: pular da pedra mais alta, uns 15 metros, "igual no vídeo do Bobogram".',
  choices: [
    { t: 'Pular!', sub: 'perigoso', fx: G => { const risco = (B.trait('atleta') || B.skill('natacao') > 50) ? 0.01 : 0.03; if (B.chance(risco)) { B.die('pulou de uma pedra de 15 metros numa cachoeira'); return { t: 'Você pulou. A pedra era mais alta e a água mais rasa do que parecia.', c: 'bad' }; } if (B.chance(0.25)) { B.stat('hea', -15); return { t: `Você bateu de barriga na água com um estalo ouvido na cidade vizinha. Ficou vermelh${B.o()} por uma semana.`, c: 'bad' }; } B.stat('hap', 12); B.followers(B.rand(100, 2000)); B.setFlag('a_pulou_cachoeira', G.year); return { t: 'Você pulou, gritou e emergiu como protagonista de filme. A galera foi à loucura.', c: 'good' }; } },
    { t: 'Pular da pedra baixinha', fx: () => { B.stat('hap', 4); return `Pedra de dois metros, mergulho seguro. A galera zoou, mas você está viv${B.o()} pra ser zoad${B.o()}.`; } },
    { t: 'Ficar segurando as mochilas', fx: () => { B.stat('hap', -1); return `Você foi ${B.g('o guardião oficial', 'a guardiã oficial')} das mochilas e dos celulares. ${B.g('Herói anônimo', 'Heroína anônima')}.`; } }
  ]
});

B.ev({
  id: 'a_sosia', min: 30, max: 70, p: 0.02,
  icon: '🤠', title: 'Sósia famoso',
  text: () => `Na rua, alguém gritou: "É ${B.g('O BOBÔ BOIADEIRO', 'A BOBETE BOIADEIRA')}!" Você é a cara de ${B.g('um cantor', 'uma cantora')} sertanej${B.o()} famos${B.o()}. Uma multidão vem na sua direção.`,
  choices: [
    { t: 'Entrar no personagem', fx: () => { if (B.chance(0.6)) { const v = P(3000); B.money(v); B.followers(B.rand(500, 5000)); B.setFlag('a_sosia'); return { t: `Fotos, autógrafos e um contrato de "presença VIP" numa festa de 15 anos. Faturou ${R$(v)}.`, c: 'good' }; } B.stat('hap', -4); return { t: `A estrela verdadeira apareceu do outro lado da rua. Você foi desmascarad${B.o()} ao vivo e saiu correndo.`, c: 'bad' }; } },
    { t: 'Negar e correr', fx: () => { B.stat('hea', 2); return `Você negou tudo. Ninguém acreditou. Correu três quarteirões perseguid${B.o()} por fãs.`; } },
    { t: 'Cantar um trecho', fx: () => { if (B.skill('canto') > 50) { B.fame(2); B.followers(B.rand(2000, 20000)); return { t: 'Você cantou tão bem que até os fãs ficaram na dúvida. Um vídeo de "sósia melhor que o original" bombou.', c: 'good' }; } B.stat('hap', -3); return `Você cantou. A multidão percebeu na hora. Um senhor comentou: "${B.g('esse aí é o primo pobre', 'essa aí é a prima pobre')}".`; } }
  ]
});

B.ev({
  id: 'a_auditorio', min: 30, max: 90, p: 0.02,
  setup: () => ({ v: P(20000) }),
  icon: '💼', title: 'Programa de auditório',
  text: (G, c) => `Você foi sortead${B.o()} pro programa "Topa ou Não Topa do Bobo"! Na sua frente, uma maleta. O apresentador oferece ${R$(c.v)} pra você desistir dela.`,
  choices: [
    { t: 'Topa! Quero o dinheiro', fx: (G, c) => { B.money(c.v); B.stat('hap', 8); B.fame(1); return { t: `Você pegou ${R$(c.v)} e saiu dançando. O que tinha na maleta? Melhor nunca saber.`, c: 'good' }; } },
    { t: 'Não topa! Abrir a maleta', fx: () => { B.fame(2); if (B.chance(sorte(0.15))) { const v = P(300000); B.money(v); B.memory(`Ganhou ${R$(v)} num programa de auditório`, '💼'); return { t: `A MALETA TINHA ${R$(v)}! O auditório veio abaixo e você chorou em rede nacional.`, c: 'good' }; } if (B.chance(0.5)) { const v = P(5000); B.money(v); return `A maleta tinha ${R$(v)}. Menos que a oferta, mas mais que nada. Ganhou também um troféu de plástico.`; } B.stat('hap', -8); return { t: 'A maleta tinha R$ 1 e um bilhete escrito "boa sorte na próxima". O Brasil inteiro riu junto.', c: 'bad' }; } },
    { t: 'Usar o tempo pra mandar beijo pra família', fx: () => { B.stat('hap', 4); B.fame(1); return 'Você mandou beijo pra mãe, pra tia, pro vizinho e pro cachorro. Saiu com um kit de produtos do patrocinador.'; } }
  ]
});

B.ev({
  id: 'a_fossil', min: 30, max: 95, p: 0.02, cond: G => !emPredio(G),
  setup: () => ({ pl: B.pick(['uma bananeira', 'um pé de acerola', 'manjericão']) }),
  icon: '🦖', title: 'Osso no quintal',
  text: (G, c) => `Cavando o quintal pra plantar ${c.pl}, você encontrou um osso enorme. Muito enorme. Tipo dinossauro.`,
  choices: [
    { t: 'Chamar o museu', fx: G => { if (B.chance(0.4)) { B.fame(8); B.stat('int', 3); B.stat('hap', 10); B.setFlag('a_fossil', G.year); B.memory('Encontrou um fóssil de dinossauro no quintal', '🦖'); return { t: `Era dinossauro mesmo! A espécie foi batizada de "${G.me.last || G.me.first}saurus" e você apareceu no telejornal.`, c: 'good' }; } B.stat('hap', -2); return 'O paleontólogo analisou e disse: "É costela de boi. De um churrasco de uns 20 anos atrás." O vizinho confirmou.'; } },
    { t: 'Vender pra um colecionador suspeito', fx: () => { B.stat('karma', -10); if (B.chance(0.2)) { B.jail(1, 'contrabando de fóssil'); return { t: `O comprador era policial disfarçado. Você foi pres${B.o()} por tráfico de dinossauro, uma frase que ninguém espera dizer.`, c: 'bad' }; } const v = P(25000); B.money(v); return `Um colecionador excêntrico chegou de helicóptero e pagou ${R$(v)} em dinheiro vivo.`; } },
    { t: 'Usar como cabideiro', fx: () => { B.addItem({ kind: 'arte', name: 'Cabideiro de osso misterioso', icon: '🦴', value: P(50) }); B.stat('hap', 4); return 'O osso virou cabideiro na sala. As visitas elogiam o "design rústico".'; } }
  ]
});

B.ev({
  id: 'a_meteorito', min: 30, max: 110, p: 0.02,
  icon: '☄️', title: 'Visita do espaço',
  fx: () => { const pr = B.sys.home && B.sys.home.predio && B.sys.home.predio(B.G); if (B.chance(0.5)) { const v = P(3000); B.money(-v); return { t: `Um meteorito do tamanho de uma laranja caiu no ${pr ? 'telhado do prédio. A sua parte no conserto' : 'seu telhado. Conserto'}: ${R$(v)}. O seguro não cobre "atos do cosmos".`, c: 'bad' }; } const v = P(20000); B.money(v); B.fame(1); return { t: `Um meteorito caiu no ${pr ? 'vaso da sua varanda' : 'seu quintal'} e você vendeu pra um museu por ${R$(v)}. Obrigad${B.o()}, universo.`, c: 'good' }; }
});

B.ev({
  id: 'a_gato_bueiro', min: 30, max: 80, p: 0.03,
  icon: '🐱', title: 'Miado no bueiro',
  text: 'Um filhote de gato está miando dentro do bueiro na frente da sua casa. Ele te olha com olhos enormes de desenho animado.',
  choices: [
    { t: 'Resgatar e adotar', fx: () => { B.addPet({ species: 'Gato', name: B.pick(['Bueirinho', 'Esgotildo', 'Tampinha', 'Pirata']), g: 'm', age: 0 }); B.stat('hap', 8); B.stat('karma', 4); return { t: 'Você resgatou o filhote com uma vassoura e muita paciência. Ele mora com você agora e manda na casa.', c: 'good' }; } },
    { t: 'Resgatar e procurar um lar', fx: () => { B.stat('karma', 5); B.stat('hap', 3); return 'Você resgatou e achou um lar pra ele na casa da vizinha. Visita de vez em quando e leva sachê.'; } },
    { t: 'Fingir que não ouviu', fx: () => { B.stat('karma', -5); B.stat('hap', -3); return { t: 'Você entrou em casa, mas o miado ficou ecoando na sua cabeça a noite inteira.', c: 'bad' }; } }
  ]
});


// EAD forma: 4 anos depois da matrícula (a_volta_estudar), chega o diploma de verdade
B.on('year', G => {
  const y = G.flags.a_ead; if (typeof y !== 'number' || G.flags.a_ead_ok || G.prison || G.dead || (B.away && B.away()) || G.year - y < 4) return;
  G.flags.a_ead_ok = G.year;
  const pool = ['administracao', 'pedagogia', 'contabilidade', 'letras', 'historia'].map(B.majorDef).filter(Boolean);
  const m = B.pick(pool.length ? pool : B.MAJORS), e = G.edu;
  e.degrees = e.degrees || []; e.majors = e.majors || [];
  e.degrees.push(`Graduação EAD em ${m.name}`); if (!e.majors.includes(m.id)) e.majors.push(m.id);
  e.level = Math.max(e.level || 0, 4);
  B.log(`Depois de 4 anos de aulas no ônibus, você se formou em ${m.name} (EAD)! O diploma chegou pelo correio e foi direto pra porta da geladeira.`, 'good');
  B.memory(`Formou-se em ${m.name} (EAD)`, '🎓');
}, 55);

})();
