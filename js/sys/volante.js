/* BoboLife — volante: autoescola (enriquece a CNH de Ações → Licenças), pontos e multas, IPVA e seguro, carona, pane e guincho, dirigir sem carteira, idoso ao volante e a tela Minha carteira */
'use strict';
(function () {
const B = window.B;
const X = B.sys.acts;
const A = B.sys.assets;
const UI = () => B.ui;
const act = fn => () => UI().act(fn);
const VL = B.sys.volante = {};

// ---------- estado (G.vl, criado sob demanda; save antigo começa do zero) ----------
// pts: [[ano, pontos]] · fines: [[ano, pontos, valor, rótulo]] · nf: multas na vida · susp: ano em que a suspensão acaba
// venc: carteira vencida (70+) · renY: ano do próximo vencimento · parou: entregou a chave · aulas: já pagou o curso
// pais: país onde tirou a carteira · blitz: flagrantes dirigindo sem carteira
const S = () => {
  const G = B.G;
  if (!G.vl || typeof G.vl !== 'object') G.vl = {};
  const v = G.vl;
  if (!Array.isArray(v.pts)) v.pts = [];
  if (!Array.isArray(v.fines)) v.fines = [];
  return v;
};
VL.st = S;

// ---------- ajudantes ----------
const pick = (k, arr) => B.freshPick(k, arr);
const R = v => B.fmt(v);
const lic = G => G.licenses || (G.licenses = {});
const lkOf = x => (x && (x.lic === 'moto' || /moto/i.test(x.name || ''))) ? 'moto' : 'carro';
const ehMoto = x => lkOf(x) === 'moto';
// artigo pelo nome do veículo: "a Moto 150cc usada", "a Picape cabine dupla", "o Fuscobo 1978"
const fem = x => /^(moto|picape|limusine|van|kombi|caminhonete|lambreta|scooter)/i.test((x && x.name) || '');
const nmV = x => String(x.name).replace(/ 0km$| \([^)]*\)$/, '');
const oV = x => (fem(x) ? 'a ' : 'o ') + nmV(x);
const doV = x => (fem(x) ? 'da ' : 'do ') + nmV(x);
const noV = x => (fem(x) ? 'na ' : 'no ') + nmV(x);
const OV = x => B.cap(oV(x));
const veics = G => (G.assets || []).filter(a => a.kind === 'carro' && a.cat !== 'bike');
const naRua = G => veics(G).filter(a => !a.vlPatio);
const temCnh = G => !!(G.licenses && (G.licenses.carro || G.licenses.moto));
const susp = G => !!(S().susp && G.year < S().susp);
const venc = () => !!S().venc;
const parou = () => !!S().parou;
// realeza com privilégios (deposto vira cidadão comum)
const realeza = G => !!(G.royal && G.royal.st !== 'deposto');
const nasceu = G => (B.sys.travel && B.sys.travel.born ? B.sys.travel.born(G) : 'BR');
const podeDirigir = G => temCnh(G) && !susp(G) && !venc() && !parou() && !B.away() && !G.prison;
// veículos na rua que você pode dirigir, com a carteira da categoria certa
const dirig = G => podeDirigir(G) ? naRua(G).filter(x => lic(G)[lkOf(x)]) : [];
const carrosDirig = G => dirig(G).filter(x => !ehMoto(x));
// trânsito brasileiro (radar, pontos, flanelinha, IPVA): só no Brasil e fora da realeza
const br = G => G.country === 'BR' && !realeza(G) && !B.away() && !G.prison;
const pontos = G => S().pts.filter(p => G.year - p[0] <= 1).reduce((s, p) => s + p[1], 0);
const morandoPais = G => !!(B.sys.home && B.sys.home.where && B.sys.home.where(G) === 'pais');
const REEX = 1200;
VL.pontos = pontos; VL.podeDirigir = podeDirigir;

// registra uma infração: pontos (valem 12 meses), histórico e suspensão ao chegar a 20
const registra = (G, p, label, v) => {
  const st = S();
  st.nf = (st.nf || 0) + 1;
  st.fines.push([G.year, p, v || 0, label]); if (st.fines.length > 30) st.fines.shift();
  st.pts.push([G.year, p]); if (st.pts.length > 30) st.pts.shift();
  if (pontos(G) >= 20 && !susp(G)) {
    st.susp = G.year + 1; st.pts = [];
    B.memory('Teve a carteira suspensa por excesso de pontos', '🛑');
    return ' Com isso, a carteira bateu 20 pontos e foi suspensa por um ano.';
  }
  return '';
};
const comSuf = (r, suf) => { if (!suf) return r; if (typeof r === 'string') return r + suf; return Object.assign({}, r, { t: ((r && r.t) || '') + suf }); };

// ---------- 1. Carteira: a autoescola (wrapper de X.license para o carro; moto, barco e brevê seguem o fluxo antigo) ----------
const cnhFlow = async () => {
  const G = B.G, st = S();
  if (B.age() < 18) return { t: 'Idade mínima: 18.', icon: '🙅' };
  if (lic(G).carro) return { t: 'Você já tem habilitação de carro.', icon: '🪪' };
  const novo = !st.aulas, custo = B.price(novo ? 3200 : REEX);
  if (G.money < custo) return { t: `${novo ? 'O curso da autoescola, com as taxas do exame, custa' : 'O reexame, com duas aulas de reforço, custa'} ${R(custo)}, e faltam ${R(custo - Math.max(0, G.money))} na sua conta. Dá para juntar e voltar depois.`, icon: '💸', c: 'bad' };
  if (!B.limit('vl_ins', 2)) return { t: 'Você já fez duas provas este ano. A autoescola pediu para voltar no ano que vem, com calma.', icon: '⏳' };
  B.pay(custo);
  st.aulas = true;
  const ansioso = B.trait('ansioso');
  const sim = B.clamp(B.rand(3, 10) + (B.trait('esforcado') ? 1 : 0) + (B.trait('genio') ? 1 : 0) + (B.G.kr && B.G.kr.a ? 1 : 0) - (B.trait('preguicoso') ? 2 : 0), 0, 10); // kr.a: já treinou no estacionamento com a família
  const app = sim >= 7 ? `O aplicativo disse "você está ${B.g('pronto', 'pronta')}", com a confiança de quem nunca viu uma baliza.` : 'O aplicativo mandou estudar mais, com um emoji triste.';
  const pre = !novo ? 'Duas aulas de reforço depois, o simulado deu' : realeza(G) ? 'Aula teórica no palácio, com o motorista da família assistindo do fundo, preocupado com o emprego. Simulado:' : 'Depois de 45 horas de aula teórica, o simulado deu';
  UI().toast(`${pre} ${sim}/10. ${app}${ansioso ? ' A ansiedade já começou a fazer o relógio andar mais rápido.' : ''}`, '📝');
  const ree = ` O reexame custa ${R(B.price(REEX))}.`;
  // ansioso: menos tempo por questão e ponteiro mais rápido na baliza (o nervosismo está na prova, não num sorteio depois dela)
  const teo = await B.mini.quiz({ title: '📝 Prova teórica', sub: ansioso ? 'Acerte 3 de 4. Respira.' : 'Acerte 3 de 4', n: 4, pool: B.DRIVING.length ? B.DRIVING : null, time: ansioso ? 13 : 20 });
  if (teo.correct < 3) return { t: pick('vl_teo_ruim', [`Reprovad${B.o()} na prova teórica (${teo.correct}/4). A placa de "dê a preferência" parecia pegadinha.`, `Reprovad${B.o()} na teórica (${teo.correct}/4). Você jura que duas respostas estavam certas ao mesmo tempo.`, `Reprovad${B.o()} na prova teórica (${teo.correct}/4). O simulado mentiu, ou você mentiu para o simulado.`]) + ree, icon: '📝', c: 'bad' };
  // prova prática: a baliza do mini3.js (0..2; pulou = 1); sem ele, o ponteiro de sempre
  const mp = B.m3 && B.m3.play ? await B.m3.play('baliza', { title: '🚦 Prova prática', sub: 'Puxe o carro com o dedo e estacione na vaga.', diff: ansioso ? 1 : 0 }) : null;
  const pr = mp ? mp.q : await B.mini.timing({ title: '🚦 Prova prática', sub: 'Baliza! Pare na vaga (zona verde).', speed: ansioso ? 1.4 : 1.1 });
  if (mp && mp.quit) return { t: `Você desligou o carro no meio da baliza e desceu. O examinador anotou "desistiu", com um rostinho triste.${ree}`, icon: '🚧', c: 'bad' };
  if (pr === 0) return { t: pick('vl_pratica_ruim', ['Você encostou no cone da baliza com a delicadeza de um caminhão de mudança.', 'Você esqueceu a seta na primeira curva. O examinador fez um risquinho e um suspiro.', 'O carro parou na vaga do lado. A vaga certa ficou só olhando.']) + ` Reprovad${B.o()}.${ree}`, icon: '🚧', c: 'bad' };
  if (pr === 1 && ansioso && B.chance(0.35)) return { t: `A baliza até saiu, mas o nervosismo veio depois: o carro morreu três vezes na subida e a seta foi para o lado errado. Reprovad${B.o()}.${ree}`, icon: '🚧', c: 'bad' };
  lic(G).carro = G.year;
  st.pais = G.country; st.venc = false; st.renY = G.year + (G.me.age >= 70 ? 3 : 5);
  B.memory('Tirou a carteira de motorista', '🪪');
  B.stat('hap', 8);
  return { t: pick('vl_aprovado', [`Aprovad${B.o()}! Primeira coisa: buzinar sem motivo.`, 'O examinador assinou sem tirar os olhos da prancheta. Você ganhou uma carteira e um sorriso bobo que durou até a primeira baliza.', `Carteira na mão, aos ${B.age()} anos. A partir de hoje, você é oficialmente mais um problema do trânsito.`]), icon: '🪪', c: 'good', confetti: true };
};
const origLicense = X.license;
X.license = async l => (l && l.k === 'carro') ? cnhFlow() : origLicense(l);
// a lista de Licenças mostra o preço do reexame para quem já pagou o curso
const viewLic0 = X.viewLic;
X.viewLic = () => {
  const v = viewLic0(), G = B.G;
  if (v && Array.isArray(v.items) && S().aulas && !lic(G).carro) v.items = v.items.map(it => it && /CNH B/.test(it.t || '') ? Object.assign({}, it, { s: `Reexame e reforço: ${R(B.price(REEX))}` }) : it);
  return v;
};

// exame médico para renovar a carteira (dos 70 em diante, a cada três anos)
const renova = () => UI().act(() => {
  const G = B.G, st = S();
  if (!st.venc) return null;
  if (!B.limit('vl_ren', 1)) return { t: 'O exame já foi feito este ano. A clínica pediu para voltar no ano que vem.', icon: '🩺' };
  const c = B.price(260);
  if (!B.pay(c)) return { t: `O exame médico custa ${R(c)}, e faltam ${R(c - Math.max(0, G.money))} na sua conta.`, icon: '💸', c: 'bad' };
  if (G.me.hea < 20 || !B.chance(B.clamp(0.55 + G.me.hea / 150, 0.55, 0.95))) return { t: pick('vl_ren_nao', ['O médico pediu óculos novos antes de qualquer volante. Você saiu do consultório lendo placa de longe, para treinar.', 'A pressão estava alta demais para o exame. O médico pediu para voltar com calma e sem cafezinho.', `Reprovad${B.o()} no teste de visão. Em sua defesa, a última linha da tabela era minúscula.`]) + ' Nova tentativa no ano que vem.', icon: '🩺', c: 'bad' };
  st.venc = false; st.renY = G.year + 3;
  return { t: pick('vl_ren_ok', ['Exame médico aprovado: vista, reflexo e pressão em ordem. Carteira renovada por mais três anos.', 'O médico mandou ler a última linha da tabela e você leu até o nome da gráfica. Carteira renovada por três anos.']), icon: '🪪', c: 'good' };
});

// o evento de renovação que já existia (ol_cnh, old.js) vira o lembrete da carteira vencida e passa a valer de verdade
const olc = B.EVENTS.find(e => e.id === 'ol_cnh');
if (olc && Array.isArray(olc.choices) && !olc._vl) {
  olc._vl = true;
  const c0 = olc.cond;
  olc.cond = G => (!c0 || c0(G)) && venc();
  olc.p = Math.max(olc.p || 0, 0.2);
  olc.choices.forEach(ch => {
    const f0 = ch.fx;
    if (typeof f0 !== 'function') return;
    ch.fx = async (G, c) => {
      let r = f0(G, c); if (r && r.then) r = await r;
      const st = S(), t = typeof r === 'string' ? r : ((r && r.t) || '');
      if (!temCnh(G)) st.venc = false;
      else if ((r && typeof r === 'object' && /good/.test(r.c || '')) || /^Renovou/.test(t)) { st.venc = false; st.renY = G.year + 3; }
      return r;
    };
  });
}

// ---------- 2. Multas com pontos (raras: no máximo uma destas por ano), com valores e pontos do código de trânsito ----------
const fineEv = (id, p, icon, title, cond, list) => B.evCap(B.ev({
  id, min: 18, max: 95, p, once: false, icon, title,
  cond: G => br(G) && dirig(G).length > 0 && (!cond || cond(G)),
  fx: G => {
    const vs = list(G, B.pick(dirig(G))), i = pick(id + '_i', vs.map((_, k) => k)), f = vs[i], v = B.price(f[0]);
    B.money(-v);
    return { t: f[3](R(v)) + registra(G, f[1], f[2], v), c: 'bad' };
  }
}), { cd: 2, max: 6, tema: 'vl_multa', tcd: 1 });

fineEv('vl_radar', 0.04, '📸', 'Radar', null, () => [
  [130, 4, 'Radar', v => `Radar na avenida: 68 km/h numa via de 60. A foto ficou ótima, pena que veio com boleto: ${v} e 4 pontos.`],
  [130, 4, 'Radar', v => `O radar escondido atrás da árvore te pegou a 70 km/h. Você jura que estava "acompanhando o fluxo", mas o fluxo não recebeu multa: ${v} e 4 pontos.`],
  [130, 4, 'Radar', v => `Chegou pelo correio a foto mais nítida que já tiraram de você: radar, 69 km/h, ${v} e 4 pontos.`]
]);

// rodízio só existe em São Paulo, e moto não entra nele
fineEv('vl_rodizio', 0.05, '🚫', 'Rodízio', G => G.city === 'São Paulo' && carrosDirig(G).length > 0, () => [
  [130, 4, 'Rodízio', v => `Você esqueceu que hoje era dia de rodízio e entrou no centro com a placa do dia errado. ${v} e 4 pontos.`],
  [130, 4, 'Rodízio', v => `Você saiu às 7h05 achando que o rodízio ainda não tinha começado. Tinha. ${v} e 4 pontos.`],
  [130, 4, 'Rodízio', v => `O sistema do rodízio não aceita "mas eu estava com pressa". ${v} e 4 pontos.`]
]);

fineEv('vl_estacionamento', 0.05, '🅿️', 'Estacionamento', null, (G, x) => [
  [195, 5, 'Fila dupla', v => `Você parou em fila dupla "só para pegar o pão". O pão estava ótimo; a multa, nem tanto: ${v} e 5 pontos.`],
  [195, 5, 'Faixa de pedestres', v => `Você parou "rapidinho" em cima da faixa de pedestres. Os pedestres deram a volta; o agente de trânsito, não. ${v} e 5 pontos.`],
  G.me.age >= 60
    ? [293, 7, 'Vaga de idoso sem credencial', v => `Você parou na vaga de idoso, que é sua por direito, mas esqueceu a credencial em casa. O agente não aceitou ruga como documento: ${v} e 7 pontos.`]
    : [293, 7, 'Vaga de idoso', v => `Você deixou ${oV(x)} na vaga de idoso "só por dois minutos". Os dois minutos viraram ${v} e 7 pontos.`],
  [130, 4, 'Guia rebaixada', v => `Você estacionou na frente da garagem do vizinho, e o vizinho tinha o telefone do guarda. ${v} e 4 pontos.`]
]);

// a multa que já existia (a_multa, adults.js) agora também soma pontos quando você tem carteira no Brasil
const am = B.EVENTS.find(e => e.id === 'a_multa');
if (am && typeof am.fx === 'function' && !am._vl) {
  am._vl = true;
  const f0 = am.fx;
  am.fx = (G, c) => {
    const r = f0(G, c);
    if (!(temCnh(G) && br(G))) return r;
    const suf = registra(G, 4, 'Multa de trânsito', B.price(195));
    return comSuf(r, pick('vl_am_suf', [' E vieram 4 pontos na carteira, de brinde.', ' Junto com o boleto, 4 pontos na carteira.', ' A carteira ganhou 4 pontos, e não é o tipo de ponto que dá prêmio.']) + suf);
  };
}

// ---------- 3. A vida no volante: carona, pane, flanelinha, carro emprestado, realeza ----------
B.evCap(B.ev({
  id: 'vl_carona', min: 18, max: 85, p: 0.05, once: false,
  cond: G => carrosDirig(G).length > 0 && B.friends().some(f => f.age >= 16),
  icon: '🚗', title: 'Carona',
  fx: G => {
    const f = B.pick(B.friends().filter(x => x.age >= 16)), c = B.pick(carrosDirig(G)), v = B.price(120), n = B.first(f);
    B.bond(f, 3); B.stat('hap', 2); B.money(-v);
    return { t: pick('vl_carona_t', [
      `Você levou ${n} até o aeroporto ${noV(c)}. ${B.gp(f, 'Ele', 'Ela')} cantou o trajeto inteiro e não deixou você escolher a música. Gasolina: ${R(v)}.`,
      `${n} pediu carona "só até a esquina" e desceu do outro lado da cidade. Você pagou ${R(v)} de gasolina e ganhou um abraço na chegada.`,
      `Cinco pessoas ${noV(c)} rumo à praia e ${R(v)} de gasolina. ${n} prometeu "dividir". Dividiu o banco de trás.`,
      `${n} se mudou, e você emprestou ${oV(c)} e a paciência. Foram três viagens, um sofá amarrado no teto e ${R(v)} de gasolina.`
    ]), c: 'good' };
  }
}), { cd: 3, max: 4 });

B.evCap(B.ev({
  id: 'vl_quebrou', min: 18, max: 90, p: 0.025, once: false,
  cond: G => dirig(G).length > 0 && !realeza(G),
  icon: '🛠️', title: 'Pane',
  fx: G => {
    const c = B.pick(dirig(G)), m = ehMoto(c), v = B.price(m ? 350 : 650);
    c.cond = B.clamp((c.cond ?? 90) - 8); B.money(-v);
    return { t: m ? pick('vl_quebrou_m', [
      `A corrente ${doV(c)} escapou no meio da avenida. Borracheiro, mecânico e um sermão sobre lubrificação: ${R(v)}.`,
      `${OV(c)} engasgou e apagou na subida. Você descobriu que guincho de moto existe, e cobra ${R(v)}.`
    ]) : pick('vl_quebrou_c', [
      `A correia ${doV(c)} se despediu no meio da serra. O guincho chegou, cobrou ${R(v)} e fez a viagem inteira ouvindo rádio AM.`,
      `${OV(c)} começou a apitar feito chaleira na rodovia e parou no acostamento. Guincho e oficina: ${R(v)}. O mecânico disse "coisa simples" e cobrou como se fosse complicada.`,
      `${OV(c)} apagou no meio do engarrafamento, com quinhentas buzinas de plateia. Guincho e bateria nova: ${R(v)}.`
    ]), c: 'bad' };
  }
}), { cd: 4, max: 4 });

// pane longe de tudo: o único popup de rotina do pacote (uma vez na vida)
B.ev({
  id: 'vl_guincho_pop', min: 18, max: 85, p: 0.03, once: true,
  cond: G => dirig(G).length > 0 && !realeza(G),
  setup: G => {
    const v = B.pick(dirig(G)); if (!v) return null;
    const p = B.pick(B.npcs(['conjuge', 'namorado', 'noivo', 'filho', 'irmao', 'melhoramigo', 'amigo']).filter(x => x.age >= 18 && !x.away)) || null;
    return { v: { name: v.name }, p };
  },
  icon: '🛣️', title: 'Pane na estrada',
  text: (G, c) => `${OV(c.v)} apagou numa estrada vazia, no meio do nada. O celular tem uma barrinha de sinal, e ela está indecisa.`,
  choices: [
    { t: () => `Chamar o guincho (${R(B.price(650))})`, cond: () => B.cash() >= B.price(650), fx: () => { B.money(-B.price(650)); return { t: 'O guincho chegou em quatro horas e cobrou pela distância... e pelo susto.', c: 'bad' }; } },
    { t: (G, c) => `Ligar para ${B.first(c.p)}`, sub: 'Se o sinal deixar', cond: (G, c) => !!c.p, fx: (G, c) => { B.bond(c.p, 5); B.stat('hap', 2); return { t: `${B.first(c.p)} atravessou meia cidade com um cabo de bateria e uma garrafa de café. Em vinte minutos o motor pegou, e a história já tinha sido contada para meio mundo.`, c: 'good' }; } },
    { t: 'Empurrar até o posto', sub: 'Cardio de graça', fx: (G, c) => { B.stat('hea', -3); B.stat('hap', 1); return `Você empurrou ${oV(c.v)} dois quilômetros até o posto. Um ciclista passou e gritou "força!". Ajudou muito.`; } }
  ]
});

B.evCap(B.ev({
  id: 'vl_flanelinha', min: 18, max: 90, p: 0.05, once: false,
  cond: G => br(G) && dirig(G).length > 0,
  icon: '🧤', title: 'Flanelinha',
  fx: G => {
    const x = B.pick(dirig(G)), v = B.price(B.pick([5, 10, 20])); B.money(-v);
    return { t: pick('vl_flanela_t', [
      `Um flanelinha "olhou" ${oV(x)} numa rua sem perigo nenhum e cobrou ${R(v)}. Olhou muito bem, tem que reconhecer.`,
      `O flanelinha te chamou de "${B.g('patrão', 'patroa')}" e cobrou ${R(v)} pelo "cuidado". Nada mudou, mas você se sentiu importante.`,
      `Você pagou ${R(v)} para um flanelinha guardar uma vaga pública. Ele aceitou com a cara de quem estava fazendo um favor.`
    ]), c: 'bad' };
  }
}), { cd: 4, max: 3 });

B.evCap(B.ev({
  id: 'vl_carro_pai', min: 18, max: 40, p: 0.06, once: false,
  cond: G => br(G) && !!lic(G).carro && podeDirigir(G) && !naRua(G).length && morandoPais(G),
  setup: () => { const p = B.pick(B.parents().filter(x => !x.away && x.age < 85)); return p ? { p } : null; },
  icon: '🔑', title: 'Carro emprestado',
  fx: (G, c) => {
    const dp = c.p.rel === 'mae' ? 'da sua mãe' : 'do seu pai', Q = c.p.rel === 'mae' ? 'Sua mãe' : 'Seu pai';
    B.bond(c.p, 1);
    return { t: pick('vl_pai_t', [
      `Você pegou o carro ${dp} emprestado para ir a um show. Devolveu com o tanque na reserva e ouviu vinte minutos sobre "respeito ao veículo".`,
      `O carro ${dp} virou o seu transporte de sábado. Ninguém perguntou para onde. Ninguém precisava.`,
      `${Q} emprestou o carro com uma condição: "volta antes da novela". Você voltou no meio do jornal da noite.`
    ]), c: 'good' };
  }
}), { cd: 3, max: 3 });

B.evCap(B.ev({
  id: 'vl_realeza', min: 18, max: 90, p: 0.04, once: false,
  cond: G => realeza(G) && !B.away() && !G.prison,
  icon: '👑', title: 'Motorista',
  fx: () => ({ t: pick('vl_realeza_t', [
    'Você quis dirigir o carro da família. O motorista explicou, com muito carinho, que não. Você foi no banco de trás até a padaria.',
    'O motorista real levou você até a sorveteria. Você pediu para ele tomar um sorvete também. Ele aceitou, em silêncio, por protocolo.',
    'O motorista real te ensinou a fazer baliza no pátio do palácio. Você encostou numa estátua do bisavô, e ninguém comentou, por protocolo.'
  ]), c: '' })
}), { cd: 6, max: 2 });

// ---------- 4. Idoso ao volante: a família pede para parar (popup raro, uma vez na vida) ----------
B.ev({
  id: 'vl_pare_dirigir', min: 85, max: 110, p: 0.25, once: true,
  cond: G => dirig(G).length > 0,
  // quem pede: filho ou neto adulto; sem eles, o cônjuge; sem cônjuge, um irmão
  setup: () => {
    const ok = p => !p.away && p.age >= 18;
    const k = B.pick(B.npcs(['filho', 'neto']).filter(ok)) || B.npcs('conjuge').filter(ok)[0] || B.pick(B.npcs('irmao').filter(ok));
    return k ? { k } : null;
  },
  icon: '🚗', title: 'Hora de largar o volante?',
  text: (G, c) => {
    const n = B.first(c.k), fim = ' Disse que você faz curva "em câmera lenta" e baliza "por aproximação", e nenhuma das duas coisas foi elogio.';
    if (c.k.rel === 'neto') return `${n} chegou com um discurso ensaiado: "${B.g('Vô', 'Vó')}, e se a gente baixasse juntos o aplicativo de táxi?".${fim}`;
    if (c.k.rel === 'filho') return `${n} sentou do seu lado com voz de reunião de condomínio: "${B.g('Pai', 'Mãe')}, que tal a gente combinar um táxi?".${fim}`;
    if (c.k.rel === 'conjuge') return `${n} esperou o café da manhã para falar: "Amor, e se a gente vendesse o carro e passasse a viajar de excursão?".${fim}`;
    return `${n} ligou: "Eu já entreguei a minha chave faz tempo. Agora é a sua vez".${fim}`;
  },
  choices: [
    { t: 'Entregar a chave', sub: 'Vira memória', fx: (G, c) => { S().parou = true; B.stat('hap', -3); B.bond(c.k, 6); B.memory(`Entregou a chave para ${B.first(c.k)} e aposentou o volante`, '🔑', c.k.id); return { t: `Você entregou a chave para ${B.first(c.k)}. Foi um silêncio comprido, e depois a família comemorou com bolo de cenoura.`, c: 'good' }; } },
    { t: 'Continuar dirigindo', sub: 'Só de dia, prometo', fx: (G, c) => { S().teimou = G.year; B.bond(c.k, -5); B.stat('hap', 2); return { t: `Você prometeu dirigir só de dia, só até a padaria e nunca na chuva. ${B.first(c.k)} instalou um rastreador no seu carro sem avisar.`, c: 'bad' }; } },
    { t: 'Vender o veículo', sub: 'Dinheiro na mão', cond: G => dirig(G).length > 0, fx: (G, c) => {
      const car = dirig(G)[0]; if (!car) return null;
      const v = Math.max(0, Math.round(car.value * 0.85) - (A.payoff ? A.payoff(car) : 0));
      G.assets = G.assets.filter(a => a !== car); B.money(v); S().parou = true; B.stat('hap', -2); B.bond(c.k, 3);
      B.memory('Vendeu o carro depois de uma vida na estrada', '🚗');
      return { t: `Você vendeu ${oV(car)} por ${R(v)}. ${B.first(c.k)} ficou tão ${B.gp(c.k, 'aliviado', 'aliviada')} que pagou o almoço de domingo.`, c: 'good' };
    } }
  ]
});

// ---------- 5. "Dar uma volta" do veículo: blitz e pátio para quem dirige sem carteira ou com ela suspensa ----------
const taxaPatio = x => B.price(700 + 60 * Math.max(0, B.G.year - (x.vlPatio || B.G.year)));
const tour = x => UI().act(() => {
  const G = B.G, k = lkOf(x), L = lic(G);
  if (B.age() < 18) return { t: `Você ainda não pode dirigir. ${OV(x)} fica na garagem.`, icon: '🚫' };
  if (x.vlPatio) return { t: `${OV(x)} está no pátio. Sem retirar, só dá para visitar.`, icon: '🅿️' };
  if (realeza(G)) return { t: ehMoto(x) ? 'A guarda real vetou passeio de moto fora do palácio. Você deu três voltas no jardim, com escolta a pé.' : pick('vl_volta_r', ['O motorista da família trouxe o carro até a porta e abriu a de trás. Você passeou pela cidade mexendo no celular.', 'Você pediu para dirigir. O motorista, muito gentil, deixou você escolher a música.', 'Passeio real pela cidade, com batedores na frente e você acenando do banco de trás para ninguém em especial.']), icon: '👑' };
  if (parou()) return { t: 'Você entregou a chave. O veículo segue na garagem, sob vigilância da família.', icon: '🔑' };
  if (L[k] && venc()) return { t: 'Sua carteira venceu. Antes de dirigir, faça o exame médico em Bens → Minha carteira.', icon: '🩺', c: 'bad' };
  if (!B.limit('vl_drive', 1)) return { t: 'Você já deu a sua volta este ano. O tanque agradece.', icon: '⛽' };
  if (!L[k] || susp(G)) {
    const s = !!L[k];
    if (!B.chance(s ? 0.6 : 0.3)) {
      B.stat('hap', 2);
      return { t: s ? 'Você dirigiu com a carteira suspensa e nenhuma blitz apareceu. Desta vez.' : pick('vl_sorte_t', ['Você deu uma volta sem carteira e teve sorte. Sorte também é uma forma de habilitação.', 'Volta sem carteira e sem blitz. O coração foi na boca até a garagem.']), icon: x.icon, c: '' };
    }
    const v = B.price(880); B.money(-v);
    x.vlPatio = G.year; S().blitz = (S().blitz || 0) + 1;
    return { t: s ? `Blitz! Dirigir com a carteira suspensa rendeu multa gravíssima de ${R(v)}, ${oV(x)} no pátio e um sermão de meia hora.` : `Blitz! Você foi ${B.g('pego', 'pega')} dirigindo sem habilitação: multa gravíssima de ${R(v)}, e ${oV(x)} foi para o pátio.`, icon: '🚓', c: 'bad' };
  }
  B.stat('hap', 4);
  return { t: ehMoto(x) ? pick('vl_volta_m', ['Você deu uma volta de moto sentindo o vento na cara e um inseto no dente.', 'Passeio de moto pela orla, com o capacete cheirando a aventura.', 'Você foi buscar pão... a 80 km de casa.']) : pick('vl_volta_t', ['Você deu uma volta com o som no talo.', 'Passeio de domingo pela orla.', 'Você foi buscar pão... a 80 km de casa.', 'Volta de fim de tarde, com a janela aberta e a playlist da adolescência.']), icon: x.icon, c: 'good' };
});
const retira = x => UI().act(() => {
  const fee = taxaPatio(x);
  if (!B.pay(fee)) return { t: `Sem dinheiro para o guincho e as diárias do pátio (${R(fee)}).`, icon: '💸', c: 'bad' };
  delete x.vlPatio;
  return { t: `Você retirou ${oV(x)} do pátio. Guincho e diárias saíram mais caros que um fim de semana na praia.`, icon: '🅿️', c: 'good' };
});
const subVolta = (G, x) => {
  if (x.vlPatio) return 'Está no pátio';
  if (realeza(G)) return 'Com o motorista da família';
  if (!lic(G)[lkOf(x)]) return 'Sem carteira: blitz é possível';
  if (parou()) return 'Você entregou a chave';
  if (susp(G)) return 'Carteira suspensa: blitz é possível';
  if (venc()) return 'Carteira vencida: falta o exame médico';
  return 'Carteira em dia';
};
const vo0 = A.viewOwned;
A.viewOwned = uid => {
  const v = vo0(uid);
  const G = B.G, x = (G.assets || []).find(a => a.uid === uid);
  if (!v || !x || !Array.isArray(v.items) || x.kind !== 'carro' || x.cat === 'bike') return v;
  v.items = v.items.map(it => it && it.t === 'Dar uma volta' ? Object.assign({}, it, { s: subVolta(G, x), fn: () => tour(x) }) : it);
  if (x.vlPatio) v.items.unshift({ icon: '🅿️', t: 'Retirar do pátio', s: 'Guincho e diárias', r: R(taxaPatio(x)), fn: () => retira(x) });
  return v;
};

// ---------- 6. Ano a ano: fim da suspensão, vencimento depois dos 70, conta do IPVA ----------
// IPVA, seguro e manutenção já saem do custo anual do veículo (assets.js cobra 5% do valor): aqui só se mostra a conta, sem cobrar de novo
B.on('year', G => {
  const st = S();
  if (st.susp && G.year >= st.susp) { st.susp = 0; st.pts = []; B.log('Sua carteira voltou a valer. Pontos zerados; a consciência, nem tanto.', 'good'); }
  if (!temCnh(G)) st.venc = false;
  else if (G.me.age >= 70 && !st.venc && (st.renY == null || G.year >= st.renY)) {
    st.venc = true; st.vc = (st.vc || 0) + 1;
    B.log(st.vc === 1 ? B.freshPick('vl_70', [`Aos ${G.me.age} anos, a carteira venceu: depois dos 70, a renovação pede exame médico a cada três anos (Bens → Minha carteira).`]) : 'A carteira venceu de novo. Hora de mais um exame médico (Bens → Minha carteira).', 'bad');
  }
  const car = veics(G)[0];
  if (car && G.country === 'BR' && !G.prison && !B.away() && B.chance(0.12)) {
    const ipva = R(Math.round(car.value * 0.02)), seg = R(Math.round(car.value * 0.015)), man = R(Math.round(car.value * 0.015));
    B.log(pick('vl_ipva_t', [`IPVA (${ipva}), seguro (${seg}) e revisão (${man}) ${doV(car)} saíram da conta sem fazer barulho.`, `${OV(car)} custou ${ipva} de IPVA, ${seg} de seguro e ${man} de manutenção. Ter veículo é ter um filho que nunca sai de casa.`, `Chegou o ano ${doV(car)}: ${ipva} de IPVA, ${seg} de seguro, ${man} de oficina. Você pagou e foi a pé até a padaria, para economizar.`, `Você somou IPVA, seguro e revisão ${doV(car)}. Deu ${R(Math.round(car.value * 0.02) + Math.round(car.value * 0.015) * 2)}. Somou de novo, mais devagar. Deu a mesma coisa.`]), '');
  }
}, 75);

// herdeiro que tirou a carteira quando era filho (kd_cnh, kids2.js) continua habilitado
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !old || !Array.isArray(old.npcs) || !G || !G.me || G.me.age < 18) return;
  const kid = old.npcs.find(p => p.rel === 'filho' && p.av && p.av === G.me.av) || old.npcs.find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
  if (kid && kid.kd && kid.kd.cnh && !lic(G).carro) { lic(G).carro = G.year; S().aulas = true; S().renY = G.year + 5; }
});

