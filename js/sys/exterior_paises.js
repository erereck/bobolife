/* BoboLife — Viver fora (prefixo ex_), 2 de 3: a vida de cada país.
   Cenas curtas e linhas de diário para quem mora fora do Brasil, nascido lá ou não. O humor é da pessoa; o costume é de verdade.

   Formato (texto puro, para ficar leve): blocos separados por linha em branco.
     id;ícone;título;idade mínima-máxima;opções     opções: J emprego · E escola · F filho · A amigo · P par · C colega · R pai ou mãe · U faculdade
     texto da cena                                           i só imigrante · n só quem nasceu no país · dep=id:anos (continua outra cena)
     Escolha|resultado|efeitos                       efeitos: hap+3 hea-1 int+1 karma+2 $-200 (reais de hoje) N+5 (laço com a pessoa) fl+3 (língua) sd-6 (saudade)
     ~linha de diário   ou   ~18-60~linha de diário
   Troca no texto: {o/a} pelo gênero de quem joga · {V} vizinho ou vizinha que acompanha a vida toda no país ({Vo} o/a, {Ve} ele/ela, {Vd} dele/dela)
     {N} a pessoa pedida nas opções ({Q} "seu filho Caio", {QQ} com maiúscula, {dQ} "do seu filho Caio", {No} {Ne} {Nd}) · {cid} cidade

   As cenas não somam popups: cada uma ocupa a vaga de um evento avulso que já ia sair (como em js/sys/firma.js). As linhas são cor: só saem se couber. */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.exterior;
if (!X || !X.fora) return;
const TR = () => B.sys.travel;
const st = X.st = G => { if (!G.ex || typeof G.ex !== 'object') G.ex = {}; return G.ex; };
const nasceu = X.nasceu = G => { try { return TR().born(G); } catch (e) { return G.country; } };
const imig = X.imig = G => nasceu(G) !== G.country;
const LUTO = ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'avo', 'neto', 'noivo', 'namorado', 'melhoramigo'];
const luto = X.luto = G => G.npcs.some(p => p && !p.alive && LUTO.includes(p.rel) && p.deathYear === G.year);
const livre = X.livre1 = G => X.fora(G) && !G.dead && !G.prison && !B.away() && !G.royal;

// ---------- o vizinho de sempre ----------
const viz = X.viz = G => {
  const s = st(G); if (s.v && s.v.k === G.country && s.v.c === G.city) return s.v;
  const g = B.chance(0.5) ? 'f' : 'm', L = ((X.NOMES[G.country] || B.NAMES[(B.COUNTRIES[G.country] || {}).lang] || B.NAMES.pt)[g] || []).filter(n => n !== G.me.first && !G.npcs.some(p => p.first === n));
  const N = (B.COUNTRIES[G.country] || {}).lang, S = (B.NAMES[N] || {}).l || [];
  return (s.v = { k: G.country, c: G.city, g, n: L.length ? B.pick(L) : (g === 'f' ? 'Rosa' : 'João'), l: S.length ? B.pick(S) : '', y: G.year });
};
// como se chama a pessoa em cada lugar: Dona Rosa, Frau Schmidt, Tanaka-san
const trata = X.trata = v => { const f = v.g === 'f';
  switch (v.k) { case 'PT': case 'AO': return (f ? 'Dona ' : '') + v.n; case 'AR': case 'ES': case 'MX': return (f ? 'Doña ' : 'Don ') + v.n; case 'JP': return v.l ? v.l + '-san' : v.n; case 'DE': return v.l ? (f ? 'Frau ' : 'Herr ') + v.l : v.n; case 'FR': return v.l ? (f ? 'Madame ' : 'Monsieur ') + v.l : v.n; default: return v.n; } };
// na primeira vez (e depois de anos sem aparecer), a pessoa é apresentada: "sua vizinha Dona Rosa"
const apresenta = (t, G) => {
  if (!t.includes('{V}')) return t; const v = viz(G);
  if (v.i != null && v.i !== G.year && G.year - v.i < 6) return t;
  v.i = G.year; return t.replace(/(de )?\{V\}/, (m, d, i) => (d ? 'd' + (v.g === 'f' ? 'a s' : 'o s') : i === 0 || /[.!?”] $/.test(t.slice(0, i)) ? 'S' : 's') + (v.g === 'f' ? 'ua vizinha ' : 'eu vizinho ') + trata(v));
};
const perto = (rel, a = 0, b = 130) => B.npcs(rel).filter(p => p.age >= a && p.age <= b && !p.away && (p.bond == null || p.bond >= 25) && !(X.imig(B.G) && ['mae', 'pai', 'irmao', 'avo'].includes(p.rel)) && !(/amigo/.test(p.rel) && B.perto && !B.perto(p)));
const QUEM = { F: () => perto(['filho'], 4, 15), A: () => perto(['amigo', 'melhoramigo'], 14), P: () => perto(['conjuge', 'noivo', 'namorado'], 16), C: () => perto(['colega', 'chefe'], 18), R: () => perto(['mae', 'pai'], 20) };
const nome = X.nome = p => { const v = B.frescor && B.frescor.v; return v && v.nome ? v.nome(p) : B.first(p); };
const de = p => { const v = B.frescor && B.frescor.v; return v && v.de ? v.de(p) : 'de ' + B.first(p); };
// {o/a} e os nomes
const mesma = (G, y) => { const v = st(G).v; return !!v && v.k === G.country && v.c === G.city && v.y <= y; };
const enche = X.enche = (t, G, c) => String(t).replace(/\{([^{}]+)\}/g, (m, k) => {
  if (k.includes('/')) return k.split('/')[G.me.g === 'f' ? 1 : 0];
  const p = c && c.p, v = k[0] === 'V' ? viz(G) : null;
  switch (k) {
    case 'cid': return G.city;
    case 'V': return trata(v); case 'Vs': return v.g === 'f' ? 'sua' : 'seu'; case 'Vo': return v.g === 'f' ? 'a' : 'o'; case 'Ve': return v.g === 'f' ? 'ela' : 'ele'; case 'Vd': return v.g === 'f' ? 'dela' : 'dele';
    case 'N': return p ? B.first(p) : ''; case 'No': return B.gp(p, 'o', 'a'); case 'Ne': return B.gp(p, 'ele', 'ela'); case 'Nd': return B.gp(p, 'dele', 'dela');
    case 'Q': return p ? nome(p) : ''; case 'QQ': return p ? B.cap(nome(p)) : ''; case 'dQ': return p ? de(p) : '';
    default: return c && c[k] != null ? c[k] : m;
  }
});
const efeito = X.efeito = (s, G, c) => {
  let bom = 0;
  for (const m of String(s || 'hap+2').matchAll(/([a-zA-Z$]+)([+-]?\d+)/g)) {
    const n = +m[2]; if (n > 3 && /hap|karma|N/.test(m[1])) bom = 1; if (m[1] === 'hap' && n < 0) bom = bom || -1;
    if (m[1] === '$') B.money(n < 0 ? -B.price(-n) : B.price(n)); else if (m[1] === 'N') { if (c && c.p) B.bond(c.p, n); }
    else if (m[1] === 'fl') { try { TR().learn(n); } catch (e) { } } else if (m[1] === 'sd') { if (X.imig(G)) G.flags.tr_saud = B.clamp((G.flags.tr_saud || 0) + n); } else B.stat(m[1], n);
  }
  return bom;
};

// ---------- leitura dos blocos ----------
const CN = X.CN = {}, LN = X.LN = {};
const CID = { MX: 'Cidade do México' };
X.pais = (k, txt) => {
  const cn = CN[k] = CN[k] || [], ln = LN[k] = LN[k] || [];
  for (const b of txt.trim().split(/\n\s*\n/)) {
    const L = b.split('\n').map(x => x.trim()).filter(Boolean); if (!L.length) continue;
    if (L[0][0] === '~') { for (const l of L) { const m = /^~(?:(\d+)-(\d+)~)?(.+)$/.exec(l); if (m) ln.push([+(m[1] || 7), +(m[2] || 110), m[3]]); } continue; }
    const [id, ic, tit, id2, op = ''] = L[0].split(';'), [a, z] = id2.split('-').map(Number);
    const o = op.split(' ').filter(Boolean), quem = o.find(x => QUEM[x]), dep = (o.find(x => x.startsWith('dep=')) || '').slice(4).split(':');
    const ops = L.slice(2).map(x => x.split('|')), tv = L[1].includes('{V}'), usaV = b.includes('{V');
    const e = { id: 'ex_' + k.toLowerCase() + '_' + id, k, p: 0, min: a, max: z, icon: ic, title: G => enche(tit, G), dep: dep[0] ? ['ex_' + k.toLowerCase() + '_' + dep[0], +dep[1]] : null,
      cond: G => G.country === k && livre(G) && !luto(G) && (!e.dep || (G.evDone[e.dep[0]] != null && G.me.age - G.evDone[e.dep[0]] >= e.dep[1] && (!usaV || mesma(G, G.birthYear + G.evDone[e.dep[0]])))) &&
        (!o.includes('J') || !!G.job) && (!o.includes('E') || ['fund', 'medio'].includes(G.edu.stage)) && (!o.includes('U') || G.edu.stage === 'facul') && (!o.includes('i') || imig(G)) && (!o.includes('n') || !imig(G)) && (!quem || QUEM[quem]().length > 0),
      setup: G => { if (!quem) return {}; const p = B.pick(QUEM[quem]()); return p ? { p } : null; },
      text: (G, c) => enche(apresenta(L[1], G), G, c),
      choices: ops.map(([t, r, fx]) => ({ t: (G, c) => enche(tv ? t : apresenta(t, G), G, c), fx: (G, c) => { const x = enche(tv || t.includes('{V}') ? r : apresenta(r, G), G, c), b = efeito(fx, G, c); if (/fimV/.test(fx || '')) st(G).v = null; return b > 0 ? { t: x, c: 'good' } : b < 0 ? { t: x, c: 'bad' } : x; } })) };
    cn.push(e); B.ev(e);
  }
};

// ======================================================================
// A VAGA: um evento avulso cede o lugar (não soma popup)
// ======================================================================
const CEDE = /^(a|ya|md|tn|k|gr|rz|ol|rl|pt|cr|hb|sn|ph|hm)_/;
const serve = X.serve = e => { const G = B.G, a = G.me.age; if (G.evDone[e.id] != null || a < (e.min || 0) || a > (e.max || 130)) return false; try { return !!e.cond(G); } catch (er) { return false; } };
// histórias de quem emigrou (js/sys/exterior_vida.js) entram aqui com prioridade: X.CAP
X.CAP = []; X.convida = () => false;
const escolhe = G => {
  const cap = X.CAP.filter(serve); if (cap.length) return cap.sort((a, b) => (b.w || 1) - (a.w || 1))[0];
  if (!X.fora(G)) return null;
  const s = st(G); if (s.u != null && G.year - s.u < 6) return null;
  const L = (CN[G.country] || []).filter(serve); if (!L.length) return null;
  const d = L.filter(e => e.dep); if (d.length) return d[0];
  const id = B.fresco ? B.fresco('ex_' + G.country, L.map(e => e.id)) : null; return L.find(e => e.id === id) || B.pick(L);
};
const fire1 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (e && e.choices && !force && (X.fora(G) || (G.ex && (G.ex.m || G.ex.h)) || X.convida(G)) && CEDE.test(e.id) && !e.chain && (e.p == null ? 0.05 : e.p) < 0.3 && !/_[2-9]$/.test(e.id) && !G.dead && !G.prison && !B.away() && !G.royal && !(G.yr && G.yr.ex)) {
    const cap = X.CAP.filter(serve), forte = cap.some(z => z.w >= 10);
    if (forte || B.chance(cap.length ? 0.6 : X.fora(G) ? 0.24 : 0)) { const z = escolhe(G); if (z && fire1.call(B, z, true)) { G.yr.ex = 1; if (!z.cap) st(G).u = G.year; return true; } }
  }
  return fire1.apply(this, arguments);
};
// ---------- as linhas ----------
B.on('year', G => {
  if (!X.fora(G) || !livre(G) || G.me.age < 5 || luto(G) || !B.chance(0.8)) return;
  const L = LN[G.country]; if (!L) return; const s = st(G), k = G.country, a = G.me.age;
  if (!s.l || s.l[0] !== k) s.l = [k];
  const I = L.map((x, i) => i).filter(i => a >= L[i][0] && a <= L[i][1] && !s.l.includes(i)); if (!I.length) return;
  const i = B.pick(I);
  B.cor({ k: 'ex_' + k + i, p: 4, fn: () => { s.l.push(i); return X.livre(enche(apresenta(L[i][2], G), G)); } });
}, 60);

