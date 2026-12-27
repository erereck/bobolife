/* BoboLife — carreira militar: Forças Armadas (Exército, Marinha, Aeronáutica). Empregos ml_* em B.JOBS (G.job) + estado em G.ml */
'use strict';
(function () {
const B = window.B;
const ML = B.sys.military = {};
const UI = () => B.ui;
const CR = () => B.sys.career;
const SPc = () => B.sys.special;
const esc = s => B.esc(String(s == null ? '' : s));

B.css(`.mlx{border:2px solid rgba(255,255,255,.3);border-radius:var(--r);padding:12px 14px;margin:16px 0;font-size:14px;text-align:left}
.mlx b{font-family:var(--f-t);letter-spacing:.3px}.mlx p{margin:6px 0 0;opacity:.9}`);

// ================= forças, escolas e postos =================
// escolas: [nome, gênero do artigo]
const FORCES = {
  ex: { n: 'Exército', de: 'do Exército', no: 'no Exército', icon: '🪖', skill: 'luta', escS: ['Escola de Sargentos', 'a'], escO: ['Academia Militar', 'a'], base: 'quartel', onde: 'no quartel', faxina: 'no pátio do quartel', transp: 'caminhão' },
  mb: { n: 'Marinha', de: 'da Marinha', no: 'na Marinha', icon: '⚓', skill: 'natacao', escS: ['Curso de Formação de Sargentos', 'o'], escO: ['Escola Naval', 'a'], base: 'navio', onde: 'a bordo', faxina: 'no convés do navio', transp: 'navio' },
  fab: { n: 'Aeronáutica', de: 'da Aeronáutica', no: 'na Aeronáutica', icon: '✈️', skill: 'ingles', escS: ['Escola de Especialistas', 'a'], escO: ['Academia da Força Aérea', 'a'], base: 'base aérea', onde: 'na base aérea', faxina: 'no hangar', transp: 'avião de transporte' }
};
const na = x => (x[1] === 'a' ? 'na ' : 'no ') + x[0];
const da = x => (x[1] === 'a' ? 'da ' : 'do ') + x[0];
// "em" + lotação: "um batalhão" → "num batalhão", "a base" → "na base"
const em = p => String(p).replace(/^(uma|um|o|a) /, (m, w) => ({ uma: 'numa ', um: 'num ', o: 'no ', a: 'na ' })[w]);
const school = s => (s.tr === 'of' ? FORCES[s.f].escO : FORCES[s.f].escS);

// lotações (vira "transferido para ...")
const POSTS = {
  ex: ['um batalhão de selva na Amazônia', 'um quartel de fronteira no Pantanal', 'um batalhão de engenharia no sertão', 'um regimento no Sul, onde o chimarrão é quase regulamentar', 'o quartel-general na capital'],
  mb: ['um navio-patrulha no litoral nordestino', 'uma flotilha fluvial no Pantanal', 'um navio de pesquisa rumo à Antártida', 'um navio-hospital que sobe os rios da Amazônia', 'a base naval da capital do estado'],
  fab: ['uma base aérea no meio do Cerrado', 'um esquadrão de busca e salvamento no Norte', 'uma base aérea no Sul, com neblina até no café', 'o controle do espaço aéreo na capital', 'um destacamento numa ilha no meio do Atlântico']
};
// primeira lotação: perto de casa (a transferência é que leva para longe)
const LOCAL = { ex: c => `o batalhão de infantaria de ${c}`, mb: () => 'a base naval da capital do estado', fab: c => `o destacamento da Aeronáutica em ${c}` };
const localPost = (f, G) => (LOCAL[f] ? LOCAL[f](G.city || 'Brasília') : B.pick(POSTS[f]));
// cidade de cada lotação (null = continua na cidade atual); só muda G.city quando a casa vai junto
const POST_CITY = {
  'um batalhão de selva na Amazônia': 'Manaus', 'um quartel de fronteira no Pantanal': 'Corumbá', 'um batalhão de engenharia no sertão': 'Petrolina',
  'um regimento no Sul, onde o chimarrão é quase regulamentar': 'Santa Maria', 'o quartel-general na capital': 'Brasília',
  'um navio-patrulha no litoral nordestino': 'Natal', 'uma flotilha fluvial no Pantanal': 'Corumbá', 'um navio de pesquisa rumo à Antártida': 'Rio de Janeiro',
  'um navio-hospital que sobe os rios da Amazônia': 'Manaus', 'a base naval da capital do estado': null,
  'uma base aérea no meio do Cerrado': 'Anápolis', 'um esquadrão de busca e salvamento no Norte': 'Belém', 'uma base aérea no Sul, com neblina até no café': 'Canoas',
  'o controle do espaço aéreo na capital': 'Brasília', 'um destacamento numa ilha no meio do Atlântico': null
};

// salários anuais em R$ de hoje (soldo + adicionais, moderados); o jogo aplica inflação e IR
const DEFS = [
  { id: 'ml_ex_eng', name: 'Praça do Exército', icon: '🪖', stress: 1, edu: 0, minAge: 18,
    ladder: [['Soldado', 28000], ['Cabo', 38000]],
    desc: 'Engajado depois do serviço militar: rancho garantido, coturno brilhando e contrato de no máximo 8 anos.' },
  { id: 'ml_ex_sgt', name: 'Sargento do Exército', icon: '🪖', stress: 1,
    ladder: [['Aluno da Escola de Sargentos', 22000], ['3º Sargento', 66000], ['2º Sargento', 78000], ['1º Sargento', 90000], ['Subtenente', 105000]],
    desc: 'O sargento é a espinha dorsal da tropa. E o dono do apito.' },
  { id: 'ml_ex_of', name: 'Oficial do Exército', icon: '🪖', stress: 2,
    ladder: [['Cadete', 18000], ['Aspirante a Oficial', 96000], ['2º Tenente', 104000], ['1º Tenente', 114000], ['Capitão', 132000], ['Major', 165000], ['Tenente-Coronel', 190000], ['Coronel', 220000], ['General de Brigada', 255000], ['General de Divisão', 280000], ['General de Exército', 315000]],
    desc: 'Da academia ao generalato: quatro anos de cadete e uma vida inteira de continência.' },
  { id: 'ml_mb_sgt', name: 'Sargento da Marinha', icon: '⚓', stress: 1,
    ladder: [['Aluno do Curso de Sargentos', 22000], ['3º Sargento', 66000], ['2º Sargento', 78000], ['1º Sargento', 90000], ['Suboficial', 105000]],
    desc: 'Especialista de bordo: sabe dar nó de marinheiro e não enjoar (quase nunca).' },
  { id: 'ml_mb_of', name: 'Oficial da Marinha', icon: '⚓', stress: 2,
    ladder: [['Aspirante da Escola Naval', 18000], ['Guarda-Marinha', 96000], ['2º Tenente', 104000], ['1º Tenente', 114000], ['Capitão-Tenente', 132000], ['Capitão de Corveta', 165000], ['Capitão de Fragata', 190000], ['Capitão de Mar e Guerra', 220000], ['Contra-Almirante', 255000], ['Vice-Almirante', 280000], ['Almirante de Esquadra', 315000]],
    desc: 'Do convés à ponte de comando. Mar calmo nunca formou bom marinheiro.' },
  { id: 'ml_fab_sgt', name: 'Sargento da Aeronáutica', icon: '✈️', stress: 1,
    ladder: [['Aluno da Escola de Especialistas', 22000], ['3º Sargento', 66000], ['2º Sargento', 78000], ['1º Sargento', 90000], ['Suboficial', 105000]],
    desc: 'Especialista em manter avião voando e café quente no hangar.' },
  { id: 'ml_fab_of', name: 'Oficial da Aeronáutica', icon: '✈️', stress: 2,
    ladder: [['Cadete', 18000], ['Aspirante a Oficial', 96000], ['2º Tenente', 104000], ['1º Tenente', 114000], ['Capitão', 132000], ['Major', 165000], ['Tenente-Coronel', 190000], ['Coronel', 220000], ['Brigadeiro', 255000], ['Major-Brigadeiro', 280000], ['Tenente-Brigadeiro', 315000]],
    desc: 'Céu de brigadeiro todo dia (menos quando chove). Oficial aviador ou de apoio.' }
];
for (const d of DEFS) {
  if (B.jobDef(d.id)) continue;
  const f = d.id.split('_')[1];
  B.job({ id: d.id, name: d.name, icon: d.icon, cat: 'Forças Armadas', req: { edu: d.edu ?? 2, int: 0, look: 0, minAge: d.minAge || 17 }, ladder: d.ladder, stress: d.stress, pt: false, concurso: true, skill: FORCES[f].skill, desc: d.desc });
}

// trilhas: eng = praça temporária (engajado), sgt = sargento de carreira, of = oficial de carreira
const ESC = { eng: 0, sgt: 2, of: 4 };                       // anos de formação
const INTER = { eng: [2], sgt: [0, 6, 6, 7], of: [0, 1, 2, 3, 6, 5, 5, 4, 3, 3] }; // interstício mínimo (anos no posto) para subir
const THR = { eng: [45], sgt: [0, 40, 50, 60], of: [0, 0, 0, 45, 55, 62, 70, 85, 85, 88] }; // desempenho mínimo para subir do posto i
const SENIOR = { eng: 1, sgt: 3, of: 5 };                    // abaixo deste posto, quem passou do interstício sobe por antiguidade
const GEN = 8;                                               // primeiro posto de oficial-general
const GEN_WIN = 4;                                           // anos (depois do interstício) em que o coronel pode ser escolhido
const MEM_LVL = { eng: [], sgt: [4], of: [5, 7, 8, 9, 10] };  // patentes que viram "momento marcante"
const ENG_MAX = 8;                                           // militar temporário: no máximo 8 anos
const AGE_MAX = { sgt: 25, of: 22 };
const LEGACY_REDIRECT = true; // o emprego genérico 'exercito' (jobs.js) passa a pedir o concurso daqui

// ================= estado =================
const isMlId = id => typeof id === 'string' && /^ml_(ex|mb|fab)_(eng|sgt|of)$/.test(id);
const parse = id => { const m = /^ml_(ex|mb|fab)_(eng|sgt|of)$/.exec(id || ''); return m ? { f: m[1], tr: m[2] } : null; };
const defOf = id => B.jobDef(id);
const norm = s => {
  if (!s || typeof s !== 'object') return null;
  if (!FORCES[s.f]) s.f = 'ex';
  if (!['eng', 'sgt', 'of'].includes(s.tr)) s.tr = 'sgt';
  if (!['ativo', 'reserva', 'baixa', 'licenciado', 'expulso'].includes(s.st)) s.st = 'baixa';
  for (const k of ['yrs', 'tig', 'lvl', 'esc', 'meds', 'pun', 'bonus', 'inssN', 'salS', 'pen']) s[k] = +s[k] || 0;
  if (!s.cd || typeof s.cd !== 'object') s.cd = {};
  if (typeof s.post !== 'string' || !s.post) s.post = POSTS[s.f][0];
  if (typeof s.rank !== 'string' || !s.rank) s.rank = (defOf(`ml_${s.f}_${s.tr}`) || { ladder: [['Militar']] }).ladder[0][0];
  return s;
};
const S = (G = B.G) => (G && G.ml ? norm(G.ml) : null);
const hasMlJob = G => !!(G && G.job && isMlId(G.job.id));
const active = (G = B.G) => !!(G && !G.dead && G.ml && G.ml.st === 'ativo' && hasMlJob(G) && !G.prison && !(G.space && G.space.away));
const formed = G => active(G) && !(G.ml.esc > 0);
const inReserve = G => !!(G && !G.dead && G.ml && G.ml.st === 'reserva' && !G.prison && !(G.space && G.space.away));
const FN = s => FORCES[(s && s.f) || 'ex'] || FORCES.ex;
ML.state = S; ML.active = active;

// patente com gênero (Brigadeiro não vira "Brigadeira")
// patente de mulher: segue o B.fem (Capitã, Coronela...), o ordinal concorda (2ª Tenente) e Soldado/Brigadeiro ficam invariáveis
const fixT = t => { const f = B.jt(t).replace(/Brigadeira/g, 'Brigadeiro').replace(/\bSoldada\b/g, 'Soldado'); return B.G && B.G.me && B.G.me.g === 'f' ? f.replace(/(\d)º/g, '$1ª') : f; };
const rankRaw = G => { const j = G.job, d = j && isMlId(j.id) && defOf(j.id); return d ? d.ladder[Math.min(j.lvl, d.ladder.length - 1)][0] : ((G.ml && G.ml.rank) || 'Militar'); };
const rank = (G = B.G) => fixT(rankRaw(G));
const salary = G => (CR() && CR().salary ? CR().salary(G) : 0);
const perf = d => { const j = B.G.job; if (j && isMlId(j.id)) j.perf = B.clamp(Math.round((j.perf == null ? 50 : j.perf) + d)); };
const alto = G => G.ml && G.ml.tr === 'of' && (G.ml.lvl || 0) >= 5; // de major para cima, ninguém manda pintar meio-fio nem fazer sentinela
const cool = (G, k, n) => { const y = G.ml && G.ml.cd ? G.ml.cd[k] : null; return y == null || G.year - y >= n; };
const mark = (G, k) => { if (G.ml) { G.ml.cd = G.ml.cd || {}; G.ml.cd[k] = G.year; } };
const merit = (G, n = 1) => { const s = G.ml; if (s) { s.meds++; s.bonus = Math.min(2, (s.bonus || 0) + n); } };

// verificação original do career.js (sem o redirecionamento abaixo)
const C0 = B.sys.career;
const baseCheck = C0.check;
// as vagas militares aparecem em "Procurar emprego" (categoria Forças Armadas), mas o ingresso é pelo concurso daqui
if (!baseCheck._ml) {
  const w = d => { const why = baseCheck(d); if (d && (isMlId(d.id) || (LEGACY_REDIRECT && d.id === 'exercito'))) why.push('concurso em Carreira → Forças Armadas'); return why; };
  w._ml = true; C0.check = w;
}
// soldo é tabelado por lei: "pedir aumento" não funciona na farda
if (typeof C0.raise === 'function' && !C0.raise._ml) {
  const r0 = C0.raise;
  const r1 = (...a) => (hasMlJob(B.G) ? { t: 'Você pediu aumento ao comando. Abriram a tabela de soldos, publicada em lei, e perguntaram se você queria discutir direto com o Congresso. Na farda, só promoção mexe no contracheque.', icon: '📜' } : r0(...a));
  r1._ml = true; C0.raise = r1;
}
// largou a farda por fora (evento genérico, outro emprego, briga com o chefe...): a baixa sai logo depois, no mesmo ano.
// Fica para o fim da operação em curso (microtarefa): quem troca de posto (ML.join) ou de situação (licenciado,
// reserva, prisão) já terá ajustado o estado, e o resultado do evento já foi para o diário, quando a checagem rodar.
let leftPend = false;
const leftSoon = G => {
  if (leftPend || !G || !G.ml || G.ml.st !== 'ativo' || hasMlJob(G)) return;
  leftPend = true;
  Promise.resolve().then(() => { leftPend = false; if (B.G === G && !G.dead && G.ml && G.ml.st === 'ativo' && !hasMlJob(G)) { norm(G.ml); leave(G); } });
};
if (typeof C0.quit === 'function' && !C0.quit._ml) {
  const q0 = C0.quit;
  const q1 = (...a) => { const r = q0(...a); leftSoon(B.G); return r; };
  q1._ml = true; C0.quit = q1;
}
// eventos que zeram o emprego direto (sem career.quit): confere depois de cada escolha de popup
if (typeof B.wrapChoices === 'function' && !B.wrapChoices._ml) {
  const w0 = B.wrapChoices;
  const w1 = (e, c) => w0(e, c).map(ch => (ch && ch.fx ? Object.assign({}, ch, { fx: () => {
    const G = B.G, had = !!(G && G.ml && G.ml.st === 'ativo' && hasMlJob(G)), r = ch.fx();
    if (had) { if (r && typeof r.then === 'function') r.then(() => leftSoon(G), () => {}); else leftSoon(G); }
    return r;
  } }) : ch));
  w1._ml = true; B.wrapChoices = w1;
}

// ================= quiz do concurso =================
const QZ = [
  [2, 'Raciocínio', 'Se 3 soldados limpam o pátio em 6 horas, em quanto tempo 6 soldados, no mesmo ritmo, fazem o mesmo serviço?', ['3 horas', '12 horas', '6 horas', '9 horas']],
  [2, 'Raciocínio', 'Qual é o próximo número da sequência 2, 6, 12, 20, 30...?', ['42', '40', '36', '44']],
  [1, 'Português', 'Qual destas palavras está escrita corretamente?', ['Exceção', 'Excessão', 'Esceção', 'Exseção']],
  [2, 'Português', 'Qual é o plural de "cidadão"?', ['Cidadãos', 'Cidadões', 'Cidadães', 'Cidadans']],
  [1, 'Matemática', 'Quanto é 15% de 200?', ['30', '15', '20', '35']],
  [1, 'Matemática', 'Quantos graus tem um ângulo reto?', ['90°', '180°', '45°', '360°']],
  [1, 'Geografia', 'Qual é a capital do Amazonas?', ['Manaus', 'Belém', 'Porto Velho', 'Boa Vista']],
  [2, 'Geografia', 'Qual é o maior bioma brasileiro em área?', ['Amazônia', 'Cerrado', 'Caatinga', 'Mata Atlântica']],
  [1, 'História', 'Em que ano foi proclamada a Independência do Brasil?', ['1822', '1889', '1808', '1500']],
  [2, 'Geografia', 'Qual é o rio mais extenso que corta o território brasileiro?', ['Amazonas', 'São Francisco', 'Paraná', 'Tocantins']],
  [1, 'Raciocínio', 'Numa bússola, qual direção fica oposta ao Leste?', ['Oeste', 'Norte', 'Sul', 'Nordeste']],
  [2, 'Matemática', 'Um navio navega a 30 km/h. Quantos quilômetros ele percorre em 4 horas e meia?', ['135 km', '120 km', '150 km', '130 km']],
  [1, 'Português', 'Qual é o antônimo de "covarde"?', ['Corajoso', 'Medroso', 'Tímido', 'Cauteloso']],
  [1, 'Ciências', 'Qual é a fórmula química da água?', ['H₂O', 'CO₂', 'O₂', 'NaCl']],
  [2, 'Raciocínio', 'Se hoje é quarta-feira, que dia da semana será daqui a 10 dias?', ['Sábado', 'Sexta-feira', 'Domingo', 'Quinta-feira']],
  [1, 'Ciências', 'Qual planeta é conhecido como "planeta vermelho"?', ['Marte', 'Júpiter', 'Vênus', 'Saturno']],
  [1, 'Matemática', 'Quantos minutos há em 2 horas e 15 minutos?', ['135', '125', '215', '150']],
  [3, 'Português', 'Qual frase está de acordo com a norma-padrão?', ['Faz dois anos que entrei no quartel.', 'Fazem dois anos que entrei no quartel.', 'Haviam dois anos que entrei no quartel.', 'Fazia dois anos que entro no quartel.']],
  [1, 'Geografia', 'Qual oceano banha o litoral brasileiro?', ['Atlântico', 'Pacífico', 'Índico', 'Ártico']],
  [3, 'Geografia', 'Qual é a menor unidade da Federação brasileira em área?', ['Distrito Federal', 'Sergipe', 'Alagoas', 'Espírito Santo']],
  [1, 'Raciocínio', 'Na fila do rancho, Ana está na frente de Bia, e Bia está na frente de Caio. Quem está por último?', ['Caio', 'Ana', 'Bia', 'Impossível saber']],
  [1, 'Matemática', 'Qual é a raiz quadrada de 144?', ['12', '14', '11', '16']],
  [1, 'Matemática', 'Quantos lados tem um hexágono?', ['6', '5', '8', '7']],
  [2, 'Conhecimentos gerais', 'Em código Morse, o pedido de socorro SOS é transmitido como:', ['três pontos, três traços, três pontos', 'três traços, três pontos, três traços', 'um ponto e um traço, repetidos', 'seis pontos seguidos']],
  [2, 'Matemática', 'Quanto vale a soma dos ângulos internos de um triângulo?', ['180°', '360°', '90°', '270°']],
  [1, 'Geografia', 'Na rosa dos ventos, qual ponto fica entre o Norte e o Leste?', ['Nordeste', 'Noroeste', 'Sudeste', 'Sudoeste']],
  [3, 'Português', 'Na frase "Marcharam os recrutas sob a chuva", qual é o sujeito?', ['os recrutas', 'a chuva', 'marcharam', 'Sujeito oculto']],
  [2, 'Matemática', 'Um pelotão tem 32 militares. Se 1/4 está de folga, quantos estão de serviço?', ['24', '8', '28', '16']],
  [2, 'Matemática', 'Qual destes números é primo?', ['17', '21', '27', '15']],
  [3, 'Ciências', 'Qual é a velocidade aproximada do som no ar?', ['340 m/s', '34 m/s', '3.400 m/s', '300.000 km/s']],
  [2, 'Raciocínio', 'Um avião decola às 22h40 e o voo dura 3h30. A que horas ele pousa?', ['2h10', '1h10', '2h40', '1h30']],
  [3, 'Raciocínio', 'Todos os cadetes acordam cedo. Lia acorda cedo. Logo:', ['Não dá para afirmar que Lia é cadete', 'Lia é cadete', 'Lia não é cadete', 'Todos que acordam cedo são cadetes']],
  [3, 'Matemática', 'Um soldo de R$ 2.000 teve aumento de 10% e, depois, mais 10%. Qual é o novo valor?', ['R$ 2.420', 'R$ 2.400', 'R$ 2.200', 'R$ 2.440']],
  [2, 'História', 'Qual foi a primeira capital do Brasil?', ['Salvador', 'Rio de Janeiro', 'Brasília', 'São Paulo']]
].map(([lvl, cat, q, a]) => ({ q, a, cat, lvl }));
const poolFor = tr => QZ.filter(q => (tr === 'of' ? q.lvl >= 2 : q.lvl <= 2));
ML.QUIZ = QZ;

// ================= requisitos =================
const whyNot = (tr, G = B.G) => {
  const s = S(G), a = G.me.age;
  if (G.country !== 'BR') return 'concurso só para quem mora no Brasil';
  if (s && s.st === 'expulso') return 'excluíd' + B.o() + ' das fileiras';
  if (s && s.st === 'reserva') return 'você já está na reserva';
  if (s && s.st === 'ativo' && hasMlJob(G) && (s.tr === tr || s.tr === 'of')) return 'você já está nessa carreira';
  if (a < 17) return 'idade mínima 17 anos';
  if (a > AGE_MAX[tr]) return `idade máxima ${AGE_MAX[tr]} anos`;
  const w = baseCheck(defOf(tr === 'of' ? 'ml_ex_of' : 'ml_ex_sgt'));
  if (w.length) return w.join(', ');
  if (G.record && G.record.length) return 'ficha limpa';
  return '';
};
const canEngage = (G = B.G) => {
  if (!G || !G.flags || !G.flags.militar || G.country !== 'BR' || G.royal || G.prison || (G.space && G.space.away)) return false;
  if (G.me.age < 18 || G.me.age > 25 || (G.record && G.record.length)) return false;
  const s = G.ml;
  if (s && (s.eng || ['ativo', 'reserva', 'expulso'].includes(s.st))) return false;
  return !baseCheck(defOf('ml_ex_eng')).length;
};
const agenda = G => { const sp = SPc(); return sp && sp.agendaFull ? sp.agendaFull(G, 'job') : null; };
const inCourse = G => !!(G.edu && ['facul', 'tecnico', 'pos'].includes(G.edu.stage));
const ENG_CONF = () => ['Vida de quartel', `Engajad${B.o()}, você serve em tempo integral no quartel. Se engajar, sua matrícula no curso atual será trancada. Engajar mesmo assim?`, 'Engajar', 'Desistir', '🪖'];

// moradia: transferência com a família vai para a vila militar; fora da ativa, a moradia funcional é devolvida
const famHome = () => !!(B.spouse() || B.kids().some(k => k.age < 18));
const syncHome = G => { const H = B.sys.home; if (H && H.sync) H.sync(G); };
const toVila = G => {
  const nc = G.country === 'BR' && G.ml && POST_CITY[G.ml.post];
  const moved = !!(nc && nc !== G.city);
  if (moved) G.city = nc;
  G.home = null; // o imóvel próprio continua nos bens
  G.rent = { name: 'Moradia funcional (vila militar)', cost: 6000, city: G.city, ml: true };
  syncHome(G);
  return moved ? ` Endereço novo: moradia funcional na vila militar, ${B.emCid(G.city)}.` : ' Endereço novo: moradia funcional na vila militar.';
};
// família fica: a casa continua na cidade, e o texto diz onde você passa a servir
const stay = G => { const pc = G.ml && POST_CITY[G.ml.post]; return pc && pc !== G.city ? ` A família ficou ${B.emCid(G.city)}; você serve em ${pc} e volta para casa nas folgas.` : ` A família ficou ${B.emCid(G.city)}, e o quartel é perto: dá para dormir em casa quase todo dia.`; };
// "Arrumar as malas": quem tem cônjuge ou filho pequeno vai e volta; quem mora só leva a vida para a vila
const moveFor = G => (famHome() ? stay(G) : toVila(G));

// ================= ingresso =================
ML.join = (f, tr) => {
  const G = B.G, d = defOf(`ml_${f}_${tr}`); if (!d) return null;
  const old = G.ml ? norm(G.ml) : {};
  const prev = old.st === 'ativo' && hasMlJob(G) ? old : null; // engajado que passou no concurso: o tempo de serviço continua
  const F = FORCES[f];
  CR().hire(d);
  const memo = tr === 'eng' ? 'Engajou no Exército' : `Aprovad${B.o()} no concurso ${da(tr === 'of' ? F.escO : F.escS)}`;
  const m = G.moments && G.moments[G.moments.length - 1];
  if (m && /^Contratad/.test(m.t)) { m.t = memo; m.icon = F.icon; } else B.memory(memo, F.icon);
  const boss = B.npcs('chefe').slice(-1)[0]; if (boss) boss.job = 'Comandante';
  G.ml = norm({
    f, tr, st: 'ativo', y0: G.year,
    yrs: prev ? prev.yrs : Math.max(old.yrs || 0, tr === 'eng' ? 1 : 0), // o ano do serviço obrigatório conta
    tig: 0, lvl: 0, esc: ESC[tr], bonus: 0,
    meds: old.meds || 0, pun: old.pun || 0, friend: old.friend || 0, band: !!old.band, para: !!old.para,
    inssN: prev ? prev.inssN : 0, salS: prev ? prev.salS : 0,
    rank: d.ladder[0][0], post: prev && prev.post ? prev.post : localPost(f, G), eng: !!old.eng || tr === 'eng', cd: old.cd || {}
  });
  return G.ml;
};
ML.engage = () => {
  const G = B.G;
  if (!canEngage(G)) return null;
  const full = agenda(G); if (full) return { t: full, icon: '🗓️' };
  if (inCourse(G) && SPc() && SPc().endFor) SPc().endFor(G, ['edu']); // engajado vive no quartel: o curso é trancado
  ML.join('ex', 'eng');
  return { ok: true, t: `Você engajou no Exército! Agora é ${B.g('soldado profissional', 'soldada profissional')}, com soldo de ${B.fmt(salary(G))}/ano, rancho garantido e despertador às 5h. Militar temporário fica até ${ENG_MAX} anos; para seguir carreira, dá pra prestar o concurso para sargento por dentro.`, icon: '🪖', c: 'good' };
};
ML.exam = async tr => {
  const G = B.G;
  if (!G || G.prison || B.away()) return null;
  const w = whyNot(tr, G); if (w) return { t: 'Inscrição indeferida: ' + w + '.', icon: '🚫', c: 'bad' };
  const full = agenda(G); if (full) return { t: full, icon: '🗓️' };
  if (G.me.hea < 40) return { t: 'A junta de inspeção de saúde te reprovou antes mesmo da prova: "Volte quando subir uma escada sem pedir água."', icon: '🩺', c: 'bad' };
  if (B.used('ml_conc') >= 1) return { t: 'Concurso militar é uma vez por ano. O edital do próximo sai em breve.', icon: '⏳' };
  const ch = await UI().modal({ icon: '🎖️', title: tr === 'of' ? 'Academia de oficiais' : 'Escola de sargentos', text: 'Para qual força você vai prestar o concurso?', choices: [{ t: '🪖 Exército' }, { t: '⚓ Marinha' }, { t: '✈️ Aeronáutica' }, { t: 'Cancelar' }] });
  if (ch == null || ch < 0 || ch > 2) return null;
  const f = ['ex', 'mb', 'fab'][ch], F = FORCES[f], esc0 = tr === 'of' ? F.escO : F.escS;
  if (inCourse(G) && !await UI().confirm('Regime de internato', `A formação ${na(esc0)} é em tempo integral. Se você passar, sua matrícula no curso atual será trancada. Prestar mesmo assim?`, 'Prestar', 'Desistir', '🎒')) return null;
  if (!B.limit('ml_conc', 1)) return null;
  const need = tr === 'of' ? 5 : 4;
  const q = await B.mini.quiz({ title: 'Concurso: ' + esc0[0], sub: `Acerte ${need} de 6 para passar.`, n: 6, pool: poolFor(tr), time: 18 });
  if (B.G !== G || G.dead) return null;
  const right = (q && q.correct) || 0;
  const score = right + (G.me.int >= 75 ? 1 : 0) + (B.trait('sortudo') && B.chance(0.3) ? 1 : 0);
  if (score < need) return { t: `Você fez a prova ${da(esc0)} e acertou ${right} de 6. Não foi desta vez, mas o cursinho preparatório militar já te mandou mensagem com "50% de desconto só hoje".`, icon: '📝', c: 'bad', keep: true };
  const pTaf = B.clamp(0.4 + (G.me.hea - 50) / 60 + (B.trait('atleta') ? 0.25 : 0) + (Math.max(B.skill('luta'), B.skill('natacao'), B.skill('futebol')) >= 30 ? 0.1 : 0) - (B.trait('preguicoso') ? 0.1 : 0), 0.1, 0.97);
  if (!B.chance(pTaf)) return { t: `Você passou na prova escrita, mas no teste físico ficou pendurad${B.o()} na barra fixa feito roupa no varal. Reprovad${B.o()} no TAF. Bora treinar para o ano que vem.`, icon: '🏃', c: 'bad', keep: true };
  B.setFlag('passouConcurso');
  if (inCourse(G) && SPc() && SPc().endFor) SPc().endFor(G, ['edu']);
  ML.join(f, tr);
  const r = rank(G), full2 = /Escola|Academia|Curso/.test(r) ? r : `${r} ${da(esc0)}`;
  return { t: `${B.g('APROVADO', 'APROVADA')}! Você passou na prova, na inspeção de saúde e no TAF. Agora é ${full2}, ${F.no}. Formatura em ${B.anos(ESC[tr])}. Soldo de formação: ${B.fmt(salary(G))}/ano. ${B.g('Corte de cabelo: máquina zero.', 'Cabelo: coque regulamentar, todo dia.')}`, icon: F.icon, c: 'good big', confetti: true };
};

// ================= marcos da carreira =================
const graduate = G => {
  const s = G.ml, j = G.job, F = FN(s), e0 = school(s);
  j.lvl = 1; s.lvl = 1; s.tig = 0; s.formY = G.year; s.post = B.pick(POSTS[s.f]);
  s.rank = rankRaw(G);
  const r = rank(G);
  let extra = '';
  if (s.tr === 'of') {
    const e = G.edu; e.level = Math.max(e.level || 0, 4); e.degrees = e.degrees || [];
    e.degrees.push(`Bacharelado em Ciências ${s.f === 'mb' ? 'Navais' : s.f === 'fab' ? 'Aeronáuticas' : 'Militares'} (${e0[0]})`);
    if (s.f === 'fab') { e.majors = e.majors || []; if (!e.majors.includes('aviacao')) e.majors.push('aviacao'); }
    extra = ' De quebra, ganhou um diploma de bacharel.';
  }
  B.stat('hap', 12); B.setFlag('ml_formado');
  B.memory(`Formou-se ${na(e0)} como ${r}`, '🎓');
  B.log(`🎓 FORMATURA! Depois de ${B.anos(ESC[s.tr])} ${na(e0)}, você recebeu ${s.tr === 'of' ? 'a espada de oficial' : 'as divisas de sargento'} e agora é ${r}. Primeira lotação: ${s.post}.${moveFor(G)} Novo soldo: ${B.fmt(salary(G))}/ano.${extra}`, 'good big'); // quem mora só vai para a vila militar da cidade do posto; família fica e você vai e volta
};
const promote = (G, senior) => {
  const s = G.ml, j = G.job, d = defOf(j.id);
  s.lvl = Math.min(s.lvl + 1, d.ladder.length - 1); j.lvl = s.lvl; j.raise = 0;
  s.tig = 0; s.bonus = 0; s.promoY = G.year; s.rank = d.ladder[s.lvl][0];
  const r = rank(G), gen = s.tr === 'of' && s.lvl >= GEN;
  B.stat('hap', gen ? 12 : 8);
  if (gen) B.setFlag('ml_general');
  if (s.lvl === d.ladder.length - 1) B.setFlag('topCareer');
  if (MEM_LVL[s.tr].includes(s.lvl)) B.memory(`Promovid${B.o()} a ${r}`, gen ? '⭐' : '🎖️');
  const sal = B.fmt(salary(G));
  if (gen) B.log([`⭐ O Alto Comando escolheu você: promoção a ${r}! Estrela no ombro, carro oficial (velhinho) e agenda lotada de solenidades. Novo soldo: ${sal}/ano.`, `⭐ Mais uma estrela no ombro: ${r}. Trocaram a placa da porta, a da vaga e a da cadeira. Novo soldo: ${sal}/ano.`, `⭐ ${r}. Não tem mais degrau. A tropa entrou em forma, a banda tocou e você procurou alguém para bater continência primeiro. Novo soldo: ${sal}/ano.`][B.clamp(s.lvl - GEN, 0, 2)], 'good big');
  else if (s.tr === 'eng') B.log(`🎖️ Você fez o curso de cabo e foi promovid${B.o()} a ${r}! A divisa nova brilha mais que o coturno. Novo soldo: ${sal}/ano.`, 'good big');
  else if (senior) B.log(`🎖️ Promoção por antiguidade: você agora é ${r}. Não foi por brilho, foi por calendário, mas o soldo novo é igualzinho: ${sal}/ano.`, 'good big');
  else B.log(B.freshPick('ml_pro', [`🎖️ Promoção! Você agora é ${r}. Novo soldo: ${sal}/ano.`, `🎖️ Saiu no boletim, na segunda página: você agora é ${r}. Novo soldo: ${sal}/ano. Recortaram a página antes de você chegar e te deram de presente.`, `🎖️ Você foi promovid${B.o()} a ${r}! Novo soldo: ${sal}/ano. Passou o dia respondendo continência de quem ontem te chamava pelo apelido.`, `🎖️ Promoção: ${r}. Novo soldo: ${sal}/ano. A costureira do quartel trocou as divisas em nove minutos e cobrou em pudim.`, `🎖️ Leram o seu nome na formatura e depois o posto: ${r}. Novo soldo: ${sal}/ano. Você já sabia, e a perna tremeu do mesmo jeito.`, `🎖️ Agora você é ${r}. Novo soldo: ${sal}/ano. O telefonista já atende diferente quando é você.`, `🎖️ Promoção a ${r}, com aperto de mão, foto e um certificado que não cabe na gaveta. Novo soldo: ${sal}/ano.`]), 'good big');
};
// promoção: interstício cumprido + desempenho (ou antiguidade nos postos iniciais); generalato é escolha do Alto Comando
const tryPromo = G => {
  const s = G.ml, j = G.job, d = defOf(j.id);
  if (!d || s.lvl >= d.ladder.length - 1) return;
  const need = (INTER[s.tr] || [])[s.lvl] ?? 3, have = s.tig + (s.bonus || 0);
  if (have < need) return;
  const next = s.lvl + 1, thr = (THR[s.tr] || [])[s.lvl] ?? 60;
  if (s.tr === 'of' && next === GEN) {
    if (s.genNo) return;
    if (have >= need + GEN_WIN) { s.genNo = true; B.log('Seu tempo de coronel passou sem a estrela de general. Faz parte: o Alto Comando escolhe pouquíssimos, e a sua farda continua cheia de história.'); return; }
    if (j.perf < thr) { if (s.qa !== s.lvl) { s.qa = s.lvl; B.log('Saiu a lista de promoções a oficial-general e seu nome nem foi cogitado. O Alto Comando só olha para desempenho exemplar.'); } return; }
    const p = 0.03 + (j.perf - thr) / 400 + Math.max(0, G.me.int - 65) / 500 + Math.min(3, s.meds || 0) * 0.015;
    if (B.chance(p)) promote(G);
    else if (B.chance(0.5)) B.log(B.freshPick('ml_lst', ['Saiu a lista de promoções a oficial-general e seu nome não estava. O Alto Comando escolhe pouquíssimos por ano. Quem sabe no próximo.', 'A lista de generais saiu sem você. O telefone tocou o dia todo: eram pessoas perguntando se você já tinha visto a lista.', 'Leram os nomes dos novos oficiais-generais em ordem alfabética. Passaram pela sua letra e não pararam.', 'Mais uma lista de generais sem o seu nome. Você mandou parabéns para dois colegas de turma e passou a ferro a própria farda.']));
    return;
  }
  if (j.perf >= thr) {
    const p = s.tr === 'of' && next > GEN ? 0.25 + (j.perf - thr) / 100 : 0.55 + (j.perf - thr) / 80;
    if (B.chance(B.clamp(p, 0.05, 0.95))) promote(G);
    return;
  }
  if (s.lvl < SENIOR[s.tr] && have >= need + 3 && j.perf >= 30 && B.chance(0.4)) { promote(G, true); return; }
  if (s.qa !== s.lvl) { s.qa = s.lvl; B.log('Seu nome ficou fora do quadro de acesso à promoção: o conceito do comando pesou. Mais dedicação ajuda.'); }
};
// reserva remunerada: integral com 35 anos de serviço, proporcional antes disso
ML.reserve = (G, auto) => {
  const s = S(G); if (!s) return null;
  const d = defOf(`ml_${s.f}_${s.tr}`), lvl = Math.min(s.lvl, d.ladder.length - 1);
  const frac = Math.min(1, s.yrs / 35);
  s.rank = d.ladder[lvl][0]; s.pen = Math.round(d.ladder[lvl][1] * frac); s.st = 'reserva'; s.ret = G.year;
  const r = fixT(s.rank);
  // os anos de farda não contam de novo no INSS (a reserva remunerada já paga por eles)
  G.flags.inssYears = Math.max(0, (G.flags.inssYears || 0) - s.inssN);
  G.flags.salN = Math.max(0, (G.flags.salN || 0) - s.inssN);
  G.flags.salSum = Math.max(0, (G.flags.salSum || 0) - s.salS);
  s.inssN = 0; s.salS = 0;
  if (hasMlJob(G)) CR().quit(true);
  B.setFlag('ml_reserva');
  B.memory(`Passou para a reserva como ${r}`, '🎖️');
  const prov = `${B.fmt(B.price(s.pen))}/ano${frac < 1 ? ` (proporcionais: ${Math.round(frac * 100)}%)` : ' (integrais)'}`;
  const t = auto
    ? `🎖️ ${B.anos(s.yrs)} de farda: chegou a hora da reserva remunerada. Você se despede da ativa como ${r}, com proventos de ${prov}. A farda de gala vai para o cabide de honra.`
    : `Seu pedido de passagem para a reserva saiu no boletim. Depois de ${B.anos(s.yrs)} de serviço, você agora é ${r} da reserva, com proventos de ${prov}. O despertador das 5h foi aposentado junto.`;
  if (auto) B.log(t, 'good big');
  return { t, icon: '🎖️', c: 'good big', confetti: true };
};
// fim do engajamento: militar temporário recebe compensação pecuniária (um soldo por ano de serviço)
const discharge = G => {
  const s = G.ml, j = G.job, d = defOf(j.id);
  const v = Math.round(B.price(d.ladder[Math.min(j.lvl, d.ladder.length - 1)][1] / 13 * s.yrs));
  s.rank = rankRaw(G); const r = rank(G);
  s.st = 'licenciado'; CR().quit(true);
  B.money(v);
  B.memory(`Deu baixa do Exército como ${r}`, '🪖');
  B.log(`🪖 Fim do engajamento: militar temporário fica no máximo ${ENG_MAX} anos. Você foi licenciad${B.o()} como ${r}, recebeu ${B.fmt(v)} de compensação pecuniária e uma salva de palmas do pelotão. A farda foi para o fundo do armário (e o coturno, para a horta).`, 'good');
};
// o emprego sumiu por fora (prisão, demissão, emigração, Marte, outro emprego...)
const leave = G => {
  const s = G.ml, F = FN(s), r = fixT(s.rank || 'Militar');
  if (G.prison) {
    s.st = 'expulso';
    B.log(`Com a condenação, você foi excluíd${B.o()} das Forças Armadas a bem da disciplina. A patente de ${r} ficou para trás.`, 'bad');
    B.memory('Excluíd' + B.o() + ' das Forças Armadas', '⛓️');
    return;
  }
  if (s.yrs >= 30) {
    // militar não se aposenta pelo INSS: com 30+ anos de serviço, sair da ativa é passar para a reserva
    if (G.flags.retired && G.pension) { G.flags.retired = false; G.pension = 0; B.log('Militar não se aposenta pelo INSS: o pedido virou passagem para a reserva remunerada.'); }
    ML.reserve(G, true);
    return;
  }
  s.st = 'baixa';
  const why = (G.space && G.space.away) ? 'Para embarcar na missão espacial, você pediu licenciamento das Forças Armadas.'
    : G.country !== 'BR' ? `Ao se mudar de país, você deu baixa ${F.de}.`
    : `Você deu baixa ${F.de} e voltou à vida civil.`;
  B.log(`${why} Foram ${B.anos(s.yrs)} de serviço; você saiu como ${r}.`);
};
// emprego militar sem estado (save antigo, herança, evento de outro pacote): adota
const adopt = G => {
  const j = G.job, p = parse(j.id), old = G.ml ? norm(G.ml) : {};
  G.ml = norm({ f: p.f, tr: p.tr, st: 'ativo', y0: G.year, yrs: Math.max(old.yrs || 0, j.yrs || 0), tig: 0, lvl: j.lvl || 0, esc: (j.lvl || 0) === 0 ? ESC[p.tr] : 0, meds: old.meds || 0, pun: old.pun || 0, friend: old.friend || 0, rank: rankRaw(G), post: localPost(p.f, G), eng: !!old.eng || p.tr === 'eng', cd: old.cd || {} });
};

// ================= ciclo anual =================
// antes do career.js (40): sincroniza o estado e impede a promoção genérica (aqui é por interstício + desempenho)
B.on('year', G => {
  if (G.dead) return;
  if (hasMlJob(G) && !(G.ml && G.ml.st === 'ativo')) adopt(G);
  const s = S(G); if (!s || s.st !== 'ativo') return;
  if (!hasMlJob(G)) { leave(G); return; }
  const j = G.job, p = parse(j.id); s.f = p.f; s.tr = p.tr;
  if (j.lvl !== s.lvl) { // promovido por evento de outro pacote: vale
    if (s.lvl === 0 && j.lvl > 0 && s.esc > 0) s.esc = 0;
    s.lvl = j.lvl; s.tig = 0; s.rank = rankRaw(G);
  }
  j.yrsLvl = -99; j.raise = 0;
}, 39);
// depois do career.js (salário, desempenho): formação, promoções, engajamento, reserva
B.on('year', G => {
  if (G.dead) return;
  const s = S(G); if (!s) return;
  if (s.st === 'reserva') {
    if (G.prison && (G.prison.total || 0) >= 2) { s.st = 'expulso'; B.log('Com a condenação a mais de dois anos, você perdeu o posto, a patente e os proventos da reserva.', 'bad'); return; }
    if (s.pen > 0) B.earn(B.price(s.pen));
    return;
  }
  if (s.st !== 'ativo' || !hasMlJob(G) || G.prison || (G.space && G.space.away)) return;
  const j = G.job;
  s.yrs++; s.tig++; s.inssN++; s.salS += salary(G) / (G.cpi || 1); // em reais de hoje, como o salSum do INSS (career.js)
  if (s.esc > 0) {
    s.esc--;
    if (j.perf < 25 && B.chance(0.35)) {
      const e0 = school(s); s.st = 'baixa'; CR().quit(true);
      B.log(`Você foi desligad${B.o()} ${da(e0)} por baixo rendimento. O instrutor disse que "nem todo mundo nasceu para o coturno".`, 'bad');
      B.stat('hap', -10);
      return;
    }
    if (s.esc === 0) graduate(G);
    return;
  }
  if (s.tr === 'eng' && s.yrs >= ENG_MAX) { discharge(G); return; }
  const gen = s.tr === 'of' && s.lvl >= GEN;
  if (s.yrs >= (gen ? 40 : 35) || G.me.age >= (gen ? 66 : 62)) { ML.reserve(G, true); return; }
  tryPromo(G);
  if (B.chance(0.4)) B.stat('hea', 1); // rotina de treino físico
}, 41);
// fim do ano: largou a farda por evento genérico (food truck, mudança, outro emprego...) → baixa no mesmo ano;
// fora da ativa, a moradia funcional da vila militar é devolvida
B.on('afterYear', G => {
  if (!G || G.dead || !G.me) return;
  if (G.ml && G.ml.st === 'ativo' && !hasMlJob(G)) { norm(G.ml); leave(G); }
  if (G.rent && G.rent.ml && !G.prison && !(G.ml && G.ml.st === 'ativo' && hasMlJob(G))) {
    G.rent = { name: 'Apartamento alugado', cost: 14000, city: G.city };
    B.log('Fora da ativa, você devolveu a moradia funcional da vila militar e alugou um apartamento comum. A continência para o porteiro ficou de herança.');
    syncHome(G);
  }
});

// ================= ações =================
ML.train = () => {
  const G = B.G; if (!active(G)) return null;
  if (!B.limit('ml_taf', 1)) return { t: 'Você já treinou pesado este ano. O joelho pediu férias.', icon: '🦵' };
  B.stat('hea', B.rand(2, 4)); perf(B.rand(3, 6)); B.skill(FN(G.ml).skill, 2);
  return { t: alto(G) && B.chance(0.7) ? B.freshPick('ml_trv', [
    'Você correu com a tropa às cinco e meia. Ninguém teve coragem de te ultrapassar, e o ritmo agradeceu.',
    'Você fez as flexões na frente de todo mundo. Contaram em voz alta, e pularam o onze por gentileza.',
    'O preparador físico do quartel pediu licença, pediu desculpa e pediu mais dez.',
    'Você treinou de madrugada, para ninguém ver. O sentinela viu e bateu continência para a sua prancha.',
    'Você nadou mil metros na piscina do quartel. Esvaziaram as raias do lado, por respeito, e você sentiu falta de companhia.',
    'Você caminhou quinze quilômetros com um grupo de recrutas. Eles contaram os seus casos na volta, já com exagero.',
    `Você jogou vôlei com a guarda e perdeu. Demoraram o jogo inteiro para ter coragem de ganhar de você.`
  ]) : B.freshPick('ml_tr', [
    'Corrida às 5h, barra fixa, flexões e abdominais até o sol nascer. No próximo TAF, você vai voar.',
    'Você deu tantas voltas na pista que o cachorro da guarda desistiu de te acompanhar.',
    `Natação de farda, pista de obstáculos e subida na corda. Você saiu destruíd${B.o()} e orgulhos${B.o()}.`,
    'Você marchou vinte quilômetros com mochila. No quilômetro doze, a mochila já tinha nome.',
    'Você fez barra até o braço esquecer o resto do corpo. À noite, pediu ajuda para escovar os dentes.',
    'Você correu na frente do pelotão cantando. No terceiro quilômetro, o pelotão cantava e você só mexia a boca.',
    'Você subiu a corda, desceu a corda e deixou a palma da mão lá em cima.',
    'Rastejou por baixo do arame com barro até a orelha. Achou um botão de 1987 e entregou no achados e perdidos.',
    'Você correu na areia fofa. A areia ganhou, mas por pouco.',
    'Você treinou transposição de muro até o muro parecer mais baixo. Depois mediram, e ele era mais baixo mesmo.',
    'Você carregou um colega nas costas por um quilômetro. Na volta, ele te devolveu a gentileza e reclamou o caminho todo.',
    'Circuito de força no pátio, debaixo de sol. O corneteiro errou o toque de descanso e ninguém corrigiu.'
  ]), icon: '🏃', c: 'good' };
};
ML.study = () => {
  const G = B.G; if (!active(G)) return null;
  if (!B.limit('ml_estudo', 1)) return { t: 'Chega de apostila por este ano. Seu cérebro pediu licença.', icon: '📚' };
  B.stat('int', B.rand(1, 2)); perf(B.rand(4, 8));
  return { t: G.ml.esc > 0
    ? B.freshPick('ml_esc', ['Você virou noites estudando regulamento, topografia e a diferença entre "sentido" e "descansar". Nota alta na prova da escola!', 'Você decorou o mapa inteiro da região. Na prova prática, choveu e o mapa virou sopa. Você foi de memória e chegou.', 'Você estudou de lanterna debaixo do cobertor. O plantão viu a luz e pediu a matéria emprestada.', 'Você tirou nove e meio em legislação militar. O meio ponto foi uma vírgula, e o instrutor não negocia vírgula.'])
    : B.freshPick('ml_est', ['Você fez o curso de aperfeiçoamento e voltou falando "sinergia operacional" até no almoço de domingo.', 'Curso de liderança concluído: agora você motiva a tropa e organiza a fila do rancho em tempo recorde.', 'Você fez o curso de idiomas da força e já pede café em três línguas.', 'Você passou três meses num curso de logística. Agora arruma o porta-malas como quem carrega um avião.', 'Curso de primeiros socorros em campanha: você enfaixou um colega tão bem que ele não conseguiu pegar o diploma.', 'Você fez o curso de comunicações e aprendeu a soletrar tudo com código. Pedir pizza agora leva onze minutos.', 'Você apresentou um trabalho sobre abastecimento de tropa. A pergunta mais difícil foi sobre o feijão.']),
    icon: '📚', c: 'good' };
};
ML.transfer = () => {
  const G = B.G, s = S(G); if (!formed(G)) return null;
  if (!B.limit('ml_transf', 1)) return { t: 'Um pedido de transferência por ano. O setor de pessoal já colou seu nome num bilhetinho no monitor.', icon: '🗂️' };
  if (!B.chance(0.6)) return { t: B.freshPick('ml_trn', ['Pedido de transferência negado por "conveniência do serviço". Tradução: fica onde está.', 'O pedido de transferência voltou com um carimbo, uma assinatura ilegível e um "não" bem legível.', 'Negaram a transferência. O argumento foi que você faz falta. Ninguém tinha dito isso antes.']), icon: '📄', c: 'bad' };
  const np = B.pick(POSTS[s.f].filter(x => x !== s.post)); s.post = np;
  B.stat('hap', B.rand(-2, 5));
  const pt = B.partner(); if (pt) B.bond(pt, -2);
  const home = toVila(G); // pedido seu: a casa vai junto
  return { keep: true, t: `Transferência aprovada! Você foi para ${np}.${pt ? ` ${B.first(pt)} fez as malas resmungando, mas foi.` : ''}${home}`, icon: '🗺️', c: 'good' };
};
const STORIES = ['do mapa que estava de cabeça para baixo por duas horas', 'do cachorro que entrou em forma e ficou até o fim', 'da corneta entupida no dia da visita do comandante', 'do colega que bateu continência para um manequim', 'do acampamento debaixo de chuva', 'do sargento que acordava o batalhão só de pigarrear', 'da faxina em que até uma pedra do jardim foi pintada de branco', 'do dia em que o rancho serviu feijoada e o pelotão inteiro cochilou em pé'];
ML.story = () => {
  const G = B.G; if (!inReserve(G)) return null;
  if (!B.limit('ml_hist', 1)) return { t: 'Você já contou a história do acampamento na chuva este ano. Três vezes.', icon: '📖' };
  const fam = B.npcs(['conjuge', 'namorado', 'noivo', 'filho', 'neto']).filter(p => p.age >= 6);
  const p = fam.length ? B.pick(fam) : null, h = B.freshPick('ml_hst', STORIES);
  B.stat('hap', 3);
  if (p) { B.bond(p, B.chance(0.6) ? 3 : -1); return { t: `Você contou para ${B.first(p)} a história ${h}. ${B.gp(p, 'Ele', 'Ela')} ${B.freshPick('ml_hsr', ['fingiu surpresa pela décima vez', 'pediu para contar de novo', 'já sabia o final, mas riu igual', 'corrigiu um detalhe, e estava com a razão', 'perguntou se desta vez o final era outro'])}.`, icon: '📖', c: 'good' }; }
  return { t: `Você contou a história ${h} para o porteiro do prédio. Ele bateu continência.`, icon: '📖', c: 'good' };
};

// ================= telas =================
const trName = s => (s.tr === 'of' ? 'Oficial' : s.tr === 'sgt' ? 'Praça de carreira' : 'Praça temporária');
const promoNote = G => {
  const s = G.ml, j = G.job, d = defOf(j.id);
  if (s.tr === 'eng') {
    const left = Math.max(0, ENG_MAX - s.yrs);
    return `${s.lvl === 0 ? 'Promoção a Cabo depois de 2 anos com bom conceito. ' : ''}Militar temporário: ${left > 1 ? 'faltam ' + B.anos(left) + ' para o fim do engajamento' : 'último ano de engajamento'}. Para seguir carreira, passe no concurso para sargento.`;
  }
  if (s.lvl >= d.ladder.length - 1) return 'Você chegou ao topo da carreira. Daqui, só a reserva (com todas as honras).';
  const need = INTER[s.tr][s.lvl] ?? 3, left = Math.max(0, need - s.tig - s.bonus), next = fixT(d.ladder[s.lvl + 1][0]);
  const gen = s.tr === 'of' && s.lvl + 1 >= GEN;
  return `Próxima patente: <b>${esc(next)}</b>. ${left ? `Interstício: faltam cerca de ${B.anos(left)}.` : `Interstício cumprido: agora contam o desempenho${gen ? ' e a escolha do Alto Comando' : ''}.`}`;
};
const viewActive = () => {
  const G = B.G, s = S(G), F = FN(s), e0 = school(s);
  const top = `<div class="prof"><div class="pa" style="font-size:50px">${F.icon}</div><div><h4>${esc(rank(G))}</h4><p>${esc(F.n)} · ${esc(trName(s))} · ${esc(B.anos(s.yrs))} de serviço</p><p>${s.esc > 0 ? 'Em formação: ' + esc(e0[0]) : 'Lotação: ' + esc(s.post)}${s.meds ? ' · 🏅 ' + s.meds : ''}</p></div></div>`;
  const items = [];
  if (s.esc > 0) items.push({ note: `🎓 ${s.esc === 1 ? 'A formatura é no ano que vem!' : 'Faltam ' + esc(B.anos(s.esc)) + ' para a formatura.'}` });
  else items.push({ note: promoNote(G) });
  items.push({ h: 'Rotina', r: B.fmt(salary(G)) + '/ano' });
  items.push({ icon: '🏃', t: 'Treinar para o TAF', s: 'Saúde e conceito com o comando', fn: () => UI().act(ML.train) });
  items.push({ icon: '📚', t: s.esc > 0 ? 'Estudar para as provas da escola' : 'Fazer um curso de aperfeiçoamento', s: 'Conta pontos na promoção', fn: () => UI().act(ML.study) });
  if (!(s.esc > 0)) items.push({ icon: '🗺️', t: 'Pedir transferência', s: 'Trocar de lotação', fn: () => UI().act(ML.transfer) });
  const ex = [];
  if (s.tr === 'eng' && !whyNot('sgt', G)) ex.push({ icon: '🎖️', t: 'Concurso para sargento', s: 'Exército, Marinha ou Aeronáutica · 2 anos de formação', fn: () => UI().act(() => ML.exam('sgt')) });
  if (s.tr !== 'of' && !(s.esc > 0) && !whyNot('of', G)) ex.push({ icon: '⭐', t: 'Concurso para a academia de oficiais', s: 'Até 22 anos · 4 anos de formação', fn: () => UI().act(() => ML.exam('of')) });
  if (ex.length) items.push({ h: 'Subir na carreira' }, ...ex);
  if (s.yrs >= 30 && !(s.esc > 0)) {
    const frac = Math.min(1, s.yrs / 35);
    items.push({ h: 'Reserva' }, { icon: '🎖️', t: 'Pedir passagem para a reserva', s: frac >= 1 ? 'Proventos integrais' : `Proventos proporcionais (${Math.round(frac * 100)}%)`, fn: () => UI().act(async () => { if (!await UI().confirm('Passar para a reserva?', 'Deixar a ativa e viver dos proventos da reserva remunerada?', 'Pedir a reserva', 'Ainda não', '🎖️')) return null; if (!active(B.G)) return null; return ML.reserve(B.G, false); }) });
  }
  return { title: F.n, top, items };
};
const viewReserve = () => {
  const G = B.G, s = S(G), F = FN(s);
  return {
    title: 'Reserva',
    top: `<div class="prof"><div class="pa" style="font-size:50px">${F.icon}</div><div><h4>${esc(fixT(s.rank))} da reserva</h4><p>${esc(F.n)} · ${esc(B.anos(s.yrs))} de serviço</p><p>Na reserva desde ${s.ret || G.year}${s.meds ? ' · 🏅 ' + s.meds : ''}</p></div></div>`,
    items: [
      { note: `Proventos da reserva remunerada: <b>${esc(B.fmt(B.price(s.pen)))}/ano</b> (o Leão leva a parte dele). Dá para trabalhar como civil sem perder os proventos.` },
      { icon: '📖', t: 'Contar histórias do quartel', s: 'A família já sabe de cor', fn: () => UI().act(ML.story) }
    ]
  };
};
const viewEntry = () => {
  const G = B.G, s = S(G), items = [];
  items.push({ note: 'Concurso público com prova, inspeção de saúde e teste físico (TAF). Requisitos: Ensino Médio completo, ficha limpa e boa saúde. Escola de sargentos: 17 a 25 anos, 2 anos de formação. Academia de oficiais: 17 a 22 anos, 4 anos de formação. Uma tentativa por ano.' });
  if (s && s.st === 'expulso') { items.push({ empty: 'Quem foi excluído a bem da disciplina não volta às fileiras.' }); return { title: 'Forças Armadas', items }; }
  if (s && s.st !== 'ativo') items.push({ icon: '📁', t: `Ex-militar: ${fixT(s.rank)}`, s: `${B.anos(s.yrs)} de serviço ${FN(s).no}` });
  if (canEngage(G)) items.push({ icon: '🪖', t: 'Engajar no Exército', s: 'Soldado temporário, sem concurso (você já serviu)', fn: () => UI().act(async () => { if (inCourse(B.G) && !await UI().confirm(...ENG_CONF())) return null; return ML.engage(); }) });
  const ws = whyNot('sgt', G), wo = whyNot('of', G);
  items.push({ icon: '🎖️', t: 'Concurso: escola de sargentos', s: ws ? 'Requer: ' + ws : 'Exército, Marinha ou Aeronáutica · 2 anos de formação', dis: !!ws, fn: ws ? null : () => UI().act(() => ML.exam('sgt')) });
  items.push({ icon: '⭐', t: 'Concurso: academia de oficiais', s: wo ? 'Requer: ' + wo : 'Exército, Marinha ou Aeronáutica · 4 anos de formação', dis: !!wo, fn: wo ? null : () => UI().act(() => ML.exam('of')) });
  return { title: 'Forças Armadas', items };
};
ML.view = () => {
  const G = B.G, s = S(G);
  if (s && s.st === 'ativo' && hasMlJob(G)) return viewActive();
  if (s && s.st === 'reserva') return viewReserve();
  return viewEntry();
};
B.addMenu('career', {
  id: 'ml_forcas', order: 55, min: 17,
  cond: G => !!G.ml || (G.country === 'BR' && (G.me.age <= 25 || canEngage(G))),
  item: G => {
    const s = S(G);
    let t = 'Forças Armadas', sub = 'Concurso para sargento ou oficial', icon = '🎖️';
    if (s && s.st === 'ativo' && hasMlJob(G)) { t = FN(s).n; icon = FN(s).icon; sub = `${rank(G)} · ${B.anos(s.yrs)} de serviço`; }
    else if (s && s.st === 'reserva') sub = `${fixT(s.rank)} da reserva · ${B.fmt(B.price(s.pen))}/ano`;
    else if (s && s.st === 'expulso') sub = 'Excluíd' + B.o() + ' das fileiras';
    else if (s) sub = `Ex-militar (${fixT(s.rank)})${G.me.age <= 25 ? ' · concurso para sargento ou oficial' : ''}`;
    else if (canEngage(G)) sub = 'Engajar ou prestar concurso';
    return [{ h: 'Forças Armadas' }, { icon, t, s: sub, go: true, fn: () => UI().push(ML.view) }];
  }
});

// ================= eventos =================
const oA = g => (g === 'f' ? 'A' : 'O'), oa = g => (g === 'f' ? 'a' : 'o');

B.ev({ id: 'ml_engajar', min: 19, max: 20, p: 0.9, cond: G => canEngage(G) && !G.flags.ml_engNo, icon: '🪖', dx: 'O fim do serviço militar', title: 'Fim do serviço militar',
  text: G => `Seu ano de serviço militar acabou. No último dia, o comandante da companhia te chamou: "Você leva jeito. Quer engajar e continuar na tropa?" Engajad${B.o()}, você vira ${B.g('soldado profissional temporário', 'soldada profissional temporária')} e ainda pode prestar o concurso para sargento por dentro.${inCourse(G) ? ' Só que é vida de quartel em tempo integral: engajar tranca a sua matrícula no curso atual.' : ''}`,
  choices: [
    { t: 'Engajar!', sub: `Soldado temporário · até ${ENG_MAX} anos`, fx: () => { const r = ML.engage(); if (!r || !r.ok) return (r && r.t) || 'Na hora de assinar, faltou um documento. Fica para outra vez.'; return { t: r.t, c: 'good' }; } },
    { t: 'Dar baixa e voltar à vida civil', fx: () => { B.setFlag('ml_engNo'); B.addItem({ kind: 'item', name: 'Boina do serviço militar', icon: '🪖', value: B.price(40) }); return 'Você deu baixa, pegou o certificado de reservista e guardou a boina de recordação. O despertador das 5h vai fazer falta (mentira).'; } }
  ] });

B.ev({ id: 'ml_voluntaria', min: 18, max: 18, p: 0.35, cond: G => G.me.g === 'f' && G.country === 'BR' && G.year >= 2026 && !G.flags.militar && !G.ml && !G.royal && !G.prison && !B.away(), icon: '🎖️', title: 'Alistamento voluntário',
  text: 'Abriram as inscrições do serviço militar voluntário feminino. Um ano de quartel, cabelo preso em coque regulamentar e acordar às 5h. Se você quiser.',
  choices: [
    { t: 'Me alistar', fx: () => { B.setFlag('militar'); B.stat('hea', 8); B.stat('karma', 2); B.skill('luta', 6); B.memory('Serviu o Exército como voluntária', '🎖️'); return { t: 'Você serviu um ano no Exército. Aprendeu a arrumar a cama em 30 segundos e a marchar até na fila do pão.', c: 'good' }; } },
    { t: 'Agradecer e seguir a vida civil', fx: () => 'Você ficou na vida civil, mas guardou o panfleto. Vai que.' }
  ] });

B.ev({ id: 'ml_formatura', min: 17, max: 70, p: 1, once: false, cond: G => active(G) && G.ml.formY === G.year && G.ml.formEv !== G.year,
  setup: G => { G.ml.formEv = G.year; return { e0: school(G.ml) }; },
  icon: '🎓', title: 'Dia de formatura',
  text: (G, c) => `Formatura ${da(c.e0)}: farda de gala, banda tocando, família na arquibancada com cartaz e faixa. Você sai de lá como ${rank(G)}.`,
  choices: [
    { t: 'Jogar o quepe para o alto', fx: () => { B.stat('hap', 6); return { t: 'Você jogou o quepe para o alto junto com a turma toda e pegou de volta o de outra pessoa, dois números maior. Ficou de recordação.', c: 'good' }; } },
    { t: 'Correr para abraçar a família', fx: () => {
      const m = B.npcs('mae').find(p => !p.away), pt = B.partner(), ps = B.parents().filter(p => !p.away).concat(pt ? [pt] : []);
      ps.forEach(p => B.bond(p, 6)); B.stat('hap', 5);
      if (m) return { t: `${B.first(m)} chorou mais do que no último capítulo da novela e mostrou sua foto de farda para metade da arquibancada.`, c: 'good' };
      if (pt) return { t: `${B.first(pt)} gritou seu nome tão alto que o comandante olhou. Valeu cada segundo.`, c: 'good' };
      return { t: 'Você abraçou os colegas de turma, a família que a farda te deu. Teve choro, tapinha nas costas e promessa de churrasco.', c: 'good' };
    } },
    { t: 'Tirar 300 fotos de farda de gala', fx: () => { B.stat('hap', 4); return 'Você tirou 300 fotos de farda de gala. A foto de perfil está garantida pelos próximos dez anos.'; } }
  ] });

B.ev({ id: 'ml_acampamento', min: 17, max: 62, p: 0.07, cond: G => active(G) && !alto(G), icon: '⛺', title: 'Acampamento debaixo de chuva',
  text: G => `Exercício de campo: três dias no mato. No primeiro, choveu. No segundo, choveu mais. No terceiro, ${G.ml.f === 'mb' ? 'até o pessoal da Marinha achou que era água demais' : 'o rio resolveu acampar junto com vocês'}.`,
  choices: [
    { t: 'Montar a barraca na parte alta', sub: 'Exige cabeça', fx: G => { if (B.chance(0.45 + G.me.int / 200)) { perf(5); return { t: `Você armou a barraca no alto, cavou uma valeta em volta e dormiu sequinh${B.o()}. De manhã, metade do pelotão boiava. O comandante anotou seu nome (no bom sentido).`, c: 'good' }; } B.stat('hap', -3); return { t: 'Você escolheu a parte alta... de um formigueiro. Choveu água e formiga ao mesmo tempo.', c: 'bad' }; } },
    { t: 'Contar histórias para animar a tropa', fx: () => { B.stat('hap', 4); perf(1); return 'Você contou a história da loira do banheiro, versão quartel. Ninguém dormiu, mas ninguém reclamou da chuva.'; } },
    { t: () => `Dormir escondid${B.o()} na cabine do caminhão`, sub: 'Arriscado', fx: G => { if (B.chance(0.4)) { B.stat('hea', 2); return 'Você dormiu feito um bebê no caminhão. Acordou com o motorista te encarando, mas ele também estava escondido.'; } perf(-6); G.ml.pun++; return { t: `O sargento abriu a porta do caminhão às 3h. Você passou o resto da noite de sentinela debaixo da chuva, com uma lanterna fraca e muita reflexão.`, c: 'bad' }; } }
  ] });

B.ev({ id: 'ml_ordem_unida', min: 17, max: 62, p: 0.05, once: false, cond: G => active(G) && cool(G, 'ou', 4),
  fx: G => {
    mark(G, 'ou');
    if (B.chance(0.35)) { perf(2); return { t: B.freshPick('ml_oug', ['🪖 Seu pelotão ganhou o concurso interno de ordem unida. Vocês marcharam tão sincronizados que pareciam um único bicho de quarenta pernas.', '🪖 Segundo lugar na ordem unida. O primeiro tinha um tambor, e tambor devia contar como arma.', '🪖 O seu pelotão fez meia-volta tão junto que levantou poeira em linha reta. O comandante pediu para repetir, só para ver.']), c: 'good' }; }
    return B.freshPick('ml_oud', [
      '🪖 Na ordem unida, o comando foi "direita, volver!" e você volveu para a esquerda. Ficou cara a cara com o pelotão inteiro.',
      '🪖 Depois de meses de ordem unida, você passou a marchar até na fila do supermercado. O caixa bateu continência.',
      `🪖 Você treinou tanto o "sentido!" que ficou parad${B.o()} em posição de sentido quando tocou o hino no jogo do seu time. Na arquibancada.`,
      '🪖 Num casamento, alguém disse "à vontade" e você afastou os pés na distância regulamentar.',
      '🪖 O coturno do colega da frente desamarrou no meio da marcha. Ninguém parou. Chegaram trinta e nove pés e um chinelo de meia.',
      '🪖 Você comandou o pelotão com tanta voz que a escola do outro lado da rua virou à direita.'
    ]);
  } });

B.ev({ id: 'ml_faxina', min: 17, max: 62, p: 0.05, once: false, cond: G => active(G) && !alto(G) && cool(G, 'fx', 5),
  setup: G => { mark(G, 'fx'); return {}; },
  icon: '🧹', title: 'Faxina geral',
  text: G => B.freshPick('ml_fxt', [`Vem inspeção do comando e foi decretada faxina geral ${FN(G.ml).faxina}. Ninguém sabe quem vem, mas todo mundo sabe que tudo tem que brilhar.`, `Faxina geral ${FN(G.ml).faxina}. A última inspeção achou poeira em cima de um extintor, e desde então ninguém dorme direito.`, `Avisaram às seis que a inspeção é às dez. Faxina geral ${FN(G.ml).faxina}, com três baldes para quarenta pessoas.`]),
  choices: [
    { t: G => (G.ml.f === 'mb' ? 'Lustrar os metais do navio' : G.ml.f === 'fab' ? 'Encerar o chão do hangar' : 'Pintar o meio-fio de branco'), fx: G => { perf(3); return { t: G.ml.f === 'mb' ? 'Você lustrou cada maçaneta, sino e corrimão do navio. Dava para se barbear olhando no metal.' : G.ml.f === 'fab' ? 'Você encerou o hangar com tanto capricho que um mecânico escorregou de skate até o refeitório.' : 'Você pintou o meio-fio, as pedras do jardim, o pé da árvore e, por pouco, o cachorro da guarda. Tudo branquinho.', c: 'good' }; } },
    { t: 'Lustrar o coturno até virar espelho', fx: () => { perf(2); B.stat('look', 1); return 'Seu coturno ficou tão brilhante que o comandante parou para ajeitar o cabelo nele.'; } },
    { t: 'Sumir no almoxarifado', sub: 'Arriscado', fx: G => { if (B.chance(0.5)) { B.stat('hap', 3); return 'Você passou a faxina inteira "conferindo o estoque" de papel higiênico no almoxarifado. Ninguém percebeu. Você contou 4.312 rolos.'; } perf(-5); G.ml.pun++; return { t: 'O sargento te achou cochilando entre duas caixas de sabão. Sua faxina foi estendida até o fim de semana. Sozinh' + B.o() + '.', c: 'bad' }; } }
  ] });

B.ev({ id: 'ml_rancho', min: 17, max: 62, p: 0.05, once: false, cond: G => active(G) && cool(G, 'ra', 3),
  fx: G => { mark(G, 'ra'); B.stat('hap', 1); return B.freshPick('ml_ran', [
    '🍲 Teve feijoada no rancho e o pelotão inteiro fez a instrução da tarde em câmera lenta.',
    '🍲 O rancho serviu "carne misteriosa ao molho". Ninguém perguntou de onde veio. Todo mundo repetiu.',
    '🍮 Você descobriu que o cozinheiro do rancho faz o melhor pudim do país. Agora ajuda a descascar batata só pela amizade.',
    `🍲 Dia de churrasco no ${FN(G.ml).base}: você comeu tanta linguiça que fez a ordem unida rolando.`,
    '🍲 Trocaram o cozinheiro do rancho. Durante três dias, o quartel comeu em silêncio. No quarto, fizeram um abaixo-assinado pelo antigo.',
    '🍲 O rancho serviu sopa num dia de quarenta graus. O comandante repetiu, e aí todo mundo teve de repetir.',
    '🍌 A sobremesa do rancho foi banana pela nona vez seguida. Fizeram uma cerimônia de despedida para a décima.',
    '🍳 Você tirou serviço na cozinha e fez ovo para duzentas pessoas. Sonhou com casca por uma semana.'
  ]); } });

B.ev({ id: 'ml_transferencia', min: 19, max: 60, p: 0.05, once: false, cond: G => formed(G) && cool(G, 'tf', 5),
  setup: G => { mark(G, 'tf'); const op = POSTS[G.ml.f].filter(x => x !== G.ml.post); return { p: B.pick(op) }; },
  icon: '🗺️', dx: 'Transferência no quartel', title: 'Transferência',
  text: (G, c) => `Saiu no boletim: você foi transferid${B.o()} para ${c.p}.${B.partner() ? ' Em casa, a notícia caiu como um balde de água fria.' : ' Hora de encaixotar a vida inteira em três malas.'}`,
  choices: [
    { t: 'Arrumar as malas com entusiasmo', fx: (G, c) => { G.ml.post = c.p; B.stat('hap', 3); perf(3); const pt = B.partner(); if (pt) B.bond(pt, -3); return { t: `Você se apresentou ${em(c.p)} antes do prazo. O comando gostou da disposição.${pt ? ` ${B.first(pt)} ainda está decidindo se gostou.` : ''}${moveFor(G)}`, c: 'good' }; } },
    { t: 'Pedir para ficar (motivo de família)', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 3); return 'Seu pedido foi aceito. Você fica onde está, e o colega que queria a vaga agradeceu de coração.'; } G.ml.post = c.p; perf(-2); return { t: `Pedido negado. Você foi para ${c.p} mesmo assim, com cara de quem perdeu o ônibus.${moveFor(G)}`, c: 'bad' }; } },
    { t: 'Levar a família inteira (e o cachorro)', cond: () => !!(B.partner() || B.kids().length || B.npcs('pet').length), fx: (G, c) => { G.ml.post = c.p; B.stat('hap', 2); const pt = B.partner(); if (pt) B.bond(pt, 4); B.kids().forEach(k => B.bond(k, 2)); const home = toVila(G); return { t: `Mudança completa para ${c.p}: caixas, panelas, plantas e o bicho de estimação de cinto de segurança. Vida nova, família junta.${home}`, c: 'good' }; } }
  ] });

