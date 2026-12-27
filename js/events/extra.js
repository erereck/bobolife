/* BoboLife — eventos por profissão, faculdade, pets, fama e carreiras especiais */
'use strict';
(function () {
const B = window.B;
const cat = G => { const d = G.job && B.jobDef(G.job.id); return d ? d.cat : ''; };
const consultorio = G => !!G.job && /^(cuidador_idosos|agente_saude|dermatologista|psiquiatra|dentista|farmaceutico|veterinario|nutricionista|psicologo|personal_trainer)$/.test(G.job.id);
const perf = d => { const j = B.G.job; if (j) j.perf = B.clamp(j.perf + d); };
const C = () => B.G.career || {};
// menor de idade: contrato e cachê passam pelos pais (o core já guarda parte na poupança)
const kidNota = () => (B.age() < 18 ? ' (Como você é menor de idade, ' + B.quemCria('assinou tudo e guardou', 'assinaram tudo e guardaram') + ' boa parte na poupança.)' : '');

// ---------- profissões ----------
B.ev({ id: 'x_plantao', min: 20, max: 75, p: 0.18, once: false, cond: G => cat(G) === 'Saúde', icon: '🚑', title: 'Plantão caótico',
  text: 'Plantão de 24 horas. Chegou um paciente que engoliu um controle remoto "sem querer".',
  choices: [
    { t: 'Resolver com calma e técnica', fx: G => { perf(6); B.stat('hea', -2); return { t: consultorio(G) ? 'Você chamou a ambulância e segurou a mão dele até ela chegar. No caminho, ele mudou de canal duas vezes.' : 'Você salvou o paciente e o controle. Ele já está zapeando de novo.', c: 'good' }; } },
    { t: 'Chamar o especialista', fx: () => { perf(1); return 'O especialista chegou 3 horas depois, mas resolveu. Ninguém morreu, todo mundo cansou.'; } },
    { t: 'Fingir que é fim de turno', fx: () => { perf(-8); B.stat('karma', -3); return { t: 'O chefe da equipe viu você saindo de fininho. Advertência na sua ficha funcional.', c: 'bad' }; } }
  ] });
B.ev({ id: 'x_bug_producao', min: 18, max: 70, p: 0.18, once: false, cond: G => cat(G) === 'Tecnologia', icon: '🐛', title: 'Bug em produção',
  text: 'Sexta-feira, 17h55. O sistema da empresa caiu inteiro e todo mundo está olhando para você.',
  choices: [
    { t: 'Virar a noite consertando', fx: () => { perf(8); B.stat('hea', -4); B.skill('programacao', 3); return { t: 'Às 4h da manhã você achou o problema: um ponto e vírgula. Herói da empresa!', c: 'good' }; } },
    { t: 'Culpar o estagiário', fx: () => { perf(2); B.stat('karma', -5); return 'O estagiário chorou no banheiro. O bug continua lá, agora com nome.'; } },
    { t: '"Na minha máquina funciona"', fx: () => { perf(-6); return { t: 'A frase mais perigosa da tecnologia. O CTO não achou graça.', c: 'bad' }; } }
  ] });
B.ev({ id: 'x_caso_famoso', min: 24, max: 80, p: 0.15, once: false, cond: G => cat(G) === 'Jurídico', icon: '⚖️', title: 'Caso famoso',
  text: 'Um cliente milionário quer que você defenda o papagaio dele, acusado de xingar o síndico. Vai ter imprensa.',
  choices: [
    { t: 'Aceitar o caso', fx: () => { if (B.chance(0.55 + B.me().int / 300)) { perf(10); B.fame(3); B.money(B.price(40000)); return { t: 'Você provou que o papagaio só repetia o que ouvia do próprio síndico. Vitória histórica!', c: 'good' }; } perf(-4); B.fame(1); return { t: 'O papagaio foi condenado a aulas de etiqueta. Você virou meme jurídico.', c: 'bad' }; } },
    { t: 'Recusar com elegância', fx: () => 'Você recusou. O papagaio te xingou na saída.' }
  ] });
B.ev({ id: 'x_perseguicao', min: 18, max: 65, p: 0.16, once: false, cond: G => cat(G) === 'Segurança', icon: '🚓', title: 'Perseguição',
  text: 'Um suspeito saiu correndo no meio da feira levando uma melancia roubada.',
  choices: [
    { t: 'Correr atrás', fx: () => { if (B.chance(0.6 + B.me().hea / 400)) { perf(8); B.fame(1); return { t: 'Você pulou uma barraca de pastel e pegou o ladrão. A melancia sobreviveu. Virou vídeo viral.', c: 'good' }; } B.stat('hea', -6); return { t: 'Você escorregou numa casca de banana. O ladrão e a melancia sumiram.', c: 'bad' }; } },
    { t: 'Pedir reforço pelo rádio', fx: () => { perf(2); return 'O reforço chegou quando o ladrão já estava em casa fazendo suco.'; } }
  ] });
B.ev({ id: 'x_aluno', min: 21, max: 75, p: 0.16, once: false, cond: G => cat(G) === 'Educação', icon: '🍎', title: 'O aluno impossível',
  text: 'Tem um aluno que questiona tudo, até a existência do número 7.',
  choices: [
    { t: 'Usar a curiosidade a favor', fx: () => { perf(6); B.stat('hap', 4); return { t: 'O aluno virou o melhor da turma e anos depois te agradeceu num discurso de formatura.', c: 'good' }; } },
    { t: 'Mandar para a coordenação', fx: () => { perf(-1); return 'A coordenadora devolveu o aluno com um bilhete: "boa sorte".'; } }
  ] });
B.ev({ id: 'x_cliente_chato', min: 16, max: 75, p: 0.15, once: false, cond: G => ['Comércio', 'Gastronomia', 'Meio período', 'Beleza'].includes(cat(G)), icon: '😤', title: 'Cliente difícil',
  setup: G => { const id = (G.job || {}).id, k = id === 'professor_particular' ? 'aula' : !B.temFirma(G) ? 'rua' : cat(G) === 'Beleza' ? 'beleza' : cat(G) === 'Gastronomia' || /barista|sorveteria|mcbobos|buffet/.test(id || '') ? 'cafe' : cat(G) === 'Comércio' || /empacotador|repositor/.test(id || '') ? 'loja' : 'rua'; return { k }; },
  text: (G, c) => ({
    aula: '"Eu quero falar com o gerente!", disse a mãe de um aluno. O menino tirou 9,5, e ela quer saber onde foi parar o meio ponto.',
    beleza: '"Eu quero falar com o gerente!", gritou alguém na cadeira. O cabelo ficou curto. Curto era o pedido.',
    cafe: '"Eu quero falar com o gerente!", gritou um cliente, porque o café estava "molhado demais".',
    loja: '"Eu quero falar com o gerente!", gritou um cliente. A promoção de ontem acabou ontem, e ele considera isso pessoal.',
    rua: '"Eu quero falar com o gerente!", gritou um cliente. Você olhou em volta. Não tem gerente. Nunca teve.'
  }[c.k]),
  choices: [
    { t: 'Sorrir e resolver', fx: (G, c) => { perf(5); B.stat('hap', -2); return { t: { aula: 'Você mostrou a prova: o meio ponto era de uma vírgula. Ela pediu desculpa e uma aula extra de vírgula.', beleza: 'Você ofereceu um cafezinho e um espelho melhor. No espelho melhor, ficou ótimo.', cafe: 'Você trocou o café, deu um biscoito e ele saiu elogiando você no Bobogram.', loja: 'Você achou um cupom vencido no mesmo dia que ele. Os dois se deram bem, e o cliente voltou na outra semana.', rua: 'Você pediu licença, virou de costas, virou de novo e disse "pois não?" com voz de gerente. Funcionou.' }[c.k], c: 'good' }; } },
    { t: (G, c) => c.k === 'rua' || c.k === 'aula' ? 'Dizer que o gerente está em reunião' : 'Chamar o gerente de verdade', fx: (G, c) => ({ aula: 'A mãe esperou vinte minutos pelo gerente da sua sala de jantar. Depois elogiou o sofá e foi embora.', beleza: 'O gerente apareceu, olhou o cabelo, olhou a foto que veio de modelo e disse: "a foto é de um cachorro".', cafe: 'O gerente apareceu, ouviu tudo e disse: "o café é molhado mesmo, senhor".', loja: 'O gerente apareceu, ouviu tudo e ofereceu a promoção de amanhã. O cliente voltou para casa para esperar.', rua: 'O cliente disse que esperava. Esperou quarenta minutos. Vocês acabaram conversando sobre o time.' })[c.k] },
    { t: 'Responder à altura', fx: () => { perf(-7); B.stat('hap', 5); return { t: B.temFirma() ? 'Você lavou a alma, mas levou uma advertência.' : 'Você lavou a alma e perdeu a freguesia. Na outra semana, a pessoa voltou com um primo.', c: 'bad' }; } }
  ] });
B.ev({ id: 'x_reuniao', min: 18, max: 75, p: 0.12, once: false, cond: G => ['Escritório', 'Finanças', 'Tecnologia', 'Comunicação', 'Engenharia'].includes(cat(G)), icon: '📊',
  fx: () => { perf(B.rand(-2, 2)); return B.pick(['Você participou de uma reunião de 3 horas para decidir a data da próxima reunião.', 'Seu chefe falou "sinergia" 14 vezes numa única apresentação. Você contou.', 'Você deixou o microfone aberto na call e todos ouviram você cantando pagode.', 'O ar-condicionado do escritório foi ajustado para "Polo Norte". Você trabalhou de cachecol.']); } });
B.ev({ id: 'x_obra', min: 16, max: 70, p: 0.14, once: false, cond: G => ['Construção', 'Serviços gerais', 'Indústria', 'Campo'].includes(cat(G)) && (G.fame || 0) < 50, icon: '🧱', dx: G => (cat(G) === 'Construção' ? 'Dia puxado na obra' : 'Dia puxado no serviço'), title: 'Dia puxado',
  text: G => ({ 'Construção': 'Sol de 40 graus e o cliente quer o serviço pronto hoje. Ele diz isso da sombra.', 'Campo': 'Sol de 40 graus, chuva marcada para a tarde e trabalho para três dias. Você tem até o almoço.', 'Indústria': 'Pedido urgente: a meta do mês virou a meta de hoje, e a máquina mais velha escolheu a data para fazer barulho.' }[cat(G)] || 'Faltou metade da equipe, e o serviço dos dois lados ficou com você. Está fazendo 40 graus.'),
  choices: [
    { t: 'Dar o sangue', fx: G => { perf(6); B.stat('hea', -3); B.money(B.price(500)); return { t: ({ 'Construção': 'Serviço entregue! O cliente pagou um extra e um churrasco no fim do dia.', 'Campo': 'A última caixa entrou no galpão junto com o primeiro pingo. Teve um extra e um café que ninguém quis largar.', 'Indústria': 'A meta saiu às seis em ponto. Teve um extra, e a máquina ganhou um nome: Dona Neide.' }[cat(G)] || 'Você fez o serviço de dois e ainda sobrou bom humor. Teve um extra e um pedido de desculpas em forma de marmita.'), c: 'good' }; } },
    { t: 'Ir no seu ritmo', fx: () => B.freshPick('x_obra_r', ['Você foi devagar e sempre. O que faltou fica para amanhã. Ou depois.', 'Você fez o que dava, com água e sombra de hora em hora. O mundo não acabou.', 'Você parou para o almoço na hora do almoço. Acharam ousado.']) }
  ] });
B.ev({ id: 'x_homeoffice', min: 20, max: 70, p: 0.08, once: false, cond: G => !!G.job && B.officeJob(G), icon: '🏠',
  fx: () => B.pick(['Você trabalhou de pijama a semana inteira. Produtividade: discutível. Conforto: máximo.', 'Um gato entrou pela janela, pisou no teclado e mandou um e-mail para a diretoria. Ninguém entendeu, mas acharam inovador.', 'Seu vizinho começou uma reforma bem na hora da sua apresentação.']) });

// ---------- faculdade ----------
B.ev({ id: 'x_trote', min: 17, max: 30, p: 0.5, cond: G => G.edu.stage === 'facul' && (G.edu.year || 0) <= 1 && G.evDone.sc_trote == null, icon: '🎨', title: 'Trote',
  text: () => `Primeira semana de faculdade: os veteranos querem te pintar inteir${B.o()} e te mandar pedir dinheiro no semáforo.`,
  choices: [
    { t: 'Entrar na brincadeira', fx: () => { const p = B.newNpc({ rel: 'amigo', age: B.age() + B.rand(0, 3), bond: 60 }); B.stat('hap', 5); return { t: `Você ficou azul por 3 dias, mas fez amizade com ${B.name(p)}.`, c: 'good' }; } },
    { t: 'Fugir pelo estacionamento', fx: () => { B.G.edu.pop = B.clamp((B.G.edu.pop || 50) - 5); return `Você escapou, mas virou "${B.g('o bixo', 'a bixete')} que fugiu" pelo resto do curso.`; } },
    { t: 'Propor trote solidário', fx: () => { B.stat('karma', 5); B.G.edu.pop = B.clamp((B.G.edu.pop || 50) + 6); return { t: 'Vocês arrecadaram alimentos em vez de pintar gente. A reitoria te elogiou.', c: 'good' }; } }
  ] });
B.ev({ id: 'x_republica', min: 17, max: 30, p: 0.15, cond: G => G.edu.stage === 'facul' && !G.home && !G.rent && !G.flags.republica, icon: '🏚️', title: 'República',
  text: 'Abriu uma vaga numa república perto da faculdade. Aluguel baratinho, louça eterna.',
  choices: [
    { t: 'Ir morar lá', fx: () => { B.stat('hap', 8); B.setFlag('republica'); B.newNpc({ rel: 'amigo', age: B.age() + B.rand(-1, 2), bond: 55 }); return { t: 'Você foi morar na república. Tem uma geladeira com 7 iogurtes, nenhum é seu.', c: 'good' }; } },
    { t: 'Continuar onde está', fx: () => `Você continuou em casa, com ${B.npcs('mae').some(p => !p.away) ? 'comida de mãe' : 'comida caseira'} e sem festa às 3h da manhã.` }
  ] });
B.ev({ id: 'x_tcc', min: 20, max: 40, p: 0.7, cond: G => { const m = B.majorDef(G.edu.major); return G.edu.stage === 'facul' && m && G.edu.year === m.yrs - 1 && !G.flags.sc_tcc; }, icon: '📑', title: 'TCC',
  text: 'Último ano. Seu TCC precisa ser entregue e você tem... um título.',
  choices: [
    { t: 'Escrever com dedicação', fx: G => { G.edu.grade = B.clamp(G.edu.grade + 8); B.stat('int', 3); B.stat('hap', -3); return { t: 'Você defendeu o TCC e a banca aplaudiu. Seu orientador até sorriu.', c: 'good' }; } },
    { t: 'Deixar para a última semana', fx: G => { if (B.chance(0.5)) { G.edu.grade = B.clamp(G.edu.grade - 6); return { t: `Você virou 4 noites e entregou alguma coisa. A banca disse "${B.g('corajoso', 'corajosa')}".`, c: 'bad' }; } return 'Milagre: deu certo! Você nunca mais vai fazer isso. (Vai, sim.)'; } },
    { t: 'Pagar alguém para fazer', fx: G => { if (!B.pay(B.price(3000))) return 'Você não tinha dinheiro nem para isso.'; B.stat('karma', -6); if (B.chance(0.3)) { G.edu.grade = B.clamp(G.edu.grade - 25); return { t: 'O professor achou o TCC na internet. Reprovação e vergonha.', c: 'bad' }; } return 'Ninguém percebeu. Sua consciência percebeu.'; } }
  ] });
B.ev({ id: 'x_greve', min: 17, max: 30, p: 0.08, cond: G => G.edu.stage === 'facul' && G.edu.public, icon: '📢',
  fx: () => { B.stat('hap', 3); return 'Os professores da federal entraram em greve. Você ganhou 3 meses de "férias" e um calendário bagunçado.'; } });
B.ev({ id: 'x_calourada', min: 18, max: 30, p: 0.25, once: false, cond: G => G.edu.stage === 'facul', icon: '🎉',
  fx: () => { B.stat('hap', 4); return B.pick(['A calourada teve banda cover, cerveja quente e muito amor.', 'Você foi à festa da Atlética e acordou com um apito no bolso.', 'A festa à fantasia do curso teve 14 pessoas vestidas de "Onde Está o Bobo?".']); } });

// ---------- pets ----------
B.ev({ id: 'x_pet_arte', min: 5, max: 110, p: 0.1, once: false, setup: () => { const p = B.npcs('pet').find(x => ['Cachorro', 'Gato'].includes(x.species)); return p ? { p } : null; }, icon: '🐾',
  fx: (G, c) => B.pick([`${c.p.first} comeu o controle remoto. E a meia. E um pouco do sofá.`, `${c.p.first} trouxe um "presente" para você: uma lagartixa viva.`, `${c.p.first} ${c.p.species === 'Gato' ? 'miou' : 'latiu'} para o próprio reflexo por 40 minutos.`, `${c.p.first} dormiu na sua cara a noite inteira.`, `${c.p.first} roubou o frango do almoço de domingo. Ninguém viu, mas todo mundo sabe.`]) });
B.ev({ id: 'x_pet_fugiu', min: 6, max: 100, p: 0.05, once: false, setup: G => { const n = G.flags.s_viralata, hist = n >= 1 && n < 99 ? G.flags.s_viralata_npc : null, p = B.npcs('pet').find(x => x.id !== hist && ['Cachorro', 'Gato', 'Papagaio', 'Coelho'].includes(x.species)); return p ? { p } : null; }, icon: '😿', dx: 'O sumiço do bicho', title: 'Sumiu!',
  text: (G, c) => `${c.p.first} fugiu de casa!`,
  choices: [
    { t: 'Colar cartazes no bairro todo', fx: (G, c) => { if (B.chance(0.75)) { B.bond(c.p, 10); return { t: `Uma vizinha achou ${c.p.first} dormindo na padaria. Final feliz!`, c: 'good' }; } c.p.alive = false; c.p.cause = 'fugiu'; B.stat('hap', -12); return { t: `${c.p.first} nunca mais apareceu. Você ainda deixa a porta encostada.`, c: 'bad' }; } },
    { t: 'Esperar voltar sozinho', fx: (G, c) => { if (B.chance(0.5)) return `${c.p.first} voltou 3 dias depois, ${B.gp(c.p, 'sujo', 'suja')} e feliz, como se nada tivesse acontecido.`; c.p.alive = false; c.p.cause = 'fugiu'; B.stat('hap', -12); return { t: `${c.p.first} não voltou.`, c: 'bad' }; } }
  ] });
B.ev({ id: 'x_pet_talento', min: 8, max: 90, p: 0.03, setup: () => { const p = B.npcs('pet').find(x => x.species === 'Cachorro' || x.species === 'Papagaio'); return p ? { p } : null; }, icon: '⭐', title: 'Pet talentoso',
  text: (G, c) => `${c.p.first} aprendeu um truque incrível ${B.gp(c.p, 'sozinho', 'sozinha')}. Dá pra levar num programa de TV!`,
  choices: [
    { t: () => (B.age() < 18 ? 'Levar ao programa (com um adulto)' : 'Levar ao programa'), fx: (G, c) => { if (B.chance(0.5)) { const v = B.price(20000); B.money(v); B.fame(3); B.followers(B.rand(2000, 30000)); B.memory(`${c.p.first} brilhou na TV`, '📺'); return { t: `${c.p.first} foi a estrela do programa! Prêmio de ${B.fmt(v)}.${kidNota()}`, c: 'good' }; } return `${c.p.first} travou ao vivo e ficou olhando para a câmera. Fofo, mas sem prêmio.`; } },
    { t: 'Deixar só para a família', fx: () => 'O truque virou a atração dos almoços de domingo.' }
  ] });

// ---------- fama ----------
B.ev({ id: 'x_paparazzi', min: 16, max: 100, p: 0.15, once: false, cond: G => G.fame >= 40, icon: '📸', title: 'Paparazzi',
  text: 'Um paparazzo te flagrou saindo da padaria de pijama e chinelo.',
  choices: [
    { t: 'Fazer pose', fx: () => { B.fame(1); B.followers(B.rand(1000, 20000)); return { t: 'A foto virou tendência: "look padaria" invadiu as redes.', c: 'good' }; } },
    { t: 'Tampar a cara com o pão', fx: () => 'A manchete: "Celebridade se esconde atrás de bisnaga". Clássico.' },
    { t: 'Brigar com o fotógrafo', fx: () => { B.fame(-2); B.stat('karma', -3); return { t: 'O vídeo da briga rodou o país. Seus assessores choraram.', c: 'bad' }; } }
  ] });
B.ev({ id: 'x_fa_obcecado', min: 16, max: 90, p: 0.06, cond: G => G.fame >= 55, icon: '😳', title: 'Fã obcecado',
  text: 'Um fã tatuou seu rosto no peito e está acampado na frente da sua casa.',
  choices: [
    { t: 'Tirar uma foto com ele', fx: () => { B.stat('karma', 2); return 'Ele chorou, agradeceu e foi embora. Voltou no dia seguinte, mas com um bolo.'; } },
    { t: 'Chamar a segurança', cond: () => B.cash() >= B.price(15000), fx: () => { B.money(-B.price(15000)); return 'Você contratou seguranças. Agora sua vida parece filme de ação.'; } }
  ] });
B.ev({ id: 'x_escandalo', min: 18, max: 90, p: 0.06, once: false, cond: G => G.fame >= 50, icon: '🗞️', title: 'Escândalo!',
  text: G => `Um site de fofoca publicou que você "foi ${B.g('visto', 'vista')} comendo pizza com garfo e faca". ${G.country === 'BR' ? 'O Brasil' : 'O país inteiro'} está chocado.`,
  choices: [
    { t: 'Pedir desculpas em vídeo', fx: () => { B.fame(1); return 'Seu vídeo de desculpas, com fundo branco e cara triste, teve mais views que seu último trabalho.'; } },
    { t: 'Assumir com orgulho', fx: () => { if (B.chance(0.5)) { B.fame(3); B.followers(B.rand(5000, 50000)); return { t: '"Sou assim mesmo." O público amou sua sinceridade!', c: 'good' }; } B.fame(-4); B.incFlag('canceled'); return { t: 'Você foi cancelad' + B.o() + ' por uma semana. Sobreviveu.', c: 'bad' }; } }
  ] });
B.ev({ id: 'x_publi', min: 16, max: 90, p: 0.12, once: false, cond: G => G.fame >= 35 || G.followers >= 100000, icon: '🤝', title: 'Proposta de publicidade',
  text: () => `Uma marca de ${B.pick(['shampoo anticaspa', 'cueca térmica', 'tempero pronto', 'banco digital', 'colchão magnético', 'energético sabor jabuticaba'])} quer você como ${B.g('garoto', 'garota')}-propaganda.`,
  choices: [
    { t: () => (B.age() < 18 ? `Fechar contrato (${B.quemCria('assina', 'assinam')})` : 'Fechar contrato'), fx: G => { const v = B.price(Math.round(20000 + G.fame * 4000 + G.followers * 0.05)); if (B.sys.special && B.sys.special.starEarn) B.sys.special.starEarn(v); else B.earn(v); B.fame(1); return { t: `Você gravou o comercial e faturou ${B.fmt(v)}. Sua família não aguenta mais ver o comercial.${kidNota()}`, c: 'good' }; } },
    { t: 'Recusar, não combina comigo', fx: () => { B.stat('karma', 1); return B.freshPick('x_publi_nao', ['Você recusou. Chamaram outra pessoa, que agora te olha de um ônibus todo dia, sorrindo.', 'Você recusou. Mandaram uma caixa do produto assim mesmo. Está debaixo da pia, e é bom.', 'Você recusou. A sua família, que já tinha decorado a música, ficou chateada.', 'Você recusou com educação. Eles entenderam e fizeram o comercial com um boneco. O boneco é a sua cara.']); } }
  ] });

// ---------- carreiras especiais ----------
// o som falha três vezes na vida, e cada vez o público conhece melhor a música
const LOT = a => a[Math.min(a.length, Math.max(1, B.G.flags.x_show_lotado_n || 1)) - 1];
B.ev((B.evCap || (d => d))({ id: 'x_show_lotado', min: 14, max: 90, p: 0.2, once: false, cond: () => C().music && C().music.fans > 50000, icon: '🎤', title: 'Show lotado',
  text: () => { const t = B.sys.musica && B.sys.musica.nome ? B.sys.musica.nome() : '', d = t ? `de “${t}”` : 'do seu maior hit'; return LOT([`Seu show esgotou em 4 minutos! Mas, na hora H, o som falhou no meio ${d}.`, `Casa cheia outra vez, e outra vez o som falhou no meio ${d}. No mesmo verso.`, `O som falhou no meio ${d}. Nem deu tempo de ficar quieto: já estavam cantando, como se fosse parte do show.`]); },
  choices: [
    { t: 'Cantar à capela com o público', fx: () => { B.sys.special.addFans(C().music, B.rand(2000, 20000)); B.fame(2); return { t: LOT(['O estádio inteiro cantou com você. Momento histórico, virou documentário.', 'Cantaram mais afinado do que da outra vez. Alguém andou ensaiando.', 'Você ficou só regendo. O técnico achou o defeito na segunda estrofe e teve a delicadeza de não consertar.']), c: 'good' }; } },
    { t: () => 'Sair do palco irritad' + B.o(), fx: () => { C().music.fans = Math.round(C().music.fans * 0.9); return { t: LOT(['O público vaiou. Você saiu com fama de estrela temperamental.', 'Vaiaram no tom. Foi a vaia mais afinada da sua carreira.', 'Você saiu, e eles foram até o fim da música sem você. Você ouviu da lateral, atrás de uma caixa.']), c: 'bad' }; } }
  ] }, { cd: 9, max: 3 }));
B.ev({ id: 'x_feat', min: 15, max: 80, p: 0.1, cond: () => C().music && C().music.fans > 10000, icon: '🎶', dx: 'O convite de feat', title: 'Feat!', setup: () => ({ a: B.sys.musica && B.sys.musica.convite ? B.sys.musica.convite() : null }),
  text: (G, c) => c && c.a ? `${c.a.n} ${B.sys.musica.varios(c.a) ? 'chamaram' : 'chamou'} você para um feat.` : `${B.pick(['Uma dupla sertaneja famosa', 'Um MC estourado', 'Uma diva do pop', 'Uma banda de forró das antigas'])} te chamou para um feat.`,
  choices: [
    { t: 'Aceitar na hora', fx: (G, c) => { const g = B.sys.special.addFans(C().music, B.rand(10000, 120000)); B.fame(3); const n = c && c.a ? B.sys.musica.gravaFeat(c.a) : ''; B.memory(n ? `Gravou “${n}” com ${c.a.n}` : 'Gravou um feat histórico', '🎶'); return { t: g >= 1 ? `${n ? `“${n}”` : 'O feat'} estourou! +${B.short(g)} fãs.` : 'O feat ficou ótimo, mas seu público já está no teto: quem tinha que virar fã já virou.', c: 'good' }; } },
    { t: 'Recusar, meu som é único', fx: () => 'Você recusou. Seus fãs raiz aplaudiram.' }
  ] });
// só quem já foi candidato de verdade (SP.run grava pol.ran) é chamado para o debate dos pré-candidatos
B.ev({ id: 'x_debate', min: 18, max: 90, p: 0.35, once: false, cond: G => C().pol && !C().pol.office && C().pol.ran && C().pol.ran < G.year && G.year - C().pol.ran <= 8 && SPElection(G) && !(G.pl && G.pl.cp), icon: '🎙️', title: 'Debate na TV',
  text: () => 'Como ex-candidat' + B.o() + ', você foi convidad' + B.o() + ' para o debate dos pré-candidatos. O adversário te provoca ao vivo.',
  choices: [
    { t: 'Responder com dados', fx: G => { G.flags.politicalXP = (G.flags.politicalXP || 0) + (B.me().int > 60 ? 10 : 3); return { t: B.me().int > 60 ? 'Você destruiu o argumento dele com números. Virou o assunto da noite.' : 'Você tentou citar dados e errou todos. Mas falou com convicção.', c: B.me().int > 60 ? 'good' : '' }; } },
    { t: 'Lacrar com uma frase de efeito', fx: G => { G.flags.politicalXP = (G.flags.politicalXP || 0) + (B.trait('carismatico') ? 12 : 5); B.fame(2); return { t: 'Sua frase virou figurinha de zap em 10 minutos.', c: 'good' }; } },
    { t: 'Ficar em silêncio misterioso', fx: () => 'Você ficou calad' + B.o() + '. Metade achou estratégico, metade achou que o microfone estava mudo.' }
  ] });
const SPElection = G => B.sys.special && B.sys.special.OFFICES && B.sys.special.OFFICES.some(o => G.year % 4 === o.cyc);
B.ev({ id: 'x_mandato', min: 18, max: 95, p: 0.2, once: false, cond: () => C().pol && C().pol.office, icon: '🏛️', title: 'Pressão no gabinete',
  text: () => `Um empresário te oferece um "presente" em troca de ${/prefeito|governador|presidente/.test(C().pol.office) ? 'uma assinatura sua num contrato' : 'um voto favorável num projeto'}.`,
  choices: [
    { t: 'Recusar e denunciar', fx: () => { C().pol.pop = B.clamp(C().pol.pop + 8); B.stat('karma', 8); B.fame(2); return { t: 'Você denunciou o esquema e virou símbolo de honestidade. Aprovação nas alturas!', c: 'good' }; } },
    { t: 'Aceitar o "presente"', fx: () => { const v = B.price(B.rand(100000, 900000)); B.money(v); B.stat('karma', -12); C().pol.corrupt = (C().pol.corrupt || 0) + 1; if (B.sys.politica) B.sys.politica.propina(v); return { t: `Você recebeu ${B.fmt(v)} dentro de um urso de pelúcia. O urso nunca mais fechou o zíper.`, c: 'bad' }; } },
    { t: 'Fingir que não entendeu', fx: () => 'Você disse "como assim?" até o empresário desistir. Técnica milenar.' }
  ] });
B.ev({ id: 'x_novela_cena', min: 10, max: 90, p: 0.18, once: false, cond: () => C().act && C().act.lvl >= 2, icon: '🎬', title: 'Cena polêmica',
  text: 'O diretor quer que você grave a cena do tapa na vilã. Você nunca deu um tapa em ninguém.',
  choices: [
    { t: 'Ensaiar até a perfeição', fx: () => { B.skill('atuacao', 4); B.fame(2); return { t: 'A cena virou a mais comentada do ano. "Que tapa artístico!", disse a crítica.', c: 'good' }; } },
    { t: 'Improvisar', fx: () => { if (B.chance(0.5)) { B.fame(3); return { t: 'Seu improviso virou bordão nacional!', c: 'good' }; } return { t: 'Você errou o tempo e acertou o câmera. Foram 37 takes.', c: 'bad' }; } }
  ] });

// ---------- vida financeira ----------
B.ev({ id: 'x_imposto_malha', min: 25, max: 90, p: 0.05, cond: G => !!G.job && B.sys.career.salary() > B.price(150000), icon: '🦁', title: 'Malha fina',
  text: 'Sua declaração de imposto caiu na malha fina. O leão está com fome.',
  choices: [
    { t: 'Contratar um contador', fx: () => { B.money(-B.price(3000)); return 'O contador resolveu tudo em uma semana. Valeu cada centavo.'; } },
    { t: () => 'Resolver sozinh' + B.o(), fx: G => { if (B.chance(0.5)) return `Depois de 14 horas no site da Receita, você conseguiu. Está se sentindo ${B.g('um hacker', 'uma hacker')}.`; const v = Math.round(B.sys.career.salary() * 0.08); B.money(-v); return { t: `Você errou de novo e pagou multa de ${B.fmt(v)}.`, c: 'bad' }; } }
  ] });
B.ev({ id: 'x_cripto_amigo', min: 18, max: 70, p: 0.06, cond: G => G.evDone.a_bobocoin == null, icon: '🪙', title: 'A nova cripto',
  text: 'Um amigo jura que a "BananaCoin" vai valorizar 1000% até o fim do ano.',
  choices: [
    { t: 'Investir uma grana', fx: () => { const v = Math.min(B.cash(), B.price(5000)); if (v <= 0) return 'Você nem tinha dinheiro. Talvez tenha sido sorte.'; B.money(-v); if (B.chance(0.12)) { B.money(v * 12); return { t: `A BananaCoin explodiu! Você ganhou ${B.fmt(v * 12)}!`, c: 'good big' }; } return { t: 'A BananaCoin virou pó. O site do projeto agora vende tênis.', c: 'bad' }; } },
    { t: 'Passar longe', fx: () => 'Você passou longe da BananaCoin. O amigo que indicou agora vende curso sobre "como perder dinheiro com estilo".' }
  ] });
})();
