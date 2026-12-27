/* BoboLife — Escola de samba, parte 2: os textos (escolas, enredos, pepinos, prosas, jurados; prefixo cv_).
   Escolas, pessoas e sambas são inventados. Quem usa: js/sys/carnaval.js.
   Quesitos: ba bateria · sa samba-enredo · ha harmonia · ev evolução · en enredo · al alegorias · fa fantasias · co comissão de frente · mp mestre-sala e porta-bandeira
   Texto pode ser frase pronta ou c => frase, com c = { E escola, en enredo, nm nomes, g(m,f), P(preço), G }. */
'use strict';
(function () {
const B = window.B;
if (!B) return;
B.sys = B.sys || {};
const T = B.sys.cvTxt = {};

T.QS = { ba: 'Bateria', sa: 'Samba-enredo', ha: 'Harmonia', ev: 'Evolução', en: 'Enredo', al: 'Alegorias', fa: 'Fantasias', co: 'Comissão de frente', mp: 'Mestre-sala e porta-bandeira' };

// ======================================================================
// AS ESCOLAS (as seis primeiras aceitam gente; o resto é adversário)
// ======================================================================
T.ESC = [
  { n: 'Unidos da Bobolândia', s: 'Bobolândia', o: 'a', c1: '#ff5a4e', c2: '#ffc83d', k: 'capivara', bairro: 'Vila Bobolândia', cor: 'vermelho-tomate e amarelo-ovo',
    d: 'A mais antiga da cidade. Fala do primeiro título com detalhe de clima, e quem estava lá já é bisavô.', m: 'Todo ensaio começa com a lista dos títulos antigos, inclusive os discutíveis.' },
  { n: 'Acadêmicos do Fim da Linha', s: 'Fim da Linha', o: 'a', c1: '#2456c8', c2: '#ff9a3d', k: 'onibus', bairro: 'Terminal Velho', cor: 'azul-catraca e laranja-letreiro',
    d: 'Nasceu no ponto final do ônibus, de gente que cansou de esperar e resolveu tocar. Chega atrasada até na própria festa.', m: 'O ensaio marcado para as oito começa às nove e quarenta. Quem chega às nove e meia é chamado de ansioso.' },
  { n: 'Império do Chuchuzeiro', s: 'Chuchuzeiro', o: 'o', c1: '#7cc243', c2: '#8a2f7b', k: 'chuchu', bairro: 'Morro do Chuchu', cor: 'verde-chuchu e roxo-beterraba',
    d: 'Parece pouca coisa, igual ao legume. Há quarenta anos cresce em cerca alheia e surpreende na avenida.', m: 'Todo mundo leva um chuchu para casa depois do ensaio. Recusar é ofensa.' },
  { n: 'Mocidade Sonâmbula', s: 'Sonâmbula', o: 'a', c1: '#4b3a9e', c2: '#cfd6e6', k: 'coruja', bairro: 'Vila Insônia', cor: 'roxo-madrugada e prata',
    d: 'Fundada por porteiros, padeiros e enfermeiras do turno da noite. Ensaia até o sol nascer porque é a hora em que está mais acordada.', m: 'A quadra só abre à meia-noite. De dia tem uma placa: "Estamos dormindo. Não insista".' },
  { n: 'Flor do Asfalto', s: 'Flor do Asfalto', o: 'a', c1: '#ff4f9a', c2: '#565b66', k: 'flor', bairro: 'Parque dos Viadutos', cor: 'rosa-choque e cinza-asfalto',
    d: 'Nada nela é comprado. O carro do ano passado vira a fantasia deste ano, que vira a cortina da quadra.', m: 'Existe um cano de PVC que já foi mastro, trombone e perna de girafa. Tem até plaquinha com o currículo.' },
  { n: 'Estrela da Laje', s: 'Estrela da Laje', o: 'a', c1: '#d9623b', c2: '#2fa8dc', k: 'caixa', bairro: 'Laje Alta', cor: 'laranja-tijolo e azul-caixa-d\'água',
    d: 'Não tem quadra: ensaia espalhada pelas lajes, cada ala num andar. O mestre rege de binóculo.', m: 'Se a bateria acerta, a louça do bairro treme. Se erra, também treme, só que fora do tempo.' },
  { n: 'Unidos do Puxadinho', s: 'Puxadinho', o: 'o', c1: '#2ec27e', c2: '#ffffff', k: 'casa' },
  { n: 'Arrastão da Feira', s: 'Arrastão da Feira', o: 'o', c1: '#ff8a3d', c2: '#2f9e57', k: 'jaca' },
  { n: 'Acadêmicos do Pastel', s: 'Acadêmicos do Pastel', o: 'a', c1: '#e8b04a', c2: '#c8324f', k: 'bandeja' },
  { n: 'Portão Torto', s: 'Portão Torto', o: 'o', c1: '#7f8db8', c2: '#ffc83d', k: 'predio' },
  { n: 'Balanço da Perua', s: 'Balanço da Perua', o: 'o', c1: '#63c2ec', c2: '#e8325a', k: 'mala' },
  { n: 'Quintal da Coruja', s: 'Quintal da Coruja', o: 'o', c1: '#8a6bd6', c2: '#ff9a3d', k: 'lua' }
];

// ======================================================================
// OS ENREDOS: t título (cabe metade dele no carro) · n nome curto · s sinopses · k peça
// v: [povo, júri, trabalho no barracão] de 1 a 3 · a alas [nome, peça] · c dois carros · r refrão · ok(G) quando pode · serio
// ======================================================================
const cid = G => (G && G.city) || 'a cidade';
const oficio = () => { const t = B.jobTitle && B.G && B.G.job ? B.jobTitle() : null; return t && t !== '—' ? String(t).toLowerCase() : null; };
T.ENR = [
  { id: 'pao', n: 'o pão de queijo', t: 'Do Polvilho Viestes, ao Forno Voltarás: a Epopeia do Pão de Queijo Rumo às Estrelas', k: 'pao', v: [3, 2, 2],
    s: ['Uma bolinha de massa foge da assadeira, atravessa três estados e volta quente. É a história do Brasil contada por quem estava com fome.', 'Cinco setores, três carros e um forno que funciona de verdade. O regulamento não proíbe forno porque ninguém tinha pensado nisso.'],
    a: [['Queijo que Veio de Ônibus', 'onibus'], ['Café que Acompanha', 'cafe'], ['Comeram a Massa Crua', 'colher'], ['Só Mais Um', 'pao'], ['Vovó Não Dá a Receita', 'carta']], c: [['O Grande Forno', 'sol'], ['Estação Espacial do Lanche', 'foguete']],
    r: ['Cresce, massa, sem ter pressa', 'que o cheirinho já subiu', 'Minha escola é uma fornada:', 'piscou o olho, sumiu!'] },
  { id: 'boleto', n: 'o boleto', t: 'Vence Amanhã: Glória, Juros e Ressurreição do Boleto na Terra do Sol', k: 'boleto', v: [3, 1, 1],
    s: ['O boleto nasce no dia primeiro, sofre no dia dez e ressuscita no dia trinta, com multa. A ala das crianças forma o código de barras.', 'O carnavalesco diz que é uma tragédia grega. A tesoureira diz que é o mural da secretaria.'],
    a: [['Código de Barras Vivo', 'boleto'], ['Fila que Dobra a Esquina', 'relogio'], ['Cofrinhos Arrombados', 'porco'], ['Segunda Via', 'carta'], ['Juros sobre Juros', 'moedas']], c: [['O Palácio do Vencimento', 'boleto'], ['Dia do Pagamento, que Passa Voando', 'aviao']],
    r: ['Vence a luz, vence a água,', 'vence até o aluguel!', 'Mas quem vence nesta noite', 'veste as cores do meu céu!'] },
  { id: 'ponto', n: 'o ponto de ônibus', t: 'Espera que Ele Vem: Mil e Uma Noites no Ponto de Ônibus', k: 'onibus', v: [3, 2, 1],
    s: ['Cinco desconhecidos esperam a mesma linha. No primeiro carro se ignoram, no segundo dividem bolacha, no terceiro casam. O ônibus chega no fim, lotado.', 'Todo personagem deste enredo está atrasado. O carnavalesco também, e pediu que isso conste como conceito.'],
    a: [['Motorista que Não Parou', 'onibus'], ['Guarda-Chuva do Vizinho', 'chuva'], ['Vendedor de Bala Filósofo', 'mochila'], ['Janela Emperrada', 'ventilador'], ['Cabe Mais Um', 'peixe']], c: [['O Ponto Final dos Sonhos', 'lua'], ['Vieram Três de Uma Vez', 'onibus']],
    r: ['Dá sinal, meu povo, dá sinal', 'que hoje ele vai parar!', 'Cabe um, cabe a cidade:', 'quem tá dentro ajuda a entrar!'] },
  { id: 'chuva', n: 'os guarda-chuvas perdidos', t: 'Onde Foi Parar? O Reino Encantado dos Guarda-Chuvas Perdidos', k: 'chuva', v: [2, 3, 2],
    s: ['Todo guarda-chuva esquecido vai para um reino sem goteira, governado por uma sombrinha que ninguém voltou para buscar. Parece bobagem, e a quadra inteira chorou na leitura.', 'A escola pediu guarda-chuvas velhos ao bairro. Chegaram quatrocentos, e onze pessoas reencontraram o seu.'],
    a: [['Esquecidos no Ônibus', 'onibus'], ['Virados pelo Vento', 'chuva'], ['Achados e Perdidos', 'mala'], ['Só Chove Quando Eu Esqueço', 'sol'], ['O Cabo Quebrou, mas Abre', 'chuva']], c: [['O Trono da Sombrinha', 'coroa'], ['A Arca dos Sem Dono', 'peixe']],
    r: ['Deixa chover, deixa pingar,', 'que eu perdi, mas vou achar!', 'Tudo aquilo que se esquece', 'tem um canto pra morar'] },
  { id: 'cafe', n: 'o café', t: 'Passado na Hora: o Café que Acordou um Continente e Não Deixou Mais Ninguém Dormir', k: 'cafe', v: [2, 3, 2], serio: 1,
    s: ['Da lavoura à garrafa térmica da firma. A escola avisa que vai falar de quem plantou, de quem colheu e de quem só serviu, nessa ordem.', 'O barão do café aparece no último carro, bem no fundo, de costas. Foi a única exigência da velha guarda.'],
    a: [['Mãos da Colheita', 'maos'], ['Coador de Pano da Bisavó', 'cafe'], ['Cafezinho da Firma', 'cracha'], ['Sem Açúcar, por Favor', 'colher'], ['Três da Manhã, Olho Arregalado', 'coruja']], c: [['O Grão e o Suor', 'sol'], ['A Garrafa Térmica Imperial', 'cafe']],
    r: ['Bota a água pra ferver,', 'chama a vizinha também!', 'Quem colheu tá na avenida', 'e não serve mais ninguém!'] },
  { id: 'pombo', n: 'o pombo', t: 'Asas da Praça: Sua Majestade o Pombo, Imperador da Migalha', k: 'pombo', v: [2, 2, 2],
    s: ['Um pombo manco governa a praça central há quinze anos sem dar uma entrevista. É sátira política, mas o carnavalesco jura que é sobre aves.', 'Nenhum pombo foi convidado para a leitura do enredo. Vieram trinta.'],
    a: [['Velhinhos do Dominó', 'bandeja'], ['Migalha Real', 'pao'], ['Estátuas sem Respeito', 'medalha'], ['Voo Rasante no Pastel', 'pombo'], ['Paz Mundial, com Ressalvas', 'globo']], c: [['O Palácio do Fio de Luz', 'predio'], ['Coroação no Chafariz', 'coroa']],
    r: ['Voa baixo, meu rei cinza,', 'vem comer na minha mão!', 'Quem tem asa e mora em praça', 'manda mais que capitão!'] },
  { id: 'viralata', n: 'o vira-lata', t: 'Sem Raça, com Majestade: a Dinastia do Vira-Lata que Dormiu em Todas as Portas', k: 'cachorro', v: [3, 2, 1],
    s: ['Ele tem sete nomes, um em cada rua, e atende por todos se houver comida. A escola juntou os sete e descobriu que era a história do bairro.', 'O protagonista mora no barracão, assistiu à leitura inteira e saiu antes do café.'],
    a: [['Latido das Cinco da Manhã', 'relogio'], ['Dono de Três Ruas', 'casa'], ['Banho? Que Banho?', 'caixa'], ['De Plantão na Padaria', 'pao'], ['Entrou na Missa e Ficou', 'vela']], c: [['A Casinha que Ele Nunca Usou', 'casa'], ['O Rei da Calçada', 'cachorro']],
    r: ['Abre a porta, deixa entrar,', 'que esse aí não é de ninguém!', 'Quem não tem um dono só', 'é de todo mundo, meu bem!'] },
  { id: 'panela', n: 'a panela de sábado', t: 'Sábado no Fogo Baixo: a Panela que Alimentou a Cidade Inteira e Ainda Sobrou para a Marmita', k: 'panela', v: [3, 2, 2],
    s: ['A panela vai para o fogo às cinco da manhã e o bairro vai chegando pelo cheiro. Cada setor é um convidado que disse que não ia demorar.', 'A pesquisa do enredo durou dois meses e engordou a comissão em quarenta quilos, somados.'],
    a: [['Escolhedores de Feijão', 'bandeja'], ['Couve Fininha', 'flor'], ['Laranja pra Cortar', 'sol'], ['Trouxe Só o Gelo', 'caixa'], ['Marmita no Pote de Sorvete', 'bolo']], c: [['O Fogão Celestial', 'panela'], ['A Rede Depois do Almoço', 'lua']],
    r: ['Mexe devagar o caldo,', 'que a rua toda chegou!', 'Quem jurou que era um pouquinho', 'foi quem mais se lambuzou!'] },
  { id: 'atraso', n: 'o atraso', t: 'Já Tô Chegando: Tratado Geral do Atraso em Três Carros e Meia Hora de Tolerância', k: 'relogio', v: [3, 1, 2],
    s: ['O relógio chegou ao bairro e ninguém lhe deu confiança. A comissão de frente entra por último, e o regulamento não previu isso.', 'A sinopse foi entregue três dias depois do prazo. O júri elogiou a coerência.'],
    a: [['Acabei de Sair de Casa', 'casa'], ['Só Falta o Banho', 'caixa'], ['O Trânsito Estava Horrível', 'onibus'], ['Cinco Minutinhos', 'relogio'], ['Começaram Sem Mim', 'bolo']], c: [['O Despertador Ignorado', 'relogio'], ['A Noiva do Dia Seguinte', 'coracao']],
    r: ['Tô chegando, meu amor,', 'tô na esquina, pode olhar!', 'Quem me espera há trinta anos', 'mais cinquinho vai esperar!'] },
  { id: 'controle', n: 'o controle remoto', t: 'Quem Pegou o Controle? Mistério, Discórdia e Almofada na Sala da Família Brasileira', k: 'controle', v: [3, 1, 1],
    s: ['Um controle remoto some às oito da noite. Todos são suspeitos, inclusive o cachorro. A solução aparece no último carro, embaixo de quem mais reclamou.', 'É o primeiro enredo policial da escola. O delegado do bairro pediu para sair de destaque e ninguém teve coragem de negar.'],
    a: [['Detetives de Pantufa', 'chinelo'], ['Pilha Fraca, Tapinha Forte', 'controle'], ['O Gato Sabia de Tudo', 'gato'], ['Volume no Máximo', 'tv'], ['O Cachorro Não Depôs', 'cachorro']], c: [['A Grande Sala', 'tv'], ['Embaixo do Vovô', 'controle']],
    r: ['Levanta daí, levanta,', 'que eu já sei onde ele está!', 'Quem procura com mais gosto', 'tá sentado no lugar!'] },
  { id: 'ventilador', n: 'o ventilador', t: 'Do Leque às Três Velocidades: a Gloriosa Guerra do Ventilador contra o Verão', k: 'ventilador', v: [2, 2, 2],
    s: ['O verão invade o bairro montado no asfalto mole. O ventilador resiste, gira para os lados e só refresca quem está do outro lado da cama.', 'O barracão estava a quarenta e dois graus quando votaram. Ninguém finge que foi uma escolha artística.'],
    a: [['Asfalto Derretido', 'sol'], ['Geladeira Aberta Só pra Refrescar', 'caixa'], ['Três da Tarde sem Vento', 'relogio'], ['Batalhão do Picolé', 'bandeja'], ['Girando pro Lado Errado', 'ventilador']], c: [['O Trono do Sol', 'sol'], ['Sua Alteza na Velocidade Três', 'ventilador']],
    r: ['Gira, gira pro meu lado,', 'não me deixa derreter!', 'Minha escola é vento forte', 'e faz o verão correr!'] },
  { id: 'chinelo', n: 'o chinelo sem par', t: 'Cadê o Outro Pé? Odisseia de um Chinelo Só pelos Sete Quintais', k: 'chinelo', v: [2, 2, 1],
    s: ['Um pé de chinelo acorda sem o par e cruza o mundo atrás dele. Passa pela laje, pelo mar e pela boca de um cachorro. O par estava embaixo do sofá.', 'O carnavalesco chorou ao explicar o final. A quadra achou que era riso e aplaudiu.'],
    a: [['Tira o Pé do Sofá', 'chinelo'], ['Conserto com Prego', 'costura'], ['Boca do Cachorro', 'cachorro'], ['Marca do Sol no Pé', 'sol'], ['Chinelada Pedagógica', 'chinelo']], c: [['O Oceano do Quintal', 'peixe'], ['Embaixo do Sofá, Onde Mora Tudo', 'controle']],
    r: ['Se um pé só já foi tão longe,', 'imagina o par inteiro!', 'Vai na frente, meu chinelo,', 'que eu te alcanço em fevereiro!'] },
  { id: 'costura', n: 'as costureiras', t: 'Linha, Agulha e Madrugada: as Mãos que Vestem a Festa dos Outros', k: 'costura', v: [2, 3, 3], serio: 1,
    s: ['A costureira termina trezentas fantasias e vê o desfile pela TV, cochilando. Este ano ela entra na avenida, e o primeiro carro é a máquina dela.', 'Cada ala leva bordado, por dentro da gola, o nome de quem costurou. O júri não vai ver. Foi combinado assim.'],
    a: [['Alfinete na Boca', 'costura'], ['Só Falta a Bainha', 'costura'], ['Café das Quatro da Manhã', 'cafe'], ['Retalho que Virou Rainha', 'coroa'], ['Quem Fez a Sua Roupa?', 'maos']], c: [['A Máquina de Pedal', 'costura'], ['Lugar Marcado na Primeira Fila', 'cadeira']],
    r: ['Passa a linha, dá o nó,', 'que a cidade vai brilhar!', 'Hoje quem costura a festa', 'veio pra dentro sambar!'] },
  { id: 'maos', n: 'quem ergueu a cidade', t: 'Quem Levantou Esta Cidade? As Mãos que o Cartão-Postal Cortou da Foto', k: 'maos', v: [2, 3, 3], serio: 1,
    s: ['A história oficial agradece aos engenheiros. A escola foi atrás da folha de pagamento: pedreiros, lavadeiras, carregadoras, gente preta que ergueu a cidade e foi morar longe dela.', 'O enredo tem trezentos nomes, todos pesquisados em cartório. O samba canta doze. Os outros vão escritos no chão do último carro.'],
    a: [['Lavadeiras do Rio que Virou Avenida', 'caixa'], ['Carregadores de Pedra', 'montanha'], ['Marmita Fria ao Meio-Dia', 'panela'], ['Último Ônibus pra Casa', 'onibus'], ['Nomes que Não Estão na Placa', 'livro']], c: [['O Prédio e Quem Ficou Embaixo', 'predio'], ['A Foto Inteira', 'maos']],
    r: ['Lê meu nome nessa placa,', 'que a parede eu levantei!', 'Hoje eu entro pela frente', 'na cidade que eu criei!'] },
  { id: 'quintal', n: 'o quintal do samba', t: 'O Quintal Resiste: Quando Samba Dava Cadeia e a Vizinha Vigiava o Portão', k: 'pandeiro', v: [2, 3, 2], serio: 1,
    s: ['Houve um tempo em que andar com pandeiro na rua bastava para dormir na delegacia. O samba se guardou nos quintais das mulheres mais velhas, que tinham comida, respeito e um portão bem trancado.', 'A velha guarda ajudou a escrever. Quando faltava documento, sobrava alguém que estava lá.'],
    a: [['Vigia do Portão', 'coruja'], ['Pandeiro Debaixo do Casaco', 'pandeiro'], ['Prato, Faca e Caixa de Fósforo', 'colher'], ['Donas do Quintal', 'flor'], ['Aprenderam de Ouvido', 'violao']], c: [['O Quintal da Tia', 'casa'], ['O Pandeiro Devolvido', 'pandeiro']],
    r: ['Bate palma no quintal,', 'que o portão não vai abrir!', 'Quem prendeu nosso pandeiro', 'hoje paga pra assistir!'] },
  { id: 'letra', n: 'a professora do morro', t: 'Embalagem de Sabão: a Professora sem Diploma que Ensinou o Morro a Ler', k: 'livro', v: [2, 3, 2], serio: 1,
    s: ['Ela não tinha cartilha, então ensinou com rótulo de sabão, placa de ônibus e bula. Quarenta anos depois, foi uma aluna quem assinou o diploma dela.', 'A escola inteira aprendeu a escrever o nome da professora. Três diretores descobriram que escreviam o próprio errado.'],
    a: [['Letra de Rótulo', 'livro'], ['Caderno Dividido em Dois', 'mochila'], ['Placa de Ônibus Soletrada', 'onibus'], ['A Primeira Carta', 'carta'], ['Assinatura no Lugar do Dedão', 'capelo']], c: [['A Sala Embaixo da Árvore', 'livro'], ['O Diploma da Professora', 'capelo']],
    r: ['Junta a letra, junta a rua,', 'soletrou, já sabe andar!', 'Quem escreve o próprio nome', 'ninguém mais pode apagar!'] },
  { id: 'mosquito', n: 'o mosquito', t: 'Zum: a Noite em que um Mosquito Só Venceu Quatro Travesseiros', k: 'mosquito', v: [3, 1, 2],
    s: ['São três da manhã e alguém acende a luz. O mosquito some. Alguém apaga a luz. O resto do enredo é essa guerra, em cinco alas e um tapa na própria cara.', 'A bateria prometeu imitar o zumbido. Setenta mil pessoas vão se coçar ao mesmo tempo.'],
    a: [['Acende a Luz', 'vela'], ['Apaga a Luz', 'lua'], ['Tapa na Própria Orelha', 'maos'], ['Lençol até o Nariz', 'coruja'], ['Ventilador na Cara', 'ventilador']], c: [['O Quarto Gigante', 'lua'], ['O Vencedor', 'mosquito']],
    r: ['Zum no ouvido, zum no pé,', 'zum na hora de dormir!', 'Eu não durmo, ele não dorme:', 'então bora se divertir!'] },
  { id: 'insonia', n: 'a insônia', t: 'Insônia: Viagem Fantástica ao Teto do Quarto', k: 'lua', v: [2, 3, 1],
    s: ['Uma pessoa deita às dez. Às quatro já ganhou três discussões antigas, reformou a casa de cabeça e decorou a mancha do teto. O dia amanhece no último carro.', 'A ideia veio às quatro e dez da manhã e foi enviada no grupo às quatro e onze. Doze pessoas responderam na hora.'],
    a: [['A Resposta que Eu Devia Ter Dado', 'microfone'], ['Será que Fechei o Gás?', 'casa'], ['Só Mais uma Olhadinha', 'celular'], ['Boletos Voadores', 'boleto'], ['Galo Precoce', 'relogio']], c: [['O Teto', 'lua'], ['Agora que Eu Ia Dormir', 'sol']],
    r: ['Fecha o olho, conta até mil,', 'deixa a lua te ninar!', 'Se o sono não vem pra escola,', 'a escola vai buscar!'] },
  { id: 'jaca', n: 'a jaca', t: 'Cai ou Não Cai: Vida, Paixão e Queda de uma Jaca na Rua de Baixo', k: 'jaca', v: [3, 1, 2],
    s: ['Há seis meses uma jaca ameaça cair na rua. O bairro muda de calçada, ninguém estaciona e ninguém fala de outra coisa. É um suspense.', 'O final foi mantido em segredo até dos carros alegóricos. A jaca do carro 2 está presa por um barbante.'],
    a: [['Passa Correndo', 'chinelo'], ['Capacete de Panela', 'panela'], ['Visgo na Mão', 'maos'], ['Apostas da Esquina', 'moedas'], ['Doce da Vizinha', 'bandeja']], c: [['O Pé de Jaca', 'jaca'], ['O Dia do Baque', 'estrela']],
    r: ['Cai, não cai, não cai, já foi!', 'Corre, povo, sai de lá!', 'Minha escola é fruta grande:', 'onde cai, manda avisar!'] },
  { id: 'agua', n: 'a caixa-d\'água', t: 'Se Subir Água Hoje: Cantiga da Caixa-d\'Água e do Balde de Prontidão', k: 'caixa', v: [2, 2, 2],
    s: ['A água chega à uma da manhã e a vizinhança inteira acorda para encher balde. A festa vai até o sol nascer, porque depois disso ninguém dorme mesmo.', 'A companhia de água pediu para ler a sinopse antes. A escola respondeu que ligasse no horário comercial.'],
    a: [['Balde de Prontidão', 'caixa'], ['Banho de Caneca', 'colher'], ['Grita Quando Chegar', 'microfone'], ['Varal de Madrugada', 'costura'], ['Boia Vazando', 'peixe']], c: [['A Grande Caixa Azul', 'caixa'], ['Dilúvio de Alegria', 'chuva']],
    r: ['Sobe, água, sobe a rua,', 'vem bater no meu quintal!', 'Se essa caixa transbordar,', 'já começa o Carnaval!'] },
  { id: 'fiado', n: 'o caderninho do bar', t: 'Fiado Só Amanhã: a Civilização Contada por um Caderninho de Bar', k: 'moedas', v: [3, 2, 1],
    s: ['Tudo o que o bairro viveu está no caderninho: casamentos, greves, finais e quem pagou. A última página mostra que quem mais devia era o dono.', 'O bar da esquina emprestou o caderno original para pesquisa, com três páginas grampeadas e um aviso.'],
    a: [['Pendura Essa', 'moedas'], ['Conta de Casamento', 'coracao'], ['Dominó a Dinheiro', 'bandeja'], ['Conselho sem Ninguém Pedir', 'microfone'], ['Saideira das Saideiras', 'relogio']], c: [['O Balcão', 'bandeja'], ['A Página Grampeada', 'livro']],
    r: ['Anota aí, meu amigo,', 'que amanhã eu vou pagar!', 'Amanhã não chega nunca', 'e a escola vai passar!'] },
  { id: 'cidade', n: 'a sua cidade', t: G => `${cid(G)}, Eu Te Conto: Tudo o que a Placa de Boas-Vindas Não Teve Coragem de Dizer`, k: 'predio', v: [3, 2, 2],
    s: [G => `A escola homenageia ${cid(G)} sem pedir um centavo à prefeitura, e por isso pode falar do buraco.`, G => `Perguntaram a duzentos moradores o que ${cid(G)} tem de melhor. Cento e noventa responderam falando mal, com muito carinho.`],
    a: [['Buraco com Nome e Sobrenome', 'montanha'], ['Praça em Reforma desde Sempre', 'predio'], ['Comida que Só Tem Aqui', 'bandeja'], ['Quem Saiu e Voltou', 'mala'], ['Quem Nunca Saiu', 'casa']], c: [['A Placa de Boas-Vindas', 'globo'], ['A Cidade Vista de Cima', 'predio']],
    r: ['Minha terra tem defeito,', 'mas só eu posso falar!', 'Quem vier falar de fora', 'vai ter que me aguentar!'] },
  { id: 'ponto2', n: 'quem trabalha', t: 'Batendo o Ponto: Exaltação a Quem Acorda Antes do Galo', k: 'cracha', v: [3, 2, 1], ok: G => !!G.job,
    s: [() => `A escola pediu a cada componente que contasse o pior dia de trabalho e recebeu quatro horas de áudio.${oficio() ? ` O seu, de ${oficio()}, virou uma ala.` : ''}`, () => `O enredo é sobre trabalho, e por isso todo mundo chegou cansado ao ensaio.${oficio() ? ` Tem uma ala inteira vestida de ${oficio()}, com as olheiras certas.` : ''}`],
    a: G => [['Despertador das Cinco', 'relogio'], ['Marmita no Colo', 'panela'], [G && G.job && oficio() ? `Profissão: ${oficio()}` : 'Profissão: Todas', 'cracha'], ['Reunião que Podia Ser Bilhete', 'carta'], ['Sexta, Seis da Tarde', 'sol']], c: [['O Relógio de Ponto', 'relogio'], ['Domingo à Tarde', 'chinelo']],
    r: ['Bate o ponto, bate o surdo,', 'bate a porta e vem pra cá!', 'Quem carrega a semana inteira', 'tem direito de sambar!'] },
  { id: 'fila', n: 'o tempo das filas', t: 'Naquele Tempo Tinha Fila: Memórias de Quando Gente Atendia Gente', k: 'robo', v: [2, 3, 2], ok: G => G.year >= 2050,
    s: ['Os mais velhos contam e os netos não acreditam: havia caixa, cobrador, balconista, e a pessoa do outro lado às vezes perguntava da sua mãe.', 'Dois robôs desfilam de destaque. Pediram para levar o próprio carregador e um lanche, que não comeram.'],
    a: [['Senha Número Oitenta', 'boleto'], ['Cobrador que Sabia Seu Nome', 'onibus'], ['Moça do Cafezinho', 'cafe'], ['Aperte Um', 'celular'], ['Robôs com Saudade', 'robo']], c: [['O Balcão de Atendimento', 'cracha'], ['O Robô que Aprendeu a Perguntar', 'robo']],
    r: ['Chama a senha, chama o nome,', 'pergunta como eu estou!', 'A máquina sabe tudo', 'e nunca me perguntou'] },
  { id: 'nave', n: 'os extraterrestres', t: 'Eles Vieram e Não Acharam Vaga: Contato Imediato em Dia de Feira', k: 'disco', v: [3, 1, 3],
    s: ['Uma nave pousa na rua da feira e leva multa. Os visitantes descobrem o pastel, desistem da invasão e abrem uma barraca.', 'O carro da nave tem luz, fumaça e um botão que ninguém sabe para que serve. Está escrito "não".'],
    a: [['Flanelinha Espacial', 'disco'], ['Pastel Interplanetário', 'bandeja'], ['Levem-me ao Seu Fiscal', 'cracha'], ['Três Olhos, Nenhum Troco', 'moedas'], ['Invasão Adiada por Chuva', 'chuva']], c: [['A Nave em Fila Dupla', 'disco'], ['A Barraca da Galáxia', 'estrela']],
    r: ['Desce, nave, encosta ali,', 'que a barraca vai abrir!', 'Quem provou nosso pastel', 'nunca mais quis invadir!'] },
  { id: 'domingo', n: 'o domingo', t: 'Domingo Não Acaba: a Revolta Geral contra a Noite que Tem Cheiro de Segunda', k: 'sol', v: [3, 2, 1],
    s: ['O domingo é sequestrado às seis da tarde. A avenida inteira sai para resgatá-lo, de chinelo, sem muita pressa.', 'A votação do enredo foi num domingo, às sete da noite, e o clima ajudou.'],
    a: [['Macarronada com Primo', 'panela'], ['Cochilo no Sofá', 'lua'], ['Futebol no Fundo', 'bola'], ['Mochila que Ninguém Arrumou', 'mochila'], ['Aperto no Peito das Seis', 'coracao']], c: [['O Almoço Infinito', 'bandeja'], ['A Segunda-Feira Acorrentada', 'grade']],
    r: ['Segura o sol, segura a tarde,', 'não deixa a noite chegar!', 'Domingo que é de verdade', 'tem segunda pra descansar!'] },
  { id: 'feira', n: 'a feira de terça', t: 'Um É Três, Dois É Cinco: Ópera Popular da Feira de Terça', k: 'chuchu', v: [3, 2, 2],
    s: ['Soprano de tomate, tenor de peixe e coro de sacolas. O maestro é o homem da banana, rouco desde que se tem notícia.', 'Três feirantes vão puxar o samba junto com o carro de som. O carro de som já reclamou do volume.'],
    a: [['Coro da Sacola Rasgada', 'mala'], ['Tenor do Peixe', 'peixe'], ['Prova, Freguesia!', 'jaca'], ['Xepa Triunfal', 'chuchu'], ['Caldo de Cana', 'bandeja']], c: [['A Barraca-Catedral', 'chuchu'], ['A Hora da Xepa', 'relogio']],
    r: ['Leva hoje, leva agora,', 'leva antes de acabar!', 'Minha escola é fim de feira:', 'tudo é bom e vai sobrar!'] },
  { id: 'laje', n: 'a laje', t: 'Vou Bater a Laje: Catedral de Fim de Semana em Três Andares e uma Promessa de Churrasco', k: 'casa', v: [3, 2, 2],
    s: ['Vinte amigos prometem ajudar, nove aparecem e quatro trabalham. A laje sobe assim mesmo. No fim do desfile chove, claro.', 'O último carro foi projetado para parecer inacabado. O engenheiro da escola garante que essa parte ele conseguiu.'],
    a: [['Vinte que Prometeram', 'celular'], ['Nove que Vieram', 'chinelo'], ['Carrinho de Mão Olímpico', 'bicicleta'], ['Palpiteiros de Obra', 'cafe'], ['Vaso no Vergalhão', 'cacto']], c: [['A Betoneira Sagrada', 'caixa'], ['Segundo Andar, um Dia', 'casa']],
    r: ['Sobe a massa, sobe o balde,', 'sobe quem disse que vem!', 'Lá na laje da escola', 'sempre cabe mais alguém!'] },
  { id: 'avo', n: 'as avós', t: 'Já Comeu? A Filosofia das Avós em Sete Potes de Sorvete com Feijão Dentro', k: 'bolo', v: [3, 3, 2],
    s: ['Toda avó tem um pote de sorvete no congelador, e nunca é sorvete. A escola abre os sete potes e encontra a família inteira.', 'Quarenta avós fiscalizaram o barracão. Nenhum componente emagreceu desde então.'],
    a: [['Casaco em Dia de Sol', 'sol'], ['Bênção, Vó', 'maos'], ['Novela no Volume Quarenta', 'tv'], ['Dinheirinho Dobrado na Mão', 'moedas'], ['Leva um Pedaço pra Viagem', 'bolo']], c: [['O Congelador dos Enganos', 'peixe'], ['A Cadeira de Balanço', 'cadeira']],
    r: ['Come mais um pouco, filho,', 'que você está fininho!', 'Minha escola é colo quente', 'e marmita pro caminho!'] },
  { id: 'cortina', n: 'a vizinha da janela', t: 'Eu Não Vi Nada: Memórias da Vizinha que Viu Tudo pela Fresta da Cortina', k: 'coruja', v: [3, 2, 1],
    s: ['Ela não é de falar da vida de ninguém, mas o enredo tem cinco setores.', 'A pesquisa foi feita com uma única entrevista, de nove horas, no portão.'],
    a: [['Fresta da Cortina', 'coruja'], ['Mudança às Onze da Noite', 'mala'], ['De Quem É Esse Carro?', 'bicicleta'], ['Açúcar Emprestado', 'cafe'], ['Dizem, Eu Não Sei', 'celular']], c: [['A Janela', 'casa'], ['O Arquivo Geral da Rua', 'livro']],
    r: ['Não sou eu que estou dizendo,', 'foi a rua que falou!', 'Minha escola passa agora', 'e a cortina balançou!'] }
];

// ======================================================================
// OS PEPINOS DO BARRACÃO
// o: [botão, efeito nos quesitos, resultado, extra]  ·  extra: { v: marca no desfile, ch: chance de dar certo, m2/r2/v2: se der errado, mor: moral, p: povo }
// ======================================================================
T.PEP = [
  { id: 'cola', i: '🧴', t: 'Acabou a cola', d: 'Faltam 340 fantasias, dois dias e a cola quente. Sobraram dois tubos de cola escolar e a fé.', o: [
    ['Grampear tudo', { fa: -1, ev: 1 }, 'As fantasias ficaram firmes. A escola inteira desfilou muito reta, para não se espetar.'],
    ['Pedir de porta em porta', { fa: 1, ha: 1 }, 'Voltaram onze tubos de cola, um de silicone e um bolo de fubá. O bolo não colou nada, mas segurou a madrugada.', { mor: 6, v: 'vizinhos' }],
    ['Fita prateada em tudo', { fa: 1, al: -1 }, 'De longe parecia bordado. De perto parecia encomenda.', { v: 'fita' }]] },
  { id: 'portao', i: '🚪', t: 'O carro não passa no portão', d: 'O abre-alas ficou lindo e quarenta centímetros mais alto do que o portão do barracão.', o: [
    ['Serrar a parte de cima', { al: -1, ev: 1 }, 'A metade de baixo foi rodando e a de cima foi no colo. A arquibancada achou que era o conceito.', { v: 'serra', p: 1 }],
    ['Derrubar o portão', { al: 2 }, 'O carro saiu inteiro. O portão virou piso da ala 5, e o barracão dormiu aberto uma semana.', { mor: -2 }],
    ['Murchar os pneus e torcer', { al: 2 }, 'Passou raspando, com um pedreiro deitado no chão gritando "vem". Ele nem é da escola.', { ch: 0.5, m2: { ev: -2 }, r2: 'O carro passou no portão. Depois disso, com os pneus murchos, não passou em mais nada, e quarenta pessoas empurraram.', v2: 'empurra' }]] },
  { id: 'chuva', i: '🌧️', t: 'Temporal às nove', d: 'A previsão é de temporal às nove da noite. A escola entra às nove e cinco.', o: [
    ['Capa transparente em todo mundo', { fa: 1, ha: -1 }, 'As fantasias chegaram secas e lindas. Os componentes chegaram cozidos no vapor.', { v: 'chuva' }],
    ['Ignorar e cantar mais alto', { ha: 3 }, 'Choveu, ninguém correu, e a escola cantou tão alto que o trovão pareceu combinado com a bateria.', { v: 'chuva', ch: 0.55, m2: { fa: -2, ha: 1 }, r2: 'A escola cantou bonito e desbotou inteira. A ala azul terminou o desfile numa cor que ainda não tem nome.' }],
    ['Trocar pena por plástico', { fa: -1, ev: 2 }, 'O plástico não encharcou nem pesou. Fez um barulho de sacola que o jurado anotou como "textura".', { v: 'chuva' }]] },
  { id: 'altura', i: '🪜', t: 'O destaque tem vertigem', d: 'O destaque do segundo carro, a nove metros do chão, acabou de contar que tem medo de altura. Contou lá de cima.', o: [
    ['Subir e segurar a mão dele', { al: 1, ha: 1 }, 'Você foi agachad{o} atrás do trono o desfile inteiro, só com a mão para fora. A TV elogiou a mão.', { mor: 5 }],
    ['Trocar por um manequim', { al: -1, ev: 1 }, 'O manequim desfilou sem errar e sem piscar. A transmissão elogiou a serenidade.', { p: 1 }],
    ['Baixar o trono para dois metros', { al: 1, en: -1 }, 'Lá de baixo ele sorriu, sambou e mandou beijo. O carro ficou com cara de banquinho, mas um banquinho feliz.', { mor: 2 }]] },
  { id: 'quebrou', i: '🚌', t: 'O ônibus da ala quebrou', d: c => `O ônibus da ala 4 parou na estrada, a onze quilômetros da avenida, com setenta pessoas vestidas de ${c.pc}.`, o: [
    ['Mandar os carretos do bairro', { ev: 1 }, 'Chegaram em nove viagens, cheirando a mudança. Uma pessoa veio dentro de um guarda-roupa.', { mor: 2 }],
    ['Fundir a ala com outra', { en: -1, ev: 1 }, 'O júri tentou entender a mistura por três minutos e deu o benefício da dúvida.'],
    ['Que venham a pé, cantando', { ha: 3 }, 'Vieram pelo acostamento, cantando, e chegaram com mais quarenta pessoas do que saíram.', { ch: 0.5, m2: { ev: -2 }, r2: 'Chegaram no fim do desfile, sem fôlego e sem sapato. Desfilaram assim mesmo, atrás do caminhão da limpeza.' }]] },
  { id: 'letra', i: '📜', t: 'Ninguém decorou o samba', d: 'No ensaio a escola cantou bem o refrão. O resto foi "lá, lá, lá", com muita convicção.', o: [
    ['Colar a letra nas costas da fila da frente', { ha: 2, fa: -1 }, 'Funcionou para todo mundo, menos para a primeira fila, que cantou de memória e inventou uma estrofe.'],
    ['Ensaiar na rua até a vizinhança decorar', { ha: 2 }, 'Na terceira noite, a senhora do 42 já corrigia o puxador pela janela.', { v: 'vizinhos', mor: 2 }],
    ['Assumir o "lá, lá, lá"', { sa: -1, ha: 1 }, 'Foi a parte mais cantada do Carnaval. O compositor não quis comentar.', { p: 1 }]] },
  { id: 'luz', i: '💡', t: 'Caiu a luz do barracão', d: 'Faltam três dias, o barracão está no escuro e o último carro precisa de seis mil lâmpadas acesas.', o: [
    ['Lanterna de celular na mão de todos', { ha: 1 }, 'O carro passou apagado, cercado de luzinhas. Parecia um aniversário enorme.', { v: 'apagao', p: 1 }],
    ['Puxar uma extensão da padaria', { al: 3 }, 'Deu certo. O carro acendeu inteiro, e a padaria pediu só para constar nos agradecimentos.', { ch: 0.6, m2: { al: -2 }, r2: 'O carro acendeu por quatro segundos magníficos. A padaria, o carro e o quarteirão apagaram juntos.', v2: 'apagao' }],
    ['Refazer tudo com papel laminado', { al: 1, fa: -1 }, 'O barracão virou a noite dobrando papel. De manhã, ninguém tinha mais digital.']] },
  { id: 'bege', i: '🧵', t: 'O azul veio bege', d: 'Encomendaram trezentos metros de tecido azul. Chegaram trezentos metros de bege. A loja diz que é azul, "dependendo da luz".', o: [
    ['Tingir no tanque, de madrugada', { fa: 2 }, 'O tecido ficou azul, o tanque ficou azul, e a escola tem a mão azul até a Páscoa.', { ch: 0.65, m2: { fa: -1 }, r2: 'O tecido ficou verde. Ninguém sabe explicar, nem o tanque.' }],
    ['Assumir o bege e mudar a explicação', { fa: -1, en: 2 }, 'Na sinopse, a ala virou "A Dúvida". Um jurado escreveu "corajoso".'],
    ['Trocar com a escola rival', { fa: 1 }, 'A rival precisava de bege. As duas juram que saíram ganhando, e as duas contam a história ao contrário.', { mor: -2 }]] },
  { id: 'tempo', i: '⏱️', t: 'Tem gente demais', d: 'Com todo mundo que apareceu, a escola leva 96 minutos para passar. O limite é 80.', o: [
    ['Cortar uma ala', { ev: 2 }, 'A ala cortada desfilou assim mesmo, na calçada, do lado de fora da grade, no ritmo certo.', { mor: -4 }],
    ['Pedir para andar mais rápido', { ev: 1 }, 'Deu 79 minutos e 40 segundos. A ala das baianas chegou à frente da própria roda.', { ch: 0.5, m2: { ev: -2 }, r2: 'A escola acelerou, abriu um buraco no meio e deu para ver o outro lado da avenida. O júri viu também.' }],
    ['Espremer as fileiras', { ev: 1, fa: -1 }, 'Ninguém respirou, mas ninguém estourou o tempo.']] },
  { id: 'cachorro', i: '🐕', t: 'O carro tem inquilino', d: 'Um vira-lata mora no barracão desde novembro e dorme dentro da cabeça do carro 3. Hoje é dia de tirar o carro.', o: [
    ['Deixar que ele vá junto', { ha: 2, ev: -1 }, 'Ele desceu no meio da avenida, sentou na frente do júri e bocejou. Foi aplaudido de pé.', { v: 'cachorro', p: 1 }],
    ['Negociar com uma salsicha', { ev: 1 }, 'Ele aceitou a salsicha, conferiu a segunda e liberou o carro. Profissional.', { mor: 2 }],
    ['Esperar que ele acorde', { ev: -1, ha: 1 }, 'O barracão inteiro ficou em silêncio até as onze e meia. Foi a melhor noite de sono de muita gente.', { mor: 5 }]] },
  { id: 'esquerdo', i: '👞', t: 'Duzentos pés esquerdos', d: 'Chegaram duzentos sapatos para a ala da frente. Todos são do pé esquerdo.', o: [
    ['Chinelo dourado para todos', { fa: -1, ev: 2 }, 'Pintaram duzentos chinelos numa tarde. Foi a ala que mais sorriu na chegada.'],
    ['Calçar dois esquerdos', { ev: 1, fa: 1 }, 'Ficou perfeito, desde que ninguém virasse à direita. Ninguém virou.', { ch: 0.5, m2: { ev: -2 }, r2: 'A ala foi fazendo a curva sem querer. No fim da avenida, estava de frente para o começo.' }],
    ['Bater na porta da fábrica', { fa: 1 }, 'O dono da fábrica apareceu de pijama e com a outra metade. Vai desfilar no ano que vem.', { mor: 1 }]] },
  { id: 'colchao', i: '🛏️', t: 'O patrocinador quer aparecer', d: 'Uma loja de colchões ofereceu dinheiro à escola. Só pede que o colchão apareça no enredo "de forma natural".', o: [
    ['Aceitar e fazer um carro-cama', { al: 2, en: -2 }, 'O carro ficou enorme, macio e sem nenhuma explicação. Dois destaques dormiram.'],
    ['Recusar com educação', { en: 2, al: -1 }, 'A quadra aplaudiu a recusa. A tesoureira aplaudiu com uma mão só.', { mor: 4 }],
    ['Aceitar e esconder o colchão', { al: 2 }, 'O colchão desfilou dentro da escultura. O patrocinador procurou até o fim e deu parabéns pela sutileza.', { ch: 0.55, m2: { en: -1, al: -1 }, r2: 'O colchão caiu do carro bem na frente das câmeras. Pelo menos caiu bem.' }]] },
  { id: 'barulho', i: '📢', t: 'O abaixo-assinado', d: c => `A rua de trás fez um abaixo-assinado contra o ensaio das onze da noite. O primeiro nome da lista é o de ${c.nm.pres}, que preside a escola.`, o: [
    ['Abafar os surdos com pano', { ba: -1, ha: 1 }, 'O ensaio ficou tão baixo que deu para ouvir os vizinhos cantando junto, dentro de casa.', { mor: 2 }],
    ['Convidar a rua para desfilar', { ha: 2, ev: -1 }, 'Vieram quarenta. A autora do abaixo-assinado pediu para sair no carro de som.', { v: 'vizinhos', mor: 3 }],
    ['Terminar às dez em ponto', { ev: 2, ba: -1 }, 'Com hora para acabar, todo mundo passou a chegar na hora. Ninguém sabe lidar com isso.']] },
  { id: 'cara', i: '🗿', t: 'A escultura saiu com a cara de alguém', d: c => `A escultura do carro 2 deveria ser só ${c.art}. Saiu com a cara de ${c.nm.pres}, inclusive a pinta.`, o: [
    ['Dizer que é homenagem', { en: -1, ha: 1 }, c => `${c.nm.pres} chorou, agradeceu e pagou a tinta do próprio bolso.`, { mor: 4 }],
    ['Pôr um bigode', { al: 0 }, 'Agora parece o irmão, que também é da diretoria. Resolveu e criou outro.', { p: 1 }],
    ['Refazer o rosto em uma noite', { al: 2 }, 'Às seis da manhã a escultura tinha outra cara, neutra e simpática. Ninguém dormiu, e ninguém foi reconhecido.', { ch: 0.6, m2: { al: -1 }, r2: 'O rosto novo ficou a cara da presidência também, só que surpresa.' }]] },
  { id: 'perdida', i: '🧭', t: 'A ala foi para o lugar errado', d: 'A ala 3 está pronta, linda e concentrada. Na concentração da escola adversária.', o: [
    ['Buscar correndo', { ev: 1, ha: 1 }, 'Voltaram todos, de mãos dadas, em fila, como excursão de escola primária.'],
    ['Negociar a devolução', { ha: 1 }, 'A rival devolveu a ala e, por engano, mais sete pessoas. As sete preferiram ficar.', { mor: 3 }],
    ['Deixar que desfilem duas vezes', { ha: 2, fa: -1 }, 'Desfilaram para a rival, correram pelos fundos e entraram de novo. O locutor estranhou, mas estava tarde.', { p: 1 }]] },
  { id: 'pena', i: '🪶', t: 'O preço da pluma', d: 'A pluma triplicou de preço. A verba dá uma pena e meia por passista.', o: [
    ['Desmontar espanadores', { fa: 2 }, 'De longe, um luxo. De perto, um luxo que tira pó.', { ch: 0.6, m2: { fa: -1 }, r2: 'A ala ficou bonita e a avenida ficou limpíssima. O jurado espirrou e tirou um décimo.' }],
    ['Papel crepom em camadas', { fa: 1 }, 'Foram onze mil tiras, cortadas à mão, em mesas de cozinha do bairro inteiro.', { mor: 3 }],
    ['Folha de bananeira', { en: 1 }, 'O júri achou moderno. A bananeira do vizinho achou outra coisa.', { p: 1 }]] },
  { id: 'caixa', i: '🔊', t: 'O carro de som pegou outra estação', d: 'No teste, a caixa da esquerda só tocou um programa de rádio sobre pesca.', o: [
    ['Consertar com uma colher', { sa: 2 }, 'A colher ficou lá dentro, segurando um fio. É hoje a peça mais importante da escola.', { ch: 0.6, m2: { sa: -1 }, r2: 'O samba saiu bonito, com a previsão da maré no meio da segunda estrofe.' }],
    ['Alugar o som do bailão', { sa: 1, ha: 1 }, 'O aluguel incluía um técnico, um globo espelhado e uma fumaça que ninguém conseguiu desligar.'],
    ['Cantar no gogó, a escola inteira', { ha: 3, sa: -1 }, 'Desligaram tudo e cantaram. Durante um minuto, deu para ouvir cada voz.', { mor: 3 }]] },
  { id: 'tinta', i: '🎨', t: 'Tinta fresca', d: 'A tinta do abre-alas não secou e a escola entra em quarenta minutos.', o: [
    ['Cinquenta secadores de cabelo', { al: 2, ev: -1 }, 'O bairro doou os secadores e perdeu a luz por duas horas. O carro ficou seco e com volume.', { v: 'vizinhos' }],
    ['Pôr uma plaquinha de aviso', { al: -1 }, 'A plaquinha "TINTA FRESCA" saiu em todas as fotos e virou camiseta.', { p: 1 }],
    ['Quem encostar, encostou', { al: 1, fa: -1 }, 'Terminaram o desfile com trinta componentes na cor do carro. Dois ainda estão.']] }
];

// pepino de quem ocupa cada função
T.PEPF = {
  mirim: [
    { id: 'xixi', i: '🚽', t: 'Dezoito botões', d: 'Faltam dez minutos e a sua fantasia tem dezoito botões nas costas. Você precisa ir ao banheiro.', o: [
      ['Segurar até o fim', { ev: 1 }, 'Você desfilou muito ret{o}, com as pernas juntinhas. Um jurado escreveu "postura".', { ch: 0.55, m2: { ev: -1 }, r2: 'Você passou pela avenida em velocidade de prova olímpica. Chegou ao banheiro antes da bateria.' }],
      ['Contar para a tia da ala', { ha: 1 }, 'A tia tinha um plano, uma lanterna e um lençol. Ela faz isso há vinte anos.', { mor: 3 }],
      ['Ir e voltar correndo', { ha: 1, fa: -1 }, 'Você voltou a tempo, com a fantasia abotoada até o décimo segundo.']] },
    { id: 'dente', i: '🦷', t: 'O dente caiu', d: 'Seu dente mole caiu no meio da concentração, em cima da purpurina.', o: [
      ['Sorrir com a janelinha', { ha: 2 }, 'A câmera achou a sua janelinha e não largou mais. O país inteiro viu.', { p: 1 }],
      ['Guardar no bolso da fantasia', { fa: 1 }, c => `${c.nm.cost} achou o dente em março, no fundo do baú, e telefonou.`, { mor: 2 }],
      ['Colar de volta com purpurina', { ha: 1 }, 'Não colou, mas você passou o Carnaval inteiro com a língua dourada.']] },
    { id: 'sono', i: '😴', t: 'Uma da manhã', d: 'A escola entra à uma da manhã. Você dorme às nove desde que nasceu.', o: [
      ['Cochilar em cima das plumas', { ha: 2 }, 'Você dormiu como rei e acordou com uma pena no nariz, na hora exata.', { mor: 2 }],
      ['Refrigerante e coragem', { ev: 1 }, 'Você sambou, correu, conversou com a escola inteira e só dormiu na quarta-feira.', { ch: 0.6, m2: { ev: -1 }, r2: 'O refrigerante acabou no meio da avenida. Você também.' }],
      ['Dormir no ombro de alguém e desfilar assim', { ha: 1 }, 'Você atravessou a avenida dormindo, no colo, com a fantasia impecável. Foi a foto da capa.', { p: 1 }]] }
  ],
  ala: [
    { id: 'cabeca', i: '🥵', t: 'Nove quilos na cabeça', d: c => `A sua fantasia tem ${c.uma} na cabeça. Pesa nove quilos e ninguém pensou no nariz.`, o: [
      ['Furar com uma caneta', { ha: 1 }, 'Um furinho mudou tudo. Quatro fileiras pediram a caneta emprestada.', { mor: 2 }],
      ['Aguentar calad{o}', { fa: 1, ha: 1 }, 'Você chegou ao fim com três quilos a menos e a cabeça da fantasia em pé.', { ch: 0.55, m2: { ev: -1 }, r2: 'No meio da avenida você sentou no meio-fio para respirar. A ala desviou com muita elegância, mas desviou.' }],
      ['Trocar com o mais alto da fila', { fa: 1 }, 'Nele a fantasia ficou perfeita. Em você, a dele ficou um vestido.']] },
    { id: 'turista', i: '📸', t: 'Metade da ala é nova', d: 'Metade da sua ala apareceu hoje pela primeira vez. São turistas, estão animadíssimos e acham que é uma maratona.', o: [
      ['Ensinar dois passos, só dois', { ev: 2 }, 'Eles aprenderam os dois e fizeram os dois a noite inteira. Ninguém percebeu que eram só dois.', { ch: 0.65, m2: { ev: -1 }, r2: 'Eles aprenderam os dois passos e escolheram um terceiro, para trás.' }],
      ['Colocar todos no meio da fileira', { ev: 1 }, 'Por fora, uma ala impecável. Por dentro, uma excursão.'],
      ['Aprender o passo deles', { ha: 2, ev: -1 }, 'A ala inteira fez o passo errado, juntinha. A arquibancada fez também.', { p: 1 }]] },
    { id: 'esquerda', i: '↩️', t: 'O vizinho de fila', d: 'Quem samba ao seu lado vai um pouco para a esquerda a cada compasso. No ensaio, saiu da avenida e só voltou no outro domingo.', o: [
      ['Uma fita amarrando as cinturas', { ev: 1, ha: 1 }, 'Vocês foram e voltaram juntos, como dois barcos no mesmo cais.', { mor: 2 }],
      ['Dar uns empurrões com classe', { ev: 1 }, 'Foram onze empurrões, todos no tempo do surdo. Pareceu coreografia.'],
      ['Ir junto para a esquerda', { ev: 1, ha: 1 }, 'A ala inteira foi com vocês e voltou. O júri viu uma onda.', { ch: 0.5, m2: { ev: -2 }, r2: 'Vocês dois terminaram o desfile dentro de um camarote. O bufê era bom.' }]] }
  ],
  bateria: [
    { id: 'paradinha', i: '🥁', t: 'Quatro tempos de silêncio', d: c => `${c.nm.mest} quer parar a bateria inteira por quatro tempos, bem na frente do júri. Setenta mil pessoas, e nenhum som.`, o: [
      ['Fazer a parada, valendo', { ba: 3 }, 'A bateria parou. A escola inteira continuou cantando sozinha, e a bateria voltou no lugar exato. Teve jurado que levantou.', { jogo: 'rhythm', m1: { ba: 1 }, r1: 'A parada saiu certinha, com um tamborim que entrou meio tempo antes. Todo mundo olhou para o lado. O tamborim também.', m2: { ba: -2 }, r2: 'A bateria parou lindamente. A volta foi em três momentos diferentes.' }],
      ['Fazer uma mais curta', { ba: 1 }, 'Foram dois tempos. Deu para sentir o frio na barriga e ninguém precisou de terapia.'],
      ['Tocar reto', { ev: 1 }, c => `${c.nm.mest} concordou com a cabeça e discordou com o resto do corpo.`]] },
    { id: 'baqueta', i: '🥢', t: 'A baqueta quebrou', d: 'Sua baqueta quebrou na concentração, faltando um minuto.', o: [
      ['Colher de pau da feijoada', { ba: 2 }, 'O som saiu mais gordo. A cozinha pediu a colher de volta e o mestre pediu para comprar a colher.', { ch: 0.65, m2: { ba: -1 }, r2: 'A colher soltou uma lasca no refrão. Você tocou o resto com metade dela e com a sobrancelha.' }],
      ['Cabo de vassoura', { ba: 1 }, 'Funcionou tão bem que hoje existe uma vassoura sem cabo na quadra, com o seu nome.'],
      ['Pedir emprestada e ficar devendo', { ba: 1 }, 'Você ficou devendo um favor a um tocador de cuíca. Ele ainda não cobrou, e isso preocupa.', { mor: 1 }]] },
    { id: 'menino', i: '🧒', t: 'O menino da calçada', d: 'Um menino de doze anos acompanha o ensaio da calçada, batendo num balde. Ele toca melhor do que você e não tem vaga.', o: [
      ['Pedir a vaga dele ao mestre', { ba: 2 }, 'Ele entrou com o balde. O mestre ofereceu um tamborim e o menino disse que ia pensar.', { mor: 6 }],
      ['Trocar aulas com ele', { ba: 1 }, 'Você ensinou a entrada. Ele ensinou todo o resto.', { mor: 4 }],
      ['Fingir que não ouviu', { ba: 0 }, 'Você passou a semana ouvindo o balde na sua cabeça, sempre no tempo certo.', { mor: -5 }]] }
  ],
  passista: [
    { id: 'salto', i: '👠', t: 'O sapato quebrou', d: 'O sapato quebrou a dez metros da entrada.', o: [
      ['Tirar o outro e ir descalç{o}', { ha: 2 }, 'Você sambou no asfalto quente como se fosse um palpite do chão. A foto rodou o país.', { ch: 0.6, m2: { ha: 1, ev: -1 }, r2: 'O chão estava a cinquenta graus. Ninguém nunca viu um samba no pé tão rápido.' }],
      ['Fita, cola e fé', { fa: 1 }, 'Aguentou até a dispersão e desmontou sozinho, na hora, como quem cumpriu a missão.', { v: 'fita', ch: 0.6, m2: { fa: -1 }, r2: 'O sapato soltou no meio de um giro e foi parar na arquibancada. Quem pegou não devolve.' }],
      ['Trocar com quem não vai desfilar', { fa: 1 }, 'Era dois números maior. Você sambou dentro dele, como quem mora de favor.']] },
    { id: 'camera', i: '🎥', t: 'Três segundos de TV', d: 'A câmera vai passar três segundos em você. O diretor já avisou quais.', o: [
      ['Mandar um beijo para casa', { ha: 1 }, c => `Você mandou o beijo${c.mae ? `, e ${c.mae} gravou, regravou e mostrou para o porteiro` : ' e ele chegou, de um jeito ou de outro'}.`, { mor: 2 }],
      ['Esquecer que ela existe', { ev: 1, ha: 1 }, 'Você sambou para a rua, e foi o melhor trecho da transmissão.'],
      ['Fazer o passo que ninguém ensaiou', { ha: 3 }, 'Você inventou um passo ao vivo. Segunda-feira ele já tinha nome e dor no joelho.', { ch: 0.5, m2: { ev: -1 }, r2: 'Você inventou um passo ao vivo. A comentarista perguntou se estava tudo bem.' }]] },
    { id: 'aula', i: '👧', t: 'As três sombras', d: 'Três crianças copiam cada passo seu no ensaio, inclusive o tropeço.', o: [
      ['Ensinar o passo devagar', { ha: 1, ev: 1 }, 'Uma delas pegou em dez minutos. As outras duas estão achando que você ensinou errado.', { mor: 5 }],
      ['Transformar o tropeço em passo', { ev: 2 }, 'Agora a ala inteira tropeça junto, no tempo. É a parte mais aplaudida.', { p: 1 }],
      ['Fingir que foi de propósito', { ha: 1 }, 'Elas acreditaram. Você também, depois do terceiro ensaio.']] }
  ],
  casal: [
    { id: 'vento', i: '🌬️', t: 'Vento na avenida', d: 'A previsão é de vento forte. A bandeira não pode enrolar, e o vento não leu o regulamento.', o: [
      ['Encurtar os giros', { mp: 1 }, 'Vocês dançaram pequeno e limpo. A bandeira obedeceu como criança em visita.'],
      ['Girar contra o vento', { mp: 3 }, 'O pano abriu inteiro, estalou e ficou parado no ar um segundo a mais do que a física permite.', { ch: 0.5, m2: { mp: -2 }, r2: 'A bandeira enrolou no mastro e no chapéu. Vocês desenrolaram dançando, mas os três jurados viram.' }],
      ['Moedas costuradas na barra', { mp: 2, fa: -1 }, c => `Truque de ${c.nm.cost}. A bandeira ficou reta e tilintou no silêncio, muito de leve.`]] },
    { id: 'briga', i: '🙊', t: 'Quatro dias sem conversa', d: c => `${c.nm.par} não fala com você desde quinta, por causa de um giro. Cada um tem certeza de que foi o outro.`, o: [
      ['Pedir desculpas pelo giro', { mp: 2 }, c => `${c.nm.par} respondeu que o giro foi culpa sua mesmo, e os dois riram. Dançaram como no primeiro ano.`, { mor: 2 }],
      ['Dançar brigados', { mp: 3 }, 'Um jurado escreveu: "intensidade rara". Era raiva.', { ch: 0.45, m2: { mp: -1 }, r2: 'Vocês dançaram sem se olhar, e o quesito é justamente sobre isso.' }],
      ['Mandar recado pela costureira', { mp: 1, fa: 1 }, c => `${c.nm.cost} levou o recado, voltou com outro e, no quinto, trancou os dois no ateliê.`]] },
    { id: 'peso', i: '🪨', t: 'Vinte e dois quilos de leveza', d: 'A sua roupa pesa vinte e dois quilos. O regulamento pede leveza.', o: [
      ['Tirar metade das pedras', { mp: 2, fa: -1 }, 'As pedras tiradas foram para a ala das crianças, que ficou caríssima.'],
      ['Treinar com sacos de arroz', { mp: 2 }, 'Na avenida, a roupa pareceu pluma. O arroz virou carreteiro na quadra.', { mor: 1 }],
      ['Sorrir como se não pesasse nada', { mp: 2 }, 'O sorriso segurou os vinte e dois quilos até a última cabine. Depois ninguém segurou nada.', { ch: 0.6, m2: { mp: -1 }, r2: 'O sorriso aguentou. O joelho pediu a palavra no terceiro módulo.' }]] }
  ],
  velha: [
    { id: 'joelho', i: '🦵', t: 'O joelho avisou', d: 'O seu joelho avisou que vai chover e que ele não vai.', o: [
      ['Girar menos e cantar mais', { ha: 2 }, 'Você cantou por três fileiras. A menina da frente aprendeu a segunda estrofe ouvindo você.'],
      ['Desfilar sentad{o} no último carro', { al: 1 }, 'Puseram uma cadeira bonita e um leque. Você acenou como quem inaugura alguma coisa.', { mor: 2 }],
      ['Negociar com o joelho', { ev: 2 }, 'Ele aceitou uma hora de avenida em troca de quinze dias de sofá. Trato cumprido dos dois lados.', { ch: 0.6, m2: { ev: -1 }, r2: 'O joelho assinou, leu melhor o contrato na metade da avenida e parou.' }]] },
    { id: 'moderno', i: '👗', t: 'Uma roupa mais jovem', d: 'Um diretor novo quer trocar a roupa da sua ala por "algo mais leve, mais jovem, mais dinâmico".', o: [
      ['Contar quem usou aquela roupa antes', { en: 2, ha: 1 }, 'Você contou nome por nome, desde a primeira. No quinto, o diretor desligou a apresentação e pediu desculpas em pé.', { mor: 6 }],
      ['Fazer ele vestir por dez minutos', { fa: 1 }, 'Ele vestiu, girou, entendeu e não quis mais tirar.', { p: 1 }],
      ['Concordar e não mudar nada', { fa: 2 }, 'No desfile ele elogiou a mudança. Ninguém contou.']] },
    { id: 'nome', i: '📖', t: 'De onde vem o nome', d: c => `A ala jovem confessou que não sabe por que a escola se chama ${c.E.n}. Uns acham que é por causa de um aplicativo.`, o: [
      ['Contar na quadra, com microfone', { ha: 2 }, 'Você falou quarenta minutos e ninguém mexeu no celular. Um menino gravou inteiro e legendou.', { mor: 5 }],
      ['Escrever no muro da quadra', { en: 1, ha: 1 }, 'O muro ficou com a história e com dois erros de português, que já viraram patrimônio.', { mor: 3 }],
      ['Inventar uma versão melhor', { sa: 1 }, 'Você inventou. A versão pegou. Agora existem duas, e a verdadeira perde por pouco.', { p: 1 }]] }
  ],
  barracao: [
    { id: 'nariz', i: '👃', t: 'O nariz caiu', d: 'A escultura principal está pronta, menos o nariz, que caiu às seis da tarde e saiu rolando pela rua.', o: [
      ['Correr atrás do nariz', { al: 2 }, 'Você alcançou o nariz na descida, com a ajuda de dois motoboys. Encaixou perfeito.', { ch: 0.65, m2: { al: -1 }, r2: 'O nariz foi levado pelo caminhão de lixo. Em algum aterro existe um nariz de dois metros.' }],
      ['Esculpir outro com pão velho', { al: 1 }, 'Ninguém notou, exceto os pombos.', { p: 1 }],
      ['Dizer que é uma escultura moderna', { en: 1 }, 'O júri elogiou "a ausência". Você anotou a palavra para o ano que vem.']] },
    { id: 'chapeus', i: '🌙', t: 'Noventa chapéus', d: c => `São quatro da manhã, faltam noventa chapéus e só sobraram você e ${c.nm.cost}.`, o: [
      ['Café, linha e conversa', { fa: 2 }, c => `Vocês terminaram às nove. ${c.nm.cost} contou a vida inteira e pediu para você não repetir a parte do circo.`, { mor: 4 }],
      ['Inventar um chapéu mais simples', { fa: 1, ev: 1 }, 'O modelo novo ficou pronto em duas horas e não voou da cabeça de ninguém.'],
      ['Acordar a rua', { fa: 2, ha: 1 }, 'Vieram vinte pessoas de pijama. O último chapéu foi colado por um carteiro que só estava passando.', { v: 'vizinhos' }]] },
    { id: 'segredo', i: '🤫', t: 'Vazou uma foto', d: 'Alguém fotografou o carro coberto com lona. Na foto dá para ver um pé.', o: [
      ['Espalhar três fotos falsas', { co: 1, en: 1 }, 'A rival gastou uma semana se preparando para enfrentar uma girafa.', { p: 1 }],
      ['Cobrar para mostrar o resto', { fa: 1 }, 'A vaquinha do segredo pagou a tinta que faltava. O segredo durou até as quatro.', { mor: 2 }],
      ['Trocar o pé', { al: 1 }, 'Agora o carro tem um pé diferente do outro. Viram que era de propósito porque você disse que era.']] }
  ],
  puxador: [
    { id: 'voz', i: '🫖', t: 'Cadê a voz?', d: 'Você acordou sem voz no dia do desfile. O que sai parece um portão.', o: [
      ['Gengibre, silêncio e reza da vizinha', { sa: 3 }, 'Às nove da noite a voz voltou, mais grave e com gosto de raiz.', { ch: 0.6, m2: { sa: -1 }, r2: 'A voz voltou só nas vogais. O público completou as consoantes.' }],
      ['Dividir o samba com o coro', { sa: 1, ha: 1 }, 'Você puxava a primeira palavra e o coro levava o resto. Pareceu democracia.'],
      ['Usar a rouquidão', { sa: 2 }, 'Um crítico chamou de "voz de quem viveu". Era o ar-condicionado do quarto.', { ch: 0.55, m2: { sa: -1 }, r2: 'Um crítico chamou de "corajoso", e nesse meio isso é nota nove e sete.' }]] },
    { id: 'tom', i: '🎚️', t: 'Mais rápido, mais baixo', d: 'A bateria quer mais rápido, o coro quer mais baixo e o samba está no meio, sofrendo.', o: [
      ['Seguir a bateria', { ba: 1, sa: 1 }, 'O samba correu e a escola correu atrás, rindo. Chegaram todos, em ordem alfabética.'],
      ['Seguir o coro', { ha: 2 }, 'Baixou meio tom e a arquibancada inteira conseguiu cantar, até o senhor do milho.'],
      ['Seguir você', { sa: 3 }, 'Você impôs o tom e o andamento com uma sobrancelha. Foi o melhor samba da noite.', { ch: 0.5, m2: { sa: -2 }, r2: 'Durante um minuto houve três sambas na avenida, todos seus.' }]] },
    { id: 'fala', i: '🎙️', t: 'Dezoito segundos', d: 'Antes do samba, você tem dezoito segundos para dizer alguma coisa a setenta mil pessoas.', o: [
      ['Agradecer ao bairro, rua por rua', { ha: 2, ev: -1 }, 'Você passou dos dezoito segundos na Rua Cinco. Ninguém da Rua Seis perdoou até você chegar nela.', { mor: 4 }],
      ['Soltar o grito de guerra', { sa: 2 }, c => c.grito ? `"${c.grito}" Setenta mil pessoas responderam. Você nunca mais vai dormir direito.` : 'Você soltou o grito, e setenta mil pessoas responderam. Você nunca mais vai dormir direito.', { p: 1 }],
      ['Ficar em silêncio', { ha: 3 }, 'Você respirou fundo e não disse nada. A avenida respirou junto, e o samba entrou naquele buraco.', { ch: 0.55, m2: { ha: -1 }, r2: 'Você ficou em silêncio e o técnico achou que era defeito. Mexeu em tudo.' }]] }
  ],
  compositor: [
    { id: 'rima', i: '✍️', t: 'Nada rima com isso', d: c => `O samba precisa citar ${c.en.n} no refrão, e nada rima direito.`, o: [
      ['Inventar uma palavra', { sa: 3 }, 'A palavra não existe e todo mundo entendeu. Já tem criança usando na escola.', { ch: 0.55, m2: { sa: -1 }, r2: 'A palavra não existe. O jurado procurou no dicionário, e tinha tempo.' }],
      ['Rimar com "coração"', { sa: 1, ha: 1 }, 'Não fazia sentido nenhum, e cantaram com a mão no peito.'],
      ['Deixar sem rima e segurar a nota', { sa: 2 }, c => `${c.nm.comp} ouviu, pensou e disse: "Isso eu não teria coragem". Você ainda não sabe se foi elogio.`]] },
    { id: 'verso', i: '✂️', t: 'O verso proibido', d: c => `${c.nm.pres} quer cortar o verso que fala do buraco da rua. O buraco fica na frente da casa da presidência.`, o: [
      ['Manter o verso', { sa: 2, en: 1 }, 'A arquibancada cantou o verso apontando. Na quinta-feira o buraco amanheceu tampado.', { mor: 3 }],
      ['Trocar por uma indireta', { sa: 1, en: 1 }, 'O verso novo fala de "uma lua no chão da vizinha". Todo mundo entendeu, menos quem precisava.'],
      ['Cortar em troca do conserto', { ha: 1 }, 'Trocaram um verso por asfalto. É a melhor venda da história da ala de compositores.', { mor: 2 }]] },
    { id: 'final', i: '🏅', t: 'A final do samba', d: 'Na final da quadra, a dupla adversária trouxe torcida, camiseta e máquina de fumaça.', o: [
      ['Trazer a sua rua', { ha: 2, sa: 1 }, 'A sua rua tem quarenta pessoas e canta como quatrocentas. Ganhou no grito, e o samba era bom.', { mor: 3 }],
      ['Cantar sem microfone', { sa: 3 }, 'A quadra inteira calou para ouvir. No segundo refrão ela já não estava calada.', { ch: 0.6, m2: { sa: 1 }, r2: 'Só a primeira fila ouviu. A primeira fila votou em peso.' }],
      ['Fumaça também', { sa: 1 }, 'Com duas máquinas ligadas, ninguém viu ninguém. Ganhou o samba mais fácil de achar no escuro.', { p: 1 }]] }
  ],
  carnavalesco: [
    { id: 'paginas', i: '📚', t: 'Cento e doze páginas', d: 'O júri aceita quarenta páginas de explicação do enredo. Você escreveu cento e doze, com notas de rodapé.', o: [
      ['Cortar até doer', { en: 2 }, 'Ficaram trinta e nove páginas boas. Você guardou as outras numa gaveta, como quem interna um parente.'],
      ['Entregar tudo com letra miúda', { en: 1 }, 'O jurado leu até a página nove, gostou e teve fé no resto.', { ch: 0.5, m2: { en: -2 }, r2: 'O jurado devolveu com um bilhete: "Vi o tamanho. Parabéns."' }],
      ['Trocar por desenho', { en: 1, al: 1 }, 'Você entregou um gibi. Foi o único livro abre-alas que o júri brigou para levar para casa.', { p: 1 }]] },
    { id: 'madrugada', i: '💭', t: 'A ideia das três da manhã', d: 'Você acordou às três com uma ideia que muda tudo. Faltam nove dias.', o: [
      ['Dormir de novo', { en: 1, ev: 1 }, 'De manhã a ideia era "trocar as alas por barcos". Você agradeceu ao travesseiro.'],
      ['Mudar só o final', { en: 2 }, 'O último carro ganhou outro sentido e um motor novo. O motor chegou depois.', { ch: 0.65, m2: { al: -1 }, r2: 'O final novo ficou lindo no papel. Na avenida, era o final antigo com um pano em cima.' }],
      ['Mudar tudo', { en: 3, al: 2 }, 'Foram nove dias sem dormir e a escola entrou outra. Quem viu diz que mudou alguma coisa em quem viu.', { ch: 0.35, m2: { al: -3, en: 1 }, r2: 'A ideia era genial. Dois carros ficaram no barracão, sendo geniais sozinhos.', mor: -2 }]] },
    { id: 'lata', i: '🥫', t: 'Luxo ou lata', d: 'A verba dá para um carro de luxo ou para três de lata.', o: [
      ['Um de luxo', { al: 2, en: -1 }, 'O carro passou e a avenida ficou quieta. Os outros dois passaram e a avenida perguntou.'],
      ['Três de lata', { al: 1, en: 2 }, 'Doze mil latas, furadas à mão, com luz dentro. De longe era uma cidade.', { mor: 3 }],
      ['Três de lata, um pintado de luxo', { al: 2 }, 'O júri não soube dizer qual era qual. Você também não, depois da terceira noite.', { ch: 0.6, m2: { al: -1 }, r2: 'O dourado descascou na segunda cabine. Era lata, e agora todo mundo sabia.' }]] }
  ],
  presidente: [
    { id: 'conta', i: '🧾', t: 'A conta de luz da quadra', d: 'A conta de luz da quadra está três meses atrasada, e hoje vieram cortar. O rapaz do corte desfila na ala 6.', o: [
      ['Fazer uma rifa de emergência', { ha: 1 }, 'O prêmio era um ventilador usado. Ganhou o rapaz do corte.', { mor: 3 }],
      ['Pagar do próprio bolso', { al: 1, ha: 1 }, 'A luz voltou e ninguém ficou sabendo. A tesoureira ficou, e contou para todo mundo.', { mor: 5, custo: 1800 }],
      ['Ensaiar à luz de vela', { ha: 2, fa: -1 }, 'Foi o ensaio mais bonito em anos. Queimaram só duas fantasias.', { p: 1 }]] },
    { id: 'madrinhas', i: '👑', t: 'Duas coroas', d: c => `O vice prometeu o posto de madrinha da bateria a duas pessoas. As duas mandaram fazer a coroa. ${c.nm.madr}, que é a madrinha, ainda não sabe.`, o: [
      ['Ficar do lado de quem é da casa', { ba: 1, ha: 2 }, c => `${c.nm.madr} continuou no posto. As duas coroas foram para a ala mirim, que brigou por elas.`, { mor: 6 }],
      ['Criar dois cargos novos', { ev: -1, ha: 1 }, 'Agora existem a musa do portão e a musa da dispersão. As duas levam o cargo muito a sério.', { p: 1 }],
      ['Deixar o vice explicar', { ev: 1 }, 'O vice explicou durante três horas. Pediu licença por motivo de saúde e voltou em abril.']] },
    { id: 'proposta', i: '🤝', t: 'Proposta da rival', d: 'A escola rival ofereceu dinheiro pelo seu puxador e, de brinde, um ar-condicionado.', o: [
      ['Pedir que ele escolha', { sa: 2 }, 'Ele ficou. Disse que o ar-condicionado estraga a voz, e pediu um ventilador.', { ch: 0.7, m2: { sa: -1, al: 1 }, r2: 'Ele foi, chorando, e mandou lembrança pelo microfone da outra. O dinheiro virou um carro.', mor: 3 }],
      ['Aceitar e lançar alguém da casa', { al: 1, sa: 1 }, 'A moça que servia a feijoada cantava desde sempre. Precisava só de um microfone.', { mor: 2 }],
      ['Recusar por escrito, em verso', { sa: 1, ha: 1 }, 'A recusa ficou tão boa que a rival emoldurou.', { p: 1 }]] }
  ]
};

// ======================================================================
// GENTE DA QUADRA: nomes [nome, gênero] e histórias em ordem
// ======================================================================
T.GENTE = {
  comp: { i: '📓', n: [['Seu Olegário', 'm'], ['Seu Benvindo', 'm'], ['Seu Florisval', 'm'], ['Seu Deoclécio', 'm'], ['Seu Hermógenes', 'm']], id: [60, 70], q: 'velho compositor',
    h: [
      n => `${n} guarda trezentos sambas num caderno de capa dura e garante que só dois prestam. Não diz quais.`,
      n => `${n} contou que o avô dormiu três noites na delegacia por causa de um pandeiro. "E ele nem sabia tocar. Estava levando para o primo."`,
      n => `${n} mostrou o samba que perdeu a final de trinta anos atrás. A quadra canta até hoje. Do que ganhou, ninguém lembra, nem quem fez.`,
      n => `${n} explicou como se faz um samba: "Primeiro você ouve a rua. Depois tira o que sobra". Ficaram vinte minutos ouvindo. Passou o caminhão do gás.`,
      n => `${n} falou do quintal da madrinha, onde a roda começava no sábado e a polícia chegava no domingo. "Ela abria o portão com um bolo na mão. É difícil prender quem está servindo bolo."`,
      n => `${n} pediu a sua opinião num verso. Você deu. Ele riscou o verso, riscou a opinião e escreveu outro, melhor que os dois.`,
      n => `Uma vez quiseram gravar um samba de ${n} sem pôr o nome dele. "Perguntei quanto custava pôr o nome. Disseram que nome não tinha preço. Então não vendi, porque o samba também não tinha."`,
      n => `${n} abriu o caderno na última página. Está em branco, com o seu nome em cima. "Quando eu não estiver mais aqui, você termina."`
    ],
    x: [n => `${n} batucou uma ideia nova na mesa. Era boa. Quando você pediu para repetir, ele disse que já tinha dado para outra pessoa sonhar.`, n => `${n} passou a tarde afinando o cavaquinho e não tocou nada. "Hoje foi só para ele saber que eu estou aqui."`, n => `${n} corrigiu a letra do hino da padaria, sem ninguém pedir, e deixou no balcão.`] },
  cost: { i: '🧵', n: [['Dona Edwiges', 'f'], ['Dona Zulmira', 'f'], ['Dona Quitéria', 'f'], ['Dona Lindaura', 'f'], ['Dona Iracy', 'f']], id: [50, 60], q: 'costureira do barracão',
    h: [
      n => `${n} ensinou você a passar a linha na agulha sem lamber. Levou quarenta minutos. O recorde negativo ainda é da presidência.`,
      n => `${n} costura para a escola há trinta e um anos e só assistiu a quatro desfiles acordada.`,
      n => `${n} ensinou o ponto invisível. O seu foi visto por todo mundo. Ela desmanchou sem comentar, e isso foi pior.`,
      n => `${n} abriu um embrulho de papel de seda: um vestido de porta-bandeira, dela. "Dancei grávida de sete meses e deram dez para nós dois."`,
      n => `${n} passou anos costurando vestido para festa em que só entrava pela porta dos fundos. "Na avenida, quem escolheu a porta fui eu."`,
      n => `${n} pôs o dedal dela na sua mão. "Está amassado porque trabalhou. Se me devolver brilhando, eu fico ofendida."`
    ],
    x: [n => `${n} olhou a barra da sua roupa, suspirou e resolveu ali mesmo, com você dentro.`, n => `${n} tem um pote de botões de onde já saíram uma aliança, uma chave e um dente. Hoje saiu um botão, e ela estranhou.`, n => `${n} pediu para você segurar uma linha "só um minutinho". Foram duas horas, e valeram.`] },
  mest: { i: '🥁', n: [['Mestre Caçarola', 'm'], ['Mestra Trovoada', 'f'], ['Mestre Compasso', 'm'], ['Mestra Cadência', 'f'], ['Mestre Lata-Velha', 'm']], id: [36, 48], q: 'comando da bateria',
    h: [
      n => `${n} explicou que a bateria não tem trezentas pessoas: tem uma, com seiscentos braços. Depois apontou para você. "E o cotovelo é você."`,
      (n, f) => `${n} aprendeu a tocar em panela, porque instrumento ficava trancado. A mãe del${f ? 'a' : 'e'} descobriu no dia em que foi fazer arroz.`,
      n => `${n} mandou você ouvir o próprio coração por um minuto e tocar naquele andamento. Os dois estavam atrasados.`,
      n => `${n} escuta um tamborim fora do lugar a duas quadras, no meio de um caminhão de lixo. O tamborim era o seu.`,
      n => `${n} chorou no ensaio e disse que foi a pele do surdo, que "solta um pozinho".`
    ],
    x: [n => `${n} disse "bom" para você. Só isso. A bateria inteira virou para olhar.`, n => `${n} regeu o trânsito da esquina por dez minutos, por engano. Fluiu.`] },
  madr: { i: '👑', n: [['Rosicler', 'f'], ['Dandara', 'f'], ['Marinete', 'f'], ['Jussara', 'f'], ['Valquíria', 'f']], id: [23, 31], q: 'madrinha da bateria',
    h: [
      n => `${n} nasceu na rua da quadra e samba desde antes de andar. A mãe confirma, o pediatra contesta.`,
      n => `${n} tirou o sapato e mostrou os pés. Vocês ficaram um minuto em silêncio, em respeito.`,
      n => `${n} é técnica de enfermagem e já foi do plantão direto para o ensaio. Um paciente a reconheceu pela TV e melhorou.`,
      n => `${n} disse que a coroa pesa pouco. Difícil é voltar de ônibus com ela.`,
      n => `${n} dá aula de samba para as meninas da rua aos domingos, de graça. "Me ensinaram assim, então o troco é assim."`
    ],
    x: [n => `${n} ensinou você a andar de cabeça erguida com um livro em cima. O livro caiu. A cabeça ficou.`, n => `${n} ganhou uma torcida própria no ponto de ônibus. O motorista espera.`] },
  pres: { i: '📋', n: [['Dona Creusa', 'f'], ['Seu Waldir', 'm'], ['Dona Marlene', 'f'], ['Seu Odair', 'm']], id: [44, 56], q: 'presidência',
    h: [
      n => `${n} mostrou as contas da escola. A planilha tem uma aba chamada "NÃO ABRIR", e é a maior.`,
      n => `${n} jurou que este é o último Carnaval na presidência. É a décima primeira vez.`,
      n => `${n} contou que na enchente a quadra ficou aberta e quarenta famílias dormiram entre os carros alegóricos. "Teve criança que acordou do lado de um dragão e não quis mais ir embora."`,
      n => `${n} tem um armário de troféus e outro de faturas. As chaves são iguais, e um dia desses mostrou o errado para a imprensa.`,
      (n, f) => `${n} foi vist${f ? 'a' : 'o'} varrendo a quadra às seis da manhã, cantando baixinho o samba de um ano em que a escola caiu.`
    ],
    x: [n => `${n} recebeu você na sala da presidência, que é também o depósito de gelo.`, n => `${n} atendeu três telefones e resolveu dois. O terceiro era a mãe.`] }
};

T.FEIJOADA = [
  'A feijoada era para duzentas pessoas e serviu trezentas. Ninguém explica, e a cozinheira pediu para não perguntar.',
  'Você foi "só dar uma passada" na feijoada da quadra e saiu às onze da noite, com uma marmita e um apelido.',
  'Sentou na mesa dos antigos. Eles discutiram o desfile de trinta anos atrás como quem discute o jogo de ontem.',
  'Três gerações da mesma família cantaram o mesmo refrão, cada uma num tom. Ficou bonito, para espanto do maestro.',
  'A roda de samba começou às duas. Às quatro, um policial de folga pediu para tocar o pandeiro. Deixaram, e um senhor da velha guarda riu sozinho por um bom tempo.',
  'Alguém puxou um samba antigo e a quadra inteira cantou sem microfone. Você descobriu que sabia a letra.',
  'Acabou a laranja, e o bairro inteiro trouxe laranja. Sobrou laranja até quinta-feira.',
  'Você ajudou a lavar as panelas e ouviu, na pia, a história da escola que nunca vai sair em livro.'
];
T.MUTIRAO = [
  'Aula de percussão para as crianças da rua. Trinta alunos, doze instrumentos e dezoito baldes. Os baldes estavam mais afinados.',
  'A quadra virou reforço escolar no meio da tarde. Você ensinou fração com pizza, e a turma pediu para repetir a matéria.',
  'A escola juntou cestas para sessenta famílias. Entregaram com samba, para ninguém ter vergonha de abrir a porta.',
  'Choveu forte e a quadra ficou aberta a noite toda. Você serviu sopa e ajudou a estender colchão entre um carro alegórico e outro.',
  'Mutirão de documentos na quadra. Uma senhora de setenta e dois anos tirou a primeira certidão da vida e pediu uma moldura.',
  'Vocês pintaram a creche do bairro com a tinta que sobrou do Carnaval. É a única creche com parede de lantejoula da cidade.',
  'Curso de costura no barracão. Doze alunas, e três já saíram com encomenda.',
  'O posto de saúde veio vacinar na quadra. A bateria tocou para distrair as crianças e distraiu a enfermeira.'
];

// o voto da quadra sempre empata até a sua mão subir
T.VOTO = [
  'A quadra votou e deu empate. De novo. Faltava a sua mão.',
  'Cento e doze a cento e doze. Todo mundo virou para você.',
  'Empate. A diretoria recontou, deu empate e pediu a sua opinião com os olhos.',
  'Votaram por palmas, por grito e por papelzinho: três empates. Você pigarreou e valeu como voto.',
  'O voto que faltava era o seu. Chamaram você no banheiro.',
  'Deu empate, e a tesoureira jura que a urna faz isso sozinha.',
  'Empate de novo. Um lado já cantava vitória, e o outro também. Olharam para você.',
  'A votação foi no grito, e o aparelho de medir grito quebrou. Sobrou você.',
  'A quadra empatou, e ninguém queria ser o último a falar. Ficou para você.',
  'Empate. Jogaram uma moeda, e ela rolou para baixo do palco. A decisão é sua.'
];
T.VOTOK = ['A ala mirim tem direito a um voto. Este ano a quadra empatou, e trezentos adultos olharam para uma criança.', 'Os adultos empataram. Alguém disse "deixa a criança escolher", e ninguém teve ideia melhor.', 'Empate outra vez. A ala mirim mandou você falar por ela, porque você é quem fala mais alto.', 'Deu empate, e a presidência se abaixou até a sua altura: "E você, o que acha?". A quadra prendeu a respiração.'];
T.VOTOC = ['A decisão é sua. A quadra votou só para você saber o que ela pensa.', 'Você decide. Vão reclamar das três, então escolha a que você aguenta defender.', 'A última palavra é sua. Já tem gente concordando, sem saber com o quê.', 'Você decide. A quadra prometeu respeitar, com os dedos cruzados atrás das costas.'];

// ======================================================================
// LOCUTOR E ARQUIBANCADA
// ======================================================================
T.ABRE = [E => `Alô, avenida! Está entrando ${E.o} ${E.n}!`, E => `Prepara o coração e o joelho: chegou ${E.o} ${E.n}!`, E => `Direto de ${E.bairro || 'longe'}, com ${E.o === 'o' ? 'todo o' : 'toda a'} vontade do mundo: ${E.n}!`];
T.LOC = {
  comissao: ['A comissão de frente se apresenta, e um senhor na grade já está chorando.', 'Oito bailarinos, uma surpresa e nenhum tropeço até agora.', 'A comissão cumprimenta o júri. O júri tenta não sorrir.'],
  casal: ['O casal gira e o pano abre inteiro.', 'Mestre-sala corteja, porta-bandeira comanda, o vento obedece.', 'O pavilhão passa e a arquibancada mais velha levanta.'],
  baianas: ['A ala das baianas gira, e o chão gira junto.', 'Setenta saias e um só movimento.', 'Aqui passa a ala que segura a escola há mais tempo do que a escola lembra.'],
  bateria: ['A bateria entra no recuo e o camarote treme.', 'Trezentos ritmistas e um coração só, meio acelerado.', 'Se o seu copo está andando sozinho na mesa, é a bateria.'],
  passistas: ['Samba no pé, no joelho e em lugares que a medicina não nomeou.', 'Os passistas passam e três pessoas na grade descobrem que têm quadril.', 'Repare nos pés. Agora desista de reparar.'],
  velha: ['A velha guarda passa devagar, porque pode.', 'Tiram o chapéu para o público. O público tira tudo o que tem na cabeça.', 'Juntos, eles somam mais Carnavais do que a cidade tem de anos.'],
  som: ['O carro de som fecha o desfile e o puxador ainda tem voz, contra todas as previsões.', 'O samba passa e fica. Amanhã você vai cantar no banho.'],
  mirins: ['A ala mirim passa na hora de dormir e muito acordada.', 'Quarenta crianças, quarenta coreografias.'],
  rainha: [n => `${n} vem na frente da bateria, e a bateria toca melhor.`, n => `${n} samba, sorri e ainda acena para o plantão do hospital.`]
};
T.VTAG = {
  serra: 'A metade de cima do carro vem a pé, logo atrás.', fita: 'Repare no acabamento em fita prateada. Repare de longe.', apagao: 'O carro passa apagado, com as luzes na mão do povo.', empurra: 'Quatro componentes empurram, sorrindo com os dentes.',
  chuva: 'A chuva entra na avenida sem fantasia.', cachorro: 'Um cachorro atravessa a pista com mais calma do que todos nós.', vizinhos: 'A vizinhança desfila junto, com a roupa que tinha.'
};

// o que os jurados escrevem
T.JURI = {
  ba: ['"Um tamborim teve opinião própria na segunda cabine."', '"A bateria parou para respirar. Eu também."', '"Andamento de quem está atrasado para alguma coisa."'],
  sa: ['"O refrão é ótimo. O resto é o caminho até ele."', '"Rimaram \'avenida\' com \'avenida\'."', '"Ainda estou cantando, e isso me incomoda."'],
  ha: ['"A ala 7 cantou outro samba. Também era bonito."', '"Uma fileira inteira só mexia a boca. Eu vi."', '"Cantaram muito até a metade, que foi onde acabou o fôlego."'],
  ev: ['"Abriu um clarão entre as alas 5 e 6. Passou um vendedor de água."', '"A escola correu no fim. Eu sei o que é perder o ônibus."', '"Um componente parou para dar entrevista."', '"Houve um buraco. Pequeno, mas eu sou pago para ver buraco."'],
  en: ['"Li a sinopse duas vezes. A segunda foi pior."', '"A ideia é boa e está escondida no terceiro setor."', '"Entendi tudo, menos o começo."'],
  al: ['"Uma lâmpada queimada. Uma. Mas eu olhei para ela o tempo todo."', '"O acabamento de trás do carro foi pensado para não ser visto."', '"Vi um grampeador esquecido aos pés da escultura."'],
  fa: ['"Uma fantasia perdeu a cabeça. Literalmente."', '"Havia um tênis preto na ala dourada."', '"O chapéu da terceira fileira terminou na quarta."'],
  co: ['"A surpresa saiu dois segundos antes da surpresa."', '"Belo truque, mas vi a corda."', '"Emocionante. Um deles piscou para mim."'],
  mp: ['"A ponta da bandeira roçou o mastro. Durou um instante, e o instante era meu."', '"Um giro a menos na segunda cabine."', '"Sorriram pouco. Eu também sorriria pouco, com aquela roupa."']
};
T.JURIT = {
  serra: ['al', '"O carro veio em duas partes. Descontei uma."'], fita: ['fa', '"Fita prateada não é bordado, embora eu tenha levado um tempo."'], apagao: ['al', '"Carro apagado. Bonito, mas apagado."'], empurra: ['ev', '"O carro parou e quarenta pessoas empurraram. Dei a elas a nota que pude."'],
  chuva: ['fa', '"Tecido desbotado pela chuva. Meu guarda-chuva também."'], cachorro: ['ev', '"Um cachorro sentou na minha frente. Descontei um décimo e me arrependo."'], vizinhos: ['ha', '"Havia gente de pijama. Cantavam muito."']
};

// memória do ano anterior, na abertura do Carnaval
T.MEM = {
  um: [q => `No ano passado o título escapou por um décimo, em ${q}. A palavra "${q}" está proibida na quadra.`, q => `Um décimo em ${q}. Alguém escreveu "0,1" no muro da quadra e ninguém teve coragem de apagar.`],
  camp: ['A taça do ano passado está no balcão do bar da quadra, com guardanapos dentro.', 'Campeã do ano passado. Este ano todo mundo chega querendo a cabeça da escola, inclusive a cabeça do carro 2.', 'O título do ano passado virou quadro na parede. Já tiraram três vezes para conferir se é de verdade.', 'Depois do título, a fila para entrar na bateria dobrou. A de quem sabe tocar continua igual.'],
  caiu: ['A escola está no grupo de baixo. Desfila mais cedo, com sol na cara e a família inteira na grade.', 'Grupo de acesso. O barracão é menor, a verba é metade e a vontade não coube no caminhão.', 'No grupo de baixo o camarim é um ônibus emprestado. O motorista já decorou o samba.', 'Da queda ninguém fala pelo nome. Na quadra ela se chama "aquilo".'],
  subiu: ['A escola voltou para o grupo de cima. O porteiro da quadra comprou um terno.', 'De volta à elite. A diretoria comprou cadeiras novas e já se arrependeu do gasto.', 'A escola está entre as grandes outra vez, com roupa nova e medo de cair.'],
  meio: ['No ano passado ficou no meio da tabela, um lugar onde ninguém chora nem dorme direito.', 'Meio da tabela no ano passado. A quadra chama de "ano de base".', 'O ano passado coube numa frase: "foi bonito". Este ano querem duas.', 'Ninguém lembra direito em que lugar a escola ficou no ano passado. A presidência prefere assim.'],
  novo: ['É o seu primeiro Carnaval aqui. Já erraram o seu nome três vezes, e todas com carinho.']
};

// carnaval que passou sem você abrir a tela
const o = () => B.o(), cp = E => (E.o === 'o' ? 'campeão' : 'campeã'), rb = E => (E.o === 'o' ? 'rebaixado' : 'rebaixada');
T.AUTO = {
  camp: [(E, en) => `No último Carnaval, ${E.o} ${E.n} foi ${cp(E)} com um enredo sobre ${en}. Você estava lá e perdeu a voz por nove dias.`, (E, en) => `${E.n} ${cp(E)}! O enredo sobre ${en} levou o título, e você chegou em casa na quinta com a fantasia do lado avesso.`, E => `O último envelope deu o título para ${E.o} ${E.n}. Você abraçou um desconhecido e um poste.`, (E, en) => `${E.n}, ${cp(E)} do Carnaval com ${en}. A taça passou uma noite na sua casa e voltou com marca de copo.`, E => `Título no Carnaval! Você gritou tanto que o vizinho, que torce para outra escola, veio dar os parabéns só para você parar.`, (E, en) => `${E.n} é ${cp(E)} do Carnaval! O samba sobre ${en} tocou no posto de saúde, no cartório e num velório, a pedido.`, E => `Deu ${E.n} no Carnaval. A nota que faltava era dez, e o locutor fez uma pausa de quem cobra por segundo.`, E => `${E.n} levou o título. A ala das crianças dormiu em cima da taça.`, (E, en) => `${E.n} é ${cp(E)} do Carnaval! A chuva desbotou a ala inteira, e o jurado achou que fazia parte do enredo.`, (E, en) => `Deu ${E.n}! O enredo sobre ${en} emocionou até o moço do som, que só estava ali para trocar a pilha.`, (E, en) => `${E.n}, ${cp(E)}! Levaram o presidente nos ombros até a esquina, e só lá perceberam que ninguém sabia como descer.`, (E, en) => `Título no Carnaval! Na quinta-feira, você ainda achava purpurina no arroz.`],
  caiu: [E => `${E.n} foi ${rb(E)} no último Carnaval. Na quadra, a fantasia ainda está pendurada na porta: vão usar de novo, de raiva.`, E => `A escola caiu para o grupo de baixo. Você ajudou a carregar um carro alegórico que na avenida parecia mais leve.`, E => `Rebaixamento no Carnaval. A presidência chamou de "reposicionamento", e o mestre de bateria saiu da sala.`, (E, en) => `${E.n} foi ${rb(E)}. O samba sobre ${en} virou assunto proibido na quadra até o Natal.`, E => `A escola desceu para o grupo de baixo. Na quarta-feira de Cinzas já tinha gente lixando o carro do ano que vem.`, E => `${E.n} caiu por um décimo. O jurado do décimo mudou de telefone.`, E => `Queda no Carnaval. O carro 3 enguiçou na frente dos jurados, e a comissão de frente dançou até acabar o repertório.`, E => `${E.n} foi ${rb(E)}. Na apuração, alguém desligou o rádio antes do último quesito. Todo mundo já tinha feito a conta.`, E => `${E.n} foi ${rb(E)}. O mestre-sala deu a última volta na quadra com metade das luzes já apagada.`, E => `A escola caiu por dois décimos, e o carnavalesco passou a semana procurando os dois embaixo dos móveis do barracão.`, E => `${E.n} foi ${rb(E)}. O bar em frente à quadra decretou luto de três dias, com coxinha pela metade do preço.`, E => `Rebaixamento no Carnaval. Na reunião de quinta, todo mundo falou ao mesmo tempo, e no ritmo.`, E => `A escola caiu de grupo. O paletó do presidente ficou esquecido no lugar da apuração, e ninguém quis voltar para buscar.`],
  subiu: [E => `${E.n} venceu o grupo de acesso e voltou para a elite. A rua da quadra não dormiu, e quem dormiu foi acordado.`, E => `De volta ao grupo de cima! O bairro soltou os fogos que guardava desde a queda.`, E => `${E.n} subiu de grupo. Teve buzinaço, e a buzina mais alta era de uma bicicleta.`, E => `Acesso vencido no Carnaval! A escola voltou para a elite, e a costureira pediu aumento na mesma noite.`, E => `${E.n} está de volta entre as grandes. Você guardou a fantasia do ano da queda, para lembrar.`, E => `${E.n} subiu! A primeira reunião da elite durou uma noite, quase toda sobre quem ia de carro.`, E => `Acesso no Carnaval! O jurado mais ranzinza deu dez e, segundo testemunhas, bateu o pé.`, E => `${E.n} voltou ao grupo de cima. O padeiro da rua da quadra fez um pão no formato do troféu. Parecia um pé.`, E => `${E.n} subiu de grupo! A bateria deu quatro voltas no quarteirão. No quarteirão tem um asilo, e o asilo pediu bis.`, E => `Acesso no Carnaval! Você somou os décimos num guardanapo, e o guardanapo está emoldurado na quadra.`, E => `A escola voltou para a elite e já encomendou um carro alegórico tão alto que vai passar deitado embaixo do viaduto.`, E => `${E.n} venceu o acesso. O puxador ficou sem voz na terça e agradeceu por mímica na quarta.`],
  comum: [
    (E, en, p) => `No último Carnaval você desfilou pela escola que ficou em ${p}º, com um enredo sobre ${en}. Ainda tem purpurina no seu sofá.`,
    (E, en, p) => `${E.n} ficou em ${p}º lugar cantando ${en}. Na quadra, já estão falando do ano que vem.`,
    (E, en) => `Você passou o Carnaval vestid${o()} de um enredo sobre ${en}. O carteiro ainda chama você pela fantasia.`,
    (E, en, p) => `${p}º lugar no Carnaval. O jurado de evolução não foi convidado para a feijoada.`,
    (E, en) => `Quarta-feira de Cinzas: você foi trabalhar com um cílio postiço grudado na nuca. O enredo era ${en}.`,
    (E, en, p) => `A escola terminou em ${p}º. Você cantou o samba no banho até maio.`
  ]
};
T.TITULOS = ['A cidade amanheceu sem dormir.', 'A quadra ficou aberta três dias, e ninguém lembra do terceiro.', 'O bairro inteiro saiu para o trabalho rouco e com meia fantasia.', 'Alguém subiu na caixa-d\'água para gritar e teve que ser buscado com educação.', 'A taça dormiu na cama de uma senhora da velha guarda, coberta.'];
T.QUEDAS = ['A quadra ficou em silêncio até alguém puxar o samba, baixinho. No segundo verso eram todos.', 'Ninguém foi embora. Desmontaram as mesas devagar, como quem espera uma recontagem.', 'O mestre guardou os instrumentos um por um e disse a cada um deles: "Ano que vem".'];
T.SUBIDAS = ['Você desceu da quadra no colo do bairro.', 'O porteiro da quadra chorou sem largar a prancheta.', 'Na segunda-feira, metade do bairro foi trabalhar de sapato e metade de plumas.', 'Alguém escreveu "VOLTAMOS" no asfalto, com um S a mais.', 'A bateria tocou até acabar a pele do surdo.'];
T.MEIOS = ['Não foi título nem queda. A feijoada teve a mesma fila.', 'Abriram a cerveja que tinham comprado para a vitória. Ela não sabia, e estava gelada.', 'Na saída já discutiam o enredo do ano que vem, aos gritos, com muito carinho.', 'O discurso da presidência teve a palavra "orgulho" onze vezes. Na quinta, todo mundo já acreditava.'];

// vida que não permite ir à avenida
T.PRESO = ['O pátio inteiro viu o desfile numa TV de catorze polegadas com bombril na antena. A sua escola foi a última a passar, e o carcereiro aumentou o volume.', 'Alguém batucou na grade, alguém respondeu no balde. Às duas da manhã a ala cantava o seu samba, e você mais baixo do que todos.', 'A escola mandou uma carta com o samba escrito à mão e uma pena azul. A pena ficou retida na portaria. O samba passou.'];
T.LONGE = [G => `Você viu o desfile ${B.deCid(G.city)}, num horário que não existe, com a transmissão travando sempre no seu refrão.`, G => `Em ${G.city} era dia de semana. Você ficou de fone no ônibus, chorando num refrão que ninguém em volta entendia.`, () => 'O grupo da quadra mandou cento e quarenta vídeos. Você assistiu a todos, no banheiro do trabalho, inclusive aos que filmaram só o chão.'];
T.MARTE = ['A transmissão do desfile chega com vinte minutos de atraso. Você já sabe que alguém perdeu um décimo e não pode fazer nada. Que nem na Terra.', 'Você sambou sozinh{o} em gravidade baixa. O passo sai em câmera lenta e ninguém tira ponto.'];
T.LUTO = [n => `A quadra soube de ${n} antes de você contar. Guardaram o seu lugar e disseram que ele continua guardado, este ano ou outro.`];
// mais situações por função e histórias de quem assume o lugar dos antigos
{
  const mais = {
    mirim: [
      { id: 'pirulito', i: '🍭', t: 'Trinta pirulitos', d: 'Alguém distribuiu pirulito para a ala mirim inteira cinco minutos antes do desfile. Os figurinos são de pluma.', o: [
        ['Trocar pirulito por apito', { ha: 1, fa: 1 }, 'A troca foi um sucesso. A bateria pediu para você nunca mais fazer isso.'],
        ['Chupar bem rápido', { fa: 1 }, 'Trinta crianças em silêncio absoluto por quatro minutos. As mães filmaram.', { ch: 0.55, m2: { fa: -1 }, r2: 'Sobrou pluma grudada em todo mundo. A ala do lado virou galinha.' }],
        ['Desfilar com o pirulito na mão', { ha: 2, en: -1 }, 'O jurado de enredo procurou o pirulito na sinopse até o fim da noite.', { p: 1 }]] },
      { id: 'mao', i: '🤝', t: 'De mãos dadas', d: 'A regra da ala é não soltar a mão do par. O seu par quer ver o carro da frente.', o: [
        ['Segurar com as duas mãos', { ev: 1 }, 'Vocês chegaram juntos, com quatro mãos suadas e nenhum desaparecido.', { mor: 1 }],
        ['Ir junto ver o carro', { ha: 1 }, 'Vocês viram o carro por baixo. Tem um tio lá dentro comendo sanduíche.', { ch: 0.6, m2: { ev: -1 }, r2: 'Vocês foram achados na ala dos compositores, dando opinião.' }],
        ['Prometer uma volta no carro depois', { ha: 1 }, 'Você prometeu sem ter carro. Na dispersão, alguém da diretoria cumpriu por você.', { mor: 2 }]] }],
    ala: [
      { id: 'camarao', i: '🐘', t: 'Fila no banheiro', d: 'A fantasia entra pela porta do banheiro químico, mas não entra com você dentro. O desfile começa em vinte minutos.', o: [
        ['Pedir três pessoas para segurar', { ha: 1 }, 'Foram três desconhecidos segurando uma cauda no meio da rua. Um deles é seu padrinho de casamento hoje, ou vai ser.', { mor: 2 }],
        ['Desmontar e montar de novo', { fa: 1 }, 'Você remontou de memória. Ficou melhor do que o desenho.', { ch: 0.55, m2: { fa: -1 }, r2: 'Sobraram duas peças na sua mão. Você desfilou sem saber quais.' }],
        ['Não pensar em água', { ev: 1 }, 'Um carro alegórico passou jorrando água na sua frente por oitenta minutos.']] },
      { id: 'torcida', i: '📣', t: 'Faixa no setor 6', d: 'Uma vizinha sua está na grade do setor 6, com faixa, buzina e uma foto sua aos três anos, ampliada.', o: [
        ['Acenar', { ha: 2 }, 'Você acenou, a buzina respondeu, e o setor inteiro passou a torcer por você, pelo nome.', { p: 1, ch: 0.65, m2: { ev: -1 }, r2: 'Você acenou tanto que a ala parou para ver quem era.' }],
        ['Passar sem virar o rosto', { ev: 1 }, 'Você passou firme. O outro lado da faixa dizia "a gente viu que você viu".'],
        ['Pedir para a ala inteira acenar', { ha: 1, ev: 1 }, 'Cem pessoas acenaram para uma só. Ela contou isso no salão até as festas de junho.', { mor: 2 }]] }],
    bateria: [
      { id: 'chuvapele', i: '🌦️', t: 'A pele do surdo', d: c => `Garoou, a pele do surdo afrouxou e ele está com som de travesseiro. ${c.nm.mest} olha para o céu e depois para você.`, o: [
        ['Esquentar com secador', { ba: 2 }, 'Você secou o surdo por quarenta minutos, conversando. Ele voltou com a voz dez anos mais nova.', { ch: 0.7, m2: { ba: -1 }, r2: 'O secador queimou, a luz caiu e o surdo foi do jeito que estava, falando baixo.' }],
        ['Cobrir com a sua fantasia', { ba: 1, fa: -1 }, 'O surdo desfilou seco. Você, de camiseta e muito elogiado pelos outros surdos.', { mor: 4 }],
        ['Chamar os vizinhos com cobertor', { ba: 1, ha: 1 }, 'Vieram onze cobertores e uma bolsa de água quente. A bateria inteira quis uma.', { mor: 2 }]] },
      { id: 'recuo', i: '↪️', t: 'O recuo', d: 'A bateria precisa entrar de ré num espaço de oito metros, tocando, no escuro, sem pisar em ninguém. Você está na última fila, ou seja, vai na frente.', o: [
        ['Contar os passos', { ev: 1, ba: 1 }, 'Foram vinte e três passos. Você ainda conta quando estaciona.'],
        ['Seguir o ombro do vizinho', { ba: 1 }, 'O ombro sabia o caminho. O vizinho estava seguindo o seu.', { ch: 0.7, m2: { ev: -1 }, r2: 'Vocês entraram no recuo da outra bateria. Tinha água gelada.' }],
        ['Tocar mais alto e confiar', { ba: 2 }, 'Todo mundo abriu caminho sem ninguém pedir. É para isso que serve o volume.', { ch: 0.55, m2: { ev: -2 }, r2: 'A bateria passou reto pelo recuo e foi parar na dispersão. Tocaram lá mesmo.' }]] }],
    passista: [
      { id: 'cola', i: '✨', t: 'Um quilo de glitter', d: 'Deixaram o balde de glitter aberto na frente do ventilador. O ventilador estava ligado.', o: [
        ['Dizer que foi de propósito', { fa: 2 }, 'A ala inteira brilhou por igual. Três anos depois ainda acham um pontinho seu no sofá.', { ch: 0.65, m2: { fa: -1 }, r2: 'O jurado também brilhou. Ele não achou graça.' }],
        ['Tomar banho de mangueira', { fa: 1 }, 'A água levou a metade. A outra metade é sua para sempre.'],
        ['Soprar para a arquibancada', { ha: 2 }, 'O setor 4 inteiro foi trabalhar brilhando na quarta-feira.', { p: 1 }]] },
      { id: 'joelho', i: '🦵', t: 'O joelho', d: 'Seu joelho fez um barulho na terça e outro na quinta. O de quinta foi mais comprido.', o: [
        ['Gelo, faixa e menos salto', { ev: 1 }, 'Você sambou mais baixo e mais bonito. Uma senhora da velha guarda chamou de "maturidade".'],
        ['Deixar o braço trabalhar', { ha: 1, ev: 1 }, 'Ninguém olhou para o joelho. O braço ganhou convite para outra escola.', { ch: 0.7, m2: { ev: -1 }, r2: 'O braço se empolgou e o joelho foi atrás. Vocês três sentaram na mureta.' }],
        ['Pedir para a ala inteira ir mais devagar', { ha: 1 }, 'Foram todas devagar, por você. O júri escreveu "domínio".', { mor: 3 }]] }],
    casal: [
      { id: 'aprendiz', i: '🧹', t: 'A menina do cabo de vassoura', d: 'Uma menina de oito anos fica na beira da quadra copiando os seus giros, com um pano de prato num cabo de vassoura.', o: [
        ['Chamar para ensaiar junto', { mp: 1 }, 'Vocês ensaiaram a três. No fim ela corrigiu o seu pé, e tinha razão.', { mor: 5 }],
        ['Deixar ela segurar o pavilhão', { ha: 1 }, 'Ela segurou como quem segura um bebê. A avó, na arquibancada, precisou sentar.', { mor: 4 }],
        ['Dar um giro a mais, só para ela ver', { mp: 2 }, 'Ela contou nos dedos e avisou que ainda faltava um.', { ch: 0.6, m2: { mp: -1 }, r2: 'O giro a mais encontrou uma pilastra. Ela aplaudiu a pilastra.' }]] },
      { id: 'peso', i: '⚖️', t: 'Trinta e dois quilos', d: 'A roupa ficou pronta, ficou linda e pesa trinta e dois quilos. A balança é da feira, e ela não faz elogio.', o: [
        ['Tirar as pedras das costas', { mp: 1 }, 'Foram embora quatro quilos. As costas brilharam por conta própria.'],
        ['Treinar com dois sacos de arroz', { mp: 2 }, 'No dia, a fantasia pareceu leve. O arroz ficou com saudade.', { ch: 0.65, m2: { ev: -1 }, r2: 'Um saco furou no terceiro giro do ensaio. Passou gente achando que era casamento.' }],
        ['Ir assim mesmo', { fa: 2 }, 'Vocês giraram como dois lustres em lua de mel.', { ch: 0.5, m2: { mp: -1 }, r2: 'O giro começou em fevereiro e terminou em março.' }]] }],
    barracao: [
      { id: 'gato', i: '🐈', t: 'Dona do carro 2', d: 'Uma gata teve cinco filhotes dentro do carro 2, em cima da peça principal. O carro sai em três dias.', o: [
        ['Construir em volta', { al: 1 }, 'O carro ganhou uma varanda que não estava no projeto. O jurado achou acolhedora.', { mor: 2 }],
        ['Mudar a família com cerimônia', { al: 1 }, 'Foram os seis numa caixa forrada de cetim, com escolta. A gata fiscaliza o barracão até hoje.', { mor: 3 }],
        ['Trocar a peça principal de carro', { al: 2 }, 'O remendo ficou melhor que o original. Ninguém contou para o original.', { ch: 0.5, m2: { al: -1, en: -1 }, r2: 'O carro 3 ficou com duas peças principais, e elas não combinavam em nada, nem no assunto.' }]] },
      { id: 'esquerdas', i: '🖐️', t: 'Duas mãos esquerdas', d: 'A escultura de oito metros do carro 2 foi montada com duas mãos esquerdas. O caminhão chega às seis.', o: [
        ['Dizer que é canhota', { al: 1, en: 1 }, 'Na sinopse, virou homenagem. Chegaram quarenta e duas cartas de canhotos, todas com a tinta borrada.'],
        ['Virar uma das mãos', { al: 2 }, 'Ninguém notou. O polegar ficou para trás, como quem pede carona.', { ch: 0.6, m2: { al: -1 }, r2: 'A mão virou e o braço foi junto. A escultura atravessou a avenida coçando as costas.' }],
        ['Pôr um buquê em cima', { al: 1 }, c => `Ficou muito romântico, considerando que o enredo é ${c.en.n}.`]] }],
    compositor: [
      { id: 'boca', i: '🗣️', t: 'Caiu na boca do povo', d: 'Seu samba grudou no bairro antes da hora. Estão cantando na feira, no posto e no elevador, com a letra errada.', o: [
        ['Adotar a letra errada', { sa: 2, ha: 1 }, 'A letra errada era melhor. Você assina as duas.', { ch: 0.6, m2: { ha: -1 }, r2: 'Cada rua cantava uma letra. Na avenida deu empate entre três.' }],
        ['Distribuir a letra certa', { sa: 1 }, 'Você imprimiu duzentas folhas. Cento e noventa voltaram com sugestões.'],
        ['Deixar cantar', { ha: 2, sa: -1 }, 'No dia do desfile, a arquibancada começou antes da escola.', { mor: 2 }]] },
      { id: 'parceiros', i: '✍️', t: 'Catorze parceiros', d: 'Você fez o samba com um amigo. Na hora de inscrever, apareceram mais doze parceiros.', o: [
        ['Assinar todo mundo', { ha: 1 }, 'São catorze nomes e doze versos. Na leitura da autoria, o locutor pediu água.', { mor: 4 }],
        ['Perguntar a cada um qual verso fez', { sa: 1 }, 'Oito foram embora, três apontaram o mesmo verso e um tinha feito mesmo.'],
        ['Pedir mais um verso, na hora', { sa: 2 }, 'O melhor verso do samba saiu de um que só tinha ido buscar a chave.', { ch: 0.55, m2: { sa: -1 }, r2: 'O verso novo tem catorze palavras, uma de cada.' }]] }]
  };
  for (const k in mais) T.PEPF[k].push(...mais[k]);
  const h2 = {
    comp: [n => `${n} chegou à ala de compositores dizendo que não sabe compor. Disse isso rimando.`, n => `${n} guarda os sambas no celular, em áudios de madrugada. No fundo de todos dá para ouvir alguém mandando fazer silêncio.`, n => `Na roda, ${n} canta os sambas de quem já morreu e sempre diz o nome do autor antes. "Se a gente não fala, a rua esquece."`, n => `${n} mostrou a primeira gravação da escola num rádio de pilha. Chiava tanto que parecia chuva. "Era chuva. A gente gravou no quintal."`],
    cost: [n => `${n} aprendeu com a costureira antiga, que aprendeu com a mãe. "O ponto é o mesmo. A mão é que vai trocando de dona."`, n => `${n} mede as pessoas no olho. Olhou para você, anotou um número e não quis dizer qual.`, n => `${n} faz fantasia de criança com dois dedos de folga. "Um para crescer e outro para correr."`, n => `${n} bordou o nome da avó por dentro de uma saia de baiana, onde ninguém vê. "Ela vê."`],
    mest: [n => `${n} proibiu metrônomo na quadra. "Isso aí nunca teve vizinho."`, n => `${n} ensaia os mais novos no escuro. "Com a luz acesa a pessoa quer ficar bonita."`, n => `${n} guarda no bolso a baqueta de quem comandava antes. Não usa. De vez em quando bate com ela no batente da porta, para avisar que chegou.`, n => `${n} botou você no repique por um minuto. Foi o minuto mais comprido do ano, para os dois.`],
    madr: [n => `${n} recebeu a faixa num envelope, com um bilhete da madrinha anterior: "Leve um chinelo na bolsa". Foi o melhor conselho da vida dela.`, n => `${n} dirige van escolar. As crianças sabem o samba inteiro e praticam a paradinha na hora da freada.`, n => `${n} ensaia na laje, com o espelho do guarda-roupa encostado na caixa-d'água. O bairro inteiro já sabe a coreografia.`, n => `${n} chegou tarde ao ensaio porque parou três vezes para tirar foto com a mesma senhora.`],
    pres: [n => `${n} achou na gaveta da presidência um bilhete de quem saiu: "Boa sorte. Não abra a aba". Abriu.`, n => `${n} negociou o preço da pluma por três horas e saiu com desconto, um café e um afilhado.`, n => `${n} anda com sessenta chaves num aro. Três abrem alguma coisa.`, n => `${n} aprendeu a assinar com as duas mãos, porque em fevereiro uma cansa.`]
  };
  for (const k in h2) T.GENTE[k].h2 = h2[k];
}
T.ENSAIO = [
  ['O ensaio foi um desastre muito animado. Pelo menos agora todo mundo sabe onde é o começo.', 'A escola ensaiou a saída antes da entrada. Fazer na ordem ficou para a próxima.', n => `${n} pediu para repetir. Depois pediu para repetir em silêncio. Depois pediu um café.`],
  ['Ensaio bom: só duas pessoas foram para o lado errado, e foram juntas.', 'Ensaio honesto. Teve começo, teve fim, e o meio a gente conversa.', n => `${n} fez "mais ou menos" com a mão. Na quadra, isso é nota nove e meio.`, 'O cronômetro deu certo por acaso, e todo mundo fingiu que era plano.'],
  [n => `Ensaio impecável. ${n} não elogiou, mas trouxe um copo de água, que é a mesma coisa.`, 'Quando terminou, ninguém foi embora. Ficaram ali, com medo de estragar.', 'A rua inteira parou na calçada para ver. Uma senhora pediu bis de um ensaio.', n => `${n} assistiu de braço cruzado e, no fim, descruzou. Tem gente que nunca viu isso acontecer.`]
];
T.DECIMO = ['Um décimo é o tempo de piscar.', 'Tem gente na quadra que ainda não abriu os olhos.', 'Um décimo cabe num bilhete de ônibus, e sobra troco.', 'O jurado precisou sair pela porta da cozinha.', 'Na padaria, o café foi servido em silêncio por uma semana.'];
})();