const PAISES = [['na República do Bobostão', 'República do Bobostão'], ['nas Ilhas Jabuticaba', 'Ilhas Jabuticaba'], ['no Principado de San Pamonha', 'Principado de San Pamonha'], ['no Reino de Quindim do Norte', 'Reino de Quindim do Norte']];
const BRIGAS = ['duas vilas brigam há quarenta anos para decidir quem inventou o pastel de vento', 'os dois lados disputam a guarda de uma cabra campeã de concurso', 'ninguém se entende sobre o volume do carro de som na praça', 'metade do país diz "biscoito" e a outra metade diz "bolacha"'];
B.ev({ id: 'ml_missao_paz', min: 20, max: 55, p: 0.04, cond: G => formed(G), setup: () => ({ c: B.pick(PAISES), b: B.pick(BRIGAS) }),
  icon: '🕊️', title: 'Missão de paz',
  text: (G, c) => `Você foi ${B.g('escolhido', 'escolhida')} para uma missão de paz da Organização das Nações Bobas ${c.c[0]}, um país imaginário onde ${c.b}. Seis meses longe de casa, capacete azul e muito protetor solar.`,
  choices: [
    { t: 'Reconstruir a ponte e a escola da vila', fx: (G, c) => { const v = B.price(B.rand(25000, 40000)); B.money(v); perf(8); B.stat('karma', 5); B.stat('hap', 6); merit(G); B.memory('Missão de paz ' + c.c[0], '🕊️'); return { t: `Em seis meses, sua tropa reconstruiu a ponte, pintou a escola e ensinou a criançada a jogar bola. No dia da partida, a vila inteira foi se despedir. Você voltou com uma medalha, ${B.fmt(v)} de indenização de missão e um sotaque estranho.`, c: 'good' }; } },
    { t: 'Mediar a briga entre os dois lados', sub: 'Exige jogo de cintura', fx: (G, c) => { const v = B.price(B.rand(20000, 30000)); B.money(v); if (B.chance(0.35 + G.me.int / 200 + (B.trait('carismatico') ? 0.15 : 0))) { perf(10); B.stat('karma', 4); merit(G); B.memory('Mediou a paz ' + c.c[0], '🕊️'); return { t: `Você sentou os dois líderes numa mesa com café e pão de queijo. Depois de 14 horas, assinaram a paz e trocaram receitas. Medalha no peito e ${B.fmt(v)} de indenização de missão.`, c: 'good' }; } perf(3); return { t: `Os dois lados se uniram... contra o seu café, que estava fraco. A paz veio mesmo assim, três meses depois, por puro cansaço. Você voltou com ${B.fmt(v)} de indenização de missão e uma lição sobre café.` }; } },
    { t: 'Pedir para não ir', fx: () => { perf(-3); return 'Você ficou. Seu colega foi no seu lugar e voltou com um bronzeado invejável e 400 fotos com uma cabra.'; } }
  ] });