// ---------- 7. Tela Minha carteira (em Bens) ----------
const cats = G => { const L = G.licenses || {}; return (L.moto ? 'A' : '') + (L.carro ? 'B' : ''); };
const statusTit = G => {
  if (!temCnh(G)) return realeza(G) ? 'Motorista particular' : 'Sem carteira';
  if (susp(G)) return 'Carteira suspensa';
  if (venc()) return 'Carteira vencida';
  if (parou()) return 'Chave entregue';
  return 'Carteira válida';
};
const statusTxt = G => {
  const st = S(), a = G.me.age;
  if (!temCnh(G)) {
    if (realeza(G)) return 'Você tem motorista desde o berço. Carteira, só se quiser provar que sabe fazer baliza.';
    if (a < 18) return `Autoescola só aos 18. ${a === 17 ? 'Falta 1 ano' : `Faltam ${18 - a} anos`}.`;
    return 'Sem carteira, você vai de ônibus, de aplicativo ou de carona. Dirigir assim dá blitz.';
  }
  if (susp(G)) return `Suspensa até ${st.susp}, por excesso de pontos. Nada de volante até lá.`;
  if (venc()) return 'Depois dos 70, a renovação pede exame médico a cada três anos. Sem ele, nada de volante.';
  if (parou()) return 'Você entregou a chave. A carteira continua válida, só não sai mais da gaveta.';
  if (realeza(G)) return 'Carteira válida, mas o motorista da família faz questão de dirigir. É o emprego dele.';
  const orig = st.pais || nasceu(G), TR = B.sys.travel;
  if (orig !== G.country) return `A carteira tirada ${TR && TR.noP ? TR.noP(orig) : 'no seu país'} vale aqui por um tempo, com tradução juramentada. Pontos e rodízio ficaram por lá.`;
  if (G.country !== 'BR') return naRua(G).length ? 'Válida. Aqui ninguém fala em rodízio.' : 'Válida. Falta só o carro.';
  return naRua(G).length ? 'Válida. Cuidado com o radar.' : veics(G).length ? 'Válida. Falta tirar o veículo do pátio.' : 'Válida. Falta só o carro.';
};
VL.view = () => {
  const G = B.G, st = S(), p = pontos(G), cn = temCnh(G), items = [];
  items.push({ html: `<div class="prof"><div class="pa" style="font-size:44px">🪪</div><div><h4>${B.esc(statusTit(G))}</h4><p>${B.esc(statusTxt(G))}</p></div></div>` });
  const acoes = [];
  if (!lic(G).carro && G.me.age >= 18) acoes.push({ icon: '🎓', t: 'Fazer autoescola', s: st.aulas ? `Reexame e reforço: ${R(B.price(REEX))}` : `Curso e taxas do exame: ${R(B.price(3200))}`, fn: act(() => X.license(X.LIC.find(l => l.k === 'carro'))) });
  if (venc() && cn) acoes.push({ icon: '🩺', t: 'Fazer exame médico', s: `Renovação da carteira · ${R(B.price(260))}`, fn: () => renova() });
  if (acoes.length) { items.push({ h: 'Ações' }); items.push(...acoes); }
  if (cn) {
    const c = cats(G), d = lic(G).carro || lic(G).moto;
    items.push({ h: 'Habilitação' });
    items.push({ icon: '🪪', t: `Categoria ${c}`, s: c === 'AB' ? 'Moto e carro' : c === 'A' ? 'Moto' : 'Carro', r: typeof d === 'number' ? `desde ${d}` : '' });
    items.push({ icon: '⭐', t: `${p} de 20 pontos`, s: p ? 'Cada multa conta por 12 meses. Com 20, a carteira é suspensa.' : 'Nenhum ponto. Exemplo de cidadania, ou de sorte.', meter: { v: Math.min(100, p * 5), c: p >= 14 ? '#e5484d' : '#f5b400' } });
  }
  const rec = st.fines.slice(-5).reverse();
  items.push({ h: 'Multas recentes', r: (st.nf || st.fines.length) ? `${st.nf || st.fines.length} na vida` : '' });
  if (rec.length) rec.forEach(f => items.push({ icon: '📸', t: f[3], s: `${f[0]} · ${f[1]} pontos`, r: f[2] ? R(f[2]) : '' }));
  else items.push({ empty: cn ? 'Nenhuma multa até agora. Que milagre.' : 'Sem carteira, sem multa de radar. Por enquanto.' });
  const vs = veics(G);
  items.push({ h: 'Seus veículos', r: vs.length + '' });
  if (vs.length) vs.forEach(c => items.push({ icon: c.icon, t: c.name, s: c.vlPatio ? `No pátio desde ${c.vlPatio}` : `${G.country === 'BR' ? 'IPVA' : 'Impostos'}, seguro e revisão: uns 5% do valor por ano`, r: R(c.value), go: true, fn: () => UI().push(() => A.viewOwned(c.uid)) }));
  else items.push({ empty: (G.job && G.job.id === 'motorista_app') || (G.mi && G.mi.a === 'motorista') ? 'Nenhum no seu nome. O das corridas é alugado, e a locadora liga toda segunda.' : 'Sem carro. Ônibus, aplicativo e o amigo da vez.' });
  return { title: 'Minha carteira', items };
};
B.addMenu('assets', {
  id: 'vl_carteira', order: 8, min: 16,
  item: G => {
    const p = pontos(G);
    const s = !temCnh(G) ? (realeza(G) ? 'Motorista particular' : 'Sem carteira') : susp(G) ? 'Suspensa' : venc() ? 'Vencida' : parou() ? 'Chave entregue' : `${p} ponto${p === 1 ? '' : 's'}`;
    return { icon: '🪪', t: 'Minha carteira', s, go: true, fn: () => UI().push(VL.view) };
  }
});

})();