// ======================================================================
X.pais('PT', `
manjerico;🌿;O vaso e o verso;12-95
Em junho, {V} te deu um vaso de manjericão com um verso espetado: “Quem cheira com o nariz não faz a planta feliz.” Manda a tradição cheirar com a mão.
Cheirar com a mão|Você passou a mão na folha e cheirou a palma. A rua inteira fazia o mesmo, com seriedade de laboratório.|hap+3
Cheirar com o nariz, escondid{o/a}|Em três dias a planta murchou. {V} não disse nada. No ano seguinte, te deu um cacto.|hap+1 karma-1
Responder com um verso seu|Você rimou “sardinha” com “vizinha”. {V} leu duas vezes e colou na geladeira.|hap+4

costume;☕;O costume;20-100
Há meses você toma café no mesmo balcão. Hoje, antes de você abrir a boca, o moço pôs a xícara na sua frente. “É o costume.”
Beber em silêncio, com orgulho|Você bebeu devagar. Não recebia um título tão importante desde o diploma.|hap+4 sd-3
Hoje você queria outra coisa|Você tomou o de sempre. Tem cargo que não se recusa.|hap+2
Sentar, pela primeira vez|Você sentou. O balcão inteiro virou para ver quem tinha morrido.|hap+2

vento;🏖️;Sol e vento;6-90
Praia em agosto, sol, céu azul e um vento que já levou dois chapéus. Em volta, as famílias montam paredes de pano com a calma de quem faz castelo há oitocentos anos.
Montar uma parede também|Você martelou estaca por quarenta minutos. Quando ficou pronta, o sol tinha ido embora. O vento ficou.|hap+2
Entrar no mar|A água estava tão fria que você saiu falando mais fino. Um menino de seis anos boiava ali do lado, tranquilo.|hap+3 hea+1
Esperar o homem das bolas de Berlim|Ele veio gritando pela areia, de caixa no ombro. A sua tinha creme, açúcar e um pouco de praia. Nota dez.|hap+4

meia;🧦;A meia no varal alheio;18-80
A sua meia caiu do varal e foi parar na roupa estendida de {V}. Agora tem uma meia sua entre os lençóis {Vd}, à vista da rua toda.
Tocar a campainha|{V} devolveu a meia dobrada e passada a ferro. Nenhuma meia sua tinha sido tão bem tratada.|hap+3
Pescar com um fio e um gancho|Você pescou uma fronha, uma ceroula e, na quarta tentativa, a meia. A rua aplaudiu das janelas.|hap+4 karma-1
Abandonar a meia|Ela ficou lá até quinta. Na sexta apareceu na sua porta, junto com o par que você tinha perdido em março.|hap+2

meias;🧦;Nove meias;35-105;dep=meia:12
{V} se mudou para a casa da filha, em outra cidade. Na sua porta ficou um saco com nove meias, passadas a ferro. São suas. Você nem tinha dado falta.
Ligar para agradecer|“Vento de norte”, explicou {V}. “Sempre deu para o meu lado.” Vocês ficaram meia hora falando de vento.|hap+4 fimV
Calçar um par desencontrado|Você saiu com uma azul e uma verde. A rua reparou, e a rua sabia de quem era a saudade.|hap+3 fimV

aldeia;🎺;Agosto na aldeia;12-90
Em agosto, a aldeia de trezentas pessoas vira três mil. Voltou quem foi trabalhar lá fora, com filhos que respondem em outra língua. A banda ensaia a mesma marcha desde domingo.
Ajudar a carregar o andor|Pesava mais do que a fé. No fim, um senhor apertou a sua mão e perguntou de quem você era filh{o/a}. Explicar levou o resto da noite.|hap+4 hea-1
Sentar na mesa comprida|Puseram você entre um tio de alguém e uma panela de caldo-verde. Os dois falavam ao mesmo tempo.|hap+3
Dançar até a luz cair|A luz caiu à uma. A sanfona não soube e continuou.|hap+5

bacalhau;🐟;Ninguém trocou a água;20-95
Véspera de Natal, dez da manhã. Todo mundo achou que outra pessoa tinha trocado a água do bacalhau. Ninguém tinha. A ceia é às oito.
Trocar de hora em hora|Você pôs o despertador dez vezes. À noite elogiaram o ponto do sal, e você olhou para longe, como {um veterano/uma veterana}.|hap+4
Correr atrás de um polvo|Metade da mesa disse que na terra dela é polvo mesmo. A outra metade comeu calada, o que no Natal conta como elogio.|hap+2 $-150
Servir assim e encher os copos|Bebeu-se muita água. A mais velha da mesa disse que estava igual ao da mãe dela, que também esquecia.|hap+3

paopordeus;🎒;De porta em porta;5-10
Primeiro de novembro, nove da manhã. Você, um saco de pano e uma frase: “Pão por Deus!” A regra é bater antes do meio-dia.
Bater em todas as portas|Você voltou com nozes, romãs, broas e três moedas de uma senhora que pediu para você não gastar em juízo.|hap+5
Ficar só na porta de {V}|{V} deu castanha, doce e conversa. Foram duas horas. Você perdeu o meio-dia e ganhou um almoço.|hap+4
Comer tudo no caminho|Você chegou em casa com o saco vazio e a boca roxa de romã. Ninguém precisou perguntar.|hap+4 hea-1

capa;🎓;A capa que não se lava;18-26;U
A capa preta de estudante não se lava, diz a tradição. A sua tem três anos de festa, chuva e serenata. Ela já para em pé sozinha.
Respeitar a tradição|Você respeitou. No ônibus, sempre sobra um lugar do seu lado.|hap+3 look-1
Lavar em segredo|Saiu uma água cor de tese. Você devolveu um pouco de poeira na gola, para ninguém desconfiar.|hap+2
Costurar um segredo no forro|Você costurou um emblema da sua terra do lado de dentro. Ninguém vê. Você sabe onde está.|hap+4 sd-3

doutor;🎩;{Senhor doutor/Senhora doutora};25-90
No banco, te chamaram de {“senhor doutor”/“senhora doutora”}. Corrigir leva tempo, e a fila é grande.
Corrigir|“{Engenheiro/Engenheira}, então?” Você saiu de lá com dois títulos e nenhum diploma na mão.|hap+3
Aceitar o cargo|Você assinou com uma letra pior, para combinar.|hap+3 karma-1
Devolver o título|“Obrigad{o/a}, senhor doutor.” O moço do caixa e você se cumprimentaram com a cabeça, como dois impostores de bom nível.|hap+4

azulejo;🟦;O azulejo de 1911;28-100
Da fachada do prédio caiu um azulejo inteiro, azul e branco, bem na sua frente. No verso, a lápis: “terceira fila, com calma, 1911”.
Colar de volta|Você subiu na escada com {V} e uma lata de argamassa. Ficou um pouco torto. Os de 1911 também estavam.|hap+4 karma+2
Guardar na cozinha|Ele mora debaixo da panela quente. Saiu da parede e foi para a mesa.|hap+3
Escrever a sua data embaixo e colar|Você pôs o ano de hoje embaixo do outro. Daqui a cem anos, ele cai de novo.|hap+4

~O café subiu cinco cêntimos. O balcão discutiu o assunto por onze dias.
~18-110~Você disse “já agora” e pediu mais uma coisa. Saiu do mercado com três sacolas de “já agora”.
~Choveu em agosto. Três pessoas diferentes te garantiram que no tempo delas não era assim.
~22-110~O eletricista ficou de vir “logo à tarde”. Não disse de que dia.
~Três dias de sol no meio de novembro, como a lenda promete. Você saiu de casaco e voltou com ele no braço.
~O elétrico parou porque alguém estacionou no trilho. Desceram todos, opinaram todos, e o carro saiu no colo de seis passageiros.
~Uma gaivota levou o seu lanche na beira do rio. Ela olhou para trás uma vez.
~30-110~Você já sabe de cor quais ladeiras têm corrimão.
~14-110~No jardim faltava um para a sueca. Você sentou. No terceiro erro, eles lembraram que dava para jogar em três.
~7-12~Você decorou a lista dos reis para a escola. O seu preferido é o que dizem que reinou vinte minutos.
~{V} deixou na sua porta um saco de limões sem dizer de onde. Você passou uma semana elogiando limões na escada, à procura de um sorriso.
~18-110~Assaram castanha na esquina e a fumaça entrou na sua roupa limpa. Você cheirou a novembro até quinta.
~No mirante, um casal pediu uma foto. Você tirou onze. Em todas, a ponte saiu melhor do que eles.
~25-110~O sino da igreja bate a hora duas vezes, para quem não contou direito. Você agora só confia na segunda.
`);

X.pais('US', `
garagem;🏷️;Garagem aberta;22-90
Sábado de vender coisa velha na garagem. Você pôs preço na sua vida com etiqueta laranja. Às sete da manhã, um senhor ofereceu a metade por um abajur que você ainda não tinha decidido vender.
Vender|À noite, você foi acender o abajur e achou só a tomada. Vocês dois ficaram no escuro.|$60 hap+1
Recusar, ofendid{o/a}|Às quatro da tarde, você correu atrás do carro dele com o abajur na mão.|hap+2
Atravessar a rua e comprar|{V} também abriu a garagem. Você fechou o dia com um remo, três livros e o prejuízo.|hap+4 $-80

limonada;🍋;Um copo, cinquenta centavos;6-12
Você abriu uma barraca de limonada na calçada. Do outro lado da rua, a concorrência abriu a dela com guarda-sol.
Baixar o preço|Guerra de preços. Às três da tarde as duas barracas davam limonada de graça, e a rua inteira, muito hidratada, aplaudia.|hap+4
Propor sociedade|Vocês juntaram as mesas. O lucro deu um sorvete, dividido com régua.|hap+5 int+1
Vender só para {V}|{V} comprou seis copos e não bebeu nenhum. Disse que estava investindo.|hap+4 $12

volante;🚗;Estacionamento vazio;15-17;R
Domingo, estacionamento vazio. É a sua primeira vez no volante, com {Q} no banco do lado, a mão na alavanca e a fé em dia.
Frear com delicadeza|Os dois foram para a frente como numa reverência. Os óculos {dQ} pousaram no painel.|hap+4 N+4
Dar a volta inteira|Uma volta completa. Levou nove minutos e entrou para a história da família.|hap+5 N+6
Pedir para trocar de lugar|Você foi de passageir{o/a} na volta. No primeiro sinal, descobriu com quem tinha aprendido a frear.|hap+3 N+3

travessa;🥘;Quatro travessas;24-90
Você passou uma semana de cama. A notícia correu, e a rua trouxe comida: quatro travessas de macarrão no forno, cada uma com um nome na fita embaixo.
Devolver cheias de biscoito|Em dois dias, as quatro voltaram cheias de novo. Ninguém sabe mais como isso para.|hap+5 karma+2
Comer tudo e devolver lavadas|Você melhorou na segunda e engordou até sexta. A ordem foi respeitada.|hap+3 hea+2
Ficar com a azul|Você devolveu três. {V} olha para a sua estante toda vez que entra.|hap+2 karma-1

azul;🥘;A travessa azul;34-105;dep=travessa:9
Agora quem ficou de cama foi {V}. A travessa azul saiu do armário, e você descobriu que nunca soube fazer aquele macarrão.
Ligar e pedir a receita {Vd}|{V} ditou da cama, corrigiu o queijo por telefone e, quando a travessa chegou, comeu como visita.|hap+5 karma+3
Fazer do seu jeito|Ficou diferente. {V} raspou o fundo e devolveu a travessa com a fita trocada. Agora tem o seu nome.|hap+5 karma+2

juri;⚖️;Convocação;21-80;n
Chegou a sua convocação para o júri. Você leu até o fim com a sensação de ter feito alguma coisa.
Ir, de roupa passada|Nove horas numa sala com oitenta pessoas e uma máquina de refrigerante. Te dispensaram às cinco. Sobre a máquina, você já tinha veredito.|hap+1 karma+2
Treinar cara de imparcial|Você treinou tanto que a advogada perguntou se estava tudo bem em casa.|hap+3
Levar o livro que você nunca termina|Você terminou. A justiça ainda estava no começo.|int+2 hap+2

fogos;🎆;Três estados de fogos;7-95
Quatro de julho. {V} dirigiu por três estados para comprar os fogos que aqui não vendem. O cachorro da esquina já está debaixo de uma cama.
Assistir de cadeira de praia|Foram vinte minutos lindos e um em que todo mundo recuou a cadeira junto.|hap+4
Fazer companhia ao cachorro|Vocês dois ouviram tudo lá de baixo. Ele encostou o focinho no seu braço a cada estouro. No fim, dormiu.|hap+3 karma+3
Segurar a mangueira, por garantia|Você molhou um arbusto, uma churrasqueira e {V}. Só o arbusto precisava.|hap+4 karma+1

final;🏈;A final na televisão;14-90;i
Domingo de final. A sala está cheia, a mesa está coberta de asinhas, e você não entende o jogo.
Perguntar a regra|Te explicaram por três horas. Você saiu sabendo que existe uma linha.|hap+2 int+1
Torcer pela cor|Você escolheu o azul. O azul perdeu. Você ficou abalad{o/a} de verdade, o que surpreendeu a todos.|hap+3
Cuidar do guacamole|Você não viu nenhuma jogada e foi {eleito o/eleita a} melhor em campo.|hap+4

obrigado;🦃;A roda do obrigado;10-100
Antes do peru, cada um diz em voz alta pelo que agradece. A roda vem vindo. Faltam dois para chegar em você.
Dizer a verdade|Você disse o que guardava desde março. O peru esfriou, e ninguém reclamou.|hap+5 karma+1
Agradecer pela torta|Você olhou para a torta. A mesa inteira olhou também. Foi o agradecimento mais sincero da noite.|hap+4
Dizer “passo”|Uma criança disse “passo” também. A tradição acabou em onze segundos.|hap+2

gramado;📏;Oito centímetros;28-95
A associação do bairro mandou uma carta: a sua grama está com oito centímetros. O limite é sete e meio. Veio com foto e régua.
Cortar meio centímetro|Você cortou exatamente meio. Mandaram outra carta, de parabéns, com régua.|hap+3
Plantar flores no lugar|Três vizinhos pararam para olhar. Em outubro, quatro jardins tinham flores, e a régua se aposentou.|hap+5 karma+2
Responder com foto, régua e nível|Gostaram tanto que hoje você é da associação. Foi assim que eles te pegaram.|hap+2 int+1

balcao;🥞;O balcão da estrada;18-95
Seis horas de estrada reta. Na lanchonete do meio do nada, a garçonete te chamou de “meu bem” e encheu a xícara antes de você sentar.
Contar para onde está indo|Ela ouviu tudo, disse “então vai” e trouxe a conta com um sorriso desenhado. Você dobrou e guardou.|hap+4
Só comer a panqueca|A panqueca passava da beira do prato. Você também passou um pouco da sua.|hap+3 hea-1
Pedir para ela decidir|Ela decidiu. Era torta de cereja. Você nunca tinha gostado de cereja até as quatro e dez daquela tarde.|hap+4

~18-110~Avisaram que vinha tempestade, e todo mundo correu para comprar pão e leite. Você também. Ninguém soube dizer por quê.
~Uma pessoa desconhecida elogiou o seu casaco na rua e foi embora. Você usou o casaco onze dias seguidos.
~O ar-condicionado do cinema estava no modo inverno. Você viu a comédia inteira de cobertor.
~18-110~O cupom vencia hoje. Você atravessou a cidade inteira para economizar menos do que a passagem.
~7-12~Na feira de ciências, foram quatro vulcões e a sua batata que acende lâmpada. A batata ficou em segundo.
~13-18~O armário da escola emperrou com o seu casaco dentro. Era o dia mais frio do ano, e o armário sabia.
~22-110~Você guardou todos os recibos do ano para o imposto. Na hora, só achou o do chiclete.
~Caiu a luz e a rua inteira saiu para a varanda. Vocês descobriram que são vizinhos.
~A caixa de correio trouxe sete catálogos e um folheto para “o morador atual”. Você se sentiu reconhecid{o/a}.
~O relógio adiantou uma hora de madrugada. Você passou a segunda-feira procurando por ela.
~60-110~Você virou a pessoa da varanda que acena para os carros. Um caminhão buzina de volta toda terça.
~18-110~Você disse que ia “ali do lado”. Foram quarenta minutos de carro, só de ida.
~{V} pôs na varanda um boneco inflável de neve. Fez calor, ele murchou, e a rua toda tirou o boné.
~20-110~No caixa do mercado, perguntaram se você queria doar, arredondar e virar sócio. Você só queria a banana.
`);

