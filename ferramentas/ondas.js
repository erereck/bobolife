// Escreve e confere o bloco <script id="ondas"> do index.html: quem precisa chegar antes de o bebê nascer (cedo) e quem pode esperar (tarde).
//   node ferramentas/ondas.js            encaixa os arquivos novos do template, prova e grava o bloco (de 5 a 20 minutos)
//   node ferramentas/ondas.js --confere  só prova que o bloco que está lá continua certo. Rode depois de mexer em qualquer arquivo do jogo
//   --bebes=60 --vidas=6                 tamanho da prova
// Um arquivo só é "tarde" se, com ele chegando no meio da vida, o jogo montado for idêntico (listas, textos, funções, ganchos, estilos, na mesma ordem)
// e as vidas de mesma semente forem idênticas ano a ano, sorteio por sorteio, com o estado inteiro igual. Se algo falhar, nada é gravado.
// No fim, com tudo certo, refaz a lista de sw.js (ferramentas/versao.js).
// Sem este bloco, ou com um arquivo que não está nele, o jogo continua certo: só volta a baixar tudo antes de nascer alguém.
const fs = require('fs'), path = require('path'), { abre } = require('./pagina.js'), { versao } = require('./versao.js'), DIR = path.join(__dirname, '..'), IX = path.join(DIR, 'index.html');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k)); return a ? (a.includes('=') ? +a.split('=')[1] : true) : d; };
const nome = s => s.replace(/^js\/|\.js$/g, ''), html = fs.readFileSync(IX, 'utf8'), RE = /<script type="application\/json" id="ondas">[\s\S]*?<\/script>/;
const L = [...html.split('<template id="resto">')[1].split('</template>')[0].matchAll(/<script src="([^"]+)"/g)].map(m => nome(m[1]));
const velho = (() => { try { return JSON.parse(html.match(RE)[0].replace(/^[^\n]*>\s*\n?|<\/script>$/g, '')); } catch (e) { return { ate: 4, cedo: '', tarde: '', troca: {} }; } })();
const cod = {}, T0 = Date.now(), diz = (...a) => console.log(`[${Math.round((Date.now() - T0) / 1000)} s]`, ...a);

// ---- o que cada arquivo põe ou troca no jogo ----
const FOTO = `(()=>{let vis=new Map();window.__D=[];window.__foto=arq=>{const d=[],novo=new Map(),fila=[[window.B,'B',0]],ja=new Set();
 while(fila.length){const [o,p,n]=fila.pop();if(ja.has(o))continue;ja.add(o);const ant=vis.get(o),cop=o instanceof Map||o instanceof Set?{size:o.size}:Object.assign({},o);novo.set(o,cop);
  if(ant)for(const k in cop)if(k in ant&&ant[k]!==cop[k]&&typeof ant[k]==='function'&&typeof cop[k]==='function')d.push(p+'.'+k);
  if(n<7&&!(o instanceof Map||o instanceof Set))for(const k in cop){const v=cop[k];if(p==='B'&&/^(meta|G|cloud)$/.test(k))continue;if(v&&(typeof v==='object'||typeof v==='function')&&!(v instanceof Node)&&v!==window&&v!==document&&!ja.has(v))fila.push([v,p+'.'+(Array.isArray(o)&&v.id?'['+v.id+']':k),n+1])}}
 vis=novo;__D.push([arq,d])}})()`;
