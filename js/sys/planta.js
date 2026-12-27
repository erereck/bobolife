/* BoboLife — a planta (3 de 3): um vaso só, do copinho da escola ao corte do tronco. Prefixo fj_.
   Um gesto por ano, se quiser. A planta guarda cada ano, e aos 60 dá para ler.
   G.fj = { e espécie, sd semente, y ano em que chegou, r história (2 letras por ano, a tabela está em planta_arte.js; a letra i é o ano y + i), k { i: 'quem|Nome' }, ct [galhos cortados], v [vaso, tamanho],
     h saúde, lu 'c' com você · 'p' ficou com os pais, u último ano em que você mexeu, n apelido, og de onde veio, pf ano da primeira flor, kk endereço, mv ano da mudança, mu [{ i, n, g, rl, y, e, sd }] mudas dadas,
     ho [{ n, g, by, y1, m { ano: momento } }] donos de antes, md { y } morta, en 1 enterrada, al 1 já leu os anéis, cv 1 já teve o convite da vida, lg ano da última linha }
   Quem só aperta +1 ano: o copinho entra no lugar de um popup morno, entre 6 e 8 anos; depois, no máximo mais um (a muda que voltou ou o galho que caiu), também no lugar de outro. */
'use strict';
(function(){
const B=window.B,A=B.sys.plantaArte,X=B.sys.plantaTxt,J=B.sys.planta={};
const UI=()=>B.ui,esc=s=>B.esc(s),DOM=typeof document!=='undefined'&&!!document.head&&typeof document.createElement==='function';
const seguro=(f,r)=>{try{const v=f();return v===undefined?r:v;}catch(e){return r;}};
const cap=s=>(s?s[0].toUpperCase()+s.slice(1):s),fresh=(k,l)=>B.freshPick('fj_'+k,l),ESP=X.ESP,hash=A.hash;
const N=s=>A.anos(s),E=s=>ESP[s.e],tem=G=>!!(G&&G.fj&&G.fj.e),viva=J.viva=G=>tem(G)&&!G.fj.md;
const nome=s=>s.n||E(s).n,Onome=s=>(s.n?'':E(s).a+' ')+nome(s),dn=s=>(s.n?'de ':'d'+E(s).a+' ')+nome(s),um=s=>(E(s).a==='a'?'uma ':'um ')+E(s).n;
const solto=()=>!(B.sys.modos&&B.sys.modos.vivendo)&&!(B.sys.ese&&B.sys.ese.mudo),semDedo=()=>!DOM||!solto()||!!(B.meta.settings.fast||B.meta.settings.minis===false);
const longe=G=>!!G.prison||B.away();
// fora do Brasil: o feijão continua feijão (exterior.js trocaria por ensopado) e o copo é de geleia
const loc=t=>{if(!t||!B.G||!B.G.country||B.G.country==='BR')return t;const o=typeof t==='string',x=(o?t:t.t).replace(/copo de requeijão/g,'vidro de geleia');seguro(()=>B.sys.exterior.livre(x));return o?x:Object.assign({},t,{t:x});};
// -- gente
const SEU=['mae','pai','avo','tio','irmao','primo','filho','neto','conjuge','cunhado','sobrinho','sogro'],UNICO=['mae','pai','conjuge'];
const quem=p=>(SEU.includes(p.rel)?`${B.gp(p,'seu','sua')} ${B.relName(p).toLowerCase()}${UNICO.includes(p.rel)?'':' '+p.first}`:p.first),rot=p=>(p?quem(p)+'|'+p.first:'');
const de=t=>(/^(seu|sua|o|a) /.test(t)?'d'+(/^(sua|a) /.test(t)?'a ':'o ')+t.replace(/^[oa] /,''):'de '+t);
const perto=(rels,f)=>B.npcs(rels).filter(p=>!p.away&&(!f||f(p))),aqui=p=>seguro(()=>B.perto(p)&&B.sys.home.perto(B.G,p),true);
const casa=G=>seguro(()=>B.sys.comodo._t.morando(G),[]).filter(p=>p.age>=8),vizinha=G=>seguro(()=>(G.hm.nb?B.sys.home.nbName():''),'')||'';
const ajuda=G=>{if(longe(G)){const l=perto(['conjuge','mae','pai','irmao','filho'],p=>p.age>=14);return l.length?rot(l[0]):vizinha(G);}const l=G.me.age<18?paisDe(G).concat(casa(G)):casa(G);return l.length?rot(l[hash(G.year+l[0].id)%l.length]):'';};
const paisDe=G=>perto(['mae','pai'],p=>!B.outraCasa(p));
// O ANO
const nasce=J.nasce=(G,e,og)=>{const s=G.fj={e,sd:B.rand(1,99999),y:G.year,r:'..',k:{},ct:[],v:[ESP[e].v,0],h:62,lu:'c',og:og||'loja',mu:(G.fj&&G.fj.mu)||[],u:G.year};if(G.fj&&G.fj.cv)s.cv=1;if(B.fresco)s.l2=B.fresco('fj_l2',[1,2,3]);return s;};
const poe=(s,g,v)=>{const i=s.r.length-2;s.r=s.r.slice(0,i)+(g||s.r[i])+(v||s.r[i+1]);};
const muda=(s,d)=>{s.h=B.clamp(Math.round(s.h+d));};
const morre=(G,s)=>{
  s.md={y:G.year};const n=N(s),en=s.u!=null&&G.year-s.u<=4,t=loc(J.obito(G,s));
  if(n>=15)B.memory(loc(`Enterrou no balde ${s.n?s.n+', ':''}${um(s)} de ${B.anos(n)}`),'🪣');
  if(n>=8||en)B.log(loc('🪣 '+t),en?'bad':'');else B.cor({k:'fj_fim',p:1,fn:()=>loc('🪣 '+t)});
};
J.obito=(G,s)=>{const n=N(s),t=X.MORTE[s.e]({sd:s.sd,a:B.anos(n),antes:s.pf?0:E(s).fr-n});return s.n?t.replace(new RegExp('^(.*?)([OoAa]) '+E(s).n),(m,a)=>a+s.n):t;};
const fecha=(G,s)=>{ // o ano que passou sem você: alguém regou?
  const i=N(s)-1,g=s.r[i*2];let uv=0;for(let j=0;j<=i;j++)if(s.r[j*2]==='v')uv=j;
  if(g==='.'){const q=s.lu==='p'?rot(paisDe(G)[0]):ajuda(G);if(q&&B.chance(s.lu==='p'?0.85:G.me.age<13?0.75:longe(G)?0.6:0.5)){poe(s,'o');if(!s.k[i])s.k[i]=q;muda(s,5);}else if(!q&&B.rico(G)&&!longe(G)&&B.chance(0.6)){poe(s,'o');s.k[i]=s.k[i]||'o jardineiro|o jardineiro';muda(s,5);}else muda(s,-E(s).re*(s.e==='feijao'&&i<4?1.5:1));}
  if(i-uv>9)muda(s,-3);
};
const chegou=(G,s)=>{ // mudou de casa?
  const k=seguro(()=>B.sys.home.sync(G).key,null);if(k==null||longe(G))return'';const a=s.kk;s.kk=k;if(a==null||a===k||s.lu==='p')return'';
  if(a==='p'&&paisDe(G).length&&!(s.u!=null&&G.year-s.u<=4)){s.lu='p';return'';}s.mv=G.year;return'm';
};
const fato=(G,s,n)=>{
  if(s.lu==='p'){if(!paisDe(G).length){const m=B.allNpcs(['mae','pai']).filter(p=>!p.alive).sort((a,b)=>(b.deathYear||0)-(a.deathYear||0))[0];s.lu='c';s.kk=null;B.log(loc(X.VOLTOU({n:cap(Onome(s)),d:m?de(quem(m)):'de lá'})),'good');return['m'];}return['.'];}
  if(G.prison)return['c',ajuda(G)];if(B.away())return['e'];const mv=chegou(G,s);if(mv)return[mv];
  if(G.npcs.some(p=>!p.alive&&!p.away&&p.deathYear===G.year&&['mae','pai','conjuge','filho','irmao'].includes(p.rel))&&B.chance(0.85))return['l'];
  if(!s.pf&&n+1>=E(s).fr&&s.h>=45&&B.chance(0.6)){s.pf=G.year;return['i'];}if(s.pf&&s.h>=55&&B.chance(0.13))return['f'];
  if(G.moments.some(m=>m.year>=G.year-1&&/^(Viaj|Viagem|Mochil|Intercâmbio|Cruzeiro)/.test(m.t))&&B.chance(0.6)){const v=vizinha(G);return v&&B.chance(0.45)?['a',v]:['q'];}
  const gt=perto('pet',p=>p.species==='Gato')[0];if(gt&&B.chance(0.14))return['g',gt.first];const f=B.kids().filter(p=>p.age>=2&&p.age<=9&&!p.away)[0];if(f&&B.chance(0.13))return['d',rot(f)];
  const r=Math.random();if(r<0.05){const c=perto(['cunhado','tio','sogro','primo'],p=>p.age>=18&&aqui(p))[0];return['k',rot(c)];}if(r<0.1)return['b'];if(r<0.13)return['t'];if(r<0.17){const v=vizinha(G);if(v)return['a',v];}return['.'];
};
const FM={q:-9,g:-3,d:-8,b:-8,l:-5,a:-7,e:-4,t:-4,i:6,f:3};
B.on('afterYear',G=>{
  const s=G.fj;if(!s||!s.e||s.md||G.dead)return;s.k=s.k||{};if(s.y+N(s)-1>=G.year)return;
  fecha(G,s);const n=N(s),[v,q]=fato(G,s,n);s.r+='.'+v;if(q)s.k[n]=String(q).slice(0,48);muda(s,FM[v]||0);delete s.nv;
  if(s.h<=0||(s.h<16&&B.chance(0.35))||(s.e==='manjericao'&&n>4&&B.chance(0.13))||(s.e==='pimenteira'&&n>10&&B.chance(0.05))||(n>30&&B.chance(0.004)))return morre(G,s);
  const en=s.u!=null&&G.year-s.u<=3,lg=s.lg==null?99:G.year-s.lg;if(v!=='.'&&v!=='l'&&!G.prison&&(en?lg>=2:lg>=9))B.cor({k:'fj_ano',p:en?3:1,fn:()=>{s.lg=G.year;return loc(`${E(s).ic} ${s.n||cap(E(s).n)}: ${linha(G,s,n)}`);}});
},62);
// O QUE A PLANTA CONTA DE CADA ANO
const donoEm=(s,i)=>(s.ho||[]).find(h=>s.y+i<=h.y1),CHAVE={f:'uma criança',g:'o gato',v:'a vizinha',c:'uma visita',m:'alguém',p:'alguém',d:'outra pessoa'};
const momento=(G,s,i)=>{ // o que você (ou quem era dono) viveu naquele ano, com as palavras do diário
  const y=s.y+i,h=donoEm(s,i);if(h)return(h.m||{})[y]||'';
  const L=(G.moments||[]).filter(m=>m.year===y&&!/no balde|^Sonho|^Leu os|botão de/.test(m.t));if(L.length)return(L.find(m=>X.PAR.some(p=>p[0].test(m.t)))||L[hash(s.sd+y)%L.length]).t;
  const b=(G.log||[]).find(b=>b.year===y),l=b?b.items.map(t=>String(t.t).replace(/^[^\p{L}\d“"]+/u,'')).filter(t=>t.length>24&&t.length<100&&/^(Você|Seu|Sua) (?!seguiu|guardou|pôs|disse|leu|limpou com|passou uma lixa|recusou|\p{L}+\. )/u.test(t)&&!/[\n<:]| fez \d+ anos/.test(t)):[];return l.length?l[hash(s.sd+y)%l.length]:'';
};
const linha=J.linha=(G,s,i)=>{
  const g=s.r[i*2],v=s.r[i*2+1],y=s.y+i,h=donoEm(s,i),q=String((s.k||{})[i]||'').split('|')[0],c={a:i+1,o:h?(h.g==='f'?'a':'o'):B.o()};for(const k in CHAVE){c[k]=q||CHAVE[k];c[k.toUpperCase()]=cap(c[k]);}
  const vez=(cod,L,um)=>{let k=0;for(let j=0;j<i;j++)if(s.r[j*2+(um?1:0)]===cod)k++;if(um&&k>=L.length)return'';if(s.l2&&!um&&X.ANO2[cod])L=L.concat(X.ANO2[cod]);const t=L[(k+(s.l2?s.l2*Math.ceil(L.length/3):hash(s.sd+cod)))%L.length];return typeof t==='function'?t(c):t;};let t=''; // o que se repete muito dá a vez ao gesto do ano
  const mo=momento(G,s,i),par=mo&&X.PAR.find(p=>p[0].test(mo));
  if(!i&&v==='.')t=!/esc|avo|casa/.test(s.og)?E(s).ch:'Chegou num copinho, com o caroço ainda na testa.';else if(v==='i')t=X.PRIMEIRA[s.e](c);else if(v==='f')t=vez('f',X.FLOR[s.e],1);else if((v==='.'||v==='l')&&par){let L=par['rsv'.includes(g)?1:2];if(s.l2&&L===X.PAR[0][2])L=L.concat(X.LUTO2);t=L[hash(s.sd+y+'p')%L.length];}else if(v==='l'&&'rs'.includes(g))t=X.LUTOBOM[hash(s.sd+y)%2];else if(v!=='.')t=vez(v,X.ANO[v],!'uhm'.includes(v));
  if(!t){const gs=s.r.slice(0,i*2+2).replace(/(.)./g,'$1'),z=/\.*$/.exec(gs)[0].length;t=z===5||z===10||z===20||((z===2||z===3)&&gs.indexOf('.'.repeat(z))===i+1-z)?X.SEQ(z):vez(g,X.ANO[g]||X.ANO.r);}
  if(h)t=t.replace(/(^|[^\p{L}])[Vv]ocê(?![\p{L}])/gu,(m,a)=>a+h.n);return loc(t);
};
const suaVida=(G,s,i)=>{let z=0;const m=momento(G,s,i),h=donoEm(s,i),a=s.y+i-G.birthYear;if(m)return/[.!?”]$/.test(m)?m:m+'.';if(h)return (i+s.sd)%7?'':`${h.n} não contou nada desse ano.`;return a>=6&&a<=11?X.CRIANCA[a%3]:(()=>{for(let j=0;j<i;j++)if(!momento(G,s,j))z++;const L=s.l2?X.NADA.concat(X.NADA2):X.NADA;return z<(s.l2?3:X.NADA.length)?L[(z+(s.l2||0)*3)%L.length]:'';})();};
const peso=(G,s,i)=>{const v=s.r[i*2+1],m=momento(G,s,i);return({i:4,l:3,h:4,c:4,d:2.4,g:2.4,q:2,k:2.6,u:2.4,m:1.4,a:2,e:4}[v]||(s.r[i*2]==='.'?0.8:0))+(m?(X.PAR.some(p=>p[0].test(m))?3:1):0)+(i?0:2)+(hash(s.sd+'w'+i)%10)/20;};
// TELA
const T=J.T={modo:null,msg:'',vs:null,sel:0};
const vista=G=>(G.prison?'muro':seguro(()=>B.sys.comodo.lugar(G).vista,'jard'));
const cena=(G,s,o={})=>{const vt=s.lu==='p'?'quin':vista(G),gt=N(s)&&s.r.slice(-1)==='g'&&s.lu!=='p'?['#e08a3c','#5b5560','#d9cdbb'][hash(s.k[N(s)-1]||'')%3]:'';return A.cena(s,Object.assign({id:'v',vista:vt,muro:vt==='muro',casa:s.lu==='p'?'p':s.kk,gato:gt},o));};
const alt=s=>`${cap(nome(s))}, ${B.anos(N(s))}${s.r.slice(-2,-1)==='.'?', com sede':''}`;
const feito=(G,s)=>s.r.slice(-2,-1)!=='.'&&s.y+N(s)-1===G.year;
const estado=(G,s)=>{
  const n=N(s),i=n-1,v=s.r[i*2+1],ok=feito(G,s),at=i>0&&s.r[(i-1)*2]==='.';
  if(s.lu==='p')return`Ficou ${paisDe(G).length?'com '+quem(paisDe(G)[0]):'na casa da família'}. Está maior do que você lembrava.`;
  if(s.h<34)return`${fresh('sede',X.SEDE)} Mais um ano assim e é balde.`;if(v!=='.'&&(i||E(s).ch!==T.msg))return linha(G,s,i);if(at&&!ok)return X.SEDE[(G.year+s.sd)%X.SEDE.length];if(!i)return E(s).ch;return E(s).tp[(G.year+s.sd)%E(s).tp.length];
};
const guarda=(G,t,som)=>{T.msg=t;T.modo=null;T.vs=null;T.novo=1;G.fj.u=G.year;B.stat('hap',1);if(B.skill)seguro(()=>B.skill('jardinagem',1));if(B.sfx)B.sfx(som||'good');B.save();UI().render();UI().refresh();return t;};
const REG={
  agua:(G,s,l)=>{const d=l-E(s).ag,q=d<-0.2?'pouco':d>0.21?'muito':'bom';poe(s,q==='muito'?'x':'r');muda(s,{bom:11,pouco:3,muito:E(s).ag<0.35?-16:-8}[q]);return guarda(G,fresh('rg'+q,X.REGA[q]),q==='muito'?'bad':'good');},
  sol:(G,s,ang)=>{const c=Math.cos(ang*Math.PI/180);if(c>-0.45){T.msg=fresh('sn',X.SOL.nada);UI().refresh();return T.msg;}poe(s,'s');muda(s,7);return guarda(G,fresh('sb',X.SOL.bom));},
  poda:(G,s,i)=>{if(i==null){poe(s,'p');muda(s,5);return guarda(G,fresh('ps',N(s)<3?X.PODA.cedo:X.PODA.seca));}const t=s.r[i*2]==='.';s.ct.push(i);poe(s,'p');muda(s,t?6:2);return guarda(G,fresh(t?'pt':'pb',X.PODA[t?'torto':'bom']));},
  vaso:(G,s,id,ruim)=>{const pr=PRECO[id]&&G.me.age>=18?B.price(PRECO[id]):0;if(pr&&!B.pay(pr)){T.msg=`Faltou dinheiro: ${B.fmt(pr)}. O balde é de graça.`;T.vs=null;UI().refresh();return T.msg;}s.v=[id,Math.min(2,(s.v[1]|0)+1)];poe(s,'v');muda(s,ruim?-6:12);return guarda(G,fresh(ruim?'vr':'vb',X.VASO[ruim?'ruim':'bom']));}
};
const PRECO={barro:22,louca:95};
// sem o dedo: o robô, quem desligou os minijogos, quem usa teclado
const sozinho=(G,s,k)=>(k==='agua'?REG.agua(G,s,B.clamp(E(s).ag+B.randf(-0.26,0.26),0.05,1.05)):k==='sol'?REG.sol(G,s,180):k==='poda'?REG.poda(G,s,(q=>(q?q.i:null))(A.galhos(s).find(q=>q.es&&!q.ct))):REG.vaso(G,s,T.vs||B.pick(['lata','balde','penico']),B.chance(0.2)));
const abre=k=>()=>{const G=B.G,s=G.fj;if(!viva(G)||feito(G,s)||longe(G))return;T.msg='';T.vs=null;if(semDedo()&&k!=='vaso')return sozinho(G,s,k);T.modo=k;UI().refresh();if(DOM){const b=document.getElementById('sheetBody');if(b)b.scrollTop=0;}};
const volta=()=>{T.modo=null;T.vs=null;T.msg='';UI().refresh();};
const DICA={agua:s=>`Segure para regar e solte quando achar que deu. ${{a:'Ela',o:'Ele'}[E(s).a]} ${E(s).ag<0.35?'bebe pouco.':E(s).ag>0.7?'bebe muito.':'dá um sinal.'}`,sol:()=>'Arraste para os lados e vire o lado torto para longe da janela.',poda:s=>(alvos(s).length?'Escolha um galho. O corte fica para sempre.':'Ainda não tem galho que valha a tesoura.'),vaso:()=>(T.vs?'Puxe a planta para cima, devagar.':'Escolha o vaso novo.')};
const BOT={agua:'Regar sem segurar',sol:'Girar meia volta',poda:'Só as folhas secas',vaso:'Trocar com cuidado'};
const alvos=s=>{const L=A.planta(s,{id:'x'}).hit.filter(q=>!s.ct.includes(q.i)),t=L.filter(q=>q.es).slice(0,3);return t.concat(L.filter(q=>!q.es).slice(0,5-t.length));};
const REGADOR='<g class="fj-rg" transform="translate(286 74)"><path d="M-30 -16H18L12 26H-24Z" fill="#4d7cfe"/><path d="M2 -16H18L12 26H0Z" fill="#355fd0" opacity=".6"/><path d="M-27 6L-58 -18" stroke="#4d7cfe" stroke-width="8" stroke-linecap="round"/><path d="M-66 -11L-52 -27" stroke="#8fabff" stroke-width="7" stroke-linecap="round"/><path d="M16 -8Q44 -12 34 12Q28 22 13 20" fill="none" stroke="#355fd0" stroke-width="6"/></g>';
const quadroSvg=(G,s)=>{
  const c=cena(G,s,T.modo==='agua'?{agua:0.03}:{});let ex='',bt='';
  if(T.modo==='agua')ex=`<g class="fj-ag"><rect x="${c.vx-c.vw*0.33}" y="${c.vy}" width="${c.vw*0.66}" height="0" rx="3" fill="#2f7fc4" opacity=".62"/><text x="${c.vx}" y="${c.vy+27}" text-anchor="middle" font-size="19" font-weight="700" fill="#fff"></text></g><g class="fj-pi" stroke="#7fc4f5" stroke-width="3.400" stroke-linecap="round" opacity="0"><path d="M221 62L${c.vx+14} ${c.vy-c.vh-4}M214 68L${c.vx+3} ${c.vy-c.vh-2}M228 60L${c.vx+24} ${c.vy-c.vh-3}" stroke-dasharray="9 13"/></g>${REGADOR}`;
  const pt=(x,y,d,r,k)=>`<button type="button" class="${k}" ${d} aria-label="${esc(r)}" style="left:${(x/3.6).toFixed(1)}%;top:${(y/3.72).toFixed(1)}%"></button>`;
  if(T.modo==='poda'){const L=alvos(s).map(q=>q.i),us=[];c.hit.filter(q=>L.includes(q.i)).forEach(q=>{let x=B.clamp((q.x+q.bx)/2,26,334),y=B.clamp((q.y+q.by)/2,26,300);for(let z=0;z<8&&us.some(u=>Math.hypot(u[0]-x,u[1]-y)<46);z++){y+=z%2?24:-20;x+=z<4?16:-30;}x=B.clamp(x,26,334);y=B.clamp(y,26,306);us.push([x,y]);bt+=pt(x,y,`data-ct="${q.i}"`,`Cortar o galho de ${s.y+q.i}${q.es?', torto':''}`,'fj-ts');});}
  else if(!T.modo&&N(s)>3){const L=c.hit.filter(q=>q.es||q.q).slice(0,4),us=[];L.forEach(q=>{if(us.some(u=>Math.hypot(u[0]-q.x,u[1]-q.y)<44))return;us.push([q.x,q.y]);bt+=pt(B.clamp(q.x,24,336),B.clamp(q.y,24,300),`data-an="${q.i}"`,`O galho de ${s.y+q.i}`,'fj-pt');});}
  return`<div class="fj-c${T.modo?' on':''}${T.novo?' novo':''}" style="--p:${/fill="(#\w+)"/.exec(c.svg)[1]}"><svg viewBox="0 0 360 372" role="img" aria-label="${esc(alt(s))}">${c.svg}${ex}</svg>${bt?`<div class="fj-b">${bt}</div>`:''}</div>`;
};
const tela=(G,s)=>{const m=T.modo,h=quadroSvg(G,s);T.novo=0;const t=T.msg||(m?DICA[m](s):estado(G,s));return`<div class="fj">${h}<div class="fj-f" aria-live="polite"><p>${esc(t)}</p></div>${m==='agua'?'<button type="button" class="btn primary fj-seg">Segure para regar</button>':''}${m==='vaso'&&!T.vs?`<div class="fj-vs">${Object.keys(X.NVASO).filter(k=>k!=='copo'&&k!==s.v[0]).map(k=>`<button type="button" data-vs="${k}">${A.soVaso(k)}<b>${X.NVASO[k]}</b><small>${PRECO[k]&&G.me.age>=18?B.fmt(B.price(PRECO[k])):k==='louca'?'Emprestado da sala':'De graça'}</small></button>`).join('')}</div>`:''}</div>`;};
J.view=()=>{
  const G=B.G,s=G&&G.fj;if(!G)return null;if(!tem(G))return arranja(G);if(s.md)return fim(G,s);
  const n=N(s),ok=feito(G,s),fora=s.lu==='p'||longe(G),I=[],g=(k,icon,t,x)=>({icon,t,s:x,dis:ok,fn:abre(k)});
  if(T.modo){I.push({icon:'🤲',t:BOT[T.modo],s:T.modo==='agua'?'No olho, sem medir':T.modo==='poda'?'Sem cortar nada':'Do jeito calmo',fn:()=>sozinho(G,s,T.modo)},{icon:'↩️',t:'Deixar para depois',fn:volta});if(T.modo==='vaso'&&!T.vs)I.shift();return{title:cap(nome(s)),top:tela(G,s),items:I,mount:liga};}
  if(s.mv===G.year&&!s.nv&&!fora){const L=paisDe(G);I.push({h:'A mudança'},{note:esc(X.MUDANCA[G.year%2])},{icon:'🤱',t:'Levar no colo',fn:()=>{s.nv=1;T.msg=fresh('lv',X.LEVAR);B.save();UI().refresh();}});if(L.length&&B.sys.home.where(G)!=='pais')I.push({icon:'🏡',t:`Deixar com ${quem(L[0])}`,s:'Dá para buscar depois',fn:()=>{s.nv=1;s.lu='p';poe(s,0,'.');T.msg='';B.save();UI().refresh();}});if(pessoas(G).length)I.push({icon:'🎁',t:'Dar o vaso para alguém',s:'Com a terra, o pires e as manias',go:true,fn:()=>UI().push(viewDar(true))});}
  if(s.lu==='p'&&!longe(G)&&paisDe(G).some(aqui))I.push({icon:'🚌',t:'Buscar',s:'Vai no colo, na janela',hot:true,fn:()=>{s.lu='c';s.kk=null;poe(s,0,'m');guarda(G,fresh('lv',X.LEVAR));}});
  if(!fora&&ok&&n>1)I.push({note:X.JAFOI[(G.year+s.sd)%3]});else if(!fora)I.push({tiles:[g('agua','💧','Regar',s.r.slice(-2,-1)==='.'&&n>1&&s.r[(n-2)*2]==='.'?'Está com sede':'Sem encharcar'),g('sol','☀️','Virar para o sol','O lado torto vai para trás'),g('poda','✂️','Podar','O corte fica para sempre'),g('vaso','🪴','Trocar de vaso',n>8&&!/v/.test(s.r.slice(-18).replace(/(.)./g,'$1'))?'As raízes estão saindo':'Para crescer mais')]});
  if(podeLer(G,s))I.push({icon:'🔎',t:A.lenhosa(s.e)?'Ler os anéis':'Ler o caule',s:`${B.anos(n)}, um por um`,go:true,hot:!s.al,fn:()=>lerJa(G,s)});
  if(!fora&&n>=4&&s.h>=45)I.push({icon:'🌱',t:'Tirar uma muda',s:!pessoas(G).length?'Falta alguém para receber':podeMuda(G,s)?'E escolher com quem ela vai':'Ainda está se recuperando da última',dis:!podeMuda(G,s)||!pessoas(G).length,go:true,fn:()=>UI().push(viewDar(false))});
  if(s.mu.length)I.push({icon:'🧺',t:'As mudas que você deu',s:s.mu.map(m=>m.n).slice(-3).join(', '),go:true,fn:()=>UI().push(viewMudas)});
  if(!fora)I.push({icon:'🏷️',t:s.n?'Mudar o nome':'Dar um nome',s:s.n?loc(E(s).n):'Depois disso fica difícil jogar fora',fn:async()=>{const v=await UI().ask('Nome da planta','',s.n||'',{icon:E(s).ic,max:16,placeholder:'Cleide'});if(v==null)return;if(v)s.n=v;else delete s.n;B.save();UI().refresh();}});
  return{title:cap(nome(s))+(n>1?` · ${B.anos(n)}`:''),top:tela(G,s),items:I,mount:liga};
};
// -- começar
const ofertas=G=>{const L=Object.keys(ESP).filter(k=>!(ESP[k].so&&G.country&&G.country!=='BR')&&!(ESP[k].pr&&G.me.age<16)),fe=L.filter(k=>!ESP[k].pr),r=['feijao'];for(const[M,q]of[[fe.filter(k=>k!=='feijao'),1],[L.filter(k=>ESP[k].pr),2]]){const o=M.slice().sort((a,b)=>hash(a+G.birthYear+(G.year/2|0)+G.me.first)-hash(b+G.birthYear+(G.year/2|0)+G.me.first));r.push(...o.slice(0,q));}return r;};
const arranja=G=>({title:'Uma planta',top:`<div class="fj"><div class="fj-c" style="--p:#dfe9df"><svg viewBox="0 0 360 372" role="img" aria-label="Uma janela com sol e um pires vazio">${A.cena({e:'feijao',r:'',v:['copo',0],sd:7},{id:'z',vista:vista(G),muro:vista(G)==='muro',vazio:1}).svg}</svg></div><div class="fj-f"><p>Tem sol nesta janela e um pires sem nada em cima.</p></div></div>`,
  items:ofertas(G).map(k=>({icon:ESP[k].ic,t:ESP[k].t,s:ESP[k].s+(ESP[k].pr?` · ${B.fmt(B.price(ESP[k].pr))}`:''),fn:()=>{const p=ESP[k].pr?B.price(ESP[k].pr):0;if(p&&!B.pay(p)){UI().toast('Faltou dinheiro. O feijão é de graça.','🫘');return;}nasce(G,k);T.msg=ESP[k].ch;T.novo=1;if(B.sfx)B.sfx('good');B.save();UI().render();UI().refresh();}}))});
// -- o balde
const fim=(G,s)=>{
  const n=N(s),I=[];if(!s.en)I.push({icon:'🪣',t:'Fazer o enterro',s:'No balde, como manda o costume',hot:true,fn:()=>{s.en=1;const gt=perto('pet',p=>p.species==='Gato')[0],q=casa(G)[0],L=X.ENTERRO.map(f=>f({G:gt&&gt.first,g:gt&&gt.first,m:q&&quem(q),M:q&&cap(quem(q))})).filter(Boolean);T.msg=fresh('en',L);B.save();UI().refresh();}});
  if(podeLer(G,s))I.push({icon:'🔎',t:A.lenhosa(s.e)?'Ler os anéis':'Ler o caule',s:`${B.anos(n)}, um por um`,go:true,fn:()=>lerJa(G,s)});if(s.mu.length)I.push({icon:'🧺',t:'As mudas que você deu',s:s.mu.map(m=>m.n).slice(-3).join(', '),go:true,fn:()=>UI().push(viewMudas)});
  if(s.en&&!longe(G))I.push({icon:'🫘',t:'Começar outra',s:'O pires já está limpo',go:true,fn:()=>{T.msg='';UI().push(()=>(viva(B.G)?J.view():arranja(B.G)));}});
  return{title:`${cap(nome(s))}, ${s.y===s.md.y?s.y:s.y+' a '+s.md.y}`,top:`<div class="fj">${quadroSvg(G,s)}<div class="fj-f" aria-live="polite"><p>${esc(T.msg||J.obito(G,s))}</p></div></div>`,items:I,mount:liga};
};
// -- as mudas
const pessoas=G=>{const o=['filho','neto','ex','excon','melhoramigo','irmao','amigo','sobrinho','mae','pai','vizinho','primo','cunhado'],ca=casa(G).filter(p=>p.age>=18||p.rel!=='filho').map(p=>p.id),us=G.fj?G.fj.mu.map(m=>m.i):[];return perto(o,p=>p.age>=6&&aqui(p)&&!ca.includes(p.id)&&!us.includes(p.id)).sort((a,b)=>o.indexOf(a.rel)-o.indexOf(b.rel)||(b.bond||0)-(a.bond||0)).slice(0,9);};
const podeMuda=(G,s)=>s.mu.length<5&&(!s.mu.length||G.year-Math.max(...s.mu.map(m=>m.y))>=4);
const dar=J.dar=(G,s,p,tudo)=>{
  const c={p:quem(p),P:cap(quem(p))},ex=['ex','excon'].includes(p.rel);s.mu.push({i:p.id,n:p.first,g:p.g,rl:ex?'ex':p.rel,y:G.year,e:s.e,sd:hash(s.sd+p.id)%99999,r:tudo?s.r.slice(-60):''});poe(s,0,'u');s.k[N(s)-1]=rot(p);s.u=G.year;B.bond(p,ex?10:7);B.stat('hap',2);
  if(tudo){const mu=s.mu;G.fj={mu,cv:s.cv};return`${c.P} ficou com ${Onome(s)}, com a terra, o pires e as manias. Mandou foto naquela noite. Na foto, ${s.n||'a planta'} já está de costas.`;}
  muda(s,-6);return loc(fresh(ex?'dx':p.age<13?'dk':'dm',ex?X.DAREX:p.age<13?X.DARCRI:X.DAR)(c));
};
const viewDar=tudo=>()=>{const G=B.G,s=G.fj;if(!s||!s.e)return null;return{title:tudo?'Dar o vaso':'Tirar uma muda',top:`<div class="fj-n">${A.solta(tudo?s:{e:s.e,sd:s.sd+1,r:'r.',v:['copo',0],h:80},150,130,{id:'m'})}<p>${tudo?'Quem fica com ele?':'Um galho num copo. Com quem ele vai?'}</p></div>`,items:pessoas(G).map(p=>({av:p,t:p.first,s:B.relName(p),fn:()=>UI().act(()=>{const t=dar(G,s,p,tudo);T.msg='';UI().back();return{t,icon:'🌱',c:'good'};})}))};};
const hist=(G,m)=>{const n=Math.max(1,Math.min(90,G.year-m.y+1));let r=m.r||'';for(let i=0;i<n;i++)r+='rrsr.rrpvr'[hash(m.sd+'h'+i)%10]+(i===n-1&&n>4?'f':'.');return{e:m.e,sd:m.sd,r,v:[['barro','lata','louca','balde'][m.sd%4],n>12?2:n>4?1:0],h:88,ct:[],k:{}};};
const viewMuda=m=>()=>{const G=B.G,p=G.npcs.find(x=>x.id===m.i),n=G.year-m.y,z=hist(G,m),vivo=p&&p.alive,c=A.cena(z,{id:'u',vista:['jard','quin','cid'][m.sd%3],casa:m.i});return{title:`A muda de ${m.n}`,top:`<div class="fj"><div class="fj-c" style="--p:${/fill="(#\w+)"/.exec(c.svg)[1]}"><svg viewBox="0 0 360 372" role="img" aria-label="${esc(cap(ESP[m.e].n))} de ${B.anos(n)}, na casa de ${esc(m.n)}">${c.svg}</svg></div><div class="fj-f"><p>${esc(n<1?'Está no copo. Ainda não sabe de quem é.':`${vivo?'':`${m.n} já morreu. A família ficou com o vaso. `}${n>=15?`Hoje é ${ESP[m.e].gr}.`:`${B.anos(n)} na janela de ${m.n}, com mais sol do que a sua.`}`)}</p></div></div>`,items:[]};};
const viewMudas=()=>{const G=B.G,s=G.fj;if(!s)return null;return{title:'As mudas',items:s.mu.slice().reverse().map(m=>({icon:ESP[m.e].ic,t:m.n,s:`${cap(ESP[m.e].n)}, desde ${m.y}`,go:true,fn:()=>UI().push(viewMuda(m))}))};};
// LER OS ANÉIS
const podeLer=(G,s)=>N(s)>=8&&(G.me.age>=60||!!s.md);
const lerJa=(G,s)=>{T.sel=0;if(!s.al){s.al=1;B.memory(`Leu os ${N(s)} ${A.lenhosa(s.e)?'anéis':'anos do caule'} ${dn(s)}`,'🔎');B.save();}UI().push(viewLer);};
const cab=(G,s,i)=>{const h=donoEm(s,i),y=s.y+i,a=y-(h?h.by:G.birthYear);return[String(y),a<0?`antes de ${h?h.n:'você'}`:h?`${h.n} tinha ${B.anos(a)}`:`você tinha ${B.anos(a)}`];};
const ficha=(G,s,i)=>{const[y,a]=cab(G,s,i);return`<h4>${y}<span>${esc(a)}</span></h4><p>${esc(linha(G,s,i))}</p><p class="vc">${esc(suaVida(G,s,i))}</p>`;};
const marcantes=(G,s,q)=>{const n=N(s),L=[];for(let i=0;i<n;i++)L.push([peso(G,s,i),i]);return L.sort((a,b)=>b[0]-a[0]).slice(0,q).map(x=>x[1]).sort((a,b)=>a-b);};
const viewLer=J.viewLer=()=>{
  const G=B.G,s=G&&G.fj;if(!s||!s.e)return null;const n=N(s),c=A.corte(s),i=T.sel=B.clamp(T.sel,0,n-1);
  return{title:A.lenhosa(s.e)?`Os anéis ${dn(s)}`:`O caule ${dn(s)}`,top:`<div class="fj fj-l"><div class="fj-r"><svg viewBox="0 0 340 334" role="img" aria-label="${A.lenhosa(s.e)?'Corte do tronco':'Caule esticado'}, ${B.anos(n)}">${c.svg}<g class="fj-mk">${c.marca(i)}</g></svg></div><div class="fj-g"><button type="button" data-g="-1" aria-label="Ano anterior">‹</button><input type="range" min="0" max="${n-1}" value="${i}" aria-label="Ano" aria-valuetext="${s.y+i}"><button type="button" data-g="1" aria-label="Ano seguinte">›</button></div><div class="fj-f fj-an" aria-live="polite">${ficha(G,s,i)}</div></div>`,
    items:[{icon:'⏭️',t:'Ir para o próximo ano que marcou',fn:()=>{const L=marcantes(G,s,Math.max(6,Math.round(n/4))),j=L.find(x=>x>T.sel);T.sel=j==null?L[0]:j;if(T.poe)T.poe(T.sel);}}].concat(DOM?[{icon:'🖼️',t:'Guardar como imagem',s:'Com os anos que mais marcaram',fn:()=>cartao(G,s)}]:[]),
    mount:el=>{
      const cx=el.querySelector('.fj-l'),sv=cx.querySelector('svg'),mk=cx.querySelector('.fj-mk'),rg=cx.querySelector('input'),an=cx.querySelector('.fj-an');let pg=false;
      T.poe=j=>{j=B.clamp(j,0,n-1);T.sel=j;mk.innerHTML=c.marca(j);rg.value=j;rg.setAttribute('aria-valuetext',s.y+j);an.innerHTML=ficha(G,s,j);};const toca=e=>{const r=sv.getBoundingClientRect(),j=c.acha((e.clientX-r.left)/r.width*340,(e.clientY-r.top)/r.height*334);if(j!==T.sel){T.poe(j);if(B.sfx)B.sfx('tap');}};
      rg.oninput=()=>T.poe(+rg.value);cx.querySelectorAll('[data-g]').forEach(b=>{b.onclick=()=>T.poe(T.sel+ +b.dataset.g);});sv.onpointerdown=e=>{pg=true;seguro(()=>sv.setPointerCapture(e.pointerId));toca(e);};sv.onpointermove=e=>{if(pg)toca(e);};sv.onpointerup=sv.onpointercancel=()=>{pg=false;};
    }};
};
const imagem=svg=>new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));im.onload=()=>{ok(im);setTimeout(()=>URL.revokeObjectURL(u),3000);};im.onerror=no;im.src=u;});
const cartao=J.cartao=async(G,s)=>{
  try{
    const n=N(s),c=A.corte(s),L=marcantes(G,s,4),W=1080,cv=document.createElement('canvas'),x=cv.getContext('2d'),F=getComputedStyle(document.body).fontFamily||'sans-serif',FT=(getComputedStyle(document.documentElement).getPropertyValue('--f-t')||'').trim()||F;cv.width=W;
    const quebra=(t,w)=>{const l=[''];for(const p of t.split(' ')){const u=l[l.length-1];if(u&&x.measureText(u+' '+p).width>w)l.push(p);else l[l.length-1]=u?u+' '+p:p;}return l;};
    const lin=L.map(i=>{const[y,a]=cab(G,s,i);x.font=`600 33px ${F}`;return{y,a,t:quebra(linha(G,s,i),760).slice(0,3),v:quebra(suaVida(G,s,i),760).slice(0,2).filter(Boolean)};}),alto=1000+lin.reduce((q,l)=>q+(l.t.length+l.v.length)*42+72,0);cv.height=alto;
    x.fillStyle='#fbf3df';x.fillRect(0,0,W,alto);x.textAlign='center';x.fillStyle='#26232f';const tt=s.n?`${s.n}, ${um(s)}`:cap(um(s));let z=66;do{x.font=`700 ${z}px ${FT}`;z-=3;}while(x.measureText(tt).width>960&&z>30);x.fillText(tt,W/2,96);x.font=`600 34px ${F}`;x.fillStyle='#7a6d5a';x.fillText(`${s.y} a ${s.y+n-1} · ${B.anos(n)}${s.ho&&s.ho.length?` · ${s.ho.length+1} gerações`:''} · de ${B.name(G.me)}`,W/2,148);
    x.drawImage(await imagem(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 334" width="800" height="786">${c.svg}</svg>`),140,172);x.textAlign='left';let y=1010;
    for(const l of lin){x.fillStyle='#c0392b';x.font=`700 50px ${FT}`;x.fillText(l.y,70,y+8);x.fillStyle='#26232f';x.font=`600 33px ${F}`;l.t.forEach((t,i)=>x.fillText(t,236,y+i*42));y+=l.t.length*42;x.fillStyle='#7a6d5a';l.v.forEach((t,i)=>x.fillText(t,236,y+i*42));y+=l.v.length*42+30;}
    await B.mandaImg(cv,`bobolife-${E(s).n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]+/gi,'-').toLowerCase()}.png`,`${E(s).ic} ${tt}, de ${B.anos(n)}. Cada anel é um ano.`);
  }catch(e){console.error('planta imagem',e);UI().toast('Não consegui gerar a imagem.','⚠️');}
};
// O DEDO
const liga=el=>{
  const cx=el.querySelector('.fj');if(!cx)return;const G=B.G,s=G.fj,q=cx.querySelector('.fj-c'),sv=q.querySelector('svg'),f=cx.querySelector('.fj-f p'),m=T.modo;
  cx.querySelectorAll('[data-an]').forEach(b=>{b.onclick=()=>{const i=+b.dataset.an;cx.querySelectorAll('.fj-pt.on').forEach(z=>z.classList.remove('on'));b.classList.add('on');f.innerHTML=`<b>${s.y+i}.</b> ${esc(linha(G,s,i))}`;if(B.sfx)B.sfx('tap');};});
  cx.querySelectorAll('[data-ct]').forEach(b=>{b.onclick=()=>{if(B.sfx)B.sfx('tap');REG.poda(G,s,+b.dataset.ct);};});cx.querySelectorAll('[data-vs]').forEach(b=>{b.onclick=()=>{T.vs=b.dataset.vs;T.msg='';if(B.sfx)B.sfx('tap');if(semDedo())return sozinho(G,s,'vaso');UI().refresh();el.scrollTop=0;};});
  const vivo=()=>cx.isConnected&&T.modo===m;
  if(m==='agua'){
    const bt=cx.querySelector('.fj-seg'),ag=q.querySelector('.fj-ag rect'),tx=q.querySelector('.fj-ag text'),pi=q.querySelector('.fj-pi'),rg=q.querySelector('.fj-rg'),pl=q.querySelector('.fjp'),y0=+ag.getAttribute('y'),H=A.tam(s)[1]*0.94,a=E(s).ag;let l=0,on=false,t0=0,fim=false;
    const passo=t=>{if(!on||!vivo())return;const d=Math.min(60,t-t0)/1000;t0=t;l+=d*0.34;const h=Math.min(1,l)*H;ag.setAttribute('height',h.toFixed(1));ag.setAttribute('y',(y0-h).toFixed(1));pi.style.strokeDashoffset=-(t/9%220);tx.textContent=l>1.02?'GLUB':l>a+0.21?'glub':l>a-0.16?'ahh':'';pl.style.opacity=l>a-0.16&&l<a+0.21?(Math.floor(t/160)%2?0.93:1):1;if(l>1.25)return solta();requestAnimationFrame(passo);};
    const segura=e=>{if(fim||on)return;if(e&&e.preventDefault)e.preventDefault();on=true;t0=performance.now();rg.setAttribute('transform','translate(272 62) rotate(-28)');pi.setAttribute('opacity','.95');f.textContent='…';requestAnimationFrame(passo);},solta=()=>{if(!on||fim)return;on=false;pi.setAttribute('opacity','0');rg.setAttribute('transform','translate(286 74)');if(l<0.05){f.textContent='Foi um pingo. Segure mais um pouco.';return;}fim=true;setTimeout(()=>{if(vivo())REG.agua(G,s,l);},380);};
    for(const o of[q,bt]){o.addEventListener('pointerdown',e=>{seguro(()=>o.setPointerCapture(e.pointerId));segura(e);});o.addEventListener('pointerup',solta);o.addEventListener('pointercancel',solta);o.addEventListener('contextmenu',e=>e.preventDefault());}bt.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)segura(e);}});bt.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')solta();});bt.addEventListener('blur',solta);
  }
  if(m==='sol'||(m==='vaso'&&T.vs)){
    const pl=q.querySelector('.fjp'),h=A.tam(s)[1];let x0=null,y0=0,an=0,up=0,ty=0,tt=0,vm=0;
    q.addEventListener('pointerdown',e=>{x0=e.clientX;y0=ty=e.clientY;tt=performance.now();seguro(()=>q.setPointerCapture(e.pointerId));});
    q.addEventListener('pointermove',e=>{if(x0==null||!vivo())return;if(m==='sol'){an=(e.clientX-x0)*0.85;const c=Math.cos(an*Math.PI/180);pl.setAttribute('transform',`translate(0 ${-h}) scale(${(Math.abs(c)<0.06?0.06*Math.sign(c||1):c).toFixed(3)} 1)`);return;}const t=performance.now(),d=t-tt;if(d>24){vm=Math.max(vm,(ty-e.clientY)/d);ty=e.clientY;tt=t;}up=Math.max(0,y0-e.clientY);pl.setAttribute('transform',`translate(0 ${(-h-up).toFixed(1)}) rotate(${(Math.sin(up/9)*2).toFixed(1)})`);if(up>105){x0=null;REG.vaso(G,s,T.vs,vm>1.15);}});
    const sai=()=>{if(x0==null||!vivo())return;x0=null;if(m==='sol'){if(Math.abs(an)>25)REG.sol(G,s,an);}else{up=0;pl.setAttribute('transform',`translate(0 ${-h})`);f.textContent='Voltou para o lugar. Puxe até ela sair inteira.';}};q.addEventListener('pointerup',sai);q.addEventListener('pointercancel',sai);
  }
};
// CENAS: nenhuma a mais, sempre no lugar de um popup morno
const avoDe=()=>perto('avo')[0];
B.ev({
  id:'fj_copinho',min:6,max:8,p:0,icon:'🫘',dx:'O feijão no algodão',cond:G=>!tem(G)&&!longe(G),
  setup:G=>{if(tem(G)||longe(G))return null;const a=avoDe(),es=G.edu&&G.edu.stage==='fund'&&!G.royal&&B.chance(0.8);const m=es?'esc':a?'avo':'casa',z=fresh('co'+m,X.COPO[m].map((q,i)=>i));return a&&!es?{m,a,z}:{m,z};},
  title:(G,c)=>loc(X.COPO[c.m][c.z||0][0]),text:(G,c)=>{const t=X.COPO[c.m][c.z||0][1];return loc(typeof t==='function'?t({Q:cap(quem(c.a))}):t);},
  choices:[0.74,0.34,0.62].map((ch,i)=>({t:X.COPO.o[i],fx:(G,c)=>{if(B.chance(ch)){const s=nasce(G,'feijao',c.m);if(i===1)poe(s,'r');B.stat('hap',4);return loc({t:fresh('cv',c.m==='esc'?X.COPO.vivo:X.COPO.vivo.slice(0,2)),c:'good'});}B.stat('hap',-1);return loc(fresh('cm',X.COPO.morto));}}))
});
const velha=G=>{const s=G.fj;if(!s||!Array.isArray(s.mu))return null;const L=s.mu.filter(m=>G.year-m.y>=15).map(m=>({m,p:G.npcs.find(p=>p.id===m.i)})).filter(z=>z.p&&!(z.p.alive&&z.p.away)&&aqui(z.p));return L.length?L[hash(G.year)%L.length]:null;};
const cv=(G,z)=>({p:quem(z),P:cap(quem(z)),dp:de(quem(z))});
B.ev({
  id:'fj_volta',min:22,max:110,p:0,icon:'🪴',dx:'A muda que você deu',cond:G=>!longe(G)&&!!velha(G)&&!G.fj.cv,
  setup:G=>{const z=velha(G);return z&&!longe(G)?{p:z.p,i:G.fj.mu.indexOf(z.m),k:!z.p.alive?'fam':['ex','excon'].includes(z.p.rel)?'ex':'casa'}:null;},
  title:(G,c)=>X.VOLTA[c.k][0],text:(G,c)=>{const m=G.fj.mu[c.i],q=X.VOLTA[c.k];return loc(q[1+(m.sd||0)%(q.length-1)](Object.assign(cv(G,c.p),{gr:ESP[m.e].gr,y:m.y,sua:viva(G),eu:G.me.first})));},
  choices:[
    {t:'Contar em que ano foi',cond:(G,c)=>c.k!=='fam',fx:(G,c)=>{G.fj.cv=1;B.bond(c.p,8);B.stat('hap',5);return{t:fresh('vc',X.VOLTA.conta)(Object.assign(cv(G,c.p),{y:G.fj.mu[c.i].y})),c:'good'};}},
    {t:'Dizer que a sua está maior',cond:(G,c)=>c.k!=='fam'&&viva(G),fx:(G,c)=>{G.fj.cv=1;B.bond(c.p,3);B.stat('hap',3);return X.VOLTA.maior[0](cv(G,c.p));}},
    {t:'Pedir uma muda da muda',cond:(G,c)=>c.k!=='fam'&&!viva(G),fx:(G,c)=>{const m=G.fj.mu[c.i];nasce(G,m.e,'volta').cv=1;B.bond(c.p,6);B.stat('hap',6);return loc({t:X.VOLTA.pede[0](cv(G,c.p)),c:'good'});}},
    {t:'Ficar com ela',cond:(G,c)=>c.k==='fam'&&!viva(G),fx:(G,c)=>{const m=G.fj.mu[c.i],z=hist(G,m),n=N(z);z.r=z.r.slice(0,-1)+'h';const mu=G.fj.mu.filter(x=>x!==m);G.fj=Object.assign(z,{y:G.year-n+1,lu:'c',og:'volta',mu,u:G.year,cv:1,pf:G.year,k:{[n-1]:rot(c.p)},ho:[{n:c.p.first,g:c.p.g,by:G.year-(c.p.age||60),y1:G.year-1,m:{}}]});B.stat('hap',6);return loc({t:X.VOLTA.fica[0]({N:cap(Onome(G.fj)),a:B.anos(n)}),c:'good'});}},
    {t:'Ficar só com o palito',cond:(G,c)=>c.k==='fam'&&viva(G),fx:G=>{G.fj.cv=1;B.stat('hap',2);return X.VOLTA.palito;}},
    {t:'Achar quem tenha quintal',cond:(G,c)=>c.k==='fam',fx:G=>{G.fj.cv=1;B.stat('karma',3);B.stat('hap',3);return X.VOLTA.acha[0];}}
  ]
});
const doCorte=G=>({dn:dn(G.fj),a:B.anos(N(G.fj))}),leDepois=G=>{T.sel=0;G.fj.al=1;if(DOM&&solto())setTimeout(()=>{if(B.G===G&&UI().open)UI().open(viewLer);},30);};
B.ev({
  id:'fj_corte',min:60,max:115,p:0,icon:'🔎',dx:'Os anéis da planta',cond:G=>viva(G)&&N(G.fj)>=12&&!G.fj.al&&!G.fj.cv&&G.fj.lu!=='p'&&!longe(G),setup:G=>(viva(G)&&N(G.fj)>=12&&G.fj.lu!=='p'?{q:casa(G).find(p=>p.rel!=='pet')||null,l:A.lenhosa(G.fj.e)?'arv':'cau'}:null),
  title:(G,c)=>X.CORTE[c.l][0],text:(G,c)=>loc(X.CORTE[c.l][1](doCorte(G))),
  choices:[
    {t:(G,c)=>(c.l==='arv'?'Contar os anéis':'Contar os nós'),fx:G=>{G.fj.cv=1;B.stat('hap',6);leDepois(G);return{t:fresh('cc',X.CORTE.conta),c:'good'};}},
    {t:(G,c)=>`Chamar ${c.q?quem(c.q):'alguém'} para ver`,cond:(G,c)=>!!c.q,fx:(G,c)=>{G.fj.cv=1;B.stat('hap',7);B.bond(c.q,8);leDepois(G);return{t:X.CORTE.junto({p:cap(quem(c.q))}),c:'good'};}},
    {t:'Guardar para depois',fx:G=>{G.fj.cv=1;return fresh('cn',X.CORTE.nao);}}
  ]
});
const MORNO=/^(rz|a|pt|md|ya|ol|hol|sc|k|gr|es|p|ph|sn|fz|w)_/,CENAS=['fj_copinho','fj_corte','fj_volta'],CH={fj_copinho:G=>[0.5,0.6,1][G.me.age-6]||0,fj_corte:()=>0.5,fj_volta:()=>0.4},def={};let dentro=false;const fire0=B.fireEvent;
B.fireEvent=function(e,force){
  const G=B.G;
  if(!dentro&&e&&e.choices&&!force&&!e.chain&&G&&G.me&&G.me.age>=6&&!G.dead&&(e.p==null||e.p<=0.3)&&MORNO.test(e.id)&&!/_[2-9]$/.test(e.id)&&(G.me.age<=8||tem(G)||(G.fj&&G.fj.mu&&G.fj.mu.length))){
    for(const id of CENAS){if(G.evDone[id]!=null)continue;const d=def[id]||(def[id]=B.EVENTS.find(x=>x.id===id));if(G.me.age<d.min||G.me.age>d.max||!seguro(()=>d.cond(G),false)||!B.chance(CH[id](G)))continue;dentro=true;let ok=false;try{ok=fire0.call(B,d,true);}finally{dentro=false;}if(ok)return true;}
  }
  return fire0.apply(this,arguments);
};
// quem já tem planta não recebe "a primeira planta da casa" (young.js)
B.quando(()=>{const e=B.EVENTS.find(x=>x.id==='ya_planta_1');if(e&&!e._fj){const c0=e.cond;e._fj=1;e.cond=G=>!tem(G)&&(!c0||c0(G));}});
// HERANÇA
B.on('newLife',(G,her,old)=>{
  if(!her||!old||!old.fj||!old.fj.e)return;seguro(()=>{
    const o=old.fj,eu=old.me,mi=(o.mu||[]).find(m=>m.i===her.id||m.n===G.me.first);if(o.md||o.lu==='p'){if(!mi)return;const z=hist(G,mi);G.fj=Object.assign(z,{y:G.year-N(z)+1,lu:'c',og:'volta',mu:[],u:null,pf:mi.y+ESP[mi.e].fr});return;}
    const s=G.fj=JSON.parse(JSON.stringify(o)),m={},L=(old.moments||[]).filter(x=>x.year>=o.y&&!(o.ho||[]).some(h=>x.year<=h.y1)&&!/no balde|anéis/.test(x.t)).map(x=>[X.PAR.some(p=>p[0].test(x.t))?1:0,x]).sort((a,b)=>b[0]-a[0]||b[1].year-a[1].year);for(const[,x]of L){if(Object.keys(m).length>=14)break;if(!m[x.year])m[x.year]=x.t.slice(0,64);}
    s.ho=(o.ho||[]).concat({n:eu.first,g:eu.g,by:old.birthYear,y1:G.year-1,m}).slice(-4);for(const i in s.k){const q=String(s.k[i]).split('|');if(q[1])s.k[i]=q[1];}s.mu=[];for(const k of['mv','nv','al','cv','lg'])delete s[k];s.u=null;s.kk=null;const n=N(s);if(s.y+n-1<G.year)s.r+='..';poe(s,0,'h');s.k[N(s)-1]=eu.first;
    B.log(loc(fresh('her',X.HERANCA)({N:cap(Onome(s)),nu:s.n?s.n:um(s),a:B.anos(N(s)),d:eu.first})),'good');
  });
},71);
// PORTAS
const legenda=G=>{const s=G.fj;if(!tem(G))return'Um feijão, um algodão e uma janela';if(s.md)return s.en?'O pires está limpo':'Falta o enterro';const n=N(s);if(s.lu==='p')return`${cap(nome(s))}, na casa da família`;let z=0;while(z<n&&s.r[(n-1-z)*2]==='.')z++;return`${cap(nome(s))}, ${B.anos(n)}${z>2?` · ${z-1} sem água`:''}`;};
J.abre=()=>{T.modo=null;T.msg='';T.vs=null;UI().push(J.view);};
B.addMenu('acts',{id:'fj_vaso',order:47.7,min:6,grupo:'passa',busca:'planta plantar feijão algodão vaso regar muda árvore jardim flor anéis tronco',cond:G=>!!G.me&&!longe(G),item:G=>({icon:tem(G)?ESP[G.fj.e].ic:'🫘',t:tem(G)?'A sua planta':loc('Plantar um feijão'),s:loc(legenda(G)),go:true,fn:J.abre})});
if(B.sys.descoberta)B.sys.descoberta.add({id:'fj',de:['acts','fj_vaso'],tela:/^Uma planta$|· \d+ anos?$/,ja:G=>tem(G),ok:G=>(longe(G)||G.me.age<9?0:G.me.age>=25?2:1),t:X.CONVITE.map(f=>G=>loc(f(G)))});
// na casa por dentro (comodo.js pergunta)
J.naCasa=(G,ate)=>{if(!tem(G)||G.fj.lu==='p'||longe(G))return[];const s=G.fj,n=Math.min(N(s),ate-s.y+1);if(n<1||(s.md&&(s.en||ate<G.year)))return[];return[{id:'fj',k:'fjv',tk:'fjv',dado:{t:ate>=G.year?estado(G,s):linha(G,s,n-1)},o:{e:s.e,sd:s.sd,r:s.r.slice(0,n*2),ct:s.ct.filter(i=>i<n),v:s.v,h:ate>=G.year?s.h:70,md:s.md},w:99,t:cap(nome(s)),y:s.y}];};
seguro(()=>{const D=B.sys.comodoDes,X2=B.sys.comodoTxt;if(D&&X2){D.OB.fjv={z:'c',w:40,h:78,f:o=>A.mini(o,76)};X2.OB.fjv=[d=>d.t];}});
J._t={REG,sozinho,abre,fato,fecha,pessoas,hist,marcantes,suaVida,momento,viewDar,viewMudas,viewMuda,cartao,lerJa,arranja,estado,velha};
B.css(`
.fj{margin:-4px 0 10px}
.fj-c{position:relative;border-radius:var(--r);overflow:hidden;line-height:0;background:linear-gradient(#00000009 7%,#0000 7%),linear-gradient(var(--p) 85.4%,#d4a170 85.4%,#d4a170 87.3%,#b98455 87.3%);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.fj-c>svg{display:block;width:100%;height:min(103vw,50vh,470px)}.fj-c.on{touch-action:none;cursor:grab}
.fj-c.novo .fjp{animation:fjp .7s ease-out}@keyframes fjp{0%{opacity:.2}60%{opacity:1}}
.fj-b{position:absolute;inset:0 auto 0 50%;height:100%;aspect-ratio:360/372;transform:translateX(-50%);pointer-events:none}
.fj-b button{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;padding:0;border-radius:50%;pointer-events:auto;display:grid;place-items:center;-webkit-tap-highlight-color:transparent}
.fj-pt::after{content:"";width:13px;height:13px;border-radius:50%;background:#fffd;box-shadow:0 0 0 2.5px #1e1b2ecc}.fj-pt.on::after{background:var(--sun)}
.fj-ts::after{content:"✂️";width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#fff;box-shadow:0 0 0 3px #1e1b2e;font-size:18px;line-height:1}
.fj-f{min-height:62px;padding:10px 2px 4px}.fj-f p{margin:0;font-size:1.06em;line-height:1.42;text-wrap:pretty}
.fj .fj-seg{width:100%;margin:4px 0 2px;touch-action:none;user-select:none;-webkit-user-select:none}
.fj-vs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.fj-vs button{background:var(--card);border:2px solid var(--line);border-radius:14px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--tx)}.fj-vs svg{height:54px;width:100%}.fj-vs b{font:600 14px/1.2 var(--f-t)}.fj-vs small{color:var(--tx2);font-size:12.5px}
.fj-r{background:light-dark(#efe4cd,#38302b);border-radius:var(--r);line-height:0}.fj-r svg{display:block;width:100%;height:min(92vw,42vh,430px);touch-action:none;cursor:crosshair}
.fj-g{display:flex;align-items:center;gap:8px;padding:8px 0 0}.fj-g button{width:48px;height:44px;border-radius:12px;background:var(--bg2);color:var(--tx);font:700 26px/1 var(--f-t)}.fj-g input{flex:1;min-width:0;height:44px;accent-color:#e23b2e}
.fj-an{min-height:138px}.fj-an h4{margin:0 0 3px;font:700 23px/1.2 var(--f-t)}.fj-an h4 span{font:600 14px var(--f-b);color:var(--tx2);margin-left:9px}.fj-an .vc{margin-top:5px;color:var(--tx2)}
.fj-n{text-align:center;padding:4px 0 8px}.fj-n svg{display:block;margin:0 auto;max-width:100%}.fj-n p{margin:6px 0 0;font-size:1.06em}
@media(max-height:700px){.fj-c>svg{height:min(103vw,41vh)}}
@media(prefers-reduced-motion:reduce){.fj-c.novo .fjp{animation:none}}
`);
})();