X.pais('AR', `
aplauso;🔥;Um aplauso para quem assou;20-90
A carne chegou à mesa e alguém gritou: “Um aplauso para quem assou!” A mesa inteira bateu palma. Quem assou foi você, pela primeira vez.
Agradecer com a mão no peito|Um tio provou, mastigou de olhos fechados e fez que sim. Foi a banca mais dura da sua vida.|hap+5
Confessar que um pedaço queimou|“Esse é o meu”, disseram três ao mesmo tempo. Sobrou o cru, que ninguém tinha confessado.|hap+4
Pedir bis|Riram. Bateram palma de novo. Na terceira vez já era para você sentar.|hap+3

vinte9;🥟;Dia vinte e nove;8-100
Dia 29 é dia de nhoque, com uma nota embaixo do prato para o dinheiro render. {V} levantou o seu prato para conferir e encontrou uma moeda.
Trocar por uma nota|A nota ficou com molho. {V} disse que assim é que ela pega gosto.|hap+3
Defender a moeda|Você disse que era começo de poupança. No mês seguinte, havia duas moedas embaixo do seu prato, e nenhuma era sua.|hap+4 $2
Repetir o nhoque|Se render como você rendeu, o mês está feito.|hap+4

analista;🛋️;O que diria a sua?;24-85
No balcão da padaria, a conversa foi do tempo para a infância em dois minutos. A moça embrulhou o pão e perguntou: “E a sua analista, o que diz disso?”
Dizer que você não faz terapia|A fila inteira parou de olhar o celular. Você saiu com o pão e três telefones anotados no papel.|hap+3
Inventar uma analista|Você disse que ela acha que é por causa do pai. A fila concordou. Faz uma semana que você pensa nisso.|hap+2 int+1
Perguntar o que diz a dela|Ela serviu os clientes seguintes sem parar de contar. Você saiu quarenta minutos depois, com o pão frio e uma grande admiração pela mãe dela.|hap+4

truco;🃏;A sobrancelha;14-100
{V} é {Vs} dupla no truco. Do outro lado da mesa, {Ve} mordeu o lábio, levantou a sobrancelha e piscou. São três sinais. Você lembra de dois.
Gritar “truco!”|Vocês não tinham nada. Os outros também não, e correram. {V} te olhou com respeito e medo.|hap+5
Piscar de volta|{V} entendeu que você tinha o ás. Você tinha um cisco.|hap+3
Pedir para repetir o sinal|{V} repetiu, mais devagar. A mesa toda aprendeu.|hap+3

letreiro;🖌️;O seu nome em voltas;20-80
{V} pinta letreiros à mão, cheios de volta, folha e passarinho. Viu a sua caixa de correio lisa e se ofendeu. “Que nome eu ponho?”
O seu nome|Ficou tão bonito que o carteiro toca só para comentar. As contas também chegam melhor.|hap+4
Uma frase|{V} escreveu: “Bate, que eu escuto.” Desde então as pessoas batem na caixa de correio.|hap+4
Pedir para aprender uma volta|Você fez uma folha. {V} olhou, inclinou a cabeça e transformou em sapo. Ficou o sapo.|hap+5

letreiro2;🖌️;A tinta descascou;32-105;dep=letreiro:12
Doze invernos depois, a tinta da sua caixa de correio descascou. {V} não segura mais o pincel com firmeza. Veio olhar, de bengala, e trouxe a caixa de tintas.
Pintar com {V} ditando|“Agora sobe. Agora solta.” Você soltou. O passarinho saiu gordo, e {V} mandou deixar: “Comeu bem, este.”|hap+6 karma+2
Deixar do jeito que está|{V} passou o dedo no que sobrou da folha e concordou. “Está ficando antigo. Isso eu não sabia pintar.”|hap+4

guardapo;🥼;O avental branco;6-12;E
Primeiro dia de aula. O avental branco saiu de casa engomado, sem uma mancha. São oito e quinze da manhã e já existe uma caneta estourada no seu bolso.
Cruzar os braços até meio-dia|Você passou a manhã com pose de diretor{/a}. Na hora do hino, foi preciso soltar os braços.|hap+2
Desenhar em volta da mancha|Virou uma nuvem. No recreio, quatro crianças pediram nuvem.|hap+5
Contar em casa a verdade|Puseram limão, leite e reza. A mancha ficou azul-clara e, segundo a sua família, patriótica.|hap+3

formatura;🎿;A viagem do último ano;17-18;E
A turma vendeu rifa por dois anos para a viagem de formatura. Agora são quarenta pessoas, um ônibus, vinte horas de estrada e alguém que já enjoou no quarteirão.
Sentar no fundo|No fundo ninguém dormiu, e todo mundo jurou coisas eternas. Metade ainda vale.|hap+6
Sentar na frente, com o motorista|Ele te contou a vida, a ultrapassagem e o divórcio. Você viu o sol nascer de camarote.|hap+5
Cuidar de quem enjoou|Você passou a viagem segurando um saquinho e a testa de um colega. Ganhou um amigo para a vida.|hap+4 karma+3

livraria;📚;Meia-noite entre livros;16-95
Onze e meia da noite, e a livraria da avenida continua cheia. Você entrou para fugir da chuva. Faz duas horas que não chove.
Ler o fim de um, em pé|Você leu o último capítulo e passou a semana imaginando o começo. O seu ficou melhor.|int+1 hap+3
Levar um usado com dedicatória|“Para Elena, que nunca termina.” Você terminou por ela.|int+2 hap+3 $-40
Dar opinião a um desconhecido|Ele levou o livro. Voltou na semana seguinte, à mesma hora, para discordar de você.|hap+5

areia;🥪;Sanduíche de areia;5-90
Praia em janeiro, a família embaixo de uma tenda alugada por hora. O sanduíche de milanesa saiu de casa às seis da manhã. O vento chegou junto com ele.
Comer mesmo assim|Croc. A sua família chama de “tempero do lugar” desde antes de você nascer.|hap+4
Fazer uma muralha de toalhas|A muralha segurou até o vento virar. Aí o sanduíche ficou do lado de dentro, com toda a areia.|hap+3
Dar para a gaivota|Ela comeu, tossiu e te olhou como quem devolve.|hap+3

facturas;🥐;A dúzia de domingo;10-95
Hoje quem escolhe a dúzia de doces do café de domingo é você. São doze pedaços, nove pessoas e um histórico de brigas por causa do de creme.
Levar só de creme|Doze iguais. Pela primeira vez em anos, ninguém brigou. Também ninguém teve assunto.|hap+3
Levar um de cada|Cortaram cada um em nove. A mesa ficou com cento e oito pedacinhos e uma paz de laboratório.|hap+4
Comer o de creme no caminho|Eles contaram: onze. Você tinha açúcar na sobrancelha.|hap+4 karma-1

~18-110~Você marcou às nove. Às dez e meia, a primeira pessoa chegou e pediu desculpa por chegar cedo.
~O almoço de domingo acabou às três. A conversa depois do almoço acabou às oito.
~20-110~No táxi, em sete quarteirões, o motorista resolveu o país, o futebol e o seu casamento.
~Você ganhou o troco em balas. No dia seguinte, tentou pagar com elas. Quase deu.
~{V} varre a calçada todo dia às sete. A sua também, já que está ali. Você varre a {Vd} aos domingos, escondid{o/a}.
~13-110~Você disse “che” sem perceber. O ônibus inteiro continuou igual, mas você não.
~7-12~No recreio, trocaram figurinhas com cláusula, testemunha e prazo de devolução. Você saiu devendo um goleiro.
~A vitrola da lavanderia só toca tango. As suas meias voltaram dramáticas.
~18-110~Você discutiu com um amigo aos gritos, no meio da rua, durante uma hora. Era sobre sorvete. Foram tomar um.
~25-110~O encanador chegou, olhou o cano, pediu um mate e contou que sempre quis ser cantor. O cano esperou.
~O doce de leite acabou numa quarta-feira. Houve uma investigação.
~16-110~No cinema de bairro, bateram palma no fim do filme. Você bateu também, para a tela, que não agradeceu.
~40-110~Você já tem banca de jornal, banco de praça e opinião sobre o ponto da massa. O bairro já te cumprimenta com reclamações.
`);

X.pais('JP', `
cartoes;🎍;Os cartões de janeiro;20-95
Primeiro de janeiro, e chegou um maço de cartões de ano-novo. Onze são de gente para quem você mandou. Um é de {V}, para quem você não mandou.
Escrever um agora, correndo|O seu chegou no dia 3, com cara de quem sempre teve a intenção. {V} mandou outro, agradecendo.|hap+3
Entregar em mãos|{V} recebeu com as duas mãos. Você também ofereceu com as duas. Ninguém sabia quem soltava primeiro.|hap+4
Pôr na lista do ano que vem|Está escrito, sublinhado, com um asterisco. Em dezembro você vai achar o papel e não vai saber de quem é o asterisco.|hap+1

chuva;☂️;Trinta guarda-chuvas iguais;12-90
Na porta da loja há trinta guarda-chuvas transparentes, todos iguais. Um é seu. Continua chovendo.
Procurar o seu com calma|Era o que tinha um risco no cabo. Você também deixou outro risco, para a próxima.|hap+3
Pegar qualquer um|Em casa, você achou um nome escrito na aba, com letra de criança. Voltou na chuva para devolver.|hap+1 karma+2
Ir embora sem|Você chegou ensopad{o/a} e com a consciência seca.|hap+2 karma+1 hea-1

limpeza;🧽;Pano no corredor;6-15;E
Depois da última aula, a turma inteira limpa a escola. Hoje a sua equipe ficou com o corredor, o pano molhado e uma vontade antiga de apostar corrida.
Apostar|Você ganhou, com os joelhos molhados e a testa na parede. O corredor nunca brilhou tanto.|hap+5
Esfregar o cantinho difícil|Você tirou uma mancha que estava ali desde a turma do seu professor. Ele confessou que era dele.|hap+3 karma+2
Escolher o apagador|Você bateu os dois na janela e saiu de lá com vinte anos a mais no cabelo.|hap+4

lona;🌸;A lona azul;20-34;J
O escritório vai almoçar debaixo das cerejeiras. Alguém precisa guardar o lugar desde as seis da manhã, numa lona azul. O mais novo da equipe é você.
Guardar deitad{o/a}|Você dormiu. Acordou às onze, com pétalas na testa e três famílias falando baixo para não te incomodar.|hap+5
Fazer amizade com a lona ao lado|Era o mais novo de outra empresa. Vocês trocaram café, queixas e, sem querer, meio metro de lona.|hap+4
Guardar o melhor lugar do parque|Debaixo da maior árvore, com vista para o rio. O chefe disse “bom trabalho”. Pela primeira vez, você era especialista em grama.|hap+3

ginastica;📻;Seis e meia no parque;7-95
O rádio toca um piano às seis e meia e o parque inteiro levanta os braços ao mesmo tempo. {V} guardou um lugar para você, na segunda fila.
Acompanhar|Você foi para a esquerda quando o parque foi para a direita. Uma senhora de noventa anos te corrigiu sem perder o ritmo.|hap+3 hea+2
Ficar atrás e copiar|Você copiou uma pessoa que também estava copiando. Formou-se uma corrente, e ela saía errada do outro lado.|hap+4 hea+1
Ir só pelo carimbo no cartão|Trinta manhãs, trinta carimbos. O prêmio foi um lápis. Você nunca apontou.|hap+4 hea+2

caixa;🎁;Uma caixa com dezesseis;22-65;J
Você voltou de viagem e, como manda o costume, trouxe uma caixa de doces para o escritório. São dezesseis doces. São dezessete colegas.
Dizer que você já comeu o seu|Continuavam faltando. Alguém também disse que já tinha comido, e a conta fechou na mentira.|hap+4 karma+1
Partir um ao meio, com régua|As duas metades ficaram na mesa até quinta, cada pessoa deixando para a outra.|hap+3
Pôr na mesa e sair de perto|Quando você voltou, havia dois sobrando. Você nunca vai entender esse escritório.|hap+3

tremor;💡;A lâmpada balançou;8-100
No meio do almoço, o chão mexeu. Todo mundo parou o garfo no ar e olhou para a lâmpada. Ela balançou para um lado, para o outro e pensou.
Olhar a lâmpada também|Parou. O restaurante inteiro voltou para a sopa na mesma colherada.|hap+2
Ir para debaixo da mesa|Lá embaixo havia um menino de cinco anos, que te ofereceu metade do bolinho.|hap+4
Conferir a mochila de emergência em casa|Lanterna, água, biscoito vencido há três anos. Você comeu o biscoito e comprou outro.|hap+2 karma+1

xicara;🏺;A xícara e o ouro;25-90
A sua xícara preferida caiu e virou quatro pedaços. {V} conserta cerâmica com laca e pó de ouro. Olhou os cacos e avisou: “Volte em três meses.”
Esperar os três meses|Voltou com três rios de ouro. Ficou mais bonita do que antes, e você segura com o dobro de cuidado.|hap+5
Pedir para aprender|Você passou três meses para colar uma lasca. {V} disse que você já está quase começando.|hap+4 int+2
Guardar os cacos numa caixa|A caixa tem nome, data e um laço. É a melhor caixa da casa.|hap+1

xicara2;🏺;Outra rachadura;38-108;dep=xicara:12
Hoje quem caiu foi {V}, no degrau da entrada. Nada grave: um braço no gesso e três meses parad{Vo}. Você levou chá.
Assinar o gesso em dourado|Você pintou três rios no gesso, com caneta dourada. {V} olhou por muito tempo e disse que o traço melhorou.|hap+6 karma+3
Fazer as compras {Vd} por três meses|No fim, {V} pôs uma sacola na sua mão. Dentro, uma xícara feita com um braço só. Torta. A sua nova preferida.|hap+5 karma+3

kotatsu;🍊;A mesa que prende gente;6-100
A mesa baixa tem um cobertor em volta e um aquecedor embaixo. Você sentou às duas para descascar uma tangerina. São seis e quarenta.
Pedir para alguém buscar água|Todos também estavam embaixo do cobertor. Houve uma votação com os olhos. Ninguém foi.|hap+4
Ir buscar, num ato de coragem|Quando você voltou, o seu lugar tinha sido ocupado por um gato que nem é da casa.|hap+3
Dormir ali mesmo|Você acordou com a marca do tapete no rosto e onze cascas em volta, como um santuário.|hap+4 hea-1

ultimotrem;🚉;O último trem;20-60
O último trem saiu à meia-noite e dezoito. Você chegou à meia-noite e dezenove, em ótima forma.
Esperar o primeiro, das cinco|Às três da manhã, a cidade é sua e de um senhor que lava a calçada. Ele te emprestou o banquinho.|hap+3 hea-1
Pegar um táxi|O taxímetro subia mais rápido que elevador de hotel. Você desceu dois quarteirões antes, por princípio.|$-300 hap+1
Ir a pé|Duas horas e dez. Você descobriu que mora numa cidade muito bonita e muito comprida.|hap+4 hea+1

~A máquina da esquina passou a vender bebida quente. O inverno começou oficialmente às 7h12.
~O trem atrasou um minuto e pediram desculpas duas vezes. Você desculpou.
~18-110~Você atendeu o telefone fazendo reverência. A pessoa do outro lado, você tem certeza, fez também.
~7-12~Você achou uma moeda na rua e entregou no posto policial. O guarda preencheu uma ficha inteira para ela.
~A previsão das cerejeiras errou por dois dias. O jornal tratou com a gravidade que o caso pedia.
~18-110~Você levou um guarda-chuva o dia todo, e não choveu. {V} também. Vocês se cumprimentaram com os guarda-chuvas.
~20-110~Trocaram cartões de visita numa reunião de nove pessoas. Foram trinta e seis reverências. Depois disso já era quase hora do almoço.
~A banheira quente resolveu três problemas seus. O quarto ficou para amanhã.
~O caminhão da batata-doce assada passou cantando, devagar. Você correu de chinelo e voltou com a mão quente.
~13-18~O clube da escola treina até no feriado. Vocês perderam o campeonato e ganharam panturrilhas.
~No verão, o sininho da janela tocou a tarde inteira. {V} disse que ele não refresca, só avisa.
~25-110~Você esperou quarenta minutos na fila de um lugar com oito cadeiras. Comeu em nove. Voltaria agora.
~Mudou a estação e a cidade trocou de roupa no mesmo dia. Você, de casaco, foi {o único atrasado/a única atrasada}.
~60-110~No trem, uma estudante te ofereceu o lugar. Você recusou. Ela insistiu. Desceram as duas pessoas de pé.
`);