const semBloco = h => h.replace(RE, '');
const fotografa = async () => {
  let pronto = false; const p = await abre(DIR, { cod, html: semBloco(html), depois: (s, c) => { if (!c.B) return; if (!pronto) { pronto = true; c.eval_(FOTO); } c.__foto(s); } });
  const D = JSON.parse(p.ev('JSON.stringify(__D)')); p.fecha(); return D.map(([s, d]) => [nome(s), d]);
};
// funções que um arquivo tarde embrulha e um arquivo do berço embrulha depois, por cima
const emOrdem = o => Object.fromEntries(Object.entries(o).sort((a, b) => (a[0] < b[0] ? -1 : 1))); // a troca sai sempre na mesma ordem, seja qual for o caminho da foto
const trocas = (D, tarde) => { const t = {}; D.forEach(([f, d], i) => { if (tarde.has(f)) for (const p of d) if (!/^B\.(EVENTS|MENU|hooks)\./.test(p) && D.slice(i + 1).some(([g, e]) => !tarde.has(g) && e.includes(p))) (t[p.replace(/^B\./, '')] = t[p.replace(/^B\./, '')] || []).push(f); }); for (const k in t) t[k] = t[k].join(' '); return emOrdem(t); };
const bloco = (tarde, D) => '<script type="application/json" id="ondas">\n' + JSON.stringify({ ate: velho.ate, cedo: L.filter(s => !tarde.has(s)).join(' '), tarde: L.filter(s => tarde.has(s)).join(' '), troca: trocas(D, tarde) }, null, 1).replace(/\n {2,}/g, '\n  ') + '\n</script>';

// ---- o jogo montado, por extenso ----
const RETRATO = `(()=>{const o={},B=window.B,src=f=>typeof f==='function'?String(f):JSON.stringify(f);o.eventos=B.EVENTS.map(e=>e.id+' '+Object.keys(e).map(k=>{const d=Object.getOwnPropertyDescriptor(e,k);return k+(d.get?'(get)':typeof d.value==='function'?String(d.value):JSON.stringify(d.value)||'')}).join(',')+' '+(e.choices||[]).map(c=>Object.keys(c).map(k=>k+':'+src(c[k])).join('|')).join('||'));
 for(const k in B.hooks)o['gancho '+k]=B.hooks[k].map(h=>h.order+' '+src(h.fn));for(const k of Object.keys(B.MENU).sort())o['menu '+k]=B.MENU[k].map(d=>d.id+' '+d.order+' '+src(d.item));
 const L=[],vis=new Set();const anda=(x,p,d)=>{if(!x||d>5||vis.has(x)||x===window||x===document||x instanceof Node)return;vis.add(x);if(typeof x==='function')return;for(const k of Object.keys(x)){if(k==='_n')continue;if(d===0&&/^(G|EVENTS|hooks|meta|cloud)$/.test(k))continue;let v;try{v=x[k]}catch(e){continue}if(Array.isArray(v))L.push(p+'.'+k+' #'+v.length+' '+v.map(q=>q&&q.id||typeof q==='string'&&q||(typeof q==='function'?String(q).length:'')).join(',').slice(0,20000));else if(typeof v==='function')L.push(p+'.'+k+'() '+(/^function \\(\\) \\{ return f\\.apply/.test(String(v))?'':String(v)));else if(v===null||typeof v!=='object')L.push(p+'.'+k+' = '+v);if(v&&typeof v==='object')anda(v,p+'.'+k,d+1)}};anda(B,'B',0);o.tudo=L.sort();return JSON.stringify(o)})()`;
const retrato = p => Object.assign(JSON.parse(p.ev(RETRATO)), { estilos: p.estilos.map(x => x.textContent) });
const difere = (a, b) => { const r = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] || [], y = b[k] || []; if (k === 'tudo') { const s = new Set(x), t = new Set(y); for (const v of x) if (!t.has(v)) r.push('- ' + v.slice(0, 90)); for (const v of y) if (!s.has(v)) r.push('+ ' + v.slice(0, 90)); } else { const j = x.findIndex((v, i) => v !== y[i]); if (j >= 0 || x.length !== y.length) r.push(`${k} (${x.length} e ${y.length}) no item ${j}: ${String(x[j]).slice(0, 60)} × ${String(y[j]).slice(0, 60)}`); } } return r; };