const CIDADES = ['São Bobo do Sul', 'Vila Esperança da Serra', 'Bobópolis do Vale', 'Santa Rita dos Patos', 'Porto Feliz do Rio Manso'];
B.ev({ id: 'ml_enchente', min: 18, max: 62, p: 0.04, once: false, cond: G => active(G) && cool(G, 'en', 8),
  setup: G => { mark(G, 'en'); return { cid: B.pick(CIDADES) }; },
  icon: '🚤', title: 'Enchente',
  text: (G, c) => `Choveu num mês o que devia chover num ano, e o rio engoliu ${c.cid}. As Forças Armadas foram chamadas para ajudar, e sua unidade estava entre as primeiras a chegar.`,
  choices: [
    { t: 'Ir nos botes resgatar famílias', fx: (G, c) => { B.stat('hea', -2); B.stat('karma', 6); B.stat('hap', 8); perf(6); merit(G); B.memory('Ajudou no resgate da enchente em ' + c.cid, '🚤'); return { t: `Você passou dez dias num bote, tirando gente, cachorro, papagaio e até uma avó sentada em cima da geladeira, rindo. Quando a água baixou, a cidade pendurou uma faixa: "OBRIGADO, MILITARES". Você nunca sentiu tanto orgulho da farda.`, c: 'good' }; } },
    { t: 'Montar e tocar o abrigo', fx: (G, c) => { B.stat('karma', 5); B.stat('hap', 6); perf(5); merit(G); B.memory('Ajudou no resgate da enchente em ' + c.cid, '🚤'); return { t: 'Você organizou o abrigo no ginásio: 600 colchões, sopa quente, fila do banheiro e até bingo para as crianças. Uma senhora te chamou de "anjo de coturno" e te deu um terço.', c: 'good' }; } },
    { t: G => `Levar doações de ${FN(G.ml).transp}`, fx: G => { B.stat('karma', 4); B.stat('hap', 5); perf(4); G.ml.meds++; return { t: `Você fez quarenta viagens de ${FN(G.ml).transp} levando água, cestas básicas e cobertores. Dormiu pouco e voltou com a certeza de que valeu cada minuto.`, c: 'good' }; } }
  ] });