X.pais('IT', `
suspenso;☕;Um café a mais;18-100
No balcão, o senhor da frente tomou um café e pagou dois. “Um fica suspenso”, disse para a moça. É para quem entrar depois sem dinheiro. Agora é a sua vez de pagar.
Deixar um também|A moça fez um risco no caderninho. Você saiu mais leve do que um café explicaria.|hap+4 karma+3 $-15
Deixar um croissant suspenso|A moça disse que ninguém tinha pensado nisso em trinta anos. O caderninho ganhou uma coluna.|hap+5 karma+3 $-25
Só tomar o seu|Estava bom. Você olhou o caderninho duas vezes.|hap+1

suspenso2;☕;O risco no caderninho;30-108;dep=suspenso:10
Dia ruim: chuva, carteira esquecida em casa e um sapato que abriu a boca. Você entrou só para se secar. A moça do balcão agora tem óculos. Olhou para você e para o caderninho: “Tem um suspenso.”
Aceitar|Ela riscou um traço antigo. Você podia jurar que era o seu.|hap+7
Aceitar e voltar amanhã para deixar três|Você voltou. O caderninho estava na última folha. Ela te deu a caneta para começar o outro.|hap+6 karma+3 $-45

agosto;🏖️;Fechado para férias;8-95
Quinze de agosto. A cidade inteira foi para o mar e deixou bilhetes nas portas: “Volto dia 30.” Você precisa de uma lâmpada, de um chaveiro e, agora, de um pão.
Andar até achar uma loja aberta|Você achou uma. Vendia guarda-sol. Comprou, por respeito.|hap+3 $-60
Aproveitar o silêncio|Você atravessou a avenida andando devagar, bem no meio. Um gato fazia o mesmo, na outra pista.|hap+5
Ir para o mar também|Você encontrou lá o padeiro, o chaveiro e o moço da lâmpada, em três guarda-sóis vizinhos.|hap+4

passeio;🚶;Para cima e para baixo;12-100
Seis da tarde. A cidade se arruma, desce para a rua principal, anda até o fim e volta. Ninguém está indo a lugar nenhum. Você está de chinelo.
Voltar e pôr um sapato|Na segunda volta, três pessoas repararam no sapato. Na terceira, você já reparava nos dos outros.|hap+4 look+1
Desfilar de chinelo|{V} caminhou do seu lado o trajeto inteiro, para dividir o peso.|hap+4
Sentar num banco e ver passar|Uma hora de desfile. A mesma família passou quatro vezes, com quatro assuntos.|hap+3

molho;🍅;Oitenta garrafas;8-90
Último sábado de agosto: quatro caixotes de tomate, um caldeirão e a família de {V} em linha de montagem. Falta alguém na manivela.
Girar a manivela|Você girou das sete às três. À noite, o braço continuou girando sozinho.|hap+4 hea+1
Pôr a folha de manjericão em cada garrafa|Uma folha por garrafa, disse a mais velha. Na de número 41, você pôs duas. Ela sentiu a diferença em fevereiro.|hap+5
Provar o molho|Você provou para ver o sal, provou de novo, molhou o pão. Foram setenta e nove garrafas.|hap+5

befana;🧦;Meia de janeiro;5-10
Na noite de cinco de janeiro, uma velhinha de vassoura enche as meias: doce para quem se comportou, carvão para quem nem tanto. Você está fazendo as contas do ano.
Pendurar a maior meia da casa|Era do seu avô. Veio um chocolate no fundo, lá onde fica o dedão, e foi preciso um braço inteiro.|hap+5
Deixar um bilhete explicando julho|Veio doce e um carvão pequeno, de açúcar. Pareceu justo.|hap+5 karma+1
Ficar acordad{o/a} para ver|Você dormiu às nove e dez. A vassoura da cozinha, de manhã, estava em outro lugar.|hap+4

condominio;🪜;A cor do corrimão;28-95
Assembleia do prédio. Item único: a cor do corrimão. São nove da noite, há onze tons de verde em cima da mesa e duas famílias que não se falam desde o portão, em 1998.
Votar no verde do meio|Os dois lados te cumprimentaram na escada por um mês. Depois descobriram que você tinha votado igual para os dois.|hap+3
Propor deixar como está|Silêncio. Alguém começou a chorar. Alguém disse “finalmente”. A assembleia continua na quinta.|hap+3 int+1
Levar um bolo|O corrimão ficou para março. O bolo foi aprovado por unanimidade, e está em ata.|hap+5

ruina;🏛️;A pedra no encanamento;25-90
Foram trocar um cano na sua rua e acharam uma pedra com letras romanas. A obra parou. Puseram uma fita, uma lona e uma senhora de pincel. O seu banheiro fica do outro lado da lona.
Levar café para a senhora do pincel|Ela leu a pedra para você. Era uma reclamação sobre a água.|hap+5 int+1
Reclamar da água|Anotaram a sua queixa num formulário. Alguém disse que era a segunda, em ordem de chegada.|hap+3
Tomar banho na casa de {V}|{V} te emprestou toalha, chuveiro e opinião. A água voltou em nove dias. Você ainda vai lá às quintas.|hap+4

ruina2;🏛️;A lona fez doze anos;37-105;dep=ruina:12
A lona continua na sua rua. Já teve casamento em frente, um gato nasceu embaixo, e as crianças usam de gol. Hoje chegou uma carta: a obra recomeça segunda-feira.
Fazer uma festa de despedida|Veio a rua inteira. Na segunda acharam outra pedra. Aplaudiram.|hap+6
Pedir para ler a segunda pedra|A senhora do pincel, agora de cabelo branco, leu para você: “Aqui também demorou.”|hap+6 int+1

maturita;📖;A noite antes da prova;17-18;E
Amanhã é o exame final, com banca, cadeira no meio da sala e uma pergunta que ninguém sabe qual é. A turma inteira está na rua, porque ninguém consegue dormir.
Estudar o que falta|Falta tudo a partir de 1870. Você chegou até 1911 e abraçou o livro.|int+2 hap+1
Cantar com os outros na praça|Um professor abriu a janela para reclamar e ficou. Sabia a segunda voz.|hap+6
Combinar o que dizer se der branco|Deu branco. Você disse o combinado. A banca riu e perguntou outra coisa, que você sabia.|hap+4 int+1

ar;🧣;O golpe de ar;10-95
Você saiu de cabelo molhado e com o pescoço de fora. Três pessoas que você nunca viu pararam na calçada, preocupadas. A palavra “corrente de ar” foi dita duas vezes.
Aceitar o cachecol de uma delas|É de lã, verde, e pinica. Você devolveu na semana seguinte. Ela tinha trazido outro.|hap+4
Dizer que está calor|Eram vinte e quatro graus. No dia seguinte, o seu pescoço não virava para a esquerda. Você não contou a ninguém.|hea-1 hap+2
Secar o cabelo no secador de mãos do café|Levou doze moedas e um público. Terminou com aplauso.|hap+4

~18-110~Você pediu um cappuccino às quatro da tarde. Serviram, com um minuto de silêncio.
~O sinal caiu no meio do cruzamento e dez motoristas se entenderam pelas mãos. Fluiu melhor do que com o sinal.
~A mesma massa tem outro nome a cinquenta quilômetros daqui. Você disse o nome errado e quase precisou voltar para casa.
~7-12~Você jogou bola na praça até a bola cair na fonte. O santo da fonte já tem três.
~20-110~{V} te ensinou scopa e ganhou nove vezes. Na décima, deixou você ganhar, e deixou você perceber.
~O sorveteiro perguntou “dois sabores?” e você levou cinco minutos. A fila participou.
~O sino da igreja, a moto do vizinho e a discussão do segundo andar entraram juntos, afinados. Você abriu a janela.
~Na festa do cogumelo da cidadezinha ao lado, tudo tinha cogumelo. O sorvete também.
~25-110~O correio devolveu uma carta que você mandou em outra primavera. Tinha dado a volta por quatro cidades e voltou mais vivida do que você.
~30-110~O seu guarda-sol na praia é o 42, terceira fila. O 43 cumprimenta desde o ano retrasado.
~13-110~Você gesticulou tanto ao telefone que derrubou o vaso. A pessoa do outro lado disse que entendeu.
~18-110~Greve dos trens anunciada com três semanas de antecedência. Você marcou na agenda, com carinho.
~50-110~Você parou para olhar uma obra, com as mãos para trás. Já havia dois lá. Abriram um lugar.
`);

X.pais('FR', `
bolo;👑;A fava no bolo;6-95
Janeiro, bolo de reis. A pessoa mais nova vai para baixo da mesa e decide quem fica com cada fatia. Quem achar a fava ganha a coroa de papel. Você mordeu uma coisa dura.
Mostrar e reinar|Você usou a coroa até a louça. Ninguém te deu a louça. Foi um reinado curto e justo.|hap+5
Esconder na bochecha|O bolo acabou, e a coroa ficou sem dono. Às onze da noite, você confessou, e ela já estava no cachorro.|hap+4
Passar para o prato do lado|O seu vizinho de mesa achou duas favas no mesmo ano. Ele conta isso até hoje.|hap+4 karma+1

ponta;🥖;A ponta da baguete;5-95
A baguete saiu do forno há um minuto. São quatrocentos metros até em casa. A ponta está olhando para você.
Comer a ponta|A ponta do pão é o salário de quem vai buscar. Em casa, ninguém perguntou: olharam o pão e entenderam.|hap+4
Comer a outra, para equilibrar|Você entregou um cilindro. Foi recebido com frieza.|hap+4
Resistir|Você chegou com ela inteira. A família cortou a ponta e brigou por ela, e você assistiu de fora.|hap+2 karma+1

melao;🍈;Para hoje ou para amanhã?;22-95
Você pediu um melão na feira. O moço perguntou: “É para o almoço ou para o jantar?” Você riu. Ele não.
Dizer “para o jantar”|Ele apalpou nove, cheirou quatro e te entregou um. Às oito da noite, o melão estava perfeito. Às nove, não teria sobrado para contar.|hap+5 $-15
Dizer “para agora”|Ele abriu ali mesmo, com um canivete. Vocês comeram em pé, sem falar.|hap+5 $-15
Dizer “tanto faz”|Ele guardou o melão. Vendeu para você uma couve.|hap+2 $-10

patio;🪑;A mesa no pátio;18-100
Uma sexta-feira por ano, o prédio desce as cadeiras e janta junto no pátio. {V} mora na sua frente há anos e vocês só se conhecem de “boa noite”.
Sentar do lado de {V}|Vocês falaram até a uma da manhã. Na segunda, no elevador, voltaram ao “boa noite”. Mas era outro “boa noite”.|hap+5
Levar a sua especialidade|Elogiaram muito. Alguém pediu a receita. Você tinha comprado na esquina e continua sem coragem de voltar lá.|hap+3 karma-1
Ficar na janela|Mandaram um prato para você pela corda do varal.|hap+4

filosofia;🖋️;Quatro horas e uma pergunta;17-19;E
Prova de filosofia. Quatro horas, papel em branco e uma pergunta: “É preciso ter tempo para ser livre?” O relógio da sala faz muito barulho.
Dizer que sim|Você escreveu nove páginas e não teve tempo de reler. Usou isso como conclusão.|int+2 hap+3
Dizer que não|Você entregou em quarenta minutos e saiu para o sol. Deu nota média. A tarde foi excelente.|hap+5
Discutir a palavra “preciso”|Você nunca chegou à palavra “livre”. O professor escreveu na margem: “Promissor. Cansativo.”|int+2 hap+2

bochas;⚪;A fita métrica;20-90
Domingo, praça, bochas de metal. A sua parou perto da bolinha. A de {V} também. {V} já está de joelhos, com a fita métrica na mão e um olho fechado.
Aceitar a medida|{V} ganhou por quatro milímetros e pagou a rodada. Você nunca perdeu tão bem.|hap+4
Pedir para medir de novo|Mediram com fita, barbante e o sapato do padeiro. Ficou anotado como empate, com protesto dos dois lados.|hap+5
Chutar sem querer a bolinha|O silêncio durou uma semana. Depois te deram uma bocha usada, com as suas iniciais já riscadas.|hap+3 karma-1

bochas2;⚪;Os joelhos de {V};35-105;dep=bochas:12
{V} não se abaixa mais para medir. Ficou de pé, olhou a jogada, tirou a fita métrica do bolso e estendeu para você.
Medir com um olho fechado|Quatro milímetros, a favor {Vd}. Talvez fossem cinco para o outro lado. Você disse quatro.|hap+6 karma+2
Medir direito|Você ganhou. {V} assentiu, muito séri{Vo}: “Agora ela é sua.” A fita tem a marca de cem mil joelhos.|hap+6

musica;🎻;Todo mundo toca;10-90
Noite de 21 de junho: a cidade inteira toca na rua. Há um coral na farmácia, rock no correio e um menino com uma flauta e uma música só.
Tocar qualquer coisa|Você tocou panela. Às onze, tinha um baixista. À meia-noite, vocês tinham nome.|hap+6
Ficar com o menino da flauta|Ele tocou a mesma música vinte e seis vezes. Na última, a rua sabia a letra, que não existia.|hap+5 karma+1
Fechar a janela|O vizinho de cima estava aprendendo acordeão desde maio e tinha esperado por esta noite.|hap+1

aperitivo;🫒;Só um copinho;25-90;A
{Q} te chamou para “só um copinho antes do jantar”. Isso foi às sete. São onze e vinte, comeram azeitonas, e ninguém falou em jantar.
Perguntar do jantar|“Mas isto é o jantar.” Você olhou para a tigela de azeitonas com outros olhos.|hap+3 N+3
Comer todas as azeitonas|Vinte e oito caroços no guardanapo. {N} contou, e isso virou medida: “uma noite de vinte e oito”.|hap+5 N+5
Cozinhar um macarrão ali mesmo|Você foi {aclamado/aclamada}. Desde então, te chamam para o copinho com um pacote de macarrão no armário.|hap+5 N+6

postal;📮;Um postal de 1936;28-100
No mercado de velharias, um postal com selo, escrito e nunca enviado: “Chego terça. Faça sopa.” O endereço fica a três ruas da sua casa.
Pôr no correio|Uma semana depois, apareceu um aviso no mural do bairro: “Quem chega terça?” A rua fez sopa, por garantia.|hap+6 $-10
Levar até o endereço|Hoje é uma ótica. A moça leu, pôs na vitrine entre dois óculos, e as pessoas param para ler de perto.|hap+5 $-10
Guardar|Fica na sua cozinha. Às terças, você faz sopa.|hap+5 $-10

~18-110~Você disse “bonjour” oito vezes entre a porta e o balcão. Funcionou melhor que documento.
~O garçom demorou vinte minutos e trouxe a coisa certa. Você tinha pedido outra.
~7-12~Quarta-feira sem aula à tarde. Você construiu uma cabana e uma república com três leis.
~{V} reclamou do tempo, do correio e do pão. Estava de ótimo humor.
~A chuva fechou o mercado, menos o moço do queijo. O queijo já tinha passado por coisa pior.
~20-110~Você recusou a sobremesa e pediram outra colher assim mesmo.
~Em agosto, a sua padaria fechou por três semanas e deixou o nome da concorrente na porta. Você foi, sentindo-se infiel.
~25-110~O encanador olhou o cano, soprou pela boca e disse que era complicado. Você já sabia pelo sopro.
~13-110~Você se perdeu no metrô e saiu numa praça linda. Nunca mais achou a saída que dá nela.
~18-110~A reunião terminou com um “por que não?”. Você levou dois meses para descobrir que era um “não”.
~O baile dos bombeiros foi até as quatro. A sirene tocou no meio da valsa, e eles saíram dançando.
~40-110~Você passou uma hora num café com uma xícara vazia. Ninguém te apressou. Você se sentiu quase parte da mobília.
~Um gato mora na livraria da sua rua e dorme na seção de viagens.
~60-110~No jardim público há cadeiras verdes para mudar de lugar. A sua já tem a marca dos quatro pés no cascalho.
`);