// ---- a vida inteira, respondendo ao acaso com semente fixa ----
// monta: na primeira vez que se monta, o álbum (CL.monta, js/sys/vidas.js) olha as conquistas que já existem, e elas são gravadas por relógio. É uma corrida de verdade do jogo:
// às vezes a mesma vida termina com uma figurinha nova a mais ou a menos. Aqui o álbum é montado antes de a vida começar, para não acusar as ondas do que não é delas.
// ESSA CORRIDA FICA FORA DA PROVA: se ela mudar, esta ferramenta não vê
const VIDA = (sd, liga, ate) => `(async()=>{const monta=()=>{try{window.B.sys.vidas.monta()}catch(e){}};const ORD=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(q=>[q,x[q]])):x),L=[],B=window.B,ate=${ate};let liga=${liga};
 const poe=()=>{Object.assign(B.ui,{render(){},refresh(){},close(){},back(){},push(){},open(){},toast(){},pump(){},show(){},confetti(){},resetLog(){},deathSoon(){},modal:async d=>{const c=d.choices||[{t:'OK'}];if(d.input)return d.value||'Teste';const i=B.rand(0,Math.max(0,c.length-1));if(c[i]&&c[i].fx){let r=c[i].fx();if(r&&r.then)r=await r;if(r){const o=typeof r==='string'?{t:r}:r;if(o.t&&!o.nolog)B.log(o.t,o.c||'')}}return i},confirm:async()=>true,ask:async(t,x,v)=>v||'Teste',info:async()=>0,choose:async(t,o)=>B.rand(0,Math.max(0,((o&&o.length)||1)-1))});B.mini=new Proxy({},{get:()=>async()=>B.rand(0,3)});if(B.m3)B.m3.play=async()=>B.rand(0,3)};if(liga<0)poe();else Object.assign(B.ui,{render(){},pump(){},toast(){}});
 const fila=async()=>{let g=0;while(B.G._queue.length&&g++<40){const d=B.G._queue.shift();if(d&&d.valid){let ok=false;try{ok=d.valid()}catch(e){}if(!ok)continue}const c=(d.choices||[{t:'OK'}]).filter(x=>{try{return!x.cond||x.cond()}catch(e){return false}});const x=c[B.rand(0,Math.max(0,c.length-1))];if(x&&x.fx){try{let r=x.fx();if(r&&r.then)r=await r;if(r){const o=typeof r==='string'?{t:r}:r;if(o.t&&!o.nolog)B.log(o.t,o.c||'');if(o.next)B.G._queue.unshift(o.next)}}catch(e){console.error('escolha '+(d.ev||d.title)+' '+e.message)}}}};
 const tudo=()=>{const g=Object.assign({},B.G);g._queue=(g._queue||[]).map(x=>(x.ev||x.title)+'|'+x.text);delete g.savedAt;return ORD(g)+'#'+__c},visto=()=>ORD([B.G.log.map(b=>[b.age,b.items]),B.G.me,B.G.money,B.G.npcs.map(p=>[p.first,p.age,p.bond,p.alive])])+'#'+__c;
 localStorage.clear();for(const k of Object.keys(B.meta))delete B.meta[k];Object.assign(B.meta,{ach:{},cemetery:[],settings:{},lives:0,dynasty:null});monta();semente(${sd});let n=0;
 B.newLife({country:'BR',g:${sd}%2?'f':'m'});L.push('nasce '+visto());
 while(!B.G.dead&&B.G.me.age<ate&&n++<125){if(B.G.me.age===Math.max(0,liga)&&liga>=0){const s=__getS(),c=__c;window.__solta=1;for(let i=0;i<3000&&document.documentElement.classList.contains('abrindo');i++)await new Promise(z=>setTimeout(z,20));if(document.documentElement.classList.contains('abrindo'))throw new Error('o resto não entrou');poe();monta();__setS(s);__c=c}
  const b=B.G.me.age<${sd % 5};if(B.G.me.age<liga){const s=__getS(),c=__c;if(!B.umAno(()=>0)){__setS(s);__c=c;liga=B.G.me.age;continue}}else B.ageUp();L.push(B.G.me.age+' '+(b?visto():tudo()));await fila();L.push(B.G.me.age+' depois '+(b?visto():tudo()))}
 if(B.G.dead)for(const d of B.DEATH)try{L.push('morte '+d.id+(d.html?d.html(B.G):''))}catch(e){L.push('morte '+d.id+' '+e.message)}
 return JSON.stringify(L)})()`;