B.ev({ id: 'ml_desfile', min: 17, max: 62, p: 0.07, once: false, cond: G => active(G) && G.country === 'BR' && cool(G, 'de', 4),
  setup: G => { mark(G, 'de'); return { mae: B.npcs('mae').find(p => !p.away) || null }; },
  icon: '🇧🇷', title: 'Desfile de 7 de Setembro',
  text: G => `${B.freshPick('ml_dst', ['7 de Setembro: sua unidade vai desfilar na avenida principal. Sol de rachar, farda engomada, plateia com bandeirinha e vendedor de algodão-doce', '7 de Setembro outra vez. Vocês estão em forma desde as cinco, o desfile é às nove e o sol chegou às seis', '7 de Setembro. Na frente vai a cavalaria, e logo atrás dos cavalos vai a sua unidade, olhando bem para o chão', '7 de Setembro com garoa fina. A farda pesa o dobro, e a plateia trocou a bandeirinha pelo guarda-chuva'])}${G.ml.band ? ', e você no meio da banda' : ''}.`,
  choices: [
    { t: G => (G.ml.band ? 'Tocar com a banda sem errar uma nota' : 'Marchar impecável'), fx: G => { perf(3); B.stat('hap', 4); return { t: G.ml.band ? 'A banda tocou o hino e você não errou uma nota. Um senhor na calçada tirou o chapéu e chorou.' : 'Você marchou com tanta perfeição que um senhor na calçada tirou o chapéu e chorou. Não era seu avô, mas emocionou igual.', c: 'good' }; } },
    { t: 'Procurar a família na plateia', fx: (G, c) => { perf(-1); B.stat('hap', 6); if (c.mae) { B.bond(c.mae, 4); return { t: `Você achou ${B.first(c.mae)} na plateia com um cartaz gigante: "${B.g('ESSE AÍ É MEU FILHO', 'ESSA AÍ É MINHA FILHA')}!". Perdeu o passo por um segundo e ganhou o dia.`, c: 'good' }; } return 'Uma senhora desconhecida acenou como se fosse sua mãe. Você acenou de volta. O Brasil é isso.'; } },
    { t: 'Disputar a sombra no ensaio', fx: () => { B.stat('hea', 1); return 'Você passou o ensaio inteiro se mexendo junto com a sombra de um poste. O sol ganhou, mas você lutou bravamente.'; } }
  ] });

