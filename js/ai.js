/* BoboLife — IA: eventos únicos e biografia póstuma escritos pelo Claude (quando disponível) */
'use strict';
(function () {
const B = window.B;
const AI = B.ai = { available: false, ready: false, next: null, busy: false, backoff: 0 };

let tries = 0;
const init = async () => {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') { if (++tries < 20) setTimeout(init, 500); return; }
    const s = await window.claude.use('sample');
    if (!s) return;
    AI.sample = s; AI.available = true; AI.ready = true;
    if (B.meta.settings.ai) AI.warm();
  } catch (e) { }
};
setTimeout(init, 0);

const ctx = G => {
  const me = G.me, pt = B.partner();
  const recent = G.log.slice(-3).flatMap(b => b.items.map(i => i.t)).slice(-6);
  return [
    `Nome: ${B.name(me)}, ${me.g === 'f' ? 'mulher' : 'homem'}, ${me.age} anos, mora em ${G.city} (${B.COUNTRIES[G.country].name}), ano ${G.year}.`,
    `Situação: ${B.ui.status()}. Dinheiro: ${B.fmt(G.money)}. Felicidade ${me.hap}%, saúde ${me.hea}%, inteligência ${me.int}%, aparência ${me.look}%.`,
    `Traços: ${me.traits.map(t => B.TRAITS[t].name).join(', ')}.`,
    pt ? `Relacionamento: ${B.relName(pt).toLowerCase()} ${pt.first}.` : 'Solteir' + B.o() + '.',
    `Filhos: ${B.kids().length}. Fama: ${G.fame}%.${G.prison ? ' Está na prisão.' : ''}`,
    recent.length ? `Acontecimentos recentes: ${recent.join(' | ')}` : ''
  ].join('\n');
};

AI.warm = async () => {
  const G = B.G;
  if (!AI.ready || AI.busy || AI.next || !G || G.dead || Date.now() < AI.backoff) return;
  AI.busy = true;
  const prompt = `Você escreve eventos para o BoboLife, um simulador de vida em português do Brasil com humor leve e brasileiro (nada explícito, nada pesado, sem marcas ou pessoas reais).
Crie UM evento inédito, específico e engraçado que poderia acontecer no próximo ano desta pessoa:
${ctx(G)}

Responda só com JSON neste formato:
{"title":"título curto","icon":"um emoji","text":"situação em 1 ou 2 frases, falando com a pessoa como 'você'","choices":[{"t":"opção curta","result":"o que aconteceu, 1 frase","effects":{"hap":0,"hea":0,"int":0,"look":0,"money":0,"karma":0}}]}
Regras: 2 ou 3 opções; efeitos inteiros entre -15 e 15 (money em reais entre -20000 e 20000, coerente com a renda); resultados variados (nem toda opção é boa).`;
  try {
    const v = await AI.sample.json(prompt, { modelTier: 'quick' });
    if (v && v.title && v.text && Array.isArray(v.choices) && v.choices.length >= 2) { AI.next = v; AI.age = G.me.age; }
  } catch (e) {
    if (e && e.code === 'not_granted') { AI.ready = false; B.meta.settings.ai = false; B.saveMeta(); }
    else if (e && e.code === 'rate_limited') AI.backoff = Date.now() + 120000;
  } finally { AI.busy = false; }
};

const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
B.on('afterYear', G => {
  if (!B.meta.settings.ai || !AI.ready) return;
  if (AI.next && G.me.age >= 4 && !G.dead && B.chance(0.45)) {
    const e = AI.next; AI.next = null;
    B.popup({
      icon: String(e.icon || '✨').slice(0, 4), title: '✨ ' + String(e.title).slice(0, 60), text: String(e.text).slice(0, 400),
      choices: e.choices.slice(0, 3).map(c => ({
        t: String(c.t || 'Ok').slice(0, 60),
        fx: () => {
          const ef = c.effects || {};
          ['hap', 'hea', 'int', 'look'].forEach(k => { const d = clampN(ef[k], -15, 15); if (d) B.stat(k, d); });
          const k = clampN(ef.karma, -15, 15); if (k) B.karma(k);
          let m = B.price(clampN(ef.money, -20000, 20000)); if (m < 0) m = -Math.min(-m, Math.max(0, B.G.money)); if (m) B.money(m);
          const good = (+ef.hap || 0) + (+ef.hea || 0) + (+ef.money || 0) / 2000 >= 0;
          return { t: String(c.result || 'E a vida seguiu.').slice(0, 300), c: good ? 'good' : 'bad' };
        }
      }))
    });
  }
  if (!AI.next) setTimeout(AI.warm, 50);
}, 97);

AI.biography = async (G, el, btn) => {
  if (!AI.ready) return;
  btn.disabled = true; btn.textContent = '✨ Escrevendo...';
  el.hidden = false; el.textContent = 'Pensando na sua vida...';
  const moments = G.moments.map(m => `${m.age} anos: ${m.t}`).join('; ');
  const prompt = `Escreva o obituário de um personagem do BoboLife (simulador de vida brasileiro), em português do Brasil, em tom de crônica bem-humorada e carinhosa, como um jornal de bairro. 130 a 180 palavras, 2 ou 3 parágrafos, sem títulos nem markdown. Não invente fatos grandes que não estejam abaixo; pode enfeitar detalhes pequenos.
Nome: ${B.name(G.me)} (${G.me.g === 'f' ? 'mulher' : 'homem'}), ${G.birthYear}–${G.year}, morreu aos ${G.me.age} anos de ${G.dead.cause}.
Título da vida: ${G._title}. Cidade: ${G.city}. Patrimônio final: ${B.fmt(B.netWorth())}. Traços: ${G.me.traits.map(t => B.TRAITS[t].name).join(', ')}.
Filhos: ${G.flags.kids || 0}. Casamentos: ${G.flags.marriages || 0}. Fama: ${G.fame}%. Condenações: ${G.record.length}.
Momentos marcantes: ${moments || 'uma vida discreta'}.`;
  try {
    const r = await AI.sample(prompt, { modelTier: 'default', onText: ({ text }) => { el.textContent = text; } });
    el.textContent = r.text;
    btn.textContent = '✨ Biografia escrita';
  } catch (e) {
    el.textContent = e && e.code === 'not_granted' ? 'A IA não foi autorizada nesta visualização.' : 'Não foi possível escrever agora. Tente de novo em instantes.';
    btn.disabled = false; btn.textContent = '✨ Tentar de novo';
  }
};
})();