const abreTudo = h => abre(DIR, { cod, html: semBloco(h) });
const abreBerco = (h, tarde) => { let solta; const preso = new Promise(r => { solta = r; }), T = new Set([...tarde].map(s => 'js/' + s + '.js')); const ult = 'js/' + L.filter(s => !tarde.has(s)).pop() + '.js';
  return abre(DIR, { cod, html: h, segura: s => (T.has(s) ? preso : 0), ate: c => c.__b, antes: (s, c) => { if (s === ult) c.B.quando(() => { c.__b = 1; }, true); } }).then(p => { const v = setInterval(() => { if (p.ctx.__solta) { clearInterval(v); solta(); } }, 5); return p; }); };

const prova = async (blc, tarde, nb, nv) => { // devolve a lista do que saiu diferente
  const h = html.replace(RE, () => blc), ruim = [];
  const vive = async (sd, ate) => {
    const k = sd % 5, a = await abreTudo(h), b = await abreBerco(h, tarde), x = JSON.parse(await a.ev(VIDA(sd, -1, ate))), y = JSON.parse(await b.ev(VIDA(sd, k, ate))); a.fecha(); b.fecha();
    const j = x.findIndex((v, i) => v !== y[i]); if (j >= 0 || x.length !== y.length) { let w = 0; const u = String(x[j]), z = String(y[j]); while (w < u.length && u[w] === z[w]) w++; ruim.push(`vida ${sd} (o resto chegou aos ${k}) no passo ${j}: …${u.slice(Math.max(0, w - 50), w + 70)} × …${z.slice(Math.max(0, w - 50), w + 70)}`); }
    const e = b.erros.filter(v => !a.erros.includes(v)).concat(a.erros.filter(v => /^hook |is not defined/.test(v))); if (e.length) ruim.push(`vida ${sd}: erro no jogo ${e[0].slice(0, 300)}`); return x.length;
  };
  { // o jogo montado: tudo na fila × em ondas, com um bebê vivo no meio
    const a = await abreTudo(h), b = await abreBerco(h, tarde); await b.ev('(async()=>{B.newLife({country:"BR"});B.G._queue=[];window.__solta=1;while(document.documentElement.classList.contains("abrindo"))await new Promise(z=>setTimeout(z,10));B.G=null})()'); a.ev('B.newLife({country:"BR"});B.G=null');
    for (const p of [a, b]) p.ev('B.newLife({country:"BR"});B.G=null'); // há embrulho que se refaz a cada nascimento: com mais um, os dois assentam
    ruim.push(...difere(retrato(a), retrato(b))); ruim.push(...b.erros.map(e => 'erro ao montar: ' + e.slice(0, 300))); a.fecha(); b.fecha(); if (ruim.length) return ruim;
  }
  if (nb) { // bebês: o berço sozinho, sem o resto, precisa dar os mesmos sorteios, o mesmo diário e as mesmas pessoas
    const a = await abreTudo(h), b = await abreBerco(h, tarde), V = `(async()=>{const o=[];const L=(sd)=>0;for(let sd=1;sd<=${nb};sd++){const v=JSON.parse(await window.__v(sd));o.push(v)}return JSON.stringify(o)})()`;
    for (const p of [a, b]) p.ctx.__v = sd => p.ev(VIDA(sd * 5 - 1, -1, velho.ate)); // semente % 5 = 4: compara o que a pessoa vê, dos 0 aos 4
    const x = JSON.parse(await a.ev(V)), y = JSON.parse(await b.ev(V)); a.fecha(); b.fecha(); x.forEach((l, i) => { const j = l.findIndex((v, w) => v !== y[i][w]); if (j >= 0 && !/^morte/.test(l[j]) && ruim.length < 9) { const u = String(l[j]), z = String(y[i][j]); let w = 0; while (w < u.length && u[w] === z[w]) w++; ruim.push(`bebê ${i + 1} no passo ${j}: …${u.slice(Math.max(0, w - 60), w + 90)} × …${z.slice(Math.max(0, w - 60), w + 90)}`); } });
    if (ruim.length) return ruim;
  }
  let anos = 0; for (let i = 0; i < nv; i++) { anos += await vive(1000 + i, 130); if (ruim.length) return ruim; if (nv > 2) diz(`vida ${i + 1} de ${nv} igual`); }
  return ruim;
};