X.pais('DE', `
cone;🎒;Um cone maior que você;6-7
Primeiro dia de aula. Mandam as regras chegar com um cone de papelão cheio de doces, quase do seu tamanho. Na foto, só aparecem o cone e os seus sapatos.
Abrir na escada da escola|Tinha doce, lápis e, no fundo, um par de meias. Você perdoou as meias.|hap+5
Esperar chegar em casa|Você abraçou o cone por seis quarteirões. Uma senhora no ônibus deu lugar para vocês dois.|hap+5
Trocar um doce com quem estiver chorando|Parou de chorar. Pediu outro. Vocês sentaram juntos até o Natal.|hap+4 karma+3

escada;🧹;A plaquinha na porta;22-95
A plaquinha apareceu pendurada na sua maçaneta: esta semana, a escada do prédio é sua. {V} abriu a porta, olhou o seu balde e fechou de novo, sem opinião por enquanto.
Limpar até brilhar|{V} passou o dedo no corrimão e deu um aceno de meio centímetro. Você ligou para contar a alguém.|hap+5
Limpar só do seu andar para baixo|A plaquinha voltou na sua porta na semana seguinte. E na outra.|hap+1 karma-1
Perguntar a {V} como se faz|Foi uma aula de quarenta minutos, com dois panos. Há um pano só para o segundo pano.|hap+3 int+1

garrafas;♻️;A máquina de garrafas;8-95
Você levou quarenta e uma garrafas vazias para a máquina que devolve o depósito. Atrás de você há sete pessoas. A número doze não passa.
Girar a garrafa doze até passar|Passou na nona tentativa. A fila soltou o ar junto.|hap+4 $30
Deixar a doze em cima da máquina|Alguém vai levar. É assim que funciona, e funciona. Quando você olhou para trás, já não estava lá.|hap+3 karma+2 $29
Apertar “doar”|O valor foi para um abrigo de animais. Um papelzinho te agradeceu. Você guardou o papelzinho.|hap+3 karma+3

horta;🏡;Um metro e vinte e cinco;28-90
Depois de seis anos na lista de espera, saiu o seu lote na colônia de hortas: um jardim, uma casinha e um regulamento de trinta páginas. A cerca viva pode ter um metro e vinte e cinco. A sua tem um metro e trinta.
Podar com nível e barbante|Ficou em um metro e vinte e quatro. O presidente da colônia disse que já é um exagero, mas anotou o seu nome com carinho.|hap+4 hea+1 $-250
Plantar um anão de jardim na frente|Ninguém mais olhou para a cerca. No verão, ele tinha companhia: três vizinhos puseram os deles.|hap+5 $-280
Ler o regulamento inteiro|Na página vinte e dois existe o direito a uma soneca. Você exerce todo sábado.|hap+5 int+1 $-250

horta2;🥔;A batata do vizinho;40-108;dep=horta:12
A horta ao lado ficou vazia neste verão. O dono, que mediu a sua cerca durante doze anos, não sobe mais a ladeira. Na sua casinha, alguém deixou a trena dele e um saco de batatas para plantar.
Plantar na terra dele|Deram muitas. Você levou uma sacola até a casa dele. Ele mediu a maior com os dedos e disse: “Dentro do regulamento.”|hap+6 karma+3
Cuidar das duas cercas|Um metro e vinte e cinco, as duas. Um menino do lote novo já te chama de “a pessoa da trena”.|hap+5 karma+2

parabens;🎂;Parabéns antes da hora;20-65;J
Amanhã é o seu aniversário. Um colega começou a dizer “parabéns” e o escritório inteiro gritou “NÃO!”. Dar parabéns antes traz azar. E quem faz anos é quem leva o bolo.
Fazer o bolo|Você acordou às cinco. Às dez, só sobraram a vela e um colega de regime olhando para a forma.|hap+4
Comprar o bolo e sujar a cozinha|Você contou que fez. Alguém pediu a receita. Você ditou, com voz firme, a receita do pudim.|hap+4 karma-1 $-60
Avisar que nasceu à noite|Os parabéns só puderam começar às 21h40. Mandaram todos ao mesmo tempo, às 21h40.|hap+5

lanterna;🏮;Onze de novembro;4-9
Escureceu cedo, e a rua se encheu de crianças com lanternas de papel feitas em casa. A sua é para ser uma raposa. Todos estão chamando de batata.
Defender a raposa|No fim da rua, já eram três raposas e duas batatas, por escolha própria.|hap+4
Assumir a batata|“A Batata” abriu o desfile. Cantaram para ela.|hap+6
Ajudar quem ficou no escuro|A lanterna do menino do lado apagou. Vocês andaram com a sua no meio. Dava para os dois.|hap+4 karma+3

loucas;🍽️;A véspera do casamento;20-80;A
{QQ} vai a um casamento e te levou junto. Na véspera, manda a tradição quebrar louça na porta dos noivos. Você está com um prato na mão e a educação que recebeu em casa.
Quebrar|Que alívio. Você quebrou outro. {N} teve de esconder a travessa.|hap+5 N+4
Quebrar o que já estava lascado|Os noivos varreram juntos até a meia-noite, que é a parte séria da brincadeira. Quase discutiram pela pá.|hap+4 N+3
Guardar o seu prato no casaco|Ele está no seu armário, na prateleira de cima, ao lado das toalhas boas.|hap+3 karma+1

cera;🕯️;O futuro na bacia;8-95
Última noite do ano. Derrete-se cera numa colher, joga-se na água, e a forma diz o que vem. A sua saiu parecida com um pé.
Interpretar: viagem|Todo mundo concordou. Em março, você torceu o pé. A cera estava sendo literal.|hap+3 hea-1
Interpretar: sorte|{V} girou a cera contra a luz e disse que, de lado, era uma galinha. Votaram. Venceu a galinha.|hap+4
Jogar outra|Saiu outro pé. Agora você tem o par.|hap+5

aspargo;🌱;Seis semanas de aspargo;18-90
Começou a época do aspargo branco. Durante seis semanas, ele estará na barraca, no cardápio, no jornal e no assunto. Hoje serviram para você o sétimo.
Comer com respeito|Você já distingue os de terça. Não sabe a quem contar uma coisa dessas.|hap+3 hea+1
Pedir outra coisa|O garçom perguntou se você estava bem. O dono também veio perguntar.|hap+2
Aprender a descascar com {V}|“Da cabeça para o pé, sem pressa.” {V} elogiou uma casca sua. Uma.|hap+4

~18-110~Você chegou cinco minutos antes e esperou na esquina, para chegar na hora. Havia outra pessoa na esquina, pelo mesmo motivo.
~Zero grau, e abriram a janela da sala para trocar o ar. O ar foi trocado. Você também.
~20-110~A conta do restaurante foi dividida em seis, até o centavo. Sobrou um centavo. Ficou na mesa, sem dono.
~O trem atrasou quarenta minutos e os desconhecidos da plataforma começaram a conversar. Quase foi uma pena quando ele chegou.
~7-13~Você tirou o distintivo de natação. Costuraram no maiô, e você foi dormir com ele.
~{V} recebeu um pacote seu e guardou por nove dias, sem mexer. O bilhete dizia a hora exata da entrega.
~Jantar frio: pão, queijo, picles e uma tábua para cada um. Você já tem uma tábua com o seu nome.
~18-110~A caneca do mercado de Natal tem depósito. Você devolveu três e ficou com a feia.
~20-110~Disseram que a sua ideia “não era ruim”. Você saiu da reunião flutuando.
~Primeiro dia de sol de março: a cidade inteira sentou na calçada de casaco, com o rosto para cima, em silêncio.
~25-110~Você tem seguro da casa, do dente e da responsabilidade por derrubar o vaso dos outros. Derrubou um vaso. Foi um dia lindo.
~13-110~A palavra tinha vinte e nove letras. Queria dizer o que você estava sentindo.
~Hoje era dia do lixo amarelo. Você pôs o azul. A rua não disse nada, com muita clareza.
~60-110~Você pendurou a sua almofada na janela e apoiou os cotovelos. A rua agora tem supervisão.
`);

X.pais('ES', `
uvas;🍇;Doze uvas em doze segundos;8-100
Meia-noite do dia 31: doze badaladas, doze uvas, uma para cada. Na quarta badalada, você ainda está na segunda uva.
Acelerar|Você terminou com oito uvas na bochecha e desejou feliz ano-novo só com os olhos. Responderam igual.|hap+5
Comer com calma e dignidade|O seu ano começou às 0h04. Pela lógica, você tem quatro minutos de sorte guardados.|hap+4
Descascar antes, uma por uma|Você passou a noite de 31 na cozinha com uma faquinha. Foi {campeão/campeã} da mesa e descascou para todo mundo no ano seguinte.|hap+4

croquete;🍘;O croquete da vergonha;18-95
Sobrou um croquete no prato. São seis pessoas na mesa, e ninguém olha para ele. Todos sabem exatamente onde ele está.
Pegar|A mesa te vaiou com alívio. Alguém tinha que ser.|hap+4
Oferecer a cada um|Foram cinco “não, por favor, come você”. Na volta seguinte, o croquete tinha sumido. Seis inocentes.|hap+4 karma+1
Cortar em seis|Cada pessoa ganhou uma migalha e um motivo para pedir outra porção.|hap+5

conta;🧾;A guerra da conta;22-90;A
Você e {Q} querem pagar a mesma conta. {N} já está de pé, com o cartão no alto. O dono do bar assiste, enxugando um copo que já estava seco.
Fingir ir ao banheiro e pagar|{N} já tinha feito isso às nove e meia.|hap+4 N+4
Segurar o braço {dQ}|Vocês dois pagaram. O dono devolveu metade em azeitonas.|hap+5 N+5 $-90
Deixar, desta vez|“Você paga a próxima.” É o contrato mais sério que você já assinou.|hap+4 N+3

tortilha;🥚;Com ou sem cebola;14-100
A família de {V} está dividida há três gerações: tortilha com cebola ou sem. Hoje há uma de cada na mesa, e o seu garfo está no ar. Pararam de mastigar.
Com cebola|Metade da mesa te abraçou. A outra metade te serviu salada.|hap+4
Sem cebola|“Eu sabia”, disse uma avó, e te passou a fatia do meio. Do outro lado, alguém recolheu o seu guardanapo.|hap+4
Uma fatia de cada, uma em cima da outra|Silêncio. A avó mais velha provou. “Quarenta anos”, disse. “Quarenta anos brigando à toa.” Continuam brigando.|hap+6

reis;🐫;Água para os camelos;4-10
Cinco de janeiro. Os sapatos estão na janela, com leite para os Reis e água para os camelos. Você calculou: são três camelos, e puseram um copo só.
Encher a banheira|De manhã, a banheira estava pela metade. A sua família jura que não mexeu.|hap+6
Deixar o sapato maior da casa|Coube uma bola dentro. O dono do sapato foi trabalhar de chinelo.|hap+5
Escrever que você não foi tão bem assim|Veio o presente e um carvão de açúcar, com um bilhete: “A gente também não.”|hap+5 karma+2

fogueira;🔥;A noite mais curta;14-85
Noite de São João na praia: fogueiras até onde a vista alcança. À meia-noite, pulam-se sete ondas e queima-se num papel aquilo que já deu.
Escrever e queimar|Você dobrou o papel em quatro. Queimou rápido, para uma coisa que tinha demorado tanto.|hap+6
Pular as sete ondas|Na quinta, você perdeu o chinelo. Na sétima, ele voltou, com outro.|hap+5
Queimar um papel em branco|Alguém ao lado viu e fez que sim com a cabeça. Vocês não se conhecem.|hap+4

decimo;🎟️;O número do bar;20-95
Dezembro. O bar inteiro comprou o mesmo número da loteria de Natal. Você nunca joga. O dono apoiou os cotovelos no balcão: “E se sair, e só você não tiver?”
Comprar|Você não jogou para ganhar. Jogou para não ver {V} chegar de carro novo.|hap+3 $-60
Não comprar|Você passou o sorteio inteiro com o rádio ligado, torcendo contra os seus amigos. Não saiu. Você nunca contou.|hap+2 karma-1
Rachar um com {V}|Saiu o reembolso: vocês ganharam exatamente o que gastaram. {V} emoldurou.|hap+5

sesta;🐈;Quinze minutos;20-100
Três da tarde, quarenta graus, persiana baixa. Você deitou para fechar os olhos “quinze minutos”.
Pôr o despertador|Tocou aos quinze. Você levantou como quem nasceu de novo, e nasceu calad{o/a}.|hap+3 hea+1
Confiar em si|Você acordou às sete, sem saber o dia, o ano, nem de quem era a mão. Era a sua, dormente.|hap+4
Dormir só com um olho|Um gato entrou pela varanda, dormiu nos seus pés e foi embora às cinco em ponto.|hap+4

pedra;🥾;A pedra do caminho;25-80
Você vai andar uma semana por uma trilha de peregrinos. Manda o costume levar uma pedra de casa e deixar no alto de um morro, com o que ela pesa. A sua está no bolso.
Deixar no alto|Era pequena. Você desceu balançando os braços, que não sabiam o que fazer sem ela.|hap+6 hea+2
Trocar com a pedra de um desconhecido|Ele levou a sua. Você levou a dele. As duas ficaram mais leves, o que a física não explica.|hap+6 hea+2
Voltar com ela|Não era a hora. A pedra voltou para a gaveta das pilhas.|hap+3 hea+2

pedra2;🥾;O morro de pedras;42-95;dep=pedra:15
Você voltou ao alto do morro, com outras pernas. O monte de pedras cresceu tanto que a sua, onde quer que esteja, segura umas mil.
Pôr mais uma|Você nem precisou pensar no que era. Pôs, sentou ao lado e dividiu o sanduíche com uma moça que chorava.|hap+6 karma+2 hea+1
Só sentar|Um grupo de jovens te perguntou quanto faltava. “Para onde?”, você disse, e eles ficaram um tempo pensando.|hap+6 hea+1

~18-110~“A última”, disseram às onze. Disseram de novo à meia-noite, à uma e às duas e quinze.
~Combinaram às nove. Às nove e quarenta, você foi {o primeiro/a primeira} a chegar, e pediram desculpa pela pressa.
~25-110~{V} grita da janela e a pessoa responde da rua. Você ficou sabendo de um batizado, de uma hérnia e do preço do tomate.
~A persiana emperrou no meio. Você viveu dois dias num fim de tarde.
~7-13~Os avós te levaram para o povoado no verão. Você teve bicicleta, joelho ralado e quarenta primos, dos quais seis eram primos.
~O leque abriu com um estalo, e uma senhora encerrou o assunto sem dizer uma palavra.
~O carteiro, a farmacêutica e o rapaz do gás te chamaram de “{rei/rainha}” na mesma manhã. Você passou a tarde de coluna reta.
~18-110~Na feira, perguntam “quem é {o último/a última}?” e a fila se organiza sozinha, sem ninguém em pé no lugar certo.
~Queimaram na praça uma escultura enorme que levou um ano para ficar pronta. Uma figurinha foi salva por votação. Era a que tinha a sua cara.
~20-110~O café da manhã foi às oito, o segundo café da manhã às onze, e às duas perguntaram se você já tinha comido alguma coisa.
~40-110~Você tem uma cadeira de praia que desce para a calçada às nove da noite. Já conhece a rua inteira pelo joelho.
~Bateram palmas no ritmo, na mesa ao lado. Você entrou fora do tempo e disseram que era um estilo.
~14-110~O garçom gritou o seu pedido para a cozinha com tanta paixão que você teve vontade de pedir de novo.
`);

