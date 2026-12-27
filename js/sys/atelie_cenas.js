/* BoboLife — ateliê (5 de 6): as cenas. O desenho da geladeira, as voltas que ele dá, e quem leva os quadros a sério.
   Nenhum popup a mais: as cenas têm p 0 e só saem no lugar de um popup morno que o ano já ia mostrar (a vaga, no fim do arquivo).
   A geladeira sai uma vez, entre 5 e 7 anos. O mesmo desenho volta no máximo duas vezes, com muitos anos no meio. */
'use strict';
(function () {
const B = window.B, Z = B.sys.atelie, X = Z.X, UI = () => B.ui, esc = s => B.esc(s), st = Z.st, quem = Z.quem, de = Z.de, cap = Z.cap, ele = Z.ele;
const ILU = Z.ILU = {}, CENA = Z.CENA = {};
const cena = d => { CENA[d.id] = d; if (d.ilu) ILU[d.id] = d.ilu; const e = Object.assign({ p: 0, once: true, cond: G => d.quando(G) }, d); delete e.ilu; delete e.quando; B.ev(e); };
const hap = n => B.stat('hap', n), pega = id => B.G.npcs.find(p => p.id === id) || null;
const idadeG = g => B.anos(g.a), dosAnos = g => (g.b ? `a sua folha em branco dos ${X.ext(g.a)} anos` : `o seu desenho dos ${X.ext(g.a)} anos`);
const viu = (g, p) => (g.v.find(v => v[0] === p.id) || [])[2];
// voz de fora: alguém que nunca viu o desenho e também tem certeza
const palpite = (g, evita) => { const m = Z.medidas(g), L = (g.b ? X.VEB : X.VE).filter(v => !v.r && (!v.ok || X.mede[v.ok](m)) && !g.v.some(q => q[2] === v.n) && v.n !== evita); return B.freshPick(g.b ? 'dz_palb' : 'dz_pal', L.length ? L : X.VE.filter(v => !v.r && !v.ok)); };
const tira = s => s.replace(/^“|”$/g, '');

// ======================================================================
// A GELADEIRA
// ======================================================================
const DECASA = ['mae', 'pai', 'padrasto', 'avo', 'irmao', 'tio', 'primo'];
const parentes = G => { const L = B.npcs(DECASA).filter(p => !p.away && p.age >= 4), o = p => DECASA.indexOf(p.rel) + (p.rel === 'avo' && B.parents().some(q => !q.away) ? 1.5 : 0); return L.sort((a, b) => o(a) - o(b)); };
const DEFORA = [['A professora', 'f'], ['A merendeira', 'f'], ['O porteiro da escola', 'm']];
const enxerga = (G, g) => {
  const m = Z.medidas(g), P = parentes(G), us = new Set(), out = []; const L = P.slice(0, 2); const o3 = P.slice(2); if (o3.length) L.push(o3[(st(G).sm >> 3) % o3.length]);
  const gente = L.map(p => ({ id: p.id, rel: p.rel, g: p.g, n: cap(quem(p).replace(/^[ao] /, '')) })); for (const d of DEFORA) if (gente.length < 3) gente.push({ id: '', rel: '', g: d[1], n: d[0] });
  for (const p of gente) {
    const cs = (g.b ? X.VEB : X.VE).filter(v => !us.has(v.n) && (!v.r || v.r.split(' ').includes(p.rel)) && (!v.g || v.g === p.g) && (!v.ok || X.mede[v.ok](m)) && !(v.b === 'irmao' && !(P.find(q => q.id === p.id) || { age: 0 }).age > G.me.age));
    const v = B.pickW(cs, c => (c.ok ? 3 : 1) * (c.r ? 2.6 : 1)); us.add(v.n); out.push([p.id, p.n, v.n, G.me.g === 'f' && v.tf ? v.tf : v.t]);
  }
  return out;
};
const naGel = Z.naPorta = (G, r, tm) => {
  const s = st(G), g = { d: Z.encolhe(r.d, 1500), y: G.year, a: G.me.age, tm, s: r.s, u: r.u, lu: 'c', n: 0 }; if (Z.vazio(r.d) && r.d[1] === '0') g.b = 1; g.v = []; const V = enxerga(G, g); g.v = V.map(v => v.slice(0, 3)); s.gl = g; hap(4);
  const abre = g.b ? B.freshPick('dz_gb', X.GBRA) : '', fim = g.b ? 'Você não disse nada. Foi o seu primeiro segredo de artista.' : B.freshPick('dz_gf', X.GFIM);
  return { t: g.b ? `Pediram um desenho e você entregou a folha em branco. Foi para a geladeira. ${V[0][1]}: ${V[0][3]}` : `O seu desenho foi para a geladeira. ${V[0][1]}: ${V[0][3]}`, icon: '', title: 'Na geladeira', c: 'good',
    html: `${Z.geladeira(g.d)}${abre ? `<p class="dz-pg">${esc(abre)}</p>` : ''}<ul class="dz-vz">${V.slice(0, g.b ? 1 : 3).map(v => `<li><b>${esc(v[1])}:</b> ${esc(v[3])}</li>`).join('')}</ul><p class="dz-fe">${esc(fim)}</p>` }; // folha em branco: quem disse "hoje não" lê menos
};
const familia = G => [{ a: G.me.age, g: G.me.g }].concat(parentes(G).filter(p => p.rel !== 'tio' && p.rel !== 'primo').slice(0, 4).map(p => ({ a: p.age, g: p.g })));
const autoG = (G, tm) => Z.pinta('g', st(G).sm + 17, tm, { fam: familia(G), pet: B.npcs('pet').length > 0 });
cena({
  id: 'dz_geladeira', min: 5, max: 7, icon: '🖍️', dx: 'O desenho da geladeira', quando: G => !(G.dz && G.dz.gl),
  setup: G => { const T = Object.keys(X.TEMA), tm = T[st(G).sm % 5 % T.length], P = parentes(G), q = P.find(p => ['mae', 'pai', 'avo', 'padrasto'].includes(p.rel)); return { tm, q: q && q.id, k: q ? st(G).sm % 4 : 0 }; },
  title: 'Cinco gizes e uma folha',
  text: (G, c) => {
    const q = c.q && pega(c.q), T = X.TEMA[c.tm][1]; const L = [`A escola mandou uma folha em branco e um bilhete: “${T}. Para amanhã.” São oito da noite, e a mesa acabou de ser limpa.`];
    if (q) L.push(`${cap(quem(q))} pôs uma folha e cinco gizes na mesa. “${T}, enquanto eu termino aqui.” O que ${ele(q)} tinha para terminar era o café.`, `Chovia, e já tinham acabado as brincadeiras de dentro de casa. ${cap(quem(q))} achou uma folha e cinco gizes. “${T}”, pediu. “Com capricho.”`, `Tem um espaço vazio na porta da geladeira, entre ${G.royal ? 'o cardápio do banquete e o ímã da Guarda Real' : 'a conta de luz e o ímã da farmácia'}. ${cap(quem(q))} arrumou uma folha, cinco gizes e um pedido: “${T}”.`);
    return L[c.k % L.length];
  },
  choices: [
    { t: 'Desenhar', cls: 'primary', fx: (G, c) => { if (!Z.podeTela()) return naGel(G, autoG(G, c.tm), c.tm); return Z.desenha({ k: 'g', ch: 'g' + st(G).sm, titulo: X.TEMA[c.tm][1], chama: 'Pode sair da linha. Não tem linha.', sai: false }).then(r => (B.G === G && !G.dead ? naGel(G, r || { d: 'g0', s: 0, u: 0 }, c.tm) : null)); } },
    { t: 'Desenhar de olhos fechados', sub: 'o giz decide', fx: (G, c) => { Z.semRascunho(); return naGel(G, autoG(G, c.tm), c.tm); } },
    { t: 'Hoje não', fx: (G, c) => { Z.semRascunho(); return naGel(G, { d: 'g0', s: 0, u: 0 }, c.tm); } }
  ]
});

// ======================================================================
// AS VOLTAS
// ======================================================================
const GL = G => G.dz && G.dz.gl;
// a próxima volta só pode vir depois de 25 anos do desenho e 15 da volta anterior
const podeVoltar = G => { const g = GL(G); return !!g && (g.n | 0) < 2 && g.lu !== 'x' && G.year - g.y >= 22 && (g.uy == null || G.year - g.uy >= 15); };
const voltou = (g, lu) => { g.n = (g.n | 0) + 1; g.uy = B.G.year; if (lu) g.lu = lu; };
const primeira = G => podeVoltar(G) && !(GL(G).n | 0);
const ANTES = ['pai', 'mae', 'avo', 'padrasto'];
const partiu = G => G.npcs.filter(p => p.alive === false && ANTES.includes(p.rel) && p.deathYear != null && G.year - p.deathYear <= 1 && p.deathYear > GL(G).y).sort((a, b) => ANTES.indexOf(a.rel) - ANTES.indexOf(b.rel))[0] || null;
const carteira = p => p.rel === 'pai' || p.rel === 'padrasto' || Z.hash(p.id) % 3 === 0;
const verPapel = cls => G => `<div class="dz-cen">${Z.folha(GL(G).d, cls, 2.4)}</div>`; // o desenho se refaz, na ordem em que foi feito
cena({
  id: 'dz_carteira', min: 24, max: 100, icon: '👛', dx: 'O papel na carteira', ilu: verPapel('dob'), quando: G => { if (!primeira(G)) return false; const p = partiu(G); return !!p && carteira(p); },
  setup: G => { const p = partiu(G); if (!p) return null; const o = B.parents().find(q => q.id !== p.id); return { p: p.id, o: o && ['pai', 'mae'].includes(p.rel) ? o.id : 0 }; },
  title: 'Dobrado em oito',
  text: (G, c) => { const g = GL(G), p = pega(c.p), v = viu(g, p); return `Na ${p.g === 'f' ? 'bolsa' : 'carteira'} ${de(p)} havia um documento vencido, uma nota que já não vale e um papel dobrado em oito. É ${dosAnos(g)}. Atrás, com a letra d${ele(p)}: “${v ? cap(v) : g.b ? 'Sem palavras' : 'Obra-prima'}, por ${G.me.first}, ${idadeG(g)}”.`; },
  choices: [
    { t: 'Dobrar nas mesmas marcas', fx: G => { voltou(GL(G), 'w'); hap(5); return { t: 'O papel já sabia o caminho. Foi para a sua carteira, no lugar do cartão de uma farmácia que fechou.', c: 'good' }; } },
    { t: 'Pôr na sua geladeira', fx: G => { voltou(GL(G), 'm'); hap(6); return { t: 'Está na sua geladeira, com as dobras e tudo. Quem entra na cozinha dá um palpite. Você deixa.', c: 'good' }; } },
    { t: 'Perguntar há quanto tempo', cond: (G, c) => !!(c.o && pega(c.o) && pega(c.o).alive), fx: (G, c) => { const o = pega(c.o); voltou(GL(G), 'w'); hap(5); B.bond(o, 6); return { t: `“Desde o dia”, disse ${quem(o)}. “Uma vez mostrou isso no lugar da carteira de motorista. O guarda deixou passar.” O papel agora anda com você.`, c: 'good' }; } }
  ]
});
cena({
  id: 'dz_velorio', min: 24, max: 100, icon: '💐', dx: 'O desenho entre as flores', ilu: verPapel('vel'), quando: G => { if (!primeira(G)) return false; const p = partiu(G); return !!p && p.deathYear === G.year && !carteira(p); },
  setup: G => { const p = partiu(G); return p ? { p: p.id } : null; }, title: 'Entre as coroas',
  text: (G, c) => { const g = GL(G), p = pega(c.p), v = viu(g, p); return `Quem arrumou o velório ${de(p)} seguiu uma lista escrita por ${p.g === 'f' ? 'ela mesma' : 'ele mesmo'}. Flores brancas, café forte e, no cavalete das fotos, ${dosAnos(g)}. ${v ? `Na lista está escrito: “${v}”.` : 'Ao lado, na lista: “este”.'}`; },
  choices: [
    { t: 'Deixar ir junto', fx: (G, c) => { const g = GL(G), p = pega(c.p); voltou(g, 'x'); hap(3); B.stat('karma', 3); return { t: `Você dobrou o papel uma vez só e pôs perto das mãos d${ele(p)}. De tudo o que havia na lista, foi o que ficou por último.` }; } },
    { t: 'Levar para casa', fx: G => { voltou(GL(G), 'm'); hap(5); return { t: 'Você saiu com o desenho debaixo do braço e um copinho de café na mão. Em casa ele foi direto para a geladeira.', c: 'good' }; } },
    { t: 'Explicar a alguém o que era', fx: G => { const g = GL(G); voltou(g, 'm'); hap(6); return { t: `Você explicou à pessoa do lado, com detalhes. Era o moço da funerária. Ele olhou com cuidado e disse: “Dá para ver.”`, c: 'good' }; } }
  ]
});
const velhinho = G => B.npcs(['mae', 'pai', 'avo', 'padrasto']).filter(p => !p.away && p.age >= 52)[0] || null;
cena({
  id: 'dz_mudanca', min: 27, max: 90, icon: '📦', dx: 'Atrás da geladeira', ilu: verPapel('vel'), quando: G => primeira(G) && !!velhinho(G) && !G.prison,
  setup: G => { const p = velhinho(G); if (!p) return null; const v = palpite(GL(G), ''); return { p: p.id, t: v.t, n: v.n, z: B.freshPick('dz_mz', [0, 1, 2]) }; }, title: 'Atrás da geladeira',
  text: (G, c) => { const g = GL(G), p = pega(c.p); return [`Você foi ajudar ${quem(p)} a trocar de geladeira. Atrás da velha estavam uma tampa de pote, um ímã de pizzaria e ${dosAnos(g)}. O rapaz do carreto segurou o papel contra a luz. ${c.t}`, `A geladeira ${de(p)} parou de gelar numa sexta. O técnico afastou o móvel, achou o defeito e ${dosAnos(g)}. Demorou mais no papel. ${c.t}`, `${cap(quem(p))} resolveu pintar a cozinha e chamou você para segurar a escada. A geladeira andou meio metro e apareceu ${dosAnos(g)}, com o ímã ainda grudado. O pintor parou o rolo. ${c.t}`][c.z | 0]; },
  choices: [
    { t: 'Dizer que é isso mesmo', fx: (G, c) => { const g = GL(G), p = pega(c.p), v = viu(g, p); voltou(g, 'c'); hap(3); return { t: `${['O rapaz desceu a escada com muito mais cuidado.', 'O técnico cobrou só a peça.', 'O pintor deu a segunda demão em silêncio.'][c.z | 0]} ${v ? `${cap(quem(p))} esperou ele ir embora: “É ${v}. Sempre foi.”` : `${cap(quem(p))} pôs o papel de volta na porta, antes de pôr a comida.`}` }; } },
    { t: 'Explicar o que era', fx: (G, c) => { const p = pega(c.p); voltou(GL(G), 'c'); B.bond(p, 3); hap(3); return { t: `Você explicou. Os dois olharam de novo, por educação. ${cap(quem(p))} disse “ah” e colou ${GL(G).b ? 'a folha' : 'o desenho'} de volta na porta, de lado.` }; } },
    { t: 'Levar para a sua casa', fx: (G, c) => { const p = pega(c.p); voltou(GL(G), 'm'); hap(5); return { t: `${cap(quem(p))} deixou, com condições: longe do fogão, com dois ímãs, e devolver se um dia enjoar.`, c: 'good' }; } }
  ]
});
const crianca = G => B.npcs(['neto', 'filho', 'enteado', 'sobrinho']).filter(p => !p.away && p.age >= 4 && p.age <= 10)[0] || null;
cena({
  id: 'dz_neto', min: 27, max: 100, icon: '⭐', dx: 'O desenho premiado', quando: G => primeira(G) && !!crianca(G) && !G.prison,
  ilu: G => `<div class="dz-cen">${Z.folha(GL(G).d, 'fita')}</div>`, setup: G => { const p = crianca(G); return p ? { p: p.id } : null; }, title: 'Primeiro lugar',
  text: (G, c) => { const g = GL(G), p = pega(c.p); return `${p.first} ganhou o concurso de desenho da escola. A obra está na parede do quarto, com fita, estrela dourada e assinatura. É ${dosAnos(g)}. ${cap(ele(p))} achou numa caixa e escreveu o nome d${ele(p)} por cima do seu.`; },
  choices: [
    { t: 'Contar de quem é', fx: (G, c) => { const p = pega(c.p); voltou(GL(G), 'c'); B.bond(p, 6); hap(7); return { t: `${p.first} pensou bastante. “Então a estrela é sua.” Descolou da parede e colou na sua blusa. Você foi ao mercado com ela.`, c: 'good' }; } },
    { t: 'Pedir para explicar o desenho', fx: (G, c) => { const p = pega(c.p); voltou(GL(G), 'c'); B.bond(p, 7); hap(6); return { t: `${p.first} explicou por doze minutos, com o dedo. Acertou quase tudo. O que errou ficou melhor.`, c: 'good' }; } },
    { t: 'Dar os parabéns pela obra', fx: (G, c) => { const p = pega(c.p); voltou(GL(G), 'c'); B.bond(p, 5); hap(4); return { t: `“Deu muito trabalho”, disse ${p.first}, sem piscar. Vai longe, e é bom ficar de olho.` }; } }
  ]
});
const vendeuV = G => B.price(9000 * (1 + Math.pow(Math.min(100, G.fame || 0) / 100, 2) * 7));
cena({
  id: 'dz_vendeu', min: 27, max: 90, icon: '🧊', dx: 'A geladeira nova', ilu: verPapel(''), quando: G => primeira(G) && (B.astro(G) || (G.fame || 0) >= 50) && B.parents().some(p => !p.away) && GL(G).lu === 'c',
  setup: G => { const p = B.parents().find(q => !q.away); return p ? { p: p.id, v: Z.redondo(vendeuV(G)) } : null; }, title: 'Duas portas',
  text: (G, c) => { const g = GL(G), p = pega(c.p); return `${cap(quem(p))} vendeu ${dosAnos(g)} para um colecionador, por ${B.fmt(c.v)}. Com o dinheiro comprou uma geladeira de duas portas. Na da direita, presa com o mesmo ímã, está a nota fiscal.`; },
  choices: [
    { t: (G, c) => `Comprar de volta · ${B.fmt(Math.round(c.v * 1.3))}`, fx: (G, c) => { const v = Math.round(c.v * 1.3), p = pega(c.p); B.npcCash(p, c.v * 0.6); if (!B.pay(v)) { voltou(GL(G), 'x'); return { t: `O colecionador pediu ${B.fmt(v)}, “pela história”. Você não tinha. Ele mandou uma foto, com moldura.` }; } voltou(GL(G), 'm'); hap(5); return { t: `Custou ${B.fmt(v)}: o colecionador cobrou trinta por cento a mais, “pela história”. O desenho está na sua geladeira, que é simples e tem uma porta só.`, c: 'good' }; } },
    { t: 'Perguntar pelo resto do dinheiro', fx: (G, c) => { const p = pega(c.p); voltou(GL(G), 'x'); B.npcCash(p, c.v * 0.6); return { t: `“Está gelando”, disse ${quem(p)}, e fechou a porta da esquerda com o quadril.` }; } },
    { t: 'Elogiar a geladeira', fx: (G, c) => { const p = pega(c.p); voltou(GL(G), 'x'); B.npcCash(p, c.v * 0.6); B.bond(p, 8); hap(4); return { t: `Faz gelo em cubo e em meia-lua. ${cap(quem(p))} mostrou os dois. “Você sempre teve talento”, disse, olhando para o gelo.`, c: 'good' }; } }
  ]
});
const quemPergunta = G => { const L = B.npcs(['neto', 'filho', 'enteado', 'sobrinho', 'conjuge', 'melhoramigo', 'amigo']).filter(p => !p.away && p.age >= 4 && !(p.rel === 'sobrinho' && B.sys.travel && B.sys.travel.born && B.sys.travel.born(G) !== G.country)), c = L.filter(p => p.age <= 11); return c[0] || L.find(p => p.rel === 'conjuge') || L[0] || null; };
cena({
  id: 'dz_pergunta', min: 45, max: 110, icon: '🖍️', dx: 'O que era o desenho', ilu: verPapel('vel'), quando: G => podeVoltar(G) && !GL(G).rp && ((GL(G).n | 0) === 1 || G.me.age >= 66) && !!quemPergunta(G) && !G.prison,
  setup: G => { const p = quemPergunta(G); if (!p) return null; const v = palpite(GL(G), ''); return { p: p.id, n: v.n, w: B.rand(0, 2), z: B.freshPick('dz_pz', [0, 1, 2, 3]) }; }, title: 'A pergunta',
  text: (G, c) => { const g = GL(G), p = pega(c.p), o = g.lu === 'm' ? 'na sua geladeira' : g.lu === 'w' ? 'na sua carteira' : ['no fundo de uma gaveta', 'dentro de um livro de receitas', 'numa caixa de sapato'][c.w], n = `Em ${X.ext(G.year - g.y)} anos, foi a primeira vez que a pergunta apareceu.`; return [
    `${cap(dosAnos(g))} estava ${o}. ${p.first} viu, chegou perto, virou a cabeça de lado e perguntou: “O que é?” ${n}`,
    `${p.first} procurava uma pilha e achou ${dosAnos(g)}, ${o}. Desistiu da pilha. “O que é isto aqui?” ${n}`,
    `Faltou luz. ${p.first} foi atrás de uma vela e voltou com ${dosAnos(g)}, que estava ${o}. Pôs perto da chama, com cuidado. “O que é?” ${n}`,
    `“Isto aqui é o quê?”, disse ${p.first}, e mostrou ${dosAnos(g)}, que estava ${o}. Você ia dizer o de sempre. Não existia o de sempre. ${n}`][c.z | 0]; },
  choices: [
    { t: 'Responder', cls: 'primary', fx: async (G, c) => {
      const g = GL(G), p = pega(c.p), q = await UI().ask('O que era?', g.b ? 'A folha em branco, para quem perguntou.' : 'Só você sabe.', '', { icon: '🖍️', max: 60, ok: 'Era isso', placeholder: g.b ? 'era para depois' : 'era…' }), r = String(q || '').replace(/\s+/g, ' ').replace(/^\s*era\s+/i, '').replace(/[.…\s]+$/, '').trim().slice(0, 60);
      if (B.G !== G || G.dead) return null; voltou(g); if (!r) { hap(4); return { t: `Você abriu a boca e não veio nada. “Tudo bem”, disse ${p.first}. “É bonito assim mesmo.”` }; } const A = B.freshPick('dz_pa', [`${p.first} olhou de novo, virou o papel, desvirou. “Ah. Dá para ver.”`, `${p.first} disse “claro”, como se fosse a única coisa que podia ser.`, `“E ninguém viu?”, perguntou ${p.first}. Você disse o que cada um tinha visto. Vocês riram até doer.`, `${p.first} pegou um lápis e escreveu atrás, com a data. Agora está escrito em algum lugar.`]);
      g.rp = r; hap(10); B.bond(p, 8); B.memory('Alguém perguntou o que era o desenho', '🖍️', p.id); return { t: `“Era ${r}”, você disse. ${A}`, c: 'good' }; } },
    { t: 'Devolver a pergunta', fx: (G, c) => { const g = GL(G), p = pega(c.p); voltou(g); g.rp = c.n; g.rq = p.first; hap(10); B.bond(p, 10); B.memory(`${p.first} acertou o que era o desenho`, '🖍️', p.id); return { t: B.freshPick('dz_pd', [`${p.first} pensou. “É ${c.n}.” Era exatamente isso. Você precisou sentar um pouco.`, `“É ${c.n}”, disse ${p.first}, sem pensar. Você esperou desde criança alguém dizer isso, e foi entre o arroz e a sobremesa.`, `${p.first} contou nos dedos o que não era. Sobrou uma coisa: “É ${c.n}”. Você disse que sim com a cabeça, porque a voz não veio.`]), c: 'good' }; } },
    { t: 'Dizer que não lembra', fx: (G, c) => { const g = GL(G), p = pega(c.p); voltou(g); hap(3); B.bond(p, 4); return { t: B.freshPick('dz_pn', [`“Eu também não lembro do que fiz ontem”, disse ${p.first}. Vocês ${B.gpar(p, 'dois', 'duas')} ficaram olhando para o papel até o almoço.`, `“Então a gente decide agora”, disse ${p.first}. Decidiram. Mudaram de ideia, desmudaram, e assim ficou.`, `${p.first} guardou onde estava e avisou: “Se lembrar, me liga. Qualquer hora.” Você lembrou às quatro e dez. Não ligou. Quase.`]) }; } }
  ]
});

// o espelho: uma criança sua mostra um desenho. Quem tem certeza absoluta, agora, é você
const mostra = G => B.npcs(['filho', 'neto', 'enteado']).filter(p => !p.away && p.age >= 4 && p.age <= 7)[0] || null;
const doGuri = (p, s) => Z.pinta('g', s, s % 3 ? 'bicho' : 'crescer', { fam: [{ a: p.age, g: p.g }] }).d;
cena({
  id: 'dz_espelho', min: 22, max: 95, icon: '🖍️', dx: 'O que é isso?', quando: G => !!GL(G) && !!mostra(G) && !G.prison, ilu: (G, c) => { const p = pega(c.p); return p ? `<div class="dz-cen">${Z.folha(doGuri(p, c.s), '', 2.2)}</div>` : ''; },
  setup: G => { const p = mostra(G); if (!p) return null; const s = Z.hash(p.id + G.year), m = Z.mede(doGuri(p, s)), L = X.VE.filter(v => !v.r && (!v.ok || X.mede[v.ok](m))), a = B.pick(L), b = B.pick(L.filter(v => v !== a)); return { p: p.id, s, a: a.n, b: b.n }; }, title: 'Vale uma resposta',
  text: (G, c) => X.ESP.t[c.s % 4](pega(c.p).first),
  choices: [
    { t: (G, c) => `“É ${c.a}”`, fx: (G, c) => { const p = pega(c.p); B.bond(p, 5); hap(4); return { t: B.freshPick('dz_ea', X.ESP.a)(p.first, ele(p)), c: 'good' }; } },
    { t: (G, c) => `“É ${c.b}”`, fx: (G, c) => { const p = pega(c.p); B.bond(p, 5); hap(4); return { t: B.freshPick('dz_eb', X.ESP.b)(p.first), c: 'good' }; } },
    { t: 'Perguntar o que é', fx: (G, c) => { const p = pega(c.p); B.bond(p, 10); hap(8); B.memory(`${p.first} desenhou você`, '🖍️', p.id); return { t: B.freshPick('dz_ec', X.ESP.c)(p.first), c: 'good' }; } }
  ]
});

// ======================================================================
// QUEM LEVA A SÉRIO
// ======================================================================
const OB = G => (G.dz && G.dz.ob) || [], x = G => (st(G).x = st(G).x || {}), obra = i => OB(B.G).find(o => o.i === i) || null, minhas = G => OB(G).filter(o => o.d && !o.hr), livre = G => G.me.age >= 18 && !G.prison && !B.away();
const agradece = (o, k = '46%') => `<div class="dz-cen">${Z.quadro(o, { w: k })}</div>`;
const livro = (G, o, extra) => {
  const p = B.parents().find(q => !q.away) || B.npcs(['avo', 'conjuge', 'irmao'])[0], c = Z.critico(G), L = []; if (p) L.push([X.LIVROF[['mae', 'pai'].includes(p.rel) ? (st(G).sm >> 2) % 4 : 2](G.me.g), B.first(p) + (p.rel === 'mae' ? ' (mãe)' : p.rel === 'pai' ? ' (pai)' : '')]);
  const us = new Set(); while (L.length < (p ? 4 : 3)) { const v = B.freshPick('dz_livro', X.LIVRO); if (us.has(v)) break; us.add(v); L.push([v[0].replace('{q}', o.n), v[1]]); } if (extra) L.push(extra); L.push(['', c[0] + ' (assinou e não escreveu nada)']);
  return `<div class="dz-li">${L.map(l => `<p>${l[0] ? esc(l[0]) + ' ' : ''}<i>${esc(l[1])}</i></p>`).join('')}</div>`;
};
cena({
  id: 'dz_expo', min: 18, max: 95, icon: '🖼️', dx: 'A primeira exposição', quando: G => livre(G) && !x(G).ex && minhas(G).filter(o => o.on !== 'd').length >= 3 && Z.mao(G) >= 14,
  ilu: (G, c) => agradece(obra(c.o) || minhas(G)[0]), setup: G => { const L = minhas(G).filter(o => o.on === 'g' || o.on === 'p').sort((a, b) => b.q - a.q); return L.length ? { o: L[0].i, w: B.rand(0, 3) } : null; }, title: 'Uma parede só para você',
  text: (G, c) => { const o = obra(c.o); return [`O café da esquina tirou o calendário da parede e ofereceu o espaço para os seus quadros, durante um mês.`, `A biblioteca do bairro tem um corredor que ninguém usa desde a enchente. Ofereceram o corredor para os seus quadros.`, `Um centro cultural ligou. Caiu uma exposição de selos e sobrou uma sala. A sala é sua por um mês.`, `O saguão do teatro está sem cartaz. Perguntaram se você tinha “alguma coisa de pendurar”.`][c.w] + ` “${o.n}” vai na entrada. A abertura é na quinta, às sete. Tem salgado.`; },
  choices: [
    { t: 'Ficar na porta, recebendo', fx: (G, c) => { const o = obra(c.o); x(G).ex = G.year; hap(8); B.fame(1); B.memory('Fez a primeira exposição', '🖼️'); const t = B.freshPick('dz_fp', ['Você explicou os quadros para todo mundo que entrou, inclusive para o entregador de gelo. O entregador ficou até o fim.', 'Entraram trinta e uma pessoas. Nove procuravam o banheiro, e você explicou os quadros para elas também, na volta. O entregador de gelo ficou até o fim.']); return { t, c: 'good', title: 'O livro de visitas', html: `<p>${t}</p>${livro(G, o, ['Vim entregar o gelo.', 'Jair'])}` }; } },
    { t: 'Fingir que é visitante', fx: (G, c) => { const o = obra(c.o), v = Z.paga(Z.redondo(B.price(Z.valor(G, o)))); x(G).ex = G.year; Object.assign(o, { on: 'v', lu: 'na casa de uma senhora que tem opinião', pr: v, py: G.year, tn: 'uma senhora' }); st(G).ve = (st(G).ve | 0) + 1; hap(7); B.fame(1); B.memory('Fez a primeira exposição', '🖼️'); const t = (B.astro(G) ? 'Você foi de boné, óculos escuros e cachecol. ' : '') + B.freshPick('dz_fv', [`Uma senhora parou do seu lado e confidenciou que quem pintou aquilo não sabe fazer mão. Você concordou e pôs as suas nos bolsos. Ela comprou “${o.n}” por ${B.fmt(v)}.`, `Uma senhora perguntou se você conhecia quem pintou. “De vista”, você disse. Ela achou o conjunto triste e comprou “${o.n}” por ${B.fmt(v)}, para tirar dali.`, `Você e uma senhora falaram mal de “${o.n}” por vinte minutos, com carinho. No fim ela pagou ${B.fmt(v)} e pediu a sua opinião sobre onde pendurar.`]); return { t, c: 'good', title: 'O livro de visitas', html: `<p>${esc(t)}</p>${livro(G, o, ['Falei com uma pessoa ótima, que também achou fraco.', 'Dalva'])}` }; } },
    { t: 'Dar uma volta e aparecer no fim', fx: (G, c) => { const o = obra(c.o); x(G).ex = G.year; hap(6); B.fame(1); B.memory('Fez a primeira exposição', '🖼️'); const t = 'Você andou dezesseis quarteirões e voltou na hora de fechar. Sobrou uma coxinha, embrulhada em guardanapo, com o seu nome.'; return { t, c: 'good', title: 'O livro de visitas', html: `<p>${t}</p>${livro(G, o)}` }; } }
  ]
});
// o leilão: do outro lado do telefone tem alguém da casa
const doTelefone = G => B.npcs(['mae', 'pai', 'conjuge', 'avo', 'irmao', 'filho', 'melhoramigo']).filter(p => !p.away && p.age >= 20 && (p.bond ?? 50) >= 40)[0] || null;
const noLeilao = G => OB(G).filter(o => o.on === 'v' && o.d && !o.hr && G.year - o.py >= 5).sort((a, b) => b.q - a.q)[0] || null;
const leilao = async (G, c, k) => {
  const o = obra(c.o), p = pega(c.p); let v = c.v, n = 0; x(G).le = G.year; B.fame(2); const passo = u => Z.redondo(u * 1.28);
  const perde = () => { Object.assign(o, { on: 'd', to: p.id, tn: p.first, lu: 'no melhor lugar da sala', py: G.year }); B.bond(p, 8); hap(6); return { t: `O telefone levou “${o.n}” por ${B.fmt(v)}. À noite tocou o seu. Era ${quem(p)}: “Comprei um quadro seu. ${n ? 'Tinha uma pessoa na sala levantando a plaquinha sem parar. Um horror.' : 'Ninguém mais quis. Povo sem gosto.'}” ${B.freshPick('dz_lt', ['Está no melhor lugar da sala.', 'Perguntou se você entregava.', 'Você perguntou de onde saiu o dinheiro. A ligação caiu.', 'Queria saber qual era o lado de cima.'])}`, c: 'good', title: 'Vendido', html: '' }; };
  if (k === 1) return perde();
  for (;;) {
    n++; v = passo(v); const falta = B.G.money < v; if (falta) { v = passo(v); const r = perde(); r.t = 'O lance passou do que você tem na conta, e você baixou a mão bem devagar, coçando a orelha. ' + r.t; return r; }
    const i = await UI().modal({ icon: '', title: `${B.fmt(v)}, na sala`, html: `${agradece(o, '34%')}<p>${esc([`A plaquinha é sua. O leiloeiro aponta para o canto: a moça do telefone cochicha, escuta, faz que sim. ${B.fmt(passo(v))}.`, `De novo o telefone. A moça tapa o bocal e ri de alguma coisa que ouviu. ${B.fmt(passo(v))}.`, `A sala vira a cabeça, como em jogo de tênis. O telefone não desiste. ${B.fmt(passo(v))}, e a moça pede um copo d’água.`, `“${B.fmt(passo(v))}”, diz a moça, e acrescenta que a pessoa do outro lado está perguntando se já acabou.`][Math.min(3, n - 1)])}</p>`, choices: [{ t: 'Levantar a plaquinha' }, { t: 'Baixar a mão' }] });
    if (B.G !== G || G.dead) return null; v = passo(v); if (i !== 0) return perde();
    if (n >= 4) { v = passo(v); if (!B.pay(v)) return perde(); Object.assign(o, { on: 'g' }); delete o.tn; hap(2); return { t: `O telefone desligou. “${o.n}” voltou para você por ${B.fmt(v)}. À noite ligou ${quem(p)}, com a voz murcha: “Perdi um quadro seu para uma pessoa sem coração.”`, title: 'Vendido', c: '' }; }
  }
};
cena({
  id: 'dz_leilao', min: 24, max: 95, icon: '🔨', dx: 'O leilão', quando: G => livre(G) && !x(G).le && !!noLeilao(G) && !!doTelefone(G) && ((G.fame || 0) >= 18 || (st(G).ve | 0) >= 3),
  ilu: (G, c) => agradece(obra(c.o)), setup: G => { const o = noLeilao(G), p = doTelefone(G); return o && p ? { o: o.i, p: p.id, v: Z.redondo(Math.max(B.price(Z.valor(G, o)) * 1.4, o.pr * 1.5)) } : null; }, title: 'Lote 14',
  text: (G, c) => { const o = obra(c.o); return `“${o.n}”, que você vendeu em ${o.py} por ${B.fmt(o.pr)}, vai a leilão hoje. Você entrou pela lateral, sentou no fundo e pegou uma plaquinha, só para ter o que fazer com as mãos. O lance inicial é de ${B.fmt(c.v)}. Alguém já ofereceu, por telefone.`; },
  choices: [{ t: 'Levantar a plaquinha', cls: 'primary', fx: (G, c) => leilao(G, c, 0) }, { t: 'Só assistir', fx: (G, c) => leilao(G, c, 1) }]
});
const FALS = [['Juvêncio Prates', 'm', 'setenta e um anos, professor aposentado de caligrafia'], ['Odete Marcondes', 'f', 'sessenta e oito anos, bordadeira'], ['Nivaldo Quirino', 'm', 'cinquenta e nove anos, letrista de caminhão']];
const paraFals = G => minhas(G).filter(o => { const m = Z.medidas(o); return m.n >= 5 && !m.branco; }).sort((a, b) => b.q - a.q)[0] || null;
const dupla = (o, inv) => { const a = Z.svg(o.d, { alt: '' }), b = Z.svg(Z.melhora(o.d), { alt: '' }), L = inv ? [b, a] : [a, b]; return `<div class="dz-du">${L.map((s, i) => `<div><span class="dz-q p">${s}</span><small>${i ? 'O da direita' : 'O da esquerda'}</small></div>`).join('')}</div>`; };
const aponta = async (G, c, k) => {
  const o = obra(c.o), f = FALS[c.f], certo = k === (c.i ? 1 : 0), fe = f[1] === 'f'; x(G).fa = G.year; x(G).fn = f[0];
  const t0 = k === 2 ? 'Você disse que os dois eram seus, de fases diferentes. O perito anotou “fases” e sublinhou.' : certo ? 'Você apontou o seu. “Tem certeza?”, perguntou o perito. “O outro é melhor.” E é: a linha não treme, os círculos fecham.' : 'Você apontou sem hesitar e defendeu a escolha por dez minutos: a firmeza, a infância, a luz. O perito respirou fundo. Era o falso.';
  const i = await UI().modal({ icon: '🔍', title: f[0], text: `${t0} Quem falsificou foi ${f[0]}, ${f[2]}. ${fe ? 'Ela' : 'Ele'} está na sala ao lado e pediu para lhe dizer que gosta muito do seu trabalho, “com umas ressalvas”.`, choices: [{ t: 'Denunciar' }, { t: `Contratar ${f[0].split(' ')[0]}` }, { t: 'Assinar embaixo do falso' }] });
  if (B.G !== G || G.dead) return null;
  if (i === 1) { B.skill('desenho', 7); hap(6); x(G).fc = 1; return { t: `${f[0]} agora fecha os seus círculos. Em troca, você atende o telefone, que é a parte de que ${fe ? 'ela' : 'ele'} não gosta. Você já aprendeu a fazer uma reta.`, icon: '🤝', c: 'good' }; }
  if (i === 2) { const v = Z.paga(Z.redondo(B.price(Z.valor(G, o)) * 1.6)); B.stat('karma', -4); return { t: `Você assinou o falso. A crítica viu nele “uma fase mais madura”, e saiu por ${B.fmt(v)}. ${f[0]} recebeu metade em bombons, a pedido.`, icon: '🖋️', c: 'good money' }; }
  B.stat('karma', 2); return { t: `${f[0]} foi condenad${fe ? 'a' : 'o'} a pintar o muro do fórum. Ficou tão bom que passou a ter visita guiada.`, icon: '⚖️' };
};
cena({
  id: 'dz_falso', min: 24, max: 95, icon: '🔍', dx: 'Dois quadros iguais', quando: G => livre(G) && !x(G).fa && !!paraFals(G) && ((st(G).ve | 0) >= 2 || (G.fame || 0) >= 30),
  ilu: (G, c) => dupla(obra(c.o), c.i), setup: G => { const o = paraFals(G); return o ? { o: o.i, i: B.rand(0, 1), f: B.rand(0, 2) } : null; }, title: 'Um dos dois é seu',
  text: (G, c) => `A galeria ligou, em voz baixa. Apareceram dois “${obra(c.o).n}”. Um é seu. O perito pôs os dois lado a lado e pediu para você apontar qual, por favor, sem demorar muito.`,
  choices: [{ t: 'O da esquerda', fx: (G, c) => aponta(G, c, 0) }, { t: 'O da direita', fx: (G, c) => aponta(G, c, 1) }, { t: 'Os dois são meus', fx: (G, c) => aponta(G, c, 2) }]
});
const torto = G => OB(G).filter(o => o.d && !o.vi && (o.on === 'v' || (o.on === 'd' && (p => p && p.alive && !p.away)(pega(o.to)))) && G.year - o.py >= 8 && !Z.medidas(o).branco).sort((a, b) => (b.on === 'd') - (a.on === 'd') || b.q - a.q)[0] || null;
cena({
  id: 'dz_virado', min: 18, max: 100, icon: '🙃', dx: 'O quadro de cabeça para baixo', quando: G => livre(G) && !x(G).vi && !!torto(G),
  ilu: (G, c) => `<div class="dz-cen">${Z.quadro(obra(c.o), { w: '50%', vira: 1 })}</div>`, setup: G => { const o = torto(G); return o ? { o: o.i } : null; }, title: 'Tem alguma coisa nesse quadro',
  text: (G, c) => { const o = obra(c.o), p = o.on === 'd' && pega(o.to), n = X.ext(G.year - o.py); return p ? `${p.rel === 'conjuge' ? `Você parou na frente do quadro que deu ${B.gp(p, 'ao seu marido', 'à sua esposa')}.` : `Você foi à casa ${de(p)}.`} “${o.n}” está ${o.lu}, de cabeça para baixo. Pela marca na parede, faz ${n} anos.` : `Você foi resolver outra coisa e deu de cara com “${o.n}”, ${o.lu}. Está de cabeça para baixo. Pela marca na parede, faz ${n} anos.`; },
  choices: [
    { t: 'Contar', fx: (G, c) => { const o = obra(c.o), p = o.on === 'd' && pega(o.to); x(G).vi = G.year; o.vi = 1; hap(3); const q = p ? p.first : 'a pessoa responsável'; return { t: B.freshPick('dz_vc', [`Desviraram o quadro, deram dois passos para trás e olharam. “Assim perde um pouco”, disse ${q}. Viraram de novo.`, `“Eu sei”, disse ${q}, baixinho. “Descobri no segundo ano. Mas aí eu já gostava.” O quadro ficou como estava.`, `“Então o de vocês está errado”, disse ${q}, e mostrou o prego. O prego estava no lugar certo. Você não soube responder ao prego.`]) }; } },
    { t: 'Elogiar a montagem', fx: (G, c) => { const o = obra(c.o), p = o.on === 'd' && pega(o.to), m = Z.medidas(o); x(G).vi = G.year; o.vi = 1; hap(5); if (p) B.bond(p, 4); return { t: `${p ? p.first : 'A pessoa responsável'} contou que todo mundo pergunta o que é aquilo ${m.cima > 0.5 ? 'embaixo' : 'em cima'}. “Eu digo que é ${m.cima > 0.5 ? 'o chão' : 'o teto'}.” Você achou uma boa leitura.` }; } },
    { t: 'Virar quando ninguém olhar', fx: (G, c) => { const o = obra(c.o), p = o.on === 'd' && pega(o.to); x(G).vi = G.year; o.vi = 1; hap(4); return { t: `Você virou. Duas semanas depois chegou a notícia, com alarme: ${p ? `alguém tinha entrado na casa ${de(p)}, mexido no quadro e não levado nada` : 'alguém tinha mexido no quadro, e ia ter câmera'}. Já estava tudo “no lugar”.` }; } }
  ]
});

// ======================================================================
// A IMAGEM DENTRO DO CARTÃO, E A VAGA
// ======================================================================
const ilustra = (G, def) => { const f = def && def.ev && ILU[def.ev]; if (f && !def.html) { try { const h = f(G, def.ctx || {}); if (h) { def.html = `${h}<p class="dz-pg">${esc(def.text || '')}</p>`; def.icon = ''; } } catch (e) { console.error('ateliê popup', e); } } };
{ const pop0 = B.popup; B.popup = function (def) { ilustra(B.G, def); return pop0.apply(this, arguments); }; }
// o cartão que ficou sem resposta volta com o desenho
if (B.restoreQueue) { const rq0 = B.restoreQueue; B.restoreQueue = function (G) { const r = rq0.apply(this, arguments); if (G && G === B.G) for (const d of G._queue || []) ilustra(G, d); return r; }; }
const MORNO = /^(rz|a|pt|md|ya|ol|hol|sc|k|gr|es|p|ph|sn|fz|w)_/, URG = { dz_carteira: 1, dz_velorio: 1, dz_geladeira: 1 };
const prontas = Z.prontas = G => Object.keys(CENA).filter(id => { const d = CENA[id]; if (G.evDone[id] != null || G.me.age < d.min || G.me.age > d.max || G.prison) return false; try { return !!d.quando(G); } catch (e) { console.error('ateliê', id, e); return false; } });
const chance = (G, id) => { const s = st(G); if (id === 'dz_geladeira') return G.me.age === 5 ? 0.45 : 1; if (URG[id]) return 0.85; if (id === 'dz_pergunta') return G.me.age >= 70 ? 0.6 : 0.3; if (/dz_(expo|leilao|falso|vendeu)/.test(id)) return 0.4; if (id === 'dz_virado') return 0.2; if (id === 'dz_espelho') return 0.06; return G.year - s.gl.y > 34 ? 0.2 : 0.07; };
const ev = {}; let dentro = false;
const fire0 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (!dentro && e && e.choices && !force && !e.chain && G && G.me && G.me.age >= 5 && !G.dead && !B.away() && (e.p == null || e.p <= 0.3) && MORNO.test(e.id) && !/_[2-9]$/.test(e.id)) {
    try {
      const s = G.dz, folga = s && s.uc != null ? G.year - s.uc : 99, L = G.me.age < 8 || (s && folga >= 3) ? prontas(G) : [];
      if (L.length) { const U = L.filter(id => URG[id]), id = U[0] || B.pickW(L, id => chance(G, id)); if (B.chance(chance(G, id))) { const z = ev[id] || (ev[id] = B.EVENTS.find(q => q.id === id)); dentro = true; let ok = false; try { ok = fire0.call(B, z, true); } finally { dentro = false; } if (ok) { st(G).uc = G.year; return true; } } }
    } catch (er) { dentro = false; console.error('ateliê vaga', er); }
  }
  return fire0.apply(this, arguments);
};
})();
