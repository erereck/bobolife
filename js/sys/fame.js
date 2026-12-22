/* BoboLife — fama e redes sociais (Bobogram) */
'use strict';
(function () {
const B = window.B;
const F = B.sys.fame = {};
const UI = () => B.ui;

F.fameFromFollowers = f => f < 1000 ? 0 : B.clamp(Math.round(Math.log10(f) * 15 - 40));
F.grow = (mult = 1) => {
  const G = B.G, me = G.me, f = G.followers || 0;
  // conta pequena cresce rápido em proporção; acima de 100 mil a taxa vai encolhendo (e cada post tem teto)
  const shrink = f > 1e5 ? Math.max(0.12, 1 - Math.log10(f / 1e5) * 0.3) : 1;
  const base = Math.max(20, f * B.randf(0.02, 0.12) * shrink);
  let g = base * (0.5 + me.look / 100) * mult * (B.trait('fotogenico') ? 1.6 : 1) * (B.trait('carismatico') ? 1.2 : 1) * (1 + G.fame / 60);
  return Math.round(Math.min(g * B.randf(0.6, 1.6), Math.max(5e6, f * 0.02)));
};
// aplica o ganho e devolve o que REALMENTE entrou (perto do teto de 500 mi quase nada entra)
F.gain = g => { const G = B.G, f0 = G.followers || 0; B.followers(g); const d = (G.followers || 0) - f0; return { d, tiny: d < 1 || (f0 > B.FOLLOW_CAP * 0.6 && d < f0 * 0.01) }; };
const teto = d => d >= 1 ? `Só +${B.short(d)} seguidores: seu público já está no teto.` : 'Seu público já está no teto: quem tinha que te seguir já segue.';
B.on('year', G => {
  if (!G.social) {
    if (G.fame > 0) G.fame = Math.max(0, G.fame - 1);
    // famoso sem conta: a assessoria mantém uma "conta oficial" e os seguidores acompanham a fama
    const aud0 = B.fameAudience(G.fame);
    if (G.fame >= 40 && (G.followers || 0) < aud0 * 0.7 && !G.prison) {
      B.followers(Math.round((aud0 - (G.followers || 0)) * B.randf(0.25, 0.45)));
      if (!G.flags.contaOficial) { G.flags.contaOficial = true; B.log('Sua assessoria abriu uma conta oficial no Bobogram em seu nome. Você nem sabe a senha.'); }
    }
    return;
  }
  const S = G.social;
  // crescimento/queda passiva
  const drift = Math.round(G.followers * B.randf(-0.08, 0.06));
  B.followers(drift);
  // publis
  if (G.followers >= 20000 && !G.prison && !(G.space && G.space.away)) { // marca nenhuma fecha publi com quem está preso ou em Marte
    const f = G.followers, base = Math.min(f, 1e6) * 0.1 + Math.max(0, Math.min(f, 5e7) - 1e6) * 0.03 + Math.max(0, f - 5e7) * 0.01;
    const v = Math.round(B.price(base * (S.verified ? 1.5 : 1)));
    B.earn(v); S.lastPubli = v; // publis: renda tributável
    if (v > B.price(5000)) { // notícia no primeiro ano e quando muda muito; no resto, linha de cor
      const real = v / (G.cpi || 1), novo = !S.pbLog || Math.abs(real / S.pbLog - 1) > 0.35, t = `Você faturou ${B.fmt(v)} com publis no Bobogram este ano.`;
      if (novo) { S.pbLog = Math.round(real); B.log(t, 'good'); } else B.cor({ k: 'publi', p: 1, fn: () => ({ t, c: 'good' }) });
    }
  }
  // quem é famoso por outra coisa ganha seguidores naturalmente
  const aud = B.fameAudience(G.fame);
  if (G.fame >= 20 && G.followers < aud * 0.7) B.followers(Math.round((aud - G.followers) * B.randf(0.25, 0.45)));
  const target = F.fameFromFollowers(G.followers);
  if (G.fame < target) B.fame(Math.min(6, target - G.fame));
  else if (G.fame > target + 25 && !B.famousElsewhere(G) && B.chance(0.5)) B.fame(-B.rand(1, 3));
  if (G.followers >= 1e6 && !G.flags.million) { G.flags.million = true; B.memory('1 milhão de seguidores', '📱'); B.log('Você bateu 1 MILHÃO de seguidores! 🎉', 'good big'); }
  // paparazzi / fãs
  if (G.fame >= 50 && B.chance(0.15)) B.log(B.pick(['Um paparazzo te fotografou comendo coxinha. Virou capa de site de fofoca.', 'Uma fã chorou ao te ver no shopping.', 'Seu nome entrou nos assuntos do momento por 2 horas.', 'Fizeram um meme com a sua cara. Você virou figurinha de zap.']));
}, 75);

F.view = () => {
  const G = B.G, S = G.social;
  if (G.me.age < 13) return { title: 'Redes sociais', items: [{ empty: 'O Bobogram só aceita maiores de 13 anos (oficialmente).' }] };
  if (!S) return { title: 'Bobogram', items: [{ note: 'A rede social dos bobos. Poste, viralize, fique famos' + B.o() + ' — ou seja cancelad' + B.o() + '.' }, { icon: '📱', t: 'Criar conta no Bobogram', hot: true, fn: () => UI().act(() => { const had = G.followers || 0; G.social = { posts: 0, verified: false }; if (had > 1000) return { t: `${G.fame >= 25 ? 'Você assumiu a conta oficial que sua assessoria cuidava' : 'Você recuperou uma conta antiga, esquecida desde a escola'}: ${B.short(had)} seguidores te esperando (a senha era 123456).`, icon: '📱', c: 'good' }; B.followers(B.rand(15, 120) + (G.fame >= 20 ? Math.round(B.fameAudience(G.fame) * B.randf(0.1, 0.25)) : 0)); return { t: `Você criou sua conta @${(G.me.first + G.me.last).toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').slice(0, 14)}${B.rand(1, 99)}. Seus primeiros seguidores: família e bots.`, icon: '📱', c: 'good' }; }) }] };
  return {
    title: 'Bobogram',
    top: `<div class="prof"><div class="pa">${B.avatar(G.me)}</div><div><h4>${B.short(G.followers)} seguidores ${S.verified ? '✅' : ''}</h4><p>${S.posts} publicações · fama ${G.fame}%</p>${S.lastPubli ? `<p>Publis no último ano: ${B.fmt(S.lastPubli)}</p>` : ''}</div></div>`,
    items: [
      { icon: '🤳', t: 'Postar uma selfie', s: 'Aparência conta muito', fn: () => UI().act(() => F.post('selfie')) },
      { icon: '💃', t: 'Postar dancinha viral', s: 'Dança ajuda', fn: () => UI().act(() => F.post('dance')) },
      { icon: '🍝', t: 'Postar receita', s: 'Culinária ajuda', fn: () => UI().act(() => F.post('food')) },
      { icon: '🎥', t: 'Fazer uma live', s: 'Carisma conta', fn: () => UI().act(() => F.post('live')) },
      { icon: '🌶️', t: 'Postar uma polêmica', s: 'Viraliza... ou cancela', fn: () => UI().act(F.drama) },
      { icon: '🤝', t: 'Collab com famoso', s: 'Requer 50 mil seguidores', dis: G.followers < 50000, fn: () => UI().act(F.collab) },
      { icon: '🤖', t: 'Comprar seguidores', s: B.fmt(B.price(2000)) + ' por 10 mil bots', fn: () => UI().act(F.buy) },
      { icon: '✅', t: 'Pedir verificação', s: 'Requer 100 mil seguidores', dis: G.followers < 100000 || S.verified, fn: () => UI().act(F.verify) },
      { icon: '🗑️', t: 'Excluir conta', fn: () => UI().act(async () => { if (!await UI().confirm('Excluir conta?', 'Você vai perder todos os seguidores.', 'Excluir', 'Cancelar', '🗑️')) return null; G.social = null; G.followers = 0; return { t: 'Você excluiu sua conta e foi tocar grama. Paz.', icon: '🌱' }; }) }
    ]
  };
};
F.post = kind => {
  const G = B.G, S = G.social;
  if (!B.limit('post', 4)) return { t: 'Você já postou demais este ano. O algoritmo te deu shadowban.', icon: '👻' };
  S.posts++;
  let m = 1;
  if (kind === 'dance') m += B.skill('danca') / 50; if (kind === 'food') m += B.skill('culinaria') / 60; if (kind === 'live') m += (B.trait('carismatico') ? 0.6 : 0) - (B.trait('timido') ? 0.4 : 0);
  if (kind === 'dance') B.skill('danca', 2);
  let g = F.grow(m);
  if (B.chance(0.06 + (B.trait('sortudo') ? 0.04 : 0))) { g = Math.min(g * B.rand(8, 30) + B.rand(5000, 50000), Math.max(5e6, (G.followers || 0) * 0.1)); const r = F.gain(g); B.fame(4); B.setFlag('viral'); if (r.tiny) return { t: `Seu post bombou, mas ${teto(r.d).charAt(0).toLowerCase() + teto(r.d).slice(1)}`, icon: '📱', c: 'good' }; return { t: `VIRALIZOU! 🚀 Seu post bombou e você ganhou ${B.short(r.d)} seguidores!`, icon: '🚀', c: 'good big' }; }
  const r = F.gain(g); B.stat('hap', 2);
  const lines = { selfie: 'Você postou uma selfie com filtro de cachorrinho.', dance: 'Você postou uma dancinha. Errou o passo, mas o povo amou.', food: 'Você postou uma receita de macarrão instantâneo gourmet.', live: 'Você fez uma live de 3 horas falando sobre nada.' };
  return { t: `${lines[kind]} ${r.tiny ? teto(r.d) : '+' + B.short(r.d) + ' seguidores.'}`, icon: '📱', c: 'good', toast: false };
};
F.drama = () => {
  const G = B.G;
  if (!B.limit('drama', 1)) return { t: 'Uma polêmica por ano já é muito.', icon: '🌶️' };
  const topic = B.pick(['disse que pizza com ketchup é aceitável', 'criticou o cantor mais amado do país', 'defendeu que biscoito é o nome certo', 'disse que não gosta de praia', 'falou mal do Carnaval', 'opinou sobre o Bobo Brother Brasil']);
  if (B.chance(0.45)) { const r = F.gain(F.grow(4) + B.rand(2000, 20000)); B.fame(3); if (r.tiny) return { t: `Você ${topic}. Rendeu discussão, mas ${teto(r.d).charAt(0).toLowerCase() + teto(r.d).slice(1)}`, icon: '🔥', c: 'good' }; return { t: `Você ${topic}. Virou debate nacional! +${B.short(r.d)} seguidores.`, icon: '🔥', c: 'good' }; }
  const lost = Math.round(G.followers * B.randf(0.04, 0.1)); B.followers(-lost); B.stat('hap', -12); B.fame(-3); B.incFlag('canceled');
  return { t: `Você ${topic} e foi CANCELAD${B.o().toUpperCase()}. 💀 Perdeu ${B.short(lost)} seguidores e ganhou um apelido horrível.`, icon: '💀', c: 'bad big' };
};
F.collab = () => {
  if (!B.limit('collab', 1)) return { t: 'Os famosos não respondem sua DM duas vezes no ano.', icon: '📩' };
  const who = B.pick(['MC Bobolinha', 'o craque Juninho Bobó', 'o comediante Zé Risada', 'o streamer Gordão do Chat', 'a blogueira Bia Glow', 'o rapper Lil Bobo']);
  if (B.chance(0.55)) { const r = F.gain(F.grow(3) + B.rand(10000, 80000)); B.fame(4); return { t: `Você fez collab com ${who}! ${r.tiny ? teto(r.d) : '+' + B.short(r.d) + ' seguidores.'}`, icon: '🤝', c: 'good' }; }
  return { t: `${B.cap(who)} visualizou sua proposta de collab e não respondeu.`, icon: '📩', c: 'bad' };
};
F.buy = () => {
  if (!B.limit('buyfol', 1)) return { t: 'O vendedor de bots sumiu até o ano que vem.', icon: '🤖' };
  const c = B.price(2000); if (!B.pay(c)) return { t: 'Sem dinheiro.', icon: '💸' };
  if (B.chance(0.15)) { B.followers(-Math.round(B.G.followers * 0.3)); return { t: 'O Bobogram detectou seus seguidores falsos e apagou um monte de contas. Vexame.', icon: '🤖', c: 'bad' }; }
  B.followers(10000); B.stat('karma', -1); return { t: 'Você comprou 10 mil seguidores. Todos se chamam "user8273645".', icon: '🤖' };
};
F.verify = () => {
  if (!B.limit('verify', 1)) return { t: 'Pedido já enviado este ano.', icon: '⏳' };
  if (B.chance(0.5 + B.G.fame / 200)) { B.G.social.verified = true; B.memory('Ganhou o selo de verificado', '✅'); return { t: 'Você ganhou o selo azul ✅! Agora você é alguém (na internet).', icon: '✅', c: 'good' }; }
  return { t: 'Pedido de verificação negado. "Não é de interesse público."', icon: '❌', c: 'bad' };
};
})();