X.pais('MX', `
boneco;👶;O boneco na fatia;8-95
Seis de janeiro, rosca de Reis. Quem acha o bonequinho na fatia paga os tamales em dois de fevereiro. A sua faca encostou em alguma coisa de plástico.
Mostrar|Aplausos. Em fevereiro você fez conta de tamales para vinte e dois. Vieram trinta e quatro.|hap+5 $-250
Engolir a prova|O bonequinho reapareceu na quinta-feira. Você pagou os tamales por honestidade tardia.|hap+3 hea-1 $-200
Empurrar para a fatia de {V}|{V} viu. Em fevereiro pagou os tamales e te serviu o seu com um bonequinho dentro.|hap+5 karma-1

padrinho;🥤;{Padrinho/Madrinha} do refrigerante;20-90;A
{QQ} vai casar uma sobrinha, e a festa tem padrinho para tudo: do bolo, das cadeiras, do laço, da banda. Faltava uma vaga. Você foi {nomeado padrinho/nomeada madrinha} do refrigerante.
Aceitar com solenidade|O seu nome saiu no convite, entre o bolo e as cadeiras. Você guardou onze cópias.|hap+6 N+6 $-600
Pedir uma vaga menor|Te passaram para “gelo”. Fez trinta e oito graus. Você foi a pessoa mais importante da festa.|hap+6 N+5 $-150
Dividir com {V}|{V} ficou com o de limão. Até hoje vocês se tratam por compadres de limão e de cola.|hap+6 N+4 $-300

tamales;📢;A gravação das nove;7-95
Nove da noite. Lá longe, um alto-falante com uma voz anasalada anuncia tamales quentinhos. O triciclo está vindo. Você tem uns noventa segundos, e está de pijama.
Correr de pijama|Metade da rua também estava. Ninguém comentou o pijama de ninguém.|hap+5 $-20
Gritar da janela|Ele ouviu, freou e esperou. Você desceu três andares com a dignidade em cada degrau.|hap+4 $-20
Deixar passar|A voz foi sumindo. Você ficou na janela até o fim da rua. Existem despedidas menores, mas não muitas.|hap+1

simulado;🚨;Todo mundo na calçada;8-95
Dezenove de setembro, onze da manhã. Toca o alarme do simulado de terremoto, e o prédio inteiro desce em ordem. Na calçada, {V} está de toalha, com um papagaio no ombro.
Procurar o ponto de encontro|O ponto de encontro era embaixo do seu pé. Você passou no simulado.|hap+3 karma+1
Emprestar o casaco|{V} agradeceu. O papagaio também, com uma palavra que não se ensina a papagaio.|hap+5 karma+2
Conferir quem falta|Faltava a senhora do quinto. Você subiu até a metade e encontrou ela descendo, com um bolo: “Já que vamos estar todos aí.”|hap+5 karma+3

serenata;🎺;A janela errada;20-70
Três da manhã, cinco músicos de chapéu cantam embaixo da sua janela. É lindo. Não é para você: a janela certa é a do lado.
Abrir e ouvir até o fim|A janela do lado não abriu. A sua aplaudiu. O contratante te olhou de baixo, triste, e pagou mais uma.|hap+6
Apontar para a janela certa|Eles se mudaram três metros, sem parar de tocar. O violão entrou no canteiro.|hap+5 karma+2
Pedir uma para {V}, que mora embaixo|{V} abriu de camisola, chorou e pediu bis. Você tem crédito naquele andar para sempre.|hap+6 karma+2 $-120

luta;🤼;Máscaras na terceira fila;8-85
Luta livre, terceira fila. Os bonzinhos de um lado, os malvados do outro e uma senhora de oitenta anos gritando coisas que o juiz finge não ouvir.
Torcer para os malvados|A senhora te passou metade do sanduíche. Você escolheu o lado certo da arquibancada.|hap+6
Torcer para os bonzinhos|Um deles caiu no seu colo, pediu desculpas e voltou para a justiça.|hap+6
Comprar uma máscara|Você foi embora de máscara no ônibus. Uma criança pediu autógrafo, e você deu.|hap+5 $-40

bicho;🎨;Que bicho é você?;18-90
{V} talha bichos de madeira e pinta com mil pontinhos: raposa com asa, lagarto com chifre. Olhou para você com um olho fechado e perguntou: “E o seu, tem o quê?”
Orelhas grandes|Saiu um coelho com escamas, ouvindo. Está na sua janela e escuta tudo.|hap+5 $-90
Asas pequenas|Saiu um tatu de asas curtas. “Voa pouco”, disse {V}. “Mas voa.”|hap+5 $-90
Deixar {V} escolher|Saiu um burro com cauda de pavão. Você levou uma semana para agradecer e agora não vive sem ele.|hap+6 $-90

bicho2;🎨;Faltava um pontinho;32-108;dep=bicho:12
{V} veio à sua casa, pegou o seu bicho de madeira e virou contra a luz. “Eu deixei um pontinho sem pintar. Sempre deixo. É para ter o que fazer quando a pessoa mudar.” Trouxe o pincel.
Escolher a cor|Você escolheu um amarelo que não usaria doze anos atrás. {V} soprou a tinta e guardou o pincel sem lavar.|hap+7
Pintar você|A sua mão tremeu, e o pontinho virou uma vírgula. “Melhor”, disse {V}. “Então continua.”|hap+7

valsa;👗;O ensaio da valsa;14-16;E
Uma colega vai fazer quinze anos, e você foi {convocado/convocada} para a valsa: seis semanas de ensaio, sete pares e um coreógrafo que chora quando a fila entorta.
Decorar os passos|Na festa, você acertou tudo e pisou em um só vestido. Era o do coreógrafo.|hap+5
Ficar na última fila|A última fila virou a primeira na hora da volta. O coreógrafo planejou isso desde o começo.|hap+5
Ensaiar em casa com uma vassoura|Você dançou melhor com a vassoura. Ela não contava em voz alta.|hap+4

ahorita;⏳;“Ahorita”;20-90
O moço do conserto disse que volta “ahorita”, que é o diminutivo de agora. Pode ser em cinco minutos, à tarde ou numa outra fase da sua vida.
Esperar em casa|Ele chegou às seis, com pão doce e a peça certa. Você nem lembrava do que estava quebrado.|hap+4 $-80
Consertar por conta própria|Funcionou. Aí ele chegou, olhou, elogiou e desfez, porque tinha trazido a peça.|hap+3 int+1 $-80
Sair e deixar a chave com {V}|Quando você voltou, os dois almoçavam. O conserto ficou para “ahorita”.|hap+4

~O sino do caminhão do lixo tocou, e a rua inteira apareceu correndo com sacos. É o maior evento esportivo da semana.
~{V} te viu com tosse e apareceu com um chá, uma pomada e a certeza de que foi o sereno.
~18-110~Na feira, a senhora pesou as mangas e pôs mais uma “de brinde”. Você voltaria só pela mais uma.
~Um organista de rua tocou a mesma valsa a tarde toda, um pouco desafinada. Quando parou, a esquina ficou torta.
~7-12~Você acertou a pinhata na primeira. Os adultos aplaudiram, e as crianças ficaram revoltadas com a sua eficiência.
~Você disse “só um pouquinho de pimenta”. Trouxeram três potinhos e uma definição ampla de pouquinho.
~20-110~“Está em casa”, disseram, passando o endereço deles. Você demorou para entender que a casa era a deles, e que era sua também.
~Choveu às cinco em ponto, por quarenta minutos, como ontem e anteontem. Você já marca compromissos com ela.
~13-110~Espirrou uma vez: “saúde”. Duas: “dinheiro”. Na terceira, desejaram amor, e você ficou esperando a quarta.
~18-110~No micro-ônibus, a sua passagem foi de mão em mão até o motorista, e o troco voltou certo por onze mãos.
~Bandeirinhas de papel recortado atravessam a sua rua desde a festa do santo. O vento já levou três letras do nome dele.
~25-110~Convidaram para comer às duas. Às quatro serviram a sopa, e foi aí que você cometeu o erro de achar que era o almoço.
~60-110~No parque, você dançou danzón numa quadra de ladrilho, com sapato engraxado e {um desconhecido/uma desconhecida} muito pontual.
`);

X.pais('GB', `
chaleira;🫖;Pôr a água para ferver;12-100
{V} bateu na sua porta com o rosto de quem recebeu uma notícia. Você não sabe o que dizer. As suas mãos já estão enchendo a chaleira.
Fazer o chá e esperar|Na segunda xícara, saiu a notícia. Na terceira, ela já estava do tamanho de uma mesa.|hap+4 karma+3
Perguntar logo o que foi|“Nada, nada”, disse {V}. E, quando a água ferveu, contou tudo para a chaleira.|hap+3 karma+2
Pôr biscoitos|{V} mergulhou um, e ele caiu dentro. Vocês olharam para o fundo da xícara, em luto. Depois riram.|hap+5 karma+2

casaco;🧥;O seu próprio casaco;20-90
No brechó beneficente da esquina, você achou um casaco perfeito: a cor, o corte, o bolso. No bolso havia um bilhete com a sua letra. Você mesm{o/a} doou esse casaco em março.
Comprar de volta|Caiu ainda melhor. Dizem que uma temporada fora faz bem a qualquer um.|hap+5 karma+1 $-40
Deixar para outra pessoa|Você viu o casaco três semanas depois, no ônibus. Ele estava rindo.|hap+5 karma+2
Trocar o bilhete do bolso|Você deixou outro: “O botão de baixo é teimoso. Tenha paciência.”|hap+5 karma+2

quiz;🍺;Nome da equipe;20-85;A
Noite de perguntas no pub. {QQ} te guardou uma cadeira. O apresentador precisa de um nome para a equipe em dez segundos, e todos olharam para você.
“Os Provisórios”|Vocês ficaram em sexto. O nome já dura quatro anos.|hap+5 N+5
“Segundo Lugar”|Vocês ficaram em terceiro. O apresentador precisou de cinco minutos para explicar o resultado.|hap+6 N+5
“Pergunta para {N}”|{N} errou a primeira, sobre a própria rua. O pub não esqueceu.|hap+5 N+3

coroa;👑;A coroa de papel;5-100
Almoço de Natal. Cada um puxa um lado do canudo, ele estoura, e de dentro saem uma coroa de papel e uma piada muito ruim. A coroa ficou grande e a piada é sua.
Ler com emoção|“O que o tapete disse ao chão?” A mesa inteira respondeu junto. É a mesma desde 1987.|hap+5
Mudar o final|A mesa parou. Uma tia pegou uma caneta e anotou.|hap+5
Usar a coroa até a noite|Às nove, você abriu a porta para {V} ainda de coroa. {V} também estava.|hap+6

mar;🌧️;Um dia na praia;8-90
Feriado de segunda. Foram três horas de engarrafamento até o mar. Agora chove de lado, e a família inteira come sanduíche dentro do carro, olhando a água pelo para-brisa.
Limpar o vidro de vez em quando|“Agora dá para ver um pedaço”, disse alguém. Todos se inclinaram. Dava.|hap+5
Descer e molhar os pés|Você voltou azul. Te enrolaram numa manta xadrez e disseram que você era {doido/doida}, com inveja.|hap+5 hea-1
Procurar sorvete|Havia fila. Dezoito pessoas de capa, muito sérias, com casquinhas.|hap+5 $-15

castanha;🌰;A castanha no barbante;7-12;E
Outono, recreio. Cada um traz uma castanha num barbante e bate na do outro até uma quebrar. Dizem que a sua foi assada no forno, o que é proibido. Foi.
Negar|A sua venceu onze. Depois cheirou a torta, e o recreio entendeu.|hap+4 karma-1
Confessar|Foi revogado o seu título. A receita circulou por três turmas.|hap+4 karma+2
Desafiar o campeão com uma crua|Durou dois golpes. O campeão te deu metade da casca, como fazem os cavalheiros.|hap+5 karma+1

geleia;🍓;Terceiro lugar em geleia;25-95
Festa do vilarejo, tenda da geleia. A sua ficou em terceiro. Eram três. A juíza escreveu na ficha: “Corajosa.”
Agradecer e perguntar o que faltou|“Menos coragem”, disse a juíza. Você anotou.|hap+4 int+1
Provar a vencedora|Era a de {V}. Era muito melhor. Você pediu mais pão, e {V} não disse nada por dois dias.|hap+4
Inscrever-se para o ano que vem|Você passou o inverno entre panelas. A sua cozinha não solta mais o seu sapato.|hap+4 hea+1

geleia2;🍓;A cadeira da juíza;38-105;dep=geleia:12
A juíza da geleia se aposentou e indicou você. Na tenda há um pote com etiqueta torta, de um menino de nove anos, com um gosto que você não consegue situar entre fruta e detergente.
Escrever “Corajosa”|Ele leu, dobrou a ficha e guardou no bolso da camisa. No ano seguinte, voltou com outra. Pior. Mais corajosa.|hap+7 karma+2
Dar o terceiro lugar|Havia nove inscritos. Ninguém contestou. A mãe dele te mandou um pote, e você já deu para {V}.|hap+6 karma+2

boneco;🔥;Cinco de novembro;7-90
Noite de fogueira no parque: fogos, maçã com caramelo e um boneco de jornal que as crianças fizeram para queimar. Ele está usando um chapéu muito parecido com o seu. É o seu.
Salvar o chapéu|Você entrou no cercado diante de duzentas pessoas. Aplaudiram. O boneco ficou com frio.|hap+5
Deixar ir|Foi um fim digno para um chapéu que nunca te caiu bem.|hap+4
Comer a maçã e fingir que não é|A maçã grudou no aparelho, no casaco e em {V}.|hap+4

interessante;📎;“Interessante”;22-65;J
O seu chefe leu a sua proposta e disse que era “bastante interessante” e que você “talvez quisesse dar mais uma olhada”. Você está tentando descobrir se foi {promovido/promovida} ou {demitido/demitida}.
Perguntar a um colega antigo|Ele empalideceu. “Ele chegou a dizer bastante?”|hap+2 int+1
Dar mais uma olhada|Você refez tudo. O chefe disse “nada mau”. Houve champanhe na copa.|hap+5 int+1
Responder “que interessante”|Ele te olhou por muito tempo. Desde então, senta do seu lado.|hap+4

~O trem foi cancelado por causa de folhas nos trilhos. A plataforma aceitou o motivo. As folhas eram bonitas.
~18-110~Alguém pisou no seu pé, e você pediu desculpa. A pessoa também. Vocês ficaram presos nisso por quatro estações.
~Falaram do tempo por vinte minutos. Mudou duas vezes durante a conversa, o que ajudou.
~{V} perguntou “tudo bem?” e seguiu andando. Você ainda preparava a resposta.
~20-110~Você disse “preciso ir” às nove e saiu às dez e vinte, depois de sete despedidas e um bolo embrulhado.
~7-12~Você levou uma lesma para a aula de ciências. Ela tirou uma nota melhor que a sua.
~Duas torneiras: uma ferve, a outra congela. Você lava as mãos num lugar imaginário entre as duas.
~Fez sol às três. Às três e dez, o parque tinha mil pessoas e um cheiro de protetor vencido.
~30-110~O leite vai antes ou depois do chá? Você disse. Foi um erro ter dito.
~18-110~No jogo de críquete, ninguém soube te explicar o placar. Serviram sanduíches sem casca, e isso ficou claro.
~Um ouriço mora embaixo do seu galpão. O bairro sabe o nome, o horário e as opiniões dele.
~25-110~Você elogiou o jardim de {V}. “Ah, está horrível”, disse {Ve}, que podava desde fevereiro à espera disso.
~100-110~Chegou a carta com o selo real, pelos seus cem anos. Você conferiu a ortografia e pôs na porta da geladeira.
~14-110~O segundo andar do ônibus, primeiro banco da frente. Você já passou da idade. Correu mesmo assim.
`);