const kb = l => Math.round(l.reduce((t, s) => t + require('zlib').gzipSync(fs.readFileSync(path.join(DIR, 'js', s + '.js'))).length, 0) / 1024);
(async () => {
  const nb = arg('bebes', 60), nv = arg('vidas', 6), D = await fotografa(); let tarde = new Set(velho.tarde.split(' ').filter(s => L.includes(s))); const conhece = new Set((velho.cedo + ' ' + velho.tarde).split(' ')), novos = L.filter(s => !conhece.has(s));
  if (arg('confere')) {
    if (novos.length) { console.log('NÃO BATE: o bloco não conhece', novos.join(' ')); process.exit(1); }
    const agora = bloco(tarde, D), le = t => { const o = JSON.parse(t.replace(/^[^\n]*>\s*\n?|<\/script>$/g, '')); o.troca = emOrdem(o.troca || {}); return JSON.stringify(emOrdem(o)); }, // a ordem dos nomes não conta: vale o que está escrito
      r = le(agora) !== le(html.match(RE)[0]) ? ['o bloco gravado não é o que a ferramenta escreveria hoje (rode sem --confere)'] : await prova(agora, tarde, nb, nv);
    diz(r.length ? 'FALHOU\n' + r.slice(0, 20).join('\n') : 'certo'); if (!r.length) diz(versao().diz); process.exit(r.length ? 1 : 0);
  }
  diz(L.length, 'arquivos no template;', novos.length, 'novos', novos.join(' '));
  // primeiro, todos os novos depois do bebê, que é o lugar de quase todo pacote (e onde ele encontra pronto o que veio antes dele na lista)
  const todos = new Set([...tarde, ...novos]); let r = novos.length ? await prova(bloco(todos, D), todos, nb, 2) : [];
  if (!r.length) { if (novos.length) diz('os novos podem todos chegar depois'); tarde = todos; }
  else { // senão, qual pacote (nome antes do _) o bebê precisa ter no berço? E, se nenhum sozinho resolver, um por um, partindo do berço
    diz('todos depois não dá: ' + r[0].slice(0, 200)); const pacote = s => s.replace(/^.*\//, '').replace(/(_.*|\d+)$/, ''); let achou = '';
    for (const g of new Set(novos.map(pacote))) { const t = new Set([...todos].filter(s => !novos.includes(s) || pacote(s) !== g)); r = await prova(bloco(t, D), t, nb, 1); diz('só', g, 'no berço:', r.length ? r[0].slice(0, 160) : 'certo'); if (!r.length) { achou = g; tarde = t; break; } }
    if (!achou) {
    r = await prova(bloco(tarde, D), tarde, nb, 0);
    if (r.length) { diz('com os novos no berço já não fica igual; provável remendo em arquivo que chega depois (veja B.tarde em js/core.js). Nada gravado.\n' + r.slice(0, 20).join('\n')); process.exit(1); }
    for (const s of novos) { const t = new Set([...tarde, s]); r = await prova(bloco(t, D), t, nb, 1); if (!r.length) tarde = t; diz(s, r.length ? 'fica no berço: ' + r[0].slice(0, 200) : 'pode chegar depois'); }
    }
  }
  const b = bloco(tarde, D); r = await prova(b, tarde, nb, nv);
  if (r.length) { diz('FALHOU, nada gravado\n' + r.slice(0, 20).join('\n')); process.exit(1); }
  fs.writeFileSync(IX, html.replace(RE, () => b.replace(/\n/g, html.includes('\r\n') ? '\r\n' : '\n')));
  diz(`gravado: berço ${L.length - tarde.size} arquivos (${kb(L.filter(s => !tarde.has(s)))} KB com gzip), depois ${tarde.size} (${kb([...tarde])} KB)`); diz(versao().diz); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