B.ev({ id: 'ml_sargento', min: 17, max: 35, p: 0.08, cond: G => active(G) && (G.ml.esc > 0 || G.ml.tr === 'eng'),
  setup: G => { const g = B.chance(0.5) ? 'm' : 'f'; return { g, n: B.lastName('BR'), addr: G.ml.tr === 'eng' ? ((G.ml.yrs || 0) > 1 ? 'PRAÇA' : 'RECRUTA') : G.ml.tr === 'of' ? (G.ml.f === 'mb' ? 'ASPIRANTE' : 'CADETE') : B.g('ALUNO', 'ALUNA') }; },
  icon: '📢', title: 'Sargento linha-dura',
  text: (G, c) => `${oA(c.g)} Sargento ${c.n} tem a voz mais potente ${G.ml.f === 'mb' ? 'dos sete mares' : 'do ' + FN(G.ml).base.replace('base aérea', 'hangar')}: dizem que ${c.g === 'f' ? 'ela' : 'ele'} já acordou um batalhão inteiro só de pigarrear. Hoje, parou a dez centímetros do seu nariz e berrou: "TÁ RINDO DE QUÊ, ${c.addr}?!"`,
  choices: [
    { t: (G, c) => `"NADA, ${c.g === 'f' ? 'SENHORA' : 'SENHOR'}!" (bem alto)`, fx: (G, c) => { perf(3); return { t: `${oA(c.g)} Sargento ${c.n} ficou em silêncio por três segundos, assentiu e foi embora. No quartel, isso equivale a um abraço.`, c: 'good' }; } },
    { t: 'Segurar o riso (não consegue)', fx: () => { B.stat('hea', 2); perf(-1); return 'Você riu. Pagou cinquenta flexões, uma para cada risada do pelotão. Seu braço nunca esteve tão forte.'; } },
    { t: 'Perguntar se está tudo bem em casa', fx: (G, c) => { B.stat('karma', 2); if (B.chance(0.6)) return { t: `${oA(c.g)} Sargento ${c.n} piscou, desconcertad${oa(c.g)}, e contou que o time ${c.g === 'f' ? 'dela' : 'dele'} perdeu no domingo. Desde então, grita com você só com 80% do volume.`, c: 'good' }; perf(-2); return { t: '"ESTÁ ÓTIMO, OBRIGADO POR PERGUNTAR. AGORA, VINTE VOLTAS NA PISTA!"', c: 'bad' }; } }
  ] });

