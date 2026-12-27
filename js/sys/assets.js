/* BoboLife — bens: imóveis, financiamento, aluguel, veículos, luxo e shopping */
'use strict';
(function () {
const B = window.B;
const A = B.sys.assets = {};
const UI = () => B.ui;

A.HOUSES = [
  { k: 'quitinete', n: 'Quitinete', icon: '🚪', p: [110000, 190000] },
  { k: 'apto', n: 'Apartamento 2 quartos', icon: '🏢', p: [240000, 520000] },
  { k: 'casa', n: 'Casa térrea', icon: '🏠', p: [280000, 650000] },
  { k: 'sobrado', n: 'Sobrado com quintal', icon: '🏡', p: [550000, 1300000] },
  { k: 'cobertura', n: 'Cobertura duplex', icon: '🌆', p: [2200000, 6500000] },
  { k: 'praia', n: 'Casa de praia', icon: '🏖️', p: [900000, 3200000] },
  { k: 'sitio', n: 'Sítio com piscina', icon: '🌳', p: [450000, 1600000] },
  { k: 'mansao', n: 'Mansão', icon: '🏰', p: [6000000, 28000000] },
  { k: 'castelo', n: 'Castelo na Europa', icon: '🏯', p: [45000000, 130000000] },
  { k: 'ilha', n: 'Ilha particular', icon: '🏝️', p: [80000000, 350000000] }
];
const STREETS = ['Rua das Flores', 'Av. Brasil', 'Rua Sete de Setembro', 'Rua XV de Novembro', 'Av. Paulista', 'Rua do Sossego', 'Travessa da Saudade', 'Rua Tiradentes', 'Av. Beira-Mar', 'Rua dos Bobos', 'Alameda Santos', 'Rua da Paz'];
A.CARS = [
  { n: 'Bicicleta', icon: '🚲', p: 1500, lic: false, kind: 'bike' },
  { n: 'Moto 150cc usada', icon: '🏍️', p: 9000, lic: 'moto' },
  { n: 'Fuscobo 1978', icon: '🚙', p: 18000 },
  { n: 'Popular usado (Bobol bolinha)', icon: '🚗', p: 26000 },
  { n: 'Bobo Mobi 0km', icon: '🚗', p: 72000 },
  { n: 'Sedã executivo', icon: '🚘', p: 145000 },
  { n: 'SUV familiar', icon: '🚙', p: 230000 },
  { n: 'Picape cabine dupla', icon: '🛻', p: 290000 },
  { n: 'Elétrico Teslobo', icon: '⚡', p: 420000 },
  { n: 'Moto esportiva 1000cc', icon: '🏍️', p: 120000, lic: 'moto' },
  { n: 'Esportivo alemão', icon: '🏎️', p: 950000 },
  { n: 'Ferrabobo (superesportivo)', icon: '🏎️', p: 3800000 },
  { n: 'Limusine', icon: '🚐', p: 1800000 }
];
A.LUX = [
  { n: 'Relógio Rolebo', icon: '⌚', p: 65000, kind: 'joia', dep: 0.02 },
  { n: 'Colar de diamantes', icon: '💎', p: 180000, kind: 'joia', dep: -0.02 },
  { n: 'Quadro de artista famoso', icon: '🖼️', p: 400000, kind: 'arte', vol: 0.35 },
  { n: 'Escultura moderna esquisita', icon: '🗿', p: 90000, kind: 'arte', vol: 0.5 },
  { n: 'NFT do Macaco Bobo', icon: '🐒', p: 15000, kind: 'arte', vol: 0.9, dr: -0.3 },
  { n: 'Iate de 80 pés', icon: '🛥️', p: 9000000, kind: 'barco', up: 0.08 },
  { n: 'Jet ski', icon: '🚤', p: 70000, kind: 'barco', up: 0.05 },
  { n: 'Helicóptero', icon: '🚁', p: 12000000, kind: 'aviao', up: 0.09 },
  { n: 'Jatinho particular', icon: '🛩️', p: 35000000, kind: 'aviao', up: 0.1 },
  { n: 'Time de futebol de várzea', icon: '⚽', p: 400000, kind: 'item', up: 0.15 }
];
A.SHOP = [
  { n: 'Celular iBobo 17 Pro', icon: '📱', p: 9000, hap: 5, min: 12 }, { n: 'Videogame BoboStation 6', icon: '🎮', p: 4800, hap: 7 },
  { n: 'Notebook gamer', icon: '💻', p: 8000, hap: 5, int: 1, min: 12 }, { n: 'Tênis de marca', icon: '👟', p: 1200, hap: 3, look: 1 },
  { n: 'Roupa de grife', icon: '👗', p: 4000, hap: 4, look: 3, min: 12 }, { n: 'Bolsa de luxo', icon: '👜', p: 22000, hap: 6, look: 2, min: 18 },
  { n: 'Smart TV de 85"', icon: '📺', p: 12000, hap: 5, min: 18 }, { n: 'Livros (uma pilha)', icon: '📚', p: 400, hap: 2, int: 3 },
  { n: 'Bicicleta ergométrica (que vai virar cabide)', icon: '🚴', p: 2500, hap: 1, hea: 2, min: 18 }, { n: 'Air fryer', icon: '🍟', p: 600, hap: 4, min: 18 },
  { n: 'Perfume importado', icon: '🧴', p: 900, hap: 2, look: 2, min: 14 }, { n: 'Kit de violão', icon: '🎸', p: 1500, hap: 2, skill: 'violao' },
  { n: 'Teclado musical', icon: '🎹', p: 2500, hap: 2, skill: 'piano' }, { n: 'Câmera profissional', icon: '📷', p: 15000, hap: 3, skill: 'fotografia', min: 18 }
];

A.houses = () => B.G.assets.filter(a => a.kind === 'casa');
// saldo devedor real de um financiamento: valor presente das parcelas que faltam (a.loan guarda a soma das parcelas, com juros futuros)
A.payoff = x => (x && x.loan > 0 && x.yearly > 0) ? Math.min(x.loan, Math.round(x.yearly * (1 - Math.pow(1.105, -(x.loan / x.yearly))) / 0.105)) : ((x && x.loan) || 0);
A.cars = () => B.G.assets.filter(a => a.kind === 'carro');

// ---------- ciclo anual ----------
B.on('year', G => {
  const crise = G.flags.w_crise === G.year, boom = G.flags.w_boom === G.year;
  for (const a of G.assets.slice()) {
    a.yrs = (a.yrs || 0) + 1;
    if (a.kind === 'casa') {
      a.value = Math.round(a.value * (1 + (G.infl ?? 0.04) + B.randf(-0.04, 0.05) + (crise ? -0.1 : 0) + (boom ? 0.06 : 0))); // acompanha a inflação (+0,5% real em média)
      a.cond = B.clamp((a.cond ?? 90) - B.rand(1, 4));
      if (a.loan > 0) {
        const pay = Math.min(a.loan, a.yearly || 0);
        // contrato do casapropria.js (a.cp com juros): a quitação sai lá (ordem 71), numa linha só
        { B.money(-pay); a.loan -= pay; if (a.loan <= 0) { a.loan = 0; if (!(a.cp && a.cp.r != null)) { B.log(`Financiamento quitado: ${a.name}! O imóvel agora é todo seu. 🏠`, 'good'); B.memory(a.cat === 'sitio' ? `Quitou o ${a.name}` : 'Quitou a casa própria', a.cat === 'sitio' ? '🌳' : '🔑'); } } }
      }
      const iptu = Math.round(a.value * 0.006); G.money -= iptu;
      if (a.tenant) {
        const rent = Math.round(a.value * 0.05 * (a.cond / 100));
        if (B.chance(0.1)) B.log(B.freshPick('inquilino', [`O inquilino do imóvel (${a.name}) sumiu sem pagar o aluguel. Clássico.`, `O inquilino do imóvel (${a.name}) se mudou de madrugada e deixou uma dívida e um sofá.`, `O inquilino do imóvel (${a.name}) não pagou o ano. Mandou uma cesta de frutas com um cartão: "calma".`, `O inquilino do imóvel (${a.name}) foi embora sem pagar e levou as lâmpadas.`]), 'bad');
        else { (B.earn || B.money)(rent); } // aluguel entra na renda tributável
        if (B.chance(0.08)) { a.cond = B.clamp(a.cond - 15); B.log(`O inquilino destruiu o banheiro do imóvel (${a.name}).`, 'bad'); }
      }
    } else if (a.kind === 'carro') {
      a.value = Math.round(a.value * (a.classic ? 1.04 : 0.88));
      a.cond = B.clamp((a.cond ?? 95) - B.rand(2, 6));
      if (a.cat !== 'bike') B.money(-Math.round(a.value * 0.05)); // IPVA, seguro e manutenção (antes testava a.p, que nunca existia)
      if (a.cond < 25 && B.chance(0.2)) { const sucata = Math.round(a.value * 0.1); B.log(`Seu veículo (${String(a.name).replace(/ 0km$| \([^)]*\)$/, '')}) quebrou de vez e foi pro ferro-velho. O desmanche pagou ${B.fmt(sucata)} pela sucata${a.loan > 0 ? `, e o resto do financiamento (${B.fmt(a.loan)}) continua na sua conta` : ''}.`, 'bad'); B.money(sucata - (a.loan || 0)); a.loan = 0; a.junk = true; }
    } else if (a.vol) {
      a.value = Math.max(1, Math.round(a.value * Math.exp((a.dr || 0.04) - a.vol * a.vol / 2 + B.gauss(0, a.vol)))); // média = e^dr (sem ganho "de graça" pela volatilidade)
    } else if (a.dep != null) {
      a.value = Math.round(a.value * (1 - a.dep));
    } else if (a.kind === 'gadget') {
      a.value = Math.max(Math.round((a.price || 0) * 0.05), Math.round(a.value * 0.6)); // eletrônico velho ainda vale uns trocados
    }
    if (a.up) G.money -= Math.round(a.price * a.up * G.cpi / (a.cpiAt || 1));
  }
  if (G.assets.some(a => a.junk)) G.assets = G.assets.filter(a => !a.junk); // carro que virou sucata sai da garagem
  if (G.rent && !G.prison) {
    const M = B.sys.money;
    // sem renda e já afundad@: o aluguel deixa de ser pago (a dívida para de crescer) e o despejo vem no ano seguinte (money.js)
    if (M && (M.broke ? M.broke(G) : M.noIncome(G)) && G.money < -B.price(20000)) { if (!G.flags.aluguelAtraso) G.flags.aluguelAtraso = G.year; }
    else { const due = M && M.rentDue ? M.rentDue(G) : B.price(G.rent.cost); G.money -= due; G.yr.rent = due; delete G.flags.aluguelAtraso; } // casado com quem trabalha: metade
  }
  // acidente de carro
  const car = A.cars().find(c => c.cond > 5 && c.cat !== 'bike');
  const lk = car && (car.lic === 'moto' || /moto/i.test(car.name || '')) ? 'moto' : 'carro', hasL = !!G.licenses[lk];
  if (car && B.chance(hasL ? 0.025 : 0.06) && !G.prison && !(G.space && G.space.away)) {
    B.popup({ icon: '💥', title: 'Acidente!', text: `Você bateu seu veículo (${String(car.name).replace(/ 0km$| \([^)]*\)$/, '')})${hasL ? '' : ' — e nem tem habilitação'}!`, choices: [{ t: 'Ver o estrago', fx: () => {
      const r = Math.random();
      car.cond = B.clamp(car.cond - B.rand(20, 50)); car.kb = (car.kb || []).concat(G.year).slice(-3); // o amassado fica na porta (js/sys/carro.js)
      if (!hasL && B.chance(0.5)) { B.money(-B.price(3000)); B.incFlag('noLicenseCrash'); }
      if (r < 0.04) { B.die('acidente de carro'); return { t: 'O acidente foi fatal.', c: 'bad big' }; }
      if (r < 0.25) { B.stat('hea', -B.rand(15, 30)); return { t: 'Você foi parar no hospital com várias fraturas.', c: 'bad' }; }
      return { t: B.pick(['Só lataria amassada. E seu orgulho.', 'Você bateu num poste. O poste está bem.', 'Ralou o para-choque na garagem do shopping.']), c: 'bad' };
    } }] });
  }
}, 70);

// ---------- listagens ----------
A.listings = () => {
  const G = B.G;
  if (G.yr.listings) return G.yr.listings;
  const out = [];
  const tiers = A.HOUSES.filter((h, i) => i < 8 || B.chance(0.5));
  for (let i = 0; i < 7; i++) {
    const h = i < 4 ? A.HOUSES[B.rand(0, 3)] : B.pick(tiers);
    const cond = B.rand(35, 100);
    const price = Math.round(B.price(B.rand(h.p[0], h.p[1])) * (0.7 + cond / 330) / 1000) * 1000;
    out.push({ k: h.k, name: h.n, icon: h.icon, price, cond, addr: `${B.pick(STREETS)}, ${B.rand(10, 999)} — ${B.pick(B.COUNTRIES[G.country].cities)}` });
  }
  out.sort((a, b) => a.price - b.price);
  G.yr.listings = out;
  return out;
};

// ---------- telas ----------
A.view = () => {
  const G = B.G, a = G.me.age;
  if (G.prison) return { title: 'Bens', items: [{ empty: 'Seus bens estão lá fora esperando você. A não ser que alguém tenha roubado.' }] };
  const owned = G.assets;
  const items = [];
  items.push({ html: `<div class="prof"><div class="pa" style="font-size:44px">💰</div><div><h4>${B.fmt(B.netWorth())}</h4><p>Patrimônio · ${B.fmt(G.money)} em conta</p>${B.hoje(B.netWorth()) ? `<p>${B.hoje(B.netWorth())}</p>` : ''}${G.home ? `<p>🏠 Mora em: ${B.esc((owned.find(x => x.uid === G.home) || {}).name || '')}</p>` : G.rent ? `<p>🏠 Aluga: ${B.esc(G.rent.name)}</p>` : a >= 18 ? `<p>${A.moraTxt(G)}</p>` : ''}</div></div>` });
  if (a < 12) {
    items.push({ tiles: [
      { icon: '🐷', t: 'Cofrinho', s: B.fmt(G.money), fn: () => UI().info('Cofrinho', a < 6 ? 'Você ainda não sabe contar até dez, mas o porquinho está guardando tudo.' : 'Banco de verdade só a partir dos 12. Por enquanto, o porquinho cuida do seu dinheiro.', '🐷') },
      a >= 8 ? { icon: '🛍️', t: 'Shopping', s: 'Comprinhas', fn: () => UI().push(A.viewShop) } : { icon: '🧸', t: 'Brinquedos', s: 'Herdados dos primos', dis: true }
    ] });
  } else items.push({ tiles: [
    { icon: '🏦', t: 'Banco', s: 'Investir', fn: () => UI().push(B.sys.money.view) },
    { icon: '🏘️', t: 'Imóveis', s: 'Comprar ou alugar', fn: () => UI().push(A.viewHouses) },
    { icon: '🚗', t: 'Veículos', s: a < 18 ? 'Por enquanto, bicicleta' : 'Carro e moto', fn: () => UI().push(A.viewCars) },
    { icon: '💎', t: 'Luxo', s: 'Para ostentar', fn: () => UI().push(A.viewLux) },
    { icon: '🛍️', t: 'Shopping', s: 'Comprinhas', fn: () => UI().push(A.viewShop) },
    { icon: '🏪', t: 'Negócios', s: B.g('Seja dono', 'Seja dona'), fn: () => B.sys.special ? UI().push(B.sys.special.viewBiz) : null }
  ].filter(x => a >= 18 || /Banco|Veículos|Shopping/.test(x.t) || (G.biz.length && x.t === 'Negócios')) });
  if (owned.length) {
    items.push({ h: 'Seus bens', r: owned.length + '' });
    owned.forEach(x => items.push({ icon: x.icon, t: x.name, s: [x.kind === 'casa' ? (G.home === x.uid ? 'Sua casa' : x.tenant ? 'Alugada' : x.si ? 'A sua terra' : 'Vazia') : null, x.cond != null && !x.si && ['casa', 'carro'].includes(x.kind) ? `Estado ${x.cond}%` : null, x.loan ? `Deve ${B.fmt(x.loan)}` : null].filter(Boolean).join(' · ') || (x.kind || ''), r: B.fmt(x.value), meter: !x.si && ['casa', 'carro'].includes(x.kind) ? { v: x.cond ?? 100 } : null, fn: () => UI().push(() => A.viewOwned(x.uid)) }));
  } else items.push({ empty: a < 18 ? 'Você ainda não tem bens. Seu maior patrimônio é a coleção de figurinhas.' : 'Você ainda não tem nenhum bem.' });
  return { title: 'Bens', items };
};

// onde mora quem não tem casa nem aluguel (a mesma regra da tela Minha casa)
A.moraTxt = G => { const HMs = B.sys.home, w = HMs && HMs.where ? HMs.where(G) : 'pais'; if (w === 'pais') return '🏠 Mora com ' + B.quemCria('', '', 1).trim().replace(/^seus/, 'os').replace(/^sua/, 'a').replace(/^seu/, 'o'); if (w === 'palacio') return '🏰 Mora no Palácio Real'; const hf = HMs && HMs.comFilho ? HMs.comFilho(G) : null; if (hf) return `🏡 Mora com ${B.gp(hf, 'o filho', 'a filha')} ${B.esc(B.first(hf))}`; if (G.flags && G.flags.despejoY) return '📦 De favor na casa de um parente'; return '🎒 Sem endereço fixo'; };
A.viewHouses = () => {
  const G = B.G;
  const L = A.listings();
  return {
    title: 'Imóveis',
    items: [
      { h: 'Alugar' },
      { icon: '🔑', t: G.rent ? `Você aluga: ${G.rent.name}` : 'Alugar um lugar para morar', s: G.rent ? `${B.fmt(B.price(G.rent.cost))}/ano · toque para entregar as chaves` : 'O que cabe na sua renda, com caução', fn: () => UI().act(A.toggleRent) },
      { h: 'À venda este ano', r: 'preço' },
      ...L.map((h, i) => ({ icon: h.icon, t: h.name, s: `${h.addr} · estado ${h.cond}%`, r: B.fmt(h.price), meter: { v: h.cond }, fn: () => UI().act(() => A.buyHouse(i)) }))
    ]
  };
};
A.toggleRent = async () => {
  const G = B.G;
  if (G.me.age < 18) return { t: 'Nenhum proprietário aluga para menor de idade.', icon: '🙅' };
  if (G.rent) {
    const pais = B.parents().some(p => !p.away && p.alive), nm = G.rent.name;
    if (!await UI().confirm('Entregar o aluguel?', `Você devolve as chaves (${nm}) e vai ${pais ? `voltar para a casa ${B.dosPais(1)}` : 'ficar sem endereço fixo: sofá de amigo, quarto de parente'}.`, 'Entregar', 'Ficar', '🔑')) return null;
    G.rent = null; if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G);
    return { t: `Você entregou as chaves (${nm}).${pais ? ' De volta ao quarto de infância.' : ' Por enquanto, sem endereço fixo.'}`, icon: '🔑' };
  }
  // uma regra só para alugar: a da tela Minha casa (cabe na renda, caução e mudança, cidade, vizinho)
  if (G.home && G.assets.some(x => x.uid === G.home)) return { t: 'Você mora no seu próprio imóvel. Para se mudar, coloque-o para alugar ou venda primeiro.', icon: '🏠' };
  if (B.sys.home && B.sys.home.moveOut) return B.sys.home.moveOut();
  const opts = [['Quarto em república', 7000], ['Quitinete no centro', 9000], ['Apartamento 2 quartos', 18000], ['Apartamento de alto padrão', 90000]];
  const i = await UI().modal({ icon: '🔑', title: 'Alugar', text: 'Escolha onde morar (valor anual):', choices: opts.map(o => ({ t: `${o[0]} · ${B.fmt(B.price(o[1]))}/ano` })).concat([{ t: 'Cancelar' }]) });
  if (i == null || i >= opts.length) return null;
  G.rent = { name: opts[i][0], cost: opts[i][1] }; G.home = null;
  B.stat('hap', 6); B.setFlag('movedOut');
  B.memory('Saiu da casa dos pais', '📦');
  return { t: `Você alugou: ${opts[i][0]}. Liberdade (e boletos)!`, icon: '📦', c: 'good' };
};
A.buyHouse = async i => {
  const G = B.G, h = A.listings()[i];
  if (!h || h.sold) return { t: 'Esse imóvel já foi vendido.', icon: '🏚️' };
  if (G.me.age < 18) return { t: 'Você precisa ser maior de idade para comprar imóveis.', icon: '🙅' };
  const inc = G.job ? B.sys.career.salary() : 0;
  const down = Math.round(h.price * 0.2);
  const loan = h.price - down;
  const yearly = Math.round(loan * 0.105 / (1 - Math.pow(1.105, -25)));
  const canFin = !G.flags.serasa && (inc >= yearly * 1.4 || B.netWorth() > h.price * 1.2);
  const opts = [];
  if (G.money >= h.price) opts.push({ t: `À vista · ${B.fmt(h.price)}`, k: 'cash' });
  if (G.money >= down && canFin) opts.push({ t: `Financiar · entrada ${B.fmt(down)} + ${B.fmt(yearly)}/ano por 25 anos`, k: 'fin' });
  if (!opts.length) return { t: `Você não tem como pagar. Precisa de ${B.fmt(h.price)} à vista${canFin ? ` ou ${B.fmt(down)} de entrada` : ' (e renda para financiar)'}.`, icon: '💸', c: 'bad' };
  opts.push({ t: 'Cancelar', k: 'no' });
  const c = await UI().modal({ icon: h.icon, title: h.name, text: `${h.addr}\nEstado de conservação: ${h.cond}%`, choices: opts.map(o => ({ t: o.t })) });
  const k = opts[c] && opts[c].k;
  if (!k || k === 'no') return null;
  if (k === 'cash') B.money(-h.price); else B.money(-down);
  const it = B.addItem({ kind: 'casa', name: h.name, icon: h.icon, value: h.price, price: h.price, cond: h.cond, addr: h.addr, loan: k === 'fin' ? Math.round(yearly * 25) : 0, yearly: k === 'fin' ? yearly : 0, cat: h.k });
  h.sold = true;
  let txt = `Você comprou um imóvel (${h.name}) ${k === 'fin' ? 'financiado' : 'à vista'}!`;
  if (!G.home) {
    const move = await UI().confirm('Mudar para cá?', 'Quer morar neste imóvel?', 'Mudar', 'Deixar vazio', '📦');
    if (move) { G.home = it.uid; G.rent = null; txt += ' E já se mudou.'; B.setFlag('movedOut'); if (B.sys.cidades && B.sys.cidades.segue) B.sys.cidades.segue(it); }
  }
  B.stat('hap', 10); B.incFlag('housesBought');
  B.memory('Comprou um imóvel: ' + h.name, h.icon);
  return { t: txt + ' 🔑', icon: h.icon, c: 'good big', confetti: true };
};
A.viewOwned = uid => {
  const G = B.G, x = G.assets.find(a => a.uid === uid);
  if (!x) return null;
  const items = [];
  const sellV = Math.round(x.value * (x.kind === 'casa' ? 0.95 : x.kind === 'carro' ? 0.85 : 0.8)) - A.payoff(x);
  if (x.kind === 'casa') {
    if (G.home !== x.uid) items.push({ icon: '📦', t: 'Mudar para cá', fn: () => UI().act(() => { G.home = x.uid; G.rent = null; x.tenant = false; B.setFlag('movedOut'); if (B.sys.cidades && B.sys.cidades.segue) B.sys.cidades.segue(x); return { t: `Você se mudou! Novo lar: ${x.name}.`, icon: '📦' }; }) });
    if (G.home !== x.uid) items.push({ icon: '🧑‍🤝‍🧑', t: x.tenant ? 'Despejar inquilino' : 'Alugar para inquilinos', s: x.tenant ? '' : `Renda aprox. ${B.fmt(x.value * 0.05)}/ano`, fn: () => UI().act(() => { x.tenant = !x.tenant; return { t: x.tenant ? `Você colocou o imóvel (${x.name}) para alugar.` : 'Você despejou o inquilino. Ele levou até as lâmpadas.', icon: '🔑' }; }) });
    items.push({ icon: '🛠️', t: 'Reformar', s: `${B.fmt(x.value * 0.08)} · estado → 100%`, fn: () => UI().act(() => { const c = Math.round(x.value * 0.08); if (!B.pay(c)) return { t: 'Sem dinheiro para a reforma.', icon: '💸' }; x.cond = 100; x.value = Math.round(x.value * 1.06); return { t: `Reforma concluída! O pedreiro só atrasou 4 meses.`, icon: '🛠️', c: 'good' }; }) });
    items.push({ icon: '🎉', t: 'Dar uma festa', fn: () => UI().act(() => { if (!B.limit('houseparty', 1)) return { t: 'Os vizinhos ainda estão se recuperando da última.', icon: '🙉' }; B.stat('hap', 8); B.friends().forEach(f => B.bond(f, 5)); if (B.chance(0.25)) { x.cond = B.clamp(x.cond - 10); return { t: 'A festa foi épica, mas quebraram a mesa de vidro.', icon: '🎉' }; } return { t: 'Você deu uma festa em casa e todo mundo amou!', icon: '🎉', c: 'good' }; }) });
  }
  if (x.kind === 'carro') {
    items.push({ icon: '🔧', t: 'Levar ao mecânico', s: `${B.fmt(x.value * 0.06 + B.price(300))} · estado → 100%`, fn: () => UI().act(() => { const c = Math.round(x.value * 0.06 + B.price(300)); if (!B.pay(c)) return { t: 'Sem dinheiro para o mecânico.', icon: '💸' }; x.cond = 100; return { t: 'O mecânico consertou tudo e ainda achou "mais umas coisinhas".', icon: '🔧', c: 'good' }; }) });
    items.push({ icon: '🛣️', t: 'Dar uma volta', fn: () => UI().act(() => { if (B.age() < 18 && x.cat !== 'bike') return { t: 'Você ainda não pode dirigir. O carro fica na garagem.', icon: '🚫' }; if (!B.limit('drive', 1)) return null; B.stat('hap', 4); if (x.cat !== 'bike' && !G.licenses[(x.lic === 'moto' || /moto/i.test(x.name || '')) ? 'moto' : 'carro'] && B.chance(0.3)) { B.money(-B.price(2934)); x.impounded = true; return { t: 'Blitz! Você foi ' + B.g('pego', 'pega') + ' dirigindo sem habilitação. Multa gravíssima e veículo guinchado.', icon: '🚓', c: 'bad' }; } return { t: B.pick(['Você deu uma volta com o som no talo.', 'Passeio de domingo pela orla.', 'Você foi buscar pão... a 80 km de casa.']), icon: x.icon, c: 'good' }; }) });
  }
  items.push({ icon: '💰', t: 'Vender', s: x.loan ? `Quita o financiamento de ${B.fmt(A.payoff(x))}` : '', r: B.fmt(Math.max(0, sellV)), fn: () => UI().act(async () => {
    if (!await UI().confirm('Vender?', `Vender “${x.name}” por ${B.fmt(sellV)}?`, 'Vender', 'Cancelar', '💰')) return null;
    const vai = () => {
      G.assets = G.assets.filter(a => a !== x); if (G.home === x.uid) G.home = null;
      B.money(sellV);
      UI().back();
      return { t: `Você vendeu "${x.name}" por ${B.fmt(sellV)}.`, icon: '💰', c: sellV > 0 ? 'good' : 'bad' };
    };
    return x.kind === 'carro' && B.sys.carro && B.sys.carro.vende ? B.sys.carro.vende(x, sellV, vai) : vai(); // antes, esvaziar o porta-luvas
  }) });
  return {
    title: x.name,
    top: `<div class="prof"><div class="pa" style="font-size:52px">${x.icon}</div><div><h4>${B.esc(x.name)}</h4><p>Valor: ${B.fmt(x.value)}${x.cond != null && !x.si && ['casa', 'carro'].includes(x.kind) ? ' · estado ' + x.cond + '%' : ''}</p>${x.addr ? `<p>${B.esc(x.addr)}</p>` : ''}${x.loan ? `<p>Financiamento: ${B.fmt(x.loan)} restantes</p>` : ''}</div></div>`,
    items
  };
};
A.viewCars = () => ({
  title: 'Concessionária',
  items: [{ note: B.age() < 18 ? 'Carro e moto, só a partir dos 18. O vendedor deixou você sentar em um.' : B.G.licenses.carro ? 'Você tem habilitação. Bom passeio!' : '⚠️ Você não tem habilitação. Tire a CNH em Ações → Licenças.' },
  ...A.CARS.filter(c => B.age() >= 18 || c.kind === 'bike').map(c => ({ icon: c.icon, t: c.n, r: B.fmt(B.price(c.p)), fn: () => UI().act(() => A.buyThing(c, 'carro')) }))]
});
A.viewLux = () => ({ title: 'Luxo', items: [{ note: 'Itens de luxo têm manutenção cara e valor que oscila. Ostentação tem preço.' }, ...A.LUX.map(c => ({ icon: c.icon, t: c.n, s: c.vol ? 'Valor oscila' : c.up ? 'Manutenção alta' : '', r: B.fmt(B.price(c.p)), fn: () => UI().act(() => A.buyThing(c, c.kind)) }))] });
A.viewShop = () => ({ title: 'Shopping', items: A.SHOP.filter(c => B.age() >= (c.min || 0)).map(c => ({ icon: c.icon, t: c.n, r: B.fmt(B.price(c.p)), fn: () => UI().act(() => A.shop(c)) })) });
A.buyThing = (c, kind) => {
  const G = B.G;
  if (kind === 'carro' && c.kind !== 'bike' && G.me.age < 18) return { t: 'Veículo só a partir dos 18, com habilitação. Por enquanto, bicicleta.', icon: '🚲' };
  if (G.me.age < 18 && c.kind !== 'bike') return { t: `Você é muito ${B.g('novo', 'nova')} para isso. ${B.osPais()} já estão rindo.`, icon: '🙅' };
  const cost = B.price(c.p);
  if (!B.pay(cost)) return { t: `Você precisa de ${B.fmt(cost)}.`, icon: '💸', c: 'bad' };
  B.addItem({ kind, name: c.n, icon: c.icon, value: cost, price: cost, cond: kind === 'carro' ? (c.p < 30000 ? B.rand(40, 75) : 100) : undefined, vol: c.vol, dr: c.dr, dep: c.dep, up: c.up, cpiAt: G.cpi, classic: /1978/.test(c.n), cat: c.kind, lic: c.lic || (c.kind === 'bike' ? null : 'carro') });
  B.stat('hap', Math.min(20, 3 + Math.round(Math.log10(cost) * (B.trait('gastador') ? 2 : 1.2))));
  if (cost > B.price(1e6)) B.incFlag('bigPurchases');
  return { t: `Você comprou: ${c.n}! ${c.icon}`, icon: c.icon, c: 'good' };
};
A.shop = c => {
  const cost = B.price(c.p);
  if (!B.pay(cost)) return { t: `Você precisa de ${B.fmt(cost)}.`, icon: '💸', c: 'bad' };
  if (!B.limit('shop_' + c.n, 1)) { B.money(cost); return { t: 'Você já comprou isso este ano.', icon: '🛍️' }; }
  B.stat('hap', c.hap * (B.trait('gastador') ? 2 : 1));
  if (c.look) B.stat('look', c.look); if (c.int) B.stat('int', c.int); if (c.hea) B.stat('hea', c.hea); if (c.skill) B.skill(c.skill, 5);
  if (c.p >= 4000) B.addItem({ kind: 'gadget', name: c.n, icon: c.icon, value: Math.round(cost * 0.7), price: cost });
  return { t: `Você comprou: ${c.n}.`, icon: c.icon, c: 'good' };
};
})();