X.pais('CA', `
carro;🚗;O carro debaixo da neve;18-85
Nevou a noite toda. Você passou quarenta minutos desenterrando o carro com uma pá. Apareceu uma porta azul. O seu carro é cinza.
Terminar, já que começou|O dono saiu de casa, viu o carro limpo e olhou para o céu. Você estava agachad{o/a} atrás do seu.|hap+4 karma+4
Cobrir de novo|Você tentou. A neve que sai nunca cabe de volta.|hap+3 karma-1
Bater na porta e contar|Era {V}, de roupão. Foi buscar outra pá. O seu apareceu em dez minutos, dois carros depois.|hap+5 karma+2

lixeira;🦝;À prova de guaxinim;22-95
A cidade distribuiu uma lixeira nova, com trava, à prova de guaxinim. São duas da manhã. Pela janela, você assiste a um guaxinim lendo a tampa.
Acender a luz|Ele te olhou, terminou de abrir e saiu com meia pizza, sem pressa.|hap+4
Torcer em silêncio|Ele levou onze minutos. Você quase bateu no vidro para dar a dica da trava.|hap+5
Pôr um tijolo em cima|De manhã, o tijolo estava no chão, ao lado da tampa, os dois bem alinhados.|hap+4

fantasia;🎃;Fantasia por cima do casaco;5-10
Noite de Halloween, dois graus negativos. A sua fantasia é de borboleta. Por baixo, há um macacão de neve. A borboleta não dobra os braços.
Ir de borboleta de inverno|“Que lindo ursinho”, disse a primeira casa. Você aceitou o doce em nome do urso.|hap+5
Pôr as asas por cima do capuz|Bateu um vento e você andou meio quarteirão de lado. Foi o mais perto de voar que alguém chegou naquela noite.|hap+6
Trocar de fantasia com a neve|Você voltou {branco/branca} da cabeça aos pés, com o balde cheio. Ganhou como melhor fantasma.|hap+5

rinque;⛸️;Um rinque no quintal;25-80
{V} rega o quintal todas as noites, à meia-noite, a vinte graus negativos. Está fazendo um rinque. Te ofereceu a outra mangueira.
Regar até as duas|Ficou um pouco inclinado. Quem parar de patinar desliza sozinho até a cerca, e as crianças adoram.|hap+5 hea+1
Levar chocolate quente|Congelou na borda. Vocês beberam pelo meio.|hap+5 karma+1
Patinar antes da hora|O gelo fez um barulho. {V} fez outro. A sua marca ficou lá até março.|hap+4 hea-1

rinque2;⛸️;A mangueira congelada;38-105;dep=rinque:13
Primeiro inverno sem ninguém regando o quintal de {V}, que já não pode com o frio da meia-noite. As crianças que patinavam ali agora têm filhos. Um deles bateu na sua porta com patins no ombro.
Pegar a mangueira|Você regou até as duas. Na janela, {V} acendia e apagava a luz a cada camada pronta.|hap+7 karma+3
Ensinar os pais do menino a regar|Seis adultos discutiram a inclinação. Decidiram manter: “Tem que escorregar para a cerca.”|hap+6 karma+3

xarope;🍁;Xarope na neve;6-95
Março, a seiva subiu. Numa cabana no meio do mato, despejam xarope quente na neve limpa e te dão um palito. Tem também feijão, presunto e omelete, e o xarope vai em tudo.
Enrolar no palito|A neve segurou, o xarope esticou, e você fechou os olhos no meio da frase.|hap+6
Pôr no feijão|Era para ser estranho. Você repetiu para ter certeza de que era.|hap+5 hea-1
Perguntar como se faz|Quarenta litros de seiva para um de xarope. Você olhou o seu prato e pediu desculpas a uma árvore.|hap+4 int+1

errado;🧦;Sapatos na porta;14-90
Aqui se tira o sapato na entrada, em toda casa. Hoje, na casa de gente que você acabou de conhecer, foi que você se lembrou da sua meia: o dedão está de fora.
Agir com naturalidade|O dedão acenou para todo mundo. O dono da casa mostrou o dele.|hap+5
Puxar a meia para a frente e pisar|Você passou a noite andando como quem carrega uma bandeja no pé.|hap+3
Pedir pantufas|Deram as da avó, com pompom. Quiseram que você levasse. Você levou.|hap+5

rua;🏒;“Carro!”;7-14
Hóquei no meio da rua, com bola de tênis e duas latas de lixo de gol. Alguém grita “CARRO!”, todo mundo tira o gol, o carro passa, o gol volta. Faz duas horas que está três a três.
Ir para o gol|Você defendeu onze, com luva de forno. Te contrataram para amanhã.|hap+6 hea+2
Cuidar dos carros|Você gritou “CARRO!” cinquenta vezes. Na última, era um cachorro grande.|hap+5
Chutar de longe|Entrou, e a janela de {V} também. {V} devolveu a bola com um pedaço de vidro e um “bom chute”.|hap+4 hea+1

bateria;🔋;Vinte e nove negativos;20-85
O carro não pega. No estacionamento, um homem que você nunca viu já vem andando com os cabos de bateria na mão, com a cara de quem esperava por isso.
Aceitar|Pegou de primeira. Ele não disse o nome. Você comprou um par de cabos na mesma tarde.|hap+4 $-90
Oferecer um café|Ele aceitou e tomou em pé, olhando o motor. “Boa bateria”, disse. Foi bonito.|hap+5 karma+1 $-10
Procurar alguém para ajudar também|Três vagas adiante, uma moça olhava para o capô. Você foi até ela com a cara de quem esperava por isso.|hap+6 karma+3

lago;🛶;A canoa para dois;18-80;A
Um fim de semana no lago com {Q} e uma canoa. Quem senta atrás dirige. Os dois sentaram atrás.
Ir para a frente|{N} dirigiu em círculos. No terceiro, uma ave mergulhou, com pena.|hap+5 N+4
Ficar e negociar|A canoa virou para resolver o assunto. A água estava a onze graus. Vocês gritaram a mesma palavra.|hap+5 N+6 hea-1
Remar os dois para trás|Vocês atravessaram o lago de costas e chegaram a uma praia que ninguém conhece, porque ninguém vai por ali.|hap+6 N+5

prato;🍲;Doze pratos, doze sotaques;20-65;J
Almoço coletivo no trabalho: cada um leva um prato da família. São doze pessoas de nove lugares, e ninguém sabe em que ordem se come aquilo.
Provar tudo|Você provou tudo, inclusive o que era decoração.|hap+5 hea-1
Trocar receitas|Uma receita veio com “até a sua avó dizer que chega”. A avó dela mandou o número.|hap+5 int+1
Levar um pão comprado|Foi o primeiro a acabar. Você sorriu a tarde toda, com culpa e farinha.|hap+4

~Alguém achou uma luva na calçada e espetou na cerca, acenando. Ela ficou lá até a dona passar.
~18-110~Você segurou a porta para uma pessoa que ainda estava longe. Ela precisou correr. Vocês dois pediram desculpas.
~Fez cinco graus, e a cidade saiu de bermuda.
~{V} limpou a sua calçada às seis. Você limpou a {Vd} no dia seguinte, às cinco e meia. Isso ainda vai longe.
~De noite, o céu ficou verde e se mexeu. A rua inteira saiu de pijama e bota, e ninguém filmou direito.
~7-12~O dia sem aula por causa da neve foi anunciado às seis da manhã. Você acordou às cinco para esperar.
~20-110~A embalagem do cereal te ensinou mais uma palavra em francês. Você já sabe tudo sobre fibras.
~O rio descongelou com um estalo às três da tarde. O bairro tinha uma aposta, e ganhou a dentista.
~Um ganso atravessou a avenida com nove filhotes. Os ônibus esperaram. O ganso não agradeceu.
~25-110~Você tem três casacos: frio, muito frio e “não saia”.
~Primeiro mergulho do ano no lago, em junho. A sua voz voltou em julho.
~18-110~Há uma tomada no estacionamento para esquentar o motor. Você ficou com inveja do carro.
~13-110~Você perguntou a distância e responderam em horas.
~60-110~Você deu informação a um turista, depois ao amigo dele, e acabou indo junto.
`);

X.pais('AO', `
candongueiro;🚐;Já cabe mais um;14-85
No candongueiro cabem doze. Vão dezesseis, uma galinha e um bolo de aniversário. O cobrador olhou para você lá fora e disse: “Tem lugar.”
Entrar|Tinha. Ficava entre um cotovelo e o bolo. Você conhece agora a vida do aniversariante e não se lembra da viagem.|hap+5
Segurar o bolo|Você desceu três paragens depois da sua, para o bolo chegar inteiro. Te deram a primeira fatia na janela.|hap+6 karma+3
Esperar o próximo|No próximo iam dezessete. O cobrador disse a mesma frase, com a mesma fé.|hap+3

funje;🥣;Quem bate o funje;12-90
Sábado, almoço de funje, casa cheia. A tia que bate o funje está com o braço ruim e pôs o pau de madeira na sua mão. A panela é maior que você, e a cozinha calou.
Bater com força|Saiu com três caroços. Uma prima chamou de “recheio”, e o nome ficou.|hap+4 hea+1
Bater como te ensinaram agora|“Do fundo para cima, sem conversar.” Ficou liso. A tia provou e sentou, pela primeira vez em trinta sábados.|hap+6 karma+1
Passar para {V}|{V} bateu, cantou e ainda te mandou pôr a mesa. Eram vinte e dois lugares.|hap+4

manga;🥭;A bacia da mana Domingas;18-80
A mana Domingas vende fruta na sua rua, com a bacia na cabeça e uma sombrinha. Hoje ela pousou a bacia e te disse que o banco pediu um papel que ela não entendeu.
Ler o papel com ela|Eram três páginas para dizer “assine aqui”. Ela assinou e te deu quatro mangas, com direito a escolher.|hap+5 karma+3
Comprar a bacia inteira hoje|Ela foi tratar do assunto. Você passou a semana comendo manga, dando manga e escrevendo o nome dela em sacos.|hap+5 karma+3 $-90
Ir ao banco com ela|O gerente falou com você. Você olhou para ela. Na segunda vez, ele falou com ela.|hap+5 karma+4

manga2;🏪;Frutaria Domingas;28-105;dep=manga:9
Na esquina abriu uma loja, com toldo e balança nova. Lá dentro, na parede, estão a bacia e a sombrinha. A mana Domingas te viu passar e gritou o seu nome para a rua toda.
Entrar|Ela pesou as mangas, tirou o dedo da balança e disse: “Tu pagas, que isto agora é empresa.” Pôs mais duas no saco.|hap+7 $-15
Perguntar pelo papel do banco|Está emoldurado, embaixo da bacia. “O gerente compra aqui”, ela disse. “Fiado, nunca.”|hap+7

xara;👶;O mesmo nome;22-80;A
Nasceu um bebê na família {dQ}, e te avisaram por telefone, com solenidade: vai ter o seu nome. Agora você tem {um xará/uma xará}, e isso traz obrigações.
Aparecer com presentes|O bebê te olhou por muito tempo. Deram risada: “Já está a cobrar.”|hap+6 N+6 $-200
Escrever uma carta para ele abrir aos dezoito|Você escreveu o que gostaria de ter ouvido usando aquele nome.|hap+6 N+5
Avisar dos defeitos do nome|“Vão escrever errado a vida inteira.” A família anotou como se fosse bênção.|hap+5 N+4

obito;🕯️;As cadeiras na rua;18-95
Morreu um senhor da sua rua. Puseram cadeiras de plástico na calçada, e há gente ali de dia e de noite, por vários dias. Você quase não o conhecia.
Sentar um pouco|Você ficou duas horas e disse três palavras. A viúva segurou a sua mão na saída como se tivessem sido muitas.|hap+2 karma+4
Carregar cadeiras e água|Alguém precisa das cadeiras às cinco da manhã. Às cinco e dez, você já sabia o nome dos netos.|hap+2 karma+5
Ouvir as histórias|À terceira noite, contaram a do burro, e a família inteira riu. Era para isso que estavam ali também.|hap+4 karma+3

carta;💌;A carta do pedido;22-50;P
Para casar com {Q}, primeiro vai a carta do pedido, com as duas famílias na sala, em roupa boa. Um tio leu em voz alta, tirou os óculos e perguntou: “Isto é uma vírgula?”
Defender a vírgula|Era uma vírgula. O tio respeitou. Leu tudo de novo, com a pausa no lugar.|hap+6 N+5
Dizer de cor, olhando para {N}|A sala fez um barulho só. {N} riu com a mão na boca. O tio guardou a carta no bolso dele.|hap+7 N+8
Pedir para uma avó ler|Ela não leu nada: contou a sua história inteira, melhorada. Ninguém corrigiu.|hap+7 N+6

semba;🎶;O semba do quintal;16-90
Domingo no quintal. {V} pôs um disco antigo, limpou as mãos e te chamou para o meio. Há doze cadeiras em volta, e todas têm opinião.
Dançar|“Não contes os passos, que a música já contou.” Você parou de contar. As cadeiras pararam de opinar.|hap+6
Ficar no disco|Você virou o lado A, o lado B e o lado A. Um avô chorou no B, no mesmo lugar, duas vezes.|hap+5
Lavar a louça ouvindo|Lavaram com você quatro primos, no ritmo. Quebrou um copo, no tempo certo.|hap+5 karma+2

imbondeiro;🌳;O imbondeiro;8-95
Há um imbondeiro na beira da estrada mais velho que a estrada. São precisas nove pessoas para abraçar. Vocês são seis.
Abraçar assim mesmo|Faltou um pedaço da volta. Um pastor que passava deu a mão, e os cabritos olharam.|hap+6
Pegar uma múcua do chão|Seca, azeda, branca por dentro. Em casa virou gelado. Você passou o dia com a língua dormente e feliz.|hap+5 hea+1
Sentar na sombra|O carro ficou para depois. Todo mundo dormiu, até quem ia dirigindo.|hap+5

bola;⚽;Bola de meia;7-14
Jogo no campo de terra. A bola é de meias enroladas, as balizas são duas pedras, e uma delas anda sempre que o outro time chuta.
Vigiar a pedra|Você passou o jogo sentad{o/a} na pedra. Terminou zero a zero, o que não acontecia desde janeiro.|hap+4
Jogar no ataque|Você marcou, a bola se desfez, e deram gol para a meia azul.|hap+6 hea+1
Dar as suas meias para a bola nova|Você voltou descalç{o/a} e titular para sempre.|hap+6 karma+2

~A luz foi embora. A luz voltou, e a rua inteira gritou como se fosse gol.
~18-110~Chegou o cacimbo: dezenove graus. {V} saiu de gorro, cachecol e reclamação.
~Peixe grelhado na beira do mar, com as mãos. Um gato contou as espinhas.
~14-110~Você chamou um senhor de “kota”, e ele se endireitou na cadeira.
~7-12~Você ganhou uma corrida de pneu. O troféu era o pneu.
~O engarrafamento durou duas horas. Você comprou água, carregador, um cinto e uma tartaruga de madeira sem sair do lugar.
~20-110~“Estamos juntos”, disse o mecânico. O carro ficou com ele três semanas. Estiveram, de fato, juntos.
~Festa na rua de trás até as cinco. Às dez, trouxeram um prato para você, pelo incômodo. Valeu cada hora.
~{V} disse que ia só cumprimentar e ficou para o almoço, o lanche e o conselho.
~O grupo de carnaval do bairro ensaia desde novembro. Você já desfila lavando a louça.
~25-110~O gerador do prédio arrancou de primeira. Bateram palmas para ele, e o porteiro agradeceu em nome da máquina.
~Bolinho quente na esquina às seis da manhã. A fila tem de tudo: médico, pedreiro, noiva.
~60-110~Os miúdos da rua te pedem a bênção e um conto. Você dá a bênção e negocia o conto.
~18-110~Perguntaram pela sua mãe, pelo seu pai, pelos primos e pela perna. Só depois disseram o preço.
`);