B.ev({ id: 'ml_amigo', min: 17, max: 50, p: 0.07, cond: G => active(G) && !G.ml.friend && G.ml.yrs <= 6, // alojamento é coisa de início de carreira
  setup: () => { const g = B.chance(0.5) ? 'm' : 'f'; return { g, first: B.firstName(g, 'BR'), last: B.lastName('BR') }; },
  icon: '🤝', title: 'Amizade de farda',
  text: (G, c) => `Na farda, todo mundo é chamado pelo nome de guerra. ${oA(c.g)} ${c.last} dividiu ${G.ml.f === 'mb' ? 'o beliche' : 'o alojamento'} com você, a última bolacha do pacote e várias broncas. Quando um vacila, o outro segura.`,
  choices: [
    { t: 'Selar um pacto de amizade de quartel', fx: (G, c) => { const p = B.newNpc({ rel: 'amigo', g: c.g, first: c.first, last: c.last, age: B.clamp(B.age() + B.rand(-2, 3), 18, 80), bond: 82 }); const raw = rankRaw(G); p.job = B.gp(p, raw, B.fem(raw)); G.ml.friend = p.id; B.stat('hap', 6); B.memory(`Fez amizade para a vida toda com ${B.first(p)} ${FN(G.ml).onde}`, '🤝', p.id); return { t: `Você e ${B.first(p)} juraram ser padrinhos de casamento um do outro. Amizade de farda é para a vida toda.`, c: 'good' }; } },
    { t: 'Dividir a última bolacha (de novo)', fx: (G, c) => { const p = B.newNpc({ rel: 'amigo', g: c.g, first: c.first, last: c.last, age: B.clamp(B.age() + B.rand(-2, 3), 18, 80), bond: 70 }); const raw = rankRaw(G); p.job = B.gp(p, raw, B.fem(raw)); G.ml.friend = p.id; B.stat('hap', 4); return { t: `Você deu a última bolacha para ${B.first(p)}. ${c.g === 'f' ? 'Ela' : 'Ele'} nunca esqueceu: nasceu uma amizade.`, c: 'good' }; } },
    { t: 'Preferir ficar na sua', fx: G => { G.ml.friend = -1; return 'Você manteve a distância regulamentar. Mas a bolacha, pelo menos, foi dividida.'; } }
  ] });

