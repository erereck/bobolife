/* BoboLife — Viver fora (prefixo ex_), 1 de 3: a língua do lugar. A vida no Brasil não passa por nada disto.
   CARREGAR DEPOIS dos outros pacotes e antes de exterior_paises.js, exterior_vida.js e music.js.

   X.fora(G) · X.br(G) nasceu no Brasil · X.tr(texto) versão local · X.livre(texto) texto escrito para o exterior: ninguém mexe
   Regras: a troca respeita gênero e número (coxinha/empanada, pastel/taco) · nome de bicho e de gente que existe na vida não muda ·
   eventos tr_ (js/sys/travel.js) e ex_ falam do Brasil de propósito e ficam como estão. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on || !B.COUNTRIES) return;
const X = B.sys.exterior = B.sys.exterior || {};
const TR = () => B.sys.travel;
const fora = X.fora = (G = B.G) => !!(G && G.me && G.country && G.country !== 'BR');
const br = X.br = (G = B.G) => { try { return TR().born(G) === 'BR'; } catch (e) { return G.country === 'BR'; } };
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
X.hash = hash;

// ======================================================================
// PALAVRAS: [singular, plural, padrão 's/p', { PAÍS: 's/p' ou 0 (fica) }, opções]   n: também é nome de bicho · a: sigla
// ======================================================================
const T = [
  ['p[ãa]o de queijo|p[ãa]ozinho de queijo', 'p[ãa]es de queijo|p[ãa]ezinhos de queijo', 'pãozinho quente/pãezinhos quentes', { PT: 'pastel de nata/pastéis de nata', US: 'bagel/bagels', AR: 'alfajor/alfajores', JP: 'bolinho de arroz/bolinhos de arroz', IT: 'cannolo/cannoli', FR: 'croissant/croissants', DE: 'pretzel/pretzels', ES: 'churro/churros', MX: 'pão doce/pães doces', GB: 'scone/scones', CA: 'donut/donuts', AO: 'bolinho de banana/bolinhos de banana', KR: 'pãozinho no vapor/pãezinhos no vapor', AU: 'lamington/lamingtons', BO: 'biscoito real/biscoitos reais' }],
  ['coxinha', 'coxinhas', 'tortinha/tortinhas', { PT: 'empada/empadas', US: 'asinha de frango/asinhas de frango', AR: 'empanada/empanadas', JP: 'gyoza/gyozas', IT: 'bruschetta/bruschettas', FR: 'quiche/quiches', DE: 'salsicha/salsichas', ES: 'croqueta/croquetas', MX: 'quesadilla/quesadillas', GB: 'torta de carne/tortas de carne', CA: 'panqueca/panquecas', AO: 'chamuça/chamuças', KR: 'panqueca de cebolinha/panquecas de cebolinha', AU: 'torta de carne/tortas de carne' }, 'n'],
  ['pastel(?! de nata)(?! de Belém)', 'pastéis(?! de nata)(?! de Belém)', 'folhado/folhados', { PT: 'rissol/rissóis', US: 'cachorro-quente/cachorros-quentes', AR: 'choripán/choripanes', JP: 'espetinho/espetinhos', IT: 'arancino/arancini', FR: 'crepe/crepes', DE: 'pão com salsicha/pães com salsicha', ES: 'bocadillo/bocadillos', MX: 'taco/tacos', GB: 'peixe com batata/peixes com batata', CA: 'hambúrguer/hambúrgueres', AO: 'pincho/pinchos', KR: 'bolinho de peixe/bolinhos de peixe', AU: 'sanduíche de linguiça/sanduíches de linguiça' }, 'n'],
  ['bolo de brigadeiro', 'bolos de brigadeiro', 'bolo de chocolate/bolos de chocolate', {}],
  ['brigadeiro', 'brigadeiros', 'bombom/bombons', { PT: 'bolinho/bolinhos', US: 'cupcake/cupcakes', JP: 'mochi/mochis', FR: 'macaron/macarons', GB: 'caramelo/caramelos', CA: 'cupcake/cupcakes', AO: 'docinho de coco/docinhos de coco', KR: 'bolinho doce/bolinhos doces', AU: 'brownie/brownies' }, 'n'],
  ['feijoada', 'feijoadas', 'sopa/sopas', { PT: 0, AO: 0, US: 'costelinha/costelinhas', AR: 'parrillada/parrilladas', JP: 'tigela de lámen/tigelas de lámen', IT: 'lasanha/lasanhas', FR: 'raclette/raclettes', DE: 'sopa de batata/sopas de batata', ES: 'paella/paellas', GB: 'torta de peixe/tortas de peixe', KR: 'sopa de kimchi/sopas de kimchi', AU: 'lasanha/lasanhas' }],
  ['farofa', 'farofas', 'batata frita/batatas fritas', { PT: 'broa/broas', AO: 0, JP: 'alga/algas', IT: 'focaccia/focaccias', FR: 'baguete/baguetes', DE: 'salada de batata/saladas de batata', ES: 'tortilla/tortillas', MX: 'pimenta/pimentas', GB: 'batata assada/batatas assadas', KR: 'acelga apimentada/acelgas apimentadas' }, 'n'],
  ['picanha', 'picanhas', 'costela/costelas', {}],
  ['feijão(?! no algodão)', 'feijões', 'ensopado/ensopados', { PT: 0, MX: 0, AO: 0 }, 'n'],
  ['miojo', 'miojos', 'macarrão instantâneo/macarrões instantâneos', {}],
  ['guaraná', 'guaranás', 'refrigerante/refrigerantes', {}],
  ['caipirinha', 'caipirinhas', 'sangria/sangrias', {}],
  ['cachaça', 'cachaças', 'aguardente/aguardentes', {}],
  ['esfi(?:h|rr)a', 'esfi(?:h|rr)as', 'fatia de pizza/fatias de pizza', {}],
  ['moqueca', 'moquecas', 'caldeirada/caldeiradas', { JP: 'sopa de peixe/sopas de peixe', AO: 'moamba/moambas', KR: 'sopa de peixe/sopas de peixe' }],
  ['quindim', 'quindins', 'pudim/pudins', {}, 'n'],
  ['bolo de rolo', 'bolos de rolo', 'rocambole/rocamboles', {}],
  ['bolo de fubá', 'bolos de fubá', 'bolo de milho/bolos de milho', {}],
  ['canjica', 'canjicas', 'sopa doce/sopas doces', { PT: 0, AO: 0 }],
  ['tapioca', 'tapiocas', 'panqueca/panquecas', { US: 'waffle de banana/waffles de banana', CA: 'torrada/torradas' }, 'n'],
  ['açaí', 'açaís', 'sorvete/sorvetes', {}],
  ['goiabada', 'goiabadas', 'geleia/geleias', {}],
  ['requeijão', 'requeijões', 'queijo cremoso/queijos cremosos', { PT: 0 }],
  ['mandioca', 'mandiocas', 'batata/batatas', { AO: 0 }],
  ['jabuticaba', 'jabuticabas', 'ameixa/ameixas', {}, 'n'],
  ['rapadura', 'rapaduras', 'avelã/avelãs', {}, 'n'],
  ['paçoca', 'paçocas', 'bala/balas', {}, 'n'],
  ['paçoquinha', 'paçoquinhas', 'balinha/balinhas', {}, 'n'],
  ['cocada', 'cocadas', 'bala de coco/balas de coco', {}, 'n'],
  ['caldo de cana', 'caldos de cana', 'refresco/refrescos', {}],
  ['chimarrão', 'chimarrões', 'chá/chás', { AR: 'mate/mates' }],
  ['vatapá', 'vatapás', 'ensopado/ensopados', {}],
  ['acarajé', 'acarajés', 'bolinho frito/bolinhos fritos', {}],
  ['pamonha', 'pamonhas', 'espiga de milho/espigas de milho', {}, 'n'],
  ['x-tudo', 'x-tudos', 'sanduíche completo/sanduíches completos', {}],
  ['cajuzinho', 'cajuzinhos', 'docinho/docinhos', {}],
  ['pé de moleque', 'pés de moleque', 'torrone/torrones', {}],
  ['torresmo', 'torresmos', 'bacon/bacons', { PT: 0 }, 'n'],
  ['queijo coalho', 'queijos coalho', 'queijo assado/queijos assados', {}],
  ['biscoito de polvilho', 'biscoitos de polvilho', 'biscoito salgado/biscoitos salgados', {}],
  ['queijo canastra', 'queijos canastra', 'queijo artesanal/queijos artesanais', {}],
  ['pagode', 'pagodes', 'rock/rocks', { PT: 'pimba/pimbas', US: 'country/countries', AR: 'folclore/folclores', JP: 'city pop/city pops', IT: 'ítalo disco/ítalo discos', FR: 'musette/musettes', DE: 'schlager/schlagers', ES: 'flamenco/flamencos', MX: 'mariachi/mariachis', CA: 'folk/folks', AO: 'semba/sembas', KR: 'trot/trots', BO: 'minueto/minuetos' }],
  ['forró', 'forrós', 'bolero/boleros', { PT: 'bailarico/bailaricos', US: 'swing/swings', AR: 'tango/tangos', IT: 'liscio/liscios', FR: 'musette/musettes', DE: 'foxtrote/foxtrotes', ES: 'pasodoble/pasodobles', MX: 'danzón/danzones', GB: 'foxtrote/foxtrotes', CA: 'swing/swings', AO: 'semba/sembas', KR: 'trot/trots', AU: 'swing/swings', BO: 'minueto/minuetos' }],
  ['axé', 'axés', 'pop/pops', {}],
  ['sofrência', 'sofrências', 'dor de cotovelo/dores de cotovelo', {}],
  ['truco', 'trucos', 'dominó/dominós', { AR: 0, US: 'pôquer/pôqueres', JP: 'mahjong/mahjongs', IT: 'tressette/tressettes', FR: 'tarô/tarôs', DE: 'skat/skats', ES: 'mus/mus', GB: 'cribbage/cribbages', CA: 'euchre/euchres', KR: 'go-stop/go-stops', AU: 'pôquer/pôqueres' }],
  ['jogo do bicho', 'jogos do bicho', 'bingo clandestino/bingos clandestinos', {}],
  ['lotérica', 'lotéricas', 'casa de apostas/casas de apostas', {}],
  ['quermesse', 'quermesses', 'feira do bairro/feiras do bairro', { PT: 'festa da aldeia/festas da aldeia', US: 'feira do condado/feiras do condado', AR: 'kermesse/kermesses', JP: 'festa do templo/festas do templo', IT: 'sagra/sagras', FR: 'kermesse/kermesses', DE: 'festa da cidade/festas da cidade', ES: 'verbena/verbenas', MX: 'kermés/kermeses', GB: 'festa do vilarejo/festas do vilarejo', CA: 'feira de outono/feiras de outono', AO: 'festa da paróquia/festas da paróquia', AU: 'feira da escola/feiras da escola', BO: 'feira do palácio/feiras do palácio' }],
  ['festa junina', 'festas juninas', 'festa de junho/festas de junho', { PT: 0 }],
  ['bloquinho|bloco de carnaval|bloco de rua', 'bloquinhos|blocos de carnaval|blocos de rua', 'desfile/desfiles', {}],
  ['réveillon', 'réveillons', 'Ano-Novo/Anos-Novos', {}, 'a'],
  ['saci', 'sacis', 'duende/duendes', {}],
  ['curupira', 'curupiras', 'duende/duendes', {}],
  ['loira do banheiro', 'loiras do banheiro', 'menina do banheiro/meninas do banheiro', {}],
  ['vestibular', 'vestibulares', 'exame de admissão/exames de admissão', {}],
  ['ENEM', 'ENEMs', 'exame de admissão/exames de admissão', {}, 'a'],
  ['cursinho', 'cursinhos', 'curso preparatório/cursos preparatórios', {}],
  ['SUS', 'SUSs', 'hospital público/hospitais públicos', {}, 'a'],
  ['UPA', 'UPAs', 'emergência/emergências', {}, 'a'],
  ['INSS', 'INSSs', 'governo/governos', {}, 'a'],
  ['Pix', 'Pixs', 'depósito/depósitos', {}, 'a'],
  ['cartório', 'cartórios', 'registro civil/registros civis', { PT: 0, AO: 0 }],
  ['CPF', 'CPFs', 'documento/documentos', {}, 'a'],
  ['RG', 'RGs', 'documento/documentos', {}, 'a'],
  ['CNPJ', 'CNPJs', 'registro da empresa/registros da empresa', {}, 'a'],
  ['CNH', 'CNHs', 'carteira de motorista/carteiras de motorista', {}, 'a'],
  ['IPTU', 'IPTUs', 'imposto da casa/impostos da casa', {}, 'a'],
  ['IPVA', 'IPVAs', 'imposto do carro/impostos do carro', {}, 'a'],
  ['FGTS', 'FGTSs', 'fundo de demissão/fundos de demissão', {}, 'a'],
  ['CLT', 'CLTs', 'contrato/contratos', {}, 'a'],
  ['Serabobo', 'Serabobos', 'cadastro de devedores/cadastros de devedores', {}, 'a'],
  ['Detran', 'Detrans', 'departamento de trânsito/departamentos de trânsito', {}, 'a'],
  ['Procon', 'Procons', 'órgão do consumidor/órgãos do consumidor', {}, 'a'],
  ['Receita Federal', 'Receitas Federais', 'Receita/Receitas', {}, 'a'],
  ['bolsa família', 'bolsas família', 'ajuda do governo/ajudas do governo', {}],
  ['carteira de trabalho', 'carteiras de trabalho', 'ficha de emprego/fichas de emprego', {}],
  ['título de eleitor', 'títulos de eleitor', 'registro de eleitor/registros de eleitor', {}],
  ['décimo terceiro|13º', 'décimos terceiros', 'bônus de fim de ano/bônus de fim de ano', { PT: 0, IT: 0, ES: 0, AR: 0, MX: 0, AO: 0 }],
  ['despachante', 'despachantes', 'agente/agentes', {}],
  ['orelhão', 'orelhões', 'telefone público/telefones públicos', {}],
  ['feira do rolo', 'feiras do rolo', 'feira de usados/feiras de usados', {}],
  ['camelô', 'camelôs', 'vendedor de rua/vendedores de rua', {}],
  ['trombadinha', 'trombadinhas', 'ladrãozinho/ladrõezinhos', {}],
  ['flanelinha', 'flanelinhas', 'guardador de carros/guardadores de carros', {}],
  ['boteco', 'botecos', 'bar/bares', {}],
  ['laje', 'lajes', 'varanda/varandas', {}],
  ['puxadinho', 'puxadinhos', 'quartinho dos fundos/quartinhos dos fundos', {}],
  ['rodízio', 'rodízios', 'bufê/bufês', {}],
  ['benzedeira', 'benzedeiras', 'curandeira/curandeiras', { JP: 'acupunturista/acupunturistas', KR: 'acupunturista/acupunturistas' }],
  ['capivara', 'capivaras', 'lontra/lontras', { AR: 0, JP: 0, US: 'marmota/marmotas', IT: 'nútria/nútrias', FR: 'nútria/nútrias', ES: 'nútria/nútrias', MX: 'iguana/iguanas', CA: 'marmota/marmotas', AU: 'equidna/equidnas' }],
  ['bem-te-vi', 'bem-te-vis', 'pardal/pardais', { AR: 0 }],
  ['sanhaço', 'sanhaços', 'pisco/piscos', {}],
  ['beija-flor', 'beija-flores', 'pintassilgo/pintassilgos', { US: 0, CA: 0, MX: 0, AR: 0 }],
  ['urubu', 'urubus', 'corvo/corvos', {}],
  ['paróquia', 'paróquias', 'associação do bairro/associações do bairro', { PT: 0, US: 0, AR: 0, IT: 0, FR: 0, DE: 0, ES: 0, MX: 0, GB: 0, CA: 0, AO: 0, KR: 0, AU: 0, BO: 0 }]
];
// lugares do Brasil: praia, serra e ilha de cada país (sem artigo, para caber em "pra X" e "em X")
const LUG = X.LUG = {
  PT: ['Nazaré', 'Sintra', 'Porto Santo'], US: ['Key West', 'Aspen', 'Maui'], AR: ['Mar del Plata', 'Bariloche', 'Ushuaia'], JP: ['Okinawa', 'Nikko', 'Miyakojima'], IT: ['Rimini', 'Cortina', 'Lampedusa'],
  FR: ['Nice', 'Chamonix', 'Porquerolles'], DE: ['Warnemünde', 'Garmisch', 'Sylt'], ES: ['Benidorm', 'Granada', 'Formentera'], MX: ['Cozumel', 'Valle de Bravo', 'Holbox'], GB: ['Brighton', 'Windermere', 'Skye'],
  CA: ['Tofino', 'Banff', 'Tadoussac'], AO: ['Benguela', 'Lubango', 'Mussulo'], KR: ['Busan', 'Gangneung', 'Jeju'], AU: ['Byron Bay', 'Katoomba', 'Rottnest'], BO: ['Bobópolis do Mar', 'Bobomonte', 'Ilha do Confete']
};
const SERT = { PT: 'pimba', US: 'country', JP: 'enka', DE: 'schlager', MX: 'norteño', GB: 'country', CA: 'country', AO: 'semba', KR: 'trot', AU: 'country' };
const PRATO = { US: 'macarrão com queijo', AR: 'bife com batata', JP: 'arroz e missô', IT: 'macarrão ao sugo', FR: 'bife com batata', DE: 'salsicha com batata', ES: 'ovo com batata', GB: 'feijão com torrada', CA: 'macarrão com queijo', KR: 'arroz e kimchi', AU: 'carne com legumes', BO: 'arroz e confete' };
const CARN = new Set(['PT', 'AR', 'IT', 'FR', 'ES', 'MX', 'AO', 'DE', 'BO']);
const SERIE = new Set(['US', 'GB', 'CA', 'AU', 'FR', 'DE', 'JP', 'KR']);
const FEM = { o: 'a', os: 'as', um: 'uma', uns: 'umas', do: 'da', dos: 'das', no: 'na', nos: 'nas', ao: 'à', aos: 'às', pelo: 'pela', pelos: 'pelas', meu: 'minha', meus: 'minhas', seu: 'sua', seus: 'suas', nenhum: 'nenhuma', outro: 'outra', outros: 'outras', primeiro: 'primeira', primeiros: 'primeiras', próximo: 'próxima', último: 'última', últimos: 'últimas', muito: 'muita', muitos: 'muitas', quantos: 'quantas', dois: 'duas', num: 'numa', esse: 'essa', este: 'esta', aquele: 'aquela', todos: 'todas', mesmo: 'mesma' };
const Cx = s => s.charAt(0).toUpperCase() + s.slice(1);
const fem = s => s.replace(/[A-Za-zÀ-ÿ]+/g, w => { const f = FEM[w.toLowerCase()]; return f ? (w[0] !== w[0].toLowerCase() ? Cx(f) : f) : w; });
const pais = G => { const c = B.COUNTRIES[G.country]; return c ? c.name : 'país'; };
// frases inteiras que a palavra solta estragaria. [regex, troca(k, G, ...grupos)]; nb: só para quem não nasceu no Brasil
const ASIA = k => k === 'JP' || k === 'KR', RAJ = /Natal|ceia|padre|missa|Páscoa|panetone|relógio da igreja/, RAT = /[Ii]grej|capela|freira|batizado|[Tt]erço|ao culto/;
const FR = [
  [/fritar past(?:el|éis)/gi, () => 'mexer a panela'],
  [/past(el|éis) de (vento|feira)/gi, (k, G, m, a, b) => (m[0] === 'P' ? 'F' : 'f') + (a === 'el' ? 'olhado' : 'olhados') + ' de ' + b],
  [/(?:arroz (?:e|com) feijão|feijão com arroz)/gi, (k, G, m) => (PRATO[k] ? (m[0] === 'A' || m[0] === 'F' ? Cx(PRATO[k]) : PRATO[k]) : m)],
  [/feijão tropeiro/gi, (k, G, m) => (m[0] === 'F' ? 'Ensopado' : 'ensopado')], [/\b([Tt])ropeiro\b/g, (k, G, m, t) => (t === 'T' ? 'Ensopado' : 'ensopado'), 1],
  [/a mangueira do quintal/g, k => (/^(AO|MX|AU)$/.test(k) ? 'a mangueira do quintal' : 'a árvore do quintal')],
  [/carro da pamonha/gi, () => 'caminhão do sorvete'],
  [/([Jj])abuticabeira/g, (k, G, m, j) => (j === 'J' ? 'A' : 'a') + 'meixeira'], [/moda de viola triste/g, () => 'música triste'], [/padaria em Itaquaquecetuba/g, () => 'padaria do interior'], [/casa de praia em Búzios/g, k => 'casa de praia em ' + (LUG[k] || ['outro litoral'])[0]], [/português de trás pra frente/g, (k, G, m) => (/^(PT|AO|BO)$/.test(k) ? m : 'a língua daqui, de trás pra frente')], [/três sertanejos, um pagode/g, () => 'três baladas, um rock'],
  [/(cantor|cantora|cantores|dupla|música|show|banda) sertanej[oa]s?/gi, (k, G, m, a) => a + ' de ' + (SERT[k] || 'bolero')],
  [/sertanej[oa]s?/gi, k => SERT[k] || 'bolero'],
  [/"Festa Junina é superestimada"/g, () => '"Natal é superestimado"'],
  [/quadrilha da festa/gi, () => 'dança da festa'], [/danç(ar|ou|ando) quadrilha/gi, (k, G, m, a) => 'danç' + a + ' em roda'],
  [/fogueira de São João/gi, (k, G, m) => (k === 'PT' || k === 'ES' ? m : 'fogueira de junho')],
  [/quermesse d[ao] (?:paróquia|igreja|bairro)/gi, () => 'quermesse'],
  [/Capivalda|capivarês|capivarinhas/g, (k, G, w) => (k === 'AR' || k === 'JP' ? w : w[0] === 'C' ? 'Bigode' : w === 'capivarês' ? 'bichês' : 'miniaturas')], [/a do pavê/g, () => 'a do tio'], [/pavê do Natal/g, (k, G, m) => (k === 'PT' || k === 'AO' ? m : 'bolo do Natal')], [/à missa/g, (k, G, m) => (k === 'JP' ? 'ao templo' : m)],
  [/até o carnaval/gi, (k, G, m) => (CARN.has(k) ? m : 'até fevereiro')], [/desde o carnaval/gi, (k, G, m) => (CARN.has(k) ? m : 'desde fevereiro')], [/fantasia de carnaval/gi, (k, G, m) => (CARN.has(k) ? m : 'fantasia de Halloween')],
  [/(perguntaram sobre o )?carnaval( no exterior)?/gi, (k, G, m, a, b, i, s) => (a || b || CARN.has(k) || (br(G) && /brasileir/.test(s)) ? m : m === 'CARNAVAL' ? 'FERIADÃO' : 'feriadão')],
  [/12 de junho/g, () => '14 de fevereiro'],
  [/discutindo se o certo seria "Dia do Saci"/g, () => 'decidindo quem não vai de fantasma'], [/Dia do Saci/g, () => 'Dia das Bruxas'],
  [/INSS INFORMA/g, () => 'GOVERNO INFORMA'],
  [/aceita Pix\?/g, () => 'aceita cartão?'], [/o Pix (d[ao]|del[ae])\b/g, (k, G, m, a) => 'a conta ' + a], [/Cadê meu Pix\?/g, () => 'Cadê meu dinheiro?'], [/chave Pix/gi, () => 'conta'], [/Pix por piscada/g, () => 'Pagamento por piscada'], [/O Pix mudou/g, () => 'O app do banco mudou'], [/([Pp])refiro Pix/g, (k, G, m, a) => a + 'refiro dinheiro'],
  [/Doutor Boleto/g, () => 'Doutor Fatura'], [/Tempos de Boleto/g, () => 'Tempos de Aluguel'], [/Os Boletos\b/g, () => 'Os Aluguéis'],
  [/((?:\b(?:todos|os|o|um|uns|dos|do|nos|no|aos|ao|pelos|pelo|meus|meu|seus|seu|nenhum|outros|outro|primeiros|primeiro|próximo|últimos|último|muitos|quantos|dois|num|esse|este|aquele|mesmo) ){0,3})boleto(s?)((?: (?:vencidos?|atrasados?|pagos?|abertos?|novos?))?)/gi, (k, G, m, a, s, z) => fem(a) + (/Boleto/.test(m) ? 'Conta' : 'conta') + s + z.replace(/o(s?)$/, 'a$1')],
  [/Carta do cartório/g, () => 'Carta do tabelião'],
  [/de carteira assinada/gi, () => 'com contrato'], [/carteira assinada/gi, () => 'vaga com contrato'],
  [/rodízio de carros?/gi, () => 'restrição de placas'],
  [/novela das (?:nove|oito|sete|seis)/gi, k => (SERIE.has(k) ? 'série da noite' : 'novela da noite')],
  [/Bobo Brother Brasil/g, () => 'Bobo Brother'],
  [/\b([Aa]|[Uu]ma) sabiá/g, (k, G, m, a) => a + ' andorinha'], [/(^|[^A-Za-zÀ-ÿ])sabiás?/gi, (k, G, m, a) => a + 'melro'],
  [/\b([Uu]m|[Oo]) gaúcho (que estava|tirou)/g, (k, G, m, a, b) => (k === 'AR' ? m : a + ' forasteiro ' + b)],
  [/NESTOR, O REI/g, () => 'O REI'], [/palco principal do São João/g, () => 'palco principal do festival'], [/a Noite de São João/g, () => 'a Noite das Fogueiras'], [/mais Festa Junina do que qualquer quadrilha/gi, () => 'mais festa do que qualquer banda'], [/noivo da quadrilha/g, () => 'noivo do baile'], [/durante a quadrilha/g, () => 'durante a dança'],
  [/Dia de Finados/g, (k, G, m) => ({ JP: 'Obon', KR: 'Chuseok', MX: 'Dia dos Mortos' }[k] || m)],
  [/(mais \S+|maior|melhor|pior|temida) do Brasil/g, (k, G, m, a) => a + ' do país', 1], [/que o Brasil foi descoberto/g, () => 'que o país foi descoberto', 1], [/o Brasil voltou\. Agora com a Argentina/g, () => 'a Austrália voltou. Agora com a Nova Zelândia', 1], [/cair na Bahia/g, () => 'cair no deserto'],
  [/O Brasil foi campeão e você ficou com a cara pintada de verde e amarelo/g, () => 'O país foi campeão e você ficou com a cara pintada', 1], [/\b(o|O) Brasil foi campeão/g, (k, G, m, a) => a + ' país foi campeão', 1],
  [/chegar Brasil/g, () => 'chegar seu país'], [/bobo\/inss-/g, () => 'bobo/'], [/cartaz sobre o Pantanal/g, () => 'cartaz sobre o deserto'],
  [/folclore brasileiro/g, () => 'folclore da região', 1], [/mais clássica do Brasil/g, () => 'mais clássica que existe', 1], [/do mapa do Brasil(\. Ela cresce\. Já chegou) no Paraguai/g, (k, G, m, a) => 'do mapa da Austrália' + a + ' na Nova Zelândia', 1], [/música brasileira/g, () => 'música daqui', 1], [/aprender a sambar/g, () => 'aprender a dançar', 1],
  [/numa praia no Nordeste|uma praia no Nordeste|uma praia do Nordeste/g, (k, G, m) => (m[0] === 'n' ? 'numa' : 'uma') + ' praia bem longe'],
  [/Caldas Novas/g, k => (k === 'JP' ? 'uma vila de águas termais' : 'uma estância de águas quentes')],
  [/se o pão de queijo é de Minas ou "do Brasil todo"/g, () => 'se o pão de queijo original é do norte ou do sul'], [/No meio de Minas/g, () => 'No meio do nada'],
  [/em Varginha/g, () => 'no meio do nada'],
  [/Porto Seguro|Porto de Galinhas|Jericoacoara|Maragogi/g, k => LUG[k][0], 1], [/(em|pra|para|a|de|, )Gramado|((?:em|pra|para|a|de|,) )(?:Gramado|Paraty|Ouro Preto)/g, (k, G, m, a, b) => (b || a || '') + LUG[k][1], 1], [/Fernando de Noronha/g, k => LUG[k][2], 1],
  [/\b(pra|para|de|em|a) (?:Manaus|Porto Alegre|Recife|Curitiba|Goiânia|Belém|Fortaleza)\b/g, (k, G, m, a) => { const L = (B.COUNTRIES[k].cities || []).filter(c => c !== G.city); return a + ' ' + (L.length ? L[hash(m) % L.length] : 'longe'); }, 1],
  [/pro interior de Goiás/g, () => 'pro interior', 1],
  [/uma bandeira do Brasil/g, k => 'uma bandeira ' + TR().doP(k), 1],
  [/Brasil campeão/g, () => 'o país campeão', 1], [/\b([Oo]) Brasil (inteiro|ganhou|parou|todo|conheceu|perdeu|caiu|ficou)/g, (k, G, m, a, b) => a + ' país ' + b, 1], [/\b(n|d)o Brasil(?= todo| inteiro)/g, (k, G, m, a) => a + 'o país', 1], [/maior ([^.]{3,30}) do Brasil/g, (k, G, m, a) => 'maior ' + a + ' do país', 1], [/te liberou\. Brasil\.\.\./g, () => 'te liberou. A burocracia tem coração.', 1], [/todo brasileiro (sabe|reconhece)/g, (k, G, m, a) => 'todo mundo ' + a, 1], [/Pesquisa brasileira/g, k => 'Pesquisa ' + TR().dem(k, 'f'), 1],
  [/Princesa Paçoca/g, () => 'Princesa Pipoca', 1],
  // Japão e Coreia: a mesa cheia é a do Ano-Novo; árvore, luzinha e Papai Noel existem lá e ficam como estão
  [/(^|[^A-Za-zÀ-ÿ])([Nn]a|[Dd]a|[Àà]|[Aa]|[Uu]ma|[Dd]uas) ceia(s?)(?: de Natal)?(?![A-Za-zÀ-ÿ])/g, (k, G, m, a, b, p) => (ASIA(k) ? a + ({ na: 'no', Na: 'No', da: 'do', Da: 'Do', à: 'ao', À: 'Ao', a: 'o', A: 'O', uma: 'um', Uma: 'Um', duas: 'dois', Duas: 'Dois' }[b]) + (p ? ' jantares' : ' jantar') : m), 1],
  [/((?:^|[^A-Za-zÀ-ÿ])(?:[Nn]o|[Oo]|[Dd]o|[Dd]e|[Aa]o|[Uu]m|[Pp]elo|[Pp]rimeiro|[Úú]ltimo|[Pp]róximo|[Cc]ada|[Oo]utro|[Tt]odo|[Ss]eu|[Pp]ro) |^|["“])Natal(?![A-Za-zÀ-ÿ])/g, (k, G, m, a, i, s) => (ASIA(k) && !/Noel|[Áá]rvore de N|pisca-pisca|luzinha|enfeite/.test(s) ? a + 'Ano-Novo' : m), 1],
  [/ovo de Páscoa/g, (k, G, m) => (ASIA(k) ? 'ovo de chocolate' : m), 1], [/almoço de Páscoa/g, (k, G, m) => (ASIA(k) ? 'almoço de domingo' : m), 1], [/panetone/g, (k, G, m) => (k === 'JP' ? 'mochi' : k === 'KR' ? 'bolo de arroz' : m), 1],
  [/(^|[^A-Za-zÀ-ÿ])([Mm])issa(?![A-Za-zÀ-ÿ])/g, (k, G, m, a, b) => (k === 'JP' ? a + (b === 'M' ? 'Cerimônia' : 'cerimônia') : m), 1], [/(^|[^A-Za-zÀ-ÿ])padre(?![A-Za-zÀ-ÿ])/g, (k, G, m, a) => (k === 'JP' ? a + 'monge' : m), 1], [/relógio da igreja/g, (k, G, m) => (k === 'JP' ? 'relógio do templo' : m), 1],
  // Japão: igreja vira templo só com o artigo junto e sem adjetivo no feminino logo depois ("a igreja enfeitada" fica)
  [/Igreja enfeitada(?=, convidados)/g, (k, G, m) => (k === 'JP' ? 'Templo enfeitado' : m), 1], [/A igreja enfeitada que ela viu era a da/g, (k, G, m) => (k === 'JP' ? 'O templo enfeitado que ela viu era o da' : m), 1], [/não via desde o batizado/g, (k, G, m) => (k === 'JP' ? 'não via desde a pré-escola' : m), 1],
  [/à igreja \/ templo/g, (k, G, m) => (k === 'JP' ? 'ao templo' : m), 1],
  [/(^|[^A-Za-zÀ-ÿ])([Nn]a|[Dd]a|[Àà]|[Aa]|[Uu]ma|[Nn]uma|[Pp]ela|[Pp]ra) ([Ii])grej(?:a|inha)(?! (?:matriz|barroca|enfeitada|pequena|cheia|vazia|antiga|lotada|toda|inteira|passaria))(?![A-Za-zÀ-ÿ])/g, (k, G, m, a, b, i) => (k === 'JP' ? a + ({ na: 'no', Na: 'No', da: 'do', Da: 'Do', à: 'ao', À: 'Ao', a: 'o', A: 'O', uma: 'um', Uma: 'Um', numa: 'num', Numa: 'Num', pela: 'pelo', Pela: 'Pelo', pra: 'pro', Pra: 'Pro' }[b]) + (i === 'I' ? ' Templo' : ' templo') : m), 1],
  [/(^|[^A-Za-zÀ-ÿ])([Dd]a|[Nn]a|[Aa]) capela(?![A-Za-zÀ-ÿ])/g, (k, G, m, a, b, i, s) => (k === 'JP' && !/trás $/.test(s.slice(0, i + a.length)) ? a + b + ' sala de velório' : m), 1], [/(^|[^A-Za-zÀ-ÿ])freira(?![A-Za-zÀ-ÿ])/g, (k, G, m, a) => (k === 'JP' ? a + 'monja' : m), 1],
  [/((?:^|[^A-Za-zÀ-ÿ])(?:[Uu]m|[Nn]um|[Nn]o|[Pp]ra um|as fotos do|foto do|lembrancinhas do)) batizado(?= muito|[.,]| e pediram|$)/g, (k, G, m, a, i, s) => (k === 'JP' && !/padre|monge|padrinho|criança|batizado de quem/.test(s) ? a + ' almoço de família' : m), 1],
  [/([Uu]m|[Oo]|bala,) terço(?= no retrovisor| não deu| está funcionando|, um baralho| e um recorte)/g, (k, G, m, a) => (k === 'JP' ? a + ' amuleto' : m), 1], [/ao culto e/g, (k, G, m) => (k === 'JP' ? 'ao templo e' : m), 1]
];
// nome de bicho e de brinquedo que já nasceu lá fora
const NOMEB = { Paçoca: 'Pipoca', Farofa: 'Flocos', Brigadeiro: 'Bombom', Feijão: 'Botão', Torresmo: 'Bacon', Cocada: 'Baunilha', Rapadura: 'Canela', Tapioca: 'Nuvem', Quindim: 'Pudim', Jabuticaba: 'Amora', Fubá: 'Trigo', Pamonha: 'Panqueca', Cuscuz: 'Nacho', Paçoquinha: 'Pipoquinha' };
// gente de rua e de vizinhança com nome pronto no texto
const GENTE = {
  m: 'Nonato Zé Agenor Osmar Valdir Jurandir Anselmo Valdemar Juvenal Bené Ronaldo Joaquim Ademar Nilo Nestor Clóvis Paulo Aderbal Ademir Arlindo Osvaldo Carmo Cícero Belarmino Tião Lindolfo Jailson Ubiratan Teodoro Gilberto Olegário Gilmar Olavo Nicanor Quincas Otávio Tonho Nelson Adalto Nésio Joca Durval Rui Abílio Benedito Arnaldo Edivaldo Wellington Ernesto Sebastião Juvêncio Damião Beto Domingos Baltazar Amadeu Benvindo Florisval Deoclécio Waldir Odair Ditinho Amaro Zeferino Belmiro Naldo Honório Célio Lauro Jorge Evaristo Olímpio Dirceu Nivaldo Rubens Genival Ariosto Waldemar Nélio Biu Edinaldo Abdias Onofre Ary Juca Chico Amâncio Anacleto Ovídio Walter Genésio Lourival Josué Heráclito Carlão Edvaldo Arlindo'.split(' '),
  f: 'Cotinha Marlene Cida Zuleica Lurdes Neide Cleide Zuleide Cordélia Hilda Rosângela Neusa Lurdinha Iolanda Odete Célia Quitéria Nair Neuza Benta Nena Filó Kátia Beatriz Heloísa Marisa Leonor Dita Vera Iracy Carmem Iracema Conceição Nastácia Hermengarda Marta Ivete Zezé Dulce Nilce Gertrudes Cleonice Filomena Creuza Zefa Amélia Edwiges Zulmira Lindaura Bete Glorinha Firmina Clóris Fabrícia Osmarina Nalda Honória Laura Sônia Zoraide Eunice Marilda Arlete Celina Marluce Ivone Alzira Lourdes Mirtes Aurora Dalva Socorro Nilda Berta Glicéria Elza Wanda Sueli Matilde Lúcia Creusa Aparecida Zilda Cidinha Dirce Diva Celeste Ercília'.split(' ')
};

// ---------- a máquina (montada na primeira vida fora do Brasil) ----------
const SOLTO = { m: ['Jefferson', 'Wellington', 'Maicon', 'Rodinei', 'Juninho', 'Wesley', 'Jailson', 'Reginaldo', 'Marcão', 'Ricardão', 'Valdemar', 'Tonho', 'Osvaldo', 'Cleiton', 'Valdir', 'Genival', 'Agenor'], f: ['Kelly', 'Gleyce', 'Jéssica', 'Daiane', 'Marinete', 'Aparecida', 'Jurema', 'Cotinha', 'Creusa', 'Ivone', 'Larissa', 'Sueli', 'Neide', 'Dirce', 'Zuleide', 'Marlene'] };
const TIT = { PT: ['Sr. $', 'Dona $'], es: ['Don $', 'Doña $'], it: ['signor $', 'signora $'], fr: ['Monsieur $', 'Madame $'], ja: ['$-san', '$-san'], ko: ['$-ssi', '$-ssi'], bo: ['Dom $', 'Dona $'], en: ['$', '$'], de: ['$', '$'] };
const RT = /(^|[^A-Za-zÀ-ÿ])(Seu|Dona) ([A-ZÀ-Ý][A-Za-zÀ-ÿ]+(?:-[a-zà-ÿ]+)?)(?![A-Za-zÀ-ÿ])/g;
let M = null, RAP = null, RW = null, RN = null, RNB = null, RNS = null;
const L0 = '(^|[^A-Za-zÀ-ÿ])', L1 = '(?![A-Za-zÀ-ÿ])';
const monta = () => {
  if (RW) return;
  M = []; const alt = [];
  for (const t of T) { const n = t[4] || ''; M.push({ s: 0, t, n }); alt.push('(' + t[0].replace(/\((?!\?)/g, '(?:') + ')'); M.push({ s: 1, t, n }); alt.push('(' + t[1] + ')'); }
  // plural antes do singular para "coxinhas" não casar como "coxinha"
  RW = new RegExp(L0 + '(?:' + alt.join('|') + ')' + L1, 'gi');
  const nomes = GENTE.m.concat(GENTE.f).join('|');
  RN = new RegExp(L0 + '(Seu|Dona|Tia|Tio|Vó|Vô|Prima|Primo|Dr\\.|Dra\\.|Doutor|Doutora|Professora|Professor|Padre|Mestre) (' + nomes + ')' + L1, 'g');
  RNS = new RegExp(L0 + '(' + SOLTO.m.concat(SOLTO.f).join('|') + ')' + L1, 'g');
  RNB = new RegExp(L0 + '(' + Object.keys(NOMEB).join('|') + ')' + L1, 'g');
  RAP = /p[ãa]o de queijo|p[ãa]es de queijo|p[ãa]ezinhos de|coxinha|past(?:el|éis)|brigadeiro|feijoada|farofa|picanha|feij[ãõ]|miojo|guaran|caipirinha|cachaça|esfi|moqueca|quindi|bolo de|bolos de|canjica|tapioca|açaí|goiabada|requeij|mandioca|jabuticaba|rapadura|paçoca|paçoquinha|cocada|caldo de|chimarr|vatap|acaraj|pamonha|x-tudo|cajuzinho|pé de moleque|torresmo|coalho|polvilho|canastra|pagode|forró|axé|sofrência|truco|jogo do bicho|lotérica|quermesse|junina|bloquinho|bloco de|réveillon|saci|curupira|loira do banh|vestibular|cursinho|cartóri|CPF|CNPJ|CNH|IPTU|IPVA|FGTS|CLT|Serabobo|Detran|Procon|Receita Fed|bolsa fam|carteira de tr|carteira ass|título de el|décimo ter|13º|feira do rolo|orelh|camel|trombadinha|flanelinha|boteco|laje|puxadinho|rodízio|benzedeira|capivara|bem-te-vi|sanhaço|beija-flor|urubu|paróquia|sertanej|quadrilha|São João|carnaval|12 de junho|boleto|novela das|Brasil|sabiá|gaúcho|inss-|Pantanal|música bras|sambar|despachante|NESTOR|mangueira|tropeiro|pavê|à missa|Finados|Bahia|Nordeste|Caldas Novas|No meio de Minas|Varginha|Porto Seguro|Porto de Gal|Jericoa|Maragogi|Gramado|Paraty|Ouro Preto|Noronha|Manaus|Porto Alegre|Recife|Curitiba|Goiân|Goiás|Belém|Fortaleza|SUS|UPA|INSS|ENEM|\bRG\b|\bPix\b|Fubá|Cuscuz|(?:Seu|Dona|Tia|Tio|Vó|Vô|Prima|Primo|Dra?\.|Doutora?|Professora?|Padre|Mestre) [A-ZÀ-Ú]/i;
  RAP = new RegExp(RAP.source + '|' + SOLTO.m.concat(SOLTO.f).join('|'), 'i');
};
const FEITO = new Set(), LIVRE = new Set(); let onde = '';
const poe = (S, t) => { if (S.size > 400) S.clear(); S.add(t); return t; };
X.livre = t => (typeof t === 'string' ? poe(LIVRE, t) : t && typeof t.t === 'string' ? (poe(LIVRE, t.t), t) : t);
// o noticiário do futuro que vem do Brasil, e a festa junina que virou mundial, são do Brasil mesmo
const PULA = /^📰 Do Brasil|festa junina (?:virou|mundial)|Noruega pediu ajuda/;
const temNome = (G, n) => ((G.inf || {}).pel || {}).n === n || G.npcs.some(p => p && p.first && (p.first === n || p.first.endsWith(' ' + n)));
// o bichinho de pelúcia de quem nasceu lá fora já é batizado com o nome de lá: a prova e a feira leem o mesmo nome que a história conta
X.nomeB = (G, n) => (fora(G) && !br(G) && NOMEB[n] && !temNome(G, NOMEB[n]) ? NOMEB[n] : n);
const inicio = (s, i) => { const a = s.slice(0, i).replace(/["“”'‘’«(\[\s\u2013\u2014¦•\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F\u200D]+$/u, ''); return !a || /[.!?:…>]$/.test(a); };
// o nome sorteado para o vizinho não pode ser o do seu marido nem o do seu filho
const daCasa = n => { const G = B.G; return G.me.first === n || G.npcs.some(p => p && p.first === n && /^(mae|pai|irmao|filho|neto|conjuge|noivo|namorado|sogro|cunhado|melhoramigo)$/.test(p.rel)); };
const localiza = X.localiza = (n, g, k) => {
  const N = B.NAMES[(B.COUNTRIES[k] || {}).lang], L = N && N[g]; if (!L || !L.length) return n;
  if (N.m.includes(n) || N.f.includes(n)) return n;
  let i = hash(n) % L.length; for (let j = 0; j < 9 && daCasa(L[i]); j++) i = (i + 1) % L.length;
  return L[i];
};
const titulo = (s, k) => {
  const g = B.COUNTRIES[k].lang, t = TIT[k] || TIT[g]; if (!t) return s;
  const N = B.NAMES[g] || {}, eh = n => (k === 'PT' ? temNome(B.G, n) || NOMES.PT.m.includes(n) || NOMES.PT.f.includes(n) || GENTE.m.includes(n) : (N.m || []).includes(n) || (N.f || []).includes(n));
  return s.replace(RT, (m, a, q, n, i) => { if (!eh(n)) return m; const r = t[q === 'Dona' ? 1 : 0].replace('$', n); return a + (g === 'it' && inicio(s, i + a.length) ? Cx(r) : r); });
};
// time do coração e nome de obra não são comida: o Pão de Queijo continua Pão de Queijo em Roma
const MINI = /^(?:d[aeo]s?|e|o|os|as?|n[ao]s?|em|com|sem|para|pra|por|um|uma|ao|à)$/;
const guardaNomes = (s, PR) => {
  const g = m => { PR.push(m); return '\uE000' + (PR.length - 1) + '\uE001'; };
  s = s.replace(/“([^“”]{3,60})”/g, (m, x) => { const w = x.split(' ').filter(p => !MINI.test(p)); return w.length > 1 && w.every(p => /^[A-ZÀ-Ý0-9]/.test(p)) ? g(m) : m; });
  s = s.replace(/Pão de Queijo(?: de Chuteira)?(?![A-Za-zÀ-ÿ])/g, g);
  return s.replace(/((?:^|[^A-Za-zÀ-ÿ])(?:[Oo]|[DdNn]o|[Pp]elo|[Aa]o|Clube) )(Acarajé)(?![A-Za-zÀ-ÿ])/g, (m, a, n) => a + g(n));
};
const DELA = /da casa verde|suco fiado|no velório .* com um pudim/; // gente da infância no Brasil, lembrada lá fora: não troca de nome
const troca = (t, G) => {
  const k = G.country, eu = br(G);
  let s = t;
  if (!eu) s = s.replace(/Farofa Elétrica/g, 'Pipoca Elétrica').replace(/(Dra?\.|Doutora?) Pamonha/g, '$1 Panqueca');
  const PR = []; if (eu) s = guardaNomes(s, PR);
  // no almanaque, Boleto, Cuscuz e Capivara são signos (js/sys/signo.js): iguais no mundo todo
  if (/signo|ascendente|horóscopo|almanaque|certidão/i.test(s)) s = s.replace(/(^|[^A-Za-zÀ-ÿ])(Boletos?|Cuscuz|Capivaras?)(?![A-Za-zÀ-ÿ])/g, (m, a, n) => { PR.push(n); return a + '\uE000' + (PR.length - 1) + '\uE001'; });
  for (const f of FR) { if (f[2] && eu) continue; f[0].lastIndex = 0; if (f[0].test(s)) { f[0].lastIndex = 0; s = s.replace(f[0], (...a) => f[1](k, G, ...a)); } }
  // nome próprio no meio da frase: bicho e brinquedo
  if (/[A-Z]/.test(s)) s = s.replace(RNB, (m, a, n, i) => { if (eu || temNome(G, n) || inicio(s, i + a.length)) return m; return a + '\u0001' + NOMEB[n] + '\u0002'; });
  s = s.replace(RW, (m, a, ...r) => {
    const i = r.findIndex((x, j) => j < M.length && x !== undefined); if (i < 0 || a === '@') return m;
    const w = r[i], d = M[i], v = d.t[3][k] === undefined ? d.t[2] : d.t[3][k]; if (!v) return m;
    const pos = r[M.length], ac = d.n === 'a', cima = w[0] !== w[0].toLowerCase();
    if (d.n === 'n' && cima && w !== w.toUpperCase() && (temNome(G, w) || (NOMEB[w] && !inicio(s, pos + a.length)))) return m;
    if (/^(SUS|UPA|INSS|ENEM|CPF|RG|CNPJ|CNH|IPTU|IPVA|FGTS|CLT)/i.test(d.t[0]) && w !== w.toUpperCase()) return m;
    let o = v.split('/')[d.s];
    if (ac) { if (cima && inicio(s, pos + a.length)) o = Cx(o); }
    else if (w.length > 3 && w === w.toUpperCase()) o = o.toUpperCase(); else if (cima) o = Cx(o);
    return a + o;
  });
  s = s.replace(/[\u0001\u0002]/g, '');
  if (PR.length) s = s.replace(/\uE000(\d+)\uE001/g, (m, i) => PR[+i]);
  if (B.COUNTRIES[k].lang !== 'pt') s = s.replace(RN, (m, a, q, n) => (eu && (DELA.test(t) || /^(Tia|Tio|Vó|Vô|Prima|Primo)$/.test(q))) || temNome(G, n) ? m : a + q + ' ' + localiza(n, GENTE.f.includes(n) ? 'f' : 'm', k));
  if (!eu && B.COUNTRIES[k].lang !== 'pt') s = s.replace(RNS, (m, a, n) => (temNome(G, n) ? m : a + localiza(n, SOLTO.f.includes(n) ? 'f' : 'm', k)));
  return titulo(s, k);
};
const tr = X.tr = t => {
  const G = B.G; if (typeof t !== 'string' || t.length < 3 || !fora(G)) return t;
  if (!RW) monta();
  { const o = G.country + (G.me.first || '') + G.birthYear; if (o !== onde) { onde = o; FEITO.clear(); LIVRE.clear(); } }
  if (!(RAP.test(t) || (ASIA(G.country) && RAJ.test(t)) || (G.country === 'JP' && RAT.test(t))) || FEITO.has(t) || LIVRE.has(t) || PULA.test(t)) return t;
  try { return poe(FEITO, troca(t, G)); } catch (e) { console.error('exterior', e); return t; }
};
const trH = h => (typeof h === 'string' && fora(B.G) ? h.replace(/(^|>)([^<]+)/g, (m, a, x) => a + tr(x)) : h);

// ======================================================================
// ONDE O TEXTO PASSA
// ======================================================================
const ISENTO = /^(tr|ex)_|^hol_carn_longe/;
const trRes = r => {
  if (!r || !fora(B.G)) return r;
  if (typeof r === 'string') return tr(r);
  if (typeof r !== 'object') return r;
  if (r.then) return r.then(trRes);
  const o = Object.assign({}, r); if (o.t) o.t = tr(o.t); if (o.title) o.title = tr(o.title); if (o.html) o.html = trH(o.html); if (o.next) o.next = trDef(o.next); if (o.choices) o.choices = o.choices.map(trCh); return o;
};
const trCh = c => { if (!c) return c; const o = Object.assign({}, c); if (typeof o.t === 'string') o.t = tr(o.t); if (typeof o.sub === 'string') o.sub = tr(o.sub); if (c.fx && !c.fx._ex) { o.fx = function () { return trRes(c.fx.apply(this, arguments)); }; o.fx._ex = 1; } return o; };
const trDef = d => {
  if (!d || !fora(B.G)) return d;
  if (d.ev && (ISENTO.test(d.ev) || (/^cu_/.test(d.ev) && br()))) { if (d.choices) d.choices = d.choices.map(c => { if (!c || !c.fx || c.fx._ex) return c; const o = Object.assign({}, c, { fx: function () { const r = c.fx.apply(this, arguments); return r && r.then ? r.then(X.livre) : X.livre(r); } }); o.fx._ex = 1; return o; }); return d; }
  if (typeof d.title === 'string') d.title = tr(d.title); if (typeof d.text === 'string') d.text = tr(d.text); if (d.html) d.html = trH(d.html);
  if (d.choices) d.choices = d.choices.map(trCh);
  return d;
};
X.trDef = trDef;
let dentro = 0;
// os pacotes de dentro (js/sys/frescor.js, frescor_linhas.js) trocam o texto depois: por isso a passagem é na entrada e na saída
const pop0 = B.popup; B.popup = function (d) {
  const G = B.G; if (!fora(G)) return pop0.apply(this, arguments);
  try { d = trDef(d); } catch (e) { console.error('exterior', e); }
  const r = pop0.call(this, d), q = G._queue; try { const i = q ? q.length - 1 : -1; if (i >= 0) q[i] = trDef(q[i]); } catch (e) { console.error('exterior', e); } return r;
};
// popup que ficou sem resposta e volta ao reabrir: texto, opções e respostas passam pelo mesmo lugar
if (B.restoreQueue) { const rq0 = B.restoreQueue; B.restoreQueue = function (G) { const r = rq0.apply(this, arguments); try { if (G && G === B.G && fora(G) && G._queue) G._queue = G._queue.map(trDef); } catch (e) { console.error('exterior', e); } return r; }; }
const log0 = B.log; B.log = function (t, c, dica) {
  const G = B.G; if (dentro || !fora(G)) return log0.apply(this, arguments);
  if (typeof t === 'string' && /^📰 Do Brasil/.test(t) && !br(G)) return; // quem não nasceu lá não acompanha
  const b0 = G.log[G.log.length - 1], n = b0 ? b0.items.length : 0, r = log0.call(this, tr(t), c, dica), b = G.log[G.log.length - 1];
  if (b) for (let i = b === b0 ? n : 0; i < b.items.length; i++) { const it = b.items[i]; if (it && typeof it.t === 'string') it.t = tr(it.t); }
  return r;
};
// o assunto na frente da linha (js/sys/diario.js) também fala do lugar
if (B.diario && B.diario.assunto) { const as0 = B.diario.assunto; B.diario.assunto = function () { const r = as0.apply(this, arguments), G = B.G; if (fora(G)) { const b = G.log[G.log.length - 1]; for (const it of b ? b.items.slice(-3) : []) if (typeof it.h === 'string') it.h = tr(it.h); } return r; }; }
const mem0 = B.memory; B.memory = function (t, i, p) { return fora(B.G) && !dentro ? mem0.call(this, tr(t), i, p) : mem0.apply(this, arguments); };
const fire0 = B.fireEvent; B.fireEvent = function (e) { const x = e && !e.choices && ISENTO.test(e.id) && fora(B.G); if (!x) return fire0.apply(this, arguments); dentro++; try { return fire0.apply(this, arguments); } finally { dentro--; } };
const liga = () => {
  const U = B.ui; if (!U || U._ex) return; U._ex = 1;
  if (U.modal) { const m0 = U.modal; U.modal = function (d) { if (fora(B.G)) { try { d = trDef(d); } catch (e) { console.error('exterior', e); } } return m0.apply(this, [d].concat([].slice.call(arguments, 1))); }; }
  if (U.toast) { const t0 = U.toast; U.toast = function (t) { const a = [].slice.call(arguments); a[0] = tr(t); return t0.apply(this, a); }; }
  if (U.items) { const i0 = U.items; const it1 = it => { if (!it || it.html) return it; const o = Object.assign({}, it); for (const k of ['t', 's', 'h', 'note', 'empty']) if (typeof o[k] === 'string') o[k] = k === 'note' ? trH(o[k]) : tr(o[k]); if (o.tiles) o.tiles = o.tiles.map(it1); return o; }; U.items = function (L, f) { return i0.call(this, fora(B.G) && Array.isArray(L) ? L.map(it1) : L, f); }; }
};
if (B.quando) B.quando(liga); else liga();
B.quando(() => B.DEATH.forEach(d => { const h = d.html; if (h) d.html = G => trH(h.call(d, G)); }));

// ======================================================================
// O QUE NÃO TEM TRADUÇÃO: só acontece no Brasil
// ======================================================================
const EV = X.EV = id => B.EVENTS.find(e => e.id === id);
const soBR = (id, ok) => { const e = EV(id); if (!e || e._exb) return; e._exb = 1; const c0 = e.cond; e.cond = function (G) { return (!fora(G) || !!(ok && ok(G))) && (!c0 || c0.apply(this, arguments)); }; };
// no Japão e na Coreia o Natal é bolo, luzinha e casal; a mesa cheia da família é a do Ano-Novo
X.semCeia = G => !!G && (G.country === 'JP' || G.country === 'KR');
X.CEIA = ['hol_natal_auto_escola', 'hol_natal_peru', 'hol_natal_sogra', 'hol_natal_idoso', 'hol_natal_panetone', 'tn_natal_duplo', 'rl_padrinho_batismo', 'k_natal_tios', 'md_natal', 'rz_amigo_onca', 'rz_a_pave', 'k_pascoa', 'hol_pascoa_ovo', 'hol_pascoa_caca', 'hol_pascoa_almoco', 'hol_pascoa_teen'];
X.BLOQ = ['s_bike_1', 'ol_aparecida', 'a_excursao', 'hol_saci_escola', 'k_festa_junina', 'rz_a_pamonha', 'rz_a_jogo_firma', 'k_bbb'];
B.quando(() => {
  X.BLOQ.forEach(id => soBR(id));
  X.CEIA.forEach(id => soBR(id, G => !X.semCeia(G)));
  soBR('k_carnaval_bloco', G => CARN.has(G.country));
});

// Portugal e Angola falam português, mas não batizam como o Brasil
const NOMES = X.NOMES = {
  PT: { m: 'João Tiago Duarte Gonçalo Afonso Rodrigo Francisco Martim Diogo Tomás Simão Rui Nuno Joaquim Manuel António Vasco Bernardo Pedro Miguel Henrique Jorge'.split(' '), f: 'Matilde Leonor Beatriz Carolina Inês Mafalda Madalena Francisca Constança Marta Amélia Fernanda Lurdes Filipa Joana Rita Teresa Catarina Sofia Benedita Graça Mariana'.split(' '), l: 'Silva Santos Ferreira Pereira Oliveira Costa Rodrigues Martins Sousa Fernandes Gonçalves Marques Almeida Pinto Teixeira Moreira Correia Lopes Neves Figueiredo'.split(' ') },
  AO: { m: 'Domingos Mateus Adilson Nelson Edson Gelson Paulo Bento Osvaldo Kiala Hélder Mário Januário Afonso Pedro Celestino Sebastião Ndalu Emanuel Walter Délcio Simão'.split(' '), f: 'Domingas Teresa Luzia Isabel Weza Yola Edna Jandira Neusa Marta Núria Nzinga Esperança Conceição Filomena Eva Josefa Ana Madalena Tchissola Indira Helena'.split(' '), l: 'Domingos Neto Sebastião João Manuel Francisco António Miguel Pedro Mateus Kiala Gonçalves Fernandes Cardoso Van-Dúnem Bento Lopes Adão Gaspar Kassoma'.split(' ') }
};
{ const f0 = B.firstName, l0 = B.lastName;
  B.firstName = function (g, c) { const N = NOMES[c]; return N ? B.pick(N[g === 'f' ? 'f' : 'm']) : f0.apply(this, arguments); };
  B.lastName = function (c) { const N = NOMES[c]; return N ? B.pick(N.l) : l0.apply(this, arguments); }; }

// bicho que nasce lá fora ganha nome de lá
const PET = {
  en: ['Buddy Cooper Rusty Milo Bear Ziggy', 'Daisy Molly Penny Coco Pepper Maple'], es: ['Toby Rocky Canelo Pancho Rayo', 'Canela Lola Kiara Nube Manchita'], ja: ['Kotaro Maru Pochi Kuro Goma', 'Momo Hana Koume Mikan Yuki'], it: ['Birillo Argo Fulmine Ettore Biscotto', 'Stella Briciola Nuvola Polpetta Perla'],
  fr: ['Filou Médor Oscar Gribouille Cachou', 'Praline Noisette Câline Olive Plume'], de: ['Bruno Balu Struppi Emil Krümel', 'Flocke Kira Mausi Frieda Lotte'], ko: ['Choco Mandu Kong Dubu Tteok', 'Bori Byeol Gureum Songi Yuja'], bo: ['Marquês Bobão Confete Visconde Trono', 'Duquesa Coroa Bobina Purpurina Condessa'], PT: ['Farrusco Piloto Faísca Bolota Tejo', 'Pantufa Estrela Fofinha Mimi Ginja'], AO: ['Leão Bravo Tigre Cacimbo Fumo', 'Princesa Estrela Mimosa Ginguba Luena']
};
// vizinho, amigo e rival de nome pronto nascem com o nome de lá (a frase que cita o nome troca igual)
let herda = 0; { const c0 = B.continueAs; if (c0) B.continueAs = function () { herda++; try { return c0.apply(this, arguments); } finally { herda--; } }; }
const npc0 = B.newNpc; if (npc0) B.newNpc = function (o) {
  const G = B.G; if (!herda && fora(G) && o && o.first && /^(amigo|colega|vizinho|rival|conhecido)$/.test(o.rel || '') && !(o.extra && o.extra.tr_from) && B.COUNTRIES[G.country].lang !== 'pt') { const g = GENTE.f.includes(o.first) ? 'f' : GENTE.m.includes(o.first) ? 'm' : ''; if (g) { const n = localiza(o.first, g, G.country); if (!temNome(G, n)) o = Object.assign({}, o, { first: n }); } }
  return npc0.call(this, o);
};
const pet0 = B.addPet; if (pet0) B.addPet = function (o) {
  const G = B.G; if (fora(G) && !br(G)) { o = Object.assign({}, o); if (NOMEB[o.name]) o.name = NOMEB[o.name]; else if (B.COUNTRIES[G.country].lang !== 'pt' && SOLTO.m.concat(SOLTO.f).includes(o.name)) o.name = localiza(o.name, SOLTO.f.includes(o.name) ? 'f' : 'm', G.country); else if (!o.name) { const g = o.g || (B.chance(0.5) ? 'm' : 'f'), P = PET[G.country] || PET[B.COUNTRIES[G.country].lang]; if (P) { const L = P[g === 'f' ? 1 : 0].split(' ').filter(n => !temNome(G, n)); if (L.length) { o.g = g; o.name = B.pick(L); } } } }
  return pet0.call(this, o);
};

// viagem curta: a praia, a serra e a ilha do país onde se mora
const A = () => B.sys.acts, VG = { 'Praia no Nordeste': 0, 'Serra Gaúcha': 1, 'Fernando de Noronha': 2 };
B.quando(() => {
  const a = A(); if (!a || !a.trip || a.trip._ex) return;
  const t0 = a.trip; a.trip = function (n, c, i) { return fora(B.G) && VG[n] != null ? t0.call(this, LUG[B.G.country][VG[n]], c, i) : t0.apply(this, arguments); }; a.trip._ex = 1;
});
FR.unshift([/Praia no Nordeste|Serra Gaúcha|Fernando de Noronha/g, (k, G, m) => LUG[k][VG[m]]]);

// ---------- manchetes: as do Brasil ficam no Brasil ----------
const SOBR = /Brasil|brasileir|minei?r[oa]s?\b|paulist|carioca|gaúch|baian|nordest|quermesse|festa junina|pão de queijo|coxinha|pastel|São João|INSS|SUS|Pix|Carnaval|picanha|farofa|horário de verão|vestibular|cartório|Senado|Câmara|deputad|Bahia|Minas|Recife|Goiás|feijão|brigadeiro|açaí|rapadura|concurso público/i;
const NW = {
  PT: ['Elétrico chega no horário e passageiros desconfiam', 'Presidente da junta inaugura rotunda dentro da rotunda', 'Fado novo é tão triste que a guitarra pediu folga'],
  US: ['Homem corta a grama do vizinho por engano e ganha processo e limonada', 'Cidade elege cachorro para prefeito honorário; popularidade segue em 94%', 'Copo de café atinge novo tamanho e exige carteira de motorista'],
  AR: ['Psicólogo cancela sessão e bairro inteiro telefona', 'Discussão sobre o ponto da carne completa três gerações', 'Vento leva guarda-sol de uma província para a outra'],
  JP: ['Trem atrasa quarenta segundos; empresa pede desculpas a cada passageiro', 'Cerejeira floresce um dia antes e estraga o piquenique de 300 firmas', 'Cidade pequena adota espantalhos para completar o time de beisebol'],
  IT: ['Vilarejo oferece casas por um euro; a reforma custa o resto da vida', 'Avós protestam contra macarrão quebrado ao meio', 'Greve é cancelada por falta de quem avise'],
  FR: ['Padaria muda a receita e a rua faz um minuto de silêncio', 'Greve de quem organiza greves deixa manifestantes sem horário', 'Queijo é retirado do trem e segue viagem sozinho'],
  DE: ['Trem atrasa duas horas; passageiro pontual é interrogado', 'Morador separa o lixo em nove cores e pede a décima', 'Pão novo é lançado; já são três mil e um'],
  ES: ['Vizinhos pedem silêncio às três da manhã, ainda na mesa do jantar', 'Praia reserva faixa de areia para quem chega ao meio-dia', 'Cidade cancela a sesta e ninguém acorda para reclamar'],
  MX: ['Mariachi é contratado para acordar condomínio errado', 'Tapete de flores atrai três mil visitantes e um cabrito', 'Mercado registra 42 tipos de pimenta e um tipo de coragem'],
  GB: ['Fila se forma sozinha em praça vazia', 'Sol aparece por quarenta minutos e parques entram em colapso', 'Conselho do vilarejo debate cerca-viva pelo nono ano'],
  CA: ['Motorista pede desculpas a alce; alce aceita', 'Neve em maio surpreende apenas os turistas', 'Lago congela e a cidade ganha um atalho'],
  AO: ['Candongueiro novo tem ar-condicionado e ninguém acredita', 'Chuva de cinco minutos para a cidade por cinco horas', 'Kota de 90 anos vence concurso de dança e pede outra música'],
  KR: ['Cafeteria abre em frente à cafeteria que fica em frente à cafeteria', 'Estudante dorme na biblioteca e acorda formado', 'Entrega chega antes do pedido, segundo cliente'],
  AU: ['Canguru entra no supermercado e sai sem pagar', 'Surfista espera a onda perfeita desde terça', 'Aranha ocupa caixa de correio; carteiro respeita']
};
B.quando(() => {
  for (const n of B.NEWS) { if (!n || n._ex) continue; n._ex = 1; if (n.fx && !SOBR.test(n.t || '')) continue; if (typeof n.t !== 'string' || !SOBR.test(n.t)) continue; const c0 = n.cond; n.cond = G => !fora(G) && (!c0 || c0(G)); }
  for (const k in NW) for (const t of NW[k]) B.NEWS.push({ t, p: 6, _ex: 1, cond: G => G.country === k });
});
B.on('year', G => { if (fora(G) && G.news && G.news.year === G.year && typeof G.news.t === 'string') { if (G.news.fu && /Brasil|São João|quermesse/i.test(G.news.t)) { const L = NW[G.country]; if (L) G.news = { year: G.year, t: L[G.year % L.length] }; } else G.news.t = tr(G.news.t); } }, 3.6);

// ---------- prova na escola de lá não pergunta a capital de Goiás ----------
const BRQ = /Brasil|brasileir|Bahia|Minas Gerais|Pernambuco|Rio Grande do|São Paulo|Goiás|Paraná|Amazonas|Tiradentes|Dom Pedro|D\. Pedro|Machado de Assis|folclore|nordest|sertan|Zumbi|bandeirante|capitania|cangaço|Inconfidência|Santos Dumont|República Velha|Copacabana|Cristo Redentor|Pantanal|Caatinga|Cerrado|Curupira|Saci|Iara|Boitatá|Monteiro Lobato|Jorge Amado|Drummond|Clarice|Tarsila|Portinari|Niemeyer/i;
B.quando(() => {
  const m = B.mini; if (!m || typeof m.quiz !== 'function' || m.quiz._ex) return;
  const q0 = m.quiz; m.quiz = function (o) {
    if (fora(B.G) && o && !o.pool) { const L = B.QUIZ.filter(q => (!o.lvl || ((q.lvl || 1) >= o.lvl[0] && (q.lvl || 1) <= o.lvl[1])) && !BRQ.test(q.q) && !BRQ.test((q.a || []).join(' '))); if (L.length > 12) o = Object.assign({}, o, { pool: L }); }
    return q0.call(this, o);
  }; m.quiz._ex = 1;
});
})();