X.pais('KR', `
reverencia;🧧;A reverência e o envelope;5-14
Ano-novo lunar. As crianças fazem uma reverência até o chão para os mais velhos e recebem um envelope com dinheiro. Você treinou no tapete a semana inteira.
Fazer a mais bonita|Testa no chão, três segundos, sem rir. Um tio pôs mais uma nota no envelope, pela pausa.|hap+6 $60
Fazer duas, por garantia|Avisaram que duas é só para quem já morreu. O seu avô riu tanto que precisou de água.|hap+6 $40
Pedir para alguém guardar o dinheiro|“Guardo para você”, disseram em casa. O país inteiro conhece esse banco. Ele nunca devolveu nada.|hap+3

repolho;🥬;Cem repolhos;16-95
Fim de novembro: a casa de {V} amanheceu com cem repolhos, sal até os cotovelos e onze pessoas de luva de borracha. Uma luva sobrou. É a sua.
Passar o tempero folha por folha|Na septuagésima folha, você atingiu a paz. Na centésima, ela ardeu.|hap+5
Provar o ponto|Te puseram na boca um pedaço enrolado, maior que a boca. Pediram opinião. Você só podia acenar.|hap+6
Carregar os potes|Você levou dois para casa. A sua geladeira tem agora uma personalidade.|hap+5 hea+1

repolho2;🥬;Sobrou uma luva;30-108;dep=repolho:12
Fim de novembro. Os repolhos são só trinta este ano, e a mesa ficou grande. {V} te passou a bacia do tempero, que ninguém mais tinha pegado: “Prova. Falta o quê?”
Dizer que falta sal|{V} pôs sal. Provou. Encostou a colher na borda, devagar: “Agora é a sua mão.”|hap+7
Dizer que não falta nada|“Mentira”, disse {V}, e esperou. Você provou outra vez. Faltava gengibre. {V} sorriu para a bacia.|hap+7
Trazer gente para a mesa|Você levou quatro pessoas que nunca tinham visto um repolho com respeito. Saíram com luvas próprias.|hap+7 karma+3

exame;📝;O dia em que o país cochicha;17-19;E
Dia do exame nacional. Os escritórios abrem mais tarde, os aviões esperam no ar durante a prova de escuta, e na porta da escola os calouros gritam o seu nome. São 8h02. O portão fecha às 8h10. Você está a quatro quilômetros.
Aceitar a carona da polícia|Foram seis minutos de moto, com sirene. Você chegou acordad{o/a} como nunca na vida.|hap+4 int+2
Correr|Um entregador, uma avó e um ônibus te levaram, um pedaço cada. Você entrou com o portão em movimento.|hap+5 int+1 hea+1
Respirar fundo e ligar para casa|Do outro lado, disseram só: “Já comeu?” Você riu. Chegou às 8h09.|hap+5 int+1

bebe;🧵;O que o bebê escolheu;20-95;A
Primeiro aniversário do bebê da família {dQ}. Na mesa há um lápis, uma linha, dinheiro, uma bola e um microfone. O que ele pegar diz o futuro. A sala prendeu a respiração. Ele pegou o seu sapato.
Dizer que é viagem|A mais velha da casa aprovou. O sapato entrou na foto oficial.|hap+6 N+5
Empurrar o lápis com o pé|Todos viram. O bebê devolveu o lápis para você, com firmeza.|hap+5 N+3
Deixar o outro sapato também|Você voltou de meia, e feliz. Ele dormiu abraçado aos dois.|hap+6 N+6

sauna;🐑;A toalha de ovelha;14-90
Na sauna pública, todos usam a mesma camiseta e uma toalha dobrada na cabeça, com dois rolinhos, como uma ovelha. A sua parece um curativo.
Pedir ajuda|Uma senhora desfez, refez e te virou para o espelho. “Agora sim”, disse, e quebrou um ovo cozido na sua testa.|hap+6 hea+1
Insistir sozinh{o/a}|Você inventou o caranguejo. No fim da tarde, havia mais dois caranguejos no salão.|hap+5 hea+1
Dormir no chão quente|Você acordou às quatro da manhã entre desconhecidos, com um cobertor que não era seu.|hap+5 hea+2

montanha;⛰️;A avó da montanha;16-85
Domingo, trilha. Uma senhora de setenta e oito anos, de bastão, viseira e luvas, passou por você na subida. Depois passou de novo. Ela já estava descendo.
Acelerar|Você alcançou a marca de oitenta passos. Ela te esperava na curva com um pepino cortado.|hap+5 hea+2
Aceitar o pepino|Nunca um pepino foi tão bom. Ela perguntou a sua idade, balançou a cabeça e te deu outro.|hap+6 hea+2
Perguntar o segredo|“Subir.” Ela pensou melhor. “E ter raiva do meu cunhado.”|hap+6 hea+1

camiseta;👕;Dia cem;16-60;P
{QQ} te deu uma camiseta igual à que estava usando: mesma cor, mesma listra, mesmo ursinho. É para vocês saírem juntos. Hoje. No sábado. No centro.
Usar|Às três da tarde, vocês cruzaram com outro casal, com a mesma camiseta. Os quatro acenaram, muito sérios.|hap+6 N+7
Usar por baixo do casaco|Fez calor. {N} esperou, com paciência. Você abriu o casaco como quem se rende.|hap+5 N+4
Comprar também o tênis igual|{N} não esperava. Agora até os seus pés namoram.|hap+6 N+8 $-180

papel;✊;Pedra, papel, café;18-65;C
Quem perde no pedra, papel e tesoura paga o café de todo mundo. São nove pessoas. Sobraram você e {Q}, frente a frente, com as mãos atrás das costas.
Pedra|{N} pôs papel. O escritório ouviu o seu suspiro do elevador.|hap+3 N+4 $-90
Tesoura|{N} pôs papel. Você tomou o café mais caro do cardápio, devagar, olhando para {Ne}.|hap+6 N+2
Contar que vai pôr pedra|{N} passou quarenta segundos pensando. Você pôs pedra. {N} pôs tesoura, e hoje já não confia na verdade.|hap+6 N+3

bolinho;🍚;O bolo de arroz da mudança;22-90
Alguém novo no prédio bateu na sua porta com bolo de arroz ainda morno, para se apresentar. Você está de pijama, com uma máscara de pepino no rosto.
Atender assim|O vizinho novo se curvou para o pepino. Vocês se dão bem até hoje.|hap+5
Abrir só uma fresta e pegar|A sua mão agradeceu por você. Dizem no prédio que você é uma pessoa discreta.|hap+4
Pedir um minuto|Você voltou de camisa, penteado e um pepino esquecido no queixo.|hap+5

rio;🍗;Entrega na toalha;14-70;A
Piquenique na beira do rio com {Q}. O frango vai ser entregue ali, na toalha de vocês. Há umas quatrocentas toalhas. O entregador ligou: “Estou vendo uma toalha azul.”
Acender a lanterna do celular|Outras trinta pessoas tinham tido a mesma ideia. O rio parecia um aeroporto.|hap+5 N+4 $-60
Ficar em pé e dançar|Ele achou vocês. A toalha do lado também filmou.|hap+6 N+5 $-60
Descrever {N}|“É a pessoa mais brava do gramado.” Ele chegou em um minuto, direto.|hap+5 N+3 $-60

~“Já comeu?”, perguntou {V} no elevador. Você disse que não. Foi assim que você almoçou duas vezes.
~18-110~Os potinhos de acompanhamento eram de graça e voltavam cheios. Você saiu sem lembrar o que tinha pedido.
~20-110~A sala de estudos fica aberta a noite toda. Às três da manhã, alguém virou uma página, e todos ouviram.
~Pela conta antiga, a sua idade é uma; pela nova, é outra. {V} usa a que convém.
~O piso aquecido ligou hoje. Toda a mobília da casa perdeu a função.
~13-18~Você saiu da escola às cinco, do reforço às dez, e da loja de bolinhos às dez e quinze, que foi a melhor aula.
~Neve de manhã. O porteiro fez um boneco com crachá.
~18-110~Você deixou a bolsa na mesa do café para guardar o lugar, foi ao banheiro e voltou. Tudo estava lá, até a sua desconfiança.
~{V} seca pimenta no telhado e vigia a nuvem com uma vassoura na mão.
~20-110~Primeiro perguntaram a sua idade, para saber como falar com você. Eram três meses de diferença. Mudou tudo.
~O metrô avisa a chegada com uma musiquinha. Você já corre no ritmo dela.
~25-110~Você serviu o copo do outro, o outro serviu o seu, e ninguém nunca mais viu o fundo.
~Outono: a cidade inteira subiu o morro para ver folha vermelha. Você viu, sobretudo, mochilas.
~60-110~Os vizinhos passaram a te chamar pelo jeito respeitoso. O seu joelho já usava esse jeito fazia tempo.
`);

X.pais('AU', `
passaro;🐦;Capacete com antenas;7-90
Primavera. O pássaro preto e branco da sua esquina teve filhotes e ataca quem passa. O bairro anda de capacete com abraçadeiras espetadas. Você vem de cabeça descoberta, e ele já te viu.
Correr|Ele correu mais, e voando. {V} assistiu da varanda e deu nota seis pela curva.|hap+3 hea-1
Pôr abraçadeiras no capacete|Dezessete antenas. O pássaro pousou em uma e olhou para dentro.|hap+5
Deixar um pouco de água no muro, todo dia|Ele bebeu sem tirar o olho de você. Dizem que essa ave nunca esquece um rosto. Você passou a pentear o cabelo.|hap+5 karma+3

passaro2;🐦;Ele trouxe a família;12-100;dep=passaro:5
Primavera de novo. O bairro inteiro está de antenas. O pássaro da esquina veio na sua direção, baixo, e pousou no muro. Atrás dele vieram três filhotes, em fila, para te ver.
Ficar parad{o/a}|Eles viraram a cabeça para um lado, depois para o outro. Você também. Você nunca mais precisou de capacete naquela esquina.|hap+7
Pôr água para os quatro|{V} viu da varanda e tirou o capacete, devagar. O pássaro atacou {V}.|hap+7 karma+2

bandeja;🥩;A rifa da bandeja de carne;20-90
Sexta-feira no clube do bairro. O prêmio da rifa é uma bandeja de carne crua: costeletas, linguiça e um bife do tamanho de um atlas. Chamaram o seu número.
Subir ao palco|Aplausos. Você voltou de ônibus com a bandeja no colo. Um cachorro desceu no seu ponto.|hap+6
Dividir com a mesa|Fizeram a churrasqueira ali mesmo. Agora guardam uma cadeira para você às sextas.|hap+6 karma+2
Dar a bandeja para {V}, que é vegetarian{Vo}|{V} aceitou com elegância e rifou de novo no domingo. Você ganhou.|hap+5 karma+1

linguica;🌭;Linguiça na loja de parafusos;8-95
Sábado de manhã, porta da loja de ferragens: voluntários vendem linguiça no pão de forma para ajudar a escola. Você veio por uma dobradiça.
Comer uma|A cebola vai embaixo, por segurança: caiu, alguém escorrega. Explicaram isso com um cartaz.|hap+4 karma+1 $-10
Comer três|Você esqueceu a dobradiça. Vai precisar voltar no sábado que vem, coitad{o/a}.|hap+5 hea-1 $-30
Ajudar na chapa|Você virou duzentas e quarenta linguiças. Sonhou com elas. No sonho, elas viravam você.|hap+5 karma+4

chapeu;👒;Sem chapéu, sem recreio;5-11;E
A regra da escola é clara: quem esquece o chapéu passa o recreio na sombra. O seu está em casa, em cima da cama. Você consegue ver ele daqui, com a memória.
Fazer um de jornal|Durou até o vento. Você assistiu a ele jogar bola sem você.|hap+4
Ficar na sombra|Na sombra estavam os esquecidos de sempre. Vocês fundaram um clube. Ele esqueceu de se reunir.|hap+6
Pedir um emprestado|Era cor-de-rosa e cobria até o nariz. Você jogou de ouvido e fez um gol.|hap+6

prato;🍽️;“Traga um prato”;18-70;i
Primeiro convite para uma festa. Embaixo estava escrito: “Traga um prato.” Você levou um prato. Bonito, de porcelana, lavado e vazio.
Pôr na mesa com os outros|A dona da casa olhou para o prato, olhou para você e encheu ele de comida. “Era isso que faltava”, disse. Te contaram em março.|hap+4 sd-3
Explicar que na sua terra é assim|Todos acharam uma tradição linda. Na festa seguinte, três pessoas levaram um prato vazio, em sua homenagem.|hap+6 sd-5
Correr até o mercado|Você voltou com um frango assado em cima da porcelana. Foi o prato mais elogiado, os dois.|hap+5 $-50 sd-3

dedo;🛻;O dedo do volante;18-85
Novecentos quilômetros de estrada reta. A cada meia hora, vem um carro no outro sentido e o motorista levanta um dedo do volante, para cumprimentar.
Levantar o dedo também|No sexto carro, você já tinha o jeito: um dedo, sem sorrir, com carinho.|hap+5
Acenar com a mão inteira|O outro carro diminuiu, preocupado. Vocês conversaram vinte minutos, no meio da estrada, sobre nada.|hap+6
Contar cangurus|Você contou trinta e um e um poste, que estava muito quieto.|hap+4

telhado;🐾;O inquilino do telhado;22-95
Às três da manhã, alguém anda de bota no seu telhado. É um gambá de rabo peludo, do tamanho de um gato. Pela lei, ele é protegido. Você, a essa hora, não.
Pôr uma casinha na árvore|Ele olhou a casinha, aprovou e pôs a sogra lá. Continua no telhado.|hap+5 karma+2 $-120
Conversar com ele pela telha|Você disse o que pensava. Ele parou para ouvir. Depois arrastou um móvel.|hap+5
Dar um nome|Quem tem nome tem horário. Se ele não chega até as duas, agora é você quem não dorme.|hap+5

caixa;🏏;Críquete na areia;7-85
Críquete na praia: o gol é uma caixa térmica, a bola está meio murcha, e a regra mais importante é que {V} pode bater de novo, porque {V} chegou agora.
Bater|A bola foi para o mar. Um cachorro resolveu a jogada, para os dois lados.|hap+6
Ir buscar no fundo|Você passou a tarde com água pela cintura, gritando “é minha”. Quase nenhuma foi.|hap+5 hea+1
Sentar na caixa|Você era o gol. Foi {derrubado/derrubada} duas vezes, com respeito.|hap+5

apelido;🏷️;Metade do nome;16-70
Você disse o seu nome inteiro. Devolveram só a primeira sílaba, com um “o” no fim. Ninguém perguntou se podia. Já está escrito na caneca.
Aceitar|Levou uma semana para você virar quando chamavam. Agora, quando dizem o nome inteiro, você acha que alguém morreu.|hap+5
Encurtar o deles também|Eles já estavam no mínimo. Você tirou mais uma letra. Pareceu um espirro. Pegou.|hap+6
Pedir o nome inteiro|Usaram, com tanta cerimônia que você pediu o apelido de volta na quinta-feira.|hap+4

madrugada;🎺;Antes de o sol nascer;12-100
Vinte e cinco de abril, cinco da manhã. A praça está cheia, no escuro, e ninguém fala. Uma corneta toca pelos que foram para a guerra e não voltaram. {V} está do seu lado, com uma medalha que não é {Vd}.
Ficar em silêncio também|O sol saiu devagar. {V} disse “era do meu avô”, e foi só. Depois tomaram café na mesma mesa.|hap+3 karma+3
Segurar a garrafa térmica|Você serviu café para nove desconhecidos sem dizer uma palavra. Todos agradeceram com o queixo.|hap+3 karma+4
Perguntar a história da medalha|Ela durou o café da manhã inteiro. No fim, você também sentia falta de um homem que nunca viu.|hap+3 karma+3 int+1

~18-110~Você foi ao mercado descalç{o/a}. Ninguém notou. O chão notou.
~O vento quente chegou às duas, e o vento frio às quatro. Foram vinte graus de diferença, e você, de bermuda, no meio.
~{V} disse “sem preocupações” seis vezes na mesma frase. Era sobre o carro que {Ve} tinha acabado de bater no seu.
~7-12~Festival de natação da escola. Você chegou por último na raia e em primeiro na fila da linguiça.
~Uma cacatua desparafusou a sua antena com calma profissional.
~20-110~Você pediu “um café” e te ofereceram onze. O seu tinha um desenho de samambaia e uma ficha técnica.
~A bandeira do salva-vidas mudou de lugar, e trezentas pessoas mudaram junto, com as toalhas, sem uma palavra.
~18-110~“Fica logo ali”, disseram. Você abasteceu duas vezes.
~Um lagarto de língua azul mora embaixo da sua torneira. Vocês não se falam, mas se respeitam.
~Natal com sol a pino. O pudim derreteu, a coroa de papel colou na testa, e ninguém trocaria por nada.
~25-110~Você balançou o sapato antes de calçar, como todo dia. Não saiu nada. Você balançou o outro com mais cuidado.
~13-110~Na sessão de cinema ao ar livre, os morcegos passaram no meio do beijo. Aplaudiram os dois.
~30-110~{V} convidou para uma cerveja “rápida” na garagem. O portão desceu às onze.
~60-110~Você já não corre para o mar. Entra de costas, conversando.
`);

})();