B.ev({ id: 'ml_atraso', min: 17, max: 62, p: 0.04, once: false, cond: G => active(G) && !alto(G) && cool(G, 'at', 6),
  setup: G => { mark(G, 'at'); return {}; },
  icon: '⏰', title: 'Atraso no quartel',
  text: G => `${B.freshPick('ml_att', ['O despertador não tocou (ou tocou e você fingiu que não).', 'Você pôs o despertador para as cinco da tarde.', 'O ônibus passou lotado, passou lotado de novo e no terceiro você foi na porta.', 'Você voltou da esquina para conferir se tinha desligado o ferro. Tinha.'])} Você chegou ${G.ml.f === 'mb' ? 'ao navio' : G.ml.f === 'fab' ? 'à base' : 'ao quartel'} quinze minutos depois da chamada da manhã. O oficial de dia já estava de prancheta na mão.`,
  choices: [
    { t: 'Assumir o erro', fx: G => { G.ml.pun++; perf(-2); B.stat('karma', 2); return `Você assumiu na hora. Pegou dois dias de serviço extra de faxina e um "pelo menos é honest${B.o()}" do comandante.`; } },
    { t: 'Dizer que o ônibus quebrou', fx: G => { if (B.chance(0.45)) return { t: 'Colou. Até porque o ônibus realmente quebra todo dia.', c: 'good' }; G.ml.pun++; perf(-5); return { t: 'O comandante pega o mesmo ônibus. Ele chegou no horário. Você ganhou uma detenção e um apelido novo: Pontual.', c: 'bad' }; } },
    { t: 'Entrar em forma correndo, como se nada', fx: G => { if (B.chance(0.35)) return { t: `Ninguém viu. Você é ${B.g('um ninja', 'uma ninja')} de coturno.`, c: 'good' }; G.ml.pun++; perf(-3); return { t: 'Você entrou em forma ofegante, com a camiseta do avesso e um coturno de cada par. O pelotão inteiro ainda comenta.', c: 'bad' }; } }
  ] });

B.ev({ id: 'ml_banda', min: 17, max: 55, p: 0.05, cond: G => active(G) && !G.ml.band,
  setup: () => { const sk = ['bateria', 'piano', 'violao', 'canto'].sort((a, b) => B.skill(b) - B.skill(a))[0]; return { musico: B.skill(sk) >= 20, inst: B.skill('bateria') >= 20 ? 'caixa' : 'tuba' }; },
  icon: '🎺', title: 'Banda de música',
  text: (G, c) => `O maestro da banda ${FN(G.ml).de} soube que você ${c.musico ? 'tem ouvido para música' : 'assobia afinad' + B.o() + ' no alojamento'} e veio te recrutar: "Desfile, formatura, hasteamento da bandeira... a banda precisa de você!"`,
  choices: [
    { t: 'Entrar para a banda', fx: (G, c) => { G.ml.band = true; B.skill(c.inst === 'caixa' ? 'bateria' : 'piano', 4); B.stat('hap', 6); return { t: `Você ganhou ${c.inst === 'caixa' ? 'uma caixa' : 'uma tuba maior que você'} e um lugar na banda. Agora toca o hino com tanto capricho que até o cachorro do quartel fica em posição de sentido.`, c: 'good' }; } },
    { t: 'Recusar: sua música é a ordem unida', fx: () => 'O maestro respeitou. Mas ficou de olho em você no próximo churrasco com pagode.' }
  ] });

