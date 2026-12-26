/* BoboLife — ateliê (2 de 4): as palavras. O que a família enxerga na geladeira, o que o jornal diz do quadro, quem compra, onde penduram, a plaquinha do museu.
   m = medidas do traço (Z.mede) com s (segundos), u (vezes que voltou atrás) e ti (título). Só se fala do que dá para medir. */
'use strict';
(function () {
const B = window.B, Z = B.sys.atelie, X = Z.X = {};
// ---------- números por extenso ----------
const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'], DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const ext = X.ext = (n, f) => { n = Math.round(n); if (n > 99 || n < 0) return n === 100 ? 'cem' : B.fmtN ? B.fmtN(n) : String(n); const u = x => (f && x === 1 ? 'uma' : f && x === 2 ? 'duas' : U[x]); return n < 20 ? u(n) : DZ[n / 10 | 0] + (n % 10 ? ' e ' + u(n % 10) : ''); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1), P = v => ext(v * 100) + ' por cento', PC = v => cap(P(v));
const nc = c => Z.NCOR[c] || 'branco', CO = m => nc(m.cs[0] ? m.cs[0][0] : 1), AO = CO;
const min = s => { const t = Math.max(1, Math.round(s / 60)); return ext(t) + (t > 1 ? ' minutos' : ' minuto'); };
const CANTO = ['no canto de cima, à esquerda', 'no canto de cima, à direita', 'no canto de baixo, à esquerda', 'no canto de baixo, à direita'];

// ======================================================================
// A CRÍTICA. w: quanto aquilo salta aos olhos (0 a 1) · t: frases
// ======================================================================
X.OBS = {
  branco: { w: m => (m.branco && !m.bg ? 9 : 0), t: [
    m => 'A tela está em branco. Fiquei vinte e dois minutos na frente dela e saí um pouco melhor.', m => 'Nada foi pintado, e com muita convicção.', m => 'É a obra mais difícil da mostra: não dá para apontar onde está o erro.',
    m => 'Em branco. Uma senhora perguntou se era aquele mesmo. Era.', m => 'Uma tela em branco, assinada. A assinatura está ótima.', m => 'Não há um traço. Também não há um traço fora do lugar.'] },
  soFundo: { w: m => (m.branco && m.bg ? 9 : 0), t: [
    m => `Uma tela inteira ${nc(m.bg)}. O pintor de parede da minha rua cobra por metro.`, m => `O quadro é ${nc(m.bg)}. Perguntei o que era e me responderam “${nc(m.bg)}”.`, m => `Tudo ${nc(m.bg)}, de ponta a ponta. Combina com quem já tem um sofá e nenhuma dúvida.`, m => `Só o fundo compareceu. É ${nc(m.bg)} e segura a tela sozinho.`] },
  vazio: { w: m => (m.branco ? 0 : m.vz > 0.72 && !m.bg ? 0.5 + (m.vz - 0.72) * 1.7 : 0), t: [
    m => `${PC(m.vz)} da tela está vazia. O resto também, mas com tinta.`, m => `A obra ocupa ${P(1 - m.vz)} da tela. Os outros ${ext(m.vz * 100)} ficaram de troco.`, m => 'Há mais tela do que quadro. Quem comprar leva os dois.',
    m => `São ${P(m.vz)} de silêncio, e mesmo assim um visitante pediu para falarem baixo.`, m => 'O vazio domina. Perguntei se era de propósito e a resposta demorou, o que também é uma resposta.', m => `Sobrou tela: ${P(m.vz)}. Dava para outro quadro ali dentro, com quintal.`] },
  fundo: { w: m => (!m.branco && m.bg && m.vz > 0.72 ? 0.5 + (m.vz - 0.72) : 0), t: [
    m => `O fundo ${nc(m.bg)} fez ${P(m.vz)} do trabalho e não foi citado no catálogo.`, m => `De longe se vê ${nc(m.bg)}. De perto também, com alguém no meio.`, m => `Muito fundo ${nc(m.bg)} para pouca visita. Achei elegante. Achei também que faltou gente.`] },
  cheio: { w: m => (m.vz < 0.14 ? 0.62 + (0.14 - m.vz) * 2 : 0), t: [
    m => 'Não sobrou um centímetro de tela. Procurei onde descansar a vista e tinha gente na frente.', m => (m.vz > 0.008 ? `Há tinta em ${P(1 - m.vz)} da tela. ${m.vz < 0.015 ? 'O outro escapou' : `Os outros ${ext(Math.max(2, m.vz * 100))} escaparam`} por distração.` : 'Há tinta em cem por cento da tela. A moldura ficou preocupada.'),
    m => 'A tela está cheia como ônibus das seis. Alguém ali vai ter que descer.', m => 'Tudo foi pintado. A assinatura precisou pedir licença.', m => 'Tem tinta até onde o prego entra. Não é obra para quem gosta de parede.'] },
  umaCor: { w: m => (m.nc === 1 ? 0.95 : 0), t: [
    m => 'Uma cor só. Ou é coragem, ou era o que tinha na gaveta.', m => `O quadro inteiro é ${CO(m)}. O resto da paleta voltou para casa sem usar.`, m => `Só ${CO(m)}. Esperei a segunda cor até apagarem a luz.`, m => `Tudo ${CO(m)}. As outras tintas não foram convidadas e estão falando disso.`] },
  cores: { w: m => (m.nc >= 7 ? 0.5 + (m.nc - 7) * 0.09 : 0), t: [
    m => `Contei ${ext(m.nc, 1)} cores. Nenhuma se conhecia.`, m => `São ${ext(m.nc, 1)} cores falando ao mesmo tempo, e a mais alta é o ${AO(m)}.`, m => `${cap(ext(m.nc, 1))} cores na mesma tela. Serviram água na saída.`, m => `${cap(ext(m.nc, 1))} cores. Quem vendeu a tinta passa bem.`, m => `Tem ${ext(m.nc, 1)} cores ali. Saí e o estacionamento me pareceu bege.`] },
  dona: { w: m => (m.nc > 1 && m.cs[0][1] > 0.34 ? 0.45 + (m.cs[0][1] - 0.34) * 0.9 : 0), t: [
    m => `O ${AO(m)} ocupa ${m.cs[0][1] > 0.47 && m.cs[0][1] < 0.54 ? 'metade' : P(m.cs[0][1])} da obra e não pagou aluguel.`, m => `${PC(m.cs[0][1])} da tela é ${CO(m)}. Os sofás da cidade já se manifestaram.`, m => `O ${AO(m)} chegou primeiro e não guardou lugar para ninguém.`, m => `É um quadro sobre o ${AO(m)}, com participações especiais.`,
    m => `Começa ${CO(m)}, continua ${CO(m)} e, quando a gente se acostuma, aparece um pouco de ${nc(m.cs[1][0])}.`] },
  igual: { w: m => (m.sim > 0.9 && m.n > 2 && m.vz < 0.9 ? 0.4 + (m.sim - 0.9) * 4 : 0), t: [
    m => `O lado esquerdo repete o direito em ${P(m.sim)}. Paguei ingresso inteiro.`, m => (m.sim < 0.985 ? `Simetria de ${P(m.sim)}. Os outros ${ext(100 - m.sim * 100)} foram um espirro.` : 'A simetria é total. Quem chegou atrasado viu metade e não perdeu nada.'), m => 'Dá para ver só a metade e ir embora satisfeito.', m => 'Dobrei o catálogo ao meio e as duas partes se cumprimentaram.'] },
  torto: { w: m => (m.sim < 0.32 && m.n > 3 && m.vz < 0.93 ? 0.4 + (0.32 - m.sim) * 1.3 : 0), t: [
    m => 'Nada do lado direito confirma o que o esquerdo diz. Parece reunião de condomínio.', m => 'Os dois lados da tela não se falam, e ninguém soube me dizer desde quando.', m => 'Inclinei a cabeça. Não ajudou, mas fiz amizade com um senhor que também estava inclinado.', m => 'O equilíbrio foi procurado dos dois lados. Um deles ainda está procurando.'] },
  um: { w: m => (m.n === 1 ? 1.2 : 0), t: [m => 'É um traço. O segundo seria explicação.', m => `Um traço ${CO(m)}, e foi para casa. Tem gente que sabe a hora.`, m => 'Um único traço. Contei de novo, para o ingresso render.', m => 'Um traço só. Ficou a impressão de que ele sabe de alguma coisa.'] },
  poucos: { w: m => (m.n > 1 && m.n <= 6 ? 0.82 - m.n * 0.05 : 0), t: [m => `São ${ext(m.n)} traços. Contei de novo, para o ingresso render.`, m => `${cap(ext(m.n))} traços e foi para casa. Tem gente que sabe a hora.`, m => `Com ${ext(m.n)} traços, cada um saiu mais caro que a moldura.`, m => `São ${ext(m.n)} traços. Um deles eu tiraria. Não digo qual, para não criar clima entre eles.`] },
  muitos: { w: m => (m.n > 70 ? 0.55 + Math.min(0.4, (m.n - 70) / 300) : 0), t: [m => `Contei ${m.n} traços e perdi o ônibus.`, m => `São ${m.n} traços. Por volta do quinquagésimo a gente já se conhecia.`, m => `Tem ${m.n} traços. O pulso foi procurado e preferiu não comentar.`, m => `São ${m.n} traços, dos quais eu defenderia uns quarenta.`, m => `Alguém riscou ${m.n} vezes e parou. O que me interessa é por que parou.`] },
  demora: { w: m => (m.s > 330 && m.n ? 0.5 + Math.min(0.35, (m.s - 330) / 1500) : 0), t: [m => `Levou ${min(m.s)}. Dá para ver em qual deles esfriou o café.`, m => `Foram ${min(m.s)} de trabalho. O último foi só olhando de longe, com a mão na cintura.`, m => `Consta que levou ${min(m.s)} e que ninguém podia passar atrás.`, m => `Levou ${min(m.s)}. O arroz da casa não teve a mesma atenção.`] },
  pressa: { w: m => (m.n && m.s > 0 && m.s < 26 ? 0.75 : 0), t: [m => `Foi pintado em ${ext(m.s)} segundos. Eu levei mais para achar os óculos.`, m => `Levou ${ext(m.s)} segundos. A tinta não tinha sido avisada.`, m => `Durou ${ext(m.s)} segundos, contando a assinatura.`, m => `São ${ext(m.s)} segundos de obra. O estacionamento cobra a hora cheia.`] },
  volta: { w: m => (m.u >= 5 ? 0.5 + Math.min(0.42, m.u / 60) : 0), t: [m => `Há sinais de ${ext(m.u)} arrependimentos. O seguinte ficou.`, m => `A mão voltou atrás ${ext(m.u, 1)} vezes. Dá para ouvir.`, m => `${cap(ext(m.u))} traços foram retirados a tempo. A gente fica pensando neles.`, m => `Desfizeram ${ext(m.u)} coisas nessa tela. Sobraram as que tinham bons advogados.`] },
  firme: { w: m => (m.u === 0 && m.n > 24 ? 0.34 : 0), t: [m => 'Nenhum traço foi desfeito. Pode ser firmeza, pode ser pressa. A moldura é a mesma.', m => 'Ninguém voltou atrás em nada. Invejei, e depois olhei de novo.', m => `São ${ext(m.n)} traços e nenhum arrependimento. Conheço casamentos com menos.`] },
  canto: { w: m => (m.canto >= 0 ? 0.92 : 0), t: [m => `Está tudo ${CANTO[m.canto]}. O resto da tela foi comprado por educação.`, m => 'A obra se encolheu num canto. Pedi desculpa e olhei de mais longe.', m => 'Tudo acontece num canto. Quem parou na frente do meio viu uma tela ótima.', m => `O assunto está ${CANTO[m.canto]}, como quem chega na festa e procura a planta.`] },
  pontos: { w: m => (m.pt > 18 ? 0.5 + Math.min(0.35, m.pt / 200) : 0), t: [m => `Contei ${ext(m.pt)} pontinhos. Um era uma mosca, que também ficou.`, m => `São ${ext(m.pt)} pontos e nenhuma vírgula.`, m => `${cap(ext(m.pt))} pontos. De longe formam alguma coisa. De perto, formam uma dúvida.`, m => `Alguém encostou o pincel ${ext(m.pt, 1)} vezes na tela, como quem confere se o ferro está quente.`, m => `São ${ext(m.pt)} pontinhos. Pisquei, e a contagem teve de recomeçar.`, m => `Tem ${ext(m.pt)} pontos. A senhora do meu lado viu um rosto. O marido dela viu a senhora do lado.`] },
  rodas: { w: m => (m.fe >= 5 ? 0.42 + Math.min(0.3, m.fe / 40) : 0), t: [m => `São ${ext(m.fe)} círculos e nenhum fechou direito. Alguém deixou a porta encostada.`, m => `Os ${ext(m.fe)} círculos quase se fecham. É o quase que custa caro.`, m => `Há ${ext(m.fe, 1)} rodas e nenhum carro.`, m => `Contei ${ext(m.fe)} círculos. O mais redondo parece um ovo que recebeu uma notícia.`, m => `São ${ext(m.fe, 1)} argolas soltas. Sem as chaves, ninguém entra.`] },
  retas: { w: m => (m.re >= 6 ? 0.42 + Math.min(0.3, m.re / 50) : 0), t: [m => `${cap(ext(m.re, 1))} linhas retas, feitas à mão e contra a vontade dela.`, m => `São ${ext(m.re, 1)} retas. Uma régua foi vista saindo pelos fundos.`, m => `As ${ext(m.re, 1)} linhas retas sabem aonde vão. Invejei.`, m => `Tem ${ext(m.re, 1)} linhas retas. Uma entorta no fim, quando achou que ninguém olhava.`, m => `São ${ext(m.re, 1)} retas e nenhuma paralela. Não se dão bem, mas moram juntas.`] },
  longo: { w: m => (m.lo > 1400 && m.nc > 1 ? 0.4 + Math.min(0.32, m.lo / 12000) : 0), t: [m => `Há um traço ${nc(m.loc)} que atravessa a tela ${ext(m.lo / 256, 1)} vezes. Na terceira eu já torcia por ele.`, m => `O traço ${nc(m.loc)} mais comprido não solta a mão do pincel. Segui com o dedo e me pediram para não encostar.`, m => `Tem um traço ${nc(m.loc)} que, esticado, daria ${ext(m.lo / 256, 1)} quadros. Preferiram enrolar.`] },
  baixo: { w: m => (m.so > 0.3 ? 0.42 + Math.min(0.35, m.so - 0.3) : 0), t: [m => 'Tem outro quadro por baixo deste, talvez dois. O de cima venceu por teimosia.', m => 'Pintaram por cima do que já estava pintado. O quadro de baixo mandou lembranças.', m => `${PC(m.so)} da tinta está escondida debaixo de outra tinta. São dois quadros pelo preço de um.`] },
  alto: { w: m => (m.cima > 0.86 && m.vz > 0.4 ? 0.62 : 0), t: [m => 'Tudo está na metade de cima. Embaixo deve ser o porão.', m => 'A obra se segura no alto da tela, como quem não quer molhar os pés.'] },
  chao: { w: m => (m.cima < 0.13 && m.vz > 0.4 && !m.branco ? 0.62 : 0), t: [m => 'Tudo assentou na metade de baixo. A gravidade continua sendo a grande professora.', m => 'A metade de cima ficou livre, para o caso de chover.'] },
  apaga: { w: m => (m.bo >= 3 ? 0.55 : 0), t: [m => `Há ${ext(m.bo, 1)} passadas de borracha. Apagar também deixa marca, e as ${ext(m.bo, 1)} estão em exposição.`, m => 'A borracha trabalhou quase tanto quanto o pincel e devia assinar junto.', m => `Apagaram ${ext(m.bo, 1)} vezes. É a parte de que mais gostei, e não dá para ver.`] },
  meio: { w: m => (m.branco ? 0 : 0.12), t: [m => `Tudo ali vem em quantidade razoável: ${ext(m.nc, 1)} ${m.nc === 1 ? 'cor' : 'cores'}, ${ext(m.n)} ${m.n === 1 ? 'traço' : 'traços'}, um título. Fiquei sem defesa.`, m => `São ${ext(m.n)} traços em ${ext(m.nc, 1)} ${m.nc === 1 ? 'cor' : 'cores'}, e nenhum deles me pediu dinheiro emprestado.`, m => 'É um quadro na medida. Procurei o excesso e só achei o preço do café.'] }
};
// o título também se mede. c: { nom: quantos já tiveram esse nome }
X.TIT = [
  [/^sem t[íi]tulo/i, ['O nome é “Sem título”, que é um título.', 'Chama-se “Sem título”. Faltou coragem na última linha.', 'O catálogo diz “Sem título”. O catálogo também não quis opinar.']],
  [/autorretrato|^eu\b/i, ['Conheço quem pintou. A semelhança está na hora de chegar.', 'É um autorretrato. O espelho não foi ouvido.', 'Diz que é a própria pessoa. A pessoa estava do lado e ninguém ligou uma coisa à outra.']],
  [/m[ãa]e|pai|av[óô]|v[óô]\b/i, ['A família foi avisada pelo título.', 'Pelo nome, há parentes envolvidos.']],
  [/\d/, ['Há um número no título. Os anteriores não foram localizados.', 'O título tem número, o que sugere uma série ou uma senha de banco.']],
  [/\?/, ['O título termina em interrogação. O quadro também.']],
  [/^.{26,}$/, ['O título é mais comprido que a fila.', 'Quando terminei de ler o título, a sala já tinha outras pessoas.']],
  [/^.{1,3}$/, ['O título é curto. Ficou com pressa de voltar para o quadro.']],
  [/^/, ['O título é “{ti}”. Li, olhei, li de novo.', '“{ti}”, diz a plaquinha. A plaquinha está segura disso.', 'Chama-se “{ti}”. Não achei, mas também não achei o banheiro.', 'Se não fosse o nome, “{ti}”, eu teria arriscado outra coisa.']]
];
X.TITREP = ['É o {q} quadro com esse nome. {os}', 'O nome se repete pela {qa} vez. Deve haver uma promoção.', '{Q} quadro com esse nome. O catálogo pediu para eu confirmar, e eu confirmei.'];
// fecho, conforme a mão: 0 começo, 1 anda, 2 boa, 3 ótima, 4 mestre
X.FIM = [
  ['Ainda não é bom. É sincero, e sincero seca mais rápido.', 'Volto daqui a uns vinte quadros.', 'Minha sobrinha faria melhor. Minha sobrinha é muito boa.', 'Tem coisa pior na praça, e tem moldura.', 'Não levaria para casa. Pensei nele no caminho, o que me irritou.', 'O preço da tela em branco era menor. Fica o registro.'],
  ['Tem futuro. O presente a gente está vendo.', 'Já dá para reconhecer a mão. Falta ela reconhecer a gente.', 'Está melhorando, e não sou de dizer isso por escrito.', 'Fica bem num corredor, que é onde as pessoas passam e pensam.', 'Eu daria de presente a alguém de quem gosto mais ou menos.', 'Metade do quadro é boa. Não digo qual, para não estragar a procura.', 'Passei por ele duas vezes. Na segunda, diminuí o passo.', 'Falta pouco. Falta sempre pouco, e é a parte mais comprida.', 'Não me arrependi de ter subido a escada.'],
  ['É bom. Custa um pouco escrever isso numa terça-feira.', 'Voltei no dia seguinte para confirmar que não gostava. Não consegui.', 'Eu compraria, se o jornal pagasse em dia.', 'Há alguém ali dentro que sabe o que está fazendo, e não é a moldura.', 'Bom. A palavra é curta porque o espaço é pago.', 'Cheguei com três ressalvas. Perdi duas pelo caminho.', 'Um senhor ao meu lado disse “hum”. Concordo com o senhor.', 'Fiquei até o café esfriar, e o café estava bom.', 'A gente olha e tem a impressão de que ele olhou primeiro.', 'Recomendo. Não fiz isso com a exposição inteira.'],
  ['É muito bom. Reescrevi esta frase quatro vezes, procurando um defeito nela.', 'Fui embora sem o casaco e só reparei em casa.', 'Queria ter uma parede à altura.', 'O segurança pediu transferência para esta sala. Entendo o segurança.', 'Está entre as coisas boas do ano, e o ano ainda pode melhorar.', 'Procurei um adjetivo e voltei com um substantivo: pintura.', 'Uma criança soltou a mão da mãe para chegar mais perto. Eu quase soltei a da minha.', 'Risquei “promissor” do texto. Já não cabe.', 'Sonhei com ele. Não costumo contar essas coisas a serviço.', 'Quem passar por ali com pressa vai se atrasar.', 'Pedi para apagarem a luz e acenderem de novo. Continuava lá.'],
  ['Não tenho o que acrescentar. Cobrei pela coluna assim mesmo.', 'É obra de mestre. Conferi a assinatura, a data e o meu pulso.', 'Daqui a cem anos alguém vai parar aqui e perder o ônibus. Boa sorte.', 'Levei o pessoal de casa para ver. Ninguém pediu para ir embora.', 'Já sei o que dizer dos outros quadros. Deste, fiquei devendo.', 'Dois colegas estavam na sala. Ninguém tirou a caneta do bolso.', 'Fui explicar por telefone à redação e não consegui. Mandei o recorte em branco. Não aceitaram.', 'Sentei. Em trinta anos de galeria, é a primeira vez que sento.', 'Se pegar fogo, salvem este. Eu ajudo a carregar.', 'O pessoal da limpeza varre em volta dele mais devagar. É a melhor crítica da semana.']
];
X.FAMA = ['Vai custar uma fortuna, e metade é pelo sobrenome.', 'Com outra assinatura, estaria na sala de espera de alguém. Com esta, vai ter seguro.', 'A fila dava a volta no quarteirão. Uns três queriam ver o quadro.'];
// a professora, dos 12 aos 17
X.PROF = ['Nota 8. Faltou a margem.', 'Parabéns! Tirei um ponto porque o carimbo de estrelinha acabou.', 'Muito expressivo. Da próxima vez, usar os dois lados da folha.', 'Gostei. Foi para o corredor, perto do bebedouro, onde mais gente para.', 'Nota 9. O 10 eu estou guardando desde a outra escola.', 'Bom trabalho. Lavar os pincéis também é arte.', 'Vou mostrar para a turma do sexto ano, que anda precisando.'];
X.ABRE = ['', '', '', 'Fui sem esperar nada.', 'Vi de pé, que é como se vê melhor o preço.', 'Cheguei cedo e peguei o quadro ainda sem gente.', 'Chovia, o que sempre ajuda a pintura.', 'Fiz o caminho a pé, para chegar de bom humor.', 'Me ofereceram café, o que não influenciou o que segue.', 'Limpei os óculos duas vezes, por respeito.', 'Entrei pela porta errada e vi o quadro de costas. Depois dei a volta.', 'Levei uma régua, um lenço e pouca paciência.', 'O segurança me reconheceu e avisou alguém pelo rádio.', 'Perguntei onde era e me apontaram com o queixo.'];
X.ABREV = ['Acompanho essa mão há {n} anos.', 'Já escrevi sobre {nome} {v} vezes. {EL} nunca respondeu.', '{nome} de novo. A redação já não me pergunta se quero ir.', 'Há {n} anos conto os traços de {nome}. Alguém tem de contar.'];
X.ULTIMA = '{nome}: {tt} traços em {n} anos, contados por mim, um a um. Esta é a minha última coluna. Passei a vida procurando defeito e, quando achava, era quase sempre a parte de que as pessoas mais gostavam. Do quadro de hoje não digo nada. Fiquei até apagarem a luz, e depois mais um pouco.';
X.CRITICOS = [['Dirceu Penalva', 'm'], ['Zulmira Beiral', 'f'], ['Heitor Quintão', 'm'], ['Olívia Vidotto', 'f'], ['Onofre Lacerda Mattos', 'm'], ['Celeste Abrantes', 'f'], ['Belmiro Tostes', 'm'], ['Iracema Goulart Dias', 'f']];
X.JORNAL = { esc: ['Mural da escola', 'Corredor do segundo andar', 'Jornalzinho do grêmio'], bai: ['A Voz do Bairro', 'Folha da Esquina', 'Correio da Praça'], cul: ['Caderno de Cultura', 'Suplemento de Domingo', 'Segundo Caderno, página ímpar'] };

// ======================================================================
// TÍTULOS SUGERIDOS E MOLDURAS
// ======================================================================
X.NOMES = {
  mar: ['Alguém ficou na praia', 'O barco do cunhado', 'Maré, com ressalvas', 'Domingo sem sinal'], serra: ['Longe, visto de longe', 'A subida', 'Três montanhas e uma dívida', 'Cansaço com pinheiros'], vaso: ['Flores que ninguém mandou', 'O vaso da tia', 'Pedido de desculpas', 'Aniversário esquecido'],
  gato: ['Ele sabe', 'O dono da casa', 'Quem derrubou não fui eu', 'Gerente do turno da noite'], cidade: ['Alguém no sétimo andar está fritando alho', 'A última janela acesa', 'Vista da área de serviço', 'O prédio da frente'], retrato: ['Pessoa que não pediu', 'Parente por parte de alguém', 'Foto de documento', 'Ela já estava de saída'],
  faixas: ['Reunião que podia ser um bilhete', 'Terça', 'Silêncio no elevador', 'Duas cores se evitando'], rodas: ['Trânsito', 'Pensamento antes de dormir', 'Festa vista do banheiro', 'O barulho da geladeira'], casa: ['A casa em que eu quase morei', 'Alguém varreu o quintal', 'O portão ficou aberto', 'Férias, dia 2'],
  mesa: ['Café para um', 'A fruta era da visita', 'Ainda quente', 'Conversa que não houve'], arvore: ['A que eu subia', 'Sombra emprestada', 'Outono, embora fosse maio', 'O balanço ficava à direita'], peixes: ['Hora do rush', 'Um deles é turista', 'Aquário do dentista', 'Contra a correnteza, por engano'], capivara: ['A diretora', 'Autoridade com laranja', 'Ninguém a convidou', 'Paz, em pé']
};
X.SUG = {
  cores: { 1: ['Noite sem lanterna', 'O carvão do churrasco'], 2: ['O semáforo da minha rua', 'Raiva, mas educada'], 3: ['Meio-dia', 'A gema'], 4: ['Segunda-feira de manhã', 'Piscina de outra pessoa'], 5: ['O mato venceu', 'Terreno à venda'], 6: ['Suco derramado', 'Fim de tarde na estrada'], 7: ['Hematoma de cadeira', 'Uva passa, a favor'], 8: ['Bochecha de tia', 'O casaco que encolheu'], 9: ['Terra de vaso', 'Café coado duas vezes'], 10: ['Céu de quem acorda cedo', 'Azulejo'], 11: ['Neblina com hora marcada', 'O lençol do hotel'], 12: ['Sala de espera', 'Areia no sapato'], 13: ['Concreto, com carinho', 'O tempo hoje'], 14: ['Fundo de lagoa', 'Garrafa'], 15: ['Vinho no tapete', 'A cortina do teatro'] },
  fe: ['Nenhuma roda fechou', 'Tampas sem pote'], re: ['Do ponto A ao ponto F', 'Cerca do vizinho'], pt: ['Vieram todos', 'Alergia'], vz: ['O resto eu conto depois', 'Reserva de espaço'], cheio: ['Não coube mais ninguém', 'Domingo na casa da vó'], n1: ['Isto', 'Fui eu'], branco: ['Sem título', 'Volto já', 'Neve, à noite, de costas', 'O que eu penso do assunto'],
  g: ['Sem título', 'Autorretrato de costas', 'Estudo para outra coisa', 'O que sobrou da terça', 'Alguém bateu na porta', 'Vista daqui', 'Quase', 'Isto não vai caber no carro', 'Pergunte à minha mãe', 'Depois do almoço', 'Lembrança de um lugar errado', 'A culpa é da luz', 'Último ônibus', 'Ainda molhado', 'Faltou uma cadeira', 'Combinado de ontem', 'O que o carteiro viu', 'Metade da história', 'Troco em bala', 'Feriado que caiu num domingo', 'Ninguém atendeu', 'Meia hora antes da chuva', 'Coisas que eu ia dizer', 'Para ver de longe', 'Segunda tentativa', 'A visita já vai']
};
// moldura: [nome, preço de hoje, o que se diz na hora]
X.MOLD = {
  n: ['Sem moldura', 0, 'Só o prego e a fé.'], r: ['Ripa de caixote', 35, 'Ainda se lê “laranja-pera” num dos lados.'], p: ['Preta, fina', 160, 'Moldura de quem já foi a uma exposição.'], m: ['Madeira escura', 240, 'Pesa, range e dá razão ao quadro.'], d: ['Dourada', 420, 'Brilha antes do quadro.'],
  b: ['Barroca, com anjinhos', 1900, 'Quatro anjinhos. Um deles não gostou.'], c: ['Fita crepe', 4, 'Provisória. Vai durar trinta anos.'], v: ['Da avó, sem a foto', 0, 'Tinha um senhor aí dentro. Ninguém lembra quem era.']
};

// ======================================================================
// QUEM COMPRA. q: comprador · f: quanto paga sobre o valor · t: o motivo · ok: só aparece com essas medidas · lu: onde vai morar
// ======================================================================
const tem = (...c) => m => m.cs.some(x => c.includes(x[0]) && x[1] > 0.06) || c.includes(m.bg);
X.COMP = [
  { q: 'Uma dentista', f: 1.05, t: m => `quer para a sala de espera. Perguntou se o ${AO(m)} acalma.`, lu: 'na sala de espera de uma dentista' },
  { q: 'Um casal', f: 1.15, t: () => 'precisa cobrir uma infiltração de mais ou menos esse tamanho.', lu: 'em cima de uma infiltração, na casa de um casal' },
  { q: 'Uma decoradora', f: 1.3, ok: tem(12, 13, 9, 11), t: () => 'disse que “conversa com o sofá”. O sofá é bege.', lu: 'numa sala bege, conversando com o sofá' },
  { q: 'Um senhor de chapéu', f: 0.85, t: () => 'olhou por uma hora inteira e pagou em dinheiro trocado, contado duas vezes.', lu: 'na casa de um senhor de chapéu' },
  { q: 'Um hotel de beira de estrada', f: 0.7, t: () => 'quer para o quarto 14. No 13 já tem uma marina.', lu: 'no quarto 14 de um hotel de beira de estrada' },
  { q: 'Um dono de restaurante de peixe', f: 1.1, ok: tem(4, 10, 14), t: () => 'viu azul e tirou a carteira.', lu: 'num restaurante de peixe, perto do lavabo' },
  { q: 'Uma advogada', f: 1.4, t: m => (m.sim > 0.8 ? 'gostou porque os dois lados se equivalem. Vai para a sala de acordos.' : 'quer um quadro que deixe a outra parte desconfortável. Achou.'), lu: 'na sala de acordos de um escritório de advocacia' },
  { q: 'Um rapaz de bicicleta', f: 0.6, t: () => 'juntou o dinheiro em três meses e perguntou se podia levar embrulhado.', lu: 'no quarto de um rapaz que pagou em três meses' },
  { q: 'Uma clínica de olhos', f: 1.2, ok: m => m.pt > 12 || m.n > 90, t: () => 'vai pendurar no corredor e perguntar aos pacientes quantos pontos eles veem.', lu: 'no corredor de uma clínica de olhos' },
  { q: 'Um colecionador', f: 1.9, ok: m => m.nota > 58, t: () => 'comprou sem perguntar o preço e depois perguntou o preço.', lu: 'num depósito climatizado, virado para a parede' },
  { q: 'Uma professora aposentada', f: 0.75, t: () => 'disse que foi o primeiro quadro da vida dela. Mediu a parede com os braços.', lu: 'na casa de uma professora aposentada, medido com os braços' },
  { q: 'Um banco', f: 1.6, ok: m => m.nota > 45 && m.vz > 0.4, t: () => 'quer algo “que não diga nada”. Pediu mais quatro.', lu: 'no saguão de um banco, sem dizer nada' },
  { q: 'Uma senhora com um cachorro no colo', f: 1, t: () => 'disse que o cachorro gostou. O cachorro olhava para outro lado.', lu: 'na casa de um cachorro que gostou dele' },
  { q: 'Um dono de padaria', f: 0.8, ok: tem(3, 6, 9, 12), t: m => `quer pôr em cima do forno. Disse que o ${tem(3)(m) ? 'amarelo' : 'marrom'} “abre o apetite”.`, lu: 'numa padaria, em cima do forno' },
  { q: 'Um vizinho', f: 0.7, t: () => 'comprou para acabar com a curiosidade da rua.', lu: 'na casa de um vizinho' },
  { q: 'Um minimalista', f: 1.7, ok: m => m.branco || (m.vz > 0.86 && m.n < 12), t: () => 'achou carregado, mas levou.', lu: 'na parede única de um minimalista' }
];

// ======================================================================
// DAR PARA ALGUÉM. lugares: 0 honra, 1 sala, 2 corredor, 3 banheiro, 4 armário
// ======================================================================
X.LUG = ['no melhor lugar da sala', 'na sala', 'no corredor', 'no banheiro', 'atrás do armário'];
X.DAR = [
  [(p, o) => `${p.first} chorou antes de tirar o papel todo. Tirou um retrato de família da parede e pôs “${o.n}” no prego.`, (p, o) => `${p.first} não disse nada. Mediu a parede três vezes, pendurou e ficou com a mão na moldura.`, (p, o) => `“${o.n}” foi para cima do sofá. ${p.first} agora só recebe visita sentando a pessoa de frente para ele.`, (p, o) => `${p.first} abriu, fechou, abriu de novo e saiu da sala. Voltou com o martelo. “${o.n}” ficou no lugar da televisão.`, (p, o) => `${p.first} ligou para três pessoas antes de falar com você. “${o.n}” foi para a parede que todo mundo vê da porta.`, (p, o) => `${p.first} perguntou se podia passar a mão. Pôs “${o.n}” na sala e uma luzinha só para ele.`],
  [(p, o) => `${p.first} virou o quadro para um lado, para o outro e pendurou na sala. Acertou o lado.`, (p, o) => `${p.first} disse “olha só” cinco vezes, cada uma mais baixo. “${o.n}” ficou na sala.`, (p, o) => `${p.first} perguntou se tinha sido você mesmo. Depois perguntou de novo, com orgulho.`, (p, o) => `${p.first} pendurou “${o.n}” na sala e deu dois passos para trás. Depois mais um.`, (p, o) => `${p.first} tirou o calendário da parede. Agora ninguém sabe que dia é, mas “${o.n}” está lá.`, (p, o) => `${p.first} disse que tinha o lugar perfeito. Eram quatro lugares perfeitos. Ficou na sala.`],
  [(p, o) => `${p.first} achou “diferente”. “${o.n}” foi para o corredor, onde a lâmpada está queimada.`, (p, o) => `${p.first} agradeceu e perguntou se combinava com alguma coisa. O corredor não combina com nada.`, (p, o) => `“${o.n}” ficou no corredor. ${p.first} garante que passa ali o dia inteiro.`],
  [(p, o) => `${p.first} pendurou “${o.n}” no banheiro. Explicou que é o cômodo em que as pessoas têm tempo.`, (p, o) => `“${o.n}” foi para o banheiro d${p.g === 'f' ? 'ela' : 'ele'}, em frente ao espelho. Vai ser o seu quadro mais visto.`],
  [(p, o) => `${p.first} disse que ia guardar “para não desbotar”. Está atrás do armário, sem desbotar.`, (p, o) => `${p.first} disse “não precisava” com muita precisão. “${o.n}” está atrás do armário.`]
];
X.DARC = [(p, o) => `${p.first} perguntou o que era, você explicou, e ${p.g === 'f' ? 'ela' : 'ele'} desenhou um dinossauro no canto. Ficou melhor.`, (p, o) => `${p.first} pôs “${o.n}” no quarto e avisou às bonecas para não encostarem.`, (p, o) => `${p.first} levou para a escola no dia do objeto importante.`, (p, o) => `${p.first} contou quantas cores tinha “${o.n}”. Contou de novo no dia seguinte, para ver se continuava igual.`, (p, o) => `${p.first} perguntou se podia pintar um para você também. O seu chegou na mesma semana, com o seu nome quase certo.`];

// ======================================================================
// A GELADEIRA: cada um enxerga uma coisa. [frase, o que ficou escrito atrás do papel]
// ======================================================================
const mede = X.mede = {
  olhos: m => m.fe >= 2, azul: tem(4), verm: tem(2), amar: tem(3), verd: tem(5), pret: tem(1), pouco: m => m.n > 0 && m.n < 8, muito: m => m.n > 40, vaz: m => m.vz > 0.86, ret: m => m.re >= 3
};
X.TEMA = {
  familia: ['a sua família', 'Desenhe a sua família'], casa: ['a sua casa', 'Desenhe a sua casa'], bicho: ['um bicho', 'Desenhe um bicho'], crescer: ['o que quer ser quando crescer', 'Desenhe o que você quer ser']
};
// r: quem diz (vazio = qualquer um) · ok: medida exigida · tm: tema
X.VE = [
  { r: 'pai avo tio padrasto', t: '“É o meu carro. Acertou até o amassado.”', n: 'o meu carro' },
  { r: 'pai padrasto', t: '“Sou eu, trabalhando. Olha o cansaço.”', n: 'eu, trabalhando' },
  { r: 'pai avo', ok: 'ret', t: '“É a laje. Está fora de esquadro, mas é a laje.”', n: 'a laje' },
  { r: 'pai tio irmao', ok: 'olhos', t: '“É um goleiro. Saiu mal do gol, mas é um goleiro.”', n: 'um goleiro saindo mal do gol' },
  { r: 'mae avo', g: 'f', t: '“Sou eu, de cabelo solto.”', n: 'eu, de cabelo solto' },
  { r: 'mae', t: '“É a cozinha antiga. Eu reconheceria aquele azulejo em qualquer lugar.”', n: 'a cozinha antiga' },
  { r: 'mae', ok: 'olhos', t: '“São dois ovos fritos. Essa criança está com fome.”', n: 'dois ovos fritos' },
  { r: 'mae pai', ok: 'muito', t: '“É a sala, do jeito que ele deixou hoje.”', tf: '“É a sala, do jeito que ela deixou hoje.”', n: 'a sala, num dia normal' },
  { r: 'avo', t: '“É a minha casa, com o varal.”', n: 'a minha casa, com o varal' },
  { r: 'avo', t: '“É o meu irmão que foi para longe. A testa é a mesma.”', n: 'o meu irmão que foi para longe' },
  { r: 'avo', ok: 'verd', t: '“É a horta, antes da geada.”', n: 'a horta, antes da geada' },
  { r: 'irmao primo', t: '“É uma batata.”', n: 'uma batata' },
  { r: 'irmao primo', t: '“É a minha cara de quando você nasceu.”', n: 'a cara de quem ganhou irmão', b: 'irmao' },
  { r: 'irmao', ok: 'pouco', t: '“Isso eu fazia dormindo. É um peixe.”', n: 'um peixe' },
  { ok: 'azul', t: '“É o mar. Nunca foi ao mar, e olha isso.”', n: 'o mar' },
  { ok: 'azul', t: '“É a caixa d’água, vista de baixo.”', n: 'a caixa d’água' },
  { ok: 'verm', t: '“É um caminhão de bombeiro com pressa.”', n: 'um caminhão de bombeiro' },
  { ok: 'verm', t: '“É um tomate. Um tomate preocupado.”', n: 'um tomate preocupado' },
  { ok: 'amar', t: '“É o sol, só que de perto.”', n: 'o sol, de perto' },
  { ok: 'amar', t: '“É um pintinho. Está de lado.”', n: 'um pintinho de lado' },
  { ok: 'verd', t: '“É mato. Isso aí é pedido para cortar a grama.”', n: 'o mato do quintal' },
  { ok: 'pret', t: '“É a noite do apagão. Ficou na memória.”', n: 'a noite do apagão' },
  { ok: 'pret', t: '“É uma aranha, coitada. Alguém pisou.”', n: 'uma aranha' },
  { ok: 'vaz', t: '“Está nevando. Tem uma pessoa lá no fundo, com frio.”', n: 'uma pessoa na neve' },
  { ok: 'pouco', t: '“É um guarda-chuva fechado.”', n: 'um guarda-chuva fechado' },
  { ok: 'muito', t: '“É a feira de domingo, na hora da xepa.”', n: 'a feira, na hora da xepa' },
  { ok: 'olhos', t: '“É uma bicicleta que perdeu a pessoa.”', n: 'uma bicicleta sem ninguém' },
  { ok: 'ret', t: '“É o portão. Está emperrado igual.”', n: 'o portão emperrado' },
  { t: '“É uma galinha. Sem dúvida.”', n: 'uma galinha' }, { t: '“É um ônibus, e está atrasado.”', n: 'um ônibus atrasado' }, { t: '“É um cachorro. Olha o rabo.”', n: 'um cachorro, por causa do rabo' }, { t: '“É a vizinha do 12, de perfil.”', n: 'a vizinha, de perfil' }, { t: '“É uma chaleira. Dá até para ouvir.”', n: 'uma chaleira' }, { t: '“É um elefante que não quer ser visto.”', n: 'um elefante discreto' }
];
X.VEB = [ // folha em branco
  { r: 'mae avo', t: '“É a neblina. Lembra aquela neblina?”', n: 'a neblina daquele dia' }, { r: 'pai tio avo', t: '“Guardou a folha para quando precisar. Não desperdiça. Puxou a mim.”', n: 'economia' }, { r: 'irmao primo', t: '“É o que tem na sua cabeça.”', n: 'o que tinha na cabeça' }, { r: 'mae', t: '“É a paz. É a paz que eu pedi.”', n: 'a paz que eu pedi' },
  { t: '“É uma nuvem, vista de dentro.”', n: 'uma nuvem, vista de dentro' }, { t: '“É a farinha.”', n: 'a farinha' }, { t: '“É um lençol limpo. Que saudade.”', n: 'um lençol limpo' }, { t: '“É a parede da frente. Está precisando mesmo.”', n: 'a parede da frente' }, { r: 'avo', t: '“É leite. Essa criança tem que tomar leite.”', n: 'leite' }
];
X.GFIM = ['Você sabe o que desenhou. Ninguém perguntou.', 'Ficaram todos satisfeitos. Você ainda ia explicar.', 'Você abriu a boca para contar o que era. O almoço ficou pronto antes.', 'A discussão durou até a sobremesa. Você foi brincar.'];
// a criança mostra um desenho para você: agora quem tem certeza absoluta é você
X.ESP = {
  t: [p => `${p} chegou com uma folha escondida nas costas, contou até três e mostrou. “O que é?” Você olhou para o papel. ${p} olhava para a sua cara.`, p => `${p} pôs um desenho em cima do seu prato, antes da comida. “Adivinha.” A família inteira parou de mastigar.`, p => `Tinha uma folha passando por baixo da porta do banheiro. Do outro lado, a voz de ${p}: “O que é? Pode responder daí.”`, p => `${p} avisou que era surpresa e que você só tinha uma chance. Depois mostrou a folha, do lado certo, na opinião de ${p}.`],
  a: [(p, f) => `${p} pensou um pouco. “Acertou.” Foi a primeira mentira d${f}, e foi para você não ficar triste.`, p => `“Acertou”, disse ${p}, depois de um silêncio. Pegou o giz e fez uns ajustes, para você ter acertado.`, p => `“É”, disse ${p}. Dali em diante, foi isso mesmo. Na escola, ${p} contou que a ideia foi sua.`],
  b: [p => `“Quase”, disse ${p}, com pena de você. “É você.” E passou o dedo no desenho, bem devagar, como se ensina gente grande.`, p => `${p} virou a folha para conferir. “Não. Mas parece.” Você ficou com meio ponto e a folha foi para a geladeira.`, p => `“Olha de novo”, pediu ${p}. Você olhou de novo. “E agora?” Foram onze minutos. Era o portão da sua casa, aberto.`],
  c: [p => `“É você”, disse ${p}. “De manhã.” Você agradeceu, pôs na geladeira e voltou à cozinha três vezes sem precisar de nada.`, p => `${p} explicou por vinte minutos. Tinha você, a casa, um cachorro que vocês não têm e um lugar para o cachorro dormir.`, p => `“Ninguém pergunta”, disse ${p}, e sentou para contar. Você lembrou de uma folha sua, de muito tempo atrás.`]
};
X.GBRA = ['Puseram na geladeira a folha em branco, com o seu nome embaixo. Ninguém quis admitir que não estava entendendo.', 'A folha voltou do jeito que foi. Ganhou ímã, data e lugar na geladeira.'];

// ======================================================================
// CENAS DA CASA E DO DIÁRIO
// ======================================================================
X.NAPAREDE = [o => `“${o.n}”, pintado por você em ${o.y}. A visita elogia a moldura.`, o => `“${o.n}”, ${o.y}. Está reto há três dias, um recorde.`, o => `“${o.n}”. Quem senta no sofá fica de costas para ele, e foi você quem pôs o sofá ali.`, o => `“${o.n}”, de ${o.y}. De longe parece outra coisa. De perto, também.`, o => `“${o.n}”. Tampa um buraco de prego que ninguém assume.`, o => `“${o.n}”, ${o.y}. O carteiro perguntou se era você. Você disse que sim, e ele falou do quadro.`];
X.HERDADO = [o => `“${o.n}”, de ${o.hr}, ${o.y}. Ficava na outra casa, no mesmo prego.`, o => `“${o.n}”, pintado por ${o.hr} em ${o.y}. Você cresceu olhando para ele e nunca perguntou o que era.`, o => `“${o.n}”, ${o.y}. Ainda tem o cheiro da casa de ${o.hr}.`];
X.VISITA = [
  o => `Uma visita parou na frente de “${o.n}” e perguntou quanto tempo faltava para ficar pronto.`, o => `O entregador elogiou “${o.n}”. Depois viu a assinatura e elogiou de novo, mais baixo.`, o => `Limparam “${o.n}” com pano úmido. Agora o quadro tem uma parte mais otimista.`, o => `“${o.n}” amanheceu torto. Ninguém mexeu. Ninguém nunca mexe.`,
  o => `Uma criança perguntou por que você tinha riscado “${o.n}”. Você ainda não terminou de responder.`, o => `Trocaram a lâmpada da sala. “${o.n}” tem um pedaço que você tinha esquecido.`
];
X.VOLTA = [(o, p) => `Com a partida ${p}, “${o.n}” voltou para você. No verso, a lápis, estava escrito “não emprestar”.`, (o, p) => `Desmontaram a casa ${p} e devolveram “${o.n}”. Na parede de lá ficou um retângulo mais claro.`, (o, p) => `“${o.n}” voltou da casa ${p} embrulhado num lençol, com o prego junto. Ninguém soube explicar o prego.`, (o, p) => `Acharam “${o.n}” na casa ${p}, virado para a parede. Atrás, uma lista de quem tinha elogiado. Eram vinte e três nomes.`];
// livro de visitas da primeira exposição. {q}: título de um quadro · {q2}: outro · {mae}: quem criou · {cr}: crítico
X.LIVRO = [
  ['Lindo. Onde fica o banheiro?', 'Marlene'], ['Vim pelo salgado. O salgado estava bom.', 'Anônimo'], ['Entrei porque estava chovendo. Fiquei depois que parou.', 'S.'], ['O segundo quadro está torto, ou sou eu que estou?', 'Euclides'], ['Meu marido não entendeu. Vou voltar sem ele.', 'Regina, do 304'], ['Me lembrou a minha irmã. Faz tempo que não ligo para ela. Obrigada.', 'sem assinatura'],
  ['Caneta falhando. Quadros bons.', 'Ivo'], ['“{q}” devia estar mais perto da janela. Ou a janela dele.', 'arquiteto'], ['Li o livro inteiro e concordo com a Marlene.', 'Tadeu'], ['Eu faria igual. Só que não fiz.', 'Rubens'], ['Passei a mão em “{q}” quando ninguém olhava. Desculpe.', 'A.'], ['Trouxe a turma do quarto ano. Três querem ser pintores e um quer ser segurança.', 'Profª. Lúcia']
];
X.LIVROF = [g => `Fui eu que fiz. ${g === 'f' ? 'A' : 'O'} artista, no caso.`, () => 'Já na parede do quarto era assim. A parede nunca se queixou.', () => 'Lindo, lindo. Agasalho.', () => 'Os do canto são meus. Digo, eu dei o dinheiro da tinta.'];

// ======================================================================
// MUSEU: a plaquinha. uma linha seca, tirada das medidas
// ======================================================================
X.PLACA = [
  [m => m.branco && !m.bg && m.k === 'g', ['Giz ausente sobre papel sulfite. A família viu neblina.', 'Folha em branco. Emoldurada por falta de coragem de jogar fora.']],
  [m => m.branco, ['Óleo ausente sobre tela. O vigia gosta deste.', 'Nada, com assinatura. Seguro caro.']],
  [m => m.canto >= 0, [m => `Começou ${CANTO[m.canto]} e não saiu de lá.`]],
  [m => m.u >= 8, [m => `Contém ${ext(m.u)} arrependimentos. Um ficou.`]],
  [m => m.n === 1, ['Um traço. Não insistir com o guia.']],
  [m => m.n > 110, [m => `${m.n} traços. O museu contou duas vezes e deu diferente.`]],
  [m => m.nc === 1, [m => `Tudo ${CO(m)}. As outras cores não foram localizadas.`]],
  [m => m.s > 0 && m.s < 26, [m => `Pintado em ${ext(m.s)} segundos. Esta placa levou uma semana.`]],
  [m => m.s > 540, [m => `Levou ${min(m.s)}. O jantar queimou.`]],
  [m => m.vz < 0.06, ['Sem espaço livre. Favor não sugerir.']],
  [m => m.sim > 0.94, ['Pode ser visto pela metade em dias de muita fila.']],
  [m => m.vz > 0.85, [m => `${PC(m.vz)} de vazio original, sem restauro.`]],
  [m => m.pt > 40, [m => `${cap(ext(m.pt))} pontos. Contagem conferida pela limpeza.`]],
  [m => m.nc >= 9, [m => `${cap(ext(m.nc, 1))} cores. Recomenda-se água.`]],
  [m => m.so > 0.4, ['Há outro quadro por baixo. Ele não quer falar com a imprensa.']],
  [m => m.fe >= 6, [m => `${cap(ext(m.fe))} círculos abertos. Mantenha a porta fechada.`]],
  [() => true, [m => `${cap(ext(m.n))} traços, ${ext(m.nc, 1)} ${m.nc === 1 ? 'cor' : 'cores'}. O museu não tem perguntas.`, 'Doação da família, que ficou com a moldura.', 'Não tocar. Já tocaram.', m => `${cap(ext(m.nc, 1))} ${m.nc === 1 ? 'cor' : 'cores'}. Fica bem com pouca luz.`]]
];
X.VIGIA = ['O vigia dorme desde a segunda sala. Pise leve.', 'O vigia está de olhos fechados, para guardar melhor.', 'O vigia sonha que é um quadro. Ninguém para na frente.', 'O vigia ronca em simetria perfeita.', 'O vigia acordou, contou os quadros e voltou a dormir.'];
X.MUSEU0 = 'O museu tem paredes, luz e um vigia. Faltam os quadros. O que você desenhar em vida vem para cá quando ela acabar.';
})();