B.ev({ id: 'ml_paraquedas', min: 17, max: 45, p: 0.06, cond: G => active(G) && ['ex', 'fab'].includes(G.ml.f) && !G.ml.para, icon: '🪂', title: 'Salto de paraquedas',
  text: G => `${G.ml.f === 'fab' ? 'Curso de paraquedismo da Aeronáutica' : 'Curso de paraquedista'}: semanas de treino e, agora, a prova final. A porta do avião está aberta, o vento ruge e o instrutor grita "JÁ!". Lá embaixo, as casas parecem grãos de arroz.`,
  choices: [
    { t: 'Saltar sem pensar', fx: G => { G.ml.para = true; if (B.chance(0.88)) { B.stat('hap', 10); perf(4); B.memory('Saltou de paraquedas', '🪂'); return { t: 'Você saltou, o paraquedas abriu e, por quarenta segundos, o mundo ficou em silêncio. Pousou rolando, igualzinho ao treino, e ganhou o brevê. Inesquecível.', c: 'good' }; } B.stat('hea', -8); B.memory('Saltou de paraquedas (e pousou num pé de manga)', '🪂'); return { t: 'O paraquedas abriu, mas o vento te levou direto para um pé de manga. Tornozelo torcido, ego também. Mas você ganhou o brevê. E três mangas.', c: 'bad' }; } },
    { t: 'Contar até três (umas vinte vezes)', fx: G => { G.ml.para = true; B.stat('hap', 6); B.memory('Saltou de paraquedas', '🪂'); return { t: 'Você contou até três tantas vezes que o avião teve de dar outra volta. Na quarta passagem, o instrutor contou por você e deu um empurrãozinho educado. Foi lindo (depois que você abriu os olhos).', c: 'good' }; } },
    { t: 'Desistir na porta', fx: G => { G.ml.para = true; perf(-5); B.stat('hap', -3); return { t: `Você travou na porta, agarrad${B.o()} ao batente. Voltou sentad${B.o()} ao lado do piloto, que te ofereceu uma bala de menta. Fica para a próxima turma.`, c: 'bad' }; } }
  ] });

B.ev({ id: 'ml_enjoo', min: 17, max: 50, p: 0.08, cond: G => active(G) && G.ml.f === 'mb', icon: '🌊', dx: 'Enjoo no navio', title: 'Mar agitado',
  text: () => `Primeira semana embarcad${B.o()}: o navio pegou ondas de quatro metros. O almoço resolveu fazer o caminho de volta, e o comandante ainda comentou: "Dia lindo, hein?"`,
  choices: [
    { t: 'Olhar fixo para o horizonte', fx: () => { if (B.chance(0.6)) { perf(2); return { t: 'Funciona! Você virou referência a bordo e agora ensina os novatos a encarar o horizonte como quem encara um boleto.', c: 'good' }; } B.stat('hea', -1); return { t: 'O horizonte também estava balançando. Você passou o dia abraçad' + B.o() + ' a um balde.', c: 'bad' }; } },
    { t: 'Comer bolacha de água e sal', fx: () => { B.stat('hea', 1); return 'Receita de marinheiro antigo: bolacha de água e sal, olho no mar e fé. Deu certo. Você comeu um pacote inteiro.'; } },
    { t: 'Fingir que está tudo bem', fx: () => { if (B.chance(0.3)) return { t: `Você assobiou, sorriu e convenceu todo mundo. Por dentro, era uma máquina de lavar.`, c: 'good' }; perf(-2); return { t: `Você disse "tô ótim${B.o()}" e passou mal em cima do sapato do imediato. Ganhou um apelido para a carreira inteira: Maremoto.`, c: 'bad' }; } }
  ] });

B.ev({ id: 'ml_promovido', min: 18, max: 70, p: 0.85, once: false, cond: G => active(G) && G.ml.promoY === G.year && G.ml.promoEv !== G.year,
  setup: G => { G.ml.promoEv = G.year; return {}; },
  icon: '🎖️', dx: 'Promoção militar', title: 'Cerimônia de promoção',
  text: G => [`Saiu a sua promoção a ${rank(G)}! Na cerimônia, é tradição alguém querido colocar as insígnias novas na sua farda. Quem vai ser?`, `De novo a banda, o sol e a almofadinha com as insígnias: agora você é ${rank(G)}. Falta escolher quem prende.`, `${rank(G)}. Já mandaram fazer a plaquinha da mesa, com o seu nome quase certo. As insígnias estão na caixa, e a formatura é às dez.`, `Mais uma promoção, e a farda já tem os furos da anterior. A partir de hoje, ${rank(G)}. O mestre de cerimônias quer saber quem sobe com você.`][(G.ml.lvl || 0) % 4],
  choices: [
    { t: 'Chamar a família', fx: () => { const p = B.partner() || B.npcs('mae').find(x => !x.away) || B.npcs('pai').find(x => !x.away) || B.kids().find(k => k.age >= 6); B.stat('hap', 6); if (p) { B.bond(p, 6); return { t: B.freshPick('ml_ins', [`${B.first(p)} colocou as insígnias com as mãos tremendo e quase arrancou o botão da farda de tanta emoção.`, `${B.first(p)} pôs a insígnia de cabeça para baixo. Você passou a cerimônia inteira assim, e ninguém teve coragem de falar.`, `${B.first(p)} treinou em casa, num travesseiro. Na hora, prendeu de primeira e olhou para a plateia.`, `${B.first(p)} espetou o seu ombro, pediu desculpa e espetou de novo. Na foto, o seu sorriso é de coragem.`]), c: 'good' }; } return { t: 'Um colega de turma colocou as insígnias e fez um discurso de improviso. Ninguém entendeu nada, mas todo mundo aplaudiu.', c: 'good' }; } },
    { t: 'Pagar o tradicional churrasco da promoção', fx: () => { if (!B.pay(B.price(1500))) { B.stat('hap', 3); return 'O caixa estava baixo, então a tropa fez uma vaquinha para o seu churrasco de promoção. Emocionante e levemente vergonhoso.'; } perf(2); B.stat('hap', 5); return { t: B.freshPick('ml_chu', ['Você bancou o churrasco da promoção: doze quilos de carne, quarenta pães de alho e o sargento mais sério do quartel dançando pagode.', 'O churrasco da promoção era para trinta e vieram setenta. A carne acabou às duas, e a conversa, às nove.', 'Você pagou o churrasco e queimou a primeira leva. Comeram em posição de sentido, por respeito à patente.']), c: 'good' }; } },
    { t: 'Comemorar discretamente', fx: () => { B.stat('hap', 3); return `Você colocou as insígnias sozinh${B.o()} em frente ao espelho e bateu continência para si mesm${B.o()}. O espelho respondeu.${B.npcs('pet').some(p => p.species === 'Gato') ? ' Talvez o gato.' : ' Talvez o espelho conte para alguém.'}`; } }
  ] });

B.ev({ id: 'ml_reserva_festa', min: 40, max: 80, p: 1, cond: G => inReserve(G) && G.year - (G.ml.ret || 0) <= 1, icon: '🎉', title: 'Despedida da farda',
  text: G => `Depois de ${B.anos(G.ml.yrs)} de serviço, ${G.ml.f === 'mb' ? 'a tripulação' : G.ml.f === 'fab' ? 'o pessoal da base' : 'a tropa'} preparou a sua despedida: formatura especial, banda tocando e um quadro com sua foto de ${B.g('recruta', 'recruta')}. Com aquele cabelo.`,
  choices: [
    { t: 'Churrasco com a tropa', fx: () => { B.stat('hap', 8); return { t: 'Fizeram churrasco em sua homenagem e o cozinheiro do rancho trouxe o pudim lendário. Você chorou. Disse que foi a fumaça.', c: 'good' }; } },
    { t: 'Discurso emocionado', fx: () => { B.stat('hap', 6); B.stat('karma', 1); return { t: 'Você preparou um discurso de dois minutos e falou quarenta. Contou do acampamento na chuva, da faxina, dos amigos que ficaram para a vida. No fim, até o comandante enxugava os olhos.', c: 'good' }; } },
    { t: 'Ir para casa dormir até meio-dia', fx: G => { B.stat('hea', 3); B.stat('hap', 4); return `Pela primeira vez em ${B.anos(G.ml.yrs)}, você desligou o despertador das 5h. Acordou às 5h mesmo assim, de força do hábito, e voltou a dormir sorrindo.`; } }
  ] });

B.ev({ id: 'ml_reserva_habito', min: 45, max: 95, p: 0.15, cond: G => inReserve(G) && G.year - (G.ml.ret || 0) >= 1,
  fx: () => B.pick([
    '🎖️ Mesmo na reserva, você acorda às 5h, arruma a cama com régua e passa revista no armário da cozinha.',
    '🎖️ Você organizou a garagem em ordem unida: ferramentas em forma, da maior para a menor.',
    '🎖️ Você continua chamando o almoço de "rancho" e o quintal de "pátio". A família desistiu de corrigir.',
    '🎖️ Você marcou o churrasco para as doze e zero zero. Quem chegou às doze e dez ajudou na louça.',
    '🎖️ A corneta do quartel ainda toca, do outro lado da cidade. Com vento bom, você ouve e levanta.'
  ]) });

B.ev({ id: 'ml_taf', min: 17, max: 62, p: 0.12, once: false, cond: G => active(G) && cool(G, 'taf', 2),
  fx: G => {
    mark(G, 'taf');
    if (G.me.hea >= 60 || B.trait('atleta')) { perf(2); return { t: B.freshPick('ml_tafs', ['🏃 TAF anual: você fez as barras, as flexões e a corrida de 12 minutos sem perder o fôlego. Só um pouco da dignidade no abdominal.', '🏃 TAF anual: você passou com folga e ficou na linha de chegada gritando o nome dos outros. Dois não eram do quartel.', '🏃 Passou no TAF. O avaliador contou uma flexão a mais, e você não corrigiu.', '🏃 TAF: índice ótimo. Na foto da chegada você está de olho fechado e língua de fora, e penduraram a foto no mural.', '🏃 TAF feito debaixo de chuva. Você escorregou na última volta e cruzou a linha deitad' + B.o() + ', dentro do tempo.', '🏃 No TAF deste ano você correu ao lado de um recruta que puxou conversa o caminho todo. Você passou. Ele também, conversando.']), c: 'good' }; }
    perf(-3); return { t: B.freshPick('ml_tafn', [`🏃 TAF anual: na corrida, você foi ultrapassad${B.o()} por um senhor de 70 anos fazendo caminhada. Reprovad${B.o()}: refaz em 30 dias.`, '🏃 No TAF, faltou uma barra. Você ficou pendurad' + B.o() + ' olhando para ela por um tempo que o avaliador anotou.', '🏃 TAF anual: você terminou a corrida quando já estavam recolhendo os cones. Refaz em 30 dias.', '🏃 O joelho reprovou no TAF e levou o resto junto. Nova chance em 30 dias, com gelo.']), c: 'bad' };
  } });

// ================= tela de morte, conquistas e selos =================
B.DEATH.push({ id: 'ml_ficha', order: 42, html: G => {
  const s = G.ml; if (!s || !(+s.yrs > 0)) return '';
  norm(s);
  const F = FN(s), r = fixT(s.rank);
  const fim = s.st === 'reserva' ? ', e passou para a reserva remunerada' : s.st === 'expulso' ? ', até ser excluíd' + B.o() + ' das fileiras' : '';
  return `<div class="mlx"><b>🎖️ Folha de serviço</b><p>${esc(B.first(G.me))} serviu ${esc(B.anos(s.yrs))} ${esc(F.no)}, chegando a ${esc(r)}${fim}.</p>${s.meds ? `<p>🏅 ${s.meds} ${s.meds === 1 ? 'medalha ou elogio' : 'medalhas e elogios'} na ficha.</p>` : ''}</div>`;
} });
if (B.sys.ach && Array.isArray(B.sys.ach.ALL)) {
  const A = B.sys.ach.ALL, fl = k => !!(B.G && B.G.flags[k]);
  const add = (id, icon, n, d, chk) => { if (!A.some(a => a.id === id)) A.push({ id, icon, n, d, chk, death: false }); };
  add('ml_formado', '🎓', 'Formatura de farda', 'Forme-se numa escola ou academia militar', () => fl('ml_formado'));
  add('ml_general', '⭐', 'Estrela no ombro', 'Chegue a oficial-general (General, Almirante ou Brigadeiro)', () => fl('ml_general'));
  add('ml_reserva', '🎖️', 'Missão cumprida', 'Passe para a reserva remunerada', () => fl('ml_reserva'));
  const t0 = B.sys.ach.titles;
  if (typeof t0 === 'function' && !t0._ml) {
    const t1 = G => {
      const T = t0(G);
      try {
        const s = G.ml;
        if (s && (+s.yrs || 0) >= 10 && s.st !== 'expulso') {
          const gen = s.tr === 'of' && s.lvl >= GEN, cel = s.tr === 'of' && s.lvl >= 7;
          T.push({ score: gen ? 84 : cel ? 64 : 46, icon: gen ? '⭐' : '🎖️', n: gen || cel ? fixT(s.rank) : 'Militar de carreira' });
          T.sort((a, b) => b.score - a.score);
        }
      } catch (e) { /* selo opcional */ }
      return T;
    };
    t1._ml = true; B.sys.ach.titles = t1;
  }
}
})();
